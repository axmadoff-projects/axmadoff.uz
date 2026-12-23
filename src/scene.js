// Home page 3D: a laptop, phone, server and shield that get "built" day by day as the visitor scrolls.
// Models are built from primitives (no model files). Build: npx esbuild src/scene.js --bundle --minify --format=iife --outfile=assets/scene.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, BoxGeometry,
  SphereGeometry, IcosahedronGeometry, TorusGeometry, TubeGeometry, ExtrudeGeometry, Shape, CatmullRomCurve3, Vector3, CanvasTexture,
  HemisphereLight, DirectionalLight, SRGBColorSpace, Sprite, SpriteMaterial,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

function start() {
  var stage = document.querySelector('.stage'), cv = stage && stage.querySelector('canvas'), data = document.getElementById('ax-scene');
  if (!cv || !data) return;
  var D = JSON.parse(data.textContent), renderer;
  try { renderer = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { document.documentElement.classList.add('no-gl'); return; }
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(pointer: fine)').matches;
  var scene = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 100), world = new Group();
  scene.add(world, new HemisphereLight(0xffffff, 0x9aa8e8, 2.1));
  var sun = new DirectionalLight(0xffffff, 1.6); sun.position.set(3, 5, 6); scene.add(sun);
  var rim = new DirectionalLight(0x00c9d6, 1.1); rim.position.set(-5, 1, -2); scene.add(rim);

  var mat = function (c, rough, metal) { return new MeshStandardMaterial({ color: c, roughness: rough == null ? 0.45 : rough, metalness: metal || 0 }); };
  var white = mat(0xf6f8ff, 0.35, 0.1), silver = mat(0xc9d2ea, 0.35, 0.35), navy = mat(0x13204a, 0.4, 0.2), violet = mat(0x7167f2), cyan = mat(0x00c9d6), green = mat(0x16b364);
  var box = function (w, h, d, r, m) { return new Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m); };

  /* ---------- screen textures, drawn on 2D canvases ---------- */
  function tex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    t.redraw = function () { var x = c.getContext('2d'); x.clearRect(0, 0, w, h); draw.apply(null, [x, w, h].concat([].slice.call(arguments))); t.needsUpdate = true; };
    return t;
  }
  function rr(x, a, b, w, h, r, fill) { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = fill; x.fill(); }
  function text(x, s, a, b, size, color, weight, max) {
    x.font = (weight || 700) + ' ' + size + 'px Manrope, system-ui, sans-serif'; x.fillStyle = color; x.textBaseline = 'top';
    var line = '', words = s.split(' ');
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (max && x.measureText(t).width > max && line) { x.fillText(line, a, b); b += size * 1.2; line = w; } else line = t; });
    x.fillText(line, a, b); return b + size * 1.2;
  }
  var niche = 0;
  var nav = function (x, w) { var d = D.demo[niche]; rr(x, 24, 20, w - 48, 76, 22, '#fff'); rr(x, 46, 40, 36, 36, 10, d[4]); text(x, d[1], 98, 44, 27, '#13204a', 800); [0, 1, 2].forEach(function (i) { rr(x, w - 330 + i * 78, 52, 56, 12, 6, '#d5deef'); }); rr(x, w - 92, 40, 44, 36, 10, d[4]); };
  var head = function (x) { var d = D.demo[niche]; var y = text(x, d[2], 56, 140, 58, '#13204a', 800, 720); rr(x, 56, y + 18, 240, 66, 33, d[4]); rr(x, 100, y + 46, 150, 12, 6, 'rgba(255,255,255,.9)'); rr(x, 318, y + 18, 180, 66, 33, '#e4eaf6'); };
  var cards = function (x) { var d = D.demo[niche]; d[3].forEach(function (c, i) { var a = 40 + i * 322; rr(x, a, 430, 298, 176, 24, '#fff'); rr(x, a + 26, 456, 64, 64, 18, d[4]); text(x, c, a + 26, 544, 28, '#13204a', 800, 250); }); };
  var siteTex = tex(1024, 640, function (x, w, h) { rr(x, 0, 0, w, h, 0, '#eef3fb'); nav(x, w); head(x); cards(x); });
  var wireTex = tex(1024, 640, function (x, w, h) {
    rr(x, 0, 0, w, h, 0, '#1a2a63'); x.strokeStyle = 'rgba(255,255,255,.08)'; for (var i = 0; i < w; i += 40) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } for (var j = 0; j < h; j += 40) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); }
    x.strokeStyle = '#7fe3ec'; x.lineWidth = 4; x.setLineDash([16, 12]);
    [[24, 20, 976, 76], [56, 140, 600, 70], [56, 230, 460, 70], [56, 332, 240, 66], [40, 430, 298, 176], [362, 430, 298, 176], [684, 430, 298, 176]].forEach(function (r) { x.strokeRect(r[0], r[1], r[2], r[3]); });
    x.setLineDash([]);
  });
  var headCard = function (x) { rr(x, 32, 118, 780, 290, 30, '#fff'); head(x); };
  var layerTex = [nav, headCard, cards].map(function (f) { return tex(1024, 640, function (x, w) { f(x, w); }); });
  var chatTex = tex(400, 820, function (x, w, h) {
    var d = D.demo[niche]; rr(x, 0, 0, w, h, 0, '#dfe9f7'); rr(x, 0, 0, w, 130, 0, '#fff'); x.beginPath(); x.arc(62, 78, 30, 0, 7); x.fillStyle = d[4]; x.fill(); text(x, d[1], 106, 52, 25, '#13204a', 800, 280); text(x, 'bot', 106, 90, 20, '#6e7fa3', 600);
    D.chat.forEach(function (m, i) { var mine = i % 2, y = 170 + i * 128, a = mine ? 70 : 24; rr(x, a, y, 306, 108, 26, mine ? '#5b63ee' : '#fff'); text(x, m, a + 22, y + 24, 25, mine ? '#fff' : '#13204a', 700, 262); });
  });
  var uzTex = tex(256, 128, function (x) { rr(x, 8, 24, 240, 80, 40, '#13204a'); text(x, '.uz', 92, 40, 46, '#fff', 800); x.beginPath(); x.arc(58, 64, 13, 0, 7); x.fillStyle = '#16b364'; x.fill(); });
  function paint() { siteTex.redraw(); chatTex.redraw(); layerTex.forEach(function (t) { t.redraw(); }); }

  /* ---------- models ---------- */
  var screenMat = function (map, extra) { return new MeshBasicMaterial(Object.assign({ map: map, toneMapped: false }, extra)); };
  // Laptop with hinged lid.
  var laptop = new Group(), base = box(3.5, 0.14, 2.35, 0.06, silver); laptop.add(base);
  var key = new BoxGeometry(0.19, 0.04, 0.19);
  for (var r = 0; r < 5; r++) for (var c = 0; c < 12; c++) { var k = new Mesh(key, white); k.position.set(-1.38 + c * 0.25, 0.08, -0.82 + r * 0.25); laptop.add(k); }
  var pad = box(1.1, 0.02, 0.6, 0.008, white); pad.position.set(0, 0.075, 0.78); laptop.add(pad);
  var lid = new Group(); lid.position.set(0, 0.07, -1.15); laptop.add(lid);
  var shell = box(3.5, 2.3, 0.1, 0.045, navy); shell.position.y = 1.15; lid.add(shell);
  var scr = new Mesh(new PlaneGeometry(3.3, 2.06), screenMat(siteTex)); scr.position.set(0, 1.16, 0.056); lid.add(scr);
  var wire = new Mesh(scr.geometry, screenMat(wireTex, { transparent: true })); wire.position.set(0, 1.16, 0.058); lid.add(wire);
  // The site's layers lift off the screen while it is being designed (day 2).
  var layers = layerTex.map(function (t, i) { var m = new Mesh(scr.geometry, screenMat(t, { transparent: true, depthWrite: false })); m.position.set(0, 1.16, 0.06); m.renderOrder = 2 + i; lid.add(m); return m; });
  // Phone with the Telegram bot.
  var phone = new Group(); phone.add(box(0.98, 2, 0.11, 0.05, navy));
  var face = new Mesh(new PlaneGeometry(0.89, 1.83), screenMat(chatTex)); face.position.z = 0.058; phone.add(face);
  var island = box(0.26, 0.07, 0.02, 0.008, navy); island.position.set(0, 0.86, 0.066); phone.add(island);
  // Server stack.
  var server = new Group(), leds = [];
  [0, 1, 2].forEach(function (i) {
    var u = box(1.3, 0.34, 0.9, 0.07, i === 1 ? white : silver); u.position.y = i * 0.4; server.add(u);
    for (var j = 0; j < 3; j++) { var led = new Mesh(new SphereGeometry(0.035, 10, 10), new MeshBasicMaterial({ color: j ? 0x00c9d6 : 0x16b364 })); led.position.set(-0.48 + j * 0.13, i * 0.4, 0.46); server.add(led); leds.push(led); }
    var slot = box(0.5, 0.05, 0.02, 0.008, navy); slot.position.set(0.28, i * 0.4, 0.455); server.add(slot);
  });
  // Domain globe.
  var globe = new Group();
  var ball = new Mesh(new IcosahedronGeometry(0.62, 2), new MeshBasicMaterial({ color: 0x7167f2, wireframe: true, transparent: true, opacity: 0.55 })); globe.add(ball);
  globe.add(new Mesh(new SphereGeometry(0.4, 24, 24), violet));
  var orbit = new Mesh(new TorusGeometry(0.86, 0.018, 8, 80), cyan); orbit.rotation.x = 1.25; globe.add(orbit);
  var tag = new Sprite(new SpriteMaterial({ map: uzTex, toneMapped: false })); tag.scale.set(1.15, 0.575, 1); tag.position.set(0.1, -0.75, 0.4); globe.add(tag);
  // Shield with a check: protection and a year of support.
  var shield = new Group(), sh = new Shape();
  sh.moveTo(0, 0.8); sh.lineTo(0.68, 0.54); sh.lineTo(0.68, -0.08); sh.quadraticCurveTo(0.6, -0.58, 0, -0.86); sh.quadraticCurveTo(-0.6, -0.58, -0.68, -0.08); sh.lineTo(-0.68, 0.54); sh.closePath();
  shield.add(new Mesh(new ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }), green));
  var tick = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(-0.3, 0.02, 0), new Vector3(-0.07, -0.22, 0), new Vector3(0.34, 0.24, 0)], false, 'catmullrom', 0.05), 30, 0.075, 10), white); tick.position.z = 0.27; shield.add(tick);
  // Small blocks drifting around: the parts of the package.
  var bits = new Group(), bitM = [violet, cyan, white, silver], bitG = new RoundedBoxGeometry(0.2, 0.2, 0.2, 2, 0.05);
  for (var i = 0; i < 16; i++) { var b = new Mesh(bitG, bitM[i % 4]), a = i * 2.39996; b.userData = { x: Math.cos(a) * (2.4 + (i % 5) * 0.28), y: Math.sin(a) * 1.7 + 0.2, z: -1.4 + (i % 4) * 0.7, s: 0.5 + (i % 3) * 0.3 }; bits.add(b); }
  world.add(laptop, phone, server, globe, shield, bits);

  /* ---------- keyframes: hero, day 1, day 2, day 3, one year ---------- */
  // [x, y, z, rotY, scale]
  var KEY = [
    [laptop, [[-0.25, -0.85, 0, -0.34, 1], [0.15, -0.8, 0.2, 0.28, 1.04], [-0.55, -0.95, -0.4, 0.5, 0.92], [0.05, -0.75, 0.3, -0.12, 1.02], [-0.35, -0.8, -0.2, -0.4, 0.88]]],
    [phone, [[1.75, -0.15, 1.1, -0.42, 0.92], [5, -6, 0, -1.6, 0.5], [1.5, 0, 1.6, -0.3, 1.1], [1.8, -0.2, 1.1, -0.5, 0.95], [1.55, -0.25, 0.9, -0.45, 0.85]]],
    [globe, [[-1.85, 1.3, -0.8, 0, 0.66], [-2.05, 1.7, 0.1, 0.6, 0.9], [-2.4, 1.7, -1.5, 1.2, 0.55], [-1.9, 1.35, -0.6, 1.8, 0.7], [-1.9, 1.25, -0.4, 2.4, 0.7]]],
    [server, [[4.5, -6, -1, 0, 0.3], [4.5, -6, -1, 0, 0.3], [3, -5.5, -1, 0, 0.5], [-2.15, -0.95, 0.5, 0.5, 0.85], [-2.05, -0.9, 0.5, 0.45, 0.85]]],
    [shield, [[2.4, 6, -1, -2, 0.2], [2.4, 6, -1, -2, 0.2], [2.4, 5.5, -1, -2, 0.3], [1.9, 1.35, 0.2, -0.3, 0.72], [0.9, 0.55, 1.7, 0, 1.05]]],
  ];
  // per step: [lid angle, blueprint opacity, layer lift, bits spread]
  var ST = [[-0.2, 0, 0, 1], [-0.1, 1, 0.12, 0.75], [-0.04, 0, 1, 1.15], [-0.22, 0, 0, 0.9], [-0.2, 0, 0, 1.3]];

  /* ---------- scroll -> step position ---------- */
  var anchors = [].slice.call(document.querySelectorAll('[data-step]')), mobile = false, goal = 0, pos = 0, mx = 0, my = 0, W = 0, H = 0, dirty = true, seen = true;
  function target() {
    var f = innerHeight * (mobile ? 0.72 : 0.5), c = anchors.map(function (el) { var r = el.getBoundingClientRect(); return r.top + r.height / 2; }), n = c.length;
    if (c[0] >= f) return 0;
    for (var i = 0; i < n - 1; i++) if (c[i + 1] >= f) {
      var u = (f - c[i]) / (c[i + 1] - c[i]); u = Math.max(0, Math.min(1, (u - 0.2) / 0.6)); // rest on each step, move between them
      return i + u * u * (3 - 2 * u);
    }
    return n - 1;
  }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function pose(p, t) {
    var i = Math.min(3, Math.floor(p)), u = p - i, bob = calm ? 0 : 1;
    KEY.forEach(function (k, n) {
      var o = k[0], a = k[1][i], b = k[1][i + 1];
      o.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(t * 0.9 + n * 1.7) * 0.045 * bob, lerp(a[2], b[2], u));
      o.rotation.y = lerp(a[3], b[3], u); o.scale.setScalar(lerp(a[4], b[4], u));
    });
    var s = ST[i].map(function (v, j) { return lerp(v, ST[i + 1][j], u); });
    lid.rotation.x = s[0];
    var blue = Math.max(s[1], Math.min(1, s[2] * 1.6)); // lifted layers float over the blueprint
    wire.material.opacity = blue; wire.visible = blue > 0.01; scr.visible = blue < 0.99;
    layers.forEach(function (m, j) { var lift = s[2] * (j + 1) * 0.42; m.visible = s[2] > 0.02; m.position.z = 0.06 + lift; m.position.x = -lift * 0.12; m.material.opacity = Math.min(1, s[2] * 3); });
    globe.children[0].rotation.y = t * 0.25 * bob; orbit.rotation.z = t * 0.4 * bob;
    bits.children.forEach(function (bk, j) { var d = bk.userData; bk.position.set(d.x * s[3], d.y * s[3] + Math.sin(t * 0.7 + j) * 0.09 * bob, d.z); bk.rotation.set(t * 0.2 * bob + j, t * 0.3 * bob + j * 2 + p, 0); bk.scale.setScalar(d.s); });
    leds.forEach(function (l, j) { l.visible = calm || Math.sin(t * 3 + j * 2.1) > -0.6; });
  }

  function size() {
    var w = cv.clientWidth, h = cv.clientHeight;
    mobile = innerWidth <= 900;
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    var need = mobile ? 5.6 : 6 / 0.52, dist = Math.max(need / cam.aspect, mobile ? 4.1 : 6.2) / (2 * Math.tan(15 * Math.PI / 180));
    cam.position.set(0, dist * 0.16, dist); cam.lookAt(0, 0.1, 0);
    if (mobile) cam.clearViewOffset(); else cam.setViewOffset(w, h, -w * 0.23, 0, w, h); // model sits right of the text
    cam.updateProjectionMatrix(); dirty = true;
  }

  var raf = 0, last = 0;
  function frame(ms) {
    raf = 0; if (!seen || document.hidden) return;
    var dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms;
    var moving = Math.abs(goal - pos) > 0.001;
    pos = calm ? goal : pos + (goal - pos) * Math.min(1, dt * 7);
    world.rotation.y += (mx * 0.22 - world.rotation.y) * 0.06; world.rotation.x += (my * 0.1 - world.rotation.x) * 0.06;
    pose(pos, mobile ? pos * 2 : ms / 1000); renderer.render(scene, cam); dirty = false;
    // Phones draw only while scrolling (battery, iOS lag); desktops keep the idle float.
    if (moving || (!calm && !mobile)) loop();
  }
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }
  function scroll() { goal = target(); loop(); }
  addEventListener('scroll', scroll, { passive: true });
  addEventListener('resize', function () { size(); scroll(); });
  document.addEventListener('visibilitychange', loop);
  new IntersectionObserver(function (es) { seen = es[0].isIntersecting; if (seen) { dirty = true; loop(); } }).observe(stage.parentNode);
  if (fine && !calm) addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  document.addEventListener('ax:niche', function (e) { niche = e.detail; paint(); dirty = true; loop(); });

  paint(); wireTex.redraw(); uzTex.redraw();
  (document.fonts ? Promise.all([document.fonts.load('800 40px Manrope'), document.fonts.load('800 40px Manrope', 'Ж')]) : Promise.resolve()).then(function () { paint(); uzTex.redraw(); dirty = true; loop(); });
  size(); goal = pos = target(); pose(pos, 0); renderer.render(scene, cam); loop();
  document.documentElement.classList.add('gl-on');
}
// Start after the text is on screen, when the browser is idle.
function idle() { if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1500 }); else setTimeout(start, 200); }
if (document.readyState === 'complete') idle(); else addEventListener('load', idle);
