/* SPDX-License-Identifier: GPL-3.0-or-later */
// 第二类（排在第一类之前：观众还在开头那台电脑里）：造这台虚拟电脑的正是 VMware Workstation，它插进开场留下的空档 →
// 它和浏览器、编辑器一样是 Windows 上的程序 → 造出虚拟机、替它去用真硬件：客体那几格内存落在 VMware Workstation 向 Windows 要来的那一段里，
// 这层软件叫虚拟机监控器 → Windows 是宿主系统 → 客体写自己的磁盘，VMware Workstation 把这份数据写进 Windows 上的 Linux.vmdk，
// 再由 Windows 写到真磁盘上 → 同一份数据，客体看是一块盘，Windows 看是一个文件 → 第二类，宿主型。
// 开头与 open 的结尾逐像素相同（buildPC + paintPCEnd）；结尾的版面由 buildHosted 建出，type1 开头原样再建一份，两场直接接上。

// 改名：板卡与它的亮层各有一份名字，一起换
function rename(b, t, name, sub) {
  for (const host of [b, b.lit].filter(Boolean)) {
    const nb = host.querySelector(':scope > b'), ns = host.querySelector(':scope > span');
    if (nb && name != null) keyed(nb).at(t, { html: name });
    if (ns && sub != null) keyed(ns).at(t, { html: sub });
  }
}
// 映射线：从虚拟器件往下，穿过监控器，落到真器件分给它的那一段。压在青柠色板上的部分先垫一道深色衬线
function mapLine(ovBack, ovFront, pts, t0, t1, d = 0.5) {
  const dd = 'M' + pts.map((p) => p.join(',')).join(' L');
  const cas = wire(ovBack, dd, 'acink', { w: 10 }); cas.setAttribute('stroke', C.acink);
  const ln = wire(ovFront, dd, 'guest', { w: 4, dashed: '9 7' });
  [cas, ln].forEach((p) => { A(p).from({ o: 0 }).at(t0, { o: 1 }, d, 'out3'); if (t1 != null) A(p).at(t1, { o: 0 }, 0.4); });
  return [cas, ln];
}

// 第二类那台电脑：开场的剖面，加上 VMware Workstation、两个普通程序、Linux.vmdk 与第二类的括号。type2 拿它做动画，type1 开头原样再建一份
function buildHosted(world) {
  const P = buildPC(world, '客体系统');
  const { rowY, pcX, vmW } = RACK;
  P.vbox = board(world, { x: pcX + 12, y: rowY, w: vmW - 24, h: 96, name: nm('vmws', 'VMware Workstation', 44), sub: ' ', kind: 'os', lit: true, col: true });
  P.apps = [['浏览器', RACK.x], ['编辑器', RACK.x + 280]].map(([n, x]) => board(world, { x, y: rowY, w: 260, h: 96, name: n, kind: 'app', sm: true }));
  // Linux.vmdk（VMware 的虚拟磁盘文件）落在虚拟磁盘的正下方、Windows 那一层上
  const vdx = P.vb.disk.cx;
  P.file = h('div', 'abs', world); px(P.file, vdx - 244, RACK.monY + 10, 274, 72);
  P.file.dataset.name = 'Linux.vmdk';
  const fn = txt(P.file, 'mono', 'Linux.vmdk', 0, 0); css(fn, { fontSize: '30px', fontWeight: 700, color: 'var(--ink)' });
  const fk = txt(P.file, 'muted', '虚拟磁盘文件', 0, 38); css(fk, { fontSize: '24px', fontWeight: 500 });
  const ic = h('div', 'blk', P.file); px(ic, 220, 4, 48, 60); css(ic, { border: '3px solid var(--amber)', borderTopWidth: '9px' });
  P.brk = h('div', 'blk', world); px(P.brk, 1678, rowY, 20, RACK.monY + 96 - rowY); css(P.brk, { borderTop: '4px solid var(--ac)', borderRight: '4px solid var(--ac)', borderBottom: '4px solid var(--ac)' });
  P.brk.dataset.name = '括号';
  P.k2 = tag(world, '第二类<br>虚拟机', 1712, rowY + 71);
  P.gK = gloss(world, '第二类虚拟机', '<b>第二类虚拟机</b>（Type 2）：监控器装在宿主系统上，<br>设备驱动等底层服务由宿主系统提供', RACK.x, 196, 760);
  return P;
}
// type2 结尾时的颜色与字：Windows 是宿主系统，VMware Workstation 亮着、是监控器；内存条上 VMware Workstation 两格、客体四格
function paintHostedEnd(P, t) {
  paintPCEnd(P, t);
  const o = { st: 0, d: 0.001 };
  P.M.ram.paint([5, 6], t + 0.01, 'ac', o); P.M.ram.paint([7, 8, 9, 10], t + 0.01, 'guest', o);
  powerOn(P.vbox, t, 0.001);
  rename(P.vbox, t, null, '虚拟机监控器');
  keyed(P.winB.querySelector(':scope > span')).at(t, { html: '宿主系统' });
  [P.slot, P.g1, P.g2, P.ctag].forEach((e) => A(e).from({ o: 0 }));
}

