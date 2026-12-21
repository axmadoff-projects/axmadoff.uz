// /api-doc/ viewer: loads /api-doc/spec.json (cookie-protected) and renders a Swagger-like reference. No dependencies.
(function () {
  'use strict';
  var app = document.getElementById('app'), S, OPS = {}, OPKEY = {}, SCH, ST = { sev: 'all', method: 'all' };
  var COLORS = { GET: 'get', POST: 'post', PUT: 'put', PATCH: 'patch', DELETE: 'del' };
  var store = { get: function (k) { try { return localStorage.getItem('adoc_' + k) || ''; } catch (e) { return ''; } }, set: function (k, v) { try { localStorage.setItem('adoc_' + k, v); } catch (e) {} } };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function copy(t, btn) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).catch(function () {
      var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove();
    });
    if (btn) { var o = btn.textContent; btn.textContent = 'Скопировано'; btn.classList.add('is-ok'); setTimeout(function () { btn.textContent = o; btn.classList.remove('is-ok'); }, 1200); }
  }

  /* ---------- types ---------- */
  function parseT(t) {
    t = String(t || 'string').trim();
    var a = /^array of (.+)$/.exec(t);
    if (a) return { k: 'arr', of: parseT(a[1]) };
    if (t === 'array') return { k: 'arr', of: { k: 'p', t: 'any' } };
    if (SCH[t]) return { k: 'ref', n: t };
    var f = /\(([^)]+)\)/.exec(t), base = t.split(/[\s(\[]/)[0], en = /\[(.+)\]/.exec(t);
    return { k: 'p', t: base, f: f ? f[1] : '', en: en ? en[1] : '' };
  }
  function typeHtml(t) {
    var p = parseT(t);
    return (function r(p) {
      if (p.k === 'arr') return '<span class="ty-arr">array&lt;</span>' + r(p.of) + '<span class="ty-arr">&gt;</span>';
      if (p.k === 'ref') return '<a class="ty-ref" href="#/schema/' + encodeURIComponent(p.n) + '">' + esc(p.n) + '</a>';
      return '<span class="ty-p">' + esc(p.t) + '</span>' + (p.f ? '<i class="ty-f">' + esc(p.f) + '</i>' : '') + (p.en ? '<i class="ty-f" title="варианты">' + esc(p.en) + '</i>' : '');
    })(p);
  }
  function refOf(p) { return p.k === 'ref' ? p.n : p.k === 'arr' ? refOf(p.of) : null; }

  /* ---------- examples + validation ---------- */
  function exPrim(p, name) {
    var n = (name || '').toLowerCase();
    if (p.en) { var e = p.en.split(/[\s,]+/)[0]; return /^-?\d+$/.test(e) ? +e : e; }
    if (p.t === 'integer') return /id$/.test(n) ? 1 : 0;
    if (p.t === 'number') return 0;
    if (p.t === 'boolean') return true;
    if (p.t === 'object') return {};
    if (/date|time|dt$/.test(n)) return /time/.test(n) ? '2026-01-28T10:00:00' : '2026-01-28';
    return 'string';
  }
  function exOf(t, name, depth, stack) {
    var p = typeof t === 'string' ? parseT(t) : t;
    if (p.k === 'arr') return [exOf(p.of, name, depth, stack)];
    if (p.k === 'ref') return exSchema(p.n, depth, stack);
    return exPrim(p, name);
  }
  function exSchema(n, depth, stack) {
    stack = stack || [];
    if (stack.indexOf(n) > -1 || (depth || 0) > 5 || !SCH[n]) return {};
    var o = {}, st = stack.concat(n);
    SCH[n].p.forEach(function (p) { o[p[0]] = exOf(p[1], p[0], (depth || 0) + 1, st); });
    return o;
  }
  function exRows(rows) { var o = {}; rows.forEach(function (p) { o[p[0]] = exOf(p[1], p[0], 1, []); }); return o; }
  function bodyEx(b) { return b ? (b.ref ? exSchema(b.ref, 0, []) : exRows(b.in || [])) : null; }

  function validate(v, t, path, errs, d) {
    var p = typeof t === 'string' ? parseT(t) : t;
    if (d > 8 || errs.length > 40) return;
    if (v === null || v === undefined) return;
    if (p.k === 'arr') {
      if (!Array.isArray(v)) { errs.push(path + ': ожидается массив'); return; }
      v.slice(0, 3).forEach(function (x, i) { validate(x, p.of, path + '[' + i + ']', errs, d + 1); });
    } else if (p.k === 'ref') {
      if (typeof v !== 'object' || Array.isArray(v)) { errs.push(path + ': ожидается объект ' + p.n); return; }
      checkObj(v, SCH[p.n].p, path, errs, d + 1);
    } else if (p.t === 'integer') { if (typeof v !== 'number' || v % 1) errs.push(path + ': ожидается integer'); }
    else if (p.t === 'number') { if (typeof v !== 'number') errs.push(path + ': ожидается number'); }
    else if (p.t === 'boolean') { if (typeof v !== 'boolean') errs.push(path + ': ожидается boolean'); }
    else if (p.t === 'string') { if (typeof v !== 'string') errs.push(path + ': ожидается string'); }
  }
  function checkObj(v, rows, path, errs, d) {
    var known = {};
    rows.forEach(function (p) {
      known[p[0]] = 1;
      if (v[p[0]] === undefined || v[p[0]] === null) { if (p[2]) errs.push((path ? path + '.' : '') + p[0] + ': обязательное поле отсутствует'); return; }
      validate(v[p[0]], p[1], (path ? path + '.' : '') + p[0], errs, d);
    });
    Object.keys(v).forEach(function (k) { if (!known[k]) errs.push((path ? path + '.' : '') + k + ': поля нет в схеме'); });
  }
  function validateBody(v, b) {
    var errs = [];
    if (b.ref) { if (typeof v !== 'object' || v === null || Array.isArray(v)) return ['ожидается объект ' + b.ref]; checkObj(v, SCH[b.ref].p, '', errs, 0); }
    else if (b.in) checkObj(v, b.in, '', errs, 0);
    return errs;
  }

  /* ---------- schema tree ---------- */
  function rowHtml(p, depth) {
    var r = refOf(parseT(p[1])), nest = r && depth < 8;
    var h = '<div class="pr"><div class="pr__n"><code>' + esc(p[0]) + '</code>' + (p[2] ? '<b class="req" title="обязательное">*</b>' : '') + '</div><div class="pr__t">' + typeHtml(p[1]) + '</div><div class="pr__d">' + md(p[3]) + '</div></div>';
    if (nest) h += '<details class="nest" data-ref="' + esc(r) + '" data-d="' + (depth + 1) + '"><summary>' + esc(r) + '</summary><div class="nest__b"></div></details>';
    return h;
  }
  function rowsHtml(rows, depth) {
    if (!rows.length) return '<p class="muted">Нет полей.</p>';
    return '<div class="pt"><div class="pt__h"><span>Поле</span><span>Тип</span><span>Описание</span></div>' + rows.map(function (p) { return rowHtml(p, depth || 0); }).join('') + '</div>';
  }
  function fillNest(d) {
    if (d.dataset.f) return; d.dataset.f = 1;
    var s = SCH[d.dataset.ref]; $('.nest__b', d).innerHTML = s ? rowsHtml(s.p, +d.dataset.d) : '';
  }
  document.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('nest') && e.target.open) fillNest(e.target); }, true);
  function expandAll(root, levels) {
    (function go(r, l) {
      $$('details.nest', r).forEach(function (d) { if (d.closest('.nest__b') && d.parentNode.closest('.nest') && l < 0) return; d.open = true; fillNest(d); if (l > 0) go(d, l - 1); });
    })(root, levels);
  }

  /* ---------- views ---------- */
  function mBadge(m) { return '<b class="mb mb--' + COLORS[m] + '">' + m + '</b>'; }
  function opHref(o) { return '#/op/' + encodeURIComponent(o.id); }
  function opLink(o) { return '<a class="oplink" href="' + opHref(o) + '">' + mBadge(o.m) + '<code>' + esc(o.path) + '</code></a>'; }

  function sidebar() {
    var q = ($('#q') && $('#q').value || '').trim().toLowerCase(), tags = {};
    S.ops.forEach(function (o) {
      if (ST.method !== 'all' && o.m !== ST.method) return;
      if (q && !o._s.includes(q)) return;
      (tags[o.tag] = tags[o.tag] || []).push(o);
    });
    var cur = decodeURIComponent((/^#\/op\/(.+)$/.exec(location.hash) || [])[1] || '');
    var h = '<div class="mf">' + ['all', 'GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map(function (m) { return '<button type="button" class="chip' + (ST.method === m ? ' on' : '') + '" data-m="' + m + '">' + (m === 'all' ? 'Все' : m) + '</button>'; }).join('') + '</div>';
    var keys = S.tags.filter(function (t) { return tags[t]; });
    h += keys.map(function (t) {
      var l = tags[t], open = q || ST.method !== 'all' || l.some(function (o) { return o.id === cur; });
      return '<details class="tg"' + (open ? ' open' : '') + '><summary><span>' + esc(t) + '</span><i>' + l.length + '</i></summary>' + l.map(function (o) {
        return '<a class="si' + (o.id === cur ? ' on' : '') + '" href="' + opHref(o) + '">' + mBadge(o.m) + '<span><code>' + esc(o.path.replace(/^\/1\.0\.0/, '')) + '</code><em>' + esc(o.s) + '</em></span></a>';
      }).join('') + '</details>';
    }).join('') || '<p class="muted pad">Ничего не найдено.</p>';
    $('#side').innerHTML = h;
  }

  function home() {
    var by = {}; S.ops.forEach(function (o) { by[o.tag] = (by[o.tag] || 0) + 1; });
    var errs = S.findings.filter(function (f) { return f.sev === 'warn' || f.sev === 'error'; }).length;
    return '<section class="hero"><p class="kick">Справочник API</p><h1>' + esc(S.info.title) + '</h1><p class="lead">Все методы, запросы и ответы связаны со схемами. Ищите по пути, названию, полю или описанию, смотрите вложенные структуры, проверяйте JSON по схеме и отправляйте запросы прямо отсюда.</p>' +
      '<div class="kpis"><div><b>' + S.ops.length + '</b><span>методов</span></div><div><b>' + Object.keys(S.schemas).length + '</b><span>схем</span></div><div><b>' + S.tags.length + '</b><span>разделов</span></div><div><a href="#/findings"><b>' + errs + '</b><span>замечаний к документу</span></a></div></div></section>' +
      '<section class="card"><h2>Авторизация</h2><p>В исходном PDF схема авторизации не описана, хотя у каждого метода есть ответ 401. Принято: токен из <a href="#/op/getToken">POST /getToken</a> передаётся в заголовке <code>Authorization: Bearer &lt;token&gt;</code>. Укажите токен в поле «Доступ» вверху, он подставится в запросы. Формат нужно подтвердить у разработчиков.</p>' +
      '<p>Заголовки <code>requestId</code> и <code>Accept-Language</code> нужны почти во всех методах, подставляются автоматически.</p></section>' +
      '<section class="card"><h2>Общий формат ответа и ошибок</h2><p>Успешный ответ: <code>{ code, msg, responseBody }</code>. Ошибки 400, 401, 403, 404 и 500 у всех методов одинаковы: схема <a class="ty-ref" href="#/schema/ResultAsync">ResultAsync</a> <code>{ code, msg, oraMsg }</code>.</p>' +
      '<div class="errs">' + Object.keys(S.errors.codes).map(function (c) { return '<div><b class="sc sc--e">' + c + '</b><span>' + esc(S.errors.codes[c]) + '</span></div>'; }).join('') + '</div></section>' +
      '<h2 class="sh">Разделы</h2><div class="tcards">' + S.tags.map(function (t) { return '<a class="tcard" href="#/tag/' + encodeURIComponent(t) + '"><b>' + esc(t) + '</b><span>' + by[t] + ' методов</span></a>'; }).join('') + '</div>';
  }

  function tagView(t) {
    var l = S.ops.filter(function (o) { return o.tag === t; });
    return '<section class="hero hero--s"><p class="kick">Раздел</p><h1>' + esc(t) + '</h1><p class="lead">' + l.length + ' методов</p></section><div class="card nopad">' + l.map(function (o) {
      return '<a class="orow" href="' + opHref(o) + '">' + mBadge(o.m) + '<code>' + esc(o.path) + '</code><span>' + esc(o.s) + '</span></a>';
    }).join('') + '</div>';
  }

  function paramTable(title, rows) {
    if (!rows.length) return '';
    return '<h4>' + title + '</h4><div class="pt pt--p"><div class="pt__h"><span>Имя</span><span>Тип</span><span>Описание</span></div>' + rows.map(function (p) {
      return '<div class="pr"><div class="pr__n"><code>' + esc(p[0]) + '</code>' + (p[2] ? '<b class="req">*</b>' : '') + '</div><div class="pr__t">' + typeHtml(p[1]) + '</div><div class="pr__d">' + md(p[3]) + '</div></div>';
    }).join('') + '</div>';
  }
  function bodyBlock(b, kind) {
    var ex = bodyEx(b);
    return '<div class="bb"><div class="bb__h"><span class="ct">' + esc(b.ct || 'application/json') + '</span>' + (b.ref ? '<a class="ty-ref big" href="#/schema/' + encodeURIComponent(b.ref) + '">' + esc(b.ref) + '</a>' : '<span class="muted">схема описана в методе</span>') + (b.assumed ? '<span class="tag-warn" title="В PDF связи нет, установлена по имени">предположение</span>' : '') + '</div>' +
      '<div class="tabs2" data-t="' + kind + '"><button type="button" class="on" data-p="s">Схема</button><button type="button" data-p="e">Пример</button></div>' +
      '<div class="tp tp--s">' + (b.ref ? '<div class="tools"><button type="button" class="lnk" data-expand>Развернуть вложенные</button></div>' + rowsHtml(SCH[b.ref] ? SCH[b.ref].p : [], 0) : rowsHtml(b.in || [], 0)) + '</div>' +
      '<div class="tp tp--e" hidden><div class="tools"><button type="button" class="lnk" data-copy="' + esc(JSON.stringify(ex, null, 2)) + '">Копировать</button></div><pre class="code">' + esc(JSON.stringify(ex, null, 2)) + '</pre></div></div>';
  }

  function opView(o) {
    var h = '<div class="crumbs"><a href="#/">Справочник</a><i>/</i><a href="#/tag/' + encodeURIComponent(o.tag) + '">' + esc(o.tag) + '</a></div>';
    h += '<header class="oph"><div class="oph__l">' + mBadge(o.m) + '<code class="oph__p">' + esc(o.path) + '</code><button type="button" class="lnk" data-copy="' + esc(o.path) + '">Копировать</button></div><h1>' + esc(o.s || o.id) + '</h1>' +
      '<div class="meta"><span title="operationId">' + esc(o.id) + '</span>' + o.tags.map(function (t) { return '<a href="#/tag/' + encodeURIComponent(t) + '">' + esc(t) + '</a>'; }).join('') + (o.auth ? '<span class="lock">Bearer-токен</span>' : '<span class="lock lock--o">Без токена</span>') + '</div>' +
      (o.d ? '<p class="desc">' + md(o.d) + '</p>' : '') + '</header>';
    h += '<div class="opg"><div class="opg__d">';
    h += '<section class="card"><h3>Запрос</h3>' + paramTable('Заголовки', o.h) + paramTable('Path-параметры', o.pa) + paramTable('Query-параметры', o.q);
    if (!o.h.length && !o.pa.length && !o.q.length && !o.rb) h += '<p class="muted">Параметров нет.</p>';
    if (o.rb) h += '<h4>Тело запроса' + (o.rb.req ? ' <b class="req">*</b>' : '') + '</h4>' + bodyBlock(o.rb, 'rq');
    h += '</section><section class="card"><h3>Ответы</h3>';
    Object.keys(o.r).forEach(function (c) {
      var r = o.r[c];
      h += '<div class="resp"><div class="resp__h"><b class="sc sc--' + (c[0] === '2' ? 'ok' : 'e') + '">' + c + '</b><span>' + esc(r.desc) + '</span></div>' + (r.ref || r.in ? bodyBlock(r, 'rs') : '<p class="muted">Схема ответа в документе не описана.</p>') + '</div>';
    });
    h += '<details class="resp resp--e"><summary><span class="sc sc--e">400</span><span class="sc sc--e">401</span><span class="sc sc--e">403</span><span class="sc sc--e">404</span><span class="sc sc--e">500</span><em>Ошибки, одинаковы у всех методов</em></summary><p class="muted">Тело: <a class="ty-ref" href="#/schema/ResultAsync">ResultAsync</a> <code>{ code, msg, oraMsg }</code></p>' + '<div class="errs">' + Object.keys(S.errors.codes).map(function (c) { return '<div><b class="sc sc--e">' + c + '</b><span>' + esc(S.errors.codes[c]) + '</span></div>'; }).join('') + '</div></details></section>';
    h += '</div><aside class="opg__t">' + tryIt(o) + '</aside></div>';
    return h;
  }

  /* ---------- try it ---------- */
  function uuid() { return (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'req-' + Date.now(); }
  function tryIt(o) {
    var ex = o.rb ? JSON.stringify(bodyEx(o.rb), null, 2) : '';
    var f = function (rows, kind) {
      return rows.map(function (p) {
        var v = kind === 'h' ? (p[0] === 'requestId' ? uuid() : p[0] === 'Accept-Language' ? 'ru' : '') : '';
        return '<label class="tf"><span>' + esc(p[0]) + (p[2] ? '<b class="req">*</b>' : '') + '</span><input data-k="' + kind + '" data-n="' + esc(p[0]) + '" data-r="' + p[2] + '" value="' + esc(v) + '" placeholder="' + esc(parseT(p[1]).t || '') + '" autocomplete="off" spellcheck="false"></label>';
      }).join('');
    };
    return '<div class="card try"><h3>Проверить запрос</h3><p class="muted sm">Запрос уходит из вашего браузера на указанный сервер. Сервер из PDF (localhost:9191) — заглушка: укажите тестовый стенд в поле «Доступ». Боевые данные не отправляйте.</p>' +
      (o.h.length ? '<h5>Заголовки</h5>' + f(o.h, 'h') : '') + (o.pa.length ? '<h5>Path</h5>' + f(o.pa, 'p') : '') + (o.q.length ? '<h5>Query</h5>' + f(o.q, 'q') : '') +
      (o.rb ? '<h5>Тело (JSON)</h5><textarea class="tbody" spellcheck="false" rows="12">' + esc(ex) + '</textarea><div class="vrow"><button type="button" class="btn2" data-act="val">Проверить по схеме</button><button type="button" class="lnk" data-act="reset">Сбросить пример</button></div><div class="vres" hidden></div>' : '') +
      '<div class="tact"><button type="button" class="btn1" data-act="send">Отправить</button><button type="button" class="btn2" data-act="curl">Копировать cURL</button></div><div class="tout" hidden></div></div>';
  }
  function settings() {
    return { server: ($('#srv').value || '').replace(/\/+$/, ''), token: $('#tok').value.trim() };
  }
  function collect(o, root) {
    var st = settings(), path = o.path, qs = [], hd = {}, miss = [];
    $$('input[data-k]', root).forEach(function (i) {
      var v = i.value.trim(), n = i.dataset.n;
      if (!v && i.dataset.r === '1') miss.push(n);
      if (i.dataset.k === 'p') path = path.replace('{' + n + '}', encodeURIComponent(v));
      else if (i.dataset.k === 'q' && v) qs.push(encodeURIComponent(n) + '=' + encodeURIComponent(v));
      else if (i.dataset.k === 'h' && v) hd[n] = v;
    });
    if (o.auth && st.token) hd.Authorization = 'Bearer ' + st.token;
    var body = null, ta = $('.tbody', root);
    if (ta && ta.value.trim()) body = ta.value;
    if (body) hd['Content-Type'] = (o.rb && o.rb.ct && o.rb.ct !== '/') ? o.rb.ct : 'application/json';
    return { url: st.server + path + (qs.length ? '?' + qs.join('&') : ''), method: o.m, headers: hd, body: body, miss: miss, noauth: o.auth && !st.token };
  }
  function curl(r) {
    var c = "curl -X " + r.method + " '" + r.url + "'";
    Object.keys(r.headers).forEach(function (k) { c += " \\\n  -H '" + k + ': ' + r.headers[k].replace(/'/g, "'\\''") + "'"; });
    if (r.body) c += " \\\n  -d '" + r.body.replace(/'/g, "'\\''") + "'";
    return c;
  }
  function pretty(t) { try { return JSON.stringify(JSON.parse(t), null, 2); } catch (e) { return t; } }
  function onAct(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var root = b.closest('.try'), o = OPS[decodeURIComponent((/^#\/op\/(.+)$/.exec(location.hash) || [])[1] || '')];
    if (!o) return;
    var act = b.dataset.act, out = $('.tout', root), ta = $('.tbody', root);
    if (act === 'reset') { ta.value = JSON.stringify(bodyEx(o.rb), null, 2); $('.vres', root).hidden = true; return; }
    if (act === 'val') {
      var vr = $('.vres', root); vr.hidden = false;
      try {
        var errs = validateBody(JSON.parse(ta.value), o.rb);
        vr.className = 'vres ' + (errs.length ? 'bad' : 'good');
        vr.innerHTML = errs.length ? '<b>Не совпадает со схемой (' + errs.length + '):</b><ul>' + errs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : 'JSON соответствует схеме.';
      } catch (x) { vr.className = 'vres bad'; vr.textContent = 'Некорректный JSON: ' + x.message; }
      return;
    }
    var r = collect(o, root);
    if (act === 'curl') { copy(curl(r), b); return; }
    if (act !== 'send') return;
    out.hidden = false;
    if (r.miss.length) { out.innerHTML = '<p class="vres bad">Заполните обязательные: ' + esc(r.miss.join(', ')) + '</p>'; return; }
    if (!settings().server) { out.innerHTML = '<p class="vres bad">Укажите сервер в поле «Доступ».</p>'; return; }
    out.innerHTML = '<p class="muted">Отправляю…</p>'; b.disabled = true;
    var t0 = performance.now(), ac = new AbortController(), to = setTimeout(function () { ac.abort(); }, 30000);
    fetch(r.url, { method: r.method, headers: r.headers, body: r.body, signal: ac.signal }).then(function (res) {
      return res.text().then(function (txt) { return { res: res, txt: txt }; });
    }).then(function (x) {
      var ms = Math.round(performance.now() - t0), txt = pretty(x.txt), hs = [];
      x.res.headers.forEach(function (v, k) { hs.push(k + ': ' + v); });
      var chk = '', s = o.r[String(x.res.status)] || (x.res.status < 300 ? o.r['200'] : null);
      if (x.res.ok && s && s.ref) {
        try { var er = []; checkObj(JSON.parse(x.txt), SCH[s.ref].p, '', er, 0); chk = er.length ? '<div class="vres bad"><b>Ответ не совпадает со схемой ' + esc(s.ref) + ' (' + er.length + '):</b><ul>' + er.map(function (z) { return '<li>' + esc(z) + '</li>'; }).join('') + '</ul></div>' : '<div class="vres good">Ответ соответствует схеме ' + esc(s.ref) + '.</div>'; } catch (z) { chk = '<div class="vres bad">Ответ не JSON.</div>'; }
      }
      out.innerHTML = '<div class="stat"><b class="sc sc--' + (x.res.ok ? 'ok' : 'e') + '">' + x.res.status + '</b><span>' + esc(x.res.statusText) + '</span><i>' + ms + ' мс · ' + x.txt.length + ' байт</i></div>' + (r.noauth ? '<p class="muted sm">Токен не указан: метод может вернуть 401.</p>' : '') + chk + '<details><summary>Заголовки ответа</summary><pre class="code sm">' + esc(hs.join('\n')) + '</pre></details><div class="tools"><button type="button" class="lnk" data-copy="' + esc(txt) + '">Копировать</button></div><pre class="code">' + esc(txt.slice(0, 60000)) + '</pre>';
      if (o.path === '/getToken' || o.path === '/1.0.0/getToken') { try { var j = JSON.parse(x.txt), tk = (j.responseBody || j).token || j.token; if (tk) out.insertAdjacentHTML('afterbegin', '<p class="vres good">Токен получен. <button type="button" class="lnk" data-use="' + esc(tk) + '">Использовать</button></p>'); } catch (z) {} }
    }).catch(function (err) {
      out.innerHTML = '<p class="vres bad"><b>Запрос не выполнен:</b> ' + esc(err.name === 'AbortError' ? 'таймаут 30 с' : err.message) + '. Частые причины: сервер недоступен, CORS не разрешён для axmadoff.uz, адрес по http с https-страницы. Скопируйте cURL и выполните в терминале.</p>';
    }).then(function () { clearTimeout(to); b.disabled = false; });
  }

  /* ---------- schemas ---------- */
  function schemaView(n) {
    var s = SCH[n]; if (!s) return notFound('Схема ' + n + ' не найдена');
    var u = s.u, link = function (id) { var o = OPS[id]; return o ? '<li>' + opLink(o) + '<span>' + esc(o.s) + '</span></li>' : ''; };
    var h = '<div class="crumbs"><a href="#/">Справочник</a><i>/</i><a href="#/schemas">Схемы</a></div><header class="oph"><div class="oph__l"><b class="mb mb--sch">schema</b><code class="oph__p">' + esc(n) + '</code><button type="button" class="lnk" data-copy="' + esc(n) + '">Копировать</button></div>' + (s.t ? '<h1>' + esc(s.t) + '</h1>' : '') + '</header>';
    h += '<div class="opg"><div class="opg__d"><section class="card"><h3>Поля <i class="cnt">' + s.p.length + '</i></h3><div class="tools"><button type="button" class="lnk" data-expand>Развернуть вложенные</button></div>' + rowsHtml(s.p, 0) + '</section></div><aside class="opg__t">';
    h += '<section class="card"><h3>Где используется</h3>';
    if (u.req.length) h += '<h5>В запросах</h5><ul class="ul">' + u.req.map(link).join('') + '</ul>';
    if (u.res.length) h += '<h5>В ответах</h5><ul class="ul">' + u.res.map(link).join('') + '</ul>';
    if (u.in.length) h += '<h5>Входит в схемы</h5><ul class="ul ul--s">' + u.in.map(function (x) { return '<li><a class="ty-ref" href="#/schema/' + encodeURIComponent(x) + '">' + esc(x) + '</a></li>'; }).join('') + '</ul>';
    if (!u.req.length && !u.res.length && !u.in.length) h += '<p class="muted">Нигде не используется.</p>';
    h += '</section><section class="card"><h3>Пример</h3><div class="tools"><button type="button" class="lnk" data-copy="' + esc(JSON.stringify(exSchema(n, 0, []), null, 2)) + '">Копировать</button></div><pre class="code">' + esc(JSON.stringify(exSchema(n, 0, []), null, 2)) + '</pre></section></aside></div>';
    return h;
  }
  function schemasView() {
    var q = (ST.sq || '').toLowerCase();
    var l = Object.keys(SCH).filter(function (n) { return !q || n.toLowerCase().includes(q) || (SCH[n].t || '').toLowerCase().includes(q); }).sort();
    return '<section class="hero hero--s"><p class="kick">Модели данных</p><h1>Схемы</h1><p class="lead">' + Object.keys(SCH).length + ' схем запросов и ответов</p></section><div class="card"><input id="sq" class="fi" placeholder="Фильтр по названию схемы" value="' + esc(ST.sq || '') + '" autocomplete="off"><div class="chips2" id="sl">' + schemaChips(l) + '</div></div>';
  }
  function schemaChips(l) { return l.slice(0, 600).map(function (n) { return '<a href="#/schema/' + encodeURIComponent(n) + '">' + esc(n) + '</a>'; }).join('') + (l.length > 600 ? '<p class="muted">Показаны первые 600 из ' + l.length + ', уточните фильтр.</p>' : '') || '<p class="muted">Ничего не найдено.</p>'; }

  /* ---------- findings ---------- */
  var SEVN = { error: 'Ошибка', warn: 'Замечание', info: 'Заметка', fixed: 'Исправлено' };
  function findingsView() {
    var l = S.findings, cnt = {}; l.forEach(function (f) { cnt[f.sev] = (cnt[f.sev] || 0) + 1; });
    var show = l.filter(function (f) { return ST.sev === 'all' || f.sev === ST.sev; });
    var h = '<section class="hero hero--s"><p class="kick">Проверка документа</p><h1>Замечания к документации</h1><p class="lead">Результат сверки всех 238 методов и 1236 схем: связи запрос — ответ — схема, имена, пути, заголовки.</p></section>';
    h += '<div class="card"><p>Внутренние ссылки в документе целы: нет «висящих» ссылок на схемы, нет расхождений между телом запроса и схемой. Ниже то, что стоит поправить на стороне разработчиков API, и что уже исправлено при сборке этого справочника.</p><div class="mf mf--f">' +
      ['all', 'error', 'warn', 'info', 'fixed'].map(function (s) { return '<button type="button" class="chip' + (ST.sev === s ? ' on' : '') + '" data-sev="' + s + '">' + (s === 'all' ? 'Все' : SEVN[s]) + ' <i>' + (s === 'all' ? l.length : (cnt[s] || 0)) + '</i></button>'; }).join('') + '</div></div>';
    h += '<div class="fl">' + show.map(function (f) {
      var w = esc(f.where), m = /^(GET|POST|PUT|PATCH|DELETE) (\S+)/.exec(f.where), o = m && OPKEY[m[1] + ' ' + m[2]];
      if (o) w = '<a href="' + opHref(o) + '">' + w + '</a>'; else if (SCH[f.where]) w = '<a href="#/schema/' + encodeURIComponent(f.where) + '">' + w + '</a>';
      return '<div class="fi2 fi2--' + f.sev + '"><b class="sv sv--' + f.sev + '">' + SEVN[f.sev] + '</b><div><div class="fi2__c">' + esc(f.cat) + '</div><div class="fi2__w">' + w + '</div><p>' + esc(f.msg) + '</p></div></div>';
    }).join('') + '</div>';
    return h;
  }

  function notFound(m) { return '<section class="hero hero--s"><h1>' + esc(m) + '</h1><p><a href="#/">На главную</a></p></section>'; }

  /* ---------- search ---------- */
  var FIELDS;
  function searchAll(q) {
    var t = q.toLowerCase().split(/\s+/).filter(Boolean), res = { ops: [], sch: [], fld: [] };
    if (!t.length) return res;
    var all = function (s) { return t.every(function (x) { return s.includes(x); }); };
    S.ops.forEach(function (o) {
      if (!all(o._s)) return;
      var sc = (o.path.toLowerCase().includes(t[0]) ? 3 : 0) + (o.id.toLowerCase() === t[0] ? 5 : 0) + (o.s.toLowerCase().includes(t[0]) ? 2 : 0);
      res.ops.push([sc, o]);
    });
    Object.keys(SCH).forEach(function (n) { var s = (n + ' ' + (SCH[n].t || '')).toLowerCase(); if (all(s)) res.sch.push([n.toLowerCase().indexOf(t[0]) === 0 ? 2 : 1, n]); });
    if (!FIELDS) { FIELDS = []; Object.keys(SCH).forEach(function (n) { SCH[n].p.forEach(function (p) { FIELDS.push([n, p[0], p[3], (p[0] + ' ' + p[3]).toLowerCase()]); }); }); }
    FIELDS.forEach(function (f) { if (all(f[3])) res.fld.push([f[1].toLowerCase() === t[0] ? 2 : 1, f]); });
    ['ops', 'sch', 'fld'].forEach(function (k) { res[k].sort(function (a, b) { return b[0] - a[0]; }); });
    return res;
  }
  function renderSearch() {
    var q = $('#q').value.trim(), box = $('#sr');
    if (q.length < 2) { box.hidden = true; return; }
    var r = searchAll(q), h = '';
    var hl = function (s) { return esc(s); };
    if (r.ops.length) h += '<h6>Методы <i>' + r.ops.length + '</i></h6>' + r.ops.slice(0, 7).map(function (x) { return '<a class="sri" href="' + opHref(x[1]) + '">' + mBadge(x[1].m) + '<span><code>' + hl(x[1].path) + '</code><em>' + hl(x[1].s) + '</em></span></a>'; }).join('');
    if (r.sch.length) h += '<h6>Схемы <i>' + r.sch.length + '</i></h6>' + r.sch.slice(0, 6).map(function (x) { return '<a class="sri" href="#/schema/' + encodeURIComponent(x[1]) + '"><b class="mb mb--sch">schema</b><span><code>' + hl(x[1]) + '</code></span></a>'; }).join('');
    if (r.fld.length) h += '<h6>Поля <i>' + r.fld.length + '</i></h6>' + r.fld.slice(0, 6).map(function (x) { return '<a class="sri" href="#/schema/' + encodeURIComponent(x[1][0]) + '"><b class="mb mb--fld">поле</b><span><code>' + hl(x[1][1]) + '</code><em>' + hl(x[1][0]) + (x[1][2] ? ' · ' + hl(x[1][2]) : '') + '</em></span></a>'; }).join('');
    box.innerHTML = h || '<p class="muted pad">Ничего не найдено.</p>'; box.hidden = false;
  }

  /* ---------- shell + routing ---------- */
  function shell() {
    var info = S.info;
    app.innerHTML = '<header class="top"><button type="button" class="burger" aria-label="Меню" id="bg"><i></i><i></i><i></i></button><a class="brand" href="#/"><span class="brand__m"><svg viewBox="0 0 24 24" width="62%" height="62%" aria-hidden="true"><path d="M4.6 20 12 3.9 19.4 20" fill="none" stroke="#fff" stroke-width="2.3"/><path d="M8.1 14.4h7.8" stroke="#7fe3ec" stroke-width="2.3"/></svg></span><b>' + esc(info.title) + '</b><i>v' + esc(info.version) + '</i></a>' +
      '<div class="srch"><input id="q" type="search" placeholder="Поиск: путь, метод, поле, описание   ( / )" autocomplete="off" spellcheck="false"><div id="sr" class="sr" hidden></div></div>' +
      '<nav class="tnav"><a href="#/schemas">Схемы</a><a href="#/findings">Замечания</a></nav>' +
      '<details class="acc" id="acc"><summary>Доступ</summary><div class="acc__b"><label>Сервер<input id="srv" value="' + esc(store.get('srv') || info.server) + '" autocomplete="off" spellcheck="false"></label><label>Bearer-токен<input id="tok" type="password" value="' + esc(sessionStorage.getItem('adoc_tok') || '') + '" autocomplete="off" placeholder="не сохраняется на диск"></label><p class="muted sm">Сервер хранится в браузере, токен только до закрытия вкладки.</p></div></details></header>' +
      '<div class="lay"><aside class="side" id="side"></aside><main class="main" id="main"></main></div><div class="scrim" id="scr"></div>';
    $('#srv').addEventListener('change', function () { store.set('srv', this.value); });
    $('#tok').addEventListener('input', function () { sessionStorage.setItem('adoc_tok', this.value); });
    var qi = $('#q'), tm;
    qi.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { renderSearch(); sidebar(); }, 120); });
    qi.addEventListener('keydown', function (e) {
      var items = $$('.sri', $('#sr')), i = items.findIndex(function (x) { return x.classList.contains('on'); });
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; if (i > -1) items[i].classList.remove('on'); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items[i].classList.add('on'); items[i].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { var t = items[i > -1 ? i : 0]; if (t) { location.hash = t.getAttribute('href'); $('#sr').hidden = true; qi.blur(); } }
      else if (e.key === 'Escape') { $('#sr').hidden = true; qi.blur(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === '/' && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName)) { e.preventDefault(); qi.focus(); qi.select(); } });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.srch')) $('#sr').hidden = true;
      else if (e.target.closest('.sri')) $('#sr').hidden = true;
      if (e.target.id === 'scr' || e.target.closest('#side a')) document.body.classList.remove('nav-open');
      var c = e.target.closest('[data-copy]'); if (c) copy(c.dataset.copy, c);
      var u = e.target.closest('[data-use]'); if (u) { $('#tok').value = u.dataset.use; sessionStorage.setItem('adoc_tok', u.dataset.use); u.textContent = 'Подставлен'; }
      var m = e.target.closest('[data-m]'); if (m) { ST.method = m.dataset.m; sidebar(); }
      var sv = e.target.closest('[data-sev]'); if (sv) { ST.sev = sv.dataset.sev; route(); }
      var ex = e.target.closest('[data-expand]'); if (ex) { expandAll(ex.closest('.card, .bb'), 2); ex.remove(); }
      var tb = e.target.closest('.tabs2 button'); if (tb) { var w = tb.closest('.bb'); $$('.tabs2 button', w).forEach(function (b) { b.classList.toggle('on', b === tb); }); $('.tp--s', w).hidden = tb.dataset.p !== 's'; $('.tp--e', w).hidden = tb.dataset.p !== 'e'; }
      onAct(e);
    });
    $('#bg').addEventListener('click', function () { document.body.classList.toggle('nav-open'); });
    document.addEventListener('input', function (e) { if (e.target.id === 'sq') { ST.sq = e.target.value; var l = Object.keys(SCH).filter(function (n) { var q = ST.sq.toLowerCase(); return !q || n.toLowerCase().includes(q) || (SCH[n].t || '').toLowerCase().includes(q); }).sort(); $('#sl').innerHTML = schemaChips(l); } });
    sidebar();
  }
  function route() {
    var h = location.hash || '#/', m, v;
    if ((m = /^#\/op\/(.+)$/.exec(h))) { var o = OPS[decodeURIComponent(m[1])]; v = o ? opView(o) : notFound('Метод не найден'); document.title = (o ? o.s : 'Метод') + ' | API'; }
    else if ((m = /^#\/schema\/(.+)$/.exec(h))) { v = schemaView(decodeURIComponent(m[1])); document.title = decodeURIComponent(m[1]) + ' | API'; }
    else if ((m = /^#\/tag\/(.+)$/.exec(h))) { v = tagView(decodeURIComponent(m[1])); }
    else if (h === '#/schemas') v = schemasView();
    else if (h === '#/findings') v = findingsView();
    else { v = home(); document.title = 'API-документация | Axmadoff'; }
    $('#main').innerHTML = '<div class="main__in">' + v + '</div>';
    window.scrollTo(0, 0); sidebar();
    var cur = $('.si.on'); if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function empty(msg, up) {
    app.innerHTML = '<main class="empty"><h1>Данные не загружены</h1><p>' + esc(msg) + '</p><p class="muted">Файл спецификации должен лежать на сервере в <code>storage/apidoc/spec.json</code> (в публичный репозиторий не попадает).</p></main>';
  }
  fetch('/api-doc/spec.json', { credentials: 'same-origin' }).then(function (r) {
    if (r.status === 404) { var er = new Error('Файл спецификации на сервере не найден. Загрузите spec.json здесь, это делается один раз.'); er.up = 1; throw er; }
    if (!r.ok) throw new Error('Ошибка загрузки (' + r.status + '). Обновите страницу и введите PIN заново.');
    return r.json();
  }).then(function (d) {
    S = d; SCH = d.schemas;
    S.ops.forEach(function (o) { OPS[o.id] = o; OPKEY[o.m + ' ' + o.path] = o; o._s = (o.m + ' ' + o.path + ' ' + o.id + ' ' + o.tag + ' ' + o.s + ' ' + o.d).toLowerCase(); });
    shell(); route(); window.addEventListener('hashchange', route);
  }).catch(function (e) { empty(e.message, e.up); });
})();
