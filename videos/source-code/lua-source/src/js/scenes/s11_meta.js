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
  const world = h('div', 'world', root);
  makeCamera(world);
  const ovT = overlay(world);
  const HL = '#D0D0FF', PAGE = '#FFFFFF', MONO = '"Mono", "Sans SC"', KEY = '#5A5A5A';
  const sty = h('style', '', document.head);
  sty.textContent = [
    '.mname.hlon{color:#FFFFFF !important;}',
    '.mt-card{position:absolute;box-sizing:border-box;background:#FFFFFF;}',
    '.mt-card > svg.mt-3d{position:absolute;left:0;top:0;overflow:visible;pointer-events:none;}',
    '.mt-hd-tint{position:absolute;left:2px;top:2px;right:2px;height:56px;background:#E8E9FF;border-bottom:2px solid #000080;box-sizing:border-box;}',
    '.mt-branch{position:absolute;box-sizing:border-box;background:#F6F7FC;border:2px solid #CCCCCC;border-left:8px solid #000080;}',
    '.mt-branch-hd{position:absolute;left:0;top:0;right:0;height:40px;background:#E8E9FF;border-bottom:1px solid #D0D0FF;padding:0 16px;font:600 28px/40px "Mono","Sans SC";color:#000080;box-sizing:border-box;}',
    '.mt-branch-bd{position:absolute;left:16px;top:48px;right:12px;font:400 28px/1.3 "Inter","Sans SC";color:#5A5A5A;}',
    '.mt-probe{position:absolute;box-sizing:border-box;background:#F6F7FC;border:2px solid #000080;border-left:8px solid #000080;}',
    '.mt-probe-hd{position:absolute;left:18px;top:12px;font:600 28px/1.2 "Inter","Sans SC";color:#000080;}',
    '.mt-leg-lav{position:absolute;box-sizing:border-box;background:#D0D0FF;border:2px solid #000080;border-left:10px solid #000080;padding:0 22px;display:flex;align-items:center;font:500 32px/1.2 "Inter","Sans SC";color:#000080;}',
    '.mt-leg-sheet{position:absolute;box-sizing:border-box;background:#F6F7FC;border:2px solid #CCCCCC;border-left:10px solid #5A5A5A;padding:0 22px;display:flex;align-items:center;font:500 32px/1.2 "Inter","Sans SC";color:#000000;}',
  ].join('\n');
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
      F((t) => {
        let on = false, x0 = 0, y0 = Infinity;
        for (const [x, y] of W) if (t >= x && (y == null || t < y)) { on = true; x0 = x; y0 = y == null ? Infinity : y; break; }
        if (on && effOp(host) < BARGATE) on = false;
        const ov = on ? '1' : '0';
        if (bar.style.opacity !== ov) bar.style.opacity = ov;
        if (on !== host._hlon) { host._hlon = on; host.classList.toggle('hlon', on); }
        if (on) softenCode(bar, t, x0, y0);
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

  /* ── 主画面：三张表卡片（斜二测 3D 建筑框 + 淡紫顶栏，位置全章不变）与蓝线的元表指针 ── */
  const CX = [120, 730, 1340], CY = 200, CW = 460, CH = 330, MID = CY + 165;
  const frames = CX.map((x) => {
    const f = h('div', 'abs mt-card', world); px(f, x, CY, CW, CH);
    const sv = svg('svg', { class: 'mt-3d', width: CW, height: CH, viewBox: `0 0 ${CW} ${CH}` }, f);
    obox(sv, 0, 0, CW, CH, 12, { front: '#FFFFFF', top: '#E8E9FF', side: '#C5C8EC', stroke: NAVY, text: NAVY }, { sw: 2 });
    return f;
  });
  const card = (fr, title, rows, tag) => {
    const g = h('div', 'abs', fr); px(g, 0, 0, CW, CH);
    h('div', 'mt-hd-tint', g);                                         /* 建筑淡紫顶栏底 */
    const hbar = barOf(g, 2, 2, CW - 4, 54);                           /* 头栏：此刻正在讲的那张表 */
    const ti = txt(g, 22, 8, '');
    const tiS = h('span', 'v', ti, esc(title)); tiS.style.cssText = 'position:relative;display:inline-block;font:500 34px/44px ' + MONO + ';color:' + NAVY;
    if (tag) { const sp = h('span', 'v', ti, ''); sp.style.cssText = 'position:relative;display:inline-block;font:400 28px/44px ' + MONO + ';color:' + KEY + ';margin-left:18px'; sp.textContent = tag; }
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
  const t29m = T('e29', '元方法') - 0.2, t30 = T('e30') + 0.1, t30n = T('e30', '不存在') - 0.2, t30e = T('e30', '已有') - 0.25, t31 = T('e31') + 0.3;   /* e30 的两种写入结果多留 0.6 秒读完（readable：需 3.1 秒） */
  const t31m = T('e31', '元表') - 0.2, t31h = T('e31', '哈希') - 0.5;
  const t33 = T('e33') - 0.3, t33x = t33 + 0.3, t33f = T('e33', 'flags') - 0.2, t33l = T('e33', '低') - 0.2, t33n = T('e33', '各对') - 0.2;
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
  /* 「另一组表」：三张卡片的内容一起换上（卡框一直在，不留两只空框等旁白）；「rex 是一只狗」时才连上元表指针 */
  fadeIn(S2[0].g, T('e4') - 0.05, { d: 0.35 });
  fadeIn(S2[1].g, T('e4') + 0.1, { d: 0.35 });
  fadeIn(S2[2].g, T('e4') + 0.25, { d: 0.35 });
  wireIn(P1, tDog + 0.1, 0.5); fadeIn(L1, tDog + 0.4, { d: 0.3 }); sfx('blip', tDog + 0.1, { g: 0.35 });
  wireIn(P2b, tDog + 0.65, 0.5); again(L2, tDog + 0.95, 0.3);
  /* e4：rex → Dog → Animal 三张表依次成为「此刻正在讲的那一张」 */
  focus(S2[0], T('e4') - 0.05, tDog);
  focus(S2[1], tDog, tDog + 0.55);
  focus(S2[2], tDog + 0.55, T('e5', '自己'));   // r11：原先亮到 e5 的「名字」前，e5 讲的是 rex 自己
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
  // r11：e5「它自己只有一个名字」讲的是 rex 自己，原先把 Dog 牌从 e5 亮到 e7，rex 与 name 行整句没亮
  focus(S2[0], T('e5', '自己'), T('e6') - 0.1);
  hlR(S2[0].rs[0], T('e5', '名字') - 0.3, T('e6') - 0.2); pulse(S2[0].rs[0].vs, T('e5', '名字') - 0.3, 1.2);
  focus(S2[1], T('e6') - 0.1, T('e7'));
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
  /* 注解：Lua 冷瓷底 + 8px 深蓝左轨（去掉沉重的 64px 黑色顶栏） */
  const gl = gloss(world, { x: 120, y: 608, w: 940, term: '元方法', text: '元表里以两个下划线开头的字段，大多对应一种操作' });
  css(gl, { borderLeft: '8px solid ' + NAVY, borderTop: '1px solid #D0D0FF', borderRight: '1px solid #D0D0FF', borderBottom: '1px solid #D0D0FF', padding: '22px 26px', fontSize: '30px' });
  fadeIn(gl, t13, { d: 0.35 });
  const lAdd = sans(world, 360, 786, '加法', { size: 38 }), lIdx = sans(world, 700, 786, '读一个不存在的键', { size: 38 });
  hl(cAdd, t12b + 0.35, t13 + 0.3);
  hl(cIdx, t13 + 0.3, t14 - 0.35);
  hl(cAdd, t14 - 0.2, t15 - 0.2); fadeIn(lAdd, t14, { d: 0.3 });
  hl(cIdx, t15 - 0.2, T('e16') + 0.1); fadeIn(lIdx, t15, { d: 0.3 });
  hl(cAdd, T('e16', '加'), t16h);
  [S2[1].rs[0].ks, S2[2].rs[0].ks].forEach((e, i) => pulse(e, t15b + i * 0.2, 1.15, 0.5, 'left center'));
  hlR(S2[1].rs[0], t15b, t16); hlR(S2[2].rs[0], t15b + 0.35, t16);
  const mtF = h('div', 'abs mt-branch', world); px(mtF, 1140, 596, 420, 152);
  mtF.style.borderColor = NAVY; mtF.style.background = PAGE;
  const mtHd = h('div', 'mt-branch-hd', mtF, '字符串元表');
  const mtK = h('div', 'abs', mtF); px(mtK, 20, 76, 196, 48);
  const mtKs = h('span', 'v', mtK, '__add'); mtKs.style.cssText = 'position:relative;display:inline-block;padding:0 10px;font:500 30px/48px ' + MONO + ';color:' + NAVY;
  const mtV = mono(mtF, 228, 76, 'function', { size: 30, color: KEY });
  const d10 = disc(world, { x: 1160, y: 780, d: 120, text: '"10"' });
  const p16 = mono(world, 1300, 796, '+', { size: 56, w: 500, color: INK });
  const c1 = cell(world, { x: 1360, y: 796, w: 96, h: 64, text: '1' }); c1.style.borderColor = NAVY;
  const ar16 = wire(ovT, [1472, 828], [1556, 828], { color: 'navy', w: 3 });
  const r11 = cell(world, { x: 1572, y: 786, w: 150, h: 110, text: '11', cls: 'solid' });
  const w16 = wire(ovT, [1220, 774], [1220, 752], { color: 'navy', w: 3 });
  [d10, p16, c1].forEach((e, i) => fadeIn(e, t16 + i * 0.12, { d: 0.3 }));
  [...S2.map((c) => c.g), L1, L2].forEach((e) => to(e, t16, { opacity: DIMT, duration: 0.4 }));
  [...S2.map((c) => c.g), L1, L2].forEach((e) => to(e, t17, { opacity: 1, duration: 0.3 }));
  fadeIn(mtF, t16m, { d: 0.35 }); wireIn(w16, t16m + 0.2, 0.4); sfx('blip', t16m + 0.2, { g: 0.3 });
  let mtHdOn = null;
  F((t) => {
    const on = t >= t16h && t < t17;
    if (on === mtHdOn) return;
    mtHdOn = on;
    mtHd.style.backgroundColor = on ? NAVY : '#E8E9FF';
    mtHd.style.color = on ? PAGE : NAVY;
  });
  hlIn(mtK, t16h, t17); pulse(mtK, t16h, 1.2);
  wireIn(ar16, t16r - 0.35, 0.35); pop(r11, t16r, { from: 1.25, g: 0 });

  /* ── 第四段（e17–e24）：rex:speak() 沿链一层层往上找 ── */
  [gl, cAdd, cIdx, lAdd, lIdx, mtF, d10, p16, c1, ar16, r11, w16].forEach((e) => fade(e, t17, 0.3));
  const call = bandLine(world, 120, 620, 560, 'rex:speak()', { size: 40 });
  const call2 = bandLine(world, 120, 700, 560, 'rex.speak(rex)', { size: 40 });
  fadeIn(call.e, T('e17') + 0.05, { d: 0.3 }); lit(call, T('e17') + 0.05, T('e18') - 0.2);
  fadeIn(call2.e, T('e17', '简写') - 2.1, { d: 0.3 }); lit(call2, T('e17', '简写') - 2.1, T('e18') - 0.2);
  const fnL = bandLine(world, 700, 628, 620, 'luaV_finishget', { size: 34, color: INK });
  /* 「转去通用的处理」时亮出它的名字，说到「查 rex 的元表」就收起：不在下面悬一个没人解释的黑字标签（e25 再正式介绍这个循环） */
  fadeIn(fnL.e, T('e19', '通用') - 0.1, { d: 0.3 }); lit(fnL, T('e19', '通用') - 0.1, T('e19', '元表') + 0.1);
  fade(fnL.e, T('e19', '元表') + 0.1, 0.3);
  // 查找进行时保留发起查找的表达式，便于对照链上的键和最后传入的实参。
  const lookup = code(world, { x: 120, y: 604, w: 516, kind: 'lua', size: 36, ln: false,
    lines: [[null, 'rex:speak()'], [null, 'rex.speak(rex)']] });
  fadeIn(lookup.el, T('e19') + 0.34);
  fade(lookup.el, t24 - 0.72, 0.45);
  const tk2 = pill(CX[0] + CW - 24 - 150, CY + 10, 'speak', 150);
  // 沿 __index 链换表时，从表头上方经过，避开 Dog 和 Animal 的名字。
  const moveKey = (el, t, x, duration) => {
    to(el, t, { x, duration, ease: 'power2.inOut' });
    const d = duration * 0.32;
    /* 抬起 62px：越过卡片标题，又不碰到上方的导读句（抬 76px 时记号顶边压到导读句的字脚） */
    to(el, t, { y: -62, duration: d, ease: 'power2.out' });
    to(el, t + duration - d, { y: 0, duration: d, ease: 'power2.in' });
  };
  pop(tk2, T('e17', '简写') - 0.4, { from: 1.2, g: 0 });
  /* 指向自身的 __index 回路：从 __index 行左侧平顺弯回表头左侧，绝不刺穿 Dog / Animal 标题文字 */
  const selfA = [
    path(ovT, 'M730,298 C672,298 672,228 726,228', 'navy', { w: 4 }),
    path(ovT, 'M1340,298 C1282,298 1282,228 1336,228', 'navy', { w: 4 }),
  ];
  /* e17–e24：查找链上一层层往上 —— 头栏跟着当前所在的那张表走 */
  focus(S2[0], T('e18') - 1.35, t19m);
  focus(S2[1], t19m, t22m);
  focus(S2[2], t22m, t24);
  hlR(S2[0].rs[0], t18, t19n); pulse(S2[0].rs[0].vs, t18, 1.2);
  appear(ST[0].g, t18b); keyed(ST[0].txS).at(t18b, { html: 'speak → nil' });
  lit(ST[0], t18b, t25);
  pulse(ST[0].txS, t19n, 1.2, 0.5, 'left center');
  moveKey(tk2, t19m, 610, 0.5);
  hlR(S2[1].rs[0], t19m + 0.5, t20a - 0.15, { out: 0.15 }); pulse(S2[1].rs[0].vs, t20a, 1.3); wireIn(selfA[0], t20a, 0.4);
  hlR(S2[1].rs[1], t20a, t21); pulse(S2[1].rs[1].vs, t20a, 1.2);
  appear(ST[1].g, t20a + 0.45); keyed(ST[1].txS).at(t20a + 0.45, { html: 'speak → nil' });
  lit(ST[1], t20a + 0.45, t25);
  pulse(ST[1].txS, t21, 1.2, 0.5, 'left center');
  moveKey(tk2, t22m, 1220, 0.5);
  hlR(S2[2].rs[0], t22i, t23a - 0.15, { out: 0.15 }); pulse(S2[2].rs[0].vs, t23a, 1.3); wireIn(selfA[1], t23a, 0.4);
  hlR(S2[2].rs[1], t23a, t23f); pulse(S2[2].rs[1].vs, t23a, 1.25);
  appear(ST[2].g, t23f + 0.5); keyed(ST[2].txS).at(t23f + 0.5, { html: 'speak → function' }); to(ST[2].txS, t23f + 0.5, { color: NAVY, duration: 0.2 }); lit(ST[2], t23f + 0.5, t25); sfx('chime', t23f + 0.5, { g: 0.35 });
  /* e24：一代一代往上问 —— 下方呈现斜二测 3D 链式步进条 rex → Dog → Animal（fnL 已在 e19 收起） */
  focus(S2[0], t24 - 0.3, t24 + 0.8);
  focus(S2[1], t24 + 0.8, t24 + 2.0);
  focus(S2[2], t24 + 2.0, t25);
  const chSteps = ['rex', 'Dog', 'Animal'].map((nm, i) => slab3d(world, { x: 120 + i * 310, y: 620, w: 220, h: 68, d: 10, theme: 'sheet', text: nm, size: 32 }));
  const chW = [wire(ovT, [354, 654], [424, 654], { color: 'navy', w: 3 }), wire(ovT, [664, 654], [734, 654], { color: 'navy', w: 3 })];
  const chTag = sans(world, 1000, 636, '沿元表链逐层查找', { color: NAVY, size: 30 });
  chSteps.forEach((st, i) => fadeIn(st.el, t24 - 0.1 + i * 0.22, { d: 0.25 }));
  wireIn(chW[0], t24a, 0.35); wireIn(chW[1], t24b, 0.35);
  fadeIn(chTag, t24a + 0.3, { d: 0.3 });                              /* 链一搭起来就标出它是什么，留够读的时间 */
  const chTimes = [t24 - 0.05, t24a, t24b, t24 + 2.8];
  let chState = -1;
  F((t) => {
    const st = t < chTimes[0] ? -1 : t < chTimes[1] ? 0 : t < chTimes[2] ? 1 : t < chTimes[3] ? 2 : 3;
    if (st === chState) return;
    chState = st;
    chSteps.forEach((s, i) => s.setTheme(st === 3 ? 'navy' : (i === st ? 'navy' : (i < st ? 'lav' : 'sheet'))));
  });
  moveKey(tk2, t24, 0, 0.45);
  moveKey(tk2, t24a, 610, 0.45);
  moveKey(tk2, t24b, 1220, 0.45);
  pulse(L1, t24c, 1.3, 0.6); pulse(L2, t24c + 0.2, 1.3, 0.6);

  /* ── 第五段（e25–e28）：lvm.c 里的 luaV_finishget 循环 ── */
  fade(call.e, T('e19'), 0.3); fade(call2.e, T('e19'), 0.3);
  [call.e, call2.e, ...chSteps.map((s) => s.el), ...chW, chTag, ...selfA, ST[0].g, ST[1].g, ST[2].g].forEach((e) => fade(e, t25, 0.3));
  [S2[0].g, L1, P1].forEach((e) => to(e, t25, { opacity: DIMT, duration: 0.4 }));
  [S2[0].g, S2[1].g, S2[2].g, L1, L2, P1].forEach((e) => to(e, t29, { opacity: 1, duration: 0.4 }));
  HUD.push([T('e25'), 'lvm.c']);
  const cbH = h('div', 'abs mt-leg-lav', world, 'luaV_finishget（lvm.c）'); px(cbH, 120, 548, 460, 48);
  cbH.style.fontFamily = MONO; cbH.style.fontSize = '28px';
  const cbSub = h('div', 'abs mt-leg-sheet', world, '沿元表循环查找 __index'); px(cbSub, 600, 548, 440, 48);
  cbSub.style.fontSize = '28px';
  const cb = code(world, { x: 120, y: 612, w: 1260, kind: 'c', size: 30, lines: [[295, '  for (loop = 0; loop < MAXTAGLOOP; loop++) {'], [311, '    if (ttisfunction(tm)) {  /* is metamethod a function? */'], [312, '      tag = luaT_callTMres(L, tm, t, key, val);  /* call it */'], [315, '    t = tm;  /* else try to access \'tm[key]\' */']] });
  /* 代码行高亮：直接将 <i class="bar"> 放进 .row 内，完美衔接 style.css 淡紫主带 + 10px 深蓝左轨 + 深蓝反白行号徽标 */
  const hlC = (row, t0, t1 = Infinity, o = {}) => {
    if (!row._sb) { const b = h('i', 'bar', row); row.insertBefore(b, row.firstChild); row._sb = b; }
    win(row, row._sb, t0, t1 === Infinity ? null : t1, o);
  };
  fadeIn(cbH, T('e25') + 0.1, { d: 0.3 });
  fadeIn(cbSub, T('e25') + 1.4, { d: 0.3 });
  wipe(cb.el, T('e25') + 0.1, { dir: 'l', d: 0.7 }); sfx('whoosh', T('e25') + 0.1, { g: 0.3 });
  const loopA = path(ovT, 'M1388,784 C1446,784 1446,648 1388,648', 'orbit', { w: 3, dashed: '9 8' });
  const loopDot = svg('circle', { cx: 1388, cy: 784, r: 8, fill: NAVY, opacity: 0 }, ovT);
  F((t) => {
    const on = t >= t25l + 0.2 && t < t29;
    loopDot.setAttribute('opacity', on ? '1' : '0');
    if (on) {
      const p = loopA.getPointAtLength(((t - (t25l + 0.2)) % 1.4) / 1.4 * loopA.getTotalLength());
      loopDot.setAttribute('cx', p.x.toFixed(1)); loopDot.setAttribute('cy', p.y.toFixed(1));
    }
  });
  hlC(cb.rows[0], T('e25') + 0.85, T('e26') - 0.1);
  let cbHOn = null;
  F((t) => {
    const on = t >= T('e25', 'finish') - 0.3 && t < t25l;
    if (on === cbHOn) return;
    cbHOn = on;
    cbH.style.backgroundColor = on ? NAVY : '#D0D0FF';
    cbH.style.color = on ? PAGE : NAVY;
  });
  let cbSubOn = null;
  F((t) => {
    const on = t >= t25l && t < T('e26') - 0.1;
    if (on === cbSubOn) return;
    cbSubOn = on;
    cbSub.style.backgroundColor = on ? NAVY : '#F6F7FC';
    cbSub.style.color = on ? PAGE : '#000000';
  });
  fromTo(loopA, t25l + 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: true });
  /* 循环的三个分支：冷瓷底 + 深蓝左轨 + 淡紫顶栏（去掉沉重的 64px 黑头框） */
  const mkBranch = (y, hh, hd, bd) => {
    const f = h('div', 'abs mt-branch', world); px(f, 1470, y, 330, hh);
    h('div', 'mt-branch-hd', f, hd);
    h('div', 'mt-branch-bd', f, bd);
    return f;
  };
  const a2F = mkBranch(604, 100, '1 · 函数', '拿表和键去调用');
  const a3F = mkBranch(716, 100, '2 · 表', '到那张表里接着找');
  const a1F = mkBranch(828, 96, '上限 MAXTAGLOOP', '最多 2000 层');
  to(L2, t26, { opacity: DIMT, duration: 0.4 });
  [S2[1].g, S2[2].g, L2].forEach((e) => to(e, t28, { opacity: DIMT, duration: 0.4 })); fade(tk2, t28, 0.25);
  hlC(cb.rows[1], t26, t26 + 1.8); hlC(cb.rows[2], t26 + 0.3, t26 + 1.8);
  fadeIn(a2F, t26, { d: 0.3 }); pulse(a2F, t26 + 1.1, 1.05, 0.5);
  hlC(cb.rows[3], t27, t29); fadeIn(a3F, t27, { d: 0.3 });
  moveKey(tk2, t27, 610, 0.4); pulse(S2[1].rs[0].vs, t27 + 0.4, 1.25);
  moveKey(tk2, t27b, 1220, 0.4); hlR(S2[2].rs[1], t27b + 0.4, t28); pulse(S2[2].rs[1].vs, t27b + 0.4, 1.2);
  to(loopA, t28, { opacity: DIMT, duration: 0.25 }); to(loopA, t28 + 0.3, { opacity: 1, duration: 0.35 });
  hlC(cb.rows[0], t28m, t29); fadeIn(a1F, T('e28') + 0.5, { d: 0.3 });   /* 上限框在「一层接一层」时就到位，读得完 */

  /* ── 第六段（e29–e30）与第七段前半（e31–e32）：写入探测卡 + __newindex 查哈希 ── */
  [cbH, cbSub, cb.el, a1F, a2F, a3F, loopA, tk2].forEach((e) => fade(e, t29, 0.3));
  const wp = pill(CX[0] + CW - 24 - 196, CY + 10, 'color =', 196, true);
  pop(wp, T('e29') - 0.4, { from: 1.2, g: 0.35 });   // r11：提前 0.45 秒弹出，「color =」原来只停 1.2 秒（需 1.7 秒）
  moveKey(wp, t29m, 610, 0.45); keyed(wp).at(t29m + 0.7, { html: '__newindex' });   // r11：落到行上之后、念到 new index 时才改名
  focus(S2[1], T('e29') + 0.05, t31);
  hlR(S2[1].rs[0], t29m + 0.45, t29m + 0.75, { d: 0.12, out: 0.12 }); hlR(S2[1].rs[1], t29m + 0.75, t29m + 1.05, { d: 0.12, out: 0.12 });
  again(ST[1].g, t29m + 1.05, 0.01); keyed(ST[1].txS).at(t29m + 1.05, { html: '__newindex → nil' }); lit(ST[1], t29m + 1.05, t31);
  hlR(S2[0].rs[0], t30, t31); pulse(S2[0].rs[0].vs, t30, 1.2);
  // r11：结果条提前到 e30 开口前（原来等「不存在」才出，只停 1.9 秒，需 2.7 秒）
  again(ST[0].g, T('e30') - 0.3, 0.01); keyed(ST[0].txS).at(T('e30') - 0.3, { html: 'color：键不在 rex 里' }); lit(ST[0], T('e30') - 0.3, t31);
  fade(wp, t30e, 0.25);
  const wp2 = pill(CX[0] + CW - 24 - 196, CY + 10, 'name =', 196, true);
  pop(wp2, t30e + 0.2, { from: 1.2, g: 0 });
  pulse(S2[0].rs[0].vs, t30e + 0.4, 1.3);
  keyed(ST[0].txS).at(t30e + 0.8, { html: 'name：键已在 → 直接写入' });   // r11：推到「直接写入」处再换（上面那条多留 0.25 秒）
  // 已有的键真的被写进去：rex 的 name 当场从 "Rex" 换成 "Max"（e30 说完后落下，接上 e31 前的停顿）
  keyed(S2[0].rs[0].vs).at(Tend('e30') + 0.35, { html: '"Max"' });
  pulse(S2[0].rs[0].vs, Tend('e30') + 0.35, 1.0);

  /* 下方写入探测轨迹卡（e29–e32）：把 __newindex 停靠进真实轨迹，消除悬空孤岛 */
  const probeCard = h('div', 'abs mt-probe', world); px(probeCard, 120, 588, 1580, 156);
  h('div', 'mt-probe-hd', probeCard, '写入探测路径');
  const pr1 = slab3d(probeCard, { x: 24, y: 64, w: 370, h: 64, d: 10, theme: 'white', text: 'rex.color = "red"', size: 28 });
  const pr2 = slab3d(probeCard, { x: 454, y: 64, w: 220, h: 64, d: 10, theme: 'lav', text: '键不存在', size: 28 });
  const pr3 = slab3d(probeCard, { x: 734, y: 64, w: 380, h: 64, d: 10, theme: 'white', text: '查 __newindex', size: 28 });
  const pr4 = slab3d(probeCard, { x: 1174, y: 64, w: 370, h: 64, d: 10, theme: 'sheet', text: '结果：nil', size: 28 });
  const prW1 = wire(ovT, [526, 684], [568, 684], { color: 'navy', w: 2.5 });
  const prW2 = wire(ovT, [806, 684], [848, 684], { color: 'navy', w: 2.5 });
  const prW3 = wire(ovT, [1246, 684], [1288, 684], { color: 'navy', w: 2.5 });
  fadeIn(probeCard, T('e29') + 0.1, { d: 0.35 });
  [prW1, prW2, prW3].forEach((w, i) => wireIn(w, T('e29') + 0.25 + i * 0.25, 0.35));
  keyed(pr1.v).at(t30e, { html: 'rex.name = "Max"' }).at(t31, { html: 'rex.age = 5' });
  keyed(pr2.v).at(t30e, { html: '键已存在' }).at(t31, { html: '键不存在' });
  keyed(pr3.v).at(t30e, { html: '直接写入（不查元表）' }).at(t31, { html: '查 Dog.__newindex' });
  keyed(pr4.v).at(t30e, { html: '完成写入' }).at(t31, { html: '哈希查表 ×1' }).at(T('e32') + 0.8, { html: '白查 ×2' }).at(T('e32', '白查') + 0.35, { html: '白查 ×3' });
  let prState = -1;
  const tWr = Tend('e30') + 0.35;   // 已有的键真的写进去的那一刻：「完成写入」点亮，rex 的 name 同时换成 "Max"
  F((t) => {
    const s = t < t30e ? 0 : t < tWr ? 1 : t < t31 ? 4 : (t >= t31h && t < t31h + 0.8) || (t >= T('e32') + 0.2 && t < T('e32') + 1.0) || (t >= T('e32', '白查') - 0.25 && t < t33x) ? 2 : 3;
    if (s === prState) return;
    prState = s;
    if (s === 0) { pr2.setTheme('lav'); pr3.setTheme('navy'); pr4.setTheme('sheet'); }
    else if (s === 1) { pr2.setTheme('navy'); pr3.setTheme('lav'); pr4.setTheme('white'); }
    else if (s === 2) { pr2.setTheme('lav'); pr3.setTheme('navy'); pr4.setTheme('navy'); }
    else if (s === 4) { pr2.setTheme('navy'); pr3.setTheme('lav'); pr4.setTheme('navy'); }
    else { pr2.setTheme('lav'); pr3.setTheme('white'); pr4.setTheme('sheet'); }
  });

  /* ── 第七段（e31–e36）：表头 flags 字节记住「没有这个元方法」（3D 斜二测位格 + 交错标签 + 一体化状态卡） ── */
  fade(wp2, t31, 0.25); fade(ST[0].g, t31, 0.3);
  const tally = mono(ST[1].g, 344, 262, '', { size: 28, color: KEY });
  // r11：结果条亮成实心深蓝时，计数得用白字 —— 深灰压深蓝只有 2.3:1（scan CONTRAST）
  F((t) => { tally.style.color = t >= t31h + 0.5 && t < t33x ? PAGE : KEY; });
  const look = (t, n) => { hlR(S2[1].rs[0], t, t + 0.3, { d: 0.12, out: 0.12 }); hlR(S2[1].rs[1], t + 0.3, t + 0.6, { d: 0.12, out: 0.12 }); keyed(tally).at(t + 0.6, { html: '×' + n }); };
  look(t31h, 1); sfx('tick', t31h, { g: 0.25 });
  look(T('e32') + 0.2, 2); look(T('e32', '白查') - 0.25, 3);
  // r11：原先三遍只闪存在的两行（__index、fetch），容易被读成「找到了」；第一次查完就把结果条「__newindex → nil」亮到 e33
  lit(ST[1], t31h + 0.5, t33x);
  hlR(S2[1].rs[0], t31m + 0.5, t31h, { out: 0.2 });
  focus(S2[1], t31m + 0.5, t35b);
  [probeCard, prW1, prW2, prW3, tally].forEach((e) => fade(e, t33x, 0.25));
  [S2[0].g, S2[2].g, L1, P1].forEach((e) => to(e, t33 + 0.1, { opacity: DIMT, duration: 0.4 }));
  HUD.push([T('e33'), 'ltable.h']);

  const BX = 120, BY = 636, BW = 138, STEP = 156;
  const byte = h('div', 'abs', world); px(byte, BX, BY, 8 * STEP, 72);
  const noRow = h('div', 'abs', world); px(noRow, BX, BY + 74, 8 * STEP, 34);
  const nmWrap = h('div', 'abs', world); px(nmWrap, BX, BY + 112, 6 * STEP + 40, 100);
  const bits = [], nms = [], nmTicks = [];
  for (let i = 0; i < 8; i++) {
    const b = slab3d(byte, { x: i * STEP, y: 0, w: BW, h: 68, d: 12, theme: i < 6 ? 'white' : 'soft', text: '0', size: 34 });
    bits.push(b);
    const n = h('span', '', noRow, String(i));
    css(n, { position: 'absolute', left: (i * STEP) + 'px', top: '0px', width: BW + 'px', font: '400 28px/34px ' + MONO, color: KEY, textAlign: 'center' });
    /* 低 6 位元方法名分两行交错排布（偶数位在上、奇数位在下并用竖细线连回位格），__newindex 宽 210px 彻底零溢出、零碰撞 */
    if (i < 6) {
      const odd = i % 2 === 1;
      const lw = i === 1 ? 216 : 164;
      const cx = i * STEP + BW / 2;
      const m = h('div', 'abs', nmWrap);
      px(m, Math.round(cx - lw / 2), odd ? 46 : 0, lw, 40);
      css(m, { font: '500 28px/40px ' + MONO, color: NAVY, textAlign: 'center' });
      const mi = h('span', 'v mname', m, ''); mi.style.cssText = 'position:relative;display:inline-block;padding:0 10px;';
      const mt = h('span', 'mtxt', mi, EV[i]); mt.style.position = 'relative';
      m._mi = mi; nms.push(m);
      if (odd) {
        const tk = path(ovT, `M${BX + cx},${BY + 108} L${BX + cx},${BY + 156}`, 'rule', { w: 2, arrow: false });
        nmTicks.push(tk);
      }
    }
  }
  const lead = wire(ovT, [960, 534], [960, 622], { color: 'ink', w: 2.5, arrow: false });
  /* 一体化 flags 状态卡（替代 r3 补丁牌 p34 与 64px 黑头框 flF / flNF） */
  /* 状态卡随内容长高：先只有标题与说明，置位、跳过两步各自出现时再往下长一格 —— 不先摆一只等旁白来填的空框 */
  const flCard = h('div', 'abs mt-probe', world); px(flCard, 1396, 598, 404, 108);
  const flHd = h('div', 'mt-branch-hd', flCard, 'Dog->flags（1 字节）');
  flHd.style.fontSize = '28px';
  const flDesc = sans(flCard, 18, 56, '低 6 位缓存常用元方法', { color: KEY, size: 28 });
  const flBit1 = h('div', 'abs mt-leg-lav', flCard, '未找到 → 位 1 置 1');
  px(flBit1, 18, 114, 360, 58); flBit1.style.fontSize = '28px'; flBit1.style.background = NAVY; flBit1.style.color = PAGE;
  const flSkip = h('div', 'abs mt-leg-lav', flCard, '位 1 = 1 → 跳过哈希');
  px(flSkip, 18, 192, 360, 58); flSkip.style.fontSize = '28px';
  const lowB = brk(world, { x: BX, y: BY + 208, w: 5 * STEP + BW, color: 'navy', drop: 14, below: true, text: '低 6 位（常用元方法缓存）', cls: 'navy' });
  /* 查找记号先停在 Dog 引线的右侧（不压线：引线 x=960，记号从 984 起），e34 查完 Dog 后滑到位 1 正上方，再把位 1 置 1 */
  const NPX = 984, NPT = BX + STEP + BW / 2 - 103;
  const np = pill(NPX, 558, '__newindex', 206);
  const npTick = path(ovT, `M${BX + STEP + BW / 2},608 L${BX + STEP + BW / 2},628`, 'navy', { w: 3 });
  const flH = [[t34b - 0.05, 108, 190], [t35b, 190, 270]];
  let flHv = null;
  F((t) => {
    let v = 108;
    for (const [a, h0, h1] of flH) if (t >= a) v = lerp(h0, h1, ease.out3(clamp((t - a) / 0.3)));
    const s = v.toFixed(1) + 'px';
    if (s !== flHv) { flHv = s; flCard.style.height = s; }
  });

  fadeIn(byte, t33x + 0.3, { d: 0.3 });
  wireIn(lead, t33x + 0.45, 0.4); fadeIn(flCard, t33f, { d: 0.3 });
  fadeIn(noRow, t33l, { d: 0.25 });
  fadeIn(nmWrap, t33n, { d: 0.25 });
  nmTicks.forEach((tk) => draw(tk, t33n + 0.15, 0.35));
  nms.forEach((m, i) => hlIn(m._mi, t33n + i * 0.08, t34));
  fadeIn(lowB, t33n + 1.2, { d: 0.3 });
  pop(np, t34, { from: 1.15, g: 0 });
  hlR(S2[1].rs[0], t34 + 0.15, t34 + 0.45, { d: 0.12, out: 0.12 }); hlR(S2[1].rs[1], t34 + 0.45, t34 + 0.75, { d: 0.12, out: 0.12 });
  /* 在 Dog 里查过、没有 —— 记号带着「没有」滑到它对应的位 1，落下一根短线，再把这一位置 1 */
  fromTo(np, t34b - 0.62, { x: 0 }, { x: NPT - NPX, duration: 0.55, ease: 'power2.inOut', immediateRender: false });
  wireIn(npTick, t34b - 0.12, 0.2);
  keyed(bits[1].v).at(t34b, { html: '1' }); pulse(bits[1].el, t34b, 1.18, 0.5); sfx('blip', t34b, { g: 0.4 });
  fadeIn(flBit1, t34b, { d: 0.3 });
  let bit1On = null;
  F((t) => {
    const on = t >= t34b;
    if (on === bit1On) return;
    bit1On = on;
    bits[1].setTheme(on ? 'navy' : 'white');
  });
  /* e35「下次直接查这一位」：再来一次查找 —— 记号回到 Dog 引线旁、变成实心（此刻正在查），这回不进 Dog 的字段行，
     直接滑到位 1 上方；「是 1」时位 1 跳一下，「就不再查哈希」时 Dog 退淡、状态卡长出「跳过哈希」一格 */
  /* 回到起点 0.35 秒，在起点停 0.4 秒（看得出是新的一次查找），说到「这一位」时起滑，0.5 秒后停在位 1 上方 */
  const t35q = T('e35'), t35s = Math.max(t35a - 0.2, t35q + 0.75);
  fromTo(np, t35q, { x: NPT - NPX }, { x: 0, duration: 0.35, ease: 'power2.inOut', immediateRender: false });
  fade(npTick, t35q, 0.2);
  fromTo(np, t35s, { x: 0 }, { x: NPT - NPX, duration: 0.5, ease: 'power2.inOut', immediateRender: false });
  again(npTick, t35s + 0.5, 0.2);
  sfx('tick', t35s, { g: 0.25 });
  let npOn = null;
  F((t) => {
    const on = t >= t35q && t < t36;
    if (on === npOn) return;
    npOn = on;
    np.style.background = on ? NAVY : PAGE;
    np.style.color = on ? PAGE : NAVY;
  });
  pulse(bits[1].el, t35b - 0.1, 1.18, 0.5);
  fadeIn(flSkip, t35b, { d: 0.3 });
  to(S2[1].g, t35b, { opacity: DIMT, duration: 0.4 }); to(S2[1].g, T('e36') - 0.2, { opacity: 1, duration: 0.4 });
  HUD.push([t36, 'ltm.c']);
  fade(np, t36, 0.25); fade(npTick, t36, 0.25);
  [[0, t36a], [1, t36a + 0.9], [5, t36b]].forEach(([i, t]) => { hlIn(nms[i]._mi, t, t36c - 0.5); pulse(nms[i]._mi, t, 1.2, 0.5); });
  nms.forEach((e, i) => { hlIn(e._mi, t36c, T('e37') - 0.4); pulse(e._mi, t36c + i * 0.1, 1.15, 0.45); });

  /* ── 第八段（e37–e40）：ADD 的快路走不通，落进 MMBIN ── */
  [flCard, byte, noRow, nmWrap, ...nmTicks, lowB, lead, ...S2.map((c) => c.g), ST[1].g, P1, P2b, L1, L2].forEach((e) => fade(e, t37, 0.3));
  HUD.push([T('e37'), 'lvm.c']);
  [...S1.map((c) => c.g), plus].forEach((e, i) => again(e, T('e37') + 0.05 + i * 0.06));
  wireIn(P2c, T('e37') + 0.5, 0.5);
  wireIn(P0b, T('e37') + 0.8, 0.7);
  const mmC = cell(world, { x: 120, y: 750, w: 190, h: 110, text: 'MMBIN' });
  mmC.style.borderColor = NAVY;
  pop(mmC, t37m, { from: 1.2, g: 0.4 });
  const addC = cell(world, { x: 120, y: 596, w: 190, h: 104, text: 'ADD', cls: 'solid' });
  pop(addC, t38, { from: 1.2, g: 0 }); pulse(plus, t38 + 0.1, 1.3, 0.5);
  S1[0].rs.forEach((r) => hlR(r, t38, t38f)); S1[1].rs.forEach((r) => hlR(r, t38, t38f));
  const fastL = wire(ovT, [316, 648], [520, 648], { color: 'red', w: 3 }), fastX = svg('path', { d: 'M534,624 L572,672 M572,624 L534,672', stroke: INK, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, ovT);
  wireIn(fastL, t38f, 0.5); fromTo(fastX, t38f + 0.45, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  const fall = wire(ovT, [195, 706], [195, 744], { color: 'red', w: 4 });
  wireIn(fall, t38d, 0.5); pulse(mmC, t38d + 0.5, 1.15, 0.5); sfx('beep', t38d, { g: 0.3 });
  const SWAP = [];
  F((t) => {
    for (const [el, tx, pred, onBg, onFg, offBg, offFg, bd] of SWAP) {
      const lit = pred(t);
      const bg = lit ? onBg : offBg, fg = lit ? onFg : offFg;
      if (el.style.backgroundColor !== bg) el.style.backgroundColor = bg;
      if (el.style.borderColor !== bd) el.style.borderColor = bd;
      if (tx && tx.style.color !== fg) tx.style.color = fg;
    }
  });
  SWAP.push([addC, addC.querySelector('.v'), (t) => t >= t38d, PAGE, NAVY, NAVY, PAGE, NAVY]);
  SWAP.push([mmC, mmC.querySelector('.v'), (t) => (t >= t37m + 0.55 && t < t38 - 0.15) || t >= t38d + 0.5, NAVY, PAGE, PAGE, NAVY, NAVY]);   // r11：原先 t38d+1.6 才亮，红线落进 MMBIN 后有 1.6 秒两块都不亮；改为红线到达时（t38d+0.5）就亮
  const evC = cell(world, { x: 340, y: 750, w: 150, h: 110, text: '6', cls: 'solid' });
  const eqL = bandLine(world, 520, 778, 600, '事件号 6 = __add', { size: 34 });
  eqL.sp.style.paddingLeft = '24px';                                   /* 深蓝带里的字左右留白相当 */
  pop(evC, t39, { from: 1.25, g: 0.4 }); fadeIn(eqL.e, t39 + 0.5, { d: 0.3 }); lit(eqL, t39 + 0.5, Infinity);
  to(addC, t39, { opacity: DIMT, duration: 0.4 });
  const ord = [cell(frames[0], { x: CW - 64, y: CH - 64, w: 40, h: 40, text: '1' }), cell(frames[1], { x: CW - 64, y: CH - 64, w: 40, h: 40, text: '2' })];
  ord.forEach((e) => { e.style.borderColor = NAVY; e.style.fontSize = '28px'; });
  pop(ord[0], t40a, { from: 1.3, g: 0.3 });
  fromTo(P0b, t40a, { opacity: 1 }, { opacity: 0.25, duration: 0.2, ease: 'power3.out', immediateRender: false });
  fromTo(P0b, t40a + 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.6, ease: 'power3.in', immediateRender: false });
  pop(ord[1], t40b, { from: 1.3, g: 0 });
  fromTo(P2c, t40b, { opacity: 1 }, { opacity: 0.25, duration: 0.2, ease: 'power3.out', immediateRender: false });
  fromTo(P2c, t40b + 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.6, ease: 'power3.in', immediateRender: false });
  focus(S1[0], t40a, t40b);
  focus(S1[1], t40b, t40c);
  focus(S1[2], t40c, T('e41') - 0.4);
  hlR(S1[2].rs[0], t40c, T('e41') - 0.4); pulse(S1[2].rs[0].vs, t40c, 1.25);
  /* 调用 __add 的结果落在元表 V 的下方（原来挤在 ADD 的叉号右侧，两格还贴在一起） */
  to(res[0], t40c - 0.6, { x: 880, y: 14, duration: 0.01 }); to(res[1], t40c - 0.6, { x: 900, y: 14, duration: 0.01 });
  again(res[0], t40c + 0.5, 0.01); again(res[1], t40c + 0.65, 0.01); pulse(res[0], t40c + 0.5, 1.25, 0.45); pulse(res[1], t40c + 0.65, 1.25, 0.45);

  /* ── 第九段（e41）：Lua 一共 25 种元方法事件 ── */
  [...frames, ...S1.map((c) => c.g), plus, ...res, ...ord, P0b, P2c, addC, mmC, evC, eqL.e, fastL, fastX, fall].forEach((e) => fade(e, t41, 0.3));
  const GX = 120, GY = 236, GW = 336, GH = 62;
  const gb = h('div', 'abs', world); px(gb, GX, GY);
  const bars = EV.slice(0, 6).map((n, i) => {
    const c = Math.floor(i / 5), r = i % 5, b = h('div', 'abs', gb);
    px(b, c * GW - 12, r * GH + 2, n.length * 18 + 26, 42);
    css(b, { background: HL, borderLeft: '5px solid ' + NAVY, boxSizing: 'border-box' });
    return b;
  });
  /* 25 个事件按编号（ltm.h 里的顺序，逐列往下）一个个点出来，下面的 TM_N 跟着数：数到的就是画面上出现了几个。
     原来是五行深蓝条从上往下扫一遍，每行只亮半秒、两行同时亮 —— 像闪，也不说明什么。 */
  const tE41 = T('e41'), NSTEP = 0.04, N0 = tE41 + 0.05;   // r11：步长 0.055 时 25 个名字数完比念到「25」晚 0.35 秒，图例只剩约 2.7 秒；0.04 时正好在「25」处数完
  /* r11：25 个名字各占一格、独立成元（位置与原来逐像素相同）。原来一行一个容器、名字是行内的 span：
     扫描器把整行当成一项，行内 span 的压淡它看不见 —— 2246.5 起 3 秒不动（scan STILL）。 */
  const names = EV.map((n, k) => {
    const sp = h('div', 'abs', world, n);
    css(sp, { font: '400 30px/46px ' + MONO, color: NAVY });
    return px(sp, GX + Math.floor(k / 5) * GW, GY + (k % 5) * GH, GW, 46);
  });
  names.forEach((sp, k) => fadeIn(sp, N0 + k * NSTEP, { d: 0.2 }));
  HUD.push([tE41, 'ltm.h']);
  const concl = h('div', 'abs', world); px(concl, 120, 594, 640, 140);
  css(concl, { display: 'flex', alignItems: 'baseline', gap: '28px' });
  const nL = h('span', '', concl, 'TM_N'); nL.style.cssText = 'position:relative;font:500 44px/1 ' + MONO + ';color:' + INK;
  const n25 = h('span', 't-big', concl, '25');
  const nT = h('span', '', concl, '种元方法事件'); nT.style.cssText = 'position:relative;font:500 38px/1 "Inter", "Sans SC";color:' + INK;
  fadeIn(concl, N0 - 0.05, { d: 0.25 });
  let nShown = null;
  F((t) => {
    const n = String(clamp(Math.floor((t - N0) / NSTEP) + 1, 0, 25));
    if (n !== nShown) { nShown = n; n25.textContent = n; }
  });
  pulse(n25, N0 + 24 * NSTEP + 0.15, 1.15, 0.5, 'left bottom'); sfx('pop', N0 + 24 * NSTEP + 0.2, { g: 0.5 });
  /* 前 6 种：淡紫底 + 深蓝左轨，与右侧同色图例严格一致 */
  const tLeg = N0 + 24 * NSTEP + 0.1;                                  /* 数到 25 之后：前 6 种垫底色，两条图例紧跟着出来，到场景结束前读得完 */
  bars.forEach((b, i) => fromTo(b, tLeg + i * 0.06, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: true }));
  const leg41a = h('div', 'abs mt-leg-lav', world, '前 6 种：flags 缓存'); px(leg41a, 820, 596, 520, 64);
  const leg41b = h('div', 'abs mt-leg-sheet', world, '其余 19 种：常规查表'); px(leg41b, 820, 678, 520, 64);
  fadeIn(leg41a, tLeg + 0.05, { d: 0.3 });
  fadeIn(leg41b, tLeg + 0.3, { d: 0.3 });
  // r11：图例出齐后，把其余 19 种压淡一档，与垫了淡紫底的前 6 种拉开；念到「事件」时画面还在变（原来 2246.5 起 3 秒不动，scan STILL）
  names.slice(6).forEach((sp) => dim(sp, T('e41', '事件') - 0.15));

  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));
  sfx('tick', T('e12', '下划线') - 0.35, { g: 0.28, p: 0.32 });
  world.appendChild(ovT);
});
