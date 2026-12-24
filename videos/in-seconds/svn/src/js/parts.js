// 本片参数化复用部件库（方向 A · 档案文件柜、工作副本电脑、折角代码纸页、定义注解卡、终端条、流动点）
// 所有部件严格采用方向 A 8 色调色板与平涂几何；状态与动画全部由时间 t 决定：
// 只用 F() 帧函数与「单段 fromTo」，不用起点依赖播放历史的 to 补间，任意 seek 结果一致。

// ── 通用辅助：无尾随空格类名、容器内定位文字/色块 ──
const CL = (...xs) => xs.filter(Boolean).join(' ');
const blk = (p, cls, x, y, w, hh) => px(h('div', CL('blk', cls), p), x, y, w, hh);
const txt = (p, cls, html, x, y, w) => px(h('div', CL('abs', cls), p, html), x, y, w);

// ── 颜色过渡：steps = [[时刻, 颜色], …]，每个时刻起 d 秒内过渡到新颜色。纯函数。 ──
function mixHex(a, b, k) {
  const ch = (s, i) => parseInt(s.slice(i, i + 2), 16);
  let out = '#';
  for (const i of [1, 3, 5]) out += Math.round(lerp(ch(a, i), ch(b, i), k)).toString(16).padStart(2, '0');
  return out.toUpperCase();
}
function tints(el, prop, steps, d = 0.25) {
  const isSvg = typeof SVGElement !== 'undefined' && el instanceof SVGElement;
  let last = null;
  F((t) => {
    let col = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) col = mixHex(steps[i - 1][1], steps[i][1], ease.io3(clamp((t - steps[i][0]) / d)));
    if (col === last) return;
    last = col;
    if (isSvg) el.setAttribute(prop, col); else el.style[prop] = col;
  });
  return el;
}

// ── 缩放脉冲：times 里的每个时刻起，d 秒内放大到 s 倍再回落。纯函数；只用在没有其他变换的元素上。 ──
function pulse(el, times, { d = 0.42, s = 1.14 } = {}) {
  let last = '';
  F((t) => {
    let m = 0;
    for (const t0 of times) if (t >= t0 && t <= t0 + d) m = Math.max(m, Math.sin(((t - t0) / d) * Math.PI));
    const v = (1 + (s - 1) * m).toFixed(3);
    if (v === last) return;
    last = v;
    el.style.transform = `scale(${v})`;
  });
  return el;
}

// ── 入场 / 退场位移：t0 起 d 秒内从 (x, y, s) 到位；给了 t1，则 t1 起 dOut 秒内退到 (outX, outY)。纯函数，只管 transform 与可见性。 ──
function io(el, { t0, d = 0.36, x = 0, y = 0, s = 1, t1 = Infinity, dOut = 0.26, outX = 0, outY = 0, fadeIn = 0, fadeOut = 0, easeIn = ease.out3, easeOut = ease.io3 }) {
  let last = '';
  F((t) => {
    let tf = 'none', vis = 'hidden', op = 1;
    if (t >= t0 && t < t1) {
      const k = easeIn(clamp((t - t0) / d));
      tf = `translate(${(x * (1 - k)).toFixed(1)}px, ${(y * (1 - k)).toFixed(1)}px) scale(${lerp(s, 1, k).toFixed(4)})`;
      vis = 'visible';
      if (fadeIn) op = clamp((t - t0) / fadeIn);
    } else if (t >= t1) {
      const k = easeOut(clamp((t - t1) / dOut));
      tf = `translate(${(outX * k).toFixed(1)}px, ${(outY * k).toFixed(1)}px)`;
      vis = k < 1 ? 'visible' : 'hidden';
      if (fadeOut) op = 1 - clamp((t - t1) / fadeOut);
    }
    const key = tf + '|' + op.toFixed(3) + '|' + vis;
    if (key === last) return;
    last = key;
    el.style.transform = tf;
    el.style.visibility = vis;
    if (fadeIn || fadeOut) el.style.opacity = op.toFixed(3);
  });
  return el;
}

