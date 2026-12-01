/* Sub-Shutters homepage — rebuilt from the extracted Framer spec.
   Loader timeline, WebGL bend carousel, cursor states and transitions match
   the values read from the shipped CSS + compiled custom-code bundle. */
(function () {
  'use strict';

  var BASE = 'images/';

  var ITEMS = [
    { title: 'Afternoon Objects', tag: 'Still life, 2026',   file: 'watch-dial-macro.jpg',          slug: 'afternoon-objects' },
    { title: 'Petals',            tag: 'Botanical, 2026',    file: 'white-wildflower-closeup.jpg',  slug: 'petals' },
    { title: 'Blue Morpho',       tag: 'Nature, 2026',       file: 'blue-morpho/blue-sky-field-clouds.jpg', slug: 'blue-morpho' },
    { title: 'Long Neck',         tag: 'Animals, 2026',      file: 'macaque-mother-baby.jpg',       slug: 'long-neck' },
    { title: 'Moka',              tag: 'Still life, 2025',   file: 'vintage-motorcycle-bw.jpg',     slug: 'moka' },
    { title: 'White Rooms',       tag: 'Architecture, 2025', file: 'corridor-sky-frames.jpg',       slug: 'white-rooms' },
    { title: 'Soft Animals',      tag: 'Animals, 2025',      file: 'orange-kitten-peeking.jpg',     slug: 'soft-animals' },
    { title: 'Red Light',         tag: 'Portrait, 2025',     file: 'silhouette-portrait-sunset.jpg',slug: 'red-light' },
    { title: 'Cobalt',            tag: 'Still life, 2024',   file: 'palm-stump-blue-sky.jpg',       slug: 'cobalt' },
    { title: 'Desert Notes',      tag: 'Landscape, 2024',    file: 'orange-sunset-skyline.jpg',     slug: 'desert-notes' },
    { title: 'Red Season',        tag: 'Botanical, 2024',    file: 'bare-tree-mist-bw.jpg',         slug: 'red-season' },
    { title: 'Concrete Peak',     tag: 'Architecture, 2024', file: 'adiyogi-statue-sky.jpg',        slug: 'concrete-peak' }
  ];

  var LOADER_FILES = [
    'watch-dial-macro.jpg', 'white-wildflower-closeup.jpg',
    'dragonfly-on-leaf.jpg', 'macaque-mother-baby.jpg',
    'orange-kitten-peeking.jpg', 'corridor-sky-frames.jpg',
    'mysore-palace-night.jpg', 'orange-sunset-skyline.jpg',
    'golden-temple-gopuram.jpg', 'spotted-cat-color.jpg'
  ];

  var CFG = {
    cardW: 214, cardH: 266, gap: 10,
    bend: 1, bendReach: 1, edgeZone: 0.1, edgeStretch: 2.5, edgeFade: false,
    speed: 40, introSpeed: 2200, introLength: 0.9,
    scrollSpeed: 0.5, scrollWeight: 0.55, dimAmount: 0.6,
    insetBottom: 56, Oe: 1260, ke: 720
  };

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* Cubic-bezier solver copied from the shipped bundle (8 Newton iterations). */
  function cubicBezier(x1, y1, x2, y2) {
    var i = 3 * x1, a = 3 * (x2 - x1) - i, o = 1 - i - a;
    var s = 3 * y1, c = 3 * (y2 - y1) - s, l = 1 - s - c;
    function u(e) { return ((o * e + a) * e + i) * e; }
    function d(e) { return ((l * e + c) * e + s) * e; }
    function f(e) { return (3 * o * e + 2 * a) * e + i; }
    return function (e) {
      var t = e;
      for (var n = 0; n < 8; n++) {
        var v = f(t);
        if (Math.abs(v) < 1e-6) break;
        t -= (u(t) - e) / v;
      }
      return d(clamp(t, 0, 1));
    };
  }

  /* ------------------------------------------------------------------ */
  /* Loader                                                              */
  /* ------------------------------------------------------------------ */

  function runLoader() {
    // The live component has oncePerSession:false: it replays on every full
    // page load, but still writes the session flag that other code can read.
    try { sessionStorage.setItem('bend-intro', '1'); } catch (e) {}

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var navSkip = false;
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      if (nav && nav.name) navSkip = new URL(nav.name).pathname !== window.location.pathname;
    } catch (e) {}

    if (reduce || navSkip) {
      window.__bendIntroDone = true;
      window.dispatchEvent(new Event('bend:intro'));
      return;
    }

    var overlay = document.createElement('div');
    overlay.className = 'loader';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="loader__frame"><div class="loader__images">' +
      LOADER_FILES.map(function (f) { return '<img src="' + BASE + f + '" alt="" decoding="async">'; }).join('') +
      '</div></div>' +
      '<div class="loader__row">' +
        '<span class="loader__mask"><span class="loader__name">Sub-Shutters</span></span>' +
        '<span class="loader__mask"><span class="loader__label loader__muted">Developing</span></span>' +
        '<span class="loader__mask loader__mask--right"><span class="loader__count">000</span></span>' +
      '</div>';
    document.body.appendChild(overlay);

    var docEl = document.documentElement;
    var oldOverflow = docEl.style.overflow;
    docEl.style.overflow = 'hidden';

    var frame = overlay.querySelector('.loader__frame');
    var images = Array.prototype.slice.call(overlay.querySelectorAll('.loader__images img'));
    // Framer staggers [name, counter, label], not visual DOM order.
    var labels = [
      overlay.querySelector('.loader__name'),
      overlay.querySelector('.loader__count'),
      overlay.querySelector('.loader__label')
    ];
    var counter = overlay.querySelector('.loader__count');
    var animations = [];
    var timers = [];

    labels.forEach(function (el, i) {
      animations.push(el.animate(
        [{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }],
        { duration: 700, delay: 150 + i * 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' }
      ));
    });

    animations.push(frame.animate(
      [
        { clipPath: 'inset(100% 0% 0% 0%)', transform: 'scale(1.08)' },
        { clipPath: 'inset(0% 0% 0% 0%)', transform: 'scale(1)' }
      ],
      { duration: 1100, delay: 350, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' }
    ));

    var current = 0;
    function showFrame(i) {
      images.forEach(function (img, n) { img.style.opacity = n === i ? '1' : '0'; });
    }
    showFrame(0);
    timers.push(setInterval(function () { current = (current + 1) % images.length; showFrame(current); }, 1000 / 7));

    var duration = Math.max(2.6, 0.8) * 1000;
    var counterEase = cubicBezier(0.53, 0, 0, 1);
    var start = performance.now();
    var raf = 0;
    function tick(now) {
      var t = clamp((now - start) / duration, 0, 1);
      counter.textContent = String(Math.round(counterEase(t) * 100)).padStart(3, '0');
      if (t < 1) raf = requestAnimationFrame(tick);
      else finish();
    }
    raf = requestAnimationFrame(tick);

    function finish() {
      clearInterval(timers[0]);

      animations.push(frame.animate(
        [{ clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)' }],
        { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' }
      ));
      labels.forEach(function (el, i) {
        animations.push(el.animate(
          [{ transform: 'translateY(0)' }, { transform: 'translateY(-105%)' }],
          { duration: 450, delay: 250 + i * 60, easing: 'cubic-bezier(0.55, 0, 0.75, 0)', fill: 'forwards' }
        ));
      });

      timers.push(setTimeout(function () {
        docEl.style.overflow = oldOverflow;
        window.__bendIntroDone = true;
        window.dispatchEvent(new Event('bend:intro'));
        var fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }],
          { duration: 600, easing: 'ease-out', fill: 'forwards' });
        animations.push(fade);
        fade.onfinish = function () { overlay.remove(); };
      }, 600));
    }
  }

  /* ------------------------------------------------------------------ */
  /* WebGL renderer (exact shaders from the bundle)                      */
  /* ------------------------------------------------------------------ */

  var VERT = '#version 300 es\n' +
    'in vec2 aPos;\nin vec2 aUV;\nin float aA;\nuniform vec2 uRes;\n' +
    'out vec2 vUV;\nout float vA;\nvoid main(){\n' +
    'vUV=aUV; vA=aA;\n' +
    'gl_Position=vec4(aPos.x/uRes.x*2.0-1.0, 1.0-aPos.y/uRes.y*2.0, 0.0, 1.0);\n}';

  var FRAG = '#version 300 es\nprecision mediump float;\n' +
    'uniform sampler2D uTex;\nuniform float uGray;\nuniform float uBright;\nuniform float uAlpha;\n' +
    'in vec2 vUV;\nin float vA;\nout vec4 outColor;\nvoid main(){\n' +
    'vec4 c=texture(uTex,vUV);\n' +
    'float g=dot(c.rgb,vec3(0.2126,0.7152,0.0722));\n' +
    'vec3 rgb=mix(c.rgb,vec3(g),uGray)*uBright;\n' +
    'float a=vA*uAlpha;\noutColor=vec4(rgb*a,a);\n}';

  function createRenderer(canvas) {
    var gl = null;
    try { gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true, alpha: true }); }
    catch (e) { gl = null; }

    if (gl) {
      function compile(type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
      }
      var vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (vs && fs) {
        var prog = gl.createProgram();
        gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl.useProgram(prog);
          var buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          function attrib(name, size, offset) {
            var loc = gl.getAttribLocation(prog, name);
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 20, offset);
          }
          attrib('aPos', 2, 0); attrib('aUV', 2, 8); attrib('aA', 1, 16);
          var uRes = gl.getUniformLocation(prog, 'uRes');
          var uGray = gl.getUniformLocation(prog, 'uGray');
          var uBright = gl.getUniformLocation(prog, 'uBright');
          var uAlpha = gl.getUniformLocation(prog, 'uAlpha');
          gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          var textures = new Map();
          return {
            kind: 'webgl',
            canvas: canvas,
            resize: function (w, h) { gl.viewport(0, 0, w, h); },
            begin: function (w, h) {
              gl.uniform2f(uRes, w, h);
              gl.clearColor(0, 0, 0, 0);
              gl.clear(gl.COLOR_BUFFER_BIT);
            },
            setSource: function (index, source) {
              var tex = textures.get(index);
              if (!tex) { tex = gl.createTexture(); textures.set(index, tex); }
              gl.bindTexture(gl.TEXTURE_2D, tex);
              try {
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
                gl.generateMipmap(gl.TEXTURE_2D);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
              } catch (e) {
                gl.deleteTexture(tex);
                textures.delete(index);
                return;
              }
            },
            card: function (index, data, count, gray, bright, alpha) {
              if (!textures.has(index) || count < 4) return;
              gl.bindTexture(gl.TEXTURE_2D, textures.get(index));
              gl.uniform1f(uGray, gray);
              gl.uniform1f(uBright, bright);
              gl.uniform1f(uAlpha, alpha);
              gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, count * 5), gl.DYNAMIC_DRAW);
              gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);
            }
          };
        }
      }
    }

    /* 2D fallback.
       A canvas that has already handed out a WebGL context can never return a
       2D context, so if shader setup failed we swap in a fresh canvas first. */
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      var replacement = canvas.cloneNode(false);
      if (canvas.parentNode) canvas.parentNode.replaceChild(replacement, canvas);
      canvas = replacement;
      ctx = canvas.getContext('2d');
    }
    if (!ctx) return null;
    return { kind: '2d', canvas: canvas, ctx: ctx, resize: function () {}, begin: function () {},
             setSource: function () {}, card: function () {} };
  }

  /* ------------------------------------------------------------------ */
  /* Carousel                                                            */
  /* ------------------------------------------------------------------ */

  function startCarousel() {
    var stage = document.getElementById('stage');
    var canvas = document.getElementById('carousel-canvas');
    var overlayCanvas = document.getElementById('overlay-canvas');
    var caption = document.getElementById('caption');
    var titleEl = caption.querySelector('.caption__title');
    var tagEl = caption.querySelector('.caption__tag');
    var countEl = caption.querySelector('.caption__count');
    var renderer = createRenderer(canvas);
    if (!renderer) return;
    canvas = renderer.canvas || canvas;

    var images = ITEMS.map(function (item) {
      var im = new Image();
      im.decoding = 'async';
      im.crossOrigin = 'anonymous';
      im.src = BASE + item.file;
      return im;
    });
    var textures = new Array(ITEMS.length).fill(null);

    var k = Math.min(window.devicePixelRatio || 1, 2);
    var lastTextureH = 0;
    var introStart = window.__bendIntroDone ? performance.now() : null;
    var lastFrame = 0;
    var drag = 0, target = 0, renderOffset = 0;
    var hoverIndex = null, lastHover = null, dim = 0;
    var dragging = false, travel = 0, velocity = 0, lastX = 0, startX = 0, lastT = 0;
    var pointer = { x: -1000, y: -1000 };
    var raf = 0, visible = true;
    var verts = new Float32Array(16384);

    function markIntro() { if (introStart === null) introStart = performance.now(); }
    window.addEventListener('bend:intro', markIntro);
    setTimeout(markIntro, 6000);

    function makeGeom() {
      var W = stage.clientWidth || 1, H = stage.clientHeight || 1;
      var mobile = window.matchMedia && window.matchMedia('(max-width: 809.98px)').matches;
      var bend = mobile ? 0.55 : CFG.bend;
      var insetBottom = mobile ? 72 : CFG.insetBottom;
      var A = Math.max(H - insetBottom, 1);
      var v = Math.min(A / CFG.ke, W / 560);
      var cardW = CFG.cardW * v;
      var step = (CFG.cardW + CFG.gap) * v;
      var cy = A * 359 / CFG.ke;
      var Z = CFG.edgeZone * W;
      var M = Math.max(CFG.edgeStretch, 1);
      var j = Z / M;
      function warp(x) {
        if (Z <= 0) return x;
        if (x < Z) return x - j * (1 - Math.pow(clamp(x / Z, 0, 1), M));
        if (x > W - Z) return W - Z + j * (1 - Math.pow(clamp((W - x) / Z, 0, 1), M));
        return x;
      }
      function inv(x) {
        var a = warp(0), b = warp(W);
        if (x <= a) return 0;
        if (x >= b) return W;
        var lo = 0, hi = W;
        for (var n = 0; n < 22; n++) {
          var mid = (lo + hi) / 2;
          if (warp(mid) < x) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2;
      }
      function hAt(x) {
        return (CFG.cardH + 0.94 * bend *
          Math.exp(0.0045 * CFG.bendReach * CFG.Oe * (x / W))) * v;
      }
      return { W: W, H: H, A: A, v: v, cardW: cardW, step: step, cy: cy, warp: warp, inv: inv, hAt: hAt };
    }

    function makeCrop(im, w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      var cx = c.getContext('2d');
      cx.imageSmoothingQuality = 'high';
      var ratio = w / h, ir = im.naturalWidth / im.naturalHeight;
      var sw, sh;
      if (ir > ratio) { sh = im.naturalHeight; sw = sh * ratio; }
      else { sw = im.naturalWidth; sh = sw / ratio; }
      cx.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
      return c;
    }

    function buildTextures(g) {
      var tH = Math.max(1, Math.round(Math.min(g.hAt(g.W), g.H)));
      if (lastTextureH && Math.abs(tH - lastTextureH) / lastTextureH < 0.15) return;
      lastTextureH = tH;
      var tW = Math.max(1, Math.round(tH * CFG.cardW / CFG.cardH));
      images.forEach(function (im, i) {
        if (im.complete && im.naturalWidth) {
          textures[i] = makeCrop(im, tW, tH);
          renderer.setSource(i, textures[i]);
        }
        im.onload = (function (idx) {
          return function () {
            textures[idx] = makeCrop(im, tW, tH);
            renderer.setSource(idx, textures[idx]);
          };
        })(i);
      });
    }

    function resize() {
      k = Math.min(window.devicePixelRatio || 1, 2);
      var g = makeGeom();
      var pw = Math.max(1, Math.round(g.W * k)), ph = Math.max(1, Math.round(g.H * k));
      canvas.width = pw; canvas.height = ph;
      if (overlayCanvas) { overlayCanvas.width = pw; overlayCanvas.height = ph; }
      renderer.resize(pw, ph);
      buildTextures(g);
      if (renderer.kind === '2d') {
        canvas.style.filter = 'none';
        canvas.style.opacity = '1';
      }
    }

    function hitTest(x, y, offset, g) {
      if (x < 0 || x > g.W) return null;
      var c = (g.warp(x) + g.warp(x + 1)) / 2 - offset;
      var n = Math.floor(c / g.step);
      if ((c - n * g.step) / g.cardW < 1 && Math.abs(y - g.cy) < g.hAt(x) / 2) return n;
      return null;
    }

    function updateCaption(idx) {
      if (idx === null) { caption.style.opacity = '0'; return; }
      var item = ITEMS[mod(idx, ITEMS.length)];
      titleEl.textContent = item.title;
      tagEl.textContent = item.tag;
      countEl.textContent = String(mod(idx, ITEMS.length) + 1).padStart(2, '0') + ' / ' +
        String(ITEMS.length).padStart(2, '0');
      caption.style.opacity = '1';
    }

    function draw2D(g, offset) {
      var ctx = renderer.ctx;
      var octx = overlayCanvas ? overlayCanvas.getContext('2d') : null;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.clearRect(0, 0, g.W, g.H);
      if (octx) { octx.setTransform(k, 0, 0, k, 0, 0); octx.clearRect(0, 0, g.W, g.H); }

      canvas.style.filter = dim > 0.001 ? 'grayscale(' + dim.toFixed(3) + ')' : 'none';
      canvas.style.opacity = String(1 - dim * CFG.dimAmount);

      var start = Math.floor((g.warp(0) - offset) / g.step);
      var end = Math.floor((g.warp(g.W) - offset) / g.step);
      for (var t = start; t <= end; t++) {
        var idx = mod(t, ITEMS.length);
        var src = textures[idx];
        if (!src) continue;
        var s = offset + t * g.step;
        var a = g.inv(s), b = g.inv(s + g.cardW);
        if (b - a < 0.01) continue;
        var iw = src.width, ih = src.height;
        for (var x = Math.floor(a); x < b; x += 2) {
          var x2 = Math.min(x + 2, b);
          var u0 = clamp((g.warp(x) - s) / g.cardW, 0, 1);
          var u1 = clamp((g.warp(x2) - s) / g.cardW, 0, 1);
          if (u1 <= u0) continue;
          var h = g.hAt((x + x2) / 2);
          ctx.drawImage(src, u0 * iw, 0, (u1 - u0) * iw, ih,
            x, g.cy - h / 2 - 1, Math.max(2.1, x2 - x + 0.2), h + 2);
          if (lastHover !== null && t === lastHover && octx) {
            octx.drawImage(src, u0 * iw, 0, (u1 - u0) * iw, ih,
              x, g.cy - h / 2 - 1, Math.max(2.1, x2 - x + 0.2), h + 2);
          }
        }
      }
    }

    function frame(now) {
      if (!visible) { raf = 0; return; }
      var dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0.016;
      lastFrame = now;
      var g = makeGeom();

      var elapsed = introStart === null ? 0 : (now - introStart) / 1000;
      var travelDistance = CFG.speed * elapsed +
        Math.max(CFG.introSpeed - CFG.speed, 0) * CFG.introLength *
        (1 - Math.exp(-elapsed / CFG.introLength));
      drag += (target - drag) * (1 - Math.exp(-dt / CFG.scrollWeight));
      var offset = -travelDistance * g.v + drag;
      renderOffset = offset;

      hoverIndex = hitTest(pointer.x, pointer.y, offset, g);
      if (hoverIndex !== null) lastHover = hoverIndex;
      dim += ((hoverIndex !== null ? 1 : 0) - dim) * (1 - Math.exp(-dt / 0.18));
      if (dim < 0.001) lastHover = null;

      stage.style.cursor = dragging ? 'grabbing' : (hoverIndex !== null ? 'pointer' : 'grab');
      updateCaption(hoverIndex);

      if (renderer.kind === 'webgl') {
        renderer.begin(g.W, g.H);
        var start = Math.floor((g.warp(0) - offset) / g.step);
        var end = Math.floor((g.warp(g.W) - offset) / g.step);
        var n = 0;
        for (var t = start; t <= end; t++) {
          var idx = mod(t, ITEMS.length);
          if (!textures[idx]) continue;
          var s = offset + t * g.step;
          var a = g.inv(s), b = g.inv(s + g.cardW);
          if (b - a < 0.01) continue;

          n = 0;
          function push(x) {
            var u = clamp((g.warp(x) - s) / g.cardW, 0, 1);
            var h = g.hAt(x);
            verts[n++] = x; verts[n++] = g.cy - h / 2; verts[n++] = u; verts[n++] = 0; verts[n++] = 1;
            verts[n++] = x; verts[n++] = g.cy + h / 2; verts[n++] = u; verts[n++] = 1; verts[n++] = 1;
          }
          push(a);
          for (var x = Math.floor(a / 3) * 3 + 3; x < b; x += 3) push(x);
          push(b);

          var isHover = lastHover !== null && t === lastHover;
          renderer.card(idx, verts, n / 5, isHover ? 0 : dim, 1, isHover ? 1 : 1 - dim * CFG.dimAmount);
        }
      } else {
        draw2D(g, offset);
      }

      raf = requestAnimationFrame(frame);
    }

    function localPoint(e) {
      var r = stage.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    }

    stage.addEventListener('pointermove', function (e) { localPoint(e); });
    stage.addEventListener('pointerleave', function () { pointer.x = -1000; pointer.y = -1000; });

    stage.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      target -= e.deltaX * CFG.scrollSpeed;
    }, { passive: false });

    window.addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      var el = e.target || {};
      var tag = (el.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable) return;
      if (e.key === 'ArrowLeft') { target += makeGeom().step; e.preventDefault(); }
      else if (e.key === 'ArrowRight') { target -= makeGeom().step; e.preventDefault(); }
      else if (e.key === 'Home') { target = 0; e.preventDefault(); }
    });

    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      dragging = true;
      travel = 0;
      lastX = e.clientX;
      startX = e.clientX;
      lastT = performance.now();
      velocity = 0;
      localPoint(e);
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      stage.style.cursor = 'grabbing';
    });

    stage.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var now = performance.now();
      travel = Math.max(travel, Math.abs(e.clientX - startX));
      target += dx;
      var ms = Math.max(now - lastT, 16);
      var inst = clamp(dx / ms * 1000, -2500, 2500);
      velocity = velocity * 0.6 + inst * 0.4;
      lastX = e.clientX;
      lastT = now;
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      if (performance.now() - lastT < 80) target += velocity * 0.35 * CFG.scrollSpeed;
      try { if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId); } catch (err) {}
      stage.style.cursor = 'grab';
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    stage.addEventListener('click', function (e) {
      if (travel > 6) return;
      localPoint(e);
      var g = makeGeom();
      var idx = hitTest(pointer.x, pointer.y, renderOffset, g);
      if (idx !== null) window.location.href = 'work/' + ITEMS[mod(idx, ITEMS.length)].slug;
    });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { resize(); });
      ro.observe(stage);
    } else {
      window.addEventListener('resize', resize);
    }

    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !raf) { lastFrame = 0; raf = requestAnimationFrame(frame); }
      });
      io.observe(stage);
    }

    resize();
    raf = requestAnimationFrame(frame);
  }

  startCarousel();
  runLoader();
})();
