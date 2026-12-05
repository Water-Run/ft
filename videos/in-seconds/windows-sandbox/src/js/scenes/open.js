// 功能：来路不明的软件 → 沙盒（片名）→ 复制进去，装软件、解压 → 关窗确认删除 → 重开是全新的。
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);                                // 镜头不动：屏幕就是一块固定的桌面
  const { fx, top } = layer(world);
  wallpaper(world);
  const tb = taskbar(world);
  const TBS = [1249, 919];                                   // 任务栏上沙盒图标的中心
  const host = {
    bin: dico(world, 'ico-bin.png', '回收站', 16, 130),
    doc: dico(world, 'ico-folder.png', '文档', 16, 290),
    exe: dico(world, 'ico-exe.png', '安装包.exe', 16, 450),
    zip: dico(world, 'ico-zip.png', '样片.zip', 16, 610),
  };
  // 任务栏上沙盒的「运行中」短条：窗口开着时才有
  const runSpans = [[M.title, M.s1x + 0.2], [Q(T('f2', '再打开')), 999]];
  F((t) => { tb.items.run.style.opacity = runSpans.some(([a, b]) => t >= a && t < b) ? 1 : 0; });

  // o1：下载来的两个文件，来路不明；弄乱电脑的担心
  const tDrop = Q(T('o1', '解压') - 0.3);
  fromTo(host.exe, tDrop, { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: FLUENT });
  fromTo(host.zip, tDrop + 0.12, { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: FLUENT });
  sfx('pop', tDrop, { g: 0.6, p: -0.8 }); sfx('pop', tDrop + 0.12, { g: 0.5, p: -0.8 });
  const tip = txt(world, 'tip', '发布者：未知', 212, 498); tip.dataset.gloss = '来路不明';
  fin(tip, Q(T('o1', '来路') - 0.1), { from: { y: 6 } }); fout(tip, Q(Tend('o1') + 0.1));
  const rnd = seeded(11), junk = ['ico-txt.png', 'ico-dll.png', 'ico-sys.png', 'ico-jpg.png', 'ico-folder.png', 'ico-txt.png', 'ico-dll.png', 'ico-zip.png', 'ico-txt.png', 'ico-sys.png', 'ico-jpg.png', 'ico-dll.png'];
  const ex = 100, ey = 500, tB = Q(T('o1', '弄乱') - 0.15), tR = Q(Tend('o1') + 0.05);
  junk.forEach((src, i) => {
    const x = 470 + (i % 6) * 230 + rnd() * 70, y = 150 + Math.floor(i / 6) * 330 + rnd() * 180;
    const j = pic(world, src, x, y, 88, 88); j.dataset.name = '弄乱的文件';
    fromTo(j, tB + i * 0.03, { x: ex - x, y: ey - y, scale: 0.3, rotation: 0, autoAlpha: 0 }, { x: 0, y: 0, scale: 1, rotation: (rnd() - 0.5) * 30, autoAlpha: 1, duration: 0.45, ease: FLUENT });
    fromTo(j, tR + (11 - i) * 0.02, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: ex - x, y: ey - y, scale: 0.3, autoAlpha: 0, duration: 0.35, ease: 'power3.in', immediateRender: false });
  });
  sfx('whoosh', tB, { g: 0.5 }); sfx('pop', tB + 0.1, { g: 0.4 }); sfx('pop', tB + 0.22, { g: 0.35, p: 0.4 }); sfx('whoosh', tR, { g: 0.4, p: -0.6 });

  // o2：沙盒。从任务栏打开；启动时窗里先是一片黑，随后是一张新桌面；片名写在这张桌面上
  const W1 = sandboxWin(world, SB);
  winOpen(W1.el, M.title, { s: 0.9, y: 40, origin: '50% 100%' }); sfx('whoosh', M.title, { g: 0.5 });
  W1.ready(M.s1);
  const card = h('div', 'abs', W1.desk); px(card, 280, 96, 780, 330); card.dataset.name = '片名';
  css(card, { background: 'rgba(249, 249, 249, .86)', backdropFilter: 'blur(30px)', borderRadius: '8px', boxShadow: 'var(--sh)' });
  const k1 = txt(card, 't-s', '100 秒了解', 48, 40);
  const k2 = txt(card, '', 'Windows 沙盒', 44, 84); css(k2, { font: '600 92px/112px "SegUIVar", "YaHeiUI"' });
  const k3 = txt(card, 't-b', '系统自带的便携 VM', 50, 222); css(k3, { fontSize: '40px', color: 'var(--ac)' });
  winOpen(card, M.s1 + 0.15, { s: 0.92, d: 0.45 }); sfx('thud', M.s1 + 0.2, { g: 0.7 }); sfx('chime', M.s1 + 0.6, { g: 0.4 });
  fin(k3, Q(T('o2', '一台')), { from: { x: -12 } });
  winClose(card, Q(T('f1') - 0.35), { s: 0.96 });

  // f1：复制进去，装软件、解压。一个词一个动作，按键提示与弹出的窗口错开，不叠在一起
  const [ax, ay] = [600, 214], [bx, by] = [600, 374], [cx, cy] = [780, 214], [dx, dy] = [780, 374];   // 窗里桌面上的位置（画面坐标）
  const D = (x, y) => W1.I(x, y);
  const cExe = dico(W1.desk, 'ico-exe.png', '安装包.exe', ...D(ax, ay));
  const cZip = dico(W1.desk, 'ico-zip.png', '样片.zip', ...D(bx, by));
  const app = dico(W1.desk, 'ico-exe.png', '解压软件', ...D(cx, cy));
  const pho = dico(W1.desk, 'ico-jpg.png', '照片.jpg', ...D(dx, dy));
  const tSel = Q(Tend('o2') + 0.2), tCopy = Q(T('f1') + 0.05), tPaste = Q(T('f1', '复制') + 0.1), tInst = Q(T('f1', '装软件') - 0.1), tUnz = Q(T('f1', '解压'));
  const selR = h('div', 'abs', world); px(selR, 10, 444, 182, 320); css(selR, { background: 'rgba(0, 95, 184, .25)', outline: '1px solid #0078D4' }); selR.dataset.name = '框选';
  world.insertBefore(selR, host.bin);
  fromTo(selR, tSel, { autoAlpha: 0, width: 10, height: 10 }, { autoAlpha: 1, width: 182, height: 320, duration: 0.3, ease: 'power2.out' });
  fout(selR, tSel + 0.45, { d: 0.2 });
  classSpans(host.exe, 'sel', [[tSel + 0.2, tPaste + 0.4]]); classSpans(host.zip, 'sel', [[tSel + 0.25, tPaste + 0.4]]);
  keys(fx, ['Ctrl', 'C'], 210, 640, tCopy, tPaste - 0.1);
  keys(fx, ['Ctrl', 'V'], 860, 690, tPaste, tInst - 0.1);
  fin(cExe, tPaste + 0.1, { from: { scale: 0.92 } }); fin(cZip, tPaste + 0.2, { from: { scale: 0.92 } }); sfx('pop', tPaste + 0.1, { g: 0.6 }); sfx('pop', tPaste + 0.2, { g: 0.5 });
  click(fx, tInst, ax + 84, ay + 50, { double: true });
  const inst = win(world, { x: 1040, y: 470, w: 560, h: 200, title: '安装 - 解压软件', icon: 'ico-exe.png', noMax: true });
  const ipt = txt(inst.body, 't-s', '正在安装…', 32, 20);
  const ip = h('div', 'prog', inst.body); px(ip, 32, 86, 496); ip.dataset.name = '安装进度';
  const ipi = h('i', '', ip);
  winOpen(inst.el, tInst + 0.2); sfx('pop', tInst + 0.2, { g: 0.4, p: 0.3 });
  fromTo(ipi, tInst + 0.3, { width: 0 }, { width: 496, duration: Math.max(0.4, tUnz - tInst - 0.6), ease: 'power1.inOut' });
  winClose(inst.el, tUnz - 0.25);
  fin(app, tUnz - 0.2, { from: { scale: 0.92 } }); sfx('chime', tUnz - 0.2, { g: 0.3 });
  click(fx, tUnz, bx + 84, by + 50, { double: true });
  fromTo(pho, tUnz + 0.25, { autoAlpha: 0, scale: 0.6, x: bx - dx, y: by - dy }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.45, ease: FLUENT }); sfx('pop', tUnz + 0.3, { g: 0.7 });
  // 照片在「照片」应用里打开
  const tView = Q(T('f1', '随便试'));
  const pv = win(world, { x: 1030, y: 230, w: 600, h: 440, title: '照片.jpg', icon: 'app-photos.png', bg: '#F9F9F9' });
  const pim = h('div', 'abs', pv.body); px(pim, 16, 8, 568, 352); css(pim, { background: 'url("win/photo.jpg") center / cover', borderRadius: '4px' }); pim.dataset.name = '照片';
  winOpen(pv.el, tView); sfx('whoosh', tView, { g: 0.35, p: 0.4 });
  winClose(pv.el, Q(T('f2') - 0.1));

  // f2：关窗，确认框，删除；再打开是全新的
  const tX = Q(T('f2', '关掉') - 0.1), tOk = Q(T('f2', '删掉') - 0.25), tRe = Q(T('f2', '再打开') - 0.1);
  const XB = [SB.x + SB.w - 66, SB.y + 32];
  click(fx, tX, ...XB);
  fromTo(W1.dim, tX + 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 });
  set(W1.desk, tX + 0.26, { autoAlpha: 0 });                  // 确认框弹出时，窗里的桌面已经被深色盖住
  const dlg = closeDialog(W1);
  winOpen(dlg.el, tX + 0.15, { s: 1.05, d: 0.25 }); sfx('pop', tX + 0.15, { g: 0.5 });
  click(fx, tOk, ...dlg.ok);
  winClose(W1.el, M.s1x, { s: 0.94, d: 0.22 }); sfx('thud', M.s1x, { g: 0.5 });
  click(fx, tRe, ...TBS);
  const W2 = sandboxWin(world, SB);
  winOpen(W2.el, tRe + 0.12, { s: 0.9, y: 40, origin: '50% 100%' }); sfx('whoosh', tRe + 0.12, { g: 0.45 });
  W2.ready(M.s2); sfx('chime', M.s2, { g: 0.4 });
  // 原来摆东西的地方只剩虚线
  [[ax, ay, '安装包.exe'], [bx, by, '样片.zip'], [cx, cy, '解压软件'], [dx, dy, '照片.jpg']].forEach(([x, y, n], i) => {
    const g = h('div', 'abs', W2.desk); px(g, ...W2.I(x, y), 168, 150); css(g, { outline: '3px dashed rgba(255,255,255,.85)', outlineOffset: '-3px', borderRadius: '6px' }); g.dataset.name = '空位';
    const gl = txt(g, '', n, 0, 104); css(gl, { width: '168px', textAlign: 'center', font: '400 24px/34px "SegUIVar", "YaHeiUI"', color: '#FFF', textDecoration: 'line-through' });
    fin(g, Q(T('f2', '全新') + 0.1) + i * 0.08, { a: 0.9, from: { scale: 1.05 } });
    fout(g, Q(Tend('f2') + 1.2) + i * 0.06, { d: 0.4 });
  });
  sfx('tick', Q(T('f2', '全新') + 0.1), { g: 0.5 });
  const fresh = h('div', 'abs', world); px(fresh, SB.x - 6, SB.y - 6, SB.w + 12, SB.h + 12); css(fresh, { outline: '6px solid #0078D4', outlineOffset: '-6px', borderRadius: '12px' }); fresh.dataset.name = '全新';
  fin(fresh, Q(Tend('f2') + 0.3), { from: { scale: 1.02 } }); fout(fresh, s.end - 0.9);
  winClose(W2.el, s.end - 0.6);                               // 段末先把窗口关好，下一段从同一张空桌面开始
  // 光标
  cursorOn(fx, 1.0, 900, 520, [[tDrop + 0.2, 100, 500, 0.7], [M.title - 0.8, TBS[0], TBS[1] - 6, 0.6], [tSel - 0.35, 12, 448, 0.3], [tSel, 190, 760, 0.3],
    [tCopy + 0.1, 700, 520, Math.max(0.3, tPaste - tCopy - 0.2)], [tPaste + 0.25, ax + 84, ay + 50, Math.max(0.25, tInst - tPaste - 0.3)], [tInst + 0.3, bx + 84, by + 50, Math.max(0.3, tUnz - tInst - 0.4)],
    [Q(T('f2')) - 0.3, ...XB, 0.45], [tX + 0.3, ...dlg.ok, Math.max(0.3, tOk - tX - 0.4)], [tOk + 0.25, TBS[0], TBS[1] - 6, Math.max(0.3, tRe - tOk - 0.35)]], { out: M.s2 + 0.4 });
  click(fx, M.title - 0.15, TBS[0], TBS[1]);
  top();
});
