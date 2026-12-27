// How the car answers: hits cost speed, ramps and pads give it, and a drift tapped at the right moment turns either way.
'use strict';
{
const hurt = Sim.prototype.hurt, land = Sim.prototype.land;
Object.assign(Sim.prototype, {
  hard() { return clamp(this.t / 150, 0, 1); }, // 0 at the start, 1 after two and a half minutes
  hurt(n, z, s) { const h = this.hp, r = hurt.call(this, n, z, s); if (this.hp < h && !this.script) { this.v *= 1 - clamp(n * .007, .02, .2); this.daze = Math.min(1, (this.daze || 0) + n / 30); if (this.dr && this.dscore > 150) this.on('note', { why: this.moto ? 'הווילי אבד' : 'הדריפט אבד' }); this.dr = 0; this.lvl = 0; this.dscore = 0; } return r; },
  tapped(w) { return this.t - this.tapT < w; },
  push(v, why) { this.v += v; this.kick = 1; this.nitro = Math.min(100, this.nitro + 5); this.points(200, why); this.on('turbo', 1); this.e.burst(this.x, .4 + this.y, 2.5, 18, 'ring', 14); },
  launch(o) { if (this.script) return; if (this.tapped(.4)) { this.vy *= 1.14; this.push(11, 'זינוק מושלם!'); this.tapT = -9; } else this.v += 5; },
  land(hv) { land.call(this, hv); if (this.script) return; if (this.airTap >= 0) { if (this.t - this.airTap < .42) this.push(12, 'נחיתה מושלמת!'); else { this.v -= 5; this.on('note', { why: 'דריפט מוקדם מדי' }); } } else if (hv < -9) this.v -= 3; this.airTap = -1; },
  stepFeel(inp, dt) {
    if (this.script) return; const tap = inp.drift && !this.wasD; this.wasD = !!inp.drift; this.daze = Math.max(0, (this.daze || 0) - dt * 1.3); if (this.dead || this.fall) return;
    if (tap) { this.tapT = this.t; if (this.y > 0) { if (this.airTap < 0 && !this.moto) this.airTap = this.t; } else { const c = this.ents.find(o => o.chase && !o.wreck && Math.abs(o.a - this.S) < 4.2 && Math.abs(o.x - this.x) < 3.5 && (!this.moto || o.bike)); if (c && !(this.kickT > this.t)) { const s = Math.sign(c.x - this.x) || 1; this.kickT = this.t + 1.2; c.hp -= 1; c.vx += s * 9; this.e.burst(this.x + s * 1.1, .6, 1, 14, 'spark', this.v * .4); if (c.hp <= 0) this.wreck(c, s * 9, 6, -8); this.push(6, this.moto ? 'בעיטה!' : 'בעיטת זנב!'); } } }
    if (!this.dr || this.y) return; if (this.oilT > 0) { this.v -= 15 * dt; this.oilT -= dt * 1.4; } else if (this.wasPud) this.v -= 12 * dt; else if (!this.moto && Math.abs(this.tx - this.x) < .5 && this.inTurn < .05 && this.ch > .45) { this.v -= 17 * dt; this.ch -= dt * .7; } // held on a straight road it is a hand brake
  }
});
}
