// 本集复用部件（方向 1 · 阻焊绿板与铜线剖面）
// 全部状态只由 t 决定；不使用阴影、渐变、圆角。

const txt = (parent, cls, html, x, y) => {
  const e = h('div', ('abs ' + cls).trim(), parent, html);
  px(e, x, y);
  return e;
};
const blk = (parent, cls, x, y, w, hh) => {
  const e = h('div', ('blk ' + cls).trim(), parent);
  px(e, x, y, w, hh);
  return e;
};

// ── F31 术语注解块：先给定义，自动附 data-gloss ──
function makeGloss(parent, x, y, w, glossKey, title, desc, warn = false) {
  const g = h('div', 'gloss' + (warn ? ' g-warn' : ''), parent);
  px(g, x, y, w);
  g.dataset.gloss = glossKey;
  h('div', 'gt', g, title);
  h('div', 'gd', g, desc);
  return g;
}

// ── 安全隐藏/显示描线（避免 draw() 开始前残留圆点，见 pitfalls.md） ──
function revealDraw(pathEl, tStart, dur, opts = {}) {
  draw(pathEl, tStart, dur, opts);
  F((t) => { pathEl.style.display = t < tStart - 0.002 ? 'none' : ''; });
}

// ── 实物比例 JEDEC DDR5 288 针 UDIMM（133.35×31.25 mm 比例，1660×296 基准坐标系） ──
// 返回 { g, chips, cutChip, cutCells, pins } 供动画逐颗粒点亮或剖开
function buildDimmSVG(svgRoot, tx, ty, scale = 1, opts = {}) {
  const g = svg('g', { transform: `translate(${tx},${ty}) scale(${scale})` }, svgRoot);
  // PCB 阻焊绿外框（含两侧安装卡扣槽与底部防呆缺口）
  svg('path', {
    d: 'M 0,0 L 1660,0 L 1660,115 L 1646,115 L 1646,145 L 1660,145 L 1660,296 L 916,296 L 916,262 L 884,262 L 884,296 L 0,296 L 0,145 L 14,145 L 14,115 L 0,115 Z',
    fill: C.board, stroke: C.gold, 'stroke-width': 2.5,
  }, g);
  // 等长蛇形铜箔走线（8 颗颗粒下方各 3 组）
  for (let k = 0; k < 8; k++) {
    const cx = 62 + k * 196;
    [28, 68, 108].forEach((dx, j) => {
      const m = j === 1 ? 16 : 14;
      svg('path', {
        d: `M ${cx + dx},218 L ${cx + dx},234 L ${cx + dx + m},234 L ${cx + dx + m},246 L ${cx + dx},246 L ${cx + dx},262`,
        fill: 'none', stroke: C.gold, 'stroke-width': 2, opacity: 0.52,
      }, g);
    });
  }
  // 顶部中央 PMIC / SPD 芯片
  svg('rect', { x: 786, y: 10, width: 88, height: 22, fill: C.chip, stroke: C.muted, 'stroke-width': 1.5 }, g);

  // 8 颗 FBGA 黑色硅芯片颗粒（默认第 3 颗 k=2 带内部 8x8 剖切矩阵）
  const cutIdx = opts.cutIdx != null ? opts.cutIdx : 2;
  const bitsA = [0, 1, 0, 0, 0, 0, 0, 1];
  const chips = [];
  const cutCells = [];
  let cutGroup = null;
  for (let k = 0; k < 8; k++) {
    const x = 62 + k * 196;
    const cg = svg('g', {}, g);
    const rect = svg('rect', {
      x, y: 42, width: 152, height: 176,
      fill: k === cutIdx ? C.deep : C.chip,
      stroke: k === cutIdx ? C.gold : C.bdr,
      'stroke-width': k === cutIdx ? 3 : 2,
    }, cg);
    if (k === cutIdx) {
      cutGroup = cg;
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const lit = r === 3 && bitsA[c] === 1;
          const rowOn = r === 3;
          const cr = svg('rect', {
            x: x + 14 + c * 16, y: 58 + r * 18, width: 12, height: 14,
            fill: lit ? C.gold : (rowOn ? C.row : C.line),
          }, cg);
          cutCells.push({ el: cr, r, c, lit, rowOn });
        }
      }
    } else {
      svg('rect', { x: x + 16, y: 58, width: 44, height: 6, fill: C.bdr }, cg);
      svg('rect', { x: x + 16, y: 74, width: 92, height: 4, fill: C.line }, cg);
      svg('rect', { x: x + 16, y: 86, width: 66, height: 4, fill: C.line }, cg);
      svg('circle', { cx: x + 132, cy: 198, r: 5, fill: C.bdr }, cg);
    }
    chips.push({ g: cg, rect, x });
  }

  // 底部 288 针镀金金手指（视觉等距排布，缺口两侧断开）
  const pins = [];
  for (let p = 0; p < 92; p++) {
    const px0 = 22 + p * 17.6;
    if (px0 > 872 && px0 < 928) continue;
    pins.push(svg('rect', { x: px0.toFixed(1), y: 264, width: 10, height: 32, fill: C.gold }, g));
  }
  return { g, chips, cutGroup, cutCells, pins };
}

