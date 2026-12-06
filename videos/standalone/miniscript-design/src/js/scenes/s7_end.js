// 结尾章：回到开头那两行代码与各自的真实输出；两条设计决定各一块大板；
// 「工作」从写代码的人那一侧挪到写解析器的人那一侧，在那一侧展开成两样东西：词法分析带的空格标记、解析器里的开关；
// 最后一块结论板：两个名字片（AfterSpace、callStatementAllowed）与官网的标志。
// 事实出处：research/FACTS.md「### end」四条（i2–i4、i5–i7、i8、i9–i10）；
// 回显 research/lab/out_05_call.txt 的 c4、c3、a1 与 research/lab/out_06_syntax.txt 的 e1；
// 源码 cs/Lexer.cs:22（AfterSpace）、cs/Parser.cs:344（callStatementAllowed；行号按 v2.0.0 标签，FACTS 记的 353 是 main 分支的行号）。
// 动作：每一步都是一组对象同时换状态（整组热着进场、整组翻成深青、整块板出现或收起、镜头换站）；
// 每一步同时换状态的面积不少于约 9 万平方像素，相邻两步之间不超过 2.2 秒。
scene('end', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 3840);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  const IN = { d: 0.25, y: 0 };                       // 出现：快起慢收
  const OUT = { d: 0.25, y: 0, ease: 'power3.out' };  // 收起：同样快起慢收

  // ── 板与卡片：跟着 --k 一起翻（浅底 ↔ 深青）──
  const panel = (parent, x, y, w, hh, o = {}) => {
    const e = h('div', '', parent);
    px(e, x, y, w, hh);
    css(e, {
      position: 'absolute', boxSizing: 'border-box', borderRadius: '14px',
      border: '3px solid var(--teal)', boxShadow: 'var(--lift)', padding: (o.pad || 24) + 'px',
      background: o.dark ? 'var(--teal)' : 'color-mix(in srgb, var(--on-bg) calc(var(--k) * 100%), var(--paper))',
      color: o.dark ? '#ffffff' : 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--ink))',
    });
    e.dataset.name = o.name || '板';
    return e;
  };
  // 卡片：在一块会翻的板里面（浅板上是深青卡，深板上是白卡）
  const inner = (parent, x, y, w, hh, html, o = {}) => {
    const e = h('div', '', parent, html);
    px(e, x, y, w, hh);
    css(e, {
      position: 'absolute', boxSizing: 'border-box', borderRadius: '12px', boxShadow: 'var(--lift)',
      background: 'color-mix(in srgb, var(--paper) calc(var(--k) * 100%), var(--teal))',
      color: 'color-mix(in srgb, var(--code) calc(var(--k) * 100%), var(--paper))',
      fontFamily: 'var(--mono)', fontSize: (o.fs || 40) + 'px', fontWeight: 700, lineHeight: 1.3,
      display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'pre',
    });
    e.dataset.name = o.name || '卡片';
    return e;
  };
  // 名字片：一个名字加一行出处；k 从 0 到 1 时整块翻成绿底白字
  const nameCard = (parent, x, y, w, hh, name, srcTxt, o = {}) => {
    const e = h('div', '', parent);
    px(e, x, y, w, hh);
    css(e, {
      position: 'absolute', boxSizing: 'border-box', borderRadius: '12px', boxShadow: 'var(--lift)',
      background: 'color-mix(in srgb, var(--code) calc(var(--k) * 100%), var(--paper))',
      color: 'color-mix(in srgb, var(--paper) calc(var(--k) * 100%), var(--ink))',
      padding: '20px 26px',
    });
    const n = h('div', '', e, esc(name));
    css(n, { fontFamily: 'var(--mono)', fontSize: (o.fs || 44) + 'px', fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' });
    const s2 = h('div', '', e, esc(srcTxt));
    css(s2, { fontFamily: 'var(--mono)', fontSize: '28px', lineHeight: 1.2, marginTop: '14px', whiteSpace: 'nowrap' });
    e.dataset.name = '名字片 ' + name;
    return e;
  };
  // 开关：放大版（第 05 章那个开关）
  const bigSwitch = (parent, x, y, w, hh) => {
    const e = h('div', 'sw', parent);
    px(e, x, y, w, hh);
    css(e, { borderRadius: (hh / 2) + 'px' });
    const face = h('i', 'sw-on', e);
    css(face, { borderRadius: (hh / 2) + 'px', opacity: '1' });
    const knob = h('i', 'knob', e);
    css(knob, { top: '12px', left: (w - hh + 12) + 'px', width: (hh - 24) + 'px', height: (hh - 24) + 'px' });
    e.dataset.name = '开关';
    return { el: e, face, knob };
  };

  // ═══════════ 第一站：开头那两行与各自的真实输出；两条设计决定 ═══════════
  // 上面一行 print 后不留空格（空格格整个不画），下面一行留一个空格
  const L1 = P.strip(board, 140, 200, ['print', 0, '(2 + 1) * 2', 0], { th: 112, fs: 50 });
  L1.gaps[0].style.display = 'none';
  css(L1.el, { gap: '6px' });
  const L2 = P.strip(board, 140, 330, ['print', 0, '(2 + 1) * 2', 1], { th: 112, fs: 50, gw: 36 });
  css(L2.el, { gap: '6px' });
  // 两块结果板：上面一行打印 3 然后报错，下面一行打印 6（回显 c4、c3）
  const O1 = P.term(board, 860, 175, [
    { t: '3', cls: 'big' },
    { t: 'Runtime Error: Uncaught Type error:' },
    { t: "can't apply '*' to null and number" },
  ], { fs: 30, w: 740, cls: 'slim' });
  const O2 = P.term(board, 860, 361, [{ t: '6', cls: 'big' }], { fs: 30, w: 300, cls: 'slim' });
  O1.el.dataset.name = '结果牌 3 与报错';
  O2.el.dataset.name = '结果牌 6';

  // 两条设计决定各一块大板：决定 1 = print "Hello" 与它的输出（回显 a1）；
  // 决定 2 = 代码块用关键字开头、关键字结尾（回显 e1 的 8 行原文与输出 medium）
  const D1 = panel(board, 140, 480, 700, 460, { pad: 28 });
  const D1c = inner(D1, 28, 40, 644, 160, 'print "Hello"', { fs: 78, name: '代码 print "Hello"' });
  const D1t = P.term(D1, 28, 260, [{ t: 'Hello', cls: 'big' }], { fs: 48, w: 300, cls: 'slim' });
  D1t.el.classList.add('k-lit');            // 终端板翻转时翻成浅底绿字
  D1t.el.dataset.name = '输出 Hello';
  const D2 = panel(board, 880, 480, 840, 460, { pad: 28 });
  const E1 = 'x = 7\n[[kw]]if[[/kw]] x > 10 [[kw]]then[[/kw]]\n    print "big"\n[[kw]]else if[[/kw]] x > 5 [[kw]]then[[/kw]]\n    print "medium"\n[[kw]]else[[/kw]]\n    print "small"\n[[kw]]end if[[/kw]]';
  const D2c = P.code(D2, 28, 28, E1, { fs: 38, w: 540 });
  css(D2c, { lineHeight: '1.2' });
  const D2t = P.term(D2, 600, 40, [{ t: 'medium' }], { fs: 40, w: 210, cls: 'slim' });
  D2t.el.classList.add('k-lit');
  D2t.el.dataset.name = '输出 medium';

  // ═══════════ 第二站：写代码的人 / 写解析器的人，与那块「工作」 ═══════════
  const X2 = 1920;
  const A = panel(board, X2 + 60, 210, 840, 700, { pad: 60, name: '写代码的人' });
  const B = panel(board, X2 + 980, 210, 840, 700, { pad: 60, name: '写解析器的人' });
  const titleA = h('div', '', A, '写代码的人');
  css(titleA, { position: 'absolute', left: '60px', top: '30px', fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '48px', lineHeight: 1.2, color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--ink))', whiteSpace: 'nowrap' });
  const titleB = h('div', '', B, '写解析器的人');
  css(titleB, { position: 'absolute', left: '60px', top: '30px', fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '48px', lineHeight: 1.2, color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--ink))', whiteSpace: 'nowrap' });
  // A 里两条决定的小号代码牌（真实原文：print "Hello"；if x > 10 then 与 end if，取自 e1）
  const Ac1 = inner(A, 60, 290, 660, 190, 'print "Hello"', { fs: 54, name: '决定一 print "Hello"' });
  const Ac2 = inner(A, 60, 500, 660, 190, 'if x > 10 then\nend if', { fs: 48, name: '决定二 关键字开头结尾' });
  // 「工作」：一块深色的东西，先摆在写代码的人那一侧；里面两个小东西是后面展开的两样
  const WORK = inner(board, X2 + 120, 330, 660, 140, '', { fs: 42, name: '工作' });
  css(WORK, { background: 'color-mix(in srgb, var(--code) calc(var(--k) * 100%), var(--paper))', color: 'color-mix(in srgb, var(--paper) calc(var(--k) * 100%), var(--ink))', justifyContent: 'flex-start', padding: '0 30px' });
  const workT = h('div', '', WORK, '工作');
  css(workT, { position: 'absolute', left: '30px', top: '42px', fontFamily: 'var(--sans)', fontWeight: 800, fontSize: '42px', lineHeight: 1.2, color: 'inherit', whiteSpace: 'nowrap' });
  const clue1 = h('div', '', WORK, '');            // 空格标记的小样（橙色实心）
  px(clue1, 330, 42, 56, 56);
  css(clue1, { position: 'absolute', background: 'var(--accent)', borderRadius: '8px', boxShadow: '0 2px 0 #c96a22' });
  clue1.dataset.name = '空格标记的小样';
  const clue2 = P.sw(WORK, 470, 36, true);          // 开关的小样
  clue2.dataset.name = '开关的小样';
  // B 里展开的两大块：词法分析带的空格标记、解析器里的开关
  const Blk1 = inner(board, X2 + 1040, 500, 660, 190, '', { fs: 40, name: '空格标记' });
  css(Blk1, { background: 'var(--paper)', color: 'var(--ink)', justifyContent: 'flex-start', padding: '0' });
  const row1 = P.tiles(Blk1, 34, 50, [['f', 0], ['-', 1], ['5', 1]], { th: 86, fs: 44 });
  const nm1 = h('div', '', Blk1, 'AfterSpace');
  css(nm1, { position: 'absolute', left: '360px', top: '38px', fontFamily: 'var(--mono)', fontSize: '40px', fontWeight: 800, lineHeight: 1.2, color: 'var(--ink)', whiteSpace: 'nowrap' });
  const sc1 = h('div', '', Blk1, 'cs/Lexer.cs:22');
  css(sc1, { position: 'absolute', left: '360px', top: '100px', fontFamily: 'var(--mono)', fontSize: '26px', lineHeight: 1.2, color: 'var(--mute)', whiteSpace: 'nowrap' });
  const Blk2 = inner(board, X2 + 1040, 710, 660, 190, '', { fs: 40, name: '开关' });
  css(Blk2, { background: 'var(--paper)', color: 'var(--ink)', justifyContent: 'flex-start', padding: '0' });
  const sw2 = bigSwitch(Blk2, 40, 18, 240, 84);
  const nm2 = h('div', '', Blk2, 'callStatementAllowed');
  css(nm2, { position: 'absolute', left: '40px', top: '112px', fontFamily: 'var(--mono)', fontSize: '34px', fontWeight: 800, lineHeight: 1.2, color: 'var(--ink)', whiteSpace: 'nowrap' });
  const sc2 = h('div', '', Blk2, 'cs/Parser.cs:344');
  css(sc2, { position: 'absolute', left: '40px', top: '156px', fontFamily: 'var(--mono)', fontSize: '26px', lineHeight: 1.2, color: 'var(--mute)', whiteSpace: 'nowrap' });

  // ═══════════ 结论板：两个名字片与官网的标志 ═══════════
  const CONC = P.plate(board, 140, 490, 1640, 420);
  CONC.dataset.name = '结论板';
  const CC1 = nameCard(CONC, 60, 80, 460, 250, 'AfterSpace', 'cs/Lexer.cs:22', { fs: 46 });
  const CC2 = nameCard(CONC, 560, 80, 540, 250, 'callStatementAllowed', 'cs/Parser.cs:344', { fs: 36 });
  const CC3 = inner(CONC, 1160, 80, 380, 250, '', { fs: 30, name: '官网标志' });
  css(CC3, { background: 'var(--paper)', color: 'var(--ink)', justifyContent: 'flex-start', padding: '0' });
  const mini = P.minnie(CC3, 100, 8, 180);
  mini.dataset.name = '官网首页的标志';
  const mlab = h('div', '', CC3, '官网首页的标志');
  css(mlab, { position: 'absolute', left: '0', right: '0', top: '202px', textAlign: 'center', fontFamily: 'var(--sans)', fontSize: '28px', lineHeight: 1.2, color: 'var(--mute)', whiteSpace: 'nowrap' });

  // ═══════════ 时刻（全部由 T / Tend 推出，不写死秒数）═══════════
  const tIn = s.start + 0.45;                     // 第一批元素在第一句之前就在场
  const tOut = T('i1') - 0.05;                    // 两块结果板出现
  const tLit = T('i2') - 0.02;                    // 开头那两行一起亮
  const tOut2 = T('i2', '来自') - 0.15;           // 结果板收起
  const tD1 = T('i2', '几条') - 0.1;              // 决定 1 进场
  const tD1on = T('i3', '调用');                  // 决定 1 整块翻深青
  const tD2 = T('i4');                            // 决定 2 进场（决定 1 同时收起）
  const tD2on = T('i4', '开头');                  // 决定 2 整块翻深青
  const tD2out = Tend('i4') - 0.02;               // 两块决定板收起
  const tMove1 = Tend('i4') + 0.1;                // 镜头到第二站
  const tBoards = tMove1 - 0.28;                  // 两块大板进场（到站时已经在场）
  const tWork = T('i5', '这些') + 0.06;           // 「工作」摆在写代码的人那一侧
  const tBdark = T('i5', '解析程序') + 0.05;       // 写解析器的人那一侧亮起来
  const tWlit = T('i6', '写代码的人') - 0.08;      // 「工作」亮一下：在写代码的人那里
  const tMoveW = T('i6', '挪到');                 // 「工作」挪到写解析器的人那里
  const tBlk1 = T('i7', '词法分析');              // 词法分析多带的空格标记
  const tBlk2 = T('i7', '记');                    // 解析器多出的开关（第一句说完的停顿里）
  const tW2 = tBlk2 + 1.0;                         // 「工作」讲完两样东西后退回普通底色
  const tMove2 = Tend('i7') + 0.1;                // 镜头回到第一站
  const tRe = T('i8') + 0.01;                     // 两块结果牌再出现
  const tReflip = T('i8', '被分开') - 0.3;         // 结果牌再翻一次
  const tConc = T('i9');                          // 结论板
  const tC1 = T('i9', '语法') + 0.7;              // 名字片一：AfterSpace
  const tC2 = T('i10');                           // 名字片二：callStatementAllowed
  const tM = T('i10', '分辨') - 0.4;               // 官网的标志
  const tCflip = T('i10', '东西');                // 两个名字片一起亮

  // ═══════════ 第一站的动作 ═══════════
  P.hot([L1.el, L2.el], tIn, { d: 0.25, hold: 0.35 });
  sfx('pop', tIn, { g: 0.6, p: -0.25 }); sfx('pop', tIn + 0.08, { g: 0.6, p: 0.25 });
  // 两块结果板：出现 → 收起 → i8 再出现（同一块板用 P.span，不重复 show）
  P.span(O1.el, [[tOut, tOut2], [tRe, null]], { d: 0.25 });
  P.span(O2.el, [[tOut, tOut2], [tRe, null]], { d: 0.25 });
  sfx('blip', tOut, { g: 0.65, p: 0.3 });
  P.on([L1.el, L2.el], tLit, null);                // 开头那两行一起亮着
  sfx('tick', tLit, { g: 0.5 });
  sfx('whoosh', tOut2, { g: 0.45 });
  P.hot([D1, D2], tD1, { d: 0.25, hold: 0.3 });
  sfx('pop', tD1, { g: 0.6, p: -0.25 }); sfx('pop', tD1 + 0.1, { g: 0.6, p: 0.25 });
  P.on(D1, tD1on, tD2on);                         // i3：决定 1 整块翻深青；i4：它退回浅色
  sfx('tick', tD1on, { g: 0.5, p: -0.25 });
  P.on(D2, tD2, null);                            // i4：决定 2 整块翻深青
  sfx('pop', tD2, { g: 0.6, p: 0.2 }); sfx('tick', tD2on, { g: 0.5, p: 0.25 });
  hide([D1, D2], tD2out, OUT);                    // 镜头走之前把两块决定板收起
  sfx('whoosh', tD2out, { g: 0.45 });

  // ═══════════ 第二站的动作 ═══════════
  show(A, tBoards, IN); show(B, tBoards, IN);
  P.on(A, tBoards - 0.3, tMoveW);                // 写代码的人那一侧先暗着；到 tMoveW 退成浅色（不再另加一段，见下）
  sfx('pop', tBoards, { g: 0.6, p: -0.25 }); sfx('pop', tBoards + 0.1, { g: 0.6, p: 0.25 });
  show(WORK, tWork, IN);
  sfx('blip', tWork, { g: 0.6, p: -0.1 });
  P.on(B, tBdark, null);                          // 写解析器的人那一侧亮起来
  sfx('tick', tBdark, { g: 0.5, p: 0.25 });
  P.on(WORK, tWlit, tW2);                         // 「工作」亮成绿底白字；在写代码的人那里，讲完那两样东西后退回普通底色
  sfx('chime', tWlit, { g: 0.55, p: -0.15 });
  // 「工作」从 A 整体挪到 B（位移量得出来），A 退回浅色
  to(WORK, tMoveW, { x: 920, duration: 0.6, ease: 'power3.inOut' });
  sfx('whoosh', tMoveW, { g: 0.7 });
  show(Blk1, tBlk1, IN); hide(clue1, tBlk1, OUT);  // 词法分析多带的空格标记
  sfx('pop', tBlk1, { g: 0.65, p: -0.2 });
  show(Blk2, tBlk2, IN); hide(clue2, tBlk2, OUT);  // 解析器多出的开关
  sfx('pop', tBlk2, { g: 0.65, p: 0.2 });

  // ═══════════ 回到第一站：结果牌再翻一次，然后结论板 ═══════════
  P.on([O1.el, O2.el], tReflip, tReflip + 0.6, { cls: 'k-lit' });
  sfx('blip', tRe, { g: 0.6, p: 0.25 }); sfx('tick', tReflip, { g: 0.5 });
  show(CONC, tConc, IN);
  sfx('pop', tConc, { g: 0.65 });
  show(CC1, tC1, IN); show(CC2, tC2, IN); show(CC3, tM, IN);
  sfx('blip', tC1, { g: 0.55, p: -0.2 }); sfx('blip', tC2, { g: 0.55, p: 0 }); sfx('chime', tM, { g: 0.6, p: 0.2 });
  P.on([CC1, CC2], tCflip, null);
  sfx('chime', tCflip, { g: 0.6 });

  // ═══════════ 镜头：两站之间各走一次，全程 z = 1 ═══════════
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tMove1, { x: X2 + 960 }, 0.6],
    [tMove2, { x: 960 }, 0.5],
  ]);
});
