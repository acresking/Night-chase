// The rules of the game, taken from the game itself without the picture, so the server can drive a recording again.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), D = process.env.GAME || [path.join(here, '../night-chase'), path.join(here, '../game')].find(d => fs.existsSync(path.join(d, 'index.html')));
const html = fs.readFileSync(path.join(D, 'index.html'), 'utf8'), skip = /^(words|lang|three\.min|storm|sound|music|samples|ears|tilt|cine|places|online|game|pad)\.js$/;
const list = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !skip.test(f)), read = f => fs.readFileSync(path.join(D, f), 'utf8'), on = read('online.js');
const v = /NET_V = '([^']+)'/.exec(on)[1], bad = /RUDE = (\[[\s\S]*?\]);/.exec(on)[1];
fs.writeFileSync(path.join(here, 'src/rules.js'), `// made by build.js: do not edit
export const VERSION = ${JSON.stringify(v)}, RUDE = ${bad};
export function rules() {
  const U = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () { } : U, apply: () => U, construct: () => U, set: () => true });
  const THREE = U, document = U, performance = { now: () => 0 }, LOOK = { now: 'en', subs: [], words() { } }, tr = (s, ...v) => Array.isArray(s) ? s.join('') : s, window = {};
${list.map(f => `// ---- ${f}\n` + read(f).replace(/^'use strict';/m, '')).join('\n;\n')}
;
  for (const k of Object.getOwnPropertyNames(GB.prototype)) if (k !== 'constructor') GB.prototype[k] = function () { return k === 'geo' || k === 'smooth' ? U : this; };
  const e = new Proxy({ lite: 0, parts: [{}], fires: [] }, { get: (t, k) => k in t ? t[k] : U, set: (t, k, v) => (t[k] = v, true) }), base = new Sim(e, 7);
  base.part = { wing: { at: [0, 1, 1] }, bump: { at: [0, 1, 1] }, mL: { at: [-1, 1, 0] }, mR: { at: [1, 1, 0] } };
  // drive it again: what the driver did goes in, the score comes out
  return function check(j, daily, max) {
    if (typeof j.a !== 'string' || !/^[\\w+/=-]*$/.test(j.a)) return null; const seen = !daily && Array.isArray(j.seen) ? j.seen.filter(s => typeof s === 'string' && s.length < 16).slice(0, 60) : [], r = Rec.open(JSON.stringify(j), { race: daily ? 1 : 0, rules: [1, 1, 1], far: 0, seen, lane: LANE[0] }, max);
    if (!r || r.tc.length) return null; e.lite = r.lite; const G = shade(base); G.on = () => { }; begin(G, r); let k = 0, best = 0;
    for (let i = 0; i < r.n; i++) {
      while (k < r.ev.length && r.ev[k][0] <= i) { const [, q, v] = r.ev[k++]; if (q === 'v' ? true /* a wreck ends the drive, on the track of the day too */ : q === 'g' ? v : q !== 'j' && !(q === 'r' && !v)) return null; act(G, q, v); }
      G.step(r.at(i)); best = G.score; if (daily) { if (G.S - G.s0 + (G.loop || 0) >= LENS[1]) return { v: Math.round((i + 1) * STEP * 1000), n: i + 1, ev: r.ev, top: r.top, seen }; } else if (G.dead > 2) break;
    }
    return daily ? null : { v: Math.round(best), d: Math.round(G.dist), n: r.n, ev: r.ev, top: r.top, seen };
  };
}
`); console.log('rules', v, list.length, 'files,', fs.statSync(path.join(here, 'src/rules.js')).size, 'bytes');
