// Night Chase online. Rooms pass the race between the cars, the lobby finds strangers a room, the board keeps the best
// drives, and a judge drives every recording again before it is written down. Runs on the free plan of Cloudflare.
import { DurableObject } from 'cloudflare:workers';
import { rules, VERSION, RUDE } from './rules.js';
import { page } from './privacy.js';

const HOLD = 25000, IDLE = 3 * 3600e3, SEATS = 4, CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type,x-key', 'access-control-allow-methods': 'GET,POST,DELETE,OPTIONS', 'access-control-max-age': '86400' };
const SAFE = { 'x-content-type-options': 'nosniff', 'strict-transport-security': 'max-age=31536000', 'referrer-policy': 'no-referrer' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...SAFE, ...CORS } });
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), hash = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))).slice(0, 20);
const day = (t = Date.now()) => new Date(t).toISOString().slice(0, 10), week = (t = Date.now()) => day(t - (new Date(t).getUTCDay() || 7) * 864e5 + 864e5);
const plain = s => s.toLowerCase().normalize('NFKC').replace(/[\p{M}\p{P}\p{S}\p{Z}]/gu, '').replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's');
const named = s => { s = [...String(s ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 16).join('').trim(); const p = plain(s); return !s || RUDE.some(w => p.includes(plain(w))) ? '' : s; };
const code = () => String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);

export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname, one = (ns, n) => env[ns].get(env[ns].idFromName(n));
    const calm = async k => { try { return !env[k] || (await env[k].limit({ key: k + (req.headers.get('cf-connecting-ip') || '') })).success; } catch { return true; } }; // too many calls from one address wait a minute
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (p === '/' || p === '/privacy') return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8', ...SAFE, 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" } });
    if (p === '/v1/race') { // ?code= joins, ?host opens, ?quick finds; tok is the seat, to come back to it
      if (req.headers.get('upgrade') !== 'websocket') return json({ e: 'socket' }, 426); if (!await calm('DOOR')) return json({ e: 'slow' }, 429); // nobody tries room codes one after another
      const c = u.searchParams.get('code'); if (c) return /^\d{6}$/.test(c) ? one('ROOM', c).fetch(req) : json({ e: 'code' }, 400);
      const quick = u.searchParams.has('quick'); for (let i = 0; i < 4; i++) { const k = quick ? await one('LOBBY', 'all').find(u.searchParams.get('v') || '') : code(), r = new URL(u); r.searchParams.set('code', k); r.searchParams.set('try', i); const q = await one('ROOM', k).fetch(new Request(r, req)); if (q.status !== 409) return q; }
      return json({ e: 'busy' }, 503);
    }
    if (!await calm('TAP')) return json({ e: 'slow' }, 429);
    const key = req.headers.get('x-key') || '', me = /^[0-9a-f]{32}$/.test(key) ? await hash(key) : '';
    if (p === '/v1/board' && req.method === 'GET') return json(await one('BOARD', 'all').top(u.searchParams.get('b') === 'daily' ? 'daily' : 'score', u.searchParams.get('p') || 'all', me));
    if (p === '/v1/drive' && req.method === 'GET') { const s = await one('BOARD', 'all').drive(String(u.searchParams.get('id')).slice(0, 40)); return s ? new Response(s, { headers: { 'content-type': 'application/json', ...SAFE, ...CORS } }) : json({ e: 'none' }, 404); }
    if (p === '/v1/me' && req.method === 'DELETE' && me) { await one('BOARD', 'all').forget(me); return json({ ok: 1 }); }
    if (p === '/v1/drive' && req.method === 'POST' && me) { const l = +(req.headers.get('content-length') || 0); if (!(l > 0 && l <= 900000)) return json({ e: 'big' }, 413); return env.JUDGE.get(env.JUDGE.idFromName('j' + parseInt(me[0], 16) % 8)).fetch(new Request(req, { headers: { 'x-me': me, 'x-ip': req.headers.get('cf-connecting-ip') || '', 'content-type': 'application/json' } })); }
    return json({ e: 'none' }, 404);
  }
};

