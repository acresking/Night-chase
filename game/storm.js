// A storm over the city: lightning that lights the wet street for a moment, and thunder that comes after it, by how far away it struck.
'use strict';
{
const { reset, place } = Sim.prototype, SLOT = 13, hs = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
Object.assign(VOL, { thun: 2.7, roll: 2.9 });
Object.assign(Sim.prototype, {
  reset(s) { this.stormK = (s | 0) % 9973 + 1; this.bolt = null; return reset.call(this, s); },
  // which strike belongs to a stretch of time: when, how many km away, where in the sky. It only looks at the clock, so every phone and every replay sees the same storm
  strike(i) {
    if (this.bolt) return i === 0 ? this.bolt : null; const k = this.stormK; if (!k || i < 0 || i && hs(k, i) < .2) return null; const near = hs(k + 5, i) < .4, r = hs(k + 2, i);
    return { t: i * SLOT + 3 + hs(k + 1, i) * 8, km: near ? .22 + r * .35 : .8 + r * 1.8, az: (hs(k + 3, i) - .5) * (near ? .34 : .8), s: Math.floor(hs(k + 4, i) * 90) };
  },
  covered() { for (const z of [this.zn, this.nz]) if (z && z.a != null && !z.c && ROOF[z.k] && this.S > z.a - 4 && this.S < z.a + z.len + 4) return true; return false; },
  place(ex = 0) {
    place.call(this, ex); const v = this.e.u.uBo && this.e.u.uBo.value; if (!v || !v.set) return; const t = this.t + ex, o = this.strike(this.bolt ? 0 : Math.floor(t / SLOT)), u = o ? t - o.t : -1; if (!(u > 0 && u < 1.6) || this.e.dry || this.covered()) { v.set(0, 0, 0, 0); return; }
    const f = Math.exp(-u * 13) + (u > .14 ? .85 * Math.exp(-(u - .14) * 9) : 0) + .16 * Math.exp(-u * 3), p = 1 / (1 + o.km * .75); v.set(o.az, f * p * 1.7, o.s, Math.min(1, f * 1.5) * (.35 + p * .9));
  }
});
const hear1 = hear; hear = function (snd, G, t) {
  hear1(snd, G, t); const T = G.t, T0 = snd.stT; snd.stT = T; if (T0 == null || T < T0 || T - T0 > 1) return; const i = G.bolt ? 0 : Math.floor(T / SLOT);
  for (const j of [i - 1, i]) { const o = G.strike(j); if (!o) continue; const at = o.t + o.km / .34; if (!(T0 < at && T >= at)) continue; const k = o.km < .6 ? 'thun' : 'roll'; if (!snd.bank.b[k]) continue; const inn = G.e.dry || G.covered(), p = snd.pan(clamp(Math.sin(o.az) * 1.4, -.8, .8)), f = snd.filt('lowpass', clamp(15000 / (1 + o.km * 5), 700, 15000) * (inn ? .25 : 1), .3); f.connect(p); p.connect(snd.wlp); snd.shot(k, t, VOL[k] * (inn ? .4 : 1) / (1 + (o.km / 1.1) ** 1.4), .94 + hs(o.s, 3) * .12, f); if (k === 'thun') { const g = snd.duck2.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.5, t, .03); g.setTargetAtTime(1, t + .9, .5); } }
};
}
