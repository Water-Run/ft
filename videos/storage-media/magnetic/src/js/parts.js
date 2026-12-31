// 本集各章共用的部件：磁化方向箭头、「这一位」标记、会走的带子、强调圈、数字牌、术语注解、真实照片与署名。
// 约定：
//  · 一切随时间变化的量都登记成「t 的纯函数」（F() 或一次性的 fromTo），不用定时器与 CSS 动画；
//  · 画面上的字不小于 26px；文字与图形留在安全区内（四边各留 60px，底部约 150px 留给字幕）；
//  · 数字带年份与出处；真实照片带作者与许可（research/MATERIALS.md 逐张登记）。
(function () {
  const W3 = window.W3;
  const P = (window.PARTS = {});

  // ── 数值关键帧（纯函数）──
  // P.key(obj, 'x', [[时刻, 目标值, 时长, 缓动], …])：从 obj[prop] 的初值出发，依次走向各目标值。
  // 同一个属性要动多次时用它，不要叠用多个 fromTo（后建的 fromTo 会把初值盖掉）。
  // 缓动：'none' 匀速、'out' 先快后慢、'io' 慢进慢出、'back' 到位时略过冲。
  const EASE = {
    none: (k) => k,
    out: (k) => 1 - Math.pow(1 - k, 3),
    io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    back: (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  };
  P.key = function (obj, prop, keys) {
    const v0 = obj[prop];
    F((t) => {
      let v = v0;
      for (const [t0, to, d = 0.6, e = 'out'] of keys) {
        if (t <= t0) break;
        const k = Math.min(1, (t - t0) / d);
        v = v + (to - v) * EASE[e](k);
      }
      obj[prop] = v;
    });
    return obj;
  };
  // 一个对象在若干时刻之间显隐（纯函数）：P.vis(obj, [[起, 止], …])，段与段之间不重叠
  P.vis = function (obj, spans) {
    F((t) => { obj.visible = spans.some(([a, b]) => t >= a && t < b); });
    return obj;
  };

  // ── 磁化方向箭头 ──
  // 平躺的一支小箭头，箭头朝自己的 +X。o.len 长度；o.r 杆半径；o.color 颜色；o.parent / o.pos / o.rot 摆放。
  // 翻转（方向反过来）：P.key(g.rotation, 'y', [[t, Math.PI, 0.5, 'back']])。
  P.arrow = function (w, o = {}) {
    const THREE = W3.THREE, g = W3.group(w, o.parent);
    const len = o.len || 0.5, r = o.r || len * 0.085, head = len * 0.4, shaft = len - head;
    const mat = o.mat || W3.mat.plastic(o.color || W3.col.accent, { rough: 0.42, clearcoat: 0.4 });
    W3.mesh(w, new THREE.CylinderGeometry(r, r, shaft, 14), mat, { parent: g, pos: [-head / 2, 0, 0], rot: [0, 0, -Math.PI / 2], cast: false });
    W3.mesh(w, new THREE.ConeGeometry(r * 2.7, head, 20), mat, { parent: g, pos: [shaft / 2, 0, 0], rot: [0, 0, -Math.PI / 2], cast: false });
    if (o.pos) g.position.set(o.pos[0], o.pos[1], o.pos[2]);
    if (o.rot) g.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
    return g;
  };

  // ── 「这一位」标记 ──
  // 系列贯穿的那一位：强调色小方块，顶上一支方向箭头，脚下套一圈发光的边。
  // o.size 边长（单位）；返回 { group, body, arrow, ring }。方向反过来：P.key(arrow.rotation, 'y', [[t, Math.PI, 0.5, 'back']])。
  P.bit = function (w, o = {}) {
    const s = o.size || 0.6, g = W3.group(w, o.parent);
    const body = W3.mesh(w, W3.rbox(s, s, s, s * 0.14, 3), W3.mat.plastic(W3.col.accent, { rough: 0.35, clearcoat: 0.6, ccRough: 0.2 }), { parent: g, pos: [0, s / 2, 0] });
    const arrow = P.arrow(w, { parent: g, len: s * 0.74, pos: [0, s + s * 0.07, 0], color: W3.col.ink });
    const ring = W3.mesh(w, W3.extrude(W3.outline.rrect(s * 1.56, s * 1.56, s * 0.22, 4), s * 0.05, { holes: [W3.outline.rrect(s * 1.26, s * 1.26, s * 0.14, 4)] }),
      W3.mat.glow(W3.col.accent, 1.5), { parent: g, pos: [0, s * 0.05 + 0.002, 0], rot: W3.flat.down, cast: false, receive: false });
    if (o.pos) g.position.set(o.pos[0], o.pos[1], o.pos[2]);
    if (o.rot) g.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
    return { group: g, body, arrow, ring };
  };

  // ── 会走的带子 ──
  // 一条沿 X 方向平躺的带子（磁带、软片），顶面印着可重复的纹理；纹理按 o.speed（单位/秒，正值朝 +X）随 t 滚动，看起来像带子在走。
  // o.len 长、o.width 宽、o.thick 厚、o.color 底色、o.period 一个纹理周期对应的长度（单位）、
  // o.draw(c, W, H) 在纹理上画记号（轨道线、刻度；W×H 是画布像素）。返回网格。
  P.strip = function (w, o) {
    const THREE = W3.THREE, len = o.len || 6, width = o.width || 0.6, thick = o.thick || 0.02, period = o.period || 1;
    const N = 512, M = Math.max(32, Math.round(N * width / period));
    const tex = W3.tex.canvas(N, M, (c, W, H) => {
      c.fillStyle = o.color || W3.col.oxide; c.fillRect(0, 0, W, H);
      if (o.draw) o.draw(c, W, H);
    }, { repeat: [len / period, 1] });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    const side = W3.mat.oxide(o.color || W3.col.oxide);
    const top = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.5, metalness: 0.1, sheen: 0.4, sheenColor: new THREE.Color('#9a6a48'), sheenRoughness: 0.45 });
    const m = W3.mesh(w, new THREE.BoxGeometry(len, thick, width), [side, side, top, side, side, side], { parent: o.parent, pos: o.pos, rot: o.rot });
    if (o.speed) F((t) => { tex.offset.x = (((-t * o.speed) / period) % 1 + 1) % 1; });
    m.userData.tex = tex;
    return m;
  };

  // ── 讲到的部件亮起来 ──
  // P.lit(对象或数组, [[起, 止], …], { color, k, din, dout })：给这些部件的材质加一层自发光，段外还原。材质先各自复制一份，不影响别处共用的材质。
  // 只对深色、中等明度的部件有效（近白的部件加光看不出来，改用 P.plate 或直接改颜色）。
  P.lit = function (objs, spans, o = {}) {
    const seen = new Map(), mats = [];
    const use = (m) => {
      if (!m.emissive) return m;
      if (!seen.has(m)) { const c = m.clone(); seen.set(m, c); mats.push({ m: c, e0: c.emissive.clone() }); }
      return seen.get(m);
    };
    for (const g of (Array.isArray(objs) ? objs : [objs])) g.traverse((x) => { if (x.isMesh) x.material = Array.isArray(x.material) ? x.material.map(use) : use(x.material); });
    const c = new W3.THREE.Color(o.color || W3.col.accent), k = o.k != null ? o.k : 0.45, din = o.din || 0.35, dout = o.dout || 0.45;
    F((t) => {
      let v = 0;
      for (const [a, b] of spans) v = Math.max(v, clamp((t - a) / din) * clamp((b - t) / dout));
      for (const { m, e0 } of mats) m.emissive.setRGB(e0.r + c.r * k * v, e0.g + c.g * k * v, e0.b + c.b * k * v);
    });
    return mats;
  };
  // ── 平铺的一块底色 ──
  // 贴在某个平面上的一块颜色：标出「正在讲的是这一片」。o.w × o.d 大小，o.keys 不透明度的数值关键帧（同 P.key）。
  P.plate = function (w, o) {
    const mat = W3.mat.flat(o.color || '#dcb68e');
    mat.transparent = true; mat.opacity = o.a0 || 0; mat.depthWrite = false;
    const m = W3.mesh(w, new W3.THREE.PlaneGeometry(o.w, o.d), mat, { parent: o.parent, pos: o.pos, rot: o.rot || W3.flat.up, cast: false, receive: false });
    if (o.keys) P.key(mat, 'opacity', o.keys);
    F(() => { m.visible = mat.opacity > 0.004; });
    return m;
  };

  // ── 强调圈 ──
  // 在 at（Object3D 或 [x, y, z]）处放一个向外扩散、同时淡出的圈，标出「这里刚发生了一件事」。t 发生时刻。
  // o.r0 / o.r1 起止半径、o.d 时长、o.color 颜色、o.upright 竖立（缺省平躺）、o.lift 抬高。
  P.pulse = function (w, at, t, o = {}) {
    const THREE = W3.THREE, p = at.isObject3D ? at.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(at[0], at[1], at[2]);
    const mat = new THREE.MeshBasicMaterial({ color: o.color || W3.col.accent, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const m = W3.mesh(w, W3.ring(0.84, 1, 64), mat, { pos: [p.x, p.y + (o.lift != null ? o.lift : 0.02), p.z], rot: o.upright ? [0, 0, 0] : W3.flat.up, cast: false, receive: false });
    const r0 = o.r0 || 0.1, r1 = o.r1 || 0.6, d = o.d || 0.7;
    F((tt) => {
      const k = (tt - t) / d;
      m.visible = k >= 0 && k < 1;
      if (!m.visible) return;
      m.scale.setScalar(r0 + (r1 - r0) * (1 - Math.pow(1 - k, 3)));
      mat.opacity = (1 - k) * (o.a || 0.9);
    });
    return m;
  };

  // ── 文字块 ──
  // P.text(root, { x, y, w, html, cls, t0, t1, align, show })：一块压在画面上的文字。
  // cls 决定字号（t-body 38px / t-note 28px / d-2 96px / kv / mono …）；t0 出现（缺省一开始就在），t1 退场。
  P.text = function (root, o) {
    const el = h('div', 'abs ' + (o.cls || 't-body'), root, o.html || '');
    px(el, o.x, o.y, o.w);
    if (o.align) el.style.textAlign = o.align;
    if (o.t0 != null) show(el, o.t0, o.show || { y: 14 });
    if (o.t1 != null) hide(el, o.t1);
    return el;
  };

  // ── 数字牌 ──
  // 一个带年份与出处的数字：P.num(root, { x, y, value, unit, note, cls, t0, t1, align })
  // value 大数字；unit 紧跟其后的单位；note 年份与出处的小字（28px）。cls：big（大号）/ sm（小号）/ accent（强调色）。
  P.num = function (root, o) {
    const el = h('div', 'abs num' + (o.cls ? ' ' + o.cls : ''), root,
      '<span class="num-v n">' + o.value + '</span>' + (o.unit ? '<span class="num-u">' + o.unit + '</span>' : '') + (o.note ? '<div class="num-n">' + o.note + '</div>' : ''));
    if (o.align === 'r') css(el, { right: (1920 - o.x) + 'px', top: o.y + 'px', width: o.w ? o.w + 'px' : 'auto' });
    else px(el, o.x, o.y, o.w);
    if (o.t0 != null) show(el, o.t0, { y: 14 });
    if (o.t1 != null) hide(el, o.t1);
    return el;
  };

  // ── 术语注解 ──
  // 文案里用 *星号* 标出的术语，第一次出现的那一句说完时，画面上要有 data-gloss="术语" 的注解（scan.js 的 GLOSS 项）。
  // P.gloss(w, { term, at, dx, dy, align, html, t0, t1 })：钉在三维对象上的注解；at 也可以是 [x, y, z]。
  // P.glossText(root, { term, x, y, w, html, t0, t1, cls })：固定位置的注解。
  P.gloss = function (w, o) {
    return W3.label(w, { at: o.at, dx: o.dx || 0, dy: o.dy || 0, align: o.align || 'l', html: '<b>' + o.term + '</b>' + (o.html ? '<small>' + o.html + '</small>' : ''), gloss: o.term, t0: o.t0, t1: o.t1, cls: 'gloss' });
  };
  P.glossText = function (root, o) {
    const el = h('div', 'abs gloss' + (o.cls ? ' ' + o.cls : ''), root, '<b>' + o.term + '</b>' + (o.html ? '<small>' + o.html + '</small>' : ''));
    el.dataset.gloss = o.term;
    px(el, o.x, o.y, o.w);
    if (o.t0 != null) show(el, o.t0, { y: 12 });
    if (o.t1 != null) hide(el, o.t1);
    return el;
  };

  // ── 真实照片 ──
  // 15 张照片的作者与许可（research/MATERIALS.md 逐张登记）：[画面内容, 作者, 许可]
  const PHOTOS = {
    'ibm-305-ramac-system.jpg': ['IBM 305 RAMAC 整机，1956 年的第一台商用硬盘系统', 'Norsk Teknisk Museum', 'CC BY-SA 4.0'],
    'ibm-350-ramac-disk-mechanism.jpg': ['IBM 350 磁盘机构的机械部分（两支寻道臂）', 'ArnoldReinhold', 'CC BY-SA 3.0'],
    'ramac-305-disk-stack.jpg': ['RAMAC 305 的盘片叠，50 张 24 英寸盘', 'Deep silence (Mikaël Restoux)', 'CC BY 2.5'],
    'ibm-729-tape-drives.jpg': ['IBM 729 磁带机整机', 'ArnoldReinhold', 'CC BY-SA 3.0'],
    'ibm-729-tape-drive-detail.jpg': ['IBM 729 磁带机的走带与磁头机构', 'Marcin Wichary', 'CC BY 2.0'],
    'ibm-729-tape-operator-nara.jpg': ['美军操作员在夏威夷营地操作 IBM 729', '未知作者（NARA 存档）', '公有领域'],
    'univac-120-computer-ridai.jpg': ['UNIVAC 120 主机，UNISERVO 磁带机最初的使用对象', 'Darklanlan', 'CC0'],
    'ibm-2311-2401-mainframe.jpg': ['IBM 2311 磁盘机与 2401 主机', 'Photographing Travis', 'CC BY 2.0'],
    'ibm-winchester-14inch-disk.jpg': ['14 英寸 Winchester 型可换盘包', 'I.B.M. Italia', 'CC BY-SA 4.0'],
    'shugart-sa400-minifloppy.jpg': ['Shugart SA400，1976 年的 5.25 英寸软盘机', 'Michael Holley', '公有领域'],
    'floppy-disk-drives-8-5-3.jpg': ['8 英寸、5.25 英寸、3.5 英寸三种软盘驱动器', 'Michael Holley', '公有领域'],
    'floppy-disks-8-525-35.jpg': ['8 英寸、5.25 英寸、3.5 英寸三种软盘', 'Kevin Savetz', 'CC BY 2.0'],
    'floppy-disk-3-5-samsung.jpg': ['3.5 英寸软盘的金属滑门', 'Peter Astbury', 'CC0'],
    'hard-disk-platters-and-head.jpg': ['硬盘盘片与悬在盘面上的磁头', 'Matthew Field', 'CC BY-SA 3.0'],
    'ibm-ultrium-lto2-cartridge.jpg': ['IBM Ultrium LTO-2 磁带盒', 'Robert', 'CC BY 2.0'],
  };
  P.PHOTOS = PHOTOS;
  // P.photo(w, { file, w, pos, rot, border, parent, t0, t1 })：一张带白边的相纸立在台上（t0 起可见，t1 退场）。
  // 返回的对象带 userData.credit（作者 · 许可）与 userData.caption（画面内容）；署名用 P.credit 标在照片旁。
  P.photo = function (w, o) {
    const info = PHOTOS[o.file] || ['', '', ''];
    const g = W3.photo(w, { src: 'assets/photos/' + o.file, w: o.w || 3, pos: o.pos, rot: o.rot, parent: o.parent, border: o.border });
    g.userData.credit = info[1] + ' · ' + info[2];
    g.userData.caption = o.cap || info[0];
    W3.vis(g, o.t0 != null ? o.t0 : -Infinity, o.t1 != null ? o.t1 : Infinity);
    return g;
  };
  // 照片署名：钉在照片旁的一行小字（26px）。o.dx / o.dy 是相对锚点的屏幕偏移；o.at 另给锚点（缺省是照片中心）；o.cap 照片说明。
  P.credit = function (w, photo, o = {}) {
    return W3.label(w, { at: o.at || photo, dx: o.dx || 0, dy: o.dy || 0, align: o.align || 'c', html: (o.cap ? o.cap + '<br>' : '') + '照片：' + photo.userData.credit, cls: 'credit', t0: o.t0, t1: o.t1 });
  };
})();
