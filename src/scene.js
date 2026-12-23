// The AI crew: seven toy-like agents who build a site as the visitor scrolls. Built to assets/scene.js:
// esbuild src/scene.js --bundle --minify --format=iife --legal-comments=none --outfile=assets/scene.js (three@0.170)
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BoxGeometry, PlaneGeometry, ExtrudeGeometry, SphereGeometry, CylinderGeometry, CapsuleGeometry, TorusGeometry, TubeGeometry, LatheGeometry,
  Shape, Vector2, Vector3, CatmullRomCurve3, QuadraticBezierCurve3, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, DirectionalLight, PMREMGenerator,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const root = document.documentElement, show = document.getElementById('show');
const portraitQ = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches;
const shot = /[?&]poster/.test(location.search);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
const back = t => { const c = 1.5, u = clamp(t) - 1; return 1 + (c + 1) * u * u * u + c * u * u; }; // overshoot, then settle

if (show) {
  let gl;
  try { gl = new WebGLRenderer({ canvas: show.querySelector('canvas'), alpha: true, antialias: true, preserveDrawingBuffer: shot }); } catch (e) { root.classList.add('no-gl'); }
  if (gl) {
    const go = () => document.fonts.load('40px Dela', 'Aя').catch(() => {}).then(() => build(gl, JSON.parse(document.getElementById('ax-scene').textContent)));
    'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 200);
  }
}

/* ---------- toy kit ---------- */
const mats = {};
const M = (color, rough = .38) => mats[color + rough] || (mats[color + rough] = new MeshStandardMaterial({ color, roughness: rough }));
const INK = '#141414';
function put(to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new Mesh(geo, typeof mat === 'string' ? M(mat) : mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); to.add(m); return m; }
function rr(w, h, r) { const s = new Shape(), x = w / 2 - r, y = h / 2 - r, q = Math.PI / 2; s.absarc(x, -y, r, -q, 0); s.absarc(x, y, r, 0, q); s.absarc(-x, y, r, q, 2 * q); s.absarc(-x, -y, r, 2 * q, 3 * q); return s; }
function puffy(w, h, r, d, b) { const g = new ExtrudeGeometry(rr(w - 2 * b, h - 2 * b, Math.max(.012, r - b)), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 10 }); g.translate(0, 0, -(d - 2 * b) / 2); return toCreasedNormals(g, .7); }
const block = (w, h, d, r, b = .09) => puffy(w, h, r, d, b);
const tube = (pts, r) => new TubeGeometry(new CatmullRomCurve3(pts.map(p => new Vector3(...p))), 40, r, 10);

const smile = (x, y, dip, z, r) => new TubeGeometry(new QuadraticBezierCurve3(new Vector3(-x, y, z), new Vector3(0, 2 * dip - y, z + .03), new Vector3(x, y, z)), 24, r, 10);

