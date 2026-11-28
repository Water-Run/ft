/* SPDX-License-Identifier: GPL-3.0-or-later */
// 第一类：监控器插进开场留下的空档 → 客体的一次磁盘写入被它截下、代办 → 这块板就是 Xen → 开机：裸金属上先亮 Xen →
// Xen 再起一台负责管理的 Linux（Dom0），它也是一台虚拟机 → 第一类，裸金属型。
// 开头的版面与 open 的结尾逐像素相同（buildOpenRack），两场直接接上。
// 改名：板卡与它的亮层各有一份名字，一起换
function rename(b, t, name, sub) {
  for (const host of [b, b.lit].filter(Boolean)) {
    const nb = host.querySelector(':scope > b'), ns = host.querySelector(':scope > span');
    if (nb && name != null) keyed(nb).at(t, { html: name });
    if (ns && sub != null) keyed(ns).at(t, { html: sub });
  }
}
scene('type1', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const R = buildOpenRack(world, '客体系统');
  const { ov, hw, chipTop, winB, ww, g1, g2, gapMark } = R;
  // 客体这台虚拟机打成一组，后面整组挪到右边
  const grp = h('div', 'abs', world); px(grp, 0, 0, 1920, VH);
  const gov = overlay(grp);
  R.vw.forEach((p) => gov.appendChild(p));
  [R.vhw, R.linux, R.vframe, R.vtag].forEach((e) => grp.appendChild(e));
  grp.dataset.name = '客体虚拟机';

  // ── 那真实的硬件谁来分？ ──
  // 换场的同时，Windows 退到右边去：这一场只看客体这台虚拟机
  const t1 = s.start + 0.25;
  A(winB).at(t1, { x: 360, o: 0 }, 0.5, 'in3');
  ww.forEach((p) => fadeOut(p, t1 - 0.05, { d: 0.3 }));
  sfx('whoosh', t1, { g: 0.45, p: 0.5 });
  [g1, g2].forEach((g) => fadeOut(g, Q(T('x1', '虚拟机监控器')) - 0.5, { x: -16, d: 0.4 }));
  const q = R.gapQ;
  // 那真实的硬件：三块真芯片亮起来（谁来分它们？）
  const tReal = Q(T('x1', '真实的硬件')) - 0.1;
  const realLit = ['CPU', '内存', '磁盘'].map((k, i) => {
    const [cx, cy] = chipTop(k);
    const c = chip(world, k, cx - 100, cy, 200, 56, ''); css(c, { background: 'var(--steel)', color: 'var(--acink)', borderColor: 'var(--steel)' }); c.dataset.overlapOk = '1';
    fadeIn(c, tReal + i * 0.1, { y: 0, d: 0.25 });
    return c;
  });
  sfx('tick', tReal, { p: 0.2 });
  const tQ = Q(T('x1', '谁来分')) - 0.1;
  A(q).at(tQ, { s: 1.3 }, 0.3, 'back'); sfx('pop', tQ, { p: -0.3 });
  flash(world, RACK.vmX + 12, RACK.monY, RACK.vmW - 24, 96, 'var(--amber)', tQ, 0.45, 1.0, gapMark);
  // 一层叫虚拟机监控器的软件：整条插进空档
  const mon = board(world, { x: RACK.x, y: RACK.monY, w: RACK.w, h: 96, name: '虚拟机监控器', sub: 'Hypervisor', kind: 'os', lit: true });
  const tM = Q(T('x1', '虚拟机监控器')) - 0.1;
  wipeIn(mon, tM, 'l', 0.5); powerOn(mon, tM, 0.01); sfx('thud', tM + 0.15);
  [gapMark, q].forEach((e) => fadeOut(e, tM + 0.1, { d: 0.25 }));
  realLit.forEach((c) => fadeOut(c, tM + 0.4, { d: 0.4 }));
  gauge(tM + 0.3, 'Linux 客体', 1);
  const gM = gloss(world, '虚拟机监控器', '<b>虚拟机监控器</b>（Hypervisor）：掌管真实硬件的一层软件，把处理器、内存、磁盘分给它上面的各台虚拟机', 1100, 300, 560);
  const lead1 = wire(ov, `M1384,${300 + 136} L1384,${RACK.monY}`, 'ac', { w: 3 });
  fadeIn(gM, tM + 0.55, { x: 16, y: 0 }); drawIn(lead1, tM + 0.75, 0.35); sfx('tick', tM + 0.55, { p: 0.4 });

  // ── 客体以为自己直接管着硬件，其实监控器在背后接手：一次磁盘写入的路线 ──
  const vx = RACK.vmX + 12 + 2 + R.vchips['磁盘'].offsetLeft + 54;            // 客体那块虚拟磁盘的中心
  const [dx, dy] = chipTop('磁盘');                                           // 真磁盘的上沿
  const vy = RACK.vmY + 120 + 2 + 10 + 23, my = RACK.monY + 48;
  const tr1 = wire(ov, `M${vx},${RACK.osY + 96} L${vx},${vy - 23}`, 'amber', { w: 5 });
  const tr2 = wire(ov, `M${vx},${vy + 23} L${vx},${my}`, 'amber', { w: 5 });
  const tr3 = wire(ov, `M${vx},${my} L${dx},${my} L${dx},${dy}`, 'amber', { w: 5 });
  // 线压在板上：这块叠加层要在监控器板之上
  // 压在青柠色板上的那两段先垫一条深色的衬线，琥珀色才看得清
  const ov2 = overlay(world);
  const cas2 = wire(ov2, `M${vx},${vy + 23} L${vx},${my}`, 'acink', { w: 11 }), cas3 = wire(ov2, `M${vx},${my} L${dx},${my} L${dx},${dy}`, 'acink', { w: 11 });
  [cas2, cas3].forEach((c) => { c.setAttribute('stroke', '#192318'); });
  [tr1, tr2, tr3].forEach((p) => ov2.appendChild(p));
  const pk = pkt(world, vx, RACK.osY + 70, 30);
  const ta = Q(T('x2', '客体')) - 0.1, tb = Q(T('x2', '其实')) - 0.1, tc = Q(T('x2', '接手')) - 0.35;
  flash(grp, RACK.vmX + 12, RACK.osY, RACK.vmW - 24, 96, 'var(--guest)', ta - 0.2, 0.55, 1.0, R.linux);
  flash(grp, RACK.vmX + 12, RACK.vmY + 120, RACK.vmW - 24, 70, 'var(--steel)', Q(T('x2', '直接管着')) - 0.1, 0.6, 1.0, R.vhw);
  flash(world, RACK.x, RACK.hwY, RACK.w, 100, 'var(--steel)', Q(T('x2', '硬件')) - 0.1, 0.4, 0.9, hw);   // 它以为管着的「硬件」：真硬件那块亮一下，数据却还停在虚拟磁盘里   // 客体眼里，这条虚拟硬件就是硬件：亮成硬件的钢灰
  fadeIn(pk, ta, { y: -10, d: 0.25 });
  travel(pk, ta + 0.2, [[vx, RACK.osY + 70], [vx, vy]], 260); drawIn(tr1, ta + 0.2, 0.25);
  sfx('blip', ta + 0.2, { p: -0.3 });
  // 客体以为写进了磁盘；其实那块磁盘是虚拟的，数据继续往下，被监控器接住
  const vdisk = R.vchips['磁盘'];
  const vb = box(vdisk, world);
  const fill = h('div', 'blk', grp); px(fill, vb.x + 2, vb.y + 2, 108, 46); css(fill, { background: 'var(--amber)', color: 'var(--acink)', font: '700 26px "Sans SC"', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  fill.textContent = '磁盘'; fill.dataset.overlapOk = '1'; fill.dataset.name = '写进虚拟磁盘';
  fadeIn(fill, ta + 0.4, { y: 0, d: 0.2 }); fadeOut(fill, tb + 0.35, { d: 0.3 });
  A(pk).at(ta + 0.45, { o: 0 }, 0.12).at(tb - 0.1, { o: 1 }, 0.12);          // 落进虚拟磁盘时藏起来，不压住「磁盘」二字；往下走时再出来
  sfx('drive', ta + 0.4, { g: 0.6, p: -0.3 });
  travel(pk, tb, [[vx, vy], [vx, my]], 500); drawIn(tr2, tb, 0.3); drawIn(cas2, tb, 0.3); sfx('blip', tb, { g: 0.8, p: -0.3 });
  const catchBox = h('div', 'blk', world); px(catchBox, vx - 34, my - 34, 68, 68); css(catchBox, { border: '4px solid var(--acink)' });
  catchBox.dataset.name = '截下';
  popIn(catchBox, tb + 0.3); fadeOut(catchBox, tc + 1.2, { d: 0.3 });
  // 被监控器接住：整条监控器亮一下琥珀色，再慢慢退回
  const monFlash = h('div', 'blk', world); px(monFlash, RACK.x, RACK.monY, RACK.w, 96); css(monFlash, { background: 'var(--amber)' }); monFlash.dataset.name = '监控器接住';
  mon.parentNode.insertBefore(monFlash, mon.nextSibling);
  A(monFlash).from({ o: 0 }).at(tb + 0.3, { o: 0.6 }, 0.2).at(tb + 0.55, { o: 0 }, 1.0);
  travel(pk, tc, [[vx, my], [dx, my], [dx, dy + 28]], 900); drawIn(tr3, tc, 0.95); drawIn(cas3, tc, 0.95);
  sfx('blip', tc, { g: 0.9, p: 0.4 });
  const realHot = chip(world, '磁盘', dx - 100, dy, 200, 56, 'hot'); realHot.dataset.overlapOk = '1';
  fadeIn(realHot, tc + 0.95, { y: 0, d: 0.2 }); sfx('tick', tc + 0.95, { p: 0.5 });
  A(pk).at(tc + 1.05, { o: 0, s: 0.3 }, 0.3, 'io3');
  const tX3 = T('x3');
  [tr1, tr2, tr3, cas2, cas3, realHot].forEach((e) => fadeOut(e, tX3, { d: 0.4 }));

  // ── 按监控器放在哪一层，分成两类。先看开源的 Xen ──
  const where = tag(world, '在哪一层？', 62, RACK.monY + 26, 'amber');
  const tW = Q(T('x3', '哪一层')) - 0.1;
  fadeIn(where, tW, { x: -20, y: 0 }); sfx('tick', tW, { p: -0.6 });
  A(grp).at(tW, { o: 0.45 }, 0.4);
  const tXen = Q(T('x3', 'Xen')) - 0.1;
  rename(mon, tXen, 'Xen', '开源的监控器 · Hypervisor');
  A(mon.lit).at(tXen - 0.25, { cl: 0.15 }, 0.2, 'io3').at(tXen, { cl: 1 }, 0.3, 'out3');   // 换名时那块板闪回一下：先退下去，再灌满
  sfx('pop', tXen, { g: 0.8 });
  const tX4 = T('x4');
  [gM, lead1].forEach((e) => fadeOut(e, tX4 - 0.2, { d: 0.35 }));
  fadeOut(where, tX4 - 0.2, { d: 0.3 });

  // ── 开机后，Xen 直接跑在裸金属上 ──
  const tBoot = Q(T('x4', '开机')) - 0.1;
  A(grp).at(tBoot, { o: 0.22 }, 0.35);
  powerOff(mon, tBoot, 0.35);
  sfx('beep', tBoot + 0.35, { g: 0.7 });
  const tOn = Q(T('x4', 'Xen'));
  powerOn(mon, tOn, 0.55); sfx('thud', tOn + 0.2, { g: 0.8 });
  const hwName = hw.querySelector(':scope > b');
  const tBM = Q(T('x4', '裸金属')) - 0.1;
  keyed(hwName).at(tBM, { html: '裸金属' });
  const em = txt(hw, 'mono steel', 'bare metal', 166, 30); css(em, { fontSize: '26px', fontStyle: 'italic', fontWeight: 600 });
  fadeIn(em, tBM + 0.15, { x: -12, y: 0 });
  const hwFlash = h('div', 'blk', world); px(hwFlash, RACK.x - 6, RACK.hwY - 6, RACK.w + 12, 112); css(hwFlash, { border: '4px solid var(--steel)' });
  hwFlash.dataset.name = '裸金属外框';
  fadeIn(hwFlash, tBM, { y: 0, d: 0.3 }); sfx('tick', tBM, { g: 0.7 });
  const gB = gloss(world, '裸金属', '<b>裸金属</b>（bare metal）：没装任何操作系统的硬件本身', RACK.x, RACK.hwY + 126, 1400);
  fadeIn(gB, tBM + 0.35, { y: 10 });

  // ── 就是没装操作系统、光秃秃的硬件：把 Xen 抬起来，中间什么都没有 ──
  const tLift = Q(T('x5')) - 0.1, lift = -84;
  [mon, grp].forEach((e) => A(e).at(tLift, { y: lift }, 0.5));
  sfx('whoosh', tLift, { g: 0.4 });
  const slot = h('div', 'blk', world); px(slot, RACK.x, RACK.monY + 14, RACK.w, 70); css(slot, { border: '2px dashed var(--steel)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  const slotT = h('span', 't-n steel', slot, '没有操作系统'); slot.dataset.name = '空位';
  fadeIn(slot, tLift + 0.35, { y: 0, d: 0.35 }); sfx('tick', tLift + 0.4, { g: 0.5 });
  const tDown = Q(T('x6')) - 0.15;
  fadeOut(slot, tDown - 0.1, { d: 0.25 });
  [mon, grp].forEach((e) => A(e).at(tDown, { y: 0 }, 0.4, 'out3'));
  sfx('thud', tDown + 0.35, { g: 0.5 });
  fadeOut(hwFlash, tDown, { d: 0.4 });

  // ── Xen 随后启动一套负责管理的 Linux：Dom0 落在 Xen 的左边，客体挪到右边 ──
  const shift = 1076 - RACK.vmX;
  const tMove = Q(T('x6', '随后')) - 0.1;
  A(grp).at(tMove, { x: shift }, 0.6);
  sfx('whoosh', tMove, { g: 0.5, p: 0.4 });
  // Dom0 只画 vCPU 与内存：Xen 调度它的 vCPU、管它的内存；它通常用自己的驱动直接碰真设备，不画虚拟磁盘
  const dom0 = vmCard(world, { x: RACK.vmX, y: RACK.vmY, w: RACK.vmW, name: 'Dom0', sub: '负责管理的 Linux', labels: ['vCPU', '内存'] });
  const tD = Q(T('x6', '负责管理')) - 0.1;
  dropIn(dom0.frame, tD, { y: -80 }); sfx('thud', tD + 0.2, { p: -0.4 });
  const gD = gloss(world, 'Dom0', '<b>Dom0</b>：Xen 自动启动的管理用虚拟机，通常是 Linux', RACK.vmX, 196, 780);
  fadeIn(gD, tD + 0.3, { x: -16, y: 0 }); sfx('tick', tD + 0.3, { p: -0.4 });
  // 连它也是 Xen 上的一台虚拟机：贴上同样的标签，客体也亮回来
  const dtag = tag(world, '系统虚拟机', RACK.vmX, RACK.vmY - 44);
  const tV = Q(T('x7', '虚拟机')) - 0.2;
  popIn(dtag, tV); sfx('pop', tV, { p: -0.4 });
  A(grp).at(Q(T('x7')), { o: 1 }, 0.5);
  sfx('tick', Q(T('x7')) + 0.1, { g: 0.5, p: 0.4 });

  // ── 第一类，也叫裸金属型：右边一道括号把 Xen 和裸金属框在一起 ──
  const tK = Q(T('x8', '第一类')) - 0.1;
  const brk = h('div', 'blk', world); px(brk, 1678, RACK.monY, 20, RACK.hwY + 100 - RACK.monY); css(brk, { borderTop: '4px solid var(--ac)', borderRight: '4px solid var(--ac)', borderBottom: '4px solid var(--ac)' });
  brk.dataset.name = '括号';
  wipeIn(brk, Q(T('x8', '裸金属')) - 0.1, 't', 0.4);
  const k1 = tag(world, '第一类', 1712, RACK.monY + 92);
  popIn(k1, tK); sfx('chime', tK, { g: 0.8, p: 0.6 });
  const gK = gloss(world, '第一类', '<b>第一类</b>（Type 1）：所有虚拟机连同 Dom0，都排在监控器上', 1076, 196, 600);
  fadeIn(gK, Q(T('x8')) - 0.1, { x: 16, y: 0 });
  gauge(tK, 'Linux 客体', 1);

  // 停留：前半段与 open 的结尾同一个机位；Windows 退场后极慢地向左横移
  const tStart = T('x3');
  cam.track(s.start, { x: 960, y: VH / 2, z: 1 }, [[tStart, { x: 932 }, s.end - tStart - 0.1, { ease: 'none', sfx: false }]]);
});
