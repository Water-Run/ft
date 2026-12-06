// map：第 02 章「源码地图」。
// 主画面是整屏的文件图：两个程序、20 个核心文件、12 个库文件，按源码里的路线顺序排开；
// 旁白讲到哪个文件，哪个文件就点亮成实心深蓝（白字），讲过后退成浅紫；脚本的数据在文件之间流动。
// 左下角是贯穿程序（counter.lua 与它的 28 行），右下角是注解带。
if (!document.getElementById('map-style')) {
  const st = document.createElement('style');
  st.id = 'map-style';
  st.textContent = [
    '.m-file { border:2px solid #CCCCCC; background:#FFFFFF; }',
    '.m-file.prog { border-width:3px; }',
    '.m-file.lib { border-style:dashed; }',
    '.m-file .nm { position:absolute; left:14px; top:9px; font:500 28px/1 "Mono","Sans SC"; color:#000000; opacity:0; }',
    '.m-chip { background:#000080; color:#FFFFFF; font:500 28px/36px "Mono","Sans SC"; text-align:center; border-radius:4px; }',
    /* 数据片停在实心深蓝的格子上时反白：状态由 t 直接写进 style，不挂在类名上（keyed() 会把 className 复位） */
    '.m-lab { font:500 28px/1.2 "Inter","Sans SC"; color:#5A5A5A; }',
    '.m-lab .nm { position:relative; display:inline-block; }',
    '.m-card { border:2px solid #000080; background:#FFFFFF; opacity:0; }',
    '.m-bars i { position:absolute; background:#000080; }',
    '.m-row { position:absolute; box-sizing:border-box; background:#000080; color:#FFFFFF; font:500 28px/34px "Mono","Sans SC"; padding-left:14px; white-space:pre; }',
    '.m-bar { position:absolute; box-sizing:border-box; background:#000000; color:#FFFFFF; font:500 32px/64px "Mono","Sans SC"; padding-left:24px; white-space:nowrap; }',
  ].join('\n');
  document.head.appendChild(st);
}

