// Luce ambiente della casa, calcolata una volta su una griglia 3D e letta dagli shader con una sola texture:
//  R = quanta luce del cielo arriva in quel punto (entra da finestre e porte, cala verso l'interno)
//  G = ombre di contatto: angoli, nicchie, sotto tavoli e mobili
//  B = luce delle lampade a soffitto (modalità notte)
// Nessuna dipendenza: solo array. La texture la crea chi usa il modulo.

export const H = 0.15;                     // lato di una cella (m)
const SKIP = new Set(['vetro', 'acqua', 'luce', 'fanale']);
const AO_L = 0.45;                         // raggio delle ombre di contatto (m)
const KAPPA = (H / AO_L) * (H / AO_L);
export const AO_OFF = H * 1.1;
let SKY_A = 1 / (6 * 3.0 * 3.0), SKY_LOSS = 0.25;    // la luce cala con una lunghezza di circa 3 m; le pareti ne assorbono un quarto per metro
export function tune(a, l) { SKY_A = a; SKY_LOSS = l; }             // distanza dalla superficie a cui lo shader legge la griglia

// ---- flag binari "faccia bloccata" da una lista di parallelepipedi [x1,y1,z1,x2,y2,z2]
function rasterBoxes(boxes, o, h, nx, ny, nz) {
  const fl = new Uint8Array(nx * ny * nz), n = [nx, ny, nz], st = [1, nx, nx * ny];
  const e = 1e-4;
  for (const b of boxes) {
    const lo = [b[0], b[1], b[2]], hi = [b[3], b[4], b[5]];
    for (let a = 0; a < 3; a++) {
      const b1 = (a + 1) % 3, b2 = (a + 2) % 3;
      // facce i|i+1 il cui segmento fra i centri tocca [lo,hi]
      let i0 = Math.ceil((lo[a] - o[a]) / h - 1.5 - e), i1 = Math.floor((hi[a] - o[a]) / h - 0.5 + e);
      i0 = Math.max(i0, 0); i1 = Math.min(i1, n[a] - 2);
      // centri trasversali dentro il parallelepipedo
      let p0 = Math.ceil((lo[b1] - o[b1]) / h - 0.5 - e), p1 = Math.floor((hi[b1] - o[b1]) / h - 0.5 + e);
      let q0 = Math.ceil((lo[b2] - o[b2]) / h - 0.5 - e), q1 = Math.floor((hi[b2] - o[b2]) / h - 0.5 + e);
      p0 = Math.max(p0, 0); p1 = Math.min(p1, n[b1] - 1); q0 = Math.max(q0, 0); q1 = Math.min(q1, n[b2] - 1);
      const bit = 1 << a;
      for (let q = q0; q <= q1; q++) for (let p = p0; p <= p1; p++) {
        const base = p * st[b1] + q * st[b2];
        for (let i = i0; i <= i1; i++) fl[base + i * st[a]] |= bit;
      }
    }
  }
  return fl;
}

// ---- diffusione della luce con pareti riflettenti (Gauss-Seidel con sovra-rilassamento)
// fix: 1 = cella a valore fisso. a = assorbimento dell'aria, loss = luce persa a ogni rimbalzo su una parete
function diffuse(V, fl, fix, nx, ny, nz, a, loss, omega, iters, tol) {
  const sx = 1, sy = nx, sz = nx * ny, d0 = 6 * (1 + a);
  let it = 0;
  for (; it < iters; it++) {
    let md = 0;
    const fwd = (it & 1) === 0;
    for (let kk = 1; kk < nz - 1; kk++) {
      const k = fwd ? kk : nz - 1 - kk;
      for (let jj = 1; jj < ny - 1; jj++) {
        const j = fwd ? jj : ny - 1 - jj;
        let c = (k * ny + j) * nx + (fwd ? 1 : nx - 2);
        for (let ii = 1; ii < nx - 1; ii++, c += fwd ? 1 : -1) {
          if (fix[c]) continue;
          let s = 0, nb = 0;
          const f = fl[c];
          if (f & 1) nb++; else s += V[c + sx];
          if (fl[c - sx] & 1) nb++; else s += V[c - sx];
          if (f & 2) nb++; else s += V[c + sy];
          if (fl[c - sy] & 2) nb++; else s += V[c - sy];
          if (f & 4) nb++; else s += V[c + sz];
          if (fl[c - sz] & 4) nb++; else s += V[c - sz];
          const v = nb === 6 ? 0 : s / (d0 - nb + loss * nb), dv = omega * (v - V[c]);
          V[c] += dv;
          if (dv > md) md = dv; else if (-dv > md) md = -dv;
        }
      }
    }
    if (md < tol) { it++; break; }
  }
  return it;
}

