// 本集复用部件（方向 1 · 阻焊绿板与铜线剖面）
// 全部状态只由 t 决定；不使用阴影、渐变、圆角；形态严格契合真实硬件封装与标准电路符号。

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

// ── 真实 LGA CPU 芯片封装（带 Pin-1 切角三角、四周金触点、阶梯式 IHS 金属顶盖）──
function buildCpuPackage(svgRoot, x, y, w, h, opts = {}) {
  const g = svg('g', { transform: `translate(${x},${y})` }, svgRoot);
  // 封装基板（右下或左下切角）
  svg('polygon', {
    points: `0,0 ${w},0 ${w},${h} 22,${h} 0,${h - 22}`,
    fill: C.deep, stroke: opts.stroke || C.gold, 'stroke-width': 2.5,
  }, g);
  // Pin-1 金色定位三角
  svg('polygon', { points: `6,${h - 20} 6,${h - 6} 20,${h - 6}`, fill: C.gold }, g);
  // 四周 LGA 镀金接触焊盘
  const padStep = opts.padStep || 22;
  const nX = Math.max(3, Math.floor((w - 48) / padStep));
  const nY = Math.max(3, Math.floor((h - 48) / padStep));
  for (let i = 0; i < nX; i++) {
    const px0 = 24 + i * ((w - 48) / nX);
    svg('rect', { x: px0.toFixed(1), y: 8, width: 10, height: 6, fill: C.gold, opacity: 0.72 }, g);
    svg('rect', { x: px0.toFixed(1), y: h - 14, width: 10, height: 6, fill: C.gold, opacity: 0.72 }, g);
  }
  for (let i = 0; i < nY; i++) {
    const py0 = 24 + i * ((h - 48) / nY);
    svg('rect', { x: 8, y: py0.toFixed(1), width: 6, height: 10, fill: C.gold, opacity: 0.72 }, g);
    svg('rect', { x: w - 14, y: py0.toFixed(1), width: 6, height: 10, fill: C.gold, opacity: 0.72 }, g);
  }
  // 阶梯式金属顶盖 IHS（带左右定位凸耳）
  const ix = 22, iy = 24, iw = w - 44, ih = h - 48;
  const ihs = svg('path', {
    d: `M ${ix + 12},${iy} L ${ix + iw - 12},${iy} L ${ix + iw},${iy + 12} L ${ix + iw},${iy + ih - 12} L ${ix + iw - 12},${iy + ih} L ${ix + 12},${iy + ih} L ${ix},${iy + ih - 12} L ${ix},${iy + 12} Z`,
    fill: C.board, stroke: C.bdr, 'stroke-width': 2,
  }, g);
  return { g, ihs };
}

