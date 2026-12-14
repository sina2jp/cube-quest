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
      onMove: opts.onMove || (() => {}),
      onIdle: opts.onIdle || (() => {}),
      glow: new Set(),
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
    scene.add(new THREE.HemisphereLight(0xffffff, 0x27304f, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(5, 8, 6); scene.add(key);
    const fill = new THREE.DirectionalLight(0xc8d8ff, 0.3); fill.position.set(-6, -4, -5); scene.add(fill);

    const bodyGeo = new THREE.BoxGeometry(0.97, 0.97, 0.97);
    const haloGeo = new THREE.BoxGeometry(1.12, 1.12, 1.12);
    const haloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf4a922).convertSRGBToLinear(), side: THREE.BackSide });
    const pieces = [];           // one per cubie, in the model's order
    let stickerMeshes = [];
    let faceMats = {}, faceTex = {};

    view.state.cubies.forEach((cubie, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.55 }));
      const halo = new THREE.Mesh(haloGeo, haloMat); halo.visible = false;
      g.add(body); g.add(halo);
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
      pieces.push({ i, g, body, halo, stickers });
    });

    function applyStyle(id) {
      const st = (CQ.STYLES || []).find((s) => s.id === id) || (CQ.STYLES || [])[0];
      if (!st) return;
      view.style = st;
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
      });
      view.needs = true;
    }

    function placeCamera() {
      const a = camera.aspect || 1;
      const r = a < 1 ? (13.2 / Math.max(a, 0.55)) * 0.9 : 13.2;
      camera.position.set(r * Math.cos(view.phi) * Math.sin(view.theta), r * Math.sin(view.phi), r * Math.cos(view.phi) * Math.cos(view.theta));
      camera.lookAt(0, a < 1 ? -0.75 : -0.35, 0);
      view.needs = true;
    }
    function resize() {
      const el = canvas.parentElement;
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      placeCamera();
    }

    const reduced = () => root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /** Animates one move, then applies it to the model. */
    function animate(move, ms) {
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

    // How fast the cube turns when the app moves it rather than the person:
    // a slower quarter turn, then a short gap before the next move.
    const AUTO_TURN_MS = 420;
    const AUTO_GAP_MS = 260;
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));

    /** Queues moves. `opts.auto` when the app turns the cube itself;
        `opts.fast` for scrambling and undo. */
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
        // opts.auto: the app is turning the cube itself (a hint walkthrough, an
        // algorithm, a demonstration). Those go at a pace you can follow.
        const ms = item.opts.auto ? (reduced() ? 90 : AUTO_TURN_MS)
          : item.opts.fast ? 60
          : reduced() ? 20 : 170;
        if (item.opts.onStep) item.opts.onStep(item.m);
        await animate(item.m, ms);
        view.onMove(item.m, item.opts);
        // A breath between automatic moves, so each one reads separately.
        if (item.opts.auto) {
          const next = view.queue[0];
          if (next && !next.done) await pause(reduced() ? 120 : AUTO_GAP_MS);
        }
      }
      view.busy = false;
      view.onIdle();
    }

    // ---- dragging ---------------------------------------------------------
    function hit(ev) {
      const r = canvas.getBoundingClientRect();
      const v = new THREE.Vector2(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, camera);
      const h = ray.intersectObjects(stickerMeshes, false)[0];
      if (!h) return null;
      const normal = h.object.getWorldDirection(new THREE.Vector3()).round();
      return { piece: h.object.userData.piece, point: h.point, normal: [normal.x, normal.y, normal.z] };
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
        const tangent = new THREE.Vector3().crossVectors(a, n);  // the way the surface moves for a positive turn
        const o = project(start.point);
        const t = project(start.point.clone().add(tangent.multiplyScalar(0.4)));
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
      return dir > 0 ? LETTER[0] : LETTER[1];
    }

    let down = null, orbiting = false, lastX = 0, lastY = 0, moved = false;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', (ev) => {
      canvas.setPointerCapture(ev.pointerId);
      lastX = ev.clientX; lastY = ev.clientY; moved = false;
      down = view.busy ? null : hit(ev);
      orbiting = !down;
    });
    canvas.addEventListener('pointermove', (ev) => {
      const dx = ev.clientX - lastX, dy = ev.clientY - lastY;
      if (orbiting && (ev.buttons || ev.pressure)) {
        view.theta -= dx * 0.008;
        view.phi = Math.max(-1.2, Math.min(1.2, view.phi + dy * 0.008));
        lastX = ev.clientX; lastY = ev.clientY;
        placeCamera();
        moved = true;
        return;
      }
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
    const end = () => { down = null; orbiting = false; };
    canvas.addEventListener('pointerup', end);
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
      reset(state) { view.state = state; sync(); },
      isBusy: () => view.busy,
    });
    return view;
  }

  CQ.View = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
