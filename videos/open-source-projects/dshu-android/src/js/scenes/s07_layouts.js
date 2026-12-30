// Android 原生规范与三套自适应布局：同一机身从竖屏细节演示原地连续重排为横屏，再切平板大屏与键盘。
// 各子页显隐由 visWhen（纯 t 区间函数）控制，机身几何由 morphState 经 fromTo 补间驱动。
scene('layouts', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, -24);

  const phoneStage = h('div', 'abs', world);
  px(phoneStage, 0, 0, 1920, 1080);
  const ph = phoneMockup(phoneStage, { x: 170, y: 88, w: 400, h: 830, name: '自适应机身' });
  statusBar(ph.screen, ph.w, { time: '10:45' });
  const tabs = nativeTabs(ph.screen, ph.w, { y: 36, h: 64, active: 1 });
  const tabBarEl = tabs.bar;

  // 1) 桌面式小弹窗（l1 展示，l2 被全屏二级页替代）
  const pModalWrap = h('div', 'abs', ph.screen);
  px(pModalWrap, 0, 100, ph.w, ph.h - 100);
  css(pModalWrap, { background: '#f8fafc' });
  const modal = h('div', 'abs', pModalWrap);
  px(modal, 24, 150, ph.w - 48, 390);
  css(modal, { background: '#ffffff', borderRadius: '26px', border: '1.5px solid #cbd5e1', boxShadow: '0 20px 40px rgba(15,23,42,0.16)' });
  textDiv(modal, '存储管理', 28, 20, 200, 40, { fs: 27, weight: 700, color: '#0f172a' });
  svgIcon('cross', modal, ph.w - 110, 26, 26, '#475569');
  const mRowW = ph.w - 92;
  [['个人备份', '.zip'], ['系统镜像', '.dshu'], ['应用更新', '检查']].forEach(([nm, tag], i) => {
    const r = h('div', 'abs', modal);
    px(r, 22, 88 + i * 86, mRowW, 68);
    css(r, { background: '#f8fafc', borderRadius: '14px' });
    textDiv(r, nm, 20, 0, 180, 68, { fs: 24, color: '#0f172a' });
    textDiv(r, tag, mRowW - 196, 0, 180, 68, { fs: 23, color: '#475569', align: 'right' });
  });

  // 全屏二级页（l2）：左上角大返回键
  const fullPage = h('div', 'abs', ph.screen);
  px(fullPage, 0, 36, ph.w, ph.h - 36);
  css(fullPage, { background: '#f4f6fb', zIndex: 20 });
  const backBtn = h('div', 'abs', fullPage);
  px(backBtn, 18, 16, 58, 58);
  css(backBtn, { background: '#ffffff', borderRadius: '50%', border: '1.5px solid #cbd5e1' });
  svgIcon('arrowL', backBtn, 14, 14, 30, '#1d4ed8', 2.4);
  textDiv(fullPage, '存储管理', 92, 22, 260, 46, { fs: 30, weight: 800, color: '#0f172a' });
  const grp = h('div', 'abs', fullPage);
  px(grp, 20, 108, ph.w - 40, 430);
  css(grp, { background: '#ffffff', borderRadius: '22px', border: '1px solid #e2e8f0' });
  [['个人备份', '.zip'], ['系统镜像', '.dshu'], ['应用更新', ''], ['保持后台唤醒', 'ON']].forEach(([nm, tag], i) => {
    const y = 12 + i * 102;
    if (i > 0) { const ln = h('div', 'abs', grp); px(ln, 24, y - 10, ph.w - 88, 1.5); css(ln, { background: '#eef2f7' }); }
    textDiv(grp, nm, 26, y, 260, 70, { fs: 25, weight: 600, color: '#0f172a' });
    if (tag === 'ON') {
      const swg = h('div', 'abs', grp); px(swg, ph.w - 134, y + 16, 68, 38); css(swg, { background: '#15803d', borderRadius: '19px' });
      const knob = h('div', 'abs', swg); px(knob, 32, 4, 30, 30); css(knob, { background: '#ffffff', borderRadius: '50%' });
    } else if (tag) {
      pillTag(grp, tag, ph.w - 214, y + 12, 112, 44, { bg: '#eff6ff', color: '#1d4ed8', border: 'rgba(0,0,0,0)', fs: 23, radius: 22, shadow: false });
    } else {
      svgIcon('arrowR', grp, ph.w - 104, y + 22, 28, '#475569');
    }
  });

  // l3–l4 底层主页
  const pHome = h('div', 'abs', ph.screen);
  px(pHome, 0, 100, ph.w, ph.h - 100);
  css(pHome, { background: '#ffffff' });
  const homeCards = [];
  for (let i = 0; i < 4; i++) {
    const hc = h('div', 'abs', pHome);
    px(hc, 24, 40 + i * 122, ph.w - 48, 100);
    css(hc, { background: i === 1 ? '#eff6ff' : '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '20px' });
    const icb = h('div', 'abs', hc); px(icb, 18, 22, 56, 56); css(icb, { background: i === 1 ? '#2563eb' : '#dbeafe', borderRadius: '16px' });
    textDiv(hc, ['新会话', '默认工作区', '构建环境检查', '费用与余额'][i], 92, 16, ph.w - 180, 38, { fs: 25, weight: 600, color: '#0f172a' });
    textDiv(hc, i === 1 ? 'Fedora 45 工作区' : '点击继续', 92, 54, ph.w - 180, 32, { fs: 23, color: '#475569' });
    homeCards.push(hc);
  }

  // l4 安全区包络线（纯 SVG）
  const safeSvg = svg('svg', { viewBox: `0 0 ${ph.w} ${ph.h}`, width: ph.w, height: ph.h, style: `position:absolute;left:0;top:0;pointer-events:none;z-index:25` }, ph.screen);
  const safeRect = svg('rect', { x: 14, y: 42, width: ph.w - 28, height: ph.h - 62, rx: 30, fill: 'none', stroke: '#0891b2', 'stroke-width': 3, 'stroke-dasharray': '12 9' }, safeSvg);
  svg('circle', { cx: ph.w / 2, cy: 18, r: 17, fill: 'none', stroke: '#dc2626', 'stroke-width': 3 }, safeSvg);

  // l5 会话抽屉
  const drawerW = Math.round(ph.w * 0.84);
  const drawer = h('div', 'abs', ph.screen);
  px(drawer, 0, 36, drawerW, ph.h - 36);
  css(drawer, { background: '#f8fafc', borderRight: '2px solid #cbd5e1', boxShadow: '16px 0 36px rgba(15,23,42,0.18)', zIndex: 22 });
  brandLockup(drawer, 20, 18, 0.9, false, true);
  pillTag(drawer, '+ 新会话', 20, 88, drawerW - 40, 50, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 24, radius: 14, shadow: false });
  ['整理构建脚本', '默认工作区', 'router-fw 编译', 'Fedora 环境配置'].forEach((nm, i) => {
    const r = h('div', 'abs', drawer);
    px(r, 16, 162 + i * 74, drawerW - 32, 60);
    css(r, { background: i === 1 ? '#e2e8f0' : '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0' });
    const bar = h('div', 'abs', r); px(bar, 0, 10, 6, 40); css(bar, { background: ['#2563eb', '#15803d', '#a16207', '#dc2626'][i], borderRadius: '3px' });
    textDiv(r, nm, 22, 0, drawerW - 60, 60, { fs: 24, color: '#0f172a' });
  });
  textDiv(drawer, '充值余额  ¥15.72', 24, ph.h - 120, drawerW - 48, 40, { fs: 23, color: '#334155' });

  // l6 底部模型 Sheet、设置一级、设置二级
  const modelSheet = h('div', 'abs', ph.screen);
  px(modelSheet, 0, ph.h - 330, ph.w, 330);
  css(modelSheet, { background: '#ffffff', borderRadius: '30px 30px 0 0', borderTop: '2px solid #93c5fd', boxShadow: '0 -14px 32px rgba(15,23,42,0.16)', zIndex: 24 });
  const msH = h('div', 'abs', modelSheet); px(msH, ph.w / 2 - 40, 14, 80, 6); css(msH, { background: '#cbd5e1', borderRadius: '3px' });
  textDiv(modelSheet, '选择模型', 26, 32, 220, 40, { fs: 28, weight: 800, color: '#0f172a' });
  pillTag(modelSheet, 'DeepSeek-V4.1-Flash', 22, 94, ph.w - 44, 56, { bg: '#eff6ff', color: '#1d4ed8', border: '#2563eb', fs: 23, font: '"Mono"', radius: 14, shadow: false });
  pillTag(modelSheet, 'DeepSeek-V4-Pro', 22, 166, ph.w - 44, 56, { bg: '#f8fafc', color: '#0f172a', border: '#cbd5e1', fs: 23, font: '"Mono"', radius: 14, shadow: false });
  textDiv(modelSheet, '余额与额度也从底部弹出', 24, 246, ph.w - 48, 36, { fs: 23, color: '#475569', align: 'center' });

  const sheetCap = textDiv(ph.screen, '模型菜单底部弹出', 0, 116, ph.w, 40, { fs: 25, weight: 600, color: '#334155', align: 'center' });

  const setL1 = h('div', 'abs', ph.screen);
  px(setL1, 0, 100, ph.w, ph.h - 100);
  css(setL1, { background: '#f8fafc', zIndex: 23 });
  textDiv(setL1, '设置', 26, 16, 200, 44, { fs: 30, weight: 800, color: '#0f172a' });
  [['通用', '#2563eb'], ['模型', '#7c3aed'], ['模式', '#15803d'], ['远程', '#0891b2']].forEach(([nm, col], i) => {
    const r = h('div', 'abs', setL1);
    px(r, 20, 78 + i * 78, ph.w - 40, 64);
    css(r, { background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0' });
    const dot = h('div', 'abs', r); px(dot, 16, 17, 30, 30); css(dot, { background: col, borderRadius: '9px' });
    textDiv(r, nm, 62, 0, 180, 64, { fs: 25, weight: 600, color: '#0f172a' });
    svgIcon('arrowR', r, ph.w - 90, 18, 28, '#475569');
  });

  const setL2 = h('div', 'abs', ph.screen);
  px(setL2, 0, 100, ph.w, ph.h - 100);
  css(setL2, { background: '#ffffff', zIndex: 23 });
  svgIcon('arrowL', setL2, 22, 24, 32, '#1d4ed8', 2.4);
  textDiv(setL2, '通用', 74, 18, 220, 44, { fs: 29, weight: 800, color: '#0f172a' });
  ['语言与外观', '保持后台唤醒', '存储管理', '允许全屏滑动'].forEach((nm, i) => {
    textDiv(setL2, nm, 28, 110 + i * 76, ph.w - 56, 56, { fs: 24, weight: 500, color: '#0f172a' });
  });

  // ── l7–l8 横屏重排工作区（几何由 F 按机身宽高计算）──
  const morphState = { m: 0 };
  const landUI = h('div', 'abs', ph.screen);
  css(landUI, { left: '0px', top: '0px', width: '100%', height: '100%' });
  const railBg = h('div', 'abs', landUI); css(railBg, { background: '#f8fafc', borderRight: '1.5px solid #e2e8f0' });
  const railIcons = ['sidebar', 'code', 'plus', 'clock', 'term'].map((k) => svgIcon(k, railBg, 0, 0, 26, '#475569', 1.9));
  const convStrip = h('div', 'abs', landUI); css(convStrip, { background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '16px' });
  const convLabel = textDiv(convStrip, '对话与输入区', 18, 8, 240, 36, { fs: 24, weight: 600, color: '#1d4ed8' });
  const termBox = h('div', 'abs', landUI); css(termBox, { background: '#10151f', borderRadius: '18px' });
  [
    textDiv(termBox, '~ > ./build.sh', 20, 16, 700, 34, { fs: 24, color: '#5eead4', font: '"Mono"' }),
    textDiv(termBox, 'Build aarch64...', 20, 62, 700, 34, { fs: 23, color: '#cbd5e1', font: '"Mono"' }),
    textDiv(termBox, 'Finished ok', 20, 108, 700, 34, { fs: 23, color: '#93c5fd', font: '"Mono"' }),
  ];
  const landTabBg = h('div', 'abs', landUI); css(landTabBg, { background: '#ffffff', borderBottom: '1px solid #e2e8f0' });
  const landLabels = ['文件', '开发', '终端'].map((nm, i) => textDiv(landUI, nm, 0, 0, 66, 40, { fs: 23, weight: i === 1 ? 700 : 500, align: 'center', color: i === 1 ? '#2563eb' : '#475569' }));
  const landInd = h('div', 'abs', landUI); css(landInd, { background: '#2563eb', borderRadius: '2px' });

  const tL1 = T('l1'), tL2 = T('l2'), tL3 = T('l3'), tL4 = T('l4'), tL5 = T('l5'), tL6 = T('l6'), tL7 = T('l7'), tL9 = T('l9');
  const tFull = tL2 + 0.2;
  const tBack = tFull + (tL3 - tFull) * 0.66;
  const span6 = Math.max(3, tL7 - tL6);
  const tSheet = tL6 + span6 * 0.02, tSet1 = tL6 + span6 * 0.42, tSet2 = tL6 + span6 * 0.68;

  // 竖屏页面互斥显隐（纯区间，永不叠字）
  visWhen(pModalWrap, (t) => t >= c0 + 0.1 && t < tFull);
  visWhen(fullPage, (t) => t >= tFull && t < tBack);
  visWhen(pHome, (t) => (t >= tBack + 0.05 && t < tL5) );
  visWhen(safeSvg, (t) => t >= tL4 + 0.05 && t < tL5);
  visWhen(tabBarEl, (t) => t < tFull || (t >= tBack + 0.05 && t < tL5) || (t >= tSet1 && t < tL7 - 0.1));
  visWhen(drawer, (t) => t >= tL5 && t < tSheet - 0.05);
  visWhen(modelSheet, (t) => t >= tSheet && t < tSet1);
  visWhen(sheetCap, (t) => t >= tSheet && t < tSet1);
  visWhen(setL1, (t) => t >= tSet1 && t < tSet2);
  visWhen(setL2, (t) => t >= tSet2 && t < tL7 - 0.1);

  F((t) => {
    const m = morphState.m;
    const ow = lerp(400, 920, m), oh = lerp(830, 450, m);
    const left = lerp(170, 190, m), top = lerp(88, 170, m);
    ph.outer.style.left = left.toFixed(2) + 'px';
    ph.outer.style.top = top.toFixed(2) + 'px';
    if (Math.abs(ph.outerW - ow) > 0.05 || Math.abs(ph.outerH - oh) > 0.05) ph.resize(ow, oh);
    const sw = ph.w, sh = ph.h;
    const railW = lerp(0, 68, m);
    const shTop = 34;
    css(railBg, { left: '0px', top: shTop + 'px', width: railW.toFixed(1) + 'px', height: (sh - shTop) + 'px' });
    railIcons.forEach((ic, i) => {
      ic.style.left = (railW / 2 - 13).toFixed(1) + 'px';
      ic.style.top = (shTop + 24 + i * 66) + 'px';
      ic.style.opacity = m > 0.6 ? ((m - 0.6) / 0.4).toFixed(2) : '0';
    });
    const topH = lerp(40, 46, m);
    css(landTabBg, { left: railW.toFixed(1) + 'px', top: shTop + 'px', width: (sw - railW).toFixed(1) + 'px', height: topH.toFixed(1) + 'px' });
    landTabBg.style.opacity = m > 0.55 ? '1' : '0';
    landLabels.forEach((lb, i) => {
      const lx = railW + (sw - railW) * 0.36 + i * 78 - 33;
      css(lb, { left: lx.toFixed(1) + 'px', top: (shTop + (topH - 40) / 2).toFixed(1) + 'px' });
      lb.style.opacity = m > 0.6 ? ((m - 0.6) / 0.4).toFixed(2) : '0';
    });
    const ix = railW + (sw - railW) * 0.36 + 78 - 21;
    css(landInd, { left: ix.toFixed(1) + 'px', top: (shTop + topH - 4).toFixed(1) + 'px', width: '42px', height: '4px' });
    landInd.style.opacity = m > 0.6 ? '1' : '0';

    const mainX = railW + 14, mainW = sw - railW - 28;
    const convH = lerp(sh * 0.34, 88, m);
    const convY = shTop + topH + lerp(86, 10, m);
    css(convStrip, { left: mainX.toFixed(1) + 'px', top: convY.toFixed(1) + 'px', width: mainW.toFixed(1) + 'px', height: convH.toFixed(1) + 'px' });
    convLabel.style.opacity = '1';
    const termY = convY + convH + 10;
    const termH = Math.max(140, sh - termY - 14);
    css(termBox, { left: mainX.toFixed(1) + 'px', top: termY.toFixed(1) + 'px', width: mainW.toFixed(1) + 'px', height: termH.toFixed(1) + 'px' });
    const showLand = t >= tL7 - 0.1;
    landUI.style.visibility = showLand ? 'visible' : 'hidden';
    landUI.style.opacity = showLand ? '1' : '0';
    safeRect.setAttribute('stroke-dashoffset', (-t * 28).toFixed(1));
  });

  touchDot(backBtn, 47, 45, tBack - 0.2, 28);
  touchDot(setL1, 110, 78 + 32, tSet2 - 0.18, 26);
  sfx('pop', tFull + 0.05, { p: -0.3 });
  sfx('tick', tBack - 0.15, { p: -0.3, g: 0.6 });
  sfx('whoosh', tL5 + 0.05, { g: 0.4, p: -0.35 });

  // l3 指示条滑动（手机与大图同步）
  const tInd1 = Math.max(T('l3') + 0.15, tBack + 0.45), tInd2 = tInd1 + 0.95;
  tabs.moveTo(0, tInd1, 0.34);
  tabs.moveTo(1, tInd2, 0.34);
  sfx('tick', tInd1 + 0.05, { p: 0.2, g: 0.5 });
  sfx('tick', tInd2 + 0.05, { p: 0.2, g: 0.5 });
  sfx('pop', tL4 + 0.1, { p: -0.3, g: 0.6 });
  sfx('pop', tSheet + 0.3, { p: -0.3, g: 0.65 });
  sfx('blip', tSet1 + 0.05, { p: -0.3, g: 0.5 });
  sfx('tick', tSet2 + 0.05, { p: -0.3, g: 0.55 });

  // 机身横屏重排：0.95s 内走完，之后停住不缩放
  fromTo(morphState, tL7 - 0.1, { m: 0 }, { m: 1, duration: 0.95, ease: 'power3.inOut' });
  sfx('whoosh', tL7 - 0.05, { g: 0.5 });
  sfx('thud', tL7 + 0.85, { g: 0.5 });
  sfx('tick', T('l8') + 0.2, { p: 0.25, g: 0.6 });

  // ── 右侧阶段 1（l1–l2）：弹窗 vs 全屏页 ──
  const RC_nav = h('div', 'abs', world);
  px(RC_nav, 690, 132, 1120, 780);
  css(RC_nav, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '30px', boxShadow: '0 20px 44px rgba(15,23,42,0.08)' });
  textDiv(RC_nav, 'Android 导航规范', 44, 28, 600, 48, { fs: 34, weight: 800, color: '#0f172a' });
  textDiv(RC_nav, '桌面小弹窗', 70, 118, 440, 40, { fs: 28, weight: 700, align: 'center', color: '#475569' });
  const miniDesk = h('div', 'abs', RC_nav); px(miniDesk, 70, 184, 440, 440); css(miniDesk, { background: '#f1f5f9', borderRadius: '26px' });
  const miniDlg = h('div', 'abs', miniDesk); px(miniDlg, 52, 120, 336, 210); css(miniDlg, { background: '#ffffff', borderRadius: '22px', border: '2px solid #94a3b8' });
  const mdlgBar = h('div', 'abs', miniDlg); px(mdlgBar, 24, 24, 220, 22); css(mdlgBar, { background: '#cbd5e1', borderRadius: '6px' });
  const mdlgB = h('div', 'abs', miniDlg); px(mdlgB, 24, 76, 288, 16); css(mdlgB, { background: '#e2e8f0', borderRadius: '5px' });
  textDiv(RC_nav, '全屏二级页面', 600, 118, 440, 40, { fs: 28, weight: 700, align: 'center', color: '#1d4ed8' });
  const miniFull = h('div', 'abs', RC_nav); px(miniFull, 600, 184, 440, 440); css(miniFull, { background: '#eff6ff', border: '2.5px solid #2563eb', borderRadius: '30px' });
  const mfHead = h('div', 'abs', miniFull); px(mfHead, 0, 0, 440, 92); css(mfHead, { background: '#ffffff', borderRadius: '28px 28px 0 0', borderBottom: '2px solid #bfdbfe' });
  const mfBack = h('div', 'abs', miniFull); px(mfBack, 22, 18, 56, 56); css(mfBack, { background: '#2563eb', borderRadius: '50%' });
  svgIcon('arrowL', mfBack, 13, 13, 30, '#ffffff', 2.6);
  textDiv(mfHead, '存储管理', 96, 22, 240, 44, { fs: 27, weight: 700, color: '#0f172a' });
  for (let i = 0; i < 3; i++) { const rb = h('div', 'abs', miniFull); px(rb, 24, 124 + i * 88, 392, 64); css(rb, { background: '#ffffff', borderRadius: '14px' }); }
  const crossSvg = svg('svg', { viewBox: '0 0 100 100', width: 110, height: 110, style: 'position:absolute;left:165px;top:165px' }, miniDesk);
  svg('path', { d: 'M20 20 L80 80 M80 20 L20 80', stroke: '#dc2626', 'stroke-width': 10, 'stroke-linecap': 'round', fill: 'none' }, crossSvg);
  const retTag = pillTag(RC_nav, '点一下左上角返回上一级', 600, 660, 480, 58, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 25, radius: 29, shadow: false });
  visWhen(crossSvg, (t) => t >= tL2 + 0.05);
  visWhen(retTag, (t) => t >= tL2 + 0.5);
  visWhen(RC_nav, (t) => t < tL3 - 0.05);

  // 右侧阶段 2（l3 指示条 + l4 挖孔安全区）
  const RC_tab = h('div', 'abs', world);
  px(RC_tab, 690, 132, 1120, 780);
  css(RC_tab, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '30px', boxShadow: '0 20px 44px rgba(15,23,42,0.08)' });
  textDiv(RC_tab, '滑动指示条与异形屏安全区', 44, 28, 980, 48, { fs: 32, weight: 800, color: '#0f172a' });
  const rTabBar = h('div', 'abs', RC_tab); px(rTabBar, 44, 104, 1032, 132); css(rTabBar, { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '24px' });
  const rTabs = ['文件', '开发', '终端'].map((nm, i) => textDiv(rTabBar, nm, 60 + i * 330, 10, 280, 110, { fs: 34, weight: i === 1 ? 700 : 500, align: 'center', color: i === 1 ? '#2563eb' : '#475569' }));
  const rInd = h('div', 'abs', rTabBar); px(rInd, 60 + 330 + 100, 118, 80, 7); css(rInd, { background: '#2563eb', borderRadius: '4px' });
  fromTo(rInd, tInd1, { left: (60 + 330 + 100) + 'px' }, { left: (60 + 100) + 'px', duration: 0.34, immediateRender: false });
  fromTo(rInd, tInd2, { left: (60 + 100) + 'px' }, { left: (60 + 330 + 100) + 'px', duration: 0.34, immediateRender: false });
  fromTo(rTabs[0], tInd1, { color: '#475569' }, { color: '#2563eb', duration: 0.3, immediateRender: false });
  fromTo(rTabs[0], tInd2, { color: '#2563eb' }, { color: '#475569', duration: 0.3, immediateRender: false });
  const envSvg = svg('svg', { viewBox: '0 0 620 480', width: 620, height: 480, style: 'position:absolute;left:44px;top:274px' }, RC_tab);
  svg('rect', { x: 90, y: 10, width: 260, height: 452, rx: 38, fill: '#ffffff', stroke: '#334155', 'stroke-width': 4 }, envSvg);
  svg('circle', { cx: 220, cy: 32, r: 10, fill: '#0f172a' }, envSvg);
  svg('rect', { x: 108, y: 56, width: 224, height: 388, rx: 24, fill: '#ecfeff', stroke: '#0891b2', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, envSvg);
  svg('rect', { x: 186, y: 448, width: 68, height: 6, rx: 3, fill: '#475569' }, envSvg);
  svg('path', { d: 'M350 32 L440 32 M350 140 L440 140 M350 420 L440 420', stroke: '#64748b', 'stroke-width': 2.5 }, envSvg);
  textDiv(RC_tab, '挖孔摄像头区域', 528, 274 + 14, 560, 40, { fs: 26, weight: 600, color: '#0f172a' });
  textDiv(RC_tab, '内容与文字收进安全区', 528, 274 + 122, 560, 40, { fs: 25, weight: 600, color: '#0e7490' });
  textDiv(RC_tab, '底部手势条留空', 528, 274 + 402, 560, 40, { fs: 26, weight: 600, color: '#0f172a' });
  visWhen(RC_tab, (t) => t >= tL3 - 0.05 && t < tL5 - 0.05);

  // 右侧阶段 3（l5–l6）
  const RC_l56 = h('div', 'abs', world);
  px(RC_l56, 690, 132, 1120, 780);
  css(RC_l56, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '30px', boxShadow: '0 20px 44px rgba(15,23,42,0.08)' });
  textDiv(RC_l56, '竖屏专属：抽屉、底部面板与两级设置', 44, 28, 1040, 48, { fs: 31, weight: 800, color: '#0f172a' });
  const dCard = h('div', 'abs', RC_l56); px(dCard, 44, 112, 500, 620); css(dCard, { background: '#f8fafc', borderRadius: '24px', border: '1.5px solid #e2e8f0' });
  textDiv(dCard, '侧栏抽屉', 28, 22, 440, 42, { fs: 28, weight: 700, color: '#1d4ed8' });
  const dMiniFrame = h('div', 'abs', dCard); px(dMiniFrame, 130, 88, 240, 380); css(dMiniFrame, { background: '#ffffff', border: '3px solid #475569', borderRadius: '30px' });
  const dMiniOpen = h('div', 'abs', dMiniFrame); px(dMiniOpen, 0, 0, 184, 374); css(dMiniOpen, { background: '#dbeafe', borderRadius: '26px 0 0 26px', border: '2px solid #2563eb' });
  const sCard = h('div', 'abs', RC_l56); px(sCard, 576, 112, 500, 620); css(sCard, { background: '#f8fafc', borderRadius: '24px', border: '1.5px solid #e2e8f0' });
  textDiv(sCard, '底部面板 + 两级设置', 28, 22, 444, 42, { fs: 28, weight: 700, color: '#15803d' });
  const sMiniFrame = h('div', 'abs', sCard); px(sMiniFrame, 24, 88, 210, 380); css(sMiniFrame, { background: '#ffffff', border: '3px solid #475569', borderRadius: '30px' });
  const sMiniSheet = h('div', 'abs', sMiniFrame); px(sMiniSheet, 0, 250, 204, 124); css(sMiniSheet, { background: '#dcfce7', border: '2px solid #15803d', borderRadius: '22px 22px 0 0' });
  pillTag(sCard, '设置一级', 272, 132, 198, 64, { bg: '#ffffff', color: '#0f172a', border: '#2563eb', fs: 25, radius: 16 });
  const lvArrow = svg('svg', { viewBox: '0 0 40 40', width: 36, height: 36, style: 'position:absolute;left:346px;top:212px' }, sCard);
  svg('path', { d: 'M20 6 V34 M12 26 L20 34 L28 26', fill: 'none', stroke: '#2563eb', 'stroke-width': 3, 'stroke-linecap': 'round' }, lvArrow);
  pillTag(sCard, '通用二级', 272, 264, 198, 64, { bg: '#eff6ff', color: '#1d4ed8', border: '#2563eb', fs: 25, radius: 16 });
  visWhen(RC_l56, (t) => t >= tL5 - 0.05 && t < tL7 - 0.1);
  F((t) => {
    const u = ease.out3(clamp((t - tL5) / 0.5));
    dMiniOpen.style.transform = `translateX(${(-150 * (1 - u)).toFixed(1)}px)`;
    const ms = t >= tSheet ? 1 : 0;
    sMiniSheet.style.opacity = ms ? '1' : '0.45';
  });

  // 右侧阶段 4（l7–l8 横屏占比）
  const RC_land = h('div', 'abs', world);
  px(RC_land, 1170, 132, 660, 720);
  css(RC_land, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '30px', boxShadow: '0 20px 44px rgba(15,23,42,0.08)' });
  textDiv(RC_land, '横屏紧凑布局', 34, 26, 580, 46, { fs: 31, weight: 800, color: '#0f172a' });
  pillTag(RC_land, '左侧 5 枚图标轨', 34, 96, 280, 52, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 24, radius: 26, shadow: false });
  pillTag(RC_land, '顶栏与工具栏压窄', 336, 96, 288, 52, { bg: '#f8fafc', color: '#334155', border: '#cbd5e1', fs: 24, radius: 26, shadow: false });
  textDiv(RC_land, '终端区域占可用高度比例', 34, 184, 590, 40, { fs: 25, weight: 700, color: '#0f172a' });
  const colBase = 560, maxBarH = 280;
  const col1Bg = h('div', 'abs', RC_land); px(col1Bg, 90, colBase - maxBarH, 180, maxBarH); css(col1Bg, { background: '#f1f5f9', borderRadius: '16px' });
  const col1 = h('div', 'abs', RC_land); px(col1, 90, colBase - 140, 180, 140); css(col1, { background: '#94a3b8', borderRadius: '16px' });
  const col2Bg = h('div', 'abs', RC_land); px(col2Bg, 360, colBase - maxBarH, 180, maxBarH); css(col2Bg, { background: '#eff6ff', borderRadius: '16px' });
  const col2 = h('div', 'abs', RC_land); px(col2, 360, colBase - 190, 180, 190); css(col2, { background: '#2563eb', borderRadius: '16px' });
  textDiv(RC_land, '竖屏参考', 70, colBase + 16, 220, 40, { fs: 24, weight: 600, align: 'center', color: '#475569' });
  textDiv(RC_land, '横屏后', 350, colBase + 16, 200, 40, { fs: 24, weight: 600, align: 'center', color: '#1d4ed8' });
  F((t) => {
    const m = morphState.m;
    const h1 = maxBarH * 0.54, h2 = maxBarH * lerp(0.54, 0.84, m);
    col1.style.top = (colBase - h1) + 'px'; col1.style.height = h1.toFixed(1) + 'px';
    col2.style.top = (colBase - h2) + 'px'; col2.style.height = h2.toFixed(1) + 'px';
  });
  visWhen(RC_land, (t) => t >= tL7 + 0.7 && t < tL9 - 0.1);

  // ── l9–l11 平板大屏 + 键盘底座 ──
  const tabGroup = h('div', 'abs', world);
  px(tabGroup, 0, 0, 1920, 1080);
  const tb = tabletMockup(tabGroup, { x: 110, y: 80, w: 1260, h: 716, name: '平板大屏机身' });
  const tsw = tb.w, tsh = tb.h;
  const sb = h('div', 'abs', tb.screen);
  px(sb, 0, 0, 286, tsh);
  css(sb, { background: '#f7f8fa', borderRight: '1.5px solid #e5e9f0' });
  brandLockup(sb, 22, 84, 0.85, false, true);
  pillTag(sb, '+ 新会话', 20, 154, 246, 50, { bg: '#ffffff', color: '#0f172a', border: '#dbe2ec', fs: 24, radius: 14, shadow: false });
  textDiv(sb, '工作区会话', 24, 230, 220, 34, { fs: 23, weight: 600, color: '#475569' });
  ['整理构建脚本', '默认工作区', 'router-fw 编译', 'Fedora 环境配置'].forEach((nm, i) => {
    const r = h('div', 'abs', sb);
    px(r, 14, 280 + i * 62, 258, 52);
    css(r, { background: i === 1 ? '#e8ecf4' : '#f7f8fa', borderRadius: '12px' });
    const cb = h('div', 'abs', r); px(cb, 0, 8, 5, 36); css(cb, { background: ['#2563eb', '#15803d', '#a16207', '#7c3aed'][i], borderRadius: '3px' });
    textDiv(r, nm, 18, 0, 232, 52, { fs: 23, color: '#0f172a' });
  });
  const balB = h('div', 'abs', sb); px(balB, 18, tsh - 112, 250, 84); css(balB, { background: '#ffffff', borderRadius: '14px', border: '1px solid #e5e9f0' });
  textDiv(balB, '低峰时段  ¥15.72', 16, 0, 220, 84, { fs: 23, weight: 600, color: '#334155' });

  const cLeft = 286, cW = tsw - 286 - 316;
  const cTop = h('div', 'abs', tb.screen);
  px(cTop, cLeft, 0, cW, 66);
  css(cTop, { background: '#ffffff', borderBottom: '1px solid #edf0f5' });
  textDiv(cTop, '文件     开发     终端', 0, 0, cW, 66, { fs: 25, weight: 600, color: '#475569', align: 'center' });
  const cInd = h('div', 'abs', cTop); px(cInd, cW / 2 - 26, 61, 52, 4); css(cInd, { background: '#2563eb', borderRadius: '2px' });
  const b1 = h('div', 'abs', tb.screen); px(b1, cLeft + cW - 490, 108, 450, 76); css(b1, { background: '#2563eb', borderRadius: '22px' });
  textDiv(b1, '帮我在 Fedora 里编译项目', 26, 0, 410, 76, { fs: 25, weight: 600, color: '#ffffff' });
  const b2 = h('div', 'abs', tb.screen); px(b2, cLeft + 34, 216, 500, 150); css(b2, { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '22px' });
  textDiv(b2, '已在内置 Fedora 45 中执行构建', 24, 20, 456, 38, { fs: 24, weight: 600, color: '#0f172a' });
  textDiv(b2, 'gcc 与 python3 工具链就绪', 24, 72, 456, 38, { fs: 23, color: '#15803d' });
  const inB = h('div', 'abs', tb.screen); px(inB, cLeft + 32, tsh - 138, cW - 64, 102); css(inB, { background: '#f6f8fb', border: '1.5px solid #e2e8f0', borderRadius: '24px' });
  textDiv(inB, '发消息或创建任务', 24, 12, cW - 120, 38, { fs: 23, color: '#475569' });
  pillTag(inB, 'DeepSeek-V4.1-Flash', 22, 54, 330, 40, { bg: '#eef3fd', color: '#1d4ed8', border: 'rgba(0,0,0,0)', fs: 23, radius: 20, shadow: false });
  const sB = h('div', 'abs', inB); px(sB, cW - 130, 40, 46, 46); css(sB, { background: '#2563eb', borderRadius: '50%' });
  svgIcon('send', sB, 11, 11, 24, '#ffffff', 2.4);

  const dock = h('div', 'abs', tb.screen);
  px(dock, tsw - 316, 0, 316, tsh);
  css(dock, { background: '#f8fafc', borderLeft: '2px solid #cbd5e1' });
  const dTabs = ['文件', '终端', '旁问'].map((nm, i) => pillTag(dock, nm, 12 + i * 98, 82, 90, 48, { bg: i === 0 ? '#2563eb' : '#ffffff', color: i === 0 ? '#ffffff' : '#334155', border: i === 0 ? '#2563eb' : '#cbd5e1', fs: 23, radius: 24, shadow: false }));
  const dockPanes = [
    { rows: ['demo.py', 'README.md', 'src/main.c'] },
    { rows: ['~/work > make', 'gcc -O2 main.c'] },
    { rows: ['旁问：编译参数', '答：使用 -O2'] },
  ].map((p, k) => {
    const pg = h('div', 'abs', dock);
    px(pg, 14, 154, 288, 480);
    css(pg, { background: '#ffffff', borderRadius: '20px', border: '1.5px solid #e2e8f0' });
    p.rows.forEach((rt, i) => {
      textDiv(pg, rt, 20, 34 + i * 88, 250, 46, { fs: 23, weight: 500, color: k === 1 ? '#1e293b' : '#0f172a', font: '"Mono", "Sans SC"' });
    });
    return pg;
  });

  const kb = kbdDeck(tabGroup, 166, 814, 1148, { h: 112, plain: true, name: '平板键盘' });
  const scCard = h('div', 'abs', tabGroup);
  px(scCard, 1420, 200, 400, 420);
  css(scCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 16px 36px rgba(15,23,42,0.09)' });
  textDiv(scCard, '外接键盘切换面板', 26, 24, 348, 40, { fs: 26, weight: 700, color: '#0f172a' });
  textDiv(scCard, 'Ctrl + Alt +', 26, 92, 348, 38, { fs: 25, weight: 600, color: '#475569', font: '"Mono"', align: 'center' });
  const keyCaps = ['1', '2', '3'].map((nm, i) => {
    const kd = h('div', 'abs', scCard, nm);
    px(kd, 38 + i * 116, 166, 92, 86);
    css(kd, { background: '#f8fafc', border: '2px solid #cbd5e1', borderRadius: '16px', boxShadow: '0 6px 0 #94a3b8', font: '800 32px "Inter"', color: '#0f172a', textAlign: 'center', lineHeight: '82px' });
    return kd;
  });
  const deskTag = pillTag(tabGroup, '最接近桌面版的布局', 1420, 664, 400, 58, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 26, radius: 29, shadow: false });
  const deskBox = h('div', 'abs', tb.screen);
  px(deskBox, 8, 8, tsw - 334, tsh - 18);
  css(deskBox, { border: '3px solid #2563eb', borderRadius: '24px', background: 'transparent' });

  visWhen(phoneStage, (t) => t < tL9 - 0.1);
  visWhen(tabGroup, (t) => t >= tL9 - 0.1);
  visWhen(deskTag, (t) => t >= T('l9') + 0.4);
  const l10a = T('l10'), l11a = T('l11');
  const dt1 = l10a + (l11a - l10a) * 0.22, dt2 = l10a + (l11a - l10a) * 0.56;
  dockPanes.forEach((pg, i) => visWhen(pg, (t) => {
    const cur = t < dt1 ? 0 : t < dt2 ? 1 : 2;
    return cur === i;
  }));
  visWhen(deskBox, (t) => t >= l11a + 0.15);
  F((t) => {
    const cur = t < dt1 ? 0 : t < dt2 ? 1 : 2;
    dTabs.forEach((tbEl, i) => {
      tbEl.style.backgroundColor = i === cur ? '#2563eb' : '#ffffff';
      tbEl.style.color = i === cur ? '#ffffff' : '#334155';
    });
    keyCaps.forEach((kc, i) => {
      kc.style.backgroundColor = i === cur ? '#bfdbfe' : '#f8fafc';
      kc.style.transform = i === cur ? 'translateY(5px)' : 'translateY(0px)';
    });
  });
  sfx('pop', tTabIn(tL9) + 0.2, { p: -0.1, g: 0.65 });
  sfx('tick', dt1 + 0.05, { p: 0.25, g: 0.6 });
  sfx('tick', dt2 + 0.05, { p: 0.25, g: 0.6 });
  sfx('chime', l11a + 0.3, { p: -0.2, g: 0.55 });
  function tTabIn(t) { return t; }
  void kb; void cInd;
});
