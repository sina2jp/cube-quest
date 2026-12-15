/* Cube Quest - the app: the lesson panel, the story, progress, hints, styles and the two languages.
   Progress is kept in this browser only (localStorage). The only thing sent is an anonymous daily count (COUNT_URL). */
(function (root) {
  'use strict';
  const CQ = root.CQ;
  const $ = (s) => document.querySelector(s);
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  const UI = {
    title: ['Cube Quest', 'کوب‌کوئست'],
    sub: ['Learn to solve the cube, step by step', 'حلِ مکعب را قدم‌به‌قدم یاد بگیر'],
    firstSub: ['Free, for beginners 8+. ', 'رایگان، برای تازه‌کارهای ۸ سال به بالا. '],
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
    goalDone: ['Press Next when you are ready.', 'هر وقت آماده بودی «بعدی» را بزن.'],
    yourTurn: ['That’s how it goes. Now you try!', 'این‌طوری انجام می‌شود. حالا تو امتحان کن!'],
    ownMoves: ['This time, make the moves yourself.', 'این بار حرکت‌ها را خودت بزن.'],
    helpDone: ['Done with Simin’s help. Next time, try a piece yourself!', 'با کمکِ سیمین تمام شد. دفعه‌ی بعد، یک قطعه را خودت امتحان کن!'],
    tryMyself: ['Try it myself', 'خودم امتحان می‌کنم'],
    goTo: ['Go to lesson %n', 'برو به درسِ %n'],
    stayOn: ['Stay on lesson %n', 'در درسِ %n بمان'],
    homeStar: ['⭐ %n of %t home!', '⭐ %n از %t سرِ جایش!'],
    chapterCheer: ['Chapter done: %c!', 'فصلِ «%c» تمام شد!'],
    cheer: {
      cross: ['You built the white cross!', 'صلیبِ سفید را ساختی!'],
      layer: ['You finished the whole white layer!', 'کلِ لایه‌ی سفید را تمام کردی!'],
      f2l: ['Two whole layers, all by you!', 'دو لایه‌ی کامل، همه‌اش کارِ خودت!'],
      block: ['You built the block!', 'بلوک را ساختی!'],
      pair: ['The pair is in!', 'جفت سرِ جایش نشست!'],
      piece: ['That piece is home, and you put it there!', 'آن قطعه به خانه رسید، و خودت آن‌جا گذاشتی‌اش!'],
      crossUp: ['You made the yellow cross!', 'صلیبِ زرد را ساختی!'],
      faceUp: ['The whole top is yellow!', 'کلِ بالا زرد شد!'],
      cornersPlaced: ['All four corners are home!', 'هر چهار گوشه سرِ جایشان‌اند!'],
      solved: ['You solved the whole cube!', 'کلِ مکعب را حل کردی!'],
      moves: ['You turned the faces yourself!', 'خودت وجه‌ها را چرخاندی!'],
      did: ['R and R′: you know your first letters!', 'R و R′: اولین حرف‌ها را بلدی!'],
      glow: ['Now you know what moves and what stays!', 'حالا می‌دانی چه چیزی جابه‌جا می‌شود و چه چیزی می‌ماند!'],
      order: ['Six times, and it came home!', 'شش بار، و برگشت به خانه!'],
      any: ['You did it!', 'انجامش دادی!'],
    },
    gTitle: ['Do it with me', 'با من انجامش بده'],
    layer: { M: ['the middle slice', 'لایه‌ی وسط'], E: ['the middle row', 'ردیفِ وسط'], S: ['the middle slice', 'لایه‌ی وسط'], U: ['the top layer', 'لایه‌ی بالا'], D: ['the bottom layer', 'لایه‌ی پایین'], R: ['the right side', 'سمتِ راست'], L: ['the left side', 'سمتِ چپ'], F: ['the front face', 'وجهِ جلو'], B: ['the back face', 'وجهِ پشت'] },
    swipe: ['Swipe %l %g', '%l را بکش %g'],
    twice: [' twice', ' دو بار'],
    follow: ['Follow the white dot on the cube, or press %k.', 'نقطه‌ی سفید روی مکعب را دنبال کن، یا %k را بزن.'],
    followTouch: ['Follow the white dot on the cube.', 'نقطه‌ی سفید روی مکعب را دنبال کن.'],
    shift: ['Shift + ', 'Shift + '],
    keyTwice: ['%k twice', '%k دو بار'],
    doForMe: ['Do it for me', 'خودت بزن'],
    whole: ['Turn the whole cube', 'کلِ مکعب را بچرخان'],
    wholeKey: ['Or press the %k key.', 'یا کلیدِ %k را بزن.'],
    // what a whole-cube turn in a hint is for (solve.js names it on the step)
    turnWhy: {
      fr: ['Its spot comes to the front-right.', 'جایش می‌آید جلو-راست.'],
      fl: ['Its spot comes to the front-left.', 'جایش می‌آید جلو-چپ.'],
      f: ['Its spot comes to the front.', 'جایش می‌آید جلو.'],
      slot: ['Its spot comes round to you.', 'جایش می‌آید رو به تو.'],
      'piece-fr': ['The glowing piece comes to the front-right.', 'قطعه‌ی درخشان می‌آید جلو-راست.'],
      'piece-f': ['The glowing piece comes to the front.', 'قطعه‌ی درخشان می‌آید جلو.'],
      piece: ['The glowing piece comes round to you.', 'قطعه‌ی درخشان می‌آید رو به تو.'],
      down: ['White goes to the bottom, as in the lessons.', 'سفید می‌رود پایین، مثلِ درس‌ها.'],
      'home-fl': ['The corner that is already home goes to the front-left.', 'گوشه‌ای که سرِ جایش است می‌رود جلو-چپ.'],
      'home-b': ['The edge that is already home goes to the back.', 'لبه‌ای که سرِ جایش است می‌رود پشت.'],
      pic: ['The turned picture comes where the moves can fix it.', 'تصویرِ چرخیده می‌آید جایی که حرکت‌ها درستش می‌کنند.'],
      back: ['Back the way it was, so the next move fits.', 'برگردانش به حالتِ قبل، تا حرکتِ بعدی جور شود.'],
    },
    doRest: ['Do the rest for me', 'بقیه را خودت بزن'],
    speedNow: ['Automatic moves: %s', 'حرکت‌های خودکار: %s'],
    speedFast: ['faster', 'تندتر'], speedSlow: ['slower', 'آهسته‌تر'], speedNormal: ['normal speed', 'سرعتِ عادی'],
    invertLabel: ['Invert camera (I)', 'دوربینِ وارونه (I)'],
    invertLabelTouch: ['Invert camera', 'دوربینِ وارونه'],
    invertOn: ['Camera inverted: arrows and background drag are flipped.', 'دوربین وارونه شد: کلیدهای جهت‌دار و کشیدنِ پس‌زمینه برعکس شدند.'],
    invertOff: ['Camera normal: the cube follows your arrows and finger.', 'دوربین عادی: مکعب دنبالِ کلیدها و انگشتت می‌رود.'],
    stopped: ['Automatic moves stopped.', 'حرکت‌های خودکار متوقف شد.'],
    keyRows: [
      ['u d f b r l', 'Turn a face (Shift = counterclockwise, then 2 = half turn)', 'چرخاندنِ یک وجه (Shift = خلافِ ساعت، بعد ۲ = نیم‌دور)'],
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
    moreQuests: ['More free quests for kids: PrepQuest ↗', 'کوئست‌های رایگانِ دیگر برای بچه‌ها: ⁦PrepQuest ↗⁩'],
    gStep: ['Move %a of %b', 'حرکتِ %a از %b'],
    gDo: ['Your move: %m', 'نوبتِ توست: %m'],
    gHow: ['Drag that layer the way the white dot slides, or press the letter key.', 'آن لایه را در جهتِ نقطه‌ی سفید بکش، یا کلیدِ حرفش را بزن.'],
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
      centres: ['Last touch · Picture centers', 'آخرین کار · مرکزهای تصویری'],
      block: ['Roux · Left block', 'روو · بلوکِ چپ'],
    },
    goalText: {
      cross: ['Bring the %p edge down. Match each color to its center.', 'لبه‌ی %p را پایین بیاور. هر رنگش را کنارِ مرکزِ هم‌رنگش بگذار.'],
      corners: ['Put the %p corner into its spot in the bottom layer.', 'گوشه‌ی %p را در جایش در لایه‌ی پایین بگذار.'],
      middle: ['Slide the %p edge into the middle layer.', 'لبه‌ی %p را در لایه‌ی میانی جا بینداز.'],
      'yellow-cross': ['Make a yellow plus on top. The glowing pieces are the ones that will move.', 'روی بالا یک بعلاوه‌ی زرد بساز. قطعه‌های درخشان همان‌هایی‌اند که جابه‌جا می‌شوند.'],
      'yellow-face': ['Twist the corners until the whole top is yellow. The glowing corners are the ones that twist.', 'گوشه‌ها را بپیچان تا کلِ بالا زرد شود. گوشه‌های درخشان همان‌هایی‌اند که می‌پیچند.'],
      'corner-places': ['Send three corners round a ring to their own corners. They glow.', 'سه گوشه را دورِ یک حلقه به جای خودشان بفرست. درخشان‌اند.'],
      'edge-places': ['Last step: send three edges round a ring. They glow.', 'گامِ آخر: سه لبه را دورِ یک حلقه بفرست. درخشان‌اند.'],
      centres: ['A center picture is turned. Do these moves to turn it upright.', 'تصویرِ یک مرکز چرخیده. این حرکت‌ها را بزن تا صاف شود.'],
      block: ['Add the %p piece to the left block.', 'قطعه‌ی %p را به بلوکِ چپ اضافه کن.'],
    },
    les: {
      moves: ['Turn any face: drag one side of the cube, or press a letter key (u d f b r l). %n of %m turns done.', 'هر وجهی را بچرخان: یک طرفِ مکعب را بکش یا یک کلیدِ حرفی بزن (u d f b r l). %n از %m چرخش.'],
      movesTouch: ['Turn any face: swipe one side of the cube. %n of %m turns done.', 'هر وجهی را بچرخان: یک طرفِ مکعب را بکش. %n از %m چرخش.'],
      did: ['Now do %m. The white dot shows which way.', 'حالا %m را بزن. نقطه‌ی سفید جهتش را نشان می‌دهد.'],
      glow: ['Press “Show me” in the lesson. The pieces that change will glow.', 'در درس «نشانم بده» را بزن. قطعه‌هایی که عوض می‌شوند می‌درخشند.'],
      order: ['Press Run. %n of 6 done. Watch it wander off, then come home.', '«اجرا» را بزن. %n از ۶. ببین چطور دور می‌شود و برمی‌گردد.'],
      read: ['Step through the picture to the end, then press Next.', 'تصویر را تا آخر قدم‌به‌قدم ببین، بعد «بعدی» را بزن.'],
      pickPanda: ['Open Styles and pick Panda garden: its centers have pictures.', '«ظاهرها» را باز کن و «باغِ پانداها» را انتخاب کن: مرکزهایش تصویر دارند.'],
      turnTop: ['Now turn the top once (U) and look at its center picture.', 'حالا بالا را یک بار بچرخان (U) و تصویرِ مرکزش را ببین.'],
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
      'Letter keys turn faces: u d f b r l. Hold Shift for counterclockwise, press 2 after a letter for a half turn. Arrow keys turn the whole cube. Space turns hints on or off.',
      'کلیدهای حرفی وجه‌ها را می‌چرخانند: u d f b r l. برای خلافِ ساعت Shift را نگه‌دار، برای نیم‌دور بعد از حرف ۲ را بزن. کلیدهای جهت‌دار کلِ مکعب را می‌چرخانند. فاصله راهنما را روشن یا خاموش می‌کند.',
    ],
    privacy: {
      link: ['Privacy', 'حریم خصوصی'],
      title: ['Your privacy', 'حریم خصوصیِ تو'],
      sections: [
        [['What Cube Quest saves', 'چه چیزی ذخیره می‌شود؟'],
          ['Your progress (the lessons you finished and where you are) and your settings (language, cube style, hints, speed). They stay in this browser, on this device. They are never sent to us or to anyone else.',
            'پیشرفتت (درس‌هایی که تمام کرده‌ای و این‌که الان کجای مسیری) و تنظیماتت (زبان، ظاهرِ مکعب، راهنما و سرعت). این‌ها فقط در همین مرورگر و روی همین دستگاه می‌مانند و هیچ‌وقت برای ما یا کسِ دیگری فرستاده نمی‌شوند.']],
        [['What we never collect', 'چیزهایی که هیچ‌وقت نمی‌گیریم'],
          ['Your name, age, email, photos, voice or location. There are no accounts, no ads, no cookies and no tracking.',
            'اسم، سن، ایمیل، عکس، صدا یا موقعیتِ مکانی‌ات را نمی‌پرسیم و جمع نمی‌کنیم. حسابِ کاربری، تبلیغ، کوکی و ردیابی هم در کار نیست.']],
        [['Anonymous counts', 'شمارشِ بی‌نام'],
          ['To see whether the lessons help, Cube Quest adds 1 to a daily total when the app opens, when the 3D cube can’t load, when a lesson starts or ends, and when a hint can’t find a plan. It sends only what happened and the lesson number: no cookies, no IDs and nothing about you or your device. The counter runs on Cloudflare, which, like most web services, may see internet (IP) addresses for security. Cube Quest does not keep them.',
            'برای این‌که ببینیم درس‌ها کمک می‌کنند یا نه، کوب‌کوئست هر بار که برنامه باز می‌شود، مکعبِ سه‌بعدی بار نمی‌شود، درسی شروع یا تمام می‌شود یا راهنما نقشه‌ای پیدا نمی‌کند، یکی به جمعِ همان روز اضافه می‌کند. فقط این‌که چه اتفاقی افتاد و شماره‌ی درس فرستاده می‌شود؛ نه کوکی، نه شناسه و نه هیچ چیزی درباره‌ی تو یا دستگاهت. این شمارنده روی Cloudflare اجرا می‌شود که مثلِ بیشترِ سرویس‌های وب ممکن است برای امنیت نشانیِ اینترنتی (IP) را ببیند. کوب‌کوئست آن را نگه نمی‌دارد.']],
        [['Delete your progress', 'پاک کردنِ پیشرفت'],
          ['Tap “Delete my progress” at the bottom of this note to erase your Cube Quest progress from this device.',
            'دکمه‌ی «پاک کردنِ پیشرفتِ من» را پایینِ همین صفحه بزن تا پیشرفتت در کوب‌کوئست از روی این دستگاه پاک شود.']],
        [['Where Cube Quest runs', 'کوب‌کوئست کجا اجرا می‌شود؟'],
          ['Cube Quest is a free website hosted on GitHub Pages. Like most web hosts, GitHub records basic technical details for security, such as internet (IP) addresses. Cube Quest itself does not collect or see them.',
            'کوب‌کوئست وب‌سایتی رایگان است که روی GitHub Pages میزبانی می‌شود. GitHub هم مثلِ بیشترِ میزبان‌های وب، برای امنیت اطلاعاتِ فنیِ ساده‌ای مثلِ نشانیِ اینترنتی (IP) را ثبت می‌کند. خودِ کوب‌کوئست این‌ها را جمع نمی‌کند و نمی‌بیند.']],
      ],
      askH: ['Questions? (for grown-ups)', 'سؤالی دارید؟ (برای بزرگ‌ترها)'],
      askA: ['Ask us on GitHub:', 'در GitHub از ما بپرسید:'],
      askB: ['Posts there are public, so please don’t include personal details.', 'نوشته‌های آن‌جا را همه می‌بینند؛ پس لطفاً اطلاعاتِ شخصی ننویسید.'],
      changes: ['If anything here changes, we will update this note first.', 'اگر چیزی از این‌ها عوض شود، اول همین متن را به‌روز می‌کنیم.'],
      updated: ['Updated December 2026', 'به‌روزرسانی: دسامبر ۲۰۲۶'],
      del: ['Delete my progress', 'پاک کردنِ پیشرفتِ من'],
      delAsk: ['Delete your Cube Quest progress on this device? You will start again from lesson 1. This cannot be undone.', 'پیشرفتت در کوب‌کوئست از روی این دستگاه پاک شود؟ دوباره از درسِ ۱ شروع می‌کنی و دیگر برنمی‌گردد.'],
      delYes: ['Yes, delete it', 'بله، پاک کن'],
      delNo: ['Keep it', 'نه، نگهش دار'],
    },
    noGl: ['This browser can’t show the 3D cube. Try a newer browser, like Chrome, Safari or Firefox.', 'این مرورگر نمی‌تواند مکعبِ سه‌بعدی را نشان بدهد. یک مرورگرِ تازه‌تر، مثلِ Chrome یا Safari یا Firefox، را امتحان کن.'],
    noLoad: ['The 3D cube didn’t load. Check that you’re online, then tap Try again.', 'مکعبِ سه‌بعدی بار نشد. اینترنت را بررسی کن و بعد «دوباره امتحان کن» را بزن.'],
    tryAgain: ['Try again', 'دوباره امتحان کن'],
    welcomeBack: ['Welcome back!', 'خوش برگشتی!'],
    cubeBack: ['Your cube is just as you left it.', 'مکعبت همان‌طوری است که گذاشته بودی.'],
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

  // A stored value of the wrong type (an older or newer version, an extension, a hand edit) falls back to its default.
  const ids = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  const num = (v, d, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
  const savedLesson = () => {
    const L = CQ.COURSE.LESSONS, at = L.findIndex((x) => x.id === store.get('lessonId', null));
    return at >= 0 ? at : Math.floor(num(store.get('lesson', 0), 0, 0, L.length - 1));
  };
  const S = {
    lang: store.get('lang', 'en') === 'fa' ? 'fa' : 'en',
    style: (CQ.STYLES || []).some((x) => x.id === store.get('style', 'classic')) ? store.get('style', 'classic') : 'classic',
    done: new Set(ids(store.get('done', []))),
    seen: new Set(ids(store.get('seen', []))),
    lesson: savedLesson(),
    history: [],
    stepStart: 0,
    runs: 0,
    moves: 0,
    coach: store.get('coach', true) !== false,
    speed: num(store.get('speed', 1), 1, 0.25, 4),
    invert: store.get('invert', false) === true,
  };
  // Usage counts: OFF while COUNT_URL is empty (no request is ever made). When on, it sends only an event name and a
  // lesson number so a counter can add 1 to a daily total: no cookies, no IDs, no referrer, nothing about the device.
  const COUNT_URL = 'https://cube-quest-count.sina2jp.workers.dev/';
  function count(e, i) {
    if (!COUNT_URL) return;
    try { fetch(COUNT_URL, { method: 'POST', body: 'e=' + e + (i != null ? '&l=' + (i + 1) : ''), mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, cache: 'no-store' }).catch(() => {}); } catch (err) {}
  }
  let lostCounted = false;
  // Touch screen or mouse? On touch: "tap" and "swipe", and no keyboard hints until a real key is pressed. With a
  // mouse: "click" and "drag" (English only: the Farsi verbs fit both).
  const TOUCH = root.matchMedia ? matchMedia('(hover: none) and (pointer: coarse)') : null;
  const touchFirst = () => !!(TOUCH && TOUCH.matches);
  let keyboardSeen = false;
  const keysOn = () => keyboardSeen || !touchFirst();
  const MOUSE_WORDS = [[/\bTap\b/g, 'Click'], [/\btap\b/g, 'click'], [/\bTaps\b/g, 'Clicks'], [/\btaps\b/g, 'clicks'],
    [/\bSwipe\b/g, 'Drag'], [/\bswipe\b/g, 'drag'], [/\bswipes\b/g, 'drags']];
  const forDevice = (x) => (typeof x !== 'string' || S.lang === 'fa' || touchFirst() ? x : MOUSE_WORDS.reduce((y, [re, w]) => y.replace(re, w), x));
  const fnum = (n) => (S.lang === 'fa' ? Number(n).toLocaleString('fa-IR') : String(n));   // Persian digits in Farsi
  const t = (k) => forDevice(Array.isArray(k) ? k[S.lang === 'fa' ? 1 : 0] : k[S.lang] ?? k.en);
  const LESSONS = CQ.COURSE.LESSONS;
  const lesson = () => LESSONS[Math.min(S.lesson, LESSONS.length - 1)];

  let view = null;

  function start() {
    count(S.done.size || S.seen.size ? 'visit_back' : 'visit_new');
    document.documentElement.lang = S.lang === 'fa' ? 'fa' : 'en';
    document.documentElement.dir = S.lang === 'fa' ? 'rtl' : 'ltr';
    // three.js may not have arrived (offline, blocked), or the browser may not draw 3D: then say so kindly (noView)
    const loaded = typeof THREE !== 'undefined' && !!CQ.View;
    view = loaded ? CQ.View.create($('#cv'), {
      state: CQ.solved(),
      onMove: (m, o) => moved(m, o),
      onTap: (i) => guideTap(i),
      onIdle: () => { checkGoal(); milestone(); savePractice(); renderPanel(); coachUpdate(); },
    }) : null;
    $('#panel').hidden = false;
    if (!view) { noView(loaded ? 'gl' : 'load'); return; }
    view.applyStyle(S.style);
    view.setSpeed(S.speed);
    view.setInvert(S.invert);
    if (root.ResizeObserver) new ResizeObserver(() => { if (view && !view.isBusy() && view.handMove) coachUpdate(); }).observe($('#stage'));
    bindButtons();
    bindKeys();
    loadLesson(S.done.has(lesson().id) ? nextUpIndex() : S.lesson, true);
    if (G.intro !== lesson().id) { renderPanel(); coachUpdate(); }
    if (S.done.size || S.seen.size) welcome();
    privacyDeepLink();
  }
  /** …/cube-quest/#privacy opens the privacy note (on load and when the hash changes). */
  function privacyDeepLink() {
    const go = () => { if (location.hash === '#privacy') openSheet('privacy'); };
    go();
    window.addEventListener('hashchange', go);
  }

  /** No 3D cube: the stage says why, in both languages (the kid's own first), with "Try again" when the cube did not
      load. Only the controls that still work stay on screen: the language switch (and the privacy note). */
  function noView(why) {
    count('no_3d');
    const msg = why === 'load' ? UI.noLoad : UI.noGl;
    const draw = () => {
      applyLabels();
      const k = S.lang === 'fa' ? 1 : 0;
      const box = el('div', 'nocube');
      for (const i of [k, 1 - k]) { const p = el('p', null, msg[i]); p.lang = i ? 'fa' : 'en'; p.dir = i ? 'rtl' : 'ltr'; box.append(p); }
      if (why === 'load') { const b = el('button', 'btn pri', t(UI.tryAgain)); b.onclick = () => location.reload(); box.append(b); }
      say('').append(box);
      const p = $('#panel');
      p.textContent = '';
      p.append(el('p', null, t(msg)));
      p.append(privacyFoot());
    };
    $('#stage').classList.add('nocube');
    for (const s of ['#tools', '#mapBtn', '#stylesBtn', '#keysBtn']) $(s).hidden = true;
    $('#tools').style.display = 'none';            // #tools is display:flex in the CSS, which beats [hidden]
    $('#lang').onclick = () => { S.lang = S.lang === 'fa' ? 'en' : 'fa'; store.set('lang', S.lang); draw(); };
    $('#sheetClose').onclick = () => closeSheet();
    draw();
    privacyDeepLink();
  }

  // ---- lesson flow --------------------------------------------------------
  /** Every finished turn: who made it? The kid (a drag, a key, Undo, Run, Show me), a helper ("Do it for me", Simin)
      or the app itself (Scramble). Lessons count only the kid's own work. */
  function moved(m, o) {
    // the "2" key's quarter turn and the same quarter just before it are one half turn: one Undo takes it all back, and
    // a wrong half turn gets the one-step Oops card like any other wrong turn
    if (o && o.half && S.history[S.history.length - 1] === m) S.history[S.history.length - 1] = m[0] + '2';
    else S.history.push(m);
    S.moves++;
    const who = (o && o.who) || (o && (o.auto || o.slow) ? 'help' : 'kid');
    S.lastWho = who;
    const turn = !/^[xyz]/.test(m);
    // kidTurns counts face turns only: a slipped swipe on a middle slice (M E S) or a turn of the whole cube moves the
    // centers, and turns made before that is undone do not count either
    if (who === 'kid') { S.kidMoves++; S.kidHistory.push(m); if (/^[UDFBRL]/.test(m) && centersHome()) S.kidTurns++; }
    else if (who === 'help' && turn) { S.helpTurns++; if (G.active) G.helped = true; }
    // the last move of a Run: if that reached the goal, Runs tapped after it are dropped (they would undo it)
    if (o && o.runLeft && --o.runLeft === 0 && S.solo && !G.active && runTask(lesson()) && (goalMet() || (coach.target && CQ.inPlace(CQ.normalize(view.state).state, coach.target)))) view.cancelAuto();
    if (S.solo && !G.active) G.redraw = null;      // a cheer or "now you try" card gives way to the next move
  }
  function resetCounts() {
    S.history = []; S.runs = 0; S.moves = 0;
    S.kidMoves = 0; S.kidTurns = 0; S.helpTurns = 0; S.kidHistory = [];
  }
  function loadLesson(i, quiet) {
    S.lesson = Math.max(0, Math.min(Math.floor(i) || 0, LESSONS.length - 1));
    store.set('lesson', S.lesson);
    store.set('lessonId', LESSONS[S.lesson].id);
    const l = lesson();
    const state = CQ.solved();
    if (l.setup) CQ.apply(state, l.setup);
    if (l.scramble) CQ.apply(state, CQ.scramble(20));
    view.reset(state);
    view.setMarks([], []);
    view.setArrow(null);
    // a lesson starts from the standard view: one accidental spin must not leave a kid looking at the bottom of the
    // cube for the rest of the day (turning the view during a lesson is left alone)
    view.resetCamera();
    say('');
    figCache = null;
    resetCounts();
    S.stepStart = 0;
    G.active = false;
    G.intro = null;
    G.redraw = null;
    coach.plan = l.coachPlan ? ownPlan(l) : null;
    coach.at = null; coach.reqId++; coach.wantKey = null; coach.target = null;   // an answer on its way was for the last lesson
    if (!quiet) showCube();
    // first the walk-through ("Do it with me"); the kid's own try comes after it
    S.solo = !(guideable(l) && !S.seen.has(l.id));
    if (!S.solo) { G.intro = l.id; renderPanel(); showIntro(l); return; }
    // an unfinished practice comes back as the kid left it (Day 2); otherwise a fresh start (a new scramble)
    const back = !l.coachPlan && SOLVING.has(l.goal.kind) && !S.done.has(l.id) ? savedPractice(l) : null;
    S.restored = !!back;
    if (back) { view.reset(back); if (!quiet) note(t(UI.cubeBack)); }
    startPractice(l);
    if (!quiet) { renderPanel(); coachUpdate(); }
  }

  /** A practice starts: nothing finished yet, and the goal pieces that are not home yet are counted for the stars. */
  function startPractice(l) {
    S.finished = false;
    const n = CQ.normalize(view.state).state;
    S.homeTodo = l.goal.kind === 'pieces' ? (l.goal.pieces || []).filter((p) => !CQ.inPlace(n, p)) : [];
    S.homeBest = 0;
  }
  /** A long practice gets a small milestone each time one more goal piece is home: "⭐ 2 of 4 home!" (no confetti).
      The last one ("⭐ 4 of 4") comes with the finish card: lastStar, from checkGoal. */
  function milestone() {
    const todo = S.homeTodo || [];
    if (!S.solo || G.active || S.finished || todo.length < 2) return;
    const n = CQ.normalize(view.state).state;
    const k = todo.filter((p) => CQ.inPlace(n, p)).length;
    if (k > S.homeBest && k < todo.length) note(t(UI.homeStar).replace('%n', fnum(k)).replace('%t', fnum(todo.length)));
    S.homeBest = Math.max(S.homeBest, k);
  }
  /** "Try it myself" after a finish: the same kind of task on a new cube, never the one just finished (or yesterday's).
      A scramble lesson scrambles again; a whole cross, first layer, two layers or top-layer case is turned to another
      side of the cube; a one-piece lesson keeps its short case. */
  function freshTry(l) {
    forgetPractice(l.id);
    loadLesson(S.lesson);
    const many = l.goal.kind !== 'pieces' || (l.goal.pieces || []).length >= 4;
    if (!l.setup || l.scramble || l.coachPlan || !many) return;
    const y = ['y', 'y2', "y'"][Math.floor(Math.random() * 3)];
    const s = CQ.solved();
    CQ.apply(s, `${y} ${l.setup} ${CQ.invert(y).join(' ')}`);
    view.reset(s);
    resetCounts();
    coach.at = null; coach.reqId++; coach.wantKey = null;
    startPractice(l);
    renderPanel(); coachUpdate();
  }

  /** On a phone the page scrolls: after a lesson change (Next at the bottom of the panel), bring the cube back. */
  function showCube() {
    const r = $('#stage').getBoundingClientRect();
    if (r.top >= 0 && r.top < innerHeight * 0.5) return;
    const smooth = !(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    try { root.scrollTo({ top: Math.max(0, scrollY + r.top - 8), behavior: smooth ? 'smooth' : 'auto' }); } catch (e) { root.scrollTo(0, 0); }
  }

  // ---- Day 2: a practice cube is kept per lesson until the lesson is done ----------------------------------
  const PKEY = (id) => 'practice.' + id;
  const isRot = (m) => Array.isArray(m) && m.length === 9 && m.every((v) => v === 0 || v === 1 || v === -1);
  function savePractice() {
    const l = lesson();
    if (!view || !S.solo || G.active || l.coachPlan || S.done.has(l.id) || !SOLVING.has(l.goal.kind)) return;
    if (goalMet()) { forgetPractice(l.id); return; }
    store.set(PKEY(l.id), { c: view.state.cubies.map((c) => c.p.concat(c.o)), f: (view.state.frame || CQ.ID).slice() });
  }
  function forgetPractice(id) { try { localStorage.removeItem('cubequest.' + PKEY(id)); } catch (e) { /* storage blocked: nothing kept */ } }
  /** The saved practice cube for a lesson, or null. A save that does not describe a real cube is forgotten. */
  function savedPractice(l) {
    const v = store.get(PKEY(l.id), null);
    if (v == null) return null;
    try {
      const st = CQ.solved(), at = new Set();
      if (!v || !Array.isArray(v.c) || v.c.length !== st.cubies.length || !isRot(v.f)) throw new Error('shape');
      st.cubies.forEach((c, i) => {
        const x = v.c[i];
        if (!Array.isArray(x) || x.length !== 12) throw new Error('cubie');
        const pos = x.slice(0, 3), o = x.slice(3);
        if (!pos.every((q) => q === 0 || q === 1 || q === -1) || !isRot(o)) throw new Error('values');
        if (pos.filter((q) => q).length !== c.home.filter((q) => q).length) throw new Error('kind');
        at.add(pos.join());
        c.p = pos; c.o = o;
      });
      if (at.size !== st.cubies.length) throw new Error('two cubies in one place');
      st.frame = v.f.slice();
      CQ.facelets(CQ.normalize(st).state);
      return st;
    } catch (e) { forgetPractice(l.id); return null; }
  }
  /** A short line on the stage that fades after a few seconds. */
  function note(text) {
    say(text);
    setTimeout(() => { if ($('#msg').textContent === text) say(''); }, 6000);
  }
  /** A returning kid is greeted once per visit (not on every reload). */
  function welcome() {
    try { if (sessionStorage.getItem('cubequest.welcomed')) return; sessionStorage.setItem('cubequest.welcomed', '1'); } catch (e) { /* fine */ }
    note(t(UI.welcomeBack) + (S.restored ? ' ' + t(UI.cubeBack) : ''));
  }

  /** The six centers are where they started. Face turns only spin them in place; a middle slice or a turn of the whole
      cube moves them, and then "the centers never moved" would not be true. */
  const centersHome = () => view.state.cubies.every((c) => c.home.filter((v) => v).length !== 1 || c.p.every((v, i) => v === c.home[i]));
  /** A task about the kid's own face turns: "Turn any face 4 times", "Do R, then R′", "turn U once". */
  const turnTask = (l) => l.goal.kind === 'moves' || l.goal.kind === 'did' || l.id === 'pictures';
  /** The lesson's goal, on the cube now (or, for a cube goal, on another state: would Run get there?). */
  function goalMet(state) {
    const l = lesson(), g = l.goal, s = CQ.normalize(state || view.state).state;
    switch (g.kind) {
      case 'moves': return S.kidTurns >= (g.n || 3) && centersHome();
      case 'did': return (g.moves || []).every((m) => S.kidHistory.includes(m)) && centersHome();
      case 'glow': return S.runs >= 1;
      case 'order': return S.runs >= (g.times || 6) && CQ.isSolved(s);
      case 'pieces': return (g.pieces || []).every((p) => CQ.inPlace(s, p));
      case 'crossUp': return CQ.crossUp ? CQ.crossUp(s) : false;
      case 'faceUp': return CQ.faceUp ? CQ.faceUp(s) : false;
      case 'cornersPlaced': return CQ.cornersPlaced ? CQ.cornersPlaced(s) : false;
      case 'solved': return fullySolved(s);
      case 'read':
        if (l.id === 'pictures') return !!(CQ.STYLES.find((x) => x.id === S.style) || {}).orient && S.kidTurns >= 1 && centersHome();
        return S.seen.has(l.id);
      default: return false;
    }
  }
  const hasFig = (l) => !!(CQ.FIGS && CQ.FIGS[l.id]);
  /** A lesson is done when the kid did its last task on their own: in the "try it yourself" part, not during the
      walk-through, and for cube goals mostly with their own turns (not "Do it for me" or "Do the whole step"). */
  function checkGoal() {
    const l = lesson();
    if (!S.solo || G.active || !goalMet()) return;
    if (hasFig(l) && !S.seen.has(l.id)) return;
    if (!SOLVING.has(l.goal.kind)) { if (!S.done.has(l.id)) finish(l); return; }
    if (S.finished) return;                      // this practice already ended; turning on does not finish it again
    S.finished = true;
    if (S.helpTurns > 0) {
      // a helper ("Do it for me", "Do the whole step") made moves: the lesson counts, without confetti or "Nice work"
      finish(l, true);
      const last = S.lesson >= LESSONS.length - 1;
      G.redraw = () => card({ finish: true, big: t(UI.helpDone),
        buttons: (last ? [] : [[t(UI.nextLesson), () => loadLesson(S.lesson + 1), true]]).concat([[t(UI.tryMyself), () => freshTry(l), last]]) });
      lastStar();
      return;
    }
    if (S.done.has(l.id)) cheer(l);              // done before (maybe with help): the kid's own finish still gets its cheer
    else finish(l);
    lastStar();
  }
  /** The last milestone of a practice that has them, "⭐ 3 of 3 home!", shows with its finish card, on the same line as
      the others (milestone() leaves it out: the finish card replaces the coach card at that very moment). */
  function lastStar() {
    const n = (S.homeTodo || []).length;
    if (n >= 2) note(t(UI.homeStar).replace('%n', fnum(n)).replace('%t', fnum(n)));
  }
  function finish(l, quiet) {
    if (S.done.has(l.id)) return;
    S.done.add(l.id);
    store.set('done', [...S.done]);
    count('lesson_done', S.lesson);
    forgetPractice(l.id);
    if (!quiet) cheer(l);
    renderPanel();
  }
  const cheerKind = (l) => {
    const g = l.goal, p = g.pieces || [];
    if (g.kind !== 'pieces') return g.kind;
    if (p.length >= 12) return 'f2l';
    if (p.length >= 8) return 'layer';
    if (p.length === 4 && p.every((x) => x.length === 2 && x.includes('D'))) return 'cross';
    if (p.length >= 5) return 'block';
    return p.length === 2 ? 'pair' : 'piece';
  };
  /** The kid finished a practice (and maybe a chapter) on their own: confetti, a line that says what they built, a
      Next button right on the card, and the camera swings round to show it when it was out of sight. Product's
      lines (CQ.PATH.cheers) win over these. */
  function cheer(l) {
    const C = (CQ.PATH && CQ.PATH.cheers) || {};
    const ch = chapterOf(l);
    const chDone = !!ch && ch.lessons.every((x) => S.done.has(x.id));
    const line = C.practice && C.practice[l.id] ? t(C.practice[l.id]) : t(UI.cheer[cheerKind(l)] || UI.cheer.any);
    const chLine = !chDone ? '' : C.chapter && C.chapter[ch.id] ? t(C.chapter[ch.id]) : t(UI.chapterCheer).replace('%c', t(ch.title));
    const last = S.lesson >= LESSONS.length - 1;
    G.redraw = () => card({ finish: true, tone: 'win', kicker: chLine || null, big: '🎉 ' + line,
      buttons: last ? null : [[t(UI.nextLesson), () => loadLesson(S.lesson + 1), true]] });
    celebrate('');
    showOff(l);
  }
  /** After the kid builds something out of sight (the white cross is underneath), the camera swings round to show
      it, holds, and swings back; a whole solved cube gets one spin. Skipped with reduced motion; ends if the kid
      moves the camera. */
  function showOff(l) {
    if (!view || (root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const g = l.goal, p = g.pieces || [];
    let to = null;
    if (g.kind === 'solved') to = { th: view.theta + 2 * Math.PI, ph: view.phi, spin: true };
    else if (g.kind === 'pieces' && p.length && p.every((x) => x.includes('L'))) to = { th: view.theta - 1.25, ph: -0.35 };
    else if (g.kind === 'pieces' && p.some((x) => x.includes('D')) && !p.some((x) => x.includes('U'))) to = { th: view.theta, ph: -0.8 };
    if (!to) return;
    const from = { th: view.theta, ph: view.phi }, T = to.spin ? 1600 : 700, HOLD = to.spin ? 0 : 1500, END = to.spin ? T : 2 * T + HOLD;
    const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
    let last = { ...from };
    const t0 = performance.now();
    const step = (now) => {
      if (Math.abs(view.theta - last.th) > 1e-9 || Math.abs(view.phi - last.ph) > 1e-9) return;   // the kid took over
      const e = now - t0;
      const k = e >= END ? (to.spin ? 1 : 0) : e < T ? ease(e / T) : e < T + HOLD ? 1 : 1 - ease((e - T - HOLD) / T);
      view.theta = from.th + (to.th - from.th) * k;
      view.phi = from.ph + (to.ph - from.ph) * k;
      if (e >= END && to.spin) view.theta = from.th;
      last = { th: view.theta, ph: view.phi };
      view.placeCamera();
      if (e < END) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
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
    head.append(el('span', 'prog', t(UI.lessonN).replace('%a', fnum(S.lesson + 1)).replace('%b', fnum(LESSONS.length))));
    p.append(head);
    if (ch) {
      const strip = el('div', 'stones');
      ch.lessons.forEach((x, k) => {
        const i = LESSONS.findIndex((y) => y.id === x.id);
        if (k) strip.append(el('i', 'link' + (S.done.has(ch.lessons[k - 1].id) ? ' done' : '')));
        const b = el('button', 'stone' + (S.done.has(x.id) ? ' done' : '') + (i === S.lesson ? ' cur' : ''), S.done.has(x.id) ? '✓' : fnum(k + 1));
        b.title = t(x.title);
        b.setAttribute('aria-label', t(x.title));
        const ahead = i > nextUpIndex() && !S.done.has(x.id);
        if (ahead) b.classList.add('later');
        b.onclick = () => { if (ahead) { askSkip(i); return; } loadLesson(i); };
        strip.append(b);
      });
      if (PATH.chapters[ch.id]) strip.append(el('span', 'stonegoal', (S.lang === 'fa' ? '← ' : '→ ') + t(PATH.chapters[ch.id])));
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
    if (G.intro !== l.id) p.append(learn);           // the intro card under the cube already says it (design D6)

    // the picture leads only where there is nothing to do by hand; elsewhere it waits under "watch instead"
    const doing = guideable(l);
    if (!doing) p.append(whySection(l));

    // 2. try it, with a checklist that ticks itself
    const goalOk = S.done.has(l.id);
    const lessonDone = S.done.has(l.id);
    const task = el('div', 'task');
    task.append(el('b', null, t(UI.tryIt)));
    const list = el('ul', 'checks');
    const seenOk = S.seen.has(l.id);
    const li1 = el('li', seenOk ? 'ok' : '');
    li1.append(el('span', 'tick', seenOk ? '✓' : '1'), el('span', null, doing ? t(UI.gTitle) : t(UI.seeTask)));
    if (doing && G.active && G.id === l.id) li1.append(el('small', 'state', t(UI.stepOf).replace('%a', fnum(G.taps.length > G.tapK ? G.tapK + 1 : Math.min(G.taps.length + G.k + 1, G.taps.length + G.moves.length))).replace('%b', fnum(G.taps.length + G.moves.length))));
    else if (doing && seenOk) { const gb = el('button', 'btn small', t(UI.gAgain)); gb.onclick = () => startGuide(l); li1.append(gb); }
    const li2 = el('li', goalOk ? 'ok' : '');
    li2.append(el('span', 'tick', goalOk ? '✓' : '2'), el('span', null, P.task ? t(P.task) : t(l.doThis)));
    list.append(li1, li2);
    task.append(list);
    if (l.alg) {
      const row = el('div', 'algrow');
      row.append(el('code', 'alg', l.alg.replace(/'/g, '′')));   // display only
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
    p.append(privacyFoot());
    p.scrollTop = keepScroll;
  }
  /** A small "Privacy" link at the foot of the lesson panel (compliance K3). */
  function privacyFoot() {
    const foot = el('div', 'pfoot');
    const pv = el('button', 'linkbtn', t(UI.privacy.link));
    pv.onclick = () => openSheet('privacy');
    foot.append(pv);
    return foot;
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
    view.run(alg, { auto: true, who: 'kid', runLeft: CQ.parse(alg).length });   // the kid pressed Run: their own work
    // a tap while the cube is still turning is queued; "N of 6 done" counts it at once instead of after every queued
    // run has finished ("Only one? I pressed two.")
    const c = lesson().goal.kind === 'order' && S.solo && !G.active ? $('#coach .ctext') : null;
    if (c) c.textContent = t(UI.les.order).replace('%n', fnum(Math.min(S.runs, 6)));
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
    view.run(alg, { auto: true, who: 'kid' }).then(() => {
      view.setGlow(moved);
      const n = moved.filter((i) => view.state.cubies[i].home.filter((v) => v !== 0).length > 1).length;
      say(t(UI.glowMsg).replace('%n', fnum(n)));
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
    G.redraw = null;
    G.helped = !!auto;                                // Simin plays it: not the kid's own work
    clearTimeout(G.msgTimer);
    S.solo = false;
    Object.assign(G, { rotating: false, halfway: false, active: true, id: l.id, f, moves, frames, keys, exp, half, k: 0, taps: (f.guide && f.guide.taps) || [], tapK: 0, tapped: new Set(), msg: null, wrong: null, asked: new Set(), answer: null });
    resetCounts();
    view.reset(CQ.clone(start));
    view.setMarks([], []); view.setArrow(null);
    say('');
    renderPanel();
    if (figCache && figCache.fig && figCache.fig._go) figCache.fig._go(0);
    guideUpdate();
  }
  const capNow = () => {
    if (G.f.guide && G.f.guide.caps) return G.k > 0 ? t(G.f.guide.caps[G.moves[G.k - 1]] || {}) : '';
    // a caption belongs to the step it was written for: shown there once, not repeated on the steps after it
    const hit = (G.f.caps || []).find(([at]) => at === G.k && at > 0);
    const cap = hit ? hit[1] : null;
    if (!cap) return '';
    const moved = view.state.cubies.filter((c) => c.home.filter((v) => v).length > 1 && !(c.p.join() === c.home.join() && c.o.join() === CQ.ID.join())).length;
    return t(cap).replace('%n', fnum(moved));
  };
  const prog = () => ({ k: G.k, n: Math.max(1, G.moves.length) });
  /** Before a lesson starts: the cube is set up, one line says what you will learn, one button starts it. */
  function showIntro(l) {
    G.intro = l.id;
    const f = CQ.FIGS[l.id];
    const st = CQ.solved();
    if (f.setup && !(f.guide && f.guide.moves)) CQ.apply(st, f.setup);
    view.reset(st);
    const mv = CQ.parse((f.guide && f.guide.moves) || f.seq || (f.groups || []).map((g) => g.moves).join(' ')).find((m) => /^[UDFBRL]/.test(m));
    G.redraw = () => {
      const P = PATH.lessons[l.id] || {};
      card({ move: mv, kicker: t(UI.learn), big: P.learn ? t(P.learn) : t(l.title), sub: (S.done.size === 0 && S.lesson === 0 ? t(UI.firstSub) : '') + t(UI.startSub), buttons: [[t(UI.startBtn), () => { count('lesson_start', S.lesson); startGuide(l); }, true], [t(UI.letSimin), () => { count('lesson_start', S.lesson); startGuide(l, true); }]] });
      pulse('#coach .btn.pri');
    };
    G.redraw();
  }
  /** End of "Do it with me". Praise and confetti only when the kid made the moves; after "Do it for me" or Simin a
      neutral line. Either way the lesson is not done yet: the kid's own try comes next. */
  function guideFinish() {
    G.active = false;
    G.intro = null;
    const helped = !!G.helped;
    markSeen(G.id);
    const l = lesson();
    if (!helped && l.goal.kind === 'read' && goalMet()) finish(l, true);   // a picture lesson: the walk-through was the task
    G.redraw = () => {
      const P = (PATH.lessons[l.id] || {});
      const task = P.task ? t(P.task) : t(l.doThis);
      card({ tone: helped ? '' : 'win', big: helped ? t(UI.yourTurn) : '✓ ' + t(UI.niceWork), sub: helped ? task : t(UI.nowYou).replace('%t', task),
        buttons: [[t(UI.tryAlone), () => { S.seen.add(l.id); loadLesson(S.lesson); }, true]] });
      pulse('#coach .btn.pri');
    };
    G.redraw();
    if (!helped) celebrate();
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
        // one timer at a time, and only if the kid has not moved on (quick taps used to skip a question's answer)
        clearTimeout(G.msgTimer);
        const k0 = G.tapK, a0 = G.asked.size;
        G.msgTimer = setTimeout(() => { if (G.active && G.tapK === k0 && G.asked.size === a0) { G.msg = null; guideUpdate(); } }, 1100);
        return;
      }
      G.msg = { ok: true, text: t(UI.gTapOk).replace('%n', fnum(G.tapped.size)).replace('%t', fnum(tap.need || 1)) };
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
        card({ simin: true, progress: { k: G.tapK, n: G.taps.length + G.moves.length }, kicker: t(UI.tapTitle), done: G.msg && G.msg.ok ? G.msg.text : null,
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
    // a guess placed after the last move (at = the number of moves) is asked before the end: only here, with the cube
    // at rest after that move's turn (lesson 7: "Back to solved" over a solved cube, not halfway round). It used to be
    // skipped, so such a guess had to sit before an earlier move.
    if (G.k >= G.moves.length && !(G.f.asks || []).some((a) => a.at === G.k && !G.asked.has(a))) { guideFinish(); return; }
    const off = G.taps.length;
    const P = { k: off + G.k, n: off + G.moves.length };
    // 3. whole-cube turns are done for you
    const mv = G.moves[G.k];
    if (mv && /^[xyz]/.test(mv)) {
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
      card({ simin: true, progress: P, enter: G.paused ? go : null, kicker: t(UI.letSimin).replace('🐱 ', ''), done: capNow() || null, big: t(UI.siminSays) + w.big, sub: t(UI.siminSub), move: want, gold: track, buttons: autoButtons(go) });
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
      buttons: [[t(UI.doForMe), doMove], [t(UI.letSimin), () => { G.auto = true; G.helped = true; G.paused = false; guideUpdate(); }]]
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
  const coach = { plan: null, reqId: 0, wantKey: null, failed: false, at: null };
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
    const tw = orient(), first = coach.target;
    if (worker) {
      worker.postMessage({ id, state: plain, twist: tw, first: coach.target });
      // if the page is not allowed to run a worker, it may never answer: work it out here instead
      setTimeout(() => { if (coach.reqId === id && coach.wantKey === key) { worker = null; onPlan({ data: { id, plan: CQ.plan(plain, { twist: tw, first }) } }); } }, 6000);
    } else setTimeout(() => onPlan({ data: { id, plan: CQ.plan(plain, { twist: tw, first }) } }), 30);
  }
  function onPlan(e) {
    const { id, plan } = e.data;
    if (id !== coach.reqId) return;
    coach.wantKey = null;
    if (plan) { coach.plan = indexPlan(plan); coach.at = null; }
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
  /** A lesson that teaches its own method (Roux) keeps its own plan, made from its set-up cube. */
  function ownPlan(l) {
    const s = CQ.solved();
    if (l.setup) CQ.apply(s, l.setup);
    return indexPlan(CQ.planFrom(CQ.normalize(s).state, l.coachPlan, { twist: orient() }));
  }
  /** Off a lesson's own plan: one clear way back (Undo; the dot shows the turn that undoes the last move), or Reset
      when the cube is far off it. The layer method's plan would talk about a white cross in the middle of a block. */
  function coachBack(max) {
    const u = CQ.wayBack(coach.plan, view.state, orient(), S.history, max);
    if (u <= 0) { coachShow({ text: t(UI.lost) }); return; }
    const back = CQ.invertMove(S.history[S.history.length - 1]);
    card({ tone: 'oops', big: t(UI.oops), sub: t(UI.oopsSub), move: /^[xyz]/.test(back) ? null : back, buttons: [[t(UI.gUndo), undoLast, true]] });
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
  // A new button does not catch a tap meant for the old one (CEO, round 2): a kid tapping Run or "Turn the whole cube"
  // fast must not land the next tap on whatever replaces it, such as the cheer card's "Next lesson". The buttons of a
  // card that replaces a Run or turn card ignore taps and Enter for 700 ms after they show; those of a finish card for
  // 1.5 s (round 3: a kid tapping Run in a rhythm taps again up to 1.5 s after the cube stops, and that tap skipped the
  // whole finale). #coach carries data-wait meanwhile (tests wait for it to go, as a kid reading the new card would).
  const TAP_GUARD_MS = 700, FINISH_GUARD_MS = 1500;
  let lastPri = '', guardUntil = 0, guardTimer = 0;
  function armGuard(pri, finishCard) {
    const was = lastPri;
    lastPri = pri || '';
    if (lastPri === was || !(finishCard || was === t(UI.run) || was.startsWith(t(UI.whole)))) return;
    const ms = finishCard ? FINISH_GUARD_MS : TAP_GUARD_MS;
    guardUntil = performance.now() + ms;
    box().dataset.wait = '1';
    clearTimeout(guardTimer);
    guardTimer = setTimeout(() => { delete box().dataset.wait; }, ms);
  }
  const guarded = (fn) => (fn ? (...a) => (performance.now() < guardUntil ? undefined : fn(...a)) : fn);
  function coachShow(parts) {
    const pri = parts.buttons && parts.buttons.find((x) => x[2]);
    armGuard(pri ? pri[0] : '', false);
    enterFn = parts.buttons && parts.buttons[0] ? guarded(parts.buttons[0][1]) : null;
    // the swipe arrow is worked out before the card is emptied: an empty card lets the stage grow for a moment, and
    // the arrow would be measured on that passing layout (design D1: text arrow and white dot disagreed)
    const w = parts.move ? swipeWords(parts.move) : null;
    const b = box();
    b.textContent = '';
    b.hidden = false;
    b.className = 'card';
    if (parts.goal) b.append(el('div', 'kicker', t(UI.yourGoal) + ': ' + parts.goal));
    if (parts.title) b.append(el('div', 'ctitle', parts.title));
    if (parts.text) b.append(el('p', 'ctext', parts.text));
    if (parts.move) {
      b.append(el('div', 'big', w.big));
      b.append(el('div', 'sub', w.sub));
    }
    if (parts.big) b.append(el('div', 'big', parts.big));
    if (parts.sub) b.append(el('div', 'sub', parts.sub));
    if (parts.rest && parts.rest.length > 1) {
      const chips = el('div', 'cchips');
      parts.rest.slice(0, 14).forEach((m, i) => chips.append(el('span', 'cchip' + (i === 0 ? ' cur' : ''), m.replace("'", '′'))));
      if (parts.rest.length > 14) chips.append(el('span', 'cchip', '…'));
      if (parts.progress) chips.append(el('small', 'cprog', parts.progress));
      b.append(chips);
    }
    if (parts.buttons) {
      const row = el('div', 'cbtns');
      for (const [label, fn, pri] of parts.buttons) { const btn = el('button', 'btn' + (pri ? ' pri lg' : ' small'), label); btn.onclick = guarded(fn); row.append(btn); }
      b.append(row);
    }
    view.setMarks(parts.gold || [], parts.turn || (parts.move ? layerOf(parts.move) : []));
    view.setArrow(parts.arrow || null);           // a whole-cube turn: a curved arrow round the cube (no dot to follow)
    view.setHand(parts.move || null);
  }
  /** The one card under the cube: progress dots, one big instruction, one small line, one or two buttons. */
  let enterFn = null;
  function card(o) {
    const pri = o.buttons && o.buttons.find((x) => x[2]);
    armGuard(pri ? pri[0] : '', !!o.finish);
    enterFn = guarded(o.enter !== undefined ? o.enter : (pri ? pri[1] : null));
    const b = box();
    b.textContent = '';
    b.hidden = false;
    b.className = 'card' + (o.tone ? ' ' + o.tone : '');
    // Simin is playing: her face is on every card she shows (taps, questions, moves, the in-between ticks), no flicker
    if (o.simin || (G.active && G.auto)) { b.classList.add('simin'); b.append(siminSvg()); }
    if (o.progress) {
      const pr = el('div', 'dots');
      for (let i = 0; i < o.progress.n; i++) pr.append(el('i', i < o.progress.k ? 'd' : i === o.progress.k ? 'c' : ''));
      const step = t(UI.stepOf).replace('%a', fnum(Math.min(o.progress.k + 1, o.progress.n))).replace('%b', fnum(o.progress.n));
      pr.append(el('small', null, step));
      b.append(pr);
      // the TRY IT box says the same step (the lesson panel is drawn just before the new step is worked out)
      const st = $('#panel .checks .state');
      if (st) st.textContent = step;
    }
    if (o.kicker) b.append(el('div', 'kicker', o.kicker));
    if (o.done) b.append(el('div', 'donel', '✓ ' + o.done));
    if (o.big) b.append(el('div', 'big', o.big));
    if (o.sub) b.append(el('div', 'sub', o.sub));
    if (o.options) {
      const row = el('div', 'opts');
      o.options.forEach(([label, fn, cls]) => { const x = el('button', 'opt' + (cls ? ' ' + cls : ''), label); x.onclick = guarded(fn); row.append(x); });
      b.append(row);
    }
    if (o.buttons) {
      const row = el('div', 'cbtns');
      for (const [label, fn, pri] of o.buttons) { const x = el('button', 'btn' + (pri ? ' pri lg' : ''), label); x.onclick = guarded(fn); row.append(x); }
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
    return { big, sub: keysOn() ? t(UI.follow).replace('%k', key) : t(UI.followTouch) };
  }
  function pulse(sel) { const n = document.querySelector(sel); if (n) { n.classList.remove('pulse'); void n.offsetWidth; n.classList.add('pulse'); } }

  /** The try-it task asks for the Run button ("Press Run until the corner drops in.", "Press Run 6 times."). */
  const runTask = (l) => !!l.alg && /\bRun\b/.test(((PATH.lessons[l.id] || {}).task || l.doThis).en || '');
  /** From where the cube is now, pressing Run a few times reaches the lesson's cube goal. */
  function runReaches(l) {
    const s = CQ.clone(view.state);
    for (let k = 0; k < 6; k++) if (goalMet(CQ.apply(s, l.alg))) return true;
    return false;
  }
  /** The rest of this hint step is the lesson's algorithm, once or more (product's Run-card spec, round 2): lesson 8's
      corners each get the Run card once the whole cube is turned, not only the last one. */
  const runNext = (l, rest) => { const a = CQ.parse(l.alg); return rest.length >= a.length && rest.length % a.length === 0 && rest.every((m, i) => m === a[i % a.length]); };

  function coachUpdate() {
    if (!view || view.isBusy()) return;
    $('#hint').textContent = t(S.coach ? UI.hint : UI.hintOff);
    $('#hint').classList.toggle('on', S.coach);
    if (G.active) { guideUpdate(); return; }
    if (G.intro === lesson().id) { return; }
    if (G.redraw) { G.redraw(); return; }             // a card that waits for the kid: end of walk-through, a cheer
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
    if (l.coachPlan && !coach.plan) coach.plan = ownPlan(l);
    // where the kid is on the plan: followed by index (a plan may pass one position twice, and a plain look-up
    // would send the kid back round a loop), and a quarter of a planned half turn still counts as on the plan
    const last = S.history[S.history.length - 1];
    const on = CQ.follow(coach.plan, view.state, orient(), coach.at, last);
    const key = on.key, k = on.k;
    if (k !== undefined) coach.at = k;            // off the plan, the last place on it is kept (Undo comes back there)
    if (k === undefined || k >= coach.plan.flat.length) {
      if (l.coachPlan) { coachBack(8); return; }
      // the kid's turn was not the hinted one: say so, with one clear way back, as in "Do it with me". Only another
      // move instead of Undo asks for a new plan.
      if (k === undefined && S.lastWho === 'kid' && coach.plan && CQ.wayBack(coach.plan, view.state, orient(), S.history, 1) === 1) { coachBack(1); return; }
      if (coach.failed && coach.wantKey === null) { if (!lostCounted) { lostCounted = true; count('hint_lost', S.lesson); } coachShow({ text: t(UI.lost) }); return; }
      requestPlan(view.state, key);
      coachShow({ text: t(UI.thinking) });
      return;
    }
    const entry = coach.plan.flat[k];
    const step = coach.plan.steps[entry.step];
    coach.target = step.piece || null;            // a new plan keeps pointing at this piece while it is not home
    // the plan is written for the cube as the kid holds it, whole-cube turns included, so its moves are shown as they
    // are; held another way than the plan there (on.turn), the card first asks for the turn that puts that right
    const rest = on.turn ? [on.turn] : step.moves.slice(entry.j);
    // halfway through a half turn: the same card says "once more the same way", and the move counter stays put
    const now = on.half ? last : rest[0];
    const left = on.half ? [last, ...rest.slice(1)] : rest;
    let gold;
    if (step.stage === 'centres') { const tw = CQ.twists(n.state); gold = CQ.FACES.filter((f, i) => tw[i] !== '0').map((f) => view.state.cubies.indexOf(CQ.piece(view.state, f))); }
    else if (step.piece) gold = [view.state.cubies.indexOf(CQ.piece(view.state, step.piece))];
    else if (CQ.isRot(now)) gold = [];
    else {
      const s0 = view.state, after = CQ.apply(CQ.clone(s0), left);
      gold = after.cubies.map((c, i) => (c.p.join() !== s0.cubies[i].p.join() || c.o.join() !== s0.cubies[i].o.join() ? i : -1)).filter((i) => i >= 0 && s0.cubies[i].home.filter((v) => v).length > 1);
    }
    const goalText = t(UI.goalText[step.stage]).replace('%p', step.piece ? piecePhrase(step.piece) : '');
    // a Run task ("Press Run until the corner drops in"): the card's main button is Run, as the goal says, whenever
    // Run gets there from here. After a swipe by hand that Run would not finish, the next swipe shows, one at a time.
    const run = runTask(l);
    if (run && !on.half && (runReaches(l) || runNext(l, rest))) {
      coachShow({ goal: (PATH.lessons[l.id] && t(PATH.lessons[l.id].task)) || '', title: t(UI.stage[step.stage]), text: goalText, gold, buttons: [[t(UI.run), () => runAlg(l.alg), true]] });
      pulse('#coach .btn.pri');
      return;
    }
    if (CQ.isRot(now)) { coachTurn(l, step, now, on.turn ? 'back' : step.turn, goalText, gold); return; }
    coachShow({
      goal: (PATH.lessons[l.id] && t(PATH.lessons[l.id].task)) || '',
      title: t(UI.stage[step.stage]),
      text: on.half ? t(UI.gHalf) : goalText,
      move: now,
      rest: run ? null : rest,
      progress: t(UI.moveOf).replace('%a', fnum(entry.j + 1)).replace('%b', fnum(step.moves.length)),
      gold,
      buttons: [[t(UI.doForMe), () => { if (!view.isBusy()) view.run([now], { auto: true }); }], [t(UI.doStep), () => { if (!view.isBusy()) view.run(on.half ? [now, ...rest.slice(1)] : rest, { auto: true }); }]],
    });
  }
  /** A whole-cube turn, as the lessons teach it: "turn the whole cube until its spot is at the front-right, then …".
      A curved arrow round the cube shows the way; the big button turns it (so does the arrow key, where one does). */
  const TURN_GLYPH = { y: '←', "y'": '→', y2: '← ←', x: '↑', "x'": '↓', x2: '↑ ↑', z: '↻', "z'": '↺', z2: '↻ ↻' };
  function turnKey(mv) {
    const inv = S.invert, base = { y: inv ? '→' : '←', "y'": inv ? '←' : '→', x: inv ? '↓' : '↑', "x'": inv ? '↑' : '↓' };
    if (base[mv]) return base[mv];
    return base[mv[0]] ? t(UI.keyTwice).replace('%k', base[mv[0]]) : null;   // y2, x2; z has no key
  }
  function coachTurn(l, step, mv, why, goalText, gold) {
    const g = TURN_GLYPH[mv] || '', k = keysOn() ? turnKey(mv) : null;
    coachShow({
      goal: (PATH.lessons[l.id] && t(PATH.lessons[l.id].task)) || '',
      title: t(UI.stage[step.stage]),
      text: goalText,
      big: t(UI.whole) + ' ' + g,
      sub: [UI.turnWhy[why] ? t(UI.turnWhy[why]) : '', k ? t(UI.wholeKey).replace('%k', k) : ''].filter(Boolean).join(' '),
      arrow: mv,
      gold,
      buttons: [[t(UI.whole) + ' ' + g, () => { if (!view.isBusy()) view.run([mv], { auto: true, who: 'kid' }); }, true]],
    });
    pulse('#coach .btn.pri');
  }
  /** "Press Run 6 times" (goal 'order'): how many of the last moves took the cube off the Run path (the start after
      0-5 Runs); 0 on it, or while the kid does the trigger by hand from it (R, R U, R U R′ so far). Off it, six Runs
      never bring the cube home (round 3, r3-verify P2). */
  function offRunPath(l) {
    const s = CQ.solved(), path = new Set(), alg = CQ.parse(l.alg), h = S.history, now = CQ.facelets(view.state);
    if (l.setup) CQ.apply(s, l.setup);
    const p = CQ.clone(s);
    for (let k = 0; k < (l.goal.times || 6); k++) path.add(CQ.facelets(k ? CQ.apply(p, l.alg) : p));
    if (path.has(now)) return 0;                 // on it: no need to read the history (it grows with every Run)
    // the cube after each move of the history. Just after an Undo the history still ends with the Undo's own move
    // for a moment (it comes off when the Undo has finished), so it is read only as far as the cube as it is now.
    const at = [CQ.facelets(s)].concat(h.map((m) => CQ.facelets(CQ.apply(s, m))));
    const n = at.lastIndexOf(now);
    let j = n;
    while (j > 0 && !path.has(at[j])) j--;
    if (n < 0 || !path.has(at[j])) return 0;     // not reached from the path (a cube set some other way): no Oops
    const since = h.slice(j, n);                 // the moves since the cube was last on the path
    return since.length < alg.length && since.every((m, i) => m === alg[i]) ? 0 : n - j;
  }
  function coachLesson(l) {
    const g = l.goal;
    // a slipped swipe turned a middle slice, or the whole cube turned: not a face turn, so it does not count. The same
    // card as a wrong layer anywhere else: one clear way back (Undo; the dot shows the turn that undoes it). So does a
    // stray turn in "Press Run 6 times": its Undo goes back to the Run path in one tap, and the Run count stays.
    const off = g.kind === 'order' ? offRunPath(l) : 0;
    if ((turnTask(l) && !centersHome()) || off) {
      const last = S.history[S.history.length - 1], back = last ? CQ.invertMove(last) : null;
      card({ tone: 'oops', big: t(UI.oops), sub: t(UI.oopsSub), move: back && !/^[xyz]/.test(back) ? back : null,
        buttons: [[t(UI.gUndo), off ? () => undoMoves(off) : undoLast, true]] });
      return;
    }
    if (g.kind === 'moves') {
      coachShow({ text: t(keysOn() ? UI.les.moves : UI.les.movesTouch).replace('%n', fnum(Math.min(S.kidTurns, g.n || 3))).replace('%m', fnum(g.n || 3)), move: 'R' });
    } else if (g.kind === 'did') {
      const need = (g.moves || []).find((m) => !S.kidHistory.includes(m)) || g.moves[0];
      coachShow({ text: t(UI.les.did).replace('%m', need.replace("'", '′')), move: need });
    } else if (g.kind === 'glow') {
      coachShow({ text: t(UI.les.glow) }); pulse('.algrow .btn:last-child');
    } else if (g.kind === 'order') {
      coachShow({ text: t(UI.les.order).replace('%n', fnum(Math.min(S.runs, 6))), buttons: [[t(UI.run), () => runAlg(l.alg), true]] }); pulse('#coach .btn.pri');
    } else if (l.id === 'pictures') {
      const st = CQ.STYLES.find((x) => x.id === S.style) || {};
      if (!st.orient) { coachShow({ text: t(UI.les.pickPanda) }); pulse('#stylesBtn'); }
      else coachShow({ text: t(UI.les.turnTop), move: 'U' });
    } else coachShow({ text: t(UI.les.read) });
  }

  function celebrate(text) {
    const box = $('#confetti');
    for (let i = 0; i < 26; i++) {
      const d = el('i');
      d.style.left = Math.random() * 100 + '%';
      d.style.background = ['#f4a922', '#8ad7a0', '#7cc5ff', '#ff8fa3', '#ffe08a'][i % 5];
      d.style.animationDelay = (Math.random() * 0.4) + 's';
      box.append(d);
      setTimeout(() => d.remove(), 3000);
    }
    say(text === undefined ? t(UI.done) : text);
  }

  // ---- chrome -------------------------------------------------------------
  function bindButtons() {
    $('#scramble').onclick = () => { view.run(CQ.scramble(20), { fast: true, who: 'app' }); };
    $('#reset').onclick = () => { forgetPractice(lesson().id); loadLesson(S.lesson); };
    // the same as Backspace: not while the cube is turning (an Undo queued behind a Run would take back the wrong move,
    // and the history would no longer lead to the cube: lesson 7 needs it to)
    $('#undo').onclick = undoLast;
    $('#hint').onclick = hint;
    $('#lang').onclick = () => {
      S.lang = S.lang === 'fa' ? 'en' : 'fa';
      store.set('lang', S.lang);
      applyLang();
    };
    $('#stylesBtn').onclick = () => openSheet('styles');
    $('#keysBtn').onclick = () => openSheet('keys');
    $('#mapBtn').onclick = () => openSheet('map');
    $('#sheetClose').onclick = () => closeSheet();
    $('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
    applyLabels();
  }

  function applyLang() {
    applyLabels();
    renderPanel();
    if (view) { if (G.redraw && !G.active) G.redraw(); else coachUpdate(); }
  }
  function applyLabels() {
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
  }

  /** Lessons further down the path ask first (no browser pop-up: those are blocked inside some pages). */
  function askSkip(i) {
    const body = $('#sheetBody');
    body.textContent = '';
    $('#sheetTitle').textContent = t(LESSONS[i].title);
    body.append(el('p', null, t(UI.skipAhead)));
    const row = el('div', 'cbtns');
    // the bright button does what the kid asked for; staying is the quiet one
    const yes = el('button', 'btn pri', t(UI.goTo).replace('%n', fnum(i + 1)));
    yes.onclick = () => { closeSheet(); loadLesson(i); };
    const no = el('button', 'btn', t(UI.stayOn).replace('%n', fnum(S.lesson + 1)));
    no.onclick = () => closeSheet();
    row.append(yes, no);
    body.append(row);
    showSheet();
  }
  /** The sheet is a step in the browser history, so Back (or the Android back gesture) closes it instead of leaving. */
  const inSheetStep = () => !!(history.state && history.state.cqSheet);
  function showSheet() {
    $('#sheet').hidden = false;
    if (!inSheetStep()) { try { history.pushState({ cqSheet: 1 }, ''); } catch (e) { /* not allowed here: fine */ } }
  }
  function closeSheet() {
    $('#sheet').hidden = true;
    if (inSheetStep()) { try { history.back(); } catch (e) { /* fine */ } }
  }
  window.addEventListener('popstate', () => {
    $('#sheet').hidden = true;
    if (location.hash === '#privacy') { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* fine */ } }
  });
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
      const lab = el('label', 'switch');
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = S.invert; cb.id = 'invertSwitch';
      cb.onchange = () => setInvert(cb.checked);
      lab.append(cb, el('span', null, t(keysOn() ? UI.invertLabel : UI.invertLabelTouch)));
      if (keysOn()) body.append(tbl, lab);
      else body.append(lab, tbl);
    } else if (which === 'privacy') {
      const P = UI.privacy;
      $('#sheetTitle').textContent = t(P.title);
      for (const [h, b] of P.sections) body.append(section(t(h), t(b)));
      const ask = el('section', 'sec');
      ask.append(el('b', null, t(P.askH)));
      const ap = el('p', null, t(P.askA) + ' ');
      const a = el('a', null, 'github.com/sina2jp/cube-quest/issues ↗');
      a.href = 'https://github.com/sina2jp/cube-quest/issues';
      a.target = '_blank'; a.rel = 'noopener noreferrer'; a.dir = 'ltr';
      ap.append(a, document.createTextNode(' ' + t(P.askB)));
      ask.append(ap);
      body.append(ask, el('p', 'chint', t(P.changes) + ' ' + t(P.updated)));
      const row = el('div', 'cbtns');
      const del = el('button', 'btn', t(P.del));
      del.onclick = () => {
        row.textContent = '';
        const yes = el('button', 'btn', t(P.delYes));
        const no = el('button', 'btn pri', t(P.delNo));
        yes.onclick = () => {
          try { Object.keys(localStorage).filter((k) => k.startsWith('cubequest.') && k !== 'cubequest.lang').forEach((k) => localStorage.removeItem(k)); } catch (e) {}
          location.replace(location.pathname);
        };
        no.onclick = () => openSheet('privacy');
        row.append(el('p', null, t(P.delAsk)), yes, no);
      };
      row.append(del);
      body.append(row);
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
          node.append(el('span', 'dot', S.done.has(x.id) ? '✓' : fnum(i + 1)));
          const tx = el('span', 'ntext');
          tx.append(el('b', null, t(x.title)));
          if (PATH.lessons[x.id]) tx.append(el('small', null, t(PATH.lessons[x.id].learn)));
          node.append(tx);
          if (i === S.lesson) node.append(el('em', 'badge', t(UI.youAreHere)));
          else if (i === up) node.append(el('em', 'badge up', t(UI.nextUp)));
          const ahead = i > up && !S.done.has(x.id);
          if (ahead) node.classList.add('later');
          node.onclick = () => { if (ahead) { askSkip(i); return; } loadLesson(i); closeSheet(); };
          path.append(node);
          n++;
        }
      }
      body.append(path);
      const mq = el('p', 'morequests');
      const mqa = el('a', null, t(UI.moreQuests));
      mqa.href = 'https://sina2jp.github.io/prepquest/'; mqa.target = '_blank'; mqa.rel = 'noopener';
      mq.append(mqa);
      body.append(mq);
      setTimeout(() => { const c = body.querySelector('.node.cur'); if (c) c.scrollIntoView({ block: 'center' }); }, 30);
    }
    showSheet();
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
  /** The last n moves undone in one go (lesson 7's Oops card: back to the Run path in one tap). */
  function undoMoves(n) {
    if (view.isBusy()) return;
    const back = S.history.splice(-n).reverse().map((m) => CQ.invertMove(m));
    if (back.length) view.run(back, { fast: true }).then(() => S.history.splice(-back.length));
  }
  function stopAuto() {
    view.cancelAuto();
    if (G.active && G.auto) { G.paused = true; clearTimeout(G.timer); }
    say(t(UI.stopped));
    setTimeout(() => { if (G.active) guideUpdate(); }, 50);
  }
  function bindKeys() {
    // "2" right after a letter is a half turn in all: the letter's quarter turn once more ("u" then "2" = U U = U2).
    // It used to add a half turn to the quarter already made (U then U2 = U′). Any other key in between, or a pause of
    // more than a second, ends the chance; the two quarters are kept as one half turn (see moved: one Undo).
    let pending = null;
    document.addEventListener('keydown', (e) => {
      if (!keyboardSeen && e.isTrusted && touchFirst()) { keyboardSeen = true; if (view && !view.isBusy()) { renderPanel(); coachUpdate(); } }
      const tg = e.target && e.target.nodeType === 1 ? e.target : null;   // keys can also arrive from the document itself
      if (tg && tg.matches('input, textarea')) return;
      const k = e.key;
      // the 2 key, also with Shift still held from a Shift+letter (then it may say '@')
      const half = (k === '2' || e.code === 'Digit2') && pending && performance.now() - pending.at < 1000 ? pending.move : null;
      if (!/^(Shift|Control|Alt|Meta|CapsLock)$/.test(k)) pending = null;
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
      if (half) { view.run([half], { half: true }); return; }
      const letter = k.toLowerCase();
      if ('udfbrlmes'.includes(letter) && letter.length === 1) {
        const face = letter.toUpperCase();
        const prime = e.shiftKey || (k.length === 1 && k >= 'A' && k <= 'Z');
        const move = prime ? face + "'" : face;
        pending = { move, at: performance.now() };
        view.run([move]);
      }
    });
  }

  CQ.__app = { S, G, lesson, goalMet, loadLesson, coach, coachUpdate, get view() { return view; } };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof globalThis !== 'undefined' ? globalThis : this);
