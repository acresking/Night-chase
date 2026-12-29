// the other ways to drive: a game controller, a racing wheel with pedals, and a real mouse. Loaded last; phones get it too, for a controller over Bluetooth
Object.assign(EN, {
  'הרכב נהרס, מתחילים מחדש': 'Wrecked! Starting over', 'מי שנהרס מתחיל מחדש.': 'Wreck the car and you start over.',
  'שברת את השלט!': 'You broke the sign!', 'על גג המוסך!': 'On the garage roof!', 'נחיתה על הגג!': 'Rooftop landing!',
  'גז וברקס': 'Gas and brake', 'אוטומטי': 'Automatic', 'ידני': 'Manual', 'גז': 'Gas', 'ברקס': 'Brake', 'לוחצים על הגז': 'Press the gas', 'ברקס בתוך פנייה מתחיל דריפט. באופנוע, שתי לחיצות על הגז מרימות ווילי, ולחיצה באוויר עושה סלטה.': 'Braking in a turn starts a drift. On a motorcycle, press the gas twice for a wheelie, or once in the air for a flip.', 'התנגשת ברכבת!': 'You hit a train!', '{} להיגוי, {} לגז, {} לברקס, {} לניטרו, {} להחלפת מבט.': '{} to steer, {} for gas, {} to brake, {} for nitro, {} for the view.', 'הדוושות הן הגז והברקס, וכל כפתור אחר הוא ניטרו.': 'The pedals are gas and brake, and any other button is nitro.', 'חיצים או A ו־D להיגוי, חץ למעלה לגז, חץ למטה לברקס, רווח לניטרו. בעכבר: שמאלי לגז, ימני לברקס.': 'Arrows or A and D to steer, Up for gas, Down to brake, Space for nitro. Mouse: left button for gas, right button to brake.',
  'קונטרולר או הגה': 'Controller or wheel', 'לא מחובר. מחברים ולוחצים על כפתור.': 'Not connected. Plug it in and press a button.', 'התאמת הכפתורים': 'Set up buttons', 'חזרה לברירת מחדל': 'Back to default', 'שלב {} מתוך {}': 'Step {} of {}',
  'מסובבים שמאלה עד הסוף הנוח ומחזיקים': 'Turn left as far as is comfortable and hold', 'מסובבים ימינה עד הסוף הנוח ומחזיקים': 'Turn right as far as is comfortable and hold', 'לוחצים על הגז או על הכפתור לניטרו': 'Press the gas pedal, or a button for nitro', 'לוחצים על הבלם או על הכפתור לדריפט': 'Press the brake pedal, or a button for drift', 'לוחצים על הכפתור להחלפת מבט': 'Press a button to change the view', 'לוחצים על הכפתור להפסקה': 'Press a button to pause',
  'משחררים הכול לרגע': 'Let go of everything for a moment', 'ביטול': 'Cancel', 'הכול מוכן!': 'All set!', 'ההגה מחובר. בהגדרות מתאימים את ההיגוי והדוושות.': 'Wheel connected. Set up steering and pedals in Settings.', 'הקונטרולר התנתק': 'Controller disconnected', 'הקונטרולר מחובר': 'Controller connected',
  '{} להיגוי, {} לניטרו, {} לדריפט, {} להחלפת מבט.': '{} to steer, {} for nitro, {} to drift, {} for the view.', '{} להיגוי, {} לניטרו, {} לווילי ולסלטה, {} להחלפת מבט.': '{} to steer, {} for nitro, {} for wheelies and flips, {} for the view.', 'סטיק': 'Stick',
  'חיצים או A ו־D להיגוי, רווח לניטרו, חץ למטה לדריפט. בעכבר: מזיזים להיגוי, שמאלי לניטרו, ימני לדריפט.': 'Arrows or A and D to steer, Space for nitro, Down to drift. Mouse: move to steer, left button for nitro, right button to drift.', 'חיצים או A ו־D להיגוי, רווח לניטרו, חץ למטה לווילי ולסלטה. בעכבר: מזיזים להיגוי, שמאלי לניטרו, ימני לווילי.': 'Arrows or A and D to steer, Space for nitro, Down for wheelies and flips. Mouse: move to steer, left button for nitro, right button for wheelies.',
  'עכבר': 'Mouse', 'הגה על המסך': 'On-screen wheel', 'רווח': 'Space'
});
const PAD = {
  gp: null, on: false, st: 0, nit: false, dri: false, gas: false, brk: false, was: {}, wait: true, rep: 0, wiz: null, maps: store.get('padmap', {}) || {}, mx: null, ms: false, mn: false, md: false,
  map() { return this.gp && this.maps[this.gp.id]; }, ps() { return /054c|dualse|dualsh|playstation|sony/i.test(this.gp?.id || ''); }, odd() { return !!this.gp && this.gp.mapping !== 'standard'; },
  name() { return (this.gp?.id || '').replace(/\s*\((standard|vendor|xinput)?.*$/i, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim().slice(0, 34) || tr('קונטרולר או הגה'); },
  glyph() { if (man) return this.map() || this.odd() ? null : this.ps() ? ['✕', 'R2', '△'] : ['A', 'RT', 'Y']; return this.map() || this.odd() ? null : this.ps() ? ['✕', '□', '△'] : ['A', 'X', 'Y']; },
  // one reading of a binding: how far it is pressed, 0 to 1
  val(b) { const g = this.gp; if (!b || !g) return 0; if (b.b != null) return g.buttons[b.b]?.value || 0; const v = g.axes[b.a]; return v == null ? 0 : clamp((v - b.r) / (b.p - b.r), 0, 1); },
  btn(...k) { return k.some(i => { const b = this.gp.buttons[i]; return b && (b.pressed || b.value > .45); }); },
  read() {
    const g = this.gp, m = this.map(), a = g.axes; let x = 0, r;
    if (m) { const v = a[m.s.a] ?? m.s.c, L = m.s.l - m.s.c, R = m.s.r - m.s.c, d = v - m.s.c; x = d * R > 0 ? d / R : d * L > 0 ? -d / L : 0; r = { x: this.curve(clamp(x, -1, 1), .025), nit: this.val(m.n) > .62, dri: this.val(m.d) > .62, eye: this.val(m.e) > .62, pau: this.val(m.p) > .62 }; if (man) { r.gas = this.val(m.n) > .22; r.brk = this.val(m.d) > .22; r.dri = false; r.nit = this.gp.buttons.some((b, i) => b.pressed && ![m.n, m.d, m.e, m.p].some(q => q?.b === i)); } }
    else { const h = this.btn(15) - this.btn(14); r = { x: h || this.curve(clamp(a[0] || 0, -1, 1), this.odd() ? .04 : .12), nit: this.btn(0, 7), dri: touch ? this.btn(2, 6) : this.btn(1, 2, 6), eye: this.btn(3), pau: this.btn(9) }; if (man) { const t = i => (g.buttons[i]?.value || 0) > .15; r.gas = t(7) || this.btn(5); r.brk = t(6) || this.btn(1, 2, 4); r.nit = this.btn(0); r.dri = false; } }
    r.ok = this.btn(0); r.no = this.btn(1); const std = !this.odd(), y = std ? a[1] || 0 : 0, X = std ? a[0] || 0 : 0; r.dx = this.btn(15) || X > .6 ? 1 : this.btn(14) || X < -.6 ? -1 : 0; r.dy = this.btn(13) || y > .6 ? 1 : this.btn(12) || y < -.6 ? -1 : 0;
    if (!std) { const h = a[9]; if (h != null && Math.abs(h) <= 1.01 && a.length > 9) { const k = Math.round((h + 1) * 3.5); r.dy = k === 0 || k === 1 || k === 7 ? -1 : k > 2 && k < 6 ? 1 : 0; r.dx = k > 0 && k < 4 ? 1 : k > 4 && k < 8 ? -1 : 0; } } // the hat of many wheels is one axis
    return r;
  },
  curve(x, dead) { const f = Math.max(0, Math.abs(x) - dead) / (1 - dead); return Math.sign(x) * (f * .7 + f * f * .5); },
  find() {
    let L = []; try { L = [...navigator.getGamepads?.() || []].filter(g => g && g.connected && (g.axes.length || g.buttons.length)); } catch { } if (!L.length) { if (this.gp) this.lost(); return; }
    const busy = g => g.buttons.some(b => b.pressed) || g.axes.some((v, i) => Math.abs(v - (this.base[g.index]?.[i] ?? v)) > .35); this.base ||= {}; for (const g of L) this.base[g.index] ||= [...g.axes]; // several plugged in: the one last touched drives
    const old = this.gp && L.find(g => g.index === this.gp.index && g.id === this.gp.id), next = !this.wiz && L.find(g => busy(g) && (!old || !busy(old))); const g = next || old || (this.gp ? L[0] : null); if (!g) return; const fresh = !this.gp || this.gp.id !== g.id; this.gp = g; if (fresh) { this.wait = true; this.row(); }
  },
  lost() { this.gp = null; this.st = 0; this.nit = this.dri = this.gas = this.brk = false; if (this.wiz) this.stop(); if (this.on) { this.use(false); if (mode === 'play') { P[0].say(tr('הקונטרולר התנתק')); pause(); } } this.row(); },
  use(v) { if (this.on === v) return; this.on = v; document.documentElement.classList.toggle('pad', v); this.hints(); label(); if (v && this.odd() && !this.map() && mode === 'menu') $('how').textContent = tr('ההגה מחובר. בהגדרות מתאימים את ההיגוי והדוושות.'); },
  hints() { const p = P[0]; if (!p) return; const g = this.on ? this.glyph() : null; for (const [e, t] of [[p.q.nit, this.on ? g && g[0] : tr('רווח')], [p.q.dri, this.on ? g && g[1] : '↓'], [p.q.gas, this.on ? g && (this.ps() ? 'R2' : 'RT') : '↑'], [p.q.brk, this.on ? g && (this.ps() ? 'L2' : 'LT') : '↓']]) { if (t && !(touch && !this.on)) e.dataset.k = t; else delete e.dataset.k; } },
  tick() {
    this.find(); const g = this.gp; if (!g) return; if (this.wiz) return this.step(); const r = this.read(), w = this.was, any = r.nit || r.dri || r.gas || r.brk || r.eye || r.pau || r.ok || r.no || r.dx || r.dy || Math.abs(r.x) > .3; if (this.mode !== mode) { this.mode = mode; this.wait = true; } if (this.wait && !r.nit && !r.dri && !r.ok) this.wait = false; if (any && !this.on) this.use(true); if (!this.on) { this.was = r; return; }
    // the press that started the drive is not nitro as well
    this.st = r.x; this.gas = !!r.gas; this.brk = !!r.brk; this.nit = r.nit && !this.wait; this.dri = r.dri && !this.wait; const hit = k => r[k] && !w[k]; this.was = r;
    if (mode === 'play') { if (hit('eye')) look(); if (hit('pau')) onBack(); return; }
    if (hit('pau')) { mode === 'pause' ? resume() : mode === 'replay' ? cine.close() : NAV.ok(); return; } if (hit('no')) return void onBack(); if (hit('ok')) return NAV.ok();
    const now = performance.now(); if (r.dx || r.dy) { const f = r.dx !== w.dx || r.dy !== w.dy; if (f || now > this.rep) { this.rep = now + (f ? 380 : 130); NAV.go(r.dx, r.dy); } }
  },
  // teaching it a wheel, pedals or any strange controller: do each thing once
  STEPS: ['מסובבים שמאלה עד הסוף הנוח ומחזיקים', 'מסובבים ימינה עד הסוף הנוח ומחזיקים', 'לוחצים על הגז או על הכפתור לניטרו', 'לוחצים על הבלם או על הכפתור לדריפט', 'לוחצים על הכפתור להחלפת מבט', 'לוחצים על הכפתור להפסקה'],
  HELD: { nit: 1, dri: 1, eye: 1, pau: 1, ok: 1, no: 1 }, // the last press of the lesson is not a command as well
  start() { if (!this.gp) return; this.wiz = { n: 0, m: {}, rest: null, last: null, t: performance.now(), calm: true }; this.row(); },
  stop() { this.wiz = null; this.was = this.HELD; this.wait = true; this.row(); },
  step() {
    const W = this.wiz, g = this.gp, now = performance.now(), v = [...g.axes], b = g.buttons.map(q => q.pressed || q.value > .5), still = W.last && v.every((q, i) => Math.abs(q - W.last[i]) < .02) && b.every((q, i) => q === W.lb[i]); W.last = v; W.lb = b; if (!still) W.t = now; const quiet = now - W.t;
    if (W.calm) { if (quiet > 450 && !b.some(Boolean) && (!W.b0 || v.every((q, i) => Math.abs(q - W.b0[i]) < .4 || W.b0[i] === 0 && i !== W.m.s?.a))) { W.calm = false; W.b0 ||= v; W.rest = v; this.row(); } return; }
    if (W.n < 2) { const c = W.b0, i = W.n ? W.m.s.a : v.reduce((k, q, i) => Math.abs(q - c[i]) > Math.abs(v[k] - c[k]) ? i : k, 0), d = v[i] - c[i]; if (Math.abs(d) < .08 || quiet < 420 || W.n && d * (W.m.s.l - c[i]) > 0) return; if (W.n) W.m.s.r = v[i]; else W.m.s = { a: i, c: c[i], l: v[i] }; if (W.n) { W.free = 1; } return this.next(false); }
    const bi = b.findIndex(Boolean), ai = v.findIndex((q, i) => i !== W.m.s.a && Math.abs(q - W.rest[i]) > .5); if (bi < 0 && ai < 0 || quiet < 220) return; W.m['ndep'[W.n - 2]] = bi >= 0 ? { b: bi } : { a: ai, p: v[ai], r: Math.abs(v[ai]) > .5 ? -v[ai] : W.rest[ai] }; this.next(true);
  },
  next() { const W = this.wiz; W.n++; W.calm = W.n !== 1; W.t = performance.now(); if (W.n >= this.STEPS.length) { this.maps[this.gp.id] = W.m; store.set('padmap', this.maps); this.wiz = null; this.was = this.HELD; this.wait = true; this.done = performance.now(); } snd && !mute.tap && snd.play('tap', snd.c.currentTime); this.row(); },
  row() {
    const e = $('padR'); if (!e) return; const W = this.wiz, t = W ? W.calm ? tr('משחררים הכול לרגע') : tr(this.STEPS[W.n]) : this.done && performance.now() - this.done < 4000 ? tr('הכול מוכן!') : this.gp ? this.name() : tr('לא מחובר. מחברים ולוחצים על כפתור.');
    $('padN').textContent = (W ? tr`שלב ${W.n + 1} מתוך ${this.STEPS.length}` + ': ' : '') + t; $('padB').hidden = !this.gp; $('padB').textContent = tr(W ? 'ביטול' : 'התאמת הכפתורים'); $('padD').hidden = !this.map() || !!W;
  },
  buzz(p) { const a = this.gp?.vibrationActuator; if (!this.on || !a?.playEffect) return false; const L = typeof p === 'number' ? [p] : p, on = L.reduce((s, v, i) => s + (i % 2 ? 0 : v), 0), T = L.reduce((s, v) => s + v, 0), k = clamp(on / 110, .12, 1); a.playEffect('dual-rumble', { duration: Math.max(40, T), strongMagnitude: k, weakMagnitude: Math.min(1, k + .15) }).catch(() => { }); return true; }
};
// moving between the buttons of a menu, with a controller or the arrow keys
const NAV = {
  list() { return [...document.querySelectorAll('button,input,select,a[href]')].filter(e => !e.disabled && e.offsetWidth && !e.closest('[hidden]') && !e.closest('.hud') && getComputedStyle(e).visibility !== 'hidden' && !e.closest('.wait .cb')); },
  cur(L) { const e = document.activeElement; return L.includes(e) ? e : null; },
  put(e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center', behavior: 'instant' }); },
  first(L) { return L.find(e => e.classList.contains('main')) || L.find(e => !e.matches('[data-home],.x')) || L[0]; },
  go(dx, dy) {
    document.documentElement.classList.add('nav'); const L = this.list(), c = this.cur(L); if (!L.length) return; if (!c) return this.put(this.first(L)); if (dx && c.tagName === 'SELECT') return this.turn(c, dx * (getComputedStyle(c).direction === 'rtl' ? -1 : 1)); if (dx && c.type === 'range') { const s = (+c.max - +c.min) / 20, st = Math.max(+c.step || 1, s); c.value = +c.value + dx * st * (getComputedStyle(c).direction === 'rtl' ? -1 : 1); c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const A = c.getBoundingClientRect(), ax = (A.left + A.right) / 2, ay = (A.top + A.bottom) / 2; let best = null, bs = 1e9;
    for (const e of L) { if (e === c) continue; const B = e.getBoundingClientRect(), bx = (B.left + B.right) / 2, by = (B.top + B.bottom) / 2, f = dx ? (bx - ax) * dx : (by - ay) * dy, gap = dx ? Math.max(0, B.top - A.bottom + 4, A.top - B.bottom + 4) : Math.max(0, B.left - A.right + 4, A.left - B.right + 4), side = dx ? Math.abs(by - ay) : Math.abs(bx - ax); if (f < 6 || dx && gap > 0) continue; const s = f + gap * 2 + side * .25; if (s < bs) { bs = s; best = e; } }
    if (best) this.put(best);
  },
  ok() { const L = this.list(), c = this.cur(L); if (!L.length) return; if (!c) return this.put(this.first(L)); document.documentElement.classList.add('nav'); audio(); if (c.tagName === 'SELECT') this.turn(c, 1); else if (c.type !== 'range') c.click(); },
  turn(c, d) { c.selectedIndex = (c.selectedIndex + d + c.options.length) % c.options.length; c.dispatchEvent(new Event('change', { bubbles: true })); }
};
{ // steering joins the thumbs and the keys
  const input = Player.prototype.input, turn = Player.prototype.turnWheel, vb = navigator.vibrate?.bind(navigator);
  Player.prototype.input = function () {
    const i = this.hands(input.call(this)); if (this.i) return i; if (PAD.on && PAD.gp) { const keyed = Math.abs(i.steer) === 1; if (man) { i.gas ||= PAD.gas; i.brk ||= PAD.brk; i.nitro ||= PAD.nit; if (!keyed) i.steer = PAD.st; i.aim = null; return i; } return { aim: null, steer: keyed ? i.steer : PAD.st, nitro: i.nitro || PAD.nit, drift: i.drift || PAD.dri }; }
    if (PAD.ms && ctrl === 'finger') { if (i.steer) PAD.mx = null; else if (PAD.mx != null) i.aim = PAD.mx; if (man) { i.gas ||= PAD.mn; i.brk ||= PAD.md; } else { i.nitro ||= PAD.mn; i.drift ||= PAD.md; } } return this.ring(i);
  };
  Player.prototype.turnWheel = function (dt) { if (PAD.on && PAD.gp && this.wid == null) this.wa = clamp(PAD.st, -1, 1) * WMAX * .9 * Math.exp(dt * 13); return turn.call(this, dt); };
  try { navigator.vibrate = p => PAD.buzz(p) || (vb ? vb(p) : false); } catch { }
  // the note under the menu speaks of what is in the hands now
  window.PAD_ = () => { PAD.hints(); }; window.howTo = () => { const h = $('how'), m = isMoto(car); if (man && !(touch && !PAD.on)) { const g = PAD.on && PAD.glyph(); h.textContent = PAD.on ? g ? tr`${tr('סטיק')} להיגוי, ${g[1]} לגז, ${PAD.ps() ? 'L2' : 'LT'} לברקס, ${g[0]} לניטרו, ${g[2]} להחלפת מבט.` : tr('הדוושות הן הגז והברקס, וכל כפתור אחר הוא ניטרו.') : tr('חיצים או A ו־D להיגוי, חץ למעלה לגז, חץ למטה לברקס, רווח לניטרו. בעכבר: שמאלי לגז, ימני לברקס.'); return; } if (PAD.on) { const g = PAD.glyph(); if (g) h.textContent = m ? tr`${tr('סטיק')} להיגוי, ${g[0]} לניטרו, ${g[1]} לווילי ולסלטה, ${g[2]} להחלפת מבט.` : tr`${tr('סטיק')} להיגוי, ${g[0]} לניטרו, ${g[1]} לדריפט, ${g[2]} להחלפת מבט.`; } else if (!touch) h.textContent = tr(m ? 'חיצים או A ו־D להיגוי, רווח לניטרו, חץ למטה לווילי ולסלטה. בעכבר: מזיזים להיגוי, שמאלי לניטרו, ימני לווילי.' : 'חיצים או A ו־D להיגוי, רווח לניטרו, חץ למטה לדריפט. בעכבר: מזיזים להיגוי, שמאלי לניטרו, ימני לדריפט.'); };
  // a real mouse: where it stands across the window is where the car goes; no button to hold
  const drives = e => e.pointerType === 'mouse' && mode === 'play' && ctrl === 'finger' && !(e.target.closest && e.target.closest('button,.wheel')); let px = 0, idle = 0;
  addEventListener('pointerdown', e => { PAD.use(false); document.documentElement.classList.remove('nav'); if (!drives(e)) return; e.stopPropagation(); PAD.ms = true; if (e.button === 0) PAD.mn = true; if (e.button === 2) PAD.md = true; if (e.button === 1) { e.preventDefault(); look(); } }, true);
  addEventListener('mousedown', e => { if (mode === 'play' && ctrl === 'finger' && !touch) { if (e.button === 0) PAD.mn = PAD.ms = !e.target.closest('button,.wheel') || PAD.mn; if (e.button === 2) PAD.md = PAD.ms = true; } }, true); // a second button held together with the first makes no pointerdown
  addEventListener('mouseup', e => { if (e.button === 0) PAD.mn = false; if (e.button === 2) PAD.md = false; }, true);
  addEventListener('blur', () => { PAD.mn = PAD.md = false; PAD.mx = null; });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; document.documentElement.classList.remove('still'); clearTimeout(idle); idle = setTimeout(() => mode === 'play' && document.documentElement.classList.add('still'), 1800); if (mode !== 'play') { px = e.clientX; PAD.mx = null; return; } if (ctrl !== 'finger' || PAD.mx == null && Math.abs(e.clientX - px) < 14) return; PAD.ms = true; if (Math.abs(e.clientX - px) > 40) PAD.use(false); px = PAD.mx == null ? e.clientX : px; PAD.mx = clamp((e.clientX / innerWidth - .5) * 2.4, -1, 1) * 6.2; }, true);
  addEventListener('keydown', e => { PAD.mx = ['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(keyOf(e)) ? null : PAD.mx; if (e.target.matches?.('input[type=text]')) return; if (mode === 'play') { if (!['Shift', 'Alt', 'Tab'].includes(e.key)) PAD.use(false); return; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && !(e.target.type === 'range' && d[0])) { e.preventDefault(); NAV.go(...d); } else if (e.key === 'Escape' && !e.repeat && mode !== 'pause' && mode !== 'replay') onBack(); }, true);
  const row = document.createElement('div'); row.id = 'padR'; row.innerHTML = '<div class="opt"><span>קונטרולר או הגה<output id="padN" role="status"></output></span><div><button class="sec" id="padB" hidden></button><button class="sec" id="padD" hidden>חזרה לברירת מחדל</button></div></div>'; $('note').after(row); LOOK.words(row);
  $('padB').onclick = () => PAD.wiz ? PAD.stop() : PAD.start(); $('padD').onclick = () => { delete PAD.maps[PAD.gp.id]; store.set('padmap', PAD.maps); PAD.row(); }; if (!touch) { $('cT').hidden = true; $('cT').parentElement.classList.add('two'); $('cF').textContent = tr('עכבר'); $('cB').textContent = tr('הגה על המסך'); if (ctrl === 'tilt') { ctrl = 'finger'; store.set('ctrl', ctrl); } }
  const css = document.createElement('style'); css.textContent = 'html.nav button:focus,html.nav input:focus{outline:3px solid #35e6ff;outline-offset:3px}html.still,html.still *{cursor:none!important}.opt[hidden]{display:none!important}#padR .opt{grid-template-columns:1fr auto}#padR .opt>div{display:flex;gap:8px;justify-content:flex-end}#padR .sec{min-height:40px;font-size:15px}#padR output{display:block;font-size:14px;font-weight:400;color:var(--soft);line-height:1.35}.nit[data-k]::after,.dri[data-k]::after,.gas[data-k]::after,.brk[data-k]::after{content:attr(data-k);position:absolute;top:-6px;right:-4px;min-width:26px;height:26px;padding:0 7px;border-radius:13px;background:#fff;color:#0c1622;font:800 14px/26px Rubik,Arial,sans-serif;text-align:center;box-shadow:0 2px 8px #0008}'; document.head.append(css);
  LOOK.subs.push(() => { PAD.row(); PAD.hints(); howTo(); }); PAD.row(); let ready = false; const tick = () => { requestAnimationFrame(tick); if (!P[0]) return; if (!ready) { ready = true; PAD.hints(); label(); } PAD.tick(); }; requestAnimationFrame(tick);
  addEventListener('gamepadconnected', () => { PAD.find(); PAD.row(); }); addEventListener('gamepaddisconnected', () => PAD.find());
}
