// 场景 02：01 PRoot Fedora（Obsidian Studio 暗调工程解剖 + 真实功能界面实拍）
// 左：旗舰钛灰手机现场运行环境探测；右前半：三层系统剖面 + PRoot 术语注解；右后半：官方真实四模式 / 旁问 / 费用面板画廊。
scene('fedora', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('f1'), t2 = T('f2'), t3 = T('f3'), t4 = T('f4'), t5 = T('f5'), t6 = T('f6');
  const t7 = T('f7'), t8 = T('f8'), t9 = T('f9'), t10 = T('f10'), t11 = T('f11');

  // ── 左侧：CNC 钛灰旗舰手机（常驻贯穿全章）──
  const ph = phoneMockup(world, { x: 96, y: 102, w: 392, h: 816, dark: true, name: 'DSHU Android 手机' });
  statusBar(ph.screen, ph.w, { dark: true, time: '10:53' });
  gestureBar(ph.screen, ph.w, ph.h, true);

  // 手机内屏 A（f1–f2）：Android 应用沙盒受限态
  const scrSand = h('div', 'abs', ph.screen);
  px(scrSand, 0, 38, ph.w, ph.h - 54);
  css(scrSand, { background: '#12151c' });
  textDiv(scrSand, 'Android 应用沙盒', 24, 34, ph.w - 48, 36, { fs: 25, weight: 700, color: '#f8fafc', align: 'center' });
  const sandCard = h('div', 'abs', scrSand);
  px(sandCard, 26, 98, ph.w - 52, 240);
  css(sandCard, { background: '#1a1f2b', border: '1.5px dashed rgba(248,113,113,0.45)', borderRadius: '18px' });
  svgIcon('lock', sandCard, Math.round((ph.w - 52) / 2 - 24), 40, 48, '#f87171', 2);
  textDiv(sandCard, '普通应用隔离目录', 16, 112, ph.w - 84, 34, { fs: 23, weight: 600, color: '#fca5a5', align: 'center' });
  textDiv(sandCard, '无标准 /usr 开发工具链', 16, 156, ph.w - 84, 34, { fs: 22, color: '#94a3b8', align: 'center' });
  [
    ['gcc ×', 20, 92],
    ['python3 ×', 122, 134],
    ['dnf ×', 266, 82],
  ].forEach(([lbl, bx, bw]) => {
    pillTag(scrSand, lbl, bx, 380, bw, 46, {
      bg: '#26181c', color: '#fca5a5', border: 'rgba(248,113,113,0.35)', font: '"Mono"', fs: 22, radius: 10, shadow: false,
    });
  });
  textDiv(scrSand, 'command not found', 24, 460, ph.w - 48, 32, { fs: 22, font: '"Mono"', color: '#f87171', align: 'center' });

  // 手机内屏 B（f3–f9）：进入 PRoot Fedora 45 真实 fish 终端
  const scrTerm = h('div', 'abs', ph.screen);
  px(scrTerm, 0, 38, ph.w, ph.h - 54);
  const termUI = fishTermUI(scrTerm, ph.w, ph.h - 54, { title: '终端 1', sub: '~/work', prompt: '~', fs: 22, lineH: 34 });
  const tOut = [];
  const outLines = [
    ['> cat /etc/fedora-release', '#93c5fd', t4],
    ['Fedora release 45', '#4ade80', t4 + 0.55],
    ['> uname -r', '#93c5fd', t5],
    ['6.17.0-PRoot-Distro', '#cbd5e1', t5 + 0.45],
    ['> id -un', '#93c5fd', t6],
    ['root (模拟身份)', '#facc15', t6 + 0.35],
    ['> which node python3 gcc', '#93c5fd', t7],
    ['/usr/bin/node', '#4ade80', t7 + 0.35],
    ['/usr/bin/python3', '#4ade80', t7 + 0.60],
    ['/usr/bin/gcc', '#4ade80', t7 + 0.85],
  ];
  outLines.forEach(([txt, col, at], i) => {
    const ln = textDiv(termUI.body, txt, 0, i * 35 + 4, ph.w - 32, 32, { fs: 22, font: '"Mono", "Sans SC"', color: col, lh: 32 });
    appear(ln, at);
    tOut.push(ln);
  });
  css(termUI.inputLine, { top: (outLines.length * 35 + 10) + 'px' });

  // 手机内屏 C（f10–f11）：切回真实 DSHU 开发页截图（darkDev 官方裁切）
  const scrDev = h('div', 'abs', ph.screen);
  px(scrDev, 0, 38, ph.w, ph.h - 54);
  cropImg('darkDev', scrDev, 0, 0, ph.w, ph.h - 54, 0, 'cover');

  visFade(scrSand, s.start - 0.1, t3 - 0.08, 0.14);
  visFade(scrTerm, t3 - 0.04, t10 - 0.08, 0.14);
  visFade(scrDev, t10 - 0.04, s.end + 1, 0.16);

  // ── 右侧 Phase A（f1–f6）：三层工程剖面 + 免 Root 状态卡 + PRoot 术语注解 ──
  const rightA = h('div', 'abs', world);
  px(rightA, 548, 86, 1272, 850);

  sceneHeader(rightA, '01 · ARCHITECTURE', '在 Android 沙盒内嵌入完整 Fedora 45', 0, 0, 1200, true);

  // 三层立体堆叠剖面（底部沙盒 → 中间 PRoot 转换桥 → 顶部 Fedora 45）
  const stack = h('div', 'abs', rightA);
  px(stack, 0, 118, 760, 464);

  const mkLayer = (y, title, sub, accent, bg, border) => {
    const boxL = h('div', 'abs', stack);
    px(boxL, 0, y, 760, 126);
    css(boxL, {
      background: bg, border: '1.5px solid ' + border, borderRadius: '18px',
      boxShadow: '0 18px 36px rgba(0,0,0,0.42)',
    });
    const bar = h('div', 'abs', boxL);
    px(bar, 0, 18, 6, 90);
    css(bar, { background: accent, borderRadius: '0 4px 4px 0' });
    textDiv(boxL, title, 34, 24, 520, 38, { fs: 29, weight: 700, color: '#f8fafc', lh: 38 });
    textDiv(boxL, sub, 34, 68, 680, 34, { fs: 23, color: '#9ba3b4', lh: 34 });
    return boxL;
  };

  const laySand = mkLayer(336, 'Android 应用沙盒', '普通应用权限运行 · 私有数据目录 · 与官方 Termux 隔离', '#f87171', '#181820', 'rgba(248,113,113,0.34)');
  const layProot = mkLayer(168, 'Termux PRoot / proot-distro', '用户空间路径与系统调用转换层 · 无需刷机解 Bootloader', '#6ea2ff', '#141d2e', 'rgba(110,162,255,0.46)');
  const layFed = mkLayer(0, 'Fedora 45 Minimal 用户态', '标准 Linux 根目录 /usr · dnf5 包管理 · 完整开发工具链', '#4ade80', '#13221d', 'rgba(74,222,128,0.44)');

  // 层间垂直数据光流（F(t) 平滑正弦包络，零频闪）
  const flowSvg = svg('svg', { viewBox: '0 0 760 464', width: 760, height: 464, style: 'position:absolute;left:0;top:0;pointer-events:none' }, stack);
  svg('line', { x1: 660, y1: 336, x2: 660, y2: 126, stroke: 'rgba(110,162,255,0.30)', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, flowSvg);
  const pulseDots = [0, 0.33, 0.66].map(() => svg('circle', { cx: 660, cy: 336, r: 5.5, fill: '#6ea2ff' }, flowSvg));
  F((t) => {
    const active = t >= t3 && t < t7;
    flowSvg.style.opacity = active ? '1' : '0';
    if (!active) return;
    pulseDots.forEach((d, idx) => {
      const u = ((t * 0.55 + idx / 3) % 1 + 1) % 1;
      d.setAttribute('cy', (336 - u * 210).toFixed(1));
      d.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    });
  });

  // 右侧两张精准特性卡（f5 免 Root、f6 直装即用）
  const cardNoRoot = h('div', 'abs surf-dark', rightA);
  px(cardNoRoot, 800, 118, 472, 214);
  svgIcon('shield', cardNoRoot, 28, 28, 40, '#4ade80', 2);
  textDiv(cardNoRoot, '无需 Root 权限', 82, 28, 350, 40, { fs: 29, weight: 700, color: '#f8fafc' });
  textDiv(cardNoRoot, '完全运行在普通用户权限下，不修改系统分区，不破坏设备安全状态。', 28, 86, 416, 108, { fs: 23, color: '#9ba3b4', lh: 34, wrap: true });

  const cardReady = h('div', 'abs surf-dark', rightA);
  px(cardReady, 800, 368, 472, 214);
  svgIcon('bolt', cardReady, 28, 28, 40, '#6ea2ff', 2);
  textDiv(cardReady, '安装 APK 直接可用', 82, 28, 350, 40, { fs: 29, weight: 700, color: '#f8fafc' });
  textDiv(cardReady, '内置重定位 Termux 前缀与离线 Fedora 45 镜像，首启自动展开完成。', 28, 86, 416, 108, { fs: 23, color: '#9ba3b4', lh: 34, wrap: true });

  // 术语注解卡（data-gloss="PRoot"，距上方卡片留白 52px > 24px）
  const glossProot = glossNote(
    rightA, 'PRoot',
    'PRoot：用户空间路径转换层',
    '在普通应用权限下拦截并转换文件系统路径，使标准 Fedora Linux 程序与包管理器无需真机 Root 即可直接运行。',
    0, 634, 1272, 148, true
  );

  // ── 右侧 Phase B（f7–f11）：标准 Linux 能力 + 官方真实 UI 实拍画廊 ──
  const rightB = h('div', 'abs', world);
  px(rightB, 548, 86, 1272, 850);

  sceneHeader(rightB, '01 · DESKTOP PARITY ON ANDROID', '标准 Linux 底座，保留桌面核心能力', 0, 0, 1200, true);

  // 上排：真实 tablet-terminal.webp（f7–f9 展示完整 Fedora 45 终端）+ 桌面核心能力四模式色卡
  const termPlate = studioPlate('media/tablet-terminal.webp', rightB, 0, 114, 756, 492, {
    radius: 22, name: 'Fedora 45 终端实拍', bg: '#0c1018',
  });

  const modeCol = h('div', 'abs surf-dark', rightB);
  px(modeCol, 788, 114, 484, 492);
  textDiv(modeCol, '桌面版核心能力完整保留', 28, 24, 428, 36, { fs: 27, weight: 700, color: '#f8fafc' });
  const modes = [
    ['缺省 Default', '日常对话与通用开发', '#2563eb', '#6ea2ff'],
    ['网安 Security', '安全审计与 144 篇参考', '#dc2626', '#f87171'],
    ['逆向 Reverse', '二进制分析与 REA 引擎', '#15803d', '#4ade80'],
    ['写作 Writing', '长文设定与六轴文风卡', '#a16207', '#facc15'],
  ];
  const modeRows = modes.map(([nm, desc, c1, c2], i) => {
    const r = h('div', 'abs', modeCol);
    px(r, 24, 82 + i * 96, 436, 80);
    css(r, { background: '#1e2432', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' });
    const bar = h('div', 'abs', r);
    px(bar, 0, 14, 5, 52);
    css(bar, { background: c2, borderRadius: '0 3px 3px 0' });
    const dot = h('div', 'abs', r);
    px(dot, 22, 22, 14, 14);
    css(dot, { borderRadius: '50%', background: c1 });
    textDiv(r, nm, 48, 12, 360, 32, { fs: 24, weight: 700, color: '#f8fafc', lh: 32 });
    textDiv(r, desc, 48, 44, 372, 28, { fs: 22, color: '#9ba3b4', lh: 28 });
    return r;
  });

  // 下排（f10–f11）：三张官方实拍界面缩略板（四种模式 / 旁问随问 / 费用面板）
  const galY = 632, galW = 404, galH = 228;
  const g1 = studioPlate('media/tablet-modes.webp', rightB, 0, galY, galW, galH, { radius: 18, name: '四种模式实拍' });
  const g2 = studioPlate('media/side-question.webp', rightB, 434, galY, galW, galH, { radius: 18, name: '旁问与随问实拍' });
  const g3 = studioPlate('media/form-factors-costs.webp', rightB, 868, galY, galW, galH, { radius: 18, name: '费用面板实拍' });
  [
    [g1, '四种模式设置页'],
    [g2, '旁问 / 随问独立面板'],
    [g3, '移动端自适应费用面板'],
  ].forEach(([pl, capTxt]) => {
    const strip = h('div', 'abs', pl.wrap);
    px(strip, 0, galH - 42, galW, 42);
    css(strip, { background: 'rgba(11,14,22,0.86)', borderTop: '1px solid rgba(255,255,255,0.12)' });
    textDiv(strip, capTxt, 16, 4, galW - 32, 34, { fs: 22, weight: 600, color: '#f1f5f9', align: 'center', lh: 34 });
  });

  // Phase A / Phase B 确定性切换（确保 PRoot 注解在 f3–f6 完整在场，f7 优雅切换）
  visFade(rightA, c0 - 0.1, t7 - 0.05, 0.24);
  visFade(rightB, t7 - 0.05, s.end + 1, 0.26);

  // 入场动画与音效
  fadeIn(ph.outer, c0 + 0.05, { x: -24, y: 0, d: 0.6 });
  fadeIn(laySand, t1, { y: 20, d: 0.5 });
  sfx('pop', t1, { g: 0.45, p: 0.2 });

  fadeIn(layProot, t3, { y: 20, d: 0.5 });
  fadeIn(glossProot, t3 + 0.18, { y: 16, d: 0.5 });
  sfx('blip', t3, { g: 0.55, p: 0.2 });

  fadeIn(layFed, t4, { y: 20, d: 0.55 });
  sfx('chime', t4 + 0.15, { g: 0.45, p: 0.2 });

  fadeIn(cardNoRoot, t5, { x: 20, y: 0, d: 0.5 });
  sfx('tick', t5, { g: 0.5, p: 0.4 });
  fadeIn(cardReady, t6, { x: 20, y: 0, d: 0.5 });
  sfx('pop', t6, { g: 0.5, p: 0.4 });

  fadeIn(termPlate.wrap, t7 + 0.05, { y: 18, d: 0.55 });
  fadeIn(modeCol, t8, { x: 20, y: 0, d: 0.5 });
  modeRows.forEach((mr, i) => fadeIn(mr, t8 + 0.25 + i * 0.14, { y: 12, d: 0.4 }));
  sfx('whoosh', t7, { g: 0.45 });

  fadeIn(g1.wrap, t10, { y: 22, d: 0.48 });
  fadeIn(g2.wrap, t10 + 0.24, { y: 22, d: 0.48 });
  fadeIn(g3.wrap, t10 + 0.48, { y: 22, d: 0.48 });
  sfx('pop', t10, { g: 0.45 });
  sfx('pop', t10 + 0.24, { g: 0.45 });
  sfx('pop', t10 + 0.48, { g: 0.45 });
  sfx('chime', t11, { g: 0.4 });

  camDrift(cam, s, -24);
});
