// 第 04 场（76.25–110.25 s）：为什么快 —— 严格按旁白逐句分层揭晓（零提前堆砌、零空图表、零报错红误导）：
//   第一段 f1–f2：先聚焦内存纯电直达（f1）→ 再展开对比闪存整块擦除与内存就地改 2 比特（f2）
//   第二段 f3–f5：先聚焦行缓存预开与 64 位并行（f3）→ 再切出与总线严格锁拍的 DDR 上下沿双倍传输（f4）→ 29.19 GB/s（f5）
//   第三段 f6–f7：先聚焦 6T SRAM vs 1T1C DRAM 元件面积对比（f6）→ 再立即长出四级实测延迟阶梯柱（f7）
scene('fast', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 22;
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
  // 第一段（f1–f2，76.25–85.30 s）：f1 纯电直达 → f2 闪存整块擦除 vs 内存按字节就地改写
  // ════════════════════════════════════════════════════════════════
  const phaseA = h('div', 'abs', world); px(phaseA, 0, 0, 1920, 968);

  // 左卡（f1 立即在场）：内存纯电直达 + 按字节就地改写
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
  txt(cardA1, 'sans gold', '仅翻转末 2 比特（01 → 10）· 约 128.5 ns', 30, 276).style.cssText += ';font-size:26px;font-weight:800;';

  // 相邻字节 +0x01 纹丝不动
  txt(cardA1, 'mono muted', "相邻字节 +0x01：'B' (0x42) · 全程纹丝不动", 30, 340).style.fontSize = '25px';
  const bitsB = D.layout.bytes[1].bits.split('');
  for (let i = 0; i < 8; i++) {
    const bx = 30 + i * 96;
    svg('rect', { x: bx, y: 382, width: 84, height: 70, fill: C.board, stroke: C.line, 'stroke-width': 1.5 }, a1Svg);
    const bt = txt(cardA1, 'mono muted', bitsB[i], bx, 397);
    bt.style.cssText += ';width:84px;text-align:center;font-size:32px;font-weight:700;';
  }

  // 底部纯电直达铜箔走线（连续金脉冲）
  svg('rect', { x: 30, y: 516, width: 786, height: 152, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, a1Svg);
  txt(cardA1, 'mono gold', 'CPU 地址线 ━━━ 纯电直达目标电容（0 机械等待）', 54, 538).style.cssText += ';font-size:25px;font-weight:700;';
  svg('line', { x1: 62, y1: 614, x2: 784, y2: 614, stroke: C.bdr, 'stroke-width': 4 }, a1Svg);
  const elecPulse1 = svg('rect', { x: 62, y: 604, width: 84, height: 20, fill: C.gold }, a1Svg);
  const elecPulse2 = svg('rect', { x: 400, y: 604, width: 52, height: 20, fill: C.silk }, a1Svg);

  // 右侧 f1 阶段先显示「零机械等待对照卡」，f2 到达时精准切换为「闪存整块擦除」对比卡（不提前堆砌！）
  const f1Right = h('div', 'abs', phaseA); px(f1Right, 990, 200, 846, 704);
  const f1rSvg = svg('svg', { width: 846, height: 704, viewBox: '0 0 846 704' }, f1Right);
  svg('rect', { x: 0, y: 0, width: 846, height: 704, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, f1rSvg);
  txt(f1Right, 'mono gold', '纯电直达  vs  机械寻道', 34, 30).style.cssText += ';font-size:28px;font-weight:800;';
  svg('rect', { x: 34, y: 108, width: 778, height: 230, fill: C.pcb, stroke: C.gold, 'stroke-width': 2.5 }, f1rSvg);
  txt(f1Right, 'sans gold', '主内存（DRAM）· 纯电直达', 64, 134).style.cssText += ';font-size:30px;font-weight:800;';
  txt(f1Right, 'inter gold', '128.5 ns', 64, 198).style.cssText += ';font-size:78px;font-weight:900;';
  txt(f1Right, 'mono silk', '无转动部件 · 无寻道等待', 460, 224).style.fontSize = '26px';

  svg('rect', { x: 34, y: 382, width: 778, height: 230, fill: C.pcb, stroke: C.warn, 'stroke-width': 2 }, f1rSvg);
  txt(f1Right, 'sans silk', '7200 转机械硬盘 · 物理转动等待', 64, 408).style.cssText += ';font-size:30px;font-weight:700;';
  txt(f1Right, 'inter silk', '4,166,667 ns', 64, 474).style.cssText += ';font-size:66px;font-weight:900;';
  txt(f1Right, 'mono muted', '慢 32,415 倍以上', 552, 496).style.fontSize = '26px';

  hide(f1Right, tF2 - 0.28, { d: 0.18, y: -10 });

  // 右侧 f2 专属卡：固态硬盘 NAND 闪存必须整块擦除
  const cardA2 = h('div', 'abs', phaseA); px(cardA2, 990, 200, 846, 704);
  const a2Svg = svg('svg', { width: 846, height: 704, viewBox: '0 0 846 704' }, cardA2);
  svg('rect', { x: 0, y: 0, width: 846, height: 704, fill: C.deep, stroke: C.warn, 'stroke-width': 2.5 }, a2Svg);
  txt(cardA2, 'sans silk', '对比 · 闪存（SSD）：先整块擦除，不能单字节改', 30, 24).style.cssText += ';font-size:31px;font-weight:900;';
  txt(cardA2, 'mono muted', 'NAND 物理结构：按页（4–16 KB）写，按整块（数 MB）擦', 30, 74).style.fontSize = '25px';

  const flashPages = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      const px0 = 30 + c * 98;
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
  const eraseBar = svg('rect', { x: 30, y: 130, width: 12, height: 326, fill: C.warn, opacity: 0 }, a2Svg);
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
  // 第二段（f3–f5，85.45–99.75 s）：f3 整行预开与 64 位并行 → f4 锁拍 DDR 双沿 → f5 29.19 GB/s
  // ════════════════════════════════════════════════════════════════
  const phaseB = h('div', 'abs', world); px(phaseB, 0, 0, 1920, 968);
  const bSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseB);

  // 左侧常驻：已预开的行缓存（8 个相邻字节 A..H）+ 8 条 64-bit 并行通道 + CPU 接收端
  svg('rect', { x: 84, y: 200, width: 884, height: 154, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  txt(phaseB, 'mono gold', '② 已预开的行缓存（Row Buffer）· 8 个相邻字节直接就绪', 110, 214).style.cssText += ';font-size:25px;font-weight:800;';

  const lanePackets1 = []; // 上升沿（金色）8 通道数据包
  const lanePackets2 = []; // 下降沿（纯白，DDR 激活后同步飞驰！）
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

  // 右侧 f3 先展示「整行预开命中」说明卡（不提前剧透 DDR！），f4 再切换为 DDR 双沿示波窗
  const f3HitCard = h('div', 'abs', phaseB); px(f3HitCard, 1004, 200, 832, 314);
  const f3hSvg = svg('svg', { width: 832, height: 314, viewBox: '0 0 832 314' }, f3HitCard);
  svg('rect', { x: 0, y: 0, width: 832, height: 314, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, f3hSvg);
  txt(f3HitCard, 'mono gold', '行缓存命中（Row Buffer Hit）', 32, 26).style.cssText += ';font-size:28px;font-weight:800;';
  txt(f3HitCard, 'sans silk wrap', '整行已锁在行缓存，B–H 直接并行送出。', 32, 108).style.cssText += ';width:768px;font-size:32px;line-height:1.5;';
  txt(f3HitCard, 'mono muted', '单次并行宽度：64 bit = 8 字节', 32, 246).style.fontSize = '26px';
  hide(f3HitCard, tF4 - 0.26, { d: 0.18, y: -10 });

  // 右上 f4 专属：DDR 时钟方波示波窗（与左侧总线数据包严格同频锁拍！）
  const ddrScope = h('div', 'abs', phaseB); px(ddrScope, 1004, 200, 832, 314);
  const dsSvg = svg('svg', { width: 832, height: 314, viewBox: '0 0 832 314' }, ddrScope);
  svg('rect', { x: 0, y: 0, width: 832, height: 314, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, dsSvg);
  txt(ddrScope, 'mono gold', '时钟信号 · DDR 上升沿（金）与下降沿（白）各传一次', 30, 18).style.cssText += ';font-size:25px;font-weight:800;';
  svg('polyline', {
    points: '40,230 110,230 110,132 260,132 260,230 410,230 410,132 560,132 560,230 710,230 710,132 792,132',
    fill: 'none', stroke: C.gold, 'stroke-width': 4.5,
  }, dsSvg);
  const edgeDots = [
    { x: 110, y: 181, rise: true },
    { x: 260, y: 181, rise: false },
    { x: 410, y: 181, rise: true },
    { x: 560, y: 181, rise: false },
    { x: 710, y: 181, rise: true },
  ].map((pt) => {
    const c = svg('circle', { cx: pt.x, cy: pt.y, r: 10, fill: pt.rise ? C.gold : C.silk }, dsSvg);
    return { ...pt, el: c };
  });
  const clkCursor = svg('line', { x1: 40, y1: 110, x2: 40, y2: 246, stroke: C.silk, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, dsSvg);
  txt(ddrScope, 'mono gold', '↑ 上升沿传 8 B（金包）', 40, 68).style.cssText += ';font-size:25px;font-weight:800;';
  txt(ddrScope, 'mono silk', '↓ 下降沿再传 8 B（白包 · 单周期 16 B）', 40, 260).style.cssText += ';font-size:25px;font-weight:800;';
  show(ddrScope, tF4 + 0.04, { d: 0.28, y: 10 });

  // 右中：F31 DDR 术语定义注解（f4 出现）
  const glossDDR = makeGloss(
    phaseB, 1004, 536, 832, 'DDR',
    'DDR（双倍数据速率）',
    '同一时钟周期的上升沿与下降沿各传一次数据，速率翻倍。'
  );
  show(glossDDR, T('f4', 'D') - 0.1, { d: 0.35, y: 10 });

  // 右下：本机实测连续带宽英雄读数卡（f5 出现，立即起跳）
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
  // 第三段（f6–f7，99.85–110.25 s）：f6 6T SRAM vs 1T1C DRAM 面积密度对照 → f7 四级延迟阶梯立即出柱！
  // ════════════════════════════════════════════════════════════════
  const phaseC = h('div', 'abs', world); px(phaseC, 0, 0, 1920, 968);
  const cSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseC);

  // 左上：6T SRAM
  svg('rect', { x: 84, y: 200, width: 516, height: 320, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  txt(phaseC, 'mono gold', 'CPU 缓存 · SRAM（1 bit = 6 晶体管）', 110, 218).style.cssText += ';font-size:25px;font-weight:800;';
  const sramCells = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const tx = 132 + c * 148;
      const ty = 278 + r * 92;
      const rect = svg('rect', { x: tx, y: ty, width: 112, height: 64, fill: C.board, stroke: C.gold, 'stroke-width': 2 }, cSvg);
      const lb = txt(phaseC, 'mono silk', `T${r * 3 + c + 1}`, tx, ty + 16);
      lb.style.cssText += ';width:112px;text-align:center;font-size:28px;font-weight:800;';
      sramCells.push({ rect, lb, idx: r * 3 + c });
    }
  }
  svg('line', { x1: 188, y1: 342, x2: 188, y2: 370, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 336, y1: 342, x2: 336, y2: 370, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 484, y1: 342, x2: 484, y2: 370, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  svg('line', { x1: 244, y1: 310, x2: 280, y2: 310, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 392, y1: 310, x2: 428, y2: 310, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 244, y1: 402, x2: 280, y2: 402, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 392, y1: 402, x2: 428, y2: 402, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  txt(phaseC, 'sans silk', '无需刷新 · 极快 · 占芯片面积大', 110, 466).style.cssText += ';font-size:26px;font-weight:700;';

  // 中上：DRAM 1T1C 紧凑对照
  svg('rect', { x: 624, y: 200, width: 344, height: 320, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, cSvg);
  txt(phaseC, 'mono silk', '主内存 · DRAM（1T+1C）', 648, 218).style.cssText += ';font-size:25px;font-weight:800;';
  svg('rect', { x: 696, y: 316, width: 86, height: 72, fill: C.board, stroke: C.muted, 'stroke-width': 2 }, cSvg);
  const dt1 = txt(phaseC, 'mono silk', '1T', 696, 334); dt1.style.cssText += ';width:86px;text-align:center;font-size:30px;font-weight:800;';
  svg('line', { x1: 782, y1: 352, x2: 814, y2: 352, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  svg('rect', { x: 814, y: 316, width: 84, height: 72, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  const dc1 = txt(phaseC, 'mono deep', '1C', 814, 334); dc1.style.cssText += ';width:84px;text-align:center;font-size:30px;font-weight:900;';
  txt(phaseC, 'sans muted', '面积小得多 · 便宜大容量', 648, 466).style.cssText += ';font-size:26px;font-weight:700;';

  // 右上：F31 SRAM 术语定义注解 + f7 容量权衡条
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

  // 底部 f6 专属：同面积硅片元件成本直觉对照（彻底消除原来 4 秒的空柱图表 Bug！）
  const f6Foot = h('div', 'abs', phaseC); px(f6Foot, 84, 548, 1752, 364);
  const f6fSvg = svg('svg', { width: 1752, height: 364, viewBox: '0 0 1752 364' }, f6Foot);
  svg('rect', { x: 0, y: 0, width: 1752, height: 364, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, f6fSvg);
  txt(f6Foot, 'mono gold', '为什么不全用 SRAM？单比特开销对照', 32, 26).style.cssText += ';font-size:26px;font-weight:800;';
  // SRAM 6T 宽条 vs DRAM 1T1C 紧凑条
  txt(f6Foot, 'sans gold', 'SRAM（6 晶体管 / bit）', 32, 114).style.cssText += ';font-size:30px;font-weight:800;';
  svg('rect', { x: 420, y: 104, width: 960, height: 54, fill: C.gold }, f6fSvg);
  txt(f6Foot, 'mono silk', '极快 · 贵且占面积', 1412, 116).style.cssText += ';font-size:28px;font-weight:800;';
  txt(f6Foot, 'sans silk', 'DRAM（1T + 1C / bit）', 32, 224).style.cssText += ';font-size:30px;font-weight:800;';
  svg('rect', { x: 420, y: 214, width: 180, height: 54, fill: C.row, stroke: C.gold, 'stroke-width': 2 }, f6fSvg);
  txt(f6Foot, 'mono muted', '省出大面积换取几十 GB 容量', 636, 226).style.fontSize = '28px';
  hide(f6Foot, tF7 - 0.26, { d: 0.16, y: -10 });

  // 底部 f7 专属：本机实测四级存储延迟阶梯（进场即刻长出柱子，0 秒空窗！）
  const f7Chart = h('div', 'abs', phaseC); px(f7Chart, 84, 548, 1752, 364);
  const f7Svg = svg('svg', { width: 1752, height: 364, viewBox: '0 0 1752 364' }, f7Chart);
  svg('rect', { x: 0, y: 0, width: 1752, height: 364, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, f7Svg);
  txt(f7Chart, 'mono gold', '本机实测四级存储延迟阶梯（02 / 03 实验 · 对数比例）', 32, 18).style.cssText += ';font-size:25px;font-weight:800;';

  const tiers = [
    { name: 'CPU L1 缓存 (SRAM)', w: 94,  col: C.silk, val: '1.59 ns',   sub: '几十 MB' },
    { name: 'DDR5 主内存 (DRAM)', w: 380, col: C.gold, val: '128.5 ns',  sub: '几十 GB' },
    { name: 'NVMe 固态硬盘 (SSD)', w: 770, col: C.row,  val: '112.2 µs',  sub: '慢 873×' },
    { name: '7200 转机械硬盘半圈', w: 960, col: C.warn, val: '4.17 ms',   sub: '慢 32,415×' },
  ];
  const tierBars = [];
  const tierHL = svg('rect', { x: 20, y: 66, width: 1712, height: 60, fill: C.pcb, opacity: 0.55 }, f7Svg);
  tiers.forEach((tr, i) => {
    const ry = 74 + i * 70;
    const nm = txt(f7Chart, 'sans ' + (i === 1 ? 'gold' : 'silk'), tr.name, 32, ry + 8);
    nm.style.cssText += ';font-size:28px;font-weight:800;';
    const bar = svg('rect', { x: 370, y: ry + 4, width: 0, height: 42, fill: tr.col }, f7Svg);
    const val = txt(f7Chart, 'inter ' + (i === 1 ? 'gold' : 'silk'), tr.val, 1372, ry + 4);
    val.style.cssText += ';font-size:34px;font-weight:900;';
    const sub = txt(f7Chart, 'mono muted', tr.sub, 1562, ry + 10);
    sub.style.fontSize = '24px';
    tierBars.push({ bar, targetW: tr.w, y: ry - 8 });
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

  // ── 连续纯函数驱动（全分支由 t 唯一决定，零历史依赖）──
  const tFlip = T('f2', '能');
  const tErase = T('f2', '闪');
  const tDDR = T('f4', 'D');

  F((t) => {
    // 1. Phase A：纯电脉冲 + 干净的 2 比特就地改写（0 用金边框不误用红报错！）+ 闪存整块擦除
    const dtA = Math.max(0, t - s.start);
    const p1 = (dtA * 0.9) % 1;
    const p2 = (dtA * 0.9 + 0.5) % 1;
    elecPulse1.setAttribute('x', (62 + p1 * 638).toFixed(1));
    elecPulse2.setAttribute('x', (62 + p2 * 670).toFixed(1));

    const flipped = t >= tFlip;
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
      const ep = clamp((t - tErase) / 2.2, 0, 1);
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

    // 2. Phase B：8 通道数据包与 DDR 时钟光标严格同频锁拍（上升沿金包，DDR 开后下降沿同步发白包！）
    const ddrOn = t >= tDDR;
    const cyclesPerSec = t >= tF5 ? 1.35 : (ddrOn ? 0.95 : 0.65);
    const dtB = Math.max(0, t - tF3);
    const cyc = (dtB * cyclesPerSec) % 1;        // 1 个完整时钟周期 [0, 1)
    const cycFall = (cyc + 0.5) % 1;             // 差半周期：恰好落在下降沿！

    lanePackets1.forEach((pk) => {
      pk.setAttribute('y', (360 + cyc * 284).toFixed(1));
    });
    lanePackets2.forEach((pk) => {
      pk.setAttribute('opacity', ddrOn ? '1' : '0');
      pk.setAttribute('y', (360 + cycFall * 284).toFixed(1));
    });

    // 示波窗共 2.5 周期（每周期 300px：110→410→710），光标严格按 cyclesPerSec 推进
    const scopePos = ((dtB * cyclesPerSec) % 2.5) / 2.5;
    const cx = 40 + scopePos * 752;
    clkCursor.setAttribute('x1', cx.toFixed(1));
    clkCursor.setAttribute('x2', cx.toFixed(1));
    edgeDots.forEach((ed) => {
      const near = Math.abs(cx - ed.x) < 42;
      const active = ed.rise || ddrOn;
      ed.el.setAttribute('r', near && active ? '14' : (active ? '9' : '5'));
      ed.el.setAttribute('opacity', active ? '1' : '0.3');
    });

    // 3. Phase C：6T SRAM 双稳态交替脉冲 + f7 四级阶梯高亮条
    const dtC = Math.max(0, t - tF6);
    const phase = Math.floor(dtC * 2.2) % 2;
    sramCells.forEach((sc) => {
      const lit = (sc.idx % 2) === phase;
      sc.rect.setAttribute('fill', lit ? C.row : C.board);
      sc.rect.setAttribute('stroke', lit ? C.gold : C.bdr);
    });
    const hiIdx = t < tF7 + 1.0 ? 0 : (Math.floor((t - tF7 - 1.0) / 1.1) % 4);
    tierHL.setAttribute('y', String(tierBars[hiIdx].y));
  });
});
