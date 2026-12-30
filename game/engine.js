// Night chase: graphics engine. Six layers, each can be switched on in order (LV 0..6):
// 1 instancing, 2 textures, 3 planar reflections, 4 emissive bloom, 5 volumetric light, 6 colour grading.
'use strict';
const L = 384;            // the city repeats every 384 m; all patterns divide it
const rngOf = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const col = h => new THREE.Color(h).toArray();

/* ---------- textures drawn in code ---------- */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, aniso) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; return t; }

function facade(style, seed) {
  const R = rngOf(seed), N = 1024, C = N / 8, [a, x] = cv(N, N), [m, y] = cv(N, N);
  x.fillStyle = ['#a99a90', '#9ba0a3', '#8f9196'][style]; x.fillRect(0, 0, N, N);
  y.fillStyle = 'rgb(0,128,40)'; y.fillRect(0, 0, N, N);
  if (style === 0) for (let r = 0; r < 128; r++) for (let c = 0; c < 33; c++) { // bricks
    const g = 110 + R() * 75 | 0; x.fillStyle = `rgb(${g + 14},${g},${g - 10})`;
    x.fillRect(c * 32 + (r % 2) * 16 - 16, r * 8, 30, 6); y.fillStyle = `rgb(0,${135 + R() * 40 | 0},45)`; y.fillRect(c * 32 + (r % 2) * 16 - 16, r * 8, 30, 6);
  } else for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { // concrete panels
    const g = 125 + R() * 45 | 0; x.fillStyle = `rgb(${g},${g + 2},${g + 4})`; x.fillRect(c * C + 2, r * C + 2, C - 4, C - 4);
    y.fillStyle = 'rgb(0,150,70)'; y.fillRect(c * C + 2, r * C + 2, C - 4, C - 4);
  }
  for (let i = 0; i < 260; i++) { // rain stains
    const px = R() * N, py = R() * N, h = 40 + R() * 260, g = x.createLinearGradient(0, py, 0, py + h);
    g.addColorStop(0, `rgba(20,18,16,${.12 + R() * .25})`); g.addColorStop(1, 'rgba(20,18,16,0)'); x.fillStyle = g; x.fillRect(px, py, 3 + R() * 22, h);
  }
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const ox = c * C, oy = r * C, w = [66, 104, 84][style], h = [82, 74, 98][style], px = ox + (C - w) / 2, py = oy + (C - h) / 2;
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(px - 7, py - 7, w + 14, h + 18);
    x.fillStyle = '#6b6a68'; x.fillRect(px - 5, py - 5, w + 10, h + 10);
    x.fillStyle = '#161b20'; x.fillRect(px, py, w, h);
    y.fillStyle = 'rgb(0,200,60)'; y.fillRect(px - 5, py - 5, w + 10, h + 10);
    const panes = [2, 3, 1][style], rows = [2, 1, 3][style];
    for (let i = 0; i < panes; i++) for (let j = 0; j < rows; j++) {
      const qx = px + i * w / panes + 2, qy = py + j * h / rows + 2, qw = w / panes - 4, qh = h / rows - 4;
      const g = y.createLinearGradient(0, qy, 0, qy + qh), k = 130 + R() * 125 | 0; g.addColorStop(0, `rgb(${k},60,255)`); g.addColorStop(1, `rgb(${k * .55 | 0},60,255)`);
      y.fillStyle = g; y.fillRect(qx, qy, qw, qh);
      if (R() < .4) { y.fillStyle = 'rgb(50,60,200)'; y.fillRect(qx, qy, qw, qh * (.2 + R() * .5)); }           // blinds
      if (R() < .22) { y.fillStyle = 'rgb(18,60,200)'; y.beginPath(); y.arc(qx + qw / 2, qy + qh * .55, qw * .16, 0, 7); y.fill(); y.fillRect(qx + qw * .25, qy + qh * .68, qw * .5, qh * .32); }
    }
    x.fillStyle = '#8b8984'; x.fillRect(px - 9, py + h + 5, w + 18, 6); y.fillStyle = 'rgb(0,255,60)'; y.fillRect(px - 9, py + h + 5, w + 18, 6);
  }
  return [tex(a), tex(m)];
}
const SHOPS = ['פיצה', 'קפה', 'סושי', 'מוסך', 'פלאפל', 'משחקייה', 'מכולת', 'תקליטים'], F = '"Rubik Variable",Rubik,Arial,sans-serif';
function shops() {
  const R = rngOf(5), [c, x] = cv(2048, 512), hue = ['#ffb45e', '#ffd9a0', '#7fe9ff', '#ff8d5a', '#fff0c8', '#ff6ac1', '#c8ffda', '#ffb0a0'];
  x.fillStyle = '#0a0b0d'; x.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 8; i++) {
    const o = i * 256; const g = x.createLinearGradient(0, 130, 0, 512); g.addColorStop(0, hue[i]); g.addColorStop(1, '#3a2414');
    if (i % 4 === 3) { x.fillStyle = '#23262a'; x.fillRect(o + 14, 130, 228, 370); x.fillStyle = '#121416'; for (let k = 0; k < 24; k++) x.fillRect(o + 14, 134 + k * 15, 228, 4); }
    else {
      x.fillStyle = g; x.fillRect(o + 14, 130, 228, 330); x.fillStyle = 'rgba(30,14,6,.75)';
      for (let k = 0; k < 4; k++) { x.fillRect(o + 20, 190 + k * 58, 140, 5); for (let j = 0; j < 12; j++) { const h = 10 + R() * 28; x.fillRect(o + 24 + j * 11, 190 + k * 58 - h, 7, h); } }
      x.beginPath(); x.arc(o + 196, 300, 15, 0, 7); x.fill(); x.fillRect(o + 176, 316, 40, 146);
      x.fillStyle = '#0a0b0d'; x.fillRect(o + 166, 130, 6, 330); x.fillRect(o + 14, 456, 228, 56);
    }
    x.fillStyle = '#14161a'; x.fillRect(o + 8, 22, 240, 92); x.font = `800 62px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillStyle = hue[(i + 2) % 8]; x.fillText(tr(SHOPS[i]), o + 128, 70, 226);
  }
  return tex(c);
}
function signs() { // 8 tall signs on top, 4 wide ones below: a dark case, neon tubes, a picture and the name
  const [c, x] = cv(2048, 1024), T = [['מלון', '#ff3b5c', '#ffd9a0', 'moon'], ['בר', '#35e6ff', '#ff4fb0', 'glass'], ['קולנוע', '#ffd23f', '#ff3b4e', 'film'], ['ספרים', '#7dffb0', '#fff2d8', 'book'], ['מוזיקה', '#c98bff', '#35e6ff', 'note'], ['ראמן', '#ff8a2b', '#fff2d8', 'bowl'], ['באולינג', '#ff4fb0', '#7fe9ff', 'pins'], ['24/7', '#7dffb0', '#ffd23f', 'clock']];
  const tube = (k, w, f) => { x.strokeStyle = k; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.shadowColor = k; x.shadowBlur = 26; f(); x.stroke(); x.shadowBlur = 0; x.globalAlpha = .75; x.strokeStyle = '#fff'; x.lineWidth = w * .34; f(); x.stroke(); x.globalAlpha = 1; };
  const box = (a, b, w, h, q) => () => { x.beginPath(); x.moveTo(a + q, b); x.arcTo(a + w, b, a + w, b + h, q); x.arcTo(a + w, b + h, a, b + h, q); x.arcTo(a, b + h, a, b, q); x.arcTo(a, b, a + w, b, q); x.closePath(); };
  const panel = (o, y, w, h, k) => { const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0d1018'); g.addColorStop(1, '#05070b'); x.fillStyle = g; x.fillRect(o, y, w, h); const l = x.createRadialGradient(o + w / 2, y + h / 2, 10, o + w / 2, y + h / 2, h * .55); l.addColorStop(0, k + '38'); l.addColorStop(1, k + '00'); x.fillStyle = l; x.fillRect(o, y, w, h); x.fillStyle = '#262b33'; x.fillRect(o, y, w, 9); x.fillRect(o, y + h - 9, w, 9); x.fillRect(o, y, 9, h); x.fillRect(o + w - 9, y, 9, h); };
  const P = { moon: () => { x.beginPath(); x.arc(0, 0, 46, .7, 5.1); x.arc(20, -14, 36, 4.5, 1.15, true); x.closePath(); }, glass: () => { x.beginPath(); x.moveTo(-44, -44); x.lineTo(44, -44); x.lineTo(0, 6); x.closePath(); x.moveTo(0, 6); x.lineTo(0, 46); x.moveTo(-24, 46); x.lineTo(24, 46); }, film: () => { x.beginPath(); x.rect(-46, -34, 92, 68); for (const a of [-23, 0, 23]) { x.moveTo(a, -34); x.lineTo(a - 14, -12); } x.moveTo(-46, -12); x.lineTo(46, -12); }, book: () => { x.beginPath(); x.moveTo(0, -30); x.quadraticCurveTo(-28, -48, -50, -32); x.lineTo(-50, 34); x.quadraticCurveTo(-28, 18, 0, 36); x.quadraticCurveTo(28, 18, 50, 34); x.lineTo(50, -32); x.quadraticCurveTo(28, -48, 0, -30); x.lineTo(0, 36); }, note: () => { x.beginPath(); x.moveTo(-14, 30); x.lineTo(-14, -44); x.lineTo(38, -52); x.lineTo(38, 20); x.moveTo(-14, 30); x.arc(-28, 30, 14, 0, 6.3); x.moveTo(38, 20); x.arc(24, 20, 14, 0, 6.3); }, bowl: () => { x.beginPath(); x.moveTo(-50, -2); x.lineTo(50, -2); x.arc(0, -2, 50, 0, 3.14); x.moveTo(-18, -16); x.quadraticCurveTo(-32, -32, -16, -50); x.moveTo(14, -16); x.quadraticCurveTo(0, -32, 16, -50); }, pins: () => { x.beginPath(); for (const a of [-24, 24]) { x.moveTo(a + 9, -46); x.arc(a, -38, 11, -.6, 3.7); x.quadraticCurveTo(a - 4, -10, a - 16, 14); x.quadraticCurveTo(a - 16, 44, a, 46); x.quadraticCurveTo(a + 16, 44, a + 16, 14); x.quadraticCurveTo(a + 4, -10, a + 9, -30); } }, clock: () => { x.beginPath(); x.arc(0, 0, 46, 0, 6.3); x.moveTo(0, -28); x.lineTo(0, 0); x.lineTo(22, 12); } };
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; const word = (t, X, Y, k, s, m) => { x.font = `800 ${s}px ${F}`; x.shadowColor = k; x.shadowBlur = 30; x.fillStyle = k; x.fillText(t, X, Y, m); x.shadowBlur = 0; if (LOOK.now === 'ar') return; x.globalAlpha = .5; x.lineWidth = s * .035; x.strokeStyle = '#fff'; x.strokeText(t, X, Y, m); x.globalAlpha = 1; }; // joined letters show their seams when outlined
  T.forEach(([w, k, k2, pic], i) => { const o = i * 256; w = tr(w); panel(o, 0, 256, 768, k); tube(k, 9, box(o + 24, 24, 208, 720, i % 2 ? 34 : 8)); if (i % 3 === 0) tube(k2, 4, box(o + 40, 40, 176, 688, i % 2 ? 24 : 4)); x.save(); x.translate(o + 128, 128); tube(k2, 8, P[pic]); x.restore(); if (LOOK.now === 'ar') { x.save(); x.translate(o + 128, 470); x.rotate(Math.PI / 2); word(w, 0, 0, i % 2 ? k2 : k, 140, 500); x.restore(); return; } const l = LOOK.now === 'th' ? w.match(/[เแโใไ]?[ก-ฮ][ะ-ฺ็-๎]*|[\s\S]/g) : [...w], s = Math.min(158, 500 / l.length * 1.08); l.forEach((q, n) => word(q, o + 128, 470 + (n - (l.length - 1) / 2) * s * .93, i % 2 ? k2 : k, LOOK.now === 'zh' ? s * .82 : s, 180)); });
  // road signs over the street: green and blue plates with a white rim, an arrow and a second line
  [['תל אביב', 'מרכז', '#0a5c3f'], ['נמל', 'חוף הים', '#0b4a8f'], ['לונה פארק', 'צפון', '#0a5c3f'], ['תחנה מרכזית', 'רכבת', '#0b4a8f']].forEach(([a, b, k], i) => { const o = i * 512; a = tr(a); b = tr(b); x.fillStyle = k; x.fillRect(o, 768, 512, 256); x.strokeStyle = '#eef4f0'; x.lineWidth = 7; box(o + 14, 782, 484, 228, 22)(); x.stroke(); x.fillStyle = '#eef4f0'; x.textAlign = 'right'; x.font = `800 84px ${F}`; x.fillText(a, o + 472, 862, 330); x.font = `600 54px ${F}`; x.fillText(b, o + 472, 950, 330); x.textAlign = 'center'; x.lineWidth = 15; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(o + 80, 962); x.lineTo(o + 80, 838); x.moveTo(o + 42, 878); x.lineTo(o + 80, 838); x.lineTo(o + 118, 878); x.stroke(); });
  return tex(c);
}
function plates() { // the small signs on the pavement: 4 x 2 cells of 256
  const [c, x] = cv(1024, 512), at = (i, f) => { x.save(); x.translate(i % 4 * 256 + 128, (i >> 2) * 256 + 128); f(); x.restore(); }, disc = (r, k) => { x.fillStyle = k; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }, man = k => { x.strokeStyle = x.fillStyle = k; x.lineWidth = 17; x.lineCap = 'round'; x.beginPath(); x.arc(6, -52, 14, 0, 7); x.fill(); x.beginPath(); x.moveTo(4, -28); x.lineTo(-2, 14); x.lineTo(-28, 56); x.moveTo(-2, 14); x.lineTo(24, 54); x.moveTo(2, -20); x.lineTo(-30, 6); x.moveTo(2, -20); x.lineTo(32, 0); x.stroke(); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 512); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
  at(0, () => { disc(128, '#c8102e'); disc(94, '#fff'); x.fillStyle = '#111'; x.font = `900 108px ${F}`; x.fillText('50', 0, 8); }); at(1, () => { disc(128, '#c8102e'); x.fillStyle = '#fff'; x.fillRect(-88, -20, 176, 40); }); at(2, () => { disc(128, '#0b4fa8'); x.strokeStyle = '#fff'; x.lineWidth = 24; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(0, 74); x.lineTo(0, -66); x.moveTo(-46, -22); x.lineTo(0, -68); x.lineTo(46, -22); x.stroke(); });
  at(3, () => { x.fillStyle = '#0b4fa8'; x.fillRect(-128, -128, 256, 256); x.strokeStyle = '#fff'; x.lineWidth = 9; x.strokeRect(-114, -114, 228, 228); x.fillStyle = '#fff'; x.font = `900 180px ${F}`; x.fillText('P', 0, 12); }); at(4, () => { x.fillStyle = '#0b4fa8'; x.fillRect(-128, -128, 256, 256); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -108); x.lineTo(112, 92); x.lineTo(-112, 92); x.closePath(); x.fill(); x.translate(0, 26); x.scale(.8, .8); man('#111'); });
  ['רחוב הגשם', 'שדרות הניאון', 'רחוב הלילה', 'סמטת הברק'].forEach((t, i) => { x.fillStyle = '#0b3f86'; x.fillRect(256, 256 + i * 64, 512, 64); x.strokeStyle = '#fff'; x.lineWidth = 3; x.strokeRect(260, 260 + i * 64, 504, 56); x.fillStyle = '#fff'; x.font = `800 44px ${F}`; x.fillText(tr(t), 512, 291 + i * 64, 470); });
  at(7, () => { x.fillStyle = '#ffc400'; x.fillRect(-128, -128, 256, 256); x.strokeStyle = '#111'; x.lineWidth = 9; x.strokeRect(-114, -114, 228, 228); x.fillStyle = '#111'; x.font = `900 62px ${F}`; x.fillText(tr('תחנה'), 0, -52, 200); x.font = `900 100px ${F}`; x.fillText('18', 0, 46); }); return tex(c);
}
function decals() {
  const [c, x] = cv(1024, 512); x.scale(2, 2); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); // left half: a number for each of the six cars
  x.textAlign = 'center'; x.textBaseline = 'middle'; [[18, '#ffc400', '#111'], [7, '#f4f4f0', '#111'], [44, '#101216', '#fff'], [63, '#d3202c', '#fff'], [27, '#f4f4f0', '#1b3f8f'], [91, '#0c1a2c', '#52e0ff']].forEach(([n, b, t], i) => { const X = i % 3 * 85.33, Y = (i / 3 | 0) * 128; x.fillStyle = b; x.fillRect(X, Y, 85.34, 128); x.fillStyle = t; x.font = `900 ${n > 9 ? 70 : 88}px ${F}`; x.fillText(String(n), X + 42.67, Y + 68, 78); }); x.fillStyle = '#000'; x.fillRect(256, 64, 256, 64); x.fillRect(256, 0, 256, 43); x.fillStyle = '#fff'; x.direction = 'rtl'; x.font = `900 42px ${F}`; x.fillText(tr('סיום'), 384, 23, 156); x.font = `900 58px ${F}`; x.fillText(tr('מוסך'), 384, 98, 240);
  x.fillStyle = '#e9edf2'; x.fillRect(256, 128, 256, 128); x.fillStyle = '#0a2a6a'; x.font = `900 84px ${F}`; x.direction = 'rtl'; x.fillText(tr('משטרה'), 384, 196, 240); return tex(c);
}
function noiseTex() { // r,g normal, b puddles, a grain; tiles
  const N = 256, R = rngOf(11);
  const oct = f => { const g = Float32Array.from({ length: f * f }, R), at = (i, j) => g[(j % f) * f + i % f]; return (x, y) => { x *= f / N; y *= f / N; const i = x | 0, j = y | 0; let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; }; };
  const o4 = oct(4), o9 = oct(9), o16 = oct(16), o32 = oct(32), o64 = oct(64), o128 = oct(128), H = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = o16(x, y) * .4 + o32(x, y) * .3 + o64(x, y) * .2 + o128(x, y) * .1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, h = H[y * N + x];
    d[i] = 128 + 900 * (H[y * N + (x + 1) % N] - h); d[i + 1] = 128 + 900 * (H[(y + 1) % N * N + x] - h);
    d[i + 2] = 255 * Math.min(1, Math.max(0, (o4(x, y) * .6 + o9(x, y) * .4 - .4) * 5)); d[i + 3] = 255 * (.35 * o128(x, y) + .3 * o64(x, y) + .35 * R());
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

/* ---------- mesh builder: colour, glow, gloss, flash per vertex ---------- */
class GB {
  constructor() { this.p = []; this.c = []; this.m = []; this.u = []; }
  tri(a, b, c, k, o = {}) { const P = this.p, g = o.glow || 0, q = o.gloss ?? .3, f = o.flash || 0, w = o.uv; P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); this.c.push(k[0], k[1], k[2], k[0], k[1], k[2], k[0], k[1], k[2]); this.m.push(g, q, f, g, q, f, g, q, f); if (w) this.u.push(w[0][0], w[0][1], w[1][0], w[1][1], w[2][0], w[2][1]); else this.u.push(.75, .8, .75, .8, .75, .8); return this; }
  quad(a, b, c, d, k, o = {}) { const u = o.uv; this.tri(a, b, c, k, u ? { ...o, uv: [u[0], u[1], u[2]] } : o); this.tri(a, c, d, k, u ? { ...o, uv: [u[0], u[2], u[3]] } : o); return this; }
  box(x, y, z, w, h, d, k, o = {}) {
    const e = o.rx || o.ry || o.rz ? new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)) : null, t = new THREE.Vector3(), V = []; for (let n = 0; n < 8; n++) { t.set((n & 1 ? 1 : -1) * w / 2, (n & 2 ? 1 : -1) * h / 2, (n & 4 ? 1 : -1) * d / 2); if (e) t.applyQuaternion(e); V.push([t.x + x, t.y + y, t.z + z]); } const v = (i, j, l) => V[(i > 0 ? 1 : 0) + (j > 0 ? 2 : 0) + (l > 0 ? 4 : 0)];
    const f = (a, b, c, d) => this.quad(v(...a), v(...b), v(...c), v(...d), k, o);
    f([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]); f([1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]);
    f([1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]); f([-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]);
    f([-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]); f([-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]); return this;
  }
  loft(st, k, o = {}) { // station: z, wLow, yLow, wMid, yMid, wTop, yTop
    const ring = s => [[-s[1], s[2]], [-s[3], s[4]], [-s[5], s[6]], [s[5], s[6]], [s[3], s[4]], [s[1], s[2]]].map(q => [q[0], q[1], s[0]]);
    for (let i = 0; i < st.length - 1; i++) { const a = ring(st[i]), b = ring(st[i + 1]); for (let j = 0; j < 6; j++) { const n = (j + 1) % 6, kk = typeof k === 'function' ? k(i, j) : k; this.quad(a[j], b[j], b[n], a[n], kk, o); } }
    const cap = (s, r) => { const q = ring(s); if (r) q.reverse(); const kk = typeof k === 'function' ? k(-1, 0) : k; for (let i = 1; i < 5; i++) this.tri(q[0], q[i], q[i + 1], kk, o); };
    cap(st[0], false); cap(st[st.length - 1], true); return this;
  }
  wheel(x, z, r, w, k) {
    const n = 16, s = Math.sign(x), pt = (i, rr, xx) => [xx, r + Math.sin(i / n * 6.2832) * rr, z + Math.cos(i / n * 6.2832) * rr], dk = [.02, .02, .022];
    for (let i = 0; i < n; i++) {
      this.quad(pt(i, r, x - w / 2), pt(i + 1, r, x - w / 2), pt(i + 1, r, x + w / 2), pt(i, r, x + w / 2), dk, { gloss: .3 });
      for (const e of [-1, 1]) { const X = x + e * w / 2; this.quad(pt(i, r, X), pt(i, r * .72, X), pt(i + 1, r * .72, X), pt(i + 1, r, X), dk); this.quad(pt(i, r * .72, X), pt(i, r * .6, X), pt(i + 1, r * .6, X), pt(i + 1, r * .72, X), k || [.4, .4, .42], { glow: k && e === s ? 3 : 0, gloss: .8 }); this.tri(pt(i, r * .6, X), [X, r, z], pt(i + 1, r * .6, X), i % 4 < 2 ? [.12, .12, .13] : dk, { gloss: .7 }); }
    } return this;
  }
  ring(x, y, z, r, k, g) { const n = 18, p = (i, q) => [x + Math.cos(i / n * 6.2832) * q, y + Math.sin(i / n * 6.2832) * q, z]; for (let i = 0; i < n; i++) { this.quad(p(i, r), p(i + 1, r), p(i + 1, r * .72), p(i, r * .72), k, { glow: g }); this.tri(p(i, r * .72), p(i + 1, r * .72), [x, y, z - .02], [.01, .015, .02]); } return this; }
  geo() { const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); f('position', this.p, 3); f('aC', this.c, 3); f('aM', this.m, 3); f('uv', this.u, 2); g.computeVertexNormals(); return g; }
}
const RED = [1, .04, .03], CY = [.15, .85, 1], WARM = [1, .82, .55], BLK = [.018, .02, .023];
/* ---------- shaders ---------- */
const COMMON = `
precision highp float;
uniform float uS,uT,uLv,uBack,uBend;uniform vec4 uCut,uCuq;uniform vec2 uPit;uniform float uGl;uniform vec4 uWay;uniform vec4 uArc,uArq;uniform vec3 uHil[4];uniform float uH0,uHs;uniform vec4 uMood,uBo;uniform vec2 uLand;uniform vec4 uDP[4];uniform vec3 uDC[4];uniform sampler2D tN;uniform float uPl[10],uPb;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
vec4 cutAt(float z){return uCuq.z>.5&&z<uCut.y-44.?uCuq:uCut;}
bool wide_(float z){return abs(z-3.)<.5||abs(z-6.)<.5||abs(z-20.5)<1.;}
// what lives around the car (smoke, sparks, wind) turns with it through a junction
vec3 wy(vec3 p){vec2 q=vec2(p.x-uWay.z,p.z);return vec3(uWay.w+q.x*uWay.x-q.y*uWay.y,p.y,q.x*uWay.y+q.y*uWay.x);}
// the street is straight in the plan; here it gets its bend, its corner (an arc in the plan) and its hills
vec3 bend(vec3 w){float d=-w.z,H=0.;for(int i=0;i<4;i++)H+=uHil[i].z*smoothstep(uHil[i].x,uHil[i].y,d);w.y+=uHs*(H-uH0);w.x+=uBend*d*d;
 if(uArc.z!=0.){float k=uArc.z,s=sign(k),x=w.x,e=clamp(d,uArc.x,uArc.y)-uArc.x,h=k*e,r=d-uArc.x-e;if(d>uArc.x&&d<uArc.y)x=s*min(x*s,1./abs(k)-1.);
  vec2 q=vec2((1.-cos(h))/k+r*sin(h)+x*cos(h),uArc.x+sin(h)/k+r*cos(h)-x*sin(h))-uArq.xy;w.x=q.x*uArq.z-q.y*uArq.w;w.z=-(q.x*uArq.w+q.y*uArq.z);}return w;}
vec3 vw(vec3 p,vec3 b){vec3 v=cameraPosition-b;if(uArc.z==0.)return v;float h=uArc.z*(clamp(-p.z,uArc.x,uArc.y)-uArc.x)-uArc.w,c=cos(h),s=sin(h);return vec3(v.x*c+v.z*s,v.y,v.z*c-v.x*s);}
vec3 skyc(vec3 d){float h=max(d.y,0.);
 if(uLv<1.5)return mix(vec3(.055,.25,.34),vec3(.02,.06,.15),smoothstep(0.,.5,h));
 if(uLv<3.5)return mix(vec3(.17,.20,.235),vec3(.045,.075,.12),smoothstep(0.,.45,h));
 vec3 n=mix(vec3(.028,.032,.036),vec3(.006,.011,.018),smoothstep(0.,.4,h));
 if(uLv>4.5)n+=(vec3(.62,.38,.18)*exp(-h*9.)+vec3(.05,.075,.08)*exp(-h*2.2))*(.2+.8*pow(abs(d.z),5.));
 if(uLv>3.5)n=mix(n,uMood.rgb*(.62*exp(-h*5.5)+.13*exp(-h*1.3))+vec3(.012,.018,.045),uMood.w);
 n+=vec3(.5,.6,1.)*uBo.y*(.1+.42*exp(-h*1.7)); // lightning behind the clouds
 return n;}
vec3 fogged(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);float k=uLv<1.5?.0035:uLv<4.5?.0075:.0092;
 float f=1.-exp(-max(d-6.,0.)*k);return clamp(mix(c,skyc(v/d),f*f*.4+f*.6),0.,64.);}
