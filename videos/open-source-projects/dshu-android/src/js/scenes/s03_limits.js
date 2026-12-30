// 能力边界：实拍手机终端 + 右侧桌面边界上的受限组件、模拟 root / Docker 限制，以及共享 Fedora 环境的 dnf 安装。
scene('limits', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, -24);

  const ov = overlay(world);

  // 左侧实拍手机终端
  const ph = phoneMockup(world, { x: 140, y: 100, w: 390, h: 820, dark: true, cam: false, name: '受限环境终端手机' });
  const sw = ph.w, sh = ph.h;
  const term = fishTermUI(ph.screen, sw, sh, { title: '终端 1', sub: '~/work', lines: [] });
  typeText(term.inputLine, '<span style="color:#5eead4">~/work</span> <span style="color:#93c5fd">&gt;</span> id', T('r3') + 0.1, 18, { cursor: false, sfxGain: 0.5 });
  const outId = h('div', 'abs', term.body, 'uid=0(root) gid=0(root)');
  px(outId, 0, 48, sw - 32, 32);
  css(outId, { font: '500 23px "Mono"', color: '#5eead4' });
  const dnfLine = h('div', 'abs', term.body, '');
  px(dnfLine, 0, 96, sw - 32, 32);
  css(dnfLine, { font: '500 23px "Mono"', color: '#e2e8f0' });
  const dnfBarWrap = h('div', 'abs', term.body);
  px(dnfBarWrap, 0, 138, 300, 10);
  css(dnfBarWrap, { background: '#1e293b', borderRadius: '5px' });
  const dnfBar = h('div', 'abs', dnfBarWrap);
  px(dnfBar, 0, 0, 300, 10);
  css(dnfBar, { background: '#2563eb', borderRadius: '5px', transformOrigin: '0 50%' });
  const tDnf = T('r7') + 0.2;
  visWhen(dnfBarWrap, (t) => t >= tDnf);
  fadeIn(ph.outer, c0 + 0.1, { y: 22, d: 0.5 });
  appear(outId, T('r3') + 0.5);
  sfx('blip', T('r3') + 0.55, { p: -0.3, g: 0.6 });

  // 右侧上区：受限能力徽章带（桌面边界一侧）
  textDiv(world, '移动端环境边界', 700, 86, 500, 42, { fs: 29, weight: 800, color: '#0f172a' });

  const items = [
    { label: '桌面操控', icon: 'monitor', t: T('r1') },
    { label: 'Landlock', icon: 'shield', t: T('r1') + 0.5 },
    { label: 'Frida', icon: 'hook', t: T('r2') },
    { label: 'Kuna 反编译器', icon: 'chip', t: T('r2') + 0.45 },
  ];
  const cards = items.map((it, i) => {
    const x = 700 + i * 285, y = 148;
    const c = h('div', 'abs', world);
    px(c, x, y, 262, 176);
    css(c, { background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '24px', boxShadow: '0 10px 24px rgba(15,23,42,0.06)' });
    svgIcon(it.icon, c, 107, 26, 48, '#64748b', 1.9);
    const lb = textDiv(c, it.label, 12, 100, 238, 38, { fs: it.label.length > 6 ? 23 : 26, weight: 700, align: 'center', color: '#334155' });
    const lock = h('div', 'abs', c);
    px(lock, 204, 16, 40, 40);
    css(lock, { background: '#f1f5f9', borderRadius: '50%' });
    svgIcon('lock', lock, 8, 8, 24, '#64748b', 2);
      return { c, lb, lock, x, it };
  });
  cards.forEach((cd, i) => {
    const t0 = cd.it.t;
    fadeIn(cd.c, t0 - 0.1, { y: 20, d: 0.38 });
    // 先亮蓝框，随后被边界拦截变灰并加锁
    fromTo(cd.c, t0 + 0.05, { borderColor: '#93c5fd' }, { borderColor: '#dc2626', duration: 0.2 , immediateRender: false });
    fromTo(cd.c, t0 + 0.6, { borderColor: '#dc2626' }, { borderColor: '#cbd5e1', duration: 0.35 , immediateRender: false });
    fromTo(cd.c, t0 + 0.6, { backgroundColor: '#ffffff' }, { backgroundColor: '#f1f5f9', duration: 0.35 , immediateRender: false });
    appear(cd.lock, t0 + 0.62);
    sfx(i < 2 ? 'tick' : 'blip', t0 + 0.05, { p: -0.2 + i * 0.16, g: 0.55 });
  });
  sfx('error', T('r2') + 0.75, { p: 0.1, g: 0.7 });

  // 细蓝灰边界线（徽章下方的横向分隔线，不穿过文字）
  const bLine = path(ov, 'M 700 354 L 1810 354', 'dim', { w: 2, dashed: '8 8', arrow: false, opacity: 0.7 });
  void bLine;

  // 环境身份与 Docker 限制条（y 376–472）
  const envBar = h('div', 'abs', world);
  px(envBar, 700, 380, 1110, 98);
  css(envBar, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '24px' });
  textDiv(envBar, '运行身份', 24, 28, 130, 40, { fs: 25, weight: 600, color: '#334155' });
  const userPill = pillTag(envBar, 'USER=root', 170, 22, 250, 54, { bg: '#f1f5f9', color: '#0f172a', border: '#cbd5e1', radius: 14, fs: 25, font: '"Mono"' });
  const simTag = pillTag(envBar, '模拟身份', 434, 26, 150, 46, { bg: '#fef3c7', color: '#92400e', border: '#f59e0b', radius: 23, fs: 23, shadow: false });
  const dockerBox = h('div', 'abs', envBar);
  px(dockerBox, 680, 14, 396, 70);
  css(dockerBox, { background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: '18px' });
  // Docker 风格容器方块鲸鱼轮廓（纯 SVG 几何）
  const ds = svg('svg', { viewBox: '0 0 48 32', width: 52, height: 34, style: 'position:absolute;left:14px;top:18px' }, dockerBox);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) svg('rect', { x: 4 + c * 10, y: 2 + r * 10, width: 8, height: 8, rx: 1.5, fill: '#64748b' }, ds);
  svg('path', { d: 'M2 21h36c-2 7-10 10-18 9-9-1-15-4-18-9z', fill: '#64748b' }, ds);
  textDiv(dockerBox, 'Docker', 78, 6, 130, 32, { fs: 24, weight: 700, color: '#334155', font: '"Inter"' });
  textDiv(dockerBox, '不可运行', 78, 36, 150, 28, { fs: 23, color: '#b91c1c' });
  const dockerLock = h('div', 'abs', dockerBox);
  px(dockerLock, 330, 16, 38, 38);
  svgIcon('lock', dockerLock, 4, 4, 30, '#b91c1c', 2.2);

  fadeIn(envBar, T('r3') - 0.1, { y: 16, d: 0.4 });
  fromTo(simTag, T('r4') - 0.2, { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.35 });
  fromTo(dockerBox, T('r4') + 0.1, { x: -36 }, { x: 0, duration: 0.4, ease: 'back.out(3)' });
  sfx('thud', T('r4') + 0.3, { p: 0.2, g: 0.6 });
  sfx('error', T('r4') + 0.55, { p: 0.2, g: 0.75 });
  void userPill;

  // Landlock 注解（在 r1 说完时已可见，放左下方不挡主体的位置）
  const gloss = glossNote(
    world, 'Landlock', 'Landlock：内核安全沙箱机制',
    'Linux 内核中给应用限制文件系统与系统调用访问权限的安全机制，需内核直接支持，Android 版不支持。',
    700, 514, 500, 192
  );
  const tGl = T('r1') - 0.05;
  fromTo(gloss, tGl, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.4 });

  // 右下方三条执行入口汇入同一个 Fedora 45 文件系统（x 1230..1830, y 510..925）
  const hubBox = h('div', 'abs', world);
  px(hubBox, 1230, 514, 580, 408);
  css(hubBox, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '26px', boxShadow: '0 14px 30px rgba(15,23,42,0.07)' });
  textDiv(hubBox, '同一套 Fedora 45 环境', 26, 18, 528, 40, { fs: 26, weight: 700, color: '#0f172a' });

  const entries = [
    { label: '开发服务', t: T('r5') },
    { label: '智能体命令', t: T('r5') + 0.55 },
    { label: '你的终端', t: T('r6') },
  ];
  const ePills = entries.map((e, i) => {
    const p = pillTag(hubBox, e.label, 24, 88 + i * 86, 178, 52, { bg: '#f8fafc', color: '#0f172a', border: '#cbd5e1', fs: 24, radius: 14 });
    return { p, e, yc: 114 + i * 86 };
  });

  // 共享 /usr 节点
  const usrNode = h('div', 'abs', hubBox);
  px(usrNode, 366, 104, 190, 196);
  css(usrNode, { background: '#eff6ff', border: '2px solid #2563eb', borderRadius: '22px' });
  svgIcon('folder', usrNode, 70, 18, 48, '#1d4ed8', 1.8);
  textDiv(usrNode, '/usr', 10, 78, 170, 40, { fs: 30, weight: 800, align: 'center', color: '#1d4ed8', font: '"Mono"' });
  const binPill = pillTag(usrNode, '/usr/bin', 20, 128, 150, 44, { bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 23, font: '"Mono"', radius: 12, shadow: false });

  // 连接路径：在入口胶囊与 /usr 节点之间的空隙（x 1202..1596 世界坐标 -> hub 内 x 202..366）走线
  const hubPaths = ePills.map((e, i) => {
    const sy = 514 + e.yc, sx = 1230 + 202;
    const ex = 1230 + 366, ey = 514 + 202;
    const mx = (sx + ex) / 2;
    return path(ov, `M ${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex - 4} ${ey}`, i === 2 ? 'green' : 'accent', { w: 3, arrow: true });
  });
  ePills.forEach((e, i) => {
    const t0 = e.e.t;
    fromTo(e.p, t0, { backgroundColor: '#f8fafc' }, { backgroundColor: '#eff6ff', duration: 0.35 , immediateRender: false });
    arrowIn(hubPaths[i], t0 + 0.05, 0.5);
    sfx('tick', t0 + 0.06, { p: 0.25, g: 0.55 });
  });

  // 光点沿三条通道循环汇入 /usr（带两端正弦包络，防频闪）
  const packets = [0, 1, 2].map((i) => {
    const c = svg('circle', { r: 6, fill: i === 2 ? '#15803d' : '#2563eb' }, ov);
    return { c, p: hubPaths[i], len: hubPaths[i].getTotalLength(), off: i * 0.31, t0: T('r6') + 0.4 };
  });
  F((t) => {
    for (const pk of packets) {
      if (t < pk.t0) { pk.c.setAttribute('opacity', '0'); continue; }
      const u = ((t * 0.55 + pk.off) % 1 + 1) % 1;
      const pt = pk.p.getPointAtLength(u * pk.len);
      pk.c.setAttribute('cx', pt.x); pk.c.setAttribute('cy', pt.y);
      pk.c.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    }
  });

  // dnf 包落入 /usr 目录内（避开 /usr 与 /usr/bin 文字区）
  const dnfPkg = pillTag(hubBox, 'dnf', 372, 64, 178, 42, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 24, font: '"Mono"', radius: 12, shadow: false });
  fromTo(dnfPkg, tDnf, { autoAlpha: 0, top: '60px' }, { autoAlpha: 1, top: '118px', duration: 0.65, ease: 'bounce.out' });
  sfx('pop', tDnf + 0.62, { p: 0.3, g: 0.7 });
  fromTo(binPill, tDnf + 0.65, { backgroundColor: '#ffffff' }, { backgroundColor: '#dcfce7', duration: 0.35 , immediateRender: false });

  typeText(dnfLine, 'dnf install htop <span style="color:#5eead4">完成</span>', T('r7') + 0.1, 16, { sfxGain: 0.6 });
  fromTo(dnfBarWrap, tDnf, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
  fromTo(dnfBar, tDnf, { scaleX: 0 }, { scaleX: 1, duration: Math.max(0.6, Tend('r7') - tDnf), ease: 'none' });

  // r8：智能体侧指针与终端侧指针同时取用共享安装
  const cursorA = svgIcon('arrowR', world, 1300, 760, 34, '#1d4ed8', 2.4);
  const cursorB = svgIcon('arrowR', world, 1700, 560, 34, '#15803d', 2.4);
  css(cursorA, { zIndex: 5 }); css(cursorB, { zIndex: 5 });
    const tR8 = T('r8') + 0.1;
  appear(cursorA, tR8); appear(cursorB, tR8 + 0.06);
  fromTo(cursorA, tR8, { left: '1300px', top: '760px' }, { left: '1582px', top: '742px', duration: 0.75, ease: 'power2.inOut' , immediateRender: false });
  fromTo(cursorB, tR8 + 0.06, { left: '1700px', top: '560px' }, { left: '1656px', top: '720px', duration: 0.75, ease: 'power2.inOut' , immediateRender: false });
  sfx('chime', tR8 + 0.75, { p: 0.3, g: 0.7 });
});
