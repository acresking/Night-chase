// Everything up there and everybody behind: signs and gantries stop a flying car, roofs carry it, and traffic sees a wreck on the road.
'use strict';
{
const { reset, hitCourse, hitGate, put, step, place, deck, leap } = Sim.prototype;
const ROOF_Y = 4.42, HL = 13, CAR = 1.2, NOSE = 2.1; // the roof of the garage and half its length; the height and half the length of the car
const TOP = { sedan: 1.45, sport: 1.25, taxi: 1.5, hatch: 1.5, suv: 1.8, wagon: 1.5, pickup: 1.6, cop: 1.6, van: 2.15, amb: 2.6, ice: 2.4, tow: 2.3, limo: 1.45, tractor: 2.7, moto: 1.3, bus: 3.35, truck: 3.2, fire: 3.2, garb: 3.2, mixer: 3.2, tank: 3.25 };
Object.assign(Sim.prototype, {
  reset(s) { this.clr = null; this.bonkT = 0; this.gRoof = null; this.spinK = 0; return reset.call(this, s); },
  hi() { return this.base + this.y - this.ground(this.S, this.x); }, // over the street
  aloft(o) { const t = TOP[o.kind] || 1.5; return this.hi() > (t > 2.4 ? t - .7 : 1.15); }, // high enough to miss it
  leap(n) { if (this.clr) this.clr = this.clr.map(a => a + n); return leap.call(this, n); },
  // where a geyser waits, the gantries further on are taken down for the flight
  put(k, x, a, o) { if (k === 'lid') this.clr = [a, a + 290]; return put.call(this, k, x, a, o); },
  // what hangs over the street between two places: [a, lowest, highest, half width, middle, object]
  above(a0, a1) {
    const l = [], z = [this.zn, this.nz], C = this.clr, city = a => !(C && a > C[0] && a < C[1]) && !z.some(q => q && MODE[q.k] !== 1 && a > q.a - 1 && a < q.a + q.len + 1);
    if (!this.fr) for (let n = Math.ceil((a0 - 40) / 48); n * 48 + 40 <= a1; n++) { const a = n * 48 + 40; if (!city(a)) continue; if (n & 1) { const x = ((n - 1) / 2) & 1 ? -4 : 4; l.push(Math.abs(this.x - x) < 3.3 ? [a, 7.15, 9.65, 3.3, x] : [a, 8.24, 8.36, 99, 0]); } else l.push([a, 6.15, 7.8, 99, 0]); }
    for (const o of this.ents) { if (o.key === 'sgcross' || o.key === 'sground') l.push([o.a, 5.4, 8.4, 99, 0, o]); else if (o === this.arch) l.push([o.a, 8.2, 11.9, 99, 0]); else if (o.key === 'gate') l.push([o.a - HL - 6, 8.9, 13.5, 3.2, o.sd * 7.1], [o.a - HL, 4, 6.35, 4.8, o.sd * 6.75]); } return l.filter(q => q[0] >= a0 && q[0] <= a1);
  },
  bonk(q) {
    const [a, lo, hi, , , o] = q, h = this.hi(), e = this.e, R = this.R, under = h + CAR - lo, over = hi - h, first = this.t > this.bonkT, m = this.moto ? 1.1 : NOSE; if (this.dead) { this.S = Math.min(this.S, a - m - .05); this.v = 0; return; } this.bonkT = this.t + .5;
    if (under < .35 || over < .35) { if (under < over) { this.y = Math.max(.05, this.y - under); this.vy = Math.min(this.vy, -1.5); } else { this.y += over; this.vy = Math.max(this.vy, 1.5); } if (first) { this.v *= .94; this.shake = Math.max(this.shake, .5); this.on('scrape', { x: this.x }); this.hurt(4, 'F', 0); } e.burst(this.x, under < over ? this.y + CAR : this.y, -1.5, 14, 'spark', this.v * .4); return; } // it brushes the edge
    this.S = Math.min(this.S, a - m - .05); this.v = Math.min(this.v * .15, 8); this.kick = 0; this.vy = Math.min(this.vy, 0); if (!first) return; if (o) o.hitT = 1.2;
    this.vy = Math.min(this.vy, -2.5); this.pitch = -.3; this.vx += (R() - .5) * 6; this.shake = Math.max(this.shake, 1.1); this.flash = Math.max(this.flash, .1); e.burst(this.x, this.y + .7, -m, 40, 'spark', 6); for (let i = 0; i < 8; i++) this.bit(i % 3 ? 'chipW' : 'chipK', this.x + (R() - .5) * 2.4, this.y + .4 + R(), -m, (R() - .5) * 9, 2 + R() * 5, -4 - R() * 8); this.on('crash', { x: this.x }); this.on('clank'); this.on('note', { why: 'התנגשת בשלט!' }); this.hurt(14, 'F', 0);
  },
  step(inp) {
    const S0 = this.S, r = step.call(this, inp); if (this.script || this.fall || this.loop) return r;
    if (this.S > S0 && this.S - S0 < 9 && this.hi() > 2.6) { const m = this.moto ? 1.1 : NOSE; for (const q of this.above(S0 + m - .06, this.S + m)) { const h = this.hi(); if (h + CAR > q[1] && h < q[2] && Math.abs(this.x - q[4]) < q[3]) this.bonk(q); } } return r;
  },
  // the garage has a roof to come down on and to drive along
  deck(b) {
    const k = deck.call(this, b); if (k !== b || this.fall) return k; const h = this.base + this.y - b, o = this.gRoof; this.gRoof = null; if (h > ROOF_Y - .8) for (const g of this.ents) if (g.key === 'gate' && Math.abs(g.a - this.S) < HL + .6 && this.x * g.sd > 2 && this.x * g.sd < 10.9) {
      if (h > ROOF_Y + .02 && !o) return b; /* still over it */ this.gRoof = g; if (!o) { const v = Math.min(this.vy, 0); this.vy = 0; this.y = 0; this.base = b + ROOF_Y; this.landT = .35; this.land(v); this.on('land', v); this.hop = 1; if (!g.roofed) { g.roofed = 1; this.points(250, 'על גג המוסך!'); this.did('jump'); } } return b + ROOF_Y;
    } return b;
  },
  hitGate(o, dt) { if (!o.in && this.hi() > 2 && Math.abs(o.a - this.S) < HL + 4) return; return hitGate.call(this, o, dt); }, // over it, not through it
  hitCourse(o, r, dx) {
    const dt = STEP * this.slow; if (o.hitT > 0) { o.hitT -= dt; o.rx = -Math.sin(o.hitT * 17) * o.hitT * .035; }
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
  place(ex) {
    const V = this.e.ovr, C = this.clr; if (V && V.length) for (const [m, from] of V) { const A = m.geometry.attributes.iA; for (let i = from; i < m.geometry.instanceCount; i++) { let k = 1; if (C) { const s = this.S - 48, a = s + (((A.array[i * 4 + 2] - s) % L) + L) % L; if (a > C[0] && a < C[1]) k = 0; } if (A.array[i * 4 + 3] !== k) { A.array[i * 4 + 3] = k; A.needsUpdate = true; } } } return place.call(this, ex);
  }
});
}
