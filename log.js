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
 
  var SLOTS = [[0.16, 0.36], [0.36, 0.68], [0.5, 0.3], [0.68, 0.7], [0.82, 0.38], [0.52, 0.86], [0.1, 0.74], [0.9, 0.8]];
  var EXTRA = [[0.05, 0.14], [0.27, 0.12], [0.62, 0.1], [0.93, 0.16], [0.06, 0.52], [0.4, 0.48], [0.74, 0.5], [0.95, 0.58], [0.24, 0.92], [0.7, 0.94], [0.88, 0.92], [0.34, 0.3]];
 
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
 
  function currentIssue() {
    return data[issueIndex] || { issue: 0, title: '', entries: [] };
  }
 
  function bead(x, y) {
    lctx.fillStyle = rnd() < 0.55 ? 'rgba(255,165,60,0.9)' : 'rgba(255,90,170,0.8)';
    lctx.beginPath();
    lctx.arc(x, y, 0.8 + rnd() * 1.6, 0, Math.PI * 2);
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
    lctx.strokeStyle = 'hsla(' + (268 + rnd() * 45) + ',78%,' + (30 + depth * 4) + '%,' + (0.75 - depth * 0.09) + ')';
    lctx.lineWidth = Math.max(0.5, 1.6 - depth * 0.3);
    lctx.stroke();
    pts.forEach(function (p) {
      if (rnd() < 0.16) bead(p[0], p[1]);
    });
    if (depth < 4 && len > 30) {
      var kids = rnd() < 0.7 ? 2 : 1;
      for (var k = 0; k < kids; k++) branch(x, y, a + (rnd() - 0.5) * 1.7, len * 0.72, depth + 1);
    }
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
    lctx.fillStyle = '#050208';
    lctx.fillRect(0, 0, w, h);
    for (var s = 0; s < 700; s++) {
      lctx.fillStyle = 'rgba(' + (120 + rnd() * 80) + ',50,' + (180 + rnd() * 60) + ',' + rnd() * 0.5 + ')';
      lctx.fillRect(rnd() * w, rnd() * h, 1.3, 1.3);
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
    lctx.lineWidth = 1.2;
    links.forEach(function (l) {
      lctx.strokeStyle = 'rgba(190,90,255,0.45)';
      lctx.beginPath();
      lctx.moveTo(l.a.x, l.a.y);
      lctx.quadraticCurveTo(l.cx, l.cy, l.b.x, l.b.y);
      lctx.stroke();
    });
    dirty = false;
  }
 
  function quad(l, t) {
    var u = 1 - t;
    return [u * u * l.a.x + 2 * u * t * l.cx + t * t * l.b.x, u * u * l.a.y + 2 * u * t * l.cy + t * t * l.b.y];
  }
 
  function glow(x, y, radius, color) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
 
  function draw(now) {
    var w = stage.clientWidth;
    var h = stage.clientHeight;
    ctx.drawImage(layer, 0, 0, w, h);
    links.forEach(function (l) {
      var active = selected >= 0 && (l.a.index === selected || l.b.index === selected);
      if (active) {
        ctx.strokeStyle = 'rgba(255,150,60,0.85)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(l.a.x, l.a.y);
        ctx.quadraticCurveTo(l.cx, l.cy, l.b.x, l.b.y);
        ctx.stroke();
      }
      var count = active ? 3 : 1;
      for (var k = 0; k < count; k++) {
        var t = (now * 0.00022 * (active ? 2 : 1) + l.phase + k / count) % 1;
        var p = quad(l, t);
        glow(p[0], p[1], active ? 9 : 6, active ? 'rgba(255,230,170,1)' : 'rgba(255,170,90,0.9)');
      }
    });
    somas.forEach(function (sm) {
      var boost = sm.index === selected ? 1.5 : sm.index === hover && sm.labeled ? 1.3 : 1;
      var pulse = (1 + 0.1 * Math.sin(now * 0.002 + sm.phase)) * boost;
      glow(sm.x, sm.y, sm.r * 2.6 * pulse, 'rgba(255,170,70,0.5)');
      glow(sm.x, sm.y, sm.r * 1.2 * pulse, 'rgba(255,245,200,1)');
    });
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
 