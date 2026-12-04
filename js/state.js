/* АТФ-Экспресс — состояние и расчёты (без DOM). */
(function () {
  'use strict';
  var A = window.ATF;

  var state = {
    route: null,        // null | 'aerobic' | 'lactic' | 'alcohol'
    idx: 0,             // индекс станции в текущем маршруте
    model: 'school',    // 'school' | 'modern'
    autoplay: false,
    busy: false,        // поезд в пути
    projector: false,
    focus: null,        // фильтр потоков: null | 'matter' | 'e' | 'h' | 'atp'
    reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  /* Список станций маршрута; до выбора — общий участок. */
  function ids(route) {
    return route ? A.routes[route].ids : A.commonIds;
  }
  function currentId() { return ids(state.route)[state.idx]; }

  /* Баланс АТФ после станции idx маршрута. */
  function balance(route, idx, model) {
    var list = ids(route), sum = 0;
    for (var i = 0; i <= idx && i < list.length; i++) sum += A.stations[list[i]].delta;
    var last = list[idx];
    if (last === 'S7' && model === 'modern') return { num: A.totals.modern.aerobic.num, text: '≈30–32' };
    return { num: sum, text: String(sum).replace('-', '−') };
  }

  function deltaText(id, model) {
    var s = A.stations[id];
    if (id === 'S7' && model === 'modern') return s.deltaModern;
    if (s.delta > 0) return '+' + s.delta;
    if (s.delta < 0) return '−' + Math.abs(s.delta);
    return '0';
  }

  function subText(id, model) {
    var s = A.stations[id];
    return (id === 'S7' && model === 'modern') ? s.subModern : s.sub;
  }

  /* К какому маршруту относится станция, если по ней кликнули вне текущего. */
  function routeFor(id, current) {
    if (id === 'F1') return 'lactic';
    if (id === 'F2') return 'alcohol';
    if (/^S[4-7]$/.test(id)) return 'aerobic';
    return current;
  }

  function totalShort(route, model) {
    if (!route) return model === 'modern' ? '≈30–32 / 2' : '38 / 2';
    if (route === 'aerobic') return model === 'modern' ? '≈30–32' : '38';
    return '2';
  }

  /* Мини-шина событий. */
  var subs = {};
  function on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); }
  function emit(ev, data) { (subs[ev] || []).forEach(function (fn) { fn(data); }); }

  /* Длительности берём из tokens.css. */
  function ms(name) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    var n = parseFloat(v);
    if (isNaN(n)) return 0;
    return /ms$/.test(v) ? n : n * 1000;
  }

  /* [[ключ|текст]] → <span class="kw"> */
  function rich(str) {
    var esc = String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc.replace(/\[\[([a-z0-9]+)\|([^\]]+)\]\]/g, function (_, k, t) {
      return '<span class="kw" data-kw="' + k + '" tabindex="0">' + t + '</span>';
    });
  }
  function plain(str) { return String(str).replace(/\[\[[a-z0-9]+\|([^\]]+)\]\]/g, '$1'); }

  A.state = state;
  A.ids = ids;
  A.currentId = currentId;
  A.balance = balance;
  A.deltaText = deltaText;
  A.subText = subText;
  A.routeFor = routeFor;
  A.totalShort = totalShort;
  A.on = on;
  A.emit = emit;
  A.ms = ms;
  A.rich = rich;
  A.plain = plain;
})();
