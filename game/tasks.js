// Missions while driving, some against the clock, and achievements that are kept between rounds.
'use strict';
{
const { step, reset, hurt } = Sim.prototype, up = (a, b) => s => Math.min(b, a + ((s - 1) / 4 | 0));
// key, text, how many at this stage, seconds (0: no clock), and for a running figure: how it is read
const LIST = [['flip', 'סלטות באוויר', up(1, 3), 0], 
  ['drift', 'דריפטים עם טורבו', up(2, 5), 0], ['drift', 'דריפטים עם טורבו', up(2, 4), 35], ['near', 'לעקוף צמוד', up(5, 10), 0], ['near', 'לעקוף צמוד', up(4, 7), 30], ['boom', 'לפוצץ רכב גדול בניטרו', up(1, 4), 0], ['kill', 'להפיל ניידות', up(2, 5), 0], ['kill', 'להפיל ניידות', up(1, 3), 45],
  ['jump', 'קפיצות', up(1, 3), 0], ['turn', 'פניות נקיות', up(1, 3), 0], ['smash', 'לרסק חפצים', up(5, 9), 0], ['nitro', 'לאסוף ניטרו', up(3, 6), 0], ['opp', 'לעקוף מול התנועה', up(2, 5), 0],
  ['speed', 'להגיע למהירות', s => Math.min(460, 380 + (s / 3 | 0) * 10), 30, g => g.v * 3.6], ['dist', 'לנסוע מטרים', () => 1200, 24, (g, q) => g.dist - q.d0], ['pts', 'לצבור נקודות', s => 2500 + Math.min(5, s / 3 | 0) * 500, 35, (g, q) => g.score - q.s0], ['clean', 'מטרים בלי לפגוע', s => 700 + Math.min(5, s / 3 | 0) * 100, 0, (g, q) => g.dist - Math.max(q.d0, g.hitD)], ['slide', 'שניות של דריפט', up(5, 9), 40, (g, q) => g.slideT - q.t0], ['combo', 'להגיע לכפול', s => Math.min(8, 4 + (s / 5 | 0)), 0, g => g.combo]
];
Object.assign(Sim.prototype, {
  reset(s) { this.RT = rngOf(s * 7 + 9); this.hitD = 0; this.slideT = 0; this.boomN = 0; this.lastK = []; this.goal = null; this.tasksN = 0; const r = reset.call(this, s); this.goal = null; return r; },
  hurt(n, z, s) { const h = this.hp, r = hurt.call(this, n, z, s); if (this.hp < h) this.hitD = this.dist; return r; },
  task() {
    const s = this.stage, first = !this.lastK.length, L = LIST.filter(q => !(q[0] === 'kill' && !this.wanted) && (this.moto ? !['kill', 'boom'].includes(q[0]) : q[0] !== 'flip') && !this.lastK.includes(q[0]) && !(q[3] && (this.noFork || s < 2)) && !(first && !['drift', 'near', 'combo'].includes(q[0]))), q = L[this.RT() * L.length | 0]; this.lastK = [...this.lastK, q[0]].slice(-4);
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
  ['clean', 'בלי שריטה', '1.5 ק״מ ברצף בלי פגיעה', 'clean', 1500, 'run'], ['task5', 'איש המשימות', '5 משימות בסיבוב אחד', 'task', 5, 'run'], ['timed10', 'נגד השעון', '10 משימות עם זמן', 'timed', 10], ['in2', 'דרך השמשה', '2 ק״מ מתוך הרכב בסיבוב אחד', 'inkm', 2, 'run'], ['win1', 'אלוף השכונה', 'לנצח מרוץ בין טלפונים', 'win', 1],
  ['gey1', 'מקלחת חמה', 'לעוף באוויר מגייזר ביוב', 'geyser', 1], ['gey3', 'מעלית מים', '3 גייזרים בסיבוב אחד', 'geyser', 3, 'run'], ['gey30', 'שרברב מוסמך', '30 גייזרים', 'geyser', 30], ['tractor1', 'עונת הקציר', 'להעיף טרקטור', 'hit_tractor', 1], ['ice5', 'נמס בלב', 'להעיף 5 אוטו גלידה', 'hit_ice', 5], ['tank3', 'מחירי הדלק', 'לפוצץ 3 מכליות דלק', 'hit_tank', 3], ['moto10', 'המשלוח מתעכב', 'להעיף 10 שליחים על קטנוע', 'hit_moto', 10], ['limo3', 'שטיח אדום', 'להעיף 3 לימוזינות', 'hit_limo', 3], ['garb5', 'יום פינוי', 'להעיף 5 משאיות אשפה', 'hit_garb', 5],
  ['jump50', 'רגליים באוויר', '50 קפיצות', 'jump', 50], ['turn50', 'מכיר כל רחוב', '50 פניות נקיות', 'turn', 50], ['smash200', 'פיל בחנות', 'לרסק 200 חפצים', 'smash', 200], ['opp50', 'נגד הזרם', '50 עקיפות מול התנועה', 'opp', 50], ['rail20', 'קרון הבא', '20 נסיעות על גגות רכבת', 'train', 20], ['fix20', 'קופת חולים', 'לאסוף 20 ערכות תיקון', 'fix', 20], ['pit10', 'לקוח קבוע', '10 ביקורים במוסך', 'pit', 10], ['quiet', 'אזרח למופת', '2 ק״מ מתחילת הסיבוב בלי אף עבירה', 'quiet', 2000, 'run'], ['heat5', 'מבוקש מספר 1', 'להגיע ל־5 כוכבי משטרה', 'heat', 5, 'run'],
  ['run12', 'עד הזריחה', '12 ק״מ בסיבוב אחד', 'km', 12, 'run'], ['km500', 'הכביש הוא הבית', '500 ק״מ בסך הכול', 'km', 500], ['score150', 'שם על כל קיר', '150,000 נקודות בסיבוב אחד', 'score', 150000, 'run'], ['sup10', 'עד הטיפה האחרונה', '10 הפעלות של סופר ניטרו', 'super', 10], ['race5', 'חבורת לילה', 'לסיים 5 מרוצים עם חברים', 'race', 5], ['win10', 'אין יריבים', 'לנצח 10 מרוצים', 'win', 10],
  ['bike5', 'גלגל אחורי', 'להפיל 5 אופנועי משטרה', 'bike', 5], ['bike50', 'סוף משמרת', 'להפיל 50 אופנועי משטרה', 'bike', 50], ['bot1', 'האדם ניצח', 'לנצח במרוץ נגד בוטים', 'botwin', 1], ['bot3', 'חכם מהמכונה', 'לנצח 3 בוטים ברמה קשה', 'bothard', 1],
  ['cut10', 'מכיר כל סמטה', 'לעבור ב־10 דרכי קיצור', 'cut', 10], ['combo8', 'בלי להוריד רגל', 'להגיע לכפול 8', 'combo', 8, 'run'], ['speed550', 'שובר את המד', 'להגיע ל־550 קמ״ש', 'speed', 550, 'run'], ['slide30', 'סחרחורת', '30 שניות של דריפט בסיבוב אחד', 'slide', 30, 'run'], ['task50', 'עובד החודש', '50 משימות', 'task', 50], ['bot10', 'מלך המכונות', 'לנצח 10 מרוצים נגד בוטים', 'botwin', 10], ['far1', 'מרתון', 'לסיים מרוץ של 8 ק״מ', 'far', 1], ['dense1', 'סלאלום', 'לנצח מרוץ עם הרבה הפרעות', 'dense', 1],
  ['wheel1', 'על גלגל אחד', 'ווילי ראשון עם טורבו', 'wheel', 1], ['flip1', 'עולם הפוך', 'סלטה ראשונה באופנוע', 'flip', 1], ['flip2x', 'סחרחורת כפולה', 'סלטה כפולה', 'flip2', 1], ['flip50', 'אקרובט', '50 סלטות', 'flip', 50],
  // and those nobody brags about
  ['dead1', 'אופס', 'להרוס את הרכב', 'dead', 1, 0, 'bad'], ['dead50', 'לקוח של המגרסה', 'להרוס 50 רכבים', 'dead', 50, 0, 'bad'], ['quick1', 'זה היה קצר', 'להרוס את הרכב ב־15 השניות הראשונות', 'quick', 1, 0, 'bad'], ['last1', 'פנס אחורי', 'לסיים מרוץ במקום האחרון', 'last', 1, 0, 'bad'], ['last10', 'העיקר ההשתתפות', 'לסיים אחרון 10 פעמים', 'last', 10, 0, 'bad'],
  ['ped10', 'רישיון נשלל', 'לפגוע ב־10 הולכי רגל', 'ped', 10, 0, 'bad'], ['fell5', 'לא ראיתי את הבור', 'ליפול 5 פעמים', 'fell', 5, 0, 'bad'], ['wrong1', 'מה זה התמרור הזה?', 'לנסוע בכיכר נגד הכיוון', 'wrong', 1, 0, 'bad'], ['oil10', 'קליפת בננה', 'להחליק על שמן 10 פעמים', 'oil', 10, 0, 'bad'], ['hits30', 'מגנט לצרות', '30 פגיעות בסיבוב אחד', 'hits', 30, 'run', 'bad'], ['tip5', 'גבוה מדי', 'לאבד שיווי משקל בווילי 5 פעמים', 'tip', 5, 0, 'bad'], ['head1', 'בשביל זה יש קסדה', 'לנחות על הראש', 'head', 1, 0, 'bad']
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
