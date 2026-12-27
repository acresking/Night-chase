// Trains to dodge, to ride and to jump between. Three tracks; one of them always carries a train that comes at you.
'use strict';
const TRACK = [-3.5, 0, 3.5], ROOFY = 3.9;
Object.assign(LEN, { rail: 432, metro: 432 }); ROOF.metro = LEN.metro + 4; HT.rail.k = [[4, 0], [52, 5.2], [380, 5.2], [428, 0]];
function trainGeo(n, c) { // n cars of 24 m
  const b = new GB(), K = [.55, .57, .6], o = { gloss: .7 }, L2 = n * 12; for (let j = 0; j < n; j++) { const z = L2 - 12 - j * 24; b.box(0, 2, z, 2.8, 3.2, 23.4, K, o).box(0, 3.72, z, 2.5, .34, 23.2, [.34, .36, .38], o).box(0, .35, z, 2.4, .5, 22, DK).box(0, 1.6, z - 11.9, 2.2, 2.4, .7, DK); for (const s of [-1, 1]) { b.box(s * 1.42, 1.2, z, .03, .36, 23.4, c, { glow: 1.2 }).box(s * 1.2, 3.92, z, .08, .06, 23, c, { glow: 2.6 }); for (let i = 0; i < 6; i++) b.box(s * 1.42, 2.4, z - 9.6 + i * 3.8, .04, .95, 2.4, [1, .86, .6], { glow: 1.5 }); } b.box(0, 3.93, z + 5, 1.2, .1, 2, DK).box(0, 3.93, z - 6, 1.2, .1, 2, DK); }
  for (const f of [1, -1]) { const z = f * (L2 - .3); b.box(0, 2.6, z + f * .06, 2.2, 1.2, .08, [.02, .03, .04], { gloss: 1 }).box(0, 1.2, z + f * .06, 2.82, .36, .1, c, { glow: 1.6 }).box(0, 3.4, z + f * .06, 1.6, .3, .06, [1, .6, .1], { glow: 4 }); for (const s of [-1, 1]) b.box(s * .95, .95, z + f * .1, .42, .3, .08, f > 0 ? [1, .95, .8] : [1, .05, .03], { glow: f > 0 ? 16 : 5 }); } return b.geo();
}
function trampGeo() { const b = new GB().box(0, 1.05, 0, 2.7, .16, 7.6, [.16, .17, .19], { rx: .34, gloss: .6 }); for (const s of [-1, 1]) b.box(s * 1.28, 1.2, 0, .1, .1, 7.6, [.2, .85, 1], { rx: .34, glow: 5 }).box(s * 1.1, 1, -3, .18, 2.2, .18, DK); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(s * .42, 1.2 + (i - 1.5) * .56, -(i - 1.5) * 1.6, 1, .05, .26, [.2, .85, 1], { rx: .34, ry: s * .5, glow: 4 }); return b.geo(); }
Object.assign(Sim.prototype, {
  initTrains() { const C = [[.1, .35, .9], [.9, .3, .06], [.1, .7, .3]]; for (const n of [2, 3, 4, 5]) this.geo['train' + n] = trainGeo(n, C[n % 3]); this.geo.tramp = trampGeo(); },
  startTrains(k, a, z) { // two tracks with standing trains to climb, the third one is live
    const R = this.RC, T = TRACK.slice().sort(() => R() - .5), live = z.live = T[0], q0 = k === 'rail' ? 84 : 66; z.next = -20; z.side = Math.sign(live) || 1; let q = q0; for (let i = 0; i < 3; i++) { const x = T[1 + i % 2], n = 4 + (R() * 2 | 0), l = n * 12, len = l * 2; if (q + len > z.len - 44) break; this.put('train' + n, x, a + q + l, { kind: 'train', still: 1, l, tv: 0, w: 1.45 }); if (!i || R() < .5) this.put('tramp', x, a + q - 21, { fixed: true, course: 1, w: 1.3, lift: 12.4, deck: 1 }); for (let j = 0; j < 5; j++) this.add('nitro', 'pick', x, a + q + 34 + j * 11, 0, { hi: ROOFY + .9, roof: 1 }); q += len - 34 - R() * 16; }
    for (let j = 0; j < 4; j++) this.add('nitro', 'pick', live, a + q0 + 30 + j * 70, 0);
  },
  stepTrains(z, q) { if (z.k !== 'rail' && z.k !== 'metro' || z.live == null) return; if (q > z.next && q < z.len - 150) { const back = z.runs % 3 === 2; z.runs = (z.runs | 0) + 1; z.next = q + 120 + this.R() * 60; const n = 2 + (this.R() * 2 | 0), l = n * 12, from = back ? q - 70 : q + 250; if (back ? from < 20 : from > z.len - l - 6) { if (back) return; } this.put('train' + n, z.live, z.a + clamp(from, l + 4, z.len - l - 6), { kind: 'train', still: 1, l, w: 1.45, tv: back ? 82 : -17 }); this.on('horn', { x: this.x + (z.live - this.x) }); if (!z.toldT) { z.toldT = 1; } } },
  deck(b) { // the roof under the car, if it is up there
    this.onT = null; const h = this.base + this.y - b; if (!this.zn || this.zn.live == null || this.fall) return b; for (const o of this.ents) if (o.kind === 'train' && Math.abs(this.S - o.a) < o.l + .8 && Math.abs(this.x - o.x) < 1.95 && (h > ROOFY - .75 || (this.climb0 > this.t && this.S > o.a - o.l - 2))) { this.onT = o; return b + ROOFY; } return b;
  },
  rideTrains() { // off the end of one roof and on to the next; steering to a neighbour hops across
    const o = this.onT; if (!o) { this.hopT = 0; if (this.rode && !this.y) this.rode = 0; return; } if (!this.y && !this.rode) { this.rode = 1; this.points(250, 'על הרכבת!'); this.did('jump'); this.did('train'); } if (this.y || this.dead) return; this.score += 4 * this.combo; this.rum = Math.max(this.rum, .3); const end = o.a + o.l - this.S; if (end < 3.2 && end > -1) { this.vy = 7.4; this.y = .15; this.on('jump'); return; }
    const want = this.tx - this.x, s = Math.sign(want); if (Math.abs(want) > 1.1) { const n = this.ents.find(q => q.kind === 'train' && q !== o && Math.sign(q.x - o.x) === s && Math.abs(q.x - o.x) < 4.2 && this.S + 14 > q.a - q.l && this.S + 8 < q.a + q.l); if (n) { this.vy = 5.4; this.y = .15; this.on('jump'); this.points(150, 'מרכבת לרכבת!'); } }
  },
  high() { return this.base + this.y - this.prof(this.S); }
});
