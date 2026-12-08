/* meta：元表。两张表配上元表就能相加 → rex / Dog / Animal 串成一条查找链 → 元表是普通表、__ 开头的字段叫元方法 →
   rex:speak() 沿链一层层往上找 → lvm.c 的 luaV_finishget 循环 → __newindex 只在键不存在时触发 →
   表头 flags 字节记住「没有这个元方法」→ ADD 的快路走不通、落进 MMBIN → 25 种元方法事件。
   主画面：上排三张表卡片（蓝线是元表指针），卡片下面一条「操作带」显示此刻对它们做的操作与结果；
   向量那段换成 {x = 1, y = 2} / {x = 10, y = 20} / V，位置不变。时刻全部由 T() / c0 推出。
   像素节奏：「此刻正在讲」的对象一律实心深蓝底 + 白字 —— 卡片头栏（focus）、表里正在读的那一行（hlR）、
   操作带上刚写下的结果（lit）、代码里正在讲的那一行（hlC）、值格与事件号（cell.solid）。
   讲过后退回白底。头栏、字段行、操作带都是「对象的一步动作或状态」，不复述旁白。
   注意：同一条线要描两次时各建一条（每条只描一次）；同一元素再显示一次只用 again()（to 补间），不用 fadeIn / appear / pop。 */
