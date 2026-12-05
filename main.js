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
  var matrix = $('matrix');
  var mctx = matrix.getContext('2d');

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
    sizeMatrix();
    drawMatrix();
    observeReveals();
    if (name === 'log') renderLog();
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

  var SEGMENTS = 1500;
  var WINDINGS = 14;
  var points = [];
  for (var i = 0; i <= SEGMENTS; i++) {
    var u = (i / SEGMENTS) * Math.PI * 2;
    var v = u * WINDINGS;
    var c = 1 + 0.42 * Math.cos(v);
    points.push({
      x: c * Math.cos(u),
      y: 0.42 * Math.sin(v),
      z: c * Math.sin(u),
      nx: Math.cos(v) * Math.cos(u),
      ny: Math.sin(v),
      nz: Math.cos(v) * Math.sin(u)
    });
  }

  function sizeHero() {
    var r = hero.getBoundingClientRect();
    if (!r.width) return;
    tex.setAttribute('width', r.width * 1.12);
    tex.setAttribute('height', r.height * 1.12);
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
    var scale = Math.min(w * 0.3, h * 0.62);
    var ox = w / 2;
    var oy = h * 0.66;
    var segs = [];
    var prev = null;
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      var q = rotate(p.x, p.y, p.z, cy, sy, cx, sx);
      var n = rotate(p.nx, p.ny, p.nz, cy, sy, cx, sx);
      var persp = 1 / (1 - q[2] * 0.12);
      var node = {
        x: ox + q[0] * scale * persp,
        y: oy + q[1] * scale * persp * 0.9,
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
      var g = Math.max(20, Math.min(255, 40 + a.l * 190 + Math.sin(a.l * 9) * 18));
      cctx.strokeStyle = 'rgb(' + g + ',' + g + ',' + Math.min(255, g + 10) + ')';
      cctx.lineWidth = scale * 0.075 * a.s;
      cctx.beginPath();
      cctx.moveTo(a.x, a.y);
      cctx.lineTo(b.x, b.y);
      cctx.stroke();
      if (a.l > 0.55) {
        cctx.strokeStyle = 'rgba(255,255,255,' + (a.l - 0.55) * 1.4 + ')';
        cctx.lineWidth = scale * 0.02 * a.s;
        cctx.beginPath();
        cctx.moveTo(a.x - 1, a.y - scale * 0.015);
        cctx.lineTo(b.x - 1, b.y - scale * 0.015);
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

  function sizeMatrix() {
    matrix.width = matrix.clientWidth;
    matrix.height = matrix.clientHeight;
  }

  var GLYPHS = '0123456789+=-:#%@$&';

  function drawMatrix() {
    var w = matrix.width;
    var h = matrix.height;
    if (!w) return;
    mctx.clearRect(0, 0, w, h);
    mctx.font = '11px "JetBrains Mono", monospace';
    mctx.textBaseline = 'top';
    for (var y = 0; y < h; y += 12) {
      for (var x = 0; x < w; x += 8) {
        var fade = 1 - x / w;
        var band = Math.sin(y * 0.03 + x * 0.01) * 0.5 + 0.5;
        if (Math.random() < fade * (0.35 + band * 0.65) + 0.05) {
          var g = 100 + Math.random() * 155;
          mctx.fillStyle = 'rgb(20,' + g + ',' + (40 + g * 0.3) + ')';
          mctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], x, y);
        }
      }
    }
    for (var k = 0; k < 7; k++) {
      mctx.fillStyle = k % 2 ? 'rgba(0,230,190,.35)' : 'rgba(190,40,200,.4)';
      mctx.fillRect(Math.random() * w * 0.6, Math.random() * h, 30 + Math.random() * 60, 16 + Math.random() * 30);
    }
  }

  setInterval(function () {
    if (current === 'manifiesto' && !reduce) drawMatrix();
  }, 260);

  addEventListener('resize', function () {
    sizeHero();
    sizeMatrix();
    drawMatrix();
  });

  addEventListener(
    'scroll',
    function () {
      if (current !== 'manifiesto' || reduce) return;
      var a = $('art').parentNode.getBoundingClientRect();
      $('art').style.transform = 'translateY(' + -a.top * 0.12 + 'px) scale(1.12)';
      var f = $('face').parentNode.getBoundingClientRect();
      $('face').style.transform = 'translateY(' + -f.top * 0.08 + 'px)';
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

  var LOG_KEY = 'soglia-log';
  var logForm = $('logForm');
  var logList = $('logList');
  var logCount = $('logCount');

  function readLog() {
    try {
      return JSON.parse(localStorage.getItem(LOG_KEY)) || [];
    } catch (err) {
      return [];
    }
  }

  function writeLog(items) {
    try {
      localStorage.setItem(LOG_KEY, JSON.stringify(items));
    } catch (err) {
      return;
    }
  }

  function renderLog() {
    var items = readLog();
    logList.textContent = '';
    logCount.textContent = items.length === 1 ? '1 entrada' : items.length + ' entradas';
    if (!items.length) {
      var empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = 'Todavía no hay entradas. Escribí la primera.';
      logList.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var box = document.createElement('article');
      box.className = 'entry';
      var meta = document.createElement('p');
      meta.className = 'log-meta';
      meta.textContent = item.name + ' · ' + new Date(item.date).toLocaleDateString('es-UY');
      var title = document.createElement('h3');
      title.textContent = item.work;
      var text = document.createElement('p');
      text.textContent = item.text;
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'del';
      del.textContent = 'Eliminar';
      del.addEventListener('click', function () {
        writeLog(readLog().filter(function (x) {
          return x.id !== item.id;
        }));
        renderLog();
      });
      box.appendChild(meta);
      box.appendChild(title);
      box.appendChild(text);
      box.appendChild(del);
      logList.appendChild(box);
    });
  }

  logForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('logName').value.trim();
    var work = $('logWork').value.trim();
    var text = $('logText').value.trim();
    if (!name || !work || !text) return;
    var items = readLog();
    items.unshift({ id: Date.now(), name: name, work: work, text: text, date: new Date().toISOString() });
    writeLog(items);
    $('logText').value = '';
    renderLog();
  });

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
