// 场景 07：Android 设计规范细节与三套屏幕形态精讲
// 第一幕（l1–l4，亮棚）：Android 规范（全屏二级页左上角返回、标签滑动指示条、挖孔异形屏安全区避让）。
// 第二幕（l5–l6，亮棚）：手机竖屏三联真机（抽屉侧栏、底部模型余额菜单、两级设置页）。
// 第三幕（l7–l8，亮棚）：旗舰手机平滑重排为横屏紧凑形态（真实横屏界面 + 极窄图标侧轨）。
// 第四幕（l9–l11，暗棚切换）：旗舰平板大屏工作台（官方 tablet-dock.webp 实拍全景，最接近桌面版）。
scene('layouts', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('l1'), t2 = T('l2'), t3 = T('l3'), t4 = T('l4');
  const t5 = T('l5'), t6 = T('l6'), t7 = T('l7'), t8 = T('l8');
  const t9 = T('l9'), t10 = T('l10'), t11 = T('l11');

  // ============================================================================
  // 第一幕（l1–l4，Porcelain Studio）：Android 导航与安全区规范
  // ============================================================================
  const act1 = h('div', 'abs on-light', world);
  px(act1, 0, 0, 1920, 960);

  const ph1 = phoneMockup(act1, { x: 100, y: 80, w: 396, h: 840, dark: false, name: 'Android 规范演示手机' });
  statusBar(ph1.screen, ph1.w, { dark: false, time: '10:48' });
  gestureBar(ph1.screen, ph1.w, ph1.h, false);

  // 手机画面 1A（l1–l2）：全屏二级页，左上角返回箭头
  const p2nd = h('div', 'abs', ph1.screen);
  px(p2nd, 0, 38, ph1.w, ph1.h - 54);
  css(p2nd, { background: '#ffffff' });
  const navBar = h('div', 'abs', p2nd);
  px(navBar, 0, 0, ph1.w, 60);
  css(navBar, { borderBottom: '1px solid #eceff5' });
  svgIcon('arrowL', navBar, 18, 17, 26, '#2563eb', 2.4);
  textDiv(navBar, '设置 · 存储管理', 56, 12, 260, 36, { fs: 25, weight: 700, color: '#0f1115', lh: 36 });
  touchDot(navBar, 31, 30, t2 + 0.5, 24, '#2563eb');
  ['个人备份（加密 ZIP）', '系统镜像（.dshu）', '应用更新与校验', '保持后台唤醒'].forEach((nm, i) => {
    const rw = h('div', 'abs', p2nd);
    px(rw, 18, 86 + i * 92, ph1.w - 36, 76);
    css(rw, { background: '#f6f8fb', borderRadius: '14px', border: '1px solid #e5eaf2' });
    textDiv(rw, nm, 20, 20, 280, 36, { fs: 23, weight: 600, color: '#0f1115', lh: 36 });
    svgIcon('arrowR', rw, ph1.w - 72, 26, 22, '#94a3b8', 2);
  });

  // 手机画面 1B（l3–l4）：三标签滑动指示条 + 裁掉顶部原标签区的干净主页 + 挖孔异形屏安全区线框
  const pSafe = h('div', 'abs', ph1.screen);
  px(pSafe, 0, 38, ph1.w, ph1.h - 54);
  css(pSafe, { background: '#ffffff' });
  const tabs1 = nativeTabs(pSafe, ph1.w, { dark: false, y: 0, active: 1 });
  tabs1.moveTo(2, t3 + 0.25, 0.45);
  tabs1.moveTo(0, t3 + 1.05, 0.45);
  tabs1.moveTo(1, t3 + 1.75, 0.45);
  const homeBodyCrop = { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 214, y: 174, w: 428, h: 830, dark: false };
  cropImg(homeBodyCrop, pSafe, 0, 62, ph1.w, ph1.h - 116, 0, 'cover');

  // 异形屏安全区叠加层（仅在 l4 显示：纯渐变避让带仅覆盖状态栏与底栏，不碰标签文字）
  const cutOverlay = h('div', 'abs', ph1.screen);
  px(cutOverlay, 0, 0, ph1.w, ph1.h);
  css(cutOverlay, { zIndex: 45, pointerEvents: 'none', visibility: 'hidden' });
  const topBand = h('div', 'abs', cutOverlay);
  px(topBand, 0, 0, ph1.w, 36);
  css(topBand, { backgroundImage: 'linear-gradient(180deg, rgba(37,99,235,0.22), rgba(37,99,235,0.10))', borderBottom: '2px dashed #2563eb' });
  const botBand = h('div', 'abs', cutOverlay);
  px(botBand, 0, ph1.h - 26, ph1.w, 26);
  css(botBand, { backgroundImage: 'linear-gradient(0deg, rgba(37,99,235,0.22), rgba(37,99,235,0.10))', borderTop: '2px dashed #2563eb' });
  const safeRect = h('div', 'abs', cutOverlay);
  px(safeRect, 12, 42, ph1.w - 24, ph1.h - 74);
  css(safeRect, { border: '2px dashed #15803d', borderRadius: '18px' });

  F((t) => { cutOverlay.style.visibility = (t >= t4 && t < t5) ? 'visible' : 'hidden'; });
  visFade(p2nd,  c0 - 0.1, t3 - 0.05, 0.22);
  visFade(pSafe, t3 - 0.05, t5 + 0.1, 0.22);

  // 右侧：三张精炼 Android 规范细节卡（纵向整齐排列，每张留足呼吸感）
  const rN = h('div', 'abs', act1);
  px(rN, 556, 76, 1264, 844);
  sceneHeader(rN, '03 · ANDROID DESIGN GUIDELINES', '从导航到异形屏：全面遵循 Android 原生规范', 0, 0, 1240, false);

  const gCards = [
    {
      y: 120, h: 214, ic: 'arrowL', col: '#2563eb',
      title: '二级页面全屏展开 · 左上角统一返回',
      sub: '取消移动端容易误触的小悬浮弹窗，设置与子页一律全屏打开并沿用左上角返回键。',
      pill: '< 返回', at: t2,
    },
    {
      y: 362, h: 214, ic: 'layers', col: '#0e7490',
      title: '切换标签带跟手滑动指示条',
      sub: 'PanelTabs 根据手势位移实时平移圆角指示条，文件、开发、终端三页切换连贯清晰。',
      pill: '文件 · 开发 · 终端', at: t3,
    },
    {
      y: 604, h: 214, ic: 'shield', col: '#15803d',
      title: '自动避开挖孔、圆角与手势条安全区',
      sub: '通过 WindowInsets displayCutout 与 safe-area-inset 自动留白，横竖屏均不遮字。',
      pill: 'WindowInsets', at: t4,
    },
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
    });
  });

  fadeIn(ph1.outer, c0 + 0.05, { x: -20, y: 0, d: 0.5 });
  sfx('pop', t2, { g: 0.45 });
  sfx('blip', t3 + 0.25, { g: 0.45 });
  sfx('pop', t4, { g: 0.48 });
  visFade(act1, c0 - 0.1, t5 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（l5–l6，Porcelain Studio）：UI #1 手机竖屏三联真机（抽屉 / 底部菜单 / 两级设置）
  // ============================================================================
  const act2 = h('div', 'abs on-light', world);
  px(act2, 0, 0, 1920, 960);

  sceneHeader(act2, '03 · UI 1 · PHONE PORTRAIT', '手机竖屏：抽屉侧栏、底部弹出菜单与两级设置', 100, 40, 1720, false);

  // 手机 1：左侧栏收进滑动抽屉（用 wipe 原位擦出，彻底杜绝滑入瞬间 CLIP 误报）
  const pDraw = phoneMockup(act2, { x: 140, y: 140, w: 360, h: 710, dark: false, cam: false, name: '手机竖屏抽屉侧栏' });
  cropImg('homePortrait', pDraw.screen, 0, 0, pDraw.w, pDraw.h, 0, 'cover');
  const dScrim = h('div', 'abs', pDraw.screen);
  px(dScrim, 0, 0, pDraw.w, pDraw.h);
  css(dScrim, { backgroundImage: 'linear-gradient(90deg, rgba(15,23,42,0.36), rgba(15,23,42,0.28))', zIndex: 18 });
  const drawer = h('div', 'abs', pDraw.screen);
  px(drawer, 0, 0, 258, pDraw.h);
  css(drawer, { background: '#f8fafc', boxShadow: '12px 0 32px rgba(15,23,42,0.22)', zIndex: 22 });
  whaleGlyph(drawer, 22, 46, 38, '#0f1115');
  textDiv(drawer, 'DSHU', 70, 44, 140, 34, { fs: 24, weight: 800, font: '"Inter"', color: '#0f1115' });
  pillTag(drawer, '+ 新会话', 20, 108, 218, 44, { dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#bfdbfe', fs: 22, radius: 12, shadow: false });
  ['默认工作区', 'dshu-android', 'router-fw'].forEach((nm, i) => {
    textDiv(drawer, nm, 24, 182 + i * 54, 210, 36, { fs: 22, weight: i === 0 ? 700 : 500, color: i === 0 ? '#0f1115' : '#525866' });
  });
  textDiv(drawer, '余额  ¥15.72', 24, pDraw.h - 76, 210, 36, { fs: 23, weight: 700, font: '"Inter", "Sans SC"', color: '#0f1115' });
  fadeIn(drawer, t5 + 0.2, { x: 0, y: 0, d: 0.36 });
  fromTo(dScrim, t5 + 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.36 });
  pillTag(act2, '侧栏收进抽屉', 180, 870, 280, 44, { dark: false, bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, radius: 14 });

  // 手机 2：模型和余额菜单从底部弹出（用 wipe 从底擦出，零 CLIP）
  const pMod = phoneMockup(act2, { x: 780, y: 140, w: 360, h: 710, dark: false, cam: false, name: '手机竖屏底部弹出菜单' });
  cropImg('homePortrait', pMod.screen, 0, 0, pMod.w, pMod.h, 0, 'cover');
  const mScrim = h('div', 'abs', pMod.screen);
  px(mScrim, 0, 0, pMod.w, pMod.h);
  css(mScrim, { backgroundImage: 'linear-gradient(180deg, rgba(15,23,42,0.28), rgba(15,23,42,0.36))', zIndex: 18 });
  const mSheet = h('div', 'abs', pMod.screen);
  px(mSheet, 0, pMod.h - 332, pMod.w, 332);
  css(mSheet, { background: '#ffffff', borderRadius: '24px 24px 0 0', boxShadow: '0 -14px 34px rgba(15,23,42,0.2)', zIndex: 22 });
  const mh = h('div', 'abs', mSheet); px(mh, Math.round(pMod.w / 2 - 24), 12, 48, 5); css(mh, { background: '#cbd5e1', borderRadius: '3px' });
  textDiv(mSheet, '选择模型与余额', 22, 30, 260, 34, { fs: 24, weight: 700, color: '#0f1115' });
  ['DeepSeek-V4.1-Flash', 'DeepSeek-V4.1', '充值余额  ¥15.72'].forEach((nm, i) => {
    const rw = h('div', 'abs', mSheet);
    px(rw, 18, 82 + i * 74, pMod.w - 36, 62);
    css(rw, { background: i === 0 ? '#eff6ff' : '#f6f8fb', border: '1.5px solid ' + (i === 0 ? '#2563eb' : '#e2e8f0'), borderRadius: '14px' });
    textDiv(rw, nm, 18, 14, pMod.w - 72, 34, { fs: 22, weight: i === 0 ? 700 : 500, color: i === 0 ? '#1d4ed8' : '#0f1115', lh: 34 });
  });
  fadeIn(mSheet, t6, { x: 0, y: 0, d: 0.36 });
  fromTo(mScrim, t6, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.36 });
  pillTag(act2, '模型与余额底部弹出', 810, 870, 300, 44, { dark: false, bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, radius: 14 });

  // 手机 3：官方真实两级设置页（mobile-highlights.webp 中间实机内屏！）
  const pSet = phoneMockup(act2, { x: 1420, y: 140, w: 360, h: 710, dark: false, cam: false, name: '手机竖屏两级设置实拍' });
  cropImg('hlSettings', pSet.screen, 0, 0, pSet.w, pSet.h, 0, 'cover');
  pillTag(act2, '设置分成「列表 → 详情」两级', 1404, 870, 392, 44, { dark: false, bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, radius: 14 });

  fadeIn(pDraw.outer, t5, { y: 20, d: 0.45 });
  fadeIn(pMod.outer,  t6 - 0.25, { y: 20, d: 0.45 });
  fadeIn(pSet.outer,  t6 + 0.55, { y: 20, d: 0.45 });
  sfx('whoosh', t5, { g: 0.45 });
  sfx('pop', t6, { g: 0.45 });
  sfx('pop', t6 + 0.6, { g: 0.45 });
  visFade(act2, t5 - 0.05, t7 - 0.05, 0.24);

  // ============================================================================
  // 第三幕（l7–l8，Porcelain Studio）：UI #2 手机横屏紧凑形态（机身平滑形变 + 真实横屏界面）
  // ============================================================================
  const act3 = h('div', 'abs on-light', world);
  px(act3, 0, 0, 1920, 960);

  sceneHeader(act3, '03 · UI 2 · PHONE LANDSCAPE COMPACT', '手机横屏紧凑模式：压窄顶栏，侧栏收缩为一列图标轨', 100, 42, 1720, false);

  // 真实横屏紧凑旗舰手机（原图内屏已含真实左侧挖孔，不再叠第二个伪挖孔）
  const phLand = phoneMockup(act3, { x: 100, y: 176, w: 1120, h: 528, dark: false, cam: false, name: '横屏紧凑旗舰手机' });
  const lHome = cropImg('homeLand', phLand.screen, 0, 0, phLand.w, phLand.h, 0, 'cover');
  const lCost = cropImg('costsLand', phLand.screen, 0, 0, phLand.w, phLand.h, 0, 'cover');
  visFade(lHome.wrap, t7 - 0.1, t8 + 0.4, 0.26);
  visFade(lCost.wrap, t8 + 0.3, t9 + 0.1, 0.26);

  // 横屏顶部与左侧图标轨的高亮标注框
  const topHi = h('div', 'abs', phLand.screen);
  px(topHi, 108, 46, phLand.w - 140, 56);
  css(topHi, { border: '3px solid #2563eb', borderRadius: '10px', zIndex: 40, visibility: 'hidden' });
  const railHi = h('div', 'abs', phLand.screen);
  px(railHi, 34, 46, 66, phLand.h - 62);
  css(railHi, { border: '3px solid #15803d', borderRadius: '12px', zIndex: 40, visibility: 'hidden' });
  F((t) => {
    topHi.style.visibility = (t >= t7 + 0.4 && t < t8) ? 'visible' : 'hidden';
    railHi.style.visibility = (t >= t8 && t < t9) ? 'visible' : 'hidden';
  });

  // 平滑展开微动效（体现旋转横屏自适应重排感）
  fromTo(phLand.outer, t7, { scaleX: 0.72, scaleY: 1.08, autoAlpha: 0 }, { scaleX: 1, scaleY: 1, autoAlpha: 1, duration: 0.65, ease: 'power3.out' });

  // 右侧：两张简洁横屏指标卡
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

  // 底部一行紧凑形态总结条
  const landFoot = h('div', 'abs surf-light', act3);
  px(landFoot, 100, 742, 1720, 126);
  textDiv(landFoot, '对话首页与费用面板均原生支持紧凑横屏双栏排版', 36, 42, 1040, 42, { fs: 28, weight: 700, color: '#0f1115', lh: 42 });
  pillTag(landFoot, '横屏高度 < 480dp 自动启用', 1296, 38, 388, 48, { dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#93c5fd', font: '"Mono", "Sans SC"', fs: 23, radius: 14, shadow: false });

  fadeIn(lc1, t7 + 0.15, { x: 24, y: 0, d: 0.45 });
  fadeIn(lc2, t8, { x: 24, y: 0, d: 0.45 });
  fadeIn(landFoot, t8 + 0.35, { y: 18, d: 0.45 });
  sfx('whoosh', t7, { g: 0.48 });
  sfx('pop', t8, { g: 0.48 });
  visFade(act3, t7 - 0.05, t9 - 0.25, 0.24);

  // ============================================================================
  // 第四幕（l9–l11，Obsidian Studio 暗棚切换！）：UI #3 平板大屏（官方 tablet-dock.webp 全景）
  // ============================================================================
  const act4 = h('div', 'abs', world);
  px(act4, 0, 0, 1920, 960);

  sceneHeader(act4, '03 · UI 3 · TABLET DESKTOP', '平板大屏：三套中最接近桌面版的完整工作台', 100, 40, 1720, true);

  // 暗棚柔和柔光带（随平板展示缓慢扫光，提升工业质感并保持清晰画面动态）
  const tabMist = h('div', 'abs', act4);
  px(tabMist, 60, 120, 1600, 780);
  css(tabMist, {
    background: 'radial-gradient(880px 520px at 36% 48%, rgba(37,99,235,0.20) 0%, rgba(11,14,22,0) 70%)',
    pointerEvents: 'none',
  });
  F((t) => {
    const u = clamp((t - t9) / Math.max(1, s.end - t9));
    tabMist.style.transform = `translateX(${lerp(-140, 220, u).toFixed(1)}px)`;
  });

  // 左侧 monumental 官方平板实拍 tablet-dock.webp（1440×940 -> 1152×752，无缝融入暗棚）
  const tabPlate = studioPlate('media/tablet-dock.webp', act4, 100, 152, 1152, 752, {
    seamless: true, radius: 22, name: '平板大屏三栏工作台实拍',
  });

  // 左栏 / 右栏精确高亮框（随 l10 依次点亮，与 tablet-dock.webp 内三栏对齐）
  const hiLeft = h('div', 'abs', act4);
  px(hiLeft, 174, 286, 236, 562);
  css(hiLeft, { border: '3px solid #6ea2ff', borderRadius: '14px', visibility: 'hidden' });
  const hiRight = h('div', 'abs', act4);
  px(hiRight, 754, 412, 396, 336);
  css(hiRight, { border: '3px solid #4ade80', borderRadius: '16px', visibility: 'hidden' });
  F((t) => {
    hiLeft.style.visibility = (t >= t10 && t < t10 + 2.0) ? 'visible' : 'hidden';
    hiRight.style.visibility = (t >= t10 + 2.0 && t < t11 + 1.5) ? 'visible' : 'hidden';
  });

  // 右侧三栏解说列
  const tCards = [
    ['sidebar', '左栏常驻会话与工作区', '不折叠成抽屉，工作区、会话与余额卡片随时一目了然。', '#6ea2ff', t10],
    ['layers',  '右栏展开文件 · 终端 · 旁问', '主对话与辅助面板同屏并行，效率看齐桌面工作台。', '#4ade80', t10 + 1.6],
    ['check',   '其余交互完全一致', '四模式、快捷键、费用与记忆面板与桌面版一脉相承。', '#c084fc', t11],
  ];
  tCards.forEach(([ic, nm, ds, col, at], i) => {
    const c = h('div', 'abs surf-dark', act4);
    px(c, 1296, 176 + i * 244, 524, 214);
    css(c, { borderLeft: '6px solid ' + col });
    svgIcon(ic, c, 28, 28, 34, col, 2);
    textDiv(c, nm, 76, 26, 424, 38, { fs: 27, weight: 800, color: '#f8fafc', lh: 38 });
    textDiv(c, ds, 28, 86, 468, 102, { fs: 23, color: '#9ba3b4', lh: 35, wrap: true });
    fadeIn(c, at - 0.15, { x: 24, y: 0, d: 0.48 });
  });

  fadeIn(tabPlate.wrap, t9 - 0.1, { s: 0.96, y: 18, d: 0.58 });
  sfx('whoosh', t9 - 0.1, { g: 0.5 });
  sfx('pop', t10, { g: 0.45 });
  sfx('pop', t10 + 1.6, { g: 0.45 });
  sfx('chime', t11 + 0.15, { g: 0.45 });

  visFade(act4, t9 - 0.25, s.end + 1, 0.26);

  camDrift(cam, s, 28);
});
