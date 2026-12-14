/* Cube Quest - the path. For every chapter, what you will be able to do by the end of it; for every lesson,
   one short line of what you learn and one short task. The long explanations stay in course.js and sit
   behind "More about this", so the screen is a picture and two lines, not a page of text.
   Plain <script>: sets window.CQ.PATH. */
(function (root) {
  'use strict';
  const CQ = (root.CQ = root.CQ || {});
  const L = (en, fa) => ({ en, fa });
  CQ.PATH = {
    chapters: {
      meet: L('Know the pieces and read the moves', 'قطعه‌ها را بشناس و حرکت‌ها را بخوان'),
      cross: L('Build the white cross', 'صلیبِ سفید را بساز'),
      first: L('Finish the white layer', 'لایه‌ی سفید را تمام کن'),
      middle: L('Finish two layers', 'دو لایه را تمام کن'),
      top: L('Make the top yellow', 'بالا را زرد کن'),
      last: L('Solve the whole cube', 'کلِ مکعب را حل کن'),
      deeper: L('Understand why the moves work', 'بفهم چرا حرکت‌ها کار می‌کنند'),
      levels: L('Get faster', 'سریع‌تر شو'),
    },
    lessons: {
      pieces: { learn: L('26 pieces, 3 kinds. Centres never move.', '۲۶ قطعه، سه جور. مرکزها جابه‌جا نمی‌شوند.'), task: L('Turn any face 4 times.', 'هر وجهی را ۴ بار بچرخان.') },
      letters: { learn: L('Each face has a letter: R is the right side.', 'هر وجه یک حرف دارد: R یعنی سمتِ راست.'), task: L('Do R, then R′.', 'R بزن، بعد R′.') },
      luck: { learn: L('An algorithm changes a few pieces and keeps the rest.', 'الگوریتم چند قطعه را عوض می‌کند و بقیه را نگه می‌دارد.'), task: L('Press Show me and count the glowing pieces.', '«نشانم بده» را بزن و قطعه‌های درخشان را بشمار.') },
      'cross-why': { learn: L('Line an edge up, then drop it in with F2.', 'لبه را هم‌راستا کن، بعد با F2 بینداز پایین.'), task: L('Put the white–green edge home.', 'لبه‌ی سفید–سبز را به خانه ببر.') },
      'cross-four': { learn: L('Wrong slot? Send it up, then bring it down.', 'جای اشتباه؟ بفرستش بالا، بعد بیاورش پایین.'), task: L('Finish the white cross.', 'صلیبِ سفید را تمام کن.') },
      trigger: { learn: L('R U R′ U′ drops a corner in.', 'R U R′ U′ گوشه را جا می‌اندازد.'), task: L('Repeat the trigger until the corner lands.', 'ماشه را تکرار کن تا گوشه بنشیند.') },
      'trigger-why': { learn: L('Repeat any move enough and it comes home.', 'هر حرکتی را به‌اندازه تکرار کنی، به خانه برمی‌گردد.'), task: L('Press Run 6 times.', '۶ بار «اجرا» را بزن.') },
      'first-four': { learn: L('Turn the cube, reuse the same move.', 'مکعب را بچرخان، همان حرکت را دوباره بزن.'), task: L('Finish the white layer.', 'لایه‌ی سفید را تمام کن.') },
      insert: { learn: L('Open the slot, close it: the edge is in.', 'جا را باز کن، ببند: لبه تو رفت.'), task: L('Put the green–red edge in.', 'لبه‌ی سبز–قرمز را جا بینداز.') },
      'insert-stuck': { learn: L('Stuck piece? Pop it out first.', 'قطعه گیر کرده؟ اول بیرونش بیاور.'), task: L('Finish two layers.', 'دو لایه را تمام کن.') },
      'yellow-cross': { learn: L('F, trigger, F′ turns edges yellow-side up.', 'F، ماشه، F′ لبه‌ها را زرد-رو می‌کند.'), task: L('Make the yellow cross.', 'صلیبِ زرد را بساز.') },
      sune: { learn: L('Sune twists the corners yellow-side up.', 'سونه گوشه‌ها را زرد-رو می‌پیچاند.'), task: L('Make the whole top yellow.', 'کلِ بالا را زرد کن.') },
      'corners-3cycle': { learn: L('Three corners swap places in a ring.', 'سه گوشه در یک حلقه جا عوض می‌کنند.'), task: L('Put every corner in its own corner.', 'هر گوشه را سرِ جای خودش بگذار.') },
      'edges-3cycle': { learn: L('Three edges go round, and it is solved.', 'سه لبه دور می‌زنند و حل می‌شود.'), task: L('Finish the cube.', 'مکعب را تمام کن.') },
      'full-solve': { learn: L('All seven steps, start to finish.', 'هر هفت گام، از اول تا آخر.'), task: L('Scramble it and solve it.', 'به‌همش بریز و حلش کن.') },
      commutator: { learn: L('A B A′ B′ only changes the overlap.', 'A B A′ B′ فقط هم‌پوشانی را عوض می‌کند.'), task: L('Press Show me and count.', '«نشانم بده» را بزن و بشمار.') },
      conjugate: { learn: L('Set up, act, undo: aim a move anywhere.', 'آماده کن، بزن، برگردان: حرکت را هرجا نشانه بگیر.'), task: L('Press Show me.', '«نشانم بده» را بزن.') },
      parity: { learn: L('Why you can never swap just two pieces.', 'چرا هرگز نمی‌شود فقط دو قطعه را جابه‌جا کرد.'), task: L('Turn the top and spot the two rings of 4.', 'بالا را بچرخان و دو حلقه‌ی ۴تایی را پیدا کن.') },
      pictures: { learn: L('On picture cubes, centres must end upright.', 'روی مکعبِ تصویری مرکزها باید صاف تمام شوند.'), task: L('Pick Panda garden, then turn U once.', '«باغِ پانداها» را بردار، بعد یک بار U بزن.') },
      f2l: { learn: L('Pair a corner with its edge, insert both.', 'گوشه را با لبه‌اش جفت کن، هر دو را جا بینداز.'), task: L('Insert the pair.', 'جفت را جا بینداز.') },
      'cross-plan': { learn: L('Look first, then turn without stopping.', 'اول نگاه کن، بعد بی‌توقف بچرخان.'), task: L('Build the white cross.', 'صلیبِ سفید را بساز.') },
      'two-look-oll': { learn: L('A yellow top in two looks.', 'بالای زرد در دو نگاه.'), task: L('Make the whole top yellow.', 'کلِ بالا را زرد کن.') },
      'two-look-pll': { learn: L('The last layer in two looks.', 'لایه‌ی آخر در دو نگاه.'), task: L('Finish the cube.', 'مکعب را تمام کن.') },
      lookahead: { learn: L('Speed comes from fewer pauses.', 'سرعت از مکثِ کمتر می‌آید.'), task: L('Solve two layers without stopping.', 'دو لایه را بی‌توقف حل کن.') },
      roux: { learn: L('Another way to solve: build blocks.', 'راهی دیگر برای حل: بلوک بساز.'), task: L('Build the left block in 3 steps.', 'بلوکِ چپ را در ۳ گام بساز.') },
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
