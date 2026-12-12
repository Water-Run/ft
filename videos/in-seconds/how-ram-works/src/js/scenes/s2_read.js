// 第 03 场（44.00–76.25 s）：怎么读 —— 零剧透悬念展开：不逐格翻找 → 行列直达 → 开行放电荷 → 破坏性读取+标尺放大器拉满 → 回写补电并锁进行缓存 → 整行 1–2 KB 中挑出 A 及相邻字节 B–H 送 CPU
scene('read', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 18;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const D = window.LAB_DATA;
  const bitsA = [0, 1, 0, 0, 0, 0, 0, 1];
  const tR1 = T('r1'), tR2 = T('r2'), tR3 = T('r3'), tR4 = T('r4'), tR5 = T('r5'), tR6 = T('r6');

  const head = txt(world, 't-3 silk', '读出字母 <span class="mono gold">A</span>：行列直达、放大回写、锁进行缓存', 84, 112);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 左侧常驻主角：8×8 存储阵列 + 底部感应放大器（r5 锁存后才变成「行缓存」）
  // ════════════════════════════════════════════════════════════════
  svg('rect', { x: 84, y: 198, width: 138, height: 432, fill: C.deep, stroke: C.line, 'stroke-width': 2 }, ov);
  svg('rect', { x: 246, y: 198, width: 716, height: 432, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);

  const rowRects = [], rowLabels = [], wlLines = [];
  for (let r = 0; r < 8; r++) {
    const y = 208 + r * 53;
    rowRects.push(svg('rect', { x: 94, y, width: 118, height: 43, fill: C.board }, ov));
    wlLines.push(svg('line', { x1: 222, y1: y + 21.5, x2: 962, y2: y + 21.5, stroke: C.line, 'stroke-width': 1.5 }, ov));
    const rl = txt(world, 'mono muted', `ROW 0${r}`, 94, y + 7);
    rl.style.cssText += ';width:118px;text-align:center;font-size:25px;font-weight:700;';
    rowLabels.push(rl);
  }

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

  // r1：顺序逐格扫描试探框 + 右侧请求导引卡（此时 ROW 04 尚未揭晓，绝不剧透！）
  const scanCursor = svg('rect', { x: 270, y: 212, width: 52, height: 34, fill: 'none', stroke: C.warn, 'stroke-width': 3.5 }, ov);
  const noScanTag = txt(world, 'sans silk', '× 不从头逐格翻找', 668, 210);
  noScanTag.style.cssText += ';font-size:26px;font-weight:800;background:#091B13;padding:4px 12px;border:2px solid #D95B38;';
  show(noScanTag, tR1 + 0.75, { d: 0.25 });
  hide(noScanTag, tR2 - 0.1, { d: 0.2 });

  const r1Card = h('div', 'abs box-bdr', world); px(r1Card, 1064, 198, 772, 248);
  r1Card.style.borderLeft = `6px solid ${C.gold}`;
  txt(r1Card, 'mono gold', 'CPU 发出读取请求', 32, 26).style.cssText += ';font-size:26px;font-weight:800;';
  txt(r1Card, 'sans silk', "目标：找出字母 'A' (0x41)", 32, 78).style.cssText += ';font-size:38px;font-weight:900;';
  txt(r1Card, 'sans muted', '几十亿格，不从 0 号挨个翻找', 32, 162).style.fontSize = '27px';
  show(r1Card, s.start + 0.12, { d: 0.3, y: 10 });
  hide(r1Card, tR2 - 0.18, { d: 0.2, y: -10 });
  sfx('blip', tR1 + 0.15, { g: 0.55, p: 0.25 });
  sfx('tick', tR1 + 0.75, { g: 0.55, p: -0.25 });
  sfx('error', T('r1', '不'), { g: 0.48, p: -0.15 });

  // 动画下落的电荷粒子（r3 从 ROW 04 流向底部放大器）+ 动画上行回写脉冲（r5 从放大器回充 ROW 04）
  const chargeDrops = bitsA.map((b, c) => {
    const cx = 296 + c * 88;
    return svg('circle', { cx, cy: 442, r: b ? 11 : 6, fill: b ? C.gold : C.muted, opacity: 0 }, ov);
  });
  const restorePulses = [];

  // 底部：感应放大器（r1–r3 为空待命，r4 放大锁存出 01000001，r5 正式成为「行缓存」）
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
      svg('line', { x1: cx + 18, y1: 730, x2: cx + 18, y2: 654, stroke: C.silk, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, wg);
      svg('polygon', { points: `${cx + 18},642 ${cx + 11},658 ${cx + 25},658`, fill: C.silk }, wg);
      wbArrows.push(wg);
      restorePulses.push(svg('circle', { cx, cy: 740, r: 9, fill: C.silk, opacity: 0 }, ov));
    }
  }
  const rbLbl = txt(world, 'mono muted', '底部感应放大器（待命 · 尚未开行）', 272, 850);
  rbLbl.style.cssText += ';font-size:26px;font-weight:700;';
  const wbLbl = txt(world, 'sans silk wrap', '读完立刻<br><span class="gold">回写补电</span>', 84, 756);
  wbLbl.style.cssText += ';width:152px;font-size:26px;font-weight:800;line-height:1.4;';
  show(wbLbl, T('r5', '写'), { d: 0.3 });

  // ════════════════════════════════════════════════════════════════
  // 右上：阶段动态演示面板（r2 地址拆行列 → r3–r5 1T1C 破坏性读取与标尺放大器 → r6 整行首段 8 字节送 CPU）
  // ════════════════════════════════════════════════════════════════
  // A. 地址拆解条（r2 常驻顶部 y=198..294）
  const addrBox = blk(world, 'box-bdr', 1064, 198, 772, 96);
  const addrTitle = txt(world, 'mono muted', '目标坐标', 1090, 228); addrTitle.style.fontSize = '26px';
  const rowBadge = blk(world, 'bg-gold', 1224, 214, 236, 62);
  const rowBadgeTxt = txt(world, 'mono deep', '行号 ROW 04', 1224, 228);
  rowBadgeTxt.style.cssText += ';width:236px;text-align:center;font-size:28px;font-weight:900;';
  const colBadge = blk(world, 'bg-row', 1482, 214, 330, 62);
  const colBadgeTxt = txt(world, 'mono silk', '列号 COL 00..07', 1482, 228);
  colBadgeTxt.style.cssText += ';width:330px;text-align:center;font-size:28px;font-weight:800;';

  show([addrBox, addrTitle], tR2 - 0.1, { d: 0.3 });
  slam([rowBadge, rowBadgeTxt], T('r2', '航'), { from: 1.12, d: 0.32 }); sfx('blip', T('r2', '航'), { g: 0.6, p: 0.25 });
  slam([colBadge, colBadgeTxt], T('r2', '列'), { from: 1.12, d: 0.32 }); sfx('blip', T('r2', '列'), { g: 0.6, p: 0.35 });
  sfx('chime', T('r2', '随'), { g: 0.55, p: 0 });

  // B. 中右：1T1C 破坏性读取 + 带清晰标尺的感应放大器波形窗（r3–r5，y=318..620）
  const monWrap = h('div', 'abs', world); px(monWrap, 1064, 318, 772, 302);
  const mSvg = svg('svg', { width: 772, height: 302, viewBox: '0 0 772 302' }, monWrap);
  svg('rect', { x: 0, y: 0, width: 772, height: 302, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, mSvg);
  // 左侧电容实时液位槽
  svg('rect', { x: 34, y: 84, width: 126, height: 154, fill: C.board, stroke: C.gold, 'stroke-width': 3 }, mSvg);
  const monCapFill = svg('rect', { x: 46, y: 102, width: 102, height: 124, fill: C.gold }, mSvg);

  // 右侧带清晰双区标尺的放大器示波窗（x=236..740, y=84..238；顶栏 y=86..114 放文字，波形线最高到 y=132，绝不压字！）
  svg('rect', { x: 236, y: 84, width: 504, height: 154, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, mSvg);
  // 满幅 1 参考线（y=132）、中位基准虚线（y=176）、0 底参考线（y=222）
  svg('line', { x1: 248, y1: 132, x2: 728, y2: 132, stroke: C.line, 'stroke-width': 1.5 }, mSvg);
  svg('line', { x1: 248, y1: 176, x2: 728, y2: 176, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, mSvg);
  svg('line', { x1: 248, y1: 222, x2: 728, y2: 222, stroke: C.line, 'stroke-width': 1.5 }, mSvg);
  // 放大器分界竖线
  svg('line', { x1: 492, y1: 84, x2: 492, y2: 238, stroke: C.bdr, 'stroke-width': 2 }, mSvg);
  // 实时波形线（左段：微弱毫伏抬升；右段：放大器猛拉至满幅 1 = y:132）
  const ampLine = svg('polyline', { points: '250,176 470,176 510,176 726,176', fill: 'none', stroke: C.gold, 'stroke-width': 4.5 }, mSvg);
  const ampDot = svg('circle', { cx: 250, cy: 176, r: 7, fill: C.silk }, mSvg);

  txt(monWrap, 'mono gold', '单单元电荷变化 · 破坏性读取与自动回写', 34, 22).style.cssText += ';font-size:26px;font-weight:800;';
  txt(monWrap, 'mono muted', '微弱 +ΔV', 252, 90).style.fontSize = '24px';
  txt(monWrap, 'mono gold', '放大拉满 = 1', 514, 90).style.cssText += ';font-size:24px;font-weight:800;';
  txt(monWrap, 'mono muted', '基准电压', 252, 186).style.fontSize = '24px';

  const monState = txt(monWrap, 'sans gold', '读前满电 = 1', 34, 254); monState.style.cssText += ';font-size:26px;font-weight:800;';
  const ampLbl = txt(monWrap, 'mono silk', '极弱毫伏信号 → 放大器拉满成 0 / 1', 240, 254); ampLbl.style.fontSize = '25px';

  show(monWrap, tR3 - 0.1, { d: 0.35, y: 12 });
  sfx('tick', T('r3', '通'), { g: 0.65, p: -0.25 });
  sfx('pop', T('r3', '放'), { g: 0.6, p: 0 });
  sfx('error', T('r4', '耗'), { g: 0.55, p: 0.25 });
  sfx('thud', T('r4', '拉'), { g: 0.72, p: 0.3 });
  sfx('pop', T('r5', '写'), { g: 0.68, p: -0.2 });

  // C. 右下：F31 行缓存定义注解（r5 入场常驻到本场结束）
  const glossRB = makeGloss(
    world, 1064, 650, 772, '行缓存',
    '行缓存（Row Buffer）',
    '芯片底部放大暂存区：一次锁存整行（1–2 KB），相邻字节直接连读。'
  );
  show(glossRB, T('r5', '暂') - 0.1, { d: 0.38, y: 12 });
  sfx('chime', T('r5', '航'), { g: 0.55, p: 0.3 });

  // D. r6：收起 monWrap，明确交代「整行缓存（1–2 KB）里 A 就是首字节，紧挨着 B–H 一起送 CPU」！
  hide(monWrap, tR6 - 0.18, { d: 0.24, y: -10 });
  const cpuWrap = h('div', 'abs', world); px(cpuWrap, 1064, 318, 772, 302);
  const cSvg = svg('svg', { width: 772, height: 302, viewBox: '0 0 772 302' }, cpuWrap);
  svg('rect', { x: 0, y: 0, width: 772, height: 302, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  txt(cpuWrap, 'mono gold', "整行 1–2 KB 的首段 8 字节：按列挑出 'A' 与邻居 → CPU", 24, 20).style.cssText += ';font-size:25px;font-weight:800;';

  const byteBoxes = [];
  D.layout.bytes.forEach((it, idx) => {
    const bx = 24 + idx * 91;
    const isA = idx === 0;
    const rect = svg('rect', {
      x: bx, y: 82, width: 80, height: 124,
      fill: isA ? C.gold : C.board, stroke: isA ? C.silk : C.bdr, 'stroke-width': 2,
    }, cSvg);
    const ch = txt(cpuWrap, 'mono', it.char, bx, 94);
    ch.style.cssText += `;width:80px;text-align:center;font-size:42px;font-weight:900;color:${isA ? C.deep : C.silk};`;
    const hx = txt(cpuWrap, 'mono', it.hex, bx, 156);
    hx.style.cssText += `;width:80px;text-align:center;font-size:24px;font-weight:700;color:${isA ? C.deep : C.gold};`;
    byteBoxes.push({ rect, ch, hx, bx });
  });
  // 清晰把左侧 8 比特 'A' 衔接到首格 A，再连贯 B..H
  txt(cpuWrap, 'mono gold', '▲ 首格即 01000001', 24, 214).style.cssText += ';font-size:24px;font-weight:800;';
  txt(cpuWrap, 'mono muted', '紧邻同行的 B–H 一并按 64 位字送出', 298, 214).style.fontSize = '24px';
  txt(cpuWrap, 'mono silk', '64-bit: ' + D.layout.word64_hex + '  →  CPU', 24, 254).style.cssText += ';font-size:25px;font-weight:700;';

  show(cpuWrap, tR6 + 0.04, { d: 0.35, x: -20 });
  sfx('blip', T('r6', '挑'), { g: 0.62, p: 0.2 });
  sfx('chime', T('r6', 'C'), { g: 0.65, p: 0.35 });

  // ── 连续纯函数驱动：无剧透查格 → 行列直达揭晓 ROW 04 → 电荷下落 → 破坏放空+标尺放大 → 脉冲回写+行缓存锁存 ──
  const tRowHit = T('r2', '航');
  const tColHit = T('r2', '列');
  const tAct = T('r3', '通');
  const tDrop = T('r3', '放');
  const tDeplete = T('r4', '耗');
  const tAmp = T('r4', '拉');
  const tRestore = T('r5', '写');
  const tRbName = T('r5', '暂');

  F((t) => {
    // 1. r1 顺序试探框
    if (t >= tR1 + 0.15 && t < tR2) {
      const step = Math.min(7, Math.floor((t - tR1 - 0.15) / 0.38));
      scanCursor.style.display = '';
      scanCursor.setAttribute('x', (270 + step * 88).toFixed(1));
      scanCursor.setAttribute('y', '212');
    } else {
      scanCursor.style.display = 'none';
    }

    // 2. ROW 04 与位线通电状态（r2 选行时才首次揭晓 ROW 04 的 01000001！）
    const rowLit = t >= tRowHit;
    const colLit = t >= tColHit;
    const activeOpen = t >= tAct;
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

    // 3. ROW 04 电容格（r1 隐藏未翻开 → r2 定位点亮 → r4 破坏耗损 → r5 回写满金）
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

    // 4. 电荷下行流（r3）与回写上行脉冲（r5）
    const dp = clamp((t - tDrop) / 1.2, 0, 1);
    chargeDrops.forEach((dot) => {
      if (t >= tDrop && t < tAmp + 0.15) {
        dot.setAttribute('opacity', '1');
        dot.setAttribute('cy', (442 + dp * 318).toFixed(1));
      } else {
        dot.setAttribute('opacity', '0');
      }
    });
    const rp = clamp((t - tRestore) / 0.85, 0, 1);
    restorePulses.forEach((dot) => {
      if (t >= tRestore && t < tRestore + 0.9) {
        dot.setAttribute('opacity', '1');
        dot.setAttribute('cy', (740 - rp * 298).toFixed(1));
      } else {
        dot.setAttribute('opacity', '0');
      }
    });

    // 5. 底部感应放大器 → 行缓存（绝不提前剧透 01000001 或「行缓存」！）
    const latched = t >= tAmp;
    const isRB = t >= tRbName - 0.15;
    rbFrame.setAttribute('stroke', latched ? C.gold : C.bdr);
    for (let c = 0; c < 8; c++) {
      const isOne = bitsA[c] === 1;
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
      rbLbl.textContent = "行缓存（ROW BUFFER）· 锁存整行首字节 'A' = 0x41";
      rbLbl.style.color = C.gold;
    } else if (latched) {
      rbLbl.textContent = "感应放大器 · 已拉满还原出 'A' = 01000001";
      rbLbl.style.color = C.silk;
    } else {
      rbLbl.textContent = '底部感应放大器（待命 · 等待行电荷流入）';
      rbLbl.style.color = C.muted;
    }
    const wbVis = t >= tRestore ? clamp((t - tRestore) / 0.35, 0, 1) : 0;
    wbArrows.forEach((wg) => wg.setAttribute('opacity', wbVis.toFixed(2)));

    // 6. 右侧 1T1C 破坏性读取与标尺放大器实时动画
    let lvl = 1.0, col = C.gold, txtCol = C.gold, st = '读前满电 = 1';
    if (t >= tDrop && t < tRestore) {
      const k = clamp((t - tDrop) / Math.max(0.4, tAmp - tDrop), 0, 1);
      lvl = 1.0 - k * 0.84;
      col = C.warn;
      txtCol = C.silk;
      st = '耗损原电荷';
    } else if (t >= tRestore) {
      const k = clamp((t - tRestore) / 0.85, 0, 1);
      lvl = 0.16 + k * 0.84;
      col = k > 0.65 ? C.gold : C.warn;
      txtCol = C.gold;
      st = '回写满电 = 1';
    }
    const hNow = 124 * clamp(lvl, 0, 1);
    monCapFill.setAttribute('y', (226 - hNow).toFixed(1));
    monCapFill.setAttribute('height', hNow.toFixed(1));
    monCapFill.setAttribute('fill', col);
    monState.textContent = st;
    monState.style.color = txtCol;

    // 标尺示波器波形：r3 弱毫伏抬升（176→160）→ r4 右区拉满至参考线 y=132（与顶部文字隔开 18px）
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

    // r6 右侧相邻字节依次点亮并送往 CPU
    const r6dt = Math.max(0, t - tR6);
    byteBoxes.forEach((b, idx) => {
      if (idx === 0) return;
      const lit = r6dt >= 0.4 + idx * 0.18;
      b.rect.setAttribute('fill', lit ? C.row : C.board);
      b.rect.setAttribute('stroke', lit ? C.gold : C.bdr);
    });
  });
});