export class Volume {
  // S = scena; blk = parallelepipedi pieni della struttura (muri, solai)
  constructor(S, blk) {
    let x1 = 1e9, z1 = 1e9, x2 = -1e9, z2 = -1e9, top = 0;
    for (const w of S.walls) { x1 = Math.min(x1, w.r[0]); z1 = Math.min(z1, w.r[1]); x2 = Math.max(x2, w.r[2]); z2 = Math.max(z2, w.r[3]); top = Math.max(top, w.top); }
    if (S.attic) top = Math.max(top, S.attic.y0 + 0.9);
    const M = 2.4;
    this.o = [x1 - M, -2 * H, z1 - M];      // i primi due strati stanno sotto terra
    const ev = v => { const n = Math.ceil(v - 1e-6); return n + (n & 1); };   // numero pari di celle
    this.nx = ev((x2 - x1 + 2 * M) / H); this.ny = ev((top + 1.2 + 2 * H) / H); this.nz = ev((z2 - z1 + 2 * M) / H);
    this.n = this.nx * this.ny * this.nz;
    this.size = [this.nx * H, this.ny * H, this.nz * H];
    this.cx = this.nx / 2; this.cy = this.ny / 2; this.cz = this.nz / 2;
    const ground = [-1e6, -50, -1e6, 1e6, 0, 1e6];
    this.blk = blk.concat([ground]);
    this.flF = rasterBoxes(this.blk, this.o, H, this.nx, this.ny, this.nz);
    this.flC = rasterBoxes(this.blk, this.o, 2 * H, this.cx, this.cy, this.cz);
    this.sky = new Float32Array(this.n).fill(1);
    this.lamp = null;
    this.ao = new Float32Array(this.n).fill(1);
    // superfici per le ombre di contatto: struttura (fissa) e arredi (cambiano a ogni modifica)
    const mk = () => [0, 1, 2].map(() => new Uint8Array(this.n));
    this.sLo = mk(); this.sHi = mk(); this.cLo = mk(); this.cHi = mk(); this.pLo = null; this.pHi = null;
    this.data = new Uint8Array(this.n * 4);
    this.aoBase = this._baseline();
    this.dirty = true;
  }

  // valore di una parete piana isolata alla distanza di lettura (serve a normalizzare)
  _baseline() {
    let sum = 0, cnt = 0;
    for (let fi = 0; fi < 8; fi++) {
      const f = (fi + 0.5) / 8, N = 40, u = new Float32Array(N).fill(1);
      for (let it = 0; it < 400; it++) for (let i = 0; i < N - 1; i++) {
        const l = i === 0 ? 0 : u[i - 1], wl = i === 0 ? 1 / Math.max(f, 0.12) : 1;
        u[i] = (l * (i === 0 ? 0 : 1) + u[i + 1] + KAPPA) / (wl + 1 + KAPPA);
      }
      // la superficie sta a f celle prima del primo centro
      const g = AO_OFF / H - f; const i0 = Math.max(0, Math.floor(g)), t = g - i0;
      sum += g < 0 ? u[0] : u[i0] * (1 - t) + u[i0 + 1] * t; cnt++;
    }
    return sum / cnt;
  }

