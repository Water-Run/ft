// 第 04 场（76.25–110.25 s）：为什么快 —— ① 纯电直达与按字节就地改写 vs 闪存整块擦除 → ② 整行预开 + 64 位并行 + DDR 双沿（29.19 GB/s）→ ③ SRAM 6T 缓存与四级延迟阶梯
scene('fast', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 28;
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
  // 第一段（f1–f2，76.35–85.30 s）：纯电直达 + 按字节就地改写 vs 闪存整块擦除
  // ════════════════════════════════════════════════════════════════
  const phaseA = h('div', 'abs', world); px(phaseA, 0, 0, 1920, 968);
  const aSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseA);

  // 左卡：内存按字节就地改写（真实数据来自 LAB_DATA.layout.inplace_update）
  svg('rect', { x: 84, y: 200, width: 846, height: 704, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, aSvg);
  txt(phaseA, 'sans gold', '① 内存（DRAM）：纯电直达，按字节就地改写', 114, 224).style.cssText += ';font-size:32px;font-weight:900;';
  txt(phaseA, 'mono muted', '实测 01_mem_layout.c · 无机械等待 · 不牵动相邻字节', 114, 274).style.fontSize = '25px';

  const bitsBefore = D.layout.inplace_update.before_bits.split(''); // 01000001
  const bitsAfter = D.layout.inplace_update.after_bits.split('');   // 01000010
  const row0Hdr = txt(phaseA, 'mono gold', "字节 +0x00：'A' (0x41)  →  准备就地改写", 114, 330);
  row0Hdr.style.cssText += ';font-size:26px;font-weight:800;';

  const bitCellsA = [];
  const bitTxtsA = [];
  for (let i = 0; i < 8; i++) {
    const bx = 114 + i * 96;
    const isOne = bitsBefore[i] === '1';
    const rect = svg('rect', {
      x: bx, y: 374, width: 84, height: 86,
      fill: isOne ? C.gold : C.board, stroke: i >= 6 ? C.gold : C.bdr, 'stroke-width': 2,
    }, aSvg);
    const bt = txt(phaseA, 'mono', bitsBefore[i], bx, 394);
    bt.style.cssText += `;width:84px;text-align:center;font-size:40px;font-weight:900;color:${isOne ? C.deep : C.silk};`;
    bitCellsA.push(rect);
    bitTxtsA.push(bt);
  }
  const flipBadge = txt(phaseA, 'sans gold', '仅翻转末 2 比特（01 → 10）· 约 128.5 ns', 114, 476);
  flipBadge.style.cssText += ';font-size:26px;font-weight:800;';

  // 相邻字节 +0x01 纹丝不动
  txt(phaseA, 'mono muted', "相邻字节 +0x01：'B' (0x42)  ·  全程保持不变", 114, 540).style.fontSize = '25px';
  const bitsB = D.layout.bytes[1].bits.split('');
  for (let i = 0; i < 8; i++) {
    const bx = 114 + i * 96;
    svg('rect', { x: bx, y: 582, width: 84, height: 70, fill: C.board, stroke: C.line, 'stroke-width': 1.5 }, aSvg);
    const bt = txt(phaseA, 'mono muted', bitsB[i], bx, 597);
    bt.style.cssText += ';width:84px;text-align:center;font-size:32px;font-weight:700;';
  }

  // 底部纯电直达走线脉冲（连续驱动，保持画面鲜活）
  svg('rect', { x: 114, y: 716, width: 786, height: 152, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, aSvg);
  txt(phaseA, 'mono gold', 'CPU 地址总线  ━━━  纯电信号直达单元（0 机械等待）', 138, 738).style.cssText += ';font-size:25px;font-weight:700;';
  svg('line', { x1: 146, y1: 814, x2: 868, y2: 814, stroke: C.bdr, 'stroke-width': 4 }, aSvg);
  const elecPulse1 = svg('rect', { x: 146, y: 804, width: 84, height: 20, fill: C.gold }, aSvg);
  const elecPulse2 = svg('rect', { x: 480, y: 804, width: 52, height: 20, fill: C.silk }, aSvg);

  // 右卡：固态硬盘 NAND 闪存整块擦除对比
  svg('rect', { x: 990, y: 200, width: 846, height: 704, fill: C.deep, stroke: C.warn, 'stroke-width': 2.5 }, aSvg);
  txt(phaseA, 'sans warn', '对比 · 闪存（SSD）：无法单字节改写，先整块擦除', 1020, 224).style.cssText += ';font-size:31px;font-weight:900;';
  txt(phaseA, 'mono muted', 'NAND 物理结构：按页（4–16 KB）写，按整块（数 MB）擦', 1020, 274).style.fontSize = '25px';

  // 4×8 闪存擦除块网格（32 页，只改 1 个字节却必须搬移并擦除整块）
  const flashPages = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 8; c++) {
      const px0 = 1020 + c * 98;
      const py0 = 336 + r * 82;
      const isTarget = r === 1 && c === 2;
      const rect = svg('rect', {
        x: px0, y: py0, width: 86, height: 66,
        fill: isTarget ? C.gold : C.board,
        stroke: isTarget ? C.silk : C.bdr,
        'stroke-width': isTarget ? 3 : 1.5,
      }, aSvg);
      flashPages.push({ el: rect, r, c, isTarget });
    }
  }
  const eraseBar = svg('rect', { x: 1020, y: 330, width: 12, height: 326, fill: C.warn, opacity: 0 }, aSvg);
  const flashCap = txt(phaseA, 'sans warn', '只想改 1 格 → 必须搬走有效页，整块全部擦除再重写', 1020, 676);
  flashCap.style.cssText += ';font-size:27px;font-weight:800;';

  // 右下对照数字栏
  svg('rect', { x: 1020, y: 736, width: 786, height: 132, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, aSvg);
  txt(phaseA, 'mono muted', '同机实测随机访问延迟', 1048, 756).style.fontSize = '25px';
  txt(phaseA, 'inter gold', '128.5 ns', 1048, 798).style.cssText += ';font-size:44px;font-weight:900;';
  txt(phaseA, 'sans muted', 'vs', 1296, 808).style.cssText += ';font-size:30px;font-weight:700;';
  txt(phaseA, 'inter warn', '112,162 ns', 1354, 798).style.cssText += ';font-size:44px;font-weight:900;';
  txt(phaseA, 'mono warn', '慢 873×', 1656, 808).style.cssText += ';font-size:32px;font-weight:800;';

  show(phaseA, s.start + 0.08, { d: 0.3, y: 12 });
  hide(phaseA, tF3 - 0.22, { d: 0.22, y: -12 });
  sfx('blip', T('f1', '纯'), { g: 0.6, p: -0.35 });
  sfx('chime', T('f1', '直'), { g: 0.55, p: -0.2 });
  sfx('error', T('f2', '擦'), { g: 0.65, p: 0.35 });
  sfx('tick', T('f2', '字'), { g: 0.55, p: -0.25 });
  sfx('pop', T('f2', '改'), { g: 0.7, p: -0.3 });

  // ════════════════════════════════════════════════════════════════
  // 第二段（f3–f5，85.45–99.75 s）：整行预开 + 64 位宽并行总线 + DDR 双沿 + 29.19 GB/s
  // ════════════════════════════════════════════════════════════════
  const phaseB = h('div', 'abs', world); px(phaseB, 0, 0, 1920, 968);
  const bSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseB);

  // 左上：已预开行缓存中的 8 个相邻真实字节（A..H）
  svg('rect', { x: 84, y: 200, width: 884, height: 154, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  txt(phaseB, 'mono gold', '② 已预开的行缓存（Row Buffer）· 8 个相邻字节直接就绪', 110, 214).style.cssText += ';font-size:25px;font-weight:800;';

  const busBytes = [];
  const lanePackets1 = [];
  const lanePackets2 = [];
  D.layout.bytes.forEach((it, idx) => {
    const bx = 110 + idx * 105;
    const cx = bx + 46;
    const rect = svg('rect', { x: bx, y: 256, width: 92, height: 82, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, bSvg);
    const ch = txt(phaseB, 'mono deep', it.char, bx, 260);
    ch.style.cssText += ';width:92px;text-align:center;font-size:38px;font-weight:900;';
    const hx = txt(phaseB, 'mono deep', it.hex, bx, 304);
    hx.style.cssText += ';width:92px;text-align:center;font-size:24px;font-weight:700;';
    busBytes.push(rect);

    // 8 条垂直 64-bit 并行铜箔通道（每通道 = 8 bit = 1 字节）
    svg('line', { x1: cx, y1: 354, x2: cx, y2: 690, stroke: C.bdr, 'stroke-width': 8 }, bSvg);
    svg('line', { x1: cx, y1: 354, x2: cx, y2: 690, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
    // 上升沿 & 下降沿两拨并行数据包（DDR 期间同时飞驰）
    lanePackets1.push(svg('rect', { x: cx - 10, y: 370, width: 20, height: 42, fill: C.gold }, bSvg));
    lanePackets2.push(svg('rect', { x: cx - 10, y: 520, width: 20, height: 42, fill: C.silk, opacity: 0 }, bSvg));
  });

  // 通道腰部标签（深底遮挡铜线，绝不压字）
  svg('rect', { x: 256, y: 492, width: 540, height: 56, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  const busMidLbl = txt(phaseB, 'mono gold', '64 位宽并行总线  =  8 字节同时传输', 256, 504);
  busMidLbl.style.cssText += ';width:540px;text-align:center;font-size:28px;font-weight:900;';

  // 左下：内存控制器 / CPU 接收端
  svg('rect', { x: 84, y: 690, width: 884, height: 214, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, bSvg);
  txt(phaseB, 'mono gold', 'CPU 一次收齐 64 位字（8 字节并行）', 112, 712).style.cssText += ';font-size:26px;font-weight:800;';
  txt(phaseB, 'mono silk', D.layout.word64_hex + '  ("ABCDEFGH")', 112, 760).style.cssText += ';font-size:32px;font-weight:900;';
  txt(phaseB, 'sans muted', '整行已在行缓存里，连续突发读取无需反复开行，每 64 B 仅 2.19 ns', 112, 834).style.fontSize = '25px';

  // 右上：DDR 时钟方波双沿采样示波窗（y=200..514）
  svg('rect', { x: 1004, y: 200, width: 832, height: 314, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, bSvg);
  txt(phaseB, 'mono gold', '时钟信号 · DDR 上升沿与下降沿各传一次', 1034, 218).style.cssText += ';font-size:26px;font-weight:800;';
  // 2.5 个周期的清晰方波（高 y=322，低 y=424）
  svg('polyline', {
    points: '1044,424 1114,424 1114,322 1264,322 1264,424 1414,424 1414,322 1564,322 1564,424 1714,424 1714,322 1796,322',
    fill: 'none', stroke: C.gold, 'stroke-width': 4.5,
  }, bSvg);
  // 5 个边沿触发标记（3 个上升沿 + 2 个下降沿）
  const edgeDots = [
    { x: 1114, y: 373, rise: true },
    { x: 1264, y: 373, rise: false },
    { x: 1414, y: 373, rise: true },
    { x: 1564, y: 373, rise: false },
    { x: 1714, y: 373, rise: true },
  ].map((pt) => {
    const c = svg('circle', { cx: pt.x, cy: pt.y, r: 10, fill: pt.rise ? C.gold : C.silk }, bSvg);
    return { ...pt, el: c };
  });
  const clkCursor = svg('line', { x1: 1044, y1: 296, x2: 1044, y2: 446, stroke: C.silk, 'stroke-width': 2.5, 'stroke-dasharray': '5 4' }, bSvg);

  txt(phaseB, 'mono gold', '↑ 上升沿传 8 B', 1044, 266).style.cssText += ';font-size:25px;font-weight:800;';
  txt(phaseB, 'mono silk', '↓ 下降沿再传 8 B（单周期 16 B）', 1044, 456).style.cssText += ';font-size:25px;font-weight:800;';

  // 右中：F31 DDR 术语定义注解（y=536..712）
  const glossDDR = makeGloss(
    phaseB, 1004, 536, 832, 'DDR',
    'DDR（双倍数据速率）',
    'Double Data Rate：内存总线在同一个时钟周期的上升沿与下降沿各传一次数据，不提主频即可让传输速率翻倍。'
  );
  show(glossDDR, T('f4', 'D') - 0.1, { d: 0.35, y: 10 });

  // 右下：本机实测连续带宽英雄读数卡（y=732..904）
  const bwCard = blk(phaseB, 'box-gold', 1004, 732, 832, 172);
  const bwLbl = txt(phaseB, 'mono muted', '本机 DDR5 实测连续读取（4 线程 · 256 MB）', 1034, 750); bwLbl.style.fontSize = '25px';
  const bwNum = txt(phaseB, 'inter gold', '0.00 GB/s', 1034, 798); bwNum.style.cssText += ';font-size:66px;font-weight:900;';
  const bwSub = txt(phaseB, 'mono silk', '单线程 13.46 GB/s', 1510, 818); bwSub.style.cssText += ';font-size:26px;font-weight:700;';

  show(phaseB, tF3 - 0.04, { d: 0.32, y: 12 });
  hide(phaseB, tF6 - 0.22, { d: 0.22, y: -12 });
  show([bwCard, bwLbl, bwNum, bwSub], tF5 - 0.1, { d: 0.32, y: 10 });
  countTo(bwNum, 0, D.hierarchy.seq_4t_gbs, T('f5', '连'), 1.35, (v) => `${v.toFixed(2)} GB/s`);

  sfx('blip', T('f3', '整'), { g: 0.6, p: -0.3 });
  sfx('pop', T('f3', '并'), { g: 0.62, p: 0 });
  sfx('chime', T('f4', 'D'), { g: 0.6, p: 0.3 });
  sfx('tick', T('f4', '上'), { g: 0.6, p: 0.25 });
  sfx('tick', T('f4', '下'), { g: 0.6, p: 0.35 });
  sfx('riser', T('f5', '连'), { g: 0.55, p: 0.2 });
  sfx('thud', T('f5', '二'), { g: 0.78, p: 0.3 });

  // ════════════════════════════════════════════════════════════════
  // 第三段（f6–f7，99.85–110.25 s）：SRAM 6T 缓存 vs DRAM 1T1C + 本机四级延迟阶梯
  // ════════════════════════════════════════════════════════════════
  const phaseC = h('div', 'abs', world); px(phaseC, 0, 0, 1920, 968);
  const cSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, phaseC);

  // 左上：6T SRAM vs 1T1C DRAM 物理元件数对照
  svg('rect', { x: 84, y: 200, width: 516, height: 320, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  txt(phaseC, 'mono gold', 'CPU 缓存 · SRAM（1 bit = 6 晶体管）', 110, 218).style.cssText += ';font-size:25px;font-weight:800;';
  // 6 颗晶体管互锁双稳态阵列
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
  // 交叉耦合连接线（画在两行空隙之间，不压字）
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
  svg('rect', { x: 682, y: 310, width: 100, height: 84, fill: C.board, stroke: C.muted, 'stroke-width': 2 }, cSvg);
  const dt1 = txt(phaseC, 'mono silk', '1T', 682, 332); dt1.style.cssText += ';width:100px;text-align:center;font-size:32px;font-weight:800;';
  svg('line', { x1: 782, y1: 352, x2: 816, y2: 352, stroke: C.gold, 'stroke-width': 3 }, cSvg);
  svg('rect', { x: 816, y: 310, width: 96, height: 84, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, cSvg);
  const dc1 = txt(phaseC, 'mono deep', '1C', 816, 332); dc1.style.cssText += ';width:96px;text-align:center;font-size:32px;font-weight:900;';
  txt(phaseC, 'sans muted', '面积小得多 · 便宜大容量', 648, 466).style.cssText += ';font-size:26px;font-weight:700;';

  // 右上：F31 SRAM 术语定义注解 + 容量速度权衡条
  const glossSRAM = makeGloss(
    phaseC, 1004, 200, 832, 'SRAM',
    'SRAM（静态随机存取存储器）',
    'CPU 片内缓存电路：每比特用 6 个晶体管构成双稳态锁存器，通电无需刷新、延迟低至纳秒级，但贵且占地大。'
  );
  show(glossSRAM, T('f6', 'S') - 0.1, { d: 0.35, y: 10 });

  const tradeBox = blk(phaseC, 'box-bdr', 1004, 412, 832, 108);
  const trL1 = txt(phaseC, 'mono muted', 'L1 实测延迟', 1034, 428); trL1.style.fontSize = '24px';
  const trL1v = txt(phaseC, 'inter gold', '1.59 ns', 1034, 462); trL1v.style.cssText += ';font-size:40px;font-weight:900;';
  const trCap = txt(phaseC, 'mono muted', '片内缓存总量上限', 1296, 428); trCap.style.fontSize = '24px';
  const trCapv = txt(phaseC, 'sans warn', '几十 MB（贵且大）', 1296, 464); trCapv.style.cssText += ';font-size:34px;font-weight:900;';
  show([tradeBox, trL1, trL1v, trCap, trCapv], tF7 - 0.1, { d: 0.32, y: 10 });

  // 底部全宽：四级存储本机实测延迟阶梯（y=548..912）
  svg('rect', { x: 84, y: 548, width: 1752, height: 364, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, cSvg);
  txt(phaseC, 'mono gold', '本机实测四级存储延迟阶梯（02 / 03 实验 · 对数比例）', 116, 566).style.cssText += ';font-size:25px;font-weight:800;';

  const tiers = [
    { name: 'CPU L1 缓存 (SRAM)', w: 94,  col: C.silk, val: '1.59 ns',   sub: '几十 MB' },
    { name: 'DDR5 主内存 (DRAM)', w: 380, col: C.gold, val: '128.5 ns',  sub: '几十 GB' },
    { name: 'NVMe 固态硬盘 (SSD)', w: 770, col: C.row,  val: '112.2 µs',  sub: '慢 873×' },
    { name: '7200 转机械硬盘半圈', w: 960, col: C.warn, val: '4.17 ms',   sub: '慢 32,415×' },
  ];
  const tierBars = [];
  const tierHL = svg('rect', { x: 104, y: 614, width: 1712, height: 60, fill: C.pcb, opacity: 0.55 }, cSvg);
  tiers.forEach((tr, i) => {
    const ry = 622 + i * 70;
    const nm = txt(phaseC, 'sans ' + (i === 1 ? 'gold' : 'silk'), tr.name, 116, ry + 8);
    nm.style.cssText += ';font-size:28px;font-weight:800;';
    const bar = svg('rect', { x: 454, y: ry + 4, width: 0, height: 42, fill: tr.col }, cSvg);
    const val = txt(phaseC, 'inter ' + (i === 1 ? 'gold' : (i === 3 ? 'warn' : 'silk')), tr.val, 1456, ry + 4);
    val.style.cssText += ';font-size:34px;font-weight:900;';
    const sub = txt(phaseC, 'mono muted', tr.sub, 1646, ry + 10);
    sub.style.fontSize = '24px';
    tierBars.push({ bar, targetW: tr.w, y: ry - 8 });
  });

  show(phaseC, tF6 - 0.04, { d: 0.32, y: 12 });
  tierBars.forEach((tb, i) => {
    fromTo(tb.bar, tF7 - 0.05 + i * 0.14, { attr: { width: 0 } }, { attr: { width: tb.targetW }, duration: 0.55, ease: 'power3.out' });
  });

  sfx('blip', T('f6', 'S'), { g: 0.62, p: -0.25 });
  sfx('tick', T('f6', '六'), { g: 0.58, p: -0.35 });
  sfx('chime', T('f7', '一'), { g: 0.65, p: 0 });
  sfx('thud', T('f7', '贵'), { g: 0.65, p: 0.25 });
  sfx('pop', T('f7', '兆'), { g: 0.58, p: 0.3 });

  // ── 连续纯函数驱动（确保三段均无 >2.5s 静止）──
  const tFlip = T('f2', '改');
  const tErase = T('f2', '闪');
  const tDDR = T('f4', 'D');

  F((t) => {
    // 1. Phase A：纯电脉冲 + A→B 仅翻 2 比特 + 闪存整块擦除扫描
    if (t < tF3) {
      const p1 = ((t - s.start) * 0.9) % 1;
      const p2 = ((t - s.start) * 0.9 + 0.5) % 1;
      elecPulse1.setAttribute('x', (146 + p1 * 638).toFixed(1));
      elecPulse2.setAttribute('x', (146 + p2 * 670).toFixed(1));

      const flipped = t >= tFlip;
      row0Hdr.textContent = flipped
        ? "字节 +0x00：'B' (0x42)  ·  就地改写完成！"
        : "字节 +0x00：'A' (0x41)  →  准备就地改写";
      for (let i = 0; i < 8; i++) {
        const ch = flipped ? bitsAfter[i] : bitsBefore[i];
        const isOne = ch === '1';
        const changed = flipped && i >= 6;
        bitCellsA[i].setAttribute('fill', changed ? (isOne ? C.gold : C.warn) : (isOne ? C.gold : C.board));
        bitCellsA[i].setAttribute('stroke', changed ? C.silk : (i >= 6 ? C.gold : C.bdr));
        bitTxtsA[i].textContent = ch;
        bitTxtsA[i].style.color = isOne ? C.deep : C.silk;
      }

      if (t >= tErase) {
        const ep = clamp((t - tErase) / 2.2, 0, 1);
        const barX = 1020 + ep * 774;
        eraseBar.setAttribute('opacity', ep < 0.98 ? '1' : '0');
        eraseBar.setAttribute('x', barX.toFixed(1));
        flashPages.forEach((fp) => {
          const swept = 1020 + fp.c * 98 < barX;
          if (swept) {
            fp.el.setAttribute('fill', C.warn);
            fp.el.setAttribute('stroke', C.silk);
          } else {
            fp.el.setAttribute('fill', fp.isTarget ? C.gold : C.board);
            fp.el.setAttribute('stroke', fp.isTarget ? C.silk : C.bdr);
          }
        });
      }
    }

    // 2. Phase B：8 通道并行数据包飞驰 + DDR 时钟光标扫过上下沿
    if (t >= tF3 - 0.1 && t < tF6) {
      const ddrOn = t >= tDDR;
      const spd = t >= tF5 ? 1.55 : (ddrOn ? 1.15 : 0.72);
      const u1 = ((t - tF3) * spd) % 1;
      const u2 = ((t - tF3) * spd + 0.5) % 1;
      lanePackets1.forEach((pk, idx) => {
        const y = 360 + ((u1 + idx * 0.03) % 1) * 284;
        pk.setAttribute('y', y.toFixed(1));
      });
      lanePackets2.forEach((pk, idx) => {
        pk.setAttribute('opacity', ddrOn ? '1' : '0');
        const y = 360 + ((u2 + idx * 0.03) % 1) * 284;
        pk.setAttribute('y', y.toFixed(1));
      });

      // 时钟扫频线 + 上下沿发光脉冲
      const cp = ((t - tF3) * 0.42) % 1;
      const cx = 1044 + cp * 752;
      clkCursor.setAttribute('x1', cx.toFixed(1));
      clkCursor.setAttribute('x2', cx.toFixed(1));
      edgeDots.forEach((ed) => {
        const near = Math.abs(cx - ed.x) < 42;
        const active = ed.rise || ddrOn;
        ed.el.setAttribute('r', near && active ? '14' : (active ? '9' : '5'));
        ed.el.setAttribute('opacity', active ? '1' : '0.3');
      });
    }

    // 3. Phase C：6T SRAM 双稳态交替闪烁 + 四级阶梯高亮游标
    if (t >= tF6 - 0.1) {
      const phase = Math.floor((t - tF6) * 2.2) % 2;
      sramCells.forEach((sc) => {
        const lit = (sc.idx % 2) === phase;
        sc.rect.setAttribute('fill', lit ? C.row : C.board);
        sc.rect.setAttribute('stroke', lit ? C.gold : C.bdr);
      });
      const hiIdx = t < tF7 + 1.2 ? 0 : (Math.floor((t - tF7 - 1.2) / 1.1) % 4);
      tierHL.setAttribute('y', String(tierBars[hiIdx].y));
    }
  });
});
