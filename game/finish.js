// The end of a race: a lit arch over the whole street with flags, a crowd and fire fountains, then fireworks and a camera that swings round to the car.
'use strict';
{
const { initDamage, reset, step, busy, place, stepCourse } = Sim.prototype, GOLD = [1, .74, .16], CYN = [.12, .85, 1], STL = [.42, .44, .48], INK = [.02, .022, .028], UV = [[.594, .838], [.906, .838], [.906, .99], [.594, .99]];
const S2 = [-1, 1], TINT = [[11, 3.4, .8], [1.2, 7, 11], [10, 1.4, 5], [2, 10, 3], [11, 8.4, 2.6]];
function arch() {
  const b = new GB(), g = { gloss: .7 }, B = (i, j) => (i + j) & 1 ? [.94, .94, .92] : INK;
  for (const s of S2) { // towers: four posts with braces, a light strip, a checkered foot
    for (const x of [7.5, 8.9]) for (const z of [-.7, .7]) b.box(s * x, 4.9, z, .16, 9.8, .16, STL, g); for (let i = 0; i < 7; i++) { const y = .7 + i * 1.35, f = i & 1 ? 1 : -1; for (const z of [-.7, .7]) b.beam([s * 7.5, y - f * .62, z], [s * 8.9, y + f * .62, z], .05, STL, g); b.beam([s * 7.5, y - f * .62, -.7], [s * 7.5, y + f * .62, .7], .05, STL, g); }
    for (const z of [-.8, .8]) b.box(s * 7.42, 5, z, .1, 9.4, .08, GOLD, { glow: 6 }).box(s * 8.98, 5, z, .1, 9.4, .08, CYN, { glow: 5 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.box(s * (7.45 + i * .5), .3 + j * .5, .95, .5, .5, .12, B(i, j), { glow: .5 });
    for (let k = 0; k < 9; k++) { const z = 6 + k * 7; b.beam([s * 7.35, 0, z], [s * 7.35, 4.2, z], .04, STL, g); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) b.box(s * (7.55 + i * .3), 4 - j * .3, z + Math.sin(i * 1.1 + k) * .09, .3, .3, .03, B(i, j), { glow: .7 }); } // flags along the last stretch
    for (let k = 0; k < 14; k++) { const z = 46 - k * 6.4; b.box(s * 7.9, .55, z, .08, .9, 6, k & 1 ? [.75, .06, .05] : [.9, .9, .88], { gloss: .4, glow: .12 }).box(s * 7.9, 1.03, z, .14, .07, 6.3, STL, g); } // barriers in front of the crowd
  }
  b.box(0, 9.7, 0, 18, .22, .22, STL, g).box(0, 6.75, 0, 18, .22, .22, STL, g); for (const z of [-.62, .62]) { const f = Math.sign(z); b.box(0, 8.25, z, 17.6, 2.8, .1, INK, { gloss: .8 }); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) for (const s of S2) b.box(s * (4.35 + i * .66), 7.2 + j * .7, z + f * .07, .66, .7, .04, B(i, j), { glow: (i + j) & 1 ? 2.6 : 0 }); b.box(0, 9.72, z + f * .06, 17.7, .1, .08, GOLD, { glow: 8 }).box(0, 6.78, z + f * .06, 17.7, .1, .08, GOLD, { glow: 8 }); for (const s of S2) b.box(s * 3.95, 8.25, z + f * .08, .1, 2.7, .06, CYN, { glow: 9 }); }
  b.quad([-3.7, 7.2, .72], [3.7, 7.2, .72], [3.7, 9.3, .72], [-3.7, 9.3, .72], [1, .8, .3], { glow: 1.9, uv: UV }).quad([3.7, 7.2, -.72], [-3.7, 7.2, -.72], [-3.7, 9.3, -.72], [3.7, 9.3, -.72], [1, .8, .3], { glow: 1.9, uv: UV });
  for (let i = 0; i < 9; i++) b.box(-7.2 + i * 1.8, 6.5, 0, .34, .24, .4, BLK).box(-7.2 + i * 1.8, 6.36, 0, .26, .05, .3, [1, .95, .84], { glow: 14 });
  for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) b.box(-5.81 + i * .775, .022, 1.35 - j * .78, .775, .02, .78, B(i, j), { gloss: .8, glow: (i + j) & 1 ? .5 : 0 }); for (const z of [1.85, -1.5]) b.box(0, .03, z, 12.4, .03, .12, GOLD, { glow: 3 });
  const m = b.geo(); m.scale(1, 1.22, 1); return m;
}
function fans(n) { // half of the crowd; the two halves jump in turns
  const b = new GB(), R = rngOf(n * 5 + 3), C = [[.8, .12, .1], [.1, .35, .8], [.95, .7, .1], [.12, .6, .3], [.85, .85, .85], [.6, .15, .6]], K = [[.62, .42, .3], [.4, .25, .16], [.75, .55, .42]]; for (const s of S2) for (let i = 0; i < 26; i++) { const x = s * (8.45 + R() * 1.9), z = 45 - i * 3.3 - R() * 1.6, c = C[R() * 6 | 0], k = K[R() * 3 | 0], h = 1.5 + R() * .3; b.box(x, h * .27, z, .3, h * .52, .24, [.05, .06, .1]).box(x, h * .7, z, .44, h * .36, .28, c, { gloss: .2 }).box(x, h + .02, z, .24, .28, .24, k).box(x, h + .15, z, .27, .1, .27, [.06, .04, .03]); for (const q of S2) b.box(x + q * .3, h * 1.02, z, .11, .62, .12, i % 3 ? c : k, { rz: -q * .28 }); if (i % 4 === 0) b.box(x + s * .02, h + .85, z, .7, .34, .04, [[1, .3, .3], [.3, .8, 1], [1, .85, .3]][i % 3], { glow: 1.6 }); if (i % 5 === 1) b.box(x - .32, h + .42, z, .09, .16, .03, [.8, .95, 1], { glow: 6 }); } return b.geo();
}
Object.assign(Sim.prototype, {
  initDamage() { initDamage.call(this); this.geo.arch = arch(); this.geo.fanA = fans(1); this.geo.fanB = fans(2); },
  reset(s) { this.finAt = null; this.over = 0; this.keep = 0; this.cheer = 0; this.fwT = 0; return reset.call(this, s); },
  finish(at, s0) { this.finAt = at; this.s0 = s0; }, // so many metres from s0
  left() { return this.finAt == null ? 1e9 : this.finAt - (this.S - this.s0 + (this.loop || 0)); },
  busy(a, turns) { if (this.finAt != null) { const f = this.S + this.left(); if (a > f - 170 && a < f + 900) return true; } return busy.call(this, a, turns); },
  stepCourse(dt) { if (this.finAt != null && this.left() < 1150) this.nextP = 1e9; return stepCourse.call(this, dt); }, // a straight last stretch
  // over the line: the car rolls out in its own lane and stops where the friends will come by
  celebrate(lane) { this.over = .001; this.lane = lane; this.v0 = Math.max(30, this.v); this.keep = 150; this.on('fanfare'); this.on('cheer'); this.flash = Math.max(this.flash, .12); },
  spark(x, y, z, n, c, big) { const e = this.e, R = this.pyr || (this.pyr = rngOf(77)); for (let i = 0; i < n; i++) { e.burst(x, y, z, 1, 'spark', 0); const p = e.parts[e.pi], a = R() * 6.2832, u = R() * 2 - 1, q = Math.sqrt(1 - u * u), s = big ? 9 + R() * 3 : 0; p.l = big ? 1 + R() * .7 : .5 + R() * .5; Object.assign(p, big ? { vx: Math.cos(a) * q * s, vy: u * s + 2, vz: this.v + Math.sin(a) * q * s, s: .45 + R() * .3, c, g: 5, m: p.l } : { vx: (R() - .5) * 2.6, vy: 9 + R() * 6, vz: this.v + (R() - .5) * 2.6, s: .1 + R() * .12, c, g: 12, m: p.l }); } },
  step(inp) {
    if (this.over && !this.dead) inp = { aim: this.lane, nitro: false, drift: false }; const S0 = this.S, r = step.call(this, inp); if (this.finAt == null) return r; if (this.over && this.arch && this.arch.a + 27 + Math.abs(this.lane) * 1.5 - S0 < .4) { this.S = S0; this.v = 0; } const dt = STEP * this.slow, d = this.left(), a = this.S + d;
    if (d < 700 && !this.arch) { this.arch = this.put('arch', 0, a, { kind: 'deco' }); this.fan = ['fanA', 'fanB'].map(k => this.put(k, 0, a, { kind: 'deco' })); this.on('note', { why: 'קו הסיום לפניך!' }); }
    if (this.arch) { if (!this.ents.includes(this.arch)) { this.arch = null; if (!this.over) return r; } else { if (d > 5) for (const o of [this.arch, ...this.fan]) o.a = a; const go = d < 220 || this.over; this.fan.forEach((o, i) => o.y = go ? Math.abs(Math.sin(this.t * 6.5 + i * 1.57)) * .32 : 0); if (d < 170 && !this.cheer) { this.cheer = 1; this.on('cheer'); }
      const z = this.S - this.arch.a; if (d < 190 && this.over < 7 && z < 90) for (const s of S2) for (const k of [0, 22]) if (this.R() < (this.e.lite ? .4 : .75)) this.spark(s * 7.1, .4, z + k, 1, [7, 4.2, 1.2]);
      if (this.over && this.over < 14 && (this.fwT -= dt) < 0) { this.fwT = .32 + this.R() * .4; const x = (this.R() - .5) * 26; this.spark(x, 11.5 + this.R() * 8, z - 4 + this.R() * 10, this.e.lite ? 30 : 60, TINT[this.R() * 5 | 0], 1); this.on('firework', { x: this.x + clamp(x, -8, 8) * .6 }); } } }
    if (this.over) { this.over += dt; this.inv = 1; this.copT = 9; this.hel = 0; this.nitro = Math.max(this.nitro, 1); this.v = this.arch ? Math.min(this.v, Math.max(0, (this.arch.a + 27 + Math.abs(this.lane) * 1.5 - this.S) * 2.6)) : Math.max(0, this.v - 60 * dt); this.boosting = false; if (this.v < .4) this.v = 0; for (const o of this.ents) if (o.chase && !o.wreck) o.v = Math.min(o.v, Math.max(0, this.S - o.a - 75)); } return r;
  }
});
const reset2 = Sim.prototype.reset; Sim.prototype.reset = function (s) { this.arch = null; this.fan = []; return reset2.call(this, s); };
}