// ── 真实 M.2 2280 NVMe 固态硬盘（左侧 M-key 缺口金手指 + 右侧半圆螺丝安装槽 + 主控 + 缓存 + 双 NAND 颗粒）──
function buildM2Ssd(svgRoot, x, y, w = 564, h = 138) {
  const g = svg('g', { transform: `translate(${x},${y})` }, svgRoot);
  const cy = h / 2;
  const rNotch = 16;
  // M.2 2280 PCB 外轮廓（右侧经典半圆固定螺丝缺口，左侧 M-key 金手指防呆缺口）
  svg('path', {
    d: `M 0,0 L ${w},0 L ${w},${cy - rNotch} A ${rNotch},${rNotch} 0 0 0 ${w},${cy + rNotch} L ${w},${h} L 0,${h} L 0,${h - 32} L 18,${h - 32} L 18,${h - 44} L 0,${h - 44} Z`,
    fill: C.chip, stroke: C.bdr, 'stroke-width': 2.5,
  }, g);
  // M-key 左侧镀金接口金手指（避开防呆缺口）
  for (let p = 0; p < 8; p++) {
    const py = 12 + p * 15;
    if (py > h - 48 && py < h - 28) continue;
    svg('rect', { x: 2, y: py, width: 22, height: 8, fill: C.gold }, g);
  }
  // 右侧安装螺丝半圆镀锡环
  svg('path', {
    d: `M ${w - 2},${cy - rNotch - 5} A ${rNotch + 5},${rNotch + 5} 0 0 0 ${w - 2},${cy + rNotch + 5}`,
    fill: 'none', stroke: C.gold, 'stroke-width': 2.5,
  }, g);
  // 主控芯片（方形带斜角标志）+ 小型缓存颗粒 + 两颗大面积 NAND 闪存颗粒
  const ctrl = svg('rect', { x: 54, y: 24, width: 96, height: h - 48, fill: C.board, stroke: C.warn, 'stroke-width': 2 }, g);
  svg('circle', { cx: 66, cy: 36, r: 3.5, fill: C.gold }, g);
  svg('rect', { x: 164, y: 38, width: 32, height: h - 76, fill: C.deep, stroke: C.muted, 'stroke-width': 1.5 }, g);
  const nand1 = svg('rect', { x: 212, y: 18, width: 152, height: h - 36, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, g);
  const nand2 = svg('rect', { x: 380, y: 18, width: 152, height: h - 36, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, g);
  return { g, ctrl, nand1, nand2 };
}

// ── 真实 3.5 寸机械硬盘腔体 + 盘片 + 音圈马达(VCM)磁体 + 锥形磁头摆臂 ──
function buildHddChassis(svgRoot, x, y, w, h, cx, cy, r) {
  const g = svg('g', {}, svgRoot);
  // 金属硬盘外腔与四角安装螺孔
  svg('rect', { x, y, width: w, height: h, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, g);
  [[x + 22, y + 22], [x + w - 22, y + 22], [x + 22, y + h - 22], [x + w - 22, y + h - 22]].forEach(([sx, sy]) => {
    svg('circle', { cx: sx, cy: sy, r: 8, fill: C.pcb, stroke: C.muted, 'stroke-width': 1.8 }, g);
    svg('line', { x1: sx - 4, y1: sy, x2: sx + 4, y2: sy, stroke: C.muted, 'stroke-width': 1.5 }, g);
  });
  // 盘片内腔导流弧
  svg('circle', { cx, cy, r: r + 14, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, g);
  // 可旋转盘片组
  const platterG = svg('g', {}, g);
  svg('circle', { cx, cy, r, fill: C.board, stroke: C.muted, 'stroke-width': 3 }, platterG);
  svg('circle', { cx, cy, r: (r * 0.72).toFixed(1), fill: 'none', stroke: C.line, 'stroke-width': 1.8 }, platterG);
  svg('circle', { cx, cy, r: (r * 0.45).toFixed(1), fill: 'none', stroke: C.line, 'stroke-width': 1.8 }, platterG);
  for (let k = 0; k < 8; k++) {
    const rad = (k * Math.PI) / 4;
    svg('line', {
      x1: (cx + Math.cos(rad) * r * 0.22).toFixed(1), y1: (cy + Math.sin(rad) * r * 0.22).toFixed(1),
      x2: (cx + Math.cos(rad) * r * 0.98).toFixed(1), y2: (cy + Math.sin(rad) * r * 0.98).toFixed(1),
      stroke: C.line, 'stroke-width': 1.8,
    }, platterG);
  }
  // 180° 半圈等待红弧 + 金色目标扇区
  svg('path', {
    d: `M ${cx},${cy - r} A ${r},${r} 0 0 1 ${cx},${cy + r}`,
    fill: 'none', stroke: C.warn, 'stroke-width': Math.max(6, r * 0.055),
  }, platterG);
  svg('rect', { x: cx - 14, y: cy - r + 10, width: 28, height: Math.max(20, r * 0.18), fill: C.gold, stroke: C.silk, 'stroke-width': 2 }, platterG);
  // 中央主轴电机轮毂（带螺丝点）
  svg('circle', { cx, cy, r: (r * 0.17).toFixed(1), fill: C.deep, stroke: C.gold, 'stroke-width': 3 }, platterG);
  svg('circle', { cx, cy, r: (r * 0.06).toFixed(1), fill: C.gold }, platterG);

  // 音圈马达(VCM)尾磁体 + 锥形寻道摆臂
  const px0 = cx + r * 1.15;
  const py0 = cy + r * 0.78;
  svg('path', {
    d: `M ${px0 - 20},${py0 + 26} L ${px0 + 34},${py0 + 34} L ${px0 + 42},${py0 - 16} L ${px0 + 16},${py0 - 24} Z`,
    fill: C.chip, stroke: C.bdr, 'stroke-width': 2,
  }, g);
  const armG = svg('g', {}, g);
  // 锥形刚性摆臂（从枢轴收窄至读写磁头滑块）
  const tipX = cx + r * 0.36, tipY = cy - r * 0.06;
  svg('polygon', {
    points: `${px0 - 10},${py0 + 8} ${px0 + 10},${py0 - 8} ${tipX + 4},${tipY - 4} ${tipX - 4},${tipY + 4}`,
    fill: C.silk,
  }, armG);
  svg('circle', { cx: px0, cy: py0, r: Math.max(12, r * 0.11), fill: C.gold, stroke: C.deep, 'stroke-width': 3 }, armG);
  svg('rect', { x: tipX - 10, y: tipY - 8, width: 16, height: 14, fill: C.warn, stroke: C.silk, 'stroke-width': 1.5 }, armG);
  return { g, platterG, armG, pivotX: px0, pivotY: py0 };
}

// ── 标志性三角形感应放大器符号（▽，用于位线进入行缓存处）──
function buildAmpTriangle(svgRoot, cx, cy, size = 18) {
  const h = size * 1.1;
  return svg('polygon', {
    points: `${cx - size},${cy - h / 2} ${cx + size},${cy - h / 2} ${cx},${cy + h / 2}`,
    fill: C.board, stroke: C.bdr, 'stroke-width': 2,
  }, svgRoot);
}

// ── 实物比例 JEDEC DDR5 288 针 UDIMM（133.35×31.25 mm 比例，1660×296 基准坐标系） ──
function buildDimmSVG(svgRoot, tx, ty, scale = 1, opts = {}) {
  const g = svg('g', { transform: `translate(${tx},${ty}) scale(${scale})` }, svgRoot);
  svg('path', {
    d: 'M 0,0 L 1660,0 L 1660,115 L 1646,115 L 1646,145 L 1660,145 L 1660,296 L 916,296 L 916,262 L 884,262 L 884,296 L 0,296 L 0,145 L 14,145 L 14,115 L 0,115 Z',
    fill: C.board, stroke: C.gold, 'stroke-width': 2.5,
  }, g);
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
  svg('rect', { x: 786, y: 10, width: 88, height: 22, fill: C.chip, stroke: C.muted, 'stroke-width': 1.5 }, g);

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

  const pins = [];
  for (let p = 0; p < 92; p++) {
    const px0 = 22 + p * 17.6;
    if (px0 > 872 && px0 < 928) continue;
    pins.push(svg('rect', { x: px0.toFixed(1), y: 264, width: 10, height: 32, fill: C.gold }, g));
  }
  return { g, chips, cutGroup, cutCells, pins };
}

// ── 1T1C 单个存储单元标准电路与深槽剖面（N-MOSFET 栅极/绝缘层/沟道 + 深槽双极板电容 + 接地 ⏚）──
function build1T1C(svgRoot, x0, y0) {
  const g = svg('g', { transform: `translate(${x0},${y0})` }, svgRoot);
  // 外框底板
  svg('rect', { x: 0, y: 0, width: 760, height: 372, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, g);
  // 字线 Wordline（横线）
  const wl = svg('line', { x1: 42, y1: 104, x2: 396, y2: 104, stroke: C.gold, 'stroke-width': 5 }, g);
  // 标准 N-MOSFET 晶体管结构：栅极引线 → 金属栅极板 → 绝缘氧化层空隙 → 源/漏极与沟道衬底
  const gateStem = svg('line', { x1: 226, y1: 104, x2: 226, y2: 144, stroke: C.gold, 'stroke-width': 4 }, g);
  svg('line', { x1: 186, y1: 144, x2: 266, y2: 144, stroke: C.silk, 'stroke-width': 5 }, g);
  // 栅氧绝缘层虚线指示
  svg('line', { x1: 188, y1: 154, x2: 264, y2: 154, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, g);
  // 源极(左) / 漏极(右) N+ 端子块
  svg('rect', { x: 188, y: 162, width: 18, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, g);
  svg('rect', { x: 246, y: 162, width: 18, height: 14, fill: C.row, stroke: C.gold, 'stroke-width': 1.5 }, g);
  const channel = svg('line', { x1: 206, y1: 169, x2: 246, y2: 169, stroke: C.muted, 'stroke-width': 3 }, g);
  // 位线 Bitline（左向下，垂直穿过晶体管源极）
  const bl = svg('line', { x1: 197, y1: 176, x2: 197, y2: 344, stroke: C.gold, 'stroke-width': 4 }, g);
  // 漏极连往电容上极板
  const drain = svg('line', { x1: 255, y1: 176, x2: 255, y2: 222, stroke: C.gold, 'stroke-width': 4 }, g);
  const wire = svg('line', { x1: 255, y1: 222, x2: 332, y2: 222, stroke: C.gold, 'stroke-width': 4 }, g);

  // 标准深槽双极板电容（U 形硅槽外电极 + 上方电容极板符号 + 中间金色电荷液位 + 底部标准三横接地 ⏚）
  const capBox = svg('path', {
    d: 'M 326,184 L 326,320 L 456,320 L 456,184',
    fill: C.board, stroke: C.gold, 'stroke-width': 4,
  }, g);
  // 电容顶部双平行极板标线
  svg('line', { x1: 316, y1: 184, x2: 336, y2: 184, stroke: C.silk, 'stroke-width': 4 }, g);
  svg('line', { x1: 446, y1: 184, x2: 466, y2: 184, stroke: C.silk, 'stroke-width': 4 }, g);
  // 绝缘介质侧壁双竖线
  svg('line', { x1: 336, y1: 192, x2: 336, y2: 310, stroke: C.bdr, 'stroke-width': 2 }, g);
  svg('line', { x1: 446, y1: 192, x2: 446, y2: 310, stroke: C.bdr, 'stroke-width': 2 }, g);
  // 液位式电荷柱（底边固定在 y=308，maxH=98）
  const capFill = svg('rect', { x: 342, y: 210, width: 98, height: 98, fill: C.gold }, g);
  // 标准接地符号 ⏚
  svg('line', { x1: 391, y1: 320, x2: 391, y2: 340, stroke: C.muted, 'stroke-width': 3 }, g);
  svg('line', { x1: 363, y1: 340, x2: 419, y2: 340, stroke: C.muted, 'stroke-width': 3 }, g);
  svg('line', { x1: 373, y1: 349, x2: 409, y2: 349, stroke: C.muted, 'stroke-width': 2.5 }, g);
  svg('line', { x1: 383, y1: 358, x2: 399, y2: 358, stroke: C.muted, 'stroke-width': 2 }, g);
  return { g, wl, gateStem, channel, bl, drain, wire, capBox, capFill };
}

// ── 电容电荷液位辅助（纯函数，level ∈ [0, 1]）──
function setCapLevel(capFill, level, color = C.gold) {
  const k = clamp(level, 0, 1);
  const hNow = 98 * k;
  capFill.setAttribute('y', (308 - hNow).toFixed(1));
  capFill.setAttribute('height', hNow.toFixed(1));
  capFill.setAttribute('fill', color);
}
