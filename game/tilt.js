// Steering by tilting the phone. Works on the direction of gravity, so it is the same upright, half lying or sideways,
// and both ways of tilting count: lowering an edge, and turning the phone like a wheel.
'use strict';
class Tilt {
  constructor() { this.on = false; this.zero = null; this.raw = 0; this.out = 0; this.t = 0; this.last = 0; this.sens = 1; this.h = e => this.read(e); }
  static angle(beta, gamma, screenAngle) { // degrees the right edge of the picture is below the left one
    const k = Math.PI / 180, b = beta * k, g = gamma * k, ux = -Math.cos(b) * Math.sin(g), uy = Math.sin(b), a = screenAngle * k;
    return -Math.asin(Math.max(-1, Math.min(1, ux * Math.cos(a) - uy * Math.sin(a)))) / k;
  }
  read(e) {
    if (e.beta == null || e.gamma == null) return; const a = Tilt.angle(e.beta, e.gamma, screen.orientation?.angle ?? ((window.orientation || 0) + 360) % 360), now = e.timeStamp || performance.now();
    if (!this.last) this.out = a; this.raw = a; const dt = Math.min(.1, Math.max(.001, (now - this.t) / 1000)); this.t = now; this.last = performance.now();
    // small trembling is smoothed, a real movement passes at once
    const d = Math.abs(a - this.out), hz = 5 + d * 5; this.out += (a - this.out) * (1 - Math.exp(-dt * 6.283 * hz)); this.wake?.();
  }
  get alive() { return this.on && this.last > 0 && performance.now() - this.last < 1500; }
  center() { this.zero = this.alive ? Math.max(-25, Math.min(25, this.out)) : null; }
  aim() { if (this.zero == null) this.center(); const d = this.out - (this.zero || 0), m = Math.max(0, Math.abs(d) - .6); return Math.sign(d) * Math.min(6.2, m * .36 * this.sens); }
  // call from a tap. Answers 'ok', 'denied', 'silent' or 'none'
  async start(perm) {
    if (this.alive) return 'ok'; const D = window.DeviceOrientationEvent; if (!D) return 'none';
    if (perm) { let s; try { s = await perm.state('motion'); s = s?.state ?? s; } catch { } if (s === 'unavailable') return 'none'; if (s !== 'granted') { try { await perm.request(['motion']); s = await perm.state('motion'); s = s?.state ?? s; } catch { return 'denied'; } if (s === 'denied') return 'denied'; if (s === 'unavailable') return 'none'; } }
    let no = false; if (D.requestPermission) try { no = await D.requestPermission() !== 'granted'; } catch { no = true; } // what counts is whether readings arrive
    if (!this.on) { this.on = true; addEventListener('deviceorientation', this.h); } this.last = 0; this.zero = null;
    const ok = await new Promise(r => { this.wake = () => r(true); setTimeout(() => r(false), 1300); }); this.wake = null; if (!ok) { this.stop(); return no ? 'denied' : 'silent'; } return 'ok';
  }
  stop() { if (this.on) removeEventListener('deviceorientation', this.h); this.on = false; this.last = 0; this.zero = null; }
}
