/* Cube Quest - the course. Every lesson says WHY before it says WHAT, because a move you understand is a move
   you keep. Simin, a Persian cat who keeps the Garden of Colors, is the guide.
   Each lesson: title, Simin's line, the idea, what to try, and how the app knows you have done it.
   `setup` is a sequence applied to a solved cube to make a practice case for that lesson.
   Plain <script>: sets window.CQ.COURSE. */
(function (root) {
  'use strict';
  const CQ = (root.CQ = root.CQ || {});

  // en, fa
  const L = (en, fa) => ({ en, fa });

  const CHAPTERS = [
    {
      id: 'meet',
      title: L('Meet the cube', 'آشنایی با مکعب'),
      lessons: [
        {
          id: 'pieces',
          title: L('Three kinds of piece', 'سه‌جور قطعه'),
          simin: L(
            'Salaam! I am Simin. A sandstorm scrambled the garden’s cube last night. Before we fix it, look closely: it is not 54 stickers. It is 26 little pieces.',
            'سلام! من سیمین‌ام. دیشب توفانِ شن مکعبِ باغ را به‌هم ریخت. قبل از درست‌کردنش خوب نگاه کن: این ۵۴ تا برچسب نیست، ۲۶ تا قطعه‌ی کوچک است.'),
          why: L(
            'Six centers, each with one sticker. Twelve edges, each with two. Eight corners, each with three. A piece can move and turn, but a corner can never become an edge. That is the whole puzzle: every piece has one home, and you have to send it there without wrecking the homes you already found.',
            'شش مرکز، هرکدام یک برچسب. دوازده لبه، هرکدام دو برچسب. هشت گوشه، هرکدام سه برچسب. قطعه جابه‌جا و چرخانده می‌شود، ولی گوشه هرگز لبه نمی‌شود. تمامِ معما همین است: هر قطعه یک خانه دارد و باید آن را به خانه‌اش بفرستی بی‌آنکه خانه‌های پیداشده خراب شود.'),
          idea: L(
            'The six centers never move away from each other. Turn any face: the center only spins in place. So the center colors tell you, from the start, what color each face will end up.',
            'شش مرکز هیچ‌وقت از هم دور نمی‌شوند. هر وجهی را بچرخانی، مرکز فقط دورِ خودش می‌چرخد. پس همان اول، رنگِ مرکزها می‌گوید هر وجه آخرش چه رنگی می‌شود.'),
          doThis: L('Turn any face a few times and watch the white center. It never leaves the bottom.', 'چند بار یک وجه را بچرخان و مرکزِ سفید را ببین؛ هیچ‌وقت از پایین نمی‌رود.'),
          goal: { kind: 'moves', n: 4 },
        },
        {
          id: 'letters',
          title: L('The six letters', 'شش حرف'),
          simin: L('To tell you a move I need words. One letter per face, from where you are sitting.', 'برای گفتنِ حرکت به کلمه نیاز دارم. یک حرف برای هر وجه، از جایی که نشسته‌ای.'),
          why: L(
            'R is the face on your right, L your left, U up, D down, F the face toward you, B the back. A letter alone means a quarter turn clockwise, as if you were looking straight at that face. An apostrophe means counterclockwise, and a 2 means half a turn. Written down, a solve can be shared, repeated, and checked — which is why every method in the world uses these six letters.',
            'R وجهِ سمتِ راست، L چپ، U بالا، D پایین، F روبه‌رو و B پشت. حرفِ تنها یعنی یک‌چهارمِ دور در جهتِ عقربه‌های ساعت، انگار مستقیم به همان وجه نگاه می‌کنی. آپاستروف یعنی خلافِ ساعت و عددِ ۲ یعنی نیم‌دور. وقتی نوشته شود، یک حل را می‌شود به دیگران داد، تکرار کرد و وارسی کرد؛ برای همین همه‌ی روش‌های دنیا از این شش حرف استفاده می‌کنند.'),
          idea: L('Clockwise is always judged from outside that face, not from where you happen to be looking.', 'جهتِ ساعت همیشه از بیرونِ همان وجه سنجیده می‌شود، نه از جایی که تو نگاه می‌کنی.'),
          doThis: L('Do R, then R′. The cube comes back. Now do R twice: that is R2.', 'یک R بزن، بعد R′. مکعب برمی‌گردد. حالا دو بار R بزن: این می‌شود R2.'),
          goal: { kind: 'did', moves: ['R', "R'"] },
        },
        {
          id: 'luck',
          title: L('Why you cannot just place pieces', 'چرا نمی‌شود قطعه‌ها را همین‌طوری گذاشت'),
          simin: L('Try putting one piece right by hand. You will put it right… and break two others.', 'سعی کن یک قطعه را دستی سرِ جایش بگذاری. می‌گذاری… و دوتای دیگر خراب می‌شود.'),
          why: L(
            'Every turn moves eight pieces at once (the center only spins). So the whole art is finding sequences that change only a few pieces and put everything else back exactly where it was. Those are the algorithms. They are not magic words to memorize: each one is a small, careful loan — take pieces out, move them, put the rest back.',
            'هر چرخش هشت قطعه را با هم جابه‌جا می‌کند (مرکز فقط دورِ خودش می‌چرخد). پس تمامِ هنر این است که دنباله‌هایی پیدا کنی که فقط چند قطعه را عوض کند و بقیه را دقیقاً سرِ جای اولشان برگرداند. به این‌ها الگوریتم می‌گویند. وردِ جادویی برای حفظ‌کردن نیستند: هرکدام یک قرضِ کوچک و حساب‌شده است؛ قطعه‌ها را بیرون می‌آوری، جابه‌جا می‌کنی و بقیه را برمی‌گردانی.'),
          idea: L('Count what changes. R U R′ U′ changes 7 pieces and leaves 13 alone; the best algorithms change only 3.', 'بشمار چه عوض می‌شود. R U R′ U′ هفت قطعه را عوض می‌کند و سیزده‌تا را دست‌نخورده می‌گذارد؛ بهترین الگوریتم‌ها فقط سه‌تا را عوض می‌کنند.'),
          doThis: L('Press Show me and see how many pieces changed.', 'دکمه‌ی «نشانم بده» را بزن و ببین چند قطعه عوض شد.'),
          alg: "R U R' U'",
          goal: { kind: 'glow' },
        },
      ],
    },
    {
      id: 'cross',
      title: L('The white cross', 'صلیبِ سفید'),
      lessons: [
        {
          id: 'cross-why',
          title: L('Start at the bottom', 'از پایین شروع کن'),
          simin: L('We build the white face downward, where our hands are not in the way.', 'وجهِ سفید را پایین می‌سازیم، جایی که دست‌هایمان جلوی دید را نمی‌گیرد.'),
          why: L(
            'White goes down and stays down. Each white edge has a second color, and that color must meet its own center. An edge is not home because it shows white: it is home when both of its colors sit against the matching centers.',
            'سفید می‌رود پایین و همان‌جا می‌ماند. هر لبه‌ی سفید یک رنگِ دوم دارد و آن رنگ باید به مرکزِ خودش برسد. لبه وقتی سرِ خانه است که هر دو رنگش کنارِ مرکزهای هم‌رنگ بنشیند، نه وقتی فقط سفید نشان می‌دهد.'),
          idea: L('Look for a white edge on the top layer. Spin the top until its side color matches the center below it, then drop it straight down with two turns of that face.', 'یک لبه‌ی سفید در لایه‌ی بالا پیدا کن. بالا را بچرخان تا رنگِ کناری‌اش با مرکزِ زیرش جور شود، بعد با دو چرخشِ همان وجه مستقیم بینداز پایین.'),
          doThis: L('The green-white edge is on top. Line it up over green and press F2.', 'لبه‌ی سبز-سفید بالاست. رویِ سبز تنظیمش کن و F2 بزن.'),
          setup: "F2 U",
          goal: { kind: 'pieces', pieces: ['DF'] },
        },
        {
          id: 'cross-four',
          title: L('All four, one at a time', 'هر چهارتا، یکی‌یکی'),
          simin: L('Now the same idea four times. Turn the whole cube to face each one.', 'حالا همین کار چهار بار. مکعب را بچرخان تا با هرکدام روبه‌رو شوی.'),
          why: L(
            'Doing the same small job four times is a habit worth building: it is how every later stage works too. If an edge is already at the bottom but in the wrong slot, turn that face twice to send it up to the top, then bring it down properly. Going backwards on purpose is often the fastest way forward.',
            'یک کارِ کوچک را چهار بار تکرار کردن عادتی است که می‌ارزد بسازی: همه‌ی مرحله‌های بعدی هم همین‌طورند. اگر لبه‌ای پایین هست ولی در خانه‌ی اشتباه، آن وجه را دو بار بچرخان تا برود بالا، بعد درست بیاورش پایین. گاهی عمداً عقب رفتن، سریع‌ترین راهِ جلو رفتن است.'),
          idea: L('Finished cross: four white edges down, and the side colors make a line with the centers all the way around. Edge stuck in the middle layer? Turn the side next to it so it comes up with white on top, turn the top once, then turn that side back. White facing sideways? First turn the top so no finished white edge is under it, then turn that side once to drop the edge into the middle, and do the same.', 'صلیبِ تمام‌شده: چهار لبه‌ی سفید پایین، و رنگ‌های کناری دورِ تا دور با مرکزها یک خط می‌سازد. لبه در لایه‌ی میانی گیر کرده؟ وجهِ کنارش را طوری بچرخان که لبه با سفیدِ رو به بالا بیاید بالا، بالا را یک بار بچرخان، بعد آن وجه را برگردان. سفیدش به پهلوست؟ اول بالا را طوری بچرخان که زیرش لبه‌ی سفیدِ تمام‌شده‌ای نباشد، بعد آن وجه را یک بار بچرخان تا لبه به لایه‌ی میانی برود، و همان کار را بکن.'),
          doThis: L('Finish the cross from here. Ask for a hint whenever you want.', 'از همین‌جا صلیب را تمام کن. هر وقت خواستی راهنمایی بگیر.'),
          setup: "F U' R2 B U2 D' F2 U",
          goal: { kind: 'pieces', pieces: ['DF', 'DR', 'DB', 'DL'] },
        },
      ],
    },
    {
      id: 'first',
      title: L('The first layer', 'لایه‌ی اول'),
      lessons: [
        {
          id: 'trigger',
          title: L('The trigger', 'ماشه'),
          simin: L('Four moves. Learn them in your fingers and half the cube is yours.', 'چهار حرکت. در انگشت‌هایت جا بیفتد، نیمِ مکعب مالِ توست.'),
          why: L(
            'R U R′ U′ is a loan and a return. R lifts the front-right slot up to the top. U carries whatever is up there along. R′ brings the slot back down, with a different passenger. U′ tidies the top. Your white cross is never touched: the only pieces below the top that change are the corner you are placing and the middle edge above it, which you will place later anyway.',
            'R U R′ U′ یعنی قرض‌دادن و پس‌گرفتن. R خانه‌ی جلو-راست را می‌برد بالا. U هرچه آن بالاست را جابه‌جا می‌کند. R′ خانه را برمی‌گرداند پایین، ولی با مسافرِ دیگری. U′ بالا را مرتب می‌کند. به صلیبِ سفیدت دست نمی‌خورد: زیرِ لایه‌ی بالا فقط گوشه‌ای که داری می‌گذاری و لبه‌ی میانیِ بالای آن عوض می‌شوند، که آن لبه را بعداً سرِ جایش می‌گذاری.'),
          idea: L('Put the white corner on the top layer, right above the gap it belongs in. Then repeat the trigger until it drops in. One, three or five times — never more.', 'گوشه‌ی سفید را در لایه‌ی بالا، درست بالای جایِ خالی‌اش بگذار. بعد ماشه را تکرار کن تا بیفتد پایین. یک، سه یا پنج بار؛ هیچ‌وقت بیشتر.'),
          doThis: L('The corner is waiting on top. Repeat R U R′ U′ (press Run) until it drops home.', 'گوشه بالا منتظر است. R U R′ U′ را تکرار کن («اجرا» را بزن) تا سرِ خانه‌اش بیفتد.'),
          alg: "R U R' U'",
          setup: "R U R' U' R U R' U' R U R' U'",
          goal: { kind: 'pieces', pieces: ['DFR'] },
        },
        {
          id: 'trigger-why',
          title: L('Why repeating works', 'چرا تکرار جواب می‌دهد'),
          simin: L('Do the trigger six times and the cube comes back. That is not luck.', 'ماشه را شش بار بزن، مکعب برمی‌گردد. این شانس نیست.'),
          why: L(
            'A cube can only be mixed up in so many ways. So if you keep repeating the same moves, you have to come back to the start, like a merry-go-round that always brings you back to where you got on. For R U R′ U′ the ride is six runs long, so repeating it can never ruin your cube. Watch the corner: one run lifts it out, the next drops it back in, turned a third of a turn. That is why a corner waiting on top lands after one, three or five runs.',
            'مکعب فقط به تعدادِ محدودی شکل به‌هم می‌ریزد. پس اگر همان حرکت‌ها را بارها تکرار کنی، ناچار به اول برمی‌گردی، مثلِ چرخ‌وفلکی که همیشه تو را به همان جایی برمی‌گرداند که سوار شدی. برای R U R′ U′ این دور شش اجرا طول می‌کشد، پس تکرارش هیچ‌وقت مکعبت را خراب نمی‌کند. گوشه را نگاه کن: یک اجرا بیرونش می‌آورد و اجرای بعد دوباره می‌اندازدش تو، ولی یک‌سومِ دور چرخیده. برای همین گوشه‌ای که بالا منتظر است بعد از یک، سه یا پنج اجرا سرِ جایش می‌نشیند.'),
          idea: L('Six runs of the trigger bring every piece home, so repeating it is always safe. A corner on top drops in after one, three or five runs.', 'شش اجرای ماشه همه‌ی قطعه‌ها را به خانه برمی‌گرداند، پس تکرارش همیشه بی‌خطر است. گوشه‌ای که بالاست بعد از یک، سه یا پنج اجرا می‌افتد تو.'),
          doThis: L('Press Run six times and watch it come back.', 'شش بار «اجرا» را بزن و ببین برمی‌گردد.'),
          alg: "R U R' U'",
          goal: { kind: 'order', alg: "R U R' U'", times: 6 },
        },
        {
          id: 'first-four',
          title: L('All four corners', 'هر چهار گوشه'),
          simin: L('Same trigger, four corners. Turn the whole cube so the slot you want is at the front-right.', 'همان ماشه، چهار گوشه. کلِ مکعب را بچرخان تا خانه‌ی موردِ نظرت جلو-راست بیاید.'),
          why: L(
            'One algorithm covering four places is the oldest trick in cubing: do not learn a new sequence for each spot, move the cube instead. Later methods do the same thing, which is why learning one trigger properly is worth more than learning four by heart.',
            'یک الگوریتم برای چهار جا، قدیمی‌ترین ترفندِ مکعب است: به‌جای یاد گرفتنِ دنباله‌ی تازه برای هر جا، خودِ مکعب را بچرخان. روش‌های بعدی هم همین کار را می‌کنند؛ برای همین یک ماشه را خوب یاد گرفتن از حفظ‌کردنِ چهارتا ارزش بیشتری دارد.'),
          idea: L('First layer done: the whole white face, and a matching band of color around the bottom. For each corner: turn the top until it sits right above its slot. Turn the whole cube so that slot is at the front-right, then do the trigger (Run) until it drops in. A white corner stuck in the bottom layer? Turn the whole cube so it is at the front-right and do the trigger once: it pops up to the top.', 'لایه‌ی اول تمام: تمامِ وجهِ سفید، و یک نوارِ هم‌رنگ دورِ پایین. برای هر گوشه: بالا را بچرخان تا گوشه درست بالای خانه‌اش بنشیند. کلِ مکعب را بچرخان تا آن خانه جلو-راست بیاید، بعد ماشه را بزن («اجرا») تا بیفتد تو. گوشه‌ی سفیدی در لایه‌ی پایین گیر کرده؟ کلِ مکعب را بچرخان تا جلو-راست بیاید و یک بار ماشه بزن: می‌پرد بالا.'),
          doThis: L('Three corners are out. One at a time: turn the whole cube, then Run.', 'سه گوشه سرِ جایشان نیستند. یکی‌یکی: کلِ مکعب را بچرخان، بعد «اجرا» را بزن.'),
          alg: "R U R' U'",
          // three corners in three different spots: one on top but not lined up, one on top over its slot at the back,
          // and one stuck in that back slot (the Run that fills the slot pops it up)
          setup: "R U R' U' y2 R U R' U' y2 U y R U R' U' y'",
          goal: { kind: 'pieces', pieces: ['DF', 'DR', 'DB', 'DL', 'DFR', 'DRB', 'DBL', 'DLF'] },
        },
      ],
    },
    {
      id: 'middle',
      title: L('The middle layer', 'لایه‌ی میانی'),
      lessons: [
        {
          id: 'insert',
          title: L('Making room, then closing it', 'جا باز کن، بعد ببند'),
          simin: L('Middle edges have no yellow. Find one on top and send it sideways into place.', 'لبه‌های میانی زرد ندارند. یکی را بالا پیدا کن و از پهلو بفرستش سرِ جایش.'),
          why: L(
            'U R U′ R′ U′ F′ U F is two halves. The first half (U R U′ R′) carries the edge away and opens the slot. The second half (U′ F′ U F) is the same trigger on the other side, which closes the slot and puts the first-layer corner back where it was. You are not destroying the first layer — you are borrowing from it and paying it back.',
            'دنباله‌ی U R U′ R′ U′ F′ U F دو نیمه است. نیمه‌ی اول (\u2066U R U′ R′\u2069) لبه را می‌برد و خانه را باز می‌کند. نیمه‌ی دوم (U′ F′ U F) همان ماشه است از سمتِ دیگر، که خانه را می‌بندد و گوشه‌ی لایه‌ی اول را سرِ جایش برمی‌گرداند. لایه‌ی اول را خراب نمی‌کنی، از آن قرض می‌گیری و پس می‌دهی.'),
          idea: L('Turn the whole cube so the edge’s slot is at the front-right. Turn the top until the edge’s front color sits over the matching front center. Then U R U′ R′ U′ F′ U F. Slot at the front-left? Use the mirror: U′ L′ U L U F U′ F′.', 'کلِ مکعب را بچرخان تا خانه‌ی لبه جلو-راست بیاید. بالا را بچرخان تا رنگِ جلوییِ لبه بالای مرکزِ هم‌رنگش در جلو بنشیند. بعد U R U′ R′ U′ F′ U F. خانه جلو-چپ است؟ قرینه‌اش را بزن: \u2066U′ L′ U L U F U′ F′\u2069.'),
          doThis: L('Turn the top until the edge’s front color sits over its center, then press Run.', 'بالا را بچرخان تا رنگِ جلوییِ لبه بالای مرکزِ هم‌رنگش بنشیند، بعد «اجرا» را بزن.'),
          alg: "U R U' R' U' F' U F",
          // round 3: one turn of the top lines it up (a Run task: the insert is done by hand only in "Do it with me")
          setup: "F' U' F U R U R' U2",
          goal: { kind: 'pieces', pieces: ['FR'] },
        },
        {
          id: 'insert-stuck',
          title: L('When it is stuck the wrong way', 'وقتی وارونه گیر کرده'),
          simin: L('Sometimes the edge is already in its slot, but flipped. Do not fight it.', 'گاهی لبه همان خانه هست ولی وارونه. با آن نجنگ.'),
          why: L(
            'Turn the whole cube so the stuck edge’s slot is at the front-right, then run the insert once with any top edge: the stuck one pops up to the top, where you can see it. Taking a wrong piece out before putting the right one in is faster than trying to fix it in place — and it is the same lesson as the cross: going backwards on purpose.',
            'کلِ مکعب را بچرخان تا خانه‌ی لبه‌ی گیرکرده جلو-راست بیاید، بعد درج را یک بار با هر لبه‌ی بالایی اجرا کن: آن که گیر کرده می‌پرد بالا و می‌بینی‌اش. بیرون‌آوردنِ قطعه‌ی اشتباه پیش از گذاشتنِ درست، از تلاش برای تعمیرش سرِ جا سریع‌تر است؛ همان درسِ صلیب: عمداً عقب رفتن.'),
          idea: L('Pop it out, line it up, put it in: two layers done. From here on, everything happens on the yellow face.', 'بیرونش بیاور، هم‌راستایش کن، جایش بگذار: دو لایه تمام. از این‌جا به بعد همه‌چیز رویِ وجهِ زرد اتفاق می‌افتد.'),
          doThis: L('Two edges are stuck the wrong way. Pop each one out with Run, line it up, then Run it in.', 'دو لبه وارونه گیر کرده‌اند. هرکدام را با «اجرا» بیرون بیاور، هم‌راستایش کن، بعد با «اجرا» جایش بینداز.'),
          alg: "U R U' R' U' F' U F",
          // round 3: a small puzzle, all of it with Run: the front-right edge and the back-right edge are both flipped in
          // their slots (Run pops one, a top turn lines it up, Run puts it in: "⭐ 1 of 2"; then turn the whole cube for the other)
          setup: "y U R U' R' U' F' U F U' R U' R' U' F' U F y' U R U' R' U' F' U F U' R U' R' U' F' U F",
          goal: { kind: 'pieces', pieces: ['DF', 'DR', 'DB', 'DL', 'DFR', 'DRB', 'DBL', 'DLF', 'FR', 'RB', 'BL', 'LF'] },
        },
      ],
    },
    {
      id: 'top',
      title: L('The yellow face', 'وجهِ زرد'),
      lessons: [
        {
          id: 'yellow-cross',
          title: L('The yellow cross', 'صلیبِ زرد'),
          simin: L('Dot, then L, then line, then cross. One sequence does all of it.', 'نقطه، بعد L، بعد خط، بعد صلیب. یک دنباله همه را انجام می‌دهد.'),
          why: L(
            'F R U R′ U′ F′ is the trigger wrapped in F and F′. That wrapping is called a conjugate: set something up, do the thing, undo the set-up. The F brings three top edges into the trigger’s reach; the trigger flips them; the F′ puts the face back. You are using one move you already know in a new place.',
            'دنباله‌ی F R U R′ U′ F′ همان ماشه است که در F و F′ پیچیده شده. به این بسته‌بندی «مزدوج» می‌گویند: چیزی را آماده کن، کار را انجام بده، آماده‌سازی را برگردان. F سه لبه‌ی بالا را به دسترسِ ماشه می‌آورد، ماشه برشان می‌گرداند و F′ وجه را سرِ جایش می‌گذارد. داری همان حرکتِ بلدی را جای تازه‌ای به کار می‌بری.'),
          idea: L('Dot needs it three times, an L twice, a line once. Turn the top so an L’s arms point up and left, or a line lies across.', 'نقطه سه بار لازم دارد، L دو بار، خط یک بار. بالا را بچرخان تا بازوهای L به بالا و چپ باشد، یا خط افقی بیفتد.'),
          doThis: L('Make the yellow cross.', 'صلیبِ زرد را بساز.'),
          alg: "F R U R' U' F'",
          setup: "F R U R' U' F' F R U R' U' F'",
          goal: { kind: 'crossUp' },
        },
        {
          id: 'sune',
          title: L('Sune: three screws', 'سونه: سه پیچ'),
          simin: L('Now the corners. Sune twists three of them and keeps the fourth yellow-side up.', 'حالا نوبتِ گوشه‌هاست. سونه سه‌تا را می‌پیچاند و چهارمی را زرد-رو نگه می‌دارد.'),
          why: L(
            'Sune is R U R′ U, then R U2 R′: the same short move twice, the second time with a half turn of the top. Think of three screws being turned a third of a turn each. Corner twists always come in balanced sets (you can never twist just one corner), which is why a move that twists three corners is the smallest honest tool there is.',
            'سونه یعنی R U R′ U و بعد R U2 R′: همان حرکتِ کوتاه دو بار، بارِ دوم با نیم‌دورِ بالا. فکر کن سه پیچ هرکدام یک‌سومِ دور چرخانده می‌شود. پیچشِ گوشه‌ها همیشه متوازن است (هیچ‌وقت نمی‌شود فقط یک گوشه را پیچاند)؛ برای همین حرکتی که سه گوشه را می‌پیچاند کوچک‌ترین ابزارِ صادقانه است.'),
          idea: L('One yellow corner up? Turn the top until it sits at the front-left. None? Turn the top until the front-left corner shows yellow on its left side. Two? Until it shows yellow facing you. Run Sune, look again, repeat.', 'یک گوشه‌ی زرد رو به بالاست؟ بالا را بچرخان تا جلو-چپ بنشیند. هیچ‌کدام؟ بالا را بچرخان تا گوشه‌ی جلو-چپ زردش را در سمتِ چپ نشان دهد. دوتا؟ تا زردش رو به تو باشد. سونه بزن، دوباره نگاه کن، تکرار کن.'),
          doThis: L('Make the whole top face yellow.', 'تمامِ وجهِ بالا را زرد کن.'),
          alg: "R U R' U R U2 R'",
          setup: "R U R' U R U2 R' U R U R' U R U2 R'",
          goal: { kind: 'faceUp' },
        },
      ],
    },
    {
      id: 'last',
      title: L('The last layer', 'لایه‌ی آخر'),
      lessons: [
        {
          id: 'corners-3cycle',
          title: L('Three corners go around', 'سه گوشه می‌چرخند'),
          simin: L('The yellow face is done, but the corners may be in the wrong corners.', 'وجهِ زرد تمام است، ولی شاید گوشه‌ها در گوشه‌های اشتباه باشند.'),
          why: L(
            'This sequence sends three corners around in a ring and touches nothing else. Why three and not two? Because no sequence of turns can swap just two pieces and leave everything else alone (a later lesson shows why). The smallest clean change is a ring of three. Once you know that, the whole last layer makes sense.',
            'این دنباله سه گوشه را در یک حلقه می‌چرخاند و به بقیه دست نمی‌زند. چرا سه‌تا و نه دوتا؟ چون هیچ دنباله‌ای از چرخش‌ها نمی‌تواند فقط دو قطعه را جابه‌جا کند و بقیه را دست‌نخورده بگذارد (یکی از درس‌های بعدی دلیلش را نشان می‌دهد). کوچک‌ترین تغییرِ تمیز یک حلقه‌ی سه‌تایی است. وقتی این را بدانی، تمامِ لایه‌ی آخر معنا پیدا می‌کند.'),
          idea: L(
            'Turn the top until one corner sits in its own spot (if no turn works, run the sequence once anywhere). Turn the whole cube so that corner is at the front-left, then run the sequence once or twice.',
            'بالا را بچرخان تا یک گوشه سرِ جای خودش بنشیند (اگر با هیچ چرخشی نشد، دنباله را یک بار هرجا اجرا کن). کلِ مکعب را بچرخان تا آن گوشه جلو-چپ بیاید، بعد دنباله را یک یا دو بار اجرا کن.'),
          doThis: L('Put the four corners in their own corners.', 'چهار گوشه را سرِ گوشه‌های خودشان بگذار.'),
          alg: "R' F R' B2 R F' R' B2 R2",
          setup: "R' F R' B2 R F' R' B2 R2",
          goal: { kind: 'cornersPlaced' },
        },
        {
          id: 'edges-3cycle',
          title: L('Three edges go around', 'سه لبه می‌چرخند'),
          simin: L('The last three edges. Then the garden has its colors back.', 'سه لبه‌ی آخر. بعد باغ رنگ‌هایش را پس می‌گیرد.'),
          why: L(
            'Same shape of idea, now for edges: a ring of three, nothing else disturbed. If all four edges look wrong, run it once anywhere and you will be left with a three-ring you can aim properly. A move that only makes things look worse is often the move that makes them solvable.',
            'همان ایده، این‌بار برای لبه‌ها: حلقه‌ای از سه‌تا، بی‌آنکه چیزِ دیگری به‌هم بخورد. اگر هر چهار لبه اشتباه به‌نظر می‌رسند، یک بار هرجا اجرا کن تا حلقه‌ی سه‌تایی بماند که بتوانی درست نشانه بگیری. حرکتی که فقط اوضاع را بدتر نشان می‌دهد، اغلب همان حرکتی است که مسئله را حل‌شدنی می‌کند.'),
          idea: L('Turn the whole cube so the solved edge is at the back, then run it once or twice: the cube is finished.', 'کلِ مکعب را بچرخان تا لبه‌ی درست پشت بیاید، بعد یک یا دو بار اجرا کن: مکعب تمام است.'),
          doThis: L('Finish the cube.', 'مکعب را تمام کن.'),
          alg: "R U' R U R U R U' R' U' R2",
          setup: "R U' R U R U R U' R' U' R2",
          goal: { kind: 'solved' },
        },
        {
          id: 'full-solve',
          title: L('A whole cube, from scrambled', 'یک مکعبِ کامل، از به‌هم‌ریخته'),
          simin: L('Everything you need, you already have. Take your time.', 'هرچه لازم داری، داری. عجله نکن.'),
          why: L(
            'Seven stages, six sequences you now know: the trigger, the insert, the yellow cross, Sune, the corner ring and the edge ring. If you lose your way, turn the hints on: Simin shows every move.',
            'هفت مرحله و شش دنباله که حالا بلدی: ماشه، جاگذاری، صلیبِ زرد، سونه، حلقه‌ی گوشه و حلقه‌ی لبه. اگر گم شدی، راهنما را روشن کن: سیمین هر حرکت را نشانت می‌دهد.'),
          idea: L('Scramble it yourself and solve it. This is the lesson everything else was for.', 'خودت به‌همش بریز و حلش کن. همه‌ی درس‌های قبل برای همین بود.'),
          doThis: L('Press Scramble, then solve it.', '«به‌هم‌ریختن» را بزن، بعد حلش کن.'),
          goal: { kind: 'solved' },
          scramble: true,
        },
      ],
    },
    {
      id: 'deeper',
      title: L('Why the algorithms work', 'چرا الگوریتم‌ها کار می‌کنند'),
      lessons: [
        {
          id: 'commutator',
          title: L('The commutator', 'جابه‌جاگر'),
          simin: L('Here is the secret behind almost every algorithm ever written.', 'این رازِ پشتِ تقریباً هر الگوریتمی است که تا حالا نوشته شده.'),
          why: L(
            'Do A, do B, undo A, undo B. Everything that only A touched, or only B touched, goes back home. Only pieces near the overlap of A and B can change. That shape, A B A′ B′, is called a commutator, and it is how people build new algorithms instead of looking them up. The trigger you learned first is one: R U R′ U′. R and U share a row of three pieces, so seven pieces change.',
            'A را بزن، B را بزن، A را برگردان، B را برگردان. هرچه فقط A یا فقط B به آن دست زده بود به خانه برمی‌گردد. فقط قطعه‌های نزدیکِ هم‌پوشانیِ A و B ممکن است عوض شوند. به این شکل، A B A′ B′، «جابه‌جاگر» می‌گویند و آدم‌ها با همین، به‌جای جست‌وجو، الگوریتمِ تازه می‌سازند. همان ماشه‌ای که اول یاد گرفتی یکی از آن‌هاست: R U R′ U′. لایه‌های R و U یک ردیفِ سه‌تایی مشترک دارند، پس هفت قطعه عوض می‌شود.'),
          idea: L(
            'The smaller the overlap, the fewer pieces change. Shrink it to a single piece and only three change: exactly what the last layer needed.',
            'هرچه هم‌پوشانی کمتر، قطعه‌های کمتری عوض می‌شوند. آن را به یک قطعه برسان تا فقط سه قطعه عوض شود: دقیقاً همان چیزی که لایه‌ی آخر لازم داشت.'),
          doThis: L('Press Show me and see how many pieces changed.', '«نشانم بده» را بزن و ببین چند قطعه عوض شد.'),
          alg: "R U R' U'",
          goal: { kind: 'glow' },
        },
        {
          id: 'conjugate',
          title: L('The conjugate', 'مزدوج'),
          simin: L('And here is how you aim a tool you already have.', 'و این هم راهِ نشانه‌گرفتن با ابزاری که داری.'),
          why: L(
            'Do X, do the algorithm, undo X. The algorithm does its usual job, but somewhere else: X carried the pieces into its reach and then put the cube back. The yellow cross was exactly this — F, the trigger, F′. Once you can aim an algorithm, one tool becomes many.',
            'X را بزن، الگوریتم را اجرا کن، X را برگردان. الگوریتم کارِ همیشگی‌اش را می‌کند، ولی جای دیگری: X قطعه‌ها را به دسترسش آورده و بعد مکعب را برگردانده. صلیبِ زرد دقیقاً همین بود: F، ماشه، F′. وقتی بتوانی الگوریتم را نشانه بگیری، یک ابزار می‌شود چندتا.'),
          idea: L('Set up, act, undo the set-up. The cheapest way to turn four algorithms into forty.', 'آماده کن، کار کن، آماده‌سازی را برگردان. ارزان‌ترین راه برای تبدیلِ چهار الگوریتم به چهل‌تا.'),
          doThis: L('Watch F R U R′ U′ F′: the trigger, aimed.', 'ببین F R U R′ U′ F′ چه می‌کند: ماشه، نشانه‌گرفته.'),
          alg: "F R U R' U' F'",
          goal: { kind: 'glow' },
        },
        {
          id: 'parity',
          title: L('Why never just two', 'چرا هیچ‌وقت فقط دوتا'),
          simin: L('People try to swap two pieces for hours. It cannot be done.', 'آدم‌ها ساعت‌ها تلاش می‌کنند دو قطعه را جابه‌جا کنند. نمی‌شود.'),
          why: L(
            'Every quarter turn moves four edges in a ring and four corners in a ring, always both at once. A ring of four is the same as three swaps, an odd number, so each turn flips the edges between "odd" and "even" and flips the corners at exactly the same moment. The two can never get out of step. Swapping just two edges, with the corners untouched, would put them out of step, so no sequence of turns can ever do it. If a cube ever looks like that, it was taken apart and put back wrongly.',
            'هر یک‌چهارمِ دور، چهار لبه را در یک حلقه و چهار گوشه را در حلقه‌ای دیگر جابه‌جا می‌کند، همیشه هر دو با هم. یک حلقه‌ی چهارتایی برابرِ سه جابه‌جایی است، یعنی عددی فرد؛ پس هر چرخش لبه‌ها را بینِ «فرد» و «زوج» عوض می‌کند و گوشه‌ها را هم درست در همان لحظه. این دو هرگز از هم عقب نمی‌افتند. جابه‌جاییِ فقط دو لبه، بی‌آنکه گوشه‌ها تکان بخورند، آن‌ها را از هم جدا می‌کند؛ پس هیچ دنباله‌ای از چرخش‌ها نمی‌تواند چنین کند. اگر مکعبی این‌طور به‌نظر رسید، بازش کرده‌اند و اشتباه بسته‌اند.'),
          idea: L('This is why the last layer is built from rings of three, not swaps of two.', 'برای همین لایه‌ی آخر از حلقه‌های سه‌تایی ساخته می‌شود، نه جابه‌جاییِ دوتایی.'),
          doThis: L('Try to swap two edges by hand. Then let it go.', 'سعی کن دو لبه را دستی جابه‌جا کنی. بعد بی‌خیالش شو.'),
          goal: { kind: 'read' },
        },
        {
          id: 'pictures',
          title: L('Picture cubes and spinning centers', 'مکعبِ عکس‌دار و مرکزهای چرخان'),
          simin: L('On a picture cube a solved face can still look wrong. Here is why.', 'روی مکعبِ عکس‌دار، وجهِ حل‌شده هم ممکن است غلط به‌نظر برسد. دلیلش این است.'),
          why: L(
            'A center has one sticker, so on a plain cube you cannot tell whether it has been spun. On a picture cube you can: the picture is sideways or upside down. On an otherwise solved cube, quarter-turned centers always come in pairs. To turn the top center half a turn and leave everything else alone, do (U R L U2 R′ L′) twice.',
            'مرکز یک برچسب دارد، پس روی مکعبِ ساده نمی‌فهمی چرخیده یا نه. روی مکعبِ تصویری می‌فهمی: تصویر کج یا وارونه است. روی مکعبی که بقیه‌اش حل شده، مرکزهای یک‌چهارم‌چرخیده همیشه جفت‌جفت‌اند. برای اینکه مرکزِ بالا نیم‌دور بچرخد و بقیه دست‌نخورده بماند، (U R L U2 R′ L′) را دو بار بزن.'),
          idea: L('Switch to a picture style to see it. Centers matter only when the stickers have a top and a bottom.', 'برای دیدنش یکی از ظاهرهای عکس‌دار را انتخاب کن. مرکزها فقط وقتی مهم‌اند که برچسب‌ها بالا و پایین داشته باشند.'),
          doThis: L('Pick the Panda garden style, then turn the top face once.', 'ظاهرِ «باغِ پانداها» را انتخاب کن و یک بار وجهِ بالا را بچرخان.'),
          goal: { kind: 'read' },
        },
      ],
    },
    {
      id: 'levels',
      title: L('Going faster', 'سریع‌تر شدن'),
      lessons: [
        {
          id: 'f2l',
          title: L('Pairs instead of pieces', 'جفت به‌جای تک‌قطعه'),
          simin: L('The next step up: stop solving a corner and then its edge.', 'پله‌ی بعد: دیگر گوشه و بعد لبه‌اش را جدا حل نکن.'),
          why: L(
            'In the beginner method you place a corner, then later its edge, and the second job often undoes some of the first. Speedcubers join the corner and the edge into a pair on the top layer first, then drop the pair in with one trigger. Same moves, half the work. This is the F2L in CFOP.',
            'در روشِ مبتدی اول گوشه را می‌گذاری و بعد لبه‌اش را، و کارِ دوم اغلب بخشی از اولی را خراب می‌کند. سرعت‌کارها اول گوشه و لبه را بالا جفت می‌کنند و بعد با یک ماشه با هم می‌اندازند پایین. همان حرکت‌ها، نصفِ کار. این همان F2L در روشِ CFOP است.'),
          idea: L('Look for the corner and its edge, bring them together on top, insert as one.', 'گوشه و لبه‌اش را پیدا کن، بالا کنارِ هم بیاور و با هم جا بینداز.'),
          doThis: L('Try it: the pair is already on top.', 'امتحان کن: جفت از قبل بالاست.'),
          setup: "R U R' U",
          goal: { kind: 'pieces', pieces: ['DFR', 'FR'] },
        },
        {
          id: 'cross-plan',
          title: L('A cross you planned', 'صلیبی که نقشه‌اش را کشیده‌ای'),
          simin: L('Before you turn anything, find all four white edges.', 'پیش از هر چرخش، هر چهار لبه‌ی سفید را پیدا کن.'),
          why: L(
            'A beginner solves the cross one edge at a time and looks again before each one. Every look costs about a second, and four looks cost more than the turns do. Speedcubers get fifteen seconds before the clock starts and use them to find all four white edges and decide the order. The cross never needs more than eight moves, and the moves are easy: it is the looking that is hard. Plan it with your eyes, then turn without stopping.',
            'مبتدی صلیب را لبه‌لبه حل می‌کند و پیش از هر لبه دوباره نگاه می‌کند. هر نگاه حدودِ یک ثانیه خرج دارد و چهار نگاه بیشتر از خودِ چرخش‌ها وقت می‌برد. سرعت‌کارها پانزده ثانیه پیش از شروعِ ساعت دارند و با آن هر چهار لبه‌ی سفید را پیدا می‌کنند و ترتیب را تصمیم می‌گیرند. صلیب هیچ‌وقت بیش از هشت حرکت لازم ندارد و حرکت‌ها آسان‌اند؛ سخت، همان نگاه‌کردن است. با چشم نقشه بکش، بعد بی‌وقفه بچرخان.'),
          idea: L('Find all four white edges first, then solve them in the order that needs the fewest turns.', 'اول هر چهار لبه‌ی سفید را پیدا کن، بعد به ترتیبی حل کن که کمترین چرخش را بخواهد.'),
          doThis: L('Scrambled cube: look first, then build the white cross.', 'مکعبِ به‌هم‌ریخته: اول نگاه کن، بعد صلیبِ سفید را بساز.'),
          scramble: true,
          goal: { kind: 'pieces', pieces: ['DF', 'DR', 'DB', 'DL'] },
        },
        {
          id: 'two-look-oll',
          title: L('The yellow face in two looks', 'وجهِ زرد در دو نگاه'),
          simin: L('First the edges, then the corners. Two algorithms, not fifty-seven.', 'اول لبه‌ها، بعد گوشه‌ها. دو الگوریتم، نه پنجاه‌وهفت‌تا.'),
          why: L(
            'There are 57 ways the last layer can be turned the wrong way up, and speedcubers who know all 57 finish the face in one algorithm. You do not need that. Split the job: one algorithm makes the yellow cross (edges), a second one turns the corners up. You already know both from the beginner method. Two looks cost a few extra moves and save fifty-five algorithms, which is a trade almost everyone should take first.',
            'لایه‌ی آخر ۵۷ حالتِ وارونگی دارد و کسی که هر ۵۷ را بلد است وجه را با یک الگوریتم تمام می‌کند. تو به آن نیاز نداری. کار را دو تکه کن: یک الگوریتم صلیبِ زرد (لبه‌ها) را می‌سازد و دومی گوشه‌ها را رو می‌کند. هر دو را از روشِ مبتدی بلدی. دو نگاه چند حرکتِ اضافه خرج دارد و پنجاه‌وپنج الگوریتم صرفه‌جویی می‌کند؛ معامله‌ای که تقریباً همه باید اول قبول کنند.'),
          idea: L('Yellow cross first with F R U R′ U′ F′, then the corners with Sune, repeated if needed.', 'اول صلیبِ زرد با F R U R′ U′ F′ و بعد گوشه‌ها با سونه، در صورتِ نیاز چند بار.'),
          doThis: L('Two layers are done. Make the whole yellow face.', 'دو لایه تمام است. تمامِ وجهِ زرد را درست کن.'),
          setup: "R U R' U R U2 R' F R U R' U' F' U",
          goal: { kind: 'faceUp' },
        },
        {
          id: 'two-look-pll',
          title: L('The last layer in two looks', 'لایه‌ی آخر در دو نگاه'),
          simin: L('Corners into their homes, then the edges around them.', 'اول گوشه‌ها سرِ جایشان، بعد لبه‌ها دورِ آن‌ها.'),
          why: L(
            'Now every piece of the last layer is the right way up but in the wrong place. There are 21 full cases; in two looks there are only two to know, and you met both as three-cycles: one moves three corners, one moves three edges. Corners go first: once the corners are home, the whole top layer is lined up with the rest of the cube, and the edge ring only has to bring the edges to meet them. The faster corner algorithms speedcubers use also shuffle edges, so edges first would be wasted work.',
            'حالا هر قطعه‌ی لایه‌ی آخر درست‌رو است ولی جایش غلط است. ۲۱ حالتِ کامل وجود دارد؛ در دو نگاه فقط دو تا را باید بلد باشی و هر دو را به‌صورتِ چرخه‌ی سه‌تایی دیده‌ای: یکی سه گوشه را جابه‌جا می‌کند و یکی سه لبه را. اول گوشه‌ها: وقتی گوشه‌ها سرِ جایشان باشند، کلِ لایه‌ی بالا با بقیه‌ی مکعب هم‌راستاست و حلقه‌ی لبه فقط باید لبه‌ها را کنارشان بیاورد. الگوریتم‌های سریع‌ترِ گوشه که سرعت‌کارها می‌زنند لبه‌ها را هم به‌هم می‌ریزند، پس اگر اول لبه‌ها را درست کنی، کارت هدر می‌رود.'),
          idea: L('Corners first (three-cycle), then edges (three-cycle). Each one may need a U turn before it.', 'اول گوشه‌ها (چرخه‌ی سه‌تایی)، بعد لبه‌ها (چرخه‌ی سه‌تایی). پیش از هرکدام شاید یک چرخشِ U لازم باشد.'),
          doThis: L('The yellow face is up, but most pieces are in the wrong place. Finish the cube.', 'وجهِ زرد بالاست، ولی بیشترِ قطعه‌ها جای اشتباه‌اند. مکعب را تمام کن.'),
          setup: "R' F R' B2 R F' R' B2 R2 U R U' R U R U R U' R' U' R2",
          goal: { kind: 'solved' },
        },
        {
          id: 'lookahead',
          title: L('Looking ahead', 'نگاهِ جلوتر'),
          simin: L('Turn slower, pause less. That is the whole secret.', 'آرام‌تر بچرخان، کمتر مکث کن. تمامِ رازش همین است.'),
          why: L(
            'Watch a beginner and a speedcuber side by side and the beginner\'s hands often move just as fast. The difference is the pauses. A beginner turns, stops, hunts for the next piece, turns again. A speedcuber is already watching the next pair while finishing this one, so the cube never stops. The way to learn it feels backwards: turn deliberately slowly, and do not let yourself stop. Speed comes from removing the gaps, not from faster fingers.',
            'یک مبتدی و یک سرعت‌کار را کنارِ هم ببین؛ اغلب دست‌های مبتدی هم به همان تندی حرکت می‌کند. فرق در مکث‌هاست. مبتدی می‌چرخاند، می‌ایستد، دنبالِ قطعه‌ی بعدی می‌گردد و باز می‌چرخاند. سرعت‌کار همین‌طور که این جفت را تمام می‌کند جفتِ بعدی را می‌پاید، پس مکعب هیچ‌وقت نمی‌ایستد. راهِ یادگیری‌اش وارونه به نظر می‌رسد: عمداً آرام بچرخان و نگذار دستت بایستد. سرعت از حذفِ فاصله‌ها می‌آید، نه از انگشتِ تندتر.'),
          idea: L('While your hands finish one pair, your eyes find the next one.', 'تا دستت یک جفت را تمام می‌کند، چشمت جفتِ بعدی را پیدا کند.'),
          doThis: L('Solve the first two layers from a scramble without stopping between pieces.', 'دو لایه‌ی اول را از حالتِ به‌هم‌ریخته، بدون مکث بینِ قطعه‌ها حل کن.'),
          scramble: true,
          goal: { kind: 'pieces', pieces: ['DF', 'DR', 'DB', 'DL', 'DFR', 'DRB', 'DBL', 'DLF', 'FR', 'RB', 'BL', 'LF'] },
        },
        {
          id: 'roux',
          title: L('Blocks instead of layers', 'بلوک به‌جای لایه'),
          simin: L('Another road up the same mountain.', 'راهی دیگر به بالای همان کوه.'),
          why: L(
            'Roux builds two 1x2x3 blocks on the left and right, then fixes the corners on top, then finishes the last six edges using only M and U turns. It uses far fewer memorized algorithms and far more looking, which some people find much more natural than learning cases. There is no single right method: layers, blocks and corners-first all solve the same cube.',
            'روشِ روو دو بلوکِ ۱×۲×۳ در چپ و راست می‌سازد، بعد گوشه‌های بالا را درست می‌کند و آخر شش لبه‌ی باقی‌مانده را فقط با چرخش‌های M و U تمام می‌کند. الگوریتمِ حفظی‌اش خیلی کمتر است و نگاه‌کردنش خیلی بیشتر، و بعضی‌ها این را طبیعی‌تر می‌دانند. روشِ درستِ یکتا وجود ندارد: لایه‌ای، بلوکی و گوشه-اول، هر سه همین مکعب را حل می‌کنند.'),
          idea: L('Build a 1x2x3 block on the left: three edges and two corners that already belong together.', 'یک بلوکِ ۱×۲×۳ در چپ بساز: سه لبه و دو گوشه که از قبل به هم تعلق دارند.'),
          doThis: L('Try the first block from a scramble.', 'بلوکِ اول را از یک حالتِ به‌هم‌ریخته امتحان کن.'),
          setup: "B' U B U2 F U' F' U L2 U'",
          coachPlan: [
            { stage: 'block', piece: 'DL', moves: "U L2" },
            { stage: 'block', piece: 'DLF', moves: "U' F U F'" },
            { stage: 'block', piece: 'DBL', moves: "y'" },
            { stage: 'block', piece: 'DBL', moves: "U2 L' U' L" },
          ],
          goal: { kind: 'pieces', pieces: ['DL', 'LF', 'BL', 'DLF', 'DBL'] },
        },
      ],
    },
  ];

  const LESSONS = CHAPTERS.flatMap((ch) => ch.lessons.map((l) => ({ ...l, chapter: ch.id, chapterTitle: ch.title })));
  CQ.COURSE = { CHAPTERS, LESSONS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
