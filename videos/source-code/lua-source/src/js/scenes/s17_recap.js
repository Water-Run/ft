/* recap：再走一遍 —— 把 02_counter.lua 这 28 行程序从头到尾走一遍。
   主画面：左侧是这份程序本身（窗口位置不动，内容在窗口里滚动；当前行垫淡紫底，其余退淡）；
   右下是它的四行输出（讲到一处多出一行，那一行整行压实心深蓝底、白字）；
   右上是「此刻的机制」小图：每段只画一个机制，此刻正在讲的那一块实心深蓝底、白字，讲过后退回白底。
   事实：FACTS T01–T08、F02、F10、F23、F31、P09、P10、P14、P21、P26、P27、P33、P35、P36、P45；
   DATA.counter 的 src / out / listing；lua-5.5.1 的 llex.c:44–53（保留字表）、llex.c:75–84（extra 编号）。
   画面只由 t 决定：滚动、行的高亮与退场、实心块的亮起与退回都用 F() 直接算，不用补间、不用随机数。 */
scene('recap', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const PAGE = '#FFFFFF', NAVY = '#000080', INK = '#000000', RED = '#FF0000', HL = '#D0D0FF', DIM = '#5A5A5A', RULE = '#CCCCCC';
  const MONO = '"Mono", "Sans SC"';
  const P = Array.from({length: 9}, () => []);  // 右侧机制图按执行阶段退场

  // 右栏机制图的关键变化。文件加载、访问字段用轻击，创建对象用弹出声。
  for (const t of [T('w6') + 0.5, T('w9', 'local'), T('w16', '上值'), T('w19', 'env'),
    T('w24', 'call'), T('w30', 'up val'), T('w32', 'set metatable'), T('w36', 'index'),
    T('w39', 'get tab up'), T('w41', 'set tab up')]) sfx('tick', t, { g: 0.26, p: 0.36 });
  // 弹出声落在对象真正出现的那一刻：state 表（w25 + 0.7）、计数函数圆盘（w27 + 0.9）
  for (const t of [T('w25') + 0.7, T('w27') + 0.9]) sfx('pop', t, { g: 0.3, p: 0.38 });

  /* ── 小工具 ── */
  const mono = (parent, x, y, html, o = {}) => {
    const e = txt(parent, x, y, html, '');
    e.style.font = (o.w || 500) + ' ' + (o.size || 30) + 'px/1.3 ' + MONO;
    e.style.color = o.color || INK;
    return e;
  };
  const lab = (parent, x, y, html, o = {}) => {
    const e = txt(parent, x, y, html, '');
    e.style.font = (o.w || 400) + ' ' + (o.size || 28) + 'px/1.3 "Inter", "Sans SC"';
    e.style.color = o.color || DIM;
    return e;
  };
  const box = (parent, x, y, w, hh, html, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + (o.border || NAVY), background: o.bg || PAGE, display: 'flex', alignItems: 'center', justifyContent: 'center' });
    if (html != null) {
      const s = h('span', 'v', e, html);
      s.style.font = (o.w || 500) + ' ' + (o.size || 30) + 'px/1.25 ' + MONO;
      s.style.color = o.color || NAVY; s.style.textAlign = 'center';
    }
    return e;
  };
  const frameBox = (parent, x, y, w, hh, text, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + (o.border || NAVY), background: PAGE });
    const s = h('span', 'v', e, esc(text));
    s.style.cssText = 'position:relative;display:block;margin:14px 0 0 14px;font:500 ' + (o.size || 30) + 'px/1.2 ' + MONO + ';color:' + (o.color || NAVY);
    return e;
  };
  const card = (parent, x, y, w, hh, title, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + (o.border || NAVY), background: PAGE });
    const t = h('div', 'abs', e, esc(title));
    t.style.left = '14px'; t.style.top = '10px';
    t.style.font = '500 ' + (o.tsize || 30) + 'px/1.2 ' + MONO; t.style.color = o.color || NAVY;
    return e;
  };
  const link = (x1, y1, x2, y2, color, t, o = {}) => {
    const p = wire(ov, [x1, y1], [x2, y2], { color, w: o.w || 3, arrow: o.arrow !== false, dashed: o.dashed, bend: o.bend });
    if (t != null) wireIn(p, t, o.d || 0.5);
    return p;
  };
  const pulse = (e, t, k = 1.14, d = 0.6) => { to(e, t, { scale: k, duration: d * 0.4, ease: 'power2.out' }); to(e, t + d * 0.4, { scale: 1, duration: d * 0.6, ease: 'power2.inOut' }); };
  const put = (parent, x, y, w, hh, text, o = {}) => { const e = cell(parent, { x, y, w, h: hh, text }); if (o.cls) e.className = 'cell ' + o.cls; return e; };
  const obj = (parent, x, y, d, text, o = {}) => { const e = disc(parent, { x, y, d, text, cls: o.cls }); if (o.size) e.firstChild.style.fontSize = o.size + 'px'; return e; };

  /* 实心：此刻正在讲的那一块 —— 实心深蓝底 + 白字。
     亮起与退回都按 t 直接算（画面是 t 的纯函数）；文字在条亮到六成时反白：
     深蓝底上不能还是深色字，而深蓝底只在一半以上时才算底色，低的时候退回原色正合适。
     同一个块可以有几段亮起的时间，窗口攒在块身上，条只有一条。 */
  const solid = (host, parts, windows) => {
    if (!host._solid) {
      host._solid = true;
      host._win = [];
      const bar = h('i', 'bar', host);
      css(bar, { left: '0px', top: '0px', right: '0px', bottom: '0px' });
      host.insertBefore(bar, host.firstChild);
      const ps = Array.isArray(parts) ? parts : [parts];
      // 深蓝底与白字必须同帧切换：条一旦半透明，白字压不住底；条退了字还没换，深蓝字又压深蓝底
      F((t) => {
        let on = false, a = 0, c = Infinity;
        for (const [x, b] of host._win) if (t >= x && (b == null || t < b)) { on = true; a = x; c = b == null ? Infinity : b; break; }
        // 宿主（自己与祖先）被压淡时不亮条：条必须实心，压淡的底压不住白字
        if (on && effOp(host) < BARGATE) on = false;
        bar.style.opacity = on ? '1' : '0';
        for (const p of ps) p.el.style.color = on ? PAGE : p.base;
        if (on) softenCode(bar, t, a, c);
      });
    }
    for (const w of windows) host._win.push(w);
    return host;
  };
  // 同一对象在一次讲解中保持选中。只在控制权或数据的归属改变时交给下一个对象。
  const seq = (list, times, end) => list.forEach((o, i) => {
    const until = times[i + 1] ?? end;
    solid(o.e, o.p, [[times[i], until]]);
  });

  // 读入、执行计数器、运行协程各自占一个连续的行段。
  // 右边逐个展开的原型树和调用帧负责演示跳转，左窗不再追每个函数往回滚。
  // w12「各只有一份」：value、label、counter 依次亮起，左窗同时亮出这个串出现的各行
  const W12S = [T('w12'), T('w12') + 1.15, T('w12') + 2.3];
  const wrap = counterSource(world, {
    x: 120, y: 175, pitch: 39, count: 15,
    moves: [[T('w11') - 0.56, 1.18, 2], [T('w45') - 0.48, 2.1, 28]],
    focus: [
      [T('w1'), [2, 3, 4, 5]], [T('w3'), []], [T('w7'), [1, 2]],
      [T('w9'), [2, 4, 6]], [T('w11'), [3, 13]],
      [W12S[0], [3, 5, 6]], [W12S[1], [13, 16]], [W12S[2], [13]], [T('w13'), [2, 4, 12]],
      [T('w16'), [3, 4, 5]], [T('w17'), []], [T('w21'), [10]],
      [T('w23'), [2, 10]], [T('w25'), [3]], [T('w27'), [3, 4, 5, 6, 7]],
      [T('w29'), [7, 10]], [T('w32'), [11, 12, 13, 14, 15]],
      [T('w34'), [12, 13, 16]], [T('w38'), [4, 5, 6, 16]],
      // 跟着指令走：GETTABUP、ADD、SETTABUP 都在第 5 行；再读一遍、RETURN1 在第 6 行；第二次调用回到第 16 行的调用处
      [T('w39'), [5]], [T('w41'), [5, 6]], [T('w42'), [5, 6, 16]],
      [T('w43'), [16]], [T('w45') + 1.48, [18, 19, 20, 21]],
      [T('w47'), [19, 22]], [T('w49'), [19, 22, 23]],
      [T('w52'), [20, 24]], [T('w55'), [20, 25]],
      [T('w56'), [26]], [T('w59'), [26, 27]], [T('w60'), [28]],
      [T('w63'), [16, 23, 25, 27]],
    ],
  });
  fadeIn(wrap, c0 + 0.05, { d: 0.5 });
  // 把开场的计数器带回来，先后摆出三次写入的值，再由命令行接手。
  const history = h('div', 'abs', world); px(history, 1210, 270, 580, 150);
  [40, 42, 45].forEach((value, i) => {
    const slab = slab3d(history, { x: 202*i, y: 28, w: 138, h: 110,
      theme: ['navy', 'cobalt', 'navy'][i], text: String(value), size: 50 });
    const at = T('w1') + 1.37 + i*1.82;
    show(slab.el, at, { x: -68, y: 0, d: 0.88 });
    if (i) fadeIn(mono(history, 202*i-45, 63, '→', { size: 30, color: NAVY }), at);
  });
  fadeOut(history, T('w3') - 0.84, { d: 0.52 });

  // 源码下方放当前表达式的求值过程。实参、键和返回值各自在对应时刻落位。
  const evaluation = (first, next, operands) => {
    const line = h('div', 'abs', world); px(line, 120, 856, 1040, 80);
    let x = 0;
    const items = operands.map(([dt, text, theme, width]) => {
      const at = T(first) + dt;
      let item;
      if (!theme) {
        const sign = mono(line, x, 11, text, { size: 36, color: NAVY });
        css(sign, { width: width + 'px', textAlign: 'center' });
        fadeIn(sign, at, { d: 0.4 });
        item = { el: sign, v: sign };
      } else {
        item = slab3d(line, { x, y: 0, w: width, h: 74, theme, d: 10, size: 35, text });
        show(item.el, at, { y: -28, d: 0.72 });
      }
      x += width;
      return item;
    });
    fadeOut(line, T(next) - 0.59, { d: 0.45 });
    return items;
  };
  evaluation('w16','w19', [
    [0.3,'计数函数','sheet',216], [1.52,'→',null,88], [2.02,'上值','cobalt',180],
    [2.88,'→',null,88], [3.45,'state','navy',224],
  ]);
  evaluation('w19','w21', [
    [0.25,'主闭包','sheet',212], [1.59,'→',null,90], [2.46,'_ENV','cobalt',208],
    [3.72,'→',null,90], [4.17,'全局表','navy',220],
  ]);
  evaluation('w25','w27', [
    [0.95,'state','sheet',198], [2.01,'[',null,80], [2.45,'"value"','lav',208],
    [3.37,']  =',null,143], [4.65,'40','navy',146],
  ]);
  evaluation('w34','w38', [
    [0.64,'state.label','sheet',286], [1.69,'→',null,82], [2.08,'缺键','ink',148],
    [5.32,'→',null,80], [5.88,'__index','cobalt',195], [9.29,'→',null,66], [10.04,'counter','navy',175],
  ]);
  evaluation('w39','w41', [
    [0.56,'state.value','sheet',286], [1.18,'=',null,76], [1.92,'40','navy',160],
    [3.83,'+',null,72], [4.31,'2','cobalt',142], [6.85,'→',null,82], [7.54,'42','navy',160],
  ]);
  evaluation('w52','w55', [
    [0.2,'state.value','sheet',286], [1.05,'=',null,76], [1.64,'45','cobalt',160],
    // r11：后三项跟着 w53 的「1」「变成」「46」出口：板块 0.72 秒落定、符号 0.4 秒淡入，各提前这么多起算
    [2.68,'+',null,72], [3.89,'1','sheet',128], [6.03,'→',null,90], [6.38,'46','navy',156],
  ]);
  evaluation('w56','w60', [
    [1.73,'pcall','cobalt',190], [4.05,'←',null,76], [4.44,'counter-error','lav',325],
    [7.28,'→',null,82], [8.02,'false，错误值','navy',320],
  ]);

  /* ── ② 右下：它的四行输出（讲到一处多出一行；刚出来的那一行整行压实心深蓝底、白字）── */
  const tm = term(world, { x: 1200, y: 572, w: 600, size: 32 });
  const cmdRow = tm.cmd('lua 02_counter.lua', T('w3') - 0.4, { cps: 24, cursorUntil: T('w4'), sfxGain: 0.35 });
  // $ 提示符等到开始敲命令才出现：章节卡还在屏上时，它会压住卡上的文件名
  fromTo(cmdRow.row, T('w3') - 0.4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  // 命令敲下后程序在跑、还没有输出：终端退淡成背景，等 print 把值交出去时再回到满色（w43）
  to(tm.el, T('w4') + 0.8, { opacity: DIMT, duration: 0.4 });
  to(tm.el, T('w43') + 0.4, { opacity: 1, duration: 0.4 });
  // 输出的真实分隔符是制表符，按列宽排版，第四行的 counter-error 保持完整。
  const OUTS = DATA.counter.out.map((s) => s.split('\t'));
  // 只有后面还有字段的行才需要为这一列留空，末列错误字符串不挤占状态列。
  const widths = [];
  for (const row of OUTS) row.slice(0, -1).forEach((v, j) => {
    widths[j] = Math.max(widths[j] || 0, v.length + 2);
  });
  const outRows = [[T('w44') + 0.2, 0], [T('w51') + 0.2, 1], [T('w55') + 0.2, 2], [T('w59') + 0.2, 3]].map(([t, i]) => {
    const r = tm.out(OUTS[i].map((v, j, row) => j === row.length - 1 ? v : v.padEnd(widths[j])).join(''), t);
    css(r, { fontSize: '30px', paddingLeft: '19px', whiteSpace: 'pre' });
    sfx('chime', t, { g: 0.35 });
    return { r, t };
  });
  outRows.forEach((o) => {
    solid(o.r, [{ el: o.r.querySelector('.v'), base: DIM }], [[o.t, o.t + 2.6]]);
  });
  // 路径走完，四行输出从上到下依次亮一遍，最后一行留住
  outRows.forEach((o, i) => { const t = T('w63') + 3.75 + i * 0.6; o.r._win.push([t, i < 3 ? t + 0.6 : null]); sfx('tick', t, { g: 0.35 }); });
  // 回顾四行时，让同一个括号把四行串起来。
  const brace = path(ov, 'M1190,626 h-12 v181 h12', 'navy', { w: 4, arrow: false });
  draw(brace, T('w63'), 1.68);

  // 一段退场 0.5 秒：0.4 秒太短，实心深蓝圆盘上的白字在退场那几帧里合成色走一圈（暗→亮→暗），看着像闪
  const fadePhase = (i, t) => { P[i].forEach((e) => to(e, t, { autoAlpha: 0, duration: 0.5, ease: 'power1.in' })); };
  /* 一个块：白底 + 边框 + 标签。p 是「实心时反白、平时原色」的字 */
  const mk = (parent, x, y, w, hh, label, o = {}) => {
    const e = box(parent, x, y, w, hh, label, o);
    return { e, p: [{ el: e.querySelector('span'), base: o.color || NAVY }] };
  };

  /* ① 宿主与加载（w3–w6） */
  const A1 = mk(world, 1200, 190, 170, 92, 'lua.c', { border: INK, color: INK });
  const A2 = mk(world, 1400, 190, 200, 92, 'lua_State', { border: INK, color: INK });
  const A3 = mk(world, 1630, 190, 170, 92, 'pmain', { border: INK, color: INK });
  const A4 = mk(world, 1250, 315, 180, 92, '标准库', {});
  const A5 = mk(world, 1520, 315, 180, 92, '分代回收', { size: 28 });
  const A6 = mk(world, 1200, 445, 300, 60, '02_counter.lua', { size: 28 });
  P[0].push(A1.e, A2.e, A3.e, A4.e, A5.e, A6.e);
  fadeIn(A1.e, T('w3') + 0.2, { d: 0.4 });
  fadeIn(A2.e, T('w4') + 0.5, { d: 0.4 });
  show(A3.e, T('w4') + 2.98, { y: 32, d: 0.72 });
  fadeIn(A4.e, T('w5') + 0.5, { d: 0.4 });
  fadeIn(A5.e, T('w5') + 2.1, { d: 0.4 });
  fadeIn(A6.e, T('w6') + 0.2, { d: 0.4 });
  P[0].push(link(1370, 236, 1400, 236, 'ink', T('w4') + 0.7, { d: 0.4 }));
  P[0].push(link(1600, 236, 1630, 236, 'red', T('w4') + 2.72, { d: 0.4 }));
  P[0].push(link(1670, 282, 1360, 315, 'ink', T('w5') + 0.8, { d: 0.45 }));
  P[0].push(link(1715, 282, 1625, 315, 'ink', T('w5') + 1.2, { d: 0.45 }));
  P[0].push(link(1250, 282, 1250, 445, 'ink', T('w6') + 0.5, { d: 0.5 }));
  seq([A1, A2, A3, A4, A5, A6],
    [T('w3') + 0.6, T('w4') + 0.9, T('w4') + 3.71, T('w5') + 0.9, T('w5') + 2.5, T('w6') + 0.6],
    T('w7') - 0.8);
  fadePhase(0, T('w7') - 0.5);

  /* ② 词法与字符串表（w7–w12） */
  // 字节行整体右移 24px（最右一格到 1796）：语义叉在代码窗右沿（1160）与「0x1B」之间各留 20px，
  // r9 只隔 7px 与 9px，叉像贴在代码窗的边框上
  const B0 = mk(world, 1224, 190, 108, 118, '0x1B', { border: RULE, color: DIM });
  // 语义叉不再压在「0x1B」上：缩成小角标，挪到代码窗与机制图之间的空档（x 1160–1224），
  // 与方框、与字都留出净空；角标整个在白底上，方框亮起（深蓝底）时也看得见
  const sigX = path(ov, 'M1180,237 L1204,261 M1204,237 L1180,261', 'dim', { w: 3.5, arrow: false });
  const BYTES = [...DATA.counter.src[0]].slice(0, 4).map((c) => c.codePointAt(0).toString(16).toUpperCase().padStart(2, '0'));
  const byteCells = BYTES.map((b, i) => mk(world, 1340 + i * 116, 190, 108, 118, b, { border: INK, color: INK }));
  P[1].push(B0.e, sigX, ...byteCells.map((b) => b.e));
  fadeIn(B0.e, T('w7') + 0.1, { d: 0.35 });
  fromTo(sigX, T('w7') + 0.3, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, immediateRender: true });
  byteCells.forEach((c, i) => fadeIn(c.e, T('w7') + 0.5 + i * 0.2, { d: 0.35 }));
  // 第三项是 extra 编号：llex.c 的 luaX_tokens 里 function、local、return 排第 9、14、19（下标 +1，FACTS P10）
  const TOKS = [['local', 150, 14], ['function', 160, 9], ['return', 140, 19]];
  const tokCells = TOKS.map(([t, w], i) => mk(world, [1250, 1430, 1610][i], 345, w, 96, t, { border: RULE }));
  P[1].push(...tokCells.map((c) => c.e));
  const tokArrow = link(1440, 308, 1440, 345, 'ink', T('w8') + 0.2, { d: 0.5 });
  P[1].push(tokArrow);
  tokCells.forEach((c, i) => fadeIn(c.e, T('w8') + 0.5 + i * 0.3, { d: 0.35 }));
  byteCells.forEach((c, i) => to(c.e, T('w9') - 0.5 - i * 0.05, { autoAlpha: 0, duration: 0.35 }));
  to(B0.e, T('w9') - 0.5, { autoAlpha: 0, duration: 0.35 }); to(sigX, T('w9') - 0.5, { autoAlpha: 0, duration: 0.35 });
  // 字节格退场时，从字节流指向记号的箭头一起退：不留一根从空白处伸下来的箭头
  to(tokArrow, T('w9') - 0.5, { autoAlpha: 0, duration: 0.35 });
  // 第二行的数字是什么，写在记号下面
  const extraNote = lab(world, 1250, 465, 'extra 里的编号', { size: 28, color: DIM });
  P[1].push(extraNote);
  fadeIn(extraNote, T('w10') + 0.3, { d: 0.35 });   // 与第一个编号同时出现
  to(extraNote, T('w11') - 0.4, { autoAlpha: 0, duration: 0.3 });
  // 讲到 w9 才把这三个保留字点亮：颜色要改在字自己那一层，改框上的 color 不算数
  tokCells.forEach((c, i) => {
    const t = T('w9') + 0.3 + i * 0.4;
    to(c.e, t, { borderColor: NAVY, duration: 0.3 });
  });
  tokCells.forEach((c, i) => { keyed(c.e.querySelector('span')).at(T('w10') + 0.2 + i * 0.35, { html: esc(TOKS[i][0]) + '<br>' + TOKS[i][2] }); });
  const strTitle = lab(world, 1200, 318, '字符串表', { size: 28, color: NAVY });
  const strCells = [['value', 1250], ['label', 1410], ['counter', 1570]].map(([n, x]) => mk(world, x, 395, 135, 95, n, {}));
  P[1].push(strTitle, ...strCells.map((c) => c.e));
  tokCells.forEach((c, i) => to(c.e, T('w11') - 0.4, { autoAlpha: 0, duration: 0.3 }));
  fadeIn(strTitle, T('w11') + 0.2, { d: 0.35 });
  strCells.forEach((c, i) => fadeIn(c.e, T('w11') + 0.3 + i * 0.25, { d: 0.35 }));
  seq([B0, byteCells[0], byteCells[1], byteCells[2], byteCells[3]],
    [T('w7') + 0.5, T('w7') + 2.0, T('w8') + 0.6, T('w8') + 1.6, T('w8') + 2.6],
    T('w9') - 0.8);
  seq([tokCells[0], tokCells[1], tokCells[2]],
    [T('w9') + 0.1, T('w9') + 0.9, T('w9') + 1.7], T('w10') - 0.5);
  seq([tokCells[0], tokCells[1], tokCells[2]],
    [T('w10'), T('w10') + 0.9, T('w10') + 1.8], T('w11') - 0.6);
  seq([strCells[0], strCells[1], strCells[2]],
    [T('w11') + 0.5, T('w11') + 1.4, T('w11') + 2.3], T('w12'));
  // 「各只有一份」：再点一遍三个串，这次左边源码里同时亮起它出现的每一行（value 在 3、5、6 行，label 在 13、16 行，
  // counter 在 13 行）—— 几处用法对着表里同一个对象。r9 这里是三格连同标题整体上移 80px，移动不表达任何关系。
  // 左窗的亮行写在上面 counterSource 的 focus 里（W12S），与这里的实心块同一组时刻。
  strCells.forEach(({e, p}, i) => solid(e, p, [[W12S[i], W12S[i + 1] ?? T('w13') - 0.72]]));
  fadePhase(1, T('w13') - 0.5);

  /* ③ 编译：原型树（w13–w20） */
  const E1 = mk(world, 1620, 190, 180, 82, '源文件', {});
  const E2 = mk(world, 1330, 190, 250, 82, '主函数', {});
  const E3 = mk(world, 1240, 330, 150, 82, '2–8', {});
  const E4 = mk(world, 1410, 330, 150, 82, '12–14', {});
  const E5 = mk(world, 1580, 330, 150, 82, '18–21', {});
  const E6 = mk(world, 1580, 425, 165, 80, '26', {});
  const E7 = mk(world, 1215, 425, 165, 80, '4–7', {});
  const E8 = mk(world, 1400, 425, 165, 80, 'state', {});
  P[2].push(E1.e, E2.e, E3.e, E4.e, E5.e, E6.e, E7.e, E8.e);
  fadeIn(E1.e, T('w13') + 0.4, { d: 0.4 });
  fadeIn(E2.e, T('w13') + 0.9, { d: 0.4 });
  P[2].push(link(1620, 231, 1580, 231, 'ink', T('w13') + 1.3, { d: 0.5 }));
  fadeIn(E3.e, T('w14') + 0.2, { d: 0.35 });
  fadeIn(E4.e, T('w14') + 0.6, { d: 0.35 });
  fadeIn(E5.e, T('w14') + 1.0, { d: 0.35 });
  fadeIn(E6.e, T('w14') + 1.4, { d: 0.35 });
  fadeIn(E7.e, T('w15') + 0.2, { d: 0.35 });
  fadeIn(E8.e, T('w16') + 0.3, { d: 0.35 });
  // 树枝跟着各自的子原型一根一根长出来：不先画一副空架子等着框来填（F22），也不留一截悬空的短线
  [['M1455,272 L1455,300 L1315,300 L1315,330', T('w14') - 0.05, 0.3],
   ['M1455,300 L1485,300 L1485,330', T('w14') + 0.4, 0.25],
   ['M1485,300 L1655,300 L1655,330', T('w14') + 0.8, 0.25],
   ['M1655,300 L1758,300 L1758,465 L1745,465', T('w14') + 1.1, 0.35],
   ['M1297,412 L1297,425', T('w15') + 0.05, 0.2]].forEach(([d, t, dd]) => {
    const branch = path(ov, d, 'navy', { w: 2.5, arrow: false });
    P[2].push(branch);
    draw(branch, t, dd);
  });
  sfx('pop', T('w13') + 0.9, { g: 0.5 });            // 编译产物（原型树）出现
  P[2].push(link(1380, 465, 1400, 465, 'navy', T('w16') + 0.8, { d: 0.45 }));
  const E9 = mk(world, 1620, 190, 180, 82, '全局表', {});
  const envLab = mono(world, 1550, 148, '', { size: 28, color: NAVY });
  const envTx = h('span', '', envLab, '_ENV'); envTx.style.position = 'relative';   // 文字包进定位的 span，实心条才压不住它
  P[2].push(E9.e, envLab);
  fadeIn(E9.e, T('w19') + 0.2, { d: 0.4 });
  to(E1.e, T('w19') - 0.2, { autoAlpha: 0, duration: 0.35 });   // 源文件这个框讲完就让位给全局表
  fadeIn(envLab, T('w19') + 0.7, { d: 0.35 });
  P[2].push(link(1620, 231, 1580, 231, 'navy', T('w19') + 1.0, { d: 0.5 }));
  // 闭包圆盘收小、上移：与「主函数」框隔出 24px，中间一根看得见的横箭头；与下排「2–8」留 36px
  const E10 = obj(world, 1180, 169, 124, '闭包', { size: 28 });
  P[2].push(E10);
  fadeIn(E10, T('w18') + 0.2, { d: 0.4 });
  P[2].push(link(1305, 231, 1329, 231, 'navy', T('w18') + 0.6, { d: 0.4 }));
  seq([E1, E2, E3, E4, E5, E6, E7, E8, E8, E2, E8, E9, { e: envLab, p: [{ el: envTx, base: NAVY }] }],
    [T('w13') + 1.1, T('w13') + 2.7, T('w14') + 0.3, T('w14') + 1.0, T('w14') + 1.7, T('w14') + 2.7,
     T('w15') + 0.5, T('w16') + 0.4, T('w16') + 2.4, T('w17') + 0.2, T('w18') + 0.2,
     T('w19') + 0.7, T('w19') + 1.4],
    T('w21') - 0.5);
  fadePhase(2, T('w21') - 0.5);

  /* ④ 执行：调用帧与指令（w21–w31）——指令按 data.js 里真实的 luac -l 列表读出 */
  const MAIN = DATA.counter.listing.find((f) => f.where === '02_counter.lua:0,0');
  const MKC = DATA.counter.listing.find((f) => f.where === '02_counter.lua:2,8');
  // CLOSURE 的注释是 luac 打印的原型地址，数据里只留了占位符「<address>」：画面上不写这个占位符
  const ins = (c) => c.pc + '  ' + c.op + ' ' + c.args + (c.cmt && c.cmt !== '<address>' ? '  ' + c.cmt : '');
  const instrBox = box(world, 1220, 185, 560, 56, '', { border: RULE });
  const instrTx = mono(instrBox, 18, 12, '', { size: 30, color: INK });
  instrTx.style.whiteSpace = 'pre';   // 与上面清单的行一样保留双空格：CALL 行落进框里交接时，字一个都不挪
  const instrTag = box(world, 1220, 250, 240, 44, '主函数', { border: RULE, color: DIM, size: 28 });
  const frameMain = frameBox(world, 1220, 400, 330, 66, '主函数', {});
  const frameMc = frameBox(world, 1220, 310, 330, 66, 'make_counter', {});
  // 「40」是新一层的 0 号寄存器：画在 make_counter 这一层里面（名字右边留 24px；脉冲放大到 1.12 也不出框）
  const regCell = put(world, 1474, 321, 64, 44, '40', {});
  // 右簇整体右移到调用帧右边 24px 之外：state 表 → 计数函数 → UpVal 上下各隔 20px 以上，底沿留足与终端间距
  const stateTbl = card(world, 1574, 248, 214, 84, 'state');
  const stateVal = mono(stateTbl, 24, 44, 'value = 40', { size: 28, color: NAVY });
  // 「哈希」是这张表的一部分：收进卡片右上角，不再压住卡片角、也不再伸出右边界
  const hashTag = box(stateTbl, 124, 8, 76, 36, '哈希', { border: RULE, color: DIM, size: 28 });
  const cloObj = obj(world, 1664, 354, 124, '计数<br>函数', { size: 28 });
  const upvalBox = box(world, 1574, 498, 214, 54, 'UpVal', { border: RULE, color: INK });
  const hands = mono(world, 1220, 480, '', { size: 28, color: NAVY });
  // 两个局部变量分两行写：字尾离 UpVal 框（左边框 x=1574）还隔 50px 以上
  const handsTx = h('span', '', hands, 'next_value<br>state'); handsTx.style.position = 'relative';
  P[3].push(instrBox, instrTx, instrTag, frameMain, frameMc, regCell, stateTbl, stateVal, hashTag, cloObj, upvalBox, hands);
  /* 主函数的前五条指令（w21–w23）：整份清单一直在屏上，深蓝条逐行往下走 —— 这就是「一条一条地取指令」。
     r9 只在一个指令框里换字（四次换字都只动框里的一行字），4.8 秒被判静止，也看不出「逐条」。
     取到 CALL 后其余四行退场，CALL 那一行升进指令框的位置，由指令框接着显示 make_counter 的指令；
     升到位时行条撑到与指令框的实心条同样大，两者同一帧交接，看不出换了元素。
     行距 39px 与指令框里的字同高（30px/1.3），CALL 行落位时字与框里的字逐像素重合。全部由 F() 按 t 计算。 */
  const ML_Y = 178, ML_P = 39;
  const mlist = h('div', 'abs', world); px(mlist, 1220, ML_Y, 560, 5 * ML_P);
  const mrows = MAIN.code.slice(0, 5).map((c, i) => {
    const r = h('div', 'abs', mlist); px(r, 0, i * ML_P, 560, ML_P);
    const bar = h('i', 'bar', r);
    const tx = h('span', 'v', r, esc(ins(c)));
    tx.style.cssText = 'position:relative;display:block;padding-left:20px;font:500 30px/' + ML_P + 'px ' + MONO + ';color:' + INK + ';white-space:pre';
    return { r, bar, tx };
  });
  const tL0 = T('w21') + 0.4;
  const tS0 = T('w22') + 0.2, tCall = T('w23') + 0.05, dS = (tCall - tS0) / 4;
  const tSteps = [0, 1, 2, 3].map((k) => tS0 + k * dS).concat(tCall);
  // 取到 CALL 0.35 秒后收拢：上面四行先退干净（0.3 秒），CALL 行再升（0.45 秒），一路不压过别的行
  const tCol = T('w23') + 0.4, tMove = tCol + 0.3, tArr = tMove + 0.45;   // 收拢开始；起升；CALL 行落进指令框
  const CALL_DY = 199 - (ML_Y + 4 * ML_P);                    // 指令框里那行字的行顶 = 185 + 2（框线）+ 12
  const sm = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  F((t) => {
    let cur = -1;
    for (let i = 0; i < 5; i++) if (t >= tSteps[i]) cur = i;
    mrows.forEach(({ r, bar, tx }, i) => {
      let op = sm((t - (tL0 + i * 0.08)) / 0.3);
      if (i < 4) op *= 1 - sm((t - tCol) / 0.3);
      else if (t >= tArr) op = 0;
      const on = i === cur && op > 0;
      const o = (on ? 1 : op * DIMT).toFixed(3);
      if (r.style.opacity !== o) r.style.opacity = o;
      bar.style.opacity = on ? '1' : '0';
      const col = on ? PAGE : INK;
      if (tx.style.color !== col) tx.style.color = col;
      if (i === 4) {
        const k = sm((t - tMove) / (tArr - tMove));
        r.style.transform = 'translateY(' + (CALL_DY * k).toFixed(2) + 'px)';
        // 落位前 0.25 秒，行条撑到指令框实心条的大小（框内 556×52，比行条上多 12px、下多 1px、左右各收 2px）
        const g = sm((t - (tArr - 0.25)) / 0.25);
        bar.style.left = (2 * g).toFixed(2) + 'px'; bar.style.right = (2 * g).toFixed(2) + 'px';
        bar.style.top = (-12 * g).toFixed(2) + 'px'; bar.style.bottom = (-1 * g).toFixed(2) + 'px';
      }
    });
  });
  tSteps.forEach((t) => sfx('tick', t, { g: 0.2, p: 0.3 }));
  // 指令框先把框线淡出来、框里的字等 CALL 行落位那一帧才出：否则框里那行 CALL 先出来，屏上同时有两行 CALL（框里一行、正在升的一行）
  fadeIn(instrBox, tArr - 0.2, { d: 0.2 });
  appear(instrTx, tArr - 0.04);                   // 此刻 CALL 行的条已撑满框，盖住框里的字；落位那一帧字已在
  fadeIn(instrTag, tArr, { d: 0.3 });
  sfx('blip', T('w21') + 0.4, { g: 0.45 });          // 开始逐条读指令
  keyed(instrTx).at(T('w21'), { html: esc(ins(MAIN.code[4])) });
  fadeIn(frameMain, T('w21') + 1.4, { d: 0.4 });
  fadeIn(frameMc, tMove + 0.25, { d: 0.4 });        // 四行退完、CALL 行升过 y=310 以后，新的一层才压上来
  fadeIn(regCell, T('w23', '40') - 0.25, { d: 0.35 });
  pulse(frameMc, T('w23') + 2.0, 1.06, 0.6);
  P[3].push(link(1350, 400, 1350, 376, 'red', T('w24') + 0.9, { d: 0.4 }));
  pulse(regCell, T('w24') + 2.2, 1.12, 0.6);
  // w25 起换到 make_counter：框上的名字跟着换，指令也从它的第一条开始
  // CALL 换好帧，VM 就从 make_counter 的第一条取起：NEWTABLE 在 w24 句尾取到，SETFIELD 对上旁白里的「SETFIELD」，两条都停 2 秒以上
  keyed(instrTag.firstChild).at(T('w24') + 3.35, { html: 'make_counter' });
  keyed(instrTx)
    .at(T('w24') + 3.35, { html: esc(ins(MKC.code[0])) })
    .at(T('w25') + 1.45, { html: esc(ins(MKC.code[2])) })
    .at(T('w27') + 0.3, { html: esc(ins(MKC.code[3])) })
    .at(T('w28') + 0.6, { html: esc(ins(MKC.code[4])) })
    .at(T('w29') + 0.3, { html: esc(ins(MKC.code[5])) });
  // 表随「造出一张表」出来（NEWTABLE），value = 40 随「把 40 写进 value」写进去（SETFIELD）；
  // NEWTABLE 提前到「0 号寄存器」的「寄存器」时取到，在指令框里停 2.5 秒（r9 2.2 秒，读不完）
  fadeIn(stateTbl, T('w25') + 0.7, { d: 0.4 });
  fadeIn(stateVal, T('w25') + 2.75, { d: 0.35 });
  fadeIn(hashTag, T('w26') + 0.3, { d: 0.35 });
  pulse(stateTbl, T('w26') + 1.6, 1.06, 0.6);
  fadeIn(cloObj, T('w27') + 0.9, { d: 0.4 });
  P[3].push(link(1726, 356, 1726, 334, 'navy', T('w28') + 0.4, { d: 0.5 }));   // 计数函数 → state 表（箭头停在表的下边框外 2px）
  pulse(cloObj, T('w28') + 1.6, 1.1, 0.6);
  fadeIn(upvalBox, T('w27') + 0.9, { d: 0.35 });
  P[3].push(link(1684, 464, 1644, 496, 'navy', T('w29') + 1.3, { d: 0.5 }));   // 计数函数 → UpVal
  pulse(stateTbl, T('w30') + 0.6, 1.06, 0.6);
  pulse(upvalBox, T('w30') + 2.0, 1.08, 0.6);
  fadeIn(hands, T('w31') + 0.3, { d: 0.35 });
  pulse(hands, T('w31') + 1.6, 1.06, 0.6);
  const G1 = { e: instrBox, p: [{ el: instrTx, base: INK }] };
  const G2 = { e: frameMain, p: [{ el: frameMain.querySelector('span'), base: NAVY }] };
  const G3 = { e: frameMc, p: [{ el: frameMc.querySelector('span'), base: NAVY }] };
  const G4 = { e: regCell, p: [{ el: regCell.querySelector('span'), base: NAVY }] };
  const G5 = { e: stateTbl, p: [{ el: stateTbl.firstChild, base: NAVY }, { el: stateVal, base: NAVY }] };
  const G6 = { e: upvalBox, p: [{ el: upvalBox.querySelector('span'), base: INK }] };
  const G7 = { e: hands, p: [{ el: handsTx, base: NAVY }] };
  // 指令行、调用帧、寄存器、那张 state 表、上值：谁正在被讲，谁就实心（18 项与 18 个时刻严格对齐）。
  // 「调用它」时主函数这一帧实心；w22 整句由清单上的深蓝条逐行走，CALL 行落进指令框后由指令框接着实心；
  // make_counter 这一层等它真的压上来才亮
  solid(G2.e, G2.p, [[T('w21') + 2.4, tS0 - 0.05]]);
  seq([G1, G3, G4, G3, G4, G3, G5, G1, G5, G1, G6, G5, G6, G1, G5, G6, G5, G7],
    [tArr, tArr + 0.3, T('w23', '40') + 0.15, T('w24') + 0.1,
     T('w24') + 1.8, T('w24') + 3.5, T('w25') + 1.15, T('w25') + 2.6, T('w25') + 3.7, T('w27') + 0.6, T('w28') + 0.4,
     T('w28') + 2.4, T('w29') + 1.0, T('w29') + 2.4, T('w30') + 0.8, T('w30') + 2.5, T('w31') + 0.3, T('w31') + 2.0],
    T('w32') - 0.8);
  fadePhase(3, T('w32') - 0.5);

  /* ⑤ 元表与 __index（w32–w37） */
  // 元表收窄到 232，给「__index → 函数」留出一根看得见的箭头（原来卡片与圆盘只隔 16px、没有连线，
  // 看不出 __index 的值就是这个函数）
  const H1 = card(world, 1404, 230, 232, 120, '元表');
  const mtIdx = mono(H1, 24, 56, '__index', { size: 30, color: NAVY });
  const mtFn = obj(world, 1690, 238, 104, '函数', { size: 28 });
  P[4].push(link(1638, 292, 1688, 292, 'navy', T('w33') + 1.1, { d: 0.35 }));
  // 两格左沿右移到 1224（右沿仍在 1368，箭头不动）：缺键的小叉与代码窗、与「label」格各隔 20px
  const labelCell = mk(world, 1224, 230, 144, 90, 'label', { border: RULE, color: INK });
  const mtState = mk(world, 1224, 345, 144, 90, 'state', {});
  const resCell = mk(world, 1404, 405, 250, 90, 'counter', {});
  // 同上：缩成小角标，挪到空档里，「label」与角标之间留出净空
  const missX = path(ov, 'M1180,263 L1204,287 M1204,263 L1180,287', 'dim', { w: 3.5, arrow: false });
  P[4].push(H1, mtIdx, mtFn, labelCell.e, mtState.e, resCell.e, missX);
  fadeIn(H1, T('w32') + 0.3, { d: 0.4 });
  P[4].push(link(1368, 376, 1404, 326, 'navy', T('w32') + 0.8, { d: 0.5 }));
  fadeIn(mtState.e, T('w32') + 1.2, { d: 0.4 });
  fadeIn(mtIdx, T('w33') + 0.3, { d: 0.35 });
  fadeIn(mtFn, T('w33') + 0.9, { d: 0.35 });
  fadeIn(labelCell.e, T('w34') + 0.4, { d: 0.35 });
  pulse(mtState.e, T('w34') + 1.6, 1.08, 0.6);
  fromTo(missX, T('w35') + 0.3, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, immediateRender: true });
  to(labelCell.e, T('w35') + 0.7, { borderColor: RULE, duration: 0.3 });
  pulse(labelCell.e, T('w35') + 2.0, 1.12, 0.5);
  P[4].push(link(1368, 275, 1404, 275, 'red', T('w36') + 0.4, { d: 0.5 }));
  pulse(mtFn, T('w36') + 1.4, 1.15, 0.6);
  pulse(mtIdx, T('w36') + 2.6, 1.12, 0.6);
  fadeIn(resCell.e, T('w37') + 0.3, { d: 0.35 });
  P[4].push(link(1510, 355, 1524, 405, 'navy', T('w37') + 0.7, { d: 0.45 }));
  const K1 = { e: H1, p: [{ el: H1.firstChild, base: NAVY }, { el: mtIdx, base: NAVY }] };
  const K2 = { e: mtState.e, p: [{ el: mtState.e.querySelector('span'), base: NAVY }] };
  const K3 = { e: labelCell.e, p: [{ el: labelCell.e.querySelector('span'), base: INK }] };
  const K4 = { e: resCell.e, p: [{ el: resCell.e.querySelector('span'), base: NAVY }] };
  seq([K1, K2, K1, K3, K1, K1, K4],
    [T('w32') + 0.6, T('w32') + 1.6, T('w33') + 0.5, T('w34') + 0.6, T('w35') + 0.6, T('w36') + 0.7, T('w37') + 0.5],
    T('w38') - 0.7);
  fadePhase(4, T('w38') - 0.5);

  /* ⑥ 内层函数的指令与算术（w38–w44） */
  const inner = DATA.counter.listing.find((f) => f.where === '02_counter.lua:4,7');
  // 右边收在 1800：29px 等宽字留足 18px 左侧深蓝轨与 10px 右内距
  const lst = code(world, {
    x: 1178, y: 185, w: 602, kind: 'c', size: 27, ln: false,
    lines: inner.code.map((c) => [null, c.pc + '  ' + c.op + '  ' + c.args + (c.cmt ? '  ' + c.cmt : '')]),
  });
  lst.el.style.background = 'transparent'; lst.el.style.borderLeft = 'none'; lst.el.style.borderTop = 'none'; lst.el.style.borderBottom = 'none'; lst.el.style.padding = '6px 0'; lst.el.style.lineHeight = '1.25';
  lst.rows.forEach((r) => { r.style.padding = '0 10px 0 18px'; r.style.opacity = String(DIMT); });
  const lstBars = lst.rows.map((r) => {
    const b = h('i', 'bar', lst.el);
    b.style.left = '0px'; b.style.right = '0px';
    b.style.top = r.offsetTop + 'px'; b.style.height = r.offsetHeight + 'px';
    lst.el.insertBefore(b, lst.el.firstChild);
    return b;
  });
  // 指令只跟到第二次返回。接下来留下两个返回值，让它们进入 print 的参数区。
  const passToPrint = T('w43');
  to(lst.el, passToPrint - 0.1, { autoAlpha: 0, duration: 0.5 });
  fadeIn(lst.el, T('w38') + 0.2, { d: 0.4 });
  // 右边只留两次调用的返回值：RETURN1 一交出，返回值就落在清单下面它将来当 print 实参的那一列。
  // 算式（40 + 2 → 42）只在左下那一行演，不再在右边重复摆一份 40、42（r8 在 53:55 同屏 49 段字）。
  const RET_X = [1468, 1630];
  const valCells = [42, 45].map((v, i) => mk(world, RET_X[i], 454, 132, 88, String(v), {}));
  P[5].push(valCells[0].e, valCells[1].e);
  show(valCells[0].e, T('w41', 'return') + 0.3, { y: -19, d: 0.6 });
  show(valCells[1].e, T('w42') + 1.9, { y: -19, d: 0.6 });
  // 跳过 MMBIN：红色弧线从 ADD 那一行的右端越过 MMBIN，落到 SETTABUP 那一行；旁边写明「跳过」。
  // 行心 y：ADD 242、MMBIN 276、SETTABUP 309（清单 y 185 + 内距 6 + 行高 33.75）
  const skipArc = path(ov, 'M1768,246 C1796,256 1796,298 1772,306', 'red', { w: 3 });
  const skipLab = lab(world, 1692, 260, '跳过', { size: 28, color: INK });   // 字用墨色：纯红字在白底上对比度只有 4:1
  const tSkip = T('w40', '跳过') - 0.1, tSkipEnd = T('w41', 'set tab up') + 0.6;
  wireIn(skipArc, tSkip, 0.4);
  fadeIn(skipLab, tSkip + 0.15, { d: 0.3 });
  [skipArc, skipLab].forEach((e) => to(e, tSkipEnd, { autoAlpha: 0, duration: 0.35 }));
  const args = [mk(world, 1200, 298, 238, 88, '"counter"', {size: 35}), ...valCells];
  const origins = ['state.label', '+ 2', '+ 3'];
  const printBox = mk(world, 1402, 469, 194, 78, 'print', { border: INK, color: INK, size: 36 });
  P[5].push(printBox.e, args[0].e);
  args.forEach(({e}, i) => {
    const target = [1200, 1468, 1630][i], start = passToPrint + 0.32 + i * 0.27;
    e.dataset.argument = i;
    // 返回值本来就摆在自己那一列：直直往上升进实参区，路上不横穿「"counter"」
    if (!i) show(e, start, {y: 36, d: 0.69});
    else fromTo(e, start, { y: 0 }, { y: -156, duration: 0.92,
      ease: 'power2.inOut', immediateRender: false });
    const source = mono(world, target, 235, origins[i], {size: 30, color: NAVY});
    css(source, { width: i ? '132px' : '238px', textAlign: 'center' });
    fadeIn(source, start + 0.28);
    P[5].push(source);
  });
  const gather = path(ov, 'M1319,397 V426 H1696 V397 M1534,397 V426 M1499,426 V459', 'navy', {w: 3});
  wireIn(gather, passToPrint + 1.94, 1.03);
  show(printBox.e, passToPrint + 2.72, {y:-21, d:0.6});
  P[5].push(gather);
  // T05、F33。两次整数加法都跨过 MMBIN，从 RETURN1 返回。末尾的 RETURN0 不执行。
  // 第二次调用是「再走一遍」：同样五条快速走过，RETURN1 正好落在旁白说「45」的时候
  const executed = [
    [T('w39', 'get tab up'), 0], [T('w40', 'add'), 1],
    [T('w41', 'set tab up'), 3], [T('w41') + 1.2, 4], [T('w41', 'return'), 5],
    [T('w42') + 0.1, 0], [T('w42') + 0.55, 1], [T('w42') + 1.0, 3],
    [T('w42') + 1.45, 4], [T('w42') + 1.9, 5], [T('w43'), -1],
  ];
  F((t) => {
    const k = executed.findLastIndex(([at]) => at <= t);
    for (let i = 0; i < lst.rows.length; i++) {
      const v = k >= 0 && i === executed[k][1] ? 1 : 0;
      const a = executed[k]?.[0], b = executed[k+1]?.[0];
      lst.rows[i].style.opacity = (DIMT + (1 - DIMT) * v).toFixed(3);
      lstBars[i].style.opacity = v ? '1' : '0';
      if (v) softenCode(lstBars[i], t, a, b);
      const on = !!v;
      if (on !== lst.rows[i]._hlon) { lst.rows[i]._hlon = on; lst.rows[i].classList.toggle('hlon', on); }
    }
  });
  const V1 = { e: valCells[0].e, p: [{ el: valCells[0].e.querySelector('span'), base: NAVY }] };
  const V2 = { e: valCells[1].e, p: [{ el: valCells[1].e.querySelector('span'), base: NAVY }] };
  const PR = { e: printBox.e, p: [{ el: printBox.e.querySelector('span'), base: INK }] };
  // 40 是初值。传给 print 的三个参数是 counter、42、45。
  solid(V1.e, V1.p, [[T('w41', 'return') + 0.75, T('w42') + 0.2]]);
  solid(V2.e, V2.p, [[T('w42') + 2.35, T('w43') - 0.3]]);
  solid(PR.e, PR.p, [[passToPrint + 3.32, T('w44') + 1.35]]);
  // 写回：state.value ← 42。第二次调用写回时，同一块里的 42 原地变成 45（同一张表连着更新两次）；
  // 原来这一行到 w42 结束还写着 42，旁白已经在说 45
  const wb = evaluation('w41','w43', [
    [0.48, 'state.value','sheet',296], [1.33,'←',null,108], [1.8,'42','navy',200],
  ]);
  keyed(wb[2].v).at(T('w42') + 1.0, { html: '45' });
  pulse(wb[2].el, T('w42') + 1.0, 1.1, 0.5);
  evaluation('w47','w49', [
    [0.24,'resume','sheet',230], [1.18,'→',null,98], [1.85,'协程','cobalt',210],
    [3.32,'→',null,102], [4.54,'yield','navy',230],
  ]);
  fadePhase(5, T('w45') - 0.4);

  /* ⑦ 协程（w45–w55） */
  const resumeBox = mk(world, 1360, 185, 185, 76, 'resume', { border: INK, color: INK });
  const jumpMark = box(world, 1200, 200, 128, 46, 'setjmp', { border: RED, color: INK, size: 28 });
  const coMain = card(world, 1200, 300, 284, 128, '主线程');
  const coThread = card(world, 1510, 300, 290, 128, '协程');
  const mainSlots = ['fn', 'st', 'co'].map((nm, i) => {
    const e = put(coMain, 14 + i * 86, 62, 78, 46, nm);
    e.style.fontSize = '28px';
    return e;
  });
  const coSlots = [0].map(() => {
    const e = put(coThread, 24, 60, 146, 52, '—');
    e.style.fontSize = '30px';
    return e;
  });
  keyed(coSlots[0].querySelector('span'))
    .at(T('w48') + 0.4, { html: '45' })
    .at(T('w53', '46'), { html: '46' })   // r11：槽位原先在「调用 next value 1」时就显示 46，早了 3.2 秒
    .at(T('w54') + 0.4, { html: '—' });
  const globCard = card(world, 1200, 468, 284, 62, '全局表');
  const gcCard = card(world, 1510, 468, 290, 62, '回收器', { border: INK, color: INK });
  P[6].push(resumeBox.e, jumpMark, coMain, coThread, ...mainSlots, ...coSlots, globCard, gcCard);
  fadeIn(resumeBox.e, T('w47') + 0.3, { d: 0.4 });
  fadeIn(coMain, T('w45') + 0.2, { d: 0.4 });
  fadeIn(coThread, T('w45') + 0.6, { d: 0.4 });
  sfx('pop', T('w45') + 0.2, { g: 0.5 });            // 多出一条执行流（协程）
  mainSlots.forEach((c, i) => fadeIn(c, T('w45') + 1.0 + i * 0.15, { d: 0.3 }));
  coSlots.forEach((c, i) => fadeIn(c, T('w45') + 1.5 + i * 0.15, { d: 0.3 }));
  pulse(coMain, T('w45') + 2.2, 1.05, 0.6);
  pulse(coThread, T('w45') + 3.4, 1.05, 0.6);
  fadeIn(globCard, T('w46') + 0.2, { d: 0.4 });
  fadeIn(gcCard, T('w46') + 0.6, { d: 0.4 });
  P[6].push(link(1342, 428, 1342, 468, 'navy', T('w46') + 1.0, { d: 0.45 }));
  P[6].push(link(1655, 428, 1655, 468, 'navy', T('w46') + 1.3, { d: 0.45 }));
  const resArrow1 = link(1470, 261, 1590, 300, 'red', T('w47') + 0.8, { d: 0.5 });
  P[6].push(resArrow1);
  sfx('tick', T('w47') + 0.8, { g: 0.28, p: 0.35 });
  fadeIn(jumpMark, T('w47') + 1.4, { d: 0.3 });
  pulse(resumeBox.e, T('w47') + 1.8, 1.1, 0.6);
  pulse(coThread, T('w47') + 3.2, 1.06, 0.6);
  const suspLab = mono(world, 1606, 204, 'suspended', { size: 28, color: INK });
  P[6].push(suspLab);
  pulse(coSlots[0], T('w48') + 1.6, 1.12, 0.6);
  pulse(coThread, T('w48') + 2.8, 1.06, 0.6);
  to(resArrow1, T('w49') + 0.1, { autoAlpha: 0, duration: 0.25 });
  const yieldArrow = link(1555, 300, 1440, 261, 'red', T('w49') + 0.3, { d: 0.5, bend: -22 });
  P[6].push(yieldArrow);
  sfx('blip', T('w49') + 0.3, { g: 0.25, p: 0.2 });
  pulse(resumeBox.e, T('w49') + 2.0, 1.1, 0.6);
  const cFrames = ['resume', 'yield'].map((nm, i) => box(world, 1570 + i * 122, 200, 114 - i * 8, 46, nm, { border: RULE, color: DIM, size: 28 }));
  P[6].push(...cFrames);
  cFrames.forEach((c, i) => fadeIn(c, T('w50') + 0.2 + i * 0.18, { d: 0.3 }));
  cFrames.forEach((c, i) => to(c, T('w50') + 2.8 - i * 0.18, { autoAlpha: 0, duration: 0.3 }));
  pulse(coThread, T('w50') + 2.2, 1.06, 0.6);
  fadeIn(suspLab, T('w51') + 0.5, { d: 0.35 });
  pulse(suspLab, T('w51') + 1.8, 1.1, 0.6);
  pulse(coThread, T('w51') + 3.0, 1.06, 0.6);
  to(yieldArrow, T('w52') + 0.1, { autoAlpha: 0, duration: 0.25 });
  to(suspLab, T('w52'), { autoAlpha: 0, duration: 0.3 });
  P[6].push(link(1470, 261, 1590, 300, 'red', T('w52') + 0.3, { d: 0.5 }));
  pulse(resumeBox.e, T('w52') + 1.6, 1.1, 0.6);
  pulse(coSlots[0], T('w53', '46'), 1.12, 0.6);
  pulse(coThread, T('w53') + 2.8, 1.06, 0.6);
  const deadLab = mono(world, 1606, 204, 'dead', { size: 28, color: INK });
  P[6].push(deadLab);
  // 第二次恢复后已不再挂起，返回后才显示 dead（T06–T07、P53）。
  fadeIn(deadLab, T('w54') + 0.7, { d: 0.3 });
  pulse(deadLab, T('w55') + 1.2, 1.1, 0.6);
  pulse(coThread, T('w55') + 2.6, 1.06, 0.6);
  const C1 = { e: resumeBox.e, p: [{ el: resumeBox.e.querySelector('span'), base: INK }] };
  const C2 = { e: coMain, p: [{ el: coMain.firstChild, base: NAVY }] };
  const C3 = { e: coThread, p: [{ el: coThread.firstChild, base: NAVY }] };
  const C4 = { e: globCard, p: [{ el: globCard.firstChild, base: NAVY }] };
  const C5 = { e: gcCard, p: [{ el: gcCard.firstChild, base: INK }] };
  const C6 = { e: coSlots[0], p: [{ el: coSlots[0].querySelector('span'), base: NAVY }] };
  // 主线程那张卡、协程那张卡、resume、协程栈顶值槽：谁正在被讲，谁就实心
  seq([C2, C3, C4, C5, C1, C3, C1, C3, C6, C1, C3, C1, C3, C1, C3, C1, C3, C1, C3, C6, C1, C2, C3, C2, C3, C1],
    [T('w45') + 0.6, T('w45') + 3.0, T('w46') + 0.9, T('w46') + 1.6, T('w47') + 0.9, T('w48') + 0.1,
     T('w48') + 1.2, T('w48') + 1.8, T('w48') + 3.0, T('w49') + 0.3, T('w49') + 1.4, T('w49') + 2.6,
     T('w50') + 0.4, T('w50') + 1.6, T('w50') + 3.2, T('w51') + 1.0, T('w51') + 2.4, T('w52') + 0.8,
     T('w53') + 0.4, T('w53', '46'), T('w54') + 0.5, T('w54') + 1.6, T('w55') + 0.3, T('w55') + 1.4,
     T('w55') + 2.4, T('w55') + 3.4],
    T('w56') - 0.5);
  fadePhase(6, T('w56') - 0.4);

  /* ⑧ 保护调用与错误（w56–w59） */
  const pcallBox = mk(world, 1360, 196, 240, 78, 'pcall', { border: INK, color: INK });
  const pcallMark = box(world, 1200, 212, 128, 46, 'setjmp', { border: RED, color: INK, size: 28 });
  const errCell = mk(world, 1330, 386, 300, 82, 'counter-error', {});
  const cFrames2 = ['pcall', 'error'].map((nm, i) => box(world, 1350 + i * 124, 300, 108, 48, nm, { border: RULE, color: DIM, size: 28 }));
  P[7].push(pcallBox.e, pcallMark, errCell.e, ...cFrames2);
  fadeIn(pcallBox.e, T('w56') + 0.3, { d: 0.4 });
  fadeIn(pcallMark, T('w56') + 0.9, { d: 0.3 });
  cFrames2.forEach((c, i) => fadeIn(c, T('w56') + 1.2 + i * 0.15, { d: 0.3 }));
  fadeIn(errCell.e, T('w57') + 0.3, { d: 0.35 });
  // 跳转路径绕开中间的两个 C 帧，落到 pcall 留下的 setjmp 位置。
  const jumpBack = path(ov, 'M1330,427 H1264 V258', 'red', { w: 3 });
  wireIn(jumpBack, T('w57') + 0.8, 0.6);
  P[7].push(jumpBack);
  cFrames2.forEach((c, i) => to(c, T('w58') + 0.2 + i * 0.15, { autoAlpha: 0, duration: 0.3 }));
  P[7].push(link(1328, 235, 1360, 235, 'red', T('w58') + 0.7, { d: 0.45 }));
  pulse(pcallBox.e, T('w58') + 1.8, 1.1, 0.6);
  pulse(pcallBox.e, T('w59') + 1.4, 1.1, 0.6);
  const D1 = { e: pcallBox.e, p: [{ el: pcallBox.e.querySelector('span'), base: INK }] };
  const D2 = { e: errCell.e, p: [{ el: errCell.e.querySelector('span'), base: NAVY }] };
  seq([D1, D2, D1, D2],
    [T('w56') + 0.6, T('w57') + 0.6, T('w58') + 0.6, T('w59') + 0.6],
    T('w60') - 0.5);
  fadePhase(7, T('w60') - 0.4);

  /* ⑨ 回收器的链表与 lua_close（w60–w63） */
  // 先看到各个对象，接入回收链时才由空心变为实心。
  // 圆盘 120px、间隔 30px：链上的每一节等它右边那个对象落位后才描出来。r9 三截短线在 w60 开头就先出现，
  // 悬在还没有对象的空白里，像三个杂点；圆盘也只隔 5–10px，几乎贴在一起。
  const CHX = [1206, 1358, 1510, 1662], CHD = 124, CHY = 223;
  const chainObjs = [['表', CHX[0], 28], ['闭包', CHX[1], 28], ['字符串', CHX[2], 26], ['协程', CHX[3], 28]].map(([n, x, sz]) => obj(world, x, CHY, CHD, n, { cls: 'hollow', size: sz }));
  P[8].push(...chainObjs);
  const chainLinks = [0, 1, 2].map((i) => path(ov, 'M' + (CHX[i] + CHD) + ',' + (CHY + CHD / 2) + ' H' + CHX[i + 1], 'ink', { w: 3, arrow: false }));
  P[8].push(...chainLinks);
  chainObjs.forEach((o, i) => {
    show(o, T('w60') + 0.4 + i * 0.78, { y: 36, d: 0.68 });
    if (i) draw(chainLinks[i - 1], T('w60') + 0.4 + i * 0.78 + 0.45, 0.25);
    solid(o, [{ el: o.firstChild, base: NAVY }], [[T('w60') + 1.54 + i * 0.96, T('w62') + 0.95 + i * 0.55]]);
  });
  const closeLab = mono(world, 1380, 400, 'lua_close', { size: 30, color: INK });
  const closeNote = lab(world, 1560, 402, '关掉状态', { size: 28 });
  P[8].push(closeLab, closeNote);
  fadeIn(closeLab, T('w62') + 0.3, { d: 0.35 });
  fadeIn(closeNote, T('w62') + 0.6, { d: 0.35 });
  chainObjs.forEach((o, i) => to(o, T('w62') + 1.1 + i * 0.55, { autoAlpha: 0, duration: 0.35 }));
  // 链从左往右拆：一个对象释放时，接在它右边的那一节一起退
  chainLinks.forEach((l, i) => to(l, T('w62') + 1.1 + i * 0.55, { autoAlpha: 0, duration: 0.35 }));
  to(closeLab, T('w63') - 0.6, { autoAlpha: 0, duration: 0.4 });
  to(closeNote, T('w63') - 0.6, { autoAlpha: 0, duration: 0.4 });

  /* ── ③ 收尾：一排从左到右的路径标签（w63）── */
  const PATH = [['lua.c'], ['lzio.c', 'llex.c'], ['lparser.c', 'lcode.c'], ['lvm.c'], ['ltable.c'], ['ltm.c'], ['lcorolib.c', 'ldo.c'], ['lgc.c', 'lstate.c']];
  const pathTags = [];
  let px0 = 120;          // 收进安全区左界：整排标签从 x=120 起，最右一个到 1477
  PATH.forEach((grp) => {
    const wmax = Math.max(...grp.map((s) => s.length)) * 16.8 + 30;
    const e = h('div', 'abs', world); px(e, px0, 866, wmax, 78);
    css(e, { border: '2px solid ' + RULE, background: PAGE, opacity: '0', display: 'grid', placeItems: 'center' });
    const sp = h('span', 'v', e, grp.map(esc).join('<br>'));
    sp.style.cssText = 'position:relative;display:block;text-align:center;font:500 28px/1.2 ' + MONO + ';color:' + DIM;
    pathTags.push({ e, sp, x: px0, w: wmax });
    px0 += wmax + 30;
  });
  const pathArrows = [];
  for (let i = 0; i < pathTags.length - 1; i++) {
    const a = pathTags[i], b = pathTags[i + 1];
    pathArrows.push(path(ov, 'M' + (a.x + a.w + 6) + ',905 L' + (b.x - 6) + ',905', 'ink', { w: 2.5 }));
  }
  // 一组一组点亮：灰框灰字 → 深框深字压在淡紫底上（同左栏高亮用的同一个紫）
  pathTags.forEach((p, i) => {
    const t = T('w63') + 0.25 + i * 0.42;
    to(p.e, t, { opacity: 1, duration: 0.25 });
    to(p.e, t + 0.25, { backgroundColor: HL, borderColor: NAVY, duration: 0.25 });
    fromTo(p.sp, t + 0.25, { color: DIM }, { color: NAVY, duration: 0.25 });   /* 起点写死成 DIM：to() 会在初始化时读上一帧的内联色，读到的是 dimPass 给灰字的补偿色，倒放回到起点时颜色就与正放不同 */
    sfx('tick', t, { g: 0.3 });
  });
  pathArrows.forEach((a, i) => fromTo(a, T('w63') + 0.5 + i * 0.42, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, immediateRender: true }));

  /* ── 术语注解（第一次出现的地方）── */
  const glossAt = (id, term, text, from = T(id) + 0.1, until = Tend(id) - 0.15) => {
    // 注解放在右栏底下的空带（终端之下）：右栏中段被机制图与终端占满，
    // 固定在 y=508 会同时贴住「$」「value」「26」「全局表」等字与框
    const g = gloss(world, { x: 1200, y: 840, w: 600, term, text });
    fadeIn(g, from, { d: 0.35 });
    to(g, until, { autoAlpha: 0, duration: 0.45, ease: 'power1.in' });
    return g;
  };
  glossAt('w5', '分代回收', '侧重回收新对象');
  // 「字符串表」这个标题在 w11 就上了屏：注解跟着标题出现，原来只留 2.2 秒，读不完（F04、F31）
  glossAt('w12', '字符串表', '复用短串', T('w11') + 0.6, Tend('w12') + 0.4);
  // 「原型」一句只有 1.9 秒：注解延到下一句开头，留够 3 秒
  glossAt('w15', '原型', '函数的编译结果', T('w15') + 0.1, Tend('w15') + 1.3);
  glossAt('w24', '调用帧', '栈上的调用记录');
  glossAt('w47', '跳转点', 'longjmp 跳回的 C 栈位置');

  /* ── 当前源文件（左上角）── */
  const HUD = [
    [T('w4'), 'lua.c'], [T('w8', 'L zio'), 'lzio.c'], [T('w8', 'L lex'), 'llex.c'],
    [T('w13', 'L parser'), 'lparser.c'], [T('w13', 'L code'), 'lcode.c'], [T('w19'), 'lapi.c'],
    [T('w22', 'lua V execute'), 'lvm.c'], [T('w25'), 'ltable.c'], [T('w27'), 'lfunc.c'],
    [T('w32'), 'ltable.c'], [T('w36'), 'ltm.c'], [T('w38'), 'lvm.c'], [T('w43'), 'lbaselib.c'],
    [T('w45', 'coroutine 点 create'), 'lcorolib.c'], [T('w45', 'lua state'), 'lstate.c'],
    [T('w56', 'P call'), 'lbaselib.c'], [T('w58'), 'ldo.c'], [T('w61'), 'lgc.c'], [T('w62'), 'lstate.c'],
  ];
  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));

  world.appendChild(ov);
});