// One race: the seats are kept for a while when a line breaks, so a tunnel or a lift does not end it.
export class Room extends DurableObject {
  constructor(c, env) { super(c, env); this.rate = new Map(); c.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'p')); c.blockConcurrencyWhile(async () => { this.s = await c.storage.get('s') || null; }); }
  save() { return this.ctx.storage.put('s', this.s); }
  live(id) { return this.ctx.getWebSockets('s' + id).find(w => w.readyState === 1); }
  tell(w, o) { try { w?.send('0' + JSON.stringify(o)); } catch { } }
  count() { return Object.keys(this.s.seats).length; }
  async news() { if (this.s?.quick) await this.env.LOBBY.get(this.env.LOBBY.idFromName('all')).news(this.s.code, this.s.v, this.s.shut ? 0 : this.count()); }
  async fetch(req) {
    const q = new URL(req.url).searchParams, tok = String(q.get('tok') || '').slice(0, 40), v = q.get('v'), quick = q.has('quick'), S = this.s, now = Date.now(), refuse = (e) => { const [a, b] = Object.values(new WebSocketPair()); b.accept(); b.send('0' + JSON.stringify({ e })); b.close(4000, e); return new Response(null, { status: 101, webSocket: a }); };
    if (!/^[\w-]{12,40}$/.test(tok)) return refuse('bad'); if (v !== VERSION) return refuse('old');
    let id = S ? Object.keys(S.seats).find(k => S.seats[k].tok === tok) : undefined, back = id !== undefined;
    if (!back) {
      if (q.has('host')) { if (S) return json({ e: 'taken' }, 409); this.s = { code: q.get('code'), v, quick: false, t: now, seats: {} }; id = 0; }
      else if (!S) { if (!quick) return refuse('none'); this.s = { code: q.get('code'), v, quick: true, t: now, seats: {} }; id = 0; }
      else { if (S.v !== v) return refuse('old'); if (quick && S.shut) return json({ e: 'shut' }, 409); id = [1, 2, 3].find(k => !S.seats[k]); if (id === undefined) return quick ? json({ e: 'full' }, 409) : refuse('full'); }
      this.s.seats[id] = { tok };
    } else { delete S.seats[id].gone; for (const w of this.ctx.getWebSockets('s' + id)) try { w.close(4001, 'moved'); } catch { } }
    const [a, b] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(b, ['s' + id]); b.serializeAttachment({ id: +id }); await this.save(); await this.ctx.storage.setAlarm(now + IDLE);
    this.tell(b, { room: this.s.code, id: +id, back, quick: this.s.quick }); if (!back) { if (+id) this.tell(this.live(0), { open: +id }); await this.news(); }
    return new Response(null, { status: 101, webSocket: a });
  }
  async webSocketMessage(w, m) {
    const { id } = w.deserializeAttachment() || {}, S = this.s; if (typeof m !== 'string' || !S?.seats[id]) return; if (m.length > 9000) return w.close(4003, 'long');
    const t = Date.now(), r = this.rate.get(w) || { t, n: 0 }; if (t - r.t > 1000) { r.t = t; r.n = 0; } if (++r.n > 60) return w.close(4003, 'fast'); this.rate.set(w, r);
    if (m === 'b') return this.drop(id); if (m === 'go' && id === 0 && S.quick && !S.shut) { S.shut = 1; await this.save(); return this.news(); }
    if (m[0] !== 'd') return; if (id === 0) { for (const k in S.seats) if (+k) try { this.live(k)?.send('1' + m.slice(1)); } catch { } } else try { this.live(0)?.send('2' + id + m.slice(1)); } catch { }
  }
  async webSocketClose(w) { try { w.close(1000); } catch { } const { id } = w.deserializeAttachment() || {}; this.rate.delete(w); if (!this.s?.seats[id] || this.live(id)) return; this.s.seats[id].gone = Date.now(); await this.save(); await this.ctx.storage.setAlarm(Date.now() + HOLD); }
  webSocketError(w) { return this.webSocketClose(w); }
  async drop(id) { // out for good; when the host leaves, the race is closed
    if (!this.s?.seats[id]) return; delete this.s.seats[id]; if (id === 0) return this.end(); for (const w of this.ctx.getWebSockets('s' + id)) try { w.close(1000, 'bye'); } catch { } this.tell(this.live(0), { close: id }); await this.save(); await this.news();
  }
  async end() { this.s.shut = 1; await this.news(); for (const w of this.ctx.getWebSockets()) { this.tell(w, { e: 'end' }); try { w.close(1000, 'end'); } catch { } } this.s = null; await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }
  async alarm() { const S = this.s; if (!S) return; const n = Date.now(); if (n - S.t > IDLE) return this.end(); for (const k of Object.keys(S.seats)) if (S.seats[k]?.gone && n - S.seats[k].gone >= HOLD - 500) { await this.drop(+k); if (!this.s) return; } const g = Object.values(this.s.seats).map(q => q.gone).filter(Boolean); await this.ctx.storage.setAlarm(g.length ? Math.min(...g) + HOLD : S.t + IDLE + 1000); }
}

