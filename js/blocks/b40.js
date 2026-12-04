/* §40 — «Оторви фосфат»: АТФ → АДФ → АМФ и обратно (фосфорилирование). */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h, s = B.s;
  var root = B.$('st40'); if (!root) return;

  var NAMES = {
    3: ['АТФ', 'аденозинтрифосфорная кислота'],
    2: ['АДФ', 'образуется при гидролизе АТФ'],
    1: ['АМФ', 'аденозинмонофосфат']
  };
  var USES = [
    ['реакции', 'обеспечение энергией биохимических реакций'],
    ['синтез', 'синтез белков, жиров и углеводов'],
    ['мышцы', 'сокращение мышц'],
    ['транспорт', 'активный транспорт веществ через мембрану'],
    ['деление и рост', 'деление, рост и развитие клеток'],
    ['нервный импульс', 'передача нервных импульсов']
  ];

  /* ── геометрия молекулы (viewBox 560×230) ── */
  function poly(cx, cy, r, n, a0) {
    var pts = [];
    for (var i = 0; i < n; i++) { var a = (a0 + i * 360 / n) * Math.PI / 180; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return pts.join(' ');
  }
  var PX = [318, 408, 498], PY = 132;
  var svg = s('svg', { class: 'stand-svg mol', viewBox: '0 0 560 230', role: 'img', 'aria-labelledby': 'mol40t' });
  svg.appendChild(s('title', { id: 'mol40t', text: 'Условная схема строения: аденин, рибоза и три остатка фосфорной кислоты' }));
  var gA = s('g', { class: 'part' }), gR = s('g', { class: 'part' });
  /* аденин: шестичленное + пятичленное кольцо */
  gA.appendChild(s('polygon', { class: 'adenine', points: poly(70, 92, 38, 6, -90) }));
  gA.appendChild(s('polygon', { class: 'adenine', points: '102.9,73 139,61.3 161.4,92 139,122.7 102.9,111' }));
  gA.appendChild(s('line', { class: 'bond', x1: 139, y1: 122.7, x2: 196.5, y2: 141 }));
  /* рибоза — пятиугольник с кислородом сверху */
  gR.appendChild(s('polygon', { class: 'ribose', points: poly(225, 150, 30, 5, -90) }));
  gR.appendChild(s('text', { class: 'hex-o', x: 225, y: 113, text: 'O' }));
  gR.appendChild(s('line', { class: 'bond', x1: 253.5, y1: 140.7, x2: PX[0] - 24, y2: PY }));
  svg.appendChild(gA); svg.appendChild(gR);

  var phs = [], macros = [];
  PX.forEach(function (x, i) {
    if (i > 0) {
      var m = s('g', { class: 'macro-g' });
      var x0 = PX[i - 1] + 24;
      m.appendChild(s('path', { class: 'macro', d: 'M' + x0 + ' ' + PY + ' q7 -11 14 0 t14 0 t14 0' }));
      svg.appendChild(m); macros.push(m);
    } else macros.push(null);
    var g = s('g', { class: 'ph' });
    g.appendChild(s('circle', { cx: x, cy: PY, r: 24 }));
    g.appendChild(s('text', { x: x, y: PY, text: 'Ф' }));
    svg.appendChild(g); phs.push(g);
  });
  svg.appendChild(s('text', { class: 't-lbl', x: 96, y: 168, 'text-anchor': 'middle', text: 'аденин' }));
  svg.appendChild(s('text', { class: 't-lbl', x: 225, y: 212, 'text-anchor': 'middle', text: 'рибоза' }));
  svg.appendChild(s('text', { class: 't-lbl', x: 408, y: 188, 'text-anchor': 'middle', text: 'фосфаты' }));
  var macroLbl = s('text', { class: 't-lbl', x: 408, y: 86, 'text-anchor': 'middle', fill: 'var(--atp-ink)', text: '~ макроэргические связи' });
  macroLbl.style.transition = 'opacity var(--t-mid)';
  svg.appendChild(macroLbl);

  /* ── интерфейс ── */
  var nameB = h('b', { text: 'АТФ' }), nameS = h('span', { text: NAMES[3][1] });
  var eq = h('p', { class: 'eq', text: 'Нажми «Гидролиз» — схема условная' });
  var tear = h('button', { type: 'button', class: 'sb sb--main', text: 'Гидролиз: отщепить фосфат' });
  var back = h('button', { type: 'button', class: 'sb', text: 'Вернуть фосфат', disabled: true });
  var cycK = h('span', { class: 'readout__v', text: '0' });
  var uses = h('ul', { class: 'uses', 'aria-label': 'Куда идёт энергия АТФ' });
  USES.forEach(function (u) { uses.appendChild(h('li', { text: u[0], title: u[1] })); });
  var say = h('p', { class: 'say' });

  root.appendChild(h('div', { class: 'atp-name' }, [nameB, nameS]));
  root.appendChild(svg);
  root.appendChild(eq);
  root.appendChild(h('div', { class: 'sbar' }, [tear, back]));
  root.appendChild(h('div', { class: 'readout' }, [
    h('div', {}, [h('div', { class: 'readout__k', text: 'На что идёт энергия АТФ — примеры' }), uses]),
    h('div', {}, [h('div', { class: 'readout__k', text: 'Гидролизов' }), cycK])
  ]));
  root.appendChild(say);
  B.fit(svg);

  var n = 3, torn = 0, useI = -1, busy = false;

  function render() {
    nameB.textContent = NAMES[n][0]; nameS.textContent = NAMES[n][1];
    phs.forEach(function (g, i) { g.classList.toggle('off', i >= n); });
    macros.forEach(function (m, i) { if (m) m.classList.toggle('off', i >= n); });
    tear.disabled = n <= 1 || busy;
    back.disabled = n >= 3 || busy;
    cycK.textContent = String(torn);
    macroLbl.style.opacity = n > 1 ? '1' : '0';
  }

  function doTear() {
    if (n <= 1 || busy) return;
    busy = true;
    var from = NAMES[n][0], to = NAMES[n - 1][0];
    var bx = PX[n - 1] - 21;   /* середина рвущейся связи */
    var p = B.pt(svg, bx, PY - 26);
    /* вода подходит к связи */
    var w = s('text', { class: 't-lbl t-num', x: bx, y: PY + 52, 'text-anchor': 'middle', fill: 'var(--electron)', text: '+ H₂O' });
    svg.appendChild(w);
    B.anim(w, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 300 })
      .then(function () {
        n -= 1; torn += 1;
        render();
        B.popAt(root, p.x, p.y, n === 2 ? '+30,5 кДж/моль' : '+ энергия');
        B.anim(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }).then(function () { w.remove(); });
        if (B.reduced()) w.remove();
        eq.textContent = from + ' + H₂O → ' + to + ' + Ф + энергия' + (n === 2 ? ' (30,5 кДж/моль в стандартных условиях)' : '');
        if (n === 2) {
          /* пример: на что клетка тратит энергию АТФ */
          var lis = uses.children;
          if (useI >= 0) lis[useI].classList.remove('on');
          useI = (useI + 1) % lis.length;
          lis[useI].classList.add('on', 'done');
          say.innerHTML = '<b>АТФ → АДФ.</b> Пример расхода энергии: ' + USES[useI][1] + '.';
          B.say('Гидролиз: АТФ превратилась в АДФ. Пример расхода энергии: ' + USES[useI][1] + '.');
        } else {
          say.innerHTML = '<b>АДФ → АМФ.</b> При отщеплении ещё одной фосфатной группы образуется АМФ — аденозинмонофосфат.';
          B.say('Отщеплена ещё одна фосфатная группа: образовалась АМФ.');
        }
        busy = false; render();
      });
  }
  function doBack() {
    if (n >= 3 || busy) return;
    var from = NAMES[n][0], to = NAMES[n + 1][0];
    n += 1; render();
    if (n === 3) {
      eq.textContent = 'АДФ + Ф → АТФ   — фосфорилирование';
      say.innerHTML = '<b>Фосфорилирование:</b> из АДФ снова АТФ. Основная часть АТФ в аэробных клетках синтезируется в митохондриях — §42, §46.';
      B.say('Фосфорилирование: из АДФ снова получилась АТФ.');
    } else {
      eq.textContent = 'АМФ + Ф → АДФ';
      say.innerHTML = '<b>Фосфат вернулся:</b> снова АДФ. Ещё шаг — и будет АТФ.';
      B.say('Фосфат присоединён: снова АДФ.');
    }
    if (n === 3 && useI >= 0) uses.children[useI].classList.remove('on');
  }
  tear.addEventListener('click', doTear);
  back.addEventListener('click', doBack);
  render();

  /* появление: молекула собирается слева направо */
  B.once(root, function () {
    [gA, gR].concat(phs).forEach(function (el, i) {
      B.anim(el, [{ opacity: 0, transform: 'translateX(-18px)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: i * 110, fill: 'backwards' });
    });
  });
})();
