// Shortcuts of a race: an open passage on the right side. It runs straight under the houses while the street goes round them, so the same metres of street take half the driving.
'use strict';
{
const GX = 4.75, IN = 2.7, HL = 9, RATE = 2, { initDamage, reset, busy, step, place, rate, hitCourse, touchPal } = Sim.prototype, DK = [.03, .035, .05], WL = [.075, .085, .115], PNK = [1, .16, .5], CYN = [.12, .85, 1], AMB = [1, .72, .3], ST = [.4, .43, .47];
const chev = (b, x, y, z, r, k, g) => { for (const s of [-1, 1]) b.box(x + s * r * .42, y, z, r * 1.2, r * .34, .05, k, { rz: -s * .75, glow: g }); };
function mouth() { // the way in, seen from far: a lit frame, arrows on the lane and a tall pylon
  const b = new GB(), g = { gloss: .6 }, L = HL * 2; b.box(0, .014, 0, 4.6, .02, L, [.05, .055, .07], { gloss: .8 }).box(-2.3, 2.3, 0, .26, 4.6, L, WL, g).box(2.45, 2.3, 0, .26, 4.6, L, WL, g).box(1.6, 4.75, 0, 8.4, .3, L, DK, g).box(4.4, 2.4, 0, 3.6, 4.8, L, WL, g).box(0, 2.3, -HL + .1, 4.6, 4.6, .1, [.35, .16, .3], { glow: .9 });
  for (const z of [HL + .1, HL - 5, HL - 10]) { for (const x of [-2.12, 2.27]) b.box(x, 2.3, z, .12, 4.5, .16, PNK, { glow: 9 }); b.box(.08, 4.55, z, 4.5, .12, .16, PNK, { glow: 9 }); }
  b.box(1.6, 6, HL - .1, 8.4, 2.3, .3, DK, g); for (const y of [4.95, 7.1]) b.box(1.6, y, HL + .08, 8.4, .08, .08, CYN, { glow: 7 }); for (let i = 0; i < 4; i++) chev(b, -.9 + i * 1.65, 5.75, HL + .12, .95, i & 1 ? CYN : PNK, 6);
  b.box(3.9, 5, HL + 5, .3, 10, .3, DK, g).box(2.4, 10.6, HL + 5, 3.8, 3.8, .3, [.05, .012, .035], g); for (const s of [-1, 1]) b.box(2.4 + s * 1.9, 10.6, HL + 5.17, .15, 3.95, .08, PNK, { glow: 9 }).box(2.4, 10.6 + s * 1.9, HL + 5.17, 3.8, .15, .08, PNK, { glow: 9 }); for (let i = 0; i < 2; i++) chev(b, 2.4, 9.8 + i * 1.15, HL + 5.2, 1.25, [1, 1, 1], 3);
  for (let i = 0; i < 9; i++) { const z = HL + 5 + i * 6.5; for (const s of [-1, 1]) b.box(s * .46, .025, z, 1.2, .02, .3, PNK, { glow: 2.4 - i * .16, ry: s * .62 }); } b.box(-2.1, .025, HL + 27, .12, .02, 52, [1, .75, .1], { glow: .8 }); for (let i = 0; i < 9; i++) b.box(-2.3, .2 + i * .24, HL + .18, .3, .12, .04, i & 1 ? [.02, .02, .02] : [1, .7, .04], { gloss: .5, glow: i & 1 ? 0 : .5 }); return b.geo();
}
function tube() { // a repeated stretch every eight metres; closed in the far dark
  const b = new GB(), g = { gloss: .15 }, M = { gloss: 0 }; b.box(0, 2.6, -112, 6.4, 5.4, .2, [.02, .02, .03]); for (let i = 0; i < 16; i++) { const c = 12 - i * 8; b.box(0, .03, c, 6.4, .05, 8, [.07, .075, .09], { gloss: .35 }).box(-3.1, 2.6, c, .2, 5.4, 8, WL, M).box(3.1, 2.6, c, .2, 5.4, 8, WL, M).box(0, 5.3, c, 6.4, .2, 8, DK, M); for (const s of [-1, 1]) b.box(s * 2.97, 1.25, c, .05, .09, 8, CYN, { glow: 4 }).box(s * 2.6, .07, c, .12, .02, 8, AMB, { glow: 1.4 }).box(s * 2.5, 4.9, c, .13, .13, 8, ST, g); }
  for (let i = 0; i < 16; i++) { const z = 12 - i * 8; b.box(0, 5.12, z, 2.2, .06, .5, [1, .93, .8], { glow: 10 }); for (const s of [-1, 1]) { b.box(s * 2.94, 2.6, z + 4, .22, 5.2, .5, DK, g).box(s * 2.93, 3.4, z, .06, .9, 2.6, i & 1 ? PNK : [.5, .2, 1], { glow: 3.2 }).box(s * 2.7, .45, z + 2, .5, .8, .8, i % 3 ? [.35, .2, .09] : [.1, .3, .16], g); } b.box(0, 4.95, z + 4, 6, .3, .4, DK, g); } return b.geo();
}
Object.assign(Sim.prototype, {
  initDamage() { initDamage.call(this); this.geo.short = mouth(); this.geo.tube = tube(); this.geo.lite = new GB().box(0, 0, 0, 6, 5.1, .1, [1, .9, .78], { glow: 7 }).geo(); },
  reset(s) { this.cut = null; if (this.tubeM) this.tubeM.visible = this.liteM.visible = false; const r = reset.call(this, s); this.RK = rngOf(s * 7 + 11); this.cutA = this.S + 420 + this.RK() * 200; return r; },
  busy(a, turns) { return busy.call(this, a, turns) || !!this.cuts && this.ents.some(o => o.key === 'short' && a > o.a - 80 && a < o.a + 30); },
  rate() { const r = rate.call(this); return this.cut ? r * RATE : r; },
  touchPal() { if (!this.cut || this.tape) touchPal.call(this); },
  hitCourse(o, r, dx) { if (o.key === 'short' || this.cut && !o.chase && !o.wreck) return true; return hitCourse.call(this, o, r, dx); },
  short(a) { const o = this.add('short', 'pick', GX, a, 0, { w: 2.2, l: HL }); this.ents = this.ents.filter(q => { const bad = q !== o && !q.post && !q.chase && !q.xc && q.kind !== 'deco' && q.x > 1.2 && q.a > a - 78 && q.a < a + HL + 12; if (bad) this.free(q); return !bad; }); },
  step(inp) {
    const r = step.call(this, inp); if (!this.cuts || this.script) return r; const dt = STEP * this.slow, S = this.S;
    if (S > this.cutA && !this.cut) { const L = 280, a = Math.max(this.cutA + 320, this.hillEnd() + 30); if (a > S + 640 || this.nz || this.turn || this.busy(a, true) || this.busy(a + L / 2, true) || this.busy(a + L, true) || this.ents.some(o => o.fixed && o.a > a - 90 || o.post && o.a > a - 90)) this.cutA += 40; else { this.cutA += 900 + this.RK() * 500; this.nextP = Math.max(this.nextP, a + L - 215); this.hillA = Math.max(this.hillA, a + L - 340); this.garA = Math.max(this.garA, a + L - 270); this.short(a); } }
    for (const o of this.ents) if (o.key === 'short') { const q = o.a - this.S; if (!o.said && q < 260) { o.said = 1; this.on('note', { why: 'קיצור דרך מימין!' }); this.on('soon2'); }
      if (!o.in && !o.miss && q < HL + 2) { if (this.x > IN - .1 && !this.dead && !this.fall) { o.in = 1; this.cut = { d: 0, len: 280 / RATE }; for (const c of this.ents) if (c.chase && !c.wreck) c.v *= .6; this.flash = Math.max(this.flash, .25); this.points(300, 'קיצור דרך!'); this.did('cut'); this.on('whip', { x: this.x }); } else o.miss = 1; }
      if (o.miss && q > -HL && this.x > IN - 1.25) { const d = this.x - (IN - 1.25); this.x -= d; this.vx = Math.min(0, this.vx); if (d > .05 && this.wallT < 0) { this.wallT = .75; this.shake = Math.max(this.shake, .4); this.hurt(3, 'R'); this.on('scrape', { x: this.x + 1 }); } }
      for (const c of this.ents) if ((c.chase || MASS[c.kind]) && !c.wreck && !c.xc && !c.post && c.x > .9 && c.a > o.a - HL - 26 && c.a < o.a + HL + 2) { c.x = Math.max(.9, c.x - 9 * dt); if (c.tx != null) c.tx = Math.min(c.tx, 1.4); } }
    const C = this.cut; if (C) { C.d += this.v * dt; this.bend *= .9; this.inv = Math.max(this.inv, .3); const x = clamp(this.x, GX - 1.75, this.cen + this.hw); if (x !== this.x) { this.x = x; this.vx = Math.max(0, this.vx); } if (C.d >= C.len || this.dead || this.over) { this.cut = null; this.inv = Math.max(this.inv, 1.3); this.flash = Math.max(this.flash, .5); this.kick = Math.max(this.kick, .8); for (const c of this.ents) if (!c.fixed && !c.post && !c.xc && c.kind !== 'deco' && c.kind !== 'pick' && Math.abs(c.a - this.S) < 24) { c.gone = true; } this.on('whip', { x: this.x }); } }
    return r;
  },
  place(ex = 0) {
    const r = place.call(this, ex), C = this.cut; if (!C) { if (this.tubeM && this.tubeM.visible) this.tubeM.visible = this.liteM.visible = false; return r; } if (!this.tubeM) { this.tubeM = this.e.mesh(this.geo.tube); this.liteM = this.e.mesh(this.geo.lite); }
    const d = C.d + this.v * ex * this.slow, cam = this.e.cam, left = C.len - d, y = this.ground(this.S, GX); this.tubeM.visible = true; this.tubeM.position.set(GX, y, d % 8); this.liteM.visible = left < 100; this.liteM.position.set(GX, y + 2.6, -left - 4); if (!this.film) { cam.position.x = clamp(cam.position.x, GX - 1.9, GX + 1.9); cam.position.y = Math.min(cam.position.y, y + 4.2); } this.e.dry = true; for (const o of this.ents) if (!o.chase) o.m.visible = false; return r;
  }
});
}
