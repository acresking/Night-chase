// Damage of the player's car: dents in the real mesh, loose parts, debris, and the repair gate that undoes it all.
'use strict';
class Dents {
  constructor(geo) {
    this.g = geo; const A = geo.attributes; this.p = A.position.array.slice(); this.n = A.normal.array.slice(); this.c = A.aC.array.slice(); this.m = A.aM.array.slice(); const N = this.p.length / 3; this.h = new Float32Array(N * 3); this.list = [];
    // welded corners share a place, so they get the same random push and panels never tear
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const q = Math.sin(Math.round(this.p[i * 3] * 90) * 12.9898 + Math.round(this.p[i * 3 + 1] * 90) * 78.233 + Math.round(this.p[i * 3 + 2] * 90) * 37.719 + k * 9.1) * 43758.5453; this.h[i * 3 + k] = q - Math.floor(q); }
  }
  add(p, d, r, depth) { this.list.push([...p, ...d, r, depth]); if (this.list.length > 14) this.list.shift(); }
  apply(k = 1, grime = 0) { // k 1: as hit, 0: as new
    const { p, n, c, m, h, list } = this, A = this.g.attributes, P = A.position.array, Nn = A.normal.array, C = A.aC.array, M = A.aM.array, N = p.length / 3, mv = new Uint8Array(N); P.set(p); Nn.set(n); C.set(c); M.set(m);
    if (k > .001) for (let i = 0; i < N; i++) {
      const j = i * 3; let w = 0; for (const q of list) { const D = Math.hypot(p[j] - q[0], (p[j + 1] - q[1]) * 1.25, p[j + 2] - q[2]); if (D >= q[6]) continue; let a = 1 - D / q[6]; a = a * a * (3 - 2 * a) * k; const s = q[7] * a; P[j] += q[3] * s * (.55 + .9 * h[j]) + (h[j + 1] - .5) * s * .5; P[j + 1] += q[4] * s * (.55 + .9 * h[j + 1]) + (h[j + 2] - .5) * s * .5; P[j + 2] += q[5] * s * (.55 + .9 * h[j + 2]) + (h[j] - .5) * s * .5; w = Math.max(w, a * Math.min(1, q[7] * 4)); mv[i] = 1; }
      const s = Math.min(.92, w * (.35 + .95 * h[j + 1])), e = 1 - grime * k * (.25 + .4 * h[j + 2]), bare = h[j] > .72 ? .2 : .035; if (m[j] < .3) for (let q = 0; q < 3; q++) C[j + q] = (c[j + q] * (1 - s) + bare * s) * e; else if (w > .3 && h[j] < w + .2) M[j] = 0;
    }
    for (let i = 0; i < N; i += 3) if (mv[i] || mv[i + 1] || mv[i + 2]) { const a = i * 3, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; for (let q = 0; q < 9; q += 3) { Nn[a + q] = x / l; Nn[a + q + 1] = y / l; Nn[a + q + 2] = z / l; } }
    for (const q of ['position', 'normal', 'aC', 'aM']) A[q].needsUpdate = true;
  }
}
function gateGeo() { // a street garage over one lane; the sign faces the driver
  const b = new GB(), G = [.1, 1, .42], K = [.07, .08, .09], o = { gloss: .7 };
  for (const s of [-1, 1]) {
    for (const z of [-2.6, 2.6]) b.box(s * 1.92, 1.75, z, .34, 3.5, .5, K, o).box(s * 1.92, 1.75, z + .26, .1, 3.2, .03, G, { glow: 4 }).box(s * 1.74, 1.75, z, .02, 3.2, .12, G, { glow: 3 });
    b.box(s * 1.98, 2.9, 0, .22, .9, 4.8, K, o).box(s * 1.98, .45, 0, .2, .5, 4.8, K, o).box(s * 1.85, .74, 0, .05, .06, 4.8, G, { glow: 4 }); for (let i = 0; i < 6; i++) b.box(s * 1.865, .45, -2 + i * .8, .02, .3, .3, i % 2 ? [.02, .02, .02] : [.95, .7, .05], { gloss: .4 });
    b.box(s * 1.7, .015, 0, .1, .03, 7.6, G, { glow: 3 });
  }
  b.box(0, 3.62, 0, 4.3, .26, 5.8, K, o); for (let i = 0; i < 4; i++) b.box(0, 3.47, -2.1 + i * 1.4, 3.2, .05, .16, [.85, 1, .92], { glow: 5 });
  b.box(0, 4.35, 2.7, 4.3, 1.3, .24, [.02, .05, .035], o); b.quad([-1.95, 3.78, 2.84], [1.95, 3.78, 2.84], [1.95, 4.92, 2.84], [-1.95, 4.92, 2.84], G, { glow: 1.7, uv: [[.5, .505], [1, .505], [1, .745], [.5, .745]] });
  for (const s of [-1, 1]) b.box(s * 2.1, 4.35, 2.84, .06, 1.3, .06, G, { glow: 5 }); for (const y of [3.72, 4.98]) b.box(0, y, 2.84, 4.26, .06, .06, G, { glow: 5 });
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) b.box(s * .42, .02, 5.4 + i * 1.7, 1.05, .02, .24, G, { glow: 2.6, ry: s * .6 });
  return b.geo();
}
const armGeo = s => new GB().box(0, -.5, 0, .14, 1.1, .14, [.95, .55, .04], { gloss: .8 }).box(-s * .3, -1.05, 0, .7, .12, .12, [.95, .55, .04], { gloss: .8 }).box(-s * .68, -1.05, 0, .14, .2, .2, [.3, .3, .32], { gloss: 1 }).box(-s * .78, -1.05, 0, .06, .08, .08, [.5, .9, 1], { glow: 7 }).geo();
const CHIP = { chipY: '#e89400', chipK: '#101114', chipW: '#aeb4bc', chipR: '#8d1113' };
function chipGeo(h) { const b = new GB(), k = col(h); b.box(0, 0, 0, .27, .035, .19, k, { gloss: .8 }).box(.08, .03, .06, .13, .03, .15, [.05, .05, .05], { rz: .5 }); return b.geo(); }

