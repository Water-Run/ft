// 场景 11：内置 WebView 授权浏览器（Obsidian Studio 暗调）
// 左：旗舰暗色手机走完 DeepSeek 账号登录授权闭环；右：清晰链接分流图（授权进内置 WebView 浮层，普通外链交系统浏览器）。
scene('more_web', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('w1'), t2 = T('w2');

  // ── 左侧：CNC 旗舰暗色手机演示 InAppBrowser 授权闭环 ──
  const ph = phoneMockup(world, { x: 100, y: 80, w: 396, h: 840, dark: true, name: '内置授权浏览器手机' });
  statusBar(ph.screen, ph.w, { dark: true, time: '10:53' });
  gestureBar(ph.screen, ph.w, ph.h, true);
  nativeTabs(ph.screen, ph.w, { dark: true, y: 38, active: 1 });

  // 底层：登录后进入 DSHU 开发首页
  cropImg('darkDev', ph.screen, 0, 94, ph.w, ph.h - 110, 0, 'cover');

  // 浮层：独立内置 WebView 授权页（w1 升起，w2 授权通过后滑落回到对话）
  const authSheet = h('div', 'abs', ph.screen);
  px(authSheet, 0, 94, ph.w, ph.h - 110);
  css(authSheet, { background: '#141821', zIndex: 26, borderTop: '1px solid #2a3140' });

  const urlBar = h('div', 'abs', authSheet);
  px(urlBar, 0, 0, ph.w, 56);
  css(urlBar, { background: '#1a1f2b', borderBottom: '1px solid #2a3140' });
  svgIcon('lock', urlBar, 18, 17, 22, '#4ade80', 2);
  textDiv(urlBar, 'DeepSeek 账号授权', 50, 10, 260, 36, { fs: 23, weight: 700, color: '#f8fafc', lh: 36 });
  svgIcon('cross', urlBar, ph.w - 44, 16, 22, '#9ba3b4', 2);

  appIcon(authSheet, Math.round(ph.w / 2 - 40), 124, 80, 18);
  textDiv(authSheet, 'DeepSeek 账号登录', 24, 224, ph.w - 48, 38, { fs: 27, weight: 800, color: '#f8fafc', align: 'center' });
  textDiv(authSheet, '内置 InAppBrowser 安全浮层', 24, 268, ph.w - 48, 30, { fs: 22, color: '#9ba3b4', align: 'center' });

  const authBtn = pillTag(authSheet, '确认授权登录', 44, 344, ph.w - 88, 56, {
    bg: '#2563eb', color: '#ffffff', border: '#60a5fa', fs: 25, radius: 14,
  });
  const okChip = h('div', 'abs', authSheet);
  px(okChip, 64, 434, ph.w - 128, 56);
  css(okChip, { background: '#132a20', border: '1.5px solid #4ade80', borderRadius: '14px', visibility: 'hidden' });
  svgIcon('check', okChip, 22, 14, 28, '#4ade80', 2.6);
  textDiv(okChip, '授权已完成', 62, 10, 168, 36, { fs: 24, weight: 700, color: '#86efac', lh: 36 });

  touchDot(authSheet, Math.round(ph.w / 2), 372, t2 + 0.55, 26, '#93c5fd');
  F((t) => {
    okChip.style.visibility = t >= t2 + 0.9 ? 'visible' : 'hidden';
    authBtn.style.opacity = t >= t2 + 0.9 ? '0.45' : '1';
  });
  fromTo(authSheet, t1 + 0.15, { y: 460, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.52, ease: 'power3.out' });
  fromTo(authSheet, t2 + 2.2, { y: 0, autoAlpha: 1 }, { y: 520, autoAlpha: 0, duration: 0.48, ease: 'power2.in', immediateRender: false });

  // ── 右侧：清晰链接分流与 OAuth 闭环图 ──
  const rArea = h('div', 'abs', world);
  px(rArea, 556, 76, 1264, 844);

  sceneHeader(rArea, '04 · IN-APP WEBVIEW AUTH', '内置 WebView 浏览器：账号授权在应用内闭环完成', 0, 0, 1240, true);

  // 主卡片：OAuth 内置授权闭环
  const loopCard = h('div', 'abs surf-dark', rArea);
  px(loopCard, 0, 124, 1264, 434);
  css(loopCard, { borderColor: 'rgba(110,162,255,0.36)' });
  textDiv(loopCard, '内置 WebView 授权闭环（InAppBrowser.kt）', 34, 26, 760, 38, { fs: 28, weight: 800, color: '#7bb0ff' });

  const steps = [
    ['chat',   '1. 发起登录',       'DSHU 开发页请求授权', '#6ea2ff', 42],
    ['globe',  '2. 内置 WebView',   '/dsh/authorize 安全浮层', '#4ade80', 446],
    ['check',  '3. 回环回调完成',   '/oauth/callback 自动返回', '#c084fc', 850],
  ];
  const stEls = steps.map(([ic, nm, ds, col, sx]) => {
    const b = h('div', 'abs surf-dark-2', loopCard);
    px(b, sx, 108, 372, 206);
    css(b, { borderTop: '5px solid ' + col });
    svgIcon(ic, b, 26, 28, 34, col, 2);
    textDiv(b, nm, 72, 26, 276, 36, { fs: 27, weight: 800, color: '#f8fafc', lh: 36 });
    textDiv(b, ds, 26, 94, 320, 74, { fs: 23, font: '"Mono", "Sans SC"', color: '#9ba3b4', lh: 34, wrap: true });
    return b;
  });

  // 连接三步与返回闭环的 SVG 流动轨迹
  const lSvg = svg('svg', { viewBox: '0 0 1264 434', width: 1264, height: 434, style: 'position:absolute;left:0;top:0;pointer-events:none' }, loopCard);
  svg('line', { x1: 414, y1: 210, x2: 446, y2: 210, stroke: '#6ea2ff', 'stroke-width': 3 }, lSvg);
  svg('line', { x1: 818, y1: 210, x2: 850, y2: 210, stroke: '#4ade80', 'stroke-width': 3 }, lSvg);
  svg('path', { d: 'M 1036 314 L 1036 394 L 228 394 L 228 314', fill: 'none', stroke: 'rgba(192,132,252,0.55)', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, lSvg);
  svg('text', { x: 632, y: 374, 'text-anchor': 'middle', fill: '#cbd5e1', style: 'font: 600 22px "Sans SC"' }, lSvg).textContent = '授权完成自动关闭浮层，无缝回到对话';

  const orb = svg('circle', { cx: 42, cy: 394, r: 6.5, fill: '#c084fc' }, lSvg);
  F((t) => {
    const u = ((t * 0.45) % 1 + 1) % 1;
    orb.setAttribute('cx', lerp(1036, 228, u).toFixed(1));
    orb.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    stEls.forEach((el, i) => {
      const hi = (i === 0 && t < t2) || (i === 1 && t >= t2 && t < t2 + 1.6) || (i === 2 && t >= t2 + 1.6);
      el.style.borderColor = hi ? steps[i][3] : 'rgba(255,255,255,0.12)';
    });
  });

  // 下方卡片：普通外部链接分流边界（严谨对齐 FACTS）
  const extCard = h('div', 'abs surf-dark', rArea);
  px(extCard, 0, 594, 1264, 210);
  svgIcon('extLink', extCard, 34, 34, 36, '#9ba3b4', 2);
  textDiv(extCard, '普通外部链接与安全分流', 88, 30, 520, 38, { fs: 28, weight: 800, color: '#f8fafc' });
  textDiv(extCard, 'GitHub 仓库、使用文档、Markdown 外部网页仍交给系统浏览器或已安装应用打开；未授权的本地回环与异常协议自动拦截，零本机桥接暴露。', 88, 86, 1136, 94, { fs: 23, color: '#9ba3b4', lh: 36, wrap: true });

  fadeIn(ph.outer, c0 + 0.05, { x: -24, y: 0, d: 0.48 });
  fadeIn(loopCard, t1, { y: 18, d: 0.5 });
  fadeIn(extCard, t1 + 0.6, { y: 18, d: 0.48 });
  sfx('pop', t1, { g: 0.45 });
  sfx('blip', t2 + 0.55, { g: 0.48, p: -0.3 });
  sfx('chime', t2 + 1.0, { g: 0.5 });

  camDrift(cam, s, 24);
});
