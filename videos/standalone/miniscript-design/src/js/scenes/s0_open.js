// 开场：两站。
// 第一站（o1–o4）：片名用粉笔写在黑板上——镜头横移进来时它已经在板上。
//   o1 亮出官网首页的标题区（真实截图），旁边挂一张术语注解：MiniScript 是一门 2017 年发布的脚本语言；
//   o2 换上 MiniScript 手册的封面（真实渲染），封面上作者署名的一行露出来：Joe Strout；
//   o3–o4 吉祥物用教鞭指封面上印着的那句话 the world's easiest computer language
//      （只此一处出处，是作者印在封面上的自我评价，不是测量结果）。
// 第二站（o5–o9）：开头那两行代码上下排开，上面一行 print(2 + 1) * 2，下面一行 print (2 + 1) * 2，
//   多出来的那个空格画成橙色空格格；真实的运行输出打在终端板上：上面一行先打出 3 再报错，下面一行打出 6；
//   吉祥物用教鞭点住那个空格、头顶冒问号；最后官网的吉祥物标志（真实素材）与台上的讲解角色并排。
// 事实依据：research/FACTS.md 第 7 稿 o1–o9；运行输出逐字取自 research/lab/out_05_call.txt 的 c4、c3；
//   真实素材与许可见 research/MATERIALS.md。
// 节奏：板面上每不到 2 秒有一次成块的变化（像素静止检查量的是整帧平均差：浅色块整块翻深色、或整块出现/消失最稳）；
//   每段文字从完整可读到被收走要留够 1.5 秒 + 字数 ÷ 5（可读时长检查）。
scene('open', ({ root, s }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });

  // ── 第一站：片名、官网首页、手册封面 ──
  // 片名：粉笔字，镜头横移进来时已经在板上（不淡入）
  const tMain = P.chalk(st0, 120, 162, 'MiniScript');
  css(tMain, { fontSize: '76px' });
  P.chalk(st0, 124, 266, '最简单的编程语言：语法设计和实现', 'g');

  // 术语注解：文案里带星号的 MiniScript，第一次出现的那句说完时它要在场
  const def = P.def(st0, 120, 356, 760, 'MiniScript', '一门脚本语言，2017 年发布；作者 <b>Joe Strout</b>。', { gloss: 'MiniScript' });

  // 官网首页的标题区（真实截图，已核对的裁切）
  const home = P.card(st0, 960, 160, 770, 162, {
    src: 'design/site-home.png', size: [1280, 1000], crop: [288, 72, 580, 92],
    credit: 'MiniScript 官网首页（miniscript.org）',
  });
  // 手册封面：标题与封面上的那句话（真实渲染）
  const cover = P.card(st0, 960, 160, 478, 295, {
    src: 'design/manual-cover.png', size: [1224, 1584], crop: [120, 180, 840, 460],
    credit: 'MiniScript 手册封面',
  });
  // 封面上作者署名的一行
  const byline = P.card(st0, 1460, 165, 356, 151, {
    src: 'design/manual-cover.png', size: [1224, 1584], crop: [115, 748, 210, 68],
    credit: '手册封面署名',
  });
  // 只看封面上那句话（放大）
  const zoom = P.card(st0, 960, 160, 870, 194, {
    src: 'design/manual-cover.png', size: [1224, 1584], crop: [120, 480, 860, 150],
    credit: 'MiniScript 手册封面',
  });

  for (const c of [home, cover, byline, zoom]) css(c.querySelector('.src'), { color: '#505050' });

  const tA = T('o1', 'MiniScript') + 0.18;            // 官网首页亮出来
  P.hot(home, tA, { d: 0.2, hold: 0.3 }); snd('pop', tA);
  const tD = T('o1', '脚本语言');                      // 术语注解上场
  P.hot(def.el, tD, { d: 0.2, hold: 0.3 }); snd('pop', tD);
  const tD2 = T('o1', '发布') - 0.45;                 // 说到年份，注解卡翻一下
  P.on(def.el, tD2, tD2 + 0.85, { cls: 'k-lit' }); snd('blip', tD2);
  const tH = T('o2') + 0.08;                          // 换成手册封面
  hide(home, tH, { y: 0, d: 0.15 }); snd('pop', tH);
  const tC = tH + 0.25;
  P.hot(cover, tC, { d: 0.2, hold: 0.3 }); snd('pop', tC);
  const tBy = T('o2', '是') - 0.4;                    // 署名一行露出来
  P.hot(byline, tBy, { d: 0.2, hold: 0.3 }); snd('chime', tBy);
  const tByH = T('o3');                               // 话题转到封面上那句话：术语注解收掉
  hide(def.el, tByH, { y: 0, d: 0.15 }); snd('pop', tByH);
  const tZ = T('o4') - 0.9;                           // 只看那句话（放大）
  hide(cover, tZ, { y: 0, d: 0.15 });
  hide(byline, tZ, { y: 0, d: 0.15 });
  P.hot(zoom, tZ + 0.1, { d: 0.2, hold: 0.3 }); snd('pop', tZ);

  // ── 第二站：开头那两行代码与真实的运行输出 ──
  const labTop = P.lab(st1, 120, 156, '上面一行', 'plain');
  const A = P.strip(st1, 120, 196, ['print(2 + 1) * 2'], { th: 100, fs: 68, gap: 20 });
  const labBot = P.lab(st1, 120, 302, '下面一行', 'plain');
  const B = P.strip(st1, 120, 342, ['print', 0, '(2 + 1) * 2', 1], { th: 100, fs: 68, gap: 20 });
  // 终端板按回显的结构排：脚本名一行、代码一行、输出跟在后面（MiniScript 2.0 的命令行没有 "> " 提示符，见 README「交付」）
  const TERM = P.term(st1, 960, 180, [
    { t: 'c4.ms', cls: 'dim' },
    'print(2 + 1) * 2',
    '3',
    { t: "Runtime Error: Uncaught Type error: can't apply", cls: 'err' },
    { t: "'*' to null and number [c4.ms line 1]", cls: 'err' },
    { t: 'c3.ms', cls: 'dim' },
    'print (2 + 1) * 2',
    '6',
  ], { fs: 26 });
  for (const r of TERM.rows) vanish(r, 0);
  const logo = P.minnie(st1, 900, 185, 256);
  const labLogo = P.lab(st1, 900, 450, '官网标志', 'plain');
  const labMascot = P.lab(st1, 1180, 462, '按官网吉祥物重绘', 'plain');

  const tGo = Tend('o4') - 0.34;                      // 镜头换到第二站
  go(tGo, 1, 1.6);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  const tS = tGo + 1.65;                              // 上面一行
  P.hot(A.el, tS, { d: 0.2, hold: 0.3 }); snd('pop', tS);
  const tS2 = tS + 0.75;                              // 下面一行
  P.hot(B.el, tS2, { d: 0.2, hold: 0.3 }); snd('pop', tS2);
  const tSp = T('o5', '空');                          // 多出来的那个空格
  tl.fromTo(B.gaps[0], { scale: 1 }, { scale: 1.6, duration: 0.3, ease: 'back.out(2.5)' }, tSp);
  tl.to(B.gaps[0], { scale: 1, duration: 0.3, ease: 'power2.inOut' }, tSp + 0.9);
  snd('blip', tSp);
  const tF = T('o5', '结');                           // 两行一起翻深色
  P.on([A.el, B.el], tF, null, {}); snd('blip', tF);

  const tTerm = T('o6', '上') + 0.05;                 // 终端板亮出来
  P.hot(TERM.el, tTerm, { cls: 'k-lit', d: 0.2, hold: 0.3 }); snd('pop', tTerm);
  const tType = T('o6', '航') + 0.1;                  // 敲出上面那一行
  appear(TERM.rows[0], tType); appear(TERM.rows[1], tType);
  // 逐字敲出上面那一行：每个字一个行内片段，按时间显隐（整行文字从头到尾不变，可读时长检查不会把半截字当成独立段落）
  const typed = [...TERM.rows[1].textContent].map((ch) => h('span', '', TERM.rows[1], ch));
  F((t) => { const k = (t - tType) * 26; typed.forEach((sp, i) => { sp.style.opacity = k >= i + 0.5 ? 1 : 0; }); });
  for (let i = 0; i < typed.length; i += 2) sfx('key', tType + i / 26, { g: 1 });
  const t3 = T('o6', '三');                           // 打出 3
  appear(TERM.rows[2], t3); snd('chime', t3);
  const tErr = T('o6', '报');                         // 报错：终端整块翻成暗红
  appear(TERM.rows[3], tErr); appear(TERM.rows[4], tErr + 0.12);
  P.on(TERM.el, tErr, T('o7', '航') + 0.05, { cls: 'k-err' }); snd('error', tErr);
  const tType2 = T('o7', '航') + 0.05;                // 下面那一行整行出现（不逐字敲，见下）
  appear(TERM.rows[5], tType2); appear(TERM.rows[6], tType2); snd('pop', tType2);
  const t6 = T('o7', '六');                           // 打出 6
  appear(TERM.rows[7], t6); snd('chime', t6);

  const tQ = T('o8', '空');                           // 教鞭点住那个空格，头顶冒问号
  const tNote = T('o8', '格') + 0.1;                  // 老师在黑板上写一句
  const note = P.chalk(st1, 110, 462, '只差一个空格', 'o');
  css(note, { fontSize: '48px' });
  P.hot(note, tNote, { d: 0.2, hold: 0.3 }); snd('tick', tNote);
  const tLit = T('o8', '为') + 0.3;                   // 两行代码整块翻亮
  P.on([A.el, B.el], tLit, null, { cls: 'k-lit' }); snd('blip', tLit);

  const tClear = T('o9') + 1.2;                       // 讲完的两行代码从黑板上收走
  hide(A.el, tClear, { y: 0, d: 0.15 });
  hide(B.el, tClear + 0.05, { y: 0, d: 0.15 });
  hide(labTop, tClear + 0.1, { y: 0, d: 0.15 });
  hide(labBot, tClear + 0.15, { y: 0, d: 0.15 });
  hide(note, tClear + 0.2, { y: 0, d: 0.15 });
  snd('whoosh', tClear);
  const tLogo = T('o9') - 0.35;                       // 官网标志上屏
  hide(TERM.el, tLogo, { y: 0, d: 0.15 }); snd('pop', tLogo);
  P.hot(logo, tLogo + 0.05, { d: 0.2, hold: 0.3 }); snd('pop', tLogo + 0.05);
  P.hot(labLogo, tLogo + 0.12, { d: 0.2, hold: 0.3 }); snd('blip', tLogo + 0.12);
  P.hot(labMascot, tLogo + 0.2, { d: 0.2, hold: 0.3 }); snd('blip', tLogo + 0.2);

  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：讲第一站时站在黑板前指给观众看，讲第二站时教鞭点住那个空格，最后指自己 ──
  M.move(0.05, 560, 955, { d: 0.9 });
  M.look(T('o1', 'MiniScript') + 0.2, 300, 240);
  M.point(T('o1', '脚本语言'), 420, 500);
  M.face(T('o1', '发布') - 0.05, 'happy');
  M.unpoint(T('o2') + 0.1);
  M.move(T('o2') + 0.38, 1050, 955, { d: 0.85 });
  M.move(T('o2', '是') - 0.35, 1560, 955, { d: 0.85 });
  M.point(T('o2', 'Joe') - 0.1, 1650, 330);
  M.unpoint(T('o3') + 0.1);
  M.move(T('o3') + 0.5, 1150, 955, { d: 0.85 });
  M.point(T('o4') - 0.1, 1050, 336);
  M.face(T('o4', '最'), 'determined');
  M.point(11.1, 1010, 336);
  M.move(11.2, 740, 955, { d: 0.85 });
  M.unpoint(tGo - 0.1);
  M.move(tGo + 1.7, 700, 955, { d: 0.9 });
  M.look(T('o5', '航') + 0.3, 350, 300);
  M.face(T('o5', '空'), 'think');
  M.pose(T('o5', '结') - 0.1, 'shrug', { d: 0.3 });
  M.pose(T('o5', '同') - 0.05, 'rest', { d: 0.3 });
  M.move(T('o6', '三') - 0.35, 1100, 955, { d: 0.85 });
  M.look(T('o6', '航') + 0.2, 1250, 300);
  M.face(T('o6', '三') - 0.05, 'happy');
  M.face(T('o6', '报'), 'surprised');
  M.jump(T('o6', '报'), { h: 64 });
  M.emote(T('o6', '报') + 0.05, 'ex', { hold: 0.5 });
  M.look(T('o7', '航') + 0.2, 1250, 300);
  M.face(T('o7', '六') - 0.05, 'happy');
  M.pose(T('o7', '六') - 0.05, 'cheer');
  M.jump(T('o7', '六'), { h: 56 });
  M.move(T('o8', '空') - 0.5, 700, 955, { d: 0.85 });
  M.point(tQ + 0.45, 380, 456);   // 等吉祥物走回空格下方再举鞭
  M.emote(tQ, 'q', { hold: 1.8 });
  M.unpoint(T('o9') - 0.6);
  M.move(T('o9') + 0.12, 1330, 955, { d: 0.9 });
  M.pose(T('o9') + 0.2, 'present', { d: 0.35 });
  M.face(T('o9', '物') - 0.05, 'happy');
  M.pose(Tend('o9') - 0.1, 'wave', { d: 0.3 });
});
