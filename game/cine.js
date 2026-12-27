// The replay screen: drives a kept round again, from any car in it, forwards at any pace, and jumps to the best moment.
'use strict';
{
const E = Engine.prototype; for (const k of ['burst', 'puff', 'skid', 'stepParts', 'stepFire', 'blast', 'burn', 'tyreSmoke']) { const f = E[k]; if (f) E[k] = function (...a) { return this.mute ? undefined : f.apply(this, a); }; } // while it skips ahead nobody sees the sparks
}
const TOPS = { boom: 'פיצוץ!', geyser: 'גייזר!', loop: 'לופ מושלם!', train: 'על גג הרכבת!', kill: 'המשטרה הופלה!', bike: 'אופנוע המשטרה הופל!', glass: 'דרך הזכוכית!', jump: 'קפיצה!', turn: 'פנייה נקייה!', near: 'על המילימטר!', opp: 'מול התנועה!', super: 'סופר ניטרו!', drift: 'דריפט!', wheel: 'ווילי!', flip: 'סלטה!', flip2: 'סלטה כפולה!', win: 'ניצחון!', dead: 'ריסוק!', ped: 'אופס!' };
const WORTH = { boom: 6, geyser: 7, loop: 9, train: 4, kill: 4, bike: 2, glass: 3.5, jump: 2, turn: 1.4, near: .8, opp: 1.6, super: 3, drift: 2, wheel: 2, flip: 6, flip2: 9, ped: 2, win: 6, dead: 3 };
const RATES = [1, 2, 4, .25, .5], RNAME = { 1: '×1', 2: '×2', 4: '×4', .25: '×¼', .5: '×½' }, EYES = ['מעקב', 'קולנועי', 'מתוך הרכב'];
class Cine {
  constructor(el, h) {
    this.el = el; this.h = h; this.q = {}; for (const k of ['x', 'ti', 'su', 'who', 'pl', 'rg', 'tm', 'sp', 'ey', 'sk', 'ld']) this.q[k] = el.querySelector('.' + k); this.on = false; const q = this.q; q.x.onclick = q.sk.onclick = () => this.close(); q.pl.onclick = () => { if (this.tape && this.tape.end) this.load(this.who, 0); this.run = !this.run; this.look(); };
    q.sp.onclick = () => { this.rate = RATES[(RATES.indexOf(this.rate) + 1) % RATES.length]; this.look(); }; q.ey.onclick = () => { this.eye = (this.eye + 1) % 3; this.look(); }; q.rg.oninput = () => { this.drag = true; q.tm.textContent = this.time(+q.rg.value); }; q.rg.onchange = () => { this.drag = false; this.load(this.who, +q.rg.value); };
  }
  time(i) { const s = i / 60 | 0, n = this.recs[this.who].n / 60 | 0, f = v => `${v / 60 | 0}:${String(v % 60).padStart(2, '0')}`; return `${f(s)} / ${f(n)}`; }
  open(recs, who, clip, auto) {
    const p = this.p = this.h.player(), G = p.G; this.recs = recs; this.clip = clip ? recs[who].best() : null; if (!this.on) this.keep = { friends: G.friends, seen: G.seen, lite: G.e.lite, inside: G.inside, back: G.e.back }; this.on = true; this.auto = auto; this.tape = null; this.run = true; this.rate = 1; this.eye = clip ? 1 : 0; this.t = 0; this.acc = 0; this.drag = false; this.load(who, clip ? this.clip.a : 0);
  }
  load(who, i) {
    const p = this.p, G = p.G, r = this.recs[who]; i = clamp(i | 0, 0, r.n - 1); if (!this.tape || this.who !== who || i < this.tape.i) { this.who = who; G.e.lite = !!r.lite; G.setCar(r.car); G.repaint(r.hex); G.dead = 0; this.tape = new Tape(G, r, this.recs); } this.want = i; this.from = this.tape.i; this.spent = 0; this.acc = 0; this.look();
  }
  look() { // everything written on the screen
    const q = this.q, r = this.recs[this.who], c = this.clip, ids = Object.keys(this.recs); this.el.classList.toggle('clip', !!c); q.ti.textContent = c ? tr('המהלך הכי טוב') : tr('הילוך חוזר'); q.su.textContent = c ? [c.k && tr(TOPS[c.k] || ''), ids.length > 1 && r.name].filter(Boolean).join(' · ') : ''; q.rg.max = r.n - 1; q.pl.setAttribute('aria-label', tr(this.run ? 'עצירה' : 'ניגון')); q.pl.classList.toggle('go', !this.run); q.sp.textContent = RNAME[this.rate]; q.ey.textContent = tr(EYES[this.eye]);
    q.who.hidden = !!c || ids.length < 2; q.who.replaceChildren(...ids.map(id => { const b = document.createElement('button'), s = document.createElement('span'); s.textContent = this.recs[id].name; b.append(s); b.style.setProperty('--dot', this.recs[id].hex); b.setAttribute('aria-pressed', id === String(this.who)); b.onclick = () => { if (id !== String(this.who)) this.load(id, this.tape.i); }; return b; }));
  }
  frame(dt, lv) {
    const T = this.tape, p = this.p, G = p.G, e = G.e, r = T.rec; this.t += dt; if (T.i < this.want) { // skipping ahead, as much as fits in a picture
      this.el.classList.add('wait'); const t0 = performance.now(); while (T.i < this.want && performance.now() - t0 < 42) { const near = this.want - T.i < 70; if (e.mute = !near) T.step(); else { if (!this.near) { this.near = 1; for (const L of [e.parts, e.fires]) for (const q of L) q.l = 0; e.pc.fill(0); e.fa.fill(0); } T.step(); G.place(0); } } e.mute = false; this.q.ld.style.setProperty('--w', (T.i - this.from) / Math.max(1, this.want - this.from)); if (T.i < this.want) { this.spent += dt; if (this.auto && this.spent > .7 && this.spent * (this.want - T.i) / Math.max(1, T.i - this.from) > 5) this.close(); return false; } this.auto = this.near = 0; // after a very long round on a slow phone nobody waits: the results come up, the button stays
      this.el.classList.remove('wait'); }
    const c = this.clip, d = c ? T.i - c.p : 0, slow = c && d > -26 && d < 44 ? .32 : 1; if (this.run && !this.drag) this.acc += dt * this.rate * slow; let n = 0; while (this.acc >= STEP && n++ < 14) { this.acc -= STEP; const w = G.boosting; if (!T.step()) { this.acc = 0; break; } if (G.boosting && !w) G.on('nitro'); } if (n > 13) this.acc = 0;
    if (c ? T.i >= c.b : T.end) { if (c) { this.close(); return false; } if (this.run) { this.run = false; this.look(); } }
    const cine = this.eye === 1; G.inside = this.eye === 2; G.place(this.run ? this.acc : 0); if (cine) this.shot(G, e, dt); e.draw(lv); if (!c && !this.drag) { this.q.rg.value = T.i; const t = this.time(T.i); if (t !== this.was) this.q.tm.textContent = this.was = t; } return true;
  }
  shot(G, e, dt) { // a director: a few steady angles, one after another; in corners and loops the camera stays behind the car
    const c = e.cam, h = G.hero.position, W = G.way, tight = G.loop || G.cut || G.fr || G.fall || G.resid || W && G.S > W.a - 45 && G.S < W.b + 12 || G.seat && G.seat.visible; this.mix = clamp((this.mix ?? 0) + (tight ? -dt * 3 : dt * 2.2), 0, 1); if (!this.mix) return; const n = (this.t / 2.9 | 0) % 5, u = this.t / 2.9 % 1, s = (this.t / 14.5 | 0) & 1 ? -1 : 1, wide = c.aspect > 1, m = 1;
    const A = (wide ? [[s * 2.6, 1.05, -6.4 - u * 1.2, 1, 48], [s * (3.9 - u), .75, 2.6 - u * 3.4, .7, 64], [s * -1.6, 5.4, 10.5 - u * 2, .6, 50], [s * -4.1, 1.3, -1.5 + u * 3, .7, 64], [s * 1.2, .7, 6.2 - u * .8, .9, 56]] : [[s * 2.4, 1.3, -8.6 + u, .9, 52], [s * 4.6, 2.2, 8.4 - u * 2.6, .8, 54], [s * -1.2, 6.2, 10.5 - u * 2, .5, 54], [s * -3.4, .9, -7.2 - u * 1.4, .9, 52], [s * 1.4, .8, 7.6 - u * .8, 1, 58]])[n], x = clamp(h.x + A[0] * (Math.abs(A[2]) < 5 ? m : 1), G.cen - G.hw + .4, G.cen + G.hw - .4), P = [x, h.y + A[1], h.z + A[2] * m], k = ease(this.mix);
    const q = c.quaternion.clone(), a = c.position.clone(), f = c.fov; c.position.set(...P); c.up.set(0, 1, 0); c.lookAt(h.x, h.y + A[3], h.z); if (k < 1) { c.position.lerpVectors(a, c.position.clone(), k); c.quaternion.copy(q.slerp(c.quaternion.clone(), k)); } c.fov = lerp(f, A[4], k); e.speed *= 1 - .75 * k; for (const o of G.ents) if (o.m.visible && o.kind !== 'deco' && Math.hypot(o.m.position.x - c.position.x, o.m.position.z - c.position.z) < 2.9) o.m.visible = false;
  }
  close(quiet) { if (!this.on) return; this.on = false; const G = this.p.G, K = this.keep; this.tape && this.tape.off(); this.tape = null; G.e.mute = false; this.near = 0; this.el.classList.remove('wait'); G.friends = K.friends; G.seen = K.seen; G.e.lite = K.lite; G.e.back = K.back; G.inside = K.inside; if (!quiet) this.h.closed(); }
}