/* Every agent: a body made from the tool of the trade, plus the same eyes, arms and legs. */
function agent(color, { h, w, eyeY, eyeZ, eyeX = .19, eye = .15, legs = .2, armY = 0 }) {
  const g = new Group(), body = new Group(); g.add(body); body.position.y = .34;
  for (const s of [-1, 1]) { put(g, new CapsuleGeometry(.075, .24, 4, 10), INK, s * legs, .22, 0); put(g, new SphereGeometry(.15, 18, 12), INK, s * legs, .08, .07).scale.set(1, .62, 1.35); }
  const arms = [-1, 1].map(s => { const a = new Group(); a.position.set(s * (w / 2 - .02), h * .5 + armY, 0); put(a, new CapsuleGeometry(.07, .34, 4, 10), color, s * .1, -.2, 0, 0, 0, s * .42); put(a, new SphereGeometry(.115, 16, 12), color, s * .2, -.42, 0); body.add(a); return a; });
  const eyes = [-1, 1].map(s => { const e = new Group(); e.position.set(s * eyeX, eyeY, eyeZ); const wht = put(e, new SphereGeometry(eye, 24, 16), M('#ffffff', .15)); wht.scale.z = .5; const pu = put(e, new SphereGeometry(eye * .54, 18, 12), M(INK, .1), 0, 0, eye * .34); pu.scale.z = .5; put(pu, new SphereGeometry(eye * .16, 8, 6), new MeshBasicMaterial({ color: '#fff' }), eye * .18, eye * .2, eye * .5); body.add(e); return { e, pu, r: eye }; });
  return { g, body, arms, eyes, hop: 0, blink: 2 + Math.random() * 4 };
}
function crew() {
  const out = [];
  { // Brifbek: a clipboard with big ears and a pencil
    const a = agent('#ffc400', { h: 1.35, w: 1, eyeY: .98, eyeZ: .2 }), b = a.body;
    put(b, block(1, 1.4, .4, .14), '#ffc400', 0, .7); put(b, block(.44, .2, .2, .07, .05), INK, 0, 1.4, .1); put(b, new TorusGeometry(.09, .035, 8, 18), INK, 0, 1.54, .1);
    for (const s of [-1, 1]) put(b, new SphereGeometry(.18, 18, 12), '#ffc400', s * .56, 1.02, 0).scale.set(.7, 1, .5);
    [.62, .46, .3].forEach((y, i) => put(b, new CapsuleGeometry(.022, [.56, .56, .32][i], 3, 6), INK, i === 2 ? -.12 : 0, y, .2, 0, 0, Math.PI / 2));
    const pen = new Group(); put(pen, new CylinderGeometry(.05, .05, .5, 6), '#ff4d6d'); put(pen, new CylinderGeometry(.05, 0, .13, 6), '#ffe2b0', 0, -.31); pen.position.set(.24, -.34, .16); pen.rotation.z = .5; a.arms[1].add(pen); out.push(a);
  }
  { // Dizaynbek: a drop of paint with a bezier-handle quiff
    const a = agent('#ff4f87', { h: 1.2, w: 1.02, eyeY: .66, eyeZ: .46, eye: .16 }), b = a.body;
    const pr = [[0, 0], [.3, .02], [.5, .2], [.55, .46], [.48, .76], [.32, 1.04], [.14, 1.3], [.0, 1.5]]; const c = new CatmullRomCurve3(pr.map(p => new Vector3(p[0], p[1], 0)));
    put(b, new LatheGeometry(c.getPoints(40).map(p => new Vector2(Math.max(0, p.x), p.y)), 40), '#ff4f87');
    put(b, smile(.52, 1.42, 1.5, .06, .025), INK); for (const x of [-.52, .52]) put(b, new SphereGeometry(.075, 14, 10), INK, x, 1.42, .06); put(b, new BoxGeometry(.15, .15, .15), '#ffffff', 0, 1.5, .02);
    put(b, smile(.12, .4, .35, .53, .022), INK); out.push(a);
  }
  { // Frontbek: a browser window
    const a = agent('#ff5a1f', { h: 1.15, w: 1.34, eyeY: .58, eyeZ: .22, eyeX: .25, eye: .18, legs: .3 }), b = a.body;
    put(b, block(1.36, 1.16, .42, .16), '#ff5a1f', 0, .58); put(b, block(1.16, .7, .1, .1, .04), '#ffe3d4', 0, .47, .19); ['#ffffff', '#ffd23e', INK].forEach((k, i) => put(b, new SphereGeometry(.055, 12, 10), k, -.48 + i * .17, .99, .2)); put(b, block(.56, .1, .06, .05, .02), '#ffffff', .27, .99, .2);
    put(b, smile(.1, .28, .23, .25, .022), INK); out.push(a);
  }
  { // Kodbek: a server block with a curly-brace moustache
    const a = agent('#2f55ff', { h: 1.5, w: 1.3, eyeY: 1.08, eyeZ: .36, eyeX: .22, eye: .16, legs: .3 }), b = a.body;
    put(b, block(1.3, .72, .72, .2, .12), '#2f55ff', 0, 1.1); put(b, block(1.3, .34, .72, .13, .08), '#2f55ff', 0, .55); put(b, block(1.3, .34, .72, .13, .08), '#2f55ff', 0, .18);
    for (const y of [.55, .18]) { put(b, new SphereGeometry(.05, 10, 8), '#7dffb0', .44, y, .35); put(b, new SphereGeometry(.05, 10, 8), '#ffd23e', .28, y, .35); put(b, new CapsuleGeometry(.025, .4, 3, 6), INK, -.24, y, .35, 0, 0, Math.PI / 2); }
    for (const s of [-1, 1]) { put(b, tube([[0, .97, .42], [s * .035, .91, .42], [s * .1, .875, .42], [s * .2, .868, .41], [s * .29, .86, .4], [s * .36, .825, .39], [s * .39, .76, .38]], .048), INK); put(b, new CapsuleGeometry(.036, .2, 3, 8), INK, s * .23, 1.3, .38, 0, 0, Math.PI / 2 - s * .16); } out.push(a);
  }
  { // Botbek: a speech bubble with a paper plane on top
    const a = agent('#22a7f0', { h: 1.1, w: 1.22, eyeY: .68, eyeZ: .27, eyeX: .22, eye: .17, legs: .22 }), b = a.body;
    put(b, puffy(1.24, 1.02, .44, .56, .18), '#22a7f0', 0, .62); put(b, new CylinderGeometry(0, .17, .4, 4), '#22a7f0', -.44, .16, 0, 0, .8, 2.5);
    const sh = new Shape(); sh.moveTo(0, .34); sh.lineTo(-.26, -.2); sh.lineTo(0, -.09); sh.lineTo(.26, -.2); const p = put(b, new ExtrudeGeometry(sh, { depth: .04, bevelEnabled: false }), M('#ffffff', .5), .12, 1.32, .02, -.7, 0, -.9); a.plane = p;
    put(b, smile(.13, .4, .33, .3, .024), INK); out.push(a);
  }
  { // Seobek: one eye is a magnifier
    const a = agent('#00b368', { h: 1.4, w: .86, eyeY: 1.0, eyeZ: .37, eyeX: .19, eye: .14 }), b = a.body;
    put(b, new CapsuleGeometry(.43, .6, 10, 32), '#00b368', 0, .72); const e = a.eyes[1]; e.e.scale.setScalar(1.55); e.e.position.set(.21, 1.02, .37);
    put(b, new TorusGeometry(.27, .05, 12, 32), INK, .21, 1.02, .47); put(b, new CylinderGeometry(.045, .055, .42, 10), INK, .5, .69, .44, 0, 0, .74);
    [[-.2, .1], [-.05, .18], [.1, .27]].forEach(([x, k]) => put(b, block(.1, k, .08, .02, .015), '#ffffff', x, .26 + k / 2, .42)); out.push(a);
  }
  { // Testbek: a hard hat and a tick on the chest
    const a = agent('#a3154a', { h: 1.25, w: 1.0, eyeY: .86, eyeZ: .37, eye: .15 }), b = a.body;
    put(b, block(1.02, 1.24, .74, .3, .16), '#a3154a', 0, .62);
    const dome = put(b, new SphereGeometry(.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffffff', .25), 0, 1.12, 0); dome.scale.set(1.02, .86, .92); put(b, new CylinderGeometry(.62, .64, .06, 36), M('#ffffff', .25), 0, 1.12, .06); put(b, new TorusGeometry(.46, .05, 10, 30, Math.PI), M('#ffffff', .25), 0, 1.11, 0, 0, Math.PI / 2).scale.y = .94;
    put(b, tube([[-.17, .4, .38], [-.05, .27, .39], [-.045, .27, .39], [.2, .56, .38]], .042), '#7dffb0'); out.push(a);
  }
  return out;
}

/* ---------- the site they build ---------- */
const CW = 1200, CH = 840;
const PARTS = [ // x, y, w, h on the page canvas
  [0, 0, 1200, 96], [0, 96, 700, 424], [700, 96, 500, 424], [0, 520, 400, 320], [400, 520, 400, 320], [800, 520, 400, 320],
];
const F = (s, w = 700) => `${w} ${s}px Onest`;
function page([, name, head, btn, cards], done) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH; const x = c.getContext('2d');
  const bg = done ? '#ffdca8' : '#ffffff', a = done ? '#b3301a' : '#9aa3ad';
  x.fillStyle = '#fff'; x.fillRect(0, 0, CW, CH); x.fillStyle = bg; x.fillRect(0, 96, CW, 424);
  if (!done) { // Brifbek's plan: boxes and lines
    x.strokeStyle = '#141414'; x.lineWidth = 5; x.setLineDash([18, 12]); PARTS.forEach(([X, Y, W, H]) => x.strokeRect(X + 14, Y + 14, W - 28, H - 28)); x.setLineDash([]);
    x.fillStyle = '#c9d0d6'; x.fillRect(44, 36, 170, 26); [0, 1, 2].forEach(i => x.fillRect(760 + i * 136, 40, 104, 18));
    x.fillRect(56, 170, 560, 46); x.fillRect(56, 236, 470, 46); x.fillRect(56, 302, 300, 46); x.fillRect(56, 404, 270, 70);
    x.beginPath(); x.moveTo(740, 136); x.lineTo(1160, 480); x.moveTo(1160, 136); x.lineTo(740, 480); x.stroke();
    [0, 1, 2].forEach(i => { x.fillRect(48 + i * 400, 570, 300, 110); x.fillRect(48 + i * 400, 706, 210, 26); x.fillRect(48 + i * 400, 748, 130, 26); });
  } else {
    x.fillStyle = '#141414'; x.font = '38px Dela'; x.fillText(name, 44, 64); x.font = F(23, 600); cards.forEach((k, i) => { x.textAlign = 'right'; x.fillText(k[0], 1156 - (2 - i) * 176, 60, 160); }); x.textAlign = 'left';
    x.fillStyle = a; x.font = '52px Dela'; let l = '', y = 190; head.split(' ').forEach(w => { if (x.measureText(l + w).width > 610) { x.fillText(l, 52, y); l = ''; y += 60; } l += w + ' '; }); x.fillText(l, 52, y);
    x.beginPath(); x.roundRect(52, 404, 360, 78, 39); x.fill(); x.fillStyle = '#fff'; x.font = F(29); x.textAlign = 'center'; x.fillText(btn, 232, 453, 320); x.textAlign = 'left';
    x.fillStyle = '#f0862b'; x.beginPath(); x.ellipse(950, 316, 158, 96, 0, Math.PI, 0); x.fill(); x.fillStyle = a; x.beginPath(); x.ellipse(950, 312, 188, 150, 0, 0, Math.PI); x.fill(); x.fillRect(886, 452, 128, 18); [[890, 262], [950, 246], [1006, 270]].forEach(q => { x.beginPath(); x.arc(q[0], q[1], 15, 0, 7); x.fill(); });
    ['#ffd23e', '#ff9a76', '#a9dcc0'].forEach((k, i) => { x.fillStyle = k; x.beginPath(); x.roundRect(40 + i * 400, 560, 320, 130, 18); x.fill(); x.fillStyle = 'rgba(20,20,20,.85)'; x.beginPath(); x.arc(200 + i * 400, 625, 38, 0, 7); x.fill(); x.fillStyle = '#141414'; x.font = F(34); x.fillText(cards[i][0], 42 + i * 400, 746); x.font = F(28, 500); x.fillText(cards[i][1], 42 + i * 400, 788); });
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; }
const flat = map => new MeshBasicMaterial({ map });

const U = 3.5 / CW; // page pixels to world units
function buildSite(data) {
  const g = new Group(), plan = flat(page(data.site, false)), done = flat(page(data.site, true)), side = M('#ffffff', .6);
  const parts = PARTS.map(([x, y, w, h], i) => {
    const geo = new BoxGeometry(w * U - .035, h * U - .035, .1), uv = geo.attributes.uv; // front and back faces show this part of the page
    for (let f = 16; f < 24; f++) { const u = uv.getX(f), v = uv.getY(f); uv.setXY(f, (x + 6 + u * (w - 12)) / CW, 1 - (y + 6 + (1 - v) * (h - 12)) / CH); }
    const m = new Mesh(geo, [side, side, side, side, plan, done]); m.userData = { x: (x + w / 2 - CW / 2) * U, y: (CH / 2 - y - h / 2) * U, i }; g.add(m); return m;
  });
  // Browser frame, brought by Frontbek
  const W = CW * U, H = CH * U, frame = new Group(); put(frame, block(W + .24, H + .56, .16, .16, .05), '#141414', 0, .16, -.1);
  ['#ff4f4f', '#ffd23e', '#00b368'].forEach((k, i) => put(frame, new SphereGeometry(.055, 12, 8), k, -W / 2 + .1 + i * .18, H / 2 + .23, 0)); const url = put(frame, new PlaneGeometry(1.9, .22), flat(tex(760, 88, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill(); c.fillStyle = '#141414'; c.font = F(44, 600); c.fillText(data.site[1].toLowerCase() + '.uz', 34, 59); })), .1, H / 2 + .23, .03); url.material.transparent = true; g.add(frame);
  // Kodbek's admin panel, Botbek's phone, Seobek's search result, Testbek's tick
  const admin = new Group(); put(admin, block(1.7, 1.16, .12, .1, .04), '#2f55ff'); put(admin, new PlaneGeometry(1.54, 1), flat(tex(616, 400, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f55ff'; c.fillRect(0, 0, 96, h); c.fillStyle = '#141414'; data.site[4].forEach((k, i) => { const y = 72 + i * 116; c.font = F(34); c.fillText(k[0], 126, y + 12, 210); c.lineWidth = 4; c.strokeStyle = '#141414'; c.strokeRect(360, y - 34, 214, 66); c.font = F(32, 600); c.fillText(k[1], 382, y + 12); }); })), 0, 0, .065);
  const phone = new Group(); put(phone, block(.98, 1.86, .14, .17, .05), '#141414'); put(phone, new PlaneGeometry(.86, 1.7), flat(tex(430, 850, (c, w, h) => {
    c.fillStyle = '#cfeaff'; c.fillRect(0, 0, w, h); c.fillStyle = '#22a7f0'; c.fillRect(0, 0, w, 120); c.fillStyle = '#fff'; c.font = '34px Dela'; c.fillText(data.bot, 34, 74);
    [0, 1, 2].forEach(i => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(24, 156 + i * 224, w - 48, 196, 24); c.fill(); c.fillStyle = '#141414'; c.font = F(37, 800); c.fillText(data.chat[0], 50, 214 + i * 224, w - 100); c.font = F(28, 500); const [a, ...b] = data.chat[1].split(', '); c.fillText(a, 50, 264 + i * 224, w - 100); c.fillText(b.join(', '), 50, 306 + i * 224, w - 100); });
  })), 0, 0, .075);
  const find = new Group(); put(find, block(2.5, .5, .14, .24, .05), '#ffffff'); const ft = put(find, new PlaneGeometry(2.2, .38), flat(tex(880, 152, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#00b368'; c.lineWidth = 13; c.beginPath(); c.arc(56, 68, 34, 0, 7); c.moveTo(82, 94); c.lineTo(112, 124); c.stroke(); c.fillStyle = '#141414'; c.font = F(52, 700); c.fillText(data.site[1] + ', ' + data.site[4][0][0].toLowerCase(), 146, 94, w - 170); })), 0, 0, .075);
  const ok = new Group(); put(ok, new CylinderGeometry(.42, .42, .14, 40), '#00b368', 0, 0, 0, Math.PI / 2); put(ok, tube([[-.18, .0, .1], [-.05, -.14, .1], [-.045, -.14, .1], [.2, .16, .1]], .05), '#ffffff');
  g.add(admin, phone, find, ok); return { g, parts, plan, done, frame, admin, phone, find, ok };
}

function build(gl, data) {
  const scene = new Scene(), cam = new PerspectiveCamera(24, 1, .1, 60);
  gl.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.6 : 2));
  const pm = new PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55; pm.dispose();
  const sun = new DirectionalLight('#fff', 1.75); sun.position.set(-3, 5, 6); scene.add(sun);
  const team = crew(), N = team.length, site = buildSite(data); scene.add(site.g);
  const blobT = tex(128, 128, c => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  team.forEach(a => { scene.add(a.g); a.blob = put(scene, new PlaneGeometry(1.7, .8), new MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }), 0, 0, 0, -Math.PI / 2); });

  if (shot) window.axShot = i => { // transparent portraits for the crew section
    team.forEach((a, k) => { a.g.visible = a.blob.visible = k === i; }); site.g.visible = false; gl.setPixelRatio(1); gl.setSize(560, 640, false); cam.aspect = 560 / 640; cam.updateProjectionMatrix();
    const a = team[i]; a.g.position.set(0, 0, 0); a.g.rotation.set(0, -.22, 0); a.g.scale.setScalar(1); a.blob.position.set(0, .005, .1); a.arms[0].rotation.z = -.5; a.arms[1].rotation.z = 1.7; look(a, -.25, .1); a.eyes.forEach(e => { e.e.scale.y = e.e.scale.x; }); cam.position.set(0, 1.5, 6.1); cam.lookAt(0, .98, 0); gl.render(scene, cam); return gl.domElement.toDataURL('image/webp', .86);
  };

  const stage = show.querySelector('.stage'), caps = [...show.querySelectorAll('.caps li')], floods = [...show.querySelectorAll('.flood i')], tip = show.querySelector('.tip');
  let p = 0, w = 0, h = 0, tall = false, seen = true, tx = 0, ty = 0, mx = 0, my = 0, hot = -1, last = 0, raf = 0, slow = 0, frames = 0, t = 0;
  function look(a, x, y) { a.eyes.forEach(e => { e.pu.position.x = clamp(x, -1, 1) * e.r * .4; e.pu.position.y = clamp(y, -1, 1) * e.r * .36; }); }

  // Where each agent stands in the group photo.
  const spot = i => tall ? (i % 2 ? [(i - 3) * .72, 1.05, -1.5] : [(i - 3) * .62, 0, 0]) : [(i - 3) * 1.42, 0, Math.abs(i - 3) * -.16];
  const order = [0, 5, 2, 3, 4, 1, 6]; // seat of each agent, Kodbek in the middle
  function pose(dt) {
    t += dt;
    const start = 1 - seg(p, .05, .6), end = seg(p, N + .3, N + .95), wide = tall ? 0 : 1;
    const sx = lerp(wide * 1.98, 0, end), sy = lerp(tall ? 4.05 : 2.55, tall ? 4.35 : 2.9, end), ss = lerp(tall ? 1 : 1.02, tall ? .86 : .8, end);
    team.forEach((a, i) => {
      const [hx, hy, hz] = spot(order[i]), k = i + 1, inn = clamp((p - k + .54) / .44), out = clamp((p - k - .24) / .32);
      // group photo -> hop away -> own turn next to the site -> hop away -> group photo again
      let x, y, z, s = 1, vis = true, act = 0;
      if (p < .6 || (i > 0 && p < k - .62)) { const go = clamp((p - .06 - order[i] * .03) / .3); x = hx; z = hz; y = hy + Math.sin(go * 2.2) * 1.1 - go * go * 6; vis = go < 1; if (i === 0 && p >= .38) { vis = true; act = 1; } }
      if (p >= k - .62 && p < N + .3 || act) {
        if (inn > 0 && out < 1) { act = 1; vis = true; const e = back(inn), ox = tall ? -1.02 : -.2, oy = tall ? 1.95 : .1; x = lerp(ox - (tall ? 2.4 : 1.6), ox, e); y = oy + Math.sin(clamp(inn) * Math.PI) * 1.2 - (1 - ease(inn)) * 3.2 - out * out * 6 + Math.sin(out * 2) * .8; z = 1.1; s = tall ? 1.02 : 1.24; }
        else if (p >= k - .62) vis = false;
      }
      if (end > 0) { const e = back(clamp(end * 1.5 - order[i] * .07)); vis = e > 0; act = 0; x = hx * (tall ? 1 : .98); z = hz + .9; y = hy * .9 + (e - 1) * 4 + (tall ? 0 : -.05); s = tall ? .95 : .92; const j = Math.sin(clamp(end * 2.4 - 1.2 - order[i] * .06) * Math.PI); y += Math.max(0, j) * .45; }
      a.g.visible = vis; a.blob.visible = vis && (start > .9 || end > .9 || (act && inn >= 1 && out <= 0 && !tall)); if (!vis) return;
      if (a.hop > 0) a.hop = Math.max(0, a.hop - dt * 1.9); const hop = Math.sin((1 - a.hop) * Math.PI) * (a.hop > 0 ? 1 : 0), bob = calm ? 0 : Math.sin(t * 2.6 + i * 1.3);
      a.g.position.set(x, y + hop * .42, z); a.blob.position.set(x, y + .006, z + .02); a.blob.material.opacity = 1 - hop * .6; a.g.scale.setScalar(s);
      a.body.scale.set(1 - bob * .008, 1 + bob * .014 - (hop && a.hop > .9 ? .12 : 0), 1); // breathing
      a.g.rotation.y = act ? lerp(-1.2, .3, ease(inn)) + (tall ? .1 : .12) : mx * .16; a.g.rotation.z = bob * .012;
      const work = act && inn > .7 ? 1 : 0; // the acting agent works with the arm nearest to the site
      a.arms[1].rotation.z = work ? 1.55 + (calm ? 0 : Math.sin(t * 7) * .22) : hop * 2 + end * (1.9 + Math.sin(t * 8 + i) * .25) + .05 + bob * .04; a.arms[0].rotation.z = work ? -.15 : -hop * 2 - end * (1.9 + Math.sin(t * 8 + i + 1) * .25) - .05 - bob * .04;
      if (act) look(a, .8, .35); else look(a, (mx * 5 - x) * .42, -my * .9 - .05);
      a.blink -= dt; if (a.blink < 0) a.blink = 2.4 + Math.random() * 4.2; const lid = a.blink < .14 && !shot && !lazy ? .12 : 1; a.eyes.forEach(e => { e.e.scale.y = e.e.scale.x * lid; });
      if (a.plane) a.plane.position.y = 1.32 + bob * .03;
    });

    // The site: plan drops in, parts flip to colour, snap into the frame, then the tools arrive around it.
    const S = site; S.g.visible = p > .5; S.g.position.set(sx, sy, 0); S.g.scale.setScalar(ss); S.g.rotation.set(-my * .05, lerp(-.2, 0, end) + mx * .12, 0);
    const snap = seg(p, 2.62, 3.12);
    S.parts.forEach(m => { const { x, y, i } = m.userData, a = back(clamp((p - .62 - i * .06) / .34)), f = ease(clamp((p - 1.5 - i * .06) / .4)), loose = 1 - snap, wob = calm ? 0 : Math.sin(t * 1.4 + i * 2) * .03 * loose; const spread = 1 + .13 * loose;
      m.position.set(x * spread, y * spread + (a - 1) * -4.5 + wob, loose * (.12 + (i % 3) * .1)); m.rotation.set(loose * .03 * (i % 2 ? 1 : -1), f * Math.PI, loose * .025 * (i % 2 ? -1 : 1)); m.scale.set(f > .5 ? 1 : 1, 1, 1); m.visible = p > .62; m.material[4] = S.plan; });
    const fr = back(clamp((p - 2.6) / .45)); S.frame.visible = p > 2.6; S.frame.position.set(0, (1 - fr) * 3.4, -.12); S.frame.rotation.z = (1 - fr) * .3;
    const come = (o, k, x, y, z, ry, rz, from) => { const e = back(clamp((p - k + .4) / .46)); o.visible = p > k - .4; o.position.set(x + (1 - e) * from, y, z); o.rotation.set(0, ry + (1 - e) * 1.4, rz); };
    come(S.admin, 4, tall ? .92 : 1.28, tall ? -1.02 : -.72, .55, -.22, -.03, 4); come(S.phone, 5, tall ? 1.3 : 1.86, .62, .62, -.3, .06, 4); come(S.find, 6, tall ? 0 : -.35, 2.0, .3, .1, .025, -5);
    const tk = back(clamp((p - 6.64) / .3)); S.ok.visible = p > 6.64; S.ok.position.set(-1.72, 1.12, .5); S.ok.scale.setScalar(Math.max(.001, tk) * 1.25); S.ok.rotation.y = (1 - tk) * 3;

    // Camera: fit the crew at the start and at the end, fit site + agent in between.
    const asp = cam.aspect, tan = Math.tan(12 * Math.PI / 180); const hero = Math.max(tall ? 5 / asp : 10.6 / asp, tall ? 8.6 : 3.7 * asp), mid = tall ? Math.max(8.2, 4.2 / asp) : Math.max(5.5, 9.3 / asp), fin = tall ? Math.max(8.4, 5 / asp) : Math.max(4 * asp, 11.3 / asp);
    const hv = lerp(lerp(mid, hero, start), fin, end), dist = hv / 2 / tan; // visible height in world units
    const cy = lerp(lerp(tall ? hv * .5 - 1.55 + .9 : 2.35, hv * (tall ? .5 : .5) - (tall ? hv * .07 : hv * .075), start), tall ? hv * .44 : hv * .5 - .35, end), cx = 0;
    cam.position.set(cx + mx * .3, cy + lerp(.35, .75, start), dist); cam.lookAt(cx, cy, 0);
  }

  const v = new Vector3();
  function place(i) { const a = team[i]; v.set(a.g.position.x, a.g.position.y + 2.25, a.g.position.z).project(cam); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }
  function nearest(px, py) { let b = -1, d = 1e9; team.forEach((a, i) => { v.set(a.g.position.x, a.g.position.y + .95, a.g.position.z).project(cam); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h, q = Math.hypot((px - x), (py - y) * .7); if (q < d) { d = q; b = i; } }); return d < h * (tall ? .07 : .13) ? b : -1; }
  function greet(i) { if (i === hot) return; hot = i; if (i < 0) { tip.classList.remove('is-on'); return; } team[i].hop = 1; const [x, y] = place(i); tip.firstElementChild.textContent = data.names[i]; tip.lastElementChild.textContent = data.hello[i]; tip.style.left = clamp(x, 100, w - 100) + 'px'; tip.style.top = y + 'px'; tip.classList.add('is-on'); }

  function draw(now) {
    raf = 0; if (touch && !moved && now - last < 30) return ask(); /* phones idle at 30 fps, scroll at full rate */ moved = false; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (dt > .045) slow++; frames++;
    const e = 1 - Math.exp(-dt * 7); mx += (tx - mx) * e; my += (ty - my) * e;
    // shortcut: a device that keeps missing 22 fps stops idling and draws only on scroll or touch; raise detail tiers if that ever looks too still
    if (frames === 16 && slow > 10) { lazy = true; gl.setPixelRatio(1.2); w = 0; size(); }
    pose(dt); gl.render(scene, cam);
    if (seen && !document.hidden && !calm && !shot && (!lazy || team.some(a => a.hop > 0))) ask();
  }
  let lazy = false, moved = false; const ask = () => { if (!raf && w) raf = requestAnimationFrame(draw); };
  const reach = () => { floods.forEach((f, i) => { const k = seg(p, i + .42, i + .86); f.style.transform = `translate(-50%,-50%) scale(${k.toFixed(4)})`; }); };
  function scroll() {
    const r = show.getBoundingClientRect(); seen = r.bottom > 0 && r.top < innerHeight; if (!seen) return;
    p = shot ? 0 : clamp(-r.top / (r.height - h)) * (N + 1); reach();
    moved = true; root.classList.toggle('is-open', p > .25); if (p > .1) greet(-1);
    const on = p > N + .7 ? N : Math.min(N, Math.round(p)) - 1; caps.forEach((c, i) => c.classList.toggle('is-on', i === on && (i === N || Math.abs(p - i - 1) < .42)));
    ask();
  }
  function size() { if (stage.clientWidth === w && Math.abs(stage.clientHeight - h) < 90 && w) return; /* iOS toolbar */ w = stage.clientWidth; h = stage.clientHeight; tall = portraitQ.matches; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); scroll(); }
  gl.domElement.addEventListener('webglcontextlost', () => { root.classList.remove('gl-on'); root.classList.add('no-gl'); });
  addEventListener('resize', size); addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', ask);
  if (!touch && !calm) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (seen && p < .1) greet(nearest(e.clientX, e.clientY + Math.min(0, show.getBoundingClientRect().top) * -1)); ask(); }, { passive: true });
  stage.addEventListener('click', e => { if (p < .1 && !e.target.closest('a')) { const r = stage.getBoundingClientRect(), i = nearest(e.clientX - r.left, e.clientY - r.top); if (touch) { hot = -1; tx = (e.clientX / w * 2 - 1); ty = 0; } greet(i); ask(); } });
  size(); cancelAnimationFrame(raf); raf = 0; draw(performance.now()); root.classList.add('gl-on');
  if (!calm && !shot && p === 0) order.forEach((seat, i) => setTimeout(() => { team[i].hop = 1; ask(); }, 120 + seat * 90)); // one hello wave along the row
}
