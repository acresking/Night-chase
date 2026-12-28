// Trains to dodge, to ride and to jump between. Three tracks; one of them always carries a train that comes at you.
'use strict';
const TRACK = [-3.5, 0, 3.5], ROOFY = 3.9;
Object.assign(LEN, { rail: 432, metro: 432 }); ROOF.metro = LEN.metro + 4; HT.rail.k = [[4, 0], [52, 5.2], [380, 5.2], [428, 0]];
function trainGeo(n, c) { // n cars of 24 m
  const b = new GB(), K = [.55, .57, .6], o = { gloss: .7 }, L2 = n * 12; for (let j = 0; j < n; j++) { const z = L2 - 12 - j * 24; b.box(0, 2, z, 2.8, 3.2, 23.4, K, o).box(0, 3.72, z, 2.5, .34, 23.2, [.34, .36, .38], o).box(0, .35, z, 2.4, .5, 22, DK).box(0, 1.6, z - 11.9, 2.2, 2.4, .7, DK); for (const s of [-1, 1]) { b.box(s * 1.42, 1.2, z, .03, .36, 23.4, c, { glow: 1.2 }).box(s * 1.2, 3.92, z, .08, .06, 23, c, { glow: 2.6 }); for (let i = 0; i < 6; i++) b.box(s * 1.42, 2.4, z - 9.6 + i * 3.8, .04, .95, 2.4, [1, .86, .6], { glow: 1.5 }); } b.box(0, 3.93, z + 5, 1.2, .1, 2, DK).box(0, 3.93, z - 6, 1.2, .1, 2, DK); }
  for (const f of [1, -1]) { const z = f * (L2 - .3); b.box(0, 2.6, z + f * .06, 2.2, 1.2, .08, [.02, .03, .04], { gloss: 1 }).box(0, 1.2, z + f * .06, 2.82, .36, .1, c, { glow: 1.6 }).box(0, 3.4, z + f * .06, 1.6, .3, .06, [1, .6, .1], { glow: 4 }); for (const s of [-1, 1]) b.box(s * .95, .95, z + f * .1, .42, .3, .08, f > 0 ? [1, .95, .8] : [1, .05, .03], { glow: f > 0 ? 16 : 5 }); } return b.geo();
}
function trampGeo() { const b = new GB().box(0, 1.05, 0, 2.7, .16, 7.6, [.16, .17, .19], { rx: .34, gloss: .6 }); for (const s of [-1, 1]) b.box(s * 1.28, 1.2, 0, .1, .1, 7.6, [.2, .85, 1], { rx: .34, glow: 5 }).box(s * 1.1, 1, -3, .18, 2.2, .18, DK); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(s * .42, 1.2 + (i - 1.5) * .56, -(i - 1.5) * 1.6, 1, .05, .26, [.2, .85, 1], { rx: .34, ry: s * .5, glow: 4 }); return b.geo(); }
{
const revive = Sim.prototype.revive;
Object.assign(Sim.prototype, {
  initTrains() { const C = [[.1, .35, .9], [.9, .3, .06], [.1, .7, .3]]; for (const n of [2, 3, 4, 5]) this.geo['train' + n] = trainGeo(n, C[n % 3]); this.geo.tramp = trampGeo(); },
  startTrains(k, a, z) { this.railT = 0; this.pinT = 0; // two tracks with standing trains to climb, the third one is live
    const R = this.RC, T = shuffle(TRACK.slice(), R), live = z.live = T[0], q0 = k === 'rail' ? 84 : 66; z.next = -20; z.side = Math.sign(live) || 1; let q = q0; for (let i = 0; i < 3; i++) { const x = T[1 + i % 2], n = 4 + (R() * 2 | 0), l = n * 12, len = l * 2; if (q + len > z.len - 44) break; this.put('train' + n, x, a + q + l, { kind: 'train', still: 1, l, tv: 0, w: 1.45 }); this.put('tramp', x, a + q - 21, { fixed: true, course: 1, w: 1.3, lift: 12.4, deck: 1 }); for (let j = 0; j < 5; j++) this.add('nitro', 'pick', x, a + q + 34 + j * 11, 0, { hi: ROOFY + .9, roof: 1 }); q += len + 40 + R() * 14; }
    for (let j = 0; j < 4; j++) this.add('nitro', 'pick', live, a + q0 + 30 + j * 70, 0);
  },
  stepTrains(z, q) { if (z.k !== 'rail' && z.k !== 'metro' || z.live == null) return; this.railT -= STEP; this.pinT = Math.max(0, (this.pinT || 0) - STEP * .5); this.copsTrain(); if (q > z.next && q < z.len - 215 && !this.ents.some(o => o.kind === 'train' && o.x === z.live && o.a + o.l > this.S - 12)) { /* one live train at a time */ const back = z.runs % 3 === 2; z.runs = (z.runs | 0) + 1; z.next = q + 120 + this.R() * 60; const n = 2 + (this.R() * 2 | 0), l = n * 12, from = back ? q - 70 : q + 250; if (back ? from < 20 : from > z.len - l - 6) { if (back) return; } this.put('train' + n, z.live, z.a + clamp(from, l + 4, z.len - l - 6), { kind: 'train', still: 1, l, w: 1.45, tv: back ? 82 : -17 }); this.on('horn', { x: z.live, a: z.a + clamp(from, l + 4, z.len - l - 6) }); if (!z.toldT) { z.toldT = 1; } } },
  deck(b) { // the roof under the car, if it is up there
    this.onT = null; const h = this.base + this.y - b; if (!this.zn || this.zn.live == null || this.fall) return b; for (const o of this.ents) if (o.kind === 'train' && Math.abs(this.S - o.a) < o.l + .8 && Math.abs(this.x - o.x) < 1.95 && (h > ROOFY - .75 || (this.climb0 > this.t && this.S > o.a - o.l - 2))) { this.onT = o; return b + ROOFY; } return b;
  },
  rideTrains() { // off the end of one roof and on to the next; steering to a neighbour hops across
    const o = this.onT; if (!o) { this.hopT = 0; if (this.rode && !this.y) this.rode = 0; return; } if (!this.y && !this.rode) { this.rode = 1; this.points(250, 'על הרכבת!'); this.did('jump'); this.did('train'); } if (this.y || this.dead) return; this.score += 4 * this.combo; this.rum = Math.max(this.rum, .3); const end = o.a + o.l - this.S; if (end < 3.2 && end > -1) { this.vy = 7.4; this.y = .15; this.on('jump'); return; }
    const want = this.tx - this.x, s = Math.sign(want); if (Math.abs(want) > 1.1) { const n = this.ents.find(q => q.kind === 'train' && q !== o && Math.sign(q.x - o.x) === s && Math.abs(q.x - o.x) < 4.2 && this.S + 14 > q.a - q.l && this.S + 8 < q.a + q.l); if (n) { this.vy = 5.4; this.y = .15; this.on('jump'); this.points(150, 'מרכבת לרכבת!'); } }
  },
  // a train is solid. A corner is scraped past and a side is slid along; head on, run over or squeezed in between, and the car blows up
  hitTrain(o, r, dx) {
    const S = this.S, half = o.w + (this.moto ? .42 : .95), nose = o.l + (this.moto ? 1.2 : 2.1), front = r > o.l - .5, rear = !front && o.tv > 0 && r < 1 - o.l, soft = this.god || this.script, [c, h] = this.corr(S), T = this.ents.filter(q => q !== o && q.kind === 'train' && Math.abs(q.a - S) < q.l + 2.6), px = half - Math.abs(dx);
    const at = s => o.x + s * (half + .02), free = s => { const x = at(s); return Math.abs(x - c) <= h + .1 && !T.some(q => Math.abs(q.x - x) < q.w + .9); }, near = -Math.sign(dx) || 1, s = free(near) ? near : px > .6 && free(-near) ? -near : 0, cl = this.v - (o.tv || 0);
    if (!soft && ((front || rear) && Math.abs(cl) > 15 && (!s || px > .85) || !s && px > .45 || this.pinT > .7)) return this.ram(o, front, rear);
    if (this.inv <= 0) { this.hurt(front ? 14 : 8, front ? 'F' : s < 0 ? 'R' : 'L', -s * .6); this.inv = 1; this.shake = Math.max(this.shake, front ? .8 : .45); this.on(front ? 'crash' : 'scrape', o); }
    if (front && px > .3) { this.v = Math.min(this.v, soft ? 5 : Math.max(9, this.v * .8)); if (r > o.l && px > .85) { this.S = Math.min(this.S, o.a - nose + .05); this.pinT += STEP * 2; } }
    if (!s) return; const d = at(s) - this.x, k = (soft && front ? 17 : front ? 12 : 9) * STEP; this.x += clamp(d, -k, k); this.tx = at(s); this.vx = 0; this.railT = .15; this.railX = at(s); this.railO = o.x; this.u = (this.x - this.cen) * 6.2 / this.hw; this.e.burst(this.x - s, .7, front ? -1.8 : 0, 4, 'spark', this.v * .4);
  },
  ram(o, front, rear) {
    this.pinT = 0; this.inv = 0; this.railT = 0; this.hp = Math.min(this.hp, 1); if (front) { this.S = Math.min(this.S, o.a - o.l - (this.moto ? 1.2 : 2.1)); this.v = 0; } else if (rear) this.v = 30; else this.v *= .3; this.kick = 0; this.vx = 0; this.shake = 1; if (o.tv) { o.tv0 = o.tv0 || o.tv; o.tv = o.v = 0; o.wait = 60; }
    this.on('crash', o); this.on('note', { why: 'התנגשת ברכבת!' }); this.hurt(99, rear ? 'B' : 'F', 0); this.explode(this.x, this.S + (front ? 1.6 : 0), 1); this.v = Math.min(this.v, 30);
  },
  // in a race the drive goes on: on the track of the live train, once that one is out of the way
  revive() {
    revive.call(this); this.pinT = 0; const z = this.zn; if (!z || z.live == null || this.S < z.a - 40 || this.S > z.a + z.len) return; this.ents = this.ents.filter(o => { const b = o.kind === 'train' && o.x === z.live; if (b) this.free(o); return !b; }); z.next = Math.max(z.next, this.S - z.a + 160); this.x = this.tx = this.camx = z.live; this.vx = 0; this.railT = 0; [this.cen, this.hw] = this.corr(this.S); this.u = (this.x - this.cen) * 6.2 / this.hw; this.y = 0; this.vy = 0;
  },
  // the police do not drive through trains either
  copsTrain() { const T = this.ents.filter(o => o.kind === 'train'); if (!T.length) return; for (const c of this.ents) if (c.chase && !c.wreck && !c.xc) { const t = T.find(o => Math.abs(o.a - c.a) < o.l + (c.v > 0 ? 24 : 4) && Math.abs(o.x - c.x) < 2.55); if (!t) continue; const r = t.a - c.a, near = Math.abs(r) < t.l + 1.6, open = TRACK.filter(x => !T.some(o => Math.abs(o.x - x) < 1 && Math.abs(o.a - c.a) < o.l + 8)).sort((a, b) => Math.abs(a - c.x) - Math.abs(b - c.x))[0]; if (near && r > t.l - 3 && c.v > 12 || t.tv && near) { this.wreck(c, (c.x - t.x) * 3 || 5, 6, -18); continue; } if (open != null) { const d = open - c.x; c.x += clamp(d, -9 * STEP, 9 * STEP); c.tx = open; } if (near || open == null || Math.abs(open - c.x) > .8 && r > 0 && r - t.l < 12) c.v = Math.min(c.v, Math.max(0, near ? 4 : (r - t.l - 3) * 3)); } },
  high() { return this.base + this.y - this.prof(this.S); }
});
}
