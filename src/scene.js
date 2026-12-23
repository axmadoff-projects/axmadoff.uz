// The parcel: one WebGL box that opens as the visitor scrolls. Built to assets/scene.js:
// esbuild src/scene.js --bundle --minify --format=iife --legal-comments=none --outfile=assets/scene.js (three@0.170)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BoxGeometry, PlaneGeometry, ExtrudeGeometry, CylinderGeometry, TorusGeometry, BufferGeometry, BufferAttribute, Shape, Path,
  MeshLambertMaterial, MeshBasicMaterial, ShadowMaterial, CanvasTexture, SRGBColorSpace, HemisphereLight, DirectionalLight, PCFSoftShadowMap, InstancedMesh, Object3D, Color, DoubleSide,
} from 'three';

const root = document.documentElement, show = document.getElementById('show');
const small = matchMedia('(max-width:760px),(max-aspect-ratio:1/1)'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover:none)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
const GREEN = '#0c5c43', DEEP = '#07382a', TAPE = '#ffcf33', RED = '#d6322d';

if (show) start();

function start() {
  const canvas = show.querySelector('canvas');
  let gl;
  try { gl = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: /[?&]poster/.test(location.search) }); } catch (e) { root.classList.add('no-gl'); return; }
  const go = () => document.fonts.load('800 40px SofiaX', 'Aя').catch(() => {}).then(() => build(gl, JSON.parse(document.getElementById('ax-scene').textContent)));
  'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 200);
}

/* Canvas textures */
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
const X = (s, w = 800) => `${w} ${s}px SofiaX`, S = (s, w = 600) => `${w} ${s}px Sofia`;
function fit(c, text, x, y, max, size, w) { do c.font = X(size, w); while (c.measureText(text).width > max && (size -= 2) > 10); c.fillText(text, x, y); }

