// 第 02 场（20.25–44.00 s）：怎么存 —— 芯片内部行列网格、1T1C（电容+晶体管）、'A' = 01000001、漏电补电与断电即失（DRAM）
scene('store', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 20;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const tS1 = T('s1'), tS2 = T('s2'), tS3 = T('s3'), tS4 = T('s4'), tS5 = T('s5');
  const bitsA = [0, 1, 0, 0, 0, 0, 0, 1];

  // 顶部标题（常驻本场）
  const head = txt(world, 't-3 silk', '芯片内部如何存下字母 <span class="mono gold">A</span>（01000001）', 82, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 82, y1: 176, x2: 1838, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 左侧常驻主角（F29）：8×8 DRAM 行列存储网格（直接承接开场剖开的芯片）
  // ════════════════════════════════════════════════════════════════
  svg('rect', { x: 82, y: 202, width: 140, height: 500, fill: C.deep, stroke: C.line, 'stroke-width': 2 }, ov);
  svg('rect', { x: 246, y: 202, width: 730, height: 500, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);

  const rowRects = [];
  const rowLabels = [];
  const wlLines = [];
  for (let r = 0; r < 8; r++) {
    const y = 216 + r * 60;
    rowRects.push(svg('rect', { x: 92, y, width: 120, height: 46, fill: C.board }, ov));
    wlLines.push(svg('line', { x1: 222, y1: y + 23, x2: 976, y2: y + 23, stroke: C.line, 'stroke-width': 1.5 }, ov));
    const rl = txt(world, 'mono muted', `ROW 0${r}`, 92, y + 8);
    rl.style.cssText += ';width:120px;text-align:center;font-size:26px;font-weight:700;';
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

  // 左下：字母 'A' 的 8 比特对照条（常驻底部 y=732..888，与网格对齐）
  const byteBox = blk(world, 'box-bdr', 82, 732, 894, 156);
  const byteHdr = txt(world, 'mono gold', "实测字符 'A'  =  ASCII 65  =  0x41  =  01000001", 110, 754);
  byteHdr.style.cssText += ';font-size:28px;font-weight:800;';
  const byteSub = txt(world, 'sans muted', '2 个带电单元（1） + 6 个空单元（0），紧挨着排在同一行内', 110, 808);
  byteSub.style.fontSize = '27px';

  // s1：网格逐行通电扫亮（避免静止）
  const tGrid = T('s1', '网');
  sfx('blip', tS1 + 0.15, { g: 0.55, p: -0.35 });
  sfx('tick', tGrid, { g: 0.5, p: -0.2 });

  // ════════════════════════════════════════════════════════════════
  // 右上：1T1C 单个存储单元实物结构剖面（1968 Dennard US 3,387,286）
  // ════════════════════════════════════════════════════════════════
  const cell1T = build1T1C(ov, 1078, 202);
  const callTo1T = svg('path', { d: 'M 942,479 L 1030,479 L 1030,274 L 1078,274', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, ov);
  const callDot = svg('circle', { cx: 942, cy: 479, r: 7, fill: C.silk }, ov);

  const c1Title = txt(world, 'mono gold', '1T1C 单元剖面 · R. Dennard (1968) · US 3,387,286', 1104, 218);
  c1Title.style.cssText += ';font-size:25px;font-weight:700;';
  const c1Wl = txt(world, 'sans silk', '字线（整行控制）', 1126, 266); c1Wl.style.cssText += ';font-size:26px;font-weight:700;';
  const c1Sw = txt(world, 'sans muted', '晶体管开关', 1126, 398); c1Sw.style.cssText += ';font-size:26px;font-weight:700;';
  const c1Cap = txt(world, 'sans gold', '微型电容 = 1', 1548, 386); c1Cap.style.cssText += ';font-size:30px;font-weight:900;';
  const c1CapSub = txt(world, 'sans silk wrap', '容量仅飞法级（数万电子）<br>DDR4 64 ms · DDR5 32 ms 补电', 1548, 434);
  c1CapSub.style.cssText += ';width:278px;font-size:25px;line-height:1.45;';

  // s2：引出 1T1C 剖面与 F31 电容/晶体管定义注解
  show(cell1T.g, tS2, { d: 0.35 });
  revealDraw(callTo1T, tS2, 0.42);
  show(callDot, tS2, { d: 0.2 });
  show([c1Title, c1Wl, c1Sw, c1Cap, c1CapSub], tS2 + 0.1, { d: 0.35, y: 10 });
  sfx('pop', T('s2', '电'), { g: 0.62, p: 0.35 });
  sfx('tick', T('s2', '晶'), { g: 0.58, p: 0.2 });

  const gloss1T = makeGloss(
    world, 1078, 604, 760, '电容||晶体管',
    '电容与晶体管（1T1C）',
    '电容：暂存电荷（有电为 1，空为 0）。晶体管：字线控制的电子开关，导通读写、断开锁电。'
  );
  show(gloss1T, T('s2', '电'), { d: 0.38, y: 14 });

  // s3：在 ROW 04 逐格点亮 'A' = 01000001
  const tBitA = T('s3', '字');
  row4Texts.forEach((bt, c) => {
    show(bt, tBitA + c * 0.11, { d: 0.22 });
  });
  show([byteBox, byteHdr, byteSub], tBitA + 0.25, { d: 0.38, y: 12 });
  sfx('blip', T('s3', '1'), { g: 0.55, p: 0.3 });
  sfx('pop', tBitA + 0.15, { g: 0.65, p: -0.2 });
  sfx('chime', tBitA + 0.85, { g: 0.55, p: 0 });

  // s4：在右下切换为实时漏电锯齿刷新波形（收起旧 gloss1T 腾位，绝不叠字！）
  hide(gloss1T, tS4 - 0.15, { d: 0.25, y: 8 });
  const leakWrap = h('div', 'abs', world); px(leakWrap, 1078, 604, 760, 284);
  const lkSvg = svg('svg', { width: 760, height: 284, viewBox: '0 0 760 284' }, leakWrap);
  svg('rect', { x: 0, y: 0, width: 760, height: 284, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, lkSvg);
  svg('line', { x1: 28, y1: 196, x2: 732, y2: 196, stroke: C.warn, 'stroke-width': 2, 'stroke-dasharray': '6 6' }, lkSvg);
  // 锯齿刷新曲线（实线绘制，由扫描光点沿 t 前进）
  const sawPath = svg('polyline', {
    points: '28,92 198,176 202,92 372,176 376,92 546,176 550,92 652,146 732,256',
    fill: 'none', stroke: C.gold, 'stroke-width': 4,
  }, lkSvg);
  const dropSeg = svg('line', { x1: 652, y1: 146, x2: 732, y2: 256, stroke: C.warn, 'stroke-width': 5 }, lkSvg);
  const sawDot = svg('circle', { cx: 28, cy: 92, r: 9, fill: C.silk }, lkSvg);

  txt(leakWrap, 'mono gold', '漏电衰减与周期补电（DDR4 64 ms · DDR5 32 ms）', 28, 18).style.cssText += ';font-size:25px;font-weight:700;';
  txt(leakWrap, 'sans muted', '最低判别阈值（跌破此线 1 变 0）', 28, 206).style.fontSize = '25px';
  const dropLbl = txt(leakWrap, 'sans silk', '断电泄空 → 0', 558, 224); dropLbl.style.cssText += ';font-size:26px;font-weight:800;';

  show(leakWrap, tS4 + 0.1, { d: 0.35, y: 12 });
  show(dropLbl, tS5 + 0.15, { d: 0.25 });
  sfx('tick', tS4 + 0.5, { g: 0.55, p: 0.3 });
  sfx('tick', T('s4', '补'), { g: 0.65, p: 0.35 });

  // s5：断电清空 + F31 DRAM 定义注解立即接棒左下（零空窗、充足阅读停留）
  hide([byteBox, byteHdr, byteSub], tS5 - 0.05, { d: 0.22 });
  const glossDRAM = makeGloss(
    world, 82, 732, 894, 'DRAM',
    'DRAM（动态随机存取存储器）',
    '1T1C 动态主内存：每隔几十毫秒必须周期补电，一旦断电电荷泄空、数据清零。',
    true
  );
  show(glossDRAM, tS5 + 0.22, { d: 0.35, y: 12 });
  sfx('error', T('s5', '断'), { g: 0.68, p: 0 });
  sfx('thud', T('s5', 'D'), { g: 0.62, p: -0.25 });

  // ── 连续纯函数驱动：网格扫亮、ROW 04 写入、电容充放/漏电周期与断电泄空 ──
  const tS3Zero = T('s3', '没');
  const tPowerOff = T('s5', '断');
  F((t) => {
    // 1. 左侧矩阵逐行状态
    const scanRow = t < tS2 ? Math.floor(clamp((t - tS1) / 0.38, 0, 7.99)) : 4;
    const isOff = t >= tPowerOff;
    const offK = clamp((t - tPowerOff) / 0.95, 0, 1);

    for (let r = 0; r < 8; r++) {
      const on = r === scanRow && t >= tS1 + 0.1;
      rowRects[r].setAttribute('fill', on ? (isOff ? C.warn : C.gold) : C.board);
      wlLines[r].setAttribute('stroke', on ? (isOff ? C.warn : C.gold) : C.line);
      wlLines[r].setAttribute('stroke-width', on ? '3.5' : '1.5');
      rowLabels[r].style.color = on ? C.deep : C.muted;
    }

    for (let i = 0; i < gridRects.length; i++) {
      const g = gridRects[i];
      if (g.r === 4 && t >= tBitA) {
        const cellVis = t >= tBitA + g.c * 0.11;
        const isOne = bitsA[g.c] === 1;
        if (cellVis && isOne) {
          g.el.setAttribute('fill', isOff ? (offK > 0.55 ? C.deep : C.warn) : C.gold);
          g.el.setAttribute('stroke', isOff ? C.warn : C.silk);
        } else {
          g.el.setAttribute('fill', cellVis ? C.row : C.board);
          g.el.setAttribute('stroke', cellVis ? (isOff ? C.warn : C.gold) : C.bdr);
        }
      } else {
        const hiRow = g.r === scanRow && t >= tS1 + 0.1 && t < tS2;
        g.el.setAttribute('fill', hiRow ? C.row : C.board);
        g.el.setAttribute('stroke', hiRow ? C.gold : C.bdr);
      }
    }
    row4Texts.forEach((bt, c) => {
      const isOne = bitsA[c] === 1;
      if (isOff && offK > 0.55) {
        bt.textContent = '0';
        bt.style.color = C.warn;
      } else {
        bt.textContent = String(bitsA[c]);
        bt.style.color = isOne ? C.deep : C.silk;
      }
    });

    // 2. 右上 1T1C 电容电荷液位动画（文案稳定可读，液位连续起伏）
    let capLvl = 0.92;
    let capCol = C.gold;
    let capTxt = '微型电容 = 1';
    if (t >= tS3Zero && t < tBitA) {
      capLvl = 0.04;
      capTxt = '电容：1 有电 / 0 没电';
    } else if (t >= tS4 && t < tPowerOff) {
      const cyc = ((t - tS4) % 1.35) / 1.35;
      capLvl = 1.0 - cyc * 0.48;
      capTxt = '周期漏电 · 自动补电';
    } else if (t >= tPowerOff) {
      capLvl = clamp(1.0 - offK * 1.15, 0, 1);
      capCol = C.warn;
      capTxt = '断电清空 = 0';
    }
    setCapLevel(cell1T.capFill, capLvl, capCol);
    cell1T.capBox.setAttribute('stroke', capCol);
    cell1T.wl.setAttribute('stroke', isOff ? C.warn : C.gold);
    c1Cap.textContent = capTxt;
    c1Cap.style.color = isOff ? C.silk : C.gold;

    // 3. 右下锯齿刷新波形追踪点（完整三分支，确保倒向 seek 确定性）
    if (t >= tS4 && t < tPowerOff) {
      const p = clamp((t - tS4) / Math.max(0.5, tPowerOff - tS4), 0, 1);
      const sx = 28 + p * 620;
      const segPos = ((sx - 28) % 174) / 174;
      const sy = 92 + segPos * 84;
      sawDot.setAttribute('cx', sx.toFixed(1));
      sawDot.setAttribute('cy', sy.toFixed(1));
      sawDot.setAttribute('fill', C.gold);
      dropSeg.setAttribute('opacity', '0.28');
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
      dropSeg.setAttribute('opacity', '0.28');
    }
  });
});
