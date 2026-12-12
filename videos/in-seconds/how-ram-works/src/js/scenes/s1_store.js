// 第 02 场（20.25–44.00 s）：怎么存 —— 动态物理模拟：
//   s1：单芯片剖切放大为纵横交错扫描矩阵（右侧为动态行列寻址剖面示意，零静态文字卡片！）
//   s2–s3：1T1C 晶体管闸门真实物理开合 + 流动电子颗粒灌入/排出电容罐（1/0 实时大字）+ 8 格级联写入 'A'
//   s4：真实漏电电子颗粒向地线滴落 + 周期金色补电浪涌 + 严格贴线锯齿波
//   s5：物理 VDD 电源开关扳断 → 电荷泄空、整行 8 格同步熄灭（DRAM 的动态）
scene('store', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 16;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const tS1 = T('s1'), tS2 = T('s2'), tS3 = T('s3'), tS4 = T('s4'), tS5 = T('s5');
  const bitsA = [0, 1, 0, 0, 0, 0, 0, 1];

  // 顶部标题
  const head = txt(world, 't-3 silk', '芯片内部如何存下字母 <span class="mono gold">A</span>（01000001）', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 左侧常驻主角：8×8 DRAM 行列存储网格（带实时扫描高光与 8 格迷你电荷液位）
  // ════════════════════════════════════════════════════════════════
  svg('rect', { x: 84, y: 202, width: 138, height: 500, fill: C.deep, stroke: C.line, 'stroke-width': 2 }, ov);
  svg('rect', { x: 246, y: 202, width: 730, height: 500, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);

  const rowRects = [];
  const rowLabels = [];
  const wlLines = [];
  for (let r = 0; r < 8; r++) {
    const y = 216 + r * 60;
    rowRects.push(svg('rect', { x: 94, y, width: 118, height: 46, fill: C.board }, ov));
    wlLines.push(svg('line', { x1: 222, y1: y + 23, x2: 976, y2: y + 23, stroke: C.line, 'stroke-width': 1.5 }, ov));
    const rl = txt(world, 'sans muted', `第 ${r} 行`, 94, y + 8);
    rl.style.cssText += ';width:118px;text-align:center;font-size:25px;font-weight:700;';
    rowLabels.push(rl);
  }

  const blLines = [];
  for (let c = 0; c < 8; c++) {
    const cx = 298 + c * 88;
    blLines.push(svg('line', { x1: cx, y1: 202, x2: cx, y2: 702, stroke: C.line, 'stroke-width': 1.5 }, ov));
  }

  const gridRects = [];
  const row4Texts = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cx = 298 + c * 88;
      const cy = 239 + r * 60;
      const rect = svg('rect', {
        x: cx - 28, y: cy - 20, width: 56, height: 40,
        fill: C.board, stroke: C.bdr, 'stroke-width': 1.5,
      }, ov);
      gridRects.push({ el: rect, r, c });
      if (r === 4) {
        const bt = txt(world, 'mono silk', String(bitsA[c]), cx - 28, cy - 16);
        bt.style.cssText += ';width:56px;text-align:center;font-size:28px;font-weight:900;';
        row4Texts.push(bt);
      }
    }
  }
  // s3 沿 ROW 04 扫过并依次写入 'A' 的金色写入脉冲光点
  const writeBolt = svg('circle', { cx: 298, cy: 479, r: 10, fill: C.silk, opacity: 0 }, ov);

  // 左下：s1–s2 网格导引 → s3 切换为 'A' 8 比特对照条
  const gridNoteBox = blk(world, 'box-deep', 84, 732, 892, 156);
  const gridNote1 = txt(world, 'sans gold', '单颗芯片内部 · 数十亿个行 × 列存储格', 112, 756);
  gridNote1.style.cssText += ';font-size:28px;font-weight:800;';
  const gridNote2 = txt(world, 'sans muted', '横线选通一整行，纵线负责收发每一格电荷', 112, 810);
  gridNote2.style.fontSize = '26px';
  hide([gridNoteBox, gridNote1, gridNote2], T('s3', '字') - 0.15, { d: 0.22 });

  const byteBox = blk(world, 'box-bdr', 84, 732, 892, 156);
  const byteHdr = txt(world, 'sans gold', '字母 A = 01000001（占下 8 个相邻存储格）', 112, 754);
  byteHdr.style.cssText += ';font-size:28px;font-weight:800;';
  const byteSub = txt(world, 'sans muted', '2 格带电（1）+ 6 格没电（0）· 位于整行上千字节首段', 112, 808);
  byteSub.style.fontSize = '26px';

  // ════════════════════════════════════════════════════════════════
  // s1 右侧动态图形：单颗芯片放大剖切示意（动态纵横激光扫描网格，彻底告别文字 PPT！）
  // ════════════════════════════════════════════════════════════════
  const s1Viz = h('div', 'abs', world); px(s1Viz, 1076, 202, 760, 500);
  const s1Svg = svg('svg', { width: 760, height: 500, viewBox: '0 0 760 500' }, s1Viz);
  svg('rect', { x: 0, y: 0, width: 760, height: 500, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, s1Svg);
  txt(s1Viz, 'sans gold', '单颗内存芯片 · 切开看内部结构', 28, 20).style.cssText += ';font-size:26px;font-weight:800;';
  // 真实 FBGA DRAM 硅晶粒封装（四周镀金焊球引脚 + 中央 8 个 Bank 矩阵阵列 + 纵横激光扫描！）
  svg('rect', { x: 132, y: 74, width: 496, height: 324, fill: C.chip, stroke: C.gold, 'stroke-width': 2.5 }, s1Svg);
  for (let p = 0; p < 12; p++) {
    svg('rect', { x: 162 + p * 38, y: 66, width: 16, height: 8, fill: C.gold, opacity: 0.75 }, s1Svg);
    svg('rect', { x: 162 + p * 38, y: 398, width: 16, height: 8, fill: C.gold, opacity: 0.75 }, s1Svg);
  }
  for (let p = 0; p < 7; p++) {
    svg('rect', { x: 124, y: 102 + p * 42, width: 8, height: 16, fill: C.gold, opacity: 0.75 }, s1Svg);
    svg('rect', { x: 628, y: 102 + p * 42, width: 8, height: 16, fill: C.gold, opacity: 0.75 }, s1Svg);
  }
  svg('rect', { x: 164, y: 92, width: 432, height: 288, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, s1Svg);
  const bankBoxes = [];
  for (let br = 0; br < 2; br++) {
    for (let bc = 0; bc < 4; bc++) {
      const bx = 186 + bc * 100;
      const by = 108 + br * 136;
      const bRect = svg('rect', { x: bx, y: by, width: 84, height: 116, fill: C.board, stroke: C.line, 'stroke-width': 1.5 }, s1Svg);
      for (let g = 1; g <= 3; g++) {
        svg('line', { x1: bx, y1: by + g * 29, x2: bx + 84, y2: by + g * 29, stroke: C.deep, 'stroke-width': 1 }, s1Svg);
        svg('line', { x1: bx + g * 21, y1: by, x2: bx + g * 21, y2: by + 116, stroke: C.deep, 'stroke-width': 1 }, s1Svg);
      }
      bankBoxes.push(bRect);
    }
  }
  const s1ScanH = svg('line', { x1: 164, y1: 120, x2: 596, y2: 120, stroke: C.gold, 'stroke-width': 3 }, s1Svg);
  const s1ScanV = svg('line', { x1: 220, y1: 84, x2: 220, y2: 388, stroke: C.silk, 'stroke-width': 2.5 }, s1Svg);
  const s1CrossDot = svg('circle', { cx: 220, cy: 120, r: 9, fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, s1Svg);
  txt(s1Viz, 'mono silk', '几十亿格排成「行 × 列」网格', 28, 424).style.cssText += ';font-size:28px;font-weight:800;';

  show(s1Viz, s.start + 0.06, { d: 0.28 });
  hide(s1Viz, tS2 - 0.18, { d: 0.2, y: -10 });

  const tGrid = T('s1', '网');
  sfx('blip', tS1 + 0.15, { g: 0.55, p: -0.35 });
  sfx('tick', tGrid, { g: 0.5, p: -0.2 });

  // ════════════════════════════════════════════════════════════════
  // 右上（s2 起）：活起来的 1T1C 电路模拟 —— 真实开合开关 + 电子流 + 漏电粒子 + VDD 电源闸刀！
  // ════════════════════════════════════════════════════════════════
  const cell1T = build1T1C(ov, 1076, 202);
  // 晶体管真实活动开关桥（通电闭合导通，断电抬起锁住电荷！）
  const gateBridge = svg('line', { x1: 1274, y1: 370, x2: 1330, y2: 370, stroke: C.gold, 'stroke-width': 6 }, ov);
  // 4 颗流动的金色电子颗粒（充电/刷新时沿位线→开关→电容流入；放电/断电时反向泄空！）
  const electrons = [0, 1, 2, 3].map(() => svg('circle', { cx: 1274, cy: 480, r: 6.5, fill: C.silk, opacity: 0 }, ov));
  // 3 颗漏电小粒子（s4/s5 从电容底端向下滴向地线 GND！）
  const leakDrops = [0, 1, 2].map(() => svg('circle', { cx: 1467, cy: 520, r: 5.5, fill: C.warn, opacity: 0 }, ov));
  // 右上角物理电源开关指示器（s5 扳到已断电！）
  const pwrBox = svg('rect', { x: 1636, y: 262, width: 178, height: 48, fill: C.board, stroke: C.gold, 'stroke-width': 2 }, ov);
  const pwrKnob = svg('rect', { x: 1768, y: 268, width: 38, height: 36, fill: C.gold }, ov);
  const pwrTxt = txt(world, 'sans gold', '通电中', 1656, 272); pwrTxt.style.cssText += ';font-size:24px;font-weight:800;';

  const callTo1T = svg('path', { d: 'M 942,479 L 1028,479 L 1028,388 L 1076,388', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, ov);
  const callDot = svg('circle', { cx: 942, cy: 479, r: 7, fill: C.silk }, ov);

  const c1Title = txt(world, 'sans gold', '单格剖面（1T1C）：1 晶体管开关 + 1 微型电容', 1102, 218);
  c1Title.style.cssText += ';font-size:26px;font-weight:800;';
  const c1Wl = txt(world, 'sans silk', '字线（控制开关）', 1124, 266); c1Wl.style.cssText += ';font-size:26px;font-weight:700;';
  const c1Sw = txt(world, 'sans muted', '晶体管开关', 1124, 398); c1Sw.style.cssText += ';font-size:26px;font-weight:700;';
  const c1Cap = txt(world, 'sans gold', '微型电容', 1546, 376); c1Cap.style.cssText += ';font-size:30px;font-weight:900;';
  const c1CapSub = txt(world, 'sans silk', '仅存数万个电子', 1546, 430); c1CapSub.style.fontSize = '25px';
  const c1CapSub2 = txt(world, 'sans muted', '有电=1 · 没电=0', 1546, 470); c1CapSub2.style.fontSize = '24px';
  const capDigit = txt(world, 'mono deep', '1', 1418, 424);
  capDigit.style.cssText += ';width:98px;text-align:center;font-size:48px;font-weight:900;';

  fromTo(cell1T.g, tS2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' });
  fromTo([gateBridge, pwrBox, pwrKnob], tS2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
  revealDraw(callTo1T, tS2, 0.42);
  show(callDot, tS2, { d: 0.2 });
  show([c1Title, c1Wl, c1Sw, c1Cap, c1CapSub, c1CapSub2, capDigit, pwrTxt], tS2 + 0.08, { d: 0.35, y: 10 });
  sfx('pop', T('s2', '电'), { g: 0.62, p: 0.35 });
  sfx('tick', T('s2', '晶'), { g: 0.58, p: 0.2 });

  const gloss1T = makeGloss(
    world, 1076, 604, 760, '电容||晶体管',
    '电容与晶体管（1T1C 单元）',
    '电容存电荷（有电 1、没电 0），晶体管按字线控制通断。'
  );
  show(gloss1T, T('s2', '电'), { d: 0.38, y: 14 });

  // s3：在 ROW 04 逐格点亮 'A' = 01000001
  const tBitA = T('s3', '字');
  row4Texts.forEach((bt, c) => {
    show(bt, tBitA + c * 0.11, { d: 0.22 });
  });
  show([byteBox, byteHdr, byteSub], tBitA + 0.18, { d: 0.35, y: 10 });
  sfx('blip', T('s3', '1'), { g: 0.55, p: 0.3 });
  sfx('tick', T('s3', '0'), { g: 0.5, p: 0.3 });
  sfx('pop', tBitA + 0.15, { g: 0.65, p: -0.2 });
  sfx('chime', tBitA + 0.85, { g: 0.55, p: 0 });

  // s4：实时漏电锯齿刷新波形（严格沿顶点追踪，红斜线绝不压字）
  hide(gloss1T, tS4 - 0.15, { d: 0.25, y: 8 });
  const leakWrap = h('div', 'abs', world); px(leakWrap, 1076, 604, 760, 284);
  const lkSvg = svg('svg', { width: 760, height: 284, viewBox: '0 0 760 284' }, leakWrap);
  svg('rect', { x: 0, y: 0, width: 760, height: 284, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, lkSvg);
  svg('line', { x1: 28, y1: 196, x2: 732, y2: 196, stroke: C.warn, 'stroke-width': 2, 'stroke-dasharray': '6 6' }, lkSvg);

  const SAW_PTS = [
    [28, 92], [198, 176], [202, 92], [372, 176], [376, 92], [546, 176], [550, 92], [652, 146],
  ];
  const sawPtsStr = SAW_PTS.map((p) => p.join(',')).join(' ') + ' 732,256';
  svg('polyline', { points: sawPtsStr, fill: 'none', stroke: C.gold, 'stroke-width': 4 }, lkSvg);
  const dropSeg = svg('line', { x1: 652, y1: 146, x2: 732, y2: 256, stroke: C.warn, 'stroke-width': 5 }, lkSvg);
  const sawDot = svg('circle', { cx: 28, cy: 92, r: 9, fill: C.silk }, lkSvg);

  txt(leakWrap, 'sans gold', '电荷持续泄漏 · 定期刷新补电（DDR4 64 ms / DDR5 32 ms）', 28, 18).style.cssText += ';font-size:25px;font-weight:800;';
  txt(leakWrap, 'sans muted', '最低判别线（跌破后 1 会变成 0）', 28, 214).style.fontSize = '24px';
  const dropLbl = txt(leakWrap, 'sans silk', '断电泄空 → 0', 442, 224);
  dropLbl.style.cssText += ';font-size:26px;font-weight:900;border-left:4px solid #D95B38;padding-left:10px;';

  show(leakWrap, tS4 + 0.1, { d: 0.35, y: 12 });
  show(dropLbl, tS5 + 0.15, { d: 0.25 });
  sfx('tick', tS4 + 0.5, { g: 0.55, p: 0.3 });
  sfx('tick', T('s4', '补'), { g: 0.65, p: 0.35 });

  // s5：断电清空 + F31 DRAM 定义注解
  hide([byteBox, byteHdr, byteSub], tS5 - 0.05, { d: 0.22 });
  const glossDRAM = makeGloss(
    world, 84, 732, 892, 'DRAM',
    'DRAM（动态随机存取存储器）',
    '须持续通电并定时补电刷新，一断电数据清零。',
    true
  );
  show(glossDRAM, tS5 + 0.22, { d: 0.35, y: 12 });
  sfx('error', T('s5', '断'), { g: 0.68, p: 0 });
  sfx('thud', T('s5', 'D'), { g: 0.62, p: -0.25 });

  function evalSawY(sx) {
    for (let i = 0; i < SAW_PTS.length - 1; i++) {
      const [x0, y0] = SAW_PTS[i], [x1, y1] = SAW_PTS[i + 1];
      if (sx >= x0 && sx <= x1) {
        const k = (sx - x0) / Math.max(0.001, x1 - x0);
        return y0 + k * (y1 - y0);
      }
    }
    return 146;
  }

  // 电子路径（从位线底 → 晶体管 → 电容入口，4 段折线坐标）
  function evalElecPos(u) {
    const k = clamp(u, 0, 1);
    if (k < 0.45) {
      const a = k / 0.45;
      return [1274, 534 - a * 164];
    } else if (k < 0.68) {
      const a = (k - 0.45) / 0.23;
      return [1274 + a * 56, 370];
    } else if (k < 0.84) {
      const a = (k - 0.68) / 0.16;
      return [1330, 370 + a * 54];
    } else {
      const a = (k - 0.84) / 0.16;
      return [1330 + a * 82, 424];
    }
  }

  // ── 连续纯函数驱动：芯片扫描 → 物理开合开关+电子流 → 8格写入 → 滴漏+补电 → 电源闸刀拉断 ──
  const tS3Zero = T('s3', '没');
  const tPowerOff = T('s5', '断');
  F((t) => {
    const dt1 = Math.max(0, t - s.start);
    // 0. s1 右侧芯片纵横激光扫描
    const sy1 = 108 + ((dt1 * 0.45) % 1) * 256;
    const sx1 = 186 + ((dt1 * 0.62) % 1) * 384;
    s1ScanH.setAttribute('y1', sy1.toFixed(1)); s1ScanH.setAttribute('y2', sy1.toFixed(1));
    s1ScanV.setAttribute('x1', sx1.toFixed(1)); s1ScanV.setAttribute('x2', sx1.toFixed(1));
    s1CrossDot.setAttribute('cx', sx1.toFixed(1)); s1CrossDot.setAttribute('cy', sy1.toFixed(1));
    const hiBank = Math.floor(dt1 * 1.8) % 8;
    bankBoxes.forEach((b, idx) => {
      b.setAttribute('stroke', idx === hiBank ? C.gold : C.line);
      b.setAttribute('fill', idx === hiBank ? C.row : C.board);
    });

    // 1. 左侧矩阵逐行状态 + s3 写入脉冲光点
    const scanRow = t < tS2 ? Math.floor(clamp((t - tS1) / 0.38, 0, 7.99)) : 4;
    const isOff = t >= tPowerOff;
    const offK = clamp((t - tPowerOff) / 0.85, 0, 1);

    for (let r = 0; r < 8; r++) {
      const on = r === scanRow && t >= tS1 + 0.1;
      if (on && isOff) {
        rowRects[r].setAttribute('fill', offK > 0.55 ? C.deep : C.warn);
        wlLines[r].setAttribute('stroke', offK > 0.55 ? C.line : C.warn);
        wlLines[r].setAttribute('stroke-width', '2');
        rowLabels[r].style.color = offK > 0.55 ? C.muted : C.deep;
      } else {
        rowRects[r].setAttribute('fill', on ? C.gold : C.board);
        wlLines[r].setAttribute('stroke', on ? C.gold : C.line);
        wlLines[r].setAttribute('stroke-width', on ? '3.5' : '1.5');
        rowLabels[r].style.color = on ? C.deep : C.muted;
      }
    }

    // s3 沿 ROW 04 扫射的写入光点
    if (t >= tBitA && t < tBitA + 1.05) {
      const wk = clamp((t - tBitA) / 0.95, 0, 1);
      writeBolt.setAttribute('opacity', '1');
      writeBolt.setAttribute('cx', (298 + wk * 616).toFixed(1));
    } else {
      writeBolt.setAttribute('opacity', '0');
    }

    for (let i = 0; i < gridRects.length; i++) {
      const g = gridRects[i];
      if (g.r === 4 && t >= tBitA) {
        const cellVis = t >= tBitA + g.c * 0.11;
        const isOne = bitsA[g.c] === 1;
        if (isOff) {
          g.el.setAttribute('fill', offK > 0.45 ? C.deep : (isOne ? C.warn : C.board));
          g.el.setAttribute('stroke', offK > 0.45 ? C.line : C.warn);
        } else if (cellVis && isOne) {
          g.el.setAttribute('fill', C.gold);
          g.el.setAttribute('stroke', C.silk);
        } else {
          g.el.setAttribute('fill', cellVis ? C.row : C.board);
          g.el.setAttribute('stroke', cellVis ? C.gold : C.bdr);
        }
      } else if (g.r === 4 && g.c === 7 && t >= tS2 && t < tBitA) {
        const showZero = t >= tS3Zero;
        g.el.setAttribute('fill', showZero ? C.deep : C.gold);
        g.el.setAttribute('stroke', C.silk);
      } else {
        const hiRow = g.r === scanRow && t >= tS1 + 0.1 && t < tS2;
        g.el.setAttribute('fill', hiRow ? C.row : C.board);
        g.el.setAttribute('stroke', hiRow ? C.gold : C.bdr);
      }
    }
    row4Texts.forEach((bt, c) => {
      const isOne = bitsA[c] === 1;
      if (isOff && offK > 0.45) {
        bt.textContent = '0';
        bt.style.color = C.muted;
      } else {
        bt.textContent = String(bitsA[c]);
        bt.style.color = isOne ? C.deep : C.silk;
      }
    });

    // 2. 右上 1T1C 晶体管物理开合 + 电子流 + 漏电滴落 + 电源闸刀
    let capLvl = 0.92, capCol = C.gold, capTxt = '微型电容', bitChar = '1';
    let gateOpen = false, elecFlowDir = 0, leaking = false; // elecFlowDir: 1 充入, -1 排出, 0 静止
    if (t >= tS2 && t < tS3Zero) {
      gateOpen = (Math.floor((t - tS2) * 1.6) % 2) === 0;
      elecFlowDir = gateOpen ? 1 : 0;
      capLvl = 0.85 + 0.12 * Math.sin((t - tS2) * 3.5);
    } else if (t >= tS3Zero && t < tBitA) {
      gateOpen = true;
      elecFlowDir = -1;
      capLvl = 0.02;
      bitChar = '0';
    } else if (t >= tBitA && t < tS4) {
      gateOpen = t < tBitA + 1.0;
      elecFlowDir = gateOpen ? 1 : 0;
      capLvl = 0.94;
    } else if (t >= tS4 && t < tPowerOff) {
      const cyc = ((t - tS4) % 1.35) / 1.35;
      const refreshing = cyc < 0.2;
      gateOpen = refreshing;
      elecFlowDir = refreshing ? 1 : 0;
      leaking = !refreshing;
      capLvl = refreshing ? (0.52 + (cyc / 0.2) * 0.48) : (1.0 - ((cyc - 0.2) / 0.8) * 0.48);
      capTxt = '漏电 · 定时补满';
    } else if (t >= tPowerOff) {
      gateOpen = false;
      leaking = offK < 0.95;
      capLvl = clamp(1.0 - offK * 1.15, 0, 1);
      capCol = C.warn;
      capTxt = '断电清零 · 0';
      bitChar = capLvl < 0.25 ? '0' : '1';
    }

    // 晶体管闸门机械开合线：平滑开合，避免硬跳闪
    let gateK = gateOpen ? 1 : 0;
    if (t >= tS2 && t < tS3Zero) gateK = 0.5 + 0.5 * Math.sin((t - tS2) * 3.0);
    gateBridge.setAttribute('y2', (346 + gateK * 24).toFixed(1));
    gateBridge.setAttribute('stroke', gateK > 0.5 ? C.silk : (isOff ? C.warn : C.muted));
    // 电源开关闸刀
    pwrBox.setAttribute('stroke', isOff ? C.warn : C.gold);
    pwrKnob.setAttribute('x', isOff ? '1644' : '1768');
    pwrKnob.setAttribute('fill', isOff ? C.warn : C.gold);
    pwrTxt.textContent = isOff ? '已断电' : '通电中';
    pwrTxt.style.left = isOff ? '1698px' : '1656px';
    pwrTxt.style.color = isOff ? C.silk : C.gold;

    // 流动电子颗粒（两端平滑淡入淡出）
    electrons.forEach((el, idx) => {
      if (elecFlowDir === 0 || t < tS2) {
        el.setAttribute('opacity', '0');
      } else {
        const raw = ((t * 1.25) + idx * 0.25) % 1;
        const u = elecFlowDir > 0 ? raw : (1 - raw);
        const [ex, ey] = evalElecPos(u);
        el.setAttribute('opacity', clamp(Math.sin(raw * Math.PI) * 2.8, 0, 1).toFixed(2));
        el.setAttribute('cx', ex.toFixed(1));
        el.setAttribute('cy', ey.toFixed(1));
        el.setAttribute('fill', elecFlowDir > 0 ? C.silk : C.warn);
      }
    });

    // 向地线滴落的漏电粒子
    leakDrops.forEach((ld, idx) => {
      if (!leaking || t < tS4) {
        ld.setAttribute('opacity', '0');
      } else {
        const u = ((t * 1.45) + idx * 0.33) % 1;
        ld.setAttribute('opacity', (1 - u * 0.7).toFixed(2));
        ld.setAttribute('cx', (1467 + Math.sin(idx * 2.1) * 14).toFixed(1));
        ld.setAttribute('cy', (516 + u * 42).toFixed(1));
      }
    });

    setCapLevel(cell1T.capFill, capLvl, capCol);
    cell1T.capBox.setAttribute('stroke', capCol);
    cell1T.wl.setAttribute('stroke', isOff ? C.warn : C.gold);
    c1Cap.textContent = capTxt;
    c1Cap.style.color = isOff ? C.silk : C.gold;
    capDigit.textContent = bitChar;
    capDigit.style.color = capLvl > 0.35 ? C.deep : C.silk;

    // 3. 右下锯齿刷新波形追踪点
    if (t >= tS4 && t < tPowerOff) {
      const p = clamp((t - tS4) / Math.max(0.5, tPowerOff - tS4), 0, 1);
      const sx = 28 + p * 624;
      const sy = evalSawY(sx);
      sawDot.setAttribute('cx', sx.toFixed(1));
      sawDot.setAttribute('cy', sy.toFixed(1));
      sawDot.setAttribute('fill', C.gold);
      dropSeg.setAttribute('opacity', '0.25');
    } else if (t >= tPowerOff) {
      const sx = 652 + offK * 80;
      const sy = 146 + offK * 110;
      sawDot.setAttribute('cx', sx.toFixed(1));
      sawDot.setAttribute('cy', sy.toFixed(1));
      sawDot.setAttribute('fill', C.warn);
      dropSeg.setAttribute('opacity', '1');
    } else {
      sawDot.setAttribute('cx', '28');
      sawDot.setAttribute('cy', '92');
      sawDot.setAttribute('fill', C.silk);
      dropSeg.setAttribute('opacity', '0.25');
    }
  });
});
