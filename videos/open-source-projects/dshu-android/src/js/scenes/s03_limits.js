// 场景 03：能力边界与共享 Fedora 核心（Obsidian Studio 动态架构蓝图）
// 上区（r1–r4）：四项受限能力（动态斜线划除与高亮）+ Landlock 术语注解 + PRoot 模拟身份/Docker 边界；
// 下区（r5–r8）：三轨实时多粒子流汇入同一 Fedora 45 /usr，dnf 实时安装进度条 + 包粒子回传智能体！
scene('limits', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('r1'), t2 = T('r2'), t3 = T('r3'), t4 = T('r4');
  const t5 = T('r5'), t6 = T('r6'), t7 = T('r7'), t8 = T('r8');

  sceneHeader(world, '01 · BOUNDARIES & SHARED RUNTIME', '受限边界清晰，但所有进程共用同一套 Fedora', 100, 56, 1720, true);

  // ── 上区：受限的 4 项桌面功能（带斜线划除动效与逐张点亮）──
  const blocked = [
    ['monitor', '桌面操控',      '无 X11 / Wayland 桌面', t1],
    ['shield',  'Landlock',      '内核沙箱层未启用',      t1 + 0.72],
    ['hook',    'Frida',         '原生插桩依赖排除',      t2],
    ['chip',    'Kuna 反编译器', '仅桌面端随包提供',      t2 + 0.65],
  ];
  const cardW = 408, gap = 29;
  const bCards = blocked.map(([ic, title, sub, at], i) => {
    const bx = 100 + i * (cardW + gap);
    const c = h('div', 'abs surf-dark', world);
    px(c, bx, 168, cardW, 134);
    const icWrap = h('div', 'abs', c);
    px(icWrap, 22, 24, 52, 52);
    css(icWrap, { background: '#26181c', borderRadius: '14px', border: '1px solid rgba(248,113,113,0.34)' });
    svgIcon(ic, icWrap, 12, 12, 28, '#f87171', 1.9);
    // 图标斜向红线划除动效
    const slSvg = svg('svg', { viewBox: '0 0 52 52', width: 52, height: 52, style: 'position:absolute;left:0;top:0;pointer-events:none' }, icWrap);
    const slLine = svg('line', { x1: 10, y1: 42, x2: 42, y2: 10, stroke: '#f87171', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, slSvg);
    draw(slLine, at + 0.15, 0.35);

    textDiv(c, title, 88, 20, 220, 34, { fs: 26, weight: 700, color: '#f8fafc', lh: 34 });
    textDiv(c, sub, 88, 58, 300, 30, { fs: 22, color: '#9ba3b4', lh: 30 });
    const badge = pillTag(c, '暂不支持', 268, 92, 120, 32, {
      bg: '#2b161b', color: '#fca5a5', border: 'rgba(248,113,113,0.36)', fs: 22, radius: 8, shadow: false,
    });
    fadeIn(c, at - 0.1, { y: 18, s: 0.95, d: 0.44 });
    fromTo(badge, at + 0.16, { scale: 0.82, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.34, ease: 'back.out(2.2)' });
    sfx('tick', at, { g: 0.45, p: -0.45 + i * 0.3 });
    return { c, at };
  });
  F((t) => {
    bCards.forEach(({ c, at }, i) => {
      const nextAt = i < 3 ? bCards[i + 1].at : t3;
      const hi = t >= at && t < nextAt;
      c.style.borderColor = hi ? '#f87171' : 'rgba(255,255,255,0.10)';
    });
  });

  // ── 中区：Landlock 术语注解 + PRoot 环境限制 ──
  const glossLand = glossNote(
    world, 'Landlock',
    'Landlock：Linux 内核安全沙箱机制',
    '由内核限制进程可访问的文件与目录范围；Android 端受内核权限边界限制未提供，安全约束改为应用沙盒与目录保护。',
    100, 336, 845, 148, true
  );
  fadeIn(glossLand, t1 + 0.78, { y: 14, d: 0.48 });

  const envBox = h('div', 'abs surf-dark', world);
  px(envBox, 976, 336, 844, 148);
  textDiv(envBox, '环境本身限制（非虚拟机）', 28, 18, 420, 34, { fs: 25, weight: 700, color: '#f8fafc' });

  const chipRoot = h('div', 'abs surf-dark-2', envBox);
  px(chipRoot, 28, 66, 384, 62);
  textDiv(chipRoot, 'USER=root', 18, 14, 162, 34, { fs: 23, weight: 700, font: '"Mono"', color: '#facc15' });
  pillTag(chipRoot, 'PRoot 模拟身份', 184, 13, 184, 36, {
    bg: '#2b2412', color: '#fde047', border: 'rgba(250,204,21,0.40)', fs: 22, radius: 10, shadow: false,
  });

  const chipDock = h('div', 'abs surf-dark-2', envBox);
  px(chipDock, 434, 66, 382, 62);
  textDiv(chipDock, 'Docker / systemd', 18, 14, 218, 34, { fs: 23, weight: 700, font: '"Mono"', color: '#f87171' });
  pillTag(chipDock, '不可运行', 246, 13, 118, 36, {
    bg: '#2b161b', color: '#fca5a5', border: 'rgba(248,113,113,0.40)', fs: 22, radius: 10, shadow: false,
  });

  fadeIn(envBox, t3, { x: 22, y: 0, d: 0.48 });
  fadeIn(chipRoot, t4 - 0.1, { y: 12, s: 0.94, d: 0.4, ease: 'back.out(1.8)' });
  fadeIn(chipDock, t4 + 0.72, { y: 12, s: 0.94, d: 0.4, ease: 'back.out(1.8)' });
  sfx('error', t4 + 0.72, { g: 0.42, p: 0.35 });

  // ── 下区（r5–r8）：三轨多粒子汇入同一 Fedora 45 核心 + dnf 装包回传闭环 ──
  const shared = h('div', 'abs surf-dark', world);
  px(shared, 100, 520, 1720, 404);
  css(shared, { border: '1.5px solid rgba(110,162,255,0.32)' });

  textDiv(shared, '同一套内置 Fedora 45 运行环境', 34, 24, 620, 38, { fs: 29, weight: 700, color: '#f8fafc' });
  pillTag(shared, '共享 /usr 与 ~/work', 1426, 22, 260, 40, {
    bg: '#162540', color: '#7bb0ff', border: 'rgba(110,162,255,0.42)', font: '"Mono", "Sans SC"', fs: 22, radius: 12, shadow: false,
  });

  const rails = [
    ['layers', '开发服务（DSHU Host）', '127.0.0.1 本地回环运行', '#6ea2ff', t5],
    ['bolt',   '智能体执行的命令',      '直接调用 /usr/bin 工具链', '#4ade80', t5 + 0.85],
    ['term',   '你的原生 fish 终端',     '多窗口共享同一文件系统',   '#a78bfa', t6],
  ];
  const railNodes = rails.map(([ic, nm, desc, col, at], i) => {
    const ry = 92 + i * 98;
    const node = h('div', 'abs surf-dark-2', shared);
    px(node, 34, ry, 420, 80);
    css(node, { borderLeft: '5px solid ' + col });
    svgIcon(ic, node, 20, 24, 30, col, 2);
    textDiv(node, nm, 66, 10, 336, 32, { fs: 24, weight: 700, color: '#f8fafc', lh: 32 });
    textDiv(node, desc, 66, 44, 336, 28, { fs: 22, color: '#9ba3b4', lh: 28 });
    fadeIn(node, at, { x: -20, y: 0, d: 0.45 });
    sfx('pop', at, { g: 0.42, p: -0.35 });
    return { node, col };
  });

  const traceSvg = svg('svg', { viewBox: '0 0 1720 404', width: 1720, height: 404, style: 'position:absolute;left:0;top:0;pointer-events:none' }, shared);
  [
    'M 454 132 L 548 132 L 548 230 L 620 230',
    'M 454 230 L 620 230',
    'M 454 328 L 548 328 L 548 230 L 620 230',
  ].forEach((d) => svg('path', { d, fill: 'none', stroke: 'rgba(110,162,255,0.34)', 'stroke-width': 3 }, traceSvg));
  const dnfLine = svg('path', { d: 'M 1110 230 L 1030 230', fill: 'none', stroke: '#4ade80', 'stroke-width': 3.2, 'stroke-dasharray': '7 5' }, traceSvg);
  draw(dnfLine, t7 + 0.55, 0.55);

  // 每条轨双粒子流动 + dnf 反向包粒子（从右侧终端流进中央 Fedora 核心！）
  const flowBalls = [];
  [{ y0: 132, col: '#6ea2ff' }, { y0: 230, col: '#4ade80' }, { y0: 328, col: '#a78bfa' }].forEach((b, idx) => {
    for (let k = 0; k < 2; k++) {
      flowBalls.push({ y0: b.y0, off: idx * 0.27 + k * 0.5, el: svg('circle', { cx: 460, cy: b.y0, r: 5.5, fill: b.col }, traceSvg) });
    }
  });
  const pkgOrb = svg('circle', { cx: 1110, cy: 230, r: 7, fill: '#4ade80', opacity: 0 }, traceSvg);
  const backOrb = svg('circle', { cx: 620, cy: 230, r: 6.5, fill: '#86efac', opacity: 0 }, traceSvg);

  F((t) => {
    const on = t >= t5;
    traceSvg.style.opacity = on ? '1' : '0';
    flowBalls.forEach((b) => {
      const u = ((t * 0.68 + b.off) % 1 + 1) % 1;
      let cx, cy;
      if (u < 0.45) { cx = lerp(454, 548, u / 0.45); cy = b.y0; }
      else if (u < 0.72) { cx = 548; cy = lerp(b.y0, 230, (u - 0.45) / 0.27); }
      else { cx = lerp(548, 620, (u - 0.72) / 0.28); cy = 230; }
      b.el.setAttribute('cx', cx.toFixed(1));
      b.el.setAttribute('cy', cy.toFixed(1));
      b.el.setAttribute('opacity', on ? Math.sin(u * Math.PI).toFixed(3) : '0');
    });
    // 包粒子从 dnf 终端流回 Fedora 核心
    const pu = clamp((t - (t7 + 0.85)) / 0.65);
    if (pu > 0 && pu < 1) {
      pkgOrb.setAttribute('cx', lerp(1110, 1030, ease.io3(pu)).toFixed(1));
      pkgOrb.setAttribute('opacity', Math.sin(pu * Math.PI).toFixed(3));
    } else pkgOrb.setAttribute('opacity', '0');
    // 安装完成后智能体绿色响应粒子从核心回到「智能体执行的命令」
    if (t >= t8) {
      const bu = ((t - t8) * 0.75) % 1;
      backOrb.setAttribute('cx', lerp(620, 454, bu).toFixed(1));
      backOrb.setAttribute('opacity', Math.sin(bu * Math.PI).toFixed(3));
      railNodes[1].node.style.borderColor = '#4ade80';
    } else {
      backOrb.setAttribute('opacity', '0');
      railNodes[1].node.style.borderColor = 'rgba(255,255,255,0.11)';
    }
  });

  // 中央 Fedora /usr 核心舱
  const hub = h('div', 'abs', shared);
  px(hub, 620, 108, 410, 244);
  css(hub, {
    background: 'linear-gradient(155deg, #16233c 0%, #111827 100%)',
    border: '1.5px solid rgba(110,162,255,0.52)', borderRadius: '20px',
    boxShadow: '0 20px 44px rgba(0,0,0,0.45)',
  });
  textDiv(hub, 'Fedora 45 Rootfs', 26, 22, 358, 36, { fs: 27, weight: 800, color: '#f8fafc', align: 'center' });
  textDiv(hub, '/usr/bin · /usr/lib · ~/work', 26, 62, 358, 30, { fs: 22, font: '"Mono"', color: '#93c5fd', align: 'center' });

  pillTag(hub, 'node / python3 / gcc', 26, 114, 358, 44, {
    bg: '#1c2940', color: '#cbd5e1', border: 'rgba(255,255,255,0.12)', font: '"Mono"', fs: 22, radius: 10, shadow: false,
  });
  const pkgNew = pillTag(hub, '+ ripgrep (dnf 已安装)', 26, 174, 358, 46, {
    bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.55)', font: '"Mono", "Sans SC"', fs: 22, radius: 10, shadow: false,
  });

  // 右侧：dnf 实时安装进度 + 智能体调用确认
  const dnfBox = h('div', 'abs', shared);
  px(dnfBox, 1110, 108, 576, 244);
  css(dnfBox, { background: '#0e121a', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px' });
  textDiv(dnfBox, '你的终端 · dnf 包管理', 24, 18, 400, 32, { fs: 23, weight: 600, color: '#9ba3b4' });
  const cmdEl = textDiv(dnfBox, '', 24, 58, 528, 36, { fs: 23, font: '"Mono"', color: '#f8fafc', lh: 36 });
  typeText(cmdEl, '<span style="color:#6ea2ff">~ &gt;</span> dnf install -y ripgrep', t7, 26, { cursorUntil: t7 + 1.15 });

  // 实时 dnf 下载安装进度条
  const dTrk = h('div', 'abs', dnfBox);
  px(dTrk, 24, 106, 420, 10);
  css(dTrk, { background: '#1e2432', borderRadius: '5px', overflow: 'hidden' });
  const dFill = h('div', 'abs', dTrk);
  px(dFill, 0, 0, 0, 10);
  css(dFill, { background: 'linear-gradient(90deg, #2563eb, #4ade80)' });
  const dPct = textDiv(dnfBox, '0%', 454, 96, 98, 28, { fs: 22, font: '"Mono"', color: '#4ade80', align: 'right', lh: 28 });
  F((t) => {
    const u = ease.out3(clamp((t - (t7 + 0.45)) / 0.85));
    dFill.style.width = (u * 420).toFixed(1) + 'px';
    dPct.textContent = Math.round(u * 100) + '%';
    dTrk.style.opacity = t >= t7 + 0.4 ? '1' : '0';
    dPct.style.opacity = t >= t7 + 0.4 ? '1' : '0';
  });

  const agentUse = h('div', 'abs', dnfBox);
  px(agentUse, 24, 152, 528, 68);
  css(agentUse, { background: '#132720', border: '1.5px solid rgba(74,222,128,0.52)', borderRadius: '12px' });
  svgIcon('check', agentUse, 18, 20, 28, '#4ade80', 2.4);
  textDiv(agentUse, '智能体立即直接调用 rg 检索代码', 58, 17, 456, 34, { fs: 23, weight: 700, color: '#86efac', lh: 34 });

  fadeIn(shared, t5 - 0.15, { y: 24, d: 0.52 });
  fadeIn(hub, t5 + 0.35, { s: 0.93, y: 0, d: 0.48, ease: 'back.out(1.6)' });
  fadeIn(dnfBox, t7 - 0.15, { x: 18, y: 0, d: 0.45 });
  fadeIn(pkgNew, t7 + 1.15, { y: 10, s: 0.9, d: 0.42, ease: 'back.out(2)' });
  fadeIn(agentUse, t8, { y: 14, s: 0.95, d: 0.45, ease: 'back.out(1.8)' });
  sfx('chime', t8 + 0.1, { g: 0.45, p: 0.35 });

  camDrift(cam, s, 24);
});
