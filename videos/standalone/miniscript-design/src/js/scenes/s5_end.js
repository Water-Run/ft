// 结尾章（第三轮重做 r3）：两站。
// 第一站（i1–i3）：回到开头那两行——上面一行 print(2 + 1) * 2 先打印 3 再报错，下面一行 print (2 + 1) * 2 打印 6；
//                   两行唯一的差别（多出的那个空格）用橙色空格格标出；接着把「调用本身就是整条语句时，不写括号」
//                   写成黑板上的一张规则卡。
// 第二站（i4–i9）：左边「写代码的人」、右边「写解析器的人」，中间一块「分辨括号属于谁」的活儿——
//                   i4 它还在左边；i5–i6 整块从左边挪到右边；i7 词法分析带的空格标记与解析器里的开关各亮一次；
//                   i8–i9 用粉笔在黑板上写下收束的一句。
// 事实依据：research/FACTS.md 第 7 稿的 i1–i9（对应「### end」一节的 i2–i4、i6–i9、i10–i11）；
// 逐字取自回显 research/lab/out_05_call.txt 的 c4（先打印 3 再报错）与 c3（打印 6）；
// 空格标记与开关的出处：cs/Lexer.cs:22（AfterSpace）、cs/Parser.cs:353（callStatementAllowed）。
// 像素静止：每一步都是一块成片的东西换状态（成组出现、整块翻色、整块收起、镜头换站、板擦）；
//          单靠换字太小，量不出来，所以规则卡、两个「人」的牌子、开关与收束句的下划线都是成块的。
scene('end', ({ root, s }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });

  // ── 时刻 ──
  const tIn = s.start + 1.05;                 // 第一站内容进场（镜头 1 秒后停稳）
  const tOut = tIn + 0.60;                    // 两个输出板
  const tLit = tOut + 0.35;                   // 两行代码整组翻成深青
  const tCard = T('i2') + 0.04;               // 规则卡
  const tCardOn = T('i3') - 1.85;             // 规则卡翻成深青
  const tUnlit = T('i3') + 0.05;              // 两行代码退回浅色：注意力交给规则卡
  const tOutHide = T('i3') + 0.15;            // 输出板收起
  const tAll = tOutHide + 2.0;                // 第一站全部收起
  const tGo = T('i4', '解析') - 1.6;          // 换站：镜头在 i4 说到「解析程序」时到位

  // ══ 第一站：开头那两行，和它们各自的真实输出 ══
  // 上面的缺口是虚线的空格格（那里本来没有空格），下面那个是橙色实心的（这里多了一个空格）
  const L1 = P.strip(st0, 140, 178, ['print', 0, '(2 + 1) * 2', 0], { th: 92, fs: 44, gap: 10, gw: 46 });
  const L2 = P.strip(st0, 140, 288, ['print', 0, '(2 + 1) * 2', 1], { th: 92, fs: 44, gap: 10, gw: 46 });
  const colR = 140 + Math.max(L1.el.offsetWidth, L2.el.offsetWidth) + 46;   // 右栏的左缘
  const T1 = P.term(st0, colR, 172, [
    { t: '3', cls: 'big' },
    { t: "Runtime Error: Uncaught Type error: can't apply" },
    { t: "'*' to null and number [c4.ms line 1]", cls: 'err' },
  ], { fs: 23 });
  const T2 = P.term(st0, colR + 770, 278, [{ t: '6', cls: 'big' }], { fs: 26 });
  const spLab = P.lab(st0, 372, 392, '多了一个空格', 'acc');   // 放在空格格的右边：教鞭从左边上来，不压字
  css(spLab, { fontSize: '30px' });
  // 规则卡：一张白纸，上面写这条设计上的决定
  const card = P.plate(st0, colR, 390, Math.min(1010, 1790 - colR), 125, 'paper');
  const cTitle = P.lab(card, 40, 20, '一条设计上的决定', 'plain');
  css(cTitle, { fontSize: '30px' });
  const cRule = P.lab(card, 40, 68, '调用本身就是整条语句时，不写括号', 'plain');
  css(cRule, { fontSize: '42px' });

  P.hot([L1.el, L2.el], tIn, { d: 0.2, hold: 0.3 }); snd('pop', tIn);
  P.hot([T1.el, T2.el], tOut, { d: 0.2, hold: 0.3 }); snd('pop', tOut);
  P.on([L1.el, L2.el], tLit, tUnlit); snd('blip', tLit);
  P.pop(spLab, tLit + 0.1, { s: 1.05 });
  show(card, tCard, { d: 0.25, y: 0 }); snd('pop', tCard);
  P.on(card, tCardOn, null); snd('blip', tCardOn);
  hide(T1.el, tOutHide, { y: 0, d: 0.15 }); hide(T2.el, tOutHide + 0.05, { y: 0, d: 0.15 });
  snd('whoosh', tOutHide, 0.5);
  hide(L1.el, tAll, { y: 0, d: 0.15 }); hide(L2.el, tAll + 0.05, { y: 0, d: 0.15 });
  hide(spLab, tAll + 0.1, { y: 0, d: 0.15 });
  snd('whoosh', tAll, 0.5);

  // ══ 第二站：这份活儿从写代码的人那里挪到写解析器的人那里 ══
  const PL = P.plate(st1, 140, 175, 520, 175, 'paper');            // 左边：写代码的人
  const PR = P.plate(st1, 1340, 175, 440, 175, 'paper');            // 右边：写解析器的人
  const lPL = P.lab(PL, 260, 62, '写代码的人', 'plain', 'c'); css(lPL, { fontSize: '40px' });
  const lPR = P.lab(PR, 220, 62, '写解析器的人', 'plain', 'c'); css(lPR, { fontSize: '40px' });
  const JOB = P.plate(st1, 150, 385, 440, 110, 'paper');           // 「分辨括号属于谁」这块活儿
  const lJob = P.lab(JOB, 220, 32, '分辨括号属于谁', 'plain', 'c'); css(lJob, { fontSize: '40px' });

  // i7 的两样东西：词法分析多带的空格标记、解析器多出来的开关
  const lexLab = P.lab(st1, 300, 180, '词法分析', 'plain'); css(lexLab, { fontSize: '30px' });
  const ROW = P.tiles(st1, 300, 220, ['print', 0, '(', 1], { th: 100, fs: 46 });
  const flagLab = P.lab(st1, 440, 330, '前面有空格', 'plain'); css(flagLab, { fontSize: '26px' });
  const parLab = P.lab(st1, 760, 180, '解析器', 'plain'); css(parLab, { fontSize: '30px' });
  const SWW = 420, SWH = 160;                                      // 放大的开关（第 03 章那个）
  const sw = h('div', 'sw', st1); px(sw, 760, 220, SWW, SWH); css(sw, { borderRadius: (SWH / 2) + 'px' });
  const swFace = h('i', 'sw-on', sw); css(swFace, { borderRadius: (SWH / 2) + 'px', opacity: '0' });
  const swKnob = h('i', 'knob', sw); css(swKnob, { top: '20px', left: '20px', width: (SWH - 40) + 'px', height: (SWH - 40) + 'px' });
  sw.dataset.name = '开关';

  // 收束的一句：粉笔写在黑板上
  const cA = P.chalk(st1, 520, 175, '语法能省到哪一步，'); css(cA, { fontSize: '72px' });
  const cB = P.chalk(st1, 520, 265, '取决于解析程序愿意'); css(cB, { fontSize: '72px' });
  const cC = P.chalk(st1, 520, 355, '替人分辨多少东西'); css(cC, { fontSize: '72px' });
  const under = h('div', '', st1); px(under, 520, 455, 840, 52);
  css(under, { position: 'absolute', background: '#eef3e6', borderRadius: '20px', transform: 'rotate(-0.4deg)' });
  under.dataset.name = '粉笔下划线';

  const tPlates = tGo + 1.7;                    // 镜头到站，两个人的牌子进场
  const tJob = tPlates + 0.6;                   // 活儿出现在左边
  const tJobOn = tJob + 1.3;                    // 活儿翻成深青：动身
  const tFly = tJobOn + 0.5;                    // 起飞
  const tLeft = T('i5', '从') + 0.2;            // 左边的牌子翻回白纸：活儿交出去了
  const tRight = T('i6', '挪') + 0.15;           // 右边的牌子翻成深青：活儿到了这边
  const tHideL = tRight + 1.7;                  // 左边的牌子收起
  const tHideJob = tHideL + 1.2;                // 活儿那块收起
  const tTwo = tHideJob + 0.15;                 // 空格标记与开关
  const tSw = tTwo + 1.4;                       // 开关拨过去
  const tRow = tSw + 1.1;                       // 带空格标记的那张记号牌亮起
  const tHideR = tRow + 0.7;                    // 右边的牌子收起
  const tHideTwo = tHideR + 0.3;                // 两样东西收起
  const tChalk = T('i8');                       // 粉笔字
  const tChalkO = T('i9') - 0.08;               // 收束句转成橙色
  const tUnder = T('i9', '愿意') + 0.1;         // 粉笔下划线

  show(PL, tPlates, { d: 0.2, y: 0 }); show(PR, tPlates, { d: 0.2, y: 0 });
  snd('pop', tPlates);
  P.on(PL, tPlates, tLeft);                     // 左边这块先是深青：活儿现在在这边
  show(JOB, tJob, { d: 0.2, y: 0 }); snd('pop', tJob);
  P.on(JOB, tJobOn, null); snd('blip', tJobOn);
  fromTo(JOB, tFly, { x: 0 }, { x: 1170, duration: (tRight - 0.1) - tFly, ease: 'power2.inOut' });
  snd('whoosh', tFly, 0.5);
  snd('blip', tLeft);                           // 左边翻回白纸（活儿交出去了）
  P.on(PR, tRight, null); snd('pop', tRight);   // 右边翻成深青
  hide(PL, tHideL, { y: 0, d: 0.15 }); snd('whoosh', tHideL, 0.5);
  hide(JOB, tHideJob, { y: 0, d: 0.15 }); snd('whoosh', tHideJob, 0.5);

  P.hot([ROW.el, sw], tTwo, { d: 0.2, hold: 0.3 }); snd('pop', tTwo);
  show(lexLab, tTwo, { y: 0, d: 0.2 }); show(parLab, tTwo, { y: 0, d: 0.2 });
  show(flagLab, tTwo + 0.1, { y: 0, d: 0.2 });
  fromTo(swFace, tSw, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.inOut' });
  fromTo(swKnob, tSw, { left: '20px' }, { left: (SWW - SWH + 20) + 'px', duration: 0.3, ease: 'power3.inOut' });
  snd('tick', tSw);
  P.on(ROW.tiles[1], tRow, null); snd('blip', tRow);   // 带空格标记的那张记号牌亮起
  hide(PR, tHideR, { y: 0, d: 0.15 }); snd('whoosh', tHideR, 0.5);
  hide(ROW.el, tHideTwo, { y: 0, d: 0.15 }); hide(sw, tHideTwo + 0.05, { y: 0, d: 0.15 });
  hide(lexLab, tHideTwo, { y: 0, d: 0.15 }); hide(parLab, tHideTwo, { y: 0, d: 0.15 });
  hide(flagLab, tHideTwo + 0.05, { y: 0, d: 0.15 });
  snd('whoosh', tHideTwo, 0.5);

  show(cA, tChalk, { d: 0.25, y: 0 }); snd('chime', tChalk);
  show(cB, tChalk + 0.06, { d: 0.25, y: 0 }); show(cC, tChalk + 0.12, { d: 0.25, y: 0 });
  keyed(cA).at(tChalkO, { cls: 'chalk o' });
  keyed(cB).at(tChalkO, { cls: 'chalk o' });
  keyed(cC).at(tChalkO, { cls: 'chalk o' });
  snd('blip', tChalkO);
  show(under, tUnder, { d: 0.2, y: 0 }); snd('tick', tUnder);

  hide(card, tGo + 0.5, { y: 0, d: 0.15 });   // 规则卡留到镜头开始走才收：i3 说完时它还在屏上
  // 换站：镜头走到第二块黑板
  go(tGo, 1, 1.6);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);
  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ══ 吉祥物：站在代码条下面指那个空格；换站后跟着活儿从左边走到右边 ══
  M.move(tIn - 0.15, 400, 955, { d: 0.9 });
  M.look(tIn + 0.5, 400, 250);
  M.point(tOut + 0.15, 335, 384);
  M.point(tCard + 0.2, 780, 527);
  M.face(tCardOn, 'determined');
  M.pose(tAll - 0.1, 'rest', { d: 0.3 });
  M.unpoint(tGo + 1.85);                          // 换站时先放下教鞭
  M.move(tGo + 1.9, 330, 955, { d: 0.9 });
  M.face(tGo + 2.0, 'normal');
  M.pose(tJob + 0.2, 'think', { d: 0.3 });
  M.point(tJob + 0.3, 380, 508);
  M.unpoint(tFly - 0.1);
  M.move(tFly + 0.2, 1250, 955, { d: (tRight - tFly) * 0.9 });
  M.look(tLeft + 0.1, 380, 250);
  M.point(tRight + 0.2, 1450, 509);
  M.face(tRight + 0.1, 'happy');
  M.unpoint(tRight + 1.2);
  M.move(tTwo + 0.1, 700, 955, { d: 0.9 });
  M.point(tTwo + 0.3, 494, 310);
  M.point(tSw + 0.2, 970, 392);
  M.face(tSw + 0.2, 'determined');
  M.unpoint(tRow + 0.4);
  M.move(tChalk - 0.1, 900, 955, { d: 0.9 });
  M.point(tChalk + 0.25, 700, 519);
  M.face(tChalkO, 'determined');
  M.pose(tUnder + 0.2, 'present', { d: 0.4 });
});
