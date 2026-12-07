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
    { bg: 'bio' },
    { bg: 'demo' },
    {
      bg: 'dark',
      label: 'Salo 1',
      layers: {
        left: { mode: 'ambient', names: ['Salo1A', 'Salo1B'] },
        right: { mode: 'stretch', names: ['Salo1A', 'Salo1B'] }
      }
    },
    { bg: 'dark', label: 'Abi', gifs: { left: [[0, 1], [4, 5]], right: [[2, 3], [6, 7]] } },
    {
      bg: 'dark',
      label: 'Salo 2',
      layers: {
        left: { mode: 'stretch', names: ['Salo2A', 'Salo2B'] },
        right: { mode: 'stretch', names: ['Salo2B', 'Salo2A'] }
      }
    },
    { bg: 'matrix', mosaic: { left: 'ambient', right: 'sharp' } },
    {
      bg: 'dark',
      label: 'Salo 3',
      layers: {
        left: { mode: 'stretch', names: ['Salo3A', 'Salo3B'] },
        right: { mode: 'mirror', names: ['Salo3A', 'Salo3B'] }
      }
    },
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
  var dimBtn = document.getElementById('dimBtn');
  var pageLabel = document.getElementById('pageLabel');
  var demoGesture = document.getElementById('demoGesture');
  var imageIndex = 0;
  var manualHide = false;
  var dimmed = false;
  var mediaBoxes = [];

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
    mediaBoxes.forEach(function (box) {
      box.dataset.set = imageIndex;
    });
    updateVersion();
    return 'AB'.charAt(imageIndex);
  }

  function hasVersions() {
    var s = SPREADS[pos];
    return !!s && (s.bg === 'matrix' || s.bg === 'demo' || s.bg === 'bio' || !!s.layers || !!s.gifs);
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

  function toggleDim() {
    dimmed = !dimmed;
    dimBtn.setAttribute('aria-pressed', dimmed ? 'true' : 'false');
    dimBtn.textContent = dimmed ? 'Aclarar fondo' : 'Oscurecer fondo';
    book.classList.toggle('dim', dimmed);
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
  dimBtn.addEventListener('click', toggleDim);

  addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'ArrowRight') advance();
    else if (e.key === 'ArrowLeft') flip(-1);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') toggleImage();
    else if (e.key === 't' || e.key === 'T') toggleText();
    else if (e.key === 'd' || e.key === 'D') toggleDim();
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
  var GIF_EXTENSIONS = ['gif', 'webp', 'png'];
  var MANU_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'];

  function makeGif(name, extensions) {
    var exts = extensions || GIF_EXTENSIONS;
    var el = new Image();
    el.alt = '';
    var i = 0;
    function next() {
      if (i >= exts.length) return;
      el.src = encodeURI(DIR + name + '.' + exts[i]);
      i += 1;
    }
    el.addEventListener('error', next);
    next();
    return el;
  }

  var pages = [].slice.call(document.querySelectorAll('.pg')).filter(function (el) {
    return el.querySelector('.pgv');
  });

  function addBox(page, extra) {
    var box = document.createElement('div');
    box.className = 'gifs' + (extra ? ' ' + extra : '');
    box.dataset.set = imageIndex;
    page.insertBefore(box, page.querySelector('.pgc'));
    mediaBoxes.push(box);
    return box;
  }

  function addMosaic(page, mode) {
    var box = document.createElement('div');
    box.className = 'mosaic ' + mode;
    box.dataset.set = imageIndex;
    var grid = document.createElement('div');
    grid.className = 'mosaic-in';
    for (var k = 0; k < 2; k++) {
      for (var j = 0; j < 6; j++) {
        var img = makeGif('manu (' + (k * 6 + j + 1) + ')', MANU_EXTENSIONS);
        img.className = 's' + k + ' t' + (j + 1);
        grid.appendChild(img);
      }
    }
    box.appendChild(grid);
    page.insertBefore(box, page.querySelector('.pgc'));
    mediaBoxes.push(box);
  }

  SPREADS.forEach(function (spread, o) {
    if (!spread) return;
    ['left', 'right'].forEach(function (side) {
      var page = pages[2 * (o - 1) + (side === 'right' ? 1 : 0)];
      if (spread.gifs && spread.gifs[side]) {
        var box = addBox(page, '');
        spread.gifs[side].forEach(function (ids, k) {
          ids.forEach(function (id, j) {
            var img = makeGif('Abi' + (id + 1));
            img.className = 's' + k + ' p' + j;
            box.appendChild(img);
          });
        });
      }
      var layer = spread.layers && spread.layers[side];
      if (layer) {
        var layerBox = addBox(page, 'layer ' + layer.mode);
        layer.names.forEach(function (name, k) {
          var img = makeGif(name);
          img.className = 's' + k;
          layerBox.appendChild(img);
        });
      }
      if (spread.mosaic && spread.mosaic[side]) addMosaic(page, spread.mosaic[side]);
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
      mediaBoxes.forEach(function (box) {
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
    mediaBoxes.forEach(function (box) {
      box.style.filter = 'url(#pix)';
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
      ver: 0,
      last: 0,
      noise: null,
      vein: null,
      vctx: null,
      parts: null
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

  function makeNoise(w, h) {
    var c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    var x = c.getContext('2d');
    var img = x.createImageData(w, h);
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var v = Math.random() * 80;
      d[i] = v * 0.7;
      d[i + 1] = v * 0.45;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c;
  }

  function drawMatrix(f, w, h, now) {
    if (now - f.last < 33) return;
    f.last = now;
    var pink = imageIndex === 1;
    var size = Math.max(10, Math.round(w / 34));
    var cols = Math.ceil(w / size);
    var c = f.ctx;
    if (!f.drops || f.drops.length !== cols || f.ver !== imageIndex) {
      f.ver = imageIndex;
      f.drops = [];
      for (var i = 0; i < cols; i++) f.drops.push(-Math.random() * 40);
      c.fillStyle = pink ? '#0a0408' : '#040806';
      c.fillRect(0, 0, w, h);
    }
    c.fillStyle = pink ? 'rgba(10,4,8,0.13)' : 'rgba(4,8,6,0.13)';
    c.fillRect(0, 0, w, h);
    c.font = size + 'px "JetBrains Mono", monospace';
    c.textBaseline = 'top';
    for (var k = 0; k < cols; k++) {
      var y = f.drops[k] * size;
      c.fillStyle = pink ? '#ff2fa0' : '#16d65a';
      c.fillText(GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)), k * size, y - size);
      c.fillStyle = pink ? '#ffd6ef' : '#d6ffe4';
      c.fillText(GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)), k * size, y);
      if (y > h && Math.random() > 0.97) f.drops[k] = 0;
      f.drops[k] += 0.55;
    }
  }

  function drawDemo(ctx, w, h, side, now) {
    var t = now * 0.001;
    var a = imageIndex === 0;
    var cx = side === 'left' ? w : 0;
    var cy = h * 0.5;
    var rings = 9;
    var maxR = w * 1.15;
    ctx.fillStyle = a ? '#06121a' : '#1a0a14';
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = Math.max(2, w * 0.018);
    for (var i = 0; i < rings; i++) {
      var r = ((i + ((t * 0.6) % 1)) / rings) * maxR;
      var alpha = Math.max(0, 1 - r / maxR);
      ctx.strokeStyle = a ? 'hsla(' + (170 + i * 12) + ',90%,55%,' + alpha + ')' : 'hsla(' + (320 + i * 8) + ',90%,60%,' + alpha + ')';
      ctx.beginPath();
      if (a) ctx.arc(cx, cy, r, 0, Math.PI * 2);
      else ctx.rect(cx - r, cy - r, r * 2, r * 2);
      ctx.stroke();
    }
  }

  function renderPixelated(f, w, h, pixel, draw) {
    var block = Math.max(1, Math.round((pixel * w) / 640));
    if (block <= 1) {
      f.ctx.imageSmoothingEnabled = true;
      draw(f.ctx, w, h);
      return;
    }
    var tw = Math.max(1, Math.floor(w / block));
    var th = Math.max(1, Math.floor(h / block));
    scratch.width = tw;
    scratch.height = th;
    draw(sctx, tw, th);
    f.ctx.imageSmoothingEnabled = false;
    f.ctx.drawImage(scratch, 0, 0, tw, th, 0, 0, w, h);
  }

  var VEIN_COLORS = [
    ['rgba(120,230,150,0.55)', 'rgba(70,200,190,0.5)', 'rgba(190,240,120,0.45)'],
    ['rgba(240,90,160,0.55)', 'rgba(255,150,90,0.5)', 'rgba(200,90,240,0.45)']
  ];

  function spawnVein() {
    var x = Math.random();
    var y = Math.random();
    var palette = VEIN_COLORS[imageIndex];
    return {
      x: x,
      y: y,
      px: x,
      py: y,
      life: 80 + Math.random() * 220,
      color: palette[Math.floor(Math.random() * palette.length)],
      width: 0.8 + Math.random() * 1.6
    };
  }

  function initBio(f, w, h) {
    f.noise = makeNoise(w, h);
    f.vein = document.createElement('canvas');
    f.vein.width = w;
    f.vein.height = h;
    f.vctx = f.vein.getContext('2d');
    f.parts = [];
    for (var i = 0; i < 140; i++) f.parts.push(spawnVein());
    f.ver = imageIndex;
  }

  function stepVeins(f, w, h, now) {
    var v = f.vctx;
    if (f.ver !== imageIndex) {
      f.ver = imageIndex;
      v.clearRect(0, 0, w, h);
      f.parts = f.parts.map(spawnVein);
    }
    v.globalCompositeOperation = 'destination-out';
    v.fillStyle = 'rgba(0,0,0,0.08)';
    v.fillRect(0, 0, w, h);
    v.globalCompositeOperation = 'source-over';
    v.lineCap = 'round';
    var t = now * 0.0004;
    var off = f.side === 'right' ? 1 : 0;
    for (var i = 0; i < f.parts.length; i++) {
      var p = f.parts[i];
      var gx = (p.x + off) * 3.2;
      var gy = p.y * 3.2;
      var a = (Math.sin(gx * 1.7 + t * 2) + Math.cos(gy * 2.1 - t * 1.6) + Math.sin((gx + gy) * 1.3 + t)) * 1.5;
      p.px = p.x;
      p.py = p.y;
      p.x += Math.cos(a) * 0.0032;
      p.y += Math.sin(a) * 0.0032;
      p.life -= 1;
      v.strokeStyle = p.color;
      v.lineWidth = p.width * (w / 500);
      v.beginPath();
      v.moveTo(p.px * w, p.py * h);
      v.lineTo(p.x * w, p.y * h);
      v.stroke();
      if (p.life <= 0 || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) f.parts[i] = spawnVein();
    }
  }

  function drawBio(f, c, tw, th, w, h, now) {
    var k = tw / w;
    var t = now * 0.001;
    var ox = (t * 14) % w;
    var oy = (t * 9) % h;
    c.imageSmoothingEnabled = true;
    [[-ox, -oy], [w - ox, -oy], [-ox, h - oy], [w - ox, h - oy]].forEach(function (o) {
      c.drawImage(f.noise, o[0] * k, o[1] * k, w * k, h * k);
    });
    c.drawImage(f.vein, 0, 0, tw, th);
    var cx = f.side === 'left' ? tw : 0;
    var g = c.createRadialGradient(cx, th * 0.5, 0, cx, th * 0.5, tw * 1.1);
    var pulse = 0.1 + 0.05 * Math.sin(now * 0.0015);
    g.addColorStop(0, imageIndex === 0 ? 'rgba(80,220,150,' + pulse + ')' : 'rgba(240,80,160,' + pulse + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, tw, th);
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
    if (spread.bg === 'matrix') {
      drawMatrix(f, w, h, now);
      return;
    }
    if (spread.bg === 'demo') {
      renderPixelated(f, w, h, pixel, function (c, tw, th) {
        drawDemo(c, tw, th, f.side, now);
      });
      return;
    }
    if (spread.bg === 'bio') {
      if (f.sig !== 'bio') {
        initBio(f, w, h);
        f.sig = 'bio';
      }
      stepVeins(f, w, h, now);
      renderPixelated(f, w, h, pixel, function (c, tw, th) {
        drawBio(f, c, tw, th, w, h, now);
      });
      return;
    }
    if (f.sig !== 'dark') {
      drawDark(f, w, h);
      f.sig = 'dark';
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
    var ab = 'AB'.charAt(imageIndex);
    if (spread.label) return spread.label + ' ' + ab;
    if (spread.mosaic) return 'Manu ' + ab;
    if (spread.bg === 'matrix') return 'Matriz ' + ab;
    if (spread.bg === 'demo') return 'Demo ' + ab;
    return spread.bg === 'bio' ? 'Bio ' + ab : '—';
  }

  function step(now) {
    if (!isOpen()) return;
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
    var poseLabel = POSE_LABELS[poseName] || '—';
    hudGesture.textContent = poseLabel;
    hudPixel.textContent = pixel.toFixed(1);
    hudImage.textContent = describe();
    if (demoGesture) demoGesture.textContent = poseLabel + ' · pixel ' + pixel.toFixed(1);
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