/* SPDX-License-Identifier: GPL-3.0-or-later */
// 开场：两样都叫虚拟机 → 片名卡 → 先看第一个：把这台电脑拆开，桌面退到左上角，下面是 Windows 与它直接管着的硬件 →
// Linux 也要直接管，两边抢一套硬件 → 给 Linux 造一台虚拟的电脑（就是桌面上那扇窗口）→ 系统虚拟机（平时说的虚拟机就是它）、客体系统。
// 结尾的版面与下一场 type2 的开头逐像素相同（buildPC 两场共用，config.js 的 TRANSITION 直接接上），VMware Workstation 插进这里留出的空档。
// 各层板卡的名字前是产品自己的徽标（parts.js 的 lg / nm）。
// 机柜：硬件托板在最下（hwY），上面一层是 Windows（monY）；虚拟机卡在右上（pcX、pcY），它和 Windows 之间空着一排（rowY）。
// 第一类那一场去掉 Windows 后，监控器落在 monY，虚拟机卡落到 vmY；对比一场沿用 vmX、vmY。
const RACK = { x: 260, w: 1400, hwY: 760, monY: 636, rowY: 512, pcX: 1076, pcY: 282, vmX: 248, vmW: 584, vmY: 406, osY: 418 };
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960, y: VH / 2, z: 1 }, []);

  // ── 钩子：左边 Windows 里开着一台 Linux 虚拟机，右边终端里跑着 JVM ──
  const desk = h('div', 'panel', world); px(desk, 120, 200, 740, 560);
  const deskHd = h('div', 'hd', desk, `<span>${lg('windows', 38, 5)}Windows</span><span class="mono">桌面</span>`);
  const win = h('div', 'panel', desk); px(win, 70, 120, 596, 380); css(win, { borderColor: 'var(--guest)', background: 'var(--base)' });
  h('div', 'hd', win, `<span>${lg('vmws', 38, 4)}VMware Workstation</span>`);
  const lnx = txt(win, 't-2 withlg', lg('linux', 116, 8) + 'Linux', 48, 104); css(lnx, { gap: '24px' });
  const cur = txt(win, 'mono t-b muted', '$ <span class="cur"></span>', 52, 250);
  F((t) => { cur.lastChild.style.opacity = Math.floor(t * 2) % 2 ? 1 : 0; });
  const t1 = s.start + 0.1;
  wipeIn(desk, t1, 'l', 0.55); sfx('whoosh', t1, { g: 0.5, p: -0.4 });
  flash(desk, 0, 0, 740, 56, 'var(--steel)', Q(T('o1', 'Windows')) - 0.1, 0.45, 0.8, deskHd);   // 念到 Windows：标题栏亮一下
  const tWin = Q(T('o1', 'VMware')) - 0.1;
  popIn(win, tWin); sfx('pop', tWin, { p: -0.4 });
  flash(desk, 70, 120, 596, 380, 'var(--guest)', tWin + 0.15, 0.4, 0.9, win);   // 窗口开出来：里面亮一下
  fadeIn(lnx, Q(T('o1', 'Linux')) - 0.1, { x: -20, y: 0 }); fadeIn(cur, Q(T('o1', 'Linux')) + 0.1, { y: 0 }); sfx('tick', Q(T('o1', 'Linux')) - 0.1, { p: -0.4 });

  const term = h('div', 'panel', world); px(term, 1060, 200, 740, 560);
  h('div', 'hd', term, `<span>终端</span><span class="mono">${lg('windows', 38, 5)}Windows</span>`);
  const cmd = txt(term, 'mono t-4', '', 40, 110);
  const tTerm = Q(T('o2')) - 0.25;
  wipeIn(term, tTerm, 'r', 0.5); sfx('whoosh', tTerm, { g: 0.45, p: 0.4 });
  typeText(cmd, '&gt; java Add', tTerm + 0.35, 22, { cursorUntil: T('o2', 'JVM') });
  const jvm = board(term, { x: 40, y: 220, w: 656, h: 120, name: nm('java', 'JVM'), sub: 'Java 虚拟机 · Java Virtual Machine', kind: 'mon', col: true });
  const tJ = Q(T('o2', 'JVM'));
  dropIn(jvm, tJ, { y: -40 }); sfx('thud', tJ, { g: 0.8, p: 0.4 });

  // 两边都贴上「虚拟机」，中间一个问号
  const tagL = tag(desk, '叫虚拟机', 70, 500, 'amber'), tagR = tag(term, '也叫虚拟机', 44, 372, 'amber');
  [tagL, tagR].forEach((e) => { css(e, { fontSize: '40px', padding: '6px 20px' }); });
  popIn(tagL, Q(T('o1', '虚拟机')) + 0.25); sfx('tick', Q(T('o1', '虚拟机')) + 0.25, { g: 0.6, p: -0.3 });
  popIn(tagR, Q(T('o2', '也叫')) ); sfx('pop', Q(T('o2', '也叫')), { g: 0.7, p: 0.3 });
  const qm = txt(world, 'qmark', '=?', 892, 400);
  const tQ = Q(Tend('o2')) - 0.2;
  popIn(qm, tQ, 0.4); sfx('thud', tQ);
  // 是一回事吗：两块面板往中间靠一靠，问号放大
  const tSq = Q(T('o3', '一回事')) - 0.1;
  A(desk).at(tSq, { x: 12 }, 0.45); A(term).at(tSq, { x: -12 }, 0.45);
  // 问号那一下：两边的「叫虚拟机」标签同时亮成整块
  [tagL, tagR].forEach((e) => A(e).at(tSq, { s: 1.12 }, 0.35, 'back'));
  sfx('whoosh', tSq, { g: 0.35 });

  // ── 片名卡 ──
  const tIn = Qf(L.cues.title.start) - 0.25, tOut = Q(L.cues.title.end) + 0.05;
  sfx('riser', tIn - 1.2, { g: 0.6 });
  const card = h('div', 'titlecard', root); px(card, 0, 0, 1920, VH);
  const big = txt(card, '', '192<span>秒</span>', 120, 210);
  css(big, { font: '800 230px/0.95 "Mono"', letterSpacing: '-.1em', color: 'var(--ac)' });
  css(big.firstElementChild, { font: '800 64px "Sans SC"', letterSpacing: '0', marginLeft: '36px' });
  const h1 = txt(card, '', '了解虚拟机', 124, 470); css(h1, { font: '900 112px "Sans SC"', letterSpacing: '-.04em' });
  const sub = txt(card, 't-b muted', '第一类、第二类与进程虚拟机', 128, 660);
  [big, h1, sub].forEach((e) => { e.dataset.overlapOk = '1'; });
  // 右边一摞机柜：从硬件往上一层层插好
  const rx = 1110, rw = 690;
  const rk = [
    machine(card, rx, 744, rw, { h: 110, labels: false }).el,
    board(card, { x: rx, y: 636, w: rw, h: 88, name: '虚拟机监控器', sub: 'Hypervisor', kind: 'mon' }),
    vhwBar(card, rx, 528, rw, 88).el,
    board(card, { x: rx, y: 420, w: rw, h: 88, name: nm('linux', 'Linux'), sub: '客体系统', kind: 'guest' }),
  ];
  const gb = board(card, { x: rx, y: 312, w: 420, h: 88, name: nm('java', 'JVM'), sub: '进程虚拟机', kind: 'mon' });
  wipeIn(card, tIn, 'l', 0.45); sfx('whoosh', tIn, { g: 0.8 });
  fadeIn(big, tIn + 0.3, { x: -60, y: 0, d: 0.5 }); sfx('pop', tIn + 0.3, { g: 0.6, p: -0.4 });
  dropIn(h1, tIn + 0.55, { y: -30 }); sfx('thud', tIn + 0.55);
  fadeIn(sub, tIn + 0.3);
  rk.forEach((b, i) => dropIn(b, tIn + 0.5 + i * 0.2, { y: -50 }));
  dropIn(gb, tIn + 1.3, { y: -50 });
  [0, 1, 2, 3].forEach((i) => sfx('tick', tIn + 0.5 + i * 0.2, { g: 0.5, p: 0.5 })); sfx('pop', tIn + 1.3, { g: 0.6, p: 0.5 });
  // 一次请求从 JVM 一层层往下，走到硬件：每经过一层，那一层亮一下（全片讲的就是这几层）
  [gb, ...rk.slice().reverse()].forEach((b, i) => {
    const bb = { x: parseFloat(b.style.left), y: parseFloat(b.style.top), w: parseFloat(b.style.width), h: parseFloat(b.style.height) };
    flash(card, bb.x, bb.y, bb.w, bb.h, 'var(--amber)', tIn + 1.9 + i * 0.32, 0.6, 0.8, b);
    sfx('tick', tIn + 1.9 + i * 0.32, { g: 0.35 + 0.05 * i, p: 0.5 });
  });
  A(card).at(tOut, { cl: 0 }, 0.45, 'io3');           // 收走：向左刷回去，露出开头那两块面板
  // 片名卡盖满之后，钩子上的标签和问号撤掉；两块面板先藏起来，片名卡收走前一刻再放回原处
  [tagL, tagR, qm].forEach((e) => A(e).at(tIn + 0.5, { o: 0 }, 0.01));
  A(desk).at(tIn + 0.5, { o: 0 }, 0.01).at(tOut - 0.02, { o: 1 }, 0.01);
  A(term).at(tIn + 0.5, { o: 0 }, 0.01);

  // ── 先看第一个：片名卡收走后只剩 Windows 桌面（终端留给 JVM 那一场），它亮一下 ──
  const t4 = Q(T('o4', '第一个')) - 0.1;
  const deskRing = h('div', 'blk', world); px(deskRing, 120 + 12 - 8, 192, 756, 576); css(deskRing, { border: '4px solid var(--ac)' });
  deskRing.dataset.name = '第一个';
  fadeIn(deskRing, t4 + 0.1, { y: 0, d: 0.3 }); sfx('tick', t4 + 0.1, { g: 0.6, p: -0.4 });

  // ── 把这台电脑拆开：大桌面往左上角收成一块小屏幕，下面拉出这台电脑的两层——Windows 和它下面的硬件 ──
  const P = buildPC(world);
  const { M, winB, wst, linux, vb, vframe, vst, vtag, ctag, g1, g2, slot } = P;
  const tSplit = Q(T('o4', '拆开')) - 0.15;
  fadeOut(deskRing, tSplit - 0.05, { d: 0.2 });
  // 大桌面边缩边淡，字缩小之前就已经看不见；小屏幕在左上角接上
  A(desk).at(tSplit, { x: -60, y: -230, s: 0.6 }, 0.6, 'io3').at(tSplit, { o: 0 }, 0.22, 'lin');
  const mini = h('div', 'panel', world); px(mini, RACK.x, 136, 520, 300); mini.dataset.name = '这台电脑的屏幕';
  h('div', 'hd', mini, `<span>${lg('windows', 38, 5)}Windows</span><span>桌面</span>`);
  const mwin = h('div', 'panel', mini); px(mwin, 40, 80, 400, 184); css(mwin, { borderColor: 'var(--guest)', background: 'var(--base)' });
  h('div', 'hd', mwin, `<span>${lg('vmws', 38, 4)}VMware Workstation</span>`);
  css(txt(mwin, 't-3 withlg', lg('linux', 72, 6) + 'Linux', 24, 78), { gap: '16px' });
  fadeIn(mini, tSplit + 0.3, { y: 0, d: 0.4 });
  sfx('whoosh', tSplit, { g: 0.5, p: -0.3 });
  A(M.el).from({ o: 0, y: 60 }).at(tSplit + 0.25, { o: 1, y: 0 }, 0.5, 'out3');
  A(winB).from({ o: 0, y: 40 }).at(tSplit + 0.45, { o: 1, y: 0 }, 0.5, 'out3');
  sfx('thud', tSplit + 0.5, { g: 0.6 }); sfx('thud', tSplit + 0.7, { g: 0.5, p: 0.2 });
  // 投影线：屏幕下沿的两角连到 Windows 那一层的两角——这两层就是这块屏幕后面的东西
  const ovP = overlay(world);
  const pj = [`M${RACK.x},${136 + 300} L${RACK.x},${RACK.monY}`, `M${RACK.x + 520},${136 + 300} L${RACK.x + RACK.w},${RACK.monY}`]
    .map((d) => wire(ovP, d, 'steel', { w: 2, dashed: '8 8' }));
  pj.forEach((p, i) => drawIn(p, tSplit + 0.75 + i * 0.1, 0.45));
  pj.forEach((p) => A(p).at(Q(T('o6')) - 0.3, { o: 0 }, 0.4));

  // ── 平时，Windows 直接管着处理器、内存和磁盘：它连上哪样器件，哪样就涂成它的颜色（灰） ──
  const tWn = Q(T('o5', 'Windows')) - 0.1;
  flash(world, RACK.x, RACK.monY, RACK.w, 96, 'var(--steel)', tWn, 0.45, 1.0, winB);
  ['处理器', '内存', '磁盘'].forEach((wd, i) => {
    const tw = Qf(T('o5', wd)) - 0.1;
    drawIn(wst[i], tw, 0.25); sfx('tick', tw, { g: 0.6, p: -0.2 + 0.2 * i });
    if (i === 0) M.cpu.paint(tw + 0.2, 'muted');
    if (i === 1) { M.ram.paint(rng(0, 12), tw + 0.2, 'muted', { st: 0.03 }); sfx('blip', tw + 0.2, { g: 0.4, p: 0 }); }
    if (i === 2) { M.disk.paint(rng(0, 8), tw + 0.2, 'muted', { st: 0.04 }); sfx('drive', tw + 0.2, { g: 0.4, p: 0.4 }); }
  });

  // ── Linux 也是操作系统，也要直接管这些硬件：它从上面伸下三根线，越过 Windows，抓住同样的三样器件 ──
  const tL = Q(T('o6')) - 0.1;
  dropIn(linux, tL); sfx('thud', tL, { p: 0.4 });
  flash(world, RACK.pcX + 12, RACK.pcY + 12, RACK.vmW - 24, 96, 'var(--guest)', Q(T('o6', '操作系统')) - 0.1, 0.55, 0.9, linux);
  const ovL = overlay(world);
  const lx = [RACK.pcX + 122, RACK.pcX + 292, RACK.pcX + 462];
  const tGrab = Q(T('o6', '直接管')) - 0.1;
  const lw = ['CPU', '内存', '磁盘'].map((k, i) => {
    const [cx, cy] = M.top(k), ex = cx - 16;
    const p = wire(ovL, `M${lx[i]},${RACK.pcY + 108} C${lx[i]},${RACK.pcY + 300} ${ex},${cy - 170} ${ex},${cy}`, 'guest', { w: 4 });
    drawIn(p, tGrab + i * 0.12, 0.45);
    return p;
  });
  sfx('tick', tGrab, { g: 0.6, p: 0.3 });
  // 两边都当这些格子是自己的：从另一头开始，格子一格格变成琥珀色（冲突）
  const tC = Q(T('o6', '这些硬件')) + 0.1;
  M.cpu.paint(tC, 'amber');
  M.ram.paint(rng(0, 12).reverse(), tC, 'amber', { st: 0.035 });
  M.disk.paint(rng(0, 8).reverse(), tC + 0.1, 'amber', { st: 0.04 });
  sfx('error', tC, { g: 0.8 });
  flash(world, RACK.x, RACK.hwY, RACK.w, 150, 'var(--amber)', tC, 0.3, 0.8, M.el);

  // ── 可硬件只有一套，两个系统怎么同时管？框出这一套硬件，打个问号 ──
  const hwRing = h('div', 'blk', world); px(hwRing, RACK.x - 6, RACK.hwY - 6, RACK.w + 12, M.h + 12); css(hwRing, { border: '4px solid var(--steel)' });
  hwRing.dataset.name = '一套硬件';
  const tOne = Q(T('o7', '一套')) - 0.1;
  fadeIn(hwRing, tOne, { y: 0, d: 0.3 }); sfx('tick', tOne, { g: 0.6 });
  flash(world, RACK.x, RACK.hwY, RACK.w, M.h, 'var(--steel)', tOne, 0.35, 1.0, M.el);
  const qm2 = txt(world, 'qmark', '?', 880, 380); qm2.style.fontSize = '120px';
  const tQ2 = Q(T('o7', '同时管')) - 0.1;
  popIn(qm2, tQ2, 0.4); sfx('pop', tQ2, { g: 0.7 });
  flash(world, RACK.x, RACK.monY, RACK.w, RACK.hwY + 150 - RACK.monY, 'var(--amber)', tQ2, 0.35, 0.9, M.el);

  // ── 办法：用软件给 Linux 造一台虚拟的电脑。Linux 的线从真硬件上收回，硬件又全归 Windows；Linux 改连虚线画的那三样 ──
  const tV = Qf(T('o8', '软件')) - 0.1;
  lw.forEach((p) => fadeOut(p, tV - 0.4, { d: 0.3 }));
  [qm2, hwRing].forEach((e) => fadeOut(e, tV - 0.4, { d: 0.3 }));
  M.cpu.paint(tV - 0.25, 'muted');
  M.ram.paint(rng(0, 12), tV - 0.25, 'muted', { st: 0.03 });
  M.disk.paint(rng(0, 8), tV - 0.2, 'muted', { st: 0.03 });
  wipeIn(vb.el, tV, 'l', 0.5); sfx('whoosh', tV, { g: 0.5, p: 0.3 });
  flash(world, RACK.pcX + 12, RACK.pcY + 12, RACK.vmW - 24, 96, 'var(--guest)', Q(T('o8', 'Linux')) - 0.1, 0.5, 0.9, linux);
  const tF = Q(T('o8', '虚拟的电脑'));
  wipeIn(vframe, tF, 't', 0.4); sfx('pop', tF, { p: 0.3 });
  flash(world, RACK.pcX, RACK.pcY, RACK.vmW, 202, 'var(--guest)', tF + 0.2, 0.3, 1.0, vframe);
  vst.forEach((p, i) => drawIn(p, tF + 0.1 + i * 0.08, 0.2));
  vb.cpu.paint(tF + 0.3, 'guest');
  vb.ram.paint(rng(0, 6), tF + 0.36, 'guest', { st: 0.05 });
  vb.disk.paint(rng(0, 6), tF + 0.44, 'guest', { st: 0.05 });
  sfx('blip', tF + 0.4, { g: 0.4, p: 0.3 });
  // 屏幕上那扇 VMware 窗口，就是这台虚拟的电脑：窗口亮一下，一根虚线连过去
  flash(mini, 40, 80, 400, 184, 'var(--guest)', tF + 0.2, 0.45, 1.0, mwin);
  const ovK = overlay(world);
  const wx1 = RACK.x + 2 + 40 + 400, wcy = 136 + 2 + 80 + 92;
  const link = wire(ovK, `M${wx1 + 6},${wcy} C${wx1 + 200},${wcy} ${RACK.pcX - 200},${RACK.pcY + 101} ${RACK.pcX - 6},${RACK.pcY + 101}`, 'guest', { w: 3, dashed: '9 7' });
  drawIn(link, tF + 0.45, 0.5); sfx('tick', tF + 0.5, { g: 0.5, p: 0 });

  // ── 这台虚拟的电脑，叫系统虚拟机：屏幕上那扇窗口沿着虚线飞进这台虚拟机，屏幕收起 ──
  const tFly = Q(T('o9')) - 0.1;
  const wcx = RACK.x + 2 + 40 + 200;
  A(mwin).at(tFly, { x: RACK.pcX + RACK.vmW / 2 - wcx, y: RACK.pcY + 101 - wcy }, 0.6, 'in3').at(tFly + 0.3, { o: 0 }, 0.3, 'lin');
  A(mini).at(tFly + 0.2, { o: 0 }, 0.4);
  A(link).at(tFly + 0.3, { o: 0 }, 0.3);
  sfx('whoosh', tFly, { g: 0.45, p: 0.3 }); sfx('thud', tFly + 0.6, { g: 0.5, p: 0.4 });
  flash(world, RACK.pcX, RACK.pcY, RACK.vmW, 202, 'var(--guest)', tFly + 0.55, 0.35, 0.8, vframe);
  const vmRing = h('div', 'blk', world); px(vmRing, RACK.pcX - 8, RACK.pcY - 8, RACK.vmW + 16, 218); css(vmRing, { border: '4px solid var(--guest)' });
  vmRing.dataset.name = '这台虚拟的电脑';
  const tVm = Q(T('o9', '虚拟的电脑')) - 0.1;
  fadeIn(vmRing, Math.max(tVm, tFly + 0.7), { y: 0, d: 0.3 });
  fadeOut(vmRing, Q(T('o9', '系统虚拟机')) + 0.4, { d: 0.35 });
  const tS = Q(T('o9', '系统虚拟机')) - 0.1;
  popIn(vtag, tS); sfx('chime', tS, { g: 0.7, p: 0.3 });
  fadeIn(g2, tS + 0.15, { x: -16, y: 0 });

  // ── 平时说虚拟机，多半就是指它：「系统虚拟机」旁边贴上「平时说的虚拟机」，整台再亮一下 ──
  const tCm = Q(T('o10', '虚拟机')) - 0.1;
  popIn(ctag, tCm); sfx('pop', tCm, { g: 0.7, p: 0.3 });
  flash(world, RACK.pcX, RACK.pcY, RACK.vmW, 202, 'var(--ac)', Q(T('o10', '指它')) - 0.15, 0.3, 0.9, vframe);
  sfx('tick', Q(T('o10', '指它')) - 0.15, { g: 0.5, p: 0.3 });

  // ── 装在里面的 Linux，叫客体系统 ──
  flash(world, RACK.pcX + 12, RACK.pcY + 120, RACK.vmW - 24, 70, 'var(--guest)', Q(T('o11', '里面')) - 0.1, 0.45, 0.8, vb.el);   // 装在「里面」：先亮这台虚拟机自己的硬件
  const lxRing = h('div', 'blk', world); px(lxRing, RACK.pcX + 6, RACK.pcY + 6, RACK.vmW - 12, 108); css(lxRing, { border: '4px solid var(--guest)' });
  lxRing.dataset.name = '这里的 Linux';
  const tLx = Q(T('o11', 'Linux')) - 0.1;
  fadeIn(lxRing, tLx, { y: 0, d: 0.3 }); sfx('tick', tLx, { g: 0.5, p: 0.3 });
  flash(world, RACK.pcX + 12, RACK.pcY + 12, RACK.vmW - 24, 96, 'var(--guest)', tLx, 0.55, 0.9, linux);
  fadeOut(lxRing, Tend('o11') + 0.2, { d: 0.3 });
  const tG = Q(T('o11', '客体系统')) - 0.1;
  keyed(linux).at(tG, { html: `<b>${nm('linux', 'Linux')}</b><span>客体系统</span>` });
  flash(world, RACK.pcX + 12, RACK.pcY + 12, RACK.vmW - 24, 96, 'var(--guest)', tG, 0.45, 0.8, linux);
  fadeIn(g1, tG, { x: -16, y: 0 }); sfx('tick', tG, { p: 0.3 });
  // 虚拟机和 Windows 之间那一排空着：虚线画的三样，和真的三样之间什么都没连。下一场 VMware Workstation 插进这里
  // 闪一下就退回去：开场最后一帧（也是 type2 的第一帧）上只剩虚线框
  const tSlot = Q(Tend('o11')) - 0.4;
  fadeIn(slot, tSlot, { y: 0, d: 0.45 });
  flash(world, RACK.pcX + 12, RACK.rowY, RACK.vmW - 24, 96, 'var(--amber)', tSlot + 0.3, 0.3, 0.5, slot);
  sfx('pop', tSlot + 0.3, { g: 0.5, p: 0.3 });
});

