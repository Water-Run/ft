// 场景 04：离线工具链与体积性能代价（Porcelain Studio 亮调建筑风，无缝承接官方 bootstrap-ink.webp）
// 左：官方实拍平板首启离线展开（绝不套双层边框！）+ 预装工具链条与实时展开进度；
// 右：基于实测 APK 字节数据的精准载荷分布、3 GB 存储刻度与 PRoot 路径转换双轨实时 I/O 演示（无虚构倍数）。
scene('cost', ({ root, s, c0 }) => {
  const world = h('div', 'world on-light', root);
  const cam = makeCamera(world);
  const D = window.DSHU_DATA;

  const t1 = T('p1'), t2 = T('p2'), t3 = T('p3'), t4 = T('p4'), t5 = T('p5'), t6 = T('p6');

  // ── 左侧：官方实拍 bootstrap-ink.webp（原图 1440×940，直接融入亮棚背景，零双边框）──
  const bootPlate = studioPlate('media/bootstrap-ink.webp', world, 84, 96, 826, 539, {
    radius: 22, name: '首启离线准备工具实拍平板', bg: '#e8edf4',
  });

  // 平板下方：预打包工具链与离线展开状态条
  const toolCard = h('div', 'abs surf-light', world);
  px(toolCard, 84, 662, 826, 254);
  textDiv(toolCard, '随包预打包离线开发工具链', 28, 22, 460, 34, { fs: 26, weight: 700, color: '#0f1115' });
  pillTag(toolCard, '首启离线展开 · 约 2–5 分钟', 514, 20, 284, 38, {
    dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#bfdbfe', fs: 22, radius: 10, shadow: false,
  });

  const tools = ['Node.js 24', 'Python 3.15', 'GCC / G++', 'Rust / Go', 'Nim 2.4', 'Neovim / git'];
  const toolPills = tools.map((nm, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const pw = 246, gx = 16;
    const p = pillTag(toolCard, nm, 28 + col * (pw + gx), 78 + row * 56, pw, 44, {
      dark: false, bg: '#f4f6fa', color: '#0f1115', border: '#dce3ee', font: '"Mono", "Sans SC"', fs: 22, radius: 10, shadow: false,
    });
    return p;
  });

  // 实时平滑展开进度条（纯函数推进，确保画面持续运动）
  const progBg = h('div', 'abs', toolCard);
  px(progBg, 28, 204, 664, 14);
  css(progBg, { background: '#e2e8f0', borderRadius: '7px', overflow: 'hidden' });
  const progFill = h('div', 'abs', progBg);
  px(progFill, 0, 0, 0, 14);
  css(progFill, { background: 'linear-gradient(90deg, #2563eb, #15803d)', borderRadius: '7px' });
  const progPct = textDiv(toolCard, '0%', 706, 193, 92, 34, { fs: 24, weight: 700, font: '"Inter"', color: '#15803d', align: 'right', lh: 34 });

  F((t) => {
    const u = ease.out3(clamp((t - t1) / Math.max(1, (t3 - t1) + 1.2)));
    progFill.style.width = (u * 664).toFixed(1) + 'px';
    progPct.textContent = Math.round(u * 100) + '%';
  });

  // ── 右侧：体积实测分布 + 3 GB 存储刻度 + 双轨文件 I/O 过程演示 ──
  const rX = 950, rW = 886;
  sceneHeader(world, '01 · FOOTPRINT & TRADEOFFS', '开箱即用的代价：包体体积与文件读写开销', rX, 78, rW, false);

  // 卡片 1：实测 APK 载荷组成 + 3 GB 存储刻度
  const sizeCard = h('div', 'abs surf-light', world);
  px(sizeCard, rX, 194, rW, 386);

  textDiv(sizeCard, 'DSHU for Android 安装包组成', 28, 22, 490, 36, { fs: 27, weight: 700, color: '#0f1115' });
  pillTag(sizeCard, `实测 ${D.apkMiB.toFixed(1)} MiB`, 634, 20, 224, 40, {
    dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#93c5fd', font: '"Mono", "Sans SC"', fs: 23, radius: 12, shadow: false,
  });

  // 比例分段条（按真实字节占比渲染）
  const barTrack = h('div', 'abs', sizeCard);
  px(barTrack, 28, 82, 830, 38);
  css(barTrack, { background: '#e8edf5', borderRadius: '10px', overflow: 'hidden' });

  let accX = 0;
  const segEls = D.segments.map((seg) => {
    const sw = Math.max(8, Math.round(830 * seg.pct / 100));
    const el = h('div', 'abs', barTrack);
    px(el, accX, 0, sw, 38);
    css(el, { background: seg.color, borderRight: '2px solid #ffffff' });
    accX += sw;
    return { el, targetW: sw };
  });
  F((t) => {
    const u = ease.out3(clamp((t - t4) / 1.1));
    let cx = 0;
    for (const seg of segEls) {
      const w = seg.targetW * u;
      seg.el.style.left = cx.toFixed(1) + 'px';
      seg.el.style.width = w.toFixed(1) + 'px';
      cx += w;
    }
  });

  textDiv(sizeCard, '载荷大小（单位：MiB，候选 APK 实测）', 28, 134, 580, 28, { fs: 22, color: '#525866', lh: 28 });

  // 2×3 精确图例
  D.segments.forEach((seg, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const lx = 28 + col * 422, ly = 172 + row * 38;
    const swDot = h('div', 'abs', sizeCard);
    px(swDot, lx, ly + 8, 14, 14);
    css(swDot, { background: seg.color, borderRadius: '4px' });
    textDiv(sizeCard, `${seg.label}  ${seg.mib.toFixed(1)}`, lx + 24, ly, 390, 30, {
      fs: 22, weight: 500, font: '"Sans SC", "Mono"', color: '#1e293b', lh: 30,
    });
  });

  // 3 GB 建议预留存储刻度尺
  const divLine = h('div', 'abs', sizeCard);
  px(divLine, 28, 294, 830, 1);
  css(divLine, { background: '#e2e8f0' });

  textDiv(sizeCard, '建议设备预留可用存储空间', 28, 308, 360, 32, { fs: 24, weight: 700, color: '#0f1115' });
  pillTag(sizeCard, '3 GB', 754, 306, 104, 36, {
    dark: false, bg: '#2563eb', color: '#ffffff', border: '#2563eb', font: '"Inter"', fs: 23, radius: 10, shadow: false,
  });
  const ruler = h('div', 'abs', sizeCard);
  px(ruler, 28, 352, 830, 12);
  css(ruler, { background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' });
  const rulerFill = h('div', 'abs', ruler);
  px(rulerFill, 0, 0, 0, 12);
  css(rulerFill, { background: 'linear-gradient(90deg, #2563eb, #60a5fa)', borderRadius: '6px' });
  F((t) => {
    const u = ease.out3(clamp((t - t5) / 0.9));
    rulerFill.style.width = (u * 830).toFixed(1) + 'px';
  });

  // 卡片 2：大量读写文件性能劣化——双轨实时吞吐过程模型（不画虚构倍数）
  const ioCard = h('div', 'abs surf-light', world);
  px(ioCard, rX, 608, rW, 308);
  textDiv(ioCard, '大量文件读写：路径转换开销', 28, 22, 480, 34, { fs: 26, weight: 700, color: '#0f1115' });
  textDiv(ioCard, '装依赖 / 遍历大仓库', 610, 24, 248, 32, { fs: 22, color: '#525866', align: 'right' });

  // 双轨容器
  const track1 = h('div', 'abs surf-light-2', ioCard);
  px(track1, 28, 76, 830, 88);
  textDiv(track1, '原生直接读写', 18, 8, 200, 28, { fs: 22, weight: 600, color: '#15803d', lh: 28 });

  const track2 = h('div', 'abs surf-light-2', ioCard);
  px(track2, 28, 186, 830, 96);
  textDiv(track2, '经 PRoot 路径转换', 18, 8, 240, 28, { fs: 22, weight: 600, color: '#a16207', lh: 28 });

  // 实时文件块流（SVG 纯函数驱动，两端平滑淡入淡出）
  const ioSvg = svg('svg', { viewBox: '0 0 830 206', width: 830, height: 206, style: 'position:absolute;left:28px;top:76px;pointer-events:none' }, ioCard);
  // 轨道底线
  svg('line', { x1: 24, y1: 58, x2: 806, y2: 58, stroke: '#cbd5e1', 'stroke-width': 3 }, ioSvg);
  svg('line', { x1: 24, y1: 168, x2: 806, y2: 168, stroke: '#cbd5e1', 'stroke-width': 3 }, ioSvg);
  // PRoot 转换门
  svg('rect', { x: 358, y: 146, width: 114, height: 42, rx: 10, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 2 }, ioSvg);
  const gateTx = svg('text', { x: 415, y: 168, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#92400e', style: 'font: 700 18px "Mono"' }, ioSvg);
  gateTx.textContent = 'PRoot';

  const fastBlocks = Array.from({ length: 7 }, (_, i) => ({
    el: svg('rect', { x: 24, y: 47, width: 28, height: 22, rx: 5, fill: '#15803d' }, ioSvg),
    off: i / 7,
  }));
  const slowBlocks = Array.from({ length: 4 }, (_, i) => ({
    el: svg('rect', { x: 24, y: 157, width: 28, height: 22, rx: 5, fill: '#d97706' }, ioSvg),
    off: i / 4,
  }));

  F((t) => {
    for (const b of fastBlocks) {
      const u = ((t * 0.58 + b.off) % 1 + 1) % 1;
      b.el.setAttribute('x', (24 + u * 754).toFixed(1));
      b.el.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    }
    for (const b of slowBlocks) {
      const u = ((t * 0.22 + b.off) % 1 + 1) % 1;
      // 经过 PRoot 门（0.42–0.56）时明显减速停顿
      let pos = u;
      if (u > 0.36 && u < 0.62) pos = 0.36 + (u - 0.36) * 0.55;
      else if (u >= 0.62) pos = 0.503 + (u - 0.62) * 1.30;
      b.el.setAttribute('x', (24 + clamp(pos) * 754).toFixed(1));
      b.el.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    }
  });

  // 入场节奏
  fadeIn(bootPlate.wrap, c0 + 0.05, { y: 18, d: 0.55 });
  fadeIn(toolCard, t1, { y: 16, d: 0.5 });
  toolPills.forEach((p, i) => fadeIn(p, t1 + 0.1 + i * 0.15, { y: 10, d: 0.35 }));
  sfx('pop', t1 + 0.1, { g: 0.45, p: -0.35 });
  sfx('chime', t2 + 0.15, { g: 0.42, p: -0.35 });

  fadeIn(sizeCard, t3, { x: 24, y: 0, d: 0.55 });
  sfx('whoosh', t3, { g: 0.42, p: 0.35 });
  sfx('tick', t4, { g: 0.48, p: 0.35 });
  sfx('pop', t5, { g: 0.5, p: 0.35 });

  fadeIn(ioCard, t6 - 0.25, { y: 20, d: 0.5 });
  sfx('thud', t6, { g: 0.45, p: 0.35 });

  camDrift(cam, s, -22);
});
