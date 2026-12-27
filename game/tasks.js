// Missions while driving, some against the clock, and achievements that are kept between rounds.
'use strict';
{
const { step, reset, hurt } = Sim.prototype, up = (a, b) => s => Math.min(b, a + ((s - 1) / 4 | 0));
// key, text, how many at this stage, seconds (0: no clock), and for a running figure: how it is read
const LIST = [
  ['drift', 'דריפטים עם טורבו', up(2, 5), 0], ['drift', 'דריפטים עם טורבו', up(2, 4), 35], ['near', 'לעקוף צמוד', up(5, 10), 0], ['near', 'לעקוף צמוד', up(4, 7), 30], ['boom', 'לפוצץ רכב גדול בניטרו', up(1, 4), 0], ['kill', 'להפיל ניידות', up(2, 5), 0], ['kill', 'להפיל ניידות', up(1, 3), 45],
  ['jump', 'קפיצות', up(1, 3), 0], ['turn', 'פניות נקיות', up(1, 3), 0], ['smash', 'לרסק חפצים', up(5, 9), 0], ['nitro', 'לאסוף ניטרו', up(3, 6), 0], ['opp', 'לעקוף מול התנועה', up(2, 5), 0],
  ['speed', 'להגיע למהירות', s => Math.min(460, 380 + (s / 3 | 0) * 10), 30, g => g.v * 3.6], ['dist', 'לנסוע מטרים', () => 1200, 24, (g, q) => g.dist - q.d0], ['pts', 'לצבור נקודות', s => 2500 + Math.min(5, s / 3 | 0) * 500, 35, (g, q) => g.score - q.s0], ['clean', 'מטרים בלי לפגוע', s => 700 + Math.min(5, s / 3 | 0) * 100, 0, (g, q) => g.dist - Math.max(q.d0, g.hitD)], ['slide', 'שניות של דריפט', up(5, 9), 40, (g, q) => g.slideT - q.t0], ['combo', 'להגיע לכפול', s => Math.min(8, 4 + (s / 5 | 0)), 0, g => g.combo]
];
Object.assign(Sim.prototype, {
  reset(s) { this.RT = rngOf(s * 7 + 9); this.hitD = 0; this.slideT = 0; this.boomN = 0; this.lastK = []; this.goal = null; this.tasksN = 0; const r = reset.call(this, s); this.goal = null; return r; },
  hurt(n, z, s) { const h = this.hp, r = hurt.call(this, n, z, s); if (this.hp < h) this.hitD = this.dist; return r; },
  task() {
    const s = this.stage, first = !this.lastK.length, L = LIST.filter(q => !this.lastK.includes(q[0]) && !(q[3] && (this.noFork || s < 2)) && !(first && !['drift', 'near', 'combo'].includes(q[0]))), q = L[this.RT() * L.length | 0]; this.lastK = [...this.lastK, q[0]].slice(-4);
    this.goal = { k: q[0], text: q[1], need: q[2](s), have: 0, seen: 0, idle: 0, lim: q[3], left: q[3], f: q[4], d0: this.dist || 0, s0: this.score || 0, t0: this.slideT }; if (q[3]) this.on('clock');
  },
  won() { const g = this.goal; this.goal = null; this.stage++; this.tasksN++; this.points(g.lim ? 1500 : 1000); this.nitro = Math.min(100, this.nitro + 60); this.on('did', 'task'); if (g.lim) this.on('did', 'timed'); this.task(); this.on('stage', this.stage); },
  did(k) { if (this.dead) return; this.on('did', k); const g = this.goal; if (!g || g.f || g.k !== k) return; if (++g.have >= g.need) this.won(); },
  step(inp) {
    const r = step.call(this, inp), g = this.goal; if (this.script || this.dead) return r; if (this.dr && !this.y) this.slideT += STEP * this.slow; if (!g) return r;
    if (g.f) { g.have = Math.max(0, g.f(this, g)); if (g.have >= g.need) { this.won(); return r; } }
    if (g.have !== g.seen) { g.seen = g.have; g.idle = 0; } else if (!g.lim && (g.idle += STEP * this.slow) > 32) { this.on('note', { why: 'משימה חדשה' }); this.task(); return r; }
    if (g.lim) { const was = g.left; g.left -= STEP * this.slow; if (g.left <= 0) { this.on('late'); this.on('note', { why: 'נגמר הזמן! משימה חדשה' }); this.task(); } else if (g.left < 5 && Math.ceil(was) !== Math.ceil(g.left)) this.on('count'); } return r;
  }
});
}
// id, name, what to do, which figure, how much, 'run' when it has to happen in a single round
const FEATS = [
  ['drift1', 'מתחילים להחליק', 'דריפט ראשון עם טורבו', 'drift', 1], ['drift100', 'מלך הדריפט', '100 דריפטים עם טורבו', 'drift', 100], ['boom1', 'בום!', 'לפוצץ רכב גדול בניטרו', 'boom', 1], ['boom3', 'תגובת שרשרת', '3 פיצוצים בסיבוב אחד', 'boom', 3, 'run'], ['boom50', 'פירוטכנאי', '50 פיצוצים', 'boom', 50],
  ['kill10', 'בורח מקצועי', 'להפיל 10 ניידות בסיבוב אחד', 'kill', 10, 'run'], ['kill100', 'הסיוט של המשטרה', 'להפיל 100 ניידות', 'kill', 100], ['loop1', 'הראש למטה', 'להשלים את הלופ', 'loop', 1], ['train1', 'נוסע סמוי', 'לנסוע על גג של רכבת', 'train', 1], ['glass10', 'שביר, לזרוק בזהירות', 'לפרוץ 10 קירות זכוכית', 'glass', 10],
  ['near200', 'על המילימטר', '200 עקיפות צמודות', 'near', 200], ['speed', 'מהר מהצל', 'להגיע ל־450 קמ״ש', 'speed', 450, 'run'], ['run5', 'לילה ארוך', '5 ק״מ בסיבוב אחד', 'km', 5, 'run'], ['km100', 'נהג לילה', '100 ק״מ בסך הכול', 'km', 100], ['score50', 'אגדת רחוב', '50,000 נקודות בסיבוב אחד', 'score', 50000, 'run'],
  ['clean', 'בלי שריטה', '1.5 ק״מ ברצף בלי פגיעה', 'clean', 1500, 'run'], ['task5', 'איש המשימות', '5 משימות בסיבוב אחד', 'task', 5, 'run'], ['timed10', 'נגד השעון', '10 משימות עם זמן', 'timed', 10], ['in2', 'דרך השמשה', '2 ק״מ מתוך הרכב בסיבוב אחד', 'inkm', 2, 'run'], ['win1', 'אלוף השכונה', 'לנצח מרוץ בין טלפונים', 'win', 1]
];
class Feats {
  constructor(store, say) { this.store = store; this.say = say; const s = store.get('feats', null); this.sum = s && s.sum || {}; this.got = s && s.got || {}; this.run = {}; this.q = []; }
  save() { this.store.set('feats', { sum: this.sum, got: this.got }); }
  fresh() { this.run = {}; }
  add(k, n = 1) { this.sum[k] = (this.sum[k] || 0) + n; this.run[k] = (this.run[k] || 0) + n; this.look(k); }
  max(k, v) { if (v > (this.run[k] || 0)) { this.run[k] = v; if (v > (this.sum[k] || 0)) this.sum[k] = v; this.look(k); } }
  have(f) { return this.got[f[0]] ? f[4] : Math.min(f[4], (f[5] ? this.run : this.sum)[f[3]] || 0); }
  look(k) { for (const f of FEATS) if (f[3] === k && !this.got[f[0]] && this.have(f) >= f[4]) { this.got[f[0]] = 1; this.save(); this.say(f); } }
  get count() { return FEATS.filter(f => this.got[f[0]]).length; }
}
