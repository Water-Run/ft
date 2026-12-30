// 体积与性能代价：官方首启离线安装界面 + 实测 APK 载荷比例条 + 3 GB 存储刻度 + PRoot 文件读写转换开销模型。
scene('cost', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 22);

  const D = window.DSHU_DATA;

  // 左侧平板实拍：嵌官方首启界面截图（内屏裁切），叠加实时进度数字卡
  const tb = tabletMockup(world, { x: 92, y: 152, w: 892, h: 600, name: '首启离线安装平板' });
  cropImg('bootScreen', tb.screen, 0, 0, tb.w, tb.h);
  fadeIn(tb.outer, c0 + 0.1, { y: 24, d: 0.6 });

  const liveCard = h('div', 'abs', tb.screen);
  px(liveCard, tb.w / 2 - 290, tb.h - 246, 580, 206);
  css(liveCard, { background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '24px', boxShadow: '0 12px 28px rgba(15,23,42,0.10)' });
  const pctText = textDiv(liveCard, '0%', 28, 20, 160, 56, { fs: 44, weight: 800, color: '#0f172a', font: '"Inter"', lh: 56 });
  textDiv(liveCard, '离线工具链展开', 204, 28, 340, 42, { fs: 26, weight: 700, color: '#0f172a' });
  const pTrack = h('div', 'abs', liveCard);
  px(pTrack, 28, 106, 524, 16);
  css(pTrack, { background: '#e2e8f0', borderRadius: '8px' });
  const pFill = h('div', 'abs', pTrack);
  px(pFill, 0, 0, 524, 16);
  css(pFill, { background: '#2563eb', borderRadius: '8px', transformOrigin: '0 50%' });
  textDiv(liveCard, '首启离线安装 · 约 2–5 分钟', 28, 136, 524, 36, { fs: 23, color: '#334155', align: 'center' });

  const tP1 = T('p1'), tP2End = Tend('p2');
  let lastPct = -1;
  F((t) => {
    const u = clamp((t - (tP1 - 0.1)) / Math.max(1, tP2End - tP1));
    const eased = ease.out3(u);
    pFill.style.transform = `scaleX(${eased.toFixed(4)})`;
    const v = Math.round(eased * 100);
    if (v !== lastPct) { pctText.textContent = v + '%'; lastPct = v; }
  });
  sfx('tick', tP1 + 0.2, { g: 0.5, p: -0.3 });

  const offlineOk = pillTag(world, '离线展开完成', 330, 786, 420, 62, { bg: '#15803d', color: '#ffffff', border: '#15803d', fs: 28, radius: 31 });
  fadeIn(offlineOk, T('p2'), { d: 0.4 });
  sfx('chime', T('p2') + 0.15, { p: -0.3, g: 0.75 });

  // 右侧：APK 组成与工具链
  textDiv(world, 'DSHU for Android', 1050, 92, 480, 46, { fs: 34, weight: 800, color: '#0f172a', font: '"Inter"' });
  const sizePill = pillTag(world, '实测 ' + D.apkMiB.toFixed(1) + ' MiB', 1546, 86, 280, 54, { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', fs: 25, font: '"Mono", "Sans SC"', radius: 27 });
  fadeIn(sizePill, tP1 + 0.3, { x: 20, y: 0 });

  ['Node', 'Python', 'GCC', 'Git', 'Neovim'].forEach((nm, i) => {
    const w = i === 4 ? 146 : 132;
    const p = pillTag(world, nm, 1050 + i * 148, 164, w, 50, { bg: '#ffffff', color: '#0f172a', border: '#cbd5e1', fs: 24, font: '"Inter"', radius: 14 });
    fromTo(p, tP1 - 0.05 + i * 0.16, { autoAlpha: 0, y: -46 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)' });
    sfx('tick', tP1 + 0.02 + i * 0.16, { p: 0.1 + i * 0.04, g: 0.45 });
  });

  // 按真实字节占比分段的 APK 包裹剖面条
  const barX = 1050, barY = 252, barW = 776, barH = 66;
  const barBg = h('div', 'abs', world);
  px(barBg, barX, barY, barW, barH);
  css(barBg, { background: '#e2e8f0', borderRadius: '16px', overflow: 'hidden', boxShadow: 'inset 0 0 0 1.5px rgba(15,23,42,0.08)' });
  let bx = barX;
  D.segments.forEach((seg, i) => {
    const sw = (barW * seg.pct) / 100;
    const segEl = h('div', 'abs', world);
    px(segEl, bx, barY, 0, barH);
    css(segEl, { background: seg.color });
    fromTo(segEl, tP1 + 0.35 + i * 0.14, { width: '0px' }, { width: sw.toFixed(2) + 'px', duration: 0.65, ease: 'power3.out' });
    bx += sw;
  });

  // 图例两列：包名 + 实测 MiB
  const legGroup = h('div', 'abs', world);
  px(legGroup, 1050, 350, 780, 180);
  textDiv(legGroup, '载荷大小单位：MiB', 540, 0, 236, 32, { fs: 23, weight: 500, color: '#475569', align: 'right' });
  D.segments.slice(0, 5).forEach((seg, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const lx = col * 396, ly = 32 + row * 46;
    const swatch = h('div', 'abs', legGroup);
    px(swatch, lx, ly + 11, 22, 22);
    css(swatch, { background: seg.color, borderRadius: '6px' });
    const label = seg.name === 'packages.zip' ? 'RPM 工具链包' : seg.name;
    textDiv(legGroup, `${label}  ${seg.mib.toFixed(1)}`, lx + 34, ly, 352, 44, { fs: 23, weight: 500, color: '#1e293b', font: '"Mono", "Sans SC"' });
  });
  fadeIn(legGroup, tP1 + 0.8, { y: 14, d: 0.45 });

  // 3 GB 存储空间刻度尺（p3 进场，p5 推进）
  const storageGroup = h('div', 'abs', world);
  px(storageGroup, 1050, 548, 780, 330);
  textDiv(storageGroup, '建议预留可用存储空间', 0, 0, 460, 38, { fs: 26, weight: 700, color: '#0f172a' });
  pillTag(storageGroup, '3 GB', 620, -8, 152, 54, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 30, font: '"Inter"', radius: 27 });
  const rulerBg = h('div', 'abs', storageGroup);
  px(rulerBg, 0, 68, 772, 52);
  css(rulerBg, { background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '14px', overflow: 'hidden' });
  const rulerFill = h('div', 'abs', rulerBg);
  px(rulerFill, 0, 0, 0, 52);
  css(rulerFill, { background: '#2563eb' });
  const tickPos = [{ x: 8, w: 50, al: 'left' }, { x: 222, w: 90, al: 'center' }, { x: 476, w: 90, al: 'center' }, { x: 674, w: 90, al: 'right' }];
  ['0', '1 GB', '2 GB', '3 GB'].forEach((t, i) => {
    const tp = tickPos[i];
    textDiv(storageGroup, t, tp.x, 128, tp.w, 34, { fs: 23, color: '#475569', font: '"Inter"', align: tp.al });
    const tick = h('div', 'abs', storageGroup);
    px(tick, [8, 258, 512, 764][i], 56, 3, 12);
    css(tick, { background: '#64748b' });
  });
  textDiv(storageGroup, '安装包与首启展开后的空间占用', 0, 184, 720, 38, { fs: 24, color: '#334155' });
  fromTo(rulerFill, T('p5') - 0.1, { width: '0px' }, { width: '505px', duration: 1.2, ease: 'power3.inOut', immediateRender: false });
  sfx('tick', T('p5') + 0.1, { p: 0.3 });
  sfx('pop', T('p5') + 1.0, { p: 0.3 });
  fadeIn(storageGroup, T('p3') + 0.15, { y: 18, d: 0.5 });

  // p6：文件读写经过 PRoot 转换门的排队模型
  const ioPanel = h('div', 'abs', world);
  px(ioPanel, 1050, 350, 776, 560);
  css(ioPanel, { background: '#ffffff', borderRadius: '26px', border: '1.5px solid rgba(15,23,42,0.10)', boxShadow: '0 16px 34px rgba(15,23,42,0.08)' });
  textDiv(ioPanel, '文件读写路径对比', 26, 20, 720, 40, { fs: 26, weight: 700, color: '#0f172a' });

  const lane1 = h('div', 'abs', ioPanel);
  px(lane1, 24, 86, 728, 206);
  css(lane1, { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '20px' });
  textDiv(lane1, '经过 PRoot', 22, 14, 220, 36, { fs: 25, weight: 700, color: '#1d4ed8' });
  const gate = h('div', 'abs', lane1);
  px(gate, 426, 66, 20, 116);
  css(gate, { background: '#2563eb', borderRadius: '6px' });
  textDiv(lane1, '系统调用转换', 520, 16, 192, 34, { fs: 23, weight: 600, color: '#1d4ed8', align: 'right' });
  const qBlocks = [];
  for (let i = 0; i < 16; i++) {
    const b = h('div', 'abs', lane1);
    px(b, 20, 72, 24, 24);
    css(b, { background: i % 2 ? '#60a5fa' : '#2563eb', borderRadius: '6px' });
    qBlocks.push(b);
  }

  const lane2 = h('div', 'abs', ioPanel);
  px(lane2, 24, 312, 728, 204);
  css(lane2, { background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: '20px' });
  textDiv(lane2, '对照：直接读写', 22, 16, 380, 36, { fs: 25, weight: 700, color: '#15803d' });
  textDiv(lane2, '无转换门', 556, 16, 156, 34, { fs: 23, color: '#15803d', align: 'right' });
  const fBlocks = [];
  for (let i = 0; i < 12; i++) {
    const b = h('div', 'abs', lane2);
    px(b, 20, 88, 24, 24);
    css(b, { background: '#15803d', borderRadius: '6px' });
    fBlocks.push(b);
  }

  const tP6 = T('p6');
  fadeOut(legGroup, tP6 - 0.32, { d: 0.26 });
  fadeOut(storageGroup, tP6 - 0.28, { d: 0.26 });
  vanish(legGroup, tP6 - 0.02);
  vanish(storageGroup, tP6 - 0.02);
  fromTo(ioPanel, tP6 + 0.02, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
  sfx('riser', tP6 - 0.3, { g: 0.45, p: 0.2 });

  F((t) => {
    const dt = Math.max(0, t - tP6);
    qBlocks.forEach((b, i) => {
      const u = t < tP6 - 0.2 ? 0 : ((dt * 0.42 + i / 16) % 1 + 1) % 1;
      let x;
      if (u < 0.35) x = lerp(22, 320 - (i % 4) * 22, u / 0.35);
      else if (u < 0.68) x = lerp(320 - (i % 4) * 22, 392 - (i % 4) * 28, (u - 0.35) / 0.33);
      else x = lerp(458, 690, (u - 0.68) / 0.32);
      b.style.left = x.toFixed(1) + 'px';
      b.style.top = (72 + (i % 4) * 28) + 'px';
      b.style.opacity = t < tP6 - 0.2 ? '0' : Math.min(1, u * 10, (1 - u) * 10).toFixed(2);
    });
    fBlocks.forEach((b, i) => {
      const u = t < tP6 - 0.2 ? 0 : ((dt * 0.95 + i / 12) % 1 + 1) % 1;
      b.style.left = lerp(26, 680, u).toFixed(1) + 'px';
      b.style.top = (86 + (i % 3) * 32) + 'px';
      b.style.opacity = t < tP6 - 0.2 ? '0' : Math.min(1, u * 10, (1 - u) * 10).toFixed(2);
    });
  });
});
