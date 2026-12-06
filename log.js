(function () {
  var data = window.SOGLIA_LOG || [];
  var view = document.getElementById('v-log');
  var stage = document.getElementById('neural');
  var canvas = document.getElementById('neuralCanvas');
  var ctx = canvas.getContext('2d');
  var tabsEl = document.getElementById('logTabs');
  var nodesEl = document.getElementById('logNodes');
  var card = document.getElementById('logCard');
  var layer = document.createElement('canvas');
  var lctx = layer.getContext('2d');
 
  var SLOTS = [[0.14, 0.42], [0.33, 0.74], [0.46, 0.3], [0.6, 0.64], [0.2, 0.84], [0.56, 0.86], [0.08, 0.2], [0.62, 0.14]];
  var EXTRA = [[0.05, 0.14], [0.27, 0.12], [0.62, 0.1], [0.93, 0.16], [0.06, 0.52], [0.4, 0.48], [0.74, 0.5], [0.95, 0.58], [0.24, 0.92], [0.7, 0.94], [0.88, 0.92], [0.34, 0.3]];
 
  var FORCED_LINKS = [['pilar', 'salom']];
  var issueIndex = 0;
  var selected = -1;
  var hover = -1;
  var somas = [];
  var links = [];
  var dirty = true;
  var rnd = rng(7);
 
  function rng(seed) {
    var s = seed;
    return function () {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
 
  function norm(text) {
    return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
 
  function currentIssue() {
    return data[issueIndex] || { issue: 0, title: '', entries: [] };
  }
 
  var PALETTE = ['#050208', '#1b0043', '#4b1186', '#9a1fa0', '#e2407a', '#ff8e2b', '#2e31ff', '#dbbfdb'].map(function (hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  });
 
  function bead(x, y) {
    lctx.fillStyle = 'rgba(255,255,255,' + (0.62 + rnd() * 0.3) + ')';
    lctx.beginPath();
    lctx.arc(x, y, 0.9 + rnd() * 1.5, 0, Math.PI * 2);
    lctx.fill();
  }
 
  function branch(x, y, a, len, depth) {
    var steps = Math.max(3, Math.round(len / 12));
    var pts = [];
    lctx.beginPath();
    lctx.moveTo(x, y);
    for (var i = 0; i < steps; i++) {
      a += (rnd() - 0.5) * 0.75;
      x += Math.cos(a) * 12;
      y += Math.sin(a) * 12;
      lctx.lineTo(x, y);
      pts.push([x, y]);
    }
    lctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0.2, 0.5 - depth * 0.07) + ')';
    lctx.lineWidth = Math.max(0.7, 1.7 - depth * 0.3);
    lctx.stroke();
    pts.forEach(function (p) {
      if (rnd() < 0.14) bead(p[0], p[1]);
    });
    if (depth < 4 && len > 30) {
      var kids = rnd() < 0.7 ? 2 : 1;
      for (var k = 0; k < kids; k++) branch(x, y, a + (rnd() - 0.5) * 1.7, len * 0.72, depth + 1);
    }
  }
 
  function posterize() {
    var img = lctx.getImageData(0, 0, layer.width, layer.height);
    var d = img.data;
    for (var i = 0; i < d.length; i += 4) {
      var c = PALETTE[(d[i] * PALETTE.length) >> 8];
      d[i] = c[0];
      d[i + 1] = c[1];
      d[i + 2] = c[2];
      d[i + 3] = 255;
    }
    lctx.putImageData(img, 0, 0);
  }
 
  function build() {
    var w = stage.clientWidth;
    var h = stage.clientHeight;
    if (!w || !h) return;
    var d = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = layer.width = Math.round(w * d);
    canvas.height = layer.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    lctx.setTransform(d, 0, 0, d, 0, 0);
    rnd = rng(7);
    lctx.fillStyle = '#000000a8';
    lctx.fillRect(0, 0, w, h);
    for (var s = 0; s < 900; s++) {
      lctx.fillStyle = 'rgba(255,255,255,' + (0.08 + rnd() * 0.22) + ')';
      lctx.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
    }
    var entries = currentIssue().entries;
    somas = [];
    entries.forEach(function (_, i) {
      var p = SLOTS[i % SLOTS.length];
      somas.push({ x: p[0] * w, y: p[1] * h, r: 17, labeled: true, index: i, phase: rnd() * 6 });
    });
    EXTRA.forEach(function (p) {
      somas.push({ x: p[0] * w, y: p[1] * h, r: 8 + rnd() * 6, labeled: false, index: -1, phase: rnd() * 6 });
    });
    somas.forEach(function (sm) {
      var n = 9 + Math.floor(rnd() * 4);
      for (var k = 0; k < n; k++) branch(sm.x, sm.y, rnd() * Math.PI * 2, 110 + rnd() * 170, 0);
    });
    links = [];
    var labeled = somas.filter(function (sm) {
      return sm.labeled;
    });
    labeled.forEach(function (a) {
      var near = labeled
        .filter(function (b) {
          return b !== a;
        })
        .sort(function (b, c) {
          return Math.hypot(b.x - a.x, b.y - a.y) - Math.hypot(c.x - a.x, c.y - a.y);
        })
        .slice(0, 2);
      near.forEach(function (b) {
        var dup = links.some(function (l) {
          return (l.a === a && l.b === b) || (l.a === b && l.b === a);
        });
        if (dup) return;
        var mx = (a.x + b.x) / 2 + (rnd() - 0.5) * 120;
        var my = (a.y + b.y) / 2 + (rnd() - 0.5) * 120;
        links.push({ a: a, b: b, cx: mx, cy: my, phase: rnd() });
      });
    });
    FORCED_LINKS.forEach(function (pair) {
      var found = pair.map(function (key) {
        return labeled.filter(function (sm) {
          return norm(entries[sm.index].name).indexOf(key) >= 0;
        })[0];
      });
      var a = found[0];
      var b = found[1];
      if (!a || !b || a === b) return;
      var dup = links.some(function (l) {
        return (l.a === a && l.b === b) || (l.a === b && l.b === a);
      });
      if (dup) return;
      links.push({
        a: a,
        b: b,
        cx: (a.x + b.x) / 2 + (rnd() - 0.5) * 120,
        cy: (a.y + b.y) / 2 + (rnd() - 0.5) * 120,
        phase: rnd()
      });
    });
    lctx.lineWidth = 1.4;
    links.forEach(function (l) {
      lctx.strokeStyle = 'rgba(255, 255, 255, 0.98)';
      lctx.beginPath();
      lctx.moveTo(l.a.x, l.a.y);
      lctx.quadraticCurveTo(l.cx, l.cy, l.b.x, l.b.y);
      lctx.stroke();
    });
    posterize();
    dirty = false;
  }
 
  function quad(l, t) {
    var u = 1 - t;
    return [u * u * l.a.x + 2 * u * t * l.cx + t * t * l.b.x, u * u * l.a.y + 2 * u * t * l.cy + t * t * l.b.y];
  }
 
  function disc(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
 
  function draw(now) {
    var w = stage.clientWidth;
    var h = stage.clientHeight;
    ctx.drawImage(layer, 0, 0, w, h);
    links.forEach(function (l) {
      var active = selected >= 0 && (l.a.index === selected || l.b.index === selected);
      if (active) {
        ctx.strokeStyle = '#ff7700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(l.a.x, l.a.y);
        ctx.quadraticCurveTo(l.cx, l.cy, l.b.x, l.b.y);
        ctx.stroke();
      }
      var count = active ? 3 : 1;
      for (var k = 0; k < count; k++) {
        var t = (now * 0.00022 * (active ? 2 : 1) + l.phase + k / count) % 1;
        var p = quad(l, t);
        disc(p[0], p[1], active ? 5 : 3.5, '#ff8e2b');
        disc(p[0], p[1], active ? 2.6 : 1.8, '#ffe08a');
      }
    });
    somas.forEach(function (sm) {
      var boost = sm.index === selected ? 1.5 : sm.index === hover && sm.labeled ? 1.3 : 1;
      var r = sm.r * (1 + 0.1 * Math.sin(now * 0.002 + sm.phase)) * boost;
      disc(sm.x, sm.y, r * 2.8, 'rgba(154,31,160,0.55)');
      disc(sm.x, sm.y, r * 2, 'rgba(226,64,122,0.75)');
      disc(sm.x, sm.y, r * 1.5, '#ff5d2b');
      disc(sm.x, sm.y, r * 1.1, '#ffbd8a');
      disc(sm.x, sm.y, r * 0.75, '#ffffff');
    });
  }
 
  var IMAGE_EXT = ['gif', 'webp', 'png', 'jpg', 'jpeg'];
 
  function mediaNode(item) {
    var el = new Image();
    var wrap = document.createElement('div');
    wrap.className = 'media';
    wrap.dataset.name = 'img/' + item.name;
    el.alt = item.name;
    var explicit = /\.[a-z0-9]{3,4}$/i.test(item.name);
    var candidates = explicit
      ? [item.name]
      : IMAGE_EXT.map(function (ext) {
          return item.name + '.' + ext;
        });
    var i = 0;
    function next() {
      if (i >= candidates.length) {
        wrap.classList.add('missing');
        return;
      }
      el.src = 'img/' + candidates[i];
      i += 1;
    }
    el.addEventListener('error', next);
    wrap.appendChild(el);
    next();
    return wrap;
  }
 
  function textButton(label) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.textContent = label;
    return btn;
  }
 
  var viewer = document.createElement('div');
  var viewerStage = document.createElement('div');
  var viewerCount = document.createElement('span');
  var viewerItems = [];
  var viewerIndex = 0;
 
  function showViewer() {
    viewerStage.textContent = '';
    viewerStage.appendChild(mediaNode(viewerItems[viewerIndex]));
    viewerCount.textContent = viewerIndex + 1 + ' / ' + viewerItems.length;
  }
 
  function stepViewer(step) {
    viewerIndex = (viewerIndex + step + viewerItems.length) % viewerItems.length;
    showViewer();
  }
 
  function closeViewer() {
    viewer.hidden = true;
    viewerStage.textContent = '';
  }
 
  (function buildViewer() {
    viewer.className = 'lightbox';
    viewer.hidden = true;
    viewerStage.className = 'lb-stage';
    var close = textButton('Cerrar');
    close.classList.add('lb-close');
    var bar = document.createElement('div');
    bar.className = 'lb-bar';
    var prev = textButton('Anterior');
    var next = textButton('Siguiente');
    prev.addEventListener('click', function () {
      stepViewer(-1);
    });
    next.addEventListener('click', function () {
      stepViewer(1);
    });
    close.addEventListener('click', closeViewer);
    viewer.addEventListener('click', function (e) {
      if (e.target === viewer) closeViewer();
    });
    bar.appendChild(prev);
    bar.appendChild(viewerCount);
    bar.appendChild(next);
    viewer.appendChild(viewerStage);
    viewer.appendChild(close);
    viewer.appendChild(bar);
    document.body.appendChild(viewer);
    addEventListener('keydown', function (e) {
      if (viewer.hidden) return;
      if (e.key === 'Escape') closeViewer();
      else if (e.key === 'ArrowRight') stepViewer(1);
      else if (e.key === 'ArrowLeft') stepViewer(-1);
    });
  })();
 
  function openViewer(items, index) {
    viewerItems = items;
    viewerIndex = index;
    viewer.hidden = false;
    showViewer();
  }
 
  function buildCarousel(items) {
    var root = document.createElement('div');
    root.className = 'carousel';
    var stageEl = document.createElement('div');
    stageEl.className = 'car-stage';
    var bar = document.createElement('div');
    bar.className = 'car-bar';
    var prev = textButton('Anterior');
    var next = textButton('Siguiente');
    var zoom = textButton('Ampliar');
    var count = document.createElement('span');
    var index = 0;
    function show() {
      stageEl.textContent = '';
      stageEl.appendChild(mediaNode(items[index]));
      count.textContent = index + 1 + ' / ' + items.length;
    }
    prev.addEventListener('click', function () {
      index = (index - 1 + items.length) % items.length;
      show();
    });
    next.addEventListener('click', function () {
      index = (index + 1) % items.length;
      show();
    });
    zoom.addEventListener('click', function () {
      openViewer(items, index);
    });
    bar.appendChild(prev);
    bar.appendChild(count);
    bar.appendChild(next);
    bar.appendChild(zoom);
    root.appendChild(stageEl);
    root.appendChild(bar);
    show();
    return root;
  }
 
  function renderCard() {
    var issue = currentIssue();
    card.textContent = '';
    var tag = document.createElement('p');
    tag.className = 'log-tag';
    tag.textContent = 'ISSUE 00' + issue.issue + ' · ' + issue.title;
    card.appendChild(tag);
    if (!issue.entries.length) {
      var none = document.createElement('p');
      none.textContent = 'Este issue todavía no tiene entradas.';
      card.appendChild(none);
      return;
    }
    if (selected < 0) {
      var hint = document.createElement('p');
      hint.textContent = 'Elegí una neurona para leer la mirada de cada creador sobre su obra.';
      card.appendChild(hint);
      return;
    }
    var entry = issue.entries[selected];
    var name = document.createElement('h2');
    name.textContent = entry.name;
    var work = document.createElement('p');
    work.className = 'log-work';
    work.textContent = entry.work;
    card.appendChild(name);
    card.appendChild(work);
    entry.text.forEach(function (para) {
      var p = document.createElement('p');
      p.textContent = para;
      card.appendChild(p);
    });
    if (entry.media && entry.media.length) card.appendChild(buildCarousel(entry.media));
  }
 
  function select(i) {
    selected = i;
    [].forEach.call(nodesEl.children, function (btn, k) {
      btn.setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
    renderCard();
  }
 
  function renderNodes() {
    nodesEl.textContent = '';
    currentIssue().entries.forEach(function (entry, i) {
      var p = SLOTS[i % SLOTS.length];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'node';
      btn.style.left = p[0] * 100 + '%';
      btn.style.top = p[1] * 100 + '%';
      btn.setAttribute('aria-pressed', 'false');
      var label = document.createElement('span');
      label.textContent = entry.name + ' · ' + entry.work;
      btn.appendChild(label);
      btn.addEventListener('click', function () {
        select(i);
      });
      btn.addEventListener('mouseenter', function () {
        hover = i;
      });
      btn.addEventListener('mouseleave', function () {
        hover = -1;
      });
      btn.addEventListener('focus', function () {
        hover = i;
      });
      btn.addEventListener('blur', function () {
        hover = -1;
      });
      nodesEl.appendChild(btn);
    });
  }
 
  function setIssue(i) {
    issueIndex = i;
    selected = -1;
    hover = -1;
    [].forEach.call(tabsEl.children, function (btn, k) {
      btn.setAttribute('aria-pressed', k === i ? 'true' : 'false');
    });
    renderNodes();
    renderCard();
    dirty = true;
  }
 
  data.forEach(function (issue, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab';
    btn.textContent = 'ISSUE 00' + issue.issue;
    btn.disabled = !issue.entries.length;
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function () {
      setIssue(i);
    });
    tabsEl.appendChild(btn);
  });
 
  if (window.ResizeObserver) {
    new ResizeObserver(function () {
      dirty = true;
    }).observe(stage);
  }
 
  function loop(now) {
    if (view.classList.contains('show')) {
      if (dirty) build();
      if (!dirty) draw(now);
    }
    requestAnimationFrame(loop);
  }
 
  setIssue(0);
  requestAnimationFrame(loop);
})();
 