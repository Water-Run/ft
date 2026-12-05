// kernel：窗口里的 Windows 从哪来。沙盒窗口里的蓝色桌面铺满全屏（config.js 的 after()），这里接着把它拆开：
// 上半是两列叠层（桌面 / 内核 / 硬件虚拟化），中间一道墙；下半是主机的系统文件格与沙盒的启动映像，演示「共用 + 干净副本」怎样拼成一套系统。
scene('kernel', ({ root, s }) => {
  root.style.background = 'var(--paper)';
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);                                    // 镜头不动：图在原地变化
  const A = { y: 250, h: 230 }, B = { y: 500, h: 90 }, CC = { y: 610, h: 64 }, UP = 129;
  const up = h('div', 'abs', world); px(up, 0, 0, 1920, 968);   // 上半的叠层：k3 起整体上移，给下半让出地方
  const HX = 120, SX = 1020, CW = 780;

  // 铺开时的蓝色桌面：一开始盖满全屏，k1 时缩成右列的沙盒桌面
  const cover = blk(world, 'bg-ac', 0, 0, 1920, 968); cover.dataset.name = '沙盒桌面（全屏）';
  const tK1 = Q(T('k1') - 0.1);
  // 两列的「桌面」
  const mini = (x, label, blue) => {
    const e = blk(up, blue ? 'bg-ac r8' : 'r8', x, A.y, CW, A.h); if (!blue) css(e, { background: 'var(--bg)', outline: '3px solid var(--ink-2)', outlineOffset: '-3px' });
    const l = txt(e, 't-3 ' + (blue ? 'paper' : 'ink'), label, 40, 36);
    ['folder', 'doc', 'photo'].forEach((k, i) => { if (blue && i > 0) return; const ic = h('div', 'abs', e, ICON[blue ? 'bin' : k]); px(ic, 40 + i * 120, 122, 88, 88); ic.dataset.name = '桌面图标'; });
    e.dataset.name = label + '的桌面';
    return e;
  };
  const hMini = mini(HX, '主机', false), sMini = mini(SX, '沙盒', true);
  fromTo(cover, tK1, { x: 0, y: 0, width: 1920, height: 968, autoAlpha: 1 }, { x: SX, y: A.y, width: CW, height: A.h, duration: 0.6, ease: 'power3.inOut' });
  set(cover, tK1 + 0.6, { autoAlpha: 0 });
  fromTo(sMini, tK1 + 0.55, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 });
  slide(hMini, tK1 + 0.3, { x: -80, d: 0.5 }); sfx('whoosh', tK1, { g: 0.5 });
  // 内核
  const kern = (x, cls, label) => { const e = blk(up, cls + ' lay', x, B.y, CW, B.h); const l = txt(e, 'paper', label, 28, 22); css(l, { font: '700 38px/44px "Inter", "Sans SC"' }); e.dataset.name = label; return e; };
  const hK = kern(HX, 'bg-ink', '主机的 Windows 内核'), sK = kern(SX, '', '沙盒自己的 Windows 内核'); sK.style.background = 'var(--ac-3)';
  const tKn = Q(T('k1', '内核'));
  slide(hK, tKn - 0.35, { y: -30, d: 0.4 }); slam(sK, tKn, { from: 1.15, d: 0.35 }); sfx('thud', tKn, { g: 0.8, p: 0.4 }); sfx('tick', tKn - 0.35, { g: 0.5, p: -0.4 });
  const gK = h('div', 'note', up, '<b>内核</b>：操作系统最底层的部分，管理进程、内存和硬件。两边各跑一个'); px(gK, SX, 700, CW); gK.dataset.gloss = '内核';
  fin(gK, Q(Tend('k1') - 0.3), { from: { y: 10 } });
  // 硬件虚拟化与中间的墙
  const base = blk(up, 'r8', HX, CC.y, SX + CW - HX, CC.h); base.style.background = 'var(--ink-1)'; base.dataset.name = '硬件';
  const bl = txt(base, 'ink', '硬件 · CPU 虚拟化', 28, 12); css(bl, { font: '700 36px/40px "Inter", "Sans SC"' });
  const tHw = Q(T('k2', '硬件') - 0.2), tWall = Q(T('k2', '隔开') - 0.25);
  wipe(base, tHw, { dir: 'l', d: 0.45 }); sfx('whoosh', tHw, { g: 0.35 });
  const wall = blk(up, 'bg-ink r4', 950, A.y - 10, 20, CC.y - A.y + 10); wall.dataset.name = '隔离';
  fromTo(wall, tWall, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.35, ease: 'power3.out' }); sfx('thud', tWall + 0.1, { g: 0.7 });
  // 一个文件想从沙盒走到主机，撞在墙上弹回来
  const probe = h('div', 'abs', up, ICON.doc); px(probe, 1300, A.y + 120, 88, 88); probe.dataset.name = '沙盒里的文件';
  const tPb = tWall + 0.35;
  fromTo(probe, tPb - 0.2, { autoAlpha: 0, x: 0 }, { autoAlpha: 1, duration: 0.2 });
  fromTo(probe, tPb, { x: 0 }, { keyframes: [{ x: 990 - 1300, duration: 0.35, ease: 'power2.in' }, { x: -120, duration: 0.4, ease: 'power2.out' }], immediateRender: false });
  sfx('error', tPb + 0.3, { g: 0.45, p: 0.1 });
  fout(probe, Q(T('k3') - 0.2), { d: 0.3 });

  // ── 下半：系统文件格与启动映像 ──
  const GX = [244, 1144], GY = 625, P = 68, COLS = 8, ROWS = 4;
  const MUT = new Set([3, 9, 14, 20, 27]);
  const tDim = Q(T('k3') - 0.2);
  [hMini, hK, base, wall].forEach((e) => to(e, tDim, { autoAlpha: 0.35, duration: 0.4 }));
  fromTo(up, tDim, { y: 0 }, { y: -UP, duration: 0.5, ease: 'power3.inOut' });
  fout(gK, tDim, { d: 0.3 });
  to(sMini, tDim, { autoAlpha: 0.35, duration: 0.4 }); to(sK, tDim, { autoAlpha: 0.35, duration: 0.4 });
  const lh = txt(world, 't-b', '主机上的系统文件', GX[0], 562); lh.style.fontWeight = 700;
  const ls = txt(world, 't-b', '沙盒的启动映像', GX[1], 562); ls.style.fontWeight = 700; ls.style.color = 'var(--ac)';
  fin(lh, tDim + 0.1, { from: { y: 10 } }); fin(ls, tDim + 0.2, { from: { y: 10 } });
  const hostT = [], slot = [], ref = [], cpy = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const c = i % COLS, r = Math.floor(i / COLS), x = c * P, y = GY + r * P;
    const ht = blk(world, 'tile ' + (MUT.has(i) ? 'mut' : 'imm'), GX[0] + x, y, 56, 56); ht.dataset.name = MUT.has(i) ? '会改动的系统文件' : '不会改动的系统文件';
    fromTo(ht, tDim + 0.1 + (c + r) * 0.025, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' });
    hostT.push(ht);
    const sl = blk(world, 'tile slot', GX[1] + x, y, 56, 56); sl.dataset.name = '空位';
    fin(sl, tDim + 0.3 + (c + r) * 0.02);
    slot.push(sl);
  }
  sfx('tick', tDim + 0.15, { g: 0.5, p: -0.5 }); sfx('tick', tDim + 0.35, { g: 0.4, p: 0.5 });
  // k3：另下一份 Windows？不用
  const iso = h('div', 'abs r8', world); px(iso, GX[1] + 6, 680, 520, 150); css(iso, { background: 'var(--paper)', outline: '4px solid var(--ink)', outlineOffset: '-4px' }); iso.dataset.name = 'Windows 安装镜像';
  const isoI = h('div', 'abs', iso, ICON.exe); px(isoI, 28, 31, 88, 88);
  const isoT = txt(iso, 't-4', 'Windows 安装镜像', 140, 30);
  const isoS = txt(iso, 'mono dim', 'Windows.iso', 142, 88); css(isoS, { fontSize: '30px' });
  const strike = blk(iso, 'bg-ink', 20, 71, 480, 8); strike.dataset.name = '划掉';
  const tIso = Q(T('k3', '下载') - 0.4), tNo = Q(T('k3', '一份'));
  slide(iso, tIso, { x: 160, d: 0.4 }); sfx('whoosh', tIso, { g: 0.4, p: 0.6 });
  fromTo(strike, tNo, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.3, ease: 'power2.out' }); sfx('tick', tNo, { g: 0.8, p: 0.5 });
  fromTo(iso, Q(Tend('k3') + 0.15), { x: 0, autoAlpha: 1 }, { x: 200, autoAlpha: 0, duration: 0.4, ease: 'power2.in', immediateRender: false });

  // k4：大多不会改动，直接共用：沙盒一侧出现同一批文件
  const tLeg = Q(T('k4', '不会改动') - 0.2), tShare = Q(T('k4', '共用') - 0.35);
  const leg = (x, y, cls, label) => { const sw = blk(world, 'tile ' + cls, x, y + 2, 32, 32); sw.style.borderRadius = '4px'; const l = txt(world, 'note', label, x + 46, y); return [sw, l]; };
  const L1 = leg(GX[0], 902, 'imm', '不会改动'), L2 = leg(GX[0] + 230, 902, 'mut', '会改动');
  L1.concat(L2).forEach((e, i) => fin(e, tLeg + i * 0.06, { from: { y: 8 } }));
  sfx('pop', tLeg, { g: 0.5, p: -0.5 });
  const band = h('div', 'abs r8', world); px(band, 800, GY, 320, ROWS * P - 12); band.style.background = 'var(--ac-1)'; band.dataset.name = '共用';
  const bandT = txt(band, 'note', '同一份文件，<br>不复制', 0, 90); css(bandT, { width: '320px', textAlign: 'center' });
  wipe(band, tShare, { dir: 'l', d: 0.4 }); sfx('whoosh', tShare, { g: 0.5 });
  for (let i = 0; i < COLS * ROWS; i++) {
    if (MUT.has(i)) continue;
    const c = i % COLS, r = Math.floor(i / COLS);
    const t = blk(world, 'tile ref', GX[1] + c * P, GY + r * P, 56, 56); t.dataset.name = '共用的系统文件';
    fromTo(t, tShare + 0.2 + c * 0.05, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power3.out' });
    ref.push(t);
  }
  sfx('tick', tShare + 0.2, { g: 0.5, p: 0.3 }); sfx('tick', tShare + 0.45, { g: 0.4, p: 0.5 });
  // k5：少数会改动的：干净的副本落进空位
  const tMut = Q(T('k5') - 0.1), tCopy = Q(T('k5', '干净') - 0.25);
  for (const i of MUT) fromTo(hostT[i], tMut, { scale: 1 }, { keyframes: [{ scale: 1.25, duration: 0.15 }, { scale: 1, duration: 0.25 }], immediateRender: false });
  sfx('tick', tMut, { g: 0.6, p: -0.5 });
  [...MUT].forEach((i, k) => {
    const c = i % COLS, r = Math.floor(i / COLS);
    const t = blk(world, 'tile cpy', GX[1] + c * P, GY + r * P, 56, 56); t.dataset.name = '干净副本';
    fromTo(t, tCopy + k * 0.1, { autoAlpha: 0, y: -90, scale: 0.7 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.6)' });
    sfx('pop', tCopy + k * 0.1, { g: 0.55 - k * 0.05, p: 0.5 });
    cpy.push(t);
  });
  const L3 = leg(GX[1], 902, 'cpy', '干净副本'), L4 = leg(GX[1] + 230, 902, 'ref', '共用');
  L3.concat(L4).forEach((e, i) => fin(e, tCopy + 0.2 + i * 0.06, { from: { y: 8 } }));

  // k6：拼起来，就是一套能启动的系统：映像收进沙盒的桌面，沙盒一列亮起来
  const tJoin = Q(T('k6', '拼起来') - 0.1), tBoot = Q(T('k6', '能启动') - 0.3);
  slot.forEach((e) => fout(e, tJoin, { d: 0.25 }));
  fout(band, tJoin, { d: 0.3 });
  const frame = h('div', 'abs r8', world); px(frame, GX[1] - 14, GY - 14, COLS * P + 16, ROWS * P + 16); css(frame, { outline: '5px solid var(--ac)', outlineOffset: '-5px' }); frame.dataset.name = '启动映像';
  fromTo(frame, tJoin, { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power2.out' }); sfx('thud', tJoin, { g: 0.6, p: 0.4 });
  const img = [...ref, ...cpy, frame, ...L3, ...L4];
  const fx0 = GX[1] + COLS * P / 2, fy0 = GY + ROWS * P / 2, tx = SX + CW / 2, ty = A.y + A.h / 2 - UP;
  img.forEach((e) => {
    const b = box(e, root), dx = (tx - fx0) + (b.cx - fx0) * (0.3 - 1), dy = (ty - fy0) + (b.cy - fy0) * (0.3 - 1);
    fromTo(e, tBoot, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: dx, y: dy, scale: 0.3, autoAlpha: 0, duration: 0.55, ease: 'power3.in', immediateRender: false });
  });
  sfx('whoosh', tBoot, { g: 0.5, p: 0.4 });
  to(sMini, tBoot + 0.5, { autoAlpha: 1, duration: 0.25 }); to(sK, tBoot + 0.55, { autoAlpha: 1, duration: 0.25 });
  const bootR = h('div', 'abs r8', up); px(bootR, SX - 8, A.y - 8, CW + 16, A.h + 16); css(bootR, { outline: '6px solid var(--ac)', outlineOffset: '-6px' }); bootR.dataset.name = '能启动';
  fromTo(bootR, tBoot + 0.5, { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 1, scale: 1, duration: 0.3 }); sfx('chime', tBoot + 0.5, { g: 0.5, p: 0.4 });
  const gI = h('div', 'note', world, '<b>映像</b>：启动一套系统需要的全部文件。沙盒的映像由主机上的文件和干净副本拼成'); px(gI, GX[1], 634, 660); gI.dataset.gloss = '映像';
  fin(gI, tBoot + 0.7, { from: { y: 10 } });
  // k7：装好后约 500 MB
  const tDisk = Q(T('k7') - 0.15), tGrow = Q(T('k7', '装好后'));
  const dl = txt(world, 'note dim', '安装前是 30 MB 的压缩包', GX[1], 744);
  const disk = h('div', 'disk', world); px(disk, GX[1], 792, 640); disk.dataset.name = '磁盘占用';
  const fill = h('i', '', disk);
  const num = txt(world, 't-3 ac', '', GX[1], 860);
  fin(dl, tDisk, { from: { y: 8 } }); fin(disk, tDisk + 0.1);
  fromTo(fill, tDisk + 0.1, { width: 0 }, { width: 38, duration: 0.3, ease: 'power2.out' });
  fromTo(fill, tGrow, { width: 38 }, { width: 640, duration: 1.1, ease: 'power2.inOut', immediateRender: false });
  countTo(num, 30, 500, tGrow, 1.1, (v) => '约 ' + Math.round(v / 10) * 10 + ' MB');
  fin(num, tGrow - 0.05);
  sfx('riser', tGrow - 0.1, { g: 0.35, p: 0.4 }); sfx('thud', tGrow + 1.1, { g: 0.6, p: 0.4 });

  // 讲完：两列一起回到全亮，主机与沙盒并排
  const tBack = Q(Tend('k7') + 0.3);
  [hMini, hK, base, wall].forEach((e) => to(e, tBack, { autoAlpha: 1, duration: 0.4 }));
  sfx('tick', tBack, { g: 0.4, p: -0.4 });
  // 收回：蓝色桌面重新盖满，再由 after() 收进窗口
  const cover2 = blk(root, 'bg-ac', 0, 0, 1920, 968); cover2.dataset.name = '沙盒桌面（收回）';
  fromTo(cover2, s.end - 0.75, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 });
  set(world, s.end - 0.4, { autoAlpha: 0 });                       // 蓝色盖满之后，下面的图不再绘制
});
