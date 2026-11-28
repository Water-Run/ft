/* SPDX-License-Identifier: GPL-3.0-or-later */
// 开场：两样都叫虚拟机 → 片名卡 → 操作系统要直接管硬件，两套系统抢一套硬件 → 给 Linux 造一台虚拟电脑。
// 结尾的版面与下一场 type1 的开头逐像素相同（config.js 的 TRANSITION 把两场直接接上），type1 在这里留出的空档里插进监控器。
const RACK = { x: 260, w: 1400, hwY: 760, vmX: 248, vmW: 584, vmY: 406, winX: 1100, winW: 560, osY: 418, monY: 636 };
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960, y: VH / 2, z: 1 }, []);

  // ── 钩子：左边 Windows 里开着一台 Linux 虚拟机，右边终端里跑着 JVM ──
  const desk = h('div', 'panel', world); px(desk, 120, 200, 740, 560);
  const deskHd = h('div', 'hd', desk, '<span>Windows</span><span class="mono">桌面</span>');
  const win = h('div', 'panel', desk); px(win, 70, 120, 596, 380); css(win, { borderColor: 'var(--guest)', background: 'var(--base)' });
  h('div', 'hd', win, '<span>虚拟机</span>');
  const lnx = txt(win, 't-2', 'Linux', 48, 120);
  const cur = txt(win, 'mono t-b muted', '$ <span class="cur"></span>', 52, 250);
  F((t) => { cur.lastChild.style.opacity = Math.floor(t * 2) % 2 ? 1 : 0; });
  const t1 = s.start + 0.1;
  wipeIn(desk, t1, 'l', 0.55); sfx('whoosh', t1, { g: 0.5, p: -0.4 });
  const tWin = Q(T('o1', '虚拟机')) - 0.1;
  popIn(win, tWin); sfx('pop', tWin, { p: -0.4 });
  fadeIn(lnx, Q(T('o1', 'Linux')) - 0.1, { x: -20, y: 0 }); fadeIn(cur, Q(T('o1', 'Linux')) + 0.1, { y: 0 }); sfx('tick', Q(T('o1', 'Linux')) - 0.1, { p: -0.4 });

  const term = h('div', 'panel', world); px(term, 1060, 200, 740, 560);
  h('div', 'hd', term, '<span>终端</span><span class="mono">Windows</span>');
  const cmd = txt(term, 'mono t-4', '', 40, 110);
  const tTerm = Q(T('o2')) - 0.25;
  wipeIn(term, tTerm, 'r', 0.5); sfx('whoosh', tTerm, { g: 0.45, p: 0.4 });
  typeText(cmd, '&gt; java Add', tTerm + 0.35, 22, { cursorUntil: T('o2', 'JVM') });
  const jvm = board(term, { x: 40, y: 220, w: 656, h: 120, name: 'JVM', sub: 'Java 虚拟机 · Java Virtual Machine', kind: 'mon', col: true });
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
  const tIn = Qf(L.cues.title.start) - 0.25, tOut = Q(L.cues.title.end) - 0.1;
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
    board(card, { x: rx, y: 420, w: rw, h: 88, name: 'Linux', sub: '客体系统', kind: 'guest' }),
  ];
  const gb = board(card, { x: rx, y: 312, w: 420, h: 88, name: 'JVM', sub: '进程虚拟机', kind: 'mon' });
  wipeIn(card, tIn, 'l', 0.45); sfx('whoosh', tIn, { g: 0.8 });
  fadeIn(big, tIn + 0.3, { x: -60, y: 0, d: 0.5 }); sfx('pop', tIn + 0.3, { g: 0.6, p: -0.4 });
  dropIn(h1, tIn + 0.55, { y: -30 }); sfx('thud', tIn + 0.55);
  fadeIn(sub, tIn + 0.45);
  rk.forEach((b, i) => dropIn(b, tIn + 0.5 + i * 0.2, { y: -50 }));
  dropIn(gb, tIn + 1.3, { y: -50 });
  [0, 1, 2, 3].forEach((i) => sfx('tick', tIn + 0.5 + i * 0.2, { g: 0.5, p: 0.5 })); sfx('pop', tIn + 1.3, { g: 0.6, p: 0.5 });
  // 一次请求从 JVM 一层层往下，走到硬件：每经过一层，那一层亮一下（全片讲的就是这几层）
  [gb, ...rk.slice().reverse()].forEach((b, i) => {
    const bb = { x: parseFloat(b.style.left), y: parseFloat(b.style.top), w: parseFloat(b.style.width), h: parseFloat(b.style.height) };
    flash(card, bb.x, bb.y, bb.w, bb.h, 'var(--amber)', tIn + 1.9 + i * 0.32, 0.6, 0.8, b);
    sfx('tick', tIn + 1.9 + i * 0.32, { g: 0.35 + 0.05 * i, p: 0.5 });
  });
  A(card).at(tOut, { cl: 0 }, 0.45, 'io3');           // 收走：向左刷回去，露出下面已经插好的硬件
  // 钩子的两块面板在片名卡盖满之后撤掉
  [desk, term, qm].forEach((e) => A(e).at(tIn + 0.5, { o: 0 }, 0.01));

  // ── 机柜：一套硬件，操作系统直接管它 ──
  // 管 = 连上之后，器件归它：芯片中间涂上它的颜色，内存一格格涂满，磁盘的扇区写上它的东西
  const R = buildOpenRack(world);
  const { ov, M, linux, winB, ww, vb, vframe, vw, g1, g2, vtag, gapMark } = R;
  wipeIn(M.el, tIn + 0.6, 'l', 0.01);
  // 片名卡收走、露出硬件：三样器件依次亮一下（先认识这台电脑有什么）
  [[M.cpu.cx, M.cpu.cy, M.cpu.S + 20, M.cpu.S + 20], [M.ram.cx, M.ram.cy, M.ram.W + 12, M.ram.H + 12], [M.disk.cx, M.disk.cy, M.disk.D + 12, M.disk.D + 12]].forEach(([cx, cy, w, hh], i) => {
    flash(world, cx - w / 2, cy - hh / 2, w, hh, 'var(--steel)', tOut + 0.55 + i * 0.3, 0.5, 0.8, M.el);
    sfx('tick', tOut + 0.55 + i * 0.3, { g: 0.4, p: -0.2 + 0.2 * i });
  });
  const tL = Q(T('o4')) - 0.1;
  dropIn(linux, tL); sfx('thud', tL, { p: -0.3 });
  gauge(tL, 'Linux', 0);
  flash(world, RACK.vmX + 12, RACK.osY, RACK.vmW - 24, 96, 'var(--guest)', Q(T('o4', '直接管')) - 0.1, 0.55, 1.0, linux);
  const lx = [RACK.vmX + 120, RACK.vmX + 292, RACK.vmX + 464];
  const words = [['CPU', '处理器'], ['内存', '内存'], ['磁盘', '磁盘']];
  const lw = words.map(([k, wd], i) => {
    const [cx, cy] = M.top(k), ex = cx - 16;
    const p = wire(ov, `M${lx[i]},${RACK.osY + 96} C${lx[i]},${RACK.osY + 200} ${ex},${cy - 110} ${ex},${cy}`, 'guest', { w: 4 });
    const tw = Qf(T('o4', wd)) - 0.1;
    drawIn(p, tw, 0.45); sfx('tick', tw, { g: 0.6, p: -0.2 + 0.2 * i });
    return [p, tw + 0.4];
  });
  M.cpu.paint(lw[0][1], 'guest');
  M.ram.paint(rng(0, 12), lw[1][1], 'guest', { st: 0.04 }); sfx('blip', lw[1][1], { g: 0.4, p: -0.4 });
  M.disk.paint(rng(0, 8), lw[2][1], 'guest', { st: 0.05 }); sfx('drive', lw[2][1], { g: 0.4, p: -0.4 });

  // 一台电脑只有一套硬件：把这套硬件框出来
  const hwRing = h('div', 'blk', world); px(hwRing, RACK.x - 6, RACK.hwY - 6, RACK.w + 12, M.h + 12); css(hwRing, { border: '4px solid var(--steel)' });
  hwRing.dataset.name = '一套硬件';
  const tOne = Q(T('o5', '一套')) - 0.1, tPc = Q(T('o5', '电脑')) - 0.1;
  fadeIn(hwRing, tPc, { y: 0, d: 0.3 }); sfx('tick', tPc, { g: 0.6 });
  flash(world, RACK.x, RACK.hwY, RACK.w, M.h, 'var(--steel)', tOne, 0.35, 1.0, M.el);
  fadeOut(hwRing, Q(T('o6')) - 0.2, { d: 0.35 });
  // 第二套系统也要管同一套硬件：它的线连到同样的三样器件上
  const tW = Q(T('o5', '两套')) - 0.1;
  dropIn(winB, tW); sfx('thud', tW, { p: 0.4 });
  ww.forEach((p, i) => drawIn(p, tW + 0.35 + i * 0.12, 0.4));
  sfx('tick', tW + 0.4, { g: 0.5, p: 0.3 });
  // 两边都当这些格子是自己的：从另一头开始，格子一格格变成琥珀色（冲突），每样器件上冒出问号
  const tC = Q(T('o5', '同时管')) - 0.1;
  M.cpu.paint(tC, 'amber');
  M.ram.paint(rng(0, 12).reverse(), tC, 'amber', { st: 0.035 });
  M.disk.paint(rng(0, 8).reverse(), tC + 0.1, 'amber', { st: 0.04 });
  const qs = ['CPU', '内存', '磁盘'].map((k, i) => {
    const [cx, cy] = M.top(k);
    const q = txt(world, 'qmark', '?', cx - 22, cy - 132); q.style.fontSize = '72px';
    popIn(q, tC + 0.15 + i * 0.08);
    return q;
  });
  sfx('error', tC, { g: 0.8 });

  // 办法：给 Linux 造一台虚拟电脑。Linux 的线从真硬件上拔下来，这套硬件只归 Windows；Linux 连到虚线画的那三样上
  const tV = Qf(T('o6', '软件')) - 0.1;
  lw.forEach(([p]) => fadeOut(p, tV - 0.4, { d: 0.3 }));
  qs.forEach((q) => fadeOut(q, tV - 0.4, { d: 0.3 }));
  M.cpu.paint(tV - 0.25, 'muted');
  M.ram.paint(rng(0, 12), tV - 0.25, 'muted', { st: 0.03 });
  M.disk.paint(rng(0, 8), tV - 0.2, 'muted', { st: 0.03 });
  wipeIn(vb.el, tV, 'l', 0.5); sfx('whoosh', tV, { g: 0.5, p: -0.3 });
  const tF = Q(T('o6', '虚拟电脑'));
  wipeIn(vframe, tF, 't', 0.4); sfx('pop', tF, { p: -0.3 });
  flash(world, RACK.vmX, RACK.vmY, RACK.vmW, 202, 'var(--guest)', tF + 0.2, 0.3, 1.0, vframe);
  const tUse = Q(T('o6', '给')) - 0.05;
  vw.forEach((p, i) => drawIn(p, tUse + i * 0.08, 0.25));
  vb.cpu.paint(tUse + 0.3, 'guest');
  vb.ram.paint(rng(0, 6), tUse + 0.36, 'guest', { st: 0.05 });
  vb.disk.paint(rng(0, 6), tUse + 0.44, 'guest', { st: 0.05 });
  sfx('tick', tUse, { g: 0.6, p: -0.3 }); sfx('blip', tUse + 0.4, { g: 0.4, p: 0.2 });
  // 虚拟硬件和真硬件之间空着：真硬件谁来分，留到下一场
  gauge(tV + 0.3, 'Linux 客体', null);

  // 客体系统、系统虚拟机：注解贴在虚拟机卡上方
  // 这里的 Linux：圈出它；这台虚拟的电脑：圈出整台虚拟机
  const lxRing = h('div', 'blk', world); px(lxRing, RACK.vmX + 6, RACK.osY - 6, RACK.vmW - 12, 108); css(lxRing, { border: '4px solid var(--guest)' });
  lxRing.dataset.name = '这里的 Linux';
  const tLx = Q(T('o7', 'Linux')) - 0.1;
  fadeIn(lxRing, tLx, { y: 0, d: 0.3 }); sfx('tick', tLx, { g: 0.5, p: -0.3 });
  const lxFlash = h('div', 'blk', world); px(lxFlash, RACK.vmX + 12, RACK.osY, RACK.vmW - 24, 96); css(lxFlash, { background: 'var(--guest)' }); lxFlash.dataset.name = '这里的 Linux 亮起';
  A(lxFlash).from({ o: 0 }).at(tLx, { o: 0.55 }, 0.25).at(tLx + 0.35, { o: 0 }, 0.9);
  fadeOut(lxRing, Q(T('o8')) - 0.1, { d: 0.3 });
  const vmRing = h('div', 'blk', world); px(vmRing, RACK.vmX - 8, RACK.vmY - 8, RACK.vmW + 16, 218); css(vmRing, { border: '4px solid var(--guest)' });
  vmRing.dataset.name = '这台虚拟的电脑';
  const tVm = Q(T('o8', '虚拟的电脑')) - 0.15;
  fadeIn(vmRing, tVm, { y: 0, d: 0.3 }); sfx('tick', tVm, { g: 0.5, p: -0.3 });
  fadeOut(vmRing, Q(T('o8', '系统虚拟机')) + 0.3, { d: 0.35 });
  const tG = Q(T('o7', '客体'));
  keyed(linux).at(tG, { html: '<b>Linux</b><span>客体系统</span>' });
  fadeIn(g1, tG, { x: -16, y: 0 }); sfx('tick', tG, { p: -0.3 });
  const tS = Q(T('o8', '系统虚拟机')) - 0.1;
  popIn(vtag, tS); sfx('chime', tS, { g: 0.7, p: -0.3 });
  fadeIn(g2, tS + 0.15, { x: -16, y: 0 });
  // 让出来的空档：虚拟硬件下面、真硬件上面。虚线画的三样，和真的三样之间什么都没连
  fadeIn(gapMark, tS + 0.6, { y: 0, d: 0.5 });
  popIn(R.gapQ, tS + 1.2); sfx('pop', tS + 1.2, { g: 0.6, p: -0.3 });
  flash(world, RACK.vmX + 12, RACK.monY, RACK.vmW - 24, 96, 'var(--amber)', tS + 1.6, 0.3, 0.9, gapMark);
});