  // ---- luce del cielo: griglia larga, poi rifinitura su quella fine
  _solve(fixC, initC, a, loss) {
    const { cx, cy, cz, nx, ny, nz } = this, HC = 2 * H;
    const Vc = initC;
    this.iters = diffuse(Vc, this.flC, fixC, cx, cy, cz, a * HC * HC, loss * HC, 1.86, 400, 4e-4);
    const V = new Float32Array(this.n), fix = new Uint8Array(this.n);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) {
      const rc = ((k >> 1) * cy + (j >> 1)) * cx, r = (k * ny + j) * nx;
      for (let i = 0; i < nx; i++) { V[r + i] = Vc[rc + (i >> 1)]; fix[r + i] = fixC[rc + (i >> 1)]; }
    }
    diffuse(V, this.flF, fix, nx, ny, nz, a * H * H, loss * H, 1.0, 10, 0);
    this.lastC = Vc;
    return V;
  }
  solveSky() {
    const { cx, cy, cz } = this, n = cx * cy * cz, fix = new Uint8Array(n), V = new Float32Array(n).fill(0.3), fl = this.flC;
    // all'aperto (niente sopra la testa) la luce del cielo è piena: si scende lungo ogni colonna fino al primo solaio
    for (let k = 0; k < cz; k++) for (let i = 0; i < cx; i++) {
      let open = true;
      for (let j = cy - 1; j >= 0; j--) {
        const c = (k * cy + j) * cx + i;
        if (open) { fix[c] = 1; V[c] = 1; if (j > 0 && (fl[c - cx] & 2)) open = false; }
        else if (j === 0 || i === 0 || k === 0 || i === cx - 1 || k === cz - 1) { fix[c] = 1; V[c] = j === 0 ? 0 : 1; }
      }
    }
    this.sky = this._solve(fix, V, SKY_A, SKY_LOSS); this.skyC = this.lastC;
    this.dirty = true;
  }
  // pts = punti luminosi [x,y,z,raggio]
  solveLamps(pts) {
    const { cx, cy, cz, o } = this, n = cx * cy * cz, HC = 2 * H, fix = new Uint8Array(n), V = new Float32Array(n);
    for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
      if (j === 0 || i === 0 || k === 0 || i === cx - 1 || k === cz - 1 || j === cy - 1) fix[(k * cy + j) * cx + i] = 1;
    }
    for (const p of pts) {
      const r = p[3] || 0;
      const i0 = Math.floor((p[0] - r - o[0]) / HC), i1 = Math.floor((p[0] + r - o[0]) / HC), k0 = Math.floor((p[2] - r - o[2]) / HC), k1 = Math.floor((p[2] + r - o[2]) / HC);
      const j = Math.floor((p[1] - o[1]) / HC);
      if (j < 1 || j > cy - 2) continue;
      for (let k = Math.max(1, k0); k <= Math.min(cz - 2, k1); k++) for (let i = Math.max(1, i0); i <= Math.min(cx - 2, i1); i++) { const c = (k * cy + j) * cx + i; fix[c] = 1; V[c] = 1; }
    }
    this.lamp = this._solve(fix, V, 0.02, 0.3); this.lampC = this.lastC;
    this.dirty = true;
  }

  // ---- superfici: segna, per ogni faccia fra due celle, dove passa una superficie (frazione 1..255)
  _sample(meshes, LO, HI) {
    const { o, nx, ny, nz } = this, n = [nx, ny, nz], st = [1, nx, nx * ny], step = H * 0.5;
    const X1 = o[0], Y1 = o[1], Z1 = o[2], X2 = X1 + this.size[0], Y2 = Y1 + this.size[1], Z2 = Z1 + this.size[2];
    const p = [0, 0, 0], nn = [0, 0, 0];
    for (const m of meshes) {
      if (SKIP.has(m.userData.mat) || (m.material && m.material.transparent)) continue;
      const P = m.geometry.attributes.position.array, Nr = m.geometry.attributes.normal.array, I = m.geometry.index.array;
      for (let t = 0; t < I.length; t += 3) {
        const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
        const ax = P[a], ay = P[a + 1], az = P[a + 2], bx = P[b], by = P[b + 1], bz = P[b + 2], qx = P[c], qy = P[c + 1], qz = P[c + 2];
        if (Math.max(ax, bx, qx) < X1 || Math.min(ax, bx, qx) > X2 || Math.max(ay, by, qy) < Y1 || Math.min(ay, by, qy) > Y2 || Math.max(az, bz, qz) < Z1 || Math.min(az, bz, qz) > Z2) continue;
        nn[0] = Math.abs(Nr[a]); nn[1] = Math.abs(Nr[a + 1]); nn[2] = Math.abs(Nr[a + 2]);
        const e1x = bx - ax, e1y = by - ay, e1z = bz - az, e2x = qx - ax, e2y = qy - ay, e2z = qz - az;
        const L = Math.max(Math.hypot(e1x, e1y, e1z), Math.hypot(e2x, e2y, e2z), Math.hypot(qx - bx, qy - by, qz - bz));
        const M = Math.max(1, Math.ceil(L / step));
        for (let i = 0; i <= M; i++) {
          const u = i / M;
          for (let j = 0; j <= M - i; j++) {
            const v = j / M;
            p[0] = ax + e1x * u + e2x * v; p[1] = ay + e1y * u + e2y * v; p[2] = az + e1z * u + e2z * v;
            if (p[0] < X1 || p[0] >= X2 || p[1] < Y1 || p[1] >= Y2 || p[2] < Z1 || p[2] >= Z2) continue;
            for (let k = 0; k < 3; k++) {
              if (nn[k] < 0.3) continue;
              const gq = (p[k] - o[k]) / H - 0.5, i0 = Math.floor(gq);
              if (i0 < 0 || i0 > n[k] - 2) continue;
              const k1 = (k + 1) % 3, k2 = (k + 2) % 3;
              const ci = i0 * st[k] + Math.floor((p[k1] - o[k1]) / H) * st[k1] + Math.floor((p[k2] - o[k2]) / H) * st[k2];
              const code = 1 + Math.round((gq - i0) * 254), lo = LO[k], hi = HI[k];
              if (!lo[ci] || code < lo[ci]) lo[ci] = code;
              if (code > hi[ci]) hi[ci] = code;
            }
          }
        }
      }
    }
  }
  setStructure(meshes) {
    for (let a = 0; a < 3; a++) { this.sLo[a].fill(0); this.sHi[a].fill(0); }
    // il terreno: una superficie orizzontale a quota -0,02 su tutta la griglia
    const gq = (-0.02 - this.o[1]) / H - 0.5, j0 = Math.floor(gq), code = 1 + Math.round((gq - j0) * 254), lo = this.sLo[1], hi = this.sHi[1];
    for (let k = 0; k < this.nz; k++) for (let i = 0; i < this.nx; i++) { const c = (k * this.ny + j0) * this.nx + i; lo[c] = code; hi[c] = code; }
    this._sample(meshes, this.sLo, this.sHi);
    this.pLo = null;
  }
  // arredi: ricalcola le ombre di contatto solo dove qualcosa è cambiato
  setObjects(meshes) {
    const { nx, ny, nz } = this;
    for (let a = 0; a < 3; a++) { this.cLo[a].set(this.sLo[a]); this.cHi[a].set(this.sHi[a]); }
    this._sample(meshes, this.cLo, this.cHi);
    let r = [1, nx - 2, 1, ny - 2, 1, nz - 2], sweeps = 14;
    if (this.pLo) {
      let i0 = nx, i1 = -1, j0 = ny, j1 = -1, k0 = nz, k1 = -1;
      for (let a = 0; a < 3; a++) {
        const A = this.cLo[a], B = this.pLo[a], C = this.cHi[a], D = this.pHi[a];
        for (let c = 0; c < this.n; c++) if (A[c] !== B[c] || C[c] !== D[c]) {
          const i = c % nx, j = ((c - i) / nx) % ny, k = (c - i - j * nx) / (nx * ny);
          if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; if (k < k0) k0 = k; if (k > k1) k1 = k;
        }
      }
      if (i1 < 0) return false;
      const g = 8;
      r = [Math.max(1, i0 - g), Math.min(nx - 2, i1 + g), Math.max(1, j0 - g), Math.min(ny - 2, j1 + g), Math.max(1, k0 - g), Math.min(nz - 2, k1 + g)];
      for (let k = r[4]; k <= r[5]; k++) for (let j = r[2]; j <= r[3]; j++) { const b = (k * ny + j) * nx; for (let i = r[0]; i <= r[1]; i++) this.ao[b + i] = 1; }
      sweeps = 14;
    } else this.ao.fill(1);
    this._ao(r, sweeps);
    if (!this.pLo) { this.pLo = [0, 1, 2].map(() => new Uint8Array(this.n)); this.pHi = [0, 1, 2].map(() => new Uint8Array(this.n)); }
    for (let a = 0; a < 3; a++) { this.pLo[a].set(this.cLo[a]); this.pHi[a].set(this.cHi[a]); }
    this.dirty = true;
    return true;
  }
  // campo che vale 0 sulle superfici e sale a 1 allontanandosi (lunghezza AO_L): due superfici vicine si sommano
  _ao(r, sweeps) {
    const { nx, ny } = this, u = this.ao, sx = 1, sy = nx, sz = nx * ny;
    const [xl, xh, yl, yh, zl, zh] = [this.cLo[0], this.cHi[0], this.cLo[1], this.cHi[1], this.cLo[2], this.cHi[2]];
    const W = new Float32Array(256); for (let i = 1; i < 256; i++) W[i] = 1 / Math.max((i - 1) / 254, 0.12);
    const om = this.om || 1.68;                       // sovra-rilassamento: converge in una dozzina di passate
    for (let it = 0; it < sweeps; it++) {
      const fwd = (it & 1) === 0;
      for (let kk = r[4]; kk <= r[5]; kk++) {
        const k = fwd ? kk : r[5] - (kk - r[4]);
        for (let jj = r[2]; jj <= r[3]; jj++) {
          const j = fwd ? jj : r[3] - (jj - r[2]);
          let c = (k * ny + j) * nx + (fwd ? r[0] : r[1]);
          for (let ii = r[0]; ii <= r[1]; ii++, c += fwd ? 1 : -1) {
            let s = KAPPA, w = KAPPA, q;
            q = xl[c]; if (q) w += W[q]; else { s += u[c + sx]; w += 1; }
            q = xh[c - sx]; if (q) w += W[256 - q]; else { s += u[c - sx]; w += 1; }
            q = yl[c]; if (q) w += W[q]; else { s += u[c + sy]; w += 1; }
            q = yh[c - sy]; if (q) w += W[256 - q]; else { s += u[c - sy]; w += 1; }
            q = zl[c]; if (q) w += W[q]; else { s += u[c + sz]; w += 1; }
            q = zh[c - sz]; if (q) w += W[256 - q]; else { s += u[c - sz]; w += 1; }
            u[c] += om * (s / w - u[c]);
          }
        }
      }
    }
  }

  // riempie i byte RGBA della texture
  pack() {
    const d = this.data, sky = this.sky, ao = this.ao, lamp = this.lamp, k = 255 / (this.aoBase * 1.6);
    for (let c = 0, q = 0; c < this.n; c++, q += 4) {
      const s = sky[c]; d[q] = s >= 1 ? 255 : s <= 0 ? 0 : Math.sqrt(s) * 255 + 0.5;
      const a = ao[c] * k; d[q + 1] = a >= 255 ? 255 : a <= 0 ? 0 : a + 0.5;
      if (lamp) { const l = lamp[c]; d[q + 2] = l >= 1 ? 255 : l <= 0 ? 0 : Math.sqrt(l) * 255 + 0.5; }
      d[q + 3] = 255;
    }
    this.dirty = false;
    return d;
  }
  // direzione da cui arriva la luce (verso le finestre di giorno, verso le lampade di notte), sulla griglia larga:
  // serve a schiarire le facce rivolte alla luce e scurire le altre, così i volumi si leggono
  packDir(lamp) {
    const { cx, cy, cz } = this, V = lamp ? this.lampC : this.skyC, fl = this.flC, n = cx * cy * cz;
    const d = this.dir || (this.dir = new Uint8Array(n * 4)), st = [1, cx, cx * cy], g = [0, 0, 0], G0 = 0.012;
    d.fill(128);
    if (!V) return d;
    const F = new Float32Array(n); for (let i = 0; i < n; i++) F[i] = Math.sqrt(Math.max(0, V[i]));
    for (let k = 1; k < cz - 1; k++) for (let j = 1; j < cy - 1; j++) for (let i = 1; i < cx - 1; i++) {
      const c = (k * cy + j) * cx + i;
      for (let a = 0; a < 3; a++) {
        const f = !(fl[c] & (1 << a)), b = !(fl[c - st[a]] & (1 << a));
        g[a] = f && b ? (F[c + st[a]] - F[c - st[a]]) / 2 : f ? F[c + st[a]] - F[c] : b ? F[c] - F[c - st[a]] : 0;
      }
      const m = Math.hypot(g[0], g[1], g[2]), s = m > 1e-6 ? 127 / (m + G0) : 0, q = c * 4;
      d[q] = 128 + g[0] * s; d[q + 1] = 128 + g[1] * s; d[q + 2] = 128 + g[2] * s; d[q + 3] = 255;
    }
    return d;
  }
  // luce del cielo in un punto (per regolare l'esposizione come fa l'occhio)
  skyAt(x, y, z) {
    const i = Math.floor((x - this.o[0]) / H), j = Math.floor((y - this.o[1]) / H), k = Math.floor((z - this.o[2]) / H);
    if (i < 0 || j < 0 || k < 0 || i >= this.nx || j >= this.ny || k >= this.nz) return 1;
    return this.sky[(k * this.ny + j) * this.nx + i];
  }
  lampAt(x, y, z) {
    if (!this.lamp) return 0;
    const i = Math.floor((x - this.o[0]) / H), j = Math.floor((y - this.o[1]) / H), k = Math.floor((z - this.o[2]) / H);
    if (i < 0 || j < 0 || k < 0 || i >= this.nx || j >= this.ny || k >= this.nz) return 0;
    return this.lamp[(k * this.ny + j) * this.nx + i];
  }
}
