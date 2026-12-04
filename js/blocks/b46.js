/* §46 — «Насос и турбина»: НАДН отдаёт электроны → переносчики качают H⁺ → H⁺ возвращаются через АТФ-синтазу.
   Выключи кислород — цепь встанет, градиент иссякнет, АТФ перестанет появляться. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h, s = B.s;
  var root = B.$('st46'); if (!root) return;
  var stepsEl = B.$('steps46');

  var PUMPS = [120, 230, 340], SYN = 500, MEM = [118, 162], CAP = 30, PER_ATP = 3;
  var svg = s('svg', { class: 'stand-svg pump', viewBox: '0 0 600 300', role: 'img', 'aria-labelledby': 'pump46t' });
  svg.appendChild(s('title', { id: 'pump46t', text: 'Внутренняя мембрана митохондрии: переносчики дыхательной цепи и АТФ-синтаза' }));
  svg.appendChild(s('rect', { class: 'z-ims', x: 0, y: 0, width: 600, height: MEM[0] }));
  svg.appendChild(s('rect', { class: 'z-mat', x: 0, y: MEM[1], width: 600, height: 300 - MEM[1] }));
  svg.appendChild(s('rect', { class: 'lip', x: -4, y: MEM[0], width: 608, height: MEM[1] - MEM[0] }));
  svg.appendChild(s('text', { class: 't-lbl', x: 14, y: 24, text: 'межмембранное пространство' }));
  svg.appendChild(s('text', { class: 't-lbl', x: 14, y: 290, text: 'матрикс' }));

  /* провод электронов */
  var EPATH = [[52, 222], [PUMPS[0], 176], [PUMPS[1], 176], [PUMPS[2], 176], [392, 222]];
  svg.appendChild(s('path', { class: 'wire', d: 'M' + EPATH.map(function (p) { return p.join(' '); }).join(' L') }));

  /* НАДН */
  var nadh = s('g', {});
  nadh.appendChild(s('rect', { x: 18, y: 210, width: 64, height: 26, rx: 13, fill: 'var(--electron)' }));
  nadh.appendChild(s('text', { x: 50, y: 223, fill: '#fff', 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 't-num', style: 'font-size:calc(13px * var(--u, 1))', text: 'НАДН' }));
  svg.appendChild(nadh);

  /* переносчики */
  PUMPS.forEach(function (x, i) {
    svg.appendChild(s('rect', { class: 'cx', x: x - 22, y: MEM[0] - 16, width: 44, height: MEM[1] - MEM[0] + 32, rx: 14 }));
    svg.appendChild(s('text', { class: 'cx-t', x: x, y: (MEM[0] + MEM[1]) / 2, text: String(i + 1) }));
  });
  svg.appendChild(s('text', { class: 't-lbl', x: PUMPS[1], y: 206, 'text-anchor': 'middle', text: 'дыхательная цепь' }));

  /* кислород и вода */
  var o2 = s('g', { class: 'o2' });
  o2.appendChild(s('circle', { cx: 404, cy: 236, r: 20, fill: 'var(--card)', stroke: 'var(--l2)', 'stroke-width': 3 }));
  o2.appendChild(s('text', { x: 404, y: 236, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 't-num', style: 'font-size:calc(15px * var(--u, 1))', text: 'O₂' }));
  svg.appendChild(o2);
  var stop = s('g', { class: 'stop' });
  stop.appendChild(s('text', { class: 't-lbl', x: 236, y: 266, 'text-anchor': 'middle', text: 'нет O₂ — цепь стоит' }));
  svg.appendChild(stop);

  /* АТФ-синтаза: ножка сквозь мембрану + головка с ротором в матриксе */
  svg.appendChild(s('rect', { class: 'syn-stalk', x: SYN - 11, y: MEM[0] - 14, width: 22, height: MEM[1] - MEM[0] + 40, rx: 8 }));
  svg.appendChild(s('circle', { class: 'syn-head', cx: SYN, cy: 222, r: 32 }));
  var rotor = s('g', { class: 'rotor' });
  [0, 120, 240].forEach(function (a) {
    var r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
    function P(x, y) { return (SYN + x * c - y * sn).toFixed(1) + ' ' + (222 + x * sn + y * c).toFixed(1); }
    rotor.appendChild(s('path', { d: 'M' + P(0, 0) + ' Q' + P(10, -14) + ' ' + P(2, -22) }));
  });
  rotor.appendChild(s('circle', { cx: SYN, cy: 222, r: 4, fill: 'var(--atp-ink)' }));
  svg.appendChild(rotor);
  svg.appendChild(s('text', { class: 't-lbl', x: SYN + 6, y: 280, 'text-anchor': 'middle', text: 'АТФ-синтаза' }));

  var pool = s('g', {}); svg.appendChild(pool);
  var fly = s('g', {}); svg.appendChild(fly);

  /* ── панель ── */
  var feed = h('button', { type: 'button', class: 'sb sb--main', text: 'Подать электроны (НАДН)' });
  var sw = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': 'true' }, [h('i'), h('span', { text: 'Кислород' })]);
  var reset = h('button', { type: 'button', class: 'sb sb--sm', text: 'Сбросить' });
  var gBar = h('i'), gN = h('span', { class: 'readout__v', text: '0' }), aN = h('span', { class: 'readout__v', text: '0' });
  var say = h('p', { class: 'say', text: 'Нажми «Подать электроны» несколько раз подряд, потом выключи кислород.' });

  root.appendChild(svg);
  root.appendChild(h('div', { class: 'sbar' }, [feed, sw, reset]));
  root.appendChild(h('div', { class: 'grad' }, [h('span', { class: 'readout__k', text: 'Градиент H⁺' }), h('span', { class: 'grad__bar' }, [gBar]), gN]));
  root.appendChild(h('div', { class: 'readout' }, [h('div', {}, [h('div', { class: 'readout__k', text: 'Синтезировано АТФ' }), aN])]));
  root.appendChild(say);
  root.appendChild(h('p', { class: 'model-note', text: 'Модель условная: три переносчика, по одному H⁺ на каждый и «3 H⁺ → 1 АТФ» — для наглядности, в учебнике этих чисел нет. Показана подача электронов от НАДН.' }));
  B.fit(svg);

  /* ── состояние ── */
  var gen = 0, hs = [], atp = 0, oxy = true, running = 0, synT = null, stepT = [];
  var SLOTS = [];
  for (var r = 0; r < 3; r++) for (var c = 0; c < 10; c++) SLOTS.push([238 + c * 34 + (r % 2) * 14, 48 + r * 24]);

  function hp(x, y) {
    var g = s('g', {});
    g.appendChild(s('circle', { class: 'hp', r: 8 }));
    g.appendChild(s('text', { class: 'hp-t', text: '+' }));
    g.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    return g;
  }
  function move(el, pts, dur, delay) {
    var fr = pts.map(function (p) { return { transform: 'translate(' + p[0] + 'px,' + p[1] + 'px)' }; });
    el.style.transform = fr[fr.length - 1].transform;
    return B.anim(el, fr, { duration: dur, delay: delay || 0, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'backwards' });
  }
  function steps(list, bad) {
    if (!stepsEl) return;
    Array.prototype.forEach.call(stepsEl.children, function (li) {
      var n = +li.dataset.s;
      li.classList.toggle('on', list.indexOf(n) >= 0);
      li.classList.toggle('bad', bad === n);
    });
  }
  function later(fn, ms) { var g = gen; var t = setTimeout(function () { if (g === gen) fn(); }, B.reduced() ? 0 : ms); stepT.push(t); }
  function readout() {
    gN.textContent = String(hs.length); aN.textContent = String(atp);
    gBar.style.transform = 'scaleX(' + Math.min(1, hs.length / CAP) + ')';
  }
  function addPool(el) {
    hs.push(el);
    var slot = SLOTS[(hs.length - 1) % SLOTS.length];
    return move(el, [[parseFloat(el.dataset.x), 80], slot], 380).then(function () { readout(); kickSynthase(); });
  }

  function feedOnce() {
    var g = gen;
    if (running >= 2) { say.textContent = 'Подожди: цепь ещё занята.'; return; }
    running++;
    var e = s('circle', { class: 'el', r: 7 });
    fly.appendChild(e);
    var path = oxy ? EPATH : EPATH.slice(0, 4);
    steps([1, 2]);
    var T = B.reduced() ? 0 : 1500;
    move(e, path, T * (path.length - 1) / 4).then(function () {
      if (g !== gen) return;
      if (!oxy) {
        running--;
        stop.classList.add('on'); steps([1, 2], 7);
        say.innerHTML = '<b>Цепь стоит:</b> нет конечного акцептора электронов. Перенос протонов прекращается.';
        B.say('Цепь стоит: без кислорода нет конечного акцептора электронов, перенос протонов прекращается.');
        B.anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 800, delay: 600 }).then(function () { e.remove(); });
        if (B.reduced()) e.remove();
        return;
      }
      /* вода */
      e.remove(); running--;
      var w = s('text', { x: 378, y: 241, 'text-anchor': 'end', class: 't-num t-lbl', fill: 'var(--electron)', text: '+ H⁺ → H₂O' });
      svg.appendChild(w);
      B.anim(w, [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 1400 }).then(function () { w.remove(); });
      if (B.reduced()) setTimeout(function () { w.remove(); }, 1400);
      steps([7]);
      kickSynthase();
    });
    if (!oxy) return;
    /* протоны: каждый переносчик выталкивает один H⁺, когда через него идёт электрон */
    PUMPS.forEach(function (x, i) {
      later(function () {
        if (!oxy) return;
        if (hs.length >= CAP) { say.textContent = 'Градиент максимальный — синтаза не успевает.'; return; }
        steps([3]);
        var p = hp(x, 200); p.dataset.x = x; fly.appendChild(p);
        move(p, [[x, 200], [x, 80]], 520).then(function () {
          if (g !== gen) return;
          fly.removeChild(p); pool.appendChild(p);
          addPool(p).then(function () { if (g === gen) steps([4]); });
        });
      }, T * (i + 1) / 4);
    });
  }

  function kickSynthase() {
    if (synT) return;
    var g = gen;
    (function turn() {
      if (g !== gen) return;
      if (hs.length < PER_ATP) {
        synT = null;
        if (!oxy && running === 0) {
          say.innerHTML = hs.length
            ? '<b>В модели осталось ' + hs.length + ' H⁺</b> — для следующей АТФ не хватает. Без кислорода цепь не поддерживает градиент.'
            : '<b>Градиент иссяк.</b> Без кислорода работа дыхательной цепи прекращается, и образование АТФ в митохондрии резко уменьшается.';
        }
        return;
      }
      synT = true;
      var batch = hs.splice(hs.length - PER_ATP, PER_ATP);
      readout();
      steps([5]);
      var waits = batch.map(function (p, i) {
        var t = p.style.transform.match(/-?[\d.]+/g) || [SYN, 80];
        return move(p, [[+t[0], +t[1]], [SYN, MEM[0] - 22], [SYN, 222]], 700, i * 140).then(function () {
          return B.anim(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).then(function () { p.remove(); });
        });
      });
      B.anim(rotor, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 900, delay: 400, easing: 'linear' });
      Promise.all(waits).then(function () {
        if (g !== gen) return;
        if (B.reduced()) batch.forEach(function (p) { p.remove(); });
        atp++; readout();
        steps([6]);
        var pt = B.pt(svg, SYN, 186);
        B.popAt(root, pt.x, pt.y, '+1 АТФ');
        say.innerHTML = '<b>+1 АТФ.</b> H⁺ вернулись в матрикс через АТФ-синтазу; энергия их движения пошла на синтез АТФ из АДФ и фосфата.';
        B.say('Плюс 1 АТФ. Всего: ' + atp + '. Градиент: ' + hs.length + ' протонов.');
        setTimeout(turn, B.reduced() ? 0 : 300);
      });
    })();
  }

  feed.addEventListener('click', feedOnce);
  sw.addEventListener('click', function () {
    oxy = !oxy;
    sw.setAttribute('aria-checked', String(oxy));
    o2.classList.toggle('off', !oxy);
    stop.classList.remove('on');
    if (oxy) { say.textContent = 'Кислород есть — цепь снова работает.'; steps([]); }
    else { say.innerHTML = '<b>Кислорода нет.</b> Подай электроны и посмотри, что будет.'; kickSynthase(); }
    B.say(oxy ? 'Кислород включён.' : 'Кислород выключен.');
  });
  reset.addEventListener('click', function () {
    gen++; stepT.forEach(clearTimeout); stepT = [];
    synT = null; running = 0; hs = []; atp = 0;
    pool.innerHTML = ''; fly.innerHTML = '';
    if (!oxy) sw.click();
    stop.classList.remove('on'); steps([]); readout();
    say.textContent = 'Модель сброшена. Нажми «Подать электроны».';
  });
  readout();

  /* появление: мембрана «сшивается» — переносчики поднимаются на место */
  B.once(root, function () {
    Array.prototype.forEach.call(svg.querySelectorAll('.cx'), function (el, i) {
      B.anim(el, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 120, fill: 'backwards' });
    });
  });
})();
