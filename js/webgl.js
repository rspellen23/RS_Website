/* ─────────────────────────────────────────────────────────────────────────────
   Grid trace (WebGL, no libraries, works on file:// and http://)

   Every page has a fixed 64px blue background grid (body::before). This draws
   a matching grid on a fixed full-screen canvas behind the content and lights
   it up where the cursor travels: grid lines and their intersections glow,
   the tiles along the path fill in softly, and everything fades out over
   about a second. A click sends a ring of light out across the grid.

   Touch screens: the grid lights up under a finger and stays lit while it is
   held, the trail follows a drag or scroll, and each tap sends a smaller ring.

   Off for visitors who prefer reduced motion. The animation loop stops
   whenever nothing is lit.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (window._rsGL) return;
  window._rsGL = { trace: false };

  var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  if (mq('(prefers-reduced-motion: reduce)')) return;

  var CELL = 64;            // must match body::before background-size
  var TRAIL_SCALE = 8;      // trail buffer is 1/8 of the viewport
  var RADIUS = 78;          // css px, width of the lit path
  var FADE = 0.75;          // trail fade per second (1 = gone in ~1s)
  var RIPPLE_SPEED = 720;   // css px per second
  var RIPPLE_LIFE = 1.5;    // seconds
  var IDLE_MS = 1800;       // stop the loop this long after the last activity

  var canvas = document.createElement('canvas');
  canvas.id = 'rsGridTrace';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;pointer-events:none;z-index:0';
  var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[rsGL]', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function program(fs) {
    var v = compile(gl.VERTEX_SHADER, 'attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}');
    var f = compile(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    var p = gl.createProgram();
    gl.attachShader(p, v); gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i); u[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  }

  // Trail buffer: red channel = how lit each spot is. Fades linearly, and a
  // soft capsule is stamped along the segment the cursor moved this frame.
  var TRAIL_FS = [
    'precision mediump float;',
    'varying vec2 vUv;',
    'uniform sampler2D uPrev;',
    'uniform vec2 uA,uB,uView;',
    'uniform float uRadius,uAmt,uFade;',
    'float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.);return length(pa-ba*h);}',
    'void main(){',
    '  float v=texture2D(uPrev,vUv).r-uFade;',
    '  vec2 p=vec2(vUv.x,1.-vUv.y)*uView;',
    '  float d=seg(p,uA,uB);',
    '  v+=uAmt*exp(-d*d/(uRadius*uRadius));',
    '  gl_FragColor=vec4(clamp(v,0.,1.),0.,0.,1.);',
    '}'
  ].join('\n');

  // Display: grid lines, intersection nodes and tile fills, brightness taken
  // from the trail plus any click ripples.
  var DRAW_FS = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uTrail;',
    'uniform vec2 uView;',
    'uniform float uCell,uLight;',
    'uniform vec4 uRip[4];',
    'float trail(vec2 css){return texture2D(uTrail,vec2(css.x/uView.x,1.-css.y/uView.y)).r;}',
    'void main(){',
    '  vec2 p=vec2(vUv.x,1.-vUv.y)*uView;',
    '  vec2 g=(p-.5)/uCell;',
    '  vec2 f=abs(fract(g+.5)-.5)*uCell;',          // css px to the nearest line on each axis
    '  float line=max(1.-smoothstep(.2,1.3,f.x),1.-smoothstep(.2,1.3,f.y));',
    '  float node=1.-smoothstep(1.,3.2,length(f));',
    '  vec2 cc=(floor(g)+.5)*uCell+.5;',
    '  float t=trail(p);',
    '  float tile=trail(cc);',
    '  float rip=0.;',
    '  for(int i=0;i<4;i++){',
    '    vec4 r=uRip[i];',
    '    if(r.w>0.){',
    '      float d=abs(length(p-r.xy)-r.z);',
    '      rip+=r.w*(1.-smoothstep(0.,70.,d));',
    '    }',
    '  }',
    '  float e=clamp(t+rip,0.,1.);',
    '  float te=clamp(tile+rip*.6,0.,1.);',
    '  vec3 cyan=vec3(0.,.71,.85),blue=vec3(.008,.41,.93),violet=vec3(.36,.18,.93);',
    '  vec3 c=mix(cyan,blue,smoothstep(.05,.45,e));',
    '  c=mix(c,violet,smoothstep(.55,1.,e)*.55);',
    '  float a=line*e*.85+node*e+te*te*.10;',
    '  vec3 col=c*a;',
    '  col+=vec3(.75,.88,1.)*node*smoothstep(.45,1.,e)*.8*(1.-uLight);',   // hot white node cores in dark mode
    '  a=clamp(a,0.,1.)*(uLight>.5?.8:1.);',
    '  gl_FragColor=vec4(min(col,vec3(a)),a);',
    '}'
  ].join('\n');

  var PT = program(TRAIL_FS), PD = program(DRAW_FS);
  if (!PT || !PD) return;

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  function target(w, h) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex: tex, fb: fb, w: w, h: h };
  }

  var vw = 0, vh = 0, trailA, trailB;
  // The canvas uses the same fixed box as the body::before grid, so measure it
  // rather than innerWidth/innerHeight (they differ on phones while scrolling).
  function fitCanvas() {
    vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(vw * dpr));
    canvas.height = Math.max(1, Math.round(vh * dpr));
  }
  function resize() {
    fitCanvas();
    lastW = vw;
    var tw = Math.max(1, Math.ceil(vw / TRAIL_SCALE)), th = Math.max(1, Math.ceil(vh / TRAIL_SCALE));
    if (trailA) { gl.deleteTexture(trailA.tex); gl.deleteTexture(trailB.tex); gl.deleteFramebuffer(trailA.fb); gl.deleteFramebuffer(trailB.fb); }
    trailA = target(tw, th); trailB = target(tw, th);
  }

  var cur = null, prev = null, moved = false, touching = false, ripples = [], lastActive = 0, running = false, last = 0;
  var HOLD = 2.6;           // how fast a held finger lights its spot (per second)

  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    // 1. Update the trail (fade + stamp the cursor segment).
    gl.useProgram(PT.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, trailB.fb);
    gl.viewport(0, 0, trailB.w, trailB.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, trailA.tex);
    gl.uniform1i(PT.u.uPrev, 0);
    gl.uniform2f(PT.u.uView, vw, vh);
    gl.uniform1f(PT.u.uRadius, RADIUS);
    gl.uniform1f(PT.u.uFade, FADE * dt);
    var a = prev || cur, b = cur, amt = 0;
    if (moved && a && b) {
      var dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
      amt = Math.min(dist / 30, 1) * 0.55;
    }
    if (touching && cur) amt = Math.max(amt, HOLD * dt); // a resting finger keeps its spot lit
    gl.uniform2f(PT.u.uA, a ? a[0] : -1e4, a ? a[1] : -1e4);
    gl.uniform2f(PT.u.uB, b ? b[0] : -1e4, b ? b[1] : -1e4);
    gl.uniform1f(PT.u.uAmt, amt);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    var t = trailA; trailA = trailB; trailB = t;
    prev = cur; moved = false;

    // 2. Advance ripples.
    var rip = new Float32Array(16);
    ripples = ripples.filter(function (r) { r.age += dt; return r.age < RIPPLE_LIFE; });
    ripples.slice(-4).forEach(function (r, i) {
      var k = 1 - r.age / RIPPLE_LIFE;
      rip[i * 4] = r.x; rip[i * 4 + 1] = r.y; rip[i * 4 + 2] = r.age * RIPPLE_SPEED; rip[i * 4 + 3] = k * k * (r.strength || 0.9);
    });

    // 3. Draw the lit grid.
    gl.useProgram(PD.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, trailA.tex);
    gl.uniform1i(PD.u.uTrail, 0);
    gl.uniform2f(PD.u.uView, vw, vh);
    gl.uniform1f(PD.u.uCell, CELL);
    gl.uniform1f(PD.u.uLight, document.documentElement.dataset.theme === 'light' ? 1 : 0);
    gl.uniform4fv(PD.u.uRip, rip);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    if (ripples.length || touching) lastActive = now;
    if (now - lastActive > IDLE_MS || document.hidden) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() {
    lastActive = performance.now();
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    cur = [e.clientX, e.clientY];
    moved = true;
    wake();
  }, { passive: true });
  window.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    ripples.push({ x: e.clientX, y: e.clientY, age: 0 });
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', function () { cur = prev = null; });

  // Touch: light up under the finger, trail while it drags or scrolls the
  // page, and a softer ring on each tap. Touch events (not pointer events)
  // because pointer events stop as soon as the browser starts scrolling.
  function firstTouch(e) { var t = e.touches && e.touches[0]; return t ? [t.clientX, t.clientY] : null; }
  window.addEventListener('touchstart', function (e) {
    var p = firstTouch(e);
    if (!p) return;
    cur = prev = p;
    touching = true;
    ripples.push({ x: p[0], y: p[1], age: 0, strength: 0.6 });
    wake();
  }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    var p = firstTouch(e);
    if (!p) return;
    cur = p;
    moved = true;
    wake();
  }, { passive: true });
  function touchEnd(e) { if (!e.touches || !e.touches.length) { touching = false; cur = prev = null; } }
  window.addEventListener('touchend', touchEnd, { passive: true });
  window.addEventListener('touchcancel', touchEnd, { passive: true });

  // Phone address bars change the height while scrolling: just follow it.
  // Only a width change (rotation, window resize) rebuilds the trail.
  var rt = 0, lastW = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      if (canvas.clientWidth !== lastW) resize(); else fitCanvas();
      wake();
    }, 150);
  });

  document.body.insertBefore(canvas, document.body.firstChild);
  resize();
  window._rsGL.trace = true;
})();
