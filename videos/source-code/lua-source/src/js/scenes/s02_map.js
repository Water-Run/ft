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
    '.m-tag { position:absolute; box-sizing:border-box; background:#000080; color:#FFFFFF; display:flex; align-items:center; justify-content:center; font:500 30px/1 "Inter","Sans SC"; border-radius:4px; }',
    '.m-band { box-sizing:border-box; background:#000080; color:#FFFFFF; font:500 38px/64px "Inter","Sans SC"; padding-left:24px; white-space:nowrap; }',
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
  // 底色、边框、字色、字重一次换到位：分别用补间会经过两者中间色，
  // 白字压在半深蓝上只有 1.9:1（对比度不够）。这里都由 t 直接算出，正放倒放一致。
  const FSTATE = new Map();
  const S0 = { bg: PAGE, bd: RULE, fg: INK, fw: 400 };
  const S_CUR = { bg: NAVY, bd: NAVY, fg: PAGE, fw: 700 };
  const S_LIT = { bg: HL, bd: RULE, fg: NAVY, fw: 400 };
  const S_CTX = { bg: CTX, bd: RULE, fg: INK, fw: 400 };
  const pushState = (n, t, s) => {
    let a = FSTATE.get(n);
    if (!a) { a = []; FSTATE.set(n, a); }
    a.push({ t, ...s });
    a.sort((x, y) => x.t - y.t);
  };
  const setState = (n, t, st) => {
    pushState(n, t, st === 'cur' ? S_CUR : st === 'lit' ? S_LIT : S_CTX);
    to(nmOf(n), t, { opacity: st === 'ctx' ? DIMT : 1, duration: 0.15 });
    return n;
  };
  // 讲过的文件退回去一点，画面才不会越堆越满
  const settle = (list, t) => to(list.map(nmOf), t, { opacity: DIMT, duration: 0.6, ease: 'power1.out' });
  // 一组文件一个接一个地亮成实心深蓝（白字），停留到 tEnd 再一起退成 rest
  const sweep = (list, t0, dt, tEnd, rest) => {
    list.forEach((n, k) => {
      const nm = nmOf(n), tIn = t0 + k * dt;
      pushState(n, tIn, S_CUR);
      pushState(n, tEnd, { bg: rest, bd: RULE, fg: NAVY, fw: 400 });
      to(nm, tIn, { opacity: rest === CTX ? DIMT : 1, duration: 0.15 });
    });
  };
  F((t) => {
    for (const [n, evs] of FSTATE) {
      let s = S0;
      for (const e of evs) { if (t >= e.t) s = e; else break; }
      const e = cellEl[n], nm = nmOf(n);
      if (e.style.backgroundColor !== s.bg) e.style.backgroundColor = s.bg;
      if (e.style.borderColor !== s.bd) e.style.borderColor = s.bd;
      if (nm.style.color !== s.fg) nm.style.color = s.fg;
      if (nm.style.fontWeight !== String(s.fw)) nm.style.fontWeight = String(s.fw);
    }
  });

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
  // 卡片在 [a, b) 这段时间是实心深蓝的（白字），之后退成 rest；底色与字色同时换
  const CARD = [];
  const cardOn = (a, b, rest) => { CARD.push({ a, b, rest: rest || PAGE }); CARD.sort((x, y) => x.a - y.a); };
  F((t) => {
    let bg = PAGE, fg = '#5A5A5A';
    for (const c of CARD) {
      if (t >= c.a && t < c.b) { bg = NAVY; fg = PAGE; }
      else if (t >= c.b) { bg = c.rest; fg = '#5A5A5A'; }
    }
    if (card.style.backgroundColor !== bg) card.style.backgroundColor = bg;
    if (cardTitle.style.color !== fg) cardTitle.style.color = fg;
    if (cardLines.style.color !== fg) cardLines.style.color = fg;
  });

  // ── 注解带（右下）──
  const GX0 = 770, GW = 1010;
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
  // 数据片：显隐（讲内部结构时收起来）与反白，都由 t 直接算出
  const inv = [];
  const invOn = (a, b) => { inv.push([a, b]); };
  const chipShow = [];   // 数据片在画面上的时段
  const chipOn = (a, b) => chipShow.push([a, b]);
  F((t) => {
    let vis = 0;
    for (const [a, b] of chipShow) {
      let k = 0;
      if (t >= a && t < b) k = Math.min(1, (t - a) / 0.3);
      else if (t >= b && t < b + 0.3) k = 1 - (t - b) / 0.3;
      if (k > vis) vis = k;
    }
    chip.style.opacity = vis.toFixed(3);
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
  to(names, T0, { opacity: DIMT, duration: 0.3, stagger: 0.012 });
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
  DATA.files.core.concat(DATA.files.lib).forEach((n) => pushState(n, t2b, { bg: PAGE, bd: NAVY, fg: INK, fw: 400 }));

  // m3：Makefile 把其中的 C 文件分成两组 —— 两道深蓝的粗框先后画出
  const ov = overlay(world);
  const rectCore = path(ov, 'M396,208 L1764,208 L1764,572 L396,572 Z', 'navy', { w: 6, arrow: false });
  const rectLib = path(ov, 'M116,614 L1764,614 L1764,800 L116,800 Z', 'navy', { w: 6, arrow: false });
  const t3a = T('m3', 'Makefile'), t3b = T('m3', '分成两组');
  glossAt(824, 'Makefile', '构建脚本：规定哪些 C 文件编成库、哪些编成程序', t3a, 7);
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
  fromTo(chip, t5b, { x: chx, y: chy }, { x: chx, y: chy, duration: 0.3 });
  setState('lua.c', t5b, 'cur');
  // 数据片淡入的这 0.3 秒里它还是实心深蓝的：反白（白底深蓝框）要等淡入结束后再开始，
  // 否则「先白（半透明）→ 深蓝 → 再白」会在两三帧内回到原值，看上去是一下闪烁。
  invOn(t5b + 0.6, T('m6', '库') + 0.15);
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
  // 讲到 lparser.c 的这一刻就把这一格点亮（原来是等数据片飞过去才亮，只亮 0.2 秒，像闪了一下）
  setState('lparser.c', t9a, 'cur');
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
  const gIns = gloss(world, { x: GX0, y: 896, w: GW, term: '指令', text: '编译后的机器操作：存放在函数的 Proto 里，由虚拟机逐条取出执行' });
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
  // m11–m12 的结论牌：把「一行都还没执行」与「调用之后才真正开始」写成两块实心深蓝的牌。
  // 牌整块出现、整块退场：这段原本只有「卡片变深蓝」与「行条变白」两次变化，中间隔了 2.7 秒。
  const band = (text) => { const e = h('div', 'abs m-band', world); px(e, GX0, 812, GW, 64); e.textContent = text; e.style.opacity = '0'; return e; };
  const bA = band('28 行 · 一行都还没执行');
  const bB = band('调用之后，程序才真正开始');
  const bA0 = T('m11', '执行'), bSw = T('m12', '函数');
  F((t) => { bA.style.opacity = t >= bA0 && t < bSw ? '1' : '0'; bB.style.opacity = t >= bSw && t < t12b ? '1' : '0'; });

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
  // m14 讲的三件事，各写一块小牌（不逐字重复旁白）
  const doTags = [['调用', T('m14', '调用')], ['返回', T('m14', '返回')], ['跳转', T('m14', '跳转')]].map(([w, t], i) => {
    const e = h('div', 'abs m-tag', world, w);
    px(e, GX0 + i * 150, 830, 130, 52);
    fadeIn(e, t, { d: 0.25 });
    return e;
  });
  doTags.forEach((e) => fadeOut(e, t15, { d: 0.3 }));

  // m15：四行输出，各自牵动了别的文件 —— 四行依次打出，都是实心深蓝的
  setState('ldo.c', t15, 'lit');
  settle(['lvm.c'], t15 + 0.8);
  to(arc, t15, { opacity: 0, duration: 0.4 });   // 不再讲调用与返回：红箭头收走
  const outs = DATA.counter.out.map((line, i) => {
    const r = h('div', 'abs m-row', world, line.replace(/\t/g, '    ')); px(r, 120, 812 + i * 34, 620, 34);
    appear(r, t15 + i * 0.5);
    sfx('pop', t15 + i * 0.5, { g: 0.4 });
    return r;
  });
  const rowSet = (r, t, on) => to(r, t, { backgroundColor: on ? NAVY : HL, color: on ? PAGE : NAVY, duration: 0.25 });

  // m16：计数器的数住在一张表里，那是 ltable 的事 —— 其余三行退成浅紫
  const t16a = T('m16', '计数器'), t16t = T('m16', '表'), t16c = T('m16', 'L table');
  // m16–m20 讲的是表、闭包、值这些内部结构，数据片先收起来（m21 讲程序与标准库时再拿出来）
  chipOn(t5b, t16a);
  chipKey.at(t16a, { html: '脚本' });
  [1, 2, 3].forEach((i) => rowSet(outs[i], t16a, false));
  glossAt(824, '表', 'Lua 唯一的数据结构机制：整数下标与字段可以放在同一张表里', t16t, 6);
  setState('ltable.c', t16t, 'cur');
  sfx('tick', t16c, { g: 0.4 });
  hudFile(t16c, 'ltable.c');

  // m17：函数返回以后计数器还能接着走，靠的是 lfunc
  const t17a = T('m17', '函数'), t17b = T('m17', '接着走'), t17c = T('m17', 'L func');
  setState('ltable.c', t17a, 'lit');
  rowSet(outs[0], t17a, false);
  glossAt(890, '闭包', '函数连同它从外层带走的变量引用：外层函数返回后仍然有效', t17c, 6.5);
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
  chipOn(t21a, Infinity);
  chipAt('lua.c', t21a - 0.3, 0.3);
  setState('lua.c', t21a, 'cur');
  invOn(t21a + 1.1, T('m22', 'L API') + 0.15);
  sfx('blip', t21b, { g: 0.4 });
  DATA.files.lib.forEach((n, k) => setState(n, t21b + k * 0.03, 'cur'));
  settle(['lmem.c', 'lgc.c'], t21b + 0.8);
  DATA.files.core.forEach((n, k) => setState(n, t21c + k * 0.03, 'cur'));
  hudFile(t21a, 'lua.c');

  // m22：它们只通过 lapi 留出的接口，和核心打交道 —— 只剩 lapi.c 是实心深蓝的，请求经它进到 lvm.c
  const t22 = T('m22'), t22a = T('m22', 'L API'), t22b = T('m22', '接口'), t22c = T('m22', '核心');
  glossAt(824, 'C API', '宿主与核心之间唯一的公开入口：lapi.c 里的 lua_ 函数都走这一层', t22, 5);
  setState('lua.c', t22a, 'lit');
  DATA.files.lib.forEach((n) => setState(n, t22a, 'lit'));
  sfx('blip', t22a, { g: 0.45 });
  hudFile(t22a, 'lapi.c');
  DATA.files.core.forEach((n) => { if (n !== 'lapi.c' && n !== 'lvm.c') setState(n, t22c, 'lit'); });
  // m22 一开口就把徽标改成「请求」并移向 lapi.c，不再停在 lua.c
  chipKey.at(t22, { html: '请求' });
  chipAt('lapi.c', t22a, 0.6);
  // 两段反白必须首尾相接：原来中间留了 0.05 秒的缝，数据片在那一帧变回实心深蓝
  invOn(t22a + 0.75, t22c + 1.0);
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
