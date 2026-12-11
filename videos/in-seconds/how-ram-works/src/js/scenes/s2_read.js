// 第 03 场（44.00–76.25 s）：怎么读 —— 行列直达（随机存取）→ 开整行 → 破坏性读取放大回写 → 行缓存 → 挑出 A 及相邻字节送 CPU
scene('read', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 34;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const D = window.LAB_DATA;
  const bitsA = [0, 1, 0, 0, 0, 0, 0, 1];
  const tR1 = T('r1'), tR2 = T('r2'), tR3 = T('r3'), tR4 = T('r4'), tR5 = T('r5'), tR6 = T('r6');

  const head = txt(world, 't-3 silk', '读出字母 <span class="mono gold">A</span>：行列直达、放大回写、锁进行缓存', 68, 106);
  wipe(head, s.start + 0.12, { dir: 'l', d: 0.4 });
  svg('line', { x1: 68, y1: 174, x2: 1852, y2: 174, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 左侧常驻主角（与 s1_store 同位置的 8×8 矩阵 + 底部行缓存）
  // ════════════════════════════════════════════════════════════════
  svg('rect', { x: 68, y: 198, width: 144, height: 432, fill: C.deep, stroke: C.line, 'stroke-width': 2 }, ov);
  svg('rect', { x: 240, y: 198, width: 722, height: 432, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, ov);

  const rowRects = [], rowLabels = [], wlLines = [];
  for (let r = 0; r < 8; r++) {
    const y = 208 + r * 53;
    rowRects.push(svg('rect', { x: 78, y, width: 124, height: 43, fill: C.board }, ov));
    wlLines.push(svg('line', { x1: 212, y1: y + 21.5, x2: 962, y2: y + 21.5, stroke: C.line, 'stroke-width': 1.5 }, ov));
    const rl = txt(world, 'mono muted', `ROW 0${r}`, 78, y + 7);
    rl.style.cssText += ';width:124px;text-align:center;font-size:25px;font-weight:700;';
    rowLabels.push(rl);
  }

  const blLines = [];
  for (let c = 0; c < 8; c++) {
    const cx = 292 + c * 88;
    blLines.push(svg('line', { x1: cx, y1: 198, x2: cx, y2: 734, stroke: C.line, 'stroke-width': 1.8 }, ov));
  }

  const gridRects = [];
  const row4Texts = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cx = 292 + c * 88;
      const cy = 229.5 + r * 53;
      const rect = svg('rect', {
        x: cx - 26, y: cy - 17, width: 52, height: 34,
        fill: C.board, stroke: C.bdr, 'stroke-width': 1.2,
      }, ov);
      gridRects.push({ el: rect, r, c });
      if (r === 4) {
        const bt = txt(world, 'mono silk', String(bitsA[c]), cx - 26, cy - 14);
        bt.style.cssText += ';width:52px;text-align:center;font-size:26px;font-weight:900;';
        row4Texts.push(bt);
      }
    }
  }

  // r1：顺序逐格扫描试探框（在讲「不从头挨个翻」时立即画叉取消）
  const scanCursor = svg('rect', { x: 266, y: 212, width: 52, height: 34, fill: 'none', stroke: C.warn, 'stroke-width': 3.5 }, ov);
  const noScanTag = txt(world, 'sans warn', '× 不从头逐格翻找', 660, 210);
  noScanTag.style.cssText += ';font-size:26px;font-weight:800;background:#091B13;padding:4px 12px;border:2px solid #D95B38;';
  show(noScanTag, T('r1', '不'), { d: 0.25 });
  hide(noScanTag, tR2 - 0.1, { d: 0.2 });

  // 动画下落的电荷粒子（r3 从 ROW 04 经位线流向底部放大器）
  const chargeDrops = bitsA.map((b, c) => {
    const cx = 292 + c * 88;
    return svg('circle', { cx, cy: 442, r: b ? 10 : 6, fill: b ? C.gold : C.muted, opacity: 0 }, ov);
  });

  // 底部：感应放大器 / 行缓存（y=734..904）
  const rbFrame = svg('rect', { x: 240, y: 734, width: 722, height: 170, fill: C.deep, stroke: C.bdr, 'stroke-width': 3 }, ov);
  const rbCells = [];
  const rbTexts = [];
  const wbArrows = [];
  for (let c = 0; c < 8; c++) {
    const cx = 292 + c * 88;
    const isOne = bitsA[c] === 1;
    rbCells.push(svg('rect', { x: cx - 28, y: 760, width: 56, height: 68, fill: C.board, stroke: C.bdr, 'stroke-width': 2 }, ov));
    const bt = txt(world, 'mono silk', String(bitsA[c]), cx - 28, 774);
    bt.style.cssText += ';width:56px;text-align:center;font-size:36px;font-weight:900;';
    rbTexts.push(bt);
    if (isOne) {
      const wg = svg('g', { opacity: 0 }, ov);
      svg('line', { x1: cx + 18, y1: 730, x2: cx + 18, y2: 654, stroke: C.silk, 'stroke-width': 3, 'stroke-dasharray': '6 4' }, wg);
      svg('polygon', { points: `${cx + 18},642 ${cx + 11},658 ${cx + 25},658`, fill: C.silk }, wg);
      wbArrows.push(wg);
    }
  }
  const rbLbl = txt(world, 'mono gold', "行缓存（ROW BUFFER） · 放大锁存 'A' = 0x41", 268, 850);
  rbLbl.style.cssText += ';font-size:26px;font-weight:700;';
  const wbLbl = txt(world, 'sans silk wrap', '读完立刻<br><span class="gold">回写补电</span>', 68, 756);
  wbLbl.style.cssText += ';width:156px;font-size:26px;font-weight:800;line-height:1.4;';
  show(wbLbl, T('r5', '写'), { d: 0.3 });

  // ════════════════════════════════════════════════════════════════
  // 右上：阶段动态演示面板（r2 地址拆行列 → r3-r5 1T1C 破坏性读取与回写 → r6 送往 CPU）
  // ════════════════════════════════════════════════════════════════
  // A. 地址拆解条（r2 常驻顶部 y=198..296）
  const addrBox = blk(world, 'box-bdr', 1054, 198, 798, 96);
  const addrTitle = txt(world, 'mono muted', '目标坐标', 1082, 228); addrTitle.style.fontSize = '26px';
  const rowBadge = blk(world, 'bg-gold', 1220, 214, 240, 62);
  const rowBadgeTxt = txt(world, 'mono deep', '行号 ROW 04', 1220, 228);
  rowBadgeTxt.style.cssText += ';width:240px;text-align:center;font-size:28px;font-weight:900;';
  const colBadge = blk(world, 'bg-row', 1484, 214, 340, 62);
  const colBadgeTxt = txt(world, 'mono silk', '列号 COL 00..07', 1484, 228);
  colBadgeTxt.style.cssText += ';width:340px;text-align:center;font-size:28px;font-weight:800;';

  show([addrBox, addrTitle], tR2 - 0.1, { d: 0.3 });
  slam([rowBadge, rowBadgeTxt], T('r2', '航'), { from: 1.12, d: 0.32 }); sfx('blip', T('r2', '航'), { g: 0.6, p: 0.25 });
  slam([colBadge, colBadgeTxt], T('r2', '列'), { from: 1.12, d: 0.32 }); sfx('blip', T('r2', '列'), { g: 0.6, p: 0.35 });
  sfx('chime', T('r2', '随'), { g: 0.55, p: 0 });

  // B. 中右：1T1C 电荷破坏与回写实时监看盒（r3 – r5，y=318..618）
  const monWrap = h('div', 'abs', world); px(monWrap, 1054, 318, 798, 302);
  const mSvg = svg('svg', { width: 798, height: 302, viewBox: '0 0 798 302' }, monWrap);
  svg('rect', { x: 0, y: 0, width: 798, height: 302, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, mSvg);
  // 电容实时液位槽
  svg('rect', { x: 40, y: 92, width: 130, height: 150, fill: C.board, stroke: C.gold, 'stroke-width': 3 }, mSvg);
  const monCapFill = svg('rect', { x: 52, y: 112, width: 106, height: 118, fill: C.gold }, mSvg);
  // 感应放大器波形窗
  svg('rect', { x: 244, y: 92, width: 514, height: 150, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, mSvg);
  svg('line', { x1: 260, y1: 168, x2: 742, y2: 168, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '5 5' }, mSvg);
  // 信号线（弱毫伏 → 拉满成清晰 1 / 0）
  const ampLine = svg('polyline', { points: '260,168 410,168 440,152 540,152 570,114 742,114', fill: 'none', stroke: C.gold, 'stroke-width': 4.5 }, mSvg);

  const monTitle = txt(monWrap, 'mono gold', '单单元电荷变化 · 破坏性读取与自动回写', 36, 22);
  monTitle.style.cssText += ';font-size:26px;font-weight:800;';
  const monState = txt(monWrap, 'sans gold', '满电 = 1', 36, 254); monState.style.cssText += ';font-size:26px;font-weight:800;';
  const ampLbl = txt(monWrap, 'mono silk', '极弱毫伏差 → 放大器拉满成 0 / 1', 248, 254); ampLbl.style.fontSize = '25px';

  show(monWrap, tR3 - 0.1, { d: 0.35, y: 12 });
  sfx('tick', T('r3', '通'), { g: 0.65, p: -0.25 });
  sfx('pop', T('r3', '放'), { g: 0.6, p: 0 });
  sfx('error', T('r4', '耗'), { g: 0.55, p: 0.25 });
  sfx('thud', T('r4', '拉'), { g: 0.72, p: 0.3 });
  sfx('pop', T('r5', '写'), { g: 0.68, p: -0.2 });

  // C. 右下：F31 行缓存定义注解（r5 入场常驻到本场结束）
  const glossRB = makeGloss(
    world, 1054, 650, 798, '行缓存',
    '行缓存（Row Buffer）',
    '位于芯片底部的感应放大器暂存区。一次开行把整行（每颗粒 1–2 KB）锁存在这里，相邻字节可直接连读，不必重新开行。'
  );
  show(glossRB, T('r5', '暂') - 0.1, { d: 0.38, y: 12 });
  sfx('chime', T('r5', '航'), { g: 0.55, p: 0.3 });

  // D. r6：收起 monWrap，原位切换为「按列挑出 A + 相邻字节送往 CPU」真实数据流（来自 LAB_DATA）
  hide(monWrap, tR6 - 0.18, { d: 0.24, y: -10 });
  const cpuWrap = h('div', 'abs', world); px(cpuWrap, 1054, 318, 798, 302);
  const cSvg = svg('svg', { width: 798, height: 302, viewBox: '0 0 798 302' }, cpuWrap);
  svg('rect', { x: 0, y: 0, width: 798, height: 302, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, cSvg);
  txt(cpuWrap, 'mono gold', "按列选出 'A' 与相邻字节 → 并行送往 CPU", 30, 22).style.cssText += ';font-size:26px;font-weight:800;';

  const byteBoxes = [];
  D.layout.bytes.forEach((it, idx) => {
    const bx = 26 + idx * 94;
    const isA = idx === 0;
    const rect = svg('rect', {
      x: bx, y: 84, width: 82, height: 124,
      fill: isA ? C.gold : C.board, stroke: isA ? C.silk : C.bdr, 'stroke-width': 2,
    }, cSvg);
    const ch = txt(cpuWrap, 'mono', it.char, bx, 96);
    ch.style.cssText += `;width:82px;text-align:center;font-size:42px;font-weight:900;color:${isA ? C.deep : C.silk};`;
    const hx = txt(cpuWrap, 'mono', it.hex, bx, 158);
    hx.style.cssText += `;width:82px;text-align:center;font-size:24px;font-weight:700;color:${isA ? C.deep : C.gold};`;
    byteBoxes.push({ rect, ch, hx, bx });
  });
  txt(cpuWrap, 'mono muted', '64-bit 字: ' + D.layout.word64_hex + '  （8 字节紧邻于同一行缓存）', 26, 240).style.fontSize = '25px';

  show(cpuWrap, tR6 + 0.05, { d: 0.35, x: -24 });
  sfx('blip', T('r6', '挑'), { g: 0.62, p: 0.2 });
  sfx('chime', T('r6', 'C'), { g: 0.65, p: 0.35 });

  // ── 连续纯函数驱动：扫格失败 → 直达坐标 → 电荷下落 → 破坏性放空 → 放大拉满并回写 ──
  const tAct = T('r3', '通');
  const tDrop = T('r3', '放');
  const tDeplete = T('r4', '耗');
  const tAmp = T('r4', '拉');
  const tRestore = T('r5', '写');

  F((t) => {
    // 1. r1 顺序试探框
    if (t >= tR1 + 0.15 && t < tR2) {
      const step = Math.min(7, Math.floor((t - tR1 - 0.15) / 0.38));
      scanCursor.style.display = '';
      scanCursor.setAttribute('x', (266 + step * 88).toFixed(1));
      scanCursor.setAttribute('y', '212');
    } else {
      scanCursor.style.display = 'none';
    }

    // 2. ROW 04 与位线通电状态
    const rowLit = t >= T('r2', '航');
    const colLit = t >= T('r2', '列');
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

    // 3. ROW 04 电容格颜色（读后短暂耗空变暗红，回写后重新满金！）
    const drained = t >= tDeplete && t < tRestore + 0.6;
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
      bt.style.color = (rowLit && isOne && !drained) ? C.deep : C.silk;
    });

    // 4. 电荷粒子沿位线由 ROW 04 (y=442) 流向行缓存 (y=760)
    const dp = clamp((t - tDrop) / 1.15, 0, 1);
    chargeDrops.forEach((dot) => {
      if (t >= tDrop && t < tAmp + 0.25) {
        dot.setAttribute('opacity', '1');
        dot.setAttribute('cy', (442 + dp * 318).toFixed(1));
      } else {
        dot.setAttribute('opacity', '0');
      }
    });

    // 5. 底部行缓存锁存 + 回写箭头
    const latched = t >= tAmp;
    rbFrame.setAttribute('stroke', latched ? C.gold : C.bdr);
    for (let c = 0; c < 8; c++) {
      const isOne = bitsA[c] === 1;
      rbCells[c].setAttribute('fill', latched && isOne ? C.gold : (latched ? C.row : C.board));
      rbCells[c].setAttribute('stroke', latched && isOne ? C.silk : C.bdr);
      rbTexts[c].style.opacity = latched ? '1' : '0.25';
      rbTexts[c].style.color = latched && isOne ? C.deep : C.silk;
    }
    const wbVis = t >= tRestore ? clamp((t - tRestore) / 0.35, 0, 1) : 0;
    wbArrows.forEach((wg) => wg.setAttribute('opacity', wbVis.toFixed(2)));

    // 6. 右侧 1T1C 破坏性读取与回写液位监看
    let lvl = 1.0, col = C.gold, st = '读前：电容满电 = 1';
    if (t >= tDrop && t < tAmp) {
      const k = clamp((t - tDrop) / Math.max(0.4, tAmp - tDrop), 0, 1);
      lvl = 1.0 - k * 0.82;
      col = C.warn;
      st = '破坏性读取：电荷耗损';
    } else if (t >= tAmp && t < tRestore) {
      lvl = 0.18;
      col = C.warn;
      st = '电容仅余微弱电荷';
    } else if (t >= tRestore) {
      const k = clamp((t - tRestore) / 0.85, 0, 1);
      lvl = 0.18 + k * 0.82;
      col = k > 0.65 ? C.gold : C.warn;
      st = k > 0.85 ? '回写完成：重新满电 = 1' : '放大器正在回充...';
    }
    const hNow = 118 * clamp(lvl, 0, 1);
    monCapFill.setAttribute('y', (230 - hNow).toFixed(1));
    monCapFill.setAttribute('height', hNow.toFixed(1));
    monCapFill.setAttribute('fill', col);
    monState.textContent = st;
    monState.style.color = col;

    // 放大器波形线逐步拉满
    const ak = clamp((t - tAmp) / 0.55, 0, 1);
    const highY = 152 - ak * 44; // 从微弱 152px 猛拉至满高 108px
    ampLine.setAttribute('points', `260,168 410,168 438,152 536,152 568,${highY.toFixed(1)} 742,${highY.toFixed(1)}`);
  });
});
