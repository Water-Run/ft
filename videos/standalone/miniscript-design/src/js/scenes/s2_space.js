// 第 02 章「一个空格」：两站。
// 第一站（c1–c3）：开头那两行。第一行括号紧跟 print，是一次普通的调用：先打印 3，后面的 * 2 没有东西可乘，报错。
// 第二站（c4–c7）：把第二行放大。空格让括号不再属于 print，而是参数的开头：括号先算、再乘 2，结果才是参数，打印出 6；
//                   这条规则只在语句的最外层成立（两块开关板）。
// 事实依据：research/FACTS.md 第 7 稿 c1–c7；真实回显逐字取自 research/lab/out_05_call.txt 的 c3、c4。
// 节奏：每不到 2 秒要有一次整块的变化（像素静止检查量的是整帧平均差，见 parts.js 里 P.on 的说明）；
//       每段文字从出现到被擦掉或移走，要留够 1.5 秒 + 字数 ÷ 5（可读时长检查）。
scene('space', ({ root, s }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo = T('c4') - 0.25;                       // 换站：c4 开始前 0.25 秒，镜头走 1.6 秒

  // ── 第一站：两行代码与真实的运行输出 ──
  P.plaque(st0, s.chap, s.start + 1.15);
  const call = P.plate(st0, 86, 172, 752, 176, 'paper');           // 「一次调用」的白板，垫在第一行下面
  const A1 = P.strip(st0, 110, 190, ['print', 0, '(', 0, '2', 1, '+', 1, '1', 0, ')', 0], { th: 100, fs: 54, gap: 14 });
  const B1 = P.strip(st0, 0, 190, ['*', 0, '2', 1], { th: 100, fs: 54, gap: 14 });
  B1.el.style.left = (A1.el.offsetLeft + A1.el.offsetWidth + 14) + 'px';
  call.style.width = (A1.el.offsetWidth + 48) + 'px';
  const callLab = h('div', 'lab plain', call, '一次调用'); px(callLab, 0, 126, A1.el.offsetWidth + 48); callLab.style.textAlign = 'center';
  const R2 = P.strip(st0, 300, 372, ['print', 0, '(2 + 1) * 2', 1], { th: 90, fs: 50, gap: 18 });
  // 终端板按回显的结构排：脚本名一行、代码一行、输出跟在后面（没有 "> " 提示符）
  const T1 = P.term(st0, 1060, 185, [
    { t: 'c4.ms', cls: 'dim' },
    'print(2 + 1) * 2',
    '3',
    { t: "Runtime Error: Uncaught Type error: can't apply", cls: 'err' },
    { t: "'*' to null and number [c4.ms line 1]", cls: 'err' },
  ], { fs: 24 });

  const t1 = T('c1') - 0.26, t2 = T('c1') + 0.64;
  P.hot([A1.el, B1.el], t1, { d: 0.2, hold: 0.3 }); snd('pop', t1);
  P.hot(R2.el, t2, { d: 0.2, hold: 0.3 }); snd('pop', t2);
  const tR = T('c2', '第') + 0.2;                                              // 「第一行」：整行点亮
  P.on(A1.el, tR, T('c2', '是')); snd('blip', tR);
  const tT = T('c2', '紧') + 0.03;                                            // 「紧跟」：终端里敲出这一行
  P.hot(T1.el, tT, { cls: 'k-lit', d: 0.2, hold: 0.3 }); snd('pop', tT);
  for (const r of T1.rows) vanish(r, 0);
  appear(T1.rows[0], tT + 0.3); appear(T1.rows[1], tT + 0.3);
  typeText(T1.rows[1], 'print(2 + 1) * 2', tT + 0.3, 26, { cursor: false });
  P.pop(call, T('c2', '是'), { s: 1.05 });                                     // 「是一次普通的调用」
  const tP = T('c3', '印');                                                   // 「打印出」：终端翻亮
  P.on(T1.el, tP, tP + 0.45, { cls: 'k-lit' }); snd('blip', tP);
  appear(T1.rows[2], T('c3', '三')); snd('chime', T('c3', '三'));
  const tH = T('c3', '后');                                                   // 「后面的」：第一行讲完了，白板收起
  hide(call, tH, { y: 0, d: 0.15 }); snd('blip', tH);
  P.dim(A1.el, tH, 0.3, 0.2);
  const tM = T('c3', '乘');                                                   // 「乘 2 没有东西可乘」：* 2 变红，终端里打出报错
  keyed(B1.el).at(tM, { cls: 'strip warn' }); snd('tick', tM);
  appear(T1.rows[3], tM); appear(T1.rows[4], tM + 0.12); snd('pop', tM);
  const tE = T('c3', '报');                                                   // 「报错」：终端整块翻成暗红
  P.on(T1.el, tE, null, { cls: 'k-err' }); snd('error', tE);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  // ── 第二站：把第二行放大 ──
  const arg = P.plate(st1, 0, 170, 100, 196, 'paper');                        // 「参数」的白板，垫在括号算式下面
  const R = P.strip(st1, 200, 180, ['print', 0, '(2 + 1) * 2', 1], { th: 130, fs: 68, gap: 20, gw: 48 });
  const A2 = R.toks[0], B2 = R.toks[1], G2 = R.gaps[0];
  const aw = B2.offsetWidth;
  px(arg, R.el.offsetLeft + B2.offsetLeft - 24, 170, aw + 48, 196);
  const argLab = h('div', 'lab plain', arg, '参数'); px(argLab, 0, 150, aw + 48); argLab.style.textAlign = 'center';
  const T2 = P.term(st1, 1130, 185, [{ t: 'c3.ms', cls: 'dim' }, 'print (2 + 1) * 2', '6'], { fs: 30 });
  const C1 = P.code(st1, 200, 385, '2 + 1 = 3', { fs: 60, w: 540 });
  const C2 = P.code(st1, 780, 385, '3 * 2 = 6', { fs: 60, w: 540 });
  const pn1 = P.plate(st1, 200, 385, 640, 130, 'paper'), pn2 = P.plate(st1, 880, 385, 640, 130, 'paper');
  const sw1 = P.sw(pn1, 44, 31, false), sw2 = P.sw(pn2, 44, 31, false);
  const l1 = h('div', 'lab plain', pn1, '语句最外层'); px(l1, 236, 46);
  const l2 = h('div', 'lab plain', pn2, '参数里、括号里'); px(l2, 236, 46);

  go(tGo, 1, 1.6);
  const tB = tGo + 1.62;
  P.hot(R.el, tB, { d: 0.2, hold: 0.3 }); snd('pop', tB);
  P.on([A2, B2], T('c4', '括'), T('c4', '格')); snd('blip', T('c4', '括'));              // print 和括号：隔着一个空格
  tl.fromTo(G2, { scale: 1 }, { scale: 1.5, duration: 0.3, ease: 'back.out(2.5)', immediateRender: false }, T('c4', '空'));
  tl.to(G2, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, T('c4', '格') + 0.6);
  const tS = T('c5', '这') + 0.25;                                                       // 「这个空格」：终端里敲出带空格的一行
  P.hot(T2.el, tS, { cls: 'k-lit', d: 0.2, hold: 0.3 }); snd('pop', tS);
  vanish(T2.rows[0], 0); vanish(T2.rows[1], 0);
  appear(T2.rows[0], tS + 0.12); appear(T2.rows[1], tS + 0.12);
  typeText(T2.rows[1], 'print (2 + 1) * 2', tS + 0.12, 40, { cursor: false });
  P.on([A2, B2], T('c5', '再'), T('c5', '而')); snd('blip', T('c5', '再'));              // 括号不再属于 print
  const tA = T('c5', '参');                                                               // 「参数的开头」
  keyed(B2).at(tA, { cls: 'tk arg' }); snd('blip', tA);
  P.pop(arg, tA, { s: 1.05 });
  P.pop(C1, T('c6', '算'), { s: 1.08 });                                                  // 括号先算
  P.pop(C2, T('c6', '再'), { s: 1.08 });                                                  // 再乘 2
  keyed(B2).at(T('c6', '结'), { html: '6' });                                             // 结果才是参数
  P.on(arg, T('c6', '参'), T('c6', '打') - 0.1); snd('blip', T('c6', '参'));
  const t6 = T('c6', '打') - 0.2;                                                         // 「打印出」
  P.on(T2.el, t6, t6 + 0.45, { cls: 'k-lit' }); snd('pop', t6);
  vanish(T2.rows[2], 0); appear(T2.rows[2], T('c6', '六')); snd('chime', T('c6', '六'));
  const t7 = T('c7') - 0.2;
  hide(C1, t7, { y: 0, d: 0.15 }); hide(C2, t7 + 0.05, { y: 0, d: 0.15 }); snd('pop', t7);
  keyed(B2).at(t7, { cls: 'tk' });
  P.pop(pn1, t7 + 0.1); P.pop(pn2, t7 + 0.22);                                            // 两块开关板
  const tN = T('c7', '语');                                                               // 「语句的最外层」：打开，整块点亮
  P.swFlip(sw1, tN, { d: 0.3 }); snd('tick', tN);
  P.on(pn1, tN, T('c7', '成')); snd('blip', tN);
  const tX = T('c7', '最');                                                               // 「的最外层」：第二个开关拨过去又弹回来——那里不成立
  to(sw2.querySelector('.sw-on'), tX, { opacity: 1, duration: 0.2, ease: 'power2.inOut' });
  to(sw2.querySelector('.knob'), tX, { left: 87, duration: 0.2, ease: 'power3.inOut' });
  to(sw2.querySelector('.sw-on'), tX + 0.32, { opacity: 0, duration: 0.2, ease: 'power2.inOut' });
  to(sw2.querySelector('.knob'), tX + 0.32, { left: 7, duration: 0.2, ease: 'power3.inOut' });
  snd('tick', tX); snd('tick', tX + 0.32);
  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：先跑到左边指第一行的 print(，再跑到右边指 * 2，被报错吓一跳；换站后站在第二行下面 ──
  M.move(T('c1') - 0.66, 190, 955, { d: 0.9 });
  M.look(T('c1') + 0.4, 500, 240);
  M.point(T('c2', '括') - 0.4, 270, 304);
  M.move(T('c3', '后') - 0.23, 1050, 955, { d: 0.9 });
  M.point(T('c3', '乘'), 930, 304);
  M.unpoint(T('c3', '报') - 0.1);
  M.face(T('c3', '报'), 'surprised'); M.jump(T('c3', '报'), { h: 72 }); M.emote(T('c3', '报') + 0.05, 'ex', { hold: 0.55 });
  M.face(tGo + 0.3, 'normal');
  M.move(tGo + 1.3, 620, 955, { d: 0.8 });
  M.point(T('c4', '括') - 0.1, 332, 326);
  M.point(T('c4', '空'), 504, 326); M.emote(T('c4', '空') + 0.05, 'ex', { hold: 0.5 });
  M.face(T('c5'), 'think'); M.point(T('c5', '空'), 504, 326);
  M.point(T('c5', '再'), 332, 326);
  M.face(T('c5', '而'), 'normal'); M.point(T('c5', '参'), 760, 326);
  M.point(T('c6', '算'), 470, 505);
  M.point(T('c6', '再'), 1050, 505);
  M.point(T('c6', '参'), 753, 368);
  M.unpoint(T('c6', '打') - 0.3); M.look(T('c6', '打'), 1350, 250);
  M.face(T('c6', '六') - 0.05, 'happy'); M.pose(T('c6', '六') - 0.05, 'cheer'); M.jump(T('c6', '六'), { h: 60 });
  M.pose(T('c7') - 0.25, 'rest'); M.face(T('c7') - 0.2, 'normal');
  M.point(T('c7', '语') - 0.1, 314, 492);
  M.point(T('c7', '最'), 994, 492);
  M.pose(T('c7', '最') + 0.3, 'shrug', { d: 0.3 }); M.pose(T('c7', '成'), 'rest', { d: 0.3 });
});
