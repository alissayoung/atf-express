/* §41 — «Собери баланс гликолиза»: разложи фишки АТФ по фазам, и глюкоза расколется на 2 ПВК. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h, s = B.s;
  var root = B.$('st41'); if (!root) return;

  var SLOTS = [
    { id: 'prep', k: 'Подготовительная фаза', ans: -2, hint: 'В подготовительной фазе АТФ не появляются, а тратятся — на активацию глюкозы.' },
    { id: 'energ', k: 'Энергетическая фаза', ans: 4, hint: 'Энергетическая фаза даёт больше, чем потратили, — 4 АТФ.' },
    { id: 'net', k: 'Чистый выход', ans: 2, hint: 'Чистый выход — разница: получили 4, потратили 2.' }
  ];
  var TOKS = [4, 0, -2, 36, 2];
  function lbl(v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + ' АТФ'; }

  /* ── глюкоза ── */
  var svg = s('svg', { class: 'stand-svg glu', viewBox: '0 0 520 170', role: 'img', 'aria-labelledby': 'glu41t' });
  var title = s('title', { id: 'glu41t', text: 'Условная схема подсчёта атомов углерода: глюкоза, 6 C' });
  svg.appendChild(title);
  var XS = [80, 150, 220, 300, 370, 440], Y = 78;
  var midBond = s('line', { class: 'bond', x1: 220, y1: Y, x2: 300, y2: Y });
  svg.appendChild(midBond);
  var halves = [s('g', { class: 'half half--a' }), s('g', { class: 'half half--b' })];
  halves.forEach(function (g, hi) {
    var xs = XS.slice(hi * 3, hi * 3 + 3);
    g.appendChild(s('rect', { class: 'pvk pvk-box', x: xs[0] - 34, y: Y - 34, width: xs[2] - xs[0] + 68, height: 68, rx: 18 }));
    g.appendChild(s('line', { class: 'bond', x1: xs[0], y1: Y, x2: xs[2], y2: Y }));
    xs.forEach(function (x) {
      g.appendChild(s('circle', { class: 'c', cx: x, cy: Y, r: 22 }));
      g.appendChild(s('text', { class: 'c-t', x: x, y: Y, text: 'C' }));
    });
    g.appendChild(s('text', { class: 't-lbl pvk', x: xs[1], y: Y + 62, 'text-anchor': 'middle', text: 'ПВК · 3 C' }));
    var nd = s('g', { class: 'nadh' });
    nd.appendChild(s('rect', { x: xs[1] - 30, y: 4, width: 60, height: 22, rx: 11 }));
    nd.appendChild(s('text', { x: xs[1], y: 15, text: 'НАДН' }));
    g.appendChild(nd);
    svg.appendChild(g);
  });
  var gluLbl = s('text', { class: 't-lbl', x: 260, y: Y + 62, 'text-anchor': 'middle', text: 'глюкоза · 6 C' });
  svg.appendChild(gluLbl);

  /* ── ячейки и фишки ── */
  var tray = h('div', { class: 'tray', role: 'group', 'aria-label': 'Фишки АТФ' });
  var slotsBox = h('div', { class: 'slots' });
  var say = h('p', { class: 'say', text: 'Выбери фишку, потом ячейку. Подсказка: клетка сначала вкладывает, потом получает.' });
  var again = h('button', { type: 'button', class: 'sb', text: 'Собрать заново', hidden: true });
  var eq = h('p', { class: 'eq', hidden: true, text: 'Глюкоза (6 C) → 2 ПВК (по 3 C) + 2 НАДН; чистый выход — 2 АТФ' });

  var sel = null, place = {}, slotEls = {}, done = false;
  var tokEls = TOKS.map(function (v) {
    var b = h('button', { type: 'button', class: 'tok ' + (v > 0 ? 'tok--plus' : v < 0 ? 'tok--minus' : ''), 'aria-pressed': 'false', text: lbl(v) });
    b.dataset.v = v;
    b.addEventListener('click', function () { pick(b); });
    return b;
  });
  SLOTS.forEach(function (sl) {
    var val = h('span', { class: 'slot__v' });
    var b = h('button', { type: 'button', class: 'slot', 'aria-label': sl.k + ': пусто' }, [h('span', { class: 'slot__k', text: sl.k }), val]);
    b.addEventListener('click', function () { drop(sl.id); });
    slotEls[sl.id] = { el: b, val: val, def: sl };
    slotsBox.appendChild(b);
  });

  root.appendChild(svg);
  root.appendChild(slotsBox);
  root.appendChild(tray);
  root.appendChild(eq);
  root.appendChild(h('div', { class: 'sbar' }, [again]));
  root.appendChild(say);
  B.fit(svg);

  function renderTray() {
    tray.innerHTML = '';
    tokEls.forEach(function (t) {
      var inSlot = Object.keys(place).some(function (k) { return place[k] === t; });
      if (!inSlot) tray.appendChild(t);
    });
  }
  function renderSlot(id) {
    var o = slotEls[id], t = place[id];
    o.val.innerHTML = '';
    if (t) o.val.appendChild(h('span', { class: 'tok ' + t.className.replace(/\btok\b/, '').trim(), text: t.textContent, 'aria-hidden': 'true' }));
    o.el.setAttribute('aria-label', o.def.k + ': ' + (t ? t.textContent : 'пусто'));
  }
  function setReady() {
    Object.keys(slotEls).forEach(function (k) { slotEls[k].el.classList.toggle('ready', !!sel && !done); });
  }
  function pick(t) {
    if (done) return;
    if (sel === t) { t.setAttribute('aria-pressed', 'false'); sel = null; setReady(); return; }
    if (sel) sel.setAttribute('aria-pressed', 'false');
    sel = t; t.setAttribute('aria-pressed', 'true');
    say.className = 'say';
    say.textContent = 'Фишка ' + t.textContent + ' выбрана — теперь нажми ячейку.';
    setReady();
  }
  function drop(id) {
    if (done) return;
    var o = slotEls[id];
    if (o.el.classList.contains('right')) return;
    if (!sel) {
      if (place[id]) { delete place[id]; renderSlot(id); renderTray(); say.textContent = 'Фишка вернулась в лоток.'; }
      else say.textContent = 'Сначала выбери фишку внизу.';
      return;
    }
    o.el.classList.remove('wrong');
    place[id] = sel; sel.setAttribute('aria-pressed', 'false'); sel = null;
    renderSlot(id); renderTray(); setReady();
    if (SLOTS.every(function (sl) { return place[sl.id]; })) check();
    else {
      var left = SLOTS.filter(function (sl) { return !place[sl.id]; }).length;
      say.textContent = 'Осталось ячеек: ' + left + '.';
      var first = tray.querySelector('.tok'); if (first) first.focus();
    }
  }
  function check() {
    var wrong = [];
    SLOTS.forEach(function (sl) {
      var o = slotEls[sl.id], v = +place[sl.id].dataset.v;
      if (v === sl.ans) o.el.classList.add('right');
      else { o.el.classList.add('wrong'); B.shake(o.el); wrong.push(sl); }
    });
    if (!wrong.length) return win();
    var w = wrong[0], v = +place[w.id].dataset.v;
    var tip = v === 36 ? '36 АТФ — это кислородный этап, он идёт в митохондриях (§42).' : w.hint;
    say.className = 'say no';
    say.innerHTML = '<b>Не сходится: ' + w.k.toLowerCase() + '.</b> ' + tip;
    B.say('Не сходится. ' + tip);
    setTimeout(function () {
      wrong.forEach(function (sl) { delete place[sl.id]; renderSlot(sl.id); slotEls[sl.id].el.classList.remove('wrong'); });
      renderTray();
    }, B.reduced() ? 0 : 900);
  }
  function win() {
    done = true; setReady();
    tray.classList.add('spent');
    svg.classList.add('split');
    midBond.style.transition = 'opacity var(--t-mid)'; midBond.style.opacity = '0';
    gluLbl.style.transition = 'opacity var(--t-fast)'; gluLbl.style.opacity = '0';
    title.textContent = 'Глюкоза раскололась на две молекулы ПВК, появились 2 НАДН';
    eq.hidden = false; again.hidden = false;
    say.className = 'say ok';
    say.innerHTML = '<b>Сошлось: −2 + 4 = +2.</b> Образовались две молекулы ПВК, по три атома углерода в каждой, и две молекулы НАДН. Схема атомов условная.';
    B.say('Сошлось: минус 2 плюс 4, чистый выход 2 АТФ. Образовались две молекулы ПВК и две молекулы НАДН.');
    var p = B.pt(svg, 260, 30);
    setTimeout(function () { B.popAt(root, p.x, p.y, 'чистый выход +2 АТФ'); }, B.reduced() ? 0 : B.ms('--t-slow') * 0.6);
  }
  again.addEventListener('click', function () {
    done = false; place = {}; sel = null;
    tray.classList.remove('spent');
    tokEls.forEach(function (t) { t.setAttribute('aria-pressed', 'false'); });
    SLOTS.forEach(function (sl) { slotEls[sl.id].el.classList.remove('right', 'wrong'); renderSlot(sl.id); });
    svg.classList.remove('split'); midBond.style.opacity = ''; gluLbl.style.opacity = '';
    title.textContent = 'Условная схема подсчёта атомов углерода: глюкоза, 6 C';
    eq.hidden = true; again.hidden = true;
    say.className = 'say'; say.textContent = 'Выбери фишку, потом ячейку.';
    renderTray(); tokEls[0].focus();
  });
  renderTray();

  /* появление: фишки высыпаются в лоток */
  B.once(root, function () {
    tokEls.forEach(function (t, i) {
      B.anim(t, [{ opacity: 0, transform: 'translateY(-22px)' }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: 120 + i * 70, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
    });
  });
})();