// Strangers looking for a race are sent to the fullest room that still waits.
export class Lobby extends DurableObject {
  constructor(c, env) { super(c, env); this.open = new Map(); }
  find(v) { const n = Date.now(); let b = null; for (const [k, r] of this.open) { if (n - r.t > 600e3) this.open.delete(k); else if (r.v === v && r.n < SEATS && (!b || r.n > b.n)) b = r; } if (!b) this.open.set((b = { code: code(), v, n: 0, t: n }).code, b); b.n++; return b.code; }
  news(k, v, n) { if (!n || n >= SEATS) this.open.delete(k); else this.open.set(k, { code: k, v, n, t: Date.now() }); }
}

// The judge believes the recording, not the number that came with it.
export class Judge extends DurableObject {
  constructor(c, env) { super(c, env); this.seen = new Map(); }
  busy(k, max) { const n = Date.now(); if (this.seen.size > 5000) this.seen.clear(); const q = (this.seen.get(k) || []).filter(t => n - t < 3600e3); if (q.length >= max) return true; q.push(n); this.seen.set(k, q); return false; }
  async fetch(req) {
    const me = req.headers.get('x-me'), ip = await hash(req.headers.get('x-ip') + day()); if (this.busy(me, 40) || this.busy(ip, 120)) return json({ e: 'slow' }, 429);
    const t = await req.text(); if (t.length > 900000) return json({ e: 'big' }, 413); let j; try { j = JSON.parse(t); } catch { return json({ e: 'bad' }, 400); } if (!j || typeof j !== 'object') return json({ e: 'bad' }, 400); if (j.v !== VERSION) return json({ e: 'old' }, 409);
    const daily = j.b === 'daily', board = this.env.BOARD.get(this.env.BOARD.idFromName('all')), claim = Math.round(+j.s) || 0, d = day(); if (daily && ((j.seed & 0xffff) !== seedOf(j.day) || ![d, day(Date.now() - 36e5)].includes(j.day))) return json({ e: 'day' }, 409);
    if (claim <= 0 || !await board.wants(daily ? 'daily' : 'score', me, claim, j.day)) return json({ e: 'low', ...await board.place(daily ? 'daily' : 'score', me, j.day) });
    this.check ||= rules(); let r = null; try { r = this.check(j, daily, 100000); } catch { } if (!r) return json({ e: 'false' }, 422);
    // only what was checked is kept, never the message as it came
    const rec = JSON.stringify({ seed: j.seed & 0xffff, car: j.car | 0, lane: 0, lite: j.lite ? 1 : 0, n: j.n | 0, fin: daily ? r.v / 1000 : 0, ev: r.ev, tc: [], top: r.top, a: j.a, t: '', q: 2, seen: r.seen, v: VERSION, b: daily ? 'daily' : 'score' });
    if (await board.copied(me, rec)) return json({ e: 'copy' }, 409);
    return json({ ok: 1, v: r.v, ...await board.put(daily ? 'daily' : 'score', me, { v: r.v, d: r.d || 0, car: Math.max(0, Math.min(99, j.car | 0)), hex: Math.max(0, Math.min(7, j.c | 0)), name: named(j.name) }, rec, j.day) });
  }
}
// Anyone may watch the drives on the table, so a drive that was only copied from there is not written under another name.
const inputs = s => { try { const j = JSON.parse(s), b = Uint8Array.from(atob(j.a), c => c.charCodeAt(0)), n = Math.min(j.n | 0, 100000), a = new Int16Array(n), f = new Uint8Array(n); let p = 0, g = 0, k = 0; for (let i = 0; i < n; i++) { const c = b[k++]; if (c === undefined) break; if (c) p += c - 121; else { g = b[k++] & 63; p = (b[k] << 8 | b[k + 1]) << 16 >> 16; k += 2; } a[i] = p; f[i] = g; } return { n, a, f, seed: j.seed, car: j.car }; } catch { return null; } };
const same = (x, y) => { const n = Math.min(x.n, y.n); let all = 0, eq = 0; if (n < 300) return false; for (let i = 0; i < n; i++) if (Math.abs(x.a[i]) > 5 || Math.abs(y.a[i]) > 5) { all++; if (Math.abs(x.a[i] - y.a[i]) < 4) eq++; } return all > 60 && eq / all > .95; };
export const seedOf = d => { let h = 2166136261; for (const c of 'night' + d) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 16) & 0xffff || 1; };