// 内容按时刻切换：states = [[时刻, html, 类名?], …]；任意 seek 都取「最近一次」的状态，只在状态变化时写 DOM。
function steps(el, states) {
  // 每个状态都把内容与类名写全（没写的字段回到注册时的原样）：只写「变化的部分」会让跳播跳过中间状态时留下上一次的值
  const base = { html: el.innerHTML, cls: el.className };
  let last = null;
  F((t) => {
    let k = -1;
    for (let i = 0; i < states.length; i++) if (t >= states[i][0]) k = i;
    if (k === last) return;
    last = k;
    const st = k < 0 ? base : states[k];
    el.innerHTML = st[1] != null ? st[1] : base.html;
    el.className = st[2] != null ? st[2] : base.cls;
  });
  return el;
}

// 某个词在句子里第 n 次出现（n 从 0 起，0 即第一次）的时刻。engine.js 的 T() 只找第一次。
function Tn(id, word, n = 1) {
  const c = L.cues[id];
  if (!c) { console.warn('no cue', id); return 0; }
  word = ttsNorm(word);
  const txt = c.tts || '';
  let idx = -1;
  for (let i = 0; i <= n; i++) {
    idx = txt.indexOf(word, idx + 1);
    if (idx < 0) { console.warn('word not in cue', id, word); return c.start; }
  }
  if (!c.words) return c.start + c.d * (idx / Math.max(1, txt.length));
  let cur = 0;
  for (const [off, dur, wt] of c.words) {
    const p = txt.indexOf(wt, cur);
    if (p < 0) continue;
    if (p + wt.length > idx) return c.start + off + (idx > p ? dur * ((idx - p) / wt.length) : 0);
    cur = p + wt.length;
  }
  return c.end;
}

// 铺满舞台的 SVG 叠加层（连线、箭头）。要画在 HTML 文字下面，就先于那些文字建。
function stageSvg(parent) {
  return svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, parent);
}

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
// 文件柜有背板、前页两个根节点：整体淡入淡出要同时作用在两者上
function fadeCab(cab, tIn, tOut = Infinity, dIn = 0.28, dOut = 0.28) {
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
    if (vis !== lastVis) { for (const r of cab.roots) r.style.visibility = vis; lastVis = vis; }
    if (op !== lastOp) { for (const r of cab.roots) r.style.opacity = op; lastOp = op; }
  });
  return cab;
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
    svg('line', { x1: x, y1: 140, x2: x, y2: hh - 28, stroke: C.tint, 'stroke-width': 1.5 }, gSvg);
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

