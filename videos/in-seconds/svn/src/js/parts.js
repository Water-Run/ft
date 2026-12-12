// 本片参数化复用部件库（方向 A · 档案文件柜、工作副本电脑、折角代码纸页、定义注解卡、实时数据轨道）
// 所有部件严格采用方向 A 8 色调色板与平涂几何；状态与动画全部由时间 t 决定。

// ── 通用辅助：无尾随空格类名、容器内定位文字/色块 ──
const CL = (...xs) => xs.filter(Boolean).join(' ');
const blk = (p, cls, x, y, w, hh) => px(h('div', CL('blk', cls), p), x, y, w, hh);
const txt = (p, cls, html, x, y, w) => px(h('div', CL('abs', cls), p, html), x, y, w);

// 在区间 [tIn, tOut] 内以平滑淡入淡出显示的确定性帧函数（避免多段补间冲突与闪回）
function fadeWindow(el, tIn, tOut = Infinity, dIn = 0.28, dOut = 0.28) {
  let lastOp = -1, lastVis = null;
  F((t) => {
    let a = 0;
    if (t >= tIn && t < tOut) {
      const aIn = dIn > 0 ? ease.out3(clamp((t - tIn) / dIn)) : 1;
      const aOut = tOut < Infinity && dOut > 0 ? ease.out3(clamp((tOut - t) / dOut)) : 1;
      a = Math.min(aIn, aOut);
    }
    const vis = a > 0.002 ? 'visible' : 'hidden';
    const op = +a.toFixed(3);
    if (vis !== lastVis) { el.style.visibility = vis; lastVis = vis; }
    if (op !== lastOp) { el.style.opacity = op; lastOp = op; }
  });
  return el;
}

// ── 工程底板层：极淡的档案蓝图网格刻度（F37 四层结构第 1 层） ──
function makeBlueprintGrid(world, opts = {}) {
  const w = opts.width || 1920, hh = opts.height || VH;
  const gSvg = svg('svg', {
    width: w, height: hh, viewBox: `0 0 ${w} ${hh}`,
    style: 'position:absolute;left:0;top:0;pointer-events:none;opacity:0.42;',
  }, world);
  const step = opts.step || 120;
  for (let x = 120; x < w; x += step) {
    svg('line', { x1: x, y1: 108, x2: x, y2: hh - 28, stroke: C.tint, 'stroke-width': 1.5 }, gSvg);
  }
  for (let y = 140; y < hh - 20; y += step) {
    svg('line', { x1: 64, y1: y, x2: w - 64, y2: y, stroke: C.tint, 'stroke-width': 1.5 }, gSvg);
  }
  // 四角定位十字准星
  const crosses = [[72, 118], [w - 72, 118], [72, hh - 36], [w - 72, hh - 36]];
  for (const [cx, cy] of crosses) {
    svg('path', { d: `M${cx - 10} ${cy} H${cx + 10} M${cx} ${cy - 10} V${cy + 10}`, stroke: C.mid, 'stroke-width': 2.5, fill: 'none' }, gSvg);
  }
  return gSvg;
}

