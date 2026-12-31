// 第 05 章「今天：磁还在哪里」：标本台上的一排实物（纸带、光盘、磁带盒、硬盘）随旁白被点名、挪近、比较，结尾把「这一位」交给光盘。
// 站：全景 → 硬盘近景 → 三件并排 → 磁带盒近景 → 服务器与个人电脑 → 个人电脑与手机平板 → 比较台 → 纸带与灯箱 → 光盘。
// 时刻一律由句号推出；随时间变化的量登记成 t 的纯函数（fromTo / P.key / P.vis / F），不用定时器。
scene('today', ({ root, s, c0 }) => {
  const w = W3.stage('today', root, { table: { kind: 'paper', center: '#f1eee6', radius: 32, grain: 2.4, size: 90 }, tableAt: [1.3, 0.5], shadowBox: 30, shadowSize: 8192 });
  const THREE = W3.THREE, C = W3.col, P = window.PARTS, INF = Infinity;

  // ── 小工具 ──
  const scale3 = (obj, keys) => { for (const ax of ['x', 'y', 'z']) P.key(obj.scale, ax, keys); };
  const popTo = (obj, k, t, o = {}) => { const f = k * (o.from != null ? o.from : 0.85); fromTo(obj.scale, t, { x: f, y: f, z: f }, { x: k, y: k, z: k, duration: o.d || 0.45, ease: 'back.out(1.8)', immediateRender: true }); };
  const fadeOut = (el, t, d = 0.25) => to(el, t, { autoAlpha: 0, duration: d, ease: 'power1.in' });
  const lead = (o, tOut) => { const L = W3.leader(w, o); fromTo(L.g, o.t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true }); fadeOut(L.g, tOut); return L; };
  const lab = (at, html, t0, t1, o = {}) => W3.label(w, { at, html, t0, t1, dx: o.dx || 0, dy: o.dy || 0, align: o.align || 'c', cls: o.cls });
  const bx = (wd, ht, dp, mat, pos, parent, r) => W3.mesh(w, W3.rbox(wd, ht, dp, r != null ? r : Math.min(wd, ht, dp) * 0.18, 2), mat, { parent, pos });
  const mkSSD = () => {                                                   // 2.5 英寸固态盘（示意）
    const g = W3.group(w);
    bx(2.1, 0.21, 3.0, W3.mat.plastic(C.shellDark, { rough: 0.45, clearcoat: 0.3 }), [0, 0.105, 0], g, 0.05);
    const tex = W3.tex.print([{ text: '固态盘', size: 116, weight: 800, font: 'Serif SC', color: C.ink, x: 80, y: 190 }, { text: '示意', size: 72, weight: 500, color: C.dim, x: 80, y: 330 }],
      { w: 512, h: 720, bg: C.print, draw: (c, W, H) => { c.fillStyle = C.accent; c.fillRect(0, 0, W, 44); } });
    W3.mesh(w, new THREE.PlaneGeometry(1.7, 2.4), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.9 }), { parent: g, pos: [0, 0.212, 0], rot: W3.flat.up, cast: false });
    return g;
  };
  const stamp = (cover) => {                                                  // 盖板标签上补印「示意」：道具自带的标签贴图没给 y，印字出不来
    const tex = W3.tex.print([{ text: '示意', size: 120, weight: 700, color: C.dim, align: 'center', y: 512 }], { w: 1024, h: 1024, bg: 'rgba(0,0,0,0)' });
    W3.mesh(w, new THREE.PlaneGeometry(1.0, 0.6), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.7, transparent: true, depthWrite: false }),
      { parent: cover, pos: [-0.68, 0.5385, 0], rot: [-Math.PI / 2, 0, 0], cast: false, receive: false });
  };

  // ── 镜头：九站，只在换站时移动 ──
  const CAM = {
    s1: { pos: [1.83, 26.997, 22.635], look: [1.83, 0.6, -4.7], fov: 30 },
    s2: { pos: [13.6, 8.42, 7.314], look: [13.6, 0.3, 0.5], fov: 30 },
    s3: { pos: [5.7, 19.281, 12.523], look: [5.7, 0.2, 0.6], fov: 30 },
    s4: { pos: [4.55, 6.941, 6.057], look: [4.55, 0.2, 0.4], fov: 30 },
    s5a: { pos: [-3.81, 14.837, 5.467], look: [-3.81, 0.8, -12.5], fov: 30 },
    s5b: { pos: [4.35, 10.774, -0.734], look: [4.35, 0.8, -13.5], fov: 30 },
    s6: { pos: [-6, 13.476, 22.806], look: [-6, 0.3, 11.75], fov: 30 },
    s7: { pos: [-9.5, 9.637, 6.375], look: [-9.5, 1.3, -1.4], fov: 30 },
    s7b: { pos: [-7.3, 6.888, 6.622], look: [-7.3, 0.2, 0.6], fov: 30 },
  };
  const t12 = Tend('g1b') + 1.25, t23 = Tend('g6') + 1.0, t34 = Tend('g6b') + 0.7, t45 = Tend('g9') + 1.05, t56 = Tend('g12b'), t67 = Tend('g12c') + 0.05, t78 = Tend('g11') + 1.1, t89 = Tend('g19') + 0.15;
  W3.cam(w, s.start, CAM.s1, [[t12, CAM.s2, 1.2], [t23, CAM.s3, 1.4], [t34, CAM.s4, 1.5], [t45, CAM.s5a, 1.9], [t56, CAM.s5b, 1.3], [t67, CAM.s6, 1.9], [t78, CAM.s7, 1.9], [t89, CAM.s7b, 1.25]]);
  // 某个机位下世界坐标 → 屏幕坐标（给标签与引线定位用）
  const proj = {};
  for (const k in CAM) {
    const c = CAM[k], cam = new THREE.PerspectiveCamera(c.fov, 16 / 9, 0.1, 500), v = new THREE.Vector3();
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.lookAt(c.look[0], c.look[1], c.look[2]); cam.updateMatrixWorld(true);
    proj[k] = (p) => { v.set(p[0], p[1], p[2]).project(cam); return [(v.x * 0.5 + 0.5) * 1920, (0.5 - v.y * 0.5) * 1080]; };
  }
  const off = (k, p, x, y) => { const a = proj[k](p); return { dx: Math.round(x - a[0]), dy: Math.round(y - a[1]) }; };
  const SX = -9.6, SZ = -14.45;                                            // 后排：服务器的中心与纵深

  // ══ 行内四件：纸带、光盘、磁带盒、硬盘（z = 0；1 单位 = 5 cm，行内实物放大 1.5 倍）══
  const tLift = T('g18', '举起来'), tCoat = Tend('g18') + 0.44, tEnd19 = Tend('g19');
  // 纸带：A / B / C 三段拼成一条，孔型与开场一致（开场结尾的孔都已打好）；举到灯箱前、覆上磁粉、最后滑出画面
  const tape = W3.group(w); tape.position.set(-9.0, 2.2, 0);
  const TL = 3.4, TW = 1.3, SL = TL / 3, TH = 0.03, tapeMat = W3.mat.paper('#d9c79b'), tapeC0 = tapeMat.color.clone();
  const mkSeg = (pat, cx) => {
    const g = W3.group(w, tape); g.position.x = cx;
    const holes = [];
    for (let c = 0; c < 4; c++) {
      const x = -0.42 + c * 0.28;
      holes.push(W3.outline.circle(0.038, 14).map(([px, py]) => [px + x, py]));
      [0.3, -0.3].forEach((y, r) => { if (pat[r][c]) holes.push(W3.outline.circle(0.075, 18).map(([px, py]) => [px + x, py + y])); });
    }
    W3.mesh(w, W3.extrude(W3.outline.rrect(SL, TW, 0, 1), TH, { holes }), tapeMat, { parent: g, rot: W3.flat.up });
    return g;
  };
  const segA = mkSeg([[1, 1, 1, 0], [1, 1, 1, 1]], -SL), segB = mkSeg([[1, 0, 0, 1], [0, 1, 1, 0]], 0), segC = mkSeg([[1, 0, 1, 1], [1, 1, 0, 1]], SL);
  const backing = W3.mesh(w, new THREE.PlaneGeometry(TL - 0.06, TW - 0.06), W3.mat.flat('#2c2925'), { parent: tape, pos: [0, 0.006, 0], rot: W3.flat.up, cast: false, receive: false });
  P.vis(backing, [[-INF, tLift + 0.5]]);                                    // 举起后藏起来：孔才透光
  const patches = [-SL / 2, SL / 2].map((x) => W3.mesh(w, W3.rbox(0.3, 0.008, TW + 0.03, 0.003, 1), W3.mat.glass('#f6ecc9', { opacity: 0.6 }), { parent: tape, pos: [x, TH + 0.006, 0], cast: false }));
  for (const sg of [segA, segB, segC, patches[0], patches[1]]) P.vis(sg, [[-INF, tCoat + 0.75]]);
  tape.scale.setScalar(1.5);
  P.key(tape.position, 'y', [[c0 - 0.1, 0, 0.3, 'io'], [c0 + 0.2, 0.22, 0.14, 'out'], [c0 + 0.34, 0, 0.16, 'io'], [tLift - 0.1, 1.3, 0.75, 'io']]);
  P.key(tape.position, 'z', [[tLift, -1.75, 0.9, 'io']]);
  P.key(tape.position, 'x', [[tEnd19 + 0.6, -17.5, 0.9, 'io']]);
  P.vis(tape, [[-INF, tEnd19 + 1.6]]);                                      // 滑出画面后藏起来：连影子也不留在画面角上
  P.key(tape.rotation, 'x', [[tLift, Math.PI / 2, 0.9, 'io']]);
  to(tapeMat.color, tLift + 0.2, { r: tapeC0.r * 0.5, g: tapeC0.g * 0.5, b: tapeC0.b * 0.5, duration: 0.7, ease: 'power1.inOut' });   // 逆光：纸面压暗，孔才亮
  const coatG = new THREE.BoxGeometry(TL, 0.012, TW); coatG.translate(TL / 2, 0, 0);
  const coat = W3.mesh(w, coatG, W3.mat.oxide(C.oxide), { parent: tape, pos: [-TL / 2, TH + 0.008, 0] });
  coat.scale.x = 0.001;
  P.vis(coat, [[tCoat, INF]]);
  P.key(coat.scale, 'x', [[tCoat, 1, 0.7, 'io']]);

  // 光盘：行里那张；g20 飞过去接住「这一位」，成为最后一帧停在台上的那张
  const disc = W3.props.disc(w, { kind: 'cd' }).group; disc.position.set(-2.0, 2.2, 0); disc.scale.setScalar(1.5);
  const tD0 = tEnd19 - 0.3, tRise = tEnd19 - 0.2, tPit = tEnd19 + 0.48;   // 交接整体提前：凹坑要在 g20 开口前完全成形（远程时间线 573.65）
  P.key(disc.position, 'y', [[c0 + 0.02, 0, 0.3, 'io'], [c0 + 0.32, 0.22, 0.14, 'out'], [c0 + 0.46, 0, 0.16, 'io'], [tD0, 1.0, 0.3, 'io'], [tD0 + 0.65, 0, 0.3, 'out']]);
  P.key(disc.position, 'x', [[tD0 + 0.15, -7.3, 0.55, 'io']]);
  P.key(disc.position, 'z', [[tD0 + 0.15, 0.3, 0.55, 'io']]);
  const lto = W3.props.lto(w, {}); lto.group.position.set(4.5, 0, 0); lto.group.scale.setScalar(1.5);
  W3.drop(lto.group, c0 + 0.14, { h: 2.2, d: 0.75 });
  const hdd = W3.props.hdd(w, { platters: 2, cover: true }); stamp(hdd.parts.cover); hdd.group.position.set(13.0, 0, 0); hdd.group.scale.setScalar(1.5);
  W3.drop(hdd.group, c0 + 0.26, { h: 2.2, d: 0.75 });
  sfx('thud', c0 + 0.45, { g: 0.7 });

  // ══ g1–g1b：全景 ══
  const tS1out = t12 - 0.1;
  const tIn = T('g1b') + 0.15;                                         // g1b 开头一句：服务器与个人电脑先后推上后排，早于它们被点名
  lab([-9.0, 0, 0.975], '<b>纸带</b>', c0 + 0.55, tS1out, { dy: 56 });
  lab([-2.0, 0, 1.8], '<b>光盘</b>', c0 + 0.67, tS1out, { dy: 50 });
  lab([4.5, 0, 1.5], '<b>磁带</b>', c0 + 0.79, tS1out, { dy: 56 });
  lab([13.0, 0, 1.53], '<b>硬盘</b>', c0 + 0.91, tS1out, { dy: 56 });
  const tMag1 = T('g1', '磁还');
  P.pulse(w, [4.5, 0.47, 0], tMag1, { r0: 1.2, r1: 2.5, d: 0.9, lift: 0.02 });
  P.pulse(w, [13.0, 0.8, 0], tMag1 + 0.15, { r0: 1.5, r1: 2.7, d: 0.9, lift: 0.02 });
  const tCold = T('g1b', '冷存') - 0.1, tSrv = T('g1b', '服务器') - 0.1, tPc1 = T('g1b', '个人电脑') - 0.4;
  const ov1 = overlay(root), by = 600;
  const br1 = path(ov1, 'M611 ' + (by + 14) + 'V' + by + 'H1780V' + (by + 14) + 'M735 ' + by + 'V' + (by + 14) + 'M1118 ' + by + 'V' + (by + 14) + 'M1614 ' + by + 'V' + (by + 14), 'ink', { arrow: false, w: 2.5 });
  draw(br1, tCold, 0.5); fadeOut(br1, tS1out);
  lab([4.5, 0, -1.5], '<b>冷存</b>', tCold + 0.1, tS1out, off('s1', [4.5, 0, -1.5], 1195, 548));
  sfx('pop', tCold);
  lab([SX, 0, -11.5], '<b>服务器</b>', tSrv, tS1out, { dy: 62 });
  lab([1.2, 0, -8.4], '<b>个人电脑</b>', tPc1, tS1out, { dy: 38 });      // 落在机箱影子的前沿之外
  P.pulse(w, [SX, 0.64, SZ], tSrv, { r0: 2.0, r1: 4.6, d: 0.9 });
  P.pulse(w, [1.2, 2.2, -11.9], tPc1, { r0: 1.6, r1: 3.2, d: 0.9 });

  // ══ g2–g6：44 TB 硬盘（近景）══
  const HX = [15.205, 0.4, 0], tS2out = t23 - 0.1;
  const tLas = T('g2', '激光') - 0.45, tM = T('g4', '量产'), tLasOff = tM - 0.75;
  const arm = hdd.parts.arm, cover = hdd.parts.cover;
  P.key(arm.rotation, 'y', [[T('g2') + 0.5, 0.3, 1.5, 'io'], [T('g2') + 2.2, -0.1, 1.4, 'io'], [T('g4') + 0.5, 0, 1.2, 'io']]);
  cover.position.set(-7, 0.3, 0);                                          // 盖板先停在画面左边外面：g4「量产」时合上，g6 再滑走露出盘片（右边有一列字，不从那边过）
  P.vis(cover, [[tM - 0.75, T('g6') + 0.75]]);
  P.key(cover.position, 'x', [[tM - 0.6, 0, 0.6, 'io'], [T('g6') - 0.15, -7, 0.65, 'io']]);
  P.key(cover.position, 'y', [[tM - 0.3, 0, 0.3, 'io'], [T('g6') - 0.15, 0.3, 0.4, 'io']]);
  // 激光加热写入：光斑跟着磁头走（示意，不标温度）
  const spot = W3.group(w, hdd.group), spotMat = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
  W3.mesh(w, new THREE.CylinderGeometry(0.09, 0.09, 0.006, 40), spotMat, { parent: spot, pos: [0, 0.004, 0], cast: false, receive: false });
  const lbeam = W3.beam(w, [-0.9, 2.2, -0.5], [0, 0.01, 0], { color: '#ffb347', r: 0.09, k: 1.2 });
  lbeam.material.transparent = true; spot.add(lbeam);
  F((t) => {
    const th = arm.rotation.y;
    spot.position.set(1.2 - 0.6 * Math.cos(th), 0.256, 0.6 * Math.sin(th));
    const a = t < tLas ? 0 : Math.min(1, (t - tLas) / 0.25) * (t > tLasOff ? Math.max(0, 1 - (t - tLasOff) / 0.3) : 1);
    spot.visible = a > 0.001; spotMat.opacity = 0.85 * a; lbeam.material.opacity = 0.8 * a;
  });
  const L1 = lab(HX, '<b>激光加热写入</b><small>示意</small>', tLas + 0.15, T('g4') + 1.4, { align: 'l', ...off('s2', HX, 1350, 470) });
  lead({ at: spot, to: L1, dx: -14, dy: 0, t0: tLas + 0.15, r: 4, w: 2.5 }, T('g4') + 1.4);
  sfx('beep', tLas);
  P.num(root, { x: 1350, y: 240, value: '44', unit: 'TB', note: '厂商公布', t0: T('g2') + 0.75, t1: T('g6') - 0.3 });
  lab(HX, '<b>2026 年 3 月</b>', T('g4') + 0.5, T('g6') - 0.3, { align: 'l', ...off('s2', HX, 1350, 580) });   // 排在「激光加热写入」下面：那一条要留到读得完
  lab(HX, '<b>开始量产</b><small>厂商公布</small>', T('g4', '宣布') - 0.4, T('g6') - 0.3, { align: 'l', ...off('s2', HX, 1350, 676) });
  sfx('chime', tM - 0.3);
  const tP1 = T('g6', '单碟') - 0.1, tP2 = T('g6', '整机') - 0.1;
  const ring1 = W3.mesh(w, W3.ring(1.44, 1.5, 96), W3.mat.flat(C.accent), { pos: [12.7, 0.395, 0], rot: W3.flat.up, cast: false, receive: false });
  P.vis(ring1, [[tP1, tS2out]]); W3.pop(ring1, tP1, { from: 1.15, d: 0.35 });
  P.pulse(w, [12.7, 0.4, 0], tP1, { r0: 0.4, r1: 1.6, d: 0.8 });
  const frame = W3.mesh(w, W3.extrude(W3.outline.rrect(4.72, 3.38, 0.14, 6), 0.02, { holes: [W3.outline.rrect(4.6, 3.26, 0.1, 6)] }), W3.mat.flat(C.accent), { pos: [13.0, 0.01, 0], rot: W3.flat.up, cast: false, receive: false });
  P.vis(frame, [[tP2, tS2out]]); W3.pop(frame, tP2, { from: 1.06, d: 0.35 });
  P.num(root, { x: 1350, y: 230, value: '10', unit: 'TB', note: '单碟 · 厂商路线图', t0: tP1, t1: tS2out });
  P.num(root, { x: 1350, y: 430, value: '100', unit: 'TB', note: '整机 · 厂商路线图', t0: tP2, t1: tS2out });
  lead({ at: [12.7, 0.4, 0], ...off('s2', [12.7, 0.4, 0], 1336, 278), t0: tP1, r: 4, w: 2.5 }, tS2out);
  lead({ at: [15.205, 0.4, 0.6], ...off('s2', [15.205, 0.4, 0.6], 1336, 478), t0: tP2, r: 4, w: 2.5 }, tS2out);

  // ══ g6b：冷数据（三件并排）══
  const tCd = T('g6b', '冷数据') - 0.1, tS3out = t34 - 0.1;
  const ov2 = overlay(root);
  const br2 = path(ov2, 'M100 322V306H1820V322M276 306V322M849 306V322M1620 306V322', 'ink', { arrow: false, w: 2.5 });
  draw(br2, tCd, 0.5); fadeOut(br2, tS3out);
  lab([5.7, 0, -1.5], '<b>冷数据</b>', tCd + 0.1, tS3out, off('s3', [5.7, 0, -1.5], 960, 254));
  sfx('pop', tCd);
  [['硬盘', [13.0, 0, 1.53], T('g6b', '硬盘'), [13.0, 0.8, 0], 1.8], ['光盘', [-2.0, 0, 1.8], T('g6b', '光盘'), [-2.0, 0.06, 0], 1.4], ['磁带', [4.5, 0, 1.5], T('g6b', '磁带'), [4.5, 0.47, 0], 1.2]]
    .forEach(([name, at, t, pc, r]) => { lab(at, '<b>' + name + '</b>', t - 0.1, tS3out, { dy: 58 }); P.pulse(w, pc, t - 0.1, { r0: r * 0.6, r1: r * 1.5, d: 0.8, lift: 0.02 }); });

  // ══ g7–g9：LTO-10 ══
  const tPh = T('g7') + 0.1, tPhOut = T('g8') - 0.1, tG9 = T('g9') - 0.15, tS4out = t45 - 0.1;
  const photo = P.photo(w, { file: 'ibm-ultrium-lto2-cartridge.jpg', w: 1.7, pos: [1.45, 0.022, -0.7], rot: W3.flat.up, t0: tPh, t1: tPhOut + 0.3 });
  W3.pop(photo, tPh, { from: 0.85, d: 0.4 });
  to(photo.scale, tPhOut, { x: 0.02, y: 0.02, z: 0.02, duration: 0.25, ease: 'power2.in' });
  P.credit(w, photo, { at: [1.45, 0, 0.33], dx: 0, dy: 44, align: 'c', cap: 'LTO 磁带盒<br>形制示意，照片为 LTO-2', t0: tPh + 0.35, t1: tPhOut });
  const RX = [6.03, 0.3, 0];
  lab(RX, '<b>LTO-10</b><small>2025 年</small>', T('g7') + 0.5, tG9, { align: 'l', ...off('s4', RX, 1370, 262) });
  P.num(root, { x: 1370, y: 335, value: '30', unit: 'TB', t0: T('g7', '30') - 0.1, t1: tG9 });
  P.text(root, { x: 1572, y: 368, html: '或', t0: T('g7', '30') + 0.3, t1: tG9 });
  P.num(root, { x: 1632, y: 335, value: '40', unit: 'TB', t0: T('g7', '40') - 0.1, t1: tG9 });
  lab(RX, '<b>不压缩</b>', T('g8') + 0.15, tG9, { align: 'l', ...off('s4', RX, 1370, 490) });
  P.num(root, { x: 1370, y: 560, value: '400', unit: 'MB/s', t0: T('g8', '400') - 0.15, t1: tG9 });
  sfx('beep', T('g8', '400') - 0.15);
  [['备份', [3.9, 0.45, -1.45], 700, T('g9', '备份')], ['归档', [4.5, 0.45, -1.45], 947, T('g9', '归档')], ['数据转移', [5.1, 0.45, -1.45], 1190, T('g9', '数据转移')]]
    .forEach(([tx, at, x, t]) => { const L = lab(at, '<b>' + tx + '</b>', t - 0.1, tS4out, off('s4', at, x, 150)); lead({ at, to: L, dx: 0, dy: 26, t0: t - 0.1, r: 4, w: 2.5 }, tS4out); });

  // ══ 后排：服务器、个人电脑（g1b 开头先后推上来；手机、平板到 g12c 才滑入）══
  const tS5out = t56 - 0.1;
  const srv = W3.group(w); srv.position.set(SX - 17, 0, SZ);   // 起点在画面左缘之外（连影子也不露边）
  P.key(srv.position, 'x', [[tIn, SX, 0.9, 'out']]);
  const srvMat = W3.mat.plastic(C.shellDark, { rough: 0.55 });
  bx(7.73, 0.12, 5.9, srvMat, [0, 0.06, 0], srv);
  bx(7.73, 0.5, 0.1, srvMat, [0, 0.37, 2.9], srv); bx(7.73, 0.5, 0.1, srvMat, [0, 0.37, -2.9], srv);
  bx(0.1, 0.5, 5.9, srvMat, [-3.815, 0.37, 0], srv); bx(0.1, 0.5, 5.9, srvMat, [3.815, 0.37, 0], srv);
  const drives = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
    const d = W3.props.hdd(w, { platters: 1 }).group;
    d.scale.setScalar(0.8); d.rotation.y = Math.PI / 2; d.position.set(-2.58 + c * 1.72, 0.12, 1.675 - r * 2.45);
    srv.add(d); drives.push(d);
  }
  const tDr = T('g12') + 1.6;
  drives.forEach((d, i) => { const p = d.position; P.pulse(w, [SX + p.x, 0.56, SZ + p.z], tDr + i * 0.13, { r0: 0.3, r1: 1.1, d: 0.6, lift: 0.01 }); });
  sfx('drive', tDr, { g: 0.7 });
  lab([SX, 0, -11.5], '<b>服务器</b><small>示意</small>', T('g12') + 1.5, tS5out, { dy: 83 });
  const tH = T('g12b', '硬盘') - 0.2;                                       // 个人电脑那块硬盘被点名时，服务器这边的「硬盘」先退场，屏上只留一个
  const dA = [SX - 0.86, 0.56, SZ + 1.675], Lh = lab(dA, '<b>硬盘</b>', T('g12', '硬盘') - 0.1, tH - 0.3, off('s5a', dA, 550, 276));
  lead({ at: dA, to: Lh, dx: 0, dy: 26, t0: T('g12', '硬盘') - 0.1, r: 4, w: 2.5 }, tH - 0.3);

  // 个人电脑：立式机箱，玻璃侧板朝镜头；机箱里一块硬盘（g12c 起固态盘进到主位，硬盘右移仍在机箱里）
  const pc = W3.group(w); pc.position.set(26.5, 0, -11.9);   // 起点在画面右缘之外
  P.key(pc.position, 'x', [[tIn + 0.7, 1.2, 0.9, 'out']]);
  const pcMat = W3.mat.plastic(C.shellLight, { rough: 0.6 }), pcbMat = W3.mat.plastic(C.pcb, { rough: 0.6 }), darkMat = W3.mat.plastic(C.shellDark, { rough: 0.5 });
  bx(4.2, 0.12, 2.0, pcMat, [0, 0.1, 0], pc, 0.03);
  bx(4.2, 0.1, 2.0, pcMat, [0, 4.35, 0], pc, 0.03);
  bx(4.2, 4.4, 0.08, pcMat, [0, 2.2, -0.96], pc, 0.03);
  bx(0.08, 4.4, 2.0, pcMat, [-2.06, 2.2, 0], pc, 0.03);
  bx(0.1, 4.4, 2.0, pcMat, [2.05, 2.2, 0], pc, 0.03);
  W3.mesh(w, new THREE.CylinderGeometry(0.11, 0.11, 0.03, 24), darkMat, { parent: pc, pos: [2.11, 3.7, 0.5], rot: [0, 0, Math.PI / 2] });
  for (const z of [0.1, -0.25]) W3.mesh(w, new THREE.BoxGeometry(0.03, 0.07, 0.22), darkMat, { parent: pc, pos: [2.11, 3.35, z] });
  W3.mesh(w, W3.rbox(4.0, 4.1, 0.04, 0.01, 1), W3.mat.glass(C.pc, { opacity: 0.25 }), { parent: pc, pos: [0, 2.2, 0.98], cast: false });
  bx(3.5, 2.7, 0.05, pcbMat, [0, 2.75, -0.88], pc, 0.01);
  W3.mesh(w, new THREE.CylinderGeometry(0.52, 0.52, 0.3, 40), darkMat, { parent: pc, pos: [-0.75, 2.3, -0.7], rot: [Math.PI / 2, 0, 0] });
  W3.mesh(w, new THREE.TorusGeometry(0.5, 0.05, 10, 40), W3.mat.metal(C.steel, { rough: 0.35 }), { parent: pc, pos: [-0.75, 2.3, -0.54] });
  for (const x of [0.35, 0.6]) bx(0.09, 1.2, 0.3, darkMat, [x, 2.3, -0.72], pc, 0.02);
  bx(3.7, 0.05, 1.5, darkMat, [0, 0.185, 0], pc, 0.01);
  const pcd = W3.props.hdd(w, { platters: 1 }).group; pcd.scale.setScalar(0.5); pcd.position.set(0.3, 0.21, 0); pc.add(pcd);
  const pcdA = W3.anchor(pcd, [0, 0.28, 0]);
  lab([1.2, 4.4, -11.9], '<b>个人电脑</b><small>示意</small>', T('g12') + 1.7, t67 - 0.1);
  const Lp = lab(pcdA, '<b>硬盘</b>', tH, t67 - 0.1, { dy: 185 });
  lead({ at: pcdA, to: Lp, dx: 0, dy: -26, t0: tH, r: 4, w: 2.5 }, t67 - 0.1);
  P.pulse(w, [0.3, 0.62, -11.9], tH, { r0: 0.3, r1: 0.95, d: 0.8, lift: 0.01 });

  // 手机、平板：g12c 从右侧滑入；闪存芯片从机身里弹出来
  const tDev = T('g12c') - 0.1;
  const mkDev = (wd, dp, x, z, k) => {
    const g = W3.group(w); g.position.set(x + 7, 0, z); g.scale.setScalar(k);
    bx(wd, 0.1, dp, W3.mat.plastic(C.shellDark, { rough: 0.4, clearcoat: 0.4 }), [0, 0.05, 0], g, 0.04);
    W3.mesh(w, new THREE.PlaneGeometry(wd - 0.16, dp - 0.2), W3.mat.plastic('#11161c', { rough: 0.12, clearcoat: 1, ccRough: 0.05 }), { parent: g, pos: [0, 0.101, 0], rot: W3.flat.up, cast: false });
    P.vis(g, [[tDev, INF]]); P.key(g.position, 'x', [[tDev, x, 0.9, 'out']]);
    return g;
  };
  mkDev(1.44, 3.0, 4.9, -12.7, 1.2); mkDev(3.4, 4.8, 8.2, -13.3, 1.0);
  lab([4.9, 0, -14.5], '<b>手机</b>', T('g12c') + 0.9, t67 - 0.1, { dy: -62 });
  lab([8.2, 0, -15.7], '<b>平板</b>', T('g12c') + 1.0, t67 - 0.1, { dx: 119, dy: -62 });
  const mkChip = (k, x, y, z, t) => {
    const g = W3.group(w); g.position.set(x, y, z); g.scale.setScalar(k);
    W3.mesh(w, W3.rbox(1.7, 0.24, 1.2, 0.04, 2), W3.mat.plastic(C.epoxy, { rough: 0.55 }), { parent: g, pos: [0, 0.14, 0] });
    for (let i = 0; i < 8; i++) for (const sg of [-1, 1]) {
      W3.mesh(w, new THREE.BoxGeometry(0.09, 0.05, 0.26), W3.mat.metal('#c9ccd2', { rough: 0.3 }), { parent: g, pos: [-0.63 + i * 0.18, 0.045, sg * 0.7] });
      W3.mesh(w, new THREE.BoxGeometry(0.09, 0.14, 0.05), W3.mat.metal('#c9ccd2', { rough: 0.3 }), { parent: g, pos: [-0.63 + i * 0.18, 0.11, sg * 0.6] });
    }
    W3.mesh(w, new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshPhysicalMaterial({ map: W3.tex.print([{ text: '示意', size: 150, weight: 700, color: '#8f9195', align: 'center', y: 345 }], { w: 512, h: 512, bg: C.epoxy }), roughness: 0.55 }), { parent: g, pos: [0, 0.262, 0], rot: W3.flat.up, cast: false });
    W3.vis(g, t); popTo(g, k, t, { from: 0.2, d: 0.45 });
    return g;
  };
  const tFl = T('g12c', '闪存') - 0.25, FL = [6.4, 1.5, -13.0];
  const chip1 = mkChip(0.6, 4.9, 0.7, -12.7, tFl), chip2 = mkChip(0.8, 8.2, 0.7, -13.3, tFl + 0.12);
  const Lf = lab(FL, '<b>闪存</b>', tFl + 0.1, t67 - 0.1, off('s5b', FL, 1300, 300));
  lead({ at: chip1, to: Lf, dx: -40, dy: 26, t0: tFl + 0.1, r: 4, w: 2.5 }, t67 - 0.1);
  lead({ at: chip2, to: Lf, dx: 40, dy: 26, t0: tFl + 0.22, r: 4, w: 2.5 }, t67 - 0.1);
  sfx('pop', tFl - 0.05);
  const tSd = T('g12c', '固态盘') - 0.85;                                     // 提前一点：换盘与标签在句末前能完整停住 2 秒以上
  P.key(pcd.position, 'x', [[tSd, 0.95, 0.6, 'io']]);                                // 右移后仍在机箱内壁（±2.0）以内
  const ssd = mkSSD(); ssd.scale.setScalar(0.4); ssd.position.set(-0.95, 0.21, 0); pc.add(ssd);
  W3.vis(ssd, tSd + 0.1); popTo(ssd, 0.4, tSd + 0.1, { from: 0.3, d: 0.45 });
  const ssdA = W3.anchor(ssd, [0, 0.28, 0]), Ls = lab(ssdA, '<b>固态盘</b>', tSd + 0.35, t67 - 0.1, { dy: 185 });
  lead({ at: ssdA, to: Ls, dx: 0, dy: -26, t0: tSd + 0.35, r: 4, w: 2.5 }, t67 - 0.1);

  // ══ g10–g11：比较台（g10 三件；g10b 起只比固态盘与磁带）══
  const CZ = 10.3, tC0 = T('g10') - 0.5, tB = T('g10b') - 0.15, tC = T('g10c') - 0.1, tBack = T('g11') + 1.1, tS6out = t78 - 0.1;
  const bSSD = mkSSD(), bHDDp = W3.props.hdd(w, { platters: 2, cover: true }), bHDD = bHDDp.group, bLTO = W3.props.lto(w, {}).group; stamp(bHDDp.parts.cover);
  bSSD.scale.setScalar(1.5); bSSD.position.set(-11.0, 0, CZ + 7.5);
  P.key(bSSD.position, 'z', [[tC0, CZ, 0.85, 'out'], [tS6out, CZ + 13, 0.5, 'io']]);   // 镜头离开比较台前先退场
  P.key(bSSD.position, 'x', [[tB + 0.15, -8.5, 0.7, 'io']]);
  bHDD.scale.setScalar(1.5); bHDD.position.set(-6.0, 0, CZ + 7.5);
  P.key(bHDD.position, 'z', [[tC0 + 0.12, CZ, 0.85, 'out'], [tB, CZ + 13, 0.7, 'io']]);
  bLTO.scale.setScalar(1.5); bLTO.position.set(-1.0, 0, CZ + 7.5);
  P.key(bLTO.position, 'z', [[tC0 + 0.24, CZ, 0.85, 'out']]);
  P.key(bLTO.position, 'x', [[tB + 0.15, -3.5, 0.7, 'io'], [tC, 6, 0.65, 'io'], [tBack + 0.5, 6, 0.01, 'none'], [tBack + 0.55, -3.5, 0.6, 'out'], [tS6out, 6, 0.5, 'io']]);
  P.vis(bSSD, [[tC0, INF]]); P.vis(bHDD, [[tC0, tB + 0.85]]); P.vis(bLTO, [[tC0, tC + 0.7], [tBack + 0.5, INF]]);
  const bSsdA = W3.anchor(bSSD, [-1.05, 0.07, 0]), ltoA = W3.anchor(bLTO, [1.02, 0.13, 0]);
  const tLb = T('g10') + 1.35;
  lab(bSsdA, '<b>固态盘</b>', tLb, tS6out, { dx: -36, align: 'r' });
  lab([-6.0, 0.8, CZ - 2.445], '<b>硬盘</b>', tLb + 0.15, tB, { dy: -48 });   // 两侧的缝放不下：改放在硬盘后沿上方
  const Lt = lab(ltoA, '<b>磁带</b>', tLb + 0.3, tC, { dx: 60, align: 'l' });
  F((t) => { Lt.dx = 60 + 100 * Math.min(1, Math.max(0, (t - tB - 0.15) / 0.7)); });   // 罩子落下前先让开：不贴着罩子和它的影子
  lab(ltoA, '<b>磁带</b>', tBack + 1.15, tS6out, { dx: 160, align: 'l' });
  // g10：三条赛道。固态盘的标记 0.6 秒到终点后往返；硬盘与磁带的标记同速慢行、到句末都没到终点（不排出两者的先后）
  const laneMat = W3.mat.paper('#ddd6c6'), inkMat = W3.mat.flat(C.ink), accMat = W3.mat.flat(C.accent);
  const lanes = W3.group(w), tRace = T('g10') + 1.5, tLaneOut = tB;
  for (const x of [-11.0, -6.0, -1.0]) {
    W3.mesh(w, new THREE.BoxGeometry(1.1, 0.012, 3.0), laneMat, { parent: lanes, pos: [x, 0.006, 13.8], cast: false, receive: false });
    W3.mesh(w, new THREE.BoxGeometry(1.1, 0.014, 0.03), inkMat, { parent: lanes, pos: [x, 0.008, 12.45], cast: false, receive: false });
    W3.mesh(w, new THREE.BoxGeometry(1.1, 0.014, 0.06), accMat, { parent: lanes, pos: [x, 0.008, 15.25], cast: false, receive: false });
  }
  P.vis(lanes, [[T('g10') + 0.6, tLaneOut + 0.45]]);
  for (const m of [laneMat, inkMat, accMat]) { W3.fade(m, T('g10') + 0.6, 1, { d: 0.4 }); to(m, tLaneOut, { opacity: 0, duration: 0.4 }); }
  const marks = [-11.0, -6.0, -1.0].map((x) => W3.mesh(w, W3.rbox(0.34, 0.22, 0.34, 0.05, 2), W3.mat.plastic(C.accent, { rough: 0.4, clearcoat: 0.5 }), { pos: [x, 0.12, 12.45] }));
  F((t) => {
    const d = t - tRace;
    marks.forEach((m, i) => {
      m.visible = d >= 0 && t < tLaneOut + 0.4;
      let k;
      if (i === 0) { const ph = (Math.max(0, d) / 0.6) % 2; k = ph < 1 ? ph : 2 - ph; } else k = Math.min(0.42, Math.max(0, d) * 0.13);
      m.position.z = 12.45 + k * 2.8;
      m.scale.setScalar(t > tLaneOut + 0.1 ? Math.max(0.001, (tLaneOut + 0.4 - t) / 0.3) : 1);
    });
  });
  sfx('riser', tRace, { g: 0.7 });
  // 长期封存：透明罩落在磁带上（g10c 掀起，g11 再落下）
  const glass = W3.mesh(w, W3.rbox(3.5, 1.75, 3.5, 0.06, 2), W3.mat.glass(C.pc, { opacity: 0.2 }), { pos: [-3.5, 3.6, CZ] });
  const tCase1 = T('g10b', '长期封存') + 0.5, tCase2 = T('g11', '放得久');
  P.key(glass.position, 'y', [[tCase1, 0.875, 0.5, 'out'], [tC, 5.5, 0.5, 'io'], [tCase2 - 0.25, 3.6, 0.01, 'none'], [tCase2, 0.875, 0.5, 'out'], [tS6out, 5.5, 0.35, 'io']]);
  P.vis(glass, [[tCase1 - 0.25, tC + 0.55], [tCase2 - 0.25, tS6out + 0.35]]);
  sfx('thud', tCase1 + 0.4, { g: 0.7 });
  // 每单位容量的价钱：天平（只定性，不标金额）。硬币落在固态盘一侧，横梁向固态盘倾斜
  const bal = W3.group(w); bal.position.set(-5.5, 0, 14.2); bal.scale.setScalar(0.45);   // 出现后只放大到 0.7：左盘不压到固态盘前的赛道，右盘给说明标签让出位置
  W3.mesh(w, W3.extrude([[-0.3, 0], [0.3, 0], [0, 1.02]], 0.36, { bevel: 0.02 }), W3.mat.plastic(C.shellDark, { rough: 0.5 }), { parent: bal, pos: [0, 0, -0.18] });
  const beamG = W3.group(w, bal); beamG.position.set(0, 1.06, 0);
  bx(4.8, 0.1, 0.16, W3.mat.metal(C.steel, { rough: 0.35 }), [0, 0, 0], beamG, 0.03);
  const mkPan = () => {
    const g = W3.group(w, bal);
    W3.mesh(w, new THREE.CylinderGeometry(0.55, 0.55, 0.05, 48), W3.mat.metal(C.steel, { rough: 0.4 }), { parent: g });
    W3.mesh(w, new THREE.CylinderGeometry(0.015, 0.015, 0.5, 8), W3.mat.metal(C.steelDark, { rough: 0.4 }), { parent: g, pos: [0, 0.27, 0] });
    return g;
  };
  const panL = mkPan(), panR = mkPan(), coinMat = W3.mat.gold();
  const mkCoin = (parent, i) => W3.mesh(w, new THREE.CylinderGeometry(0.2, 0.2, 0.06, 40), coinMat, { parent, pos: [0, 0.056 + i * 0.062, 0] });
  const coinR1 = mkCoin(panR, 0), coinA = mkCoin(panL, 0), coinB = mkCoin(panL, 1), coinC = mkCoin(panL, 2);   // g10b：磁带一侧一枚，固态盘一侧逐枚加码
  const coinL = [0, 1, 2].map((i) => mkCoin(panL, i)), coinR = mkCoin(panR, 0);                                  // g11：天平重新出现时用
  const tBal1 = T('g10b', '价钱') - 0.5, tBal2 = T('g11', '便宜') - 0.6, tCoin1 = T('g10b', '价钱') - 0.1, tCoin2 = T('g11', '便宜') - 0.1;
  const tCoinB = tCoin1 + 1.1, tCoinC = tCoin1 + 1.8, tTape1 = T('g10b', '磁带') - 0.1;   // 「固态盘还比不过磁带」：硬币一枚枚落向固态盘一侧，说到「磁带」时点一下磁带
  const BA = { a: 0 };
  P.key(BA, 'a', [[tCoin1 + 0.2, 0.12, 0.4, 'back'], [tCoinB + 0.2, 0.16, 0.35, 'back'], [tCoinC + 0.2, 0.2, 0.35, 'back'], [tC, 0, 0.3, 'io'], [tCoin2 + 0.4, 0.2, 0.5, 'back']]);   // 每枚硬币第一次碰到盘面时横梁再沉一点
  F(() => { const a = BA.a; beamG.rotation.z = a; panL.position.set(-2.3 * Math.cos(a), 0.56 - 2.3 * Math.sin(a), 0); panR.position.set(2.3 * Math.cos(a), 0.56 + 2.3 * Math.sin(a), 0); });
  scale3(bal, [[tBal1, 0.7, 0.4, 'back'], [tC, 0.02, 0.3, 'io'], [tBal2, 0.7, 0.4, 'back'], [tS6out, 0.02, 0.3, 'io']]);
  P.vis(bal, [[tBal1, tC + 0.35], [tBal2, tS6out + 0.3]]);
  W3.drop(coinR1, tCoin1 - 0.3, { h: 1.6, d: 0.5 }); P.vis(coinR1, [[tCoin1 - 0.3, tC + 0.35]]);
  W3.drop(coinA, tCoin1, { h: 1.6, d: 0.5 }); P.vis(coinA, [[tCoin1, tC + 0.35]]);
  W3.drop(coinB, tCoinB, { h: 1.6, d: 0.5 }); P.vis(coinB, [[tCoinB, tC + 0.35]]);
  W3.drop(coinC, tCoinC, { h: 1.6, d: 0.5 }); P.vis(coinC, [[tCoinC, tC + 0.35]]);
  P.pulse(w, [-3.5, 0.05, CZ], tTape1, { r0: 1.5, r1: 2.7, d: 0.8, lift: 0.02 });
  coinL.forEach((c, i) => { W3.drop(c, tCoin2 + i * 0.1, { h: 1.6, d: 0.5 }); P.vis(c, [[tCoin2 + i * 0.1, INF]]); });
  P.vis(coinR, [[tBal2, INF]]);
  const PX = [-6.0, 0, 12.6], PH = '<b>每单位容量的价钱</b><small style="display:inline;margin-left:14px">示意</small>';
  lab(PX, PH, tBal1 + 0.2, tC, { align: 'l', ...off('s6', PX, 1350, 778) });   // 放在天平右侧：与右盘右缘（约 1297）隔 50 多像素
  lab(PX, PH, tBal2 - 0.2, tS6out, { align: 'l', ...off('s6', PX, 1350, 778) });
  // g10c：两列都换成固态盘（三块并排）；g11：常用的数据流进固态盘，磁带回来
  const ssd2 = mkSSD(), ssd3 = mkSSD();
  [ssd2, ssd3].forEach((g, i) => {
    const t = T('g10c') + 0.5 + i * 0.12;
    g.scale.setScalar(1.5); g.position.set(-4.9 + i * 3.6, 0, CZ);
    P.vis(g, [[t, tBack + 0.75]]); popTo(g, 1.5, t, { from: 0.3, d: 0.45 });
    P.key(g.position, 'z', [[tBack, CZ + 13, 0.7, 'io']]);
  });
  sfx('whoosh', T('g10c') + 0.3, { g: 0.6 });
  const lane2Mat = W3.mat.paper('#ddd6c6'), lane2Acc = W3.mat.flat(C.accent);
  for (const m of [lane2Mat, lane2Acc]) m.transparent = true;
  const lane2 = W3.group(w); lane2.position.set(-8.5, 0, 0);
  W3.mesh(w, new THREE.BoxGeometry(1.1, 0.012, 3.0), lane2Mat, { parent: lane2, pos: [0, 0.006, 13.8], cast: false, receive: false });
  W3.mesh(w, new THREE.BoxGeometry(1.1, 0.014, 0.06), lane2Acc, { parent: lane2, pos: [0, 0.008, 15.25], cast: false, receive: false });
  const blocks = [0, 1, 2, 3].map(() => W3.mesh(w, W3.rbox(0.3, 0.2, 0.3, 0.05, 2), W3.mat.plastic(C.accent, { rough: 0.4, clearcoat: 0.5 }), { parent: lane2 }));
  const tL2 = T('g11') + 0.3;
  P.vis(lane2, [[tL2, tS6out + 0.35]]);
  F((t) => {
    const d = Math.max(0, t - tL2), o = Math.max(0, Math.min(1, (tS6out + 0.35 - t) / 0.3));   // 镜头离开前淡出
    for (const m of [lane2Mat, lane2Acc]) m.opacity = Math.min(1, d / 0.4) * o;
    blocks.forEach((b, i) => { const u = (d * 1.5 + i * 0.8) % 3.2; b.position.set(0, 0.11, 15.1 - u); b.scale.setScalar(Math.max(0.001, Math.min(1, u / 0.25, (3.2 - u) / 0.25) * o)); });
  });
  const tBig = T('g11', '量大');
  const lto2 = W3.props.lto(w, {}).group, lto3 = W3.props.lto(w, {}).group;
  [[lto2, 0.45, tBig - 0.25], [lto3, 0.9, tBig]].forEach(([g, y, t]) => { g.scale.setScalar(1.5); g.position.set(-3.5, y, CZ); W3.drop(g, t, { h: 1.6, d: 0.55 }); P.vis(g, [[t, INF]]); P.key(g.position, 'x', [[tS6out, 6, 0.5, 'io']]); });
  sfx('thud', tBig - 0.05, { g: 0.7 });

  // ══ g18–g20：纸带举到灯箱前 → 覆上磁粉、磁场一扫 → 交给光盘 ══
  const lb = W3.group(w); lb.position.set(-9.0, 0, -2.35);
  const lbBody = W3.mat.plastic(C.shellDark, { rough: 0.6 }), lbGlow = W3.mat.glow('#fff3d6', 1.25);
  W3.mesh(w, W3.rbox(6.6, 2.85, 0.45, 0.06, 2), lbBody, { parent: lb, pos: [0, 1.5, 0] });
  W3.mesh(w, new THREE.PlaneGeometry(6.08, 2.4), lbGlow, { parent: lb, pos: [0, 1.5, 0.228], cast: false, receive: false });
  P.vis(lb, [[t78, tEnd19 + 1.1]]);                                         // 镜头还在比较台时先点亮：灯箱进画前就已亮好，影子不会凭空冒出来
  W3.fade(lbBody, t78, 1, { d: 0.35 });
  W3.fade(lbGlow, t78, 0.35, { d: 0.35 });
  to(lbGlow, T('g18', '光') - 0.1, { opacity: 1, duration: 0.4, ease: 'power1.inOut' });
  to(lbBody, tEnd19 + 0.5, { opacity: 0, duration: 0.5, ease: 'power1.in' });
  to(lbGlow, tEnd19 + 0.5, { opacity: 0, duration: 0.5, ease: 'power1.in' });
  to(lb.scale, tEnd19 + 0.5, { x: 0.02, y: 0.02, z: 0.02, duration: 0.5, ease: 'power1.in' });   // 连影子一起收掉：不留一块突然消失的影子
  sfx('whoosh', tLift, { g: 0.6 });
  const tHole = T('g18', '孔') - 0.1, holeA = [-11.33, 1.75, -1.705];
  const Lhole = lab(holeA, '<b>孔</b>', tHole, T('g19') - 0.1, { align: 'r', ...off('s7', holeA, 429, 445) });
  lead({ at: holeA, to: Lhole, dx: 8, dy: 0, t0: tHole, r: 4, w: 2.5 }, T('g19') - 0.1);
  // 改不了：冲针压下去又弹起来，纸面没有变化（A 段上排第 4 列本来就没孔）
  const pin = W3.group(w, tape); pin.position.set(-0.713, 0.9, -0.3);
  W3.mesh(w, new THREE.CylinderGeometry(0.035, 0.035, 0.6, 20), W3.mat.metal(C.steel, { rough: 0.25 }), { parent: pin, cast: false });   // 悬在灯箱前：不投影，免得多出两道孤零零的影子
  W3.mesh(w, new THREE.SphereGeometry(0.1, 20, 14), W3.mat.plastic(C.accent, { rough: 0.4 }), { parent: pin, pos: [0, 0.3, 0], cast: false });
  const tPin = T('g18', '改不了') + 0.2;
  P.vis(pin, [[tPin - 0.3, tPin + 0.8]]);
  W3.pop(pin, tPin - 0.3, { from: 0.2, d: 0.3 });
  P.key(pin.position, 'y', [[tPin, 0.33, 0.2, 'io'], [tPin + 0.42, 0.9, 0.35, 'io']]);
  to(pin.scale, tPin + 0.55, { x: 0.02, y: 0.02, z: 0.02, duration: 0.25, ease: 'power2.in' });
  sfx('tick', tPin + 0.2);
  // 这一位：贴在磁带右段中点；磁场一扫，箭头翻转
  const bit = P.bit(w, { size: 0.6, pos: [-7.3, 1.3, -1.684], rot: [Math.PI / 2, 0, 0] });
  bit.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  bit.group.scale.setScalar(0.2);
  const tBit = T('g19', '这一位') - 0.1, tMagIn = T('g19', '磁场') - 0.1, tSweep = T('g19', '换了方向') - 0.55, bitA = [-7.3, 1.3, -1.35];
  const mag = W3.group(w, tape); mag.position.set(-0.6, 0.57, 0);
  W3.mesh(w, W3.rbox(0.34, 0.14, 0.2, 0.03, 2), W3.mat.plastic(C.accent, { rough: 0.4 }), { parent: mag, pos: [-0.17, 0, 0] });
  W3.mesh(w, W3.rbox(0.34, 0.14, 0.2, 0.03, 2), W3.mat.metal(C.steel, { rough: 0.4 }), { parent: mag, pos: [0.17, 0, 0] });
  for (const sg of [-1, 1]) for (const r of [0.36, 0.54]) {
    const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([Math.cos(a) * r, 0, sg * Math.sin(a) * r * 0.8]); }
    W3.mesh(w, W3.tube(pts, 0.011, { seg: 32, radial: 6 }), W3.mat.flat(C.dim), { parent: mag, cast: false, receive: false });
  }
  P.vis(mag, [[tMagIn, tSweep + 1.5]]);
  W3.pop(mag, tMagIn, { from: 0.2, d: 0.3 });
  P.key(mag.position, 'x', [[tSweep, 1.8, 1.1, 'none']]);
  to(mag.scale, tSweep + 1.15, { x: 0.02, y: 0.02, z: 0.02, duration: 0.25, ease: 'power2.in' });
  sfx('drive', tSweep, { g: 0.6 });
  const tBeam = T('g20', '光'), tBeamOff = Tend('g20') + 0.1;   // tRise / tPit 随光盘一起定在前面：凹坑在 g20 开口前落定，「让光去读」时才有光
  P.vis(bit.group, [[tBit, tPit + 0.25]]);
  P.key(bit.arrow.rotation, 'y', [[tSweep + 0.72, Math.PI, 0.5, 'back']]);
  P.key(bit.group.position, 'y', [[tRise, 1.7, 0.6, 'io'], [tPit, 0.04, 0.25, 'io']]);
  P.key(bit.group.position, 'z', [[tRise, 1.5, 0.6, 'io']]);
  P.key(bit.group.rotation, 'x', [[tRise, 0, 0.6, 'io']]);
  scale3(bit.group, [[tBit, 1, 0.4, 'back'], [tPit + 0.03, 0.3, 0.2, 'io']]);
  const Lbit = lab(bitA, '<b>这一位</b>', tBit + 0.2, t89, { align: 'l', ...off('s7', bitA, 1686, 505) });
  lead({ at: bitA, to: Lbit, dx: -8, dy: 0, t0: tBit + 0.2, r: 4, w: 2.5, color: C.accent }, t89);
  // 交接：这一位升起、转正；光盘落到台上同一位置；这一位落进轨道成凹坑；一束光读一下它
  const trkMat = new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const trk = W3.mesh(w, W3.ring(0.79, 0.81, 160), trkMat, { parent: disc, pos: [0, 0.035, 0], rot: W3.flat.up, cast: false, receive: false });
  trk.renderOrder = 2;
  fromTo(trkMat, tD0 + 0.65, { opacity: 0 }, { opacity: 0.6, duration: 0.4, ease: 'power1.out', immediateRender: true });
  // 凹坑画成两片贴在盘面上的薄片：一圈暗的口沿 + 偏向镜头一侧的坑底，远侧那条暗边读作「凹」；不高出轨道环
  const pitRimMat = new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const pitRim = W3.mesh(w, new THREE.CylinderGeometry(0.085, 0.085, 0.004, 32), pitRimMat, { parent: disc, pos: [0, 0.0342, 0.8], cast: false, receive: false });
  const pit = W3.mesh(w, new THREE.CylinderGeometry(0.066, 0.066, 0.004, 32), W3.mat.flat(C.accent), { parent: disc, pos: [0, 0.0352, 0.816], cast: false, receive: false });
  P.vis(pitRim, [[tPit + 0.12, INF]]); W3.pop(pitRim, tPit + 0.12, { from: 0.2, d: 0.25 });
  P.vis(pit, [[tPit + 0.12, INF]]); W3.pop(pit, tPit + 0.12, { from: 0.2, d: 0.25 });   // tPit + 0.37 完全成形
  fromTo(pitRimMat, tPit + 0.12, { opacity: 0 }, { opacity: 0.62, duration: 0.25, ease: 'power1.out', immediateRender: true });
  P.pulse(w, [-7.3, 0.05, 1.5], tPit + 0.27, { r0: 0.15, r1: 0.75, d: 0.7 });
  sfx('thud', tD0 + 0.95, { g: 0.7 });
  sfx('beep', tBeam, { g: 0.6 });
  const bIn = W3.beam(w, [-9.0, 2.3, 2.4], [-7.3, 0.06, 1.5], { color: '#ffb347', r: 0.16, k: 1.2 });
  const bOut = W3.beam(w, [-7.3, 0.06, 1.5], [-5.8, 1.7, 1.2], { color: '#ffb347', r: 0.16, k: 1.2 });
  for (const b of [bIn, bOut]) b.material.transparent = true;
  F((t) => {
    const a = t < tBeam ? 0 : t < tBeam + 0.15 ? (t - tBeam) / 0.15 : t < tBeamOff ? 1 : Math.max(0, 1 - (t - tBeamOff) / 0.35);
    for (const b of [bIn, bOut]) { b.visible = a > 0.001; b.material.opacity = 0.85 * a; }
  });
});
