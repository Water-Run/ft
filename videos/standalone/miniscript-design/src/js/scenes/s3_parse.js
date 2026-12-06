// 第 03 章「解析程序怎么分辨」：四站。
// 第一站（e1–e2）：官网「命令行」页的版本历史（真实素材），2.0 那一行亮起；术语注解「解析程序」。
// 第二站（e3–e7）：四步流水线；词法分析——开头那两行切成记号牌，记号牌左边的小片＝它前面有没有空格。
// 第三站（e8–e11）：语法分析——记号排成一棵树；Pratt 解析器；优先级小梯子，以及表里缺的那一格。
// 第四站（e12–e15）：解析程序的开关：语句最外层打开、参数里关上；回头看开头第二行那个空格。
// 事实依据：research/FACTS.md 第 7 稿 e1–e15。官网版本历史与「Complete rewrite of both the MiniScript core,
//   and the command-line host.」逐字取自 FACTS.md 的 a1–a2；优先级各级取自回显 research/lab/out_04_source_size.txt
//   （enum Precedence，含 NONE 与 PRIMARY 两端共 15 级；这里列出 FACTS f4–f5 点名的六级）。
// 节奏：板面上每 2 秒上下要有一次成块变化（像素静止检查量的是整帧平均差，小字与细线量不出来）；
//   每段文字从出现到被收起要留够 1.5 秒 + 字数 ÷ 5（可读时长检查）。教鞭只指在元素下沿外 10–16 px，不压在字上。
scene('parse', ({ root, s }) => {
  const N = 4;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0);
  const st1 = P.station(h('div', 'cl-stage', world), 1);
  const st2 = P.station(h('div', 'cl-stage', world), 2);
  const st3 = P.station(h('div', 'cl-stage', world), 3);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo1 = Tend('e2') + 0.06;          // 换站：118.59
  const tGo2 = Tend('e7') + 0.06;          // 换站：141.06
  const tGo3 = Tend('e11') + 0.44;         // 换站：154.90
  go(tGo1, 1, 1.6);                        // 镜头：第二站
  go(tGo2, 2, 1.6);                        // 镜头：第三站
  go(tGo3, 3, 1.6);                        // 镜头：第四站
  const popRow = (row, t, step) => row.tiles.forEach((k, i) => P.pop(k, t + i * step, { s: 1.06, g: 0.4 }));

  // ── 第一站：官网的版本历史，和「解析程序」这个词 ──
  P.plaque(st0, s.chap, s.start + 1.15);
  const cardA = P.card(st0, 150, 180, 1200, 152, {
    src: 'design/site-cmdline.png', size: [1280, 1000], crop: [292, 670, 668, 62],
    credit: 'MiniScript 官网「命令行」页的版本历史（miniscript.org/cmdline/）',
  });
  const credit = cardA.querySelector('.src');
  css(credit, { color: '#3c3c44', fontSize: '24px' });      // 课堂样式把 .src 改成粉笔色，落在白纸上要看不清
  show(cardA, T('e1'), { d: 0.25, y: 0 });                    // 版本历史那一行
  const hl2 = P.box(st0, 172, 213, 167, 73, 'acc');          // 圈住「2.0 / Oct 23 2026」
  P.pop(hl2, T('e1', '零') + 0.3, { s: 1.03, g: 0.4 });
  const dateLab = P.chalk(st0, 150, 348, '2026 年 10 月发布', 'g');
  css(dateLab, { fontSize: '34px' });
  show(dateLab, 110.6, { d: 0.25, y: 0 });
  const slip = P.plate(st0, 150, 405, 1200, 92, 'paper');     // 「整个重写」那张纸条
  const slipLab = P.lab(slip, 40, 24, '语言核心和命令行程序，整个重写', 'plain');
  css(slipLab, { fontSize: '36px' });
  show(slip, T('e1', '实现'), { d: 0.25, y: 0 });
  P.on(slip, T('e1', '实现') + 0.25, T('e1', '重写'));        // 纸条被讲的时候翻亮一下
  const def1 = P.def(st0, 1400, 180, 430, '解析程序', '读懂源代码、再把它变成指令', { gloss: '解析程序' });
  show(def1.el, T('e2'), { d: 0.25, y: 0 });
  P.on(def1.el, 116.3, null);                                // 术语卡翻亮
  tl.set(st0, { autoAlpha: 0 }, tGo1 + 1.7);

  // ── 第二站：四步流水线，然后词法分析 ──
  const STEP_NAMES = ['切成记号', '排成树', '编成指令', '执行指令'];
  const plates = STEP_NAMES.map((n, i) => P.step(st1, 78 + i * 454, 180, 400, 200, n));
  const arrows = [0, 1, 2].map((i) => P.harrow(st1, 488 + i * 454, 272, 34));
  const tPlates = tGo1 + 1.66;                               // 镜头停稳后才摆上四块牌
  P.hot(plates, tPlates, { d: 0.25, hold: 0.25 });           // e3：四步整排出现
  arrows.forEach((a) => show(a, tPlates, { d: 0.25, y: 0 }));
  const STEP_T = [T('e4', '切成记号'), T('e4', '排成树'), T('e4', '编成指令'), T('e4', '执行指令')];
  STEP_T.forEach((t, i) => { P.on(plates[i], t + 0.15, null); snd('blip', t + 0.15); });
  snd('pop', tPlates);

  // 两行代码各自的记号（前面有没有空格：小片是橙色的＝有，虚线的＝没有）
  const SPEC1 = [['print', 0], ['(', 0], ['2', 0], ['+', 1], ['1', 1], [')', 0], ['*', 1], ['2', 1]];
  const SPEC2 = [['print', 0], ['(', 1], ['2', 0], ['+', 1], ['1', 1], [')', 0], ['*', 1], ['2', 1]];
  const code1 = P.chalk(st1, 200, 178, 'print(2 + 1) * 2', 'mono');
  css(code1, { fontSize: '34px' });
  const row1 = P.tiles(st1, 200, 228, SPEC1, { th: 80, fs: 46, gap: 8 });
  const tHide = T('e5') + 0.05;                              // e5：四块工位牌收走，换成词法分析
  plates.forEach((p, i) => hide(p, tHide + i * 0.05, { y: 0, d: 0.2 }));
  arrows.forEach((a) => hide(a, tHide, { y: 0, d: 0.2 }));
  show(code1, T('e5', '第') + 0.25, { d: 0.25, y: 0 });
  const tCut1 = T('e5', '字符') + 0.35;
  popRow(row1, tCut1, 0.07);                                // 逐个切成记号牌
  snd('whoosh', tCut1, 0.5);
  const def2 = P.def(st1, 1300, 180, 480, '词法分析', '把字符切成一个个记号', { gloss: '词法分析' });
  const tDef2 = T('e5', '词法分析') + 0.1;
  show(def2.el, tDef2, { d: 0.25, y: 0 });
  P.on(def2.el, tDef2, T('e6'));                             // 讲它的时候翻亮
  const legend = P.legend(st1, 1250, 345);
  show(legend, T('e6'), { d: 0.25, y: 0 });
  [3, 4, 6, 7].forEach((i, k) => P.hl(row1.tiles[i], T('e6', '标记') + 0.2 + k * 0.08));
  snd('tick', T('e6', '标记') + 0.2);
  const code2 = P.chalk(st1, 200, 375, 'print (2 + 1) * 2', 'mono');
  css(code2, { fontSize: '34px' });
  const row2 = P.tiles(st1, 200, 425, SPEC2, { th: 80, fs: 46, gap: 8 });
  const tRow2 = T('e7') + 0.15;
  hide(code1, tRow2 - 0.1, { y: 0, d: 0.2 });               // 第一行收走，换第二行
  row1.tiles.forEach((k, i) => hide(k, tRow2 - 0.1 + i * 0.02, { y: 0, d: 0.15 }));
  hide(def2.el, tRow2 - 0.15, { y: 0, d: 0.2 });
  show(code2, tRow2, { d: 0.25, y: 0 });
  const tCut2 = tRow2 + 0.6;
  popRow(row2, tCut2, 0.07);
  snd('whoosh', tCut2, 0.5);
  P.on(row2.tiles, 139.0, null);                             // 整排记号翻亮
  P.hl(row2.tiles[1], tCut2 + 0.55);                        // 第二行的括号前面有空格
  const note2 = P.chalk(st1, 1250, 425, '括号前面有空格', 'o');
  css(note2, { fontSize: '36px' });
  P.pop(note2, tCut2 + 0.6, { s: 1.06, g: 0.4 });
  tl.set(st1, { autoAlpha: 0 }, tGo2 + 1.7);

  // ── 第三站：语法分析与优先级表 ──
  const ov2 = overlay(st2);
  const N_mul = P.node(st2, 330, 180, '*', 'op');
  const N_add = P.node(st2, 160, 290, '+', 'op');
  const N_2a = P.node(st2, 430, 290, '2');
  const N_2b = P.node(st2, 110, 400, '2');
  const N_1b = P.node(st2, 230, 400, '1');
  const treeNodes = [N_mul, N_add, N_2a, N_2b, N_1b];
  const treeEdges = [
    path(ov2, 'M 362 244 L 192 290', '#9fe39f', { w: 3, arrow: false }),
    path(ov2, 'M 362 244 L 462 290', '#9fe39f', { w: 3, arrow: false }),
    path(ov2, 'M 192 354 L 142 400', '#9fe39f', { w: 3, arrow: false }),
    path(ov2, 'M 192 354 L 262 400', '#9fe39f', { w: 3, arrow: false }),
  ];
  const tTree = tGo2 + 1.7;
  treeNodes.forEach((n, i) => P.pop(n, tTree + i * 0.22, { s: 1.05, g: 0.4 }));
  treeEdges.forEach((p, i) => arrowIn(p, tTree + 0.15 + i * 0.22, 0.5));
  const def3 = P.def(st2, 620, 180, 700, '语法分析', '记号排成树', { gloss: '语法分析' });
  show(def3.el, tTree, { d: 0.25, y: 0 });
  const def4 = P.def(st2, 620, 180, 700, 'Pratt 解析器', '按优先级表读记号', { gloss: 'Pratt 解析器' });
  const tPratt = T('e9') + 0.05;
  hide(def3.el, tPratt, { y: 0, d: 0.2 });
  show(def4.el, tPratt + 0.15, { d: 0.25, y: 0 });
  const tagSrc = P.tag(st2, 620, 345, 'cs/Parser.cs:1-2', 'mono');
  const srcQuote = P.lines(st2, 620, 405, [
    'Pratt parser for MiniScript',
    'Uses parselets to handle operator precedence and associativity',
  ], { fs: 28 });
  show(tagSrc, tPratt + 0.2, { d: 0.25, y: 0 });
  show(srcQuote.el, tPratt + 0.3, { d: 0.25, y: 0 });
  P.on(srcQuote.el, T('e9', '解析器'), null);                 // 念到「解析器」，源码整块翻亮
  const LADDER = ['OR', 'AND', 'NOT', 'COMPARISON', 'SUM', 'PRODUCT'];
  const rungs = LADDER.map((n, i) => P.rung(st2, 620, 215 + (5 - i) * 52, n, 420, 38));
  const tLadder = T('e10') + 0.9;
  hide(srcQuote.el, tLadder - 0.1, { y: 0, d: 0.2 });
  hide(tagSrc, tLadder - 0.1, { y: 0, d: 0.2 });
  hide(def4.el, tLadder - 0.2, { y: 0, d: 0.2 });
  rungs.forEach((r, i) => P.pop(r.el, tLadder + i * 0.14, { s: 1.04, g: 0.4 }));
  const ladCap = P.chalk(st2, 620, 178, 'enum Precedence · 从低到高 · 共 15 级', 'g');
  css(ladCap, { fontSize: '28px' });
  P.pop(ladCap, tLadder + 0.9, { s: 1.02, g: 0.35 });
  P.on(rungs.map((r) => r.el), 152.3, null);                // 整张优先级表翻亮
  const missBox = P.box(st2, 1180, 180, 420, 110, 'dash');   // 表里缺的那一格
  const missLab = P.lab(missBox, 30, 26, '可省略括号的调用', 'acc');
  css(missLab, { fontSize: '32px' });                       // .acc 是橙底深字（--ink），黑板上照样读得出
  const missNote = P.lab(missBox, 30, 66, '表里没有', 'plain');
  css(missNote, { fontSize: '26px' });
  const missArrow = path(ov2, 'M 1172 235 L 1060 235', 'accent', { w: 3, dashed: '9 9' });
  P.pop(missBox, 151.7, { s: 1.02, g: 0.4 });
  P.pop(missLab, 151.7, { s: 1.02, g: 0.4 });
  arrowIn(missArrow, 152.1, 0.5);
  P.pop(missNote, 153.0, { s: 1.02, g: 0.4 });
  tl.set(st2, { autoAlpha: 0 }, tGo3 + 1.7);

  // ── 第四站：解析程序的开关 ──
  const swPlate = P.plate(st3, 1250, 220, 520, 190, 'paper');
  const sw = P.sw(swPlate, 40, 60, false);
  const swLab = P.lab(swPlate, 210, 70, '语句最外层', 'plain');
  css(swLab, { fontSize: '34px' });
  const strip3 = P.strip(st3, 180, 250, SPEC2, { th: 110, fs: 52, gap: 18, gw: 40 });
  const tSw = tGo3 + 1.7;
  show(swPlate, tSw, { d: 0.25, y: 0 });
  show(swLab, tSw + 0.05, { d: 0.25, y: 0 });
  show(strip3.el, tSw, { d: 0.25, y: 0 });
  const brkOut = P.under(st3, strip3, 400, 0, 7, '语句最外层', { cls: 'acc' });
  const brkIn = P.under(st3, strip3, 400, 1, 7, '参数里、括号里', { cls: 'acc' });
  const tOut = T('e13', '最外层') + 0.2;
  show(brkOut.brk, tOut - 0.3, { d: 0.25, y: 0 });
  show(brkOut.lab, tOut - 0.3, { d: 0.25, y: 0 });
  P.swFlip(sw, tOut, { d: 0.3 });                            // 最外层：打开（开关只拨一次，后两次用补间）
  snd('tick', tOut);
  P.on(swPlate, tOut, T('e14', '关上'));                     // 开关板跟着亮
  const tIn = T('e14', '参数') + 0.05;
  P.on(strip3.el, tOut, tIn);                                // 最外层：整行代码翻亮
  hide(brkOut.brk, tIn, { y: 0, d: 0.15 });
  hide(brkOut.lab, tIn, { y: 0, d: 0.15 });
  show(brkIn.brk, tIn, { d: 0.25, y: 0 });
  show(brkIn.lab, tIn + 0.05, { d: 0.25, y: 0 });
  to(sw.querySelector('.sw-on'), T('e14', '关上'), { opacity: 0, duration: 0.3, ease: 'power2.inOut' });
  to(sw.querySelector('.knob'), T('e14', '关上'), { left: 7, duration: 0.3, ease: 'power3.inOut' });
  snd('tick', T('e14', '关上'));
  const t15 = T('e15', '空格') - 0.1;
  hide(brkIn.brk, t15, { y: 0, d: 0.15 });
  hide(brkIn.lab, t15, { y: 0, d: 0.15 });
  to(sw.querySelector('.sw-on'), t15 + 0.1, { opacity: 1, duration: 0.3, ease: 'power2.inOut' });
  to(sw.querySelector('.knob'), t15 + 0.1, { left: 87, duration: 0.3, ease: 'power3.inOut' });
  snd('tick', t15 + 0.1);
  P.on(swPlate, t15 + 0.1, null);
  P.on(strip3.el, 163.5, null);                             // 整行代码翻亮：那个空格在这里被分辨
  P.hl(strip3.gaps[0], t15 + 0.25);                         // 那个空格
  const note3 = P.chalk(st3, 950, 420, '第二行的空格', 'o');
  css(note3, { fontSize: '36px' });
  P.pop(note3, t15 - 0.35, { s: 1.06, g: 0.4 });
  P.erase(st3, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：把每一段讲给它听的人 ──
  M.move(T('e1') + 0.1, 480, 955, { d: 0.9 });
  M.point(T('e1', '零') + 0.35, 255, 296);
  M.unpoint(111.8, { d: 0.25 });
  M.move(112.0, 1560, 955, { d: 0.9 });
  M.look(T('e2'), 1500, 250);
  M.pose(T('e2', '统称'), 'think');
  M.move(115.6, 1000, 955, { d: 0.9 });
  M.move(117.2, 1400, 955, { d: 0.8 });
  M.unpoint(tGo1 - 0.3, { d: 0.25 });
  M.move(tGo1 + 1.7, 300, 955, { d: 0.8 });
  M.point(STEP_T[0] + 0.2, 278, 392);
  M.move(STEP_T[1] - 0.1, 750, 955, { d: 0.8 });
  M.point(STEP_T[1] + 0.2, 732, 392);
  M.move(STEP_T[2] - 0.1, 1200, 955, { d: 0.8 });
  M.point(STEP_T[2] + 0.2, 1186, 392);
  M.move(STEP_T[3] - 0.1, 1650, 955, { d: 0.8 });
  M.point(STEP_T[3] + 0.2, 1640, 392);
  M.face(T('e4', '执行指令'), 'happy');
  M.unpoint(126.9, { d: 0.25 });
  M.move(T('e5') + 0.1, 900, 955, { d: 0.9 });
  M.move(T('e5', '字符') + 0.2, 250, 955, { d: 0.9 });
  M.point(tCut1 + 0.2, 300, 320);
  M.face(T('e6'), 'think');
  M.point(T('e6', '标记') + 0.2, 575, 320);
  M.look(T('e6', '空格'), 1400, 355);
  M.move(133.5, 700, 955, { d: 0.9 });
  M.move(136.5, 250, 955, { d: 0.9 });
  M.point(tCut2 + 0.55, 460, 517);
  M.unpoint(140.6, { d: 0.3 });
  M.face(tCut2 + 0.6, 'determined');
  M.move(tGo2 + 1.7, 360, 955, { d: 0.8 });
  M.point(tTree + 0.5, 362, 256);
  M.move(tPratt - 0.2, 700, 955, { d: 0.9 });
  M.look(tPratt + 0.4, 1100, 440);
  M.face(T('e10'), 'normal');
  M.move(tLadder - 0.1, 1500, 955, { d: 0.9 });
  M.point(tLadder + 0.5, 1052, 234);
  M.point(T('e11') + 0.8, 1612, 235);
  M.emote(T('e11') + 0.85, 'q', { hold: 0.8 });
  M.unpoint(151.6, { d: 0.25 });
  M.unpoint(153.9, { d: 0.25 });
  M.move(152.5, 900, 955, { d: 0.9 });
  M.unpoint(tGo3 - 0.3, { d: 0.25 });
  M.move(tGo3 + 1.7, 1100, 955, { d: 0.9 });
  M.pose(tOut - 0.2, 'present');
  M.point(tOut + 0.2, 1364, 362);
  M.point(tIn + 0.4, 460, 372);
  M.pose(tIn + 0.4, 'shrug');
  M.move(163.5, 700, 955, { d: 0.9 });
  M.point(t15 + 0.3, 405, 372);
  M.face(t15 + 0.3, 'wink');
});