function kraft(c, w, h, base = '#d3a468') {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; // same fibres on every load
  for (let i = 0; i < w * h / 500; i++) {
    c.fillStyle = rnd() > .5 ? 'rgba(110,66,20,.13)' : 'rgba(255,235,200,.16)';
    c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 9, 1.4);
  }
  c.fillStyle = 'rgba(110,66,20,.05)'; for (let x = 0; x < w; x += 9) c.fillRect(x, 0, 4, h); // corrugation shows through
}
function mark(c, x, y, s, a = DEEP, b = RED) {
  c.save(); c.translate(x, y); c.scale(s / 24, s / 24); c.lineWidth = 3.4; c.strokeStyle = a;
  c.beginPath(); c.moveTo(4.6, 20.5); c.lineTo(12, 3.9); c.lineTo(19.4, 20.5); c.stroke();
  c.strokeStyle = b; c.beginPath(); c.moveTo(8.1, 14.6); c.lineTo(15.9, 14.6); c.stroke(); c.restore();
}
function front(data) {
  const [f, fv, t, tv, d, dv, p, pv, price] = data.box;
  return (c, w, h) => {
    kraft(c, w, h);
    const x = 250, y = 92, W = 860, H = 520; // the address label
    c.fillStyle = 'rgba(70,40,8,.28)'; c.fillRect(x + 5, y + 7, W, H);
    c.fillStyle = '#fff'; c.fillRect(x, y, W, H);
    c.fillStyle = TAPE; c.fillRect(x + 32, y + 30, 82, 82); mark(c, x + 41, y + 39, 64);
    c.fillStyle = DEEP; c.textBaseline = 'alphabetic';
    c.font = S(30, 500); c.fillText(f, x + 136, y + 56); c.font = X(62); c.fillText(fv, x + 134, y + 110);
    c.fillRect(x + 32, y + 134, W - 64, 6);
    c.font = S(34, 500); c.fillText(t, x + 32, y + 184); fit(c, tv, x + 30, y + 282, W - 60, 116, 800);
    c.fillRect(x + 32, y + 312, W - 64, 4);
    c.font = S(32, 500); c.fillText(d, x + 32, y + 360); c.fillText(p, x + 270, y + 360);
    c.font = X(70); c.fillText(dv, x + 30, y + 424); fit(c, pv, x + 268, y + 424, W - 300, 70, 800);
    let r = 11; for (let b = x + 34; b < x + 470;) { r = r * 73 % 101; const a = 3 + r % 4 * 3; c.fillRect(b, y + 446, a, 50); b += a + 4 + r % 3 * 3; }
    fit(c, price, x + 510, y + 494, W - 540, 60, 900);
    // printed on the board: this side up
    c.strokeStyle = c.fillStyle = 'rgba(70,40,8,.72)'; c.lineWidth = 9;
    for (const ax of [84, 156]) { c.beginPath(); c.moveTo(ax, 560); c.lineTo(ax, 450); c.moveTo(ax - 26, 480); c.lineTo(ax, 446); c.lineTo(ax + 26, 480); c.stroke(); }
    c.fillRect(56, 584, 130, 9);
  };
}
function side(c, w, h) { kraft(c, w, h, '#c4945a'); mark(c, w / 2 - 170, h / 2 - 170, 340, 'rgba(70,40,8,.72)', 'rgba(70,40,8,.72)'); }
function site([, name, head, btn, cards]) {
  return (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    c.fillStyle = DEEP; c.fillRect(0, 0, w, 74); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(150, 16, 470, 42, 8); c.fill();
    [RED, TAPE, '#7cc9a4'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(38 + i * 34, 37, 10, 0, 7); c.fill(); });
    c.fillStyle = DEEP; c.font = S(25); c.fillText(name.toLowerCase() + '.uz', 172, 46);
    c.fillStyle = '#ffd9a0'; c.fillRect(0, 74, w, 392);
    c.fillStyle = '#a52a14'; c.font = S(62, 900);
    let line = '', y = 172; head.split(' ').forEach(word => { if (c.measureText(line + word).width > 560) { c.fillText(line, 48, y); line = ''; y += 66; } line += word + ' '; }); c.fillText(line, 48, y);
    c.beginPath(); c.roundRect(48, 372, 330, 66, 33); c.fill(); c.fillStyle = '#fff'; c.font = S(27, 700); c.textAlign = 'center'; c.fillText(btn, 213, 414, 290);
    c.fillStyle = '#a52a14'; c.beginPath(); c.ellipse(820, 250, 150, 122, 0, 0, Math.PI); c.fill(); // a bowl of plov
    c.fillStyle = '#ee8a2c'; c.beginPath(); c.ellipse(820, 250, 126, 62, 0, Math.PI, 0); c.fill();
    c.fillStyle = '#a52a14'; [[770, 226], [822, 206], [866, 232]].forEach(q => { c.beginPath(); c.arc(q[0], q[1], 13, 0, 7); c.fill(); });
    c.textAlign = 'left'; cards.forEach((k, i) => { const x = 48 + i * 314; c.fillStyle = '#f3ece2'; c.fillRect(x, 500, 282, 124); c.fillStyle = DEEP; c.font = S(30, 700); c.fillText(k[0], x + 22, 552); c.font = S(27, 500); c.fillText(k[1], x + 22, 594); });
  };
}
function chat(data) {
  return (c, w, h) => {
    c.fillStyle = '#cfe3d6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, 128); c.fillStyle = TAPE; c.beginPath(); c.arc(74, 70, 38, 0, 7); c.fill(); mark(c, 48, 43, 52);
    c.fillStyle = DEEP; c.font = S(38, 800); c.fillText('Axmadoff bot', 130, 84);
    [0, 1, 2].forEach(i => {
      const y = 172 + i * 236; c.fillStyle = '#fff'; c.beginPath(); c.roundRect(28, y, w - 76, 206, 26); c.fill();
      c.fillStyle = GREEN; fit(c, data.chat[0], 58, y + 66, w - 130, 56, 900);
      c.fillStyle = DEEP; c.font = S(30, 500); const [a, ...b] = data.chat[1].split(', '); c.fillText(a, 58, y + 116, w - 130); c.fillText(b.join(', '), 58, y + 158, w - 130);
    });
  };
}
function panel(c, w, h) {
  c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = DEEP; c.fillRect(0, 0, 132, h);
  c.fillStyle = TAPE; c.fillRect(34, 32, 64, 64); mark(c, 41, 39, 50);
  for (let i = 0; i < 5; i++) { c.fillStyle = i === 1 ? TAPE : '#4c7365'; c.fillRect(38, 144 + i * 66, 56, 14); }
  c.fillStyle = '#dcebe2'; [0, 1, 2].forEach(i => { c.fillRect(172 + i * 266, 40, 236, 104); }); c.fillStyle = DEEP; [0, 1, 2].forEach(i => { c.fillRect(196 + i * 266, 64, 100, 12); c.fillRect(196 + i * 266, 94, [150, 116, 176][i], 26); });
  c.fillRect(172, 588, 770, 5);
}

