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

  const head = txt(world, 't-3 silk', '三层存储分工：为什么电脑离不开<span class="gold">内存</span>', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ── 左卡：CPU 片内缓存 · SRAM（内置真实 LGA CPU 封装 + 2×2 高频运算脉冲核！）──
  svg('rect', { x: 84, y: 242, width: 444, height: 416, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);
  svg('rect', { x: 84, y: 242, width: 444, height: 62, fill: C.board }, ov);
  const lHdr = txt(world, 'mono silk', 'CPU 片内缓存 · SRAM', 84, 256);
  lHdr.style.cssText += ';width:444px;text-align:center;font-size:28px;font-weight:800;';
  txt(world, 'inter silk', '1.6 ns', 116, 328).style.cssText += ';font-size:60px;font-weight:900;';
  // 真实切角 LGA CPU 芯片封装（内置 2×2 高频脉动核心）
  buildCpuPackage(ov, 356, 314, 146, 112, { padStep: 18 });
  const cpuAlus = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      cpuAlus.push(svg('rect', { x: 386 + c * 46, y: 344 + r * 28, width: 38, height: 22, fill: C.board, stroke: C.gold, 'stroke-width': 1.5 }, ov));
    }
  }
  txt(world, 'sans muted', '每比特 6 晶体管 · 无需刷新', 116, 442).style.fontSize = '26px';
  txt(world, 'sans silk', '极速，但太贵太大', 116, 496).style.cssText += ';font-size:28px;font-weight:700;';
  txt(world, 'mono muted', '容量：几十 MB', 116, 574).style.cssText += ';font-size:28px;font-weight:700;';

  // ── 中间主角卡：DRAM 主内存工作台（内置真实 JEDEC DDR5 288 针 UDIMM 内存条轮廓 + 实时芯片刷新波！）──
  svg('rect', { x: 632, y: 204, width: 656, height: 492, fill: C.deep, stroke: C.gold, 'stroke-width': 3.5 }, ov);
  svg('rect', { x: 632, y: 204, width: 656, height: 70, fill: C.gold }, ov);
  const mHdr = txt(world, 'sans deep', '主内存 · DRAM 高速工作台', 632, 218);
  mHdr.style.cssText += ';width:656px;text-align:center;font-size:34px;font-weight:900;';
  const mNum = txt(world, 'inter gold', '129 ns  ·  29 GB/s', 632, 282);
  mNum.style.cssText += ';width:656px;text-align:center;font-size:48px;font-weight:900;';

  // 实物比例 DDR5 UDIMM 内存条（含防呆缺口、288 针金手指、8 颗动态刷新颗粒）
  const endDimm = buildDimmSVG(ov, 752, 344, 0.25, { cutIdx: 2 });

  const p1 = txt(world, 'sans silk', '① 1T1C 小单元 → 换来几十 GB 大容量', 672, 434);
  p1.style.cssText += ';font-size:29px;font-weight:800;';
  const p2 = txt(world, 'sans gold', '② 行列直达 + 64 位 DDR → 换来纳秒速度', 672, 494);
  p2.style.cssText += ';font-size:29px;font-weight:800;';
  const p3 = txt(world, 'sans silk', '③ 代价：每 32 ms 补电，断电即失', 672, 554);
  p3.style.cssText += ';font-size:29px;font-weight:800;border-left:4px solid #D95B38;padding-left:12px;';
  const pCap = txt(world, 'mono muted', '本机实测 · DDR5-5600 · 16–64 GB 主力层', 672, 630);
  pCap.style.fontSize = '25px';

  // ── 右卡：永久仓库 SSD / HDD（内置 M.2 2280 NVMe 固态硬盘 + 3.5 寸机械硬盘双形态！）──
  svg('rect', { x: 1392, y: 242, width: 444, height: 416, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);
  svg('rect', { x: 1392, y: 242, width: 444, height: 62, fill: C.board }, ov);
  const rHdr = txt(world, 'mono silk', '永久仓库 · SSD / 硬盘', 1392, 256);
  rHdr.style.cssText += ';width:444px;text-align:center;font-size:28px;font-weight:800;';
  txt(world, 'inter silk', '112 µs+', 1424, 328).style.cssText += ';font-size:58px;font-weight:900;';
  svg('rect', { x: 1424, y: 398, width: 224, height: 5, fill: C.warn }, ov);
  // 上方：迷你 M.2 2280 NVMe SSD（含左 M-key 金手指与右半圆螺丝槽）
  const endSsdWrap = svg('g', { transform: 'translate(1674,316) scale(0.24)' }, ov);
  buildM2Ssd(endSsdWrap, 0, 0, 564, 138);
  // 下方：等比微缩 3.5 寸机械硬盘腔体 + 盘片旋转 + 锥形寻道臂（420×214 × 0.31 = 130×66）
  const endHddWrap = svg('g', { transform: 'translate(1676,358) scale(0.31)' }, ov);
  const endHdd = buildHddChassis(endHddWrap, 0, 0, 420, 214, 146, 107, 84);

  txt(world, 'sans muted', '断电不丢数据 · 成本最低', 1424, 442).style.fontSize = '26px';
  txt(world, 'sans silk', '慢近千倍至数万倍', 1424, 496).style.cssText += ';font-size:28px;font-weight:700;';
  txt(world, 'mono muted', '容量：TB 级', 1424, 574).style.cssText += ';font-size:28px;font-weight:700;';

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
  const f1 = txt(world, 'sans gold', '1T1C 小单元  ×  行列直达  ×  64 位 DDR 并行', 120, 756);
  f1.style.cssText += ';font-size:38px;font-weight:900;';
  const f2 = txt(world, 'sans silk', '速度、容量与成本之间的硬件工程最优解', 120, 824);
  f2.style.cssText += ';font-size:30px;font-weight:600;';

  show(p1, T('e1', '小') - 0.1, { d: 0.32, x: -18 });
  sfx('blip', T('e1', '小'), { g: 0.62, p: -0.2 });
  show(p2, T('e1', '航') - 0.1, { d: 0.32, x: -18 });
  sfx('pop', T('e1', '航'), { g: 0.65, p: 0 });
  sfx('chime', T('e1', '纳'), { g: 0.58, p: 0.25 });
  show(p3, T('e2', '断') - 0.1, { d: 0.32, x: -18 });
  sfx('error', T('e2', '断'), { g: 0.5, p: 0 });
  show([foot, f1, f2], T('e1', '纳') - 0.15, { d: 0.4, y: 16 });
  sfx('thud', T('e2', '高'), { g: 0.72, p: 0 });

  // 连续双向物理数据流动画
  F((t) => {
    const dt = Math.max(0, t - s.start);
    // CPU ALU 核高频闪烁
    const aluIdx = Math.floor(dt * 8) % 4;
    cpuAlus.forEach((a, i) => a.setAttribute('fill', i === aluIdx ? C.gold : C.board));
    // 迷你 DDR5 UDIMM 内存颗粒刷新扫波 + 金手指通电扫光
    const refIdx = Math.floor(dt * 6) % 8;
    endDimm.chips.forEach((ch, i) => {
      ch.rect.setAttribute('stroke', i === refIdx ? C.silk : (i === 2 ? C.gold : C.bdr));
    });
    const pinWave = (dt * 38) % endDimm.pins.length;
    endDimm.pins.forEach((p, idx) => {
      p.setAttribute('fill', Math.abs(idx - pinWave) < 6 ? C.silk : C.gold);
    });
    // 迷你 3.5 寸机械硬盘盘片慢转 + 摆臂轻摆
    endHdd.platterG.setAttribute('transform', `rotate(${((dt * 95) % 360).toFixed(1)} 146 107)`);
    endHdd.armG.setAttribute('transform', `rotate(${(Math.sin(dt * 2.2) * 7).toFixed(1)} ${endHdd.pivotX.toFixed(1)} ${endHdd.pivotY.toFixed(1)})`);
    // 高速 CPU⇄DRAM 双脉冲 vs 慢速 DRAM⇄硬盘单脉冲
    pulseLTop.forEach((p, i) => {
      const u = (dt * 1.9 + i * 0.5) % 1;
      p.setAttribute('x', (530 + u * 74).toFixed(1));
    });
    pulseLBot.forEach((p, i) => {
      const u = (dt * 1.9 + i * 0.5 + 0.25) % 1;
      p.setAttribute('x', (604 - u * 74).toFixed(1));
    });
    const kSlow = (dt * 0.32) % 1;
    pulseR1.setAttribute('x', (1290 + kSlow * 66).toFixed(1));
    pulseR2.setAttribute('x', (1356 - kSlow * 66).toFixed(1));
  });
});
