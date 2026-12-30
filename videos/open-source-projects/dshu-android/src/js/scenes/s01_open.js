// 开场：安卓 README 浅蓝灰摄影棚 + 立放手机，DSHU 图标安装进桌面并点亮真实首页，版本铭牌与探索路线。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, -28);

  const ov = overlay(world);

  // 左侧品牌与发布标题
  brandLockup(world, 136, 124, 1.0, false, false);
  const bar1 = h('div', 'abs', world);
  px(bar1, 138, 250, 88, 8);
  css(bar1, { background: '#2563eb', borderRadius: '4px', transformOrigin: '0 50%' });
  const t1 = textDiv(world, '现已支持', 132, 274, 640, 116, { fs: 92, weight: 900, color: '#0f172a', lh: 116 });
  const t2 = textDiv(world, 'Android', 128, 392, 740, 142, { fs: 118, weight: 900, color: '#1d4ed8', font: '"Inter", "Sans SC"', lh: 142 });

  const verPill = pillTag(world, '版本 2026.12.30.0', 136, 574, 368, 60, { bg: '#ffffff', color: '#0f172a', border: 'rgba(37,99,235,0.28)', fs: 27, font: '"Mono", "Sans SC"', radius: 30 });
  const spec1 = pillTag(world, '内置 Fedora 45', 136, 658, 246, 54, { bg: '#ffffff', color: '#15803d', border: 'rgba(21,128,61,0.25)', fs: 25, radius: 27 });
  const spec2 = pillTag(world, '免 Root', 398, 658, 160, 54, { bg: '#ffffff', color: '#1d4ed8', border: 'rgba(37,99,235,0.25)', fs: 25, radius: 27 });

  fromTo(bar1, c0, { scaleX: 0 }, { scaleX: 1, duration: 0.55, ease: 'power3.out' });
  fadeIn(t1, T('o1') - 0.1, { y: 34, d: 0.6 });
  sfx('whoosh', T('o1') - 0.1, { g: 0.4, p: -0.3 });
  fadeIn(t2, T('o1') + 0.45, { y: 40, d: 0.65 });
  sfx('thud', T('o1') + 0.5, { g: 0.7, p: -0.2 });
  slide(verPill, T('o2'), { y: 28, d: 0.5 });
  sfx('pop', T('o2') + 0.06, { p: -0.3, g: 0.7 });
  slide(spec1, T('o3') + 0.2, { x: -30, d: 0.45 });
  slide(spec2, T('o3') + 0.36, { x: -30, d: 0.45 });
  sfx('tick', T('o3') + 0.22, { p: -0.3, g: 0.6 });
  sfx('tick', T('o3') + 0.38, { p: -0.3, g: 0.6 });

  // 右侧立放手机：先是 Android 桌面沙盒网格，安装 DSHU 后切到官方首页截图
  const ph = phoneMockup(world, { x: 1070, y: 86, w: 398, h: 834, cam: false, name: '开场手机' });
  const sw = ph.w, sh = ph.h;
  const lLauncher = h('div', 'abs', ph.screen);
  px(lLauncher, 0, 0, sw, sh);
  css(lLauncher, { backgroundColor: '#eaf1fc', backgroundImage: 'linear-gradient(170deg, #f6f9fe 0%, #e6eefb 100%)' });
  statusBar(lLauncher, sw, { time: '10:45' });

  const gridKinds = ['folder', 'globe', 'chat', 'monitor', 'gear', 'wifi', 'clock', 'code'];
  const iconCols = ['#e0ecff', '#dcfce7', '#fef3c7', '#fce7f3', '#e0e7ff', '#cffafe', '#fef9c3', '#ede9fe'];
  const iconColors = ['#1d4ed8', '#15803d', '#a16207', '#be185d', '#4338ca', '#0e7490', '#854d0e', '#6d28d9'];
  const iconSz = 60, cell = 104, gap = cell - iconSz;
  const gx = (sw - (3 * iconSz + 2 * gap)) / 2, gy = 128;
  let gi = 0;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (r === 1 && c === 1) continue;
      const tile = h('div', 'abs', lLauncher);
      px(tile, gx + c * cell, gy + r * cell, iconSz, iconSz);
      css(tile, { background: iconCols[gi], borderRadius: '16px', boxShadow: '0 4px 10px rgba(15,23,42,0.06)' });
      svgIcon(gridKinds[gi], tile, 15, 15, 30, iconColors[gi], 1.9);
      gi++;
    }
  }
  gestureBar(lLauncher, sw, sh, false);

  const slotCX = sw / 2, slotCY = gy + cell + iconSz / 2;
  const inSlot = appIcon(lLauncher, slotCX - 30, slotCY - 30, 60, 15);
  const slotLabel = textDiv(lLauncher, 'DSHU', slotCX - 60, slotCY + 34, 120, 30, { fs: 23, weight: 600, align: 'center', color: '#0f172a' });
  fadeIn(inSlot, T('o2') + 1.3, { y: 8, d: 0.2 });
  fadeIn(slotLabel, T('o2') + 1.36, { y: 6, d: 0.2 });

  const lApp = h('div', 'abs', ph.screen);
  px(lApp, 0, 0, sw, sh);
  css(lApp, { background: '#ffffff' });
  cropImg('homePortrait', lApp, 0, 0, sw, sh);

  // 从上方落下的 DSHU 安装包图标（世界坐标）
  const slotWorldX = 1070 + 11 + slotCX, slotWorldY = 86 + 11 + slotCY;
  const fly = appIcon(world, slotWorldX - 34, 24, 68, 17);
  css(fly, { boxShadow: '0 18px 30px rgba(15,23,42,0.25)' });
  const tDrop = T('o2') + 0.55, tLand = tDrop + 0.72;
  fromTo(fly, tDrop, { top: '24px', opacity: 0 }, { top: (slotWorldY - 34) + 'px', opacity: 1, duration: 0.72, ease: 'bounce.out' });
  sfx('riser', tDrop - 0.2, { g: 0.35, p: 0.2 });
  touchDot(world, slotWorldX, slotWorldY, tLand + 0.03, 44);
  sfx('thud', tLand, { g: 0.8, p: 0.2 });
  vanish(fly, tLand + 0.1);
  sfx('pop', tLand + 0.14, { p: 0.2, g: 0.7 });

  const tLaunch = T('o3');
  swapBody(lLauncher, lApp, tLaunch, 0.28);
  sfx('blip', tLaunch + 0.2, { p: 0.2, g: 0.7 });
  sfx('chime', tLaunch + 0.65, { p: 0.2, g: 0.65 });

  // o4–o5：手机前移一点，背景展开探索路线的坐标光点与延伸轨迹
  fromTo(ph.outer, T('o4'), { x: 0, y: 0 }, { x: -42, y: -16, duration: 1.2, ease: 'power3.inOut' });
  const route = path(ov, 'M 770 810 C 960 730, 1290 850, 1735 330', '#2563eb', { w: 3, arrow: true, opacity: 0.55 });
  draw(route, T('o4') + 0.1, Math.max(0.8, Tend('o5') - T('o4') - 0.5));
  const nodes = [[845, 778], [1135, 776], [1475, 648], [1735, 330]].map(([nx, ny]) => {
    return svg('circle', { cx: nx, cy: ny, r: 0, fill: '#ffffff', stroke: '#2563eb', 'stroke-width': 4 }, ov);
  });
  nodes.forEach((c, i) => {
    const tt = T('o4') + 0.2 + i * 0.28;
    fromTo(c, tt, { attr: { r: 0 }, autoAlpha: 0 }, { attr: { r: 13 }, autoAlpha: 1, duration: 0.45, ease: 'back.out(2)' });
  });
  const spark = svg('circle', { r: 7, fill: '#0ea5e9', opacity: 0 }, ov);
  const routeLen = route.getTotalLength();
  F((t) => {
    const t0 = T('o4') + 0.4, span = Math.max(2, Tend('o5') - t0);
    const u = clamp((t - t0) / span);
    const pt = route.getPointAtLength(u * routeLen);
    spark.setAttribute('cx', pt.x); spark.setAttribute('cy', pt.y);
    spark.setAttribute('opacity', t < t0 ? '0' : Math.sin(u * Math.PI).toFixed(3));
  });
});
