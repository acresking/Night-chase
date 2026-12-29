// The motorcycle: a superbike with a rider. It leans into every bend, and where a car drifts it pulls a wheelie.
'use strict';
const MOTO = 6, MR = .4, isMoto = n => n >= MOTO; // the first of them; the radius of a wheel
// front and back wheel, how wide they are, what they look like, where the exhaust ends
const BIKES = [{ n: ['להב', 'סופרבייק'], f: -.98, b: .92, w: [.24, .16], s: 0, x: [.25, .56, 1.02] }, { n: ['סלעית', 'אופנוע שטח'], f: -1.06, b: .92, w: [.2, .14], s: 1, x: [.2, .9, 1.0] }, { n: ['רעם שחור', 'צ׳ופר'], f: -1.42, b: .92, w: [.34, .18], s: 2, x: [.27, .34, 1.25] }, { n: ['פוטון', 'אופנוע עתידני'], f: -1.12, b: 1.02, w: [.3, .24], s: 3, x: [.12, .74, 1.24] }];
BIKES.forEach((q, i) => { CARS[MOTO + i] = q.n; HERO[MOTO + i] = {}; });
// how the car stands for the others: the drift angle, and for a motorcycle how high the front wheel is or how far a flip has come
const pose = G => !G.moto ? G.da : G.flip > .01 ? G.flip % 6.2832 : Math.max(0, G.wa);
{
const S2 = [-1, 1], SUIT = [.028, .03, .038], G2 = { gloss: .92 }, GOLD = [.62, .42, .1], DK = [.03, .032, .036];
// a round body along a line of points [x, y, z, half width, half height]
function loft(b, T, k, o = {}, n = 10) {
  const A = new THREE.Vector3(...T[0]), B = new THREE.Vector3(...T[T.length - 1]), d = B.clone().sub(A).normalize(), u = new THREE.Vector3(0, 1, 0).cross(d); if (u.length() < .01) u.set(1, 0, 0); u.normalize(); const v = d.clone().cross(u);
  const p = (t, i) => { const a = i / n * 6.2832, c = Math.cos(a) * t[3], s = Math.sin(a) * t[4]; return [t[0] + u.x * c + v.x * s, t[1] + u.y * c + v.y * s, t[2] + u.z * c + v.z * s]; };
  for (let j = 0; j < T.length - 1; j++) for (let i = 0; i < n; i++) { const [q, w] = typeof k === 'function' ? k(j, i) : [k, o]; b.quad(p(T[j], i), p(T[j], i + 1), p(T[j + 1], i + 1), p(T[j + 1], i), q, w || o); } return b;
}
const limb = (b, a, c, r, q, k, o) => loft(b, [[...a, r * .55, r * .55], [...a.map((v, i) => lerp(v, c[i], .06)), r, r], [...a.map((v, i) => lerp(v, c[i], .4)), r * 1.08, r * 1.08], [...a.map((v, i) => lerp(v, c[i], .94)), q, q], [...c, q * .55, q * .55]], k, o, 8);
const mirrors = (b, x, y, z) => [-1, 1].map(s => { const m = new GB(); m.beam([-s * .1, -.08, .04], [0, 0, 0], .014, BLK).box(0, .015, 0, .15, .075, .05, BLK, { gloss: .9, ry: s * .2 }); return [m.geo(), [s * x, y, z]]; });
// the rider: hips, shoulders, head, hands, knees and feet; tall: how the head is held
function rider(b, Y, p, look = 0) {
  const st = [Y, { gloss: .5 }], su = [SUIT, { gloss: .45 }], [H, S, E] = [p.hip, p.sh, p.head], m = t => [0, lerp(H[0], S[0], t), lerp(H[1], S[1], t)];
  loft(b, [[0, H[0] - .04, H[1] + .06, .08, .06], [...m(.05), .18, .13], [...m(.45), .19, .13], [...m(.86), .24, .15], [...m(1.05), .21, .12], [...m(1.18), .1, .08]], (j, i) => j === 3 || j === 2 && (i === 2 || i === 7) ? st : su);
  if (!look) loft(b, [[0, S[0] + .1, S[1] + .24, .03, .03], [0, S[0] + .16, S[1] + .12, .09, .06], [0, S[0] + .2, S[1] - .02, .09, .07], [0, S[0] + .2, S[1] - .1, .05, .05]], SUIT, { gloss: .5 }, 8);
  const [y, z] = E, t = p.nod || 0; loft(b, [[0, y, z + .22, .05, .05], [0, y + .01, z + .18, .13, .13], [0, y + .02, z + .08, .165, .17], [0, y + .01 - t * .3, z - .04, .165, .165], [0, y - .02 - t, z - .14, .12, .12], [0, y - .05 - t, z - .19, .05, .05]], (j, i) => j > 2 && i > 0 && i < 5 ? [[.02, .03, .05], { gloss: 1 }] : i === 2 || i === 7 ? [[.9, .9, .92], { gloss: .95 }] : [look === 2 ? BLK : Y, { gloss: .95 }]);
  if (look === 1) b.box(0, y + .16, z - .16, .24, .02, .2, Y, { gloss: .8, rx: .2 }).box(0, y - .1, z - .17, .16, .09, .08, [.9, .9, .92], { gloss: .8 });
  for (const s of S2) { const f = q => [s * q[0], q[1], q[2]], e = f(p.elbow), h = f(p.hand), k = f(p.knee), t = f(p.foot), sh = [s * .23, S[0] - .03, S[1] + .02];
    limb(b, sh, e, .075, .06, ...st); limb(b, e, h, .06, .045, ...su); b.box(h[0], h[1], h[2] - .03, .1, .075, .09, [.1, .1, .11], { gloss: .4 }); limb(b, [s * .12, H[0] + .02, H[1] - .04], k, .105, .08, ...su); limb(b, k, t, .08, .055, ...su);
    b.box(k[0] + s * .012, k[1] + .02, k[2] - .04, .1, .13, .1, Y, { gloss: .5, rx: .4 }).box(t[0], t[1] - .02, t[2] - .04, .1, .11, .27, [.05, .05, .055], { gloss: .6, rx: p.toe ?? .25 }).box(t[0], t[1] + .13, t[2] + (k[2] - t[2]) * .3, .11, .2, .12, [.05, .05, .055], { rx: (t[2] - k[2]) * 1.6, gloss: .6 }); }
}
const plate = (b, y, z) => b.box(0, y, z, .2, .15, .015, [.85, .8, .5], { rx: -.3, glow: .2 });
const BUILD = [
  (b, F, W, Y) => {
    const Mf = -.98, Mb = .92;
  // fairing, tank and tail
  b.hull([[-1.16, [[.02, .84], [.09, .86], [.12, .93], [.09, .99], [.02, 1.01]]], [-.95, [[.05, .84], [.18, .86], [.23, .98], [.18, 1.1], [.05, 1.14]]], [-.64, [[.07, .74], [.24, .78], [.29, .95], [.24, 1.1], [.07, 1.14]]]], Y, G2);
  b.hull([[-.62, [[.05, .5], [.2, .56], [.28, .8], [.26, 1.0], [.08, 1.08]]], [-.42, [[.06, .3], [.22, .38], [.28, .68], [.24, .92], [.07, 1.0]]], [-.05, [[.06, .24], [.21, .3], [.26, .56], [.22, .78], [.06, .84]]], [.24, [[.05, .27], [.16, .33], [.19, .5], [.15, .64], [.05, .68]]]], (j, i) => Y, G2);
  b.hull([[-.46, [[.04, .86], [.15, .9], [.2, 1.02], [.13, 1.14], [.03, 1.16]]], [-.2, [[.05, .84], [.21, .9], [.25, 1.05], [.16, 1.2], [.04, 1.22]]], [.1, [[.05, .8], [.15, .86], [.17, .98], [.11, 1.09], [.03, 1.11]]], [.24, [[.04, .8], [.1, .84], [.12, .92], [.08, .98], [.02, 1.0]]]], Y, G2);
  b.hull([[.12, [[.04, .8], [.13, .84], [.16, .9], [.12, .94], [.03, .95]]], [.6, [[.04, .84], [.14, .88], [.17, .95], [.12, 1.0], [.03, 1.01]]]], BLK, { gloss: .25 });
  b.hull([[.56, [[.03, .84], [.12, .88], [.16, .98], [.11, 1.07], [.03, 1.08]]], [.9, [[.03, .94], [.1, .97], [.13, 1.06], [.09, 1.13], [.02, 1.14]]], [1.2, [[.01, 1.07], [.05, 1.08], [.07, 1.12], [.04, 1.15], [.01, 1.16]]]], Y, G2);
  b.hull([[-1.0, [[.17, 1.06], [.15, 1.09], [.1, 1.12], [.03, 1.13]]], [-.82, [[.21, 1.1], [.19, 1.2], [.12, 1.28], [.03, 1.3]]], [-.66, [[.21, 1.13], [.2, 1.26], [.13, 1.36], [.03, 1.39]]]], GLS, { gloss: 1 });
  // engine, frame, swinging arm, chain, exhaust
  b.box(0, .5, .1, .3, .36, .5, DK, { gloss: .7 }).box(0, .34, -.1, .3, .2, .5, [.06, .062, .07], { gloss: .8 }).beam([0, 1.12, -.62], [0, 1.06, -.5], .06, DK).box(0, .62, -.6, .3, .32, .05, [.02, .02, .022]);
  for (const s of S2) {
    b.beam([s * .15, 1.0, -.55], [s * .19, .6, .36], .038, [.3, .31, .34], G2).beam([s * .15, .56, .3], [s * .13, MR, Mb], .036, [.3, .31, .34], G2).box(s * .135, MR, Mb, .05, .09, .13, GOLD, G2).beam([s * .12, 1.16, -.66], [s * .115, MR, Mf], .032, GOLD, G2).box(s * .13, MR, Mf, .05, .1, .1, DK, G2);
    b.lamp(s * .105, .94, -1.09, .11, .036, WARM, 9, s * .3).box(s * .1, 1.09, 1.12, .09, .03, .16, RED, { glow: 6, ry: s * .3 }).beam([s * .1, 1.04, 1.0], [s * .24, 1.02, 1.04], .012, BLK).box(s * .25, 1.02, 1.04, .05, .03, .03, [1, .4, .05], { glow: 2.5 }).box(s * .284, .8, -.4, .01, .035, .36, BLK, { rx: -.35 }).box(s * .262, .6, -.1, .012, .05, .4, BLK, { rx: -.35 });
    b.beam([s * .06, 1.13, -.6], [s * .36, 1.1, -.48], .02, BLK).box(s * .33, 1.1, -.49, .13, .05, .05, BLK).beam([s * .15, .46, .42], [s * .27, .46, .42], .018, CHR, G2);
  }
  loft(b, [[.12, .34, .3, .04, .04], [.2, .36, .42, .055, .055], [.24, .5, .78, .075, .095], [.25, .56, 1.0, .07, .09]], j => j > 1 ? [[.045, .046, .05], { gloss: .8 }] : [CHR, { gloss: 1 }]); b.ring(.25, .56, 1.015, .075, CY, 4);
  b.box(0, .84, 1.12, .2, .15, .015, [.85, .8, .5], { rx: -.3, glow: .2 }).beam([0, 1.02, 1.0], [0, .86, 1.12], .02, BLK);
    F.box(0, .02, .02, .17, .02, .42, Y, { ...G2, rx: .1 }).box(0, -.03, .27, .16, .1, .02, Y, { ...G2, rx: .5 }); for (const s of S2) F.box(s * .085, -.03, .02, .012, .1, .36, Y, { ...G2, rx: .1 });
    W.box(0, 0, 0, .3, .025, .16, BLK, { gloss: .8, rx: -.15 }); for (const s of S2) W.box(s * .15, .02, .01, .015, .08, .18, Y, G2);
    rider(b, Y, { hip: [1.02, .5], sh: [1.42, -.06], head: [1.6, -.12], elbow: [.37, 1.2, -.24], hand: [.335, 1.12, -.46], knee: [.3, .86, 0], foot: [.25, .5, .42] }); return { wing: [0, 1.18, 1.08], bump: [0, .84, Mf], mir: mirrors(b, .36, 1.3, -.72) };
  },
  (b, F, W, Y) => { // for the dirt: long forks, a flat seat, a high mudguard
    const mf = -1.06, mb = .92, G = { gloss: .7 };
    b.hull([[-.6, [[.05, .92], [.1, .96], [.13, 1.08], [.1, 1.18], [.02, 1.2]]], [-.3, [[.05, .84], [.16, .92], [.2, 1.08], [.13, 1.2], [.03, 1.22]]], [.08, [[.04, .84], [.1, .9], [.12, 1.02], [.09, 1.12], [.02, 1.13]]]], Y, G).hull([[-.06, [[.04, .98], [.11, 1.0], [.13, 1.08], [.1, 1.13], [.02, 1.14]]], [.5, [[.04, 1.0], [.12, 1.02], [.14, 1.08], [.11, 1.13], [.02, 1.14]]], [.86, [[.03, 1.08], [.09, 1.1], [.11, 1.14], [.08, 1.18], [.02, 1.19]]]], [.05, .052, .06], { gloss: .2 }).hull([[.6, [[.03, .98], [.09, 1.0], [.12, 1.06], [.09, 1.09], [.02, 1.1]]], [1.28, [[.02, 1.2], [.07, 1.21], [.09, 1.23], [.07, 1.25], [.02, 1.255]]]], Y, G);
    b.box(0, .62, .08, .28, .42, .42, [.09, .092, .1], { gloss: .7 }).box(0, .42, .0, .3, .08, .56, [.35, .36, .38], { gloss: .7 }).box(0, .72, -.36, .2, .34, .06, [.02, .02, .022]).beam([0, 1.1, -.64], [0, .5, -.3], .04, [.3, .31, .34], G2).beam([0, 1.02, -.3], [0, .6, .4], .035, [.3, .31, .34], G2); b.ring(0, .62, .3, .001, BLK, 0);
    for (const s of S2) {
      b.beam([s * .115, 1.24, -.72], [s * .115, .72, -.92], .042, GOLD, G2).beam([s * .115, .76, -.9], [s * .115, MR, mf], .032, [.6, .61, .64], G2).box(s * .135, .55, -1.02, .03, .34, .08, Y, { ...G, rx: .34 }).beam([s * .13, .56, .3], [s * .12, MR, mb], .036, [.45, .46, .5], G2).box(s * .12, MR, mb, .05, .08, .13, DK, G2);
      b.hull([[-.62, [[.0, .8], [.02, .82], [.05, .98], [.04, 1.12], [.0, 1.14]]], [-.1, [[.0, .84], [.02, .86], [.03, .96], [.02, 1.04], [.0, 1.05]]]].map(([z, q]) => [z, q.map(([x, y]) => [x + .0, y])]), Y, G); b.box(s * .19, .98, -.42, .03, .3, .4, Y, { ...G, rx: -.3, ry: s * .16 }).box(s * .13, 1.02, .62, .02, .16, .4, Y, { ...G, rx: -.12 });
      b.beam([s * .06, 1.3, -.66], [s * .24, 1.38, -.62], .018, CHR, G2).beam([s * .24, 1.38, -.62], [s * .44, 1.36, -.5], .018, CHR, G2).box(s * .37, 1.37, -.55, .16, .05, .05, BLK, { ry: -s * .5 }).box(s * .37, 1.39, -.64, .18, .09, .02, Y, G).box(s * .1, 1.1, 1.18, .08, .03, .04, RED, { glow: 6 }).beam([s * .15, .46, .3], [s * .28, .46, .3], .02, CHR, G2);
    }
    b.box(0, 1.18, -.86, .22, .26, .05, [.92, .92, .94], { gloss: .6, rx: .3 }).lamp(0, 1.1, -.92, .13, .07, WARM, 9); loft(b, [[.1, .7, -.12, .035, .035], [.2, .74, .1, .04, .04], [.17, .86, .5, .045, .045], [.2, .9, .62, .07, .07], [.2, .92, 1.0, .065, .065]], j => j > 2 ? [[.55, .56, .6], { gloss: .9 }] : [CHR, { gloss: 1 }]); b.ring(.2, .92, 1.01, .06, CY, 3); plate(b, 1.02, 1.16);
    F.hull([[-.52, [[.01, .1], [.05, .1], [.08, .11], [.06, .125], [.01, .13]]], [0, [[.01, .0], [.08, .0], [.12, .02], [.09, .05], [.01, .06]]], [.4, [[.01, -.06], [.07, -.06], [.1, -.04], [.07, -.01], [.01, 0]]]], Y, G); W.box(0, 0, 0, .16, .03, .3, Y, { ...G, rx: -.2 });
    rider(b, Y, { hip: [1.2, .34], sh: [1.68, .02], head: [1.92, -.08], elbow: [.46, 1.52, -.18], hand: [.37, 1.38, -.5], knee: [.27, 1.0, -.14], foot: [.24, .5, .26], nod: .02 }, 1); return { wing: [0, 1.2, 1.26], bump: [0, .9, mf], mir: mirrors(b, .42, 1.5, -.52) };
  },
  (b, F, W, Y) => { // low and long, with a lot of chrome
    const mf = -1.42, mb = .92, C = { gloss: 1 };
    b.hull([[-.56, [[.02, .92], [.05, .94], [.07, .99], [.05, 1.05], [.01, 1.06]]], [-.3, [[.05, .8], [.17, .86], [.21, .96], [.15, 1.07], [.03, 1.09]]], [.02, [[.05, .78], [.15, .82], [.18, .9], [.12, .98], [.03, 1.0]]], [.24, [[.02, .76], [.06, .78], [.08, .83], [.05, .88], [.01, .89]]]], Y, G2).hull([[.16, [[.05, .68], [.15, .71], [.17, .77], [.13, .82], [.03, .83]]], [.44, [[.05, .66], [.19, .69], [.21, .75], [.17, .79], [.03, .78]]], [.66, [[.05, .74], [.17, .78], [.18, .86], [.13, .93], [.03, .94]]]], [.07, .035, .025], { gloss: .3 });
    for (let i = 0; i < 9; i++) { const t = i => { const a = .35 + i * .27; return [Math.sin(a) * .52 + MR, mb - Math.cos(a) * .52]; }, [y0, z0] = t(i), [y1, z1] = t(i + 1), w = .2; b.quad([-w, y0, z0], [w, y0, z0], [w, y1, z1], [-w, y1, z1], Y, G2).quad([-w, y1, z1], [w, y1, z1], [w, y0, z0], [-w, y0, z0], Y, G2); for (const s of S2) b.box(s * w, (y0 + y1) / 2 - .03, (z0 + z1) / 2, .02, .12, .16, Y, { ...G2, rx: Math.atan2(y0 - y1, z1 - z0) }); }
    for (const [r, z] of [[.5, -.22], [-.5, .18]]) { for (let i = 0; i < 6; i++) b.box(0, .5 + i * .052, z - Math.sin(r) * i * .052, .25, .026, .24, i & 1 ? CHR : [.16, .165, .18], { ...C, rx: -r }); b.box(0, .84, z - Math.sin(r) * .32, .2, .08, .2, CHR, { ...C, rx: -r }); } b.box(0, .42, 0, .3, .22, .5, [.22, .225, .24], C); loft(b, [[-.2, .5, 0, .02, .02], [-.17, .5, 0, .11, .11], [.17, .5, 0, .11, .11], [.2, .5, 0, .02, .02]], CHR, C, 12);
    for (const s of S2) {
      b.beam([s * .11, 1.16, -.66], [s * .11, MR, mf], .034, CHR, C).beam([s * .1, .98, -.52], [s * .15, .34, -.32], .03, DK, G2).beam([s * .15, .34, -.32], [s * .15, .36, .5], .03, DK, G2).beam([s * .15, .4, .4], [s * .16, MR, mb], .034, DK, G2).box(s * .17, MR, mb, .06, .12, .12, CHR, C);
      b.beam([s * .08, 1.16, -.64], [s * .3, 1.46, -.6], .018, CHR, C).beam([s * .3, 1.46, -.6], [s * .42, 1.44, -.36], .018, CHR, C).box(s * .4, 1.445, -.4, .06, .05, .16, BLK, { ry: s * .4 }).beam([s * .15, .36, -.5], [s * .32, .36, -.5], .022, CHR, C).box(s * .17, .92, .98, .06, .06, .1, RED, { glow: 5 }).box(s * .215, .95, -.3, .008, .05, .26, [.92, .92, .94], G2);
      loft(b, [[s * .16, .62, -.24, .04, .04], [s * .25, .4, -.1, .045, .045], [s * .27, .33, .2, .05, .05], [s * .27, .34, 1.1, .066, .066], [s * .27, .345, 1.24, .05, .05]], CHR, C); b.ring(s * .27, .345, 1.25, .045, CY, 3);
    }
    loft(b, [[0, 1.08, -.72, .05, .05], [0, 1.08, -.8, .13, .13], [0, 1.08, -.96, .14, .14]], CHR, C, 14); b.box(0, 1.08, -.965, .16, .16, .012, WARM, { glow: 8 }).box(0, .98, .96, .12, .07, .05, RED, { glow: 6 }); plate(b, .82, 1.45); for (const s of S2) b.beam([s * .12, .8, .6], [s * .1, 1.32, .84], .014, CHR, C); b.beam([-.1, 1.32, .84], [.1, 1.32, .84], .014, CHR, C).box(0, 1.14, .74, .18, .24, .05, [.07, .035, .025], { gloss: .3, rx: .43 });
    F.hull([[-.3, [[.01, .0], [.08, .0], [.1, .02], [.08, .05], [.01, .06]]], [0, [[.01, .06], [.09, .05], [.11, .08], [.09, .12], [.01, .13]]], [.34, [[.01, -.04], [.08, -.04], [.1, -.02], [.08, .02], [.01, .03]]]], Y, G2); W.box(0, 0, 0, .3, .02, .12, CHR, C).box(0, .05, .04, .02, .1, .02, CHR, C);
    rider(b, Y, { hip: [.86, .42], sh: [1.42, .36], head: [1.66, .26], elbow: [.44, 1.24, .02], hand: [.4, 1.45, -.4], knee: [.28, .84, -.12], foot: [.27, .42, -.52], toe: .7 }, 2); return { wing: [0, .98, 1.38], bump: [0, .84, mf], mir: mirrors(b, .36, 1.6, -.56) };
  },
  (b, F, W, Y) => { // one closed shell with light running round it
    const L = [.25, .85, 1], mf = -1.12, mb = 1.02;
    b.hull([[-1.5, [[.02, .56], [.09, .58], [.12, .63], [.09, .68], [.02, .69]]], [-1.2, [[.08, .84], [.18, .85], [.22, .89], [.18, .94], [.04, .96]]], [-.72, [[.14, .72], [.26, .76], [.3, .92], [.22, 1.04], [.05, 1.08]]], [-.3, [[.12, .24], [.26, .34], [.32, .66], [.24, 1.0], [.05, 1.08]]], [.2, [[.12, .22], [.25, .3], [.3, .58], [.2, .84], [.05, .9]]], [.52, [[.1, .5], [.2, .56], [.26, .76], [.17, .88], [.05, .9]]], [.95, [[.08, .84], [.17, .86], [.2, .92], [.14, .99], [.04, 1.0]]], [1.32, [[.02, .98], [.08, .99], [.1, 1.02], [.07, 1.05], [.02, 1.06]]]], (i, j, n) => i < 0 || j === 0 || j === n - 2 || j === n - 1 ? BLK : Y, G2);
    b.hull([[.0, [[.05, .92], [.12, .94], [.14, .98], [.1, 1.0], [.02, 1.0]]], [.6, [[.05, .88], [.14, .92], [.16, .95], [.12, .98], [.02, .98]]]], BLK, { gloss: .3 }).hull([[-1.02, [[.1, .98], [.09, 1.0], [.05, 1.02], [.01, 1.03]]], [-.72, [[.2, 1.02], [.18, 1.12], [.1, 1.2], [.02, 1.22]]], [-.5, [[.2, 1.0], [.18, 1.1], [.1, 1.16], [.02, 1.17]]]], GLS, { gloss: 1 });
    b.box(0, .625, -1.505, .2, .02, .02, [.9, .97, 1], { glow: 9 }).box(0, 1.03, 1.33, .17, .03, .02, RED, { glow: 7 }); plate(b, .9, 1.22);
    for (const s of S2) { b.beam([s * .125, .63, -1.48], [s * .225, .89, -1.18], .012, [.9, .97, 1], { glow: 7 }).beam([s * .225, .89, -1.18], [s * .305, .9, -.7], .011, L, { glow: 5 }).beam([s * .305, .9, -.7], [s * .325, .62, -.28], .011, L, { glow: 5 }).beam([s * .325, .62, -.28], [s * .305, .56, .2], .011, L, { glow: 5 }).beam([s * .305, .56, .2], [s * .205, .92, .92], .011, L, { glow: 5 }).beam([s * .205, .92, .92], [s * .1, 1.03, 1.32], .011, RED, { glow: 6 });
      b.box(s * .17, .6, -.92, .05, .16, .44, DK, { ...G2, rx: -.55 }).box(s * .17, MR, mf, .05, .13, .16, DK, G2).box(s * .19, .5, .66, .06, .15, .72, DK, { ...G2, rx: .22 }).box(s * .2, MR, mb, .05, .15, .18, DK, G2).box(s * .33, 1.0, -.62, .14, .05, .05, BLK).beam([s * .2, 1.0, -.7], [s * .38, 1.0, -.6], .02, BLK).beam([s * .2, .4, .42], [s * .3, .4, .42], .02, DK); b.ring(s * .12, .74, 1.24, .05, CY, 4); }
    b.box(0, .74, 1.16, .34, .14, .14, BLK, G2); F.box(0, 0, 0, .2, .02, .3, BLK, G2).box(0, .012, -.02, .02, .01, .28, L, { glow: 4 }); W.box(0, 0, 0, .34, .02, .2, Y, { ...G2, rx: -.2 }).box(0, .012, .1, .32, .012, .012, RED, { glow: 5 });
    rider(b, Y, { hip: [1.04, .58], sh: [1.32, -.06], head: [1.46, -.16], elbow: [.4, 1.08, -.26], hand: [.34, 1.02, -.58], knee: [.33, .84, .06], foot: [.27, .44, .5] }); return { wing: [0, 1.12, 1.24], bump: [0, .84, mf], mir: mirrors(b, .4, 1.12, -.72) };
  }
];
globalThis.motoGeo = n => {
  const b = new GB(), F = new GB(), W = new GB(), q = BUILD[n - MOTO](b, F, W, col('#e89400')), g = b.smooth(.74); g.parts = { wing: [W.smooth(.8), q.wing], bump: [F.smooth(.8), q.bump], mL: q.mir[0], mR: q.mir[1] }; g.big = 1; return g;
};
const WG = []; // [back, front] of each kind
const wheels = k => WG[k] || (WG[k] = BIKES[k].w.map(w => { const S = BIKES[k].s, b = new GB(), dk = [.02, .02, .022], p = (a, r, x) => [x, Math.sin(a) * r, Math.cos(a) * r], n = S === 1 ? 32 : 26, rim = S === 3 ? .8 : .74, T = [[-.5, rim], [-.5, .9], [-.3, .985], [0, 1], [.3, .985], [.5, .9], [.5, rim]];
  for (let i = 0; i < n; i++) { const A = i / n * 6.2832, B = (i + 1) / n * 6.2832, R = MR * (S === 1 && i & 1 ? .95 : 1); for (let j = 0; j < 6; j++) b.quad(p(A, R * T[j][1], w * T[j][0]), p(B, R * T[j][1], w * T[j][0]), p(B, R * T[j + 1][1], w * T[j + 1][0]), p(A, R * T[j + 1][1], w * T[j + 1][0]), dk, { gloss: S === 1 ? .1 : .3 });
    for (const s of S2) { const X = s * w * .5, band = (r0, r1, x, c, o) => { const q = [p(A, MR * r0, x), p(B, MR * r0, x), p(B, MR * r1, x), p(A, MR * r1, x)]; b.quad(...(s > 0 ? q.reverse() : q), c, o); }; if (S === 3) { band(.8, .62, X, DK, { gloss: .9 }); band(.72, .65, X * 1.03, [.25, .85, 1], { glow: 5 }); band(.62, .3, X * .8, [.05, .052, .06], { gloss: .9 }); } else { band(rim + .02, .68, X, S === 0 ? [.15, .85, 1] : S === 1 ? [.5, .51, .55] : CHR, S === 0 ? { glow: 2.2 } : { gloss: 1 }); band(S === 1 ? .36 : .5, S === 1 ? .26 : .34, s * .07, [.45, .46, .48], { gloss: 1 }); } } }
  if (S !== 3) for (let i = 0, m = [5, 14, 9][S]; i < m; i++) { const a = i / m * 6.2832; b.beam([0, 0, 0], p(a, MR * .73, 0), [.024, .007, .017][S], S === 2 ? CHR : [.3, .31, .34], { gloss: .9 }); } b.box(0, 0, 0, .15, .09, .09, [.3, .31, .34], { gloss: .9 }); return b.smooth(.7); }));

const { setCar, palOf, placePal, buildSeat, cabinLive, headSway, resetDrift, stepDrift, did, task, hurt, land, crash, points } = Sim.prototype;
const fit = (q, w, i, s, n) => { const m = isMoto(n), K = BIKES[n - MOTO]; q.visible = !m || !(i & 1); w.geometry = m ? wheels(n - MOTO)[s.f ? 1 : 0] : s.g; if (m) { q.position.set(0, MR, s.f ? K.f : K.b); w.scale.setScalar(1); } else { q.position.x = s.x; q.position.z = s.z; } };
Object.assign(Sim.prototype, {
  lean: 0, wa: 0, waV: 0, flip: 0, spinF: 0, moto: 0,
  setCar(n) {
    if (!this.wh0) this.wh0 = this.wh.map(([q, w, f]) => ({ g: w.geometry, x: q.position.x, z: q.position.z, f })); setCar.call(this, n); const N = this.carN, m = isMoto(N), K = BIKES[N - MOTO]; this.moto = m ? 1 : 0; if (this.motoV === N || !m && !isMoto(this.motoV)) { this.motoV = N; return; } this.motoV = N;
    this.wh.forEach(([q, w], i) => fit(q, w, i, this.wh0[i], N)); this.fl.forEach((o, i) => m ? o.position.set(K.s > 1 ? (i ? K.x[0] : -K.x[0]) : K.x[0], K.x[1], K.x[2]) : o.position.set(i ? .36 : -.36, .36, 2.44));
    if (m && !this.dent.slim) { const D = this.dent, add = D.add; D.slim = 1; D.add = (p, d, r, k) => add.call(D, [p[0] * .3, p[1] + .2, p[2] * .45], d, r * .42, k * .3); }
  },
  palOf(id, hex, n) { const r = palOf.call(this, id, hex, n); if (!r.fit) { r.fit = 1; r.children.filter(c => c.children.length).forEach((c, i) => { if (this.wh0) fit(c, c.children[0], i, this.wh0[i], n); }); } return r; },
  placePal(S, fd) { // a friend on a motorcycle: in place of the drift angle comes how high the wheel is, or how far the flip
    for (const id in this.friends) { const f = this.friends[id]; if (isMoto(f.car) && !f.sim && Math.abs((f.D || 0) - f.da) > 3) f.D = f.da; } placePal.call(this, S, fd);
    for (const id in this.friends) { const f = this.friends[id], m = this.pals && this.pals[id]; if (!m || !isMoto(m.car) || !m.visible) continue; if (fd > 0) { const vx = f.pX == null ? 0 : (f.X - f.pX) / fd; f.ln = lerp(f.ln || 0, clamp(-vx * .05, -.55, .55), 1 - Math.exp(-fd * 7)); f.pX = f.X; } const D = f.D || 0, air = f.Y > .25; m.rotation.set(0, 0, 0); this.stand(m, m.car, air ? 0 : Math.max(0, D), f.ln || 0, 0, air ? D : 0); }
  },
  stand(h, n, wa, lean, yaw, flip = 0) { // a wheelie turns about the back wheel, a flip about the middle
    const B = BIKES[n - MOTO].b; h.rotation.set(wa + flip, yaw, lean); h.position.y += Math.sin(wa) * B + .8 * (1 - Math.cos(flip)); h.position.z += (1 - Math.cos(wa)) * B - .8 * Math.sin(flip);
  },
  motoPose(h, st, fd) {
    const f = this.fr, to = clamp(-this.vx * .046 - this.cu * 62 - this.bend * 60 - (f ? f.w * .3 : 0) + this.da * .3, -.74, .74); this.lean = lerp(this.lean, to, 1 - Math.exp(-fd * 9)); const D = this.dead ? ss(0, .7, this.dead) : 0;
    this.stand(h, this.carN, this.pitch + Math.atan(this.sl) + Math.max(0, this.wa) * (1 - D), lerp(this.lean, 1.36, D), this.yaw - this.da + this.spin - this.cu * 16, this.y > 0 ? this.flip : 0); if (D) h.position.y += D * .24;
  },
  // in the air: a press starts a backflip, and holding on goes round again
  stepFlip(press, dt) {
    const edge = press && !this.wasF; this.wasF = press; if (this.moto && this.dead && this.y > 0) { this.flip += 7.5 * dt; return; } if (!this.moto || this.dead || this.loop || this.fall || !(this.y > 0)) { this.spinF = 0; return; }
    const left = (this.vy + Math.sqrt(Math.max(0, this.vy * this.vy + 34 * this.y))) / 17, T = 6.2832, w = 9.2; if (edge && !this.spinF && left > .42) { this.spinF = 1; this.on('whip'); this.on('air'); }
    if (this.spinF) { const n = Math.floor(this.flip / T + 1e-6); this.flip += w * dt; if (Math.floor(this.flip / T + 1e-6) > n) { this.flip = (n + 1) * T; this.e.burst(this.x, .8 + this.y, 0, 16, 'ring', 12); this.on('charge', Math.min(3, n + 1)); if (!press || left < T / w * .95) this.spinF = 0; } }
  },
  land(hv) {
    land.call(this, hv); if (!this.moto) return; const T = 6.2832, n = Math.round(this.flip / T), off = Math.abs(this.flip - n * T), f = this.flip; this.flip = 0; this.spinF = 0; if (f < .05 || this.dead) return;
    if (off > .95) { this.on('did', 'head'); this.on('note', { why: 'נחתת על הראש!' }); this.v *= .55; this.shake = Math.max(this.shake, 1); this.on('crash', { x: this.x }); this.e.burst(this.x, .3, 0, 30, 'spark', this.v * .4); this.hurt(20, 'F', 0); }
    else if (n > 0) { this.points([0, 500, 1500, 3000][Math.min(3, n)], ['', 'סלטה!', 'סלטה כפולה!', 'סלטה משולשת!'][Math.min(3, n)]); this.nitro = Math.min(100, this.nitro + 18 * n); this.v += 8 * n; this.kick = 1; this.on('turbo', Math.min(3, n)); for (let i = 0; i < n; i++) this.did('flip'); if (n > 1) this.did('flip2'); }
  },
  resetDrift() { resetDrift.call(this); this.wa = this.waV = 0; this.tip = 0; this.flip = 0; this.spinF = 0; this.wasF = false; this.shaky = 0; this.slickT = 0; this.gapS = null; },
  // how well two narrow tyres hold: less than four wide ones, and hardly at all on water or in a hurry on wet stone
  grip() { this.slickT = Math.max(0, (this.slickT || 0) - STEP * this.slow); const z = this.zn, in_ = z && this.S > z.a && this.S < z.a + z.len; return (in_ && (z.view || ROOF[z.k]) ? .86 : .7) * (this.slickT > 0 ? .3 : 1); },
  // past two cars at once, one on each side
  between(o, dx) { const w = this.gapS; this.gapS = { s: Math.sign(dx), t: this.t, o }; if (this.moto && w && w.o !== o && w.s !== Math.sign(dx) && this.t - w.t < .32) { this.gapS = null; this.points(250, 'בין המכוניות!'); this.nitro = Math.min(100, this.nitro + 12); this.did('gap'); } },
  points(n, why) { if (this.dead > (this.moto ? 0 : .3)) return; return points.call(this, n, why); },
  slip(d, n) { return this.moto ? (d + n) / 2 : this.dr ? d : n; }, // how fast a bend is taken: a motorcycle always leans, a car only when it drifts
  stepDrift(inp, dt) {
    if (!this.moto) return stepDrift.call(this, inp, dt); const e = this.e, press = !!inp.drift; this.stepFlip(press, dt); if (!press) this.tip = 0; const hold = press && !this.tip && !this.dead && !this.y && !this.fall && !this.loop;
    if (hold) {
      if (!this.dr) { this.dr = 1; this.ch = 0; this.lvl = 0; this.dscore = 0; this.waV += 3.6; this.on('whip'); this.on('drift'); e.tyreSmoke(this.x, 1.1, this.v, 1, 3); }
      this.ch += dt * (this.inTurn < .1 ? 1.05 : .75); const l = this.ch > 3.3 ? 3 : this.ch > 1.8 ? 2 : this.ch > .8 ? 1 : 0; if (l > this.lvl) { this.on('charge', l); e.burst(this.x, .3, 1.2, 16, 'spark', this.v * .3, DC[l]); } this.lvl = l;
      this.dscore += Math.max(0, this.wa) * this.v * 6.5 * dt; this.nitro = Math.min(100, this.nitro + 10 * dt); this.comboT = Math.max(this.comboT, 1);
      if (this.ch > 4.3 && !this.shaky) { this.shaky = 1; this.on('note', { why: 'לשחרר!' }); }
      if (this.ch > 5.6) { this.tip = 1; this.dr = 0; this.lvl = 0; this.dscore = 0; this.v *= .8; this.shake = Math.max(this.shake, .5); this.on('note', { why: 'איבדת שיווי משקל' }); this.on('did', 'tip'); this.on('scrape', { x: this.x }); e.burst(this.x, .2, 1.4, 22, 'spark', this.v * .4); }
    } else if (this.dr) {
      this.dr = 0; this.waV -= 1.5; if (!this.dead && !this.y) { const n = Math.round(this.dscore / 10) * 10, L = this.lvl; if (L) { this.v += [0, 10, 19, 30][L]; this.kick = 1 + L * .15; this.points(n, ['', 'ווילי!', 'ווילי ארוך!', 'ווילי ענק!'][L]); this.did('wheel'); this.on('turbo', L); e.burst(this.x, .4, 1.4, 14 + L * 8, 'ring', 14); e.burst(this.x, .4, 1.3, 20, 'spark', this.v * .5, DC[L]); } else if (n > 60) this.score += n; } this.lvl = 0; this.dscore = 0;
    } if (!this.dr) this.shaky = 0;
    const late = Math.max(0, this.ch - 4.1), to = this.dr ? .6 + .05 * Math.sin(this.t * 3.1) + late * (.16 + .13 * Math.sin(this.t * 13)) : this.kick > .5 && !this.dead ? .16 * this.kick : 0, was = this.wa; this.waV += ((to - this.wa) * 42 - this.waV * 9) * dt; this.wa += this.waV * dt;
    if (this.wa < 0) { if (was > 0 && this.waV < -1 && !this.y) { this.dipv -= .7; this.shake = Math.max(this.shake, .22); this.on('land', -4); e.burst(this.x, .1, -1, 6, 'spark', this.v * .3); } this.wa = 0; this.waV = Math.max(0, this.waV); } this.wa = Math.min(this.wa, 1.15);
    this.slide -= dt; const A = this.dead || this.y ? 0 : this.oilT > 0 ? Math.sin(this.oilT * 7.5) * .4 * (this.dd || 1) * Math.min(1, this.oilT * 2) : this.cu * 20 + (this.wayA || 0) + clamp(this.vx * (this.slickT > 0 ? .03 : .011), -.34, .34); this.daV += ((A - this.da) * 88 - this.daV * 13.5) * dt; this.da = clamp(this.da + this.daV * dt, -.8, .8); return hold;
  },
  did(k) { // for the missions a wheelie is worth a drift
    if (k !== 'wheel') { if (k === 'near' && this.moto && this.dr && this.wa > .3) { this.nitro = Math.min(100, this.nitro + 6); this.points(120, 'עקיפה על גלגל אחד!'); } return did.call(this, k); } if (this.dead) return; this.on('did', k); const g = this.goal; if (g && !g.f && g.k === 'drift' && ++g.have >= g.need) this.won();
  },
  task() { task.call(this); const g = this.goal, T = { 'דריפטים עם טורבו': 'ווילי עם טורבו', 'דריפט עם טורבו': 'ווילי עם טורבו', 'שניות של דריפט': 'שניות על גלגל אחד' }; if (g && this.moto && T[g.text]) g.text = T[g.text]; },
  // only another motorcycle is light enough to be knocked away
  small(o) { return o.kind === 'moto' || !!o.bike; },
  crash(o, r, dx, cl, vf) {
    if (!this.moto || !this.small(o)) return crash.call(this, o, r, dx, cl, vf); if (cl < 5) return false; const boom = this.boost > .5 && cl > 10; this.v = Math.max(Math.max(0, vf) * .9, this.v - cl * .16); this.hurt(boom ? 3 : 6, r > 0 ? 'F' : dx > 0 ? 'R' : 'L', clamp(dx, -1, 1)); this.inv = Math.max(this.inv, 1); this.on('crash', o);
    if (boom) { o.touch = this.t; this.points(300, 'האופנוע התפוצץ!'); this.explode(o.x, o.a, .55); } else this.points(150, 'פריצה'); return true;
  },
  // it is narrow and slips through, but a hit costs more and throws the light thing about
  hurt(n, z, s) {
    if (!this.moto) return hurt.call(this, n, z, s); const h = this.hp, was = this.dead; hurt.call(this, n * 1.5, z, s); if (this.hp >= h || this.script || this.fall || this.loop || this.fr) return; const k = clamp((h - this.hp) / 30, 0, 1), d = Math.sign(s || (z === 'L' ? -1 : z === 'R' ? 1 : this.R() - .5)) || 1;
    if (this.dead && !was) { this.vy = 5 + Math.min(5, this.v * .06); this.y = Math.max(this.y, .2); this.vx = -d * 7; } else if (k > .3) { this.vx -= d * (4 + 7 * k); this.v *= 1 - .22 * k; this.slickT = .5 + k * .5; if (z === 'F' && !this.y) { this.vy = 2 + 3.4 * k; this.y = .1; this.hop = 1; } }
  },
  // the view over the handlebars
  buildSeat() {
    if (!isMoto(this.carN)) return buildSeat.call(this); if (this.seat) this.hero.remove(this.seat); const e = this.e, K = this.carN - MOTO, up = [0, .06, .1, 0][K], Y = col('#e89400'), g = this.seat = new THREE.Group(), b = new GB(), o = { gloss: .5 }; this.cab = null; this.springs();
    b.hull([[-.52, [[.05, -.6], [.2, -.55], [.26, -.45], [.18, -.36], [.04, -.34]]], [-.2, [[.05, -.6], [.24, -.54], [.29, -.42], [.18, -.29], [.04, -.27]]], [.16, [[.05, -.62], [.18, -.58], [.2, -.48], [.13, -.38], [.03, -.36]]]], Y, G2);loft(b, [[0, -.31, -.3, .05, .05], [0, -.262, -.3, .05, .05], [0, -.255, -.3, .036, .036], [0, -.256, -.3, .001, .001]], [.2, .21, .23], { gloss: 1 }, 16);
    if (K === 1) b.box(0, -.5, -.95, .26, .3, .04, [.92, .92, .94], { gloss: .6, rx: .3 }).hull([[-1.7, [[.01, -.86], [.05, -.86], [.08, -.85], [.05, -.835], [.01, -.83]]], [-1.1, [[.01, -.9], [.08, -.9], [.12, -.88], [.08, -.85], [.01, -.84]]]], Y, G2); else if (K === 2) loft(b, [[0, -.52, -.84, .06, .06], [0, -.52, -.92, .14, .14], [0, -.52, -1.08, .15, .15]], CHR, { gloss: 1 }, 14); else b.hull([[-1.2, [[.02, -.62], [.16, -.6], [.2, -.5], [.14, -.44], [.03, -.42]]], [-.92, [[.1, -.66], [.27, -.6], [.33, -.46], [.26, -.34], [.06, -.31]]], [-.72, [[.24, -.66], [.3, -.6], [.36, -.44], [.33, -.35], [.3, -.34]]]], Y, G2);
    const h = K === 0 || K === 3 ? .09 : 0;
    b.box(0, -.385 + h, -.76, .34, .2, .06, DK, { ...o, rx: -.35 }).box(0, -.382 + h, -.728, .27, .13, .012, [.015, .02, .03], { gloss: 1, rx: -.35 }); for (let i = 0; i < 9; i++) b.box(-.1 + i * .025, -.35 + h, -.714, .018, .018 + i * .003, .006, i > 6 ? [1, .12, .1] : [.15, .8, 1], { glow: 2.4, rx: -.35 }); b.box(-.06, -.4 + h, -.704, .1, .02, .006, [1, 1, 1], { glow: .9, rx: -.35 }).box(.07, -.4 + h, -.704, .06, .02, .006, [1, .5, .1], { glow: 1.4, rx: -.35 });
    for (const s of S2) b.beam([s * .27, -.32, -.94], [s * .2, -.13, -.8], .008, DK).beam([s * .2, -.13, -.8], [0, -.09, -.76], .007, DK).beam([s * .3, -.38, -.86], [s * .5, -.2, -.78], .012, BLK).box(s * .53, -.17, -.78, .2, .11, .04, BLK, { gloss: .9, ry: -s * .2 }).box(s * .53, -.17, -.757, .17, .085, .006, [.12, .15, .2], { gloss: 1, ry: -s * .2 });
    this.seatM = e.mesh(b.geo()); this.seatM.material = e.mat('solid', 0); this.seatM.material.side = THREE.DoubleSide; g.add(this.seatM); if (this.hex) this.repaint(this.hex, this.seatM);
    const w = new GB(); w.box(0, .0, 0, .24, .03, .09, [.12, .125, .14], G2); for (const s of S2) {
      w.beam([s * .1, 0, 0], [s * .24, -.01, .03], .018, [.12, .125, .14], G2).beam([s * .22, -.01, .025], [s * .47, -.05, .12], .019, BLK, { gloss: .2 }).beam([s * .25, -.015, -.035], [s * .45, -.055, .04], .007, CHR, G2).box(s * .245, .0, .03, .05, .05, .05, DK, o).box(s * .245, .028, .04, .02, .012, .02, s < 0 ? [.15, .8, 1] : [1, .2, .15], { glow: 1.6 });
      for (let i = 0; i < 4; i++) { const x = s * (.3 + i * .034), z = .055 + i * .0125, y = -.02 - i * .0055; w.box(x, y + .022, z - .01, .029, .032, .062, SUIT, { ...o, rx: .3 }).box(x, y, z - .044, .027, .05, .026, SUIT, o).box(x, y + .042, z - .004, .025, .014, .032, [.42, .035, .045], { gloss: .6, rx: .3 }); }
      limb(w, [s * .355, -.02, .1], [s * .4, -.08, .2], .05, .05, SUIT, o); loft(w, [[s * .39, -.065, .18, .05, .05], [s * .42, -.11, .28, .062, .062], [s * .5, -.3, .62, .085, .085]], j => j ? [[.05, .052, .062], { gloss: .35 }] : [Y, { gloss: .4 }], {}, 10); }
    this.sw = e.mesh(w.geo()); this.sw.material = this.seatM.material; this.sw.position.set(0, -.3 + up, -.5); g.add(this.sw); if (this.hex) this.repaint(this.hex, this.sw); g.position.set(0, [1.5, 1.74, 1.56, 1.42][K], [-.12, -.06, .16, -.16][K]); g.visible = false; g.traverse(m => m.frustumCulled = false); e.noMirror = e.noMirror.filter(m => m !== this.seatOld); if (!e.noMirror.includes(g)) e.noMirror.push(g); this.seatOld = g; this.hero.add(g); this.seatHex = this.hex; this.seatC = this.carN;
  },
  cabinLive(wide) { if (isMoto(this.carN)) return; return cabinLive.call(this, wide); }
});
}
