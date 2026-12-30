// 应用级数据与备份：桌面长按卸载连应用数据一起消散；存储管理导出加密个人备份，升级/降级前先导出备份。
scene('more_data', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 22);

  // 左侧手机：Android 桌面与存储管理页
  const ph = phoneMockup(world, { x: 148, y: 90, w: 410, h: 830, name: '数据演示手机' });
  const sw = ph.w, sh = ph.h;
  const desk = h('div', 'abs', ph.screen);
  px(desk, 0, 0, sw, sh);
  css(desk, { backgroundColor: '#e8f0fc', backgroundImage: 'linear-gradient(170deg, #eef4ff 0%, #dbe7fb 100%)' });
  statusBar(desk, sw, { time: '10:45' });
  ['folder', 'globe', 'chat', 'monitor', 'gear', 'wifi', 'clock', 'search'].forEach((k, i) => {
    const r = i < 4 ? 0 : 1, c = i % 4;
    const tile = h('div', 'abs', desk);
    px(tile, 34 + c * 82, 110 + r * 106, 62, 62);
    css(tile, { background: '#ffffff', borderRadius: '17px', boxShadow: '0 4px 10px rgba(15,23,42,0.06)' });
    svgIcon(k, tile, 16, 16, 30, '#475569');
  });
  const dPos = { x: 126, y: 322 };
  const dshuCell = h('div', 'abs', desk);
  px(dshuCell, dPos.x - 10, dPos.y - 8, 92, 134);
  css(dshuCell, { background: 'transparent' });
  appIcon(dshuCell, 10, 0, 72, 18);
  textDiv(dshuCell, 'DSHU', 0, 78, 92, 34, { fs: 24, weight: 700, align: 'center', color: '#0f172a' });
  gestureBar(desk, sw, sh, false);

  const deskMenu = h('div', 'abs', ph.screen);
  px(deskMenu, 22, 164, 258, 142);
  css(deskMenu, { background: '#ffffff', borderRadius: '20px', border: '1px solid #cbd5e1', boxShadow: '0 16px 34px rgba(15,23,42,0.20)', zIndex: 30 });
  textDiv(deskMenu, '应用信息', 24, 14, 210, 48, { fs: 25, color: '#0f172a' });
  const unItem = h('div', 'abs', deskMenu);
  px(unItem, 10, 72, 238, 60);
  css(unItem, { background: '#fef2f2', borderRadius: '14px' });
  textDiv(unItem, '卸载', 14, 0, 120, 60, { fs: 26, weight: 700, color: '#b91c1c' });

  const emptySlot = h('div', 'abs', desk);
  px(emptySlot, dPos.x - 2, dPos.y, 76, 76);
  css(emptySlot, { border: '2px dashed #94a3b8', borderRadius: '20px' });

  // 存储管理页（d5 切入）
  const stPage = h('div', 'abs', ph.screen);
  px(stPage, 0, 0, sw, sh);
  css(stPage, { background: '#f4f6fb' });
  statusBar(stPage, sw, { time: '10:45' });
  svgIcon('arrowL', stPage, 24, 54, 30, '#1d4ed8', 2.4);
  textDiv(stPage, '存储管理', 68, 46, 260, 44, { fs: 29, weight: 800, color: '#0f172a' });
  const bkRowEls = [['个人备份', '加密 ZIP'], ['系统镜像', '.dshu'], ['应用更新', '稳定版']].map(([nm, tag], i) => {
    const r = h('div', 'abs', stPage);
    px(r, 20, 126 + i * 92, sw - 40, 78);
    css(r, { background: '#ffffff', borderRadius: '18px', border: '1.5px solid #e2e8f0' });
    textDiv(r, nm, 22, 0, 210, 78, { fs: 25, weight: 600, color: '#0f172a' });
    textDiv(r, tag, sw - 212, 0, 176, 78, { fs: 23, color: '#1d4ed8', align: 'right' });
    return r;
  });
  const expBtn = h('div', 'abs', stPage);
  px(expBtn, 20, 424, sw - 40, 80);
  css(expBtn, { background: '#2563eb', borderRadius: '20px' });
  textDiv(expBtn, '导出个人备份', 0, 8, sw - 40, 52, { fs: 26, weight: 700, align: 'center', color: '#ffffff' });
  const expBarBg = h('div', 'abs', expBtn); px(expBarBg, 24, 64, sw - 88, 6); css(expBarBg, { background: '#1e40af', borderRadius: '3px' });
  const expBarIn = h('div', 'abs', expBarBg); px(expBarIn, 0, 0, 0, 6); css(expBarIn, { background: '#93c5fd', borderRadius: '3px' });
  textDiv(stPage, '系统镜像与个人备份分开存放', 20, 536, sw - 40, 38, { fs: 23, color: '#475569', align: 'center' });

  const tLong = T('d3') + (T('d4') - T('d3')) * 0.55;
  const tUn = T('d4') - 0.12, tD5 = T('d5'), tD6 = T('d6');
  visWhen(dshuCell, (t) => t < tUn);
  visWhen(deskMenu, (t) => t >= tLong + 0.3 && t < tUn);
  visWhen(emptySlot, (t) => t >= tUn);
  visWhen(desk, (t) => t < tD5 - 0.05);
  visWhen(stPage, (t) => t >= tD5 - 0.05);

  touchDot(ph.screen, dPos.x + 26, dPos.y + 30, tLong, 34);
  touchDot(deskMenu, 90, 102, tUn - 0.22, 26);
  sfx('pop', tLong + 0.32, { p: -0.35, g: 0.6 });
  sfx('error', tUn + 0.06, { p: -0.3, g: 0.85 });

  F((t) => {
    const u = clamp((t - (tD5 + 0.6)) / 1.6);
    expBarIn.style.width = (ease.io3(u) * (sw - 88)).toFixed(1) + 'px';
    bkRowEls[0].style.borderColor = t >= tD5 + 0.4 ? '#2563eb' : '#e2e8f0';
  });
  sfx('pop', tD5 + 0.5, { p: -0.3, g: 0.6 });

  // ── 右侧阶段 1：应用级数据容器 vs 正常 Linux 系统目录 ──
  const RG1 = h('div', 'abs', world);
  px(RG1, 650, 0, 1180, 940);
  textDiv(RG1, '数据存放在哪里', 20, 122, 500, 46, { fs: 32, weight: 800, color: '#0f172a' });

  const appDataBox = h('div', 'abs', RG1);
  px(appDataBox, 20, 194, 530, 520);
  css(appDataBox, { background: '#eff6ff', border: '2.5px solid #93c5fd', borderRadius: '30px', boxShadow: '0 14px 30px rgba(15,23,42,0.06)' });
  pillTag(appDataBox, '应用级数据', 28, 24, 218, 54, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 26, radius: 27, shadow: false });
  textDiv(appDataBox, '装在应用自己的数据目录里', 28, 92, 470, 38, { fs: 24, color: '#334155' });
  [['folder', '项目文件'], ['chat', '对话记录'], ['gear', '偏好配置']].forEach(([ic, nm], i) => {
    const tile = h('div', 'abs', appDataBox);
    px(tile, 26 + i * 162, 158, 150, 220);
    css(tile, { background: '#ffffff', borderRadius: '22px', border: '1px solid #dbeafe' });
    svgIcon(ic, tile, 53, 30, 44, '#2563eb', 1.8);
    textDiv(tile, nm, 8, 114, 134, 40, { fs: 24, weight: 600, align: 'center', color: '#0f172a' });
  });
  pillTag(appDataBox, '沙盒归属应用', 28, 424, 250, 52, { bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 24, radius: 26, shadow: false });

  const sysBox = h('div', 'abs', RG1);
  px(sysBox, 596, 194, 554, 520);
  css(sysBox, { background: '#f0fdf4', border: '4px solid #15803d', borderRadius: '30px', boxShadow: 'inset 0 0 0 10px #dcfce7, 0 14px 30px rgba(15,23,42,0.06)' });
  pillTag(sysBox, '正常 Linux 系统', 30, 24, 280, 54, { bg: '#15803d', color: '#ffffff', border: '#15803d', fs: 26, radius: 27, shadow: false });
  textDiv(sysBox, '独立存放的系统目录', 30, 92, 480, 38, { fs: 24, color: '#14532d' });
  [['folder', 'usr 目录'], ['shield', '系统配置']].forEach(([ic, nm], i) => {
    const tile = h('div', 'abs', sysBox);
    px(tile, 34 + i * 248, 158, 228, 220);
    css(tile, { background: '#ffffff', borderRadius: '22px', border: '1.5px solid #bbf7d0' });
    svgIcon(ic, tile, 92, 30, 44, '#15803d', 1.8);
    textDiv(tile, nm, 16, 114, 196, 40, { fs: 25, weight: 600, align: 'center', color: '#0f172a' });
  });
  pillTag(sysBox, '独立系统层', 30, 424, 240, 52, { bg: '#dcfce7', color: '#14532d', border: '#15803d', fs: 24, radius: 26, shadow: false });

  const fragBar = h('div', 'abs', RG1);
  px(fragBar, 20, 746, 1130, 92);
  css(fragBar, { background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '24px' });
  const fragDot = h('div', 'abs', fragBar); px(fragDot, 28, 32, 28, 28); css(fragDot, { background: '#2563eb', borderRadius: '50%' });
  textDiv(fragBar, '应用级数据随应用安装包走', 72, 0, 520, 92, { fs: 26, weight: 600, color: '#1d4ed8' });
  textDiv(fragBar, '卸载即清空', 880, 0, 220, 92, { fs: 26, weight: 700, color: '#b91c1c', align: 'right' });

  visWhen(RG1, (t) => t < tD5 - 0.05);
  visWhen(appDataBox, (t) => t < tUn + 1.02);

  // 卸载消散：红化 + 渐隐（F 驱动 opacity）+ 沙粒飘散 + 轻震动
  F((t) => {
    const u = clamp((t - (tUn + 0.25)) / 0.75);
    appDataBox.style.opacity = (1 - u).toFixed(3);
    const red = t >= tUn + 0.05;
    appDataBox.style.backgroundColor = red ? '#fee2e2' : '#eff6ff';
    appDataBox.style.borderColor = red ? '#dc2626' : '#93c5fd';
    const shake = (t >= tUn - 0.4 && t < tUn) ? Math.sin(t * 90) * 5 : 0;
    appDataBox.style.transform = `translateX(${shake.toFixed(1)}px)`;
    fragDot.style.backgroundColor = t >= T('d3') ? '#dc2626' : '#2563eb';
  });

  const dustSvg = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;pointer-events:none' }, world);
  const dust = [];
  const rnd = seeded(42);
  for (let i = 0; i < 24; i++) {
    const sz = 9 + rnd() * 12;
    const r = svg('rect', { x: 0, y: 0, width: sz, height: sz, rx: 3, fill: i % 2 ? '#93c5fd' : '#fca5a5', opacity: 0 }, dustSvg);
    dust.push({ r, x0: 690 + rnd() * 460, y0: 700 + rnd() * 90, vx: (rnd() - 0.5) * 160, vy: -70 - rnd() * 110, delay: rnd() * 0.35 });
  }
  F((t) => {
    for (const p of dust) {
      const u = (t - (tUn + 1.02) - p.delay) / 1.25;
      if (u < 0 || u > 1) { p.r.setAttribute('opacity', '0'); continue; }
      p.r.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.9).toFixed(3));
      p.r.setAttribute('x', (p.x0 + p.vx * u).toFixed(1));
      p.r.setAttribute('y', (p.y0 + p.vy * u + 70 * u * u).toFixed(1));
    }
  });

  fadeIn(ph.outer, c0 + 0.1, { y: 24, d: 0.55 });
  fadeIn(RG1, c0 + 0.1, { y: 22, d: 0.55 });
  sfx('pop', c0 + 0.2, { p: 0.1, g: 0.55 });
  sfx('thud', tUn + 0.25, { p: 0.1, g: 0.6 });

  // ── 右侧阶段 2（d5–d6）：备份工具箱与升级/降级保护 ──
  const RG2 = h('div', 'abs', world);
  px(RG2, 650, 0, 1180, 940);

  const zipCard = h('div', 'abs', RG2);
  px(zipCard, 20, 126, 552, 348);
  css(zipCard, { background: '#ffffff', border: '2px solid #2563eb', borderRadius: '28px', boxShadow: '0 16px 34px rgba(15,23,42,0.09)' });
  textDiv(zipCard, '个人备份', 30, 22, 300, 46, { fs: 30, weight: 800, color: '#0f172a' });
  pillTag(zipCard, '.zip', 404, 22, 118, 48, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 25, font: '"Mono"', radius: 24, shadow: false });
  const zSvg = svg('svg', { viewBox: '0 0 120 120', width: 112, height: 112, style: 'position:absolute;left:32px;top:104px' }, zipCard);
  svg('rect', { x: 18, y: 12, width: 84, height: 96, rx: 14, fill: '#eff6ff', stroke: '#2563eb', 'stroke-width': 3.5 }, zSvg);
  for (let i = 0; i < 5; i++) svg('rect', { x: 55, y: 20 + i * 11, width: 10, height: 7, fill: '#2563eb' }, zSvg);
  svg('rect', { x: 48, y: 76, width: 24, height: 24, rx: 4, fill: '#1d4ed8' }, zSvg);
  textDiv(zipCard, '加密压缩包', 166, 116, 220, 38, { fs: 25, weight: 700, color: '#0f172a' });
  textDiv(zipCard, '项目 · 对话 · 配置', 166, 162, 330, 36, { fs: 23, color: '#475569' });
  pillTag(zipCard, '配独立恢复码', 30, 248, 250, 52, { bg: '#fef3c7', color: '#92400e', border: '#f59e0b', fs: 24, radius: 26, shadow: false });
  pillTag(zipCard, '内容加密', 296, 248, 190, 52, { bg: '#f0fdf4', color: '#15803d', border: '#15803d', fs: 24, radius: 26, shadow: false });

  const sysImgCard = h('div', 'abs', RG2);
  px(sysImgCard, 602, 126, 548, 348);
  css(sysImgCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.12)', borderRadius: '28px', boxShadow: '0 16px 34px rgba(15,23,42,0.07)' });
  textDiv(sysImgCard, '系统镜像', 30, 22, 300, 46, { fs: 30, weight: 800, color: '#0f172a' });
  pillTag(sysImgCard, '.dshu', 396, 22, 124, 48, { bg: '#f0fdf4', color: '#15803d', border: '#86efac', fs: 25, font: '"Mono"', radius: 24, shadow: false });
  const dSvg = svg('svg', { viewBox: '0 0 120 120', width: 112, height: 112, style: 'position:absolute;left:32px;top:104px' }, sysImgCard);
  svg('rect', { x: 14, y: 24, width: 92, height: 72, rx: 12, fill: '#f0fdf4', stroke: '#15803d', 'stroke-width': 3.5 }, dSvg);
  svg('path', { d: 'M26 76 H94', stroke: '#15803d', 'stroke-width': 4 }, dSvg);
  textDiv(sysImgCard, 'Fedora 系统箱', 166, 116, 320, 38, { fs: 25, weight: 700, color: '#0f172a' });
  textDiv(sysImgCard, '系统、软件包与系统配置', 166, 162, 360, 36, { fs: 23, color: '#475569' });
  textDiv(sysImgCard, '适合保留装好的环境', 30, 254, 460, 40, { fs: 24, color: '#334155' });

  const safeSlot = h('div', 'abs', RG2);
  px(safeSlot, 20, 504, 552, 336);
  css(safeSlot, { background: '#10151f', borderRadius: '28px' });
  textDiv(safeSlot, '安全存储', 28, 22, 140, 40, { fs: 25, weight: 700, color: '#e2e8f0' });
  textDiv(safeSlot, '备份文件与设备分开保管', 28, 272, 480, 36, { fs: 23, color: '#cbd5e1' });
  const slotBox = h('div', 'abs', safeSlot); px(slotBox, 36, 92, 480, 172); css(slotBox, { background: '#1e293b', border: '2px solid #38bdf8', borderRadius: '22px' });
  svgIcon('shield', slotBox, 24, 46, 76, '#38bdf8', 1.8);
  const slotState = pillTag(slotBox, '等待备份落入', 126, 56, 320, 58, { bg: '#334155', color: '#e2e8f0', border: '#475569', fs: 25, radius: 29, shadow: false });
  const flyingZip = pillTag(RG2, '.zip', 300, 440, 130, 52, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 24, font: '"Mono"', radius: 14, shadow: false });

  const warnCard = h('div', 'abs', RG2);
  px(warnCard, 602, 504, 548, 336);
  css(warnCard, { background: '#fffbeb', border: '2px solid #f59e0b', borderRadius: '28px' });
  textDiv(warnCard, '应用更新与系统切换', 30, 22, 480, 40, { fs: 26, weight: 700, color: '#0f172a' });
  const upSvg = svg('svg', { viewBox: '0 0 80 90', width: 72, height: 80, style: 'position:absolute;left:66px;top:92px' }, warnCard);
  svg('path', { d: 'M40 8 L68 42 H50 V80 H30 V42 H12 Z', fill: '#2563eb' }, upSvg);
  const dnSvg = svg('svg', { viewBox: '0 0 80 90', width: 72, height: 80, style: 'position:absolute;left:182px;top:92px' }, warnCard);
  svg('path', { d: 'M40 82 L12 48 H30 V10 H50 V48 H68 Z', fill: '#d97706' }, dnSvg);
  textDiv(warnCard, '升级', 54, 184, 96, 38, { fs: 25, weight: 600, align: 'center', color: '#1d4ed8' });
  textDiv(warnCard, '降级', 170, 184, 96, 38, { fs: 25, weight: 600, align: 'center', color: '#92400e' });
  textDiv(warnCard, '存储格式变化时', 292, 104, 224, 38, { fs: 24, color: '#334155' });
  textDiv(warnCard, '先留好底再动手', 292, 152, 224, 38, { fs: 24, color: '#334155' });
  const warnBanner = h('div', 'abs', warnCard);
  px(warnBanner, 26, 250, 496, 64);
  css(warnBanner, { background: '#b45309', borderRadius: '18px' });
  svgIcon('shield', warnBanner, 18, 15, 34, '#ffffff', 2);
  textDiv(warnBanner, '大操作前先导出备份', 64, 0, 410, 64, { fs: 27, weight: 800, color: '#ffffff' });

  visWhen(RG2, (t) => t >= tD5 - 0.05);
  visWhen(warnBanner, (t) => t >= tD6 + 0.35);

  // d5 数据小块飞入 ZIP 卡（SVG 图形，避开文字层）
  const flySvg = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;pointer-events:none' }, world);
  const flyers = [0, 1, 2].map((i) => {
    const rc = svg('rect', { x: 0, y: 0, width: 36, height: 36, rx: 9, fill: ['#2563eb', '#15803d', '#a16207'][i] }, flySvg);
    return { r: rc, x0: 680 + i * 62, t0: tD5 + 0.3 + i * 0.2 };
  });
  F((t) => {
    for (const f of flyers) {
      const u = clamp((t - f.t0) / 0.75);
      const vis = t >= f.t0 && t < f.t0 + 1.05;
      f.r.setAttribute('opacity', vis ? '1' : '0');
      f.r.setAttribute('x', lerp(f.x0, 714, ease.io3(u)).toFixed(1));
      f.r.setAttribute('y', lerp(500, 246, ease.io3(u)).toFixed(1));
    }
    // flyingZip 从 ZIP 卡落入安全卡槽上沿（避开文字通道）
    const u = ease.io3(clamp((t - tD6) / 0.95));
    flyingZip.style.top = lerp(440, 540, u).toFixed(1) + 'px';
    slotState.textContent = t >= tD6 + 0.95 ? '个人备份已就位' : '等待备份落入';
    slotState.style.backgroundColor = t >= tD6 + 0.95 ? '#14532d' : '#334155';
    const a = Math.sin(Math.max(0, t - tD6) * 2.2) * 8;
    upSvg.style.transform = `translateY(${a.toFixed(2)}px)`;
    dnSvg.style.transform = `translateY(${(-a).toFixed(2)}px)`;
  });

  sfx('pop', tD5 + 1.05, { p: 0.05, g: 0.65 });
  sfx('tick', tD5 + 1.4, { p: 0.2, g: 0.5 });
  sfx('whoosh', tD6, { g: 0.35, p: 0.05 });
  sfx('thud', tD6 + 0.9, { g: 0.55, p: 0.05 });
  sfx('chime', tD6 + 1.1, { p: 0.3, g: 0.6 });
});
