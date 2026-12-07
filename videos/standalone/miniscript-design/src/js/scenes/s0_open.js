// 开场：两站。第 9 稿——第一句就点名 MiniScript，再给谜题，然后交代它省掉了什么、吉祥物是谁、这一片要回答什么。
// 第一站（o1–o4）：说到「MiniScript」时术语卡在黑板左上角上屏，说到「是一门编程语言」时整块翻成深青；说到「两行代码」时术语卡退回浅色，
//   两行代码 print(2 + 1) * 2 与 print (2 + 1) * 2 和右边两块终端一起上屏（终端里先只有脚本名和那一行代码）。
//   o1 说到「只差」时橙色空格格亮出来，说到「空格」时放大一下；o2 上面一行点亮，终端打出真实的回显：先 3（终端整块翻成深青），再报错（翻成暗红并保持）；
//   o3 下面一行点亮，终端打出 6（终端整块翻成深青并保持）；o4 吉祥物走到两行代码右边举鞭，两行一起点亮，头顶冒问号。
// 第二站（o5–o9）：手册封面（真实渲染）；o6 放大封面上印着的那句话；o7 print("Hello") 的括号被擦掉；
//   o7 说到「调用函数时」在 print 下面挂出「函数名」；o8 官网首页的标志图（真实素材）与讲解角色并排；
//   o9 两个空位下面括出「省下的括号」，再摆上一块问号牌。
// 事实依据：research/FACTS.md 第 9 稿 o1–o9（对应第 8 稿的 o1–o9）；
//   运行输出逐字取自 research/lab/out_05_call.txt 的 c4、c3；真实素材与许可见 research/MATERIALS.md。
// 节奏：板面上每不到 2.5 秒有一次成块的变化（整块出现、整块翻色、镜头换站、板擦）；元素出现时是它本来的浅色，
//   讲到时整块翻成深青并保持到这句话说完，不做一闪而过的翻色。
scene('open', ({ root, s }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N, { enter: false });   // 开场不做进场横移：第一帧就是黑板
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo = T('o5') - 0.45;                       // 镜头换到第二站（o4 说完之后起步）

  // ── 第一站：术语卡、两行代码与真实的运行输出 ──
  // 术语卡：开场第一句就点名，画面要自己交代它是什么
  const def = P.def(st0, 110, 146, 520, 'MiniScript', '一门脚本语言 · miniscript.org', { gloss: 'MiniScript' });
  css(def.el, { padding: '8px 26px 10px' }); css(def.t, { fontSize: '44px' }); css(def.d, { fontSize: '24px', marginTop: '4px' });
  // 两行都是完整的代码；只有下面一行在 print 后面多一个橙色空格格
  const A = P.strip(st0, 110, 284, ['print(2 + 1) * 2'], { th: 100, fs: 64, gap: 0 });
  const B = P.strip(st0, 110, 406, ['print', 0, '(2 + 1) * 2', 1], { th: 100, fs: 64, gap: 20 });
  const G = B.gaps[0];
  const gapX = B.el.offsetLeft + G.offsetLeft + G.offsetWidth / 2;
  const yDef = def.el.offsetTop + def.el.offsetHeight + 10, yA = A.el.offsetTop + A.el.offsetHeight + 10, yB = B.el.offsetTop + B.el.offsetHeight + 10;   // 教鞭指在元素下沿外 10 px
  // 终端板按回显的结构排：脚本名一行、代码一行、输出跟在后面（MiniScript 2.0 的命令行没有 "> " 提示符，见 README「交付」）
  const TA = P.term(st0, 960, 172, [
    { t: 'c4.ms', cls: 'dim' },
    'print(2 + 1) * 2',
    '3',
    { t: "Runtime Error: Uncaught Type error: can't apply", cls: 'err' },
    { t: "'*' to null and number [c4.ms line 1]", cls: 'err' },
  ], { fs: 24 });
  const TB = P.term(st0, 960, 410, [
    { t: 'c3.ms', cls: 'dim' },
    'print (2 + 1) * 2',
    '6',
  ], { fs: 24 });
  for (const r of [...TA.rows, ...TB.rows]) vanish(r, 0);
  const pulse = (t) => {                             // 空格格放大一下再回到原样
    tl.fromTo(G, { scale: 1 }, { scale: 1.5, duration: 0.3, ease: 'back.out(2.5)', immediateRender: false }, t);
    tl.to(G, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, t + 0.9);
  };

  const tDef = T('o1') - 0.1;                       // 「MiniScript」：术语卡上屏
  P.in(def.el, tDef); snd('pop', tDef);
  const tLit = T('o1', '编') - 0.1;                // 「编程语言」：术语卡整块翻成深青
  const tTwo = T('o1', '两') - 0.1;                // 「两行代码」：术语卡退回浅色，两行代码与两块终端上屏
  P.on(def.el, tLit, tTwo - 0.2, { d: 0.12 }); snd('blip', tLit);
  P.in([A.el, B.el], tTwo, { stagger: 0.12 }); snd('pop', tTwo);
  show(TA.el, tTwo + 0.2, { d: 0.25, y: 0 }); show(TB.el, tTwo + 0.3, { d: 0.25, y: 0 }); snd('pop', tTwo + 0.2);
  appear(TA.rows[0], tTwo + 0.55); appear(TA.rows[1], tTwo + 0.55);
  appear(TB.rows[0], tTwo + 0.65); appear(TB.rows[1], tTwo + 0.65);
  const tOnly = T('o1', '只');                       // 「只差一个空格」：空格格这时才亮出来
  P.pop(G, tOnly, { s: 1.3 }); snd('pop', tOnly);
  const tSp = T('o1', '空');                         // 「空格」：放大一下
  pulse(tSp); snd('blip', tSp);

  const tA = T('o2') - 0.1;                          // 上面一行：整行点亮，保持到 o3
  P.on(B.el, tOnly, tA); snd('blip', tOnly);         // 「只差一个空格」：带空格的那一行点亮，空格格同时亮出来；说到「上面一行」时退回浅色
  P.on(A.el, tA, T('o3') - 0.15); snd('blip', tA);    // 「上面一行」：上面一行点亮，保持到 o3
  const t3 = T('o2', '三');                          // 先打印 3
  appear(TA.rows[2], t3); snd('chime', t3);
  const tErr = T('o2', '报');                        // 然后报错：终端整块翻成暗红，保持到换站
  appear(TA.rows[3], tErr); appear(TA.rows[4], tErr + 0.12);
  P.on(TA.el, t3, tErr, { cls: 'k-lit', d: 0.15 });   // 打出 3：终端整块翻成浅底绿字（与另一块终端同一套）；下一句「报错」时接着翻成暗红
  P.on(TA.el, tErr, tGo, { cls: 'k-err' }); snd('error', tErr);

  const tB = T('o3') - 0.1;                          // 下面一行：整行点亮，保持到 o4
  P.on(B.el, tB, T('o4') - 0.15); snd('blip', tB);
  const t6 = T('o3', '六');                          // 打印 6：终端整块翻成浅底绿字，保持到换站
  appear(TB.rows[2], t6); snd('chime', t6);
  P.on(TB.el, t6, tGo, { cls: 'k-lit', d: 0.15 });

  const tQ = T('o4', '空');                          // 「一个空格」
  pulse(tQ); snd('blip', tQ);
  P.hl(G, tQ, tGo);
  const tWhy = T('o4', '凭') - 0.1;                  // 「凭什么」：两行一起点亮——差别只在那个空格
  P.on([A.el, B.el], tWhy, tGo); snd('blip', tWhy);

  go(tGo, 1, 1.6);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  // ── 第二站：这门语言的手册封面上那句话、省括号的规矩、吉祥物是谁 ──
  const tIn = tGo + 1.65;                            // 镜头停稳后才摆上内容
  const cover = P.card(st1, 110, 168, 500, 305, {
    src: 'design/manual-cover.png', size: [1224, 1584], crop: [120, 180, 840, 460],
    credit: 'MiniScript 手册封面',
  });
  // 只看封面上印着的那句话（放大）：the world's easiest computer language
  const zoom = P.card(st1, 690, 176, 1000, 217, {
    src: 'design/manual-cover.png', size: [1224, 1584], crop: [120, 480, 860, 150],
    credit: 'MiniScript 手册封面 · 封面上的那句话',
  });
  const zbox = P.box(st1, 694, 180, 992, 169, 'acc');
  zbox.dataset.name = '粉笔框';                    // 起名：检查工具靠 data-name 看见只有描边的框
  for (const c of [cover, zoom]) css(c.querySelector('.src'), { color: '#505050' });
  // print("Hello")：把括号做成单独的记号，擦掉后留下 print "Hello"
  const line = P.strip(st1, 690, 250, ['print', 0, '(', 0, '"Hello"', 0, ')', 0], { th: 120, fs: 76, gap: 4, tp: 4 });
  line.gaps.forEach((g) => { g.style.display = 'none'; });
  const tokX = (i) => line.el.offsetLeft + line.toks[i].offsetLeft + line.toks[i].offsetWidth / 2;
  const lpX = tokX(1), rpX = tokX(3);
  const ghost = [lpX, rpX].map((x) => { const g = P.box(st1, x - 27, 260, 54, 100, 'dash'); g.dataset.name = '空位'; return g; });   // 括号被擦掉后留下的空位
  // o7：print 下面挂「函数名」（说到「调用函数时」）
  const brF = P.brk(st1, line.el.offsetLeft + line.toks[0].offsetLeft, 374, line.toks[0].offsetWidth, '');
  brF.dataset.name = '括线';
  const labF = P.lab(st1, line.el.offsetLeft + line.toks[0].offsetLeft + line.toks[0].offsetWidth / 2, 398, '函数名', '', 'c');
  // o9：两个空位下面括出「省下的括号」
  const brG = P.brk(st1, lpX - 30, 380, rpX - lpX + 60, 'acc');
  brG.dataset.name = '括线';
  const labG = P.lab(st1, (lpX + rpX) / 2, 404, '省下的括号', 'acc', 'c');
  // 官网首页的标志图（真实素材）
  const logo = P.minnie(st1, 150, 200, 290);
  const logoLab = P.chalk(st1, 150, 158, '官网标志 · miniscript.org', 'sm');
  // 如实标注：台上这位是按官网吉祥物仿制的讲解角色（图像模型生成），不是官网原图
  const meLab = P.chalk(st1, 1200, 592, '讲解角色：按官网吉祥物仿制 · AI 生成', 'sm');
  // 问号牌：省下的括号，是谁在背后补回来的
  const q = P.plate(st1, 1420, 250, 360, 120, 'paper');
  const qLab = P.lab(q, 180, 34, '?', 'plain', 'c');
  css(qLab, { fontSize: '56px', fontFamily: 'var(--mono)', fontWeight: '800' });

  P.in([cover], tIn); snd('pop', tIn);
  const tZoom = T('o5', '手') - 0.45;                // 说到「手册封面上写着」：放大封面上印着的那句话（留足读的时间）
  show(zoom, tZoom, { d: 0.25, y: 0 }); snd('pop', tZoom);
  const tSay = T('o6', '世');                        // 念到「世界上最容易」
  P.pop(zbox, tSay, { s: 1.03 }); snd('blip', tSay);

  const tRule = T('o7') - 0.3;                       // o7：收起那句话，摆上 print("Hello")
  hide(zoom, tRule, { y: 0, d: 0.2 }); hide(zbox, tRule, { y: 0, d: 0.2 }); snd('pop', tRule);
  show(line.el, tRule + 0.15, { d: 0.25, y: 0 }); snd('pop', tRule + 0.15);
  const tCall = T('o7', '调') - 0.1;                 // 「调用函数时」：print 下面挂出「函数名」，整行点亮
  P.pop(brF, tCall, { s: 1.04, sfx: false }); P.pop(labF, tCall + 0.1, { s: 1.04, sfx: false }); snd('pop', tCall);
  const tPar = T('o7', '括');                        // 「括号」
  keyed(line.toks[1]).at(tPar, { cls: 'tk arg' }); keyed(line.toks[3]).at(tPar, { cls: 'tk arg' });
  snd('blip', tPar);
  const tOmit = T('o7', '省');                       // 「可以省略」：括号淡出
  to(line.toks[1], tOmit, { opacity: 0, duration: 0.4, ease: 'power2.inOut' });
  to(line.toks[3], tOmit + 0.05, { opacity: 0, duration: 0.4, ease: 'power2.inOut' });
  P.on(line.el, tCall, tPar - 0.3); snd('chime', tCall);   // 「调用函数时」整行翻深青；讲到「括号」前退回浅色，括号的橙色才露得出来
  P.out([brF, labF], tOmit + 0.2, { stagger: 0.05, d: 0.2 });

  const tMe = T('o8') - 0.3;                         // o8：封面收起
  hide(cover, tMe, { y: 0, d: 0.2 }); snd('pop', tMe);
  const tLogo = T('o8', '官') - 0.2;                 // 「官网」：官网标志上屏
  P.in([logo, logoLab], tLogo, { stagger: 0.1 }); snd('chime', tLogo);
  const tMascot = T('o8', '吉') - 0.1;               // 「吉祥物」：如实标注上屏
  show(meLab, tMascot, { d: 0.25, y: 0 }); snd('pop', tMascot);

  const tGap = T('o9', '省');                        // o9：括号留下的两个空位
  P.pop(ghost[0], tGap, { s: 1.1 }); P.pop(ghost[1], tGap + 0.12, { s: 1.1 });
  P.pop(brG, tGap + 0.24, { s: 1.04, sfx: false }); P.pop(labG, tGap + 0.34, { s: 1.04, sfx: false }); snd('pop', tGap + 0.24);
  const tWho = T('o9', '谁');                        // 「是谁在背后补回来的」
  show(q, tWho, { d: 0.25, y: 0 }); snd('pop', tWho);
  const tWe = T('o9', '我');                         // 「我们一起看」：问号牌翻成深青
  P.on(q, tWe, null); snd('blip', tWe);

  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：第一帧就在黑板前；o1 先指术语卡，再指两行代码，o4 走到两行代码右边举鞭；第二站依次指封面、那句话、两个括号、官网标志 ──
  M.jump(0.06, { h: 40, d: 0.42, sfx: false });      // 开场前半秒先跳一下
  M.point(T('o1') + 0.4, def.el.offsetLeft + def.el.offsetWidth / 2, yDef);   // 「MiniScript」：指术语卡
  M.point(T('o1', '两') + 0.05, A.el.offsetLeft + A.el.offsetWidth / 2, yA);   // 「两行代码」：先指上面一行
  M.point(T('o1', '两') + 0.55, B.el.offsetLeft + B.el.offsetWidth / 2, yB);   // 再指下面一行
  M.unpoint(T('o1', '只') - 0.15);
  M.pose(T('o4') - 0.15, 'think', { d: 0.3 });
  M.move(T('o4') - 0.6, 640, 955, { d: 0.8 });
  M.point(T('o4', '空') + 0.3, gapX, yB);            // 等走到两行代码右边再举鞭（问号冒在代码条右端与终端板之间）
  M.emote(T('o4', '凭') + 0.1, 'q', { hold: 1.5 });
  M.unpoint(tGo - 0.15);
  M.move(tIn + 0.05, 900, 955, { d: 0.85 });
  M.point(T('o5', '手') - 0.1, 614, 370);             // 手册封面
  M.unpoint(T('o6') - 0.35);
  M.move(T('o6') - 0.3, 1150, 955, { d: 0.8 });
  M.point(T('o6') + 0.4, 1150, 416);                  // 封面上那句话
  M.unpoint(T('o7') - 0.35);
  M.move(T('o7') - 0.3, 1050, 955, { d: 0.8 });
  M.point(T('o7', '括') - 0.1, lpX, 382);             // 左括号
  M.point(T('o7', '省') - 0.1, rpX, 382);             // 右括号
  M.unpoint(T('o8') - 0.3);
  M.move(T('o8') - 0.25, 760, 955, { d: 0.8 });
  M.pose(T('o8', '官') - 0.05, 'present', { d: 0.3 });
  M.point(T('o8', '官') + 0.3, 452, 400);             // 官网标志
  M.unpoint(T('o9') - 0.2);
  M.move(T('o9') - 0.1, 1040, 955, { d: 0.8 });
  M.pose(T('o9', '谁') - 0.05, 'shrug', { d: 0.3 });
  M.pose(T('o9', '我') - 0.05, 'finger', { d: 0.3 });
});
