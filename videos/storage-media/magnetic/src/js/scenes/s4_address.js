// 第 03 章「代价是什么：找一位要等多久」
// 一章一个连续主画面：硬盘常驻、原地变化。镜头四站：居中看盘面（寻址）→ 右移看机构与时间尺（寻道）→ 俯视看这一位转过的整半圈（旋转延迟）→ 拉远与走带机构并排（顺序读 / 随机读）。
// 事实只取 research/FACTS.md §3.4（d1–d26）与 §4.4；示意模型都在标签上写「示意」。
scene('address', ({ root, s, c0 }) => {
  const THREE = W3.THREE, P = PARTS, C = W3.col, cm = W3.cm, D = Math.PI / 180;
  const w = W3.stage('address', root);

  // ── 时刻：一律由句号取，配音重配后不用改 ──
  const tD1 = T('d1'), tD14 = T('d14'), tD15 = T('d15'), tD16 = T('d16'), tD17 = T('d17'), tD18 = T('d18'), tD19 = T('d19'),
    tD21 = T('d21'), tD22 = T('d22'), tD26 = T('d26');
  const tMove1 = Tend('d1') + 0.05, tTop = Tend('d18') + 0.15, tMove2 = Tend('d22') + 0.15;      // 三次镜头移动的起点
  const tOut = Tend('d22') + 0.6;                                      // d22 的东西（时间尺、扇形）退场
  const tLabOut = Tend('d21') + 0.15;                                 // d19–d21 的标签（这一位、旋转延迟、平均：转半圈）在 d22 开头退场，把画面让给时间尺

  // ── 本场自用的小工具（都写在本场回调里）──
  const EZ = {
    none: (k) => k,
    out: (k) => 1 - Math.pow(1 - k, 3),
    io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    back: (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
  };
  // 数值关键帧：从 v0 出发依次走向各目标（与 P.key 同一套缓动）
  const keyed = (v0, keys) => (t) => {
    let v = v0;
    for (const [t0, v1, d, e] of keys) { if (t <= t0) break; v += (v1 - v) * EZ[e](Math.min(1, (t - t0) / d)); }
    return v;
  };
  // 引线：出现时画过去，退场时淡出
  const leader = (o) => {
    const Ld = W3.leader(w, { at: o.at, to: o.to, dx: o.dx || 0, dy: o.dy || 0, t0: o.t0 });
    fromTo(Ld.g, o.t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: true });
    if (o.t1 != null) to(Ld.g, o.t1, { autoAlpha: 0, duration: 0.3 });
    return Ld;
  };

  // ── 硬盘：全程常驻，中心在世界原点 ──
  const S = 1.7;
  const hd = W3.props.hdd(w, {});
  hd.group.scale.setScalar(S);
  hd.parts.vcm.visible = false;                      // 本章换成自己的示意机构：先步进电机，后音圈电机
  const arm = hd.parts.arm, platter = hd.parts.platter;
  const PCX = cm(-1.0) * S, PY = cm(1.26) * S;       // 盘心 x、盘面高度
  const PIVX = cm(6.0) * S, PIVY = cm(1.52) * S;     // 磁臂支点
  const AY = cm(1.36) * S;                           // 磁臂与尾杆的高度
  const TH0 = -28, TH1 = 28, THP = -40, STEP = (TH1 - TH0) / 5;      // 磁臂摆角（度）：起点、目标、盘外停泊；步进电机每步 11.2°
  const TAIL = 0.9, SCX = PIVX + TAIL * Math.cos(28 * D) + 0.055;    // 尾杆长度；丝杆轴线 x

  // 磁臂摆角：步进电机五次脉冲走五步 → 回到起点 → 音圈电机一次扫过去 → 盘外停泊 → d26 直接跳到目标
  const p1 = T('d14', '一个脉冲') + 0.05, p2 = T('d14', '磁头') + 0.15, p3 = tD15 + 0.25, p4 = tD15 + 0.72, p5 = tD15 + 1.19;
  const tBack = tD16 + 0.25, tSweep = T('d17', '推着') - 0.05, tPark = Tend('d22') - 0.1, tJump = T('d26', '硬盘') - 0.4;
  const th = keyed(TH0, [
    [p1, TH0 + STEP, 0.26, 'back'], [p2, TH0 + STEP * 2, 0.26, 'back'], [p3, TH0 + STEP * 3, 0.26, 'back'], [p4, TH0 + STEP * 4, 0.26, 'back'], [p5, TH1, 0.26, 'back'],
    [tBack, TH0, 0.6, 'io'], [tSweep, TH1, 2.4, 'out'], [tPark, THP, 0.9, 'io'], [tJump, TH1, 0.25, 'back'],
  ]);

  // 盘片转角：角速度分段线性，积分成角度（t 的纯函数）。
  // d19 这一段加速 0.6 s、匀速、减速 0.5 s，从起点到磁头恰好半圈；d20–d22 停在磁头下；之后重新转起来，d26 再到位一次。
  const A_HEAD = Math.atan2(3 * Math.sin(TH1 * D), 7 - 3 * Math.cos(TH1 * D)) / D;       // 磁头在 +28° 时的方位角（约 17.9°）
  const A_END = A_HEAD + 8, A_START = A_END + 180;                                        // 这一位：到磁头前、起点
  const RB = Math.hypot(7 - 3 * Math.cos(TH1 * D), 3 * Math.sin(TH1 * D)) * cm(1) * S;    // 磁头在 ±28° 时的半径
  const tA = tD19 + 0.25, tArr = Tend('d19') - 0.12, tRes = Tend('d22') + 0.2, tArr2 = Tend('d26') - 0.9;
  const R1 = 8, R2 = 1.2, RAMP = 0.8;
  const R3 = (180 - 0.0333 * R2) / (tArr - 0.5 - (tA + 0.2) + 0.4167);
  const R4 = 360 / (tArr2 - tRes - RAMP / 2);
  const rateKnots = [[tD1 + 3.2, R1], [tD14 - 0.2, R2], [tA - 0.4, R2], [tA + 0.2, R3], [tArr - 0.5, R3], [tArr, 0], [tRes, 0], [tRes + RAMP, R4]];
  const ang = (t) => {
    const k = rateKnots;
    if (t <= k[0][0]) return R1 * (t - k[0][0]);
    let a = 0;
    for (let i = 0; i < k.length - 1; i++) {
      const [t0, r0] = k[i], [t1, r1] = k[i + 1];
      if (t <= t0) break;
      const te = Math.min(t, t1), re = r0 + (r1 - r0) * (te - t0) / (t1 - t0);
      a += (r0 + re) * 0.5 * (te - t0);
    }
    const last = k[k.length - 1];
    return a + (t > last[0] ? last[1] * (t - last[0]) : 0);
  };
  const psi = (t) => (ang(t) - ang(tA)) * D;          // 盘片 rotation.y
  F((t) => { platter.rotation.y = psi(t); arm.rotation.y = th(t) * D; });

  // ── 盘面：极淡的径向细纹（让「盘片在转」看得出来）与「这一位」──
  const streakTex = W3.tex.canvas(1024, 4, (g, W, H) => {
    const r = seeded(41), v = [];
    for (let x = 0; x < W; x++) v.push(Math.pow(r(), 5));
    const im = g.createImageData(W, H), d = im.data;
    for (let x = 0; x < W; x++) {
      const a = (v[(x + W - 2) % W] + 2 * v[(x + W - 1) % W] + 3 * v[x] + 2 * v[(x + 1) % W] + v[(x + 2) % W]) / 9;
      for (let y = 0; y < H; y++) { const o = (y * W + x) * 4; d[o] = 27; d[o + 1] = 29; d[o + 2] = 33; d[o + 3] = Math.round(255 * Math.min(0.4, a * 0.7)); }
    }
    g.putImageData(im, 0, 0);
  });
  W3.mesh(w, W3.ring(cm(1.9), cm(4.66), 120), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, toneMapped: false }),
    { parent: platter, pos: [0, cm(1.265), 0], rot: W3.flat.up, cast: false, receive: false });
  const R_BIT = RB - 0.035;                            // 这一位略靠内，发光边不出盘缘
  const bit = P.bit(w, { size: 0.115, parent: platter, pos: [(R_BIT / S) * Math.cos(A_START * D), cm(1.26) + 0.004, (R_BIT / S) * Math.sin(A_START * D)] });
  bit.group.scale.y = 0.22;                            // 压扁贴在盘面上，不顶到磁头
  bit.group.rotation.y = -(A_START + 90) * D;          // 箭头沿磁道方向
  W3.fade(bit.ring.material, tD1 + 0.25, 1, { from: 0, d: 0.4 });
  const tBitLab = Math.max(c0 + 0.2, tD1 + 0.3);
  // 标签落点：始终在这一位身后 38°、半径 0.82 的盘面内侧——跟着它转，又不压住它、身后画出的那半圈、磁头横梁和主轴
  const bitAz = (t) => A_START - (ang(t) - ang(tA));                   // 这一位的方位角（度）
  const LAB_R = 0.82, LAB_BACK = 38;
  const labAt = (t) => { const a = (bitAz(t) + LAB_BACK) * D; return [PCX + LAB_R * Math.cos(a), PY + 0.012, LAB_R * Math.sin(a)]; };
  // 引线从这一位的发光边外缘起（朝标签一侧），不压住它顶上的箭头
  const bitRim = (t) => {
    const a = bitAz(t) * D, bx = PCX + R_BIT * Math.cos(a), bz = R_BIT * Math.sin(a), l = labAt(t), dx = l[0] - bx, dz = l[2] - bz, n = Math.hypot(dx, dz);
    return [bx + dx / n * 0.24, PY + 0.012, bz + dz / n * 0.24];
  };
  const labBit = W3.label(w, { at: labAt, dx: 0, dy: 0, align: 'c', html: '<span class="tag paper">这一位</span>', t0: tBitLab, t1: tLabOut });
  labBit.el.style.zIndex = 2;                        // 引线画到标签底下，被标签盖住
  leader({ at: bitRim, to: labBit, t0: tBitLab, t1: tLabOut });
  const bitEnd = [PCX + R_BIT * Math.cos(A_END * D), PY + 0.012, R_BIT * Math.sin(A_END * D)];
  P.pulse(w, bitEnd, tArr, { r0: 0.08, r1: 0.5, d: 0.8 });        // d19：这一位转到了磁头
  P.pulse(w, bitEnd, tArr2, { r0: 0.1, r1: 0.62, d: 0.9 });        // d26：磁臂直接跳过去，这一位很快到位

  // ── d1 寻址：盘面上的「这一位」+ 一张还没填的位置卡 ──
  const tCard = T('d1', '记在哪') - 0.35, tCardOut = tD14 + 1.5;
  const card = W3.group(w);
  card.position.set(0, 0, 2.5);
  W3.mesh(w, new THREE.PlaneGeometry(2.26, 1.06), new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0.14, depthWrite: false, toneMapped: false }),
    { parent: card, pos: [0.035, 0.002, 0.035], rot: W3.flat.up, cast: false, receive: false });
  W3.mesh(w, W3.rbox(2.2, 0.03, 1.0, 0.012, 1), W3.mat.paper(), { parent: card, pos: [0, 0.015, 0] });
  const cardTex = W3.tex.print([
    { text: '位置', size: 116, weight: 800, x: 132, y: 232, color: C.ink },
    { text: '？', size: 116, weight: 800, x: 944, y: 232, color: C.accent, align: 'center' },
  ], { w: 1024, h: 465, bg: '#fbf9f3', draw: (g, W, H) => {
    g.strokeStyle = 'rgba(27,29,33,0.5)'; g.lineWidth = 5; g.strokeRect(16, 16, W - 32, H - 32);
    g.fillStyle = 'rgba(27,29,33,0.2)'; g.beginPath(); g.arc(70, 232, 26, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(27,29,33,0.6)'; g.fillRect(398, 292, 468, 7);
  } });
  W3.mesh(w, new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshBasicMaterial({ map: cardTex, toneMapped: false }), { parent: card, pos: [0, 0.0312, 0], rot: W3.flat.up, cast: false, receive: false });
  W3.vis(card, tCard, tCardOut + 0.5);
  fromTo(card.position, tCard, { x: -4.4 }, { x: 0, duration: 0.7, ease: 'power3.out', immediateRender: true });
  to(card.position, tCardOut, { x: -4.4, duration: 0.5, ease: 'power2.in' });
  W3.label(w, { at: W3.anchor(card, [1.1, 0.02, 0]), dx: 34, dy: 0, align: 'l', cls: 'gloss', html: '<b>寻址</b><small>找到数据记在盘上的位置</small>', t0: tCard + 0.45, t1: tCardOut });

  // ── 支点立柱与尾杆（步进电机与音圈电机两套示意机构都靠它带动磁臂）──
  W3.mesh(w, new THREE.CylinderGeometry(cm(0.5), cm(0.62), cm(1.1), 24), W3.mat.metal(C.steelDark, { rough: 0.4 }), { parent: hd.group, pos: [cm(6.0), cm(0.75), 0] });
  W3.mesh(w, new THREE.CylinderGeometry(cm(0.42), cm(0.42), cm(0.16), 24), W3.mat.metal(C.steel, { rough: 0.25 }), { parent: arm, pos: [0, cm(0.03), 0] });
  const tTailIn = T('d14', '步进电机') - 0.75, tMechOut = Tend('d22') - 0.3;
  const tailGeo = new THREE.BoxGeometry(TAIL / S, cm(0.22), cm(0.3));
  tailGeo.translate(TAIL / S / 2, 0, 0);
  const tail = W3.mesh(w, tailGeo, W3.mat.metal('#c6cad1', { rough: 0.3, aniso: 0.5 }), { parent: arm, pos: [0, cm(-0.16), 0] });
  tail.scale.x = 0.001;
  P.key(tail.scale, 'x', [[tTailIn, 1, 0.45, 'out'], [tMechOut, 0.001, 0.35, 'io']]);
  W3.vis(tail, tTailIn, tMechOut + 0.35);

  // ── 步进电机（示意）：一个脉冲 → 转子转一步 → 丝杆推着尾杆走固定的一步 ──
  const tStpIn = T('d14', '步进电机') - 0.5, tStpOut = tD16 + 0.15;
  const stp = W3.group(w);
  const dark = W3.mat.plastic(C.shellDark, { rough: 0.55 });
  W3.mesh(w, new THREE.CylinderGeometry(0.3, 0.3, 0.62, 40), W3.mat.metal('#8f9195', { rough: 0.42, aniso: 0.4 }), { parent: stp, pos: [SCX, AY, -1.5], rot: [Math.PI / 2, 0, 0] });
  W3.mesh(w, W3.rbox(0.52, AY - 0.28, 0.5, 0.03, 2), dark, { parent: stp, pos: [SCX, (AY - 0.28) / 2, -1.5] });
  const capZ = -1.5 + 0.31 + 0.015;                    // 罐体前端面：转子指针盘
  W3.mesh(w, new THREE.CylinderGeometry(0.25, 0.25, 0.03, 40), W3.mat.paper(), { parent: stp, pos: [SCX, AY, capZ], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * D;
    W3.mesh(w, new THREE.BoxGeometry(0.05, 0.016, 0.006), W3.mat.flat(C.ink), { parent: stp, pos: [SCX + 0.21 * Math.cos(a), AY + 0.21 * Math.sin(a), capZ + 0.018], rot: [0, 0, a], cast: false, receive: false });
  }
  const ptr = W3.group(w, stp);
  ptr.position.set(SCX, AY, capZ + 0.024);
  W3.mesh(w, new THREE.BoxGeometry(0.2, 0.05, 0.016), W3.mat.plastic(C.accent, { rough: 0.4 }), { parent: ptr, pos: [0.11, 0, 0], cast: false });
  W3.mesh(w, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), W3.mat.flat(C.ink), { parent: ptr, rot: [Math.PI / 2, 0, 0], cast: false });
  // 丝杆：斜纹贴图，转起来条纹沿轴向移动
  const LS = 2.14, PITCH = 0.376, zS0 = -1.5 + 0.31;
  const screwTex = W3.tex.canvas(64, 512, (g, W, H) => {
    const im = g.createImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = (((x / W - (1 - y / H) * LS / PITCH) % 1) + 1) % 1, c = f < 0.5 ? [110, 114, 120] : [200, 203, 209], o = (y * W + x) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }, { repeat: [1, 1] });
  const screw = W3.mesh(w, new THREE.CylinderGeometry(0.045, 0.045, LS, 20, 1, true), new THREE.MeshPhysicalMaterial({ map: screwTex, metalness: 0.85, roughness: 0.4 }),
    { parent: stp, pos: [SCX, AY, zS0 + LS / 2], rot: [Math.PI / 2, 0, 0] });
  W3.mesh(w, W3.rbox(0.16, AY + 0.08, 0.1, 0.02, 2), dark, { parent: stp, pos: [SCX, (AY + 0.08) / 2, zS0 + LS - 0.02] });
  // 接线端子与导线：脉冲（强调色小发光块）沿导线跑到电机
  const TB = [5.2, 0.09, -1.6];
  W3.mesh(w, W3.rbox(0.5, 0.18, 0.32, 0.03, 2), dark, { parent: stp, pos: TB });
  for (const dz of [-0.08, 0.08]) W3.mesh(w, new THREE.CylinderGeometry(0.03, 0.03, 0.1, 12), W3.mat.gold(), { parent: stp, pos: [TB[0] - 0.29, 0.1, TB[2] + dz], rot: [0, 0, Math.PI / 2] });
  const wireCurve = new THREE.CatmullRomCurve3([[TB[0] - 0.3, 0.1, TB[2]], [4.4, 0.05, -1.62], [3.75, 0.06, -1.58], [3.4, 0.2, -1.52], [SCX + 0.3, AY - 0.05, -1.5]].map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  W3.mesh(w, new THREE.TubeGeometry(wireCurve, 48, 0.028, 8, false), W3.mat.rubber('#2a2c30'), { parent: stp });
  const pulse = W3.mesh(w, W3.rbox(0.12, 0.12, 0.12, 0.03, 2), W3.mat.glow(C.accent, 1.5), { parent: stp, cast: false, receive: false });
  const pulses = [p1, p2, p3, p4, p5];
  F((t) => {
    let u = -1;
    for (const tp of pulses) { const k = (t - (tp - 0.24)) / 0.24; if (k >= 0 && k <= 1) u = k; }
    pulse.visible = u >= 0;
    if (u >= 0) wireCurve.getPoint(u, pulse.position);
    const steps = (th(t) - TH0) / STEP;                // 走过的步数（连续值）：转子与丝杆每步转 60°
    ptr.rotation.z = steps * 60 * D;
    screw.rotation.y = steps * 60 * D;
  });
  const nut = W3.mesh(w, W3.rbox(0.2 / S, 0.15 / S, 0.24 / S, 0.02, 2), W3.mat.gold(), { parent: arm, pos: [TAIL / S, cm(-0.16), 0] });
  W3.pop(nut, tStpIn + 0.1, { from: 0.3, d: 0.4 });
  W3.vis(nut, tStpIn + 0.1, tStpOut + 0.2);
  W3.vis(stp, tStpIn, tStpOut + 0.6);
  W3.drop(stp, tStpIn, { h: 0.9, d: 0.5 });
  to(stp.position, tStpOut, { x: 3.6, duration: 0.55, ease: 'power2.in' });
  const labStp = W3.label(w, { at: [SCX, AY + 0.32, -1.5], dx: 84, dy: -52, align: 'l', html: '<b>步进电机</b><small>示意 · 早期 PC 硬盘</small>', t0: T('d14', '步进电机') - 0.1, t1: tD16 + 0.1 });
  leader({ at: [SCX + 0.27, AY + 0.12, -1.5], to: labStp, dx: -14, dy: 26, t0: T('d14', '步进电机') - 0.1, t1: tD16 + 0.1 });
  W3.label(w, { at: [4.3, 0.06, -1.6], dx: 0, dy: 54, align: 'c', html: '<span class="tag paper">脉冲</span>', t0: T('d14', '一个脉冲') - 0.3, t1: tD16 + 0.1 });
  const labSeek = W3.label(w, { at: [PIVX, PIVY + 0.2, 0], dx: -20, dy: -96, align: 'c', html: '<span class="tag">寻道</span>', t0: T('d15', '寻道') - 0.25, t1: tTop });
  leader({ at: [PIVX, PIVY + 0.1, 0], to: labSeek, dy: 24, t0: T('d15', '寻道') - 0.25, t1: tTop });

  // ── 音圈电机（示意）：永久磁铁 + 通电线圈；线圈直线移动，带着磁头臂走 ──
  const tVcmIn = T('d16', '音圈电机') - 0.45, tVcmOut = tMechOut, tMechLabOut = tTop;      // 机构上的标签在镜头抬到俯视时退场，机构本身留到 d22
  const vcm = W3.group(w);
  W3.mesh(w, W3.rbox(0.96, 0.12, 1.4, 0.03, 2), W3.mat.metal(C.steelDark, { rough: 0.5 }), { parent: vcm, pos: [3.15, 0.06, 0] });
  W3.mesh(w, W3.rbox(0.88, 0.18, 1.32, 0.03, 2), W3.mat.plastic('#2a2c30', { rough: 0.5, clearcoat: 0.3 }), { parent: vcm, pos: [3.15, 0.21, 0] });
  const magTex = W3.tex.canvas(344, 528, (g, W, H) => {
    g.fillStyle = '#2a2c30'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(243,240,232,0.4)'; g.fillRect(0, H / 2 - 2, W, 4);
    g.fillStyle = 'rgba(243,240,232,0.92)'; g.font = '700 92px "Inter"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('N', W * 0.84, H * 0.25); g.fillText('S', W * 0.84, H * 0.75);
  });
  W3.mesh(w, new THREE.PlaneGeometry(0.86, 1.3), new THREE.MeshBasicMaterial({ map: magTex, toneMapped: false }), { parent: vcm, pos: [3.15, 0.3015, 0], rot: W3.flat.up, cast: false, receive: false });
  W3.vis(vcm, tVcmIn, tVcmOut + 0.6);
  fromTo(vcm.position, tVcmIn, { x: 3.2 }, { x: 0, duration: 0.5, ease: 'power3.out', immediateRender: true });
  to(vcm.position, tVcmOut, { x: 3.4, duration: 0.55, ease: 'power2.in' });
  P.lit(vcm, [[tSweep - 0.1, T('d17', '带着') + 0.9]], { k: 0.5 });   // 磁铁推着线圈走的这一下，整块磁铁亮起来
  // 线圈：跑道形铜管，套在尾杆末端，随磁臂摆动在磁铁上方直线移动
  const coil = W3.group(w, arm);
  coil.position.set(TAIL / S, cm(-0.16), 0);
  coil.scale.setScalar(1 / S);
  const rc = 0.15, ca = 0.14, ccx = 0.12, loop = [];
  for (let i = 0; i <= 6; i++) loop.push([ccx - ca + 2 * ca * i / 6, 0, rc]);                                              // 前直边：电流朝 +X
  for (let i = 1; i < 12; i++) { const b = (90 - i * 15) * D; loop.push([ccx + ca + rc * Math.cos(b), 0, rc * Math.sin(b)]); }   // 右端
  for (let i = 0; i <= 6; i++) loop.push([ccx + ca - 2 * ca * i / 6, 0, -rc]);                                             // 后直边
  for (let i = 1; i < 12; i++) { const b = (-90 - i * 15) * D; loop.push([ccx - ca + rc * Math.cos(b), 0, rc * Math.sin(b)]); }  // 左端
  const coilCurve = new THREE.CatmullRomCurve3(loop.map((p) => new THREE.Vector3(p[0], p[1], p[2])), true);
  W3.mesh(w, new THREE.TubeGeometry(coilCurve, 120, 0.036, 10, true), W3.mat.metal(C.copper, { rough: 0.4, aniso: 0.5 }), { parent: coil });
  fromTo(coil.scale, tVcmIn + 0.25, { x: 0.3 / S, y: 0.3 / S, z: 0.3 / S }, { x: 1 / S, y: 1 / S, z: 1 / S, duration: 0.4, ease: 'back.out(1.8)', immediateRender: true });
  W3.vis(coil, tVcmIn + 0.25, tVcmOut + 0.6);
  // 线圈里的电流：沿绕组移动的强调色小发光块
  const cur = [0, 1, 2].map(() => W3.mesh(w, W3.rbox(0.085, 0.085, 0.085, 0.02, 2), W3.mat.glow(C.accent, 1.5), { parent: coil, cast: false, receive: false }));
  const tCurOff = tSweep + 2.4 + 0.3;
  F((t) => {
    const on = t >= tSweep && t < tCurOff + 0.3, k = clamp((tCurOff + 0.3 - t) / 0.3);
    for (let i = 0; i < 3; i++) {
      const m = cur[i];
      m.visible = on;
      if (!on) continue;
      coilCurve.getPointAt((((i / 3 + 0.36 * (t - tSweep)) % 1) + 1) % 1, m.position);
      m.scale.setScalar(k);
    }
  });
  // 磁场：N 极上方朝上、S 极上方朝下的小箭头
  const tField = T('d17', '磁场') - 0.25, fields = [];
  for (const x of [2.92, 3.22]) for (const z of [-0.48, -0.17, 0.17, 0.48]) {
    const ar = P.arrow(w, { parent: vcm, len: 0.3, r: 0.026, color: C.ink, pos: [x, 0.46, z], rot: [0, 0, (z < 0 ? 1 : -1) * Math.PI / 2] });
    W3.pop(ar, tField + fields.length * 0.03, { from: 0.2, d: 0.35 });
    fields.push(ar);
  }
  F((t) => { for (let i = 0; i < fields.length; i++) fields[i].visible = t >= tField + i * 0.03 && t < tVcmOut + 0.6; });
  const glVcm = P.gloss(w, { term: '音圈电机', at: W3.anchor(vcm, [3.58, 0.3, -0.66]), dx: 40, dy: -150, align: 'l', t0: T('d16', '音圈电机') - 0.1, t1: tMechLabOut,
    html: '示意 ·「音圈」就是扬声器里的线圈<br>通电后在磁场里受力' });
  leader({ at: W3.anchor(vcm, [3.5, 0.3, -0.6]), to: glVcm, dx: -12, dy: 50, t0: T('d16', '音圈电机') - 0.1, t1: tMechLabOut });
  W3.label(w, { at: [3.59, 0.3, 0.3], dx: 38, dy: -15, align: 'l', html: '<span class="tag paper">永久磁铁</span>', t0: T('d17', '磁场') - 0.2, t1: tMechLabOut });
  W3.label(w, { at: coil, dx: 30, dy: -94, align: 'c', html: '<span class="tag paper">线圈</span>', t0: T('d17', '线圈') - 0.2, t1: tMechLabOut });

  // ── 扬声器（示意）：同样的道理——线圈在磁隙里进出，纸盆跟着动 ──
  const spk = W3.group(w);
  spk.position.set(6.3, 0, -0.3);
  const tSpkIn = T('d16', '扬声器') - 0.35;
  const two = (o) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o });
  W3.mesh(w, new THREE.CylinderGeometry(0.34, 0.34, 0.16, 40), W3.mat.metal(C.steelDark, { rough: 0.45 }), { parent: spk, pos: [0, 0.08, 0] });
  W3.mesh(w, W3.lathe([[0.34, 0.16], [0.62, 0.34], [0.62, 0.4], [0.585, 0.4], [0.585, 0.345], [0.33, 0.17]], 48), two({ color: '#8f9195', metalness: 0.9, roughness: 0.45 }), { parent: spk });
  const cone = W3.group(w, spk);
  W3.mesh(w, W3.lathe([[0.15, 0.2], [0.58, 0.372]], 48), two({ color: '#3a3d42', roughness: 0.95, metalness: 0 }), { parent: cone });
  W3.mesh(w, new THREE.CylinderGeometry(0.15, 0.15, 0.16, 32, 1, true), two({ color: C.copper, metalness: 1, roughness: 0.4 }), { parent: cone, pos: [0, 0.25, 0] });
  W3.mesh(w, new THREE.SphereGeometry(0.115, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), W3.mat.plastic('#2a2c30', { rough: 0.5 }), { parent: cone, pos: [0, 0.3, 0] });
  const scur = [0, 1].map(() => W3.mesh(w, W3.rbox(0.07, 0.07, 0.07, 0.02, 2), W3.mat.glow(C.accent, 1.5), { parent: cone, cast: false, receive: false }));
  F((t) => {
    const x = t - tSpkIn, ph = 2 * Math.PI * 0.9 * x;                 // 低频正弦：纸盆起伏，电流来回
    cone.position.y = 0.045 * clamp((x - 0.45) / 0.5) * Math.sin(ph);
    for (let i = 0; i < 2; i++) { const a = i * Math.PI + 1.3 * Math.sin(ph); scur[i].position.set(0.168 * Math.cos(a), 0.27, 0.168 * Math.sin(a)); }
  });
  W3.vis(spk, tSpkIn, tVcmOut + 0.6);
  W3.drop(spk, tSpkIn, { h: 1.2, d: 0.55 });
  to(spk.position, tVcmOut, { x: 10.5, duration: 0.55, ease: 'power2.in' });
  W3.label(w, { at: [6.92, 0.3, -0.3], dx: 34, dy: 0, align: 'l', html: '<span class="tag paper">扬声器 · 示意</span>', t0: tSpkIn + 0.55, t1: tMechLabOut });

  // 「寻道」：这一位所在的那一圈磁道亮起来；d22「寻道加上旋转延迟」时，先亮这一圈，再亮那半圈
  const trkMat = new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const trk = W3.mesh(w, W3.ring(R_BIT - 0.12, R_BIT + 0.05, 120), trkMat, { pos: [PCX, PY + 0.003, 0], rot: W3.flat.up, cast: false, receive: false });
  P.key(trkMat, 'opacity', [[T('d15', '寻道') - 0.25, 0.72, 0.35], [tD16 - 0.1, 0, 0.35], [T('d22', '寻道') - 0.05, 0.72, 0.35], [tOut, 0, 0.3]]);
  F(() => { trk.visible = trkMat.opacity > 0.004; });

  // ── 旋转延迟：这一位从起点转到磁头，画出走过的那半圈（不随盘转）──
  const NS = 72, secPos = new Float32Array((NS + 1) * 6), secIdx = [];
  for (let i = 0; i < NS; i++) { const a = i * 2; secIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const secGeo = new THREE.BufferGeometry();
  secGeo.setAttribute('position', new THREE.BufferAttribute(secPos, 3));
  secGeo.setIndex(secIdx);
  const sector = W3.mesh(w, secGeo, new THREE.MeshBasicMaterial({ color: C.accent, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), { cast: false, receive: false });
  sector.frustumCulled = false;
  // 「平均是转半圈」：走过的那一圈边往里铺满半个盘面；说到 3600 转收回来，说到 8.3 毫秒再铺开；d22 只在说到「旋转延迟」时铺开
  const pie = { v: 0 };
  P.key(pie, 'v', [[T('d20', '转半圈') - 0.3, 1, 0.5], [T('d21') + 0.05, 0, 0.4], [T('d21', '8.3') - 0.3, 1, 0.5], [T('d22') - 0.1, 0, 0.4], [T('d22', '旋转') - 0.1, 1, 0.5]]);
  F((t) => {
    const k = clamp((ang(t) - ang(tA)) / 180), rIn = lerp(R_BIT - 0.085, 0.42, pie.v);
    sector.visible = k > 0.002 && t < tOut + 0.3;
    if (!sector.visible) return;
    for (let i = 0; i <= NS; i++) {
      const a = (A_START - 180 * k * i / NS) * D, c = Math.cos(a), sn = Math.sin(a), o = i * 6, y = PY + 0.006;
      secPos[o] = PCX + rIn * c; secPos[o + 1] = y; secPos[o + 2] = rIn * sn;
      secPos[o + 3] = PCX + (R_BIT + 0.085) * c; secPos[o + 4] = y; secPos[o + 5] = (R_BIT + 0.085) * sn;
    }
    secGeo.attributes.position.needsUpdate = true;
  });
  to(sector.material, tOut, { opacity: 0, duration: 0.3 });
  const secA = [PCX + R_BIT * Math.cos(135 * D), PY, R_BIT * Math.sin(135 * D)], secB = [PCX + R_BIT * Math.cos(A_START * D), PY, R_BIT * Math.sin(A_START * D)];      // 扇形的 135° 点（注解引线）与起点（「平均」标签）
  const glRot = P.gloss(w, { term: '旋转延迟', at: secA, dx: 0, dy: 190, align: 'l', t0: T('d20', '叫') - 0.25, t1: tLabOut, html: '磁头已到位，等目标数据转到磁头下' });
  leader({ at: secA, to: glRot, dy: -50, t0: T('d20', '叫') - 0.25, t1: tLabOut });
  // 「平均」标签放在盘面左后方的空处（扇形起点的右上方），不压扇形、这一位的标签和主轴
  const labHalf = W3.label(w, { at: secB, dx: 148, dy: -10, align: 'c', html: '<span class="tag paper">平均：转半圈</span>', t0: T('d20', '转半圈') - 0.3, t1: tLabOut });
  leader({ at: secB, to: labHalf, t0: T('d20', '转半圈') - 0.3, t1: tLabOut });

  // ── 时间尺面板：同一把尺（0–120 毫秒）上比三段时间 ──
  const tPan = tD15 - 0.3;
  const panel = h('div', 'abs panel', root);
  px(panel, 1120, 580, 740, 360);
  const X0 = 230, PX = 3.5, ROW = [72, 148, 224];      // 条的起点、比例（像素/毫秒）、三行的顶边
  const unit = h('div', 'abs lab3-in tick', panel, '毫秒'); px(unit, 28, 22);
  for (let i = 0; i <= 6; i++) {
    const x = X0 + i * 20 * PX;
    if (i % 2 === 0) { const tk = h('div', 'abs lab3-in tick major', panel, String(i * 20)); px(tk, x - 30, 22, 60); tk.style.textAlign = 'center'; }   // 只标 0 / 40 / 80 / 120；刻度线仍每 20 毫秒一条
    const gl = h('div', 'abs', panel); px(gl, x - 0.5, 58, 1, 234); gl.style.background = 'rgba(27,29,33,0.12)';
  }
  const row = (i, name, sub, val, t0, tVal) => {
    const g = h('div', 'abs', panel); px(g, 0, ROW[i], 740, 70);
    const nm = h('div', 'abs lab3-in barlab', g, name + '<small>' + sub + '</small>'); px(nm, 28, 0);
    const vl = h('div', 'abs lab3-in tick major', g, val); px(vl, X0, 0);
    show(g, t0, { y: 10, d: 0.4 });
    if (tVal != null) show(vl, tVal, { y: 0, d: 0.3 });
    return { g, vl };
  };
  const bar = (parent, x, y, color) => { const b = h('div', 'abs', parent); px(b, x, y, 0, 16); b.style.background = color; b.style.borderRadius = '3px'; return b; };
  const r1 = row(0, '步进电机', '早期 PC 硬盘', '80–120 毫秒', tPan);
  const b1a = bar(r1.g, X0, 42, 'var(--ink)'), b1b = bar(r1.g, X0 + 80 * PX, 42, 'rgba(27,29,33,0.38)');
  fromTo(b1a, tD15 + 0.1, { width: 0 }, { width: 80 * PX, duration: T('d15', '80') - tD15 - 0.1, ease: 'none', immediateRender: true });
  fromTo(b1b, T('d15', '80') + 0.05, { width: 0 }, { width: 40 * PX, duration: T('d15', '120') - T('d15', '80') - 0.05, ease: 'none', immediateRender: true });
  const tR2 = T('d18', '降到') - 0.1;
  const r2 = row(1, '音圈电机', '1980 年代', '约 20 毫秒', tR2);
  const b2 = bar(r2.g, X0, 42, 'var(--ink)');
  fromTo(b2, tR2, { width: 0 }, { width: 20 * PX, duration: T('d18', '20') - tR2, ease: 'none', immediateRender: true });
  const tR3 = T('d21', '3600') - 0.3, tB3 = T('d21', '8.3') - 0.45, tJoin = T('d22', '加上') - 0.1;
  const r3 = row(2, '旋转延迟', '3600 转/分', '平均 8.3 毫秒', tR3, tB3);
  const b3g = bar(r3.g, X0, 42, 'transparent'); b3g.style.border = '1.5px dashed rgba(27,29,33,0.35)';
  const b3 = bar(panel, X0, ROW[2] + 42, 'var(--accent)');
  fromTo(b3, tB3, { width: 0 }, { width: 8.3 * PX, duration: 0.45, ease: 'none', immediateRender: true });
  to(b3, tJoin, { x: 20 * PX, y: ROW[1] - ROW[2], duration: 0.6, ease: 'power3.inOut' });     // d22：接到音圈电机那一段后面
  show(b3g, tJoin, { y: 0, d: 0.3 });
  const br = h('div', 'abs', panel); px(br, X0 + 28.3 * PX + 8, ROW[1] + 49, 78, 2);       // 一条细引线：从接好的两段条引到右边的名字
  br.style.background = 'var(--ink)';
  const brT = h('div', 'abs lab3-in barlab', panel, '一次随机访问<small>传输另计</small>'); px(brT, X0 + 28.3 * PX + 98, ROW[1] + 14);
  show(br, tJoin + 0.3, { y: 0, d: 0.3 }); show(brT, tJoin + 0.3, { y: 0, d: 0.4 });
  const src = h('div', 'abs lab3-in credit', panel, '数据：维基百科'); px(src, 512, 300, 200); src.style.textAlign = 'right';
  show(panel, tPan, { y: 18, d: 0.5 });
  hide(panel, tOut);

  // ── 走带机构（示意）：带子只能顺序走；目标数据从左盘一路走到读磁头 ──
  const TS = 1.42, TP = [8.6, 0, 0.2];
  const tr = W3.props.transport(w, { tape: '#c6c2b8' });      // 带子与第 01、02 章是同一条：镀镍的磷青铜
  tr.group.scale.setScalar(TS);
  tr.group.position.set(TP[0], TP[1], TP[2]);
  W3.vis(tr.group, tMove2);
  fromTo(tr.group.position, tMove2, { x: TP[0] + 9 }, { x: TP[0], duration: 1.9, ease: 'power3.inOut', immediateRender: true });
  // d26：说到磁带，走带机构亮；说到硬盘，硬盘亮
  P.lit(tr.parts.plate, [[tD26 + 0.15, T('d26', '硬盘') - 0.1]], { k: 0.2, color: '#ffb27a' });
  P.lit([hd.parts.base || hd.group], [[T('d26', '硬盘') - 0.1, s.end + 1]], { k: 0.3 });
  const TAPE = [[-10, -0.9], [-6.2, 2.4], [-4.4, 4.5], [5.4, 4.5], [6.5, 4.5], [10, -0.9]];      // 带子路径（厘米，机构自身坐标）
  const segLen = [], cum = [0];
  for (let i = 0; i < TAPE.length - 1; i++) { const l = Math.hypot(TAPE[i + 1][0] - TAPE[i][0], TAPE[i + 1][1] - TAPE[i][1]); segLen.push(l); cum.push(cum[i] + l); }
  const TOT = cum[cum.length - 1];
  const tapeDir = (j) => [(TAPE[j + 1][0] - TAPE[j][0]) / segLen[j], (TAPE[j + 1][1] - TAPE[j][1]) / segLen[j]];
  const tapeAt = (s0) => {
    const s = ((s0 % TOT) + TOT) % TOT;
    let i = 0;
    while (i < segLen.length - 1 && s > cum[i + 1]) i++;
    const k = (s - cum[i]) / segLen[i], a = TAPE[i], b = TAPE[i + 1], BL = 0.45;
    let d = tapeDir(i);
    const d0 = s - cum[i], d1 = cum[i + 1] - s;
    if (d0 < BL && i > 0) { const p = tapeDir(i - 1), m = 0.5 - 0.5 * d0 / BL; d = [d[0] + (p[0] - d[0]) * m, d[1] + (p[1] - d[1]) * m]; }
    else if (d1 < BL && i < segLen.length - 1) { const n = tapeDir(i + 1), m = 0.5 - 0.5 * d1 / BL; d = [d[0] + (n[0] - d[0]) * m, d[1] + (n[1] - d[1]) * m]; }
    const dl = Math.hypot(d[0], d[1]);
    return { s, x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, dx: d[0] / dl, dz: d[1] / dl };
  };
  const NB = 9, S0 = 3.0, S_HEAD = cum[2] + (2.7 + 4.4);                 // 九个数据块；读磁头在带子路径上的位置
  const tTape = T('d23', '只能') - 0.15, tRead = Tend('d24') - 0.3, RAMP_T = 0.6;
  const VT = (S_HEAD - S0) / (tRead - tTape - RAMP_T / 2);               // 带速（厘米/秒）：目标块在 d24 说完前到读磁头
  const tapeS = (t) => { const x = Math.min(t, tRead) - tTape; return x <= 0 ? 0 : x < RAMP_T ? VT * x * x / (2 * RAMP_T) : VT * (x - RAMP_T / 2); };   // 目标块到了读磁头，带子就停
  const blocks = [];
  for (let i = 0; i < NB; i++) {
    const m = new THREE.MeshPhysicalMaterial({ color: i === 0 ? C.accent : C.ink, roughness: 0.6, transparent: true });   // 目标块强调色，其余墨色（带子是浅色的）
    blocks.push(W3.mesh(w, new THREE.BoxGeometry(cm(i === 0 ? 2.2 : 1.9), cm(i === 0 ? 1.27 : 1.1), cm(0.05)), m, { parent: tr.group, cast: false }));
  }
  F((t) => {
    const S1 = tapeS(t);
    for (let i = 0; i < NB; i++) {
      const q = tapeAt(S0 + i * TOT / NB + S1), b = blocks[i];
      const edge = Math.max(0, Math.min(1, q.s / 1.4, (TOT - q.s) / 1.4));      // 从左盘卷出来、绕回右盘时淡入淡出
      const past = i === 0 ? 0 : clamp((q.s - S_HEAD - 0.1) / 0.6);             // 过了读磁头的变暗
      b.material.opacity = edge * (1 - 0.6 * past);
      b.position.set(cm(q.x - q.dz * 0.045), cm(2.5), cm(q.z + q.dx * 0.045));
      b.rotation.y = Math.atan2(-q.dz, q.dx);
    }
    tr.parts.reelL.rotation.y = S1 / 1.42;
    tr.parts.reelR.rotation.y = S1 / 1.42;
  });
  const toWorld = (x, y, z) => [TP[0] + cm(x) * TS, cm(y) * TS, TP[2] + cm(z) * TS];
  const headW = toWorld(2.7, 2.5, 4.5);
  P.pulse(w, headW, tRead, { r0: 0.08, r1: 0.55, d: 0.8, upright: true });
  const targetAt = (t) => { const q = tapeAt(S0 + tapeS(t)); return toWorld(q.x, 2.5, q.z); };
  W3.label(w, { at: targetAt, dx: 0, dy: 60, align: 'c', html: '<span class="tag accent">目标数据</span>', t0: tTape + 0.1, t1: tD26 - 0.3 });
  const labHead = W3.label(w, { at: toWorld(2.7, 4.4, 2.9), dx: 0, dy: -44, align: 'c', html: '<span class="tag paper">读磁头</span>', t0: T('d23') + 1.3, t1: tD26 - 0.3 });
  leader({ at: toWorld(2.7, 4.2, 2.9), to: labHead, dy: 22, t0: T('d23') + 1.3, t1: tD26 - 0.3 });
  W3.label(w, { at: toWorld(-17, 0, 8), dx: 16, dy: 44, align: 'l', html: '<span class="tag paper">走带机构 · 示意</span>', t0: T('d23') + 1.5, t1: tD26 - 0.3 });
  W3.label(w, { at: toWorld(0, 0, -8), dx: 0, dy: -126, align: 'c', html: '<span class="tag">顺序读</span>', t0: tD26 + 0.2 });
  W3.label(w, { at: [0, 0.884, -1.734], dx: 0, dy: -74, align: 'c', html: '<span class="tag">随机读</span>', t0: T('d26', '硬盘') - 0.1 });

  // ── 镜头：只在站与站之间移动 ──
  const A0 = { pos: [-0.1, 9.36, 7.68], look: [-0.1, 0.3, 0.6], fov: 30 };      // 硬盘居中
  const A = { pos: [2.73, 10.86, 8.55], look: [2.73, 0.3, 0.3], fov: 30 };       // 机构在右上、时间尺在右下
  const TOP = { pos: [2.73, 13.506, 2.629], look: [2.73, 0.3, 0.3], fov: 30 };     // 俯视：这一位转过前壁不被挡，整半圈都看得见
  const E = { pos: [5.5, 12.32, 16.13], look: [5.5, 0.5, 1.0], fov: 30 };        // 硬盘与走带机构并排
  W3.cam(w, s.start, A0, [[tMove1, A, 1.4], [tTop, TOP, 1.2], [tMove2, E, 1.9]]);

  // ── 音效：只给有含义的关键动作 ──
  sfx('pop', T('d1', '寻址') - 0.15, { g: 0.8 });          // 寻址
  sfx('thud', T('d14', '步进电机') - 0.35, { g: 0.8 });     // 步进电机落下
  sfx('tick', T('d14', '一个脉冲'), { g: 0.9 });            // 一个脉冲走一步
  sfx('drive', p3, { g: 0.7 });                             // 步进寻道
  sfx('pop', T('d16', '音圈电机') - 0.2, { g: 0.8 });       // 音圈电机注解
  sfx('drive', T('d17', '推着'), { g: 0.7 });               // 音圈带着磁臂走
  sfx('chime', tArr, { g: 0.9 });                           // 这一位转到了磁头
  sfx('pop', T('d20', '叫') - 0.25, { g: 0.8 });            // 旋转延迟注解
  sfx('drive', tTape + 0.05, { g: 0.6 });                   // 带子起走
  sfx('chime', tRead, { g: 0.9 });                          // 目标数据到读磁头
  sfx('blip', tJump + 0.05, { g: 0.8 });                    // 磁臂直接跳到目标
});
