// 主画面：四站——①一串记号排成一棵树（先乘后加，括号算给谁）；②那张优先级表（or 到乘除六级）；③读记号的循环（够高就接着读）；④查表之前的三条特判与那个开关。
// 事实：research/FACTS.md 的「### 05 实现：一张优先级表」f1–f14；回显 research/lab/out_10_precedence.txt（2 + 3 * 4 与 (2 + 3) * 4）、research/lab/out_05_call.txt 的 c3、b1、b6。
// 画面上的代码逐字取自 research/_src/miniscript2-v2.0.0（cs/LangConstants.cs、cs/Parser.cs、cs/Parselet.cs）；超过版心宽度的长行在版心内折行，字符没有增减。
// 动作按 out/w2/BRIEF.md：每一步是一组对象同时换状态（整组翻成深青、整组热着进场、大块深色板出现或收起、镜头换站），同时换状态的面积不少于约 9 万平方像素，相邻两步不超过 2.2 秒。
scene('parser', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 7680);
  const cam = makeCamera(world);
  P.tilt(board, cam);
  const ov = overlay(board);                      // 树的连线：画在所有元素下面

  // ── 小工具 ──
  // 深青底板：板上每一行字自己带字号与位置；板与字一起出现、一起收起
  const plate = (x, y, w, hh, lines) => {
    const p = P.plate(board, x, y, w, hh);
    lines.forEach((l) => {
      const e = h('div', '', p, l.html != null ? l.html : esc(l.t));
      css(e, {
        position: 'absolute', left: (l.l != null ? l.l : 44) + 'px', right: (l.r != null ? l.r : 44) + 'px',
        top: (l.top || 0) + 'px', textAlign: l.align || 'left',
        fontFamily: l.mono ? 'var(--mono)' : 'var(--sans)',
        fontSize: (l.fs || 44) + 'px', fontWeight: l.weight || 700, lineHeight: l.lh || 1.25,
        color: '#ffffff', whiteSpace: l.pre ? 'pre' : 'nowrap',
      });
    });
    return p;
  };
  // 浅色卡片（.code 的底色与翻色规则）：整块可以翻成深青
  const card = (x, y, w, hh, html, o = {}) => {
    const e = h('div', 'code', board, html);
    px(e, x, y, w, hh);
    css(e, { fontSize: (o.fs || 40) + 'px', lineHeight: (o.lh || (hh - 40)) + 'px', padding: '20px 30px', boxSizing: 'border-box', textAlign: o.align || 'left' });
    e.dataset.name = o.name || '卡片';
    return e;
  };
  // 值卡片：一个大号的值 + 一行小字说明；整块可以翻成深青（字色跟着底色走，不自己写死）
  const valCard = (x, y, w, hh, big, small, name) => {
    const e = card(x, y, w, hh, '', { name });
    css(e, { display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: '1.2' });
    const b = h('div', '', e, esc(big)); css(b, { fontSize: '64px', fontWeight: 800, lineHeight: '72px' });
    const m = h('div', '', e, small); css(m, { fontSize: '32px', lineHeight: '44px', opacity: 0.85, marginTop: '6px' });
    return { el: e, big: b, small: m };
  };
  // 一行代码，整行算一段文字：空格画成一块橙片
  const codeLine = (x, y, w, hh, parts, fs) => {
    const e = h('div', 'code', board);
    px(e, x, y, w, hh);
    css(e, { fontSize: fs + 'px', lineHeight: (hh - 40) + 'px', padding: '20px 30px', boxSizing: 'border-box' });
    const gaps = [];
    parts.forEach((p) => {
      if (p.t) h('span', '', e, esc(p.t));
      if (p.gap) {
        const g = h('i', '', e);
        css(g, { display: 'inline-block', position: 'relative', width: '40px', height: (hh - 70) + 'px', margin: '0 30px', background: 'var(--accent)', borderRadius: '8px', boxShadow: '0 2px 0 #c96a22', verticalAlign: 'middle' });
        g.dataset.name = '空格';
        gaps.push(g);
      }
    });
    e.dataset.name = '代码行 ' + parts.filter((p) => p.t).map((p) => p.t).join(' ');
    return { el: e, gaps };
  };
  // 一行代码的大块牌（P.tile）：空格画成一块橙片
  const codeRow = (x, y, parts, w, hh, fs) => {
    const el = P.tile(board, x, y, w, hh, '', { fs, name: '写法' });
    css(el, { justifyContent: 'flex-start', paddingLeft: '34px', alignItems: 'center' });
    const gaps = [];
    parts.forEach((p) => {
      if (p.t) { const sp = h('span', '', el, esc(p.t)); css(sp, { fontFamily: 'var(--mono)' }); }
      if (p.gap) {
        const g = h('i', '', el);
        css(g, { display: 'inline-block', position: 'relative', width: '34px', height: (hh - 56) + 'px', margin: '0 20px', background: 'var(--accent)', borderRadius: '8px', boxShadow: '0 2px 0 #c96a22', flex: 'none' });
        g.dataset.name = '空格';
        gaps.push(g);
      }
    });
    return { el, gaps };
  };
  // 橙框：圈出一块
  const frame = (el, t0, t1) => {
    const e = h('i', '', el);
    css(e, { position: 'absolute', left: '-9px', right: '-9px', top: '-9px', bottom: '-9px', border: '5px solid var(--accent)', borderRadius: '14px', boxSizing: 'border-box', opacity: '0', pointerEvents: 'none' });
    e.dataset.name = '橙框';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    return e;
  };
  // 语法树的节点：白底方牌，大小在这里定
  const NW = 280, NH = 170;
  const node = (x, y, text) => {
    const n = P.node(board, x, y, text);
    css(n, { width: NW + 'px', height: NH + 'px', boxSizing: 'border-box', fontSize: '60px', padding: '0 12px' });
    return n;
  };
  // 树里的一条连线
  const edge = (x1, y1, x2, y2, t, d) => {
    const p = path(ov, 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2, 'teal', { arrow: false, w: 4 });
    p.style.strokeLinecap = 'butt';
    draw(p, t, d || 0.35);
    return p;
  };
  const fadeOut = (e, t, d) => to(e, t, { autoAlpha: 0, duration: d || 0.25, ease: 'power2.out' });
  const outAll = (els, t, d) => els.forEach((e) => hide(e, t, { d: d || 0.25, y: 0, ease: 'power3.out' }));

  // ── 每一步的时刻（都由旁白的词推出来）──
  const tFirst = T('f1') + 0.05;                   // 章节卡收走后，第一批元素进场
  const tGloss = T('f1', '语法分析');              // 术语注解
  const tTok = T('f1', '把');                      // 一串记号
  const tTree = T('f1', '排成');                   // 排成一棵树
  const tGlossOut = T('f2', '这棵树');
  const tTreeAll = T('f2', '反映');                // 这棵树要反映运算顺序
  const tMul = T('f2', '先乘');                    // 先乘：乘法那一棵亮着
  const tAdd = T('f2', '后加');                    // 后加
  const tParen = T('f2', '括号');                  // 括号算给谁：换成带括号的那一棵
  const tParenAdd = T('f2', '算给');               // 括号里的加法
  const tM1 = Tend('f2') + 0.1, tM2 = Tend('f5') + 0.1, tM3 = Tend('f7') + 0.6;
  const tLad = tM1 + 0.55;                         // 到站：优先级表进场
  const tPratt = T('f3', '普');                    // Pratt 解析器
  const tTable = T('f4');                          // 一张优先级表
  const tLadOn = T('f4', '优先');                  // 整张表亮一下
  const tLadOff = T('f5');                         // 退回浅色，从最低一级讲起
  const tOr = T('f5', '最低'), tAnd = T('f5', 'and'), tNot = T('f5', 'not'), tCmp = T('f5', '比较'), tSum = T('f5', '加减'), tProd = T('f5', '乘除');
  const tRow3 = tM2 + 0.45;                        // 到站：这一行进场
  const tPre = T('f6', '先看');                    // 先看它怎么开始
  const tWhile = T('f6', '式');                    // 循环条件
  const tNext = T('f7', '再看');                   // 再看下一个记号
  const tThr = T('f7', '只要');                    // 门槛
  const tHigh = T('f7', '够高');                   // 够高
  const tGo = T('f7', '接着');                     // 接着往后读
  const tStop = Tend('f7') - 0.04;                 // 停：读完这一行
  const tP1 = tM3 + 0.5;                           // 到站：三条特判
  const tP2 = T('f8', '调用');                     // 圆括号那一条
  const tStrip = T('f8', '这张表');                // 开头第二行
  const tStripOn = T('f9');                        // 开头第二行那个空格
  const tSpace = T('f9', '空格');                  // 空格：读 AfterSpace 的那一条亮起
  const tStripOff = T('f9', '就是');
  const tP1Out = T('f10', '解析程序');
  const tP2Off = T('f10', '另');                   // 另想办法
  const tSw = T('f10', '加');                      // 加一个开关
  const tCtx = T('f11');                           // 四种位置
  const tOuter = T('f11', '最外层');
  const tSwOn = T('f11', '开关');                  // 开关是打开的
  const tArg = T('f12', '参数'), tEq = T('f12', '等号'), tBrk = T('f12', '括号'), tSwOff = T('f12', '就');
  const tRowA = T('f13', 'f');                     // f -5
  const tRowAOn = T('f13', '空格');
  const tOuterOn = T('f13', '在');                 // 在最外层
  const tCall = T('f13', '是调用');
  const tRowB = T('f14', '放进');                  // print f -5
  const tArgOn = T('f14', '参数');
  const tSub = T('f14', '就是');                   // 就是减法

  // ═════════ 第一站：一串记号排成一棵树 ═════════
  const rowA = P.tiles(board, 130, 195, ['2', 0, '+', 1, '3', 1, '*', 1, '4', 1], { th: 130, fs: 96 });
  const rowB = P.tiles(board, 130, 195, ['(', 0, '2', 1, '+', 1, '3', 1, ')', 1, '*', 1, '4', 1], { th: 130, fs: 72 });
  const dpA = P.defPlate(board, 1320, 200, 480, 270, '语法分析', '读懂代码的那一步', { gloss: '语法分析' });
  h('div', 'chip', dpA.extra, 'cs/Parser.cs');
  // 2 + 3 * 4：根是加号，乘法在加法下面
  const nAdd = node(520, 345, '+'), nTwo = node(150, 550, '2'), nMul = node(840, 550, '*'), nThree = node(690, 755, '3'), nFour = node(990, 755, '4');
  const aNodes = [nAdd, nTwo, nMul, nThree, nFour];
  // (2 + 3) * 4：根是乘号，括号里的加法在乘法下面
  const bMul = node(520, 345, '*'), bAdd = node(280, 550, '+'), bFour = node(760, 550, '4'), bTwo = node(130, 755, '2'), bThree = node(430, 755, '3');
  const bNodes = [bMul, bAdd, bFour, bTwo, bThree];
  const aEdges = [edge(660, 515, 290, 550, tTree + 0.15), edge(660, 515, 980, 550, tTree + 0.25), edge(980, 720, 830, 755, tTree + 0.35), edge(980, 720, 1130, 755, tTree + 0.45)];
  const bEdges = [edge(660, 515, 420, 550, tParen + 0.05), edge(660, 515, 900, 550, tParen + 0.12), edge(420, 720, 270, 755, tParen + 0.19), edge(420, 720, 570, 755, tParen + 0.26)];

  P.hot(rowA.el, tFirst, { hold: 0.3, d: 0.2 });
  show(dpA.el, tGloss, { y: 0, d: 0.25 });
  P.on(rowA.el, tTok, tTree);
  P.hot(aNodes, tTree, { hold: 0.3, d: 0.2 });
  hide(dpA.el, tGlossOut, { d: 0.25, y: 0, ease: 'power3.out' });
  P.on([nAdd, nTwo], tTreeAll, tMul);              // 整棵树亮起
  P.on([nMul, nThree, nFour], tTreeAll, null);
  P.on([nAdd, nTwo], tAdd, tParenAdd);             // 先乘：加法那一支退回浅色；后加：再亮起
  hide(rowA.el, tParen, { d: 0.2, y: 0, ease: 'power3.out' });
  outAll(aNodes, tParen, 0.2);
  aEdges.forEach((p) => fadeOut(p, tParen, 0.2));
  bNodes.forEach((n) => show(n, tParen, { y: 0, d: 0.2 }));
  P.on([bAdd, bTwo, bThree], tParen, null);        // 括号里的那一支留着
  P.on([bMul, bFour], tParen, tParenAdd);
  P.hot(rowB.el, tParen + 0.2, { hold: 0.3, d: 0.2 });
  sfx('pop', tFirst, { g: 0.55 }); sfx('blip', tGloss, { g: 0.5, p: 0.3 });
  sfx('tick', tTok, { g: 0.45, p: -0.3 }); sfx('whoosh', tTree, { g: 0.55 });
  sfx('pop', tGlossOut, { g: 0.45, p: 0.3 }); sfx('chime', tTreeAll, { g: 0.5 });
  sfx('tick', tMul, { g: 0.5, p: 0.3 }); sfx('pop', tAdd, { g: 0.5, p: -0.3 });
  sfx('whoosh', tParen, { g: 0.55 }); sfx('pop', tParen + 0.2, { g: 0.45 }); sfx('tick', tParenAdd, { g: 0.5, p: -0.2 });

  // ═════════ 第二站：那张优先级表 ═════════
  const X2 = 1920;
  const RUNGS = [['PRODUCT  乘除', 240], ['SUM  加减', 350], ['COMPARISON  比较', 460], ['NOT  not', 570], ['AND  and', 680], ['OR  or', 790]];
  const rung = RUNGS.map(([t, y]) => {
    const e = P.tile(board, X2 + 130, y, 1000, 100, '', { fs: 38, name: '优先级 ' + t });
    css(e, { justifyContent: 'flex-start', paddingLeft: '36px' });
    h('span', '', e, esc(t));
    return e;
  });
  const labHi = P.lab(board, X2 + 1150, 250, '优先级高', 'mute');
  const labLo = P.lab(board, X2 + 1150, 800, '优先级低', 'mute');
  const dpP = P.defPlate(board, X2 + 1340, 240, 500, 270, 'Pratt 解析器', '按优先级决定先后', { gloss: 'Pratt 解析器' });
  h('div', 'chip', dpP.extra, 'cs/Parser.cs');
  const dpT = P.defPlate(board, X2 + 1340, 540, 500, 270, '优先级表', 'enum Precedence', {});
  h('div', 'chip', dpT.extra, '15 级');
  const tagT = P.tag(board, X2 + 1340, 830, 'cs/LangConstants.cs:9-25', 'mono');

  P.hot(rung, tLad, { hold: 0.3, d: 0.2 });
  show(labHi, tLad, { y: 0, d: 0.25 }); show(labLo, tLad, { y: 0, d: 0.25 });
  show(dpP.el, tPratt, { y: 0, d: 0.25 });
  show(dpT.el, tTable, { y: 0, d: 0.25 });
  show(tagT, tTable, { y: 8, d: 0.3 });
  P.on(rung, tLadOn, tLadOff);                     // 整张表亮一下，再从最低一级讲起
  P.on(rung[5], tOr, null); P.on(rung[4], tAnd, null); P.on(rung[3], tNot, null);
  P.on(rung[2], tCmp, null); P.on(rung[1], tSum, null); P.on(rung[0], tProd, null);
  sfx('pop', tLad, { g: 0.6 }); sfx('chime', tPratt, { g: 0.5, p: 0.3 });
  sfx('blip', tTable, { g: 0.5, p: 0.3 }); sfx('whoosh', tLadOn, { g: 0.5 }); sfx('pop', tLadOff, { g: 0.45 });
  [[tOr, -0.3], [tAnd, -0.2], [tNot, -0.1], [tCmp, 0], [tSum, 0.1], [tProd, 0.2]].forEach(([t, p]) => sfx('tick', t, { g: 0.5, p }));

  // ═════════ 第三站：读记号的循环 ═════════
  const X3 = 3840;
  const row3 = P.tiles(board, X3 + 130, 200, ['2', 0, '+', 1, '3', 1], { th: 170, fs: 120 });
  const ptr = P.ptr(board, X3 + 246, 384);          // 尖朝下，指向当前记号
  const prePlate = plate(X3 + 900, 200, 900, 170, [
    { t: 'PrefixParselet', fs: 52, mono: true, top: 28, l: 44 },
    { t: 'cs/Parselet.cs', fs: 32, mono: true, top: 104, l: 44, weight: 500 },
  ]);
  prePlate.dataset.name = '释义板 PrefixParselet';
  const codeW = plate(X3 + 130, 430, 1670, 200, [
    { t: 'while ((Int32)minPrecedence', fs: 44, mono: true, pre: true, top: 38, l: 44, weight: 500 },
    { t: '    < (Int32)GetPrecedence(callStatementAllowed)) {', fs: 44, mono: true, pre: true, top: 100, l: 44, weight: 500 },
    { t: 'cs/Parser.cs · 365 行', fs: 30, top: 36, r: 44, align: 'right', weight: 500 },
  ]);
  codeW.dataset.name = '代码板 while 循环';
  const nextCard = valCard(X3 + 1000, 680, 800, 200, 'SUM', '下一个记号 ' + P.chip('+') + ' 的优先级', '下一个记号的优先级');
  const thrCard = valCard(X3 + 130, 680, 800, 200, 'NONE', '门槛 minPrecedence', '门槛');
  const resA = plate(X3 + 900, 200, 900, 170, [{ t: 'NONE < SUM', fs: 60, mono: true, top: 44, l: 44 }]);
  resA.dataset.name = '比较结果';
  // 指针跟着「当前记号」走：位置只由 t 决定
  const PTR = [[tRow3, 260], [tNext, 486], [tGo, 712]];
  F((t) => {
    let x = PTR[0][1];
    for (let i = 1; i < PTR.length; i++) {
      if (t <= PTR[i][0]) break;
      x = PTR[i - 1][1] + (PTR[i][1] - PTR[i - 1][1]) * ease.io3(Math.min(1, (t - PTR[i][0]) / 0.3));
    }
    ptr.style.left = (X3 + x - 14).toFixed(1) + 'px';
  });

  P.hot(row3.el, tRow3, { hold: 0.3, d: 0.2 });
  show(ptr, tRow3, { y: 0, d: 0.2 });
  show(prePlate, tPre, { y: 0, d: 0.25 });
  P.hl(row3.tiles[0], tPre, tNext + 0.5);
  show(codeW, tWhile, { y: 0, d: 0.25 });
  P.hot(nextCard.el, tNext, { hold: 0.3, d: 0.2 });
  P.hot(thrCard.el, tThr, { hold: 0.3, d: 0.2 });
  hide(prePlate, tThr, { d: 0.25, y: 0, ease: 'power3.out' });
  show(resA, tHigh, { y: 0, d: 0.25 });
  P.on(nextCard.el, tGo, null);                    // 够高：这个记号被收下，接着往后读
  P.on(row3.el, tStop, null);                      // 停：这一行读完了
  frame(codeW, tStop, null);
  hide(ptr, tStop, { d: 0.2, y: 0, ease: 'power3.out' });
  sfx('pop', tRow3, { g: 0.6 }); sfx('blip', tPre, { g: 0.5, p: 0.3 });
  sfx('thud', tWhile, { g: 0.55 }); sfx('pop', tNext, { g: 0.5, p: 0.3 });
  sfx('pop', tThr, { g: 0.5, p: -0.3 }); sfx('chime', tHigh, { g: 0.55, p: 0.3 });
  sfx('tick', tGo, { g: 0.5, p: 0.3 }); sfx('thud', tStop, { g: 0.55 });

  // ═════════ 第四站：查表之前的三条特判与那个开关 ═════════
  const X4 = 5760;
  const srcTag = P.tag(board, X4 + 1150, 200, 'cs/Parser.cs · 267–300 行', 'mono');
  const srcLab = P.lab(board, X4 + 1150, 258, 'out_05_call.txt · c3.ms', 'mute');
  const strip = codeLine(X4 + 130, 180, 790, 125, [{ t: 'print' }, { gap: 1 }, { t: '(2 + 1) * 2' }], 64);
  // GetPrecedence 里查中缀表之前的三条特判（cs/Parser.cs:267-300）；长行在版心内折行，字符没有增减
  const p1 = P.lines(board, X4 + 130, 322, [
    'if (_current.Type == TokenType.LBRACKET',
    '    && _current.AfterSpace) {',
    '    return Precedence.NONE;',
    '}',
    'if (_current.Type == TokenType.STRONG_NEGATE',
    '    && callStatementAllowed) {',
    '    return Precedence.NONE;',
    '}',
  ], { fs: 38, w: 1090 });
  css(p1.el, { lineHeight: '44px', padding: '18px 40px' });   // 最长一行 1007px：左右各留 40px
  const p2 = P.lines(board, X4 + 130, 723, [
    'if (_current.Type == TokenType.LPAREN && _current.AfterSpace',
    '    && callStatementAllowed) {',
    '    return Precedence.NONE;',
    '}',
  ], { fs: 38, w: 1472 });
  css(p2.el, { lineHeight: '44px', padding: '18px 40px' });   // 最长一行 1391px：左右各留 40px
  // 开关与四种位置
  const swPlate = card(X4 + 130, 195, 880, 150, 'callStatementAllowed', { fs: 46, name: '开关 callStatementAllowed' });
  const sw = P.sw(swPlate, 690, 41, false);
  const CTX = ['语句的最外层', 'print 的参数里', '等号右边', '括号里面'];
  const ctx = CTX.map((t, i) => P.step(board, X4 + 1060, 195 + i * 140, 740, 130, t));
  const rowF = codeRow(X4 + 130, 365, [{ t: 'f' }, { gap: 1 }, { t: '-5' }], 880, 110, 46);
  const termA = P.term(board, X4 + 130, 495, [{ t: 'f 收到 -5' }], { fs: 44 });
  css(termA.el, { height: '110px', boxSizing: 'border-box' });
  const rowPF = codeRow(X4 + 130, 625, [{ t: 'print' }, { gap: 1 }, { t: 'f' }, { gap: 1 }, { t: '-5' }], 880, 110, 46);
  const termB = P.term(board, X4 + 130, 755, [
    { t: 'f 收到 ' },
    { t: "error: Type error: can't apply '-'" },
    { t: 'to null and number' },
  ], { fs: 38 });
  css(termB.el, { height: '185px', boxSizing: 'border-box', lineHeight: '47px', padding: '20px 34px' });
  // 开关的两态：只由 t 决定
  const SW = [[tSwOn, true], [tArg, false], [tOuterOn, true], [tArgOn, false]];
  const swFace = sw.querySelector('.sw-on'), swKnob = sw.querySelector('.knob');
  F((t) => {
    let v = 0;
    for (let i = 0; i < SW.length; i++) {
      if (t <= SW[i][0]) break;
      const from = i ? (SW[i - 1][1] ? 1 : 0) : 0, to_ = SW[i][1] ? 1 : 0;
      v = from + (to_ - from) * ease.io3(Math.min(1, (t - SW[i][0]) / 0.4));
    }
    swFace.style.opacity = v.toFixed(3);
    swKnob.style.left = (7 + 80 * v).toFixed(1) + 'px';
  });

  P.hot(p1.el, tP1, { hold: 0.3, d: 0.2 });        // 浅色板热着进场（hot 自带 show，不能另外再 show 一次）
  show(srcTag, tP1, { y: 8, d: 0.3 });
  P.hot(p2.el, tP2, { hold: 0.3, d: 0.2 });
  P.hot(strip.el, tStrip, { hold: 0.3, d: 0.2 });
  show(srcLab, tStrip, { y: 8, d: 0.3 });
  P.on(strip.el, tStripOn, tStripOff);
  P.on(p2.el, tSpace, tP2Off);                     // 读 AfterSpace 的那一条亮起
  frame(strip.gaps[0], tSpace, tSw);               // print 与 ( 之间的那个空格
  P.mark(p2, 0, [41, 61], tSpace, tSw, { cls: 'ol' });   // _current.AfterSpace
  hide(p1.el, tP1Out, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(srcTag, tP1Out, { d: 0.25, y: 0, ease: 'power3.out' });
  P.mark(p2, 1, [7, 27], tP2Off, tSw, { cls: 'ol' });    // callStatementAllowed   // callStatementAllowed：下一段的对象
  hide(strip.el, tSw, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(srcLab, tSw, { d: 0.25, y: 0, ease: 'power3.out' });
  hide(p2.el, tSw, { d: 0.25, y: 0, ease: 'power3.out' });
  show(swPlate, tSw, { y: 0, d: 0.25 });
  P.hot(ctx, tCtx, { hold: 0.3, d: 0.2 });
  P.on(ctx[0], tOuter, tArg);                      // 读到语句最外层的表达式
  P.on(swPlate, tSwOn, tArg);                      // 开关是打开的
  P.on(ctx[1], tArg, tEq);                         // 一进参数
  P.on(ctx[2], tEq, tBrk);                         // 等号右边
  P.on(ctx[3], tBrk, tSwOff);                      // 括号里面
  P.hot(rowF.el, tRowA, { hold: 0.3, d: 0.2 });
  P.on(rowF.el, tRowAOn, null);
  frame(rowF.gaps[0], tRowAOn, null);
  P.on(ctx[0], tOuterOn, tArgOn);                  // 在最外层：开关打开
  P.on(swPlate, tOuterOn, tArgOn);
  show(termA.el, tCall, { y: 0, d: 0.25 }); appear(termA.rows[0], tCall + 0.1);
  show(rowPF.el, tRowB, { y: 0, d: 0.25 });
  show(termB.el, tRowB, { y: 0, d: 0.25 });
  appear(termB.rows[0], tRowB + 0.1); appear(termB.rows[1], tRowB + 0.2); appear(termB.rows[2], tRowB + 0.3);
  P.on(ctx[1], tArgOn, null);                      // 放进 print 的参数里：开关关上
  P.on(rowPF.el, tArgOn, null);
  P.on(termB.el, tSub, null, { cls: 'k-lit' });    // 就是减法
  sfx('whoosh', tP1, { g: 0.55 }); sfx('pop', tP2, { g: 0.55 });
  sfx('blip', tStrip, { g: 0.5 }); sfx('tick', tStripOn, { g: 0.5, p: -0.3 });
  sfx('chime', tSpace, { g: 0.55 }); sfx('pop', tStripOff, { g: 0.45, p: -0.3 });
  sfx('whoosh', tP1Out, { g: 0.55 }); sfx('pop', tP2Off, { g: 0.5 });
  sfx('thud', tSw, { g: 0.6 }); sfx('pop', tCtx, { g: 0.55, p: 0.3 });
  sfx('tick', tOuter, { g: 0.5, p: 0.3 }); sfx('chime', tSwOn, { g: 0.55, p: -0.3 });
  sfx('pop', tArg, { g: 0.5, p: 0.3 }); sfx('pop', tEq, { g: 0.5, p: 0.3 }); sfx('pop', tBrk, { g: 0.5, p: 0.3 });
  sfx('tick', tSwOff, { g: 0.5, p: -0.3 });
  sfx('pop', tRowA, { g: 0.55, p: -0.3 }); sfx('tick', tRowAOn, { g: 0.5, p: -0.3 });
  sfx('chime', tOuterOn, { g: 0.55 }); sfx('blip', tCall, { g: 0.5, p: -0.3 });
  sfx('pop', tRowB, { g: 0.55, p: -0.3 }); sfx('tick', tArgOn, { g: 0.5, p: 0.3 });
  sfx('error', tSub, { g: 0.6, p: -0.3 });

  // ── 镜头：站与站之间各走一次，全程 z = 1 ──
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tM1, { x: 2880 }, 0.55],
    [tM2, { x: 4800 }, 0.45],
    [tM3, { x: 6720 }, 0.5],
  ]);
});
