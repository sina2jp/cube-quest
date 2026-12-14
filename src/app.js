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
    hint: ['Hints: on', 'راهنما: روشن'],
    hintOff: ['Hints: off', 'راهنما: خاموش'],
    readMore: ['More about this', 'بیشتر درباره‌ی این'],
    learn: ['You’ll learn', 'یاد می‌گیری'],
    seeIt: ['Follow along', 'دنبال کن'],
    seeTask: ['Step through the picture to the end.', 'تصویر را تا آخر قدم‌به‌قدم ببین.'],
    tryIt: ['Try it', 'امتحان کن'],
    lessonN: ['Lesson %a of %b', 'درسِ %a از %b'],
    nextUp: ['Next up', 'بعدی'],
    youAreHere: ['You are here', 'این‌جایی'],
    chapterGoal: ['By the end:', 'در پایان:'],
    story: ['Simin says', 'سیمین می‌گوید'],
    next1: ['Next', 'حرکتِ بعد'],
    doIt: ['Do this move', 'این حرکت را بزن'],
    doStep: ['Do the whole step', 'کلِ این گام را بزن'],
    moveOf: ['move %a of %b in this step', 'حرکتِ %a از %b در این گام'],
    thinking: ['Working out the best next step…', 'دارم بهترین گامِ بعدی را پیدا می‌کنم…'],
    lost: ['I could not find a plan from here. Press Reset to start this lesson again.', 'از این‌جا نقشه‌ای پیدا نکردم. «از نو» را بزن تا درس از اول شروع شود.'],
    allSolved: ['Solved! Press Scramble for a new one, or Next for the next lesson.', 'حل شد! برای یکی دیگر «به‌هم‌ریختن» را بزن، یا «بعدی» برای درسِ بعد.'],
    goalDone: ['Done! Press Next when you are ready.', 'آفرین! هر وقت آماده بودی «بعدی» را بزن.'],
    gTitle: ['Do it with me', 'با من انجامش بده'],
    layer: { M: ['the middle slice', 'لایه‌ی وسط'], E: ['the middle row', 'ردیفِ وسط'], S: ['the middle slice', 'لایه‌ی وسط'], U: ['the top layer', 'لایه‌ی بالا'], D: ['the bottom layer', 'لایه‌ی پایین'], R: ['the right side', 'سمتِ راست'], L: ['the left side', 'سمتِ چپ'], F: ['the front face', 'وجهِ جلو'], B: ['the back face', 'وجهِ پشت'] },
    swipe: ['Swipe %l %g', '%l را بکش %g'],
    twice: [' twice', ' دو بار'],
    follow: ['Follow the white dot on the cube, or press %k.', 'نقطه‌ی سفید روی مکعب را دنبال کن، یا %k را بزن.'],
    shift: ['Shift + ', 'Shift + '],
    keyTwice: ['%k twice', '%k دو بار'],
    doForMe: ['Do it for me', 'خودت بزن'],
    doRest: ['Do the rest for me', 'بقیه را خودت بزن'],
    speedNow: ['Automatic moves: %s', 'حرکت‌های خودکار: %s'],
    speedFast: ['faster', 'تندتر'], speedSlow: ['slower', 'آهسته‌تر'], speedNormal: ['normal speed', 'سرعتِ عادی'],
    invertLabel: ['Invert camera (I)', 'دوربینِ وارونه (I)'],
    invertOn: ['Camera inverted: arrows and background drag are flipped.', 'دوربین وارونه شد: کلیدهای جهت‌دار و کشیدنِ پس‌زمینه برعکس شدند.'],
    invertOff: ['Camera normal: the cube follows your arrows and finger.', 'دوربین عادی: مکعب دنبالِ کلیدها و انگشتت می‌رود.'],
    stopped: ['Automatic moves stopped.', 'حرکت‌های خودکار متوقف شد.'],
    keyRows: [
      ['u d f b r l', 'Turn a face (Shift = anticlockwise, then 2 = half turn)', 'چرخاندنِ یک وجه (Shift = خلافِ ساعت، بعد ۲ = نیم‌دور)'],
      ['← → ↑ ↓', 'Turn the whole cube: → spins the front face right, ↑ tips it up', 'چرخاندنِ کلِ مکعب: → وجهِ جلو را به راست می‌برد، ↑ آن را بالا می‌برد'],
      ['Enter', 'Do the next hint move or the next step', 'حرکتِ بعدیِ راهنما یا گامِ بعد'],
      ['Backspace', 'Undo', 'برگرد'],
      ['Esc', 'Stop automatic moves', 'توقفِ حرکت‌های خودکار'],
      ['+ / −', 'Automatic moves faster / slower', 'حرکت‌های خودکار تندتر / آهسته‌تر'],
      ['Space', 'Hints on or off', 'روشن یا خاموش کردنِ راهنما'],
      ['I', 'Invert camera (arrows and background drag)', 'دوربینِ وارونه (کلیدهای جهت‌دار و کشیدنِ پس‌زمینه)'],
    ],
    letSimin: ['🐱 Let Simin do it', '🐱 بگذار سیمین انجامش بدهد'],
    siminSays: ['Simin: ', 'سیمین: '],
    siminSub: ['Watch the white dot: that is the swipe Simin is about to make.', 'نقطه‌ی سفید را ببین: همان حرکتی است که سیمین الان می‌زند.'],
    pauseBtn: ['⏸ Pause', '⏸ مکث'],
    playBtn: ['▶ Keep going', '▶ ادامه'],
    stepBtn: ['Next step ›', 'گامِ بعد ›'],
    slower: ['🐢 Slower', '🐢 آهسته‌تر'],
    faster: ['🐇 Faster', '🐇 تندتر'],
    takeOver: ['🙋 I’ll do it', '🙋 خودم می‌زنم'],
    siminThinks: ['Simin thinks…', 'سیمین فکر می‌کند…'],
    siminTaps: ['Simin taps it.', 'سیمین رویش می‌زند.'],
    skipAhead: ['This lesson comes later on the path. Skip ahead anyway?', 'این درس جلوترِ مسیر است. با این حال جلو بروی؟'],
    locked: ['Later', 'بعداً'],
    oops: ['Oops, that turned a different layer.', 'اوه، لایه‌ی دیگری چرخید.'],
    oopsSub: ['No problem. Tap Undo and try again.', 'اشکالی ندارد. «برگرد» را بزن و دوباره امتحان کن.'],
    startBtn: ['Start ▶', 'شروع ▶'],
    startSub: ['You do every move yourself. A white dot shows where to swipe.', 'هر حرکت را خودت می‌زنی. یک نقطه‌ی سفید نشان می‌دهد کجا را بکشی.'],
    niceWork: ['Nice work!', 'آفرین!'],
    nowYou: ['Now try it on your own: %t', 'حالا خودت امتحان کن: %t'],
    tryAlone: ['Try it yourself ›', 'خودت امتحان کن ›'],
    yourGoal: ['Your goal', 'هدفت'],
    tapTitle: ['Tap on the big cube', 'روی مکعبِ بزرگ بزن'],
    watchInstead: ['Watch the picture instead', 'به‌جایش تصویر را ببین'],
    stepOf: ['Step %a of %b', 'گامِ %a از %b'],
    inProgress: ['In progress: step %a of %b', 'در حالِ انجام: گامِ %a از %b'],
    nextLesson: ['Next lesson ›', 'درسِ بعد ›'],
    gStep: ['Move %a of %b', 'حرکتِ %a از %b'],
    gDo: ['Your move: %m', 'نوبتِ توست: %m'],
    gHow: ['Drag that layer the way the blue arrow points, or press the letter key.', 'آن لایه را در جهتِ فلشِ آبی بکش، یا کلیدِ حرفش را بزن.'],
    gHalf: ['Halfway! Once more the same way.', 'نصفش شد! یک بارِ دیگر همان طرف.'],
    gWrong: ['That was %m, not %e. Undo it and try again.', 'این %m بود، نه %e. برگردانش و دوباره امتحان کن.'],
    gLost: ['The cube is off the path. Put it back where we were?', 'مکعب از مسیر بیرون رفت. برگردانیمش سرِ جای قبل؟'],
    gUndo: ['Undo', 'برگرد'],
    gBack: ['Put it back', 'برگردان'],
    gShow: ['Show me this move', 'این حرکت را نشانم بده'],
    gTurning: ['Watch: the whole cube turns.', 'نگاه کن: کلِ مکعب می‌چرخد.'],
    gDone: ['You did it! Box 1 is ticked.', 'انجامش دادی! جعبه‌ی ۱ تیک خورد.'],
    gYourTurn: ['Now your turn', 'حالا نوبتِ تو'],
    gAgain: ['Do it with me again', 'دوباره با من'],
    gStart: ['Start: do it with me', 'شروع: با من انجامش بده'],
    gGuess: ['Guess first', 'اول حدس بزن'],
    gRight: ['Right!', 'درست است!'],
    gNot: ['Not quite.', 'نه دقیقاً.'],
    gGo: ['Go on', 'ادامه'],
    gTapOk: ['%n of %t', '%n از %t'],
    seeTask2: ['Do it with me: make each move yourself.', 'با من انجامش بده: هر حرکت را خودت بزن.'],
    nowSee: ['Nice! Now press ▶ on the picture to see why it works.', 'آفرین! حالا ▶ را روی تصویر بزن تا ببینی چرا کار می‌کند.'],
    glowing: ['glowing', 'درخشان'],
    stage: {
      cross: ['Step 1 · White cross', 'گامِ ۱ · صلیبِ سفید'],
      corners: ['Step 2 · First-layer corners', 'گامِ ۲ · گوشه‌های لایه‌ی اول'],
      middle: ['Step 3 · Middle layer', 'گامِ ۳ · لایه‌ی میانی'],
      'yellow-cross': ['Step 4 · Yellow cross', 'گامِ ۴ · صلیبِ زرد'],
      'yellow-face': ['Step 5 · Yellow face', 'گامِ ۵ · وجهِ زرد'],
      'corner-places': ['Step 6 · Corners home', 'گامِ ۶ · گوشه‌ها سرِ جا'],
      'edge-places': ['Step 7 · Last edges', 'گامِ ۷ · لبه‌های آخر'],
      centres: ['Last touch · Picture centres', 'آخرین کار · مرکزهای تصویری'],
      block: ['Roux · Left block', 'روو · بلوکِ چپ'],
    },
    goalText: {
      cross: ['Bring the %p edge down, so each of its colours sits against the matching centre.', 'لبه‌ی %p را پایین بیاور تا هر رنگش کنارِ مرکزِ هم‌رنگش بنشیند.'],
      corners: ['Put the %p corner into its spot in the bottom layer.', 'گوشه‌ی %p را در جایش در لایه‌ی پایین بگذار.'],
      middle: ['Slide the %p edge into the middle layer.', 'لبه‌ی %p را در لایه‌ی میانی جا بینداز.'],
      'yellow-cross': ['Make a yellow plus on top. The glowing pieces are the ones that will move.', 'روی بالا یک بعلاوه‌ی زرد بساز. قطعه‌های درخشان همان‌هایی‌اند که جابه‌جا می‌شوند.'],
      'yellow-face': ['Twist the corners until the whole top is yellow. The glowing corners are the ones that twist.', 'گوشه‌ها را بپیچان تا کلِ بالا زرد شود. گوشه‌های درخشان همان‌هایی‌اند که می‌پیچند.'],
      'corner-places': ['Send three corners round a ring to their own corners. They glow.', 'سه گوشه را دورِ یک حلقه به جای خودشان بفرست. درخشان‌اند.'],
      'edge-places': ['Last step: send three edges round a ring. They glow.', 'گامِ آخر: سه لبه را دورِ یک حلقه بفرست. درخشان‌اند.'],
      centres: ['Every piece is home, but a centre picture is turned. This sequence turns it upright and puts everything else back.', 'همه‌ی قطعه‌ها سرِ جایشان‌اند، ولی تصویرِ یک مرکز چرخیده. این دنباله صافش می‌کند و بقیه را برمی‌گرداند.'],
      block: ['Add the %p piece to the left block.', 'قطعه‌ی %p را به بلوکِ چپ اضافه کن.'],
    },
    les: {
      moves: ['Turn any face: drag one side of the cube, or press a letter key (u d f b r l). %n of %m turns done.', 'هر وجهی را بچرخان: یک طرفِ مکعب را بکش یا یک کلیدِ حرفی بزن (u d f b r l). %n از %m چرخش.'],
      did: ['Now do %m. The blue arrow shows which way.', 'حالا %m را بزن. فلشِ آبی جهتش را نشان می‌دهد.'],
      glow: ['Press “Show me” in the lesson. The pieces that change will glow.', 'در درس «نشانم بده» را بزن. قطعه‌هایی که عوض می‌شوند می‌درخشند.'],
      order: ['Press Run. %n of 6 done. Watch it wander off, then come home.', '«اجرا» را بزن. %n از ۶. ببین چطور دور می‌شود و برمی‌گردد.'],
      read: ['Step through the picture in “Why it works”, then press Next.', 'تصویرِ «چرا کار می‌کند» را قدم‌به‌قدم ببین، بعد «بعدی» را بزن.'],
      pickPanda: ['Open Styles and pick Panda garden: its centres have pictures.', '«ظاهرها» را باز کن و «باغِ پانداها» را انتخاب کن: مرکزهایش تصویر دارند.'],
      turnTop: ['Now turn the top once (U) and look at its centre picture.', 'حالا بالا را یک بار بچرخان (U) و تصویرِ مرکزش را ببین.'],
    },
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
      'Letter keys turn faces: u d f b r l. Hold Shift for anticlockwise, press 2 after a letter for a half turn. Arrow keys turn the whole cube. Space turns hints on or off.',
      'کلیدهای حرفی وجه‌ها را می‌چرخانند: u d f b r l. برای خلافِ ساعت Shift را نگه‌دار، برای نیم‌دور بعد از حرف ۲ را بزن. کلیدهای جهت‌دار کلِ مکعب را می‌چرخانند. فاصله راهنما را روشن یا خاموش می‌کند.',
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

  const NAMES = { W: ['white', 'سفید'], Y: ['yellow', 'زرد'], G: ['green', 'سبز'], B: ['blue', 'آبی'], R: ['red', 'قرمز'], O: ['orange', 'نارنجی'] };

  const store = {
    get(k, d) { try { const v = localStorage.getItem('cubequest.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cubequest.' + k, JSON.stringify(v)); } catch (e) {} },
  };

  const S = {
    lang: store.get('lang', 'en'),
    style: (CQ.STYLES || []).some((x) => x.id === store.get('style', 'classic')) ? store.get('style', 'classic') : 'classic',
    done: new Set(store.get('done', [])),
    seen: new Set(store.get('seen', [])),
    lesson: store.get('lesson', 0),
    history: [],
    stepStart: 0,
    runs: 0,
    moves: 0,
    coach: store.get('coach', true),
    speed: store.get('speed', 1),
    invert: store.get('invert', false),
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
      onTap: (i) => guideTap(i),
      onIdle: () => { checkGoal(); renderPanel(); coachUpdate(); },
    });
    if (!view) { $('#panel').textContent = t(UI.noGl); return; }
    view.applyStyle(S.style);
    view.setSpeed(S.speed);
    view.setInvert(S.invert);
    loadLesson(S.lesson, true);
    bindButtons();
    bindKeys();
    renderPanel();
    coachUpdate();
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
    view.setMarks([], []);
    view.setArrow(null);
    say('');
    figCache = null;
    S.history = [];
    S.runs = 0;
    S.moves = 0;
    S.stepStart = 0;
    G.active = false;
    G.intro = null;
    coach.plan = l.coachPlan ? indexPlan(CQ.planFrom(CQ.normalize(view.state).state, l.coachPlan, { twist: orient() })) : coach.plan;
    if (guideable(l) && !S.seen.has(l.id)) { renderPanel(); showIntro(l); return; }
    if (!quiet) { renderPanel(); coachUpdate(); }
  }

  function goalMet() {
    const l = lesson(), g = l.goal, s = CQ.normalize(view.state).state;
    switch (g.kind) {
      case 'moves': return S.moves >= (g.n || 3);
      case 'did': return (g.moves || []).every((m) => S.history.includes(m));
      case 'glow': return S.runs >= 1;
      case 'order': return S.runs >= (g.times || 6) && CQ.isSolved(s);
      case 'pieces': return (g.pieces || []).every((p) => CQ.inPlace(s, p));
      case 'crossUp': return CQ.crossUp ? CQ.crossUp(s) : false;
      case 'faceUp': return CQ.faceUp ? CQ.faceUp(s) : false;
      case 'cornersPlaced': return CQ.cornersPlaced ? CQ.cornersPlaced(s) : false;
      case 'solved': return fullySolved(s);
      case 'read':
        if (l.id === 'pictures') return !!(CQ.STYLES.find((x) => x.id === S.style) || {}).orient && S.moves >= 1;
        return S.seen.has(l.id);
      default: return false;
    }
  }
  const hasFig = (l) => !!(CQ.FIGS && CQ.FIGS[l.id]);
  /** A lesson is done when both boxes are ticked: you saw the picture, and you did it on the cube. */
  function checkGoal() {
    if (!goalMet()) return;
    const l = lesson();
    if (hasFig(l) && !S.seen.has(l.id)) return;
    if (S.done.has(l.id)) return;
    S.done.add(l.id);
    store.set('done', [...S.done]);
    celebrate();
    renderPanel();
  }

  // ---- the panel ----------------------------------------------------------
  // ---- the panel: a path, one line to learn, a picture to see, one thing to try ----------
  const PATH = CQ.PATH || { chapters: {}, lessons: {} };
  const chapterOf = (l) => CQ.COURSE.CHAPTERS.find((c) => c.lessons.some((x) => x.id === l.id));
  const nextUpIndex = () => { const i = LESSONS.findIndex((x) => !S.done.has(x.id)); return i < 0 ? LESSONS.length - 1 : i; };
  function markSeen(id) {
    if (S.seen.has(id)) return;
    S.seen.add(id);
    store.set('seen', [...S.seen]);
    checkGoal();
    renderPanel();
    if (view) coachUpdate();
  }
  function renderPanel() {
    const l = lesson();
    const P = PATH.lessons[l.id] || {};
    const ch = chapterOf(l);
    const p = $('#panel');
    const keepScroll = p.scrollTop;
    p.textContent = '';

    // where you are: the chapter's lessons as stepping stones
    const head = el('div', 'phead');
    head.append(el('span', 'chap', t(l.chapterTitle)));
    head.append(el('span', 'prog', t(UI.lessonN).replace('%a', String(S.lesson + 1)).replace('%b', String(LESSONS.length))));
    p.append(head);
    if (ch) {
      const strip = el('div', 'stones');
      ch.lessons.forEach((x, k) => {
        const i = LESSONS.findIndex((y) => y.id === x.id);
        if (k) strip.append(el('i', 'link' + (S.done.has(ch.lessons[k - 1].id) ? ' done' : '')));
        const b = el('button', 'stone' + (S.done.has(x.id) ? ' done' : '') + (i === S.lesson ? ' cur' : ''), S.done.has(x.id) ? '✓' : String(k + 1));
        b.title = t(x.title);
        b.setAttribute('aria-label', t(x.title));
        const ahead = i > nextUpIndex() && !S.done.has(x.id);
        if (ahead) b.classList.add('later');
        b.onclick = () => { if (ahead) { askSkip(i); return; } loadLesson(i); };
        strip.append(b);
      });
      if (PATH.chapters[ch.id]) strip.append(el('span', 'stonegoal', '→ ' + t(PATH.chapters[ch.id])));
      p.append(strip);
    }
    p.append(el('h2', null, t(l.title)));

    // what this lesson is for, in one line
    const learn = el('div', 'learn');
    learn.append(siminSvg());
    const lt = el('div');
    lt.append(el('small', null, t(UI.learn)));
    lt.append(el('p', null, P.learn ? t(P.learn) : t(l.idea)));
    learn.append(lt);
    p.append(learn);

    // the picture leads only where there is nothing to do by hand; elsewhere it waits under "watch instead"
    const doing = guideable(l);
    if (!doing) p.append(whySection(l));

    // 2. try it, with a checklist that ticks itself
    const goalOk = S.done.has(l.id) || goalMet();
    const lessonDone = S.done.has(l.id);
    const task = el('div', 'task');
    task.append(el('b', null, t(UI.tryIt)));
    const list = el('ul', 'checks');
    const seenOk = S.seen.has(l.id);
    const li1 = el('li', seenOk ? 'ok' : '');
    li1.append(el('span', 'tick', seenOk ? '✓' : '1'), el('span', null, doing ? t(UI.gTitle) : t(UI.seeTask)));
    if (doing && G.active && G.id === l.id) li1.append(el('small', 'state', t(UI.stepOf).replace('%a', String(G.taps.length > G.tapK ? G.tapK + 1 : G.taps.length + G.k + 1)).replace('%b', String(G.taps.length + G.moves.length))));
    else if (doing && seenOk) { const gb = el('button', 'btn small', t(UI.gAgain)); gb.onclick = () => startGuide(l); li1.append(gb); }
    const li2 = el('li', goalOk ? 'ok' : '');
    li2.append(el('span', 'tick', goalOk ? '✓' : '2'), el('span', null, P.task ? t(P.task) : t(l.doThis)));
    list.append(li1, li2);
    task.append(list);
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

    if (doing) {
      const watch = el('details', 'more');
      watch.append(el('summary', null, t(UI.watchInstead)));
      watch.append(whySection(l));
      p.append(watch);
    }
    // the words, for whoever wants them
    const more = el('details', 'more');
    more.append(el('summary', null, t(UI.readMore)));
    const add = (title, body) => { const d = el('div', 'moreblock'); d.append(el('b', null, title), el('p', null, body)); more.append(d); };
    add(t(UI.story), t(l.simin));
    add(t(UI.idea), t(l.idea));
    add(t(UI.why), t(l.why));
    add(t(UI.task), t(l.doThis));
    p.append(more);

    const nav = el('div', 'nav');
    const back = el('button', 'btn', '‹ ' + t(UI.back));
    back.disabled = S.lesson === 0;
    back.onclick = () => loadLesson(S.lesson - 1);
    const next = el('button', 'btn' + (lessonDone ? ' pri' : ''), lessonDone ? t(UI.nextLesson) : t(UI.next) + ' ›');
    next.disabled = S.lesson >= LESSONS.length - 1;
    next.onclick = () => loadLesson(S.lesson + 1);
    nav.append(back, next);
    p.append(nav);
    p.scrollTop = keepScroll;
  }
  let figCache = null;
  /** "Why it works" is a picture first: a small cube to step through. The full text sits underneath. */
  function whySection(l) {
    const key = l.id + ':' + S.lang;
    if (figCache && figCache.key === key) return figCache.node;
    if (figCache && figCache.fig && figCache.fig._stop) figCache.fig._stop();
    const d = el('section', 'sec why');
    d.append(el('b', null, t(UI.seeIt)));
    const spec = CQ.FIGS && CQ.FIGS[l.id];
    const id = l.id;
    const fig = spec && CQ.Fig ? CQ.Fig.build(spec, S.lang, () => markSeen(id)) : null;
    if (fig) d.append(fig);
    else d.append(el('p', null, t(l.why)));
    figCache = { key, node: d, fig };
    return d;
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
    S.coach = !S.coach;
    store.set('coach', S.coach);
    $('#hint').textContent = t(S.coach ? UI.hint : UI.hintOff);
    $('#hint').classList.toggle('on', S.coach);
    coachUpdate();
  }

  // ---- "Do it with me": the learner makes every move of the picture on the big cube ----------
  // The picture's moves become a path of positions. After each move we look at where the cube is (with its
  // centres turned home, so holding it differently does not matter): one step further means well done; a
  // half-way position means "once more"; anything else gets a gentle undo. Turns of the whole cube are done
  // for the learner. Questions ("guess first") come just before the move they are about.
  const G = { active: false };
  const keyOf = (s) => CQ.facelets(CQ.normalize(s).state);
  const MOVES18 = ['U', "U'", 'U2', 'D', "D'", 'D2', 'F', "F'", 'F2', 'B', "B'", 'B2', 'R', "R'", 'R2', 'L', "L'", 'L2'];
  function guideable(l) {
    const f = CQ.FIGS && CQ.FIGS[l.id];
    if (!f || f.coarse || f.kind === 'timeline') return false;
    return !!(f.guide || f.seq || f.groups);
  }
  let guideToken = 0;
  /** Runs fn after ms, unless the walk-through was stopped, paused or replaced meanwhile. */
  function later(fn, ms) {
    clearTimeout(G.timer);
    const tok = G.token;
    G.timer = setTimeout(() => { if (G.active && G.token === tok && view && !view.isBusy()) fn(); }, ms);
  }
  const autoOn = () => G.auto && !G.paused;
  const pace = (ms) => ms * S.speed;
  function setSpeed(f) {
    S.speed = Math.max(0.25, Math.min(4, Math.round(f * 100) / 100));
    store.set('speed', S.speed);
    view.setSpeed(S.speed);
    if (G.active) guideUpdate();
    say(t(UI.speedNow).replace('%s', S.speed < 1 ? t(UI.speedFast) : S.speed > 1 ? t(UI.speedSlow) : t(UI.speedNormal)));
  }
  /** The buttons while Simin is doing it: pause or go on, one step, speed, and hand back. */
  function autoButtons(stepFn) {
    const b = [];
    if (G.paused) { b.push([t(UI.playBtn), () => { G.paused = false; guideUpdate(); }, true]); b.push([t(UI.stepBtn), stepFn]); }
    else b.push([t(UI.pauseBtn), () => { G.paused = true; clearTimeout(G.timer); guideUpdate(); }]);
    b.push([t(UI.slower), () => setSpeed(S.speed * 1.5)]);
    b.push([t(UI.faster), () => setSpeed(S.speed / 1.5)]);
    b.push([t(UI.takeOver), () => { G.auto = false; G.paused = false; clearTimeout(G.timer); guideUpdate(); }]);
    return b;
  }
  function startGuide(l, auto) {
    clearTimeout(G.timer);
    G.token = ++guideToken;
    G.auto = !!auto; G.paused = false;
    const f = CQ.FIGS[l.id];
    const start = CQ.solved();
    if (f.setup && !f.guide?.moves) CQ.apply(start, f.setup);
    const moves = f.guide && f.guide.moves ? CQ.parse(f.guide.moves) : (f.groups || [{ moves: f.seq || '' }]).flatMap((g) => CQ.parse(g.moves));
    const frames = [CQ.clone(start)];
    for (const m of moves) frames.push(CQ.apply(CQ.clone(frames[frames.length - 1]), m));
    const norm = frames.map((s) => CQ.normalize(s).state);
    const keys = norm.map((s) => CQ.facelets(s));
    // the same move written for a cube with its centres home, and the half-way positions of half turns
    const exp = moves.map((m, k) => (/^[xyz]/.test(m) ? m : MOVES18.find((x) => CQ.facelets(CQ.apply(CQ.clone(norm[k]), x)) === keys[k + 1]) || m));
    const half = exp.map((m, k) => (/2$/.test(m) ? [m[0], m[0] + "'"].map((q) => CQ.facelets(CQ.apply(CQ.clone(norm[k]), q))) : []));
    G.intro = null;
    Object.assign(G, { rotating: false, halfway: false, active: true, id: l.id, f, moves, frames, keys, exp, half, k: 0, taps: (f.guide && f.guide.taps) || [], tapK: 0, tapped: new Set(), msg: null, wrong: null, asked: new Set(), answer: null });
    S.history = []; S.runs = 0; S.moves = 0;
    view.reset(CQ.clone(start));
    view.setMarks([], []); view.setArrow(null);
    say('');
    renderPanel();
    if (figCache && figCache.fig && figCache.fig._go) figCache.fig._go(0);
    guideUpdate();
  }
  const capNow = () => {
    let cap = null;
    for (const [at, txt] of G.f.caps || []) if (at <= G.k && at > 0) cap = txt;
    if (G.f.guide && G.f.guide.caps) return G.k > 0 ? t(G.f.guide.caps[G.moves[G.k - 1]] || {}) : '';
    if (!cap) return '';
    const moved = view.state.cubies.filter((c) => c.home.filter((v) => v).length > 1 && !(c.p.join() === c.home.join() && c.o.join() === CQ.ID.join())).length;
    return t(cap).replace('%n', String(moved));
  };
  const prog = () => ({ k: G.k, n: Math.max(1, G.moves.length) });
  /** Before a lesson starts: the cube is set up, one line says what you will learn, one button starts it. */
  function showIntro(l) {
    G.intro = l.id;
    const f = CQ.FIGS[l.id];
    const st = CQ.solved();
    if (f.setup && !(f.guide && f.guide.moves)) CQ.apply(st, f.setup);
    view.reset(st);
    const P = PATH.lessons[l.id] || {};
    card({ kicker: t(UI.learn), big: P.learn ? t(P.learn) : t(l.title), sub: t(UI.startSub), buttons: [[t(UI.startBtn), () => startGuide(l), true], [t(UI.letSimin), () => startGuide(l, true)]] });
    pulse('#coach .btn.pri');
  }
  function guideFinish() {
    G.active = false;
    G.intro = null;
    markSeen(G.id);
    const l = lesson();
    const P = (PATH.lessons[l.id] || {});
    card({ tone: 'win', big: '✓ ' + t(UI.niceWork), sub: t(UI.nowYou).replace('%t', P.task ? t(P.task) : t(l.doThis)),
      buttons: [[t(UI.tryAlone), () => { S.seen.add(l.id); loadLesson(S.lesson); }, true]] });
    pulse('#coach .btn.pri');
    celebrate();
  }
  function guideTap(i) {
    if (!G.active || G.tapK >= G.taps.length) return;
    const tap = G.taps[G.tapK];
    const c = view.state.cubies[i];
    if (tap.pick(c)) {
      G.tapped.add(i);
      if (G.tapped.size >= (tap.need || 1)) {
        G.msg = { ok: true, text: t(tap.ok) };
        const done = [...G.tapped];
        G.tapK++; G.tapped = new Set();
        guideUpdate(done);
        setTimeout(() => { if (G.active) { G.msg = null; guideUpdate(); } }, 1100);
        return;
      }
      G.msg = { ok: true, text: t(UI.gTapOk).replace('%n', String(G.tapped.size)).replace('%t', String(tap.need || 1)) };
    } else {
      const miss = G.f.guide.miss || {};
      const n = c.home.filter((v) => v).length;
      G.msg = { ok: false, text: t(miss[n] || miss[0] || UI.gNot) };
    }
    guideUpdate();
  }
  function guideUpdate(flash) {
    if (!view || view.isBusy() || G.rotating) return;
    // 1. tap games
    clearTimeout(G.timer);
    if (G.tapK < G.taps.length || flash) {
      const tap = G.taps[Math.min(G.tapK, G.taps.length - 1)];
      const siminTap = () => {
        const i = view.state.cubies.findIndex((c, j) => tap.pick(c) && !G.tapped.has(j));
        if (i >= 0) { G.msg = null; guideTap(i); }
      };
      if (G.auto && !flash && G.tapK < G.taps.length) {
        if (!G.paused) later(siminTap, pace(1300));
        card({ progress: { k: G.tapK, n: G.taps.length + G.moves.length }, kicker: t(UI.tapTitle), done: G.msg && G.msg.ok ? G.msg.text : null,
          big: t(UI.siminSays) + t(tap.prompt), sub: t(UI.siminTaps), gold: [...G.tapped], buttons: autoButtons(siminTap) });
        return;
      }
      card({
        progress: { k: G.tapK, n: G.taps.length + G.moves.length },
        kicker: t(UI.tapTitle),
        done: G.msg && G.msg.ok ? G.msg.text : null,
        big: flash ? '' : t(tap.prompt),
        sub: G.msg && !G.msg.ok ? G.msg.text : '',
        tone: G.msg && !G.msg.ok ? 'oops' : '',
        gold: flash || [...G.tapped],
      });
      return;
    }
    // 2. where is the cube now?
    const key = keyOf(view.state);
    let j = -1;
    for (let q = G.k + 1; q < G.keys.length; q++) if (G.keys[q] === key && !G.moves.slice(G.k, q).every((m) => /^[xyz]/.test(m))) { j = q; break; }
    if (j > G.k && G.keys[G.k] !== key) { G.k = j; G.wrong = null; G.halfway = false; }
    else if (key === G.keys[G.k]) { G.wrong = null; G.halfway = false; }
    else if (G.half[G.k] && G.half[G.k].includes(key)) { G.halfway = true; G.wrong = null; }
    else if (G.keys.slice(0, G.k).lastIndexOf(key) >= 0 && G.moves.slice(G.keys.slice(0, G.k).lastIndexOf(key), G.k).some((m) => !/^[xyz]/.test(m))) {
      G.k = G.keys.slice(0, G.k).lastIndexOf(key); G.wrong = null; G.halfway = false;   // stepped back with Undo
    }
    else if (!G.wrong) G.wrong = S.history[S.history.length - 1] || '?';
    if (figCache && figCache.fig && figCache.fig._go) figCache.fig._go(G.k);
    if (G.k >= G.moves.length) { guideFinish(); return; }
    const off = G.taps.length;
    const P = { k: off + G.k, n: off + G.moves.length };
    // 3. whole-cube turns are done for you
    const mv = G.moves[G.k];
    if (/^[xyz]/.test(mv)) {
      G.rotating = true;
      card({ progress: P, done: capNow() || null, big: t(UI.gTurning) });
      setTimeout(() => { if (G.active) view.run([mv], { auto: true }).then(() => { G.rotating = false; G.k++; guideUpdate(); }); else G.rotating = false; }, 900);
      return;
    }
    // 4. guess first
    const ask = (G.f.asks || []).find((a) => a.at === G.k && !G.asked.has(a));
    if (ask) {
      const answer = showAsk(ask, P);
      if (G.auto) {
        const box0 = box();
        box0.append(el('div', 'sub', t(UI.siminThinks)));
        if (!G.paused) later(() => { answer(ask.a); later(() => guideUpdate(), pace(2600)); }, pace(1600));
      }
      return;
    }
    // 5. wrong turn: one clear way back
    const n = CQ.normalize(view.state);
    const want = CQ.mapMove(G.exp[G.k], n.M);
    if (G.wrong) {
      const undo = () => { const last = S.history.pop(); if (last) view.run([CQ.invertMove(last)]).then(() => S.history.pop()); else { view.reset(CQ.clone(G.frames[G.k])); G.wrong = null; guideUpdate(); } };
      card({ progress: P, tone: 'oops', big: t(UI.oops), sub: t(UI.oopsSub), buttons: [[t(UI.gUndo), undo, true]] });
      if (autoOn()) later(undo, pace(900));
      return;
    }
    // 6. the move: one big instruction, a dot on the cube that shows the swipe
    const w = swipeWords(want);
    const track = Array.isArray(G.f.track) ? G.f.track.map((q) => view.state.cubies.indexOf(CQ.piece(view.state, q))) : [];
    if (G.auto) {
      // Simin shows the swipe first (the dot), then makes it slowly, then the caption for it appears
      const go = () => view.run([want], { auto: true });
      card({ progress: P, enter: G.paused ? go : null, kicker: t(UI.letSimin).replace('🐱 ', ''), done: capNow() || null, big: t(UI.siminSays) + w.big, sub: t(UI.siminSub), move: want, gold: track, buttons: autoButtons(go) });
      if (!G.paused) later(go, pace(1500));
      if (figCache && figCache.fig && figCache.fig._show) figCache.fig._show(G.moves[G.k]);
      return;
    }
    const doMove = () => { if (!view.isBusy()) view.run([G.halfway ? S.history[S.history.length - 1] : want], { auto: true }); };
    card({
      progress: P,
      enter: doMove,
      done: capNow() || null,
      big: G.halfway ? t(UI.gHalf) : w.big,
      sub: w.sub,
      move: want,
      gold: track,
      buttons: [[t(UI.doForMe), doMove, true], [t(UI.letSimin), () => { G.auto = true; G.paused = false; guideUpdate(); }]]
        .concat(G.moves.length > 12 && G.k >= 8 ? [[t(UI.doRest), () => {
          if (view.isBusy()) return;
          if (G.halfway) view.run([S.history[S.history.length - 1]], { auto: true });
          const M = CQ.normalize(view.state).M;
          view.run(G.exp.slice(G.k).filter((m) => !/^[xyz]/.test(m)).map((m) => CQ.mapMove(m, M)), { auto: true });
        }]] : []),
    });
    if (figCache && figCache.fig && figCache.fig._show) figCache.fig._show(G.moves[G.k]);
  }
  function showAsk(ask, P) {
    const answer = (i) => {
      G.asked.add(ask);
      const right = i === ask.a;
      card({ progress: P, tone: right ? 'win' : 'oops', kicker: t(UI.gGuess), big: (right ? t(UI.gRight) : t(UI.gNot)) + ' ' + t(ask.opts[ask.a]), sub: t(ask.why), buttons: [[t(UI.gGo) + ' ›', () => guideUpdate(), true]] });
    };
    card({ progress: P, kicker: t(UI.gGuess), big: t(ask.q), options: ask.opts.map((o, i) => [t(o), () => answer(i)]) });
    return answer;
  }

  // ---- the coach: a clear next step, all the time ------------------------------
  // The plan is worked out in a background worker (src/hintworker.js), so the cube never freezes. Once there
  // is a plan, every position along it is remembered, so following the coach costs nothing; only a move off
  // the plan asks for a new one. Moves are translated to however the learner is holding the cube.
  const coach = { plan: null, reqId: 0, wantKey: null, failed: false };
  let worker = null;
  try {
    worker = new Worker('src/hintworker.js');
    worker.onmessage = onPlan;
    worker.onerror = () => { worker = null; coach.wantKey = null; coachUpdate(); };
  } catch (e) { worker = null; }
  function requestPlan(state, key) {
    if (coach.wantKey === key) return;
    coach.wantKey = key;
    coach.failed = false;
    const id = ++coach.reqId;
    const plain = CQ.clone(state);
    const tw = orient();
    if (worker) {
      worker.postMessage({ id, state: plain, twist: tw });
      // if the page is not allowed to run a worker, it may never answer: work it out here instead
      setTimeout(() => { if (coach.reqId === id && coach.wantKey === key) { worker = null; onPlan({ data: { id, plan: CQ.plan(plain, { twist: tw }) } }); } }, 6000);
    } else setTimeout(() => onPlan({ data: { id, plan: CQ.plan(plain, { twist: tw }) } }), 30);
  }
  function onPlan(e) {
    const { id, plan } = e.data;
    if (id !== coach.reqId) return;
    coach.wantKey = null;
    if (plan) coach.plan = indexPlan(plan);
    else coach.failed = true;
    coachUpdate();
  }
  const orient = () => !!(CQ.STYLES.find((x) => x.id === S.style) || {}).orient;
  const fullySolved = (n) => CQ.isSolved(n) && (!orient() || CQ.twists(n) === '000000');
  function indexPlan(p) {
    if (!p) return null;
    p.index = new Map();
    p.keys.forEach((k, i) => { if (!p.index.has(k)) p.index.set(k, i); });
    return p;
  }
  const SOLVING = new Set(['pieces', 'crossUp', 'faceUp', 'cornersPlaced', 'solved']);
  const named = () => (CQ.STYLES.find((x) => x.id === S.style) || {}).mode !== 'tile';
  function piecePhrase(p) {
    const cols = p.split('').map((f) => NAMES[CQ.COLOR[f]][S.lang === 'fa' ? 1 : 0]).join('–');
    return named() ? (S.lang === 'fa' ? cols + 'ِ ' + t(UI.glowing) : t(UI.glowing) + ' ' + cols) : t(UI.glowing);
  }
  function layerOf(mv) {
    const m = /^([UDFBRLMES])/.exec(mv || '');
    if (!m) return [];
    const sl = { M: 0, E: 1, S: 2 }[m[1]];
    const ax = sl != null ? sl : CQ.AXIS[m[1]], sg = sl != null ? 0 : CQ.SIGN[m[1]];
    return view.state.cubies.map((c, i) => (c.p[ax] === sg ? i : -1)).filter((i) => i >= 0);
  }
  const box = () => $('#coach');
  function coachHide() { box().hidden = true; view.setMarks([], []); view.setArrow(null); view.setHand(null); }
  function coachShow(parts) {
    enterFn = parts.buttons && parts.buttons[0] ? parts.buttons[0][1] : null;
    const b = box();
    b.textContent = '';
    b.hidden = false;
    b.className = 'card';
    if (parts.goal) b.append(el('div', 'kicker', t(UI.yourGoal) + ': ' + parts.goal));
    if (parts.title) b.append(el('div', 'ctitle', parts.title));
    if (parts.text) b.append(el('p', 'ctext', parts.text));
    if (parts.move) {
      const w = swipeWords(parts.move);
      b.append(el('div', 'big', w.big));
      b.append(el('div', 'sub', w.sub));
    }
    if (parts.rest && parts.rest.length > 1) {
      const chips = el('div', 'cchips');
      parts.rest.slice(0, 14).forEach((m, i) => chips.append(el('span', 'cchip' + (i === 0 ? ' cur' : ''), m.replace("'", '′'))));
      if (parts.rest.length > 14) chips.append(el('span', 'cchip', '…'));
      if (parts.progress) chips.append(el('small', 'cprog', parts.progress));
      b.append(chips);
    }
    if (parts.buttons) {
      const row = el('div', 'cbtns');
      for (const [label, fn, pri] of parts.buttons) { const btn = el('button', 'btn small' + (pri ? ' pri' : ''), label); btn.onclick = fn; row.append(btn); }
      b.append(row);
    }
    view.setMarks(parts.gold || [], parts.turn || (parts.move ? layerOf(parts.move) : []));
    view.setArrow(null);
    view.setHand(parts.move || null);
  }
  /** The one card under the cube: progress dots, one big instruction, one small line, one or two buttons. */
  let enterFn = null;
  function card(o) {
    enterFn = o.enter !== undefined ? o.enter : (o.buttons && o.buttons.find((x) => x[2]) ? o.buttons.find((x) => x[2])[1] : null);
    const b = box();
    b.textContent = '';
    b.hidden = false;
    b.className = 'card' + (o.tone ? ' ' + o.tone : '');
    if (o.progress) {
      const pr = el('div', 'dots');
      for (let i = 0; i < o.progress.n; i++) pr.append(el('i', i < o.progress.k ? 'd' : i === o.progress.k ? 'c' : ''));
      pr.append(el('small', null, t(UI.stepOf).replace('%a', String(Math.min(o.progress.k + 1, o.progress.n))).replace('%b', String(o.progress.n))));
      b.append(pr);
    }
    if (o.kicker) b.append(el('div', 'kicker', o.kicker));
    if (o.done) b.append(el('div', 'donel', '✓ ' + o.done));
    if (o.big) b.append(el('div', 'big', o.big));
    if (o.sub) b.append(el('div', 'sub', o.sub));
    if (o.options) {
      const row = el('div', 'opts');
      o.options.forEach(([label, fn, cls]) => { const x = el('button', 'opt' + (cls ? ' ' + cls : ''), label); x.onclick = fn; row.append(x); });
      b.append(row);
    }
    if (o.buttons) {
      const row = el('div', 'cbtns');
      for (const [label, fn, pri] of o.buttons) { const x = el('button', 'btn' + (pri ? ' pri lg' : ''), label); x.onclick = fn; row.append(x); }
      b.append(row);
    }
    view.setMarks(o.gold || [], o.turn || (o.move ? layerOf(o.move) : []));
    view.setArrow(null);              // the sliding dot says it more clearly than a second arrow would
    view.setHand(o.move || null);
  }
  /** "Swipe the top layer ←" and "or press u" for a move, seen from where the camera is now. */
  function swipeWords(mv) {
    const f = mv[0], two = mv.endsWith('2'), prime = mv.endsWith("'");
    const g = view.swipeGlyph(mv);
    const big = t(UI.swipe).replace('%l', t(UI.layer[f] || [f, f])).replace('%g', g) + (two ? t(UI.twice) : '');
    let key = (prime ? t(UI.shift) : '') + f.toLowerCase();
    if (two) key = t(UI.keyTwice).replace('%k', key);
    return { big, sub: t(UI.follow).replace('%k', key) };
  }
  function pulse(sel) { const n = document.querySelector(sel); if (n) { n.classList.remove('pulse'); void n.offsetWidth; n.classList.add('pulse'); } }

  function coachUpdate() {
    if (!view || view.isBusy()) return;
    $('#hint').textContent = t(S.coach ? UI.hint : UI.hintOff);
    $('#hint').classList.toggle('on', S.coach);
    if (G.active) { guideUpdate(); return; }
    if (G.intro === lesson().id) { return; }
    if (!S.coach) { coachHide(); return; }
    const l = lesson();
    if (goalMet()) {
      if (hasFig(l) && !S.seen.has(l.id)) { coachShow({ title: '✓ ' + t(UI.done), text: t(UI.nowSee) }); pulse('#panel .figctl .figbtn:nth-child(3)'); return; }
      coachShow({ title: '✓ ' + t(UI.done), text: l.goal.kind === 'solved' ? t(UI.allSolved) : t(UI.goalDone) });
      return;
    }
    if (!SOLVING.has(l.goal.kind)) { coachLesson(l); return; }
    const n = CQ.normalize(view.state);
    if (fullySolved(n.state)) { coachShow({ text: t(UI.allSolved) }); pulse('#scramble'); return; }
    const key = CQ.ckey(n.state, orient());
    const k = coach.plan ? coach.plan.index.get(key) : undefined;
    if (k === undefined || k >= coach.plan.flat.length) {
      if (coach.failed && coach.wantKey === null) { coachShow({ text: t(UI.lost) }); return; }
      requestPlan(view.state, key);
      coachShow({ text: t(UI.thinking) });
      return;
    }
    const entry = coach.plan.flat[k];
    const step = coach.plan.steps[entry.step];
    const restN = step.moves.slice(entry.j);
    const rest = restN.map((m) => CQ.mapMove(m, n.M));
    let gold;
    if (step.stage === 'centres') { const tw = CQ.twists(n.state); gold = CQ.FACES.filter((f, i) => tw[i] !== '0').map((f) => view.state.cubies.indexOf(CQ.piece(view.state, f))); }
    else if (step.piece) gold = [view.state.cubies.indexOf(CQ.piece(view.state, step.piece))];
    else {
      const after = CQ.apply(CQ.clone(n.state), restN);
      gold = after.cubies.map((c, i) => (c.p.join() !== n.state.cubies[i].p.join() || c.o.join() !== n.state.cubies[i].o.join() ? i : -1)).filter((i) => i >= 0 && n.state.cubies[i].home.filter((v) => v).length > 1);
    }
    const goalText = t(UI.goalText[step.stage]).replace('%p', step.piece ? piecePhrase(step.piece) : '');
    coachShow({
      goal: (PATH.lessons[l.id] && t(PATH.lessons[l.id].task)) || '',
      title: t(UI.stage[step.stage]),
      text: goalText,
      move: rest[0],
      rest,
      progress: t(UI.moveOf).replace('%a', String(entry.j + 1)).replace('%b', String(step.moves.length)),
      gold,
      buttons: [[t(UI.doForMe), () => { if (!view.isBusy()) view.run([rest[0]], { auto: true }); }], [t(UI.doStep), () => { if (!view.isBusy()) view.run(rest, { auto: true }); }]],
    });
  }
  function coachLesson(l) {
    const g = l.goal;
    if (g.kind === 'moves') {
      coachShow({ text: t(UI.les.moves).replace('%n', String(Math.min(S.moves, g.n || 3))).replace('%m', String(g.n || 3)), move: 'R' });
    } else if (g.kind === 'did') {
      const need = (g.moves || []).find((m) => !S.history.includes(m)) || g.moves[0];
      coachShow({ text: t(UI.les.did).replace('%m', need.replace("'", '′')), move: need });
    } else if (g.kind === 'glow') {
      coachShow({ text: t(UI.les.glow) }); pulse('.algrow .btn:last-child');
    } else if (g.kind === 'order') {
      coachShow({ text: t(UI.les.order).replace('%n', String(Math.min(S.runs, 6))) }); pulse('.algrow .btn');
    } else if (l.id === 'pictures') {
      const st = CQ.STYLES.find((x) => x.id === S.style) || {};
      if (!st.orient) { coachShow({ text: t(UI.les.pickPanda) }); pulse('#stylesBtn'); }
      else coachShow({ text: t(UI.les.turnTop), move: 'U' });
    } else coachShow({ text: t(UI.les.read) });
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
    $('#hint').textContent = t(S.coach ? UI.hint : UI.hintOff);
    $('#stylesBtn').textContent = t(UI.styles);
    $('#keysBtn').textContent = t(UI.keys);
    $('#mapBtn').textContent = t(UI.map);
    $('#lang').textContent = S.lang === 'fa' ? 'EN' : 'فا';
    $('#sheetClose').textContent = t(UI.close);
    figCache = null;
    renderPanel();
    if (view) coachUpdate();
  }

  /** Lessons further down the path ask first (no browser pop-up: those are blocked inside some pages). */
  function askSkip(i) {
    const body = $('#sheetBody');
    body.textContent = '';
    $('#sheetTitle').textContent = t(LESSONS[i].title);
    body.append(el('p', null, t(UI.skipAhead)));
    const row = el('div', 'cbtns');
    const yes = el('button', 'btn', t(UI.next) + ' ›');
    yes.onclick = () => { $('#sheet').hidden = true; loadLesson(i); };
    const no = el('button', 'btn pri', t(UI.nextUp) + ': ' + t(LESSONS[nextUpIndex()].title));
    no.onclick = () => { $('#sheet').hidden = true; loadLesson(nextUpIndex()); };
    row.append(no, yes);
    body.append(row);
    $('#sheet').hidden = false;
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
        b.onclick = () => { S.style = st.id; store.set('style', st.id); view.applyStyle(st.id); coach.plan = null; coach.wantKey = null; openSheet('styles'); coachUpdate(); };
        grid.append(b);
      }
      body.append(grid);
    } else if (which === 'keys') {
      $('#sheetTitle').textContent = t(UI.keys);
      const tbl = el('table', 'keys');
      for (const [k, en, fa] of UI.keyRows) {
        const tr = el('tr');
        const td = el('td'); td.append(el('kbd', null, k));
        tr.append(td, el('td', null, S.lang === 'fa' ? fa : en));
        tbl.append(tr);
      }
      body.append(tbl);
      const lab = el('label', 'switch');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = S.invert; cb.id = 'invertSwitch';
      cb.onchange = () => setInvert(cb.checked);
      lab.append(cb, el('span', null, t(UI.invertLabel)));
      body.append(lab);
    } else {
      $('#sheetTitle').textContent = t(UI.map);
      const up = nextUpIndex();
      const path = el('div', 'path');
      let n = 0;
      for (const ch of CQ.COURSE.CHAPTERS) {
        const allDone = ch.lessons.every((x) => S.done.has(x.id));
        const ms = el('div', 'milestone' + (allDone ? ' done' : ''));
        ms.append(el('span', 'flag', allDone ? '★' : '⚑'));
        const mt = el('div');
        mt.append(el('b', null, t(ch.title)));
        if (PATH.chapters[ch.id]) mt.append(el('small', null, t(UI.chapterGoal) + ' ' + t(PATH.chapters[ch.id])));
        ms.append(mt);
        path.append(ms);
        for (const x of ch.lessons) {
          const i = LESSONS.findIndex((y) => y.id === x.id);
          const node = el('button', 'node' + (S.done.has(x.id) ? ' done' : '') + (i === S.lesson ? ' cur' : '') + (i === up ? ' up' : ''));
          node.append(el('span', 'dot', S.done.has(x.id) ? '✓' : String(i + 1)));
          const tx = el('span', 'ntext');
          tx.append(el('b', null, t(x.title)));
          if (PATH.lessons[x.id]) tx.append(el('small', null, t(PATH.lessons[x.id].learn)));
          node.append(tx);
          if (i === S.lesson) node.append(el('em', 'badge', t(UI.youAreHere)));
          else if (i === up) node.append(el('em', 'badge up', t(UI.nextUp)));
          const ahead = i > up && !S.done.has(x.id);
          if (ahead) node.classList.add('later');
          node.onclick = () => { if (ahead) { askSkip(i); return; } loadLesson(i); $('#sheet').hidden = true; };
          path.append(node);
          n++;
        }
      }
      body.append(path);
      setTimeout(() => { const c = body.querySelector('.node.cur'); if (c) c.scrollIntoView({ block: 'center' }); }, 30);
    }
    $('#sheet').hidden = false;
  }

  function setInvert(b) {
    S.invert = !!b;
    store.set('invert', S.invert);
    view.setInvert(S.invert);
    const cb = document.getElementById('invertSwitch');
    if (cb) cb.checked = S.invert;
    say(t(S.invert ? UI.invertOn : UI.invertOff));
  }
  function undoLast() {
    if (view.isBusy()) return;
    const last = S.history.pop();
    if (last) view.run([CQ.invertMove(last)], { fast: true }).then(() => S.history.pop());
  }
  function stopAuto() {
    view.cancelAuto();
    if (G.active && G.auto) { G.paused = true; clearTimeout(G.timer); }
    say(t(UI.stopped));
    setTimeout(() => { if (G.active) guideUpdate(); }, 50);
  }
  function bindKeys() {
    let pending = '';
    document.addEventListener('keydown', (e) => {
      const tg = e.target && e.target.nodeType === 1 ? e.target : null;   // keys can also arrive from the document itself
      if (tg && tg.matches('input, textarea')) return;
      const k = e.key;
      if (k === ' ') { e.preventDefault(); hint(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (k === 'Escape') { e.preventDefault(); stopAuto(); return; }
      if (tg && tg.closest('button') && k === 'Enter') return;   // Enter on a focused button presses that button   // Enter on a focused button presses that button
      if (k === 'Enter') { e.preventDefault(); if (enterFn && !view.isBusy()) enterFn(); return; }
      if (k === 'Backspace') { e.preventDefault(); undoLast(); return; }
      if (k === '+' || k === '=' || k === 'Add') { e.preventDefault(); setSpeed(S.speed / 1.5); return; }
      if (k === '-' || k === '_' || k === 'Subtract') { e.preventDefault(); setSpeed(S.speed * 1.5); return; }
      if (k === 'i' || k === 'I') { e.preventDefault(); setInvert(!S.invert); return; }
      // the whole cube follows the arrow: → spins the front face right (y'), ↑ tips it up (x); Invert flips both
      const inv = S.invert;
      if (k === 'ArrowLeft') { e.preventDefault(); view.run([inv ? "y'" : 'y']); return; }
      if (k === 'ArrowRight') { e.preventDefault(); view.run([inv ? 'y' : "y'"]); return; }
      if (k === 'ArrowUp') { e.preventDefault(); view.run([inv ? "x'" : 'x']); return; }
      if (k === 'ArrowDown') { e.preventDefault(); view.run([inv ? 'x' : "x'"]); return; }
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

  CQ.__app = { S, G, lesson, goalMet, loadLesson, coach, coachUpdate, get view() { return view; } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof globalThis !== 'undefined' ? globalThis : this);
