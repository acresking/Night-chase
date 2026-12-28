// Shortcuts of a race: the turns themselves. At a crossing or a roundabout the next place lies round either corner,
// and who drives straight on comes to the same place only after a whole stretch of street.
'use strict';
{
const GAIN = L, { initDamage, reset, startPiece, enter, route, step, place, stepCourse } = Sim.prototype;
const QUICK = ['mall', 'office', 'park', 'beach', 'gas', 'walk', 'roofs', 'stairs', 'tower', 'desert', 'mount', 'boat', 'metro', 'rail'];
function paint(s) { // on the street, before the corner: arrows that bend into the side street
  const b = new GB(), k = [.15, .85, 1]; for (let i = 0; i < 5; i++) if (s < 0) b.box(s * 4.6, .03, 26 - i * 6.5, 1.9, .02, .26, k, { glow: 1.5 + i * .5 }); /* no arrows against those of the oncoming lanes */ else for (const q of [-1, 1]) b.box(s * 4.6 + q * .42, .03, 26 - i * 6.5, 1.15, .02, .3, k, { glow: 1.5 + i * .5, ry: q * .62 });
  for (let i = 0; i < 3; i++) for (const q of [-1, 1]) b.box(s * (5.1 + i * 1.15), .035, -7 + q * .42, 1.15, .02, .3, k, { glow: 4, ry: q * .62 * -s }); return b.geo();
}
Object.assign(Sim.prototype, {
  initDamage() { initDamage.call(this); this.geo.cutL = paint(-1); this.geo.cutR = paint(1); },
  reset(s) { this.side = 0; return reset.call(this, s); },
  // may one leave the race street here?
  shutJ() { return this.noFork && !(this.zn && this.zn.cut); },
  route(first) {
    if (!this.cuts) return route.call(this, first); if (first) { this.bag = []; this.plan = []; this.lastP0 = null; } const R = this.RC; if (this.bag.length < 2) { const C = QUICK.filter(k => !this.bag.includes(k) && k !== this.lastP0); for (let i = C.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0;[C[i], C[j]] = [C[j], C[i]]; } this.bag.push(...C); }
    this.plan.push(R() < .62 ? 'cross' : 'round', 'cut:' + (this.lastP0 = this.bag.shift())); if (R() < .25) this.plan.push(R() < .5 ? 'corner' : 'turn'); // everyone meets the same places at the same metre
  },
  startPiece(k, from) {
    if (k.startsWith('cut:')) k = k.slice(4); const jn = this.cuts && (k === 'cross' || k === 'round'); startPiece.call(this, k, from); if (!jn) return;
    const z = this.zn, n = this.plan[0].slice(4), a = z.c + 120 + GAIN, end = this.finAt == null ? 1e9 : this.S + this.left(); if (end < a + LEN[n] + 170) return;
    z.cut = { k: n, a }; z.names = [n, n]; z.hA = a + LEN[n] - 330; this.hillA = z.hA; this.garA = Math.max(this.garA, a + LEN[n] - 260); this.zg[z.k].wall.visible = false; if (z.k === 'round') this.shut.visible = false;
    for (const [q, s] of [[n, -1], ['city', 0], [n, 1]]) this.put(this.signGeo(q, s), 0, z.c - 92, { kind: 'deco' }); this.put('cutL', 0, z.c - 52, { kind: 'deco' }); this.put('cutR', 0, z.c - 52, { kind: 'deco' });
  },
  stepCourse(dt) { // who went straight on: the place stands at the end of this street, at the very metre where the others come out
    const z = this.zn; if (z && z.cut && !this.nz && !this.fr && !z.next && this.S > z.c + 26 && !(this.way && this.way.d)) { z.next = 1; this.plan.shift(); startPiece.call(this, z.cut.k, z.cut.a); this.nz = this.zn; this.zn = z; } return stepCourse.call(this, dt);
  },
  // round the corner: the metres that are saved are given at once. The picture does not move, for the street repeats itself after just as many
  enter(d) {
    const z = this.zn; if (!z.cut || !d) return enter.call(this, d); const h = this.hilA; z.next = 1; this.plan.shift(); enter.call(this, d); this.hilA = h; this.leap(GAIN); this.hillA = z.hA; this.side = d; this.sideB = this.nz.a; this.points(300, 'קיצור דרך!'); this.did('cut');
  },
  leap(n) {
    this.S += n; for (const o of this.ents) o.a += n; for (const z of [this.zn, this.nz]) if (z) { z.a += n; if (z.c) z.c += n; if (z.gaps) for (const g of z.gaps) { g[0] += n; g[1] += n; } } const W = this.way; if (W) { W.a += n; W.b += n; } if (this.landZ && this.landZ !== this.nz && this.landZ !== this.zn && this.landZ.a != null) this.landZ.a += n;
    for (const q of [...this.hills, ...this.puds]) q.a += n; this.gws = this.gws.map(g => g + n); for (const k of ['pedA', 'spawnA']) this[k] += n; this.e.rainU.uO.value.z -= n; this.e.moveSkids?.(n);
  },
  step(inp) {
    const r = step.call(this, inp); if (this.side && this.S > this.sideB + 30) this.side = 0; return r;
  }
});
}
