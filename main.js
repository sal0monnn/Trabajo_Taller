(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var views = ['inicio', 'manifiesto', 'archivos', 'log', 'archivo-1'];
  var current = 'inicio';

  function $(id) {
    return document.getElementById(id);
  }

  var curtain = $('curtain');
  var hero = $('hero');
  var tex = $('tex');
  var word = $('word');
  var coil = $('coil');
  var wrap = $('wrap');
  var cctx = coil.getContext('2d');

  var pointerX = 0;
  var pointerY = 0;
  var easedX = 0;
  var easedY = 0;
  var rotY = 0;
  var rotX = 1.05;
  var spin = 0.004;
  var dragging = false;
  var lastX = 0;
  var lastY = 0;

  function route() {
    var name = (location.hash || '#inicio').slice(1);
    if (views.indexOf(name) < 0) name = 'inicio';
    current = name;
    views.forEach(function (v) {
      $('v-' + v).classList.toggle('show', v === name);
    });
    var active = name === 'archivo-1' ? 'archivos' : name;
    document.querySelectorAll('nav a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#' + active);
    });
    window.scrollTo(0, 0);
    sizeHero();
    sizeCanvases();
    observeReveals();
    document.body.dataset.view = name;
  }

  function go(hash) {
    if (hash === location.hash || (!location.hash && hash === '#inicio')) return;
    if (reduce) {
      location.hash = hash;
      return;
    }
    curtain.querySelectorAll('i').forEach(function (el, i) {
      el.style.transitionDelay = i * 55 + 'ms';
    });
    curtain.classList.remove('off');
    curtain.classList.add('on');
    setTimeout(function () {
      location.hash = hash;
      curtain.classList.remove('on');
      curtain.classList.add('off');
      setTimeout(function () {
        curtain.classList.remove('off');
      }, 900);
    }, 700);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });
  addEventListener('hashchange', route);

  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  function observeReveals() {
    document.querySelectorAll('.view.show .reveal:not(.in)').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  var SEGMENTS = 1300;
  var WINDINGS = 9;
  var MINOR = 0.5;
  var points = [];
  for (var i = 0; i <= SEGMENTS; i++) {
    var u = (i / SEGMENTS) * Math.PI * 2;
    var v = u * WINDINGS;
    var c = 1 + MINOR * Math.cos(v);
    points.push({
      x: c * Math.cos(u),
      y: MINOR * Math.sin(v),
      z: c * Math.sin(u),
      nx: Math.cos(v) * Math.cos(u),
      ny: Math.sin(v),
      nz: Math.cos(v) * Math.sin(u)
    });
  }

  function sizeHero() {
    var d = Math.min(devicePixelRatio || 1, 2);
    coil.width = wrap.clientWidth * d;
    coil.height = wrap.clientHeight * d;
    cctx.setTransform(d, 0, 0, d, 0, 0);
  }

  function rotate(x, y, z, cy, sy, cx, sx) {
    var X = x * cy + z * sy;
    var Z = -x * sy + z * cy;
    var Y = y * cx - Z * sx;
    Z = y * sx + Z * cx;
    return [X, Y, Z];
  }

  function drawCoil() {
    var w = wrap.clientWidth;
    var h = wrap.clientHeight;
    cctx.clearRect(0, 0, w, h);
    var cy = Math.cos(rotY);
    var sy = Math.sin(rotY);
    var cx = Math.cos(rotX);
    var sx = Math.sin(rotX);
    var scale = Math.min(w / 4.1, h / 3.3);
    var ox = w / 2;
    var oy = h * 0.56;
    var segs = [];
    var prev = null;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      var q = rotate(p.x, p.y, p.z, cy, sy, cx, sx);
      var n = rotate(p.nx, p.ny, p.nz, cy, sy, cx, sx);
      var persp = 1 / (1 - q[2] * 0.1);
      var node = {
        x: ox + q[0] * scale * persp,
        y: oy + q[1] * scale * persp,
        z: q[2],
        l: Math.max(0, -(n[0] * -0.4 + n[1] * -0.6 + n[2] * 0.7)),
        s: persp
      };
      if (prev) segs.push([prev, node]);
      prev = node;
    }
    segs.sort(function (a, b) {
      return a[0].z - b[0].z;
    });
    cctx.lineCap = 'round';
    for (var j = 0; j < segs.length; j++) {
      var a = segs[j][0];
      var b = segs[j][1];
      var lw = scale * 0.2 * a.s;
      var g = Math.max(18, Math.min(250, 30 + a.l * 215));
      cctx.strokeStyle = 'rgb(' + g * 0.28 + ',' + g * 0.28 + ',' + g * 0.34 + ')';
      cctx.lineWidth = lw;
      cctx.beginPath();
      cctx.moveTo(a.x, a.y);
      cctx.lineTo(b.x, b.y);
      cctx.stroke();
      cctx.strokeStyle = 'rgb(' + g * 0.85 + ',' + g * 0.85 + ',' + Math.min(255, g * 0.92 + 8) + ')';
      cctx.lineWidth = lw * 0.74;
      cctx.beginPath();
      cctx.moveTo(a.x, a.y);
      cctx.lineTo(b.x, b.y);
      cctx.stroke();
      if (a.l > 0.35) {
        cctx.strokeStyle = 'rgba(255,255,255,' + Math.min(1, (a.l - 0.35) * 1.4) + ')';
        cctx.lineWidth = lw * 0.26;
        cctx.beginPath();
        cctx.moveTo(a.x - lw * 0.14, a.y - lw * 0.16);
        cctx.lineTo(b.x - lw * 0.14, b.y - lw * 0.16);
        cctx.stroke();
      }
    }
  }

  hero.addEventListener('pointermove', function (e) {
    var r = hero.getBoundingClientRect();
    pointerX = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointerY = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (dragging) {
      rotY += (e.clientX - lastX) * 0.01;
      rotX = Math.max(0.4, Math.min(1.7, rotX + (e.clientY - lastY) * 0.006));
      spin = (e.clientX - lastX) * 0.0006;
      lastX = e.clientX;
      lastY = e.clientY;
    }
  });

  coil.addEventListener('pointerdown', function (e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    coil.setPointerCapture(e.pointerId);
    coil.style.cursor = 'grabbing';
  });

  addEventListener('pointerup', function () {
    dragging = false;
    coil.style.cursor = 'grab';
  });

  var GLYPHS = '0123456789+=-:#%@$&';
  var matrices = [].map.call(document.querySelectorAll('canvas.mx'), function (el) {
    return { el: el, ctx: el.getContext('2d'), right: el.classList.contains('mx-right') };
  });
  var glitch = $('glitch');
  var gctx = glitch.getContext('2d');

  function drawMatrix(m) {
    var w = m.el.width;
    var h = m.el.height;
    if (!w) return;
    var c = m.ctx;
    c.clearRect(0, 0, w, h);
    c.font = '12px "JetBrains Mono", monospace';
    c.textBaseline = 'top';
    for (var y = 0; y < h; y += 13) {
      for (var x = 0; x < w; x += 8) {
        var edge = m.right ? x / w : 1 - x / w;
        var band = Math.sin(y * 0.03 + x * 0.01) * 0.5 + 0.5;
        if (Math.random() < edge * (0.4 + band * 0.6) + 0.04) {
          var g = 110 + Math.random() * 145;
          c.fillStyle = 'rgb(20,' + g + ',' + (40 + g * 0.3) + ')';
          c.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], x, y);
        }
      }
    }
    for (var k = 0; k < 7; k++) {
      c.fillStyle = k % 2 ? 'rgba(0,230,190,0.35)' : 'rgba(190,40,200,0.4)';
      c.fillRect(Math.random() * w * 0.7, Math.random() * h, 30 + Math.random() * 60, 16 + Math.random() * 30);
    }
  }

  function drawGlitch(t) {
    var w = glitch.width;
    var h = glitch.height;
    if (w < 2 || h < 2) return;
    var img = gctx.createImageData(w, h);
    var d = img.data;
    var palette = [[37, 64, 255], [212, 25, 77], [28, 143, 74], [8, 6, 16]];
    for (var y = 0; y < h; y++) {
      var shift = Math.random() < 0.06 ? (Math.random() - 0.5) * 30 : 0;
      for (var x = 0; x < w; x++) {
        var v = Math.sin((x + shift) * 0.09 + Math.sin(y * 0.07 + t) * 3) + Math.sin(y * 0.11 - t * 0.7) * 0.6;
        var col = v < -0.7 ? palette[0] : v < -0.1 ? [150, 10, 50] : v < 0.5 ? palette[1] : palette[2];
        if (Math.random() < 0.14) col = palette[Math.floor(Math.random() * 4)];
        var i = (y * w + x) * 4;
        d[i] = col[0];
        d[i + 1] = col[1];
        d[i + 2] = col[2];
        d[i + 3] = 255;
      }
    }
    gctx.putImageData(img, 0, 0);
  }

  function sizeCanvases() {
    matrices.forEach(function (m) {
      m.el.width = m.el.clientWidth;
      m.el.height = m.el.clientHeight;
      drawMatrix(m);
    });
    glitch.width = 110;
    glitch.height = Math.max(1, Math.round((110 * glitch.clientHeight) / Math.max(1, glitch.clientWidth)));
    drawGlitch(0);
  }

  var tick = 0;
  setInterval(function () {
    if (current !== 'manifiesto' || reduce) return;
    tick += 1;
    drawGlitch(tick * 0.12);
    if (tick % 2 === 0) matrices.forEach(drawMatrix);
  }, 130);

  addEventListener('resize', function () {
    sizeHero();
    sizeCanvases();
  });

  addEventListener(
    'scroll',
    function () {
      if (current !== 'manifiesto' || reduce) return;
      var a = $('art').parentNode.getBoundingClientRect();
      $('art').style.transform = 'translateY(' + -a.top * 0.12 + 'px) scale(1.04)';
      var f = $('face').parentNode.getBoundingClientRect();
      $('face').style.transform = 'translate(-50%,' + -f.top * 0.08 + 'px)';
    },
    { passive: true }
  );

  var ctaText = $('ctaText');
  var ctaOriginal = ctaText.textContent;
  var scrambleTimer;
  var NOISE = '#=+<>/_';

  function scramble() {
    var step = 0;
    clearInterval(scrambleTimer);
    scrambleTimer = setInterval(function () {
      ctaText.textContent = ctaOriginal
        .split('')
        .map(function (ch, i) {
          return i < step || ch === ' ' ? ch : NOISE[Math.floor(Math.random() * NOISE.length)];
        })
        .join('');
      if (step++ >= ctaOriginal.length) {
        clearInterval(scrambleTimer);
        ctaText.textContent = ctaOriginal;
      }
    }, 35);
  }

  if (!reduce) {
    $('cta').addEventListener('mouseenter', scramble);
    $('cta').addEventListener('focus', scramble);
  }

  function loop() {
    if (current === 'inicio') {
      easedX += (pointerX - easedX) * 0.06;
      easedY += (pointerY - easedY) * 0.06;
      if (!dragging) {
        spin += (0.004 - spin) * 0.02;
        if (!reduce) rotY += spin + easedX * 0.0015;
        rotX += (1.05 + easedY * 0.18 - rotX) * 0.04;
      }
      tex.style.transform = 'translate(' + -easedX * 18 + 'px,' + -easedY * 12 + 'px)';
      word.style.transform = 'translate(calc(-50% + ' + -easedX * 14 + 'px),' + -easedY * 8 + 'px)';
      drawCoil();
    }
    requestAnimationFrame(loop);
  }

  route();
  requestAnimationFrame(loop);
})();