Object.assign(Sim.prototype, {
  initDamage() {
    this.dent = new Dents(this.geo.hero); this.part = {}; for (const [k, [g, at]] of Object.entries(this.geo.hero.parts)) { const m = this.e.mesh(this.geo['p_' + k] = g); m.position.set(...at); this.hero.add(m); this.part[k] = { m, at, on: true, loose: 0 }; }
    for (const k in CHIP) this.geo[k] = chipGeo(CHIP[k]); this.geo.gate = gateGeo(); this.geo.armL = armGeo(-1); this.geo.armR = armGeo(1); this.bits = [];
  },
  mint() { this.dent.list = []; this.dent.apply(0); this.Z = { F: 0, B: 0, L: 0, R: 0 }; this.mend = 1; this.fixing = 0; this.gateT = 5; this.warn = 0; for (const k in this.part) { const p = this.part[k]; p.on = true; p.loose = 0; p.m.visible = true; } for (const o of this.bits) this.freeBit(o); this.bits = []; },
  freeBit(o) { o.m.visible = false; this.pool[o.key].push(o.m); },
  bit(key, x, y, z, vx, vy, dv) { if (this.bits.length > (this.e.lite ? 12 : 22)) this.freeBit(this.bits.shift()); const R = this.R; this.bits.push({ key, m: this.get(key), x, y, a: this.S - z, vx, vy, v: this.v * .8 + dv, r: [R() * 6, R() * 6, R() * 6], s: [(R() - .5) * 16, (R() - .5) * 12, (R() - .5) * 16], t: 0 }); },
  shed(k) { const p = this.part[k]; if (!p.on) return; p.on = false; p.m.visible = false; this.bit('p_' + k, this.x + p.at[0], this.y + p.at[1], p.at[2], (p.at[0] || this.R() - .5) * 4, 4 + this.R() * 3, -6); this.on('clank'); },
  effect(z) { return clamp((this.Z[z] - .25) / .75, 0, 1); }, // a light scratch never changes the driving
  damage(n, zone = 'F', side = 0) {
    const Z = this.Z, R = this.R; Z[zone] = Math.min(1, Z[zone] + n / (zone === 'F' ? 44 : 30)); const d = Math.min(.5, .15 + n * .012), D = this.dent;
    if (zone === 'F') { D.add([side * .55 + (R() - .5) * .5, .5, -2.25], [-side * .25, .1, .95], 1.15, d); D.add([side * .3, .74, -1.35], [0, 1, .15], .85, d * .55); } else if (zone === 'B') D.add([(R() - .5) * 1.3, .72, 2.3], [0, .12, -1], .95, d); else { const s = zone === 'L' ? -1 : 1; D.add([s * 1.08, .6, (R() - .5) * 3.2], [-s, .05, 0], .95, d); if (R() < .5) D.add([s * .9, .9, 1.5], [-s * .5, -.6, 0], .7, d * .5); }
    this.mend = 1; D.apply(1, 1 - this.hp / 100);
    const px = zone === 'L' ? -1 : zone === 'R' ? 1 : side * .6, pz = zone === 'F' ? -2.2 : zone === 'B' ? 2.2 : 0; for (let i = 0; i < Math.min(7, 1 + n / 5); i++) this.bit(R() < .55 ? 'chipY' : 'chipK', this.x + px, .6 + R() * .4, pz, px * 5 + (R() - .5) * 7, 3 + R() * 4, -8 - R() * 12);
    if (Z.F > .3) this.part.bump.loose = 1; if (Z.F > .62) this.shed('bump'); if (Z.B > .3) this.part.wing.loose = 1; if (Z.B > .7 || (Z.B > .3 && this.hp < 25)) this.shed('wing'); if (Z.L > .45) this.shed('mL'); if (Z.R > .45) this.shed('mR');
  },
  gate(a, x) { const o = this.add('gate', 'pick', x, a, 0, { w: 1.9, l: 3 }); this.ents = this.ents.filter(q => { const bad = q !== o && !q.post && !q.chase && Math.abs(q.x - x) < 2.4 && q.a > a - 60 && q.a < a + 18; if (bad) this.free(q); return !bad; }); this.on('gate', o); return o; },
  repair() { this.fixing = 1.25; this.inv = Math.max(this.inv, 1.6); if (!this.script) this.slowT = .16; this.points(300); this.on('repair'); },
  stepDamage(dt) {
    const R = this.R, e = this.e, Z = this.Z;
    if (this.fixing > 0) { this.fixing -= dt; const k = clamp(this.fixing / 1.25, 0, 1); this.hp = Math.min(100, Math.max(this.hp, 100 - (100 - this.hp) * k)); for (const z in Z) Z[z] *= Math.exp(-dt * 6); this.mend = k; this.dent.apply(k * k, 1 - this.hp / 100); if (R() < .9) { const s = R() < .5 ? -1 : 1; e.burst(this.x + s * 1.1, .4 + R() * .7, (R() - .5) * 4, 2, 'spark', this.v * .35, R() < .5 ? [1, 7, 3] : undefined); }
      if (k < .55) for (const q in this.part) { const p = this.part[q]; if (!p.on || p.loose) { p.on = true; p.loose = 0; p.m.visible = true; } } if (this.fixing <= 0) { this.fixing = 0; this.hp = 100; this.Z = { F: 0, B: 0, L: 0, R: 0 }; this.dent.list = []; this.dent.apply(0); this.on('fixed'); e.burst(this.x, .7, 0, 20, 'ring', 8); } }
    for (const o of this.bits) { o.t += dt; o.vy -= 17 * dt; o.y += o.vy * dt; o.v *= Math.exp(-dt * .8); if (o.y < .08) { o.y = .08; if (o.vy < -2 && R() < .8) e.burst(o.x, .1, this.S - o.a, 2, 'spark', this.v * .4); o.vy *= -.35; o.vx *= .6; o.s = o.s.map(v => v * .6); o.v *= .82; } o.x += o.vx * dt; o.a += o.v * dt; for (let k = 0; k < 3; k++) o.r[k] += o.s[k] * dt; }
    this.bits = this.bits.filter(o => { const out = o.t > 4 || o.a < this.S - 4.5; if (out) this.freeBit(o); return !out; });
    if (this.dead) { if (R() < .8) e.burst(this.x + (R() - .5), 1, -1.2, 1, 'fire', this.v * .3); if (R() < .6) e.burst(this.x, 1.2, -1.2, 1, 'soot', this.v * .3); return; }
    const f = this.effect('F'); if (R() < f * .7 + (this.hp < 40 ? .3 : 0)) e.burst(this.x + (R() - .5) * .9, .95 + this.y, -1.5, 1, 'soot', this.v * .3); if (this.hp < 24 && R() < .6) e.burst(this.x + (R() - .5) * .8, .85 + this.y, -1.35, 1, 'flame', this.v * .16);
    if (f > .45 && R() < dt * .8 && !this.boosting) { this.v -= 2.5; this.on('pop'); for (const s of [-1, 1]) e.burst(this.x + s * .36, .36, 2.6, 5, 'spark', 12); }
    if (this.part.bump.loose && this.part.bump.on && this.y <= 0 && R() < .5) e.burst(this.x + .7, .08, -2.1, 1, 'spark', this.v * .5);
    this.warn -= dt; if (this.hp < 25 && this.warn < 0) { this.warn = .9; this.on('alarm'); }
    if (!this.script && this.hp < 80) { this.gateT -= dt * (this.hp < 40 ? 2 : 1); if (this.gateT < 0 && !this.ents.some(o => o.key === 'gate')) { this.gateT = 17 + R() * 8; this.gate(this.S + 300, LANES[R() * 4 | 0]); } }
  },
  placeDamage(pt, S, ex) {
    const P = this.part, w = P.wing, b = P.bump; w.m.rotation.set(0, 0, w.loose ? .13 + Math.sin(pt * 31) * .025 : 0); b.m.rotation.set(0, 0, b.loose ? -.17 + Math.sin(pt * 43) * .03 : 0); b.m.position.y = b.at[1] - (b.loose ? .06 : 0);
    const l = this.effect('L'), r = this.effect('R'); this.wh.forEach(([q], i) => { q.rotation.z = (i % 2 ? r : -l) * .14 * Math.sin(this.spinW + i); });
    for (const o of this.bits) { o.m.position.set(o.x + o.vx * ex, o.y, S - o.a - o.v * ex); o.m.rotation.set(...o.r); }
    for (const o of this.ents) if (o.key === 'gate') { if (!o.m.arms) o.m.arms = [-1, 1].flatMap(s => [-1.2, 1.2].map(z => { const a = this.e.mesh(this.geo[s < 0 ? 'armL' : 'armR']); a.position.set(s * 1.55, 2.6, z); o.m.add(a); return a; })); const near = o.used ? 1 : 0; o.m.arms.forEach((a, i) => { a.rotation.set(Math.sin(pt * (6 + near * 16) + i * 1.7) * .5, 0, (i < 2 ? 1 : -1) * near * .25); }); }
  }
});
