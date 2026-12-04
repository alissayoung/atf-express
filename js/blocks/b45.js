/* §45 — «Митохондрия изнутри»: 7 деталей разреза. Режимы «Исследовать» и «Найди». */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h, s = B.s;
  var root = B.$('st45'); if (!root) return;

  var PARTS = {
    outer:   ['Наружная мембрана', 'Отделяет митохондрию от цитоплазмы. Относительно хорошо пропускает небольшие молекулы.'],
    inner:   ['Внутренняя мембрана', 'Избирательно проницаема. На ней — белки дыхательной цепи и АТФ-синтаза.'],
    cristae: ['Кристы', 'Складки внутренней мембраны. Увеличивают площадь поверхности для синтеза АТФ.'],
    matrix:  ['Матрикс', 'Полужидкое содержимое: ферменты цикла Кребса, ДНК, РНК и рибосомы.'],
    ims:     ['Межмембранное пространство', 'Между наружной и внутренней мембранами. Здесь накапливаются протоны H⁺.'],
    dna:     ['Кольцевая ДНК', 'Хранит часть наследственной информации митохондрии.'],
    rib:     ['Рибосомы', 'Участвуют в синтезе собственных белков митохондрии.']
  };
  var ORDER = ['outer', 'ims', 'inner', 'cristae', 'matrix', 'dna', 'rib'];

  var svg = s('svg', { class: 'stand-svg mito', viewBox: '0 0 560 300', role: 'group', 'aria-label': 'Разрез митохондрии' });
  var OUT = { x: 20, y: 30, w: 520, h: 240, r: 120 }, IN = { x: 48, y: 58, w: 464, h: 184, r: 92 };
  function cap(o, cls) { return s('rect', { class: cls, x: o.x, y: o.y, width: o.w, height: o.h, rx: o.r }); }
  var G = {};
  function part(key, kids) {
    var g = s('g', { class: 'mp', tabindex: 0, role: 'button', 'data-part': key });
    kids.forEach(function (k) { g.appendChild(k); });
    G[key] = g; return g;
  }
  /* слои: заливки → видимые линии → кристы → ДНК, рибосомы → «ручки» мембран сверху */
  var ims = part('ims', [cap(OUT, 'p-ims')]); ims.classList.add('p-ims-g');
  var mat = part('matrix', [cap(IN, 'p-mat')]); mat.classList.add('p-mat-g');
  svg.appendChild(ims); svg.appendChild(mat);
  svg.appendChild(cap(OUT, 'm-line'));
  svg.appendChild(cap(IN, 'm-line'));

  var CR = [['M170 62 C170 92 182 112 176 142', 'M170 55 C170 92 182 112 176 142'],
            ['M290 62 C290 96 300 118 292 150', 'M290 55 C290 96 300 118 292 150'],
            ['M410 62 C410 92 420 110 414 136', 'M410 55 C410 92 420 110 414 136'],
            ['M230 238 C230 206 218 186 226 158', 'M230 245 C230 206 218 186 226 158'],
            ['M350 238 C350 204 340 184 346 160', 'M350 245 C350 204 340 184 346 160']];
  var crK = [];
  CR.forEach(function (c) { crK.push(s('path', { class: 'cr-out', d: c[0] })); });
  CR.forEach(function (c) { crK.push(s('path', { class: 'cr-in', d: c[1] })); });
  svg.appendChild(part('cristae', crK));

  var dnaK = [];
  [[106, 150, 15], [470, 186, 11]].forEach(function (d) {
    dnaK.push(s('circle', { class: 'hit', cx: d[0], cy: d[1], r: d[2] + 6, fill: 'transparent', 'pointer-events': 'all' }));
    dnaK.push(s('ellipse', { class: 'dna', cx: d[0], cy: d[1], rx: d[2], ry: d[2] * .8 }));
    dnaK.push(s('ellipse', { class: 'dna', cx: d[0] + 2, cy: d[1] + 1, rx: d[2] - 4, ry: d[2] * .8 - 3 }));
  });
  svg.appendChild(part('dna', dnaK));

  var ribK = [];
  [[228, 96], [240, 104], [226, 112], [352, 110], [364, 102], [358, 120], [446, 214], [458, 222], [120, 204], [132, 196]].forEach(function (p) {
    ribK.push(s('circle', { cx: p[0], cy: p[1], r: 10, fill: 'transparent', 'pointer-events': 'all' }));
    ribK.push(s('circle', { class: 'rib', cx: p[0], cy: p[1], r: 4 }));
  });
  svg.appendChild(part('rib', ribK));

  var innerHit = cap(IN, 'hit hit-show'); innerHit.setAttribute('pointer-events', 'stroke');
  var outerHit = cap(OUT, 'hit hit-show'); outerHit.setAttribute('pointer-events', 'stroke');
  svg.appendChild(part('inner', [innerHit]));
  svg.appendChild(part('outer', [outerHit]));

  /* ── панель ── */
  var bEx = h('button', { type: 'button', 'aria-pressed': 'true', text: 'Исследуй' });
  var bFind = h('button', { type: 'button', 'aria-pressed': 'false', text: 'Найди' });
  var mode = h('div', { class: 'mode', role: 'group', 'aria-label': 'Режим' }, [bEx, bFind]);
  var infoT = h('p', { class: 'info__t', text: 'Нажми на любую часть' });
  var infoD = h('p', { class: 'info__d', text: 'Мембраны, складки, содержимое — у каждой части своя работа.' });
  var dots = h('div', { class: 'found-row', hidden: true });
  ORDER.forEach(function () { dots.appendChild(h('i')); });
  var info = h('div', { class: 'info' }, [infoT, infoD, dots]);

  root.appendChild(h('div', { class: 'sbar' }, [mode]));
  root.appendChild(svg);
  root.appendChild(info);
  B.fit(svg);

  var M = 'ex', sel = null, queue = [], found = 0, tries = 0;

  function label() {
    ORDER.forEach(function (k, i) {
      G[k].setAttribute('aria-label', M === 'ex' ? PARTS[k][0] : 'Деталь ' + (i + 1));
    });
  }
  function light(k) {
    Object.keys(G).forEach(function (x) { G[x].classList.toggle('on', x === k); });
  }
  function explore(k) {
    sel = k; light(k);
    infoT.textContent = PARTS[k][0]; infoD.textContent = PARTS[k][1];
    B.say(PARTS[k][0] + '. ' + PARTS[k][1]);
  }
  function ask() {
    if (!queue.length) {
      infoT.textContent = 'Найдены все 7 частей!';
      infoD.textContent = 'Попыток: ' + tries + '. Переключись на «Исследуй», чтобы перечитать функции.';
      B.say('Все семь частей найдены. Попыток: ' + tries + '.');
      return;
    }
    infoT.textContent = 'Найди: ' + PARTS[queue[0]][0].toLowerCase();
    infoD.textContent = 'Нажми на эту часть разреза.';
  }
  function find(k) {
    if (!queue.length) return;
    tries++;
    var want = queue[0];
    if (k === want) {
      G[k].classList.add('found'); light(k);
      dots.children[found].classList.add('on'); found++;
      queue.shift();
      var r = G[k].getBoundingClientRect();
      B.popAt(root, r.left + r.width / 2, r.top + r.height / 2, 'Да!');
      B.say('Верно: ' + PARTS[k][0] + '. ' + PARTS[k][1]);
      setTimeout(function () { light(null); ask(); }, B.reduced() ? 0 : 700);
      infoT.textContent = PARTS[k][0]; infoD.textContent = PARTS[k][1];
    } else {
      light(k);
      infoD.textContent = 'Это ' + PARTS[k][0].toLowerCase() + '. Ищем: ' + PARTS[want][0].toLowerCase() + '.';
      B.say('Нет, это ' + PARTS[k][0] + '.');
      B.shake(info);
    }
  }
  function setMode(m) {
    M = m; light(null);
    bEx.setAttribute('aria-pressed', String(m === 'ex'));
    bFind.setAttribute('aria-pressed', String(m === 'find'));
    Object.keys(G).forEach(function (x) { G[x].classList.remove('found'); });
    dots.hidden = m !== 'find';
    if (m === 'find') {
      queue = ORDER.slice().sort(function () { return Math.random() - .5; });
      found = 0; tries = 0;
      Array.prototype.forEach.call(dots.children, function (d) { d.classList.remove('on'); });
      ask();
    } else { infoT.textContent = 'Нажми на любую часть'; infoD.textContent = 'У каждой части своя работа.'; }
    label();
    B.say(m === 'find' ? 'Режим «Найди». ' + infoT.textContent : 'Режим «Исследовать».');
  }
  bEx.addEventListener('click', function () { setMode('ex'); });
  bFind.addEventListener('click', function () { setMode('find'); });

  function hit(e) {
    var g = e.target.closest && e.target.closest('.mp'); if (!g) return;
    var k = g.dataset.part;
    if (M === 'ex') explore(k); else find(k);
  }
  svg.addEventListener('click', hit);
  svg.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(e); }
  });
  svg.addEventListener('focusin', function (e) { var g = e.target.closest('.mp'); if (g && M === 'find') light(g.dataset.part); });
  label();

  /* появление: мембраны «прорисовываются» изнутри наружу */
  B.once(root, function () {
    [mat, G.cristae, G.dna, G.rib].forEach(function (el, i) {
      B.anim(el, [{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 120, fill: 'backwards' });
    });
  });
})();
