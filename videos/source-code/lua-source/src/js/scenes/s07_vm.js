// vm：解释循环。同一句 s + n，Lua 5.5.1 得整数 11，5.3 得浮点数 11.0；分歧出在 lvm.c 的 luaV_execute。
// 主画面：一条指令的工作台 —— 左边一列真实指令（红 pc 标记指着下一条要执行的），下面一排寄存器，
//          右边是处理代码区（luaV_execute 的头、跳转表与 switch、ADD 的两条快路、MMBIN、
//          字符串库的 __add、GETFIELD 的快路与通用处理）。
// 「此刻正在讲」一律是实心深蓝底 + 白字：代码块里正讲的那一行、正在讲的值格、指令列里 pc 指着的那一条。
// 事实：FACTS F15、F16、F18、F33、P16–P21、Q04、Q16、Q19；lvm.c / ljumptab.h / ltm.c / lstrlib.c 原文；
//       DATA.chapters.vm 的程序、真实回显与 luac 指令列表。
scene('vm', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const V = DATA.chapters.vm;
  const R53 = V.runs[0].out, R55 = V.runs[2].out;      // 5.3.6 与 5.5.1 的真实回显
  const LIST = V.runs[3].listing[0].code;               // luac -l 列出的主函数指令
  const PAGE = '#FFFFFF', HL = '#D0D0FF';

  // 本场景样式：只作用于指令列的淡紫 + 深蓝左轨高亮，不覆写全局 .code / .ln 样式
  const st = document.createElement('style');
  st.textContent = '.vm7 .ins-row{padding:0 10px 0 14px;box-sizing:border-box}' +
    '.vm7 .ins-row > .bar{background:var(--hl-code);border-left:8px solid var(--navy);box-sizing:border-box}' +
    '.vm7 .ins-row.hlon span{color:var(--navy) !important;font-weight:700}';
  document.head.appendChild(st);
  world.classList.add('vm7');

  // 给值格加纯平涂斜二测 3D 顶面与右侧面（正面留给元素自身底色与高亮条，零阴影零渐变）
  const add3d = (el, w, hh, d = 10, theme = 'sheet', sw = 1.6) => {
    const sv = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, el);
    el.insertBefore(sv, el.firstChild);
    const bx = obox(sv, 0, 0, w, hh, d, theme, { sw });
    bx.frontEl.style.display = 'none';
    el._box3d = bx;
    return bx;
  };

  // ── 透明度按 t 直接算：同一属性上不叠补间，正放倒放一致 ──
  const OP = new Map();
  const op = (el, t, a, d = 0.34) => {
    if (!OP.has(el)) OP.set(el, []);
    const arr = OP.get(el);
    arr.push({ t, a, d });
    arr.sort((x, y) => x.t - y.t);
  };
  F((t) => {
    for (const [el, ks] of OP) {
      let cur = 1, prev = 1;
      for (const k of ks) {
        if (t < k.t) break;
        const u = clamp((t - k.t) / (k.d || 0.34));
        cur = prev + (k.a - prev) * (1 - (1 - u) * (1 - u));
        prev = k.a;
      }
      el.style.opacity = cur.toFixed(3);
    }
  });
  // 值格底色：亮起与退回都按 t 算（讲过的一格留浅紫）
  const LITE = new Map();
  const lite = (els, t0, t1 = Infinity, o = {}) => {
    for (const e of [].concat(els)) { if (!LITE.has(e)) LITE.set(e, []); LITE.get(e).push({ t0, t1, d: o.d || 0.25, out: o.out || 0.35 }); }
  };
  F((t) => {
    for (const [e, ivs] of LITE) {
      let k = 0;
      for (const v of ivs) {
        if (t <= v.t0) continue;
        const a = Math.min(1, (t - v.t0) / v.d), b = v.t1 === Infinity || t <= v.t1 ? 1 : Math.max(0, 1 - (t - v.t1) / v.out);
        k = Math.max(k, Math.min(1 - (1 - a) * (1 - a), b * b));
      }
      e.style.backgroundColor = k <= 0 ? PAGE : k >= 1 ? HL : 'rgb(' + Math.round(255 - 47 * k) + ',' + Math.round(255 - 47 * k) + ',255)';
      e._liteK = k;
      if (e._box3d) {
        const th = e._hlon ? 'navy' : (k > 0.5 ? 'lav' : 'sheet');
        if (e._th3d !== th) { e._th3d = th; e._box3d.setTheme(th); }
      }
    }
  });
  // 「正在讲的那一项」：小标签整行变蓝加粗
  const cur = (el, t0, t1) => {
    to(el, t0, { color: NAVY, fontWeight: 700, duration: 0.2, ease: 'power1.out' });
    if (t1 != null) to(el, t1, { color: INK, fontWeight: 400, duration: 0.25, ease: 'power1.in' });
  };
  const mono = (x, y, html, size, cls = '') => { const e = txt(world, x, y, html, 'mono ' + cls); e.style.fontSize = size + 'px'; e.style.lineHeight = '1.25'; return e; };
  // 要垫深蓝带的文字行：文字得包在定位的 span 里。.bar 是定位元素，会画在宿主自己的普通文字之上，
  // 直接写在宿主里的字会被带子盖掉（元素级扫描看不到这种遮挡，所以另写了 bartext.js 探针）
  const monoS = (x, y, html, size, cls = '') => { const e = mono(x, y, '', size, cls); const sp = h('span', '', e, html); sp.style.position = 'relative'; return e; };
  const cblk = (x, y, w, lines) => code(world, { x, y, w, lines, kind: 'c', size: 28 });
  // 累计不透明度（自己与祖先相乘）：宿主还没实起来时不能亮带
  const effOp = (el) => {
    let o = 1;
    for (let n = el; n && n.id !== 'stage'; n = n.parentElement) {
      const v = parseFloat(n.style.opacity);
      if (!isNaN(v)) o *= v;
    }
    return o;
  };
  /* 高亮窗的规矩：一段至少亮 0.45 秒；同一元素的下一段，要么接着上一段，要么隔 0.6 秒以上。
     挨得太近，条会灭一下又亮起来；亮得太短，条只亮一两帧 —— 两样都看着像闪。
     窗口在登记时就理顺，画面仍然只由 t 决定。 */
  const fixWin = (ws) => {
    const v = ws.map((w) => [w[0], w[1] == null ? Infinity : w[1]]).filter((w) => w[1] > w[0]).sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const w of v) {
      const p = out[out.length - 1];
      if (p && w[0] - p[1] < 0.6) { if (w[1] > p[1]) p[1] = w[1]; }
      else out.push([w[0], w[1]]);
    }
    for (const p of out) if (p[1] - p[0] < 0.45) p[1] = p[0] + 0.45;
    ws.length = 0;
    for (const p of out) ws.push(p);
    return ws;
  };
  // 深蓝带：此刻正在讲的那一行 / 那一格。
  // 带与文字同帧切换：带一出现文字立刻转白，带一退文字立刻转回深蓝。
  // 带自己淡入淡出的半路会出现「白字压半透明深蓝」（对比度 2~4:1）或「深蓝字压正在退的深蓝带」（同色压同色），两种都不合格。
  // 宿主累计不透明度不到 BARGATE 时先不亮带：那时底色还压不住字（条必须实心）。
  // 同一行先后被讲到多次：所有时段取并集（否则后一次登记会盖掉前一次，那一段就没有高亮）
  const BANDW = new Map();
  const band = (el, t0, t1) => {
    if (!el._bar) { el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild); }
    if (!BANDW.has(el)) {
      BANDW.set(el, []);
      const b = el._bar;
      F((t) => {
        let w = false, a = 0, c = 0;
        for (const [x, y] of BANDW.get(el)) if (t >= x && t < y) { w = true; a = x; c = y; break; }
        const on = w && effOp(el) >= BARGATE;
        if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
        if (el._box3d) {
          const th = on ? 'navy' : ((el._liteK || 0) > 0.5 ? 'lav' : 'sheet');
          if (el._th3d !== th) { el._th3d = th; el._box3d.setTheme(th); }
        }
        const o = on ? '1' : '0';
        if (b.style.opacity !== o) b.style.opacity = o;
        if (on) softenCode(b, t, a, c);
      });
    }
    BANDW.get(el).push([t0, t1 === undefined ? Infinity : t1]);
    fixWin(BANDW.get(el));
    return el;
  };
  // 代码块换段：旧块先往左挪一点淡出，退干净之后新块才淡进来 ——
  // 同一时刻右栏只有一块代码，两段代码不会互相压字；两段之间错开 0.30 秒。
  const SLIDE = [];
  F((t) => {
    for (const s of SLIDE) {
      const u = clamp((t - s.t0) / s.d);
      s.el.style.transform = 'translateX(' + ((u * u * (3 - 2 * u)) * s.dx).toFixed(1) + 'px)';
    }
  });
  const blockIn = (el, t) => { op(el, 0, 0); op(el, t - 0.02, 1, 0.30); };
  const blockOut = (el, t) => { op(el, t - 0.32, 0, 0.30); SLIDE.push({ el, t0: t - 0.32, d: 0.30, dx: -14 }); };
  // 值格：方格 + 斜二测 3D 体块 = 一个值格（TValue）。文字放在定位的 span 里，高亮条才垫得住。
  const vcell = (x, y, w, hh, val, type, name) => {
    const e = h('div', 'abs', world);
    // 三行（值 / 类型 / 名字）共 114px（行高 38px）：字装得进牌里，名字那行不再被牌子的下边框横切
    css(e, { left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', border: '2px solid var(--navy)', background: PAGE, textAlign: 'center', boxSizing: 'border-box', paddingTop: Math.max(3, Math.round((hh - 114) / 2)) + 'px', font: '500 38px/1 "Mono","Sans SC"', color: 'var(--navy)' });
    add3d(e, w, hh, 10, 'sheet');
    const sp = h('span', '', e);
    sp.style.position = 'relative';
    // 空的格子只放一行够大、够深的编号标签（值与类型两行留白时，扫描会把这一行当成整格文字来量字号与对比度）
    const face = (v, ty) => (v === '' && ty === '')
      ? '<span style="font-size:30px;color:var(--dim)">' + esc(name) + '</span>'
      : '<span style="font-size:38px">' + esc(v) + '</span><br><span style="font-size:28px;color:var(--dim)">' + esc(ty) + '</span><br><span style="font-size:28px;color:var(--dim)">' + esc(name) + '</span>';
    sp.innerHTML = face(val, type);
    return { el: e, txt: sp, set: (t, v, ty) => keyed(sp).at(t, { html: face(v, ty) }) };
  };

  // ═══ 引子：同一个 s + n，不同版本结果不同（r1–r5）═══
  const IN = [];
  const add = (e, t, a = 1, d = 0.34) => { op(e, 0, 0); op(e, t, a, d); IN.push(e); return e; };
  const tIn = T('r1');
  add(txt(world, 120, 190, V.file, 'lab ink'), tIn, 1, 0.3);
  const src = code(world, { x: 120, y: 232, w: 830, lines: V.src.slice(1).map((t) => [null, t]), kind: 'lua', size: 30, ln: false });
  op(src.el, 0, 0); op(src.el, tIn, 1, 0.45); IN.push(src.el);
  sfx('whoosh', tIn, { g: 0.4 });

  // 寄存器里的两个值：方格 = 值格
  const cellS = vcell(120, 530, 270, 150, '"10"', 'string', '0  s');
  const cellN = vcell(420, 530, 270, 150, '1', 'integer', '1  n');
  IN.push(cellS.el, cellN.el);
  // 章节卡盖着的时候先把值格画好：卡片退场时它就露出来
  band(cellS.el, tIn - 0.7, tIn + 1.6);
  op(cellS.txt, 0, 0); op(cellS.txt, tIn, 1, 0.25);
  op(cellN.el, 0, 0); op(cellN.el, tIn + 1.6, 1, 0.3);
  op(cellN.txt, 0, 0); op(cellN.txt, tIn + 1.6, 1, 0.25);
  lite(cellS.el, tIn + 1.6);

  // 对照板：表达式 × 版本 → 结果（数字与报错都是真实回显）
  const lab1 = add(mono(1010, 350, 's + n', 34, 'ink'), tIn, 1, 0.3);
  const h55 = add(mono(1300, 246, 'Lua 5.5.1', 30, 'ink'), T('r2'), 1, 0.3);
  const h53 = add(mono(1580, 246, 'Lua 5.3.6', 30, 'ink'), T('r3'), 1, 0.3);
  const cellA = vcell(1300, 300, 240, 150, '11', 'integer', 'Lua 5.5.1');
  const cellB = vcell(1580, 300, 220, 150, '11.0', 'float', 'Lua 5.3.6');
  IN.push(cellA.el, cellB.el);
  const lab2 = add(mono(1010, 570, '"3.0" + n', 34, 'ink'), T('r4'), 1, 0.3);
  const cellC = vcell(1300, 520, 240, 150, '4.0', 'float', 'Lua 5.5.1');
  const cellD = vcell(1580, 520, 220, 150, '4.0', 'float', 'Lua 5.3.6');
  IN.push(cellC.el, cellD.el);
  for (const c of [cellA, cellB, cellC, cellD]) { op(c.el, 0, 0); op(c.txt, 0, 0); }
  op(cellA.el, T('r2'), 1, 0.3); op(cellA.txt, T('r2'), 1, 0.25);
  op(cellB.el, T('r3'), 1, 0.3); op(cellB.txt, T('r3'), 1, 0.25);
  op(cellC.el, T('r4'), 1, 0.3); op(cellC.txt, T('r4'), 1, 0.25);
  op(cellD.el, T('r4') + 1.7, 1, 0.3); op(cellD.txt, T('r4') + 1.7, 1, 0.25);
  // 讲结果时，源码里没在讲的那几行退淡
  // r5：空表加 n → 报错
  const errDisc = add(disc(world, { x: 120, y: 700, d: 110, text: '{}', cls: 'hollow' }), T('r5'), 1, 0.3);
  const errLab = add(mono(120, 830, '{} + n', 34, 'ink'), T('r5'), 1, 0.3);
  const errTxt = add(monoS(270, 726, esc(R55[2].replace(/\t/g, '  ')), 28, 'ink'), T('r5'), 1, 0.3);
  const errCn = add(monoS(270, 776, '表不能做算术', 28, 'ink'), T('r5') + 3.4, 1, 0.3);
  const errArrow = wire(ov, [236, 752], [266, 752], { color: 'ink', w: 3 });
  op(errArrow, 0, 0); op(errArrow, T('r5'), 1, 0.3);
  sfx('pop', T('r2'), { g: 0.4 }); sfx('pop', T('r3'), { g: 0.4 });
  sfx('pop', T('r4'), { g: 0.4 }); sfx('error', T('r5'), { g: 0.5 });

  // 讲结果时，深蓝带在源码行、值格之间走
  band(src.rows[0], tIn, tIn + 1.6);
  band(cellN.el, tIn + 1.6, T('r2'));
  band(cellA.el, T('r2'), T('r2') + 1.7);
  band(src.rows[1], T('r2') + 1.7, T('r3'));
  band(cellB.el, T('r3'), T('r3') + 1.7);
  band(src.rows[2], T('r3') + 1.7, T('r3') + 3.4);
  band(cellB.el, T('r3') + 3.4, T('r4'));
  band(src.rows[3], T('r4'), T('r4') + 1.7);
  band(cellC.el, T('r4') + 1.7, T('r4') + 3.4);
  band(src.rows[4], T('r4') + 3.4, T('r5') + 1.9);
  band(errTxt, T('r5') + 1.9, T('r5') + 3.7);
  band(errCn, T('r5') + 3.7, T('r5') + 5.0);       // 「表不能做算术」说出来时带子才移过去（原先与这行字同时出现，之后 2.7 秒不动）
  lite(cellA.el, T('r2') + 1.7); lite(cellB.el, T('r4')); lite(cellC.el, T('r5')); lite(cellD.el, T('r5'));

  // r6「分歧，」：先把分歧本身指出来 —— 同一个 s + n 的两个结果 11 与 11.0 一起亮；
  // 「出在执行指令的那段代码里」时引子才退场，指令列随之出现（原先一开口就退场，之后 3.5 秒只有几行小字在淡入）
  const tOut = T('r6') + 0.9;
  band(cellA.el, T('r6') - 0.15, tOut);
  band(cellB.el, T('r6') - 0.15, tOut);
  IN.forEach((e) => { if (e !== cellS.el && e !== cellN.el) op(e, tOut, 0, 0.4); });
  op(errArrow, tOut, 0, 0.3);

  // ═══ 主画面：一条指令的工作台（r6 起常驻到结尾）═══
  // 左侧 fIns 留出专属 pc 轨道（x=126..186），指令列从 IPX=192 起，右侧留出 skipArc 通道（x=720..744）
  const IPX = 192, IY = 248, IRH = 50;                    // 指令列
  const CBX = 774, CBW = 1018;                            // 右侧代码块（28px 宽容 4 位行号徽标 + 51 字符行，不碰右框）
  const tW = tOut + 0.3;
  const fIns = frame(world, { x: 120, y: 190, w: 632, h: 480, cls: 'soft' });
  const fRight = frame(world, { x: 764, y: 190, w: 1036, h: 480, cls: 'soft' });
  op(fIns, 0, 0); op(fIns, tW, 1, 0.4);
  op(fRight, 0, 0); op(fRight, T('r7') - 0.35, 1, 0.35);     // 右栏的框和 luaV_execute 一起出现，不先摆一个空框

  // ── 左：真实的指令列表（取自 luac -l 的 listing）──
  const insRows = [];
  LIST.filter((c) => c.pc >= 2 && c.pc <= 9).forEach((c, i) => {
    const e = txt(world, IPX, IY + i * IRH, '', 'mono navy ins-row');
    e.style.fontSize = '28px';
    e.style.lineHeight = '36px';
    e.style.width = '526px';                                   // 右缘 718，给右侧 skipArc 留足净空
    const sp = h('span', '', e, c.pc + ' ' + c.op.padEnd(9) + c.args + (c.cmt ? ' ; ' + c.cmt : ''));
    sp.style.position = 'relative';
    op(e, 0, 0); op(e, tW + i * 0.24, 1, 0.3);           // 指令一条条列出来
    insRows.push(e);
  });
  const IN_ADD = 2, IN_MMBIN = 3, IN_PC6 = 4, IN_GF = 7;

  // ── pc 标记：专属左侧轨道（x=128..185），垂直精确对齐当前行 i，红三角用 SVG 绘制 ──
  const pcLab = mono(128, IY, 'pc', 28, 'ink b');
  pcLab.style.lineHeight = '36px';
  op(pcLab, 0, 0); op(pcLab, T('r10'), 1, 0.3);
  const pcTri = svg('path', { d: 'M170,257 L185,266 L170,275 Z', fill: RED }, ov);
  op(pcTri, 0, 0); op(pcTri, T('r10'), 1, 0.3);
  // P18：vmfetch 取出 pc 处的指令并让 pc 前移。所以红色的 pc 永远指着「下一条」，
  // 指令列里的淡紫带标的是「已经取出、正在执行」的那一条（i）。
  //   r11「pc 往前一格」：LOADK 取出，pc → LOADI；r13「取下一条」：LOADI 取出，pc → ADD；
  //   r14 之前 ADD 取出，pc → MMBIN（之后讲的分派、寄存器、快路都是在执行这条 ADD）；
  //   r27「pc 再往前一格」：快路的 pc++，pc 从 MMBIN 再走一格到 6 —— 真的只走一格。
  //   r31 字符串走不通、执行落进 MMBIN：取出 MMBIN 之后 pc 同样停在 6，所以 pc 不动，带子移到 MMBIN。
  //   r41 换成另一条指令 GETFIELD 作例子（它的下一条不在这张表里），pc 退场。
  const tFetchLoadI = T('r13') + 1.85, tFetchAdd = T('r14') - 0.15;
  const PCKEY = [
    [T('r10'), 0],
    [T('r11') + 1.2, 1],
    [tFetchLoadI + 0.05, 2],
    [tFetchAdd + 0.05, IN_MMBIN],
    [T('r27') + 0.45, IN_PC6],
  ];
  F((t) => {
    let i = 0;
    for (const [tt, k] of PCKEY) { if (t >= tt) i = k; else break; }
    const rowTop = IY + i * IRH;
    const cy = rowTop + 18;
    pcLab.style.top = rowTop + 'px';
    pcTri.setAttribute('d', 'M170,' + (cy - 9) + ' L185,' + cy + ' L170,' + (cy + 9) + ' Z');
  });
  op(pcLab, T('r41'), 0, 0.3); op(pcTri, T('r41'), 0, 0.3);
  // 指令列里的带子：r10 先指出 pc 指着的 LOADK；取出以后它就是正在执行的那一条，带子留在它身上
  band(insRows[0], T('r10') + 2.0, tFetchLoadI);
  band(insRows[1], tFetchLoadI, tFetchAdd);
  // F33。ADD 从 r14 前取出，一直执行到 r31 快路走不通，再落进 MMBIN
  band(insRows[IN_ADD], tFetchAdd, T('r31') + 2.8);
  band(insRows[IN_MMBIN], T('r31') + 2.8, T('r36'));
  band(insRows[IN_ADD], T('r36'), T('r41'));
  band(insRows[IN_GF], T('r41'), T('r44'));
  band(insRows[IN_ADD], T('r44'), Tend('r45'));

  // ── 下：当前函数的寄存器段 ──
  const fReg = frame(world, { x: 250, y: 740, w: 596, h: 152, cls: 'soft' });
  op(fReg, 0, 0); op(fReg, tOut + 0.55, 1, 0.35);     // 值格落过框的上边以后框才出现：不让框线横穿正在下落的值格
  // 程序还没开始执行：寄存器里先只有编号和变量名，值等 LOADK、LOADI 执行完才写进来（r13）
  const regR0 = vcell(272, 762, 170, 120, '', '', '0  s');
  const regR1 = vcell(462, 762, 170, 120, '', '', '1  n');
  const regR2 = vcell(652, 762, 170, 120, '', '', '2  r');
  // F29：引子里的 s、n 两个值格不退场，缩小落进下面的寄存器段，就是 0 号、1 号寄存器（到位时与寄存器格交叉淡变）
  const tLand = tOut + 0.55;                         // 落位前 0.1 秒开始交叉淡变，0.22 秒换完
  fromTo(cellS.el, tOut, { x: 0, y: 0, scale: 1 }, { x: 357 - 255, y: 822 - 605, scale: 0.68, duration: 0.65, ease: 'power2.inOut' });
  fromTo(cellN.el, tOut, { x: 0, y: 0, scale: 1 }, { x: 547 - 555, y: 822 - 605, scale: 0.68, duration: 0.65, ease: 'power2.inOut' });
  op(cellS.el, tLand, 0, 0.22); op(cellN.el, tLand, 0, 0.22);
  op(regR0.el, 0, 0); op(regR0.el, tLand, 1, 0.22); op(regR0.txt, 0, 0); op(regR0.txt, tLand, 1, 0.22);
  op(regR1.el, 0, 0); op(regR1.el, tLand, 1, 0.22); op(regR1.txt, 0, 0); op(regR1.txt, tLand, 1, 0.22);
  sfx('whoosh', tOut, { g: 0.3 });
  op(regR2.el, 0, 0); op(regR2.el, T('r22'), 1, 0.3);
  // r13「处理完」：LOADK 执行完，常量 "10" 写进 0 号寄存器；循环再取出 LOADI，它执行完，整数 1 写进 1 号。
  // 写进去的那一格当场亮一下：值是这一刻由那条指令放进去的
  const tLoadK = T('r13') + 0.05, tLoadI = T('r13') + 2.6;
  regR0.set(tLoadK, '"10"', 'string');
  regR1.set(tLoadI, '1', 'integer');
  band(regR0.el, tLoadK, tLoadK + 1.2);
  band(regR1.el, tLoadI, tLoadI + 0.9);
  sfx('pop', tLoadK, { g: 0.32 }); sfx('pop', tLoadI, { g: 0.28 });
  const baseLab = mono(272, 694, 'base', 30, 'ink');
  const baseArrow = wire(ov, [307, 730], [307, 754], { color: 'navy', w: 3 });
  op(baseLab, 0, 0); op(baseLab, T('r21'), 1, 0.3); op(baseLab, T('r23'), DIMT, 0.3);
  op(baseArrow, 0, 0); op(baseArrow, T('r21'), 1, 0.3); op(baseArrow, T('r23'), DIMT, 0.3);
  const aLab = mono(652, 694, 'A = 2', 30, 'ink');
  const aArrow = wire(ov, [687, 730], [687, 754], { color: 'navy', w: 3 });
  op(aLab, 0, 0); op(aLab, T('r22'), 1, 0.3); op(aLab, T('r23'), DIMT, 0.3);
  op(aArrow, 0, 0); op(aArrow, T('r22'), 1, 0.3); op(aArrow, T('r23'), DIMT, 0.3);
  const regBrk = brk(world, { x: 250, y: 894, w: 596, text: '当前函数的寄存器段', below: true });
  op(regBrk, 0, 0); op(regBrk, T('r20'), 1, 0.3);

  // ═══ 右侧：处理代码区 ═══
  // B1：luaV_execute 的头（r7–r13）；左移留出 32px 外通道给 loopArc，不压任何行号
  const B1 = cblk(796, 216, 996, [
    [1204, 'void luaV_execute (lua_State *L, CallInfo *ci) {'],
    [1218, 'pc = ci->u.l.savedpc;'],
    [1223, 'for (;;) {'],
    [1225, 'vmfetch();'],
    [1238, 'vmdispatch (GET_OPCODE(i)) {'],
  ]);
  blockIn(B1.el, T('r7'));
  op(B1.rows[1], 0, 0); op(B1.rows[1], T('r7') + 2.2, 1, 0.3);
  op(B1.rows[3], 0, 0); op(B1.rows[3], T('r7') + 2.5, 1, 0.3);
  op(B1.rows[4], 0, 0); op(B1.rows[4], T('r12'), 1, 0.3);
  band(B1.rows[0], T('r7'), T('r7') + 2.2);
  band(B1.rows[1], T('r7') + 2.2, T('r8'));
  // 循环：灰虚线从 B1 底外侧绕回左侧通道（x=780，在 B1 左缘 796 之外）指回 rows[2]（for (;;) {）
  const loopArc = path(ov, 'M982,456 L982,492 L780,492 L780,334 L794,334', 'orbit', { w: 2.5, dashed: '8 7' });
  loopArc.dataset.name = '解释循环回边';
  pcTri.dataset.name = '下一条指令';
  // pc 指向具体的指令，右侧演示取指、分派、回到 for 的顺序。
  const loopHead = svg('circle', { cx: 0, cy: 0, r: 7, fill: NAVY }, ov);
  const loopLength = loopArc.getTotalLength();
  const passes = [T('r9'), T('r11'), T('r13'), T('r14')];
  F(t => {
    const i = passes.findIndex((a, i) => t >= a && t < passes[i + 1]);
    if (i < 0) { loopHead.style.opacity = '0'; return; }
    const p = clamp((t - passes[i]) / Math.min(2.1, passes[i + 1] - passes[i]));
    const pt = loopArc.getPointAtLength(loopLength * p);
    loopHead.setAttribute('cx', pt.x);
    loopHead.setAttribute('cy', pt.y);
    loopHead.style.opacity = String(clamp(Math.min(p, 1 - p) * 5));
  });
  op(loopArc, 0, 0); op(loopArc, T('r9'), 1, 0.35);
  // r8：lua.c 的调用链画成三个 C 函数框（黑框 = C 一侧），沿 main → pmain → luaV_execute 一框接一框出现，
  // 深蓝带跟着走，最后落到右栏 luaV_execute 的函数头上。原先是一行 30px 小字上换带，画面几乎看不出在动（r9 静止 3.2 秒）。
  // 框在 y 570..632：上面是 pc 读数牌（r10 起，入场时最低到 548），下面是右栏的底边 670
  const CHY = 570, CHH = 62;
  const chainDef = [['lua.c · main', 796, 270], ['pmain', 1126, 190], ['luaV_execute', 1376, 290]];
  const chainBox = chainDef.map(([s, x, w]) => { const e = cell(world, { x, y: CHY, w, h: CHH, text: s, cls: 'c' }); e.style.fontSize = '30px'; return e; });
  const chainAr = [0, 1].map((k) => wire(ov, [chainDef[k][1] + chainDef[k][2] + 8, CHY + CHH / 2], [chainDef[k + 1][1] - 8, CHY + CHH / 2], { color: 'ink', w: 2.5 }));
  const tCh1 = T('r8') + 1.1, tCh2 = T('r8') + 2.1;
  // r14 的两个分派框也落在这一带：调用链先退干净，两组字不交叉淡变
  [[chainBox[0], T('r8') - 0.05], [chainAr[0], tCh1 - 0.3], [chainBox[1], tCh1 - 0.3], [chainAr[1], tCh2 - 0.3], [chainBox[2], tCh2 - 0.3]]
    .forEach(([e, t]) => { op(e, 0, 0); op(e, t, 1, 0.3); op(e, T('r14') - 0.4, 0, 0.3); });
  sfx('blip', T('r7'), { g: 0.4 }); sfx('blip', T('r8'), { g: 0.4 });
  band(chainBox[0], T('r8') + 0.3, tCh1);
  band(chainBox[1], tCh1, tCh2);
  band(chainBox[2], tCh2, T('r8') + 3.0);
  band(B1.rows[0], T('r8') + 3.0, T('r9'));
  sfx('tick', T('r8') + 1.1, { g: 0.25 }); sfx('tick', T('r8') + 2.1, { g: 0.25 });
  band(B1.rows[2], T('r9'), T('r10'));
  band(B1.rows[1], T('r10'), T('r10') + 2.0);
  band(B1.rows[3], T('r11'), T('r11') + 1.6);
  band(B1.rows[4], T('r12'), T('r13'));
  band(B1.rows[2], T('r13'), T('r13') + 1.8);
  band(B1.rows[3], T('r13') + 1.8, T('r14'));

  // r14–r18：分派的两种接法（左侧「跳转表」框内置 tabCell/tabCell2 + 跳转目标；右侧「switch」框内置 case OP_...:）
  const boxJT = frame(world, { x: 786, y: 436, w: 476, h: 216, cls: 'soft' });
  const boxSW = frame(world, { x: 1286, y: 436, w: 496, h: 216, cls: 'soft' });
  const headJT = h('div', 'head', boxJT, '跳转表');
  const headSW = h('div', 'head', boxSW, 'switch');
  op(boxJT, 0, 0); op(boxJT, T('r14'), 1, 0.35);
  op(boxSW, 0, 0); op(boxSW, T('r14'), 1, 0.35);
  op(headJT, 0, 0); op(headJT, T('r14'), 1, 0.25);
  op(headSW, 0, 0); op(headSW, T('r14'), 1, 0.25);
  // r11：40/41 是 lvm.c，12/19 是 ljumptab.h，原来混在同一块且 HUD 只写 lvm.c；拆成两块，HUD 在 r16 同步换成 ljumptab.h
  const B2 = cblk(CBX, 216, CBW, [
    [40, '#if defined(__GNUC__)'],
    [41, '#define LUA_USE_JUMPTABLE  1'],
  ]);
  // r11：可读时长「#define LUA_USE_JUMPTABLE 1」只有 2.1s（需 2.5s）：B2 提前到 r14 说完后的句间停顿进场；
  // 换段整体后移 0.35s（B2 退场与 B2J 进场同步后移，旧块退干净新块才进，不压字）
  blockIn(B2.el, Tend('r14') + 0.02);
  op(B2.rows[1], 0, 0); op(B2.rows[1], Tend('r14') + 0.02, 1, 0.3);
  const B2J = cblk(CBX, 216, CBW, [
    [12, '#define vmdispatch(x)     goto *disptab[x];'],
    [19, 'static const void *const disptab[NUM_OPCODES] = {'],
  ]);
  // 第 12 行（goto *disptab[x]）与表一起在 r16 出现：r17 只有 1.6 秒，等它开口才出现就读不完
  blockIn(B2J.el, T('r16') + 0.35);
  const B3 = cblk(CBX, 216, CBW, [
    [1199, '#define vmdispatch(o)  switch(o)'],
    [1200, '#define vmcase(l)      case l:'],
  ]);
  blockIn(B3.el, T('r18'));
  // 两行宏一起出现（原先第二行只在画面上留 1.3 秒）
  op(B3.rows[1], 0, 0); op(B3.rows[1], T('r18'), 1, 0.3);
  // 跳转表里的两项 cleanly 放进 boxJT 内部（表项取自 ljumptab.h）
  const tabCell = cell(world, { x: 804, y: 514, w: 212, h: 52, text: '&&L_OP_MOVE', cls: 'solid' });
  tabCell.style.fontSize = '28px';
  op(tabCell, 0, 0); op(tabCell, T('r16') + 1.5, 1, 0.3); op(tabCell, T('r18'), DIMT, 0.3);
  const tabCell2 = cell(world, { x: 1034, y: 514, w: 212, h: 52, text: '&&L_OP_ADD', cls: 'solid' });
  tabCell2.style.fontSize = '28px';
  op(tabCell2, 0, 0); op(tabCell2, T('r16') + 2.3, 1, 0.3); op(tabCell2, T('r18'), DIMT, 0.3);
  sfx('tick', T('r16') + 1.5, { g: 0.35 }); sfx('tick', T('r16') + 2.3, { g: 0.35 });
  const tabTarget = mono(876, 594, '直接跳到处理代码', 28, 'ink');
  op(tabTarget, 0, 0); op(tabTarget, T('r17'), 1, 0.3); op(tabTarget, T('r18'), DIMT, 0.3);
  const jumpArrow = path(ov, 'M822,568 L822,612 L868,612', 'red', { w: 3 });
  op(jumpArrow, 0, 0); op(jumpArrow, T('r17'), 1, 0.3); op(jumpArrow, T('r18'), DIMT, 0.3);
  // 与之成对的 switch 分支放进 boxSW 内部
  const swCell1 = cell(world, { x: 1308, y: 514, w: 452, h: 50, text: 'case OP_MOVE: ...', cls: 'c' });
  swCell1.style.fontSize = '28px';
  const swCell2 = cell(world, { x: 1308, y: 578, w: 452, h: 50, text: 'case OP_ADD:  ...', cls: 'c' });
  swCell2.style.fontSize = '28px';
  op(swCell1, 0, 0); op(swCell1, T('r18'), 1, 0.3);
  op(swCell2, 0, 0); op(swCell2, T('r18') + 0.8, 1, 0.3);
  band(swCell1, T('r18') + 0.3, T('r18') + 1.6);
  band(swCell2, T('r18') + 1.6, T('r19'));
  sfx('tick', T('r14'), { g: 0.4 }); sfx('blip', T('r16'), { g: 0.4 }); sfx('blip', T('r17'), { g: 0.4 });
  // r11：B2 现在在 r16 退场，第 41 行若还只亮 0.22 秒就看不见了；两行对半开（r15 只有 2.1 秒）
  band(B2.rows[0], T('r15'), T('r15') + 1.0);
  band(B2.rows[1], T('r15') + 1.0, T('r16'));
  band(B2J.rows[1], T('r16'), T('r17'));      // 第 19 行：disptab 声明
  band(B2J.rows[0], T('r17'), T('r18'));      // 第 12 行：goto *disptab[x]
  band(B3.rows[0], T('r18'), T('r18') + 1.6);
  band(B3.rows[1], T('r18') + 1.6, T('r19'));

  // r19–r22：寄存器
  const B4 = cblk(CBX, 216, CBW, [
    [1221, 'base = ci->func.p + 1;'],
    [1108, '#define RA(i)  (base+GETARG_A(i))'],
  ]);
  blockIn(B4.el, T('r19'));
  sfx('blip', T('r19'), { g: 0.4 });
  band(B4.rows[1], T('r19'), T('r19') + 2.0);
  band(B4.rows[0], T('r19') + 2.0, T('r20'));
  band(regR0.el, T('r20'), T('r21'));
  band(B4.rows[0], T('r21'), T('r22'));
  band(B4.rows[1], T('r22'), T('r22') + 1.6);
  band(regR1.el, T('r22') + 1.6, T('r22') + 2.6);
  band(regR2.el, T('r22') + 2.6, T('r24'));
  lite(regR0.el, T('r21'));

  // r23–r31：ADD 的两条快路
  const B5 = cblk(CBX, 214, CBW, [
    [1512, 'vmcase(OP_ADD) {'],
    [1513, 'op_arith(L, l_addi, luai_numadd);'],
    [998, '#define op_arith_aux(L,v1,v2,iop,fop) {  \\'],
    [999, 'if (ttisinteger(v1) && ttisinteger(v2)) {  \\'],
    [1002, 'pc++; setivalue(s2v(ra), iop(L, i1, i2));  \\'],
    [971, 'if (tonumberns(v1, n1) && tonumberns(v2, n2)) {  \\'],
    [973, 'pc++; setfltvalue(s2v(ra), fop(L, n1, n2));  \\'],
  ]);
  blockIn(B5.el, T('r23'));
  op(B5.rows[1], 0, 0); op(B5.rows[1], T('r23') + 1.7, 1, 0.3);
  op(B5.rows[2], 0, 0); op(B5.rows[2], T('r24'), 1, 0.3);
  op(B5.rows[3], 0, 0); op(B5.rows[3], T('r25'), 1, 0.3);
  op(B5.rows[4], 0, 0); op(B5.rows[4], T('r26'), 1, 0.3);
  op(B5.rows[5], 0, 0); op(B5.rows[5], T('r28'), 1, 0.3);
  op(B5.rows[6], 0, 0); op(B5.rows[6], T('r29'), 1, 0.3);
  band(B5.rows[0], T('r23'), T('r23') + 1.7);
  band(B5.rows[1], T('r23') + 1.7, T('r24'));
  band(B5.rows[2], T('r24'), T('r25'));
  band(B5.rows[3], T('r25'), T('r26'));
  // r26「结果写进 A 号寄存器，标签设成整数」：A 号寄存器里真的写进 1002 行的结果 iop(i1, i2)，类型行是 integer。
  // 这是「假如两个都是整数」的走法（导读已说明），所以写的是代码里的名字 i1 + i2，不是一个编出来的数；
  // r29 浮点快路同样写进 n1 + n2 / float；r31 回到真实的 "10"，这一格清空，等 r35 的 11。
  band(B5.rows[4], T('r26'), T('r26') + 1.0);
  band(regR2.el, T('r26') + 1.0, T('r27'));
  regR2.set(T('r26') + 1.0, 'i1+i2', 'integer');
  band(B5.rows[4], T('r27'), T('r28'));            // 「pc 再往前一格」= 这一行开头的 pc++
  band(B5.rows[5], T('r28'), T('r29'));
  band(B5.rows[6], T('r29'), T('r29') + 1.2);
  band(regR2.el, T('r29') + 1.2, T('r29') + 2.6);
  regR2.set(T('r29') + 1.2, 'n1+n2', 'float');
  op(regR2.txt, T('r31', '走不通') - 0.3, 0, 0.25);
  regR2.set(T('r31', '走不通') - 0.02, '', '');
  op(regR2.txt, T('r31', '走不通'), 1, 0.25);
  band(B5.rows[5], T('r30'), T('r30') + 1.9);
  band(B5.rows[3], T('r30') + 1.9, T('r30') + 3.2);
  band(regR0.el, T('r30') + 3.2, T('r31'));
  band(B5.rows[3], T('r31'), T('r31') + 1.5);
  band(B5.rows[5], T('r31') + 1.5, T('r31') + 2.8);
  // 右栏一次只留正在讲的那两三行，其余退到背景（去掉 B5.rows[5] 在 r30 前的多余微跌）
  op(B5.rows[0], T('r24'), DIMT, 0.3);
  op(B5.rows[1], T('r25'), DIMT, 0.3);
  op(B5.rows[2], T('r26'), DIMT, 0.3);
  op(B5.rows[3], T('r28'), DIMT, 0.3);
  op(B5.rows[4], T('r28'), DIMT, 0.3);
  op(B5.rows[3], T('r30') + 1.6, 1, 0.25);        // 又讲到整数快路那一行
  op(B5.rows[6], T('r30'), DIMT, 0.3);
  // 快路只认数字
  const fastNote = mono(CBX + 20, 594, '两个操作数都是数字才走快路', 28, 'ink');
  op(fastNote, 0, 0); op(fastNote, T('r30'), 1, 0.3);
  sfx('pop', T('r23'), { g: 0.45 }); sfx('tick', T('r25'), { g: 0.4 });
  sfx('tick', T('r29'), { g: 0.4 }); sfx('blip', T('r30'), { g: 0.4 });
  cur(fastNote, T('r30') + 1.4, T('r32'));

  // r32–r35：MMBIN 与字符串库的 __add
  const B6 = cblk(CBX, 216, CBW, [
    [1562, 'vmcase(OP_MMBIN) {'],
    [1566, 'TMS tm = (TMS)GETARG_C(i);'],
    [1569, 'Protect(luaT_trybinTM(L, s2v(ra), rb, result, tm));'],
  ]);
  blockIn(B6.el, T('r32'));
  op(B6.rows[1], 0, 0); op(B6.rows[1], T('r32') + 1.6, 1, 0.3);
  op(B6.rows[2], 0, 0); op(B6.rows[2], T('r32') + 1.6, 1, 0.3);
  const B7 = cblk(CBX, 416, CBW, [
    [138, 'static int callbinTM (lua_State *L,'],
    [140, 'const TValue *tm = luaT_gettmbyobj(L, p1, event);'],
    [141, 'if (notm(tm))'],
  ]);
  // callbinTM 是 luaT_trybinTM 调到的函数：r32 一说完就接在 MMBIN 下面出现，三行同时在场（原先第 140 行只留 1.7 秒）
  blockIn(B7.el, T('r33') - 0.3);
  const tmNote = mono(CBX + 20, 608, '先查左边，再查右边', 28, 'ink');
  op(tmNote, 0, 0); op(tmNote, T('r33'), 1, 0.3);
  const B8 = cblk(CBX, 216, CBW, [
    [332, 'static const luaL_Reg stringmetamethods[] = {'],
    [333, '{"__add", arith_add},'],
    [299, 'static int arith_add (lua_State *L) {'],
    [300, 'return arith(L, LUA_OPADD, "__add");'],
  ]);
  blockIn(B8.el, T('r34'));
  const B9 = cblk(CBX, 216, CBW, [
    [291, 'if (tonum(L, 1) && tonum(L, 2))'],
    [292, 'lua_arith(L, op);  /* result will be on the top */'],
  ]);
  blockIn(B9.el, T('r35'));
  op(B9.rows[1], 0, 0); op(B9.rows[1], T('r35') + 0.6, 1, 0.3);
  // "10" 被转成整数 10，再加 1，结果 11 写进 2 号寄存器
  const convNote = mono(CBX + 20, 392, 's : string  →  10 : integer', 28, 'ink');
  op(convNote, 0, 0); op(convNote, T('r35'), 1, 0.3);
  sfx('pop', T('r32'), { g: 0.45 }); sfx('chime', T('r35', '11'), { g: 0.5 });
  band(B6.rows[0], T('r32'), T('r32') + 1.6);
  band(B6.rows[2], T('r32') + 1.6, T('r33'));
  // r33「它先问第一个操作数 s，s 是字符串」：callbinTM → 第 140 行按 p1（第一个操作数）查 → 寄存器里的 s 就是那个字符串
  band(B7.rows[0], T('r33'), T('r33') + 0.6);
  band(B7.rows[1], T('r33') + 0.6, T('r33') + 1.6);
  band(regR0.el, T('r33') + 1.6, T('r34') - 0.05);
  band(B8.rows[1], T('r34'), T('r34') + 1.3);
  band(B8.rows[3], T('r34') + 1.3, T('r35'));
  band(B9.rows[0], T('r35'), T('r35') + 1.7);
  // 转换、加法、结果分三步走：讲到哪一步，寄存器段里对应的那一格就亮起来
  band(regR0.el, T('r35') + 1.2, T('r35') + 2.3);
  band(regR1.el, T('r35') + 2.3, T('r35') + 3.4);
  band(regR2.el, T('r35') + 3.4, T('r35') + 4.6);
  regR2.set(T('r35', '11'), '11', 'integer');
  lite(regR0.el, T('r35') + 2.3); lite(regR1.el, T('r35') + 3.4);

  // r36–r39：5.3 的 ADD 自己转字符串
  const B10 = cblk(CBX, 216, CBW, [
    [889, 'vmcase(OP_ADD) {'],
    [897, 'else if (tonumber(rb, &nb) && tonumber(rc, &nc)) {'],
    [898, 'setfltvalue(ra, luai_numadd(L, nb, nc));'],
  ]);
  blockIn(B10.el, T('r36'));
  op(B10.rows[1], 0, 0); op(B10.rows[1], T('r37'), 1, 0.3);
  op(B10.rows[2], 0, 0); op(B10.rows[2], T('r38'), 1, 0.3);
  const v53 = monoS(CBX + 20, 412, '5.3.6   ADD → string → number', 30, 'ink');
  op(v53, 0, 0); op(v53, T('r36'), 1, 0.3);
  const v55 = monoS(CBX + 20, 472, '5.4+   ADD → string.__add', 30, 'ink');
  op(v55, 0, 0); op(v55, T('r39'), 1, 0.3);
  sfx('blip', T('r36'), { g: 0.4 });
  band(B10.rows[0], T('r36'), T('r37'));
  band(B10.rows[1], T('r37'), T('r37') + 1.6);
  band(v53, T('r37') + 1.6, T('r38'));
  band(B10.rows[2], T('r38'), T('r38') + 2.0);
  band(v53, T('r38') + 2.0, T('r39'));
  band(regR2.el, T('r38'), T('r39'));
  regR2.set(T('r38'), '11.0', 'float');
  band(regR2.el, T('r39'), T('r40'));
  regR2.set(T('r39'), '11', 'integer');
  /* r11：r39 讲 5.4+ 不再转换字符串、交给字符串库。原来 5 秒只亮着 v55 不动（scan STILL、像素静止闸门报 STILL 3.5s），
     带子改成走四步：「5.4 以后」亮 v55；「不再转换」移到旧的 5.3.6 那行（v53）；「交给了」回到 v55，同时在它正下方
     标出所在的文件（FACTS Q04：lstrlib.c:331/333）；「字符串库」带子落到 lstrlib.c 上。旧行在「交给了」之后才退淡。
     三次交接都是同一帧换行，文字行上的带子是整帧切换的 */
  const tNo = T('r39', '不再') - 0.05, tGive = T('r39', '交给') - 0.1, tStr = T('r39', '字符串库') - 0.15;
  band(v55, T('r39'), tNo);
  band(v53, tNo, tGive);
  band(v55, tGive, tStr);
  op(v53, tGive, DIMT, 0.4);
  const v55b = monoS(CBX + 20 + 234, 530, 'lstrlib.c', 28, 'ink');
  op(v55b, 0, 0); op(v55b, tGive, 1, 0.3); op(v55b, T('r40'), 0, 0.3);
  band(v55b, tStr, T('r40'));

  // r40：空表报错（表是堆对象，画成圆盘）
  const errDisc2 = disc(world, { x: CBX + 30, y: 280, d: 100, text: '{}', cls: 'hollow' });
  const errTxt2 = monoS(CBX + 170, 300, esc(R55[2].slice(R55[2].indexOf('attempt to'))), 30, 'ink');
  const errCn40 = monoS(CBX + 170, 360, '表不能做算术', 28, 'ink');
  op(errDisc2, 0, 0); op(errDisc2, T('r40'), 1, 0.3);
  op(errTxt2, 0, 0); op(errTxt2, T('r40'), 1, 0.3);
  op(errCn40, 0, 0); op(errCn40, T('r40') + 2.6, 1, 0.3);
  // 这条线不是控制流，用墨色；红线只留给控制流
  const errArrow2 = wire(ov, [CBX + 132, 330], [CBX + 164, 330], { color: 'ink', w: 3 });
  op(errArrow2, 0, 0); op(errArrow2, T('r40'), 1, 0.3);
  sfx('error', T('r40'), { g: 0.55 });
  // 中文释义先出现（多留读的时间），带子在「只能报错」时才从英文报错移到它上面；带子贴字，和上一行一样
  band(errTxt2, T('r40') + 1.2, T('r40') + 3.2);
  band(errCn40, T('r40') + 3.2, T('r41'));

  // r41–r45：GETFIELD 的快路与通用处理
  const B11 = cblk(CBX, 216, CBW, [
    [1344, 'vmcase(OP_GETFIELD) {'],
    [1348, 'TString *key = tsvalue(rc);'],
    [1351, 'if (tagisempty(tag))'],
    [1352, 'Protect(luaV_finishget(L, rb, rc, ra, tag));'],
  ]);
  blockIn(B11.el, T('r41'));
  op(B11.rows[1], 0, 0); op(B11.rows[1], T('r42'), 1, 0.3);
  op(B11.rows[2], 0, 0); op(B11.rows[2], T('r42'), 1, 0.3);
  op(B11.rows[3], 0, 0); op(B11.rows[3], T('r43'), 1, 0.3);
  const fastGet = monoS(CBX + 20, 468, 'luaV_fastget(rb, key, s2v(ra), luaH_getshortstr, tag);', 28, 'ink');
  op(fastGet, 0, 0); op(fastGet, T('r42'), 1, 0.3);
  // 第 9 条 GETFIELD 5 5 3 读的是第 8 条取来的 math 表里的键 "type"（源码 math.type(r)），不写一个没交代过的 T
  const fastNote2 = mono(CBX + 20, 534, 'GETFIELD → math["type"]', 28, 'ink');
  op(fastNote2, 0, 0); op(fastNote2, T('r42'), 1, 0.3);
  const genNote = mono(CBX + 20, 596, '找不到 \u2192 luaV_finishget', 28, 'ink');
  op(genNote, 0, 0); op(genNote, T('r43'), 1, 0.3);
  sfx('blip', T('r41'), { g: 0.4 }); sfx('tick', T('r42'), { g: 0.4 }); sfx('tick', T('r43'), { g: 0.4 });
  band(B11.rows[0], T('r41'), T('r42'));
  band(fastGet, T('r42'), T('r43'));
  band(B11.rows[2], T('r43'), T('r43') + 1.2);   // r43 先亮「没找到」那一行：tag 是空的
  band(B11.rows[3], T('r43') + 1.2, T('r44'));     // 再亮转去通用处理那一行
  band(fastGet, T('r44'), T('r44') + 2.1);
  band(B11.rows[2], T('r44') + 2.1, T('r45'));
  // r11：r45「先走快路，走不通，再交给通用的代码」——快路在前、通用处理在后，原先两段顺序相反
  band(fastGet, T('r45'), T('r45', '再') - 0.05);
  band(B11.rows[3], T('r45', '再') - 0.05, Tend('r45'));
  cur(fastNote2, T('r42') + 1.3, T('r43'));
  cur(genNote, T('r43') + 1.3, Infinity);

  // ═══ 术语注解 ═══
  // 一条一条换：前一张先完全退场，下一张才亮 —— 几张卡都在同一处，不错开就会互相叠印成糊字。
  const GLC = [];
  const gl = (t, term, text) => {
    const f = frame(world, { x: 876, y: 690, w: 924, h: 200 });
    h('div', 'head', f, term);
    const e = gloss(world, { x: 900, y: 784, w: 892, term, text: '' });
    e.innerHTML = esc(text);
    op(f, 0, 0); op(f, t, 1, 0.35);
    op(e, 0, 0); op(e, t, 1, 0.35);
    GLC.push({ f, e, t });
    return f;
  };
  gl(T('r12') + 1.6, '操作码', '低 7 位的操作编号');
  gl(T('r14') + 1.0, '分派', '按操作码选择执行代码');
  gl(T('r20', '寄存器') - 0.2, '寄存器', '栈上存一个值的格子');
  gl(T('r21') + 2.3, 'base', '本函数的 0 号寄存器位置');
  gl(T('r23', 'MMBIN'), 'MMBIN', '查找元方法的后备指令');
  gl(T('r30', '快路'), '快路', '指令直接算出结果的路径');
  gl(T('r32') + 2.2, '元方法', '元表里定义操作的字段，如 __add');
  // 退场时刻：默认停留 4.5 秒；下一张更早开口时提前退干净（留 0.45 秒的间隔，两张卡不同时在场）
  GLC.forEach((c, i) => {
    const nx = GLC[i + 1];
    const end = nx ? Math.min(c.t + 4.5, nx.t - 0.45) : c.t + 4.5;
    op(c.f, end, 0, 0.4); op(c.e, end, 0, 0.4);
  });

  // ═══ 代码块换段 ═══
  blockOut(B1.el, T('r14'));
  blockOut(B2.el, T('r16') + 0.35);
  blockOut(B2J.el, T('r18'));
  blockOut(B3.el, T('r19'));
  blockOut(B4.el, T('r23'));
  blockOut(B5.el, T('r32'));
  blockOut(B6.el, T('r34'));
  blockOut(B7.el, T('r34'));
  blockOut(B8.el, T('r35'));
  blockOut(B9.el, T('r36'));
  blockOut(B10.el, T('r40'));
  // B11 一直留到本章结束：末帧右栏仍是实内容，不是一块淡掉的影子
  op(tmNote, T('r34'), 0, 0.3);
  op(fastNote, T('r32'), 0, 0.3);
  op(convNote, T('r36'), 0, 0.3);
  op(v53, T('r40'), 0, 0.3);
  op(v55, T('r40'), 0, 0.3);
  op(errDisc2, T('r41'), 0, 0.3); op(errTxt2, T('r41'), 0, 0.3); op(errCn40, T('r41'), 0, 0.3); op(errArrow2, T('r41'), 0);
  op(tabCell, T('r19'), 0, 0.35); op(tabCell2, T('r19'), 0, 0.35); op(tabTarget, T('r19'), 0, 0.35); op(jumpArrow, T('r19'), 0, 0.35);
  op(swCell1, T('r19'), 0, 0.35); op(swCell2, T('r19'), 0, 0.35);
  op(loopArc, T('r14'), 0, 0.3);
  op(boxJT, T('r19'), 0, 0.35); op(boxSW, T('r19'), 0, 0.35);
  // 标题栏不再单独淡出：容器与标题栏各淡一次，两条淡变叠在一起只剩两三帧，
  // 白字压深底的合成色在那两三帧里转一圈，看着像闪。标题栏跟着容器一起退。

  // r11：快路带子退场时同步压淡 fastGet；genNote 对应 r45 后半的通用处理，不再提前压淡
  op(fastGet, T('r45', '再') - 0.05, DIMT);
  op(fastNote2, T('r45') + 1.6, DIMT);
  // pc 往前一格，跳过后面的 MMBIN：沿 insRows 右侧净空（x=722..744）绕过，不横切任何指令文字
  const skipY1 = IY + IN_ADD * IRH + 18, skipY2 = IY + IN_PC6 * IRH + 18;
  const skipArc = path(ov, 'M722,' + skipY1 + ' C746,' + skipY1 + ' 746,' + skipY2 + ' 724,' + skipY2, 'red', { w: 3 });
  op(skipArc, 0, 0); op(skipArc, T('r27', '跳过') - 0.1, 1, 0.3);      // pc 先走一格，说到「跳过」才画出绕开 MMBIN 的弧
  // 两个例子都把下一条指令写在 pc 边上。取指后换成第二个位置。
  const pcReadout = (y, value, a, b) => {
    const row = slab3d(world, { x: 1160, y, w: 522, h: 64, d: 9, theme: 'navy', text: value, size: 32 });
    show(row.el, a, { y: 24, d: 0.62 });
    fadeOut(row.el, b, { d: 0.4 });
    return row;
  };
  const firstOp = pcReadout(460, 'pc → 2  LOADK', T('r10') + 1.06, T('r13') - 0.6);
  keyed(firstOp.v).at(T('r11') + 1.2, { html: 'pc → 3  LOADI' });     // 与红色 pc 同一刻前移（「pc 往前一格」）
  pcReadout(536, 'pc++　跳过 5，读第 6 条', T('r27') + 1.14, T('r29') - 0.55);
  op(skipArc, T('r31', '走不通') - 0.2, 0, 0.3);     // 字符串走不通快路：不再跳过，弧先退，带子随后落到 MMBIN

  // 当前源文件
  hudFile(T('r7'), 'lvm.c');
  // r11：B2 拆成 lvm.c（40/41）与 ljumptab.h（12/19）两块，HUD 随显示内容切换
  hudFile(T('r16'), 'ljumptab.h');
  hudFile(T('r18'), 'lvm.c');
  hudFile(T('r32'), 'ltm.c');
  hudFile(T('r34'), 'lstrlib.c');
  hudFile(T('r36'), 'lvm.c');
  hudFile(T('r41'), 'lvm.c');
});
