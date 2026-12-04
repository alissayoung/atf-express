/* АТФ-Экспресс — интерфейс первого экрана: табло, карточка, развилка, автопоказ, эффекты. */
(function () {
  'use strict';
  var A = window.ATF, S = A.state, M = A.map;
  var $ = function (id) { return document.getElementById(id); };
  var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };

  var svg = $('map'), stage = $('stage'), fork = $('fork'), fx = $('fx');
  var mqMobile = window.matchMedia(A.mobileQuery);
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var shown = { num: 0, text: '0' };   // что сейчас на табло

  /* Все отложенные эффекты принадлежат «поколению» gen: любое новое действие их отменяет. */
  var gen = 0, fxTimers = [], fxAnims = [], meterRaf = 0;
  var autoTimer = null, autoRun = 0, forkReturn = null;
  var kwHover = null, kwFocus = null, kwTap = null, kwTapT = 0;

  var LEAD = 'Проедь вместе с [[glucose|глюкозой]] по линиям клетки и посмотри, где появляется [[atp|АТФ]] и что меняется [[fork|без кислорода]].';

  function later(fn, ms) {
    var g = gen, t = setTimeout(function () { if (g === gen) fn(); }, ms);
    fxTimers.push(t);
  }
  function cancelFx() {
    gen++;
    fxTimers.forEach(clearTimeout); fxTimers = [];
    fxAnims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); fxAnims = [];
    while (fx.firstChild) fx.removeChild(fx.firstChild);
    cancelAnimationFrame(meterRaf);
  }

  /* ───────── Табло ───────── */
  function renderBoard() {
    var list = A.ids(S.route), id = list[S.idx];
    $('totalVal').textContent = A.totalShort(S.route, S.model);

    var chip = $('routeChip');
    chip.classList.toggle('set', !!S.route);
    chip.style.setProperty('--rc', S.route ? 'var(--' + A.routes[S.route].line + ')' : '');
    $('routeName').textContent = S.route ? A.routes[S.route].name : 'у развилки';
    chip.setAttribute('aria-label', (S.route ? 'Маршрут: ' + A.routes[S.route].name : 'Маршрут не выбран') + '. Открыть развилку');

    var ol = $('mini'), ae = document.activeElement;
    var focusId = ae && ae.classList && ae.classList.contains('mini__b') ? ae.dataset.id : null;
    ol.innerHTML = '';
    var total = S.route ? list.length : list.length + 1;
    list.forEach(function (sid, i) {
      var s = A.stations[sid], li = document.createElement('li');
      li.style.setProperty('--c', 'var(--' + s.line + ')');
      if (i < S.idx) li.className = 'done';
      if (i === S.idx) li.className = 'cur';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'mini__b'; b.dataset.id = sid;
      b.setAttribute('aria-label', 'Станция ' + (i + 1) + ' из ' + total + ': ' + s.name);
      if (i === S.idx) b.setAttribute('aria-current', 'step');
      b.innerHTML = '<i></i>';
      li.appendChild(b); ol.appendChild(li);
    });
    if (!S.route) {
      var li = document.createElement('li'), b = document.createElement('button');
      li.style.setProperty('--c', 'var(--ink-2)');
      b.type = 'button'; b.className = 'mini__b mini__b--q'; b.dataset.id = 'fork';
      b.setAttribute('aria-label', 'Дальше — развилка: хватает ли кислорода?');
      b.innerHTML = '<i></i>';
      li.appendChild(b); ol.appendChild(li);
    }
    if (focusId) {
      var nb = ol.querySelector('[data-id="' + focusId + '"]') || ol.querySelector('[aria-current]');
      if (nb) nb.focus({ preventScroll: true });
    }
    $('miniNow').textContent = (S.idx + 1) + '/' + total + ' · ' + A.stations[id].name;

    var atEnd = S.route && S.idx === list.length - 1;
    $('nextTxt').textContent = atEnd ? 'Заново' : 'Далее';
    $('nextIco').querySelector('use').setAttribute('href', atEnd ? '#i-restart' : '#i-right');
    $('prevBtn').disabled = S.idx === 0;
    if (!$('totalPop').hidden) renderTotal();
  }

  function setMeter(bal, animate) {
    var el = $('atpNow'), from = shown.num, to = bal.num;
    cancelAnimationFrame(meterRaf);
    shown = { num: bal.num, text: bal.text };
    if (!animate || S.reduced || from === to) { el.textContent = bal.text; return; }
    var t0 = performance.now(), dur = A.ms('--t-count');
    (function tick(now) {
      var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      el.textContent = t < 1 ? String(Math.round(from + (to - from) * e)).replace('-', '−') : bal.text;
      if (t < 1) meterRaf = requestAnimationFrame(tick);
    })(t0);
    var m = el.parentNode;
    if (m.animate) fxAnims.push(m.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' }));
  }

  function setDelta(id, show) {
    var d = $('atpDelta'), s = A.stations[id];
    d.className = 'meter__delta';
    if (!show) { d.textContent = ''; return; }
    d.textContent = A.deltaText(id, S.model);
    d.classList.add(s.delta > 0 ? 'plus' : s.delta < 0 ? 'minus' : 'zero');
    void d.offsetWidth;
    d.classList.add('on');
  }

  /* ───────── Карточка станции ───────── */
  function renderCard(swap) {
    var id = A.currentId(), s = A.stations[id], card = $('card');
    var bal = A.balance(S.route, S.idx, S.model), dt = A.deltaText(id, S.model);
    card.style.setProperty('--c', 'var(--' + s.line + ')');
    $('cBadge').textContent = A.lines[s.line].short;
    $('cBadge2').textContent = A.lines[s.line].name + ' · ' + s.par;
    $('cName').textContent = s.name;
    $('cTitle').textContent = s.name;
    $('cDeltaS').textContent = dt === '0' ? '0 АТФ' : dt;
    $('cCargo').textContent = s.cap;
    $('cWhere').textContent = s.where;
    $('cIo').innerHTML = A.rich(s.io);
    var cd = $('cDelta');
    cd.textContent = (dt === '0' ? '0' : dt) + ' АТФ';
    cd.className = 'card__delta' + (s.delta > 0 ? ' plus' : s.delta < 0 ? ' minus' : '');
    var balNote = id === 'S3' ? ' <span>(4 получено − 2 вложено)</span>' : '';
    $('cBal').innerHTML = 'Баланс: <b>' + bal.text + '</b>' + balNote;
    $('cTip').innerHTML = A.rich(s.tip);
    if (swap && !S.reduced) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
    /* слово под фокусом могло исчезнуть вместе со старой карточкой */
    if (kwFocus && !(document.activeElement && document.activeElement.classList.contains('kw'))) kwFocus = null;
    kwApply();
  }

  /* ───────── Итог (поповер) ───────── */
  function renderTotal() {
    var T = A.totals, m = T[S.model], ae = m.aerobic, fe = T.ferment;
    function table(cap, line, data, cur) {
      var h = '<table class="tt' + (cur ? ' is-cur' : '') + '" style="--c:var(--' + line + ')"><caption><i></i>' + cap + '</caption><tbody>';
      data.rows.forEach(function (r) { h += '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; });
      h += '<tr class="sum"><td>Итого</td><td>' + data.sum + ' АТФ</td></tr></tbody></table>';
      return h;
    }
    var html = table('С кислородом', 'l3', ae, S.route === 'aerobic');
    html += '<p class="pop__note">' + m.note + '</p>';
    html += table('Без кислорода (брожение)', 'lf', fe, S.route === 'lactic' || S.route === 'alcohol');
    html += '<p class="pop__note">' + fe.note + '</p>';
    $('totalBody').innerHTML = html;
    document.querySelectorAll('.seg__b').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.model === S.model)); });
  }
  function toggleTotal(open) {
    var btn = $('totalBtn'), pop = $('totalPop');
    if (open === undefined) open = pop.hidden;
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) { renderTotal(); closeFork(false); }
  }
  function setModel(m) {
    if (m !== 'school' && m !== 'modern') return;
    cancelFx();
    S.model = m;
    renderTotal(); renderBoard(); renderCard(false);
    M.update();
    setMeter(A.balance(S.route, S.idx, S.model), false);
    if (A.currentId() === 'S7') setDelta('S7', true);
    announce(A.totals[m].label + ': с кислородом ' + A.totals[m].aerobic.sum + ' АТФ, без кислорода 2 АТФ.');
  }

  /* ───────── Голос для скринридера (одна область) ───────── */
  var liveT;
  function announce(msg) {
    var live = $('live');
    clearTimeout(liveT);
    live.textContent = '';
    liveT = setTimeout(function () { live.textContent = msg; }, 60);
  }
  function arrivalMsg() {
    var list = A.ids(S.route), id = list[S.idx], s = A.stations[id];
    var num = S.route ? (S.idx + 1) + ' из ' + list.length : String(S.idx + 1);
    return 'Станция ' + num + ': ' + s.name + '. ' + A.plain(s.io) + '. АТФ: ' + A.balance(S.route, S.idx, S.model).text + '.';
  }

  /* ───────── Эффекты: монеты АТФ ───────── */
  function canAnimate() { return !S.reduced && !!document.body.animate; }
  function meterPoint() { var r = $('atpNow').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function flyCoins(n, from, to, delay) {
    if (!canAnimate()) return 0;
    var dur = A.ms('--t-coin'), step = 80;
    for (var i = 0; i < n; i++) {
      var c = document.createElement('i');
      c.className = 'coin';
      fx.appendChild(c);
      var jx = (i - (n - 1) / 2) * 10, mx = (from.x + to.x) / 2 + jx * 2, my = Math.min(from.y, to.y) - 70 - i * 4;
      var an = c.animate([
        { transform: 'translate(' + (from.x + jx) + 'px,' + from.y + 'px) scale(.3)', opacity: 0 },
        { transform: 'translate(' + (from.x + jx) + 'px,' + (from.y - 24) + 'px) scale(1)', opacity: 1, offset: .18 },
        { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1)', opacity: 1, offset: .55 },
        { transform: 'translate(' + to.x + 'px,' + to.y + 'px) scale(.55)', opacity: .9 }
      ], { duration: dur + 220, delay: (delay || 0) + i * step, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'both' });
      an.onfinish = an.oncancel = (function (c) { return function () { c.remove(); }; })(c);
      fxAnims.push(an);
    }
    return (delay || 0) + dur + 220 + (n - 1) * step;
  }
  function burst(text, at, minus) {
    if (!canAnimate()) return;
    var b = document.createElement('span');
    b.className = 'burst' + (minus ? ' minus' : '');
    b.textContent = text;
    fx.appendChild(b);
    var an = b.animate([
      { transform: 'translate(' + at.x + 'px,' + (at.y - 30) + 'px) translate(-50%,-50%) scale(.6)', opacity: 0 },
      { transform: 'translate(' + at.x + 'px,' + (at.y - 52) + 'px) translate(-50%,-50%) scale(1)', opacity: 1, offset: .25 },
      { transform: 'translate(' + at.x + 'px,' + (at.y - 70) + 'px) translate(-50%,-50%) scale(1)', opacity: 1, offset: .75 },
      { transform: 'translate(' + at.x + 'px,' + (at.y - 84) + 'px) translate(-50%,-50%) scale(1)', opacity: 0 }
    ], { duration: 1500, easing: 'ease-out', fill: 'both' });
    an.onfinish = an.oncancel = function () { b.remove(); };
    fxAnims.push(an);
  }

  function arrivalFx(id, prevBal) {
    var bal = A.balance(S.route, S.idx, S.model), t = M.trainClient(), m = meterPoint();
    var s = A.stations[id];
    if (s.delta < 0) {
      setMeter(bal, true);
      flyCoins(Math.abs(s.delta), m, t, 0);
      burst(A.deltaText(id, S.model) + ' АТФ', t, true);
    } else if (s.delta > 0) {
      var wait = flyCoins(id === 'S7' ? 6 : s.delta, t, m, 120);
      if (id === 'S7' || id === 'S3') burst(A.deltaText(id, S.model) + ' АТФ', t);
      if (wait) later(function () { setMeter(bal, true); }, Math.max(0, wait - 260));
      else setMeter(bal, false);
    } else {
      setMeter(bal, prevBal !== bal.num);
    }
    setDelta(id, true);
    if (id === 'S4') M.puff('S4', 2);
    if (id === 'S5') M.puff('S5', 4);
    if (id === 'F2') M.puff('F2', 2);
  }

  /* ───────── Видимость на телефоне ───────── */
  function ensureVisible(p) {
    if (!M.isMobile() || !p) return;
    var top = $('board').getBoundingClientRect().bottom + 24;
    var bottom = $('card').getBoundingClientRect().top - 24;
    var dy = 0;
    if (p.y < top) dy = p.y - top - 40;
    else if (p.y > bottom) dy = p.y - bottom + 60;
    if (dy) window.scrollBy({ top: dy, behavior: S.reduced ? 'auto' : 'smooth' });
  }
  function showTrainSoon() { requestAnimationFrame(function () { ensureVisible(M.trainClient()); }); }

  /* ───────── Движение по маршруту ───────── */
  function refresh(swap) { M.update(); renderBoard(); renderCard(swap); }
  function hideCta() { var c = $('cta'); if (!c.hidden) c.hidden = true; }

  /* Мгновенная постановка на станцию (назад, прыжок, сброс). */
  function park(newIdx) {
    cancelFx();
    S.idx = newIdx;
    M.parkAt(A.currentId());
    refresh(true);
    setMeter(A.balance(S.route, S.idx, S.model), false);
    setDelta(A.currentId(), false);
    showTrainSoon();
  }

  function go(newIdx, animate) {
    var list = A.ids(S.route), from = list[S.idx], to = list[newIdx];
    if (!to) return Promise.resolve();
    hideCta();
    if (!animate || newIdx !== S.idx + 1) {
      park(newIdx);
      announce(arrivalMsg());
      return Promise.resolve();
    }
    cancelFx();
    var prevBal = A.balance(S.route, S.idx, S.model).num, g = gen;
    S.busy = true;
    ensureVisible(M.stationClient(to));
    return M.travel(from, to).then(function () {
      S.busy = false;
      S.idx = newIdx;          // станция меняется всегда; эффекты — только если их не отменили
      refresh(true);
      if (g === gen) {
        M.setCargo(A.stations[to].cargo, true);
        arrivalFx(to, prevBal);
      } else {
        setMeter(A.balance(S.route, S.idx, S.model), false);
        setDelta(to, true);
      }
      announce(arrivalMsg());
    }, function () { S.busy = false; });
  }

  function next() {
    if (S.busy) return Promise.resolve('busy');
    closeFork(false);
    var list = A.ids(S.route);
    if (!S.route && S.idx === list.length - 1) { openFork(); return Promise.resolve('fork'); }
    if (S.route && S.idx === list.length - 1) { restart(); return Promise.resolve('end'); }
    return go(S.idx + 1, true);
  }
  function prev() {
    if (S.busy || S.idx === 0) return;
    closeFork(false);
    go(S.idx - 1, false);
  }
  function restart() {
    stopAuto();
    S.route = null;
    park(0);
    announce('Маршрут сброшен. ' + arrivalMsg());
  }
  function jumpTo(id) {
    if (S.busy) return;
    if (id === 'fork') { openFork($('mini').querySelector('[data-id="fork"]')); return; }
    closeFork(false);
    if (id === A.currentId()) { M.kick(); return; }
    var r = A.routeFor(id, S.route);
    if (r !== S.route) {
      var i = A.ids(r).indexOf(id), fromS3 = i === 3 && S.idx === 2;
      S.route = r;
      if (fromS3) { M.update(); renderBoard(); go(i, true); return; }
      go(i, false);
      return;
    }
    var j = A.ids(S.route).indexOf(id);
    if (j >= 0) go(j, j === S.idx + 1);
  }

  /* ───────── Развилка ───────── */
  function placeFork() {
    if (fork.hidden) return;
    var p = M.stationClient('S3'), r = stage.getBoundingClientRect();
    var fw = fork.offsetWidth, fh = fork.offsetHeight;
    var x = p.x - r.left, y = p.y - r.top;
    fork.classList.remove('below');
    if (M.isMobile() || x + 44 + fw > r.width - 12) {
      var left = Math.max(16, Math.min(x - 30, r.width - fw - 16));
      fork.style.left = left + 'px';
      fork.style.top = (y + 34) + 'px';
      fork.classList.add('below');
      fork.style.setProperty('--arrow-x', Math.max(12, x - left - 7) + 'px');
    } else {
      var top = Math.max(8, Math.min(y - 46, r.height - fh - 8));
      fork.style.left = (x + 44) + 'px';
      fork.style.top = top + 'px';
      fork.style.setProperty('--arrow-y', Math.max(14, y - top - 7) + 'px');
    }
  }
  function showStep(n) {
    fork.querySelector('[data-step="1"]').hidden = n !== 1;
    fork.querySelector('[data-step="2"]').hidden = n !== 2;
    fork.setAttribute('aria-labelledby', n === 1 ? 'forkQ' : 'forkQ2');
    placeFork();
    var b = fork.querySelector('[data-step="' + n + '"] .fork__b');
    b.focus({ preventScroll: true });
    if (M.isMobile()) {
      var br = b.getBoundingClientRect(), lim = $('card').getBoundingClientRect().top - 16;
      if (br.bottom > lim) window.scrollBy({ top: br.bottom - lim, behavior: S.reduced ? 'auto' : 'smooth' });
    }
  }
  function openFork(trigger) {
    stopAuto();
    toggleTotal(false);
    if (fork.hidden) {
      var a = trigger || document.activeElement;
      forkReturn = a && a !== document.body && !fork.contains(a) ? a : $('nextBtn');
    }
    fork.hidden = false;
    placeFork();
    if (M.isMobile()) {
      /* S3 — сразу под табло, развилка — под ней: видно и станцию, и вопрос */
      var sy = M.stationClient('S3').y, want = $('board').getBoundingClientRect().bottom + 56;
      if (Math.abs(sy - want) > 8) window.scrollBy({ top: sy - want, behavior: 'auto' });
    }
    showStep(1);
    announce('Развилка. Хватает кислорода?');
  }
  function closeFork(restoreFocus) {
    if (fork.hidden) return;
    var inside = fork.contains(document.activeElement);
    fork.hidden = true;
    if (restoreFocus || inside) {
      var t = forkReturn && document.contains(forkReturn) && forkReturn.offsetParent !== null ? forkReturn : $('nextBtn');
      t.focus({ preventScroll: true });
    }
  }
  function choose(c) {
    if (c === 'no') { showStep(2); announce('Кислорода мало. Кто сбраживает?'); return; }
    if (c === 'back') { showStep(1); return; }
    if (!has(A.routes, c)) return;
    forkReturn = $('nextBtn');
    closeFork(false);
    $('nextBtn').focus({ preventScroll: true });
    S.route = c;
    if (S.idx < 2) { refresh(false); announce('Маршрут: ' + A.routes[c].name + '.'); return; }
    if (S.idx > 2) park(2); else refresh(false);
    go(3, true);
  }

  /* ───────── Автопоказ: один цикл на сеанс ───────── */
  function setPlayUi() {
    var b = $('playBtn');
    b.setAttribute('aria-pressed', String(S.autoplay));
    b.setAttribute('aria-label', S.autoplay ? 'Остановить автопоказ' : 'Автопоказ');
    $('playIco').querySelector('use').setAttribute('href', S.autoplay ? '#i-pause' : '#i-play');
    $('playTxt').textContent = S.autoplay ? 'Пауза' : 'Автопоказ';
  }
  function stopAuto() { S.autoplay = false; autoRun++; clearTimeout(autoTimer); setPlayUi(); }
  function autoStep(run) {
    if (!S.autoplay || run !== autoRun) return;
    var list = A.ids(S.route);
    if (S.route && S.idx === list.length - 1) { stopAuto(); announce('Конец маршрута.'); return; }
    next().then(function (r) {
      if (r === 'fork' || !S.autoplay || run !== autoRun) return;
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () { autoStep(run); }, r === 'busy' ? 200 : A.ms('--t-dwell'));
    });
  }
  function toggleAuto() {
    if (S.autoplay) { stopAuto(); return; }
    var list = A.ids(S.route);
    if (S.route && S.idx === list.length - 1) restart();
    S.autoplay = true; autoRun++; setPlayUi();
    autoStep(autoRun);
  }

  /* ───────── Проектор ───────── */
  function toggleProjector() {
    S.projector = !S.projector;
    document.body.classList.toggle('projector', S.projector);
    $('projBtn').setAttribute('aria-pressed', String(S.projector));
    stopAuto();
    requestAnimationFrame(function () { M.layout(); placeFork(); kwApply(); });
  }

  /* ───────── Потоки (легенда-фильтр) ───────── */
  function setFocus(f) {
    if (f && ['matter', 'e', 'h', 'atp'].indexOf(f) < 0) return;
    S.focus = S.focus === f ? null : f;
    document.querySelectorAll('.chip[data-flow]').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.flow === S.focus)); });
    M.update();
    if (S.focus) M.kick();
    $('atpNow').parentNode.classList.toggle('kw-hl', S.focus === 'atp');
  }

  /* ───────── «Цветные слова»: наведение, фокус и касание — раздельно ───────── */
  function kwApply() {
    var k = kwFocus || kwHover || kwTap;
    M.highlight(k, !!k);
    document.querySelectorAll('.kw').forEach(function (n) { n.classList.toggle('on', !!k && n.dataset.kw === k); });
    document.querySelectorAll('[data-k]').forEach(function (n) {
      if (n.closest('svg')) return;
      var ks = (n.getAttribute('data-k') || '').split(' ');
      n.classList.toggle('kw-hl', (!!k && ks.indexOf(k) >= 0) || (ks.indexOf('atp') >= 0 && S.focus === 'atp'));
    });
  }

  /* ───────── Сборка и события ───────── */
  function buildMap() { M.build(svg, mqMobile.matches); }

  function bind() {
    $('lead').innerHTML = A.rich(LEAD);
    $('cta').addEventListener('click', function () { next(); $('nextBtn').focus({ preventScroll: true }); });
    $('nextBtn').addEventListener('click', function () { if (S.autoplay) stopAuto(); next(); });
    $('prevBtn').addEventListener('click', function () { stopAuto(); prev(); });
    $('playBtn').addEventListener('click', toggleAuto);
    $('projBtn').addEventListener('click', toggleProjector);
    $('routeChip').addEventListener('click', function () { if (!S.busy) openFork(this); });
    $('totalBtn').addEventListener('click', function (e) { e.stopPropagation(); toggleTotal(); });
    $('totalPop').addEventListener('click', function (e) {
      e.stopPropagation();
      var b = e.target.closest('.seg__b'); if (b) setModel(b.dataset.model);
    });
    $('mini').addEventListener('click', function (e) {
      var b = e.target.closest('.mini__b'); if (!b) return;
      stopAuto(); jumpTo(b.dataset.id);
    });
    $('cardToggle').addEventListener('click', function () {
      var c = $('card'), open = !c.classList.contains('open');
      c.classList.toggle('open', open);
      this.setAttribute('aria-expanded', String(open));
    });
    fork.addEventListener('click', function (e) {
      var b = e.target.closest('[data-choice]'); if (b) choose(b.dataset.choice);
    });
    document.querySelectorAll('.chip[data-flow]').forEach(function (c) {
      c.addEventListener('click', function () { setFocus(c.dataset.flow); });
    });

    svg.addEventListener('click', function (e) {
      var st = e.target.closest('.st'); if (!st) return;
      stopAuto(); jumpTo(st.dataset.id);
    });
    svg.addEventListener('keydown', function (e) {
      var st = e.target.closest && e.target.closest('.st');
      if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); stopAuto(); jumpTo(st.dataset.id); }
    });

    document.addEventListener('click', function (e) {
      if (!$('totalPop').hidden && !e.target.closest('.total')) toggleTotal(false);
      if (!fork.hidden && !e.target.closest('#fork') && !e.target.closest('#nextBtn') && !e.target.closest('#routeChip') && !e.target.closest('.st') && !e.target.closest('.mini__b')) closeFork(false);
      /* касание «цветного слова» на телефоне — подсветить на 2,5 с */
      var k = e.target.closest && e.target.closest('.kw');
      if (k) {
        kwTap = k.dataset.kw; clearTimeout(kwTapT);
        kwTapT = setTimeout(function () { kwTap = null; kwApply(); }, 2500);
        kwApply();
      }
    });

    document.addEventListener('mouseover', function (e) { var k = e.target.closest && e.target.closest('.kw'); if (k) { kwHover = k.dataset.kw; kwApply(); } });
    document.addEventListener('mouseout', function (e) { var k = e.target.closest && e.target.closest('.kw'); if (k) { kwHover = null; kwApply(); } });
    document.addEventListener('focusin', function (e) { var k = e.target.closest && e.target.closest('.kw'); kwFocus = k ? k.dataset.kw : null; kwApply(); });
    document.addEventListener('focusout', function (e) { if (e.target.closest && e.target.closest('.kw')) { kwFocus = null; kwApply(); } });

    document.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'Escape') {
        if (!fork.hidden) { closeFork(true); return; }
        if (!$('totalPop').hidden) { toggleTotal(false); $('totalBtn').focus(); return; }
      }
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      /* горячие клавиши не работают, пока открыта развилка или итог */
      if (!fork.hidden || !$('totalPop').hidden) return;
      /* читатель ушёл вниз, к параграфам: стрелки и PageUp/PageDown работают как обычно */
      if (document.body.classList.contains('away')) return;
      var fwd = e.key === 'ArrowRight' || (S.projector && e.key === 'PageDown');
      var back = e.key === 'ArrowLeft' || (S.projector && e.key === 'PageUp');
      if (fwd) { e.preventDefault(); stopAuto(); next(); }
      else if (back) { e.preventDefault(); stopAuto(); prev(); }
    });

    function onMq() {
      cancelFx();
      buildMap();       // если поезд был в пути, перегон завершится на новой карте
      renderBoard(); renderCard(false);
      setMeter(A.balance(S.route, S.idx, S.model), false);
      placeFork();
      if (S.focus) svg.setAttribute('data-focus', S.focus);
    }
    if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMq); else mqMobile.addListener(onMq);
    function onReduce() {
      S.reduced = mqReduce.matches;
      cancelFx();
      setMeter(A.balance(S.route, S.idx, S.model), false);
      if (S.reduced) M.stopMotion();
      M.update();
    }
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduce); else mqReduce.addListener(onReduce);

    var raf;
    function relayout() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { M.layout(); placeFork(); kwApply(); }); }
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(stage); else window.addEventListener('resize', relayout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  }

  /* Старт: S1, баланс 0, без автозапуска — в том числе при «меньше движения». */
  buildMap();
  bind();

  /* Прямые ссылки на состояние: ?route=aerobic&at=S5&model=modern&focus=e&fork=1&total=1&proj=1 */
  var q = new URLSearchParams(location.search), qr = q.get('route'), qa = q.get('at');
  if (q.get('model') === 'modern') S.model = 'modern';
  if (qr && has(A.routes, qr)) S.route = qr;
  if (qa && has(A.stations, qa)) {
    var qi = A.ids(S.route).indexOf(qa);
    if (qi < 0) { S.route = A.routeFor(qa, S.route); qi = A.ids(S.route).indexOf(qa); }
    if (qi >= 0) { S.idx = qi; $('cta').hidden = qi > 0; }
  }
  M.update();
  M.parkAt(A.currentId());
  renderBoard();
  renderCard(false);
  setMeter(A.balance(S.route, S.idx, S.model), false);
  setPlayUi();
  if (q.has('proj')) toggleProjector();
  if (q.get('focus')) setFocus(q.get('focus'));
  if (q.has('total')) toggleTotal(true);
  if (q.has('fork')) requestAnimationFrame(function () { openFork(); });
  else if (S.idx > 0) showTrainSoon();

  A.app = { next: next, prev: prev, jumpTo: jumpTo, openFork: openFork, choose: choose, restart: restart, setModel: setModel, toggleProjector: toggleProjector, setFocus: setFocus, announce: announce, stopAuto: stopAuto };
})();
