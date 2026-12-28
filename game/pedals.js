// Gas and brake by hand. Without the gas the car rolls out, the brake stops it, and too fast into a bend carries it wide.
// Slides and wheelies come from the pedals themselves: braking into a bend, and a second press on the gas.
'use strict';
{
const { step, reset, pull } = Sim.prototype;
Object.assign(Sim.prototype, {
  reset(s) { this.man = 0; this.md = 0; this.mdT = 0; this.wg = this.wb = false; this.gOff = -9; return reset.call(this, s); },
  // what the pedals mean: is the tail out, or the front wheel up?
  hands(i) {
    const t = this.t, g = !!i.gas, b = !!i.brk, down = g && !this.wg, hit = b && !this.wb; if (!g && this.wg) this.gOff = t; this.wg = g; this.wb = b; this.gas = g; this.brk = b;
    if (hit && this.v > 24 && !this.y && !this.dead) this.on('brake');
    if (this.moto) { if (down && (this.y > 0 || t - this.gOff < .32)) this.md = 1; if (!g || b) this.md = 0; return !!this.md; }
    if (down && !this.y) this.tapT = t; if (this.y > 0) return b || !!this.md && g;
    const st = this.fr ? this.fr.u / 5.4 : i.aim == null ? i.steer || 0 : (this.cen + clamp(i.aim, -6.2, 6.2) * this.hw / 6.2 - this.x) / 2.2, bend = !!this.turn && this.inTurn > .25, lean = a => Math.abs(st) > a || bend;
    if (b && !this.md && this.v > 18 && (lean(.32) || hit && this.ents.some(o => o.chase && !o.wreck && Math.abs(o.a - this.S) < 4.2 && Math.abs(o.x - this.x) < 3.5))) { this.md = 1; this.mdT = t; }
    if (this.md) { if (lean(.16)) this.mdT = t; if (!g && !b || t - this.mdT > .45 || this.v < 9) this.md = 0; } return !!this.md;
  },
  pedal(top, dt) { // the speed the feet ask for
    let v = this.v; if (this.y > 0) return v; if (this.gas && !(this.brk && !this.dr)) v += (top - v) * (1 - Math.exp(-dt * 1.25)); else v -= Math.min(v, (4 + v * .15 + (v > top ? (v - top) * .8 : 0)) * dt);
    if (this.brk) { v -= (this.dr ? 11 : 50) * dt; if (v > 30 && this.R() < .5) for (const s of this.moto ? [0] : [-1, 1]) this.e.burst(this.x + s * .9, .15, 1.6, 1, 'smoke', v * .3); } return Math.max(0, v);
  },
  wide() { const t = this.turn; return this.man && t && t.arc ? clamp((this.v - this.slip(57, 46) - 9 * this.hard()) / 9, 0, 1.7) : 0; }, // how much too fast for the bend
  pull(dt) { return pull.call(this, dt) * (1 + this.wide()); },
  step(inp) {
    this.man = inp.man && !this.script && !this.over ? 1 : 0; if (!this.man) { this.md = 0; return step.call(this, inp); }
    // who comes from behind sees that the road is blocked
    if (this.v < 24) for (const o of this.ents) if (o.v0 != null && !o.opp && !o.chase && !o.wreck && !o.xc && Math.abs(o.x - this.x) < 2.2) { const r = this.S - o.a; if (r > 0 && r < 40) o.v = Math.min(o.v, this.v + Math.max(0, r - 7) * .9); }
    return step.call(this, { ...inp, drift: this.hands(inp) });
  }
});
}
