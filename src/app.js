/* Cube Quest - the app: the lesson panel, the story, progress, hints, styles and the two languages.
   Progress is kept in this browser only (localStorage). Nothing is sent anywhere. */
(function (root) {
  'use strict';
  const CQ = root.CQ;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  const UI = {
    title: ['Cube Quest', 'کوب‌کوئست'],
    sub: ['Learn the cube, and why it works', 'مکعب را یاد بگیر، و بفهم چرا کار می‌کند'],
    scramble: ['Scramble', 'به‌هم‌ریختن'],
    reset: ['Reset', 'از نو'],
    undo: ['Undo', 'برگرد'],
    hint: ['Hint', 'راهنمایی'],
    run: ['Run', 'اجرا'],
    showme: ['Show me', 'نشانم بده'],
    styles: ['Styles', 'ظاهرها'],
    keys: ['Keys', 'کلیدها'],
    next: ['Next', 'بعدی'],
    back: ['Back', 'قبلی'],
    done: ['Done!', 'آفرین!'],
    why: ['Why it works', 'چرا کار می‌کند'],
    idea: ['The idea', 'ایده'],
    task: ['Try this', 'امتحان کن'],
    map: ['Lessons', 'درس‌ها'],
    close: ['Close', 'بستن'],
    solved: ['Solved!', 'حل شد!'],
    chapterDone: ['Chapter complete', 'فصل تمام شد'],
    progress: ['done', 'انجام‌شده'],
    pickStyle: ['Pick how your cube looks', 'ظاهرِ مکعبت را انتخاب کن'],
    keysHelp: [
      'Letter keys turn faces: u d f b r l. Hold Shift for anticlockwise, press 2 after a letter for a half turn. Arrow keys turn the whole cube. Space asks for a hint.',
      'کلیدهای حرفی وجه‌ها را می‌چرخانند: u d f b r l. برای خلافِ ساعت Shift را نگه‌دار، برای نیم‌دور بعد از حرف ۲ را بزن. کلیدهای جهت‌دار کلِ مکعب را می‌چرخانند. فاصله راهنمایی می‌گیرد.',
    ],
    noGl: ['This browser cannot show 3D. Try another browser.', 'این مرورگر سه‌بعدی نشان نمی‌دهد. مرورگرِ دیگری را امتحان کن.'],
    glowMsg: ['%n of 20 pieces changed. Everything else went back exactly where it was.', '%n قطعه از ۲۰ تا عوض شد. بقیه دقیقاً سرِ جای اولشان برگشتند.'],
    orderMsg: ['%n of 6. Keep going.', '%n از ۶. ادامه بده.'],
    hintNone: ['The cube is already solved.', 'مکعب از قبل حل شده.'],
    hintStage: {
      cross: ['Cross: bring a white edge down.', 'صلیب: یک لبه‌ی سفید را بیاور پایین.'],
      corners: ['First layer: a white corner goes in.', 'لایه‌ی اول: یک گوشه‌ی سفید جا می‌افتد.'],
      middle: ['Middle layer: insert this edge.', 'لایه‌ی میانی: این لبه را جا بینداز.'],
      'yellow-cross': ['Yellow cross.', 'صلیبِ زرد.'],
      'yellow-face': ['Yellow face: Sune.', 'وجهِ زرد: سونه.'],
      'corner-places': ['Corners into their corners.', 'گوشه‌ها سرِ گوشه‌های خودشان.'],
      'edge-places': ['Last three edges.', 'سه لبه‌ی آخر.'],
      hold: ['Hold it white face down.', 'سفید را پایین نگه‌دار.'],
    },
  };

  const store = {
    get(k, d) { try { const v = localStorage.getItem('cubequest.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cubequest.' + k, JSON.stringify(v)); } catch (e) {} },
  };

  const S = {
    lang: store.get('lang', 'en'),
    style: store.get('style', 'classic'),
    done: new Set(store.get('done', [])),
    lesson: store.get('lesson', 0),
    history: [],
    stepStart: 0,
    runs: 0,
    moves: 0,
  };
  const t = (k) => (Array.isArray(k) ? k[S.lang === 'fa' ? 1 : 0] : k[S.lang] ?? k.en);
  const LESSONS = CQ.COURSE.LESSONS;
  const lesson = () => LESSONS[Math.min(S.lesson, LESSONS.length - 1)];

  let view = null;

  function start() {
    document.documentElement.lang = S.lang === 'fa' ? 'fa' : 'en';
    document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
    view = CQ.View.create($('#cv'), {
      state: CQ.solved(),
      onMove: (m) => { S.history.push(m); S.moves++; },
      onIdle: () => { renderPanel(); checkGoal(); },
    });
    if (!view) { $('#panel').textContent = t(UI.noGl); return; }
    view.applyStyle(S.style);
    loadLesson(S.lesson, true);
    bindButtons();
    bindKeys();
    renderPanel();
  }

  // ---- lesson flow --------------------------------------------------------
  function loadLesson(i, quiet) {
    S.lesson = Math.max(0, Math.min(i, LESSONS.length - 1));
    store.set('lesson', S.lesson);
    const l = lesson();
    const state = CQ.solved();
    if (l.setup) CQ.apply(state, l.setup);
    if (l.scramble) CQ.apply(state, CQ.scramble(20));
    view.reset(state);
    view.clearGlow();
    say('');
    S.history = [];
    S.runs = 0;
    S.moves = 0;
    S.stepStart = 0;
    if (!quiet) renderPanel();
  }

  function goalMet() {
    const l = lesson(), g = l.goal, s = view.state;
    switch (g.kind) {
      case 'moves': return S.moves >= (g.n || 3);
      case 'did': return (g.moves || []).every((m) => S.history.includes(m));
      case 'glow': return S.runs >= 1;
      case 'order': return S.runs >= (g.times || 6) && CQ.isSolved(s);
      case 'pieces': return (g.pieces || []).every((p) => CQ.inPlace(s, p));
      case 'crossUp': return CQ.crossUp ? CQ.crossUp(s) : false;
      case 'faceUp': return CQ.faceUp ? CQ.faceUp(s) : false;
      case 'cornersPlaced': return CQ.cornersPlaced ? CQ.cornersPlaced(s) : false;
      case 'solved': return CQ.isSolved(s);
      case 'read': return true;
      default: return false;
    }
  }
  function checkGoal() {
    if (!goalMet()) return;
    const l = lesson();
    if (S.done.has(l.id)) return;
    S.done.add(l.id);
    store.set('done', [...S.done]);
    celebrate();
    renderPanel();
  }

  // ---- the panel ----------------------------------------------------------
  function renderPanel() {
    const l = lesson();
    const p = $('#panel');
    p.textContent = '';
    const head = el('div', 'phead');
    head.append(el('span', 'chap', t(l.chapterTitle)));
    const prog = el('span', 'prog', `${S.done.size}/${LESSONS.length} ${t(UI.progress)}`);
    head.append(prog);
    p.append(head);
    p.append(el('h2', null, t(l.title)));

    const sim = el('div', 'simin');
    sim.append(siminSvg());
    sim.append(el('p', null, t(l.simin)));
    p.append(sim);

    p.append(section(t(UI.idea), t(l.idea)));
    p.append(section(t(UI.why), t(l.why)));

    const task = el('div', 'task');
    task.append(el('b', null, t(UI.task)));
    task.append(el('p', null, t(l.doThis)));
    if (l.alg) {
      const row = el('div', 'algrow');
      row.append(el('code', 'alg', l.alg));
      const run = el('button', 'btn small', t(UI.run));
      run.onclick = () => runAlg(l.alg);
      row.append(run);
      if (l.goal.kind === 'glow') {
        const show = el('button', 'btn small', t(UI.showme));
        show.onclick = () => showChanged(l.alg);
        row.append(show);
      }
      task.append(row);
    }
    p.append(task);

    if (S.done.has(l.id)) {
      const ok = el('p', 'okline', '✓ ' + t(UI.done));
      p.append(ok);
    }
    const nav = el('div', 'nav');
    const back = el('button', 'btn', '‹ ' + t(UI.back));
    back.disabled = S.lesson === 0;
    back.onclick = () => loadLesson(S.lesson - 1);
    const next = el('button', 'btn pri', t(UI.next) + ' ›');
    next.disabled = S.lesson >= LESSONS.length - 1;
    next.onclick = () => loadLesson(S.lesson + 1);
    nav.append(back, next);
    p.append(nav);

  }
  function section(title, body) {
    const d = el('section', 'sec');
    d.append(el('b', null, title));
    d.append(el('p', null, body));
    return d;
  }

  function siminSvg() {
    const w = document.createElement('div');
    w.className = 'cat';
    w.innerHTML =
      '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<ellipse cx="32" cy="42" rx="19" ry="17" fill="#cbb79b"/>' +
      '<path d="M15 24l4 12 9-6z" fill="#cbb79b"/><path d="M49 24l-4 12-9-6z" fill="#cbb79b"/>' +
      '<path d="M17 27l2 7 5-3z" fill="#e8d2bb"/><path d="M47 27l-2 7-5-3z" fill="#e8d2bb"/>' +
      '<ellipse cx="32" cy="38" rx="16" ry="14" fill="#e3cdb3"/>' +
      '<ellipse cx="25" cy="36" rx="3.4" ry="4" fill="#2f3b4a"/><ellipse cx="39" cy="36" rx="3.4" ry="4" fill="#2f3b4a"/>' +
      '<circle cx="26" cy="34.6" r="1.2" fill="#fff"/><circle cx="40" cy="34.6" r="1.2" fill="#fff"/>' +
      '<path d="M32 42l-3-2h6z" fill="#b5736f"/><path d="M32 42v3M32 45c-2 0-3-1-4-2M32 45c2 0 3-1 4-2" stroke="#8a6a5e" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M12 38h8M12 42h8M44 38h8M44 42h8" stroke="#a7917a" stroke-width="1" stroke-linecap="round"/>' +
      '</svg>';
    return w;
  }

  // ---- actions ------------------------------------------------------------
  function runAlg(alg) {
    S.runs++;
    view.run(alg, { auto: true });
  }
  function showChanged(alg) {
    const before = CQ.clone(view.state);
    const after = CQ.apply(CQ.clone(view.state), alg);
    const moved = [];
    after.cubies.forEach((c, i) => {
      const b = before.cubies[i];
      if (!c.p.every((v, k) => v === b.p[k]) || !c.o.every((v, k) => v === b.o[k])) moved.push(i);
    });
    S.runs++;
    view.run(alg, { auto: true }).then(() => {
      view.setGlow(moved);
      const n = moved.filter((i) => view.state.cubies[i].home.filter((v) => v !== 0).length > 1).length;
      say(t(UI.glowMsg).replace('%n', String(n)));
      setTimeout(() => view.clearGlow(), 4000);
      checkGoal();
    });
  }
  function say(text) { const m = $('#msg'); m.textContent = text || ''; return m; }

  function hint() {
    if (view.isBusy()) return;
    const r = CQ.solve(CQ.clone(view.state));
    if (!r || CQ.isSolved(view.state)) { say(t(UI.hintNone)); return; }
    const step = r.steps.find((s) => s.stage !== 'hold') || r.steps[0];
    const label = UI.hintStage[step.stage] ? t(UI.hintStage[step.stage]) : '';
    const m = say(label + '  ' + step.moves.join(' '));
    m.append(playButton(step.moves));
  }
  function playButton(moves) {
    const b = el('button', 'btn small', t(UI.run));
    b.onclick = () => { if (view.isBusy()) return; S.runs++; b.disabled = true; view.run(moves, { auto: true }); };
    return b;
  }

  function celebrate() {
    const box = $('#confetti');
    for (let i = 0; i < 26; i++) {
      const d = el('i');
      d.style.left = Math.random() * 100 + '%';
      d.style.background = ['#f4a922', '#8ad7a0', '#7cc5ff', '#ff8fa3', '#ffe08a'][i % 5];
      d.style.animationDelay = (Math.random() * 0.4) + 's';
      box.append(d);
      setTimeout(() => d.remove(), 3000);
    }
    say(t(UI.done));
  }

  // ---- chrome -------------------------------------------------------------
  function bindButtons() {
    $('#scramble').onclick = () => { view.run(CQ.scramble(20), { fast: true }); };
    $('#reset').onclick = () => loadLesson(S.lesson);
    $('#undo').onclick = () => {
      const last = S.history.pop();
      if (last) view.run([CQ.invertMove(last)], { fast: true }).then(() => S.history.pop());
    };
    $('#hint').onclick = hint;
    $('#lang').onclick = () => {
      S.lang = S.lang === 'fa' ? 'en' : 'fa';
      store.set('lang', S.lang);
      applyLang();
    };
    $('#stylesBtn').onclick = () => openSheet('styles');
    $('#keysBtn').onclick = () => openSheet('keys');
    $('#mapBtn').onclick = () => openSheet('map');
    $('#sheetClose').onclick = () => { $('#sheet').hidden = true; };
    $('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') $('#sheet').hidden = true; });
    applyLang();
  }

  function applyLang() {
    document.documentElement.lang = S.lang === 'fa' ? 'fa' : 'en';
    document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
    $('#brand').textContent = t(UI.title);
    $('#tagline').textContent = t(UI.sub);
    $('#scramble').textContent = t(UI.scramble);
    $('#reset').textContent = t(UI.reset);
    $('#undo').textContent = t(UI.undo);
    $('#hint').textContent = t(UI.hint);
    $('#stylesBtn').textContent = t(UI.styles);
    $('#keysBtn').textContent = t(UI.keys);
    $('#mapBtn').textContent = t(UI.map);
    $('#lang').textContent = S.lang === 'fa' ? 'EN' : 'فا';
    $('#sheetClose').textContent = t(UI.close);
    renderPanel();
  }

  function openSheet(which) {
    const body = $('#sheetBody');
    body.textContent = '';
    if (which === 'styles') {
      $('#sheetTitle').textContent = t(UI.pickStyle);
      const grid = el('div', 'stylegrid');
      for (const st of CQ.STYLES) {
        const b = el('button', 'stylecard' + (st.id === S.style ? ' on' : ''));
        const img = CQ.stylePreview ? CQ.stylePreview(st) : null;
        if (img) { img.className = 'prev'; b.append(img); }
        b.append(el('span', null, st.n[S.lang === 'fa' ? 1 : 0]));
        b.onclick = () => { S.style = st.id; store.set('style', st.id); view.applyStyle(st.id); openSheet('styles'); };
        grid.append(b);
      }
      body.append(grid);
    } else if (which === 'keys') {
      $('#sheetTitle').textContent = t(UI.keys);
      body.append(el('p', null, t(UI.keysHelp)));
    } else {
      $('#sheetTitle').textContent = t(UI.map);
      for (const ch of CQ.COURSE.CHAPTERS) {
        body.append(el('h3', null, t(ch.title)));
        const list = el('div', 'maplist');
        for (const l of ch.lessons) {
          const i = LESSONS.findIndex((x) => x.id === l.id);
          const b = el('button', 'mapitem' + (S.done.has(l.id) ? ' done' : '') + (i === S.lesson ? ' cur' : ''), t(l.title));
          b.onclick = () => { loadLesson(i); $('#sheet').hidden = true; };
          list.append(b);
        }
        body.append(list);
      }
    }
    $('#sheet').hidden = false;
  }

  function bindKeys() {
    let pending = '';
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea')) return;
      const k = e.key;
      if (k === ' ') { e.preventDefault(); hint(); return; }
      if (k === 'ArrowLeft') { view.run(["y'"]); return; }
      if (k === 'ArrowRight') { view.run(['y']); return; }
      if (k === 'ArrowUp') { view.run(['x']); return; }
      if (k === 'ArrowDown') { view.run(["x'"]); return; }
      if (k === '2' && pending) { view.run([pending + '2']); pending = ''; return; }
      const letter = k.toLowerCase();
      if ('udfbrlmes'.includes(letter) && letter.length === 1) {
        const face = letter.toUpperCase();
        const prime = e.shiftKey || (k.length === 1 && k >= 'A' && k <= 'Z');
        const move = prime ? face + "'" : face;
        pending = face;
        setTimeout(() => { if (pending === face) pending = ''; }, 600);
        view.run([move]);
      }
    });
  }

  CQ.__app = { S, lesson, goalMet, loadLesson, get view() { return view; } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof globalThis !== 'undefined' ? globalThis : this);
