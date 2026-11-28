/* SPDX-License-Identifier: GPL-3.0-or-later */
// 第二类：开机先起 Windows，内存条头几格归它 → VirtualBox 和浏览器、编辑器一样是 Windows 上的程序，各自从 Windows 那里分到内存；
// 客体这台虚拟机的内存，其实是 VirtualBox 那一段里的几格 → 客体写自己的磁盘，VirtualBox 把这份数据写进 Windows 上的 disk.vdi，
// 再由 Windows 写到真磁盘上 → 同一份数据，客体看是一块盘，Windows 看是一个文件 → 第二类，宿主型。
scene('type2', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const ov = overlay(world);
  const M = machine(world, RACK.x, RACK.hwY, RACK.w);
  fadeIn(M.el, s.start + 0.15, { y: 20, d: 0.4 });
  sfx('thud', s.start + 0.2, { g: 0.5 });
  // 磁盘上本来就装着 Windows（关机也在）
  M.disk.paint([4, 5, 6, 7], s.start + 0.3, 'muted', { st: 0, d: 0.01 });

  gauge(s.start, null, null);
  // ── 回到开头那台电脑：开场那块 Windows 桌面缩小了放在左上角，里面那台 Linux 虚拟机的窗口还开着 ──
  const desk = h('div', 'panel', world); px(desk, RACK.x, 136, 520, 280); desk.dataset.name = '开头那台电脑';
  h('div', 'hd', desk, '<span>Windows</span><span>桌面</span>');
  const dwin = h('div', 'panel', desk); px(dwin, 40, 76, 300, 168); css(dwin, { borderColor: 'var(--guest)', background: 'var(--base)' });
  h('div', 'hd', dwin, '<span>虚拟机</span>');
  txt(dwin, 't-3', 'Linux', 26, 70);
  const tDesk = Q(T('v1')) - 0.1;
  fadeIn(desk, tDesk, { x: -30, y: 0, d: 0.45 }); sfx('pop', tDesk, { g: 0.5, p: -0.5 });
  // ── 开机先启动 Windows：它先进内存、先占处理器 ──
  const win = board(world, { x: RACK.x, y: RACK.monY, w: RACK.w, h: 96, name: 'Windows', sub: '操作系统', kind: 'os', col: true });
  const tWin = Q(T('v1', '开机')) - 0.1;
  wipeIn(win, tWin, 'b', 0.45); sfx('beep', tWin + 0.1, { g: 0.6 });
  M.ram.paint([0, 1, 2], tWin + 0.35, 'muted', { st: 0.08 }); M.cpu.paint(tWin + 0.35, 'muted');
  flash(world, RACK.x, RACK.monY, RACK.w, 96, 'var(--steel)', Q(T('v1', 'Windows')) - 0.05, 0.4, 1.0, win);   // 启动完：整块亮一下

  // ── 监控器换成 VirtualBox，和普通软件一样装在 Windows 上：三个程序各自从 Windows 那里分到内存 ──
  const rowY = 512, vmX = 1076;
  const vbox = board(world, { x: vmX + 12, y: rowY, w: RACK.vmW - 24, h: 96, name: 'VirtualBox', sub: 'Oracle 出的监控器', kind: 'os', lit: true, col: true });
  const tVB = Q(T('v2', 'Virtual')) - 0.1;
  dropIn(vbox, tVB); powerOn(vbox, tVB, 0.01); sfx('thud', tVB + 0.2, { p: 0.4 });
  M.ram.paint([5, 6], tVB + 0.4, 'ac', { st: 0.08 });
  const apps = [['浏览器', RACK.x], ['编辑器', RACK.x + 280]].map(([n, x]) => board(world, { x, y: rowY, w: 260, h: 96, name: n, kind: 'app', sm: true }));
  const tApp = Q(T('v2', '普通软件')) - 0.1;
  apps.forEach((a, i) => { dropIn(a, tApp + i * 0.14, { y: -60 }); sfx('pop', tApp + i * 0.14, { g: 0.6, p: -0.5 + i * 0.2 }); M.ram.paint(3 + i, tApp + 0.3 + i * 0.14, 'muted'); });
  const rowTag = tag(world, '三个都是 Windows 上的程序', RACK.x, rowY - 66, 'plain');
  const rowLine = h('div', 'blk', world); px(rowLine, RACK.x, rowY - 14, vmX + RACK.vmW - 12 - RACK.x, 4); css(rowLine, { background: 'var(--line)' });
  rowLine.dataset.name = '同一排';
  const tRow = Q(T('v2', '装在上面')) - 0.1;
  fadeIn(rowTag, tRow, { x: -16, y: 0 }); wipeIn(rowLine, tRow, 'l', 0.5);
  // 客体这台虚拟机架在 VirtualBox 上
  const vmY = rowY - 28 - 202;
  const vm = vmCard(world, { x: vmX, y: vmY, w: RACK.vmW, name: 'Linux', sub: '客体系统' });
  const tVM = Q(Tend('v2')) - 0.1;
  dropIn(vm.frame, tVM, { y: -90 }); sfx('thud', tVM + 0.2, { g: 0.7, p: 0.4 });
  vm.vb.cpu.paint(tVM + 0.45, 'guest'); vm.vb.ram.paint(rng(0, 6), tVM + 0.5, 'guest', { st: 0.04 }); vm.vb.disk.paint(rng(0, 6), tVM + 0.55, 'guest', { st: 0.04 });
  // 它的内存在哪：VirtualBox 那一段再往后接四格。虚线从虚拟内存条往下，穿过 VirtualBox、穿过 Windows，落到这四格上
  const tMem = tVM + 0.7;
  M.ram.paint([7, 8, 9, 10], tMem + 0.2, 'guest', { st: 0.07 }); sfx('blip', tMem + 0.2, { g: 0.5, p: 0.3 });
  const vs = M.ram.span(5, 10), gs = M.ram.span(7, 10);
  const vbBox = h('div', 'blk', world); px(vbBox, vs.x - 5, vs.y - 5, vs.w + 10, vs.h + 10); css(vbBox, { border: '3px solid var(--ac)' });
  vbBox.dataset.name = 'VirtualBox 的那一段内存';
  fadeIn(vbBox, tMem + 0.5, { y: 0, d: 0.3 });
  const ovB = overlay(world), ovF = overlay(world);
  const gy = rowY + 96 + 14, tV4 = Q(T('v4')) - 0.3;
  const mpts = [vm.vb.ram.bottom, [vm.vb.ram.cx, gy], [gs.cx, gy], gs.top];
  const mdd = 'M' + mpts.map((p) => p.join(',')).join(' L');
  const mCas = wire(ovB, mdd, 'acink', { w: 10 }); mCas.setAttribute('stroke', C.acink);
  const mLn = wire(ovF, mdd, 'guest', { w: 4, dashed: '9 7' });
  [mCas, mLn].forEach((p) => { A(p).from({ o: 0 }).at(tMem, { o: 1 }, 0.5, 'out3').at(tV4, { o: 0 }, 0.4); });
  fadeOut(vbBox, tV4, { d: 0.4 });
  // 桌面上那扇虚拟机窗口，就是这台架在 VirtualBox 上的 Linux：桌面收起
  A(desk).at(tVM - 0.35, { o: 0, x: 560, s: 0.8 }, 0.5, 'in3');
  const vtag = tag(world, '系统虚拟机', vmX, vmY - 44);
  fadeIn(vtag, tVM + 0.35, { y: 0 });
  gauge(tVM + 0.3, 'Linux 客体', 2);

  // ── 这套 Windows，叫宿主系统 ──
  const winSub = win.querySelector(':scope > span');
  const tHost = Q(T('v3', '宿主系统')) - 0.1;
  keyed(winSub).at(tHost, { html: '宿主系统' });
  const winRing = h('div', 'blk', world); px(winRing, RACK.x - 6, RACK.monY - 6, RACK.w + 12, 108); css(winRing, { border: '4px solid var(--ink)' });
  winRing.dataset.name = '宿主外框';
  fadeIn(winRing, tHost, { y: 0, d: 0.3 }); sfx('tick', tHost, { g: 0.7 });
  fadeOut(winRing, Q(T('v4')), { d: 0.4 });
  const gH = gloss(world, '宿主系统', '<b>宿主系统</b>（host）：先装在真电脑上的操作系统。监控器作为它上面的一个程序运行', RACK.x, 236, 700);
  const lead = wire(ov, `M960,350 L960,${RACK.monY}`, 'ac', { w: 3 });
  const ovTop = overlay(world); ovTop.appendChild(lead);
  fadeIn(gH, tHost + 0.25, { x: -16, y: 0 }); drawIn(lead, tHost + 0.4, 0.35);

  // ── 客体往自己的磁盘写一份数据：虚拟磁盘上一格亮起 ──
  const vd = vm.vb.disk, vdx = vd.cx, vdy = vd.cy;
  const pk = pkt(world, vdx, vmY + 12 + 60, 26);
  const tW = Q(T('v4', '写')) - 0.3;
  fadeIn(pk, tW - 0.2, { y: -10, d: 0.2 });
  travel(pk, tW, [[vdx, vmY + 72], [vdx, vdy]], 300);
  const tIn = tW + 0.3;
  vd.paint(2, tIn, 'amber'); A(pk).at(tIn, { o: 0 }, 0.12);
  sfx('drive', tIn, { g: 0.8, p: 0.4 });

  // ── VirtualBox 把它写进 Windows 上的一个文件；落到真磁盘上的，是 Windows 写的那个文件 ──
  // 文件落在虚拟磁盘的正下方：数据一路竖着下来，穿过 VirtualBox，进 Windows 上的这个文件；再由 Windows 写到真磁盘
  const file = h('div', 'abs', world); px(file, vdx - 210, RACK.monY + 10, 240, 72);
  file.dataset.name = 'disk.vdi';
  const fn = txt(file, 'mono', 'disk.vdi', 0, 0); css(fn, { fontSize: '30px', fontWeight: 700, color: 'var(--ink)' });
  const fk = txt(file, 'muted', '磁盘镜像文件', 0, 38); css(fk, { fontSize: '24px', fontWeight: 500 });
  const ic = h('div', 'blk', file); px(ic, 186, 4, 48, 60); css(ic, { border: '3px solid var(--amber)', borderTopWidth: '9px' });
  const tF = Q(T('v5', '一个文件')) - 0.25;
  const fy = RACK.monY + 48;
  const pk2 = pkt(world, vdx, vd.bottom[1] + 8, 26);
  const t5 = Q(T('v5', 'Virtual')) - 0.05;
  fadeIn(pk2, t5, { y: -12, d: 0.2 });
  const sec = M.disk.sectors[0];
  const p2 = wire(ov, `M${vdx},${vd.bottom[1]} L${vdx},${fy - 30}`, 'amber', { w: 5, dashed: '10 8' });
  const p3 = wire(ov, `M${vdx},${RACK.monY + 82} L${vdx},${RACK.hwY + 8} L${sec.cx},${sec.cy - 6}`, 'amber', { w: 5, dashed: '10 8' });
  const ovPath = overlay(world); ovPath.appendChild(p2); ovPath.appendChild(p3);
  const tArr = travel(pk2, t5 + 0.15, [[vdx, vd.bottom[1] + 8], [vdx, rowY + 48], [vdx, fy - 4]], 260);
  A(p2).from({ o: 0 }).at(t5 + 0.15, { o: 1 }, 0.3);
  sfx('blip', t5 + 0.15, { p: 0.4 }); sfx('blip', t5 + 0.7, { g: 0.7, p: 0.2 });
  // 经过 VirtualBox 的时候它亮一下
  const vbRing = h('div', 'blk', world); px(vbRing, vmX + 6, rowY - 6, RACK.vmW - 12, 108); css(vbRing, { border: '4px solid var(--amber)' });
  vbRing.dataset.name = 'VirtualBox 经手';
  fadeIn(vbRing, t5 + 0.35, { y: 0, d: 0.2 }); fadeOut(vbRing, tArr + 0.4, { d: 0.4 });
  fadeIn(file, Math.min(tF, tArr - 0.3), { y: 12, d: 0.35 });
  sfx('drive', tArr, { g: 0.9, p: 0.2 });
  // 从文件出来，Windows 把它写到真磁盘：磁盘上那一格先亮琥珀色，再回到 Windows 的颜色（在 Windows 眼里，这是它的一个文件）
  A(pk2).at(tArr + 0.1, { o: 0 }, 0.12).at(tArr + 0.45, { o: 1 }, 0.12);
  const tHw = travel(pk2, tArr + 0.45, [[vdx, fy - 4], [vdx, RACK.hwY + 8], [sec.cx, sec.cy]], 300);
  A(p3).from({ o: 0 }).at(tArr + 0.45, { o: 1 }, 0.3);
  A(pk2).at(tHw, { o: 0, s: 0.4 }, 0.2);
  M.disk.paint(0, tHw - 0.05, 'amber'); M.disk.paint(0, tHw + 1.4, 'muted');
  sfx('drive', tHw, { g: 0.7, p: 0.6 });

  // ── 客体看到一块盘，Windows 只看到一个文件：同一份数据 ──
  const t6a = Q(T('v6', '一块盘')) - 0.1, t6b = Q(T('v6', '一个文件')) - 0.1;
  const r1 = h('div', 'blk', world); px(r1, vd.cx - vd.D / 2 - 10, vd.cy - vd.D / 2 - 10, vd.D + 20, vd.D + 20); css(r1, { border: '4px solid var(--ac)' }); r1.dataset.name = '客体眼里';
  const r2 = h('div', 'blk', world); px(r2, vdx - 222, RACK.monY + 2, 266, 92); css(r2, { border: '4px solid var(--ac)' }); r2.dataset.name = 'Windows 眼里';
  popIn(r1, t6a); sfx('tick', t6a, { p: 0.5 });
  popIn(r2, t6b); sfx('tick', t6b, { p: 0.3 });
  // 「同一份数据」标在那条路的右边、两个圈之间（机柜外），不压 VirtualBox 板上的字；和括号错开，讲到第二类时收走
  const same = tag(world, '同一份数据', 1712, rowY + 20, 'dark');
  fadeIn(same, t6b + 0.2, { x: -12, y: 0 }); sfx('pop', t6b + 0.2, { g: 0.6, p: 0.3 });
  const tOff = Q(T('v7'));
  const tK0 = Q(T('v7', '第二类')) - 0.3;
  [r1, r2].forEach((e) => fadeOut(e, tK0, { d: 0.4 })); fadeOut(same, tK0, { d: 0.35 });
  vd.paint(2, tK0, 'guest');
  [p2, p3].forEach((p) => A(p).at(tK0, { o: 0 }, 0.4));

  // ── 第二类，宿主型：VirtualBox 借 Windows 干活 ──
  fadeOut(gH, tOff - 0.1, { x: -16, d: 0.35 }); A(lead).at(tOff - 0.1, { o: 0 }, 0.35);
  fadeOut(rowTag, tOff - 0.1, { d: 0.35 }); fadeOut(rowLine, tOff - 0.1, { d: 0.35 });
  const brk = h('div', 'blk', world); px(brk, 1678, rowY, 20, RACK.monY + 96 - rowY); css(brk, { borderTop: '4px solid var(--ac)', borderRight: '4px solid var(--ac)', borderBottom: '4px solid var(--ac)' });
  brk.dataset.name = '括号';
  wipeIn(brk, Q(T('v7', '宿主系统')) - 0.1, 't', 0.4); sfx('tick', Q(T('v7', '宿主系统')) - 0.1, { g: 0.5, p: 0.6 });
  const tK = Q(T('v7', '第二类')) - 0.1;
  const k2 = tag(world, '第二类', 1712, rowY + 92);
  popIn(k2, tK); sfx('chime', tK, { g: 0.8, p: 0.6 });
  const gK = gloss(world, '第二类', '<b>第二类</b>（Type 2）：监控器装在宿主系统上，底层的事交给宿主系统', RACK.x, 196, 720);
  fadeIn(gK, tOff + 0.35, { x: -16, y: 0 });

  // 停留：极慢地向右横移（与上一章相反）
  cam.track(s.start, { x: 948, y: VH / 2, z: 1 }, [[s.start + 0.7, { x: 976 }, s.end - s.start - 0.8, { ease: 'none', sfx: false }]]);
});
