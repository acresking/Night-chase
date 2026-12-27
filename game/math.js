// Every engine rounds sin, exp and their friends a little differently in the last digit, and over a whole drive that grows
// into another race. These are made only of + - * / and square roots, which are the same on every device.
'use strict';
{
  const f8 = new Float64Array(1), u4 = new Uint32Array(f8.buffer), HI = 1.57079632673412561417, LO = 6.07710050650619224932e-11, abs = Math.abs, floor = Math.floor, sqrt = Math.sqrt, PI = Math.PI, LN = 0.6931471803691238, LNl = 1.9082149292705877e-10;
  const S = x => { const z = x * x; return x + x * z * (-.16666666666666632 + z * (.00833333333332249 + z * (-.0001984126982985795 + z * (27557313707070068e-22 + z * (-2505076025340686e-23 + z * 158969099521155e-24))))); };
  const C = x => { const z = x * x; return 1 - .5 * z + z * z * (.0416666666666666 + z * (-.001388888888887411 + z * (2480158728947673e-20 + z * (-2.7557314351390663e-7 + z * (2087572321298175e-24 - z * 11359647557788195e-27))))); };
  const sin = x => { x = +x; if (x > -.785 && x < .785) return S(x); if (!isFinite(x)) return NaN; const n = floor(x * .6366197723675814 + .5), r = x - n * HI - n * LO, q = n - 4 * floor(n / 4); return q === 0 ? S(r) : q === 1 ? C(r) : q === 2 ? -S(r) : -C(r); };
  const cos = x => { x = +x; if (x > -.785 && x < .785) return C(x); if (!isFinite(x)) return NaN; const n = floor(x * .6366197723675814 + .5), r = x - n * HI - n * LO, q = n - 4 * floor(n / 4); return q === 0 ? C(r) : q === 1 ? -S(r) : q === 2 ? -C(r) : S(r); };
  const two = n => { u4[0] = 0; u4[1] = n + 1023 << 20; return f8[0]; };
  const exp = x => { x = +x; if (x !== x) return x; if (x > 709.7) return Infinity; if (x < -708) return 0; const k = floor(x * 1.4426950408889634 + .5), h = x - k * LN, l = k * LNl, r = h - l, t = r * r, c = r - t * (.16666666666666602 + t * (-.0027777777777015593 + t * (6613756321437934e-20 + t * (-16533902205465252e-22 + t * 4.1381367970572385e-8)))), y = 1 - (l - r * c / (2 - c) - h); return k > 1023 ? y * 2 * two(k - 1) : y * two(k); };
  const log = x => { x = +x; if (!(x > 0)) return x === 0 ? -Infinity : NaN; if (x === Infinity) return x; let k = 0; if (x < 2.3e-308) { x *= 18014398509481984; k = -54; } f8[0] = x; k += (u4[1] >>> 20) - 1023; u4[1] = u4[1] & 0xfffff | 0x3ff00000; let m = f8[0]; if (m > 1.4142135623730951) { m /= 2; k++; } const f = m - 1, s = f / (2 + f), z = s * s, R = z * (.6666666666666735 + z * (.3999999999940942 + z * (.2857142874366239 + z * (.22222198432149784 + z * (.1818357216161805 + z * (.15313837699209373 + z * .14798198605116586)))))), h = .5 * f * f; return k * LN - (h - (s * (h + R) + k * LNl) - f); };
  const at = x => { // 0..1
    let b = 0; if (x > .4142135623730951) { b = PI / 4; x = (x - 1) / (x + 1); } let o = 0; if (abs(x) > .2) { const s = x < 0 ? -1 : 1; x = abs(x); x = (x - .2) / (1 + x * .2); o = s * .19739555984988078; x *= s; } const z = x * x; return b + (o + x * (1 - z * (1 / 3 - z * (1 / 5 - z * (1 / 7 - z * (1 / 9 - z * (1 / 11 - z * (1 / 13 - z * (1 / 15 - z * (1 / 17 - z * (1 / 19 - z / 21))))))))))); };
  const atan = x => { x = +x; if (x !== x) return x; const a = abs(x), r = a > 1 ? PI / 2 - at(1 / a) : at(a); return x < 0 ? -r : r; };
  const atan2 = (y, x) => { y = +y; x = +x; if (x !== x || y !== y) return NaN; if (y === 0) return x < 0 || Object.is(x, -0) ? Object.is(y, -0) ? -PI : PI : y; if (x === 0) return y > 0 ? PI / 2 : -PI / 2; const r = atan(y / x); return x > 0 ? r : y > 0 ? r + PI : r - PI; };
  const asin = x => { x = +x; return x >= 1 ? x > 1 ? NaN : PI / 2 : x <= -1 ? x < -1 ? NaN : -PI / 2 : atan(x / sqrt((1 - x) * (1 + x))); }, sinh = x => abs(x) < .02 ? x * (1 + x * x / 6 * (1 + x * x / 20 * (1 + x * x / 42))) : (exp(x) - exp(-x)) / 2;
  const whole = (a, n) => { let r = 1; while (n) { if (n & 1) r *= a; a *= a; n >>= 1; } return r; };
  Object.assign(Math, {
    sin, cos, exp, log, atan, atan2, asin, sinh, tan: x => sin(x) / cos(x), acos: x => PI / 2 - asin(x), cosh: x => (exp(x) + exp(-x)) / 2, tanh: x => { x = +x; if (x > 20) return 1; if (x < -20) return -1; const s = sinh(x); return s / sqrt(1 + s * s); },
    hypot: (...a) => { let s = 0; for (const v of a) s += v * v; return sqrt(s); }, pow: (a, b) => { a = +a; b = +b; if (b === .5 && a >= 0) return sqrt(a); if (b === floor(b) && abs(b) < 1e6) return b < 0 ? 1 / whole(a, -b) : whole(a, b); return a === 0 ? b > 0 ? 0 : Infinity : a < 0 ? NaN : exp(b * log(a)); }
  });
}
// a fair shuffle that comes out the same everywhere: engines do not agree on how a sort asks
const shuffle = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
