/* ─────────────────────────────────────────────────────────────────────────────
   Grid page transition (WebGL, no libraries)

   When the router (js/router.js) switches pages, tiles aligned to the site's
   64px background grid grow outward from where the visitor clicked until they
   cover the screen, each wave front edged in glowing blue. The new page is
   swapped in underneath, then the tiles shrink away in a wave from the same
   spot to reveal it.

   API used by the router:
     window._rsTransition.cover([x, y])   -> Promise, resolves when covered
     window._rsTransition.reveal()        -> Promise, resolves when revealed

   Skipped (instant page switch) for visitors who prefer reduced motion or
   when WebGL is unavailable: the router simply doesn't find _rsTransition.
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  if (window._rsTransition) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var CELL = 64;            // must match body::before background-size
  var COVER_MS = 380;       // tiles grow outward from the click
  var REVEAL_MS = 460;      // tiles clear from the edges inward, ending at the click

  var canvas = document.createElement('canvas');
  canvas.id = 'rsPageTransition';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;width:100%;height:100%;z-index:10000;display:none;pointer-events:auto;cursor:progress';
  var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return;

  var VS = 'attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}';
  var FS = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform vec2 uView,uOrigin;',
    'uniform float uCell,uProgress,uReveal,uLight;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',
    'float ease(float x){return 1.-pow(1.-x,3.);}',
    'void main(){',
    '  vec2 p=vec2(vUv.x,1.-vUv.y)*uView;',             // css px, origin top-left like the page
    '  vec2 g=(p-.5)/uCell;',
    '  vec2 id=floor(g);',
    '  vec2 f=fract(g)-.5;',                             // -0.5..0.5 inside the cell
    '  vec2 c=(id+.5)*uCell+.5;',
    '  float far=max(max(length(uOrigin),length(uOrigin-vec2(uView.x,0.))),max(length(uOrigin-vec2(0.,uView.y)),length(uOrigin-uView)));',
    '  float dn=length(c-uOrigin)/far;',                // 0 at the click, 1 at the farthest corner
    '  float delay=(uReveal>.5?1.-dn:dn)*.62+hash(id)*.13;', // cover: outward, reveal: inward
    '  float t=clamp((uProgress-delay)/.25,0.,1.);',
    '  float s=uReveal>.5?1.-ease(t):ease(t);',          // tile size, 0..1 of a cell
    '  float m=max(abs(f.x),abs(f.y));',
    '  float edgePx=(s*.5-m)*uCell;',                    // px inside the tile edge (negative = outside)
    '  float a=smoothstep(-.6,.6,edgePx)*step(.001,s);',
    '  if(s>.999)a=1.;',
    '  float active=4.*t*(1.-t);',                       // 1 at the middle of a tile animating
    '  vec3 blue=vec3(.008,.41,.93),violet=vec3(.36,.18,.93),cyan=vec3(0.,.71,.85);',
    '  vec3 bg=uLight>.5?vec3(.945,.957,1.):vec3(.027,.035,.059);',
    '  float line=1.-smoothstep(.2,1.3,(.5-m)*uCell);',  // the site grid, drawn on the cover
    '  vec3 col=bg+blue*line*(uLight>.5?.05:.07);',
    '  vec3 glow=mix(cyan,mix(blue,violet,hash(id+7.)),.35+.65*t);',
    '  float edge=1.-smoothstep(0.,2.2,edgePx);',
    '  col=mix(col,glow,clamp(edge*(.25+.75*active)+active*.10,0.,1.));',
    '  gl_FragColor=vec4(col*a,a);',
    '}'
  ].join('\n');

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[rsTransition]', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, 'aPos');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  var U = {};
  ['uView', 'uOrigin', 'uCell', 'uProgress', 'uReveal', 'uLight'].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  var vw = 0, vh = 0, origin = [0, 0], raf = 0, job = 0;

  function fit() {
    vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(vw * dpr));
    canvas.height = Math.max(1, Math.round(vh * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  function draw(progress, reveal) {
    gl.uniform2f(U.uView, vw, vh);
    gl.uniform2f(U.uOrigin, origin[0], origin[1]);
    gl.uniform1f(U.uCell, CELL);
    gl.uniform1f(U.uProgress, progress);
    gl.uniform1f(U.uReveal, reveal ? 1 : 0);
    gl.uniform1f(U.uLight, document.documentElement.dataset.theme === 'light' ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // Runs one phase (cover or reveal) from progress 0 to 1.
  function run(ms, reveal) {
    var mine = ++job;
    cancelAnimationFrame(raf);
    return new Promise(function (resolve) {
      // Progress advances by frame time, capped per frame. If the browser
      // stalls (the new page decoding images, starting a video player), the
      // animation pauses for that frame instead of skipping ahead, which read
      // as a jump cut. The clock also starts on the first painted frame.
      var k = 0, last = -1;
      function tick(now) {
        if (mine !== job) return resolve();              // a newer phase took over
        if (last >= 0) k = Math.min(k + Math.min(now - last, 34) / ms, 1);
        last = now;
        draw(k, reveal);
        if (k < 1) raf = requestAnimationFrame(tick);
        else resolve();
      }
      raf = requestAnimationFrame(tick);
    });
  }

  function cover(at) {
    if (canvas.parentNode !== document.body) document.body.appendChild(canvas);
    canvas.style.display = 'block';
    fit();
    origin = at && isFinite(at[0]) ? [at[0], at[1]] : [vw / 2, vh / 2];
    draw(0, false);
    return run(COVER_MS, false);
  }
  function reveal() {
    if (canvas.style.display === 'none') return Promise.resolve();
    var p = run(REVEAL_MS, true), mine = job;
    return p.then(function () {
      if (mine === job) canvas.style.display = 'none'; // unless a new cover started meanwhile
    });
  }

  // handoff(): the router couldn't fetch the page and is doing a normal page
  // load instead. Leave the cover up and tell the next page to reveal itself.
  function handoff() {
    job++;
    try { sessionStorage.setItem('rs-tx-reveal', JSON.stringify(origin)); } catch (e) {} // reveal converges on the same click point
  }

  // preview(progress 0..1, isReveal, [x, y]): draw one still frame, for tuning.
  // preview(null) hides it again.
  function preview(progress, isReveal, at) {
    if (progress === null) { canvas.style.display = 'none'; return; }
    if (canvas.parentNode !== document.body) document.body.appendChild(canvas);
    canvas.style.display = 'block';
    fit();
    origin = at || [vw / 2, vh / 2];
    draw(progress, !!isReveal);
  }

  window._rsTransition = { cover: cover, reveal: reveal, handoff: handoff, preview: preview };

  // Arrived by a hand-off: start fully covered, then reveal this page.
  var handedOff = false;
  var handedOrigin = null;
  try {
    var saved = sessionStorage.getItem('rs-tx-reveal');
    sessionStorage.removeItem('rs-tx-reveal');
    if (saved) { handedOff = true; handedOrigin = JSON.parse(saved); }
  } catch (e) {}
  if (handedOff) {
    document.body.appendChild(canvas);
    canvas.style.display = 'block';
    fit();
    origin = handedOrigin && isFinite(handedOrigin[0]) ? handedOrigin : [vw / 2, vh / 2];
    draw(1, false);
    // The page's head script held a CSS grid cover since the first paint;
    // the WebGL cover is drawn now, so show the page beneath it.
    document.documentElement.classList.remove('rs-tx-hold');
    var held = document.getElementById('rsTxHold');
    if (held) held.remove();
    // Hold the cover while the page finishes loading (images, video player),
    // up to 0.7s, so the reveal runs on a quiet main thread.
    var go = function () {
      if (!go) return;
      go = null;
      requestAnimationFrame(function () { requestAnimationFrame(reveal); });
    };
    if (document.readyState === 'complete') go();
    else { window.addEventListener('load', function () { go && go(); }); setTimeout(function () { go && go(); }, 700); }
  }
})();
