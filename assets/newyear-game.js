// The "catch the gifts" game, the wish boxes and the snowflake cursor.
(function () {
  var d = document, W = window, R = Math.random, TAU = Math.PI * 2;
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return d.getElementById(id); };

  // ---- game
  var cv = $('play'), g = cv.getContext('2d'), sec = $('game'), over = $('g-msg'), start = $('g-start');
  var w, h, dpr, x, aim, keys = 0, items = [], bits = [], score = 0, left = 30, playing = false, last = 0, drop = 0, best = 0;
  try { best = +localStorage.getItem('ny27') || 0; } catch (e) {}
  $('g-best').textContent = best;

  function size() {
    var q = cv.getBoundingClientRect(); dpr = Math.min(W.devicePixelRatio || 1, 2);
    w = q.width; h = q.height; cv.width = w * dpr; cv.height = h * dpr;
    if (x === undefined) x = aim = w / 2;
    if (!playing) draw();
  }
  var BOXES = [['#cc1f3c', '#ffd27a'], ['#2b6fd6', '#eef4ff'], ['#1d8a5c', '#ffd27a']];
  function add() {
    var p = R(), kind = p < .2 ? 'coal' : p < .3 ? 'star' : 'gift';
    items.push({ k: kind, x: 24 + R() * (w - 48), y: -30, v: 150 + R() * 90 + (30 - left) * 6, a: R() * TAU, s: (R() - .5) * 2.5, c: BOXES[Math.floor(R() * 3)] });
  }
  function shape(it) {
    g.save(); g.translate(it.x, it.y); g.rotate(it.k === 'star' ? it.a : Math.sin(it.a) * .35);
    if (it.k === 'gift') {
      g.fillStyle = it.c[0]; g.fillRect(-17, -13, 34, 30); g.fillRect(-19, -17, 38, 8);
      g.fillStyle = it.c[1]; g.fillRect(-4, -17, 8, 34);
      g.strokeStyle = it.c[1]; g.lineWidth = 3.5; g.beginPath(); g.ellipse(-7, -21, 7, 4, .5, 0, TAU); g.ellipse(7, -21, 7, 4, -.5, Math.PI, TAU + Math.PI); g.stroke();
    } else if (it.k === 'star') {
      g.shadowColor = '#ffd27a'; g.shadowBlur = 18; g.fillStyle = '#ffd76a'; g.beginPath();
      for (var i = 0; i < 10; i++) { var a = -1.5708 + i * TAU / 10, r = i % 2 ? 9 : 21; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
      g.fill();
    } else {
      g.shadowColor = '#ff6a2a'; g.shadowBlur = 14; g.fillStyle = '#20222b'; g.beginPath();
      [[-16, -4], [-8, -15], [7, -13], [17, -2], [11, 13], [-6, 16], [-17, 8]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      g.fill(); g.shadowBlur = 0; g.strokeStyle = '#ff6a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -3); g.lineTo(0, 4); g.lineTo(9, -2); g.stroke();
    }
    g.restore();
  }
  function sack() {
    var y = h - 14;
    g.save(); g.translate(x, y); g.rotate((aim - x) * -.002);
    g.fillStyle = '#cc1f3c'; g.beginPath(); g.moveTo(-34, -46); g.bezierCurveTo(-60, -8, -46, 4, 0, 4); g.bezierCurveTo(46, 4, 60, -8, 34, -46); g.closePath(); g.fill();
    g.fillStyle = '#00000030'; g.beginPath(); g.ellipse(0, -48, 34, 9, 0, 0, TAU); g.fill();
    g.strokeStyle = '#eef4ff'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, -48, 36, 10, 0, 0, TAU); g.stroke();
    g.fillStyle = '#ffd27a'; g.font = '700 22px Cormorant, serif'; g.textAlign = 'center'; g.fillText('2027', 0, -14);
    g.restore();
  }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = '#eef4ff'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .25, h - 30, w * .55, h - 14); g.quadraticCurveTo(w * .8, h - 4, w, h - 24); g.lineTo(w, h); g.fill();
    items.forEach(shape); sack();
    g.textAlign = 'center'; g.font = '700 26px Madefor, sans-serif';
    bits.forEach(function (b) { g.globalAlpha = Math.max(0, b.life); g.fillStyle = b.c; if (b.t) g.fillText(b.t, b.x, b.y); else g.fillRect(b.x - 3, b.y - 3, 6, 6); });
    g.globalAlpha = 1;
  }
  function got(it) {
    var p = { gift: 1, star: 5, coal: -3 }[it.k], c = p < 0 ? '#ff7a45' : '#ffd27a';
    score = Math.max(0, score + p); $('g-score').textContent = score;
    bits.push({ t: (p > 0 ? '+' : '') + p, x: it.x, y: h - 80, vx: 0, vy: -60, life: 1, c: c });
    if (p > 0 && !calm) for (var i = 0; i < 12; i++) bits.push({ x: it.x, y: h - 60, vx: (R() - .5) * 260, vy: -60 - R() * 200, life: .9, c: i % 2 ? c : '#fff' });
  }
  function frame(now) {
    if (!playing) return;
    var t = Math.min(.05, (now - last) / 1000); last = now; left -= t; drop -= t;
    if (left <= 0) return stop();
    $('g-time').textContent = Math.ceil(left);
    if (drop <= 0) { add(); drop = .34 + left * .009; }
    aim = Math.max(40, Math.min(w - 40, aim + keys * 620 * t)); x += (aim - x) * Math.min(1, t * 18);
    items = items.filter(function (it) {
      var was = it.y; it.y += it.v * t; it.a += it.s * t;
      if (was < h - 62 && it.y >= h - 62 && Math.abs(it.x - x) < 52) { got(it); return false; }
      return it.y < h + 30;
    });
    bits = bits.filter(function (b) { b.x += b.vx * t; b.y += b.vy * t; if (!b.t) b.vy += 500 * t; b.life -= t * 1.3; return b.life > 0; });
    draw(); requestAnimationFrame(frame);
  }
  function stop() {
    playing = false; sec.classList.remove('playing'); items = []; bits = []; $('g-time').textContent = 0;
    var record = score > best; if (record) { best = score; try { localStorage.setItem('ny27', best); } catch (e) {} $('g-best').textContent = best; }
    over.textContent = over.dataset[record ? 'record' : 'end'].replace('{n}', score); start.textContent = start.dataset.again; draw(); start.focus({ preventScroll: true });
  }
  start.addEventListener('click', function () {
    score = 0; left = 30; drop = 0; items = []; bits = []; keys = 0; playing = true; sec.classList.add('playing');
    $('g-score').textContent = 0; size(); x = aim = w / 2; cv.focus({ preventScroll: true });
    cv.parentNode.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    last = performance.now(); requestAnimationFrame(frame);
  });
  function point(e) { if (playing) aim = e.clientX - cv.getBoundingClientRect().left; }
  cv.addEventListener('pointerdown', point); cv.addEventListener('pointermove', point);
  cv.addEventListener('keydown', function (e) { var k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { keys = k; e.preventDefault(); } });
  cv.addEventListener('keyup', function (e) { if (/^Arrow/.test(e.key)) keys = 0; });
  d.addEventListener('visibilitychange', function () { if (d.hidden && playing) stop(); });
  W.addEventListener('resize', size); size();

  // ---- three boxes, one wish each time
  var boxes = [].slice.call(d.querySelectorAll('.box')), wish = $('wish'), more = $('w-more'), list = wish.dataset.list.split('|'), prev = -1;
  boxes.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.parentNode.classList.contains('done')) return;
      var i = Math.floor(R() * (list.length - 1)); if (i >= prev && prev >= 0) i++; prev = i; // never the same wish twice in a row
      b.classList.add('open'); b.parentNode.classList.add('done'); wish.textContent = list[i]; wish.classList.add('in'); more.hidden = false;
    });
  });
  more.addEventListener('click', function () {
    boxes.forEach(function (b) { b.classList.remove('open'); }); boxes[0].parentNode.classList.remove('done');
    wish.textContent = ''; wish.classList.remove('in'); more.hidden = true; boxes[0].focus({ preventScroll: true });
  });

  // ---- snowflake cursor with a trail of sparks, for a mouse only
  if (calm || !W.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var cur = d.querySelector('.cursor'), dots = [], mx = -99, my = -99, moving = 0;
  for (var i = 0; i < 9; i++) { var s = d.createElement('i'); s.className = 'spark'; s.setAttribute('aria-hidden', 'true'); d.body.appendChild(s); dots.push({ el: s, x: -99, y: -99 }); }
  function trail() {
    var px = mx, py = my, far = 0;
    dots.forEach(function (p, i) {
      p.x += (px - p.x) * .42; p.y += (py - p.y) * .42; px = p.x; py = p.y;
      var gap = Math.abs(p.x - mx) + Math.abs(p.y - my); far = Math.max(far, gap);
      p.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) scale(' + (1 - i / 10) + ')'; p.el.style.opacity = gap > 2 ? 1 - i / 9 : 0;
    });
    moving = far > 1 ? requestAnimationFrame(trail) : 0;
  }
  d.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; d.documentElement.classList.add('flake-cursor');
    cur.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
    cur.classList.toggle('hot', !!e.target.closest('a,button,#tree'));
    if (!moving) moving = requestAnimationFrame(trail);
  });
  d.addEventListener('pointerleave', function () { d.documentElement.classList.remove('flake-cursor'); });
})();
