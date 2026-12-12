// 第 05 场（110.25–120.75 s）：收束总结 —— 内存用「1T1C 小单元 + 行列直达 + 并行 DDR + 断电即失的代价」撑起 CPU 与硬盘间的高速工作台
scene('end', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 20;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const tE1 = T('e1'), tE2 = T('e2');

  const head = txt(world, 't-3 silk', '三层存储分工：为什么电脑离不开<span class="gold">内存</span>', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 三栏系统架构总图：CPU 缓存 (SRAM) ⇄ 主内存工作台 (DRAM) ⇄ 永久仓库 (SSD/HDD)
  // ════════════════════════════════════════════════════════════════
  // 左卡：CPU 缓存 SRAM
  svg('rect', { x: 84, y: 242, width: 444, height: 416, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);
  svg('rect', { x: 84, y: 242, width: 444, height: 62, fill: C.board }, ov);
  const lHdr = txt(world, 'mono silk', 'CPU 片内缓存 · SRAM', 84, 256);
  lHdr.style.cssText += ';width:444px;text-align:center;font-size:28px;font-weight:800;';
  const lNum = txt(world, 'inter silk', '1.6 ns', 116, 336); lNum.style.cssText += ';font-size:64px;font-weight:900;';
  txt(world, 'sans muted', '每比特 6 晶体管 · 无需刷新', 116, 434).style.fontSize = '26px';
  txt(world, 'sans silk', '极速，但太贵太大', 116, 488).style.cssText += ';font-size:28px;font-weight:700;';
  txt(world, 'mono muted', '容量：几十 MB', 116, 566).style.cssText += ';font-size:28px;font-weight:700;';

  // 中间主角卡：DRAM 主内存工作台
  svg('rect', { x: 632, y: 204, width: 656, height: 492, fill: C.deep, stroke: C.gold, 'stroke-width': 3.5 }, ov);
  svg('rect', { x: 632, y: 204, width: 656, height: 70, fill: C.gold }, ov);
  const mHdr = txt(world, 'sans deep', '主内存 · DRAM 高速工作台', 632, 218);
  mHdr.style.cssText += ';width:656px;text-align:center;font-size:34px;font-weight:900;';
  const mNum = txt(world, 'inter gold', '129 ns  ·  29 GB/s', 632, 298);
  mNum.style.cssText += ';width:656px;text-align:center;font-size:56px;font-weight:900;';

  const p1 = txt(world, 'sans silk', '① 1T1C 小单元 → 换来几十 GB 大容量', 672, 396);
  p1.style.cssText += ';font-size:30px;font-weight:800;';
  const p2 = txt(world, 'sans gold', '② 行列直达 + 64 位 DDR → 换来纳秒速度', 672, 466);
  p2.style.cssText += ';font-size:30px;font-weight:800;';
  const p3 = txt(world, 'sans silk', '③ 代价：每 32 ms 补电，断电即失', 672, 536);
  p3.style.cssText += ';font-size:30px;font-weight:800;border-left:4px solid #D95B38;padding-left:12px;';
  const pCap = txt(world, 'mono muted', '本机实测 · DDR5-5600 · 16–64 GB 主力层', 672, 622);
  pCap.style.fontSize = '25px';

  // 右卡：永久仓库 SSD / HDD
  svg('rect', { x: 1392, y: 242, width: 444, height: 416, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);
  svg('rect', { x: 1392, y: 242, width: 444, height: 62, fill: C.board }, ov);
  const rHdr = txt(world, 'mono silk', '永久仓库 · SSD / 硬盘', 1392, 256);
  rHdr.style.cssText += ';width:444px;text-align:center;font-size:28px;font-weight:800;';
  const rNum = txt(world, 'inter silk', '112 µs+', 1424, 336); rNum.style.cssText += ';font-size:60px;font-weight:900;';
  svg('rect', { x: 1424, y: 406, width: 224, height: 5, fill: C.warn }, ov);
  txt(world, 'sans muted', '断电不丢数据 · 成本最低', 1424, 434).style.fontSize = '26px';
  txt(world, 'sans silk', '慢近千倍至数万倍', 1424, 488).style.cssText += ';font-size:28px;font-weight:700;';
  txt(world, 'mono muted', '容量：TB 级', 1424, 566).style.cssText += ';font-size:28px;font-weight:700;';

  // 两侧双向铜箔数据桥（CPU ⇄ DRAM 高速金脉冲；DRAM ⇄ 硬盘 较慢块传输脉冲）
  svg('line', { x1: 528, y1: 420, x2: 632, y2: 420, stroke: C.gold, 'stroke-width': 4 }, ov);
  svg('line', { x1: 528, y1: 472, x2: 632, y2: 472, stroke: C.gold, 'stroke-width': 4 }, ov);
  const pulseL1 = svg('rect', { x: 534, y: 412, width: 28, height: 16, fill: C.silk }, ov);
  const pulseL2 = svg('rect', { x: 598, y: 464, width: 28, height: 16, fill: C.gold }, ov);

  svg('line', { x1: 1288, y1: 420, x2: 1392, y2: 420, stroke: C.bdr, 'stroke-width': 4 }, ov);
  svg('line', { x1: 1288, y1: 472, x2: 1392, y2: 472, stroke: C.bdr, 'stroke-width': 4 }, ov);
  const pulseR1 = svg('rect', { x: 1294, y: 412, width: 24, height: 16, fill: C.warn }, ov);
  const pulseR2 = svg('rect', { x: 1362, y: 464, width: 24, height: 16, fill: C.muted }, ov);

  // 底部工程总结横幅（y=734..898，随 e1 尾段提早入场，充足停留）
  const foot = blk(world, 'box-deep', 84, 734, 1752, 164);
  foot.style.borderLeft = `6px solid ${C.gold}`;
  const f1 = txt(world, 'sans gold', '1T1C 小单元  ×  行列直达  ×  64 位 DDR 并行', 120, 756);
  f1.style.cssText += ';font-size:38px;font-weight:900;';
  const f2 = txt(world, 'sans silk', '速度、容量与成本之间的硬件工程最优解', 120, 824);
  f2.style.cssText += ';font-size:30px;font-weight:600;';

  // 节拍编排
  show(p1, T('e1', '小') - 0.1, { d: 0.32, x: -18 });
  sfx('blip', T('e1', '小'), { g: 0.62, p: -0.2 });

  show(p2, T('e1', '航') - 0.1, { d: 0.32, x: -18 });
  sfx('pop', T('e1', '航'), { g: 0.65, p: 0 });
  sfx('chime', T('e1', '纳'), { g: 0.58, p: 0.25 });

  show(p3, T('e2', '断') - 0.1, { d: 0.32, x: -18 });
  sfx('error', T('e2', '断'), { g: 0.5, p: 0 });

  show([foot, f1, f2], T('e1', '纳') - 0.15, { d: 0.4, y: 16 });
  sfx('thud', T('e2', '高'), { g: 0.72, p: 0 });

  // 连续双向脉冲：左侧 CPU⇄DRAM 飞快，右侧 DRAM⇄硬盘 慢得多（直觉化速度落差）
  F((t) => {
    const dt = Math.max(0, t - s.start);
    const kFast = (dt * 1.45) % 1;
    const kSlow = (dt * 0.32) % 1;
    pulseL1.setAttribute('x', (530 + kFast * 72).toFixed(1));
    pulseL2.setAttribute('x', (602 - kFast * 72).toFixed(1));
    pulseR1.setAttribute('x', (1290 + kSlow * 74).toFixed(1));
    pulseR2.setAttribute('x', (1364 - kSlow * 74).toFixed(1));
  });
});
