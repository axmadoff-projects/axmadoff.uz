// A real 3D tree on a 2D canvas (points in space, projected and depth-sorted), snow, fireworks and the countdown.
(function () {
  var d = document, W = window, calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = d.getElementById('sky'), g = cv.getContext('2d'), box = d.getElementById('tree'), cd = d.getElementById('cd');
  var TAU = Math.PI * 2, R = Math.random, COLORS = ['#ffd27a', '#ff5a6e', '#6fd3ff', '#8dffb0'];

  // ---- countdown to 1 January 2027, Tashkent time
  var END = Date.UTC(2026, 11, 31, 19), nums = [].slice.call(cd.querySelectorAll('b')), newYear = false;
  function count() {
    var s = Math.max(0, Math.floor((END - Date.now()) / 1000));
    if (!s) { newYear = true; cd.className = 'done'; cd.querySelector('p').textContent = cd.dataset.done; return; }
    [s / 86400, s / 3600 % 24, s / 60 % 60, s % 60].forEach(function (v, i) { v = Math.floor(v); nums[i].textContent = v < 10 ? '0' + v : v; });
    setTimeout(count, 1000 - Date.now() % 1000);
  }
  count();

  // ---- sprites, drawn once
  function sprite(size, paint) { var c = d.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size / 2); return c; }
  function glow(color) { return sprite(64, function (x, r) { var f = x.createRadialGradient(r, r, 0, r, r, r); f.addColorStop(0, '#fff'); f.addColorStop(.18, color); f.addColorStop(.45, color + '55'); f.addColorStop(1, color + '00'); x.fillStyle = f; x.fillRect(0, 0, 64, 64); }); }
  function ball(light, dark) { return sprite(64, function (x, r) { var f = x.createRadialGradient(r * .65, r * .65, 2, r, r, r); f.addColorStop(0, '#fff'); f.addColorStop(.2, light); f.addColorStop(1, dark); x.fillStyle = f; x.beginPath(); x.arc(r, r + 2, r - 4, 0, TAU); x.fill(); x.fillStyle = '#e9c26b'; x.fillRect(r - 5, 0, 10, 8); }); }
  function needle(color) { return sprite(48, function (x, r) { x.strokeStyle = color; x.lineCap = 'round'; x.lineWidth = 3.4; for (var i = 0; i < 9; i++) { var a = .35 + i / 8 * 2.45; x.beginPath(); x.moveTo(r, r - 8); x.lineTo(r + Math.cos(a) * 21, r - 8 + Math.sin(a) * 25); x.stroke(); } }); }
  var greens = ['#0d4a38', '#13684a', '#1d8a5c', '#35ad72'].map(needle), lamps = COLORS.map(glow);
  var balls = [ball('#ff6b7d', '#8a0f28'), ball('#ffdc8c', '#9a5c0e'), ball('#9fdcff', '#14508f'), ball('#eef4ff', '#7a86ad')];
  var flake = glow('#dbe7ff');
  var star = sprite(128, function (x, r) { var f = x.createRadialGradient(r, r, 0, r, r, r); f.addColorStop(0, '#ffe9a8'); f.addColorStop(1, '#ffd27a00'); x.fillStyle = f; x.fillRect(0, 0, 128, 128); x.beginPath(); for (var i = 0; i < 10; i++) { var a = -1.5708 + i * TAU / 10, q = i % 2 ? 15 : 36; x[i ? 'lineTo' : 'moveTo'](r + Math.cos(a) * q, r + Math.sin(a) * q); } x.closePath(); x.fillStyle = '#ffd76a'; x.fill(); x.strokeStyle = '#fff6d8'; x.lineWidth = 2; x.stroke(); });

  // ---- the tree: height 1 (y from 0 at the foot to 1 at the top), layered branches
  var items = [], small = Math.min(W.innerWidth, W.innerHeight) < 600;
  function rad(t) { return .36 * (1 - t) * (.68 + .32 * (1 - (t * 7) % 1)) + .012; }
  function add(t, a, k, img, size, lamp) { var q = rad(t) * k; items.push({ x: Math.cos(a) * q, y: .08 + t * .9, z: Math.sin(a) * q, img: img, s: size, lamp: lamp, ph: R() * TAU }); }
  var i, t, n = small ? 520 : 1300;
  for (i = 0; i < n; i++) { t = 1 - Math.sqrt(R()); var k = .45 + R() * .55; add(t, R() * TAU, k, greens[Math.min(3, Math.floor((k - .45) * 5 + R() * 1.6))], (small ? .074 : .062) * (1 - t * .45)); }
  for (i = 0; i < 130; i++) { t = i / 130 * .95; add(t, i * .46, 1.04, lamps[i % 4], .05, true); } // garland in a spiral
  for (i = 0; i < 34; i++) { t = .03 + (1 - Math.sqrt(R())) * .86; add(t, i * 2.4, 1, balls[i % 4], .046 - t * .016); }
  items.push({ x: 0, y: 1.015, z: 0, img: star, s: .2, lamp: true, ph: 0, top: true });
  // gifts under the tree: boxes that turn with it
  [[.3, .4, .11, '#e0324a', '#ffd27a'], [1.9, .36, .09, '#2b6fd6', '#eef4ff'], [3.3, .42, .13, '#ffd27a', '#b3122c'], [4.9, .37, .085, '#2fbf7a', '#eef4ff']].forEach(function (b) {
    items.push({ x: Math.cos(b[0]) * b[1], y: b[2] / 2, z: Math.sin(b[0]) * b[1], box: b[2] / 2, c: b[3], rib: b[4] });
  });

  // ---- size, camera, drawing
  var w, h, dpr, cx, base, H, spin = .5, speed = .0045, drag = null, snow = [], sparks = [], F = 2.6, cos = 1, sin = 0;
  function size() {
    dpr = Math.min(W.devicePixelRatio || 1, small ? 1.35 : 2); w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    if (!snow.length) for (var i = 0; i < (small ? 60 : 190); i++) snow.push({ x: R(), y: R(), z: .3 + R() * .7, ph: R() * TAU });
    place(); if (calm) draw(0);
  }
  function place() { var q = box.getBoundingClientRect(), o = cv.getBoundingClientRect(); cx = q.left - o.left + q.width / 2; H = Math.min(q.height * .8, q.width / .9); base = q.top - o.top + q.height / 2 + H * .46; }
  function project(x, y, z) { var X = x * cos - z * sin, Z = x * sin + z * cos, s = F / (F - Z); return [cx + X * H * s, base - y * H * s + Z * H * .16, s, Z]; }
  function face(p, color, shade) { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 1; i < 4; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); g.fillStyle = color; g.fill(); if (shade > 0) { g.fillStyle = 'rgba(3,8,30,' + shade + ')'; g.fill(); } }
  function mid(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function ribbon(p) { face([mid(p[0], p[1], .4), mid(p[0], p[1], .6), mid(p[3], p[2], .6), mid(p[3], p[2], .4)], g._rib, 0); }
  function gift(it) {
    var r = it.box, v = [];
    for (var i = 0; i < 8; i++) v.push(project(it.x + (i & 1 ? r : -r), it.y + (i & 2 ? r : -r), it.z + (i & 4 ? r : -r)));
    g._rib = it.rib;
    // four sides (seen only when turned to us), then the lid
    [[[2, 3, 1, 0], 0, -1], [[7, 6, 4, 5], 0, 1], [[6, 2, 0, 4], -1, 0], [[3, 7, 5, 1], 1, 0]].forEach(function (f) {
      var nz = f[1] * sin + f[2] * cos; if (nz <= 0) return;
      var p = f[0].map(function (k) { return v[k]; }); face(p, it.c, .5 - nz * .32); ribbon(p);
    });
    var top = [v[6], v[7], v[3], v[2]]; face(top, it.c, 0); ribbon(top);
  }
  function draw(now) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    cos = Math.cos(spin); sin = Math.sin(spin);
    var i, it, p;
    // far snow behind the tree, near snow in front
    flakes(now, false);
    var f = g.createRadialGradient(cx, base, 0, cx, base, H * .6); f.addColorStop(0, '#cfe0ff66'); f.addColorStop(1, '#cfe0ff00');
    g.save(); g.translate(cx, base); g.scale(1, .22); g.translate(-cx, -base); g.fillStyle = f; g.fillRect(cx - H * .6, base - H * .6, H * 1.2, H * 1.2); g.restore();
    g.fillStyle = '#4a2c1c'; g.fillRect(cx - H * .025, base - H * .12, H * .05, H * .12);
    for (i = 0; i < items.length; i++) { it = items[i]; it.zz = it.x * sin + it.z * cos; }
    items.sort(function (a, b) { return a.zz - b.zz; });
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.box) { gift(it); continue; }
      p = project(it.x, it.y, it.z); var s = it.s * H * p[2];
      if (it.lamp) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = calm || it.top ? 1 : .62 + .38 * Math.sin(now / 380 + it.ph); if (it.top) s *= 1 + (calm ? 0 : .08 * Math.sin(now / 300)); }
      g.drawImage(it.img, p[0] - s / 2, p[1] - s / 2, s, s);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    }
    flakes(now, true);
    fireworks();
  }
  function flakes(now, near) {
    for (var i = 0; i < snow.length; i++) {
      var s = snow[i]; if ((s.z > .75) !== near) continue;
      var r = s.z * s.z * (near ? 9 : 7);
      g.globalAlpha = s.z * .85; g.drawImage(flake, s.x * w + Math.sin(now / 1400 + s.ph) * 18 * s.z - r, s.y * h - r, r * 2, r * 2);
      if (!calm) { s.y += s.z * s.z * .0022; if (s.y > 1.02) { s.y = -.02; s.x = R(); } }
    }
    g.globalAlpha = 1;
  }

  // ---- fireworks
  function burst(x, y) {
    var c = COLORS[Math.floor(R() * 4)], n = small ? 55 : 90, v = Math.min(w, h) * .011;
    for (var i = 0; i < n; i++) { var a = i / n * TAU + R() * .2, q = v * (.35 + R() * .65); sparks.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, life: 1, c: i % 7 ? c : '#fff' }); }
  }
  function show(times) { for (var i = 0; i < times; i++) setTimeout(function () { if (sparks.length < 700) burst(w * (.12 + R() * .76), h * (.1 + R() * .32)); }, i * 260); }
  function fireworks() {
    if (!sparks.length) return;
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineWidth = 2.2;
    sparks = sparks.filter(function (s) {
      s.x += s.vx; s.y += s.vy; s.vx *= .965; s.vy = s.vy * .965 + .07; s.life -= .014;
      if (s.life <= 0) return false;
      g.globalAlpha = s.life; g.strokeStyle = s.c; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - s.vx * 3, s.y - s.vy * 3); g.stroke();
      return true;
    });
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  // ---- hands: drag spins the tree, a tap on it launches a firework
  box.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, moved: 0 }; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); spin -= dx * .008; speed = -dx * .006; if (calm) draw(0); });
  box.addEventListener('pointerup', function (e) { if (drag && drag.moved < 6 && !calm) { var o = cv.getBoundingClientRect(); burst(e.clientX - o.left, e.clientY - o.top); } drag = null; });
  box.addEventListener('pointercancel', function () { drag = null; });
  var btn = d.getElementById('fire');
  if (calm) btn.hidden = true; else btn.addEventListener('click', function () { show(6); });

  W.addEventListener('resize', size); size();
  // the tree's place is measured when the layout changes, not on every frame
  function moved() { place(); if (calm) draw(0); }
  if (d.fonts) d.fonts.ready.then(moved);
  var ro = new ResizeObserver(moved); ro.observe(box); ro.observe(cv.parentNode.querySelector('.say'));
  var seen = true; new IntersectionObserver(function (x) { seen = x[0].isIntersecting; }).observe(cv); // nothing is drawn while the tree is scrolled away
  if (calm) return;
  var last = 0, next = 0;
  requestAnimationFrame(function frame(now) {
    var k = Math.min(3, (now - (last || now)) / 16.7); last = now; // same pace on 60 and 120 Hz screens
    if (!drag) { speed += (.0045 - speed) * .03; spin += speed * k; }
    if (seen && now > next) { if (next) show(newYear ? 3 : 1); next = now + (newYear ? 1500 : 5200); }
    if (seen) draw(now); requestAnimationFrame(frame);
  });
})();
