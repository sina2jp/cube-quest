/* Cube Quest - the pictures in "Why it works". Each one is a small cube you can step through, move by move:
   an arrow shows the next turn, the pieces that matter stay bright and the rest go grey, and a one-line
   caption says what just happened. They are drawn as SVG straight from the cube model, so a picture can
   never show a position the real cube could not reach. Plain <script>: sets window.CQ.Fig. */
(function (root) {
  'use strict';
  const CQ = root.CQ;
  const C = CQ;
  const NS = 'http://www.w3.org/2000/svg';
  const COL = { W: '#ffffff', Y: '#ffd500', G: '#00a34f', B: '#1662e0', R: '#d81f3c', O: '#ff7a1a' };
  const DIM = '#2c3549';
  const CYAN = '#35d6ff', GOLD = '#f4a922';
  const UI = {
    back: ['Back one move', 'یک حرکت عقب'], next: ['Next move', 'حرکتِ بعد'], play: ['Play', 'پخش'], pause: ['Pause', 'مکث'],
    restart: ['Start again', 'از اول'], moved: ['Pieces out of place: %n of 20', 'قطعه‌های جابه‌جاشده: %n از ۲۰'],
    turn: ['Turn', 'بچرخان'], undo: ['Undo', 'برگرد'], prime: ['Counterclockwise ′', 'خلافِ ساعت ′'],
    tap: ['Tap a picture step, or press ▶.', 'روی یک قدم بزن، یا ▶ را بزن.'],
  };
  let LANG = 'en';
  const t = (k) => (Array.isArray(k) ? k[LANG === 'fa' ? 1 : 0] : k && (k[LANG] ?? k.en));
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const sv = (tag, attrs) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); return n; };

  // ---- projections ---------------------------------------------------------
  const S = 34;
  const VIEWS = {
    iso: { dirs: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], P: ([x, y, z]) => [(x - z) * 0.866 * S, ((x + z) * 0.5 - y) * S], prefer: [[0, 0, 1], [0, 1, 0], [1, 0, 0]] },
    isoL: { dirs: [[-1, 0, 0], [0, 1, 0], [0, 0, 1]], P: ([x, y, z]) => [(x + z) * 0.866 * S, ((z - x) * 0.5 - y) * S], prefer: [[0, 0, 1], [0, 1, 0], [-1, 0, 0]] },
    top: { dirs: [[0, 1, 0]], P: ([x, , z]) => [x * S * 1.25, z * S * 1.25], prefer: [[0, 1, 0]] },
  };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const axisOf = (v) => v.findIndex((x) => x !== 0);
  const unit = (i, s = 1) => { const v = [0, 0, 0]; v[i] = s; return v; };
  const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

  /** Every sticker slot this view shows: a position, the way it faces, and its outline on screen. */
  function slots(view) {
    const V = VIEWS[view], out = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      const p = [x, y, z];
      for (const n of V.dirs) {
        const ax = axisOf(n);
        if (p[ax] !== n[ax]) continue;
        const [e1, e2] = [0, 1, 2].filter((i) => i !== ax).map((i) => unit(i));
        const c = add(p, n, 0.5);
        const h = 0.44;
        const pts = [add(add(c, e1, h), e2, h), add(add(c, e1, h), e2, -h), add(add(c, e1, -h), e2, -h), add(add(c, e1, -h), e2, h)];
        out.push({ p, n, c, pts: pts.map(V.P) });
      }
      // the top view also shows the top row of each side, as thin strips round the edge
      if (view === 'top' && y === 1) {
        for (const n of [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0]]) {
          const ax = axisOf(n);
          if (p[ax] !== n[ax]) continue;
          const o = ax === 0 ? 2 : 0;
          const ctr = [p[0], 0, p[2]]; ctr[ax] = n[ax] * 1.72;
          const w = unit(o, 0.44), d = unit(ax, 0.14);
          const pts = [add(add(ctr, w), d), add(add(ctr, w), d, -1), add(add(ctr, w, -1), d, -1), add(add(ctr, w, -1), d)];
          out.push({ p, n, c: ctr, pts: pts.map(V.P), strip: true });
        }
      }
    }
    return out;
  }
  const cubieAt = (s, p) => s.cubies.find((q) => same(q.p, p));
  const isCentre = (c) => c.home.filter((v) => v).length === 1;
  const outOfPlace = (c) => !isCentre(c) && !(same(c.p, c.home) && c.o.every((v, i) => v === C.ID[i]));
  const named = (s, names) => new Set((names || []).map((nm) => s.cubies.indexOf(C.piece(s, nm))));

  // ---- a move as an arrow on the picture -------------------------------------
  function moveInfo(mv) {
    const m = /^([UDFBRLMESxyz])(['2]?)$/.exec(mv || '');
    if (!m) return null;
    const follow = { M: 'L', E: 'D', S: 'F', x: 'R', y: 'U', z: 'F' }[m[1]] || m[1];
    const ax = C.AXIS[follow], sg = C.SIGN[follow];
    const layer = 'MESxyz'.includes(m[1]) ? 0 : sg;
    const turns = m[2] === "'" ? -1 : m[2] === '2' ? 2 : 1;
    return { ax, layer, R: C.rot(ax, -sg * (turns === 2 ? 1 : turns)), half: turns === 2 };
  }
  function arrowFor(mv, view) {
    const I = moveInfo(mv);
    if (!I) return null;
    const V = VIEWS[view];
    for (const n of V.prefer) {
      const na = axisOf(n);
      if (na === I.ax) continue;
      if (view !== 'top' || true) {
        const c = add(unit(na, n[na] * 1.5), unit(I.ax, I.layer));
        const d = C.mulMV(I.R, c).map((v, i) => v - c[i]);
        d[na] = 0;
        const len = Math.hypot(...d);
        if (len < 1e-6) continue;
        const tn = d.map((v) => v / len);
        return { kind: 'line', a: V.P(add(c, tn, -1.2)), b: V.P(add(c, tn, 1.2)), half: I.half };
      }
    }
    // the face that turns is the one you are looking at: a round arrow on it
    for (const n of V.prefer) {
      const na = axisOf(n);
      if (na !== I.ax || n[na] !== I.layer) continue;
      const [e1, e2] = [0, 1, 2].filter((i) => i !== na).map((i) => unit(i));
      const sgn = C.mulMV(I.R, e1).reduce((s, v, i) => s + v * e2[i], 0) >= 0 ? 1 : -1;
      const ctr = unit(na, n[na] * 1.5);
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const th = -0.9 + sgn * (k / 24) * 1.45 * Math.PI;
        pts.push(V.P(add(add(ctr, e1, 0.95 * Math.cos(th)), e2, 0.95 * Math.sin(th))));
      }
      return { kind: 'arc', pts, half: I.half };
    }
    return null;
  }

  // ---- drawing ---------------------------------------------------------------
  function makeSvg(view) {
    const svg = sv('svg', { viewBox: view === 'top' ? '-120 -120 240 240' : '-112 -118 224 222', class: 'figsvg', role: 'img' });
    const defs = sv('defs', {});
    for (const [id, col] of [['ah', CYAN], ['ag', GOLD]]) {
      const mk = sv('marker', { id: id + view, viewBox: '0 0 10 10', refX: '5', refY: '5', markerWidth: '3.2', markerHeight: '3.2', orient: 'auto-start-reverse' });
      mk.append(sv('path', { d: 'M0 0L10 5L0 10z', fill: col }));
      defs.append(mk);
    }
    svg.append(defs);
    const gS = sv('g', {}), gA = sv('g', {});
    svg.append(gS, gA);
    const list = slots(view).map((sl) => {
      const poly = sv('polygon', { points: sl.pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), stroke: '#0b1220', 'stroke-width': '2.2', 'stroke-linejoin': 'round' });
      gS.append(poly);
      return { ...sl, poly };
    });
    return { svg, gA, list, view };
  }

  function paint(D, state, opts = {}) {
    const keep = opts.keep;   // indices of cubies to keep bright, or null for all
    for (const sl of D.list) {
      const c = cubieAt(state, sl.p);
      const col = c ? C.stickerAt(c, sl.n) : null;
      const i = state.cubies.indexOf(c);
      const lit = !keep || keep.has(i) || (c && isCentre(c) && !opts.dimCentres);
      sl.poly.setAttribute('fill', col ? (lit ? COL[col] : DIM) : '#111');
      sl.poly.setAttribute('stroke', lit && keep ? '#ffffff' : '#0b1220');
      sl.poly.setAttribute('stroke-width', lit && keep ? '2.6' : '2.2');
    }
    D.gA.textContent = '';
    if (opts.centreMarks) {
      const UP = { U: [0, 0, -1], D: [0, 0, 1], F: [0, 1, 0], B: [0, 1, 0], R: [0, 1, 0], L: [0, 1, 0] };
      for (const sl of D.list) {
        if (sl.strip) continue;
        const c = cubieAt(state, sl.p);
        if (!c || !isCentre(c)) continue;
        const f = C.FACES.find((g) => same(C.VEC[g], c.home));
        const up = C.mulMV(c.o, UP[f]).map(Math.round);
        const P = VIEWS[D.view].P;
        const a = P(add(sl.c, up, -0.18)), b = P(add(sl.c, up, 0.26));
        D.gA.append(sv('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#20170a', 'stroke-width': '4', 'marker-end': `url(#ag${D.view})` }));
      }
    }
    if (opts.arrows && opts.arrows.length) {
      for (const [a, b] of opts.arrows) {
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const cx = mx - dy * 0.22, cy = my + dx * 0.22;
        D.gA.append(sv('path', { d: `M${a[0]} ${a[1]}Q${cx} ${cy} ${b[0]} ${b[1]}`, fill: 'none', stroke: '#0b1220', 'stroke-width': '7', 'stroke-linecap': 'round' }));
        D.gA.append(sv('path', { d: `M${a[0]} ${a[1]}Q${cx} ${cy} ${b[0]} ${b[1]}`, fill: 'none', stroke: GOLD, 'stroke-width': '4', 'stroke-linecap': 'round', 'marker-end': `url(#ag${D.view})` }));
      }
    }
    const A = opts.move ? arrowFor(opts.move, D.view) : null;
    if (A) {
      const d = A.kind === 'line' ? `M${A.a[0]} ${A.a[1]}L${A.b[0]} ${A.b[1]}` : 'M' + A.pts.map((q) => q.join(' ')).join('L');
      D.gA.append(sv('path', { d, fill: 'none', stroke: '#0b1220', 'stroke-width': '9', 'stroke-linecap': 'round' }));
      D.gA.append(sv('path', { d, fill: 'none', stroke: CYAN, 'stroke-width': '5', 'stroke-linecap': 'round', 'marker-end': `url(#ah${D.view})` }));
      const end = A.kind === 'line' ? A.b : A.pts[A.pts.length - 1];
      const lab = sv('text', { x: end[0] + 6, y: end[1] - 6, fill: CYAN, 'font-size': '15', 'font-weight': '700', stroke: '#0b1220', 'stroke-width': '3', 'paint-order': 'stroke' });
      lab.textContent = opts.move.replace("'", '′');
      D.gA.append(lab);
    }
  }

  /** Where a piece is drawn in the top view, for the "goes here" arrows. */
  function topSpot(p) { return VIEWS.top.P([p[0], 1.5, p[2]]); }

  // ---- a stepper: setup, then moves to step through ---------------------------
  function stepper(spec, onSeen) {
    const view = spec.view || 'iso';
    const start = C.solved();
    if (spec.setup) C.apply(start, spec.setup);
    const groups = spec.groups || [{ moves: spec.seq || '' }];
    const moves = [], gOf = [];
    groups.forEach((g, gi) => C.parse(g.moves).forEach((m) => { moves.push(m); gOf.push(gi); }));
    const frames = [C.clone(start)];
    for (const m of moves) frames.push(C.apply(C.clone(frames[frames.length - 1]), m));
    const last = frames[frames.length - 1];

    const box = el('div', 'fig');
    const D = makeSvg(view);
    const cap = el('p', 'figcap');
    const counter = el('div', 'figcount');
    const chipRow = el('div', 'figchips');
    const ctl = el('div', 'figctl');
    const focusRow = el('div', 'figfocus');
    box.append(D.svg, cap);
    if (spec.count) box.append(counter);
    if (spec.focus) box.append(focusRow);
    box.append(chipRow, ctl);

    let k = spec.startAt || 0, timer = null, focus = spec.focus && spec.focusStart != null ? spec.focus[spec.focusStart] : null;
    // coarse figures step a whole stage at a time
    const stops = [0];
    if (spec.coarse) groups.forEach((g, gi) => stops.push(gOf.lastIndexOf(gi) + 1));
    const nextStop = (d) => {
      if (!spec.coarse) return k + d;
      const i = stops.indexOf(k);
      return stops[Math.max(0, Math.min(stops.length - 1, (i < 0 ? 0 : i) + d))];
    };
    const chips = [];
    groups.forEach((g, gi) => {
      const wrap = el('span', 'figgroup');
      if (g.color) wrap.style.setProperty('--gc', g.color);
      if (g.label) wrap.append(el('small', null, t(g.label)));
      const inner = el('span', 'figgi');
      wrap.append(inner);
      if (spec.coarse) {
        const b = el('button', 'chip wide', t(g.label));
        b.onclick = () => { stop(); go(stops[gi + 1]); };
        chips[gi] = b;
        inner.append(b);
        wrap.querySelector('small') && wrap.querySelector('small').remove();
      }
      moves.forEach((m, i) => {
        if (spec.coarse || gOf[i] !== gi) return;
        const b = el('button', 'chip', m.replace("'", '′'));
        b.onclick = () => { stop(); go(i + 1); };
        chips[i] = b;
        inner.append(b);
      });
      if (moves.length) chipRow.append(wrap);
    });
    const btn = (txt, label, fn) => { const b = el('button', 'btn small figbtn', txt); b.setAttribute('aria-label', t(label)); b.title = t(label); b.onclick = fn; ctl.append(b); return b; };
    if (moves.length) {
      btn('⏮', UI.restart, () => { stop(); go(0); });
      btn('◀', UI.back, () => { stop(); go(nextStop(-1)); });
      var playB = btn('▶', UI.play, () => (timer ? stop() : play()));
      btn('▶|', UI.next, () => { stop(); go(nextStop(1)); });
    }
    if (spec.focus) {
      spec.focus.forEach((f) => {
        const b = el('button', 'chip wide', t(f.label));
        b.onclick = () => {
          focus = focus === f && !spec.focusLocked ? null : f;
          [...focusRow.children].forEach((x) => x.classList.toggle('on', x === b && !!focus));
          draw();
          tried.add(f);
          if (!moves.length && tried.size === spec.focus.length && onSeen) onSeen();
        };
        if (focus === f) b.classList.add('on');
        focusRow.append(b);
      });
    }
    function keepSet(s) {
      if (focus) return focus.pick ? new Set(s.cubies.map((c, i) => (focus.pick(c) ? i : -1)).filter((i) => i >= 0)) : named(s, focus.pieces);
      if (!spec.track) return null;
      if (spec.track === 'end') return new Set(last.cubies.map((c, i) => (outOfPlace(c) || (spec.trackStart && outOfPlace(frames[0].cubies[i])) ? i : -1)).filter((i) => i >= 0));
      if (spec.track === 'now') return new Set(s.cubies.map((c, i) => (outOfPlace(c) ? i : -1)).filter((i) => i >= 0));
      if (spec.track === 'layer') {
        const I = moveInfo(moves[Math.min(k, moves.length - 1)] || moves[0]);
        return new Set(s.cubies.map((c, i) => (c.p[I.ax] === I.layer ? i : -1)).filter((i) => i >= 0));
      }
      return named(s, spec.track);
    }
    function draw() {
      const s = frames[k];
      const keep = keepSet(s);
      let arrows = [];
      // "goes here" arrows only where they are true and readable: at the start and at the end of each chunk
      const atStop = k === 0 || groups.some((g, gi) => gOf.lastIndexOf(gi) + 1 === k);
      if (spec.arrows && view === 'top' && atStop) {
        for (const i of keep || []) {
          const c = s.cubies[i];
          if (c.p[1] !== 1 || isCentre(c)) continue;
          const from = spec.arrows === 'went' ? c.home : c.p, to = spec.arrows === 'went' ? c.p : c.home;
          if (!same(from, to)) arrows.push([topSpot(from), topSpot(to)].map((q, j) => {
            // stop a little short so the arrow does not hide the sticker it points at
            const o = j ? topSpot(from) : topSpot(to);
            const dx = o[0] - q[0], dy = o[1] - q[1], L = Math.hypot(dx, dy) || 1;
            return [q[0] + dx / L * 12, q[1] + dy / L * 12];
          }));
        }
      }
      paint(D, s, { keep, move: k < moves.length && !spec.coarse ? moves[k] : null, arrows, centreMarks: spec.centreMarks, dimCentres: !!focus });
      let line = null;
      for (const [at, txt] of spec.caps || []) if (at <= k) line = txt;
      const n = s.cubies.filter(outOfPlace).length;
      cap.textContent = line ? t(line).replace('%n', String(n)) : t(UI.tap);
      counter.textContent = t(UI.moved).replace('%n', String(n));
      if (spec.coarse) chips.forEach((b, gi) => { b.classList.toggle('done', stops[gi + 1] <= k); b.classList.toggle('cur', stops[gi] === k); });
      else chips.forEach((b, i) => { b.classList.toggle('done', i < k); b.classList.toggle('cur', i === k); });
    }
    const tried = new Set();
    function go(i) { k = Math.max(0, Math.min(moves.length, i)); draw(); if (moves.length && k === moves.length && onSeen) onSeen(); }
    function play() {
      if (k >= moves.length) go(0);
      if (playB) playB.textContent = '❚❚';
      timer = setInterval(() => { if (k >= moves.length) { stop(); return; } go(nextStop(1)); }, spec.speed || (spec.coarse ? 1400 : 850));
    }
    function stop() { if (timer) clearInterval(timer); timer = null; if (playB) playB.textContent = '▶'; }
    draw();
    box._stop = stop;
    box._go = (i) => { stop(); k = Math.max(0, Math.min(moves.length, i)); draw(); };
    return box;
  }

  // ---- the six letters: pick one and see which way it goes --------------------
  function letters(spec, onSeen) {
    const box = el('div', 'fig');
    const D = makeSvg('iso');
    const cap = el('p', 'figcap');
    const row = el('div', 'figchips');
    const ctl = el('div', 'figctl');
    box.append(D.svg, cap, row, ctl);
    let state = C.solved(), letter = 'R', prime = false;
    const DESC = spec.desc;
    const mv = () => letter + (prime ? "'" : '');
    const draw = () => {
      paint(D, state, { move: mv(), keep: (() => { const I = moveInfo(mv()); return new Set(state.cubies.map((c, i) => (c.p[I.ax] === I.layer ? i : -1)).filter((i) => i >= 0)); })() });
      cap.textContent = t(DESC[mv()]);
      [...row.children].forEach((b) => b.classList.toggle('cur', b.dataset.l === letter));
      pb.classList.toggle('on', prime);
    };
    for (const l of ['U', 'D', 'F', 'B', 'R', 'L']) {
      const b = el('button', 'chip big', l);
      b.dataset.l = l;
      b.onclick = () => { letter = l; draw(); };
      row.append(b);
    }
    const pb = el('button', 'chip wide', t(UI.prime));
    pb.onclick = () => { prime = !prime; draw(); };
    const tb = el('button', 'btn small pri', t(UI.turn));
    const turned = new Set();
    tb.onclick = () => { C.apply(state, mv()); draw(); turned.add(letter); if (turned.size >= 3 && onSeen) onSeen(); };
    const ub = el('button', 'btn small', t(UI.undo));
    ub.onclick = () => { state = C.solved(); draw(); };
    ctl.append(pb, tb, ub);
    draw();
    box._show = (m) => { const mm = /^([UDFBRL])/.exec(m || ''); if (mm) { letter = mm[1]; prime = m.endsWith("'"); state = C.solved(); draw(); } };
    return box;
  }

  // ---- looking ahead: where the time really goes --------------------------------
  function timeline(spec, onSeen) {
    const box = el('div', 'fig');
    const svg = sv('svg', { viewBox: '0 0 300 132', class: 'figsvg wide', role: 'img' });
    const cap = el('p', 'figcap');
    const lab = el('label', 'figslider');
    const range = el('input'); range.type = 'range'; range.min = '0'; range.max = '30'; range.value = '15';
    const val = el('b');
    lab.append(el('span', null, t(spec.slider)), range, val);
    box.append(svg, lab, cap);
    const draw = () => {
      svg.textContent = '';
      const pause = Number(range.value) / 10;            // seconds of hunting before each pair
      const turn = 2.2, n = 4;
      const slow = n * (turn + pause), flow = n * turn * 1.15;
      const scale = 270 / Math.max(slow, flow, 12);
      const rows = [[t(spec.rows[0]), false, slow], [t(spec.rows[1]), true, flow]];
      rows.forEach(([name, smooth, total], r) => {
        const y = 22 + r * 58;
        const tx = sv('text', { x: 15, y: y - 6, fill: '#cfe0ff', 'font-size': '11' }); tx.textContent = `${name} · ${total.toFixed(1)} s`; svg.append(tx);
        let x = 15;
        for (let i = 0; i < n; i++) {
          if (!smooth && pause) { svg.append(sv('rect', { x, y, width: pause * scale, height: 22, rx: 4, fill: '#3a2f4f' })); x += pause * scale; }
          const w = turn * (smooth ? 1.15 : 1) * scale;
          svg.append(sv('rect', { x: x + 1, y, width: w - 2, height: 22, rx: 4, fill: smooth ? '#35d6ff' : '#f4a922' }));
          x += w;
        }
      });
      val.textContent = (Number(range.value) / 10).toFixed(1) + ' s';
      cap.textContent = t(spec.cap);
    };
    range.oninput = () => { draw(); if (onSeen) onSeen(); };
    draw();
    return box;
  }

  function build(spec, lang, onSeen) {
    LANG = lang || 'en';
    if (!spec) return null;
    if (spec.kind === 'letters') return letters(spec, onSeen);
    if (spec.kind === 'timeline') return timeline(spec, onSeen);
    return stepper(spec, onSeen);
  }

  CQ.Fig = { build, arrowFor, COL };
})(typeof globalThis !== 'undefined' ? globalThis : this);
