// 第 01 章「怎么记：把方向留在材料里」（a1–a24、b1–b10）
// 主画面依次是：铁块（材料）→ 磁滞回线 → 走带机构 → 磁头特写。
// 铁块表面的方向箭头贯穿前三站；「这一位」先落在被磁头定下方向的那一小片材料上，再落到走带机构的带子上。
// 事实取自 research/FACTS.md §3.2；示意模型在标签上写「示意」。画面只由 t 决定。
scene('domain', ({ root, s, c0 }) => {
  const THREE = W3.THREE, C = W3.col, cm = W3.cm, P = window.PARTS, K = W3.look();
  const HI = K.accentHi || '#ff8a3d';
  const w = W3.stage('domain', root);
  const ov = overlay(root); w.ov = ov;
  const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const rnd = seeded(20260101);
  // 一件东西在若干时段里淡入淡出（纯函数）：spans = [[起, 止], …]
  const fadeVis = (obj, mat, spans, d = 0.3) => {
    mat.transparent = true;
    F((t) => {
      let a = 0;
      for (const [a0, a1] of spans) a = Math.max(a, clamp((t - a0) / d) * clamp((a1 - t) / d));
      obj.visible = a > 0.002; mat.opacity = a;
    });
  };
  // 引线：起点之前整组隐藏（否则锚点处会先露出一个小墨点）；指向居中标签时，终点落在标签框的边上，不穿过文字
  // 标签高度在构建时量一次（场景此刻是显示的）：帧函数先于场景显隐执行，从别的章节跳进来的第一帧里场景还是 display:none，
  // 这时 offsetHeight 是 0，引线会画到标签正中——画面就随播放历史变了
  const lead = (o) => {
    const Ld = W3.leader(w, o);
    if (o.t0 != null) appear(Ld.g, o.t0);
    const L = o.to;
    if (L && L.align === 'c') { const hh = L.inner.offsetHeight / 2 + 3; F(() => { Ld.dy = (L.dy < 0 ? 1 : -1) * hh; }); }
    return Ld;
  };

  // ── 时刻 ──
  const tOut = T('a2a') - 0.1;             // 镜头推近到位时铁块表面的格子才淡出（a1c 说完时格子和方框还在场上，不会只剩一块空台面）
  const tIn = T('a5') - 0.1;               // 镜头拉回：格子回来
  const tEnd = T('a24') + 1.3;             // 离开铁块

  // ── 铁块，以及它表面的一层材料（磁畴示意：8 × 4 个小室，每室一支方向箭头）──
  const BH = 0.8, TOP = BH + 0.04 + cm(1.1);                       // 铁块高；格子顶面的高度
  const ironMat = W3.mat.metal('#7f858d', { rough: 0.55, aniso: 0.3, roughMap: W3.tex.brushed(512, 5, 150, 230) });
  W3.mesh(w, W3.rbox(4.6, BH, 2.5, 0.05, 2), ironMat, { pos: [0, BH / 2, 0], name: '铁块' });
  const bedMat = W3.mat.plastic('#2c2f34', { rough: 0.7, clearcoat: 0.1 });
  W3.mesh(w, W3.rbox(4.3, 0.04, 2.2, 0.012, 1), bedMat, { pos: [0, BH + 0.02, 0] });
  const NX = 8, NZ = 4, CS = cm(2.5), GAP = cm(0.09);
  const dom = W3.props.domains(w, { n: NZ, m: NX, cw: 2.5, cd: 2.5, ch: 0.8 });
  dom.group.rotation.y = -Math.PI / 2;                             // 小室的方向轴转到世界 X 上
  dom.group.position.set(0, BH + 0.04, 0);
  dom.parts.patch.visible = false;
  const tileMat = W3.mat.plastic('#d9d5cb', { rough: 0.55, clearcoat: 0.15 });
  const dirMat = W3.mat.plastic(C.accent, { rough: 0.42, clearcoat: 0.4 });
  const cells = dom.parts.cells;
  const tileM = cells.map(() => tileMat.clone());                 // 每格一份：明暗跟着这一格的方向走（见「加热」下面那段）
  const cellX = (cx) => -(NX * CS + (NX - 1) * GAP) / 2 + CS / 2 + cx * (CS + GAP);
  const cellZ = (cz) => -(NZ * CS + (NZ - 1) * GAP) / 2 + CS / 2 + cz * (CS + GAP);
  const cIdx = (cx, cz) => (NX - 1 - cx) * NZ + cz;
  // 格子本体不转（方块转歪了会露出菱形）；每格另起一个方向组，方向组里只有那支箭头
  const dirs = cells.map((cg, i) => {
    for (const m of cg.children) m.material = tileM[i];             // 仍是中性色，不画成磁极色块：方向由箭头给出，明暗只是帮着看出哪一片方向一致
    cg.rotation.y = 0;
    const dg = W3.group(w, cg);
    P.arrow(w, { parent: dg, len: 0.34, r: 0.03, mat: dirMat, pos: [0, cm(0.4) + 0.035, 0], rot: [0, Math.PI / 2, 0] });
    return dg;
  });
  const cellAt = (cx, cz) => dirs[cIdx(cx, cz)];

  // 各磁畴的方向（度，0 为 +X）：A 在中间，是后面被外场养大的那一个
  const MAP = ['AAAABBCC', 'AAAABCCD', 'EEAABBDD', 'EEFFFBDD'];     // cz = 0（远侧）到 3（近侧）
  const DIR = { A: 0, B: 120, C: -120, D: 180, E: 60, F: -60 };
  const ang = new Array(NX * NZ), keys = cells.map(() => []);
  for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) {
    const a = DIR[MAP[cz][cx]] * Math.PI / 180;
    cellAt(cx, cz).rotation.y = a; ang[cIdx(cx, cz)] = a;
  }
  const turn = (cx, cz, t0, deg, d = 0.4, e = 'back') => {
    const i = cIdx(cx, cz), a = ang[i];
    let to = deg * Math.PI / 180;
    while (to - a > Math.PI) to -= 2 * Math.PI;
    while (to - a < -Math.PI) to += 2 * Math.PI;
    keys[i].push([t0, to, d, e]); ang[i] = to;
  };

  // a1：磁铁扫过，扫到哪一列，哪一列的箭头就排齐
  const magA = T('a1', '贴着') - 0.2, magB = T('a1', '遍') + 0.3;
  for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) turn(cx, cz, magA + (cellX(cx) + 2.1) / 5.7 * (magB - magA) + cz * 0.03, 0);
  // a5：推近看原子时（格子不在画面上），整块材料回到「各磁畴方向各不相同」
  for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) if (MAP[cz][cx] !== 'A') turn(cx, cz, T('a2') + 1, DIR[MAP[cz][cx]], 0.01, 'none');
  // a6：外加磁场一来，畴壁移动，大磁畴吞掉小磁畴（还剩七格没被吞掉）
  const tW = T('a6', '畴壁'), tBig = T('a6', '大');
  const waves = [
    [tW, 0.11, '2,0 1,1 5,0 5,1 1,2 5,2 3,3'],
    [tW + 0.7, 0.13, '1,0 0,1 6,0 6,1 0,2 4,3'],
    [tBig, 0.16, '0,0 7,0 0,3 7,1 6,2'],
    [tBig + 0.95, 0.4, '6,3 7,2'],
  ];
  for (const [t0, st, list] of waves) list.split(' ').forEach((k, i) => { const [cx, cz] = k.split(',').map(Number); turn(cx, cz, t0 + i * st, 0); });
  // a9：加热，磁畴各自散回原来的方向；再给一个反向磁场，从右到左翻过去
  const tHeat = T('a9', '加热'), tRv0 = T('a9', '反向') - 0.55, tRv1 = tRv0 + 1.5;
  for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) if (MAP[cz][cx] !== 'A') turn(cx, cz, tHeat + 0.2 + rnd() * 0.8, DIR[MAP[cz][cx]], 0.5, 'io');
  const keep = { '3,0': 1, '2,1': 1, '3,1': 1, '2,2': 1, '3,2': 1 };     // 反向磁场撤走时还没翻过去的一小片
  for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) if (!keep[cx + ',' + cz]) turn(cx, cz, tRv0 + (NX - 1 - cx) / (NX - 1) * 1.2 + cz * 0.04, 180);
  // a11–a13：磁场来回扫，磁性跟着变（回线见下）
  const Hc = 0.42, Hm = 1.6, Hd = 0.34;
  const sw0 = T('a11') + 0.25 * (Tend('a11') - T('a11')), D0 = 1.2, D1 = 1.5;
  const sw1 = sw0 + D0, sw2 = sw1 + D1, sw3 = Math.max(sw2 + 0.8, Tend('a11') + 0.15), D2 = sw3 - sw2;
  const tr0 = T('a13') + 0.3, tr1 = T('a13', '门槛') + 0.15;             // 工作点从正饱和沿上支走到门槛
  const thr = (r, n) => Hc + 0.03 + 0.47 * (n > 1 ? r / (n - 1) : 0);   // 第 r 个翻转的门槛磁场（都略强过矫顽力）
  const orderBy = (f) => { const L = []; for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) L.push([cx, cz, f(cx, cz)]); return L.sort((p, q) => p[2] - q[2]); };
  const o0 = orderBy((cx, cz) => Math.hypot(cx - 3, cz - 1.5)).filter(([cx, cz]) => !keep[cx + ',' + cz]);
  o0.forEach(([cx, cz], r) => turn(cx, cz, sw0 + thr(r, o0.length) / Hm * D0, 0, 0.3));
  const o1 = orderBy((cx, cz) => -cx + cz * 0.01);
  o1.forEach(([cx, cz], r) => turn(cx, cz, sw1 + (Hm + thr(r, o1.length)) / (2 * Hm) * D1, 180, 0.3));
  const o2 = orderBy((cx, cz) => cx + cz * 0.01);
  o2.forEach(([cx, cz], r) => turn(cx, cz, sw2 + (Hm + thr(r, o2.length)) / (2 * Hm) * D2, 0, 0.3));
  // a13：反向磁场走到门槛（−Hc）时磁化正好为零：一半格子翻了过去，与工作点对得上。离开回线这一站后磁场再朝正向扫一下，材料回到排齐的状态（见下面的 H）
  const tS5 = T('a14', '材料') - 0.1, tP0 = tS5 + 0.4;                      // 镜头离开回线；回线淡完，正向磁场扫一下
  const o3 = o1.slice(0, NX * NZ / 2);
  o3.forEach(([cx, cz], r) => turn(cx, cz, tr1 - 0.4 + r * 0.03, 180, 0.3));
  o3.slice().reverse().forEach(([cx, cz], r) => turn(cx, cz, tP0 + 0.3 + r * 0.015, 0, 0.3));
  // a15：磁头把一小片材料的方向定下来
  const tWr = T('a15', '得') + 0.1;
  '5,1 6,1 5,2 6,2'.split(' ').forEach((k, i) => { const [cx, cz] = k.split(',').map(Number); turn(cx, cz, tWr + i * 0.09, 180); });
  dirs.forEach((dg, i) => { keys[i].sort((p, q) => p[0] - q[0]); P.key(dg.rotation, 'y', keys[i]); });

  // 畴壁：相邻两格方向不同，交界处就有一条
  const wallMat = W3.mat.plastic(C.ink, { rough: 0.5, clearcoat: 0.2 });
  const walls = [], wg = W3.group(w);
  for (let cx = 0; cx < NX; cx++) for (let cz = 0; cz < NZ; cz++) {
    if (cx < NX - 1) walls.push({ m: W3.mesh(w, new THREE.BoxGeometry(0.05, 0.05, CS), wallMat, { parent: wg, pos: [(cellX(cx) + cellX(cx + 1)) / 2, TOP + 0.01, cellZ(cz)], cast: false }), a: cellAt(cx, cz), b: cellAt(cx + 1, cz), ax: 'x' });
    if (cz < NZ - 1) walls.push({ m: W3.mesh(w, new THREE.BoxGeometry(CS, 0.05, 0.05), wallMat, { parent: wg, pos: [cellX(cx), TOP + 0.01, (cellZ(cz) + cellZ(cz + 1)) / 2], cast: false }), a: cellAt(cx, cz), b: cellAt(cx, cz + 1), ax: 'z' });
  }
  const inkC = new THREE.Color(C.ink), hiC = new THREE.Color(HI);
  const tWall = T('a5', '交界'), tWall2 = Tend('a5') + 0.4;
  F((t) => {
    const on = clamp((t - tWall) / 0.35) * clamp((tWall2 + 0.5 - t) / 0.5);     // 说到「交界处」时加粗
    const hk = clamp((t - tWall) / 0.3) * clamp((tWall2 - t) / 0.5);            // 那一刻换成强调色
    const k = 0.9 + 0.9 * on;
    wallMat.color.copy(inkC).lerp(hiC, hk);
    for (const W of walls) {
      W.m.visible = Math.abs(Math.sin((W.a.rotation.y - W.b.rotation.y) / 2)) > 0.12;
      if (W.ax === 'x') W.m.scale.set(k, k, 1); else W.m.scale.set(1, k, k);
    }
  });
  const cellSpans = [[s.start, tOut + 0.35], [tIn, tEnd]];
  fadeVis(dom.group, tileMat, cellSpans, 0.35);
  fadeVis(dom.group, dirMat, cellSpans, 0.35);
  P.vis(wg, cellSpans);

  // ── 原子：推近后看到的一层原子，每个原子带一支小箭头（它的磁矩）──
  const atomMat = W3.mat.plastic('#ece8df', { rough: 0.5, clearcoat: 0.3 });
  const momMat = W3.mat.plastic(C.accent, { rough: 0.42, clearcoat: 0.4 });
  const atoms = W3.group(w); atoms.position.set(0, BH + 0.04, 0);
  const atomGeo = new THREE.SphereGeometry(0.075, 24, 16);
  const tA0 = T('a2a') + 0.35, tA1 = T('a5') + 0.45;
  const tPop = T('a2', '带着') - 0.15, tAl = T('a2', '自发') + 0.1;
  const inDom = (cx, cz) => cx >= 2 && cx <= 4 && cz >= 1 && cz <= 2;           // 稍后被框出来的那一片
  let ai = 0;
  for (let cx = 1; cx <= 4; cx++) for (let cz = 0; cz < NZ; cz++) for (const ax of [-1, 1]) for (const az of [-1, 1]) {
    const g = W3.group(w, atoms); g.position.set(cellX(cx) + ax * 0.13, 0.075, cellZ(cz) + az * 0.13);
    W3.mesh(w, atomGeo, atomMat, { parent: g, cast: false, receive: false });
    const ar = P.arrow(w, { parent: g, len: 0.22, r: 0.02, mat: momMat, pos: [0, 0.1, 0] });
    const a0 = rnd() * Math.PI * 2; ar.rotation.y = a0;
    fromTo(ar.scale, tPop + ai * 0.01, { x: 0.001, y: 0.001, z: 0.001 }, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: true });
    if (inDom(cx, cz)) {
      let to = 0;
      while (to - a0 > Math.PI) to -= 2 * Math.PI;
      while (to - a0 < -Math.PI) to += 2 * Math.PI;
      P.key(ar.rotation, 'y', [[tAl + ai * 0.014, to, 0.45, 'io']]);          // 自发排成同一个方向
    }
    ai++;
  }
  fadeVis(atoms, atomMat, [[tA0, tA1]], 0.4);
  fadeVis(atoms, momMat, [[tA0, tA1]], 0.4);

  // 「这样一片」的框：a1c 先圈出要放大的位置，a3 再把它点亮
  const fx = (cellX(2) + cellX(4)) / 2, fz = (cellZ(1) + cellZ(2)) / 2, fw = 2 * CS + GAP + 0.14, fd = CS + GAP + 0.14;
  const frameGeo = W3.extrude(W3.outline.rrect(fw, fd, 0.08, 4), 0.02, { holes: [W3.outline.rrect(fw - 0.16, fd - 0.16, 0.04, 4)] });
  const frameMat = W3.mat.glow(HI, 1.25);
  const frame = W3.mesh(w, frameGeo, frameMat, { pos: [fx, TOP + 0.012, fz], rot: W3.flat.up, cast: false, receive: false });
  fadeVis(frame, frameMat, [[T('a3', '一片') - 0.1, tA1 + 0.1]], 0.35);
  const markMat = W3.mat.plastic(C.ink, { rough: 0.5 });
  const mark = W3.mesh(w, frameGeo, markMat, { pos: [fx, TOP + 0.012, fz], rot: W3.flat.up, cast: false, receive: false });
  fadeVis(mark, markMat, [[T('a1c') + 0.15, tOut + 0.35]], 0.3);

  // ── 磁铁 ──
  const mag = W3.group(w); mag.position.set(-6.5, 0.2, 0);
  W3.mesh(w, W3.rbox(2.0, 0.4, 0.9, 0.04, 2), W3.mat.plastic(C.shellDark, { rough: 0.4, clearcoat: 0.5 }), { parent: mag });
  const magTex = W3.tex.print([
    { text: 'S', size: 150, weight: 800, font: 'Inter', color: '#e7e3da', align: 'center', x: 128, y: 128 },
    { text: 'N', size: 150, weight: 800, font: 'Inter', color: '#e7e3da', align: 'center', x: 384, y: 128 },
  ], { w: 512, h: 256, bg: C.shellDark });
  W3.mesh(w, new THREE.PlaneGeometry(1.8, 0.8), new THREE.MeshPhysicalMaterial({ map: magTex, roughness: 0.55 }), { parent: mag, pos: [0, 0.201, 0], rot: W3.flat.up, cast: false });
  const magY = TOP + 0.32, mIn = T('a1', '让') - 0.1, mOut = T('a1', '把') + 0.1;
  P.key(mag.position, 'x', [[mIn, -3.1, magA - mIn, 'out'], [magA, 2.6, magB - magA, 'none'], [magB, 6.8, mOut + 0.5 - magB, 'io']]);
  P.key(mag.position, 'y', [[mIn, magY, magA - mIn, 'out'], [magB, 3.2, mOut + 0.5 - magB, 'io']]);
  W3.vis(mag, mIn - 0.05, mOut + 0.55);
  W3.label(w, { at: mag, dx: 0, dy: -100, align: 'c', html: '磁铁', t0: mIn + 0.05, t1: magB + 0.25 });
  W3.label(w, { at: [-2.3, 0.4, 1.25], dx: -28, dy: 0, align: 'r', html: '铁', t0: T('a1', '铁') - 0.3, t1: T('a1c') + 0.3 });
  P.pulse(w, [0, TOP, 0], T('a1b') + 0.15, { r0: 0.3, r1: 1.2, d: 1.2, lift: 0.03, a: 0.8 });
  W3.label(w, { at: [1.6, TOP, 0.6], dx: 250, dy: 110, align: 'l', html: '磁化方向', t0: T('a1b') - 0.2, t1: T('a1c') + 0.6 });
  lead({ at: [1.6, TOP, 0.6], dx: 250, dy: 110, t0: T('a1b') - 0.2, t1: T('a1c') + 0.6 });

  // ── 外加磁场：铁块后上方一支墨色长箭头，长度与方向都跟磁场强度 H 走 ──
  const tF0 = T('a6') + 0.1, tF1 = T('a6', '畴壁');                          // 外加磁场一来
  const tF2 = T('a8') + 0.05, tF3 = T('a8', '畴壁') - 0.1;                   // 磁场一撤
  const tR0 = T('a9', '反向') - 0.95, tR1 = T('a9', '反向') - 0.45, tR2 = tRv1 + 0.1, tR3 = tRv1 + 0.5;   // 反向的磁场
  const H = (t) => {
    if (t < tF0) return 0;
    if (t < tF1) return 0.85 * io((t - tF0) / (tF1 - tF0));
    if (t < tF2) return 0.85;
    if (t < tF3) return 0.85 * (1 - io((t - tF2) / (tF3 - tF2)));
    if (t < tR0) return 0;
    if (t < tR1) return -0.9 * io((t - tR0) / (tR1 - tR0));
    if (t < tR2) return -0.9;
    if (t < tR3) return -0.9 * (1 - io((t - tR2) / (tR3 - tR2)));
    if (t < sw0) return 0;
    if (t < sw1) return Hm * (t - sw0) / D0;
    if (t < sw2) return Hm - 2 * Hm * (t - sw1) / D1;
    if (t < sw3) return -Hm + 2 * Hm * (t - sw2) / D2;
    if (t < tr0) return Hm;
    if (t < tr1) return Hm - (Hm + Hc) * io((t - tr0) / (tr1 - tr0));
    if (t < tP0) return -Hc;
    if (t < tP0 + 0.4) return -Hc + (1.2 + Hc) * io((t - tP0) / 0.4);
    if (t < tP0 + 0.7) return 1.2;
    return 1.2 * (1 - io(clamp((t - tP0 - 0.7) / 0.4)));
  };
  const fld = W3.group(w); fld.position.set(0, TOP + 0.25, -1.62);
  const fldMat = W3.mat.plastic(C.ink, { rough: 0.45, clearcoat: 0.3 });
  const shaft = W3.mesh(w, new THREE.CylinderGeometry(0.045, 0.045, 1, 12), fldMat, { parent: fld, rot: [0, 0, -Math.PI / 2], cast: false });
  const tip = W3.mesh(w, new THREE.ConeGeometry(0.14, 0.36, 20), fldMat, { parent: fld, cast: false });
  F((t) => {
    const h = H(t), L = Math.abs(h) * 1.7, sg = h < 0 ? -1 : 1;
    fld.visible = L > 0.04;
    shaft.scale.y = Math.max(0.01, L); shaft.position.x = sg * L / 2;
    tip.position.x = sg * (L + 0.17); tip.rotation.z = sg > 0 ? -Math.PI / 2 : Math.PI / 2;
  });
  // 两个标签都在箭头杆的上方（箭头缩短后仍贴着箭头），与左上角的「畴壁」错开
  W3.label(w, { at: [1.2, TOP + 0.25, -1.62], dx: 0, dy: -75, align: 'c', html: '外加磁场', t0: tF0, t1: tF2 + 0.3 });
  W3.label(w, { at: [-1.2, TOP + 0.25, -1.62], dx: 0, dy: -75, align: 'c', html: '反向磁场', t0: tR0, t1: tR3 + 0.4 });

  // 加热：材料泛一层暖光
  F((t) => {
    const k = clamp((t - tHeat) / 0.4) * clamp((tHeat + 1.75 - t) / 0.5);
    tileMat.emissive.setRGB(0.55 * k, 0.12 * k, 0.02 * k);
    bedMat.emissive.setRGB(0.5 * k, 0.1 * k, 0.01 * k);
    ironMat.emissive.setRGB(0.22 * k, 0.05 * k, 0.01 * k);
  });
  // 每格的明暗：朝 +X 最亮、朝 −X 最暗，中间按夹角过渡；说到「还留着磁性」「剩磁」时，方向一致的那些格子泛暖色
  const tone1 = new THREE.Color('#d9d5cb'), tone0 = new THREE.Color('#8b877e'), warmC = new THREE.Color('#e59a68');
  const warm = [[T('a1b') + 0.35, T('a1c') + 0.2], [T('a8', '留下') + 1.0, T('a9') - 0.1]];
  F((t) => {
    let v = 0;
    for (const [a, b] of warm) v = Math.max(v, clamp((t - a) / 0.4) * clamp((b - t) / 0.4));
    tileM.forEach((m, i) => {
      const c = Math.cos(dirs[i].rotation.y);
      m.color.copy(tone0).lerp(tone1, (1 + c) / 2).lerp(warmC, 0.75 * v * clamp((Math.abs(c) - 0.8) / 0.15));
      m.emissive.copy(tileMat.emissive); m.transparent = true; m.opacity = tileMat.opacity;
    });
  });
  W3.label(w, { at: [0, TOP, -1.0], dx: 0, dy: -120, align: 'c', html: '加热', t0: tHeat - 0.5, t1: tHeat + 1.8 });

  // ── 术语注解与标签（铁块三站）──
  const domAt = (t) => { const k = io(clamp((t - T('a5')) / 1.7)); return [cellX(4) + 0.25, TOP, -0.518 * k]; };
  const tDom = T('a3', '叫') - 0.25, tDomEnd = T('a6') - 0.2;
  const gDom = P.gloss(w, { term: '磁畴', at: domAt, dx: 100, dy: -40, align: 'l', html: '材料内部磁化方向<br>一致的一小片区域', t0: tDom, t1: tDomEnd });
  gDom.inner.style.background = '#efece4'; gDom.inner.style.padding = '12px 18px';   // 原子站里这块注解落在深色铁块顶面上：垫一层与台面同色的底板才看得清
  lead({ at: domAt, to: gDom, t0: tDom, t1: tDomEnd });
  F((t) => { const k = io(clamp((t - T('a5')) / 1.7)); gDom.dx = 100 + 257 * k; gDom.dy = -40 - 115 * k; });
  const wlAt = [(cellX(2) + cellX(3)) / 2, TOP, cellZ(0)], tWl = T('a5', '叫') - 0.2, tWlEnd = T('a9') - 0.3;
  const lWall = W3.label(w, { at: wlAt, dx: -470, dy: -150, align: 'c', html: '<b>畴壁</b><small>磁畴之间的交界</small>', t0: tWl, t1: tWlEnd });
  lead({ at: wlAt, to: lWall, t0: tWl, t1: tWlEnd });
  const tRem = T('a8', '留下') + 0.3, tRemEnd = T('a11') - 0.5;
  const gRem = P.gloss(w, { term: '剩磁', at: [2.3, 0.9, 0.4], dx: 40, dy: 30, align: 'l', html: '外加磁场撤走后<br>仍保留的那部分磁性', t0: tRem, t1: tRemEnd });
  lead({ at: [2.3, 0.9, 0.4], to: gRem, t0: tRem, t1: tRemEnd });
  // a10：硬盘
  const hdd = W3.props.hdd(w, {});
  hdd.group.scale.setScalar(0.5); hdd.group.position.set(-3.7, 0, 0.75); hdd.group.rotation.y = 0.2;   // 整个落在画面里，也不碰到铁块
  const tHdd = T('a10') + 0.1, tHddEnd = T('a11') - 0.5;
  W3.vis(hdd.group, tHdd, tHddEnd);
  fromTo(hdd.group.scale, tHdd, { x: 0.25, y: 0.25, z: 0.25 }, { x: 0.5, y: 0.5, z: 0.5, duration: 0.5, ease: 'back.out(1.8)', immediateRender: true });
  W3.label(w, { at: [-3.7, 0.5, 0.75], dx: 0, dy: -165, align: 'c', html: '硬盘', t0: tHdd + 0.1, t1: tHddEnd });   // 抬到硬盘深色机壳的上缘之外，落在浅色台面上

  // ── 磁滞回线（SVG 叠层）：横轴外加磁场，纵轴磁化，工作点与铁块上的扫场同步 ──
  const Mup = (h) => Math.tanh((h + Hc) / Hd), Mlo = (h) => Math.tanh((h - Hc) / Hd);
  const M = (t) => { const h = H(t); return t < sw1 ? Mlo(h) : t < sw2 ? Mup(h) : t < sw3 ? Mlo(h) : Mup(h); };
  const chart = svg('g', {}, ov);
  const X0 = 1365, Y0 = 495, HX = 250, MY = 270;
  const PX = (h) => X0 + h * HX, PY = (m) => Y0 - m * MY;
  path(chart, `M${PX(-1.75)} ${Y0} L${PX(1.75)} ${Y0}`, 'ink', { w: 2.5 });
  path(chart, `M${X0} ${PY(-1.2)} L${X0} ${PY(1.2)}`, 'ink', { w: 2.5 });
  const ctext = (x, y, str, o = {}) => {
    const e = svg('text', { x, y, 'font-family': 'Inter, "Sans SC"', 'font-size': o.size || 30, 'font-weight': o.weight || 500, fill: o.fill || W3.opts.ink, 'text-anchor': o.anchor || 'start' }, chart);
    e.textContent = str;
    return e;
  };
  ctext(PX(1.75) - 4, Y0 + 46, '外加磁场', { anchor: 'end' });
  ctext(X0 + 18, PY(1.2) + 14, '磁化');
  ctext(PX(-1.75) + 6, PY(1.2) + 14, '示意', { fill: W3.opts.dim, size: 28 });
  const loopFill = svg('path', { fill: W3.opts.accent, 'fill-opacity': 0 }, chart), thrBand = svg('rect', { y: PY(1.12), height: PY(-1.12) - PY(1.12), fill: W3.opts.accent, 'fill-opacity': 0.3, width: 0 }, chart);
  const loop = svg('path', { fill: 'none', stroke: W3.opts.accent, 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, chart);
  const gH = svg('line', { stroke: W3.opts.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 6' }, chart);
  const gV = svg('line', { stroke: W3.opts.dim, 'stroke-width': 1.5, 'stroke-dasharray': '5 6' }, chart);
  const dot = svg('circle', { r: 11, fill: W3.opts.accent, stroke: K.paper, 'stroke-width': 3 }, chart);
  // 门槛：横轴上从原点到 −Hc 的一段（矫顽力），以及它对称的另一半
  const thrG = svg('g', {}, chart);
  const thrLine = svg('line', { x1: PX(-Hc), y1: PY(-1.12), x2: PX(-Hc), y2: PY(1.12), stroke: W3.opts.ink, 'stroke-width': 1.5, 'stroke-dasharray': '6 6' }, thrG);
  const thrSeg = svg('line', { x1: PX(-Hc), y1: Y0, x2: X0, y2: Y0, stroke: W3.opts.accent, 'stroke-width': 9, 'stroke-linecap': 'round' }, thrG);
  // 说到「矫顽力」：一支箭头从零点沿横轴重新量到门槛，这一段长度就是它
  const thrRun = svg('path', { fill: W3.opts.accent, stroke: K.paper, 'stroke-width': 3, 'stroke-linejoin': 'round', opacity: 0 }, chart);
  const thrHalf = svg('line', { x1: X0, y1: Y0, x2: PX(Hc), y2: Y0, stroke: W3.opts.dim, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-dasharray': '1 10' }, thrG);
  const thrLead = svg('path', { d: `M${PX(-Hc) - 14} ${Y0 + 8} L1185 530`, fill: 'none', stroke: W3.opts.ink, 'stroke-width': 2, 'stroke-linecap': 'round' }, chart);
  const pts = [], NP = 48;
  for (let i = 0; i <= NP; i++) { const t = sw0 + D0 * i / NP; pts.push([t, PX(H(t)), PY(Mlo(H(t)))]); }
  for (let i = 1; i <= NP * 2; i++) { const t = sw1 + D1 * i / (NP * 2); pts.push([t, PX(H(t)), PY(Mup(H(t)))]); }
  for (let i = 1; i <= NP * 2; i++) { const t = sw2 + D2 * i / (NP * 2); pts.push([t, PX(H(t)), PY(Mlo(H(t)))]); }
  const tCh = T('a11') + 0.5, tCo = T('a13b') - 0.12, tCoW = T('a13b', '矫顽力');
  loopFill.setAttribute('d', pts.filter((p) => p[0] >= sw1).map((p, i) => (i ? 'L' : 'M') + p[1].toFixed(1) + ' ' + p[2].toFixed(1)).join('') + 'Z');
  const tFill = T('a12', '叫') - 0.25, tFillEnd = T('a13') + 0.15;
  let lastD = '';
  F((t) => {
    const h = H(t), m = M(t), x = PX(h), y = PY(m);
    chart.setAttribute('opacity', (clamp((t - tCh) / 0.5) * clamp((tS5 + 0.4 - t) / 0.4)).toFixed(3));
    dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1));
    gH.setAttribute('x1', x.toFixed(1)); gH.setAttribute('y1', y.toFixed(1)); gH.setAttribute('x2', x.toFixed(1)); gH.setAttribute('y2', Y0);
    gV.setAttribute('x1', x.toFixed(1)); gV.setAttribute('y1', y.toFixed(1)); gV.setAttribute('x2', X0); gV.setAttribute('y2', y.toFixed(1));
    let d = '';
    for (const p of pts) { if (p[0] > t) break; d += (d ? 'L' : 'M') + p[1].toFixed(1) + ' ' + p[2].toFixed(1); }
    if (t >= sw0 && t < sw3) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    if (d !== lastD) { loop.setAttribute('d', d); lastD = d; }
    const a1 = clamp((t - (tr1 - 0.5)) / 0.4), a2 = clamp((t - (tr1 - 0.2)) / 0.35), a3 = clamp((t - tCo) / 0.35);
const run = clamp((t - tCoW + 0.1) / 1.0), xr = X0 + (PX(-Hc) - X0) * run * run * (3 - 2 * run);
    thrRun.setAttribute('d', `M${xr.toFixed(1)} ${Y0} l34 -24 l0 13 L${X0} ${Y0 - 11} L${X0} ${Y0 + 11} L${(xr + 34).toFixed(1)} ${Y0 + 11} l0 13 Z`);
    thrRun.setAttribute('opacity', (clamp((run - 0.3) / 0.1)).toFixed(3));
    thrBand.setAttribute('x', xr.toFixed(1)); thrBand.setAttribute('width', (X0 - xr).toFixed(1));
    loopFill.setAttribute('fill-opacity', (0.28 * clamp((t - tFill) / 0.4) * clamp((tFillEnd - t) / 0.4)).toFixed(3));
    thrLine.setAttribute('opacity', a1.toFixed(3)); thrSeg.setAttribute('opacity', a2.toFixed(3));
    thrHalf.setAttribute('opacity', a3.toFixed(3)); thrLead.setAttribute('opacity', a3.toFixed(3));
  });
  P.glossText(root, { term: '磁滞回线', x: 1500, y: 590, html: '把磁场来回扫一遍，<br>磁性画出的闭合曲线', t0: T('a12', '叫') - 0.25, t1: tS5 });
  P.glossText(root, { term: '矫顽力', x: 925, y: 520, html: '翻转磁化<br>所需的反向磁场', t0: tCo, t1: tS5 });

  // ── 磁头：线圈电流（沿绕组移动的强调色小发光块）与缝隙里的磁场（3 支强调色小箭头）──
  // gap：缝隙处三支箭头的尺寸与位置（磁头局部坐标）；线圈发光块的大小与第 02 章同一比例
  const rigHead = (hd, gap) => {
    const RC = 0.1235, XC = cm(1.325), Y0 = cm(-0.44), PITCH = cm(0.148), TURNS = 7;
    const glowMat = W3.mat.glow(HI, 1.5);
    const blocks = [];
    for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) blocks.push({ m: W3.mesh(w, new THREE.SphereGeometry(cm(0.095), 16, 12), glowMat, { parent: hd.group, cast: false, receive: false }), sx, k });
    const gapMat = W3.mat.plastic(C.accent, { rough: 0.42, clearcoat: 0.4 });
    gapMat.transparent = true;
    const gaps = gap.ys.map((y) => P.arrow(w, { parent: hd.group, len: gap.len, r: gap.r, mat: gapMat, pos: [0, y, gap.z] }));
    return {
      gaps, gapMat,
      // cur(t)：电流方向（−1 / 0 / +1）；phi(t)：电流相位（圈，−X 磁场时递减）；on：磁头是否在画面上
      drive(t, cur, phi, on) {
        const c = on ? cur(t) : 0, ph = phi(t) * 1.5;
        for (const B of blocks) {
          let u = ((B.sx < 0 ? ph : -ph) / TURNS + B.k / 3 + (B.sx < 0 ? 0 : 0.17)) % 1;
          if (u < 0) u += 1;
          const a = u * TURNS * Math.PI * 2, e = Math.pow(Math.sin(Math.PI * u), 0.6);
          B.m.position.set(B.sx * XC + RC * Math.cos(a), Y0 + PITCH * TURNS * u, RC * Math.sin(a));
          B.m.visible = c !== 0 && e > 0.03;
          B.m.scale.setScalar(Math.max(0.01, e));
        }
      },
    };
  };

  // ── a14–a15：矫顽力的取舍。左边杂散磁场的小箭头被挡住；右边磁头要给出更强的磁场才写得进去 ──
  const tStray = T('a14', '旁边') - 0.6, tStrayEnd = T('a20') - 0.3;   // 箭头飞到材料边上被挡住就停在那里；和「矫顽力」注解一起留到镜头离开这一站
  for (let i = 0; i < 5; i++) {
    const g = P.arrow(w, { len: 0.36, r: 0.03, color: C.ink });
    const m = g.children[0].material; m.transparent = true;
    const x0 = -4.3 + 0.2 * (i % 2), y0 = 2.2 + 0.22 * (i % 3), z = -0.8 + 0.4 * i, x1 = -2.62, y1 = 1.2, t0 = tStray + i * 0.22;
    g.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    F((t) => {
      const k = (t - t0) / 1.0;
      g.visible = k >= 0 && t < tStrayEnd + 0.3;
      if (!g.visible) return;
      const e = 1 - Math.pow(1 - clamp(k / 0.75), 3);
      g.position.set(lerp(x0, x1, e), lerp(y0, y1, e), z);
      m.opacity = clamp(k / 0.2) * clamp((tStrayEnd + 0.3 - t) / 0.3);
    });
  }
  W3.label(w, { at: [-3.6, 2.0, 0], dx: 10, dy: -150, align: 'c', html: '杂散磁场', t0: tStray, t1: tStrayEnd });
  const px5 = (cellX(5) + cellX(6)) / 2, pz5 = (cellZ(1) + cellZ(2)) / 2;        // 这一小片材料的中心
  const tArrive = tS5 + 1.6;
  const gCo = P.gloss(w, { term: '矫顽力', at: [-1.2, TOP, -1.25], dx: -330, dy: -200, align: 'l', html: '让磁化方向翻过来所需的反向磁场', t0: tArrive, t1: T('a20') - 0.3 });
  lead({ at: [-1.2, TOP, -1.25], to: gCo, dx: 150, dy: 56, t0: tArrive, t1: T('a20') - 0.3 });
  const hd5 = W3.props.head(w, { kind: 'write' });
  hd5.group.scale.setScalar(2);
  const HY5 = TOP + 0.1 + cm(1.6) * 2, tH5 = T('a15') + 0.25, tF5 = T('a15', '磁场') - 0.2, tLift = T('a20', '定下来') - 0.5;
  hd5.group.position.set(px5, HY5 + 3.2, pz5);
  P.key(hd5.group.position, 'y', [[tH5, HY5, 0.7, 'out'], [tLift, HY5 + 3.4, 0.9, 'io']]);
  W3.vis(hd5.group, tH5, tLift + 0.95);
  const rig5 = rigHead(hd5, { len: cm(0.8), r: cm(0.042), ys: [-1.5, -1.3, -1.1].map(cm), z: cm(0.47) });
  rig5.gaps.forEach((g) => { g.rotation.y = Math.PI; });
  F((t) => {
    rig5.drive(t, (tt) => (tt >= tF5 && tt < tLift ? -1 : 0), (tt) => -(tt - tF5), t < tLift + 0.95);
    const a = clamp((t - tF5) / 0.3) * clamp((tLift + 0.3 - t) / 0.3);
    for (const g of rig5.gaps) g.visible = a > 0.002;
    rig5.gapMat.opacity = a;
  });
  P.lit(hd5.parts.core, [[tF5, tLift + 0.3]], { k: 0.55 });        // 要更强的磁场：磁芯亮起来
  W3.label(w, { at: hd5.group, dx: 330, dy: -40, align: 'l', html: '<b>磁头</b><small>示意 · 写入端</small>', t0: tH5 + 0.45, t1: tLift + 0.2 });

  // ── 「这一位」：先落在被定下方向的那一小片材料上，再落到走带机构的带子上 ──
  const bit = P.bit(w, { size: 0.8, pos: [px5, TOP + 3.0, pz5] });
  bit.arrow.rotation.y = Math.PI;                                                // 与这一小片的方向一致（−X）
  const tBit = T('a20', '定下来') + 0.15, tFly = T('a24') + 0.1, tLand = tFly + 2.3;
  const BX = 15.6, BY = 0.94, BZ = 1.35;                                         // 走带机构上带子的顶面（写磁头旁）
  P.key(bit.group.position, 'y', [[tBit, TOP, 0.55, 'back'], [tFly, 2.4, 1.15, 'out'], [tFly + 1.15, BY, 1.15, 'io']]);
  P.key(bit.group.position, 'x', [[tFly, BX, 2.3, 'io']]);
  P.key(bit.group.position, 'z', [[tFly, BZ, 2.3, 'io']]);
  for (const ax of ['x', 'y', 'z']) P.key(bit.group.scale, ax, [[tFly, 0.375, 2.3, 'io']]);
  W3.vis(bit.group, tBit, s.end + 1);
  P.pulse(w, [px5, TOP, pz5], tBit + 0.5, { r0: 0.5, r1: 1.5, d: 0.8, lift: 0.03 });
  P.pulse(w, [BX, BY, BZ], tLand, { r0: 0.1, r1: 0.7, d: 0.6, lift: 0.02 });
  const lBit = W3.label(w, { at: W3.anchor(bit.group, [0, 1.0, 0]), dx: 0, dy: -56, align: 'c', cls: 'bitlab', html: '这一位', t0: tBit + 0.1, t1: tLand + 2.6 });   // 钉在这一位的顶上：跟着它落下、飞走、缩小，不压在方块上
  F((t) => { lBit.dy = -56 - 54 * io(clamp((t - tFly) / 1.6)); });           // 飞向带子时再抬高一点：落到带子上以后不压住后面的磁头机件

  // ── 1951 年的磁带机：走带机构（示意）与一张主机照片（UNIVAC 120，见 research/MATERIALS.md 第 7 项；只作形制示意）──
  const NICK = '#c6c2b8';                                                   // 带子：镀镍的磷青铜（FACTS b3）。走带机构上的与平躺的那条同色
  const tr = W3.props.transport(w, { tape: NICK });
  tr.group.scale.setScalar(1.5); tr.group.position.set(16, 0, 0);
  const tRun0 = tLand + 0.2, tRun1 = Tend('b2') + 0.3;
  W3.spin(tr.parts.reelL, 'y', tRun0, tRun1, 0.22 * (tRun1 - tRun0));
  W3.spin(tr.parts.reelR, 'y', tRun0, tRun1, 0.22 * (tRun1 - tRun0));
  const ph = P.photo(w, { file: 'univac-120-computer-ridai.jpg', w: 3.0, pos: [8.6, 1.21, -1.0], rot: [-0.1, 0.28, 0], t0: T('b1', '磁带') - 0.1, t1: Tend('b2') + 1.0 });   // 说到 1951 年的磁带机才立起来；只在走带机构这一站出现（否则会从磁滞回线一站的右缘露出半张）
  W3.pop(ph, T('b1', '磁带') - 0.1, { from: 0.8, d: 0.4 });
  P.lit(tr.parts.plate, [[T('b2') + 0.25, T('b2', '第一台') - 0.1]], { k: 0.2, color: '#ffb27a' });   // 「那台机器」：底板亮起来
  P.credit(w, ph, { cap: 'UNIVAC 120 主机<br>形制示意，非 UNIVAC I', dx: 0, dy: 228, t0: T('b1', '磁带') + 0.1, t1: Tend('b2') + 0.2 });
  P.num(root, { x: 120, y: 150, value: '1951', unit: '年', note: '磁带第一次记录计算机数据 · 维基百科', t0: T('b1') + 0.05, t1: Tend('b2') + 0.2 });
  W3.label(w, { at: [16, 1.3, -1.2], dx: 60, dy: -150, align: 'c', html: '<b>UNISERVO 磁带机</b><small>走带机构为示意模型</small>', t0: T('b2') + 0.15, t1: Tend('b2') + 0.2 });

  // ── 带子：镀镍的磷青铜，平躺，沿 X 从左向右走；带面 8 条轨道（6 数据 / 1 校验 / 1 计时）──
  const SC = 32, SL = 20, SWd = 1.6, ST = 0.03;                                // 带子中心 x、长、宽、厚（x 22…42）
  const tTrk = T('b4') + 0.2, tD = T('b4', '6') - 0.1, tP = T('b4', '校验') - 0.1, tC = T('b4', '计时') - 0.1;
  const drawTape = (c, W, H, a, hd, hp, ht, q = 0) => {           // q：0 时三组轨道深浅拉开（正在讲轨道），1 时压回浅色（后面要在带面上看箭头）
    const r = seeded(77);
    c.fillStyle = NICK; c.fillRect(0, 0, W, H);                    // 每次重画先铺底色：画布只取决于这一帧，与重画历史无关
    for (let i = 0; i < 90; i++) {
      const y = r() * H, x = r() * W, l = 40 + r() * 160;
      c.fillStyle = 'rgba(27,29,33,' + (0.02 + r() * 0.035) + ')';
      c.fillRect(x, y, l, 1);
      if (x + l > W) c.fillRect(x - W, y, l, 1);
    }
    if (a > 0) {
      const lh = H / 8;
      c.fillStyle = 'rgba(194,65,12,' + (0.3 - 0.14 * q) * a * hd + ')'; c.fillRect(0, 0, W, lh * 6);
      c.fillStyle = 'rgba(27,29,33,' + (0.5 - 0.3 * q) * a * hp + ')'; c.fillRect(0, lh * 6, W, lh);
      c.fillStyle = 'rgba(27,29,33,' + (0.75 - 0.55 * q) * a * ht + ')'; c.fillRect(0, lh * 7, W, lh);
      c.strokeStyle = 'rgba(27,29,33,' + 0.5 * a + ')'; c.lineWidth = 2;
      for (let k = 1; k < 8; k++) { c.beginPath(); c.moveTo(0, k * lh); c.lineTo(W, k * lh); c.stroke(); }
    }
  };
  const strip = P.strip(w, { len: SL, width: SWd, thick: ST, color: NICK, period: 4, pos: [SC, ST / 2, 0], draw: (c, W, H) => drawTape(c, W, H, 0, 0, 0, 0) });
  W3.vis(strip, Tend('b2') + 0.05);                                          // 镜头移到带子这一站时才出现（否则带子的一头会从走带机构一站的右缘露出一点）
  const tex = strip.userData.tex, cv = tex.image, ctx = cv.getContext('2d');
  let lastKey = '';
  F((t) => {
    const a = clamp((t - tTrk) / 0.6), hd = clamp((t - tD) / 0.4), hp = clamp((t - tP) / 0.4), ht = clamp((t - tC) / 0.4), q = clamp((t - Tend('b4') - 1.2) / 0.6);
    const key = q.toFixed(3) + '|' + a.toFixed(3) + '|' + hd.toFixed(3) + '|' + hp.toFixed(3) + '|' + ht.toFixed(3);
    if (key === lastKey) return;
    lastKey = key;
    drawTape(ctx, cv.width, cv.height, a, hd, hp, ht, q); tex.needsUpdate = true;
  });
  // b3：带宽、带长、带材
  const dimMat = W3.mat.plastic(C.ink, { rough: 0.5 });
  const wbr = W3.group(w); wbr.position.set(42.16, ST + 0.012, 0);
  W3.mesh(w, new THREE.BoxGeometry(0.03, 0.02, SWd), dimMat, { parent: wbr, cast: false });
  for (const z of [-SWd / 2, SWd / 2]) W3.mesh(w, new THREE.BoxGeometry(0.2, 0.02, 0.03), dimMat, { parent: wbr, pos: [0, 0, z], cast: false });
  const tWd = T('b3', '半') - 0.1, tLn = T('b3', '1200') - 0.1, tMt = T('b3', '镀镍') - 0.2, tB4 = T('b4') - 0.15;
  fadeVis(wbr, dimMat, [[tWd, tB4]], 0.3);
  P.num(root, { x: 1190, y: 372, value: '1/2', unit: '英寸', note: '带宽 · 维基百科 UNISERVO I', cls: 'sm', t0: tWd, t1: tB4 });
  const lbr = W3.group(w); lbr.position.set(38.6, ST + 0.012, SWd / 2 + 0.22);
  const lenMat = W3.mat.plastic(C.ink, { rough: 0.5 });
  W3.mesh(w, new THREE.BoxGeometry(4.6, 0.02, 0.03), lenMat, { parent: lbr, cast: false });
  W3.mesh(w, new THREE.ConeGeometry(0.07, 0.2, 12), lenMat, { parent: lbr, pos: [2.4, 0, 0], rot: [0, 0, -Math.PI / 2], cast: false });
  W3.mesh(w, new THREE.ConeGeometry(0.07, 0.2, 12), lenMat, { parent: lbr, pos: [-2.4, 0, 0], rot: [0, 0, Math.PI / 2], cast: false });
  fadeVis(lbr, lenMat, [[tLn, Tend('b4') + 1.5]], 0.3);
  P.num(root, { x: 630, y: 770, value: '1200', unit: '英尺', note: '带长 · 维基百科 UNISERVO I', cls: 'sm', t0: tLn, t1: Tend('b4') + 1.5 });
  const lMt = W3.label(w, { at: [38.0, ST, -0.4], dx: -60, dy: -190, align: 'c', html: '<b>镀镍的磷青铜</b>', t0: tMt, t1: Tend('b4') + 1.5 });
  lead({ at: [38.0, ST, -0.4], to: lMt, t0: tMt, t1: Tend('b4') + 1.5 });
  // b4：8 条轨道
  const lz = (k) => -SWd / 2 + 0.1 + 0.2 * k;                                   // 第 k 条轨道（0 在远侧）的中心
  // 三组轨道的标签挂在带子右缘外面，引线从各自那一组轨道里引出来；「8 条轨道」说的是整条带面，标签放到带子上方
  const lane = (k0, k1, html, dy, t0) => {
    const at = [41.88, ST, (lz(k0) + lz(k1)) / 2];
    const L = W3.label(w, { at, dx: 104, dy, align: 'l', html, t0, t1: Tend('b4') + 1.5 });
    lead({ at, to: L, dx: -12, t0, t1: Tend('b4') + 1.5 });
  };
  const t8L = T('b4', '8') - 0.1, l8 = W3.label(w, { at: [40.9, ST, 0], dx: 0, dy: -248, align: 'c', html: '<b>8 条</b>轨道', t0: t8L, t1: Tend('b4') + 1.5 });
  lead({ at: [40.9, ST, 0], to: l8, t0: t8L, t1: Tend('b4') + 1.5 });
  lane(0, 5, '<b>6 条</b>数据', -30, tD);
  lane(6, 6, '<b>1 条</b>校验', -14, tP);
  lane(7, 7, '<b>1 条</b>计时', 22, tC);

  // ── 写一个 1（磁头特写站）：带子从左向右走，箭头在缝隙下方按电流方向翻转 ──
  const XG = 29, HS = 3.52, HY = ST + 0.30 + cm(1.6) * HS;                        // 缝隙中心 x；磁头放大倍数（第 02 章的比例 × 带宽 1.6）；磁头中心高度
  const hd8 = W3.props.head(w, { kind: 'write' });
  hd8.group.scale.setScalar(HS); hd8.group.position.set(XG, HY, 0);
  const t8 = Tend('b4') + 1.2;                                                  // 带子开始走
  const tOn = T('b7', '通电') - 0.1, r1 = T('b9', '反向'), tB10 = T('b10');
  const TAU = (tB10 + 0.4 - r1) / 2, r2 = r1 + TAU, r3 = r1 + 2 * TAU;          // 三次反向：b9 的「反向」、b9 的「翻转了」、b10 的「每翻转一次」；每过 TAU 有一支箭头到缝隙正下方
  const DA = 0.992, V = DA / TAU, NA = 31, WRAP = DA * NA, DW = 0.7;            // 箭头间距；带速；DW：反向那一刻，缝隙下的那一格已经到缝 0.7 秒
  const cur = (t) => (t < tOn ? 0 : t < r1 ? 1 : t < r2 ? -1 : t < r3 ? 1 : -1);  // 电流方向：+1 时缝隙磁场朝 +X
  const a0 = r1 - DW;                                                           // 0 号箭头到缝隙正下方的时刻
  F((t) => { tex.offset.x = t < t8 ? 0 : (((-(t - t8) * V) / 4) % 1 + 1) % 1; });
  const tapeMat = W3.mat.plastic(C.accent, { rough: 0.42, clearcoat: 0.4 });
  tapeMat.transparent = true;
  const tapeArrows = [];
  for (let i = 0; i < NA; i++) {
    const g = P.arrow(w, { len: 0.64, r: 0.035, mat: tapeMat });
    g.rotation.y = Math.PI;                                                     // 还没写到：−X
    let prev = Math.PI;
    const ks = [];
    for (let m = 0; m < 8; m++) {
      const p = a0 + (m * NA - i) * TAU;                                        // 这一支到缝隙正下方的时刻
      if (p < t8 || p > s.end + 1) continue;
      const ev = [];                                                            // 到缝时按当时的电流方向磁化；随后落在缝隙下的那一次反向把它翻过来
      if (cur(p + 1e-3) !== 0) ev.push([p, cur(p + 1e-3) > 0 ? 0 : Math.PI]);
      for (const q of [r1, r2, r3]) if (q > p && q < p + TAU) ev.push([q, cur(q + 1e-3) > 0 ? 0 : Math.PI]);
      for (const [te, d] of ev) if (d !== prev) { ks.push([te, d, 0.3, 'back']); prev = d; }
    }
    P.key(g.rotation, 'y', ks);
    tapeArrows.push(g);
  }
  const tAr = t8 + 0.7;
  F((t) => {
    const a = clamp((t - tAr) / 0.4);
    for (let i = 0; i < NA; i++) {
      const g = tapeArrows[i];
      g.visible = a > 0.002;
      g.position.set(XG + ((((i * DA + V * (t - a0) + 12.82) % WRAP) + WRAP) % WRAP) - 12.82, ST + 0.095, 0);
    }
    tapeMat.opacity = a;
  });
  // 翻转点：缝隙处一圈扩散的环，加一道跟着那一格走的亮框；b10 起每个翻转点下面标一个 1
  P.pulse(w, [XG, ST, 0], tOn, { r0: 0.2, r1: 0.9, d: 0.6, lift: 0.02 });
  const markGeo = W3.extrude(W3.outline.rrect(0.9, 1.3, 0.1, 4), 0.012, { holes: [W3.outline.rrect(0.78, 1.18, 0.06, 4)] });
  [[r1, tB10 + 0.1], [r2, tB10 + 0.3], [r3, r3 + 0.12]].forEach(([e, t1]) => {
    P.pulse(w, [XG, ST, 0], e, { r0: 0.2, r1: 0.9, d: 0.6, lift: 0.02 });
    const mm = W3.mat.glow(HI, 1.3); mm.transparent = true;
    const mk = W3.mesh(w, markGeo, mm, { pos: [XG, ST + 0.004, 0], rot: W3.flat.up, cast: false, receive: false });
    const at = (t) => [XG + V * (Math.max(0, t - e) + DW), ST, 0];            // 反向时那一格就在缝隙下；亮框从那一格起跟着带子走
    F((t) => { const a = clamp((t - e) / 0.25); mk.visible = a > 0.002; mk.position.x = at(t)[0]; mm.opacity = a; });
    const at1 = (t) => [XG + V * (Math.max(0, t - e) + DW), ST, 0.78];
    const L = W3.label(w, { at: at1, dx: 0, dy: 66, align: 'c', cls: 'bitlab', html: '1', t0: t1, t1: s.end + 1 });
    lead({ at: at1, to: L, t0: t1, t1: s.end + 1 });
  });
  const rig8 = rigHead(hd8, { len: 0.1273, r: 0.0057, ys: [-0.3005, -0.265, -0.2295], z: 0.08 });
  rig8.gaps.forEach((g) => { g.rotation.y = 0; P.key(g.rotation, 'y', [[r1, Math.PI, 0.3, 'back'], [r2, 0, 0.3, 'back'], [r3, Math.PI, 0.3, 'back']]); });
  const phi8 = (t) => (Math.min(t, r1) - tOn) - (Math.min(t, r2) - r1) + (Math.min(t, r3) - r2) - (Math.max(t, r3) - r3);
  F((t) => {
    rig8.drive(t, cur, phi8, true);
    const a = clamp((t - tOn) / 0.3);
    for (const g of rig8.gaps) g.visible = a > 0.002;
    rig8.gapMat.opacity = a;
  });
  W3.label(w, { at: [XG - 2.1, 2.6, 0], dx: -40, dy: 0, align: 'r', html: '<b>写磁头</b><small>示意</small>', t0: tAr, t1: s.end + 1 });
  const coilAt = [XG - cm(1.325) * HS, HY + 0.2, 0.4], tCoil = T('b7', '线圈') - 0.2, tCoilEnd = T('b9') - 0.2;
  const lCoil = W3.label(w, { at: coilAt, dx: -270, dy: 0, align: 'r', html: '线圈', t0: tCoil, t1: tCoilEnd });
  lead({ at: coilAt, to: lCoil, t0: tCoil, t1: tCoilEnd });
  const gapAt = [XG, 0.3, 0.4], tGap = T('b8', '缝隙') - 0.1, tGapEnd = T('b10') - 0.3;
  const lGap = W3.label(w, { at: gapAt, dx: 0, dy: 150, align: 'c', html: '缝隙处的磁场', t0: tGap, t1: tGapEnd });
  lead({ at: gapAt, to: lGap, t0: tGap, t1: tGapEnd });

  // ── 镜头：只在站与站之间移动 ──
  const CAM = {
    block: { pos: [0, 6.4, 8.6], look: [0, 0.75, 0.1] },
    atoms: { pos: [0.1, 4.9, 4.25], look: [0.1, 0.95, 0.65] },
    domains: { pos: [0, 8.4, 7.9], look: [0, 0.7, 0.3] },
    loop: { pos: [3.15, 8.6, 9.6], look: [3.15, 0.6, 0.1] },
    trade: { pos: [0.3, 5.8, 9.0], look: [0.3, 1.1, 0] },
    bit: { pos: [1.04, 4.85, 8.1], look: [1.04, 0.95, 0] },
    drive: { pos: [13.9, 6.6, 15.6], look: [13.9, 0.9, 0] },
    tape: { pos: [39.6, 5.6, 7.6], look: [39.6, 0.6, 0.25] },
    head: { pos: [30.2, 6.2, 10.4], look: [30.2, 0.9, 0] },
  };
  W3.cam(w, s.start, CAM.block, [
    [T('a1c') + 0.35, CAM.atoms, 1.9],
    [T('a5') - 0.15, CAM.domains, 1.7],
    [T('a11') - 0.45, CAM.loop, 1.6],
    [tS5, CAM.trade, 1.6],
    [T('a20') - 0.3, CAM.bit, 1.5],
    [T('a24') + 0.1, CAM.drive, 2.0],
    [Tend('b2') + 0.05, CAM.tape, 1.9],
    [t8, CAM.head, 1.5],
  ]);
  // 阴影跟着当前这一站走（只挪灯与阴影范围，光的方向不变）
  const tL7 = T('a24') + 1.1, tL8 = Tend('b2') + 1.0;
  F((t) => {
    const x = t < tL7 ? 0 : t < tL8 ? 15 : 33;
    w.key.position.set(x - 5, 9, 6); w.key.target.position.set(x, 0, 0);
    if (w.drop) { w.drop.position.set(x - 4, 10, -5); w.drop.target.position.set(x, 0, 0); w.drop.target.updateMatrixWorld(true); }
  });

  // ── 音效：只给有含义的关键动作 ──
  sfx('whoosh', T('a1', '贴着') - 0.1, { g: 0.7 });      // 磁铁扫过
  sfx('whoosh', T('a1c') + 0.35, { g: 0.5 });            // 推近
  sfx('chime', T('a3', '一片') - 0.1, { g: 0.8 });       // 磁畴
  sfx('tick', T('a5', '交界'), { g: 0.8 });              // 畴壁
  sfx('key', tBig, { g: 0.7 });                          // 大磁畴吞掉小磁畴
  sfx('chime', tRem, { g: 0.8 });                        // 剩磁
  sfx('whoosh', tRv0, { g: 0.6 });                       // 反向磁场扫过
  sfx('drive', sw0, { g: 0.5 });                         // 扫场
  sfx('chime', sw3, { g: 0.8 });                         // 回线闭合
  sfx('chime', tCo, { g: 0.8 });                         // 矫顽力
  sfx('error', T('a14', '杂散'), { g: 0.5 });            // 杂散磁场被挡住
  sfx('beep', tF5, { g: 0.7 });                          // 磁头通电
  sfx('chime', tBit + 0.5, { g: 0.8 });                  // 这一位落下
  sfx('pop', tLand, { g: 0.8 });                         // 落到带子上
  sfx('chime', T('b2') + 0.15, { g: 0.8 });              // UNISERVO 磁带机
  sfx('whoosh', Tend('b2') + 0.05, { g: 0.6 });          // 镜头移到带子
  sfx('drive', tTrk, { g: 0.5 });                        // 轨道
  sfx('whoosh', t8, { g: 0.6 });                         // 镜头移到磁头
  sfx('pop', tGap, { g: 0.8 });                          // 缝隙处的磁场
  sfx('blip', r1, { g: 0.8 });                           // 电流反向
  sfx('chime', tB10 + 0.1, { g: 0.8 });                  // 记下一个 1
  sfx('blip', r2, { g: 0.8 });
  sfx('blip', r3, { g: 0.8 });
});
