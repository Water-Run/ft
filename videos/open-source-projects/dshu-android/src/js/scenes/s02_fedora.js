// 场景 02：01 PRoot Fedora（Obsidian Studio 暗调工程解剖 + 像素级 DSHU 交互剧场）
// 左：旗舰钛灰手机全程实时演进（沙盒受限 → 像素级原生 fish 终端实测 → 像素级暗色 DSHU 主页）；
// 右前半（f1–f6）：三层立体系统剖面 + PRoot 路径光流 + 术语注解；
// 右中段（f7–f9）：像素级平板 Fedora 45 fastfetch 终端 + 桌面能力四模式；
// 右尾段（f10–f11）：重磅动态双交互卡——实时轮播四种模式卡 + 像素级本会话费用面板（按轮次/按时间/逐请求弹簧滑块 + 旋转刷新 + 逐请求明细）！
scene('fedora', ({ root, s, c0 }) => {
  const world = h('div', 'world stage-3d', root);
  const cam = makeCamera(world);

  const t1 = T('f1'), t2 = T('f2'), t3 = T('f3'), t4 = T('f4'), t5 = T('f5'), t6 = T('f6');
  const t7 = T('f7'), t8 = T('f8'), t9 = T('f9'), t10 = T('f10'), t11 = T('f11');

  // ── 左侧：CNC 钛灰旗舰手机（常驻贯穿全章，含动态高光扫光）──
  const ph = phoneMockup(world, { x: 96, y: 102, w: 392, h: 816, dark: true, name: 'DSHU Android 手机', sweepT0: c0 });

  // 手机内屏 A（f1–f2）：Android 应用沙盒受限态（动态呼吸红盾 + 失败命令探针）
  const scrSand = h('div', 'abs', ph.screen);
  px(scrSand, 0, 0, ph.w, ph.h);
  css(scrSand, { background: '#12151c' });
  statusBar(scrSand, ph.w, { dark: true, time: '10:53' });
  gestureBar(scrSand, ph.w, ph.h, true);
  textDiv(scrSand, 'Android 应用沙盒', 24, 72, ph.w - 48, 36, { fs: 25, weight: 700, color: '#f8fafc', align: 'center' });
  const sandCard = h('div', 'abs', scrSand);
  px(sandCard, 24, 134, ph.w - 48, 244);
  css(sandCard, { background: '#1a1f2b', border: '1.5px dashed rgba(248,113,113,0.50)', borderRadius: '18px' });
  const lockWrap = h('div', 'abs', sandCard);
  px(lockWrap, Math.round((ph.w - 48) / 2 - 36), 30, 72, 72);
  css(lockWrap, { borderRadius: '50%', background: 'rgba(248,113,113,0.14)', border: '1.5px solid rgba(248,113,113,0.45)' });
  svgIcon('lock', lockWrap, 16, 16, 40, '#f87171', 2);
  F((t) => {
    const sc = 1 + 0.06 * Math.sin(t * 4.5);
    lockWrap.style.transform = `scale(${sc.toFixed(3)})`;
  });
  textDiv(sandCard, '普通应用隔离目录', 16, 122, ph.w - 80, 34, { fs: 23, weight: 600, color: '#fca5a5', align: 'center' });
  textDiv(sandCard, '无标准 /usr 开发工具链', 16, 166, ph.w - 80, 34, { fs: 22, color: '#94a3b8', align: 'center' });
  [
    ['gcc ×', 18, 92, t1 + 0.5],
    ['python3 ×', 120, 134, t2 - 0.2],
    ['dnf ×', 264, 82, t2 + 0.3],
  ].forEach(([lbl, bx, bw, at]) => {
    const p = pillTag(scrSand, lbl, bx, 416, bw, 46, {
      bg: '#26181c', color: '#fca5a5', border: 'rgba(248,113,113,0.40)', font: '"Mono"', fs: 22, radius: 10, shadow: false,
    });
    fadeIn(p, at, { y: 10, s: 0.9, d: 0.35, ease: 'back.out(2)' });
  });
  textDiv(scrSand, 'command not found', 24, 496, ph.w - 48, 32, { fs: 22, font: '"Mono"', color: '#f87171', align: 'center' });

  // 手机内屏 B（f3–f9）：像素级 DSHU 原生 fish 终端（对齐 three-panels.webp 右机！）
  const scrTerm = h('div', 'abs', ph.screen);
  px(scrTerm, 0, 0, ph.w, ph.h);
  const phTerm = dshuTerminalUI(scrTerm, ph.w, ph.h, {
    title: '终端 1', sub: '~/work', fs: 13.5, lineH: 25, maxLines: 18,
  });
  const phOutSeq = [
    { at: t3 + 0.2,  t: '~/work > cat /etc/fedora-release', c: '#93c5fd' },
    { at: t4 + 0.1,  t: 'Fedora release 45 (Rawhide)',    c: '#4ade80' },
    { at: t4 + 0.9,  t: '~/work > uname -r',              c: '#93c5fd' },
    { at: t5 + 0.05, t: '6.17.0-PRoot-Distro',            c: '#cbd5e1' },
    { at: t5 + 0.65, t: '~/work > id -un',                c: '#93c5fd' },
    { at: t6 - 0.1,  t: 'root (PRoot 模拟身份)',           c: '#facc15' },
    { at: t6 + 0.55, t: '~/work > which node python3 gcc', c: '#93c5fd' },
    { at: t7 + 0.1,  t: '/usr/bin/node',                  c: '#4ade80' },
    { at: t7 + 0.45, t: '/usr/bin/python3',               c: '#4ade80' },
    { at: t7 + 0.80, t: '/usr/bin/gcc',                   c: '#4ade80' },
    { at: t8 + 0.3,  t: '~/work > echo $SHELL',           c: '#93c5fd' },
    { at: t8 + 0.7,  t: '/usr/bin/fish',                  c: '#6ea2ff' },
  ];
  F((t) => {
    const shown = phOutSeq.filter((ln) => t >= ln.at);
    phTerm.setLines(shown);
    const blink = (Math.floor(t * 2.6) % 2) === 0;
    const row = Math.min(14, shown.length);
    phTerm.setCursor(row, 4, t >= t3 && t < t10 && blink);
  });

  // 手机内屏 C（f10–f11）：像素级暗色 DSHU 首页（对齐 three-panels.webp 中机，三个按钮依次弹亮！）
  const scrHome = h('div', 'abs', ph.screen);
  px(scrHome, 0, 0, ph.w, ph.h);
  const phHome = dshuHomeUI(scrHome, ph.w, ph.h, {
    dark: true, variant: 'phone', draft: '重构模块并分析本次会话费用',
  });
  F((t) => {
    const u = clamp((t - t10) / Math.max(0.5, s.end - t10));
    const activeF = u * 2.6;
    for (let i = 0; i < 3; i++) {
      const a = clamp(1 - Math.abs(activeF - i) * 1.4, 0, 1);
      phHome.setBtn(i, a, pressPulse(t, t10 + 0.4 + i * 1.35, 0.24));
    }
  });

  visFade(scrSand, s.start - 0.1, t3 - 0.06, 0.14);
  visFade(scrTerm, t3 - 0.04, t10 - 0.06, 0.16);
  visFade(scrHome, t10 - 0.04, s.end + 1, 0.16);

  // ── 右侧 Phase A（f1–f6）：三层工程剖面 + 动态路径转换光流 + 免 Root 卡片 + PRoot 注解 ──
  const rightA = h('div', 'abs', world);
  px(rightA, 548, 86, 1272, 850);
  sceneHeader(rightA, '01 · ARCHITECTURE', '在 Android 沙盒内嵌入完整 Fedora 45', 0, 0, 1200, true);

  const stack = h('div', 'abs', rightA);
  px(stack, 0, 118, 760, 464);
  const mkLayer = (y, title, sub, accent, bg, border) => {
    const boxL = h('div', 'abs', stack);
    px(boxL, 0, y, 760, 126);
    css(boxL, { background: bg, border: '1.5px solid ' + border, borderRadius: '18px', boxShadow: '0 18px 36px rgba(0,0,0,0.42)' });
    const bar = h('div', 'abs', boxL);
    px(bar, 0, 18, 6, 90);
    css(bar, { background: accent, borderRadius: '0 4px 4px 0' });
    textDiv(boxL, title, 34, 24, 520, 38, { fs: 29, weight: 700, color: '#f8fafc', lh: 38 });
    textDiv(boxL, sub, 34, 68, 680, 34, { fs: 23, color: '#9ba3b4', lh: 34 });
    return boxL;
  };
  const laySand  = mkLayer(336, 'Android 应用沙盒', '普通应用权限运行 · 私有数据目录 · 与官方 Termux 隔离', '#f87171', '#181820', 'rgba(248,113,113,0.34)');
  const layProot = mkLayer(168, 'Termux PRoot / proot-distro', '用户空间路径与系统调用转换层 · 无需刷机解 Bootloader', '#6ea2ff', '#141d2e', 'rgba(110,162,255,0.46)');
  const layFed   = mkLayer(0,   'Fedora 45 Minimal 用户态', '标准 Linux 根目录 /usr · dnf5 包管理 · 完整开发工具链', '#4ade80', '#13221d', 'rgba(74,222,128,0.44)');

  // 层间双轨垂直光流 + 当前活跃层高亮呼吸
  const flowSvg = svg('svg', { viewBox: '0 0 760 464', width: 760, height: 464, style: 'position:absolute;left:0;top:0;pointer-events:none' }, stack);
  [648, 688].forEach((lx) => svg('line', { x1: lx, y1: 336, x2: lx, y2: 126, stroke: 'rgba(110,162,255,0.28)', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, flowSvg));
  const upDots = [0, 0.33, 0.66].map(() => svg('circle', { cx: 648, cy: 336, r: 5.5, fill: '#6ea2ff' }, flowSvg));
  const dnDots = [0.15, 0.50, 0.85].map(() => svg('circle', { cx: 688, cy: 126, r: 5.0, fill: '#4ade80' }, flowSvg));
  F((t) => {
    const active = t >= t3 && t < t7;
    flowSvg.style.opacity = active ? '1' : '0';
    upDots.forEach((d, idx) => {
      const u = ((t * 0.62 + idx / 3) % 1 + 1) % 1;
      d.setAttribute('cy', (336 - u * 210).toFixed(1));
      d.setAttribute('opacity', active ? Math.sin(u * Math.PI).toFixed(3) : '0');
    });
    dnDots.forEach((d, idx) => {
      const u = ((t * 0.52 + idx / 3) % 1 + 1) % 1;
      d.setAttribute('cy', (126 + u * 210).toFixed(1));
      d.setAttribute('opacity', active ? Math.sin(u * Math.PI).toFixed(3) : '0');
    });
    laySand.style.borderColor  = (t < t3) ? '#f87171' : 'rgba(248,113,113,0.34)';
    layProot.style.borderColor = (t >= t3 && t < t4) ? '#6ea2ff' : 'rgba(110,162,255,0.46)';
    layFed.style.borderColor   = (t >= t4 && t < t7) ? '#4ade80' : 'rgba(74,222,128,0.44)';
  });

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

  const glossProot = glossNote(
    rightA, 'PRoot',
    'PRoot：用户空间路径转换层',
    '在普通应用权限下拦截并转换文件系统路径，使标准 Fedora Linux 程序与包管理器无需真机 Root 即可直接运行。',
    0, 634, 1272, 148, true
  );

  // ── 右侧 Phase B1（f7–f9）：像素级平板 Fedora 45 fastfetch 终端 + 实时四模式能力列 ──
  const rightB1 = h('div', 'abs', world);
  px(rightB1, 548, 86, 1272, 850);
  sceneHeader(rightB1, '01 · STANDARD LINUX RUNTIME', '标准 Fedora 45 底座：桌面核心能力完整保留', 0, 0, 1200, true);

  const tabMock = tabletMockup(rightB1, { x: 0, y: 118, w: 760, h: 526, dark: true, radius: 24, bezel: 10, name: 'Fedora 45 实时终端平板', sweepT0: t7 });
  const tabTerm = dshuTerminalUI(tabMock.screen, tabMock.w, tabMock.h, {
    sidebar: true, title: '终端 1', sub: '~/work/default-workspace', fs: 12.5, lineH: 20, maxLines: 16,
  });
  const ffLines = [
    { t: '~/w/default-workspace > fastfetch',            c: '#93c5fd' },
    { t: 'root@localhost',                               c: '#6ea2ff' },
    { t: '--------------',                               c: '#475569' },
    { t: 'OS: Fedora Linux 45 (Container Image) aarch64', c: '#f8fafc' },
    { t: 'Kernel: Linux 6.17.0-PRoot-Distro',            c: '#cbd5e1' },
    { t: 'Packages: 307 (rpm)  ·  dnf5 ready',           c: '#4ade80' },
    { t: 'Shell: fish 4.9.3',                            c: '#7bb0ff' },
    { t: 'Toolchain: Node 24 · Python 3.15 · GCC · Rust', c: '#facc15' },
    { t: 'Locale: C.UTF-8',                              c: '#94a3b8' },
    { t: '~/w/default-workspace > _',                    c: '#6ea2ff' },
  ];
  F((t) => {
    const k = Math.min(ffLines.length, Math.max(1, Math.floor(clamp((t - t7) / 3.2) * ffLines.length) + 1));
    tabTerm.setLines(ffLines.slice(0, k));
  });

  const capCol = h('div', 'abs surf-dark', rightB1);
  px(capCol, 788, 118, 484, 526);
  textDiv(capCol, '移动端原生保留的桌面能力', 28, 24, 428, 36, { fs: 27, weight: 700, color: '#f8fafc' });
  const mList = [
    ['缺省 Default', '日常对话与通用开发', '#2563eb', '#6ea2ff'],
    ['网安 Security', '安全审计与 144 篇参考', '#dc2626', '#f87171'],
    ['逆向 Reverse', '二进制分析与 REA 引擎', '#15803d', '#4ade80'],
    ['写作 Writing', '长文设定与六轴文风卡', '#a16207', '#facc15'],
  ];
  const mRows = mList.map(([nm, desc, c1, c2], i) => {
    const r = h('div', 'abs', capCol);
    px(r, 24, 82 + i * 102, 436, 86);
    css(r, { background: '#1e2432', borderRadius: '14px', border: '1.5px solid rgba(255,255,255,0.08)' });
    const bar = h('div', 'abs', r);
    px(bar, 0, 14, 5, 58);
    css(bar, { background: c2, borderRadius: '0 3px 3px 0' });
    const dot = h('div', 'abs', r);
    px(dot, 22, 24, 14, 14);
    css(dot, { borderRadius: '50%', background: c1 });
    textDiv(r, nm, 48, 12, 360, 32, { fs: 24, weight: 700, color: '#f8fafc', lh: 32 });
    textDiv(r, desc, 48, 46, 372, 28, { fs: 22, color: '#9ba3b4', lh: 28 });
    return { r, c2 };
  });
  F((t) => {
    const act = Math.floor(clamp((t - t8) / 0.85)) % 4;
    mRows.forEach(({ r, c2 }, i) => {
      const hi = t >= t8 && i === act;
      r.style.borderColor = hi ? c2 : 'rgba(255,255,255,0.08)';
      r.style.transform = hi ? 'translateX(6px)' : 'translateX(0px)';
    });
  });

  // 底部一行简明汇总
  const b1Foot = h('div', 'abs surf-dark', rightB1);
  px(b1Foot, 0, 676, 1272, 108);
  textDiv(b1Foot, '完整 Linux 根文件系统 + dnf5 + 标准工具链，无需为移动端阉割核心架构', 32, 34, 1200, 40, { fs: 25, weight: 600, color: '#cbd5e1', lh: 40 });

  // ── 右侧 Phase B2（f10–f11）：重磅动态双交互卡——实时轮播四种模式 + 像素级本会话费用面板！──
  const rightB2 = h('div', 'abs', world);
  px(rightB2, 548, 86, 1272, 850);
  sceneHeader(rightB2, '01 · MODES, SIDE-QUESTION & SESSION COSTS', '四种模式、旁问随问与本会话费用明细，用法一致', 0, 0, 1240, true);

  // 左交互卡：像素级「四种模式设置页」（动态轮播 缺省 → 网安 → 逆向 → 写作，135°渐变+左侧3px色条平滑过渡！）
  const modeCardWrap = h('div', 'abs', rightB2);
  px(modeCardWrap, 0, 114, 616, 560);
  css(modeCardWrap, {
    borderRadius: '22px', overflow: 'hidden', background: '#ffffff',
    boxShadow: '0 26px 64px rgba(0,0,0,0.58), 0 0 0 1px rgba(255,255,255,0.14)',
  });
  const liveModes = dshuModesUI(modeCardWrap, 616, 560, { compact: true });
  sweepSheen(modeCardWrap, 616, 560, t10 + 0.3, 4.5, { radius: 22, alpha: 0.16, z: 20 });

  // 右交互卡：像素级「本会话费用面板」（亮色，严格对齐用户上传截图：按轮次 ⇄ 按时间 ⇄ 逐请求 弹簧滑动胶囊 + 旋转刷新 + 36/36 条 ¥0.7589 + 逐请求卡片！）
  const costCardWrap = h('div', 'abs', rightB2);
  px(costCardWrap, 646, 114, 626, 560);
  css(costCardWrap, {
    borderRadius: '22px', overflow: 'hidden', background: '#ffffff',
    boxShadow: '0 26px 64px rgba(0,0,0,0.58), 0 0 0 1px rgba(255,255,255,0.14)',
  });
  const liveCosts = dshuCostsUI(costCardWrap, 626, 560, {
    dark: false, split: false, sessionTitle: '本会话费用明细',
    summaryLeft: '下方明细已筛选 36 / 36 条', summaryTotal: '¥0.7589',
  });
  sweepSheen(costCardWrap, 626, 560, t10 + 0.9, 4.5, { radius: 22, alpha: 0.14, z: 20 });

  // 在费用面板上运行丝滑触控指针：依次点击「按时间」→「逐请求」→「刷新」按钮，带弹簧按压与滑动胶囊！
  const tSw1 = t10 + 1.05;
  const tSw2 = t10 + 2.35;
  const tRef = t11 + 0.45;
  pointerRig(costCardWrap, [
    { t: t10 + 0.35, x: liveCosts.segCenters[0].x, y: liveCosts.segCenters[0].y + 18 },
    { t: tSw1,       x: liveCosts.segCenters[1].x, y: liveCosts.segCenters[1].y, tap: true },
    { t: tSw2,       x: liveCosts.segCenters[2].x, y: liveCosts.segCenters[2].y, tap: true },
    { t: tRef,       x: liveCosts.btnRefresh.cx,   y: liveCosts.btnRefresh.cy,   tap: true },
  ], { color: '#2563eb', start: t10 + 0.25, end: s.end, z: 35 });

  F((t) => {
    // 四模式平滑轮播：缺省(0) → 网安(1) → 逆向(2) → 写作(3)
    const mPos = stepKeyframes(t, [
      [t10,        0],
      [t10 + 0.75, 0],
      [t10 + 1.25, 1],
      [t10 + 2.05, 1],
      [t10 + 2.55, 2],
      [t11 + 0.35, 2],
      [t11 + 0.85, 3],
    ], springU);
    liveModes.setMode(mPos);

    // 费用面板分段胶囊弹性滑动：按轮次(0) → 按时间(1) → 逐请求(2)
    const gPos = stepKeyframes(t, [
      [t10,        0],
      [tSw1,       0],
      [tSw1 + 0.46, 1],
      [tSw2,       1],
      [tSw2 + 0.46, 2],
    ], springU);
    const p1 = pressPulse(t, tSw1, 0.24), p2 = pressPulse(t, tSw2, 0.24);
    liveCosts.setGroup(gPos, p1 > p2 ? 1 : (p2 > 0 ? 2 : -1), Math.max(p1, p2));

    // 刷新按钮点击旋转 360° 与费用数字微增确认
    const refU = clamp((t - tRef) / 0.65);
    liveCosts.setRefreshSpin(ease.io3(refU) * 360, pressPulse(t, tRef, 0.22));
    const cnt = t >= tRef + 0.35 ? 36 : 34;
    const yen = lerp(0.7300, 0.7589, ease.out3(clamp((t - t10) / Math.max(1, tRef - t10 + 0.4))));
    liveCosts.setTotals(cnt, 36, yen);
  });

  // 底部三项精炼标签条（清楚交代四模式 / 旁问随问 / 逐请求费用面板）
  const b2Foot = h('div', 'abs surf-dark', rightB2);
  px(b2Foot, 0, 700, 1272, 92);
  pillTag(b2Foot, '四种内置模式', 24, 24, 210, 44, { bg: '#162542', color: '#7bb0ff', border: '#3b82f6', fs: 22, radius: 12, shadow: false });
  pillTag(b2Foot, '旁问 / 随问独立面板', 256, 24, 268, 44, { bg: '#132a20', color: '#4ade80', border: '#22c55e', fs: 22, radius: 12, shadow: false });
  pillTag(b2Foot, '本会话逐请求费用明细', 546, 24, 290, 44, { bg: '#262015', color: '#fde047', border: '#eab308', fs: 22, radius: 12, shadow: false });
  textDiv(b2Foot, '与桌面版交互逻辑一致', 862, 24, 384, 44, { fs: 24, weight: 600, color: '#cbd5e1', align: 'right', lh: 44 });

  // 三阶段确定性切换
  visFade(rightA,  c0 - 0.1,  t7 - 0.05,  0.22);
  visFade(rightB1, t7 - 0.05, t10 - 0.05, 0.22);
  visFade(rightB2, t10 - 0.05, s.end + 1, 0.24);

  // 入场动画与音效
  fadeIn(ph.outer, c0 + 0.05, { x: -26, y: 0, d: 0.58 });
  fadeIn(laySand, t1, { y: 20, d: 0.48 });
  sfx('pop', t1, { g: 0.45, p: 0.2 });

  fadeIn(layProot, t3, { y: 20, d: 0.48 });
  fadeIn(glossProot, t3 + 0.18, { y: 16, d: 0.48 });
  sfx('blip', t3, { g: 0.55, p: 0.2 });

  fadeIn(layFed, t4, { y: 20, d: 0.52 });
  sfx('chime', t4 + 0.15, { g: 0.45, p: 0.2 });

  fadeIn(cardNoRoot, t5, { x: 20, y: 0, d: 0.48 });
  sfx('tick', t5, { g: 0.5, p: 0.4 });
  fadeIn(cardReady, t6, { x: 20, y: 0, d: 0.48 });
  sfx('pop', t6, { g: 0.5, p: 0.4 });

  fadeIn(tabMock.outer, t7 + 0.05, { y: 18, d: 0.5 });
  fadeIn(capCol, t8, { x: 20, y: 0, d: 0.48 });
  sfx('whoosh', t7, { g: 0.45 });

  fadeIn(modeCardWrap, t10, { y: 22, s: 0.96, d: 0.5, ease: 'power3.out' });
  fadeIn(costCardWrap, t10 + 0.18, { y: 22, s: 0.96, d: 0.5, ease: 'power3.out' });
  fadeIn(b2Foot, t10 + 0.35, { y: 14, d: 0.45 });
  sfx('whoosh', t10, { g: 0.46 });
  sfx('tick', tSw1, { g: 0.52, p: 0.35 });
  sfx('tick', tSw2, { g: 0.52, p: 0.35 });
  sfx('blip', tRef, { g: 0.48, p: 0.35 });

  camDrift(cam, s, -24);
});
