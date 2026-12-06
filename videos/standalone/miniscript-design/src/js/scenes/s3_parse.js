// 第 03 章「谁在读代码」：四站。
// 第一站（e1–e3）：术语卡「解析程序」（读懂源代码、再把它变成指令的程序）；四块大步骤牌排成一行
//                   （切成记号 → 排成树 → 编成指令 → 执行指令），e3 每念到一步，那一块 P.on 点亮并保持。
// 第二站（e4–e7）：开头那两行代码各自切成记号牌（P.cut 把 P.strip 切成 P.tiles）；术语卡「记号」；
//                   每张牌左侧的小片（橙色实心＝前面有空格，虚线空心＝没有）用 P.flagHl 圈起，图例上屏；
//                   第二行「(」的空格标记单独圈住，标签「括号前面有没有空格」。
// 第三站（e8–e13）：记号排成语法树（P.node + overlay 连线）；优先级小梯子（enum Precedence）；
//                   表里缺的那一格；两块开关：「语句最外层」打开并保持，「参数里、括号里」关上并保持。
// 第四站（e14–e17）：回到那两行（记号牌两排）+ 开关板：逐行看空格标记与开关的状态。
// 事实依据：research/FACTS.md「04 实现：切成记号」「05 实现：一张优先级表」的已核条目；
//           枚举名逐字取自 research/lab/out_04_source_size.txt 的 enum Precedence 列表
//           （NONE = 0 < ASSIGNMENT < OR < AND < NOT < EQUALITY < COMPARISON < ISA < SUM < PRODUCT < … < PRIMARY，共 15 级）。
// 节奏：不用 P.hot，也不用短促的 P.on。入场一律 P.in（淡入、浅色），讲到关键词才 P.on 并保持；
//       每句话至少一次成块变化（整块出现／消失、整块翻色），像素静止检查量得出来；
//       每段文字留够 1.5 秒 + 字数 ÷ 5（可读时长检查）；教鞭只指在元素下沿外十几像素，不斜穿字。
// 版面：同屏可见文字项不超过 16（代码行拆成记号牌后是 16 项，所以释义卡、图例按时机收放，
//       非焦点的一排用 P.dim 退到 0.42，不透明度低于 0.5 即不计入）。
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

  // 换站：上一句说完后起步，镜头走 1.6 秒；到站后内容再进场
  const tGo1 = Tend('e3') + 0.06;            // 121.37 → 第二站
  const tGo2 = Tend('e7') + 0.06;            // 138.00 → 第三站
  const tGo3 = Tend('e13') + 0.25;           // 158.02 → 第四站
  go(tGo1, 1, 1.6);
  go(tGo2, 2, 1.6);
  go(tGo3, 3, 1.6);
  const t2 = tGo1 + 1.65;                    // 第二站到站：123.02
  const t3 = tGo2 + 1.65;                    // 第三站到站：139.65
  const t4 = tGo3 + 1.65;                    // 第四站到站：159.67

  // 两行代码的记号（1 = 这个记号前面有空格，0 = 没有）
  const SPEC1 = [['print', 0], ['(', 0], ['2', 0], ['+', 1], ['1', 1], [')', 0], ['*', 1], ['2', 1]];
  const SPEC2 = [['print', 0], ['(', 1], ['2', 0], ['+', 1], ['1', 1], [')', 0], ['*', 1], ['2', 1]];
  const TOK = { th: 76, fs: 44, gap: 8 };
  // 记号牌左侧那一小片的位置：牌左边留 34 px，空格标记画在那儿
  const flagCx = (row, i) => row.el.offsetLeft + row.tiles[i].offsetLeft - 34 + 15;

  // ── 第一站：解析程序是什么 + 从源代码到运行的四步 ──
  P.plaque(st0, s.chap, s.start + 1.15);
  const def1 = P.def(st0, 110, 165, 620, '解析程序', '读懂源代码、再把它变成指令的程序', { gloss: '解析程序' });
  P.in(def1.el, T('e1'), { d: 0.25, y: 0 });
  P.on(def1.el, T('e1', '解析程序'), null);   // 讲到术语，术语卡整块翻成深青
  const STEP_NAMES = ['切成记号', '排成树', '编成指令', '执行指令'];
  const steps = STEP_NAMES.map((n, i) => P.step(st0, 78 + i * 447, 328, 420, 220, n));   // 离上面的术语卡 26px
  const tSteps = T('e2') + 0.12;
  const tFlow = T('e2', '四步') - 0.1;         // 「要经过四步」：四块依次落定，箭头把它们串起来
  P.in(steps, tSteps, { d: 0.25, y: 0, stagger: 0.5 });
  const arrows = [0, 1, 2].map((i) => P.harrow(st0, 78 + (i + 1) * 447 - 25, 435, 18));
  P.in(arrows, tFlow, { d: 0.25, y: 0, stagger: 0.12 });
  steps.forEach((el, i) => snd('pop', tSteps + i * 0.5, 0.45));
  snd('tick', tFlow);
  STEP_NAMES.forEach((n, i) => {
    const t = T('e3', n) + 0.06;
    P.on(steps[i], t, null);                 // e3 每念到一步，那一块整块翻成深青并保持
    snd('blip', t);
  });
  hide(def1.el, 117.2, { y: 0, d: 0.4 });    // 释义读够了，收走（可读时长已留够）
  tl.set(st0, { autoAlpha: 0 }, tGo1 + 1.7);

  // ── 第二站：把开头那两行切成记号牌 ──
  const sheet1 = P.plate(st1, 90, 200, 1080, 340, 'paper');
  const def2 = P.def(st1, 1200, 160, 600, '记号', '代码里最小的、有意义的单位', { gloss: '记号' });
  const stripA = P.strip(st1, 110, 240, SPEC1, TOK);
  const stripB = P.strip(st1, 110, 360, SPEC2, TOK);
  const rowA = P.tiles(st1, 110, 240, SPEC1, TOK);
  const rowB = P.tiles(st1, 110, 360, SPEC2, TOK);
  P.in(sheet1, t2, { d: 0.25, y: 0 });
  P.in(def2.el, t2, { d: 0.25, y: 0 });
  P.in(stripA.el, t2, { d: 0.25, y: 0 });
  snd('pop', t2);
  P.on(def2.el, T('e4', '记号'), null);
  const tCutA = T('e5') + 0.15;
  P.cut(stripA, rowA, tCutA, { d: 1.2 });     // e5：第一行切开
  snd('whoosh', tCutA, 0.45);
  hide(def2.el, 127.6, { y: 0, d: 0.4 });     // 释义读够了，收走
  // e6：第二行也切成记号牌；每张牌左侧的小片亮起，图例上屏
  const tE6 = T('e6');
  const tFlag = T('e6', '标记');
  const tE7 = T('e7');
  P.in(stripB.el, tE6, { d: 0.25, y: 0 });
  const tCutB = tFlag - 0.9;
  P.cut(stripB, rowB, tCutB, { d: 0.85 });
  snd('whoosh', tCutB, 0.45);
  const legend = P.legend(st1, 1200, 330);
  P.in(legend, tFlag, { d: 0.25, y: 0 });
  rowA.tiles.forEach((k, i) => P.flagHl(rowA, i, tFlag + i * 0.04, tE7));   // 第一排虽已退后，小片照样亮起
  rowB.tiles.forEach((k, i) => P.flagHl(rowB, i, tFlag + i * 0.04, tE7));
  P.dim(rowA.el, tFlag - 0.35, 0.42, 0.3);   // 焦点移到第二行（退到 0.42，低于 0.5 就不再占版面）
  snd('blip', tFlag);
  // e7：只有第二行「(」前面那个空格标记要紧：单独圈住并写上标签
  P.flagHl(rowB, 1, tE7);
  const fX = flagCx(rowB, 1);
  const lab2 = P.lab(st1, fX + 46, 496, '括号前面有没有空格', 'acc');   // 白纸上要用深字：.cl-stage 的粉笔色在纸上看不见
  P.in(lab2, tE7, { d: 0.25, y: 0 });
  const tick2 = path(overlay(st1), 'M ' + fX + ' 448 L ' + fX + ' 492', 'accent', { w: 3, arrow: false });
  arrowIn(tick2, tE7, 0.4);
  P.on(rowB.tiles[0], T('e7', '调用语句'), null);   // 讲调用语句：print 亮起
  P.on(rowB.tiles[1], T('e7', '括号'), null);       // 讲括号：括号亮起
  snd('chime', tE7);
  tl.set(st1, { autoAlpha: 0 }, tGo2 + 1.7);

  // ── 第三站：语法树、优先级表、缺的那一格、开关 ──
  const sheetT = P.plate(st2, 85, 165, 470, 345, 'paper');
  const sheetL = P.plate(st2, 620, 190, 370, 350, 'paper');
  const ov2 = overlay(st2);
  const bigNode = (x, y, txt, cls) => { const n = P.node(st2, x, y, txt, cls); css(n, { fontSize: '44px', height: '86px', padding: '0 26px' }); return n; };
  const N_mul = bigNode(330, 195, '*', 'op');
  const N_add = bigNode(200, 300, '+', 'op');
  const N_2a = bigNode(460, 300, '2');
  const N_2b = bigNode(120, 405, '2');
  const N_1b = bigNode(270, 405, '1');
  const cxn = (el) => el.offsetLeft + el.offsetWidth / 2;
  const edge = (a, b) => path(ov2, 'M ' + cxn(a) + ' ' + (a.offsetTop + a.offsetHeight) + ' L ' + cxn(b) + ' ' + b.offsetTop, '#004C65', { w: 3, arrow: false });   // 白纸上连线要深色，浅绿看不清
  const edges = [edge(N_mul, N_add), edge(N_mul, N_2a), edge(N_add, N_2b), edge(N_add, N_1b)];
  P.in(sheetT, t3, { d: 0.25, y: 0 });
  [N_mul, N_add, N_2a, N_2b, N_1b].forEach((n, i) => P.pop(n, t3 + 0.15 + i * 0.16, { s: 1.04, g: 0.4 }));
  edges.forEach((p, i) => arrowIn(p, t3 + 0.3 + i * 0.16, 0.5));
  snd('pop', t3);
  // e9：优先级小梯子（enum Precedence 里 FACTS 点名的六级，自下而上）
  const LADDER = ['OR', 'AND', 'NOT', 'COMPARISON', 'SUM', 'PRODUCT'];
  const rungs = LADDER.map((n, i) => P.rung(st2, 640, 205 + (5 - i) * 54, n, 300, 50));
  const capL = P.chalk(st2, 620, 150, 'enum Precedence · 从低到高 · 共 15 级', 'g');
  css(capL, { fontSize: '28px' });
  const tLad = T('e9', '先算') + 0.1;
  P.in(sheetL, tLad, { d: 0.25, y: 0 });
  rungs.forEach((r, i) => P.pop(r.el, tLad + 0.15 + i * 0.14, { s: 1.03, g: 0.4 }));
  P.in(capL, T('e9', '优先级'), { d: 0.25, y: 0 });
  P.hl(N_mul, T('e9', '先算'));               // 谁先算：* 在上面
  P.hl(N_add, T('e9', '后算'));               // 谁后算：+ 在下面
  snd('blip', T('e9', '先算'));
  const tRungOn = T('e9', '优先级') - 0.1;
  P.on(rungs.map((r) => r.el), tRungOn, null);
  snd('chime', tRungOn);
  // e10：这张表表达不了的那一格
  const missBox = P.box(st2, 1100, 195, 500, 150, 'dash');
  const missLab = P.lab(missBox, 30, 30, '可省略括号的调用', 'acc');
  const missNote = P.lab(missBox, 30, 82, '表里没有', 'plain');
  const missArrow = path(ov2, 'M 1096 270 L 996 270', 'accent', { w: 3, dashed: '9 9' });
  const tMiss = T('e10');
  P.pop(missBox, tMiss, { s: 1.02, g: 0.4 });
  P.pop(missLab, tMiss, { s: 1.02, g: 0.4 });
  arrowIn(missArrow, tMiss + 0.15, 0.5);
  P.pop(missNote, T('e10', '表'), { s: 1.02, g: 0.4 });
  snd('blip', tMiss);
  // e11–e13：两块开关——语句最外层打开并保持，参数里、括号里关上并保持
  const swPlateA = P.plate(st2, 1020, 350, 720, 86, 'paper');
  const swPlateB = P.plate(st2, 1020, 446, 720, 86, 'paper');
  const swA = P.sw(swPlateA, 450, 9, false);
  const swB = P.sw(swPlateB, 450, 9, true);
  const labA = P.lab(swPlateA, 30, 26, '语句最外层', 'plain');
  const labB = P.lab(swPlateB, 30, 26, '参数里、括号里', 'plain');
  const tSw = T('e11', '加');
  P.in(swPlateA, tSw, { d: 0.25, y: 0 });
  P.in(swPlateB, tSw, { d: 0.25, y: 0 });
  P.in(labA, tSw, { d: 0.25, y: 0 });
  P.in(labB, tSw, { d: 0.25, y: 0 });
  snd('pop', tSw);
  const tOpen = T('e12', '打开');
  P.on(swPlateA, T('e12', '语句'), null);     // 整行翻深青：现在讲的是语句最外层
  P.swFlip(swA, tOpen, { d: 0.35 });          // 语句最外层：打开
  snd('tick', tOpen);
  const tShut = T('e13', '关上');
  P.on(swPlateB, T('e13', '参数'), null);     // 整行翻深青：现在进到参数里
  // P.swFlip 读的是建场那一刻的状态，反向拨要自己补间这两块
  fromTo(swB.querySelector('.sw-on'), tShut, { opacity: 1 }, { opacity: 0, duration: 0.35, ease: 'power2.inOut' });
  fromTo(swB.querySelector('.knob'), tShut, { left: '87px' }, { left: '7px', duration: 0.35, ease: 'power3.inOut' });
  snd('tick', tShut);
  const tLadOut = T('e11') + 0.4;
  const tMissOut = T('e12') - 1.0;
  P.out([sheetL, capL], tLadOut, { d: 0.3 });
  P.out(rungs.map((r) => r.el), tLadOut, { d: 0.3 });
  P.out([missBox, missNote, missArrow], tMissOut, { d: 0.3 });
  tl.set(st2, { autoAlpha: 0 }, tGo3 + 1.7);

  // ── 第四站：回到那两行，逐行看空格标记与开关 ──
  const sheet4 = P.plate(st3, 90, 250, 1080, 350, 'paper');
  const rowC = P.tiles(st3, 110, 280, SPEC1, TOK);
  const rowD = P.tiles(st3, 110, 440, SPEC2, TOK);
  P.in(sheet4, t4, { d: 0.25, y: 0 });
  P.in(rowC.tiles, t4, { d: 0.25, y: 0, stagger: 0.05 });
  P.in(rowD.tiles, t4 + 0.1, { d: 0.25, y: 0, stagger: 0.05 });
  snd('pop', t4);
  // e14：第一行「(」前面没有空格
  P.flagHl(rowC, 1, T('e14', '括号'));
  snd('blip', T('e14', '括号'));
  // e15：开关不起作用，括号照旧跟着 print
  P.dim(rowD.el, T('e15') - 0.4, 0.42, 0.4);   // 先讲第一行，第二行退后
  const swPlate4 = P.plate(st3, 1200, 290, 600, 150, 'paper');
  const sw4 = P.sw(swPlate4, 40, 40, false);
  const swLab4 = P.lab(swPlate4, 230, 58, '开关不起作用', 'plain');
  const tSw4 = T('e15', '开关');
  P.in(swPlate4, tSw4, { d: 0.25, y: 0 });
  P.in(swLab4, tSw4, { d: 0.25, y: 0 });
  snd('pop', tSw4);
  const brkCall = P.under(st3, rowC, 366, 0, 1, '一次调用', { cls: 'acc', tcls: 'acc' });
  P.in(brkCall.brk, T('e15', '括号'), { d: 0.25, y: 0 });
  P.in(brkCall.lab, T('e15', '括号') + 0.08, { d: 0.25, y: 0 });
  snd('blip', T('e15', '括号'));
  // e16：第二行「(」前面有空格，开关又是打开的
  P.undim(rowD.el, T('e16'), 0.4);
  P.dim(rowC.el, T('e16'), 0.42, 0.4);
  P.flagHl(rowD, 1, T('e16', '括号'));
  snd('blip', T('e16', '括号'));
  const tSw4On = T('e16', '开关');
  P.swFlip(sw4, tSw4On, { d: 0.35 });
  P.on(swPlate4, tSw4On, null);
  keyed(swLab4).at(tSw4On, { html: '语句最外层' });
  snd('tick', tSw4On);
  // e17：括号就成了参数的开头
  const tArg = T('e17');
  P.out([brkCall.brk, brkCall.lab], tArg, { d: 0.3 });
  const brkArg = P.under(st3, rowD, 522, 1, 7, null, { cls: 'acc' });
  const labArg = P.lab(st3, 430, 548, '参数的开头', 'acc', 'c');
  P.in(brkArg.brk, tArg, { d: 0.25, y: 0 });
  P.in(labArg, tArg + 0.08, { d: 0.25, y: 0 });
  P.on(rowD.tiles.slice(1, 8), tArg, null);   // 参数那一段整块亮起来
  snd('chime', tArg);
  P.erase(st3, s.end - 1.0, 0.9);
  P.home(s);

  // ── 吉祥物：站在内容旁边讲；教鞭只指在讲的那一块下沿外十几像素，不斜穿字 ──
  M.move(T('e1') - 0.9, 430, 955, { d: 0.9 });
  M.pose(T('e1', '统称为') - 0.2, 'present');
  M.point(T('e1', '解析程序') + 0.06, 430, 307);
  M.unpoint(T('e2') - 0.3);
  M.point(T('e3', '切成记号') + 0.1, 288, 560);
  M.unpoint(T('e3', '排成树'));
  M.move(T('e3', '排成树') + 0.1, 1700, 955, { d: 1.5 });
  M.point(T('e3', '执行指令') + 0.12, 1624, 560);
  M.unpoint(tGo1 - 0.15);
  M.move(t2 + 0.05, 900, 955, { d: 1.0 });
  M.point(T('e4', '记号') + 0.08, 1300, 303);
  M.unpoint(T('e6') - 0.2);
  M.point(T('e6', '标记') + 0.3, 1350, 382);
  M.unpoint(T('e7') - 0.4);
  M.move(T('e7') - 0.2, 150, 955, { d: 0.9 });
  M.point(T('e7', '括号') + 0.08, fX, 448);
  M.unpoint(tGo2 - 0.15);
  M.move(t3 + 0.05, 390, 955, { d: 0.9 });
  M.point(t3 + 0.5, cxn(N_mul), 293);
  M.unpoint(T('e9', '先算') - 0.25);
  M.point(T('e9', '先算') + 0.1, cxn(N_mul), 293);
  M.unpoint(T('e9', '优先级') - 1.0);
  M.move(T('e9', '优先级') - 0.9, 950, 955, { d: 0.9 });
  M.point(tRungOn + 0.15, 700, 537);
  M.unpoint(T('e10', '调用') - 0.3);
  M.point(T('e10', '调用') + 0.1, 1140, 357);
  M.unpoint(T('e11') - 0.2);
  M.move(tSw - 0.7, 1250, 955, { d: 0.9 });
  M.pose(T('e11', '加') + 0.1, 'think');
  M.point(tOpen + 0.15, 1580, 440);
  M.point(tShut + 0.12, 1580, 535);
  M.unpoint(tGo3 - 0.2);
  M.move(t4 + 0.05, 250, 955, { d: 0.9 });
  M.pose(T('e14', '括号') - 0.2, 'present');
  M.unpoint(T('e15', '开关') - 0.5);
  M.move(T('e15', '开关') - 0.45, 1250, 955, { d: 0.9 });
  M.point(T('e15', '开关') + 0.15, 1314, 410);
  M.unpoint(T('e16') - 0.3);
  M.move(T('e16') - 0.2, 250, 955, { d: 0.9 });
  M.point(T('e16', '括号') + 0.1, flagCx(rowD, 1), 528);
  M.unpoint(T('e16', '开关') - 1.05);
  M.move(T('e16', '开关') - 0.9, 1250, 955, { d: 0.9 });
  M.point(T('e16', '开关') + 0.15, 1314, 410);
  M.unpoint(T('e17') - 0.3);
  M.move(T('e17') - 0.25, 900, 955, { d: 0.8 });   // 站到板面中段，别挡住左边那个标签
  M.point(tArg + 0.5, 530, 606);
  M.pose(tArg + 0.5, 'cheer', { d: 0.3 });
});
