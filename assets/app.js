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

  // Fullscreen menu.
  var menu = d.getElementById('menu'), btns = d.querySelectorAll('.js-menu');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (open) menu.hidden = false;
    btns.forEach(function (b) { b.setAttribute('aria-expanded', open); });
    if (open) { var a = menu.querySelector('a'); a && setTimeout(function () { a.focus(); }, 50); }
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); }); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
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
      var r = el.parentNode.getBoundingClientRect(), k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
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

  // Light follows the cursor on the contact card.
  var cc = d.querySelector('.contact__card');
  cc && cc.addEventListener('mousemove', function (e) {
    var r = cc.getBoundingClientRect();
    cc.style.setProperty('--mx', (e.clientX - r.left) + 'px'); cc.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
})();
