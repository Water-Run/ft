// 第 08 章「换一种执行方式」：四站，镜头只在站与站之间平移，z 全程 1。
//   第一站：1.x 的三地址码——一行四个格子（结果、运算、两个操作数）；执行时一行一行地读，每读一行重新判断运算。
//   第二站：2.0 的字节码——一条 32 位定长指令。
//   第三站：C# 源码 → tools/transpile.ms → C++ 版；转译程序 1924 行；ADR 里的原话（这些部分只写一遍）。
//   第四站：作者自己的测试——C++ 版约 25 倍，C# 版约 3 倍。
// 事实：research/FACTS.md「08 换一种执行方式」；research/lab/out_04_source_size.txt（TAC.Line 的四个字段、运算 33 种）；
// research/lab/out_07_pipeline.txt 的 p1（指令 20010000 | GLOADV  r1, g0）。
// 画面上的字段名、指令、数值与英文原文都逐字取自这些出处；「三地址码」「字节码」「转译」三块释义板是本片下的定义。
// 动作按 out/w/REWORK.md：每一步都是一组对象同时换状态（整组翻成深青、整块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
// 入口的深浅有讲究：白牌在灰桌面上出现只有 4‰ 出头，量不出来，所以白牌一律「热着进场」（进场的翻动量得出来），
// 深色板出现本身就有 20‰ 上下。
scene('rewrite', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 7680);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 白底牌（.tile.w）：跟着 --k 变色，能整块翻成深青；里面放几行由 inner 给
  const card = (x, y, w, hh, inner, o = {}) => {
    const e = P.tile(board, x, y, w, hh, inner, { cls: 'w', fs: o.fs || 40, name: o.name });
    css(e, { flexDirection: 'column', gap: (o.gap || 12) + 'px', textAlign: 'center', justifyContent: o.justify || 'center' });
    return e;
  };
  // 深色板（或牌）里的一行白字
  const onPlate = (p, x, y, w, html, o = {}) => {
    const e = h('div', '', p, html);
    css(e, {
      position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px',
      textAlign: o.align || 'center', fontSize: (o.fs || 40) + 'px',
      fontFamily: o.mono ? 'var(--mono)' : 'var(--sans)', fontWeight: o.weight != null ? o.weight : 700,
      color: o.color || '#ffffff', lineHeight: o.lh || 1.1, whiteSpace: o.wrap ? 'normal' : 'nowrap',
    });
    return e;
  };
  // 三地址码的一格：白底记号牌（.node 跟着 --k 变色），中间是中文名
  const tacCell = (x, y, cn) => {
    const e = P.node(board, x, y, cn);
    css(e, {
      width: '400px', height: '200px', padding: '0', flexDirection: 'column',
      fontSize: '52px', fontFamily: 'var(--sans)', fontWeight: '700',
    });
    css(e.querySelector('span'), { lineHeight: '1.1' });
    e.dataset.name = '三地址码的一格 ' + cn;
    return e;
  };

  // ═══ 第一站：1.x 的三地址码（一行四格）═══
  const CX = [130, 550, 970, 1390];                     // 四个格子的左边
  const tagA = P.tag(board, CX[0], 168, '1.6.2', 'mono');
  const NAMES = ['结果', '运算', '操作数', '操作数'];
  const row1 = NAMES.map((n, i) => tacCell(CX[i], 235, n));
  const row2 = NAMES.map((n, i) => tacCell(CX[i], 455, n));
  // 「三地址码」释义板：第一句就是定义；末行给出源码里的字段名与出处
  const dpA = P.defPlate(board, CX[0], 683, 950, 250, '三地址码', '一行只做一次运算的中间表示。', { gloss: '三地址码' });
  const srcA = h('div', 'mono', dpA.extra, '字段 lhs · op · rhsA · rhsB —— MiniscriptTAC.cs:58-61');
  css(srcA, { fontSize: '28px', color: 'rgba(255,255,255,.75)', whiteSpace: 'nowrap' });
  // 1.x 的三地址码有多少种运算（回显 out_04_source_size.txt：TAC.Line 的 enum Op 33 个）
  const card33 = P.plate(board, 1120, 683, 670, 250);
  const n33 = onPlate(card33, 0, 44, 670, '<span style="font-size:128px;font-family:var(--serif)">33</span><span style="font-size:46px"> 种运算</span>');
  const src33 = onPlate(card33, 0, 196, 670, '—— MiniscriptTAC.cs', { fs: 28, weight: 400, color: 'rgba(255,255,255,.62)', mono: true });

  // 时刻：h1 先把一行的四格摆出来；h2 给它正名；h3 点名四个格子；h4 一行一行地读
  const tA1 = T('h1');                                // 567.27 四格出现
  const tA2 = tA1 + 2.1;                              // 569.4  释义板出现
  const tA3 = tA2 + 2.1;                              // 571.5  33 种运算的计数卡
  const tA4 = tA3 + 1.9;                              // 573.4  第二行出现
  const tA5 = T('h3', '结果') - 0.1;                   // 575.45 结果
  const tA6 = T('h3', '运算') - 0.1;                   // 576.65 运算
  const tA7 = T('h3', '两个操作数') - 0.1;             // 577.75 两个操作数
  const tA8 = T('h4') + 0.2;                           // 579.34 下一行整行翻起
  const tA9 = tA8 + 2.2;                              // 581.54 读过的那一行退回
  const tA10 = T('h4', '重新判断') - 0.1;              // 583.57 只剩运算那一格亮着
  const tA11 = tA10 + 0.6;                            // 584.17 运算那一格闪完
  row1.forEach((e) => show(e, tA1, { y: 0, d: 0.25 }));
  show(tagA, tA1, { y: 0, d: 0.25 });
  sfx('pop', tA1, { g: 0.5, p: -0.25 });
  show(dpA.el, tA2, { d: 0.25, y: 0 }); sfx('chime', tA2 + 0.05, { g: 0.45, p: -0.2 });
  show(card33, tA3, { d: 0.25, y: 0 }); sfx('pop', tA3 + 0.05, { g: 0.5, p: 0.25 });
  row2.forEach((e) => show(e, tA4, { y: 0, d: 0.25 }));
  sfx('tick', tA4, { g: 0.45 });
  // h3：结果、运算、两个操作数——一次点一个格子（两个操作数一起翻）
  P.on(row1[0], tA5, tA9);
  P.on(row1[1], tA6, tA9);
  P.on([row1[2], row1[3]], tA7, tA9);
  sfx('tick', tA5, { g: 0.5, p: -0.3 }); sfx('tick', tA6, { g: 0.5, p: 0 }); sfx('tick', tA7, { g: 0.5, p: 0.3 });
  // h4：一行一行地读——下一行整行翻起；读过的那一行退回；每读一行重新判断运算
  P.on(row2, tA8, tA10);
  P.on(row2[1], tA10, tA11);
  sfx('blip', tA8, { g: 0.5, p: -0.25 }); sfx('blip', tA9, { g: 0.5, p: 0.25 }); sfx('tick', tA10, { g: 0.6, p: 0.1 });

  // ═══ 第二站：2.0 的字节码（一条 32 位定长指令）═══
  const BX = 1920;
  const tagB = P.tag(board, BX + 130, 168, '2.0.0', 'mono');
  // 回显 p1 的前两条指令（逐字）
  const bar1 = P.bar(board, BX + 130, 230, '0000', '20010000', ['', 'GLOADV', '  r1, g0', '']);
  const bar2 = P.bar(board, BX + 130, 400, '0001', '03020000', ['', 'LOAD', '    r2, k0', '']);
  // 「字节码」释义板
  const dpB = P.defPlate(board, BX + 130, 500, 1100, 250, '字节码', '编译结果打包成的定长指令。', { gloss: '字节码' });
  const srcB = h('div', 'mono', dpB.extra, '—— README.md:5 · The VM uses 32-bit fixed-width instructions');
  css(srcB, { fontSize: '28px', color: 'rgba(255,255,255,.72)', whiteSpace: 'nowrap' });
  // 32 位定长：深色卡
  const card32 = P.plate(board, BX + 130, 780, 700, 140);
  const n32 = onPlate(card32, 0, 12, 700, '<span style="font-size:76px;font-family:var(--serif)">32</span><span style="font-size:36px"> 位 · 定长</span>');
  // 指令条上 32 格的某一段（8 位操作类型 / 24 位操作数）
  const bitsOf = (bar, i0, i1) => {
    const cs = bar.bits.children, a = cs[i0], b = cs[i1];
    return { x: bar.el.offsetLeft + bar.bits.offsetLeft + a.offsetLeft, w: b.offsetLeft + b.offsetWidth - a.offsetLeft };
  };
  const opB = bitsOf(bar1, 0, 7), argB = bitsOf(bar1, 8, 31);
  const brkOp = P.brk(board, opB.x, bar1.el.offsetTop + 62, opB.w);
  const brkArg = P.brk(board, argB.x, bar1.el.offsetTop + 62, argB.w);
  const labOp = P.lab(board, opB.x + opB.w / 2, bar1.el.offsetTop + 88, '8 位 · 操作类型', 'plain', 'c');
  const labArg = P.lab(board, argB.x + argB.w / 2, bar1.el.offsetTop + 88, '24 位 · 操作数', 'plain', 'c');

  // 时刻：镜头到站时站上已经有东西；h5 给指令条正名
  const tB1 = Tend('h4') + 0.03;                      // 584.95 起步去第二站
  const tB2 = T('h5', '换成了') - 0.05;               // 586.15 两条指令一起翻成深青
  const tB3 = T('h5', '指令') - 0.4;                  // 587.6  32 位的卡出现
  const tB4 = T('h5', '字节码') - 0.1;                // 589.0  指令条退回浅色
  show(tagB, tB1, { y: 0, d: 0.25 });
  show(dpB.el, tB1 + 0.02, { d: 0.25, y: 0 });
  show(brkOp, tB3, { y: 0, d: 0.25 }); show(brkArg, tB3, { y: 0, d: 0.25 });
  show(labOp, tB3 + 0.08, { y: 8, d: 0.25 }); show(labArg, tB3 + 0.14, { y: 8, d: 0.25 });
  show(card32, tB3, { d: 0.25, y: 0 }); sfx('pop', tB3 + 0.05, { g: 0.5, p: -0.25 });
  P.on([bar1.el, bar2.el], tB2, tB4);
  sfx('whoosh', tB2, { g: 0.45, p: -0.2 });

  // ═══ 第三站：C# 源码 → tools/transpile.ms → C++ 版 ═══
  const DX = 3840;
  // ADR 里的原话（逐字，notes/adr/0001-transpile-cs-to-cpp.md）：h11「只写一遍」的出处
  const adr = P.plate(board, DX + 60, 192, 1700, 155);
  const adrTxt = onPlate(adr, 0, 10, 1700,
    'parser, compiler, code generator, test code, etc.<br>can be written just once, in C#',
    { fs: 38, weight: 500, mono: true });
  const adrSrc = onPlate(adr, 0, 108, 1700, '—— notes/adr/0001-transpile-cs-to-cpp.md',
    { fs: 28, weight: 400, color: 'rgba(255,255,255,.66)', mono: true });
  // C# 源码这一边：文件名的列表
  const cardCS = card(DX + 60, 372, 420, 290,
    '<div style="font-size:36px;font-weight:700">C# 源码</div>' +
    '<span class="chip">Lexer.cs</span><span class="chip">Parser.cs</span><span class="chip">CodeGenerator.cs</span>',
    { fs: 36, gap: 10, name: 'C# 源码' });
  const arrow1 = card(DX + 500, 442, 180, 150, '<div style="font-size:80px;line-height:1">→</div>', { fs: 80, name: '箭头' });
  const cardTS = card(DX + 700, 372, 480, 290,
    '<div style="position:absolute;left:0;right:0;top:26px;font-family:var(--mono);font-size:34px;font-weight:500">tools/transpile.ms</div>',
    { fs: 34, name: '转译程序' });
  // 「用 MiniScript 写的」：深色小牌，出现在转译程序这块板的下半
  const badgeMS = P.plate(cardTS, 10, 118, 460, 160);
  const badgeTxt = onPlate(badgeMS, 0, 58, 460, '用 MiniScript 写的', { fs: 32, weight: 500 });
  const arrow2 = card(DX + 1200, 442, 180, 150, '<div style="font-size:80px;line-height:1">→</div>', { fs: 80, name: '箭头' });
  const cardCPP = card(DX + 1400, 372, 380, 290,
    '<div style="position:absolute;left:0;right:0;top:100px;font-size:48px;font-weight:700">C++ 版</div>',
    { fs: 48, name: 'C++ 版' });
  // 1924 行：计数卡（讲完 1924 行就收起，把画面让给流水线）
  const card1924 = P.plate(board, DX + 60, 687, 560, 250);
  const n1924 = onPlate(card1924, 0, 40, 560, '<span style="font-size:120px;font-family:var(--mono);font-weight:800">1924</span><span style="font-size:48px"> 行</span>');
  const src1924 = onPlate(card1924, 0, 196, 560, '—— tools/transpile.ms', { fs: 28, weight: 400, color: 'rgba(255,255,255,.62)', mono: true });
  // 「转译」释义板
  const dpC = P.defPlate(board, DX + 660, 687, 1100, 250, '转译',
    '把一种语言的源码机械地翻译成另一种语言的源码，不是重新实现一遍。', { gloss: '转译' });

  // 时刻：h6 镜头到站，「转译」释义板先交代这是什么；h7 C# 写成；h8 转译程序与 C++ 版；
  //       h9 1924 行；h10 它自己就是 MiniScript 写的；h11 ADR 的原话、只写一遍；h12 两个版本不会各走各的
  const tC0 = T('h6', '还有') - 0.45;                  // 590.28 C# 源码这一边先摆好（镜头到站前就在场）
  const tC1 = T('h6', '做法') - 0.6;                    // 591.34 「转译」释义板：镜头一到站就交代这是什么
  const tC2 = T('h7', 'C#') - 0.1;                    // 593.4  C# 源码这一边亮起
  const tC3 = T('h8', '转译') - 0.6;                   // 594.9  转译程序进场
  const tC4 = T('h8', 'C++') - 0.2;                    // 596.4  C++ 版
  const tC5 = T('h9', '1924') - 0.5;                   // 598.5  1924 行的计数卡
  const tC6 = T('h10', 'MiniScript') - 0.3;            // 601.0  「用 MiniScript 写的」
  const tC7 = T('h11') - 0.25;                         // 602.6  ADR 里的原话
  const tC8 = tC7 + 2.2;                              // 604.8  计数卡收起：数字讲过了
  const tC9 = T('h11', '一遍') + 0.15;                 // 607.0  转译程序亮起：只写一遍
  const tC10 = T('h12', '不会') - 0.5;                 // 609.1  两个箭头与 C++ 版一起亮：两边走同一条路
  show(cardCS, tC0, { d: 0.25, y: 0 });
  show(dpC.el, tC1, { d: 0.25, y: 0 }); sfx('chime', tC1 + 0.05, { g: 0.45, p: -0.2 });
  P.on(cardCS, tC2, null); sfx('pop', tC2 + 0.05, { g: 0.5, p: -0.25 });
  P.hot([cardTS, arrow1], tC3, { d: 0.25, hold: 0.35, y: 0 });
  sfx('whoosh', tC3, { g: 0.45, p: 0 });
  P.hot([cardCPP, arrow2], tC4, { d: 0.25, hold: 0.35, y: 0 });
  sfx('pop', tC4 + 0.05, { g: 0.5, p: 0.25 });
  P.span(card1924, [[tC5, tC8]], { d: 0.25 }); sfx('pop', tC5 + 0.05, { g: 0.5, p: -0.2 });
  show(badgeMS, tC6, { d: 0.25, y: 0 }); sfx('blip', tC6 + 0.05, { g: 0.5, p: 0.1 });
  show(adr, tC7, { d: 0.25, y: 0 }); sfx('chime', tC7 + 0.05, { g: 0.4, p: -0.2 });
  P.on(cardTS, tC9, null);
  P.on([arrow1, arrow2, cardCPP], tC10, null);
  sfx('tick', tC9, { g: 0.45, p: 0 }); sfx('tick', tC10, { g: 0.45, p: 0.25 });

  // ═══ 第四站：作者自己的测试 ═══
  const EX = 5760;
  const boardA = card(EX + 140, 250, 780, 400,
    '<div style="position:absolute;left:0;right:0;top:34px;font-size:48px;font-weight:700">C++ 版</div>',
    { fs: 48, name: 'C++ 版' });
  const numA = P.plate(boardA, 80, 120, 620, 230);
  const numATxt = onPlate(numA, 0, 56, 620, '<span style="font-size:88px">约 25 倍</span>');
  const boardB = card(EX + 960, 250, 780, 400,
    '<div style="position:absolute;left:0;right:0;top:34px;font-size:48px;font-weight:700">C# 版</div>',
    { fs: 48, name: 'C# 版' });
  const numB = P.plate(boardB, 80, 120, 620, 230);
  const numBTxt = onPlate(numB, 0, 56, 620, '<span style="font-size:88px">约 3 倍</span>');
  const noteD = P.note(board, EX + 140, 680, '以上是作者自己做的测试，本片没有复测。', { w: 700 });
  // 说明文档的原文（逐字）：C++ 版那句在左，C# 版那句在右
  const quoteA = h('div', 'mono', board, esc('the C++ build of 2.0 runs 5-50x faster than 1.6.2 depending on the workload, averaging around 25x'));
  css(quoteA, { position: 'absolute', left: (EX + 140) + 'px', top: '750px', width: '820px', fontSize: '38px', lineHeight: '1.4', color: 'var(--mute)', whiteSpace: 'normal' });
  quoteA.dataset.name = '说明文档的原文';
  const quoteB = h('div', 'mono', board, esc('the C# build averages about 3x faster'));
  css(quoteB, { position: 'absolute', left: (EX + 1000) + 'px', top: '750px', width: '700px', fontSize: '38px', lineHeight: '1.4', color: 'var(--mute)', whiteSpace: 'normal' });
  quoteB.dataset.name = '说明文档的原文';

  // 时刻：h13 两个版本的快慢；h14 C# 版
  const tE1 = T('h13') + 0.45;                          // 611.6  两块大板进场
  const tE2 = T('h13', 'C++') - 0.3;                   // 613.3  25 倍的卡
  const tE3 = T('h13', '倍') - 0.15;                   // 614.6  C++ 这一边亮起来
  const tE4 = T('h14') + 0.05;                          // 616.1  3 倍的卡
  const tE5 = T('h14', '倍') + 0.2;                     // 618.2  C# 这一边亮起来收尾
  P.hot([boardA, boardB], tE1, { d: 0.25, hold: 0.35, y: 0, stagger: 0.6 });
  sfx('pop', tE1 + 0.05, { g: 0.5, p: -0.25 }); sfx('pop', tE1 + 0.65, { g: 0.5, p: 0.25 });
  show(noteD, tE1, { y: 10, d: 0.35 }); show(quoteA, tE1, { y: 8, d: 0.35 });
  show(numA, tE2, { d: 0.25, y: 0 }); sfx('drive', tE2 + 0.05, { g: 0.5 });
  P.on(boardA, tE3, null);
  show(numB, tE4, { d: 0.25, y: 0 }); sfx('blip', tE4 + 0.05, { g: 0.5 });
  show(quoteB, tE4 - 0.5, { y: 8, d: 0.35 });
  P.on(boardB, tE5, null);
  sfx('chime', tE5 + 0.05, { g: 0.45, p: 0.2 });

  // ── 镜头：只在站与站之间移动，z 恒为 1 ──
  const tMove2 = T('h6', '一处') - 0.5;                 // 590.53 去第三站：正说「还有一处省力的做法」
  const tMove3 = Tend('h12') + 0.15;                   // 610.7  去第四站
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tB1, { x: 2880 }, 0.8],
    [tMove2, { x: 4800 }, 0.8],
    [tMove3, { x: 6720 }, 0.8],
  ]);
});
