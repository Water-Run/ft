// 链接分流与内置 WebView 登录授权闭环：手机开发页点链接弹出内置浏览器，DeepSeek 授权在 WebView 内走完自动回到对话。
scene('more_web', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, -18);

  const ph = phoneMockup(world, { x: 170, y: 88, w: 430, h: 834, name: '内置 WebView 手机' });
  const sw = ph.w, sh = ph.h;
  statusBar(ph.screen, sw, { time: '10:45' });
  const nativeHead = h('div', 'abs', ph.screen);
  px(nativeHead, 0, 36, sw, 64);
  css(nativeHead, { background: '#ffffff', borderBottom: '1px solid #e8edf5' });
  textDiv(nativeHead, '文件    开发    终端', 0, 0, sw, 60, { fs: 24, weight: 600, color: '#475569', align: 'center' });
  const devU = h('div', 'abs', nativeHead); px(devU, sw / 2 - 24, 60, 48, 4); css(devU, { background: '#2563eb', borderRadius: '2px' });

  // 初始对话页（含可点击的 DeepSeek 登录链接胶囊）
  const chatPage = h('div', 'abs', ph.screen);
  px(chatPage, 0, 100, sw, sh - 100);
  css(chatPage, { background: '#f8fafc' });
  const msgA = h('div', 'abs', chatPage);
  px(msgA, 24, 44, sw - 48, 160);
  css(msgA, { background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '22px' });
  textDiv(msgA, '调用需要账号授权', 22, 16, sw - 92, 38, { fs: 24, weight: 600, color: '#0f172a' });
  pillTag(msgA, '打开 DeepSeek 授权链接', 20, 80, sw - 88, 56, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 24, radius: 16, shadow: false });
  gestureBar(chatPage, sw, sh - 100, false);

  // 内置 WebView 浮层窗口（覆盖屏幕下部，升起前对话文字淡出）
  const webWin = h('div', 'abs', ph.screen);
  px(webWin, 0, 112, sw, sh - 112);
  css(webWin, { background: '#ffffff', borderRadius: '30px 30px 0 0', borderTop: '2px solid #93c5fd', boxShadow: '0 -16px 36px rgba(15,23,42,0.2)', zIndex: 20 });
  svgIcon('arrowL', webWin, 20, 18, 28, '#334155');
  const reloadSvg = svgIcon('refresh', webWin, sw - 130, 18, 28, '#334155');
  const addrBar = h('div', 'abs', webWin);
  px(addrBar, 62, 10, sw - 208, 44);
  css(addrBar, { background: '#f1f5f9', borderRadius: '22px' });
  svgIcon('lock', addrBar, 14, 10, 24, '#15803d', 2);
  textDiv(addrBar, 'DeepSeek 授权', 46, 0, 230, 44, { fs: 23, weight: 600, color: '#334155' });
  svgIcon('cross', webWin, sw - 56, 20, 24, '#475569');

  const authBody = h('div', 'abs', webWin);
  px(authBody, 0, 68, sw, sh - 180);
  css(authBody, { background: '#ffffff' });
  whaleGlyph(authBody, sw / 2 - 48, 54, 96, '#0f172a');
  textDiv(authBody, 'DeepSeek', 0, 140, sw, 48, { fs: 34, weight: 800, align: 'center', color: '#0f172a', font: '"Inter"' });
  textDiv(authBody, '账号登录授权', 0, 196, sw, 38, { fs: 25, align: 'center', color: '#475569' });
  pillTag(authBody, '登录并授权', sw / 2 - 168, 262, 336, 68, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 28, radius: 34, shadow: false });

  // 进度转圈与成功对勾（放在按钮下方空白区，不压文字）
  const spinBox = svg('svg', { viewBox: '0 0 60 60', width: 64, height: 64, style: `position:absolute;left:${sw / 2 - 32}px;top:366px;display:block` }, authBody);
  svg('circle', { cx: 30, cy: 30, r: 23, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 6 }, spinBox);
  svg('path', { d: 'M30 7 A23 23 0 0 1 53 30', fill: 'none', stroke: '#2563eb', 'stroke-width': 6, 'stroke-linecap': 'round' }, spinBox);
  css(spinBox, { transformOrigin: '32px 32px' });
  F((t) => { spinBox.style.transform = `rotate(${((t * 260) % 360).toFixed(1)}deg)`; });

  const okBadge = h('div', 'abs', authBody);
  px(okBadge, sw / 2 - 34, 362, 68, 68);
  css(okBadge, { background: '#15803d', borderRadius: '50%' });
  const okTick = svg('path', { d: 'M14 35 L28 48 L54 20', fill: 'none', stroke: '#ffffff', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg('svg', { viewBox: '0 0 68 68', width: 68, height: 68, style: 'display:block' }, okBadge));
  okTick.style.strokeDasharray = '80';
  // 关闭后回到的对话页（新增授权成功回复气泡）
  const chatBack = h('div', 'abs', ph.screen);
  px(chatBack, 0, 100, sw, sh - 100);
  css(chatBack, { background: '#f8fafc' });
  const msgB = h('div', 'abs', chatBack);
  px(msgB, 24, 44, sw - 48, 110);
  css(msgB, { background: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: '22px' });
  textDiv(msgB, '授权已在 WebView 内完成', 22, 0, sw - 92, 110, { fs: 23, weight: 600, color: '#0f172a' });
  const msgC = h('div', 'abs', chatBack);
  px(msgC, 24, 180, sw - 48, 140);
  css(msgC, { background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '22px' });
  svgIcon('check', msgC, 20, 22, 34, '#15803d', 2.4);
  textDiv(msgC, '登录成功', 66, 18, sw - 110, 40, { fs: 26, weight: 700, color: '#15803d' });
  textDiv(msgC, '已可继续调用模型能力', 24, 76, sw - 48, 38, { fs: 24, color: '#14532d' });
  gestureBar(chatBack, sw, sh - 100, false);
  ;

  const w1a = T('w1'), w2a = T('w2');
  const tLink = w1a + (w2a - w1a) * 0.22;
  touchDot(msgA, sw / 2, 44 + 108, tLink - 0.08, 32);
  sfx('pop', tLink, { p: -0.3, g: 0.65 });
  fadeOut(chatPage, tLink + 0.05, { d: 0.2 });
  vanish(chatPage, tLink + 0.28);
  wipe(webWin, tLink + 0.3, { dir: 'b', d: 0.42 });
  fromTo(reloadSvg, tLink + 0.35, { rotation: 0 }, { rotation: 360, duration: 0.6, ease: 'power2.out' });
  sfx('whoosh', tLink + 0.3, { g: 0.4, p: -0.2 });

  // w2：点登录按钮 -> 转圈 -> 对勾 -> 自动关闭回对话页
  const spanW2 = Math.max(3, s.end - 0.2 - w2a);
  const tClick = w2a + spanW2 * 0.10, tOk = w2a + spanW2 * 0.40, tClose = w2a + spanW2 * 0.72;
  touchDot(authBody, sw / 2, 262 + 34, tClick - 0.1, 34);
  fromTo(spinBox, tClick, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
  sfx('tick', tClick + 0.05, { p: -0.2, g: 0.6 });
  vanish(spinBox, tOk);
  appear(okBadge, tOk + 0.02);
  fromTo(okTick, tOk + 0.06, { strokeDashoffset: 80 }, { strokeDashoffset: 0, duration: 0.42, ease: 'power2.out' });
  fromTo(okBadge, tOk + 0.02, { scale: 0.6 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
  sfx('chime', tOk + 0.15, { p: -0.15, g: 0.7 });

  fadeOut(webWin, tClose, { d: 0.28, y: 30 });
  vanish(webWin, tClose + 0.3);
  appear(chatBack, tClose + 0.31);
  sfx('whoosh', tClose, { g: 0.35, p: -0.2 });
  sfx('pop', tClose + 0.34, { p: -0.3, g: 0.6 });

  // ── 右侧：闭环分流轨道与授权回路（闭环光点沿轨道循环，首尾闭合不跳闪）──
  const loopBox = h('div', 'abs', world);
  px(loopBox, 710, 120, 1120, 740);
  loopBox.dataset.name = 'WebView 授权闭环轨道';
  textDiv(loopBox, '链接打开的分流与闭环', 24, 10, 720, 48, { fs: 34, weight: 800, color: '#0f172a' });

  const loopSvg = svg('svg', { viewBox: '0 0 1120 680', width: 1120, height: 680, style: 'position:absolute;left:0;top:86px' }, loopBox);
  const loopD = 'M 260 160 L 860 160 A 110 110 0 0 1 970 270 L 970 430 A 110 110 0 0 1 860 540 L 260 540 A 110 110 0 0 1 150 430 L 150 270 A 110 110 0 0 1 260 160 Z';
  const loopPath = svg('path', { d: loopD, fill: 'none', stroke: '#cbd5e1', 'stroke-width': 10, 'stroke-linecap': 'round' }, loopSvg);
  const loopBlue = svg('path', { d: loopD, fill: 'none', stroke: '#2563eb', 'stroke-width': 5, opacity: 0.85 }, loopSvg);
  draw(loopBlue, w1a + 0.2, 1.4);

  pillTag(loopBox, 'DSHU 对话页', 60, 100, 300, 64, { bg: '#ffffff', color: '#0f172a', border: '#93c5fd', fs: 28, radius: 32 });
  pillTag(loopBox, '内置 WebView 浮层', 750, 100, 350, 64, { bg: '#eff6ff', color: '#1d4ed8', border: '#2563eb', fs: 28, radius: 32 });
  pillTag(loopBox, 'DeepSeek 账号授权', 750, 688, 350, 64, { bg: '#ffffff', color: '#0f172a', border: '#93c5fd', fs: 27, radius: 32 });
  pillTag(loopBox, '回到对话继续', 60, 688, 300, 64, { bg: '#f0fdf4', color: '#15803d', border: '#15803d', fs: 28, radius: 32 });
  // 站点标签放在环外（y 100..164 在顶边 y=246 上方？环顶在 loopSvg y=160 -> loopBox y=86+160=246；站点顶 100..164 在环上方，引线连接）
  const connSvg = svg('svg', { viewBox: '0 0 1120 860', width: 1120, height: 860, style: 'position:absolute;left:0;top:0;pointer-events:none' }, loopBox);
  // 移到下层（DOM 插到 loopSvg 之前，避免盖站点胶囊底）
  loopBox.insertBefore(connSvg, loopSvg);
  svg('path', { d: 'M210 164 V 242 M925 164 V 242 M925 600 V 684 M210 600 V 684', stroke: '#94a3b8', 'stroke-width': 3, fill: 'none' }, connSvg);
  // 注意 loopSvg 顶边 y=160 在 loopBox 内为 246，底边 540+86=626 -> 连线在站点与环线间空隙，不碰字

  const centerCard = h('div', 'abs', loopBox);
  px(centerCard, 340, 286, 440, 238);
  css(centerCard, { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '28px' });
  const cBadge = textDiv(centerCard, '内置浏览器', 0, 34, 440, 44, { fs: 28, weight: 700, align: 'center', color: '#1d4ed8' });
  const cSub = textDiv(centerCard, '打开授权链接', 0, 112, 440, 40, { fs: 25, align: 'center', color: '#475569' });
  keyed(cBadge).at(w2a, { html: '授权闭环进行中' }).at(tOk, { html: '授权完成' }).at(tClose, { html: '浮层已自动关闭' });
  keyed(cSub).at(w2a, { html: '无需跳到外部应用' }).at(tOk, { html: 'DeepSeek 登录成功' }).at(tClose, { html: '回到 DSHU 对话' });

  const orb = svg('circle', { r: 14, fill: '#1d4ed8', stroke: '#ffffff', 'stroke-width': 4 }, loopSvg);
  const totalLen = loopPath.getTotalLength();
  F((t) => {
    const u = ((t * 0.16) % 1 + 1) % 1;
    const pt = loopPath.getPointAtLength(u * totalLen);
    orb.setAttribute('cx', pt.x.toFixed(1));
    orb.setAttribute('cy', pt.y.toFixed(1));
  });

  // 次要角落：普通外链的系统浏览器对比标签（放在 loopBox 右侧下方干净区，不碰站点胶囊）
  pillTag(world, '普通网页外链 → 系统浏览器', 1090, 884, 620, 50, { bg: '#f8fafc', color: '#475569', border: '#e2e8f0', fs: 23, radius: 25, shadow: false });
  sfx('blip', w2a + 0.2, { p: 0.2, g: 0.5 });
  void devU;
});
