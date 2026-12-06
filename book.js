(function () {
  var G = window.SogliaGestures;
  var view = document.getElementById('v-archivo-1');
  var book = document.getElementById('book');
  var leaves = [].slice.call(document.querySelectorAll('.leaf'));
  var total = leaves.length;
  var pos = 0;
  var lastPos = 0;
  var lastChange = 0;
  var labels = ['Tapa', 'BIOPUNK', 'INTERACCIÓN', 'ADIOS/ETERNO',
    'GLITCH-ART','CUERPO/ARTIFICIAL', 'Matriz de Código',
    'DEUX EX GPT', 'Contratapa'];

  var SPREADS = [
    null,
    { type: 'salo', pair: 0 },
    { type: 'abi' },
    { type: 'salo', pair: 1 },
    { type: 'salo', pair: 2 },
    null
  ];

  var LEFT_PAGE = [];
  var RIGHT_PAGE = [];
  for (var p = 0; p <= total; p++) {
    var inside = p >= 1 && p <= total - 1;
    LEFT_PAGE.push(inside ? 2 * (p - 1) : -1);
    RIGHT_PAGE.push(inside ? 2 * (p - 1) + 1 : -1);
  }

  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var pageLabel = document.getElementById('pageLabel');

  function isOpen() {
    return view.classList.contains('show');
  }

  function render() {
    leaves.forEach(function (leaf, i) {
      leaf.classList.toggle('fl', i < pos);
      leaf.style.zIndex = i < pos ? i : total - i;
    });
    var shift = pos === 0 ? -0.5 : pos === total ? 0.5 : 0;
    book.style.transform = 'translateX(calc(var(--w) * ' + shift + '))';
    pageLabel.textContent = labels[pos];
    prevBtn.disabled = pos === 0;
    nextBtn.disabled = pos === total;
  }

  function goTo(target) {
    var next = Math.max(0, Math.min(total, target));
    if (next === pos) return;
    lastPos = pos;
    pos = next;
    lastChange = performance.now();
    render();
  }

  function flip(step) {
    goTo(pos + step);
  }

  leaves.forEach(function (leaf, i) {
    leaf.addEventListener('click', function () {
      flip(i < pos ? -1 : 1);
    });
  });
  prevBtn.addEventListener('click', function () {
    flip(-1);
  });
  nextBtn.addEventListener('click', function () {
    flip(1);
  });
  addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'ArrowRight') flip(1);
    if (e.key === 'ArrowLeft') flip(-1);
  });
  render();

  var DIR = 'img/';
  var VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov', 'ogv'];
  var GIF_EXTENSIONS = ['gif', 'webp', 'png'];
  var SALO_NAMES = [
    ['Salo1A', 'Salo1B'],
    ['Salo2A', 'Salo2B'],
    ['Salo3A', 'Salo3B']
  ];
  var SALO_HUES = [
    [25, 185],
    [300, 150],
    [40, 260]
  ];
  var ABI_COUNT = 8;

  var cache = document.createElement('div');
  cache.className = 'media-cache';
  cache.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cache);

  function placeholder(width, height, hue, label) {
    var c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    var x = c.getContext('2d');
    var grad = x.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, 'hsl(' + hue + ',50%,12%)');
    grad.addColorStop(1, 'hsl(' + (hue + 60) + ',60%,22%)');
    x.fillStyle = grad;
    x.fillRect(0, 0, width, height);
    for (var i = 0; i < 120; i++) {
      x.strokeStyle = 'hsla(' + (hue + Math.random() * 60) + ',80%,' + (35 + Math.random() * 35) + '%,0.5)';
      x.lineWidth = 1 + Math.random() * (width / 250);
      x.beginPath();
      x.arc(Math.random() * width, Math.random() * height, 10 + Math.random() * (width / 8), 0, Math.PI * 2);
      x.stroke();
    }
    x.fillStyle = 'rgba(255,255,255,0.75)';
    x.font = Math.round(width / 50) + 'px monospace';
    x.fillText(label, width / 40, height - width / 40);
    return c;
  }

  function makeVideo(name) {
    var el = document.createElement('video');
    el.muted = true;
    el.loop = true;
    el.playsInline = true;
    el.preload = 'metadata';
    el.setAttribute('muted', '');
    el.setAttribute('playsinline', '');
    var i = 0;
    function next() {
      if (i >= VIDEO_EXTENSIONS.length) return;
      el.src = DIR + name + '.' + VIDEO_EXTENSIONS[i];
      i += 1;
    }
    el.addEventListener('error', next);
    next();
    cache.appendChild(el);
    return el;
  }

  function makeGif(name) {
    var el = new Image();
    var i = 0;
    function next() {
      if (i >= GIF_EXTENSIONS.length) return;
      el.src = DIR + name + '.' + GIF_EXTENSIONS[i];
      i += 1;
    }
    el.addEventListener('error', next);
    next();
    cache.appendChild(el);
    return el;
  }

  function usable(m) {
    if (m.kind === 'video') return m.el.readyState >= 2 && m.el.videoWidth > 0;
    return m.el.complete && m.el.naturalWidth > 0;
  }

  function frameOf(m) {
    return usable(m) ? m.el : m.fallback;
  }

  var salo = SALO_NAMES.map(function (names, p) {
    return names.map(function (name, q) {
      return {
        kind: 'video',
        el: makeVideo(name),
        fallback: placeholder(1280, 720, SALO_HUES[p][q], 'Falta ' + DIR + name)
      };
    });
  });

  var abi = [];
  for (var a = 0; a < ABI_COUNT; a++) {
    abi.push({
      kind: 'image',
      el: makeGif('Abi' + (a + 1)),
      fallback: placeholder(600, 600, 100 + a * 30, 'Falta ' + DIR + 'Abi' + (a + 1))
    });
  }

  function syncVideos(now) {
    var wanted = {};
    if (isOpen()) {
      var recent = now - lastChange < 1200;
      [pos].concat(recent ? [lastPos] : []).forEach(function (p) {
        var s = SPREADS[p];
        if (s && s.type === 'salo') wanted[s.pair + '-' + imageIndex] = true;
      });
    }
    salo.forEach(function (pair, p) {
      pair.forEach(function (m, q) {
        var el = m.el;
        if (wanted[p + '-' + q]) {
          if (el.preload !== 'auto') el.preload = 'auto';
          if (el.paused) el.play().catch(function () {});
        } else if (!el.paused) {
          el.pause();
        }
      });
    });
  }

  var tracker = G.createTracker();
  var smooth = new G.Smoothed(1, 0.15);
  var imageIndex = 0;
  var previousGesture = '—';
  var lastSwap = 0;
  var COOLDOWN = 1000;
  var gestureName = '—';

  var video = document.getElementById('camVideo');
  var camPanel = document.getElementById('cam');
  var camBtn = document.getElementById('camBtn');
  var camMsg = document.getElementById('camMsg');
  var camState = document.getElementById('camState');
  var camView = document.getElementById('camView');
  var hudGesture = document.getElementById('hudGesture');
  var hudPixel = document.getElementById('hudPixel');
  var hudImage = document.getElementById('hudImage');
  var vctx = camView.getContext('2d');
  var stream = null;
  var camOn = false;

  function setStatus(message, state) {
    camMsg.textContent = message;
    camState.textContent = state;
  }

  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('La cámara requiere https o localhost', 'No disponible');
      return;
    }
    camBtn.disabled = true;
    setStatus('Esperando permiso', 'Solicitando');
    navigator.mediaDevices
      .getUserMedia({ video: { width: 640, height: 480, facingMode: 'user' }, audio: false })
      .then(function (s) {
        stream = s;
        video.srcObject = s;
        return video.play();
      })
      .then(function () {
        camOn = true;
        camPanel.classList.add('live');
        camBtn.textContent = 'Apagar cámara';
        camBtn.disabled = false;
        if (tracker.ready()) {
          camState.textContent = 'En vivo';
        } else {
          camState.textContent = 'Cargando modelo';
          tracker
            .load()
            .then(function () {
              if (camOn) camState.textContent = 'En vivo';
            })
            .catch(function () {
              if (camOn) camState.textContent = 'Sin modelo de manos';
            });
        }
      })
      .catch(function (err) {
        var denied = err && (err.name === 'NotAllowedError' || err.name === 'SecurityError');
        setStatus(denied ? 'Permiso denegado' : 'No se encontró una cámara', 'Error');
        camBtn.disabled = false;
      });
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(function (t) {
        t.stop();
      });
    }
    stream = null;
    camOn = false;
    tracker.reset();
    camPanel.classList.remove('live');
    setStatus('Activa la cámara y ponte frente a ella', 'Sin señal');
    camBtn.textContent = 'Activar cámara';
  }

  camBtn.addEventListener('click', function () {
    if (camOn) stopCamera();
    else startCamera();
  });

  addEventListener('hashchange', function () {
    if (!isOpen() && camOn) stopCamera();
  });

  function drawMirror(lm) {
    var w = camView.width;
    var h = camView.height;
    vctx.save();
    vctx.translate(w, 0);
    vctx.scale(-1, 1);
    vctx.drawImage(video, 0, 0, w, h);
    vctx.restore();
    if (!lm) return;
    Object.keys(G.CONNECTIONS).forEach(function (finger) {
      vctx.strokeStyle = G.COLORS[finger];
      vctx.lineWidth = 2;
      G.CONNECTIONS[finger].forEach(function (pair) {
        var from = lm[pair[0]];
        var to = lm[pair[1]];
        vctx.beginPath();
        vctx.moveTo((1 - from.x) * w, from.y * h);
        vctx.lineTo((1 - to.x) * w, to.y * h);
        vctx.stroke();
      });
    });
    lm.forEach(function (pt, i) {
      vctx.fillStyle = G.COLORS[G.FINGER_OF_POINT[i] || 'muñeca'];
      vctx.beginPath();
      vctx.arc((1 - pt.x) * w, pt.y * h, G.TIPS.indexOf(i) >= 0 ? 5 : 3, 0, Math.PI * 2);
      vctx.fill();
    });
  }

  function updateState(lm, now) {
    gestureName = '—';
    if (lm) {
      var g = G.recognize(lm);
      gestureName = g.name;
      smooth.target = g.pixel;
    } else {
      smooth.target = 1;
    }
    if (now - lastSwap >= COOLDOWN) {
      if (gestureName === 'SWAP_VERTICAL' && previousGesture !== 'SWAP_VERTICAL') {
        imageIndex = (imageIndex + 1) % 2;
        lastSwap = now;
      }
      if (gestureName === 'SWAP_HORIZONTAL' && previousGesture !== 'SWAP_HORIZONTAL') {
        goTo(pos >= total ? 0 : pos + 1);
        lastSwap = now;
      }
    }
    previousGesture = gestureName;
  }

  var canvases = [].slice.call(document.querySelectorAll('.pgv'));
  var fields = canvases.map(function (canvas, i) {
    return { canvas: canvas, ctx: canvas.getContext('2d'), side: i % 2 === 0 ? 'left' : 'right' };
  });
  var scratch = document.createElement('canvas');
  var sctx = scratch.getContext('2d');

  function drawSalo(ctx, w, h, side, pair) {
    var img = frameOf(salo[pair][imageIndex]);
    var iw = img.videoWidth || img.naturalWidth || img.width;
    var ih = img.videoHeight || img.naturalHeight || img.height;
    var spreadAspect = (2 * w) / h;
    var srcW;
    var srcH;
    var sx0;
    var sy;
    if (iw / ih > spreadAspect) {
      srcH = ih;
      srcW = ih * spreadAspect;
      sx0 = (iw - srcW) / 2;
      sy = 0;
    } else {
      srcW = iw;
      srcH = iw / spreadAspect;
      sx0 = 0;
      sy = (ih - srcH) / 2;
    }
    var half = srcW / 2;
    ctx.drawImage(img, sx0 + (side === 'right' ? half : 0), sy, half, srcH, 0, 0, w, h);
  }

  function drawSquare(ctx, img, x, y, size) {
    var iw = img.videoWidth || img.naturalWidth || img.width;
    var ih = img.videoHeight || img.naturalHeight || img.height;
    var m = Math.min(iw, ih);
    ctx.drawImage(img, (iw - m) / 2, (ih - m) / 2, m, m, x, y, size, size);
  }

  function drawAbi(ctx, w, h, side) {
    ctx.fillStyle = '#0b0e16';
    ctx.fillRect(0, 0, w, h);
    var base = imageIndex * 4 + (side === 'left' ? 0 : 2);
    var size = w * 0.66;
    var xa = side === 'left' ? w * 0.07 : w * 0.27;
    var xb = side === 'left' ? w * 0.27 : w * 0.07;
    drawSquare(ctx, frameOf(abi[base]), xa, h * 0.05, size);
    drawSquare(ctx, frameOf(abi[base + 1]), xb, h * 0.52, size);
  }

  function paint(f, index, pixel) {
    var spread = SPREADS[Math.floor(index / 2) + 1];
    if (!spread) return;
    var d = Math.min(devicePixelRatio || 1, 1.5);
    var w = Math.round(f.canvas.clientWidth * d);
    var h = Math.round(f.canvas.clientHeight * d);
    if (!w || !h) return;
    if (f.canvas.width !== w || f.canvas.height !== h) {
      f.canvas.width = w;
      f.canvas.height = h;
    }
    var block = Math.max(1, Math.round((pixel * w) / 640));
    var target = f.ctx;
    var tw = w;
    var th = h;
    if (block > 1) {
      tw = Math.max(1, Math.floor(w / block));
      th = Math.max(1, Math.floor(h / block));
      scratch.width = tw;
      scratch.height = th;
      target = sctx;
    }
    target.imageSmoothingEnabled = true;
    if (spread.type === 'salo') drawSalo(target, tw, th, f.side, spread.pair);
    else drawAbi(target, tw, th, f.side);
    if (block > 1) {
      f.ctx.imageSmoothingEnabled = false;
      f.ctx.drawImage(scratch, 0, 0, tw, th, 0, 0, w, h);
    }
    f.ctx.fillStyle = 'rgba(8,10,16,' + (spread.type === 'salo' ? 0.45 : 0.3) + ')';
    f.ctx.fillRect(0, 0, w, h);
  }

  function visibleFields(now) {
    var set = {};
    var recent = now - lastChange < 1200;
    [pos].concat(recent ? [lastPos] : []).forEach(function (p) {
      if (LEFT_PAGE[p] >= 0) set[LEFT_PAGE[p]] = true;
      if (RIGHT_PAGE[p] >= 0) set[RIGHT_PAGE[p]] = true;
    });
    return set;
  }

  function describe() {
    var spread = SPREADS[pos];
    if (!spread) return '—';
    if (spread.type === 'salo') return 'Salo ' + (spread.pair + 1) + ' ' + 'AB'.charAt(imageIndex);
    return 'Abi ' + (imageIndex === 0 ? '1-4' : '5-8') + ' ' + 'AB'.charAt(imageIndex);
  }

  function loop(now) {
    syncVideos(now);
    if (isOpen()) {
      var lm = null;
      if (camOn) {
        if (tracker.ready()) lm = tracker.detect(video, now);
        drawMirror(lm);
      }
      updateState(lm, now);
      var pixel = smooth.update();
      var set = visibleFields(now);
      for (var i = 0; i < fields.length; i++) {
        if (set[i]) paint(fields[i], i, pixel);
      }
      hudGesture.textContent = gestureName;
      hudPixel.textContent = pixel.toFixed(1);
      hudImage.textContent = describe();
    }
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
