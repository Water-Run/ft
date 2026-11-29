/* SPDX-License-Identifier: GPL-3.0-or-later */
// 进程虚拟机：JVM 要不要一整套操作系统？不用，它是操作系统上的一个程序，随 java Add 启动、结束 →
// Add.java 编译成四条字节码 → 跟着真实的四条指令算 add(2, 3)：2、3 叠进操作数栈，iadd 取出相加放回 5，ireturn 返回，打印 5 →
// 同一份 Add.class 交给 Windows 和 Linux 上的 JVM → 进程虚拟机。数字与指令取自 research/lab/add.txt（tools/gen_data.py → data.js）。
scene('process', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const ov = overlay(world);
  const D = window.JAVA_DEMO, [a, b] = D.arguments;
  const LX = 140, LW = 760;
  // ── 左：一台普通电脑。硬件、操作系统、上面一排程序 ──
  const M = machine(world, LX, RACK.hwY, LW), hw = M.el;
  const os = board(world, { x: LX, y: RACK.monY, w: LW, h: 96, name: '操作系统', sub: `${lg('windows', 36, 4)}Windows 或${lg('linux', 36, 3)}Linux`, kind: 'os' });
  fadeIn(hw, s.start + 0.15, { y: 20, d: 0.4 }); fadeIn(os, s.start + 0.3, { y: 20, d: 0.4 });
  // 操作系统占着头两格内存，两个程序各一格；磁盘上装着系统
  M.ram.paint([0, 1], s.start + 0.5, 'muted', { st: 0.06 }); M.cpu.paint(s.start + 0.5, 'muted'); M.disk.paint([4, 5, 6, 7], s.start + 0.3, 'muted', { st: 0, d: 0.01 });
  sfx('thud', s.start + 0.2, { g: 0.5, p: -0.4 });
  const rowY = 512;
  const apps = [['浏览器', LX], ['编辑器', LX + 252]].map(([n, x]) => board(world, { x, y: rowY, w: 236, h: 96, name: n, kind: 'app', sm: true }));
  apps.forEach((e, i) => { fadeIn(e, s.start + 0.45 + i * 0.12, { y: 16 }); M.ram.paint(2 + i, s.start + 0.75 + i * 0.12, 'muted'); });
  sfx('pop', s.start + 0.5, { g: 0.5, p: -0.5 });

  // ── 那 JVM 也要启动一整套操作系统吗？虚线画出一台「虚拟机」，打个问号 ──
  const ghost = h('div', 'abs', world); px(ghost, LX, 270, LW, 202);
  ghost.dataset.name = '一整套？';
  const gOs = board(ghost, { x: 0, y: 0, w: LW, h: 110, name: '一整套操作系统？', kind: 'ghost' });
  // 它要的虚拟硬件：和前两场同一种虚线器件
  const gHw = vhwBar(ghost, 0, 128, LW, 74, ['vCPU', '内存', '磁盘'], { name: '虚拟硬件？', ox: LX, oy: 270 }).el;
  css(gOs, { background: 'var(--plate)', borderColor: 'var(--guest)', borderWidth: '3px' });
  const tG = Q(T('j1')) + 0.25;
  fadeIn(ghost, tG, { y: -30, d: 0.45 }); sfx('whoosh', tG, { g: 0.4, p: -0.4 });
  A(gHw).from({ o: 0, y: 30 }).at(Q(T('j1', '要')) - 0.1, { o: 1, y: 0 }, 0.4, 'out3');   // 先一套系统，再补上它要的虚拟硬件
  const gq = txt(world, 'qmark', '?', LX + LW + 24, 300); gq.style.fontSize = '96px';
  const tGq = Q(T('j1', '操作系统')) - 0.1;
  popIn(gq, tGq); sfx('tick', tGq, { p: -0.4 });
  // 不用：虚线框缩进那一排程序里，变成一块 JVM
  const tNo = Q(T('j2')) + 0.2;
  A(ghost).at(tNo, { o: 0, s: 0.4, x: 250, y: 200 }, 0.45, 'in3');
  fadeOut(gq, tNo, { d: 0.25 });
  // JVM 先悬在那台「虚拟机」上方；不用：它落进下面那一排程序里
  const jvm = board(world, { x: LX + 504, y: rowY, w: 256, h: 96, name: nm('java', 'JVM', 48), sub: 'java Add', kind: 'os', lit: true, col: true, sm: true });
  const tJ0 = Q(T('j1', 'J V M')) - 0.15, tJ = Q(T('j2', 'J V M')) + 0.1;
  A(jvm).from({ o: 0, y: 140 - rowY }).at(tJ0, { o: 1 }, 0.3).at(tJ, { y: 0 }, 0.55, 'back');
  sfx('pop', tJ0, { p: -0.3 }); sfx('thud', tJ + 0.45, { p: -0.3 });
  const rowLine = h('div', 'blk', world); px(rowLine, LX, rowY - 14, LW, 4); css(rowLine, { background: 'var(--line)' });
  rowLine.dataset.name = '同一排';
  const rowTag = tag(world, '操作系统上的程序', LX, rowY - 66, 'plain');
  const tP = Q(T('j2', '一个程序')) - 0.1;
  wipeIn(rowLine, tP, 'l', 0.4); fadeIn(rowTag, tP, { x: -16, y: 0 }); sfx('tick', tP, { g: 0.6, p: -0.4 });

  // ── 随 Java 程序启动，也随它结束：终端里敲 java Add，下面一条进程的寿命 ──
  const term = h('div', 'panel', world); px(term, LX, 140, LW, 200);
  h('div', 'hd', term, '<span>终端</span>');
  const cmd = txt(term, 'mono t-4', '', 32, 74);
  const out = txt(term, 'mono amber', String(D.output), 36, 124); css(out, { fontSize: '56px', fontWeight: 800 });
  const tT = Q(T('j3')) - 0.3;
  fadeIn(term, tT - 0.3, { y: -20, d: 0.35 }); sfx('pop', tT - 0.3, { g: 0.5, p: -0.4 });
  const life = h('div', 'abs', world); px(life, LX, 372, LW, 60);
  life.dataset.name = 'JVM 的寿命';
  const lab = txt(life, 't-n muted', 'JVM 进程', 0, 10);
  const track = h('div', 'blk', life); px(track, 170, 27, 560, 6); css(track, { background: 'var(--line)' });
  const bar = h('div', 'blk', life); px(bar, 170, 22, 560, 16); css(bar, { background: 'var(--ac)' });
  const m1 = txt(life, 't-n ink', '启动', 150, -26), m2 = txt(life, 't-n ink', '结束', 700, -26);
  [m1, m2].forEach((m) => { m.style.fontSize = '26px'; });
  const tS = Q(T('j3', '启动')) - 0.2, tE = Q(T('j3', '结束')) - 0.2;
  fadeIn(life, tS - 0.2, { y: 0, d: 0.25 });
  typeText(cmd, '&gt; java Add', tS - 0.35, 26, { cursorUntil: tE + 0.6 });
  fadeIn(m1, tS, { y: 6 }); wipeIn(bar, tS, 'l', tE - tS + 0.15); fadeIn(m2, tE, { y: 6 }); sfx('tick', tE, { p: -0.2 });
  // 它跟别的程序一样：启动时亮起、从操作系统那里分到两格内存；程序结束，它熄灭，两格内存还回去
  powerOn(jvm, tS, 0.35); M.ram.paint([4, 5], tS + 0.15, 'ac', { st: 0.1 }); sfx('blip', tS + 0.2, { g: 0.5, p: 0.3 });
  powerOff(jvm, tE + 0.1, 0.35); M.ram.paint([5, 4], tE + 0.1, null, { st: 0.1 }); sfx('blip', tE + 0.15, { g: 0.4, p: -0.5 });
  // 进程线连到 JVM 那块板
  const link = wire(ov, `M${LX + 632},${372 + 40} L${LX + 632},${rowY}`, 'ac', { w: 3 });
  drawIn(link, tS + 0.1, 0.3);

  // ── Java 源码会编译成字节码 ──
  const RX = 1000, RW = 800;
  const src = h('div', 'panel', world); px(src, RX, 150, RW, 156);
  h('div', 'hd', src, '<span class="mono">Add.java</span><span>源码</span>');
  const code = txt(src, 'code', '<span class="k">static int</span> add(int a, int b) {\n    <span class="k">return</span> a + b; }', 28, 62);
  css(code, { fontSize: '28px', lineHeight: '1.3' });
  const t4 = Q(T('j4')) - 0.1;
  wipeIn(src, t4, 'l', 0.45); sfx('whoosh', t4, { g: 0.4, p: 0.4 });
  [life, link, rowTag, rowLine].forEach((e) => fadeOut(e, t4 + 1.0, { d: 0.4 }));   // 寿命那条线讲完了，先撤
  const jc = arrow(ov, `M${RX + 260},312 L${RX + 260},360`, 'ac', { w: 4 });
  const jcl = txt(world, 't-n ac', '<span class="mono">javac</span> 编译', RX + 284, 314); jcl.style.fontSize = '26px';
  const tBC = Q(T('j4', '字节码')) - 0.35;
  drawIn(jc, tBC - 0.2, 0.3); fadeIn(jcl, tBC - 0.2, { x: -10, y: 0 });
  const BY = 384, BW = 520, rowH = 66;
  const bc = h('div', 'panel', world); px(bc, RX, BY, BW, 56 + rowH * 4 + 16);
  const bcHd = h('div', 'hd', bc, '<span class="mono">Add.class</span><span>字节码</span>');
  const desc = ['取参数 a', '取参数 b', '两数相加', '返回结果'];
  const rows = D.instructions.map(([off, name], i) => {
    const r = h('div', 'op', bc); px(r, 0, 56 + 8 + i * rowH, BW, rowH);
    css(r, { paddingLeft: '24px', height: rowH + 'px' });
    r.innerHTML = `<span class="off">${off}</span><span style="width:230px">${name}</span><span style="font:500 28px 'Sans SC';color:var(--muted)">${desc[i]}</span>`;
    r.dataset.name = name;
    return r;
  });
  wipeIn(bc, tBC, 't', 0.4); sfx('pop', tBC, { p: 0.4 });
  rows.forEach((r, i) => { fadeIn(r, tBC + 0.25 + i * 0.12, { x: 16, y: 0, d: 0.3 }); sfx('tick', tBC + 0.25 + i * 0.12, { g: 0.4 - i * 0.05, p: 0.3 }); });
  const gB = gloss(world, '字节码', '<b>字节码</b>：一套虚拟指令，编译后存在 <em>Add.class</em> 里，交给 JVM 执行', RX, 790, 480);
  fadeIn(gB, Q(T('j4', '字节码')) + 0.1, { y: 10 });
  // 这是写给 JVM 的指令：从字节码画一支箭头到左边那块 JVM
  const toJ = arrow(ov, `M${RX - 8},${BY + 160} C${RX - 70},${BY + 160} ${LX + 820},${rowY + 48} ${LX + 772},${rowY + 48}`, 'ac', { w: 4 });
  const ovA = overlay(world); ovA.appendChild(toJ);
  const tTo = Q(T('j5', 'J V M')) - 0.1;
  drawIn(toJ, tTo, 0.45); sfx('blip', tTo, { p: 0 });
  flash(world, RX + 2, BY + 2 + 56 + 8, BW - 4, rowH * 4, 'var(--amber)', tTo - 0.2, 0.28, 1.0, rows[3]);   // 这四条指令整块亮一下：它们是写给 JVM 的
  // 不针对哪款真实处理器：CPU 那格变暗，旁边标明它不认这套指令
  const cpuDim = h('div', 'blk', world); const cS = M.cpu.S + 24;
  px(cpuDim, M.cpu.cx - cS / 2, M.cpu.cy - cS / 2, cS, cS); css(cpuDim, { background: 'var(--base)' }); cpuDim.dataset.name = 'CPU 变暗';
  const tCPU = Q(T('j5', '真实处理器')) - 0.1;
  A(cpuDim).from({ o: 0 }).at(tCPU, { o: 0.5 }, 0.3);   // 压暗一半：字还看得见
  fadeOut(cpuDim, Q(T('j6')), { d: 0.4 });

  // ── 比如程序调用加法，传入 2 和 3 ──
  const SX = 1560, SW = 240;
  const st = h('div', 'panel', world); px(st, SX, BY, SW, 56 + rowH * 4 + 16);
  h('div', 'hd', st, '<span>操作数栈</span>');
  const well = h('div', 'blk', st); px(well, 60, 96, 116, 210); css(well, { borderLeft: '3px solid var(--line)', borderRight: '3px solid var(--line)', borderBottom: '3px solid var(--line)' });
  well.dataset.name = '栈';
  const t6 = Q(T('j6', '加法')) - 0.15;
  wipeIn(st, t6, 't', 0.4); sfx('pop', t6, { p: 0.6 });
  // 这一次运行：JVM 再亮起来，又分到两格内存
  const tRun0 = Q(T('j6')) - 0.1;
  powerOn(jvm, tRun0, 0.35); M.ram.paint([4, 5], tRun0 + 0.15, 'ac', { st: 0.1 });
  const gS = gloss(world, '操作数栈', '<b>操作数栈</b>：JVM 算东西用的一摞格子，后放进去的先取出来', SX - 30, 790, 270);
  fadeIn(gS, t6 + 0.4, { y: 10 });
  keyed(bcHd.firstChild).at(t6, { html: 'add(2, 3)' });
  const argA = cell(world, a, RX + 232, BY + 6, '', 44), argB = cell(world, b, RX + 324, BY + 6, '', 44);
  [argA, argB].forEach((c) => { c.style.fontSize = '30px'; });
  const labA = txt(world, 'mono t-n muted', 'a', RX + 206, BY + 10), labB = txt(world, 'mono t-n muted', 'b', RX + 298, BY + 10);
  const tArg = Q(T('j6', '2')) - 0.1;
  popIn(argA, tArg); fadeIn(labA, tArg, { y: 0 }); sfx('pop', tArg, { g: 0.7, p: 0.3 });
  popIn(argB, tArg + 0.35); fadeIn(labB, tArg + 0.35, { y: 0 }); sfx('pop', tArg + 0.35, { g: 0.7, p: 0.4 });
  // 演示加法时左边退淡：进程寿命那条线与「操作系统上的程序」标签先撤，硬件、系统与另两个程序压暗（终端留着，输出要落在那里）
  const dimmed = [hw, os, ...apps];
  dimmed.forEach((e) => A(e).at(t6 + 0.2, { o: 0.35 }, 0.4));
  // 栈里的两个格位（world 坐标）：最底下一格、往上一格
  const cellS = 64, slotX = SX + 2 + 60 + 3 + 26 - 2, slot0 = BY + 2 + 96 + 210 - 3 - cellS - 8, slot1 = slot0 - cellS - 8;
  // 当前执行到哪一条：一道青柠色的底，挪到那一行
  const cur = h('div', 'blk', world); px(cur, RX + 2, BY + 2 + 56 + 8, BW - 4, rowH); css(cur, { background: 'var(--plate)', borderLeft: '8px solid var(--ac)' });
  cur.dataset.name = '当前指令';
  bc.parentNode.insertBefore(cur, bc.nextSibling);           // 压在字节码面板上、行字之下
  rows.forEach((r) => cur.parentNode.appendChild(r)); rows.forEach((r) => { px(r, RX + 2, parseFloat(r.style.top) + BY + 2, BW, rowH); });

  // ── 头两条指令，把 2 和 3 依次叠进一个栈 ──
  const t7a = Q(T('j7', '头两条')) - 0.15, t7b = Q(T('j7', '2')) - 0.05, t7c = Q(T('j7', '3')) - 0.05;
  fadeIn(cur, t7a, { x: -20, y: 0, d: 0.3 }); sfx('tick', t7a, { p: 0.3 });
  const c2 = cell(world, a, RX + 232, BY + 6, '', 44), c3 = cell(world, b, RX + 324, BY + 6, '', 44);
  [c2, c3].forEach((c) => { c.style.fontSize = '30px'; A(c).from({ o: 0 }); });
  const fly = (c, t, x0, y0, x1, y1, s1) => { A(c).at(t, { o: 1 }, 0.05).at(t, { x: x1 - x0, y: y1 - y0, s: s1 }, 0.55, 'io3'); };
  // 格子从 44 放大到 64：以左上角为原点，最终位置要把放大考虑进去
  [c2, c3].forEach((c) => { c.style.transformOrigin = '0 0'; });
  fly(c2, t7b, RX + 232, BY + 6, slotX, slot0, cellS / 44); sfx('pop', t7b + 0.45, { p: 0.6 });
  A(cur).at(t7c - 0.25, { y: rowH }, 0.25);
  fly(c3, t7c, RX + 324, BY + 6, slotX, slot1, cellS / 44); sfx('pop', t7c + 0.45, { g: 0.8, p: 0.6 });

  // ── 加法指令取出这两个数，把 5 放回去 ──
  const t8a = Q(T('j8', '加法指令')) - 0.15, t8b = Q(T('j8', '取出')) - 0.05, t8c = Q(T('j8', '5')) - 0.1, t8d = Q(T('j8', '放回去')) - 0.1;
  A(cur).at(t8a, { y: rowH * 2 }, 0.25); sfx('tick', t8a, { p: 0.3 });
  const mx = 1648, my = 312;                                  // 两数被取到栈面板的上方相加
  A(c2).at(t8b, { x: mx - 74 - (RX + 232), y: my - (BY + 6) }, 0.45);
  A(c3).at(t8b + 0.08, { x: mx + 74 - (RX + 324), y: my - (BY + 6) }, 0.45);
  sfx('whoosh', t8b, { g: 0.35, p: 0.5 });
  const plus = txt(world, 'mono ac', '+', mx + 16, my + 2); css(plus, { fontSize: '52px', fontWeight: 800 });
  fadeIn(plus, t8b + 0.4, { y: 0, d: 0.2 });
  const c5 = cell(world, D.output, mx, my, 'ac', cellS);
  A(c2).at(t8c, { x: mx - (RX + 232), o: 0 }, 0.25); A(c3).at(t8c, { x: mx - (RX + 324), o: 0 }, 0.25); fadeOut(plus, t8c, { d: 0.2 });
  popIn(c5, t8c + 0.15); sfx('chime', t8c + 0.15, { g: 0.55, p: 0.5 });
  A(c5).at(t8d, { x: slotX - mx, y: slot0 - my }, 0.5); sfx('pop', t8d + 0.45, { p: 0.6 });

  // ── 最后一条把 5 返回，程序打印出 5 ──
  const t9a = Q(T('j9', '最后一条')) - 0.15, t9b = Q(T('j9', '返回')) - 0.1, t9c = Q(T('j9', '打印')) - 0.05;
  A(cur).at(t9a, { y: rowH * 3 }, 0.25); sfx('tick', t9a, { p: 0.3 });
  const ox = LX + 2 + 36, oy = 140 + 2 + 124;                // 终端里输出那一行
  A(c5).at(t9b, { x: ox - mx, y: oy - my }, 0.85, 'io3'); sfx('whoosh', t9b, { g: 0.5, p: -0.2 });
  A(c5).at(t9c, { o: 0 }, 0.2);
  fadeIn(out, t9c, { y: 0, d: 0.15 }); sfx('chime', t9c, { p: -0.4 });
  // 打印完，程序结束：JVM 跟着熄灭，两格内存还回去（和 j3 讲的一样）
  powerOff(jvm, t9c + 0.7, 0.35); M.ram.paint([5, 4], t9c + 0.7, null, { st: 0.1 }); sfx('blip', t9c + 0.75, { g: 0.4, p: -0.5 });
  A(cur).at(Q(T('j10')) - 0.2, { o: 0 }, 0.35);

  // ── 同一份字节码，交给不同平台上的 JVM：右边换成两台电脑 ──
  const t10 = Q(T('j10')) - 0.1;
  [src, jc, jcl, st, gS, gB, argA, argB, labA, labB, toJ].forEach((e) => fadeOut(e, t10, { d: 0.35 }));
  // 字节码面板缩成一张 Add.class 卡片，飞到上方
  const card = h('div', 'abs', world); px(card, 1290, 170, 240, 76); css(card, { border: '3px solid var(--amber)', background: 'var(--deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
  const cardT = h('span', 'mono', card, 'Add.class'); css(cardT, { fontSize: '34px', fontWeight: 700, color: 'var(--amber)' });
  card.dataset.name = 'Add.class';
  [bc, ...rows].forEach((e) => A(e).at(t10, { o: 0, s: 0.6, y: -120 }, 0.45, 'in3'));
  fadeIn(card, t10 + 0.3, { y: 120, s: 1.4, d: 0.45 }); sfx('whoosh', t10 + 0.3, { g: 0.4, p: 0.4 });
  const mini = [['Windows', 1000], ['Linux', 1420]].map(([osName, x], i) => {
    const g = h('div', 'abs', world); px(g, x, 470, 380, 390); g.dataset.name = osName + ' 上的 JVM';
    const j = board(g, { x: 0, y: 0, w: 380, h: 84, name: nm('java', 'JVM', 52), kind: 'mon', sm: true });
    const o = board(g, { x: 0, y: 104, w: 380, h: 84, name: nm(i ? 'linux' : 'windows', osName, 52), kind: 'os', sm: true });
    const hd = machine(g, 0, 208, 380, { h: 84, name: '硬件', labels: false });
    const res = cell(g, D.output, 290, 10, 'ac', 64); css(res, { background: 'var(--amber)' });
    res.dataset.overlapOk = '1';
    return { g, j, res };
  });
  const tM = Q(T('j10', '不同平台')) - 0.2;
  mini.forEach((m, i) => { fadeIn(m.g, tM + i * 0.18, { y: 40, d: 0.45 }); sfx('thud', tM + i * 0.18 + 0.2, { g: 0.6, p: 0.2 + 0.3 * i }); });
  // 卡片复制成两份，各自落进一台 JVM；随后各打印出 5
  const copies = mini.map((m, i) => {
    const c = h('div', 'abs', world); px(c, 1290, 170, 240, 76); css(c, { border: '3px solid var(--amber)', background: 'var(--deep)', display: 'flex', alignItems: 'center', justifyContent: 'center' });
    const ct = h('span', 'mono', c, 'Add.class'); css(ct, { fontSize: '34px', fontWeight: 700, color: 'var(--amber)' });
    c.dataset.name = 'Add.class 副本';
    return c;
  });
  const tRun = Q(T('j10', 'J V M')) - 0.4;
  copies.forEach((c, i) => {
    const tx = [1000, 1420][i] + 40 - 1290, ty = 470 + 4 - 170;
    A(c).from({ o: 0 }).at(tRun, { o: 1 }, 0.05).at(tRun, { x: tx, y: ty, s: 0.8 }, 0.6, 'io3').at(tRun + 0.6, { o: 0 }, 0.25);
    sfx('blip', tRun + 0.55 + i * 0.08, { g: 0.7, p: 0.3 + 0.3 * i });
  });
  mini.forEach((m, i) => { popIn(m.res, tRun + 0.9 + i * 0.12); });
  sfx('chime', tRun + 0.95, { g: 0.6, p: 0.5 });

  // ── 只给一个程序提供执行环境的，叫进程虚拟机 ──
  const t11 = Q(T('j11')) - 0.1;
  fadeOut(term, t11 - 0.3, { d: 0.35 });
  mini.forEach((m, i) => A(m.g).at(t11 + i * 0.1, { o: 0, y: 60 }, 0.45, 'in3'));
  fadeOut(card, t11, { y: -30, d: 0.4 });
  sfx('whoosh', t11, { g: 0.35, p: 0.5 });
  dimmed.forEach((e) => A(e).at(t10, { o: 1 }, 0.4));
  const ptag = tag(world, '进程虚拟机', LX + 504 + 270, rowY + 26);
  const tPV = Q(T('j11', '进程虚拟机')) - 0.1;
  popIn(ptag, tPV); sfx('chime', tPV, { g: 0.7, p: -0.4 });
  const gP = gloss(world, '进程虚拟机', '<b>进程虚拟机</b>：给一个程序用，随它启动、结束', LX, 230, 860);
  fadeIn(gP, t11, { x: -16, y: 0 });
  const pring = h('div', 'blk', world); px(pring, LX + 498, rowY - 6, 268, 108); css(pring, { border: '4px solid var(--ac)' }); pring.dataset.name = '进程虚拟机外框';
  fadeIn(pring, tPV, { y: 0, d: 0.3 });
  // 在用它的：一个 Java 程序，落在 JVM 上
  const prog = board(world, { x: LX + 504, y: rowY - 124, w: 256, h: 96, name: 'Java 程序', sub: 'Add', kind: 'app', sm: true, col: true });
  css(prog, { borderColor: 'var(--amber)', borderWidth: '3px' });
  const tProg = Q(T('j11', '一个程序')) - 0.15;
  dropIn(prog, tProg, { y: -60 }); sfx('pop', tProg + 0.2, { p: -0.3 });
  // 一个程序跑起来，它的 JVM 也跟着起来：亮起，再分到两格内存
  powerOn(jvm, tProg + 0.3, 0.35); M.ram.paint([4, 5], tProg + 0.45, 'ac', { st: 0.1 });
  flash(world, LX + 504, rowY - 124, 256, 96, 'var(--amber)', tProg + 0.4, 0.6, 1.0, prog);
  // 提供执行环境：JVM 那一层的青柠色漫到程序上
  const tEnv = Q(T('j11', '执行环境')) - 0.1;
  flash(world, LX + 504, rowY - 124, 256, 220, 'var(--ac)', tEnv, 0.55, 1.0, prog); sfx('tick', tEnv, { g: 0.5, p: -0.3 });
  // 只给一个程序：另两个程序退淡
  apps.forEach((e) => A(e).at(Tend('j11') - 0.5, { o: 0.35 }, 0.5));

  // 镜头：前半段只有左边这台机器，镜头对着它（右半边空着不留在画里）；讲到编译成字节码时横移过去，右边的源码与字节码随之进画
  const tPan = Q(T('j4')) - 0.7;
  cam.track(s.start, { x: 548, y: VH / 2, z: 1 }, [
    [s.start + 0.7, { x: 566 }, tPan - s.start - 0.8, { ease: 'none', sfx: false }],
    [tPan, { x: 972 }, 1.3, { g: 0.4 }],
    [tPan + 1.4, { x: 946 }, t11 - 0.3 - tPan - 1.4, { ease: 'none', sfx: false }],
    [t11 - 0.2, { x: 560 }, 1.2, { g: 0.35 }],                       // 右边讲完撤走：镜头回到这台机器，落在「进程虚拟机」上
    [t11 + 1.1, { x: 572 }, s.end - t11 - 1.2, { ease: 'none', sfx: false }],
  ]);
});
