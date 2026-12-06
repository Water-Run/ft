// 第 06 章「实现：一张优先级表」：一张表决定一串记号怎么排成树。
//   第一站：记号排成一棵树（先乘后加，括号归谁）。
//   第二站：Pratt 解析器的核心——那张优先级表；表外还有 35 个小程序。
//   第三站：读记号的 while 循环，整个循环只有一个判断条件。
//   第四站：查表之前的三条特判；语法文件开头写着规则表达不了的两样东西。
//   第五站：一个开关（callStatementAllowed）——最外层打开，里面关上。
// 事实：research/FACTS.md「### 06 实现：一张优先级表」；回显 research/lab/out_04_source_size.txt
// （登记 35 个小程序：前缀 16、中缀 19；enum Precedence 15 级；AST.cs 27 种节点类）、
// research/lab/out_05_call.txt 的 b1、b6、b7。
// 画面上的代码与注释逐字取自 research/_src/miniscript2-v2.0.0（cs/LangConstants.cs、cs/Parser.cs、notes/miniscript.g4）；
// 行号按这份源码的实际行数标注；超过版心宽度的长行在版心内折行，字符没有增减。
// 动作按 out/w/REWORK.md：每一步是一组对象同时换状态（整组翻成深青、整块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
scene('parser', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 9600);
  const cam = makeCamera(world);
  P.tilt(board, cam);
  const ov = overlay(board);                    // 树的连线：画在所有元素下面

  // ── 小工具 ──
  // 一块深青底板：板上每一行字自己带颜色、字号与位置。板与字一起出现、一起收起。
  const plate = (x, y, w, hh, lines) => {
    const p = P.plate(board, x, y, w, hh);
    lines.forEach((l) => {
      const e = h('div', '', p, l.html != null ? l.html : esc(l.t));
      css(e, {
        position: 'absolute', left: (l.l != null ? l.l : 34) + 'px', right: (l.r != null ? l.r : 34) + 'px',
        top: (l.top || 0) + 'px', textAlign: l.align || 'left',
        fontFamily: l.serif ? 'var(--serif)' : (l.mono ? 'var(--mono)' : 'var(--sans)'),
        fontSize: (l.fs || 44) + 'px',
        fontWeight: l.weight || 800, lineHeight: l.lh || 1.2, color: l.color || '#ffffff',
        whiteSpace: l.wrap ? 'normal' : 'nowrap'
      });
    });
    return p;
  };
  // 一块浅色卡片（.code 的底色与翻色规则）：可以整块翻成深青。
  const card = (x, y, w, hh, text, o = {}) => {
    const e = h('div', 'code', board, esc(text));
    px(e, x, y, w);
    css(e, { fontSize: (o.fs || 40) + 'px', height: hh + 'px', lineHeight: (hh - 36) + 'px',
             padding: '18px 30px', boxSizing: 'border-box', textAlign: o.align || 'left' });
    e.dataset.name = o.name || '卡片';
    return e;
  };
  // 一整块深色代码板：板上每一行是等宽白字（注释用浅蓝灰）。
  const codePlate = (x, y, w, lines, o = {}) => {
    const lh = o.lh || 50;
    const p = P.plate(board, x, y, w, o.h || (lines.length * lh + 46));
    lines.forEach((ln, i) => {
      const e = h('div', '', p, esc(ln.t));
      css(e, { position: 'absolute', left: '34px', top: ((o.top || 24) + i * lh) + 'px',
               fontFamily: 'var(--mono)', fontSize: (ln.fs || o.fs || 38) + 'px', lineHeight: '1.2',
               color: ln.cmt ? '#c8dde4' : '#ffffff', whiteSpace: 'pre' });
    });
    p.dataset.name = '代码板';
    return p;
  };
  // 语法树的节点：白底方牌，大小在这里定（讲解对象常驻，只换状态）
  const NW = 300, NH = 140;
  const node = (x, y, text) => {
    const n = P.node(board, x, y, text);
    css(n, { width: NW + 'px', height: NH + 'px', boxSizing: 'border-box', fontSize: '56px', padding: '0 12px' });
    return n;
  };
  // 树里的一条连线：没有箭头的线用平头线帽
  const edge = (x1, y1, x2, y2, t, d) => {
    const p = path(ov, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2, 'teal', { arrow: false, w: 4 });
    p.style.strokeLinecap = 'butt';
    draw(p, t, d || 0.35);
    return p;
  };
  // 一行代码（大块牌）：中间的空格画成一块橙片
  const codeRow = (x, y, parts, w) => {
    const el = P.tile(board, x, y, w, 120, '', { fs: 44, name: '写法' });
    css(el, { justifyContent: 'flex-start', paddingLeft: '30px', alignItems: 'center' });
    parts.forEach((p) => {
      if (p.t) { const s = h('span', '', el, esc(p.t)); css(s, { fontFamily: 'var(--mono)' }); }
      if (p.gap) {
        const g = h('i', '', el);
        css(g, { display: 'inline-block', width: '28px', height: '52px', background: 'var(--accent)',
                 borderRadius: '8px', boxShadow: '0 2px 0 #c96a22', flex: 'none' });
        g.dataset.name = '空格';
      }
    });
    return el;
  };

  // ═══ 第一站：一串记号排成一棵树 ═══
  const TOK = P.tiles(board, 130, 200, ['2', 0, '+', 1, '1', 1, '*', 1, '2', 1], { th: 190, fs: 84 });
  const TOK2 = P.tiles(board, 130, 200, ['print', 0, '(', 1, '2', 1, '+', 1, '1', 1, ')', 1, '*', 1, '2', 1], { th: 190, fs: 46 });
  const nAdd = node(490, 430, '+'), nTwo = node(160, 600, '2'), nMul = node(830, 600, '*'),
        nOne = node(620, 760, '1'), nTwoB = node(990, 760, '2');
  const dpA = P.defPlate(board, 1350, 195, 470, 240, '语法分析', '解析程序读懂代码的那一步', { gloss: '语法分析' });
  const dpB = P.defPlate(board, 1350, 465, 470, 270, '抽象语法树', '排成树的结果', { gloss: '抽象语法树' });
  h('div', 'chip', dpB.extra, 'cs/AST.cs：27 种节点类');

  const t1a = c0 + 0.7, t1b = T('f1', '语法分析') + 0.1, t1c = T('f1', '排成') - 0.4,
        t1d = T('f2', '叫') - 0.85, t1e = Tend('f2') + 0.1, t1f = T('f3', '难点') + 0.83,
        t1g = T('f3', '先乘') - 0.13, t1h = T('f3', '后加') - 0.07, t1i = T('f3', '括号') - 0.4;
  show(TOK.el, t1a, { d: 0.25, y: 0 });
  P.on(TOK.el, t1a + 0.3, t1c);
  sfx('pop', t1a + 0.3, { g: 0.55, p: -0.3 });
  show(dpA.el, t1b, { d: 0.25, y: 0 });
  sfx('blip', t1b, { g: 0.5, p: 0.3 });
  hide(TOK.el, t1c, { d: 0.25, y: 0, ease: 'power3.out' });
  [nAdd, nTwo, nMul, nOne, nTwoB].forEach((n) => show(n, t1c + 0.1, { d: 0.25, y: 0 }));
  edge(640, 570, 310, 600, t1c + 0.35);
  edge(640, 570, 980, 600, t1c + 0.45);
  edge(980, 740, 770, 760, t1c + 0.55);
  edge(980, 740, 1140, 760, t1c + 0.62);
  P.on([nAdd, nTwo, nMul, nOne, nTwoB], t1c + 0.3, T('f3', '先') + 0.1);
  sfx('whoosh', t1c + 0.3, { g: 0.55 });
  show(dpB.el, t1d, { d: 0.25, y: 0 });
  sfx('blip', t1d, { g: 0.5, p: 0.3 });
  hide(dpA.el, t1e, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(dpB.el, t1f, { d: 0.25, y: 0, ease: 'power3.out' });
  P.on([nMul, nOne, nTwoB], t1g, null);
  sfx('pop', t1g, { g: 0.6, p: -0.3 });
  P.on([nAdd, nTwo], t1h, null);
  sfx('pop', t1h, { g: 0.6, p: 0.3 });
  show(TOK2.el, t1i - 0.3, { d: 0.25, y: 0 });
  P.on(TOK2.el, t1i, null);
  sfx('blip', t1i, { g: 0.55, p: 0.3 });

  // ═══ 第二站：那张优先级表 ═══
  const X2 = 1920;
  const dpP = plate(X2 + 1260, 275, 590, 260, [
    { t: 'Pratt 解析器', fs: 60, weight: 700, serif: true, top: 24 },
    { t: '按优先级决定先后', fs: 40, weight: 500, top: 108 },
    { t: 'Pratt parser for MiniScript', fs: 30, weight: 500, mono: true, top: 172 },
    { t: 'cs/Parser.cs 第 1–2 行', fs: 30, weight: 500, mono: true, top: 216 }
  ]);
  dpP.dataset.gloss = 'Pratt 解析器';
  dpP.dataset.name = '释义板 Pratt 解析器';
  const tagT = P.tag(board, X2 + 1260, 195, 'cs/LangConstants.cs · 9–25 行');
  const bandUp = plate(X2 + 1260, 560, 590, 170, [
    { t: '越往上，优先级越高', fs: 44, top: 52, align: 'center' }
  ]);
  const bandHi = plate(X2 + 1260, 276, 590, 110, [
    { t: '比乘除还高', fs: 44, top: 28, align: 'center' }
  ]);
  const labEnum = P.lab(board, X2 + 1260, 760, 'enum Precedence · 共 15 级', 'mute');
  const labSub = P.lab(board, X2 + 1260, 812, '这里只画讲到的几级', 'mute');
  const RUNGS = [
    ['or  OR', 841], ['and  AND', 741], ['not  NOT', 641], ['比较  COMPARISON', 541],
    ['加减  SUM', 441], ['乘除  PRODUCT', 341], ['点号 · 下标 · 调用  CALL', 241]
  ];
  const rung = RUNGS.map(([t, y]) => {
    const e = P.tile(board, X2 + 130, y, 1100, 92, '', { fs: 38, name: '优先级 ' + t });
    css(e, { justifyContent: 'flex-start', paddingLeft: '36px' });
    h('span', '', e, esc(t));
    return e;
  });
  const p35 = plate(X2 + 130, 240, 780, 140, [
    { t: '35', fs: 72, mono: true, weight: 800, top: 28, l: 40 },
    { t: '个小程序', fs: 40, top: 62, l: 210 }
  ]);
  const p1619 = plate(X2 + 950, 240, 850, 140, [
    { t: '16 个前缀', fs: 38, top: 22, l: 40 },
    { t: '管表达式怎么开始', fs: 30, top: 76, l: 40 },
    { t: '19 个中缀', fs: 38, top: 22, l: 470 },
    { t: '管怎么接着读', fs: 30, top: 76, l: 470 }
  ]);
  const cells = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
    cells.push(P.tile(board, X2 + 130 + c * 220, 400 + r * 105, 200, 90, '', { fs: 38, name: '小程序' }));
  }

  const t2a = T('f4', '办法') - 0.15, t2b = T('f5', '核心') - 0.9, t2c = T('f5', '表') - 0.35,
        t2d = T('f6', 'or') - 0.05, t2e = T('f6', 'and') - 0.05, t2f = T('f6', 'not') - 0.05,
        t2g = T('f6', '比较') - 0.05, t2h = T('f6', '加减') - 0.05, t2i = T('f6', '乘除') - 0.05,
        t2j = T('f7', '点号') + 0.3, t2k = T('f7', '比') - 0.6, t2l = T('f8', '除了') + 0.15,
        t2m = T('f8', '35') + 0.3, t2n = T('f9', '每') + 0.1;
  show(dpP, t2a, { d: 0.25, y: 0 });
  sfx('chime', t2a, { g: 0.55, p: 0.3 });
  show(bandUp, t2b, { d: 0.25, y: 0 });
  sfx('blip', t2b, { g: 0.5 });
  show(tagT, t2b, { y: 8, d: 0.3 });
  rung.forEach((e) => show(e, t2b + 0.1, { d: 0.25, y: 0 }));
  show(labEnum, t2b + 0.2, { y: 8, d: 0.3 });
  show(labSub, t2b + 0.2, { y: 8, d: 0.3 });
  hide(dpP, t2c, { d: 0.25, y: 0, ease: 'power3.out' });
  sfx('whoosh', t2b + 0.1, { g: 0.55 });
  [[0, t2d], [1, t2e], [2, t2f], [3, t2g], [4, t2h], [5, t2i]].forEach(([i, t]) => {
    P.on(rung[i], t, null);
    sfx('tick', t + 0.1, { g: 0.5, p: i < 3 ? -0.2 : 0.2 });
  });
  P.on(rung[6], t2j, null);
  sfx('pop', t2j + 0.1, { g: 0.6, p: 0.3 });
  hide(bandUp, t2k - 0.4, { d: 0.25, y: 0, ease: 'power3.out' });
  show(bandHi, t2k, { d: 0.25, y: 0 });
  sfx('chime', t2k, { g: 0.5, p: 0.3 });
  rung.forEach((e) => hide(e, t2l, { d: 0.25, y: 0, ease: 'power3.out' }));
  hide(tagT, t2l, { d: 0.2, y: 0, ease: 'power3.out' });
  hide(labEnum, t2l, { d: 0.2, y: 0, ease: 'power3.out' });
  hide(labSub, t2l, { d: 0.2, y: 0, ease: 'power3.out' });
  hide(bandHi, T('f8', '35') - 0.05, { d: 0.25, y: 0, ease: 'power3.out' });
  sfx('whoosh', t2l, { g: 0.6 });
  cells.forEach((e) => show(e, t2l + 0.2, { d: 0.25, y: 0 }));
  P.on(cells.slice(0, 21), t2l + 0.4, null);
  sfx('pop', t2l + 0.4, { g: 0.7, p: -0.3 });
  show(p35, t2m, { d: 0.25, y: 0 });
  show(p1619, t2m, { d: 0.25, y: 0 });
  sfx('pop', t2m, { g: 0.6, p: 0.3 });
  P.on(cells.slice(21), t2n + 0.1, null);
  sfx('tick', t2n + 0.1, { g: 0.5, p: 0.3 });

  // ═══ 第三站：读记号的 while 循环 ═══
  const X3 = 3840;
  const code3 = codePlate(X3 + 130, 205, 1250, [
    { t: 'ASTNode left = prefix.Parse(this, token);' },
    { t: '// Continue parsing infix expressions', cmt: true },
    { t: '// while precedence allows', cmt: true },
    { t: 'while ((Int32)minPrecedence' },
    { t: '    < (Int32)GetPrecedence(callStatementAllowed)) {' },
    { t: '    token = _current;' },
    { t: '    Advance();' }
  ], { lh: 46, h: 368 });
  const cond3 = codePlate(X3 + 130, 205, 1620, [
    { t: 'while ((Int32)minPrecedence', fs: 44 },
    { t: '    < (Int32)GetPrecedence(callStatementAllowed)) {', fs: 44 }
  ], { lh: 62, h: 200 });
  const pre3 = plate(X3 + 1420, 215, 400, 190, [
    { t: '前缀', fs: 40, top: 24 },
    { t: '管表达式怎么开始', fs: 30, top: 100 }
  ]);
  const rungP = P.tile(board, X3 + 130, 590, 1180, 105, '', { fs: 38, name: '门槛' });
  const rungS = P.tile(board, X3 + 130, 710, 1180, 105, '', { fs: 38, name: '门槛' });
  const rungN = P.tile(board, X3 + 130, 830, 1180, 105, '', { fs: 38, name: '门槛' });
  css(rungP, { justifyContent: 'flex-start', paddingLeft: '36px' }); h('span', '', rungP, 'PRODUCT（乘除）');
  css(rungS, { justifyContent: 'flex-start', paddingLeft: '36px' }); h('span', '', rungS, 'SUM（加减）');
  css(rungN, { justifyContent: 'flex-start', paddingLeft: '36px' }); h('span', '', rungN, 'NONE');
  const ver3 = plate(X3 + 1420, 440, 400, 210, [
    { t: '优先级够高', fs: 40, top: 26 },
    { t: '就接着往后读', fs: 40, top: 110 }
  ]);
  const cmp3 = P.lab(board, X3 + 1420, 690, '门槛 < 下一个记号', 'mute');

  const t3a = T('f10', '读') + 0.5, t3b = T('f10', '开始') - 0.1, t3c = T('f11', '下') + 0.2,
        t3d = T('f11', '优先级') - 0.3, t3e = T('f11', '够高') + 0.4, t3f = T('f11', '接着') + 1.2,
        t3g = T('f12', '只有') + 0.4;
  show(code3, t3a, { d: 0.25, y: 0 });
  sfx('whoosh', t3a, { g: 0.55 });
  show(pre3, t3b, { d: 0.25, y: 0 });
  sfx('blip', t3b, { g: 0.5 });
  [rungP, rungS, rungN].forEach((r) => show(r, t3b + 0.2, { d: 0.25, y: 0 }));
  show(cmp3, t3b + 0.3, { y: 8, d: 0.3 });
  P.on(rungN, t3c, null);
  sfx('tick', t3c, { g: 0.55, p: -0.3 });
  P.on(rungS, t3d, null);
  sfx('tick', t3d, { g: 0.55, p: -0.3 });
  P.on(rungP, t3e, null);
  sfx('tick', t3e, { g: 0.55, p: -0.3 });
  hide(pre3, t3f, { d: 0.25, y: 0, ease: 'power3.out' });
  show(ver3, t3f, { d: 0.25, y: 0 });
  sfx('chime', t3f, { g: 0.55, p: 0.3 });
  hide(code3, t3g, { d: 0.25, y: 0, ease: 'power3.out' });
  show(cond3, t3g, { d: 0.25, y: 0 });
  sfx('thud', t3g, { g: 0.6, p: -0.3 });

  // ═══ 第四站：三条特判与语法文件 ═══
  const X4 = 5760;
  const p1a = codePlate(X4 + 130, 200, 1620, [
    { t: 'if (_current.Type == TokenType.LBRACKET && _current.AfterSpace) {' },
    { t: '    return Precedence.NONE;' },
    { t: '}' }
  ], { lh: 44, h: 172 });
  const p1b = codePlate(X4 + 130, 384, 1620, [
    { t: 'if (_current.Type == TokenType.STRONG_NEGATE' },
    { t: '    && callStatementAllowed) {' },
    { t: '    return Precedence.NONE;' },
    { t: '}' }
  ], { lh: 44, h: 216 });
  const p1c = codePlate(X4 + 130, 612, 1620, [
    { t: 'if (_current.Type == TokenType.LPAREN && _current.AfterSpace' },
    { t: '    && callStatementAllowed) {' },
    { t: '    return Precedence.NONE;' },
    { t: '}' }
  ], { lh: 44, h: 216 });
  const band13 = plate(X4 + 130, 850, 1620, 90, [
    { t: '先有三条特判', fs: 44, top: 20, align: 'center' }
  ]);
  const g4a = codePlate(X4 + 130, 200, 1620, [
    { t: '// NON-NORMATIVE.  The language is actually defined by the', cmt: true },
    { t: '// hand-written lexer and Pratt parser (cs/Lexer.cs, cs/Parser.cs,', cmt: true },
    { t: '// cs/Parselet.cs, with the token set and precedence table in', cmt: true },
    { t: '// cs/LangConstants.cs).  This grammar is a reading aid, kept', cmt: true }
  ], { lh: 44, h: 222 });
  const g4a2 = codePlate(X4 + 130, 434, 1620, [
    { t: '// roughly in step with those; where they disagree, they win.', cmt: true }
  ], { lh: 44, h: 90 });
  const band14 = plate(X4 + 130, 560, 1620, 100, [
    { t: '解析器说了算', fs: 44, top: 26, align: 'center' }
  ]);
  const g4b = codePlate(X4 + 130, 200, 1620, [
    { t: '// Two things in MiniScript resist an ANTLR grammar', cmt: true },
    { t: '// entirely, and are described in prose at the bottom of', cmt: true },
    { t: '// this file rather than encoded here: the call statement', cmt: true },
    { t: '// with no parentheses, and the unary-minus rule that follows', cmt: true },
    { t: '// from it.', cmt: true }
  ], { lh: 44, h: 266 });
  const item1 = card(X4 + 130, 690, 790, 140, '不带括号的调用', { fs: 44 });
  const item2 = card(X4 + 960, 690, 790, 140, '由它引出的负号规则', { fs: 44 });

  const t4a = 424.3, t4b = 425.2, t4c = 426.1, t4d = 427.2, t4e = 429.0, t4f = 429.4,
        t4g = 429.9, t4h = 430.8, t4i = 431.2, t4j = 433.4, t4k = 433.8, t4l = 435.8,
        t4m = 437.8, t4n = 440.0;
  show(p1a, t4a, { d: 0.25, y: 0 });
  sfx('whoosh', t4a, { g: 0.55 });
  show(p1b, t4b, { d: 0.25, y: 0 });
  sfx('blip', t4b, { g: 0.5, p: 0.3 });
  show(p1c, t4c, { d: 0.25, y: 0 });
  sfx('blip', t4c, { g: 0.5, p: 0.3 });
  show(band13, t4d, { d: 0.25, y: 0 });
  sfx('chime', t4d, { g: 0.5, p: -0.3 });
  hide(p1a, t4e, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(p1b, t4e, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(p1c, t4e, { d: 0.25, y: 0, ease: 'power3.out' });
  show(g4a, t4f, { d: 0.25, y: 0 });
  sfx('whoosh', t4f, { g: 0.55 });
  show(g4a2, t4g, { d: 0.25, y: 0 });
  hide(band13, t4h, { d: 0.25, y: 0, ease: 'power3.out' });
  show(band14, t4i, { d: 0.25, y: 0 });
  sfx('chime', t4i, { g: 0.5, p: -0.3 });
  hide(g4a, t4j, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(g4a2, t4j, { d: 0.25, y: 0, ease: 'power3.out' });
  show(g4b, t4k, { d: 0.25, y: 0 });
  sfx('whoosh', t4k, { g: 0.55 });
  show(item1, t4l, { d: 0.25, y: 0 });
  show(item2, t4l, { d: 0.25, y: 0 });
  sfx('pop', t4l, { g: 0.6, p: -0.3 });
  P.on(item1, t4l + 0.25, t4n);
  P.on(item2, t4l + 0.25, null);
  hide(g4b, t4m, { d: 0.25, y: 0, ease: 'power3.out' });
  sfx('tick', t4n, { g: 0.5, p: -0.3 });
  hide(band14, T('f16', '它') - 0.2, { d: 0.25, y: 0, ease: 'power3.out' });

  // ═══ 第五站：开关 callStatementAllowed ═══
  const X5 = 7680;
  const swName = plate(X5 + 130, 195, 900, 130, [
    { t: 'callStatementAllowed', fs: 44, mono: true, top: 36 }
  ]);
  const rowA = codeRow(X5 + 130, 345, [{ t: 'f' }, { gap: 1 }, { t: '-5' }], 880);
  const rowB = codeRow(X5 + 130, 478, [{ t: 'print' }, { gap: 1 }, { t: 'f' }, { gap: 1 }, { t: '-5' }], 880);
  const rowC = codeRow(X5 + 130, 611, [{ t: 'x' }, { gap: 1 }, { t: '=' }, { gap: 1 }, { t: 'f' }, { gap: 1 }, { t: '-5' }], 880);
  const ctxOf = (x, y, t) => plate(X5 + x, y, 760, 115, [{ t: t, fs: 40, top: 26 }]);
  const ctx1 = ctxOf(1060, 340, '语句的最外层'), ctx2 = ctxOf(1060, 470, 'print 的参数里'),
        ctx3 = ctxOf(1060, 600, '等号右边'), ctx4 = ctxOf(1060, 730, '括号里面');
  const ctx1b = ctxOf(1060, 340, '语句的最外层 · 打开'), ctx2b = ctxOf(1060, 470, 'print 的参数里 · 关上'),
        ctx3b = ctxOf(1060, 600, '等号右边 · 关上'), ctx4b = ctxOf(1060, 730, '括号里面 · 关上');
  const out5 = P.term(board, X5 + 130, 755, [
    { t: 'f 收到 -5', cls: 'big' },
    { t: 'Runtime Error: Uncaught Type error:' },
    { t: "can't apply '-' to null and number" }
  ], { fs: 30, w: 900 });
  const labArg = P.lab(board, X5 + 1060, 880, '认作参数', 'acc');
  css(labArg, { fontSize: '38px' });

  const t5a = T('f17', '开关') - 2.3, t5b = T('f17', '开关') - 0.9, t5c = T('f18', '最外层') - 1.7,
        t5d = T('f18', '表') - 1.2, t5e = T('f18', '开') - 0.5, t5f = T('f19', '这时') - 0.9,
        t5g = T('f19', '这时') - 0.3, t5h = T('f19', '认作参数') - 1.4, t5i = T('f20', '开关') + 0.3,
        t5j = T('f21', '进') - 0.2, t5k = T('f21', '等号') + 0.4, t5l = T('f21', '括号') + 0.4,
        t5m = T('f22', '所以') + 0.1, t5n = T('f22', '语句') - 0.6, t5o = T('f23', 'print') - 0.3,
        t5p = T('f23', '减法') - 0.5;
  show(swName, t5a, { d: 0.25, y: 0 });
  sfx('blip', t5a, { g: 0.55, p: 0.3 });
  show(ctx1, t5b, { d: 0.25, y: 0 });
  sfx('pop', t5b, { g: 0.5, p: -0.3 });
  show(rowA, t5c, { d: 0.25, y: 0 });
  P.on(rowA, t5c + 0.3, null);
  sfx('pop', t5c + 0.3, { g: 0.55, p: -0.3 });
  show(ctx2, t5d, { d: 0.25, y: 0 });
  sfx('pop', t5d, { g: 0.5, p: -0.3 });
  show(rowB, t5e, { d: 0.25, y: 0 });
  P.on(rowB, t5e + 0.3, t5m);
  sfx('pop', t5e + 0.3, { g: 0.55, p: -0.3 });
  show(ctx3, t5f, { d: 0.25, y: 0 });
  sfx('pop', t5f, { g: 0.5, p: -0.3 });
  show(rowC, t5g, { d: 0.25, y: 0 });
  P.on(rowC, t5g + 0.3, t5n);
  sfx('pop', t5g + 0.3, { g: 0.55, p: -0.3 });
  show(ctx4, t5g + 0.7, { d: 0.25, y: 0 });
  sfx('pop', t5g + 0.7, { g: 0.5, p: -0.3 });
  show(out5.el, t5h, { d: 0.25, y: 0 });
  appear(out5.rows[0], t5h + 0.1);
  sfx('chime', t5h + 0.1, { g: 0.6, p: 0.3 });
  P.on(out5.el, t5h + 0.6, t5o, { cls: 'k-lit' });
  show(labArg, t5h + 0.9, { y: 8, d: 0.3 });
  hide(ctx1, t5i, { d: 0.25, y: 0, ease: 'power3.out' });
  show(ctx1b, t5i + 0.31, { d: 0.25, y: 0 });
  sfx('pop', t5i, { g: 0.55, p: -0.3 });
  hide(ctx2, t5j, { d: 0.25, y: 0, ease: 'power3.out' });
  show(ctx2b, t5j + 0.31, { d: 0.25, y: 0 });
  sfx('pop', t5j, { g: 0.55, p: 0.3 });
  hide(ctx3, t5k, { d: 0.25, y: 0, ease: 'power3.out' });
  show(ctx3b, t5k + 0.31, { d: 0.25, y: 0 });
  sfx('pop', t5k, { g: 0.55, p: 0.3 });
  hide(ctx4, t5l, { d: 0.25, y: 0, ease: 'power3.out' });
  show(ctx4b, t5l + 0.31, { d: 0.25, y: 0 });
  sfx('pop', t5l, { g: 0.55, p: 0.3 });
  sfx('tick', t5m, { g: 0.5, p: -0.3 });
  sfx('tick', t5n, { g: 0.5, p: 0.3 });
  P.on(rowB, t5p, null, { d: 0.2, out: 0.25 });
  sfx('pop', t5p, { g: 0.6, p: -0.3 });
  // 两行报错要撑到本章结束（可读下限 2.5 / 2.7 秒），所以跟着「参数」出现，不等「减法」
  appear(out5.rows[1], T('f23', '参数') - 0.1);
  appear(out5.rows[2], T('f23', '参数') + 0.05);
  sfx('error', T('f23', '参数') + 0.15, { g: 0.7, p: 0.3 });
  hide(swName, T('f18', '读到'), { d: 0.25, y: 0, ease: 'power3.out' });
  hide(labArg, 464.0, { d: 0.25, y: 0, ease: 'power3.out' });

  // 镜头：站与站之间各走一次，全程 z = 1
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [387.6, { x: 2880 }, 1.2],
    [409.9, { x: 4800 }, 1.2],
    [424.0, { x: 6720 }, 1.2],
    [443.1, { x: 8640 }, 1.2]
  ]);
});
