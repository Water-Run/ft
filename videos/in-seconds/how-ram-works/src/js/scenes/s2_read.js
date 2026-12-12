// 第 03 场（44.00–76.25 s）：怎么读 —— 全过程物理动作演练：
//   r1：顺序逐格扫描试探（被红叉划掉）+ 右侧动态地址请求总线（零剧透！）
//   r2：地址拆成行号 ROW 04 + 列号 COL 00..07，两道电光束直射行列译码器点燃 ROW 04！
//   r3：整行 8 个微型开关齐开，金色电荷流顺 8 条位线倾泻至底部待命感应放大器
//   r4：ROW 04 电容耗空 + 实时从左向右生长的标尺示波器拉满成 1，底部放大器锁存 01000001
//   r5：上行补电光弹沿位线反向冲回 ROW 04 重新满电，底部正式点亮为「行缓存」
//   r6：列选择器扫描首段 8 字节 A–H，金色字节包持续飞向右侧 CPU 芯片！
scene('read', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 16;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const D = window.LAB_DATA;
  const bitsA = [0, 1, 0, 0, 0, 0, 0, 1];
  const tR1 = T('r1'), tR2 = T('r2'), tR3 = T('r3'), tR4 = T('r4'), tR5 = T('r5'), tR6 = T('r6');

  const head = txt(world, 't-3 silk', '读出字母 <span class="mono gold">A</span>：坐标直达、放大补电、留在<span class="gold">行缓存</span>', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 左侧常驻主角：8×8 存储阵列 + 底部感应放大器（r5 锁存后成为「行缓存」）
  // ════════════════════════════════════════════════════════════════
  svg('rect', { x: 84, y: 198, width: 138, height: 432, fill: C.deep, stroke: C.line, 'stroke-width': 2 }, ov);
  svg('rect', { x: 246, y: 198, width: 716, height: 432, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);

  const rowRects = [], rowLabels = [], wlLines = [];
  for (let r = 0; r < 8; r++) {
    const y = 208 + r * 53;
    rowRects.push(svg('rect', { x: 94, y, width: 118, height: 43, fill: C.board }, ov));
    wlLines.push(svg('line', { x1: 222, y1: y + 21.5, x2: 962, y2: y + 21.5, stroke: C.line, 'stroke-width': 1.5 }, ov));
    const rl = txt(world, 'sans muted', `第 ${r} 行`, 94, y + 7);
    rl.style.cssText += ';width:118px;text-align:center;font-size:25px;font-weight:700;';
    rowLabels.push(rl);
  }
  // r2/r3 沿 ROW 04 字线飞驰点燃整行的电光束
  const wlFireBeam = svg('line', { x1: 222, y1: 441.5, x2: 222, y2: 441.5, stroke: C.silk, 'stroke-width': 5, opacity: 0 }, ov);

  const blLines = [];
  for (let c = 0; c < 8; c++) {
    const cx = 296 + c * 88;
    blLines.push(svg('line', { x1: cx, y1: 198, x2: cx, y2: 734, stroke: C.line, 'stroke-width': 1.8 }, ov));
  }

  const gridRects = [];
  const row4Texts = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cx = 296 + c * 88;
      const cy = 229.5 + r * 53;
      const rect = svg('rect', {
        x: cx - 26, y: cy - 17, width: 52, height: 34,
        fill: C.board, stroke: C.bdr, 'stroke-width': 1.2,
      }, ov);
      gridRects.push({ el: rect, r, c });
      if (r === 4) {
        const bt = txt(world, 'mono silk', String(bitsA[c]), cx - 26, cy - 14);
        bt.style.cssText += ';width:52px;text-align:center;font-size:26px;font-weight:900;opacity:0;';
        row4Texts.push(bt);
      }
    }
  }

  // r1：顺序逐格扫描试探框 + 动态寻址演示卡（不剧透）
  const scanCursor = svg('rect', { x: 270, y: 212, width: 52, height: 34, fill: 'none', stroke: C.warn, 'stroke-width': 3.5 }, ov);
  const noScanTag = txt(world, 'sans silk', '× 不从头逐格翻找', 668, 210);
  noScanTag.style.cssText += ';font-size:26px;font-weight:800;background:#091B13;padding:4px 12px;border:2px solid #D95B38;';
  show(noScanTag, tR1 + 0.75, { d: 0.25 });
  hide(noScanTag, tR2 - 0.1, { d: 0.2 });

  const r1Card = h('div', 'abs', world); px(r1Card, 1064, 198, 772, 268);
  const r1Svg = svg('svg', { width: 772, height: 268, viewBox: '0 0 772 268' }, r1Card);
  svg('rect', { x: 0, y: 0, width: 772, height: 268, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, r1Svg);
  svg('rect', { x: 0, y: 0, width: 6, height: 268, fill: C.gold }, r1Svg);
  txt(r1Card, 'sans gold', 'CPU 发出读取请求 → 找字母 A（01000001）', 30, 22).style.cssText += ';font-size:26px;font-weight:800;';
  // 动态小进度条：显示如果顺序翻找几十亿格会慢到绝望
  svg('rect', { x: 30, y: 92, width: 710, height: 42, fill: C.pcb, stroke: C.warn, 'stroke-width': 2 }, r1Svg);
  const badScanFill = svg('rect', { x: 30, y: 92, width: 40, height: 42, fill: C.warn }, r1Svg);
  txt(r1Card, 'sans silk', '顺序从头翻找：第 1 格 → 第 2 格 → … 几十亿格 ×', 48, 100).style.cssText += ';font-size:25px;font-weight:700;';
  txt(r1Card, 'sans muted', '内存用二维坐标直接定位，不必逐格遍历', 30, 180).style.cssText += ';font-size:28px;font-weight:700;';
  show(r1Card, s.start + 0.12, { d: 0.3, y: 10 });
  hide(r1Card, tR2 - 0.18, { d: 0.2, y: -10 });
  sfx('blip', tR1 + 0.15, { g: 0.55, p: 0.25 });
  sfx('tick', tR1 + 0.75, { g: 0.55, p: -0.25 });
  sfx('error', T('r1', '不'), { g: 0.48, p: -0.15 });

  // 动画下落的电荷粒子流（每列 2 颗连发，r3 视觉倾泻感更强！）+ r5 上行回写脉冲
  const chargeDrops = [];
  bitsA.forEach((b, c) => {
    const cx = 296 + c * 88;
    for (let k = 0; k < 2; k++) {
      chargeDrops.push({ el: svg('circle', { cx, cy: 442, r: b ? 10 : 5.5, fill: b ? C.gold : C.muted, opacity: 0 }, ov), off: k * 0.28 });
    }
  });
  const restorePulses = [];

  // 8 个标准三角形感应放大器符号（▽，位于位线进入行缓存处 y=682）
  const senseAmps = [];
  for (let c = 0; c < 8; c++) {
    const cx = 296 + c * 88;
    senseAmps.push(buildAmpTriangle(ov, cx, 682, 15));
  }
  const saRowLbl = txt(world, 'sans muted', '放大器 ▽', 84, 666);
  saRowLbl.style.cssText += ';width:152px;font-size:25px;font-weight:700;';

  // 底部：感应放大器 → 行缓存
  const rbFrame = svg('rect', { x: 246, y: 734, width: 716, height: 170, fill: C.deep, stroke: C.bdr, 'stroke-width': 3 }, ov);
  const rbCells = [];
  const rbTexts = [];
  const wbArrows = [];
  for (let c = 0; c < 8; c++) {
    const cx = 296 + c * 88;
    const isOne = bitsA[c] === 1;
    rbCells.push(svg('rect', { x: cx - 28, y: 760, width: 56, height: 68, fill: C.board, stroke: C.line, 'stroke-width': 2 }, ov));
    const bt = txt(world, 'mono muted', '—', cx - 28, 774);
    bt.style.cssText += ';width:56px;text-align:center;font-size:36px;font-weight:900;';
    rbTexts.push(bt);
    if (isOne) {
      const wg = svg('g', { opacity: 0 }, ov);
      svg('line', { x1: cx + 26, y1: 730, x2: cx + 26, y2: 652, stroke: C.silk, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, wg);
      svg('polygon', { points: `${cx + 26},640 ${cx + 20},656 ${cx + 32},656`, fill: C.silk }, wg);
      wbArrows.push(wg);
      for (let k = 0; k < 2; k++) {
        restorePulses.push({ el: svg('circle', { cx: cx + 26, cy: 732, r: 7.5, fill: C.silk, opacity: 0 }, ov), off: k * 0.35 });
      }
    }
  }
  const rbLbl = txt(world, 'sans muted', '底部放大器（等待第 4 行电荷同时放出）', 272, 850);
  rbLbl.style.cssText += ';font-size:25px;font-weight:700;';
  const wbLbl = txt(world, 'sans silk wrap', '① 立刻补电<br><span class="gold">原格不丢</span>', 84, 756);
  wbLbl.style.cssText += ';width:152px;font-size:26px;font-weight:800;line-height:1.4;';
  show(wbLbl, T('r5', '补'), { d: 0.3 });

  // ════════════════════════════════════════════════════════════════
  // 右上：阶段动态演示面板
  // ════════════════════════════════════════════════════════════════
  // A. 地址拆解条 + 实时脉冲指示（r2 常驻顶部 y=198..294）
  const addrBox = blk(world, 'box-bdr', 1064, 198, 772, 96);
  const addrTitle = txt(world, 'sans muted', '目标坐标', 1090, 228); addrTitle.style.fontSize = '26px';
  const rowBadge = blk(world, 'bg-gold', 1224, 214, 248, 62);
  const rowBadgeTxt = txt(world, 'sans deep', '行号 · 第 4 行', 1224, 228);
  rowBadgeTxt.style.cssText += ';width:248px;text-align:center;font-size:28px;font-weight:900;';
  const colBadge = blk(world, 'bg-row', 1490, 214, 322, 62);
  const colBadgeTxt = txt(world, 'sans silk', '列号 · 第 1–8 列', 1490, 228);
  colBadgeTxt.style.cssText += ';width:322px;text-align:center;font-size:28px;font-weight:800;';

  // r2 专属动态地址译码路径盒（r2 期间展示 CPU 地址拆成行列两道光束直射阵列）
  const r2DecWrap = h('div', 'abs', world); px(r2DecWrap, 1064, 318, 772, 302);
  const r2dSvg = svg('svg', { width: 772, height: 302, viewBox: '0 0 772 302' }, r2DecWrap);
  svg('rect', { x: 0, y: 0, width: 772, height: 302, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, r2dSvg);
  txt(r2DecWrap, 'sans gold', '随机存取（RAM）· 地址拆成行号与列号直达', 30, 20).style.cssText += ';font-size:26px;font-weight:800;';
  // 上方地址总线接入标准梯形地址译码器，拆分成 COL 与 ROW 两条实时流动电光束
  svg('line', { x1: 60, y1: 146, x2: 318, y2: 146, stroke: C.gold, 'stroke-width': 5 }, r2dSvg);
  svg('line', { x1: 60, y1: 158, x2: 318, y2: 158, stroke: C.bdr, 'stroke-width': 2 }, r2dSvg);
  // 梯形数字译码器符号（Address Decoder）
  svg('polygon', { points: '318,124 388,108 388,198 318,182', fill: C.board, stroke: C.gold, 'stroke-width': 2.5 }, r2dSvg);
  svg('circle', { cx: 332, cy: 138, r: 3.5, fill: C.gold }, r2dSvg);
  svg('line', { x1: 388, y1: 120, x2: 686, y2: 120, stroke: C.row, 'stroke-width': 4 }, r2dSvg);
  svg('line', { x1: 388, y1: 184, x2: 686, y2: 184, stroke: C.gold, 'stroke-width': 4 }, r2dSvg);
  const decPulse1 = svg('rect', { x: 60, y: 136, width: 44, height: 20, fill: C.silk }, r2dSvg);
  const decPulse2 = svg('rect', { x: 400, y: 174, width: 46, height: 20, fill: C.gold }, r2dSvg);
  txt(r2DecWrap, 'sans silk', '数据地址 → 译码器', 60, 74).style.cssText += ';font-size:25px;font-weight:700;';
  txt(r2DecWrap, 'sans silk', '直达列（第 1–8 列）', 416, 74).style.fontSize = '25px';
  txt(r2DecWrap, 'sans gold', '直达第 4 行（无论远近一步到）', 404, 214).style.cssText += ';font-size:25px;font-weight:800;';

  show([addrBox, addrTitle], tR2 - 0.1, { d: 0.3 });
  show(r2DecWrap, tR2 - 0.05, { d: 0.3, y: 10 });
  hide(r2DecWrap, tR3 - 0.24, { d: 0.18, y: -10 });
  slam([rowBadge, rowBadgeTxt], T('r2', '航'), { from: 1.12, d: 0.32 }); sfx('blip', T('r2', '航'), { g: 0.6, p: 0.25 });
  slam([colBadge, colBadgeTxt], T('r2', '列'), { from: 1.12, d: 0.32 }); sfx('blip', T('r2', '列'), { g: 0.6, p: 0.35 });
  sfx('chime', T('r2', '随'), { g: 0.55, p: 0 });

  // B. 中右：1T1C 破坏性读取 + 实时生长的标尺放大器示波窗（r3–r5）
  const monWrap = h('div', 'abs', world); px(monWrap, 1064, 318, 772, 302);
  const mSvg = svg('svg', { width: 772, height: 302, viewBox: '0 0 772 302' }, monWrap);
  svg('rect', { x: 0, y: 0, width: 772, height: 302, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, mSvg);
  // 深槽双极板电容结构 + 右向感应放大器三角形符号（▷）连接示波窗
  svg('path', { d: 'M 34,90 L 34,228 L 160,228 L 160,90', fill: C.board, stroke: C.gold, 'stroke-width': 3.5 }, mSvg);
  svg('line', { x1: 24, y1: 90, x2: 44, y2: 90, stroke: C.silk, 'stroke-width': 3.5 }, mSvg);
  svg('line', { x1: 150, y1: 90, x2: 170, y2: 90, stroke: C.silk, 'stroke-width': 3.5 }, mSvg);
  svg('line', { x1: 42, y1: 96, x2: 42, y2: 220, stroke: C.bdr, 'stroke-width': 1.5 }, mSvg);
  svg('line', { x1: 152, y1: 96, x2: 152, y2: 220, stroke: C.bdr, 'stroke-width': 1.5 }, mSvg);
  const monCapFill = svg('rect', { x: 48, y: 104, width: 98, height: 116, fill: C.gold }, mSvg);
  svg('line', { x1: 97, y1: 228, x2: 97, y2: 240, stroke: C.muted, 'stroke-width': 2.5 }, mSvg);
  svg('line', { x1: 77, y1: 240, x2: 117, y2: 240, stroke: C.muted, 'stroke-width': 2.5 }, mSvg);
  svg('line', { x1: 85, y1: 246, x2: 109, y2: 246, stroke: C.muted, 'stroke-width': 2 }, mSvg);
  // 电容 → 运放/感应放大器符号 ▷ → 示波器
  svg('line', { x1: 160, y1: 160, x2: 182, y2: 160, stroke: C.gold, 'stroke-width': 3 }, mSvg);
  const monAmpTri = svg('polygon', { points: '182,138 182,182 218,160', fill: C.board, stroke: C.gold, 'stroke-width': 2.5 }, mSvg);
  svg('line', { x1: 218, y1: 160, x2: 236, y2: 160, stroke: C.gold, 'stroke-width': 3 }, mSvg);

  svg('rect', { x: 236, y: 84, width: 504, height: 154, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, mSvg);
  svg('line', { x1: 248, y1: 132, x2: 728, y2: 132, stroke: C.line, 'stroke-width': 1.5 }, mSvg);
  svg('line', { x1: 248, y1: 176, x2: 728, y2: 176, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, mSvg);
  svg('line', { x1: 248, y1: 222, x2: 728, y2: 222, stroke: C.line, 'stroke-width': 1.5 }, mSvg);
  svg('line', { x1: 492, y1: 84, x2: 492, y2: 238, stroke: C.bdr, 'stroke-width': 2 }, mSvg);
  const ampLine = svg('polyline', { points: '250,176 470,176 510,176 726,176', fill: 'none', stroke: C.gold, 'stroke-width': 4.5 }, mSvg);
  const ampDot = svg('circle', { cx: 250, cy: 176, r: 8, fill: C.silk }, mSvg);

  txt(monWrap, 'sans gold', '单格读出过程：读一次就会放空，放大后立刻补电', 34, 22).style.cssText += ';font-size:26px;font-weight:800;';
  txt(monWrap, 'sans muted', '极弱电信号', 252, 90).style.fontSize = '24px';
  txt(monWrap, 'sans gold', '放大还原 = 1', 514, 90).style.cssText += ';font-size:24px;font-weight:800;';
  txt(monWrap, 'sans muted', '判别基准线', 252, 186).style.fontSize = '24px';

  const monState = txt(monWrap, 'sans gold', '读前满电 = 1', 34, 254); monState.style.cssText += ';font-size:26px;font-weight:800;';
  const ampLbl = txt(monWrap, 'sans silk', '放大器把极弱电流还原成清晰的 0 和 1', 240, 254); ampLbl.style.fontSize = '25px';

  show(monWrap, tR3 + 0.02, { d: 0.3, y: 12 });
  sfx('tick', T('r3', '通'), { g: 0.65, p: -0.25 });
  sfx('pop', T('r3', '放'), { g: 0.6, p: 0 });
  sfx('error', T('r4', '空'), { g: 0.55, p: 0.25 });
  sfx('thud', T('r4', '还'), { g: 0.72, p: 0.3 });
  sfx('pop', T('r5', '补'), { g: 0.68, p: -0.2 });

  // C. 右下：F31 行缓存定义注解 + 可视化「行缓存图注」（r5 入场，用箭头直连左侧底部放大器，彻底讲清「行缓存里装了什么」）
  const glossRB = makeGloss(
    world, 1064, 636, 772, '行缓存',
    '行缓存（Row Buffer · 整行暂存区）',
    '芯片底部的暂存条：一次把整行上千字节全留在这。'
  );
  // 左侧 rbFrame(962,828) → 右侧图注(1064,828) 的视觉展开连接箭头
  const rbConnG = svg('g', { opacity: 0 }, ov);
  svg('line', { x1: 962, y1: 828, x2: 1050, y2: 828, stroke: C.gold, 'stroke-width': 3.5, 'stroke-dasharray': '7 5' }, rbConnG);
  svg('polygon', { points: '1064,828 1046,819 1046,837', fill: C.gold }, rbConnG);

  const rbAnnoWrap = h('div', 'abs', world); px(rbAnnoWrap, 1064, 762, 772, 142);
  const rbASvg = svg('svg', { width: 772, height: 142, viewBox: '0 0 772 142' }, rbAnnoWrap);
  svg('rect', { x: 0, y: 0, width: 772, height: 142, fill: C.deep, stroke: C.gold, 'stroke-width': 2 }, rbASvg);
  svg('rect', { x: 0, y: 0, width: 6, height: 142, fill: C.gold }, rbASvg);
  txt(rbAnnoWrap, 'sans gold', '展开看行缓存：装的不止 A，而是整行上千字节', 22, 10).style.cssText += ';font-size:24px;font-weight:800;';
  // 展开整行条：[ A (8位) ] [ B ] [ C ] [ D ] [ E ] [ F ] [ … 共上千字节 ]
  const rbSlotRects = [];
  const slotA = svg('rect', { x: 22, y: 50, width: 130, height: 44, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, rbASvg);
  const slotATxt = txt(rbAnnoWrap, 'mono deep', 'A (8位)', 22, 57);
  slotATxt.style.cssText += ';width:130px;text-align:center;font-size:24px;font-weight:900;';
  rbSlotRects.push(slotA);
  ['B', 'C', 'D', 'E', 'F'].forEach((ch, idx) => {
    const sx = 160 + idx * 64;
    const sr = svg('rect', { x: sx, y: 50, width: 56, height: 44, fill: C.row, stroke: C.gold, 'stroke-width': 1.8 }, rbASvg);
    const st = txt(rbAnnoWrap, 'mono silk', ch, sx, 56);
    st.style.cssText += ';width:56px;text-align:center;font-size:26px;font-weight:800;';
    rbSlotRects.push(sr);
  });
  svg('rect', { x: 480, y: 50, width: 270, height: 44, fill: C.board, stroke: C.bdr, 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }, rbASvg);
  const moreTxt = txt(rbAnnoWrap, 'sans muted', '… 还有上千相邻字节', 480, 57);
  moreTxt.style.cssText += ';width:270px;text-align:center;font-size:24px;font-weight:700;';
  txt(rbAnnoWrap, 'sans silk', '开一次行 = 整排留在底部；读相邻字节直接取，不用重找行', 22, 104).style.fontSize = '24px';

  show(glossRB, T('r5', '并') - 0.1, { d: 0.35, y: 10 });
  show(rbAnnoWrap, T('r5', '并') + 0.04, { d: 0.35, y: 10 });
  sfx('chime', T('r5', '航'), { g: 0.55, p: 0.3 });

  // D. r6：直接从行缓存按列挑出 A 与同排相邻字节 B–H → 送往 CPU！
  hide(monWrap, tR6 - 0.22, { d: 0.2, y: -10 });
  const cpuWrap = h('div', 'abs', world); px(cpuWrap, 1064, 318, 772, 302);
  const cSvg = svg('svg', { width: 772, height: 302, viewBox: '0 0 772 302' }, cpuWrap);
  svg('rect', { x: 0, y: 0, width: 772, height: 302, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  txt(cpuWrap, 'sans gold', '直接从「行缓存」按列挑出 A 与紧邻字节 → CPU', 24, 20).style.cssText += ';font-size:26px;font-weight:800;';

  const byteBoxes = [];
  D.layout.bytes.forEach((it, idx) => {
    const bx = 24 + idx * 91;
    const isA = idx === 0;
    const rect = svg('rect', {
      x: bx, y: 74, width: 80, height: 112,
      fill: isA ? C.gold : C.board, stroke: isA ? C.silk : C.bdr, 'stroke-width': 2,
    }, cSvg);
    const ch = txt(cpuWrap, 'mono', it.char, bx, 84);
    ch.style.cssText += `;width:80px;text-align:center;font-size:40px;font-weight:900;color:${isA ? C.deep : C.silk};`;
    const hx = txt(cpuWrap, 'mono', `#${idx + 1}`, bx, 140);
    hx.style.cssText += `;width:80px;text-align:center;font-size:24px;font-weight:700;color:${isA ? C.deep : C.gold};`;
    byteBoxes.push({ rect, ch, hx, bx });
  });
  // 列选择游标框（沿 A..H 顺滑扫过）+ 底部并行数据总线直入真实 LGA CPU 芯片封装！
  const muxCursor = svg('rect', { x: 20, y: 70, width: 88, height: 120, fill: 'none', stroke: C.silk, 'stroke-width': 3.5 }, cSvg);
  svg('line', { x1: 24, y1: 246, x2: 636, y2: 246, stroke: C.line, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 24, y1: 256, x2: 636, y2: 256, stroke: C.bdr, 'stroke-width': 6 }, cSvg);
  svg('line', { x1: 24, y1: 256, x2: 636, y2: 256, stroke: C.gold, 'stroke-width': 2 }, cSvg);
  svg('line', { x1: 24, y1: 266, x2: 636, y2: 266, stroke: C.line, 'stroke-width': 2 }, cSvg);
  const flyPkts = [0, 1, 2].map(() => svg('rect', { x: 30, y: 246, width: 52, height: 20, fill: C.gold }, cSvg));
  // 真实切角 LGA CPU 封装（左下 Pin-1 金三角 + 四周镀金焊盘 + IHS 顶盖）
  buildCpuPackage(cSvg, 636, 214, 118, 76, { padStep: 18 });
  const cpuBadge = txt(cpuWrap, 'inter gold', 'CPU', 636, 234);
  cpuBadge.style.cssText += ';width:118px;text-align:center;font-size:30px;font-weight:900;';
  txt(cpuWrap, 'mono gold', '▲ A = 01000001', 24, 198).style.cssText += ';font-size:24px;font-weight:800;';
  txt(cpuWrap, 'sans muted', '同行的 B–H 顺手一并送出', 300, 198).style.fontSize = '24px';

  show(cpuWrap, tR6 + 0.04, { d: 0.32, x: -20 });
  sfx('blip', T('r6', '挑'), { g: 0.62, p: 0.2 });
  sfx('chime', T('r6', 'C'), { g: 0.65, p: 0.35 });

  // ── 连续纯函数驱动 ──
  const tRowHit = T('r2', '航');
  const tColHit = T('r2', '列');
  const tAct = T('r3', '通');
  const tDrop = T('r3', '放');
  const tDeplete = T('r4', '空');
  const tAmp = T('r4', '还');
  const tRestore = T('r5', '补');
  const tRbName = T('r5', '并');

  F((t) => {
    // 1. r1 顺序试探框与右侧遍历进度条
    if (t >= tR1 + 0.15 && t < tR2) {
      const step = Math.min(7, Math.floor((t - tR1 - 0.15) / 0.38));
      scanCursor.style.display = '';
      scanCursor.setAttribute('x', (270 + step * 88).toFixed(1));
      scanCursor.setAttribute('y', '212');
      const bk = clamp((t - tR1) / Math.max(1, tR2 - tR1), 0, 1);
      badScanFill.setAttribute('width', (24 + bk * 180).toFixed(1));
    } else {
      scanCursor.style.display = 'none';
      badScanFill.setAttribute('width', '40');
    }

    // 1b. r2 地址译码双光束脉冲（平滑淡入淡出，无折返闪跳）
    const dt2 = Math.max(0, t - tR2);
    const uDec1 = (dt2 * 0.95) % 1;
    const uDec2 = (dt2 * 0.95 + 0.45) % 1;
    decPulse1.setAttribute('x', (60 + uDec1 * 214).toFixed(1));
    decPulse1.setAttribute('opacity', clamp(Math.sin(uDec1 * Math.PI) * 3.0, 0, 1).toFixed(2));
    decPulse2.setAttribute('x', (392 + uDec2 * 246).toFixed(1));
    decPulse2.setAttribute('opacity', clamp(Math.sin(uDec2 * Math.PI) * 3.0, 0, 1).toFixed(2));

    // 2. ROW 04 点燃光束与位线通电
    const rowLit = t >= tRowHit;
    const colLit = t >= tColHit;
    const activeOpen = t >= tAct;
    if (t >= tRowHit && t < tRowHit + 0.75) {
      const fk = clamp((t - tRowHit) / 0.45, 0, 1);
      wlFireBeam.setAttribute('opacity', '1');
      wlFireBeam.setAttribute('x2', (222 + fk * 740).toFixed(1));
    } else {
      wlFireBeam.setAttribute('opacity', '0');
      wlFireBeam.setAttribute('x2', '222');
    }

    for (let r = 0; r < 8; r++) {
      const on = r === 4 && rowLit;
      rowRects[r].setAttribute('fill', on ? C.gold : C.board);
      wlLines[r].setAttribute('stroke', on ? C.gold : C.line);
      wlLines[r].setAttribute('stroke-width', on ? '4' : '1.5');
      rowLabels[r].style.color = on ? C.deep : C.muted;
    }
    for (let c = 0; c < 8; c++) {
      const isOne = bitsA[c] === 1;
      const hiCol = colLit && (activeOpen ? isOne : true);
      blLines[c].setAttribute('stroke', hiCol ? (activeOpen ? C.gold : C.row) : C.line);
      blLines[c].setAttribute('stroke-width', activeOpen && isOne ? '3.5' : '1.8');
    }

    // 3. ROW 04 电容格（无剧透 → 定位 → 耗损 → 回写满金）
    const drained = t >= tDeplete && t < tRestore + 0.65;
    for (let i = 0; i < gridRects.length; i++) {
      const g = gridRects[i];
      if (g.r === 4) {
        const isOne = bitsA[g.c] === 1;
        if (!rowLit) {
          g.el.setAttribute('fill', C.board); g.el.setAttribute('stroke', C.bdr);
        } else if (isOne) {
          g.el.setAttribute('fill', drained ? C.warn : C.gold);
          g.el.setAttribute('stroke', drained ? C.warn : C.silk);
        } else {
          g.el.setAttribute('fill', C.row);
          g.el.setAttribute('stroke', C.gold);
        }
      }
    }
    row4Texts.forEach((bt, c) => {
      const isOne = bitsA[c] === 1;
      bt.style.opacity = rowLit ? '1' : '0';
      bt.style.color = (rowLit && isOne && !drained) ? C.deep : C.silk;
    });

    // 4. 双连发电荷下行流（r3）与双连发回写上行脉冲（r5）
    chargeDrops.forEach(({ el, off }) => {
      const dp = clamp((t - (tDrop + off)) / 1.05, 0, 1);
      if (t >= tDrop + off && t < tAmp + 0.25 && dp < 0.99) {
        el.setAttribute('opacity', '1');
        el.setAttribute('cy', (442 + dp * 318).toFixed(1));
      } else {
        el.setAttribute('opacity', '0');
      }
    });
    restorePulses.forEach(({ el, off }) => {
      const rp = clamp((t - (tRestore + off)) / 0.78, 0, 1);
      if (t >= tRestore + off && t < tRestore + off + 0.82 && rp < 0.99) {
        el.setAttribute('opacity', '1');
        el.setAttribute('cy', (740 - rp * 298).toFixed(1));
      } else {
        el.setAttribute('opacity', '0');
      }
    });

    // 5. 底部三角形感应放大器（▽）→ 行缓存
    const latched = t >= tAmp;
    const isRB = t >= tRbName - 0.15;
    rbFrame.setAttribute('stroke', latched ? C.gold : C.bdr);
    saRowLbl.style.color = latched ? C.gold : (activeOpen ? C.silk : C.muted);
    for (let c = 0; c < 8; c++) {
      const isOne = bitsA[c] === 1;
      senseAmps[c].setAttribute('fill', latched ? (isOne ? C.gold : C.row) : C.board);
      senseAmps[c].setAttribute('stroke', latched ? (isOne ? C.silk : C.gold) : (activeOpen ? C.gold : C.bdr));
      if (latched) {
        rbCells[c].setAttribute('fill', isOne ? C.gold : C.row);
        rbCells[c].setAttribute('stroke', isOne ? C.silk : C.bdr);
        rbTexts[c].textContent = String(bitsA[c]);
        rbTexts[c].style.color = isOne ? C.deep : C.silk;
      } else {
        rbCells[c].setAttribute('fill', C.board);
        rbCells[c].setAttribute('stroke', C.line);
        rbTexts[c].textContent = '—';
        rbTexts[c].style.color = C.muted;
      }
    }
    if (isRB) {
      rbLbl.textContent = '② 行缓存 · 暂存整行上千字节（A · B · C · D …）';
      rbLbl.style.color = C.gold;
    } else if (latched) {
      rbLbl.textContent = '放大器还原：A = 01000001';
      rbLbl.style.color = C.silk;
    } else {
      rbLbl.textContent = '底部放大器（等待第 4 行电荷同时放出）';
      rbLbl.style.color = C.muted;
    }
    const wbVis = t >= tRestore ? clamp((t - tRestore) / 0.35, 0, 1) : 0;
    wbArrows.forEach((wg) => wg.setAttribute('opacity', wbVis.toFixed(2)));
    const connVis = t >= tRbName - 0.05 ? clamp((t - (tRbName - 0.05)) / 0.3, 0, 1) : 0;
    rbConnG.setAttribute('opacity', connVis.toFixed(2));

    // 6. 右侧 1T1C 读出放空与放大器自动补电实时动画
    let lvl = 1.0, col = C.gold, txtCol = C.gold, st = '读前满电 = 1';
    if (t >= tDrop && t < tRestore) {
      const k = clamp((t - tDrop) / Math.max(0.4, tAmp - tDrop), 0, 1);
      lvl = 1.0 - k * 0.84;
      col = C.warn;
      txtCol = C.silk;
      st = '读完放空了';
    } else if (t >= tRestore) {
      const k = clamp((t - tRestore) / 0.85, 0, 1);
      lvl = 0.16 + k * 0.84;
      col = k > 0.65 ? C.gold : C.warn;
      txtCol = C.gold;
      st = '① 自动补满';
    }
    const hNow = 116 * clamp(lvl, 0, 1);
    monCapFill.setAttribute('y', (220 - hNow).toFixed(1));
    monCapFill.setAttribute('height', hNow.toFixed(1));
    monCapFill.setAttribute('fill', col);
    monAmpTri.setAttribute('fill', latched ? C.gold : C.board);
    monAmpTri.setAttribute('stroke', latched ? C.silk : C.gold);
    monState.textContent = st;
    monState.style.color = txtCol;

    const wk = clamp((t - tDrop) / 0.55, 0, 1);
    const ak = clamp((t - tAmp) / 0.5, 0, 1);
    const weakY = 176 - wk * 16;
    const fullY = weakY - ak * (weakY - 132);
    ampLine.setAttribute('points', `250,176 334,176 358,${weakY.toFixed(1)} 478,${weakY.toFixed(1)} 512,${fullY.toFixed(1)} 726,${fullY.toFixed(1)}`);
    const scanK = clamp((t - tR3) / Math.max(0.5, tR6 - tR3), 0, 1);
    const dotX = 250 + scanK * 476;
    const dotY = dotX < 346 ? 176 : (dotX < 492 ? weakY : fullY);
    ampDot.setAttribute('cx', dotX.toFixed(1));
    ampDot.setAttribute('cy', dotY.toFixed(1));

    // 7. r5/r6 行缓存展开条与 r6 列选择游标同步（无 3Hz 边框频闪！）+ 字节包平滑飞向 CPU
    const r6dt = Math.max(0, t - tR6);
    const curIdx = t < tR6 ? 0 : Math.min(7, Math.floor(r6dt * 1.35));
    muxCursor.setAttribute('x', String(20 + curIdx * 91));
    rbSlotRects.forEach((sr, idx) => {
      const active = t >= tR6 ? (idx === Math.min(5, curIdx)) : (idx === 0);
      sr.setAttribute('stroke', active ? C.silk : C.gold);
      sr.setAttribute('stroke-width', active ? '2.8' : '1.8');
    });
    byteBoxes.forEach((b, idx) => {
      if (idx === 0) return;
      const lit = t >= tR6 && idx <= curIdx;
      b.rect.setAttribute('fill', lit ? C.row : C.board);
      b.rect.setAttribute('stroke', (t >= tR6 && idx === curIdx) ? C.silk : (lit ? C.gold : C.bdr));
    });
    flyPkts.forEach((pk, idx) => {
      const u = (r6dt * 1.0 + idx * 0.33) % 1;
      pk.setAttribute('x', (24 + u * 560).toFixed(1));
      pk.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 3.0, 0, 1).toFixed(2));
    });
  });
});
