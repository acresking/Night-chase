// Every drive is written down as what the driver did, a few bytes a step, and can be driven again exactly as it was.
// The same rules also run without a picture: that is how the bots drive, each one a real car on the same track.
'use strict';
const TRK = 10, WID = 8; // a place on the track is kept every so many steps: S, x, y, v, da, how far, flags, bend of the car
class Rec {
  constructor(o) { Object.assign(this, { seed: 1, car: 0, hex: PAINTS[0][1], name: '', lane: 0, race: 0, rules: [1, 1, 0], seen: [], lite: 0 }, o); this.n = 0; this.a = new Int16Array(4096); this.f = new Uint8Array(4096); this.ev = []; this.tc = []; this.tr = []; this.mk = []; this.fin = 0; this.done = false; this.last = {}; }
  // the fingers are rounded before the car hears of them, so what is kept is all there is
  put(inp) { if (this.n >= this.a.length) { const g = (T, o) => { const q = new T(o.length * 2); q.set(o); return q; }; this.a = g(Int16Array, this.a); this.f = g(Uint8Array, this.f); } const al = inp.aim != null; this.a[this.n] = Math.round(clamp(al ? inp.aim : inp.steer || 0, -7, 7) * 100); this.f[this.n] = (inp.nitro ? 1 : 0) | (inp.drift ? 2 : 0) | (al ? 4 : 0) | (inp.man ? 8 | (inp.gas ? 16 : 0) | (inp.brk ? 32 : 0) : 0); return this.at(this.n); }
  at(i) { const f = this.f[i], a = this.a[i] / 100; const o = { aim: f & 4 ? a : null, steer: f & 4 ? 0 : a, nitro: !!(f & 1), drift: !!(f & 2) }; if (f & 8) { o.man = 1; o.gas = !!(f & 16); o.brk = !!(f & 32); } return o; }
  // what happens to the car from outside, between two steps
  note(G, k, v = 0) { if (k === 'r') { v = Math.round(v * 2) / 2; if ((this.last.r || 0) === v) return; } if (k === 'g' && (this.last.g || 0) === v) return; this.last[k] = v; if (!this.done) this.ev.push([this.n, k, v]); act(G, k, v); }
  mark(k, w) { if (!this.done && w) this.mk.push([this.n, k, w]); }
  track(G) { this.tr.push(G.S, G.x, G.y, G.v, pose(G), G.S - G.s0 + (G.loop || 0), hid(G) | (G.dead > .6 ? 4 : 0) | (G.fr ? 8 : 0), G.fr ? G.fr.h : 0); }
  // the best five seconds: many different things close together
  best() {
    if (this.top) return this.top; const M = this.mk, W = 300; let b = null; for (let i = 0; i < M.length; i++) { const seen = {}; let s = 0, m = M[i], j = i; for (; j < M.length && M[j][0] - M[i][0] < W; j++) { const [, k, w] = M[j], n = seen[k] = (seen[k] || 0) + 1; s += w * .62 ** (n - 1); if (w > m[2]) m = M[j]; } if (!b || s > b.w) b = { w: s, k: m[1], p: m[0], a: M[i][0], b: M[j - 1][0] }; }
    if (!b) return this.top = { w: 0, k: '', p: Math.max(0, this.n - 150), a: Math.max(0, this.n - 260), b: this.n }; b.b = Math.max(b.b, b.p); b.a = Math.max(0, Math.min(b.a, b.p) - 80); b.b = Math.min(this.n, b.b + 95, b.a + 520); { const l = M.find(m => m[1] === 'loop' && m[0] >= b.a && m[0] <= b.b); if (l) { b.k = 'loop'; b.p = Math.max(0, l[0] - 85); b.a = Math.max(0, l[0] - 260); b.b = Math.min(this.n, l[0] + 70); return this.top = b; } } /* the whole ring, from the way in, slowly over the top */ if (b.p > b.b - 60) b.a = Math.max(b.a, b.p - 330), b.b = Math.min(this.n, b.p + 95); return this.top = b;
  }
  // where this car was at a step
  where(i, o = {}) {
    const T = this.tr, m = T.length / WID - 1; if (m < 0) return null; const q = clamp(i / TRK - 1, 0, m), k = Math.min(q | 0, Math.max(0, m - 1)), t = m ? q - k : 0, g = (j, c) => T[clamp(k + j, 0, m) * WID + c], jump = Math.abs(g(1, 0) - g(0, 0)) > 45, L = c => jump ? g(t > .5 ? 1 : 0, c) : lerp(g(0, c), g(1, c), t);
    const C = c => { const a = g(-1, c), b = g(0, c), d = g(1, c), e = g(2, c); return jump ? L(c) : b + .5 * t * (d - a + t * (2 * a - 5 * b + 4 * d - e + t * (3 * (b - d) + e - a))); }; o.S = o.a = C(0); o.x = o.X = C(1); o.y = o.Y = Math.max(0, L(2)); o.v = L(3); o.da = o.D = Math.abs(g(1, 4) - g(0, 4)) > 3 ? g(t > .5 ? 1 : 0, 4) : L(4); o.p = L(5); const f = g(t > .5 ? 1 : 0, 6); o.loop = f & 3; o.out = f & 4 ? 1 : 0; return o;
  }
  // over the air: short lines of plain text
  pack() {
    const b = []; let p = 0, f = -1; for (let i = 0; i < this.n; i++) { const d = this.a[i] - p; if (this.f[i] === f && d > -120 && d < 120) b.push(d + 121); else b.push(0, this.f[i], this.a[i] >> 8 & 255, this.a[i] & 255); p = this.a[i]; f = this.f[i]; }
    const t = []; const T = this.tr, w = v => { v = Math.round(clamp(v, -32768, 32767)); t.push(v >> 8 & 255, v & 255); }; for (let i = 0; i < T.length; i += WID) { const s = Math.round(T[i] * 100); t.push(s >> 16 & 255, s >> 8 & 255, s & 255); w(T[i + 1] * 500); w(T[i + 2] * 200); w(T[i + 3] * 100); w(T[i + 4] * 5000); const p = Math.round((T[i + 5] + 100) * 100); t.push(p >> 16 & 255, p >> 8 & 255, p & 255, T[i + 6]); w(T[i + 7] * 5000); }
    return JSON.stringify({ q: 2, seed: this.seed, car: this.car, lane: this.lane, lite: this.lite, n: this.n, fin: this.fin, ev: this.ev, tc: this.tc, top: this.best(), a: b64(b), t: b64(t) });
  }
  static open(s, o, max = 36000) { // from another phone: every figure is checked
    try {
      const j = JSON.parse(s), N = v => { v = +v; if (!isFinite(v)) throw 0; return v; }, n = N(j.n) | 0; if (j.q !== 2 || n < 1 || n > max) return null; const r = new Rec({ seed: N(j.seed) & 0xffff, car: clamp(N(j.car) | 0, 0, CARS.length - 1), lane: clamp(N(j.lane), -6, 6), lite: j.lite ? 1 : 0, race: 1, far: 1, ...o }), b = un64(j.a); let p = 0, f = 0, k = 0;
      r.a = new Int16Array(n); r.f = new Uint8Array(n); for (let i = 0; i < n; i++) { const c = b[k++]; if (c === undefined) return null; if (c) p += c - 121; else { f = b[k++] & 63; p = (b[k] << 8 | b[k + 1]) << 16 >> 16; k += 2; } r.a[i] = clamp(p, -700, 700); r.f[i] = f; } r.n = n;
      const t = un64(j.t), w = i => (t[i] << 8 | t[i + 1]) << 16 >> 16; for (let i = 0; i + 17 <= t.length; i += 17) r.tr.push((t[i] << 16 | t[i + 1] << 8 | t[i + 2]) / 100, w(i + 3) / 500, w(i + 5) / 200, w(i + 7) / 100, w(i + 9) / 5000, (t[i + 11] << 16 | t[i + 12] << 8 | t[i + 13]) / 100 - 100, t[i + 14] & 15, w(i + 15) / 5000);
      r.ev = j.ev.slice(0, 4000).filter(e => 'rvcgkj'.includes(e[1])).map(e => [N(e[0]) | 0, e[1], N(e[2])]); r.tc = j.tc.slice(0, 4000).map(e => [N(e[0]) | 0, clamp(N(e[1]), -14, 14), clamp(N(e[2]), -40, 40), clamp(N(e[3]), 0, 200)]); r.fin = N(j.fin); const T = j.top; r.top = { w: clamp(N(T.w), 0, 99), k: String(T.k).slice(0, 12), p: clamp(N(T.p) | 0, 0, n), a: clamp(N(T.a) | 0, 0, n), b: clamp(N(T.b) | 0, 0, n) }; r.done = true; return r;
    } catch { return null; }
  }
}
const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 4096) s += String.fromCharCode(...a.slice(i, i + 4096)); return btoa(s); }, un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const act = (G, k, v) => { if (k === 'r') G.rush = v; else if (k === 'v') G.revive(); else if (k === 'c') G.celebrate(v); else if (k === 'g') G.god = !!v; else if (k === 'j') { if (G.zn && G.zn.c && !G.zn.did && G.zn.cut) G.zn.pick = v; } else if (k === 'k') { const o = G.ents[v | 0]; if (o && !o.wreck) G.wreck(o, (Math.sin(v * 7 + G.S) > 0 ? 1 : -1) * 6, 6, 9); } };
// the length of the race, how full the street is, and whether there are shortcuts
let RACE = 4000; const LENS = [2000, 4000, 8000], FULL = [2.4, 0, .55], RULES = v => { const a = Array.isArray(v) ? v : []; return [0, 1, 2].includes(a[0]) && [0, 1, 2].includes(a[1]) ? [a[0], a[1], a[2] ? 1 : 0] : [1, 1, 1]; }, hid = G => G.loop ? 1 : G.side ? G.side < 0 ? 2 : 3 : 0; const LANE = [1.8, -1.8, 5.2, -5.2];
// the start of a drive, the same for the first time and for every time after
function begin(G, r) { G.seen = [...r.seen]; G.lastP0 = G.firstP = null; G.noFork = !!r.race; G.dn = r.race ? FULL[r.rules[1]] : 0; G.cuts = r.race ? r.rules[2] : 0; G.moto = isMoto(r.car) ? 1 : 0; G.reset(r.seed); G.god = false; G.rush = 0; if (r.race) { G.x = G.tx = G.camx = r.lane; G.finish(LENS[r.rules[0]], G.S); } else G.s0 = G.S; G.u = G.x * 6.2 / G.hw; }
// one step of a live drive
function drive(G, r, inp) { if (r.done) { G.step(inp); return; } clash(G, r); G.rec = r; G.step(r.put(inp)); G.rec = null; r.n++; if (r.race && r.n % TRK === 0) r.track(G); }
// a rival drives through the traffic of this street: the traffic flies
function clash(G, r) { for (const id in G.friends) { const f = G.friends[id], a = f.a; if (a == null || f.out || f.gone || (f.loop | 0) !== hid(G) || f.v < 12 || Math.abs(a - G.S) > 170 || G.fr) continue; for (let i = 0; i < G.ents.length; i++) { const o = G.ents[i]; if (MASS[o.kind] && !o.wreck && !o.xc && !o.post && !o.chase && Math.abs(o.a - a) < o.l + 1.6 && Math.abs(o.x - f.X) < o.w + .75 && (f.Y || 0) < 1.4) { r.note(G, 'k', i); return; } } } }
{
const { touchPal, reset, placePal } = Sim.prototype;
Object.assign(Sim.prototype, {
  reset(s) { this.nxT = 0; this.rec = null; this.lift = 0; this.x = 1.8; const r = reset.call(this, s); this.u = 1.8; return r; },
  touchPal() { // a bump between two cars is kept as its outcome: in the replay the other car need not be there
    const T = this.tape; if (T) { const q = T.hits && T.hits.get(T.i); if (q) { const s = Math.sign(this.x - q[1]) || 1; this.x = q[1]; this.vx = q[2]; this.v = q[3]; this.e.burst(this.x + s, .6, 0, 4, 'spark', this.v * .4); this.shake = Math.max(this.shake, .3); if (!(this.palT > this.t)) { this.palT = this.t + .5; this.on('scrape', { x: this.x + s }); } } return; }
    const a = this.x, b = this.vx, c = this.v; touchPal.call(this); if (this.rec && (a !== this.x || b !== this.vx || c !== this.v)) this.rec.tc.push([this.rec.n, this.x, this.vx, this.v]);
  },
  placePal(S, fd) { // cars that move with the steps need no guessing
    const all = this.friends, net = {}; let own = false; for (const id in all) if (all[id].sim) own = true; else net[id] = all[id]; if (!own) return placePal.call(this, S, fd); const ex = Math.max(0, S - this.S) / Math.max(1, this.v); for (const id in this.pals || {}) if (!all[id]) this.pals[id].visible = false;
    for (const id in all) { const f = all[id]; if (!f.sim || f.a == null) continue; const m = this.palOf(id, f.hex, f.car), a = f.a + f.v * ex; m.visible = !f.out && !f.gone && !this.loop && (f.loop | 0) === hid(this) && a - S < 330 && a - S > -45; m.position.set(f.X, (f.Y || 0) + this.ground(f.a, f.X), S - a); m.rotation.set(0, -(f.D || 0), (f.D || 0) * .09); }
  }
});
}
// a drive that is watched again
class Tape {
  constructor(G, rec, all) { this.G = G; this.rec = rec; this.all = all; this.i = 0; this.e = 0; this.hits = new Map(rec.tc.map(q => [q[0], q])); G.tape = null; begin(G, rec); G.tape = this; G.friends = {}; this.pals(); }
  pals() { for (const id in this.all) { const r = this.all[id]; if (r === this.rec || !r.tr.length) continue; const f = this.G.friends[id] || (this.G.friends[id] = { sim: 1, hex: r.hex, car: r.car, n: r.name }); r.where(this.i, f); f.gone = this.i > r.n + 240 ? 1 : 0; } }
  get end() { return this.i >= this.rec.n; }
  step() {
    const r = this.rec, G = this.G; if (this.end) return false; while (this.e < r.ev.length && r.ev[this.e][0] <= this.i) { const [, k, v] = r.ev[this.e++]; act(G, k, v); } G.step(r.at(this.i)); this.i++;
    if (r.far && this.i % TRK === 0 && !G.fr && !hid(G)) { const T = r.tr, k = (this.i / TRK - 1) * WID; if (k + 7 < T.length && !(T[k + 6] & 11) && Math.abs(T[k] - G.S) < 25) { if (Math.abs(T[k] - G.S) > .8) { G.S = T[k]; G.v = T[k + 3]; } if (Math.abs(T[k + 1] - G.x) > .4) { G.x = T[k + 1]; G.vx = 0; } } } // another phone may count a hair differently
    this.pals(); return true;
  }
  off() { this.G.tape = null; }
}
// ---- the rules without a picture
const FAKE = (() => { const v = () => ({ x: 0, y: 0, z: 0, set() { return this; }, copy() { return this; }, setScalar() { return this; } }), m = { visible: true, position: v(), rotation: v(), scale: v(), w: null, wall: {}, geometry: null, add() { }, remove() { } }; return m; })();
function shade(G) { // a second car on its own copy of the street; it shares only what never changes
  const q = Object.create(G), nil = () => { }, V = () => ({ value: { x: 0, y: 0, z: 0, set: nil, copy: nil } }); for (const k of Object.keys(G)) { const v = G[k]; if (Array.isArray(v)) q[k] = []; else if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype && !['geo', 'pool', 'zg', 'part'].includes(k)) q[k] = { ...v }; }
  q.e = { lite: G.e.lite, parts: [{}], fires: [], pi: 0, base: 0, u: new Proxy({}, { get: V }), rainU: { uO: V(), uV: V() }, noMirror: [], pR: () => .5 }; for (const k of ['burst', 'puff', 'burn', 'blast', 'tyreSmoke', 'skid', 'noSkids', 'spinSkids', 'stepParts', 'stepFire']) q.e[k] = nil;
  q.cars = G.cars; q.on = nil; q.get = () => FAKE; q.free = q.freeBit = nil; q.hero = q.fount = q.heli = q.beam = q.rotor = FAKE; q.shock = null; q.glass = [FAKE, FAKE]; q.dent = { list: [], add: nil, apply: nil }; q.part = {}; for (const k in G.part) q.part[k] = { m: FAKE, at: G.part[k].at, on: true, loose: 0 }; q.zg = {}; for (const k in G.zg) q.zg[k] = FAKE; q.friends = {}; q.pals = {}; q.tape = q.rec = null; q.script = q.film = 0; return q;
}
const BOTL = [{ base: -10, var: 3, nit: .25, dri: 0 }, { base: -4.5, var: 3, nit: .6, dri: .5 }, { base: 1.5, var: 3, nit: 1, dri: 1 }];
class Rival {
  constructor(G, o, lvl) { this.lvl = lvl; this.L = BOTL[lvl]; this.G = shade(G); this.R = rngOf(o.seed * 31 + o.id * 977); this.id = o.id; this.rec = new Rec({ ...o, race: 1, lane: LANE[o.id], lite: G.e.lite ? 1 : 0 }); begin(this.G, this.rec); this.skill = this.L.base + (this.R() - .5) * 2 * this.L.var; this.aim = this.G.x; this.nT = 2 + this.R() * 4; this.on = 0; this.t = 0; this.f = { sim: 1, id: o.id, n: o.name, hex: o.hex, car: o.car, c: o.c, fin: 0, end: 0, gone: 0 }; this.show(); }
  get prog() { const G = this.G; return G.S - G.s0 + (G.loop || 0); }
  show() { const G = this.G, f = this.f; f.S = f.a = G.S; f.x = f.X = G.x; f.y = f.Y = G.y; f.v = G.v; f.da = f.D = pose(G); f.p = this.prog; f.loop = hid(G); f.out = G.dead > .6 ? 1 : 0; }
  step(lead) { // lead: how far the player has come
    const G = this.G, r = this.rec, R = this.R, L = this.L, f = this.f; this.t += STEP; if (this.off) return; if (G.dead > 1.5) r.note(G, 'v'); if (!f.fin) r.note(G, 'r', this.skill + clamp((lead - f.p) * .035, -7, 9));
    if ((r.n + this.id) % 3 === 0) { const a = G.pilot(); this.aim = G.dead ? 0 : a; const z = G.zn; if (z && z.cut && !z.did && z.c - G.S < 170 && z.c > G.S) { z.go ??= R() < [.3, .6, .9][this.lvl] ? R() < .8 ? 1 : -1 : 0; if (z.k === 'round') z.pick = z.go; else if (z.c - G.S < 100) this.aim = z.go ? z.go * 4.6 : clamp(this.aim, -2.3, 2.3); } } if ((this.nT -= STEP) < 0) { if (this.on) { this.on = 0; this.nT = 3 + R() * 7 / L.nit; } else if (G.nitro > 30 && G.inTurn < .2 && !(G.way && G.S > G.way.a - 90)) { this.on = 1; this.nT = .7 + R() * 1.5 * L.nit; } else this.nT = .5; }
    if (!this.dr && L.dri && (G.moto ? G.inTurn < .02 && R() < .004 * L.dri : G.inTurn > .35 && R() < .02 * L.dri)) this.dr = 1.1 + R(); if (this.dr) this.dr = Math.max(0, this.dr - STEP); drive(G, r, { aim: this.aim, steer: 0, nitro: !!this.on && !f.fin, drift: this.dr > 0 && (G.moto ? !G.y : G.inTurn > .1) });
    if (!f.fin && this.prog >= RACE) { f.fin = r.fin = r.n * STEP; f.end = 1; r.note(G, 'c', LANE[this.id]); r.note(G, 'g', 1); this.on = 0; } if (f.fin && G.over > 9) { this.off = 1; r.done = true; } this.show();
  }
}
