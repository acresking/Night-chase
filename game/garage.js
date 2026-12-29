// The garage: a real workshop, on the right side of the street or on the left. A lit pylon shows it from far away, arrows lead the lane beside it in, the car rolls through between the mechanics and leaves like new.
'use strict';
{
const GX = 5, HL = 13, IN = 2.7, initDamage = Sim.prototype.initDamage, step = Sim.prototype.step, place = Sim.prototype.place, busy = Sim.prototype.busy, reset = Sim.prototype.reset, free = Sim.prototype.free;
const WALL = [.085, .1, .125], DARK = [.045, .05, .056], STEEL = [.42, .44, .47], RED_ = [.62, .05, .035], ORANGE = [.95, .42, .04], GREEN = [.12, 1, .45], WARM = [1, .9, .74], UV = [[.505, .512], [.995, .512], [.995, .738], [.505, .738]];
const sign = (b, x, y, z, w, k = [1, 1, 1], glow = 2.2) => { x *= b.m || 1; const h = w * .27; b.quad([x - w / 2, y - h, z], [x + w / 2, y - h, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], k, { glow, uv: UV }); };
function tyres(b, x, z, n) { for (let i = 0; i < n; i++) for (const r of [0, .524, 1.047]) b.box(x, .3 + i * .25, z, .66, .22, .38, [.02, .02, .022], { ry: r + i * .2, gloss: .3 }); }
const mir = m => { const G = new GB(), b = { box(x, y, z, w, h, d, k, o = {}) { G.box(m * x, y, z, w, h, d, k, m < 0 && (o.ry || o.rz) ? { ...o, ry: -(o.ry || 0), rz: -(o.rz || 0) } : o); return b; }, quad: (...a) => G.quad(...a), m, geo: () => G.geo() }; return b; };
function front(m) { const b = mir(m), g = { gloss: .55 }; b.box(1.75, 5.35, -.1, 7.8, 1.9, .3, DARK, g).box(1.75, 6.33, .08, 7.8, .07, .08, GREEN, { glow: 4 }).box(1.75, 4.45, .1, 7.8, .07, .08, GREEN, { glow: 4 }); sign(b, 1.75, 5.38, .08, 3.4, [1, 1, 1], 2.6); wrench(b, -.9, 5.38, .1, .62, 1); wrench(b, 4.4, 5.38, .1, .62, -1); return b.geo(); }
function head(m) { const b = mir(m), g = { gloss: .55 }, PX = 2.1, PY = 11.2, PZ = 0, H = 2.3; b.box(PX, PY, PZ, H * 2, H * 2, .34, [.012, .05, .035], g); for (const s of [-1, 1]) b.box(PX + s * H, PY, PZ + .19, .16, H * 2 + .16, .08, GREEN, { glow: 9 }).box(PX, PY + s * H, PZ + .19, H * 2, .16, .08, GREEN, { glow: 9 }); wrench(b, PX, PY + .95, PZ + .22, 1.02, 1); sign(b, PX, PY - 1.35, PZ + .2, 3.7, [1, 1, 1], 3.2); return b.geo(); } // seen over the traffic
function shop(m) { // x from the middle of the lane, z towards the driver; m: -1 for the left side of the street, the same shop in a mirror with signs that still read
  const G = new GB(), b = { box(x, y, z, w, h, d, k, o = {}) { G.box(m * x, y, z, w, h, d, k, m < 0 && (o.ry || o.rz) ? { ...o, ry: -(o.ry || 0), rz: -(o.rz || 0) } : o); return b; }, quad: (...a) => G.quad(...a), m }, g = { gloss: .55 }, L = HL * 2;
  // floor: light tiles, a yellow edge, a drain
  for (let i = 0; i < 13; i++) for (let j = 0; j < 3; j++) b.box(-1.17 + j * 1.2, .012, HL - 1 - i * 2, 1.18, .02, 1.97, (i + j) & 1 ? [.12, .125, .14] : [.035, .038, .045], { gloss: .85 }); for (const x of [-1.8, 1.75]) b.box(x, .03, 0, .1, .03, L, [1, .72, .05], { glow: .7 });
  // street side: slim pillars and a low rail, open to look in
  for (let i = 0; i < 5; i++) { const z = HL - .3 - i * 6.35; b.box(-2.02, 2.1, z, .26, 4.2, .4, DARK, g).box(-2.17, 2.1, z, .03, 3.9, .1, GREEN, { glow: 3.2 }).box(-1.86, .75, z, .06, .9, .42, i & 1 ? ORANGE : [.9, .9, .88], { gloss: .5 }); } b.box(-2.02, .42, 0, .12, .16, L - 1, STEEL, g);
  // back wall with benches, tool boards, chests and tyres
  b.box(2.72, 2.1, 0, .16, 4.2, L, WALL, { gloss: .3 }).box(2.62, 1.1, 0, .03, .12, L, ORANGE, { glow: .5 }).box(4.2, 2.45, 0, 2.9, 4.9, L, WALL, { gloss: .25 });
  for (const z of [8.4, .6, -7.4]) { b.box(2.25, .82, z, .72, .08, 2.7, [.3, .19, .1], g).box(2.35, .4, z, .5, .76, 2.5, DARK, g).box(2.62, 2.05, z, .04, 1.15, 2.6, [.1, .13, .17]); for (let i = 0; i < 9; i++) b.box(2.58, 2.35 - (i % 3) * .3, z - 1.05 + i * .26, .04, .12 + (i * 7 % 4) * .09, .07, i % 4 ? STEEL : RED_, { gloss: 1 }); b.box(2.15, .95, z + .7, .34, .2, .5, RED_, g).box(2.2, .93, z - .5, .2, .14, .3, STEEL, g); }
  for (const z of [4.6, -3.4]) { b.box(2.25, .62, z, .62, 1.1, 1, RED_, { gloss: .9 }); for (let i = 0; i < 5; i++) b.box(1.93, .26 + i * .2, z, .02, .03, .8, STEEL, { gloss: 1 }); } tyres(b, 2.2, 11.4, 5); tyres(b, 2.2, 6.4, 3); tyres(b, 2.2, -5.2, 4); tyres(b, 2.2, -11.2, 5); b.box(2.55, 1.5, 2.6, .16, .5, .16, [.9, .05, .03], { gloss: 1 });
  // roof, lamps, the shutter rolled up over the way in, the beam the arms run on
  b.box(1.75, 4.3, 0, 7.8, .24, L + .4, DARK, g); for (let i = 0; i < 6; i++) b.box(0, 4.14, HL - 2.2 - i * 4.3, 2.6, .06, .28, WARM, { glow: 4.5 }); for (const x of [-1.5, 1.5]) b.box(x, 3.98, 0, .12, .14, L - 1, ORANGE, g); for (let i = 0; i < 4; i++) b.box(.2, 3.95 + i * .09, HL + .12, 4.3, .08, .14 + i * .05, STEEL, { gloss: .8 });
  // the front: a lit frame, the big sign, hazard stripes; the same frame at the way out
  for (const z of [HL + .16, -HL - .16]) { for (const x of [-2.02, 2.72]) b.box(x, 2.05, z, .34, 4.1, .1, DARK, g).box(x + (x < 0 ? .19 : -.19), 2, z, .05, 3.9, .14, GREEN, { glow: 5 }); b.box(.35, 3.86, z, 4.7, .05, .14, GREEN, { glow: 5 }); }
  for (let i = 0; i < 8; i++) for (const x of [-2.02, 2.72]) b.box(x, .14 + i * .22, HL + .23, .32, .11, .03, i & 1 ? [.02, .02, .02] : [1, .7, .04], { gloss: .5, glow: i & 1 ? 0 : .35 });
  // the pylon at the kerb, higher than the traffic
  const PZ = HL + 6; b.box(3.9, 5.6, PZ, .34, 11.2, .34, DARK, g).box(3.9, 5, PZ + .18, .08, 9, .04, GREEN, { glow: 5 });
  // a small sign a good way before it, and arrows on the lane
  b.box(3.35, 1.5, 125, .1, 3, .1, STEEL, g).box(3.35, 3.4, 125, 2.1, 1.5, .1, [.01, .16, .07], { gloss: .5, glow: .25 }); sign(b, 3.35, 3.72, 125.08, 1.9, [1, 1, 1], 1.5); chev(b, 3.35, 2.98, 125.1, .3);
  for (let i = 0; i < 9; i++) { const z = HL + 5 + i * 6.5, k = 1.9 - i * .13; if (m < 0) b.box(0, .025, z, 1.9, .02, .26, GREEN, { glow: k }); /* over there the arrows of the road point at the driver, so only bars */ else for (const s of [-1, 1]) b.box(s * .46, .025, z, 1.2, .02, .3, GREEN, { glow: k, ry: -s * .62 }); } b.box(-1.9, .025, HL + 27, .12, .02, 52, [1, .75, .1], { glow: .8 });
  return G.geo();
}
function wrench(b, x, y, z, r, f) { const o = { rz: f * .75, glow: 1.6 }, k = [1, .72, .1], c = Math.cos(.75), s = Math.sin(.75) * f, at = (u, v) => [x + u * c - v * s, y + u * s + v * c]; const p = (u, v, w, h) => { const [X, Y] = at(u * r, v * r); b.box(X, Y, z, w * r, h * r, .04, k, o); }; p(0, 0, .3, 1.5); for (const e of [-1, 1]) { p(0, e * .78, .74, .3); for (const q of [-1, 1]) p(q * .27, e * 1.03, .2, .36); } }
function chev(b, x, y, z, r) { for (const s of [-1, 1]) b.box(x + s * r * .45, y, z, r * 1.25, r * .34, .03, [1, 1, 1], { rz: -s * .75, glow: 1.4 }); }
const arm = s => new GB().box(0, -.12, 0, .34, .24, .5, DARK, { gloss: .6 }).box(0, -.75, 0, .13, 1.2, .13, ORANGE, { gloss: .8 }).box(-s * .22, -1.35, 0, .56, .12, .12, ORANGE, { gloss: .8 }).box(-s * .5, -1.35, 0, .16, .22, .22, STEEL, { gloss: 1 }).box(-s * .62, -1.35, 0, .1, .09, .09, [.5, .9, 1], { glow: 7 }).geo();
Object.assign(Sim.prototype, {
  initDamage() { initDamage.call(this); this.geo.gate = shop(1); this.geo.gateL = shop(-1); for (const m of [1, -1]) { this.geo['gf' + (m > 0 ? 'R' : 'L')] = front(m); this.geo['gh' + (m > 0 ? 'R' : 'L')] = head(m); } this.geo.armL = arm(-1); this.geo.armR = arm(1); },
  reset(s) { this.pitV = 0; this.jam = 0; this.fixAt = 0; this.gsd = 0; return reset.call(this, s); },
  busy(a, turns) { return busy.call(this, a, turns) || this.ents.some(o => o.key === 'gate' && a > o.a - 75 && a < o.a + 30); },
  free(o) { if (o.key === 'gate' && o.sd < 0) { o.m.visible = false; this.pool.gateL.push(o.m); } else free.call(this, o); },
  gate(a, r) { // mostly the other side than the last one. On the left the way in crosses the oncoming lanes, so they are kept clear
    const d = this.gsd = this.gsd ? r < .72 ? -this.gsd : this.gsd : r < .5 ? -1 : 1, o = this.add(d < 0 ? 'gateL' : 'gate', 'pick', d * GX, a, 0, { w: 2.2, l: HL, sd: d }); o.key = 'gate'; this.ents = this.ents.filter(q => { const bad = q !== o && !q.post && !q.chase && !q.xc && q.kind !== 'deco' && q.x * d > 1.2 && q.a > a - 75 && q.a < a + HL + (d < 0 ? 75 : 14); if (bad) this.free(q); return !bad; }); for (const [k, z] of [['gf', HL], ['gh', HL + 6]]) this.put(k + (d < 0 ? 'L' : 'R'), d * GX, a - z, { kind: 'deco' }); this.on('gate', o); return o;
  },
  repair() { this.hp0 = this.hp; this.fixing = 1.25; this.inv = Math.max(this.inv, 2.2); this.points(300); this.did('pit'); this.on('repair'); },
  hitGate(o, dt) { // from the way in to the way out
    const r = o.a - this.S, d = o.sd; if (this.dead || this.fall || r > 60 || r < -HL - 6) { if (this.pitO === o) this.leave(); return; } const hurt = this.hp < 96;
    if (!o.in && !o.miss && r < 46 && r > HL && hurt && this.x * d > 3 && !this.y) { const lim = Math.sqrt(22 * 22 + 2 * 95 * Math.max(0, r - HL)); if (this.v > lim) { if (!this.pitV) this.pitV = this.v; this.pitO = o; this.v = lim; this.pitch = lerp(this.pitch, -.05, .2); if (!o.brk) { o.brk = 1; this.on('brake'); } } }
    if (r < HL + 2 && !o.in && !o.miss) { if (this.x * d > IN - .1) { o.in = 1; this.pitO = o; if (!this.pitV) this.pitV = this.v; if (hurt) { o.used = 1; this.repair(); } else { o.used = 1; this.nitro = Math.min(100, this.nitro + 30); this.points(100, 'הרכב תקין, קיבלת ניטרו'); this.on('fuel'); } } else o.miss = 1; }
    if (o.in && r > -HL) { this.inv = Math.max(this.inv, .4); this.x = d * clamp(lerp(this.x * d, GX - .15, 1 - Math.exp(-dt * 9)), 4.1, 5.7); this.tx = this.x; this.u = (this.x - this.cen) * 6.2 / this.hw; this.vx *= .8; if (this.fixing > 0) this.v = Math.min(this.v, 22); } else if (o.in && this.pitO === o) this.leave(1);
    if (o.miss && r > -HL - 2.4 && this.x * d > IN - 1.1) { const n = this.x * d - (IN - 1.1); this.x -= n * d; this.vx = d * Math.min(0, this.vx * d); if (n > .05 && this.wallT < 0) { this.wallT = .75; this.shake = Math.max(this.shake, .4); this.hurt(3, d > 0 ? 'R' : 'L'); this.on('scrape', { x: this.x + d }); } }
    for (const q of this.ents) if ((q.chase || MASS[q.kind]) && !q.wreck && !q.xc && !q.post && q.a > o.a - HL - 26 && q.a < o.a + HL + (d < 0 ? 70 : 2)) { if (q.x * d > .9) { q.x = d * Math.max(.9, q.x * d - 9 * dt); q.tx = d * Math.min(q.tx * d, 1.4); } if (q.chase && o.in && !o.out) { q.mood = 1; q.v = Math.min(q.v, this.v + (q.a > this.S - 5 ? -8 : 3)); } }
  },
  leave(good) { if (this.pitO) this.pitO.out = 1; if (good && !this.dead) { this.v = Math.max(this.v, this.pitV * .85); this.kick = 1; this.shake = Math.max(this.shake, .25); for (const s of [-1, 1]) this.e.tyreSmoke(this.x + s * .9, 1.6); } this.pitO = null; this.pitV = 0; },
  step(inp) {
    const r = step.call(this, inp); if (this.script) return r; const dt = STEP * this.slow; for (const o of this.ents) if (o.key === 'gate') this.hitGate(o, dt);
    // nose to nose with something heavy: after a moment it is shoved aside instead of holding the car
    if (this.v < 6 && !this.dead && !this.fall && this.t > 2) { if ((this.jam += STEP) > .35) for (const o of this.ents) if (MASS[o.kind] && !o.xc && this.t - (o.touch ?? -9) < .25) { const s = Math.sign(o.x - this.x) || 1; o.x += s * 6.5 * dt; o.tx = o.x; o.yaw += s * .5 * dt; } } else this.jam = 0; return r;
  },
  place(ex) {
    const r = place.call(this, ex), S = this.S + this.v * (ex || 0) * this.slow, D = this.e.u.uDP.value, C = this.e.u.uDC.value; for (const o of this.ents) if (o.key === 'gate') {
      const m = o.m; if (!m.arms) { m.arms = [-1, 1].flatMap(s => [-1.5, 1.2].map(z => { const q = this.e.mesh(this.geo[s < 0 ? 'armL' : 'armR']); q.position.set(s * 1.5, 3.92, z); m.add(q); return q; })); m.men = [[2.05, 9.9, -1.9, 0], [2.1, 2.4, -1.4, 3], [2.05, -9.2, -1.7, 4]].map(([x, z, y, n]) => { const q = this.e.mesh(this.geo['pes' + n]); q.position.set(o.sd * (x - .35), 0, z); q.rotation.y = o.sd * y; m.add(q); return q; }); }
      const at = clamp(o.a - S, -HL + 3, HL - 3), on = o.in && !o.out, w = this.fixing > 0 && on ? 1 : 0; m.arms.forEach((q, i) => { const z0 = i % 2 ? 1.2 : -1.5; q.position.z = lerp(q.position.z, (on ? at + .8 : 7) + z0, on ? .5 : .08); q.rotation.set(w * Math.sin(this.lastP * 26 + i * 1.7) * .16, 0, (i < 2 ? 1 : -1) * w * .2); }); m.men.forEach((q, i) => { q.position.y = w ? Math.abs(Math.sin(this.lastP * 7 + i)) * .06 : 0; });
      if (Math.abs(o.a - S) < 90) { const z = clamp(S - o.a, -HL + 3, HL - 1); D[2].set(o.sd * (GX - .3), 3.4, S - o.a - z * 0 + (Math.abs(o.a - S) < HL ? o.a - S : HL - 2), .035); C[2].set(1.05, .95, .78); }
      if (on && Math.abs(o.a - S) < HL - 1) this.e.dry = true;
      for (const q of this.ents) if (q.kind === 'ped' && Math.abs(q.a - o.a) < HL + 1.5 && q.x * o.sd > IN) q.m.visible = false;
    } return r;
  }
});
}