// ── 1. 核心主角：剖开式中心仓库文件柜 ──
// 分「背板层」（柜体、顶面、开口）与「前页层」（档案纸、抽屉前板、铭牌）两个根节点：
// 飞行纸页插在两层之间，滑进柜里时会被前页挡住，像真的进了抽屉，不会压在柜面上。
// 返回 { root, back, front, roots, setState(label, revLabel, sheets), setSheetOffset(dy, which), setTabPos(i),
//        setHistory(k), setFolders(list), setPlate(text), setLock(k), setTransform(str), inX, inY }
// inX / inY：纸页完全藏进前页背后时的左上角（世界坐标，未计 setTransform）。
function makeArchive(parent, x, y, opts = {}) {
  const scale = opts.scale || 0.72;
  const W = Math.round(720 * scale), H = Math.round(790 * scale);
  const plain = !!opts.plain;                         // 迷你柜：不画任何文字
  const name = opts.name || '中心仓库文件柜';
  const mk = (suffix) => {
    const r = h('div', 'abs', parent);
    r.dataset.name = name + suffix;
    px(r, x, y, W, H);
    r.style.transformOrigin = '0 0';
    return r;
  };
  const back = mk('（背板）'), front = mk('');
  // display:block：根节点里只有这一个 <svg>，若按行内元素算，整只柜子会被文字检查当成「一段 16px 的字」
  const sB = svg('svg', { width: W, height: H, viewBox: '-10 -20 730 810', style: 'display:block;' }, back);
  const sF = svg('svg', { width: W, height: H, viewBox: '-10 -20 730 810', style: 'display:block;' }, front);
  const gB = svg('g', { transform: 'matrix(1 0.112 0 1 6 10)' }, sB);
  const gF = svg('g', { transform: 'matrix(1 0.112 0 1 6 10)' }, sF);
  const path = (par, d, fill, stroke = C.ink, sw = 6) => svg('path', { d, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, par);
  const line = (par, d, stroke = C.ink, sw = 4) => svg('path', { d, fill: 'none', stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }, par);

  // 背板层：柜体背板、顶面与开口
  path(gB, 'M0 340 L156 202 H700 V565 L544 703 H0Z', C.bright);
  path(gB, 'M0 340 L156 202 H700 L544 340Z', C.tint);
  path(gB, 'M24 340 L167 221 H655 L512 340Z', C.ink);

  // 前页层：虚线「历史占位」页（以后的版本也会留在这里）
  const slots = svg('g', { opacity: 0, transform: 'translate(162 -34)' }, gF);
  svg('path', { d: 'M0 0 H175 L202 26 H443 V354 H0Z', fill: 'none', stroke: C.mid, 'stroke-width': 5, 'stroke-dasharray': '14 10', 'stroke-linejoin': 'round' }, slots);

  // 抽屉里的多层档案纸（可独立升降，演活 r1 → r2 → r3）
  const backSheet2 = svg('g', { transform: 'translate(130 3)' }, gF);
  path(backSheet2, 'M0 0 H175 L202 26 H443 V354 H0Z', C.tint, C.ink, 6);
  line(backSheet2, 'M38 89 H388 M38 134 H288 M38 179 H357', C.mid, 7);

  const backSheet1 = svg('g', { transform: 'translate(96 51)' }, gF);
  path(backSheet1, 'M0 0 H175 L202 26 H443 V354 H0Z', C.paper, C.ink, 6);
  line(backSheet1, 'M38 89 H388 M38 134 H288 M38 179 H357', C.mid, 7);

  // 朱红索引耳标（可横向移位，随版本递增推进）
  const indexTab = svg('rect', { x: 38, y: 67, width: 163, height: 88, fill: C.mark }, gF);

  // 主前页（承载当前版本的内容）
  const frontSheet = svg('g', { transform: 'translate(36 110)' }, gF);
  path(frontSheet, 'M0 0 H395 L470 75 V382 H0Z', C.white, C.ink, 6);
  path(frontSheet, 'M395 0 V75 H470Z', C.tint, C.ink, 5);
  // </> 代码符号（空库 / 片名态）
  const codeIcon = svg('path', {
    d: 'M169 82 L104 135 L169 188 M301 82 L366 135 L301 188 M257 55 L211 215',
    fill: 'none', stroke: C.bright, 'stroke-width': 25, 'stroke-linecap': 'square', 'stroke-linejoin': 'miter',
  }, frontSheet);
  // 内容文字组（严格位于抽屉前板上沿 y=340 之上）
  const labelGroup = svg('g', {}, frontSheet);
  const labelText = svg('text', {
    x: 235, y: 122, 'font-size': 74, fill: C.ink, 'font-weight': 900,
    'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle',
  }, labelGroup);
  const labelRule = svg('path', { d: 'M60 150 H410', fill: 'none', stroke: C.mark, 'stroke-width': 9 }, labelGroup);
  const revSub = svg('text', {
    x: 235, y: 208, 'font-size': 50, fill: C.mid, 'font-weight': 800,
    'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle',
  }, labelGroup);
  line(frontSheet, 'M61 258 H405 M61 294 H325', C.mid, 7);

  // 抽屉前板、侧面散热格栅、铭牌与拉手
  path(gF, 'M0 340 H544 V703 H0Z', C.bright);
  path(gF, 'M0 340 H544 V369 H0Z', C.tint);
  path(gF, 'M544 340 L700 202 V565 L544 703Z', C.mid);
  line(gF, 'M562 352 L682 247 V553 L562 659Z', C.ink, 5);
  for (let i = 0; i < 15; i++) line(gF, `M582 ${409 + i * 13} l81 -72`, C.ink, 4);
  path(gF, 'M78 418 H466 V565 H78Z', C.ink);
  svg('rect', { x: 94, y: 434, width: 356, height: 114, fill: C.paper }, gF);
  const plate = svg('text', {
    x: 272, y: 510, 'font-size': 50, fill: C.ink, 'font-weight': 800,
    'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle',
  }, gF);
  plate.textContent = opts.plate != null ? opts.plate : SVN.file;

  // 柜面挂锁（文件锁）：平涂几何，锁上时锁梁落下
  const lockG = svg('g', { opacity: 0 }, gF);
  const shackle = svg('path', { d: 'M416 488 V472 a12 12 0 0 1 24 0 V488', fill: 'none', stroke: C.mark, 'stroke-width': 7, 'stroke-linecap': 'square' }, lockG);
  svg('rect', { x: 410, y: 486, width: 36, height: 32, fill: C.mark, stroke: C.ink, 'stroke-width': 4 }, lockG);
  svg('circle', { cx: 428, cy: 502, r: 5, fill: C.paper }, lockG);

  path(gF, 'M141 611 H403 L378 657 H166Z', C.ink);
  svg('rect', { x: 162, y: 611, width: 220, height: 10, fill: C.tint }, gF);
  for (const rx of [35, 509]) for (const ry of [405, 665]) svg('circle', { cx: rx, cy: ry, r: 8, fill: C.paper }, gF);

  function setState(label, revLabel, sheetsVisible = 3) {
    const isCode = !label;
    codeIcon.style.display = isCode ? '' : 'none';
    labelGroup.style.display = isCode ? 'none' : '';
    if (isCode) {
      labelText.textContent = '';
      revSub.textContent = '';
    } else {
      labelText.textContent = label;
      labelText.setAttribute('font-size', label.length >= 6 ? 62 : label.length >= 4 ? 72 : 82);
      revSub.textContent = plain ? '' : (revLabel || '');
    }
    backSheet1.style.display = sheetsVisible >= 2 ? '' : 'none';
    backSheet2.style.display = sheetsVisible >= 3 ? '' : 'none';
  }
  // which：2 = 主前页，1 = 中间一层旧版纸，0 = 最里一层旧版纸
  function setSheetOffset(dy, which = 2) {
    if (which === 2) frontSheet.setAttribute('transform', `translate(36 ${(110 + dy).toFixed(1)})`);
    else if (which === 1) backSheet1.setAttribute('transform', `translate(96 ${(51 + dy).toFixed(1)})`);
    else backSheet2.setAttribute('transform', `translate(130 ${(3 + dy).toFixed(1)})`);
  }
  function setTabPos(idx) {
    const xs = [38, 130, 224];
    indexTab.setAttribute('x', xs[clamp(idx, 0, 2)]);
  }
  // 虚线历史占位页：k 从 0 到 1 时升起
  function setHistory(k) {
    slots.setAttribute('opacity', k.toFixed(3));
    slots.setAttribute('transform', `translate(162 ${(-34 + (1 - k) * 26).toFixed(1)})`);
  }
  // 铭牌改成目录牌（靠左，给右侧挂锁留位）
  function setFolders(list) {
    plate.textContent = list.join(' ');
    plate.setAttribute('x', 102);
    plate.setAttribute('text-anchor', 'start');
  }
  function setPlate(text) {
    plate.textContent = text;
    plate.setAttribute('x', 272);
    plate.setAttribute('text-anchor', 'middle');
  }
  function setLock(k) {
    lockG.setAttribute('opacity', k.toFixed(3));
    shackle.setAttribute('transform', `translate(0 ${(-10 * (1 - k)).toFixed(1)})`);
  }
  function setTransform(str) {
    back.style.transform = str;
    front.style.transform = str;
  }

  if (plain) { labelText.style.display = 'none'; revSub.style.display = 'none'; plate.style.display = 'none'; }
  setState(opts.label || null, opts.revLabel || '', opts.sheets != null ? opts.sheets : 3);
  return {
    root: front, back, front, roots: [back, front], svgEl: sF, frontSheet, backSheet1, backSheet2, indexTab, labelText, labelRule, revSub, plate,
    setState, setSheetOffset, setTabPos, setHistory, setFolders, setPlate, setLock, setTransform,
    inX: x + 70 * scale, inY: y + 180 * scale, scale, x, y,
  };
}

// ── 2. 工作副本电脑（小张 / 小林的本机屏幕） ──
// 屏幕里的文字都是 HTML 文字（地址栏文件名、基准版本徽标、按钮文字、状态条、文件列表），
// 字号 40 单位起：缩放 0.7 时正好 28px。mini: true 时只画一块按钮色块，不写字。
function makeLaptop(parent, x, y, opts = {}) {
  const scale = opts.scale || 0.78;
  const W = Math.round(630 * scale), H = Math.round(450 * scale);
  const root = h('div', 'abs', parent);
  root.dataset.name = opts.name || '工作副本电脑';
  px(root, x, y, W, H);
  const u = (v) => +(v * scale).toFixed(2);
  const ur = (v) => Math.round(v * scale);   // 盒子的位置与尺寸取整：offsetHeight 是整数，小数高度会让字号量出来差一点点
  const s = svg('svg', { width: W, height: H, viewBox: '-6 -6 642 456' }, root);
  const p = (d, fill, stroke = C.ink, sw = 5) => svg('path', { d, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, s);
  const ln = (d, stroke = C.ink, sw = 4) => svg('path', { d, fill: 'none', stroke, 'stroke-width': sw }, s);

  // 屏幕外壳与白底网页视口
  p('M50 0 H580 V372 H50Z', C.mid, C.ink, 6);
  p('M72 24 H558 V348 H72Z', C.white, C.ink, 4);
  ln('M72 96 H558', C.ink, 4);
  // 键盘底座、触控槽与散热孔
  p('M50 371 H580 L630 411 V440 H0 V411Z', C.tint, C.ink, 6);
  ln('M0 411 H630 M150 395 H480', C.ink, 5);
  p('M244 411 H386 L369 429 H261Z', C.ink, C.ink, 3);
  for (let i = 0; i < 5; i++) ln(`M${412 + 25 * i} 419 h14`, C.ink, 6);

  if (opts.mini) {
    const r = svg('rect', { x: 112, y: 124, width: 406, height: 124, fill: opts.btnFill || C.bright, stroke: C.ink, 'stroke-width': 4 }, s);
    return { root, svgEl: s, mini: true, btnRect: r, setBtnFill(c) { r.setAttribute('fill', c); } };
  }

  // 地址栏：文件名 + 基准版本徽标
  const bar = h('div', 'abs lap-bar', root);
  px(bar, ur(72), ur(24), ur(486), ur(72));
  const fileTxt = h('span', 'mono lap-file', bar, opts.file != null ? opts.file : SVN.file);
  fileTxt.style.fontSize = u(40) + 'px';
  if (opts.file === '') fileTxt.style.display = 'none';
  const badge = h('span', 'lap-badge', bar, opts.base || '第 1 版');
  badge.style.fontSize = u(40) + 'px';
  if (opts.base === null) badge.style.display = 'none';

  // 屏幕内容区：按钮视图 / 文件列表视图
  const view = h('div', 'abs lap-view', root);
  px(view, ur(112), ur(124), ur(406), ur(124));
  const btn = h('div', 'lap-btn', view, opts.label || SVN.revs[0].label);
  const files = h('div', 'lap-files', view);
  files.style.fontSize = u(40) + 'px';
  files.style.display = 'none';

  // 状态条
  const status = h('div', 'abs lap-status', root);
  px(status, ur(84), ur(270), ur(462), ur(58));
  status.style.fontSize = u(40) + 'px';
  status.style.display = 'none';

  function setContent(label, { highlight = null, btnFill = C.bright, html = null } = {}) {
    btn.style.background = btnFill;
    btn.style.fontSize = u(label.length >= 6 ? 52 : 62) + 'px';
    if (html != null) btn.innerHTML = html;
    else if (highlight && label.includes(highlight)) {
      const i = label.indexOf(highlight);
      btn.innerHTML = esc(label.slice(0, i)) + '<span class="lap-hl">' + esc(highlight) + '</span>' + esc(label.slice(i + highlight.length));
    } else btn.textContent = label;
  }
  function setBase(text, { fill = C.tint, color = C.ink } = {}) {
    if (text == null) { badge.style.display = 'none'; return; }
    badge.style.display = '';
    badge.textContent = text;
    badge.style.background = fill;
    badge.style.color = color;
  }
  // tone：ink / mid / bright / mark
  function setStatus(text, tone = 'ink') {
    if (text == null) { status.style.display = 'none'; return; }
    status.style.display = '';
    status.textContent = text;
    status.className = 'abs lap-status tone-' + tone;
  }
  // 文件列表视图：list = ['art/', 'hero.bin']；null 回到按钮视图
  function setFiles(list) {
    if (list == null) { files.style.display = 'none'; btn.style.display = ''; return; }
    btn.style.display = 'none';
    files.style.display = '';
    files.innerHTML = list.map((f, i) => `<div class="lap-row${i === 0 ? ' lap-dir' : ' lap-row-file'}"><span>${esc(f)}</span>${i === 1 ? '<span class="lap-chip">二进制</span><svg class="lap-lock" viewBox="0 0 40 48" width="' + u(34) + '" height="' + u(41) + '"><path d="M10 22 V14 a10 10 0 0 1 20 0 V22" fill="none" stroke="' + C.mark + '" stroke-width="6"/><rect x="3" y="20" width="34" height="26" fill="' + C.mark + '"/></svg>' : ''}</div>`).join('');
    applyRowHot();
  }
  function setRowChip(on) { const c = files.querySelector('.lap-chip'); if (c) c.style.display = on ? '' : 'none'; }
  function setRowLock(on) { const c = files.querySelector('.lap-lock'); if (c) c.style.display = on ? 'block' : 'none'; }
  // 文件行高亮（讲解到这一行时底色换成暖桃）：开关记在闭包里，列表重建后照样生效
  let rowHot = false;
  function applyRowHot() { const r = files.querySelector('.lap-row-file'); if (r) r.classList.toggle('lap-row-hot', rowHot); }
  function setRowHot(on) { rowHot = !!on; applyRowHot(); }

  setContent(opts.label || SVN.revs[0].label, { btnFill: opts.btnFill || C.bright });
  return { root, svgEl: s, bar, fileTxt, badge, view, btn, files, status, setContent, setBase, setStatus, setFiles, setRowChip, setRowLock, setRowHot };
}

// ── 3. 可飞行的折角代码纸页（提交 / 签出 / 更新的传输包；文字是 SVG 文字，属于转瞬即逝的移动标签） ──
function makeFlyingSheet(parent, x, y, opts = {}) {
  const w = opts.w || 220, hh = opts.h || 110;
  const root = h('div', 'abs', parent);
  root.dataset.name = opts.name || '文件副本';
  px(root, x, y, w, hh);
  const s = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'display:block;' }, root);
  const fold = 26;
  const outline = svg('path', {
    d: `M2 2 H${w - fold} L${w - 2} ${fold} V${hh - 2} H2Z`,
    fill: opts.fill || C.white, stroke: opts.stroke || C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round',
  }, s);
  svg('path', {
    d: `M${w - fold} 2 V${fold} H${w - 2}Z`,
    fill: opts.foldFill || C.tint, stroke: opts.stroke || C.ink, 'stroke-width': 3, 'stroke-linejoin': 'round',
  }, s);
  // 副标题：省略时写文件名，传空串则不画。两条硬约束：
  // ① 宽度必须放得下：Mono 28px 约 0.6em 一个字符，放不下会被 SVG 的 viewBox 裁掉半个词
  //    （此前 160px 的纸页上「index.html」被裁成「index.ht」）；
  // ② 高度必须放得下两行：副标题基线 y=38、主标签顶边约 hh-22-0.72×字号，h=80 的矮纸页放不下，
  //    硬写会叠字（h=80 配 36px 主标签时主标签顶边约 y=32，压进副标题里）。矮纸页一律传 sub: ''。
  const subText = opts.sub === undefined ? SVN.file : opts.sub;
  const sub = svg('text', {
    x: 18, y: 38, 'font-size': 28, fill: opts.subColor || C.mid, 'font-weight': 700,
    'font-family': '"Mono", "Sans SC"',
  }, s);
  sub.textContent = subText;
  if (!subText) sub.style.display = 'none';
  const mainFont = opts.fontSize || 34;
  // 没有副标题时主标签水平、垂直居中，不再靠左贴底
  const main = svg('text', {
    x: subText ? 18 : w / 2, y: subText ? hh - 22 : Math.round(hh / 2 + mainFont * 0.36),
    'text-anchor': subText ? 'start' : 'middle',
    'font-size': mainFont, fill: opts.color || C.ink, 'font-weight': 900,
    'font-family': '"Sans SC", "Inter"',
  }, s);
  main.textContent = opts.label || '';
  return { root, outline, main, sub, w, h: hh };
}

