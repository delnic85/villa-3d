# Villa 3D

Tour virtuale modificabile (three.js + WebXR) pensato per Meta Quest 3; funziona anche da computer e telefono.

- `index.html`, `js/`, `vendor/`: l'app
- `scene.json`: la scena (muri, stanze, arredi). Il tour la ricarica da solo ogni 15 secondi.
- `tools/gen-scene.mjs`: genera `scene.json` dalle misure delle piante (`node tools/gen-scene.mjs "etichetta versione"`)
- `tools/versiona.mjs`: da lanciare quando cambia il codice dell'app (`node tools/versiona.mjs N`, poi rigenerare la scena): aggiorna il numero di versione, così il browser non riusa i file vecchi in cache
- `js/gi.js`: luce ambiente calcolata su una griglia 3D (quanta luce entra dalle finestre, ombre di contatto, lampade di notte); `js/mats.js` la applica a ogni materiale
- Qualità grafica (menu → Qualità grafica): automatica, massima, alta, media. Per le prove: `?q=max|alta|media`
- Scala e misure (menu → Scala e misure): nome e misure della stanza in cui ci si trova, altezza degli occhi dal pavimento nel visore con correzione a passi di 5 cm, passo della camminata (1,4 o 2,3 m/s). Per le prove: `?menu=1&screen=scala`
