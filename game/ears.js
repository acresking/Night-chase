// Where the listener sits: what is near is loud, the driver's seat hears the engine through the floor and the street through glass, every place has its own air, every thing its own voice.
'use strict';
{
const drive = Sound.prototype.drive, loops = Sound.prototype.loops, hear0 = hear;
Object.assign(VOL, { geyser: 1.2, cheer: .62, fanfare: .75, firework: .5, fixup: 1.15, slam: .9, patch: .85, can: .6, fuel: .95, skidoil: .8, wood: .8, pops: .6, plast: .7, tin: .75, leaf: .7, office: .75, dish: .75, squash: .75, big: 1.15, aah: .85, eek: .32, hornC: .32, hornT: .45, train: .8, ship: .3, gull: .16, cricket: .07, owl: .14, dog: .12, organ: .14, dingdong: .2, clack: .5, wiper: .16, start: .7, tap: .4, tick: .5, late: .28, feat: .45 });
const MADE = { bin: 'plast', doll: 'plast', chair: 'plast', plant: 'leaf', cactus: 'squash', tree: 'leaf', ac: 'tin', dud: 'tin', wash: 'tin', pump: 'tin', table: 'dish', kiosk: 'dish', desk: 'office', fruit: 'squash', board: 'wood', bench: 'wood' };
const HEAVY = { bus: 1, truck: 1, fire: 1, tractor: 1, garb: 1, mixer: 1, tank: 1 }, OWN = new Set(['hurt', 'land', 'scrape', 'jump', 'nitro', 'super', 'turbo', 'repair', 'fixed', 'pad', 'fuel', 'clank', 'pop', 'brake', 'whip', 'oil', 'wiper', 'shift', 'thud', 'smash', 'crash', 'start']), UI = new Set(['fanfare', 'cheer', 'stage', 'feat', 'tap', 'tick', 'count', 'go', 'late', 'soon', 'charge', 'alarm', 'gate', 'block', 'pick', 'clock']);
const LAND_AIR = { beach: { surf: 1, gust: .3, open: 1, say: [['gull', 1]], gap: 2.2 }, mount: { gust: 1, open: 1 }, desert: { gust: .75, open: 1, say: [['cricket', 1]], gap: 2.6 } }; // what the air holds; say: who speaks up now and then, and how loud
const AIR = { boat: { surf: .6, gust: .35, open: .6, say: [['gull', 1], ['ship', 1], ['gull', .7]], gap: 2.6 }, mall: { crowd: 1, room: 1.3, say: [['dingdong', 1]], gap: 7 }, tower: { crowd: .25, room: 1, say: [['dingdong', .7]], gap: 8 }, office: { crowd: .3, room: .9 }, walk: { crowd: .8 }, stairs: { crowd: .15, say: [['cricket', 1], ['owl', 1]], gap: 2 }, park: { say: [['cricket', 1], ['owl', 1], ['cricket', .8], ['dog', 1]], gap: 1.6, open: .5 }, coaster: { crowd: .6, say: [['organ', 1]], gap: 3.8 }, roofs: { gust: .5, open: .5, say: [['hornC', .12]], gap: 3 }, metro: { room: 1.7, say: [['dingdong', .8]], gap: 9 }, metro0: { room: 1.7, say: [['dingdong', .8]], gap: 9 }, rail: { gust: .3, open: .4 }, city: { hum: 1, say: [['hornC', .13], ['dog', .8], ['hornC', .09], ['hornT', .07]], gap: 5 } };
Object.assign(Sound.prototype, {
  ears() { // three ways to the listener: the street, the body of the car, the screen
    if (this.wld) return; const c = this.c, G = v => { const g = c.createGain(); g.gain.value = v; return g; };
    this.wlp = this.filt('lowpass', 18000, .4); this.wld = G(1); this.wlp.connect(this.wld); this.wld.connect(this.m); for (const n of [this.sfx, this.rain.g, this.wind.g, this.hl.g, this.sp]) { n.disconnect(this.m); n.connect(this.wlp); }
    this.cab = G(1.5); this.cbl = this.filt('lowshelf', 190, .7); this.cbh = this.filt('highshelf', 3400, .7); this.cab.connect(this.cbl); this.cbl.connect(this.cbh); this.cbh.connect(this.m); const cr = G(.35); this.cab.connect(cr); cr.connect(this.rev); this.ui = G(1.5); this.ui.connect(this.m);
    this.eb = G(1); this.ebl = this.filt('lowshelf', 210, .7); this.ebm = this.filt('peaking', 128, 1.6); this.ebh = this.filt('lowpass', 16000, .3); this.eb.connect(this.ebl); this.ebl.connect(this.ebm); this.ebm.connect(this.ebh); this.ebh.connect(this.m); this.er = G(.16); this.eb.connect(this.er); this.er.connect(this.rev); this.eg.disconnect(); this.eg.connect(this.eb);
    const L = (t, f, q, to = this.wlp) => { const l = this.line(t, f, q); l.g.disconnect(); l.g.connect(to); return l; };
    this.surf = L('lowpass', 620, .4); this.gust = L('bandpass', 380, .8); this.hum = L('lowpass', 170, .6); this.roof = L('bandpass', 1150, .7, this.cab); this.trL = L('lowpass', 230, 1.2); this.trH = L('bandpass', 1500, .8); this.tp = this.pan(0); for (const l of [this.trL, this.trH]) { l.g.disconnect(); l.g.connect(this.tp); } this.tp.connect(this.wlp);
    this.inn = 0; this.said = 0; this.sayT = 2; this.wipT = 0; this.clT = 0; this.eekT = 0; this.air = {}; this.pass = [];
  },
  loops() {
    const had = this.L, E = loops.call(this); if (!had && E && this.wld) { E.g.disconnect(); E.g.connect(this.eb); const B = this.bank.b; // other cars: their own engine and tyres, by distance
      for (let i = 0; i < 4; i++) { const p = this.pan(0), f = this.filt('lowpass', 900, .5), e = this.c.createBufferSource(), g = this.c.createGain(), n = this.line('bandpass', 700, .7); e.buffer = B.eng[i & 1]; e.loop = true; g.gain.value = 0; e.connect(g); g.connect(f); f.connect(p); n.g.disconnect(); n.g.connect(p); p.connect(this.wlp); e.start(0, i * .13); this.pass.push({ p, f, e, g, n, o: null }); } } return E;
  },
  name(k, a) {
    if (k === 'smash') return a && MADE[a.key] || (a && a.paper ? 'office' : 'smash'); if (k === 'crash') return a && HEAVY[a.kind] || a && a.kind === 'train' ? 'big' : k; if (k === 'honk') return a && HEAVY[a.kind] ? 'hornT' : 'hornC'; if (k === 'thud') return a && a.ped ? 'aah' : k; if (k === 'pick') return a && a.key === 'fix' ? 'patch' : 'can';
    return { super: 'turbo', repair: 'fixup', oil: 'skidoil', horn: 'train', clock: 'tick', clank: 'tin', pop: 'pops' }[k] || k;
  },
  route(k, pan, a) { // the way a sound takes: far is quieter and duller
    if (!this.wld) return null; if (UI.has(k)) return this.ui; const c = this.c, G = this.G, d = G && a && a.a != null ? Math.abs(a.a - G.S) : 0, own = OWN.has(k) && d < 7, to = own && this.inn > .5 ? this.cab : this.sfx; if (!pan && d < 6) return to;
    let n = to; if (pan && c.createStereoPanner) { const p = this.pan(clamp(pan * (d ? Math.min(1, 9 / d + .25) : 1), -.9, .9)); p.connect(n); n = p; } if (d >= 6) { const f = this.filt('lowpass', clamp(16000 / (1 + d / 16), 900, 16000), .4), g = c.createGain(), R = k === 'horn' ? 70 : k === 'blast' ? 60 : 26; g.gain.value = 1 / (1 + (d / R) ** 2); f.connect(g); g.connect(n); n = f; } return n;
  },
  drive(t, v, b, cop, dead, x) { this.ears(); drive.call(this, t, v, b, cop, dead, x); if (!x) this.still(t); },
  still(t) { const z = p => p.setTargetAtTime(0, t, .15); for (const l of [this.surf, this.gust, this.hum, this.roof, this.trL, this.trH]) z(l.g.gain); for (const q of this.pass) { z(q.g.gain); z(q.n.g.gain); } if (this.cg) z(this.cg.gain); },
  say(k, t, v, pan) { if (!this.bank.b[k]) return; const p = this.pan(pan), n = this.rnd(); p.connect(this.sfx); this.shot(k, t, VOL[k] * v, 1, p); return n; },
  world(G, t) { // everything that depends on where the car is and from where it is seen
    const set = (p, a, k = .1) => p.setTargetAtTime(a, t, k), dt = clamp(t - (this.wt ?? t), 0, .2), film = G.script || G.film; this.wt = t; this.G = film ? null : G; const inn = !film && G.seat && G.seat.visible && !G.moto ? 1 : 0, crack = clamp(1 - G.hp / 60, 0, 1), was = this.inn; this.inn = inn; const on = !G.dead;
    // the seat: engine and road through the body, the street through the glass
    set(this.wlp.frequency, inn ? 1500 + crack * 3500 : 18000, .08); set(this.wld.gain, inn ? .6 + crack * .16 : 1, .08); set(this.eb.gain, inn ? 2.15 : .9, .08); set(this.ebl.gain, inn ? 5 : 0, .08); set(this.ebm.gain, inn ? 5 : 0, .08); set(this.ebh.frequency, inn ? 3600 : 16000, .08); set(this.er.gain, inn ? .03 : .16, .08); set(this.cbl.gain, inn ? 4 : 0, .08); set(this.cbh.gain, inn ? -5 : 0, .08);
    // the place, changing slowly
    const z = G.zn, q = z ? G.S - z.a : -1e9, W = clamp(G.landK || 0, 0, 1), lk = G.landZ && LAND_AIR[G.landZ.k], here = z && q > -14 && q < z.len + 10 && AIR[z.k] || AIR.city, T = W > .5 && lk ? lk : here, A = this.air, k = 1 - Math.exp(-dt * 1.8); for (const n of ['surf', 'gust', 'open', 'crowd', 'room', 'hum']) A[n] = lerp(A[n] || 0, T[n] || 0, k);
    const dry = !!G.e.dry, sw = .55 + .45 * Math.sin(t * .8) * Math.sin(t * .31 + 1), gu = .55 + .45 * Math.sin(t * .53 + Math.sin(t * .23) * 2); set(this.surf.g.gain, A.surf * (.05 + .11 * sw), .3); set(this.surf.f.frequency, 380 + 620 * sw, .3); set(this.gust.g.gain, A.gust * (.1 + .2 * gu), .3); set(this.gust.f.frequency, 260 + 340 * gu, .3); set(this.hum.g.gain, A.hum * .05, .3);
    set(this.rain.g.gain, (dry ? .001 : .024) * (1 - W), .15); set(this.roof.g.gain, inn && !dry ? .028 * (1 - W) : 0, .15); set(this.rg.gain, Math.max(dry ? 1.05 : .5 - A.open * .32, A.room) * (inn ? .5 : 1), .12);
    if (!this.cg && this.bank.b.crowd) { const s = this.c.createBufferSource(); s.buffer = this.bank.b.crowd[0]; s.loop = true; this.cg = this.c.createGain(); this.cg.gain.value = 0; s.connect(this.cg); this.cg.connect(this.wlp); s.start(); } if (this.cg) set(this.cg.gain, A.crowd * .17, .2);
    // tyres sing differently on every ground
    const deck = G.onT, gr = G.y > .1 ? 0 : W > .5 && lk ? (G.landZ.k === 'mount' ? .55 : .35) : z && q > 0 && q < z.len ? ({ park: .8, rail: .5, metro: .3, rail0: .5, boat: .3, stairs: .3, walk: .2 }[z.k] || 0) : 0; set(this.tyre.g.gain, G.y > .1 || !on ? 0 : G.v * (.0011 + gr * .0012) * (inn ? 1.5 : 1), .06); set(this.tyre.f.frequency, (420 + G.v * 7) * (dry ? 1.35 : 1) * (1 - gr * .35), .12);
    if (film) return;
    if (on && z && /^(rail|metro)/.test(z.k) && q > 0 && q < z.len && G.y < .1 && !deck && G.v > 6) { if ((this.clT -= G.v * dt) < 0) { this.clT = 17; this.shot('clack', t, VOL.clack * .7, 1, inn ? this.cab : this.sfx); } }
    // the nearest engines around
    const N = []; let tr = null, td = 1e9; for (const o of G.ents) { if (o.kind === 'train') { if (!o.tv) continue; const d = Math.max(0, Math.abs(o.a - G.S) - o.l); if (d < td) { td = d; tr = o; } } else if (MASS[o.kind] && !o.wreck && !(o.xc && !G.zn)) { const d = Math.abs(o.a - G.S); if (d < 60) N.push([d + Math.abs(o.x - G.x) * .6, o]); } } N.sort((a, b) => a[0] - b[0]);
    const near = N.slice(0, this.pass.length); for (const p of this.pass) if (!near.some(n => n[1] === p.o)) p.o = null; for (const n of near) if (!this.pass.some(p => p.o === n[1])) this.pass.find(p => !p.o).o = n[1];
    for (const p of this.pass) { const o = p.o; if (!o) { set(p.g.gain, 0, .06); set(p.n.g.gain, 0, .06); continue; } const d = near.find(n => n[1] === o)[0], g = 1 / (1 + (d / 7) ** 2), big = MASS[o.kind] > 3, rv = Math.abs((o.v || 0) - G.v), dop = clamp((o.a > G.S ? 1 : -1) * (G.v - (o.v || 0)) / 340, -.25, .3); set(p.g.gain, g * (big ? .34 : .17), .05); set(p.n.g.gain, g * clamp(rv / 60, 0, 1.4) * (big ? .3 : .19), .05); set(p.f.frequency, big ? 620 : 1300, .05); set(p.n.f.frequency, (big ? 420 : 760) * (1 + dop), .05); set(p.e.playbackRate, (big ? .55 : .95) * (1 + Math.abs(o.v || 0) / 90) * (1 + dop), .06); if (p.p.pan) set(p.p.pan, clamp((o.x - G.x) / 5, -.85, .85), .06); }
    const tg = tr ? 1 / (1 + (td / 26) ** 2) : 0; set(this.trL.g.gain, tg * .5, .08); set(this.trH.g.gain, tg * tg * .16, .08); if (tr && this.tp.pan) set(this.tp.pan, clamp((tr.x - G.x) / 6, -.8, .8), .1); if (tr && td < 60 && (this.trT = (this.trT || 0) - Math.abs(tr.tv - G.v) * dt) < 0) { this.trT = 24; this.say('clack', t, tg, clamp((tr.x - G.x) / 6, -.8, .8)); }
    // voices of the place; wipers
    if ((this.sayT -= dt) < 0) { this.sayT = (T.gap || 6) * (.6 + this.rnd() * .9); if (T.say && on) { const s = T.say[this.said++ % T.say.length]; this.say(s[0], t + .02, s[1], this.rnd() * 1.6 - .8); } }
    if (inn && on && G.cab && G.cab.wet > .3) { const p = G.t % 2.4; for (const at of [0, .475]) if (this.wipP != null && (this.wipP < at && p >= at || at === 0 && p < this.wipP)) this.shot('wiper', t, VOL.wiper, at ? 1.08 : 1, this.cab); this.wipP = p; }
  }
});
const play = Sound.prototype.play; Sound.prototype.play = function (k, t, pan, a) {
  this.ears(); const now = t ?? this.c.currentTime; if (k === 'eek') { if (now < this.eekT) return; this.eekT = now + .9; if (!this.bank.b.eek) return; } if (k === 'thud' && a && a.ped) this.shot('thud', now, VOL.thud, 1, this.inn > .5 ? this.cab : this.sfx);
  if (k === 'fixed') this.shot('slam', now, VOL.slam, 1, this.inn > .5 ? this.cab : this.sfx); play.call(this, k, k === 'fixed' ? now + .12 : now, pan, a);
};
Sound.prototype.dipK0 = { repair: .45, fuel: .3, feat: .35, stage: .3 };
hear = function (snd, G, t) { snd.ears(); if (!snd.dipK.repair) Object.assign(snd.dipK, snd.dipK0); hear0(snd, G, t); snd.world(G, t); };
}