// One row for a driver in each table: of the day, of the week, of all time. For the daily track the shortest time wins.
export class Board extends DurableObject {
  constructor(c, env) {
    super(c, env); this.sql = c.storage.sql; this.sql.exec('CREATE TABLE IF NOT EXISTS best(k TEXT, id TEXT, w INTEGER, v INTEGER, d INTEGER, car INTEGER, c INTEGER, name TEXT, t INTEGER, rec TEXT, PRIMARY KEY(k, id)) WITHOUT ROWID'); this.sql.exec('CREATE INDEX IF NOT EXISTS best_w ON best(k, w DESC)'); this.sql.exec('CREATE TABLE IF NOT EXISTS recs(id TEXT PRIMARY KEY, t INTEGER, s TEXT)'); this.sql.exec('CREATE TABLE IF NOT EXISTS marks(rec TEXT PRIMARY KEY, seed INTEGER, car INTEGER, id TEXT) WITHOUT ROWID'); this.sql.exec('CREATE INDEX IF NOT EXISTS marks_s ON marks(seed, car)'); this.hot = new Map();
    if (!this.one('SELECT 1 FROM marks LIMIT 1')) this.sql.exec("INSERT OR IGNORE INTO marks SELECT r.id, json_extract(r.s, '$.seed'), json_extract(r.s, '$.car'), b.id FROM recs r JOIN best b ON b.rec = r.id");
    c.blockConcurrencyWhile(async () => { if (await c.storage.getAlarm() == null) await c.storage.setAlarm(Date.now() + 6 * 3600e3); });
  }
  keys(b, d) { return b === 'daily' ? ['daily:' + d] : ['s:all', 's:w' + week(), 's:d' + day()]; }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0]; }
  wants(b, id, v, d) { const w = b === 'daily' ? -v : v; return this.keys(b, d).some(k => { const r = this.one('SELECT w FROM best WHERE k=? AND id=?', k, id); return !r || w > r.w; }); }
  rank(k, w) { return 1 + this.one('SELECT COUNT(*) n FROM (SELECT 1 FROM best WHERE k=? AND w>? LIMIT 5000)', k, w).n; }
  place(b, id, d) { const o = {}; for (const [i, k] of this.keys(b, d).entries()) { const r = this.one('SELECT w FROM best WHERE k=? AND id=?', k, id); if (r) o[b === 'daily' ? 'day' : ['all', 'week', 'day'][i]] = this.rank(k, r.w); } return { place: o }; }
  copied(id, rec) { const x = inputs(rec); if (!x) return true; for (const r of this.sql.exec('SELECT r.s FROM marks m JOIN recs r ON r.id = m.rec WHERE m.seed=? AND m.car=? AND m.id<>? LIMIT 200', x.seed, x.car, id).toArray()) { const y = inputs(r.s); if (y && same(x, y)) return true; } return false; }
  put(b, id, r, rec, d) {
    const w = b === 'daily' ? -r.v : r.v, t = Date.now(), n = crypto.randomUUID(); let used = false;
    for (const k of this.keys(b, d)) { const o = this.one('SELECT w FROM best WHERE k=? AND id=?', k, id); if (o && o.w >= w) continue; used = true; this.sql.exec('INSERT OR REPLACE INTO best VALUES(?,?,?,?,?,?,?,?,?,?)', k, id, w, r.v, r.d, r.car, r.hex, r.name, t, n); this.hot.delete(k); }
    if (used) { this.sql.exec('INSERT INTO recs VALUES(?,?,?)', n, t, rec); { const q = JSON.parse(rec); this.sql.exec('INSERT INTO marks VALUES(?,?,?,?)', n, q.seed, q.car, id); } this.sql.exec('UPDATE best SET name=? WHERE id=?', r.name, id); } return this.place(b, id, d);
  }
  top(b, p, id) {
    const k = b === 'daily' ? 'daily:' + day() : p === 'day' ? 's:d' + day() : p === 'week' ? 's:w' + week() : 's:all', n = Date.now(); let h = this.hot.get(k);
    if (!h || n - h.t > 20000) { h = { t: n, L: this.sql.exec('SELECT id, v, d, car, c, name, rec FROM best WHERE k=? ORDER BY w DESC LIMIT 50', k).toArray() }; if (this.hot.size > 20) this.hot.clear(); this.hot.set(k, h); }
    const o = { list: h.L.map(r => ({ v: r.v, d: r.d, car: r.car, c: r.c, n: r.name, r: r.rec, me: id && r.id === id ? 1 : 0 })), day: day(), ver: VERSION }; if (id) { const m = this.one('SELECT v, w FROM best WHERE k=? AND id=?', k, id); if (m) o.me = { v: m.v, place: this.rank(k, m.w) }; } return o;
  }
  drive(id) { return this.one('SELECT s FROM recs WHERE id=?', id)?.s || null; }
  forget(id) { this.sql.exec('DELETE FROM recs WHERE id IN (SELECT rec FROM marks WHERE id=?)', id); this.sql.exec('DELETE FROM marks WHERE id=?', id); this.sql.exec('DELETE FROM recs WHERE id IN (SELECT rec FROM best WHERE id=?)', id); this.sql.exec('DELETE FROM best WHERE id=?', id); this.hot.clear(); }
  async alarm() { // yesterday's tables go, and so do drives that nobody can reach any more
    const old = Date.now() - 2 * 864e5; this.sql.exec("DELETE FROM best WHERE (k LIKE 'daily:%' OR k LIKE 's:d%') AND t<?", old); this.sql.exec("DELETE FROM best WHERE k LIKE 's:w%' AND k<>? AND t<?", 's:w' + week(), old); this.sql.exec("DELETE FROM best WHERE k='s:all' AND id NOT IN (SELECT id FROM best WHERE k='s:all' ORDER BY w DESC LIMIT 5000)"); this.sql.exec('DELETE FROM recs WHERE id NOT IN (SELECT rec FROM best)'); this.sql.exec('DELETE FROM marks WHERE rec NOT IN (SELECT id FROM recs)'); this.hot.clear(); await this.ctx.storage.setAlarm(Date.now() + 24 * 3600e3);
  }
}
