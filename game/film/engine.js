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
    x.fillStyle = '#14161a'; x.fillRect(o + 8, 22, 240, 92); x.font = `800 62px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.fillStyle = hue[(i + 2) % 8]; x.fillText(SHOPS[i], o + 128, 70, 226);
  }
  return tex(c);
}
function signs() { // 8 tall signs on top, 4 wide ones below
  const [c, x] = cv(2048, 1024), tall = ['מלון', 'בר', 'קולנוע', 'סאונה', 'ניאון', 'ראמן', 'קזינו', '24/7'], fg = ['#ff3b4e', '#fff2d8', '#35e6ff', '#fff', '#ff4fb0', '#ffd23f', '#ff3b4e', '#7dffb0'], bg = ['#16060a', '#7a1020', '#04161c', '#c9b48a', '#14051a', '#5b1408', '#1a1206', '#04160e'];
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
  tall.forEach((w, i) => {
    const o = i * 256; x.fillStyle = bg[i]; x.fillRect(o, 0, 256, 768); x.strokeStyle = fg[i]; x.lineWidth = 12; x.strokeRect(o + 18, 18, 220, 732);
    const l = [...w], s = Math.min(190, 660 / l.length); x.fillStyle = fg[i]; x.font = `800 ${s}px ${F}`; l.forEach((q, k) => x.fillText(q, o + 128, 384 + (k - (l.length - 1) / 2) * s));
  });
  [['תל אביב', '#fff', '#0b4a3a'], ['לילה טוב', '#ff4fb0', '#12041a'], ['גשם חזק', '#35e6ff', '#03141a'], ['צומת', '#ffd23f', '#1a1204']].forEach((w, i) => {
    const o = i * 512; x.fillStyle = w[2]; x.fillRect(o, 768, 512, 256); x.strokeStyle = w[1]; x.lineWidth = 8; x.strokeRect(o + 16, 784, 480, 224); x.fillStyle = w[1]; x.font = `800 120px ${F}`; x.fillText(w[0], o + 256, 902, 440);
  });
  return tex(c);
}
function decals() {
  const [c, x] = cv(512, 256); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ffc400'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#111'; x.font = `900 190px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('18', 128, 136); x.fillStyle = '#000'; x.fillRect(256, 64, 256, 64); x.fillStyle = '#fff'; x.font = `900 58px ${F}`; x.direction = 'rtl'; x.fillText('מוסך', 384, 98, 240);
  x.fillStyle = '#e9edf2'; x.fillRect(256, 128, 256, 128); x.fillStyle = '#0a2a6a'; x.font = `900 84px ${F}`; x.direction = 'rtl'; x.fillText('משטרה', 384, 196, 240); return tex(c);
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
  tri(a, b, c, k, o = {}) { this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.c.push(...k); this.m.push(o.glow || 0, o.gloss ?? .3, o.flash || 0); this.u.push(...(o.uv ? o.uv[i] : [.75, .8])); } return this; }
  quad(a, b, c, d, k, o = {}) { const u = o.uv; this.tri(a, b, c, k, u ? { ...o, uv: [u[0], u[1], u[2]] } : o); this.tri(a, c, d, k, u ? { ...o, uv: [u[0], u[2], u[3]] } : o); }
  box(x, y, z, w, h, d, k, o = {}) {
    const e = new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0), v = (i, j, l) => { const q = new THREE.Vector3(i * w / 2, j * h / 2, l * d / 2).applyEuler(e); return [q.x + x, q.y + y, q.z + z]; };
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
function heroGeo() {
  const b = new GB(), Y = col('#e89400'), G = [.42, .42, .42], S = .85, W = new GB(), F = new GB(), M = [new GB(), new GB()]; // parts that can come off sit around their own middle
  b.loft([[-2.4, .72, .24, .84, .32, .7, .37], [-1.75, .94, .16, .98, .46, .78, .54], [-.7, .98, .15, 1.0, .6, .8, .74], [.5, 1.0, .17, 1.04, .7, .84, .86], [1.5, 1.06, .22, 1.13, .8, .92, .95], [2.05, 1.04, .32, 1.12, .8, .92, .93], [2.36, .96, .44, 1.04, .7, .88, .84]], (i, j) => j === 5 ? BLK : (i === 2 && j === 0) || (i === 0 && j === 4) ? G : Y, { gloss: S });
  b.loft([[-1.15, .7, .6, .69, .62, .6, .64], [-.2, .74, .72, .66, .96, .5, 1.13], [.55, .74, .8, .64, 1.0, .48, 1.16], [1.55, .6, .88, .5, .98, .38, 1.02]], [.012, .017, .022], { gloss: 1 });
  b.box(0, 1.15, .2, .16, .05, 1.0, RED, { gloss: .8, rx: -.03 });
  for (const s of [-1, 1]) {
    b.box(s * .57, .93, .18, .07, .07, 1.75, Y, { rx: -.12, gloss: S }).box(s * 1.05, .46, -1.45, .16, .42, .95, Y, { gloss: S }).box(s * 1.1, .5, 1.45, .2, .5, 1.1, Y, { gloss: S });
    b.box(s * 1.12, .2, .05, .12, .1, 1.7, BLK).box(s * 1.08, .55, .72, .06, .2, .42, BLK); M[s < 0 ? 0 : 1].box(0, 0, 0, .28, .12, .17, BLK, { gloss: .8 });
    b.box(s * .62, .42, -2.24, .4, .055, .12, WARM, { glow: 6 }); W.box(s * .72, -.13, -.08, .07, .34, .26, BLK).box(s * 1.14, .02, 0, .05, .22, .46, Y, { gloss: S });
    b.ring(s * .36, .36, 2.42, .15, CY, 5);
    b.box(s * .8, .6, 2.4, .36, .06, .05, RED, { glow: 3.2 }).box(s * .97, .72, 2.36, .05, .24, .05, RED, { glow: 3.2 });
    b.quad([s * 1.06, .24, -.2 + s * .36], [s * 1.06, .24, -.2 - s * .36], [s * 1.06, .66, -.2 - s * .36], [s * 1.06, .66, -.2 + s * .36], [1, 1, 1], { gloss: .7, uv: [[0, 0], [.5, 0], [.5, 1], [0, 1]] });
  }
  for (let i = 0; i < 8; i++) b.box(0, .985 - i * .012, 1.0 + i * .145, .98 - i * .02, .035, .085, BLK, { rx: .35, gloss: .5 });
  b.box(0, .575, -1.52, .46, .03, 1.5, BLK, { rx: .235, gloss: .8 }); for (const s of [-1, 1]) b.box(s * .52, .62, -1.3, .2, .05, .6, BLK, { rx: .235 }); for (const s of [-1, 1]) F.box(s * .75, .03, .03, .5, .12, .1, BLK).box(s * .93, .05, .02, .12, .2, .3, Y, { gloss: S });
  W.box(0, .05, 0, 2.3, .05, .44, BLK, { rx: -.12, gloss: S }).box(0, .03, .23, 1.9, .025, .02, RED, { glow: 5 });
  b.box(0, .66, 2.36, 1.72, .3, .06, BLK, { gloss: .8 }).box(0, .72, 2.41, 1.86, .05, .04, RED, { glow: 3.2 });
  b.box(0, .34, 2.3, 1.7, .26, .2, BLK); for (let i = -4; i <= 4; i++) if (Math.abs(i) !== 2) b.box(i * .19, .24, 2.38, .025, .22, .34, [.05, .05, .055]);
  b.box(0, .955, 2.1, 1.5, .03, .42, BLK, { gloss: .6 }); for (const s of [-1, 1]) b.box(s * .93, .56, 2.3, .26, .1, .14, BLK).box(s * .9, .88, 1.55, .1, .03, 1.3, BLK, { gloss: .6 });
  for (const s of [-1, 1]) for (const z of [-1.45, 1.42]) b.box(s * 1.0, .4, z, .34, .5, .84, [.008, .008, .01]);
  b.box(0, .5, 2.42, .34, .12, .02, [.85, .8, .5]); F.box(0, -.04, 0, 1.75, .05, .3, BLK).box(0, .06, -.04, 1.72, .1, .1, Y, { gloss: S }); b.box(.62, .1, .1, .03, .02, 2.6, CY, { glow: 3 }).box(-.62, .1, .1, .03, .02, 2.6, CY, { glow: 3 });
  const g = b.smooth ? b.smooth(.82) : b.geo(); g.parts = { wing: [W.geo(), [0, 1.3, 2.2]], bump: [F.geo(), [0, .24, -2.36]], mL: [M[0].geo(), [-1.08, .9, -.55]], mR: [M[1].geo(), [1.08, .9, -.55]] }; return g;
}
function carGeo(kind, hex) {
  const b = new GB(), K = col(hex), o = { gloss: .75 };
  if (kind === 'van' || kind === 'bus') {
    const l = kind === 'bus' ? 4.6 : 2.5, h = kind === 'bus' ? 3.05 : 2.3, w = kind === 'bus' ? 1.22 : 1.0;
    b.loft([[-l, w * .92, .35, w * .96, .9, w * .86, 1.1], [-l + .5, w, .3, w, 1.2, w * .88, h - .15], [l - .1, w, .3, w, 1.2, w * .92, h], [l, w * .96, .4, w * .96, 1.2, w * .88, h - .08]], K, o);
    b.box(0, h * .68, l + .01, w * 1.55, h * .27, .04, kind === 'bus' ? WARM : BLK, { gloss: 1, glow: kind === 'bus' ? .5 : 0 });
    for (const s of [-1, 1]) { b.box(s * (w + .005), h * .68, 0, .03, h * .25, l * 1.7, kind === 'bus' ? WARM : BLK, { gloss: 1, glow: kind === 'bus' ? .6 : 0 }); b.box(s * w * .84, .95, l + .02, .16, .5, .05, RED, { glow: 5 }).box(s * w * .7, .75, -l, .3, .16, .06, WARM, { glow: 5 }); b.wheel(s * (w - .12), -l + 1, .42, .3).wheel(s * (w - .12), l - 1, .42, .3); }
    b.box(0, .4, l, w * 1.8, .2, .14, BLK);
  } else {
    b.loft([[-2.25, .8, .3, .88, .5, .76, .62], [-1.2, .92, .22, .94, .62, .82, .84], [.9, .92, .22, .95, .66, .84, .9], [2.0, .9, .3, .93, .68, .8, .92], [2.25, .82, .4, .88, .62, .76, .78]], K, o);
    b.loft([[-1.0, .78, .82, .76, .85, .7, .88], [-.3, .78, .86, .7, 1.2, .6, 1.38], [.8, .78, .88, .7, 1.22, .6, 1.38], [1.6, .76, .88, .72, .92, .66, .94]], BLK, { gloss: 1 }); b.box(0, 1.39, .25, 1.12, .04, 1.05, K, o);
    for (const s of [-1, 1]) { b.box(s * .66, .7, 2.22, .4, .13, .06, RED, { glow: 3.5 }).box(s * .62, .56, -2.22, .36, .12, .06, WARM, { glow: 6 }); b.wheel(s * .86, -1.35, .33, .24).wheel(s * .86, 1.35, .33, .24); }
    b.box(0, .66, 2.24, 1.0, .05, .04, RED, { glow: kind === 'sport' ? 5 : 1.5 }).box(0, .32, 2.2, 1.5, .18, .1, BLK);
    if (kind === 'taxi') b.box(0, 1.5, .2, .5, .18, .2, [1, .75, .2], { glow: 3 });
    if (kind === 'cop') {
      b.box(0, 1.47, .2, 1.1, .1, .3, BLK); b.box(-.34, 1.53, .2, .5, .14, .28, [1, .02, .03], { glow: 14, flash: 1 }).box(.34, 1.53, .2, .5, .14, .28, [.03, .15, 1], { glow: 18, flash: 2 });
      b.box(-.3, .52, -2.27, .22, .08, .04, [1, .02, .03], { glow: 12, flash: 1 }).box(.3, .52, -2.27, .22, .08, .04, [.03, .15, 1], { glow: 14, flash: 2 });
      for (const s of [-1, 1]) b.quad([s * .955, .36, s * .8], [s * .955, .36, -s * .8], [s * .955, .74, -s * .8], [s * .955, .74, s * .8], [1, 1, 1], { gloss: .7, uv: [[.5, 0], [1, 0], [1, .5], [.5, .5]] });
      b.box(0, .5, -2.32, 1.5, .34, .08, BLK).box(0, .89, 1.7, 1.5, .03, .5, col('#1a3f9a'), o).box(0, .85, -1.5, 1.5, .03, .7, col('#1a3f9a'), { rx: .16, gloss: .7 });
    }
  }
  return b.geo();
}

