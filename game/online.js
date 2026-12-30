// Playing over the internet, beside Wi-Fi and Bluetooth: rooms by a code, a quick race with whoever is looking, the
// leaderboard and the track of the day. And a new version of the game, fetched by the game itself.
'use strict';
const NET_V = '3.5', NET = 'https://night-chase.crdr.workers.dev', RUDE = ['fuck', 'shit', 'cunt', 'nigg', 'fagg', 'bitch', 'whore', 'slut', 'nazi', 'hitler', 'porn', 'penis', 'pussy', 'dickhead', 'asshole', 'retard', 'kike', 'זונה', 'שרמוט', 'כוסאמ', 'כוסעמ', 'זין', 'מניאק', 'הומואים', 'נאצי', 'היטלר', 'хуй', 'хуе', 'пизд', 'ебат', 'ебан', 'бляд', 'сука', 'пидор', 'гитлер', 'мудак', 'شرموط', 'كسام', 'كسمك', 'قحبة', 'منيوك', 'هتلر', '操你', '傻逼', '妈的', '鸡巴', '婊子', '强奸', '希特勒', 'เหี้ย', 'ควย', 'เย็ด', 'กะหรี่', 'ฮิตเลอร์'];
const bare = s => s.toLowerCase().normalize('NFKC').replace(/[\p{M}\p{P}\p{S}\p{Z}]/gu, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's'), decent = s => { const p = bare(s); return RUDE.some(w => p.includes(bare(w))) ? '' : s; };
const NETURL = window.NIGHT_SERVER ?? (/(^|\.)(claude|anthropic|claudeusercontent)\.(ai|com)$/.test(location.hostname) ? '' : NET); // where the server is; empty: the game has no online part
const rnd16 = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
// the same four calls the phone's own link has, so the race does not know the difference. A line that breaks is picked up again by itself.
const Net = {
  ok: !!NETURL && !!window.WebSocket, ws: null, code: '', quick: false, id: null, up: false, tok: '', n: 0, lost: 0,
  go(q) { this.stop(); this.q = q; this.quick = q.includes('quick'); this.tok = rnd16(); this.id = null; this.code = ''; this.lost = 0; this.dial(); },
  host() { this.go('host=1'); }, find() { this.go('quick=1'); }, join(c) { this.go('code=' + c); },
  dial() {
    const n = ++this.n, q = this.code ? 'code=' + this.code : this.q; let w; try { w = new WebSocket(`${NETURL.replace(/^http/, 'ws')}/v1/race?${q}&v=${NET_V}&tok=${this.tok}`); } catch { return this.fail('net'); } this.ws = w; let seen = performance.now(); clearInterval(this.beat);
    this.beat = setInterval(() => { if (this.n !== n) return; if (performance.now() - seen > (w.readyState ? 5000 : 9000) || w.readyState > 1) { this.gone(n); return; } if (w.readyState === 1) w.send('p'); }, 1500);
    w.onmessage = e => { if (this.n !== n) return; seen = performance.now(); const s = e.data, k = s[0]; if (k === '1') return void onLink('data', 0, s.slice(1)); if (k === '2') return void onLink('data', +s[1], s.slice(2)); if (k !== '0') return; let m; try { m = JSON.parse(s.slice(1)); } catch { return; } this.hear(m); };
    w.onclose = () => this.gone(n); w.onerror = () => { };
  },
  hear(m) {
    if (m.e) return this.fail(m.e); if (m.open) return void onLink('open', m.open, ''); if (m.close) return void onLink('close', m.close, ''); if (!m.room) return; this.up = true; const back = this.lost; this.lost = 0; if (this.id !== null && m.back) { if (back) { lan.lobby(); if (kind === 'lan' && mode === 'play') P[0].say(tr('חזרנו למרוץ!')); else if (this.id === 0) lan.tell(); } return; }
    if (this.id !== null) return this.fail('end'); this.code = m.room; this.id = m.id; this.t0 = performance.now(); if (m.id === 0) { lan.host = lan.on = true; lan.me = 0; lan.pl = { 0: lan.my }; lan.tell(); } else { onLink('open', 0, ''); onLink('data', 0, JSON.stringify({ id: m.id })); }
    clearInterval(this.clk); this.left = 9; if (this.quick && m.id === 0) this.clk = setInterval(() => this.tick(), 1000);
  },
  tick() { // strangers do not wait for a button
    if (!lan.host || kind === 'lan' || mode !== 'menu' && kind !== 'lan') return; const k = Object.keys(lan.pl).length; if (k < 2) { this.left = 9; if (performance.now() - this.t0 > 25000) lan.say(tr('אף אחד לא מחפש כרגע. אפשר להמשיך לחכות, או לחזור ולשחק נגד בוטים.')); return; }
    if (k > 3) this.left = Math.min(this.left, 4); if (--this.left > 0) lan.say(tr`מזניקים בעוד ${this.left}`); else { clearInterval(this.clk); $('go').click(); }
  },
  began() { if (this.quick) this.raw('go'); clearInterval(this.clk); },
  gone(n) { // the seat waits on the server for 25 seconds
    if (this.n !== n) return; this.up = false; clearInterval(this.beat); const w = this.ws; this.ws = null; try { w && (w.onclose = null, w.close()); } catch { } if (this.id === null) return this.fail('net'); const now = performance.now(); if (!this.lost) { this.lost = now; if (kind === 'lan' && mode === 'play') P[0].say(tr('החיבור נקטע, מתחברים שוב')); lan.say(tr('החיבור נקטע, מתחברים שוב.')); }
    if (now - this.lost > 24000) return this.fail('lost'); const m = ++this.n; setTimeout(() => { if (this.n === m) this.dial(); }, 700);
  },
  fail(e) {
    const in_ = this.id !== null, W = { none: tr('אין חדר פתוח עם הקוד הזה. בודקים את הספרות ומנסים שוב.'), full: tr('החדר מלא.'), old: tr('יש גרסה חדשה של המשחק. מעדכנים כדי לשחק אונליין.'), net: tr('השרת לא עונה. בודקים את האינטרנט ומנסים שוב. ב־Wi‑Fi וב־Bluetooth אפשר לשחק גם בלעדיו.') };
    this.shut(); if (in_) { const h = lan.host; if (h) { for (const k of Object.keys(lan.pl)) if (+k) onLink('close', +k, ''); lan.stop(); if (kind === 'lan' && mode === 'over') results(); } else onLink('close', 0, ''); lan.say(e === 'end' ? tr('מי שפתח את החדר יצא.') : tr('החיבור נותק.')); } else { lan.stop(); lan.say(W[e] || W.net); }
  },
  raw(s) { if (this.up && this.ws?.readyState === 1 && this.ws.bufferedAmount < 60000) this.ws.send(s); }, send(s) { this.raw('d' + s); },
  shut() { this.n++; this.up = false; this.id = null; this.code = ''; clearInterval(this.beat); clearInterval(this.clk); const w = this.ws; this.ws = null; if (w) { w.onclose = w.onmessage = null; try { w.close(1000); } catch { } } },
  stop() { this.raw('b'); this.shut(); },
  share() { const t = tr`בואו למרוץ במרדף לילה! הקוד של החדר: ${this.code}`; try { if (window.Phone?.share) return void window.Phone.share(t); } catch { } if (navigator.share && !window.PC) return void navigator.share({ text: t }).catch(() => { }); (navigator.clipboard?.writeText(t) || Promise.reject()).then(() => { $('nS').textContent = tr('הועתק'); setTimeout(() => $('nS').textContent = tr('שיתוף הקוד'), 1800); }, () => { }); }
};
// ---- the leaderboard
const seedOf = d => { let h = 2166136261; for (const c of 'night' + d) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 16) & 0xffff || 1; };
const Online = {
  tab: 0, span: 0, join: false, day: '', watching: false, line: '', n: 0,
  today() { return this.day && this.dayT > Date.now() - 600e3 ? this.day : new Date().toISOString().slice(0, 10); },
  key(make) { let k = store.get('netkey', ''); if (!/^[0-9a-f]{32}$/.test(k)) { if (!make) return ''; store.set('netkey', k = rnd16()); } return k; },
  async ask(path, o = {}) { const c = new AbortController(), t = setTimeout(() => c.abort(), o.wait || 9000), k = this.key(o.method === 'POST'); try { const r = await fetch(NETURL + path, { method: o.method || 'GET', body: o.body, headers: { ...(k ? { 'x-key': k } : null), ...(o.body ? { 'content-type': 'application/json' } : null) }, signal: c.signal }); return await r.json(); } finally { clearTimeout(t); } },
  wire() {
    this.join = !!store.get('board', false); $('toBoard').hidden = $('toDay').hidden = !Net.ok; if (Net.ok) {
      $('toBoard').onclick = () => { page('board'); this.show(); }; [...$('ldT').children].forEach((b, i) => b.onclick = () => { this.tab = i; this.show(); }); [...$('ldP').children].forEach((b, i) => b.onclick = () => { this.span = i; this.show(); });
      $('ldIn').onclick = () => { this.join = !this.join; store.set('board', this.join); this.marks(); }; let sure = 0; $('ldDel').onclick = async () => { if (performance.now() - sure > 4000) { sure = performance.now(); $('ldDel').textContent = tr('לחיצה נוספת מוחקת הכול'); setTimeout(() => $('ldDel').textContent = tr('מחיקת התוצאות שלי'), 4000); return; } sure = 0; try { await this.ask('/v1/me', { method: 'DELETE' }); this.join = false; store.set('board', false); store.set('sent', null); store.set('netkey', ''); this.show(); $('ldN').textContent = tr('התוצאות שלך נמחקו.'); } catch { $('ldN').textContent = tr('השרת לא עונה. מנסים שוב מאוחר יותר.'); } };
      $('dayGo').onclick = async () => { audio(); if (ctrl === 'tilt' && !tilt.alive && !await useTilt()) return; tilt.center(); start('daily'); };
      $('vN').onclick = () => { lan.via = 'net'; store.set('via', 'net'); lan.lobby(); }; const go = f => async () => { audio(); if (ctrl === 'tilt' && !tilt.alive) await useTilt(); lan.stop(); $('netP').hidden = $('via').hidden = true; lan.busy = true; lan.say(tr('מתחברים לשרת')); f(); };
      $('nQ').onclick = go(() => Net.find()); $('nH').onclick = go(() => Net.host()); const c = $('nC'), join = () => { const v = c.value.replace(/\D/g, ''); if (v.length !== 6) { c.focus(); lan.say(tr('בקוד יש 6 ספרות.')); return; } c.blur(); go(() => Net.join(v))(); }; $('nJ').onclick = join; c.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') join(); }; $('nS').onclick = () => Net.share();
    } Fresh.wire();
  },
  marks() { [...$('ldT').children].forEach((b, i) => b.setAttribute('aria-pressed', i === this.tab)); [...$('ldP').children].forEach((b, i) => b.setAttribute('aria-pressed', i === this.span)); $('ldP').hidden = !!this.tab; $('dayGo').hidden = !this.tab; $('ldIn').setAttribute('aria-checked', this.join); $('ldW').hidden = !this.tab; $('ldDel').hidden = !this.key(); },
  async show() {
    const n = ++this.n; this.marks(); $('ldN').textContent = tr('טוען'); let r; try { r = await this.ask(`/v1/board?b=${this.tab ? 'daily' : 'score'}&p=${['day', 'week', 'all'][this.span]}`); if (!Array.isArray(r.list)) throw 0; } catch { if (n === this.n) { $('ldL').replaceChildren(); $('ldN').textContent = tr('השרת לא עונה. מנסים שוב מאוחר יותר.'); } return; }
    if (n !== this.n) return; this.day = r.day; this.dayT = Date.now(); this.last = r; const f = v => this.tab ? clock(v / 1000) : he(v), name = q => clean(q.n) || tr('נהג אלמוני');
    $('ldN').textContent = r.me ? tr`המקום שלך: ${r.me.place}` : r.list.length ? '' : tr('עוד אין כאן תוצאות. אפשר להיות ראשונים.');
    $('ldL').replaceChildren(...r.list.map((q, i) => { const l = document.createElement('li'), b = document.createElement('button'), a = document.createElement('bdi'), v = document.createElement('span'); l.className = q.me ? 'me' : ''; a.textContent = `${i + 1}. ${name(q)}`; v.textContent = f(q.v); b.append(a, v); b.setAttribute('aria-label', `${i + 1}. ${name(q)}, ${f(q.v)}. ${tr('צפייה בנסיעה')}`); b.onclick = () => this.watch(q); l.append(b); return l; }));
  },
  async watch(q) { // the drive of whoever is on the table
    if (r_.busy) return; r_.busy = true; $('ldN').textContent = tr('מביא את הנסיעה'); try { const j = await this.ask('/v1/drive?id=' + q.r); if (j.v !== NET_V) { $('ldN').textContent = tr('הנסיעה הזאת נעשתה בגרסה אחרת של המשחק.'); return; } const d = j.b === 'daily', r = Rec.open(JSON.stringify(j), { race: d ? 1 : 0, rules: [1, 1, 1], far: 0, lane: LANE[0], seen: Array.isArray(j.seen) ? j.seen : [], name: clean(q.n) || tr('נהג אלמוני'), hex: PAINTS[q.c]?.[1] || PAINTS[0][1] }, 100000); if (!r) throw 0; if ($('board').hidden || mode !== 'menu') return; $('ldN').textContent = ''; this.watching = true; cinema(r); } catch { $('ldN').textContent = tr('השרת לא עונה. מנסים שוב מאוחר יותר.'); } finally { r_.busy = false; }
  },
  unwatch() { this.watching = false; home(); page('board'); },
  async run(p) { // the recording goes up, and the server drives it again before it believes it
    this.line = ''; if (!Net.ok || !p.rec) return; const daily = kind === 'daily', r = p.rec, G = p.G, d = this.today(); if (!this.join) { if (daily) this.line = tr('כדי להופיע בטבלה מדליקים בה ״להשתתף בטבלה״.'); return; }
    const s = daily ? Math.round(p.fin * 1000) : Math.round(G.score), was = store.get('sent', null); if (!s || r.n > 100000 || !daily && was?.d === d && was.s >= s) return; const j = JSON.parse(r.pack()); j.t = ''; j.tc = []; Object.assign(j, { v: NET_V, b: daily ? 'daily' : 'score', day: daily ? r.day : d, s, c: cols[0], name: myName(), seen: daily ? [] : r.seen }); if (r.tc.length) return;
    this.line = tr('שולח לטבלה'); this.put(); try { const q = await this.ask('/v1/drive', { method: 'POST', body: JSON.stringify(j), wait: 40000 }), w = q.place?.day; if (q.ok && !daily) store.set('sent', { d, s }); if (P[0].rec !== r) return; this.line = q.ok || q.e === 'low' ? w ? daily ? tr`מקום ${w} במסלול היומי` : tr`מקום ${w} היום בטבלה` : '' : q.e === 'old' ? tr('יש גרסה חדשה של המשחק. מעדכנים כדי להופיע בטבלה.') : tr('התוצאה לא נשלחה.'); } catch { if (P[0].rec === r) this.line = tr('אין חיבור לשרת, התוצאה לא נשלחה.'); } this.put();
  },
  put() { $('oNet').textContent = this.line; $('oNet').hidden = !this.line; }
}, r_ = {};
// ---- a new version, from the game's own page on GitHub. The shops update by themselves, so there it is off
const Fresh = {
  v: '', st: '',
  wire() { const U = this.U = window.Phone?.fresh ? { check: () => window.Phone.fresh(0), get: () => window.Phone.fresh(1) } : window.PC?.fresh || null; let on = !!U; try { if (on && window.Phone?.fresh && !window.Phone.canFresh()) on = false; if (window.PC?.shop) on = false; } catch { } $('upR').hidden = !on; $('ver').textContent = NET_V; if (!on) return; $('upC').onclick = () => { if (this.v) return this.go(); this.say(tr('בודק')); this.hand = true; U.check(); }; $('upB').onclick = () => this.go(); setTimeout(() => U.check(), 3500); },
  go() { if (this.st === 'load') return; if (this.st === 'ready') return void window.PC?.fresh.restart(); if (mode === 'play') return; this.st = 'load'; this.say(tr`מוריד ${0}%`); this.U.get(); },
  say(t) { $('upS').textContent = t; if (this.v) $('upB').firstElementChild.textContent = t; }, mark() { $('upB').hidden = !this.v; $('upC').textContent = this.st === 'ready' ? tr('הפעלה מחדש') : this.v ? tr('עדכון') : tr('בדיקה'); }
};
window.onFresh = (k, d) => {
  const F = Fresh; if (k === 'new') { try { const m = JSON.parse(d); F.v = String(m.v).slice(0, 12); } catch { return; } F.st = ''; F.say(tr`גרסה ${F.v} מוכנה`); } else if (k === 'none') { F.v = ''; F.st = ''; F.say(F.hand ? tr('זאת הגרסה הכי חדשה.') : ''); } else if (k === 'load') { F.st = 'load'; F.say(tr`מוריד ${d | 0}%`); } else if (k === 'ready') { try { F.v = String(JSON.parse(d).v).slice(0, 12); } catch { } F.st = 'ready'; F.say(tr('העדכון מוכן. מפעילים מחדש.')); } else if (k === 'ask') { F.st = ''; F.say(tr('מאשרים למשחק להתקין עדכונים, חוזרים ולוחצים שוב.')); } else if (k === 'stop') { F.st = ''; F.say(tr`גרסה ${F.v} מוכנה`); } else { F.st = ''; if (F.v || F.hand) F.say(tr('העדכון לא ירד. בודקים את האינטרנט ומנסים שוב.')); } F.mark();
};
