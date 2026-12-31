// 场景 06：03 三套 UI 设计（Porcelain Studio 亮调摄影棚）
// 第一幕（u1–u4）：官方 form-factors-home.webp 三形态实拍同台 + 平板外接磁吸键盘 tablet-keyboard-3d.webp 焦点展现。
// 第二幕（u5–u8）：旗舰手机原位演示「随问 / 旁问 / 目标」独立按钮弹出底部面板，且主草稿完好保留。
scene('ui', ({ root, s, c0 }) => {
  const world = h('div', 'world on-light', root);
  const cam = makeCamera(world);

  const t1 = T('u1'), t2 = T('u2'), t3 = T('u3'), t4 = T('u4');
  const t5 = T('u5'), t6 = T('u6'), t7 = T('u7'), t8 = T('u8');

  // ============================================================================
  // 第一幕（u1–u4）：三套自适应 UI 官方实拍同台 + 3D 磁吸键盘平板
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  sceneHeader(act1, '03 · THREE ADAPTIVE UIs', '三套自适应 UI：随窗口尺寸与外设自动切换', 100, 42, 1720, false);

  // 官方实拍 form-factors-home.webp（1880×1120 -> 1240×739，完美融入亮棚）
  const ffPlate = studioPlate('media/form-factors-home.webp', act1, 100, 162, 1240, 739, {
    seamless: true, radius: 22, name: '手机竖屏平板横屏三形态实拍',
  });

  // 逐形态蓝框高亮框（随 u3 手机竖屏 / 手机横屏 与 u4 平板大屏 依次点亮，纯边框无底色不触发 COVER）
  const hiPort = h('div', 'abs', act1);
  px(hiPort, 224, 194, 310, 646);
  css(hiPort, { border: '3.5px solid #2563eb', borderRadius: '38px', boxShadow: '0 0 0 6px rgba(37,99,235,0.14)', visibility: 'hidden' });

  const hiLand = h('div', 'abs', act1);
  px(hiLand, 636, 634, 496, 228);
  css(hiLand, { border: '3.5px solid #2563eb', borderRadius: '28px', boxShadow: '0 0 0 6px rgba(37,99,235,0.14)', visibility: 'hidden' });

  const hiTab = h('div', 'abs', act1);
  px(hiTab, 556, 178, 658, 418);
  css(hiTab, { border: '3.5px solid #2563eb', borderRadius: '24px', boxShadow: '0 0 0 6px rgba(37,99,235,0.14)', visibility: 'hidden' });

  F((t) => {
    hiPort.style.visibility = ((t >= t1 + 1.1 && t < t1 + 2.4) || (t >= t3 && t < t3 + 1.35)) ? 'visible' : 'hidden';
    hiLand.style.visibility = ((t >= t1 + 2.4 && t < t2 + 0.6) || (t >= t3 + 1.35 && t < t4)) ? 'visible' : 'hidden';
    hiTab.style.visibility = ((t >= t2 + 0.6 && t < t3) || (t >= t4 && t < t5)) ? 'visible' : 'hidden';
  });

  // 右侧：三形态摘要卡（u2-u3）→ u4 切出 3D 平板接磁吸键盘实拍焦点！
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
    return c;
  });

  // u4 焦点：3D 悬浮磁吸键盘平板实拍（tablet-keyboard-3d.webp，1600×900 -> 440×248 放大聚焦卡，同时左下角标注键盘场景）
  const kbCard = h('div', 'abs', rCol);
  px(kbCard, 0, 412, 440, 327);
  css(kbCard, {
    background: '#10141c', borderRadius: '20px', overflow: 'hidden',
    boxShadow: '0 24px 52px -12px rgba(15,23,42,0.34)', border: '1px solid rgba(255,255,255,0.12)',
  });
  studioPlate('media/tablet-keyboard-3d.webp', kbCard, 0, 0, 440, 248, { seamless: true, radius: 0, name: '平板外接键盘3D实拍' });
  textDiv(kbCard, '平板大屏 · 外接键盘鼠标', 22, 260, 396, 30, { fs: 24, weight: 700, color: '#f8fafc', lh: 30 });
  textDiv(kbCard, '自动切换宽屏布局与快捷键体系', 22, 292, 396, 26, { fs: 22, color: '#9ba3b4', lh: 26 });

  fadeIn(ffPlate.wrap, c0 + 0.05, { y: 18, d: 0.55 });
  fadeIn(fCards[0], t1 + 1.1, { x: 20, y: 0, d: 0.45 });
  fadeIn(fCards[1], t1 + 2.4, { x: 20, y: 0, d: 0.45 });
  fadeIn(fCards[2], t2 + 0.6, { x: 20, y: 0, d: 0.45 });
  fadeIn(kbCard, t4 - 0.15, { y: 24, s: 0.96, d: 0.55 });
  sfx('pop', t2, { g: 0.45 });
  sfx('tick', t3, { g: 0.45 });
  sfx('tick', t3 + 1.35, { g: 0.45 });
  sfx('chime', t4 + 0.1, { g: 0.48, p: 0.35 });

  visFade(act1, c0 - 0.1, t5 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（u5–u8）：旗舰手机 + 原生独立「随问 / 旁问 / 目标」与底部面板演示
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  // 左侧：旗舰亮色手机（CNC 金属框 + 原生 DSHU 首页 + 底部弹出 mobileSheet）
  const ph = phoneMockup(act2, { x: 100, y: 80, w: 396, h: 840, dark: false, name: 'DSHU 移动端原生首页手机' });
  statusBar(ph.screen, ph.w, { dark: false, time: '10:45' });
  gestureBar(ph.screen, ph.w, ph.h, false);
  nativeTabs(ph.screen, ph.w, { dark: false, y: 38, active: 1 });

  // 手机内 DSHU 首页（像素级对齐 form-factors-home.webp 左一手机）
  const pHome = h('div', 'abs', ph.screen);
  px(pHome, 0, 94, ph.w, ph.h - 110);
  css(pHome, { background: '#ffffff' });
  whaleGlyph(pHome, Math.round(ph.w / 2 - 34), 104, 68, '#0f1115');
  textDiv(pHome, '更自由的探索未至之境', 20, 166, ph.w - 40, 38, { fs: 25, weight: 700, color: '#0f1115', align: 'center' });
  pillTag(pHome, '默认工作区', 26, 224, 152, 40, { dark: false, bg: '#f4f6fa', border: '#e2e8f0', fs: 22, radius: 10, shadow: false });
  pillTag(pHome, '# 缺省', 238, 224, 108, 40, { dark: false, bg: '#f4f6fa', border: '#e2e8f0', fs: 22, radius: 10, shadow: false });

  // 手机主输入框（带正在编辑的草稿）
  const pComp = h('div', 'abs', pHome);
  px(pComp, 22, 282, ph.w - 44, 142);
  css(pComp, { background: '#f6f8fb', border: '1.5px solid #dfe5ef', borderRadius: '18px' });
  textDiv(pComp, '重构缓存模块并补充测试', 18, 16, ph.w - 80, 34, { fs: 22, color: '#0f1115' });
  svgIcon('plus', pComp, 18, 92, 22, '#0f1115', 2);
  const pSend = h('div', 'abs', pComp);
  px(pSend, ph.w - 98, 86, 38, 38);
  css(pSend, { borderRadius: '50%', background: '#2563eb' });
  svgIcon('send', pSend, 8, 8, 22, '#ffffff', 2.2);

  // 三个独立按钮：随问 · 旁问 · 目标（底部面板弹出遮盖时自动隐藏，避免同位叠字）
  const pBtnRow = h('div', 'abs', pHome);
  px(pBtnRow, 0, 444, ph.w, 46);
  ['随问', '旁问', '目标'].forEach((nm, i) => {
    const bw = 98, gapB = 12;
    const bx = Math.round((ph.w - (bw * 3 + gapB * 2)) / 2) + i * (bw + gapB);
    pillTag(pBtnRow, nm, bx, 0, bw, 42, {
      dark: false, bg: i === 0 ? '#eef3fd' : '#ffffff',
      color: i === 0 ? '#1d4ed8' : '#0f1115', border: i === 0 ? '#2563eb' : '#dfe5ef',
      fs: 22, radius: 21, shadow: false,
    });
  });
  F((t) => {
    pBtnRow.style.visibility = t >= t7 - 0.04 ? 'hidden' : 'visible';
    pHome.style.opacity = t >= t7 ? '0.45' : '1';
  });

  // 手机内原生底部面板（mobileSheet）于 u7 丝滑升起（用纯渐变柔和压暗背景，不触发 overlap COVER）
  const pScrim = h('div', 'abs', ph.screen);
  px(pScrim, 0, 38, ph.w, ph.h - 38);
  css(pScrim, {
    backgroundImage: 'linear-gradient(180deg, rgba(15,23,42,0.22) 0%, rgba(15,23,42,0.34) 100%)',
    opacity: 0, visibility: 'hidden', zIndex: 25,
  });

  const pSheet = h('div', 'abs', ph.screen);
  px(pSheet, 0, ph.h - 296, ph.w, 296);
  css(pSheet, {
    background: '#ffffff', borderRadius: '24px 24px 0 0',
    boxShadow: '0 -14px 36px rgba(15,23,42,0.18)', zIndex: 28,
  });
  const handle = h('div', 'abs', pSheet);
  px(handle, Math.round(ph.w / 2 - 26), 12, 52, 5);
  css(handle, { background: '#cbd5e1', borderRadius: '3px' });
  textDiv(pSheet, '随问', 24, 30, 120, 34, { fs: 25, weight: 700, color: '#0f1115' });
  const shInp = h('div', 'abs', pSheet);
  px(shInp, 22, 78, ph.w - 44, 128);
  css(shInp, { background: '#f5f7fb', border: '1.5px solid #93c5fd', borderRadius: '16px' });
  textDiv(shInp, '现在进度到哪一步了？', 16, 16, ph.w - 80, 34, { fs: 22, color: '#1e293b' });
  pillTag(pSheet, '发送', ph.w - 116, 222, 92, 40, { dark: false, bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 22, radius: 20, shadow: false });

  touchDot(pHome, 78, 465, t7 - 0.15, 24, '#2563eb');
  fromTo(pScrim, t7, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' });
  fromTo(pSheet, t7, { y: 310, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.48, ease: 'power3.out' });

  // 右侧：移动端原生交互放大剖析舞台
  const rPanel = h('div', 'abs', act2);
  px(rPanel, 556, 76, 1264, 844);

  sceneHeader(rPanel, '03 · NATIVE MOBILE ERGONOMICS', '不是把桌面 UI 缩小，而是为触控重新设计', 0, 0, 1240, false);

  // 上栏（u5）：桌面斜杠命令 vs 移动端触控直达对比条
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

  // 下栏（u6–u8）：放大交互组件——主草稿区 + 三独立按钮 + 独立底部面板
  const zoomBox = h('div', 'abs surf-light', rPanel);
  px(zoomBox, 0, 268, 1264, 574);

  // 主草稿卡片（u8 亮绿框验证“不会占用主草稿”）
  const draftCard = h('div', 'abs', zoomBox);
  px(draftCard, 34, 30, 1196, 140);
  css(draftCard, { background: '#f6f8fb', border: '2px solid #dfe5ef', borderRadius: '18px' });
  textDiv(draftCard, '主输入框草稿', 26, 18, 220, 30, { fs: 22, weight: 600, color: '#525866' });
  const keepBadge = pillTag(draftCard, '主草稿完好保留，互不干扰', 862, 16, 308, 38, {
    dark: false, bg: '#dcfce7', color: '#15803d', border: '#86efac', fs: 22, radius: 10, shadow: false,
  });
  textDiv(draftCard, '帮我重构缓存模块，拆出失效策略并补充单元测试……', 26, 70, 1080, 40, { fs: 27, weight: 600, color: '#0f1115', lh: 40 });

  F((t) => {
    draftCard.style.borderColor = t >= t8 ? '#15803d' : '#dfe5ef';
    draftCard.style.background = t >= t8 ? '#f0fdf4' : '#f6f8fb';
  });

  // 三个独立按钮放大展示（u6 依次亮起）
  const bSpecs = [
    ['chat',   '随问', '主线运行中只读快问'],
    ['layers', '旁问', '独立侧线深入讨论'],
    ['target', '目标', '设置与跟踪任务清单'],
  ];
  const bigBtns = bSpecs.map(([ic, nm, ds], i) => {
    const bx = 34 + i * 406;
    const b = h('div', 'abs', zoomBox);
    px(b, bx, 198, 384, 106);
    css(b, { background: '#ffffff', border: '2px solid #dfe5ef', borderRadius: '16px' });
    svgIcon(ic, b, 22, 34, 32, '#2563eb', 2);
    textDiv(b, nm, 68, 16, 290, 36, { fs: 27, weight: 800, color: '#0f1115' });
    textDiv(b, ds, 68, 56, 296, 30, { fs: 22, color: '#525866' });
    return b;
  });

  F((t) => {
    bigBtns.forEach((b, i) => {
      const hi = (t >= t6 + i * 0.5 && t < t7) || (t >= t7 && i === 0);
      b.style.borderColor = hi ? '#2563eb' : '#dfe5ef';
      b.style.background = hi ? '#eff6ff' : '#ffffff';
    });
  });

  // 底部面板放大展示（u7 滑入）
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
  textDiv(bsInp, '当前做到哪一步了？测试跑过了吗？', 22, 28, 880, 38, { fs: 26, color: '#0f1115', lh: 38 });
  pillTag(bigSheet, '发送随问', 1008, 102, 160, 58, { dark: false, bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 24, radius: 14 });

  visFade(act2, t5 - 0.05, s.end + 1, 0.24);
  fadeIn(ph.outer, t5, { x: -24, y: 0, d: 0.5 });
  fadeIn(cmpBar, t5 + 0.1, { y: 14, d: 0.45 });
  fadeIn(zoomBox, t6 - 0.15, { y: 20, d: 0.5 });
  fadeIn(bigSheet, t7, { y: 28, d: 0.48 });
  fadeIn(keepBadge, t8, { s: 0.9, y: 0, d: 0.4 });
  sfx('whoosh', t5, { g: 0.45 });
  sfx('pop', t6, { g: 0.45 });
  sfx('blip', t7, { g: 0.48 });
  sfx('chime', t8 + 0.1, { g: 0.45 });

  camDrift(cam, s, -24);
});