/* ---------- shaders ---------- */
const COMMON = `
precision highp float;
uniform float uS,uT,uLv,uBack,uBend;uniform vec4 uDP[4];uniform vec3 uDC[4];uniform sampler2D tN;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13+p.y);}
vec3 bend(vec3 w){w.x+=uBend*w.z*w.z;return w;}
vec3 skyc(vec3 d){float h=max(d.y,0.);
 if(uLv<1.5)return mix(vec3(.055,.25,.34),vec3(.02,.06,.15),smoothstep(0.,.5,h));
 if(uLv<3.5)return mix(vec3(.17,.20,.235),vec3(.045,.075,.12),smoothstep(0.,.45,h));
 vec3 n=mix(vec3(.028,.032,.036),vec3(.006,.011,.018),smoothstep(0.,.4,h));
 if(uLv>4.5)n+=(vec3(.62,.38,.18)*exp(-h*9.)+vec3(.05,.075,.08)*exp(-h*2.2))*(.2+.8*pow(abs(d.z),5.));
 return n;}
vec3 fogged(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);float k=uLv<1.5?.0035:uLv<4.5?.0075:.0092;
 float f=1.-exp(-max(d-6.,0.)*k);return mix(c,skyc(v/d),f*f*.4+f*.6);}
// street lamps repeat for ever, so their light is computed, not placed
vec3 lit(vec3 p,vec3 n,vec3 v,vec3 alb,float gloss){
 if(uLv<1.5)return alb*(.42+.36*max(dot(n,normalize(vec3(.4,.8,.5))),0.));
 float up=n.y*.5+.5;float a=uS-p.z;vec3 o;
 if(uLv<3.5){o=alb*mix(vec3(.12,.13,.15),vec3(.36,.41,.47),up);o+=vec3(.25,.3,.36)*gloss*pow(clamp(1.-dot(n,v),0.,1.),4.);return o;}
 vec3 nb=.5+.5*cos(a*.0654498+vec3(0.,2.1,4.2)+sign(p.x)*1.3);
 o=alb*(mix(vec3(.022,.024,.028),vec3(.035,.05,.062),up)+nb*vec3(.11,.03,.09)*exp(-abs(p.y-4.)*.12));
 if(p.y<15.)for(int i=0;i<2;i++){float s=i==0?1.:-1.;float ph=i==0?0.:12.;float c=(a-ph)/24.;float k=floor(c+.5);float k2=k+(c>k?1.:-1.);
  for(int j=0;j<2;j++){float kk=j==0?k:k2;vec3 l=vec3(s*6.4,7.7,-((kk*24.+ph)-uS))-p;float d2=dot(l,l);l/=sqrt(d2);
   float cone=smoothstep(-.1,.65,l.y);float at=34.*cone/(6.+d2);vec3 h=normalize(l+v);
   o+=vec3(1.,.66,.34)*at*(alb*max(dot(n,l),0.)+gloss*gloss*.5*pow(max(dot(n,h),0.),mix(12.,90.,gloss)));}}
 if(p.y<12.)for(int i=0;i<4;i++){if(uDP[i].y<-9.)continue;vec3 l=uDP[i].xyz-p;float d2=dot(l,l);l/=sqrt(d2);vec3 h=normalize(l+v);
  o+=uDC[i]/(1.+d2*uDP[i].w)*(alb*(.25+.75*max(dot(n,l),0.))+gloss*.3*pow(max(dot(n,h),0.),40.));}
 return o;}
vec3 env(vec3 p,vec3 r){ if(uLv<2.5)return vec3(.2,.25,.3);
 if(uLv<3.5)return mix(vec3(.1,.11,.12),vec3(.32,.38,.44),smoothstep(-.1,.5,r.y));
 vec3 e=skyc(normalize(r+vec3(0.,.02,0.)))*.7;
 if(r.y>.04){float t=(7.7-p.y)/r.y;vec3 q=p+r*t;float a=uS-q.z;for(int i=0;i<2;i++){float s=i==0?1.:-1.;float z=mod(a-(i==0?0.:12.)+12.,24.)-12.;float x=q.x-s*6.4;e+=vec3(1.,.7,.4)*5.*exp(-(x*x*.35+z*z*.12))/(1.+t*.05);}}
 float t2=max(11.-abs(p.x),.4)/max(abs(r.x),.03);vec3 q=p+r*t2;if(q.y>0.&&q.y<16.){vec2 id=floor(vec2((uS-q.z)/4.,q.y/3.));float h=hash(mod(id,96.)+3.);vec3 c=mix(vec3(1.,.7,.42),.5+.5*cos(h*40.+vec3(0.,2.,4.)),.45);e+=c*step(.6,h)*.55*exp(-t2*.03);}
 return e;}
`;
const VERT = COMMON + `
attribute vec3 aC,aM;varying vec3 vP,vN,vC,vM,vL;varying vec2 vU;varying vec4 vI;
#ifdef INST
attribute vec4 iA;attribute vec3 iS;attribute vec4 iC;
#endif
void main(){vC=aC;vM=aM;vU=uv;vL=position;vI=vec4(1.);vec3 w;
#ifdef INST
 vec3 p=position*iS;p.x*=iA.w;w=p+vec3(iA.x,iA.y,-(mod(iA.z-uS+uBack,${L}.)-uBack));vN=normalize(normal/iS);vN.x*=iA.w;vI=iC;vL=position*iS;
#else
 w=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);
#endif
 vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(bend(w),1.);}`;
