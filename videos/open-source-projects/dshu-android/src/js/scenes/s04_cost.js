// 场景 04：离线工具链与体积性能代价（Porcelain Studio 亮调摄影棚）
// 左：CNC 旗舰平板实机实时运行 360° 墨滴首启展开动画（0% → 87% → 100%，彻底告别静态贴图！）+ 预打包工具链；
// 右：APK 实测字节分布动画条 + 3 GB 存储标尺 + PRoot 双轨文件读写阻塞过程实时模拟。
scene('cost', ({ root, s, c0 }) => {
  const world = h('div', 'world on-light stage-3d', root);
  const cam = makeCamera(world);
  const D = window.DSHU_DATA;

  const t1 = T('p1'), t2 = T('p2'), t3 = T('p3'), t4 = T('p4'), t5 = T('p5'), t6 = T('p6');

  // ── 左侧：CNC 阳极氧化亮色平板，屏幕实时运行像素级 360° 墨滴首启展开动画！──
  const bootTab = tabletMockup(world, { x: 84, y: 92, w: 826, h: 542, dark: false, radius: 28, bezel: 12, name: '首启离线工具链动态平板', sweepT0: c0 });
  const inkUI = dshuInkBootUI(bootTab.screen, bootTab.w, bootTab.h, { dark: false });
  studioFloat3D(bootTab.outer, c0, s.end, { ry0: 1.5, ry1: -1.4, rx0: 0.7, rx1: -0.4, dy: 3, freq: 0.25 });

  F((t) => {
    const pctU = ease.out3(clamp((t - c0) / Math.max(1.5, t3 - c0 + 0.8)));
    inkUI.update(t - s.start, pctU);
  });

  // 平板下方：预打包工具链（带弹性逐一弹出与底部实时展开条）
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
    return pillTag(toolCard, nm, 28 + col * (pw + gx), 78 + row * 56, pw, 44, {
      dark: false, bg: '#f4f6fa', color: '#0f1115', border: '#dce3ee', font: '"Mono", "Sans SC"', fs: 22, radius: 10, shadow: false,
    });
  });

  const progBg = h('div', 'abs', toolCard);
  px(progBg, 28, 204, 664, 14);
  css(progBg, { background: '#e2e8f0', borderRadius: '7px', overflow: 'hidden' });
  const progFill = h('div', 'abs', progBg);
  px(progFill, 0, 0, 0, 14);
  css(progFill, { background: 'linear-gradient(90deg, #2563eb, #15803d)', borderRadius: '7px' });
  const progPct = textDiv(toolCard, '0%', 706, 193, 92, 34, { fs: 24, weight: 700, font: '"Inter"', color: '#15803d', align: 'right', lh: 34 });

  F((t) => {
    const u = ease.out3(clamp((t - c0) / Math.max(1.5, t3 - c0 + 0.8)));
    progFill.style.width = (u * 664).toFixed(1) + 'px';
    progPct.textContent = Math.round(u * 100) + '%';
    const doneIdx = Math.floor(u * tools.length);
    toolPills.forEach((p, i) => {
      const ok = i < doneIdx;
      p.style.borderColor = ok ? '#93c5fd' : '#dce3ee';
      p.style.background = ok ? '#eff6ff' : '#f4f6fa';
    });
  });

  // ── 右侧：体积实测分布 + 3 GB 存储刻度 + 双轨文件 I/O 过程演示 ──
  const rX = 950, rW = 886;
  sceneHeader(world, '01 · FOOTPRINT & TRADEOFFS', '开箱即用的代价：包体体积与文件读写开销', rX, 78, rW, false);

  const sizeCard = h('div', 'abs surf-light', world);
  px(sizeCard, rX, 194, rW, 386);
  textDiv(sizeCard, 'DSHU for Android 安装包组成', 28, 22, 490, 36, { fs: 27, weight: 700, color: '#0f1115' });
  const apkChip = pillTag(sizeCard, `实测 ${D.apkMiB.toFixed(1)} MiB`, 634, 20, 224, 40, {
    dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#93c5fd', font: '"Mono", "Sans SC"', fs: 23, radius: 12, shadow: false,
  });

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
    const u = springU(clamp((t - t4) / 1.15));
    let cx = 0;
    for (const seg of segEls) {
      const w = seg.targetW * clamp(u, 0, 1);
      seg.el.style.left = cx.toFixed(1) + 'px';
      seg.el.style.width = w.toFixed(1) + 'px';
      cx += w;
    }
    const mibNow = D.apkMiB * clamp(u, 0, 1);
    apkChip.textContent = t < t4 ? '统计载荷…' : `实测 ${mibNow.toFixed(1)} MiB`;
  });

  textDiv(sizeCard, '载荷大小（单位：MiB，候选 APK 实测）', 28, 134, 580, 28, { fs: 22, color: '#525866', lh: 28 });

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

  const divLine = h('div', 'abs', sizeCard);
  px(divLine, 28, 294, 830, 1);
  css(divLine, { background: '#e2e8f0' });

  textDiv(sizeCard, '建议设备预留可用存储空间', 28, 308, 360, 32, { fs: 24, weight: 700, color: '#0f1115' });
  const gbBadge = pillTag(sizeCard, '3 GB', 754, 306, 104, 36, {
    dark: false, bg: '#2563eb', color: '#ffffff', border: '#2563eb', font: '"Inter"', fs: 23, radius: 10, shadow: false,
  });
  const ruler = h('div', 'abs', sizeCard);
  px(ruler, 28, 352, 830, 12);
  css(ruler, { background: '#e2e8f0', borderRadius: '6px', overflow: 'hidden' });
  const rulerFill = h('div', 'abs', ruler);
  px(rulerFill, 0, 0, 0, 12);
  css(rulerFill, { background: 'linear-gradient(90deg, #2563eb, #60a5fa)', borderRadius: '6px' });
  F((t) => {
    const u = ease.out3(clamp((t - t5) / 0.95));
    rulerFill.style.width = (u * 830).toFixed(1) + 'px';
  });

  // 卡片 2：大量读写文件性能劣化——双轨实时吞吐与 PRoot 路径截获过程模型
  const ioCard = h('div', 'abs surf-light', world);
  px(ioCard, rX, 608, rW, 308);
  textDiv(ioCard, '大量文件读写：路径转换开销', 28, 22, 480, 34, { fs: 26, weight: 700, color: '#0f1115' });
  textDiv(ioCard, '装依赖 / 遍历大仓库', 610, 24, 248, 32, { fs: 22, color: '#525866', align: 'right' });

  const track1 = h('div', 'abs surf-light-2', ioCard);
  px(track1, 28, 76, 830, 88);
  textDiv(track1, '原生直接读写', 18, 8, 200, 28, { fs: 22, weight: 600, color: '#15803d', lh: 28 });

  const track2 = h('div', 'abs surf-light-2', ioCard);
  px(track2, 28, 186, 830, 96);
  textDiv(track2, '经 PRoot 路径转换', 18, 8, 240, 28, { fs: 22, weight: 600, color: '#a16207', lh: 28 });

  const ioSvg = svg('svg', { viewBox: '0 0 830 206', width: 830, height: 206, style: 'position:absolute;left:28px;top:76px;pointer-events:none' }, ioCard);
  svg('line', { x1: 24, y1: 58, x2: 806, y2: 58, stroke: '#cbd5e1', 'stroke-width': 3 }, ioSvg);
  svg('line', { x1: 24, y1: 168, x2: 806, y2: 168, stroke: '#cbd5e1', 'stroke-width': 3 }, ioSvg);
  const gateRect = svg('rect', { x: 350, y: 144, width: 130, height: 46, rx: 10, fill: '#fef3c7', stroke: '#d97706', 'stroke-width': 2.2 }, ioSvg);
  svg('text', { x: 415, y: 168, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#92400e', style: 'font: 700 18px "Mono"' }, ioSvg).textContent = 'PRoot 拦截';

  const fastBlocks = Array.from({ length: 8 }, (_, i) => ({
    el: svg('rect', { x: 24, y: 47, width: 28, height: 22, rx: 5, fill: '#15803d' }, ioSvg),
    off: i / 8,
  }));
  const slowBlocks = Array.from({ length: 5 }, (_, i) => ({
    el: svg('rect', { x: 24, y: 157, width: 28, height: 22, rx: 5, fill: '#d97706' }, ioSvg),
    off: i / 5,
  }));

  F((t) => {
    let inGate = false;
    for (const b of fastBlocks) {
      const u = ((t * 0.64 + b.off) % 1 + 1) % 1;
      b.el.setAttribute('x', (24 + u * 754).toFixed(1));
      b.el.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    }
    for (const b of slowBlocks) {
      const u = ((t * 0.24 + b.off) % 1 + 1) % 1;
      let pos = u;
      if (u > 0.34 && u < 0.66) { pos = 0.34 + (u - 0.34) * 0.48; inGate = true; }
      else if (u >= 0.66) pos = 0.494 + (u - 0.66) * 1.48;
      b.el.setAttribute('x', (24 + clamp(pos) * 754).toFixed(1));
      b.el.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    }
    gateRect.setAttribute('fill', inGate ? '#fde68a' : '#fef3c7');
  });

  fadeIn(bootTab.outer, c0 + 0.05, { y: 18, d: 0.55 });
  fadeIn(toolCard, t1, { y: 16, d: 0.48 });
  toolPills.forEach((p, i) => fadeIn(p, t1 + 0.08 + i * 0.14, { y: 10, s: 0.92, d: 0.35, ease: 'back.out(1.8)' }));
  sfx('pop', t1 + 0.1, { g: 0.45, p: -0.35 });
  sfx('chime', t2 + 0.15, { g: 0.42, p: -0.35 });

  fadeIn(sizeCard, t3, { x: 24, y: 0, d: 0.52 });
  fadeIn(gbBadge, t5, { s: 0.85, y: 0, d: 0.38, ease: 'back.out(2)' });
  sfx('whoosh', t3, { g: 0.42, p: 0.35 });
  sfx('tick', t4, { g: 0.48, p: 0.35 });
  sfx('pop', t5, { g: 0.5, p: 0.35 });

  fadeIn(ioCard, t6 - 0.25, { y: 20, d: 0.48 });
  sfx('thud', t6, { g: 0.45, p: 0.35 });

  camDrift(cam, s, -22);
});
