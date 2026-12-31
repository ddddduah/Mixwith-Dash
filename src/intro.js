/* MIXWITH opening animation. Raw WebGL, no libraries.
   Two ribbons (cyan and navy) swirl round each other in 3D, then lock into the logo.
   The final pose is the exact logo geometry from logo.js, so the 3D mark and the flat one line up.

   Everything is a pure function of time: frame(t) draws the moment t, which is why it can be
   skipped, replayed, or inspected with MW.intro.seek(seconds). */
(function () {
  const G = MW.geo, TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const mix = (a, b, k) => a + (b - a) * k;
  const io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const out = (x) => 1 - Math.pow(1 - x, 4);
  const inn = (x) => x * x * x;

  /* The score, in seconds. Change the pacing here. */
  const T = {
    void: [.05, .95],      // night floods out from the button
    untie: [.1, 1.15],     // the mark comes undone
    dive: [.6, 1.6],       // camera swings to look down the spiral
    tie: [1.75, 2.95],     // ribbons thread back into the logo
    hit: 2.9,              // they lock: shockwave turns night to day
    flat: [3.2, 3.55],     // gloss settles into flat brand colour
    lockup: [3.5, 4.2],    // mark slides aside, letters write themselves
    fly: [4.85, 5.6],      // logo flies home to its corner
    board: 4.95,           // dashboard rises out of the surface
    end: 5.75
  };

  /* ---------- shaders ---------- */
  const f = (n) => Number(n).toFixed(5);
  const GEO = `
const float H=${f(G.h)},PHI=${f(G.phi)},LA=${f(G.La)},LS=${f(G.Ls)};
const vec2 A=vec2(${f(G.A[0])},${f(G.A[1])}),B=vec2(${f(G.B[0])},${f(G.B[1])}),MID=vec2(${f(G.mid[0])},${f(G.mid[1])});`;

  const RIBBON_V = `
attribute vec4 a;            // distance along the ribbon, angle round it, 0..1 position, distance to the nearer end
uniform vec2 uRes,uC;uniform float uS,uSide,uTie,uPhase,uR,uX,uTurns,uFat;uniform mat3 uRot,uWild;
varying vec3 vN,vP;varying float vMix;
${GEO}
const float PI=3.14159265,D=5.;
// exact logo pose: centre line and outward direction at distance l
void logo(float l,out vec2 c,out vec2 n){
  vec2 nd=vec2(cos(PHI),-sin(PHI)),d=vec2(sin(PHI),cos(PHI)),nb=vec2(cos(PHI),sin(PHI)),db=vec2(sin(PHI),-cos(PHI));
  if(l<0.){n=nd;c=A+nd*H-d*l;}
  else if(l<LA){float th=-PHI-l/H;n=vec2(cos(th),sin(th));c=A+n*H;}
  else if(l<LA+LS){n=vec2(-1.,0.);c=vec2(A.x-H,A.y+l-LA);}
  else if(l<2.*LA+LS){float th=PI-(l-LA-LS)/H;n=vec2(cos(th),sin(th));c=B+n*H;}
  else{n=nb;c=B+nb*H+db*(l-2.*LA-LS);}
  c=(c-MID)*vec2(.01,-.01);n*=vec2(1.,-1.);
  if(uSide>.5){c=-c;n=-n;}
}
// loose pose: one strand of a double helix that flares at both ends
float along(float s){return uSide>.5?.5-s:s-.5;}
vec3 wild(float s){float q=along(s),an=q*uTurns*6.2831853+uPhase+uSide*PI,r=uR*(.55+3.2*q*q);return vec3(q*uX,r*cos(an),r*sin(an));}
float tie(float s){float o=(1.-s)*.42;float k=clamp((uTie-o)/.58,0.,1.);return k*k*(3.-2.*k);}
vec3 centre(float l,float s,out vec3 n){
  vec2 lc,ln;logo(l,lc,ln);float m=tie(s);
  vec3 w=wild(s),t=normalize(wild(s+.01)-wild(s-.01));
  float an=along(s)*uTurns*6.2831853+uPhase+uSide*PI;
  vec3 wn=normalize(cross(t,vec3(0.,cos(an),sin(an))));
  n=normalize(mix(uWild*wn,uRot*vec3(ln,0.),m)+vec3(0.,0.,1e-4));
  return mix(uWild*w,uRot*vec3(lc,0.),m);
}
void main(){
  float l=a.x,s=a.z;vec3 n,n2;
  vec3 c=centre(l,s,n),c2=centre(l+.6,s+.0018,n2);
  vec3 t=normalize(c2-c+vec3(1e-6));n=normalize(n-t*dot(n,t));vec3 b=normalize(cross(t,n));
  float ca=cos(a.y),sa=sin(a.y),e=.74;                      // rounded slab cross section
  float v=sign(ca)*pow(abs(ca),e),z=sign(sa)*pow(abs(sa),e);
  float cap=clamp(a.w/7.,0.,1.);float q=sqrt(max(0.,1.-(1.-cap)*(1.-cap)));
  float th=.105,m=tie(s),wd=H*.01*mix(uFat,1.,m);
  vec3 p=c+n*v*wd+b*z*th*q;
  vec3 g=normalize(n*sign(ca)*pow(abs(v),1.7)/H*10.+b*sign(sa)*pow(abs(z),1.7)/th*.1+vec3(1e-6));
  vN=normalize(g*max(q,.15)+t*(s<.5?-1.:1.)*(1.-q));vP=p;
  float k=clamp((l-LA-LS*.294)/(LS*.588),0.,1.);vMix=mix(k,1.-k,uSide);
  float dist=D-p.z;vec2 ndc=vec2(uC.x/uRes.x*2.-1.,1.-uC.y/uRes.y*2.);
  gl_Position=vec4(ndc*dist+p.xy*uS*D*2./uRes,(20.1*dist-4.)/19.9,dist);
}`;
  const RIBBON_F = `precision highp float;
varying vec3 vN,vP;varying float vMix;uniform float uGloss,uAlpha,uSweep,uNight,uMatte;uniform vec2 uLight;
void main(){
  vec3 n=normalize(vN),v=normalize(vec3(0.,0.,5.)-vP);if(dot(n,v)<0.)n=-n;
  vec3 base=mix(vec3(0.,.5255,.8039),vec3(.1059,.1765,.4392),vMix);
  vec3 L=normalize(vec3(uLight,1.15));float nl=max(dot(n,L),0.),fr=pow(1.-max(dot(n,v),0.),3.);
  vec3 r=reflect(-v,n);
  float soft=smoothstep(.35,.95,dot(r,normalize(vec3(uLight.x,uLight.y+.4,.5))));          // big window light
  float strip=smoothstep(.16,.0,abs(r.x*.75+r.y*.65-.42))*smoothstep(-.2,.5,r.z);           // tube light
  float spec=pow(max(dot(r,L),0.),60.);
  vec3 c=base*(.5+.72*nl)+mix(vec3(.25,.62,1.),vec3(1.),.45)*(soft*.2+strip*.2+spec*.55);
  c+=mix(vec3(.55,.75,.95)*.35,vec3(.25,.7,1.)*1.1,uNight)*fr;
  c+=base*uNight*.18;
  // matte: brand colour with only a soft turn at the edges, no highlights
  vec3 mn=normalize(n+vec3(0.,0.,.9));c=mix(c,base*(.74+.3*max(dot(mn,L),0.)),uMatte);
  float sw=exp(-pow((vP.x+vP.y*.45-uSweep)*5.,2.));c+=sw*.5;
  c=mix(base+sw*.25*(1.-uGloss),c,uGloss);
  float near=smoothstep(.15,1.1,5.-vP.z);
  gl_FragColor=vec4(mix(c*.75,c,near),1.)*uAlpha;
}`;

  const BACK_V = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const BACK_F = `precision highp float;
uniform vec2 uRes,uO,uC;uniform float uDpr,uOpen,uShock,uTime,uWarp,uGlow,uRing,uDots;
float hash(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  vec2 q=px-uC;float r=length(q),far=length(uRes)*.62;
  float night=smoothstep(uOpen+1.,uOpen-1.,length(px-uO))*smoothstep(uShock-1.,uShock+1.,r);
  // the floor: a deep blue pool of light, a dot grid, and streaks while we fall down the spiral
  vec3 c=vec3(.022,.036,.105)+vec3(.05,.17,.46)*uGlow*exp(-r*r/(far*far*.16));
  vec2 g=mod(px-uC,28.)-14.;float dotm=smoothstep(1.7,.6,length(g));
  c+=dotm*vec3(.13,.25,.52)*uDots*smoothstep(far*1.5,0.,r);
  float an=atan(q.y,q.x)/6.2831853+.5,id=floor(an*150.),h=hash(id);
  float lane=abs(fract(an*150.)-.5),run=fract(h*7.+uTime*(.7+h)-log(r+8.)*.42);
  c+=smoothstep(.34,.0,lane)*pow(run,9.)*step(.45,h)*uWarp*smoothstep(20.,far*.7,r)*mix(vec3(.1,.6,1.),vec3(.45,.55,1.),hash(id+3.));
  // bright lip on the opening edge and on the shockwave
  float lip=exp(-abs(length(px-uO)-uOpen)*.05)*step(uOpen,far*2.2);
  c+=lip*vec3(0.,.42,.72)*.8;
  float d=r-uShock;c+=exp(-max(d,0.)*.018)*vec3(.25,.75,1.)*uRing;
  c+=exp(-max(d,0.)*.12)*vec3(1.)*uRing;
  vec4 col=vec4(c,1.)*night;
  // on the light side the wave is a ridge in the surface, lit from the top left like every other surface
  float day=1.-night;float w=exp(-pow((d+46.)/22.,2.))+.5*exp(-pow((d+120.)/30.,2.));
  float lit=dot(q/max(r,1.),vec2(-.7071,-.7071))*w*uRing*day*step(1.,uShock);
  col+=lit>0.?vec4(1.)*lit*.9:vec4(.16,.21,.36,1.)*(-lit)*.34;
  gl_FragColor=col;
}`;

  const DUST_V = `attribute vec4 a;uniform vec2 uRes,uC;uniform float uS,uTime,uPull,uBoom,uDpr,uOn;varying vec4 vC;
void main(){
  float an=a.x*6.2831853+uTime*(1.1+a.y*2.4),rad=(.35+2.6*a.z)*mix(1.,.12,uPull);
  vec3 p=vec3(cos(an)*rad,sin(an)*rad,(a.w-.5)*5.*(1.-uPull)+mod(uTime*2.*a.y,2.)-1.);
  float th=a.x*6.2831853;float go=(1.-exp(-uBoom*3.4))*(1.2+4.6*a.z*a.y+a.y);
  vec3 q=vec3(cos(th)*go,sin(th)*go-uBoom*uBoom*.25,(a.w-.5)*2.);
  p=uBoom>0.?q:p;float d=max(5.-p.z,.3);
  vec2 ndc=vec2(uC.x/uRes.x*2.-1.,1.-uC.y/uRes.y*2.);
  gl_Position=vec4(ndc+p.xy*uS*5./d*2./uRes,0.,1.);
  float life=uBoom>0.?max(0.,1.-uBoom/(.7+a.w*.9)):1.;
  gl_PointSize=(1.5+4.*a.w*a.w)*uDpr*5./d*(uBoom>0.?.6+life:1.);
  vec3 c=a.w>.5?vec3(0.,.55,.86):(uBoom>0.?vec3(.11,.18,.46):vec3(.55,.7,1.));
  vC=vec4(c,1.)*life*uOn*(.35+.65*a.y);
}`;
  const DUST_F = `precision mediump float;varying vec4 vC;void main(){gl_FragColor=vC*smoothstep(.5,.3,length(gl_PointCoord-.5));}`;

  /* ---------- engine ---------- */
  let gl, cv, prog = {}, buf = {}, count = 0, dpr = 1, sharp = 2, ok = false;
  const build = (vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
    return { p, u };
  };
  const use = (g, vals) => {
    gl.useProgram(g.p);
    for (const k in vals) {
      if (!g.u[k]) continue;
      const [loc, type] = g.u[k], v = vals[k];
      if (type === gl.FLOAT) gl.uniform1f(loc, v); else if (type === gl.FLOAT_VEC2) gl.uniform2f(loc, v[0], v[1]); else gl.uniformMatrix3fv(loc, false, v);
    }
  };
  const feed = (g, name, b, size) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    const at = gl.getAttribLocation(g.p, name);
    for (let i = 0; i < 4; i++) if (i !== at) gl.disableVertexAttribArray(i);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  };
  const init = (canvas) => {
    cv = canvas;
    try {
      gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!gl) return false;
      prog = { ribbon: build(RIBBON_V, RIBBON_F), back: build(BACK_V, BACK_F), dust: build(DUST_V, DUST_F) };
    } catch (e) { console.warn('MIXWITH intro: 3D is off, using the flat version.', e); gl = null; return false; }
    // ribbon mesh: NU steps along, NA steps round; its ends follow the logo's cut ends
    const NU = 300, NA = 36, v = [], idx = [];
    for (let j = 0; j <= NA; j++) {
      const an = j / NA * TAU, ca = Math.cos(an), x = Math.sign(ca) * Math.pow(Math.abs(ca), .74);
      const l0 = -G.diagLen(x), l1 = 2 * G.La + G.Ls + G.hookLen(x);
      for (let i = 0; i <= NU; i++) { const s = i / NU, l = mix(l0, l1, s); v.push(l, an, s, Math.min(l - l0, l1 - l)); }
    }
    for (let j = 0; j < NA; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + NU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    count = idx.length;
    const mk = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    buf.v = mk(gl.ARRAY_BUFFER, new Float32Array(v)); buf.i = mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx));
    buf.q = mk(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]));
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    buf.d = mk(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: 420 * 4 }, rnd)));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    cv.addEventListener('webglcontextlost', () => { ok = false; });
    return ok = true;
  };
  const rot = (x, y, z = 0) => { // column-major Rx * Ry * Rz
    const [a, b, c, d, e, g] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
    return [c * e, a * g + b * d * e, b * g - a * d * e, -c * g, a * e - b * d * g, b * e + a * d * g, d, -b * c, a * c];
  };
  const draw = (o) => {
    if (!ok) return;
    const W = innerWidth, Hh = innerHeight; dpr = Math.min(sharp, devicePixelRatio || 1);
    const pw = Math.round(W * dpr), ph = Math.round(Hh * dpr);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const all = Object.assign({ uRes: [W, Hh], uDpr: dpr }, o);
    if (o.back) { gl.disable(gl.DEPTH_TEST); use(prog.back, all); feed(prog.back, 'p', buf.q, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (o.uOn > 0) { gl.disable(gl.DEPTH_TEST); use(prog.dust, all); feed(prog.dust, 'a', buf.d, 4); gl.drawArrays(gl.POINTS, 0, 420); }
    if (o.uAlpha > 0) {
      gl.enable(gl.DEPTH_TEST); feed(prog.ribbon, 'a', buf.v, 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.i);
      [0, 1].forEach((side) => { use(prog.ribbon, Object.assign(all, { uSide: side })); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0); });
    }
  };
  const REST = { uTie: 1, uPhase: 0, uR: .7, uX: 6, uTurns: 1.6, uFat: 1, uWild: rot(0, 0), uGloss: 1, uAlpha: 1, uSweep: -9, uNight: 0, uLight: [-.6, .75], uMatte: 1, uOn: 0 };

  /* ---------- login pose: the mark floats and leans towards the pointer ---------- */
  let loop = 0, idle = null, aim = [0, 0], lean = [0, 0];
  addEventListener('pointermove', (e) => { aim = [e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1]; }, { passive: true });
  const markBox = (el) => { const r = el.getBoundingClientRect(); return { c: [r.left + r.width / 2, r.top + r.height / 2], s: r.height / 1.82 }; };
  const idleFrame = (now) => {
    const m = markBox(idle), t = now / 1000;
    lean = lean.map((v, i) => v + (aim[i] - v) * .06);
    draw(Object.assign({}, REST, { uC: [m.c[0], m.c[1] + Math.sin(t * 1.3) * 3], uS: m.s, uRot: rot(lean[1] * .35 + Math.sin(t * .9) * .05, lean[0] * .5 + Math.sin(t * .7) * .1), uLight: [-.6 + lean[0] * .8, .75 - lean[1] * .7] }));
  };
  const rest = (el) => { stop(); idle = el; cv.hidden = false; const go = (n) => { if (!idle) return; idleFrame(n); loop = requestAnimationFrame(go); }; loop = requestAnimationFrame(go); idleFrame(performance.now()); };
  const stop = () => { cancelAnimationFrame(loop); idle = null; };

  /* ---------- the opening ---------- */
  let cur = null;
  const place = (el, x, y, k, a = 1) => { el.style.transform = `translate(${x}px,${y}px) scale(${k})`; el.style.opacity = a; };

  function frame(t) {
    const { from, origin, lock, home, cues } = cur, W = innerWidth, Hh = innerHeight, C = [W / 2, Hh / 2 - 6];
    const reach = Math.hypot(W, Hh);
    const big = Math.min(Hh * .4, W * .62) / 1.82;                       // px per world unit, mark centred on screen
    const word = Math.min(W * .8, 780) / 1000;                            // final logo scale, centred on screen
    const un = io(span(t, ...T.untie)), tie = span(t, ...T.tie), dive = io(span(t, ...T.dive));
    const after = Math.max(0, t - T.hit), punch = t < T.hit ? 0 : Math.exp(-after * 7) * Math.cos(after * 22);
    const shake = Math.exp(-after * 9) * (t >= T.hit ? 7 : 0);
    const c = [mix(from.c[0], C[0], un) + Math.sin(t * 90) * shake, mix(from.c[1], C[1], un) + Math.cos(t * 77) * shake];
    const s = mix(from.s, big, un) * (1 + .13 * punch) * (1 + .9 * un * (1 - out(tie)) * .6);
    const gone = span(t, ...T.flat), spin = 1 - out(span(t, T.tie[0], T.hit + .1));
    const shock = t < T.hit ? 0 : out(span(t, T.hit, T.hit + 1.15)) * reach * .75;
    draw(Object.assign({}, REST, {
      back: t < T.hit + 1.3, uC: c, uS: s, uTime: t, uO: origin,
      uOpen: inn(span(t, ...T.void)) * reach * 1.15 + (t > 0 ? 6 : 0),
      uShock: shock, uRing: t < T.hit ? 0 : Math.pow(1 - span(t, T.hit, T.hit + 1.1), 1.4),
      uWarp: dive * (1 - span(t, 2.1, 2.7)) * 1.1, uGlow: .55 + .8 * tie, uDots: 1 - dive * .75 + tie * .6,
      uTie: t < 1.4 ? 1 - un : tie * tie * (3 - 2 * tie) * 1.0,
      uPhase: 1.4 * t + 1.9 * t * t, uR: mix(mix(.7, 1.15, dive), .42, io(span(t, 1.65, 2.4))), uX: mix(4, 9, un), uTurns: mix(1.1, 1.9, un), uFat: mix(1, 1.35, un),
      uWild: rot(mix(.1, -.12, dive), mix(0, -1.38, dive) + 1.2 * io(span(t, 1.6, 2.35)), 0),
      uRot: rot(spin * un * .35 + lean[1] * .35 * (1 - un), -spin * un * .9 + lean[0] * .5 * (1 - un)),
      uMatte: 1 - un, uGloss: 1 - io(gone), uSweep: mix(-1.8, 2, span(t, 2.98, 3.5)), uNight: un * (1 - span(t, T.hit, T.hit + .15)),
      uAlpha: t < T.flat[1] ? 1 : 0,
      uPull: tie, uBoom: after, uOn: t < T.hit ? span(t, .7, 1.3) : 1
    }));

    // the flat logo takes over on the frame where the 3D one has finished flattening
    const mv = io(span(t, ...T.lockup)), fly = io(span(t, ...T.fly)), k0 = big / 100;
    const k = mix(k0, word, mv), ax = mix(G.mid[0], 500, mv);
    const x = C[0] - ax * k, y = C[1] - G.mid[1] * k;
    if (fly > 0) { const h = home(); place(lock.el, mix(x, h.left, fly), mix(y, h.top, fly), mix(k, h.width / 1000, fly)); }
    else place(lock.el, x, y, k, ok ? (t >= T.flat[1] ? 1 : 0) : span(t, .3, .9));
    lock.letters.forEach((p, i) => {
      const e = out(span(t, T.lockup[0] + .16 + i * .048, T.lockup[0] + .62 + i * .048));
      p.style.strokeDashoffset = 1 - e; p.style.opacity = e > 0 ? 1 : 0;
    });
    cues.forEach((q) => { if (!q.done && t >= q.at) { q.done = true; q.run(); } });
  }

  /* play({from, origin, lock, home, covered, board, done})
     covered: the screen is fully dark, swap what is underneath. board: bring the dashboard up. */
  function play(o) {
    stop(); cv.hidden = false; document.documentElement.classList.add('playing');
    cur = Object.assign({}, o, { lock: { el: o.lock, letters: [...o.lock.querySelectorAll('g:last-child path')] },
      cues: [{ at: ok ? T.void[1] + .05 : .3, run: o.covered }, { at: T.hit + .12, run: o.day }, { at: T.board, run: o.board }, { at: T.end, run: finish }] });
    cur.lock.letters.forEach((p) => { p.style.strokeDasharray = '1 1'; });
    o.lock.hidden = false;
    let shift = ok ? 0 : 2.9, t0 = performance.now(); // without WebGL, start from the flat logo
    cur.skip = () => { const t = (performance.now() - t0) / 1000 + shift; if (t < T.fly[0]) shift += T.fly[0] - t; };
    let last = 0, slow = 0;
    const go = (now) => { if (!cur || cur.hold) return;
      if (last && now - last > 42) slow++; last = now;                 // on slow machines, trade sharpness for smoothness
      if (slow > 8 && sharp > 1) { sharp = Math.max(1, sharp - .5); slow = 0; }
 frame(Math.max(0, (now - t0) / 1000) + shift); if (cur) loop = requestAnimationFrame(go); };
    frame(shift ? .31 : 0); loop = requestAnimationFrame(go);
  }
  /* The everyday sign-in: the mark goes straight to its corner while the dashboard comes up.
     Under a second, and the dashboard is usable the whole time. */
  function quick(o) {
    stop(); cv.hidden = true;
    const el = o.lock, letters = [...el.querySelectorAll('g:last-child path')], t0 = performance.now(), D = 700;
    const k0 = o.from.s / 100, x0 = o.from.c[0] - G.mid[0] * k0, y0 = o.from.c[1] - G.mid[1] * k0;
    letters.forEach((p) => { p.style.strokeDasharray = '1 1'; });
    el.hidden = false;
    const go = (now) => {
      const t = clamp((now - t0) / D), e = io(t), h = o.home();
      place(el, mix(x0, h.left, e), mix(y0, h.top, e), mix(k0, h.width / 1000, e));
      letters.forEach((p, i) => { const q = out(span(t, .35 + i * .025, .72 + i * .025)); p.style.strokeDashoffset = 1 - q; p.style.opacity = q > 0 ? 1 : 0; });
      if (t < 1) requestAnimationFrame(go); else { o.done(); el.hidden = true; }
    };
    go(t0);
  }
  function finish() { document.documentElement.classList.remove('playing'); const d = cur.done, l = cur.lock.el; stop(); cv.hidden = true; if (gl) gl.clear(gl.COLOR_BUFFER_BIT); d(); l.hidden = true; cur = null; }

  MW.intro = { init, rest, stop, play, quick, T, markBox, skip: () => cur && cur.skip(), get playing() { return !!cur; },
    seek: (t) => { if (!cur) return; cur.hold = true; cancelAnimationFrame(loop); frame(t); } };
})();
