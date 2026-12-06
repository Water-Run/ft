// 03 空格的代价：一个空格怎样改变括号的归属与减号的含义，以及这条规则只在语句的最外层成立。
// 事实：research/FACTS.md「### 03 空格的代价」；回显 research/lab/out_05_call.txt 的 c3、c4（开头两行的输出与报错）、
// b1–b4（f 的四种写法与各自的输出）、b6、b7（同样的 f - 5 放进 print 的参数里、放在等号右边）。
// 画面按 out/w2/BRIEF.md §4–§5：每一步是一组对象同时换状态（整块深青板出现或收起、整组翻成浅底、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步不超过 2.5 秒。时刻由 T(句号, 词) / Tend(句号) 推出。
scene('space', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 部件 ──
  const FS = 64, TH = 180;
  // 记号牌：行内流里的一块；底色与字色跟着 --k 走（浅灰底绿字 ↔ 深青底白字）
  const chip = (parent, text, o = {}) => {
    const e = h('span', '', parent, esc(text));
    css(e, { display: 'inline-block', verticalAlign: 'middle', fontFamily: 'var(--mono)',
      fontSize: (o.fs || FS) + 'px', lineHeight: (o.th || TH) + 'px', padding: '0 ' + (o.pad || 22) + 'px',
      height: (o.th || TH) + 'px', borderRadius: '10px', whiteSpace: 'pre',
      background: o.flat ? 'transparent' : 'color-mix(in srgb, var(--on-bg) calc(var(--k) * 100%), var(--code-bg))',
      color: o.inherit ? 'inherit' : 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--code))',
      boxShadow: o.flat ? 'none' : '0 3px 0 #bdbdbd, 0 6px 0 #aaaaaa' });
    return e;
  };
  // 空格标记：橙块 = 前面有空格；虚线框 = 前面没有空格
  const gapMark = (parent, on, o = {}) => {
    if (!on && !o.showOff) return null;                 // 代码行里没有空格就什么都不画
    const e = h('i', 'gap' + (on ? ' on' : ''), parent);
    css(e, { display: 'inline-block', verticalAlign: 'middle', width: (o.w || 36) + 'px', height: (o.th || TH) + 'px' });
    e.dataset.name = on ? '有空格' : '没有空格';
    return e;
  };
  // 一块板：底色与字色都可翻。base：code（浅灰底绿字）/ paper（白底墨字）/ teal（深青底白字）
  const plate = (parent, x, y, w, hh, o = {}) => {
    const base = o.base || 'code';
    const bg = base === 'paper' ? 'var(--paper)' : base === 'teal' ? 'var(--teal)' : 'var(--code-bg)';
    const ink = base === 'paper' ? 'var(--ink)' : base === 'teal' ? '#ffffff' : 'var(--code)';
    const e = h('div', '', parent);
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px',
      borderRadius: '12px', boxShadow: '0 3px 0 #bdbdbd, 0 6px 0 #aaaaaa',
      background: 'color-mix(in srgb, var(--on-bg) calc(var(--k) * 100%), ' + bg + ')',
      color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), ' + ink + ')' });
    e.dataset.name = o.name || '板';
    return e;
  };
  // 一行代码：print、括号组、尾部 * 2。括号组与尾部各自是独立的元素，可以整体移位。
  const codeLine = (parent, x, y, o = {}) => {
    const el = h('div', '', parent);
    css(el, { position: 'absolute', left: x + 'px', top: y + 'px', whiteSpace: 'nowrap', fontSize: (o.fs || FS) + 'px',
      color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--code))' });
    chip(el, 'print', o);
    gapMark(el, !!o.space, o);                                  // print 与括号之间有没有空格
    const g = h('span', '', el);
    css(g, { display: 'inline-block', verticalAlign: 'middle', whiteSpace: 'nowrap',
      color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--code))' });
    [['(', 0], ['2', 0], ['+', 1], ['1', 1], [')', 0]].forEach(([t, sp], i) => {
      if (i) gapMark(g, !!sp, o);
      chip(g, t, o);
    });
    g.dataset.name = '括号组';
    const tail = h('span', '', el);
    css(tail, { display: 'inline-block', verticalAlign: 'middle', whiteSpace: 'nowrap',
      color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--code))' });
    gapMark(tail, true, o); chip(tail, '*', o); gapMark(tail, true, o); chip(tail, '2', o);
    el.dataset.name = '代码行 ' + (o.space ? 'print (2 + 1) * 2' : 'print(2 + 1) * 2');
    return { el, group: g, tail };
  };
  // 参数带：深青板，白字，写着这一行的参数是什么
  const band = (x, y, w, hh, tag, expr) => {
    const p = plate(board, x, y, w, hh, { base: 'teal', name: '参数带' });
    const t = h('div', '', p, tag);
    css(t, { position: 'absolute', left: '40px', top: (hh / 2 - 26) + 'px', fontSize: '34px', lineHeight: 1.2 });
    const e = h('div', '', p, expr);
    css(e, { position: 'absolute', left: '420px', top: (hh / 2 - 60) + 'px', fontFamily: 'var(--mono)', fontSize: '96px', lineHeight: 1.15 });
    return p;
  };
  // 四种写法：深青板，板上按原样写出 f 与 -5，空格用橙块标出来
  const writing = (x, y, spec) => {
    const p = plate(board, x, y, 420, 240, { base: 'teal', name: '写法板' });
    const row = h('div', '', p);
    css(row, { position: 'absolute', left: '0', right: '0', top: '0', height: '240px',
      textAlign: 'center', whiteSpace: 'nowrap' });
    spec.forEach(([t, sp], i) => {
      if (i) gapMark(row, !!sp, { th: 240, w: 48, showOff: true });
      chip(row, t, { fs: 72, th: 240, pad: 26, flat: true, inherit: true });
    });
    return { el: p, row };
  };

  // ══ 第一站：开头那两行，和各自的输出 ══
  const lineA = codeLine(board, 70, 175, { space: false });
  const lineB = codeLine(board, 70, 465, { space: true });
  const out3 = P.term(board, 1210, 175, [{ t: '3', cls: 'big' }], { fs: 40, w: 650 });
  const outErr = P.term(board, 1210, 370, [{ t: "Runtime Error: Uncaught Type error: can't apply '*' to null and number [c4.ms line 1]" }], { fs: 28, w: 650 });
  const out6 = P.term(board, 1210, 700, [{ t: '6', cls: 'big' }], { fs: 40, w: 650 });
  const bandA = band(70, 775, 1060, 170, 'print 的参数', '(2 + 1)');
  const bandB = band(70, 775, 1060, 170, 'print 的参数', '(2 + 1) * 2');
  // 算式：括号先算，再乘 2
  const chain = (x, text) => {
    const p = plate(board, x, 790, 500, 155, { base: 'teal', name: '算式板' });
    const t = h('div', '', p, text);
    css(t, { position: 'absolute', left: '0', right: '0', top: '44px', textAlign: 'center',
      fontFamily: 'var(--mono)', fontSize: '56px', lineHeight: 1.2 });
    return p;
  };
  const chain1 = chain(70, '(2 + 1) = 3');
  const chain2 = chain(610, '3 * 2 = 6');
  const chainArrow = P.harrow(board, 574, 858, 14);
  // 参数的括线与标签
  const brkA = P.brk(board, lineA.el.offsetLeft + lineA.group.offsetLeft, 362, lineA.group.offsetWidth, 'acc');
  const labA = P.lab(board, lineA.el.offsetLeft + lineA.group.offsetLeft + lineA.group.offsetWidth / 2, 388, '参数', 'acc', 'c');
  // 第二行：括号整体挪到右边之后，从括号到 * 2 就是 print 的第一条参数
  const MOVE = 120;
  const brkT = P.brk(board, lineA.el.offsetLeft + lineA.tail.offsetLeft, 362, lineA.tail.offsetWidth, 'acc');
  const labT = P.lab(board, lineA.el.offsetLeft + lineA.tail.offsetLeft + lineA.tail.offsetWidth / 2, 388, '没有东西可乘', 'acc', 'c');
  const barB = plate(board, lineB.el.offsetLeft + lineB.group.offsetLeft + MOVE, 655,
    lineB.tail.offsetLeft + lineB.tail.offsetWidth - lineB.group.offsetLeft, 110, { base: 'teal', name: '第一条参数' });
  const barBTx = h('div', '', barB, '第一条参数');
  css(barBTx, { position: 'absolute', left: '0', right: '0', top: '24px', textAlign: 'center',
    fontSize: '40px', fontWeight: 700, lineHeight: 1.2 });

  // ── 第一站的动作 ──
  const tA1 = 137.15, tA2 = 137.55;          // 两行代码先后进场
  const tB1 = T('c2', '第一');                // 第一行整行翻成深青
  const tB2 = T('c2', '括');                  // 括号组下面出现括线，参数带进场
  const tB3 = T('c2', 'print');               // 参数带翻成浅底：参数就是它
  const tB4 = T('c2', '用');                  // 这一行读完了：参数带收起，终端开窗
  const tC1 = T('c3', '3');                   // 终端打出 3
  const tC2 = T('c3', '后');                  // * 2 翻成浅底：它在参数之外
  const tC3 = T('c3', '报');                  // 报错终端翻成浅底
  const tD1 = T('c4', '第');                  // 第二行整行翻成深青
  const tD2 = T('c4', '括');                  // 第二行的参数带进场
  const tD3 = T('c4', '多');                  // 参数带翻成浅底
  const tE1 = T('c5', '让');                  // 括号组与尾部整体右移，离开 print
  const tE2 = T('c5', '参');                  // 第一条参数带出现
  const tF1 = T('c6', '括');                  // 参数带收起，第一块算式板出现
  const tF2 = T('c6', '再');                  // 第二块算式板出现
  const tF3 = T('c6', '才');                  // 第二块算式板翻成浅底
  const tF4 = T('c6', '打');                  // 终端打出 6

  show(lineA.el, tA1, { d: 0.3, y: 0 }); sfx('pop', tA1, { g: 0.5 });
  show(lineB.el, tA2, { d: 0.3, y: 0 }); sfx('pop', tA2, { g: 0.5, p: 0.2 });
  P.on(lineA.el, tB1, null); sfx('blip', tB1, { g: 0.55 });                       // 讲第一行：整行翻成深青
  show(bandA, tB2, { d: 0.25, y: 0 }); sfx('blip', tB2, { g: 0.6 });              // 参数带进场
  show(brkA, tB2 + 0.1, { d: 0.25, y: 0 }); show(labA, tB2 + 0.15, { d: 0.25, y: 0 });
  P.on(bandA, tB3, null, { cls: 'k-lit' }); sfx('pop', tB3, { g: 0.6 });           // 参数带翻成浅底
  hide(bandA, tB4, { d: 0.25, y: 0, ease: 'power3.out' });                        // 这一行读完了
  show(out3.el, tB4, { d: 0.25, y: 0 });
  appear(out3.rows[0], tC1); sfx('chime', tC1, { g: 0.6 });                       // 终端打出 3
  classAt(lineA.tail, 'k-lit', tC2); sfx('tick', tC2, { g: 0.5 });                // 尾部 * 2 翻成浅底
  show(brkT, tC2 + 0.1, { d: 0.25, y: 0 }); show(labT, tC2 + 0.15, { d: 0.25, y: 0 });
  show(outErr.el, tC2 + 0.1, { d: 0.25, y: 0 }); appear(outErr.rows[0], tC2 + 0.2);
  sfx('error', tC2 + 0.3, { g: 0.7 });
  P.on(outErr.el, tC3, null, { cls: 'k-lit' }); sfx('blip', tC3, { g: 0.5 });
  P.on(lineB.el, tD1, null); sfx('blip', tD1, { g: 0.55 });                       // 讲第二行：整行翻成深青
  show(bandB, tD2, { d: 0.25, y: 0 }); sfx('blip', tD2, { g: 0.6 });
  P.on(bandB, tD3, null, { cls: 'k-lit' }); sfx('pop', tD3, { g: 0.6 });
  fromTo(lineB.group, tE1, { x: 0 }, { x: MOVE, duration: 0.55, ease: 'power3.inOut' });
  fromTo(lineB.tail, tE1, { x: 0 }, { x: MOVE, duration: 0.55, ease: 'power3.inOut' });
  sfx('whoosh', tE1, { g: 0.5 });
  show(barB, tE2, { d: 0.25, y: 0 }); sfx('pop', tE2, { g: 0.55 });               // 第一条参数带出现
  hide(bandB, tF1 - 0.25, { d: 0.25, y: 0, ease: 'power3.out' });
  show(chain1, tF1, { d: 0.25, y: 0 }); sfx('blip', tF1, { g: 0.55 });
  show(chainArrow, tF1 + 0.15, { d: 0.25, y: 0 });
  show(chain2, tF2, { d: 0.25, y: 0 }); sfx('blip', tF2, { g: 0.55 });
  P.on(chain2, tF3, null, { cls: 'k-lit' }); sfx('tick', tF3, { g: 0.5 });
  show(out6.el, tF4, { d: 0.25, y: 0 }); appear(out6.rows[0], tF4); sfx('chime', tF4, { g: 0.6 });

  // ══ 第二站：f 的四种写法，和减号前后的空格 ══
  const X2 = 1920;
  const defCode = P.code(board, X2 + 70, 180, 'f = [[kw]]function[[/kw]](x)\n    print "f 收到 " + x\n[[kw]]end[[/kw]] [[kw]]function[[/kw]]', { fs: 30, w: 560 });
  const wOk = writing(X2 + 70, 460, [['f', 0], ['-', 1], ['5', 0]]);      // f -5
  const wSp = writing(X2 + 510, 460, [['f', 0], ['-', 1], ['5', 1]]);     // f - 5
  const wL = writing(X2 + 950, 460, [['f', 0], ['-', 0], ['5', 1]]);      // f- 5
  const wN = writing(X2 + 1390, 460, [['f', 0], ['-', 0], ['5', 0]]);     // f-5
  const tOk = P.term(board, X2 + 700, 180, [{ t: 'f 收到 -5', cls: 'big' }], { fs: 34, w: 480 });
  const tErr = P.term(board, X2 + 1230, 180, [{ t: 'f 收到 ' }, { t: "Runtime Error: Uncaught Type error: can't apply '-' to null and number" }], { fs: 28, w: 630 });
  const tErrTag = P.lab(board, X2 + 1230, 408, 'b2.ms · b3.ms · b4.ms', 'mute');
  css(tErrTag, { fontSize: '28px' });
  // 判据板：减号前面有空格、后面没有，才是负号；后面有空格，是减法
  const crit = (x, label, spBefore, spAfter) => {
    const p = plate(board, x, 720, 880, 210, { base: 'teal', name: '判据板' });
    const row = h('div', '', p);
    css(row, { position: 'absolute', left: '0', right: '0', top: '10px', height: '190px',
      textAlign: 'center', whiteSpace: 'nowrap' });
    const t = h('span', '', row, label);
    css(t, { display: 'inline-block', verticalAlign: 'middle', fontSize: '46px', fontWeight: 700, marginRight: '70px' });
    gapMark(row, spBefore, { th: 190, w: 76, showOff: true });
    chip(row, '-', { fs: 96, th: 190, pad: 30, flat: true, inherit: true });
    gapMark(row, spAfter, { th: 190, w: 76, showOff: true });
    return p;
  };
  const critA = crit(X2 + 70, '负号', true, false);
  const critB = crit(X2 + 980, '减法', false, true);

  // ── 第二站的动作 ──
  const tMove1 = Tend('c6') + 0.05;               // 去第二站
  const tG1 = tMove1 + 0.95, tG2 = tG1 + 0.85;   // 四块写法板先后进场
  const tH1 = T('c7', 'f');                      // f 的定义出现
  const tH2 = T('c8', '再');                     // 定义退成浅色，让位给写法
  const tI1 = T('c8', '后');                     // f -5 这一块翻成浅底
  const tI2 = T('c8', '是');                     // 终端打出 f 收到 -5
  const tI3 = T('c8', '参');                     // 终端翻成浅底
  const tJ1 = T('c9', '判');                     // 判据板：负号
  const tJ2 = T('c9', '减');                     // 判据板：减法
  const tK1 = T('c10', '前');                    // 负号板翻成浅底
  const tK2 = T('c10', '后');                    // 另外三种写法翻成浅底，报错终端出现
  const tK3 = T('c10', '它');                    // 减法板翻成浅底
  const tK4 = T('c10', '负');                    // f -5 重新亮起来：只有它是负号

  show(wOk.el, tG1, { d: 0.25, y: 0 }); show(wSp.el, tG1, { d: 0.25, y: 0 });
  sfx('pop', tG1, { g: 0.5 });
  show(wL.el, tG2, { d: 0.25, y: 0 }); show(wN.el, tG2, { d: 0.25, y: 0 });
  sfx('pop', tG2, { g: 0.5, p: 0.2 });
  show(defCode, tH1, { d: 0.3, y: 0 }); sfx('blip', tH1, { g: 0.6 });
  P.on(defCode, tH1, tH2); sfx('tick', tH2, { g: 0.5 });
  P.on(wOk.el, tI1, tK2, { cls: 'k-lit' }); sfx('pop', tI1, { g: 0.6 });          // f -5 这一块
  show(tOk.el, tI2, { d: 0.25, y: 0 }); appear(tOk.rows[0], tI2); sfx('chime', tI2, { g: 0.6 });
  P.on(tOk.el, tI3, null, { cls: 'k-lit' }); sfx('tick', tI3, { g: 0.5 });
  show(critA, tJ1, { d: 0.25, y: 0 }); sfx('blip', tJ1, { g: 0.6 });
  show(critB, tJ2, { d: 0.25, y: 0 }); sfx('blip', tJ2, { g: 0.6, p: 0.2 });
  P.on(critA, tK1, null, { cls: 'k-lit' }); sfx('tick', tK1, { g: 0.5 });
  P.on([wSp.el, wL.el, wN.el], tK2, null, { cls: 'k-lit' }); sfx('pop', tK2, { g: 0.6 });
  show(tErr.el, tK2, { d: 0.25, y: 0 }); tErr.rows.forEach((r, i) => appear(r, tK2 + 0.12 + i * 0.12));
  show(tErrTag, tK2 + 0.1, { y: 0, d: 0.25 }); sfx('error', tK2 + 0.2, { g: 0.7 });
  P.on(critB, tK3, null, { cls: 'k-lit' }); sfx('tick', tK3, { g: 0.5 });
  P.on(wOk.el, tK4, null, { cls: 'k-lit' }); sfx('pop', tK4, { g: 0.6 });             // 只有 f -5 是负号

  // ══ 第三站：这条规则只在语句的最外层成立 ══
  const X3 = 3840;
  const mkPanel = (x, title, code, out) => {
    const p = plate(board, x, 250, 570, 480, { base: 'paper', name: '对照板' });
    const t = h('div', '', p, esc(title));
    css(t, { position: 'absolute', left: '30px', top: '28px', fontSize: '38px', lineHeight: 1.2, fontWeight: 700, color: 'var(--ink)' });
    const c = h('div', '', p, esc(code));
    css(c, { position: 'absolute', left: '30px', top: '110px', fontFamily: 'var(--mono)', fontSize: '44px', lineHeight: 1.3, whiteSpace: 'pre', color: 'var(--code)' });
    const o = P.term(p, 30, 210, out, { fs: 26, w: 510 });
    return { el: p, term: o };
  };
  const pTop = mkPanel(X3 + 70, '最外层', 'f -5', [{ t: 'f 收到 -5', cls: 'big' }]);
  const pArg = mkPanel(X3 + 675, 'print 的参数里', 'print f -5', [{ t: 'f 收到 ' }, { t: "error: Type error: can't apply '-' to null and number" }]);
  const pEq = mkPanel(X3 + 1280, '等号右边', 'x = f -5', [{ t: 'f 收到 ' }, { t: "error: Type error: can't apply '-' to null and number" }]);
  // 结论板：开头那两行和它们的输出
  const card = plate(board, X3 + 70, 190, 1790, 730, { base: 'paper', name: '结论板' });
  const cardA = codeLine(card, 60, 70, { space: false, flat: true });
  const cardB = codeLine(card, 60, 380, { space: true, flat: true });
  const cardOutA = P.term(card, 1130, 50, [{ t: '3', cls: 'big' }, { t: "Runtime Error: Uncaught Type error: can't apply '*' to null and number [c4.ms line 1]" }], { fs: 26, w: 600 });
  const cardOutB = P.term(card, 1130, 400, [{ t: '6', cls: 'big' }], { fs: 40, w: 600 });
  const cardTag = P.lab(card, 60, 650, 'c3.ms · c4.ms', 'mute');
  css(cardTag, { fontSize: '28px', color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--mute))' });

  // ── 第三站的动作 ──
  const tMove2 = T('c11') + 0.2;                 // 去第三站
  const tL1 = tMove2 + 0.95;                     // 三块对照板同时出现
  const tL2 = T('c11', '最');                     // 只在语句的最外层成立
  const tM1 = T('c12', '这') - 0.15;              // 收掉对照板
  const tM2 = T('c12', '这') + 0.05;              // 结论板出现
  const tM3 = T('c12', '代');                     // 报错那一块翻成浅底
  const tM4 = T('c12', '一');                     // 结论板翻成深青

  show(pTop.el, tL1, { d: 0.25, y: 0 }); show(pArg.el, tL1, { d: 0.25, y: 0 }); show(pEq.el, tL1, { d: 0.25, y: 0 });
  sfx('pop', tL1, { g: 0.55 });
  P.on(pTop.el, tL2, null); sfx('chime', tL2, { g: 0.6 });
  hide(pTop.el, tM1, { d: 0.3, y: 0, ease: 'power3.out' });
  hide(pArg.el, tM1, { d: 0.3, y: 0, ease: 'power3.out' });
  hide(pEq.el, tM1, { d: 0.3, y: 0, ease: 'power3.out' });
  show(card, tM2, { d: 0.3, y: 0 }); sfx('pop', tM2, { g: 0.6 });
  P.on(cardOutA.el, tM3, null, { cls: 'k-lit' }); P.on(cardOutB.el, tM3, null, { cls: 'k-lit' });
  sfx('tick', tM3, { g: 0.5 });
  P.on(card, tM4, null); sfx('blip', tM4, { g: 0.6 });

  // 镜头：站与站之间各走一次，全程 z = 1
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[tMove1, { x: 2880 }, 0.9], [tMove2, { x: 4800 }, 0.9]]);
});
