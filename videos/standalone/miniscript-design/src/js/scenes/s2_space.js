// 第 02 章「一个空格」：两站。
// 第一站（c1–c3）：开头那两行里的第一行。括号紧跟 print，是一次普通的调用：终端先打印 3，后面的 * 2 没有东西可乘，报错。
// 第二站（c4–c7）：把第二行放大。空格让括号不再属于 print，而是参数的开头：括号先算、再乘 2，结果才是参数，打印出 6；
//                   这条规则只在语句的最外层成立（两块开关板：语句最外层打开，参数里、括号里保持关闭，旁边标「不成立」）。
// 事实依据：research/FACTS.md 第 7 稿 c1–c7（= 第 6 稿修订的「03 空格的代价」c2–c11）；
//           真实回显逐字取自 research/lab/out_05_call.txt 的 c4（先打印 3 再报错）与 c3（打印 6）。
// 动作：不闪烁——元素一律 P.in 淡入（浅色），讲到关键词时 P.on 整组翻色并保持到句末或下一件事开始；
//       不用 P.hot，不用 0.3–0.6 秒的短促 P.on；终端板一进场就是翻亮状态，讲到「是一次普通的调用」时退回深色，
//       打印 3 与报错行都出现在深色终端上，报错时整块翻成暗红并保持到换站（同一块板在第一站里只翻两次）；
//       c7 第二个开关不再「拨过去又弹回来」，保持关闭，旁边给「不成立」标签。
scene('space', ({ root, s, c0 }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo = T('c4') - 0.25;                    // 换站：c4 开始前 0.25 秒，镜头走 1.6 秒

  // ── 第一站：第一行代码与真实的运行输出 ──
  P.plaque(st0, s.chap, c0 + 0.12);
  const call = P.plate(st0, 86, 172, 100, 176, 'paper');        // 「一次调用」的白板，垫在第一行下面
  const A1 = P.strip(st0, 110, 190, ['print(2 + 1)', 0], { th: 100, fs: 54, gap: 14 });
  const B1 = P.strip(st0, 0, 190, ['* 2', 0], { th: 100, fs: 54, gap: 14 });
  B1.el.style.left = (A1.el.offsetLeft + A1.el.offsetWidth + 40) + 'px';
  call.style.width = (A1.el.offsetWidth + 48) + 'px';
  const callLab = h('div', 'lab plain', call, '一次调用');
  px(callLab, 16, 124, A1.el.offsetWidth + 48); callLab.style.textAlign = 'center';
  const R2 = P.strip(st0, 110, 430, ['print', 0, '(2 + 1) * 2', 1], { th: 90, fs: 46, gap: 14 });
  // 终端板按回显的结构排：脚本名一行、代码一行、输出跟在后面（MiniScript 2.0 的命令行没有 "> " 提示符）
  const T1 = P.term(st0, 1000, 170, [
    { t: 'c4.ms', cls: 'dim' },
    'print(2 + 1) * 2',
    '3',
    { t: "Runtime Error: Uncaught Type error: can't apply", cls: 'err' },
    { t: "'*' to null and number", cls: 'err' },
    { t: '[c4.ms line 1]', cls: 'err' },
  ], { fs: 24 });
  for (const r of T1.rows) vanish(r, 0);

  const tIn0 = c0 + 0.75;                         // 第一站内容进场（章节牌落定之后）
  P.in([call, A1.el, B1.el], tIn0, { stagger: 0.1 });
  snd('pop', tIn0);
  P.in(R2.el, tIn0 + 0.5);                         // 下面那一行稍后进场
  snd('pop', tIn0 + 0.5);

  const t2a = T('c2', '第');                       // 「第一行」：整行连白板翻成深青
  const t2b = T('c2', '是');                       // 「是一次普通的调用」：标签上场
  P.on([A1.el, B1.el, call], t2a, t2b);
  P.on([A1.el, B1.el, call], t2b, T('c3') + 0.02); // 紧接着上一段（t1 == t0 → 并成一段，中间不闪一下）
  snd('blip', t2a);
  P.in(callLab, t2b);
  snd('pop', t2b);

  const tT = T('c2', '紧');                        // 「括号紧跟 print」：终端板进场就是翻亮状态
  P.in(T1.el, tT);
  P.on(T1.el, tT - 0.15, t2b, { cls: 'k-lit', d: 0.15 });  // 亮着讲「括号紧跟 print」；讲到「是一次普通的调用」时退回深色（焦点回到代码行）
  snd('pop', tT);
  appear(T1.rows[0], tT + 0.2);                   // 脚本名
  appear(T1.rows[1], tT + 0.3);                   // 代码行：先让这一行可见，再逐字打出来
  typeText(T1.rows[1], 'print(2 + 1) * 2', tT + 0.3, 26, { cursor: false });

  const t3 = T('c3', '三');                        // 「打印出 3」
  appear(T1.rows[2], t3); snd('chime', t3);
  const tM = T('c3', '乘');                        // 「乘 2 没有东西可乘」：* 2 翻成暗红，打出报错
  P.on(B1.el, tM, null, { cls: 'k-err', d: 0.3 });
  appear(T1.rows[3], tM); appear(T1.rows[4], tM); appear(T1.rows[5], tM + 0.12);
  snd('pop', tM);
  const tE = T('c3', '报');                        // 「报错」：终端整块翻成暗红，保持到换站
  P.on(T1.el, tE, null, { cls: 'k-err', d: 0.25 });
  snd('error', tE);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  // ── 第二站：把第二行放大 ──
  const R = P.strip(st1, 200, 170, ['print', 0, '(2 + 1) * 2', 1], { th: 130, fs: 68, gap: 20, gw: 48 });
  const B2 = R.toks[1], G2 = R.gaps[0];           // 括号算式（结果才是参数）与它前面那个空格
  const arg = P.plate(st1, 0, 302, 100, 76, 'paper');          // 「参数」的白板，垫在括号算式下面
  px(arg, R.el.offsetLeft + B2.offsetLeft - 24, 302, B2.offsetWidth + 48, 76);
  const argLab = h('div', 'lab plain', arg, '参数');         // 标签放在白板中间：教鞭从右下斜着指到空格格，不从字上划过
  px(argLab, 190, 20, 90);
  const argVal = h('div', 'lab plain', arg, '6');              // 结果才是参数：6 落在参数白板上
  px(argVal, 316, 8);
  css(argVal, { fontSize: '52px', fontFamily: 'var(--mono)' });
  const T2 = P.term(st1, 1130, 170, [{ t: 'c3.ms', cls: 'dim' }, 'print (2 + 1) * 2', '6'], { fs: 30 });
  for (const r of T2.rows) vanish(r, 0);
  // 两块开关板：上排是开关与标签，下排是算式；c7 算式收起，板上只留开关与标签
  const pn1 = P.plate(st1, 200, 390, 620, 230, 'paper'), pn2 = P.plate(st1, 1100, 390, 660, 230, 'paper');
  const sw1 = P.sw(pn1, 25, 25, false), sw2 = P.sw(pn2, 25, 25, false);
  const l1 = h('div', 'lab plain', pn1, '语句最外层'); px(l1, 205, 33);
  const l2 = h('div', 'lab plain', pn2, '参数里、括号里'); px(l2, 205, 33);
  const l3 = h('div', 'lab acc', pn2, '不成立'); px(l3, 500, 33);
  const C1 = P.code(pn1, 25, 105, '2 + 1 = 3', { fs: 52, w: 330 });
  const C2 = P.code(pn2, 25, 105, '3 * 2 = 6', { fs: 52, w: 330 });

  go(tGo, 1, 1.6);
  const tIn1 = tGo + 1.65;                        // 镜头到站后内容才进场
  P.in(R.el, tIn1); snd('pop', tIn1);
  const t4a = T('c4', 'print');                   // 「print 和括号之间多了一个空格」：整行翻成深青
  P.on(R.el, t4a, Tend('c4') - 0.2);
  snd('blip', t4a);

  const t5a = T('c5', '这');                       // 「这个空格」：终端板进场就是翻亮状态
  P.in(T2.el, t5a);
  P.on(T2.el, t5a - 0.15, null, { cls: 'k-lit', d: 0.15 });     // 亮着一直讲到换站
  snd('pop', t5a);
  appear(T2.rows[0], t5a + 0.2);
  appear(T2.rows[1], t5a + 0.3);
  typeText(T2.rows[1], 'print (2 + 1) * 2', t5a + 0.3, 30, { cursor: false });

  const t5b = T('c5', '再');                       // 「不再属于 print」：括号算式整块标成参数色，保持
  B2.style.setProperty('--on-bg', 'var(--accent)');
  B2.style.setProperty('--on-ink', 'var(--ink)');
  P.on(B2, t5b, null, { d: 0.35 });
  snd('blip', t5b);
  const t5c = T('c5', '参');                       // 「参数的开头」：参数白板与标签上场
  P.in(arg, t5c); snd('pop', t5c);

  const t6a = T('c6', '算');                       // 「括号先算」
  P.in(pn1, t6a - 0.12); P.pop(C1, t6a); snd('pop', t6a);
  const t6b = T('c6', '再');                       // 「再乘 2」
  P.in(pn2, t6b - 0.12); P.pop(C2, t6b); snd('pop', t6b);
  const t6c = T('c6', '结');                       // 「结果才是参数」：算式翻亮，6 落在参数白板上
  P.on(C2, t6c, null); snd('blip', t6c);
  P.in(argVal, t6c);
  const t6d = T('c6', '参');                       // 「才是参数」：参数白板翻亮
  P.on(arg, t6d, null); snd('blip', t6d);
  const t6f = T('c6', '六');                       // 「打印出 6」
  appear(T2.rows[2], t6f); snd('chime', t6f);

  // c7：这条规则只在语句的最外层成立
  const t7 = T('c7') - 0.2;                        // 算式收起，两块开关板上场
  hide(C1, t7, { y: 0, d: 0.15 }); hide(C2, t7 + 0.05, { y: 0, d: 0.15 });
  P.in(sw1, t7 + 0.1); P.in(l1, t7 + 0.1);
  P.in(sw2, t7 + 0.16); P.in(l2, t7 + 0.16); P.in(l3, t7 + 0.16);
  snd('pop', t7 + 0.1);
  const tN = T('c7', '语');                        // 「语句的最外层」：第一个开关打开并保持
  P.swFlip(sw1, tN, { d: 0.3 }); snd('tick', tN);
  P.on(pn1, tN, null); snd('blip', tN);            // 第二个开关保持关闭，旁边是「不成立」标签
  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：站在第一行下面讲完它，报错时吓一跳；换站后走到两块开关板中间，只举鞭三次 ──
  M.move(tIn0 - 0.3, 780, 955, { d: 0.9 });   // 站在代码与终端之间：跳起来时耳朵和「!」气泡都不压到代码
  M.pose(tIn0, 'present', { d: 0.3 });
  M.pose(t2b - 0.1, 'finger', { d: 0.3 });    // 「是一次普通的调用」：竖起食指（同时打断这一段的静止）
  M.face(T('c3', '报') - 0.05, 'surprised');
  M.jump(T('c3', '报'), { h: 60 });
  M.emote(T('c3', '报'), 'ex', { hold: 0.6 });
  M.move(tGo + 0.15, 960, 955, { d: 1.5 });
  M.point(t4a, R.el.offsetLeft + G2.offsetLeft + G2.offsetWidth / 2, R.el.offsetTop + G2.offsetTop + G2.offsetHeight + 12);
  M.point(t6c, arg.offsetLeft + argVal.offsetLeft + argVal.offsetWidth / 2, arg.offsetTop + argVal.offsetTop + argVal.offsetHeight + 12);
  M.pose(T('c6', '六') - 0.05, 'cheer', { d: 0.3 });
  M.point(tN, pn1.offsetLeft + sw1.offsetLeft + sw1.offsetWidth / 2, pn1.offsetTop + sw1.offsetTop + sw1.offsetHeight + 12);
});
