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
  function lift(state, target, keep, depth = 4) {
    if (onTop(state, target)) return '';
    if (!depth) return null;
    const seq = search(state, (s) => onTop(s, target) && allIn(s, keep), depth);
    return seq ? seq.join(' ') : null;
  }

  /** Lift the piece to the top, then try the taught insertions for this slot. A candidate is [lining-up turn, taught
      moves]. With `split`, the pop-out, the lift, the lining-up turn and the taught moves are kept as separate steps, so
      a hint shows the taught moves as the lesson writes them (merged, U′ then U R U′ R′ … would read R U′ R′ …). */
  function solveSlot(state, log, stage, slots, k, keep, cands, pre = [''], depth = 4, split = false) {
    const target = slots[k];
    if (C.inPlace(state, target)) return true;
    for (const p of pre) {
      const start = p ? C.apply(C.clone(state), at(k, p)) : C.clone(state);
      if (!allIn(start, keep)) continue;
      const up = lift(start, target, keep, depth);
      if (up === null) continue;
      const base = up ? C.apply(C.clone(start), up) : start;
      for (const cand of [...cands].sort((a, b) => len(a.join(' ')) - len(b.join(' ')))) {
        const parts = cand.filter(Boolean).map((x) => at(k, x));
        const test = C.apply(C.clone(base), parts.join(' '));
        if (C.inPlace(test, target) && allIn(test, keep)) {
          const all = [p ? at(k, p) : '', up, ...parts].filter(Boolean);
          for (const seq of split ? all : [all.join(' ')]) {
            C.apply(state, seq);
            log.push({ stage, piece: target, moves: C.parse(seq) });
          }
          return true;
        }
      }
    }
    return false;
  }

  /** Slot order: the piece the learner was working on first (if it is in this list), then the usual order. */
  const order = (slots, first) => { const f = slots.indexOf(first); return f < 0 ? [0, 1, 2, 3] : [f, ...[0, 1, 2, 3].filter((k) => k !== f)]; };

  function stageCross(state, log, first) {
    const cands = [];
    for (const u of U4) for (const tail of ['F2', FLIP + ' U2', "U' R' F R", "U L F' L'", "F' U' R U F2", "F U' L' U F2"]) {
      cands.push([(u ? u + ' ' : '') + tail]);
    }
    const done = [];
    for (const k of order(CROSS, first)) {
      if (!solveSlot(state, log, 'cross', CROSS, k, done, cands)) return false;
      done.push(CROSS[k]);
    }
    return true;
  }

  function stageCorners(state, log, first) {
    const cands = [];
    for (const u of U4) {
      let seq = '';
      for (let n = 1; n <= 6; n++) { seq += (seq ? ' ' : '') + TRIGGER; cands.push([u, seq]); }
    }
    const done = [];
    for (const k of order(CORNERS, first)) {
      const keep = [...CROSS, ...done];
      // a corner stuck in a bottom slot: one trigger lifts it out, then it goes in from the top
      if (!solveSlot(state, log, 'corners', CORNERS, k, keep, cands, ['', TRIGGER, TRIGGER + ' ' + TRIGGER], 4, true)) return false;
      done.push(CORNERS[k]);
    }
    return true;
  }

  function stageMiddle(state, log, first) {
    const cands = [];
    for (const u of U4) for (const yy of Y) for (const ins of [RIGHT, LEFT]) {
      const body = yy ? `${yy} ${ins} ${C.invert(yy).join(' ')}` : ins;
      cands.push([u, body]);
    }
    const base = [...CROSS, ...CORNERS];
    const done = [];
    for (const k of order(MIDDLE, first)) {
      const keep = [...base, ...done];
      // the edge may sit in a middle slot the wrong way round: an insert pushes it back to the top
      const pre = ['', RIGHT, LEFT, 'y ' + RIGHT + " y'", "y' " + RIGHT + ' y', 'y2 ' + RIGHT + ' y2'];
      // no 4-turn lift can bring a middle-layer edge up without breaking the first layer (all 65,088 tried),
      // so do not search for one (it took seconds): an insert from `pre` pops the edge out instead
      if (!solveSlot(state, log, 'middle', MIDDLE, k, keep, cands, pre, 0, true)) return false;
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
  function solve(input, first) {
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
      if (!fn(state, log, first)) { solve.failedAt = name; solve.lastState = state; return null; }
    }
    solve.failedAt = null;
    if (!C.isSolved(state)) return null;
    const moves = log.flatMap((s) => s.moves);
    return { steps: log.filter((s) => s.moves.length), moves, length: moves.filter((m) => !/^[xyz]/.test(m)).length };
  }

  // ---- hints that always work ----------------------------------------------
  // A learner can hold the cube any way round and can turn the middle slices, so before solving we turn a copy
  // until its centres are home (that is unique), solve that, and translate every move back to how the learner
  // is holding it. Whole-cube turns inside a plan are folded into the face letters, so a hint is only ever
  // face turns, and turns of the same face next to each other are merged (F' F2 becomes F).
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
  /** The same turn written for a cube that has been rotated by M (positions p -> M p). */
  function mapMove(mv, M) {
    const m = /^([UDFBRLMES])(['2]?)$/.exec(mv);
    if (!m) return mv;
    // a middle slice turns the way the face it follows does (M like L, E like D, S like F)
    const follow = { M: 'L', E: 'D', S: 'F' }[m[1]];
    const v = C.mulMV(C.transpose(M), C.VEC[follow || m[1]]).map(Math.round);
    const f = letterFor(v);
    if (!follow) return f + m[2];
    const [sl, flip] = { L: ['M', false], R: ['M', true], D: ['E', false], U: ['E', true], F: ['S', false], B: ['S', true] }[f];
    if (m[2] === '2') return sl + '2';
    return sl + ((m[2] === "'") !== flip ? "'" : '');
  }
  /** A copy turned so its centres are home, and the rotation that did it. */
  function normalize(state) {
    const pU = C.piece(state, 'U').p, pF = C.piece(state, 'F').p;
    for (const r of ROTS) {
      const u = C.mulMV(r.M, pU), f = C.mulMV(r.M, pF);
      if (u[1] === 1 && f[2] === 1) {
        const n = C.apply(C.clone(state), r.seq);
        n.frame = C.ID.slice();
        return { state: n, M: r.M };
      }
    }
    return { state: C.clone(state), M: C.ID.slice() };
  }
  /** Folds whole-cube turns into the face letters, then merges neighbouring turns of one face. */
  function clean(moves) {
    let M = C.ID.slice();
    const out = [];
    for (const mv of C.parse(moves)) {
      if (/^[xyz]/.test(mv)) { const s = C.solved(); s.frame = M; C.apply(s, mv); M = s.frame; continue; }
      out.push(mapMove(mv, M));
    }
    const q = (mv) => (mv.endsWith("'") ? 3 : mv.endsWith('2') ? 2 : 1);
    const merged = [];
    for (const mv of out) {
      const last = merged[merged.length - 1];
      if (last && last[0] === mv[0]) {
        const t = (q(last) + q(mv)) % 4;
        merged.pop();
        if (t) merged.push(mv[0] + ['', '', '2', "'"][t]);
      } else merged.push(mv);
    }
    return merged;
  }
  // ---- picture centres -------------------------------------------------------------
  // On a picture cube a centre can be solved but turned. twists() reads each centre's turn (0-3 quarter
  // turns), and centrePlan() finds the shortest run of known centre-turning sequences that fixes them.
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
  const MACROS = (function () {
    const bases = ["U R L U2 R' L' U R L U2 R' L'", "U M E M' U' M E' M'", "M E M' U M E' M' U'"];
    const out = [], seen = new Set(['000000']);
    // slices are written as the face turns they equal (M = R L' x', ...): the coach looks positions up with the
    // centres put home, so a plan must keep the centres where they are or its positions would never match
    const SLICE = { M: "R L' x'", E: "U D' y'", S: "F' B z" };
    const faces = (seq) => C.parse(seq).flatMap((m) => (SLICE[m[0]] ? (m[1] === '2' ? [m[0], m[0]] : [m]).flatMap((q) => (q[1] === "'" ? C.invert(SLICE[q[0]]) : C.parse(SLICE[q[0]]))) : [m]));
    for (const b of bases) for (const r of ROTS) {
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
  /** A plan from a fixed list of steps (used by lessons that teach their own method, like Roux). */
  function planFrom(start, steps, opts = {}) {
    const n = C.clone(start);
    const out = steps.map((st) => ({ stage: st.stage, piece: st.piece || null, moves: C.parse(st.moves) }));
    return finish(n, out, opts);
  }
  function finish(n, steps, opts) {
    const flat = [];
    steps.forEach((st, i) => st.moves.forEach((mv, j) => flat.push({ mv, step: i, j })));
    const keys = [ckey(n, opts.twist)];
    const s = C.clone(n);
    for (const f of flat) { C.apply(s, f.mv); keys.push(ckey(s, opts.twist)); }
    return { steps, flat, keys };
  }
  const key = (s) => C.facelets(s);
  /** A whole plan for the coach: steps of plain face turns, plus a lookup from "how the cube looks" to
      "how far along the plan we are", so the coach can follow the learner without solving again. */
  function plan(input, opts = {}) {
    const n = normalize(input).state;
    const r = C.isSolved(n) ? { steps: [] } : solve(n, opts.first);
    if (!r) return null;
    const steps = [];
    for (const st of r.steps) {
      const moves = clean(st.moves);
      if (!moves.length) continue;
      steps.push({ stage: st.stage, piece: st.piece || null, moves });
    }
    if (opts.twist) {
      const end = C.clone(n);
      for (const st of steps) C.apply(end, st.moves);
      const cp = centrePlan(end);
      if (cp) cp.forEach((seq) => steps.push({ stage: 'centres', piece: null, moves: seq }));
    }
    return finish(n, steps, opts);
  }

  /** Where the learner is on the coach's plan. `at` is the index the coach showed last (or null), `last` the
      learner's last move. Following by index first means a plan that passes one position twice (a step ends F', the
      next starts F) can never send the learner back round a loop; looking the position up is the fallback. A quarter
      turn of a planned half turn is still on the plan: `half` is then true and `k` stays on that move. */
  function follow(plan, state, twist, at, last) {
    const n = normalize(state), key = ckey(n.state, twist);
    if (!plan) return { n, key };
    if (at != null && plan.keys[at] === key) return { n, key, k: at };
    if (at != null && plan.keys[at + 1] === key) return { n, key, k: at + 1 };
    // one quarter of a planned half turn, checked before the look-up: that position can also lie elsewhere on the plan
    // (after a step that ends U', the first quarter of a U2 is where the kid was one move before)
    if (/^[UDFBRL]'?$/.test(last || '')) {
      const nb = normalize(C.apply(C.clone(state), C.invertMove(last))), kb0 = ckey(nb.state, twist);
      const kb = at != null && plan.keys[at] === kb0 ? at : plan.index.get(kb0);
      if (kb !== undefined && kb < plan.flat.length) {
        const mv = mapMove(plan.flat[kb].mv, nb.M);
        if (mv[0] === last[0] && mv.endsWith('2')) return { n, key, k: kb, half: true };
      }
    }
    return { n, key, k: plan.index.get(key) };
  }
  /** For a lesson that teaches its own method, whose plan must not be swapped for the layer method: how many of the
      learner's last moves to undo to be back on the plan (0 if on it), or -1 if more than `max` would be needed. */
  function wayBack(plan, state, twist, history, max = 8) {
    const s = C.clone(state);
    for (let u = 0; u <= Math.min(max, history.length); u++) {
      if (u) C.apply(s, C.invertMove(history[history.length - u]));
      const k = plan.index.get(ckey(normalize(s).state, twist));
      if (k !== undefined) return u;
    }
    return -1;
  }

  /** The next few moves from here, for a hint. */
  function hint(state) {
    const s = solve(state);
    if (!s) return null;
    const step = s.steps.find((x) => x.stage !== 'hold');
    return step ? { stage: step.stage, moves: step.moves } : null;
  }

  return { solve, hint, plan, planFrom, follow, wayBack, twists, ckey, centrePlan, MACROS, normalize, mapMove, clean, ROTS, search, withAlg, runStage, ALGS: { YELLOW_CROSS, SUNE, APERM, UPERM }, CROSS, CORNERS, MIDDLE, faceUp, crossUp, cornersPlaced };
});
