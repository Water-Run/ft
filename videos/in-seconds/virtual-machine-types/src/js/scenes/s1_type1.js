/* SPDX-License-Identifier: GPL-3.0-or-later */
// 第一类（排在第二类之后）：那第一类呢？把 Windows 这层去掉——Windows 连同它上面的两个程序、disk.vdi 一起抽走 →
// 监控器带着虚拟机落下来，直接装在硬件上；这块板就是开源的 Xen → 开机：裸金属上先跑起 Xen，内存条上先有它那两格 →
// 把 Xen 抬起来，下面没有操作系统 → 没了 Windows，谁来管理这些虚拟机？Xen 启动一套负责管理的 Linux（Dom0），
// 它在内存条上也只分到一段，和客体一样是一台虚拟机 → 第一类，裸金属型。
// 开头的版面与 type2 的结尾逐像素相同（buildHosted + paintHostedEnd），两场直接接上。
scene('type1', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const P = buildHosted(world);
  paintHostedEnd(P, s.start - 0.5);
  const { ov, M, winB, wst, linux, vb, vframe, vst, vtag, vbox, apps, file, brk, k2, gK } = P;
  const drop = RACK.vmY - RACK.pcY;                       // 去掉 Windows 后，监控器与虚拟机往下落一层（124）
  // 客体这台虚拟机连同 VirtualBox 打成一组，后面整组往下落
  const grp = h('div', 'abs', world); px(grp, 0, 0, 1920, VH);
  const gov = overlay(grp);
  vst.forEach((p) => gov.appendChild(p));
  [vbox, vb.el, linux, vframe, vtag].forEach((e) => grp.appendChild(e));
  grp.dataset.name = '客体虚拟机';

  // ── 那第一类呢？上一场的括号与注解收走；Windows 那一层亮一下，然后连同它上面的程序一起抽走 ──
  const tX1 = Q(T('x1')) - 0.1;
  [brk, k2].forEach((e) => fadeOut(e, tX1, { d: 0.3 }));
  const tWn = Q(T('x1', 'Windows')) - 0.1;
  flash(world, RACK.x, RACK.monY, RACK.w, 96, 'var(--amber)', tWn, 0.45, 0.9, winB);
  const tRm = Q(T('x1', '去掉')) - 0.1;
  fadeOut(gK, Q(T('x2')) - 0.3, { x: -16, d: 0.35 });   // 第二类的定义留到监控器落下之前，抽走 Windows 时可以对照
  [winB, ...apps].forEach((e, i) => A(e).at(tRm + (i ? 0.06 : 0), { x: 240, o: 0 }, 0.5, 'in3'));
  fadeOut(file, tRm, { d: 0.3 });
  wst.forEach((p) => fadeOut(p, tRm - 0.05, { d: 0.25 }));
  sfx('whoosh', tRm, { g: 0.6, p: 0.5 });
  // 它占着的那些格子随之空出来：Windows 和它上面的程序都不在了
  M.cpu.paint(tRm + 0.35, null);
  M.ram.paint(rng(0, 12).reverse(), tRm + 0.35, null, { st: 0.025 });
  M.disk.paint(rng(0, 8).reverse(), tRm + 0.4, null, { st: 0.03 });
  // 空出来的那一层：虚线框
  const hole = h('div', 'blk', world); px(hole, RACK.x, RACK.monY, RACK.w, 96); css(hole, { border: '2px dashed var(--steel)' });
  hole.dataset.name = '空出来的一层';
  fadeIn(hole, tRm + 0.5, { y: 0, d: 0.35 });

  // ── 监控器直接装在硬件上：VirtualBox 那块板改叫「虚拟机监控器」，带着虚拟机落下来；落地后铺满整层。比如开源的 Xen ──
  const tMn = Q(T('x2', '监控器')) - 0.1;
  rename(vbox, tMn, '虚拟机监控器', ' ');
  sfx('pop', tMn, { g: 0.5, p: 0.4 });
  const tDrop = Q(T('x2', '直接装在')) - 0.1;
  A(grp).at(tDrop, { y: drop }, 0.5, 'in3');
  fadeOut(hole, tDrop + 0.4, { d: 0.2 });
  sfx('thud', tDrop + 0.5, { g: 0.9 });
  // 名字在左；右边先空着，映射线从中间穿过去。换成 Xen 时右边写上「开源的监控器」
  const mon = board(world, { x: RACK.x, y: RACK.monY, w: RACK.w, h: 96, name: '虚拟机监控器', sub: ' ', kind: 'os', lit: true });
  wipeIn(mon, tDrop + 0.5, 'r', 0.45); powerOn(mon, tDrop + 0.5, 0.01);
  A(vbox).at(tDrop + 0.85, { o: 0 }, 0.15);
  flash(world, RACK.x, RACK.hwY, RACK.w, M.h, 'var(--steel)', tDrop + 0.55, 0.3, 0.8, M.el);
  const tXen = Q(T('x2', 'Xen')) - 0.1;
  rename(mon, tXen, 'Xen', '开源的监控器');
  A(mon.lit).at(tXen - 0.25, { cl: 0.15 }, 0.2, 'io3').at(tXen, { cl: 1 }, 0.3, 'out3');   // 换名时那块板闪回一下：先退下去，再灌满
  sfx('pop', tXen, { g: 0.8 });

  // ── 开机后，Xen 直接跑在裸金属上：从开机讲起。内存条上还没有谁分到格子；Xen 先跑起来，先有它那两格，处理器归它 ──
  const tBoot = Q(T('x3', '开机')) - 0.1;
  A(grp).at(tBoot, { o: 0.22 }, 0.35);
  powerOff(mon, tBoot, 0.35);
  sfx('beep', tBoot + 0.35, { g: 0.7 });
  const tOn = Q(T('x3', 'Xen'));
  powerOn(mon, tOn, 0.55); sfx('thud', tOn + 0.2, { g: 0.8 });
  M.ram.paint([0, 1], tOn + 0.3, 'ac', { st: 0.08 }); M.cpu.paint(tOn + 0.3, 'ac');
  const tBM = Q(T('x3', '裸金属')) - 0.1;
  keyed(M.nm).at(tBM, { html: '裸金属' });
  const em = txt(M.el, 'mono steel', 'bare metal', 28, 96); css(em, { fontSize: '24px', fontStyle: 'italic', fontWeight: 600 });
  A(M.nm).at(tBM, { y: -14 }, 0.3);
  fadeIn(em, tBM + 0.15, { x: -12, y: 0 });
  const hwFlash = h('div', 'blk', world); px(hwFlash, RACK.x - 6, RACK.hwY - 6, RACK.w + 12, M.h + 12); css(hwFlash, { border: '4px solid var(--steel)' });
  hwFlash.dataset.name = '裸金属外框';
  fadeIn(hwFlash, tBM, { y: 0, d: 0.3 }); sfx('tick', tBM, { g: 0.7 });
  const gB = gloss(world, '裸金属', '<b>裸金属</b>（bare metal）：没装任何操作系统的硬件本身', RACK.x, 236, 740);
  fadeIn(gB, tBM + 0.35, { x: -16, y: 0 });
  fadeOut(gB, Q(T('x6', '负责管理')) - 0.3, { x: -16, d: 0.3 });

  // ── 就是没装操作系统、光秃秃的硬件：把 Xen 抬起来，中间什么都没有 ──
  const tLift = Q(T('x4')) - 0.1, lift = -84;
  A(mon).at(tLift, { y: lift }, 0.5); A(grp).at(tLift, { y: drop + lift }, 0.5);
  sfx('whoosh', tLift, { g: 0.4 });
  const gap = h('div', 'blk', world); px(gap, RACK.x, RACK.monY + 14, RACK.w, 70); css(gap, { border: '2px dashed var(--steel)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  h('span', 't-n steel', gap, '没有操作系统'); gap.dataset.name = '空位';
  fadeIn(gap, tLift + 0.35, { y: 0, d: 0.35 }); sfx('tick', tLift + 0.4, { g: 0.5 });
  const tDown = Q(Tend('x4')) + 0.1;
  fadeOut(gap, tDown - 0.1, { d: 0.25 });
  A(mon).at(tDown, { y: 0 }, 0.4, 'out3'); A(grp).at(tDown, { y: drop }, 0.4, 'out3');
  sfx('thud', tDown + 0.35, { g: 0.5 });
  fadeOut(hwFlash, tDown, { d: 0.4 });

  // ── 没了 Windows，谁来管理这些虚拟机？左边空着的位置上打个问号 ──
  const tQ = Q(T('x5', '谁来管理')) - 0.1;
  const spot = h('div', 'blk', world); px(spot, RACK.vmX, RACK.vmY, RACK.vmW, 202); css(spot, { border: '2px dashed var(--line)' });
  spot.dataset.name = '谁来管理';
  const sq = txt(world, 'qmark', '?', RACK.vmX + RACK.vmW / 2 - 34, RACK.vmY + 30); sq.style.fontSize = '120px';
  fadeIn(spot, tQ, { y: 0, d: 0.3 }); popIn(sq, tQ + 0.1, 0.4); sfx('pop', tQ + 0.1, { g: 0.7, p: -0.4 });

  // ── Xen 会启动一套负责管理的 Linux：Dom0 落在那个位置上。Xen 给 Dom0 划出三格内存 ──
  // Dom0 只画 vCPU 与内存：Xen 调度它的 vCPU、管它的内存；它通常用自己的驱动直接碰真设备，不画虚拟磁盘
  // 映射线垫在 Xen 板下面：从虚拟内存条下来，钻进 Xen、从它底下出来落到分给它的格子（r5 压在板上，像把 Xen 劈成几段）
  const ovBack = overlay(world), ovFront = overlay(world);
  world.insertBefore(ovBack, mon); world.insertBefore(ovFront, mon);
  const gy = RACK.vmY + 202 + 14;
  const dom0 = vmCard(world, { x: RACK.vmX, y: RACK.vmY, w: RACK.vmW, name: 'Dom0', sub: '负责管理的 Linux', labels: ['vCPU', '内存'] });
  const tD = Q(T('x6', '负责管理')) - 0.1;
  [spot, sq].forEach((e) => fadeOut(e, tD - 0.1, { d: 0.2 }));
  dropIn(dom0.frame, tD, { y: -80 }); sfx('thud', tD + 0.2, { p: -0.4 });
  dom0.vb.cpu.paint(tD + 0.5, 'guest'); dom0.vb.ram.paint(rng(0, 6), tD + 0.55, 'guest', { st: 0.04 });
  M.ram.paint([2, 3, 4], tD + 0.75, 'guest', { st: 0.07 }); M.cpu.paint(tD + 0.75, 'guest');
  const ds = M.ram.span(2, 4), tX8 = Q(T('x8')) - 0.2;
  mapLine(ovBack, ovFront, [dom0.vb.ram.bottom, [dom0.vb.ram.cx, gy], [ds.cx, gy], ds.top], tD + 0.65, tX8);
  sfx('blip', tD + 0.75, { g: 0.5, p: -0.3 });
  const gD = gloss(world, 'Dom0', '<b>Dom0</b>：Xen 自动启动的管理用虚拟机，通常是 Linux', RACK.x, 236, 760);
  fadeIn(gD, tD + 0.3, { x: -16, y: 0 }); sfx('tick', tD + 0.3, { p: -0.4 });
  // ── 连它也是 Xen 上的一台虚拟机：贴上同样的标签；客体亮回来，Xen 也给它划出四格，和 Dom0 一个待遇 ──
  const dtag = tag(world, '系统虚拟机', RACK.vmX, RACK.vmY - 44);
  const tV = Q(T('x7', '虚拟机')) - 0.2;
  popIn(dtag, tV); sfx('pop', tV, { p: -0.4 });
  const tBack = Q(T('x7'));
  A(grp).at(tBack, { o: 1 }, 0.5);
  M.ram.paint([5, 6, 7, 8], tBack + 0.35, 'guest', { st: 0.07 });
  const gs = M.ram.span(5, 8);
  mapLine(ovBack, ovFront, [[vb.ram.bottom[0], vb.ram.bottom[1] + drop], [vb.ram.cx, gy], [gs.cx, gy], gs.top], tBack + 0.3, tX8);
  sfx('tick', tBack + 0.1, { g: 0.5, p: 0.4 }); sfx('blip', tBack + 0.4, { g: 0.5, p: 0.3 });

  // ── 第一类，也叫裸金属型：右边一道括号把 Xen 和裸金属框在一起 ──
  const tK = Q(T('x8', '第一类')) - 0.1;
  const brk1 = h('div', 'blk', world); px(brk1, 1678, RACK.monY, 20, RACK.hwY + M.h - RACK.monY); css(brk1, { borderTop: '4px solid var(--ac)', borderRight: '4px solid var(--ac)', borderBottom: '4px solid var(--ac)' });
  brk1.dataset.name = '括号';
  wipeIn(brk1, Q(T('x8', '裸金属')) - 0.1, 't', 0.4);
  const k1 = tag(world, '第一类', 1712, (RACK.monY + RACK.hwY + M.h) / 2 - 22);
  popIn(k1, tK); sfx('chime', tK, { g: 0.8, p: 0.6 });
  const gK1 = gloss(world, '第一类', '<b>第一类</b>（Type 1）：监控器直接装在硬件上', RACK.pcX, 236, 600);
  fadeIn(gK1, Q(T('x8')), { x: 16, y: 0 });

  // 停留：与 type2 的结尾同一个机位起步，极慢地向左横移
  cam.track(s.start, { x: 984, y: VH / 2, z: 1 }, [[s.start + 0.7, { x: 952 }, s.end - s.start - 0.8, { ease: 'none', sfx: false }]]);
});
