/* SPDX-License-Identifier: GPL-3.0-or-later */
// 回答开头：开头那两个都叫虚拟机，其实差得很远。左边是开头那台电脑（硬件、Windows、VMware Workstation、上面一整台虚拟的电脑），
// 右边是 Windows 上的 JVM，它只是一个程序 → 看谁在用它：左边是操作系统在用（系统虚拟机，平时说的虚拟机），右边是一个程序在用（进程虚拟机）→
// 系统虚拟机按监控器的位置分成第一类（ESX，同类 Xen）、第二类（Workstation，同类 VirtualBox）→ Docker 容器两样都不是：不造虚拟电脑，程序被隔开，共用宿主系统的内核 →
// 套着用：硬件、Windows、VMware Workstation、Linux 客体、JVM 叠成一摞。
scene('compare', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const ov = overlay(world);
  const ring = (x, y, w, hh, color = 'var(--amber)', name = '圈出') => { const e = h('div', 'blk', world); px(e, x, y, w, hh); css(e, { border: `4px solid ${color}` }); e.dataset.name = name; return e; };
  const group = (name) => { const g = h('div', 'abs', world); px(g, 0, 0, 1920, VH); g.dataset.name = name; return g; };

  // ── 第一段：开头那两个并排。左边：Windows 上的 VMware Workstation，上面架着一整台虚拟的电脑；右边：Windows 上的 JVM ──
  const GY = 512 - 28 - 202;                                  // 左边那台虚拟机卡的顶
  const G = group('系统虚拟机');
  const gHw = machine(G, 120, RACK.hwY, 960);
  const gWin = board(G, { x: 120, y: RACK.monY, w: 960, h: 96, name: nm('windows', 'Windows'), sub: '宿主系统', kind: 'os' });
  const gMon = board(G, { x: 120, y: 512, w: 960, h: 96, name: nm('vmws', 'VMware Workstation'), sub: '监控器', kind: 'mon' });
  const gVm = vmCard(G, { x: 120, y: GY, w: 960, name: nm('linux', 'Linux'), sub: '客体系统' });
  const P = group('进程虚拟机');
  const PX = 1200, PW = 600;
  const pHw = machine(P, PX, RACK.hwY, PW, { labels: false });
  const pOs = board(P, { x: PX, y: RACK.monY, w: PW, h: 96, name: nm('windows', 'Windows'), sub: '操作系统', kind: 'os' });
  const pJvm = board(P, { x: PX, y: 512, w: PW, h: 96, name: nm('java', 'JVM'), sub: 'Java 虚拟机', kind: 'mon' });
  const pProg = board(world, { x: PX, y: 388, w: PW, h: 96, name: 'Java 程序', sub: 'Add', kind: 'app' });
  // 内存条上的颜色与前几场一致：Windows 与普通程序灰、监控器与 JVM 青柠、客体客体色。开场时就涂好
  const pre = (dev, idx, c) => dev.paint(idx, s.start, c, { st: 0, d: 0.01 });
  pre(gHw.ram, [0, 1, 2], 'muted'); pre(gHw.ram, [3, 4], 'ac'); pre(gHw.ram, [5, 6, 7, 8], 'guest'); pre(gHw.disk, [0, 1, 2, 3], 'muted'); gHw.cpu.paint(s.start, 'muted', 0.01);
  pre(gVm.vb.ram, rng(0, 6), 'guest'); pre(gVm.vb.disk, rng(0, 6), 'guest'); gVm.vb.cpu.paint(s.start, 'guest', 0.01);
  pre(pHw.ram, [0, 1], 'muted'); pre(pHw.ram, [2, 3], 'ac'); pHw.cpu.paint(s.start, 'muted', 0.01);
  const t1 = s.start + 0.2;
  fadeIn(G, t1, { y: 40, d: 0.5 }); sfx('thud', t1 + 0.2, { g: 0.6, p: -0.4 });
  fadeIn(P, t1 + 0.25, { y: 40, d: 0.5 }); sfx('thud', t1 + 0.45, { g: 0.6, p: 0.5 });
  // 都叫虚拟机：两边各贴一张「叫虚拟机」（和开场钩子里一样）；其实差得很远：中间一个大大的「≠」（开场是「=?」）
  const nL = tag(world, '叫虚拟机', 120, GY - 44, 'amber'), nR = tag(world, '也叫虚拟机', PX, 512 - 44, 'amber');
  const tBoth = Q(T('c1', '都叫')) - 0.1;
  popIn(nL, tBoth); popIn(nR, tBoth + 0.2); sfx('tick', tBoth, { g: 0.6, p: -0.4 }); sfx('tick', tBoth + 0.2, { g: 0.6, p: 0.5 });
  const ne = txt(world, 'qmark', '≠', 1094, 470); css(ne, { fontSize: '150px' });
  const tNe = Q(T('c1', '差得很远')) - 0.1;
  popIn(ne, tNe, 0.4); sfx('thud', tNe);
  fadeOut(ne, Q(T('c4')) - 0.15, { d: 0.3 });
  // 一个是一整台虚拟的电脑：圈出左边那台虚拟机（操作系统连同它的虚拟硬件），贴上「平时说的虚拟机」（先认熟悉的说法，名字下一句再给）；
  // 一个只是一个程序：圈出右边那块 JVM，板上右边的小字换成「只是一个程序」。两处都不复述字幕
  const tWhole = Q(T('c2', '一整台')) - 0.1, tJust = Q(T('c2', '只是')) - 0.1;
  const rW = ring(120 - 8, GY - 8, 976, 218, 'var(--guest)', '一整台虚拟的电脑'), rJ0 = ring(PX - 8, 512 - 8, PW + 16, 112, 'var(--amber)', '只是一个程序');
  const comTag = tag(world, '平时说的「虚拟机」', 120, GY - 44, 'dark');
  [nL, nR].forEach((e) => fadeOut(e, tWhole - 0.2, { d: 0.2 }));
  fadeIn(rW, tWhole, { y: 0, d: 0.3 }); popIn(comTag, tWhole + 0.05); sfx('pop', tWhole, { p: -0.4 });
  flash(world, 120, GY, 960, 202, 'var(--guest)', tWhole + 0.1, 0.35, 1.0, gVm.frame);
  const pjSub = pJvm.querySelector(':scope > span');
  fadeIn(rJ0, tJust, { y: 0, d: 0.3 }); keyed(pjSub).at(tJust, { html: '只是一个程序' }); sfx('pop', tJust, { p: 0.5 });
  flash(world, PX, 512, PW, 96, 'var(--amber)', tJust + 0.1, 0.4, 1.0, pJvm);
  // 看谁在用它：右边 JVM 上落下一个 Java 程序；圈出两边最上面那一层
  const tWho = Q(T('c3', '谁在用')) - 0.1;
  [rW, rJ0].forEach((e) => fadeOut(e, tWho - 0.35, { d: 0.25 }));
  A(pProg).from({ o: 0, y: -60 }).at(tWho - 0.1, { o: 1 }, 0.2, 'out3').at(tWho - 0.1, { y: 0 }, 0.45, 'back');
  const rG = ring(120 + 6, GY + 6, 960 - 12, 108, 'var(--amber)', '用户 操作系统'), rP = ring(PX - 6, 388 - 6, PW + 12, 108, 'var(--amber)', '用户 程序');
  const uG = tag(world, '在用它的：操作系统', 120 + 960 - 300, GY - 44, 'amber'), uP = tag(world, '在用它的：一个程序', PX + PW - 286, 388 - 44, 'amber');
  popIn(rG, tWho + 0.1); popIn(uG, tWho + 0.2); sfx('pop', tWho + 0.1, { p: -0.4 });
  popIn(rP, tWho + 0.4); popIn(uP, tWho + 0.5); sfx('pop', tWho + 0.4, { p: 0.5 });
  // 操作系统用的，是系统虚拟机：左边那台虚拟机里的 Linux 亮一下；名字贴在「平时说的虚拟机」右边
  flash(world, 120 + 12, GY + 12, 960 - 24, 96, 'var(--guest)', Q(T('c3', '操作系统')) - 0.1, 0.5, 1.0, gVm.frame);
  const tSys = Q(T('c3', '系统虚拟机')) - 0.1;
  const sysTag = tag(world, '系统虚拟机', 120 + 284, GY - 44);
  popIn(sysTag, tSys); sfx('chime', tSys, { g: 0.6, p: -0.4 });

  // ── 第二段：系统虚拟机再按监控器的位置分两类 ──
  [G, rG, uG, sysTag, comTag].forEach((e) => fadeOut(e, Q(T('c4', '裸金属')) - 0.6, { y: 30, d: 0.35 }));
  const Ar = group('第一类'), Br = group('第二类');
  const aHw = machine(Ar, 120, RACK.hwY, 450, { name: '裸金属', labels: false });
  const aMon = board(Ar, { x: 120, y: RACK.monY, w: 450, h: 96, name: nm('vmware', 'ESX', 38), sub: '监控器', kind: 'mon', sm: true });
  const aVm = vmCard(Ar, { x: 120, y: RACK.vmY, w: 450, name: nm('linux', 'Linux', 48), sub: '客体系统', labels: [], sm: true });
  const bHw = machine(Br, 630, RACK.hwY, 450, { labels: false });
  const bWin = board(Br, { x: 630, y: RACK.monY, w: 450, h: 96, name: nm('windows', 'Windows', 48), sub: '宿主系统', kind: 'os', sm: true });
  const bVb = board(Br, { x: 630, y: 512, w: 450, h: 96, name: nm('vmws', 'Workstation', 48), sub: '监控器', kind: 'mon', sm: true });
  const bVm = vmCard(Br, { x: 630, y: 512 - 28 - 202, w: 450, name: nm('linux', 'Linux', 48), sub: '客体系统', labels: [], sm: true });
  pre(aHw.ram, [0], 'ac'); pre(aHw.ram, [1, 2, 3], 'guest'); aHw.cpu.paint(s.start, 'guest', 0.01);
  pre(bHw.ram, [0, 1], 'muted'); pre(bHw.ram, [2], 'ac'); pre(bHw.ram, [3, 4], 'guest'); bHw.cpu.paint(s.start, 'muted', 0.01);
  const tA = Q(T('c4', '裸金属')) - 0.2, tB = Q(T('c4', '宿主系统')) - 0.2;
  fadeIn(Ar, tA - 0.15, { y: 30, d: 0.45 }); sfx('thud', tA, { g: 0.6, p: -0.6 });
  fadeIn(Br, tB - 0.3, { y: 30, d: 0.45 }); sfx('thud', tB - 0.15, { g: 0.6, p: -0.2 });
  const k1 = tag(world, '第一类', 120, RACK.vmY - 44), k2 = tag(world, '第二类', 630, 512 - 28 - 202 - 44);
  popIn(k1, Q(T('c4', '第一类')) - 0.1); sfx('tick', Q(T('c4', '第一类')) - 0.1, { p: -0.6 });
  popIn(k2, Q(T('c4', '第二类')) - 0.1); sfx('tick', Q(T('c4', '第二类')) - 0.1, { p: -0.2 });
  // 监控器那一层：左边压在裸金属上，右边压在宿主系统上（圈出监控器与它下面那一层）
  const mA = ring(120 - 6, RACK.monY - 6, 462, RACK.hwY + 150 - RACK.monY + 12, 'var(--ac)', '第一类 监控器位置'), mB = ring(630 - 6, 512 - 6, 462, 230, 'var(--ac)', '第二类 监控器位置');
  fadeIn(mA, tA, { y: 0, d: 0.3 }); fadeIn(mB, tB, { y: 0, d: 0.3 });
  // 各走一遍写盘：左边数据只经过 ESX 一层就落到磁盘，右边要经过 Workstation、Windows 两层。
  // 路线从客体底下竖着穿过各层（走在板名与右边小字之间的空当里，不压字），在最后一层与托板之间的缝里拐向磁盘
  const ovR = overlay(world), ovR2 = overlay(world), tOffR = Q(T('c6')) - 0.2;
  const recap = (xc, y0, layers, M, sec, t, after) => {
    const sc = M.disk.sectors[sec], yG = RACK.hwY - 14;
    const pts = [[xc, y0], [xc, yG], [sc.cx, yG], [sc.cx, sc.cy]];
    const dd = 'M' + pts.map((q) => q.join(',')).join(' L');
    const cas = wire(ovR, dd, 'acink', { w: 10 }); cas.setAttribute('stroke', C.acink);
    const tr = wire(ovR2, dd, 'amber', { w: 5 });
    const pk = pkt(world, xc, y0, 24);
    fadeIn(pk, t, { y: -10, d: 0.2 }); sfx('blip', t + 0.1, { g: 0.6, p: 0.2 });
    const tEnd = travel(pk, t + 0.15, pts, 520);
    [cas, tr].forEach((q) => { drawIn(q, t + 0.15, tEnd - t - 0.15); fadeOut(q, tOffR, { d: 0.35 }); });
    layers.forEach(([el, x, y, w, hh]) => flash(world, x, y, w, hh, 'var(--amber)', t + 0.15 + (y + hh / 2 - y0) / 520 - 0.1, 0.5, 0.8, el));
    A(pk).at(tEnd, { o: 0, s: 0.4 }, 0.2);
    M.disk.paint(sec, tEnd - 0.05, 'amber'); M.disk.paint(sec, tEnd + 0.9, after);
    sfx('drive', tEnd, { g: 0.6, p: 0.3 });
  };
  recap(446, RACK.vmY + 12 + 96, [[aMon, 120, RACK.monY, 450, 96]], aHw, 1, tA + 0.55, 'guest');
  recap(928, 512 - 28 - 202 + 12 + 96, [[bVb, 630, 512, 450, 96], [bWin, 630, RACK.monY, 450, 96]], bHw, 1, tB + 0.55, 'muted');
  // 别家的同类：开源的 Xen 是第一类，VirtualBox 是第二类
  const e1 = tag(world, `同类：${lg('xen', 36, 3)}Xen（开源）`, 120, RACK.vmY - 104, 'plain'), e2 = tag(world, `同类：${lg('vbox', 36, 3)}VirtualBox`, 630, 512 - 28 - 202 - 104, 'plain');
  const tE = Q(T('c5', 'Xen')) - 0.15, tWs = Q(T('c5', 'VirtualBox')) - 0.15;
  fadeIn(e1, tE, { y: 14 }); sfx('pop', tE, { g: 0.7, p: -0.6 });
  fadeIn(e2, tWs, { y: 14 }); sfx('pop', tWs, { g: 0.7, p: -0.2 });

  // ── 第三段：单个程序用的，是进程虚拟机 ──
  const tPV = Q(T('c6', '进程虚拟机')) - 0.1;
  keyed(pjSub).at(tPV, { html: '进程虚拟机' });
  const rJ = ring(PX - 6, 512 - 6, PW + 12, 108, 'var(--ac)', '进程虚拟机外框');
  popIn(rJ, tPV); sfx('chime', tPV, { g: 0.6, p: 0.6 });

  // ── 第四段：Docker 容器两样都不是 ──
  const tC6 = Q(T('c7')) - 0.15;
  [Ar, Br, P, pProg, rP, uP, k1, k2, mA, mB, e1, e2, rJ].forEach((e, i) => fadeOut(e, tC6 + (i % 3) * 0.04, { y: 30, d: 0.35 }));
  sfx('whoosh', tC6, { g: 0.5 });
  // 左：虚拟机。每台各带一套操作系统、自己的内核，下面是虚拟硬件
  const V = group('虚拟机对照');
  const vHw = machine(V, 140, RACK.hwY, 760);
  const vMon = board(V, { x: 140, y: RACK.monY, w: 760, h: 96, name: '监控器', sub: 'Hypervisor', kind: 'mon' });
  const vA = vmCard(V, { x: 140, y: RACK.vmY, w: 370, name: '客体 A', sub: '自带内核', labels: [], sm: true });
  const vB = vmCard(V, { x: 530, y: RACK.vmY, w: 370, name: '客体 B', sub: '自带内核', labels: [], sm: true });
  const hV = txt(V, 't-4', '虚拟机', 140, 300);
  pre(vHw.ram, [0], 'ac'); pre(vHw.ram, [1, 2], 'guest'); pre(vHw.ram, [3, 4], 'guest');
  // 右：容器。直接排在宿主系统上，没有虚拟硬件
  const Cn = group('容器对照');
  const CX = 1020, CW = 760;
  const cHw = machine(Cn, CX, RACK.hwY, CW);
  const cHost = board(Cn, { x: CX, y: RACK.monY, w: CW, h: 96, name: '宿主系统', kind: 'os' });
  const kern = chip(cHost, '内核', CW / 2 - 110, 18, 220, 56); kern.style.borderColor = 'var(--steel)';
  const cA = board(Cn, { x: CX, y: 512, w: 370, h: 96, name: '容器 A', sub: '程序本身', kind: 'app', sm: true, col: true });
  const cB = board(Cn, { x: CX + 390, y: 512, w: 370, h: 96, name: '容器 B', sub: '程序本身', kind: 'app', sm: true, col: true });
  const hC = txt(Cn, 't-4 withlg', lg('docker', 64, 12) + 'Docker 容器', CX, 288); css(hC, { gap: '24px' });   // Docker 的品牌规范要求符号四周留白，铭牌与文字都让开
  pre(cHw.ram, rng(0, 6), 'muted');
  fadeIn(V, tC6 + 0.35, { y: 40, d: 0.45 }); sfx('thud', tC6 + 0.55, { g: 0.6, p: -0.5 });
  fadeIn(Cn, Q(T('c7', 'Docker')) + 0.35, { y: 40, d: 0.45 }); sfx('thud', Q(T('c7', 'Docker')) + 0.55, { g: 0.6, p: 0.5 });
  // 它不造虚拟电脑：容器这边虚线画出一块「虚拟硬件」，划掉
  const tNo = Q(T('c7', '两样')) - 0.1;
  const ghost = board(world, { x: CX, y: 404, w: CW, h: 70, name: '虚拟电脑', kind: 'ghost', sm: true });
  const strike = h('div', 'blk', world); px(strike, CX - 10, 404 + 33, CW + 20, 5); css(strike, { background: 'var(--amber)' }); strike.dataset.name = '划掉';
  fadeIn(ghost, tNo, { y: -10, d: 0.25 });
  // 它不造的「虚拟电脑」，就是左边每台虚拟机下面那条虚拟硬件：两条一起亮起
  [vA, vB].forEach((v) => flash(world, parseFloat(v.frame.style.left) + 10, RACK.vmY + 120, 370 - 24, 70, 'var(--guest)', Q(T('c7', '虚拟电脑')) - 0.2, 0.55, 1.0, v.frame));
  const tStrike = Q(T('c7', '不造')) - 0.1;
  wipeIn(strike, tStrike, 'l', 0.35); sfx('error', tStrike, { g: 0.6, p: 0.5 });
  [ghost, strike].forEach((e) => fadeOut(e, Q(T('c8', '程序本身')) - 0.3, { y: -20, d: 0.35 }));
  // 容器里就是程序本身，只是被隔开：三道墙；共用宿主系统的内核：两条线汇到同一块内核上
  const tProg = Q(T('c8', '程序本身')) - 0.1;
  const pr = [ring(CX - 4, 508, 378, 104, 'var(--ink)', '程序 A'), ring(CX + 386, 508, 378, 104, 'var(--ink)', '程序 B')];
  pr.forEach((e, i) => { fadeIn(e, tProg + i * 0.1, { y: 0, d: 0.25 }); fadeOut(e, tProg + 1.3, { d: 0.35 }); });
  sfx('tick', tProg, { p: 0.5 });
  const tWall = Q(T('c8', '隔开')) - 0.15;
  const walls = [CX - 18, CX + 374, CX + 766].map((x) => { const w = h('div', 'blk', world); px(w, x, 488, 12, 144); css(w, { background: 'var(--steel)' }); w.dataset.name = '隔墙'; return w; });
  walls.forEach((w, i) => { wipeIn(w, tWall + i * 0.08, 't', 0.3); });
  sfx('thud', tWall + 0.1, { g: 0.5, p: 0.5 });
  const kx = CX + 2 + CW / 2, ky = RACK.monY + 2 + 18;
  const ovK = overlay(world);
  const lA = arrow(ovK, `M${CX + 185},612 C${CX + 185},${ky - 8} ${kx - 50},${ky - 24} ${kx - 40},${ky}`, 'ac', { w: 4 });
  const lB = arrow(ovK, `M${CX + 575},612 C${CX + 575},${ky - 8} ${kx + 50},${ky - 24} ${kx + 40},${ky}`, 'ac', { w: 4 });
  const tShare = Q(T('c8', '共用')) - 0.1;
  drawIn(lA, tShare, 0.4); drawIn(lB, tShare + 0.1, 0.4); sfx('blip', tShare, { p: 0.5 });
  const tK = Q(T('c8', '内核')) - 0.1;
  const kLit = h('div', 'blk', world); px(kLit, kx - 110, ky, 220, 56); css(kLit, { background: 'var(--ac)', color: 'var(--acink)', font: '700 28px "Sans SC"', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  kLit.textContent = '内核'; kLit.dataset.overlapOk = '1'; kLit.dataset.name = '共用的内核';
  fadeIn(kLit, tK, { y: 0, d: 0.3 }); sfx('pop', tK, { p: 0.6 });
  // 内核这块从容器那一列出现起就在画面上，注解随它一起出来，讲到「内核」时那块亮起
  const gKn = gloss(world, '内核', '<b>内核</b>：操作系统的核心，夹在硬件和程序之间，管内存、处理器和设备', CX, 140, CW);
  fadeIn(gKn, Q(T('c7', 'Docker')) + 0.8, { x: 16, y: 0 });

  // ── 第五段：这些还能套着用：VMware 里的 Linux，照样能跑 JVM ──
  const tC8 = Q(T('c9')) - 0.15;
  [V, Cn, walls[0], walls[1], walls[2], lA, lB, kLit, gKn].forEach((e) => fadeOut(e, tC8, { y: 30, d: 0.35 }));
  sfx('whoosh', tC8, { g: 0.5 });
  const NX = 520, NW = 820;
  const nM = machine(world, NX, RACK.hwY, NW), nHw = nM.el;
  const nWin = board(world, { x: NX, y: RACK.monY, w: NW, h: 96, name: nm('windows', 'Windows'), sub: '宿主系统', kind: 'os' });
  const nVb = board(world, { x: NX, y: 512, w: NW, h: 96, name: nm('vmws', 'VMware Workstation'), sub: '监控器', kind: 'mon' });
  const nFrame = h('div', 'vmframe', world); px(nFrame, NX, 166, NW, 318); nFrame.dataset.name = '虚拟机 Linux';
  const nJvm = board(nFrame, { x: 10, y: 10, w: NW - 24, h: 84, name: nm('java', 'JVM', 52), sub: 'add(2, 3) → 5', kind: 'mon', sm: true });
  const nLx = board(nFrame, { x: 10, y: 112, w: NW - 24, h: 96, name: nm('linux', 'Linux'), sub: '客体系统', kind: 'guest' });
  const nVh = vhwBar(nFrame, 10, 226, NW - 24, 70, ['vCPU', '内存', '磁盘'], { ox: NX + 2, oy: 166 + 2 });
  nVh.cpu.paint(s.start, 'guest', 0.01); nVh.ram.paint(rng(0, 6), s.start, 'guest', { st: 0, d: 0.01 }); nVh.disk.paint(rng(0, 6), s.start, 'guest', { st: 0, d: 0.01 });
  const tStack = tC8 + 0.3;
  [nHw, nWin, nVb].forEach((e, i) => { dropIn(e, tStack + i * 0.22, { y: -60 }); sfx('thud', tStack + i * 0.22 + 0.15, { g: 0.55 - i * 0.08 }); });
  // 内存条跟着一层层装上去：Windows 两格，VMware Workstation 一格，客体三格
  nM.ram.paint([0, 1], tStack + 0.5, 'muted', { st: 0.06 }); nM.cpu.paint(tStack + 0.5, 'muted'); nM.ram.paint([2], tStack + 0.7, 'ac');
  const tL = Q(T('c9', 'Linux')) - 0.15;
  nM.ram.paint([3, 4, 5], tL + 0.3, 'guest', { st: 0.06 });
  dropIn(nFrame, tL, { y: -60 }); A(nJvm).from({ o: 0 }); sfx('thud', tL + 0.15, { g: 0.6 });
  const tJ = Q(T('c9', 'J V M')) - 0.15;
  A(nJvm).at(tJ, { o: 1 }, 0.25); sfx('pop', tJ, { g: 0.8 });
  // JVM 的内存在客体的虚拟内存里：客体那根虚线内存条上两格变成青柠
  nVh.ram.paint([4, 5], tJ + 0.25, 'ac', { st: 0.08 });
  // 右边的括号与说明：哪几层合起来是什么
  const br = (y0, y1, label, t, cls = '') => {
    const b = h('div', 'blk', world); px(b, NX + NW + 24, y0, 20, y1 - y0); css(b, { borderTop: '4px solid var(--ac)', borderRight: '4px solid var(--ac)', borderBottom: '4px solid var(--ac)' });
    b.dataset.name = '括号 ' + label;
    const tg = tag(world, label, NX + NW + 60, (y0 + y1) / 2 - 22, cls);
    wipeIn(b, t, 't', 0.3); popIn(tg, t + 0.15);
    return [b, tg];
  };
  br(176, 260, '进程虚拟机', tJ + 0.3);
  br(278, 608, '系统虚拟机 · 第二类', tL + 0.4);
  br(RACK.monY, RACK.hwY + 150, '真实的电脑', tStack + 0.6, 'plain');
  sfx('tick', tStack + 0.75, { g: 0.5, p: 0.6 }); sfx('tick', tL + 0.55, { g: 0.5, p: 0.6 }); sfx('chime', tJ + 0.45, { g: 0.8, p: 0.4 });

  cam.track(s.start, { x: 948, y: VH / 2, z: 1 }, [[s.start + 0.7, { x: 972 }, s.end - s.start - 0.8, { ease: 'none', sfx: false }]]);
});
