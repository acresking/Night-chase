// Everything up there and everybody behind: a flying car smashes through signs and gantries, roofs carry it, and traffic sees a wreck on the road.
'use strict';
{
const { initDamage, reset, hitCourse, hitGate, step, place, deck, leap } = Sim.prototype;
const S2 = [-1, 1], HL = 13, ROOF_Y = 4.42, CAR = 1.2, NOSE = 2.1; // the roof of the garage and half its length; the height and half the length of the car
const TOP = { sedan: 1.45, sport: 1.25, taxi: 1.5, hatch: 1.5, suv: 1.8, wagon: 1.5, pickup: 1.6, cop: 1.6, van: 2.15, amb: 2.6, ice: 2.4, tow: 2.3, limo: 1.45, tractor: 2.7, moto: 1.3, bus: 3.35, truck: 3.2, fire: 3.2, garb: 3.2, mixer: 3.2, tank: 3.25 };
Object.assign(Sim.prototype, {
  initDamage() {
    initDamage.call(this); const P = [.05, .055, .06], g = this.geo, half = (w, h, k, e) => new GB().box(0, 0, 0, w, h, .12, k, { gloss: .6, glow: .4 }).box(0, h / 2 - .06, .07, w, .07, .03, e, { glow: 2.4 }).box(0, -h / 2 + .06, .07, w, .07, .03, e, { glow: 2.4 }).box(w * .1, 0, .07, w * .5, h * .16, .03, e, { glow: 1.6, rz: .3 }).geo();
    g.pcB = half(2.1, 2.6, [.01, .05, .2], [1, 1, 1]); g.pcS = half(2.4, 2.4, [.06, .012, .05], [1, .25, .6]); g.pcG = half(3.6, 1.9, [.02, .06, .045], [.12, 1, .45]); { const b = new GB().box(0, -.3, 0, 4.2, .16, .3, P).box(0, .3, 0, 4.2, .1, .1, P); for (let i = 0; i < 4; i++) b.box(-1.5 + i, 0, 0, .06, .75, .06, P, { rz: i % 2 ? .6 : -.6 }); g.pcT = b.geo(); }
    g.pcL = new GB().box(0, 0, 0, .42, .95, .2, [.012, .012, .014]).box(0, -.27, .12, .24, .24, .03, [.1, 1, .55], { glow: 7 }).geo(); g.pcP = new GB().box(0, 0, 0, 5, .12, .12, P).geo();
    { const b = new GB(); for (const s of S2) b.box(s * 8.4, 3.8, 0, .24, 7.6, .24, P).box(s * 7.7, 7.02, .1, 1.5, .16, .3, P, { rz: s * .12, ry: s * .3 }).box(s * 7.9, 7.66, .1, 1.1, .1, .1, P, { rz: s * .3 }); g.gstub = b.geo(); } { const b = new GB(); for (const s of S2) b.box(s * 9.6, 7.9, .4, 2.9, .12, .12, P, { rz: s * .3, ry: s * .35 }); g.pstub = b.geo(); }
  },
  reset(s) { this.gone = []; this.bonkT = 0; this.gRoof = null; this.spinK = 0; return reset.call(this, s); },
  hi() { return this.base + this.y - this.ground(this.S, this.x); }, // over the street
  aloft(o) { const t = TOP[o.kind] || 1.5; return this.hi() > (t > 2.4 ? t - .7 : 1.15); }, // high enough to miss it
  leap(n) { this.gone = this.gone.map(a => a + n); return leap.call(this, n); },
  // what hangs over the street between two places: [a, lowest, highest, half width, middle, what it is, object]
  above(a0, a1) {
    const l = [], z = [this.zn, this.nz], city = a => !this.gone.some(b => Math.abs(b - a) < 1) && !z.some(q => q && MODE[q.k] !== 1 && a > q.a - 1 && a < q.a + q.len + 1);
    if (!this.fr) for (let n = Math.ceil((a0 - 40) / 48); n * 48 + 40 <= a1; n++) { const a = n * 48 + 40; if (!city(a)) continue; if (n & 1) { const x = ((n - 1) / 2) & 1 ? -4 : 4; l.push(Math.abs(this.x - x) < 3.3 ? [a, 7.15, 9.65, 3.3, x, 'S'] : [a, 8.24, 8.36, 99, 0, 'P']); } else l.push([a, 6.15, 7.8, 99, 0, 'T']); }
    for (const o of this.ents) { const k = o.key; if (k.startsWith('sbcross') || k.startsWith('sbround')) l.push([o.a, 5.6, 8.3, 2.9, 4.6 * k.slice(-1) - 4.6, 'B', o]); else if (o === this.arch) l.push([o.a, 8.2, 11.9, 99, 0, 'A']); else if (k === 'gfR' || k === 'gfL') l.push([o.a, 4.42, 6.35, 4.8, Math.sign(o.x) * 6.75, 'G', o]); else if (k === 'ghR' || k === 'ghL') l.push([o.a, 8.9, 13.5, 3.2, Math.sign(o.x) * 7.1, 'G', o]); } return l.filter(q => q[0] >= a0 && q[0] <= a1);
  },
  // it breaks: the pieces fly ahead and to the sides, the car goes on through
  burstSign(q) {
    const [a, lo, hi, w, mid, k, o] = q, R = this.R, h = this.hi(), y = (lo + hi) / 2, first = this.t > this.bonkT, X = w > 9 ? this.x : mid, up = this.ground(this.S, this.x), z = this.S - a, bit = (g, x, y, vx, vy, dv) => this.bit(g, x, up + y, z, vx, vy, dv); this.bonkT = this.t + .4;
    if (o) { this.ents = this.ents.filter(p => p !== o && !(k === 'B' && Math.abs(p.a - o.a) < .5 && p.key.startsWith('to') && p.key.endsWith('LCR'[+o.key.slice(-1)])) || (this.free(p), false)); if (k === 'G' && h < 3.6) { this.y = Math.max(0, this.y - h + 2.7); this.vy = Math.min(this.vy, 0); } /* the roof is over it: in it goes */ } else if (k !== 'A') { this.gone.push(a); if (this.gone.length > 6) this.gone.shift(); this.put(k === 'T' ? 'gstub' : 'pstub', 0, a, { kind: 'deco' }); }
    if (k === 'T') { for (const s of S2) bit('pcT', X + s * 2.6, y, s * (4 + R() * 4), 2 + R() * 4, -3 + R() * 6); for (const s of S2) bit('pcL', X + s * 1.8, y - .4, s * (2 + R() * 5), 3 + R() * 4, R() * 8); } else if (k === 'P' || k === 'S') bit('pcP', X, 8.3, (R() - .5) * 6, 2 + R() * 3, R() * 6);
    if (k === 'S' || k === 'B' || k === 'G') for (const s of S2) bit(k === 'S' ? 'pcS' : k === 'B' ? 'pcB' : 'pcG', X + s * (k === 'G' ? 1.9 : 1.2), y, s * (3 + R() * 5), 2 + R() * 4, 2 + R() * 8); for (let i = 0; i < 6; i++) bit(i % 3 ? 'chipW' : 'chipK', this.x + (R() - .5) * 3, h + .5 + R(), (R() - .5) * 11, 2 + R() * 5, R() * 12);
    this.e.burst(this.x, this.y + .7, -2, 34, 'spark', this.v * .5); if (!first) return; this.v *= k === 'P' ? .97 : .9; this.shake = Math.max(this.shake, .8); this.flash = Math.max(this.flash, .06); this.vx += (R() - .5) * 3; this.on('crash', { x: this.x }); this.on('clank'); this.points(150, 'שברת את השלט!'); this.did('smash'); this.hurt(4, 'F', 0);
  },
  step(inp) {
    const S0 = this.S, r = step.call(this, inp); if (this.script || this.fall || this.loop) return r;
    if (!this.dead && this.S > S0 && this.S - S0 < 9 && this.hi() > 2.6) { const m = this.moto ? 1.1 : NOSE; for (const q of this.above(S0 + m - .06, this.S + m)) { const h = this.hi(); if (h + CAR > q[1] && h < q[2] && Math.abs(this.x - q[4]) < q[3]) this.burstSign(q); } } return r;
  },
  // the garage has a roof to come down on and to drive along
  deck(b) {
    const k = deck.call(this, b); if (k !== b || this.fall) return k; const h = this.base + this.y - b, o = this.gRoof; this.gRoof = null; if (h > ROOF_Y - .8) for (const g of this.ents) if (g.key === 'gate' && Math.abs(g.a - this.S) < HL + .6 && this.x * g.sd > 2 && this.x * g.sd < 10.9) {
      if (h > ROOF_Y + .02 && !o) return b; /* still over it */ this.gRoof = g; if (!o) { const v = Math.min(this.vy, 0); this.vy = 0; this.y = 0; this.base = b + ROOF_Y; this.landT = .35; this.land(v); this.on('land', v); this.hop = 1; if (!g.roofed) { g.roofed = 1; this.points(250, 'על גג המוסך!'); this.did('jump'); } } return b + ROOF_Y;
    } return b;
  },
  hitGate(o, dt) { if (!o.in && this.hi() > 2 && Math.abs(o.a - this.S) < HL + 4) return; return hitGate.call(this, o, dt); }, // over it, not through it
  hitCourse(o, r, dx) {
    const dt = STEP * this.slow;
    if (this.script || this.fall || this.loop) return hitCourse.call(this, o, r, dx);
    if (o.kind === 'train') { if (this.dead && o.tv && r * o.tv < 0 && Math.abs(dx) < o.w + 1.2) { const g = Math.abs(r) - o.l - 3; if (g < 60) { o.tv0 = o.tv0 || o.tv; o.tv = Math.sign(o.tv) * Math.min(Math.abs(o.tv), Math.sqrt(Math.max(0, g) * 60)); if (g < .5) o.tv = 0; o.wait = 60; } } }
    else if (MASS[o.kind] && !o.gone) { if (o.sq > 0) { o.sq -= dt; o.y = o.sq > 0 ? -Math.sin(o.sq / .4 * Math.PI) * .16 : 0; } if (!o.wreck && !(o.xc && !(this.zn && this.zn.c))) { if (this.dead) this.meet(o, dt); else if (this.y > 0 && this.vy <= 0) this.tread(o); } }
    return hitCourse.call(this, o, o.a - this.S, o.x - this.x);
  },
  from(o) { return o.xc ? this.rel(o) : [o.a - this.S, o.x - this.x, o.opp ? Math.PI : o.post ? 1.57 : 0]; },
  // down on somebody's roof: a big one gives way on its springs and throws the car up again, a small one is flattened
  tread(o) {
    const top = TOP[o.kind] || 1.5, h = this.hi(); if (h > top || h < top - .75 || o.rf > this.t) return; const [r, dx, dh] = this.from(o), c = Math.abs(Math.cos(dh)), s = Math.abs(Math.sin(dh)), side = o.post ? 0 : s; if (Math.abs(r) > (o.post ? o.l : o.l * c + o.w * s) + (this.moto ? .7 : 1.5) || Math.abs(dx) > o.w * (o.post ? 1 : c) + o.l * side + (this.moto ? .3 : .75)) return;
    const big = massOf(o) > 5 || this.moto && !this.small(o), was = this.vy; o.rf = this.t + .45; this.y += top - h; this.vy = clamp(-was * .45, big ? 3.4 : 4.2, 6.5); this.hop = 1; this.shake = Math.max(this.shake, .6); this.dipv -= 4; this.e.burst(this.x, this.y, .6, 20, 'spark', this.v * .4); this.on('land', was); this.on('scrape', o);
    if (big) { o.sq = .4; this.v += ((o.xc ? 12 : Math.max(0, o.v)) - this.v) * .1; if (!o.trod) this.points(200, 'נחיתה על הגג!'); } else { this.v *= .95; o.touch = this.t; if (o.xc) this.toRoad(o, r, dx, dh); this.wreck(o, (this.R() - .5) * 3, 1.6, 0); this.points(150, 'נחיתה על הגג!'); } o.trod = 1; this.offend();
  },
  // the car is a wreck in the road: they brake, swing round it, and who comes too fast runs into it
  meet(o, dt) {
    const [r, dx, dh] = this.from(o), c = Math.cos(dh), s = Math.sin(dh), F = -(r * c + dx * s), D = Math.abs(dx * c - r * s), q = o.xc, sp = q ? q.v : o.opp ? -o.v : o.v, P = this.moto ? 1.1 : 2, W = o.w + (this.moto ? .7 : 1.25), mine = this.v * c, set = v => { if (q) q.v = v; else o.v = o.opp ? -v : v; };
    if (this.hi() > (TOP[o.kind] || 1.5)) return; if (o.chase) { o.mood = Math.max(o.mood, 1); if (Math.abs(this.x - this.cen) > 1) o.side = this.x > this.cen ? -1 : 1; }
    if (F > 0 && F < 70 && D < W + .25 && sp > 0) {
      const g = F - o.l - P, lim = Math.sqrt(Math.max(0, g - 1.2) * 34) + Math.max(0, mine); if (sp > lim) { if (sp > 15 && g < 26 && !o.skr) { o.skr = 1; this.on('brake'); } if (sp > 9 && !q && this.R() < .6) this.e.burst(o.x + (this.R() < .5 ? -.8 : .8), .15, -r, 1, 'smoke', this.v * .3); set(Math.max(lim, sp - 25 * dt)); }
      if (!q && !o.chase && !o.post && g > 2) { const side = Math.sign(o.x) || 1, t = [1.8, 5.4].map(x => x * side).filter(x => Math.abs(x - this.x) > W + .2 && !this.ents.some(p => p !== o && MASS[p.kind] && !p.xc && Math.abs(p.x - x) < 1.8 && Math.abs(p.a - o.a) < p.l + o.l + 3))[0]; if (t != null) o.tx = t; }
    }
    if (Math.abs(F) > o.l + P || D > W || o.rf > this.t) return; if (o.hitD > this.t) { if (F > 0 && c > .7) { if (sp > mine) set(Math.max(0, mine)); if (!q) o.a -= (o.l + P - F) * .3; } return; } const now = q ? q.v : o.opp ? -o.v : o.v, cl = F > 0 ? now - mine : mine - now;
    if (cl < 7) { if (F > 0) { set(Math.max(0, Math.min(now, mine))); if (!q && !o.chase) o.a -= (o.opp ? -1 : 1) * Math.min(o.l + P - F, 3 * dt); } else if (cl > 0) this.v = Math.max(0, this.v - cl * .8); if (o.chase) { o.v *= 1 - 4 * dt; if (D < W) o.x += (Math.sign(dx) || 1) * 3 * dt; } return; }
    const M = massOf(o), k = M / (M + 1.6) * cl, d = F > 0 ? 1 : -1, sx = Math.sign(this.x - (this.x + dx)) || (this.R() < .5 ? -1 : 1); o.hitD = this.t + .7; this.v = clamp(this.v + d * c * k * .8, 0, 45); this.vx = clamp(this.vx + d * s * k + sx * 3, -14, 14); this.spinK = sx * Math.min(7, 2 + cl * .16); this.shake = Math.max(this.shake, .9); if (!this.y) { this.y = .05; this.vy = 1.5 + Math.min(3.5, cl * .09); this.hop = 1; }
    this.e.burst(this.x + dx * .5, .8, -r * .5, 30, 'spark', this.v * .4); for (let i = 0; i < 5; i++) this.bit(i & 1 ? 'chipY' : 'chipK', this.x, .8, -r * .4, (this.R() - .5) * 10, 3 + this.R() * 5, 2); if (M < 5) { if (q) this.toRoad(o, r, dx, dh); this.wreck(o, -sx * (2 + this.R() * 3), 2.5 + Math.min(4, cl * .08), -cl * .5 * c * d); } else { set(Math.max(0, now - cl * 1.6 / (M + 1.6) - 3)); this.on('crash', o); }
  },
  place(ex) { // a broken one is not drawn any more
    const V = this.e.ovr, C = this.gone, s = this.S - 48; if (V && (C.length || this.wasGone)) { this.wasGone = C.length; for (const [m, from] of V) { const A = m.geometry.attributes.iA; for (let i = from; i < m.geometry.instanceCount; i++) { const a = s + (((A.array[i * 4 + 2] - s) % L) + L) % L, k = C.some(b => Math.abs(b - a) < 1) ? 0 : 1; if (A.array[i * 4 + 3] !== k) { A.array[i * 4 + 3] = k; A.needsUpdate = true; } } } } return place.call(this, ex);
  }
});
}
