/* АТФ-Экспресс — карта: построение SVG, поезд, проезд, эффекты внутри схемы. */
(function () {
  'use strict';
  var A = window.ATF, S = A.state;
  var NS = 'http://www.w3.org/2000/svg', XL = 'http://www.w3.org/1999/xlink';

  var svg, geo, mobile, layers = {}, nodes = {}, segEls = {}, ringEl, train = {}, labelEls = [], zoneEls = [];
  var u = 1, uid = 0, trip = null;
  var liveKey = '', liveTimer = 0;

  function el(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) {
      if (attrs[k] === null || attrs[k] === undefined) continue;
      if (k === 'href') { n.setAttribute('href', attrs[k]); n.setAttributeNS(XL, 'xlink:href', attrs[k]); }
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  function lineVar(line) { return 'var(--' + line + ')'; }
  function pt(id) { return geo.st[id]; }

  /* ---------- Митохондрия ---------- */
  function finger(g, side, a, w, d, inner) {
    var r = w / 2, x0 = inner[0], y0 = inner[1], x1 = inner[0] + inner[2], y1 = inner[1] + inner[3], p, cover;
    if (side === 'top') {
      p = 'M' + a + ' ' + (y0 - 2) + ' V' + (y0 + d - r) + ' A' + r + ' ' + r + ' 0 0 0 ' + (a + w) + ' ' + (y0 + d - r) + ' V' + (y0 - 2);
      cover = [a + 1.5, y0 - 3, w - 3, 6];
    } else if (side === 'bottom') {
      p = 'M' + a + ' ' + (y1 + 2) + ' V' + (y1 - d + r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (a + w) + ' ' + (y1 - d + r) + ' V' + (y1 + 2);
      cover = [a + 1.5, y1 - 3, w - 3, 6];
    } else if (side === 'right') {
      p = 'M' + (x1 + 2) + ' ' + a + ' H' + (x1 - d + r) + ' A' + r + ' ' + r + ' 0 0 0 ' + (x1 - d + r) + ' ' + (a + w) + ' H' + (x1 + 2);
      cover = [x1 - 3, a + 1.5, 6, w - 3];
    } else {
      p = 'M' + (x0 - 2) + ' ' + a + ' H' + (x0 + d - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x0 + d - r) + ' ' + (a + w) + ' H' + (x0 - 2);
      cover = [x0 - 3, a + 1.5, 6, w - 3];
    }
    el('path', { d: p, class: 'crista' }, g);
    el('rect', { x: cover[0], y: cover[1], width: cover[2], height: cover[3], class: 'crista-mouth' }, g);
  }

  function drawMito() {
    var m = geo.mito, g = el('g', { class: 'mito', 'data-k': 'mito' }, layers.base);
    el('rect', { x: m.outer[0], y: m.outer[1], width: m.outer[2], height: m.outer[3], rx: m.outer[4], class: 'mito-outer' }, g);
    el('rect', { x: m.inner[0], y: m.inner[1], width: m.inner[2], height: m.inner[3], rx: m.inner[4], class: 'mito-inner' }, g);
    ['top', 'bottom', 'right', 'left'].forEach(function (side) {
      (m[side] || []).forEach(function (f) { finger(g, side, f[0], f[1], f[2], m.inner); });
    });
    layers.mito = g;
  }

  /* ---------- Линии ---------- */
  function drawTracks() {
    Object.keys(geo.seg).forEach(function (key) {
      var to = key.split('>')[1], line = A.stations[to].line;
      var p = el('path', { d: geo.seg[key], class: 'trk', 'data-seg': key, 'data-line': line, 'data-flow': 'matter', id: 'seg-' + key.replace('>', '-') + '-' + uid }, layers.tracks);
      p.style.stroke = lineVar(line);
      segEls[key] = p;
    });
    ringEl = el('path', { d: geo.ring.d, class: 'trk ring', 'data-seg': 'ring', 'data-line': 'l2', 'data-flow': 'matter', 'data-k': 'krebs' }, layers.tracks);
    ringEl.style.stroke = lineVar('l2');
    /* стрелки направления на кольце */
    var len = ringEl.getTotalLength();
    [0.3, 0.62].forEach(function (f) {
      var a = ringEl.getPointAtLength(len * f), b = ringEl.getPointAtLength(len * f + 2);
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      el('path', { d: 'M-5 -5 L2 0 L-5 5', class: 'ring-chev', transform: 'translate(' + a.x + ' ' + a.y + ') rotate(' + ang + ')' }, layers.tracks);
    });
  }

  /* ---------- Станции ---------- */
  var kOf = { S1: 'glucose', S3: 'fork nadh', S4: 'nadh co2', S5: 'krebs nadh co2', S6: 'electron nadh o2', S7: 'synthase atp hplus', F1: 'fork', F2: 'fork co2' };

  function drawStations() {
    Object.keys(geo.st).forEach(function (id) {
      var s = A.stations[id], p = geo.st[id];
      var g = el('g', {
        class: 'st st--' + s.kind, 'data-id': id, 'data-k': kOf[id] || null, role: 'button', tabindex: '0',
        transform: 'translate(' + p[0] + ' ' + p[1] + ')'
      }, layers.stations);
      g.style.setProperty('--c', lineVar(s.line));
      el('circle', { r: 26, class: 'st-hit' }, g);
      el('circle', { r: s.kind === 'synthase' ? 30 : 23, class: 'st-halo' }, g);
      if (s.kind === 'interchange') {
        el('rect', { x: -24, y: -14, width: 48, height: 28, rx: 14, class: 'st-mark' }, g);
      } else if (s.kind === 'terminus') {
        el('rect', { x: -12, y: -12, width: 24, height: 24, rx: 3, class: 'st-mark' }, g);
      } else if (s.kind === 'synthase') {
        el('circle', { r: 20, class: 'st-mark st-mark--atp' }, g);
        var rot = el('g', { class: 'rotor' }, g);
        el('circle', { r: 14, class: 'rotor-box' }, rot);
        [0, 120, 240].forEach(function (a) {
          el('path', { d: 'M0 0 L0 -13', transform: 'rotate(' + a + ')', class: 'rotor-arm' }, rot);
        });
        el('circle', { r: 3.5, class: 'rotor-hub' }, rot);
      } else {
        el('circle', { r: 12, class: 'st-mark' }, g);
      }
      nodes[id] = g;
    });
  }

  function drawLabels() {
    labelEls = [];
    Object.keys(geo.lbl).forEach(function (id) {
      var L = geo.lbl[id], s = A.stations[id];
      var t = el('text', { class: 'lbl', 'text-anchor': L[2], 'data-for': id }, layers.labels);
      var n = el('tspan', { class: 'lbl-name', x: L[0], text: s.name }, t);
      var sb = el('tspan', { class: 'lbl-sub', x: L[0], text: A.subText(id, S.model) }, t);
      labelEls.push({ id: id, t: t, n: n, sb: sb, L: L });
    });
    zoneEls = geo.zones.map(function (z) {
      return el('text', { class: 'zone' + (z[4] ? ' zone--' + z[4] : ''), x: z[1], y: z[2], 'text-anchor': z[3], text: z[0] }, layers.labels);
    });
  }

  /* ---------- Потоки e⁻ и H⁺ ---------- */
  function dots(path, cls, n, dur, parent) {
    if (!path.id) path.id = 'fp' + (uid) + '-' + Math.random().toString(36).slice(2, 7);
    for (var i = 0; i < n; i++) {
      var c = el('circle', { r: cls === 'dot-e' ? 4.5 : 5, class: 'dot ' + cls }, parent);
      var am = el('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', begin: (-(dur / n) * i).toFixed(2) + 's', rotate: '0' }, c);
      el('mpath', { href: '#' + path.id }, am);
    }
  }

  function drawFlows() {
    var f = geo.flow, g = layers.flows;
    var gh = el('g', { 'data-flow': 'h', 'data-k': 'hplus', class: 'flow-h' }, g);
    f.pump.forEach(function (d) {
      var p = el('path', { d: d, class: 'fl fl-h', 'marker-end': 'url(#mh' + uid + ')' }, gh);
      dots(p, 'dot-h', 2, 1.3, gh);
    });
    var ret = el('path', { d: f.ret, class: 'fl fl-h fl-ret', 'marker-end': 'url(#mh' + uid + ')' }, gh);
    dots(ret, 'dot-h', 3, 1.6, gh);
    f.chips.forEach(function (c) {
      var cg = el('g', { class: 'hchip', transform: 'translate(' + c[0] + ' ' + c[1] + ')' }, gh);
      el('circle', { r: 12 }, cg);
      el('text', { y: 4.5, 'text-anchor': 'middle', text: 'H⁺' }, cg);
    });
    if (f.hLabel) layers.hLabel = el('text', { class: 'flow-lbl flow-lbl--h', x: f.hLabel[0], y: f.hLabel[1], 'text-anchor': f.hLabel[2], text: '← H⁺ копятся' }, gh);

    var ge = el('g', { 'data-flow': 'e', 'data-k': 'electron', class: 'flow-e' }, g);
    var ep = el('path', { d: f.e, class: 'fl fl-e', 'marker-end': 'url(#me' + uid + ')' }, ge);
    dots(ep, 'dot-e', 3, 1.2, ge);
    layers.o2 = el('text', { class: 'flow-lbl flow-lbl--o2', 'data-k': 'o2', x: f.o2[0], y: f.o2[1], 'text-anchor': f.o2[2] }, ge);
    layers.o2.innerHTML = '';
    el('tspan', { class: 'o2-strong', text: 'O₂' }, layers.o2);
    el('tspan', { text: f.o2[3] || ' + 4e⁻ + 4H⁺ → 2H₂O' }, layers.o2);

    if (f.note) {
      var gn = el('g', { class: 'note', 'aria-hidden': 'true' }, g);
      layers.noteHi = [el('rect', { class: 'note-hi' }, gn), el('rect', { class: 'note-hi' }, gn)];
      layers.note = [
        el('text', { class: 'note-t', x: f.note.x, y: f.note.y, text: 'бóльшая часть' }, gn),
        el('text', { class: 'note-t', x: f.note.x + 6, y: f.note.y + 30, text: 'АТФ — здесь' }, gn)
      ];
      el('path', { d: f.note.arrow, class: 'note-arrow', 'marker-end': 'url(#mk' + uid + ')' }, gn);
    }

    var nq = el('g', { class: 'need-o2', transform: 'translate(' + f.needO2[0] + ' ' + f.needO2[1] + ')' }, layers.top);
    layers.needRect = el('rect', { class: 'need-bg', rx: 8 }, nq);
    layers.needText = el('text', { class: 'need-t', 'text-anchor': 'middle', text: 'Без O₂ дыхательная цепь стоит' }, nq);
    layers.need = nq;
  }

  function drawDefs() {
    var d = el('defs', null, svg);
    [['me', 'var(--electron)'], ['mh', 'var(--hplus)'], ['mk', 'var(--ink)']].forEach(function (m) {
      var mk = el('marker', { id: m[0] + uid, viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto-start-reverse', markerUnits: 'strokeWidth' }, d);
      var p = el('path', { d: 'M0 0 L10 5 L0 10 z' }, mk);
      p.style.fill = m[1];
    });
  }

  /* ---------- Поезд ---------- */
  function drawTrain() {
    var w = geo.train[0], h = geo.train[1];
    var g = el('g', { class: 'train', 'data-flow': 'matter', 'aria-hidden': 'true' }, layers.train);
    var body = el('g', { class: 'train-body' }, g);
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, class: 'train-car' }, body);
    el('rect', { x: w / 2 - 7, y: -h / 2 + 5, width: 3, height: h - 10, rx: 1.5, class: 'train-nose' }, body);
    var gOuter = el('g', { class: 'glyph-pos' }, g);
    var glyph = el('g', { class: 'glyph' }, gOuter);
    train = { g: g, body: body, glyph: glyph, k: h / 30, x: 0, y: 0, cargo: null };
    if (!mobile) {
      var pl = el('g', { class: 'plate' }, layers.top);
      train.plateRect = el('rect', { rx: 6, class: 'plate-bg' }, pl);
      train.plateText = el('text', { class: 'plate-t', 'text-anchor': 'middle' }, pl);
      train.plate = pl;
    }
  }

  var glyphs = {
    glucose: function (g) { hex(g, 0, 0, 9.5); },
    glucoseP: function (g) { hex(g, -4, 0, 8.5); coin(g, 9, -6, 3.8); coin(g, 9, 6, 3.8); },
    pvk: function (g) { tri(g, -8); tri(g, 8); },
    acetyl: function (g) { dia(g, -8); dia(g, 8); },
    electrons: function (g) { eDot(g, -8); eDot(g, 8); },
    lactate: function (g) { tri(g, -8); tri(g, 8); el('circle', { cx: -8, cy: 2, r: 2.2, class: 'g-ink' }, g); el('circle', { cx: 8, cy: 2, r: 2.2, class: 'g-ink' }, g); },
    ethanol: function (g) {
      el('rect', { x: -16, y: -3.5, width: 13, height: 8, rx: 4, class: 'g-w' }, g);
      el('rect', { x: -1, y: -3.5, width: 13, height: 8, rx: 4, class: 'g-w' }, g);
      el('circle', { cx: 16, cy: -6, r: 3, class: 'g-o' }, g);
    },
    empty: function (g) { el('circle', { cx: -8, r: 6, class: 'g-o g-dash' }, g); el('circle', { cx: 8, r: 6, class: 'g-o g-dash' }, g); },
    atp: function (g) { coin(g, -12, 0, 5.6); coin(g, 0, 0, 5.6); coin(g, 12, 0, 5.6); }
  };
  function hex(g, cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    el('polygon', { points: pts.join(' '), class: 'g-w' }, g);
  }
  function tri(g, cx) { el('polygon', { points: cx + ',-7 ' + (cx - 6.5) + ',6 ' + (cx + 6.5) + ',6', class: 'g-w' }, g); }
  function dia(g, cx) { el('polygon', { points: cx + ',-7.5 ' + (cx + 6) + ',0 ' + cx + ',7.5 ' + (cx - 6) + ',0', class: 'g-w' }, g); }
  function coin(g, cx, cy, r) { el('circle', { cx: cx, cy: cy, r: r, class: 'g-coin' }, g); }
  function eDot(g, cx) { el('circle', { cx: cx, r: 6.5, class: 'g-w' }, g); el('path', { d: 'M' + (cx - 3) + ' 0 H' + (cx + 3), class: 'g-minus' }, g); }

  function setCargo(kind, animate) {
    if (train.cargo === kind && !animate) return;
    train.cargo = kind;
    var g = train.glyph;
    while (g.firstChild) g.removeChild(g.firstChild);
    var inner = el('g', { transform: 'scale(' + train.k + ')' }, g);
    glyphs[kind](inner);
    if (animate && !S.reduced && g.animate) {
      g.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: .7 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: A.ms('--t-glyph'), easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }

  function setTrainColor(line) { train.g.style.setProperty('--c', lineVar(line)); }

  function placeTrain(x, y, ang) {
    train.x = x; train.y = y;
    train.g.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
    train.body.setAttribute('transform', 'rotate(' + (ang || 0).toFixed(2) + ')');
  }

  /* Угол поезда на станции — по направлению прибытия. */
  function angleAt(id) {
    var list = A.ids(S.route), i = list.indexOf(id), key, p;
    if (i > 0) key = list[i - 1] + '>' + id;
    if (key && segEls[key]) {
      p = segEls[key]; var L = p.getTotalLength();
      var a = p.getPointAtLength(Math.max(0, L - 2)), b = p.getPointAtLength(L);
      return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    }
    var nxt = Object.keys(segEls).filter(function (k) { return k.indexOf(id + '>') === 0; })[0];
    if (nxt) { p = segEls[nxt]; var a2 = p.getPointAtLength(0), b2 = p.getPointAtLength(2); return Math.atan2(b2.y - a2.y, b2.x - a2.x) * 180 / Math.PI; }
    return 0;
  }

  function showPlate(id) {
    if (!train.plate) return;
    if (geo.cap[id] === null) { hidePlate(); return; }
    var s = A.stations[id], off = geo.cap[id] || [0, 44];
    train.plateText.textContent = s.cap;
    var x = train.x + off[0], y = train.y + off[1];
    var fs = parseFloat(train.plateText.getAttribute('font-size')) || 14;
    var w = train.plateText.getComputedTextLength() + fs * 1.1, h = fs * 1.7;
    train.plateText.setAttribute('x', x); train.plateText.setAttribute('y', y + fs * 0.36);
    train.plateRect.setAttribute('x', x - w / 2); train.plateRect.setAttribute('y', y - h / 2);
    train.plateRect.setAttribute('width', w); train.plateRect.setAttribute('height', h);
    train.plate.classList.add('on');
  }
  function hidePlate() { if (train.plate) train.plate.classList.remove('on'); }

  /* На АТФ-синтазе поезд встаёт чуть раньше, чтобы ротор было видно. */
  var TRIM = { S7: 44 };
  function parkPoint(id) {
    var p = pt(id), list = A.ids(S.route), i = list.indexOf(id), key = i > 0 ? list[i - 1] + '>' + id : null;
    if (TRIM[id] && key && segEls[key]) {
      var P = segEls[key], L = P.getTotalLength(), q = P.getPointAtLength(Math.max(0, L - TRIM[id]));
      return [q.x, q.y];
    }
    return p;
  }

  function parkAt(id) {
    var p = parkPoint(id);
    placeTrain(p[0], p[1], angleAt(id));
    setTrainColor(A.stations[id].line);
    setCargo(A.stations[id].cargo, false);
    showPlate(id);
  }

  /* Проезд по цепочке путей; Promise по прибытии. */
  function travel(fromId, toId) {
    var key = fromId + '>' + toId, parts = [];
    if (!segEls[key]) { parkAt(toId); return Promise.resolve(); }
    parts.push({ el: segEls[key], line: A.stations[toId].line });
    if (toId === 'S5') { parts.push({ el: ringEl, line: 'l2' }); parts.push({ el: ringEl, line: 'l2' }); }  /* 2 оборота на 1 глюкозу */
    parts.forEach(function (p) { p.len = p.el.getTotalLength(); });
    var total = parts.reduce(function (a, p) { return a + p.len; }, 0) - (TRIM[toId] || 0);
    if (S.reduced) { parkAt(toId); return Promise.resolve(); }

    hidePlate();
    var base = A.ms('--t-move');
    var unit = mobile ? 2.4 : 1.7;
    var dur = Math.max(base * 0.75, Math.min(base * 3, total * unit));
    var t0 = performance.now();
    return new Promise(function (res) {
      trip = { res: res, to: toId, raf: 0 };
      function frame(now) {
        var t = Math.min(1, (now - t0) / dur);
        var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        var d = e * total, i = 0;
        while (i < parts.length - 1 && d > parts[i].len) { d -= parts[i].len; i++; }
        var P = parts[i].el, dd = Math.min(d, parts[i].len);
        var a = P.getPointAtLength(Math.max(0, dd - 1)), b = P.getPointAtLength(Math.min(parts[i].len, dd + 1)), c = P.getPointAtLength(dd);
        placeTrain(c.x, c.y, Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI);
        setTrainColor(parts[i].line);
        if (t < 1) trip.raf = requestAnimationFrame(frame);
        else { trip = null; parkAt(toId); res(); }
      }
      trip.raf = requestAnimationFrame(frame);
    });
  }

  /* ---------- Состояние схемы ---------- */
  function update() {
    var route = S.route, list = A.ids(route), cur = list[S.idx];
    var onRoute = {}, segState = {};
    list.forEach(function (id, i) { onRoute[id] = i; });
    for (var i = 1; i < list.length; i++) segState[list[i - 1] + '>' + list[i]] = i <= S.idx ? 'done' : 'ahead';

    Object.keys(segEls).forEach(function (k) {
      var c = segEls[k].classList;
      c.remove('done', 'ahead', 'closed');
      if (!route) { if (segState[k]) c.add(segState[k]); return; }
      c.add(segState[k] || 'closed');
    });
    ringEl.classList.remove('done', 'ahead', 'closed');
    if (route) ringEl.classList.add(route === 'aerobic' ? (S.idx >= 4 ? 'done' : 'ahead') : 'closed');

    Object.keys(nodes).forEach(function (id) {
      var c = nodes[id].classList, inR = id in onRoute;
      c.toggle('off', !!route && !inR && !(id === 'S3'));
      c.toggle('cur', id === cur);
      c.toggle('passed', inR && onRoute[id] < S.idx);
      var s = A.stations[id];
      nodes[id].setAttribute('aria-label', 'Станция «' + s.name + '», ' + A.subText(id, S.model) + (id === cur ? ' — поезд здесь' : ''));
      if (id === cur) nodes[id].setAttribute('aria-current', 'step'); else nodes[id].removeAttribute('aria-current');
    });
    labelEls.forEach(function (L) {
      L.sb.textContent = A.subText(L.id, S.model);
      L.t.classList.toggle('off', !!route && !(L.id in onRoute));
      /* текст появляется по шагам: подпись видна, когда поезд доехал до станции */
      L.t.classList.toggle('ahead', !(L.id in onRoute) || onRoute[L.id] > S.idx);
    });
    /* подписи митохондрии тоже появляются по шагам: у дыхательной цепи и у АТФ-синтазы */
    svg.classList.toggle('r-s6', route === 'aerobic' && S.idx >= 5);
    svg.classList.toggle('r-s7', route === 'aerobic' && S.idx >= 6);
    var ferment = route === 'lactic' || route === 'alcohol';
    svg.classList.toggle('ferment', ferment);
    /* Потоки и ротор двигаются не дольше --t-loop (WCAG 2.2.2), при брожении — стоят. */
    var want = !S.reduced && !ferment && (cur === 'S6' || cur === 'S7' || S.focus === 'e' || S.focus === 'h');
    var key = want ? cur + '|' + (S.focus || '') : '';
    if (key !== liveKey) { liveKey = key; runLive(want, cur); }
    if (S.focus) svg.setAttribute('data-focus', S.focus); else svg.removeAttribute('data-focus');
    layout();
  }

  function setLive(on, cur) {
    layers.flows.classList.toggle('live', on);
    try { if (on) svg.unpauseAnimations(); else svg.pauseAnimations(); } catch (e) {}
    var rotor = nodes.S7 && nodes.S7.querySelector('.rotor');
    if (rotor) rotor.classList.toggle('spin', on && cur === 'S7');
  }
  function runLive(on, cur) {
    clearTimeout(liveTimer);
    setLive(on, cur);
    if (on) liveTimer = setTimeout(function () { setLive(false, cur); }, A.ms('--t-loop') || 5000);
  }
  /* Повторить движение потоков (клик по текущей станции). */
  function kick() {
    var cur = A.currentId(), ferment = S.route === 'lactic' || S.route === 'alcohol';
    if (!S.reduced && !ferment && (cur === 'S6' || cur === 'S7' || S.focus === 'e' || S.focus === 'h')) runLive(true, cur);
  }
  function stopMotion() { clearTimeout(liveTimer); if (layers.flows) setLive(false, ''); liveKey = ''; }

  /* ---------- Масштаб подписей: размер на экране не меньше токена ---------- */
  function px(name) { return parseFloat(getComputedStyle(document.body).getPropertyValue(name)) || 14; }
  function layout() {
    var ctm = svg.getScreenCTM();
    if (!ctm || !ctm.a) return;
    u = 1 / ctm.a;
    var fn = px('--lbl') * u, fs = px('--lbl-sub') * u, fz = px('--lbl-zone') * u;
    labelEls.forEach(function (L) {
      var y = L.L[1];
      L.t.setAttribute('font-size', fn);
      L.sb.setAttribute('font-size', fs);
      L.n.setAttribute('y', y);
      L.sb.setAttribute('y', y + fs * 1.22);
    });
    /* подписи над линией (якорь выше станции) — растут вверх, чтобы не наезжать на станцию */
    labelEls.forEach(function (L) {
      var p = geo.st[L.id];
      if (L.L[2] !== 'start' && L.L[1] < p[1] && L.id !== 'S5') {
        var bottom = p[1] - (L.id === 'S3' ? 14 : (A.stations[L.id].kind === 'synthase' ? 20 : 12)) - fs * 0.55;
        var sy = Math.min(L.L[1] + fs * 1.22, bottom);
        L.sb.setAttribute('y', sy); L.n.setAttribute('y', sy - fs * 1.22);
      }
    });
    zoneEls.forEach(function (z) { z.setAttribute('font-size', fz); });
    [layers.o2, layers.hLabel].forEach(function (t) { if (t) t.setAttribute('font-size', fs); });
    if (layers.note) {
      var fh = Math.max(26, 22 * u);
      layers.note.forEach(function (t, i) {
        t.setAttribute('font-size', fh);
        try {
          var b = t.getBBox(), r = layers.noteHi[i];
          r.setAttribute('x', b.x - 4); r.setAttribute('y', b.y + b.height * .45);
          r.setAttribute('width', b.width + 8); r.setAttribute('height', b.height * .42);
        } catch (e) {}
      });
    }
    layers.needText.setAttribute('font-size', fs);
    try {
      var nb = layers.needText.getBBox();
      layers.needRect.setAttribute('x', nb.x - 12); layers.needRect.setAttribute('y', nb.y - 7);
      layers.needRect.setAttribute('width', nb.width + 24); layers.needRect.setAttribute('height', nb.height + 14);
    } catch (e) {}
    if (train.plateText) {
      train.plateText.setAttribute('font-size', px('--lbl-sub') * u);
      if (train.plate.classList.contains('on')) showPlate(A.currentId());
    }
    svg.style.setProperty('--u', u);
  }

  /* ---------- Эффекты ---------- */
  function puff(id, n, text) {
    if (S.reduced) return;
    var p = pt(id);
    for (var i = 0; i < n; i++) {
      var t = el('text', { class: 'puff', 'data-flow': 'matter', x: p[0] + (i - (n - 1) / 2) * 34 * u, y: p[1] - 22 * u, 'text-anchor': 'middle', 'font-size': px('--lbl-sub') * u, text: text || 'CO₂' }, layers.top);
      if (!t.animate) { t.remove(); continue; }
      (function (t, i) {
        var an = t.animate([{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'translateY(' + (-46 * u) + 'px)', opacity: 0 }],
          { duration: 1400, delay: i * 180, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
        an.onfinish = an.oncancel = function () { t.remove(); };
      })(t, i);
    }
  }

  function clientPoint(x, y) {
    var ctm = svg.getScreenCTM(), p = svg.createSVGPoint();
    if (!ctm) return { x: 0, y: 0 };
    p.x = x; p.y = y;
    var r = p.matrixTransform(ctm);
    return { x: r.x, y: r.y };
  }
  function stationClient(id) { var p = pt(id); return clientPoint(p[0], p[1]); }
  function trainClient() { return clientPoint(train.x, train.y); }

  /* Подсветка по «цветным словам»: рамка вокруг найденных элементов. */
  function highlight(k, on) {
    while (layers.hl.firstChild) layers.hl.removeChild(layers.hl.firstChild);
    if (!on || !k) return;
    var sc = svg.getScreenCTM();
    if (!sc || !sc.a) return;
    var ctm = sc.inverse();
    svg.querySelectorAll('[data-k~="' + k + '"]').forEach(function (n) {
      var r = n.getBoundingClientRect();
      if (!r.width && !r.height) return;
      var p1 = svg.createSVGPoint(); p1.x = r.left; p1.y = r.top; p1 = p1.matrixTransform(ctm);
      var p2 = svg.createSVGPoint(); p2.x = r.right; p2.y = r.bottom; p2 = p2.matrixTransform(ctm);
      var pad = 7 * u;
      el('rect', { class: 'hl-box', x: p1.x - pad, y: p1.y - pad, width: p2.x - p1.x + pad * 2, height: p2.y - p1.y + pad * 2, rx: 10 * u }, layers.hl);
    });
  }

  /* ---------- Сборка ---------- */
  function build(svgEl, isMobile) {
    /* Если поезд был в пути — завершаем перегон на новой карте, а не на старой. */
    var pending = trip;
    if (pending) { cancelAnimationFrame(pending.raf); trip = null; }
    clearTimeout(liveTimer); liveKey = '';
    svg = svgEl; mobile = isMobile; geo = isMobile ? A.geo.mob : A.geo.desk; uid++;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    nodes = {}; segEls = {}; layers = {};
    svg.setAttribute('viewBox', '0 0 ' + geo.vb[0] + ' ' + geo.vb[1]);
    svg.setAttribute('preserveAspectRatio', geo.aspect);
    svg.classList.toggle('is-mobile', isMobile);
    drawDefs();
    ['base', 'tracks', 'flows', 'stations', 'labels', 'train', 'top', 'hl'].forEach(function (n) { layers[n] = el('g', { class: 'ly-' + n }, svg); });
    drawMito();
    drawTracks();
    drawFlows();
    drawStations();
    drawLabels();
    drawTrain();
    update();
    parkAt(pending ? pending.to : A.currentId());
    if (pending) pending.res();
    return nodes;
  }

  A.map = {
    build: build, update: update, layout: layout, travel: travel, parkAt: parkAt,
    setCargo: setCargo, puff: puff, highlight: highlight, kick: kick, stopMotion: stopMotion,
    stationClient: stationClient, trainClient: trainClient, clientPoint: clientPoint,
    isMobile: function () { return mobile; }, nodes: function () { return nodes; }
  };
})();
