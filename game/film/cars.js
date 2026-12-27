// Vehicles. Bodies are hulls through cross-sections; normals are smoothed over soft edges and kept sharp at creases.
'use strict';
Object.assign(GB.prototype, {
  hull(st, k, o = {}) { // station: [z, [[x, y] ... from the sill to the middle of the top]]
    const ring = s => [...s[1].map(p => [-p[0], p[1], s[0]]), ...s[1].slice().reverse().map(p => [p[0], p[1], s[0]])], n = st[0][1].length * 2;
    for (let i = 0; i < st.length - 1; i++) { const a = ring(st[i]), b = ring(st[i + 1]); for (let j = 0; j < n; j++) { const m = (j + 1) % n; this.quad(a[j], b[j], b[m], a[m], typeof k === 'function' ? k(i, j, n) : k, o); } }
    [[st[0], 0], [st[st.length - 1], 1]].forEach(([s, r]) => { const q = ring(s); if (r) q.reverse(); for (let i = 1; i < n - 1; i++) this.tri(q[0], q[i], q[i + 1], typeof k === 'function' ? k(-1, i, n) : k, o); }); return this;
  },
  beam(a, b, r, k, o) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), u = new THREE.Vector3(0, 1, 0).cross(d); if (u.length() < .01) u.set(1, 0, 0); u.normalize().multiplyScalar(r); const v = d.clone().cross(u), p = (Q, i) => Q.clone().add([u, v, u.clone().negate(), v.clone().negate()][i]).toArray(); for (let i = 0; i < 4; i++) this.quad(p(A, i), p(A, (i + 1) % 4), p(B, (i + 1) % 4), p(B, i), k, o); return this; },
  arch(x, z, r, y = .33) { const n = 10, p = (i, q) => [x, y + Math.sin(i / n * 3.4 - .13) * q, z + Math.cos(i / n * 3.4 - .13) * q]; for (let i = 0; i < n; i++) this.tri([x, y, z], p(i, r), p(i + 1, r), [.008, .008, .01], { gloss: .05 }); return this; },
  tyre(x, z, r, w, rim, glow = 0) { // side of x tells which face is the outer one
    const n = this.simple ? 9 : 18, s = x < 0 ? -1 : 1, pt = (i, q, X) => [X, Math.sin(i / n * 6.2832) * q + r, Math.cos(i / n * 6.2832) * q + z], dk = [.018, .018, .02];
    for (let i = 0; i < n; i++) { this.quad(pt(i, r, x - w / 2), pt(i + 1, r, x - w / 2), pt(i + 1, r, x + w / 2), pt(i, r, x + w / 2), dk, { gloss: .35 }); for (const e of [-1, 1]) { const X = x + e * w / 2, out = e === s; this.quad(pt(i, r, X), pt(i, r * .74, X), pt(i + 1, r * .74, X), pt(i + 1, r, X), dk); if (glow && out) this.quad(pt(i, r * .74, X + s * .005), pt(i, r * .66, X + s * .005), pt(i + 1, r * .66, X + s * .005), pt(i + 1, r * .74, X + s * .005), rim, { glow }); this.quad(pt(i, r * (glow ? .66 : .74), X), pt(i, r * .16, X - e * .05), pt(i + 1, r * .16, X - e * .05), pt(i + 1, r * (glow ? .66 : .74), X), i % 3 ? (glow ? [.2, .2, .22] : rim) : [.012, .012, .014], { gloss: .9 }); this.tri(pt(i, r * .16, X - e * .05), [X, r, z], pt(i + 1, r * .16, X - e * .05), [.3, .3, .3], { gloss: .9 }); } } return this;
  },
  smooth(cosMax = .72) {
    const g = this.geo(), P = g.attributes.position.array, N = g.attributes.normal.array, M = new Map(), n = P.length / 3, O = new Float32Array(N.length); for (let i = 0; i < n; i++) { const k = `${Math.round(P[i * 3] * 500)},${Math.round(P[i * 3 + 1] * 500)},${Math.round(P[i * 3 + 2] * 500)}`; (M.get(k) || M.set(k, []).get(k)).push(i); }
    for (const l of M.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] > cosMax) { x += N[j * 3]; y += N[j * 3 + 1]; z += N[j * 3 + 2]; } const d = Math.hypot(x, y, z) || 1; O[i * 3] = x / d; O[i * 3 + 1] = y / d; O[i * 3 + 2] = z / d; }
    N.set(O); return g;
  }
});
const SHAPE = { // w, length, bonnet, belt, boot, roof, windscreen foot and top, rear window top and foot, wheel
  sedan: [.93, 2.32, .8, .92, .95, 1.42, -1.0, -.25, .75, 1.55, .34], sport: [.97, 2.22, .68, .8, .86, 1.2, -.85, -.05, .6, 1.75, .36], hatch: [.89, 1.95, .82, .95, .98, 1.5, -1.0, -.35, 1.25, 1.8, .33], suv: [.99, 2.3, .98, 1.1, 1.12, 1.74, -1.05, -.45, 1.5, 2.1, .4]
};
function carBody(b, type, K, on = 1, look = 0) {
  const [w, l, hood, belt, boot, roof, a0, a1, c0, c1, R] = SHAPE[type], y0 = R * .62, o = { gloss: .9 }, sec = (z, s, lo, top) => [z, [[w * .8 * s, lo], [w * .965 * s, lo + .09], [w * s, lo + (top - lo) * .55], [w * .975 * s, top - .07], [w * .87 * s, top - .012], [w * .45 * s, top + .012]]], tw = w * .69, GL = [.01, .014, .018], ax = l * .6;
  b.hull([sec(-l, .8, y0 + .1, hood - .2), sec(-l + .1, .9, y0 + .02, hood - .11), sec(-l + .42, .98, y0, hood - .04), sec(a0, 1, y0, hood), sec(a0 + .45, 1, y0, belt), sec(c0, 1, y0, belt), sec(l - .42, .985, y0 + .02, boot), sec(l - .1, .93, y0 + .06, boot - .02), sec(l, .85, y0 + .14, boot - .1)], K, o);
  const cab = (z, y, s) => [z, [[w * .86, belt - .06], [w * .845 * s, Math.min(belt + .03, y)], [tw * s + (1 - s) * .1, y - .05], [tw * .86 * s, y], [tw * .4, y + .012]]], end = (z, y) => [z, [[w * .8, y - .08], [w * .78, y - .02], [w * .72, y], [w * .6, y + .004], [w * .3, y + .008]]];
  b.hull([end(a0, hood), cab(a1, roof - .02, 1), cab((a1 + c0) / 2, roof, 1.01), cab(c0, roof - .03, 1), end(c1, boot)], GL, { gloss: 1 });
  b.hull([[a1 - .04, [[tw * 1.02, roof - .06], [tw * .88, roof + .004], [tw * .4, roof + .018]]], [(a1 + c0) / 2, [[tw * 1.03, roof - .04], [tw * .89, roof + .02], [tw * .4, roof + .034]]], [c0 + .06, [[tw * 1.02, roof - .07], [tw * .88, roof - .01], [tw * .4, roof + .004]]]], K, o);
  for (const s of [-1, 1]) {
    b.beam([s * w * .8, hood, a0 + .02], [s * tw, roof - .03, a1], .035, K, o).beam([s * w * .85, belt, (a1 + c0) / 2 + .1], [s * tw * 1.02, roof - .05, (a1 + c0) / 2 + .06], .035, BLK).beam([s * w * .8, boot, c1 - .06], [s * tw, roof - .05, c0], type === 'suv' ? .1 : .06, K, o);
    b.beam([s * w * .87, belt - .005, a0 + .35], [s * w * .87, belt - .005, c0 + .1], .014, [.5, .5, .52], { gloss: 1 }); for (const z of [a0 + .42, (a1 + c0) / 2 + .12, c0 + .12]) b.box(s * (w + .002), (y0 + belt) / 2 + .04, z, .012, belt - y0 - .16, .014, BLK); for (const z of [(a1 + c0) / 2 - .05, c0 - .05]) b.box(s * (w + .012), belt - .14, z, .03, .03, .15, [.35, .35, .36], { gloss: 1 });
    b.box(s * (w + .1), belt + .04, a0 + .5, .2, .12, .1, K, o).box(s * w * .96, y0 + .02, 0, .09, .1, ax * 1.35, BLK);
    for (const z of [-ax, ax]) b.arch(s * (w + .006), z, R * 1.2, R); if (look !== 'cop') for (const z of [-ax, ax]) b.tyre(s * (w - .09), z, R, .24, [.42, .43, .45]);
    // lamps
    const hy = hood - .17, ty = boot - .16; b.box(s * w * .66, hy, -l - .005, .36, .1, .1, WARM, { glow: on * 7, rx: .1 }).box(s * w * .66, hy - .085, -l - .01, .42, .022, .1, [.8, .9, 1], { glow: on * 4 });
    if (look === 1) b.box(s * w * .74, ty, l - .02, .1, .26, .08, RED, { glow: on * 5 }).box(s * w * .58, ty - .1, l, .26, .05, .06, RED, { glow: on * 5 }); else if (look === 2) for (const q of [.5, .74]) b.ring(s * w * q, ty, l + .02, .095, RED, on * 6); else b.box(s * w * .66, ty, l - .01, .4, .12, .07, [.35, .01, .01], { gloss: 1 }).box(s * w * .66, ty + .03, l + .03, .38, .03, .02, RED, { glow: on * 7 }).box(s * w * .66, ty - .03, l + .03, .38, .02, .02, RED, { glow: on * 4 });
    b.box(s * w * .8, y0 + .16, l - .03, .12, .04, .08, [1, .3, .04], { glow: on * 1.2 }); b.ring(s * w * .5, y0 + .1, l + .04, .055, [.4, .4, .42], 0);
  }
  if (look === 3) b.box(0, boot - .13, l + .03, w * 1.3, .03, .02, RED, { glow: on * 6 });
  b.box(0, y0 + .14, l - .02, w * 1.5, .2, .12, BLK, { gloss: .5 }).box(0, boot - .34, l + .03, .5, .12, .02, [.85, .72, .12], { glow: on * .25 }).box(0, y0 + .15, -l + .01, w * 1.45, .16, .12, BLK).box(0, hood - .24, -l - .01, w * .8, .1, .06, [.02, .02, .022], { gloss: 1 }).box(0, .14, 0, w * 1.6, .1, l * 1.7, BLK);
  if (type === 'sport') { b.box(0, boot + .19, l - .22, w * 1.86, .035, .3, BLK, { gloss: .8 }); for (const s of [-1, 1]) b.box(s * w * .6, boot + .09, l - .22, .05, .2, .16, BLK); }
  if (type === 'suv') for (const s of [-1, 1]) b.beam([s * tw * .82, roof + .05, a1 + .1], [s * tw * .82, roof + .05, c0], .022, [.3, .3, .32], { gloss: 1 });
  return { w, l, hood, belt, boot, roof, R, ax, y0 };
}
function modelCar(kind, hex, o = {}) { // smooth, detailed traffic
  const b = new GB(), K = col(hex), on = o.on ?? 1; b.simple = !on;
  if (kind === 'taxi') { const d = carBody(b, 'sedan', K, on, 1); b.box(0, d.roof + .13, .2, .56, .17, .2, [1, .85, .45], { glow: 3 }).box(0, d.roof + .03, .2, .3, .06, .16, BLK); for (const s of [-1, 1]) for (let i = 0; i < 14; i++) b.box(s * (d.w + .006), d.belt - .24 - (i % 2) * .06, -1.0 + i * .15, .01, .06, .15, BLK); return b.smooth(); }
  if (SHAPE[kind]) { carBody(b, kind, K, on, o.look || 0); return b.smooth(); }
  const big = kind === 'bus', truck = kind === 'truck', l = big ? 4.6 : truck ? 4.2 : 2.55, h = big ? 3.05 : truck ? 2.6 : 2.25, w = big ? 1.23 : truck ? 1.12 : 1.0, R = big || truck ? .46 : .36, G = [.012, .016, .02], sec = (z, s, lo, hi) => [z, [[w * .86 * s, lo], [w * s, lo + .1], [w * s, hi * .55], [w * .96 * s, hi - .16], [w * .84 * s, hi - .02], [w * .4 * s, hi]]], P = [.05, .055, .06];
  if (truck) {
    b.hull([sec(-l, .93, .45, 1.5), sec(-l + .2, 1, .4, 2.35), sec(-l + 1.6, 1, .4, h)], K, { gloss: .8 }); b.box(0, 1.85, -l + .08, w * 1.7, .7, .06, G, { gloss: 1, rx: .24 }); b.box(0, 2.12, .75, 2.36, 2.55, 6.1, [.42, .43, .44], { gloss: .45 }).box(0, .72, .7, 1.5, .2, 6.2, P);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) b.box(s * 1.185, 2.12, -1.9 + i * .66, .02, 2.4, .05, [.3, .31, .32]); b.box(0, 2.1, l - .37, .03, 2.4, .02, BLK); for (const s of [-1, 1]) { b.box(s * .32, 2.1, l - .36, .05, 2.3, .03, [.6, .6, .6], { gloss: 1 }).box(s * .95, .92, l - .36, .36, .14, .06, RED, { glow: on * 5 }).box(s * 1.05, 3.32, l - .36, .12, .06, .04, RED, { glow: on * 4 }).box(s * 1.19, 1.0, .7, .01, .06, 5.6, [1, .45, .05], { glow: on * .6 }); } b.box(0, .95, l - .355, 1.3, .1, .02, [.9, .25, .05], { glow: .5 });
  } else {
    b.hull([sec(-l, .94, .36, big ? 2.7 : 1.0), sec(-l + (big ? .15 : .75), 1, .3, big ? h - .06 : 1.25), sec(-l + (big ? .5 : 1.3), 1, .3, h - .03), sec(l - .12, 1, .3, h), sec(l, .96, .38, h - .1)], K, { gloss: .8 });
    if (!big) b.box(0, 1.62, -l + 1.0, w * 1.62, .85, .05, G, { gloss: 1, rx: .72 });
    for (const s of [-1, 1]) {
      if (big) { for (let i = 0; i < 7; i++) b.box(s * (w + .004), h * .66, -l + .95 + i * 1.18, .02, .92, 1.08, [1, .8, .52], { glow: on * .55, gloss: 1 }).box(s * (w + .012), h * .56 + .1, -l + .8 + i * 1.18, .02, .42, .2, [.1, .06, .04]); b.box(s * (w + .006), .95, 0, .012, .16, l * 1.86, [.8, .8, .78]); }
      else b.box(s * (w + .002), 1.55, -l + 1.75, .02, .55, .85, G, { gloss: 1 }).box(s * (w + .005), 1.1, .25, .015, 1.5, .02, BLK).box(s * (w + .01), 1.15, .9, .02, .04, 2.6, BLK);
      b.box(s * w * .86, big ? 1.2 : 1.1, l + .01, .15, big ? .62 : .5, .05, RED, { glow: on * 5 }).box(s * w * .86, (big ? 1.2 : 1.1) - .32, l + .015, .15, .1, .05, [1, .35, .04], { glow: on * 1.4 }).box(s * (w + .14), 1.5, -l + (big ? .1 : 1.2), .2, .34, .1, BLK);
    }
    b.box(0, h * .69, l + .008, w * 1.5, h * .28, .03, big ? [1, .8, .52] : G, { gloss: 1, glow: big ? on * .4 : 0 }).box(0, h * .5, l + .01, .015, h * .8, .02, BLK); if (big) b.box(0, h - .24, l + .03, 1.0, .24, .03, [1, .5, .05], { glow: 3 }).box(0, .75, l + .02, 1.4, .5, .03, P).box(0, h + .1, .5, 1.5, .22, 2.4, K, { gloss: .5 });
  }
  for (const s of [-1, 1]) { b.box(s * w * .7, .8, -l - .01, .34, .16, .08, WARM, { glow: on * 6 }); const Z = big || truck ? [-l + 1.15, l - 1.7, ...(truck ? [l - .75] : [])] : [-l + .85, l - .8]; for (const z of Z) b.arch(s * (w + .02), z, R * 1.2, R).tyre(s * (w - .1), z, R, .28, [.34, .34, .36]); }
  b.box(0, .42, l - .02, w * 1.85, .22, .16, BLK).box(0, .6, l + .07, .5, .12, .02, [.85, .72, .12], { glow: .25 }); return b.smooth();
}
function modelCop(heavy) { // patrol car, or the heavy black one of the high levels
  const b = new GB(), K = heavy ? [.022, .024, .03] : [.62, .64, .67], d = carBody(b, heavy ? 'suv' : 'sedan', K, 1, 'cop'), BL = [.02, .09, .42], YL = [.95, .72, .05], o = { gloss: .8 };
  for (const s of [-1, 1]) {
    for (let i = 0; i < 11; i++) b.box(s * (d.w + .008), d.belt - .15, -1.25 + i * .25, .012, .11, .25, i % 2 ? BL : YL, { glow: .22, gloss: .6 }); b.box(s * (d.w + .007), d.y0 + .17, 0, .012, .07, 2.6, BL, o);
    const X = s * (d.w + .016), y = d.belt - .25, H = .3; b.quad([X, y - H, s * .72], [X, y - H, -s * .72], [X, y, -s * .72], [X, y, s * .72], [1, 1, 1], { gloss: .6, glow: heavy ? .18 : .05, uv: [[.5, .05], [1, .05], [1, .45], [.5, .45]] });
    b.beam([s * .34, .3, -d.l - .2], [s * .34, d.hood + .02, -d.l - .12], .035, BLK, o).box(s * .62, d.hood - .12, -d.l - .1, .5, .05, .05, BLK, o); // push bar
    b.box(s * .2, d.hood - .24, -d.l - .06, .2, .06, .04, s < 0 ? [1, .02, .03] : [.03, .15, 1], { glow: 14, flash: s < 0 ? 1 : 2 }).box(s * .5, d.boot + .02, d.l - .6, .26, .05, .06, s < 0 ? [1, .02, .03] : [.03, .15, 1], { glow: 10, flash: s < 0 ? 2 : 1 }).box(s * (d.w + .08), d.belt + .04, -.6, .04, .08, .1, [.03, .15, 1], { glow: 7, flash: s < 0 ? 1 : 2 });
  }
  b.box(0, .5, -d.l - .19, 1.3, .06, .05, BLK, o).box(0, d.hood - .02, -d.l - .13, .74, .06, .05, BLK, o); const y = d.roof + .1; b.box(0, y - .04, .15, 1.24, .05, .34, BLK).box(0, y + .115, .15, 1.2, .025, .3, [.05, .05, .06], { gloss: 1 });
  for (let i = 0; i < 8; i++) { const r = i < 4; b.box(-.525 + i * .15, y + .04, .15, .135, .1, .29, r ? [1, .02, .03] : [.03, .14, 1], { glow: r ? 13 : 17, flash: (i % 2) ^ r ? 1 : 2 }); }
  b.beam([.4, d.roof, .7], [.44, d.roof + .75, .85], .008, BLK).box(0, d.hood + .012, -1.55, .5, .012, .5, BL, o).box(0, d.boot + .02, 1.95, 1.3, .012, .3, BL, o); return { geo: b.smooth(), d };
}
function wheelGeo(side, r, w, rim, glow) { const g = new GB().tyre(side * .0001, 0, r, w, rim, glow).smooth(); g.translate(0, -r, 0); return g; }
function flameGeo() { const b = new GB(), n = 10, p = (i, r, z) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r, z]; for (let i = 0; i < n; i++) { b.quad(p(i, .1, 0), p(i + 1, .1, 0), p(i + 1, .13, .3), p(i, .13, .3), [.5, .9, 1], { glow: 5 }); b.tri(p(i, .13, .3), p(i + 1, .13, .3), [0, 0, 1.5], [.1, .45, 1], { glow: 4 }); b.tri(p(i, .06, .02), p(i + 1, .06, .02), [0, 0, .8], [1, 1, 1], { glow: 7 }); } return b.geo(); }
function heliGeo() { const b = new GB(), K = [.1, .11, .15], s = (z, w, y, h) => [z, [[w * .5, y - h], [w, y - h * .4], [w, y + h * .3], [w * .5, y + h]]]; b.hull([s(-2.2, .25, -.2, .3), s(-1.5, .8, 0, .75), s(0, .95, .1, .95), s(1.3, .6, .25, .6), s(4.6, .12, .5, .15)], (i) => i === 0 ? [.01, .015, .02] : K, { gloss: .9 }); b.box(0, 1.0, 4.6, .08, 1.3, .7, K).box(0, 1.15, 0, .2, .4, .2, K).box(0, 1.1, 4.4, .1, .1, .1, RED, { glow: 9, flash: 1 }).box(-.9, -.2, .3, .12, .12, .3, RED, { glow: 9, flash: 1 }).box(.9, -.2, .3, .12, .12, .3, [.03, .15, 1], { glow: 14, flash: 2 }); for (const q of [-1, 1]) b.beam([q * .8, -1.2, -1.6], [q * .8, -1.2, 1.4], .05, K).beam([q * .5, -.6, -.8], [q * .8, -1.2, -.8], .04, K).beam([q * .5, -.6, .6], [q * .8, -1.2, .6], .04, K); b.box(0, -.95, -1.2, .4, .3, .4, [1, .95, .8], { glow: 12 }); return b.smooth(); }