// street lamps repeat for ever, so their light is computed, not placed
vec3 lit(vec3 p,vec3 n,vec3 v,vec3 alb,float gloss){
 if(uLv<1.5)return alb*(.42+.36*max(dot(n,normalize(vec3(.4,.8,.5))),0.));
 float up=n.y*.5+.5;float a=uS-p.z;vec3 o;
 if(uLv<3.5){o=alb*mix(vec3(.12,.13,.15),vec3(.36,.41,.47),up);o+=vec3(.25,.3,.36)*gloss*pow(clamp(1.-dot(n,v),0.,1.),4.);return o;}
 vec3 nb=.5+.5*cos(a*.0654498+vec3(0.,2.1,4.2)+sign(p.x)*1.3);
 o=alb*(mix(vec3(.022,.024,.028),vec3(.035,.05,.062),up)+nb*vec3(.11,.03,.09)*exp(-abs(p.y-4.)*.12));
 o+=alb*uMood.w*uLand.y*(uMood.rgb*.95*(.3+.7*max(dot(n,normalize(vec3(.35,.5,-.6))),0.))+vec3(.1,.12,.18)*up);
 if(uBo.y>.002)o+=alb*vec3(.62,.74,1.)*uBo.y*(.16+1.1*max(dot(n,normalize(vec3(sin(uBo.x),.9,-cos(uBo.x)))),0.));
 vec3 lp=p,ln=n,lv=v;float U=uS;if(uCut.z>19.5&&p.z<uCut.x&&p.z>uCut.y){float zc=p.z-(uCut.x+uCut.y)*.5;if(abs(p.x)>max(abs(zc),9.)){lp=vec3(zc,p.y,-p.x);ln=vec3(n.z,n.y,-n.x);lv=vec3(v.z,v.y,-v.x);U=12.;a=U+p.x;}}
 if(p.y<15.+uGl&&uLand.x<.5)for(int i=0;i<2;i++){float s=i==0?1.:-1.;float ph=i==0?0.:12.;float c=(a-ph)/24.;float k=floor(c+.5);float k2=k+(c>k?1.:-1.);
  for(int j=0;j<2;j++){float kk=j==0?k:k2;vec3 l=vec3(s*6.4,7.7+uGl,-((kk*24.+ph)-U))-lp;float d2=dot(l,l);l/=sqrt(d2);
   float cone=smoothstep(-.1,.65,l.y);float at=34.*cone/(6.+d2);vec3 h=normalize(l+lv);
   o+=vec3(1.,.66,.34)*at*(alb*max(dot(ln,l),0.)+gloss*gloss*.5*pow(max(dot(ln,h),0.),mix(12.,90.,gloss)));}}
 if(p.y<12.+uGl)for(int i=0;i<4;i++){if(uDP[i].y<-9.)continue;vec3 l=uDP[i].xyz-p;float d2=dot(l,l);l/=sqrt(d2);vec3 h=normalize(l+v);
  o+=uDC[i]/(1.+d2*uDP[i].w)*(alb*(.25+.75*max(dot(n,l),0.))+gloss*.3*pow(max(dot(n,h),0.),40.));}
 return o;}
