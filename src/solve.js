/* Cube Quest — the beginner solver. It solves a cube the way the course teaches it, so every hint the app gives
   is a move the learner has already met. Stages 1 to 3 search for the shortest natural sequence; the last layer
   uses the three algorithms the course teaches, so the student sees them in action.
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

  // ---- stages 1 to 3: exactly the moves the course teaches ---------------
  // White is on D. Each piece is first brought to the top layer, then put in with the taught insertion,
  // repeated with the cube turned (y) so one set of algorithms covers all four slots.
  const CROSS = ['DF', 'DR', 'DB', 'DL'];
  const CORNERS = ['DFR', 'DRB', 'DBL', 'DLF'];
  const MIDDLE = ['FR', 'RB', 'BL', 'LF'];
  const allIn = (s, list) => list.every((p) => C.inPlace(s, p));
  const len = (seq) => C.parse(seq).length;
  const Y = ['', 'y', 'y2', "y'"];
  const U4 = ['', 'U', 'U2', "U'"];
  const RIGHT = "U R U' R' U' F' U F";   // a middle edge into the front-right slot, going right
  const LEFT = "U' L' U L U F U' F'";    // ... going left
  const TRIGGER = "R U R' U'";           // the one trigger the first layer is built from
  const FLIP = "U' R' F R";              // a top edge that faces the wrong way, ready for F2

  /** Is this piece in the top layer? */
  const onTop = (s, faces) => C.piece(s, faces).p[1] === 1;

  /** The same algorithm done at slot k: turn the cube there, do it, turn back. */
  const at = (k, alg) => (k ? `${Y[k]} ${alg} ${C.invert(Y[k]).join(' ')}` : alg);

  /** Shortest sequence (<= 4 face turns) that lifts `target` into the top layer without losing `keep`. */
  function lift(state, target, keep) {
    if (onTop(state, target)) return '';
    const seq = search(state, (s) => onTop(s, target) && allIn(s, keep), 4);
    return seq ? seq.join(' ') : null;
  }

  /** Lift the piece to the top, then try the taught insertions for this slot. */
  function solveSlot(state, log, stage, slots, k, keep, cands, pre = ['']) {
    const target = slots[k];
    if (C.inPlace(state, target)) return true;
    for (const p of pre) {
      const start = p ? C.apply(C.clone(state), at(k, p)) : C.clone(state);
      if (!allIn(start, keep)) continue;
      const up = lift(start, target, keep);
      if (up === null) continue;
      const base = up ? C.apply(C.clone(start), up) : start;
      for (const cand of [...cands].sort((a, b) => len(a) - len(b))) {
        const seq = at(k, cand);
        const test = C.apply(C.clone(base), seq);
        if (C.inPlace(test, target) && allIn(test, keep)) {
          const full = [p ? at(k, p) : '', up, seq].filter(Boolean).join(' ');
          C.apply(state, full);
          log.push({ stage, piece: target, moves: C.parse(full) });
          return true;
        }
      }
    }
    return false;
  }

  function stageCross(state, log) {
    const cands = [];
    for (const u of U4) for (const tail of ['F2', FLIP + ' U2', "U' R' F R", "U L F' L'", "F' U' R U F2", "F U' L' U F2"]) {
      cands.push((u ? u + ' ' : '') + tail);
    }
    const done = [];
    for (let k = 0; k < 4; k++) {
      if (!solveSlot(state, log, 'cross', CROSS, k, done, cands)) return false;
      done.push(CROSS[k]);
    }
    return true;
  }

  function stageCorners(state, log) {
    const cands = [];
    for (const u of U4) {
      let seq = '';
      for (let n = 1; n <= 6; n++) { seq += (seq ? ' ' : '') + TRIGGER; cands.push((u ? u + ' ' : '') + seq); }
    }
    const done = [];
    for (let k = 0; k < 4; k++) {
      const keep = [...CROSS, ...done];
      // a corner stuck in a bottom slot: one trigger lifts it out, then it goes in from the top
      if (!solveSlot(state, log, 'corners', CORNERS, k, keep, cands, ['', TRIGGER, TRIGGER + ' ' + TRIGGER])) return false;
      done.push(CORNERS[k]);
    }
    return true;
  }

  function stageMiddle(state, log) {
    const cands = [];
    for (const u of U4) for (const yy of Y) for (const ins of [RIGHT, LEFT]) {
      const body = yy ? `${yy} ${ins} ${C.invert(yy).join(' ')}` : ins;
      cands.push((u ? u + ' ' : '') + body);
    }
    const base = [...CROSS, ...CORNERS];
    const done = [];
    for (let k = 0; k < 4; k++) {
      const keep = [...base, ...done];
      // the edge may sit in a middle slot the wrong way round: an insert pushes it back to the top
      const pre = ['', RIGHT, LEFT, 'y ' + RIGHT + " y'", "y' " + RIGHT + ' y', 'y2 ' + RIGHT + ' y2'];
      if (!solveSlot(state, log, 'middle', MIDDLE, k, keep, cands, pre)) return false;
      done.push(MIDDLE[k]);
    }
    return true;
  }

  // ---- the last layer: the three algorithms the course teaches ------------
  const YELLOW_CROSS = "F R U R' U' F'";           // flips three edges of the top face
  const SUNE = "R U R' U R U2 R'";                  // twists three corners of the top face
  const APERM = "R' F R' B2 R F' R' B2 R2";         // sends three top corners round
  const UPERM = "R U' R U R U R U' R' U' R2";       // sends three top edges round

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
    for (const part of seq) {
      C.apply(state, part);
      log.push({ stage, moves: C.parse(part) });
    }
    return test(state);
  }

  const stageYellowCross = (state, log) => runStage(state, log, 'yellow-cross', YELLOW_CROSS, crossUp, 3);
  const stageYellowFace = (state, log) => runStage(state, log, 'yellow-face', SUNE, faceUp, 6);
  const stageCornerPlaces = (state, log) => runStage(state, log, 'corner-places', APERM, cornersPlaced, 3);
  const stageEdgePlaces = (state, log) => runStage(state, log, 'edge-places', UPERM, C.isSolved, 3);

  /** Solves a copy of the cube and returns the steps, or null if something went wrong. */
  function solve(input) {
    const state = C.clone(input);
    const log = [];
    // the course holds the cube white face down, which is how the model starts; if the cube has been turned
    // in the hand, put it back first so the algorithms mean what they say
    const f = state.frame || C.ID;
    if (f.some((v, i) => v !== C.ID[i])) {
      for (const mv of ['x', "x'", 'y', "y'", 'z', "z'", 'x2', 'y2', 'z2']) {
        const t = C.apply(C.clone(state), mv);
        if ((t.frame || C.ID).every((v, i) => v === C.ID[i])) { C.apply(state, mv); log.push({ stage: 'hold', moves: [mv] }); break; }
      }
    }
    const stages = [['cross', stageCross], ['corners', stageCorners], ['middle', stageMiddle], ['yellow-cross', stageYellowCross],
      ['yellow-face', stageYellowFace], ['corner-places', stageCornerPlaces], ['edge-places', stageEdgePlaces]];
    for (const [name, fn] of stages) {
      if (!fn(state, log)) { solve.failedAt = name; solve.lastState = state; return null; }
    }
    solve.failedAt = null;
    if (!C.isSolved(state)) return null;
    const moves = log.flatMap((s) => s.moves);
    return { steps: log.filter((s) => s.moves.length), moves, length: moves.filter((m) => !/^[xyz]/.test(m)).length };
  }

  /** The next few moves from here, for a hint. */
  function hint(state) {
    const s = solve(state);
    if (!s) return null;
    const step = s.steps.find((x) => x.stage !== 'hold');
    return step ? { stage: step.stage, moves: step.moves } : null;
  }

  return { solve, hint, search, withAlg, runStage, ALGS: { YELLOW_CROSS, SUNE, APERM, UPERM }, CROSS, CORNERS, MIDDLE, faceUp, crossUp, cornersPlaced };
});
