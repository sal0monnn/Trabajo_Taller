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
    'GLITCH-ART', 'CUERPO/ARTIFICIAL', 'Matriz de Código',
    'DEUX EX GPT', 'Contratapa'];

  var SPREADS = [
    null,
    { bg: 'noise' },
    { bg: 'dark' },
    { bg: 'salo', pair: 0 },
    { bg: 'dark', gifs: { left: [[0, 1], [4, 5]], right: [[2, 3], [6, 7]] } },
    { bg: 'salo', pair: 1 },
    { bg: 'manu' },
    { bg: 'salo', pair: 2 },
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
  var textBtn = document.getElementById('textBtn');
  var versionBtn = document.getElementById('versionBtn');
  var pageLabel = document.getElementById('pageLabel');
  var imageIndex = 0;
  var manualHide = false;
  var gifBoxes = [];

  function isOpen() {
    return view.classList.contains('show');
  }

  function render() {
    leaves.forEach(function (leaf, i) {
      var flipped = i < pos;
      var z = (flipped ? i : total - i) * 0.6;
      leaf.classList.toggle('fl', flipped);
      leaf.style.transform = 'translateZ(' + z + 'px) rotateY(' + (flipped ? -180 : 0) + 'deg)';
    });
    var shift = pos === 0 ? -0.5 : pos === total ? 0.5 : 0;
    book.style.transform = 'translateX(calc(var(--w) * ' + shift + '))';
    pageLabel.textContent = labels[pos];
    prevBtn.disabled = pos === 0;
    nextBtn.disabled = false;
    nextBtn.textContent = pos === total ? 'Reiniciar' : 'Siguiente';
    updateVersion();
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

  function advance() {
    goTo(pos >= total ? 0 : pos + 1);
  }

  function toggleImage() {
    imageIndex = 1 - imageIndex;
    gifBoxes.forEach(function (box) {
      box.dataset.set = imageIndex;
    });
    updateVersion();
    return 'AB'.charAt(imageIndex);
  }

  function hasVersions() {
    var s = SPREADS[pos];
    return !!s && (s.bg === 'salo' || s.bg === 'manu' || !!s.gifs);
  }

  function updateVersion() {
    versionBtn.disabled = !hasVersions();
    versionBtn.textContent = 'Versión ' + 'AB'.charAt(imageIndex);
  }

  function toggleText() {
    manualHide = !manualHide;
    textBtn.setAttribute('aria-pressed', manualHide ? 'true' : 'false');
    textBtn.textContent = manualHide ? 'Mostrar texto' : 'Ocultar texto';
  }

  leaves.forEach(function (leaf, i) {
    leaf.addEventListener('click', function () {
      flip(i < pos ? -1 : 1);
    });
  });
  prevBtn.addEventListener('click', function () {
    flip(-1);
  });
  nextBtn.addEventListener('click', advance);
  textBtn.addEventListener('click', toggleText);
  versionBtn.addEventListener('click', toggleImage);

  addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'ArrowRight') advance();
    else if (e.key === 'ArrowLeft') flip(-1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') toggleImage();
    else if (e.key === 't' || e.key === 'T') toggleText();
    else return;
    e.preventDefault();
  });

  var scene = document.querySelector('.scene');
  var stageBox = document.querySelector('.stage-box');

  function fitBook() {
    var w = stageBox.clientWidth;
    var h = stageBox.clientHeight;
    if (!w || !h) return;
    var side = Math.floor(Math.min(h - 6, w / 2 - 6));
    scene.style.setProperty('--w', Math.max(120, side) + 'px');
  }

  if (window.ResizeObserver) new ResizeObserver(fitBook).observe(stageBox);
  addEventListener('resize', fitBook);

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
    el.alt = '';
    var i = 0;
    function next() {
      if (i >= GIF_EXTENSIONS.length) return;
      el.src = DIR + name + '.' + GIF_EXTENSIONS[i];
      i += 1;
    }
    el.addEventListener('error', next);
    next();
    return el;
  }

  function frameOf(m) {
    var ready = m.el.readyState >= 2 && m.el.videoWidth > 0;
    return ready ? m.el : m.fallback;
  }

  var salo = SALO_NAMES.map(function (names, pair) {
    return names.map(function (name, q) {
      return {
        el: makeVideo(name),
        fallback: placeholder(800, 800, SALO_HUES[pair][q], 'Falta ' + DIR + name)
      };
    });
  });

  var MANU_NAMES = [
    ['Manu1A', 'Manu1B'],
    ['Manu2A', 'Manu2B']
  ];
  var IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif'];

  function makeImage(name) {
    var el = new Image();
    var i = 0;
    function next() {
      if (i >= IMAGE_EXTENSIONS.length) return;
      el.src = DIR + name + '.' + IMAGE_EXTENSIONS[i];
      i += 1;
    }
    el.addEventListener('error', next);
    next();
    return el;
  }

  var manu = MANU_NAMES.map(function (names) {
    return names.map(function (name) {
      return { el: makeImage(name) };
    });
  });

  var pages = [].slice.call(document.querySelectorAll('.pg')).filter(function (el) {
    return el.querySelector('.pgv');
  });

  SPREADS.forEach(function (spread, o) {
    if (!spread || !spread.gifs) return;
    ['left', 'right'].forEach(function (side) {
      var sets = spread.gifs[side];
      if (!sets) return;
      var page = pages[2 * (o - 1) + (side === 'right' ? 1 : 0)];
      var box = document.createElement('div');
      box.className = 'gifs';
      box.dataset.set = imageIndex;
      sets.forEach(function (ids, k) {
        ids.forEach(function (id, j) {
          var img = makeGif('Abi' + (id + 1));
          img.className = 's' + k + ' p' + j;
          box.appendChild(img);
        });
      });
      page.insertBefore(box, page.querySelector('.pgc'));
      gifBoxes.push(box);
    });
  });

  var pixFlood = document.getElementById('pixFlood');
  var pixTile = document.getElementById('pixTile');
  var pixMorph = document.getElementById('pixMorph');
  var lastBlock = -1;

  function setBlock(block) {
    if (block === lastBlock) return;
    lastBlock = block;
    if (block <= 2) {
      gifBoxes.forEach(function (box) {
        box.style.filter = 'none';
      });
      return;
    }
    var size = block % 2 ? block + 1 : block;
    var half = size / 2;
    pixFlood.setAttribute('x', half - 1);
    pixFlood.setAttribute('y', half - 1);
    pixTile.setAttribute('width', size);
    pixTile.setAttribute('height', size);
    pixMorph.setAttribute('radius', half);
    gifBoxes.forEach(function (box) {
      box.style.filter = 'url(#pix)';
    });
  }

  function syncVideos(now) {
    var wanted = {};
    if (isOpen()) {
      var recent = now - lastChange < 1200;
      [pos].concat(recent ? [lastPos] : []).forEach(function (q) {
        var s = SPREADS[q];
        if (s && s.bg === 'salo') wanted[s.pair + '-' + imageIndex] = true;
      });
    }
    salo.forEach(function (pair, a) {
      pair.forEach(function (m, b) {
        var el = m.el;
        if (wanted[a + '-' + b]) {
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
  var poseName = '—';
  var previousGesture = '—';
  var lastSwap = 0;
  var COOLDOWN = 1000;

  var video = document.getElementById('camVideo');
  var camPanel = document.getElementById('cam');
  var camBtn = document.getElementById('camBtn');
  var camMsg = document.getElementById('camMsg');
  var camState = document.getElementById('camState');
  var camView = document.getElementById('camView');
  var camFlash = document.getElementById('camFlash');
  var hudGesture = document.getElementById('hudGesture');
  var hudPixel = document.getElementById('hudPixel');
  var hudImage = document.getElementById('hudImage');
  var vctx = camView.getContext('2d');
  var stream = null;
  var camOn = false;
  var flashTimer = 0;

  function flash(text) {
    camFlash.textContent = text;
    camFlash.classList.add('on');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () {
      camFlash.classList.remove('on');
    }, 700);
  }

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
    poseName = '—';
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

  function applyGesture(lm, now) {
    var g = lm ? G.recognize(lm) : { name: '—', pixel: 1 };
    poseName = g.name;
    smooth.target = g.pixel;
    if (now - lastSwap >= COOLDOWN) {
      if (g.name === 'SWAP_VERTICAL' && previousGesture !== 'SWAP_VERTICAL') {
        flash('Versión ' + toggleImage());
        lastSwap = now;
      }
      if (g.name === 'SWAP_HORIZONTAL' && previousGesture !== 'SWAP_HORIZONTAL') {
        advance();
        flash('Siguiente');
        lastSwap = now;
      }
    }
    previousGesture = g.name;
  }

  var canvases = [].slice.call(document.querySelectorAll('.pgv'));
  var fields = canvases.map(function (canvas, i) {
    return {
      canvas: canvas,
      ctx: canvas.getContext('2d'),
      side: i % 2 === 0 ? 'left' : 'right',
      sig: '',
      drops: null,
      last: 0
    };
  });
  var scratch = document.createElement('canvas');
  var sctx = scratch.getContext('2d');
  var GLYPHS = '0123456789+=-:#%@$&<>/';

  function drawDark(f, w, h) {
    var x = f.side === 'left' ? w : 0;
    var g = f.ctx.createRadialGradient(x, h * 0.3, 0, x, h * 0.3, w * 1.3);
    g.addColorStop(0, '#2d2358');
    g.addColorStop(1, '#0a0c14');
    f.ctx.fillStyle = g;
    f.ctx.fillRect(0, 0, w, h);
  }

  function drawNoise(f, w, h) {
    var img = f.ctx.createImageData(w, h);
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = Math.random() * 80;
      d[i] = v * 0.7;
      d[i + 1] = v * 0.45;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    f.ctx.putImageData(img, 0, 0);
  }

  function drawMatrix(f, w, h, now) {
    if (now - f.last < 33) return;
    f.last = now;
    var size = Math.max(10, Math.round(w / 34));
    var cols = Math.ceil(w / size);
    var c = f.ctx;
    if (!f.drops || f.drops.length !== cols) {
      f.drops = [];
      for (var i = 0; i < cols; i++) f.drops.push(-Math.random() * 40);
      c.fillStyle = '#040806';
      c.fillRect(0, 0, w, h);
    }
    c.fillStyle = 'rgba(4,8,6,0.13)';
    c.fillRect(0, 0, w, h);
    c.font = size + 'px "JetBrains Mono", monospace';
    c.textBaseline = 'top';
    for (var k = 0; k < cols; k++) {
      var y = f.drops[k] * size;
      c.fillStyle = '#16d65a';
      c.fillText(GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)), k * size, y - size);
      c.fillStyle = '#d6ffe4';
      c.fillText(GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)), k * size, y);
      if (y > h && Math.random() > 0.97) f.drops[k] = 0;
      f.drops[k] += 0.55;
    }
  }

  var ambient = document.createElement('canvas');
  ambient.width = 24;
  ambient.height = 24;
  var actx = ambient.getContext('2d');

  function drawMedia(ctx, media, w, h, side) {
    var iw = media.img.videoWidth || media.img.naturalWidth || media.img.width;
    var ih = media.img.videoHeight || media.img.naturalHeight || media.img.height;
    if (media.kind === 'page') {
      ctx.fillStyle = '#0b0e16';
      ctx.fillRect(0, 0, w, h);
      var fit = Math.min(w / iw, h / ih);
      ctx.drawImage(media.img, (w - iw * fit) / 2, (h - ih * fit) / 2, iw * fit, ih * fit);
      return;
    }
    var aspect = (2 * w) / h;
    var sw = iw;
    var sh = ih;
    if (iw / ih > aspect) sw = ih * aspect;
    else sh = iw / aspect;
    var sx = (iw - sw) / 2 + (side === 'right' ? sw / 2 : 0);
    actx.drawImage(media.img, sx, (ih - sh) / 2, sw / 2, sh, 0, 0, 24, 24);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(ambient, 0, 0, 24, 24, 0, 0, w, h);
    ctx.fillStyle = 'rgba(6,8,14,0.62)';
    ctx.fillRect(0, 0, w, h);
    var scale = h / Math.max(iw, ih);
    var dw = iw * scale;
    var dh = ih * scale;
    ctx.drawImage(media.img, (side === 'right' ? 0 : w) - dw / 2, (h - dh) / 2, dw, dh);
  }

  function usableImage(m) {
    return m.el.complete && m.el.naturalWidth > 0;
  }

  function mediaFor(spread, side) {
    if (spread.bg === 'salo') {
      return { img: frameOf(salo[spread.pair][imageIndex]), kind: 'spine' };
    }
    var left = manu[0][imageIndex];
    var right = manu[1][imageIndex];
    if (usableImage(left) && usableImage(right)) {
      return { img: side === 'right' ? right.el : left.el, kind: 'page' };
    }
    if (usableImage(left)) return { img: left.el, kind: 'spine' };
    return null;
  }

  function paint(f, index, pixel, now) {
    var spread = SPREADS[Math.floor(index / 2) + 1];
    if (!spread) return;
    var d = Math.min(devicePixelRatio || 1, 1.5);
    var w = Math.round(f.canvas.clientWidth * d);
    var h = Math.round(f.canvas.clientHeight * d);
    if (!w || !h) return;
    if (f.canvas.width !== w || f.canvas.height !== h) {
      f.canvas.width = w;
      f.canvas.height = h;
      f.sig = '';
      f.drops = null;
    }
    if (spread.bg === 'dark') {
      if (f.sig !== 'dark') {
        drawDark(f, w, h);
        f.sig = 'dark';
      }
      return;
    }
    if (spread.bg === 'noise') {
      if (f.sig !== 'noise') {
        drawNoise(f, w, h);
        f.sig = 'noise';
      }
      return;
    }
    var media = spread.bg === 'matrix' ? null : mediaFor(spread, f.side);
    if (!media) {
      drawMatrix(f, w, h, now);
      return;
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
    drawMedia(target, media, tw, th, f.side);
    if (block > 1) {
      f.ctx.imageSmoothingEnabled = false;
      f.ctx.drawImage(scratch, 0, 0, tw, th, 0, 0, w, h);
    }
  }

  function visibleFields(now) {
    var set = {};
    var recent = now - lastChange < 1200;
    [pos].concat(recent ? [lastPos] : []).forEach(function (q) {
      if (LEFT_PAGE[q] >= 0) set[LEFT_PAGE[q]] = true;
      if (RIGHT_PAGE[q] >= 0) set[RIGHT_PAGE[q]] = true;
    });
    return set;
  }

  var POSE_LABELS = {
    SWAP_VERTICAL: 'Índice',
    SWAP_HORIZONTAL: 'Índice y medio',
    ABIERTA: 'Mano abierta',
    PINZA: 'Pinza'
  };

  function describe() {
    var spread = SPREADS[pos];
    if (!spread) return '—';
    if (spread.bg === 'salo') return 'Salo ' + (spread.pair + 1) + ' ' + 'AB'.charAt(imageIndex);
    if (spread.gifs) return 'Abi ' + 'AB'.charAt(imageIndex);
    if (spread.bg === 'manu') return 'Manu ' + 'AB'.charAt(imageIndex);
    return spread.bg === 'noise' ? 'Ruido' : '—';
  }

  function step(now) {
    syncVideos(now);
    if (isOpen()) {
      var lm = null;
      if (camOn) {
        if (tracker.ready()) lm = tracker.detect(video, now);
        drawMirror(lm);
      }
      applyGesture(lm, now);
      var pixel = smooth.update();
      var set = visibleFields(now);
      for (var i = 0; i < fields.length; i++) {
        if (set[i]) paint(fields[i], i, pixel, now);
      }
      var pageWidth = pages[0].clientWidth;
      setBlock(Math.round((pixel * pageWidth) / 640));
      book.classList.toggle('notext', manualHide);
      hudGesture.textContent = POSE_LABELS[poseName] || '—';
      hudPixel.textContent = pixel.toFixed(1);
      hudImage.textContent = describe();
    }
  }

  function loop(now) {
    try {
      step(now);
    } catch (err) {
      console.error(err);
    }
    requestAnimationFrame(loop);
  }

  render();
  fitBook();
  requestAnimationFrame(loop);
})();