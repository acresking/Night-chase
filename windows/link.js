// The race between devices on one network, line for line the same talk as Link.java in the Android app: the host calls over UDP, the others answer with TCP. Nothing leaves the local network.
const net = require('net'), dgram = require('dgram'), os = require('os');
const PORT = 47653, MAX = 4096, GUESTS = 3, HELLO = 'NIGHTCHASE1 ';
const v4 = a => String(a || '').replace(/^::ffff:/, '');
const near = a => { a = v4(a); return /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a) || a === '::1' || /^fe[89ab]/i.test(a); };
const targets = () => { const l = ['255.255.255.255', '127.0.0.1']; for (const n of Object.values(os.networkInterfaces())) for (const a of n) if (a.family === 'IPv4' && !a.internal) { const i = a.address.split('.'), m = a.netmask.split('.'); l.push(i.map((q, k) => (+q & +m[k]) | (~+m[k] & 255)).join('.')); } return [...new Set(l)]; };
class Link {
  constructor(out) { this.out = out; this.gen = 0; this.peers = new Map(); this.open = []; }
  stop() { this.gen++; for (const f of this.open) try { f(); } catch { } this.open = []; for (const p of this.peers.values()) p.s.destroy(); this.peers.clear(); }
  fail(g) { if (g !== this.gen) return; this.stop(); this.out('close', 0, ''); }
  send(s) { if (typeof s !== 'string' || s.length >= MAX || s.includes('\n')) return; const news = s.startsWith('{"a"') || s.startsWith('{"s"'); for (const p of this.peers.values()) if (!(news && p.s.writableLength > 4096)) p.s.write(s + '\n'); } // a slow line skips positions, so they never arrive late
  talk(g, id, s, end) {
    const p = { s, heard: Date.now() }; let buf = '', over = false; this.peers.set(id, p); s.setNoDelay(true); s.setEncoding('utf8');
    const t = setInterval(() => { if (Date.now() - p.heard > 12000) s.destroy(); else s.write('\n'); }, 1000); // an empty line says "still here"; twelve silent seconds: the other side is gone
    const bye = () => { if (over) return; over = true; clearInterval(t); if (g !== this.gen || this.peers.get(id) !== p) return; this.peers.delete(id); end(); };
    s.on('data', d => { p.heard = Date.now(); buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const m = buf.slice(0, i); buf = buf.slice(i + 1); if (m.length > MAX) return s.destroy(); if (m && g === this.gen && !over) this.out('data', id, m); } if (buf.length > MAX) s.destroy(); });
    s.on('error', () => { }); s.on('end', () => s.destroy()); s.on('close', bye);
  }
  host() {
    this.stop(); const g = this.gen, srv = net.createServer(s => {
      let id = 0; if (g === this.gen && near(s.remoteAddress)) for (let i = GUESTS; i > 0; i--) if (!this.peers.has(i)) id = i; if (!id) { s.on('error', () => { }); s.destroy(); return; }
      this.talk(g, id, s, () => this.out('close', id, '')); s.write(`{"id":${id}}\n`); this.out('open', id, '');
    });
    srv.on('error', () => this.fail(g)); this.open.push(() => srv.close());
    srv.listen(0, '0.0.0.0', () => {
      if (g !== this.gen) return srv.close(); const m = Buffer.from(HELLO + srv.address().port), u = dgram.createSocket('udp4'); let shut = false; u.on('error', () => { }); this.open.push(() => { shut = true; u.close(); });
      u.bind(0, () => { if (shut) return; u.setBroadcast(true); const call = () => { if (!shut && this.peers.size < GUESTS) for (const a of targets()) u.send(m, PORT, a, () => { }); }; call(); const t = setInterval(call, 400); this.open.push(() => clearInterval(t)); });
    });
  }
  join() {
    this.stop(); const g = this.gen, u = dgram.createSocket({ type: 'udp4', reuseAddr: true }); let shut = false, busy = false; const close = () => { if (!shut) { shut = true; clearTimeout(t); u.close(); } }, t = setTimeout(() => this.fail(g), 20000);
    this.open.push(close); u.on('error', () => this.fail(g));
    u.on('message', (d, r) => {
      const m = /^NIGHTCHASE1 (\d{4,5})$/.exec(d.toString('latin1')), port = m && +m[1]; if (busy || shut || !m || port < 1024 || port > 65535 || !near(r.address)) return; busy = true;
      const s = net.connect({ host: r.address, port }), late = setTimeout(() => s.destroy(), 2500), no = () => { clearTimeout(late); busy = false; }; s.on('error', () => { }); s.once('close', no);
      s.once('connect', () => { s.off('close', no); clearTimeout(late); if (g !== this.gen || shut) return s.destroy(); close(); this.talk(g, 0, s, () => { this.stop(); this.out('close', 0, ''); }); this.out('open', 0, ''); });
    });
    u.bind(PORT);
  }
}
module.exports = { Link };