scene('type2', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const P = buildHosted(world);
  const { ov, M, winB, linux, vb, vframe, g1, g2, ctag, slot, vbox, apps, file, brk, k2, gK } = P;
  const { rowY, pcX, pcY, vmW } = RACK;
  paintPCEnd(P, s.start - 0.5);
  // 第二类那几样后面才出场
  A(vbox).from({ o: 0, x: 80 }); apps.forEach((a) => A(a).from({ o: 0 }));
  A(file).from({ o: 0 }); A(brk).from({ cl: 0, cd: 't' }); A(k2).from({ o: 0, s: 0.6 }); A(gK).from({ o: 0 });

  // ── 造这台虚拟电脑的，正是 VMware Workstation：它从右边插进那一排空档，这台虚拟机就架在它上面 ──
  const t1 = Q(T('v1')) - 0.1;
  [g1, g2].forEach((g) => fadeOut(g, Q(T('v2')) - 0.3, { x: -16, d: 0.35 }));
  fadeOut(ctag, Q(T('v2')) - 0.3, { d: 0.35 });
  flash(world, pcX, pcY, vmW, 202, 'var(--guest)', t1, 0.4, 0.9, vframe);
  const tVB = Q(T('v1', 'VMware')) - 0.1;
  fadeOut(slot, tVB, { d: 0.2 });
  A(vbox).at(tVB, { o: 1, x: 0 }, 0.45, 'out3');
  powerOn(vbox, tVB + 0.3, 0.4); sfx('thud', tVB + 0.3, { p: 0.4 });
  flash(world, pcX, pcY, vmW, 202, 'var(--ac)', tVB + 0.6, 0.35, 0.9, vframe);
  M.ram.paint([5, 6], tVB + 0.7, 'ac', { st: 0.08 }); sfx('blip', tVB + 0.7, { g: 0.5, p: 0.3 });

  // ── 它像普通软件一样，装在 Windows 上：浏览器、编辑器落在同一排 ──
  const tApp = Q(T('v2', '普通软件')) - 0.1;
  apps.forEach((a, i) => { A(a).at(tApp + i * 0.14, { o: 1 }, 0.2, 'out3'); sfx('pop', tApp + i * 0.14, { g: 0.6, p: -0.5 + i * 0.2 }); });
  const rowTag = tag(world, '三个都是 Windows 上的程序', RACK.x, rowY - 66, 'plain');
  const rowLine = h('div', 'blk', world); px(rowLine, RACK.x, rowY - 14, pcX + vmW - 12 - RACK.x, 4); css(rowLine, { background: 'var(--line)' });
  rowLine.dataset.name = '同一排';
  const tRow = Q(T('v2', 'Windows')) - 0.1;
  fadeIn(rowTag, tRow, { x: -16, y: 0 }); wipeIn(rowLine, tRow, 'l', 0.5); sfx('tick', tRow, { g: 0.5 });
  flash(world, RACK.x, RACK.monY, RACK.w, 96, 'var(--steel)', tRow + 0.1, 0.35, 0.9, winB);

  // ── 造出虚拟机、替它去用真硬件：客体的内存在哪？VMware Workstation 那一段再往后接四格。虚线从虚拟内存条往下，穿过 VMware Workstation、穿过 Windows，落到这四格上 ──
  const t3a = Q(T('v3', '造出虚拟机')) - 0.1;
  flash(world, pcX, pcY, vmW, 202, 'var(--ac)', t3a, 0.35, 0.9, vframe);
  const tMem = Q(T('v3', '真硬件')) - 0.2;
  M.ram.paint([7, 8, 9, 10], tMem + 0.2, 'guest', { st: 0.07 }); sfx('blip', tMem + 0.2, { g: 0.5, p: 0.3 });
  const vs = M.ram.span(5, 10), gs = M.ram.span(7, 10);
  const vbBox = h('div', 'blk', world); px(vbBox, vs.x - 5, vs.y - 5, vs.w + 10, vs.h + 10); css(vbBox, { border: '3px solid var(--ac)' });
  vbBox.dataset.name = 'VMware Workstation 的那一段内存';
  fadeIn(vbBox, tMem + 0.5, { y: 0, d: 0.3 });
  // 映射线垫在 VMware Workstation 板下面：从虚拟内存条下来，钻进 VMware Workstation、从它底下出来，再穿过 Windows（r5 压在板上，像把板劈成两块）
  const ovB = overlay(world), ovF = overlay(world);
  world.insertBefore(ovB, vbox); world.insertBefore(ovF, vbox);
  const gy = rowY + 96 + 14, tV5 = Q(T('v5')) - 0.3;
  mapLine(ovB, ovF, [vb.ram.bottom, [vb.ram.cx, gy], [gs.cx, gy], gs.top], tMem, tV5);
  fadeOut(vbBox, tV5, { d: 0.4 });
  const tMon = Q(T('v3', '虚拟机监控器')) - 0.1;
  rename(vbox, tMon, null, '虚拟机监控器');
  A(vbox.lit).at(tMon - 0.25, { cl: 0.15 }, 0.2, 'io3').at(tMon, { cl: 1 }, 0.3, 'out3');   // 起名时那块板闪回一下：先退下去，再灌满
  sfx('pop', tMon, { g: 0.7, p: 0.4 });
  // 注解不复述字幕：先给定义（掌管硬件的那层软件），再补旁白没说的「截下、代为完成」，下面的写盘正是一例
  const gM = gloss(world, '虚拟机监控器', '<b>虚拟机监控器</b>（Hypervisor）：掌管硬件的那层软件。<br>客体碰真硬件的操作，由它截下、代为完成', RACK.x, 160, 740);
  fadeIn(gM, tMon + 0.2, { x: -16, y: 0 });
  fadeOut(gM, Q(T('v8')) - 0.3, { x: -16, d: 0.3 });

  // ── 这套 Windows，叫宿主系统 ──
  const winSub = winB.querySelector(':scope > span');
  const tHost = Q(T('v4', '宿主系统')) - 0.1;
  keyed(winSub).at(tHost, { html: '宿主系统' });
  const winRing = h('div', 'blk', world); px(winRing, RACK.x - 6, RACK.monY - 6, RACK.w + 12, 108); css(winRing, { border: '4px solid var(--ink)' });
  winRing.dataset.name = '宿主外框';
  fadeIn(winRing, tHost, { y: 0, d: 0.3 }); sfx('tick', tHost, { g: 0.7 });
  fadeOut(winRing, Q(T('v5')), { d: 0.4 });
  const gH = gloss(world, '宿主系统', '<b>宿主系统</b>（host）：先装在真电脑上的操作系统。监控器作为它上面的一个程序运行', RACK.x, 290, 740);
  fadeIn(gH, tHost + 0.25, { x: -16, y: 0 });

  // ── 客体往自己的磁盘写一份数据：虚拟磁盘上一格亮起 ──
  const vd = vb.disk, vdx = vd.cx, vdy = vd.cy;
  const pk = pkt(world, vdx, pcY + 72, 26);
  const tW = Q(T('v5', '写')) - 0.3;
  flash(world, pcX + 12, pcY + 12, vmW - 24, 96, 'var(--guest)', tW - 0.4, 0.5, 0.9, linux);
  fadeIn(pk, tW - 0.2, { y: -10, d: 0.2 });
  travel(pk, tW, [[vdx, pcY + 72], [vdx, vdy]], 300);
  const tIn = tW + 0.3;
  vd.paint(2, tIn, 'amber'); A(pk).at(tIn, { o: 0 }, 0.12);
  sfx('drive', tIn, { g: 0.8, p: 0.4 });

  // ── VMware Workstation 把它写进 Windows 上的一个文件；落到真磁盘上的，是 Windows 写的那个文件 ──
  // 数据一路竖着下来，穿过 VMware Workstation，进 Windows 上的这个文件；再由 Windows 写到真磁盘
  const tF = Q(T('v6', '一个文件')) - 0.25;
  const fy = RACK.monY + 48;
  const pk2 = pkt(world, vdx, vd.bottom[1] + 8, 26);
  const t5 = Q(T('v6', 'VMware')) - 0.05;
  fadeIn(pk2, t5, { y: -12, d: 0.2 });
  const sec = M.disk.sectors[0];
  const p2 = wire(ov, `M${vdx},${vd.bottom[1]} L${vdx},${fy - 30}`, 'amber', { w: 5, dashed: '10 8' });
  const p3 = wire(ov, `M${vdx},${RACK.monY + 82} L${vdx},${RACK.hwY + 8} L${sec.cx},${sec.cy - 6}`, 'amber', { w: 5, dashed: '10 8' });
  const ovPath = overlay(world); ovPath.appendChild(p2); ovPath.appendChild(p3);
  const tArr = travel(pk2, t5 + 0.15, [[vdx, vd.bottom[1] + 8], [vdx, rowY + 48], [vdx, fy - 4]], 260);
  A(p2).from({ o: 0 }).at(t5 + 0.15, { o: 1 }, 0.3);
  sfx('blip', t5 + 0.15, { p: 0.4 }); sfx('blip', t5 + 0.7, { g: 0.7, p: 0.2 });
  // 经过 VMware Workstation 的时候它亮一下
  const vbRing = h('div', 'blk', world); px(vbRing, pcX + 6, rowY - 6, vmW - 12, 108); css(vbRing, { border: '4px solid var(--amber)' });
  vbRing.dataset.name = 'VMware Workstation 经手';
  fadeIn(vbRing, t5 + 0.35, { y: 0, d: 0.2 }); fadeOut(vbRing, tArr + 0.4, { d: 0.4 });
  A(file).at(Math.min(tF, tArr - 0.3), { o: 1 }, 0.35, 'out3');
  sfx('drive', tArr, { g: 0.9, p: 0.2 });
  // 从文件出来，Windows 把它写到真磁盘：磁盘上那一格先亮琥珀色，再回到 Windows 的颜色（在 Windows 眼里，这是它的一个文件）
  A(pk2).at(tArr + 0.1, { o: 0 }, 0.12).at(tArr + 0.45, { o: 1 }, 0.12);
  const tHw = travel(pk2, tArr + 0.45, [[vdx, fy - 4], [vdx, RACK.hwY + 8], [sec.cx, sec.cy]], 300);
  A(p3).from({ o: 0 }).at(tArr + 0.45, { o: 1 }, 0.3);
  A(pk2).at(tHw, { o: 0, s: 0.4 }, 0.2);
  M.disk.paint(0, tHw - 0.05, 'amber'); M.disk.paint(0, tHw + 1.4, 'muted');
  sfx('drive', tHw, { g: 0.7, p: 0.6 });

  // ── 客体看到一块盘，Windows 只看到一个文件：同一份数据 ──
  const t6a = Q(T('v7', '一块盘')) - 0.1, t6b = Q(T('v7', '一个文件')) - 0.1;
  const r1 = h('div', 'blk', world); px(r1, vd.cx - vd.D / 2 - 10, vd.cy - vd.D / 2 - 10, vd.D + 20, vd.D + 20); css(r1, { border: '4px solid var(--ac)' }); r1.dataset.name = '客体眼里';
  const r2 = h('div', 'blk', world); px(r2, vdx - 256, RACK.monY + 2, 300, 92); css(r2, { border: '4px solid var(--ac)' }); r2.dataset.name = 'Windows 眼里';
  popIn(r1, t6a); sfx('tick', t6a, { p: 0.5 });
  popIn(r2, t6b); sfx('tick', t6b, { p: 0.3 });
  // 「同一份数据」标在那条路的右边、两个圈之间（机柜外），不压 VMware Workstation 板上的字；和括号错开，讲到第二类时收走
  const same = tag(world, '同一份数据', 1700, rowY + 20, 'dark');
  fadeIn(same, t6b + 0.2, { x: -12, y: 0 }); sfx('pop', t6b + 0.2, { g: 0.6, p: 0.3 });
  const tOff = Q(T('v8'));
  const tK0 = Q(T('v8', '第二类')) - 0.3;
  [r1, r2].forEach((e) => fadeOut(e, tK0, { d: 0.4 })); fadeOut(same, tK0, { d: 0.35 });
  vd.paint(2, tK0, 'guest');
  [p2, p3].forEach((p) => A(p).at(tK0, { o: 0 }, 0.4));

  // ── 第二类，宿主型：VMware Workstation 借 Windows 干活。右边一道括号把 VMware Workstation 和 Windows 框在一起 ──
  fadeOut(gH, tOff - 0.3, { x: -16, d: 0.3 });
  fadeOut(rowTag, tOff - 0.1, { d: 0.35 }); fadeOut(rowLine, tOff - 0.1, { d: 0.35 });
  const tBr = Q(T('v8', '宿主系统')) - 0.1;
  A(brk).at(tBr, { cl: 1 }, 0.4, 'io3'); sfx('tick', tBr, { g: 0.5, p: 0.6 });
  const tK = Q(T('v8', '第二类')) - 0.1;
  A(k2).at(tK, { o: 1 }, 0.15, 'out3').at(tK, { s: 1 }, 0.35, 'back'); sfx('chime', tK, { g: 0.8, p: 0.6 });
  A(gK).at(Q(T('v8')) + 0.2, { o: 1 }, 0.45, 'out3');

  // 停留：与 open 的结尾同一个机位起步，极慢地向右横移
  cam.track(s.start, { x: 960, y: VH / 2, z: 1 }, [[s.start + 0.7, { x: 984 }, s.end - s.start - 0.8, { ease: 'none', sfx: false }]]);
});
