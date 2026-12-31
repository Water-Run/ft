// 开场：历史线索（石头 → 纸 → 打孔卡片 → 纸带 → 磁带）→ 两个问题 → 容量对照 → 道理没变、系列主线与片名。
// 四站沿 x 轴一字排开（x = 0 / 15 / 31 / 45.6），镜头只在换站时移动；带子、「这一位」和两件实物跟着镜头带到下一站。
// 三维对象的属性用 W3 / P 的动作函数登记到时间线上；标签是 DOM，用 W3.label 钉在对象上。
scene('open', ({ root, s, c0 }) => {
  const w = W3.stage('open', root);
  const THREE = W3.THREE, C = W3.col, P = window.PARTS;

  // ── 镜头：四站沿 x 轴排开，只在换站时移动 ──
  const CAM = {
    s1: { pos: [0, 9.1, 9.1], look: [0, 0.5, 0], fov: 30 },
    s2: { pos: [15, 5.2, 7.05], look: [15, 0.4, 0.85], fov: 30 },
    s3: { pos: [31, 6.4, 11.2], look: [31, 0.7, 0], fov: 30 },
    s4: { pos: [45.6, 8.6, 12.4], look: [45.6, 1.25, -0.2], fov: 30 },
  };
  const t12 = Tend('o0l') + 0.08, t23 = T('o1') - 0.05, t34 = T('o5') + 0.25;                 // 换站：o4 的倍数牌留足时间后镜头才走，o5 说完前停稳
  W3.cam(w, s.start, CAM.s1, [[t12, CAM.s2, 1.3], [t23, CAM.s3, 1.1], [t34, CAM.s4, 1.2]]);

  // 灯光与台面亮区跟着镜头走（阴影贴图只盖住镜头周围 ±8 个单位）
  const key0 = w.key.position.clone(), drop0 = w.drop ? w.drop.position.clone() : null, table = w.scene.getObjectByName('台面');
  F((t) => {
    let x = w.cam.start.look[0];
    for (const k of w.cam.keys) {
      if (t < k.t) break;
      const u = Math.min(1, (t - k.t) / k.d), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      x = k.from.look[0] + (k.to.look[0] - k.from.look[0]) * e;
    }
    w.key.position.x = key0.x + x; w.key.target.position.x = x;
    if (w.drop) { w.drop.position.x = drop0.x + x; w.drop.target.position.x = x; w.drop.target.updateMatrixWorld(); }
    if (table) table.position.x = x;
  });

  // ── 关键时刻（都由句号推出）──
  const TZ = 0.85;                                                                                              // 带子落台后的前后位置（第二站镜头正对它）
  const tLift = T('o0h') + 0.1, tLand = T('o0j') + 0.6, tCoat = tLand + 0.95;                                   // 纸带举起 / 落回台面 / 覆上磁粉
  const tPin = T('o0i') + 0.25, tCut = T('o0i', '想改') + 0.05, tOpen = tCut + 0.25, tOut = tOpen + 0.1, tIn = tOut + 0.4, tClose = tIn + 0.45;   // 打孔、剪开、换一段、合拢
  const tA = T('o0l', '这一小段') + 0.05, tC = T('o0l', '那一小段'), tMag = T('o0l', '磁场') - 0.5;
  const tBit = t12 + 1.35, tCirc = tBit + 0.55, tShrink = T('o8b') + 0.2, tDrop = t23 + 1.2;
  const tChart = T('o2') - 0.25, tBar56 = T('o2', '3.75') - 0.1, tBar26 = T('o3', '44') - 0.1, tRatio = Tend('o3'), tRatioN = tRatio + 0.1, tMeas = T('o4') + 0.3;
  const tStrip = t34 + 0.3, tAlign = T('o6') + 0.45, tFlip = T('o6', '方向') - 0.1, tRet = T('o6b') + 0.9, tTray = tRet + 0.05, tExit = tRet + 0.1, tRise = tRet + 0.4;
  const h2 = T('o6c', '光') - 0.15, h3 = T('o6c', '电') - 0.15, h4 = T('o6d') - 0.1, tFall = h4 + 0.5, tLand4 = tFall + 0.35, tTitle = tLand4 + 0.1;
  const X1 = 42.07, X2 = 45.6, X3 = 49.13;                                                                      // 第四站三格的中心

  // ── 小工具 ──
  const scale3 = (obj, keys) => { for (const ax of ['x', 'y', 'z']) P.key(obj.scale, ax, keys); };
  const stroke = (parent, len, wd, pos, rot, color, keys, span) => {            // 一条从一端画出来的细线（刻痕、墨线、标记线）；span 是它可见的时段
    const g = new THREE.BoxGeometry(len, 0.012, wd); g.translate(len / 2, 0, 0);
    const m = W3.mesh(w, g, W3.mat.flat(color), { parent, pos, rot, cast: false, receive: false });
    m.scale.x = 0.001;
    P.key(m.scale, 'x', keys);
    if (span) P.vis(m, [span]);
    return m;
  };
  const popTo = (obj, k, t, o = {}) => {                                         // 已经缩放过的小物件入场：放大到 k 倍（不是 1 倍）
    const f = k * (o.from != null ? o.from : 0.85);
    fromTo(obj.scale, t, { x: f, y: f, z: f }, { x: k, y: k, z: k, duration: o.d || 0.45, ease: 'back.out(1.8)', immediateRender: true });
  };
  const chipOff = (m, t) => {                                                    // 打孔掉下来的纸屑
    to(m.position, t, { y: m.position.y + 0.3, duration: 0.32, ease: 'power2.out' });
    to(m.scale, t, { x: 0.02, y: 0.02, z: 0.02, duration: 0.32, ease: 'power2.in' });
  };
  const fadeOut = (el, t, d = 0.25) => to(el, t, { autoAlpha: 0, duration: d, ease: 'power1.in' });
  const leader = (o, tOut) => {                                                   // 引线：出现之前整组藏起来（否则锚点圆点会提前露在画面上）
    const L = W3.leader(w, o);
    fromTo(L.g, o.t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
    fadeOut(L.g, tOut);
    return L;
  };
  const projector = (c) => {                                                     // 某个机位下，世界坐标 → 屏幕坐标（给引线和标注定位用）
    const cam = new THREE.PerspectiveCamera(c.fov, 16 / 9, 0.1, 500), v = new THREE.Vector3();
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]); cam.lookAt(c.look[0], c.look[1], c.look[2]); cam.updateMatrixWorld(true);
    return (p) => { v.set(p[0], p[1], p[2]).project(cam); return [(v.x * 0.5 + 0.5) * 1920, (0.5 - v.y * 0.5) * 1080]; };
  };

  // ══ 第一站：历史线索 ══
  const Z1 = -1.2, ZL = Z1 + 0.65;                    // 后排一排四件；标签钉在它们前沿的台面上

  // 石头：落台，刻痕一笔一笔出现
  const stone = W3.group(w); stone.position.set(-4.625, 0, Z1);
  W3.mesh(w, W3.rbox(1.7, 0.5, 1.15, 0.14, 3), W3.mat.paper('#9a958b'), { parent: stone, pos: [0, 0.25, 0] });
  W3.drop(stone, c0 + 0.05, { h: 1.6, d: 0.75 });
  sfx('thud', c0 + 0.45, { g: 0.7 });
  const tCarve = T('o0e') - 0.1;
  [[-0.4, -0.3, 0.8, 0], [0, -0.3, 0.6, 1], [0, 0, 0.36, 0], [-0.26, 0, 0.3, 1], [-0.5, 0.3, 1.0, 0]]
    .forEach(([x, z, len, r], i) => stroke(stone, len, 0.07, [x, 0.506, z], [0, r ? -Math.PI / 2 : 0, 0], '#3b3833', [[tCarve + i * 0.13, 1, 0.26, 'out']], [tCarve + i * 0.13, Infinity]));
  W3.label(w, { at: [-4.625, 0, ZL], dx: 0, dy: 48, align: 'c', html: '<b>石头</b>', t0: T('o0e', '石头') - 0.1, t1: tLand - 0.1 });   // 磁带落台时压到后排标签的位置，后排三个标签一起退场

  // 纸：墨线一行一行写出来
  const paper = W3.group(w); paper.position.set(-2.475, 0, Z1);
  W3.mesh(w, W3.rbox(1.7, 0.024, 1.3, 0.01, 1), W3.mat.paper('#e6dcc0'), { parent: paper, pos: [0, 0.012, 0] });
  W3.vis(paper, T('o0d') + 0.1); W3.pop(paper, T('o0d') + 0.1, { from: 0.7, d: 0.5 });
  const tInk = T('o0e', '纸') - 0.1;
  [[-0.62, -0.38, 1.2], [-0.62, -0.14, 1.0], [-0.62, 0.1, 1.26], [-0.62, 0.34, 0.7]]
    .forEach(([x, z, len], i) => stroke(paper, len, 0.05, [x, 0.03, z], null, C.ink, [[tInk + i * 0.14, 1, 0.3, 'out']], [tInk + i * 0.14, Infinity]));
  const seal = W3.mesh(w, W3.rbox(0.2, 0.012, 0.2, 0.01, 1), W3.mat.flat(C.accent), { parent: paper, pos: [0.56, 0.03, 0.36], cast: false });
  W3.vis(seal, tInk + 0.7); W3.pop(seal, tInk + 0.7, { from: 0.2, d: 0.3 });
  W3.label(w, { at: [-2.475, 0, ZL], dx: 0, dy: 48, align: 'c', html: '<b>纸</b>', t0: T('o0e', '纸') - 0.1, t1: tLand - 0.1 });

  // 打孔卡片：每个孔位都是真孔；待打的孔位先盖着「塞子」，依次打掉
  const card = W3.group(w); card.position.set(0.225, 0, Z1);
  const cw = 2.8, ch = 1.24, cardMat = W3.mat.paper('#eadfc2'), rnd = seeded(11), cardHoles = [], cardPlugs = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) {
    const x = -1.08 + i * 0.24, y = -0.36 + j * 0.24;
    cardHoles.push(W3.outline.rrect(0.085, 0.14, 0.02, 3).map(([px, py]) => [px + x, py + y]));
    if (rnd() >= 0.56) cardPlugs.push([x, y]);
  }
  W3.vis(card, T('o0d') + 1.1); W3.pop(card, T('o0d') + 1.1, { from: 0.7, d: 0.5 });
  W3.mesh(w, W3.extrude([[-cw / 2 + 0.2, -ch / 2], [cw / 2, -ch / 2], [cw / 2, ch / 2], [-cw / 2, ch / 2], [-cw / 2, -ch / 2 + 0.2]], 0.026, { holes: cardHoles }), cardMat, { parent: card, rot: W3.flat.up });
  W3.mesh(w, new THREE.PlaneGeometry(cw - 0.1, ch - 0.1), W3.mat.flat('#2c2925'), { parent: card, pos: [0, 0.006, 0], rot: W3.flat.up, cast: false, receive: false });
  for (let i = 0; i < 10; i++) W3.mesh(w, new THREE.BoxGeometry(0.05, 0.004, 0.07), W3.mat.flat(C.dim), { parent: card, pos: [-1.08 + i * 0.24, 0.028, -0.5], cast: false, receive: false });
  // 说到它时立起来、拿近一点给观众看孔，说完放回原位（绕前沿立起：后沿抬起，正面朝镜头）
  const TILT = 0.75, NEAR = 0.9, tiltY = (ch / 2) * Math.sin(TILT), tiltZ = (ch / 2) * (1 - Math.cos(TILT));
  const tUp = T('o0f') + 0.1, tNear = tUp + 1.35, tBack = Tend('o0f'), tDown = tBack + 0.5;
  P.key(card.rotation, 'x', [[tUp, TILT, 0.5, 'io'], [tDown, 0, 0.45, 'io']]);
  P.key(card.position, 'y', [[tUp, tiltY, 0.5, 'io'], [tDown, 0, 0.45, 'io']]);
  P.key(card.position, 'z', [[tUp, Z1 + tiltZ, 0.5, 'io'], [tNear, Z1 + NEAR + tiltZ, 0.5, 'io'], [tBack, Z1 + tiltZ, 0.5, 'io'], [tDown, Z1, 0.45, 'io']]);
  const tPunch = T('o0f') + 0.2;                               // 打孔从这句一开始就陆续进行（孔很小，画面的大变化靠上面那几步）
  cardPlugs.forEach(([x, y]) => {
    const m = W3.mesh(w, new THREE.BoxGeometry(0.1, 0.008, 0.155), cardMat, { parent: card, pos: [x, 0.03, -y], cast: false });
    chipOff(m, tPunch + ((x + 1.08) / 2.16) * 2.0 + ((y + 0.36) / 0.72) * 0.25);
  });
  sfx('drive', tPunch, { g: 0.6 });
  P.gloss(w, { term: '打孔卡片', html: '在卡片上打孔记录数据 · 示意', at: W3.anchor(card, [0, 0, ch / 2]), dx: 0, dy: 66, align: 'c', t0: T('o0f', '打孔') - 0.1, t1: tLand - 0.1 });   // 钉在卡片前沿：卡片立起、拿近、放回时标签跟着走

  // 纸带：A / B / C 三段拼成一条。1 = 孔，2 = 待打的孔位（塞子盖着），0 = 没孔
  const tape = W3.group(w); tape.position.set(3.725, 0, Z1);
  const TL = 3.4, TW = 1.3, SL = TL / 3, TH = 0.03, tapeMat = W3.mat.paper('#d9c79b'), tapeC0 = tapeMat.color.clone();
  const mkSeg = (pat, cx) => {
    const g = W3.group(w, tape); g.position.x = cx;
    const holes = [], plugs = [];
    for (let c = 0; c < 4; c++) {
      const x = -0.42 + c * 0.28;
      holes.push(W3.outline.circle(0.038, 14).map(([px, py]) => [px + x, py]));
      [0.3, -0.3].forEach((y, r) => {
        if (pat[r][c] !== 0) holes.push(W3.outline.circle(0.075, 18).map(([px, py]) => [px + x, py + y]));     // 有孔的位置挖真孔，塞子只盖在待打的位置上
        if (pat[r][c] === 2) plugs.push(W3.mesh(w, new THREE.CylinderGeometry(0.088, 0.088, 0.008, 20), tapeMat, { parent: g, pos: [x, TH + 0.004, -y], cast: false }));
      });
    }
    W3.mesh(w, W3.extrude(W3.outline.rrect(SL, TW, 0, 1), TH, { holes }), tapeMat, { parent: g, rot: W3.flat.up });
    return { g, plugs };
  };
  const segA = mkSeg([[1, 2, 1, 0], [2, 1, 1, 2]], -SL), segB = mkSeg([[2, 2, 1, 0], [1, 1, 2, 0]], 0), segC = mkSeg([[1, 0, 2, 1], [2, 1, 0, 1]], SL);
  const segB2 = mkSeg([[1, 0, 0, 1], [0, 1, 1, 0]], 0);          // 换上去的那一段
  const pinPlug = segB.plugs[1];                                 // 中段上排第 2 列的塞子：留到 o0i 由冲针打掉
  const backing = W3.mesh(w, new THREE.PlaneGeometry(TL - 0.06, TW - 0.06), W3.mat.flat('#2c2925'), { parent: tape, pos: [0, 0.006, 0], rot: W3.flat.up, cast: false, receive: false });
  P.vis(backing, [[-Infinity, tLift + 0.5], [tLand + 0.5, tCoat + 0.75]]);
  const tTape = T('o0d') + 2.1;
  tape.scale.setScalar(0.7);
  W3.vis(tape, tTape);
  scale3(tape, [[tTape, 1, 0.5, 'back'], [tLand, 1.5, 0.9, 'io']]);
  const tWave = T('o0g', '纸带') - 0.2;
  [[segA, 0], [segB, 4], [segC, 8]].forEach(([sg, base]) => sg.plugs.forEach((m, i) => { if (m !== pinPlug) chipOff(m, tWave + (base + i) * 0.3); }));   // 八个孔位在三秒里依次打掉

  // 说到纸带时拿到台前，再立起来给观众看孔（绕前沿立起）；o0h 举到灯箱前竖直：孔透光，没孔不透
  const tFwd = T('o0g', '纸带') + 0.8, tStand = tFwd + 1.1;
  P.key(tape.position, 'y', [[tStand, (TW / 2) * Math.sin(TILT), 0.5, 'io'], [tLift, 1.0, 0.9, 'io'], [tLand, 0, 0.9, 'io']]);
  P.key(tape.position, 'z', [[tFwd, Z1 + NEAR, 0.6, 'io'], [tStand, Z1 + NEAR + (TW / 2) * (1 - Math.cos(TILT)), 0.5, 'io'], [tLift, -2.35, 0.9, 'io'], [tLand, TZ, 0.9, 'io']]);
  P.key(tape.position, 'x', [[tLand, 0, 0.9, 'io'], [t12, 15, 1.3, 'io']]);
  P.key(tape.rotation, 'x', [[tStand, TILT, 0.5, 'io'], [tLift, Math.PI / 2, 0.9, 'io'], [tLand, 0, 0.9, 'io']]);
  to(tapeMat.color, tLift + 0.2, { r: tapeC0.r * 0.5, g: tapeC0.g * 0.5, b: tapeC0.b * 0.5, duration: 0.7, ease: 'power1.inOut' });   // 逆光：纸面压暗，孔才亮
  to(tapeMat.color, T('o0h', '孔') - 0.15, { r: tapeC0.r * 0.2, g: tapeC0.g * 0.2, b: tapeC0.b * 0.2, duration: 0.45, ease: 'power1.inOut' });   // 说到「孔和没孔」：没孔的地方再暗下去一档
  to(tapeMat.color, tLand, { r: tapeC0.r, g: tapeC0.g, b: tapeC0.b, duration: 0.6, ease: 'power1.inOut' });
  const lb = W3.group(w); lb.position.set(3.725, 0, -2.75);
  const lbBody = W3.mat.plastic(C.shellDark, { rough: 0.6 }), lbGlow = W3.mat.glow('#fff3d6', 1.25);
  W3.mesh(w, W3.rbox(4.4, 1.9, 0.3, 0.06, 2), lbBody, { parent: lb, pos: [0, 1.0, 0] });
  W3.mesh(w, new THREE.PlaneGeometry(4.05, 1.6), lbGlow, { parent: lb, pos: [0, 1.0, 0.152], cast: false, receive: false });
  P.vis(lb, [[tLift - 0.6, tLand + 0.4]]);                        // 灯箱先亮起来，纸带再举过去
  W3.fade(lbBody, tLift - 0.6, 1, { d: 0.35 });
  W3.fade(lbGlow, tLift - 0.6, 0.35, { d: 0.35 });
  to(lbGlow, T('o0h', '光') - 0.2, { opacity: 1, duration: 0.4, ease: 'power1.inOut' });
  to(lbBody, tLand + 0.05, { opacity: 0, duration: 0.3, ease: 'power1.in' });
  to(lbGlow, tLand + 0.05, { opacity: 0, duration: 0.3, ease: 'power1.in' });
  sfx('whoosh', tLift, { g: 0.6 });
  const holeA = W3.anchor(segA.g, [-0.14, TH, -0.3]), blankA = W3.anchor(segA.g, [0.42, TH, -0.3]);
  const tHole = T('o0h', '孔') - 0.1, tBlank = T('o0h', '没孔') - 0.1;
  // 两个标签一上一下，引线从斜上方、斜下方来：都从左边平着引，会贴着相邻的孔边走
  W3.label(w, { at: holeA, dx: -190, dy: 75, align: 'r', html: '<b>孔</b>', t0: tHole, t1: tLand - 0.1 });
  W3.label(w, { at: blankA, dx: -290, dy: -130, align: 'r', html: '<b>没孔</b>', t0: tBlank, t1: tLand - 0.1 });
  leader({ at: holeA, dx: -182, dy: 75, t0: tHole, r: 3 }, tLand - 0.1);
  leader({ at: blankA, dx: -282, dy: -130, t0: tBlank, r: 3 }, tLand - 0.1);

  // 再打一个孔：冲针压下去就改不了
  const pin = W3.group(w, tape); pin.position.set(-0.14, 0.9, -0.3);
  W3.mesh(w, new THREE.CylinderGeometry(0.035, 0.035, 0.6, 20), W3.mat.metal(C.steel, { rough: 0.25 }), { parent: pin });
  W3.mesh(w, new THREE.SphereGeometry(0.1, 20, 14), W3.mat.plastic(C.accent, { rough: 0.4 }), { parent: pin, pos: [0, 0.3, 0] });
  P.vis(pin, [[tPin - 0.3, tPin + 0.8]]);
  W3.pop(pin, tPin - 0.3, { from: 0.2, d: 0.3 });
  P.key(pin.position, 'y', [[tPin, 0.33, 0.2, 'io'], [tPin + 0.42, 0.9, 0.35, 'io']]);
  to(pin.scale, tPin + 0.55, { x: 0.02, y: 0.02, z: 0.02, duration: 0.25, ease: 'power2.in' });
  chipOff(pinPlug, tPin + 0.2);
  sfx('tick', tPin + 0.2);

  // 剪开、换一段、重接
  const blade = W3.mesh(w, W3.rbox(0.03, 0.22, 0.45, 0.005, 1), W3.mat.metal('#e8eaee', { rough: 0.18 }), { parent: tape, pos: [-SL / 2, TH + 0.12, -0.95], cast: false });
  P.vis(blade, [[tCut - 0.2, tCut + 0.45]]);
  fromTo(blade.scale, tCut - 0.2, { x: 0.02, y: 0.02, z: 0.02 }, { x: 1, y: 1, z: 1, duration: 0.15, ease: 'power2.out', immediateRender: true });
  P.key(blade.position, 'z', [[tCut, 0.55, 0.3, 'none']]);
  to(blade.scale, tCut + 0.3, { x: 0.02, y: 0.02, z: 0.02, duration: 0.15, ease: 'power2.in' });
  P.key(segA.g.position, 'x', [[tOpen, -SL - 0.09, 0.25, 'out'], [tClose, -SL, 0.25, 'io']]);
  P.key(segC.g.position, 'x', [[tOpen, SL + 0.09, 0.25, 'out'], [tClose, SL, 0.25, 'io']]);
  P.key(segB.g.position, 'y', [[tOut, 0.5, 0.38, 'io']]);                    // 旧的一段朝镜头方向退出来
  scale3(segB.g, [[tOut, 0.02, 0.38, 'io']]);
  P.vis(segB.g, [[-Infinity, tOut + 0.4]]);
  segB2.g.position.set(0, 0.5, 0);
  P.key(segB2.g.position, 'y', [[tIn, 0, 0.45, 'out']]);
  P.vis(segB2.g, [[tIn, tCoat + 0.75]]);
  for (const x of [-SL / 2, SL / 2]) {                                       // 两处接头各贴一块胶带
    const patch = W3.mesh(w, W3.rbox(0.3, 0.008, TW + 0.03, 0.003, 1), W3.mat.glass('#f6ecc9', { opacity: 0.6 }), { parent: tape, pos: [x, TH + 0.006, 0], cast: false });
    P.vis(patch, [[tClose + 0.15, tCoat + 0.75]]); W3.pop(patch, tClose + 0.15, { from: 0.3, d: 0.3 });
  }
  sfx('pop', tClose + 0.2, { g: 0.7 });

  // 落回台面，覆上磁粉：纸带变成磁带
  const coatG = new THREE.BoxGeometry(TL, 0.012, TW); coatG.translate(TL / 2, 0, 0);
  const coat = W3.mesh(w, coatG, W3.mat.oxide(C.oxide), { parent: tape, pos: [-TL / 2, TH + 0.008, 0] });
  coat.scale.x = 0.001;
  P.vis(coat, [[tCoat, Infinity]]);
  P.key(coat.scale, 'x', [[tCoat, 1, 0.7, 'io']]);
  P.vis(segA.g, [[-Infinity, tCoat + 0.75]]); P.vis(segC.g, [[-Infinity, tCoat + 0.75]]);

  // 磁带上的方向箭头：三小段，每段三支
  const arrows = [];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) arrows.push(P.arrow(w, { parent: tape, pos: [(k - 1) * SL + (i - 1) * 0.36, TH + 0.044, 0], len: 0.27, r: 0.03 }));
  const tArrows = T('o0k') + 0.25;
  arrows.forEach((a, n) => { W3.vis(a, tArrows + n * 0.09); W3.pop(a, tArrows + n * 0.09, { from: 0.2, d: 0.4 }); });
  sfx('blip', tArrows);
  const tapeEdge = W3.anchor(tape, [0, 0, TW / 2]), tapeEnd = W3.anchor(tape, [TL / 2 + 0.06, 0, 0]);
  P.gloss(w, { term: '纸带', html: '打孔的长纸带 · 示意', at: tapeEdge, dx: 0, dy: 100, align: 'c', t0: T('o0g', '纸带') - 0.1, t1: tLand - 0.1 });
  P.gloss(w, { term: '磁带', html: '涂了磁性材料的带子 · 示意', at: tapeEdge, dx: 0, dy: 62, align: 'c', t0: T('o0k') + 0.05, t1: t12 - 0.1 });
  P.gloss(w, { term: '方向', html: '磁化方向', at: tapeEnd, dx: 36, dy: 0, align: 'l', t0: T('o0k', '方向') - 0.3, t1: t12 - 0.1 });

  // 这一小段朝这边，那一小段朝那边，磁场一扫就改
  // 带面分三小段，讲到哪一段哪一段亮：o0j「反复写」写进两段、「反复改」改成另一段；o0k「方向」整条亮一下；o0l 左右两段各指一边，磁场扫过时整条亮
  const tWr1 = Math.max(tCoat + 0.75, T('o0j', '写') - 0.2), tWr2 = Math.max(tWr1 + 0.8, T('o0j', '改') - 0.1), tWr3 = Tend('o0j') + 0.35, tDr = T('o0k', '方向') - 0.2, tDr1 = Tend('o0k') + 0.2;
  [[[tWr1, 0.9, 0.3], [tWr2, 0, 0.3], [tDr, 0.9, 0.3], [tDr1, 0, 0.3], [tA, 0.9, 0.3], [t12 - 0.35, 0, 0.3]],
    [[tWr2, 0.9, 0.3], [tWr3, 0, 0.3], [tDr, 0.9, 0.3], [tDr1, 0, 0.3], [tMag + 0.35, 0.9, 0.3], [t12 - 0.35, 0, 0.3]],
    [[tWr1, 0.9, 0.3], [tWr2, 0, 0.3], [tDr, 0.9, 0.3], [tDr1, 0, 0.3], [tC, 0.9, 0.3], [t12 - 0.35, 0, 0.3]]]
    .forEach((keys, k) => P.plate(w, { parent: tape, w: SL - 0.07, d: TW - 0.12, pos: [(k - 1) * SL, TH + 0.018, 0], keys }));
  for (let i = 0; i < 3; i++) {
    const x0 = arrows[i].position.x;
    P.key(arrows[i].position, 'x', [[tA, x0 + 0.07, 0.16, 'out'], [tA + 0.2, x0, 0.3, 'io']]);
    P.key(arrows[6 + i].rotation, 'y', [[tC + i * 0.08, Math.PI, 0.5, 'back']]);
    P.key(arrows[3 + i].rotation, 'y', [[tMag + 1.1 * ((i - 1) * 0.36 + 1.3) / 2.6, Math.PI, 0.5, 'back']]);
  }
  const mag = W3.group(w, tape); mag.position.set(-1.3, 0.5, 0);
  W3.mesh(w, W3.rbox(0.34, 0.14, 0.2, 0.03, 2), W3.mat.plastic(C.accent, { rough: 0.4 }), { parent: mag, pos: [-0.17, 0, 0] });
  W3.mesh(w, W3.rbox(0.34, 0.14, 0.2, 0.03, 2), W3.mat.metal(C.steel, { rough: 0.4 }), { parent: mag, pos: [0.17, 0, 0] });
  for (const sg of [-1, 1]) for (const r of [0.36, 0.54]) {
    const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; pts.push([Math.cos(a) * r, 0, sg * Math.sin(a) * r * 0.8]); }
    W3.mesh(w, W3.tube(pts, 0.011, { seg: 32, radial: 6 }), W3.mat.flat(C.dim), { parent: mag, cast: false, receive: false });
  }
  P.vis(mag, [[tMag - 0.25, tMag + 1.45]]);
  W3.pop(mag, tMag - 0.25, { from: 0.2, d: 0.3 });
  P.key(mag.position, 'x', [[tMag, 1.3, 1.1, 'none']]);
  to(mag.scale, tMag + 1.15, { x: 0.02, y: 0.02, z: 0.02, duration: 0.25, ease: 'power2.in' });
  sfx('drive', tMag, { g: 0.6 });

  // ══ 第二站：两个问题 ══
  // 「这一位」从带面中线上升起；它从第三站起一直留在画面里，直到落进第四站的「磁」格
  const bit = P.bit(w, { size: 0.6, pos: [15, 0.16, TZ] });
  bit.arrow.rotation.y = Math.PI;                               // 与带面上那一小段同向
  bit.group.traverse((o) => { if (o.isMesh) o.castShadow = false; });   // 悬空时不往台面上投一大块影子
  bit.group.scale.setScalar(0.2);
  P.vis(bit.group, [[tBit - 0.3, Infinity]]);
  P.key(bit.group.position, 'x', [[t23, 28.3, 1.1, 'io'], [t34, X1, 1.2, 'io'], [h2, X2, 0.5, 'io'], [h3, X3, 0.5, 'io'], [h4, X1, 0.5, 'io']]);
  P.key(bit.group.position, 'y', [[tBit, 1.37, 0.6, 'out'], [t23, 3.1, 1.1, 'io'], [tDrop, 2.02, 0.35, 'io'], [tTray, 2.06, 0.3, 'out'], [tRise, 3.0, 0.6, 'out'],
    [h2, 3.5, 0.25, 'out'], [h2 + 0.25, 3.0, 0.25, 'io'], [h3, 3.5, 0.25, 'out'], [h3 + 0.25, 3.0, 0.25, 'io'], [h4, 3.6, 0.25, 'out'], [h4 + 0.25, 3.0, 0.25, 'io'], [tFall, 2.06, 0.35, 'io']]);
  P.key(bit.group.position, 'z', [[t23, -0.9, 1.1, 'io'], [t34, 0.6, 1.2, 'io']]);
  scale3(bit.group, [[tBit - 0.3, 0.8, 0.3, 'back'],   // 0.8：连同底下的亮框都在圈里
     [tShrink, 0.43, 0.7, 'io'], [t23, 0.83, 1.1, 'io'], [t34, 1.03, 1.2, 'io']]);

  // 这一位怎么写、怎么读：圈出来，问而不答
  const fpG = W3.extrude(W3.outline.rrect(0.64, 0.64, 0.07, 4), 0.008, { holes: [W3.outline.rrect(0.54, 0.54, 0.05, 4)] });
  const fp = W3.mesh(w, fpG, W3.mat.flat(C.ink), { pos: [15, 0.078, TZ], rot: W3.flat.up, cast: false, receive: false });
  const ghost = W3.mesh(w, fpG, W3.mat.flat('#b9b2a6'), { pos: [15, 0.076, TZ], rot: W3.flat.up, cast: false, receive: false });
  fp.scale.setScalar(0.2);
  P.vis(fp, [[tBit, t23 - 0.05]]); P.vis(ghost, [[tShrink, t23 - 0.05]]);
  W3.pop(ghost, tShrink, { from: 1.14, d: 0.3 });                 // 原来大小的脚印：弹出来，不硬切
  scale3(fp, [[tBit, 1, 0.3, 'back'], [tShrink, 0.43, 0.7, 'io']]);
  leader({ at: [15, 0.08, TZ], dx: 0, dy: -146, t0: tBit + 0.2, color: C.accent, w: 2.5, r: 4 }, t23 - 0.05);
  const circ = W3.mesh(w, W3.ring(0.62, 0.655, 72), W3.mat.flat(C.ink), { pos: [15, 1.62, TZ], rot: [-0.658, 0, 0], cast: false, receive: false });
  P.vis(circ, [[tCirc, t23 - 0.05]]); W3.pop(circ, tCirc, { from: 1.5, d: 0.35 });
  sfx('chime', tCirc, { g: 0.6 });
  P.gloss(w, { term: '这一位', html: '一位数据：带面上一小段的方向', at: [15, 1.62, TZ], dx: 226, dy: -10, align: 'l', t0: tCirc + 0.1, t1: t23 - 0.05 });

  // 想把一位做得更小：这一位缩小，尺子量出它占的面积（游标从原来的右沿滑到缩小后的右沿）
  const FPW = 0.32, RX = 15.68;                                  // 脚印外沿的半宽；钢尺停下的位置
  const ruler = W3.group(w); ruler.position.set(21.4, 0.075, TZ + 0.48);
  W3.mesh(w, W3.rbox(2.0, 0.03, 0.2, 0.01, 1), W3.mat.metal('#d9dce1', { rough: 0.35 }), { parent: ruler, pos: [0, 0.015, 0] });
  for (let i = 0; i <= 20; i++) {
    const long = i % 5 === 0;
    W3.mesh(w, new THREE.BoxGeometry(0.012, 0.004, long ? 0.11 : 0.06), W3.mat.flat(C.ink), { parent: ruler, pos: [-1 + i * 0.1, 0.032, long ? -0.045 : -0.07], cast: false, receive: false });
  }
  const mk = W3.mesh(w, W3.rbox(0.03, 0.02, 0.2, 0.005, 1), W3.mat.flat(C.accent), { parent: ruler, pos: [15 + FPW - RX, 0.04, 0], cast: false });
  P.key(mk.position, 'x', [[T('o8b', '代价') + 0.35, 15 + FPW * 0.43 - RX, 0.6, 'io']]);
  const tRul = T('o8b', '代价') - 0.35;                          // 缩小看完了，尺子再进来量
  P.vis(ruler, [[tRul, t23 - 0.05]]);
  P.key(ruler.position, 'x', [[tRul, RX, 0.6, 'out']]);
  W3.label(w, { at: [15.3, 0.08, TZ + 0.48], dx: 0, dy: 160, align: 'c', html: '<b>这一位占的面积</b>', t0: tShrink + 0.25, d: 0.3, t1: t23 - 0.05 });

  // ══ 第三站：容量对照 —— 1956 年的 RAMAC 与 2026 年的硬盘；柱台在两者之间随旁白立起 ══
  const ramac = W3.props.diskPack(w, { n: 50 }).group;
  ramac.scale.setScalar(0.048); ramac.position.set(28.3, 0, -0.9);
  const hdd = W3.props.hdd(w, {}).group;
  hdd.scale.setScalar(0.7); hdd.position.set(35.15, 0, 0.1);
  const photo1 = P.photo(w, { file: 'ibm-305-ramac-system.jpg', w: 2.2, pos: [25.9, 0.88, -2.2], rot: [-0.2, 0, 0], t0: t23 - 0.4, t1: t34 + 0.27 });
  photo1.userData.credit = 'Norsk Teknisk Museum<br>CC BY-SA 4.0';
  P.credit(w, photo1, { at: [25.9, 0, -2.2], dx: 0, dy: 68, align: 'c', t0: t23 - 0.2, t1: t34 });
  W3.label(w, { at: [28.3, 0, -0.9], dx: 0, dy: 50, align: 'c', html: '磁盘组 · 示意', cls: 'credit', t0: t23 + 0.9, t1: t34 });
  P.text(root, { x: 120, y: 668, html: '<b>1956 年</b> · IBM RAMAC 磁盘机', t0: t23 + 0.9, t1: t34 });
  P.text(root, { x: 120, y: 724, cls: 'kv', html: '重逾一吨', t0: T('o1', '一吨') - 0.15, t1: T('o3') - 0.1 });
  P.text(root, { x: 282, y: 724, cls: 'kv', html: '· 50 张 24 英寸盘片', t0: T('o2', '五十张') - 0.1, t1: T('o3') - 0.1 });
  P.num(root, { x: 120, y: 784, value: '3.75', unit: 'MB', t0: tBar56 - 0.05, t1: t34 });
  sfx('thud', tDrop + 0.3, { g: 0.6 });

  const tRight = T('o3') - 0.15;
  const photo2 = P.photo(w, { file: 'hard-disk-platters-and-head.jpg', w: 2.3, pos: [35.85, 0.86, -3.6], rot: [-0.2, 0, 0], t0: tRight, t1: t34 + 0.27 });
  W3.pop(photo2, tRight, { from: 0.92, d: 0.35 });
  W3.vis(hdd, tRight); popTo(hdd, 0.7, tRight, { from: 0.85, d: 0.45 });
  P.lit(hdd, [[T('o3', '新硬盘') - 0.1, tBar26 + 0.4]], { k: 0.5 });   // 说到「新硬盘」，它亮起来，再立柱子
  P.credit(w, photo2, { cap: '现代硬盘形制示意', at: [35.85, 0, -3.6], dx: 40, dy: 66, align: 'c', t0: tRight + 0.1, t1: t34 });
  P.text(root, { x: 1402, y: 741, html: '<b>2026 年</b> · Seagate 新硬盘', t0: T('o3') + 0.35, t1: t34 });   // 整行宽 458px，右缘落在 1860；比柱台右端的「2030」低 24px 以上
  P.num(root, { x: 1860, y: 803, value: '44', unit: 'TB', note: '厂商公布', align: 'r', t0: tBar26 - 0.05, t1: t34 });
  for (const ph of [photo1, photo2]) to(ph.scale, t34, { x: 0.02, y: 0.02, z: 0.02, duration: 0.25, ease: 'power2.in' });   // 照片缩出画面，不在下一站留边

  // 对数柱台：两根柱子在说到各自容量时立起
  // 两根柱子的数据取比较图数据（FACTS §4.1，js/chart_data.js）
  const row56 = W3.chartData.capacity.find((r) => r.year === 1956), row26 = W3.chartData.capacity.find((r) => r.year === 2026);
  const CH = [31.7, 0, -0.5];
  const sc = W3.scale(w, {
    pos: CH, span: 3.6, y0: 1950, y1: 2030, unit: 0.29, top: 1e14, t0: tChart,
    bars: [
      { year: 1956, bytes: row56.bytes, fam: 'mag', t: tBar56, dz: 0 },
      { year: 2026, bytes: row26.bytes, fam: 'mag', t: tBar26, dz: 0 },
    ],
  });
  // 刻度线全留，文字只留 1 MB / 1 GB / 1 TB 与 1950 / 2030：容量由两栏的数字牌给，柱顶不再重复；同屏文字压在 16 段以内
  const KEEP = new Set(['1 MB', '1 GB', '1 TB', '1950', '2030']);
  w.root.querySelectorAll('.lab3-in.tick').forEach((el) => { if (!KEEP.has(el.textContent.trim())) el.parentNode.remove(); });
  sc.group.traverse((o) => { if (o.isMesh) W3.fade(o.material, tChart, 1, { d: 0.35 }); });
  sfx('blip', tBar26);

  // 一千多万倍：从 1956 年的高度量到 2026 年的高度
  const p3 = projector(CAM.s3);
  const a56 = p3([CH[0] + sc.xOf(1956), sc.hOf(row56.bytes), CH[2]]), a26 = p3([CH[0] + sc.xOf(2026), sc.hOf(row26.bytes), CH[2]]);
  const xm = 1275, ov = overlay(root);
  arrowIn(path(ov, 'M' + (a56[0] + 26) + ' ' + a56[1] + 'H' + xm, 'ink', { dashed: '8 8', w: 2.5 }), tRatio + 0.15, 0.35);
  arrowIn(path(ov, 'M' + xm + ' ' + a56[1] + 'V' + (a26[1] + 14), 'ink', { arrow: false, w: 3 }), tMeas, 0.8);
  arrowIn(path(ov, 'M' + xm + ' ' + a26[1] + 'H' + (a26[0] - 26), 'ink', { dashed: '8 8', w: 2.5 }), tMeas + 0.8, 0.35);
  fromTo(path(ov, 'M' + (xm - 9) + ' ' + (a26[1] + 18) + 'L' + xm + ' ' + (a26[1] + 2) + 'L' + (xm + 9) + ' ' + (a26[1] + 18), 'ink', { arrow: false, w: 3 }), tMeas + 0.8, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  // 两个高度之间填上一层：七十年涨出来的就是这一段
  const gainR = path(ov, 'M0 0', 'ink', { arrow: false, w: 1 });
  gainR.setAttribute('stroke', 'none'); gainR.setAttribute('fill', C.accent); gainR.setAttribute('fill-opacity', '0.2');
  F((t) => {
    const k = clamp((t - tMeas) / 0.9), y = a56[1] + (a26[1] - a56[1]) * (1 - Math.pow(1 - k, 3)), x0 = a56[0] + 26, x1 = a26[0] - 26;
    gainR.setAttribute('d', k > 0 ? `M${x0} ${a56[1]}H${x1}V${y.toFixed(1)}H${x0}Z` : 'M0 0');
  });
  fadeOut(ov, t34 - 0.05, 0.3);
  const panel = P.num(root, { x: 900, y: 200, value: '约 1170', unit: '万倍', cls: 'sm accent panel', t1: t34 });
  fromTo(panel, tRatioN, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out', immediateRender: true });   // 入场压到 0.3 秒：倍数牌要停满近 3 秒
  sfx('chime', tRatioN, { g: 0.6 });
  sfx('whoosh', t23, { g: 0.6 });

  // ══ 第四站：道理没变、系列主线与片名 ══
  P.key(ramac.position, 'x', [[t34, X1, 1.2, 'io']]);
  P.key(ramac.position, 'z', [[t34, 0.6, 1.2, 'io']]);
  P.key(hdd.position, 'x', [[t34, X3, 1.2, 'io'], [tExit, 57, 0.5, 'io']]);
  sfx('whoosh', t34, { g: 0.6 });

  // 两种磁盘表面各放大出一排方向箭头：同一套箭头，同步翻转
  const p4 = projector(CAM.s4);
  const SB = [3.1 - 0.7 * Math.cos(0.3), -1.4 + 0.7 * Math.sin(0.3)];          // 放大条下沿（世界坐标的 y、z）
  const mkStrip = (x) => {
    const g = W3.group(w); g.position.set(x, 3.1, -1.4); g.rotation.x = -0.3;   // 朝镜头仰着：正面受光，箭头不被压扁
    W3.mesh(w, W3.rbox(2.8, 1.4, 0.05, 0.02, 1), W3.mat.oxide(C.oxide), { parent: g, cast: false });
    [1, 1, -1, 1, 1].forEach((d, i) => {
      const a = P.arrow(w, { parent: g, pos: [(i - 2) * 0.5, 0, 0.07], len: 0.42, r: 0.04 });
      if (d < 0) a.rotation.y = Math.PI;
      const t = tStrip + 0.15 + i * 0.08;
      W3.vis(a, t); W3.pop(a, t, { from: 0.2, d: 0.35 });
      P.key(a.rotation, 'y', d > 0 ? [[tFlip, Math.PI, 0.5, 'back']] : [[tAlign, 0, 0.5, 'back'], [tFlip, Math.PI, 0.5, 'back']]);   // 先把朝左的那一支转回来，再整排一起翻
      const lit = P.plate(w, { parent: g, w: 0.47, d: 1.2, pos: [(i - 2) * 0.5, 0, 0.029], rot: [0, 0, 0], keys: [] });   // 朝右的格子亮、朝左的暗：方向一变，整格跟着变（读的是箭头这一帧的角度，必须登记在它后面）
      F((tt) => { lit.material.opacity = 0.9 * clamp((tt - t) / 0.3) * (1 + Math.cos(a.rotation.y)) / 2; lit.visible = lit.material.opacity > 0.004; });
    });
    P.vis(g, [[tStrip, tRet + 0.32]]); W3.pop(g, tStrip, { from: 0.85, d: 0.4 });
    to(g.scale, tRet, { x: 0.02, y: 0.02, z: 0.02, duration: 0.3, ease: 'power2.in' });
    return g;
  };
  mkStrip(X1); mkStrip(X3);
  const lead = (from, to_, t0) => { const a = p4(from), b = p4(to_); return leader({ at: from, dx: b[0] - a[0], dy: b[1] - a[1] - 6, t0, w: 2, r: 4 }, tRet); };
  lead([X1 + 0.32, 0.35, 0.6], [X1 + 0.7, SB[0], SB[1]], tStrip + 0.4);
  lead([X3 - 0.14, 0.22, 0.6], [X3, SB[0], SB[1]], tStrip + 0.5);
  P.gloss(w, { term: '磁化方向', html: '1956 年与 2026 年，记法相同', at: [X2, 3.1, -1.4], dx: 0, dy: 0, align: 'c', t0: tStrip + 0.15, t1: tRet });

  // 三格托盘：磁（磁盘组）、光（光盘）、电（闪存芯片示意）
  const tray = W3.group(w); tray.position.set(X2, 0, 0.6);
  const trayMat = W3.mat.plastic(C.shellLight, { rough: 0.7 });
  W3.mesh(w, W3.rbox(10.4, 0.04, 2.7, 0.01, 1), trayMat, { parent: tray, pos: [0, 0.02, 0] });
  for (const x of [-5.2, -1.733, 1.733, 5.2]) W3.mesh(w, W3.rbox(0.06, 0.34, 2.7, 0.01, 1), trayMat, { parent: tray, pos: [x, 0.17, 0] });
  W3.mesh(w, W3.rbox(10.4, 0.34, 0.06, 0.01, 1), trayMat, { parent: tray, pos: [0, 0.17, -1.35] });
  W3.mesh(w, W3.rbox(10.4, 0.1, 0.06, 0.01, 1), trayMat, { parent: tray, pos: [0, 0.05, 1.35] });
  P.vis(tray, [[tTray, Infinity]]); W3.pop(tray, tTray, { from: 0.92, d: 0.4 });
  P.key(ramac.position, 'y', [[tTray, 0.04, 0.3, 'out']]);
  P.key(hdd.position, 'y', [[tTray, 0.04, 0.3, 'out']]);
  sfx('whoosh', tTray, { g: 0.5 });
  const disc = W3.props.disc(w, { kind: 'cd' }).group; disc.position.set(X2, 0.04, 0.6);
  W3.vis(disc, tTray + 0.3); W3.pop(disc, tTray + 0.3, { from: 0.6, d: 0.45 });
  const chip = W3.group(w); chip.position.set(X3, 0.04, 0.6);
  W3.mesh(w, W3.rbox(1.7, 0.24, 1.2, 0.04, 2), W3.mat.plastic(C.epoxy, { rough: 0.55 }), { parent: chip, pos: [0, 0.14, 0] });
  for (let i = 0; i < 8; i++) for (const sg of [-1, 1]) {
    W3.mesh(w, new THREE.BoxGeometry(0.09, 0.05, 0.26), W3.mat.metal('#c9ccd2', { rough: 0.3 }), { parent: chip, pos: [-0.63 + i * 0.18, 0.045, sg * 0.7] });
    W3.mesh(w, new THREE.BoxGeometry(0.09, 0.14, 0.05), W3.mat.metal('#c9ccd2', { rough: 0.3 }), { parent: chip, pos: [-0.63 + i * 0.18, 0.11, sg * 0.6] });
  }
  W3.mesh(w, new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshPhysicalMaterial({ map: W3.tex.print([{ text: '示意', size: 150, weight: 700, color: '#8f9195', align: 'center', y: 345 }], { w: 512, h: 512, bg: C.epoxy }), roughness: 0.55 }), { parent: chip, pos: [0, 0.262, 0], rot: W3.flat.up, cast: false });
  W3.vis(chip, tExit + 0.5); W3.pop(chip, tExit + 0.5, { from: 0.6, d: 0.45 });

  // 这一位依次停在三格上方；最后落进「磁」格
  // 三格标签都用墨色：强调色 38px 压在纸色上对比度只有 4.4:1（需 ≥4.5），「磁」格由这一位和它脚下的亮圈来强调
  const slot = (x, html, t0) => { W3.label(w, { at: [x, 0, 1.95], dx: 0, dy: 38, align: 'c', html, t0 }); };
  slot(X1, '<b>磁</b> · 方向', T('o6c') + 0.1); slot(X2, '<b>光</b> · 坑', h2 + 0.3); slot(X3, '<b>电</b> · 电荷', h3 + 0.3);
  const stem = (x, y, z, t0, t1) => { const a = p4([x, y, z]), b = p4([x, 3.0, 0.6]); return leader({ at: [x, y, z], dx: Math.round(b[0] - a[0]), dy: Math.round(b[1] - a[1]) + 4, t0, color: C.accent, w: 2.5, r: 4 }, t1); };
  stem(X1, 2.05, 0.6, tRise + 0.65, h2); stem(X2, 0.1, 0.6, h2 + 0.3, h3); stem(X3, 0.3, 0.22, h3 + 0.3, h4);   // 芯片上的端点落在带面后沿，不压「示意」
  P.pulse(w, [X1, 0.06, 0.6], tLand4, { r0: 0.5, r1: 1.5, d: 0.7 });
  P.plate(w, { w: 3.36, d: 2.56, pos: [X2 - 3.467, 0.046, 0.6], color: C.accent, keys: [[T('oT') + 0.1, 0.85, 0.5, 'io']] });   // 片名停稳后，「磁」这一格亮起来：这一集讲它
  sfx('thud', tLand4, { g: 0.7 });

  // 片名：居中排在托盘上方（「这一位」落在「磁」字正下方）
  const mid = (el, y) => { px(el, 0, y, 1920); el.style.textAlign = 'center'; return el; };
  const kicker = mid(h('div', 'abs t-note', root, '存储介质 · 第 1 集'), 118);
  const title = mid(h('div', 'abs d-1', root, '磁带、磁盘和软盘'), 160);
  const sub = mid(h('div', 'abs t-body', root, '利用磁力存储的机械年代'), 348);
  show(kicker, tTitle - 0.4, { y: 12 });
  slam(title, tTitle, { from: 1.15 }); sfx('chime', tTitle + 0.05, { g: 0.7 });
  show(sub, tTitle + 0.05, { y: 16, d: 0.35 });
});
