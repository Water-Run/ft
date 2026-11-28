/* SPDX-License-Identifier: GPL-3.0-or-later */
// 第一类：监控器插进开场留下的空档，把真硬件分给虚拟机（内存条上划出一段归它，磁盘上划出几格归它）→
// 客体的一次磁盘写入被它截下、代办 → 这块板就是 Xen → 开机：内存清空，裸金属上先跑起 Xen →
// Xen 再起一台负责管理的 Linux（Dom0），它在内存条上也只分到一段，和客体一样是一台虚拟机 → 第一类，裸金属型。
// 开头的版面与 open 的结尾逐像素相同（buildOpenRack + paintOpenEnd），两场直接接上。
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
scene('type1', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const R = buildOpenRack(world, '客体系统');
  const { ov, M, winB, ww, vb, g1, g2, gapMark } = R;
  paintOpenEnd(R, s.start - 0.5);
  // 客体这台虚拟机打成一组，后面整组挪到右边
  const grp = h('div', 'abs', world); px(grp, 0, 0, 1920, VH);
  const gov = overlay(grp);
  R.vw.forEach((p) => gov.appendChild(p));
  [vb.el, R.linux, R.vframe, R.vtag].forEach((e) => grp.appendChild(e));
  grp.dataset.name = '客体虚拟机';

  // ── 那真实的硬件谁来分？ ──
  // 换场的同时，Windows 退到右边去，它占着的那些格子随之空出来：这一场只看客体这台虚拟机
  const t1 = s.start + 0.25;
  A(winB).at(t1, { x: 360, o: 0 }, 0.5, 'in3');
  ww.forEach((p) => fadeOut(p, t1 - 0.05, { d: 0.3 }));
  sfx('whoosh', t1, { g: 0.45, p: 0.5 });
  M.cpu.paint(t1 + 0.3, null);
  M.ram.paint(rng(0, 12).reverse(), t1 + 0.3, null, { st: 0.025 });
  M.disk.paint(rng(0, 8).reverse(), t1 + 0.35, null, { st: 0.03 });
  [g1, g2].forEach((g) => fadeOut(g, Q(T('x1', '虚拟机监控器')) - 0.5, { x: -16, d: 0.4 }));
  const q = R.gapQ;
  // 那真实的硬件：框出这一套空着的真硬件
  const tReal = Q(T('x1', '真实的硬件')) - 0.1;
  const realRing = h('div', 'blk', world); px(realRing, RACK.x - 6, RACK.hwY - 6, RACK.w + 12, M.h + 12); css(realRing, { border: '4px solid var(--steel)' });
  realRing.dataset.name = '真实的硬件';
  fadeIn(realRing, tReal, { y: 0, d: 0.3 }); sfx('tick', tReal, { p: 0.2 });
  const tQ = Q(T('x1', '谁来分')) - 0.1;
  A(q).at(tQ, { s: 1.3 }, 0.3, 'back'); sfx('pop', tQ, { p: -0.3 });
  flash(world, RACK.vmX + 12, RACK.monY, RACK.vmW - 24, 96, 'var(--amber)', tQ, 0.45, 1.0, gapMark);
  // 一层叫虚拟机监控器的软件：整条插进空档
  // 名字在左；右边先空着（英文名在注解里），映射线与数据从右边穿过去。换成 Xen 时右边写上「开源的监控器」
  const mon = board(world, { x: RACK.x, y: RACK.monY, w: RACK.w, h: 96, name: '虚拟机监控器', sub: ' ', kind: 'os', lit: true });
  const tM = Q(T('x1', '虚拟机监控器')) - 0.1;
  wipeIn(mon, tM, 'l', 0.5); powerOn(mon, tM, 0.01); sfx('thud', tM + 0.15);
  [gapMark, q].forEach((e) => fadeOut(e, tM + 0.1, { d: 0.25 }));
  fadeOut(realRing, tM + 0.4, { d: 0.4 });
  gauge(tM + 0.3, 'Linux 客体', 1);
  // 分：监控器自己占两格（青柠），给这台虚拟机划出四格内存、两格磁盘、处理器（客体色）；虚线把虚拟的三样连到分给它的那一段
  const ovBack = overlay(world), ovFront = overlay(world);
  const tP = tM + 0.65;
  M.ram.paint([0, 1], tP, 'ac', { st: 0.08 }); sfx('tick', tP, { g: 0.5, p: 0.6 });
  M.ram.paint([2, 3, 4, 5], tP + 0.35, 'guest', { st: 0.07 });
  M.disk.paint([0, 1], tP + 0.55, 'guest', { st: 0.08 });
  M.cpu.paint(tP + 0.45, 'guest');
  sfx('blip', tP + 0.35, { g: 0.5, p: -0.2 });
  // 映射线先在虚拟机与监控器之间的缝里横着走，再竖着穿过监控器落到真器件上：不压监控器上的字
  const my = RACK.monY + 48, tX2 = Q(T('x2')) - 0.2, gy = RACK.vmY + 202 + 14;
  const rs = M.ram.span(2, 5), dsx = M.disk.sectors[0].cx;
  const maps = [
    mapLine(ovBack, ovFront, [vb.cpu.bottom, [vb.cpu.cx, gy - 7], [M.cpu.cx, gy - 7], M.cpu.top], tP + 0.45, tX2),
    mapLine(ovBack, ovFront, [vb.ram.bottom, [vb.ram.cx, gy], [rs.cx, gy], rs.top], tP + 0.35, tX2),
    mapLine(ovBack, ovFront, [vb.disk.bottom, [vb.disk.cx, gy + 7], [dsx, gy + 7], [dsx, M.disk.sectors[0].cy - 10]], tP + 0.55, tX2),
  ];
  const gM = gloss(world, '虚拟机监控器', '<b>虚拟机监控器</b>（Hypervisor）：掌管真实硬件的一层软件，把处理器、内存、磁盘分给它上面的各台虚拟机', 1100, 300, 560);
  const lead1 = wire(ov, `M1384,${300 + 136} L1384,${RACK.monY}`, 'ac', { w: 3 });
  fadeIn(gM, tM + 0.55, { x: 16, y: 0 }); drawIn(lead1, tM + 0.75, 0.35); sfx('tick', tM + 0.55, { p: 0.4 });

  // ── 客体以为自己直接管着硬件，其实监控器在背后接手：一次磁盘写入的路线 ──
  const vdx = vb.disk.cx, vdy = vb.disk.cy;
  const sec = M.disk.sectors[1], dTop = M.disk.top[1];
  const tr1 = wire(ov, `M${vdx},${RACK.osY + 96} L${vdx},${vb.disk.top[1]}`, 'amber', { w: 5 });
  const tr2 = wire(ov, `M${vdx},${vb.disk.bottom[1]} L${vdx},${my}`, 'amber', { w: 5 });
  const tr3 = wire(ov, `M${vdx},${my} L${sec.cx},${my} L${sec.cx},${dTop}`, 'amber', { w: 5 });
  // 压在青柠色板上的那两段先垫一条深色的衬线，琥珀色才看得清
  const ov2 = overlay(world);
  const cas2 = wire(ov2, `M${vdx},${vb.disk.bottom[1]} L${vdx},${my}`, 'acink', { w: 11 }), cas3 = wire(ov2, `M${vdx},${my} L${sec.cx},${my} L${sec.cx},${dTop}`, 'acink', { w: 11 });
  [cas2, cas3].forEach((c) => { c.setAttribute('stroke', C.acink); });
  [tr1, tr2, tr3].forEach((p) => ov2.appendChild(p));
  const pk = pkt(world, vdx, RACK.osY + 70, 26);
  const ta = Q(T('x2', '客体')) - 0.1, tb = Q(T('x2', '其实')) - 0.1, tc = Q(T('x2', '接手')) - 0.35;
  flash(grp, RACK.vmX + 12, RACK.osY, RACK.vmW - 24, 96, 'var(--guest)', ta - 0.2, 0.55, 1.0, R.linux);
  // 客体眼里，这条虚线板就是它的硬件：亮成硬件的钢灰
  flash(grp, RACK.vmX + 12, RACK.vmY + 120, RACK.vmW - 24, 70, 'var(--steel)', Q(T('x2', '直接管着')) - 0.1, 0.45, 1.0, vb.el);
  fadeIn(pk, ta, { y: -10, d: 0.25 });
  travel(pk, ta + 0.2, [[vdx, RACK.osY + 70], [vdx, vdy]], 260); drawIn(tr1, ta + 0.2, 0.25);
  sfx('blip', ta + 0.2, { p: -0.3 });
  // 客体以为写进了磁盘：虚拟磁盘上一格亮成琥珀色。其实那块盘是虚的，数据继续往下，被监控器接住
  const tLand = ta + 0.45;
  vb.disk.paint(2, tLand, 'amber'); vb.disk.paint(2, tb + 0.6, 'guest');
  A(pk).at(tLand, { o: 0 }, 0.12).at(tb - 0.1, { o: 1 }, 0.12);
  sfx('drive', tLand, { g: 0.6, p: -0.3 });
  travel(pk, tb, [[vdx, vdy], [vdx, my]], 500); drawIn(tr2, tb, 0.3); drawIn(cas2, tb, 0.3); sfx('blip', tb, { g: 0.8, p: -0.3 });
  const catchBox = h('div', 'blk', world); px(catchBox, vdx - 30, my - 30, 60, 60); css(catchBox, { border: '4px solid var(--acink)' });
  catchBox.dataset.name = '截下';
  popIn(catchBox, tb + 0.3); fadeOut(catchBox, tc + 1.2, { d: 0.3 });
  // 被监控器接住：整条监控器亮一下琥珀色，再慢慢退回
  const monFlash = h('div', 'blk', world); px(monFlash, RACK.x, RACK.monY, RACK.w, 96); css(monFlash, { background: 'var(--amber)' }); monFlash.dataset.name = '监控器接住';
  mon.parentNode.insertBefore(monFlash, mon.nextSibling);
  A(monFlash).from({ o: 0 }).at(tb + 0.3, { o: 0.6 }, 0.2).at(tb + 0.55, { o: 0 }, 1.0);
  const tArr = travel(pk, tc, [[vdx, my], [sec.cx, my], [sec.cx, sec.cy]], 900); drawIn(tr3, tc, 0.95); drawIn(cas3, tc, 0.95);
  sfx('blip', tc, { g: 0.9, p: 0.4 });
  // 真正落盘的是真磁盘上分给它的那一格：先亮琥珀色，再回到客体色
  M.disk.paint(1, tArr - 0.05, 'amber'); M.disk.paint(1, tArr + 1.2, 'guest');
  sfx('drive', tArr, { g: 0.8, p: 0.5 });
  A(pk).at(tArr, { o: 0, s: 0.3 }, 0.25, 'io3');
  const tX3 = T('x3');
  [tr1, tr2, tr3, cas2, cas3].forEach((e) => fadeOut(e, tX3, { d: 0.4 }));

  // ── 按监控器放在哪一层，分成两类。先看开源的 Xen ──
  const where = tag(world, '在哪一层？', 62, RACK.monY + 26, 'amber');
  const tW = Q(T('x3', '哪一层')) - 0.1;
  fadeIn(where, tW, { x: -20, y: 0 }); sfx('tick', tW, { p: -0.6 });
  A(grp).at(tW, { o: 0.45 }, 0.4);
  const tXen = Q(T('x3', 'Xen')) - 0.1;
  rename(mon, tXen, 'Xen', '开源的监控器');
  A(mon.lit).at(tXen - 0.25, { cl: 0.15 }, 0.2, 'io3').at(tXen, { cl: 1 }, 0.3, 'out3');   // 换名时那块板闪回一下：先退下去，再灌满
  sfx('pop', tXen, { g: 0.8 });
  const tX4 = T('x4');
  [gM, lead1].forEach((e) => fadeOut(e, tX4 - 0.2, { d: 0.35 }));
  fadeOut(where, tX4 - 0.2, { d: 0.3 });

  // ── 开机后，Xen 直接跑在裸金属上：从头讲起，开机前还没有谁分到内存（格子表示分给了谁），磁盘上存着的东西还在；Xen 先跑起来，内存条上先有它那两格 ──
  const tBoot = Q(T('x4', '开机')) - 0.1;
  A(grp).at(tBoot, { o: 0.22 }, 0.35);
  powerOff(mon, tBoot, 0.35);
  M.ram.paint(rng(0, 6).reverse(), tBoot, null, { st: 0.03 }); M.cpu.paint(tBoot, null);
  sfx('beep', tBoot + 0.35, { g: 0.7 });
  const tOn = Q(T('x4', 'Xen'));
  powerOn(mon, tOn, 0.55); sfx('thud', tOn + 0.2, { g: 0.8 });
  M.ram.paint([0, 1], tOn + 0.3, 'ac', { st: 0.08 }); M.cpu.paint(tOn + 0.3, 'ac');
  const tBM = Q(T('x4', '裸金属')) - 0.1;
  keyed(M.nm).at(tBM, { html: '裸金属' });
  const em = txt(M.el, 'mono steel', 'bare metal', 28, 96); css(em, { fontSize: '24px', fontStyle: 'italic', fontWeight: 600 });
  A(M.nm).at(tBM, { y: -14 }, 0.3);
  fadeIn(em, tBM + 0.15, { x: -12, y: 0 });
  const hwFlash = h('div', 'blk', world); px(hwFlash, RACK.x - 6, RACK.hwY - 6, RACK.w + 12, M.h + 12); css(hwFlash, { border: '4px solid var(--steel)' });
  hwFlash.dataset.name = '裸金属外框';
  fadeIn(hwFlash, tBM, { y: 0, d: 0.3 }); sfx('tick', tBM, { g: 0.7 });
  // 注解放在右上角空着的地方（客体这时在左边、压暗）；讲到第一类之前收走，给第一类的注解让位
  const gB = gloss(world, '裸金属', '<b>裸金属</b>（bare metal）：没装任何操作系统的硬件本身', 1100, 236, 560);
  fadeIn(gB, tBM + 0.35, { x: 16, y: 0 });
  fadeOut(gB, Q(T('x8')) - 0.6, { x: 16, d: 0.35 });

  // ── 就是没装操作系统、光秃秃的硬件：把 Xen 抬起来，中间什么都没有 ──
  const tLift = Q(T('x5')) - 0.1, lift = -84;
  [mon, grp].forEach((e) => A(e).at(tLift, { y: lift }, 0.5));
  sfx('whoosh', tLift, { g: 0.4 });
  const slot = h('div', 'blk', world); px(slot, RACK.x, RACK.monY + 14, RACK.w, 70); css(slot, { border: '2px dashed var(--steel)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  h('span', 't-n steel', slot, '没有操作系统'); slot.dataset.name = '空位';
  fadeIn(slot, tLift + 0.35, { y: 0, d: 0.35 }); sfx('tick', tLift + 0.4, { g: 0.5 });
  const tDown = Q(T('x6')) - 0.15;
  fadeOut(slot, tDown - 0.1, { d: 0.25 });
  [mon, grp].forEach((e) => A(e).at(tDown, { y: 0 }, 0.4, 'out3'));
  sfx('thud', tDown + 0.35, { g: 0.5 });
  fadeOut(hwFlash, tDown, { d: 0.4 });

  // ── Xen 随后启动一套负责管理的 Linux：Dom0 落在 Xen 的左边，客体挪到右边。Xen 给 Dom0 划出三格内存 ──
  const shift = 1076 - RACK.vmX;
  const tMove = Q(T('x6', '随后')) - 0.1;
  A(grp).at(tMove, { x: shift }, 0.6);
  sfx('whoosh', tMove, { g: 0.5, p: 0.4 });
  // Dom0 只画 vCPU 与内存：Xen 调度它的 vCPU、管它的内存；它通常用自己的驱动直接碰真设备，不画虚拟磁盘
  const dom0 = vmCard(world, { x: RACK.vmX, y: RACK.vmY, w: RACK.vmW, name: 'Dom0', sub: '负责管理的 Linux', labels: ['vCPU', '内存'] });
  const tD = Q(T('x6', '负责管理')) - 0.1;
  dropIn(dom0.frame, tD, { y: -80 }); sfx('thud', tD + 0.2, { p: -0.4 });
  dom0.vb.cpu.paint(tD + 0.5, 'guest'); dom0.vb.ram.paint(rng(0, 6), tD + 0.55, 'guest', { st: 0.04 });
  M.ram.paint([2, 3, 4], tD + 0.75, 'guest', { st: 0.07 }); M.cpu.paint(tD + 0.75, 'guest');
  const ds = M.ram.span(2, 4), tX8 = Q(T('x8')) - 0.2;
  mapLine(ovBack, ovFront, [dom0.vb.ram.bottom, [dom0.vb.ram.cx, gy], [ds.cx, gy], ds.top], tD + 0.65, tX8);
  sfx('blip', tD + 0.75, { g: 0.5, p: -0.3 });
  const gD = gloss(world, 'Dom0', '<b>Dom0</b>：Xen 自动启动的管理用虚拟机，通常是 Linux', RACK.vmX, 196, 780);
  fadeIn(gD, tD + 0.3, { x: -16, y: 0 }); sfx('tick', tD + 0.3, { p: -0.4 });
  // 连它也是 Xen 上的一台虚拟机：贴上同样的标签；客体亮回来，Xen 也给它划出四格，和 Dom0 一个待遇
  const dtag = tag(world, '系统虚拟机', RACK.vmX, RACK.vmY - 44);
  const tV = Q(T('x7', '虚拟机')) - 0.2;
  popIn(dtag, tV); sfx('pop', tV, { p: -0.4 });
  const tBack = Q(T('x7'));
  A(grp).at(tBack, { o: 1 }, 0.5);
  M.ram.paint([5, 6, 7, 8], tBack + 0.35, 'guest', { st: 0.07 });
  const gs = M.ram.span(5, 8);
  mapLine(ovBack, ovFront, [[vb.ram.bottom[0] + shift, vb.ram.bottom[1]], [vb.ram.cx + shift, gy], [gs.cx, gy], gs.top], tBack + 0.3, tX8);
  sfx('tick', tBack + 0.1, { g: 0.5, p: 0.4 }); sfx('blip', tBack + 0.4, { g: 0.5, p: 0.3 });

  // ── 第一类，也叫裸金属型：右边一道括号把 Xen 和裸金属框在一起 ──
  const tK = Q(T('x8', '第一类')) - 0.1;
  const brk = h('div', 'blk', world); px(brk, 1678, RACK.monY, 20, RACK.hwY + M.h - RACK.monY); css(brk, { borderTop: '4px solid var(--ac)', borderRight: '4px solid var(--ac)', borderBottom: '4px solid var(--ac)' });
  brk.dataset.name = '括号';
  wipeIn(brk, Q(T('x8', '裸金属')) - 0.1, 't', 0.4);
  const k1 = tag(world, '第一类', 1712, (RACK.monY + RACK.hwY + M.h) / 2 - 22);
  popIn(k1, tK); sfx('chime', tK, { g: 0.8, p: 0.6 });
  const gK = gloss(world, '第一类', '<b>第一类</b>（Type 1）：所有虚拟机连同 Dom0，都排在监控器上', 1076, 196, 600);
  fadeIn(gK, Q(T('x8')) - 0.1, { x: 16, y: 0 });
  gauge(tK, 'Linux 客体', 1);

  // 停留：前半段与 open 的结尾同一个机位；Windows 退场后极慢地向左横移
  const tStart = T('x3');
  cam.track(s.start, { x: 960, y: VH / 2, z: 1 }, [[tStart, { x: 932 }, s.end - tStart - 0.1, { ease: 'none', sfx: false }]]);
});
