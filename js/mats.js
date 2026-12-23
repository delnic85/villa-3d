// Libreria materiali: colori e texture generate al volo (nessun file esterno da scaricare).
// Ogni materiale legge la luce ambiente dalla griglia 3D di gi.js (vedi VOL e patchMat più sotto).
import * as THREE from 'three';

export const GROUPS = { pav: 'Pavimenti', muri: 'Pareti', est: 'Facciate', terra: 'Esterno', legni: 'Legni', tess: 'Tessuti', met: 'Altro' };

// id: [nome, gruppo, colore, tipo texture, opzioni]   (s = metri coperti da una ripetizione)
export const LIB = {
  // pavimenti interni
  parquet_rovere: ['Parquet rovere', 'pav', '#c9a678', 'planks', { s: 2.4, rows: 16 }],
  parquet_naturale: ['Parquet chiaro', 'pav', '#dcc097', 'planks', { s: 2.4, rows: 16 }],
  parquet_sbiancato: ['Parquet sbiancato', 'pav', '#e2d8c6', 'planks', { s: 2.4, rows: 12 }],
  parquet_noce: ['Parquet noce', 'pav', '#8b5d3c', 'planks', { s: 2.4, rows: 16 }],
  parquet_scuro: ['Parquet wengé', 'pav', '#4b372a', 'planks', { s: 2.4, rows: 16 }],
  gres_grigio: ['Gres grigio 60x60', 'pav', '#a8aaab', 'tiles', { s: 1.2, n: 2 }],
  gres_antracite: ['Gres antracite 60x60', 'pav', '#505357', 'tiles', { s: 1.2, n: 2 }],
  gres_beige: ['Gres beige 60x60', 'pav', '#d5c8b2', 'tiles', { s: 1.2, n: 2 }],
  gres_bianco: ['Gres bianco 60x60', 'pav', '#ebe9e4', 'tiles', { s: 1.2, n: 2 }],
  gres_grande: ['Gres grande 120x120', 'pav', '#b9b7b2', 'tiles', { s: 2.4, n: 2 }],
  gres_chiaro_100: ['Gres grigio chiaro 100x100', 'pav', '#c9cacb', 'tiles', { s: 2.0, n: 2 }],
  marmo_bianco: ['Marmo bianco', 'pav', '#eeece8', 'marble', { s: 2.4, vein: '#9aa0a6' }],
  marmo_nero: ['Marmo nero', 'pav', '#2a2b2e', 'marble', { s: 2.4, vein: '#c9c2b0' }],
  resina_grigia: ['Resina grigia', 'pav', '#b3b1ac', 'noise', { s: 3, amp: 0.05 }],
  resina_tortora: ['Resina tortora', 'pav', '#b7a996', 'noise', { s: 3, amp: 0.05 }],
  cotto: ['Cotto', 'pav', '#b8693f', 'tiles', { s: 0.9, n: 3, jit: 0.12 }],
  // pareti
  pittura_bianca: ['Bianco', 'muri', '#f4f2ee'],
  soffitto_bianco: ['Bianco soffitto', 'muri', '#f8f7f4'],
  avorio: ['Avorio', 'muri', '#efe6d3'],
  grigio_perla: ['Grigio perla', 'muri', '#d4d5d5'],
  tortora: ['Tortora', 'muri', '#b9aa9a'],
  salvia: ['Verde salvia', 'muri', '#b2c0a5'],
  azzurro_polvere: ['Azzurro polvere', 'muri', '#a9bfd0'],
  blu_notte: ['Blu notte', 'muri', '#2f4058'],
  antracite: ['Antracite', 'muri', '#3e4144'],
  terracotta: ['Terracotta', 'muri', '#c57c5b'],
  senape: ['Senape', 'muri', '#d3a840'],
  rosa_cipria: ['Rosa cipria', 'muri', '#e2c5be'],
  verde_bosco: ['Verde bosco', 'muri', '#40594a'],
  riv_bianco: ['Piastrelle bianche', 'muri', '#f0efec', 'tiles', { s: 1.2, n: 2, ny: 4, grout: '#cfcfcc' }],
  riv_grigio: ['Piastrelle grigie', 'muri', '#a3a6a8', 'tiles', { s: 1.2, n: 2, ny: 4 }],
  riv_verde: ['Piastrelle verdi', 'muri', '#8fae9c', 'tiles', { s: 0.6, n: 4, ny: 8, grout: '#e8e8e4' }],
  boiserie: ['Boiserie a listelli', 'muri', '#b88d5e', 'slats', { s: 0.6, n: 8 }],
  mattone: ['Mattone a vista', 'muri', '#a9604a', 'tiles', { s: 0.75, n: 3, ny: 10, grout: '#d9d2c6', jit: 0.14, brick: 1 }],
  // facciate
  intonaco_bianco: ['Intonaco bianco', 'est', '#f5f4f1'],
  intonaco_grigio: ['Intonaco grigio', 'est', '#bcbdbe'],
  intonaco_tortora: ['Intonaco tortora', 'est', '#c2b4a3'],
  antracite_est: ['Grigio antracite', 'est', '#4c4f54'],
  grigio_colonne: ['Grigio medio', 'est', '#8a8f98'],
  gres_rivestimento: ['Lastre grigie a fasce', 'est', '#7c8086', 'tiles', { s: 2.4, n: 1, ny: 4, grout: '#c9cbcd' }],
  pietra_chiara: ['Pietra chiara', 'est', '#d6d1c6', 'tiles', { s: 1.6, n: 2, ny: 4, jit: 0.07, brick: 1 }],
  tetto: ['Copertura', 'est', '#c8c8c5'],
  // esterno a terra
  prato: ['Prato', 'terra', '#5f9a3f', 'grass', { s: 2 }],
  prato_secco: ['Prato rustico', 'terra', '#8c9a52', 'grass', { s: 2 }],
  ghiaia: ['Ghiaia', 'terra', '#c9bfae', 'gravel', { s: 1.2 }],
  ghiaia_bianca: ['Ghiaia bianca', 'terra', '#e6e3dc', 'gravel', { s: 1.2 }],
  gres_est_grigio: ['Gres esterno grigio', 'terra', '#a6a9ac', 'tiles', { s: 1.6, n: 2, jit: 0.03, speck: 1 }],
  gres_est_scuro: ['Gres esterno scuro', 'terra', '#53575e', 'tiles', { s: 1.6, n: 2, jit: 0.03, speck: 1 }],
  cemento_lastre: ['Lastre in cemento', 'terra', '#cfcfcc', 'tiles', { s: 2.4, n: 2, grout: '#8f918f', gw: 5 }],
  cemento_chiaro: ['Cemento chiaro', 'terra', '#c9c9c6', 'noise', { s: 3, amp: 0.04 }],
  porfido: ['Porfido', 'terra', '#8b7068', 'tiles', { s: 0.8, n: 5, jit: 0.15, grout: '#5c4e49' }],
  deck_legno: ['Deck in legno', 'terra', '#9d7551', 'planks', { s: 2.4, rows: 18 }],
  asfalto: ['Asfalto', 'terra', '#4a4b4d', 'noise', { s: 2, amp: 0.08 }],
  terra: ['Terra', 'terra', '#7a5d44', 'noise', { s: 2, amp: 0.1 }],
  sabbia: ['Sabbia', 'terra', '#d9c9a3', 'noise', { s: 2, amp: 0.05 }],
  acqua: ['Acqua', 'terra', '#3fa6c9'],
  fondo_piscina: ['Mosaico piscina', 'terra', '#4fb0d0', 'tiles', { s: 0.6, n: 6, jit: 0.08, grout: '#d7eef5' }],
  // legni e laccati
  legno_rovere: ['Rovere', 'legni', '#c9a678', 'planks', { s: 1.6, rows: 6 }],
  legno_noce: ['Noce', 'legni', '#7c5437', 'planks', { s: 1.6, rows: 6 }],
  legno_scuro: ['Wengé', 'legni', '#3e2d23', 'planks', { s: 1.6, rows: 6 }],
  laccato_bianco: ['Laccato bianco', 'legni', '#f3f3f1'],
  laccato_grigio: ['Laccato grigio', 'legni', '#8e9297'],
  laccato_antracite: ['Laccato antracite', 'legni', '#3b3e42'],
  laccato_nero: ['Laccato nero', 'legni', '#1e1f21'],
  laccato_salvia: ['Laccato salvia', 'legni', '#9fb09a'],
  laccato_blu: ['Laccato blu', 'legni', '#3c5169'],
  laccato_tortora: ['Laccato tortora', 'legni', '#b3a595'],
  // tessuti
  tessuto_grigio: ['Tessuto grigio', 'tess', '#9b9d9f'],
  tessuto_chiaro: ['Tessuto chiaro', 'tess', '#ebe7df'],
  tessuto_antracite: ['Tessuto antracite', 'tess', '#4b4d51'],
  tessuto_beige: ['Tessuto beige', 'tess', '#cebfa7'],
  tessuto_blu: ['Tessuto blu', 'tess', '#45617f'],
  tessuto_verde: ['Tessuto verde', 'tess', '#607b63'],
  tessuto_senape: ['Tessuto senape', 'tess', '#c89b3b'],
  tessuto_bordeaux: ['Tessuto bordeaux', 'tess', '#7b2f3b'],
  pelle_marrone: ['Pelle marrone', 'tess', '#6c4732'],
  // metalli e altro
  metallo_nero: ['Metallo nero', 'met', '#1d1e20'],
  acciaio: ['Acciaio', 'met', '#b9bdc1'],
  ottone: ['Ottone', 'met', '#b18e4b'],
  ceramica: ['Ceramica bianca', 'met', '#f8f8f6'],
  pietra_top: ['Quarzo chiaro', 'met', '#dedbd4', 'noise', { s: 1.5, amp: 0.03 }],
  top_nero: ['Granito nero', 'met', '#26272a', 'noise', { s: 1.5, amp: 0.06 }],
  cemento: ['Cemento', 'met', '#bcbcb8', 'noise', { s: 2, amp: 0.05 }],
  carrozzeria_nera: ['Vernice nera', 'met', '#17191c'],
  carrozzeria_grigia: ['Vernice grigia', 'met', '#7d8186'],
  carrozzeria_bianca: ['Vernice bianca', 'met', '#eeeeee'],
  carrozzeria_rossa: ['Vernice rossa', 'met', '#a3262a'],
  // tecnici (non in elenco)
  specchio: ['Specchio', '', '#cfe2ea'], schermo: ['Schermo', '', '#101317'], gomma: ['Gomma', '', '#161616'],
  verde_foglia: ['Verde', '', '#4f8a3c'], verde_scuro: ['Verde scuro', '', '#2f5d2e'], verde_oliva: ['Verde oliva', '', '#7e9060'],
  tronco: ['Tronco', '', '#6b4a2f'], terra_vaso: ['Terriccio', '', '#4a3a2c'], fanale: ['Fanale', '', '#c0201c'],
  vetro: ['Vetro', '', '#a8cbdc'], luce: ['Luce', '', '#fff1c4']
};

