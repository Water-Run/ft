// 结尾章：回到开头那两行代码与各自的真实输出；三条拿定了的主意各指到一段真实代码；
// 解析程序那一侧多出来的两样东西——词法分析带的空格标记、解析器里的开关；最后落回那个空格。
// 事实出处：research/FACTS.md「### end」三条（i2–i5、i6–i9、i10–i11）；
// 回显 research/lab/out_05_call.txt 的 c4、c3、a1、b2，research/lab/out_06_syntax.txt 的 e1、g1、h1；
// 源码 cs/Lexer.cs:22（AfterSpace）、cs/Parser.cs:344（callStatementAllowed；行号按 v2.0.0 标签，FACTS 记的 353 是 main 分支的行号）。
// 动作按 out/w/REWORK.md：每一步都是一组对象同时换状态（整组热着进场、整组翻成深青、整块板出现或收起、镜头换站），
// 相邻两步之间不超过 2.2 秒。
scene('end', ({ root, s }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  const IN = { d: 0.25, y: 0 };                        // 出现：快起慢收
  const OUT = { d: 0.25, y: 0, ease: 'power3.out' };   // 收起：同样快起慢收
  const flashOn = (e, t0, t1) => {
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: 0.3, ease: 'power2.out' });
  };
  // 空格上的高亮框：画在空格格里面。共享样式里 .strip .hl 会盖掉 .gap .hl，橙色框套在橙色空格上等于没有，所以自己画一个青框。
  const gapRing = (strip) => {
    const e = h('i', '', strip.gaps[0]);
    css(e, { position: 'absolute', left: '-9px', right: '-9px', top: '-9px', bottom: '-9px', border: '5px solid var(--teal)', borderRadius: '13px', opacity: '0', pointerEvents: 'none' });
    e.dataset.name = '空格上的高亮';
    return e;
  };

  // ═══ 第一站：开头那两行代码与各自的输出；主意 1、主意 2 ═══
  // c4：print 与 ( 之间不留空格 → 打印 3，然后报错；c3：留一个空格 → 6
  const L1 = P.strip(board, 140, 200, ['print', 0, '(2 + 1) * 2', 0], { th: 124, fs: 54 });
  const L2 = P.strip(board, 140, 340, ['print', 0, '(2 + 1) * 2', 1], { th: 124, fs: 54 });
  const O1 = P.term(board, 800, 190, [{ t: '3', cls: 'big' }, { t: 'Runtime Error: Uncaught Type error:' }, { t: "can't apply '*' to null and number" }], { fs: 30, cls: 'slim' });
  const O2 = P.term(board, 800, 370, [{ t: '6', cls: 'big' }], { fs: 30, cls: 'slim' });
  px(O2.el, 800, 370, O1.el.offsetWidth);
  // 与开场章一致：上面一行真的没有空格（空格格整块不画，记号之间只留 6px），两行唯一的差别就是那个橙色空格格
  L1.gaps[0].style.display = 'none';
  css(L1.el, { gap: '6px' }); css(L2.el, { gap: '6px' });
  O1.el.dataset.name = '终端 3 与报错';
  O2.el.dataset.name = '终端 6';
  // 主意 1：调用是整条语句时不写括号（回显 a1）；主意 2：块用关键字开头、关键字结尾（回显 e1）
  const C1 = P.tile(board, 140, 505, 540, 200, esc('print "Hello"'), { fs: 60, name: '代码 print "Hello"' });
  const OUT_A = P.term(board, 140, 735, [{ t: 'Hello', cls: 'big' }], { fs: 54, w: 540, cls: 'slim' });
  const E1 = 'x = 7\n[[kw]]if[[/kw]] x > 10 [[kw]]then[[/kw]]\n    print "big"\n[[kw]]else if[[/kw]] x > 5 [[kw]]then[[/kw]]\n    print "medium"\n[[kw]]else[[/kw]]\n    print "small"\n[[kw]]end if[[/kw]]';
  const C2 = P.code(board, 720, 505, E1, { fs: 38, cls: 'tight' });
  const OUT_B = P.term(board, 1250, 505, [{ t: 'medium', cls: 'big' }], { fs: 54, w: 400, cls: 'slim' });
  OUT_A.el.dataset.name = '终端 Hello';
  OUT_B.el.dataset.name = '终端 medium';

  // 整屏的纸在 s.start 后刷进来再刷走（config.js 的 chrome）：两行代码先摆在纸下面，纸收走时露出来
  const tIn = s.start + 0.45;
  show(L1.el, tIn, { d: 0.2, y: 0 }); show(L2.el, tIn, { d: 0.2, y: 0 });
  const tHot = s.start + 0.7, tCool = Tend('i1') + 0.19;      // 两行代码热着等纸收走；i1 说完退回浅色
  P.on([L1.el, L2.el], tHot, tCool);
  const tO1 = tCool - 0.85, tO2 = tCool - 0.6;
  show(O1.el, tO1, IN); show(O2.el, tO2, IN);
  sfx('blip', tO1, { g: 0.6, p: 0.3 }); sfx('chime', tO2, { g: 0.6, p: 0.3 }); sfx('tick', tCool, { g: 0.5 });
  flashOn(gapRing(L2), tCool - 0.4, tCool + 0.2);                 // 只差一个空格

  const tC1 = T('i2') - 0.06;                                 // 容易：主意 1 热着进场
  P.hot(C1, tC1); sfx('pop', tC1, { g: 0.6, p: -0.3 });
  const tC2 = T('i2', '几条') - 0.15;                         // 几条拿定了的主意：主意 2 热着进场
  P.hot(C2, tC2); sfx('pop', tC2, { g: 0.6, p: 0.2 });
  const tC1on = T('i3', '调用') - 0.2, tC2on = T('i4') + 0.1; // i3：主意 1 亮；i4：换主意 2 亮
  P.on(C1, tC1on, tC2on); sfx('tick', tC1on, { g: 0.5, p: -0.3 });
  const tHello = T('i3', '不写括号') - 0.05;                  // 不写括号：输出 Hello
  show(OUT_A.el, tHello, IN); sfx('chime', tHello, { g: 0.6, p: -0.3 });
  P.on(C2, tC2on, null); sfx('tick', tC2on, { g: 0.5, p: 0.2 });
  const tMed = T('i4', '开头') + 0.25;                        // 开头：这段代码的输出 medium（留够读的时间）
  show(OUT_B.el, tMed, IN); sfx('chime', tMed, { g: 0.6, p: 0.2 });

  // 镜头：两站之间各走一次，全程 z = 1
  const tMove1 = Tend('i4') + 0.1, tMove2 = T('i7', '挪到') - 0.11;
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[tMove1, { x: 2880 }, 1.0], [tMove2, { x: 4800 }, 1.0]]);

  // ═══ 第二站：主意 3（函数和数据是同一种写法，也没有类）；解析程序的四步工作 ═══
  const X2 = 1920;
  const PAPER = P.paper(board, X2 + 120, 190, 1032, 750);
  const G1 = 'point = {"x": 3, "y": 4}\npoint.magnitude = [[kw]]function[[/kw]]\n    return sqrt(self.x ^ 2 + self.y ^ 2)\n[[kw]]end function[[/kw]]\n\nprint point.x\nprint point.magnitude';
  const H1 = 'Shape = {"sides": 0, "color": "blue"}\nShape.degrees = [[kw]]function[[/kw]]()\n    return 180 * (self.sides - 2)\n[[kw]]end function[[/kw]]';
  const C3 = P.code(board, X2 + 150, 222, G1, { fs: 38, cls: 'tight' });
  const C4 = P.code(board, X2 + 150, 677, H1, { fs: 38, cls: 'tight' });
  const OUT_C = P.term(board, X2 + 1180, 222, [{ t: '3', cls: 'big' }, { t: '5', cls: 'big' }], { fs: 38, w: 400, cls: 'slim' });
  OUT_C.el.dataset.name = '终端 3 与 5';
  const STEPS = ['切成记号', '排成树', '编成指令', '执行指令'].map((n, i) => P.step(board, X2 + 1180, 430 + i * 132, 620, 108, n));

  const tS2 = tMove1 + 1.05;                                  // 镜头到站：纸与主意 3 一起进来
  show(PAPER, tS2, IN); P.hot(C3, tS2); sfx('pop', tS2, { g: 0.6, p: -0.2 });
  const tTerm = tS2 + 0.8;                                    // 同一种写法：两种读法各自的输出
  show(OUT_C.el, tTerm, IN); sfx('blip', tTerm, { g: 0.6, p: 0.3 });
  const tH1 = T('i5', '也') - 0.1;                            // 也没有类
  P.hot(C4, tH1); sfx('pop', tH1, { g: 0.6, p: -0.2 });
  const tLit = T('i6') + 0.1;                                 // i5 说完，两段代码一起亮着收尾
  P.on([C3, C4], tLit, null); sfx('tick', tLit, { g: 0.5 });
  const tSt1 = T('i6', '解析程序') - 0.06, tSt2 = T('i6', '工作') - 0.02;   // 解析程序的工作：四步分两组热着进场
  P.hot(STEPS.slice(0, 2), tSt1); P.hot(STEPS.slice(2), tSt2);
  sfx('pop', tSt1, { g: 0.6, p: 0.3 }); sfx('pop', tSt2, { g: 0.6, p: 0.3 });
  const tSt3 = T('i7') + 0.1, tSt4 = T('i7', '写代码') + 0.33;             // 工作没有变少：四步从上到下亮一遍
  P.on(STEPS.slice(0, 2), tSt3, tSt4); P.on(STEPS.slice(2), tSt4, null);
  sfx('tick', tSt3, { g: 0.5, p: 0.3 }); sfx('tick', tSt4, { g: 0.5, p: 0.3 });

  // ═══ 第三站：解析程序那一侧——词法分析多带一个空格标记，解析器多一个开关 ═══
  const X3 = 3840;
  const plateA = P.plate(board, X3 + 120, 380, 800, 540);
  const plateB = P.plate(board, X3 + 1000, 380, 800, 540);
  const titleOf = (plate, text) => {
    const e = h('div', '', plate, esc(text)); e.dataset.name = '标题 ' + text;
    css(e, { position: 'absolute', left: '40px', top: '24px', fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '56px', lineHeight: 1.15, color: 'var(--on-ink)', whiteSpace: 'nowrap' });
    return e;
  };
  titleOf(plateA, '词法分析'); titleOf(plateB, '解析器');
  // 空格标记：f - 5 的三个记号各带一个「前面有没有空格」的标记（回显 b2；第 05 章的写法）
  const ROW = P.tiles(plateA, 0, 110, ['f', 0, '-', 1, '5', 1], { th: 180, fs: 84 });
  px(ROW.el, (800 - ROW.el.offsetWidth) / 2, 110);
  const legP = P.plate(plateA, 40, 304, 720, 120, 'paper');
  const leg = P.legend(legP, 0, 0);
  css(leg, { position: 'absolute', left: '0', right: '0', top: '38px', justifyContent: 'center', fontSize: '34px' });
  // 源码里的位置与名字
  const srcTag = (plate, x, y, file, name) => {
    const tag = P.tag(plate, x, y, file, 'mono'); css(tag, { fontSize: '34px' });
    const chip = h('span', 'chip', plate, esc(name)); chip.dataset.name = '名字 ' + name;
    css(chip, { position: 'absolute', left: x + 'px', top: (y + 1) + 'px', fontSize: '38px' });
    return { tag, chip };
  };
  const srcA = srcTag(plateA, 40, 450, 'cs/Lexer.cs:22', 'AfterSpace');
  css(srcA.chip, { left: (40 + srcA.tag.offsetWidth + 22) + 'px' });
  const srcB = srcTag(plateB, 40, 360, 'cs/Parser.cs:344', 'callStatementAllowed');
  css(srcB.chip, { top: '435px' });
  // 开关：只对语句最外层的表达式打开（第 06 章的那个开关，放大）
  const SWW = 520, SWH = 220;
  const sw = h('div', 'sw', plateB); px(sw, (800 - SWW) / 2, 110, SWW, SWH); css(sw, { borderRadius: (SWH / 2) + 'px' });
  const swFace = h('i', 'sw-on', sw); css(swFace, { borderRadius: (SWH / 2) + 'px', opacity: '0' });
  const swKnob = h('i', 'knob', sw); css(swKnob, { top: '16px', left: '16px', width: (SWH - 32) + 'px', height: (SWH - 32) + 'px' });
  sw.dataset.name = '开关';
  // 最后落回开头那两行代码
  const L1b = P.strip(board, X3 + 120, 196, ['print', 0, '(2 + 1) * 2', 0], { th: 150, fs: 64 });
  const L2b = P.strip(board, X3 + 890, 196, ['print', 0, '(2 + 1) * 2', 1], { th: 150, fs: 64 });
  L1b.gaps[0].style.display = 'none';
  css(L1b.el, { gap: '6px' }); css(L2b.el, { gap: '6px' });

  const tA = tMove2 + 0.5;                                     // 镜头还在走：词法分析这一块先到，到站时就在场
  show(plateA, tA, IN); sfx('pop', tA, { g: 0.7, p: -0.3 });
  const tB = T('i8') + 0.03;                                  // 挪过去的东西：解析器这一块
  show(plateB, tB, IN); sfx('pop', tB, { g: 0.7, p: 0.3 });
  const tRow = T('i9', '词法分析') - 0.05;                    // 词法分析：记号与空格标记
  show(ROW.el, tRow, IN); sfx('tick', tRow, { g: 0.5, p: -0.3 });
  const tLeg = T('i9', '空格') - 0.05;                        // 空格标记：图例与源码里的名字
  show(legP, tLeg, IN); show(srcA.tag, tLeg, IN); show(srcA.chip, tLeg, IN); sfx('blip', tLeg, { g: 0.6, p: -0.3 });
  const tSw = T('i9', '解析器') - 0.03;                       // 解析器：开关与源码里的名字
  show(sw, tSw, IN); show(srcB.tag, tSw, IN); show(srcB.chip, tSw, IN); sfx('blip', tSw, { g: 0.6, p: 0.3 });
  const tFlip = T('i9', '开关') - 0.04;                       // 开关：拨过去
  fromTo(swFace, tFlip, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
  fromTo(swKnob, tFlip, { left: '16px' }, { left: (SWW - SWH + 16) + 'px', duration: 0.3, ease: 'power3.out' });
  sfx('blip', tFlip, { g: 0.7, p: 0.3 });
  const tL1 = T('i10') - 0.33, tL2 = T('i10', '能省到');      // i10：开头那两行代码回到画面上
  P.hot(L1b.el, tL1); P.hot(L2b.el, tL2); sfx('pop', tL1, { g: 0.6, p: -0.3 }); sfx('pop', tL2, { g: 0.6, p: 0.3 });
  const tLit3 = T('i11') + 0.15;                              // 取决于解析程序：两行一起亮
  P.on([L1b.el, L2b.el], tLit3, null); sfx('tick', tLit3, { g: 0.5 });
  const tHide = T('i11', '分辨') - 0.08;                      // 分辨多少东西：细节收起，只留两块板的标题与两个名字
  [ROW.el, legP, srcA.tag, sw, srcB.tag].forEach((e) => hide(e, tHide, OUT)); sfx('whoosh', tHide, { g: 0.5 });
  const tRing = T('i11', '多少') - 0.05;                      // 落回那个空格
  flashOn(gapRing(L2b), tRing, null); sfx('chime', tRing, { g: 0.5, p: -0.2 });
});
