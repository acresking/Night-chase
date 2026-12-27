// Fire: flame tongues, fireballs that cool into smoke, and soot. Drawn over what is behind them, so they never pile up into one white glare.
'use strict';
{
const FS = `uniform sampler2D tN;uniform float uT;varying vec4 k;varying float nr;
vec3 heat(float t){vec3 c=mix(vec3(.10,.008,.002),vec3(1.05,.13,.012),smoothstep(0.,.32,t));c=mix(c,vec3(2.1,.62,.05),smoothstep(.25,.62,t));return mix(c,vec3(3.,1.75,.55),smoothstep(.68,1.1,t));}
void main(){vec2 p=gl_PointCoord;float age=k.y,sd=k.z;vec4 o;
 if(k.w<.5){float h=1.-p.y;vec2 n1=texture2D(tN,vec2(p.x*.15+sd,p.y*.13+uT*.34+sd*3.)).ra,n2=texture2D(tN,vec2(p.x*.3-sd,p.y*.24+uT*.6)).ra;float n=n1.y*.6+n2.y*.4;
  float x=(p.x-.5)*2.+(n1.x-.5)*1.1*h+sin(sd*40.+uT*9.+h*5.)*.13*h;float w=.68*pow(max(1.-h,0.),.62)*smoothstep(-.02,.2,h);float b=1.-abs(x)/max(w,.001);
  float f=b*.75+(n-.5)*1.5+(.32-h*.62)-age*age*.95;float a=smoothstep(.02,.3,f)*smoothstep(0.,.1,b)*smoothstep(0.,.12,age+.05);o=vec4(heat(f*1.05-.04)*a,a*.72);}
 else{float c=cos(sd*6.3+age*.9),s=sin(sd*6.3+age*.9);vec2 q=mat2(c,-s,s,c)*(p-.5);float r=length(q)*2.;float n=texture2D(tN,q*.17+sd).a*.62+texture2D(tN,q*.4-sd+uT*.05).a*.38,l=.55+.9*n;
  float e=1.-r+(n-.5)*1.15;
  if(k.w<1.5){float a=smoothstep(.02,.34,e)*(1.-smoothstep(.55,1.,age));float t=e*1.25+.28-age*1.75;vec3 sm=vec3(.036,.031,.03)*l;o=vec4(mix(sm,heat(t),smoothstep(-.12,.2,t))*a,a*.86)*(1.-age*.25);}
  else if(k.w<2.5){float a=smoothstep(.05,.75,e)*smoothstep(0.,.18,age)*(1.-smoothstep(.35,1.,age))*.5;o=vec4(vec3(.034,.034,.038)*l*a,a);}
  else{float a=smoothstep(0.,.9,e)*smoothstep(0.,.1,age)*(1.-age)*(1.-age)*.62;o=vec4(mix(vec3(.13,.14,.165),vec3(.27,.28,.31),n)*l*a,a*.8);}}
 gl_FragColor=o*nr;}`;
Object.assign(Engine.prototype, {
  initFire() {
    const N = this.FN = this.lite ? 150 : 300, q = new THREE.BufferGeometry(); this.fp = new Float32Array(N * 3); this.fa = new Float32Array(N * 4); q.setAttribute('position', new THREE.BufferAttribute(this.fp, 3)); q.setAttribute('c', new THREE.BufferAttribute(this.fa, 4)); this.fires = Array.from({ length: N }, () => ({ l: 0 })); this.fi = 0;
    this.fpts = new THREE.Points(q, new THREE.ShaderMaterial({ uniforms: Object.assign({}, this.u, this.pU), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: COMMON + 'attribute vec4 c;varying vec4 k;varying float nr;uniform float uH;void main(){vec4 v=viewMatrix*vec4(bend(wy(position)),1.);nr=smoothstep(1.6,4.5,-v.z);k=c;gl_Position=projectionMatrix*v;gl_PointSize=c.x*nr*uH/max(-v.z,.5);}', fragmentShader: FS })); this.fpts.frustumCulled = false; this.fpts.renderOrder = 6; this.scene.add(this.fpts);
  },
  puff(type, x, y, z, vx, vy, vz, l, s0, s1, g = 0) { const p = this.fires[this.fi = (this.fi + 1) % this.FN]; p.type = type; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.l = p.m = l; p.s0 = s0; p.s1 = s1; p.g = g; p.sd = this.pR(); },
  // a fire that burns where it stands; r is how wide, vz how fast the street carries it back
  burn(x, y, z, r, size, vz) { const R = this.pR, b = this.base || 0; this.puff(0, x + (R() - .5) * r, y + b + size * .3, z + (R() - .5) * r, (R() - .5) * .5, 1.6 + R() * 1.5, vz, .34 + R() * .3, size * (.8 + R() * .5), size * .55); if (R() < .16) this.puff(2, x, y + b + size * .9, z, (R() - .5) * .8, 2.4 + R(), vz * 1.1, 1 + R() * .6, size * .8, size * 2.6); if (R() < .3) this.burst(x + (R() - .5) * r, y + .3, z, 1, 'ember', vz); if (R() < .3) this.burst(x, .25, z, 1, 'glow', vz, size); },
  blast(x, y, z, big, vz) { const R = this.pR, b = this.base || 0, n = this.lite ? 9 : 15; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(), s = (.5 + R()) * big; this.puff(1, x + Math.cos(a) * .3 * big, y + b + R() * .5, z + Math.sin(a) * .3 * big, Math.cos(a) * 2.5 * s, 1.2 + R() * 2.4 * big, vz + Math.sin(a) * 2.4 * s, .65 + R() * .6, .9 * big, (2.3 + R() * 1.3) * big, 1.5); } this.burst(x, y, z, this.lite ? 10 : 18, 'ember', vz); this.burst(x, y, z, 1, 'glow', vz, big * .9); },
  tyreSmoke(x, z, v, k, n = 1) { const R = this.pR, b = this.base || 0; for (let i = 0; i < n; i++) this.puff(3, x + (R() - .5) * .5, .28 + b, z + R() * .8, (R() - .5) * 2.4, .5 + R() * 1.1, v * (.2 + R() * .22), .75 + R() * .7, .5 + R() * .3, (2.4 + R() * 1.8) * (.6 + k * .5), -.4); },
  stepFire(dt) {
    const fl = .1 + (this.base || 0), P = this.fp, A = this.fa, L = this.fires, slow = Math.exp(-dt * .4), fast = Math.exp(-dt * 2.2); let any = false;
    for (let i = 0; i < L.length; i++) { const p = L[i]; if (!(p.l > 0)) continue; any = true; const n = i * 4, l = p.l -= dt; if (l <= 0) { A[n] = 0; continue; }
      p.vy -= p.g * dt; p.vx *= p.type === 1 ? fast : slow; p.x += p.vx * dt; p.y = Math.max(fl, p.y + p.vy * dt); p.z += p.vz * dt; const f = 1 - l / p.m; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; A[n] = p.s0 + (p.s1 - p.s0) * (1 - (1 - f) * (1 - f)); A[n + 1] = f; A[n + 2] = p.sd || 0; A[n + 3] = p.type; }
    if (any) { const g = this.fpts.geometry.attributes; g.position.needsUpdate = g.c.needsUpdate = true; } }
});
}
