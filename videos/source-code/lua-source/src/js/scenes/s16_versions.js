// versions：第 16 章「版本之间」。
// 主画面：一条版本轨 —— 4.0.1 到 5.5.1 每一代一格，一根指针沿着轨走；正在讲的那一代是一块实心深蓝的版本牌（白字），其余退淡。
// 轨上方是此刻要看的东西：同一段程序在五个版本上打印的四行、两代编译器编出的指令、装不上的字节码。
// 「此刻在讲」的那一块（输出行、结果格、正在回收的一格、正在敲的命令）一律实心深蓝，讲过后退成浅紫。
// 轨下方是一份逐代记下的账：每一代留下了什么，随旁白一行行长出来。
// 时刻全部由 T() 推出；画面只由 t 决定。
scene('versions', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const PAST = '#D0D0FF';                               // 已经讲过 / 相关

  const st = document.createElement('style');
  st.textContent = [
    '.vs16led { font: 400 28px/1.38 "Mono", "Sans SC"; color: var(--navy); white-space: pre-line; background: var(--sheet); border-left: 4px solid var(--navy); padding: 10px 18px; }',
    '.vs16row { position: absolute; box-sizing: border-box; background: var(--navy); color: var(--page); font: 400 36px/50px "Mono", "Sans SC"; white-space: pre; padding-left: 20px; }',
    '.vs16row.sm { font-size: 30px; line-height: 46px; }',
    '.vs16code { position: absolute; box-sizing: border-box; background: #AEB4FF; color: var(--navy); border-left: 8px solid var(--navy); font: 600 30px/36px "Mono", "Sans SC"; white-space: pre; padding-left: 14px; }',
    '.vs16tag.on { color: var(--page); font-weight: 700; }',
    '.vs16cmd { background: var(--navy); color: var(--page); }',
    '.vs16cmd .pr { color: inherit; opacity: 0.7; }',
    '.vs16cmd .cur { background: var(--page); }',
  ].join('\n');
  document.head.appendChild(st);

  const VERS = ['4.0.1', '5.0.3', '5.1.5', '5.2.4', '5.3.6', '5.4.9', '5.5.1'];
  const XS = [250, 483, 717, 950, 1183, 1417, 1650];
  const RY = 545;                                   // 轨的高度
  const ix = (v) => VERS.indexOf(v);
  const verOf = (run) => (/(\d+\.\d+\.\d+)/.exec(run.cmd) || ['', ''])[1];

  // ── 等宽文字：字包在定位的 span 里，hl() 的高亮条才垫得住 ──
  const mono = (x, y, s, o = {}) => {
    const e = h('div', 'abs', world); px(e, x, y);
    e.style.font = (o.weight || 400) + ' ' + (o.size || 30) + 'px "Mono", "Sans SC"';
    e.style.color = o.color || NAVY;
    e.style.whiteSpace = o.pre ? 'pre' : 'normal';
    if (o.w) e.style.width = o.w + 'px';
    const sp = h('span', '', e); sp.style.position = 'relative'; sp.textContent = s;
    return e;
  };
  // 说明文字：注解与标签一级
  const note = (x, y, s, o = {}) => {
    const e = h('div', 'abs', world); px(e, x, y, o.w || 300);
    e.style.font = '400 ' + (o.size || 28) + 'px/1.3 "Inter", "Sans SC"';
    e.style.color = o.color || DIM;
    const sp = h('span', '', e); sp.style.position = 'relative'; sp.textContent = s;
    return e;
  };
  // 「此刻在讲」的一行：实心深蓝底、白字；讲过后用 past() 退成浅紫
  const row = (x, y, text, w, o = {}) => {
    const e = h('div', 'vs16row' + (o.sm ? ' sm' : ''), world, esc(text)); px(e, x, y, w, o.h || (o.sm ? 46 : 50));
    return e;
  };
  const codeRow = (x, y, text, w) => { const e = h('div', 'vs16code', world, esc(text)); px(e, x - 14, y, w, 36); return e; };
  // 底色与字色必须同帧切换：深蓝底慢慢退成浅紫时，白字压浅紫、深蓝字压深蓝，两头都读不出
  const past = (e, t) => to(e, t, { backgroundColor: PAST, color: NAVY, duration: 0 });
  const listing = (x, y, code, t0, step, solid, w, pitch = 38) => code.map((it, i) => {
    const s = it.pc + '  ' + it.op + (it.args ? ' ' + it.args : '') + (it.cmt ? '  ' + it.cmt : '');
    const e = solid && solid.includes(i) ? codeRow(x, y + i * pitch, s, w || 380) : mono(x, y + i * pitch, s, { pre: true, size: 30 });
    fadeIn(e, t0 + i * (step || 0.1), { d: 0.25 });
    return e;
  });

  // ── 版本轨（常驻到结尾）──────────────────────────────────
  const railRule = rule(world, 120, RY, 1680, { color: 'gray' });
  const stops = VERS.map((v, i) => cell(world, { x: XS[i] - 7, y: RY - 7, w: 14, h: 14, text: '', cls: 'empty' }));
  // 版本牌用斜二测 3D 深蓝底座（slab3d），亮起时文字反白
  const chips = VERS.map((v, i) => slab3d(world, { x: XS[i] - 104, y: RY + 16, w: 208, h: 64, d: 10, theme: 'navy', text: '' }).el);
  const labels = VERS.map((v, i) => {
    const e = h('div', 'abs tag vs16tag', world); px(e, XS[i] - 55, RY + 32, 110);
    e.style.textAlign = 'center'; e.textContent = v;
    return e;
  });
  const ptr = svg('svg', { width: 26, height: 13, viewBox: '0 0 26 13', style: 'position:absolute;overflow:visible' }, world);
  svg('path', { d: 'M0,0 L26,0 L13,13 Z', fill: NAVY }, ptr);
  px(ptr, XS[0] - 13, RY - 16);

  // 指针的位置只由 t 算出：同一个元素上叠多条 left 补间时，补间在第一次渲染时才读起点，
  // 倒着 seek 会读到被写脏的起点（正放与倒放画面不一致）。这里只记下每次移动，位置在末尾的 F() 里算。
  const PTR0 = XS[0] - 13;
  const ptrSeq = [];
  const ptrTo = (t, v, d) => { ptrSeq.push([t, XS[ix(v)] - 13, d || 0.7]); };
  const light = (v, t) => to(stops[ix(v)], t, { backgroundColor: NAVY, borderColor: NAVY, duration: 0.25 });
  // 正在讲的那一代是亮的，其余退淡。标签的不透明度只由末尾的 F() 写：这里若再用补间，
  // 补间与 F() 会抢同一个属性，倒着 seek 时起点被写脏，画面就不是 t 的纯函数了。
  const onlySeq = [];
  const only = (vs, t) => { onlySeq.push([t, vs.slice()]); };
  const hideWire = (p, t) => to(p, t, { opacity: 0, duration: 0.3 });

  // ── 版本牌：正在讲的那一代是一块实心深蓝的牌（白字），随旁白换位 ──
  const chipSeq = [];
  const chipTo = (t, v) => { chipSeq.push([t, v]); };

  // ── 逐代记下的账（轨下方，等宽列对齐，留足与版本轨之间的间距）───────────
  // 宽度按最长的一条（5.5.1 那条，字宽 610px）加左右内距定，右边留 28px、左边 22px：r9 的 920px 右边三分之一一直是空的淡紫底（F34）
  const ledger = h('div', 'abs vs16led', world); px(ledger, 120, 656, 660);
  // 先展示对比实验。版本记录从第一条出现才占位，后续各条按讲解顺序追加。
  const ledgerStart = T('h6');
  F(t => { ledger.style.display = t < ledgerStart ? 'none' : ''; });
  // 一次追加一条变化，已出现的版本和文字一直留在原处。
  const record = (at, version, text) => {
    const row = version ? h('div', '', ledger) : ledger.lastElementChild;
    if (version) F(t => { row.style.display = t < at ? 'none' : ''; });
    const entry = h('span', '', row, esc(version ? version + '  ' + text : '・' + text));
    fadeIn(entry, at, { d: 0.32 });
  };

  // ═══ 开场：章节卡盖着的时候，轨先在底下画好；卡片退场后版本号才出来 ═══
  const tRail = s.start + 0.1;
  const tLab = T('h1');
  fromTo(railRule, tRail, { width: 0 }, { width: 1680, duration: 2.4, ease: 'none' });
  stops.forEach((e, i) => fadeIn(e, tRail + 0.25 + i * 0.25, { d: 0.3 }));
  fadeIn(ptr, tRail + 2.2, { d: 0.35 });

  // ═══ h1：5.1 到 5.5 打印的四行，一字不差 ══════════════════
  const tH1 = T('h1');
  const tA = T('h1', '5点1'), tB = T('h1', '5点5'), tQ = T('h1', '四行');
  const same = ['5.1.5', '5.2.4', '5.3.6', '5.4.9', '5.5.1'];
  chipTo(tA, '5.1.5'); chipTo(tB, '5.5.1');
  ptrTo(tA, '5.1.5', 0.8);
  only(same, tA);
  same.forEach((v, k) => {
    const t = tA + (tB - tA) * (k / 4);
    light(v, t);
    if (k === 2) sfx('tick', t, { g: 0.3 });
  });
  ptrTo(tB, '5.5.1', Math.max(0.6, tB - tA));
  // 五格共用一份输出：轨上方一道横线把五格串起来
  const span = rule(world, XS[2], 505, 0, { color: 'navy', h: 3 });
  to(span, tA, { width: XS[6] - XS[2], duration: Math.max(0.4, tB - tA), ease: 'none' });
  const ticks = same.map((v, k) => {
    const r = rule(world, XS[ix(v)] - 1.5, 505, 3, { color: 'navy', h: 34 });
    fadeIn(r, tA + (tB - tA) * (k / 4), { d: 0.25 });
    return r;
  });
  const capName = row(150, 176, '02_counter.lua   28 行', 420, { sm: true });
  fadeIn(capName, tH1 + 0.25, { d: 0.25 });
  const outLines = DATA.counter.out.map((line, i) => {
    const e = row(150, 236 + i * 56, line.replace(/\t/g, '    '), 840);
    fadeIn(e, tQ + i * 0.26, { d: 0.25 });
    return e;
  });
  sfx('blip', tQ, { g: 0.5 });

  // ═══ h2：也有结果变了的地方 ═══════════════════════════════
  const tH2 = T('h2');
  outLines.forEach((e) => past(e, tH2));
  past(capName, tH2);
  only(['5.3.6', '5.4.9', '5.5.1'], tH2);
  fadeOut(span, tH2, { d: 0.3 });
  ticks.forEach(e => fadeOut(e, tH2, { d: 0.3 }));
  ptrTo(tH2 + 0.2, '5.3.6', 0.9);
  chipTo(tH2 + 0.2, '5.3.6');
  sfx('whoosh', tH2, { g: 0.35 });

  // ═══ h3：「10」加 1，5.3 得 11.0，5.4 以后得 11 ═══════════
  const t3 = T('h3'), t3a = T('h3', '5点3'), t3b = T('h3', '5点4'), t3c = T('h3', '以后') + 0.45;
  outLines.forEach(e => fadeOut(e, t3 - 0.3, { d: 0.3 }));
  fadeOut(capName, t3 - 0.3, { d: 0.3 });
  const src3 = mono(150, 196, DATA.chapters.vm.src.slice(1, 4).join('\n'), { pre: true, size: 30 });
  fadeIn(src3, t3, { d: 0.3 });
  const cells3 = DATA.chapters.vm.runs.filter(r => !r.listing).map((run, k) => {
    const v = verOf(run);
    const c = cell(world, { x: XS[ix(v)] - 105, y: 200, w: 210, h: 76, text: run.out[0].replace('\t', ' '), cls: 'solid' });
    c.style.fontSize = '30px';
    const t = [t3a, t3b, t3c][k];
    pop(c, t, { from: 1.15, g: 0.45 });
    ptrTo(t, v, 0.6);
    chipTo(t, v);
    return c;
  });

  // ═══ h4：有空洞的表，5.4 和 5.5 量出的长度不同 ═════════════
  const t4 = T('h4'), t4a = T('h4', '5点4'), t4b = T('h4', '量出') + 0.3;
  fadeOut(src3, t4 - 0.3, { d: 0.3 });
  cells3.forEach(c => fadeOut(c, t4, { d: 0.3 }));
  const src4 = mono(150, 208, DATA.chapters.table.src.slice(5, 8).join('\n'), { pre: true, size: 30 });
  fadeIn(src4, t4, { d: 0.3 });
  // 四个槽位连成一条实心深蓝：1、2、空、4；空的那个槽位是白的
  const arr4 = h('div', 'abs', world); px(arr4, 680, 240, 368, 64); arr4.style.background = NAVY;
  ['1', '2', '', '4'].forEach((v, i) => {
    const e = h('div', 'abs', arr4); px(e, i * 92 + 8, 6, 76, 52);
    e.style.cssText += ';display:flex;align-items:center;justify-content:center;font:500 34px/1 "Mono","Sans SC";box-sizing:border-box;';
    if (v) { e.style.color = PAGE; e.textContent = v; }
    else { e.style.background = PAGE; e.style.border = '2px dashed ' + RULE; }
  });
  fadeIn(arr4, t4 + 0.1, { d: 0.25 });
  const holeNote = note(680 + 2 * 92 - 24, 316, 'u[3] 没有值', { w: 220 });
  fadeIn(holeNote, t4 + 0.4, { d: 0.3 });
  const holeW = wire(ov, [680 + 2 * 92 + 38, 316], [680 + 2 * 92 + 38, 300], { color: 'navy', w: 2.5, arrow: false });
  wireIn(holeW, t4 + 0.45, 0.4);
  const res4 = DATA.chapters.table.runs.map((run, k) => {
    const v = verOf(run);
    const c = cell(world, { x: XS[ix(v)] - 95, y: 200, w: 190, h: 76, text: run.out[2], cls: 'solid' });
    c.style.fontSize = '44px';
    const t = k === 0 ? t4a : t4b;
    pop(c, t, { from: 1.15, g: 0.45 });
    ptrTo(t, v, 0.6);
    chipTo(t, v);
    return c;
  });

  // ═══ h5：解释器的内部，变化更大 ═══════════════════════════
  const t5 = T('h5'), t5b = T('h5', '变化更大');
  // h4 的东西在句间（h4 说完 0.85 秒后）就退干净：r9 与「add.lua」同刻退场，第一行源码淡入时压在还没退完的数组条上
  const t4x = t5 - 0.3;
  fadeOut(src4, t4x, { d: 0.3 });
  fadeOut(arr4, t4x, { d: 0.3 });
  fadeOut(holeNote, t4x, { d: 0.3 }); hideWire(holeW, t4x);
  res4.forEach(c => fadeOut(c, t4x, { d: 0.3 }));
  ptrTo(t5, '4.0.1', 1.0); light('4.0.1', t5); only(['4.0.1'], t5);
  chipTo(t5, '4.0.1');
  const srcName = mono(750, 196, 'add.lua', { pre: true, size: 30 });
  fadeIn(srcName, t5 + 0.1, { d: 0.3 });
  const srcRows = DATA.add.src.map((line, i) => {
    const e = row(750, 244 + i * 50, line, 460, { sm: true });
    fadeIn(e, i === 0 ? t5 + 0.25 : t5b, { d: 0.25 });
    return e;
  });
  sfx('whoosh', t5, { g: 0.4 });

  // ═══ h6：5.0 那一代，换上了寄存器式虚拟机 ═════════════════
  const t6 = T('h6'), t6b = T('h6', '寄存器式虚拟机');
  // H01、P17。把相同的 Lua 输入留在中间，两个版本的 ADD 同时在场。
  const h401 = mono(150, 158, '4.0.1　栈式', { pre: true, size: 30 });
  fadeIn(h401, t5 + 0.46, { d: 0.42 });
  const l401 = listing(150, 206, DATA.add.listings['4.0.1'][0].code, t5 + 0.58, 0.1, [5], 380, 38);
  record(t6, '4.0.1', '栈式 PUSH／POP');
  const h503 = mono(1320, 158, '5.0.3　寄存器式', { pre: true, size: 30 });
  fadeIn(h503, t5 + 1.65, { d: 0.42 });
  const l503 = listing(1320, 206, DATA.add.listings['5.0.3'][0].code, t5 + 1.77, 0.1, [3], 430, 38);
  const comparison = mono(750, 376, 'ADD 0 1 2', { size: 40, weight: 600 });
  const operands = note(750, 442, '1 号 + 2 号 → 0 号', { w: 426, size: 32 });
  show(comparison, t6, { y: 18, d: 0.49 });
  fadeIn(operands, t6 + 0.43);
  ptrTo(t6b, '5.0.3', 0.8); light('5.0.3', t6b); only(['5.0.3'], t6b);
  chipTo(t6b, '5.0.3');
  record(t6b + 0.3, '5.0.3', '寄存器');
  sfx('pop', t6b, { g: 0.5 });

  // ═══ h7：协程、元表和完整的词法作用域 ═════════════════════
  const t7 = T('h7'), t7m = T('h7', '元表'), t7s = T('h7', '词法作用域');
  [...l401, ...l503, h401, h503, comparison, operands].forEach(e => fadeOut(e, t7 - 0.25, { d: 0.3 }));
  [srcName, ...srcRows].forEach(e => fadeOut(e, t7, { d: 0.3 }));
  // 协程：一个堆对象
  const co = disc(world, { x: 170, y: 200, d: 140, text: 'co' });
  fadeIn(co, t7 + 0.3, { d: 0.3 });                 /* 5.0.3 的指令列表 t7+0.25 才退干净：圆盘等它退完再出，不压在行文上 */
  const coT = note(160, 356, '协程', { w: 160 });
  fadeIn(coT, t7 + 0.45, { d: 0.3 });
  // 元表：表上面挂着的两张实心深蓝的元方法格
  const mtTable = [cell(world, { x: 540, y: 312, w: 120, h: 64, text: 'k' }), cell(world, { x: 668, y: 312, w: 120, h: 64, text: 'v' })];
  const mtMeta = [cell(world, { x: 540, y: 196, w: 120, h: 64, text: '__add', cls: 'solid' }), cell(world, { x: 668, y: 196, w: 120, h: 64, text: '__index', cls: 'solid' })];
  mtMeta.forEach((c) => { c.style.fontSize = '28px'; });
  mtTable.forEach(e => fadeIn(e, t7m - 0.25, { d: 0.3 }));
  mtMeta.forEach(e => fadeIn(e, t7m, { d: 0.3 }));
  const mtW = wire(ov, [600, 312], [600, 264], { color: 'navy', w: 3 });
  wireIn(mtW, t7m + 0.3, 0.4);
  const mtT = note(806, 212, '元表', { w: 130 });
  const tbT = note(806, 328, '表', { w: 130 });
  fadeIn(mtT, t7m + 0.1, { d: 0.3 }); fadeIn(tbT, t7m - 0.1, { d: 0.3 });
  // 词法作用域：外层函数里套着内层函数，各带 42px 标题栏，垂直留足 24px 间距
  const scope = frame(world, { x: 1080, y: 184, w: 500, h: 214, cls: 'soft' });
  const scHead = h('div', 'head', scope, '外层函数'); scHead.style.height = '42px'; scHead.style.lineHeight = '42px'; scHead.style.fontSize = '28px';
  const inner = frame(world, { x: 1310, y: 250, w: 248, h: 130, cls: 'navy' });
  const innerHead = h('div', 'head', inner, '内层函数'); innerHead.style.height = '42px'; innerHead.style.lineHeight = '42px'; innerHead.style.fontSize = '28px';
  // 作用域一组随「完整的词法作用域」的「完整」就出来（早 0.3 秒）：h8 一开始就要让位，晚出就读不完（readable 2.1 s < 2.5 s）
  fadeIn(scope, t7s - 0.4, { d: 0.3 }); fadeIn(inner, t7s - 0.15, { d: 0.3 });
  const upOuter = cell(world, { x: 1126, y: 274, w: 96, h: 52, text: 'x' });
  const upInner = cell(world, { x: 1370, y: 312, w: 110, h: 48, text: 'up → x' }); upInner.style.fontSize = '28px';
  fadeIn(upOuter, t7s, { d: 0.3 }); fadeIn(upInner, t7s + 0.1, { d: 0.3 });
  const upW = wire(ov, [1370, 336], [1224, 300], { color: 'navy', w: 3, bend: -18 });
  wireIn(upW, t7s + 0.3, 0.5);
  const scopeT = note(1080, 412, '词法作用域', { w: 300 });
  fadeIn(scopeT, t7s - 0.15, { d: 0.3 });
  record(t7 + 0.3, '', '协程・元表・作用域');
  sfx('pop', t7 + 0.2, { g: 0.45 });
  sfx('blip', t7s + 0.6, { g: 0.35 });

  // ═══ h8：5.1 学会了一小步一小步地回收 ═════════════════════
  const t8 = T('h8'), t8s = T('h8', '一小步') - 0.1;   // r11：扫动跟着「一小步一小步地回收」这半句走（原先从「5.1」就开始）
  [co, coT, ...mtTable, ...mtMeta, mtT, tbT, scope, inner, upOuter, upInner, scopeT].forEach(e => fadeOut(e, t8, { d: 0.3 }));
  hideWire(mtW, t8); hideWire(upW, t8);
  ptrTo(t8, '5.1.5', 0.8); light('5.1.5', t8); only(['5.1.5'], t8);
  chipTo(t8, '5.1.5');
  // 六个对象，回收器一格一格地走：正在回收的那一格实心深蓝（对象反白），回收过的退成浅紫
  const sweepMark = h('div', 'abs', world); px(sweepMark, 592, 236, 92, 86); sweepMark.style.background = NAVY;
  fadeIn(sweepMark, t8 + 0.15, { d: 0.25 });
  const sweepCells = [], sweepObjs = [];
  for (let i = 0; i < 6; i++) {
    const c = cell(world, { x: 600 + i * 96, y: 244, w: 76, h: 70, text: '' });
    const o = h('div', 'abs', c); px(o, 25, 22, 26, 26); o.style.background = NAVY;
    sweepCells.push(c); sweepObjs.push(o);
  }
  sweepCells.forEach((e, i) => fadeIn(e, t8 + 0.1 + i * 0.05, { d: 0.25 }));
  F((t) => {
    const k = Math.max(0, Math.min(5, Math.floor((t - t8s) / 0.33)));
    sweepMark.style.left = (592 + k * 96) + 'px';
    sweepCells.forEach((c, i) => {
      const cur = i === k, done = i < k;
      c.style.background = cur ? NAVY : done ? PAST : PAGE;
      c.style.borderColor = cur ? NAVY : done ? PAST : INK;
    });
    sweepObjs.forEach((o, i) => { o.style.background = i === k ? PAGE : i < k ? RULE : NAVY; });
  });
  const gcT = note(600, 350, '一步一步地回收', { w: 400 });
  fadeIn(gcT, t8 + 0.2, { d: 0.3 });
  const gGc = gloss(world, { x: 1080, y: 820, w: 720, term: '增量 GC', text: '分步回收' });
  fadeIn(gGc, t8 + 0.3, { d: 0.4 });
  for (let i = 0; i < 2; i++) sfx('tick', t8s + 0.66 + i * 0.66, { g: 0.3 });   // 两声落在扫动的第 3、第 5 格
  record(t8 + 0.2, '5.1.5', '增量 GC');

  // ═══ h9：5.2 把全局名字交给了 env，让 pcall 里也能 yield ═══
  const t9 = T('h9'), t9e = T('h9', 'env'), t9y = T('h9', 'yield');
  sweepCells.forEach(e => fadeOut(e, t9, { d: 0.3 }));
  fadeOut(sweepMark, t9, { d: 0.3 }); fadeOut(gcT, t9, { d: 0.3 }); fadeOut(gGc, t9, { d: 0.3 });
  ptrTo(t9, '5.2.4', 0.8); light('5.2.4', t9); only(['5.2.4'], t9);
  chipTo(t9, '5.2.4');
  const fnBox = frame(world, { x: 180, y: 196, w: 360, h: 152, cls: 'soft' });
  const fnHead = h('div', 'head', fnBox, '函数'); fnHead.style.height = '44px'; fnHead.style.lineHeight = '44px'; fnHead.style.fontSize = '28px';
  fadeIn(fnBox, t9, { d: 0.35 });
  const globCells = [cell(world, { x: 220, y: 388, w: 84, h: 56, text: 'print' }), cell(world, { x: 312, y: 388, w: 84, h: 56, text: 'math' }), cell(world, { x: 404, y: 388, w: 84, h: 56, text: '…' })];
  globCells.forEach((e, i) => { e.style.fontSize = '26px'; fadeIn(e, t9 + 0.3 + i * 0.1, { d: 0.3 }); });
  const globT = note(220, 464, '全局表', { w: 200 });
  fadeIn(globT, t9 + 0.6, { d: 0.3 });
  // 上值 _ENV：留出标题栏下方 20px 间距
  const envCell = cell(world, { x: 230, y: 262, w: 260, h: 64, text: '_ENV', cls: 'solid' });
  fadeIn(envCell, t9e, { d: 0.3 });
  const envW = wire(ov, [360, 328], [360, 384], { color: 'navy', w: 3 });
  wireIn(envW, t9e + 0.3, 0.5);
  const gEnv = gloss(world, { x: 1080, y: 820, w: 720, term: '_ENV', text: '查找全局名字的环境' });
  fadeIn(gEnv, t9e + 0.1, { d: 0.4 });
  fadeOut(gEnv, T('h10') + 0.7, { d: 0.3 });           // 注解在右下角，下一段不占这里：多留 0.7 秒读完
  const coDisc = disc(world, { x: 700, y: 245, d: 90, text: 'co' });
  // 协程随「让 pcall 里也能 yield」的「让」、pcall 框随「pcall」、框里的 yield 随「里也能」出来：
  // r9 三样都挤在句尾（t9 + 3.3 起），h10 一开始就退，只停 1.0–1.5 秒，读不完；pcall 框也不空等
  const t9p = T('h9', '让'), t9c = T('h9', 'pcall');
  fadeIn(coDisc, t9p, { d: 0.35 });
  const pcBox = frame(world, { x: 850, y: 196, w: 300, h: 158, cls: 'soft' });
  const pcHead = h('div', 'head', pcBox, 'pcall'); pcHead.style.height = '44px'; pcHead.style.lineHeight = '44px'; pcHead.style.fontSize = '28px';
  fadeIn(pcBox, t9c - 0.15, { d: 0.35 });
  const pcW = wire(ov, [792, 290], [848, 290], { color: 'navy', w: 3 });
  wireIn(pcW, t9c + 0.15, 0.5);
  const yCell = cell(world, { x: 900, y: 268, w: 200, h: 64, text: 'yield', cls: 'solid' });
  fadeIn(yCell, t9c + 0.25, { d: 0.3 });
  // 红线从 yield 右侧绕出向上，不再穿破 pcall 黑色标题栏
  const yW = wire(ov, [1102, 300], [1182, 210], { color: 'red', w: 3, bend: -32 });
  wireIn(yW, t9y + 0.25, 0.5);
  sfx('blip', t9y, { g: 0.45 });
  record(t9 + 0.2, '5.2.4', '_ENV・可让出的 pcall');

  // ═══ h10：5.3 把数字分成了整数和浮点数 ════════════════════
  const t10 = T('h10'), t10i = T('h10', '整数'), t10f = T('h10', '浮点');
  [fnBox, envCell, pcBox, coDisc, yCell, globT].forEach(e => fadeOut(e, t10, { d: 0.3 }));
  globCells.forEach(e => fadeOut(e, t10, { d: 0.3 }));
  // yW 画完再收：它的描线（0.5 秒）还没走完淡出就开始了，两条补间会抢同一个不透明度（倒着渲染时线会闪回来）
  hideWire(envW, t10); hideWire(pcW, t10); hideWire(yW, Math.max(t10, t9y + 0.75));
  ptrTo(t10, '5.3.6', 0.8); light('5.3.6', t10); only(['5.3.6'], t10);
  chipTo(t10, '5.3.6');
  // 修复 45 字符溢出：改用带 Lua 词法着色的代码块（宽 880px 完整容纳）
  const typeSrc = code(world, { x: 140, y: 194, w: 870, kind: 'lua', size: 28, ln: false, lines: [[null, DATA.chapters.value.src[7]]] }).el;
  const typeOut = row(140, 278, DATA.chapters.value.runs[0].out[3].replace(/\t/g, '    '), 520, { sm: true });
  fadeIn(typeSrc, t10 + 0.1, { d: 0.3 }); fadeIn(typeOut, t10 + 0.3, { d: 0.3 });
  const intCell = cell(world, { x: 1080, y: 205, w: 150, h: 90, text: '3', cls: 'solid' });
  const fltCell = cell(world, { x: 1300, y: 205, w: 150, h: 90, text: '3.0', cls: 'solid' });
  pop(intCell, t10i, { from: 1.15, g: 0.45 });
  pop(fltCell, t10f, { from: 1.15, g: 0.45 });
  const intT = note(1080, 315, '整数', { w: 150 });
  const fltT = note(1300, 315, '浮点', { w: 150 });
  fadeIn(intT, t10i + 0.15, { d: 0.3 }); fadeIn(fltT, t10f + 0.15, { d: 0.3 });
  record(t10 + 0.2, '5.3.6', '整数与浮点分开');

  // ═══ h11：5.4 请回了分代回收，加入待关闭变量 ═══════════════
  const t11 = T('h11'), t11g = T('h11', '分代回收'), t11c = T('h11', '待关闭变量');
  // 代码与输出在 h11 的新生代框（x 380–712）进场前退；右边的 3 / 3.0 两格不挡路，多留 1.5 秒读完「浮点」
  // （「浮点」是 h10 的最后一个词；两格在 <close>（h11 的「待关闭变量」，再晚 2.6 秒）出来之前退干净）
  [typeSrc, typeOut].forEach(e => fadeOut(e, t11 - 0.3, { d: 0.3 }));
  [intCell, fltCell, intT, fltT].forEach(e => fadeOut(e, t11 + 1.2, { d: 0.3 }));
  ptrTo(t11, '5.4.9', 0.8); light('5.4.9', t11); only(['5.4.9'], t11);
  chipTo(t11, '5.4.9');
  const young = frame(world, { x: 380, y: 192, w: 332, h: 136, cls: 'soft' });
  const yHead = h('div', 'head', young, '新生代'); yHead.style.height = '44px'; yHead.style.lineHeight = '44px'; yHead.style.fontSize = '28px';
  const old = frame(world, { x: 380, y: 364, w: 332, h: 136, cls: 'navy' });
  const oHead = h('div', 'head', old, '老生代'); oHead.style.height = '44px'; oHead.style.lineHeight = '44px'; oHead.style.fontSize = '28px';
  fadeIn(young, t11 + 0.1, { d: 0.35 }); fadeIn(old, t11 + 0.2, { d: 0.35 });
  const youngCells = [], oldCells = [];
  ['a', 'b', 'c'].forEach((lb, i) => youngCells.push(cell(world, { x: 404 + i * 96, y: 256, w: 86, h: 52, text: lb })));
  ['A', 'B', 'C'].forEach((lb, i) => oldCells.push(cell(world, { x: 404 + i * 96, y: 428, w: 86, h: 52, text: lb, cls: 'solid' })));
  youngCells.forEach((e, i) => fadeIn(e, t11 + 0.25 + i * 0.05, { d: 0.25 }));
  oldCells.forEach((e, i) => fadeIn(e, t11g + i * 0.06, { d: 0.25 }));
  // 晋升箭头沿右侧外绕，不穿破老生代标题栏
  const promo = wire(ov, [714, 278], [714, 446], { color: 'navy', w: 3, bend: -44 });
  wireIn(promo, t11g, 0.5);
  const closeCell = cell(world, { x: 900, y: 245, w: 200, h: 72, text: '<close>', cls: 'solid' });
  fadeIn(closeCell, t11c, { d: 0.3 });
  // 圆盘 120px、字 28px（全片注解下限；r9 是 100px 圆盘里 24px 的字），圆心仍与 <close> 格同高（y 281）
  const closeDisc = disc(world, { x: 1190, y: 221, d: 120, text: '__close' }); closeDisc.style.fontSize = '28px';
  fadeIn(closeDisc, t11c + 0.15, { d: 0.3 });
  const closeW = wire(ov, [1102, 281], [1186, 281], { color: 'navy', w: 3 });
  wireIn(closeW, t11c + 0.3, 0.5);
  sfx('pop', t11c, { g: 0.45 });
  record(t11 + 0.2, '5.4.9', '分代回收・待关闭变量');

  // ═══ h12：还有 MMBIN 这样的后备指令 ════════════════════════
  const t12 = T('h12'), t12m = T('h12', 'M M bin');
  [young, old, ...youngCells, ...oldCells].forEach(e => fadeOut(e, t12, { d: 0.3 }));
  hideWire(promo, t12);
  // 待关闭变量在右边，不挡 h12 左边的指令列表：「还有 MMBIN」仍在讲 5.4，多留 1 秒读完
  [closeCell, closeDisc].forEach(e => fadeOut(e, t12 + 1.0, { d: 0.3 })); hideWire(closeW, t12 + 1.0);
  // 旁白「还有 MMBIN」接着讲 5.4：指针不动。5.4.9 的列表与 5.5.1 逐条相同（lab/out_12 的 add.lua 两段），这里用同一份数据
  const h551 = mono(150, 164, '5.4.9', { pre: true, size: 30 });
  fadeIn(h551, t12 + 0.3, { d: 0.3 });            // 等新生代、老生代两框退干净（t12 起 0.3 秒）再出
  const l551 = listing(150, 206, DATA.add.listings['5.5.1'][0].code, t12 + 0.32, 0.07, [5], 440);
  const gMm = gloss(world, { x: 1080, y: 820, w: 720, term: 'MMBIN', text: '二元运算的后备指令' });
  fadeIn(gMm, t12, { d: 0.4 });
  sfx('pop', t12m, { g: 0.5 });
  record(t12 + 0.3, '', 'MMBIN');

  // ═══ h13：5.5 有了 global 声明、更紧凑的数组 ═══════════════
  const t13 = T('h13'), t13g = T('h13', 'global'), t13a = T('h13', '紧凑的数组');
  l551.forEach(e => fadeOut(e, t13 + 0.4, { d: 0.3 })); fadeOut(h551, t13 + 0.4, { d: 0.3 }); fadeOut(gMm, T('h13', 'global') - 0.3, { d: 0.3 });
  ptrTo(t13, '5.5.1', 0.8); light('5.5.1', t13); only(['5.5.1'], t13);
  chipTo(t13, '5.5.1');
  const gDecl = row(150, 196, 'global x', 300, { sm: true });
  fadeIn(gDecl, t13g, { d: 0.3 });
  const gCells = [cell(world, { x: 520, y: 190, w: 110, h: 60, text: 'x', cls: 'solid' }), cell(world, { x: 640, y: 190, w: 110, h: 60, text: '', cls: 'solid' })];
  gCells.forEach((e, i) => fadeIn(e, t13g + 0.15 + i * 0.08, { d: 0.3 }));
  const gW = wire(ov, [450, 219], [520, 220], { color: 'navy', w: 3 });
  wireIn(gW, t13g + 0.35, 0.5);
  const gT = note(520, 276, '全局表', { w: 180 });        /* 实心格到 y=250：标签放到 276，离格 26px */
  fadeIn(gT, t13g + 0.3, { d: 0.3 });
  const gGlo = gloss(world, { x: 1080, y: 820, w: 720, term: 'global', text: '声明全局名字' });
  fadeIn(gGlo, t13g + 0.1, { d: 0.4 });
  // 5.4.9 vs 5.5.1 数组布局：提前显现 + 斜二测 3D 块清晰标出每段字节（不再隐身浅灰或黏成无字黑块）
  const arrOldT = mono(1080, 168, '5.4.9（每格 16 B：含 7 B 空隙）', { pre: true, size: 28, color: DIM });
  const arrNewT = mono(1080, 342, '5.5.1（紧凑拆分：值 | 4B 提示 | 标签）', { pre: true, size: 28, color: NAVY, weight: 700 });
  const arrOld = [], arrNew = [];
  for (let i = 0; i < 4; i++) {
    arrOld.push(slab3d(world, { x: 1080 + i * 144, y: 214, w: 132, h: 56, d: 10, theme: 'white', text: '16 B', size: 28 }).el);
  }
  for (let i = 0; i < 4; i++) {
    arrNew.push(slab3d(world, { x: 1080 + i * 86, y: 388, w: 78, h: 56, d: 10, theme: 'navy', text: '8B', size: 28 }).el);
  }
  arrNew.push(slab3d(world, { x: 1080 + 4 * 86 + 6, y: 388, w: 84, h: 56, d: 10, theme: 'lav', text: '4B', size: 28 }).el);
  arrNew.push(slab3d(world, { x: 1080 + 4 * 86 + 98, y: 388, w: 116, h: 56, d: 10, theme: 'cobalt', text: '1B×4', size: 28 }).el);
  const tArrOld = t13 + 0.25, tArrNew = Math.max(t13 + 0.55, t13a - 0.65);
  fadeIn(arrOldT, tArrOld, { d: 0.25 }); fadeIn(arrNewT, tArrNew, { d: 0.22 });
  arrOld.forEach((e, i) => fadeIn(e, tArrOld + 0.06 + i * 0.04, { d: 0.22 }));
  arrNew.forEach((e, i) => fadeIn(e, tArrNew + 0.06 + i * 0.04, { d: 0.2 }));
  const noteOld = note(1080, 286, '1024 槽：数组要 16384 字节', { w: 480 });
  const noteNew = note(1080, 460, '1024 槽：数组只要 9220 字节', { w: 480, color: NAVY });
  fadeIn(noteOld, tArrOld + 0.15, { d: 0.25 }); fadeIn(noteNew, tArrNew + 0.18, { d: 0.22 });
  sfx('blip', t13g, { g: 0.4 });
  record(t13 + 0.2, '5.5.1', 'global 声明・紧凑数组');

  // ═══ h14：和能分步完成的大回收 ═════════════════════════════
  const t14 = T('h14');
  // global x 与新的一段在同一处，先把它退干净，别让两行字叠着
  fadeOut(gDecl, t14 - 0.3, { d: 0.3 });
  [...gCells, gT].forEach(e => fadeOut(e, t14, { d: 0.3 }));
  fadeOut(gGlo, T('h15') - 0.25, { d: 0.3 });
  // 两种数组布局字多，留到 h15 之前再退，读得完
  [...arrOld, ...arrNew, arrOldT, arrNewT, noteOld, noteNew].forEach(e => fadeOut(e, T('h15') - 0.25, { d: 0.3 }));
  hideWire(gW, t14);
  const majorT = row(150, 196, '大回收分步进行', 400, { sm: true });
  fadeIn(majorT, t14, { d: 0.3 });
  const segs = [];
  for (let i = 0; i < 6; i++) segs.push(cell(world, { x: 150 + i * 130, y: 266, w: 120, h: 76, text: '' }));   // 150–920，右边的数组布局还在
  segs.forEach((e, i) => fadeIn(e, t14 + 0.1 + i * 0.06, { d: 0.25 }));
  F((t) => {
    const k = Math.max(0, Math.min(6, Math.floor((t - t14) / 0.3)));   // r11：0.3 秒一格，六格在句内填满
    segs.forEach((c, i) => { c.style.background = i < k ? NAVY : PAGE; c.style.borderColor = i < k ? NAVY : INK; });
  });
  sfx('drive', t14 + 0.2, { g: 0.4 });
  record(t14 + 0.2, '', '大回收可分步');

  // ═══ h15：名字相近，里面的东西却一再换过 ═══════════════════
  const t15 = T('h15'), t15b = T('h15', '名字相近'), t15c = T('h15', '里面'), t15d = T('h15', '一再换过');
  fadeOut(majorT, t15 + 0.05, { d: 0.2 });   // r11：标题留到 h15 开头（原先只够 2.75 秒，F04 要 2.9 秒）
  segs.forEach(e => fadeOut(e, t15 + 0.05, { d: 0.2 }));
  chipTo(t15 + 0.1, '4.0.1'); chipTo(t15b, '5.0.3'); chipTo(t15c, '5.5.1');
  const addOf = (v, op) => DATA.add.listings[v][0].code.filter(c => c.op === op);
  const cols = [
    { v: '4.0.1', x: 150, w: 380, t: t15 + 0.25, code: addOf('4.0.1', 'ADD') },   // r11：等 h14 的标题与六格退净再进
    { v: '5.0.3', x: 620, w: 380, t: t15b, code: addOf('5.0.3', 'ADD') },
    { v: '5.5.1', x: 1090, w: 440, t: t15c, code: addOf('5.5.1', 'ADD').concat(addOf('5.5.1', 'MMBIN')) },
  ];
  const h15els = [];
  cols.forEach((c, k) => {
    const hd = mono(c.x, 190, c.v, { pre: true, size: 30 });
    fadeIn(hd, c.t, { d: 0.3 });
    h15els.push(hd);
    c.code.forEach((it, i) => {
      const s = it.pc + '  ' + it.op + (it.args ? ' ' + it.args : '') + (it.cmt ? '  ' + it.cmt : '');
      const e = codeRow(c.x, 240 + i * 44, s, c.w);
      fadeIn(e, k < 2 || i === 0 ? c.t + 0.15 : c.t + 0.25, { d: 0.25 });   // MMBIN 跟着 5.5.1 的 ADD 出来，「一再换过」时再点亮
      if (k === 2 && i === 1) {
        let on2 = null;
        F((t) => {
          const hot = t >= t15d + 0.15 && t < t16;
          if (hot === on2) return;
          on2 = hot;
          e.style.backgroundColor = hot ? NAVY : '#AEB4FF';
          e.style.color = hot ? PAGE : NAVY;
        });
      }
      h15els.push(e);
    });
  });
  // r11：指针原先从 4.0.1 直接滑到 5.5.1（2.6 秒），5.0.3 那一列出来时指针不在它下面；改成三列各走一次
  ptrTo(t15, '4.0.1', 0.8);
  ptrTo(t15b, '5.0.3', 0.9);
  ptrTo(t15c, '5.5.1', 0.9);
  only(['4.0.1'], t15); only(['4.0.1', '5.0.3'], t15b); only(['4.0.1', '5.0.3', '5.5.1'], t15c);
  sfx('whoosh', t15b, { g: 0.4 });

  // ═══ h16：编译好的字节码，不能在两代之间通用 ═══════════════
  const t16 = T('h16');
  h15els.forEach(e => fadeOut(e, t16, { d: 0.3 }));
  const tm = term(world, { x: 410, y: 196, w: 1010, size: 34 });
  const cmdRow = (text, t, cps) => {
    const r = h('div', 'cmd vs16cmd', tm.el); h('span', 'pr', r, '$ ');
    r.style.color = PAGE;
    const c = h('span', 'v', r);
    typeText(c, esc(text), t, cps, { cursorUntil: t + text.length / cps + 0.3, sfx: false });
    return r;
  };
  const r1 = cmdRow('luac -o counter.luac 02_counter.lua', t16 + 0.3, 26);
  fadeIn(r1, t16 + 0.25, { d: 0.25 });
  ptrTo(t16 + 0.3, '5.4.9', 0.8); light('5.4.9', t16 + 0.3); only(['5.4.9'], t16 + 0.3);
  chipTo(t16 + 0.3, '5.4.9');
  const r2 = cmdRow('lua counter.luac', t16 + 2.1, 20);
  fadeIn(r2, t16 + 2.05, { d: 0.25 });
  past(r1, t16 + 2.05);
  sfx('key', t16 + 0.3, { g: 0.3 });

  // ═══ h17：5.4.9 编译出的文件，5.5.1 拒绝加载 ═══════════════
  const t17 = T('h17'), t17f = T('h17', '编译出的文件'), t17b = T('h17', '五点五点一'), t17e = T('h17', '拒绝加载');
  const luac = row(1500, 196, 'counter.luac', 300, { sm: true, h: 54 });
  luac.style.fontSize = '34px'; luac.style.lineHeight = '54px';
  fadeIn(luac, t17f, { d: 0.3 });
  const luacW = wire(ov, [1428, 223], [1496, 223], { color: 'navy', w: 3 });
  wireIn(luacW, t17f + 0.1, 0.5);
  ptrTo(t17b, '5.5.1', 0.8); light('5.5.1', t17b); only(['5.5.1'], t17b);
  chipTo(t17b, '5.5.1');
  const errRow = tm.out('counter.luac: bad binary format (version mismatch)', t17e);
  errRow.style.background = INK; errRow.style.color = PAGE;
  errRow.style.fontSize = '30px';                      // 50 个字符：34px 会伸出终端宽度 1010，30px 收在 900 以内
  past(luac, t17e + 0.9);
  sfx('error', t17e + 0.1, { g: 0.6 });

  // ── 指针：每段移动的起点取「那一刻指针真正在的位置」，段与段首尾相接 ──
  ptrSeq.sort((a, b) => a[0] - b[0]);
  const PTR_MOVES = [];
  const ptrPos = (t) => {
    let x = PTR0;
    for (const m of PTR_MOVES) {
      if (t < m.t) break;
      const k = m.d > 0 ? Math.min(1, (t - m.t) / m.d) : 1;
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // power2.inOut
      x = m.from + (m.target - m.from) * e;
    }
    return x;
  };
  for (const [t, target, d] of ptrSeq) PTR_MOVES.push({ t, target, d, from: ptrPos(t) });
  F((t) => { const l = ptrPos(t).toFixed(2) + 'px'; if (ptr.style.left !== l) ptr.style.left = l; });

  // ── 版本牌：同一时刻只留一块牌；牌一亮，标签立刻反白；牌一退，标签立刻回到深蓝 ──
  // 牌与标签必须同帧切换：牌淡到一半时白字压不住底，牌退到一半时深蓝字又压深蓝底，谁也读不出。
  chipSeq.sort((a, b) => a[0] - b[0]);
  onlySeq.sort((a, b) => a[0] - b[0]);
  const CHIP = [];
  chipSeq.forEach(([t, v]) => { if (!CHIP.length || CHIP[CHIP.length - 1][1] !== v) CHIP.push([t, v]); });
  chips.forEach((c) => { c.style.opacity = '0'; });
  F((t) => {
    let cur = null;
    for (const [tt, v] of CHIP) { if (tt <= t) cur = v; else break; }
    let vs = null;
    for (const [tt, arr] of onlySeq) { if (tt <= t) vs = arr; else break; }
    const k = Math.min(1, Math.max(0, (t - tLab) / 0.4));   // 标签在 h1 开头淡入
    for (let i = 0; i < VERS.length; i++) {
      const on = cur === VERS[i];
      chips[i].style.opacity = on ? '1' : '0';
      const lb = labels[i];
      if (on !== lb._on) { lb._on = on; lb.classList.toggle('on', on); }
      // 正在讲的那一代（牌在它身下）不许退淡；其余按 only() 记下的名单
      const base = vs ? (vs.indexOf(VERS[i]) >= 0 ? 1 : DIMT) : (i === 0 ? 1 : DIMT);
      const op = ((on ? 1 : base) * k).toFixed(3);
      if (lb.style.opacity !== op) lb.style.opacity = op;
    }
  });
});