// 纸页在两个位置之间水平滑动（纯函数）。clipX：世界坐标里的一条竖线，纸页越过它的那一侧被裁掉，
// 像滑进另一张纸的边（clipSide: 'r' 裁右半，'l' 裁左半）。
function slideSheet(sheet, { t0, t1, x0, x1, y, arc = 0, clipX = null, clipSide = 'r', fadeIn = 0, fadeOut = 0 }) {
  let last = '';
  F((t) => {
    if (t < t0 - 1e-6 || t > t1 + 1e-6) {
      if (last !== 'off') { sheet.root.style.visibility = 'hidden'; last = 'off'; }
      return;
    }
    const k = ease.io3(clamp((t - t0) / (t1 - t0)));
    const x = lerp(x0, x1, k), yy = y - arc * Math.sin(k * Math.PI);
    let op = 1;
    if (fadeIn) op = Math.min(op, clamp((t - t0) / fadeIn));
    if (fadeOut) op = Math.min(op, clamp((t1 - t) / fadeOut));
    let clip = 'none';
    if (clipX != null) {
      const off = clipSide === 'r' ? Math.max(0, x + sheet.w - clipX) : Math.max(0, clipX - x);
      if (off > 0.5) clip = clipSide === 'r' ? `inset(0px ${off.toFixed(1)}px 0px 0px)` : `inset(0px 0px 0px ${off.toFixed(1)}px)`;
    }
    const key = `${x.toFixed(1)}|${yy.toFixed(1)}|${op.toFixed(3)}|${clip}`;
    if (key === last) return;
    last = key;
    sheet.root.style.visibility = 'visible';
    sheet.root.style.left = x.toFixed(1) + 'px';
    sheet.root.style.top = yy.toFixed(1) + 'px';
    sheet.root.style.opacity = op.toFixed(3);
    sheet.root.style.clipPath = clip;
  });
  return sheet;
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

// ── 5. 终端条：实测命令与回显逐字照录（white-space: pre） ──
// makeTerm(parent, x, y, w, { name, pan, tIn, tOut, dIn, dOut })：tIn / tOut 是整条终端的显示窗口。
// at(时刻, { tag, cmd, typed, cps, out, outT, hot, err, small }) 给出按时间切换的状态表；
// 命令从该状态起按 cps 逐字打出，回显在 outT 整行出现。状态里没写的字段按空处理。
function makeTerm(parent, x, y, w, opts = {}) {
  const root = h('div', 'abs term', parent);
  root.dataset.name = opts.name || '终端回显';
  px(root, x, y, w);
  const tag = h('div', 'term-tag', root, '');
  const cmd = h('div', 'cmd-line', root, '');
  const out = h('div', 'cmd-out', root, '');
  const states = [];
  let lastKey = '';
  const api = {
    root, tag, cmd, out,
    at(t, st) {
      states.push({ t, ...st });
      states.sort((a, b) => a.t - b.t);
      if (st.typed) {
        const n = st.cmd.length, step = Math.max(1, Math.round((st.cps || 44) / 14));
        for (let i = 0; i < n; i += step) sfx('key', t + i / (st.cps || 44), { g: 0.8, p: opts.pan || 0 });
      }
      return api;
    },
  };
  // 可选的显示窗口：tIn 起淡入、tOut 起淡出（默认从第一条状态出现起淡入，一直留到场景结束）。
  // 可见性与不透明度只由这一个帧函数写，状态变化时整条终端一起重写，任意方向跳播结果一致。
  const win = { tIn: opts.tIn, tOut: opts.tOut != null ? opts.tOut : Infinity, dIn: opts.dIn != null ? opts.dIn : 0.16, dOut: opts.dOut != null ? opts.dOut : 0.2 };
  F((t) => {
    let cur = null;
    for (const st of states) if (t >= st.t) cur = st;
    const tIn = win.tIn != null ? win.tIn : (states.length ? states[0].t : 0);
    let a = 0;
    if (cur && t >= tIn && t < win.tOut) {
      a = ease.out3(clamp((t - tIn) / win.dIn));
      if (win.tOut < Infinity) a = Math.min(a, ease.out3(clamp((win.tOut - t) / win.dOut)));
    }
    const vis = a > 0.002 ? 'visible' : 'hidden';
    const cps = cur ? (cur.cps || 44) : 44;
    const n = cur ? (cur.typed ? Math.round(clamp(((t - cur.t) * cps) / Math.max(1, cur.cmd.length)) * cur.cmd.length) : cur.cmd.length) : 0;
    const outOn = !!cur && cur.out != null && t >= (cur.outT != null ? cur.outT : cur.t);
    const key = [vis, a.toFixed(3), cur ? cur.tag || '' : '', cur ? cur.cmd.slice(0, n) : '', outOn ? cur.out : '', cur && cur.hot ? 1 : 0, cur && cur.err ? 1 : 0, cur && cur.small ? 1 : 0].join('|');
    if (key === lastKey) return;
    lastKey = key;
    root.style.visibility = vis;
    root.style.opacity = a.toFixed(3);
    if (!cur) return;
    root.className = 'abs term' + (cur.err ? ' term-err' : '');
    tag.textContent = cur.tag || '';
    tag.style.display = cur.tag ? '' : 'none';
    cmd.textContent = cur.cmd.slice(0, n);
    out.textContent = outOn ? cur.out : '';
    out.className = 'cmd-out' + (cur.hot ? ' cmd-hot' : '');
    out.style.fontSize = cur.small ? '30px' : '';
  });
  return api;
}

// ── 6. 带平滑正弦淡入淡出包络的循环数据脉冲点（F23 & F30 无频闪） ──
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
