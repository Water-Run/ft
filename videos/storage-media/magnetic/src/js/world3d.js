// 三维舞台 —— 系列「存储介质」起点的机制（kit/starters/storage-media）。
// 一个共享的 WebGL 画布（放在 #bg 里），每个场景一个 THREE.Scene。画面仍只由 t 决定：
//   · 三维对象的属性用 GSAP 时间线补间（fromTo / to，和 DOM 一样登记在 tl 上）
//   · 镜头由关键帧轨迹直接求值（每一段显式给出起点与终点，与播放历史无关）
//   · 每帧在 seek(t) 里同步渲染，再把标签与引线投影到屏幕坐标
// 不用 requestAnimationFrame、定时器、时间线回调，也不用未固定种子的随机数。
// three.js 0.187.0（MIT，见 vendor/LICENSE-three.txt）按需载入，引擎的 boot() 等它就绪之后才建场景。
//
// 用法（场景文件里）：
//   const w = W3.stage('open', root);                                       // 建一个三维世界；root 下挂的是它的标签层
//   const box = W3.mesh(w, W3.rbox(2, 0.4, 1.4, 0.06), W3.mat.plastic('#2b2d31'));   // 建对象并加进世界
//   W3.cam(w, s.start, { pos: [0, 3, 9], look: [0, 0, 0] }, [[T('a1'), { pos: [2, 2, 6] }, 1.4]]);   // 镜头轨迹
//   W3.label(w, { at: box, dx: 120, dy: -80, html: '磁带盘', t0: T('a2') });   // 标签：钉在三维对象上，随镜头移动
//   W3.leader(w, { at: box, dx: 120, dy: -80, t0: T('a2') });                  // 引线：从对象指到标签
// config.js 的 after() 里调用 W3.finish()，登记每帧的渲染函数。
(function () {
  // config.js 在本文件之前加载，可以先给出本片的默认参数；这里只补上缺省值
  const W3 = (window.W3 = window.W3 || {});
  W3.opts = Object.assign({ ss: 1, look: 'a' }, W3.opts || {});
  if (W3.applyLook) W3.applyLook(W3.opts.look);      // 视觉方向（js/looks.js）：台面、灯光与字色的缺省值都取自当前方向
  W3.worlds = W3.worlds || [];

  // ── 载入 three.js，再让引擎启动 ──
  const THREE_P = import('../vendor/three.module.js').then((m) => (W3.THREE = m));
  const boot0 = boot;
  boot = async function () { await THREE_P; return boot0.apply(this, arguments); };

  const lerp = (a, b, k) => a + (b - a) * k;
  const EASE = {
    none: (k) => k,
    io3: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    io5: (k) => (k < 0.5 ? 16 * k * k * k * k * k : 1 - Math.pow(-2 * k + 2, 5) / 2),
    out3: (k) => 1 - Math.pow(1 - k, 3),
    out5: (k) => 1 - Math.pow(1 - k, 5),
  };
  let _v = null;
  const V = () => _v || (_v = new W3.THREE.Vector3());

  // ── 渲染器与摄影棚环境 ──
  function studioEnv(r) {
    const THREE = W3.THREE, s = new THREE.Scene();
    const panel = (w, h, pos, rot, color, k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(pos[0], pos[1], pos[2]); m.rotation.set(rot[0], rot[1], rot[2]); s.add(m);
    };
    s.add(new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), new THREE.MeshBasicMaterial({ color: 0x77746e, side: THREE.BackSide })));
    panel(9, 6, [0, 6.9, 0], [Math.PI / 2, 0, 0], 0xffffff, 7);            // 顶部柔光箱
    panel(6, 7, [-11.9, 1, 3], [0, Math.PI / 2, 0], 0xfff1de, 5);          // 左侧主光（暖）
    panel(5, 6, [11.9, 0.5, -3], [0, -Math.PI / 2, 0], 0xdfeaff, 2.2);     // 右侧补光（冷）
    panel(12, 3, [0, 1, -11.9], [0, 0, 0], 0xffffff, 1.6);                  // 后方
    const pm = new THREE.PMREMGenerator(r);
    const tex = pm.fromScene(s, 0.035).texture;
    pm.dispose();
    s.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    return tex;
  }

  function renderer() {
    if (W3.renderer !== undefined) return W3.renderer;
    const THREE = W3.THREE;
    let r = null;
    try {
      const canvas = document.createElement('canvas');
      canvas.id = 'gl';
      canvas.setAttribute('data-name', '三维场景');
      document.getElementById('bg').appendChild(canvas);
      r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
      r.setPixelRatio(W3.opts.ss);
      r.setSize(1920, 1080, false);
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFShadowMap;
      r.toneMapping = THREE.NeutralToneMapping;
      r.toneMappingExposure = W3.opts.exposure;
      W3.env = studioEnv(r);
      W3.maxAniso = r.capabilities.getMaxAnisotropy();
    } catch (e) {
      console.error('WebGL 不可用，三维画面无法渲染：' + (e && e.message ? e.message : e));
      r = null;
    }
    W3.renderer = r;
    return r;
  }

  // ── 台面贴图 ──
  // 一张 2048 的底图：中心是台面的本色，向外融进底色，带固定种子的细颗粒（暗色渐变不做抖动会出现色带）。
  // kind 'grid' 再印上方格：minor 细线一格多少个单位，major 粗线一格多少个单位（1 个单位 = 5 cm）。
  // 贴图铺在 size 见方的平面上，原点在正中。
  const tableCache = {};
  function tableTex(tb, bg) {
    const ck = [tb.kind, tb.center, bg, tb.line, tb.minor, tb.major, tb.size, tb.radius, tb.grain, tb.seed].join('|');
    if (tableCache[ck]) return tableCache[ck];
    const N = 2048, S = tb.size || 40, half = S / 2, px = S / N, R = tb.radius || half, g = (tb.grain != null ? tb.grain : 2) / 2;
    const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const a = hex(tb.center), b = hex(bg), ln = hex(tb.line || '#ffffff');
    const r = seeded(tb.seed || 11), fall = tb.fall || ((x) => 1 - Math.exp(-x * x * 1.1));
    // 离粗细为 hw 的线 d 远时，这一格被线盖住多少
    const cov = (d, hw) => { const t = Math.min(1, Math.max(0, (d - (hw - px / 2)) / px)); return 1 - t * t * (3 - 2 * t); };
    // 到最近一条线的距离
    const near = (v, step) => Math.abs(((v / step + 0.5) % 1 + 1) % 1 - 0.5) * step;
    const wMin = tb.wMinor || 0.008, wMaj = tb.wMajor || 0.02;
    const tex = W3.tex.canvas(N, N, (c) => {
      const im = c.createImageData(N, N), d = im.data;
      let o = 0;
      for (let j = 0; j < N; j++) {
        const z = (j + 0.5) * px - half, ez = Math.abs(z) / half;
        for (let i = 0; i < N; i++, o += 4) {
          const x = (i + 0.5) * px - half, e = Math.max(Math.abs(x) / half, ez);
          let k = fall(Math.hypot(x, z) / R);
          // 到贴图边缘前一定融进底色
          if (e > 0.72) { const t = Math.min(1, (e - 0.72) / 0.26); k = Math.max(k, t * t * (3 - 2 * t)); }
          let cr = a[0] + (b[0] - a[0]) * k, cg = a[1] + (b[1] - a[1]) * k, cb = a[2] + (b[2] - a[2]) * k;
          if (tb.kind === 'grid') {
            const la = Math.min(0.75, Math.max(cov(near(x, tb.minor), wMin), cov(near(z, tb.minor), wMin)) * 0.16 + Math.max(cov(near(x, tb.major), wMaj), cov(near(z, tb.major), wMaj)) * 0.26) * (1 - k);
            cr += (ln[0] - cr) * la; cg += (ln[1] - cg) * la; cb += (ln[2] - cb) * la;
          }
          const n = (r() - 0.5) * g;
          d[o] = cr + n; d[o + 1] = cg + n; d[o + 2] = cb + n; d[o + 3] = 255;
        }
      }
      c.putImageData(im, 0, 0);
    });
    return (tableCache[ck] = tex);
  }

  // ── 一个场景的三维世界 ──
  // 缺省值取自当前的视觉方向（js/looks.js），场景里一般不用写；写了的以场景为准。
  // o.bg 底色；o.env 环境光强度；o.key 主光强度；o.keyPos 主光位置；o.rim 轮廓光强度；o.drop 落影强度；o.shadow 投影浓度；o.floor 台面高度；
  // o.table 台面（false 不要；给对象则按它画）；o.tableAt [x, z] 台面亮区的中心；
  // o.shadowBox / o.shadowSize 阴影贴图的范围与分辨率；o.fov 缺省视角
  W3.stage = function (id, root, o = {}) {
    const THREE = W3.THREE, K = (W3.look && W3.look()) || {};
    const d = (v, k, def) => (v != null ? v : (K[k] != null ? K[k] : def));
    renderer();
    const bg = o.bg || W3.opts.bg;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(bg);
    if (W3.env) { scene.environment = W3.env; scene.environmentIntensity = d(o.env, 'env', 0.85); }
    const camera = new THREE.PerspectiveCamera(o.fov || 30, 16 / 9, 0.1, 500);
    const key = new THREE.DirectionalLight(d(o.keyColor, 'keyColor', '#fff4e6'), d(o.key, 'key', 2.6));
    const kp = o.keyPos || K.keyPos || [-5, 9, 6];
    key.position.set(kp[0], kp[1], kp[2]);
    const size = o.shadowSize || 4096, box = o.shadowBox || 8;
    const castShadow = (L, k) => {
      L.castShadow = true;
      L.shadow.mapSize.set(size, size);
      const sc = L.shadow.camera;
      sc.left = -box; sc.right = box; sc.top = box; sc.bottom = -box; sc.near = 1; sc.far = 60;
      L.shadow.bias = -0.0003; L.shadow.normalBias = 0.02; L.shadow.radius = o.shadowRadius != null ? o.shadowRadius : 6;
      if (k != null) L.shadow.intensity = k;
    };
    castShadow(key);
    scene.add(key, key.target);
    // 落影灯：只投影、不照明。主光为了让材质（光盘的衍射彩虹、金属的高光）出彩，常在镜头一侧，影子就落在物体背后看不见；
    // 这盏灯从左后上方把影子投到镜头一侧，物体才「站」在台面上。强度取 o.drop（0 不加）。
    let drop = null;
    if (d(o.drop, 'drop', 0) > 0) {
      drop = new THREE.DirectionalLight(0xffffff, 0);
      drop.position.set(-4, 10, -5);
      castShadow(drop, Math.min(1, d(o.drop, 'drop', 0)));
      scene.add(drop);
    }
    if (d(o.rim, 'rim', 0) > 0) {
      const rim = new THREE.DirectionalLight(K.rimColor || '#dfeaff', d(o.rim, 'rim', 0));
      rim.position.set(7, 4.5, -9);
      scene.add(rim);
    }
    // 台面：一块不受灯光影响的底面（中心亮、四周融进底色），影子由一层 ShadowMaterial 叠在它上面
    const tb = o.table === false ? null : (o.table && o.table !== true ? o.table : K.table);
    if (tb) {
      const ta = o.tableAt || [0, 0];
      const table = new THREE.Mesh(new THREE.PlaneGeometry(tb.size || 40, tb.size || 40), new THREE.MeshBasicMaterial({ map: tableTex(tb, bg), toneMapped: false, depthWrite: false }));
      table.rotation.x = -Math.PI / 2;
      table.position.set(ta[0], (o.floor || 0) - 0.004, ta[1]);
      table.renderOrder = -2;
      table.name = '台面';
      scene.add(table);
    }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: d(o.shadow, 'shadow', 0.3), depthWrite: false }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.y = o.floor || 0;
    ground.renderOrder = -1;
    scene.add(ground);
    const w = { id, root, scene, camera, key, drop, ground, labels: [], leaders: [], updaters: [], cam: null, win: [0, Infinity] };
    W3.worlds.push(w);
    return w;
  };

  W3.mesh = function (w, geo, mat, o = {}) {
    const m = new W3.THREE.Mesh(geo, mat);
    m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
    if (o.pos) m.position.set(o.pos[0], o.pos[1], o.pos[2]);
    if (o.rot) m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
    if (o.name) m.name = o.name;
    (o.parent || w.scene).add(m);
    return m;
  };
  W3.group = function (w, parent) { const g = new W3.THREE.Group(); (parent || w.scene).add(g); return g; };
  W3.anchor = function (parent, pos) { const a = new W3.THREE.Object3D(); a.position.set(pos[0], pos[1], pos[2]); parent.add(a); return a; };

  // ── 镜头：一条显式的关键帧轨迹，只由 t 求值 ──
  // W3.cam(w, 起点时刻, { pos, look, fov }, [[时刻, { pos, look, fov }, 时长, { ease, drift }], …])
  // 时刻写 null 表示接在上一段结束后 0.15 秒；时长 0 是硬切。停留时镜头不动；确实要极慢横移时写 { ease: 'none', drift: true }，
  // tools/camcheck.js 会核对它不超过每秒 2 像素、一屏合计 48 像素，且不改变远近。
  const CAM0 = { pos: [0, 3, 10], look: [0, 0.5, 0], fov: 30 };
  const camState = (c, base) => ({ pos: (c.pos || base.pos).slice(), look: (c.look || base.look).slice(), fov: c.fov != null ? c.fov : base.fov });
  W3.cam = function (w, t0, start, keys) {
    let cur = camState(start || {}, CAM0), prevEnd = t0;
    const first = cur, out = [];
    for (const [t, v, d = 1.4, o = {}] of keys || []) {
      const tt = t == null ? prevEnd + 0.15 : t, next = camState(v, cur);
      if (tt < prevEnd - 1e-6) console.warn('W3.cam: 镜头两段重叠，' + w.id + ' @' + tt.toFixed(2) + 's（上一段到 ' + prevEnd.toFixed(2) + 's）');
      out.push({ t: tt, from: cur, to: next, d, ease: o.ease || 'io3', drift: !!o.drift, cut: !(d > 0) });
      cur = next; prevEnd = tt + Math.max(0, d);
    }
    w.cam = { t0, start: first, keys: out };
    return w.cam;
  };
  function camAt(cam, t) {
    let cur = cam.start;
    for (const k of cam.keys) {
      if (t < k.t) break;
      const u = k.cut ? 1 : (t - k.t) / k.d;
      if (u >= 1) { cur = k.to; continue; }
      const e = EASE[k.ease](u), a = k.from, b = k.to;
      return {
        pos: [lerp(a.pos[0], b.pos[0], e), lerp(a.pos[1], b.pos[1], e), lerp(a.pos[2], b.pos[2], e)],
        look: [lerp(a.look[0], b.look[0], e), lerp(a.look[1], b.look[1], e), lerp(a.look[2], b.look[2], e)],
        fov: lerp(a.fov, b.fov, e),
      };
    }
    return cur;
  }

  // ── 标签与引线：DOM 元素，每帧投影到屏幕 ──
  // at 可以是 Object3D、Vector3、[x, y, z]，或返回这些的函数（参数 t）。dx / dy 是标签相对锚点的屏幕偏移；
  // align：'l' 文字从锚点向右排（缺省）、'r' 向左排、'c' 居中。t0 / t1 是出现与退场的时刻。
  W3.label = function (w, o) {
    const el = h('div', 'abs lab3', w.root);
    const inner = h('div', 'lab3-in' + (o.cls ? ' ' + o.cls : ''), el, o.html || '');
    if (o.gloss) { inner.dataset.gloss = o.gloss; el.dataset.gloss = o.gloss; }   // 外层也挂上：检查工具把外层当作这一行字的代表
    if (o.name) inner.dataset.name = o.name;
    const L = { el, inner, at: o.at, dx: o.dx || 0, dy: o.dy || 0, align: o.align || 'l', sx: null, sy: null, w };
    w.labels.push(L);
    if (o.t0 != null) show(inner, o.t0, { y: o.rise != null ? o.rise : 10, x: 0, d: o.d || 0.4 });
    if (o.t1 != null) hide(inner, o.t1, { y: 0, x: 0, d: 0.3 });
    return L;
  };
  // 引线从锚点画到 (dx, dy)，或画到另一个标签的落点（to 传 W3.label 的返回值）。
  W3.leader = function (w, o) {
    const ov = w.ov || (w.ov = overlay(w.root));
    const g = svg('g', {}, ov);
    const ln = svg('path', { d: '', fill: 'none', stroke: o.color || W3.opts.ink, 'stroke-width': o.w || 2, 'stroke-linecap': 'round' }, g);
    const dot = svg('circle', { r: o.r || 5, fill: o.color || W3.opts.ink }, g);
    const Ld = { g, ln, dot, at: o.at, to: o.to || null, dx: o.dx || 0, dy: o.dy || 0, p: 1, w };
    w.leaders.push(Ld);
    if (o.t0 != null) fromTo(Ld, o.t0, { p: 0 }, { p: 1, duration: o.d || 0.45, ease: 'power3.out', immediateRender: true });
    if (o.t1 != null) vanish(g, o.t1);
    return Ld;
  };
  function anchor(at, t) {
    if (at == null) return null;
    if (typeof at === 'function') { const p = at(t); if (!p) return null; return p.isVector3 ? V().copy(p) : V().set(p[0], p[1], p[2]); }
    if (at.isObject3D) return at.getWorldPosition(V());
    if (at.isVector3) return V().copy(at);
    return V().set(at[0], at[1], at[2]);
  }
  function screen(p, cam) {
    p.project(cam);
    if (!(p.z > -1 && p.z < 1)) return null;
    return { x: (p.x * 0.5 + 0.5) * 1920, y: (0.5 - p.y * 0.5) * 1080 };
  }
  function placeLabel(L, t) {
    const p = anchor(L.at, t), s = p && screen(p, L.w.camera);
    if (!s) { L.el.style.display = 'none'; L.sx = null; return; }
    L.el.style.display = '';
    const x = Math.round(s.x + L.dx), y = Math.round(s.y + L.dy), a = L.align === 'r' ? -100 : L.align === 'c' ? -50 : 0;
    L.el.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(' + a + '%,-50%)';
    // 外层只管定位，显隐跟随内层：内层退场后外层也一并隐藏。
    // 否则「用文字看画面」的检查会把外层当成一行仍然可见的字（它只看外层自己的透明度，不看内层）
    L.el.style.visibility = parseFloat(getComputedStyle(L.inner).opacity) < 0.03 ? 'hidden' : '';
    L.sx = x; L.sy = y;
  }
  function placeLeader(Ld, t) {
    const p = anchor(Ld.at, t), s = p && screen(p, Ld.w.camera);
    let ex, ey;
    if (s && Ld.to) { if (Ld.to.sx == null) s.x = null; else { ex = Ld.to.sx + Ld.dx; ey = Ld.to.sy + Ld.dy; } }
    else if (s) { ex = s.x + Ld.dx; ey = s.y + Ld.dy; }
    if (!s) { Ld.g.style.display = 'none'; return; }
    Ld.g.style.display = '';
    const k = Ld.p == null ? 1 : Ld.p, cx = lerp(s.x, ex, k), cy = lerp(s.y, ey, k);
    Ld.ln.setAttribute('d', 'M' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + 'L' + cx.toFixed(1) + ' ' + cy.toFixed(1));
    Ld.dot.setAttribute('cx', s.x.toFixed(1)); Ld.dot.setAttribute('cy', s.y.toFixed(1));
  }

  // ── 几何 ──
  // 圆角盒：r 是圆角半径，seg 是圆角的细分
  W3.rbox = function (w, h, d, r = 0.02, seg = 2) {
    const THREE = W3.THREE, n = seg * 2 + 1;
    const radius = Math.max(0.0005, Math.min(r, w / 2, h / 2, d / 2));
    const g = new THREE.BoxGeometry(1, 1, 1, n, n, n);
    const pos = g.attributes.position, nor = g.attributes.normal, half = 0.5 / n;
    const bx = w / 2 - radius, by = h / 2 - radius, bz = d / 2 - radius, v = new THREE.Vector3(), q = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      q.set(v.x - Math.sign(v.x) * half, v.y - Math.sign(v.y) * half, v.z - Math.sign(v.z) * half).normalize();
      pos.setXYZ(i, bx * Math.sign(v.x) + q.x * radius, by * Math.sign(v.y) + q.y * radius, bz * Math.sign(v.z) + q.z * radius);
      nor.setXYZ(i, q.x, q.y, q.z);
    }
    g.computeBoundingSphere();
    return g;
  };
  // 极坐标贴图的圆环（u 沿圆周，v 沿半径）：光盘的各向异性高光与衍射彩虹靠它。躺在 XY 平面，朝 +Z。
  // 切向逐顶点给出（tangent 属性），着色器里插值后连续；若让着色器按屏幕空间导数去推，每个三角面一个方向，高光与彩虹会出现放射状条纹。
  W3.ring = function (r0, r1, seg = 160) {
    const THREE = W3.THREE, g = new THREE.RingGeometry(r0, r1, seg, 1);
    const pos = g.attributes.position, uv = g.attributes.uv, tan = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) {
      const k = i % (seg + 1), r = Math.hypot(pos.getX(i), pos.getY(i)), a = (k / seg) * Math.PI * 2;
      uv.setXY(i, k / seg, (r - r0) / (r1 - r0));
      tan.set([-Math.sin(a), Math.cos(a), 0, 1], i * 4);
    }
    g.setAttribute('tangent', new THREE.BufferAttribute(tan, 4));
    return g;
  };
  // 实心圆盘，极坐标贴图与切向同 W3.ring。躺在 XY 平面，朝 +Z。
  W3.disc = function (r, seg = 160) {
    const THREE = W3.THREE, g = new THREE.CircleGeometry(r, seg);
    const pos = g.attributes.position, uv = g.attributes.uv, tan = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) {
      const k = i === 0 ? 0 : i - 1, a = (k / seg) * Math.PI * 2;
      uv.setXY(i, i === 0 ? 0.5 : k / seg, Math.hypot(pos.getX(i), pos.getY(i)) / r);
      tan.set([-Math.sin(a), Math.cos(a), 0, 1], i * 4);
    }
    g.setAttribute('tangent', new THREE.BufferAttribute(tan, 4));
    return g;
  };
  // 车削体：pts 是 [[半径, 高度], …]，绕 Y 轴旋转；o.phiStart / o.phiLength（弧度）只转出一段圆弧
  W3.lathe = function (pts, seg = 96, o = {}) {
    const THREE = W3.THREE;
    return new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg, o.phiStart || 0, o.phiLength != null ? o.phiLength : Math.PI * 2);
  };
  // 沿折线的圆管：pts 是 [[x, y, z], …]
  W3.tube = function (pts, radius = 0.02, o = {}) {
    const THREE = W3.THREE;
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', o.tension != null ? o.tension : 0.5), o.seg || 64, radius, o.radial || 10, false);
  };
  // 挤出：pts 是 XY 平面上的轮廓 [[x, y], …]，depth 是厚度；o.bevel 倒角（外形不变，向内收），o.holes 是孔的轮廓数组
  // 结果沿 +Z 挤出 depth；带倒角时总厚度是 depth + 2 × bevel。要让它躺平在台面上：rot [-Math.PI / 2, 0, 0]（轮廓的 y 变成 -z）
  W3.extrude = function (pts, depth, o = {}) {
    if (typeof o === 'number') o = { bevel: o };
    const THREE = W3.THREE, sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
    for (const hole of o.holes || []) sh.holes.push(new THREE.Path(hole.map((p) => new THREE.Vector2(p[0], p[1]))));
    const b = o.bevel || 0;
    return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: o.bevelSegments || 3, curveSegments: o.curveSegments || 24, steps: 1 });
  };
  // 轮廓（给 W3.extrude 用），都是逆时针的 [[x, y], …]：圆角矩形（中心在原点）、圆
  W3.outline = {
    rrect(w, h, r = 0, seg = 6) {
      const hw = w / 2, hh = h / 2;
      r = Math.min(r, hw, hh);
      if (r <= 0) return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
      const pts = [];
      const corner = (cx, cy, a0) => { for (let i = 0; i <= seg; i++) { const a = a0 + (i / seg) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
      corner(hw - r, -hh + r, -Math.PI / 2); corner(hw - r, hh - r, 0); corner(-hw + r, hh - r, Math.PI / 2); corner(-hw + r, -hh + r, Math.PI);
      return pts;
    },
    circle(r, n = 48) { const pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } return pts; },
  };

  // ── 贴图：全部用固定种子生成，或载入本片的真实照片 ──
  W3.tex = {
    canvas(w, h, draw, o = {}) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new W3.THREE.CanvasTexture(c);
      t.colorSpace = o.srgb !== false ? W3.THREE.SRGBColorSpace : W3.THREE.NoColorSpace;   // 数据贴图（粗糙度、厚度）传 srgb: false
      t.anisotropy = W3.maxAniso || 1;
      if (o.repeat) { t.wrapS = t.wrapT = W3.THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
      return t;
    },
    // 细颗粒（粗糙度贴图用）：值域 [lo, hi]
    grain(n = 256, seed = 1, lo = 150, hi = 255) {
      const r = seeded(seed);
      return W3.tex.canvas(n, n, (g) => {
        const im = g.createImageData(n, n);
        for (let i = 0; i < n * n; i++) { const v = Math.round(lo + (hi - lo) * r()); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
        g.putImageData(im, 0, 0);
      }, { repeat: [1, 1], srgb: false });
    },
    // 拉丝：沿 u 方向的细条纹（金属的粗糙度贴图用）
    brushed(n = 512, seed = 2, lo = 120, hi = 235) {
      const r = seeded(seed);
      return W3.tex.canvas(n, n, (g) => {
        g.fillStyle = 'rgb(' + Math.round((lo + hi) / 2) + ',' + Math.round((lo + hi) / 2) + ',' + Math.round((lo + hi) / 2) + ')';
        g.fillRect(0, 0, n, n);
        for (let y = 0; y < n; y++) { const v = Math.round(lo + (hi - lo) * r()); g.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.55)'; g.fillRect(0, y, n, 1); }
      }, { repeat: [1, 1], srgb: false });
    },
    // 印在物体上的文字：lines 是 [{ text, size, weight, font, color, align, y }]，底色 o.bg
    print(lines, o = {}) {
      const W = o.w || 1024, H = o.h || 512;
      return W3.tex.canvas(W, H, (g) => {
        g.fillStyle = o.bg || '#f1eee6'; g.fillRect(0, 0, W, H);
        if (o.draw) o.draw(g, W, H);
        for (const l of lines) {
          g.font = (l.weight || 500) + ' ' + (l.size || 48) + 'px "' + (l.font || 'Sans SC') + '"';
          g.fillStyle = l.color || '#1b1d21'; g.textAlign = l.align || 'left'; g.textBaseline = 'middle';
          g.fillText(l.text, l.x != null ? l.x : (l.align === 'center' ? W / 2 : 48), l.y);
        }
      });
    },
  };

  // ── 材质：一个主色、一个强调色，质感来自粗糙度、清漆与各向异性 ──
  // 光栅衍射的彩虹（给 W3.mat.disc 用）：沟槽沿圆周方向，光栅矢量沿半径方向 R。反射光栅的方程是 d·|V·R − L·R| = m·λ，
  // V、L 是从表面指向镜头、指向光源的方向，d 是光栅常数。只有 λ 落在可见光里的那一小段扇区才有颜色，
  // 所以彩虹是随镜头与灯光方向走的两道楔形，盘面转动时它不跟着转。
  const SPECTRUM = `
    vec3 w3Spectrum( float w ) {            // 波长（nm）→ 颜色，400..700 nm
      float x = clamp( ( w - 400.0 ) / 300.0, 0.0, 1.0 );
      vec3 c = mix( vec3( 0.40, 0.05, 0.70 ), vec3( 0.05, 0.30, 1.00 ), smoothstep( 0.00, 0.17, x ) );
      c = mix( c, vec3( 0.00, 0.85, 0.90 ), smoothstep( 0.17, 0.34, x ) );
      c = mix( c, vec3( 0.10, 0.85, 0.15 ), smoothstep( 0.34, 0.50, x ) );
      c = mix( c, vec3( 1.00, 0.88, 0.05 ), smoothstep( 0.50, 0.66, x ) );
      c = mix( c, vec3( 1.00, 0.30, 0.02 ), smoothstep( 0.66, 0.83, x ) );
      c = mix( c, vec3( 0.75, 0.03, 0.02 ), smoothstep( 0.83, 1.00, x ) );
      return c;
    }`;
  const DIFFRACT = `
    #if defined( USE_ANISOTROPY ) && NUM_DIR_LIGHTS > 0
    {
      vec3 w3V = normalize( vViewPosition );
      vec3 w3R = normalize( material.anisotropyT );          // 各向异性方向 = 半径方向（anisoRot = π/2）
      vec3 w3L = directionalLights[ 0 ].direction;
      float w3q = abs( dot( w3V, w3R ) - dot( w3L, w3R ) );
      vec3 w3c = vec3( 0.0 );
      for ( int m = 1; m <= 3; m ++ ) {
        float w = uPitch * w3q / float( m );
        w3c += w3Spectrum( w ) * smoothstep( 385.0, 430.0, w ) * ( 1.0 - smoothstep( 670.0, 750.0, w ) ) / float( m * m );
      }
      outgoingLight += w3c * uDiff * directionalLights[ 0 ].color * saturate( dot( normal, w3L ) ) * saturate( dot( normal, w3V ) );
    }
    #endif`;
  const P = (o) => new W3.THREE.MeshPhysicalMaterial(o);
  const S = (o) => new W3.THREE.MeshStandardMaterial(o);
  W3.mat = {
    plastic: (color, o = {}) => P({ color, roughness: o.rough != null ? o.rough : 0.45, metalness: 0, clearcoat: o.clearcoat != null ? o.clearcoat : 0.25, clearcoatRoughness: o.ccRough != null ? o.ccRough : 0.35 }),
    metal: (color, o = {}) => P({ color, metalness: o.metalness != null ? o.metalness : 1, roughness: o.rough != null ? o.rough : 0.3, anisotropy: o.aniso != null ? o.aniso : 0.5, ...(o.roughMap ? { roughnessMap: o.roughMap } : {}) }),
    oxide: (color = '#4b2e1e') => P({ color, roughness: 0.48, metalness: 0.12, sheen: 0.5, sheenColor: new W3.THREE.Color('#9a6a48'), sheenRoughness: 0.45 }),
    paper: (color = '#f3f0e8') => S({ color, roughness: 0.95, metalness: 0 }),
    rubber: (color = '#1c1c1e') => S({ color, roughness: 0.85, metalness: 0 }),
    glass: (color = '#dfeaf2', o = {}) => P({ color, roughness: 0.06, metalness: 0, transparent: true, opacity: o.opacity != null ? o.opacity : 0.28, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false }),
    gold: () => P({ color: '#d6a94a', metalness: 1, roughness: 0.28 }),
    silicon: (o = {}) => P({ color: o.color || '#2b303b', metalness: 0.9, roughness: o.rough != null ? o.rough : 0.2, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessMinimum: 220, iridescenceThicknessMaximum: 620 }),
    // 光盘的数据面：银色基底 + 沿半径方向拉长的高光（各向异性）+ 光栅衍射的彩虹；o.pitch 是光栅常数（nm），o.diff 是衍射亮度
    disc: (o = {}) => {
      const m = P({ color: o.color || '#c9ccd2', metalness: 1, roughness: o.rough != null ? o.rough : 0.24, anisotropy: o.aniso != null ? o.aniso : 0.9, anisotropyRotation: Math.PI / 2, clearcoat: 1, clearcoatRoughness: 0.06 });
      const pitch = o.pitch != null ? o.pitch : 1600, diff = o.diff != null ? o.diff : 0.42;
      // 镜面金属会把摄影棚的顶灯整片映出来；这里只取一半亮度的环境反射，盘面才是银色而不是一片白
      if (W3.env) { m.envMap = W3.env; m.envMapIntensity = o.env != null ? o.env : 0.5; }
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uPitch = { value: pitch };
        sh.uniforms.uDiff = { value: diff };
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPitch;\nuniform float uDiff;\n' + SPECTRUM).replace('#include <opaque_fragment>', DIFFRACT + '\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'w3-disc-diffraction';
      return m;
    },
    flat: (color) => new W3.THREE.MeshBasicMaterial({ color, toneMapped: false }),
    glow: (color, k = 1) => new W3.THREE.MeshBasicMaterial({ color: new W3.THREE.Color(color).multiplyScalar(k), toneMapped: false }),
  };

  // ── 真实照片：一张带白边的相纸，贴图保持原色（不受灯光与色调映射影响）──
  // o.src 相对 index.html 的路径；o.w 画面宽度（高度按原图比例）；o.border 白边；o.pos / o.rot 摆放
  W3.photo = function (w, o) {
    const THREE = W3.THREE, g = new THREE.Group();
    const paperMat = W3.mat.paper(o.paper || '#f4f1ea');
    const p = new Promise((res) => {
      new THREE.TextureLoader().load(o.src, (tex) => {
        const img = tex.image, ar = img.width / img.height, W = o.w || 3, H = W / ar, b = o.border != null ? o.border : 0.09;
        tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = W3.maxAniso || 1;
        const frame = new THREE.Mesh(W3.rbox(W + 2 * b, H + 2 * b, 0.04, 0.012, 1), paperMat);
        frame.castShadow = true; frame.receiveShadow = true;
        const pic = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
        pic.position.z = 0.0215;
        g.add(frame, pic);
        g.userData.size = { w: W, h: H };
        res();
      }, undefined, () => { console.error('照片载入失败：' + o.src); res(); });
    });
    (window.PENDING = window.PENDING || []).push(p);
    if (o.pos) g.position.set(o.pos[0], o.pos[1], o.pos[2]);
    if (o.rot) g.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
    (o.parent || w.scene).add(g);
    return g;
  };

  // ── 动作：都登记在引擎的时间线上 ──
  W3.vis = (obj, t0, t1 = Infinity) => { F((t) => { obj.visible = t >= t0 && t < t1; }); return obj; };
  W3.pop = (obj, t, o = {}) => { const f = o.from != null ? o.from : 0.6; fromTo(obj.scale, t, { x: f, y: f, z: f }, { x: 1, y: 1, z: 1, duration: o.d || 0.6, ease: 'back.out(1.8)', immediateRender: true }); return obj; };
  W3.drop = (obj, t, o = {}) => { const y1 = obj.position.y; fromTo(obj.position, t, { y: y1 + (o.h != null ? o.h : 2.5) }, { y: y1, duration: o.d || 0.75, ease: o.ease || 'bounce.out', immediateRender: true }); return obj; };
  W3.spin = (obj, axis, t0, t1, turns = 1, o = {}) => { const a = obj.rotation[axis] || 0; fromTo(obj.rotation, t0, { [axis]: a }, { [axis]: a + Math.PI * 2 * turns, duration: Math.max(0.01, t1 - t0), ease: o.ease || 'none', immediateRender: true }); return obj; };
  W3.fade = (mat, t, a, o = {}) => { mat.transparent = true; fromTo(mat, t, { opacity: o.from != null ? o.from : 0 }, { opacity: a, duration: o.d || 0.5, ease: 'power2.out', immediateRender: true }); return mat; };
  // 分解图：parts 里每个对象沿它相对 center 的方向移开 dist（各自可写 userData.dir 覆盖方向）
  W3.explode = (parts, t, o = {}) => {
    const c = o.center || [0, 0, 0], dist = o.dist != null ? o.dist : 1;
    for (const p of parts) {
      const d = p.userData.dir || [p.position.x - c[0], p.position.y - c[1], p.position.z - c[2]];
      const n = Math.hypot(d[0], d[1], d[2]) || 1, k = dist * (p.userData.k != null ? p.userData.k : 1);
      to(p.position, t, { x: p.position.x + (d[0] / n) * k, y: p.position.y + (d[1] / n) * k, z: p.position.z + (d[2] / n) * k, duration: o.d || 0.9, ease: o.ease || 'power3.inOut' });
    }
  };

  // ── 每帧：渲染当前场景的三维世界，并摆放它的标签与引线 ──
  W3.finish = function (cut = 0.45) {
    for (const w of W3.worlds) {
      const i = L.scenes.findIndex((s) => s.id === w.id);
      w.win = [i <= 0 ? -1 : L.scenes[i].start + cut, i >= 0 && i < L.scenes.length - 1 ? L.scenes[i + 1].start + cut : Infinity];
    }
    F(W3.frame);
  };
  W3.frame = function (t) {
    const r = W3.renderer;
    if (W3.renderer === undefined) return;
    let w = null;
    for (const x of W3.worlds) if (t >= x.win[0] && t < x.win[1]) { w = x; break; }
    if (!w) { if (r) r.domElement.style.visibility = 'hidden'; return; }
    if (r) r.domElement.style.visibility = '';
    if (w.cam) {
      const c = camAt(w.cam, t);
      w.camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
      w.camera.lookAt(c.look[0], c.look[1], c.look[2]);
      w.camera.fov = c.fov;
    }
    w.camera.updateProjectionMatrix();
    for (const u of w.updaters) u(t, w);
    w.scene.updateMatrixWorld(true);
    w.camera.updateMatrixWorld(true);
    if (r) r.render(w.scene, w.camera);
    for (const L of w.labels) placeLabel(L, t);
    for (const Ld of w.leaders) placeLeader(Ld, t);
  };

  // ── 镜头自查（tools/camcheck.js 调用）：每段的类型、时长、落点位移与远近变化 ──
  W3.camReport = function () {
    const THREE = W3.THREE, out = [];
    const cam = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 500), v = new THREE.Vector3();
    const px = (c) => {
      cam.fov = c.fov; cam.updateProjectionMatrix(); cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.lookAt(c.look[0], c.look[1], c.look[2]); cam.updateMatrixWorld(true);
      v.set(c.look[0], c.look[1], c.look[2]).project(cam);
      return { x: (v.x * 0.5 + 0.5) * 1920, y: (0.5 - v.y * 0.5) * 1080, dist: Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]) };
    };
    for (const w of W3.worlds) {
      if (!w.cam) { out.push({ world: w.id, kind: 'none', ok: true }); continue; }
      let prevEnd = w.cam.t0;
      for (const k of w.cam.keys) {
        const row = { world: w.id, kind: k.cut ? 'cut' : k.drift ? 'drift' : 'move', t: +k.t.toFixed(2), d: +Math.max(0, k.d).toFixed(2), gap: +(k.t - prevEnd).toFixed(2), ok: true };
        if (!k.cut) {
          const a = px(k.from), b = px(k.to);
          row.px = Math.round(Math.hypot(b.x - a.x, b.y - a.y)); row.scale = +(a.dist / b.dist).toFixed(3);
          if (k.drift) { row.perSec = +(row.px / Math.max(0.01, k.d)).toFixed(2); row.ok = Math.abs(row.scale - 1) < 0.002 && row.perSec <= 2 && row.px <= 48; }
          else row.ok = k.d <= 2.0;
        }
        out.push(row); prevEnd = k.t + Math.max(0, k.d);
      }
    }
    return out;
  };
})();
