/* SPDX-License-Identifier: GPL-3.0-or-later */
// 第二类：开机先起 Windows → VirtualBox 和浏览器、编辑器一样是 Windows 上的一个程序，客体这台虚拟机架在它上面 →
// 客体写自己的磁盘，VirtualBox 把这份数据写进 Windows 上的 disk.vdi → 同一份数据，客体看是一块盘，Windows 看是一个文件 → 第二类，宿主型。
scene('type2', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const ov = overlay(world);
  const hw = hardware(world, RACK.x, RACK.hwY, RACK.w, '物理硬件', { cw: 200 });
  [['CPU', 360], ['内存', 700], ['磁盘', 1040]].forEach(([k, x]) => px(hw.chips[k], x, 18, 200, 56));
  fadeIn(hw, s.start + 0.15, { y: 20, d: 0.4 });
  sfx('thud', s.start + 0.2, { g: 0.5 });

  gauge(s.start, null, null);
  // ── 回到开头那台电脑：开场那块 Windows 桌面缩小了放在左上角，里面那台 Linux 虚拟机的窗口还开着 ──
  const desk = h('div', 'panel', world); px(desk, RACK.x, 136, 520, 280); desk.dataset.name = '开头那台电脑';
  h('div', 'hd', desk, '<span>Windows</span><span>桌面</span>');
  const dwin = h('div', 'panel', desk); px(dwin, 40, 76, 300, 168); css(dwin, { borderColor: 'var(--guest)', background: 'var(--base)' });
  h('div', 'hd', dwin, '<span>虚拟机</span>');
  const dlx = txt(dwin, 't-3', 'Linux', 26, 70);
  const tDesk = Q(T('v1')) - 0.1;
  fadeIn(desk, tDesk, { x: -30, y: 0, d: 0.45 }); sfx('pop', tDesk, { g: 0.5, p: -0.5 });
  // ── 开机先启动 Windows ──
  const win = board(world, { x: RACK.x, y: RACK.monY, w: RACK.w, h: 96, name: 'Windows', sub: '操作系统', kind: 'os', col: true });
  const tWin = Q(T('v1', '开机')) - 0.1;
  wipeIn(win, tWin, 'b', 0.45); sfx('beep', tWin + 0.1, { g: 0.6 });
  const pwr = h('div', 'blk', world); px(pwr, RACK.x, RACK.monY + 92, RACK.w, 4); css(pwr, { background: 'var(--steel)' });
  pwr.dataset.name = '开机';
  wipeIn(pwr, tWin + 0.3, 'l', 0.6);
  flash(world, RACK.x, RACK.monY, RACK.w, 96, 'var(--steel)', Q(T('v1', 'Windows')) - 0.05, 0.4, 1.0, win);   // 启动完：整块亮一下

  // ── 监控器换成 VirtualBox，和普通软件一样装在 Windows 上 ──
  const rowY = 512, vmX = 1076;
  const vbox = board(world, { x: vmX + 12, y: rowY, w: RACK.vmW - 24, h: 96, name: 'VirtualBox', sub: 'Oracle 出的监控器', kind: 'os', lit: true, col: true });
  const tVB = Q(T('v2', 'Virtual')) - 0.1;
  dropIn(vbox, tVB); powerOn(vbox, tVB, 0.01); sfx('thud', tVB + 0.2, { p: 0.4 });
  const apps = [['浏览器', RACK.x], ['编辑器', RACK.x + 280]].map(([n, x]) => board(world, { x, y: rowY, w: 260, h: 96, name: n, kind: 'app', sm: true }));
  const tApp = Q(T('v2', '普通软件')) - 0.1;
  apps.forEach((a, i) => { dropIn(a, tApp + i * 0.14, { y: -60 }); sfx('pop', tApp + i * 0.14, { g: 0.6, p: -0.5 + i * 0.2 }); });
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

  // ── 客体往自己的磁盘写一份数据 ──
  const vdisk = vm.chips['磁盘'];
  const vb = box(vdisk, world), vdx = vb.x + 4 + 54, vdy = vb.y + 4 + 23;          // 虚拟磁盘中心（box 不算边框：外框与虚拟硬件板各 2px）
  const pk = pkt(world, vdx, vmY + 12 + 60, 30);
  const tW = Q(T('v4', '写')) - 0.3;
  fadeIn(pk, tW - 0.2, { y: -10, d: 0.2 });
  travel(pk, tW, [[vdx, vmY + 72], [vdx, vdy]], 300);
  const fill = h('div', 'blk', world); px(fill, vb.x + 4, vb.y + 4, 108, 46); css(fill, { background: 'var(--amber)', color: 'var(--acink)', font: '700 26px "Sans SC"', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  fill.textContent = '磁盘'; fill.dataset.overlapOk = '1'; fill.dataset.name = '写进虚拟磁盘';
  const tIn = tW + 0.3;
  fadeIn(fill, tIn, { y: 0, d: 0.2 }); A(pk).at(tIn, { o: 0 }, 0.12);
  sfx('drive', tIn, { g: 0.8, p: 0.4 });

  // ── VirtualBox 把它写进 Windows 上的一个文件 ──
  // 文件落在虚拟磁盘的正下方：数据一路竖着下来，穿过 VirtualBox，进 Windows 上的这个文件
  const file = h('div', 'abs', world); px(file, vdx - 210, RACK.monY + 10, 240, 72);
  file.dataset.name = 'disk.vdi';
  const fn = txt(file, 'mono', 'disk.vdi', 0, 0); css(fn, { fontSize: '30px', fontWeight: 700, color: 'var(--ink)' });
  const fk = txt(file, 'muted', '磁盘镜像文件', 0, 38); css(fk, { fontSize: '24px', fontWeight: 500 });
  const ic = h('div', 'blk', file); px(ic, 186, 4, 48, 60); css(ic, { border: '3px solid var(--amber)', borderTopWidth: '9px' });
  const tF = Q(T('v5', '一个文件')) - 0.25;
  const fx = vdx, fy = RACK.monY + 48;
  const pk2 = pkt(world, vdx, vdy + 30, 30);
  const t5 = Q(T('v5', 'Virtual')) - 0.05;
  fadeIn(pk2, t5, { y: -12, d: 0.2 });
  const p2 = wire(ov, `M${vdx},${vdy + 23} L${vdx},${fy - 30}`, 'amber', { w: 5, dashed: '10 8' });
  const ovPath = overlay(world); ovPath.appendChild(p2);
  const tArr = travel(pk2, t5 + 0.15, [[vdx, vdy + 30], [vdx, rowY + 48], [fx, fy - 4]], 260);
  A(p2).from({ o: 0 }).at(t5 + 0.15, { o: 1 }, 0.3);
  sfx('blip', t5 + 0.15, { p: 0.4 }); sfx('blip', t5 + 0.7, { g: 0.7, p: 0.2 });
  // 经过 VirtualBox 的时候它亮一下
  const vbRing = h('div', 'blk', world); px(vbRing, vmX + 6, rowY - 6, RACK.vmW - 12, 108); css(vbRing, { border: '4px solid var(--amber)' });
  vbRing.dataset.name = 'VirtualBox 经手';
  fadeIn(vbRing, t5 + 0.35, { y: 0, d: 0.2 }); fadeOut(vbRing, tArr + 0.4, { d: 0.4 });
  fadeIn(file, Math.min(tF, tArr - 0.3), { y: 12, d: 0.35 }); A(pk2).at(tArr, { o: 0, s: 0.4 }, 0.2);
  sfx('drive', tArr, { g: 0.9, p: 0.2 });

  // ── 客体看到一块盘，Windows 只看到一个文件：同一份数据 ──
  const t6a = Q(T('v6', '一块盘')) - 0.1, t6b = Q(T('v6', '一个文件')) - 0.1;
  const r1 = h('div', 'blk', world); px(r1, vb.x - 4, vb.y - 4, 124, 62); css(r1, { border: '4px solid var(--ac)' }); r1.dataset.name = '客体眼里';
  const r2 = h('div', 'blk', world); px(r2, vdx - 222, RACK.monY + 2, 266, 92); css(r2, { border: '4px solid var(--ac)' }); r2.dataset.name = 'Windows 眼里';
  popIn(r1, t6a); sfx('tick', t6a, { p: 0.5 });
  popIn(r2, t6b); sfx('tick', t6b, { p: 0.3 });
  const same = tag(world, '同一份数据', vdx - 200, rowY + 26, 'dark');
  // 「同一份数据」标在两处之间的那段路上
  fadeIn(same, t6b + 0.45, { y: 10 }); sfx('pop', t6b + 0.45, { g: 0.6, p: 0.3 });
  const tOff = Q(T('v7'));
  [r1, r2, same].forEach((e) => fadeOut(e, Q(T('v7', '第二类')) - 0.3, { d: 0.4 }));
  A(p2).at(Q(T('v7', '第二类')) - 0.3, { o: 0 }, 0.4);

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
