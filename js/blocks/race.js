/* Итог схемы — «Два поезда»: одна глюкоза, с кислородом и без. Счётчики растут одновременно: 38 против 2. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h, s = B.s;
  var root = B.$('stRace'); if (!root) return;

  /* [название станции, ΔАТФ, x на дорожке] — цифры школьной схемы, как на первом экране */
  var O2 = [['Глюкоза', 0, 24], ['Активация', -2, 104], ['Гликолиз', 4, 184], ['ПВК → ацетил-КоА', 0, 264],
            ['Цикл Кребса', 2, 344], ['Дыхательная цепь', 0, 424], ['АТФ-синтаза', 34, 520]];
  var NO = [['Глюкоза', 0, 24], ['Активация', -2, 104], ['Гликолиз', 4, 184], ['Брожение', 0, 264]];
  var COL_O2 = ['var(--l1)', 'var(--l1)', 'var(--l2)', 'var(--l2)', 'var(--l3)', 'var(--l3)'];
  var COL_NO = ['var(--l1)', 'var(--l1)', 'var(--lf)'];

  function laneSvg(st, cols, dead) {
    var svg = s('svg', { class: 'stand-svg lane-svg', viewBox: '0 0 560 64', 'aria-hidden': 'true' });
    for (var i = 0; i < st.length - 1; i++) {
      svg.appendChild(s('path', { class: 'seg', d: 'M' + st[i][2] + ' 22 H' + st[i + 1][2], stroke: cols[i] }));
    }
    if (dead) svg.appendChild(s('rect', { class: 'cap', x: st[st.length - 1][2] + 12, y: 8, width: 8, height: 28, rx: 3 }));
    st.forEach(function (p, i) {
      svg.appendChild(s('circle', { class: 'lst', cx: p[2], cy: 22, r: 8, stroke: cols[Math.max(0, i - 1)] }));
      if (p[1]) svg.appendChild(s('text', { class: 'd ' + (p[1] > 0 ? 'plus' : 'minus'), x: p[2], y: 56, text: (p[1] > 0 ? '+' : '−') + Math.abs(p[1]) }));
      else if (dead && i === st.length - 1) svg.appendChild(s('text', { class: 'd', x: p[2], y: 56, text: '0' }));
    });
    var tr = s('g', { class: 'train' });
    tr.appendChild(s('rect', { x: -15, y: 13, width: 30, height: 18, rx: 6 }));
    tr.appendChild(s('circle', { cx: 0, cy: 22, r: 5 }));
    tr.style.transform = 'translateX(' + st[0][2] + 'px)';
    svg.appendChild(tr);
    return { svg: svg, train: tr };
  }
  function lane(cls, title, st, cols, dead) {
    var now = h('span', { class: 'lane__now', text: 'Глюкоза · старт' });
    var num = h('span', { text: '0' });
    var L = laneSvg(st, cols, dead);
    var el = h('div', { class: 'lane ' + cls, role: 'group', 'aria-label': title }, [
      h('div', { class: 'lane__name' }, [h('b', { text: title }), now]),
      L.svg,
      h('div', { class: 'lane__n' }, [num, h('small', { text: 'АТФ' })])
    ]);
    B.fit(L.svg);
    return { el: el, now: now, num: num, train: L.train, st: st, sum: 0 };
  }
  var a = lane('lane--o2', 'С кислородом', O2, COL_O2, false);
  var b = lane('lane--no', 'Без кислорода', NO, COL_NO, true);

  var go = h('button', { type: 'button', class: 'sb sb--main', text: 'Пустить поезда' });
  var again = h('button', { type: 'button', class: 'sb', text: 'Заново', disabled: true });
  function vrow(name, cls) {
    var bar = h('i'), n = h('b', { text: '—' });
    var row = h('div', { class: 'versus__row ' + cls }, [h('span', { text: name }), h('span', { class: 'versus__bar' }, [bar]), n]);
    return { row: row, bar: bar, n: n };
  }
  var va = vrow('С кислородом', 'lane--o2'), vb = vrow('Без кислорода', 'lane--no');
  var vsay = h('p', { class: 'versus__say', text: 'Нажми «Пустить поезда» — оба выедут одновременно.' });
  var note = h('p', { class: 'model-note', text: 'Школьная схема, на 1 молекулу глюкозы. По современной оценке с кислородом выходит около 30–32 АТФ — всё равно во много раз больше.' });

  root.appendChild(h('div', { class: 'lanes' }, [a.el, b.el]));
  root.appendChild(h('div', { class: 'sbar' }, [go, again]));
  root.appendChild(h('div', { class: 'versus', 'aria-hidden': 'true' }, [va.row, vb.row]));
  root.appendChild(vsay);
  root.appendChild(note);

  var gen = 0;
  function show(L, i, quiet) {
    var p = L.st[Math.min(i, L.st.length - 1)];
    var dead = i >= L.st.length;
    if (!dead) {
      L.sum += p[1];
      L.train.style.transform = 'translateX(' + p[2] + 'px)';
      L.now.textContent = p[0] + (p[1] ? ' · ' + (p[1] > 0 ? '+' : '−') + Math.abs(p[1]) : '');
      L.num.textContent = String(L.sum);
      if (p[1] && !quiet) {
        var r = L.num.getBoundingClientRect();
        B.popAt(root, r.left + r.width / 2, r.top, (p[1] > 0 ? '+' : '−') + Math.abs(p[1]), p[1] < 0 ? 'pop-up--heat' : '');
      }
    }
    if (L === b && i >= NO.length - 1) {
      L.el.classList.add('dead');
      L.now.textContent = 'Брожение — тупик: НАД⁺ вернулся, новых АТФ нет';
    }
  }
  function reset() {
    gen++;
    [a, b].forEach(function (L) {
      L.sum = 0; L.num.textContent = '0'; L.now.textContent = 'Глюкоза · старт'; L.el.classList.remove('dead');
      L.train.style.transform = 'translateX(' + L.st[0][2] + 'px)';
    });
    va.bar.style.transform = vb.bar.style.transform = 'scaleX(0)';
    va.n.textContent = vb.n.textContent = '—';
    vsay.textContent = 'Нажми «Пустить поезда» — оба выедут одновременно.';
    go.disabled = false; again.disabled = true;
  }
  function finish() {
    va.n.textContent = String(a.sum); vb.n.textContent = String(b.sum);
    va.bar.style.transform = 'scaleX(1)';
    vb.bar.style.transform = 'scaleX(' + (b.sum / a.sum).toFixed(3) + ')';
    vsay.innerHTML = 'С кислородом — <b>' + a.sum + ' АТФ</b>, без кислорода — <b>' + b.sum + '</b>. В ' + (a.sum / b.sum) + ' раз больше из той же глюкозы.';
    B.say('Финиш. С кислородом ' + a.sum + ' АТФ, без кислорода ' + b.sum + '. В ' + (a.sum / b.sum) + ' раз больше.');
    go.disabled = false; again.disabled = false; again.focus({ preventScroll: true });
  }
  function run() {
    reset();
    var g = gen; go.disabled = true;
    B.say('Поезда поехали.');
    var steps = O2.length - 1;
    if (B.reduced()) {
      for (var j = 1; j <= steps; j++) { show(a, j, true); show(b, j, true); }
      finish(); return;
    }
    var i = 1, T = A.ms('--t-move') + 350;
    (function tick() {
      if (g !== gen) return;
      show(a, i); show(b, i);
      if (i >= steps) { setTimeout(function () { if (g === gen) finish(); }, T); return; }
      i++; setTimeout(tick, T);
    })();
  }
  go.addEventListener('click', run);
  again.addEventListener('click', function () { reset(); go.focus({ preventScroll: true }); });
  B.stands = B.stands || {};
  B.stands.race = { run: run, reset: reset, laneNo: b.el, laneO2: a.el };

  /* появление: дорожки выезжают по очереди */
  B.once(root, function () {
    [a.el, b.el].forEach(function (el, i) {
      B.anim(el, [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 140, fill: 'backwards' });
    });
  });
})();
