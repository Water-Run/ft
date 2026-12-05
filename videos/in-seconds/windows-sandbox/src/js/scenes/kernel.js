// 原理：为什么碰不到主机（自己的内核 + 硬件虚拟化隔开）→ Windows 从哪来（共用不会改动的系统文件 + 干净副本）→ 约 500 MB → 每次从干净映像启动。
// 从上一场沙盒窗口里的桌面铺开（config.js 的 after()），画面是一张 Windows 11 风格的图：云母底，卡片，真实的系统图标。
scene('kernel', ({ root, s }) => {
  root.style.background = '#F3F3F3';
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);                                // 镜头不动：屏幕就是一块固定的桌面
  const { fx, top } = layer(world);
  const mica = h('div', 'abs', world); px(mica, -60, -60, 2040, 1088); css(mica, { background: 'url("win/wall-light.jpg") center / cover', filter: 'blur(60px) saturate(1.1)', opacity: 0.55 }); mica.dataset.name = '云母底';
  const HX = 120, SX = 1020, CW = 780, UP = 120;
  const A = { y: 240, h: 230 }, B = { y: 490, h: 88 }, C = { y: 598, h: 66 };
  const up = h('div', 'abs', world); px(up, 0, 0, 1920, 968);
  // 铺开时的沙盒桌面：先盖满全屏，再缩成右列的「沙盒」
  const cover = blk(world, '', 0, 0, 1920, 968); css(cover, { background: 'url("win/wall-dark.jpg") center / cover' }); cover.dataset.name = '沙盒桌面（全屏）';
  const tK1 = Q(T('k1') - 0.2);
  const mini = (x, label, dark) => {
    const e = h('div', 'abs', up); px(e, x, A.y, CW, A.h); css(e, { background: `url("win/${dark ? 'wall-dark' : 'wall-light'}.jpg") center / cover`, borderRadius: '8px', boxShadow: 'var(--sh2)', overflow: 'hidden' }); e.dataset.name = label + '的桌面';
    const tag = txt(e, '', label, 24, 20); css(tag, { padding: '4px 18px', background: 'rgba(249,249,249,.9)', borderRadius: '6px', font: '600 34px/46px "YaHeiUI"' });
    return e;
  };
  const hMini = mini(HX, '主机', false), sMini = mini(SX, '沙盒', true);
  ['ico-folder.png', 'ico-jpg.png', 'ico-txt.png'].forEach((src, i) => pic(hMini, src, 40 + i * 110, 110, 88, 88));
  pic(sMini, 'ico-bin.png', 40, 110, 88, 88);
  fromTo(cover, tK1, { x: 0, y: 0, width: 1920, height: 968 }, { x: SX, y: A.y, width: CW, height: A.h, duration: 0.6, ease: 'power3.inOut' });
  set(cover, tK1 + 0.62, { autoAlpha: 0 });
  fromTo(hMini, tK1 + 0.3, { autoAlpha: 0, x: -60 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: FLUENT }); sfx('whoosh', tK1, { g: 0.5 });
  // k1：一个程序想从沙盒走到主机
  const probe = pic(up, 'ico-exe.png', SX + 180, A.y + 110, 88, 88); probe.dataset.name = '沙盒里的程序';
  const q = txt(up, '', '?', 920, A.y + 40); css(q, { font: '600 120px/1 "SegUIVar"', color: 'var(--ac)' });
  const tQ = Q(T('k1', '碰不到') - 0.3);
  fromTo(probe, tK1 + 0.7, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.8)' });
  fromTo(probe, tQ, { x: 0 }, { x: -260, duration: 0.6, ease: 'power2.inOut', immediateRender: false });
  pop(q, tQ + 0.4, { s: 0.5 }); sfx('pop', tQ + 0.4, { g: 0.5 }); fout(q, Q(T('k2')));
  fromTo(probe, Q(T('k2') - 0.1), { x: -260 }, { x: 0, duration: 0.4, ease: 'power2.inOut', immediateRender: false });
  // k2：两边各自的内核
  const kern = (x, label, ac) => {
    const e = h('div', 'card', up); px(e, x, B.y, CW, B.h); if (ac) css(e, { background: 'var(--ac)', outline: 'none' }); e.dataset.name = label;
    glyph(e, 0xE950, 28, 26, 36, ac ? '#FFF' : 'var(--tx)');
    const l = txt(e, '', label, 84, 20); css(l, { font: '600 34px/46px "SegUIVar", "YaHeiUI"', color: ac ? '#FFF' : 'var(--tx)' });
    return e;
  };
  const hK = kern(HX, '主机的 Windows 内核', false), sK = kern(SX, '沙盒自己的 Windows 内核', true);
  const tKn = Q(T('k2', '内核') - 0.2);
  fromTo(hK, tKn - 0.3, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: FLUENT });
  fromTo(sK, tKn, { autoAlpha: 0, y: -24 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: FLUENT }); sfx('thud', tKn, { g: 0.7, p: 0.4 }); sfx('tick', tKn - 0.3, { g: 0.4, p: -0.4 });
  const gK = note(up, '<b>内核</b>：操作系统最底层的部分，管理进程、内存和硬件。这里两边各有一个', SX, 700, CW, '内核');
  fin(gK, Q(Tend('k2') - 0.2), { from: { y: 10 } });
  // k3：硬件虚拟化在下面托着，中间升起一道墙；程序再走一次，被挡回去
  const base = h('div', 'card', up); px(base, HX, C.y, SX + CW - HX, C.h); base.dataset.name = '硬件';
  glyph(base, 0xE964, 28, 16, 34);
  const bl = txt(base, '', '硬件 · CPU 虚拟化', 80, 10); css(bl, { font: '600 32px/46px "SegUIVar", "YaHeiUI"' });
  const tHw = Q(T('k3', '硬件') - 0.2), tWall = Q(T('k3', '隔开') - 0.3);
  fromTo(base, tHw, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: FLUENT }); sfx('whoosh', tHw, { g: 0.35 });
  const wall = blk(up, '', 950, A.y - 10, 20, C.y - A.y + 10); css(wall, { background: 'var(--tx)', borderRadius: '10px' }); wall.dataset.name = '隔离';
  fromTo(wall, tWall, { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.4, ease: FLUENT }); sfx('thud', tWall + 0.1, { g: 0.6 });
  fromTo(probe, tWall + 0.5, { x: 0 }, { keyframes: [{ x: 970 - SX - 180, duration: 0.35, ease: 'power2.in' }, { x: -60, duration: 0.4, ease: 'power2.out' }, { x: 0, duration: 0.3 }], immediateRender: false });
  sfx('error', tWall + 0.85, { g: 0.4 });
  fout(gK, Q(T('k4') - 0.3));

  // ── 下半：系统文件格与启动映像 ──
  const GX = [244, 1144], GY = 640, P = 68, COLS = 8, ROWS = 4;
  const MUT = new Set([3, 9, 14, 20, 27]);
  const tDim = Q(T('k4') - 0.25);
  fromTo(up, tDim, { y: 0 }, { y: -UP, duration: 0.55, ease: 'power3.inOut', immediateRender: false });
  [hMini, hK, base, wall, probe].forEach((e) => to(e, tDim, { autoAlpha: 0.35, duration: 0.4 }));
  to(sMini, tDim, { autoAlpha: 0.45, duration: 0.4 }); to(sK, tDim, { autoAlpha: 0.45, duration: 0.4 });
  const lh = txt(world, 't-h', '主机上的系统文件', GX[0], 564); const ls = txt(world, 't-h', '沙盒的启动映像', GX[1], 564); ls.style.color = 'var(--ac)';
  fin(lh, tDim + 0.2, { from: { y: 10 } }); fin(ls, tDim + 0.3, { from: { y: 10 } });
  const hostT = [], slot = [], ref = [], cpy = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const c = i % COLS, r = Math.floor(i / COLS), x = c * P, y = GY + r * P;
    const ht = h('div', 'tile', world); px(ht, GX[0] + x, y); ht.innerHTML = `<img src="${W(i % 3 ? 'ico-dll.png' : 'ico-sys.png')}">`; ht.dataset.name = MUT.has(i) ? '会改动的系统文件' : '不会改动的系统文件';
    if (MUT.has(i)) css(ht, { outline: '4px solid #C42B1C', outlineOffset: '0px', borderRadius: '6px' });
    fromTo(ht, tDim + 0.2 + (c + r) * 0.025, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(1.6)' });
    hostT.push(ht);
    const sl = blk(world, '', GX[1] + x, y, 64, 64); css(sl, { outline: '2px dashed #B0B0B0', outlineOffset: '-2px', borderRadius: '6px' }); sl.dataset.name = '空位';
    fin(sl, tDim + 0.4 + (c + r) * 0.02);
    slot.push(sl);
  }
  sfx('tick', tDim + 0.25, { g: 0.5, p: -0.5 }); sfx('tick', tDim + 0.45, { g: 0.4, p: 0.5 });
  const iso = h('div', 'card', world); px(iso, GX[1] + 20, 700, 500, 140); iso.dataset.name = 'Windows 安装镜像';
  pic(iso, 'ico-iso.png', 24, 22, 96, 96);
  const isoT = txt(iso, '', '另装一份 Windows', 136, 30); css(isoT, { font: '600 34px/46px "SegUIVar", "YaHeiUI"' });
  const isoS = txt(iso, 'mono', 'Windows.iso', 138, 80); css(isoS, { fontSize: '26px', color: 'var(--tx2)' });
  const strike = blk(iso, '', 16, 66, 468, 8); css(strike, { background: '#C42B1C', borderRadius: '4px' }); strike.dataset.name = '划掉';
  const tIso = Q(T('k4', '从哪来') - 0.1), tNo = Q(T('k4', '不用'));
  fromTo(iso, tIso, { autoAlpha: 0, x: 160 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: FLUENT }); sfx('whoosh', tIso, { g: 0.4, p: 0.6 });
  fromTo(strike, tNo, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.3, ease: 'power2.out' }); sfx('tick', tNo, { g: 0.7, p: 0.5 });
  fromTo(iso, Q(Tend('k4') + 0.25), { x: 0, autoAlpha: 1 }, { x: 200, autoAlpha: 0, duration: 0.35, ease: 'power2.in', immediateRender: false });

  // k5：大多数不会改动：直接共用（沙盒那边出现同一批文件，淡一些表示「不是复制，是同一份」）
  const tLeg = Q(T('k5', '不会改动') - 0.2), tShare = Q(T('k5', '共用') - 0.4);
  const legend = (x, y, src, ring, label) => { const g = h('div', 'abs', world); px(g, x, y, 340, 44); const i = pic(g, src, 0, 0, 40, 40); if (ring) css(i, { outline: '3px solid ' + ring, borderRadius: '4px' }); const l = txt(g, 't-s', label, 52, 2); l.style.color = 'var(--tx)'; return g; };
  const L1 = legend(GX[0], 920, 'ico-dll.png', null, '不会改动'), L2 = legend(GX[0] + 230, 920, 'ico-dll.png', '#C42B1C', '会改动');
  // 讲到「主机上的系统文件」：文件格托上一张卡片
  const hostCard = h('div', 'card', world); px(hostCard, GX[0] - 14, GY - 12, COLS * P + 16, 286); hostCard.dataset.name = '主机的系统文件卡片';
  world.insertBefore(hostCard, mica.nextSibling);            // 放在云母底之上、文件格之下
  fromTo(hostCard, Q(T('k5') - 0.05), { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: FLUENT }); sfx('pop', Q(T('k5') - 0.05), { g: 0.35, p: -0.5 });
  // 框选不会改动的那一大片（Windows 的蓝色选框）
  const tPick = Q(T('k5', '大多数') - 0.1);
  const pick = blk(world, '', GX[0] - 8, GY - 8, COLS * P + 8, ROWS * P + 8); css(pick, { background: 'rgba(0, 120, 212, .3)', outline: '2px solid #0078D4' }); pick.dataset.name = '框选';
  world.insertBefore(pick, hostCard.nextSibling);
  fromTo(pick, tPick, { autoAlpha: 0, width: 10, height: 10 }, { autoAlpha: 1, width: COLS * P + 8, height: ROWS * P + 8, duration: 0.8, ease: 'power2.inOut' });
  fout(pick, tShare + 0.6, { d: 0.3 }); sfx('tick', tPick, { g: 0.4, p: -0.5 });
  // 被框住的文件逐列铺上选中的蓝底（资源管理器里选中文件的样子）；会改动的那几个不选
  hostT.forEach((e, i) => {
    if (MUT.has(i)) return;
    const c = i % COLS, r = Math.floor(i / COLS);
    const sel = blk(world, '', GX[0] + c * P - 2, GY + r * P - 2, 68, 68); css(sel, { background: 'rgba(0, 120, 212, .32)', outline: '2px solid #0078D4', outlineOffset: '-2px', borderRadius: '4px' }); sel.dataset.name = '选中';
    fromTo(sel, tPick + 0.15 + c * 0.09, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
    fout(sel, tShare + 0.7, { d: 0.35 });
  });
  fin(L1, tLeg, { from: { y: 8 } }); fin(L2, tLeg + 0.1, { from: { y: 8 } }); sfx('pop', tLeg, { g: 0.4, p: -0.5 });
  const band = h('div', 'card', world); px(band, 800, GY, 320, ROWS * P - 4); band.dataset.name = '共用';
  glyph(band, 0xE71B, 136, 70, 48, 'var(--ac)');
  const bt = txt(band, '', '同一份文件<br>不复制', 0, 140); css(bt, { width: '320px', textAlign: 'center', font: '400 28px/40px "YaHeiUI"' });
  fin(band, tShare, { from: { scale: 0.95 } }); sfx('whoosh', tShare, { g: 0.4 });
  for (let i = 0; i < COLS * ROWS; i++) {
    if (MUT.has(i)) continue;
    const c = i % COLS, r = Math.floor(i / COLS);
    const t = h('div', 'tile', world); px(t, GX[1] + c * P, GY + r * P); t.innerHTML = `<img src="${W(i % 3 ? 'ico-dll.png' : 'ico-sys.png')}">`; t.dataset.name = '共用的系统文件';
    fromTo(t, tShare + 0.25 + c * 0.05, { autoAlpha: 0, x: -50 }, { autoAlpha: 0.6, x: 0, duration: 0.3, ease: FLUENT });
    ref.push(t);
  }
  sfx('tick', tShare + 0.3, { g: 0.4, p: 0.4 }); sfx('tick', tShare + 0.55, { g: 0.35, p: 0.5 });
  // k6：少数会改动的：干净的副本落进空位
  const tMut = Q(T('k6') - 0.1), tCopy = Q(T('k6', '干净') - 0.3);
  // 会改动的几个：红框加粗，提示「这几个要单独处理」
  for (const i of MUT) fromTo(hostT[i], tMut, { outlineWidth: '4px' }, { outlineWidth: '7px', duration: 0.3, ease: FLUENT });
  const mutTip = txt(world, 'tip', '这 5 个会改动', GX[0] + 330, 568); css(mutTip, { color: '#C42B1C' }); fin(mutTip, tMut + 0.1, { from: { y: 8 } }); fout(mutTip, Q(T('k7') - 0.2));
  sfx('tick', tMut, { g: 0.5, p: -0.5 });
  [...MUT].forEach((i, k) => {
    const c = i % COLS, r = Math.floor(i / COLS);
    const t = h('div', 'tile', world); px(t, GX[1] + c * P, GY + r * P); t.innerHTML = `<img src="${W(i % 3 ? 'ico-dll.png' : 'ico-sys.png')}">`; t.dataset.name = '干净副本';
    css(t, { outline: '4px solid var(--ac)', borderRadius: '6px' });
    fromTo(t, tCopy + k * 0.12, { autoAlpha: 0, y: -80, scale: 0.7 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.5)' });
    sfx('pop', tCopy + k * 0.12, { g: 0.5 - k * 0.05, p: 0.5 });
    cpy.push(t);
  });
  const L3 = legend(GX[1], 910, 'ico-dll.png', 'var(--ac)', '干净副本'), L4 = h('div', 'abs', world); px(L4, GX[1] + 230, 910, 300, 44);
  const l4i = pic(L4, 'ico-dll.png', 0, 0, 40, 40); l4i.style.opacity = 0.6; const l4t = txt(L4, 't-s', '共用', 52, 2); l4t.style.color = 'var(--tx)';
  fin(L3, tCopy + 0.3, { from: { y: 8 } }); fin(L4, tCopy + 0.4, { from: { y: 8 } });

  // k7：拼起来就是一套能启动的 Windows：映像收进沙盒的桌面
  const tJoin = Q(T('k7', '拼起来') - 0.1), tBoot = Q(T('k7', '能启动') - 0.2);
  slot.forEach((e) => fout(e, tJoin, { d: 0.2 })); fout(band, tJoin, { d: 0.3 });
  const frame = h('div', 'abs', world); px(frame, GX[1] - 16, GY - 16, COLS * P + 20, ROWS * P + 20); css(frame, { outline: '4px solid var(--ac)', borderRadius: '10px' }); frame.dataset.name = '启动映像';
  fromTo(frame, tJoin, { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: FLUENT }); sfx('thud', tJoin, { g: 0.5, p: 0.4 });
  ref.forEach((e) => to(e, tJoin + 0.1, { autoAlpha: 1, duration: 0.3 }));
  const img = [...ref, ...cpy, frame, L3, L4];
  const fx0 = GX[1] + COLS * P / 2, fy0 = GY + ROWS * P / 2, tx = SX + CW / 2, ty = A.y + A.h / 2 - UP;
  img.forEach((e) => {
    const b = box(e, root), dx = (tx - fx0) + (b.cx - fx0) * -0.7, dy = (ty - fy0) + (b.cy - fy0) * -0.7;
    fromTo(e, tBoot, { x: 0, y: 0, scale: 1 }, { x: dx, y: dy, scale: 0.3, autoAlpha: 0, duration: 0.55, ease: 'power3.in', immediateRender: false });
  });
  sfx('whoosh', tBoot, { g: 0.45, p: 0.4 });
  to(sMini, tBoot + 0.5, { autoAlpha: 1, duration: 0.25 }); to(sK, tBoot + 0.55, { autoAlpha: 1, duration: 0.25 });
  const bootR = h('div', 'abs', up); px(bootR, SX - 8, A.y - 8, CW + 16, A.h + 16); css(bootR, { outline: '6px solid var(--ac)', borderRadius: '12px' }); bootR.dataset.name = '能启动';
  fromTo(bootR, tBoot + 0.5, { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: FLUENT }); sfx('chime', tBoot + 0.5, { g: 0.45, p: 0.4 });
  const gI = note(world, '<b>映像</b>：启动一套系统需要的全部文件。沙盒的映像由主机上的文件和干净副本拼成', GX[1], 650, 680, '映像');
  fin(gI, tBoot + 0.7, { from: { y: 10 } });
  // k8：装好后大约 500 MB（Windows 设置里存储条的样子）
  const tDisk = Q(T('k8') - 0.2), tGrow = Q(T('k8', '500') - 0.4);
  const dk = h('div', 'card', world); px(dk, GX[1], 792, 680, 166); dk.dataset.name = '磁盘占用';
  pic(dk, 'ico-sys.png', 24, 30, 48, 48);
  const dkl = txt(dk, 't-b', '动态基础映像', 88, 26);
  const dkn = txt(dk, '', '', 470, 22); css(dkn, { font: '600 36px/46px "SegUIVar"', color: 'var(--ac)', width: '180px', textAlign: 'right' });
  const bar = h('div', 'disk', dk); px(bar, 24, 100, 632); const fill = h('i', '', bar);
  fin(dk, tDisk, { from: { y: 12 } });
  fromTo(fill, tDisk + 0.1, { width: 0 }, { width: 38, duration: 0.3 });
  fromTo(fill, tGrow, { width: 38 }, { width: 632, duration: 1.0, ease: 'power2.inOut', immediateRender: false });
  countTo(dkn, 30, 500, tGrow, 1.0, (v) => '约 ' + Math.round(v / 10) * 10 + ' MB');
  const dk30 = txt(dk, 't-s', '安装前是 30 MB 的压缩包', 24, 120); fin(dk30, tDisk + 0.2, { from: { x: -10 } });
  sfx('riser', tGrow - 0.1, { g: 0.3, p: 0.4 }); sfx('thud', tGrow + 1.0, { g: 0.5, p: 0.4 });
  // k9：每次启动都从这套干净的映像开始：用过的沙盒关掉，再从映像启动，又是新的
  const tUse = Q(T('k9') - 0.1), tGone = Q(T('k9', '开始') + 0.1), tNew = Q(T('k9', '全新') - 0.4);
  const used = [['ico-exe.png', 170], ['ico-jpg.png', 280], ['ico-zip.png', 390]].map(([src, x], i) => { const u = pic(sMini, src, x, 110, 88, 88); pop(u, tUse + i * 0.12, { s: 0.5 }); fout(u, tGone, { d: 0.2 }); return u; });
  sfx('pop', tUse, { g: 0.4, p: 0.5 });
  fromTo(sMini, tGone, { autoAlpha: 1, scale: 1 }, { keyframes: [{ autoAlpha: 0.2, scale: 0.94, duration: 0.25, ease: 'power2.in' }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: FLUENT, delay: Math.max(0.3, tNew - tGone - 0.7) }], immediateRender: false });
  sfx('whoosh', tGone, { g: 0.35, p: 0.4 }); sfx('chime', tNew, { g: 0.4, p: 0.4 });
  const again = txt(sMini, 'tip', '从干净的映像重新启动', 330, 24); pop(again, tNew - 0.2, { s: 0.8 });
  const fresh = glyph(sMini, 0xE73E, 680, 150, 48, '#FFFFFF'); pop(fresh, Q(Tend('k9') + 0.3), { s: 0.4 }); sfx('pop', Q(Tend('k9') + 0.3), { g: 0.4, p: 0.5 });
  fromTo(bootR, Q(Tend('k9') + 1.2), { scale: 1 }, { keyframes: [{ scale: 1.03, duration: 0.2 }, { scale: 1, duration: 0.3 }], immediateRender: false });
  top();
});
