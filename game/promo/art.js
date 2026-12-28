// The pictures for the shops: every one is drawn by the game's own engine. make.js reads the sizes, the page draws.
const ART = {
  // Google Play
  'play-feature': { w: 1024, h: 500, lay: 'wide' },
  // Steam
  'steam-header': { w: 920, h: 430, lay: 'wide' }, 'steam-small': { w: 462, h: 174, lay: 'strip' }, 'steam-main': { w: 1232, h: 706, lay: 'wide' }, 'steam-vertical': { w: 748, h: 896, lay: 'tall' }, 'steam-library': { w: 600, h: 900, lay: 'tall' }, 'steam-library-hero': { w: 3840, h: 1240, lay: 'none', plain: 1 }, 'steam-background': { w: 1438, h: 810, lay: 'back', plain: 1 }, 'logo': { w: 1280, h: 720, lay: 'logo', clear: 1 },
  // Epic Games and itch.io
  'epic-landscape': { w: 2560, h: 1440, lay: 'wide' }, 'epic-portrait': { w: 1200, h: 1600, lay: 'tall' }, 'itch-cover': { w: 630, h: 500, lay: 'box' }
};
const VIEWS = { police: [5, .45], trains: [8, .75], loop: [10, .95], race: [18, .75], drift: [2, 1.35], tower: [7, 1.45], snow: [12.5, .6], wheelie: [14, 1.25], boom: [6, .5], cabin: [19, .55] };
for (const k in VIEWS) { ART['shot-' + k] = { w: 1920, h: 1080, shot: k }; ART['phone-' + k] = { w: 1080, h: 1920, shot: k }; }
if (typeof module !== 'undefined' && typeof window === 'undefined') module.exports = { ART };
else (() => {
  const { T, DIR } = TR, SC = { police: [48210, 6, 4], trains: [24350, 4, 2], loop: [31880, 5, 2], race: [0, 1, 0], drift: [16740, 3, 1], tower: [37460, 4, 3], snow: [52930, 4, 1], wheelie: [21090, 4, 0], boom: [44600, 8, 5], cabin: [19420, 3, 1] };
  const css = `#ar{position:fixed;inset:0;z-index:100;visibility:visible;color:#fff;font-family:Rubik,sans-serif;direction:${T('rtl', 'ltr')}}#ar *{visibility:visible}#ar h1{position:absolute;margin:0;font-weight:900;line-height:.84;letter-spacing:-.03em;text-shadow:0 0 .55em #ff2b4570,0 .04em .22em #000c;font-size:var(--s)}#ar h1,#ar h1 b{transform:none!important;animation:none!important}#ar h1 b{display:block;margin:0;padding:0;color:#fff;font-size:1em}#ar h1 b+b{color:#ff4258}#ar.one h1 b{display:inline}#ar.one h1{white-space:nowrap}#ar .sh{position:absolute;inset:0}`;
  window.art = async n => {
    await document.fonts.load('800 40px Rubik', 'מלון 24/7'); await document.fonts.load('900 40px Rubik', 'מלון'); if (!TR.on) TR.stage(); TR.D.style.display = 'none'; const q = ART[n]; let A = document.getElementById('ar'); if (!A) { const s = document.createElement('style'); s.textContent = css; document.head.append(s); A = document.createElement('div'); A.id = 'ar'; document.body.append(A); } A.innerHTML = ''; A.className = '';
    if (q.shot) { const [b, t] = VIEWS[q.shot], [sc, co, he_] = SC[q.shot]; TR.still(b, t, { play: 1, hud: 1, g: G => { G.score = sc; G.combo = co; G.heat = he_; if (b !== 5) G.nitro = 64; }, set: G => { G.score = sc; G.combo = co; } }); return; }
    const W = innerWidth, H = innerHeight, r = W / H, L = q.lay;
    if (L === 'logo') { document.documentElement.style.background = document.body.style.background = 'transparent'; for (const e of document.querySelectorAll('body>*')) if (e !== A) e.style.display = 'none'; }
    else { // the chase, from in front: the car, and the police close behind it
      const { G, E } = TR; G.film = false; TR.fresh(12, '#d01212', 1); TR.street(4, 170); TR.folk(8); TR.go(80); const N = [];
      for (const s of [1, -1]) { const o = G.cop(s) || G.ents[G.ents.length - 1]; o.mood = 9; o.hp = 1; N.push(o); } const put = () => { const at = L === 'tall' ? [[-1.1, -8], [4.3, -6.5]] : [[-1, -8], [4.9, -5.5]]; N.forEach((o, i) => { if (o.wreck) return; o.a = G.S + at[i][1]; o.x = G.x + at[i][0] * (L === 'none' ? 1 : DIR); o.v = G.v; }); };
      for (let i = 0; i < 34; i++) { put(); TR.go(1, () => ({ aim: 1, nitro: i > 10 })); } put(); G.film = true; G.place(); G.shake = 0;
      const d = DIR; if (L === 'tall') TR.cam(34 / 1.42, [G.x - 2.9 * d, .62, -10.4], [G.x + .15 * d, 2.15, 0], .03 * d); else if (L === 'none') TR.cam(23, [G.x - 3.4, .7, -11], [G.x + .1, 1.15, 0], .02); else if (L === 'back') TR.cam(50, [G.x - 3, 5.2, -9], [G.x, 3.8, 6], 0); else if (L === 'box') TR.cam(33, [G.x - 3.1 * d, .62, -9.6], [G.x - .1 * d, 1.75, 0], .03 * d); else TR.cam(L === 'strip' ? 22 : 29, [G.x - 3.3 * d, .62, -9.4], [G.x - (L === 'strip' ? 3.2 : 2.35) * d, L === 'strip' ? .95 : 1.05, 0], .02 * d);
      E.draw(6); P[0].h.hidden = true; E.r.getContext().finish();
    }
    const side = T('right', 'left'), M = L === 'tall' || L === 'box'; if (L === 'none') return; if (L === 'back') { A.innerHTML = '<div class="sh" style="background:linear-gradient(#050817cc,#050817e6)"></div>'; return; }
    const s = L === 'logo' ? W * T(.27, .25) : L === 'strip' ? H * T(.47, .42) : L === 'tall' ? W * T(.31, .27) : L === 'box' ? W * T(.172, .15) : W * (r > 2.1 ? T(.165, .145) : T(.15, .13));
    A.style.setProperty('--s', s + 'px'); A.innerHTML = (L === 'logo' ? '' : `<div class="sh" style="background:${M ? 'linear-gradient(#050817f0,#05081799 26%,#05081700 48%)' : `linear-gradient(to ${T('left', 'right')},#050817e8,#05081799 34%,#05081700 62%)`}"></div>`) + `<h1><b>${tr('מרדף')}</b> <b>${tr('לילה')}</b></h1>`; if (L === 'box') A.className = 'one'; const h = A.lastElementChild;
    if (M) { h.style.left = h.style.right = 0; h.style.textAlign = 'center'; h.style.top = (L === 'box' ? .075 : .055) * H + 'px'; } else if (L === 'logo') { h.style.left = h.style.right = 0; h.style.textAlign = 'center'; h.style.top = (H - s * 1.75) / 2 + 'px'; } else { h.style[side] = W * .055 + 'px'; h.style.top = (H - s * 1.72) / 2 + 'px'; }
  };
})();
