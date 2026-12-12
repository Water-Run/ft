// 第 04 场（76.25–110.25 s）：为什么快 —— 彻底去 PPT 化，全部改为实时物理电路动画：
//   f1：左卡纯电直达 + 右卡实时电路对照（DRAM 电光往返 vs 机械硬盘转盘慢等）
//   f2：右卡闪存 32 页搬移有效页 + 红波整块擦除 vs 左卡仅 2 比特电火花就地翻转
//   f3：左卡 8 通道行缓存并行送出 + 右卡「已锁行缓存直发 vs 重新开行」实时快慢对比
//   f4–f5：右卡实时水平滚动的 DDR 方波示波器，每次上下沿扫过采样线触发左卡金/白双浪 8 通道狂飙（29.19 GB/s）
//   f6：左上 6T SRAM 双稳态循环电流 + 底部「同面积硅片封装对比」动画（左 4 颗大 SRAM vs 右 32 颗小 DRAM 迅速铺满！）
//   f7：底部四级实测延迟柱即刻长出 + 四速实时竞赛光点同屏飙车
scene('fast', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 18;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const D = window.LAB_DATA;
  const tF1 = T('f1'), tF2 = T('f2'), tF3 = T('f3'), tF4 = T('f4'), tF5 = T('f5'), tF6 = T('f6'), tF7 = T('f7');

  // ── 顶部常驻标题 ──
  const head = txt(world, 't-3 silk', '为什么内存这么快？<span class="mono gold">直达 · 并行 · DDR</span>', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 第一段（f1–f2，76.25–85.30 s）
  // ════════════════════════════════════════════════════════════════
  const phaseA = h('div', 'abs', world); px(phaseA, 0, 0, 1920, 968);

  // 左卡：内存纯电直达 + 按字节就地改写（带实时电火花与连续总线脉冲）
  const cardA1 = h('div', 'abs', phaseA); px(cardA1, 84, 200, 846, 704);
  const a1Svg = svg('svg', { width: 846, height: 704, viewBox: '0 0 846 704' }, cardA1);
  svg('rect', { x: 0, y: 0, width: 846, height: 704, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, a1Svg);
  txt(cardA1, 'sans gold', '① 内存（DRAM）：纯电直达，按字节就地改写', 30, 24).style.cssText += ';font-size:32px;font-weight:900;';
  txt(cardA1, 'mono muted', '实测 01_mem_layout.c · 零机械等待 · 不牵动相邻字节', 30, 74).style.fontSize = '25px';

  const bitsBefore = D.layout.inplace_update.before_bits.split(''); // 01000001
  const bitsAfter = D.layout.inplace_update.after_bits.split('');   // 01000010
  txt(cardA1, 'mono gold', "字节 +0x00：'A' (0x41) → 'B' (0x42) 就地改写", 30, 130).style.cssText += ';font-size:26px;font-weight:800;';

  const bitCellsA = [];
  const bitTxtsA = [];
  for (let i = 0; i < 8; i++) {
    const bx = 30 + i * 96;
    const isOne = bitsBefore[i] === '1';
    const rect = svg('rect', {
      x: bx, y: 174, width: 84, height: 86,
      fill: isOne ? C.gold : C.board, stroke: i >= 6 ? C.gold : C.bdr, 'stroke-width': 2,
    }, a1Svg);
    const bt = txt(cardA1, 'mono', bitsBefore[i], bx, 194);
    bt.style.cssText += `;width:84px;text-align:center;font-size:40px;font-weight:900;color:${isOne ? C.deep : C.silk};`;
    bitCellsA.push(rect);
    bitTxtsA.push(bt);
  }
  // 翻转瞬间包裹末两位的亮白框闪烁
  const flipBoxHL = svg('rect', { x: 600, y: 166, width: 192, height: 102, fill: 'none', stroke: C.silk, 'stroke-width': 3.5, opacity: 0 }, a1Svg);
  txt(cardA1, 'sans gold', '仅翻转末 2 比特（01 → 10）· 约 128.5 ns', 30, 276).style.cssText += ';font-size:26px;font-weight:800;';

  txt(cardA1, 'mono muted', "相邻字节 +0x01：'B' (0x42) · 全程纹丝不动", 30, 340).style.fontSize = '25px';
  const bitsB = D.layout.bytes[1].bits.split('');
  for (let i = 0; i < 8; i++) {
    const bx = 30 + i * 96;
    svg('rect', { x: bx, y: 382, width: 84, height: 70, fill: C.board, stroke: C.line, 'stroke-width': 1.5 }, a1Svg);
    const bt = txt(cardA1, 'mono muted', bitsB[i], bx, 397);
    bt.style.cssText += ';width:84px;text-align:center;font-size:32px;font-weight:700;';
  }

  // 底部双轨双向电脉冲走线（CPU ⇄ 内存格）
  svg('rect', { x: 30, y: 516, width: 786, height: 152, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, a1Svg);
  txt(cardA1, 'mono gold', 'CPU 地址线 ━━━ 纯电直达目标电容（0 机械等待）', 54, 536).style.cssText += ';font-size:25px;font-weight:700;';
  svg('line', { x1: 62, y1: 602, x2: 784, y2: 602, stroke: C.bdr, 'stroke-width': 4 }, a1Svg);
  svg('line', { x1: 62, y1: 634, x2: 784, y2: 634, stroke: C.bdr, 'stroke-width': 4 }, a1Svg);
  const elecPulse1 = svg('rect', { x: 62, y: 594, width: 92, height: 16, fill: C.gold }, a1Svg);
  const elecPulse2 = svg('rect', { x: 400, y: 626, width: 76, height: 16, fill: C.silk }, a1Svg);

  // 右侧 f1 动态物理对照（绝非静态文字盒！上轨 DRAM 电光往返，下轨迷你旋转盘片+摆臂！）
  const f1Right = h('div', 'abs', phaseA); px(f1Right, 990, 200, 846, 704);
  const f1rSvg = svg('svg', { width: 846, height: 704, viewBox: '0 0 846 704' }, f1Right);
  svg('rect', { x: 0, y: 0, width: 846, height: 704, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, f1rSvg);
  txt(f1Right, 'mono gold', '纯电直达  vs  机械转动等待', 32, 24).style.cssText += ';font-size:28px;font-weight:800;';

  // 上半部：内存纯电直达动画轨（真实 LGA CPU 封装 ⇄ FBGA DRAM 颗粒）
  svg('rect', { x: 32, y: 86, width: 782, height: 266, fill: C.pcb, stroke: C.gold, 'stroke-width': 2.5 }, f1rSvg);
  txt(f1Right, 'sans gold', '内存（DRAM）· 128.5 ns 纯电直达', 58, 108).style.cssText += ';font-size:28px;font-weight:900;';
  buildCpuPackage(f1rSvg, 56, 174, 118, 118, { padStep: 18 });
  txt(f1Right, 'inter gold', 'CPU', 56, 214).style.cssText += ';width:118px;text-align:center;font-size:30px;font-weight:900;';
  // 右侧 FBGA DRAM 颗粒封装（四周焊球触点 + 内部芯片基座）
  svg('rect', { x: 672, y: 174, width: 118, height: 118, fill: C.chip, stroke: C.gold, 'stroke-width': 2.5 }, f1rSvg);
  for (let b = 0; b < 5; b++) {
    svg('rect', { x: 684 + b * 21, y: 168, width: 10, height: 6, fill: C.gold }, f1rSvg);
    svg('rect', { x: 684 + b * 21, y: 292, width: 10, height: 6, fill: C.gold }, f1rSvg);
  }
  svg('rect', { x: 686, y: 190, width: 90, height: 86, fill: C.deep, stroke: C.bdr, 'stroke-width': 1.5 }, f1rSvg);
  txt(f1Right, 'mono gold', 'DRAM', 672, 216).style.cssText += ';width:118px;text-align:center;font-size:26px;font-weight:900;';
  svg('line', { x1: 174, y1: 214, x2: 672, y2: 214, stroke: C.gold, 'stroke-width': 4 }, f1rSvg);
  svg('line', { x1: 174, y1: 254, x2: 672, y2: 254, stroke: C.gold, 'stroke-width': 4 }, f1rSvg);
  const f1Zap1 = svg('rect', { x: 178, y: 204, width: 72, height: 20, fill: C.silk }, f1rSvg);
  const f1Zap2 = svg('rect', { x: 590, y: 244, width: 72, height: 20, fill: C.gold }, f1rSvg);
  txt(f1Right, 'mono muted', '零马达 · 零磁头 · 信号瞬间直达', 58, 306).style.fontSize = '24px';

  // 下半部：真实 3.5 寸机械硬盘腔体 + 盘片旋转 + VCM 音圈马达与锥形磁头摆臂
  svg('rect', { x: 32, y: 388, width: 782, height: 280, fill: C.pcb, stroke: C.warn, 'stroke-width': 2 }, f1rSvg);
  txt(f1Right, 'sans silk', '机械硬盘 · 4,166,667 ns 物理转动', 58, 410).style.cssText += ';font-size:28px;font-weight:800;';
  const miniHdd = buildHddChassis(f1rSvg, 54, 456, 268, 198, 152, 555, 72);
  txt(f1Right, 'mono silk', '等待盘片转半圈 + 磁头移动', 340, 504).style.cssText += ';font-size:26px;font-weight:700;';
  svg('rect', { x: 340, y: 562, width: 432, height: 26, fill: C.deep, stroke: C.line, 'stroke-width': 1.5 }, f1rSvg);
  const f1HddWait = svg('rect', { x: 340, y: 562, width: 80, height: 26, fill: C.warn }, f1rSvg);
  txt(f1Right, 'mono muted', '比内存慢 32,415 倍以上', 340, 606).style.fontSize = '24px';

  hide(f1Right, tF2 - 0.28, { d: 0.18, y: -10 });

  // 右侧 f2 专属：闪存 32 页搬移有效页 + 高压红波整块擦除
  const cardA2 = h('div', 'abs', phaseA); px(cardA2, 990, 200, 846, 704);
  const a2Svg = svg('svg', { width: 846, height: 704, viewBox: '0 0 846 704' }, cardA2);
  svg('rect', { x: 0, y: 0, width: 846, height: 704, fill: C.deep, stroke: C.warn, 'stroke-width': 2.5 }, a2Svg);
  txt(cardA2, 'sans silk', '对比 · 闪存（SSD）：先整块擦除，不能单字节改', 30, 24).style.cssText += ';font-size:31px;font-weight:900;';
  txt(cardA2, 'mono muted', 'NAND 物理结构：按页（4–16 KB）写，按整块（数 MB）擦', 30, 74).style.fontSize = '25px';

  // NAND Flash 物理擦除块封装轮廓（外框 + 左右金触点引脚）
  svg('rect', { x: 20, y: 120, width: 806, height: 344, fill: C.pcb, stroke: C.bdr, 'stroke-width': 2 }, a2Svg);
  for (let pin = 0; pin < 8; pin++) {
    svg('rect', { x: 12, y: 142 + pin * 38, width: 8, height: 14, fill: C.gold, opacity: 0.72 }, a2Svg);
    svg('rect', { x: 826, y: 142 + pin * 38, width: 8, height: 14, fill: C.gold, opacity: 0.72 }, a2Svg);
  }
  const flashPages = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      const px0 = 32 + c * 98;
      const py0 = 136 + r * 82;
      const isTarget = r === 1 && c === 2;
      const rect = svg('rect', {
        x: px0, y: py0, width: 86, height: 66,
        fill: isTarget ? C.gold : C.board,
        stroke: isTarget ? C.silk : C.bdr,
        'stroke-width': isTarget ? 3 : 1.5,
      }, a2Svg);
      flashPages.push({ el: rect, r, c, isTarget });
    }
  }
  const eraseBar = svg('rect', { x: 30, y: 130, width: 16, height: 326, fill: C.warn, opacity: 0 }, a2Svg);
  txt(cardA2, 'sans silk', '改 1 格须搬移有效页，整块擦除重写', 30, 476).style.cssText += ';font-size:27px;font-weight:800;';

  svg('rect', { x: 30, y: 536, width: 786, height: 132, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, a2Svg);
  svg('rect', { x: 30, y: 536, width: 6, height: 132, fill: C.warn }, a2Svg);
  txt(cardA2, 'mono muted', '同机实测随机访问延迟', 58, 556).style.fontSize = '25px';
  txt(cardA2, 'inter gold', '128.5 ns', 58, 598).style.cssText += ';font-size:44px;font-weight:900;';
  txt(cardA2, 'sans muted', 'vs', 306, 608).style.cssText += ';font-size:30px;font-weight:700;';
  txt(cardA2, 'inter silk', '112,162 ns', 364, 598).style.cssText += ';font-size:44px;font-weight:900;';
  txt(cardA2, 'mono gold', '慢 873×', 666, 608).style.cssText += ';font-size:32px;font-weight:800;';

  show(phaseA, s.start + 0.06, { d: 0.28, y: 10 });
  show(cardA2, tF2 + 0.02, { d: 0.28, x: 18 });
  hide(phaseA, tF3 - 0.22, { d: 0.22, y: -12 });

  sfx('blip', T('f1', '纯'), { g: 0.6, p: -0.35 });
  sfx('chime', T('f1', '直'), { g: 0.55, p: -0.2 });
  sfx('error', T('f2', '擦'), { g: 0.65, p: 0.35 });
  sfx('tick', T('f2', '字'), { g: 0.55, p: -0.25 });
  sfx('pop', T('f2', '改'), { g: 0.7, p: -0.3 });

  // ════════════════════════════════════════════════════════════════
  // 第二段（f3–f5，85.45–99.75 s）：整行并行 8 通道 + 实时滚动 DDR 示波器锁拍双浪 + 29.19 GB/s
  // ════════════════════════════════════════════════════════════════
  const phaseB = h('div', 'abs', world); px(phaseB, 0, 0, 1920, 968);
  const bSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseB);

  svg('rect', { x: 84, y: 200, width: 884, height: 154, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  txt(phaseB, 'mono gold', '② 已预开的行缓存（Row Buffer）· 8 个相邻字节直接就绪', 110, 214).style.cssText += ';font-size:25px;font-weight:800;';

  const lanePackets1 = [];
  const lanePackets2 = [];
  D.layout.bytes.forEach((it, idx) => {
    const bx = 110 + idx * 105;
    const cx = bx + 46;
    svg('rect', { x: bx, y: 256, width: 92, height: 82, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, bSvg);
    const ch = txt(phaseB, 'mono deep', it.char, bx, 260);
    ch.style.cssText += ';width:92px;text-align:center;font-size:38px;font-weight:900;';
    const hx = txt(phaseB, 'mono deep', it.hex, bx, 304);
    hx.style.cssText += ';width:92px;text-align:center;font-size:24px;font-weight:700;';

    svg('line', { x1: cx, y1: 354, x2: cx, y2: 690, stroke: C.bdr, 'stroke-width': 8 }, bSvg);
    svg('line', { x1: cx, y1: 354, x2: cx, y2: 690, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
    lanePackets1.push(svg('rect', { x: cx - 10, y: 370, width: 20, height: 42, fill: C.gold }, bSvg));
    lanePackets2.push(svg('rect', { x: cx - 10, y: 520, width: 20, height: 42, fill: C.silk, opacity: 0 }, bSvg));
  });

  svg('rect', { x: 256, y: 492, width: 540, height: 56, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  const busMidLbl = txt(phaseB, 'mono gold', '64 位宽并行总线 = 8 字节同时送出', 256, 504);
  busMidLbl.style.cssText += ';width:540px;text-align:center;font-size:28px;font-weight:900;';

  svg('rect', { x: 84, y: 690, width: 884, height: 214, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  txt(phaseB, 'mono gold', 'CPU 一次收齐 64 位字（8 字节并行）', 112, 712).style.cssText += ';font-size:26px;font-weight:800;';
  txt(phaseB, 'mono silk', D.layout.word64_hex + '  ("ABCDEFGH")', 112, 760).style.cssText += ';font-size:32px;font-weight:900;';
  txt(phaseB, 'sans muted', '相邻字节已在行缓存内，连续读取每 64 B 仅 2.19 ns', 112, 834).style.fontSize = '25px';

  // 右侧 f3：行缓存命中 vs 重新开行 实时双轨动画对照（彻底去 PPT 文字块！）
  const f3HitCard = h('div', 'abs', phaseB); px(f3HitCard, 1004, 200, 832, 314);
  const f3hSvg = svg('svg', { width: 832, height: 314, viewBox: '0 0 832 314' }, f3HitCard);
  svg('rect', { x: 0, y: 0, width: 832, height: 314, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, f3hSvg);
  txt(f3HitCard, 'mono gold', '行缓存命中（Row Hit）vs 重新开行', 30, 20).style.cssText += ';font-size:26px;font-weight:800;';

  // 上轨：已预开命中（金色连发快脉冲）
  txt(f3HitCard, 'sans gold', '已预开在行缓存 · 直接连读', 30, 74).style.cssText += ';font-size:25px;font-weight:800;';
  svg('rect', { x: 30, y: 114, width: 772, height: 42, fill: C.pcb, stroke: C.gold, 'stroke-width': 2 }, f3hSvg);
  const hitPkts = [0, 1, 2, 3].map(() => svg('rect', { x: 40, y: 122, width: 62, height: 26, fill: C.gold }, f3hSvg));

  // 下轨：重新开行（单颗慢爬）
  txt(f3HitCard, 'sans muted', '未命中 · 重新给行通电等待', 30, 186).style.fontSize = '25px';
  svg('rect', { x: 30, y: 226, width: 772, height: 42, fill: C.pcb, stroke: C.bdr, 'stroke-width': 1.5 }, f3hSvg);
  const missPkt = svg('rect', { x: 40, y: 234, width: 62, height: 26, fill: C.muted }, f3hSvg);
  hide(f3HitCard, tF4 - 0.26, { d: 0.18, y: -10 });

  // 右上 f4 专属：实时水平滚动的 DDR 方波示波窗（裁剪在示波窗内滚动，经过中心采样线实时闪烁触发！）
  const ddrScope = h('div', 'abs', phaseB); px(ddrScope, 1004, 200, 832, 314);
  const dsSvg = svg('svg', { width: 832, height: 314, viewBox: '0 0 832 314' }, ddrScope);
  svg('rect', { x: 0, y: 0, width: 832, height: 314, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, dsSvg);
  txt(ddrScope, 'mono gold', '实时时钟 · DDR 上升沿（金）与下降沿（白）各传一次', 28, 18).style.cssText += ';font-size:25px;font-weight:800;';

  // 示波器内部独立裁剪窗口（x=36..796, y=106..248）：方波在窗口内真实水平流动！
  const scopeWin = svg('svg', { x: 36, y: 106, width: 760, height: 142, viewBox: '0 0 760 142' }, dsSvg);
  svg('rect', { x: 0, y: 0, width: 760, height: 142, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, scopeWin);
  // 构造 6 个完整周期的方波（周期 P = 240px：高 y=28，低 y=114），平铺 1440px 供无缝循环滚动！
  let sqPts = [];
  for (let cy = -1; cy < 6; cy++) {
    const x0 = cy * 240;
    sqPts.push(`${x0},114 ${x0 + 120},114 ${x0 + 120},28 ${x0 + 240},28 ${x0 + 240},114`);
  }
  const scrollWaveG = svg('g', {}, scopeWin);
  svg('polyline', { points: sqPts.join(' '), fill: 'none', stroke: C.gold, 'stroke-width': 4.5 }, scrollWaveG);
  // 中心触发采样线（x=380）+ 边沿触发闪光环！
  svg('line', { x1: 380, y1: 6, x2: 380, y2: 136, stroke: C.silk, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, scopeWin);
  const triggerDot = svg('circle', { cx: 380, cy: 71, r: 10, fill: C.gold, opacity: 0.3 }, scopeWin);

  txt(ddrScope, 'mono gold', '↑ 上升沿传 8 B（金包）', 36, 66).style.cssText += ';font-size:25px;font-weight:800;';
  txt(ddrScope, 'mono silk', '↓ 下降沿再传 8 B（白包 · 单周期 16 B）', 36, 260).style.cssText += ';font-size:25px;font-weight:800;';
  show(ddrScope, tF4 + 0.04, { d: 0.28, y: 10 });

  // 右中：F31 DDR 术语定义注解
  const glossDDR = makeGloss(
    phaseB, 1004, 536, 832, 'DDR',
    'DDR（双倍数据速率）',
    '同一时钟周期的上升沿与下降沿各传一次数据，速率翻倍。'
  );
  show(glossDDR, T('f4', 'D') - 0.1, { d: 0.35, y: 10 });

  // 右下：本机实测连续带宽英雄读数卡
  const bwCard = blk(phaseB, 'box-gold', 1004, 732, 832, 172);
  const bwLbl = txt(phaseB, 'mono muted', '本机实测连续读（4 线程 · 256 MB）', 1034, 750); bwLbl.style.fontSize = '25px';
  const bwNum = txt(phaseB, 'inter gold', '29.19 GB/s', 1034, 798); bwNum.style.cssText += ';font-size:66px;font-weight:900;';
  const bwSub = txt(phaseB, 'mono silk', '单线程 13.46 GB/s', 1510, 818); bwSub.style.cssText += ';font-size:26px;font-weight:700;';

  show(phaseB, tF3 - 0.04, { d: 0.32, y: 12 });
  hide(phaseB, tF6 - 0.22, { d: 0.22, y: -12 });
  show([bwCard, bwLbl, bwNum, bwSub], tF5 - 0.1, { d: 0.32, y: 10 });
  countTo(bwNum, 0, D.hierarchy.seq_4t_gbs, tF5 - 0.08, 1.35, (v) => `${v.toFixed(2)} GB/s`);

  sfx('blip', T('f3', '整'), { g: 0.6, p: -0.3 });
  sfx('pop', T('f3', '并'), { g: 0.62, p: 0 });
  sfx('chime', T('f4', 'D'), { g: 0.6, p: 0.3 });
  sfx('tick', T('f4', '上'), { g: 0.6, p: 0.25 });
  sfx('tick', T('f4', '下'), { g: 0.6, p: 0.35 });
  sfx('riser', T('f5', '连'), { g: 0.55, p: 0.2 });
  sfx('thud', T('f5', '二'), { g: 0.78, p: 0.3 });

  // ════════════════════════════════════════════════════════════════
  // 第三段（f6–f7，99.85–110.25 s）：6T SRAM 循环锁存 + 硅片封装密度动画 → 四级延迟竞速阶梯
  // ════════════════════════════════════════════════════════════════
  const phaseC = h('div', 'abs', world); px(phaseC, 0, 0, 1920, 968);
  const cSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseC);

  // 左上：标准教科书 6T SRAM 双稳态交叉耦合反相器电路（BL → T5 门控 → ▷○ ⇄ ○◁ 互锁环 → T6 门控 → BL̄）
  svg('rect', { x: 84, y: 200, width: 516, height: 320, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  txt(phaseC, 'mono gold', 'CPU 缓存 · SRAM（1 bit = 6 晶体管）', 110, 218).style.cssText += ';font-size:25px;font-weight:800;';

  // 顶部字线 WL（控制左右两颗接入晶体管 T5 / T6 栅极）
  svg('line', { x1: 120, y1: 274, x2: 564, y2: 274, stroke: C.muted, 'stroke-width': 2.5 }, cSvg);
  // 左右位线 BL / BL̄ 竖轨
  svg('line', { x1: 128, y1: 286, x2: 128, y2: 448, stroke: C.bdr, 'stroke-width': 3.5 }, cSvg);
  svg('line', { x1: 556, y1: 286, x2: 556, y2: 448, stroke: C.bdr, 'stroke-width': 3.5 }, cSvg);

  // 左侧接入 N-MOSFET（T5：x=152..210）与右侧接入 N-MOSFET（T6：x=474..532）
  svg('line', { x1: 181, y1: 274, x2: 181, y2: 332, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 158, y1: 332, x2: 204, y2: 332, stroke: C.silk, 'stroke-width': 3.5 }, cSvg);
  svg('line', { x1: 158, y1: 340, x2: 204, y2: 340, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, cSvg);
  svg('line', { x1: 128, y1: 356, x2: 232, y2: 356, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  svg('rect', { x: 158, y: 348, width: 12, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, cSvg);
  svg('rect', { x: 192, y: 348, width: 12, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, cSvg);
  const t5Lbl = txt(phaseC, 'mono muted', 'T5', 152, 376); t5Lbl.style.cssText += ';width:58px;text-align:center;font-size:24px;font-weight:700;';

  svg('line', { x1: 503, y1: 274, x2: 503, y2: 332, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 480, y1: 332, x2: 526, y2: 332, stroke: C.silk, 'stroke-width': 3.5 }, cSvg);
  svg('line', { x1: 480, y1: 340, x2: 526, y2: 340, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, cSvg);
  svg('line', { x1: 452, y1: 356, x2: 556, y2: 356, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  svg('rect', { x: 480, y: 348, width: 12, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, cSvg);
  svg('rect', { x: 514, y: 348, width: 12, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, cSvg);
  const t6Lbl = txt(phaseC, 'mono muted', 'T6', 474, 376); t6Lbl.style.cssText += ';width:58px;text-align:center;font-size:24px;font-weight:700;';

  // 中央交叉耦合反相器闭环（Q=232, Q̄=452；上反相器 T1/T2 ▷○ 指向右，下反相器 T3/T4 ○◁ 指向左）
  svg('polyline', { points: '232,404 232,312 452,312 452,404 232,404', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, cSvg);
  // 电源 VDD 顶引线与底部接地 ⏚
  svg('line', { x1: 328, y1: 278, x2: 328, y2: 294, stroke: C.gold, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 318, y1: 278, x2: 338, y2: 278, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 356, y1: 422, x2: 356, y2: 438, stroke: C.muted, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 342, y1: 438, x2: 370, y2: 438, stroke: C.muted, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 348, y1: 444, x2: 364, y2: 444, stroke: C.muted, 'stroke-width': 2 }, cSvg);

  // 上反相器（T1/T2：▷○）与下反相器（T3/T4：○◁）
  const invTop = svg('polygon', { points: '296,288 296,336 356,312', fill: C.board, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  const bubTop = svg('circle', { cx: 365, cy: 312, r: 7.5, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  const invBot = svg('polygon', { points: '388,380 388,428 328,404', fill: C.board, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  const bubBot = svg('circle', { cx: 319, cy: 404, r: 7.5, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  // Q / Q̄ 锁存节点圆点
  const nodeQ = svg('circle', { cx: 232, cy: 356, r: 7, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  const nodeQb = svg('circle', { cx: 452, cy: 356, r: 7, fill: C.board, stroke: C.gold, 'stroke-width': 2 }, cSvg);
  // 环路中央双稳态提示（y=343，上下距离反相器均充足）
  const latchTxt = txt(phaseC, 'mono gold', '4T 反相器互锁', 252, 342);
  latchTxt.style.cssText += ';width:180px;text-align:center;font-size:24px;font-weight:800;';
  // 循环互锁电流光点（围绕交叉耦合反相器闭环持续绕圈，象征通电自保持！）
  const sramLoopDot = svg('circle', { cx: 232, cy: 312, r: 7.5, fill: C.silk }, cSvg);
  txt(phaseC, 'sans silk', '双稳态自锁 · 免刷新 · 占芯片面积大', 110, 466).style.cssText += ';font-size:25px;font-weight:700;';

  // 中上：主内存 DRAM（标准 1 颗 N-MOSFET + 1 颗平行板电容 ═||═ + 接地 ⏚，与左侧 6T 鲜明对照！）
  svg('rect', { x: 624, y: 200, width: 344, height: 320, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, cSvg);
  txt(phaseC, 'mono silk', '主内存 · DRAM（1T+1C）', 648, 218).style.cssText += ';font-size:25px;font-weight:800;';
  // 字线 WL → N-MOSFET 栅极
  svg('line', { x1: 652, y1: 282, x2: 812, y2: 282, stroke: C.gold, 'stroke-width': 3.5 }, cSvg);
  svg('line', { x1: 730, y1: 282, x2: 730, y2: 320, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  svg('line', { x1: 702, y1: 320, x2: 758, y2: 320, stroke: C.silk, 'stroke-width': 4 }, cSvg);
  svg('line', { x1: 704, y1: 328, x2: 756, y2: 328, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, cSvg);
  svg('rect', { x: 704, y: 334, width: 14, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, cSvg);
  svg('rect', { x: 742, y: 334, width: 14, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, cSvg);
  svg('line', { x1: 718, y1: 341, x2: 742, y2: 341, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  // 左侧位线 BL 下行 + 右侧漏极连往平行板电容
  svg('line', { x1: 711, y1: 348, x2: 711, y2: 438, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  svg('polyline', { points: '749,348 749,360 854,360 854,344', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, cSvg);
  // 标准平行板电容符号（双横极板 + 金色储能间隙 + 三横接地 ⏚）
  svg('line', { x1: 818, y1: 344, x2: 890, y2: 344, stroke: C.silk, 'stroke-width': 5 }, cSvg);
  const dramMiniCap = svg('rect', { x: 824, y: 350, width: 60, height: 16, fill: C.gold }, cSvg);
  svg('line', { x1: 818, y1: 372, x2: 890, y2: 372, stroke: C.silk, 'stroke-width': 5 }, cSvg);
  svg('line', { x1: 854, y1: 372, x2: 854, y2: 404, stroke: C.muted, 'stroke-width': 3 }, cSvg);
  svg('line', { x1: 830, y1: 404, x2: 878, y2: 404, stroke: C.muted, 'stroke-width': 3 }, cSvg);
  svg('line', { x1: 838, y1: 412, x2: 870, y2: 412, stroke: C.muted, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 846, y1: 420, x2: 862, y2: 420, stroke: C.muted, 'stroke-width': 2 }, cSvg);
  txt(phaseC, 'mono silk', '1T', 734, 388).style.cssText += ';font-size:26px;font-weight:800;';
  txt(phaseC, 'mono gold', '1C', 898, 342).style.cssText += ';font-size:26px;font-weight:900;';
  txt(phaseC, 'sans muted', '面积小得多 · 便宜大容量', 648, 466).style.cssText += ';font-size:26px;font-weight:700;';

  // 右上：F31 SRAM 术语注解 + f7 容量权衡条
  const glossSRAM = makeGloss(
    phaseC, 1004, 200, 832, 'SRAM',
    'SRAM（静态随机存取存储器）',
    '6 晶体管双稳态缓存：通电免刷新、纳秒级延迟，但贵且占地大。'
  );
  show(glossSRAM, T('f6', 'S') - 0.1, { d: 0.35, y: 10 });

  const tradeBox = blk(phaseC, 'box-bdr', 1004, 412, 832, 108);
  const trL1 = txt(phaseC, 'mono muted', 'L1 实测延迟', 1034, 428); trL1.style.fontSize = '24px';
  const trL1v = txt(phaseC, 'inter gold', '1.59 ns', 1034, 462); trL1v.style.cssText += ';font-size:40px;font-weight:900;';
  const trCap = txt(phaseC, 'mono muted', '片内缓存总量上限', 1296, 428); trCap.style.fontSize = '24px';
  const trCapv = txt(phaseC, 'sans silk', '几十 MB（贵且大）', 1296, 464); trCapv.style.cssText += ';font-size:34px;font-weight:900;';
  show([tradeBox, trL1, trL1v, trCap, trCapv], tF7 - 0.1, { d: 0.32, y: 10 });

  // 底部 f6 专属：同面积硅片实时装填演示（左：仅塞下 4 个大 SRAM 格 vs 右：极速铺满 32 个小 DRAM 格！）
  const f6Foot = h('div', 'abs', phaseC); px(f6Foot, 84, 548, 1752, 364);
  const f6fSvg = svg('svg', { width: 1752, height: 364, viewBox: '0 0 1752 364' }, f6Foot);
  svg('rect', { x: 0, y: 0, width: 1752, height: 364, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, f6fSvg);
  txt(f6Foot, 'mono gold', '同面积硅片实时装填对比：为什么 SRAM 只能做几十 MB？', 32, 20).style.cssText += ';font-size:25px;font-weight:800;';

  // 左硅片框（SRAM：2×2 = 仅 4 bit，每格内刻画微型 6T 交叉反相器回路纹样）
  svg('rect', { x: 32, y: 78, width: 780, height: 222, fill: C.pcb, stroke: C.gold, 'stroke-width': 2 }, f6fSvg);
  const waferSram = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const sx = 54 + c * 374, sy = 96 + r * 98;
      waferSram.push(svg('rect', { x: sx, y: sy, width: 356, height: 84, fill: C.board, stroke: C.gold, 'stroke-width': 2 }, f6fSvg));
      // 内部 6 管分区刻痕（左右接入管 + 中央双反相器）
      svg('rect', { x: sx + 18, y: sy + 18, width: 44, height: 48, fill: 'none', stroke: C.deep, 'stroke-width': 2 }, f6fSvg);
      svg('rect', { x: sx + 294, y: sy + 18, width: 44, height: 48, fill: 'none', stroke: C.deep, 'stroke-width': 2 }, f6fSvg);
      svg('polygon', { points: `${sx + 132},${sy + 14} ${sx + 132},${sy + 42} ${sx + 188},${sy + 28}`, fill: 'none', stroke: C.deep, 'stroke-width': 2 }, f6fSvg);
      svg('polygon', { points: `${sx + 224},${sy + 42} ${sx + 224},${sy + 70} ${sx + 168},${sy + 56}`, fill: 'none', stroke: C.deep, 'stroke-width': 2 }, f6fSvg);
    }
  }
  txt(f6Foot, 'sans silk', 'SRAM（6T）：同面积仅装下 4 bit', 32, 314).style.cssText += ';font-size:26px;font-weight:800;';

  // 右硅片框（DRAM：4×8 = 迅速铺满 32 bit！）
  svg('rect', { x: 940, y: 78, width: 780, height: 222, fill: C.pcb, stroke: C.gold, 'stroke-width': 2 }, f6fSvg);
  const waferDram = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      waferDram.push(svg('rect', { x: 958 + c * 94, y: 94 + r * 49, width: 82, height: 38, fill: C.board, stroke: C.line, 'stroke-width': 1.5 }, f6fSvg));
    }
  }
  txt(f6Foot, 'sans gold', 'DRAM（1T1C）：同面积密集装满 32 bit → 轻松做到几十 GB', 940, 314).style.cssText += ';font-size:26px;font-weight:900;';
  hide(f6Foot, tF7 - 0.26, { d: 0.16, y: -10 });

  // 底部 f7 专属：本机实测四级存储延迟阶梯 + 4 颗不同速率实时竞赛光点！
  const f7Chart = h('div', 'abs', phaseC); px(f7Chart, 84, 548, 1752, 364);
  const f7Svg = svg('svg', { width: 1752, height: 364, viewBox: '0 0 1752 364' }, f7Chart);
  svg('rect', { x: 0, y: 0, width: 1752, height: 364, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, f7Svg);
  txt(f7Chart, 'mono gold', '本机实测四级存储延迟阶梯（02 / 03 实验 · 对数比例）', 32, 18).style.cssText += ';font-size:25px;font-weight:800;';

  const tiers = [
    { name: 'CPU L1 缓存 (SRAM)', w: 94,  col: C.silk, val: '1.59 ns',   sub: '几十 MB',   spd: 2.8 },
    { name: 'DDR5 主内存 (DRAM)', w: 380, col: C.gold, val: '128.5 ns',  sub: '几十 GB',   spd: 1.45 },
    { name: 'NVMe 固态硬盘 (SSD)', w: 770, col: C.row,  val: '112.2 µs',  sub: '慢 873×',   spd: 0.38 },
    { name: '7200 转机械硬盘半圈', w: 960, col: C.warn, val: '4.17 ms',   sub: '慢 32,415×', spd: 0.14 },
  ];
  const tierBars = [];
  const tierHL = svg('rect', { x: 20, y: 66, width: 1712, height: 60, fill: C.pcb, opacity: 0.55 }, f7Svg);
  tiers.forEach((tr, i) => {
    const ry = 74 + i * 70;
    const nm = txt(f7Chart, 'sans ' + (i === 1 ? 'gold' : 'silk'), tr.name, 32, ry + 8);
    nm.style.cssText += ';font-size:28px;font-weight:800;';
    const bar = svg('rect', { x: 370, y: ry + 4, width: 0, height: 42, fill: tr.col }, f7Svg);
    const runner = svg('rect', { x: 370, y: ry + 14, width: 22, height: 22, fill: i === 0 ? C.deep : C.silk, opacity: 0 }, f7Svg);
    const val = txt(f7Chart, 'inter ' + (i === 1 ? 'gold' : 'silk'), tr.val, 1372, ry + 4);
    val.style.cssText += ';font-size:34px;font-weight:900;';
    const sub = txt(f7Chart, 'mono muted', tr.sub, 1562, ry + 10);
    sub.style.fontSize = '24px';
    tierBars.push({ bar, runner, targetW: tr.w, y: ry - 8, spd: tr.spd });
  });

  show(phaseC, tF6 - 0.04, { d: 0.32, y: 12 });
  show(f7Chart, tF7 - 0.06, { d: 0.26, y: 10 });
  tierBars.forEach((tb, i) => {
    fromTo(tb.bar, tF7 - 0.04 + i * 0.12, { attr: { width: 0 } }, { attr: { width: tb.targetW }, duration: 0.5, ease: 'power3.out' });
  });

  sfx('blip', T('f6', 'S'), { g: 0.62, p: -0.25 });
  sfx('tick', T('f6', '六'), { g: 0.58, p: -0.35 });
  sfx('chime', T('f7', '一'), { g: 0.65, p: 0 });
  sfx('thud', T('f7', '贵'), { g: 0.65, p: 0.25 });
  sfx('pop', T('f7', '兆'), { g: 0.58, p: 0.3 });

  // ── 连续纯函数驱动（全分支由 t 唯一决定）──
  const tFlip = T('f2', '能');
  const tErase = T('f2', '闪');
  const tDDR = T('f4', 'D');

  F((t) => {
    // 1. Phase A：左卡双轨脉冲 + 2 比特电火花翻转 + 右卡 f1 电光往返/盘片转动 + f2 闪存红波擦除
    const dtA = Math.max(0, t - s.start);
    const p1 = (dtA * 1.15) % 1;
    const p2 = (dtA * 1.15 + 0.5) % 1;
    elecPulse1.setAttribute('x', (62 + p1 * 630).toFixed(1));
    elecPulse2.setAttribute('x', (708 - p2 * 646).toFixed(1));

    // f1 右卡动态物理对比（LGA CPU ⇄ FBGA DRAM vs 3.5 寸 HDD 盘片与 VCM 摆臂）
    const z1 = (dtA * 2.2) % 1;
    const z2 = (dtA * 2.2 + 0.5) % 1;
    f1Zap1.setAttribute('x', (178 + z1 * 422).toFixed(1));
    f1Zap2.setAttribute('x', (600 - z2 * 422).toFixed(1));
    miniHdd.platterG.setAttribute('transform', `rotate(${((dtA * 150) % 360).toFixed(1)} 152 555)`);
    miniHdd.armG.setAttribute('transform', `rotate(${(Math.sin(dtA * 3.0) * 8).toFixed(1)} ${miniHdd.pivotX.toFixed(1)} ${miniHdd.pivotY.toFixed(1)})`);
    f1HddWait.setAttribute('width', (40 + ((dtA % 2.4) / 2.4) * 392).toFixed(1));

    const flipped = t >= tFlip;
    flipBoxHL.setAttribute('opacity', (flipped && t < tFlip + 0.7) ? '1' : '0');
    for (let i = 0; i < 8; i++) {
      const ch = flipped ? bitsAfter[i] : bitsBefore[i];
      const isOne = ch === '1';
      const changed = flipped && i >= 6;
      bitCellsA[i].setAttribute('fill', isOne ? C.gold : C.board);
      bitCellsA[i].setAttribute('stroke', changed ? C.silk : (i >= 6 ? C.gold : C.bdr));
      bitCellsA[i].setAttribute('stroke-width', changed ? '3.5' : '2');
      bitTxtsA[i].textContent = ch;
      bitTxtsA[i].style.color = isOne ? C.deep : C.silk;
    }

    if (t >= tErase) {
      const ep = clamp((t - tErase) / 2.1, 0, 1);
      const barX = 30 + ep * 774;
      eraseBar.setAttribute('opacity', ep < 0.98 ? '1' : '0');
      eraseBar.setAttribute('x', barX.toFixed(1));
      flashPages.forEach((fp) => {
        const swept = 30 + fp.c * 98 < barX;
        fp.el.setAttribute('fill', swept ? C.warn : (fp.isTarget ? C.gold : C.board));
        fp.el.setAttribute('stroke', swept ? C.silk : (fp.isTarget ? C.silk : C.bdr));
      });
    } else {
      eraseBar.setAttribute('opacity', '0');
      eraseBar.setAttribute('x', '30');
      flashPages.forEach((fp) => {
        fp.el.setAttribute('fill', fp.isTarget ? C.gold : C.board);
        fp.el.setAttribute('stroke', fp.isTarget ? C.silk : C.bdr);
      });
    }

    // 2. Phase B：f3 行缓存命中双轨快慢对比 + f4–f5 实时滚动 DDR 示波器同频锁拍 8 通道！
    const dtB = Math.max(0, t - tF3);
    hitPkts.forEach((pk, idx) => {
      const u = (dtB * 1.45 + idx * 0.25) % 1;
      pk.setAttribute('x', (34 + u * 704).toFixed(1));
    });
    missPkt.setAttribute('x', (34 + ((dtB * 0.28) % 1) * 704).toFixed(1));

    const ddrOn = t >= tDDR;
    const cyclesPerSec = t >= tF5 ? 1.55 : (ddrOn ? 1.05 : 0.72);
    const cyc = (dtB * cyclesPerSec) % 1;
    const cycFall = (cyc + 0.5) % 1;

    lanePackets1.forEach((pk) => pk.setAttribute('y', (360 + cyc * 284).toFixed(1)));
    lanePackets2.forEach((pk) => {
      pk.setAttribute('opacity', ddrOn ? '1' : '0');
      pk.setAttribute('y', (360 + cycFall * 284).toFixed(1));
    });

    // 方波平滑向左滚过中心采样线 x=380（每周期 240px），上下沿过中线时闪亮触发环！
    const scrollX = -(cyc * 240);
    scrollWaveG.setAttribute('transform', `translate(${scrollX.toFixed(1)},0)`);
    const nearRise = Math.abs(cyc - 0.08) < 0.09 || cyc > 0.94;
    const nearFall = ddrOn && Math.abs(cyc - 0.58) < 0.09;
    triggerDot.setAttribute('r', (nearRise || nearFall) ? '14' : '8');
    triggerDot.setAttribute('fill', nearFall ? C.silk : C.gold);
    triggerDot.setAttribute('opacity', (nearRise || nearFall) ? '1' : '0.35');

    // 3. Phase C：6T SRAM 交叉耦合反相器互锁循环 + 1T1C 电容微脉动 + f6 硅片装填 + f7 四级竞速
    const dtC = Math.max(0, t - tF6);
    const phase = Math.floor(dtC * 2.2) % 2;
    invTop.setAttribute('fill', phase === 0 ? C.row : C.board);
    invTop.setAttribute('stroke', phase === 0 ? C.silk : C.gold);
    bubTop.setAttribute('stroke', phase === 0 ? C.silk : C.gold);
    invBot.setAttribute('fill', phase === 1 ? C.row : C.board);
    invBot.setAttribute('stroke', phase === 1 ? C.silk : C.gold);
    bubBot.setAttribute('stroke', phase === 1 ? C.silk : C.gold);
    nodeQ.setAttribute('fill', phase === 0 ? C.gold : C.silk);
    nodeQb.setAttribute('fill', phase === 1 ? C.gold : C.board);
    dramMiniCap.setAttribute('opacity', (0.65 + 0.35 * Math.sin(dtC * 4.5)).toFixed(2));
    // 交叉耦合闭环路径 (232,312)→(452,312)→(452,404)→(232,404)
    const lp = (dtC * 0.9) % 1;
    let lx = 232, ly = 312;
    if (lp < 0.35) { lx = 232 + (lp / 0.35) * 220; ly = 312; }
    else if (lp < 0.5) { lx = 452; ly = 312 + ((lp - 0.35) / 0.15) * 92; }
    else if (lp < 0.85) { lx = 452 - ((lp - 0.5) / 0.35) * 220; ly = 404; }
    else { lx = 232; ly = 404 - ((lp - 0.85) / 0.15) * 92; }
    sramLoopDot.setAttribute('cx', lx.toFixed(1));
    sramLoopDot.setAttribute('cy', ly.toFixed(1));

    // f6 同面积硅片装填：SRAM 仅 4 格逐个占满，DRAM 32 格飞速铺满！
    const sCount = Math.min(4, Math.floor(dtC * 1.4) + 1);
    waferSram.forEach((r, idx) => {
      r.setAttribute('fill', idx < sCount ? C.gold : C.board);
    });
    const dCount = Math.min(32, Math.floor(dtC * 12) + 2);
    waferDram.forEach((r, idx) => {
      r.setAttribute('fill', idx < dCount ? C.gold : C.board);
      r.setAttribute('stroke', idx < dCount ? C.silk : C.line);
    });

    // f7 四级阶梯竞赛光点
    const dt7 = Math.max(0, t - tF7);
    const hiIdx = t < tF7 + 1.0 ? 0 : (Math.floor((t - tF7 - 1.0) / 1.1) % 4);
    tierHL.setAttribute('y', String(tierBars[hiIdx].y));
    tierBars.forEach((tb) => {
      if (dt7 > 0.55) {
        const u = (dt7 * tb.spd) % 1;
        tb.runner.setAttribute('opacity', '0.9');
        tb.runner.setAttribute('x', (370 + u * Math.max(10, tb.targetW - 22)).toFixed(1));
      } else {
        tb.runner.setAttribute('opacity', '0');
      }
    });
  });
});
