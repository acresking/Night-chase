// The law wakes up only after the first offence; and now and then a manhole on the way blows like a geyser and throws the car high up.
'use strict';
{
const { initDamage, reset, step, hitCourse, wreck, knock, explode, did } = Sim.prototype, IRON = [.11, .115, .12];
const disc = (b, r, y, k, o = {}, n = 20) => { for (let i = 0; i < n; i++) { const p = q => [Math.cos(q / n * 6.2832) * r, y, Math.sin(q / n * 6.2832) * r]; b.tri([0, y, 0], p(i + 1), p(i), k, o); } return b; };
const lid = () => { const b = new GB(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; b.box(Math.cos(a) * .76, .07, Math.sin(a) * .76, .32, .1, .08, IRON, { ry: -a + 1.5708, gloss: .9 }); } disc(b, .8, .1, IRON, { gloss: .9 }); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 7) b.box(i * .26, .115, j * .26, .16, .03, .1, [.2, .21, .22], { ry: (i + j) & 1 ? .785 : -.785, gloss: 1 }); return b.geo(); };
const hole = () => { const b = new GB(); disc(b, .98, .02, [.3, .3, .29], { gloss: .5 }); disc(b, .84, .035, [.004, .004, .005]); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; b.box(Math.cos(a) * .9, .045, Math.sin(a) * .9, .24, .03, .05, [1, .55, .08], { ry: -a + 1.5708, glow: 2.4 }); } return b.geo(); };
Object.assign(Sim.prototype, {
  initDamage() { initDamage.call(this); this.geo.lid = lid(); this.geo.lidh = hole(); },
  reset(s) { this.sup = 0; this.hadN = true; this.wanted = false; this.wantT = 0; this.petty = 0; this.RY = rngOf(s * 7 + 11); this.geyA = 0; const r = reset.call(this, s); this.geyA = this.S + 120 + this.RY() * 250; this.heat = 0; return r; },
  // ---- the law
  offend() { if (this.wanted || this.script) return; this.wanted = true; this.wantT = this.t; this.copT = 1.5; this.blockT = Math.max(this.blockT, 14); this.on('siren'); this.on('note', { why: 'עבירה! המשטרה בדרך' }); },
  wreck(o, vx, up, dv) { const w = o.wreck, r = wreck.call(this, o, vx, up, dv); if (!w && o.wreck && MASS[o.kind] && o.kind !== 'cop' && this.t - (o.touch ?? -9) < 2.5) { if (!o.boom) this.offend(); this.did('hit_' + o.kind); } return r; },
  explode(x, a, k) { const r = explode.call(this, x, a, k); this.offend(); return r; },
  knock(o, dx, r) { knock.call(this, o, dx, r); this.offend(); this.did('ped'); },
  did(k) { did.call(this, k); if (k === 'glass' || k === 'smash' && ++this.petty > 2) this.offend(); },
  // ---- the geyser
  jet(o, n) { const e = this.e, R = this.R, up = o.geyT > 1.95 && this.y > 0; if (up) for (let i = 0; i < n + 1; i++) { // the water that carries the car
      e.burst(this.x, 0, .6, 1, 'splash', 0); const p = e.parts[e.pi]; p.l = .3 + R() * .35; Object.assign(p, { x: this.x + (R() - .5) * 1.7, y: (e.base || 0) + R() * Math.max(.3, this.y), z: R() * 2.6 - .8, vx: (R() - .5) * 7, vy: 9 + R() * 9, vz: this.v * .16, s: .3 + R() * .6, c: R() < .35 ? [.7, .9, 1] : [.26, .38, .46], g: 13, m: p.l }); }
    const z = this.S - o.a, k = Math.min(1, (2.7 - o.geyT) * 5) * Math.min(1, o.geyT * 1.6); for (let i = 0; i < n; i++) { e.burst(o.x, .1, z, 1, 'splash', this.v); const p = e.parts[e.pi]; p.l = .8 + R() * .8; Object.assign(p, { x: o.x + (R() - .5) * .8, vx: (R() - .5) * 4.4, vy: (12 + R() * 11) * k, vz: this.v + (R() - .5) * 4.4, s: .35 + R() * .95, c: R() < .3 ? [.8, .95, 1.05] : [.3, .42, .5], g: 14, m: p.l }); } if (R() < .25) e.burst(o.x, .3, z, 1, 'smoke', this.v); },
  hitCourse(o, r, dx) {
    if (o.key !== 'lid') return hitCourse.call(this, o, r, dx); const R = this.R, dt = STEP * this.slow;
    if (!o.geyT) { // it rattles and steams, then the car is on it
      if (r > 0 && r < 130) { o.y = .02 + Math.abs(Math.sin(this.t * 23)) * .05; o.rz = Math.sin(this.t * 31) * .03; if (R() < .35) this.e.burst(o.x + (R() - .5) * .8, .15, -r, 1, 'smoke', this.v); }
      if (!this.dead && !this.fall && !this.loop && this.y < .3 && r < 2.6 && r > -2.2 && Math.abs(dx) < 1.75) {
        o.geyT = 2.7; o.m.visible = false; this.vy = this.moto ? 18.5 : 15.5; this.y = .3; this.hop = 0; this.inv = Math.max(this.inv, 1.2); this.shake = 1.4; this.flash = Math.max(this.flash, .1); this.points(300, 'גייזר!'); this.bit('lid', o.x, 1, -r, (R() - .5) * 5, 19, -4); for (let i = 0; i < 7; i++) this.bit('chipK', o.x + (R() - .5), .4, -r, (R() - .5) * 12, 7 + R() * 9, (R() - .5) * 10); this.e.burst(o.x, .6, -r, 26, 'splash', this.v * .7); this.on('geyser', { x: o.x, a: o.a }); this.did('geyser'); }
    } else if (o.geyT > 0) { o.y = -9; o.geyT -= dt; if (o.geyT <= 0) o.geyT = -1; else { if (Math.abs(r) < 150) this.jet(o, this.e.lite ? 4 : 6); for (const c of this.ents) if (MASS[c.kind] && !c.wreck && !c.xc && !c.post && Math.abs(c.a - o.a) < c.l + .6 && Math.abs(c.x - o.x) < c.w + .5) { c.touch = this.t; this.wreck(c, (R() - .5) * 5, 14, -4); } } }
    return true;
  },
  step(inp) {
    if (!this.script) { // a full bottle: one tap fires all of it, stronger, and it runs by itself until it is empty
      const n = !!inp.nitro; if (n && !this.hadN && !this.sup && this.nitro > 99.4 && !this.dead && !this.fall) { this.sup = 1; this.wasB = false; this.shake = Math.max(this.shake, .7); this.flash = Math.max(this.flash, .08); this.on('super'); this.did('super'); } this.hadN = n;
      if (this.sup && (this.nitro <= 0 || this.dead || this.over)) this.sup = 0; if (this.sup) { inp = { ...inp, nitro: true }; if (!this.y && this.R() < .5) this.e.burst(this.x + (this.R() < .5 ? -.36 : .36), .4, 2.7, 1, 'spark', 20, [.6, 2.4, 7]); }
    }
    const r = step.call(this, inp); if (this.script || this.S < this.geyA) return r; const R = this.RY, S = this.S; this.geyA = S + 60;
    for (let n = Math.ceil((S + 290) / 24), e = n + 12; n < e; n++) { const a = n * 24 + 12, i = n % 16, x = -4.85 + 3.6 * ((i * 3 + (i >> 2)) % 4); if (x < -2 && R() < .8 || x > 5.4 || this.busy(a, true) || this.busy(a + 150) || this.turn && a > this.turn.a - 130 && a < this.turn.a + this.turn.len || this.ents.some(o => (o.fixed || o.post || o.key === 'gate' || o.kind === 'oil') && o.a > a - 90 && o.a < a + 60)) continue; this.put('lidh', x, a, { kind: 'deco' }); this.put('lid', x, a, { kind: 'deco' }); this.geyA = S + 420 + R() * 560; break; } return r;
  }
});
}
