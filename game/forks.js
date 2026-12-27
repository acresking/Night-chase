// Names of the places on the signs over the junctions. Also the paint of the cars.
'use strict';
const DEST = { tower: 'מגדל', mall: 'קניון', office: 'משרדים', boat: 'נמל', stairs: 'גן העיר', park: 'פארק', coaster: 'לונה פארק', gas: 'תחנת דלק', desert: 'מדבר', mount: 'הרים', rail: 'גשר הרכבת', roofs: 'גגות', metro: 'מטרו', beach: 'ים', city: 'העיר', walk: 'מדרחוב' }, DK_ = Object.keys(DEST);
const PAINTS = [['צהוב', '#e89400'], ['כחול', '#0a5be0'], ['אדום', '#d01212'], ['ירוק', '#0f9a3c'], ['סגול', '#7a22d8'], ['ורוד', '#e8308c'], ['לבן', '#d8dce0'], ['שחור', '#15171b']];
let destTex = null; function destPlate() { return destTex || (destTex = LOOK.tex(destDraw)); } function destDraw() { const [c, x] = cv(1024, 1024); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; DK_.forEach((k, i) => { let f = 88; do x.font = `800 ${f -= 4}px Rubik, Arial, sans-serif`; while (x.measureText(tr(DEST[k])).width > 470); x.fillText(tr(DEST[k]), 256 + (i & 1) * 512, 64 + (i >> 1) * 128); }); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
Object.assign(KINDS, { deco: [0, 0] });

Object.assign(Sim.prototype, {
  initForks() {
    const e = this.e; this.dsMat = e.mat('solid', 0, { tD: { value: e.film3 ? null : destPlate() } }); this.dsMat.side = THREE.DoubleSide; const W = [1, 1, 1];
  },
  signGeo(k, s) { const id = 'to' + k + (s > 0 ? 'R' : s ? 'L' : 'C'); if (!this.geo[id]) { const i = DK_.indexOf(k), u = (i & 1) / 2, v = 1 - (i >> 1) / 8 - .125, x = s * 4.6, b = new GB(); b.quad([x - 2.05, 5.72, .1], [x + 2.05, 5.72, .1], [x + 2.05, 6.76, .1], [x - 2.05, 6.76, .1], [1, 1, 1], { glow: 2.4, uv: [[u + .01, v + .004], [u + .49, v + .004], [u + .49, v + .121], [u + .01, v + .121]] }); this.geo[id] = b.geo(); } return id; },
  repaint(hex, pal) { // new paint on every yellow surface
    const k = col(hex), y = col('#e89400'), one = (c, base) => { for (let i = 0; i < c.length; i += 3) if (base[i] > .3 && base[i + 1] > .15 && base[i + 2] < .1 && base[i] > base[i + 1] * 1.45) { const s = base[i] / y[0]; for (let q = 0; q < 3; q++) c[i + q] = k[q] * s; } }, geo = g => { const a = g.attributes.aC; g.paint0 = g.paint0 || a.array.slice(); a.array.set(g.paint0); one(a.array, g.paint0); a.needsUpdate = true; };
    if (pal) return pal.traverse(m => m.geometry && geo(m.geometry)); const D = this.dent; D.c0 = D.c0 || D.c.slice(); D.c.set(D.c0); one(D.c, D.c0); D.apply(this.mend || 0, 1 - this.hp / 100); for (const q in this.part) geo(this.part[q].m.geometry); geo(this.geo.chipY); this.hex = hex;
  }
});