const cache = new Map(), canv = new Map(), texs = [];
let night = false, ANISO = 8, ENV = null;

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function tone(c, f) { return `rgb(${Math.min(255, c[0] * f) | 0},${Math.min(255, c[1] * f) | 0},${Math.min(255, c[2] * f) | 0})`; }
function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0; return h; }

// chiazze morbide chiare e scure, ripetibili senza giunte: danno alle superfici l'irregolarità dei materiali veri
function mottle(g, N, R, alpha, cells) {
  const c = document.createElement('canvas'); c.width = c.height = cells;
  const x = c.getContext('2d'), im = x.createImageData(cells, cells), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = R() > 0.5 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = R() * alpha * 255; }
  x.putImageData(im, 0, 0);
  const p = g.createPattern(c, 'repeat');
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.scale(N / cells, N / cells); g.fillStyle = p; g.fillRect(0, 0, cells, cells); g.restore();
}

function makeCanvas(id) {
  const d = LIB[id]; if (!d || !d[3]) return null;
  let cv = canv.get(id); if (cv) return cv;
  const type = d[3], o = d[4] || {}, c = rgb(d[2]), R = rng(hash(id));
  const N = type === 'planks' || type === 'tiles' || type === 'marble' || type === 'grass' ? 1024 : 512, K = N / 256;
  cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d');
  g.fillStyle = d[2]; g.fillRect(0, 0, N, N);
  if (type === 'planks') {
    const rows = o.rows || 16, h = N / rows;
    for (let r = 0; r < rows; r++) {
      let x = -R() * N * 0.5;
      while (x < N) {
        const w = N * (0.35 + R() * 0.4), y = r * h;
        g.fillStyle = tone(c, 0.9 + R() * 0.2); g.fillRect(x, y, w, h);
        // venature: righe sottili chiare e scure, più fitte verso un lato della doga
        const nv = Math.round(h * 0.55), side = R();
        for (let k = 0; k < nv; k++) {
          const t = Math.pow(R(), 0.6 + side);
          g.globalAlpha = 0.03 + R() * 0.09; g.fillStyle = R() > 0.42 ? '#000' : '#fff';
          g.fillRect(x, y + t * h, w, 0.6 + R() * 1.6);
        }
        if (R() > 0.72) {                                 // un nodo ogni tanto
          const kx = x + w * (0.2 + R() * 0.6), ky = y + h * (0.3 + R() * 0.4), kr = h * (0.08 + R() * 0.1);
          g.globalAlpha = 0.22; g.fillStyle = tone(c, 0.45); g.beginPath(); g.ellipse(kx, ky, kr * 2.4, kr, 0, 0, 7); g.fill();
        }
        g.globalAlpha = 1; g.fillStyle = tone(c, 0.55); g.fillRect(x, y, 2, h);
        g.globalAlpha = 0.2; g.fillStyle = '#fff'; g.fillRect(x + 2, y, 1.5, h); g.globalAlpha = 1;
        x += w;
      }
      g.fillStyle = tone(c, 0.56); g.fillRect(0, r * h, N, 2);
      g.globalAlpha = 0.2; g.fillStyle = '#fff'; g.fillRect(0, r * h + 2, N, 1.5); g.globalAlpha = 1;
    }
    mottle(g, N, R, 0.07, 6);
  } else if (type === 'tiles') {
    const nx = o.n || 2, ny = o.ny || nx, tw = N / nx, th = N / ny, gw = Math.max(2, (o.gw || 2) * K * 0.42), jit = o.jit ?? 0.04;
    for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) {
      const off = o.brick && (j & 1) ? tw / 2 : 0;
      g.fillStyle = tone(c, 1 - jit + R() * jit * 2); g.fillRect(i * tw + off, j * th, tw, th);
    }
    mottle(g, N, R, 0.09, 9); mottle(g, N, R, 0.05, 48);
    if (o.speck) { for (let k = 0; k < 9000; k++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.12)'; g.fillRect(R() * N, R() * N, 2, 2); } }
    const gc = o.grout || tone(c, 0.68);
    for (let j = 0; j < ny; j++) {
      const off = o.brick && (j & 1) ? tw / 2 : 0, y = j * th;
      g.fillStyle = gc; g.fillRect(0, y, N, gw);
      g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y - 1.5, N, 1.5); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, y + gw, N, 1.5);
      for (let i = 0; i <= nx; i++) {
        const x = i * tw + off - (i === nx && !off ? gw : 0);
        g.fillStyle = gc; g.fillRect(x, y, gw, th);
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x - 1.5, y + gw, 1.5, th - gw); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(x + gw, y + gw, 1.5, th - gw);
      }
    }
  } else if (type === 'noise') {
    const amp = o.amp || 0.04;
    mottle(g, N, R, amp * 0.9, 9); mottle(g, N, R, amp * 1.2, 48);
    for (let k = 0; k < 30000; k++) { const a = R() * amp * 2; g.fillStyle = R() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`; const s = 1 + R() * 1.5; g.fillRect(R() * N, R() * N, s, s); }
  } else if (type === 'grass') {
    mottle(g, N, R, 0.28, 7); mottle(g, N, R, 0.2, 30);
    for (let k = 0; k < 42000; k++) {
      g.strokeStyle = tone(c, 0.5 + R() * 0.62); g.lineWidth = 1 + R() * 1.4;
      const x = R() * N, y = R() * N; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 8, y - 5 - R() * 11); g.stroke();
    }
  } else if (type === 'gravel') {
    mottle(g, N, R, 0.15, 8);
    for (let k = 0; k < 5200; k++) {
      const x = R() * N, y = R() * N, r = 2.5 + R() * 5.5, f = 0.7 + R() * 0.5;
      g.fillStyle = tone(c, f * 0.72); g.beginPath(); g.arc(x + 1, y + 1.5, r, 0, 7); g.fill();
      g.fillStyle = tone(c, f); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  } else if (type === 'marble') {
    mottle(g, N, R, 0.1, 5); mottle(g, N, R, 0.06, 22);
    g.strokeStyle = o.vein || '#999'; g.lineCap = 'round';
    for (let k = 0; k < 13; k++) {
      g.globalAlpha = 0.12 + R() * 0.3; g.lineWidth = (0.6 + R() * 2.4) * 2; g.beginPath();
      let x = R() * N, y = -10; g.moveTo(x, y);
      while (y < N + 10) { x += (R() - 0.5) * 180; y += 60 + R() * 100; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  } else if (type === 'slats') {
    const n = o.n || 8, w = N / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = tone(c, 0.9 + R() * 0.2); g.fillRect(i * w, 0, w, N);
      for (let k = 0; k < 14; k++) { g.globalAlpha = 0.05 + R() * 0.07; g.fillStyle = R() > 0.45 ? '#000' : '#fff'; g.fillRect(i * w + R() * w, 0, 1 + R() * 1.5, N); }
      g.globalAlpha = 1; g.fillStyle = tone(c, 0.3); g.fillRect(i * w, 0, w * 0.22, N);
    }
  }
  canv.set(id, cv);
  return cv;
}

export function matName(id) { return (LIB[id] || LIB.pittura_bianca)[0]; }
export function matGroup(id) { return (LIB[id] || [])[1] || 'met'; }
export function groupList(g) { return Object.keys(LIB).filter(k => LIB[k][1] === g); }

// ---------------------------------------------------------------- luce ambiente dalla griglia 3D
// Gli shader non usano luci d'ambiente di three.js: la luce diffusa viene da qui, punto per punto.
// finché la griglia non è pronta (o se il calcolo fallisse) vale "tutto all'aperto, nessuna ombra di contatto"
function one3D(r, g, b) { const t = new THREE.Data3DTexture(new Uint8Array([r, g, b, 255]), 1, 1, 1); t.needsUpdate = true; return t; }
export const VOL = {
  uVol: { value: one3D(255, 160, 0) }, uVolD: { value: one3D(128, 128, 128) }, uVolMin: { value: new THREE.Vector3() }, uVolInv: { value: new THREE.Vector3(1, 1, 1) },
  uVolP: { value: new THREE.Vector4(0.72, 1.6, 0.165, 0.36) },   // forza delle ombre di contatto, scala, distanza di lettura, forza dell'effetto direzione
  uSkyC: { value: new THREE.Color(0.5, 0.5, 0.5) }, uGrdC: { value: new THREE.Color(0.25, 0.25, 0.25) },   // all'aperto: dal cielo e dal terreno
  uInA: { value: new THREE.Color(0.2, 0.2, 0.2) }, uInB: { value: new THREE.Color(0.5, 0.5, 0.5) },       // al chiuso: base + quota che segue le finestre
  uLamp: { value: new THREE.Color(0, 0, 0) },
  uShOn: { value: 1 }                                         // 0 = ombre del sole spente: al chiuso il sole diretto non arriva                                                             // lampade (notte)
};
const FR_PARS = `
precision highp sampler3D;
uniform sampler3D uVol; uniform sampler3D uVolD; uniform vec3 uVolMin; uniform vec3 uVolInv; uniform vec4 uVolP;
uniform vec3 uSkyC; uniform vec3 uGrdC; uniform vec3 uInA; uniform vec3 uInB; uniform vec3 uLamp; uniform float uShOn;
varying vec3 vVP; varying vec3 vVN;
`;
const FR_MAIN = `
{
  vec3 vn = normalize( vVN );
  vec3 vq = ( vVP + vn * uVolP.z - uVolMin ) * uVolInv;
  vec3 ve = min( vq, 1.0 - vq );
  float vin = clamp( min( ve.x, min( ve.y, ve.z ) ) * 30.0, 0.0, 1.0 );
  vec3 vtc = clamp( vq, 0.003, 0.997 );
  vec4 vv = texture( uVol, vtc );
  float vDir = clamp( 1.0 + uVolP.w * dot( texture( uVolD, vtc ).xyz * 2.0 - 1.0, vn ) * vin, 0.5, 1.6 );
  float vAo = clamp( vv.g * uVolP.y, 0.0, 1.0 );
  vAo = mix( 1.0, 1.0 - uVolP.x * ( 1.0 - vAo ) * ( 1.0 - vAo * 0.4 ), vin );
  float vSq = mix( 1.0, vv.r, vin );                     // radice della luce del cielo
  float vOut = smoothstep( 0.72, 0.97, vSq );
  float vSun = mix( vOut, 1.0, uShOn );
  reflectedLight.directDiffuse *= vSun; reflectedLight.directSpecular *= vSun;
  vec3 irrOut = mix( uGrdC, uSkyC, 0.5 + 0.5 * vn.y );
  vec3 irrIn = ( uInA + uInB * vSq ) * vDir * ( 1.0 + 0.05 * vn.y );
  vec3 irr = mix( irrIn, irrOut, vOut ) + uLamp * ( vv.b * vv.b * vin * vDir );
  #ifdef STANDARD
    reflectedLight.indirectDiffuse = irr * material.diffuseColor * vAo;
    reflectedLight.indirectSpecular *= mix( 0.55, 1.0, vOut ) * vAo;
  #else
    reflectedLight.indirectDiffuse = irr * diffuseColor.rgb * vAo;
  #endif
}
`;
// ombre del sole: al posto del filtro di serie (fino a 36 letture per pixel) una media su 4 letture.
// Bordo morbido e netto, e molto più leggera per il visore. Vale con renderer.shadowMap.type = BasicShadowMap.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(
  'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );',
  `vec2 sUv = shadowCoord.xy * shadowMapSize - 0.5; vec2 sF = fract( sUv ); vec2 sT = 1.0 / shadowMapSize; vec2 sB = ( floor( sUv ) + 0.5 ) * sT;
			shadow = mix( mix( texture2DCompare( shadowMap, sB, shadowCoord.z ), texture2DCompare( shadowMap, sB + vec2( sT.x, 0.0 ), shadowCoord.z ), sF.x ),
				mix( texture2DCompare( shadowMap, sB + vec2( 0.0, sT.y ), shadowCoord.z ), texture2DCompare( shadowMap, sB + sT, shadowCoord.z ), sF.x ), sF.y );`);
const MAPS_NO_IBL = THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '');
export function patchMat(m) {
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, VOL);
    sh.vertexShader = 'varying vec3 vVP; varying vec3 vVN;\n' + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n vVP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vVN = mat3( modelMatrix ) * objectNormal;');
    sh.fragmentShader = FR_PARS + sh.fragmentShader.replace('#include <lights_fragment_maps>', MAPS_NO_IBL).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + FR_MAIN);
  };
  m.customProgramCacheKey = () => 'vol1';
  return m;
}

// finitura dei materiali lucidi: [ruvidità, metallo, riflessi]. Chi non è in elenco è opaco (pareti, tessuti, prato…)
function gloss(id, d) {
  const g = d[1], t = d[3];
  if (id === 'specchio') return [0.03, 1, 1.3];
  if (id === 'schermo') return [0.15, 0, 1];
  if (id === 'acciaio') return [0.28, 1, 1];
  if (id === 'ottone') return [0.3, 1, 1];
  if (id === 'metallo_nero') return [0.42, 0.6, 1];
  if (id === 'ceramica') return [0.12, 0, 1];
  if (id.startsWith('carrozzeria')) return [0.16, 0.35, 1.2];
  if (id.startsWith('laccato')) return [0.24, 0, 1];
  if (id === 'pelle_marrone') return [0.5, 0, 0.7];
  if (id === 'pietra_top' || id === 'top_nero') return [0.16, 0, 1];
  if (id === 'cotto' || id === 'deck_legno' || id === 'mattone') return null;
  if (g === 'pav') return t === 'planks' ? [0.4, 0, 0.8] : t === 'marble' ? [0.1, 0, 1] : t === 'noise' ? [0.2, 0, 1] : [0.26, 0, 1];
  if (t === 'planks' || t === 'slats') return [0.45, 0, 0.7];
  if (id.startsWith('riv_') || id === 'fondo_piscina') return [0.2, 0, 1];
  if (id.startsWith('gres_est') || id === 'gres_rivestimento' || id === 'cemento_lastre') return [0.55, 0, 0.6];
  return null;
}

export function getMat(id) {
  let m = cache.get(id); if (m) return m;
  const d = LIB[id] || LIB.pittura_bianca;
  if (id === 'vetro') m = patchMat(new THREE.MeshStandardMaterial({ color: 0xcfe6ee, transparent: true, opacity: 0.17, roughness: 0.03, metalness: 0, envMap: ENV, envMapIntensity: 5, depthWrite: false, side: THREE.DoubleSide }));
  else if (id === 'acqua') m = patchMat(new THREE.MeshStandardMaterial({ color: 0x3fa6c9, transparent: true, opacity: 0.78, roughness: 0.05, metalness: 0, envMap: ENV, envMapIntensity: 2, depthWrite: false }));
  else if (id === 'luce') m = new THREE.MeshBasicMaterial({ color: 0xfff6dc, toneMapped: false });
  else if (id === 'fanale') m = new THREE.MeshBasicMaterial({ color: 0xc0201c, toneMapped: false });
  else {
    const cv = makeCanvas(id), gl = gloss(id, d), o = {};
    if (cv) {
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO;
      const s = (d[4] && d[4].s) || 1; t.repeat.set(1 / s, 1 / s);
      o.map = t; texs.push(t);
    } else o.color = new THREE.Color(id === 'specchio' ? '#f2f6f8' : d[2]);
    if (gl) m = new THREE.MeshStandardMaterial({ ...o, roughness: gl[0], metalness: gl[1], envMap: ENV, envMapIntensity: gl[2] });
    else m = new THREE.MeshLambertMaterial(o);
    patchMat(m);
  }
  m.name = id;
  cache.set(id, m);
  return m;
}

// riflessi dell'ambiente (cielo) per i materiali lucidi
export function setEnv(tex) {
  ENV = tex;
  for (const m of cache.values()) if (m.isMeshStandardMaterial) { const had = !!m.envMap; m.envMap = tex; if (!had) m.needsUpdate = true; }
}
// nitidezza delle texture viste di scorcio (pavimenti in lontananza)
export function setAniso(a) {
  ANISO = a;
  for (const t of texs) if (t.anisotropy !== a) { t.anisotropy = a; t.needsUpdate = true; }
}

// disegna il campione di un materiale nel pannello
export function drawSwatch(g, id, x, y, w, h) {
  const d = LIB[id] || LIB.pittura_bianca, cv = makeCanvas(id);
  if (cv) { const s = Math.min(cv.width, cv.width * 0.6); g.drawImage(cv, 0, 0, s, s * h / w, x, y, w, h); }
  else { g.fillStyle = d[2]; g.fillRect(x, y, w, h); }
}

export function setNight(n) {
  night = n;
  const l = cache.get('luce'); if (l) l.color.set(n ? 0xffe9a8 : 0xfff6dc);
}