/* Shapes */
function rounded(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
const slab = (w, h, d, r, color) => new Mesh(new ExtrudeGeometry(rounded(w, h, r), { depth: d, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 10 }), new MeshLambertMaterial({ color }));
const face = (w, h, map, z) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map })); m.position.z = z; return m; };

function build(gl, data) {
  const scene = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 60), world = new Group();
  gl.setPixelRatio(Math.min(devicePixelRatio, touch ? 1.75 : 2));
  scene.add(world, new HemisphereLight('#ffffff', '#cdbb9c', 1.9));
  const sun = new DirectionalLight('#ffffff', 2.4); sun.position.set(-3.5, 7, 5.5); scene.add(sun);
  const shadows = !touch; // shortcut: phones get only the flat contact shadow, enable if a real iPhone proves fast enough
  if (shadows) { gl.shadowMap.enabled = true; gl.shadowMap.type = PCFSoftShadowMap; sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); const s = sun.shadow.camera; s.left = s.bottom = -4.5; s.right = s.top = 5; sun.shadow.bias = -.002; sun.shadow.normalBias = .03; }

  // Box: four walls, floor, four hinged flaps.
  const W = 2.7, H = 1.4, D = 1.9, T = .05;
  const box = new Group(); world.add(box);
  const K = map => new MeshLambertMaterial({ map });
  const plain = K(tex(512, 256, (c, w, h) => kraft(c, w, h))), inner = new MeshLambertMaterial({ color: '#b98a50' }), edge = new MeshLambertMaterial({ color: '#a87a43' });
  const sideT = K(tex(720, 530, side));
  const add = (geo, mats, x, y, z, to = box) => { const m = new Mesh(geo, mats); m.position.set(x, y, z); m.castShadow = m.receiveShadow = shadows; to.add(m); return m; };
  const frontM = K(tex(1360, 705, front(data)));
  add(new BoxGeometry(W, H, T), [edge, edge, edge, edge, frontM, inner], 0, H / 2, D / 2 - T / 2);
  add(new BoxGeometry(W, H, T), [edge, edge, edge, edge, inner, plain], 0, H / 2, -D / 2 + T / 2);
  add(new BoxGeometry(T, H, D - 2 * T), [sideT, inner, edge, edge, edge, edge], W / 2 - T / 2, H / 2, 0);
  add(new BoxGeometry(T, H, D - 2 * T), [inner, sideT, edge, edge, edge, edge], -W / 2 + T / 2, H / 2, 0);
  add(new BoxGeometry(W, T, D), inner, 0, T / 2, 0);
  const flap = (w, l, ry, x, y, z, under = inner) => { // hinge at the wall's top edge; the flap lies inward along -z
    const pivot = new Group(), hinge = new Group(); pivot.position.set(x, y, z); pivot.rotation.y = ry; pivot.add(hinge); box.add(pivot);
    add(new BoxGeometry(w, T * .7, l), [edge, edge, plain, under, edge, edge], 0, 0, -l / 2, hinge); return hinge;
  };
  const logoM = K(tex(1024, 360, (c, w, h) => { kraft(c, w, h, '#c4945a'); c.fillStyle = 'rgba(70,40,8,.8)'; mark(c, 196, 92, 176, c.fillStyle, c.fillStyle); c.font = X(190); c.fillText('Axmadoff', 392, 248); })); // printed inside the front flap, seen once it is open
  const fF = flap(W, D / 2 - .004, 0, 0, H + .018, D / 2, logoM), fB = flap(W, D / 2 - .004, Math.PI, 0, H + .018, -D / 2);
  const fR = flap(D - .06, .95, Math.PI / 2, W / 2, H - .022, 0), fL = flap(D - .06, .95, -Math.PI / 2, -W / 2, H - .022, 0);
  // Tape over the seam: two halves, each on its own flap, plus the end that hangs over the side.
  const tapeT = new MeshLambertMaterial({ map: tex(1024, 96, (c, w, h) => { c.fillStyle = TAPE; c.fillRect(0, 0, w, h); c.fillStyle = DEEP; c.font = X(66); for (let x = 20; x < w; x += 340) { c.fillText('Axmadoff', x + 74, 70); mark(c, x, 20, 58); } }) });
  const half = (hinge, flip) => { const t = tapeT.clone(); t.map = tapeT.map.clone(); t.map.repeat.set(1, .5); t.map.offset.set(0, flip ? .5 : 0); const m = add(new PlaneGeometry(W, .16), t, 0, .022, -D / 2 + .08, hinge); m.rotation.set(-Math.PI / 2, 0, flip ? Math.PI : 0); };
  half(fF, false); half(fB, true);
  for (const s of [1, -1]) { const m = add(new PlaneGeometry(.32, .42), new MeshLambertMaterial({ color: TAPE }), s * (W / 2 + .004), H - .16, 0); m.rotation.y = s * Math.PI / 2; }
  // Paper filling
  const fill = new InstancedMesh(new BoxGeometry(.5, .012, .07), new MeshLambertMaterial(), 90), o = new Object3D(), cols = [TAPE, '#ffffff', '#f0b9a6', '#9fd3b8'].map(c => new Color(c));
  let rs = 5; const rnd = () => (rs = rs * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { o.position.set((rnd() - .5) * 2.2, .82 + rnd() * .34, (rnd() - .5) * 1.4); o.rotation.set(rnd() * 1.4 - .7, rnd() * 6, rnd() * 1.4 - .7); o.updateMatrix(); fill.setMatrixAt(i, o.matrix); fill.setColorAt(i, cols[i % 4]); }
  fill.receiveShadow = shadows; box.add(fill);

  // Ground: soft contact shadow, plus the real one on desktop.
  const blob = new Mesh(new PlaneGeometry(5.2, 4.2), new MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(256, 256, (c, w) => { const g = c.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, 'rgba(2,28,20,.62)'); g.addColorStop(.5, 'rgba(2,28,20,.3)'); g.addColorStop(1, 'rgba(2,28,20,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }) }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = -.01; world.add(blob);
  if (shadows) { const g = new Mesh(new PlaneGeometry(30, 30), new ShadowMaterial({ opacity: .26, color: '#021c14' })); g.rotation.x = -Math.PI / 2; g.position.y = -.02; g.receiveShadow = true; world.add(g); }

  // Contents, in the order they come out.
  const items = [];
  const item = (g, at, park) => { const w = new Group(); w.add(g); g.traverse(m => { if (m.isMesh) m.castShadow = shadows; }); world.add(w); items.push({ w, at, park }); return w; };
  const g1 = new Group(); g1.add(slab(2.5, 1.66, .07, .07, DEEP), face(2.42, 1.58, tex(1010, 660, site(data.site)), .09));
  item(g1, { s: 1.12 }, { x: 0, y: 2.55, z: -1.15, ry: 0, rx: -.06, s: 1.02 });
  const g2 = new Group(); g2.add(slab(1.06, 2.06, .1, .15, DEEP), face(.94, 1.9, tex(470, 950, chat(data)), .12));
  item(g2, { s: 1.12, ry: -.35 }, { x: -1.95, y: 1.75, z: .1, ry: .42, rz: .06, s: .8 });
  const plane = new Mesh(new BufferGeometry(), new MeshLambertMaterial({ color: '#fff', side: DoubleSide }));
  plane.geometry.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 1.2, -.85, .14, -.8, -.1, 0, -.8, 0, 0, 1.2, .1, 0, -.8, .85, .14, -.8, 0, 0, 1.2, -.1, 0, -.8, 0, -.42, -.8, 0, 0, 1.2, 0, -.42, -.8, .1, 0, -.8]), 3)); plane.geometry.computeVertexNormals();
  const g3 = new Group(); plane.rotation.set(.35, -1.1, .3); g3.add(plane);
  item(g3, { s: 1.45 }, { x: 1.75, y: 3.35, z: .2, ry: .3, rz: .1, s: .72 });
  const g4 = new Group(), bars = []; g4.add(slab(2.36, 1.56, .08, .07, DEEP), face(2.28, 1.48, tex(980, 636, panel), .1));
  [.34, .5, .42, .68, .6, .84].forEach((v, i) => { const m = new Mesh(new BoxGeometry(.17, 1, .17), new MeshLambertMaterial({ color: i === 5 ? RED : i % 2 ? GREEN : TAPE })); m.position.set(-.6 + i * .3, -.62, .19); g4.add(m); bars.push([m, v]); });
  item(g4, { s: 1.12, ry: -.4, rx: -.08 }, { x: 1.95, y: 1.75, z: .15, ry: -.42, rz: -.05, s: .74 });
  const tag = rounded(1.9, 1.02, .12); const hole = new Path(); hole.absarc(-.72, 0, .1, 0, Math.PI * 2, true); tag.holes.push(hole);
  const g5 = new Group(), tagM = new Mesh(new ExtrudeGeometry(tag, { depth: .07, bevelEnabled: false, curveSegments: 24 }), new MeshLambertMaterial({ color: TAPE }));
  const txt = face(1.3, .86, tex(520, 344, (c, w, h) => { c.fillStyle = DEEP; c.font = X(330, 900); c.fillText('.uz', 60, 262); }), .078); txt.position.x = .22; txt.material.transparent = true;
  const lock = new Group(), lb = slab(.52, .42, .16, .07, RED), sh = new Mesh(new TorusGeometry(.16, .045, 12, 28, Math.PI), new MeshLambertMaterial({ color: '#fff' })); sh.position.set(0, .22, .08);
  const kh = new Mesh(new CylinderGeometry(.055, .055, .05, 20), new MeshLambertMaterial({ color: '#fff' })); kh.rotation.x = Math.PI / 2; kh.position.set(0, 0, .18); lock.add(lb, sh, kh); lock.position.set(.86, -.5, .14); lock.rotation.z = -.14;
  g5.add(tagM, txt, lock); item(g5, { s: 1.28, rz: .1 }, { x: 0, y: 1.5, z: 1.35, rz: .05, s: .62 });

  let p = 0, raf = 0, hop = 0, mx = 0, my = 0, tx = 0, ty = 0, w = 0, h = 0, seen = true, portrait = false;
  const caps = [...show.querySelectorAll('.caps li')];
  const N = items.length;
  function pose() {
    // Lid: side flaps open just after the front and back ones.
    const a = seg(p, .12, .55), b = seg(p, .3, .7);
    fF.rotation.x = a * 3.9; fB.rotation.x = a * 3.75; fR.rotation.x = b * 3.8; fL.rotation.x = b * 3.8;
    const end = seg(p, N + .15, N + .85), open = seg(p, .1, .9), side = (portrait ? 0 : 1.75) * open * (1 - end);
    fill.position.y = -.3 * (1 - open);
    box.rotation.y = lerp(-.34, -.1, open) + mx * .22; box.position.y = Math.sin(hop * Math.PI) * .5;

    items.forEach(({ w: g, at, park }, i) => {
      const k = i + 1, out = seg(p, k - .62, k - .12), off = seg(p, k + .28, k + .8);
      g.visible = out > .01;
      const live = 1 - off, sway = (p - k) * .35 * live;
      g.position.set(lerp(0, park.x, off), lerp(.7, lerp(portrait ? 3 : 2.72, park.y, off), out), lerp(0, lerp(1, park.z, off), out));
      g.rotation.set(lerp(at.rx || 0, park.rx || 0, off) - my * .1 * live, lerp(at.ry || 0, park.ry || 0, off) + sway + mx * .3 * live + (1 - out) * -1.6, lerp(at.rz || 0, park.rz || 0, off) + (1 - out) * .5);
      g.scale.setScalar(lerp(.25, lerp(at.s, park.s, off), out) * (portrait && off < 1 ? lerp(.92, 1, off) : 1));
    });
    const grow = seg(p, 3.6, 4.2); bars.forEach(([m, v], i) => { const y = Math.max(.02, v * clamp(grow * 1.8 - i * .14)); m.scale.y = y; m.position.y = -.62 + y / 2; });
    // Camera: hero looks at a low box under the headline, then lifts to the contents, then steps back for the whole set.
    const fitW = portrait ? Math.max(1, .52 / cam.aspect) : Math.max(1, 1.5 / cam.aspect);
    const dist = lerp(lerp(portrait ? 16.6 : 11.6, portrait ? 14.6 : 13, open), portrait ? 23 : 12.6, end) * (portrait ? lerp(fitW, Math.max(.76, .52 / cam.aspect), end) : fitW);
    const look = lerp(lerp(portrait ? 1.7 : 1.86, portrait ? 1.05 : 1.95, open), portrait ? 1.1 : 1.85, end), hgt = lerp(lerp(5.2, 4.3, open), 3.7, end);
    cam.position.set(-side + mx * .25, look + hgt * dist / 14, dist * .92); cam.lookAt(-side, look, 0);
    blob.material.opacity = 1 - box.position.y * .7;
  }
  function draw() {
    raf = 0;
    if (!touch) { mx += (tx - mx) * .09; my += (ty - my) * .09; }
    pose(); gl.render(scene, cam);
    if (seen && (Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002)) ask();
  }
  const ask = () => { if (!raf && w) raf = requestAnimationFrame(draw); };
  function scroll() {
    const r = show.getBoundingClientRect(); seen = r.bottom > 0; if (!seen && root.classList.contains('gl-on')) return;
    p = clamp(-r.top / (r.height - h) * (N + .0001) , 0, N); // scene k is centred at p = k
    if (/[?&]poster/.test(location.search)) p = 0;
    // the last scene also shows the full set: stretch the tail
    p = p > N - .45 ? N - .45 + (p - N + .45) * 2.9 : p;
    root.classList.toggle('is-open', p > .22);
    const on = p > N + .05 ? N - 1 : Math.round(p) - 1; caps.forEach((c, i) => c.classList.toggle('is-on', i === on && Math.abs(p - i - 1) < (i === N - 1 ? .5 : .42)));
    ask();
  }
  function size() {
    const c = gl.domElement.parentNode; if (c.clientWidth === w && Math.abs(c.clientHeight - h) < 2) return; // ignore iOS toolbar jitter
    w = c.clientWidth; h = c.clientHeight; portrait = small.matches; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); scroll();
  }
  gl.domElement.addEventListener('webglcontextlost', () => { root.classList.remove('gl-on'); root.classList.add('no-gl'); });
  addEventListener('resize', size); addEventListener('scroll', scroll, { passive: true });
  if (!touch && !calm) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; if (seen) ask(); }, { passive: true });
  size(); cancelAnimationFrame(raf); raf = 0; draw(); root.classList.add('gl-on');
  // One hello: the parcel hops once when it is ready.
  if (!calm && p === 0) { const t0 = performance.now(); (function tick(t) { hop = clamp((t - t0) / 520); if (!raf) { pose(); gl.render(scene, cam); } if (hop < 1) requestAnimationFrame(tick); else { hop = 0; ask(); } })(t0); }
}
