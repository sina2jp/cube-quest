/* Cube Quest - one picture for every lesson's "Why it works". A picture is a small cube you step through:
   `setup` makes the position, `groups` are the moves in named chunks, `track` says which pieces stay bright,
   and `caps` are the captions, each shown from a given number of moves on. %n in a caption is the number of
   pieces out of place at that moment. Every sequence here is checked by tests/figs.js against the cube model.
   Plain <script>: sets window.CQ.FIGS and window.CQ.MOVE_DESC. */
(function (root) {
  'use strict';
  const CQ = (root.CQ = root.CQ || {});
  const L = (en, fa) => ({ en, fa });
  const TRIG = "R U R' U'";
  const INSERT = "U R U' R' U' F' U F";
  const APERM = "R' F R' B2 R F' R' B2 R2";
  const UPERM = "R U' R U R U R U' R' U' R2";
  const SUNE = "R U R' U R U2 R'";
  const inv = (seq) => seq.trim().split(/\s+/).reverse().map((m) => (m.endsWith("'") ? m.slice(0, -1) : m.endsWith('2') ? m : m + "'")).join(' ');
  const PURPLE = '#b48cff', CY = '#35d6ff', GO = '#f4a922', GR = '#8ad7a0';
  const TOP = ['UF', 'UR', 'UB', 'UL', 'UFR', 'URB', 'UBL', 'ULF'];
  const TOP_E = ['UF', 'UR', 'UB', 'UL'], TOP_C = ['UFR', 'URB', 'UBL', 'ULF'];
  const isKind = (n) => (c) => c.home.filter((v) => v).length === n;

  const MOVE_DESC = {
    U: L('U: the top layer turns so the front goes to the left.', 'U: لایه‌ی بالا می‌چرخد و جلو به چپ می‌رود.'),
    "U'": L('U′: the top turns the other way, so the front goes to the right.', 'U′: بالا برعکس می‌چرخد و جلو به راست می‌رود.'),
    U2: L('U2: half a turn of the top layer.', 'U2: نیم‌دورِ لایه‌ی بالا.'),
    D: L('D: the bottom layer turns so the front goes to the right.', 'D: لایه‌ی پایین می‌چرخد و جلو به راست می‌رود.'),
    "D'": L('D′: the bottom turns the other way, so the front goes to the left.', 'D′: پایین برعکس می‌چرخد و جلو به چپ می‌رود.'),
    D2: L('D2: half a turn of the bottom layer.', 'D2: نیم‌دورِ لایه‌ی پایین.'),
    F: L('F: the front face turns clockwise, like a steering wheel turning right.', 'F: وجهِ جلو در جهتِ ساعت می‌چرخد، مثلِ فرمانی که به راست می‌پیچد.'),
    "F'": L('F′: the front face turns counterclockwise, like a steering wheel turning left.', 'F′: وجهِ جلو خلافِ ساعت می‌چرخد، مثلِ فرمانی که به چپ می‌پیچد.'),
    F2: L('F2: half a turn of the front face.', 'F2: نیم‌دورِ وجهِ جلو.'),
    B: L('B: the back face turns. Seen from the front, its top row goes to the left.', 'B: وجهِ پشت می‌چرخد. از جلو که ببینی، ردیفِ بالایش به چپ می‌رود.'),
    "B'": L('B′: the back face turns the other way. Seen from the front, its top row goes to the right.', 'B′: پشت برعکس می‌چرخد. از جلو، ردیفِ بالایش به راست می‌رود.'),
    B2: L('B2: half a turn of the back face.', 'B2: نیم‌دورِ وجهِ پشت.'),
    R: L('R: the right side turns so its front goes up and away from you.', 'R: سمتِ راست می‌چرخد و جلویش بالا می‌رود و از تو دور می‌شود.'),
    "R'": L('R′: the right side turns toward you: its top comes down to the front.', 'R′: سمتِ راست به طرفِ تو می‌چرخد و بالایش به جلو پایین می‌آید.'),
    R2: L('R2: half a turn of the right side.', 'R2: نیم‌دورِ سمتِ راست.'),
    L: L('L: the left side turns so its top comes toward you.', 'L: سمتِ چپ می‌چرخد و بالایش به طرفِ تو می‌آید.'),
    "L'": L('L′: the left side turns so its front goes up and away from you.', 'L′: سمتِ چپ می‌چرخد و جلویش بالا می‌رود و از تو دور می‌شود.'),
    L2: L('L2: half a turn of the left side.', 'L2: نیم‌دورِ سمتِ چپ.'),
  };

  const FIGS = {
    pieces: {
      view: 'iso', seq: 'R', focus: [
        { label: L('6 centers', '۶ مرکز'), pick: isKind(1) },
        { label: L('12 edges', '۱۲ لبه'), pick: isKind(2) },
        { label: L('8 corners', '۸ گوشه'), pick: isKind(3) },
      ],
      caps: [
        [0, L('Tap a kind to light it up. ▶ turns the right side.', 'روی یک جور بزن تا روشن شود. ▶ سمتِ راست را می‌چرخاند.')],
        [1, L('Corners stay corners. The center only spins.', 'گوشه گوشه می‌ماند. مرکز فقط دورِ خودش می‌چرخد.')],
      ],
    },
    letters: { kind: 'letters', desc: MOVE_DESC },
    luck: {
      view: 'iso', groups: [{ moves: TRIG }], track: 'now', count: true,
      caps: [
        [0, L('Solved. Press ▶.', 'حل‌شده. ▶ را بزن.')],
        [1, L('1 turn: %n pieces moved.', '۱ چرخش: %n قطعه جابه‌جا.')],
        [2, L('2 turns: %n moved.', '۲ چرخش: %n جابه‌جا.')],
        [4, L('Undo in order: only %n stay changed. That is an algorithm.', 'به ترتیب برگردان: فقط %n عوض می‌مانند. این یعنی الگوریتم.')],
      ],
    },
    'cross-why': {
      view: 'iso', setup: 'F2 U', seq: "U' F2", track: ['DF'],
      caps: [
        [0, L('The white–green edge is on top, but it is not above the green center.', 'لبه‌ی سفید–سبز بالاست، ولی بالای مرکزِ سبز نیست.')],
        [1, L('Spin the top: now green sits right above green.', 'بالا را بچرخان: حالا سبز درست بالای سبز است.')],
        [2, L('F2 drops it straight down. White meets white, green meets green: home.', 'F2 آن را صاف پایین می‌آورد. سفید کنارِ سفید، سبز کنارِ سبز: خانه.')],
      ],
    },
    'cross-four': {
      view: 'iso', setup: "R2 F' U F' U' R2", groups: [
        { moves: 'R2', label: L('Back up', 'برگرد بالا'), color: PURPLE },
        { moves: 'U', label: L('Line up', 'هم‌راستا کن'), color: CY },
        { moves: 'F2', label: L('Drop in', 'بینداز پایین'), color: GR },
        { moves: "F' U' F", label: L('Lift it out', 'بیرونش بیاور'), color: PURPLE },
        { moves: 'R2', label: L('Drop in', 'بینداز پایین'), color: GR },
      ], track: ['DF', 'DR'],
      caps: [
        [0, L('The green edge is at the bottom, but in orange’s slot. Wrong home.', 'لبه‌ی سبز پایین است، ولی در جای نارنجی. خانه‌ی اشتباه.')],
        [1, L('Two turns of that side send it back up to the top.', 'دو چرخشِ همان طرف آن را به بالا برمی‌گرداند.')],
        [2, L('Spin the top until it is above green.', 'بالا را بچرخان تا بالای سبز بیاید.')],
        [3, L('Now drop it in properly. Going backward first was the fast way forward.', 'حالا درست بیندازش پایین. اول عقب‌رفتن، راهِ سریعِ جلورفتن بود.')],
        [4, L('F′ lifts the white–orange edge to the top, white side up. Green comes up for a moment too.', 'F′ لبه‌ی سفید–نارنجی را با سفیدِ رو به بالا بالا می‌آورد. سبز هم یک لحظه بالا می‌آید.')],
        [5, L('Turn the top: now it sits over its own center.', 'بالا را بچرخان: حالا بالای مرکزِ خودش است.')],
        [6, L('Turn the front back: green is home again.', 'جلو را برگردان: سبز دوباره سرِ خانه است.')],
        [7, L('R2 drops it in. Both edges are home!', 'R2 آن را پایین می‌اندازد. هر دو لبه به خانه رسیدند!')],
      ],
    },
    trigger: {
      view: 'iso', setup: inv(TRIG), groups: [{ moves: TRIG, label: L('Trigger', 'ماشه'), color: CY }],
      track: ['DFR'],
      caps: [
        [0, L('The white corner is on top, above its gap. Watch the front-right slot.', 'گوشه‌ی سفید بالاست، بالای جای خالی‌اش. گوشه‌ی جلو–راست را نگاه کن.')],
        [1, L('R lifts the slot up to the top.', 'R جای خالی را بالا می‌آورد.')],
        [2, L('U carries the pieces up there along.', 'U قطعه‌های آن بالا را با خودش می‌برد.')],
        [3, L('R′ takes the slot back down, with a new passenger.', 'R′ جا را پایین برمی‌گرداند، با یک مسافرِ تازه.')],
        [4, L('U′ tidies the top. Home, white side down! One pass did it this time; sometimes it takes three or five.', 'U′ بالا را مرتب می‌کند. رسید خانه، سفید پایین! این بار یک دور بس بود؛ گاهی سه یا پنج دور لازم است.')],
      ],
    },
    'trigger-why': {
      view: 'iso', groups: [1, 2, 3, 4, 5, 6].map((i) => ({ moves: TRIG, label: L(String(i), '۱۲۳۴۵۶'[i - 1]), color: i % 2 ? CY : GO })),
      track: ['DFR'], count: true, speed: 450,
      // "Do it with me" has no trigger by hand: two guesses and a warm-up (the top all the way around, a merry-go-round, as two
      // half turns, so the path never passes its start before the end). The six runs are the kid's own Runs after it.
      // Round 3: the top, not the right side, so the first screen's white dot is not lesson 6's; the half-way cube gets
      // its own line, and the "Back to solved" guess waits until the cube is home again (asks below).
      guide: { moves: 'U2 U2', caps: { U2: L('Halfway around: the top looks mixed up. Keep going!', 'نصفِ راه: بالا به‌هم‌ریخته به نظر می‌رسد. ادامه بده!') } },
      caps: [
        [0, L('Solved. Press ▶: the trigger runs six times in a row.', 'حل‌شده. ▶ را بزن: ماشه شش بار پشتِ سرِ هم اجرا می‌شود.')],
        [4, L('One run: the white corner is lifted out to the top.', 'یک اجرا: گوشه‌ی سفید بالا آمد.')],
        [8, L('Two runs: it drops back in, turned a third of a turn.', 'دو اجرا: برگشت سرِ جایش، ولی یک‌سومِ دور چرخیده.')],
        [12, L('Three runs: out again. %n pieces are out of place.', 'سه اجرا: باز بیرون. %n قطعه جابه‌جاست.')],
        [16, L('Four runs: back in, turned the other way.', 'چهار اجرا: باز سرِ جایش، این بار آن‌طرفی چرخیده.')],
        [20, L('Five runs: out once more. It cannot wander forever.', 'پنج اجرا: یک بارِ دیگر بیرون. تا ابد نمی‌تواند پرسه بزند.')],
        [24, L('Six runs: the corner and every other piece are home.', 'شش اجرا: گوشه و همه‌ی قطعه‌های دیگر به خانه رسیدند.')],
      ],
    },
    'first-four': {
      // the last corner waits on top, away from its slot at the back-right: line it up, turn the whole cube so the slot
      // is at the front-right, then the same trigger (the hints show the same three steps, and do not turn back)
      view: 'iso', setup: `y ${inv(TRIG)} y' U'`, groups: [
        { moves: 'U', label: L('Line it up', 'هم‌راستا کن'), color: GO },
        { moves: 'y', label: L('Turn the whole cube', 'کلِ مکعب را بچرخان'), color: PURPLE },
        { moves: TRIG, label: L('Same trigger', 'همان ماشه'), color: CY },
      ], track: ['DFR', 'DRB', 'DBL', 'DLF'],
      caps: [
        [0, L('Three corners are home. The last one waits on top, but its slot is at the back.', 'سه گوشه سرِ جایشان‌اند. آخری بالا منتظر است، ولی خانه‌اش پشت است.')],
        [1, L('Lined up: it sits right above its slot.', 'هم‌راستا شد: درست بالای خانه‌اش نشسته.')],
        [2, L('Now the slot is at the front-right, where the trigger works.', 'حالا خانه جلو–راست است، همان‌جا که ماشه کار می‌کند.')],
        [6, L('Home! Turn the whole cube, and one trigger fills every slot.', 'رسید خانه! کلِ مکعب را بچرخان، یک ماشه همه‌ی جاها را پر می‌کند.')],
      ],
    },
    insert: {
      view: 'iso', setup: inv(INSERT), groups: [
        { moves: "U R U' R'", label: L('Open the slot', 'جا را باز کن'), color: CY },
        { moves: "U' F' U F", label: L('Close it', 'ببندش'), color: GO },
      ], track: ['FR', 'DFR'],
      caps: [
        [0, L('The edge waits on top. Its front color already matches the front center.', 'لبه بالا منتظر است. رنگِ جلویش با مرکزِ جلو جور است.')],
        [4, L('First half: the edge moved away and the slot opened. The corner was borrowed.', 'نیمه‌ی اول: لبه کنار رفت و جا باز شد. گوشه قرض گرفته شد.')],
        [8, L('Second half: the same trigger from the other side closes the slot and pays the corner back.', 'نیمه‌ی دوم: همان ماشه از طرفِ دیگر جا را می‌بندد و گوشه را پس می‌دهد.')],
      ],
    },
    'insert-stuck': {
      // round 3: "Do it with me" pops the stuck edge out by hand once and lines it up (9 moves, was 17); putting it in,
      // and the whole two-edge puzzle after it, is done with Run in the practice
      view: 'iso', setup: `${INSERT} U2 ${INSERT}`, groups: [
        { moves: INSERT, label: L('Pop it out', 'بیرونش بیاور'), color: PURPLE },
        { moves: 'U2', label: L('Line it up', 'هم‌راستا کن'), color: CY },
      ], track: ['FR'],
      caps: [
        [0, L('The edge is in its slot, but the wrong way around. You cannot flip it in place.', 'لبه سرِ جایش است، ولی برعکس. نمی‌شود همان‌جا برش گرداند.')],
        [8, L('Insert any edge into that slot: the stuck one pops up to the top.', 'هر لبه‌ای را در آن جا بگذار: لبه‌ی گیرکرده بالا می‌پرد.')],
        [9, L('Lined up: an ordinary top edge now. One more insert puts it in.', 'هم‌راستا شد: حالا یک لبه‌ی معمولیِ بالاست. یک درجِ دیگر جایش می‌اندازد.')],
      ],
    },
    'yellow-cross': {
      view: 'top', setup: "F R U R' U' F' F R U R' U' F'", groups: [
        { moves: 'F', label: L('Set up', 'آماده کن'), color: PURPLE },
        { moves: TRIG, label: L('Trigger', 'ماشه'), color: CY },
        { moves: "F'", label: L('Undo set-up', 'برگردان'), color: PURPLE },
      ], track: TOP_E,
      caps: [
        [0, L('Seen from above: a yellow line across the top.', 'از بالا: یک خطِ زرد روی بالا.')],
        [1, L('F tips the top edges into the trigger’s reach.', 'F لبه‌های بالا را به دسترسِ ماشه می‌برد.')],
        [5, L('The trigger flips them.', 'ماشه آن‌ها را برمی‌گرداند.')],
        [6, L('F′ puts the face back. Yellow cross!', 'F′ وجه را برمی‌گرداند. صلیبِ زرد!')],
      ],
    },
    sune: {
      view: 'top', setup: `${SUNE} U ${SUNE}`, groups: [
        { moves: SUNE, label: L('Sune', 'سونه'), color: CY },
        { moves: "U'", label: L('Turn top', 'بالا را بچرخان'), color: PURPLE },
        { moves: SUNE, label: L('Sune again', 'باز سونه'), color: CY },
      ], track: TOP_C,
      caps: [
        [0, L('Cross done, no yellow corner up. The front-left corner shows yellow on its left: Sune from here.', 'صلیب آماده است و هیچ گوشه‌ای زرد-رو نیست. گوشه‌ی جلو-چپ زردش را در چپ نشان می‌دهد: از همین‌جا سونه.')],
        [7, L('One Sune twisted the corners: more yellow is up.', 'یک سونه گوشه‌ها را پیچاند: زردِ بیشتری بالاست.')],
        [8, L('Turn the top so the one yellow corner sits front-left.', 'بالا را بچرخان تا تنها گوشه‌ی زرد جلو-چپ بنشیند.')],
        [15, L('All yellow. Twists always come in balanced sets: never just one corner.', 'همه زرد. پیچ‌ها همیشه متعادل‌اند: هیچ‌وقت فقط یک گوشه نمی‌پیچد.')],
      ],
    },
    'corners-3cycle': {
      view: 'top', setup: inv(APERM), seq: APERM, track: TOP_C, arrows: 'home',
      caps: [
        [0, L('Three corners are in each other’s spots. The arrows show where each one must go.', 'سه گوشه جای هم‌اند. فلش‌ها نشان می‌دهند هرکدام باید کجا برود.')],
        [9, L('One run: all three went around the ring together. Nothing else changed.', 'یک بار: هر سه با هم دورِ حلقه رفتند. چیزِ دیگری عوض نشد.')],
      ],
    },
    'edges-3cycle': {
      view: 'top', setup: inv(UPERM), seq: UPERM, track: TOP_E, arrows: 'home',
      caps: [
        [0, L('Three edges are in each other’s spots. Follow the arrows: a ring of three.', 'سه لبه جای هم‌اند. فلش‌ها را دنبال کن: یک حلقه‌ی سه‌تایی.')],
        [11, L('Around they go, and the cube is solved.', 'دور می‌زنند، و مکعب حل می‌شود.')],
      ],
    },
    'full-solve': {
      view: 'iso', coarse: true, setup: "U' R B D' F2 L' U D' F L' U' L' D' F U' B2 D R' U2 L2", groups: [
        { label: L('1 Cross', '۱ صلیب'), moves: "U2 R' F R L2 U2 R2 B2 L' U' F' L F", color: CY },
        { label: L('2 Corners', '۲ گوشه‌ها'), moves: "R U R' U' R U R' U' R U R' U' B U B' U' B U B' L U L' U' F U F' U' F U F' U' F U F' U'", color: GO },
        { label: L('3 Middle', '۳ میانه'), moves: "U L U' L' U' B' U B2 U' B' U' R' U R U2 L U' L' U' B' U B U2 F U' F' U' L' U L", color: GR },
        { label: L('4 Yellow cross', '۴ صلیبِ زرد'), moves: "F R U R' U' F'", color: PURPLE },
        { label: L('5 Yellow face', '۵ وجهِ زرد'), moves: "U R U R' U R U2 R' U' R U R' U R U2 R'", color: CY },
        { label: L('6 Corner ring', '۶ حلقه‌ی گوشه'), moves: APERM, color: GO },
        { label: L('7 Edge ring', '۷ حلقه‌ی لبه'), moves: `${UPERM} U' ${UPERM} U`, color: GR },
      ],
      caps: [
        [0, L('A scrambled cube. Tap a stage to jump to the end of it.', 'یک مکعبِ به‌هم‌ریخته. روی یک مرحله بزن تا به آخرش بپری.')],
        [13, L('Stage 1: the white cross, underneath.', 'مرحله‌ی ۱: صلیبِ سفید، زیر.')],
        [48, L('Stage 2: the whole first layer.', 'مرحله‌ی ۲: کلِ لایه‌ی اول.')],
        [78, L('Stage 3: two layers. Only the top is left.', 'مرحله‌ی ۳: دو لایه. فقط بالا مانده.')],
        [84, L('Stage 4: yellow cross on top.', 'مرحله‌ی ۴: صلیبِ زرد بالا.')],
        [100, L('Stage 5: the whole top is yellow.', 'مرحله‌ی ۵: کلِ بالا زرد است.')],
        [109, L('Stage 6: corners in their own corners.', 'مرحله‌ی ۶: گوشه‌ها سرِ جای خودشان.')],
        [133, L('Stage 7: solved. Seven stages, six sequences.', 'مرحله‌ی ۷: حل شد. هفت مرحله، شش دنباله.')],
      ],
    },
    commutator: {
      view: 'iso', groups: [
        { moves: 'R', label: L('A', 'A'), color: CY }, { moves: 'U', label: L('B', 'B'), color: GO },
        { moves: "R'", label: L('A′', 'A′'), color: CY }, { moves: "U'", label: L('B′', 'B′'), color: GO },
      ], track: 'now', count: true,
      caps: [
        [0, L('A is R, B is U. The two layers share only the three pieces at top-right.', 'A یعنی R و B یعنی U. این دو لایه فقط سه قطعه‌ی بالا–راست را مشترک دارند.')],
        [2, L('A then B: %n pieces out of place.', 'A و بعد B: %n قطعه جابه‌جا.')],
        [4, L('Undo A, undo B: everything outside the overlap went home. Only %n changed.', 'A را برگردان، B را برگردان: هرچه بیرونِ اشتراک بود برگشت. فقط %n تا عوض شد.')],
      ],
    },
    conjugate: {
      view: 'top', groups: [
        { moves: 'F', label: L('Set up', 'آماده کن'), color: PURPLE },
        { moves: TRIG, label: L('Act', 'کار'), color: CY },
        { moves: "F'", label: L('Undo set-up', 'برگردان'), color: PURPLE },
      ], track: 'now',
      caps: [
        [0, L('Seen from above. Press ▶.', 'از بالا. ▶ را بزن.')],
        [1, L('F carries top pieces around to where the trigger works.', 'F قطعه‌های بالا را به جایی می‌برد که ماشه کار می‌کند.')],
        [5, L('The trigger does its usual job, but on those pieces.', 'ماشه کارِ همیشگی‌اش را می‌کند، ولی روی همان قطعه‌ها.')],
        [6, L('F′ puts the front back. Same tool, aimed somewhere new.', 'F′ جلو را برمی‌گرداند. همان ابزار، به جای تازه نشانه رفته.')],
      ],
    },
    parity: {
      view: 'top', seq: 'U', track: TOP, arrows: 'went',
      caps: [
        [0, L('Watch the top layer and press ▶.', 'لایه‌ی بالا را نگاه کن و ▶ را بزن.')],
        [1, L('One turn moves a ring of 4 edges and a ring of 4 corners, always together. So two pieces can never swap alone.', 'هر چرخش یک حلقه‌ی ۴تاییِ لبه و یک حلقه‌ی ۴تاییِ گوشه را با هم جابه‌جا می‌کند. پس دو قطعه هیچ‌وقت تنها جابه‌جا نمی‌شوند.')],
      ],
    },
    pictures: {
      view: 'iso', groups: [1, 2, 3, 4].map((i) => ({ moves: 'U', color: i % 2 ? CY : GO })), track: ['U', 'F', 'R'], centreMarks: true,
      caps: [
        [0, L('The little arrows show which way each center’s picture points.', 'فلش‌های کوچک نشان می‌دهند تصویرِ هر مرکز به کدام طرف است.')],
        [1, L('After U the top center is sideways. On a plain cube you would never see that.', 'بعد از U مرکزِ بالا کج شده. روی مکعبِ ساده هیچ‌وقت دیده نمی‌شود.')],
        [4, L('Four turns: upright again. On a picture cube, centers have to finish upright too.', 'چهار چرخش: دوباره صاف. روی مکعبِ تصویری مرکزها هم باید صاف تمام شوند.')],
      ],
    },
    f2l: {
      view: 'iso', setup: "R U R' U' R U' R'", groups: [
        { moves: "R U R'", label: L('Join the pair', 'جفت کن'), color: CY },
        { moves: "U R U' R'", label: L('Drop it in', 'بینداز تو'), color: GR },
      ], track: ['DFR', 'FR'],
      caps: [
        [0, L('The white corner and its edge are both on top, apart.', 'گوشه‌ی سفید و لبه‌اش هر دو بالایند، جدا از هم.')],
        [3, L('R U R′ joins them into one block.', 'R U R′ آن‌ها را یک تکه می‌کند.')],
        [7, L('U R U′ R′ drops the pair in together. Two jobs for the price of one.', 'U R U′ R′ جفت را با هم جا می‌اندازد. دو کار به قیمتِ یکی.')],
      ],
    },
    'cross-plan': {
      view: 'iso', setup: "U' R B D' F2 L' U D' F L' U' L' D' F U' B2 D R' U2 L2", seq: "U2 R' F R L2 U2 R2 B2 L' U' F' L F", track: ['DF', 'DR', 'DB', 'DL'], speed: 500,
      caps: [
        [0, L('Only the four white edges are bright. Find all four before you turn anything.', 'فقط چهار لبه‌ی سفید روشن‌اند. قبل از هر چرخشی هر چهار تا را پیدا کن.')],
        [13, L('Cross done in 13 turns, with no stops to look. The looking happened first.', 'صلیب با ۱۳ چرخش، بی‌توقف برای نگاه‌کردن. نگاه اول انجام شد.')],
      ],
    },
    'two-look-oll': {
      view: 'top', setup: "R U R' U R U2 R' F R U R' U' F' U", groups: [
        { moves: "U' F R U R' U' F'", label: L('Look 1a', 'نگاهِ ۱الف'), color: PURPLE },
        { moves: "F R U R' U' F'", label: L('Look 1b', 'نگاهِ ۱ب'), color: PURPLE },
        { moves: "U R U R' U R U2 R'", label: L('Look 2', 'نگاهِ ۲'), color: CY },
      ], track: TOP,
      caps: [
        [0, L('Seen from above. First job: only the edges.', 'از بالا. کارِ اول: فقط لبه‌ها.')],
        [13, L('Look 1 done: yellow cross. Corners next.', 'نگاهِ ۱ تمام: صلیبِ زرد. حالا گوشه‌ها.')],
        [21, L('Look 2 done: all yellow, with two algorithms you already knew.', 'نگاهِ ۲ تمام: همه زرد، با دو الگوریتمی که بلد بودی.')],
      ],
    },
    'two-look-pll': {
      view: 'top', setup: `${APERM} U ${UPERM}`, groups: [
        { moves: `U2 ${APERM} U'`, label: L('Corners first', 'اول گوشه‌ها'), color: GO },
        { moves: UPERM, label: L('Then edges', 'بعد لبه‌ها'), color: CY },
      ], track: TOP, arrows: 'home',
      caps: [
        [0, L('All yellow on top, but most pieces are in the wrong place. Arrows show where each belongs.', 'بالا همه زرد است، ولی بیشترِ قطعه‌ها جای اشتباه‌اند. فلش‌ها جای هر قطعه را نشان می‌دهند.')],
        [11, L('Corners home: the top layer now lines up with the rest of the cube.', 'گوشه‌ها رسیدند: حالا لایه‌ی بالا با بقیه‌ی مکعب هم‌راستاست.')],
        [22, L('The edge ring leaves corners alone. Solved.', 'حلقه‌ی لبه به گوشه‌ها دست نمی‌زند. حل شد.')],
      ],
    },
    lookahead: {
      kind: 'timeline',
      rows: [L('Turn, stop, hunt, turn', 'بچرخان، بایست، بگرد، بچرخان'), L('Slower hands, no stops', 'دستِ آرام‌تر، بی‌توقف')],
      slider: L('Hunting time per pair', 'زمانِ گشتن برای هر جفت'),
      cap: L('Move the slider. The gold row loses to the blue one as soon as you pause, even though its hands are faster.', 'نوار را تکان بده. ردیفِ طلایی به‌محضِ مکث از آبی عقب می‌افتد، با اینکه دست‌هایش تندترند.'),
    },
    roux: {
      view: 'isoL', setup: "B' U B U2 F U' F' U L2 U'", groups: [
        { moves: 'U L2', label: L('Edge', 'لبه'), color: CY },
        { moves: "U' F U F'", label: L('Front pair', 'جفتِ جلو'), color: GO },
        { moves: "y'", label: L('Turn the whole cube', 'کلِ مکعب را بچرخان'), color: PURPLE },
        { moves: "U2 L' U' L", label: L('Back pair, now in front', 'جفتِ پشت، حالا جلو'), color: GR },
      ], track: ['DL', 'DLF', 'LF', 'DBL', 'BL'], focusLocked: false, focus: [
        { label: L('1 Left block', '۱ بلوکِ چپ'), pick: (c) => c.home[0] === -1 && c.home[1] <= 0 },
        { label: L('2 Right block', '۲ بلوکِ راست'), pick: (c) => c.home[0] === 1 && c.home[1] <= 0 },
        { label: L('3 Top corners', '۳ گوشه‌های بالا'), pick: (c) => c.home[1] === 1 && c.home.filter((v) => v).length === 3 },
        { label: L('4 Last six edges', '۴ شش لبه‌ی آخر'), pick: (c) => c.home.filter((v) => v).length === 2 && (c.home[0] === 0 || c.home[1] === 1) },
      ],
      caps: [
        [0, L('The 5 block pieces are bright. The bottom-left edge goes first.', '۵ قطعه‌ی بلوک روشن‌اند. اول لبه‌ی پایین-چپ.')],
        [2, L('Edge home. Next, pair the front corner with its edge.', 'لبه رسید. حالا گوشه‌ی جلو را با لبه‌اش جفت کن.')],
        [6, L('Front pair in. Turn the whole cube: the back pair comes to the front.', 'جفتِ جلو نشست. کلِ مکعب را بچرخان: جفتِ پشت می‌آید جلو.')],
        [7, L('Same idea, now at the front-left.', 'همان کار، حالا در جلو-چپ.')],
        [11, L('A 1x2x3 block. Roux builds one on each side, then finishes the rest.', 'یک بلوکِ ۱×۲×۳. روو یکی در هر طرف می‌سازد و بعد بقیه را تمام می‌کند.')],
      ],
    },
  };

  // ---- doing, not just watching ----------------------------------------------------
  // Every picture with moves becomes a walk-through on the big cube: the learner makes each move. These add
  // the parts that are not moves: tap games, the move list for the letters lesson, and "guess first" questions
  // that come just before the move they are about. `a` is the index of the right option.
  const kind = (n) => (c) => c.home.filter((v) => v).length === n;
  FIGS.pieces.guide = {
    taps: [
      { prompt: L('Tap a corner on the big cube.', 'روی مکعبِ بزرگ یک گوشه را بزن.'), pick: kind(3), ok: L('Yes, a corner: 3 colors.', 'آره، گوشه: ۳ رنگ.') },
      { prompt: L('Now tap an edge.', 'حالا یک لبه را بزن.'), pick: kind(2), ok: L('Yes, an edge: 2 colors.', 'آره، لبه: ۲ رنگ.') },
      { prompt: L('Now tap a center.', 'حالا یک مرکز را بزن.'), pick: kind(1), ok: L('Yes, a center: 1 color.', 'آره، مرکز: ۱ رنگ.') },
    ],
    miss: { 3: L('That one has 3 colors: a corner.', 'این ۳ رنگ دارد: گوشه است.'), 2: L('That one has 2 colors: an edge.', 'این ۲ رنگ دارد: لبه است.'), 1: L('That one has 1 color: a center.', 'این ۱ رنگ دارد: مرکز است.') },
  };
  FIGS.pieces.asks = [{ at: 0, q: L('When you turn the right side, where does the green center go?', 'وقتی سمتِ راست را می‌چرخانی، مرکزِ سبز کجا می‌رود؟'), opts: [L('Up to the top', 'بالا'), L('Nowhere, it stays', 'هیچ‌جا، می‌ماند')], a: 1, why: L('Centers never leave their face.', 'مرکزها هیچ‌وقت وجهشان را ترک نمی‌کنند.') }];
  FIGS.letters.guide = { moves: "U R R' F L' D2", caps: MOVE_DESC };
  FIGS.roux.guide = {
    taps: [{ prompt: L('Find the 5 block pieces: each one has red but no yellow (not the center). Tap them.', '۵ قطعه‌ی بلوک را پیدا کن: هرکدام قرمز دارد ولی زرد ندارد (نه مرکز). رویشان بزن.'), pick: (c) => c.home[0] === -1 && c.home[1] <= 0 && c.home.filter((v) => v).length > 1, need: 5, ok: L('That is the whole block.', 'این کلِ بلوک است.') }],
    miss: { 0: L('Not that one: look for red without yellow.', 'این نه: دنبالِ قرمزِ بی‌زرد بگرد.') },
  };
  FIGS.luck.asks = [{ at: 0, q: L('One turn of R. How many pieces move?', 'یک چرخشِ R. چند قطعه جابه‌جا می‌شود؟'), opts: [L('4', '۴'), L('8', '۸'), L('20', '۲۰')], a: 1, why: L('4 corners and 4 edges. The center only spins.', '۴ گوشه و ۴ لبه. مرکز فقط می‌چرخد.') }];
  FIGS['cross-four'].asks = [
    { at: 0, q: L('The green edge is in the wrong bottom slot. What first?', 'لبه‌ی سبز در جای اشتباهِ پایین است. اول چه کنیم؟'), opts: [L('Send it up to the top', 'بفرستش بالا'), L('Twist it where it is', 'همان‌جا بچرخانش')], a: 0, why: L('Back to the top, then down the right way.', 'برگرد بالا، بعد از راهِ درست پایین.') },
    { at: 3, q: L('The white–orange edge is stuck in the middle layer. What first?', 'لبه‌ی سفید–نارنجی در لایه‌ی میانی گیر کرده. اول چه کنیم؟'), opts: [L('Lift it: turn the side next to it, turn the top, turn that side back', 'بالا بیاورش: وجهِ کنارش را بچرخان، بالا را بچرخان، آن وجه را برگردان'), L('Twist it where it is', 'همان‌جا بچرخانش')], a: 0, why: L('Lift it with white facing up. White facing sideways? Turn that side once first: it drops into the middle.', 'با سفیدِ رو به بالا بالا بیاورش. سفیدش به پهلوست؟ اول آن وجه را یک بار بچرخان تا به لایه‌ی میانی برود.') },
  ];
  FIGS.sune.asks = [{ at: 0, q: L('No yellow corner is up. How do you turn the top before Sune?', 'هیچ گوشه‌ای زرد-رو نیست. پیش از سونه بالا را چطور بچرخانی؟'), opts: [L('So the front-left corner shows yellow on its left', 'طوری که گوشه‌ی جلو-چپ زردش را در چپ نشان دهد'), L('Any way at all', 'هر جور شد')], a: 0, why: L('None up: yellow on the left. Two up: yellow facing you. One up: that corner at the front-left.', 'هیچ‌کدام: زرد در چپ. دوتا: زرد رو به تو. یکی: همان گوشه جلو-چپ.') }];
  // round 3: the first guess is about the top (a merry-go-round), not lesson 6's right side. The trigger guess sits after
  // the warm-up's last move (at = 2): it was at 1, so "Back to solved" showed over the half-turned, striped cube. A guess
  // after the last move needs r3-eng's app.js change (asked before the end, cube at rest); without it, it is skipped.
  FIGS['trigger-why'].asks = [
    { at: 0, q: L('Turn the top all the way around, like a merry-go-round. Where does it stop?', 'بالا را مثلِ چرخ‌وفلک یک دورِ کامل بچرخان. کجا می‌ایستد؟'), opts: [L('Back where it started', 'همان جایی که شروع کرد'), L('Somewhere new', 'یک جای تازه')], a: 0, why: L('All the way around brings it home. Two half turns: try it.', 'یک دورِ کامل آن را به خانه برمی‌گرداند. دو نیم‌دور: امتحانش کن.') },
    { at: 2, q: L('Now the trigger: Run it 6 times in a row. What happens?', 'حالا ماشه: ۶ بار پشتِ سرِ هم «اجرا» را بزن. چه می‌شود؟'), opts: [L('A big mess', 'یک به‌هم‌ریختگیِ بزرگ'), L('Back to solved', 'برمی‌گردد به حل‌شده')], a: 1, why: L('A longer ride, but after six runs every piece is home.', 'دورش طولانی‌تر است، ولی بعد از شش اجرا همه‌ی قطعه‌ها سرِ جایشان‌اند.') },
  ];
  // round 3: lesson 9 does the right insert by hand once; its first guess is the left-or-right choice, with the mirror
  FIGS.insert.asks = [
    { at: 0, q: L('Its top color matches the right center. Where does it go?', 'رنگِ بالایش با مرکزِ راست جور است. کجا می‌رود؟'), opts: [L('Down to the right', 'پایین، به راست'), L('Down to the left', 'پایین، به چپ')], a: 0, why: L('Going left would take the mirror move: U′ L′ U L U F U′ F′.', 'برای رفتن به چپ، حرکتِ قرینه لازم است: \u2066U′ L′ U L U F U′ F′\u2069.') },
    { at: 4, q: L('The slot is open. What closes it?', 'جا باز شد. چه چیزی می‌بندش؟'), opts: [L('Its twin on the front: U′ F′ U F', 'دوقلویش روی جلو: U′ F′ U F'), L('Turn the top back', 'بالا را برگردان')], a: 0, why: L('U′ F′ U F closes the slot and gives the corner back.', 'U′ F′ U F جا را می‌بندد و گوشه را پس می‌دهد.') },
  ];
  FIGS['first-four'].asks = [
    { at: 0, q: L('Its slot is at the back. Do you need a new move for it?', 'خانه‌اش پشت است. برایش حرکتِ تازه لازم داری؟'), opts: [L('No: turn the whole cube', 'نه: کلِ مکعب را بچرخان'), L('Yes, a new move', 'آره، یک حرکتِ تازه')], a: 0, why: L('No new move! Line it up, then turn the whole cube.', 'حرکتِ تازه لازم نیست! هم‌راستایش کن، بعد کلِ مکعب را بچرخان.') },
    { at: 2, q: L('Which move puts the corner in now?', 'حالا با کدام حرکت گوشه می‌رود تو؟'), opts: [L('The same trigger, R U R′ U′', 'همان ماشه، R U R′ U′'), L('A new move for this slot', 'یک حرکتِ تازه برای این خانه')], a: 0, why: L('The same trigger. Turn the cube, and one move fills every slot.', 'همان ماشه. مکعب را بچرخان، یک حرکت همه‌ی جاها را پر می‌کند.') },
  ];
  FIGS['insert-stuck'].asks = [
    { at: 0, q: L('The edge is in its slot but flipped. Fastest fix?', 'لبه سرِ جایش است ولی برعکس. سریع‌ترین راه؟'), opts: [L('Pop it out, put it back in', 'بیرونش بیاور، دوباره بگذار'), L('Turn it in place', 'همان‌جا بچرخانش')], a: 0, why: L('It cannot flip in place. Do the insert once: the stuck edge pops up.', 'همان‌جا برنمی‌گردد. یک بار درج را بزن: لبه‌ی گیرکرده بالا می‌پرد.') },
    { at: 8, q: L('It popped up! What now?', 'بالا پرید! حالا چه؟'), opts: [L('Line it up, then insert it', 'هم‌راستایش کن، بعد جایش بینداز'), L('Pop it again', 'دوباره بیرونش بیاور')], a: 0, why: L('It is an ordinary top edge now: line it up, then insert it.', 'حالا یک لبه‌ی معمولیِ بالاست: هم‌راستایش کن، بعد جایش بینداز.') },
  ];
  FIGS['corners-3cycle'].asks = [{ at: 0, q: L('How many corners will this sequence move?', 'این دنباله چند گوشه را جابه‌جا می‌کند؟'), opts: [L('2', '۲'), L('3', '۳'), L('4', '۴')], a: 1, why: L('A ring of three. Two alone is impossible.', 'یک حلقه‌ی سه‌تایی. فقط دو تا غیرممکن است.') }];
  FIGS.commutator.asks = [{ at: 0, q: L('R, U, then undo both. How many pieces end up changed?', 'R، U، بعد هر دو را برگردان. آخرش چند قطعه عوض شده؟'), opts: [L('None', 'هیچ'), L('7', '۷'), L('20', '۲۰')], a: 1, why: L('Only pieces near the overlap of R and U change.', 'فقط قطعه‌های نزدیکِ هم‌پوشانیِ R و U عوض می‌شوند.') }];
  FIGS.parity.asks = [{ at: 0, q: L('One turn of the top. The 4 top edges move in…', 'یک چرخشِ بالا. ۴ لبه‌ی بالا جابه‌جا می‌شوند در…'), opts: [L('two swaps', 'دو جابه‌جایی'), L('one ring of 4', 'یک حلقه‌ی ۴تایی')], a: 1, why: L('A ring of 4 for the edges, and a ring of 4 for the corners.', 'یک حلقه‌ی ۴تایی برای لبه‌ها و یکی برای گوشه‌ها.') }];
  FIGS['yellow-cross'].asks = [{ at: 0, q: L('F R U R′ U′ F′ is the trigger with something around it. What is F for?', 'F R U R′ U′ F′ همان ماشه است با چیزی دورش. F برای چیست؟'), opts: [L('To set up, then F′ undoes it', 'برای آماده‌کردن؛ F′ برش می‌گرداند'), L('It does nothing', 'کاری نمی‌کند')], a: 0, why: L('Set up, act, undo: a conjugate.', 'آماده کن، بزن، برگردان: مزدوج.') }];

  CQ.FIGS = FIGS;
  CQ.MOVE_DESC = MOVE_DESC;
})(typeof globalThis !== 'undefined' ? globalThis : this);
