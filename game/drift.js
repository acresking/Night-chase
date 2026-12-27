// The drift: the tail swings on a spring, the wheel sets its angle, a flick to the other side links two slides, three charges wait for the release.
'use strict';
Object.assign(Sim.prototype, {
  resetDrift() { this.daV = 0; this.dscore = 0; this.dturns = 0; this.flipT = 0; this.dlast = 0; this.near0 = -9; },
  stepDrift(inp, dt) {
    const want = this.fr ? this.fr.u * .5 : this.tx - this.x, st = clamp(want / 2.6, -1, 1), hold = !!inp.drift && !this.dead && !this.y && !this.fall, R = this.R, e = this.e, film = this.script; let kick = 0;
    if (hold) {
      if (!this.dr) { this.dr = 1; this.ch = 0; this.lvl = 0; this.dscore = 0; this.dturns = 0; this.dd = Math.sign(Math.abs(want) > .15 ? want : Math.abs(this.vx) > .5 ? this.vx : this.bend) || 1; kick = 3.4; this.on('drift'); this.on('whip'); for (const s of [-1, 1]) e.tyreSmoke(this.x + s * .9, 1.6, this.v, 1, 3); }
      else if (st * this.dd < -.34 && this.flipT < this.t) { this.dd *= -1; this.flipT = this.t + .42; this.dturns++; this.ch += .5; kick = 5.2; this.on('whip'); for (const s of [-1, 1]) e.tyreSmoke(this.x + s * .9, 1.6, this.v, 1, 3); if (this.dturns > 1 && !film) this.points(80 * this.dturns, 'רצף דריפט!'); }
      const into = this.dd * this.bend > .00025 || this.inTurn > .3 && this.dd === (this.turn ? this.turn.d : 0); this.ch += dt * (into ? 1.6 : 1) * (.6 + Math.min(.6, Math.abs(this.da) * .7)); const l = this.ch > 3.3 ? 3 : this.ch > 1.8 ? 2 : this.ch > .8 ? 1 : 0; if (l > this.lvl) { this.on('charge', l); e.burst(this.x, .3, 1.8, 16, 'spark', this.v * .3, DC[l]); } this.lvl = l;
      this.dscore += Math.abs(this.da) * this.v * 7 * dt * (1 + this.dturns * .25); this.nitro = Math.min(100, this.nitro + (into ? 13 : 9) * dt); this.comboT = Math.max(this.comboT, 1);
      const wall = this.hw - Math.abs(this.x - this.cen); if (wall < 1 && Math.sign(this.x - this.cen) === -this.dd && this.near0 < this.t && this.ch > .6 && !film) { this.near0 = this.t + 1.6; this.dscore += 200; this.nitro = Math.min(100, this.nitro + 8); this.on('near', -this.dd * 2); this.on('note', { why: 'זנב על הקיר!' }); }
    } else if (this.dr) {
      this.dr = 0; kick = -2.2; if (!this.dead && !this.y) { const n = Math.round(this.dscore / 10) * 10; if (this.lvl) { this.v += [0, 10, 19, 30][this.lvl]; this.kick = 1 + this.lvl * .15; this.points(n, ['', 'טורבו!', 'טורבו כפול!', 'טורבו ענק!'][this.lvl]); this.did('drift'); this.on('turbo', this.lvl); e.burst(this.x, .4, 2.5, 14 + this.lvl * 8, 'ring', 14); e.burst(this.x, .4, 2.4, 20, 'spark', this.v * .5, DC[this.lvl]); } else if (n > 60 && !film) this.score += n; } this.lvl = 0; this.dscore = 0;
    }
    if (!hold && Math.abs(this.vx) > 15 && !this.y) { this.slide = .28; this.dd = Math.sign(this.vx); } this.slide -= dt; this.flipT -= 0;
    const A = this.dead || this.y ? 0 : hold ? this.dd * (.54 + .26 * Math.max(0, st * this.dd) + .055 * Math.min(this.ch, 3.4) + .025 * Math.sin(this.t * 8.3)) : this.slide > 0 ? this.dd * .3 : this.oilT > 0 ? Math.sin(this.oilT * 7.5) * .62 * this.dd * Math.min(1, this.oilT * 2) : this.cu * 42 + (this.wayA || 0); // a real tail overshoots, then hangs
    this.daV += kick * (this.dd || 1) + ((A + (hold ? (this.wayA || 0) * .6 : 0) - this.da) * (hold ? 62 : 88) - this.daV * (hold ? 9.5 : 13.5)) * dt; this.da = clamp(this.da + this.daV * dt, -1.15, 1.15); return hold;
  },
  driftMarks(px, X, Z, on) { const e = this.e, q = e.lite ? .34 : .6; if (on > .2 && this.R() < q) e.tyreSmoke(X, Z, this.v, on, 1); if (this.dr && this.lvl && this.R() < .75) e.burst(X, .15, Z, 1 + (this.lvl > 2), 'spark', this.v * .3, DC[this.lvl]); }
});
const DC = [[7, 3.4, .9], [.8, 4, 8], [8, 2.4, .5], [6, 1.1, 8]];