const VARY = 'varying vec3 vP,vN,vC,vM,vL;varying vec2 vU;varying vec4 vI;';
const FR = {
  solid: `uniform sampler2D tD;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-bend(vP));if(dot(n,v)<0.)n=-n;
 vec3 a=vC*vI.rgb*texture2D(tD,vU).rgb;float g=vM.y,e=vM.x;
 if(uLv>1.5){vec4 t=texture2D(tN,vL.zy*.31+vL.x*.17);float w=smoothstep(.62,.8,texture2D(tN,vL.xz*.11+.3).a);a*=.78+.4*t.a;a=mix(a,vec3(.1,.085,.07),w*.35*step(e,.01));n=normalize(n+vec3(t.r-.5,t.g-.5,0.)*.1);g*=.8+.3*t.a;}
 vec3 c=lit(vP,n,v,a,g);if(uLv>1.5){float f=.05+.95*pow(clamp(1.-dot(n,v),0.,1.),5.);c+=env(vP,reflect(-v,n))*g*g*(f+.09);}
 float ph=fract(uT*2.6);float fl=vM.z<.5?1.:(vM.z<1.5?step(ph,.5):step(.5,ph))*(.55+.45*step(.5,fract(uT*13.)));
 if(uLv<3.5)c=mix(c,vC*(.55+.3*min(e,1.)),step(.01,e));else c+=vC*texture2D(tD,vU).rgb*e*fl;
 gl_FragColor=vec4(fogged(c,bend(vP)),1.);}`,
  bld: `uniform sampler2D tA,tM,tS;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-bend(vP));float side=step(.5,abs(n.x));vec2 q=vec2(side>.5?vL.z*(n.x>0.?-1.:1.):vL.x*(n.z<0.?-1.:1.),vP.y);
 vec2 uv=vec2(q.x/19.2,(q.y-4.6)/25.6);vec3 m=texture2D(tM,uv).rgb;vec3 a,em=vec3(0.);float g=.15;float roof=step(.5,n.y);
 vec2 id=floor(vec2(q.x/2.4,(q.y-4.6)/3.2));float sd=floor(vI.w*61.+.5);float h=hash(id+sd*7.);
 if(uLv<1.5){a=mix(vI.rgb*1.25,vec3(1.,.72,.34),m.b>.6&&q.y>4.6?1.:0.);a=mix(a,vI.rgb,roof);}
 else{a=texture2D(tA,uv).rgb*mix(vec3(.75),vI.rgb,.5)*.75;float dx=texture2D(tM,uv+vec2(.002,0.)).g-m.g,dy=texture2D(tM,uv+vec2(0.,.002)).g-m.g;vec3 T=side>.5?vec3(0.,0.,1.):vec3(1.,0.,0.);n=normalize(n-T*dx*1.6-vec3(0.,1.,0.)*dy*1.6);g=m.b*.8;
  float hu=fract(h*53.7);vec3 wc=hu<.62?vec3(1.,.62,.28):hu<.74?vec3(.45,.85,1.):hu<.79?vec3(1.,.25,.5):vec3(1.,.85,.6);float on=step(fract(h*17.3),.36);em=wc*m.r*on*(.7+1.5*fract(h*91.))*step(.25,m.r);vec2 fw=fwidth(q)/vec2(2.4,3.2);em=mix(em,vec3(1.,.68,.42)*m.r*.42,smoothstep(.12,.45,max(fw.x,fw.y)));
  if(q.y<4.6){vec3 s=texture2D(tS,vec2(q.x/28.+sd/8.,q.y/4.6)).rgb;s=s*s;a=s*.35+.02;em=s*2.1;g=.5;}
  a=mix(a,vec3(.05),roof);em*=1.-roof;if(q.y>4.5&&q.y<4.9){a=vec3(.1);em=vec3(0.);}}
 vec3 c=lit(vP,n,v,a,g*.35);if(uLv>1.5){float f=.05+.9*pow(clamp(1.-dot(n,v),0.,1.),4.);c+=skyc(normalize(reflect(-v,n)+vec3(0.,.01,0.)))*m.b*step(4.6,q.y)*f*(1.-roof);}
 c+=em*(uLv<3.5?.16:1.);gl_FragColor=vec4(fogged(c,bend(vP)),1.);}`,
  sign: `uniform sampler2D tG;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-bend(vP));float cell=floor(vI.w+.5);vec2 u=vU;bool face=abs(n.z)>.5;
 vec3 t=cell<7.5?texture2D(tG,vec2((cell+u.x)/8.,.25+u.y*.75)).rgb:texture2D(tG,vec2((cell-8.+u.x)/4.,u.y*.25)).rgb;
 if(!face)t=vec3(.05);vec3 c=lit(vP,n,v,t*.5+.02,.4);float f=.85+.15*step(.1,hash(vec2(floor(uT*9.),cell)));
 c+=t*t*(uLv<1.5?.4:uLv<3.5?.25:3.4*f);gl_FragColor=vec4(fogged(c,bend(vP)),1.);}`,
  road: `uniform sampler2D tR;uniform vec2 uRes;uniform vec3 uCar;void main(){vec3 v=cameraPosition-bend(vP);float dist=length(v);v/=dist;float al=uS-vP.z,x=vP.x;
 vec2 p=vec2(x,al);vec4 n1=texture2D(tN,p/8.),n2=texture2D(tN,p.yx/3.+.37),pd=texture2D(tN,p/32.+.1);
 float aa=fwidth(x)+.01,lz=fwidth(al)+.02;float lane=0.;for(int i=-1;i<2;i++){float d=abs(x-float(i)*3.6);float w=i==0?.09:.07;float ds=i==0?1.:1.-smoothstep(4.-lz,4.+lz,abs(mod(al,12.)-6.)+2.);lane=max(lane,(1.-smoothstep(w,w+aa,d))*ds);}
 float edge=1.-smoothstep(.07,.07+aa,abs(abs(x)-7.));vec3 paint=mix(vec3(.62),vec3(.75,.5,.1),edge);float mk=max(lane,edge);
 if(uLv<1.5){vec3 a=mix(vec3(.085,.115,.16),paint*1.2,mk);gl_FragColor=vec4(fogged(a,bend(vP)),1.);return;}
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
 vec2 mq=vec2(x-(hash(vec2(mod(floor(al/48.),8.),5.))<.5?-1.8:5.4)-.7,mod(al,48.)-24.);float mr=length(mq);float hole=1.-smoothstep(.42,.42+aa,mr);float ribs=step(.5,fract(mq.x*6.))*step(.5,fract(mq.y*6.));a=mix(a,vec3(.12,.12,.125)*(.45+.7*ribs),hole*.9);a*=1.-(1.-smoothstep(.02,.04+aa,abs(mr-.44)))*.8;
 vec2 aq=vec2(pq.x,mod(al+30.,96.)-48.);float ar=max(step(abs(aq.x),.09)*step(-2.,aq.y)*step(aq.y,.6),step(abs(aq.x),(2.-aq.y)*.32)*step(.6,aq.y)*step(aq.y,2.));mk=max(mk,ar*step(abs(x),7.));
 a=mix(a,a*.6,pd.b*.6);
 a=mix(a,paint*(.55+.5*g),mk*(.55+.45*smoothstep(.3,.6,n1.a)));
 float wet=clamp(mix(.4,1.,pd.b)+track*.3-patchy*.12+hole*.2,0.,1.);vec4 rp=texture2D(tN,p/2.+vec2(uT*.05,-uT*.09));vec2 nn=(n1.rg-.5)*.55+(n2.rg-.5)*.35+(rp.rg-.5)*.3*pd.b+(st.rg-.5)*near*.55*(1.-pd.b);
 vec2 rc=floor(p*2.2);float rh=hash(mod(rc,844.8));vec2 rf=fract(p*2.2)-.5;float rt=fract(uT*1.7+rh*9.);float rr=length(rf-vec2(rh-.5,fract(rh*7.)-.5)*.5);float ring=smoothstep(.04,0.,abs(rr-rt*.3))*(1.-rt)*(1.-rt)*step(.45,fract(rh*31.))*smoothstep(26.,8.,dist)*step(2.5,uLv);nn+=normalize(rf+.001)*ring*.5;
 vec3 n=normalize(vec3(nn.x*.35,1.,nn.y*.35));vec3 c=lit(vP,n,v,a,mix(.35,.75,wet));
 if(uLv>3.5){vec3 q=vP-uCar;float hz=-q.z;float bm=smoothstep(2.,7.,hz)*exp(-hz*.045)*smoothstep(.36,.0,abs(q.x)/(hz*.9+3.));c+=(a*5.+.05*wet)*vec3(1.,.86,.66)*bm*.75;}
 if(uLv>2.5){vec2 uv=gl_FragCoord.xy/uRes;uv.y=1.-uv.y;float sp=mix(1.6,.55,pd.b)/(1.+dist*.035);vec2 o=nn*vec2(.05,.11)*sp;vec3 r=vec3(0.);float ws=0.;
  
#ifdef LITE
  for(int i=0;i<4;i++){float k=(float(i)-1.5)*1.2;
#else
  for(int i=0;i<6;i++){float k=(float(i)-1.5);
#endif
float w=exp(-k*k*.18);r+=min(texture2D(tR,uv+o+vec2(nn.y*.006*k,-k*.011*sp)).rgb,vec3(9.))*w;ws+=w;}r/=ws;
  float f=.12+.88*pow(clamp(1.-v.y,0.,1.),3.);c=mix(c,r*vec3(.96,.98,1.),clamp(f*wet*(uLv<3.5?.85:1.05),0.,.93));}
 c+=vec3(.5,.55,.6)*ring*.03;gl_FragColor=vec4(fogged(c,bend(vP)),1.);}`,
  cone: `void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-bend(vP));float k=pow(abs(dot(n,v)),1.8);float h=clamp(vL.y/7.5,0.,1.);float s=.6+.6*texture2D(tN,vec2(vP.x*.05,vP.y*.06+uT*.05)+vec2(uS-vP.z,0.)/32.).b;
 float d=length(cameraPosition-vP);float a=k*pow(h,1.5)*s*.3*smoothstep(3.,14.,d)*exp(-d*.006);gl_FragColor=vec4(vec3(1.,.68,.36)*a,1.);}`
};
const QV = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';