// ── 1T1C 单个存储单元剖面（1968 Dennard US 3,387,286 结构）──
// 返回 { wl, gate, bl, capFill, capBox } 供动态演示充电/漏电/放空/回写
function build1T1C(svgRoot, x0, y0) {
  const g = svg('g', { transform: `translate(${x0},${y0})` }, svgRoot);
  // 外框底板
  svg('rect', { x: 0, y: 0, width: 760, height: 372, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, g);
  // 字线 Wordline（横线）
  const wl = svg('line', { x1: 48, y1: 106, x2: 396, y2: 106, stroke: C.gold, 'stroke-width': 5 }, g);
  // 晶体管栅极开关（中间断开/闭合由 gateFill 表现）
  const gateStem = svg('line', { x1: 226, y1: 106, x2: 226, y2: 152, stroke: C.gold, 'stroke-width': 4 }, g);
  svg('line', { x1: 190, y1: 152, x2: 262, y2: 152, stroke: C.silk, 'stroke-width': 5 }, g);
  const channel = svg('line', { x1: 190, y1: 168, x2: 262, y2: 168, stroke: C.silk, 'stroke-width': 4 }, g);
  // 位线 Bitline（左向下）
  const bl = svg('line', { x1: 198, y1: 168, x2: 198, y2: 338, stroke: C.gold, 'stroke-width': 4 }, g);
  // 连往电容导线
  const drain = svg('line', { x1: 254, y1: 168, x2: 254, y2: 222, stroke: C.gold, 'stroke-width': 4 }, g);
  const wire = svg('line', { x1: 254, y1: 222, x2: 332, y2: 222, stroke: C.gold, 'stroke-width': 4 }, g);
  // 微型电容容器 + 液位式电荷柱（底边固定在 y=306，maxH=96）
  const capBox = svg('rect', { x: 332, y: 186, width: 118, height: 130, fill: C.board, stroke: C.gold, 'stroke-width': 3 }, g);
  const capFill = svg('rect', { x: 342, y: 210, width: 98, height: 96, fill: C.gold }, g);
  // 接地符号
  svg('line', { x1: 391, y1: 316, x2: 391, y2: 342, stroke: C.muted, 'stroke-width': 3 }, g);
  svg('line', { x1: 367, y1: 342, x2: 415, y2: 342, stroke: C.muted, 'stroke-width': 3 }, g);
  svg('line', { x1: 377, y1: 352, x2: 405, y2: 352, stroke: C.muted, 'stroke-width': 2.5 }, g);
  return { g, wl, gateStem, channel, bl, drain, wire, capBox, capFill };
}

// ── 电容电荷液位辅助（纯函数，level ∈ [0, 1]）──
function setCapLevel(capFill, level, color = C.gold) {
  const k = clamp(level, 0, 1);
  const hNow = 96 * k;
  capFill.setAttribute('y', (306 - hNow).toFixed(1));
  capFill.setAttribute('height', hNow.toFixed(1));
  capFill.setAttribute('fill', color);
}
