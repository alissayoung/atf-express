/* §42 — «Уравняй дыхание»: подбери коэффициенты, пока атомы C, H, O слева и справа не сравняются. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h;
  var root = B.$('st42'); if (!root) return;

  var k = { o2: 1, co2: 1, h2o: 1 }, MAX = 12, solved = false;

  function coef(key, name) {
    var out = h('output', { text: '1', 'aria-live': 'off' });
    var minus = h('button', { type: 'button', 'aria-label': 'Уменьшить коэффициент перед ' + name, text: '−' });
    var plus = h('button', { type: 'button', 'aria-label': 'Увеличить коэффициент перед ' + name, text: '+' });
    minus.addEventListener('click', function () { step(key, -1); });
    plus.addEventListener('click', function () { step(key, 1); });
    var wrap = h('span', { class: 'coef', role: 'group', 'aria-label': 'Коэффициент перед ' + name }, [minus, out, plus]);
    wrap._out = out;
    return wrap;
  }
  var cO2 = coef('o2', 'O₂'), cCO2 = coef('co2', 'CO₂'), cH2O = coef('h2o', 'H₂O');
  var equ = h('div', { class: 'equ' }, [
    h('span', { class: 'equ__side' }, [h('span', { text: 'C₆H₁₂O₆' }), h('span', { text: '+' }), cO2, h('span', { text: 'O₂' })]),
    h('span', { class: 'equ__arrow', text: '→' }),
    h('span', { class: 'equ__side' }, [cCO2, h('span', { text: 'CO₂' }), h('span', { text: '+' }), cH2O, h('span', { text: 'H₂O' })])
  ]);

  /* весы атомов: левая часть растёт влево, правая — вправо */
  var rows = {};
  var scales = h('div', { class: 'scales' }, [
    h('div', { class: 'scales__head', 'aria-hidden': 'true' }, [h('span'), h('span', { text: 'слева' }), h('span'), h('span', { text: 'справа' })])
  ]);
  [['C', 'углерод'], ['H', 'водород'], ['O', 'кислород']].forEach(function (e) {
    var l = h('i'), r = h('i'), n = h('span', { class: 'scale__n' });
    var row = h('div', { class: 'scale', role: 'group', 'aria-label': e[1] }, [
      h('span', { class: 'scale__el', text: e[0] }),
      h('span', { class: 'scale__bar' }, [l]),
      n,
      h('span', { class: 'scale__bar scale__bar--r' }, [r])
    ]);
    rows[e[0]] = { row: row, l: l, r: r, n: n };
    scales.appendChild(row);
  });
  var flag = h('div', { class: 'done-flag', hidden: true }, [h('b', { text: '6·6·6' }), h('span', { text: 'Уравнено. Глюкоза окислилась полностью — до CO₂ и H₂O, и выделилась энергия.' })]);
  var say = h('p', { class: 'say', text: 'Слева и справа должно быть поровну атомов каждого вида. Начни с углерода.' });
  var reset = h('button', { type: 'button', class: 'sb sb--sm', text: 'Сбросить' });
  reset.addEventListener('click', function () { k = { o2: 1, co2: 1, h2o: 1 }; solved = false; render(); say.className = 'say'; say.textContent = 'Начни с углерода.'; });

  root.appendChild(h('p', { class: 'readout__k', text: 'Уравнение дыхания — расставь коэффициенты' }));
  root.appendChild(equ);
  root.appendChild(scales);
  root.appendChild(flag);
  root.appendChild(h('div', { class: 'sbar' }, [reset]));
  root.appendChild(say);

  function counts() {
    return {
      C: [6, k.co2],
      H: [12, 2 * k.h2o],
      O: [6 + 2 * k.o2, 2 * k.co2 + k.h2o]
    };
  }
  function render() {
    cO2._out.textContent = k.o2; cCO2._out.textContent = k.co2; cH2O._out.textContent = k.h2o;
    var c = counts(), MAXA = 30;
    Object.keys(rows).forEach(function (el) {
      var o = rows[el], L = c[el][0], R = c[el][1];
      o.l.style.transform = 'scaleX(' + Math.min(1, L / MAXA) + ')';
      o.r.style.transform = 'scaleX(' + Math.min(1, R / MAXA) + ')';
      o.n.textContent = L + (L === R ? ' = ' : L > R ? ' > ' : ' < ') + R;
      o.row.classList.toggle('eq-ok', L === R);
      o.row.setAttribute('aria-label', el + ': слева ' + L + ', справа ' + R);
    });
    var ok = Object.keys(c).every(function (e) { return c[e][0] === c[e][1]; });
    flag.hidden = !ok;
    return ok;
  }
  function step(key, d) {
    var v = k[key] + d;
    if (v < 1 || v > MAX) return;
    k[key] = v;
    var ok = render(), c = counts();
    if (ok && !solved) {
      solved = true;
      say.className = 'say ok';
      say.innerHTML = '<b>Готово!</b> C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + энергия. Кислород принимает электроны и вместе с протонами образует воду.';
      B.say('Уравнено: глюкоза плюс 6 O2 даёт 6 CO2 и 6 H2O и энергию.');
      B.anim(flag, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      return;
    }
    if (!ok) solved = false;
    /* подсказка — по первому несошедшемуся элементу */
    var miss = ['C', 'H', 'O'].filter(function (e) { return c[e][0] !== c[e][1]; })[0];
    var tips = {
      C: 'Углерод: в глюкозе 6 атомов C — столько же молекул CO₂ справа.',
      H: 'Водород: в глюкозе 12 атомов H, в каждой молекуле воды — 2.',
      O: 'Кислород: посчитай атомы O в CO₂ и H₂O справа и подбери коэффициент перед O₂, чтобы слева было столько же.'
    };
    say.className = 'say'; say.textContent = tips[miss];
    B.say({ o2: 'O₂', co2: 'CO₂', h2o: 'H₂O' }[key] + ': ' + k[key] + '. ' + rows[miss].row.getAttribute('aria-label') + '.');
  }
  render();

  /* появление: весы выравниваются из центра */
  B.once(root, function () {
    Object.keys(rows).forEach(function (el, i) {
      [rows[el].l, rows[el].r].forEach(function (bar) {
        B.anim(bar, [{ transform: 'scaleX(0)' }, { transform: bar.style.transform }], { duration: 520, delay: i * 120 });
      });
    });
  });
})();
