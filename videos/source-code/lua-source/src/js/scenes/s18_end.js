// end：结语。三万多行里反复出现的几种做法 → 对外同样、对内换过 → 手册的一句话 → 撑起它的六样东西 →
//      从 main 读到 luaV_execute → 每个解释器都要回答的三件事 → 标志、宿主、这条路再走一遍。
// 主画面：顶部的路线带（源码 → 记号 → 指令 → 执行 → 输出）从 c0 起常驻到结尾。
//      路线带就是这一章的总结板：此刻在讲的那一站 = 实心深蓝底 + 白字，讲过后退回白底；
//      被点亮的一站永远满不透明（退淡只留给别的站），一站 300×96 = 28800 px，够记一次画面变化。
//      各段内容都在它下面展开，站点自己被点亮、被跑过（z1、z7、z10、z11、z18、z24、z25、z28、z32–z34）。
// 时刻全部由 T() / T() 推出；画面是 t 的纯函数（只用引擎的 to / fromTo / show / hide / draw / keyed / F）。
scene('end', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ovT = overlay(world);                       // 构建结束时移到最上层：轨道上的点、阅读线、括线
  const HL = '#D0D0FF', PAGE = '#FFFFFF';
  const F38 = '500 38px/1.3 "Inter", "Sans SC"', F28 = '400 28px/1.3 "Inter", "Sans SC"';
  const fade = (e, t, d = 0.3) => to(e, t, { autoAlpha: 0, duration: d, ease: 'power1.in' });     // 不动 x / y 的退场
  const ramp = (keys, t) => { let prev = keys[0][1], v = prev; for (let i = 1; i < keys.length; i++) { if (t < keys[i][0]) break; const p = Math.min(1, (t - keys[i][0]) / 0.4); v = prev + (keys[i][1] - prev) * (1 - (1 - p) * (1 - p)); prev = keys[i][1]; } return v; };
  const lab = (parent, x, y, text, o = {}) => { const e = txt(parent, x, y, text, ''); e.style.font = (o.w || 400) + ' ' + (o.size || 28) + 'px/1.3 "Inter", "Sans SC"'; e.style.color = o.color || INK; return e; };
  const fmtN = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const HUD = [];

  /* 「此刻在讲」的一格：白底 + 边框，文字包在定位的子元素里。
     深蓝垫条是定位元素，会盖在宿主自己写的普通文字上（元素级扫描量不到这种遮挡），
     所以凡是能被 hl() 亮起来的文字，都先包进定位的 span。
     亮起 = 实心深蓝底 + 白字（hl() 自带的垫条）；退回 = 回到白底。 */
  const block = (parent, x, y, w, hh, text, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    e.style.background = PAGE; e.style.border = o.border || '2px solid ' + RULE;
    const sp = h('span', 'v', e, text);
    sp.style.cssText = 'position:relative;display:block;width:' + w + 'px;text-align:center;'
      + 'font:' + (o.w || 500) + ' ' + (o.size || 28) + 'px/1.25 "Inter", "Sans SC";color:' + (o.color || NAVY)
      + ';padding-top:' + (o.pad != null ? o.pad : Math.max(0, Math.round((hh - (o.size || 28) * 1.25) / 2))) + 'px';
    return { e, sp };
  };
  // 文字包进定位的 span：宿主自带普通文字时，深蓝垫条才压不住它
  const inner = (e, html) => h('span', 'v', e, html);

  /* 高亮：深蓝底与白字必须同帧切换。
     hl() 的淡入淡出会经过中间态：条半透明时白字压不住底；条退淡了、字还没换回深蓝，深蓝字又压深蓝底。
     所以这里不用补间：条的 opacity 与 .hlon（白字）都由 t 直接算，在同一帧一起换。
     元素自己还没显实时，深蓝条也是半透明的（白字压不住），这时先不点亮。 */
  /* 同一个块可以有几段亮起的时间（讲到它，后来又讲到它）：窗口攒在块身上，取并集。
     早先每次高亮都当成独立一条，后一次把前一次盖掉：六块名牌在 z19–z21 段一次也没亮过，
     画面只剩小字弹入，那 7 秒就被判成静止。 */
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
  const HLW = new Map();
  const hl = (el, t0, t1 = Infinity) => {
    if (!el) return el;
    if (!el._bar) {
      el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild);
    }
    const w = HLW.get(el) || []; w.push([t0, t1]); fixWin(w); HLW.set(el, w);
    return el;
  };
  // 元素此刻的实际不透明度：把祖先链上的 opacity 乘起来
  const visOf = (e) => { let v = 1, n = e; while (n && n.nodeType === 1) { const o = parseFloat(n.style.opacity); if (!isNaN(o)) v *= o; n = n.parentElement; } return v; };
  // 高亮条的帧函数在场景建完之后才注册（见文件末尾）：visOf() 要读当帧的宿主不透明度，
  // 而卡片的不透明度由下面 cards 的 F() 写。帧函数按注册顺序执行，先注册就会读到上一帧的值，
  // 正放与倒放的结果不一样（并行渲染从任意时刻起步时更明显）。

  // ── 路线带：五站（站名 + 实现它的源文件）、站间箭头、上面一条轨道 ──
  const X0 = 120, XS = 1680, RAIL = 226, SW = 300, SH = 96;
  const STN = [['源码', '02_counter.lua'], ['记号', 'llex.c'], ['指令', 'lparser.c lcode.c'], ['执行', 'lvm.c'], ['输出', 'lbaselib.c']];
  const strip = h('div', 'abs', world); px(strip, X0, RAIL, XS, SH + 16);
  const rail = h('div', 'abs', strip); px(rail, 0, 0, XS, 2); rail.style.background = RULE;
  const so = overlay(strip);
  // 第三站要放下两个文件名（lparser.c lcode.c，28px 等宽字宽 286px）：300px 的框装不下，末字母压在框线上。
  // 这一站的框向两侧各加宽 10px（站间空隙还剩 25px），文字在框里居中；两旁的箭头跟着缩短。
  const WIDE = 20;
  const sx = (i) => i * 345 - (i === 2 ? WIDE / 2 : 0), sw = (i) => SW + (i === 2 ? WIDE : 0);
  for (let i = 0; i < 4; i++) path(so, 'M' + (sx(i) + sw(i) + 6) + ',62 L' + (sx(i + 1) - 6) + ',62', 'navy', { w: 2.5 });
  const stn = STN.map(([name, file], i) => {
    const e = h('div', 'abs', strip); px(e, sx(i), 14, sw(i), SH);
    e.style.border = '2px solid #B8BCD0'; e.style.background = PAGE;
    const t = h('div', 'abs', e, '<span style="font-size:38px;color:' + NAVY + '">' + name + '</span><br><span style="font-family:\'Mono\',\'Sans SC\';font-size:28px;color:' + DIM + '">' + file + '</span>');
    px(t, i === 2 ? 15 : 22, 9); t.style.lineHeight = '1.18';
    const sps = t.querySelectorAll('span'); e._nm = sps[0]; e._fl = sps[1];
    return e;
  });
  wipe(strip, c0 + 0.1, { dir: 'l', d: 0.8 }); sfx('whoosh', c0 + 0.1, { g: 0.45 });
  const LIT = STN.map(() => []), RUNS = [], OPK = STN.map(() => [[0, 1]]), lastO = STN.map(() => ''), lastC = STN.map(() => ''), lastB = STN.map(() => '');
  const lastN = STN.map(() => ''), lastF = STN.map(() => '');
  const lit = (i, a, b) => LIT[i].push([a, b]);
  const run = (a, d) => { RUNS.push([a, a + d]); for (let i = 0; i < 5; i++) lit(i, a + d * i / 5, a + d * (i + 1) / 5 + 0.12); };
  const dot = svg('circle', { cx: -100, cy: RAIL + 1, r: 9, fill: NAVY }, ovT);
  F((t) => {
    let x = -100;
    for (const [a, b] of RUNS) if (t >= a && t <= b) x = X0 + XS * (t - a) / (b - a);
    dot.setAttribute('cx', x.toFixed(1));
    stn.forEach((e, i) => {
      let on = false;
      for (const [a, b] of LIT[i]) if (t >= a && t < b) { on = true; break; }
      const o = (on ? 1 : ramp(OPK[i], t)).toFixed(3), c = on ? NAVY : PAGE, bc = on ? NAVY : '#B8BCD0';
      if (o !== lastO[i]) { e.style.opacity = o; lastO[i] = o; }
      if (c !== lastC[i]) { e.style.backgroundColor = c; lastC[i] = c; }
      if (bc !== lastB[i]) { e.style.borderColor = bc; lastB[i] = bc; }
      const nc = on ? PAGE : NAVY, fc = on ? PAGE : DIM;
      if (nc !== lastN[i]) { e._nm.style.color = nc; lastN[i] = nc; }
      if (fc !== lastF[i]) { e._fl.style.color = fc; lastF[i] = fc; }
    });
  });
  run(T('z1') + 2.1, 1.4); sfx('blip', T('z1') + 2.1, { g: 0.35 });

  // ── 第一段（z1–z9）：四种一再出现的做法 ──
  const CX = [120, 550, 980, 1410], CY = 420, CW = 390, CH = 350;
  const cards = CX.map((x) => { const w = h('div', 'abs', world); px(w, x, CY, CW, CH); const c = h('div', 'abs', w); px(c, 0, 0, CW, CH); c.style.border = '2px solid ' + RULE; return { w, c }; });
  const A = [T('z3') - 0.1, T('z5') - 0.1, T('z6') - 0.1, T('z7') - 0.1];
  const KEYS = [[[0, 1], [A[1], DIMT]], [[0, 1], [A[0], DIMT], [A[1], 1], [A[2], DIMT]], [[0, 1], [A[0], DIMT], [A[2], 1], [A[3], DIMT]], [[0, 1], [A[0], DIMT], [A[3], 1]]];
  cards.forEach((k, i) => F((t) => { k.c.style.opacity = ramp(KEYS[i], t).toFixed(3); }));
  const tG = T('z2', '好几处');
  // 每张卡在讲到它的那一刻才连同小图一起出来（第一张随 z2 出来，正好接住「好几处」的两个圆盘）。
  // r9 四张卡在 z2 一起摆出：后三张的小图先于旁白、没有标题，「快路」那张空着等了 16 秒（F25）；
  // 三张卡的十个格子同一刻各带一声弹出声，0.7 秒里响十下。
  // 第一张卡的框与两个圆盘几乎同时出来（框早 0.35 秒）：不让空框先在屏上等 1.6 秒
  const tCard = [tG - 0.35, A[1], A[2], A[3]];
  // 「常常用在好几处」：流程条上用到驻留的两站一起亮起——记号（llex.c 靠驻留认出保留字，P10）与执行（lvm.c 比较短字符串只看指针），
  // 下一句「驻留」的卡片接过来（r10 预演 z1–z3 之间停住 4.0 秒）
  lit(1, tG - 0.25, T('z3') + 0.3); lit(3, tG - 0.1, T('z3') + 0.3);
  cards.forEach((k, i) => fadeIn(k.w, tCard[i], { d: 0.4 }));
  sfx('whoosh', tCard[0], { g: 0.4 });
  const title = (c, text, t, mono) => { const e = txt(c, 28, 16, text, 'h3'); if (mono) e.style.fontFamily = '"Mono", "Sans SC"'; pop(e, t, { from: 1.18, g: 0.4 }); return e; };
  const use = (c, text, y, t) => { const e = lab(c, 28, y, text); fadeIn(e, t, { d: 0.3 }); return e; };
  {
    // 驻留：两处同一个短字符串 → 一个对象；保留字只看第一个字节
    const c = cards[0].c;
    title(c, '驻留', T('z3') + 0.05);
    HUD.push([T('z3'), 'lstring.c']);
    const mk = (x, cls) => { const e = disc(c, { x, y: 84, d: 130, text: 'counter', cls }); e.firstChild.style.fontSize = '28px'; return e; };
    const dA = mk(46, 'hollow'), dB = mk(214, 'hollow'), dS = mk(130, '');
    pop(dA, tG, { from: 1.15, g: 0.3 }); pop(dB, tG + 0.1, { from: 1.15, g: 0.3 });
    const tM = T('z3', '比较');
    // 两个圆盘相向靠拢，只到「刚好相切」为止：再往里，两个 counter 的字就叠在一起了。
    // 相切 → 两边同时退场 → 中间弹出驻留后的那一个。
    to(dA, tM, { x: 19, duration: 0.4, ease: 'power3.inOut' }); to(dB, tM, { x: -19, duration: 0.4, ease: 'power3.inOut' });
    fade(dA, tM + 0.42, 0.15); fade(dB, tM + 0.42, 0.15);
    pop(dS, tM + 0.6, { from: 1.2, g: 0.45 });
    const u1 = block(c, 28, 236, 340, 56, '短字符串比较：只看指针', { size: 28, color: NAVY });
    fadeIn(u1.e, T('z3', '指针'), { d: 0.3 }); hl(u1.e, T('z3', '指针'), T('z4', '保留字') - 0.2, { d: 0.22, out: 0.3 });
    const tR = T('z4', '保留字');
    to(dS, tR, { x: -102, duration: 0.5, ease: 'power3.inOut' });
    const b1 = cell(c, { x: 206, y: 121, w: 56, h: 56, text: 'i' }), b2 = cell(c, { x: 266, y: 121, w: 56, h: 56, text: 'f' });
    pop(b1, tR + 0.3, { from: 1.2, g: 0.3 }); pop(b2, tR + 0.4, { from: 1.2, g: 0.3 });
    to(b1, T('z4', '一个字节'), { backgroundColor: HL, duration: 0.25 });
    const u2 = block(c, 28, 292, 340, 56, '保留字：只看一个字节', { size: 28, color: NAVY });
    fadeIn(u2.e, T('z4', '一个字节'), { d: 0.3 }); hl(u2.e, T('z4', '一个字节'), T('z5') - 0.2, { d: 0.22, out: 0.3 });
  }
  {
    // longjmp：从 C 栈的深处跳回栈顶（出错时栈上那两格压实心深蓝底）
    const c = cards[1].c, co = overlay(c);
    title(c, 'longjmp', T('z5') + 0.05, true);
    HUD.push([T('z5'), 'ldo.c']);
    // 格子随卡片一起落位，不各带弹出声（标题自己有一声）
    const cs = [0, 1, 2].map((i) => { const e = cell(c, { x: 48, y: 80 + i * 54, w: 200, h: 50, cls: 'c' }); if (i === 0) { e.style.background = INK; e.style.color = PAGE; } slam(e, tCard[1] + 0.1 + i * 0.08, { from: 1.15, d: 0.4 }); return e; });
    const cl = lab(c, 276, 84, 'C 栈'); fadeIn(cl, tCard[1] + 0.3, { d: 0.3 });
    const tE = T('z5', '错误'), tY = T('z5', '协程');
    const a1 = wire(co, [240, 213], [240, 105], { color: 'red', w: 3, bend: 60 });
    const a2 = wire(co, [240, 161], [240, 105], { color: 'red', w: 3 });
    wireIn(a1, tE, 0.5); sfx('beep', tE, { g: 0.35 });
    wireIn(a2, tY, 0.4);
    hl(cs[2], tE, tY, { d: 0.25, out: 0.3 }); hl(cs[1], tE, tY, { d: 0.25, out: 0.3 });
    use(c, '处理错误', 250, tE); use(c, '暂停协程', 296, tY);
  }
  {
    // 表：数组部分 + 哈希部分（键 → 值），五种用途（用途一条一条点亮）
    const c = cards[2].c, co = overlay(c);
    title(c, '表', T('z6') + 0.05);
    HUD.push([T('z6'), 'ltable.c']);
    const fr = h('div', 'abs', c); px(fr, 20, 78, 190, 152); fr.style.border = '2px solid ' + NAVY; fadeIn(fr, tCard[2] + 0.05, { d: 0.3 });
    // 两行之间留 4px：原来第二行 y=138 压住第一行的下边框 6px，中间那格的底线比两侧格子的顶线低 4px
    const cells = [[24, 92, '1'], [86, 92, '2'], [148, 92, '3'], [24, 156, '键'], [148, 156, '值']].map(([x, y, tx], i) => { const e = cell(c, { x, y, w: 60, h: 60, text: tx }); e.style.borderColor = NAVY; slam(e, tCard[2] + 0.1 + i * 0.07, { from: 1.15, d: 0.4 }); return e; });
    const ka = wire(co, [86, 186], [146, 186], { color: 'navy', w: 2.5 }); wireIn(ka, T('z6', '记录'), 0.3);
    const USES = ['数组', '记录', '全局表', '元表', '注册表'];
    const urows = USES.map((n, i) => block(c, 216, 78 + i * 54, 168, 54, n, { size: 28, color: NAVY }));
    USES.forEach((n, i) => fadeIn(urows[i].e, T('z6', n) - 0.05, { d: 0.3 }));
    for (let i = 0; i < 5; i++) {
      const a = T('z6', USES[i]);
      const b = i + 1 < 5 ? T('z6', USES[i + 1]) : T('z7') - 1.2;
      hl(urows[i].e, a, b, { d: 0.22, out: 0.3 });
    }
    // 五个格一起变成实心深蓝底：全都是表
    cells.forEach((e) => hl(e, T('z7') - 1.2, T('z7') - 0.3, { d: 0.25, out: 0.3 }));
    sfx('tick', T('z6', '记录'), { g: 0.3 });
  }
  {
    // 快路：常见的走直线，少见的走后备
    const c = cards[3].c, co = overlay(c);
    title(c, '快路', T('z7') + 0.05);
    HUD.push([T('z7'), 'lvm.c']);
    const fast = h('div', 'abs', c); px(fast, 40, 82, 310, 48); fast.style.background = NAVY;
    const fastL = h('span', 'v', fast, '快路');
    fastL.style.cssText = 'display:block;width:310px;text-align:center;font:500 30px/48px "Inter","Sans SC";color:' + PAGE;
    fadeIn(fast, T('z7', '快路'), { d: 0.3 }); sfx('blip', T('z7', '快路'), { g: 0.35 });
    const slow = h('div', 'abs', c); px(slow, 40, 280, 310, 48); slow.style.background = NAVY;
    const slowL = h('span', 'v', slow, '后备');
    slowL.style.cssText = 'display:block;width:310px;text-align:center;font:500 30px/48px "Inter","Sans SC";color:' + PAGE;
    fadeIn(slow, T('z7', '后备'), { d: 0.3 });
    // 两条专用细轨置于色块外侧（y=138 与 y=271），红点沿轨滑行，绝不压过「快路」「后备」白字
    const trk1 = path(co, 'M40,138 L350,138', '#B8BCD0', { w: 2, arrow: false });
    const trk2 = path(co, 'M40,271 L350,271', '#B8BCD0', { w: 2, arrow: false });
    fromTo(trk1, T('z7', '快路'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: true });
    fromTo(trk2, T('z7', '后备'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: true });
    // 框加宽到 344：28px 的字「整数 + 整数：跳过 MMBIN」墨迹 330px，整行收进框内
    const mm = block(c, 24, 146, 344, 46, '整数 + 整数：跳过 MMBIN', { size: 28, color: NAVY });
    fadeIn(mm.e, T('z8') + 0.1, { d: 0.3 }); hl(mm.e, T('z8') + 0.1, T('z8', '跳过') + 0.4, { d: 0.22, out: 0.3 });
    // 两行排版对齐旁白原话「字符串加数字 → 交给字符串库」，两行各 28px 不溢出框外
    const sl = block(c, 24, 198, 344, 66, '字符串加数字<br>→ 字符串库', { size: 26, color: NAVY, pad: 4 });
    sl.sp.style.lineHeight = '1.15';
    fadeIn(sl.e, T('z9') + 0.1, { d: 0.3 }); hl(sl.e, T('z9') + 0.1, T('z9', '字符串库') + 0.3, { d: 0.22, out: 0.3 });
    const tI = T('z8', '两个整数'), tS = T('z9', '字符串加数字');
    const d = svg('circle', { cx: 40, cy: 138, r: 7, fill: RED, opacity: 0 }, co);
    const R1 = [tI + 0.2, 1.4], R2 = [tS + 0.2, 1.7];
    F((t) => {
      let x = 40, y = 138, on = 0;
      if (t >= R1[0] && t <= R1[0] + R1[1]) { x = 40 + 310 * (t - R1[0]) / R1[1]; y = 138; on = 1; }
      else if (t >= R2[0] && t <= R2[0] + R2[1]) { x = 40 + 310 * (t - R2[0]) / R2[1]; y = 271; on = 1; }
      d.setAttribute('cx', x.toFixed(1)); d.setAttribute('cy', y.toFixed(1)); d.setAttribute('opacity', on);
    });
    sfx('tick', R1[0], { g: 0.3 }); sfx('tick', R2[0], { g: 0.3 });
    lit(3, T('z7', '快路'), T('z7', '后备') + 0.4);
    lit(3, T('z8') + 0.25, T('z8', '跳过') + 0.45);
  }
  const tX1 = T('z10') - 0.3;
  cards.forEach((k, i) => fadeOut(k.w, tX1 + i * 0.04, { d: 0.3 }));
  for (let i = 0; i < 5; i++) OPK[i].push([T('z10'), DIMT], [T('z13') - 0.3, 1]);       // 讲局部时路线带退淡

  // ── 第二段（z10–z12）：对外同样，对内换过 ──
  const prog = (x, y, hh = 470) => {
    const w = h('div', 'abs', world); px(w, x, y, 440, hh);
    const f = h('div', 'abs frame navy', w); px(f, 0, 0, 440, hh); f.style.borderColor = RULE;
    const head = h('div', 'head', f, '02_counter.lua · ' + DATA.counter.src.length + ' 行');
    head.style.fontSize = '28px';
    // 28 行代码条按面板高度均分（行距随高度走）
    const gapY = (hh - 84 - 9 - 10) / (DATA.counter.src.length - 1);
    DATA.counter.src.forEach((line, i) => {
      const ind = line.length - line.replace(/^ +/, '').length, len = line.length - ind;
      const b = h('div', 'abs', w); px(b, 24 + ind * 7, 84 + i * gapY, Math.min(392 - ind * 7, Math.max(22, len * 7)), 9); b.style.background = NAVY;
    });
    return w;
  };
  const p2 = prog(120, 420); wipe(p2, T('z10'), { dir: 'l', d: 0.6 }); sfx('whoosh', T('z10'), { g: 0.4 });
  const outLab = lab(world, 640, 390, '对外', { w: 500, size: 30 }), inLab = lab(world, 1240, 390, '对内', { w: 500, size: 30 });
  fadeIn(outLab, T('z10') + 0.35, { d: 0.3 }); fadeIn(inLab, T('z11') + 0.05, { d: 0.3 });
  const vcs = ['5.1', '5.2', '5.3', '5.4', '5.5'].map((v, i) => { const e = cell(world, { x: 640 + i * 112, y: 442, w: 100, h: 84, text: v }); pop(e, T('z10') + 0.8 + i * 0.08, { from: 1.2, g: 0.3 }); return e; });
  // 五格 0.22 秒一格点亮；轻击只落在第 1、3、5 格（0.44 秒一下）：五下挤在 0.9 秒里像连击
  vcs.forEach((e, i) => { const tk = T('z10', '5点1') + i * 0.22; hl(e, tk, T('z10', '打印') - 0.1, { d: 0.22, out: 0.3 }); if (i % 2 === 0) sfx('tick', tk, { g: 0.35 }); });
  lit(0, T('z10'), T('z10', '打印')); lit(4, T('z10', '打印'), T('z11'));
  const tm = term(world, { x: 640, y: 546, w: 600, size: 30 });
  // 四行输出按列对齐（真实分隔符是制表符）：只给后面还有字段的列留宽，末列不占位。
  // 原来把制表符换成 4 个空格，片尾终端里第四行 35 个字宽 588px，超出 580px 的终端，「counter-error」末字被裁
  const OUTA = (() => {
    const rows = DATA.counter.out.map((line) => line.split('\t')), w = [];
    rows.forEach((r) => r.slice(0, -1).forEach((v, j) => { w[j] = Math.max(w[j] || 0, v.length + 2); }));
    return rows.map((r) => r.map((v, j) => (j === r.length - 1 ? v : v.padEnd(w[j]))).join(''));
  })();
  const outs = OUTA.map((line, i) => { const r = tm.out(line, T('z10', '打印') + i * 0.12); r.style.fontSize = '28px'; r.style.paddingLeft = '14px'; return r; });
  sfx('pop', T('z10', '打印'), { g: 0.4 });
  outs.forEach((r, i) => hl(r, T('z10', '同样') + i * 0.14, T('z11') - 0.2, { d: 0.22, out: 0.3 }));
  // 对内的三处变化写出具体内容，不再是「空格 → 实心格」的抽象记号（F22）：
  // 加法后面多了 MMBIN（P17：5.3 及以前只有 ADD）；回收从只有增量到增量、分代两种模式（H02、H05、F46）；
  // 数组每格从 16 字节到 9 字节（5.4.9 与 5.5.1 的数组公式，F30 实验）
  const INNER = [['指令', '指令', 'ADD', 'ADD<br>+ MMBIN'], ['回收', '回收', '增量', '增量<br>+ 分代'], ['数组的存法', '数组', '每格<br>16 字节', '每格<br>9 字节']];
  const rows = INNER.map(([name, w, before, after], i) => {
    const y = 442 + i * 112, t = T('z11', w);
    const lb = lab(world, 1236, y + 32, name, { w: 500, size: 28, color: NAVY }); fadeIn(lb, t, { d: 0.25 });
    const o = cell(world, { x: 1400, y: y + 6, w: 130, h: 76, cls: 'empty' }), n = cell(world, { x: 1580, y, w: 190, h: 100, cls: 'solid' });
    [[o, before], [n, after]].forEach(([e, html]) => {
      const v = e.querySelector('.v'); v.innerHTML = html;
      v.style.cssText += ';white-space:normal;text-align:center;font-size:26px;line-height:1.2';
    });
    pop(o, t + 0.1, { from: 1.2, g: 0.3 });
    const a = wire(ovT, [1530, y + 44], [1572, y + 50], { color: 'navy', w: 3 }); wireIn(a, t + 0.25, 0.3);
    pop(n, t + 0.5, { from: 1.2, g: 0.35 });
    to(n, T('z11', '换过') + i * 0.1, { scale: 1.2, duration: 0.16, yoyo: true, repeat: 1 });
    return [lb, o, a, n];
  });
  vcs.forEach((e, k) => { const tk = T('z11', '一代代') + k * 0.15; hl(e, tk, tk + 0.5, { d: 0.18, out: 0.25 }); });
  lit(2, T('z11'), T('z11') + 3.8);
  // 两块牌夹在输出行（下沿约 706）与 luaconf.h 框（812）之间：高 60、上下各留 22–24px；左缘对齐输出文字，右缘离「数组的存法」36px
  const eff = block(world, 640, 728, 200, 60, '效率', { size: 34, color: NAVY });
  const port = block(world, 1000, 728, 200, 60, '可移植', { size: 34, color: NAVY });
  fadeIn(eff.e, T('z12', '效率'), { d: 0.25 }); hl(eff.e, T('z12', '效率'), T('z12', '可移植'), { d: 0.22, out: 0.3 });
  fadeIn(port.e, T('z12', '可移植'), { d: 0.25 }); hl(port.e, T('z12', '可移植'), T('z12', '编译时'), { d: 0.22, out: 0.3 });
  const tl2 = path(ovT, 'M850,758 L990,758', 'ink', { w: 2.5 }); tl2.setAttribute('marker-start', 'url(#ah' + ovT._seq + '-ink)');
  const tl2len = tl2.getTotalLength(); tl2.style.strokeDasharray = tl2len + ' ' + tl2len;
  fromTo(tl2, T('z12', '可移植') + 0.25, { strokeDashoffset: tl2len, autoAlpha: 0 }, { strokeDashoffset: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.inOut', immediateRender: true });
  // r11：这两项不在 luaconf.h 里：跳转表/switch 的选择在 lvm.c:39–43，C++ 异常/longjmp 的选择在 ldo.c:74–105（FACTS P58、P60）。
  //      框头改成「编译期选择」，两项各带文件名，顶栏不留单一文件。框随「取舍」出来（原来等到「留给」，第二行只够 3.1 秒，F04 要 3.5 秒）
  const tK = T('z12', '取舍') - 0.2;
  const cf = h('div', 'abs frame', world); px(cf, 640, 812, 1160, 124);
  const cfHead = h('div', 'head', cf, '编译期选择');
  const cfItem = (x, file, text) => lab(world, x, 894, '<span style="font-family:\'Mono\',\'Sans SC\';color:' + DIM + '">' + file + '</span>　' + text, { size: 30 });
  const c1 = cfItem(672, 'lvm.c', '分派：跳转表 或 switch'), c2 = cfItem(1160, 'ldo.c', '错误处理：C++ 异常 或 longjmp');
  wipe(cf, tK, { dir: 'l', d: 0.5 }); fadeIn(c1, tK + 0.3, { d: 0.3 }); fadeIn(c2, tK + 0.5, { d: 0.3 }); sfx('whoosh', tK, { g: 0.35 });
  HUD.push([tK, ''], [T('z13'), ''], [T('z19'), '']);   // 编译期选择、手册原文与六样东西三段都不对应某一个文件：不留上一段的 lvm.c
  [outLab, ...vcs, ...outs].forEach((e) => to(e, T('z12') - 0.1, { opacity: DIMT, duration: 0.4 }));
  const tX2 = T('z13') - 0.2;   // 退场在手册原文擦入（T('z13', '手册') + 0.3）之前收完
  [p2, outLab, inLab, ...vcs, ...outs, ...rows.flat(), eff.e, port.e, tl2, cf, c1, c2].forEach((e) => fadeOut(e, tX2, { d: 0.35 }));

  // ── 第三段（z13–z18）：手册的第一章 ──
  const qTag = txt(world, 120, 404, 'manual.html  §1', 'lab');
  const q = h('div', 'abs', world); px(q, 120, 446); q.style.font = '400 40px/1.35 "Inter", "Sans SC"'; q.style.color = NAVY;
  const QL = ['Lua combines <span class="qh">simple procedural syntax</span>',
    'with <span class="qh">powerful data description constructs</span>',
    'based on associative arrays',
    'and <span class="qh">extensible semantics</span>.'];
  const qlines = QL.map((html) => {
    const d = h('div', '', q, ''); d.style.position = 'relative';
    const sp = h('span', 'v', d, html); sp.style.position = 'relative'; sp.style.display = 'block';
    return d;
  });
  [...q.querySelectorAll('.qh')].forEach((sp) => { sp.style.position = 'relative'; sp.style.display = 'inline-block'; });
  fadeIn(qTag, T('z13', '手册'), { d: 0.3 }); wipe(q, T('z13', '手册') + 0.3, { dir: 'l', d: 0.7 }); sfx('whoosh', T('z13', '手册') + 0.3, { g: 0.35 });
  // 手册原文：讲到哪一句，整行压一条实心深蓝带（带子跟着旁白往下走）
  const qw = [T('z14', '语法简单'), T('z14', '描述数据'), T('z14', '语义')];
  hl(qlines[0], qw[0], qw[1], { d: 0.25, out: 0.35 });
  hl(qlines[1], qw[1], qw[2], { d: 0.25, out: 0.35 });
  hl(qlines[3], qw[2], T('z15'), { d: 0.25, out: 0.35 });
  const zh = [['语法简单', 120], ['描述数据的能力强', 392], ['语义可以扩展', 800]].map(([name, x], i) => {
    const t = T('z14', ['语法简单', '描述数据', '语义'][i]);
    const e = lab(world, x, 680, '', { size: 38, color: NAVY });
    e.style.padding = '4px 12px';
    inner(e, name);
    fadeIn(e, t + 0.05, { d: 0.3 }); sfx('blip', t, { g: 0.3 });
    return { e, t };
  });
  hl(zh[0].e, zh[0].t + 0.05, qw[1], { d: 0.22, out: 0.3 });
  hl(zh[1].e, qw[1], qw[2], { d: 0.22, out: 0.3 });
  hl(zh[2].e, qw[2], T('z15'), { d: 0.22, out: 0.3 });
  const t15 = T('z15') + 0.1;
  const cA = path(ovT, 'M552,744 L552,766', 'navy', { w: 2.5, arrow: false }), cB = path(ovT, 'M914,744 L914,766', 'navy', { w: 2.5, arrow: false });
  draw(cA, t15, 0.3); draw(cB, t15 + 0.15, 0.3);
  const ch1 = block(world, 452, 768, 200, 88, '表', { size: 38, color: NAVY, border: '2px solid ' + NAVY });
  const ch2 = block(world, 814, 768, 200, 88, '元表', { size: 38, color: NAVY, border: '2px solid ' + NAVY });
  fadeIn(ch1.e, T('z15', '表'), { d: 0.3 }); hl(ch1.e, T('z15', '表'), T('z15', '元表'), { d: 0.22, out: 0.3 });
  fadeIn(ch2.e, T('z15', '元表'), { d: 0.3 }); hl(ch2.e, T('z15', '元表'), T('z16'), { d: 0.22, out: 0.3 });
  const src = txt(world, 1240, 392, 'lua.org', 'lab'); fadeIn(src, T('z17') + 0.05, { d: 0.3 });
  const USEC = [['生产级', 1240, 430], ['工业应用', 1240, 542], ['嵌入式系统', 1530, 542], ['游戏', 1530, 644]];
  const chips = USEC.map(([n, x, y], i) => {
    const b = block(world, x, y, 270, 92, n, { size: 30, color: NAVY, border: '2px solid ' + NAVY });
    const t = i === 0 ? T('z16', '生产级') : (i === 1 ? T('z17', '工业') : (i === 2 ? T('z17', '嵌入式') : T('z17', '游戏')));
    fadeIn(b.e, t, { d: 0.3 }); hl(b.e, t, t + 1.1, { d: 0.22, out: 0.3 });
    return b.e;
  });
  const t18 = T('z18') + 0.1, t18b = T('z18', '三万多') + 0.3;
  // 文件数只在总行数下面那条说明里写一次（原来「34 个 C 文件 · 27 个头文件」在左上又写了一遍）
  const numBox = h('div', 'abs', world); px(numBox, 1240, 740, 560, 130); numBox.style.background = NAVY;
  const num = txt(numBox, 24, 22, '0', 't-big'); num.style.color = PAGE; fadeIn(num, t18 + 0.2, { d: 0.25 });
  F((t) => { const v = fmtN(DATA.totals.lines * clamp((t - t18 - 0.3) / (t18b - t18 - 0.3))); if (v !== num._v) { num.textContent = v; num._v = v; } });
  const numL = lab(numBox, 24 + 6 * 57.6 + 24, 64, '行 C', { size: 38 }); numL.style.color = PAGE; fadeIn(numL, t18b, { d: 0.3 }); sfx('thud', t18b, { g: 0.45 });
  fadeIn(numBox, t18, { d: 0.3 });
  run(T('z18') + 0.4, 1.6); sfx('drive', T('z18') + 0.4, { g: 0.3 });
  // z18：集成在总行数下方的源码构成条（按 C 源文件与头文件真实比例切分，全由 T() 驱动）
  const tX3 = T('z19') - 0.3;
  const compWrap = h('div', 'abs', world); px(compWrap, 1240, 882, 560, 62);
  const compC = h('div', 'abs', compWrap); px(compC, 0, 0, Math.round(560 * DATA.totals.c / (DATA.totals.c + DATA.totals.h)), 10); compC.style.background = NAVY;
  const compH = h('div', 'abs', compWrap); px(compH, Math.round(560 * DATA.totals.c / (DATA.totals.c + DATA.totals.h)) + 4, 0, 560 - Math.round(560 * DATA.totals.c / (DATA.totals.c + DATA.totals.h)) - 4, 10); compH.style.background = '#7B80B8';
  const compNote = block(compWrap, 0, 16, 560, 46, '含注释与空行 · ' + DATA.totals.c + ' 个 .c + ' + DATA.totals.h + ' 个 .h', { size: 28, color: NAVY, border: '2px solid #B8BCD0' });
  // 说明条随旁白「连同注释和空行」出来，读得完；数字落定后整条压实心
  wipe(compWrap, T('z18', '注释') - 0.1, { dir: 'l', d: 0.45 });
  const tX3n = T('z19') + 0.6;   // 总行数与说明条在下半屏（y ≥ 740），与 z19 的六块（y 420–710）不相交：多留 0.9 秒读完
  hl(compNote.e, t18b + 0.45, tX3n - 0.25);
  [qTag, q, ...zh.map((z) => z.e), ch1.e, ch2.e, cA, cB].forEach((e) => to(e, T('z16') - 0.1, { opacity: DIMT, duration: 0.4 }));
  [qTag, q, ...zh.map((z) => z.e), ch1.e, ch2.e, cA, cB, ...chips, src].forEach((e) => fadeOut(e, tX3, { d: 0.35 }));
  fadeOut(compWrap, tX3n, { d: 0.35 });
  // 白字先退、深蓝条后走：条还半透明的时候，白字压不住底
  to(num, tX3n, { autoAlpha: 0, duration: 0.2 }); to(numL, tX3n, { autoAlpha: 0, duration: 0.2 });
  fadeOut(numBox, tX3n + 0.2, { d: 0.3 });

  // ── 第四段（z19–z23）：撑起它的六样东西 ──
  const BX = (i) => 130 + i * 280, BX2 = (i) => 165 + i * 266, BW = 260, BH = 290, BY = 420;
  const blocks = [0, 1, 2, 3, 4, 5].map((i) => {
    const w = h('div', 'abs', world); px(w, BX(i), BY, BW, BH); w.style.border = '2px solid #B8BCD0'; w.style.background = '#F6F7FC';
    const cap = h('div', 'abs', w); px(cap, 0, 0, BW, 8); cap.style.background = NAVY; cap.style.opacity = '0'; w._cap = cap;
    return w;
  });
  blocks.forEach((w, i) => fadeIn(w, T('z19') + 0.1 + i * 0.1, { d: 0.4 })); sfx('whoosh', T('z19') + 0.1, { g: 0.4 });
  const tB = T('z19') + 0.9;   // 框一摆好就放进各自的小图，不留 1.5 秒的六个空框
  const inG = (i, els) => els.forEach((e, k) => { const t = tB + i * 0.08 + k * 0.04; if (e.tagName === 'path') wireIn(e, t, 0.3); else fadeIn(e, t, { d: 0.3 }); });
  {
    const c = blocks[0], v1 = cell(c, { x: 40, y: 70, w: 96, h: 72, text: '1' }), v2 = cell(c, { x: 144, y: 70, w: 76, h: 72, text: '03' });
    v2.style.background = NAVY; v2.style.color = PAGE; v2.style.borderColor = NAVY; inG(0, [v1, v2]);
  }
  {
    const c = blocks[1], o = overlay(c), fr = h('div', 'abs', c); px(fr, 50, 60, 160, 104); fr.style.border = '2px solid ' + NAVY;
    const cs = [[56, 66, ''], [104, 66, ''], [152, 66, ''], [56, 114, '键'], [152, 114, '值']].map(([x, y, tx]) => { const e = cell(c, { x, y, w: 44, h: 44, text: tx }); e.style.borderColor = NAVY; return e; });
    const a = wire(o, [104, 136], [148, 136], { color: 'navy', w: 2.5 });
    inG(1, [fr, ...cs, a]);
  }
  {
    const c = blocks[2], o = overlay(c);
    svg('circle', { cx: 130, cy: 112, r: 54, fill: 'none', stroke: ORBIT, 'stroke-width': 3, 'stroke-dasharray': '7 7' }, o);
    const ld = svg('circle', { cx: 130, cy: 58, r: 10, fill: NAVY }, o);
    F((t) => { const a = -Math.PI / 2 + Math.max(0, t - tB) * Math.PI / 2; ld.setAttribute('cx', (130 + 54 * Math.cos(a)).toFixed(2)); ld.setAttribute('cy', (112 + 54 * Math.sin(a)).toFixed(2)); });
    inG(2, [o]);
  }
  {
    const c = blocks[3];
    inG(3, [0, 1, 2, 3].map((i) => { const e = cell(c, { x: 102, y: 56 + i * 38, w: 56, h: 34, cls: 'c' }); if (i === 0) { e.style.background = INK; e.style.color = PAGE; } return e; }));
  }
  {
    const c = blocks[4], o = overlay(c);
    const a = cell(c, { x: 60, y: 62, w: 56, h: 44, cls: 'c' }), b = cell(c, { x: 60, y: 150, w: 56, h: 44, cls: 'c' });
    a.style.background = INK; a.style.color = PAGE;
    inG(4, [a, b]); wireIn(wire(o, [124, 172], [124, 84], { color: 'red', w: 3, bend: 110 }), tB + 0.5, 0.4);
  }
  {
    const c = blocks[5], lc = txt(c, 26, 92, 'C', 'lab ink'), ll = txt(c, 204, 92, 'Lua', 'lab navy');
    const cs = [66, 110, 154].map((x) => cell(c, { x, y: 84, w: 40, h: 56 }));
    cs[1].style.background = HL; inG(5, [lc, ...cs, ll]);
  }
  const NAMES = ['标签值', '表', '解释循环', '栈', '跳转点', '虚拟栈'];
  // 「一种表」里的「表」不能单独找：'表' 会先命中「标签值」里的「表」，那一句的高亮窗口就成了空的
  const tT = [T('z20', '标签值'), T('z20', '种表'), T('z20', '解释循环'), T('z20', '栈'), T('z21', '跳转点'), T('z21', '虚拟栈')];
  const plates = ['lobject.c', 'ltable.c', 'lvm.c', 'lstate.c', 'ldo.c', 'lapi.c'].map((f, i) => {
    const e = txt(blocks[i], 0, 206, '', ''); px(e, 2, 206, BW - 4, 64);
    const sp = h('span', 'v', e, NAMES[i]);
    sp.style.cssText = 'position:relative;display:block;width:' + (BW - 4) + 'px;text-align:center;font:' + F38 + ';color:' + NAVY + ';line-height:64px';
    pop(e, tT[i], { from: 1.2, g: 0.35 }); to(blocks[i], tT[i], { borderColor: NAVY, duration: 0.3 }); to(blocks[i]._cap, tT[i], { opacity: 1, duration: 0.25 });
    return e;
  });
  // 六样东西：讲到哪一样，哪一块压实心深蓝底；讲到下一块时带子移过去
  for (let i = 0; i < 6; i++) {
    const b = i + 1 < 6 ? tT[i + 1] : T('z22', '合在一起');
    hl(plates[i], tT[i], b, { d: 0.22, out: 0.3 });
  }
  blocks.forEach((w, i) => to(w, T('z22') + 0.15 + i * 0.13, { scale: 1.05, duration: 0.16, yoyo: true, repeat: 1, ease: 'power1.inOut' }));
  const tJ = T('z22', '合在一起');
  blocks.forEach((w, i) => to(w, tJ, { x: 35 - i * 14, duration: 0.9, ease: 'power3.inOut' }));
  sfx('whoosh', tJ, { g: 0.45 });
  run(T('z22', '完整') + 0.05, 1.0); sfx('drive', T('z22', '完整') + 0.05, { g: 0.3 });
  const more = ['存值·说明类型', '数组·记录·元表', '快路·后备', '寄存器·调用帧·上值', '错误·协程', '传值·调用'].map((m, i) => {
    // 注解字号 28px（全片下限）：最长的「寄存器·调用帧·上值」约 230px，在 268px 宽里放得下
    const e = txt(world, BX2(i) - 4, 726, m, ''); px(e, BX2(i) - 4, 726, BW + 8); e.style.textAlign = 'center'; e.style.font = '400 28px/1.3 "Inter", "Sans SC"'; e.style.color = DIM;
    // 六条用途 0.42 秒一条走完（原来 0.55 秒一条，最后一条和「多做几件事」都只留 2 秒就退场）
    fadeIn(e, T('z23') + 0.2 + i * 0.42, { d: 0.3 });
    // 每一样东西都多做几件事：讲到它时，那一块再亮一次
    hl(plates[i], T('z23') + 0.2 + i * 0.42, T('z23') + 0.7 + i * 0.42, { d: 0.22, out: 0.3 });
    return e;
  });
  const tMore = T('z23', '多做') - 0.4;
  const br = brk(world, { x: 165, y: 772, w: 1590, color: 'navy', below: true, drop: 16 }); fadeIn(br, tMore + 0.3, { d: 0.4 });
  const moreL = block(world, 165, 796, 1590, 64, '多做几件事', { size: 30, color: PAGE, border: '2px solid ' + NAVY });
  moreL.e.style.background = NAVY;
  fadeIn(moreL.e, tMore, { d: 0.4 });
  const tX4 = T('z24') - 0.25;   // 退场 0.35 秒，在 z24 的入口牌（T('z24') + 0.15）进场前收完
  blocks.forEach((w) => fade(w, tX4, 0.35)); [...more, br, moreL.e].forEach((e) => fadeOut(e, tX4, { d: 0.35 }));
  for (let i = 0; i < 5; i++) OPK[i].push([T('z19') + 0.3, DIMT]);

  // ── 第五段（z24–z26）：从 main 读到 luaV_execute ──
  // luac 列表停到 z27 开头才退（readable：CALL 行要 3.5 秒、第 10 行源码要 2.9 秒）：退场 0.35 秒正好在 z27 三块面板进场（T('z27') + 0.35）时收完
  const t25 = T('z25'), tArr = t25 + 2.0, tX5 = T('z27'), tRd = T('z24') + 0.15;
  const pass = (i) => { const f = (i * 345 + 150) / 1335; return t25 + 2.0 * (f < 0.5 ? Math.sqrt(f / 2) : 1 - Math.sqrt((1 - f) / 2)); };
  for (let i = 0; i < 4; i++) { OPK[i].push([pass(i), 1]); lit(i, pass(i), tX5 + 0.5); }
  // 这一段自上而下：两块入口牌（离路线带 24px）→ 阅读带 → 终端命令行 → 指令列表，层与层之间留 24px 以上
  const RDY = 360, BARY = 455, TMY = 500, LSTY = 566;
  const rdA = block(world, 120, RDY, 300, 64, 'lua.c · main', { size: 30, color: PAGE, border: '2px solid ' + INK });
  rdA.e.style.background = INK;
  const rdB = block(world, 1420, RDY, 300, 64, 'luaV_execute', { size: 30, color: PAGE, border: '2px solid ' + INK });
  rdB.e.style.background = INK;
  fadeIn(rdA.e, tRd, { d: 0.35 }); fromTo(rdA.e, T('z24', 'main'), { scale: 1 }, { scale: 1.08, duration: 0.16, yoyo: true, repeat: 1, immediateRender: false });
  fadeIn(rdB.e, tArr, { d: 0.35 });
  // 从 main 读到 luaV_execute：一条深蓝带按 t 铺开（画面是 t 的纯函数）；带头的箭头在开读之前不画
  const rdBar = h('div', 'abs', world); px(rdBar, 120, BARY - 15, 0, 30); rdBar.style.background = NAVY;
  const rd = path(ovT, 'M0,0', 'navy', { w: 5, arrow: false });
  F((t) => {
    const k = clamp((t - t25) / 2.0), ex = 120 + 1335 * k;
    rdBar.style.width = (1335 * k).toFixed(1) + 'px';
    rd.setAttribute('d', t < t25 ? 'M0,0' : 'M' + (ex - 28).toFixed(1) + ',' + (BARY - 28) + ' L' + ex.toFixed(1) + ',' + BARY + ' L' + (ex - 28).toFixed(1) + ',' + (BARY + 28));
  });
  sfx('drive', t25, { g: 0.3 });
  const dA = svg('circle', { cx: 120, cy: BARY, r: 9, fill: NAVY }, ovT), dB = svg('circle', { cx: 1455, cy: BARY, r: 9, fill: NAVY }, ovT);
  fromTo(dA, T('z24') + 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  fromTo(dB, tArr, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  HUD.push([tRd, 'lua.c'], [tArr, 'lvm.c']);
  run(T('z24') + 0.2, 1.6); sfx('drive', T('z24') + 0.2, { g: 0.3 });
  const t26 = T('z26') + 0.1, tL = T('z26', 'luac') + 0.05;
  // z25：沿阅读带依次点亮 4 枚源码里程碑，在 luac 终端进场前完整退场，不与下方命令行相撞
  const msSpec = [['lzio.c', 180, 0.3], ['llex.c', 500, 0.8], ['lparser.c', 840, 1.3], ['lvm.c', 1200, 1.85]];
  const msNodes = msSpec.map(([fn, mx, dt], i) => {
    const b = block(world, mx, 496, 210, 50, fn, { size: 28, color: NAVY, border: '2px solid ' + NAVY });
    b.sp.style.fontFamily = '"Mono", "Sans SC"';
    const ts = t25 + dt;
    fadeIn(b.e, ts, { d: 0.25 });
    const te = i < 3 ? t25 + msSpec[i + 1][2] : Math.max(tArr + 0.6, t26 - 0.45);
    hl(b.e, ts, te);
    fade(b.e, t26 - 0.35, 0.25);
    return b.e;
  });
  // 写明起点、放在淡入（tArr–tArr+0.35）之后：与 show() 的 scale 补间重叠时，to() 的起点取决于 seek 的历史（scan NONDET 57:26）
  fromTo(rdB.e, tArr + 0.4, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false });
  const tm2 = term(world, { x: 120, y: TMY, w: 900, size: 34 });
  const cmd = tm2.cmd('luac -l 02_counter.lua', t26, { cps: 26, cursorUntil: tX5, sfxGain: 0.5 });
  appear(cmd.row, t26 - 0.05);
  const L5 = DATA.counter.listing[0].code.slice(0, 5);
  // 行号列整列补齐：原来只给「]」补空格，[1] 与 [10] 后面的操作码错开一格
  // CLOSURE 的注释是 luac 打印的原型地址，实验数据里只留了占位符「<address>」：画面上不写这个占位符（第 9、17 章同样处理）
  const fmt = (c) => String(c.pc).padStart(2) + '  ' + ('[' + c.line + ']').padEnd(6) + '  ' + c.op.padEnd(11) + c.args.padEnd(8) + (c.cmt && c.cmt !== '<address>' ? '; ' + c.cmt : '');
  const lst = code(world, { x: 120, y: LSTY, w: 900, lines: L5.map((c) => [null, fmt(c)]), kind: 'c', size: 30, ln: false });
  appear(lst.el, tL - 0.05); lst.rows.forEach((r, i) => appear(r, tL + i * 0.14)); sfx('tick', tL, { g: 0.35 });
  const y2 = LSTY + 14 + 2 * 45, y4 = LSTY + 14 + 5 * 45, tB2 = T('z26', '指令');
  // 括线画在高亮条右侧（条的右缘在 x=1020）：画在条上就是深蓝压深蓝，看不见；源码那一行也从条的右边起
  const bk = path(ovT, 'M1022,' + (y2 + 6) + ' L1036,' + (y2 + 6) + ' L1036,' + (y4 - 6) + ' L1022,' + (y4 - 6), 'navy', { w: 2.5, arrow: false });
  const cn = path(ovT, 'M1036,' + ((y2 + y4) / 2) + ' L1060,' + ((y2 + y4) / 2), 'navy', { w: 2.5, arrow: false });
  draw(bk, tB2, 0.4); draw(cn, tB2 + 0.35, 0.2); sfx('blip', tB2, { g: 0.3 });
  const srcL = txt(world, 1070, (y2 + y4) / 2 - 19, DATA.counter.src[9], 'mono navy'); srcL.style.fontSize = '28px'; fadeIn(srcL, tB2 + 0.25, { d: 0.3 });
  [2, 3, 4].forEach((i) => hl(lst.rows[i], tB2, Infinity, { d: 0.25 }));
  HUD.push([t26, 'luac.c']);
  [rdA.e, rdB.e, rdBar, rd, dA, dB, cmd.row, lst.el, bk, cn, srcL].forEach((e) => fade(e, tX5, 0.35));

  // ── 第六段（z27–z29）：每个解释器都要回答的三件事 ──
  const PX = [120, 680, 1240], PW = 560, PH = 340, PY = 420;
  const panels = PX.map((x) => { const w = h('div', 'abs frame', world); px(w, x, PY, PW, PH); w.style.border = '2px solid ' + RULE; w.style.background = PAGE; return w; });
  // 三块面板等 luac 列表退完（z27 + 0.35）再进：列表多停 0.25 秒，CALL 那一行和第 10 行源码读得完
  panels.forEach((w, i) => fadeIn(w, T('z27') + 0.35 + i * 0.12, { d: 0.4 })); sfx('whoosh', T('z27') + 0.35, { g: 0.4 });
  for (let i = 0; i < 5; i++) OPK[i].push([T('z27') + 0.1, DIMT], [T('z30') - 0.1, 1]);
  const topB = brk(world, { x: 120, y: 398, w: 1680, color: 'navy', drop: 12 }); fadeIn(topB, T('z27', '同样'), { d: 0.4 });
  const tP = [T('z28', '值怎样'), T('z28', '代码怎样'), T('z28', '内存怎样')];
  const headT = [T('z27') + 1.0, T('z27') + 2.2, T('z27') + 3.4];
  ['值', '执行', '回收'].forEach((n, i) => {
    const hd = h('div', 'head', panels[i], n);
    hd.style.background = i === 1 ? INK : NAVY;
    fromTo(hd, headT[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, immediateRender: true });
  });
  // 左上角的文件名在结语的总结段不跟着一秒一换（z20、z28 每样东西一秒，文件名读不完，只剩闪）：这两段不标文件
  HUD.push([T('z27'), '']);
  {
    // 值：一个 TValue 的 16 个字节 = 值 8 + 标签 1 + 填充 7
    const p = panels[0], s1 = cell(p, { x: 40, y: 112, w: 236, h: 64, text: '40' }), s2 = cell(p, { x: 280, y: 112, w: 56, h: 64, text: '03' }), s3 = cell(p, { x: 340, y: 112, w: 190, h: 64, text: '', cls: 'pad' });
    s1.style.borderColor = NAVY; s2.style.background = NAVY; s2.style.color = PAGE; s2.style.borderColor = NAVY; s2.style.fontSize = '28px'; s3.style.borderColor = RULE;
    [s1, s2, s3].forEach((e, i) => fadeIn(e, T('z27') + 0.6 + i * 0.08, { d: 0.25 }));
    [lab(p, 144, 190, '值', { color: NAVY }), lab(p, 280, 190, '标签', { color: NAVY }), lab(p, 407, 190, '填充', { color: DIM })].forEach((e, i) => fadeIn(e, tP[0] + 0.1 + i * 0.08, { d: 0.25 }));
    hl(s1, tP[0] + 0.3, tP[0] + 2.4, { d: 0.22, out: 0.3 });
    hl(s2, tP[0] + 0.3, tP[0] + 2.4, { d: 0.22, out: 0.3 });
  }
  {
    // 执行：PC 在指令里往下走
    const p = panels[1], po = overlay(p);
    const opRows = L5.map((c, i) => {
      const e = txt(p, 126, 104 + i * 42, '', 'mono ink'); px(e, 126, 104 + i * 42, 388);
      e.style.padding = '2px 12px'; e.style.boxSizing = 'border-box';
      const sp = h('span', 'v', e, c.op); sp.style.position = 'relative'; sp.style.fontSize = '28px';
      fadeIn(e, T('z27') + 0.7 + i * 0.05, { d: 0.25 }); return e;
    });
    const pc = svg('path', { d: 'M96,110 L116,121 L96,132 Z', fill: RED }, po);
    fromTo(pc, tP[1] + 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
    for (let i = 1; i < 5; i++) { const tk = tP[1] + 0.4 + (i - 1) * 0.5; to(pc, tk, { y: 42 * i, duration: 0.3, ease: 'power2.inOut' }); hl(opRows[i - 1], tk - 0.3, tk, { d: 0.2, out: 0.2 }); hl(opRows[i], tk, i < 4 ? tk + 0.5 : Infinity, { d: 0.2, out: 0.2 }); sfx('tick', tk, { g: 0.25 }); }
  }
  {
    // 回收：一串堆对象里收走一个
    const p = panels[2], po = overlay(p);
    const d3 = [30, 210, 390].map((x) => disc(p, { x, y: 130, d: 150 }));
    // 箭头尖落在圆盘中心：圆盘不透明时被深蓝盖住，圆盘缩淡收回后就露出一个游离的箭头，所以不要箭头
    const l3 = [0, 1].map((i) => wire(po, [105 + i * 180, 205], [285 + i * 180, 205], { color: 'navy', w: 3, arrow: false }));
    d3.forEach((e, i) => fadeIn(e, T('z27') + 0.8 + i * 0.06, { d: 0.25 }));
    l3.forEach((e, i) => wireIn(e, T('z27') + 0.9 + i * 0.12, 0.3));
    const tG3 = tP[2] + 0.5;
    to(d3[1], tG3, { opacity: 0.22, scale: 0.35, duration: 0.6, transformOrigin: '50% 50%' });
    l3.forEach((e) => to(e, tG3, { opacity: 0.22, duration: 0.6 })); sfx('blip', tG3, { g: 0.3 });
  }
  const t29 = T('z29') + 0.1, t29b = T('z29', '三万多');
  const nBox = h('div', 'abs', world); px(nBox, 640, 790, 1160, 120); nBox.style.background = NAVY;
  // 数字与「行 C」在 1160px 里居中：数字 345.6px + 间距 24 + 「行 C」75px，左边留 357
  const n2 = txt(nBox, 357, 18, fmtN(DATA.totals.lines), 't-big'); n2.style.color = PAGE;
  const n2L = lab(nBox, 727, 40, '行 C', { size: 38 }); n2L.style.color = PAGE;
  // 条先摆到位，数字与条同时出现：白字必须压在实心深蓝上才读得出
  fadeIn(nBox, t29b - 0.3, { d: 0.3 });
  appear(n2, t29b);
  fromTo(n2, t29b, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: 'back.out(2.2)' });
  sfx('pop', t29b + 0.05, { g: 0.5 });
  fadeIn(n2L, t29b + 0.25, { d: 0.3 });
  lit(3, tP[1], tP[2] + 2.0);
  const tX6 = T('z30') - 0.45;
  [...panels, topB].forEach((e) => fadeOut(e, tX6, { d: 0.35 }));
  // 白字先退、深蓝条后走
  to(n2, tX6, { autoAlpha: 0, duration: 0.2 }); to(n2L, tX6, { autoAlpha: 0, duration: 0.2 });
  fadeOut(nBox, tX6 + 0.2, { d: 0.3 });

  // ── 第七段（z30–z34）：标志、宿主、这条路再走一遍 ──
  // 三栏顶对齐在 y=362（路线带下沿 338 之下 24px）：左 = 那 28 行程序，中 = 宿主框里的标志，右 = 终端。
  // 标志连同绕行的月亮（轨道半径 1.414 + 月亮半径 0.293 个单位）整个落在标题栏下面的框体里：S=380 时上下各留 20px。
  const S = 380, FY = 362, FH = 548, PCX = 900, PCY = 668;
  const LX = Math.round(PCX - 1.53851 / 2.98311 * S), LY = Math.round(PCY - 1.56889 / 2.98311 * S);
  const logo = h('div', 'abs', world); px(logo, LX, LY, S, S);
  const sv = svg('svg', { viewBox: DATA.logo.viewBox, width: S, height: S, style: 'display:block;overflow:visible' }, logo);
  for (const { tag, ...a } of DATA.logo.shapes) svg(tag, a, sv);
  const moon = svg('circle', DATA.logo.moon, sv);
  const MR = Math.hypot(+DATA.logo.moon.cx, +DATA.logo.moon.cy), MA = Math.atan2(+DATA.logo.moon.cy, +DATA.logo.moon.cx), tMoon = T('z30', '月亮');
  F((t) => { const a = MA - Math.PI * 2 * Math.max(0, t - tMoon) / 9; moon.setAttribute('cx', (MR * Math.cos(a)).toFixed(4)); moon.setAttribute('cy', (MR * Math.sin(a)).toFixed(4)); });
  pop(logo, T('z30') + 0.05, { from: 1.2, g: 0.55 });
  /* z30：右侧几何标志释义卡，随旁白「月亮」「行星」依次高亮，在宿主框进场前完整退场 */
  const tHostIn = T('z31', '宿主'), tCmdIn = T('z31', 'lua');
  const z30Mid = Math.min(tMoon + 1.15, Math.max(tMoon + 0.5, Tend('z30') - 0.55));
  const z30Card = h('div', 'abs frame navy', world); px(z30Card, 1220, 466, 560, 212); z30Card.style.background = '#F6F7FC';
  const z30R1 = block(z30Card, 24, 24, 512, 72, '月亮 · 绕行卫星', { size: 30, color: NAVY, border: '2px solid ' + NAVY });
  const z30R2 = block(z30Card, 24, 114, 512, 72, '行星 · 中心主体', { size: 30, color: NAVY, border: '2px solid ' + NAVY });
  fadeIn(z30Card, T('z30') + 0.15, { d: 0.35 });
  hl(z30R1.e, tMoon, z30Mid);
  hl(z30R2.e, z30Mid, Math.max(z30Mid + 0.5, tHostIn - 0.35));
  fadeOut(z30Card, tHostIn - 0.35, { d: 0.3 });

  const host = h('div', 'abs frame', world); px(host, 640, FY, 520, FH); host.style.borderWidth = '4px';
  // 标题栏随框一起擦出来（不单独淡入：白字压在半透明的墨色栏上有几帧读不出）
  const hostHead = h('div', 'head', host, '宿主程序 lua.c');
  wipe(host, tHostIn, { dir: 'l', d: 0.6 }); sfx('whoosh', tHostIn, { g: 0.4 });
  // z31：命令行宿主说明条紧贴终端命令行下方，在输出行打印前完整退场
  const hostNote = block(world, 1220, 444, 580, 60, '宿主：命令行程序 lua', { size: 30, color: NAVY, border: '2px solid ' + NAVY });
  fadeIn(hostNote.e, tHostIn + 0.35, { d: 0.3 });
  hl(hostNote.e, tCmdIn - 0.1, Math.max(tCmdIn + 0.6, T('z32') + 0.1));
  fadeOut(hostNote.e, T('z33') - 0.25, { d: 0.35 });
  HUD.push([tCmdIn, 'lua.c']);
  const tm3 = term(world, { x: 1220, y: FY, w: 580, size: 34 });
  const cmd3 = tm3.cmd('lua 02_counter.lua', tCmdIn + 0.2, { cps: 26, cursorUntil: s.end, sfxGain: 0.5 });
  appear(cmd3.row, tCmdIn + 0.15);
  // r11：z32 走两圈：首圈配「宿主加载一段 Lua」，次圈配「从头再走一遍」（原先一圈 2 秒，在「从头」之前就走完了）
  const R1 = T('z32', '宿主') - 0.1, R1b = T('z32', '从头') - 0.2, R2 = T('z33') + 0.25, R3 = T('z34') + 0.3;
  run(R1, 1.4); run(R1b, 1.4); run(R2, 1.4); run(R3, 2.0);
  [R1, R1b, R2, R3].forEach((t) => sfx('drive', t, { g: 0.3 }));
  const p3 = prog(120, FY, FH); wipe(p3, T('z33') + 0.05, { dir: 'l', d: 0.5 });
  // 下一次运行：同样的四行，一条一条打印出来（刚打印的那一行压实心深蓝底）
  const outT = [T('zT35') + 0.05, T('zT35') + 0.61, T('zT35') + 1.17, T('zT35') + 1.73];
  const out3 = OUTA.map((line, i) => { const r = tm3.out(line, outT[i]); r.style.fontSize = '28px'; r.style.paddingLeft = '14px'; hl(r, outT[i], Infinity, { d: 0.22 }); return r; });
  sfx('pop', outT[0], { g: 0.35 });

  // ── 收尾：整屏淡出，把画面交给片尾名单 ──
  const tOut = s.end - 0.4;
  // 流程条只淡出、不写 transform：fadeOut 会补间 y/x，倒着 seek 回来时留下单位矩阵，和直接跳到这里的 none 不一致（scan NONDET）
  to(strip, tOut, { autoAlpha: 0, duration: 0.5, ease: 'power2.in' });
  [logo, host, cmd3.row, p3, ...out3].forEach((e) => fadeOut(e, tOut, { d: 0.5 }));

  F((t) => {
    for (const [el, ws] of HLW) {
      let on = false, a = 0, c = 0;
      for (const [x, b] of ws) if (t >= x && t < b) { on = true; a = x; c = b; break; }
      on = on && visOf(el) >= BARGATE;
      el._bar.style.opacity = on ? '1' : '0';
      if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
      if (on) softenCode(el._bar, t, a, c);
    }
  });

  OPK.forEach((k) => k.sort((a, b) => a[0] - b[0]));
  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));
  world.appendChild(ovT);
});