// 这台电脑的剖面：硬件、Windows、右上角的虚拟机卡。open 拿它做动画，type2 开头原样再建一份（静止、全部在场），两场在交界处逐像素相同
function buildPC(world, guestSub = '操作系统') {
  const ov = overlay(world);
  const M = machine(world, RACK.x, RACK.hwY, RACK.w);
  // Windows 那一层右边先空着（「宿主系统」在第二类里写上），Linux 伸下来的线从它中间越过
  const winB = board(world, { x: RACK.x, y: RACK.monY, w: RACK.w, h: 96, name: nm('windows', 'Windows', 44), sub: ' ', kind: 'os', col: true });
  const wst = ['CPU', '内存', '磁盘'].map((k) => { const [cx, cy] = M.top(k); return wire(ov, `M${cx + 16},${RACK.monY + 96} L${cx + 16},${cy}`, 'muted', { w: 4 }); });
  const linux = board(world, { x: RACK.pcX + 12, y: RACK.pcY + 12, w: RACK.vmW - 24, h: 96, name: nm('linux', 'Linux'), sub: guestSub, kind: 'guest' });
  const vb = vhwBar(world, RACK.pcX + 12, RACK.pcY + 120, RACK.vmW - 24, 70);
  const vframe = h('div', 'vmframe', world); px(vframe, RACK.pcX, RACK.pcY, RACK.vmW, 202);
  vframe.dataset.name = '虚拟机 Linux';
  const vst = ['vCPU', '内存', '磁盘'].map((k) => { const [x, y] = vb.top(k); return wire(ov, `M${x},${RACK.pcY + 108} L${x},${y}`, 'guest', { w: 4 }); });
  const vtag = tag(world, '系统虚拟机', RACK.pcX, RACK.pcY - 44);
  // 平时说的「虚拟机」就是这一种：贴在「系统虚拟机」右边（open 讲到时弹出，type2 开头收走）
  const ctag = tag(world, '平时说的「虚拟机」', RACK.pcX + 176, RACK.pcY - 44, 'dark');
  const g2 = gloss(world, '系统虚拟机', '<b>系统虚拟机</b>：软件造出的一整台电脑，能装操作系统', RACK.x, 236, 740);
  const g1 = gloss(world, '客体系统', '<b>客体系统</b>（guest）：装在虚拟机里的操作系统', RACK.x, 392, 740);
  const slot = h('div', 'blk', world); px(slot, RACK.pcX + 12, RACK.rowY, RACK.vmW - 24, 96); css(slot, { border: '2px dashed var(--line)' });
  slot.dataset.name = '空档';
  return { ov, M, winB, wst, linux, vb, vframe, vst, vtag, ctag, g1, g2, slot };
}
// open 结尾时器件上的颜色：真硬件归 Windows，虚拟硬件归 Linux。type2 在开场之前涂好，开场那一帧就是这个样子
function paintPCEnd(P, t) {
  const o = { st: 0, d: 0.001 };
  P.M.cpu.paint(t, 'muted', 0.001); P.M.ram.paint(rng(0, 12), t, 'muted', o); P.M.disk.paint(rng(0, 8), t, 'muted', o);
  P.vb.cpu.paint(t, 'guest', 0.001); P.vb.ram.paint(rng(0, 6), t, 'guest', o); P.vb.disk.paint(rng(0, 6), t, 'guest', o);
}
