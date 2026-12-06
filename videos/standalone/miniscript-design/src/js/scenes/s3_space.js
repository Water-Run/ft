// 第 03 章「空格的代价」：一个空格怎样改变括号的归属；再看减号的四种写法，和「只在最外层算数」的规矩。
// 事实：research/FACTS.md「### 03 空格的代价」；回显 research/lab/out_05_call.txt 的 b1–b4、b6、b7、c3、c4。
// 动作按 out/w/REWORK.md：每一步都是一组对象同时换状态（整组翻成深青、整块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
// 时刻由 T(句号, 词) / Tend(句号) 推出，跟着旁白的词走，旁白改了不必改这里。
scene('space', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 一行代码：一块代码条（.strip）。记号之间画出空格标记——橙块 = 前面有空格，虚线细条 = 前面没有空格。
  // 整行只有一段文字（内层的子元素都是 inline），同屏文字不会太多；整条可以一起翻成深青。
  const codeRow = (x, y, spec, o = {}) => {
    const par = o.par || board, fs = o.fs || 64;
    const el = h('div', 'strip', par);
    px(el, x, y, o.w, o.h);
    el.style.setProperty('--th', (o.h || 170) + 'px');
    el.style.setProperty('--fs', fs + 'px');
    const row = h('span', '', el);
    const n = P.norm(spec), toks = [];
    n.forEach(([t, sp], i) => {
      if (i) {
        const g = h('i', 'gap' + (sp ? ' on' : ''), row);
        css(g, { display: 'inline-block', width: Math.round(fs * 0.44) + 'px', height: '0.58em',
                 verticalAlign: 'middle', margin: '0 2px' });
        g.dataset.name = sp ? '空格' : '没有空格';
      }
      const tk = h('span', '', row, esc(t));
      toks.push(tk);
    });
    el.dataset.name = '代码行 ' + n.map((k) => k[0]).join(' ');
    return { el, toks };
  };
  // 深色板上的一句话（大字、白字）
  const say = (par, x, y, text, o = {}) => {
    const e = h('div', '', par, esc(text));
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px',
             fontFamily: o.mono ? 'var(--mono)' : 'var(--sans)', fontWeight: o.weight || 800,
             fontSize: (o.fs || 56) + 'px', lineHeight: 1.1, color: o.col || '#ffffff',
             whiteSpace: 'nowrap' });
    return e;
  };
  // 一个空格画成的大橙块
  const spaceBlock = (par, x, y, size) => {
    const e = h('i', '', par);
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: size + 'px', height: size + 'px',
             background: 'var(--accent)', borderRadius: '10px', boxShadow: '0 3px 0 #c96a22' });
    e.dataset.name = '空格';
    return e;
  };
  // 一块深青底板
  const board1 = (x, y, w, hh, par) => P.plate(par || board, x, y, w, hh);

  // ══ 第一站：开头那两行 ══
  const X1 = 130;
  const CODE_A = ['print', 0, '(', 0, '2', 1, '+', 1, '1', 0, ')', 1, '*', 1, '2', 1];
  const CODE_B = ['print', 0, '(', 1, '2', 1, '+', 1, '1', 0, ')', 1, '*', 1, '2', 1];
  const rowA = codeRow(X1, 195, CODE_A, { fs: 72, h: 170 });
  const rowB = codeRow(X1, 460, CODE_B, { fs: 72, h: 170 });
  // 括线与标签：上面那行，括号属于 print；下面那行，括号是第一条参数的开头
  const brkA = P.under(board, { el: rowA.el, tiles: rowA.toks }, 376, 0, 1);
  const labA = P.lab(board, 0, 400, 'print 的括号', 'plain');
  css(labA, { left: (brkA.brk.offsetLeft + brkA.brk.offsetWidth / 2 - labA.offsetWidth / 2) + 'px' });
  const brkB = P.under(board, { el: rowB.el, tiles: rowB.toks }, 641, 1, 7);
  const labB = P.lab(board, 0, 665, '第一条参数', 'plain');
  css(labB, { left: (brkB.brk.offsetLeft + brkB.brk.offsetWidth / 2 - labB.offsetWidth / 2) + 'px' });

  // 右上：输出板（常驻，留到最后作对照）
  const XR = 970;
  const T1a = P.term(board, XR, 190, [{ t: '3', cls: 'big' }], { fs: 40, w: 830 });
  const T1b = P.term(board, XR, 335, [{ t: 'Runtime Error: Uncaught Type error:' }, { t: "can't apply '*' to null and number" }], { fs: 28, w: 830 });
  const T2 = P.term(board, XR, 505, [{ t: '6', cls: 'big' }], { fs: 40, w: 830 });

  // 底部的带子：一次只放一件东西（调用图、空格图、求值链、手册卡片）
  const YB = 730;
  const P1 = board1(X1, YB, 1000, 200);
  say(P1, 290, 60, 'print(2 + 1)', { fs: 64, mono: true });
  const P2 = board1(X1, YB, 1000, 200);
  say(P2, 40, 62, 'print', { fs: 48, mono: true });
  spaceBlock(P2, 210, 45, 100);
  say(P2, 340, 62, '(2 + 1) * 2', { fs: 48, mono: true });
  const P3 = board1(1160, 690, 640, 210);
  say(P3, 40, 70, '(2 + 1) * 2', { fs: 48, mono: true });
  say(P3, 400, 76, '一条参数', { fs: 36 });
  const C1 = board1(X1, YB, 480, 200);
  say(C1, 40, 68, '(2 + 1) = 3', { fs: 52, mono: true });
  const C2 = board1(630, YB, 480, 200);
  say(C2, 60, 68, '3 * 2 = 6', { fs: 52, mono: true });
  // 手册卡片：两种写法都在卡片里，卡片收起时一起收起
  const C7 = board1(X1, YB, 1670, 200);
  const manTag = P.tag(C7, 30, 12, '手册第 5 页');
  const S1 = codeRow(30, 60, ['x', 0, '=', 0, '4', 0, '*', 0, '10', 0, '+', 0, '2', 0], { par: C7, fs: 56, h: 120 });
  const S2 = codeRow(580, 60, ['x', 1, '=', 1, '4', 1, '*', 1, '10', 1, '+', 1, '2', 1], { par: C7, fs: 56, h: 120 });
  // 例外：调用语句
  const EXC = board1(XR, 690, 830, 200);
  say(EXC, 200, 60, '例外：调用语句', { fs: 60 });

  // ── 第一站的时间点：都由旁白的词时刻推出（词 + 偏移 = 该词被读到后多久）──
  const tA1 = T('c1') - 0.32;             // 两行代码整组热着进场（c1 之前）
  const tA2 = Tend('c1') - 0.01;          // 上面那行翻成深青：括号紧跟在 print 后面
  const tA3 = T('c2', '面') + 0.4;        // 一块深青板：这个调用是一个整体
  const tA4 = Tend('c2') + 0.12;          // 输出板出现：3
  const tA5 = T('c3', '后') + 0.01;       // 报错板出现
  const tA6 = T('c3', '可') + 0.34;        // 代码行退到后面去
  const tA7 = T('c4', 'print') + 0.37;    // 下面那行翻成深青
  const tA8 = T('c4', '格') + 0.63;        // 一个空格画成大橙块
  const tA9 = T('c5', '它') + 0.37;        // 上面那行再亮起来：对照着看
  const tA10 = T('c5', '第');             // 换成「一条参数」
  const tA11 = T('c6', '括') + 0.17;      // 求值链第一步
  const tA12 = T('c6', '2') + 0.32;       // 求值链第二步
  const tA13 = T('c6', '数') + 0.3;       // 输出 6
  const tA14 = T('c7', '手') - 0.12;      // 手册卡片
  const tA15 = T('c7', '格') + 0.32;      // 手册上的两种写法
  const tA16 = T('c8', '符') + 0.04;      // 两种写法一起翻成深青：同一个程序
  const tA17 = T('c8', '是') - 0.26;      // 手册卡片收起
  const tA18 = T('c8', '是') + 0.14;      // 例外
  const tA19 = T('c9', '调') - 0.04;      // 两行代码退场，镜头要走
  P.hot([rowA.el, rowB.el], tA1, { hold: 0.35 }); sfx('pop', tA1, { g: 0.5 });
  P.on(rowA.el, tA2, tA6); sfx('pop', tA2, { g: 0.55 });
  show(P1, tA3, { d: 0.25, y: 0 }); sfx('blip', tA3, { g: 0.5 });
  show(T1a.el, tA4, { d: 0.25, y: 0 }); appear(T1a.rows[0], tA4); sfx('blip', tA4, { g: 0.6 });
  show(T1b.el, tA5, { d: 0.25, y: 0 }); appear(T1b.rows[0], tA5); appear(T1b.rows[1], tA5 + 0.12);
  sfx('error', tA5 + 0.1, { g: 0.7 });
  P.on(rowB.el, tA7, tA19); sfx('pop', tA7, { g: 0.55 });
  hide(P1, tA8 - 0.2, { d: 0.25, y: 0, ease: 'power3.out' });
  show(P2, tA8, { d: 0.25, y: 0 }); sfx('pop', tA8, { g: 0.6 });
  P.on(rowA.el, tA9, tA19);
  hide(P2, tA10 - 0.2, { d: 0.25, y: 0, ease: 'power3.out' });
  show(P3, tA10, { d: 0.25, y: 0 }); sfx('pop', tA10, { g: 0.55 });
  show(C1, tA11, { d: 0.25, y: 0 }); sfx('blip', tA11, { g: 0.55 });
  show(C2, tA12, { d: 0.25, y: 0 }); sfx('blip', tA12, { g: 0.55 });
  show(T2.el, tA13, { d: 0.25, y: 0 }); appear(T2.rows[0], tA13); sfx('chime', tA13, { g: 0.6 });
  hide(C1, tA13 + 1.0, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(C2, tA13 + 1.0, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(P3, tA14 - 0.2, { d: 0.25, y: 0, ease: 'power3.out' });
  show(C7, tA14, { d: 0.25, y: 0 }); sfx('blip', tA14, { g: 0.5 });
  P.hot([S1.el, S2.el], tA15, { hold: 0.35 }); sfx('pop', tA15, { g: 0.45 });
  P.on([S1.el, S2.el], tA16, null); sfx('tick', tA16, { g: 0.55 });
  hide(C7, tA17, { d: 0.25, y: 0, ease: 'power3.out' });
  show(EXC, tA18, { d: 0.25, y: 0 }); sfx('pop', tA18, { g: 0.6 });
  // 括线与标签跟着词走
  show(brkA.brk, tA2 + 0.15, { y: 0, d: 0.25 }); show(labA, tA2 + 0.2, { y: 0, d: 0.25 });
  show(brkB.brk, tA10 - 0.1, { y: 0, d: 0.25 }); show(labB, tA10 - 0.05, { y: 0, d: 0.25 });

  // ══ 第二站：减号的四种写法 ══
  const X2 = 2060;
  const defCode = P.code(board, X2, 195, 'f = [[kw]]function[[/kw]](x)\n    print "f 收到 " + x\n[[kw]]end[[/kw]] [[kw]]function[[/kw]]', { fs: 34, w: 640 });
  const WSPEC = [['f', 0, '-', 1, '5', 0], ['f', 0, '-', 1, '5', 1], ['f', 0, '-', 0, '5', 1], ['f', 0, '-', 0, '5', 0]];
  const W = WSPEC.map((sp, i) => codeRow(X2 + i * 410, 440, sp, { fs: 104, h: 240 }));
  const TG = ['STRONG_NEGATE', 'MINUS', 'MINUS', 'MINUS'].map((t, i) => {
    const e = P.tag(board, 0, 0, t, 'mono');
    css(e, { left: (X2 + i * 410 + 30) + 'px', top: '700px', fontSize: '30px' });
    return e;
  });
  const O1 = P.term(board, X2, 745, [{ t: 'f 收到 -5', cls: 'big' }], { fs: 36, w: 700 });
  const O2 = P.term(board, X2 + 740, 745, [{ t: 'f 收到 ' }, { t: 'Runtime Error: Uncaught Type error:' }, { t: "can't apply '-' to null and number" }], { fs: 28, w: 700 });
  // 判据板：减号前后的空格
  const CR = P.plate(board, 2740, 195, 950, 235);
  say(CR, 60, 18, '有空格', { fs: 34 });
  spaceBlock(CR, 80, 90, 120);
  say(CR, 240, 70, '-', { fs: 110, mono: true });
  say(CR, 330, 18, '没有空格', { fs: 34 });
  const tick = h('i', '', CR);
  css(tick, { position: 'absolute', left: '440px', top: '90px', width: '40px', height: '120px',
              border: '4px dashed #8f8f8f', borderRadius: '8px' });
  tick.dataset.name = '没有空格';
  say(CR, 520, 70, '5', { fs: 110, mono: true });

  const tB1 = T('c10', '的') - 0.1;     // f 的定义
  const tB2 = T('c10', '假') + 0.42;    // 四种写法
  const tB3 = T('c11', 'f') + 0.02;      // 输出板
  const tB4 = T('c11', '再') + 0.28;     // 第一种写法亮起
  const tB5 = T('c11', '负') - 0.65;     // 结果亮起来
  const tB6 = T('c12', '另') + 0.44;     // 另外三种写法亮起
  const tB7 = T('c12', '先') + 0.33;     // 它们的输出
  const tB8 = T('c13', '判') - 0.1;      // 判据板
  const tB9 = T('c13', '的') + 0.16;     // 第一种写法再亮起
  const tB10 = T('c14', '后') - 0.35;    // 记号名；另外三种写法退回浅色
  const tB11 = T('c14', '能') + 0.28;    // 判据板与另外三种写法收起
  const tB12 = T('c14', '数') + 0.17;    // 它们的记号名收起
  const tB13 = Tend('c14') + 0.31;       // 这一站全部收起（镜头要走）
  P.hot(defCode, tB1, { hold: 0.35 }); sfx('pop', tB1, { g: 0.5 });
  P.hot(W.map((w) => w.el), tB2, { hold: 0.35 }); sfx('pop', tB2, { g: 0.5 });
  show(O1.el, tB3, { d: 0.25, y: 0 }); appear(O1.rows[0], tB3 + 0.1); sfx('chime', tB3, { g: 0.6 });
  P.on(W[0].el, tB4, tB6); sfx('pop', tB4, { g: 0.55 });
  hide(defCode, tB5, { d: 0.25, y: 0, ease: 'power3.out' });
  P.on(O1.el, tB5, null, { cls: 'k-lit' }); sfx('chime', tB5, { g: 0.5 });
  P.on([W[1].el, W[2].el, W[3].el], tB6, tB10); sfx('pop', tB6, { g: 0.55 });
  show(O2.el, tB7, { d: 0.25, y: 0 }); O2.rows.forEach((r, i) => appear(r, tB7 + i * 0.14));
  sfx('error', tB7 + 0.3, { g: 0.7 });
  show(CR, tB8, { d: 0.25, y: 0 }); sfx('blip', tB8, { g: 0.55 });
  P.on(W[0].el, tB9, null); sfx('pop', tB9, { g: 0.5 });
  TG.forEach((g) => show(g, tB10, { y: 0, d: 0.25 })); sfx('tick', tB10, { g: 0.5 });
  hide(O2.el, tB9, { d: 0.25, y: 0, ease: 'power3.out' });   // 它们的输出不再占版面
  hide(CR, tB11, { d: 0.25, y: 0, ease: 'power3.out' });   // 判据板收起：这一站只剩 f -5 这一种
  hide(W[1].el, tB11, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(W[2].el, tB11, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(W[3].el, tB11, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(TG[1], tB12, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(TG[2], tB12, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(TG[3], tB12, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(W[0].el, tB13, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(TG[0], tB13, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(O1.el, tB13, { d: 0.25, y: 0, ease: 'power3.out' });

  // ══ 第三站：这条规则只在语句的最外层算数 ══
  const X3 = 3980;
  const Q1 = codeRow(X3, 225, ['f', 0, '-', 1, '5', 0], { fs: 72, h: 180, w: 640 });
  const Q2 = codeRow(X3, 465, ['print', 0, 'f', 1, '-', 1, '5', 0], { fs: 64, h: 180, w: 640 });
  const Q3 = codeRow(X3, 705, ['x', 0, '=', 1, 'f', 1, '-', 1, '5', 0], { fs: 64, h: 180, w: 640 });
  const QL = ['语句的最外层', 'print 的参数里', '等号右边'].map((t, i) => {
    const e = P.lab(board, X3, 412 + i * 240, t, 'plain');
    css(e, { fontSize: '34px' });
    return e;
  });
  const QO1 = P.term(board, 4620, 225, [{ t: 'f 收到 -5', cls: 'big' }], { fs: 40, w: 1000 });
  const QO2 = P.term(board, 4620, 465, [{ t: 'f 收到 ' }, { t: 'Runtime Error: Uncaught Type error:' }, { t: "can't apply '-' to null and number" }], { fs: 28, w: 1000 });
  const QO3 = P.term(board, 4620, 705, [{ t: 'f 收到 ' }, { t: 'Runtime Error: Uncaught Type error:' }, { t: "can't apply '-' to null and number" }], { fs: 28, w: 1000 });

  const tC1 = T('c15', '则') + 0.02;   // 三块对照（镜头此刻到站）
  const tC2 = T('c15', '层') - 0.21;   // 最外层算数
  const tC3 = T('c16', '放') - 0.15;   // 放进 print 的参数里
  const tC4 = T('c17', '或') - 0.03;   // 放在等号右边
  P.hot([Q1.el, Q2.el, Q3.el], tC1, { hold: 0.35 }); sfx('pop', tC1, { g: 0.5 });
  P.on(Q1.el, tC2, null); show(QL[0], tC2 + 0.1, { y: 0, d: 0.25 });
  show(QO1.el, tC2, { d: 0.25, y: 0 }); appear(QO1.rows[0], tC2); sfx('chime', tC2, { g: 0.6 });
  P.on(Q2.el, tC3, null); show(QL[1], tC3 + 0.1, { y: 0, d: 0.25 });
  show(QO2.el, tC3, { d: 0.25, y: 0 }); QO2.rows.forEach((r, i) => appear(r, tC3 + i * 0.14));
  sfx('error', tC3 + 0.3, { g: 0.7 });
  P.on(Q3.el, tC4, null); show(QL[2], tC4 + 0.1, { y: 0, d: 0.25 });
  show(QO3.el, tC4, { d: 0.25, y: 0 }); QO3.rows.forEach((r, i) => appear(r, tC4 + i * 0.14));
  sfx('error', tC4 + 0.3, { g: 0.7 });

  // ══ 回到第一站：结论 ══
  const tE1 = T('c18', '个') - 0.01;   // 三块输出板亮起来
  const tE2 = T('c18', '意') + 0.44;   // 两行代码亮起来
  const tE3 = T('c19', '代') + 0.18;   // 例外带子收起
  P.on([T1a.el, T1b.el, T2.el], tE1, null, { cls: 'k-lit' }); sfx('chime', tE1, { g: 0.5 });
  P.on(rowA.el, tE2, null); P.on(rowB.el, tE2, null); sfx('pop', tE2, { g: 0.5 });
  hide(EXC, tE3, { d: 0.25, y: 0, ease: 'power3.out' });

  // 镜头：站与站之间各走一次，全程 z = 1
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [T('c10') - 0.54, { x: 2880 }, 1.2],       // 去第二站：f 的四种写法与它们的输出
    [T('c15') - 0.09, { x: 4800 }, 1.2],       // 去第三站：最外层 / 参数里 / 等号右边
    [Tend('c17') - 0.58, { x: 960 }, 1.2],     // 回第一站收尾
  ]);
});
