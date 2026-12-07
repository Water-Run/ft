// 结尾章（第 9 稿）：一站，两句话。
// i1 回到开头那两行：print(2 + 1) * 2 与 print (2 + 1) * 2，差别只在那个橙色空格格。
//   说到「括号省掉了」时两行各自用括线标出那个左括号属于谁——上面一行「属于 print」，下面一行「参数的开头」（留足读的时间）；
//   说到「解析程序就得靠空格」时下面一行点亮、空格格下面挂「空格标记」，说到「空格」时空格标记翻成深青，说到「分辨它属于谁」时上面一行点亮。
// i2 收束：两块牌子——左边「语法省下的」（print "Hello"，括号的位置空着），右边「解析程序补上的」（空格标记、开关）；
//   讲到「语法省下的」时左板翻成深青，讲到「解析程序补回来」时右板翻成深青。
// 事实依据：research/FACTS.md 第 9 稿 i1–i2；运行输出逐字取自 research/lab/out_05_call.txt 的 c4、c3；
//   空格标记与开关的出处：cs/Lexer.cs:22（AfterSpace）、cs/Parser.cs:353（callStatementAllowed）。
// 节奏：每一步都是一块成片的东西换状态（成组出现、整块翻色、整组收起、板擦），不做一闪而过的翻色。
scene('end', ({ root, s }) => {
  const N = 1;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });

  // ══ 开头那两行 ══
  const A = P.strip(st0, 110, 226, ['print', 0, '(2 + 1)', 0, '* 2', 1], { th: 92, fs: 50, gap: 4, tp: 4 });
  A.gaps.forEach((g) => { g.style.display = 'none'; });
  const B = P.strip(st0, 110, 420, ['print', 0, '(2 + 1) * 2', 1], { th: 92, fs: 50, gap: 20 });
  const G = B.gaps[0];
  const gapX = B.el.offsetLeft + G.offsetLeft + G.offsetWidth / 2;
  // i1：空格标记，和两行里那个左括号各自的归属（括线画在代码条上方）
  const gapLab = P.tag(st0, gapX, 520, '空格标记');
  gapLab.style.left = (gapX - gapLab.offsetWidth / 2) + 'px';
  const spanA = A.toks[1].offsetLeft + A.toks[1].offsetWidth - A.toks[0].offsetLeft;
  const brA = P.brk(st0, A.el.offsetLeft + A.toks[0].offsetLeft, 204, spanA, 'up acc');
  brA.dataset.name = '括线';
  const labA = P.lab(st0, A.el.offsetLeft + A.toks[0].offsetLeft + spanA / 2, 160, '属于 print', 'acc', 'c');
  const brB = P.brk(st0, B.el.offsetLeft + B.toks[1].offsetLeft, 398, B.toks[1].offsetWidth, 'up acc');
  brB.dataset.name = '括线';
  const labB = P.lab(st0, B.el.offsetLeft + B.toks[1].offsetLeft + B.toks[1].offsetWidth / 2, 354, '参数的开头', 'acc', 'c');

  // ══ i2：两块牌子 ══
  const PL = P.plate(st0, 110, 196, 780, 290, 'paper');          // 语法省下的
  const plT = P.lab(PL, 40, 28, '语法省下的', 'plain');
  css(plT, { fontSize: '40px' });
  const code = P.strip(PL, 40, 104, ['print', 0, '(', 0, '"Hello"', 0, ')', 0], { th: 120, fs: 68, gap: 0 });
  code.gaps.forEach((g) => { g.style.display = 'none'; });
  code.toks[1].style.opacity = '0'; code.toks[3].style.opacity = '0';     // 括号不写：位置空着
  code.el.style.setProperty('--k', '0');                                   // 牌子翻成深青时，代码条保持浅色
  const ghost = [1, 3].map((i) => P.box(PL, code.el.offsetLeft + code.toks[i].offsetLeft + code.toks[i].offsetWidth / 2 - 24, 114, 48, 100, 'acc'));
  const PR = P.plate(st0, 1030, 196, 780, 290, 'paper');         // 解析程序补上的
  const prT = P.lab(PR, 40, 28, '解析程序补上的', 'plain');
  css(prT, { fontSize: '40px' });
  const flag = P.tag(PR, 40, 104, '空格标记');
  css(flag, { fontSize: '36px' });
  const sw = P.sw(PR, 40, 188, true);
  const swLab = P.lab(PR, 220, 206, '开关', 'plain');
  css(swLab, { fontSize: '40px' });
  const arrow = P.harrow(st0, 902, 336, 96, 'acc');

  // ── 时刻 ──
  const tIn = s.start + 0.95;                    // 镜头停稳，两行代码进场
  const tPar = T('i1', '括') - 0.1;              // 「括号省掉了」：两条括线与标签
  const tFlag = T('i1', '解') - 0.1;             // 「解析程序就得靠空格」：下面一行点亮，空格标记
  const tGap = T('i1', '空') - 0.05;             // 「空格」：空格格再放大一下，空格标记翻成深青
  const tWho = T('i1', '分') - 0.1;              // 「分辨它属于谁」：上面一行点亮
  const tSum = T('i2') - 0.6;                    // i2：黑板收干净（i1 说完后 0.1 秒起步）
  const tPl = T('i2') - 0.1;                     // 两块牌子（等上一句的标签收干净再摆）
  const tLeft = T('i2', '省') - 0.1;             // 「语法省下的」
  const tRight = T('i2', '解') - 0.1;            // 「解析程序补回来」

  P.in([A.el, B.el], tIn); snd('pop', tIn);
  // 括线与标签在「括号省掉了」时上屏，留足读的时间；讲到「分辨它属于谁」时上面一行点亮
  P.pop(brA, tPar + 0.3, { s: 1.04, g: 0.4 }); P.pop(labA, tPar + 0.38, { s: 1.04, g: 0.4 });
  P.pop(brB, tPar + 0.56, { s: 1.04, g: 0.4 }); P.pop(labB, tPar + 0.64, { s: 1.04, g: 0.4 });
  P.on(B.el, tFlag, null); snd('blip', tFlag);
  P.pop(gapLab, tFlag + 0.12, { s: 1.08 });
  tl.fromTo(G, { scale: 1 }, { scale: 1.5, duration: 0.3, ease: 'back.out(2.5)', immediateRender: false }, tGap);
  tl.to(G, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, tGap + 0.9);
  P.on(gapLab, tGap, null); snd('blip', tGap);
  P.on(A.el, tWho, null); snd('chime', tWho);

  P.out([A.el, B.el, gapLab, brA, labA, brB, labB], tSum, { stagger: 0.03, d: 0.22 });
  snd('whoosh', tSum, 0.5);
  P.in([PL, PR], tPl, { stagger: 0.15 }); snd('pop', tPl);
  show(arrow, tPl + 0.45, { d: 0.25, y: 0 });
  P.on(PL, tLeft, null); snd('blip', tLeft);
  P.on(PR, tRight, null); snd('chime', tRight);

  P.erase(st0, s.end - 1.4, 0.9);
  P.home(s);

  // ══ 吉祥物：先摊手讲这两行，再指空格标记；最后站在两块牌子中间，左边指一下、右边指一下 ══
  M.move(tIn - 0.1, 900, 955, { d: 0.85 });
  M.pose(tPar + 0.1, 'present', { d: 0.3 });       // 「括号省掉了」：摊手讲这两行
  M.point(tFlag, gapX + 96, 546);                  // 「靠空格」：指空格标记
  M.unpoint(tWho - 0.3);
  M.pose(tWho + 0.15, 'present', { d: 0.3 });
  M.move(tSum, 960, 955, { d: 0.8 });
  M.point(tLeft + 0.1, 640, 500);
  M.point(tRight + 0.1, 1280, 500);
});