scene('meta', ({ root, s, c0 }) => {
  const { world, cam } = stage(root);
  const ovT = overlay(world);
  const HL = '#D0D0FF', PAGE = '#FFFFFF', MONO = '"Mono", "Sans SC"', KEY = '#5A5A5A';
  const sty = h('style', '', document.head);
  sty.textContent = '.mname.hlon{color:#FFFFFF !important;}';
  const fade = (e, t, d = 0.3) => to(e, t, { autoAlpha: 0, duration: d, ease: 'power1.in' });
  const again = (e, t, d = 0.35) => to(e, t, { autoAlpha: 1, duration: d, ease: 'power1.out' });
  const mono = (parent, x, y, text, o = {}) => { const e = txt(parent, x, y, esc(text), ''); e.style.font = (o.w || 400) + ' ' + (o.size || 30) + 'px/1.3 ' + MONO; e.style.color = o.color || NAVY; return e; };
  const sans = (parent, x, y, text, o = {}) => { const e = txt(parent, x, y, esc(text), ''); e.style.font = (o.w || 400) + ' ' + (o.size || 28) + 'px/1.3 "Inter", "Sans SC"'; e.style.color = o.color || INK; return e; };

  /* 高亮条（自绘）：条亮起时把条上的文字反白 */
  const barOf = (host, x, y, w, hh) => { const b = h('i', 'bar', host); px(b, x, y, w, hh); return b; };
  /* 一组「亮起窗口」：条与文字反白都由 t 直接算、同一帧一起换 —— 画面是 t 的纯函数，正放倒放一致，
     同一个元素可以有几段窗口。条不再淡入淡出：半透明的深蓝底上白字只有 2~4:1，深蓝字压半透明深蓝更是同色压同色。
     宿主（自己与祖先）累计不透明度不到 0.6 时先不亮：那时底色还压不住字。 */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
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
  const win = (host, bar, a, b) => {
    const W = host._w = host._w || [];
    W.push([a, b == null ? null : b]);
    fixWin(W);
    if (!host._wf) {
      host._wf = true;
      const round = host.classList.contains('disc');   /* 圆盘的条不接读入线 */
      if (!round) pgOf(bar);
      F((t) => {
        let on = false, x0 = 0, y0 = Infinity;
        for (const [x, y] of W) if (t >= x && (y == null || t < y)) { on = true; x0 = x; y0 = y == null ? Infinity : y; break; }
        if (on && effOp(host) < BARGATE) on = false;
        const ov = on ? '1' : '0';
        if (bar.style.opacity !== ov) bar.style.opacity = ov;
        if (on !== host._hlon) { host._hlon = on; host.classList.toggle('hlon', on); }
        if (on && !round) pgLine(bar, t, x0, y0); else pgOff(bar);
      });
    }
    return host;
  };
  /* 元素自己的盒子里的条（不是并列的垫条） */
  const hlIn = (host, a, b, o = {}) => {
    if (!host._ib) { const bb = h('i', 'bar', host); host.insertBefore(bb, host.firstChild); host._ib = bb; }
    return win(host, host._ib, a, b == null ? null : b, o);
  };
  /* 一行字 + 压在它下面的实心深蓝带：此刻正在讲的一行 */
  const bandLine = (parent, x, y, w, text, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, o.hh || 64);
    const bar = barOf(e, 0, 0, w, o.hh || 64);
    const sp = h('span', 'v', e, esc(text));
    sp.style.cssText = 'position:relative;display:inline-block;font:' + (o.w || 500) + ' ' + (o.size || 40) + 'px/' + (o.hh || 64) + 'px ' + MONO + ';color:' + (o.color || NAVY);
    return { e, bar, sp };
  };
  /* 亮一条带：亮起与退回都带过渡；hide 为真时连同宿主一起到场（否则宿主的字会一直挂在画面上） */
  const lit = (b, t0, t1 = Infinity, o = {}) => { win(b.e, b.bar, t0, t1 === Infinity ? null : t1, o); return b; };

  /* 行的高亮：亮起与退回都带过渡，用法同 hl()；条上的文字同时反白 */
  const hlR = (row, t0, t1 = Infinity, o = {}) => { win(row.r, row.bar, t0, t1 === Infinity ? null : t1, o); return row.r; };
  /* 缩放脉冲：字压在实心深蓝条上时，缩放中心要钉在左端 —— 以中心缩放会把字推出条外（白字落到白底上，等于看不见） */
  const pulse = (e, t, k = 1.18, d = 0.5, org) => { if (org) e.style.transformOrigin = org; to(e, t, { scale: k, duration: d * 0.4, ease: 'power2.out' }); to(e, t + d * 0.4, { scale: 1, duration: d * 0.6, ease: 'power2.inOut' }); };
  const HUD = [[c0, 'c12_meta.lua']];

  /* ── 主画面：三张表卡片（位置全章不变）与蓝线的元表指针 ── */
  const CX = [120, 730, 1340], CY = 200, CW = 460, CH = 330, MID = CY + 165;
  const frames = CX.map((x) => { const f = h('div', 'abs', world); px(f, x, CY, CW, CH); f.style.border = '2px solid ' + NAVY; f.style.background = PAGE; return f; });
  const card = (fr, title, rows, tag) => {
    const g = h('div', 'abs', fr); px(g, 0, 0, CW, CH);
    const hbar = barOf(g, 24, 4, CW - 48, 52);                       /* 头栏：此刻正在讲的那张表 */
    const ti = txt(g, 24, 12, '');
    const tiS = h('span', 'v', ti, esc(title)); tiS.style.cssText = 'position:relative;display:inline-block;font:500 34px/44px ' + MONO + ';color:' + NAVY;
    if (tag) { const sp = h('span', 'v', ti, ''); sp.style.cssText = 'position:relative;display:inline-block;font:400 28px/44px ' + MONO + ';color:' + KEY + ';margin-left:18px'; sp.textContent = tag; }
    const ln = h('div', 'abs', g); px(ln, 24, 62, CW - 48, 2); ln.style.background = RULE;
    const rs = rows.map(([k, v], i) => {
      const bar = h('i', 'bar', g); px(bar, 14, 76 + i * 48, CW - 28, 44);      /* 高亮条与行并列、不插进行内：一行键值仍是一段文字 */
      const r = h('div', 'abs', g); px(r, 14, 76 + i * 48, CW - 28, 44);
      const ks = h('span', 'v', r, esc(k)); ks.style.cssText = 'position:relative;display:inline-block;width:150px;font:400 30px/44px ' + MONO + ';color:' + KEY;
      const vs = h('span', 'v', r, esc(v)); vs.style.cssText = 'position:relative;display:inline-block;font:500 30px/44px ' + MONO + ';color:' + NAVY;
      return { r, bar, ks, vs };
    });
    return { g, ti, hbar, rs };
  };
  /* 此刻正在讲的那张表：头栏实心深蓝 + 白字；讲过后退回白底 */
  const focus = (c, t0, t1 = Infinity) => { win(c.ti, c.hbar, t0, t1 === Infinity ? null : t1, {}); return c; };
  const stripOf = (fr) => {
    const g = h('div', 'abs', fr); px(g, 0, 0, CW, CH);
    const ln = h('div', 'abs', g); px(ln, 24, 246, CW - 48, 0); ln.style.borderTop = '2px dashed ' + RULE;
    const bar = barOf(g, 24, 256, CW - 48, 44);                       /* 操作带：刚写下的结果压实心深蓝 */
    const tx = h('div', 'abs', g); px(tx, 24, 260);
    const txS = h('span', 'v', tx, ''); txS.style.cssText = 'position:relative;display:inline-block;font:400 28px/40px ' + MONO + ';color:' + KEY;
    return { e: g, g, tx, txS, bar };
  };
  const pill = (x, y, text, w, fill) => {
    const e = h('div', 'abs', world); px(e, x, y, w, 48);
    css(e, { border: '2px solid ' + NAVY, background: fill ? NAVY : PAGE, color: fill ? PAGE : NAVY, font: '500 28px/44px ' + MONO, textAlign: 'center' });
    e.textContent = text;
    return e;
  };
  const P1 = wire(ovT, [CX[0] + CW + 8, MID], [CX[1] - 10, MID], { color: 'navy', w: 3 });
  const mkP2 = () => wire(ovT, [CX[1] + CW + 8, MID], [CX[2] - 10, MID], { color: 'navy', w: 3 });
  const mkP0 = () => path(ovT, 'M350,' + (CY + CH + 6) + ' C350,612 640,600 960,600 C1280,600 1570,612 1570,' + (CY + CH + 6), 'navy', { w: 3 });
  const P2a = mkP2(), P2b = mkP2(), P2c = mkP2(), P0a = mkP0(), P0b = mkP0();      /* 向量段、查找链、MMBIN 段各用一条 */
  const L1 = sans(world, 627, 318, '元表', { color: NAVY }), L2 = sans(world, 1237, 318, '元表', { color: NAVY });
  const EV = ['__index', '__newindex', '__gc', '__mode', '__len', '__eq', '__add', '__sub', '__mul', '__mod', '__pow', '__div', '__idiv', '__band', '__bor', '__bxor', '__shl', '__shr', '__unm', '__bnot', '__lt', '__le', '__concat', '__call', '__close'];

  /* ── 时刻 ── */
  const tE2 = T('e2') + 0.1, tMT = T('e2', '元表') - 0.15, tAdd = T('e2', 'add') - 0.1;
  const t3a = T('e3', '1') - 0.1, t3b = T('e3', '10') - 0.1, t3c = T('e3', '相加') - 0.2, t3r = T('e3', '11') - 0.15;
  const t4 = T('e4') - 0.35, tDog = T('e4', '狗') - 0.3, t5 = T('e5', '名字') - 0.35;
  const t6 = T('e6') + 0.1, t6f = T('e6', 'fetch') - 0.1, t6o = T('e6', '得到') + 0.1;
  const t7 = T('e7') - 0.3, t7s = T('e7', 'speak') - 0.1;
  const t8a = T('e8', 'Dog') - 0.35, t8b = T('e8', 'Animal') - 0.35;
  const t9 = T('e9') + 0.1, t9m = T('e9', '方法') - 0.5;
  const t10 = T('e10'), t10b = T('e10', '行为') - 0.7, t11 = T('e11', '普通') - 0.35;
  const t12a = T('e12', '下划线') - 0.35, t12b = T('e12', '字段') + 0.4, t13 = T('e13') + 0.05;
  const t14 = T('e14', '加法') - 0.25, t15 = T('e15', '读') - 0.2, t15b = T('e15', '不存在') - 0.2;
  const t16 = T('e16') + 0.1, t16m = T('e16', '字符串元表') - 0.6, t16h = T('e16', '字符串元表'), t16r = t16m + 1.3, t17 = T('e17') - 0.35;
  const t18 = T('e18') + 0.1, t18b = T('e18', '读出'), t19n = T('e19', '没有'), t19m = T('e19', '元表') - 0.3;
  const t20a = T('e20', '自己') - 0.3, t20b = T('e20', '接着找') - 0.2, t21 = T('e21') + 0.1;
  const t22m = T('e22', '元表') - 0.3, t22i = T('e22', 'index') - 0.2, t23a = T('e23', '自己') - 0.3, t23f = T('e23', '找到了') - 0.5;
  const t24 = T('e24') + 0.1, t24a = T('e24', 'Dog') - 0.2, t24b = T('e24', 'Animal') - 0.2, t24c = T('e24', '往上');
  const t25 = T('e25') - 0.35, t25l = T('e25', '循环') - 0.3, t29 = T('e29') - 0.35;
  const t26 = T('e26', '函数') - 0.3, t27 = T('e27', '表') - 0.3, t27b = t27 + 1.3, t28 = T('e28') + 0.1, t28m = T('e28', '2000') - 0.4;
  const t29m = T('e29', '元方法') - 0.2, t30 = T('e30') + 0.1, t30n = T('e30', '不存在') - 0.2, t30e = T('e30', '已有') - 0.25, t31 = T('e31') - 0.3;
  const t31m = T('e31', '元表') - 0.2, t31h = T('e31', '哈希') - 0.5;
  const t33 = T('e33') - 0.3, t33f = T('e33', 'flags') - 0.2, t33l = T('e33', '低') - 0.2, t33n = T('e33', '各对') - 0.2;
  const t34 = T('e34') + 0.1, t34b = T('e34', '那一位') - 0.25;
  const t35 = T('e35') + 0.1, t35a = T('e35', '这一位'), t35b = T('e35', '1');
  const t36 = T('e36') - 0.15, t36a = T('e36', 'index'), t36b = T('e36', 'eq') - 0.1, t36c = T('e36', '记性') - 0.7;
  const t37 = T('e37') - 0.4, t37m = T('e37', 'bin') - 0.4;
  const t38 = T('e38') + 0.1, t38f = T('e38', '快路') - 0.2, t38d = T('e38', '落进') - 0.3, t39 = T('e39', '6') - 0.3;
  const t40a = T('e40', '两个') - 0.3, t40b = t40a + 0.85, t40c = T('e40', '调用') - 0.3;
  const t41 = T('e41') - 0.35, t41n = T('e41', '25') - 0.3;

  /* ── 第一段（e1–e3）：两张表配上同一张元表就能相加 ── */
  const S1 = [card(frames[0], '{x = 1, y = 2}', [['x', '1'], ['y', '2']]), card(frames[1], '{x = 10, y = 20}', [['x', '10'], ['y', '20']]), card(frames[2], 'V', [['__add', 'function(p, q)']], '元表')];
  const plus = mono(world, 633, 318, '+', { size: 72, w: 500, color: KEY });
  /* 「不能相加」的记号：原来那两笔正压在加号字心上，把「+」整个盖死了。改成加号右上角的一枚禁止徽记：
     徽记半径 22，不碰两侧卡片；「+」一个字都不遮，随时可读。红只表示控制流，这里用墨色。 */
  const ban = svg('g', {}, ovT);
  svg('circle', { cx: 700, cy: 320, r: 22, fill: 'none', stroke: INK, 'stroke-width': 5 }, ban);
  svg('path', { d: 'M685,305 L715,335', stroke: INK, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, ban);
  const pq = [mono(S1[0].g, 24, 262, 'p', { size: 34, color: KEY }), mono(S1[1].g, 24, 262, 'q', { size: 34, color: KEY })];
  const calc = [mono(S1[2].g, 24, 172, 'p.x + q.x = 11', {}), mono(S1[2].g, 24, 220, 'p.y + q.y = 22', {})];
  const res = [cell(world, { x: 520, y: 626, w: 150, h: 110, text: '11', cls: 'solid' }), cell(world, { x: 690, y: 626, w: 150, h: 110, text: '22', cls: 'solid' })];
  [0, 1].forEach((i) => { fadeIn(frames[i], c0 + 0.15 + i * 0.2, { d: 0.4 }); fadeIn(S1[i].g, c0 + 0.15 + i * 0.2, { d: 0.4 }); });
  fadeIn(plus, c0 + 0.6, { d: 0.3 });
  /* e1：两张表摆出来 —— 头栏一块一块亮 */
  focus(S1[0], c0 + 0.2, c0 + 2.4);
  focus(S1[1], c0 + 0.65, c0 + 2.4);
  fromTo(ban, T('e1', '相加') - 0.15, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, immediateRender: true });
  sfx('error', T('e1', '相加') - 0.1, { g: 0.3 });
  fadeIn(frames[2], tE2, { d: 0.4 }); fadeIn(S1[2].g, tE2, { d: 0.4 });
  wireIn(P2a, tMT, 0.5); fadeIn(L2, tMT + 0.3, { d: 0.3 }); sfx('blip', tMT, { g: 0.35 });
  wireIn(P0a, tMT + 0.55, 0.8);
  focus(S1[2], tMT, tAdd + 0.2);                                   /* 元表登场：它的头栏是此刻正在讲的那一块 */
  hlR(S1[2].rs[0], tAdd, t3c - 0.15, { out: 0.15 });
  fade(ban, tAdd + 0.15, 0.3); to(plus, tAdd + 0.15, { color: NAVY, duration: 0.3 });
  S1[0].rs.forEach((r, i) => { pulse(r.vs, t3a + i * 0.15, 1.3); hlR(r, t3a + i * 0.15, t3b - 0.1); });
  S1[1].rs.forEach((r, i) => { pulse(r.vs, t3b + i * 0.15, 1.3); hlR(r, t3b + i * 0.15, t3c - 0.1); });
  hlR(S1[2].rs[0], t3c, t3r + 1.6);
  pq.forEach((e, i) => fadeIn(e, t3c + 0.1 + i * 0.15, { d: 0.3 }));
  fadeIn(calc[0], t3c + 0.45, { d: 0.3 }); fadeIn(calc[1], t3c + 0.85, { d: 0.3 });
  pop(res[0], t3r, { from: 1.25, g: 0.45 }); pop(res[1], t3r + 0.2, { from: 1.25, g: 0 });

  /* ── 第二段（e4–e9）：rex 是一只狗，方法在 Dog 与 Animal 里 ── */
  const S2 = [card(frames[0], 'rex', [['name', '"Rex"']]), card(frames[1], 'Dog', [['__index', 'Dog'], ['fetch', 'function(self)']]), card(frames[2], 'Animal', [['__index', 'Animal'], ['speak', 'function(self)']])];
  const ST = frames.map(stripOf);
  [...S1.map((c) => c.g), plus, ...pq, ...calc, ...res, P2a, P0a, L2].forEach((e) => fade(e, t4, 0.3));
  fadeIn(S2[0].g, T('e4') - 0.05, { d: 0.35 });
  fadeIn(S2[1].g, tDog, { d: 0.35 }); wireIn(P1, tDog + 0.1, 0.5); fadeIn(L1, tDog + 0.4, { d: 0.3 }); sfx('blip', tDog + 0.1, { g: 0.35 });
  fadeIn(S2[2].g, tDog + 0.55, { d: 0.35 }); wireIn(P2b, tDog + 0.65, 0.5); again(L2, tDog + 0.95, 0.3);
  /* e4：rex → Dog → Animal 三张表依次成为「此刻正在讲的那一张」 */
  focus(S2[0], T('e4') - 0.05, tDog);
  focus(S2[1], tDog, tDog + 0.55);
  focus(S2[2], tDog + 0.55, t5);
  const tm = term(world, { x: 120, y: 612, w: 760, size: 36 });
  const tk = pill(CX[0] + CW - 24 - 150, CY + 12, 'fetch', 150);          /* 读键的记号：在哪张表里找，就停在哪张表的右上角 */
  pop(tk, t6, { from: 1.2, g: 0.35 });
  to(tk, t6f, { x: 610, duration: 0.45, ease: 'power2.inOut' });
  hlR(S2[1].rs[1], t6f + 0.45, T('e7') - 0.2); pulse(S2[1].rs[1].vs, t6f + 0.45, 1.2);
  const out1 = tm.out('Rex fetches', t6o);
  to(tk, t7, { x: 0, duration: 0.35, ease: 'power2.inOut' }); keyed(tk).at(t7 + 0.2, { html: 'speak' });
  to(tk, t7s, { x: 610, duration: 0.35, ease: 'power2.inOut' });
  hlR(S2[1].rs[0], t7s + 0.35, t7s + 0.65, { d: 0.15, out: 0.15 }); hlR(S2[1].rs[1], t7s + 0.65, t7s + 0.95, { d: 0.15, out: 0.15 });
  to(tk, t7s + 0.95, { x: 1220, duration: 0.35, ease: 'power2.inOut' });
  hlR(S2[2].rs[1], t7s + 1.3, T('e8') - 0.2); pulse(S2[2].rs[1].vs, t7s + 1.3, 1.2);
  const out2 = tm.out('Rex makes a sound', t7s + 1.5);
  fade(tk, T('e8') - 0.25, 0.25);
  hlR(S2[1].rs[1], t8a, t8b); pulse(S2[1].rs[1].vs, t8a, 1.2);
  hlR(S2[2].rs[1], t8b, T('e9') + 0.1); pulse(S2[2].rs[1].vs, t8b, 1.2);
  const rgL = mono(world, 120, 772, 'rawget(t, "speak")', { size: 30, color: INK });
  const rg = [302, 912, 1522].map((x, i) => { const e = cell(world, { x, y: 836, w: 96, h: 60, text: ['nil', 'nil', 'true'][i] }); e.style.borderColor = NAVY; if (i < 2) e.style.color = KEY; return e; });
  fadeIn(rgL, t9, { d: 0.3 });
  rg.forEach((e, i) => pop(e, t9 + 0.35 + i * 0.35, { from: 1.2, g: i ? 0 : 0.3 }));
  hlR(S2[0].rs[0], t9m, T('e10') - 0.3); pulse(S2[0].rs[0].vs, t9m, 1.2);
  /* e9：rex 自己一个方法也没有 —— 头栏回到 rex */
  focus(S2[0], t9m, t10);
  focus(S2[1], t5, T('e7'));
  focus(S2[2], T('e7'), T('e9') + 0.1);

  /* ── 第三段（e10–e16）：元表是普通表，__ 开头的字段叫元方法 ── */
  [out1, out2, rgL, ...rg].forEach((e) => fade(e, t10 - 0.4, 0.3));
  pulse(L1, t10 + 0.1, 1.3, 0.6); pulse(L2, t10 + 0.35, 1.3, 0.6);
  const dot = svg('circle', { cx: 0, cy: 0, r: 12, fill: NAVY, stroke: PAGE, 'stroke-width': 3, opacity: 0 }, ovT);
  F((t) => {
    let x = 0, on = 0;
    if (t >= t10b && t <= t10b + 1.3) { const k = (t - t10b) / 1.3, j = k < 0.5 ? 0 : 1, u = k < 0.5 ? k * 2 : k * 2 - 1; x = CX[j] + CW + 8 + (CX[j + 1] - 10 - CX[j] - CW - 8) * u; on = 1; }
    dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', MID); dot.setAttribute('opacity', on);
  });
  /* e10：同一个元表管着两张表 —— 两张表的头栏跟着记号一块一块亮 */
  focus(S2[1], t10, t10b);
  focus(S2[0], t10b, t10b + 1.1);
  focus(S2[1], t10b + 1.1, t12a + 0.5);
  /* e11：元表本身只是一张普通的表 —— 换成 Dog 这张普通表来讲 */
  focus(S2[2], t12a, t12b + 0.6);
  hlR(S2[1].rs[0], t11, t12b + 0.6); hlR(S2[1].rs[1], t11 + 0.15, t12b + 0.6);
  [S2[1].rs[0], S2[2].rs[0]].forEach((r, i) => { to(r.ks, t12a + i * 0.4, { color: NAVY, duration: 0.25 }); pulse(r.ks, t12a + i * 0.4, 1.15, 0.5, 'left center'); });
  const chip = (x, y, text, w) => { const e = h('div', 'abs', world); px(e, x, y, w, 88); e.style.border = '2px solid ' + NAVY; e.style.background = PAGE; const t = h('span', 'v', e, esc(text)); t.style.cssText = 'position:relative;display:block;text-align:center;font:500 34px/84px ' + MONO + ';color:' + NAVY; return e; };
  const cAdd = chip(120, 772, '__add', 220), cIdx = chip(460, 772, '__index', 220);
  fadeIn(cAdd, t12b, { d: 0.3 }); fadeIn(cIdx, t12b + 0.25, { d: 0.3 });
  /* 注解改成带墨色标题栏的框：出现与消失各算一次大变化 */
  const glF = frame(world, { x: 120, y: 596, w: 940, h: 152 });   /* 框底与右边「字符串元表」那个框齐平 */
  h('div', 'head', glF, '元方法');
  const gl = gloss(world, { x: 144, y: 690, w: 880, term: '元方法', text: '元表里以两个下划线开头的字段，大多对应一种操作' });
  fadeIn(glF, t13, { d: 0.35 }); fadeIn(gl, t13 + 0.1, { d: 0.35 });
  const lAdd = sans(world, 360, 786, '加法', { size: 38 }), lIdx = sans(world, 700, 786, '读一个不存在的键', { size: 38 });
  hl(cAdd, t14 - 0.2, t15 - 0.2); fadeIn(lAdd, t14, { d: 0.3 });
  hl(cIdx, t15 - 0.2, T('e16') + 0.1); fadeIn(lIdx, t15, { d: 0.3 });
  [S2[1].rs[0].ks, S2[2].rs[0].ks].forEach((e, i) => pulse(e, t15b + i * 0.2, 1.15, 0.5, 'left center'));      /* 链上那两个 __index：读不存在的键时轮到它们 */
  hlR(S2[1].rs[0], t15b, t16); hlR(S2[2].rs[0], t15b + 0.35, t16);                           /* 读一个不存在的键：链上两个 __index 挨个上场 */
  const mtF = frame(world, { x: 1140, y: 596, w: 420, h: 152, cls: 'navy' });
  h('div', 'head', mtF, '字符串元表');
  const mtK = h('div', 'abs', mtF); px(mtK, 24, 86, 200, 48);
  const mtKs = h('span', 'v', mtK, '__add'); mtKs.style.cssText = 'position:relative;display:inline-block;font:500 30px/48px ' + MONO + ';color:' + INK;
  const mtV = mono(mtF, 236, 86, 'function', { size: 30, color: KEY });
  const d10 = disc(world, { x: 1160, y: 780, d: 120, text: '"10"' });
  const p16 = mono(world, 1300, 796, '+', { size: 56, w: 500, color: INK });
  const c1 = cell(world, { x: 1360, y: 796, w: 96, h: 64, text: '1' }); c1.style.borderColor = NAVY;
  const ar16 = wire(ovT, [1472, 828], [1556, 828], { color: 'navy', w: 3 });
  const r11 = cell(world, { x: 1572, y: 786, w: 150, h: 110, text: '11', cls: 'solid' });
  const w16 = wire(ovT, [1220, 774], [1220, 752], { color: 'navy', w: 3 });
  [d10, p16, c1].forEach((e, i) => fadeIn(e, t16 + i * 0.12, { d: 0.3 }));
  [...S2.map((c) => c.g), L1, L2].forEach((e) => to(e, t16, { opacity: DIMT, duration: 0.4 }));           /* 讲字符串那一段时，查找链退后 */
  [...S2.map((c) => c.g), L1, L2].forEach((e) => to(e, t17, { opacity: 1, duration: 0.3 }));
  fadeIn(mtF, t16m, { d: 0.35 }); wireIn(w16, t16m + 0.2, 0.4); sfx('blip', t16m + 0.2, { g: 0.3 });
  hlIn(mtK, t16h, t17); pulse(mtK, t16h, 1.2);
  wireIn(ar16, t16r - 0.35, 0.35); pop(r11, t16r, { from: 1.25, g: 0 });

  /* ── 第四段（e17–e24）：rex:speak() 沿链一层层往上找 ── */
  [glF, gl, cAdd, cIdx, lAdd, lIdx, mtF, d10, p16, c1, ar16, r11, w16].forEach((e) => fade(e, t17, 0.3));
  const call = bandLine(world, 120, 620, 560, 'rex:speak()', { size: 40 });
  const call2 = bandLine(world, 120, 700, 560, 'rex.speak(rex)', { size: 40 });
  fadeIn(call.e, T('e17') + 0.05, { d: 0.3 }); lit(call, T('e17') + 0.05, T('e18') - 0.2);
  fadeIn(call2.e, T('e17', '简写') - 2.1, { d: 0.3 }); lit(call2, T('e17', '简写') - 2.1, T('e18') - 0.2);
  const fnL = bandLine(world, 700, 628, 620, 'luaV_finishget', { size: 34, color: INK });
  fadeIn(fnL.e, T('e19', '通用') - 0.1, { d: 0.3 }); lit(fnL, T('e19', '通用') - 0.1, T('e19', '元表') - 0.1);
  const tk2 = pill(CX[0] + CW - 24 - 150, CY + 12, 'speak', 150);
  pop(tk2, T('e17', '简写') - 0.4, { from: 1.2, g: 0 });
  const selfA = [wire(ovT, [921, 270], [921, 208], { color: 'navy', w: 5 }), wire(ovT, [1590, 270], [1590, 208], { color: 'navy', w: 5 })];
  /* e17–e24：查找链上一层层往上 —— 头栏跟着当前所在的那张表走 */
  focus(S2[0], T('e18') - 1.35, t19m);
  focus(S2[1], t19m, t22m);
  focus(S2[2], t22m, t24);
  hlR(S2[0].rs[0], t18, t19n); pulse(S2[0].rs[0].vs, t18, 1.2);
  appear(ST[0].g, t18b); keyed(ST[0].txS).at(t18b, { html: 'speak → nil' });
  lit(ST[0], t18b, t25);
  pulse(ST[0].txS, t19n, 1.2, 0.5, 'left center');
  to(tk2, t19m, { x: 610, duration: 0.5, ease: 'power2.inOut' });
  hlR(S2[1].rs[0], t19m + 0.5, t20a - 0.15, { out: 0.15 }); pulse(S2[1].rs[0].vs, t20a, 1.3); wireIn(selfA[0], t20a, 0.4);
  hlR(S2[1].rs[1], t20a, t21); pulse(S2[1].rs[1].vs, t20a, 1.2);
  appear(ST[1].g, t20a + 0.45); keyed(ST[1].txS).at(t20a + 0.45, { html: 'speak → nil' });
  lit(ST[1], t20a + 0.45, t25);
  pulse(ST[1].txS, t21, 1.2, 0.5, 'left center');
  to(tk2, t22m, { x: 1220, duration: 0.5, ease: 'power2.inOut' });
  hlR(S2[2].rs[0], t22i, t23a - 0.15, { out: 0.15 }); pulse(S2[2].rs[0].vs, t23a, 1.3); wireIn(selfA[1], t23a, 0.4);
  hlR(S2[2].rs[1], t23a, t23f); pulse(S2[2].rs[1].vs, t23a, 1.25);
  appear(ST[2].g, t23f + 0.5); keyed(ST[2].txS).at(t23f + 0.5, { html: 'speak → function' }); to(ST[2].txS, t23f + 0.5, { color: NAVY, duration: 0.2 }); lit(ST[2], t23f + 0.5, t25); sfx('chime', t23f + 0.5, { g: 0.35 });
  /* e24：一代一代往上问 —— 三张表的头栏挨个亮一遍 */
  focus(S2[0], t24 - 0.3, t24 + 0.6);
  focus(S2[1], t24 + 0.6, t24 + 1.6);
  focus(S2[2], t24 + 1.6, t25);
  /* 「一代一代往上问」：把这条链写出来 —— 成块出现、整块退场（像素闸门只认成块的深色变化） */
  const p24 = bandLine(world, 120, 580, 900, 'rex → Dog → Animal', { size: 40 });
  const p24a = T('e24') + 2.8, p24b = T('e25') - 0.35;
  F((t) => { const on = t >= p24a && t < p24b; p24.e.style.opacity = on ? '1' : '0'; p24.bar.style.opacity = on ? '1' : '0'; p24.sp.style.color = on ? '#FFFFFF' : NAVY; });
  to(tk2, t24, { x: 0, duration: 0.45, ease: 'power2.inOut' });
  to(tk2, t24a, { x: 610, duration: 0.45, ease: 'power2.inOut' });
  to(tk2, t24b, { x: 1220, duration: 0.45, ease: 'power2.inOut' });
  pulse(L1, t24c, 1.3, 0.6); pulse(L2, t24c + 0.2, 1.3, 0.6);

  /* ── 第五段（e25–e28）：lvm.c 里的 luaV_finishget 循环 ── */
  fade(call.e, T('e19'), 0.3); fade(call2.e, T('e19'), 0.3);
  [call.e, call2.e, fnL.e, ...selfA, ST[0].g, ST[1].g, ST[2].g].forEach((e) => fade(e, t25, 0.3));
  [S2[0].g, L1, P1].forEach((e) => to(e, t25, { opacity: DIMT, duration: 0.4 }));                     /* 这一段只看 Dog 与 Animal */
  [S2[0].g, S2[1].g, S2[2].g, L1, L2, P1].forEach((e) => to(e, t29, { opacity: 1, duration: 0.4 }));
  HUD.push([T('e25'), 'lvm.c']);
  const cbH = bandLine(world, 120, 536, 620, 'luaV_finishget', { size: 30, color: INK });
  const cb = code(world, { x: 120, y: 612, w: 1260, kind: 'c', size: 30, lines: [[295, '  for (loop = 0; loop < MAXTAGLOOP; loop++) {'], [311, '    if (ttisfunction(tm)) {  /* is metamethod a function? */'], [312, '      tag = luaT_callTMres(L, tm, t, key, val);  /* call it */'], [315, '    t = tm;  /* else try to access \'tm[key]\' */']] });
  cb.rows.forEach((r) => { r.firstChild.style.color = KEY; });
  const hlC = (row, t0, t1 = Infinity, o = {}) => {                                              /* 代码行的高亮：条与行并列，行号与代码仍是一行 */
    if (!row._sb) { const b = h('i', 'bar', row.parentNode); row.parentNode.insertBefore(b, row.parentNode.firstChild); /* 垫条排在所有行之前，行（定位元素）才画在条上面 */ b.style.top = row.offsetTop + 'px'; b.style.bottom = 'auto'; b.style.height = row.offsetHeight + 'px'; row._sb = b; }
    win(row, row._sb, t0, t1 === Infinity ? null : t1, o);
  };                                       /* 行号压淡紫条要够深 */
  fadeIn(cbH.e, T('e25') + 0.8, { d: 0.3 }); lit(cbH, T('e25') + 0.8, T('e26'));
  wipe(cb.el, T('e25') + 0.1, { dir: 'l', d: 0.7 }); sfx('whoosh', T('e25') + 0.1, { g: 0.3 });
  const loopA = path(ovT, 'M1388,784 C1446,784 1446,648 1388,648', 'orbit', { w: 3, dashed: '9 8' });
  hlC(cb.rows[0], t25l, T('e26') - 0.1);
  /* 「就是这样一个循环」：把循环在做的事写出来 —— 成块出现、整块退场（像素闸门只认成块的深色变化） */
  const p25 = bandLine(world, 766, 536, 1000, '沿着元表一层层往上问', { size: 38 });
  const p25a = T('e25') + 1.67, p25b = T('e26') - 0.15;
  F((t) => { const on = t >= p25a && t < p25b; p25.e.style.opacity = on ? '1' : '0'; p25.bar.style.opacity = on ? '1' : '0'; p25.sp.style.color = on ? '#FFFFFF' : NAVY; });
  fromTo(loopA, t25l + 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: true });
  /* 循环的三个分支：每个分支一个带墨色标题栏的小框 —— 出现与消失各算一次大变化 */
  const a2F = frame(world, { x: 1470, y: 600, w: 330, h: 108 });
  h('div', 'head', a2F, '函数');
  const a2 = sans(world, 1488, 672, '拿表和键去调用', { color: KEY, size: 28 });
  const a3F = frame(world, { x: 1470, y: 720, w: 330, h: 108 });
  h('div', 'head', a3F, '表');
  const a3 = sans(world, 1488, 792, '到那张表里接着找', { color: KEY, size: 28 });
  const a1F = frame(world, { x: 1470, y: 840, w: 330, h: 92 });
  h('div', 'head', a1F, '最多 2000 层');
  to(L2, t26, { opacity: DIMT, duration: 0.4 });                       /* 代码那段不再讲元表指针 */
  [S2[1].g, S2[2].g, L2].forEach((e) => to(e, t28, { opacity: DIMT, duration: 0.4 })); fade(tk2, t28, 0.25);   /* e28 只看循环与上限：整条查找链退后 */
  hlC(cb.rows[1], t26, t26 + 1.8); hlC(cb.rows[2], t26 + 0.3, t26 + 1.8);
  fadeIn(a2F, t26, { d: 0.3 }); fadeIn(a2, t26, { d: 0.3 }); pulse(a2, t26 + 1.1, 1.15, 0.5);
  hlC(cb.rows[3], t27, t29); fadeIn(a3F, t27, { d: 0.3 }); fadeIn(a3, t27, { d: 0.3 });
  to(tk2, t27, { x: 610, duration: 0.4, ease: 'power2.inOut' }); pulse(S2[1].rs[0].vs, t27 + 0.4, 1.25);
  to(tk2, t27b, { x: 1220, duration: 0.4, ease: 'power2.inOut' }); hlR(S2[2].rs[1], t27b + 0.4, t28); pulse(S2[2].rs[1].vs, t27b + 0.4, 1.2);   /* e28 整条查找链退场：这行的条先撤 —— 条亮着的这段时间宿主不能被压淡 */
  to(loopA, t28, { opacity: DIMT, duration: 0.25 }); to(loopA, t28 + 0.3, { opacity: 1, duration: 0.35 });
  hlC(cb.rows[0], t28m, t29); fadeIn(a1F, t28m, { d: 0.3 });

  /* ── 第六段（e29–e30）：__newindex 只在键不存在时触发 ── */
  [cbH.e, cb.el, a1F, a2F, a3F, a2, a3, loopA, tk2].forEach((e) => fade(e, t29, 0.3));
  const wp = pill(CX[0] + CW - 24 - 196, CY + 12, 'color =', 196, true);      /* 写入的记号：反白 */
  pop(wp, T('e29') + 0.05, { from: 1.2, g: 0.35 });
  to(wp, t29m, { x: 610, duration: 0.45, ease: 'power2.inOut' }); keyed(wp).at(t29m + 0.42, { html: '__newindex' });
  focus(S2[1], T('e29') + 0.05, t31);
  hlR(S2[1].rs[0], t29m + 0.45, t29m + 0.75, { d: 0.12, out: 0.12 }); hlR(S2[1].rs[1], t29m + 0.75, t29m + 1.05, { d: 0.12, out: 0.12 });
  again(ST[1].g, t29m + 1.05, 0.01); keyed(ST[1].txS).at(t29m + 1.05, { html: '__newindex → nil' }); lit(ST[1], t29m + 1.05, t31);
  hlR(S2[0].rs[0], t30, t31); pulse(S2[0].rs[0].vs, t30, 1.2);
  again(ST[0].g, t30n, 0.01); keyed(ST[0].txS).at(t30n, { html: 'color：键不在 rex 里' }); lit(ST[0], t30n, t31);
  fade(wp, t30e, 0.25);
  const wp2 = pill(CX[0] + CW - 24 - 196, CY + 12, 'name =', 196, true);
  pop(wp2, t30e + 0.2, { from: 1.2, g: 0 });
  pulse(S2[0].rs[0].vs, t30e + 0.4, 1.3);
  keyed(ST[0].txS).at(t30e + 0.55, { html: 'name：键已在 → 直接写入' });

  /* ── 第七段（e31–e36）：表头 flags 字节记住「没有这个元方法」 ── */
  fade(wp2, t31, 0.25); fade(ST[0].g, t31, 0.3);
  const np = pill(1010, 556, '__newindex', 196);   /* 键名记号：放在 Dog 卡片下方，不压它正在讲的头栏 */
  pop(np, T('e31') + 0.15, { from: 1.2, g: 0 });

  const tally = mono(ST[1].g, 344, 262, '', { size: 28, color: KEY });
  const look = (t, n) => { hlR(S2[1].rs[0], t, t + 0.3, { d: 0.12, out: 0.12 }); hlR(S2[1].rs[1], t + 0.3, t + 0.6, { d: 0.12, out: 0.12 }); keyed(tally).at(t + 0.6, { html: '×' + n }); pulse(np, t, 1.15, 0.45); };
  look(t31h, 1); sfx('tick', t31h, { g: 0.25 });
  look(T('e32') + 0.2, 2); look(T('e32', '白查') - 0.25, 3);
  /* e31：每次找元方法都要在元表里按名字查一次哈希 —— 查的那一行亮起来 */
  hlR(S2[1].rs[0], t31m + 0.5, t31h, { out: 0.2 });
  focus(S2[1], t31m + 0.5, t35b);
  fade(np, t33, 0.25); fade(tally, t33, 0.25);
  [S2[0].g, S2[2].g, L1, P1].forEach((e) => to(e, t33 + 0.1, { opacity: DIMT, duration: 0.4 }));         /* 只看 Dog 与它的表头 */
  HUD.push([T('e33'), 'ltable.h']);
  const BX = 120, BY = 664, BW = 150, BG = 6;
  const byte = h('div', 'abs', world); px(byte, BX, BY, 8 * (BW + BG), 72);
  const noRow = h('div', 'abs', world); px(noRow, BX, BY + 80, 8 * (BW + BG), 36);
  const nmBar = barOf(world, BX, BY + 122, 6 * (BW + BG), 36);      /* 垫条排在名字行之前：一行六个名字仍算一段文字 */
  const nmRow = h('div', 'abs', world); px(nmRow, BX, BY + 122, 6 * (BW + BG), 36);
  const bits = [], nms = [];
  for (let i = 0; i < 8; i++) {
    const b = h('span', 'bit', byte, '<span class="v">0</span>');
    css(b, { position: 'relative', display: 'inline-block', boxSizing: 'border-box', width: BW + 'px', height: '72px', marginRight: BG + 'px', lineHeight: '68px', textAlign: 'center', verticalAlign: 'top' });
    bits.push(b);
    const n = h('span', '', noRow, String(i)); css(n, { display: 'inline-block', width: BW + 'px', marginRight: BG + 'px', font: '400 28px/36px ' + MONO, color: KEY, textAlign: 'center' });
    /* 名字那一格：__newindex 有十个字符，比格子宽 —— 高亮条得贴着字走，条画在字本身上（字自己撑开，条就包住字） */
    if (i < 6) {
      const m = h('span', '', nmRow, ''); css(m, { position: 'relative', display: 'inline-block', width: BW + 'px', marginRight: BG + 'px', font: '400 28px/36px ' + MONO, color: NAVY, textAlign: 'center' });
      const mi = h('span', 'v mname', m, ''); mi.style.position = 'relative'; mi.style.display = 'inline-block';
      /* 字要单独包一层：条是绝对定位的，直接写在 mi 里的字会被条盖住（白字压深蓝底＝看不见，
         六个名字里亮着的反而看不见）。字自己也定位过 —— 同一层里后画的压住先画的。 */
      const mt = h('span', 'mtxt', mi, EV[i]); mt.style.position = 'relative';
      m._mi = mi; nms.push(m);
    }
  }
  const lead = wire(ovT, [960, 534], [960, 658], { color: 'ink', w: 2.5, arrow: false });
  /* flags：带墨色标题栏的框 —— 出现与消失各算一次大变化 */
  const flF = frame(world, { x: 1400, y: 596, w: 400, h: 132 });
  h('div', 'head', flF, 'flags');
  const flS = sans(world, 1418, 668, 'Dog 的表头，1 个字节', { color: KEY, size: 28 });
  const lowB = brk(world, { x: BX, y: BY + 164, w: 6 * (BW + BG) - BG, color: 'navy', drop: 14, below: true, text: '低 6 位', cls: 'navy' });
  fadeIn(byte, t33 + 0.1, { d: 0.3 });
  wireIn(lead, t33 + 0.35, 0.4); fadeIn(flF, t33f, { d: 0.3 }); fadeIn(flS, t33f + 0.15, { d: 0.3 });
  fadeIn(noRow, t33l, { d: 0.25 });
  fadeIn(nmRow, t33n, { d: 0.25 }); lit({ e: nmRow, bar: nmBar }, t33n, t34);
  fadeIn(lowB, t33n + 1.2, { d: 0.3 });
  again(np, t34, 0.2); pulse(np, t34 + 0.15, 1.2, 0.5);
  hlR(S2[1].rs[0], t34 + 0.15, t34 + 0.45, { d: 0.12, out: 0.12 }); hlR(S2[1].rs[1], t34 + 0.45, t34 + 0.75, { d: 0.12, out: 0.12 });
  keyed(bits[1].firstChild).at(t34b, { html: '1' }); pulse(bits[1], t34b, 1.25, 0.5); sfx('blip', t34b, { g: 0.4 });
  /* e34「就把那一位设成 1」：那一位翻成 1 之后要有一次看得见的成块变化 —— 一块深蓝底白字的牌子标出
     「查不到 → 这一位记 1」，在 __newindex 记号滑到这一位上方之前退场（像素闸门只认成块的深色变化）。 */
  const p34 = bandLine(world, 120, 552, 460, '查不到 → 这一位记 1', { size: 38 });
  const p34a = T('e34') + 2.0, p34b = t35 - 0.07;
  F((t) => { const on = t >= p34a && t < p34b; p34.e.style.opacity = on ? '1' : '0'; p34.bar.style.opacity = on ? '1' : '0'; p34.sp.style.color = on ? '#FFFFFF' : NAVY; });
  to(np, t35, { x: 253 - 1010, y: 596 - 556, duration: 0.6, ease: 'power2.inOut' });
  pulse(bits[1], t35a, 1.2, 0.5);
  /* 这一位是 1：不再查哈希 —— 又一个带墨色标题栏的框 */
  const flNF = frame(world, { x: 1400, y: 744, w: 400, h: 116 });
  h('div', 'head', flNF, '这一位是 1');
  const flN = sans(world, 1418, 816, '不再查哈希', { color: KEY, size: 28 });
  fadeIn(flNF, t35b, { d: 0.3 }); fadeIn(flN, t35b + 0.1, { d: 0.3 });
  to(S2[1].g, t35b, { opacity: DIMT, duration: 0.4 }); to(S2[1].g, T('e36') - 0.2, { opacity: 1, duration: 0.4 });
  HUD.push([t36, 'ltm.c']);
  fade(np, t36, 0.25);
  [[0, t36a], [1, t36a + 0.9], [5, t36b]].forEach(([i, t]) => { hlIn(nms[i]._mi, t, t36c - 0.5); pulse(nms[i]._mi, t, 1.25, 0.5); });
  /* 整行的实心底色一直压到 t36c：原来提前 0.15 秒收掉，那 0.15 秒里六个名字的白字没了来源
     （行上的 .hlon 一撤，名字自己也还没亮），白字闪成深蓝又闪回白。 */
  lit({ e: nmRow, bar: nmBar }, t36b, t36c);                      /* 这 6 种元方法各有一位记性：整行压实心深蓝 */
  nms.forEach((e, i) => { hlIn(e._mi, t36c, T('e37') - 0.4); pulse(e._mi, t36c + i * 0.1, 1.2, 0.45); });

  /* ── 第八段（e37–e40）：ADD 的快路走不通，落进 MMBIN ── */
  [flF, flS, flNF, flN, byte, noRow, nmRow, lowB, lead, ...S2.map((c) => c.g), ST[1].g, P1, P2b, L1, L2].forEach((e) => fade(e, t37, 0.3));
  HUD.push([T('e37'), 'lvm.c']);
  [...S1.map((c) => c.g), plus].forEach((e, i) => again(e, T('e37') + 0.05 + i * 0.06));
  wireIn(P2c, T('e37') + 0.5, 0.5);
  wireIn(P0b, T('e37') + 0.8, 0.7);
  const mmC = cell(world, { x: 120, y: 750, w: 190, h: 110, text: 'MMBIN' });
  mmC.style.borderColor = NAVY;
  pop(mmC, t37m, { from: 1.2, g: 0.4 });
  const addC = cell(world, { x: 120, y: 596, w: 190, h: 104, text: 'ADD', cls: 'solid' });
  pop(addC, t38, { from: 1.2, g: 0 }); pulse(plus, t38 + 0.1, 1.3, 0.5);
  S1[0].rs.forEach((r) => hlR(r, t38, t38f)); S1[1].rs.forEach((r) => hlR(r, t38, t38f));   /* 快路走不通：两个操作数的字段没被读 */
  const fastL = wire(ovT, [316, 648], [520, 648], { color: 'red', w: 3 }), fastX = svg('path', { d: 'M534,624 L572,672 M572,624 L534,672', stroke: INK, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, ovT);
  wireIn(fastL, t38f, 0.5); fromTo(fastX, t38f + 0.45, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  const fall = wire(ovT, [195, 706], [195, 744], { color: 'red', w: 4 });
  wireIn(fall, t38d, 0.5); pulse(mmC, t38d + 0.5, 1.15, 0.5); sfx('beep', t38d, { g: 0.3 });
  /* 底色与字色同帧硬切：补间的半路是「深蓝字压正在退的深蓝底」，同色压同色，字就没了（1.7:1）。
     状态只由 t 决定，正放倒放一致。ADD 走完退回白底，MMBIN 执行时压实心深蓝，那一位由 0 变 1。 */
  const SWAP = [];
  F((t) => {
    for (const [el, tx, t0, onBg, onFg, offBg, offFg, bd] of SWAP) {
      const lit = t >= t0;
      const bg = lit ? onBg : offBg, fg = lit ? onFg : offFg;
      if (el.style.backgroundColor !== bg) el.style.backgroundColor = bg;
      if (el.style.borderColor !== bd) el.style.borderColor = bd;
      if (tx && tx.style.color !== fg) tx.style.color = fg;
    }
  });
  SWAP.push([addC, addC.firstChild, t38d, PAGE, NAVY, NAVY, PAGE, NAVY]);
  SWAP.push([mmC, mmC.firstChild, t38d + 1.6, NAVY, PAGE, PAGE, NAVY, NAVY]);
  SWAP.push([bits[1], bits[1].firstChild, t34b, INK, PAGE, PAGE, INK, INK]);
  const evC = cell(world, { x: 340, y: 750, w: 150, h: 110, text: '6', cls: 'solid' });
  const eqL = bandLine(world, 520, 778, 600, '事件号 6 = __add', { size: 34 });
  pop(evC, t39, { from: 1.25, g: 0.4 }); fadeIn(eqL.e, t39 + 0.5, { d: 0.3 }); lit(eqL, t39 + 0.5, Infinity);
  to(addC, t39, { opacity: DIMT, duration: 0.4 });
  const ord = [cell(frames[0], { x: CW - 64, y: CH - 64, w: 40, h: 40, text: '1' }), cell(frames[1], { x: CW - 64, y: CH - 64, w: 40, h: 40, text: '2' })];
  ord.forEach((e) => { e.style.borderColor = NAVY; e.style.fontSize = '28px'; });
  pop(ord[0], t40a, { from: 1.3, g: 0.3 });
  /* 压暗一下再抬回来：两段都写死起点（to() 的起点取「第一次渲染到它时」的值，跳播时起点会漂），
     抬回放慢到 0.6 秒 —— 压暗 0.2 秒就抬回时，同一个亮度会在三四帧里转一圈，看着像闪。 */
  fromTo(P0b, t40a, { opacity: 1 }, { opacity: 0.25, duration: 0.2, ease: 'power3.out' });
  fromTo(P0b, t40a + 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.6, ease: 'power3.in', immediateRender: false });
  pop(ord[1], t40b, { from: 1.3, g: 0 }); to(P2c, t40b, { opacity: 0.25, duration: 0.2 }); to(P2c, t40b + 0.25, { opacity: 1, duration: 0.3 });
  /* e40：依次到两个操作数的元表里找 —— 两个操作数的表挨个成为此刻正在讲的那一张 */
  focus(S1[0], t40a, t40b);
  focus(S1[1], t40b, t40c);
  focus(S1[2], t40c, T('e41') - 0.4);
  hlR(S1[2].rs[0], t40c, T('e41') - 0.4); pulse(S1[2].rs[0].vs, t40c, 1.25);
  to(res[0], t40c - 0.6, { x: 74, duration: 0.01 }); to(res[1], t40c - 0.6, { x: 74, duration: 0.01 });   /* 结果挪到叉号右边，别压住它 */
  again(res[0], t40c + 0.5, 0.01); again(res[1], t40c + 0.65, 0.01); pulse(res[0], t40c + 0.5, 1.25, 0.45); pulse(res[1], t40c + 0.65, 1.25, 0.45);

  /* ── 第九段（e41）：Lua 一共 25 种元方法事件 ── */
  [...frames, ...S1.map((c) => c.g), plus, ...res, ...ord, P0b, P2c, addC, mmC, evC, eqL.e, fastL, fastX, fall].forEach((e) => fade(e, t41, 0.3));
  const GX = 120, GY = 236, GW = 336, GH = 62;
  const gb = h('div', 'abs', world); px(gb, GX, GY);
  const bars = EV.slice(0, 6).map((n, i) => { const c = Math.floor(i / 5), r = i % 5, b = h('div', 'abs', gb); px(b, c * GW - 10, r * GH + 2, n.length * 18 + 20, 42); b.style.background = HL; return b; });
  /* 25 个事件名：五块一行，e41 一开始全部铺开；正在讲的一行整行压实心深蓝 */
  const rows = [0, 1, 2, 3, 4].map((r) => {
    const bar = barOf(world, GX, GY + r * GH, 1680, 46);            /* 垫条排在行之前：一行五个名字仍算一段文字 */
    const e = h('div', 'abs', world); px(e, GX, GY + r * GH, 1680, 46);
    for (let c = 0; c < 5; c++) { const sp = h('span', '', e, EV[c * 5 + r]); sp.style.cssText = 'position:relative;display:inline-block;width:' + GW + 'px;font:400 30px/46px ' + MONO + ';color:' + NAVY; }
    return { e, bar };
  });
  /* 行高亮：底色要么整块深蓝（配白字），要么没有 —— 半透明的深蓝底上白字只有 3~4:1，看不清 */
  const RW = new Map();
  const litRow = (row, a, b) => { const w = RW.get(row) || []; w.push([a, b]); RW.set(row, w); };
  F((t) => {
    for (const [row, wins] of RW) {
      let on = false;
      for (const [a, b] of wins) if (t >= a && t < b) on = true;
      row.bar.style.opacity = on ? '1' : '0';
      row.e.classList.toggle('hlon', on);
    }
  });
  const tE41 = T('e41');
  rows.forEach((r, i) => { fadeIn(r.e, tE41 + i * 0.05, { d: 0.25 }); litRow(r, tE41 + 0.15 + i * 0.22, tE41 + 0.7 + i * 0.22); });
  /* 结论：TM_N 25 种元方法事件 —— 一行摆开，基线对齐，字号成级数 */
  const concl = h('div', 'abs', world); px(concl, 120, 588, 640, 140);
  css(concl, { display: 'flex', alignItems: 'baseline', gap: '28px' });
  const nL = h('span', '', concl, 'TM_N'); nL.style.cssText = 'position:relative;font:500 44px/1 ' + MONO + ';color:' + INK;
  const n25 = h('span', 't-big', concl, '25');
  const nT = h('span', '', concl, '种元方法事件'); nT.style.cssText = 'position:relative;font:500 38px/1 "Inter", "Sans SC";color:' + INK;
  fadeIn(concl, t41n - 0.35, { d: 0.3 }); pop(n25, t41n - 0.15, { from: 1.2, g: 0.5 });
  /* 前 6 种：名字底下垫一块浅紫（等行高亮退干净再铺，免得被深蓝条盖住） */
  bars.forEach((b, i) => fromTo(b, t41n + 1.0 + i * 0.05, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: true }));
  const sw = h('div', 'abs', world); px(sw, 790, 644, 44, 30); sw.style.background = HL;
  /* 「前 6 种：flags 记着「没有」」「其余 19 种：每次照常查」：两句各一块深蓝底白字的牌子，成块出现
     （像素闸门只认成块的深色变化；淡入的浅紫与灰字测不到）。 */
  const p41a = bandLine(world, 860, 628, 500, '前 6 种：flags 记着「没有」', { size: 34 });
  const p41b = bandLine(world, 860, 716, 500, '其余 19 种：每次照常查', { size: 34 });
  const p41aOn = tE41 + 2.0, p41bOn = tE41 + 2.9;
  F((t) => {
    const a = t >= p41aOn, b = t >= p41bOn;
    sw.style.opacity = a ? '1' : '0';
    p41a.e.style.opacity = a ? '1' : '0'; p41a.bar.style.opacity = a ? '1' : '0'; p41a.sp.style.color = a ? '#FFFFFF' : NAVY;
    p41b.e.style.opacity = b ? '1' : '0'; p41b.bar.style.opacity = b ? '1' : '0'; p41b.sp.style.color = b ? '#FFFFFF' : NAVY;
  });

  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));
  world.appendChild(ovT);
});
