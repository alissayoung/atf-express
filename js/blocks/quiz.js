/* Самотест «Проездной»: 12 вопросов по §40–46. Верно — дырка в билете, ошибка — крестик. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h;
  var box = B.$('quizBox'); if (!box) return;

  /* [вопрос, [варианты], индекс верного, пояснение, параграф-якорь] — только по конспекту */
  var Q = [
    ['Что входит в состав молекулы АТФ?', ['Аденин, дезоксирибоза и три остатка фосфорной кислоты', 'Аденин, рибоза и три остатка фосфорной кислоты', 'Рибоза и три аминокислоты'], 1,
      'Аденин — азотистое основание, рибоза — пятиуглеродный сахар, и три остатка фосфорной кислоты.', 'p40'],
    ['Сколько энергии выделяется при гидролизе АТФ до АДФ (в стандартных условиях)?', ['30,5 кДж/моль', '3,05 кДж/моль', '305 кДж/моль'], 0,
      'При гидролизе АТФ образуются АДФ и фосфат и выделяется 30,5 кДж/моль энергии.', 'p40'],
    ['Как называется восстановление АТФ из АДФ?', ['Гидролиз', 'Гликолиз', 'Фосфорилирование'], 2,
      'Фосфорилирование — восстановление АТФ из АДФ.', 'p40'],
    ['Где идёт гликолиз?', ['В цитоплазме', 'В матриксе митохондрий', 'На внутренней мембране'], 0,
      'Гликолиз — бескислородный этап, он идёт в цитоплазме.', 'p41'],
    ['Каков чистый выход АТФ при гликолизе одной молекулы глюкозы?', ['4 АТФ', '2 АТФ', '36 АТФ'], 1,
      'В подготовительной фазе расходуются 2 АТФ, в энергетической образуются 4. Чистый выход — 2.', 'p41'],
    ['Зачем клетке брожение при нехватке кислорода?', ['Чтобы получить 36 АТФ', 'Чтобы запасти кислород', 'Чтобы восстановить НАД⁺ и продолжить гликолиз'], 2,
      'Брожение возвращает НАД⁺ — без него гликолиз остановился бы.', 'p41'],
    ['Что служит конечным акцептором электронов при аэробном дыхании?', ['Кислород', 'НАД⁺', 'Углекислый газ'], 0,
      'Кислород принимает электроны и вместе с протонами образует воду.', 'p42'],
    ['Сколько АТФ даёт кислородный этап по школьной схеме?', ['2', '36', '38'], 1,
      'Кислородный этап — 36 АТФ, вместе с гликолизом — 38. Современная оценка общего выхода — около 30–32.', 'p44'],
    ['Анаболизм — это…', ['Синтез сложных веществ из простых с поглощением энергии', 'Расщепление веществ с выделением энергии', 'Удаление конечных продуктов обмена'], 0,
      'Анаболизм (ассимиляция, пластический обмен): синтез сложных веществ, энергия поглощается.', 'p43'],
    ['Что происходит на подготовительном этапе энергетического обмена?', ['Из глюкозы образуются две молекулы ПВК, чистый выход — 2 АТФ', 'Сложные органические вещества расщепляются до простых, АТФ не образуется', 'Вещества полностью окисляются до CO₂ и H₂O'], 1,
      'В ЖКТ и лизосомах белки → аминокислоты, жиры → глицерин и жирные кислоты и т. д. Энергия рассеивается в виде тепла.', 'p44'],
    ['Почему митохондрии называют полуавтономными?', ['У них нет мембран', 'Они живут вне клетки', 'Имеют собственную ДНК и размножаются делением, но зависят от генов ядра'], 2,
      'Собственный генетический аппарат и деление — но без генов ядра митохондрия не обходится.', 'p45'],
    ['Как называется образование АТФ за счёт энергии протонного градиента?', ['Хемиосмос', 'Брожение', 'Гликолиз'], 0,
      'Хемиосмос — образование АТФ за счёт энергии протонного градиента: H⁺ возвращаются в матрикс через АТФ-синтазу.', 'p46']
  ];
  /* Куда показать при ошибке: [подпись кнопки, функция → элемент (может перевести стенд в нужное состояние)] */
  function q$(sel) { return document.querySelector(sel); }
  function st44(v) { var r = q$('#st44 .range'); if (r) { r.value = v; r.dispatchEvent(new Event('input')); } return q$('#st44 .stage3'); }
  function st45(part) {
    var ex = q$('#st45 .mode button'); if (ex && ex.getAttribute('aria-pressed') !== 'true') ex.click();
    var g = q$('#st45 [data-part="' + part + '"]'); if (g) g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return q$('#st45 .info');
  }
  var SPOT = [
    ['молекула АТФ, §40', function () { return q$('#st40 svg'); }],
    ['30,5 кДж/моль, §40', function () { return q$('#p40 .big-num'); }],
    ['стенд §40: «Вернуть фосфат»', function () { var b = q$('#st40 .sb:not(.sb--main)'); return b; }],
    ['стенд §44: цитоплазма', function () { return st44(2); }],
    ['стенд §41: баланс фаз', function () { return q$('#st41 .slots'); }],
    ['«Два поезда»: брожение', function () { return q$('#stRace .lane--no'); }],
    ['стенд §46: кислород', function () { return q$('#st46 .switch'); }],
    ['стенд §44: кислородный этап', function () { return st44(3); }],
    ['стенд §43: анаболизм', function () { return q$('#st43 .depot--ana'); }],
    ['стенд §44: подготовительный этап', function () { return st44(1); }],
    ['стенд §45: кольцевая ДНК', function () { return st45('dna'); }],
    ['стенд §46: АТФ-синтаза', function () { return q$('#steps46 li[data-s="5"]') && q$('#st46 svg'); }]
  ];
  var PAR = { p40: '§40', p41: '§41', p42: '§42', p43: '§43', p44: '§44', p45: '§45', p46: '§46' };

  /* ── билет ── */
  var holes = h('ol', { class: 'holes', 'aria-label': 'Билет: 12 клеток' });
  Q.forEach(function (q, i) { holes.appendChild(h('li', { text: String(i + 1), 'aria-label': 'Вопрос ' + (i + 1) + ': ответа пока нет' })); });
  var score = h('p', { class: 'ticket__score', text: 'Пробито: 0 из 12' });
  var ticket = h('div', { class: 'ticket' }, [
    h('div', { class: 'ticket__top' }, [h('b', { text: 'ПРОЕЗДНОЙ' }), h('span', { text: '§40–46' })]),
    holes, score
  ]);
  var card = h('div', { class: 'qcard' });
  box.appendChild(card);
  box.appendChild(ticket);

  var list = [], pos = 0, res = {}, locked = false;
  function start(onlyWrong) {
    list = onlyWrong ? Object.keys(res).filter(function (k) { return !res[k]; }).map(Number) : Q.map(function (_, i) { return i; });
    if (!onlyWrong) {
      res = {};
      Array.prototype.forEach.call(holes.children, function (li, i) { li.className = ''; li.textContent = String(i + 1); li.setAttribute('aria-label', 'Вопрос ' + (i + 1) + ': ответа пока нет'); });
    }
    pos = 0; show();
  }
  function updScore() {
    var n = Object.keys(res).filter(function (k) { return res[k]; }).length;
    score.textContent = 'Пробито: ' + n + ' из ' + Q.length;
    return n;
  }
  function show() {
    locked = false;
    var qi = list[pos], q = Q[qi];
    Array.prototype.forEach.call(holes.children, function (li, i) { li.classList.toggle('cur', i === qi); });
    card.innerHTML = '';
    var qh = h('p', { class: 'qcard__q', id: 'qq', text: q[0] });
    var opts = h('div', { class: 'opts', role: 'group', 'aria-labelledby': 'qq' });
    q[1].forEach(function (o, oi) {
      var b = h('button', { type: 'button', class: 'opt' }, [h('kbd', { text: String(oi + 1) }), h('span', { text: o })]);
      b.addEventListener('click', function () { answer(oi); });
      opts.appendChild(b);
    });
    card.appendChild(h('p', { class: 'qcard__n', text: 'Вопрос ' + (pos + 1) + ' из ' + list.length + ' · клетка ' + (qi + 1) }));
    card.appendChild(qh);
    card.appendChild(opts);
    B.anim(card, [{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
  }
  function answer(oi) {
    if (locked) return;
    locked = true;
    var qi = list[pos], q = Q[qi], ok = oi === q[2];
    res[qi] = ok;
    var bs = card.querySelectorAll('.opt');
    Array.prototype.forEach.call(bs, function (b, i) {
      b.disabled = true;
      if (i === q[2]) b.classList.add('right');
      else if (i === oi) b.classList.add('wrong');
    });
    var li = holes.children[qi];
    li.classList.remove('cur'); li.classList.add(ok ? 'hit' : 'miss');
    li.textContent = ok ? '' : '×';
    li.setAttribute('aria-label', 'Вопрос ' + (qi + 1) + ': ' + (ok ? 'верно' : 'ошибка'));
    if (ok) B.anim(li, [{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    else B.shake(bs[oi]);
    updScore();
    var last = pos >= list.length - 1;
    var nextB = h('button', { type: 'button', class: 'sb sb--main', text: last ? 'Итог' : 'Дальше →' });
    nextB.addEventListener('click', function () { if (last) finish(); else { pos++; show(); focusFirst(); } });
    var link = h('a', { href: '#' + q[4], text: 'перечитать ' + PAR[q[4]] });
    var kids = [h('p', { html: '<b>' + (ok ? 'Верно.' : 'Не так.') + '</b> ' + q[3] })];
    if (!ok && SPOT[qi]) {
      var sp = h('button', { type: 'button', class: 'sb sb--sm', text: 'Показать на стенде → ' + SPOT[qi][0] });
      sp.addEventListener('click', function () { B.spot(SPOT[qi][1](), box, 'к вопросу ' + (qi + 1)); });
      kids.push(sp);
    }
    kids.push(h('p', {}, [link]));
    card.appendChild(h('div', { class: 'explain' }, kids));
    card.appendChild(h('div', { class: 'sbar' }, [nextB]));
    B.say((ok ? 'Верно. ' : 'Не так. Правильно: ' + q[1][q[2]] + '. ') + q[3]);
    nextB.focus({ preventScroll: true });
  }
  function focusFirst() { var f = card.querySelector('.opt'); if (f) f.focus({ preventScroll: true }); }
  function finish() {
    Array.prototype.forEach.call(holes.children, function (li) { li.classList.remove('cur'); });
    var n = updScore(), wrong = Q.length - n;
    var verdict = n === 12 ? 'Проездной пробит полностью — можно на контрольную.' : n >= 9 ? 'Почти весь маршрут. Повтори ошибки.' : n >= 6 ? 'Половина пути. Пройди ошибки ещё раз.' : 'Стоит проехать маршрут заново — схема сверху поможет.';
    card.innerHTML = '';
    var again = h('button', { type: 'button', class: 'sb sb--main', text: 'Пройти заново' });
    again.addEventListener('click', function () { start(false); focusFirst(); });
    var kids = [again];
    if (wrong) {
      var wb = h('button', { type: 'button', class: 'sb', text: 'Только ошибки (' + wrong + ')' });
      wb.addEventListener('click', function () { start(true); focusFirst(); });
      kids.push(wb);
    }
    var big = h('p', { class: 'qend__big', text: n + ' / 12' });
    card.appendChild(h('div', { class: 'qend' }, [h('p', { class: 'qcard__n', text: 'Итог' }), big, h('p', { text: verdict }), h('div', { class: 'sbar' }, kids)]));
    B.anim(big, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    B.say('Итог: ' + n + ' из 12. ' + verdict);
    again.focus({ preventScroll: true });
  }

  /* клавиши 1–3, когда фокус внутри теста */
  box.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || locked) return;
    var n = +e.key;
    if (n >= 1 && n <= 3 && card.querySelectorAll('.opt').length >= n) { e.preventDefault(); answer(n - 1); }
  });
  start(false);

  /* появление: билет «выезжает» из кассы */
  B.once(box, function () {
    B.anim(ticket, [{ opacity: 0, transform: 'translateY(24px) rotate(-3deg)' }, { opacity: 1, transform: 'none' }], { duration: 560, fill: 'backwards' });
  });
})();
