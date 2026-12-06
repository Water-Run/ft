// 第 01 章「括号去哪了」：两站。
// 第一站（a1–a4）：多数语言的一行 print("Hello")。
//   a1「括号」：两个括号记号换橙色，整条代码翻成深青并保持。
//   a2 念到 "Hello"：括线圈住它，标签「要打印的内容」；「括号里」："Hello" 换橙色。
//   a3「MiniScript」：上方标签换成「MiniScript」；「整条语句」：括线圈住整行，标签「整条语句就是一次调用」。
//   a4「省略」：两个括号淡出 0.4 秒，剩下 print "Hello"（中间空出一格）。
// 第二站（a5–a9）：一行 print ceil(rnd * 10)。
//   a5「嵌在」：整行点亮；「照样要写」：ceil 的两个括号换橙色。
//   a6「最外层」：最外层的 print 换橙色，标签「最外层：不写括号」。
//   a7「ceil」：里面的 ceil 换橙色，标签「里面：要写」。
//   a8：标签收走；手册第 6 页那句 except when the function call is the entire statement 上屏；「分辨」时整行再点亮。
//   a9：那个 "(" 记号旁出一个橙色大问号，吉祥物想不通。
// 事实依据：research/FACTS.md 第 8 稿 a1–a9；上屏代码逐字取自 FACTS（print("Hello")、print "Hello"、print ceil(rnd * 10)）；
//           手册第 6 页是真实素材（design/manual-p06.png），出处见 research/MATERIALS.md。
// 不闪烁：一律 P.in 淡入（浅色），讲到关键词时 P.on 整组翻色并保持到下一件事；不用 P.hot，不用 0.3–0.6 秒的短促 P.on。
//   记号换橙色用 class 'tk arg'：整条点亮时底色会换成 --on-bg（style.css），橙底被盖住。
//   所以这个记号自己管 --k：跟整条一样时 k=1，讲到它时把 k 放回 0，class 'tk arg' 的橙底（--base-bg）就露出来。
//   --k 由 P.on 按 t 算出，画面只由 t 决定（不用 tl.set 改颜色：那样一来回跳会显出旧颜色）。
scene('paren', ({ root, s, c0 }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0);
  const st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });

  const tGo = T('a5') - 0.25;                    // 换站：a5 开始前 0.25 秒，镜头走 1.6 秒
  const tIn0 = c0 + 0.45;                        // 第一站内容进场（章节牌落定之后）
  const tIn1 = tGo + 1.65;                       // 镜头到站后内容才进场

  const tA1 = T('a1', '括号');                   // 一对括号
  const tA2 = T('a2', '括号里');                 // 括号里是它要打印的内容
  const tA3a = T('a3', 'MiniScript');            // 轮到 MiniScript
  const tA3b = T('a3', '整条语句') - 0.25;        // 整条语句就是一次调用（提前一点点，这块字要看得完）
  const tA4 = T('a4', '省略');                   // 括号可以省略
  const tA5a = T('a5', '嵌在');                  // 调用嵌在别的算式里
  const tA5b = T('a5', '照样要写');               // 照样要写
  const tA6 = T('a6', '最外层');                  // 最外层的 print 不写括号
  const tA7 = T('a7', 'ceil');                   // 里面的 ceil 要写
  const tA8 = T('a8', '分辨');                   // 程序得自己分辨
  const tA9 = T('a9');                           // 一个括号到底属于谁

  // 记号换橙色：tLit 是整条点亮的时刻（记号跟着整条一样），tOn 是讲到它的时刻（k 退回 0，橙底露出来）。
  const argOn = (tok, tLit, tOn) => {
    P.on(tok, tLit, tOn);
    keyed(tok).at(tOn, { cls: 'tk arg' });
  };
  // 记号还原：k 回到 1，字色跟着整条（深青底上的白字）。
  const argOff = (tok, tRev, tEnd) => {
    P.on(tok, tRev, tEnd == null ? null : tEnd);
    keyed(tok).at(tRev, { cls: 'tk' });
  };
  // 整条点亮之前就上桌的记号（比如第一站那对括号）：把它的 k 钉在 0，class 一换就是橙的。
  const argStatic = (tok, tOn) => {
    tok.style.setProperty('--k', '0');
    keyed(tok).at(tOn, { cls: 'tk arg' });
  };

  // ── 第一站：多数语言的一行 print("Hello") ──
  P.plaque(st0, s.chap, c0 + 0.12);
  const lab1 = P.lab(st0, 300, 166, '多数语言', 'plain');
  css(lab1, { fontSize: '40px' });
  const code1 = P.strip(st0, 300, 226, ['print', 0, '(', 0, '"Hello"', 0, ')', 0], { th: 180, fs: 104, gap: 4, tp: 4 });
  code1.gaps.forEach((g) => css(g, { display: 'none' }));   // 这一行里没有空格格
  const kPrint = code1.toks[0], kOpen = code1.toks[1], kHello = code1.toks[2], kClose = code1.toks[3];
  const brkHello = P.under(st0, code1, 428, 2, 2, '要打印的内容', { cls: 'acc', tcls: 'acc' });
  const brkAll = P.under(st0, code1, 428, 0, 3, '整条语句就是一次调用', { cls: 'acc', tcls: 'acc' });

  P.in(code1.el, tIn0);
  snd('pop', tIn0);
  P.in(lab1, tIn0 + 1.45);                       // 上方标签晚一点补上，像在黑板上写出来的
  snd('pop', tIn0 + 1.45);

  argStatic(kOpen, tA1);                         // 一对括号：换橙色
  argStatic(kClose, tA1);
  P.on(code1.el, tA1, null);                     // 整条点亮（深青），保持到下一站
  snd('blip', tA1);

  const tHello = T('a2', 'Hello') - 0.1;        // 念到 "Hello"：圈住它
  P.in([brkHello.brk, brkHello.lab], tHello, { stagger: 0.08 });
  snd('pop', tHello);
  argOn(kHello, tA1, tA2);                       // 「括号里」：是它要打印的内容
  snd('blip', tA2);

  keyed(lab1).at(tA3a, { html: 'MiniScript' });  // 上方标签换成 MiniScript
  argOff(kHello, tA3a);                          // 讲的不再是内容，是整条语句
  snd('blip', tA3a);

  P.out([brkHello.brk, brkHello.lab], tA3b - 0.25, { d: 0.25 });   // 先收干净再摆新的：两个标签同位，对调时不能叠在一起
  P.in([brkAll.brk, brkAll.lab], tA3b, { stagger: 0.08 });
  snd('pop', tA3b);                               // 整条语句就是一次调用

  P.out([kOpen, kClose], tA4, { d: 0.4 });        // 两个括号淡出
  tl.set(kOpen, { display: 'none' }, tA4 + 0.4); // 括号没了，这行收拢
  tl.set(kClose, { display: 'none' }, tA4 + 0.4);
  keyed(kHello).at(tA4 + 0.4, { html: ' "Hello"' });   // print 和 "Hello" 之间空出一格
  snd('pop', tA4);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  // ── 第二站：print ceil(rnd * 10) ──
  go(tGo, 1, 1.6);
  const lab2 = P.lab(st1, 280, 152, 'MiniScript', 'plain');      // 标签在代码条上沿之上留出 10px，不压在条的边上
  css(lab2, { fontSize: '36px' });
  const code2 = P.strip(st1, 280, 206, ['print', 0, 'ceil', 1, '(', 0, 'rnd ', 0, '*', 0, ' 10', 0, ')', 0],
    { th: 170, fs: 88, gap: 4, tp: 4, gw: 46 });
  code2.gaps.forEach((g, i) => css(g, { display: i === 0 ? 'block' : 'none' }));  // 只留 print 与 ceil 之间的空格格
  const kPrint2 = code2.toks[0], kCeil = code2.toks[1], kOpen2 = code2.toks[2], kClose2 = code2.toks[6];
  const brkOut = P.under(st1, code2, 396, 0, 0, '最外层：不写括号', { cls: 'acc', tcls: 'acc' });
  const brkIn = P.under(st1, code2, 396, 1, 6, '里面：要写', { cls: 'acc', tcls: 'acc' });

  P.in([code2.el, lab2], tIn1, { stagger: 0.12 });
  snd('pop', tIn1);

  P.on(code2.el, tA5a, T('a8') + 0.3);           // 整行点亮；a8 手册上屏前退回浅色
  snd('blip', tA5a);
  argOn(kOpen2, tA5a, tA5b);                     // 照样要写：ceil 的两个括号换橙色
  argOn(kClose2, tA5a, tA5b);
  snd('blip', tA5b);

  P.in([brkOut.brk, brkOut.lab], T('a6'), { stagger: 0.08 });     // 「比如这一行」：先标出最外层
  snd('pop', T('a6'));
  argOn(kPrint2, tA5a, tA6);                     // 「最外层」：print 换橙色
  snd('blip', tA6);

  P.out([brkOut.brk, brkOut.lab], T('a7'), { d: 0.3 });
  P.in([brkIn.brk, brkIn.lab], T('a7'), { stagger: 0.08 });       // 「里面的 ceil」：先标出里面这一层
  snd('pop', T('a7'));
  argOff(kPrint2, tA7, T('a8') + 0.3);           // 讲的是里面的 ceil
  argOn(kCeil, tA5a, tA7);
  snd('blip', tA7);

  P.out([brkIn.brk, brkIn.lab], T('a8') + 1.2, { d: 0.4 });      // a8：标签收走
  const man = P.card(st1, 280, 470, 1010, 167, {
    src: 'design/manual-p06.png', size: [1224, 1584], crop: [120, 578, 994, 125],
    credit: 'MiniScript 手册 v2.0 · 第 6 页',
  });
  css(man.querySelector('.src'), { color: 'var(--mute)' });      // 出处行在白纸上，要比黑板上的粉笔色深
  P.in(man, T('a8') + 1.6);
  snd('pop', T('a8') + 1.6);
  P.on(code2.el, tA8, null);                     // 「分辨」：整行代码再点亮
  P.on(kPrint2, tA8, null);                      // print 的字色也跟着回到白字
  snd('blip', tA8);

  const q = P.chalk(st1, 0, 148, '?', 'o');       // 那个 "(" 记号旁的橙色问号：整块放在代码条上沿之上，不跨在条边上
  css(q, { fontSize: '56px', lineHeight: '1' });
  css(q, { left: (code2.el.offsetLeft + kOpen2.offsetLeft + kOpen2.offsetWidth + 10) + 'px' });
  P.in(q, tA9);
  snd('pop', tA9);

  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：站在代码右边讲，指到哪一块就跟到哪一块 ──
  const mid = (tok) => code1.el.offsetLeft + tok.offsetLeft + tok.offsetWidth / 2;
  const mid2 = (tok) => code2.el.offsetLeft + tok.offsetLeft + tok.offsetWidth / 2;
  // 教鞭从右下角伸上来，落在被讲记号的右端：这样鞭子从标签右边绕过，不斜穿过字
  const right1 = (tok) => code1.el.offsetLeft + tok.offsetLeft + tok.offsetWidth - 40;
  const right2 = (tok) => code2.el.offsetLeft + tok.offsetLeft + tok.offsetWidth - 20;
  const yUnder = 417;                            // 教鞭点在被讲记号的下沿外一点

  M.move(tIn0 - 0.3, 1480, 955, { d: 0.9 });
  M.pose(tIn0, 'present', { d: 0.3 });
  M.point(tA1 - 0.2, mid(kClose), yUnder);      // 一对括号：点住右边那个
  M.point(tHello, right1(kHello), yUnder);    // 括号里的内容
  M.unpoint(tA3a - 0.2);
  M.point(tA3b - 0.1, right1(kHello), yUnder);   // 整条语句
  M.point(tA4 - 0.2, mid(kClose), yUnder);
  M.face(tA4, 'think');

  M.move(tGo + 1.7, 1560, 955, { d: 0.9 });
  M.point(tA5b - 0.2, mid2(kClose2), 390);      // ceil 的括号
  M.point(tA6 - 0.2, right2(kPrint2), 390);     // 最外层的 print
  M.point(tA7 - 0.2, mid2(kCeil), 390);          // 里面的 ceil
  M.unpoint(tA8 - 0.3);
  M.move(tA8 - 0.5, 1560, 955, { d: 0.6 });
  M.point(tA8 + 0.2, 780, 452);                  // 手册第 6 页那一句
  M.face(tA9 - 0.1, 'think');
  M.emote(tA9, 'q', { hold: 1.4 });
  M.point(tA9 + 0.45, mid2(kOpen2), 390);        // 教鞭挪到那个 "(" 上
});
