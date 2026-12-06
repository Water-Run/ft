// 主画面：浅灰桌面上的三站——代码块的三种写法、函数调用的两种写法与嵌在表达式里的调用、论文原句与回到开场的那一行代码。
// 事实：research/FACTS.md 的「### 02 括号去哪了」；回显 research/lab/out_05_call.txt（a1、a2、a5、d4）与 research/lab/out_06_syntax.txt（m1）。
// 动作按 out/w/REWORK.md：每一步是一组对象同时换状态（整组翻成深青、整块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
scene('paren', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  const LX = 120, RX = 960, CW = 760;        // 两列的位置与宽度
  const X2 = 1920, X3 = 3840;                 // 第二站、第三站

  // ── 每一步的时刻（都由旁白的词推出来）──
  const t1a = T('b1', '大括号');              // 85.16  多数语言：大括号
  const t1b = T('b1', '缩进');                // 86.11  多数语言：缩进
  const t2a = T('b2', 'MiniScript');          // 88.32  转到 MiniScript
  const t2b = T('b2', '关键字');              // 89.56  用关键字
  const t2c = T('b2', 'if');                  // 90.57  if 开始
  const t2d = T('b2', 'end if');              // 92.05  end if 结束
  const t3a = T('b3', 'while');               // 93.85
  const t3b = T('b3', 'for');                 // 94.87
  const t3c = T('b3', 'function');            // 95.91
  const t3d = T('b3', '也');                  // 96.92  也一样
  const t4a = T('b4', '缩进');                // 98.02
  const t4b = T('b4', '的');                  // 99.14  缩进只是给人看的
  const t5a = T('b5', '标点');                // 103.04
  const t5b = T('b5', '函数调用');            // 104.35
  const t6a = T('b6', '多数语言');            // 105.64  多数语言里
  const t6b = T('b6', '要写括号');            // 107.76
  const t7a = T('b7', '规矩');                // 109.88
  const t7b = Tend('b7') - 0.06;              // 110.45
  const t8a = T('b8', '整条语句');            // 111.88
  const t8b = T('b8', '括号');                // 113.18
  const t9a = T('b9', '打印');                // 114.73
  const t9b = T('b9', '写出来是这样');        // 116.34
  const t10a = T('b10', '写括号');            // 117.94
  const t10b = T('b10', '结果');              // 119.56
  const t11a = T('b11', '但');                // 121.08
  const t11b = T('b11', '消失');              // 122.23
  const t12a = T('b12', '表达式');            // 124.42
  const t12b = T('b12', '仍然');              // 125.95
  const t13a = T('b13', '比如');              // 127.68
  const t13b = T('b13', '再打印');            // 129.72
  const t14a = T('b14', '最外层');            // 130.79
  const t14b = T('b14', 'print');             // 131.41
  const t14c = T('b14', 'ceil');              // 133.31
  const t15b = T('b15', '论文');              // 136.38
  const t16a = T('b16', '写');                // 137.99
  const t16b = T('b16', '标点');              // 139.91
  const t17a = T('b17', '去掉');              // 141.93
  const t17b = T('b17', '问题');              // 143.79
  const t18a = T('b18', '计');                // 145.47
  const t18b = T('b18', '括号');              // 147.60
  // 镜头两次换站：b4 说完往第二站走，b14 说完往第三站走
  const tM1 = T('b4', '写不写都行') + 0.95, tM2 = T('b14', 'ceil') + 1.0;

  // ═════════ 第一站（世界 x 0–1920）：代码块的三种写法 ═════════
  const labMost = P.lab(board, LX, 195, '多数语言', 'plain');
  const labKW = P.lab(board, LX, 195, '别的关键字', 'plain');
  const labMS = P.lab(board, RX, 195, 'MiniScript', 'plain');

  // 多数语言：大括号 / 缩进（各一块代码块）
  const A = P.code(board, LX, 250, 'if … {\n    …\n}', { fs: 42, w: CW });
  const B = P.code(board, LX, 500, 'if …\n    …', { fs: 42, w: CW });
  // MiniScript：if 开始 / 块里的内容 / end if 结束（三块，整段程序从右列长出来）
  const M1 = P.code(board, RX, 250, 'if … then', { fs: 52, w: CW });
  const M2 = P.code(board, RX, 405, '    …', { fs: 52, w: CW });
  const M3 = P.code(board, RX, 560, 'end if', { fs: 52, w: CW });
  [M1, M2, M3].forEach((m) => css(m, { padding: '30px 30px' }));
  // 别的关键字：while / for / function 也都是一对一对的
  const KW1 = P.code(board, LX, 250, 'while …\nend while', { fs: 42, w: CW });
  const KW2 = P.code(board, LX, 430, 'for …\nend for', { fs: 42, w: CW });
  const KW3 = P.code(board, LX, 610, 'function …\nend function', { fs: 42, w: CW });
  // b4 的证据：乱缩进的程序与它的输出（回显 d4）
  const E = P.lines(board, LX, 330, ['for i in range(3, 1)', 'print i', '\t\tend for', '\t\t\tprint "Liftoff!"'], { fs: 38, w: CW });
  css(E.el, { tabSize: 4 });
  const F = P.term(board, RX, 330, ['3', '2', '1', 'Liftoff!'], { fs: 40, w: CW });

  // b1：两块「多数语言」的写法登场；说到大括号、缩进时各自翻成深青
  show(labMost, c0, { y: 0, d: 0.25 });
  show(A, c0, { y: 0, d: 0.25 }); show(B, c0, { y: 0, d: 0.25 });
  P.on(A, t1a, t2a); P.on(B, t1b, t2a);
  // b2：转到 MiniScript —— 多数语言的两块退回浅色，三块关键字从右列长出来
  show(labMS, t2a, { y: 0, d: 0.25 });
  show(M1, t2b, { y: 0, d: 0.25 }); show(M2, t2b + 0.5, { y: 0, d: 0.25 }); show(M3, t2b + 1.0, { y: 0, d: 0.25 });
  P.on(M1, t2b, t3a); P.on(M2, t2c, t3a); P.on(M3, t2d, t3a);
  // b3：别的关键字（while / for / function）也是一对一对的
  [KW1, KW2, KW3].forEach((k) => show(k, t3a, { y: 0, d: 0.25 }));
  P.on(KW1, t3a, t3b); P.on(KW2, t3b, t3c); P.on(KW3, t3c, t4a - 0.35);
  P.on(KW1, t3d, t4a - 0.35); P.on(KW2, t3d, t4a - 0.35);      // 也一样：三块一起亮
  hide(labMost, t3a - 0.4, { y: 0, d: 0.25 }); show(labKW, t3a, { y: 0, d: 0.25 });
  hide(A, t3a - 0.4, { y: 0, d: 0.25 }); hide(B, t3a - 0.4, { y: 0, d: 0.25 });
  // b4：缩进只是给人看的 —— 乱缩进的程序与它的输出
  [M1, M2, M3, KW1, KW2, KW3, labKW, labMS].forEach((e) => hide(e, t4a - 0.35, { y: 0, d: 0.25 }));
  show(E.el, t4a, { y: 0, d: 0.25 }); show(F.el, t4a, { y: 0, d: 0.25 });
  F.rows.forEach((r, i) => appear(r, t4a + 0.3 + i * 0.18));
  P.on(E.el, t4b, null);
  sfx('pop', t1a, { g: 0.5, p: -0.3 }); sfx('pop', t1b, { g: 0.5, p: 0.2 });
  sfx('pop', t2b, { g: 0.5 }); sfx('pop', t3a, { g: 0.5, p: -0.2 });
  sfx('blip', t4a, { g: 0.5 });

  // ═════════ 第二站（世界 x 1920–3840）：函数调用 ═════════
  const XL2 = X2 + 180;                       // 左列起点：整列右移，留在可读范围（x≥120）里
  const labMost2 = P.lab(board, XL2, 195, '多数语言', 'plain');
  const labMS2 = P.lab(board, X2 + 980, 195, 'MiniScript', 'plain');
  // 两种写法（回显 a1、a2）
  const S1 = P.strip(board, XL2, 250, ['print', 0, '(', 0, '"Hello"', 0, ')', 0], { th: 180, fs: 64, gw: 30 });
  const S2 = P.strip(board, X2 + 980, 250, ['print', 0, '"Hello"', 0], { th: 180, fs: 64, gw: 30 });
  const T1 = P.term(board, XL2, 620, [{ t: 'Hello', cls: 'big' }], { fs: 44, w: 760 });
  const T2 = P.term(board, X2 + 980, 620, [{ t: 'Hello', cls: 'big' }], { fs: 44, w: 760 });
  // 「要写括号」板（b6）与「整条语句」板（b8）
  const bandParen = P.plate(board, XL2, 450, 760, 130);
  const bandParenT = h('div', '', bandParen, '要写括号');
  css(bandParenT, { position: 'absolute', left: '0', right: '0', top: '30px', textAlign: 'center', fontSize: '44px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });
  const bandStmt = P.plate(board, X2 + 980, 450, 760, 130);
  const bandStmtT = h('div', '', bandStmt, '整条语句');
  css(bandStmtT, { position: 'absolute', left: '0', right: '0', top: '30px', textAlign: 'center', fontSize: '44px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });
  // b11 之后：嵌在表达式里的调用（回显 m1）与去掉括号的报错（回显 a5）
  const S3 = P.strip(board, XL2, 250, ['print', 0, 'ceil', 0, '(', 0, 'rnd', 0, '*', 0, '10', 0, ')', 0], { th: 150, fs: 56, gw: 30 });
  const T3 = P.term(board, X2 + 980, 450, [{ t: '7', cls: 'big' }], { fs: 44, w: 760 });
  const S4 = P.strip(board, XL2, 620, ['print', 0, 'ceil', 0, '2.5', 0], { th: 130, fs: 48, gw: 30 });
  const T4 = P.term(board, X2 + 980, 620, ['Compiler Error: Expected end of line, got: 2.5 [a5.ms line 1]'], { fs: 30, w: 760, cls: 'slim wrap' });
  // b14：最外层不写括号、里面的 ceil 要写
  const bandA = P.plate(board, XL2, 450, 200, 130);
  const bandAT = h('div', '', bandA, '不写括号');
  css(bandAT, { position: 'absolute', left: '0', right: '0', top: '34px', textAlign: 'center', fontSize: '34px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });
  const bandB = P.plate(board, X2 + 400, 450, 480, 130);
  const bandBT = h('div', '', bandB, '要写括号');
  css(bandBT, { position: 'absolute', left: '0', right: '0', top: '34px', textAlign: 'center', fontSize: '40px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });

  // b5：两种调用写法登场
  show(labMost2, tM1 + 0.02, { y: 0, d: 0.25 }); show(labMS2, tM1 + 0.02, { y: 0, d: 0.25 });
  show(S1.el, tM1 + 0.02, { y: 0, d: 0.25 }); P.on(S1.el, t5a, t7a);
  show(S2.el, t5b, { y: 0, d: 0.25 }); P.on(S2.el, t5b, t6a);
  // b6：多数语言要写括号 —— 右边的写法退后，括号下面挂一块板
  P.on(S2.el, t7a, t8a);
  show(bandParen, t6b, { y: 0, d: 0.25 });
  hide(bandParen, t7b, { y: 0, d: 0.25 });
  // b7：换成 MiniScript 的规矩 —— 右边这一行亮起来
  // b8：调用本身就是整条语句时，括号不用写 —— 「整条语句」板
  show(bandStmt, t8a, { y: 0, d: 0.25 });
  hide(bandStmt, t9b, { y: 0, d: 0.25 });                                     // 例子摆出来，规矩这块板先让开
  P.on(S2.el, t8b, t11a);                                       // 括号不用写：这一行亮起来
  // b9、b10：两种写法都打印 Hello
  show(T2.el, t9a, { y: 0, d: 0.25 }); appear(T2.rows[0], t9b);
  show(T1.el, t10a, { y: 0, d: 0.25 }); appear(T1.rows[0], t10a + 0.12);
  P.on(T1.el, t10b, t11a); P.on(T2.el, t10b, t11a);            // 结果一样：两块输出板一起亮
  // b11：括号没有全部消失 —— 换成嵌在表达式里的调用
  [S1.el, S2.el, T1.el, T2.el].forEach((e) => hide(e, t11a, { y: 0, d: 0.25 }));
  show(S3.el, t11b, { y: 0, d: 0.25 }); P.on(S3.el, t11b, t12a);
  // b12：嵌在别的表达式里仍然要写括号 —— 去掉括号的写法编译不过
  show(S4.el, t12a, { y: 0, d: 0.25 }); P.on(S4.el, t12a, t12b);
  show(T4.el, t12a, { y: 0, d: 0.25 });
  P.on(S3.el, t12b, t14a);
  // b13：先取整一个随机数再打印 —— 回到能跑的那一行
  show(T3.el, t13a, { y: 0, d: 0.25 }); appear(T3.rows[0], t13b);
  hide(S4.el, t13b, { y: 0, d: 0.25 }); hide(T4.el, t13b, { y: 0, d: 0.25 });
  // b14：最外层的 print 不写括号，里面的 ceil 要写
  show(bandA, t14b, { y: 0, d: 0.25 }); show(bandB, t14b, { y: 0, d: 0.25 });
  const brkA = P.under(board, S3, 405, 0, 0, '', { cls: 'acc' });
  const brkB = P.under(board, S3, 405, 1, 6, '', { cls: 'acc' });
  wipe(brkA.brk, t14b, { dir: 'l', d: 0.4 }); wipe(brkB.brk, t14b + 0.12, { dir: 'l', d: 0.4 });
  P.on(S3.el, t14c, null); hide(T3.el, t14c, { y: 0, d: 0.25 });
  sfx('pop', t5a, { g: 0.5, p: -0.3 }); sfx('pop', t5b, { g: 0.5, p: 0.3 });
  sfx('chime', t9b, { g: 0.5, p: 0.3 }); sfx('chime', t10a + 0.12, { g: 0.5, p: -0.3 });
  sfx('error', t12a + 0.2, { g: 0.6 });

  // ═════════ 第三站（世界 x 3840–5760）：论文原句与那个问题 ═════════
  const paper = P.paper(board, X3 + 60, 190, 1080, 560);
  const quote = h('div', 'quote', paper, 'The result of this policy is <span>clean,</span><br><span>syntax-light code</span> characterized by<br><span>very little punctuation</span>.');
  css(quote, { fontSize: '38px' }); px(quote, 60, 46);
  const [qClean, qSyn, qPunct] = [...quote.querySelectorAll('span')];
  [qClean, qSyn, qPunct].forEach((sp) => css(sp, { display: 'inline-block' }));
  const srcBand = P.plate(board, X3 + 120, 620, 960, 110);
  const srcText = h('div', '', srcBand, '出处：作者 2021 年的论文（iSTEM-Ed 2021），第 2 页');
  css(srcText, { position: 'absolute', left: '40px', right: '40px', top: '26px', fontSize: '30px', lineHeight: 1.8, color: '#ffffff' });
  const bandClean = P.plate(board, X3 + 120, 420, 480, 130);
  const bandCleanT = h('div', '', bandClean, '干净的代码');
  css(bandCleanT, { position: 'absolute', left: '0', right: '0', top: '32px', textAlign: 'center', fontSize: '44px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });
  const bandPunct = P.plate(board, X3 + 620, 420, 480, 130);
  const bandPunctT = h('div', '', bandPunct, '标点很少');
  css(bandPunctT, { position: 'absolute', left: '0', right: '0', top: '32px', textAlign: 'center', fontSize: '44px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });
  // 回到开场的那一行（回显 c3）与那个问题
  const S5 = P.strip(board, X3 + 1190, 250, ['print', 0, '(', 0, '2 + 1', 0, ')', 0, '*', 0, '2', 0], { th: 140, fs: 40, gw: 22 });
  const qMark = P.plate(board, X3 + 1190, 470, 560, 260);
  const qMarkT = h('div', '', qMark, '？');
  css(qMarkT, { position: 'absolute', left: '0', right: '0', top: '24px', textAlign: 'center', fontSize: '160px', fontWeight: 700, lineHeight: 1.2, color: '#ffffff' });

  // b15：论文原句。白纸在镜头动之前就摆好，跟着镜头进画，画面不留空档
  show(paper, tM2 - 0.3, { y: 0, d: 0.3 });
  show(srcBand, t15b, { y: 0, d: 0.25 });
  // b16：这样写出来的代码干净，标点很少
  show(bandClean, t16a, { y: 0, d: 0.25 }); show(bandPunct, t16b, { y: 0, d: 0.25 });
  const underline = (span, t) => {
    const b = box(span, paper), s = svg('svg', { class: 'abs', width: b.w, height: 14 }, paper);
    css(s, { left: b.x + 'px', top: b.y + b.h - 10 + 'px', overflow: 'visible' });
    const p = svg('path', { d: 'M 3 7 H ' + (b.w - 3), fill: 'none', stroke: window.PALETTE.accent, 'stroke-width': 5, 'stroke-linecap': 'round' }, s);
    s.dataset.name = '原文划线';
    draw(p, t, 0.35);
  };
  underline(qSyn, t16a); underline(qPunct, t16b);
  // b17：去掉括号以后，有个问题留给了实现
  show(S5.el, t17a, { y: 0, d: 0.25 }); P.on(S5.el, t17a, t18b);
  show(qMark, t17b, { y: 0, d: 0.25 });
  // b18：一个括号属于谁？—— 论文这句收走，只留下那一行和那个问号
  hide(paper, t18a, { y: 0, d: 0.25 });
  hide(srcBand, t18a, { y: 0, d: 0.25 }); hide(bandClean, t18a, { y: 0, d: 0.25 }); hide(bandPunct, t18a, { y: 0, d: 0.25 });
  const brkQ = P.under(board, S5, 400, 1, 1, '', { cls: 'acc' });
  wipe(brkQ.brk, t18b, { dir: 'l', d: 0.4 });
  sfx('blip', tM2 - 0.3, { g: 0.6 }); sfx('pop', t17b, { g: 0.6, p: 0.3 });

  // ── 镜头：两段站间移动，z 全程 1 ──
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tM1, { x: 2880 }, 0.62],
    [tM2, { x: 4800 }, 0.62],
  ]);
});
