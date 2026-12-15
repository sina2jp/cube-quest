/* Cube Quest — the beginner solver. It solves a cube the way the course teaches it, so every hint the app gives
   is a move the learner has already met: turn the whole cube until the piece's spot is at the front-right (or
   front), then the lesson's own moves. A hint never asks for a turn of the back face, which is hard to see and swipe.
   Plain <script> (window.CQ) or node. */
(function (root, factory) {
  const api = factory(typeof module === 'object' && module.exports ? require('./cube.js') : root.CQ);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CQ = Object.assign(root.CQ || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (C) {
  'use strict';

  const MOVES = ['U', "U'", 'U2', 'D', "D'", 'D2', 'F', "F'", 'F2', 'B', "B'", 'B2', 'R', "R'", 'R2', 'L', "L'", 'L2'];
  const faceOf = (m) => m[0];

  /** Iterative deepening: the shortest sequence (up to maxDepth) after which done(state) is true. */
  function search(state, done, maxDepth = 7, moves = MOVES) {
    if (done(state)) return [];
    for (let depth = 1; depth <= maxDepth; depth++) {
      const path = [];
      const found = (function dfs(s, left, lastFace) {
        for (const m of moves) {
          const f = faceOf(m);
          if (f === lastFace) continue;
          const next = C.apply(C.clone(s), m);
          path.push(m);
          if (left === 1) {
            if (done(next)) return true;
          } else if (dfs(next, left - 1, f)) return true;
          path.pop();
        }
        return false;
      })(state, depth, '');
      if (found) return path.slice();
    }
    return null;
  }

  // ---- the pieces and the taught moves ------------------------------------
  // White is on D. Slot k of each list is at the front-right (the cross: at the front) when the cube is held turned
  // by Y[k] from the start, so one set of moves covers all four slots: the kid turns the whole cube, not the moves.
  const CROSS = ['DF', 'DR', 'DB', 'DL'];
  const CORNERS = ['DFR', 'DRB', 'DBL', 'DLF'];
  const MIDDLE = ['FR', 'RB', 'BL', 'LF'];
  const allIn = (s, list) => list.every((p) => C.inPlace(s, p));
  const len = (seq) => C.parse(seq).length;
  const Y = ['', 'y', 'y2', "y'"];
  const U4 = ['', 'U', 'U2', "U'"];
  const RIGHT = "U R U' R' U' F' U F";   // a middle edge into the front-right slot, going right
  const LEFT = "U' L' U L U F U' F'";    // ... into the front-left slot, going left
  const TRIGGER = "R U R' U'";           // the one trigger the first layer is built from
  const FLIP = "U' R' F R";              // a top edge that faces the wrong way, ready for F2

  /** Is this piece in the top layer? */
  const onTop = (s, faces) => C.piece(s, faces).p[1] === 1;

  // ---- holding the cube: whole-cube turns -------------------------------------
  const isRot = (m) => /^[xyz]/.test(m);
  /** The turn (a rotation matrix: positions p -> R p) that a list of whole-cube turns makes. */
  const rotOf = (seq) => C.apply(C.solved(), seq).frame;
  const ROT1 = ['y', "y'", 'y2', 'x', "x'", 'x2', 'z', "z'", 'z2'];
  const ROTNAME = new Map([[C.ID.join(), []]]);
  for (const a of ROT1) { const k = rotOf([a]).join(); if (!ROTNAME.has(k)) ROTNAME.set(k, [a]); }
  for (const a of ROT1) for (const b of ROT1) { const k = rotOf([a, b]).join(); if (!ROTNAME.has(k)) ROTNAME.set(k, [a, b]); }
  /** The fewest whole-cube turns (one, or two) that turn the cube by R. */
  const rotName = (R) => ROTNAME.get(R.map((v) => Math.round(v) || 0).join()) || null;
  const HANDS = Y.map((y) => rotOf(y ? [y] : []).join());
  /** With white at the bottom: which slot k is at the front-right (the cross: at the front). -1 if white is not down. */
  const handOf = (s) => HANDS.indexOf((s.frame || C.ID).join());
  /** Turn the whole cube (y, y2 or y′) until slot h is at the front-right. `why` says what for, for the hint card. */
  function turnTo(s, log, stage, piece, h, why) {
    const d = (h - handOf(s) + 4) % 4;
    if (!d) return;
    C.apply(s, Y[d]);
    log.push({ stage, piece, moves: [Y[d]], turn: why });
  }
  /** Which slot to turn to the front-right (front-right-ish position `pos` in the hand) to have the piece there. */
  function handFor(s, faces, pos) {
    const h = handOf(s);
    for (let r = 0; r < 4; r++) {
      const t = r ? C.apply(C.clone(s), Y[r]) : s;
      if (C.piece(t, faces).p.join() === pos) return (h + r) % 4;
    }
    return -1;
  }
  /** The lessons hold the cube white face down: if it is held another way, the one whole-cube turn that fixes that. */
  function hold(s, log) {
    if (handOf(s) >= 0) return;
    for (const tok of ['x', "x'", 'z', "z'", 'x2', 'z2']) {
      if (handOf(C.apply(C.clone(s), tok)) >= 0) { C.apply(s, tok); log.push({ stage: 'hold', piece: null, moves: [tok], turn: 'down' }); return; }
    }
  }
  const dist = (a, b) => Math.min((a - b + 4) % 4, (b - a + 4) % 4);

  /** The slots of one stage, one at a time: the piece the learner was on first, then pieces that are already home,
      then pieces already on top, nearest to the front-right first (so the cube turns as little as possible). */
  function bySlot(s, log, slots, first, base, doSlot) {
    const done = [], left = slots.map((_, k) => k);
    while (left.length) {
      const h = handOf(s);
      const score = (k) => (C.inPlace(s, slots[k]) ? -20 : slots[k] === first ? -10 : 0) + (onTop(s, slots[k]) ? 0 : 3) + dist(h, k);
      const k = left.reduce((a, b) => (score(b) < score(a) ? b : a));
      if (!doSlot(s, log, k, [...base, ...done])) return false;
      done.push(slots[k]);
      left.splice(left.indexOf(k), 1);
    }
    return true;
  }

  // ---- stage 1: the white cross -------------------------------------------------
  // No back or bottom turns: an edge is lifted with U, F, R or L (the side next to it, the top, that side back), and
  // dropped with two turns of the face over its spot (F2, R2 or L2). Spot at the back? Turn the cube to face it.
  const LIFT = ['U', "U'", 'U2', 'F', "F'", 'F2', 'R', "R'", 'R2', 'L', "L'", 'L2'];
  const DROP = { 0: ['F2', FLIP, "U L F' L'", "F' U' R U F2", "F U' L' U F2"], 1: ['R2'], 3: ['L2'] };
  /** Whole-cube turns to try (as Y indices): none first, then the one that brings the piece to the front, then the rest. */
  function turnsToTry(s, faces) {
    const order = [0];
    for (let r = 1; r < 4; r++) { const p = C.piece(C.apply(C.clone(s), Y[r]), faces).p; if (p[2] === 1 && p[0] === 0) order.push(r); }
    for (let r = 1; r < 4; r++) if (!order.includes(r)) order.push(r);
    return order;
  }
  function crossEdge(s, log, k, keep) {
    const target = CROSS[k];
    if (C.inPlace(s, target)) return true;
    const ok = (t) => allIn(t, keep);
    let lifted = [];
    if (!onTop(s, target)) {
      // lift it to the top: as the cube is held, or turned to face it
      let best = null;
      for (const r of turnsToTry(s, target)) {
        const c0 = r ? 1 : 0;
        if (best && c0 + 1 >= best.cost) continue;
        const t = r ? C.apply(C.clone(s), Y[r]) : s;
        const seq = search(t, (x) => onTop(x, target) && ok(x), best ? best.cost - c0 - 1 : 3, LIFT);
        if (seq && (!best || c0 + seq.length < best.cost)) best = { cost: c0 + seq.length, r, seq };
      }
      if (!best) return false;
      if (best.r) {
        const t = C.apply(C.clone(s), Y[best.r]), q = C.piece(t, target).p;
        turnTo(s, log, 'cross', target, (handOf(s) + best.r) % 4, q[2] === 1 ? 'piece-f' : 'piece');
      }
      C.apply(s, best.seq.join(' '));
      lifted = best.seq.slice();
    }
    // drop it in: spin the top to line it up over its spot, then two turns of that face
    let best = null;
    const h = handOf(s), front = (k - h + 4) % 4;
    for (const r of [0, front, 1, 2, 3].filter((x, i, a) => a.indexOf(x) === i)) {
      const c0 = r ? 1 : 0;
      const tails = DROP[(k - (h + r) + 8) % 4];
      if (!tails) continue;
      const t = r ? C.apply(C.clone(s), Y[r]) : s;
      for (const u of U4) {
        const tu = u ? C.apply(C.clone(t), u) : t;
        for (const tail of tails) {
          const cost = c0 + (u ? 1 : 0) + len(tail);
          if (best && cost >= best.cost) continue;
          const x = C.apply(C.clone(tu), tail);
          if (C.inPlace(x, target) && ok(x)) best = { cost, r, u, tail };
        }
      }
    }
    if (!best) return false;
    // up and down in one step when the cube does not turn in between (F then F2 is just F′)
    if (lifted.length && best.r) log.push({ stage: 'cross', piece: target, moves: lifted });
    if (best.r) turnTo(s, log, 'cross', target, (h + best.r) % 4, (k - (h + best.r) + 8) % 4 === 0 ? 'f' : 'slot');
    const seq = C.parse((best.u ? best.u + ' ' : '') + best.tail);
    C.apply(s, seq);
    const moves = best.r ? seq : merge([...lifted, ...seq]);
    if (moves.length) log.push({ stage: 'cross', piece: target, moves });
    return C.inPlace(s, target) && ok(s);
  }
  const stageCross = (s, log, first) => bySlot(s, log, CROSS, first, [], crossEdge);

  // ---- stage 2: the white corners: R U R′ U′ at the front-right, nothing else -----
  function cornerSlot(s, log, k, keep) {
    const target = CORNERS[k];
    if (C.inPlace(s, target)) return true;
    const ok = (t) => allIn(t, keep);
    if (!onTop(s, target)) {
      // stuck in the bottom layer (in another spot, or in its own spot turned the wrong way): hold it at the
      // front-right and do the trigger once: it pops up to the top
      const j = handFor(s, target, '1,-1,1');
      if (j < 0) return false;
      turnTo(s, log, 'corners', target, j, 'piece-fr');
      C.apply(s, TRIGGER);
      log.push({ stage: 'corners', piece: target, moves: C.parse(TRIGGER) });
      if (!ok(s) || !onTop(s, target)) return false;
    }
    // on top: spin the top until the corner sits right above its spot, turn the whole cube so that spot is at the
    // front-right, then the trigger until it drops in (one, three or five times). A turn of the top and a turn of the
    // whole cube about the same axis can be swapped, so the line-up is the same U turn either way round.
    const d = (k - handOf(s) + 4) % 4;
    const turned = d ? C.apply(C.clone(s), Y[d]) : s;
    for (const u of U4) {
      const t = u ? C.apply(C.clone(turned), u) : C.clone(turned);
      if (C.piece(t, target).p.join() !== '1,1,1') continue;
      let seq = '';
      for (let n = 1; n <= 5; n++) {
        seq += (seq ? ' ' : '') + TRIGGER;
        C.apply(t, TRIGGER);
        if (C.inPlace(t, target) && ok(t)) {
          if (u) { C.apply(s, u); log.push({ stage: 'corners', piece: target, moves: [u] }); }
          turnTo(s, log, 'corners', target, k, 'fr');
          C.apply(s, seq);
          log.push({ stage: 'corners', piece: target, moves: C.parse(seq) });
          return true;
        }
      }
    }
    return false;
  }
  const stageCorners = (s, log, first) => bySlot(s, log, CORNERS, first, CROSS, cornerSlot);

  // ---- stage 3: the middle layer: the right insert or the left insert, nothing else --------------
  function middleSlot(s, log, k, keep) {
    const target = MIDDLE[k];
    if (C.inPlace(s, target)) return true;
    const ok = (t) => allIn(t, keep);
    if (!onTop(s, target)) {
      // stuck in the middle layer (in another slot, or in its own slot the wrong way round): as the lesson says, turn
      // the whole cube so that slot is at the front-right and do the insert once with any top edge: it pops up
      const j = handFor(s, target, '1,0,1');
      if (j < 0) return false;
      turnTo(s, log, 'middle', target, j, 'piece-fr');
      C.apply(s, RIGHT);
      log.push({ stage: 'middle', piece: target, moves: C.parse(RIGHT) });
      if (!ok(s) || !onTop(s, target)) return false;
    }
    // on top: its slot at the front-right and the right insert, or at the front-left and the left insert; first spin
    // the top so the edge's front color stands over the front center
    let best = null;
    for (const [h, ins, why] of [[k, RIGHT, 'fr'], [(k + 1) % 4, LEFT, 'fl']]) {
      const d = (h - handOf(s) + 4) % 4;
      const t = d ? C.apply(C.clone(s), Y[d]) : s;
      for (const u of U4) {
        const cost = (d ? 1 : 0) + (u ? 1 : 0);
        if (best && cost >= best.cost) continue;
        const x = C.apply(u ? C.apply(C.clone(t), u) : C.clone(t), ins);
        if (C.inPlace(x, target) && ok(x)) best = { cost, h, ins, why, u };
      }
    }
    if (!best) return false;
    turnTo(s, log, 'middle', target, best.h, best.why);
    if (best.u) { C.apply(s, best.u); log.push({ stage: 'middle', piece: target, moves: [best.u] }); }
    C.apply(s, best.ins);
    log.push({ stage: 'middle', piece: target, moves: C.parse(best.ins) });
    return true;
  }
  const stageMiddle = (s, log, first) => bySlot(s, log, MIDDLE, first, [...CROSS, ...CORNERS], middleSlot);

  // ---- the last layer: the algorithms the course teaches ------------
  const YELLOW_CROSS = "F R U R' U' F'";           // flips three edges of the top face
  const SUNE = "R U R' U R U2 R'";                  // twists three corners of the top face
  // sends three top corners round; the front-left one stays. It is the lesson's own move box, so it is shown as it is:
  // its B2 is the one back-face turn a hint may ask for (no B-free form is as short: those keep a back corner instead)
  const APERM = "R' F R' B2 R F' R' B2 R2";
  const UPERM = "R U' R U R U R U' R' U' R2";       // sends three top edges round; the back one stays

  const topColor = (s) => C.stickerAt(C.piece(s, 'U'), [0, 1, 0]); // the centre tells us the last layer's colour
  const upSticker = (s, faces) => C.stickerAt(C.piece(s, faces), [0, 1, 0]);
  const crossUp = (s) => ['UF', 'UR', 'UB', 'UL'].every((e) => upSticker(s, e) === topColor(s));
  const faceUp = (s) => crossUp(s) && ['UFR', 'URB', 'UBL', 'ULF'].every((c) => upSticker(s, c) === topColor(s));
  const cornersPlaced = (s) => ['UFR', 'URB', 'UBL', 'ULF'].every((c) => {
    const w = C.whereIs(s, c).split('').sort().join('');
    return w === c.split('').sort().join('');
  });

  /** Tries each of the four U turns in front of `alg` and keeps the first that makes `better` true. */
  function tryAlg(state, alg, better, log, stage, max = 8) {
    for (let i = 0; i < max; i++) {
      if (better(state)) return true;
      let used = null;
      for (const auf of ['', 'U', 'U2', "U'"]) {
        const test = C.apply(C.clone(state), auf ? auf + ' ' + alg : alg);
        if (better(test) || progressed(state, test, stage)) { used = auf ? auf + ' ' + alg : alg; break; }
      }
      if (!used) used = alg; // no turn helps yet: run it once more and look again
      C.apply(state, used);
      log.push({ stage, moves: C.parse(used) });
    }
    return better(state);
  }
  /** Did this try move us forward? Counting the stickers already facing up is enough to tell. */
  function progressed(before, after, stage) {
    const count = (s, list) => list.filter((p) => upSticker(s, p) === topColor(s)).length;
    if (stage === 'yellow-cross') return count(after, ['UF', 'UR', 'UB', 'UL']) > count(before, ['UF', 'UR', 'UB', 'UL']);
    if (stage === 'yellow-face') return count(after, ['UFR', 'URB', 'UBL', 'ULF']) > count(before, ['UFR', 'URB', 'UBL', 'ULF']);
    return false;
  }

  /** Turn the top, run the taught algorithm, repeat: the shortest such sequence that passes `test`.
      A turn of the top on its own is tried at every point, since that is often all that is left. */
  function withAlg(state, alg, test, maxReps = 4) {
    for (const auf of U4) {
      const t = auf ? C.apply(C.clone(state), auf) : state;
      if (test(t)) return auf ? [auf] : [];
    }
    let frontier = [{ s: C.clone(state), seq: [] }];
    for (let rep = 0; rep < maxReps; rep++) {
      const next = [];
      for (const node of frontier) {
        for (const auf of U4) {
          const part = (auf ? auf + ' ' : '') + alg;
          const s2 = C.apply(C.clone(node.s), part);
          const seq2 = [...node.seq, part];
          for (const auf2 of U4) {
            const s3 = auf2 ? C.apply(C.clone(s2), auf2) : s2;
            if (test(s3)) return auf2 ? [...seq2, auf2] : seq2;
          }
          next.push({ s: s2, seq: seq2 });
        }
      }
      frontier = next.slice(0, 300);
    }
    return null;
  }

  function runStage(state, log, stage, alg, test, maxReps = 4) {
    if (test(state)) return true;
    const seq = withAlg(state, alg, test, maxReps);
    if (!seq) return false;
    const A = C.parse(alg).join(' ');
    for (const part of seq) {
      C.apply(state, part);
      // the turn of the top before the algorithm is its own step, so the hint shows the algorithm as the lesson writes it
      const mv = C.parse(part);
      if (mv.length > 1 && mv[0][0] === 'U' && mv.slice(1).join(' ') === A) { log.push({ stage, moves: [mv[0]] }); log.push({ stage, moves: mv.slice(1) }); }
      else log.push({ stage, moves: mv });
    }
    return test(state);
  }

  /** The two "places" stages: [a turn of the top], then (turn the whole cube, the algorithm) once, twice or three
      times. The cheapest list of hint steps wins (each U turn, cube turn and algorithm is one step). */
  function runPlaces(state, log, stage, alg, test, setups, why, maxCost = 8) {
    if (test(state)) return true;
    const key = (t) => C.facelets(t) + (t.frame || C.ID).join();
    const A = C.parse(alg);
    const buckets = [[{ s: C.clone(state), steps: [], setup: false }]];
    const seen = new Set();
    for (let c = 0; c <= maxCost; c++) {
      for (const node of buckets[c] || []) {
        const k = key(node.s);
        if (seen.has(k)) continue;
        seen.add(k);
        if (test(node.s)) {
          for (const st of node.steps) { C.apply(state, st.moves); log.push({ stage, piece: null, ...st }); }
          return true;
        }
        const push = (cost, n) => { (buckets[c + cost] = buckets[c + cost] || []).push(n); };
        if (setups && !node.setup) for (const u of ['U', "U'", 'U2']) push(1, { s: C.apply(C.clone(node.s), u), steps: [...node.steps, { moves: [u] }], setup: true });
        for (let r = 0; r < 4; r++) {
          const t = C.clone(node.s), st = node.steps.slice();
          if (r) { C.apply(t, Y[r]); st.push({ moves: [Y[r]], turn: why }); }
          C.apply(t, A);
          st.push({ moves: A.slice() });
          push(r ? 2 : 1, { s: t, steps: st, setup: false });
        }
      }
    }
    return false;
  }

  const stageYellowCross = (state, log) => runStage(state, log, 'yellow-cross', YELLOW_CROSS, crossUp, 3);
  const stageYellowFace = (state, log) => runStage(state, log, 'yellow-face', SUNE, faceUp, 6);
  const stageCornerPlaces = (state, log) => runPlaces(state, log, 'corner-places', APERM, cornersPlaced, true, 'home-fl');
  const stageEdgePlaces = (state, log) => runPlaces(state, log, 'edge-places', UPERM, C.isSolved, false, 'home-b');

  /** Neighbouring turns of one face merged (F′ F2 becomes F). */
  function merge(moves) {
    const q = (mv) => (mv.endsWith("'") ? 3 : mv.endsWith('2') ? 2 : 1);
    const merged = [];
    for (const mv of moves) {
      const last = merged[merged.length - 1];
      if (last && last[0] === mv[0]) {
        const t = (q(last) + q(mv)) % 4;
        merged.pop();
        if (t) merged.push(mv[0] + ['', '', '2', "'"][t]);
      } else merged.push(mv);
    }
    return merged;
  }
  /** Hint steps as the kid sees them: a whole-cube turn is a step of its own (two in a row become one), the plan never
      ends on one, and the first turn (white down) belongs to the stage after it. */
  function tidy(steps) {
    const out = [];
    for (const st of steps) {
      if (!st.moves.length) continue;
      const prev = out[out.length - 1];
      if (isRot(st.moves[0]) && prev && isRot(prev.moves[0])) {
        const nm = rotName(rotOf([...prev.moves, ...st.moves]));
        if (nm && nm.length <= 1) { out.pop(); if (nm.length) out.push({ ...st, moves: nm }); continue; }
      }
      out.push(isRot(st.moves[0]) ? { ...st } : { ...st, moves: merge(st.moves) });
    }
    while (out.length && isRot(out[out.length - 1].moves[0])) out.pop();
    out.forEach((st, i) => { if (st.stage === 'hold') { const nx = out.slice(i + 1).find((x) => x.stage !== 'hold'); st.stage = nx ? nx.stage : 'cross'; } });
    return out.filter((st) => st.moves.length);
  }

  /** The cube as the kid holds it: the same cube, with `frame` read from its centres (a middle-slice turn moves them). */
  function asHeld(input) {
    const n = normalize(input);
    return C.apply(C.clone(n.state), C.invert(n.seq));
  }
  /** The steps that solve a cube held this way, or null. */
  function solveFrom(state, first) {
    const log = [];
    hold(state, log);
    const stages = [['cross', stageCross], ['corners', stageCorners], ['middle', stageMiddle], ['yellow-cross', stageYellowCross],
      ['yellow-face', stageYellowFace], ['corner-places', stageCornerPlaces], ['edge-places', stageEdgePlaces]];
    for (const [name, fn] of stages) {
      if (!fn(state, log, first)) { solve.failedAt = name; solve.lastState = state; return null; }
    }
    solve.failedAt = null;
    return C.isSolved(state) ? tidy(log) : null;
  }
  /** Solves a copy of the cube and returns the steps, or null if something went wrong. */
  function solve(input, first) {
    const steps = solveFrom(asHeld(input), first);
    if (!steps) return null;
    const moves = steps.flatMap((s) => s.moves);
    return { steps, moves, length: moves.filter((m) => !isRot(m)).length };
  }

  // ---- hints that always work ----------------------------------------------
  // A learner can hold the cube any way round and can turn the middle slices. The plan is made for the cube as it is
  // held (white goes down first), and it says how the cube is held at every point: a hint is a whole-cube turn or
  // the turns of the faces the kid sees there. Positions are compared with the centres put home (that is unique) and
  // with how the cube is held, so a whole-cube turn is a step the coach can follow.
  const ROTS = (function () {
    const out = [{ seq: [], M: C.ID.slice() }];
    const seen = new Set([C.ID.join()]);
    for (let i = 0; i < out.length; i++) {
      for (const r of ['x', 'y', 'z']) {
        const s = C.solved();
        C.apply(s, [...out[i].seq, r]);
        const key = s.frame.join();
        if (!seen.has(key)) { seen.add(key); out.push({ seq: [...out[i].seq, r], M: s.frame.slice() }); }
      }
    }
    return out;
  })();
  const letterFor = (v) => C.FACES.find((f) => C.VEC[f].every((x, i) => x === v[i]));
  /** The same turn written for a cube that has been rotated by M (positions p -> M p). Whole-cube turns too. */
  function mapMove(mv, M) {
    const m = /^([UDFBRLMESxyz])(['2]?)$/.exec(mv);
    if (!m) return mv;
    // a middle slice turns the way the face it follows does (M like L, E like D, S like F); x like R, y like U, z like F
    const follow = { M: 'L', E: 'D', S: 'F' }[m[1]], whole = { x: 'R', y: 'U', z: 'F' }[m[1]];
    const v = C.mulMV(C.transpose(M), C.VEC[follow || whole || m[1]]).map(Math.round);
    const f = letterFor(v);
    if (!follow && !whole) return f + m[2];
    const [sl, flip] = (whole
      ? { R: ['x', false], L: ['x', true], U: ['y', false], D: ['y', true], F: ['z', false], B: ['z', true] }
      : { L: ['M', false], R: ['M', true], D: ['E', false], U: ['E', true], F: ['S', false], B: ['S', true] })[f];
    if (m[2] === '2') return sl + '2';
    return sl + ((m[2] === "'") !== flip ? "'" : '');
  }
  /** A copy turned so its centres are home, the rotation that did it, and the whole-cube turns that make it. */
  function normalize(state) {
    const pU = C.piece(state, 'U').p, pF = C.piece(state, 'F').p;
    for (const r of ROTS) {
      const u = C.mulMV(r.M, pU), f = C.mulMV(r.M, pF);
      if (u[1] === 1 && f[2] === 1) {
        const n = C.apply(C.clone(state), r.seq);
        n.frame = C.ID.slice();
        return { state: n, M: r.M, seq: r.seq };
      }
    }
    return { state: C.clone(state), M: C.ID.slice(), seq: [] };
  }
  /** Folds whole-cube turns into the face letters, then merges neighbouring turns of one face. */
  function clean(moves) {
    let M = C.ID.slice();
    const out = [];
    for (const mv of C.parse(moves)) {
      if (/^[xyz]/.test(mv)) { const s = C.solved(); s.frame = M; C.apply(s, mv); M = s.frame; continue; }
      out.push(mapMove(mv, M));
    }
    return merge(out);
  }
  // ---- picture centres -------------------------------------------------------------
  // On a picture cube a centre can be solved but turned. twists() reads each centre's turn (0-3 quarter turns).
  const UP = { U: [0, 0, -1], D: [0, 0, 1], F: [0, 1, 0], B: [0, 1, 0], R: [0, 1, 0], L: [0, 1, 0] };
  function twists(s) {
    return C.FACES.map((f) => {
      const c = C.piece(s, f);
      const now = C.mulMV(c.o, UP[f]).map(Math.round);
      let v = UP[f].slice();
      const n = C.VEC[f], ax = C.AXIS[f];
      for (let q = 0; q < 4; q++) {
        if (v.every((x, i) => x === now[i])) return q;
        v = C.mulMV(C.rot(ax, n[ax]), v).map(Math.round);   // a quarter turn about the face's own outward axis
      }
      return 0;
    }).join('');
  }
  const ckey = (s, withTwist) => C.facelets(s) + (withTwist ? '|' + twists(s) : '');
  const PIECES_ONLY = (s) => s.cubies.every((c) => c.home.filter((v) => v).length === 1 || (c.p.join() === c.home.join() && c.o.join() === C.ID.join()));
  // The three centre-turning sequences, as the kid makes them (top, sides and the two middle slices: no back or
  // bottom face). Held another way (a whole-cube turn first), each one turns other centres.
  const CBASES = ["U R L U2 R' L' U R L U2 R' L'", "U M E M' U' M E' M'", "M E M' U M E' M' U'"];
  const MACROS = (function () {
    const out = [], seen = new Set(['000000']);
    const SLICE = { M: "R L' x'", E: "U D' y'", S: "F' B z" };
    const faces = (seq) => C.parse(seq).flatMap((m) => (SLICE[m[0]] ? (m[1] === '2' ? [m[0], m[0]] : [m]).flatMap((q) => (q[1] === "'" ? C.invert(SLICE[q[0]]) : C.parse(SLICE[q[0]]))) : [m]));
    for (const b of CBASES) for (const r of ROTS) {
      const seq = clean([...r.seq, ...faces(b), ...C.invert(r.seq)]);
      const st = C.apply(C.solved(), seq);
      if (!PIECES_ONLY(st) || st.cubies.some((c) => c.home.filter((v) => v).length === 1 && c.p.join() !== c.home.join())) continue;
      const tw = twists(st);
      if (seen.has(tw)) continue;
      seen.add(tw);
      out.push({ seq, tw: tw.split('').map(Number) });
    }
    return out;
  })();
  /** Every way to hold the cube (r) times every centre-turning sequence (b): what it does to the six centres. */
  let CEFF = null, CDIST = null;
  function centreTables() {
    if (CEFF) return;
    CEFF = [];
    ROTS.forEach((r, gi) => CBASES.forEach((b) => {
      const s = C.apply(C.solved(), r.seq);
      C.apply(s, b);
      const n = normalize(s).state;
      if (!PIECES_ONLY(n)) return;
      CEFF.push({ gi, b, tw: twists(n).split('').map(Number) });
    }));
    // how many sequences each set of centre turns is from all upright (worked out once, backwards from upright)
    const enc = (v) => v.reduce((a, x) => a * 4 + x, 0);
    CDIST = new Map([[0, 0]]);
    let front = [[0, 0, 0, 0, 0, 0]];
    for (let d = 1; front.length && d < 9; d++) {
      const next = [];
      for (const w of front) for (const e of CEFF) {
        const v = w.map((x, i) => (x - e.tw[i] + 4) % 4), k = enc(v);
        if (!CDIST.has(k)) { CDIST.set(k, d); next.push(v); }
      }
      front = next;
    }
    CEFF.enc = enc;
  }
  /** Steps that turn every picture centre upright, starting from cube `s` (held as it is): for each sequence, the
      whole-cube turn(s) that hold the cube the way it needs, then the sequence. Turns the cube as little as it can. */
  function centreSteps(s) {
    centreTables();
    const enc = CEFF.enc;
    let v = twists(normalize(s).state).split('').map(Number);
    let M = normalize(s).M;
    const out = [];
    for (let guard = 0; guard < 9 && enc(v); guard++) {
      const d = CDIST.get(enc(v));
      if (d === undefined) return null;
      let best = null;
      for (const e of CEFF) {
        const w = v.map((x, i) => (x + e.tw[i]) % 4);
        if (CDIST.get(enc(w)) !== d - 1) continue;
        const R = C.mulMM(ROTS[e.gi].M, M), nm = rotName(R) || [];
        const cost = nm.length * 2 + nm.filter((t) => t[0] !== 'y').length;
        if (!best || cost < best.cost) best = { cost, e, nm, w };
      }
      if (!best) return null;
      for (const tok of best.nm) out.push({ stage: 'centres', piece: null, moves: [tok], turn: 'pic' });
      out.push({ stage: 'centres', piece: null, moves: C.parse(best.e.b) });
      M = C.transpose(ROTS[best.e.gi].M);
      v = best.w;
    }
    return enc(v) ? null : out;
  }
  function centrePlan(s) {
    const start = twists(s).split('').map(Number);
    const goal = '000000';
    if (start.join('') === goal) return [];
    const prev = new Map([[start.join(''), null]]);
    let frontier = [start];
    for (let d = 0; d < 6 && frontier.length; d++) {
      const next = [];
      for (const v of frontier) for (const m of MACROS) {
        const w = v.map((x, i) => (x + m.tw[i]) % 4), k = w.join('');
        if (prev.has(k)) continue;
        prev.set(k, [v.join(''), m]);
        if (k === goal) {
          const path = [];
          for (let c = k; prev.get(c); c = prev.get(c)[0]) path.unshift(prev.get(c)[1].seq);
          return path;
        }
        next.push(w);
      }
      frontier = next;
    }
    return null;
  }
  /** A plan from a fixed list of steps (used by lessons that teach their own method, like Roux). A step that would
      turn the back face gets a whole-cube turn first, so the same moves are made with a face the kid can see. */
  function planFrom(start, steps, opts = {}) {
    const out = [];
    let R = C.ID.slice();          // how the cube has been turned in the hand since the steps were written
    for (const st of steps) {
      const as = (R2) => C.parse(st.moves).map((m) => mapMove(m, C.transpose(R2)));
      let moves = as(R);
      if (moves.some((m) => m[0] === 'B')) {
        for (const r of ["y'", 'y', 'y2']) {
          const R2 = C.mulMM(rotOf([r]), R), mm = as(R2);
          if (mm.some((m) => m[0] === 'B')) continue;
          out.push({ stage: st.stage, piece: st.piece || null, moves: [r], turn: 'piece' });
          R = R2; moves = mm;
          break;
        }
      }
      out.push({ stage: st.stage, piece: st.piece || null, moves });
    }
    return finish(C.clone(start), out, opts);
  }
  /** Every position along the plan, with how the cube is held there: `pos` (centres home), `grip` (the rotation that
      puts them home) and `keys` (both together). */
  function finish(start, steps, opts) {
    const flat = [];
    steps.forEach((st, i) => st.moves.forEach((mv, j) => flat.push({ mv, step: i, j })));
    const keys = [], pos = [], grip = [];
    const s = C.clone(start);
    const note = () => { const n = normalize(s), p = ckey(n.state, opts.twist); pos.push(p); grip.push(n.M.slice()); keys.push(p + '|' + n.M.join()); };
    note();
    for (const f of flat) { C.apply(s, f.mv); note(); }
    return { steps, flat, keys, pos, grip };
  }
  const key = (s, twist) => { const n = normalize(s); return ckey(n.state, twist) + '|' + n.M.join(); };
  /** A whole plan for the coach: steps of whole-cube turns and face turns, plus every position along it, so the coach
      can follow the learner without solving again. */
  function plan(input, opts = {}) {
    const s0 = asHeld(input);
    let steps = [];
    if (!C.isSolved(normalize(input).state)) {
      steps = solveFrom(C.clone(s0), opts.first);
      if (!steps) return null;
    }
    if (opts.twist) {
      const end = C.clone(s0);
      for (const st of steps) C.apply(end, st.moves);
      const cs = centreSteps(end);
      if (cs) steps = tidy([...steps, ...cs]);
    }
    return finish(s0, steps, opts);
  }
  /** Position-only look-up (first index where the cube is in that position, however it is held). */
  function posIndex(plan) {
    if (!plan._pi) { plan._pi = new Map(); plan.pos.forEach((p, i) => { if (!plan._pi.has(p)) plan._pi.set(p, i); }); }
    return plan._pi;
  }

  /** Where the learner is on the coach's plan. `at` is the index the coach showed last (or null), `last` the
      learner's last move. Following by index first means a plan that passes one position twice (a step ends F', the
      next starts F) can never send the learner back round a loop; looking the position up is the fallback. A quarter
      turn of a planned half turn is still on the plan: `half` is then true and `k` stays on that move. If the cube is
      in a position on the plan but held another way (the kid turned the whole cube some other way, or not yet), `k` is
      the plan's next face turn and `turn` the whole-cube turn that holds the cube the way the plan does there. */
  function follow(plan, state, twist, at, last) {
    const n = normalize(state), p = ckey(n.state, twist), key = p + '|' + n.M.join();
    if (!plan) return { n, key };
    const P = plan.keys, F = plan.flat;
    if (at != null && P[at] === key) return { n, key, k: at };
    if (at != null && P[at + 1] === key) return { n, key, k: at + 1 };
    // one quarter of a planned half turn, checked before the look-up: that position can also lie elsewhere on the plan
    // (after a step that ends U', the first quarter of a U2 is where the kid was one move before)
    if (/^[UDFBRL]'?$/.test(last || '')) {
      const kb0 = keyOf(C.apply(C.clone(state), C.invertMove(last)), twist);
      const kb = at != null && P[at] === kb0 ? at : plan.index.get(kb0);
      if (kb !== undefined && kb < F.length && F[kb].mv[0] === last[0] && F[kb].mv.endsWith('2')) return { n, key, k: kb, half: true };
    }
    const k = plan.index.get(key);
    if (k !== undefined || !plan.pos) return { n, key, k };
    // held another way: from that position, step over the plan's own whole-cube turns to its next face turn
    const PI = posIndex(plan);
    const kp = at != null && plan.pos[at] === p ? at : at != null && plan.pos[at + 1] === p ? at + 1 : PI.get(p);
    if (kp === undefined) return { n, key };
    let b = kp;
    while (b < F.length && isRot(F[b].mv)) b++;
    if (b >= F.length) return { n, key, k: b };
    const nm = rotName(C.mulMM(C.transpose(plan.grip[b]), n.M));
    return { n, key, k: b, turn: nm && nm.length ? nm[0] : undefined };
  }
  const keyOf = key;
  /** For a lesson that teaches its own method, whose plan must not be swapped for the layer method: how many of the
      learner's last moves to undo to be back on the plan (0 if on it), or -1 if more than `max` would be needed.
      How the cube is held does not matter here (a whole-cube turn is never a wrong move). */
  function wayBack(plan, state, twist, history, max = 8) {
    const s = C.clone(state);
    for (let u = 0; u <= Math.min(max, history.length); u++) {
      if (u) C.apply(s, C.invertMove(history[history.length - u]));
      const p = ckey(normalize(s).state, twist);
      const k = plan.pos ? posIndex(plan).get(p) : plan.index.get(p);
      if (k !== undefined) return u;
    }
    return -1;
  }

  /** The next few moves from here, for a hint. */
  function hint(state) {
    const s = solve(state);
    if (!s) return null;
    const step = s.steps[0];
    return step ? { stage: step.stage, moves: step.moves } : null;
  }

  return { solve, hint, plan, planFrom, follow, wayBack, twists, ckey, centrePlan, centreSteps, MACROS, normalize, mapMove, clean, ROTS, search, withAlg, runStage, rotName, rotOf, isRot, planKey: key, ALGS: { YELLOW_CROSS, SUNE, APERM, UPERM, TRIGGER, RIGHT, LEFT }, CROSS, CORNERS, MIDDLE, faceUp, crossUp, cornersPlaced };
});
