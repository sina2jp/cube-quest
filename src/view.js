/* Cube Quest - the 3D view. It draws the cube that src/cube.js is keeping track of, animates turns, and lets
   you drag a layer round with the mouse or a finger. The model is the single source of truth: the view only
   ever shows what the model says, and a drag is turned into a move and handed back to the model.
   Plain <script>: sets window.CQ.View. Needs three.js. */
(function (root) {
  'use strict';
  const CQ = (root.CQ = root.CQ || {});
  const C = CQ;
  const FACE_DIR = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };
  // which way "up" and "right" point on each face, so a tile picture is laid out the right way
  const FRAME = {
    U: { u: [0, 0, -1], r: [1, 0, 0] }, D: { u: [0, 0, 1], r: [1, 0, 0] },
    F: { u: [0, 1, 0], r: [1, 0, 0] }, B: { u: [0, 1, 0], r: [-1, 0, 0] },
    R: { u: [0, 1, 0], r: [0, 0, -1] }, L: { u: [0, 1, 0], r: [0, 0, 1] },
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const AXIS_NAME = ['x', 'y', 'z'];

  function roundedSquare(half, radius) {
    const s = new THREE.Shape();
    const h = half, r = Math.min(radius, h);
    s.moveTo(-h + r, -h);
    s.lineTo(h - r, -h); s.quadraticCurveTo(h, -h, h, -h + r);
    s.lineTo(h, h - r); s.quadraticCurveTo(h, h, h - r, h);
    s.lineTo(-h + r, h); s.quadraticCurveTo(-h, h, -h, h - r);
    s.lineTo(-h, -h + r); s.quadraticCurveTo(-h, -h, -h + r, -h);
    return new THREE.ShapeGeometry(s, 8);
  }

  function create(canvas, opts = {}) {
    const view = {
      state: opts.state || C.solved(),
      busy: false, queue: [], needs: true,
      theta: 0.62, phi: 0.5, style: null,
      speed: 1,        // automatic moves: a 420 ms turn and a 260 ms pause, times this (bigger is slower)
      invert: false,   // flips background drag (and, in the app, the arrow keys)
      onMove: opts.onMove || (() => {}),
      onIdle: opts.onIdle || (() => {}),
      onTap: opts.onTap || null,
      glow: new Set(), turn: new Set(), arrowMove: null,
    };
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) {
      return null;
    }
    renderer.setPixelRatio(Math.min(2, root.devicePixelRatio || 1));
    if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.SRGBColorSpace !== undefined && 'outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const ray = new THREE.Raycaster();
    const m4 = new THREE.Matrix4();
    const hemi = new THREE.HemisphereLight(0xffffff, 0x27304f, 0.95); scene.add(hemi);
    const key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(5, 8, 6); scene.add(key);
    const fill = new THREE.DirectionalLight(0xc8d8ff, 0.3); fill.position.set(-6, -4, -5); scene.add(fill);
    // The lights turn with the view, so whichever side faces the kid is lit as the front is in the standard view.
    // Lights fixed in the room washed out the face that looked into them once the view was turned (a pale, "see-through"
    // side), and left the white face grey-blue when seen from below.
    let layerTint = false;
    const LIGHTS = [hemi, key, fill].map((l) => ({ l, home: l.position.clone() }));
    const stdCam = new THREE.PerspectiveCamera();

    const bodyGeo = new THREE.BoxGeometry(0.97, 0.97, 0.97);
    const haloGeo = new THREE.BoxGeometry(1.12, 1.12, 1.12);
    const haloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf4a922).convertSRGBToLinear(), side: THREE.BackSide });
    const turnGeo = new THREE.BoxGeometry(1.07, 1.07, 1.07);
    const turnMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x35d6ff).convertSRGBToLinear(), side: THREE.BackSide });
    // A glowing piece also lights up: a see-through square on the middle of each of its stickers. The outline alone shows
    // only in the thin gaps between pieces (hardly at all on big stickers or a light cube); the sticker's own rim stays
    // untouched so the outline keeps its contrast. Colours per style: styles.js `cue`.
    const tintGeos = [[1.004, 0.62, 0.62], [0.62, 1.004, 0.62], [0.62, 0.62, 1.004]].map((d) => new THREE.BoxGeometry(...d));
    const tintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false });
    const layerTintMat = new THREE.MeshBasicMaterial({ color: 0x35d6ff, transparent: true, opacity: 0.3, depthWrite: false });
    const arrowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x35d6ff).convertSRGBToLinear() });
    let arrow = null;
    const pieces = [];           // one per cubie, in the model's order
    let stickerMeshes = [];
    let faceMats = {}, faceTex = {};

    view.state.cubies.forEach((cubie, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.55 }));
      const halo = new THREE.Mesh(haloGeo, haloMat); halo.visible = false;
      const halo2 = new THREE.Mesh(turnGeo, turnMat); halo2.visible = false;
      const tint = new THREE.Group(); tint.visible = false;
      for (const geo of tintGeos) tint.add(new THREE.Mesh(geo, tintMat));
      const tint2 = new THREE.Group(); tint2.visible = false;
      for (const geo of tintGeos) tint2.add(new THREE.Mesh(geo, layerTintMat));
      g.add(body); g.add(halo); g.add(halo2); g.add(tint); g.add(tint2);
      const stickers = [];
      for (const f of Object.keys(FACE_DIR)) {
        const dir = FACE_DIR[f];
        const ax = dir.findIndex((v) => v !== 0);
        if (cubie.home[ax] !== dir[ax]) continue;          // this cubie has no sticker on that side
        const fr = FRAME[f];
        stickers.push({ f, row: 1 - dot(cubie.home, fr.u), col: dot(cubie.home, fr.r) + 1, mesh: null });
      }
      g.position.set(cubie.home[0], cubie.home[1], cubie.home[2]);
      scene.add(g);
      pieces.push({ i, g, body, halo, halo2, tint, tint2, stickers });
    });

    function applyStyle(id) {
      const st = (CQ.STYLES || []).find((s) => s.id === id) || (CQ.STYLES || [])[0];
      if (!st) return;
      view.style = st;
      const cue = st.cue || {};
      haloMat.color.set(cue.glow || '#f4a922').convertSRGBToLinear();
      turnMat.color.set(cue.turn || '#35d6ff').convertSRGBToLinear();
      tintMat.color.set(cue.tint || '#ffffff').convertSRGBToLinear();
      tintMat.opacity = cue.tintOpacity || 0.4;
      layerTint = !!cue.layerTint;
      if (layerTint) { layerTintMat.color.set(cue.layerTint).convertSRGBToLinear(); layerTintMat.opacity = cue.layerTintOpacity || 0.3; }
      Object.values(faceMats).forEach((m) => m.dispose());
      Object.values(faceTex).forEach((t) => t.dispose());
      faceMats = {}; faceTex = {};
      const aniso = renderer.capabilities.getMaxAnisotropy();
      for (const letter of CQ.STYLE_LETTERS) {
        const slot = CQ.STYLE_SLOT[letter];
        let map = null;
        if (st.mode !== 'color') {
          map = new THREE.CanvasTexture(st.mode === 'tile' ? st.face(slot, 512) : st.pat(slot, 256));
          if ('encoding' in map) map.encoding = THREE.sRGBEncoding;
          map.anisotropy = aniso;
          faceTex[letter] = map;
        }
        faceMats[letter] = new THREE.MeshStandardMaterial({
          color: new THREE.Color(st.mode === 'color' ? st.c[letter] : '#ffffff').convertSRGBToLinear(),
          map, roughness: st.rough ?? 0.42, metalness: 0,
          emissive: new THREE.Color(st.glowc ? st.c[letter] : '#000000').convertSRGBToLinear(),
          emissiveIntensity: st.glowc ? 0.45 : 0,
        });
      }
      const quat = {};
      for (const f of Object.keys(FACE_DIR)) {
        const fr = FRAME[f];
        quat[f] = new THREE.Quaternion().setFromRotationMatrix(
          new THREE.Matrix4().makeBasis(new THREE.Vector3(...fr.r), new THREE.Vector3(...fr.u), new THREE.Vector3(...FACE_DIR[f])));
      }
      for (const p of pieces) {
        p.body.material.color.set(st.body).convertSRGBToLinear();
        for (const s of p.stickers) {
          if (s.mesh) { p.g.remove(s.mesh); s.mesh.geometry.dispose(); }
          const geo = roundedSquare(st.hs ?? 0.43, st.rad ?? 0.09);
          const pos = geo.attributes.position, uv = geo.attributes.uv;
          for (let k = 0; k < pos.count; k++) {
            const x = pos.getX(k), y = pos.getY(k);
            if (st.mode === 'tile') uv.setXY(k, (s.col + x + 0.5) / 3, (2 - s.row + y + 0.5) / 3);
            else uv.setXY(k, x + 0.5, y + 0.5);
          }
          uv.needsUpdate = true;
          const letter = C.COLOR[s.f];
          const mesh = new THREE.Mesh(geo, faceMats[letter]);
          const dir = FACE_DIR[s.f];
          mesh.position.set(dir[0] * 0.492, dir[1] * 0.492, dir[2] * 0.492);
          mesh.quaternion.copy(quat[s.f]);
          mesh.userData.piece = p;
          s.mesh = mesh;
          p.g.add(mesh);
        }
      }
      stickerMeshes = pieces.flatMap((p) => p.stickers.map((s) => s.mesh));
      sync();
    }

    /** Puts every mesh where the model says its cubie is. */
    function sync() {
      view.state.cubies.forEach((c, i) => {
        const p = pieces[i];
        p.g.position.set(c.p[0], c.p[1], c.p[2]);
        const o = c.o;
        m4.set(o[0], o[1], o[2], 0, o[3], o[4], o[5], 0, o[6], o[7], o[8], 0, 0, 0, 0, 1);
        p.g.quaternion.setFromRotationMatrix(m4);
        p.halo.visible = view.glow.has(i);
        p.tint.visible = view.glow.has(i);
        p.halo2.visible = !view.glow.has(i) && view.turn.has(i);
        p.tint2.visible = layerTint && p.halo2.visible;
      });
      view.needs = true;
    }

    function placeCamera() {
      const a = camera.aspect || 1;
      const r = (a < 1 ? 13.2 / Math.max(a, 0.55) : 13.2) * 1.1;   // a little room round the cube for the turn arrow
      camera.position.set(r * Math.cos(view.phi) * Math.sin(view.theta), r * Math.sin(view.phi), r * Math.cos(view.phi) * Math.cos(view.theta));
      const look = new THREE.Vector3(0, a < 1 ? -0.75 : -0.35, 0);
      camera.lookAt(look);
      stdCam.position.set(Math.cos(0.5) * Math.sin(0.62), Math.sin(0.5), Math.cos(0.5) * Math.cos(0.62)).multiplyScalar(r);
      stdCam.lookAt(look);
      const turnQ = camera.quaternion.clone().multiply(stdCam.quaternion.clone().invert());
      for (const { l, home } of LIGHTS) l.position.copy(home).applyQuaternion(turnQ);
      if (view.arrowMove) buildArrow(view.arrowMove);
      if (view.handMove) { view.needs = true; requestAnimationFrame(() => drawHand()); }
      view.needs = true;
    }
    /** A curved arrow round the layer that the next move turns, so "R" becomes a picture. */
    // x, y and z (a turn of the whole cube) get an arrow round the top and one round the bottom, both the same way
    const SPEC = {
      U: [1, 1, -1], D: [1, -1, 1], F: [2, 1, -1], B: [2, -1, 1], R: [0, 1, -1], L: [0, -1, 1], M: [0, 0, 1], E: [1, 0, 1], S: [2, 0, -1],
      x: [0, 0, -1], y: [1, 0, -1], z: [2, 0, -1],
    };
    function buildArrow(move) {
      if (arrow) { scene.remove(arrow); arrow.traverse((o) => o.geometry && o.geometry.dispose()); arrow = null; }
      const m = /^([UDFBRLMESxyz])(['2]?)$/.exec(move || '');
      if (!m) { view.needs = true; return; }
      const [ax, layer, sense] = SPEC[m[1]];
      const whole = /[xyz]/.test(m[1]);
      const turns = m[2] === "'" ? -1 : m[2] === '2' ? 2 : 1;
      const sgn = Math.sign(sense * turns);
      const A = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
      const a = A[ax], u = A[(ax + 1) % 3], v = A[(ax + 2) % 3];       // u x v = a, so +angle is a +turn about a
      const cam = camera.position;
      const mid = Math.atan2(cam.dot(v), cam.dot(u));
      const R = whole ? 2.5 : 2.3, span = (whole ? 0.7 : 0.62) * Math.PI;
      const g = new THREE.Group();
      for (const lv of whole ? [1.05, -1.05] : [layer]) {
        const pts = [];
        for (let k = 0; k <= 40; k++) {
          const th = mid - sgn * span / 2 + sgn * span * (k / 40);
          pts.push(a.clone().multiplyScalar(lv).add(u.clone().multiplyScalar(R * Math.cos(th))).add(v.clone().multiplyScalar(R * Math.sin(th))));
        }
        g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, whole ? 0.085 : 0.07, 8, false), arrowMat));
        const heads = turns === 2 ? [40, 26] : [40];
        for (const h of heads) {
          const end = pts[h], prev = pts[h - 2];
          const dir = end.clone().sub(prev).normalize();
          const cone = new THREE.Mesh(new THREE.ConeGeometry(whole ? 0.24 : 0.2, 0.5, 18), arrowMat);
          cone.position.copy(end).add(dir.clone().multiplyScalar(0.12));
          cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
          g.add(cone);
        }
      }
      arrow = g;
      scene.add(g);
      view.needs = true;
    }
    function setArrow(move) { view.arrowMove = move || null; buildArrow(view.arrowMove); }

    // ---- "swipe here": a dot on the cube that slides the way to swipe --------------------------
    // For a move we try every visible sticker of that layer, work out which way it moves on screen, and keep
    // only spots where a real drag in that direction gives exactly this move (checked with dragToMove), so the
    // dot can never show a swipe that would do something else.
    const stage = canvas.parentElement;
    const NS = 'http://www.w3.org/2000/svg';
    const handSvg = document.createElementNS(NS, 'svg');
    handSvg.setAttribute('class', 'hand');
    stage.appendChild(handSvg);
    function swipeHint(move) {
      const m = /^([UDFBRLMES])(['2]?)$/.exec(move || '');
      if (!m) return null;
      const [ax, layer, sense] = SPEC[m[1]];
      const turns = m[2] === "'" ? -1 : m[2] === '2' ? 2 : 1;
      const sgn = Math.sign(sense * turns);
      const A = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)][ax];
      const cam = camera.position.clone().normalize();
      const r = canvas.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      let best = null;
      view.state.cubies.forEach((c, i) => {
        if (c.p[ax] !== layer) return;
        for (const f of Object.keys(FACE_DIR)) {
          const n = FACE_DIR[f], nax = n.findIndex((v) => v !== 0);
          if (nax === ax || c.p[nax] !== n[nax]) continue;
          const nv = new THREE.Vector3(...n);
          const facing = nv.dot(cam);
          if (facing < 0.2) continue;
          const point = new THREE.Vector3(...c.p).add(nv.clone().multiplyScalar(0.5));
          const vel = new THREE.Vector3().crossVectors(A, point).multiplyScalar(sgn);
          vel.sub(nv.clone().multiplyScalar(vel.dot(nv)));
          if (vel.lengthSq() < 1e-6) continue;
          const a = project(point), b = project(point.clone().add(vel.normalize().multiplyScalar(0.5)));
          let dx = b[0] - a[0], dy = b[1] - a[1];
          const len = Math.hypot(dx, dy);
          if (len < 4) continue;
          dx = dx / len * 110; dy = dy / len * 110;
          const got = dragToMove({ piece: { i }, point, normal: n }, dx, dy);
          if (!got || got[0] !== m[1] || (m[2] !== '2' && got !== move)) continue;
          const score = facing * len * (c.p.filter((v) => v === 0).length + 1);
          if (!best || score > best.score) best = { score, x: a[0] + r.left - sr.left, y: a[1] + r.top - sr.top, dx, dy, mv: got, face: n, ax, layer };
        }
      });
      return best;
    }
    function drawHand() {
      handSvg.textContent = '';
      const h = view.handMove && !view.busy ? swipeHint(view.handMove) : null;
      view.handAt = h;                     // where the dot starts and which way it goes (a swipe near it follows it)
      if (!h) { handSvg.style.display = 'none'; return; }
      handSvg.style.display = '';
      const x2 = h.x + h.dx, y2 = h.y + h.dy;
      const mk = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
      const ang = Math.atan2(h.dy, h.dx);
      const head = [[x2, y2], [x2 - 24 * Math.cos(ang - 0.5), y2 - 24 * Math.sin(ang - 0.5)], [x2 - 24 * Math.cos(ang + 0.5), y2 - 24 * Math.sin(ang + 0.5)]];
      handSvg.append(mk('line', { x1: h.x, y1: h.y, x2, y2, stroke: '#0b1220', 'stroke-width': 14, 'stroke-linecap': 'round' }));
      handSvg.append(mk('line', { x1: h.x, y1: h.y, x2, y2, stroke: '#ffffff', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '2 10' }));
      handSvg.append(mk('polygon', { points: head.map((q) => q.join(',')).join(' '), fill: '#ffffff', stroke: '#0b1220', 'stroke-width': 2 }));
      const dot = mk('circle', { r: 17, fill: 'rgba(255,255,255,.92)', stroke: '#35d6ff', 'stroke-width': 4 });
      dot.append(mk('animateMotion', { dur: '1.3s', repeatCount: 'indefinite', path: `M${h.x} ${h.y}L${x2} ${y2}`, keyTimes: '0;0.75;1', keyPoints: '0;1;1', calcMode: 'linear' }));
      handSvg.append(dot);
    }
    function setHand(move) { view.handMove = move || null; drawHand(); }
    /** Which way the swipe goes on screen, as an arrow, for the words in the step card. */
    function swipeGlyph(move) {
      const h = swipeHint(move);
      if (!h) return '';
      const a = Math.atan2(h.dy, h.dx) * 180 / Math.PI;
      return ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'][((Math.round(a / 45) % 8) + 8) % 8];
    }

    /** On a small screen the cube's top edge sat right under the buttons over the stage (Scramble, Undo, Reset, Hints),
        where a touch meant for the cube could land on a button (Chrome moves a touch that close onto it). Then the
        picture slides down until the cube, seen from the standard view, is clear of them, but never off the bottom. */
    function clearOfButtons(w, h) {
      camera.clearViewOffset();
      const tools = stage.querySelector('#tools');
      if (!tools || !tools.offsetHeight) return;
      const free = tools.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + 16;
      const was = [view.theta, view.phi];
      view.theta = 0.62; view.phi = 0.5; placeCamera(); camera.updateMatrixWorld();
      let top = Infinity, bottom = -Infinity;
      for (const x of [-1.5, 1.5]) for (const y of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) {
        const q = new THREE.Vector3(x, y, z).project(camera), py = (1 - q.y) / 2 * h;
        top = Math.min(top, py); bottom = Math.max(bottom, py);
      }
      [view.theta, view.phi] = was; placeCamera();
      const d = Math.min(free - top, h - 8 - bottom);
      if (d > 0) camera.setViewOffset(w, h, 0, -d, w, h);
    }
    function resize() {
      const el = canvas.parentElement;
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      placeCamera();
      clearOfButtons(w, h);
      if (view.handMove) requestAnimationFrame(() => drawHand());
    }

    const reduced = () => root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** Animates one move, then applies it to the model. */
    function animate(move, ms) {
      ms = Math.max(1, Math.min(5000, Number(ms) || 1));    // whatever the speed setting says, a turn always ends
      return new Promise((done) => {
        const m = /^([UDFBRLMESxyz])(['2]?)$/.exec(move);
        if (!m) { done(); return; }
        const [, letter, suffix] = m;
        const turns = suffix === "'" ? -1 : suffix === '2' ? 2 : 1;
        const spec = {
          U: [1, [1], -1], D: [1, [-1], 1], F: [2, [1], -1], B: [2, [-1], 1], R: [0, [1], -1], L: [0, [-1], 1],
          M: [0, [0], 1], E: [1, [0], 1], S: [2, [0], -1],
          x: [0, [-1, 0, 1], -1], y: [1, [-1, 0, 1], -1], z: [2, [-1, 0, 1], -1],
        }[letter];
        const [axis, layers, sense] = spec;
        const sel = pieces.filter((p) => layers.includes(view.state.cubies[p.i].p[axis]));
        const pivot = new THREE.Group();
        scene.add(pivot);
        sel.forEach((p) => pivot.attach(p.g));
        const total = sense * turns * Math.PI / 2;
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / ms);
          const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
          pivot.rotation[AXIS_NAME[axis]] = total * e;
          view.needs = true;
          if (k < 1) requestAnimationFrame(step);
          else {
            sel.forEach((p) => scene.attach(p.g));
            scene.remove(pivot);
            C.apply(view.state, move);
            sync();
            done();
          }
        };
        requestAnimationFrame(step);
      });
    }

    /** Queues moves. `opts.fast` for replaying a long sequence. */
    function run(moves, opts = {}) {
      const list = C.parse(moves);
      view.queue.push(...list.map((m) => ({ m, opts })));
      if (!view.busy) pump();
      return new Promise((res) => { view.queue.push({ done: res }); if (!view.busy) pump(); });
    }
    async function pump() {
      view.busy = true;
      while (view.queue.length) {
        const item = view.queue.shift();
        if (item.done) { item.done(); continue; }
        const auto = item.opts.auto || item.opts.slow;
        const ms = item.opts.fast ? 60 : reduced() ? 20 : auto ? 420 * view.speed : 170;
        if (view.arrowMove || view.turn.size || view.handMove) { view.turn = new Set(); setArrow(null); setHand(null); sync(); }
        if (item.opts.onStep) item.opts.onStep(item.m);
        await animate(item.m, ms);
        view.onMove(item.m, item.opts);
        // a short rest between automatic moves, so each one can be followed
        if (auto && !reduced() && view.queue.some((q) => !q.done)) await new Promise((r) => setTimeout(r, 260 * view.speed));
      }
      view.busy = false;
      view.onIdle();
    }

    // ---- dragging ---------------------------------------------------------
    // At rest the cube is a 3x3x3 box, so where the ray meets that box says which piece and which face was grabbed.
    // The black lines between stickers (a quarter of the cube) and the seams between pieces count as that piece too.
    const BOX = new THREE.Box3(new THREE.Vector3(-1.5, -1.5, -1.5), new THREE.Vector3(1.5, 1.5, 1.5));
    function hit(ev) {
      const r = canvas.getBoundingClientRect();
      const v = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, camera);
      const point = ray.ray.intersectBox(BOX, new THREE.Vector3());
      if (!point) return null;
      const q = point.toArray();
      const ax = [0, 1, 2].reduce((b, a) => (Math.abs(q[a]) > Math.abs(q[b]) ? a : b), 0);
      const normal = [0, 0, 0];
      normal[ax] = Math.sign(q[ax]);
      const cell = q.map((x, a) => (a === ax ? normal[a] : Math.max(-1, Math.min(1, Math.round(x)))));
      const i = view.state.cubies.findIndex((c) => c.p[0] === cell[0] && c.p[1] === cell[1] && c.p[2] === cell[2]);
      return i < 0 ? null : { piece: pieces[i], point, normal };
    }
    const project = (v3) => {
      const p = v3.clone().project(camera);
      const r = canvas.getBoundingClientRect();
      return [(p.x + 1) / 2 * r.width, (1 - p.y) / 2 * r.height];
    };

    function dragToMove(start, dx, dy) {
      // The two directions you can drag on this face: find which one the drag followed.
      const n = new THREE.Vector3(...start.normal);
      const best = { score: 0, move: null };
      for (const axis of [0, 1, 2]) {
        if (Math.abs(start.normal[axis]) === 1) continue;        // cannot turn about the face you are touching
        const a = new THREE.Vector3(axis === 0 ? 1 : 0, axis === 1 ? 1 : 0, axis === 2 ? 1 : 0);
        // how the very point under the finger would move for a positive turn: a x p. Using the touched point (not
        // just the face) means the layer always starts moving the way you pushed, even at the far corners.
        const tangent = new THREE.Vector3().crossVectors(a, start.point);
        const o = project(start.point);
        if (tangent.lengthSq() < 1e-6) continue;
        const t = project(start.point.clone().add(tangent.normalize().multiplyScalar(0.4)));
        const vx = t[0] - o[0], vy = t[1] - o[1];
        const len = Math.hypot(vx, vy) || 1;
        const score = (dx * vx + dy * vy) / len;
        if (Math.abs(score) > Math.abs(best.score)) {
          const cubie = view.state.cubies[start.piece.i];
          const layer = cubie.p[axis];
          best.score = score;
          best.move = { axis, layer, dir: Math.sign(score) };
        }
      }
      if (!best.move || Math.abs(best.score) < 8) return null;
      const { axis, layer, dir } = best.move;
      const LETTER = {
        '0:1': ['R', "R'"], '0:-1': ["L'", 'L'], '0:0': ["M'", 'M'],
        '1:1': ['U', "U'"], '1:-1': ["D'", 'D'], '1:0': ["E'", 'E'],
        '2:1': ['F', "F'"], '2:-1': ["B'", 'B'], '2:0': ["S", "S'"],
      }[`${axis}:${layer}`];
      if (!LETTER) return null;
      // dir > 0 is a positive (right-handed) turn about the axis, which is the way the finger pushed.
      // R, U, F, S are negative turns about their axis and L, D, B, M, E positive ones, so pick accordingly.
      return dir > 0 ? LETTER[1] : LETTER[0];
    }

    let down = null, orbiting = false, lastX = 0, lastY = 0, moved = false, tapHit = null, tapX = 0, tapY = 0, late = null, snap = null;
    // While a hint dot is showing, a swipe that starts near the dot's start (or anywhere on the dot's own strip) and goes
    // its way makes the hinted move, whatever is right under the finger: the dot often sits on a thin strip of a side face
    // (front or back turns), and a finger a little off it turned a middle layer; at a corner of the strip an upward swipe
    // could read as a turn of the bottom row. Without a dot, swipes work exactly as before.
    const SNAP_PX = 45, SNAP_COS = Math.cos(40 * Math.PI / 180);
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (ev) => {
      canvas.setPointerCapture(ev.pointerId);
      lastX = ev.clientX; lastY = ev.clientY; moved = false;
      down = view.busy ? null : hit(ev);
      // a swipe that starts while a turn is still finishing waits for it, instead of spinning the camera
      late = view.busy ? { clientX: ev.clientX, clientY: ev.clientY } : null;
      tapHit = down; tapX = ev.clientX; tapY = ev.clientY;
      const h = !view.busy && view.handAt, sr = stage.getBoundingClientRect();
      // near the dot, or anywhere on the dot's own strip (the hinted layer, on the face the dot is on)
      const onStrip = h && down && down.normal.every((v, i) => v === h.face[i]) && view.state.cubies[down.piece.i].p[h.ax] === h.layer;
      snap = h && (onStrip || Math.hypot(ev.clientX - sr.left - h.x, ev.clientY - sr.top - h.y) <= SNAP_PX) ? h : null;
      orbiting = !down && !late && !snap;
    });
    canvas.addEventListener('pointermove', (ev) => {
      const dx = ev.clientX - lastX, dy = ev.clientY - lastY;
      if (orbiting && (ev.buttons || ev.pressure)) {
        const sg = view.invert ? -1 : 1;   // by default the cube follows the finger
        view.theta -= sg * dx * 0.008;
        view.phi = Math.max(-1.2, Math.min(1.2, view.phi + sg * dy * 0.008));
        lastX = ev.clientX; lastY = ev.clientY;
        placeCamera();
        moved = true;
        return;
      }
      if (snap) {
        if (Math.hypot(dx, dy) < 10) return;
        const h = snap;
        snap = null;
        if ((dx * h.dx + dy * h.dy) / (Math.hypot(dx, dy) * Math.hypot(h.dx, h.dy)) >= SNAP_COS) {
          down = null; tapHit = null;
          view.onDrag && view.onDrag(h.mv);
          run([h.mv]);
          return;
        }
        if (!down) { orbiting = true; return; }     // not the hinted swipe and not on the cube: turn the view, as before
      }
      if (!down && late && !view.busy) { down = hit(late); late = null; }
      if (!down) return;
      if (Math.hypot(dx, dy) < 10) return;
      const move = dragToMove(down, dx, dy);
      if (move) {
        const d = down; down = null;
        void d;
        view.onDrag && view.onDrag(move);
        run([move]);
      }
    });
    const end = () => { down = null; orbiting = false; tapHit = null; late = null; snap = null; };
    // a press and release without dragging is a tap on a piece
    canvas.addEventListener('pointerup', (ev) => {
      if (tapHit && down && Math.hypot(ev.clientX - tapX, ev.clientY - tapY) < 8 && view.onTap) view.onTap(tapHit.piece.i);
      end();
    });
    canvas.addEventListener('pointercancel', end);

    resize();
    if (root.ResizeObserver) new ResizeObserver(resize).observe(canvas.parentElement);
    (function loop() {
      if (view.needs) { renderer.render(scene, camera); view.needs = false; }
      requestAnimationFrame(loop);
    })();

    Object.assign(view, {
      applyStyle, sync, run, resize, placeCamera,
      setGlow(indices) { view.glow = new Set(indices); sync(); },
      clearGlow() { view.glow = new Set(); sync(); },
      setMarks(gold, turn) { view.glow = new Set(gold || []); view.turn = new Set(turn || []); sync(); },
      setArrow, setHand, swipeHint, swipeGlyph,
      setSpeed(f) { view.speed = f; },
      setInvert(b) { view.invert = !!b; },
      /** Stops automatic moves that have not started yet (the one turning now finishes). */
      cancelAuto() { view.queue = view.queue.filter((q) => q.done || !(q.opts.auto || q.opts.slow)); },
      reset(state) { view.state = state; sync(); },
      /** Back to the standard view (a new lesson starts here). */
      resetCamera() { view.theta = 0.62; view.phi = 0.5; placeCamera(); },
      isBusy: () => view.busy,
      debug: { camera, project, dragToMove },
    });
    return view;
  }

  CQ.View = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
