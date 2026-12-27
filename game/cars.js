// Tools for vehicles (the vehicles are in autos.js). Bodies are hulls through cross-sections; normals are smoothed over soft edges and kept sharp at creases.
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
    const g = this.geo(), P = g.attributes.position.array, N = g.attributes.normal.array, M = new Map(), n = P.length / 3, O = new Float32Array(N.length); for (let i = 0; i < n; i++) { const k = (Math.round(P[i * 3] * 500) + 65536) * 17179869184 + (Math.round(P[i * 3 + 1] * 500) + 65536) * 131072 + Math.round(P[i * 3 + 2] * 500) + 65536; (M.get(k) || M.set(k, []).get(k)).push(i); }
    for (const l of M.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (N[i * 3] * N[j * 3] + N[i * 3 + 1] * N[j * 3 + 1] + N[i * 3 + 2] * N[j * 3 + 2] > cosMax) { x += N[j * 3]; y += N[j * 3 + 1]; z += N[j * 3 + 2]; } const d = Math.hypot(x, y, z) || 1; O[i * 3] = x / d; O[i * 3 + 1] = y / d; O[i * 3 + 2] = z / d; }
    N.set(O); return g;
  }
});
function wheelGeo(side, r, w, rim, glow) { const g = new GB().tyre(side * .0001, 0, r, w, rim, glow).smooth(); g.translate(0, -r, 0); return g; }
function flameGeo() { const b = new GB(), n = 10, p = (i, r, z) => [Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r, z]; for (let i = 0; i < n; i++) { b.quad(p(i, .1, 0), p(i + 1, .1, 0), p(i + 1, .13, .3), p(i, .13, .3), [.5, .9, 1], { glow: 5 }); b.tri(p(i, .13, .3), p(i + 1, .13, .3), [0, 0, 1.5], [.1, .45, 1], { glow: 4 }); b.tri(p(i, .06, .02), p(i + 1, .06, .02), [0, 0, .8], [1, 1, 1], { glow: 7 }); } return b.geo(); }