vec3 env(vec3 p,vec3 r){ if(uLv<2.5)return vec3(.2,.25,.3);
 if(uLv<3.5)return mix(vec3(.1,.11,.12),vec3(.32,.38,.44),smoothstep(-.1,.5,r.y));
 vec3 e=skyc(normalize(r+vec3(0.,.02,0.)))*.7;
 if(r.y>.04&&p.y<7.2+uGl&&uLand.x<.5){float t=(7.7+uGl-p.y)/r.y;vec3 q=p+r*t;float a=uS-q.z;for(int i=0;i<2;i++){float s=i==0?1.:-1.;float z=mod(a-(i==0?0.:12.)+12.,24.)-12.;float x=q.x-s*6.4;e+=vec3(1.,.7,.4)*5.*exp(-(x*x*.35+z*z*.12))/(1.+t*.05);}}
 float t2=max(11.-abs(p.x),.4)/max(abs(r.x),.03);vec3 q=p+r*t2;if(q.y>0.&&q.y<16.){vec2 id=floor(vec2((uS-q.z)/4.,q.y/3.));float h=hash(mod(id,96.)+3.);vec3 c=mix(vec3(1.,.7,.42),.5+.5*cos(h*40.+vec3(0.,2.,4.)),.45);e+=c*step(.6,h)*.55*exp(-t2*.03);}
 return e;}
