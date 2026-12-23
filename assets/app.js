// Page behaviour: header, menu, sample sites, route parcel, order form. The 3D box lives in scene.js. No dependencies.
(function () {
  var d = document, root = d.documentElement, W = window;
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || d).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || d).querySelectorAll(s)); };

  // Scroll work, once per frame: header, route parcel, long screenshots.
  var lastY = W.scrollY, queued = false, road = $('.road'), stops = $$('.stop'), shots = $$('.work__shot');
  function frame() {
    queued = false;
    var y = W.scrollY, vh = innerHeight;
    root.classList.toggle('is-scrolled', y > 40);
    if (Math.abs(y - lastY) > 6) { root.classList.toggle('hd-hide', y > lastY && y > 500); lastY = y; }
    if (road) {
      var r = road.parentNode.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        // On phones the road is vertical and follows the reading line; on desktop it fills while the block crosses the screen.
        var tall = road.offsetHeight > road.offsetWidth, b = road.getBoundingClientRect();
        var p = calm ? 1 : Math.max(0, Math.min(1, tall ? (vh * .6 - b.top) / b.height : (vh * .85 - b.top) / (vh * .6)));
        var len = tall ? b.height : b.width, size = 34, turns = len * p / size, a = (turns % 1) * Math.PI / 2;
        road.style.setProperty('--p', p.toFixed(4));
        road.style.setProperty('--d', (len * p).toFixed(1) + 'px');
        road.style.setProperty('--r', (turns * 90).toFixed(1) + 'deg'); // the parcel tumbles, it does not slide
        road.style.setProperty('--u', (-size * (Math.cos(Math.PI / 4 - a) * Math.SQRT2 - 1) / 2).toFixed(1) + 'px');
        stops.forEach(function (s, i) { var sr = s.getBoundingClientRect(); s.classList.toggle('is-past', tall ? sr.top < vh * .6 : p >= (i + .1) / stops.length); });
      }
    }
    shots.forEach(function (s) {
      var q = s.getBoundingClientRect(); if (q.bottom < 0 || q.top > vh || calm) return;
      s.style.setProperty('--k', Math.max(0, Math.min(1, (vh - q.top) / (vh + q.height))).toFixed(4));
    });
  }
  function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  W.addEventListener('scroll', onScroll, { passive: true }); W.addEventListener('resize', onScroll); frame();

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

  // Packing list: an item is ticked, and the stamp lands, when it is on screen.
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -22% 0px' });
  $$('.see').forEach(function (el) { io.observe(el); });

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

  // The label next to the questions fills in with the answers.
  var dl = $('.label dl', q);
  function label() {
    var txt = function (n) { return $$('input[name="' + n + '"]:checked', q).map(function (i) { return i.nextElementSibling.textContent; }).join(', '); };
    var v = { to: q.elements.name.value.trim(), biz: txt('biz'), need: txt('need[]'), when: txt('when'), tel: tel.value ? '+998 ' + tel.value : '' };
    $$('[data-l]', dl).forEach(function (el) {
      var s = v[el.dataset.l]; if (el.textContent === (s || dl.dataset.empty)) return;
      el.textContent = s || dl.dataset.empty; el.classList.toggle('is-set', !!s);
      if (s && !calm) el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 350, easing: 'steps(12)' }); // printed, not faded
    });
  }
  q.addEventListener('input', label); q.addEventListener('change', label); label();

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
        $('.label', q).scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      })
      .catch(function () { fail('net'); });
  });
})();
