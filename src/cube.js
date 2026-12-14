/* Cube Quest — the cube itself. No drawing here, no browser: just the 3x3 and what can be done to it.
   Works as a plain <script> (window.CQ) and under node (module.exports), so the same code is tested and shipped.

   The model: 26 cubies. Each has a home position p (x,y,z in -1..1) and an orientation matrix o (3x3, integers).
   A turn rotates the cubies in one slice around an axis. Colours are read from the orientation, so a sticker
   can never be lost or duplicated — unlike a facelet list, which can drift out of a legal state. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CQ = Object.assign(root.CQ || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Faces in a fixed order. The vector is the direction that face points.
  const FACES = ['U', 'D', 'F', 'B', 'R', 'L'];
  const VEC = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
  // The course holds the cube white face down, so that is how a solved cube starts here. The colours sit as on a
  // store-bought cube: yellow up, white down, green front, blue back, orange right, red left.
  const COLOR = { U: 'Y', D: 'W', F: 'G', B: 'B', R: 'O', L: 'R' };

  const AXIS = { U: 1, D: 1, F: 2, B: 2, R: 0, L: 0 };      // which coordinate the slice is chosen by
  const SIGN = { U: 1, D: -1, F: 1, B: -1, R: 1, L: -1 };   // which end of that axis

  const mulMV = (m, v) => [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
  const mulMM = (a, b) => {
    const o = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
    return o;
  };
  /** Rotation by 90° * turns around axis 0=x, 1=y, 2=z, right-handed. */
  function rot(axis, turns) {
    const t = ((turns % 4) + 4) % 4;
    const c = [1, 0, -1, 0][t], s = [0, 1, 0, -1][t];
    if (axis === 0) return [1, 0, 0, 0, c, -s, 0, s, c];
    if (axis === 1) return [c, 0, s, 0, 1, 0, -s, 0, c];
    return [c, -s, 0, s, c, 0, 0, 0, 1];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];

  function solved() {
    const cubies = [];
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
      if (!x && !y && !z) continue;
      cubies.push({ home: [x, y, z], p: [x, y, z], o: ID.slice() });
    }
    // `frame` is how the whole cube has been turned in the hand. Face turns leave it alone; x, y and z change it.
    // "Solved" means every cubie sits where the frame says it should, so turning the cube never counts as a scramble.
    return { cubies, frame: ID.slice() };
  }

  const clone = (s) => ({ cubies: s.cubies.map((c) => ({ home: c.home.slice(), p: c.p.slice(), o: c.o.slice() })), frame: (s.frame || ID).slice() });
  const transpose = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

  /** Which way a face letter points right now. Letters are read in the hand's frame, as a person reads them:
      after you turn the whole cube, R means the face that is on your right now. */
  function dirOf(state, f) {
    const v = mulMV(state.frame || ID, VEC[f]).map(Math.round);
    const ax = v.findIndex((x) => x !== 0);
    return { ax, sg: v[ax] };
  }

  /** One quarter turn (or several) of a face. `turns` is 1 (clockwise), -1 (counterclockwise) or 2.
      Face letters mean what the person in front of the cube sees: R is the face on their right, always. */
  function turn(state, face, turns = 1) {
    const ax = AXIS[face], sg = SIGN[face];
    // Clockwise seen from outside the face. In a right-handed frame that is a rotation by -turns around the
    // axis the face points along, so R (which points along +x) sends F to U.
    const m = rot(ax, -sg * turns);
    for (const c of state.cubies) {
      if (c.p[ax] !== sg) continue;
      c.p = mulMV(m, c.p).map((v) => Math.round(v));
      c.o = mulMM(m, c.o);
    }
    return state;
  }

  /** The colour of the sticker that this cubie shows in direction `dir` (a face vector), or null. */
  function stickerAt(cubie, dir) {
    // A sticker on the cubie's home face f shows in direction o * VEC[f].
    for (const f of FACES) {
      const v = mulMV(cubie.o, VEC[f]).map(Math.round);
      if (v[0] === dir[0] && v[1] === dir[1] && v[2] === dir[2]) {
        // the sticker exists only if the cubie's home position had a face there
        return cubie.home[AXIS[f]] === SIGN[f] ? COLOR[f] : null;
      }
    }
    return null;
  }

  /** Facelets of one face, read left-to-right, top-to-bottom as a viewer of that face sees it. */
  const READ = {
    U: { row: [0, 0, -1], col: [1, 0, 0], n: [0, 1, 0] },
    D: { row: [0, 0, 1], col: [1, 0, 0], n: [0, -1, 0] },
    F: { row: [0, -1, 0], col: [1, 0, 0], n: [0, 0, 1] },
    B: { row: [0, -1, 0], col: [-1, 0, 0], n: [0, 0, -1] },
    R: { row: [0, -1, 0], col: [0, 0, -1], n: [1, 0, 0] },
    L: { row: [0, -1, 0], col: [0, 0, 1], n: [-1, 0, 0] },
  };
  function face(state, f) {
    const { row, col, n } = READ[f];
    const out = [];
    for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) {
      const pos = [n[0] + row[0] * r + col[0] * c, n[1] + row[1] * r + col[1] * c, n[2] + row[2] * r + col[2] * c];
      const cubie = state.cubies.find((q) => q.p[0] === pos[0] && q.p[1] === pos[1] && q.p[2] === pos[2]);
      out.push(cubie ? stickerAt(cubie, n) : '?');
    }
    return out;
  }
  /** All six faces as one 54-character string, in the order U R F D L B (the usual one). */
  const facelets = (state) => ['U', 'R', 'F', 'D', 'L', 'B'].map((f) => face(state, f).join('')).join('');

  /** Solved means every sticker points the way the frame says it should. A centre may be spun about its own
      axis - you cannot see that on a normal cube - so stickers are compared, not orientation matrices. */
  const isSolved = (state) => {
    const f = state.frame || ID;
    return state.cubies.every((c) => {
      const want = mulMV(f, c.home).map(Math.round);
      if (!c.p.every((v, i) => v === want[i])) return false;
      for (const face of FACES) {
        if (c.home[AXIS[face]] !== SIGN[face]) continue;          // no sticker on this side
        const now = mulMV(c.o, VEC[face]).map(Math.round);
        const should = mulMV(f, VEC[face]).map(Math.round);
        if (!now.every((v, i) => v === should[i])) return false;
      }
      return true;
    });
  };

  // ---- move notation -------------------------------------------------------
  const MOVE_RE = /^([UDFBRLMESxyz])(['2]?)$/;
  // Slice and whole-cube moves are written as the face turns they are equal to.
  const EXPAND = {
    M: ["R", "L'", "x'"], E: ["U", "D'", "y'"], S: ["F'", "B", "z"],
    x: ["R", "L'", "__rotX"], y: ["U", "D'", "__rotY"], z: ["F", "B'", "__rotZ"],
  };

  function parse(seq) {
    if (Array.isArray(seq)) return seq.slice();
    return String(seq).trim().split(/\s+/).filter(Boolean);
  }

  /** Applies a sequence like "R U R' U'". Whole-cube rotations turn all three slices. */
  function apply(state, seq) {
    for (const mv of parse(seq)) {
      const m = MOVE_RE.exec(mv);
      if (!m) throw new Error('bad move: ' + mv);
      const [, letter, suffix] = m;
      const turns = suffix === "'" ? -1 : suffix === '2' ? 2 : 1;
      if (FACES.includes(letter)) { turn(state, letter, turns); continue; }
      // slices and whole-cube turns follow a face: M follows L, E follows D, S and z follow F, x follows R, y follows U
      const slice = { M: 'L', E: 'D', S: 'F' }[letter];
      if (slice) {
        const ax = AXIS[slice], sg = SIGN[slice];
        rotateAll(state, ax, -sg * turns, (p) => p[ax] === 0);
        continue;
      }
      const whole = { x: 'R', y: 'U', z: 'F' }[letter];
      if (whole) {
        const ax = AXIS[whole], sg = SIGN[whole];
        rotateAll(state, ax, -sg * turns, () => true, true);
        continue;
      }
    }
    return state;
  }
  function rotateAll(state, axis, turns, keep, whole = false) {
    const m = rot(axis, turns);
    for (const c of state.cubies) {
      if (!keep(c.p)) continue;
      c.p = mulMV(m, c.p).map((v) => Math.round(v));
      c.o = mulMM(m, c.o);
    }
    if (whole) state.frame = mulMM(m, state.frame || ID);
  }

  const invertMove = (mv) => (mv.endsWith("'") ? mv.slice(0, -1) : mv.endsWith('2') ? mv : mv + "'");
  const invert = (seq) => parse(seq).slice().reverse().map(invertMove);

  /** A random scramble of `n` moves, never turning the same face twice in a row. */
  function scramble(n = 22, rnd = Math.random) {
    const out = [];
    let last = '', last2 = '';
    while (out.length < n) {
      const f = FACES[Math.floor(rnd() * 6)];
      if (f === last) continue;
      // avoid R L R, which is really two moves
      if (f === last2 && AXIS[f] === AXIS[last]) continue;
      const s = ["", "'", '2'][Math.floor(rnd() * 3)];
      out.push(f + s);
      last2 = last; last = f;
    }
    return out;
  }

  // ---- naming pieces, so lessons can talk about them -----------------------
  /** The cubie whose home is this set of faces, e.g. piece(state, 'UF') is the white-green edge. */
  function piece(state, faces) {
    const home = [0, 0, 0];
    for (const f of faces.split('')) home[AXIS[f]] = SIGN[f];
    return state.cubies.find((c) => c.home[0] === home[0] && c.home[1] === home[1] && c.home[2] === home[2]);
  }
  /** Where that piece is now, in the hand's own frame: 'RF' means its first colour points right, second forward.
      Because it is read in the frame, turning the whole cube does not change the answer. */
  function whereIs(state, faces) {
    const c = piece(state, faces);
    const inv = transpose(state.frame || ID);
    const out = [];
    for (const f of faces.split('')) {
      const v = mulMV(inv, mulMV(c.o, VEC[f])).map(Math.round);
      out.push(FACES.find((g) => VEC[g].every((x, i) => x === v[i])));
    }
    return out.join('');
  }
  const inPlace = (state, faces) => whereIs(state, faces) === faces;

  return { FACES, VEC, COLOR, solved, clone, transpose, dirOf, turn, apply, parse, invert, invertMove, scramble, face, facelets, isSolved, stickerAt, piece, whereIs, inPlace, rot, mulMV, mulMM, ID, AXIS, SIGN };
});
