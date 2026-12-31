// 场景 11：内置 WebView 授权浏览器（Obsidian Studio 暗调）
// 左：CNC 旗舰手机运行像素级 InAppBrowser 浮层（带网页顶部进度条 + 弹性上滑/收回 + 触控按钮按压 + 自动回到已登录对话页）；
// 右：OAuth 闭环三步流光轨迹与外链安全分流卡片。
scene('more_web', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('w1'), t2 = T('w2');

  // ── 左侧：CNC 旗舰暗色手机演示像素级 InAppBrowser 授权闭环 ──
  const ph = phoneMockup(world, { x: 100, y: 80, w: 396, h: 840, dark: true, name: '内置授权浏览器手机', sweepT0: c0 });
  const authUI = dshuInAppAuthUI(ph.screen, ph.w, ph.h);

  const tTap = t2 + 0.55;
  pointerRig(ph.screen, [
    { t: t2,   x: authUI.btnCenter.x + 62, y: authUI.btnCenter.y + 52 },
    { t: tTap, x: authUI.btnCenter.x,      y: authUI.btnCenter.y, tap: true },
  ], { color: '#93c5fd', start: t2 - 0.05, end: t2 + 1.85, z: 62 });

  F((t) => {
    const slideIn  = springU(clamp((t - (t1 + 0.12)) / 0.58));
    const slideOut = ease.in2(clamp((t - (t2 + 2.05)) / 0.48));
    const slideU = clamp(slideIn - slideOut, 0, 1);
    const loadU = ease.out3(clamp((t - (t1 + 0.35)) / 0.95));
    const pBtn = pressPulse(t, tTap, 0.25);
    const okU = ease.out3(clamp((t - (tTap + 0.28)) / 0.35));
    authUI.update(slideU, loadU, pBtn, okU);
  });

  // ── 右侧：清晰链接分流与 OAuth 闭环流光图 ──
  const rArea = h('div', 'abs', world);
  px(rArea, 556, 76, 1264, 844);

  sceneHeader(rArea, '04 · IN-APP WEBVIEW AUTH', '内置 WebView 浏览器：账号授权在应用内闭环完成', 0, 0, 1240, true);

  const loopCard = h('div', 'abs surf-dark', rArea);
  px(loopCard, 0, 124, 1264, 434);
  css(loopCard, { borderColor: 'rgba(110,162,255,0.38)' });
  textDiv(loopCard, '内置 WebView 授权闭环（InAppBrowser.kt）', 34, 26, 760, 38, { fs: 28, weight: 800, color: '#7bb0ff' });

  const steps = [
    ['chat',  '1. 发起登录',     'DSHU 开发页请求授权', '#6ea2ff', 42],
    ['globe', '2. 内置 WebView', '/dsh/authorize 安全浮层', '#4ade80', 446],
    ['check', '3. 回环回调完成', '/oauth/callback 自动返回', '#c084fc', 850],
  ];
  const stEls = steps.map(([ic, nm, ds, col, sx], i) => {
    const b = h('div', 'abs surf-dark-2', loopCard);
    px(b, sx, 108, 372, 206);
    css(b, { borderTop: '5px solid ' + col });
    svgIcon(ic, b, 26, 28, 34, col, 2);
    textDiv(b, nm, 72, 26, 276, 36, { fs: 27, weight: 800, color: '#f8fafc', lh: 36 });
    textDiv(b, ds, 26, 94, 320, 74, { fs: 23, font: '"Mono", "Sans SC"', color: '#9ba3b4', lh: 34, wrap: true });
    fadeIn(b, t1 + 0.1 + i * 0.22, { y: 14, d: 0.42 });
    return b;
  });

  const lSvg = svg('svg', { viewBox: '0 0 1264 434', width: 1264, height: 434, style: 'position:absolute;left:0;top:0;pointer-events:none' }, loopCard);
  svg('line', { x1: 414, y1: 210, x2: 446, y2: 210, stroke: '#6ea2ff', 'stroke-width': 3 }, lSvg);
  svg('line', { x1: 818, y1: 210, x2: 850, y2: 210, stroke: '#4ade80', 'stroke-width': 3 }, lSvg);
  svg('path', { d: 'M 1036 314 L 1036 394 L 228 394 L 228 314', fill: 'none', stroke: 'rgba(192,132,252,0.55)', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, lSvg);
  svg('text', { x: 632, y: 374, 'text-anchor': 'middle', fill: '#cbd5e1', style: 'font: 600 22px "Sans SC"' }, lSvg).textContent = '授权完成自动关闭浮层，无缝回到对话';

  const orb1 = svg('circle', { cx: 414, cy: 210, r: 6, fill: '#6ea2ff' }, lSvg);
  const orb2 = svg('circle', { cx: 818, cy: 210, r: 6, fill: '#4ade80' }, lSvg);
  const orbBack = svg('circle', { cx: 1036, cy: 394, r: 7, fill: '#c084fc' }, lSvg);
  F((t) => {
    const u1 = ((t * 0.9) % 1 + 1) % 1;
    orb1.setAttribute('cx', lerp(414, 446, u1).toFixed(1));
    orb1.setAttribute('opacity', Math.sin(u1 * Math.PI).toFixed(2));
    orb2.setAttribute('cx', lerp(818, 850, u1).toFixed(1));
    orb2.setAttribute('opacity', Math.sin(u1 * Math.PI).toFixed(2));

    const ub = ((t * 0.52) % 1 + 1) % 1;
    orbBack.setAttribute('cx', lerp(1036, 228, ub).toFixed(1));
    orbBack.setAttribute('opacity', Math.sin(ub * Math.PI).toFixed(3));
    stEls.forEach((el, i) => {
      const hi = (i === 0 && t < t2) || (i === 1 && t >= t2 && t < t2 + 1.4) || (i === 2 && t >= t2 + 1.4);
      el.style.borderColor = hi ? steps[i][3] : 'rgba(255,255,255,0.12)';
      el.style.transform = hi ? 'translateY(-6px)' : 'translateY(0px)';
    });
  });

  const extCard = h('div', 'abs surf-dark', rArea);
  px(extCard, 0, 594, 1264, 210);
  svgIcon('extLink', extCard, 34, 34, 36, '#9ba3b4', 2);
  textDiv(extCard, '普通外部链接与安全分流', 88, 30, 520, 38, { fs: 28, weight: 800, color: '#f8fafc' });
  textDiv(extCard, 'GitHub 仓库、使用文档、Markdown 外部网页仍交给系统浏览器或已安装应用打开；未授权的本地回环与异常协议自动拦截，零本机桥接暴露。', 88, 86, 1136, 94, { fs: 23, color: '#9ba3b4', lh: 36, wrap: true });

  fadeIn(ph.outer, c0 + 0.05, { x: -24, y: 0, d: 0.48 });
  fadeIn(loopCard, t1, { y: 18, d: 0.5 });
  fadeIn(extCard, t1 + 0.6, { y: 18, d: 0.48 });
  sfx('pop', t1, { g: 0.45 });
  sfx('blip', tTap, { g: 0.48, p: -0.3 });
  sfx('chime', tTap + 0.35, { g: 0.5 });

  camDrift(cam, s, 24);
});
