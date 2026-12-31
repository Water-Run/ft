// 场景 03：能力边界与共享 Fedora 核心（Obsidian Studio 工程架构蓝图）
// 上区（r1–r4）：四项受限桌面能力 + Landlock 术语注解 + PRoot 模拟身份与 Docker 边界。
// 下区（r5–r8）：开发服务、智能体命令与你的终端三轨汇入同一 Fedora /usr，dnf 装包两边共用。
scene('limits', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('r1'), t2 = T('r2'), t3 = T('r3'), t4 = T('r4');
  const t5 = T('r5'), t6 = T('r6'), t7 = T('r7'), t8 = T('r8');

  sceneHeader(world, '01 · BOUNDARIES & SHARED RUNTIME', '受限边界清晰，但所有进程共用同一套 Fedora', 100, 56, 1720, true);

  // ── 上区：受限的 4 项桌面功能 ──
  const blocked = [
    ['monitor', '桌面操控', '无 X11 / Wayland 桌面', t1],
    ['shield',  'Landlock', '内核沙箱层未启用', t1 + 0.75],
    ['hook',    'Frida',    '原生插桩依赖排除', t2],
    ['chip',    'Kuna 反编译器', '仅桌面端随包提供', t2 + 0.65],
  ];
  const cardW = 408, gap = 29;
  blocked.forEach(([ic, title, sub, at], i) => {
    const bx = 100 + i * (cardW + gap);
    const c = h('div', 'abs surf-dark', world);
    px(c, bx, 168, cardW, 134);
    const icWrap = h('div', 'abs', c);
    px(icWrap, 22, 24, 52, 52);
    css(icWrap, { background: '#26181c', borderRadius: '14px', border: '1px solid rgba(248,113,113,0.34)' });
    svgIcon(ic, icWrap, 12, 12, 28, '#f87171', 1.9);

    textDiv(c, title, 88, 20, 220, 34, { fs: 26, weight: 700, color: '#f8fafc', lh: 34 });
    textDiv(c, sub, 88, 58, 300, 30, { fs: 22, color: '#9ba3b4', lh: 30 });
    const badge = pillTag(c, '暂不支持', 268, 92, 120, 32, {
      bg: '#2b161b', color: '#fca5a5', border: 'rgba(248,113,113,0.36)', fs: 22, radius: 8, shadow: false,
    });
    fadeIn(c, at - 0.1, { y: 16, d: 0.42 });
    fromTo(badge, at + 0.15, { scale: 0.85, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.32, ease: 'back.out(2)' });
    sfx('tick', at, { g: 0.45, p: -0.45 + i * 0.3 });
  });

  // ── 中区：Landlock 术语注解（左） + PRoot 模拟 root / Docker 限制（右）──
  const glossLand = glossNote(
    world, 'Landlock',
    'Landlock：Linux 内核安全沙箱机制',
    '由内核限制进程可访问的文件与目录范围；Android 端受内核权限边界限制未提供，安全约束改为应用沙盒与目录保护。',
    100, 336, 845, 148, true
  );
  fadeIn(glossLand, t1 + 0.8, { y: 14, d: 0.48 });

  const envBox = h('div', 'abs surf-dark', world);
  px(envBox, 976, 336, 844, 148);
  textDiv(envBox, '环境本身限制（非虚拟机）', 28, 18, 420, 34, { fs: 25, weight: 700, color: '#f8fafc' });

  const chipRoot = h('div', 'abs surf-dark-2', envBox);
  px(chipRoot, 28, 66, 384, 62);
  textDiv(chipRoot, 'USER=root', 18, 14, 162, 34, { fs: 23, weight: 700, font: '"Mono"', color: '#facc15' });
  pillTag(chipRoot, 'PRoot 模拟身份', 184, 13, 184, 36, {
    bg: '#2b2412', color: '#fde047', border: 'rgba(250,204,21,0.38)', fs: 22, radius: 10, shadow: false,
  });

  const chipDock = h('div', 'abs surf-dark-2', envBox);
  px(chipDock, 434, 66, 382, 62);
  textDiv(chipDock, 'Docker / systemd', 18, 14, 218, 34, { fs: 23, weight: 700, font: '"Mono"', color: '#f87171' });
  pillTag(chipDock, '不可运行', 246, 13, 118, 36, {
    bg: '#2b161b', color: '#fca5a5', border: 'rgba(248,113,113,0.38)', fs: 22, radius: 10, shadow: false,
  });

  fadeIn(envBox, t3, { x: 20, y: 0, d: 0.5 });
  fadeIn(chipRoot, t4 - 0.1, { y: 10, d: 0.4 });
  fadeIn(chipDock, t4 + 0.75, { y: 10, d: 0.4 });
  sfx('error', t4 + 0.75, { g: 0.42, p: 0.35 });

  // ── 下区（r5–r8）：三轨汇入同一 Fedora 45 核心 + dnf 装包双端共用 ──
  const shared = h('div', 'abs surf-dark', world);
  px(shared, 100, 520, 1720, 404);
  css(shared, { border: '1.5px solid rgba(110,162,255,0.28)' });

  textDiv(shared, '同一套内置 Fedora 45 运行环境', 34, 24, 620, 38, { fs: 29, weight: 700, color: '#f8fafc' });
  pillTag(shared, '共享 /usr 与 ~/work', 1426, 22, 260, 40, {
    bg: '#162540', color: '#7bb0ff', border: 'rgba(110,162,255,0.40)', font: '"Mono", "Sans SC"', fs: 22, radius: 12, shadow: false,
  });

  // 左侧三条入口轨
  const rails = [
    ['layers', '开发服务（DSHU Host）', '127.0.0.1 本地回环运行', '#6ea2ff', t5],
    ['bolt',   '智能体执行的命令',      '直接调用 /usr/bin 工具链', '#4ade80', t5 + 0.85],
    ['term',   '你的原生 fish 终端',     '多窗口共享同一文件系统',   '#a78bfa', t6],
  ];
  rails.forEach(([ic, nm, desc, col, at], i) => {
    const ry = 92 + i * 98;
    const node = h('div', 'abs surf-dark-2', shared);
    px(node, 34, ry, 420, 80);
    css(node, { borderLeft: '5px solid ' + col });
    svgIcon(ic, node, 20, 24, 30, col, 2);
    textDiv(node, nm, 66, 10, 336, 32, { fs: 24, weight: 700, color: '#f8fafc', lh: 32 });
    textDiv(node, desc, 66, 44, 336, 28, { fs: 22, color: '#9ba3b4', lh: 28 });
    fadeIn(node, at, { x: -18, y: 0, d: 0.45 });
    sfx('pop', at, { g: 0.42, p: -0.35 });
  });

  // 中间汇总到 Fedora 45 /usr 核心的 SVG 轨迹与光点
  const traceSvg = svg('svg', { viewBox: '0 0 1720 404', width: 1720, height: 404, style: 'position:absolute;left:0;top:0;pointer-events:none' }, shared);
  const paths = [
    'M 454 132 L 548 132 L 548 230 L 620 230',
    'M 454 230 L 620 230',
    'M 454 328 L 548 328 L 548 230 L 620 230',
  ];
  paths.forEach((d) => svg('path', { d, fill: 'none', stroke: 'rgba(110,162,255,0.34)', 'stroke-width': 3 }, traceSvg));
  // 右侧：终端 dnf → /usr/bin → 返回智能体
  const dnfLine = svg('path', { d: 'M 1030 230 L 1110 230', fill: 'none', stroke: '#4ade80', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, traceSvg);
  draw(dnfLine, t7 + 0.5, 0.55);

  const flowBalls = [
    { y0: 132, col: '#6ea2ff' },
    { y0: 230, col: '#4ade80' },
    { y0: 328, col: '#a78bfa' },
  ].map((b) => ({ ...b, el: svg('circle', { cx: 460, cy: b.y0, r: 5.5, fill: b.col }, traceSvg) }));

  F((t) => {
    const on = t >= t5;
    traceSvg.style.opacity = on ? '1' : '0';
    if (!on) return;
    flowBalls.forEach((b, idx) => {
      const u = ((t * 0.62 + idx * 0.31) % 1 + 1) % 1;
      let cx, cy;
      if (u < 0.45) { cx = lerp(454, 548, u / 0.45); cy = b.y0; }
      else if (u < 0.72) { cx = 548; cy = lerp(b.y0, 230, (u - 0.45) / 0.27); }
      else { cx = lerp(548, 620, (u - 0.72) / 0.28); cy = 230; }
      b.el.setAttribute('cx', cx.toFixed(1));
      b.el.setAttribute('cy', cy.toFixed(1));
      b.el.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    });
  });

  // 中央 Fedora /usr 核心舱
  const hub = h('div', 'abs', shared);
  px(hub, 620, 108, 410, 244);
  css(hub, {
    background: 'linear-gradient(155deg, #16233c 0%, #111827 100%)',
    border: '1.5px solid rgba(110,162,255,0.48)', borderRadius: '20px',
    boxShadow: '0 20px 44px rgba(0,0,0,0.45)',
  });
  textDiv(hub, 'Fedora 45 Rootfs', 26, 22, 358, 36, { fs: 27, weight: 800, color: '#f8fafc', align: 'center' });
  textDiv(hub, '/usr/bin · /usr/lib · ~/work', 26, 62, 358, 30, { fs: 22, font: '"Mono"', color: '#93c5fd', align: 'center' });

  const pkg1 = pillTag(hub, 'node / python3 / gcc', 26, 114, 358, 44, {
    bg: '#1c2940', color: '#cbd5e1', border: 'rgba(255,255,255,0.12)', font: '"Mono"', fs: 22, radius: 10, shadow: false,
  });
  const pkgNew = pillTag(hub, '+ ripgrep (dnf 已安装)', 26, 174, 358, 46, {
    bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.50)', font: '"Mono", "Sans SC"', fs: 22, radius: 10, shadow: false,
  });
  void pkg1;

  // 右侧：dnf 安装实操与智能体直接调用
  const dnfBox = h('div', 'abs', shared);
  px(dnfBox, 1110, 108, 576, 244);
  css(dnfBox, { background: '#0e121a', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px' });
  textDiv(dnfBox, '你的终端 · dnf 包管理', 24, 18, 400, 32, { fs: 23, weight: 600, color: '#9ba3b4' });
  const cmdEl = textDiv(dnfBox, '', 24, 62, 528, 36, { fs: 23, font: '"Mono"', color: '#f8fafc', lh: 36 });
  typeText(cmdEl, '<span style="color:#6ea2ff">~ &gt;</span> dnf install -y ripgrep', t7, 26, { cursorUntil: t7 + 1.3 });
  const doneEl = textDiv(dnfBox, 'Installed: ripgrep-14.1.1.aarch64', 24, 108, 528, 32, { fs: 22, font: '"Mono"', color: '#4ade80' });
  appear(doneEl, t7 + 1.15);

  const agentUse = h('div', 'abs', dnfBox);
  px(agentUse, 24, 158, 528, 64);
  css(agentUse, { background: '#132720', border: '1px solid rgba(74,222,128,0.45)', borderRadius: '12px' });
  svgIcon('check', agentUse, 18, 18, 28, '#4ade80', 2.4);
  textDiv(agentUse, '智能体立即直接调用 rg 检索代码', 58, 15, 456, 34, { fs: 23, weight: 700, color: '#86efac', lh: 34 });

  fadeIn(shared, t5 - 0.15, { y: 24, d: 0.55 });
  fadeIn(hub, t5 + 0.35, { s: 0.94, y: 0, d: 0.5 });
  fadeIn(dnfBox, t7 - 0.15, { x: 18, y: 0, d: 0.45 });
  fadeIn(pkgNew, t7 + 1.15, { y: 10, s: 0.94, d: 0.4 });
  fadeIn(agentUse, t8, { y: 12, d: 0.42 });
  sfx('chime', t8 + 0.1, { g: 0.45, p: 0.35 });

  camDrift(cam, s, 22);
});
