// Page behaviour: tile wall stage, header, menu, work plan, sample sites, portfolio, order form. The wall itself is wall.js. No dependencies.
(function () {
  var d = document, root = d.documentElement, W = window;
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || d).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || d).querySelectorAll(s)); };

  // Scroll work, once per frame: stage, header, work plan, portfolio.
  var lastY = W.scrollY, queued = false, plan = $('.plan__rows'), slides = $$('.iso,.cs__phs,.flow ol'), walk = $$('.walk li'), win = $('.walk__win'), stage = null;
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  function frame() {
    queued = false;
    var y = W.scrollY, vh = innerHeight;
    if (Math.abs(y - lastY) > 6) { root.classList.toggle('hd-hide', y > lastY && y > 300); lastY = y; }
    if (stage) stage();
    if (plan) { // the three days run while the plan crosses the screen
      var b = plan.getBoundingClientRect();
      if (b.top < vh && b.bottom > 0) plan.style.setProperty('--t', calm ? 3 : (clamp((vh * .9 - b.top) / (vh * .6)) * 3).toFixed(3));
    }
    if (!calm) slides.forEach(function (s) {
      var q = s.getBoundingClientRect(); if (q.bottom < 0 || q.top > vh) return;
      s.style.setProperty('--k', (s.tagName === 'OL' ? clamp((vh * .85 - q.top) / (vh * .5)) : clamp((vh - q.top) / (vh + q.height))).toFixed(4));
    });
    if (win) { // the browser window follows the paragraph being read
      var best = null, bd = 1e9; walk.forEach(function (li) { var q = li.getBoundingClientRect(), dd = Math.abs((q.top + q.bottom) / 2 - vh * (portraitQ.matches ? .78 : .5)); if (dd < bd) { bd = dd; best = li; } });
      walk.forEach(function (li) { li.classList.toggle('is-on', li === best); }); var im = $('img', win); win.style.setProperty('--y', Math.min(best.dataset.y, im.offsetHeight ? 1 - im.parentNode.offsetHeight / im.offsetHeight : 1));
    }
  }
  function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  var portraitQ = W.matchMedia('(max-width:760px),(max-aspect-ratio:1/1)');

  /** Shared by the home stage and the story cover: size, light that follows the pointer, landing of the tiles. */
  function wall(box, cv, states, opt, place, after) {
    var w = null; try { w = W.AxWall && W.AxWall(cv, states, opt); } catch (e) {}
    if (!w) { root.classList.add('no-gl'); return null; }
    w.lost = function () { root.classList.add('no-gl'); };
    var W0 = 0, H0 = 0, lx = .3, ly = -.1, t0 = 0, frames = 0, slow = false;
    function size() { var a = box.clientWidth, b = box.clientHeight; if (a === W0 && Math.abs(b - H0) < 90) return; /* phone toolbar */ W0 = a; H0 = b; w.size(a, b); place(w, a, b); w.ask(); }
    w.tick = function (now) {
      var more = false;
      if (w.intro < 1 || t0) { t0 = t0 || now; var s = (now - t0) / 1000;
        if (++frames === 8 && s > .4) { slow = true; opt.dpr = 1; W0 = 0; size(); } if (slow) s = 99; // weak phone: skip the landing, draw at 1x
        w.intro = Math.min(1, s / 1.5); w.wave = s > 1 && s < 3.4 ? (s - 1) / 2.4 * (W0 * 1.7) - W0 * .2 : -1; more = s < 3.4 || !!(after && after(s)); if (!more) { t0 = 0; w.wave = -1; } }
      var L = w.light; L[0] += (lx - L[0]) * .09; L[1] += (ly - L[1]) * .09; if (Math.abs(lx - L[0]) + Math.abs(ly - L[1]) > .004) more = true;
      return more;
    };
    if (!calm) { w.intro = 0; box.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; lx = e.clientX / innerWidth; ly = e.clientY / innerHeight; w.ask(); }); }
    W.addEventListener('resize', size); size();
    return w;
  }

  var scene = $('#show');
  if (scene && W.AxWall) (function () {
    var pics = JSON.parse($('#ax-wall').textContent), cv = $('canvas', scene), box = $('.stage', scene), caps = $$('.caps li', scene), days = $$('.days li', scene), n = caps.length;
    var states = pics.d.map(function () { return {}; }), DAY = [[0, 2], [2, 5], [5, 7]], now = -1;
    var w = wall(box, cv, states, { hold: .27, dpr: 2 }, function (w, a, b) {
      var tall = portraitQ.matches, list = tall ? pics.m : pics.d, asp = tall ? .96 : 1.3, c = w.cell, hw, hh, m, s;
      states.forEach(function (x, i) { x.src = list[i]; x.top = 1; });
      if (tall) { hw = Math.min(a / 2 - c * .75, b * .26); hh = hw / asp; s = w.snap(a / 2, 40 + hh + c * .9, hw, hh);
        var room = Math.min.apply(0, caps.slice(0, -1).map(function (x) { return x.offsetTop; })) - c * 1.45; // the picture stops above the tallest caption
        while (s[1] + s[3] > room && s[3] > c * 2) { s[1] -= c / 2; s[3] -= c / 2; } m = [-99, s[1] + s[3] + c * 1.75, a + 99, b + 999]; }
      else { hw = Math.min(a * .27, b * .46); hh = hw / asp; s = w.snap(a * .675, b * .5, hw, hh); m = [-999, -999, s[0] - s[2] - c * 1.7, b + 999]; }
      box.style.setProperty('--cw', tall ? 'auto' : m[2] - caps[0].offsetLeft + 'px');
      for (var i = 1; i < n; i++) { states[i].box = s; states[i].calm = m; }
      var y = $('.hx__go', box).getBoundingClientRect().bottom - box.getBoundingClientRect().top + c * 2, W1 = tall ? hw : Math.min(a * .25, b * .5);
      var f = w.snap(a / 2, y + W1 / asp, W1, W1 / asp); states[0].box = f; states[0].calm = [tall ? -99 : a * .2, -999, tall ? a + 99 : a * .8, f[1] - f[3] - c * 1.75];
      var e = $('.caps__end', box).offsetTop + $('.caps__end', box).offsetHeight, h2 = tall ? hh + c * .3 : Math.min((b - e - c * 3.6) / 2, a * .3 / asp), g = w.snap(a / 2, e + c * 2.1 + h2, h2 * asp, h2); states[n].box = g; states[n].calm = [tall ? -99 : a * .2, -999, tall ? a + 99 : a * .8, g[1] - g[3] - c * 1.75];
    });
    if (!w) return;
    stage = function () {
      var r = scene.getBoundingClientRect(); if (r.bottom < 0) return;
      var p = clamp(-r.top / (r.height - box.clientHeight)) * n, on = Math.round(p);
      w.p = calm ? on : p; root.classList.toggle('is-open', p > .3); root.classList.toggle('is-steps', p > .6 && p < n - .6);
      if (Math.abs(p - on) > .36) on = 0;
      if (on !== now) { now = on; caps.forEach(function (c, i) { c.classList.toggle('is-on', i === on - 1); }); }
      days.forEach(function (x, i) { x.style.setProperty('--k', clamp((p - .5 - DAY[i][0]) / (DAY[i][1] - DAY[i][0])).toFixed(3)); });
      w.ask();
    };
  })();

  var cover = $('.cs__top');
  if (cover && W.AxWall) (function () {
    var rgb = cover.dataset.bg.match(/\w\w/g).map(function (x) { return parseInt(x, 16) / 255; }), mul = function (k) { return rgb.map(function (v) { return Math.min(1, v * k + (k > 1 ? .05 : 0)); }); };
    var st = [{ src: cover.dataset.src, top: 1 }, { src: cover.dataset.src, top: 1 }];
    var w = wall(cover, $('canvas', cover), st, { hold: 0, dpr: 2, calm: rgb, base: mul(1.02), grout: mul(.62), g1: [.96, .97, .98], g2: mul(1.5) }, function (w, a, b) {
      var tall = portraitQ.matches, c = w.cell, hw, hh, s, t = $('.cs__h', cover), e = t.offsetTop + t.offsetHeight;
      if (tall) { hw = a / 2 - c * .75; hh = hw / 1.28; s = w.snap(a / 2, e + c * 1.9 + hh, hw, hh); st[0].calm = st[1].calm = [-99, -999, a + 99, s[1] - s[3] - c * 1.75]; }
      else { hw = Math.min(a * .28, b * .5); hh = hw / 1.28; s = w.snap(a * .67, b * .53, hw, hh); st[0].calm = st[1].calm = [-999, -999, s[0] - s[2] - c * 1.75, b + 999]; }
      cover.style.setProperty('--cw', tall ? 'auto' : s[0] - s[2] - c * 1.7 - t.offsetLeft + 'px'); st[1].box = s; if (calm) w.p = 1;
    }, function (s) { w.p = clamp((s - 1.1) / 2); return s < 3.2; });
    if (w && calm) { w.p = 1; w.ask(); }
  })();
  W.addEventListener('scroll', onScroll, { passive: true }); W.addEventListener('resize', onScroll); frame();

  // Emblems draw themselves once, when their row is on screen.
  var seen = $$('.who'); if (W.IntersectionObserver) { var io = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-seen'); io.unobserve(e.target); } }); }, { threshold: .4 }); seen.forEach(function (x) { io.observe(x); }); } else seen.forEach(function (x) { x.classList.add('is-seen'); });
  // The pointer lights the tiles of the price block.
  var price = $('.pr'); if (price) price.addEventListener('pointermove', function (e) { var r = price.getBoundingClientRect(); price.style.setProperty('--mx', e.clientX - r.left + 'px'); price.style.setProperty('--my', e.clientY - r.top + 'px'); });

  // Menu.
  var menu = $('#menu'), mb = $('.js-menu');
  function setMenu(open) {
    if (open) { menu.hidden = false; void menu.offsetWidth; }
    root.classList.toggle('menu-open', open); mb.setAttribute('aria-expanded', open);
    if (open) $('a', menu).focus({ preventScroll: true }); else setTimeout(function () { if (!root.classList.contains('menu-open')) menu.hidden = true; }, 350);
  }
  mb.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); mb.focus(); } });

  // Sample sites: tabs of one browser window; its button sends a pretend order to the phone next to it.
  var tabs = $$('.win__tabs button'), panes = $$('.pane'), log = $('.ph__log');
  function pick(i, focus) {
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; panes[k].hidden = k !== i; });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) { var s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) pick((i + s + tabs.length) % tabs.length, true); });
  });
  $$('.js-order').forEach(function (b) {
    b.addEventListener('click', function () {
      var pane = b.closest('.pane'), m = d.createElement('div'); m.className = 'ph__msg';
      [['b', log.dataset.new], ['span', $('.pane__top b', pane).textContent + ': ' + b.textContent], ['span', pane.dataset.msg], ['small', log.dataset.now]].forEach(function (x) { var el = d.createElement(x[0]); el.textContent = x[1]; m.appendChild(el); });
      var w = $('.ph__wait', log); if (w) w.remove();
      log.appendChild(m); while (log.children.length > 3) log.firstChild.remove();
    });
  });

  // Phone: "+998" is a fixed prefix, the field takes 9 digits as "90 123 45 67".
  function digits(v) {
    var x = v.replace(/\D/g, '');
    if (x.length > 9 && x.slice(0, 3) === '998') x = x.slice(3); // pasted with the country code
    return x.slice(0, 9);
  }
  var q = $('.js-quiz'); if (!q) return;
  var tel = $('input[name=phone]', q), msg = $('.lf__msg', q), errs = {};
  try { errs = JSON.parse($('#ax-i18n').textContent).err; } catch (e) {}
  tel.addEventListener('input', function () {
    var x = digits(tel.value);
    tel.value = [x.slice(0, 2), x.slice(2, 5), x.slice(5, 7), x.slice(7, 9)].filter(Boolean).join(' ');
    if (q.classList.contains('is-err') && x.length === 9) { q.classList.remove('is-err'); msg.textContent = ''; }
    tel.closest('.lf__f').classList.toggle('is-good', x.length === 9);
  });

  // One question per step, a single choice moves on by itself.
  var st = $$('.quiz__st', q), at = 0, next = $('.js-next-q', q), back = $('.js-back', q), send = $('.js-send', q);
  function show(n, focus) {
    st[at].classList.remove('is-on'); at = n; st[at].classList.add('is-on');
    q.style.setProperty('--p', (at + 1) / st.length); $('.js-qn', q).textContent = at + 1;
    back.hidden = at === 0; next.hidden = at === st.length - 1; send.hidden = !next.hidden;
    if (focus) $('input,textarea', st[at]).focus({ preventScroll: true });
  }
  next.addEventListener('click', function () {
    if ($('input:checked', st[at])) show(at + 1, true);
    else $('.opts', st[at]).animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300);
  });
  back.addEventListener('click', function () { show(at - 1, true); });
  // Only a click or tap moves on: arrow keys also change a radio and must not skip the question.
  q.addEventListener('click', function (e) { if (!e.detail || e.target.type !== 'radio') return; var from = at; setTimeout(function () { if (at === from) show(at + 1, true); }, 380); });
  show(0);

  function fail(code) { q.classList.remove('is-busy'); q.classList.add('is-err'); msg.textContent = errs[code] || errs.net || ''; }
  q.addEventListener('submit', function (e) {
    e.preventDefault();
    if (at < st.length - 1) { next.click(); return; }
    if (q.classList.contains('is-busy') || q.classList.contains('is-ok')) return;
    if (digits(tel.value).length !== 9) { fail('phone'); tel.focus(); return; }
    q.classList.remove('is-err'); q.classList.add('is-busy'); msg.textContent = '';
    fetch(q.action, { method: 'POST', body: new FormData(q), headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) return fail(j.error);
        q.classList.remove('is-busy'); q.classList.add('is-ok'); msg.textContent = msg.dataset.ok;
        q.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      })
      .catch(function () { fail('net'); });
  });
})();
