// 场景 06：03 三套 UI 设计（Porcelain Studio 亮调摄影棚）
// 第一幕（u1–u4）：官方 form-factors-home.webp 三形态实拍同台 + 单一弹性形变聚焦框平滑游走 + 3D 平板接磁吸键盘焦点展现！
// 第二幕（u5–u8）：像素级 DSHU 亮色手机实机（精确对齐 form-factors-home.webp，含方形圆角随问/旁问/目标图标按钮）+ 触控指针按压回弹 + 底部面板丝滑滑升 + 主草稿无损保护！
scene('ui', ({ root, s, c0 }) => {
  const world = h('div', 'world on-light stage-3d', root);
  const cam = makeCamera(world);

  const t1 = T('u1'), t2 = T('u2'), t3 = T('u3'), t4 = T('u4');
  const t5 = T('u5'), t6 = T('u6'), t7 = T('u7'), t8 = T('u8');

  // ============================================================================
  // 第一幕（u1–u4）：三套自适应 UI 官方实拍同台 + 弹性形变聚焦框 + 3D 磁吸键盘平板
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  sceneHeader(act1, '03 · THREE ADAPTIVE UIs', '三套自适应 UI：随窗口尺寸与外设自动切换', 100, 42, 1720, false);

  const ffPlate = studioPlate('media/form-factors-home.webp', act1, 100, 162, 1240, 739, {
    seamless: true, radius: 22, name: '手机竖屏平板横屏三形态实拍',
  });
  sweepSheen(ffPlate.wrap, 1240, 739, c0 + 0.4, 5.2, { radius: 22, alpha: 0.20, z: 18 });

  // 单一弹性形变聚焦框：在「手机竖屏 → 手机横屏 → 平板大屏」之间丝滑形变飞跃（零生硬闪烁！）
  const morphBox = h('div', 'abs', act1);
  px(morphBox, 224, 194, 310, 646);
  css(morphBox, {
    border: '3.5px solid #2563eb', borderRadius: '38px',
    boxShadow: '0 0 0 7px rgba(37,99,235,0.14), 0 12px 32px rgba(37,99,235,0.16)',
    opacity: 0, visibility: 'hidden', pointerEvents: 'none',
  });

  const rects = [
    { x: 224, y: 194, w: 310, h: 646, r: 38, col: '#2563eb' }, // 0: 手机竖屏
    { x: 636, y: 634, w: 496, h: 228, r: 28, col: '#0891b2' }, // 1: 手机横屏
    { x: 556, y: 178, w: 658, h: 418, r: 24, col: '#15803d' }, // 2: 平板大屏
  ];

  // 右侧：三形态卡片（与聚焦框同步弹亮位移）+ 3D 磁吸键盘平板
  const rCol = h('div', 'abs', act1);
  px(rCol, 1380, 162, 440, 739);
  const fSpecs = [
    ['01 · 手机竖屏', '抽屉侧栏 · 底部面板 · 两级设置', '#2563eb'],
    ['02 · 手机横屏', '压窄顶栏 · 极窄图标侧轨',       '#0891b2'],
    ['03 · 平板大屏', '常驻左栏 · 接键盘类桌面工作台', '#15803d'],
  ];
  const fCards = fSpecs.map(([nm, ds, col], i) => {
    const c = h('div', 'abs surf-light', rCol);
    px(c, 0, i * 134, 440, 114);
    const bar = h('div', 'abs', c);
    px(bar, 0, 18, 6, 78);
    css(bar, { background: col, borderRadius: '0 4px 4px 0' });
    textDiv(c, nm, 28, 18, 384, 34, { fs: 26, weight: 700, color: '#0f1115' });
    textDiv(c, ds, 28, 58, 384, 32, { fs: 22, color: '#525866' });
    return { c, col };
  });

  const kbCard = h('div', 'abs', rCol);
  px(kbCard, 0, 412, 440, 327);
  css(kbCard, {
    background: '#10141c', borderRadius: '20px', overflow: 'hidden',
    boxShadow: '0 24px 52px -12px rgba(15,23,42,0.34)', border: '1px solid rgba(255,255,255,0.12)',
  });
  const kbImg = studioPlate('media/tablet-keyboard-3d.webp', kbCard, 0, 0, 440, 248, { seamless: true, radius: 0, name: '平板外接键盘3D实拍' });
  sweepSheen(kbImg.wrap, 440, 248, t4, 3.6, { radius: 0, alpha: 0.16, z: 12 });
  textDiv(kbCard, '平板大屏 · 外接键盘鼠标', 22, 260, 396, 30, { fs: 24, weight: 700, color: '#f8fafc', lh: 30 });
  textDiv(kbCard, '自动切换宽屏布局与快捷键体系', 22, 292, 396, 26, { fs: 22, color: '#9ba3b4', lh: 26 });

  const morphKf = [
    [t1 + 0.9,  0],
    [t1 + 2.1,  0],
    [t1 + 2.6,  1],
    [t2 + 0.4,  1],
    [t2 + 0.9,  2],
    [t3 - 0.1,  2],
    [t3 + 0.35, 0],
    [t3 + 1.15, 0],
    [t3 + 1.65, 1],
    [t4 - 0.15, 1],
    [t4 + 0.35, 2],
  ];
  F((t) => {
    const showA = clamp((t - (t1 + 0.85)) / 0.35) * (t < t5 ? 1 : 0);
    morphBox.style.visibility = showA > 0.02 ? 'visible' : 'hidden';
    morphBox.style.opacity = showA.toFixed(3);
    const p = clamp(stepKeyframes(t, morphKf, springU), 0, 2);
    const a = p <= 1 ? rects[0] : rects[1], b = p <= 1 ? rects[1] : rects[2];
    const f = p <= 1 ? p : p - 1;
    morphBox.style.left   = lerp(a.x, b.x, f).toFixed(1) + 'px';
    morphBox.style.top    = lerp(a.y, b.y, f).toFixed(1) + 'px';
    morphBox.style.width  = lerp(a.w, b.w, f).toFixed(1) + 'px';
    morphBox.style.height = lerp(a.h, b.h, f).toFixed(1) + 'px';
    morphBox.style.borderRadius = lerp(a.r, b.r, f).toFixed(1) + 'px';
    morphBox.style.borderColor = mixHex(a.col, b.col, f);

    const activeIdx = Math.round(p);
    fCards.forEach(({ c, col }, i) => {
      const hi = showA > 0.1 && i === activeIdx;
      c.style.borderColor = hi ? col : 'rgba(15,23,42,0.09)';
      c.style.transform = hi ? 'translateX(-10px)' : 'translateX(0px)';
    });
  });

  fadeIn(ffPlate.wrap, c0 + 0.05, { y: 18, d: 0.55 });
  fadeIn(fCards[0].c, t1 + 0.9, { x: 22, y: 0, d: 0.45 });
  fadeIn(fCards[1].c, t1 + 2.2, { x: 22, y: 0, d: 0.45 });
  fadeIn(fCards[2].c, t2 + 0.5, { x: 22, y: 0, d: 0.45 });
  fadeIn(kbCard, t4 - 0.15, { y: 24, s: 0.94, d: 0.55, ease: 'back.out(1.4)' });
  sfx('pop', t2, { g: 0.45 });
  sfx('tick', t3, { g: 0.45 });
  sfx('tick', t3 + 1.35, { g: 0.45 });
  sfx('chime', t4 + 0.1, { g: 0.48, p: 0.35 });

  visFade(act1, c0 - 0.1, t5 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（u5–u8）：像素级 DSHU 亮色手机实机 + 触控按压与底部面板弹性滑升！
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  const ph = phoneMockup(act2, { x: 100, y: 80, w: 396, h: 840, dark: false, name: 'DSHU 移动端原生首页手机', sweepT0: t5 });
  const homeUI = dshuHomeUI(ph.screen, ph.w, ph.h, {
    dark: false, variant: 'phone', draft: '重构缓存模块并补充测试',
    sheetMode: 'btw', sheetText: '现在进度到哪一步了？',
  });

  // 手机内精准触控指针：依次按压 随问 → 旁问 → 目标，再点击「随问」呼出底部面板！
  const btns = homeUI.hero.qaBtns;
  pointerRig(ph.screen, [
    { t: t6 - 0.15, x: btns[0].cx, y: btns[0].cy + 46 },
    { t: t6 + 0.15, x: btns[0].cx, y: btns[0].cy, tap: true },
    { t: t6 + 0.80, x: btns[1].cx, y: btns[1].cy, tap: true },
    { t: t6 + 1.45, x: btns[2].cx, y: btns[2].cy, tap: true },
    { t: t7 - 0.08, x: btns[0].cx, y: btns[0].cy, tap: true },
  ], { color: '#2563eb', start: t6 - 0.2, end: t7 + 0.55, z: 62 });

  // 右侧：移动端原生交互放大剖析舞台
  const rPanel = h('div', 'abs', act2);
  px(rPanel, 556, 76, 1264, 844);
  sceneHeader(rPanel, '03 · NATIVE MOBILE ERGONOMICS', '不是把桌面 UI 缩小，而是为触控重新设计', 0, 0, 1240, false);

  const cmpBar = h('div', 'abs surf-light', rPanel);
  px(cmpBar, 0, 114, 1264, 126);
  const badSide = h('div', 'abs', cmpBar);
  px(badSide, 24, 22, 574, 82);
  css(badSide, { background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '14px' });
  svgIcon('cross', badSide, 18, 27, 28, '#dc2626', 2.4);
  textDiv(badSide, '桌面斜杠输入：手机上反复敲 /btw、/side', 60, 24, 496, 34, { fs: 23, weight: 600, color: '#991b1b' });

  const goodSide = h('div', 'abs', cmpBar);
  px(goodSide, 646, 22, 594, 82);
  css(goodSide, { background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '14px' });
  svgIcon('check', goodSide, 18, 27, 28, '#2563eb', 2.4);
  textDiv(goodSide, '原生独立入口：单手点按直出底部输入面板', 60, 24, 516, 34, { fs: 23, weight: 700, color: '#1e40af' });

  const zoomBox = h('div', 'abs surf-light', rPanel);
  px(zoomBox, 0, 268, 1264, 574);

  const draftCard = h('div', 'abs', zoomBox);
  px(draftCard, 34, 30, 1196, 140);
  css(draftCard, { background: '#f6f8fb', border: '2px solid #dfe5ef', borderRadius: '18px' });
  textDiv(draftCard, '主输入框草稿', 26, 18, 220, 30, { fs: 22, weight: 600, color: '#525866' });
  const keepBadge = pillTag(draftCard, '主草稿完好保留，互不干扰', 862, 16, 308, 38, {
    dark: false, bg: '#dcfce7', color: '#15803d', border: '#86efac', fs: 22, radius: 10, shadow: false,
  });
  textDiv(draftCard, '帮我重构缓存模块，拆出失效策略并补充单元测试……', 26, 70, 1080, 40, { fs: 27, weight: 600, color: '#0f1115', lh: 40 });

  // 三个独立方形圆角图标按钮放大展示（带弹性按压缩放反馈！）
  const bigBtns = [
    ['btw',    '随问', '主线运行中只读快问'],
    ['chat',   '旁问', '独立侧线深入讨论'],
    ['target', '目标', '设置与跟踪任务清单'],
  ].map(([ic, nm, ds], i) => {
    const bx = 34 + i * 406;
    const b = h('div', 'abs', zoomBox);
    px(b, bx, 198, 384, 106);
    css(b, { background: '#ffffff', border: '2px solid #dfe5ef', borderRadius: '14px' });
    svgIcon(ic, b, 22, 34, 32, '#2563eb', 2);
    textDiv(b, nm, 68, 16, 290, 36, { fs: 27, weight: 800, color: '#0f1115' });
    textDiv(b, ds, 68, 56, 296, 30, { fs: 22, color: '#525866' });
    return b;
  });

  const bigSheet = h('div', 'abs', zoomBox);
  px(bigSheet, 34, 334, 1196, 212);
  css(bigSheet, {
    background: '#ffffff', border: '2px solid #2563eb', borderRadius: '22px 22px 16px 16px',
    boxShadow: '0 -10px 32px rgba(37,99,235,0.12)',
  });
  const bh = h('div', 'abs', bigSheet);
  px(bh, 568, 12, 60, 5);
  css(bh, { background: '#cbd5e1', borderRadius: '3px' });
  textDiv(bigSheet, '随问 · 独立底部输入面板（mobileSheet）', 28, 30, 620, 34, { fs: 25, weight: 700, color: '#1d4ed8' });
  const bsInp = h('div', 'abs', bigSheet);
  px(bsInp, 28, 82, 956, 98);
  css(bsInp, { background: '#f6f8fb', border: '1.5px solid #cbd5e1', borderRadius: '14px' });
  const bsTxt = textDiv(bsInp, '', 22, 28, 880, 38, { fs: 26, color: '#0f1115', lh: 38 });
  typeText(bsTxt, '当前做到哪一步了？测试跑过了吗？', t7 + 0.35, 16, { cursorUntil: s.end });
  pillTag(bigSheet, '发送随问', 1008, 102, 160, 58, { dark: false, bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 24, radius: 14 });

  // 同步驱动手机内按钮按压、底部面板丝滑滑升、实时打字与右侧放大卡片！
  const sheetMsg = '当前做到哪一步了？测试跑过了吗？';
  F((t) => {
    const p0 = Math.max(pressPulse(t, t6 + 0.15, 0.24), pressPulse(t, t7 - 0.08, 0.24));
    const p1 = pressPulse(t, t6 + 0.80, 0.24);
    const p2 = pressPulse(t, t6 + 1.45, 0.24);
    const ps = [p0, p1, p2];
    const actIdx = t < t6 + 0.72 ? 0 : (t < t6 + 1.38 ? 1 : (t < t7 - 0.15 ? 2 : 0));

    for (let i = 0; i < 3; i++) {
      const a = (t >= t6 && i === actIdx) ? 1 : 0;
      homeUI.setBtn(i, a, ps[i]);
      bigBtns[i].style.borderColor = a ? '#2563eb' : '#dfe5ef';
      bigBtns[i].style.background = a ? '#eff6ff' : '#ffffff';
      bigBtns[i].style.transform = `scale(${(1 - ps[i] * 0.04 + a * 0.015).toFixed(3)})`;
    }

    const shU = t >= t7 ? springU(clamp((t - t7) / 0.56)) : 0;
    homeUI.setSheet(shU);
    const typedN = Math.max(1, Math.min(sheetMsg.length, Math.floor(Math.max(0, t - (t7 + 0.35)) * 12)));
    homeUI.setSheetText(t < t7 + 0.35 ? '输入你的随问…' : sheetMsg.slice(0, typedN));

    const keepU = ease.out3(clamp((t - t8) / 0.45));
    homeUI.setDraftHighlight(keepU);
    draftCard.style.borderColor = mixHex('#dfe5ef', '#15803d', keepU);
    draftCard.style.background = mixHex('#f6f8fb', '#f0fdf4', keepU);
  });

  visFade(act2, t5 - 0.05, s.end + 1, 0.24);
  fadeIn(ph.outer, t5, { x: -24, y: 0, d: 0.5 });
  fadeIn(cmpBar, t5 + 0.1, { y: 14, d: 0.45 });
  fadeIn(zoomBox, t6 - 0.15, { y: 20, d: 0.5 });
  fadeIn(bigSheet, t7, { y: 36, d: 0.52, ease: 'power3.out' });
  fadeIn(keepBadge, t8, { s: 0.88, y: 0, d: 0.42, ease: 'back.out(2)' });
  sfx('whoosh', t5, { g: 0.45 });
  sfx('tick', t6 + 0.15, { g: 0.45 });
  sfx('tick', t6 + 0.80, { g: 0.45 });
  sfx('tick', t6 + 1.45, { g: 0.45 });
  sfx('blip', t7, { g: 0.50 });
  sfx('chime', t8 + 0.1, { g: 0.45 });

  camDrift(cam, s, -24);
});
