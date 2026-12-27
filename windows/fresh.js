// A new version of the game itself, without installing again: the game's files come from its page on GitHub, are checked
// against the sum written there, and are used from the next start. If they do not start twice, the built-in ones return.
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const FROM = process.env.NIGHTCHASE_FROM || 'https://raw.githubusercontent.com/acresking/Night-chase/main/', SHELL = 1; // SHELL grows when the program around the game must change too
let root = '', own = '0', cur = '0', seen = null, busy = false;
const newer = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((A[i] || 0) !== (B[i] || 0)) return (A[i] || 0) > (B[i] || 0); return false; };
const mark = () => { try { return JSON.parse(fs.readFileSync(path.join(root, 'now.json'), 'utf8')); } catch { return null; } }, put = o => fs.writeFileSync(path.join(root, 'now.json'), JSON.stringify(o));
const load = async (f, max) => { const { net } = require('electron'), r = await net.fetch(new URL(f, FROM).href, { cache: 'no-store' }); if (!r.ok) throw 0; const b = Buffer.from(await r.arrayBuffer()); if (b.length > max) throw 0; return b; };
module.exports = {
  pick(data, v) { root = path.join(data, 'update'); own = cur = v; const m = mark(); if (!m || !/^[\d.]+$/.test(m.v) || !newer(m.v, v) || m.shell > SHELL || m.tries >= 2) return null; const d = path.join(root, m.v); if (!fs.existsSync(path.join(d, 'index.html'))) return null; try { put({ ...m, tries: (m.tries || 0) + 1 }); } catch { return null; } cur = m.v; return d; },
  fine() { const m = mark(); if (m && m.v === cur && m.tries) try { put({ ...m, tries: 0 }); for (const f of fs.readdirSync(root)) if (/^[\d.]+$/.test(f) && f !== cur) fs.rmSync(path.join(root, f), { recursive: true, force: true }); } catch { } },
  async check(say) { try { const j = JSON.parse((await load('version.json', 65536)).toString('utf8')), m = j.pc; if (m && newer(j.v, cur) && m.shell <= SHELL) { seen = { ...m, v: String(j.v) }; const w = mark(); say(w && w.v === seen.v && !w.tries ? 'ready' : 'new', JSON.stringify({ v: seen.v })); } else { seen = null; say('none', ''); } } catch { say('fail', ''); } },
  async get(say) {
    if (busy || !seen) return; busy = true; try {
      say('load', 5); if (!/^[\w./-]+$/.test(seen.file) || seen.file.includes('..') || !/^[\d.]+$/.test(seen.v)) throw 0; const b = await load(seen.file, 30e6); say('load', 80); if (crypto.createHash('sha256').update(b).digest('hex') !== seen.sha256) throw 0;
      const o = JSON.parse(zlib.gunzipSync(b, { maxOutputLength: 60e6 }).toString('utf8')), d = path.join(root, seen.v), t = d + '.new'; fs.rmSync(t, { recursive: true, force: true }); fs.mkdirSync(t, { recursive: true }); for (const [n, s] of Object.entries(o)) { if (!/^[\w-][\w.-]*$/.test(n)) throw 0; fs.writeFileSync(path.join(t, n), Buffer.from(s, 'base64')); } if (!fs.existsSync(path.join(t, 'index.html'))) throw 0;
      fs.rmSync(d, { recursive: true, force: true }); fs.renameSync(t, d); put({ v: seen.v, shell: seen.shell, tries: 0 }); say('ready', '');
    } catch { say('fail', ''); } finally { busy = false; }
  }
};
