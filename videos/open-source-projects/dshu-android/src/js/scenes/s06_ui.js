// 03 三套 UI 设计：README 三设备同台实拍构图 -> 首页输入区放大演示随问/旁问/目标与底部 Sheet 不占主草稿。
scene('ui', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 24);

  const ov = overlay(world);

  // ── 阶段 1：三设备同台（u1–u5）──
  const stage1 = h('div', 'abs', world);
  px(stage1, 0, 0, 1920, 1080);

  const ring1 = h('div', 'abs', stage1); px(ring1, 112, 104, 372, 746);
  const ring2 = h('div', 'abs', stage1); px(ring2, 530, 68, 804, 538);
  const ring3 = h('div', 'abs', stage1); px(ring3, 1350, 200, 470, 252);
  [ring1, ring2, ring3].forEach((r) => css(r, { border: '5px solid rgba(37,99,235,0)', borderRadius: '44px', background: 'transparent' }));

  const p1 = phoneMockup(stage1, { x: 122, y: 112, w: 352, h: 730, name: '竖屏手机' });
  cropImg('homePortrait', p1.screen, 0, 0, p1.w, p1.h);
  const t1 = tabletMockup(stage1, { x: 540, y: 78, w: 784, h: 512, name: '平板大屏' });
  cropImg('homeTablet', t1.screen, 0, 0, t1.w, t1.h);
  const kb1 = kbdDeck(stage1, 578, 604, 708, { h: 116, plain: true, name: '平板键盘底座' });
  const p2 = phoneMockup(stage1, { x: 1360, y: 208, w: 448, h: 226, name: '横屏手机' });
  cropImg('homeLand', p2.screen, 0, 0, p2.w, p2.h);

  const lab1 = pillTag(stage1, '手机竖屏 Portrait', 122, 860, 352, 56, { bg: '#ffffff', color: '#0f172a', border: '#cbd5e1', fs: 25, radius: 28 });
  const lab2 = pillTag(stage1, '平板大屏 Tablet', 744, 746, 380, 56, { bg: '#ffffff', color: '#0f172a', border: '#cbd5e1', fs: 25, radius: 28 });
  const lab3 = pillTag(stage1, '手机横屏 Landscape', 1360, 464, 448, 56, { bg: '#ffffff', color: '#0f172a', border: '#cbd5e1', fs: 25, radius: 28 });

  fadeIn(p1.outer, c0 + 0.1, { y: 30, d: 0.6 });
  fadeIn(t1.outer, c0 + 0.22, { y: 26, d: 0.6 });
  fadeIn(p2.outer, c0 + 0.34, { y: 24, d: 0.6 });
  fadeIn(kb1.deck, c0 + 0.45, { y: 30, d: 0.6 });
  fadeIn(lab1, T('u1') + 0.15, { y: 12, d: 0.4 });
  fadeIn(lab3, T('u3') + 0.3, { y: 12, d: 0.4 });
  fadeIn(lab2, T('u4') - 0.2, { y: 12, d: 0.4 });

  const seq = [
    { t: T('u1') + 0.05, ring: ring1, pan: -0.35 },
    { t: T('u1') + 0.4, ring: ring3, pan: 0.35 },
    { t: T('u3') + 0.05, ring: ring1, pan: -0.35 },
    { t: T('u3') + 0.5, ring: ring3, pan: 0.35 },
    { t: T('u4') - 0.2, ring: ring2, pan: 0.0 },
  ];
  seq.forEach((it) => {
    fromTo(it.ring, it.t, { borderColor: 'rgba(37,99,235,0)' }, { borderColor: 'rgba(37,99,235,0.75)', duration: 0.4, immediateRender: false });
    fromTo(it.ring, it.t + 0.65, { borderColor: 'rgba(37,99,235,0.75)' }, { borderColor: 'rgba(37,99,235,0.18)', duration: 0.55, immediateRender: false });
    sfx('pop', it.t + 0.08, { p: it.pan, g: 0.5 });
  });

  // u2 窗口大小变化重排连线
  const linkA = path(ov, 'M 474 440 C 505 440, 512 330, 540 330', 'accent', { w: 3, arrow: true, opacity: 0.65 });
  const linkB = path(ov, 'M 1324 330 C 1342 330, 1344 320, 1360 320', 'accent', { w: 3, arrow: true, opacity: 0.65 });
  draw(linkA, T('u2'), 0.6); draw(linkB, T('u2') + 0.15, 0.5);
  sfx('whoosh', T('u2') + 0.05, { g: 0.45, p: 0 });

  // u5 桌面小弹窗对比卡（u6 前淡出）
  const deskGhost = h('div', 'abs', stage1);
  px(deskGhost, 1360, 548, 448, 300);
  css(deskGhost, { background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '24px', boxShadow: '0 16px 36px rgba(15,23,42,0.10)' });
  textDiv(deskGhost, '/ 桌面弹窗方式', 24, 20, 400, 40, { fs: 25, weight: 700, color: '#475569' });
  pillTag(deskGhost, '/btw  随问命令', 24, 92, 390, 50, { bg: '#f8fafc', color: '#334155', border: '#e2e8f0', radius: 12, fs: 23, font: '"Mono"', shadow: false });
  pillTag(deskGhost, '/side  旁问命令', 24, 158, 390, 50, { bg: '#f8fafc', color: '#334155', border: '#e2e8f0', radius: 12, fs: 23, font: '"Mono"', shadow: false });
  textDiv(deskGhost, '桌面弹窗不适合手机', 24, 232, 400, 40, { fs: 24, color: '#92400e' });

  // ── 阶段 2：u6–u8 首页输入区特写 + 底部 Sheet ──
  const stage2 = h('div', 'abs', world);
  px(stage2, 0, 0, 1920, 1080);
  const tU6 = T('u6');
  visWhen(stage1, (t) => t < tU6 - 0.06);
  visWhen(stage2, (t) => t >= tU6 - 0.06);
  visWhen(deskGhost, (t) => t >= T('u5') + 0.05 && t < tU6 - 0.06);

  const hp = phoneMockup(stage2, { x: 180, y: 84, w: 438, h: 842, name: '首页特写手机' });
  const sw = hp.w, sh = hp.h;
  statusBar(hp.screen, sw, { time: '10:45' });
  const homeBody = h('div', 'abs', hp.screen);
  px(homeBody, 0, 36, sw, sh - 36);
  const uiHome = devHomeUI(homeBody, sw, sh - 36, { noTop: true, draft: '帮我整理这个项目的构建脚本', draftColor: '#0f172a' });
  textDiv(hp.screen, '文件    开发    终端', 0, 40, sw, 36, { fs: 24, weight: 600, color: '#334155', align: 'center' });
  const tabBlue = h('div', 'abs', hp.screen); px(tabBlue, sw / 2 - 24, 76, 48, 4); css(tabBlue, { background: '#2563eb', borderRadius: '2px' });
  gestureBar(hp.screen, sw, sh, false);

  const zoom = h('div', 'abs', stage2);
  px(zoom, 712, 112, 1098, 808);
  css(zoom, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '30px', boxShadow: '0 22px 46px rgba(15,23,42,0.10)' });
  textDiv(zoom, '开发页首页 · 输入区放大', 40, 26, 640, 44, { fs: 30, weight: 800, color: '#0f172a' });
  pillTag(zoom, '三套 UI 专属交互', 790, 24, 264, 50, { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', fs: 23, radius: 25, shadow: false });

  const draftCard = h('div', 'abs', zoom);
  px(draftCard, 40, 102, 1018, 196);
  css(draftCard, { background: '#f8fafc', border: '2.5px solid #cbd5e1', borderRadius: '26px' });
  textDiv(draftCard, '帮我整理这个项目的构建脚本', 34, 24, 950, 44, { fs: 32, weight: 600, color: '#0f172a' });
  svgIcon('plus', draftCard, 34, 128, 28, '#475569');
  pillTag(draftCard, 'DeepSeek-V4.1-Flash', 80, 122, 340, 48, { bg: '#eef3fd', color: '#1d4ed8', border: 'rgba(0,0,0,0)', fs: 24, radius: 24, shadow: false });
  const sendB = h('div', 'abs', draftCard); px(sendB, 948, 118, 54, 54); css(sendB, { borderRadius: '50%', background: '#2563eb' });
  svgIcon('send', sendB, 14, 14, 26, '#ffffff', 2.4);

  const capDefs = [['随问', 'clock'], ['旁问', 'chat'], ['目标', 'target']];
  const capBig = capDefs.map(([nm, ic], i) => {
    const c = h('div', 'abs', zoom);
    px(c, 236 + i * 216, 332, 190, 74);
    css(c, { background: '#ffffff', border: '2px solid #cbd5e1', borderRadius: '37px' });
    svgIcon(ic, c, 28, 21, 32, '#334155', 2);
    textDiv(c, nm, 68, 0, 108, 74, { fs: 29, weight: 700, color: '#0f172a' });
    return c;
  });

  textDiv(zoom, '底部面板 Sheet', 40, 452, 360, 38, { fs: 25, weight: 700, color: '#475569' });

  const sheetBig = h('div', 'abs', zoom);
  px(sheetBig, 40, 506, 1018, 268);
  css(sheetBig, { background: '#f8fafc', border: '2px solid #bfdbfe', borderRadius: '28px' });
  const handle = h('div', 'abs', sheetBig); px(handle, 469, 16, 80, 7); css(handle, { background: '#cbd5e1', borderRadius: '4px' });
  textDiv(sheetBig, '随问', 36, 38, 200, 44, { fs: 30, weight: 800, color: '#0f172a' });
  pillTag(sheetBig, '一次性提问，不影响主对话', 510, 36, 468, 48, { bg: '#eff6ff', color: '#1d4ed8', border: 'rgba(0,0,0,0)', fs: 23, radius: 24, shadow: false });
  const sIn = h('div', 'abs', sheetBig); px(sIn, 36, 106, 946, 122); css(sIn, { background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '22px' });
  textDiv(sIn, '随问：在这里输入你的问题', 28, 18, 820, 38, { fs: 25, color: '#475569' });
  const sSend = h('div', 'abs', sIn); px(sSend, 864, 60, 60, 52); css(sSend, { borderRadius: '26px', background: '#2563eb' });
  svgIcon('send', sSend, 18, 13, 26, '#ffffff', 2.4);

  // 手机内部随问底部 Sheet（底部升起，盖住的胶囊先隐藏）
  const phoneSheet = h('div', 'abs', hp.screen);
  px(phoneSheet, 0, sh - 272, sw, 272);
  css(phoneSheet, { background: '#ffffff', borderRadius: '30px 30px 0 0', borderTop: '2px solid #bfdbfe', boxShadow: '0 -16px 36px rgba(15,23,42,0.14)', zIndex: 25 });
  const pHandle = h('div', 'abs', phoneSheet); px(pHandle, sw / 2 - 38, 12, 76, 6); css(pHandle, { background: '#cbd5e1', borderRadius: '3px' });
  textDiv(phoneSheet, '随问', 26, 26, 140, 38, { fs: 28, weight: 800, color: '#0f172a' });
  const psIn = h('div', 'abs', phoneSheet); px(psIn, 24, 82, sw - 48, 122); css(psIn, { background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '20px' });
  textDiv(psIn, '随问：输入你的问题', 20, 16, sw - 100, 36, { fs: 23, color: '#475569' });
  const psBtn = h('div', 'abs', psIn); px(psBtn, sw - 112, 62, 54, 48); css(psBtn, { borderRadius: '24px', background: '#2563eb' });
  svgIcon('send', psBtn, 14, 12, 26, '#ffffff', 2.4);

  const tU7 = T('u7'), tU8 = T('u8');
  // Sheet 与手机底部胶囊/模型胶囊显隐互斥，主草稿始终保留在上方
  visWhen(phoneSheet, (t) => t >= tU7);
  visWhen(sheetBig, (t) => t >= tU7 + 0.18);
  uiHome.caps.forEach((c) => visWhen(c, (t) => t < tU7 - 0.05));
  visWhen(uiHome.mp, (t) => t < tU7 - 0.05);
  touchDot(hp.screen, sw / 2, uiHome.boxY + uiHome.boxH + 47 - 36, tU7 - 0.12, 28);
  touchDot(zoom, 236 + 95, 332 + 37, tU7 - 0.12, 34);

  // u6–u8 胶囊高亮与草稿描边高亮（纯 F）
  F((t) => {
    capBig.forEach((c, i) => {
      const tOn = T('u6') + 0.25 + i * 0.55;
      const on = t >= tOn;
      c.style.borderColor = on ? '#2563eb' : '#cbd5e1';
      c.style.backgroundColor = on ? '#eff6ff' : '#ffffff';
    });
    uiHome.caps.forEach((c, i) => {
      const on = t >= T('u6') + 0.25 + i * 0.55;
      c.style.borderColor = on ? '#2563eb' : '#dfe5ef';
    });
    draftCard.style.borderColor = t >= tU8 ? '#15803d' : '#cbd5e1';
    draftCard.style.backgroundColor = t >= tU8 ? '#f0fdf4' : '#f8fafc';
    uiHome.inp.style.borderColor = t >= tU8 ? '#15803d' : '#e4e8f0';
  });
  capBig.forEach((c, i) => {
    const tOn = T('u6') + 0.25 + i * 0.55;
    touchDot(zoom, 236 + i * 216 + 95, 332 + 37, tOn, 30);
    sfx('tick', tOn + 0.05, { p: -0.05 + i * 0.1, g: 0.6 });
  });
  sfx('whoosh', tU7, { g: 0.4, p: -0.3 });
  sfx('pop', tU7 + 0.35, { p: -0.3, g: 0.65 });

  const keepTag = pillTag(draftCard, '主草稿未改动', 676, 18, 312, 50, { bg: '#dcfce7', color: '#14532d', border: '#15803d', fs: 25, radius: 25, shadow: false });
  visWhen(keepTag, (t) => t >= tU8 + 0.15);
  sfx('chime', tU8 + 0.3, { p: 0.2, g: 0.65 });
});
