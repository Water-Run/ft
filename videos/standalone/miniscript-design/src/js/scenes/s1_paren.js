// 第 01 章「括号去哪了」：三站。
// 第一站（a1–a2）：黑板上 21 个关键字与三种控制结构；a2 说「规则少不等于容易」时整组翻色点一下。
// 第二站（a3–a7）：多数语言写括号 → 板擦把括号擦掉 → print ceil(rnd * 10) 里最外层的 print 不写括号、里面的 ceil 要写。
// 第三站（a8–a9）：手册第 6 页上那句 except when the function call is the entire statement，一路放大到那对括号。
// 事实依据：research/FACTS.md 第 7 稿 a1–a9；21 个关键字取自 research/lab/out_04_source_size.txt 的关键字分支，
//           控制结构取自同一条（if、while、for）；上屏代码逐字取自 FACTS（print("Hello")、print "Hello"、print ceil(rnd * 10)）；
//           真实素材是手册第 6 页的渲染图（src/design/manual-p06.png）。
// 节奏：板面上每不到 2.2 秒有一次成块变化（像素静止检查量整帧平均差，见 parts.js 里 P.on 的说明）；
//       每段文字从出现到被换掉要留够 1.5 秒 + 字数 ÷ 5（可读时长检查），所以备注卡每次只换一行短字。
scene('paren', ({ root, s }) => {
  const N = 3;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0);
  const st1 = P.station(h('div', 'cl-stage', world), 1);
  const st2 = P.station(h('div', 'cl-stage', world), 2);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo1 = T('a3') - 0.25;                       // 换到第二站：a3 开始前 0.25 秒
  const tGo2 = T('a8') - 0.25;                       // 换到第三站：a8 开始前 0.25 秒

  // ── 第一站：21 个关键字与三种控制结构 ──
  P.plaque(st0, s.chap, s.start + 1.15);
  const kwLab = P.lab(st0, 110, 172, '关键字 21 个', 'plain');
  css(kwLab, { fontSize: '36px' });
  const kw = P.code(st0, 110, 212, 'and or not while for in if\nthen else break continue function return new\nisa self super locals outer globals end', { fs: 32, w: 1000 });
  const cfLab = P.lab(st0, 1200, 172, '控制结构 3 种', 'plain');
  css(cfLab, { fontSize: '36px' });
  const cf = P.plate(st0, 1200, 212, 520, 170, 'paper');
  const cfIf = P.lab(cf, 40, 22, 'if', 'plain');
  const cfWhile = P.lab(cf, 40, 70, 'while', 'plain');
  const cfFor = P.lab(cf, 40, 118, 'for', 'plain');
  [cfIf, cfWhile, cfFor].forEach((e) => css(e, { fontSize: '44px', fontFamily: 'var(--mono)' }));
  const rule = P.plate(st0, 110, 410, 640, 100, 'paper');
  const ruleTx = P.lab(rule, 30, 26, '规则少 ≠ 容易', 'plain');
  css(ruleTx, { fontSize: '44px' });

  P.hot([kwLab, kw, cfLab, cf], 34.5, { d: 0.25, hold: 0.35 });
  snd('pop', 34.5);
  P.on(kw, T('a1', '关'), T('a1', '关') + 0.55);            // 「关键字」：关键字表整块翻深色
  snd('blip', T('a1', '关'));
  P.on(cf, T('a1', '控'), T('a1', '控') + 0.55);            // 「控制结构」：控制结构那块翻深色
  snd('blip', T('a1', '控'));
  P.on([kwLab, kw, cfLab, cf], T('a2'), T('a2') + 0.6);     // a2：整组翻色点一下
  snd('thud', T('a2'));
  P.hot(rule, 41.5, { d: 0.25, hold: 0.3 });                // 「要看写出来是什么样」
  snd('pop', 41.5);
  tl.set(st0, { autoAlpha: 0 }, tGo1 + 1.7);

  // ── 第二站：括号 ──
  go(tGo1, 1, 1.6);
  const L1 = h('div', 'cl-stage', st1);                     // 会被板擦扫掉的一层：多数语言那一行
  const l1Lab = P.lab(L1, 300, 176, '多数语言', 'plain');
  css(l1Lab, { fontSize: '36px' });
  const l1Code = P.strip(L1, 300, 350, ['print', 0, '(', 0, '"Hello"', 0, ')', 0], { th: 140, fs: 76, gap: 18 });
  const rm = P.plate(st1, 300, 226, 900, 92, 'paper');       // 备注卡放在代码上方，别挡住教鞭的路
  const rmTx = P.lab(rm, 34, 24, '调用要写括号', 'plain');
  css(rmTx, { fontSize: '44px' });

  const l2Lab = P.lab(st1, 300, 176, 'MiniScript', 'plain');
  css(l2Lab, { fontSize: '36px' });
  const l2Code = P.strip(st1, 300, 350, ['print', 0, '"Hello"', 1], { th: 140, fs: 76, gap: 18 });
  const l3Code = P.strip(st1, 300, 350, ['print', 0, 'ceil', 1, '(', 0, 'rnd', 0, '*', 1, '10', 1, ')', 0], { th: 140, fs: 76, gap: 18 });

  const parenX = 300 + (l1Code.toks[1].offsetLeft + l1Code.toks[3].offsetLeft + l1Code.toks[3].offsetWidth) / 2;
  const printX = 300 + (l3Code.toks[0].offsetLeft + l3Code.toks[0].offsetWidth) / 2;
  const ceilX = 300 + (l3Code.toks[2].offsetLeft + l3Code.toks[6].offsetLeft + l3Code.toks[6].offsetWidth) / 2;

  P.hot([l1Lab, l1Code.el, rm], 45.54, { d: 0.25, hold: 0.3 });
  snd('pop', 45.54);
  P.on(l1Code.el, T('a3', '括'), T('a3', '括') + 0.55);      // 「都要写括号」：整行翻深色，括号点亮
  snd('blip', T('a3', '括'));
  keyed(l1Code.toks[1]).at(T('a3', '括'), { cls: 'tk arg' });
  keyed(l1Code.toks[3]).at(T('a3', '括'), { cls: 'tk arg' });
  keyed(rmTx).at(T('a4', '里'), { html: '整条语句就是调用' });   // 「调用是整条语句时」
  P.on(rm, T('a4', '里'), T('a4', '里') + 0.55);
  snd('blip', T('a4', '里'));
  P.erase(L1, 51.25, 0.9);                                // 板擦把括号连同这一行擦掉
  P.hot([l2Lab, l2Code.el], 52.2, { d: 0.25, hold: 0.3 });  // MiniScript：print "Hello"，括号没了
  snd('pop', 52.2);
  keyed(rmTx).at(T('a5', '嵌'), { html: '嵌在别的表达式里' });   // 「调用嵌在别的表达式里时」
  P.on(rm, T('a5', '嵌'), T('a5', '嵌') + 0.55);
  snd('blip', T('a5', '嵌'));
  snd('blip', T('a5', '括'));                                 // 「仍然要写括号」
  hide(l2Code.el, 56.3, { y: 0, d: 0.15 });
  P.hot(l3Code.el, 56.45, { d: 0.25, hold: 0.3 });            // 这一行登场：print ceil(rnd * 10)
  snd('pop', 56.45);
  keyed(rmTx).at(T('a6', '最'), { html: '最外层' });               // 「最外层的 print 不写括号」
  P.on(rm, T('a6', '最'), T('a6', '最') + 0.55);
  keyed(l3Code.toks[0]).at(T('a6', '最'), { cls: 'tk arg' });
  snd('blip', T('a6', '最'));
  keyed(rmTx).at(T('a7', '里'), { html: '里面的 ceil' });          // 「里面的 ceil 要写」
  P.on(rm, T('a7', '里'), T('a7', '里') + 0.55);
  keyed(l3Code.toks[0]).at(T('a7', '里'), { cls: 'tk' });
  keyed(l3Code.toks[2]).at(T('a7', '里'), { cls: 'tk arg' });
  keyed(l3Code.toks[6]).at(T('a7', '里'), { cls: 'tk arg' });
  snd('chime', T('a7', '里'));
  tl.set(st1, { autoAlpha: 0 }, tGo2 + 1.7);

  // ── 第三站：手册第 6 页 ──
  go(tGo2, 2, 1.6);
  const man = P.card(st2, 110, 175, 1010, 167, { src: 'design/manual-p06.png', size: [1224, 1584], crop: [120, 578, 994, 125], credit: 'MiniScript 手册 v2.0 · 第 6 页' });
  css(man.querySelector('.src'), { color: 'var(--mute)' });   // 出处行在白纸上，要比黑板上的粉笔色深
  const z1 = P.card(st2, 1250, 175, 475, 145, { src: 'design/manual-p06.png', size: [1224, 1584], crop: [128, 654, 205, 46] });
  const z2 = P.card(st2, 1250, 175, 357, 190, { src: 'design/manual-p06.png', size: [1224, 1584], crop: [220, 654, 106, 46] });

  show(man, 65.45, { d: 0.3, y: 16 });
  snd('pop', 65.45);
  show(z1, 67.3, { d: 0.25, y: 12 });
  snd('blip', 67.3);
  hide(z1, 68.54, { y: 0, d: 0.2 });
  show(z2, 68.6, { d: 0.25, y: 12 });
  snd('pop', 68.6);
  M.emote(68.7, 'q', { hold: 1.2 });
  P.erase(st2, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：走位与教鞭 ──
  M.move(34.2, 700, 955, { d: 0.9 });
  M.look(T('a1', '关'), 500, 280);
  M.point(T('a1', '关') - 0.2, 560, 396);
  M.unpoint(T('a1', '控') - 0.3);
  M.move(T('a1', '控') - 0.1, 1400, 955, { d: 0.9 });
  M.point(T('a1', '控') + 0.2, 1300, 396);
  M.unpoint(T('a2') - 0.2);
  M.face(T('a2'), 'think');
  M.unpoint(tGo1 - 0.3);
  M.move(41.2, 620, 955, { d: 0.9 });
  M.point(41.7, 430, 524);
  M.face(41.7, 'wink');

  M.move(45.6, 900, 955, { d: 0.7 });
  M.point(T('a3', '括') - 0.2, parenX, 504);
  M.face(T('a4', '调'), 'think');
  M.pose(51.1, 'present', { d: 0.3 });
  M.unpoint(51.2);
  M.point(52.4, printX, 504);
  M.point(T('a5', '嵌'), 800, 504);
  M.point(T('a5', '括'), ceilX, 504);
  M.point(T('a6', '最'), printX, 504);
  M.face(T('a6', '最'), 'determined');
  M.point(T('a7', '里'), ceilX, 504);

  M.unpoint(tGo2 - 0.3);
  M.move(65.5, 1150, 955, { d: 0.8 });
  M.point(66.2, 600, 356);
  M.look(T('a8', '读'), 500, 250);
  M.point(T('a8', '分'), 600, 356);
  M.point(T('a9'), 1500, 379);
  M.face(T('a9'), 'think');
});
