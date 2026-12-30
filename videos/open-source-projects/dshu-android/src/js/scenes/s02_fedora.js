// 01 PRoot Fedora：实拍手机 + 机身右侧运行时层剖面（Android 沙盒 / Termux PRoot / Fedora 45）与桌面核心能力保留。
scene('fedora', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 26);

  const ov = overlay(world);

  // 左侧实拍手机
  const ph = phoneMockup(world, { x: 150, y: 104, w: 386, h: 816, cam: false, name: 'PRoot 环境手机' });
  const sw = ph.w, sh = ph.h;

  // 屏幕层 A：Android 应用沙盒内的普通应用
  const sAnd = h('div', 'abs', ph.screen);
  px(sAnd, 0, 0, sw, sh);
  css(sAnd, { background: '#eef3fb' });
  statusBar(sAnd, sw, { time: '10:45' });
  const wall = h('div', 'abs', sAnd);
  px(wall, 24, 92, sw - 48, sh - 220);
  css(wall, { border: '3px dashed #94a3b8', borderRadius: '26px', background: '#f8fafc' });
  textDiv(wall, 'Android 应用沙盒', 22, 20, sw - 92, 38, { fs: 25, weight: 700, color: '#334155' });
  ['folder', 'globe', 'monitor'].forEach((k, i) => {
    const bx = h('div', 'abs', wall);
    px(bx, 34 + i * 94, 92, 72, 72);
    css(bx, { background: '#e2e8f0', borderRadius: '20px' });
    svgIcon(k, bx, 18, 18, 36, '#64748b');
  });
  const bEls = ['gcc', 'node', 'py'].map((nm, i) => pillTag(sAnd, nm, 34 + i * 98, sh - 112, 88, 44, { bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', radius: 12, fs: 23, shadow: false }));
  bEls.forEach((b, i) => {
    const t0 = T('f1') + 0.35 + i * 0.42;
    fromTo(b, t0, { y: 0 }, { y: -46, duration: 0.24, ease: 'power2.out', immediateRender: false });
    fromTo(b, t0 + 0.25, { y: -46 }, { y: 0, duration: 0.34, ease: 'power2.in', immediateRender: false });
    sfx('tick', t0 + 0.24, { g: 0.5, p: -0.35 });
  });

  // 屏幕层 B：Fedora fish 终端（真实官方 fastfetch 回显风格）
  const sTerm = fishTermUI(ph.screen, sw, sh, {
    title: '终端 1', sub: '~/work',
    lines: [
      { txt: '~ > cat /etc/os-release', color: '#e2e8f0' },
      { txt: 'Fedora release 45', color: '#5eead4' },
      { txt: 'OS: Fedora 45 aarch64', color: '#cbd5e1' },
      { txt: 'Kernel: 6.17-PRoot', color: '#cbd5e1' },
      { txt: 'Shell: fish 4.9.3', color: '#93c5fd' },
    ],
  });
  const extraLine = h('div', 'abs', sTerm.body, '');
  px(extraLine, 0, 214, sw - 32, 32);
  css(extraLine, { font: '500 23px "Mono", "Sans SC"', color: '#5eead4', lineHeight: '32px' });

  // 屏幕层 C：DSHU 开发页（f11 切回主界面）
  const sDev = h('div', 'abs', ph.screen);
  px(sDev, 0, 0, sw, sh);
  css(sDev, { background: '#ffffff' });
  devHomeUI(sDev, sw, sh, { draft: '检查 Fedora 里的构建环境' });

  fadeIn(ph.outer, c0 + 0.1, { y: 26, d: 0.6 });
  sfx('thud', c0 + 0.2, { g: 0.5, p: -0.3 });

  // 右侧：运行时层剖面
  const stackTitle = textDiv(world, '运行环境分层', 760, 112, 520, 44, { fs: 30, weight: 800, color: '#0f172a' });
  fadeIn(stackTitle, c0 + 0.15, { x: 24, y: 0 });

  const slab = (title, sub, x, y, w, hgt, bg, accent, txtCol) => {
    const g = h('div', 'abs', world);
    px(g, x, y, w, hgt);
    css(g, { background: bg, border: '1.5px solid ' + accent, borderRadius: '22px', boxShadow: '0 14px 28px rgba(15,23,42,0.09)' });
    const strip = h('div', 'abs', g);
    px(strip, 0, 0, 12, hgt);
    css(strip, { background: accent, borderRadius: '10px 0 0 10px' });
    textDiv(g, title, 32, 12, w - 52, 40, { fs: 28, weight: 700, color: txtCol, lh: 40 });
    textDiv(g, sub, 32, 53, w - 52, 30, { fs: 23, weight: 500, color: txtCol, lh: 30 });
    return g;
  };
  const layAndroid = slab('Android 应用沙盒', '系统权限与应用边界', 760, 552, 520, 92, '#ffffff', '#64748b', '#0f172a');
  const layPRoot = slab('Termux PRoot', '用户空间路径转换层', 760, 398, 520, 92, '#eff6ff', '#2563eb', '#1d4ed8');
  const layFedora = slab('Fedora 45', '标准 Linux 用户态', 760, 244, 520, 92, '#f0fdf4', '#15803d', '#15803d');

  fadeIn(layAndroid, c0 + 0.1, { x: 50, y: 0, d: 0.5 });
  const tPr = T('f3') - 0.25;
  slide(layPRoot, tPr, { x: 90, d: 0.55 });
  sfx('pop', tPr + 0.1, { p: 0.1 });
  slide(layFedora, T('f4') - 0.1, { x: 90, d: 0.55 });
  sfx('pop', T('f4') + 0.06, { p: 0.1 });

  // 层间连接与上升数据流光点
  const link1 = path(ov, 'M 1020 550 L 1020 494', 'accent', { w: 3, arrow: true });
  const link2 = path(ov, 'M 1020 396 L 1020 340', 'green', { w: 3, arrow: true });
  draw(link1, tPr + 0.3, 0.45);
  draw(link2, T('f4') + 0.2, 0.45);
  const flows = [];
  for (let k = 0; k < 9; k++) {
    const cx = 850 + (k % 3) * 160, yBase = k < 3 ? 548 : k < 6 ? 394 : 240;
    const c = svg('circle', { cx, cy: yBase, r: 5, fill: k < 6 ? '#2563eb' : '#15803d', opacity: 0 }, ov);
    flows.push({ c, y0: yBase, y1: yBase - 44, off: (k * 0.19) % 1, start: tPr + 0.4 + k * 0.05 });
  }
  F((t) => {
    for (const f of flows) {
      if (t < f.start) { f.c.setAttribute('opacity', '0'); continue; }
      const u = ((t * 0.9 + f.off) % 1 + 1) % 1;
      f.c.setAttribute('cy', lerp(f.y0, f.y1, u).toFixed(1));
      f.c.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.95).toFixed(3));
    }
  });

  // 免 Root 盾牌徽章（f5–f6）
  const shieldCard = h('div', 'abs', world);
  px(shieldCard, 1340, 118, 450, 100);
  css(shieldCard, { background: '#ffffff', border: '2px solid #15803d', borderRadius: '24px', boxShadow: '0 12px 26px rgba(15,23,42,0.10)' });
  svgIcon('shield', shieldCard, 22, 20, 56, '#15803d', 2.1);
  textDiv(shieldCard, '无需 Root 权限', 94, 12, 330, 38, { fs: 26, weight: 700, color: '#15803d' });
  textDiv(shieldCard, '普通应用权限运行', 94, 52, 330, 32, { fs: 23, color: '#334155' });
  slide(shieldCard, T('f5') - 0.15, { y: -20, d: 0.45 });
  sfx('chime', T('f5') + 0.1, { p: 0.25, g: 0.7 });

  const apkBadge = pillTag(world, 'APK · 安装即用', 1340, 246, 360, 60, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 28, radius: 30 });
  slide(apkBadge, T('f6'), { x: 80, d: 0.5 });
  sfx('pop', T('f6') + 0.15, { p: 0.3 });

  // PRoot 术语注解（f3 说完时已完整可见）
  const gloss = glossNote(
    world, 'PRoot', 'PRoot：用户空间路径转换层',
    '在用户空间模拟进程环境与路径转换的工具（来自 Termux），让 Linux 程序无需手机 Root 权限即可运行。',
    760, 694, 540, 190
  );
  fromTo(gloss, tPr + 0.05, { autoAlpha: 0, x: 26 }, { autoAlpha: 1, x: 0, duration: 0.45 });
  svg('path', { d: 'M 1040 490 L 1040 688', fill: 'none', stroke: '#2563eb', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, ov);

  // 手机切层：f3 后切到 Fedora 终端，f11 切回 DSHU 开发首页
  swapBody(sAnd, sTerm.root, T('f3') + 0.6, 0.22);
  typeText(extraLine, 'uname -m  aarch64', T('f7') + 0.3, 18, { sfx: true, sfxGain: 0.6 });
  swapBody(sTerm.root, sDev, T('f11') - 0.25, 0.25);

  // 右侧上方面板：f7–f9 系统信息卡，f10 换成四模式卡片与费用小图
  const sysCard = h('div', 'abs', world);
  px(sysCard, 1340, 340, 490, 520);
  css(sysCard, { background: '#10151f', borderRadius: '26px', boxShadow: '0 20px 40px rgba(15,23,42,0.16)' });
  textDiv(sysCard, 'Fedora 45 用户态', 28, 22, 434, 40, { fs: 27, weight: 700, color: '#ffffff' });
  const facts = [['OS', 'Fedora Linux 45'], ['Kernel', 'Linux 6.17-PRoot'], ['Shell', 'fish 4.9.3'], ['CPU', 'aarch64'], ['Packages', '307 (rpm)']];
  facts.forEach(([k, v], i) => {
    textDiv(sysCard, k, 30, 92 + i * 66, 130, 36, { fs: 24, weight: 600, color: '#5eead4', font: '"Mono"' });
    textDiv(sysCard, v, 164, 92 + i * 66, 310, 36, { fs: 24, color: '#e2e8f0', font: '"Mono", "Sans SC"' });
  });
  pillTag(sysCard, '完整 Linux 环境', 28, 442, 230, 50, { bg: '#14532d', color: '#bbf7d0', border: '#15803d', fs: 24, shadow: false });
  // sysCard 初始隐藏：用透明 fromTo 控制（不混用 vanish）
  css(sysCard, { opacity: '0', visibility: 'hidden' });
  fromTo(sysCard, T('f7') + 0.1, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.5 });

  const capCard = h('div', 'abs', world);
  px(capCard, 1340, 330, 490, 566);
  css(capCard, { background: '#ffffff', borderRadius: '26px', border: '1px solid rgba(15,23,42,0.08)', boxShadow: '0 20px 40px rgba(15,23,42,0.10)' });
  textDiv(capCard, '桌面核心能力', 26, 18, 440, 38, { fs: 27, weight: 700, color: '#0f172a' });
  const modes = [
    ['缺省', '#2563eb', 'code'],
    ['网安', '#dc2626', 'shield'],
    ['逆向', '#15803d', 'chip'],
    ['写作', '#a16207', 'edit'],
  ];
  modes.forEach(([nm, col, ic], i) => {
    const mx = 26 + (i % 2) * 224, my = 74 + Math.floor(i / 2) * 104;
    const mc = h('div', 'abs', capCard);
    px(mc, mx, my, 212, 90);
    css(mc, { background: col, borderRadius: '20px' });
    svgIcon(ic, mc, 18, 26, 36, '#ffffff', 2);
    textDiv(mc, nm, 66, 22, 130, 46, { fs: 28, weight: 700, color: '#ffffff', lh: 46 });
  });
  pillTag(capCard, '旁问', 26, 294, 100, 48, { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', fs: 24, radius: 24 });
  pillTag(capCard, '随问', 140, 294, 100, 48, { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', fs: 24, radius: 24 });
  textDiv(capCard, '费用面板', 262, 298, 200, 42, { fs: 24, weight: 600, color: '#334155' });
  const costBox = h('div', 'abs', capCard);
  px(costBox, 26, 360, 438, 182);
  css(costBox, { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '18px' });
  const csv = svg('svg', { viewBox: '0 0 410 140', width: 410, height: 140, style: 'position:absolute;left:14px;top:12px' }, costBox);
  for (let i = 0; i < 3; i++) svg('line', { x1: 10, x2: 396, y1: 30 + i * 38, y2: 30 + i * 38, stroke: '#e2e8f0', 'stroke-width': 1.5 }, csv);
  const curve = svg('path', { d: 'M12 112 C 70 108, 110 84, 166 90 S 260 52, 312 46 S 368 26, 396 20', fill: 'none', stroke: '#2563eb', 'stroke-width': 4, 'stroke-linecap': 'round' }, csv);

  const tF10 = T('f10') - 0.15;
  swapBody(sysCard, capCard, tF10, 0.22);
  draw(curve, T('f10') + 0.35, Math.max(0.8, Tend('f11') - T('f10') - 0.5));
  sfx('tick', T('f10') + 0.3, { p: 0.3 });
  sfx('blip', T('f7') + 0.3, { p: 0.3 });
});