// 开场结尾的机柜。open 拿它做动画，type1 开头原样再建一份（静止、全部在场），两场在交界处逐像素相同
function buildOpenRack(world, guestSub = '操作系统') {
  const ov = overlay(world);
  const M = machine(world, RACK.x, RACK.hwY, RACK.w);
  const linux = board(world, { x: RACK.vmX + 12, y: RACK.osY, w: RACK.vmW - 24, h: 96, name: 'Linux', sub: guestSub, kind: 'guest' });
  const winB = board(world, { x: RACK.winX, y: RACK.osY, w: RACK.winW, h: 96, name: 'Windows', sub: '操作系统', kind: 'os' });
  const wx = [RACK.winX + 120, RACK.winX + 292, RACK.winX + 440];
  const ww = ['CPU', '内存', '磁盘'].map((k, i) => {
    const [cx, cy] = M.top(k), ex = cx + 16;
    return wire(ov, `M${wx[i]},${RACK.osY + 96} C${wx[i]},${RACK.osY + 200} ${ex},${cy - 110} ${ex},${cy}`, 'muted', { w: 4 });
  });
  const vb = vhwBar(world, RACK.vmX + 12, RACK.vmY + 120, RACK.vmW - 24, 70);
  const vframe = h('div', 'vmframe', world); px(vframe, RACK.vmX, RACK.vmY, RACK.vmW, 202);
  vframe.dataset.name = '虚拟机 Linux';
  const vw = ['vCPU', '内存', '磁盘'].map((k) => { const [x, y] = vb.top(k); return wire(ov, `M${x},${RACK.osY + 96} L${x},${y}`, 'guest', { w: 4 }); });
  const g1 = gloss(world, '客体系统', '<b>客体系统</b>（guest）：装在虚拟机里的操作系统', RACK.vmX, 250, 820);
  const g2 = gloss(world, '系统虚拟机', '<b>系统虚拟机</b>：软件造出的一整台电脑，能装操作系统', RACK.vmX, 126, 820);
  const vtag = tag(world, '系统虚拟机', RACK.vmX, RACK.vmY - 44);
  const gapMark = h('div', 'blk', world); px(gapMark, RACK.vmX + 12, RACK.monY, RACK.vmW - 24, 96); css(gapMark, { border: '2px dashed var(--line)' });
  gapMark.dataset.name = '空档';
  const gapQ = txt(world, 'qmark', '?', RACK.vmX + RACK.vmW / 2 - 28, RACK.monY + 2); gapQ.style.fontSize = '84px';
  return { ov, M, linux, winB, ww, vb, vframe, vw, g1, g2, vtag, gapMark, gapQ };
}
// open 结尾时器件上的颜色：真硬件归 Windows，虚拟硬件归 Linux。type1 在开场之前涂好，开场那一帧就是这个样子
function paintOpenEnd(R, t) {
  const o = { st: 0, d: 0.001 };
  R.M.cpu.paint(t, 'muted', 0.001); R.M.ram.paint(rng(0, 12), t, 'muted', o); R.M.disk.paint(rng(0, 8), t, 'muted', o);
  R.vb.cpu.paint(t, 'guest', 0.001); R.vb.ram.paint(rng(0, 6), t, 'guest', o); R.vb.disk.paint(rng(0, 6), t, 'guest', o);
}
