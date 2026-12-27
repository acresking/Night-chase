// Ram a truck, a bus or a van with the boost on and it blows up: a fireball in stages, a shock wave, burning scraps, and the cars around thrown aside.
'use strict';
{
const crash = Sim.prototype.crash, wreck = Sim.prototype.wreck, step = Sim.prototype.step, place = Sim.prototype.place, reset = Sim.prototype.reset, initDamage = Sim.prototype.initDamage;
const NAME = { truck: 'המשאית', bus: 'האוטובוס', fire: 'הכבאית', amb: 'האמבולנס', van: 'הוואן', tractor: 'הטרקטור', garb: 'משאית האשפה', mixer: 'מערבל הבטון', tank: 'מכלית הדלק', ice: 'אוטו הגלידה', tow: 'הגרר' }, BIG = { truck: 1, bus: 1, fire: 1, amb: .75, van: .75, tractor: .8, garb: 1, mixer: 1, tank: 1.6, ice: .75, tow: .75 }, SHE = { fire: 1, truck: 1, garb: 1, tank: 1 };
const plate = (w, h, k, burnt) => { const b = new GB(), c = col(k); b.box(-w * .24, 0, 0, w * .5, .05, h, c, { gloss: .5, rz: .25 }).box(w * .24, .02, 0, w * .52, .05, h * .9, burnt ? [.03, .026, .024] : c, { gloss: .3, rz: -.3 }).box(0, .03, h * .46, w * .7, .03, .05, [1.4, .3, .03], { glow: 1.6 }); return b.geo(); };
Object.assign(Sim.prototype, {
  initDamage() {
    initDamage.call(this); this.geo.scrA = plate(1.5, .9, '#8c1f17', 1); this.geo.scrB = plate(1.1, 1.3, '#8f959c', 1); const w = new GB(); w.wheel(0, 0, .46, .3); this.geo.scrT = w.geo(); this.geo.scrT.translate(0, -.46, 0);
    const m = this.shock = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { k: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec2 q;uniform float k;void main(){float r=length(q),e=1.-k,w=.05+.22*k,a=smoothstep(1.-w*2.,1.-w*.4,r)*(1.-smoothstep(1.-w*.4,1.,r));gl_FragColor=vec4((vec3(1.1,.5,.16)*a+vec3(.4,.12,.02)*max(0.,1.-r)*e)*e*e,1.);}' }));
    m.rotation.x = -Math.PI / 2; m.frustumCulled = false; m.visible = false; this.e.scene.add(m); this.e.noMirror && this.e.noMirror.push(m);
  },
  reset(s) { this.booms = []; if (this.shock) this.shock.visible = false; return reset.call(this, s); },
  // x and a: where it stands on the street; k: how big
  explode(x, a, k = 1) {
    const e = this.e, z = this.S - a, R = this.R; this.booms.push({ x, a, k, t: 0, n: 0, v: this.v * .45 }); if (this.booms.length > 3) this.booms.shift(); e.blast(x, 1.3, z, 1.7 * k, this.v * .3); e.burst(x, 1.2, z, 36, 'spark', this.v * .35, [8, 3, .6]); e.burst(x, 1, z, 2, 'glow', this.v * .3, 2.4 * k);
    const n = e.lite ? 7 : 12; for (let i = 0; i < n; i++) this.bit(['scrT', 'scrA', 'scrB', 'chipK', 'scrT', 'scrB', 'chipR'][i % 7], x + (R() - .5) * 2, 1 + R() * 1.4, z + (R() - .5) * 4, (R() < .5 ? -1 : 1) * (3 + R() * 10), 6 + R() * 9, 4 + R() * 16);
    for (const q of this.ents) if (!q.wreck && !q.xc && !q.pd && !q.post && !q.gone && (q.chase || KINDS[q.kind]) && q.kind !== 'ramp' && Math.abs(q.a - a) < 13 * k && Math.abs(q.x - x) < 7) { q.touch = this.t; this.wreck(q, Math.sign(q.x - x || 1) * (5 + R() * 5), 5 + R() * 3, 6); }
    this.shake = Math.max(this.shake, 1.5); this.flash = Math.max(this.flash, .16); if (!this.script) this.slowT = Math.max(this.slowT, .34); this.on('blast', { x, a }); if (!this.script) this.did('boom');
  },
  crash(o, r, dx, cl, vf) {
    const k = BIG[o.kind]; if (!k || o.post || !(this.boost > .5) || cl < 12 || this.dead || this.moto) return crash.call(this, o, r, dx, cl, vf);
    this.v *= .88; o.boom = k; this.hurt(k === 1 ? 9 : 6, r > 0 ? 'F' : dx > 0 ? 'R' : 'L', clamp(dx / 1.5, -1, 1)); this.inv = Math.max(this.inv, 1.6); this.points(k === 1 ? 400 : 250, SHE[o.kind] ? tr`${tr(NAME[o.kind])} התפוצצה!` : tr`${tr(NAME[o.kind])} התפוצץ!`); return true;
  },
  wreck(o, vx, up, dv) { const b = o.boom; if (!b || o.wreck) return wreck.call(this, o, vx, up, dv); o.touch = this.t; wreck.call(this, o, (Math.sign(o.x - this.x) || 1) * (5 + this.R() * 3), 11, Math.min(26, this.v * .4)); o.sr = [-1.6 - this.R(), (this.R() - .5) * 3, (Math.sign(o.x - this.x) || 1) * -2.4]; o.burnT = 2.2; this.explode(o.x, o.a, b); },
  step(inp) {
    const r = step.call(this, inp), dt = STEP * this.slow, e = this.e, R = this.R; for (const b of this.booms) { b.t += dt; b.a += b.v * dt; b.v *= Math.exp(-dt * 2.5); const z = this.S - b.a; for (const [i, t, dx, big] of [[0, .1, 1.6, 1.25], [1, .22, -1.7, 1.35], [2, .4, .4, 1.6]]) if (b.n === i && b.t > t) { b.n++; e.blast(b.x + dx * b.k, 1.6 + i * .8, z - i * .9, big * b.k, this.v * .3); if (i === 1) e.burst(b.x, 2, z, 8, 'soot', this.v * .3); } }
    for (const o of this.ents) if (o.burnT > 0) { o.burnT -= dt; if (R() < .55) e.burn(o.x + (R() - .5) * 1.6, 1 + o.y, this.S - o.a + (R() - .5) * 5, 1.2, 2, this.v * .3); if (R() < .16) e.puff(2, o.x, 2.4 + o.y + (e.base || 0), this.S - o.a, (R() - .5) * 2, 3 + R() * 2, this.v * .3, 1.2, 1.6, 4.4); }
    this.booms = this.booms.filter(b => b.t < 1.3); return r;
  },
  place(ex) {
    place.call(this, ex); const b = this.booms[this.booms.length - 1], m = this.shock; if (!m) return; m.visible = !!b && b.t < .55; if (!b) return;
    const z = this.S - b.a, y = this.ground(b.a, b.x), k = clamp(b.t / .55, 0, 1), f = (1 - clamp(b.t / 1.1, 0, 1)) * (.8 + .2 * Math.sin(b.t * 70)); if (m.visible) { m.position.set(b.x, y + .14, z); m.scale.setScalar((2 + 15 * (1 - (1 - k) ** 3)) * b.k); m.material.uniforms.k.value = k; }
    const D = this.e.u.uDP.value[3], C = this.e.u.uDC.value[3], q = this.seat && this.seat.visible ? .4 : 1; D.set(b.x, y + 3, z, .02); C.set(4.6, 1.7, .36).multiplyScalar(f * f * b.k * q);
  }
});
}