`;
const VERT = COMMON + `
attribute vec3 aC,aM;varying vec3 vP,vN,vC,vM,vL,vB;varying vec2 vU;varying vec4 vI;
#ifdef INST
attribute vec4 iA;attribute vec3 iS;attribute vec4 iC;
#endif
void main(){vC=aC;vM=aM;vU=uv;vL=position;vI=vec4(1.);vec3 w;
#ifdef INST
 vec3 p=position*iS;p.x*=iA.w;w=p+vec3(iA.x,iA.y,-(mod(iA.z-uS+uBack,${L}.)-uBack));vN=normalize(normal/iS);vN.x*=iA.w;vI=iC;vL=position*iS;
#else
 vec3 p=position;if(aM.z>4.5){float f=sin((modelMatrix[3].x*1.1+uS-modelMatrix[3].z)*3.2724923)*(aM.z<6.5?.72:.6),y=aM.z<6.5?.88:1.42;if(aM.z>5.5&&aM.z<6.5||aM.z>7.5)f=-f;float c=cos(f),s=sin(f);p.y-=y;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=y;}
 w=(modelMatrix*vec4(p,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);
#endif
 vP=w;vB=bend(w);gl_Position=projectionMatrix*viewMatrix*vec4(vB,1.);
#ifdef INST
 {float cz=-(mod(iA.z-uS+uBack,${L}.)-uBack);vec4 K=cutAt(cz);if(K.z>1.5){if(cz<K.x-.05&&cz>K.y-.05){bool k=wide_(K.z);
#ifndef F_bld
  k=k||(abs(K.z-4.)>.5&&!(K.z>7.5&&abs(abs(iA.x)-7.5)<.01&&iA.y<.01))||(((iA.x>0.&&iA.x<10.95&&iA.y<5.&&abs(iA.x-7.5)>.01)||(abs(iA.x)<.01&&iA.y<1.)));
#endif
  if(k)gl_Position=vec4(2.,2.,2.,1.);}
#ifndef F_bld
  bool wd=wide_(K.z);if((wd&&abs(iA.x)>10.&&cz<K.x+(iA.y>5.?26.:9.)&&cz>K.y-(iA.y>5.?26.:9.))||(((iA.y>8.2&&iA.y<8.6)||(abs(iA.x)<.01&&iA.y<1.))&&cz<K.x+52.&&cz>K.y))gl_Position=vec4(2.,2.,2.,1.);
#endif
 }{float q=(uPb-cz)/48.;int j=int(floor(q));if(j>=0&&j<10){float h=uPl[j],e=1.2;
#ifdef F_bld
  e=0.;
#endif
  if(h!=0.&&iA.x*sign(h)>9.7&&abs(iA.x)<20.&&abs(fract(q)-.5)*48.<abs(h)+e)gl_Position=vec4(2.,2.,2.,1.);}} // a special place stands here, see places.js
 if(iA.w==0.)gl_Position=vec4(2.,2.,2.,1.);}
#endif
}`;
const VARY = 'varying vec3 vP,vN,vC,vM,vL,vB;varying vec2 vU;varying vec4 vI;';
const FR = {
  solid: `uniform sampler2D tD;void main(){vec3 n=normalize(vN),v=normalize(vw(vP,vB));if(dot(n,v)<0.)n=-n;
 vec2 tu=vU;
#ifdef PL
 if(vM.z>3.5)tu.x=fract(tu.x+.25*floor(uT*.2+.01));
#endif
 vec3 tx=texture2D(tD,tu).rgb;
#ifdef PL
 tx*=tx;
#endif
 vec3 a=vC*vI.rgb*tx;float g=vM.y,e=vM.x;
 if(uLv>1.5){vec4 t=texture2D(tN,vL.zy*.31+vL.x*.17);float w=smoothstep(.62,.8,texture2D(tN,vL.xz*.11+.3).a);a*=.78+.4*t.a;a=mix(a,vec3(.1,.085,.07),w*.35*step(e,.01));n=normalize(n+vec3(t.r-.5,t.g-.5,0.)*.1);g*=.8+.3*t.a;}
 vec3 c=lit(vP,n,v,a,g);if(uLv>1.5){float f=.05+.95*pow(clamp(1.-dot(n,v),0.,1.),5.);c+=env(vP,reflect(-v,n))*g*g*(f+.09);}
 float ph=fract(uT*2.6);float fl=vM.z<.5?1.:(vM.z<1.5?step(ph,.5):step(.5,ph))*(.55+.45*step(.5,fract(uT*13.)));
 
#ifdef PL
 fl=vM.z>2.5&&vM.z<3.5?.35+.65*step(.5,fract(uT*.8+vL.z*.9)):1.;
#endif
 if(uLv<3.5)c=mix(c,vC*tx*(.55+.3*min(e,1.)),step(.01,e));else c+=vC*tx*e*fl;
 gl_FragColor=vec4(fogged(c,vB),1.);}`,
  bld: `uniform sampler2D tA,tM,tS;void main(){vec3 n=normalize(vN),v=normalize(vw(vP,vB));float side=step(.5,abs(n.x));vec2 q=vec2(side>.5?vL.z*(n.x>0.?-1.:1.):vL.x*(n.z<0.?-1.:1.),vP.y);
 vec2 uv=vec2(q.x/19.2,(q.y-4.6)/25.6);vec3 m=texture2D(tM,uv).rgb;vec3 a,em=vec3(0.);float g=.15;float roof=step(.5,n.y);
 vec2 id=floor(vec2(q.x/2.4,(q.y-4.6)/3.2));float sd=floor(vI.w*61.+.5);float h=hash(id+sd*7.);
 if(uLv<1.5){a=mix(vI.rgb*1.25,vec3(1.,.72,.34),m.b>.6&&q.y>4.6?1.:0.);a=mix(a,vI.rgb,roof);}
 else{a=texture2D(tA,uv).rgb*mix(vec3(.75),vI.rgb,.5)*.75;float dx=texture2D(tM,uv+vec2(.002,0.)).g-m.g,dy=texture2D(tM,uv+vec2(0.,.002)).g-m.g;vec3 T=side>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);n=normalize(n-T*dx*1.6-vec3(0.,1.,0.)*dy*1.6);g=m.b*.8;
  float hu=fract(h*53.7);vec3 wc=hu<.62?vec3(1.,.62,.28):hu<.74?vec3(.45,.85,1.):hu<.79?vec3(1.,.25,.5):vec3(1.,.85,.6);float on=step(fract(h*17.3),.36);em=wc*m.r*on*(.7+1.5*fract(h*91.))*step(.25,m.r);vec2 fw=fwidth(q)/vec2(2.4,3.2);em=mix(em,vec3(1.,.68,.42)*m.r*.42,smoothstep(.12,.45,max(fw.x,fw.y)));
  if(q.y<4.6){vec3 s=texture2D(tS,vec2(q.x/28.+sd/8.,q.y/4.6)).rgb;s=s*s;a=s*.35+.02;em=s*2.1;g=.5;}
  a=mix(a,vec3(.05),roof);em*=1.-roof;if(q.y>4.5&&q.y<4.9){a=vec3(.1);em=vec3(0.);}}
 vec3 c=lit(vP,n,v,a,g*.35);if(uLv>1.5){float f=.05+.9*pow(clamp(1.-dot(n,v),0.,1.),4.);c+=skyc(normalize(reflect(-v,n)+vec3(0.,.01,0.)))*m.b*step(4.6,q.y)*f*(1.-roof);}
 c+=em*(uLv<3.5?.16:1.);gl_FragColor=vec4(fogged(c,vB),1.);}`,
  sign: `uniform sampler2D tG;void main(){vec3 n=normalize(vN),v=normalize(vw(vP,vB));float cell=floor(vI.w+.5);vec2 u=vU;bool face=abs(n.z)>.5;
 vec3 t=cell<7.5?texture2D(tG,vec2((cell+u.x)/8.,.25+u.y*.75)).rgb:texture2D(tG,vec2((cell-8.+u.x)/4.,u.y*.25)).rgb;
 if(!face)t=vec3(.05);vec3 c=lit(vP,n,v,t*.5+.02,.4);float f=.85+.15*step(.1,hash(vec2(floor(uT*9.),cell)));
 c+=t*t*(uLv<1.5?.4:uLv<3.5?.25:cell>7.5?1.1:3.4*f);gl_FragColor=vec4(fogged(c,vB),1.);}`,
  glass: `void main(){vec3 n=normalize(vN),v=normalize(vw(vP,vB));float f=.1+.9*pow(1.-abs(dot(n,v)),3.);float s=smoothstep(.42,.5,fract((vP.x+vP.y)*.13))*smoothstep(.62,.54,fract((vP.x+vP.y)*.13));gl_FragColor=vec4(vec3(.03,.05,.06)+env(vP,reflect(-v,n))*f*.35+s*vec3(.05,.07,.08),1.);}`,
  road: `uniform sampler2D tR;uniform vec2 uRes;uniform vec3 uCar;uniform vec4 uPud[4];void main(){
 vec4 K=cutAt(vP.z);
#ifdef CUTS
 bool inz=vP.z<K.x&&vP.z>K.y;bool wide=wide_(K.z);
#ifdef SEA
 if(!inz||!wide)discard;
#else
 if(inz&&wide)discard;{float j=(texture2D(tN,vec2(vP.x,uS-vP.z)/8.).a-.5)*2.2;if(uPit.y<uPit.x&&vP.z<uPit.x-.7+j&&vP.z>uPit.y+.7+j&&abs(vP.x)<7.1)discard;}
#endif
#endif
 vec3 v=vw(vP,vB);float dist=length(v);v/=dist;float al=uS-vP.z,x=vP.x;
#ifdef SEA
 bool jn=K.z>19.5;vec2 jc=vec2(vP.x,(K.x+K.y)*.5-vP.z);float jm=max(abs(jc.x),abs(jc.y)),jq=min(abs(jc.x),abs(jc.y));if(jn&&abs(jc.x)>abs(jc.y)){x=jc.y;al=jc.x+960.;}
#endif
 vec2 p=vec2(x,al);vec4 n1=texture2D(tN,p/8.),n2=texture2D(tN,p.yx/3.+.37),pd=texture2D(tN,p/32.+.1);
 float aa=fwidth(x)+.01,lz=fwidth(al)+.02;float lane=0.;for(int i=-1;i<2;i++){float d=i==0?abs(abs(x)-.17):abs(x-float(i)*3.6);float w=i==0?.09:.07;float ds=i==0?1.:1.-smoothstep(4.-lz,4.+lz,abs(mod(al,12.)-6.)+2.);lane=max(lane,(1.-smoothstep(w,w+aa,d))*ds);}
 float edge=1.-smoothstep(.07,.07+aa,abs(abs(x)-7.));vec3 paint=mix(vec3(.62),vec3(.75,.5,.1),max(edge,step(abs(x),.6)));float mk=max(lane,edge);
 // an arrow in the middle of each lane, pointing the way that side drives; before a junction the outer lane also turns
 {float sd=sign(x),lx=(abs(x)-(abs(x)<3.6?1.98:5.3))*1.,q=mod(sd*al,48.)-24.,f=lz*.5,aw=(1.-smoothstep(.09,.09+aa,abs(lx)))*smoothstep(-2.4-f,-2.4+f,q)*(1.-smoothstep(.7-f,.7+f,q)),hd=clamp((2.4-q)*.29,0.,.5);aw=max(aw,(1.-smoothstep(hd,hd+aa,abs(lx)))*step(.7,q)*step(q,2.4));
#ifdef SEA
  if(jn)aw=0.;
#endif
  if(abs(x)<7.)mk=max(mk,aw*(1.-smoothstep(70.,120.,dist)));}
#ifdef SEA
 float jo=1.,jp=0.;if(jn){float zb,js=abs(jc.x)>abs(jc.y)?step(.25,jc.x*jc.y):step(.25,-jc.x*jc.y);if(K.z<20.5){jo=step(11.9,jm);mk*=jo;zb=step(8.,jm)*step(jm,10.9)*step(jq,6.9)*step(.5,fract(x*.8333+.25));zb=max(zb,step(12.1,jm)*step(jm,12.6)*step(jq,7.)*js);jp=step(7.55,jq);}
  else{float r=length(jc),g=atan(jc.y,jc.x);jo=step(23.8,jm);mk*=jo;zb=step(20.3,jm)*step(jm,23.2)*step(jq,6.9)*step(.5,fract(x*.8333+.25));float ap=step(7.5,jq);zb=max(zb,(1.-smoothstep(.07,.07+aa,abs(r-13.5)))*step(.45,fract(g*3.8197)));zb=max(zb,1.-smoothstep(.07,.07+aa,abs(r-8.6)));zb=max(zb,(1.-smoothstep(.07,.07+aa,abs(r-18.6)))*ap);zb=max(zb,js*(1.-ap)*step(.5,fract(x*.55))*(1.-smoothstep(.14,.14+aa,abs(r-19.2))));jp=step(19.4,r)*step(7.55,jq);}mk=max(mk*(1.-jp),zb*(1.-jp));if(zb>0.)paint=vec3(.66);}
#endif
 if(uLv<1.5){vec3 a=mix(vec3(.085,.115,.16),paint*1.2,mk);gl_FragColor=vec4(fogged(a,vB),1.);return;}
 // stones, polished wheel tracks, repairs with tar seams, manholes, cracks
 vec4 st=texture2D(tN,p*1.125),s2=texture2D(tN,p.yx*.609375+.21);float near=smoothstep(46.,6.,dist);float g=mix(n1.a*.5+n2.a*.5,st.a*.6+s2.a*.4,near*.75);
 float lx=abs(mod(x+7.2,3.6)-1.8);float track=exp(-pow((lx-.82)/.3,2.))*(.65+.35*n1.b);
 vec2 pc=vec2(floor((x+7.2)/3.6),floor(al/12.));float ph=hash(mod(pc,32.)+11.);vec2 pq=vec2(mod(x+7.2,3.6)-1.8,mod(al,12.)-6.);vec2 pz=vec2(.75+fract(ph*13.)*.8,1.2+fract(ph*29.)*3.);
 float pd2=max(abs(pq.x)-pz.x,abs(pq.y)-pz.y)+(n2.a-.5)*.05;float patchy=step(ph,.42)*(1.-smoothstep(-aa,aa,pd2));float seam=step(ph,.42)*(1.-smoothstep(.02,.035+aa,abs(pd2)));
 
#ifdef LITE
 float crack=0.;
#else
 float cr=abs(texture2D(tN,p*vec2(.052,.0208333)+.4).a-.5);float crack=(1.-smoothstep(.0,.012+dist*.0006,cr))*smoothstep(.45,.7,texture2D(tN,p/48.+.6).b)*(1.-patchy);
#endif
 vec3 a=mix(vec3(.066,.067,.07),vec3(.085,.083,.08),n1.a)*(.35+1.3*g);a+=vec3(.15,.147,.135)*smoothstep(.6,.78,st.a)*near*.55;a*=1.-track*.42;a=mix(a,a*vec3(.5,.5,.53),patchy*.75);a*=1.-max(seam*.75,crack*.4);
 float mi=mod(floor(al/24.),16.);vec2 mq=vec2(x+5.4-3.6*mod(mi*3.+floor(mi/4.),4.)-.55,mod(al,24.)-12.);float mr=length(mq);float hole=(1.-smoothstep(.47,.47+aa,mr));float ribs=max(step(.62,fract(mq.x*5.+.5)),step(.62,fract(mq.y*5.+.5)))*step(mr,.36)+step(.36,mr)*step(mr,.41);a=mix(a,vec3(.27,.265,.26)*(.3+1.15*ribs)*(.6+.6*st.a),hole*.95);a*=1.-(1.-smoothstep(.02,.045+aa,abs(mr-.5)))*.85;a=mix(a,vec3(.1,.1,.105)*(.7+.5*st.a),(1.-smoothstep(.6,.64+aa,mr))*smoothstep(.52,.54,mr));
 vec2 gq=vec2(abs(x)-7.22,mod(al+sign(x)*4.,24.)-12.);float gb=max(abs(gq.x)-.24,abs(gq.y)-.55);float grt=1.-smoothstep(0.,aa,gb);a=mix(a,mix(vec3(.004),vec3(.3,.3,.3),max(step(.52,fract(gq.y*8.)),step(.19,abs(gq.x)))),grt*.95);hole=max(hole,grt);
 a=mix(a,a*.6,pd.b*.6);
 a=mix(a,paint*(.55+.5*g),mk*(.55+.45*smoothstep(.3,.6,n1.a)));
 float wet=clamp(mix(.4,1.,pd.b)+track*.3-patchy*.12-hole*.5,0.,1.);vec4 rp=texture2D(tN,p/2.+vec2(uT*.05,-uT*.09));vec2 nn=(n1.rg-.5)*.55+(n2.rg-.5)*.35+(rp.rg-.5)*.3*pd.b+(st.rg-.5)*near*.55*(1.-pd.b);
 vec2 rc=floor(p*2.2);float rh=hash(mod(rc,844.8));vec2 rf=fract(p*2.2)-.5;float rt=fract(uT*1.7+rh*9.);float rr=length(rf-vec2(rh-.5,fract(rh*7.)-.5)*.5);float ring=step(K.z,1.5)*smoothstep(.04,0.,abs(rr-rt*.3))*(1.-rt)*(1.-rt)*step(.45,fract(rh*31.))*smoothstep(26.,8.,dist)*step(2.5,uLv);nn+=normalize(rf+.001)*ring*.5;

#ifdef CUTS
 if(inz&&K.z>1.5&&K.z<7.5){if(K.z<2.5){vec2 tq=floor(p/1.2);float ck=mod(tq.x+tq.y,2.);vec2 tf=abs(fract(p/1.2)-.5);float gr=smoothstep(.485,.5,max(tf.x,tf.y))*near;a=mix(vec3(.34,.31,.27),vec3(.1,.085,.08),ck)*(.75+.5*n1.a);a=mix(a,vec3(.5,.36,.12),step(abs(abs(x)-3.6),.12));a*=1.-gr*.6;nn*=.1;wet=.62+.2*ck;if(K.z>2.2){a=mix(vec3(.07,.09,.12),vec3(.1,.12,.15),step(1.,mod(tq.x+tq.y,2.)))*(.6+.8*st.a);a=mix(a,vec3(.05,.3,.4),step(abs(abs(x)-5.9),.08));nn=(st.rg-.5)*.3*near;wet=.16;}}
  else if(K.z>6.5){a=vec3(.05,.047,.043)*(.4+1.5*st.a)*(.6+.8*n1.a);nn*=.6;wet=.22;}
  else if(K.z>5.5){float pw=smoothstep(2.6,3.4,abs(x-sin(al*.0490874)*1.7)+(n1.a-.5)*1.6);float bl=.5+.9*st.a;a=mix(vec3(.13,.095,.06)*(.5+.9*g),mix(vec3(.035,.12,.025),vec3(.085,.2,.04),n1.a)*bl,pw);nn=(st.rg-.5)*.9*near;wet=mix(.3,.1,pw);
   if(uLand.x>.5){float rm=1.-smoothstep(6.9,7.6,abs(x)+(n1.a-.5)*1.1);vec3 ro=vec3(.085)*(.5+1.*st.a);ro=mix(ro,paint*.9,mk);vec3 gd;vec2 gn=(st.rg-.5);float gw=.05,sea=0.;vec4 w1=texture2D(tN,p/23.+vec2(uT*.03,uT*.02)),w2=texture2D(tN,p.yx/9.-vec2(uT*.05,uT*.03));
    if(uLand.x<1.5){float xs=25.+sin(al*.045)*3.+sin(uT*.8+al*.07)*1.4;gd=vec3(.5,.37,.22)*(.55+.6*n1.a)*mix(1.,.45,smoothstep(xs-5.,xs,x));sea=smoothstep(xs,xs+.8,x);float fo=smoothstep(2.4,.2,abs(x-xs-1.4+(n1.a-.5)*3.))+smoothstep(.7,1.,sin((x-xs)*.5-uT*1.2+w1.a*5.))*.35*step(xs,x)*smoothstep(xs+30.,xs,x);gd=mix(gd,vec3(.004,.03,.045),sea);gd+=vec3(.5,.5,.48)*fo*.6;gw=mix(.12+.5*smoothstep(xs-4.,xs,x),1.,sea);gn=mix(gn,(w1.rg-.5)*2.+(w2.rg-.5)*1.4,sea);}
    else if(uLand.x<2.5){float ic=smoothstep(33.,36.,x+(n1.a-.5)*5.)*smoothstep(64.,60.,x);gd=mix(vec3(.13,.12,.12),vec3(.62,.68,.76),smoothstep(.3,.6,n1.a+abs(x)*.012))*(.6+.5*st.a);gd=mix(gd,vec3(.02,.05,.08),ic);gw=mix(.12,.95,ic);gn*=1.-ic*.7;ro=mix(ro,vec3(.5,.55,.62),smoothstep(.62,.8,n1.a)*.45*(1.-mk));}
    else{float ri=sin(al*1.1+x*.5+n1.a*7.)*.5+.5;gd=mix(vec3(.5,.24,.11),vec3(.62,.33,.16),n1.a)*(.6+.35*ri*near+.3*st.a);gn+=vec2(0.,ri-.5)*.5*near;ro=mix(ro,vec3(.45,.22,.1),smoothstep(.55,.85,n1.a)*.6);}
    a=mix(gd,ro,rm);nn=mix(gn,(st.rg-.5)*.6*near,rm);wet=mix(gw,uLand.x<1.5?.55:uLand.x<2.5?.4:.06,rm);}}
  else if(K.z>4.5){vec2 tq=abs(fract(p/vec2(3.6,4.8))-.5);float gr=smoothstep(.494,.5,max(tq.x,tq.y))*near;a=vec3(.17,.17,.165)*(.6+.7*g);a=mix(a,a*.3,smoothstep(.6,.8,n1.b)*.5);a*=1.-gr*.6;a=mix(a,vec3(.6,.42,.03),step(abs(abs(x)-2.1),.07));nn*=.7;wet=.5+.3*pd.b;}
  else{vec2 q=p;vec4 w1=texture2D(tN,q/23.+vec2(uT*.03,uT*.02)),w2=texture2D(tN,q.yx/9.-vec2(uT*.05,uT*.03)),w3=texture2D(tN,q/3.1+uT*.08);nn=(w1.rg-.5)*2.4+(w2.rg-.5)*1.7+(w3.rg-.5)*.6*near;a=vec3(.004,.016,.022);wet=1.;a+=vec3(.1,.14,.15)*smoothstep(.66,.8,w2.a*.6+w1.a*.4);}}
#endif
#ifdef SEA
 if(jn&&jp>.5){vec2 tq=abs(fract(p/1.2)-.5);a=vec3(.2,.195,.19)*(.55+.7*g)*(1.-smoothstep(.47,.5,max(tq.x,tq.y))*near*.5);wet=.3+.25*pd.b;nn*=.5;}
#endif
 float pud=0.;for(int i=0;i<4;i++){vec2 q=(vec2(x,vP.z)-uPud[i].xy)/uPud[i].zw;pud=max(pud,smoothstep(1.,.86,length(q)+(n1.a-.5)*.7));}
#ifndef SEA
 if(pud>0.){vec4 w1=texture2D(tN,p/2.3+vec2(uT*.11,uT*.07)),w2=texture2D(tN,p.yx/1.1-vec2(uT*.13,uT*.05));a*=1.-pud*.72;a+=vec3(.12,.16,.19)*pud*(1.-pud)*3.2;nn=mix(nn,(w1.rg-.5)*.34+(w2.rg-.5)*.2,pud);wet=mix(wet,1.,pud);}
#endif
 vec3 n=normalize(vec3(nn.x*.35,1.,nn.y*.35));vec3 c=lit(vP,n,v,a,mix(.35,.75,wet));
 if(uLv>3.5){vec3 q=vP-uCar;q=vec3(q.x*uWay.x+q.z*uWay.y,q.y,q.z*uWay.x-q.x*uWay.y);float hz=-q.z;float bm=smoothstep(2.,7.,hz)*exp(-hz*.045)*smoothstep(.36,.0,abs(q.x)/(hz*.9+3.));c+=(a*5.+.05*wet)*vec3(1.,.86,.66)*bm*.75;}
 if(uLv>2.5){vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.-uv.y;float sp=mix(1.6,.55,pd.b)/(1.+dist*.035);vec2 o=nn*vec2(.05,.11)*sp;vec3 r=vec3(0.);float ws=0.;
  
#ifdef LITE
  for(int i=0;i<4;i++){float k=(float(i)-1.5)*1.2;
#else
  for(int i=0;i<6;i++){float k=(float(i)-1.5);
#endif
float w=exp(-k*k*.18);r+=min(texture2D(tR,uv+o+vec2(nn.y*.006*k,-k*.011*sp)).rgb,vec3(9.))*w;ws+=w;}r/=ws;
  float f=.12+.88*pow(clamp(1.-v.y,0.,1.),3.);f=max(f,pud*.62);c=mix(c,r*vec3(.96,.98,1.),clamp(f*wet*(uLv<3.5?.85:1.05),0.,.93));}
 c+=vec3(.5,.55,.6)*ring*.03;gl_FragColor=vec4(fogged(c,vB),1.);}`,
  cone: `void main(){vec3 n=normalize(vN),v=normalize(vw(vP,vB));float k=pow(abs(dot(n,v)),1.8);float h=clamp(vL.y/7.5,0.,1.);float s=.6+.6*texture2D(tN,vec2(vP.x*.05,vP.y*.06+uT*.05)+vec2(uS-vP.z,0.)/32.).b;
 float d=length(cameraPosition-vB);float a=k*pow(h,1.5)*s*.3*smoothstep(3.,14.,d)*exp(-d*.006);gl_FragColor=vec4(vec3(1.,.68,.36)*a,1.);}`
};
const QV = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

class Engine {
  constructor(canvas, opt = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.film });
    r.outputEncoding = THREE.LinearEncoding; r.autoClear = false; r.setPixelRatio(1);
    this.lite = !!opt.lite; this.LV = 6; this.nitro = 0; this.flash = 0; this.back = 48;
    this.u = { uS: { value: 0 }, uT: { value: 0 }, uLv: { value: 6 }, uBack: { value: 48 }, uBend: { value: 0 }, uCut: { value: new THREE.Vector4() }, uCuq: { value: new THREE.Vector4() }, uPit: { value: new THREE.Vector2() }, uGl: { value: 0 }, uWay: { value: new THREE.Vector4(1, 0, 0, 0) }, uArc: { value: new THREE.Vector4() }, uArq: { value: new THREE.Vector4() }, uMood: { value: new THREE.Vector4() }, uBo: { value: new THREE.Vector4() }, uLand: { value: new THREE.Vector2() }, uHil: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(1e4, 1e4 + 1, 0)) }, uH0: { value: 0 }, uHs: { value: 1 }, uPud: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 1e4, 1, 1)) }, uDP: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -50, 0, 1)) }, uDC: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, tN: { value: noiseTex() }, tD: { value: LOOK.tex(decals) }, tS: { value: LOOK.tex(shops) }, tG: { value: LOOK.tex(signs) }, tR: { value: null }, uRes: { value: new THREE.Vector2() }, uCar: { value: new THREE.Vector3() }, uPl: { value: new Array(10).fill(0) }, uPb: { value: 0 } };
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(70, .5, .3, 900); this.mcam = this.cam.clone(); this.detail = []; this.noMirror = []; this.vol = [];
    this.matSolid = this.mat('solid'); this.matSolid.side = THREE.DoubleSide; this.city(); this.fx(); this.post();
  }
  mat(f, inst, extra = {}, o = {}) { return new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, extra), vertexShader: VERT, fragmentShader: COMMON + VARY + FR[f], defines: { ['F_' + f]: 1, ...(inst ? { INST: 1 } : {}), ...(this.lite ? { LITE: 1 } : {}) }, side: inst ? THREE.DoubleSide : THREE.FrontSide, extensions: { derivatives: true }, ...o }); }
  inst(geo, list, mat, o = {}) { // list: [x, y, along, side, sx, sy, sz, r, g, b, seed]
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    if (!g.attributes.aC) { const n = geo.attributes.position.count; g.setAttribute('aC', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); }
    const A = [], S = [], C = []; for (const i of list) { A.push(i[0], i[1], ((i[2] % L) + L) % L, i[3]); S.push(i[4], i[5], i[6]); C.push(i[7], i[8], i[9], i[10]); }
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(S), 3)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(new Float32Array(C), 4)); g.instanceCount = list.length;
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; this.scene.add(m); if (o.detail) this.detail.push(m); if (o.nomirror || (o.small && this.lite)) this.noMirror.push(m); return m;
  }
  mesh(geo) { const m = new THREE.Mesh(geo, this.matSolid); m.frustumCulled = false; this.scene.add(m); return m; }
  city() {
    const R = rngOf(77), box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    const pal = ['#c4563a', '#d98a3d', '#2f8f8a', '#3f5fa8', '#a8443f', '#cf9a4c', '#4f8f9c'].map(col), B = [[], [], []];
    const put = (x, a, w, h, d) => { const c = pal[R() * 7 | 0]; B[R() * 3 | 0].push([x, 0, a, 1, w, h, d, ...c, R()]); };
    for (const s of [-1, 1]) {
      for (let i = 0; i < 24; i++) { if (i === 11 || i === 23) continue; put(s * (18 + R() * .8), i * 16 + 8, 14, 17 + R() * 26, 15.7); }
      for (let i = 0; i < 16; i++) put(s * (36 + R() * 6), i * 24 + 10, 18, 46 + R() * 60, 20);
    }
    B.forEach((b, i) => { const [a, m] = facade(i, 20 + i); this.inst(box, b, this.mat('bld', 1, { tA: { value: a }, tM: { value: m } })).renderOrder = 5; (this.facs || (this.facs = []))[i] = this.mat('bld', 0, { tA: { value: a }, tM: { value: m } }, { side: THREE.DoubleSide }); });
    const sol = this.mat('solid', 1), D = { detail: 1 }, DS = { detail: 1, small: 1 }, one = (x, y, a, s = 1, k = [1, 1, 1], q = [1, 1, 1]) => [x, y, a, s, ...q, ...k, R()], both = (n, f) => { const o = []; for (const s of [-1, 1]) for (let i = 0; i < n; i++) o.push(f(s, i)); return o; };
    // pavement, kerb and barrier
    this.inst(new GB().box(1.9, .09, 0, 3.8, .18, 12, [.2, .2, .21], { gloss: .5 }).geo(), both(32, (s, i) => one(s * 7.5, 0, i * 12 + 6, s)), sol);
    this.inst(new GB().box(0, .45, 0, .16, .3, 11.4, [.3, .31, .32], { gloss: .6 }).box(0, .25, -4, .1, .5, .1, BLK).box(0, .25, 4, .1, .5, .1, BLK).box(-.09, .47, 2, .02, .09, .22, [1, .3, .05], { glow: 1.5 }).box(-.09, .47, -3, .02, .09, .22, [1, .3, .05], { glow: 1.5 }).geo(), both(32, (s, i) => one(s * 7.85, .15, i * 12 + 6, s)).filter(q => !Array.from({ length: 6 }, (_, i) => i * 64 + (q[0] > 0 ? 20 : 52)).some(h => Math.abs(h - q[2]) < 8)), sol, D);
    this.inst(new GB().box(0, .07, 0, 16, .14, 17, [.16, .16, .17], { gloss: .5 }).geo(), both(2, (s, i) => one(s * 19, 0, 184 + i * 192, s)), sol); // the two gaps between the houses have ground too
    // lamps
    const P = [.05, .055, .06]; this.inst(new GB().box(0, 4, 0, .16, 8, .16, P).box(-1, 8, 0, 2.1, .1, .1, P).box(-2.1, 7.93, 0, .8, .1, .3, P).box(-2.1, 7.86, 0, .66, .05, .22, [1, .74, .42], { glow: 16 }).box(0, .5, 0, .3, 1, .3, P).geo(), both(16, (s, i) => one(s * 8.5, 0, i * 24 + (s > 0 ? 0 : 12), s)), sol, D);
    // fire escapes, air conditioners, awnings, pipes
    const fe = new GB(); for (let f = 0; f < 4; f++) { const y = f * 3.2; fe.box(-.6, y, 0, 1.2, .06, 3.4, P); for (let i = 0; i < 9; i++) fe.box(-1.18, y + .5, -1.6 + i * .4, .03, 1, .03, P); fe.box(-1.18, y + 1, 0, .05, .05, 3.4, P).box(-.6, y + 1.6, 0, .5, .06, 4, P, { rx: f % 2 ? .75 : -.75 }); }
    this.inst(fe.geo(), both(13, s => one(s * 11.1, 6.4, R() * L, s)), sol, DS);
    this.inst(new GB().box(-.3, 0, 0, .6, .6, .9, [.4, .4, .4]).box(-.62, 0, 0, .02, .45, .5, BLK).geo(), both(46, s => one(s * 11.2, 6 + R() * 18, R() * L, s)), sol, DS);
    this.inst(new GB().box(-.7, 3.3, 0, 1.5, .07, 3.6, [1, 1, 1], { rz: .32 }).geo(), both(14, s => one(s * 11, 0, R() * L, s, pal[R() * 7 | 0].map(v => v * .7))), sol, D);
    this.inst(new GB().box(0, .5, 0, .6, 1, .6, [.12, .14, .15]).box(0, 1.02, 0, .66, .08, .66, P).geo(), both(12, s => one(s * 9.8, .18, R() * L, s)), sol, DS);
    // vending machines and bus stops, lit
    this.inst(new GB().box(0, .95, 0, .7, 1.9, 1, [.5, .05, .06]).box(-.36, 1.15, 0, .03, 1.1, .8, [.6, .9, 1], { glow: 2.6 }).geo(), both(8, s => one(s * 10.5, .18, R() * L, s)), sol, D);
    // road signs on posts, street names, hydrants and drains
    { const pt = this.mat('solid', 1, { tD: { value: LOOK.tex(plates) } }), ST_ = [.34, .35, .37], uv = (i, u, v) => [(i % 4 + u) / 4, 1 - ((i >> 2) + 1 - v) / 2], post = h => new GB().box(0, h / 2, 0, .09, h, .09, ST_, { gloss: .7, uv0: 1 });
      const round = i => { const b = new GB(), n = 20, y = 2.75, q = .44; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, c = (k + 1) / n * 6.2832, p = t => [Math.cos(t) * q, y + Math.sin(t) * q, .07], w = t => uv(i, .5 + Math.cos(t) * .49, .5 + Math.sin(t) * .49); b.quad([0, y, .07], p(a), p(c), [0, y, .07], [1, 1, 1], { gloss: .5, glow: .22, uv: [uv(i, .5, .5), w(a), w(c), uv(i, .5, .5)] }); } return b.geo(); }, flat = (u0, v0, u1, v1, w, h, y) => new GB().quad([-w / 2, y - h / 2, .07], [w / 2, y - h / 2, .07], [w / 2, y + h / 2, .07], [-w / 2, y + h / 2, .07], [1, 1, 1], { gloss: .5, glow: .25, uv: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] }).geo(), cell = i => [i % 4 / 4 + .002, .5 - (i >> 2) / 2 + .002, (i % 4 + 1) / 4 - .002, 1 - (i >> 2) / 2 - .002];
      const spots = [[round(0), [[8.75, 30], [8.75, 222], [-8.75, 126], [-8.75, 330]]], [round(2), [[8.75, 270], [-8.75, 66]]], [round(1), [[-8.75, 198], [-8.75, 378]]], [flat(...cell(3), .78, .78, 2.7), [[8.75, 78], [8.75, 318], [-8.75, 18], [-8.75, 246]]], [flat(...cell(4), .84, .84, 2.7), [[8.75, 126], [-8.75, 294]]], [flat(...cell(7), .8, .8, 2.7), [[8.75, 174], [-8.75, 150]]]], N = [[8.75, 54, 0], [-8.75, 102, 1], [8.75, 198, 2], [-8.75, 270, 3], [8.75, 342, 1], [-8.75, 354, 0]];
      const disc = q => { const b = new GB(); for (let k = 0; k < 16; k++) { const t = k / 16 * 6.2832, c = (k + 1) / 16 * 6.2832; b.tri([0, 2.75, .05], [Math.cos(t) * q, 2.75 + Math.sin(t) * q, .05], [Math.cos(c) * q, 2.75 + Math.sin(c) * q, .05], [.3, .31, .33], { gloss: .5 }); } return b.geo(); };
      { const L_ = spots.flatMap((q, i) => q[1].filter(p => p[0] < 0).map(p => [p, i > 2])); for (const sq of [false, true]) this.inst(sq ? new GB().box(0, 2.7, .04, .8, .8, .02, [.3, .31, .33], { gloss: .5 }).geo() : disc(.44), L_.filter(q => q[1] === sq).map(([[x, a]]) => one(x, .18, a)), sol, DS); } // on the left we see the backs: those signs are for the other side
      for (const [g, l] of spots) this.inst(g, l.filter(p => p[0] > 0).map(([x, a]) => one(x, .18, a)), pt, DS); for (let k = 0; k < 4; k++) this.inst(flat(.252, .5 - (k + 1) / 8 + .002, .748, .5 - k / 8 - .002, 2.1, .42, 3.05), N.filter(q => q[2] === k).map(([x, a]) => one(x, .18, a)), pt, DS);
      const pg = new GB().box(0, 1.6, 0, .09, 3.2, .09, ST_, { gloss: .7 }).box(0, 2.72, .02, .5, .1, .05, ST_).geo(); this.inst(pg, [...spots.flatMap(q => q[1]), ...N].map(([x, a]) => one(x, .18, a)), sol, D);
      const RD = [.72, .035, .02], hy = new GB(), o = { gloss: .8 }; hy.box(0, .06, 0, .44, .12, .44, [.3, .3, .31], o); for (const e of [0, .785]) hy.box(0, .5, 0, .27, .82, .27, RD, { ry: e, gloss: .8 }).box(0, .93, 0, .35, .1, .35, RD, { ry: e, gloss: .8 }).box(0, 1.02, 0, .22, .12, .22, RD, { ry: e, gloss: .8 }).box(0, .3, 0, .33, .06, .33, RD, { ry: e, gloss: .8 }); hy.box(0, 1.11, 0, .1, .08, .1, [.8, .6, .1], o).box(0, .68, 0, .62, .17, .17, RD, o).box(0, .68, .2, .2, .2, .16, RD, o).box(0, .68, .3, .15, .15, .06, [.75, .75, .72], o); for (const e of [-1, 1]) hy.box(e * .33, .68, 0, .06, .21, .21, [.75, .75, .72], o); this.inst(hy.geo(), both(6, (s, i) => one(s * 8.2, .18, i * 64 + (s > 0 ? 20 : 52), s)), sol, D); }
    // overhead cables
    const cb = new GB(), n = 12, sag = i => 1.6 * Math.pow(i / n * 2 - 1, 2); for (let i = 0; i < n; i++) { const x0 = (i / n * 2 - 1) * 11.5, x1 = ((i + 1) / n * 2 - 1) * 11.5, y0 = sag(i), y1 = sag(i + 1); cb.box((x0 + x1) / 2, (y0 + y1) / 2, 0, 2.02, .035, .035, [.01, .01, .01], { rz: Math.atan2(y1 - y0, x1 - x0) }); }
    this.inst(cb.geo(), Array.from({ length: 18 }, () => one(0, 10 + R() * 7, R() * L, 1)), sol, DS);
    // gantries with signals
    const gt = new GB().box(0, 7.1, 0, 17, .16, .3, P).box(0, 7.7, 0, 17, .1, .1, P); for (let i = 0; i < 18; i++) gt.box(-8.1 + i * .95, 7.4, 0, .06, .75, .06, P, { rz: i % 2 ? .6 : -.6 }); for (const s of [-1, 1]) gt.box(s * 8.4, 3.8, 0, .24, 7.6, .24, P);
    for (const x of [-5.4, -1.8, 1.8, 5.4]) gt.box(x, 6.55, x < 0 ? -.1 : .1, .42, .95, .2, BLK).box(x, 6.28, x < 0 ? -.22 : .22, .24, .24, .03, [.1, 1, .55], { glow: 7 }); this.gan = this.inst(gt.geo(), [40, 136, 232, 328].map(a => one(0, 0, a)), sol, D);
    // parked cars behind the barrier
    if (window.modelCar || typeof modelCar === 'function') [['sedan', '#54606b', 0], ['hatch', '#7d1f1c', 1], ['suv', '#1f3d4d', 0], ['hatch', '#8d8f8a', 2], ['sedan', '#17191c', 3]].forEach(([k, h, look]) => this.inst(modelCar(k, h, { on: 0, look }), both(this.lite ? 2 : 5, s => one(s * 9.95, .18, R() * L, s)), sol, DS));
    // drones with red lights
    this.inst(new GB().box(0, 0, 0, 1.2, .3, .9, P).box(-.7, 0, .2, .3, .1, .3, RED, { glow: 9 }).box(.7, 0, .2, .3, .1, .3, RED, { glow: 9 }).geo(), Array.from({ length: 9 }, () => one(R() * 16 - 8, 17 + R() * 16, R() * L)), sol, D);
    // neon signs
    const sg = this.mat('sign', 1), T = [], bx = new THREE.BoxGeometry(1, 1, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const h = 3 + R() * 3.4, w = h / 3; T.push([s * (11 - w / 2 - .1), 6 + R() * 8, i * L / 26 + R() * 8, 1, w, h, .22, 1, 1, 1, R() * 8 | 0]); }
    [88, 184, 280, 376].forEach((a, i) => T.push([i % 2 ? -4 : 4, 8.4, a, 1, 5, 2.5, .2, 1, 1, 1, 8 + i])); { const br = new GB(); for (const y of [-.36, .36]) br.box(0, y * 3.4, 0, 1.3, .1, .1, P).box(.5, y * 3.4, 0, .1, .34, .34, P); this.inst(br.geo(), T.slice(0, 52).map(q => one(Math.sign(q[0]) * 10.7, q[1], q[2], Math.sign(q[0]))), sol, DS); } this.ovr = [[this.inst(bx, T, sg, D), 52]];
    const gp = new GB().box(0, 8.3, 0, 22, .12, .12, P); this.ovr.push([this.inst(gp.geo(), [88, 184, 280, 376].map(a => one(0, 0, a)), sol, D), 0], [this.gan, 0]);
    // light beams
    const cone = new THREE.CylinderGeometry(.25, 3.7, 7.5, 24, 1, true); cone.translate(0, 3.75, 0);
    this.vol.push(this.inst(cone, both(16, (s, i) => one(s * 6.4, .1, i * 24 + (s > 0 ? 0 : 12))), this.mat('cone', 1, {}, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }), { nomirror: 1 }));
    // road
    const rg = new THREE.PlaneGeometry(15.4, 1, 1, 128); rg.rotateX(-Math.PI / 2);
    this.road = new THREE.Mesh(rg, this.mat('road')); this.road.scale.z = L; this.road.frustumCulled = false; this.road.renderOrder = 3; this.scene.add(this.road); this.noMirror.push(this.road); this.roadA = this.road.material; this.roadB = this.mat('road'); this.roadB.defines.CUTS = 1; const sm = this.mat('road'); sm.defines.CUTS = sm.defines.SEA = 1; const wg = new THREE.PlaneGeometry(190, 1, 1, 128); wg.rotateX(-Math.PI / 2); this.sea = new THREE.Mesh(wg, sm); this.sea.scale.z = L; this.sea.frustumCulled = false; this.sea.renderOrder = 4; this.scene.add(this.sea); this.noMirror.push(this.sea); this.sea.visible = false;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*400.+cameraPosition,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: COMMON + 'varying vec3 d;float jn(float x,float s){float i=floor(x);return mix(hash(vec2(i,s)),hash(vec2(i+1.,s)),x-i)-.5;}float jag(float h,float s){return jn(h*7.,s)*.2+jn(h*19.,s+3.)*.075+jn(h*53.,s+7.)*.026;}float ray(float a,float w){a=abs(a);return smoothstep(w,w*.35,a)*9.+w*1.1/(a+w)*exp(-a*9.);}void main(){vec3 n=normalize(d);gl_FragColor=vec4(skyc(vec3(n.x,abs(n.y),n.z)),1.);if(uBo.w>.003){float h=abs(n.y),a=atan(n.x,-n.z)-uBo.x,s=uBo.z,m=jag(h,s),g=(jag(h+.004,s)-jag(h-.004,s))*125.,b=ray((a-m)/sqrt(1.+g*g),.0036*(.6+h));for(int i=0;i<3;i++){float q=float(i)+1.,t=.2+.5*hash(vec2(q,s)),l=.1+.2*hash(vec2(q+9.,s)),k=(t-h)/l;if(k>0.&&k<1.)b+=ray(a-jag(t,s)-(hash(vec2(q+5.,s))>.5?1.:-1.)*k*l*.8-(jag(h,s+q*11.)-jag(t,s+q*11.))*.7,.0024*(1.-k*.7))*.55*(1.-k*k);}gl_FragColor.rgb+=vec3(.72,.82,1.)*b*uBo.w*smoothstep(.0,.06,h);}float s=max(dot(n,normalize(vec3(.2,.12,-1.))),0.);gl_FragColor.rgb+=(uMood.rgb+vec3(.1,.12,.1))*uLand.y*(smoothstep(.9972,.9978,s)*5.+pow(s,90.)*.7);if(uLand.x>1.5){vec2 g=n.xy/max(abs(n.z),.2)*70.;vec2 id=floor(g);float h=hash(id+300.);gl_FragColor.rgb+=vec3(.8,.85,1.)*uLand.y*step(.965,h)*smoothstep(.22,.0,length(fract(g)-.5))*smoothstep(.12,.5,n.y)*2.;}}' })); sky.renderOrder = 9; sky.frustumCulled = false; this.scene.add(sky);
  }
  fx() {
    const R = rngOf(3), n = this.lite ? 900 : 1700, p = [], e = [], ix = []; for (let i = 0; i < n; i++) { const b = [R(), R(), R()]; for (let k = 0; k < 4; k++) { p.push(...b); e.push(k % 2 ? 1 : -1, k > 1 ? 1 : 0); } const o = i * 4; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 2));
    this.rainU = { uO: { value: new THREE.Vector3() }, uV: { value: new THREE.Vector3(0, -1, 0) } };
    this.rain = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.rainU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `attribute vec2 e;uniform vec3 uO,uV;varying float a;void main(){vec3 B=vec3(26.,16.,44.);vec3 w=mod(position*B+uO-cameraPosition,B)-B*.5+cameraPosition;w+=uV*e.y;vec4 v=viewMatrix*vec4(w,1.);v.x+=e.x*(.0045-v.z*.00045);a=smoothstep(.8,3.,-v.z)*smoothstep(22.,8.,-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.55,.62,.68)*clamp(a,0.,1.)*.2,1.);}' })); this.rain.frustumCulled = false; this.scene.add(this.rain); this.noMirror.push(this.rain);
    const W = this.lite ? 46 : 80, wp = [], we = [], wi = []; for (let i = 0; i < W; i++) { const s = R() < .5 ? -1 : 1, b = [s * (1.9 + R() * 7), .15 + R() * R() * 6, R()]; for (let k = 0; k < 4; k++) { wp.push(...b); we.push(k % 2 ? 1 : -1, k > 1 ? 1 : 0); } const o = i * 4; wi.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const wg = new THREE.BufferGeometry(); wg.setIndex(wi); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('e', new THREE.Float32BufferAttribute(we, 2)); this.windU = { uW: { value: 0 }, uP: { value: 0 }, uX: { value: 0 } };
    this.wind = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.windU), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: COMMON + 'attribute vec2 e;uniform float uW,uP,uX;varying float a;varying vec2 q;void main(){float z=mod(position.z*60.+uP,60.)-48.;vec3 w=vec3(position.x+uX*.6,position.y+uGl,z-e.y*(2.+uW*9.));vec4 v=viewMatrix*vec4(bend(wy(w)),1.);v.xy+=(abs(position.x)>position.y?vec2(0.,1.):vec2(1.,0.))*e.x*(.006+.0011*-v.z);q=e;a=uW*smoothstep(-46.,-20.,z)*smoothstep(.6,3.,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;varying vec2 q;void main(){float k=max(1.-abs(q.x),0.);gl_FragColor=vec4(vec3(.55,.75,.9)*clamp(a,0.,1.)*k*max(q.y*(1.-q.y),0.)*1.7,1.);}' })); this.wind.frustumCulled = false; this.scene.add(this.wind); this.noMirror.push(this.wind);
    const K = this.SN = this.lite ? 620 : 900, sg = new THREE.BufferGeometry(), si = []; this.sp = new Float32Array(K * 12); this.sa = new Float32Array(K * 8); for (let i = 0; i < K; i++) si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); sg.setIndex(si); sg.setAttribute('position', new THREE.BufferAttribute(this.sp, 3)); sg.setAttribute('s', new THREE.BufferAttribute(this.sa, 2)); this.si = 0; this.sl = {}; this.skU = { uR: { value: 0 } };
    this.skids = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.skU), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: COMMON + 'attribute vec2 s;uniform float uR;varying float a,e,al;void main(){a=s.x;e=s.y;al=position.z;gl_Position=projectionMatrix*viewMatrix*vec4(bend(vec3(position.x,.014+position.y,uR-position.z)),1.);}', fragmentShader: 'varying float a,e,al;void main(){float d=step(1.5,a),k=d>.5?a-2.:a;float t=step(.42,fract(al*3.1+abs(e)*.9))*step(.12,abs(e));float s=smoothstep(.3,.6,k);float r=step(.1,abs(fract(e*1.5+.5)-.5));vec3 c=d>.5?vec3(.03,.018,.009):vec3(.006,.006,.007);gl_FragColor=vec4(c,clamp((1.-pow(min(abs(e),1.),6.))*mix(k*(.35+t),k*(.72+.24*r),s),0.,1.));}' })); this.skids.frustumCulled = false; this.skids.renderOrder = -1; this.scene.add(this.skids); this.noMirror.push(this.skids);
    const N = this.PN = this.lite ? 420 : 700, q = new THREE.BufferGeometry(); this.pp = new Float32Array(N * 3); this.pc = new Float32Array(N * 4); q.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); q.setAttribute('c', new THREE.BufferAttribute(this.pc, 4)); this.parts = Array.from({ length: N }, () => ({ l: 0 })); this.pi = 0; this.pR = rngOf(9);
    this.pU = { uH: { value: 800 } }; this.pts = new THREE.Points(q, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.pU), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: COMMON + 'attribute vec4 c;varying vec4 k;uniform float uH;void main(){vec4 v=viewMatrix*vec4(bend(wy(position)),1.);float nr=smoothstep(1.,7.,-v.z);k=c.r<0.?vec4(vec3(.03,.031,.034),1.)*-c.r*nr:vec4(c.rgb*nr,0.);gl_Position=projectionMatrix*v;gl_PointSize=c.a*uH/max(-v.z,.5);}', fragmentShader: 'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=k*pow(max(1.-d,0.),k.a>0.?1.1:1.6);}' })); this.pts.frustumCulled = false; this.scene.add(this.pts); this.initFire();
  }
  skid(w, x, along, k) { // one wheel, one piece of rubber; k 0 ends the line
    const l = this.sl[w]; if (!k) { this.sl[w] = null; return; } if (l && along - l[1] < (k > .35 && k < 1.5 ? .5 : 1.3)) return; if (l && along - l[1] < 9) { const i = this.si, p = this.sp, a = this.sa, h = .17, Y = (this.base || 0); this.si = (i + 1) % this.SN; p.set([l[0] - h, l[3], l[1], l[0] + h, l[3], l[1], x - h, Y, along, x + h, Y, along], i * 12); a.set([l[2], -1, l[2], 1, k, -1, k, 1], i * 8); const g = this.skids.geometry.attributes; g.position.needsUpdate = g.s.needsUpdate = true; } this.sl[w] = [x, along, k, this.base || 0];
  }
  noSkids() { this.sp.fill(0); this.sa.fill(0); this.sl = {}; const g = this.skids.geometry.attributes; g.position.needsUpdate = g.s.needsUpdate = true; }
  burst(x, y, z, n, kind, vz = 0, tint) { // spark, fire, orb, spray
    const R = this.pR; if (kind === 'fire') return n > 8 ? this.blast(x, y, z, n > 40 ? 1.5 : 1.05, vz) : this.burn(x, y, z, .9, 1.5, vz); if (kind === 'flame') return this.burn(x, y, z, .5, .75, vz); if (kind === 'soot') { for (let i = 0; i < n; i++) this.puff(2, x, y + (this.base || 0), z, (R() - .5) * 1.2, 1.5 + R() * 1.4, vz + R() * 2, .8 + R() * .5, .5, 1.9 + R()); return; } y += this.base || 0; for (let i = 0; i < n; i++) {
      const p = this.parts[this.pi = (this.pi + 1) % this.PN], a = R() * 6.28, s = R();
      Object.assign(p, { x, y, z, k: kind }); if (kind === 'orb') Object.assign(p, { vx: Math.cos(a) * 4, vy: Math.sin(a) * 4 + 2, vz, l: .5, s: .22, c: [.3, 2.4, 3.2], g: 3 });
      else if (kind === 'ember') Object.assign(p, { vx: (R() - .5) * 5, vy: 2 + R() * 5, vz: vz + (R() - .5) * 4, l: .6 + R() * .9, s: .05 + R() * .06, c: [6, 1.9, .3], g: 1.5 });
      else if (kind === 'glow') Object.assign(p, { vx: 0, vy: 0, vz, l: .3, s: 4 * (tint || 1), c: [.16, .05, .008], g: 0 });
      else if (kind === 'smoke') Object.assign(p, { vx: (R() - .5) * 3, vy: .7 + R() * 1.7, vz: vz + R() * 5, l: .55 + R() * .55, s: 1 + R() * 1.3, c: [.055, .058, .064], g: -.6 });
      else if (kind === 'ring') Object.assign(p, { x: x + Math.cos(i / n * 6.28) * .5, y: y + Math.sin(i / n * 6.28) * .4, vx: Math.cos(i / n * 6.28) * 9, vy: Math.sin(i / n * 6.28) * 6 + 1, vz, l: .4, s: .4, c: [.5, 2.2, 3.6], g: 0 });
      else if (kind === 'splash') Object.assign(p, { x: x + (R() - .5) * 4, vx: Math.cos(a) * 5 * s, vy: 5 + R() * 9, vz: vz + Math.sin(a) * 5 * s, l: .7 + R() * .6, s: .35 + R() * .6, c: [.16, .24, .28], g: 15 });
      else if (kind === 'sheet') { const q = tint || 1; Object.assign(p, { z: z + (R() - .5) * 2, vx: q * (4 + R() * 9), vy: 2 + R() * 6, vz: vz + R() * 9, l: .4 + R() * .45, s: .3 + R() * .75, c: [.13, .17, .19], g: 15 }); }
      else if (kind === 'drop') Object.assign(p, { vx: (tint || 1) * R() * 7, vy: 4 + R() * 6, vz: vz + R() * 8, l: .5 + R() * .4, s: .07 + R() * .1, c: [1.1, 1.5, 1.7], g: 15 });
      else if (kind === 'dust') Object.assign(p, { vx: (tint || (R() - .5) * 3) * (.6 + R() * 2.4), vy: .7 + R() * 1.9, vz: vz + R() * 6, l: .6 + R() * .7, s: .8 + R() * 1.2, c: [.105, .078, .05], g: .5 });
      else if (kind === 'glint') Object.assign(p, { x: x + (R() - .5) * 7, y: y + R() * 3, vx: Math.cos(a) * 7 * s, vy: R() * 6, vz: vz + (R() - .7) * 18, l: .5 + R() * .7, s: .06 + R() * .12, c: [2.2, 3.6, 4.4], g: 13 });
      else if (kind === 'spray') Object.assign(p, { vx: (R() - .5) * 2, vy: .8 + R() * 1.6, vz: vz + R() * 6, l: .35, s: .3 + R() * .35, c: [.05, .055, .06], g: 6 });
      else Object.assign(p, { vx: Math.cos(a) * 9 * s, vy: R() * 7, vz: vz + (R() - .3) * 16, l: .3 + R() * .5, s: .07 + R() * .08, c: tint || [7, 3.4, .9], g: 16 }); p.m = p.l;
    }
  }
  stepParts(dt) { // only what is alive costs anything
    this.stepFire(dt); const fl = .05 + (this.base || 0), L = this.parts, P = this.pp, C = this.pc; let any = false;
    for (let i = 0; i < L.length; i++) { const p = L[i]; if (!(p.l > 0)) continue; any = true; const n = i * 4, l = p.l -= dt; if (l <= 0) { C[n] = C[n + 1] = C[n + 2] = C[n + 3] = 0; continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < fl) { p.y = fl; p.vy *= -.4; } const f = l / p.m, k = p.k, c = p.c; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; C[n] = c[0] * f; C[n + 1] = c[1] * f; C[n + 2] = c[2] * f; C[n + 3] = p.s * (k === 'fire' ? 1.6 - f * .6 : k === 'smoke' || k === 'soot' || k === 'dust' || k === 'sheet' ? 2.4 - f * 1.5 : 1); }
    if (any) { const g = this.pts.geometry.attributes; g.position.needsUpdate = g.c.needsUpdate = true; } }
  post() {
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const M = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: QV, fragmentShader: 'precision highp float;varying vec2 u;' + f, depthTest: false, depthWrite: false });
    this.mDown = M('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(t,u+o*px).rgb,vec3(24.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(l-th,0.)/max(l,.001);s/=1.+l*.06;}c+=s;}gl_FragColor=vec4(c*.25,1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.mUp = M('uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,u+o*px).rgb;c+=texture2D(t,u+(i<2?vec2(o.y,0.):vec2(0.,o.y))*px*1.4).rgb*2.;}gl_FragColor=vec4(c/16.*.9+texture2D(b,u).rgb,1.);}', { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } });
    this.mRay = M('uniform sampler2D t;uniform vec2 c;void main(){vec3 s=vec3(0.);vec2 d=(c-u)*.055;vec2 p=u;float w=1.,z=0.;for(int i=0;i<14;i++){s+=min(texture2D(t,p).rgb,vec3(6.))*w;z+=w;w*=.9;p+=d;}gl_FragColor=vec4(s/z,1.);}', { t: { value: null }, c: { value: new THREE.Vector2(.5, .6) } });
    this.mOut = M(`uniform sampler2D t,b,r;uniform float lv,nit,fl,T,k,sp,wt,as;
vec2 lens(vec2 p){if(wt<.02)return p;vec2 o=p;for(int i=0;i<2;i++){float n=i==0?9.:17.;vec2 g=p*vec2(n,n*as)+vec2(float(i)*.37,T*0.);vec2 id=floor(g),f=fract(g)-.5;float h=fract(sin(dot(id,vec2(12.98,78.23))+float(i))*43758.5),h2=fract(h*91.7),h3=fract(h*53.1);vec2 c=f-(vec2(h2,h3)-.5)*.5;c.y*=.7;float r=.1+.22*h3,on=step(h,wt*.42);float m=smoothstep(r,r*.35,length(c))*on;o-=c*m*(i==0?.13:.07);}return clamp(o,0.,1.);}
void main(){vec2 u=lens(u);vec2 d=u-.5;float q=dot(d,d);float ca=lv>5.5?(.0012+nit*.0028)*q*4.:0.;vec3 c=vec3(texture2D(t,u-d*ca*2.).r,texture2D(t,u).g,texture2D(t,u+d*ca*2.).b);
 if(sp>.02&&lv>3.5){vec2 w=(u-vec2(.5,.58))*smoothstep(.1,.5,abs(d.x)+max(u.y-.66,0.)*.7)*sp*.028;vec3 s=c;for(int i=1;i<6;i++)s+=min(texture2D(t,u-w*float(i)).rgb,vec3(12.));c=s/6.;}
 if(lv>3.5)c+=texture2D(b,u).rgb*.17*k;if(lv>4.5)c+=texture2D(r,u).rgb*vec3(1.,.86,.7)*(.1+nit*.12);
 c+=vec3(.9,.25,.1)*fl*q*1.1;
 if(lv>5.5){c*=1.32;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);c+=mix(vec3(-.012,.008,.014),vec3(.03,.008,-.03),smoothstep(0.,.7,l));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.42);c*=1.-q*1.15;}
 else if(lv>1.5)c=c/(1.+c*.35)*1.05;
 c=pow(clamp(c,0.,1.),vec3(1./2.2));if(lv>5.5){float n=fract(sin(dot(gl_FragCoord.xy+T*61.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.028;}
 gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, r: { value: null }, lv: { value: 6 }, nit: { value: 0 }, fl: { value: 0 }, T: { value: 0 }, k: { value: 1 }, sp: { value: 0 }, wt: { value: 0 }, as: { value: 1.8 } });
  }
  size(w, h, scale = 1) {
    this.W = w; this.H = h; this.r.setSize(w, h, false); const sw = Math.max(2, w * scale | 0), sh = Math.max(2, h * scale | 0); if (sw === this.sw && sh === this.sh && this.was === this.cheap) return; this.was = this.cheap; this.sw = sw; this.sh = sh;
    (this.rts || []).forEach(t => t.dispose()); const T = (a, b, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o }); this.rts.push(t); return t; }; this.rts = [];
    this.main = T(sw, sh, { depthBuffer: true, stencilBuffer: true, samples: this.cheap ? 0 : this.lite ? 2 : 4 }); this.refl = T(sw * (this.cheap ? .34 : this.lite ? .42 : .5), sh * (this.cheap ? .34 : this.lite ? .42 : .5), { depthBuffer: true, stencilBuffer: true }); this.ray = T(sw / 4, sh / 4); this.dn = []; this.up = []; const z = this.lite ? 2 : 1; for (let i = 0; i < 7 - z; i++) { this.dn.push(T(sw >> i + z, sh >> i + z)); this.up.push(T(sw >> i + z, sh >> i + z)); }
    this.u.uRes.value.set(sw, sh); this.cam.aspect = w / h; this.pU.uH.value = sh * .75;
  }
  warm(list) {
    const all = [], vis = []; this.scene.traverse(m => { vis.push([m, m.visible]); m.visible = true; if (m.isMesh || m.isPoints) { all.push([m, m.frustumCulled]); m.frustumCulled = false; } }); const cq = [this.cutOn, this.cutOq], r = this.r; r.setRenderTarget(this.dn[0]); for (const m of [this.roadA, this.roadB]) { this.road.material = m; r.clear(); r.render(this.scene, this.cam); }
    this.cutOn = 20; for (const [m, f] of all) m.frustumCulled = f; for (const [m, v] of vis) m.visible = v; this.draw(6); [this.cutOn, this.cutOq] = cq; r.setRenderTarget(null);
  }
  pass(m, t) { this.qm.material = m; this.r.setRenderTarget(t); this.r.render(this.qs, this.qc); }
  draw(lv = this.LV, scissor) {
    const { r, u, cam, mcam } = this; u.uLv.value = lv; u.uBack.value = this.back; this.road.position.z = this.sea.position.z = this.back - L / 2; this.road.material = this.cutOn || this.cutOq ? this.roadB : this.roadA; { const sea = c => c === 3 || c === 6 || c > 19; this.sea.visible = sea(this.cutOn) || sea(this.cutOq); }
    this.detail.forEach(m => m.visible = lv >= 1); this.vol.forEach(m => m.visible = lv >= 5); this.pts.visible = this.fpts.visible = lv >= 1; this.rain.visible = lv >= 4 && !this.dry; this.wind.visible = lv >= 1 && this.windU.uW.value > .02; r.setScissorTest(false);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    this.nth = (this.nth | 0) + 1; if (lv >= 3 && !(this.lite && this.nth & 1 && this.refl.used)) { // mirrored camera under the road. A slow phone refreshes it every second picture
      this.refl.used = 1;
      mcam.copy(cam); mcam.position.y *= -1; mcam.quaternion.set(-cam.quaternion.x, cam.quaternion.y, -cam.quaternion.z, cam.quaternion.w); mcam.updateMatrixWorld();
      const vis = this.noMirror.map(m => m.visible); this.noMirror.forEach(m => m.visible = false); u.tR.value = null; u.uHs.value = -1; r.setRenderTarget(this.refl); r.clear(); r.render(this.scene, mcam); u.uHs.value = 1; this.noMirror.forEach((m, i) => m.visible = vis[i]); u.tR.value = this.refl.texture;
    }
    r.setRenderTarget(this.main); r.clear(); r.render(this.scene, cam);
    if (lv >= 4) {
      const D = this.mDown.uniforms; let s = this.main; this.dn.forEach((t, i) => { D.t.value = s.texture; D.px.value.set(.5 / s.width, .5 / s.height); D.th.value = i ? 0 : .7; this.pass(this.mDown, t); s = t; });
      const U = this.mUp.uniforms; for (let i = this.dn.length - 2; i >= 0; i--) { U.t.value = s.texture; U.b.value = this.dn[i].texture; U.px.value.set(1 / s.width, 1 / s.height); this.pass(this.mUp, this.up[i]); s = this.up[i]; }
      if (lv >= 5) { this.mRay.uniforms.t.value = this.dn[this.lite ? 0 : 1].texture; this.pass(this.mRay, this.ray); }
    }
    const O = this.mOut.uniforms; O.t.value = this.main.texture; O.b.value = this.up[0].texture; O.r.value = this.ray.texture; O.lv.value = lv; O.nit.value = this.nitro; O.fl.value = this.flash; O.sp.value = this.speed || 0; O.wt.value = this.wet || 0; O.as.value = this.H / this.W; O.T.value = u.uT.value % 7;
    r.setRenderTarget(null); if (scissor) { r.setScissorTest(true); r.setScissor(...scissor); } this.pass(this.mOut, null); r.setScissorTest(false);
  }
}
