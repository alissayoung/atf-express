/* §44 — «Проведи пищу через три этапа»: ползунок, счётчик АТФ 0 → 2 → 38, таблица учебника. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h, s = B.s;
  var root = B.$('st44'); if (!root) return;

  var ST = [
    { x: 40, atp: 0, row: -1, t: 'На входе — пища',
      p: 'Белки, жиры, углеводы, нуклеиновые кислоты. Веди поезд по ветке: подготовительный этап — для всей пищи, дальше — распад глюкозы.' },
    { x: 186, atp: 0, row: 0, t: '1. Подготовительный · ЖКТ и лизосомы',
      p: 'Под действием ферментов сложные органические вещества расщепляются до простых. Выделившаяся энергия рассеивается в виде тепла, АТФ не образуется.',
      list: [['белки', 'аминокислоты'], ['жиры', 'глицерин и жирные кислоты'], ['углеводы', 'моносахариды'], ['нуклеиновые кислоты', 'нуклеотиды']] },
    { x: 332, atp: 2, row: 1, t: '2. Бескислородный · цитоплазма',
      p: 'Глюкоза → 2 ПВК без кислорода. Часть энергии запасается в 2 АТФ, остальная уходит в тепло или остаётся в продуктах.' },
    { x: 478, atp: 38, row: 2, t: '3. Кислородный · митохондрии',
      p: 'При наличии кислорода вещества полностью окисляются — до CO₂ и H₂O. Выделяется основная часть энергии: +36 АТФ на молекулу глюкозы по школьной схеме.' }
  ];

  var range = h('input', { type: 'range', class: 'range', min: 0, max: 3, step: 1, value: 0, 'aria-label': 'Этап энергетического обмена' });

  /* ── путь ── */
  var svg = s('svg', { class: 'stand-svg track', viewBox: '0 0 560 96', 'aria-hidden': 'true' });
  [[40, 259, 'var(--ink-2)'], [259, 405, 'var(--l1)'], [405, 530, 'var(--l2)']].forEach(function (z) {
    svg.appendChild(s('path', { class: 'seg-r', d: 'M' + z[0] + ' 40 H' + z[1], stroke: z[2] }));
  });
  ST.forEach(function (st, i) {
    var col = i === 0 ? 'var(--ink-2)' : i === 1 ? 'var(--ink-2)' : i === 2 ? 'var(--l1)' : 'var(--l2)';
    var g = s('g', { class: 'stop-hit' });
    g.appendChild(s('circle', { cx: st.x, cy: 40, r: 22, fill: 'transparent' }));
    g.appendChild(s('circle', { class: 'tick', cx: st.x, cy: 40, r: 9, stroke: col }));
    g.addEventListener('click', function () { range.value = i; render(i); });
    svg.appendChild(g);
  });
  [[40, 'вход', 'start', -14], [186, 'ЖКТ, лизосомы'], [332, 'цитоплазма'], [478, 'митохондрии']].forEach(function (l) {
    svg.appendChild(s('text', { class: 't-lbl', x: l[0] + (l[3] || 0), y: 84, 'text-anchor': l[2] || 'middle', text: l[1] }));
  });
  var loco = s('g', { class: 'loco' });
  loco.appendChild(s('rect', { x: -20, y: 26, width: 40, height: 28, rx: 9 }));
  loco.appendChild(s('circle', { cx: 0, cy: 40, r: 7 }));
  svg.appendChild(loco);

  var tt = h('h3'), tp = h('p'), tl = h('ul');
  var big = h('b', { text: '0' });
  var what = h('div', { class: 'stage3__what' }, [tt, tp, tl]);
  var atp = h('div', { class: 'atpbig' }, [big, h('span', { text: 'АТФ на 1 глюкозу · школьная схема' })]);

  /* таблица из §44 */
  var rows = [];
  var tbody = h('tbody');
  [['Подготовительный', 'ЖКТ, лизосомы', '0'], ['Бескислородный', 'Цитоплазма', '2'], ['Кислородный', 'Митохондрии', '36']].forEach(function (r) {
    var tr = h('tr', {}, r.map(function (c) { return h('td', { text: c }); }));
    rows.push(tr); tbody.appendChild(tr);
  });
  var foot = h('tr', {}, [h('td', { text: 'Итого' }), h('td'), h('td', { text: '38' })]);
  var table = h('table', { class: 'tbl' }, [
    h('thead', {}, [h('tr', {}, [h('th', { text: 'Этап' }), h('th', { text: 'Где' }), h('th', { text: 'АТФ' })])]),
    tbody, h('tfoot', {}, [foot])
  ]);
  var note = h('p', { class: 'model-note', text: '36 — за кислородный этап, 38 — общий выход по школьной схеме. Современная оценка общего выхода — около 30–32 АТФ.' });

  root.appendChild(h('div', { class: 'trackwrap' }, [svg, range]));
  root.appendChild(h('p', { class: 'model-note', text: 'Тяни поезд по ветке или нажимай на станции. С клавиатуры — стрелки.' }));
  root.appendChild(h('div', { class: 'stage3' }, [what, atp]));
  root.appendChild(table);
  root.appendChild(note);
  B.fit(svg);

  var cur = 0;
  function render(v, first) {
    var st = ST[v];
    loco.style.transform = 'translateX(' + st.x + 'px)';
    tt.textContent = st.t; tp.textContent = st.p;
    tl.innerHTML = '';
    (st.list || []).forEach(function (pair) { tl.appendChild(h('li', { html: '<b>' + pair[0] + '</b> → ' + pair[1] })); });
    big.textContent = String(st.atp);
    rows.forEach(function (r, i) { r.classList.toggle('on', i === st.row); });
    foot.classList.toggle('on', v === 3);
    range.setAttribute('aria-valuetext', st.t + '. АТФ всего: ' + st.atp);
    if (!first && v > cur) {
      var gain = st.atp - ST[v - 1].atp;
      var r = big.getBoundingClientRect();
      if (gain > 0) B.popAt(root, r.left + r.width / 2, r.top, '+' + gain + ' АТФ');
      else if (v === 1) B.popAt(root, r.left + r.width / 2, r.top, 'АТФ нет — тепло', 'pop-up--heat');
      B.anim(big, [{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 360 });
    }
    if (!first) B.say(st.t + '. ' + st.p + ' АТФ всего: ' + st.atp + '.');
    cur = v;
  }
  range.addEventListener('input', function () { render(+range.value); });
  render(0, true);

  /* появление: поезд выезжает к старту */
  B.once(root, function () {
    B.anim(loco, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  });
})();
