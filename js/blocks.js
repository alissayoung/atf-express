/* АТФ-Экспресс — общее для блоков §40–46: помощники, линия параграфов, переходы на схему. */
(function () {
  'use strict';
  var A = window.ATF;
  var B = A.blocks = {};
  var SVGNS = 'http://www.w3.org/2000/svg';
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  B.reduced = function () { return mqReduce.matches; };
  B.$ = function (id) { return document.getElementById(id); };
  B.ms = function (name) { return A.ms(name); };
  B.say = function (msg) { if (A.app && A.app.announce) A.app.announce(msg); };

  /* Элемент: h('button', {class:'sb', text:'…', onclick: fn, 'aria-pressed':'false'}, [детки]) */
  function make(el, attrs, kids) {
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  B.h = function (tag, attrs, kids) { return make(document.createElement(tag), attrs, kids); };
  B.s = function (tag, attrs, kids) { return make(document.createElementNS(SVGNS, tag), attrs, kids); };

  /* Анимация через WAAPI (только transform/opacity). При «меньше движения» — сразу конечный кадр. */
  B.anim = function (el, frames, opts) {
    if (B.reduced() || !el.animate) return Promise.resolve();
    var a = el.animate(frames, Object.assign({ easing: 'cubic-bezier(.22,1,.36,1)', fill: 'none' }, opts));
    return a.finished ? a.finished.catch(function () {}) : new Promise(function (r) { a.onfinish = r; });
  };
  B.wait = function (ms) { return new Promise(function (r) { setTimeout(r, B.reduced() ? 0 : ms); }); };

  /* Подписи внутри SVG держат экранный размер: --u = единиц viewBox на 1 px экрана (не меньше 1, не больше 1.7). */
  B.fit = function (svg) {
    function upd() {
      var vb = svg.viewBox.baseVal, w = svg.getBoundingClientRect().width;
      if (!vb || !w) return;
      var u = Math.max(1, Math.min(1.7, vb.width / w));
      svg.style.setProperty('--u', u.toFixed(3));
    }
    upd();
    if (window.ResizeObserver) new ResizeObserver(upd).observe(svg); else window.addEventListener('resize', upd);
    return svg;
  };

  /* Один раз, когда элемент впервые заметно показался на экране. */
  B.once = function (el, fn) {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); fn(); } });
    }, { threshold: 0.3 });
    io.observe(el);
  };

  /* «Вспышка» над точкой стенда: +30,5 кДж/моль, +1 АТФ… */
  B.popAt = function (stage, x, y, text, cls) {
    var r = stage.getBoundingClientRect();
    var p = B.h('span', { class: 'pop-up' + (cls ? ' ' + cls : ''), text: text, 'aria-hidden': 'true' });
    p.style.left = (x - r.left) + 'px'; p.style.top = (y - r.top) + 'px';
    stage.appendChild(p);
    var w = p.offsetWidth; p.style.marginLeft = (-w / 2) + 'px';
    B.anim(p, [
      { transform: 'translateY(6px) scale(.8)', opacity: 0 },
      { transform: 'translateY(-14px) scale(1)', opacity: 1, offset: .25 },
      { transform: 'translateY(-40px) scale(1)', opacity: 0 }
    ], { duration: 1400 }).then(function () { p.remove(); });
    if (B.reduced()) setTimeout(function () { p.remove(); }, 1400);
  };
  /* Точка SVG → координаты экрана */
  B.pt = function (svg, x, y) {
    var m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
    var p = svg.createSVGPoint(); p.x = x; p.y = y; p = p.matrixTransform(m);
    return { x: p.x, y: p.y };
  };
  B.shake = function (el) {
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    setTimeout(function () { el.classList.remove('shake'); }, 400);
  };

  /* ───────── Подсветка места на стенде (переход из теста) ───────── */
  var ring = null, ringT = 0, backBtn = null, backTo = null;
  function clearSpot() { clearTimeout(ringT); if (ring) { ring.remove(); ring = null; } }
  function hideBack() { if (backBtn) { backBtn.remove(); backBtn = null; } }
  B.spot = function (el, returnTo, label) {
    if (!el) return;
    clearSpot();
    el.scrollIntoView({ behavior: B.reduced() ? 'auto' : 'smooth', block: 'center' });
    backTo = returnTo || null;
    if (backTo && !backBtn) {
      backBtn = B.h('button', { type: 'button', class: 'back-q', text: '← ' + (label || 'к вопросу') });
      backBtn.addEventListener('click', function () {
        var t = backTo; hideBack(); clearSpot();
        if (t) { t.scrollIntoView({ behavior: B.reduced() ? 'auto' : 'smooth', block: 'center' }); var f = t.querySelector('button:not(:disabled), a'); if (f) f.focus({ preventScroll: true }); }
      });
      document.body.appendChild(backBtn);
    }
    /* рамка рисуется, когда прокрутка закончилась */
    setTimeout(function () {
      var r = el.getBoundingClientRect(), pad = 8;
      ring = B.h('div', { class: 'spot-ring', 'aria-hidden': 'true' });
      ring.style.left = (r.left + window.scrollX - pad) + 'px'; ring.style.top = (r.top + window.scrollY - pad) + 'px';
      ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
      document.body.appendChild(ring);
      B.anim(ring, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none', offset: .3 }, { opacity: .55 }, { opacity: 1 }],
        { duration: 1400, iterations: 2 });
      ringT = setTimeout(clearSpot, 6000);
      var f = el.matches && el.matches('button, a, input, [tabindex]') ? el : el.querySelector && el.querySelector('button:not(:disabled), input, [tabindex="0"]');
      if (f) f.focus({ preventScroll: true });
    }, B.reduced() ? 50 : 700);
  };
  B.backVisible = function () { return !!backBtn; };
  /* вернулся к тесту сам — кнопка «к вопросу» больше не нужна */
  if ('IntersectionObserver' in window) {
    var qz = B.$('quiz');
    if (qz) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && backBtn && !ring) hideBack(); });
    }, { threshold: 0.35 }).observe(qz);
  }

  /* ───────── Переход на станцию схемы ───────── */
  B.goMap = function (id) {
    var hero = document.querySelector('.hero');
    var smooth = !B.reduced();
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    var tries = 0;
    (function waitTop() {
      if (window.scrollY > 4 && tries++ < 60) { setTimeout(waitTop, 50); return; }
      if (A.app) { A.app.stopAuto(); A.app.jumpTo(id); }
      var st = document.querySelector('#map .st[data-id="' + id + '"]');
      if (st && st.focus) st.focus({ preventScroll: true });
      else if (hero) hero.focus && hero.focus();
    })();
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-goto]');
    if (b) { e.preventDefault(); B.goMap(b.dataset.goto); }
  });

  /* ───────── Читатель ушёл с первого экрана → body.away ───────── */
  var hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { document.body.classList.toggle('away', !e.isIntersecting); });
    }, { rootMargin: '-35% 0px -35% 0px' }).observe(hero);
  }

  /* ───────── «К схеме» вместо кнопок плеера, пока читатель у параграфов ───────── */
  var ctrl = B.$('ctrl');
  if (ctrl) {
    var toMap = B.h('button', { type: 'button', class: 'btn btn--ghost btn--tomap', text: 'К схеме ↑' });
    toMap.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: B.reduced() ? 'auto' : 'smooth' });
      var st = document.querySelector('#map .st.cur'); if (st && st.focus) setTimeout(function () { st.focus({ preventScroll: true }); }, 400);
    });
    ctrl.insertBefore(toMap, ctrl.firstChild);
  }

  /* ───────── Линия параграфов: какая станция сейчас ───────── */
  var rail = document.querySelector('.rail');
  var links = Array.prototype.slice.call(document.querySelectorAll('.rail__list a'));
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
  /* на планшете и телефоне линия свёрнута в кнопку «§41 · Гликолиз ▾» */
  var tgl = B.h('button', { type: 'button', class: 'rail__toggle', 'aria-expanded': 'false', 'aria-controls': 'railList' }, [B.h('i'), B.h('span', { text: '§40 · АТФ' })]);
  var list = rail && rail.querySelector('.rail__list');
  if (list) { list.id = 'railList'; rail.insertBefore(tgl, list); }
  function railOpen(v) { if (!rail) return; rail.classList.toggle('open', v); tgl.setAttribute('aria-expanded', String(v)); }
  tgl.addEventListener('click', function () { railOpen(!rail.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (rail && rail.classList.contains('open') && !rail.contains(e.target)) railOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && rail && rail.classList.contains('open')) { railOpen(false); tgl.focus(); } });
  function setCur(id) {
    links.forEach(function (a) { if (byId[id] === a) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    var a = byId[id]; if (!a) return;
    tgl.lastChild.textContent = a.querySelector('b').textContent + ' · ' + a.querySelector('span').textContent;
    tgl.style.setProperty('--bc', getComputedStyle(a.parentNode).getPropertyValue('--bc'));
  }
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && byId[e.target.id]) setCur(e.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(byId).forEach(function (id) { var s = B.$(id); if (s) spy.observe(s); });
  }
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = B.$(a.getAttribute('href').slice(1)); if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: B.reduced() ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', a.getAttribute('href'));
      setCur(t.id); railOpen(false);
      var h = t.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    });
  });
})();