class Engine {
  constructor(canvas, opt = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.film });
    r.outputEncoding = THREE.LinearEncoding; r.autoClear = false; r.setPixelRatio(1);
    this.lite = !!opt.lite; this.LV = 6; this.nitro = 0; this.flash = 0; this.back = 48;
    this.u = { uS: { value: 0 }, uT: { value: 0 }, uLv: { value: 6 }, uBack: { value: 48 }, uBend: { value: 0 }, uDP: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -50, 0, 1)) }, uDC: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, tN: { value: noiseTex() }, tD: { value: decals() }, tS: { value: shops() }, tG: { value: signs() }, tR: { value: null }, uRes: { value: new THREE.Vector2() }, uCar: { value: new THREE.Vector3() } };
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(70, .5, .3, 900); this.mcam = this.cam.clone(); this.detail = []; this.noMirror = []; this.vol = [];
    this.matSolid = this.mat('solid'); this.matSolid.side = THREE.DoubleSide; this.city(); this.fx(); this.post();
  }
  mat(f, inst, extra = {}, o = {}) { return new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, extra), vertexShader: VERT, fragmentShader: COMMON + VARY + FR[f], defines: { ...(inst ? { INST: 1 } : {}), ...(this.lite ? { LITE: 1 } : {}) }, side: inst ? THREE.DoubleSide : THREE.FrontSide, extensions: { derivatives: true }, ...o }); }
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
    B.forEach((b, i) => { const [a, m] = facade(i, 20 + i); this.inst(box, b, this.mat('bld', 1, { tA: { value: a }, tM: { value: m } })).renderOrder = 5; });
    const sol = this.mat('solid', 1), D = { detail: 1 }, DS = { detail: 1, small: 1 }, one = (x, y, a, s = 1, k = [1, 1, 1], q = [1, 1, 1]) => [x, y, a, s, ...q, ...k, R()], both = (n, f) => { const o = []; for (const s of [-1, 1]) for (let i = 0; i < n; i++) o.push(f(s, i)); return o; };
    // pavement, kerb and barrier
    this.inst(new GB().box(1.9, .09, 0, 3.8, .18, 12, [.2, .2, .21], { gloss: .5 }).geo(), both(32, (s, i) => one(s * 7.5, 0, i * 12 + 6, s)), sol);
    this.inst(new GB().box(0, .45, 0, .16, .3, 11.4, [.3, .31, .32], { gloss: .6 }).box(0, .25, -4, .1, .5, .1, BLK).box(0, .25, 4, .1, .5, .1, BLK).box(-.09, .47, 2, .02, .09, .22, [1, .3, .05], { glow: 1.5 }).box(-.09, .47, -3, .02, .09, .22, [1, .3, .05], { glow: 1.5 }).geo(), both(32, (s, i) => one(s * 7.85, .15, i * 12 + 6, s)), sol, D);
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
    // overhead cables
    const cb = new GB(), n = 12, sag = i => 1.6 * Math.pow(i / n * 2 - 1, 2); for (let i = 0; i < n; i++) { const x0 = (i / n * 2 - 1) * 11.5, x1 = ((i + 1) / n * 2 - 1) * 11.5, y0 = sag(i), y1 = sag(i + 1); cb.box((x0 + x1) / 2, (y0 + y1) / 2, 0, 2.02, .035, .035, [.01, .01, .01], { rz: Math.atan2(y1 - y0, x1 - x0) }); }
    this.inst(cb.geo(), Array.from({ length: 18 }, () => one(0, 10 + R() * 7, R() * L, 1)), sol, DS);
    // gantries with signals
    const gt = new GB().box(0, 7.1, 0, 17, .16, .3, P).box(0, 7.7, 0, 17, .1, .1, P); for (let i = 0; i < 18; i++) gt.box(-8.1 + i * .95, 7.4, 0, .06, .75, .06, P, { rz: i % 2 ? .6 : -.6 }); for (const s of [-1, 1]) gt.box(s * 8.4, 3.8, 0, .24, 7.6, .24, P);
    for (const x of [-5.4, -1.8, 1.8, 5.4]) gt.box(x, 6.55, .1, .42, .95, .2, BLK).box(x, 6.28, .22, .24, .24, .03, [.1, 1, .55], { glow: 7 }); this.inst(gt.geo(), [40, 136, 232, 328].map(a => one(0, 0, a)), sol, D);
    // parked cars behind the barrier
    if (window.modelCar || typeof modelCar === 'function') [['sedan', '#54606b', 0], ['hatch', '#7d1f1c', 1], ['suv', '#1f3d4d', 0], ['hatch', '#8d8f8a', 2], ['sedan', '#17191c', 3]].forEach(([k, h, look]) => this.inst(modelCar(k, h, { on: 0, look }), both(this.lite ? 2 : 5, s => one(s * 9.95, .18, R() * L, s)), sol, DS));
    // drones with red lights
    this.inst(new GB().box(0, 0, 0, 1.2, .3, .9, P).box(-.7, 0, .2, .3, .1, .3, RED, { glow: 9 }).box(.7, 0, .2, .3, .1, .3, RED, { glow: 9 }).geo(), Array.from({ length: 9 }, () => one(R() * 16 - 8, 17 + R() * 16, R() * L)), sol, D);
    // neon signs
    const sg = this.mat('sign', 1), T = [], bx = new THREE.BoxGeometry(1, 1, 1);
    for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const h = 3 + R() * 3.4, w = h / 3; T.push([s * (11 - w / 2 - .1), 6 + R() * 8, i * L / 26 + R() * 8, 1, w, h, .22, 1, 1, 1, R() * 8 | 0]); }
    [88, 184, 280, 376].forEach((a, i) => T.push([i % 2 ? -4 : 4, 8.4, a % 96 ? a : a, 1, 5, 2.4, .2, 1, 1, 1, 8 + i])); this.inst(bx, T, sg, D);
    const gp = new GB().box(0, 8.3, 0, 22, .12, .12, P); this.inst(gp.geo(), [88, 184, 280, 376].map(a => one(0, 0, a)), sol, D);
    // light beams
    const cone = new THREE.CylinderGeometry(.25, 3.7, 7.5, 24, 1, true); cone.translate(0, 3.75, 0);
    this.vol.push(this.inst(cone, both(16, (s, i) => one(s * 6.4, .1, i * 24 + (s > 0 ? 0 : 12))), this.mat('cone', 1, {}, { blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }), { nomirror: 1 }));
    // road
    const rg = new THREE.PlaneGeometry(15.4, 1, 1, 128); rg.rotateX(-Math.PI / 2);
    this.road = new THREE.Mesh(rg, this.mat('road')); this.road.scale.z = L; this.road.frustumCulled = false; this.road.renderOrder = 3; this.scene.add(this.road); this.noMirror.push(this.road);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position*400.+cameraPosition,1.);gl_Position.z=gl_Position.w*.99999;}', fragmentShader: COMMON + 'varying vec3 d;void main(){vec3 n=normalize(d);gl_FragColor=vec4(skyc(vec3(n.x,abs(n.y),n.z)),1.);}' })); sky.renderOrder = 9; sky.frustumCulled = false; this.scene.add(sky);
  }
  fx() {
    const R = rngOf(3), n = this.lite ? 900 : 1700, p = [], e = [], ix = []; for (let i = 0; i < n; i++) { const b = [R(), R(), R()]; for (let k = 0; k < 4; k++) { p.push(...b); e.push(k % 2 ? 1 : -1, k > 1 ? 1 : 0); } const o = i * 4; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('e', new THREE.Float32BufferAttribute(e, 2));
    this.rainU = { uO: { value: new THREE.Vector3() }, uV: { value: new THREE.Vector3(0, -1, 0) } };
    this.rain = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.rainU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `attribute vec2 e;uniform vec3 uO,uV;varying float a;void main(){vec3 B=vec3(26.,16.,44.);vec3 w=mod(position*B+uO-cameraPosition,B)-B*.5+cameraPosition;w+=uV*e.y;vec4 v=viewMatrix*vec4(w,1.);v.x+=e.x*(.0045-v.z*.00045);a=smoothstep(.8,3.,-v.z)*smoothstep(22.,8.,-v.z);gl_Position=projectionMatrix*v;}`, fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(vec3(.55,.62,.68)*a*.2,1.);}' })); this.rain.frustumCulled = false; this.scene.add(this.rain); this.noMirror.push(this.rain);
    const W = this.lite ? 46 : 80, wp = [], we = [], wi = []; for (let i = 0; i < W; i++) { const s = R() < .5 ? -1 : 1, b = [s * (1.9 + R() * 7), .15 + R() * R() * 6, R()]; for (let k = 0; k < 4; k++) { wp.push(...b); we.push(k % 2 ? 1 : -1, k > 1 ? 1 : 0); } const o = i * 4; wi.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    const wg = new THREE.BufferGeometry(); wg.setIndex(wi); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('e', new THREE.Float32BufferAttribute(we, 2)); this.windU = { uW: { value: 0 }, uP: { value: 0 }, uX: { value: 0 } };
    this.wind = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.windU), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: COMMON + 'attribute vec2 e;uniform float uW,uP,uX;varying float a;varying vec2 q;void main(){float z=mod(position.z*60.+uP,60.)-48.;vec3 w=vec3(position.x+uX*.6,position.y,z-e.y*(2.+uW*9.));vec4 v=viewMatrix*vec4(bend(w),1.);v.xy+=(abs(position.x)>position.y?vec2(0.,1.):vec2(1.,0.))*e.x*(.006+.0011*-v.z);q=e;a=uW*smoothstep(-46.,-20.,z)*smoothstep(.6,3.,-v.z);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying float a;varying vec2 q;void main(){float k=1.-abs(q.x);gl_FragColor=vec4(vec3(.55,.75,.9)*a*k*q.y*(1.-q.y)*1.7,1.);}' })); this.wind.frustumCulled = false; this.scene.add(this.wind); this.noMirror.push(this.wind);
    const K = this.SN = 420, sg = new THREE.BufferGeometry(), si = []; this.sp = new Float32Array(K * 12); this.sa = new Float32Array(K * 8); for (let i = 0; i < K; i++) si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); sg.setIndex(si); sg.setAttribute('position', new THREE.BufferAttribute(this.sp, 3)); sg.setAttribute('s', new THREE.BufferAttribute(this.sa, 2)); this.si = 0; this.sl = [null, null]; this.skU = { uR: { value: 0 } };
    this.skids = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.skU), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: COMMON + 'attribute vec2 s;uniform float uR;varying float a,e;void main(){a=s.x;e=s.y;gl_Position=projectionMatrix*viewMatrix*vec4(bend(vec3(position.x,.012,uR-position.z)),1.);}', fragmentShader: 'varying float a,e;void main(){gl_FragColor=vec4(.006,.006,.007,a*(1.-pow(abs(e),4.))*.8);}' })); this.skids.frustumCulled = false; this.skids.renderOrder = -1; this.scene.add(this.skids); this.noMirror.push(this.skids);
    const N = this.PN = this.lite ? 420 : 700, q = new THREE.BufferGeometry(); this.pp = new Float32Array(N * 3); this.pc = new Float32Array(N * 4); q.setAttribute('position', new THREE.BufferAttribute(this.pp, 3)); q.setAttribute('c', new THREE.BufferAttribute(this.pc, 4)); this.parts = Array.from({ length: N }, () => ({ l: 0 })); this.pi = 0; this.pR = rngOf(9);
    this.pU = { uH: { value: 800 } }; this.pts = new THREE.Points(q, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.pU), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: COMMON + 'attribute vec4 c;varying vec4 k;uniform float uH;void main(){vec4 v=viewMatrix*vec4(bend(position),1.);float nr=smoothstep(1.,7.,-v.z);k=c.r<0.?vec4(vec3(.03,.031,.034),1.)*-c.r*nr:vec4(c.rgb*nr,0.);gl_Position=projectionMatrix*v;gl_PointSize=c.a*uH/max(-v.z,.5);}', fragmentShader: 'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=k*pow(max(1.-d,0.),k.a>0.?1.1:1.6);}' })); this.pts.frustumCulled = false; this.scene.add(this.pts);
  }
  skid(w, x, along, k) { // one wheel, one piece of rubber; k 0 ends the line
    const l = this.sl[w]; if (!k) { this.sl[w] = null; return; } if (l && along - l[1] < .45) return; if (l && along - l[1] < 9) { const i = this.si, p = this.sp, a = this.sa, h = .15; this.si = (i + 1) % this.SN; p.set([l[0] - h, 0, l[1], l[0] + h, 0, l[1], x - h, 0, along, x + h, 0, along], i * 12); a.set([l[2], -1, l[2], 1, k, -1, k, 1], i * 8); const g = this.skids.geometry.attributes; g.position.needsUpdate = g.s.needsUpdate = true; } this.sl[w] = [x, along, k];
  }
  noSkids() { this.sp.fill(0); this.sa.fill(0); this.sl = [null, null]; const g = this.skids.geometry.attributes; g.position.needsUpdate = g.s.needsUpdate = true; }
  burst(x, y, z, n, kind, vz = 0, tint) { // spark, fire, orb, spray
    const R = this.pR; for (let i = 0; i < n; i++) {
      const p = this.parts[this.pi = (this.pi + 1) % this.PN], a = R() * 6.28, s = R();
      Object.assign(p, { x, y, z, k: kind }); if (kind === 'fire') Object.assign(p, { vx: Math.cos(a) * 5 * s, vy: 2 + R() * 5, vz: vz + Math.sin(a) * 5 * s, l: .5 + R() * .6, s: .9 + R() * 1.6, c: [2.4, .5 + R() * .45, .08], g: -1 });
      else if (kind === 'orb') Object.assign(p, { vx: Math.cos(a) * 4, vy: Math.sin(a) * 4 + 2, vz, l: .5, s: .22, c: [.3, 2.4, 3.2], g: 3 });
      else if (kind === 'smoke') Object.assign(p, { vx: (R() - .5) * 3, vy: .7 + R() * 1.7, vz: vz + R() * 5, l: .55 + R() * .55, s: 1 + R() * 1.3, c: [.055, .058, .064], g: -.6 });
      else if (kind === 'soot') Object.assign(p, { vx: (R() - .5) * 1.6, vy: 1.4 + R() * 1.8, vz: vz + R() * 3, l: .6 + R() * .5, s: .9 + R() * .9, c: [-.62, 0, 0], g: -.8 });
      else if (kind === 'flame') Object.assign(p, { vx: (R() - .5) * 1.2, vy: 1.2 + R() * 1.6, vz: vz + R() * 2, l: .2 + R() * .22, s: .45 + R() * .4, c: [2.6, .8, .12], g: -2 });
      else if (kind === 'ring') Object.assign(p, { x: x + Math.cos(i / n * 6.28) * .5, y: y + Math.sin(i / n * 6.28) * .4, vx: Math.cos(i / n * 6.28) * 9, vy: Math.sin(i / n * 6.28) * 6 + 1, vz, l: .4, s: .4, c: [.5, 2.2, 3.6], g: 0 });
      else if (kind === 'spray') Object.assign(p, { vx: (R() - .5) * 2, vy: .8 + R() * 1.6, vz: vz + R() * 6, l: .35, s: .3 + R() * .35, c: [.05, .055, .06], g: 6 });
      else Object.assign(p, { vx: Math.cos(a) * 9 * s, vy: R() * 7, vz: vz + (R() - .3) * 16, l: .3 + R() * .5, s: .07 + R() * .08, c: tint || [7, 3.4, .9], g: 16 }); p.m = p.l;
    }
  }
  stepParts(dt) { this.parts.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05) { p.y = .05; p.vy *= -.4; } } const f = p.l > 0 ? p.l / p.m : 0; this.pp[i * 3] = p.x || 0; this.pp[i * 3 + 1] = p.y || 0; this.pp[i * 3 + 2] = p.z || 0; for (let k = 0; k < 3; k++) this.pc[i * 4 + k] = f ? p.c[k] * f : 0; this.pc[i * 4 + 3] = f ? p.s * (p.k === 'fire' ? 1.6 - f * .6 : p.k === 'smoke' || p.k === 'soot' ? 2.4 - f * 1.5 : 1) : 0; }); this.pts.geometry.attributes.position.needsUpdate = this.pts.geometry.attributes.c.needsUpdate = true; }
  post() {
    this.qs = new THREE.Scene(); this.qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qm.frustumCulled = false; this.qs.add(this.qm); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const M = (f, u) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: QV, fragmentShader: 'precision highp float;varying vec2 u;' + f, depthTest: false, depthWrite: false });
    this.mDown = M('uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);vec3 s=min(texture2D(t,u+o*px).rgb,vec3(24.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(l-th,0.)/max(l,.001);s/=1.+l*.06;}c+=s;}gl_FragColor=vec4(c*.25,1.);}', { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.mUp = M('uniform sampler2D t,b;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=texture2D(t,u+o*px).rgb;c+=texture2D(t,u+(i<2?vec2(o.y,0.):vec2(0.,o.y))*px*1.4).rgb*2.;}gl_FragColor=vec4(c/16.*.9+texture2D(b,u).rgb,1.);}', { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() } });
    this.mRay = M('uniform sampler2D t;uniform vec2 c;void main(){vec3 s=vec3(0.);vec2 d=(c-u)*.055;vec2 p=u;float w=1.,z=0.;for(int i=0;i<14;i++){s+=min(texture2D(t,p).rgb,vec3(6.))*w;z+=w;w*=.9;p+=d;}gl_FragColor=vec4(s/z,1.);}', { t: { value: null }, c: { value: new THREE.Vector2(.5, .6) } });
    this.mOut = M(`uniform sampler2D t,b,r;uniform float lv,nit,fl,T,k,sp;void main(){vec2 d=u-.5;float q=dot(d,d);float ca=lv>5.5?(.0012+nit*.0028)*q*4.:0.;vec3 c=vec3(texture2D(t,u-d*ca*2.).r,texture2D(t,u).g,texture2D(t,u+d*ca*2.).b);
 if(sp>.02&&lv>3.5){vec2 w=(u-vec2(.5,.58))*smoothstep(.1,.5,abs(d.x)+max(u.y-.66,0.)*.7)*sp*.028;vec3 s=c;for(int i=1;i<6;i++)s+=min(texture2D(t,u-w*float(i)).rgb,vec3(12.));c=s/6.;}
 if(lv>3.5)c+=texture2D(b,u).rgb*.17*k;if(lv>4.5)c+=texture2D(r,u).rgb*vec3(1.,.86,.7)*(.1+nit*.12);
 c+=vec3(.9,.25,.1)*fl*q*1.1;
 if(lv>5.5){c*=1.32;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);c+=mix(vec3(-.012,.008,.014),vec3(.03,.008,-.03),smoothstep(0.,.7,l));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.42);c*=1.-q*1.15;}
 else if(lv>1.5)c=c/(1.+c*.35)*1.05;
 c=pow(clamp(c,0.,1.),vec3(1./2.2));if(lv>5.5){float n=fract(sin(dot(gl_FragCoord.xy+T*61.,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.028;}
 gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, r: { value: null }, lv: { value: 6 }, nit: { value: 0 }, fl: { value: 0 }, T: { value: 0 }, k: { value: 1 }, sp: { value: 0 } });
  }
  size(w, h, scale = 1) {
    this.W = w; this.H = h; this.r.setSize(w, h, false); const sw = Math.max(2, w * scale | 0), sh = Math.max(2, h * scale | 0); if (sw === this.sw && sh === this.sh && this.was === this.cheap) return; this.was = this.cheap; this.sw = sw; this.sh = sh;
    (this.rts || []).forEach(t => t.dispose()); const T = (a, b, o = {}) => { const t = new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: THREE.HalfFloatType, depthBuffer: false, ...o }); this.rts.push(t); return t; }; this.rts = [];
    this.main = T(sw, sh, { depthBuffer: true, samples: this.cheap ? 0 : this.lite ? 2 : 4 }); this.refl = T(sw * (this.cheap ? .34 : this.lite ? .42 : .5), sh * (this.cheap ? .34 : this.lite ? .42 : .5), { depthBuffer: true }); this.ray = T(sw / 4, sh / 4); this.dn = []; this.up = []; const z = this.lite ? 2 : 1; for (let i = 0; i < 7 - z; i++) { this.dn.push(T(sw >> i + z, sh >> i + z)); this.up.push(T(sw >> i + z, sh >> i + z)); }
    this.u.uRes.value.set(sw, sh); this.cam.aspect = w / h; this.pU.uH.value = sh * .75;
  }
  pass(m, t) { this.qm.material = m; this.r.setRenderTarget(t); this.r.render(this.qs, this.qc); }
  draw(lv = this.LV, scissor) {
    const { r, u, cam, mcam } = this; u.uLv.value = lv; u.uBack.value = this.back; this.road.position.z = this.back - L / 2;
    this.detail.forEach(m => m.visible = lv >= 1); this.vol.forEach(m => m.visible = lv >= 5); this.rain.visible = this.pts.visible = lv >= 4; this.wind.visible = lv >= 1 && this.windU.uW.value > .02; r.setScissorTest(false);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (lv >= 3) { // mirrored camera under the road
      mcam.copy(cam); mcam.position.y *= -1; mcam.quaternion.set(-cam.quaternion.x, cam.quaternion.y, -cam.quaternion.z, cam.quaternion.w); mcam.updateMatrixWorld();
      const vis = this.noMirror.map(m => m.visible); this.noMirror.forEach(m => m.visible = false); u.tR.value = null; r.setRenderTarget(this.refl); r.clear(); r.render(this.scene, mcam); this.noMirror.forEach((m, i) => m.visible = vis[i]); u.tR.value = this.refl.texture;
    }
    r.setRenderTarget(this.main); r.clear(); r.render(this.scene, cam);
    if (lv >= 4) {
      const D = this.mDown.uniforms; let s = this.main; this.dn.forEach((t, i) => { D.t.value = s.texture; D.px.value.set(.5 / s.width, .5 / s.height); D.th.value = i ? 0 : .7; this.pass(this.mDown, t); s = t; });
      const U = this.mUp.uniforms; for (let i = this.dn.length - 2; i >= 0; i--) { U.t.value = s.texture; U.b.value = this.dn[i].texture; U.px.value.set(1 / s.width, 1 / s.height); this.pass(this.mUp, this.up[i]); s = this.up[i]; }
      if (lv >= 5) { this.mRay.uniforms.t.value = this.dn[this.lite ? 0 : 1].texture; this.pass(this.mRay, this.ray); }
    }
    const O = this.mOut.uniforms; O.t.value = this.main.texture; O.b.value = this.up[0].texture; O.r.value = this.ray.texture; O.lv.value = lv; O.nit.value = this.nitro; O.fl.value = this.flash; O.sp.value = this.speed || 0; O.T.value = u.uT.value % 7;
    r.setRenderTarget(null); if (scissor) { r.setScissorTest(true); r.setScissor(...scissor); } this.pass(this.mOut, null); r.setScissorTest(false);
  }
}
