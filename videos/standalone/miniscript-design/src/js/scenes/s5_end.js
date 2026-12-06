// 结尾章（第 8 稿）：一站，三句话。
// i1 回到开头那两行：print(2 + 1) * 2 先打印 3 再报错，print (2 + 1) * 2 打印 6；两行一起点亮，差别只在那个橙色空格格，旁边一块问号牌。
// i2 回答：两块输出板先收走，只留两行代码，两行各自用括线标出那个左括号属于谁——上面一行「属于 print」，下面一行「参数的开头」（先上屏，留足读的时间）；
//   讲到「解析程序要靠空格」时下面一行点亮、空格格下面挂「空格标记」，讲到「空格」时空格标记翻成深青，讲到「分辨它属于谁」时上面一行点亮。
// i3 收束：两块牌子——左边「语法省下的」（print "Hello"，括号的位置空着），右边「解析程序补上的」（空格标记、开关）。
// 事实依据：research/FACTS.md 第 8 稿 i1–i3；运行输出逐字取自 research/lab/out_05_call.txt 的 c4、c3；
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

  // ══ 开头那两行，和它们各自的真实输出 ══
  const A = P.strip(st0, 110, 226, ['print', 0, '(2 + 1)', 0, '* 2', 1], { th: 92, fs: 50, gap: 4, tp: 4 });
  A.gaps.forEach((g) => { g.style.display = 'none'; });
  const B = P.strip(st0, 110, 420, ['print', 0, '(2 + 1) * 2', 1], { th: 92, fs: 50, gap: 20 });
  const G = B.gaps[0];
  const gapX = B.el.offsetLeft + G.offsetLeft + G.offsetWidth / 2;
  const TA = P.term(st0, 860, 210, [
    { t: '3', cls: 'big' },
    { t: "Runtime Error: Uncaught Type error: can't apply", cls: 'err' },
    { t: "'*' to null and number [c4.ms line 1]", cls: 'err' },
  ], { fs: 24 });
  const TB = P.term(st0, 860, 420, [{ t: '6', cls: 'big' }], { fs: 26 });
  for (const r of [...TA.rows, ...TB.rows]) vanish(r, 0);
  // 问号牌：一个空格，凭什么改变程序的意思
  const q = P.plate(st0, 1200, 420, 420, 120, 'paper');
  const qLab = P.lab(q, 210, 34, '?', 'plain', 'c');
  css(qLab, { fontSize: '56px', fontFamily: 'var(--mono)', fontWeight: '800' });
  // i2：空格标记，和两行里那个左括号各自的归属（括线画在代码条上方）
  const gapLab = P.tag(st0, gapX, 520, '空格标记');
  gapLab.style.left = (gapX - gapLab.offsetWidth / 2) + 'px';
  const spanA = A.toks[1].offsetLeft + A.toks[1].offsetWidth - A.toks[0].offsetLeft;
  const brA = P.brk(st0, A.el.offsetLeft + A.toks[0].offsetLeft, 204, spanA, 'up acc');
  brA.dataset.name = '括线';
  const labA = P.lab(st0, A.el.offsetLeft + A.toks[0].offsetLeft + spanA / 2, 160, '属于 print', 'acc', 'c');
  const brB = P.brk(st0, B.el.offsetLeft + B.toks[1].offsetLeft, 398, B.toks[1].offsetWidth, 'up acc');
  brB.dataset.name = '括线';
  const labB = P.lab(st0, B.el.offsetLeft + B.toks[1].offsetLeft + B.toks[1].offsetWidth / 2, 354, '参数的开头', 'acc', 'c');

  // ══ i3：两块牌子 ══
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
  const tOut = tIn + 0.45;                       // 两个输出板
  const tSp = T('i1', '空');                     // 「一个空格」：空格格放大一下，两行一起点亮
  const tQ = T('i1', '凭') - 0.1;                // 「凭什么」：问号牌
  const t2 = T('i2') - 0.15;                     // i2：问号牌收起
  const tPar = T('i2', '括') - 0.1;              // 「括号省掉以后」：两块输出板收走，只留两行代码
  const tFlag = T('i2', '解') - 0.1;             // 「解析程序要靠空格」：下面一行点亮，空格标记
  const tGap = T('i2', '空') - 0.05;             // 「空格」：空格格再放大一下，空格标记翻成深青
  const tWho = T('i2', '分') - 0.1;              // 「分辨它属于谁」：上面一行点亮，两条括线
  const tSum = T('i3') - 0.3;                    // i3：黑板收干净
  const tPl = T('i3') + 0.12;                    // 两块牌子（等上一句的标签收干净再摆）
  const tLeft = T('i3', '取') - 0.1;             // 「语法能省到哪一步」
  const tRight = T('i3', '愿') - 0.1;            // 「解析程序愿意替人分辨多少」

  P.in([A.el, B.el], tIn); snd('pop', tIn);
  show(TA.el, tOut, { d: 0.25, y: 0 }); show(TB.el, tOut + 0.08, { d: 0.25, y: 0 }); snd('pop', tOut);
  appear(TA.rows[0], tOut + 0.3); appear(TA.rows[1], tOut + 0.36); appear(TA.rows[2], tOut + 0.42);
  appear(TB.rows[0], tOut + 0.4);
  tl.fromTo(G, { scale: 1 }, { scale: 1.5, duration: 0.3, ease: 'back.out(2.5)', immediateRender: false }, tSp);
  tl.to(G, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, tSp + 0.9);
  snd('blip', tSp);
  P.on([A.el, B.el], tSp, t2); snd('blip', tSp + 0.1);
  show(q, tQ, { d: 0.25, y: 0 }); snd('pop', tQ);

  hide(q, t2 - 0.1, { y: 0, d: 0.2 }); snd('pop', t2 - 0.1);
  P.out([TA.el, TB.el], tPar, { stagger: 0.06, d: 0.25 }); snd('whoosh', tPar, 0.35);
  // 括线与标签在输出板收走后就上屏（「括号省掉以后」），留足读的时间；讲到「分辨它属于谁」时上面一行点亮
  P.pop(brA, tPar + 0.3, { s: 1.04, g: 0.4 }); P.pop(labA, tPar + 0.38, { s: 1.04, g: 0.4 });
  P.pop(brB, tPar + 0.56, { s: 1.04, g: 0.4 }); P.pop(labB, tPar + 0.64, { s: 1.04, g: 0.4 });
  P.on(B.el, tFlag, null); snd('blip', tFlag);
  P.pop(gapLab, tFlag + 0.12, { s: 1.08 });
  tl.fromTo(G, { scale: 1 }, { scale: 1.5, duration: 0.3, ease: 'back.out(2.5)', immediateRender: false }, tGap);
  tl.to(G, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, tGap + 0.9);
  P.on(gapLab, tGap, null); snd('blip', tGap);
  P.on(A.el, tWho, null); snd('chime', tWho);

  P.out([A.el, B.el, TA.el, TB.el, gapLab, brA, labA, brB, labB], tSum, { stagger: 0.03, d: 0.22 });
  snd('whoosh', tSum, 0.5);
  P.in([PL, PR], tPl, { stagger: 0.15 }); snd('pop', tPl);
  show(arrow, tPl + 0.45, { d: 0.25, y: 0 });
  P.on(PL, tLeft, null); snd('blip', tLeft);
  P.on(PR, tRight, null); snd('chime', tRight);

  P.erase(st0, s.end - 1.4, 0.9);
  P.home(s);

  // ══ 吉祥物：指那个空格，再指空格标记；最后站在两块牌子中间，左边指一下、右边指一下 ══
  M.move(tIn - 0.1, 900, 955, { d: 0.85 });
  M.point(T('i1', '空') + 0.3, gapX, 524);
  M.emote(T('i1', '凭') + 0.1, 'q', { hold: 1.3 });
  M.point(tFlag, gapX + 96, 546);
  M.unpoint(tWho - 0.3);
  M.pose(tWho + 0.15, 'present', { d: 0.3 });
  M.move(tSum, 960, 955, { d: 0.8 });
  M.point(tLeft + 0.1, 640, 500);
  M.point(tRight + 0.1, 1280, 500);
});