scene('map', ({ root, s, c0 }) => {
  const { world, cam } = stage(root);
  cam.cut(s.start, { x: 960, y: 540, z: 1 });
  const NAVY = '#000080', INK = '#000000', HL = '#D0D0FF', RULE = '#CCCCCC', PAGE = '#FFFFFF';
  const CTX = '#F0F0FA', LIT = '#E0E0F2';   // 库里的文件：还没讲到 / 讲过了

  // ── 版面：六列六行。程序占左列，核心 20 个占中间五列四行，库 12 个在下面两行 ──
  const CW = 240, CH = 80, GX = 40, X0 = 120, Y0 = 212, ROW = 92, LIBY = 620;
  const cx = (k) => X0 + k * (CW + GX);
  const ry = (r) => Y0 + r * ROW;

  // ── 文件图 ──
  const cellEl = {}, pos = {}, names = [];
  const mk = (name, x, y, cls) => {
    const e = h('div', 'abs m-file' + (cls ? ' ' + cls : ''), world);
    px(e, x, y, CW, CH);
    const nm = h('span', 'nm', e, name);
    cellEl[name] = e; pos[name] = { x, y }; names.push(nm);
    return e;
  };
  DATA.files.programs.forEach((n, i) => mk(n, cx(0), ry(i), 'prog'));
  DATA.files.core.forEach((n, i) => mk(n, cx(1 + i % 5), ry(Math.floor(i / 5))));
  DATA.files.lib.forEach((n, i) => mk(n, cx(i % 6), LIBY + Math.floor(i / 6) * ROW, 'lib'));
  const nmOf = (n) => cellEl[n].querySelector('.nm');
  const libCells = DATA.files.lib.map((n) => cellEl[n]);
  const coreCells = DATA.files.core.map((n) => cellEl[n]);

  // 三种状态：ctx 还没讲到（退淡）→ lit 讲过了（浅紫）→ cur 正在讲（实心深蓝、白字）
  const setState = (n, t, st) => {
    const e = cellEl[n], nm = nmOf(n);
    to(e, t, { backgroundColor: st === 'cur' ? NAVY : st === 'lit' ? HL : CTX, borderColor: st === 'cur' ? NAVY : RULE, duration: 0.3, ease: 'power1.inOut' });
    to(nm, t, { opacity: st === 'ctx' ? 0.45 : 1, color: st === 'cur' ? PAGE : st === 'ctx' ? INK : NAVY, duration: 0.15, ease: 'power1.inOut' });
    to(nm, t, { fontWeight: st === 'cur' ? 700 : 400, duration: 0.2 });
  };
  // 讲过的文件退回去一点，画面才不会越堆越满
  const settle = (list, t) => to(list.map(nmOf), t, { opacity: 0.45, duration: 0.6, ease: 'power1.out' });
  // 一组文件一个接一个地亮成实心深蓝（白字），停留到 tEnd 再一起退成 rest
  const sweep = (list, t0, dt, tEnd, rest) => {
    list.forEach((n, k) => {
      const c = cellEl[n], nm = nmOf(n), tIn = t0 + k * dt;
      to(c, tIn, { backgroundColor: NAVY, borderColor: NAVY, duration: 0.18, ease: 'power1.out' });
      to(nm, tIn, { color: PAGE, opacity: 1, duration: 0.1 });
      to(c, tEnd, { backgroundColor: rest, borderColor: RULE, duration: 0.35, ease: 'power1.inOut' });
      to(nm, tEnd, { color: NAVY, opacity: rest === CTX ? 0.45 : 1, duration: 0.12 });
    });
  };

  // ── 分组标签 ──
  const mkLab = (x, y, text) => {
    const e = h('div', 'abs m-lab', world); px(e, x, y);
    h('span', 'nm', e, text);
    e.style.opacity = '0';
    return e;
  };
  const labProg = mkLab(X0, 164, '程序 · 2');
  const labCore = mkLab(cx(1), 164, '核心');
  const labLib = mkLab(X0, 576, '库');
  const labKey = (el, text, t) => keyed(el).at(t, { html: '<span class="nm">' + text + '</span>' });

  // ── 贯穿程序：counter.lua 与它的 28 行（28 根条：四列七行）──
  const card = h('div', 'abs m-card', world); px(card, X0, ry(2), CW, 166);
  const cardTitle = h('div', 'abs m-lab', world); px(cardTitle, X0 + 14, ry(2) + 8);
  h('span', 'nm', cardTitle, 'counter.lua');
  cardTitle.style.opacity = '0';
  const cardLines = h('div', 'abs m-lab', world); px(cardLines, X0 + 14, ry(2) + 40);
  h('span', 'nm', cardLines, '28 行');
  cardLines.style.opacity = '0';
  const bars = h('div', 'abs m-bars', world); px(bars, X0 + 14, ry(2) + 76);
  const barEls = [];
  for (let i = 0; i < 28; i++) {
    const b = h('i', '', bars); px(b, (i % 4) * 54, Math.floor(i / 4) * 12, 46, 11);
    barEls.push(b);
  }
  // 卡片在 [a, b) 这段时间是实心深蓝的（白字），之后退成 rest
  const cardOn = (a, b, rest) => {
    to(card, a, { backgroundColor: NAVY, duration: 0.3, ease: 'power1.inOut' });
    to([cardTitle, cardLines], a, { color: PAGE, duration: 0.15 });
    to(card, b, { backgroundColor: rest || PAGE, duration: 0.3, ease: 'power1.inOut' });
    to([cardTitle, cardLines], b, { color: '#5A5A5A', duration: 0.15 });
  };

  // ── 注解带（右下）──
  const GX0 = 760, GW = 1040;
  const glossAt = (y, term, text, t, dur) => {
    const g = gloss(world, { x: GX0, y, w: GW, term, text });
    show(g, t, { y: 0, d: 0.35 });
    hide(g, t + dur, { y: 0, d: 0.45 });
    return g;
  };

  // 线画出来之前，箭头端点先藏起来：marker 一直显形会在地图上留下杂散三角
  const arrowLater = (p, t) => {
    const id = p.getAttribute('marker-end');
    if (!id) return;
    p.removeAttribute('marker-end');
    F((tt) => { if (tt >= t && p.getAttribute('marker-end') !== id) p.setAttribute('marker-end', id); });
  };

  // ── 数据片：在文件之间流动的那一份脚本 ──
  const chip = h('div', 'abs m-chip', world);
  px(chip, 0, 0, 96, 36);
  const chipTx = h('span', '', chip, '脚本');
  const chipKey = keyed(chipTx);
  let chx = pos['lua.c'].x + 12, chy = pos['lua.c'].y + 40;
  const chipAt = (n, t, d) => {
    const p = pos[n], lx = p.x + 12, ly = p.y + 40;
    fromTo(chip, t, { x: chx, y: chy }, { x: lx, y: ly, duration: d, ease: 'power2.inOut' });
    chx = lx; chy = ly;
  };
  // 数据片停在实心深蓝的格子上时反白（白底深蓝字），否则深蓝底白字
  const inv = [];
  const invOn = (a, b) => { inv.push([a, b]); };
  F((t) => {
    const v = inv.some(([a, b]) => t >= a && t < b);
    chip.style.background = v ? PAGE : NAVY;
    chip.style.color = v ? NAVY : PAGE;
    chip.style.boxShadow = v ? 'inset 0 0 0 2px ' + NAVY : 'none';
  });

  // ── 地图先排好，名字等章节卡收走再出现 ──
  const TE = s.start + 0.55, T0 = c0 + 0.35;
  show(Object.keys(cellEl).map((n) => cellEl[n]), TE, { d: 0.45, stagger: 0.03 });
  show(card, TE + 0.2, { y: 0, d: 0.5 });
  sfx('whoosh', TE, { g: 0.4 });
  to(names, T0, { opacity: 0.45, duration: 0.3, stagger: 0.012 });
  to([cardTitle, cardLines], T0, { opacity: 1, duration: 0.4, stagger: 0.12 });

  // m1：src 目录里的两个程序 —— 说到哪个，哪个是实心深蓝的
  const t1a = T('m1', 'lua 点 c'), t1b = T('m1', 'lua C 点 c');
  setState('lua.c', t1a, 'cur');
  setState('luac.c', t1b, 'cur');
  sfx('pop', t1a, { g: 0.45 });
  sfx('pop', t1b, { g: 0.45 });
  show(labProg, T('m1', '两个程序'), { y: 0, d: 0.35 });
  hudFile(t1a, 'lua.c');

  // m2：其余的文件属于那个 C 库 —— 两个程序退成浅紫，32 个文件描上深蓝的边
  const t2a = T('m2', '其余的文件'), t2b = T('m2', 'C 库');
  ['lua.c', 'luac.c'].forEach((n) => setState(n, t2a, 'lit'));
  show([labCore, labLib], t2a, { y: 0, d: 0.35, stagger: 0.15 });
  sfx('blip', t2a, { g: 0.4 });
  to([labCore, labLib], T('m2', '属于'), { color: NAVY, duration: 0.35 });
  to(coreCells.concat(libCells), t2b, { borderColor: NAVY, duration: 0.4 });

  // m3：Makefile 把其中的 C 文件分成两组 —— 两道深蓝的粗框先后画出
  const ov = overlay(world);
  const rectCore = path(ov, 'M396,208 L1764,208 L1764,572 L396,572 Z', 'navy', { w: 6, arrow: false });
  const rectLib = path(ov, 'M116,614 L1764,614 L1764,800 L116,800 Z', 'navy', { w: 6, arrow: false });
  const t3a = T('m3', 'Makefile'), t3b = T('m3', '分成两组');
  glossAt(812, 'Makefile', '构建脚本：规定哪些 C 文件编成库、哪些编成程序', t3a, 7);
  sfx('tick', t3a, { g: 0.35 });
  draw(rectCore, t3a + 0.3, 0.9);
  draw(rectLib, t3b, 0.9);
  sfx('blip', t3b, { g: 0.35 });

  // m4：20 个核心文件，12 个库文件 —— 说到哪一组，哪一组一个接一个亮成实心深蓝，再退成浅紫
  const t4a = T('m4', '20 个核心文件'), t4b = T('m4', '12 个库文件');
  labKey(labCore, '核心 · 20', t4a);
  labKey(labLib, '库 · 12', t4b);
  sweep(DATA.files.core, t4a, 0.05, t4b - 0.08, HL);
  sweep(DATA.files.lib, t4b, 0.07, t4b + 1.27, HL);
  sfx('tick', t4a, { g: 0.35 });
  sfx('tick', t4b, { g: 0.35 });

  // m5：那 28 行交给 lua.c，核心文件一个接一个地动起来
  const t5a = T('m5', '28 行'), t5b = T('m5', 'lua 点 c'), t5c = T('m5', '核心文件');
  cardOn(t5a, t5b + 0.9, HL);
  sfx('pop', t5a, { g: 0.45 });
  fromTo(chip, t5b, { x: chx, y: chy, opacity: 0 }, { x: chx, y: chy, opacity: 1, duration: 0.3 });
  setState('lua.c', t5b, 'cur');
  invOn(t5b + 0.1, T('m6', '库') + 0.15);
  sfx('blip', t5b, { g: 0.5 });
  sweep(DATA.files.core, t5c, 0.11, T('m6', 'lua 点 c'), LIT);

  // m6：lua.c 把脚本交给库去加载 —— 数据片到 lauxlib.c 停一下
  const t6a = T('m6', 'lua 点 c'), t6b = T('m6', '库');
  hudFile(t6a, 'lua.c');
  setState('lua.c', t6b, 'lit');
  chipAt('lauxlib.c', t6b, 0.7);
  setState('lauxlib.c', t6b + 0.65, 'cur');
  invOn(t6b + 0.75, T('m7', 'L zio') + 0.15);

  // m7：lzio 把读进来的数据接成一串字节
  const t7 = T('m7', 'L zio');
  setState('lauxlib.c', t7, 'lit');
  chipAt('lzio.c', t7, 1.4);
  setState('lzio.c', t7 + 1.35, 'cur');
  invOn(t7 + 1.45, T('m8', 'L lex') + 0.15);
  sfx('tick', t7, { g: 0.45 });
  hudFile(t7, 'lzio.c');

  // m8：llex 把字节切成一个个有意义的小单位
  const t8 = T('m8', 'L lex');
  setState('lzio.c', t8, 'lit');
  chipAt('llex.c', t8, 1.8);
  setState('llex.c', t8 + 1.75, 'cur');
  invOn(t8 + 1.85, T('m9', 'L parser') + 0.15);
  sfx('tick', t8, { g: 0.45 });
  hudFile(t8, 'llex.c');

  // m9：lparser 读懂语法，lcode 跟在后面写下指令
  const t9a = T('m9', 'L parser'), t9b = T('m9', 'L code'), t9i = T('m9', '指令');
  setState('llex.c', t9a, 'lit');
  chipAt('lparser.c', t9a, 1.4);
  setState('lparser.c', t9a + 1.35, 'cur');
  invOn(t9a + 1.45, t9b + 0.15);
  setState('lparser.c', t9b, 'lit');
  chipAt('lcode.c', t9b, 1.4);
  setState('lcode.c', t9b + 1.35, 'cur');
  invOn(t9b + 1.45, T('m10', '函数') + 0.15);
  sfx('tick', t9a, { g: 0.45 });
  sfx('tick', t9b, { g: 0.45 });
  hudFile(t9a, 'lparser.c');
  hudFile(t9b, 'lcode.c');
  // 写下指令：注解带里排出五条真实的指令（02_counter.lua 主函数的头五条）
  const insCells = DATA.counter.listing[0].code.slice(0, 5).map((it, i) => {
    const c = cell(world, { x: GX0 + i * 192, y: 812, w: 180, h: 56, text: it.op, cls: 'solid' });
    c.style.fontSize = '28px';
    fadeIn(c, t9i + i * 0.08, { d: 0.25 });
    return c;
  });
  const gIns = gloss(world, { x: GX0, y: 884, w: GW, term: '指令', text: '编译后的机器操作：存放在函数的 Proto 里，由虚拟机逐条取出执行' });
  fadeIn(gIns, t9i + 0.1, { d: 0.4 });

  // m10：整个脚本已经变成一个函数，交回 lua.c 手里
  const t10s = T('m10', '整个脚本'), t10f = T('m10', '函数');
  insCells.forEach((e) => fadeOut(e, t10s, { d: 0.3 }));
  fadeOut(gIns, t10s, { d: 0.3 });
  chipKey.at(t10f, { html: '函数' });
  sfx('blip', t10f, { g: 0.5 });
  setState('lcode.c', t10f, 'lit');
  chipAt('lua.c', t10f, 1.4);
  setState('lua.c', t10f + 1.35, 'cur');
  invOn(t10f + 1.45, T('m13', 'L V M') + 0.15);
  settle(['lzio.c', 'llex.c', 'lparser.c', 'lcode.c'], t10f + 0.8);

  // m11–m12：可程序还一行都没有执行；lua.c 调用这个函数，程序才真正开始
  const t11 = T('m11', '一行都没有'), t12a = T('m12', '调用'), t12b = T('m12', '真正开始'), t15 = T('m15');
  cardOn(t11, t12b);
  F((t) => {
    const waiting = t >= t12a && t < t12b;                 // 卡片是深蓝的：28 行先以白条列出
    const k = t < t12b ? 0 : Math.min(28, Math.floor((t - t12b) / (t15 - t12b) * 28) + 1);
    barEls.forEach((b, i) => { b.style.background = waiting ? PAGE : t < t12b ? NAVY : i < k ? NAVY : RULE; });
  });

  // m13：指令交给 lvm，一条一条地执行
  const t13a = T('m13', 'L V M');
  chipKey.at(t13a, { html: '指令' });
  sfx('blip', t13a, { g: 0.45 });
  setState('lua.c', t13a, 'lit');
  chipAt('lvm.c', t13a, 0.9);
  setState('lvm.c', t13a + 0.85, 'cur');
  invOn(t13a + 0.95, T('m14', '调用') + 0.15);
  fromTo(chip, t13a + 1.0, { x: chx, y: chy }, { x: chx + 110, y: chy, duration: 0.7, ease: 'power2.inOut' });
  chx += 110;
  hudFile(t13a, 'lvm.c');

  // m14：函数的调用与返回、出错时的跳转归 ldo 管
  const t14a = T('m14', '调用'), t14d = T('m14', 'L do');
  const arc = wire(ov, [cx(1) + CW, ry(1) + 26], [cx(2), ry(1) + 26], { color: 'red', w: 2.5, bend: -110 });
  arrowLater(arc, t14a);
  draw(arc, t14a, 0.8);
  sfx('tick', t14a, { g: 0.4 });
  setState('lvm.c', t14a, 'lit');
  chipAt('ldo.c', t14a, 1.0);
  setState('ldo.c', t14a + 0.95, 'cur');
  invOn(t14a + 1.05, t15 + 0.15);
  sfx('pop', t14d, { g: 0.45 });
  hudFile(t14d, 'ldo.c');
  const doBar = h('div', 'abs m-bar', world, 'ldo.c：函数的调用与返回、出错时的跳转'); px(doBar, GX0, 820, 760, 64);
  fadeIn(doBar, t14d, { d: 0.3 }); fadeOut(doBar, t15, { d: 0.3 });

  // m15：四行输出，各自牵动了别的文件 —— 四行依次打出，都是实心深蓝的
  setState('ldo.c', t15, 'lit');
  settle(['lvm.c'], t15 + 0.8);
  const outs = DATA.counter.out.map((line, i) => {
    const r = h('div', 'abs m-row', world, line.replace(/\t/g, '    ')); px(r, 120, 812 + i * 34, 620, 34);
    appear(r, t15 + i * 0.5);
    sfx('pop', t15 + i * 0.5, { g: 0.4 });
    return r;
  });
  const rowSet = (r, t, on) => to(r, t, { backgroundColor: on ? NAVY : HL, color: on ? PAGE : NAVY, duration: 0.25 });

  // m16：计数器的数住在一张表里，那是 ltable 的事 —— 其余三行退成浅紫
  const t16a = T('m16', '计数器'), t16t = T('m16', '表'), t16c = T('m16', 'L table');
  [1, 2, 3].forEach((i) => rowSet(outs[i], t16a, false));
  glossAt(812, '表', 'Lua 唯一的数据结构机制：整数下标与字段可以放在同一张表里', t16t, 6);
  setState('ltable.c', t16t, 'cur');
  sfx('tick', t16c, { g: 0.4 });
  hudFile(t16c, 'ltable.c');

  // m17：函数返回以后计数器还能接着走，靠的是 lfunc
  const t17a = T('m17', '函数'), t17b = T('m17', '接着走'), t17c = T('m17', 'L func');
  setState('ltable.c', t17a, 'lit');
  rowSet(outs[0], t17a, false);
  glossAt(876, '闭包', '函数连同它从外层带走的变量引用：外层函数返回后仍然有效', t17c, 6.5);
  setState('lfunc.c', t17b, 'cur');
  sfx('tick', t17c, { g: 0.4 });
  hudFile(t17c, 'lfunc.c');

  // m18：停下与醒来、抛出与接住，都要经过 ldo —— 三行输出依次亮起
  const t18a = T('m18', '停下'), t18b = T('m18', '醒来'), t18c = T('m18', '抛出'), t18d = T('m18', 'L do');
  setState('lfunc.c', t18a, 'lit');
  rowSet(outs[1], t18a, true); rowSet(outs[2], t18b, true); rowSet(outs[3], t18c, true);
  [1, 2, 3].forEach((i) => rowSet(outs[i], t18d - 0.9, false));
  setState('ldo.c', t18d, 'cur');
  invOn(t18d + 0.1, T('m19', '值') + 0.15);
  sfx('tick', t18d, { g: 0.4 });
  hudFile(t18d, 'ldo.c');
  settle(['ltable.c', 'lfunc.c'], t18d + 0.8);

  // m19：值怎样表示，字符串怎样管理
  const t19a = T('m19', '值'), t19b = T('m19', '字符串');
  setState('ldo.c', t19a, 'lit');
  setState('lobject.c', t19a, 'cur');
  setState('lstring.c', t19b, 'cur');
  sfx('tick', t19a, { g: 0.4 });
  sfx('tick', t19b, { g: 0.4 });
  hudFile(t19a, 'lobject.c');

  // m20：内存怎样分配、怎样收回，也各有各的文件
  const t20 = T('m20'), t20a = T('m20', '分配'), t20b = T('m20', '收回');
  setState('lobject.c', t20, 'lit'); setState('lstring.c', t20, 'lit');
  setState('lmem.c', t20a, 'cur');
  setState('lgc.c', t20b, 'cur');
  setState('lmem.c', t20b + 0.9, 'lit');
  setState('lgc.c', t20b + 0.9, 'lit');
  sfx('tick', t20a, { g: 0.4 });
  sfx('tick', t20b, { g: 0.4 });
  settle(['lobject.c', 'lstring.c'], t20a + 0.8);
  hudFile(t20a, 'lmem.c');
  hudFile(t20b, 'lgc.c');

  // m21：lua.c 和标准库都不直接碰这些内部结构 —— 程序、标准库、内部结构，三块先后亮成实心深蓝
  const t21a = T('m21', 'lua 点 c'), t21b = T('m21', '标准库'), t21c = T('m21', '内部结构');
  chipAt('lua.c', t21a, 1.0);
  setState('lua.c', t21a, 'cur');
  invOn(t21a + 1.1, T('m22', 'L API') + 0.15);
  sfx('blip', t21b, { g: 0.4 });
  DATA.files.lib.forEach((n, k) => setState(n, t21b + k * 0.03, 'cur'));
  settle(['lmem.c', 'lgc.c'], t21b + 0.8);
  DATA.files.core.forEach((n, k) => setState(n, t21c + k * 0.03, 'cur'));
  hudFile(t21a, 'lua.c');

  // m22：它们只通过 lapi 留出的接口，和核心打交道 —— 只剩 lapi.c 是实心深蓝的，请求经它进到 lvm.c
  const t22 = T('m22'), t22a = T('m22', 'L API'), t22b = T('m22', '接口'), t22c = T('m22', '核心');
  glossAt(812, 'C API', '宿主与核心之间唯一的公开入口：lapi.c 里的 lua_ 函数都走这一层', t22, 5);
  setState('lua.c', t22a, 'lit');
  DATA.files.lib.forEach((n) => setState(n, t22a, 'lit'));
  sfx('blip', t22a, { g: 0.45 });
  hudFile(t22a, 'lapi.c');
  DATA.files.core.forEach((n) => { if (n !== 'lapi.c' && n !== 'lvm.c') setState(n, t22c, 'lit'); });
  chipKey.at(t22b, { html: '请求' });
  chipAt('lapi.c', t22b, 0.6);
  invOn(t22b + 0.7, t22c + 0.95);
  chipAt('lvm.c', t22c, 0.9);
  setState('lvm.c', t22c + 0.85, 'cur');
  invOn(t22c + 1.0, Infinity);
  const w1 = path(ov, 'M' + (X0 + CW) + ',' + (ry(0) + 28) + ' L380,' + (ry(0) + 28) + ' L380,' + (ry(3) + 40) + ' L' + cx(1) + ',' + (ry(3) + 40), 'navy', { w: 2.5 });
  arrowLater(w1, t22b);
  draw(w1, t22b, 0.8);
  const w2 = wire(ov, [cx(2), LIBY + 20], [cx(1) + CW, ry(3) + 52], { color: 'navy', w: 2.5 });
  arrowLater(w2, t22b + 0.2);
  draw(w2, t22b + 0.2, 0.6);
  const w3 = path(ov, 'M' + (cx(1) + CW) + ',' + (ry(3) + 40) + ' L660,' + (ry(3) + 40) + ' L660,' + (ry(1) + 40) + ' L' + (cx(1) + CW) + ',' + (ry(1) + 40), 'navy', { w: 2.5 });
  arrowLater(w3, t22c);
  draw(w3, t22c, 0.7);
  sfx('whoosh', t22b, { g: 0.4 });
});
