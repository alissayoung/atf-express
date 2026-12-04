/* §43 — «Разведи по линиям»: 12 признаков из таблицы учебника — в анаболизм или в катаболизм. */
(function () {
  'use strict';
  var A = window.ATF, B = A.blocks, h = B.h;
  var root = B.$('st43'); if (!root) return;

  /* a — анаболизм, k — катаболизм. Порядок перемешан вручную, чтобы ответы не чередовались. */
  var TERMS = [
    ['Ассимиляция', 'a'],
    ['Расщепление сложных веществ до простых', 'k'],
    ['Гликолиз', 'k'],
    ['Поглощение энергии', 'a'],
    ['Пластический обмен', 'a'],
    ['Энергетический обмен', 'k'],
    ['Фотосинтез', 'a'],
    ['Выделение энергии', 'k'],
    ['Диссимиляция', 'k'],
    ['Синтез сложных веществ из простых', 'a'],
    ['Клеточное дыхание', 'k'],
    ['Синтез белков', 'a']
  ];
  var NAME = { a: 'анаболизм', k: 'катаболизм' };

  function depot(key, title, sub) {
    var cnt = h('small', { text: '0' });
    var ul = h('ul', { 'aria-label': title });
    var el = h('div', { class: 'depot depot--' + (key === 'a' ? 'ana' : 'kat') }, [
      h('div', { class: 'depot__h' }, [h('span', { text: title }), cnt]),
      h('p', { class: 'depot__sub', text: sub }),
      ul
    ]);
    return { el: el, ul: ul, cnt: cnt, n: 0 };
  }
  var D = {
    a: depot('a', 'Анаболизм', 'строит сложное, тратит энергию'),
    k: depot('k', 'Катаболизм', 'разбирает, выделяет энергию')
  };
  var card = h('div', { class: 'term__card' });
  var num = h('p', { class: 'term__n' });
  var bA = h('button', { type: 'button', class: 'sb', html: '← Анаболизм' });
  var bK = h('button', { type: 'button', class: 'sb', html: 'Катаболизм →' });
  var centre = h('div', { class: 'term' }, [num, card, h('div', { class: 'term__btns' }, [bA, bK])]);
  var say = h('p', { class: 'say', html: 'Куда отнести признак?<span class="kbd-hint"> Клавиши: A — анаболизм, K — катаболизм.</span>' });

  root.appendChild(h('div', { class: 'sort' }, [D.a.el, centre, D.k.el]));
  root.appendChild(say);

  var i = 0, mistakes = 0, busy = false;
  function show() {
    if (i >= TERMS.length) return finish();
    num.textContent = (i + 1) + ' из ' + TERMS.length;
    card.textContent = TERMS[i][0];
    bA.disabled = bK.disabled = false;
  }
  function answer(key) {
    if (busy || i >= TERMS.length) return;
    var t = TERMS[i];
    if (t[1] !== key) {
      mistakes++;
      B.shake(card);
      var why = t[1] === 'a' ? 'это синтез: из простого строится сложное, энергия поглощается.' : 'это распад: сложное расщепляется до простого, энергия выделяется.';
      say.className = 'say no';
      say.innerHTML = '<b>Нет, это ' + NAME[t[1]] + ':</b> ' + why;
      B.say('Нет, ' + t[0] + ' — ' + NAME[t[1]] + '.');
      return;
    }
    busy = true;
    say.className = 'say ok';
    say.innerHTML = '<b>Да:</b> «' + t[0] + '» — ' + NAME[key] + '.';
    var nx = TERMS[i + 1];
    B.say('Верно: ' + NAME[key] + '.' + (nx ? ' Следующий: ' + nx[0] + '.' : ''));
    var dx = key === 'a' ? -60 : 60;
    B.anim(card, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + dx + 'px) scale(.9)', opacity: 0 }], { duration: 260 })
      .then(function () {
        var li = h('li', { text: t[0] });
        D[key].ul.appendChild(li); D[key].n++; D[key].cnt.textContent = String(D[key].n);
        B.anim(li, [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
        i++; busy = false; show();
        B.anim(card, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
      });
  }
  function finish() {
    bA.disabled = bK.disabled = true;
    num.textContent = 'Готово · ошибок: ' + mistakes;
    centre.innerHTML = '';
    var again = h('button', { type: 'button', class: 'sb', text: 'Ещё раз' });
    again.addEventListener('click', reset);
    var coin = h('div', { class: 'bridge__coin', text: 'АТФ' });
    centre.appendChild(h('div', { class: 'bridge' }, [
      num,
      h('p', { html: '<b>Катаболизм</b> (справа): часть энергии запасается в АТФ' }),
      coin,
      h('p', { html: '<b>Анаболизм</b> (слева): АТФ тратится на синтез' }),
      again
    ]));
    B.anim(coin, [{ transform: 'scale(.4) rotate(-90deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    say.className = 'say ok';
    say.innerHTML = '<b>Две линии связаны через АТФ:</b> энергия распада частично запасается в АТФ, а клетка тратит АТФ на синтез веществ.';
    B.say('Готово. Ошибок: ' + mistakes + '. При катаболизме часть энергии запасается в АТФ, при анаболизме АТФ тратится на синтез.');
    again.focus({ preventScroll: true });
  }
  function reset() {
    i = 0; mistakes = 0;
    ['a', 'k'].forEach(function (k) { D[k].ul.innerHTML = ''; D[k].n = 0; D[k].cnt.textContent = '0'; });
    centre.innerHTML = '';
    centre.appendChild(num); centre.appendChild(card); centre.appendChild(h('div', { class: 'term__btns' }, [bA, bK]));
    say.className = 'say'; say.textContent = 'Куда отнести признак?';
    show(); bA.focus();
  }
  bA.addEventListener('click', function () { answer('a'); });
  bK.addEventListener('click', function () { answer('k'); });
  root.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var key = (e.key || '').toLowerCase();
    if (key === 'a' || key === 'ф') { e.preventDefault(); answer('a'); }
    else if (key === 'k' || key === 'л') { e.preventDefault(); answer('k'); }
  });
  show();

  /* появление: два депо разъезжаются из центра */
  B.once(root, function () {
    B.anim(D.a.el, [{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 520, fill: 'backwards' });
    B.anim(D.k.el, [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }], { duration: 520, fill: 'backwards' });
  });
})();
