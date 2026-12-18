// Page motion: preloader, menu, reveal, parallax, magnetic buttons, works slider, price count-up. No dependencies.
(function () {
  var d = document, root = d.documentElement, W = window;
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = W.matchMedia('(pointer: fine)').matches;

  // Preloader: lift the curtain on load, never later than 1.6 s.
  function loaded() { root.classList.add('is-loaded'); }
  if (d.readyState === 'complete') setTimeout(loaded, 150); else { W.addEventListener('load', function () { setTimeout(loaded, 250); }); setTimeout(loaded, 1600); }

  // Header state, floating button, reading progress.
  var bar = d.createElement('i'); bar.className = 'progress'; d.body.appendChild(bar);
  function onScroll() {
    root.classList.toggle('is-scrolled', W.scrollY > 40);
    bar.style.setProperty('--p', (W.scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4));
  }
  W.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Header hides while scrolling down, comes back on the way up.
  var lastY = W.scrollY;
  W.addEventListener('scroll', function () {
    var y = W.scrollY;
    if (Math.abs(y - lastY) > 6) { root.classList.toggle('hd-hide', y > lastY && y > 500); lastY = y; }
  }, { passive: true });

  // Active section: gradient ink slides under the matching header link.
  var nav = d.querySelector('.hd__nav'), ink = nav && nav.querySelector('.hd__ink');
  if (nav && 'IntersectionObserver' in W) {
    var links = {}; nav.querySelectorAll('[data-spy]').forEach(function (a) { links[a.dataset.spy] = a; });
    var mark = function (a) {
      nav.querySelectorAll('.is-on').forEach(function (x) { x.classList.remove('is-on'); });
      if (!a) { ink.style.setProperty('--o', 0); return; }
      a.classList.add('is-on');
      ink.style.setProperty('--x', a.offsetLeft + 12 + 'px'); ink.style.setProperty('--w', a.offsetWidth - 24 + 'px'); ink.style.setProperty('--o', 1);
    };
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(links[e.target.id]); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = d.getElementById(id); el && spy.observe(el); });
    var top = d.getElementById('top'); if (top) new IntersectionObserver(function (es) { if (es[0].isIntersecting) mark(null); }, { rootMargin: '-45% 0px -50% 0px' }).observe(top);
  }

  // Fullscreen menu.
  var menu = d.getElementById('menu'), btns = d.querySelectorAll('.js-menu');
  function setMenu(open, from) {
    if (open && from) { var r = from.getBoundingClientRect(); menu.style.setProperty('--ox', (r.left + r.width / 2) + 'px'); menu.style.setProperty('--oy', (r.top + r.height / 2) + 'px'); }
    root.classList.toggle('menu-open', open);
    if (open) menu.hidden = false;
    btns.forEach(function (b) { b.setAttribute('aria-expanded', open); });
    if (open) { var a = menu.querySelector('a'); a && setTimeout(function () { a.focus(); }, 50); }
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open'), b); }); });
  if (menu) menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href').indexOf('#') > -1) setMenu(false); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); btns[0].focus(); } });

  // Reveal once on scroll.
  if ('IntersectionObserver' in W) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    d.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else d.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('on'); });

  // Works slider.
  var slides = d.querySelectorAll('.slide'), cur = 0, num = d.querySelector('.js-cur');
  function go(n) {
    if (!slides.length) return;
    slides[cur].classList.remove('is-on');
    cur = (n + slides.length) % slides.length;
    slides[cur].classList.add('is-on');
    if (num) num.textContent = ('0' + (cur + 1)).slice(-2);
  }
  var p = d.querySelector('.js-prev'), n = d.querySelector('.js-next');
  p && p.addEventListener('click', function () { go(cur - 1); });
  n && n.addEventListener('click', function () { go(cur + 1); });

  // Price count-up when the offer card appears.
  var odo = d.querySelector('[data-odo]');
  if (odo && !calm && 'IntersectionObserver' in W) {
    var target = +odo.dataset.odo, fmt = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F'); };
    var oio = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; oio.disconnect();
      var t0 = performance.now();
      (function step(t) {
        var k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 4);
        odo.textContent = fmt(Math.round(target * e)); if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: .6 });
    oio.observe(odo);
  }

  // Years counter in the hero badge.
  d.querySelectorAll('.js-count').forEach(function (el) {
  
  // Phone mask: "+998 90 123 45 67".
  function fmtPhone(v) {
    var x = v.replace(/\D/g, '');
    if (!x) return '';
    if (x.slice(0, 6) === '998998') x = x.slice(3); // full number pasted after the "+998 " prefix
    if (x.slice(0, 3) !== '998') x = '998' + x;
    x = x.slice(0, 12);
    return ('+998 ' + x.slice(3, 5) + ' ' + x.slice(5, 8) + ' ' + x.slice(8, 10) + ' ' + x.slice(10, 12)).replace(/\s+$/, '');
  }
  d.querySelectorAll('input[type=tel]').forEach(function (i) {
    i.addEventListener('focus', function () { if (!i.value) i.value = '+998 '; });
    i.addEventListener('blur', function () { if (i.value.replace(/\D/g, '').length <= 3) i.value = ''; });
    i.addEventListener('input', function () { i.value = fmtPhone(i.value) || i.value.replace(/[^+]/g, ''); });
  });

  // Lead forms: send with fetch, animate busy / ok / error.
  var i18n = {}; try { i18n = JSON.parse(d.getElementById('ax-i18n').textContent); } catch (e) {}
  var errs = i18n.err || {};
  function fail(f, code) {
    var m = f.querySelector('.lf__msg');
    f.classList.remove('is-busy', 'is-err'); void f.offsetWidth; f.classList.add('is-err');
    m.textContent = errs[code] || errs.net || '';
  }
  d.querySelectorAll('form.js-lead').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (f.classList.contains('is-busy') || f.classList.contains('is-ok')) return;
      var tel = f.querySelector('input[name=phone]');
      if (tel.value.replace(/\D/g, '').length !== 12) { fail(f, 'phone'); tel.focus(); return; }
      f.classList.remove('is-err'); f.classList.add('is-busy'); f.querySelector('.lf__msg').textContent = '';
      fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) return fail(f, j.error);
          f.classList.remove('is-busy'); f.classList.add('is-ok');
          var m = f.querySelector('.lf__msg'); m.textContent = m.dataset.ok;
          if (f.classList.contains('js-quiz')) setTimeout(function () { f.classList.add('is-done'); }, 700);
          f.querySelectorAll('input:not([type=hidden])').forEach(function (i) { i.disabled = true; });
        })
        .catch(function () { fail(f, 'net'); });
    });
  });

  // Hero demo: chips switch the sample site; auto-rotate every 4 s until the first click (never with reduced motion).
  var demo = d.querySelector('.js-demo');
  if (demo) {
    var chips = demo.querySelectorAll('.demo__chip'), sites = demo.querySelectorAll('.demo__site'),
        dname = demo.querySelector('.js-demo-name'), dat = 0, auto = null;
    var pick = function (n) {
      dat = n;
      chips.forEach(function (c, i) { c.classList.toggle('is-on', i === n); c.setAttribute('aria-pressed', i === n); });
      sites.forEach(function (s, i) { s.classList.toggle('is-on', i === n); });
      dname.textContent = chips[n].dataset.name;
    };
    chips.forEach(function (c, i) { c.addEventListener('click', function () { clearInterval(auto); pick(i); }); });
    if (!calm) auto = setInterval(function () { pick((dat + 1) % chips.length); }, 4000);
  }

  // Brief quiz: one question per step, progress ring, auto-advance on a single choice.
  var q = d.querySelector('.js-quiz');
  if (q) {
    var st = q.querySelectorAll('.quiz__st'), at = 0, qn = q.querySelector('.js-qn'),
        next = q.querySelector('.js-next-q'), back = q.querySelector('.js-back'), send = q.querySelector('.js-send');
    var show = function (n, dir) {
      st[at].classList.remove('is-on', 'is-back');
      at = n;
      st[at].classList.add('is-on'); st[at].classList.toggle('is-back', dir < 0);
      q.style.setProperty('--p', Math.round((at + 1) * 100 / st.length));
      qn.textContent = at + 1;
      back.hidden = at === 0; next.hidden = at === st.length - 1; send.hidden = at !== st.length - 1;
      var first = st[at].querySelector('input'); if (first && dir) first.focus({ preventScroll: true });
    };
    var filled = function () {
      var s = st[at], ins = s.querySelectorAll('input[type=radio],input[type=checkbox]');
      return !ins.length || [].some.call(ins, function (i) { return i.checked; });
    };
    next.addEventListener('click', function () { if (filled()) show(at + 1, 1); else st[at].querySelector('.opts').animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 300); });
    back.addEventListener('click', function () { show(at - 1, -1); });
    q.addEventListener('change', function (e) { if (e.target.type === 'radio') setTimeout(function () { if (at < st.length - 1) show(at + 1, 1); }, 280); });
    show(0, 0);
  }

  if (calm) return;
    var to = +el.dataset.to, t0 = 0; el.textContent = '0';
    setTimeout(function () { t0 = performance.now(); (function step(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0); }, 1200);
  });

  if (calm) return;

  // Scroll parallax on service blobs (the reference moves its backgrounds with scroll).
  var sb = innerWidth > 900 ? d.querySelectorAll('[data-scroll]') : [], ticking = false;
  function par() {
    ticking = false;
    sb.forEach(function (el) {
      var r = el.parentNode.getBoundingClientRect(), k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      el.style.transform = 'translateY(' + (k * 60 * el.dataset.scroll).toFixed(1) + 'px)';
    });
  }
  W.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true }); par();

  if (!fine) return;

  // Mouse depth in the hero.
  var hero = d.querySelector('.hero'), layers = hero ? hero.querySelectorAll('[data-depth]') : [];
  hero && hero.addEventListener('mousemove', function (e) {
    var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    layers.forEach(function (l) { var k = +l.dataset.depth; l.style.translate = (x * k).toFixed(1) + 'px ' + (y * k).toFixed(1) + 'px'; });
  });

  // The character looks at the cursor.
  var pupils = d.querySelectorAll('.hero .char__pupil');
  d.addEventListener('mousemove', function (e) {
    pupils.forEach(function (pu) {
      var r = pu.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = Math.hypot(dx, dy) || 1;
      pu.style.transform = 'translate(' + (dx / m * 3.5).toFixed(2) + 'px,' + (dy / m * 2.5).toFixed(2) + 'px)';
    });
  });

  // 3D tilt on service pictures.
  d.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'rotateY(' + (x * 10).toFixed(2) + 'deg) rotateX(' + (-y * 8).toFixed(2) + 'deg)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });

  // Soft cursor ring that grows over links.
  var ring = d.createElement('i'); ring.className = 'cursor'; d.body.appendChild(ring);
  var cx = 0, cy = 0, tx = 0, ty = 0;
  d.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; root.classList.add('has-cursor'); ring.classList.toggle('is-link', !!e.target.closest('a,button')); });
  d.addEventListener('mouseleave', function () { root.classList.remove('has-cursor'); });
  (function loop() { cx += (tx - cx) * .18; cy += (ty - cy) * .18; ring.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();

  // Magnetic buttons.
  d.querySelectorAll('.magnet').forEach(function (b) {
    b.addEventListener('mousemove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + 'px)';
    });
    b.addEventListener('mouseleave', function () { b.style.transform = ''; });
  });

  // Spotlight on package cards.
  d.querySelectorAll('.pk__i').forEach(function (c) {
    c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - r.left) + 'px'); c.style.setProperty('--y', (e.clientY - r.top) + 'px'); });
  });

  // Light follows the cursor on the contact card.
  var cc = d.querySelector('.ft__cta');
  cc && cc.addEventListener('mousemove', function (e) {
    var r = cc.getBoundingClientRect();
    cc.style.setProperty('--mx', (e.clientX - r.left) + 'px'); cc.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
})();