// ── 1. 核心主角：剖开式中心仓库文件柜（完全延续方向 A 形态，纸页支持实时代换与升降） ──
// 返回 { root, svgEl, setSheet(label, revTag, mode), setDrop(dy), setTabX(dx), setWall(on) }
// 坐标盒子固定为 width=720*scale, height=790*scale，直接定位在 world 中。
function makeArchive(parent, x, y, opts = {}) {
  const scale = opts.scale || 0.72;
  const W = Math.round(720 * scale), H = Math.round(790 * scale);
  const root = h('div', 'abs', parent);
  root.dataset.name = opts.name || '中心仓库文件柜';
  px(root, x, y, W, H);
  css(root, { fontSize: Math.round(32 / Math.min(1, scale)) + 'px' });

  const s = svg('svg', { width: W, height: H, viewBox: '-10 -20 730 810' }, root);
  const skew = svg('g', { transform: 'matrix(1 0.112 0 1 6 10)' }, s);

  const p = (d, fill, stroke = C.ink, sw = 6, par = skew) =>
    svg('path', { d, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, par);
  const ln = (d, stroke = C.ink, sw = 4, par = skew) =>
    svg('path', { d, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }, par);
  const rc = (rx, ry, rw, rh, fill, par = skew) =>
    svg('rect', { x: rx, y: ry, width: rw, height: rh, fill }, par);

  // 柜体背板与顶口
  p('M0 340 L156 202 H700 V565 L544 703 H0Z', C.bright);
  p('M0 340 L156 202 H700 L544 340Z', C.tint);
  p('M24 340 L167 221 H655 L512 340Z', C.ink);

  // 抽屉里的多层档案纸（可独立升降，演活 r0 → r1 → r2 → r3）
  const backSheet2 = svg('g', { transform: 'translate(130 3)' }, skew);
  p('M0 0 H175 L202 26 H443 V354 H0Z', C.tint, C.ink, 6, backSheet2);
  ln('M38 89 H388 M38 134 H288 M38 179 H357', C.mid, 7, backSheet2);

  const backSheet1 = svg('g', { transform: 'translate(96 51)' }, skew);
  p('M0 0 H175 L202 26 H443 V354 H0Z', C.paper, C.ink, 6, backSheet1);
  ln('M38 89 H388 M38 134 H288 M38 179 H357', C.mid, 7, backSheet1);

  // 朱红索引耳标（可横向移位，随版本递增推进）
  const indexTab = rc(38, 67, 163, 88, C.mark);

  // 主前页（承载当前版本按钮文字或 </> 图标）
  const frontSheet = svg('g', { transform: 'translate(36 110)' }, skew);
  p('M0 0 H395 L470 75 V382 H0Z', C.white, C.ink, 6, frontSheet);
  p('M395 0 V75 H470Z', C.tint, C.ink, 5, frontSheet);

  // </> 代码符号（空库 / 片名态）
  const codeIcon = svg('path', {
    d: 'M169 82 L104 135 L169 188 M301 82 L366 135 L301 188 M257 55 L211 215',
    fill: 'none', stroke: C.bright, 'stroke-width': 25, 'stroke-linecap': 'square', 'stroke-linejoin': 'miter',
  }, frontSheet);

  // 按钮文字组（有版本态；严格位于抽屉前板上沿 y=340 之上，避免被柜檐遮挡）
  const labelGroup = svg('g', {}, frontSheet);
  const labelText = svg('text', {
    x: 235, y: 126, 'font-size': 74, fill: C.ink, 'font-weight': 900,
    'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle',
  }, labelGroup);
  const labelRule = svg('path', { d: 'M60 154 H410', fill: 'none', stroke: C.mark, 'stroke-width': 9 }, labelGroup);
  const revSub = svg('text', {
    x: 235, y: 200, 'font-size': 38, fill: C.mid, 'font-weight': 800,
    'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle',
  }, labelGroup);

  ln('M61 258 H405 M61 294 H325', C.mid, 7, frontSheet);

  // 抽屉前板、侧面散热格栅、铭牌与拉手
  p('M0 340 H544 V703 H0Z', C.bright);
  p('M0 340 H544 V369 H0Z', C.tint);
  p('M544 340 L700 202 V565 L544 703Z', C.mid);
  ln('M562 352 L682 247 V553 L562 659Z', C.ink, 5);
  for (let i = 0; i < 15; i++) {
    ln(`M582 ${409 + i * 13} l81 -72`, C.ink, 4);
  }
  // 铭牌槽（固定显示 index.html）
  p('M78 418 H466 V565 H78Z', C.ink);
  rc(94, 434, 356, 114, C.paper);
  const plate = svg('text', {
    x: 272, y: 508, 'font-size': 48, fill: C.ink, 'font-weight': 800,
    'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle',
  }, skew);
  plate.textContent = opts.plate || SVN.file;

  // 拉手与四颗铆钉
  p('M141 611 H403 L378 657 H166Z', C.ink);
  rc(162, 611, 220, 10, C.tint);
  for (const rx of [35, 509]) {
    for (const ry of [405, 665]) {
      svg('circle', { cx: rx, cy: ry, r: 8, fill: C.paper }, skew);
    }
  }

  function setState(label, revLabel, sheetsVisible = 3) {
    const isCode = !label;
    codeIcon.style.display = isCode ? '' : 'none';
    labelGroup.style.display = isCode ? 'none' : '';
    if (isCode) {
      labelText.textContent = '';
      revSub.textContent = '';
    } else {
      labelText.textContent = label;
      labelText.setAttribute('font-size', label.length >= 6 ? 58 : label.length >= 4 ? 72 : 82);
      revSub.textContent = revLabel || '';
    }
    backSheet1.style.display = sheetsVisible >= 2 ? '' : 'none';
    backSheet2.style.display = sheetsVisible >= 3 ? '' : 'none';
  }

  function setSheetOffset(dy) {
    frontSheet.setAttribute('transform', `translate(36 ${(110 + dy).toFixed(1)})`);
  }

  function setTabPos(idx) {
    const xs = [38, 130, 224];
    indexTab.setAttribute('x', xs[clamp(idx, 0, 2)]);
  }

  setState(opts.label || null, opts.revLabel || '', opts.sheets != null ? opts.sheets : 3);
  return { root, svgEl: s, frontSheet, backSheet1, backSheet2, indexTab, labelText, labelRule, setState, setSheetOffset, setTabPos };
}

// ── 2. 工作副本电脑（小张 / 小林的本机屏幕，实时渲染网页按钮 + HTML 行 + 本机保存灯） ──
// 坐标盒子固定为 width=Math.round(630*scale), height=Math.round(450*scale)。
function makeLaptop(parent, x, y, opts = {}) {
  const scale = opts.scale || 0.78;
  const W = Math.round(630 * scale), H = Math.round(450 * scale);
  const root = h('div', 'abs', parent);
  root.dataset.name = opts.name || '工作副本电脑';
  px(root, x, y, W, H);
  css(root, { fontSize: Math.round(32 / Math.min(1, scale)) + 'px' });

  const s = svg('svg', { width: W, height: H, viewBox: '-6 -6 642 456' }, root);
  const p = (d, fill, stroke = C.ink, sw = 5) =>
    svg('path', { d, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, s);
  const ln = (d, stroke = C.ink, sw = 4) =>
    svg('path', { d, fill: 'none', stroke, 'stroke-width': sw }, s);

  // 屏幕外壳与白底网页视口
  p('M50 0 H580 V372 H50Z', C.mid, C.ink, 6);
  p('M72 24 H558 V348 H72Z', C.white, C.ink, 4);
  ln('M72 96 H558', C.ink, 4);

  // 地址栏文件名与基准版本小标
  const fileTxt = svg('text', {
    x: 96, y: 74, 'font-size': 38, fill: C.ink, 'font-weight': 700,
    'font-family': '"Mono", "Sans SC"',
  }, s);
  fileTxt.textContent = SVN.file;

  const baseBadge = svg('rect', { x: 382, y: 36, width: 158, height: 46, fill: C.tint }, s);
  const baseTxt = svg('text', {
    x: 461, y: 70, 'font-size': 32, fill: C.ink, 'font-weight': 800,
    'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle',
  }, s);
  baseTxt.textContent = opts.base || 'r1';

  // 屏幕中央网页按钮
  const btnRect = svg('rect', { x: 112, y: 124, width: 406, height: 124, fill: C.bright }, s);
  const btnText = svg('text', {
    x: 315, y: 207, 'font-size': 62, fill: C.white, 'font-weight': 800,
    'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle',
  }, s);

  // 按钮下方对应 HTML 代码行
  const codeStrip = svg('rect', { x: 84, y: 270, width: 462, height: 58, fill: C.paper }, s);
  const codeText = svg('text', {
    x: 315, y: 310, 'font-size': 33, fill: C.mid, 'font-weight': 700,
    'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle',
  }, s);

  // 键盘底座、触控槽与散热孔
  p('M50 371 H580 L630 411 V440 H0 V411Z', C.tint, C.ink, 6);
  ln('M0 411 H630 M150 395 H480', C.ink, 5);
  p('M244 411 H386 L369 429 H261Z', C.ink, C.ink, 3);
  for (let i = 0; i < 5; i++) {
    ln(`M${412 + 25 * i} 419 h14`, C.ink, 6);
  }

  function setContent(label, { base = null, highlight = null, btnFill = C.bright, badgeFill = C.tint, badgeColor = C.ink } = {}) {
    btnRect.setAttribute('fill', btnFill);
    btnText.innerHTML = '';
    const fs = label.length >= 6 ? 54 : 62;
    btnText.setAttribute('font-size', fs);
    if (highlight && label.includes(highlight)) {
      const idx = label.indexOf(highlight);
      const a = label.slice(0, idx), b = highlight, c = label.slice(idx + highlight.length);
      if (a) { const sp = svg('tspan', { fill: C.white }, btnText); sp.textContent = a; }
      const spH = svg('tspan', { fill: C.pale }, btnText); spH.textContent = b;
      if (c) { const sp = svg('tspan', { fill: C.white }, btnText); sp.textContent = c; }
    } else {
      btnText.textContent = label;
    }
    codeText.setAttribute('font-size', label.length >= 6 ? 27 : 32);
    codeText.textContent = `<button>${label}</button>`;
    if (base != null) {
      baseTxt.textContent = base;
      baseBadge.setAttribute('fill', badgeFill);
      baseTxt.setAttribute('fill', badgeColor);
    }
  }

  setContent(opts.label || SVN.revs[0].label, { base: opts.base || '第 1 版' });
  return { root, svgEl: s, btnRect, btnText, codeText, baseBadge, baseTxt, setContent };
}

// ── 3. 可飞行的折角代码纸页（checkout / commit / update 传输包） ──
function makeFlyingSheet(parent, x, y, opts = {}) {
  const w = opts.w || 220, hh = opts.h || 110;
  const root = h('div', 'abs', parent);
  root.dataset.name = opts.name || '文件副本';
  px(root, x, y, w, hh);
  css(root, { fontSize: '30px' });
  const s = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}` }, root);
  const fold = 26;
  svg('path', {
    d: `M2 2 H${w - fold} L${w - 2} ${fold} V${hh - 2} H2Z`,
    fill: opts.fill || C.white, stroke: opts.stroke || C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, s);
  svg('path', {
    d: `M${w - fold} 2 V${fold} H${w - 2}Z`,
    fill: opts.foldFill || C.tint, stroke: opts.stroke || C.ink, 'stroke-width': 3, 'stroke-linejoin': 'round',
  }, s);
  const sub = svg('text', {
    x: 18, y: 36, 'font-size': 26, fill: opts.subColor || C.mid, 'font-weight': 700,
    'font-family': '"Mono", "Sans SC"',
  }, s);
  sub.textContent = opts.sub || SVN.file;
  const main = svg('text', {
    x: 18, y: hh - 24, 'font-size': opts.fontSize || 34, fill: opts.color || C.ink, 'font-weight': 900,
    'font-family': '"Sans SC", "Inter"',
  }, s);
  main.textContent = opts.label || '';
  return { root, main, sub };
}

// ── 4. 术语定义注解卡（F22 / F31 / F34：确保 data-gloss 准确、首句即定义、留白对称） ──
function makeGloss(parent, { term, heading, body, x, y, w, blue = false }) {
  const el = h('div', CL('gloss-card', blue ? 'gloss-blue' : ''), parent);
  el.dataset.gloss = term;
  px(el, x, y, w);
  h('div', 'gloss-term', el, heading || term);
  h('div', 'gloss-body', el, body);
  return el;
}

// ── 5. 带平滑正弦淡入淡出包络的循环数据脉冲点（F23 & F30 无频闪） ──
function makeFlowDots(svgEl, pathEl, tStart, tEnd, { count = 3, speed = 0.65, color = C.bright, r = 7 } = {}) {
  const len = pathEl.getTotalLength();
  const dots = [];
  for (let i = 0; i < count; i++) {
    dots.push(svg('circle', { cx: 0, cy: 0, r, fill: color, opacity: 0 }, svgEl));
  }
  F((t) => {
    const active = t >= tStart && t <= tEnd;
    const envWin = active ? Math.min(clamp((t - tStart) / 0.25), clamp((tEnd - t) / 0.25)) : 0;
    dots.forEach((dot, i) => {
      if (envWin <= 0.002) {
        dot.setAttribute('opacity', '0');
        return;
      }
      const u = (((t - tStart) * speed + i / count) % 1 + 1) % 1;
      const pt = pathEl.getPointAtLength(u * len);
      // 正弦包络：起止两端柔和归零，彻底杜绝跳变闪烁（F30）
      const op = envWin * Math.sin(u * Math.PI);
      dot.setAttribute('cx', pt.x.toFixed(1));
      dot.setAttribute('cy', pt.y.toFixed(1));
      dot.setAttribute('opacity', op.toFixed(3));
    });
  });
  return dots;
}

// ── 6. A3 风格的折角对比大纸页（用于合并与历史回顾） ──
function makePageCard(parent, x, y, w, hh, { who, meta, leftTxt, rightTxt, leftHot = false, rightHot = false, border = C.ink } = {}) {
  const root = h('div', 'abs', parent);
  px(root, x, y, w, hh);
  const fold = 62;
  const s = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}` }, root);
  svg('path', {
    d: `M3 3 H${w - fold} L${w - 3} ${fold} V${hh - 3} H3Z`,
    fill: C.white, stroke: border, 'stroke-width': 5, 'stroke-linejoin': 'round',
  }, s);
  svg('path', {
    d: `M${w - fold} 3 V${fold} H${w - 3}Z`,
    fill: C.tint, stroke: border, 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, s);
  svg('line', { x1: 34, y1: 78, x2: w - fold - 18, y2: 78, stroke: C.tint, 'stroke-width': 4 }, s);

  const head = txt(root, 't-4 c-mid', who, 34, 22);
  if (meta) {
    const mEl = txt(root, 'mono t-n c-mid', meta, 34, 28, w - fold - 54);
    mEl.style.textAlign = 'right';
  }

  const wordRow = h('div', 'abs', root);
  px(wordRow, 34, 96, w - 68, hh - 114);
  css(wordRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '84px', fontWeight: '900', letterSpacing: '0.02em' });
  const spL = h('span', leftHot ? 'c-mark' : 'c-ink', wordRow, leftTxt || '');
  const spR = h('span', rightHot ? 'c-mark' : 'c-ink', wordRow, rightTxt || '');
  return { root, head, spL, spR };
}
