// 场景 07：Android 设计规范细节与三套屏幕形态精讲
// 第一幕（l1–l4，亮棚）：像素级两级设置页水平推入 + 左上角返回 + PanelTabs 跟手滑条 + 异形屏安全区标尺；
// 第二幕（l5–l6，亮棚）：三联旗舰真机同台演进——真实左滑抽屉 / 真实底部模型余额弹出 / 真实两级设置推入；
// 第三幕（l7–l8，亮棚）：横屏紧凑旗舰机——像素级横屏首页 → 像素级横屏双栏费用面板（弹簧分段按钮 + 实时曲线！）；
// 第四幕（l9–l11，暗棚切换）：像素级平板大屏工作台（常驻左栏 + 右侧 Dock 面板丝滑展开重排，完美复刻 tablet-dock.webp！）。
scene('layouts', ({ root, s, c0 }) => {
  const world = h('div', 'world stage-3d', root);
  const cam = makeCamera(world);

  const t1 = T('l1'), t2 = T('l2'), t3 = T('l3'), t4 = T('l4');
  const t5 = T('l5'), t6 = T('l6'), t7 = T('l7'), t8 = T('l8');
  const t9 = T('l9'), t10 = T('l10'), t11 = T('l11');

  // ============================================================================
  // 第一幕（l1–l4，Porcelain Studio）：Android 导航与异形屏安全区规范
  // ============================================================================
  const act1 = h('div', 'abs on-light', world);
  px(act1, 0, 0, 1920, 960);

  const ph1 = phoneMockup(act1, { x: 100, y: 80, w: 396, h: 840, dark: false, name: 'Android 规范演示手机', sweepT0: c0 });

  // 手机画面 1A（l1–l2）：像素级两级设置页（全屏水平推入二级页 + 左上角返回箭头点击！）
  const scrSet = h('div', 'abs', ph1.screen);
  px(scrSet, 0, 0, ph1.w, ph1.h);
  const set1UI = dshuSettings2LevelUI(scrSet, ph1.w, ph1.h, { lv2Title: '设置 · 存储管理' });
  pointerRig(scrSet, [
    { t: t1 + 0.35, x: 200, y: 150 },
    { t: t2 - 0.15, x: 186, y: 128, tap: true },
    { t: t2 + 1.35, x: 26,  y: 56,  tap: true },
  ], { color: '#2563eb', start: t1 + 0.25, end: t3 - 0.1, z: 50 });

  // 手机画面 1B（l3–l4）：像素级 DSHU 首页 + PanelTabs 跟手滑条 + 异形屏安全区动态虚线标尺
  const scrTabs = h('div', 'abs', ph1.screen);
  px(scrTabs, 0, 0, ph1.w, ph1.h);
  const tabsHome = dshuHomeUI(scrTabs, ph1.w, ph1.h, { dark: false, variant: 'phone', draft: '自适应导航与异形屏安全区' });
  const cutOverlay = h('div', 'abs', ph1.screen);
  px(cutOverlay, 0, 0, ph1.w, ph1.h);
  css(cutOverlay, { zIndex: 45, pointerEvents: 'none', opacity: 0, visibility: 'hidden' });
  const topBand = h('div', 'abs', cutOverlay);
  px(topBand, 0, 0, ph1.w, 36);
  css(topBand, { backgroundImage: 'linear-gradient(180deg, rgba(37,99,235,0.24), rgba(37,99,235,0.08))', borderBottom: '2px dashed #2563eb' });
  const botBand = h('div', 'abs', cutOverlay);
  px(botBand, 0, ph1.h - 24, ph1.w, 24);
  css(botBand, { backgroundImage: 'linear-gradient(0deg, rgba(37,99,235,0.24), rgba(37,99,235,0.08))', borderTop: '2px dashed #2563eb' });
  const safeRect = h('div', 'abs', cutOverlay);
  px(safeRect, 10, 40, ph1.w - 20, ph1.h - 68);
  css(safeRect, { border: '2px dashed #15803d', borderRadius: '18px' });

  F((t) => {
    const pushU = stepKeyframes(t, [
      [t1,        0],
      [t2 - 0.15, 0],
      [t2 + 0.35, 1],
      [t2 + 1.35, 1],
      [t2 + 1.80, 0],
    ], springU);
    set1UI.setPush(pushU, 0);

    const tabPos = stepKeyframes(t, [
      [t3,        1],
      [t3 + 0.25, 1],
      [t3 + 0.72, 2],
      [t3 + 1.05, 2],
      [t3 + 1.52, 0],
      [t3 + 1.85, 0],
      [t3 + 2.30, 1],
    ], springU);
    if (tabsHome.tabs) tabsHome.tabs.setPos(tabPos);

    const cutA = (t >= t4 && t < t5) ? ease.out3(clamp((t - t4) / 0.35)) : 0;
    cutOverlay.style.visibility = cutA > 0.02 ? 'visible' : 'hidden';
    cutOverlay.style.opacity = cutA.toFixed(3);
  });

  visFade(scrSet,  c0 - 0.1,  t3 - 0.05, 0.20);
  visFade(scrTabs, t3 - 0.05, t5 + 0.1,  0.20);

  // 右侧：三张 Android 规范细节卡（随讲解依次弹亮位移）
  const rN = h('div', 'abs', act1);
  px(rN, 556, 76, 1264, 844);
  sceneHeader(rN, '03 · ANDROID DESIGN GUIDELINES', '从导航到异形屏：全面遵循 Android 原生规范', 0, 0, 1240, false);

  const gCards = [
    { y: 120, h: 214, ic: 'arrowL', col: '#2563eb', title: '二级页面全屏展开 · 左上角统一返回', sub: '取消移动端容易误触的小悬浮弹窗，设置与子页一律全屏打开并沿用左上角返回键。', pill: '< 返回', at: t2 },
    { y: 362, h: 214, ic: 'layers', col: '#0e7490', title: '切换标签带跟手滑动指示条',         sub: 'PanelTabs 根据手势位移实时平移圆角指示条，文件、开发、终端三页切换连贯清晰。', pill: '文件 · 开发 · 终端', at: t3 },
    { y: 604, h: 214, ic: 'shield', col: '#15803d', title: '自动避开挖孔、圆角与手势条安全区', sub: '通过 WindowInsets displayCutout 与 safe-area-inset 自动留白，横竖屏均不遮字。', pill: 'WindowInsets', at: t4 },
  ];
  const gEls = gCards.map((gc) => {
    const c = h('div', 'abs surf-light', rN);
    px(c, 0, gc.y, 1264, gc.h);
    const bar = h('div', 'abs', c);
    px(bar, 0, 24, 6, gc.h - 48);
    css(bar, { background: gc.col, borderRadius: '0 4px 4px 0' });
    svgIcon(gc.ic, c, 34, 34, 36, gc.col, 2.2);
    textDiv(c, gc.title, 88, 30, 840, 42, { fs: 30, weight: 800, color: '#0f1115', lh: 42 });
    pillTag(c, gc.pill, 996, 30, 236, 42, { dark: false, bg: '#f1f5f9', color: gc.col, border: '#cbd5e1', font: '"Mono", "Sans SC"', fs: 22, radius: 12, shadow: false });
    textDiv(c, gc.sub, 88, 94, 1140, 90, { fs: 24, color: '#525866', lh: 36, wrap: true });
    fadeIn(c, gc.at - 0.1, { x: 24, y: 0, d: 0.48 });
    return c;
  });
  F((t) => {
    gEls.forEach((c, i) => {
      const active = (i === 0 && t < t3) || (i === 1 && t >= t3 && t < t4) || (i === 2 && t >= t4);
      c.style.borderColor = active ? gCards[i].col : 'rgba(15,23,42,0.09)';
      c.style.transform = active ? 'translateX(-8px)' : 'translateX(0px)';
    });
  });

  fadeIn(ph1.outer, c0 + 0.05, { x: -20, y: 0, d: 0.5 });
  sfx('pop', t2, { g: 0.45 });
  sfx('blip', t3 + 0.25, { g: 0.45 });
  sfx('pop', t4, { g: 0.48 });
  visFade(act1, c0 - 0.1, t5 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（l5–l6，Porcelain Studio）：UI #1 手机竖屏三联真机（真实滑入抽屉 / 真实升起底部面板 / 真实两级设置推入！）
  // ============================================================================
  const act2 = h('div', 'abs on-light', world);
  px(act2, 0, 0, 1920, 960);

  sceneHeader(act2, '03 · UI 1 · PHONE PORTRAIT', '手机竖屏：抽屉侧栏、底部弹出菜单与两级设置', 100, 40, 1720, false);

  // 手机 1：像素级首页 + 真实左侧滑出抽屉（含 deepseek HARNESS UNCENSORED 与余额卡片！）
  const pDraw = phoneMockup(act2, { x: 140, y: 140, w: 360, h: 710, dark: false, name: '手机竖屏抽屉侧栏', sweepT0: t5 });
  const uiDraw = dshuHomeUI(pDraw.screen, pDraw.w, pDraw.h, { dark: false, variant: 'phone' });
  const capDraw = pillTag(act2, '侧栏收进滑动抽屉', 176, 870, 288, 44, { dark: false, bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, radius: 14 });

  // 手机 2：像素级首页 + 真实底部弹出模型与余额菜单（选项平滑切换勾选！）
  const pMod = phoneMockup(act2, { x: 780, y: 140, w: 360, h: 710, dark: false, name: '手机竖屏底部弹出菜单', sweepT0: t6 });
  const uiMod = dshuHomeUI(pMod.screen, pMod.w, pMod.h, { dark: false, variant: 'phone', sheetMode: 'models' });
  const capMod = pillTag(act2, '模型与余额底部弹出', 810, 870, 300, 44, { dark: false, bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, radius: 14 });

  // 手机 3：像素级两级设置页（自动点击「模式」丝滑水平推入二级详情页！）
  const pSet = phoneMockup(act2, { x: 1420, y: 140, w: 360, h: 710, dark: false, name: '手机竖屏两级设置页', sweepT0: t6 + 0.5 });
  const uiSet = dshuSettings2LevelUI(pSet.screen, pSet.w, pSet.h, {
    lv2Title: '模式设置',
    lv2Items: [
      ['1 · 缺省（默认）', '开发与日常任务协作'],
      ['2 · 网安（内置）', '安全审计与复现验证'],
      ['3 · 逆向（内置）', '二进制与协议分析'],
      ['4 · 写作（内置）', '长文设定与文风保持'],
    ],
  });
  const capSet = pillTag(act2, '设置分成「列表 → 详情」两级', 1404, 870, 392, 44, { dark: false, bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, radius: 14 });

  F((t) => {
    uiDraw.setDrawer(springU(clamp((t - (t5 + 0.25)) / 0.62)));
    uiMod.setSheet(springU(clamp((t - (t6 + 0.08)) / 0.60)));
    const mf = stepKeyframes(t, [
      [t6 + 0.55, 0],
      [t6 + 1.05, 1],
      [t6 + 1.55, 1],
      [t6 + 2.00, 2],
    ], springU);
    uiMod.setModelFocus(mf);
    uiSet.setPush(springU(clamp((t - (t6 + 1.15)) / 0.62)), 2);
  });

  fadeIn(pDraw.outer, t5, { y: 24, d: 0.45 });
  fadeIn(capDraw, t5, { y: 12, d: 0.42 });
  fadeIn(pMod.outer,  t6 - 0.25, { y: 24, d: 0.45 });
  fadeIn(capMod,  t6 - 0.25, { y: 12, d: 0.42 });
  fadeIn(pSet.outer,  t6 + 0.45, { y: 24, d: 0.45 });
  fadeIn(capSet,  t6 + 0.45, { y: 12, d: 0.42 });
  sfx('whoosh', t5, { g: 0.45 });
  sfx('pop', t6, { g: 0.45 });
  sfx('pop', t6 + 0.6, { g: 0.45 });
  visFade(act2, t5 - 0.05, t7 - 0.05, 0.24);

  // ============================================================================
  // 第三幕（l7–l8，Porcelain Studio）：UI #2 手机横屏紧凑形态（像素级横屏首页 → 像素级双栏费用面板！）
  // ============================================================================
  const act3 = h('div', 'abs on-light', world);
  px(act3, 0, 0, 1920, 960);

  sceneHeader(act3, '03 · UI 2 · PHONE LANDSCAPE COMPACT', '手机横屏紧凑模式：压窄顶栏，侧栏收缩为一列图标轨', 100, 42, 1720, false);

  const phLand = phoneMockup(act3, { x: 100, y: 176, w: 1120, h: 528, dark: false, camSide: 'left', name: '横屏紧凑旗舰手机', sweepT0: t7 });
  // 横屏内屏 A（l7）：像素级浅色横屏首页（极窄 miniRail + 压缩顶栏 + 宽输入框）
  const landHomeWrap = h('div', 'abs', phLand.screen);
  px(landHomeWrap, 0, 0, phLand.w, phLand.h);
  dshuHomeUI(landHomeWrap, phLand.w, phLand.h, { dark: false, variant: 'landscape', draft: '横屏紧凑模式：最大高度让给对话与终端' });

  // 横屏内屏 B（l8）：像素级暗色横屏双栏费用面板（左曲线 + 右按轮次/按时间/逐请求弹簧切换！）
  const landCostWrap = h('div', 'abs', phLand.screen);
  px(landCostWrap, 0, 0, phLand.w, phLand.h);
  const landCosts = dshuCostsUI(landCostWrap, phLand.w, phLand.h, {
    dark: true, split: true, miniRail: true, status: true, tabs: true,
    sessionTitle: '一句话解释 Linux PRoot 原理',
    summaryLeft: '下方明细已筛选 14 / 14 条', summaryTotal: '¥0.0253',
  });
  visFade(landHomeWrap, t7 - 0.1, t8 - 0.05, 0.22);
  visFade(landCostWrap, t8 - 0.12, t9 + 0.1, 0.22);

  // 动态标注框（呼吸脉动高亮顶栏与左侧极窄 miniRail）
  const topHi = h('div', 'abs', phLand.screen);
  px(topHi, 48, 34, phLand.w - 60, 36);
  css(topHi, { border: '3px solid #2563eb', borderRadius: '10px', zIndex: 40, opacity: 0, visibility: 'hidden' });
  const railHi = h('div', 'abs', phLand.screen);
  px(railHi, 2, 34, 46, phLand.h - 40);
  css(railHi, { border: '3px solid #15803d', borderRadius: '10px', zIndex: 40, opacity: 0, visibility: 'hidden' });

  F((t) => {
    const aTop = (t >= t7 + 0.35 && t < t8 - 0.1) ? clamp((t - (t7 + 0.35)) / 0.25) : 0;
    const aRail = (t >= t8 && t < t9) ? clamp((t - t8) / 0.25) : 0;
    topHi.style.visibility = aTop > 0.02 ? 'visible' : 'hidden';
    topHi.style.opacity = aTop.toFixed(3);
    railHi.style.visibility = aRail > 0.02 ? 'visible' : 'hidden';
    railHi.style.opacity = aRail.toFixed(3);

    // 横屏费用面板内按钮滑块 + 折线绘制 + 范围滑动！
    const gPos = stepKeyframes(t, [
      [t8,        0],
      [t8 + 0.55, 0],
      [t8 + 1.05, 1],
      [t8 + 1.75, 1],
      [t8 + 2.25, 2],
    ], springU);
    landCosts.setGroup(gPos);
    const chU = ease.out3(clamp((t - t8) / 1.5));
    landCosts.setRange(stepKeyframes(t, [[t8, 2], [t8 + 1.2, 1]], springU), 0.06, lerp(0.55, 0.95, chU), chU);
  });

  fromTo(phLand.outer, t7, { scaleX: 0.72, scaleY: 1.08, autoAlpha: 0 }, { scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 0.65, ease: 'power3.out' });

  const lc1 = h('div', 'abs surf-light', act3);
  px(lc1, 1264, 176, 556, 246);
  css(lc1, { borderLeft: '6px solid #2563eb' });
  textDiv(lc1, '顶栏与工具栏压窄', 28, 26, 480, 38, { fs: 29, weight: 800, color: '#0f1115' });
  textDiv(lc1, '紧凑横屏高度受限时自动压低标签栏与输入栏，避免标题与工具栏吃掉半屏。', 28, 82, 500, 128, { fs: 24, color: '#525866', lh: 36, wrap: true });

  const lc2 = h('div', 'abs surf-light', act3);
  px(lc2, 1264, 458, 556, 246);
  css(lc2, { borderLeft: '6px solid #15803d' });
  textDiv(lc2, '极窄图标侧轨（miniRail）', 28, 26, 480, 38, { fs: 29, weight: 800, color: '#0f1115' });
  textDiv(lc2, '侧栏收缩成一列紧凑图标，把最大纵向视野让给对话内容、代码与终端。', 28, 82, 500, 128, { fs: 24, color: '#525866', lh: 36, wrap: true });

  const landFoot = h('div', 'abs surf-light', act3);
  px(landFoot, 100, 742, 1720, 126);
  textDiv(landFoot, '对话首页与本会话费用面板均原生支持紧凑横屏双栏排版', 36, 42, 1080, 42, { fs: 28, weight: 700, color: '#0f1115', lh: 42 });
  pillTag(landFoot, '横屏高度 < 480dp 自动启用', 1296, 38, 388, 48, { dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#93c5fd', font: '"Mono", "Sans SC"', fs: 23, radius: 14, shadow: false });

  fadeIn(lc1, t7 + 0.15, { x: 24, y: 0, d: 0.45 });
  fadeIn(lc2, t8, { x: 24, y: 0, d: 0.45 });
  fadeIn(landFoot, t8 + 0.35, { y: 18, d: 0.45 });
  sfx('whoosh', t7, { g: 0.48 });
  sfx('pop', t8, { g: 0.48 });
  visFade(act3, t7 - 0.05, t9 - 0.25, 0.24);

  // ============================================================================
  // 第四幕（l9–l11，Obsidian Studio 暗棚切换！）：像素级平板大屏工作台（左常驻 + 右侧 Dock 丝滑展开！）
  // ============================================================================
  const act4 = h('div', 'abs', world);
  px(act4, 0, 0, 1920, 960);

  sceneHeader(act4, '03 · UI 3 · TABLET DESKTOP', '平板大屏：三套中最接近桌面版的完整工作台', 100, 40, 1720, true);

  const tabMist = h('div', 'abs', act4);
  px(tabMist, 60, 120, 1600, 780);
  css(tabMist, {
    background: 'radial-gradient(880px 520px at 36% 48%, rgba(37,99,235,0.22) 0%, rgba(11,14,22,0) 70%)',
    pointerEvents: 'none',
  });

  // 左侧 CNC 旗舰暗色平板：像素级还原 tablet-dock.webp，且右侧 Dock 随语音从 0 → 1 丝滑展开重排！
  const tabDesk = tabletMockup(act4, { x: 100, y: 152, w: 1152, h: 752, dark: true, radius: 30, bezel: 13, name: '平板大屏三栏工作台', sweepT0: t9 });
  const deskUI = dshuHomeUI(tabDesk.screen, tabDesk.w, tabDesk.h, { dark: true, variant: 'tablet', dock: 0 });
  studioFloat3D(tabDesk.outer, t9, s.end, { ry0: -3.2, ry1: 2.2, rx0: 1.0, rx1: -0.5, dy: 5, freq: 0.26 });

  const hiLeft = h('div', 'abs', tabDesk.screen);
  px(hiLeft, 4, 78, 210, tabDesk.h - 86);
  css(hiLeft, { border: '2.5px solid #6ea2ff', borderRadius: '12px', opacity: 0, pointerEvents: 'none', zIndex: 42 });
  const hiRight = h('div', 'abs', tabDesk.screen);
  px(hiRight, tabDesk.w - Math.round((tabDesk.w - 216) * 0.44) + 4, 78, Math.round((tabDesk.w - 216) * 0.44) - 8, tabDesk.h - 86);
  css(hiRight, { border: '2.5px solid #4ade80', borderRadius: '12px', opacity: 0, pointerEvents: 'none', zIndex: 42 });

  F((t) => {
    const u = clamp((t - t9) / Math.max(1, s.end - t9));
    tabMist.style.transform = `translateX(${lerp(-140, 220, u).toFixed(1)}px)`;

    // 右侧 Dock 面板在 l10+1.1 处丝滑展开，主对话区同时柔和左移避让！
    const dockU = springU(clamp((t - (t10 + 1.15)) / 0.72));
    deskUI.setDock(dockU);
    const dFocus = t >= t10 + 1.8 ? Math.floor((t - (t10 + 1.8)) / 0.85) % 4 : -1;
    deskUI.setDockFocus(dFocus);

    hiLeft.style.opacity  = (t >= t10 && t < t10 + 1.35) ? clamp((t - t10) / 0.25).toFixed(2) : '0';
    hiRight.style.opacity = (t >= t10 + 1.45 && t < t11 + 1.6) ? clamp((t - (t10 + 1.45)) / 0.25).toFixed(2) : '0';
  });

  const tCards = [
    ['sidebar', '左栏常驻会话与工作区', '不折叠成抽屉，工作区、会话与余额卡片随时一目了然。', '#6ea2ff', t10],
    ['layers',  '右栏展开文件 · 终端 · 旁问', '主对话与辅助面板同屏并行，效率看齐桌面工作台。', '#4ade80', t10 + 1.35],
    ['check',   '其余交互完全一致', '四模式、快捷键、费用与记忆面板与桌面版一脉相承。', '#c084fc', t11],
  ];
  const tCardEls = tCards.map(([ic, nm, ds, col, at], i) => {
    const c = h('div', 'abs surf-dark', act4);
    px(c, 1296, 176 + i * 244, 524, 214);
    css(c, { borderLeft: '6px solid ' + col });
    svgIcon(ic, c, 28, 28, 34, col, 2);
    textDiv(c, nm, 76, 26, 424, 38, { fs: 27, weight: 800, color: '#f8fafc', lh: 38 });
    textDiv(c, ds, 28, 86, 468, 102, { fs: 23, color: '#9ba3b4', lh: 35, wrap: true });
    fadeIn(c, at - 0.15, { x: 24, y: 0, d: 0.48 });
    return { c, col, at };
  });
  F((t) => {
    tCardEls.forEach(({ c, col, at }, i) => {
      const nextAt = i < 2 ? tCardEls[i + 1].at : s.end + 1;
      const hi = t >= at && t < nextAt;
      c.style.borderColor = hi ? col : 'rgba(255,255,255,0.10)';
      c.style.transform = hi ? 'translateX(-8px)' : 'translateX(0px)';
    });
  });

  fadeIn(tabDesk.outer, t9 - 0.1, { s: 0.96, y: 18, d: 0.58 });
  sfx('whoosh', t9 - 0.1, { g: 0.5 });
  sfx('pop', t10, { g: 0.45 });
  sfx('blip', t10 + 1.2, { g: 0.48 });
  sfx('chime', t11 + 0.15, { g: 0.45 });

  visFade(act4, t9 - 0.25, s.end + 1, 0.26);

  camDrift(cam, s, 28);
});
