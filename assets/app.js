// Page behaviour: header, menu, crew panels, work plan, sample sites, order form. The 3D crew lives in scene.js. No dependencies.
(function () {
  var d = document, root = d.documentElement, W = window;
  var calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || d).querySelector(s); }, $$ = function (s, el) { return [].slice.call((el || d).querySelectorAll(s)); };

  // Scroll work, once per frame: header, work plan, long screenshots.
  var lastY = W.scrollY, queued = false, plan = $('.plan__rows'), shots = $$('.work__shot');
  function frame() {
    queued = false;
    var y = W.scrollY, vh = innerHeight;
    root.classList.toggle('is-scrolled', y > 40);
    if (Math.abs(y - lastY) > 6) { root.classList.toggle('hd-hide', y > lastY && y > 500); lastY = y; }
    if (plan) { // the three days run while the plan crosses the screen
      var b = plan.getBoundingClientRect();
      if (b.top < vh && b.bottom > 0) plan.style.setProperty('--t', calm ? 3 : (Math.max(0, Math.min(1, (vh * .9 - b.top) / (vh * .6))) * 3).toFixed(3));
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

  // Crew: one panel is open at a time.
  var who = $$('.who');
  who.forEach(function (w) {
    w.addEventListener('click', function () { who.forEach(function (x) { var on = x === w; x.classList.toggle('is-on', on); $('button', x).setAttribute('aria-expanded', on); }); });
  });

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
      var ph = log.parentNode; ph.classList.remove('is-hop'); void ph.offsetWidth; ph.classList.add('is-hop');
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

  // Agents step forward when their work is ordered.
  function team() {
    var need = $$('input[name="need[]"]:checked', q).map(function (i) { return i.value; });
    $$('.team li', q).forEach(function (li) { var f = li.dataset.for; li.classList.toggle('is-in', f === '*' || f.split(' ').some(function (k) { return need.indexOf(k) > -1; })); });
  }
  q.addEventListener('change', team); team();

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
