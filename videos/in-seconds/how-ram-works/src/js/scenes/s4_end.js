// 第 05 场（110.25–120.75 s）：收束总结 —— 活的三层存储实时数据流工作台（pulsing CPU ALU ⇄ 高频金脉冲 ⇄ 实时刷新迷你矩阵 DRAM 工作台 ⇄ 慢速大块磁盘搬运）
scene('end', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 16;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);

  const head = txt(world, 't-3 silk', '全片总结：为什么电脑离不开<span class="gold">内存</span>', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ── 左卡：CPU 片内缓存 · SRAM（内置真实 LGA CPU 封装 + 2×2 高频运算脉冲核！）──
  svg('rect', { x: 84, y: 242, width: 444, height: 416, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);
  svg('rect', { x: 84, y: 242, width: 444, height: 62, fill: C.board }, ov);
  const lHdr = txt(world, 'sans silk', 'CPU 缓存 · SRAM', 84, 256);
  lHdr.style.cssText += ';width:444px;text-align:center;font-size:28px;font-weight:800;';
  txt(world, 'inter silk', '1.6 纳秒', 110, 332).style.cssText += ';font-size:50px;font-weight:900;';
  // 真实切角 LGA CPU 芯片封装（内置 2×2 高频脉动核心）
  buildCpuPackage(ov, 356, 314, 146, 112, { padStep: 18 });
  const cpuAlus = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      cpuAlus.push(svg('rect', { x: 386 + c * 46, y: 344 + r * 28, width: 38, height: 22, fill: C.board, stroke: C.gold, 'stroke-width': 1.5 }, ov));
    }
  }
  txt(world, 'sans muted', '每比特 6 晶体管 · 无需补电', 110, 442).style.fontSize = '26px';
  txt(world, 'sans silk', '速度最快，但太贵太大', 110, 496).style.cssText += ';font-size:28px;font-weight:700;';
  txt(world, 'sans muted', '容量：仅几十 MB', 110, 574).style.cssText += ';font-size:28px;font-weight:700;';

  // ── 中间主角卡：DRAM 主内存工作台（内置真实 JEDEC DDR5 288 针 UDIMM 内存条轮廓 + 实时芯片刷新波！）──
  svg('rect', { x: 632, y: 204, width: 656, height: 492, fill: C.deep, stroke: C.gold, 'stroke-width': 3.5 }, ov);
  svg('rect', { x: 632, y: 204, width: 656, height: 70, fill: C.gold }, ov);
  const mHdr = txt(world, 'sans deep', '主内存 · DRAM 高速工作台', 632, 218);
  mHdr.style.cssText += ';width:656px;text-align:center;font-size:34px;font-weight:900;';
  const mNum = txt(world, 'inter gold', '129 纳秒 · 29 GB/s', 632, 282);
  mNum.style.cssText += ';width:656px;text-align:center;font-size:44px;font-weight:900;';

  // 实物比例 DDR5 UDIMM 内存条（含防呆缺口、288 针金手指、8 颗动态刷新颗粒）
  const endDimm = buildDimmSVG(ov, 752, 344, 0.25, { cutIdx: 2 });

  const p1 = txt(world, 'sans silk', '① 存：1 开关 + 1 电容 → 装几十 GB', 666, 434);
  p1.style.cssText += ';font-size:28px;font-weight:800;';
  const p2 = txt(world, 'sans gold', '② 快：坐标直达 + 行缓存并行 → 纳秒级', 666, 494);
  p2.style.cssText += ';font-size:28px;font-weight:800;';
  const p3 = txt(world, 'sans silk', '③ 代价：须定期补电，断电即清空', 666, 554);
  p3.style.cssText += ';font-size:28px;font-weight:800;border-left:4px solid #D95B38;padding-left:12px;';
  const pCap = txt(world, 'sans muted', '速度、容量与成本之间的主力工作台', 666, 630);
  pCap.style.fontSize = '25px';

  // ── 右卡：永久仓库 SSD / HDD（内置 M.2 2280 NVMe 固态硬盘 + 3.5 寸机械硬盘双形态！）──
  svg('rect', { x: 1392, y: 242, width: 444, height: 416, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);
  svg('rect', { x: 1392, y: 242, width: 444, height: 62, fill: C.board }, ov);
  const rHdr = txt(world, 'sans silk', '永久仓库 · 固态 / 机械硬盘', 1392, 256);
  rHdr.style.cssText += ';width:444px;text-align:center;font-size:27px;font-weight:800;';
  txt(world, 'sans silk', '慢近千倍起', 1420, 332).style.cssText += ';font-size:48px;font-weight:900;';
  svg('rect', { x: 1420, y: 398, width: 236, height: 5, fill: C.warn }, ov);
  // 上方：迷你 M.2 2280 NVMe SSD（含左 M-key 金手指与右半圆螺丝槽）
  const endSsdWrap = svg('g', { transform: 'translate(1674,316) scale(0.24)' }, ov);
  buildM2Ssd(endSsdWrap, 0, 0, 564, 138);
  // 下方：等比微缩 3.5 寸机械硬盘腔体 + 盘片旋转 + 锥形寻道臂（420×214 × 0.31 = 130×66）
  const endHddWrap = svg('g', { transform: 'translate(1676,358) scale(0.31)' }, ov);
  const endHdd = buildHddChassis(endHddWrap, 0, 0, 420, 214, 146, 107, 84);

  txt(world, 'sans muted', '断电数据不丢 · 单位成本最低', 1420, 442).style.fontSize = '26px';
  txt(world, 'sans silk', '但延迟高出几百到几万倍', 1420, 496).style.cssText += ';font-size:28px;font-weight:700;';
  txt(world, 'sans muted', '容量：TB 级（数千 GB）', 1420, 574).style.cssText += ';font-size:28px;font-weight:700;';

  // 两侧双向铜箔数据桥（左：3 组高频金色短脉冲；右：单个慢速块传输）
  svg('line', { x1: 528, y1: 416, x2: 632, y2: 416, stroke: C.gold, 'stroke-width': 4 }, ov);
  svg('line', { x1: 528, y1: 472, x2: 632, y2: 472, stroke: C.gold, 'stroke-width': 4 }, ov);
  const pulseLTop = [0, 1].map(() => svg('rect', { x: 530, y: 408, width: 24, height: 16, fill: C.silk }, ov));
  const pulseLBot = [0, 1].map(() => svg('rect', { x: 604, y: 464, width: 24, height: 16, fill: C.gold }, ov));

  svg('line', { x1: 1288, y1: 416, x2: 1392, y2: 416, stroke: C.bdr, 'stroke-width': 4 }, ov);
  svg('line', { x1: 1288, y1: 472, x2: 1392, y2: 472, stroke: C.bdr, 'stroke-width': 4 }, ov);
  const pulseR1 = svg('rect', { x: 1294, y: 408, width: 32, height: 16, fill: C.warn }, ov);
  const pulseR2 = svg('rect', { x: 1356, y: 464, width: 32, height: 16, fill: C.muted }, ov);

  // 底部工程总结横幅
  const foot = blk(world, 'box-deep', 84, 734, 1752, 164);
  foot.style.borderLeft = `6px solid ${C.gold}`;
  const f1 = txt(world, 'sans gold', '内存 = 用「断电即失」换来的 CPU 与硬盘间高速工作台', 120, 756);
  f1.style.cssText += ';font-size:38px;font-weight:900;';
  const f2 = txt(world, 'sans silk', '极简单元换容量（几十 GB） · 坐标直达与并行换速度', 120, 824);
  f2.style.cssText += ';font-size:30px;font-weight:600;';

  show(p1, T('e1', '极') - 0.1, { d: 0.32, x: -18 });
  sfx('blip', T('e1', '极'), { g: 0.62, p: -0.2 });
  show(p2, T('e1', '坐') - 0.1, { d: 0.32, x: -18 });
  sfx('pop', T('e1', '坐'), { g: 0.65, p: 0 });
  sfx('chime', T('e1', '纳'), { g: 0.58, p: 0.25 });
  show(p3, T('e2', '断') - 0.1, { d: 0.32, x: -18 });
  sfx('error', T('e2', '断'), { g: 0.5, p: 0 });
  show([foot, f1, f2], T('e1', '纳') - 0.15, { d: 0.4, y: 16 });
  sfx('thud', T('e2', '高'), { g: 0.72, p: 0 });

  // 连续平滑双向物理数据流动画（无高频闪烁）
  F((t) => {
    const dt = Math.max(0, t - s.start);
    // CPU ALU 核平滑呼吸脉动（避免 8Hz 硬频闪）
    cpuAlus.forEach((a, i) => {
      const glow = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(dt * 3.0 - i * 1.4));
      a.setAttribute('fill', C.gold);
      a.setAttribute('opacity', glow.toFixed(2));
    });
    // 迷你 DDR5 UDIMM 内存颗粒温和刷新扫波 + 金手指顺滑扫光
    const refIdx = Math.floor(dt * 2.4) % 8;
    endDimm.chips.forEach((ch, i) => {
      ch.rect.setAttribute('stroke', i === refIdx ? C.silk : (i === 2 ? C.gold : C.bdr));
    });
    const pinWave = (dt * 24) % endDimm.pins.length;
    endDimm.pins.forEach((p, idx) => {
      p.setAttribute('fill', Math.abs(idx - pinWave) < 6 ? C.silk : C.gold);
    });
    // 迷你 3.5 寸机械硬盘盘片慢转 + 摆臂轻摆
    endHdd.platterG.setAttribute('transform', `rotate(${((dt * 95) % 360).toFixed(1)} 146 107)`);
    endHdd.armG.setAttribute('transform', `rotate(${(Math.sin(dt * 2.2) * 7).toFixed(1)} ${endHdd.pivotX.toFixed(1)} ${endHdd.pivotY.toFixed(1)})`);
    // 高速 CPU⇄DRAM 双脉冲 vs 慢速 DRAM⇄硬盘单脉冲（两端淡入淡出）
    pulseLTop.forEach((p, i) => {
      const u = (dt * 1.25 + i * 0.5) % 1;
      p.setAttribute('x', (530 + u * 74).toFixed(1));
      p.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 3.0, 0, 1).toFixed(2));
    });
    pulseLBot.forEach((p, i) => {
      const u = (dt * 1.25 + i * 0.5 + 0.25) % 1;
      p.setAttribute('x', (604 - u * 74).toFixed(1));
      p.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 3.0, 0, 1).toFixed(2));
    });
    const kSlow = (dt * 0.28) % 1;
    const opSlow = clamp(Math.sin(kSlow * Math.PI) * 3.0, 0, 1).toFixed(2);
    pulseR1.setAttribute('x', (1290 + kSlow * 66).toFixed(1));
    pulseR1.setAttribute('opacity', opSlow);
    pulseR2.setAttribute('x', (1356 - kSlow * 66).toFixed(1));
    pulseR2.setAttribute('opacity', opSlow);
  });
});
