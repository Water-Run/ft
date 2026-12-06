// 01 它有多简单：名字与版本（a1–a3）、定位与「嵌入」（a4–a7）、一页速查表与它的三栏（a8–a11）。
// 全章三站：名字与版本 → 定位与嵌入 → 一页速查表。镜头只在站与站之间走两次，其余全是对象整块换状态：
// 每一步都是一块深青板整块出现或收起，同时换状态的面积不少于约 9 万平方像素，相邻两步之间不超过 2.4 秒。
// 事实：research/FACTS.md「01 它有多简单」；research/lab/out_04_source_size.txt（Lexer.cs 的 21 个关键字）；
// research/lab/out_11_docs.txt（速查表 version 1.5、官网首页那句原文、官网首页的 Welcome to MiniScript!）。
// 动作按 out/w/REWORK.md；文案、时间线与字幕一字未改。
scene('size', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具：深青底板与板上的字 ──
  // 一块深青板：items 里每一项是板上的一行字（自己带颜色、字号与位置）。板与字一起出现、一起收起。
  const card = (parent, x, y, w, hh, items) => {
    const p = P.plate(parent, x, y, w, hh);
    items.forEach((it) => {
      const e = h('div', '', p, it.html != null ? it.html : esc(it.t));
      css(e, {
        position: 'absolute', left: (it.l != null ? it.l : 26) + 'px', right: (it.r != null ? it.r : 26) + 'px',
        top: (it.top != null ? it.top : 0) + 'px', textAlign: it.align || 'center',
        fontFamily: it.serif ? 'var(--serif)' : (it.mono ? 'var(--mono)' : 'var(--sans)'),
        fontSize: (it.fs || 40) + 'px', fontWeight: it.weight || 500, lineHeight: it.lh || 1.25,
        color: it.color || 'var(--paper)', whiteSpace: it.wrap ? 'normal' : 'nowrap'
      });
    });
    return p;
  };
  // 板出现 / 板收起：退场用快起慢收的曲线，别把变化摊到十几帧里
  const come = (els, t) => { (Array.isArray(els) ? els : [els]).forEach((e) => show(e, t, { d: 0.25, y: 0 })); };
  const go = (els, t) => { (Array.isArray(els) ? els : [els]).forEach((e) => hide(e, t, { d: 0.25, y: 0, ease: 'power3.out' })); };

  // ══ 第一站：名字与版本（a1–a3）══
  const X1 = 0;
  // 左栏三块：叫什么、谁设计的、是什么语言
  const cName = card(board, X1 + 120, 190, 900, 230, [{ t: 'MiniScript', fs: 92, serif: true, weight: 700, top: 52 }]);
  const cWho = card(board, X1 + 120, 445, 900, 230, [
    { t: 'Joe Strout 设计', fs: 50, top: 36 },
    { t: '—— 官网首页', fs: 28, top: 140, weight: 400 }
  ]);
  const cKind = card(board, X1 + 120, 700, 900, 230, [{ t: '脚本语言', fs: 50, top: 78 }]);
  // 右栏：两个版本各占一行，下面一行是 2.0 改了什么
  const cV1 = card(board, X1 + 1050, 190, 340, 230, [{ t: '2017', fs: 72, mono: true, weight: 700, top: 66 }]);
  const cV1b = card(board, X1 + 1420, 190, 340, 230, [{ t: '1.0', fs: 60, mono: true, weight: 700, top: 26 }, { t: '第一次发布', fs: 34, top: 126 }]);
  const cV2 = card(board, X1 + 1050, 445, 340, 230, [{ t: '2.0', fs: 72, mono: true, weight: 700, top: 66 }]);
  const cV2b = card(board, X1 + 1420, 445, 340, 230, [{ t: '2026.10', fs: 48, mono: true, weight: 700, top: 84 }]);
  const cRw = card(board, X1 + 1050, 700, 340, 230, [{ t: '整个实现重写', fs: 40, top: 88 }]);
  const cSame = card(board, X1 + 1420, 700, 340, 230, [{ t: '语法基本没变', fs: 40, top: 88 }]);

  come(cName, c0 + 0.05); sfx('pop', c0 + 0.1, { g: 0.6 });
  come(cWho, T('a1', 'Joe Strout') - 0.05); sfx('blip', T('a1', 'Joe Strout'), { g: 0.5, p: -0.3 });
  come(cKind, T('a1', '脚本语言') - 0.1); sfx('tick', T('a1', '脚本语言'), { g: 0.5, p: 0.2 });
  come(cV1, T('a2', '2017') - 0.05); sfx('pop', T('a2', '2017'), { g: 0.6, p: -0.3 });
  come(cV1b, T('a2', '第一次') - 0.1); sfx('tick', T('a2', '第一次'), { g: 0.5, p: -0.1 });
  come(cV2, T('a2', '二点零') - 0.1); sfx('pop', T('a2', '二点零'), { g: 0.6, p: 0.3 });
  come(cV2b, T('a2', '月') - 0.1); sfx('tick', T('a2', '月'), { g: 0.5, p: 0.2 });
  come(cRw, T('a3', '整个') - 0.3); sfx('pop', T('a3', '整个'), { g: 0.6, p: -0.3 });
  come(cSame, T('a3', '语法') - 0.1); sfx('tick', T('a3', '语法'), { g: 0.5, p: 0.3 });

  // ══ 第二站：定位与「嵌入」（a4–a7）══
  const X2 = 1920;
  // 顶板：官网首页那句原文
  const cQuote = card(board, X2 + 130, 190, 1660, 150, [
    { t: 'a clean, simple language for embedding or learning to program', fs: 38, mono: true, top: 26 },
    { t: '—— 官网首页', fs: 28, top: 96, weight: 400 }
  ]);
  const cLearn = card(board, X2 + 130, 380, 480, 260, [
    { t: '学习编程', fs: 48, serif: true, top: 44 },
    { t: 'learning to program', fs: 30, mono: true, top: 150 }
  ]);
  const cEmbed = card(board, X2 + 650, 380, 480, 260, [
    { t: '嵌进别的程序', fs: 40, serif: true, top: 50 },
    { t: 'embedding', fs: 30, mono: true, top: 150 }
  ]);
  // 「嵌入」的释义板：术语第一次出现就自己交代它是什么
  const dp = P.defPlate(board, X2 + 1330, 380, 460, 260, '嵌入', '放进一个游戏<br>或者软件里', { gloss: '嵌入' });
  const cGame = card(board, X2 + 130, 690, 480, 240, [{ t: '一个游戏', fs: 48, serif: true, top: 84 }]);
  const cSoft = card(board, X2 + 650, 690, 480, 240, [{ t: '一个软件', fs: 48, serif: true, top: 84 }]);
  const cUser = card(board, X2 + 1330, 690, 460, 240, [{ t: '让用户写脚本', fs: 40, serif: true, top: 86 }]);

  come(cQuote, 46.8); sfx('blip', 46.8, { g: 0.6, p: -0.3 });
  come(cLearn, T('a4', '学习编程') - 0.1); sfx('pop', T('a4', '学习编程'), { g: 0.6, p: -0.2 });
  come(cEmbed, T('a5', '嵌进') - 0.1); sfx('pop', T('a5', '嵌进'), { g: 0.6, p: 0.2 });
  come(dp.el, T('a6', '嵌入') - 0.1); sfx('chime', T('a6', '嵌入'), { g: 0.6, p: 0.3 });
  come(cGame, T('a6', '游戏') - 0.1); sfx('tick', T('a6', '游戏'), { g: 0.5, p: -0.2 });
  come(cSoft, T('a6', '软件') - 0.1); sfx('tick', T('a6', '软件'), { g: 0.5, p: 0.2 });
  come(cUser, T('a7', '让用户') - 0.1); sfx('pop', T('a7', '让用户'), { g: 0.6, p: 0.2 });

  // ══ 第三站：一页速查表与它的三栏（a8–a11）══
  const X3 = 3840;
  const sheet = P.paper(board, X3 + 130, 195, 1660, 730);
  sheet.style.opacity = '0'; sheet.style.visibility = 'hidden';
  const sTitle = h('div', 'wm', sheet, 'MiniScript QuickRef');
  css(sTitle, { position: 'absolute', fontSize: '42px', left: '40px', top: '26px' });
  const sVer = h('div', 'ver', sheet, 'version 1.5');
  css(sVer, { position: 'absolute', left: '1300px', top: '38px', fontFamily: 'var(--mono)', fontSize: '28px', lineHeight: '1.2', color: 'var(--mute)' });

  // 速查表上的三栏：关键字 21 个、控制结构 3 种、数据类型 4 种（名字都出自 FACTS 与源码）
  const KW = 'and or not while for in<br>if then else break continue<br>function return new isa self<br>super locals outer globals end';
  const cP1 = card(sheet, 1350, 130, 280, 300, [{ t: '1', fs: 120, mono: true, weight: 700, top: 30 }, { t: '页速查表', fs: 32, top: 196 }]);
  const cK1 = card(sheet, 30, 130, 280, 300, [{ t: '关键字', fs: 36, top: 40 }, { t: '21', fs: 92, mono: true, weight: 700, top: 120 }]);
  const cK2 = card(sheet, 330, 130, 1000, 300, [{ html: KW, fs: 38, mono: true, align: 'left', l: 34, top: 24, lh: 1.5 }]);
  const cC1 = card(sheet, 30, 460, 280, 240, [{ t: '控制结构', fs: 36, top: 34 }, { t: '3', fs: 80, mono: true, weight: 700, top: 104 }]);
  const cC2 = card(sheet, 330, 460, 380, 240, [{ t: 'if   while   for', fs: 38, mono: true, top: 96 }]);
  const cD1 = card(sheet, 740, 460, 280, 240, [{ t: '数据类型', fs: 36, top: 34 }, { t: '4', fs: 80, mono: true, weight: 700, top: 104 }]);
  const cD2 = card(sheet, 1050, 460, 280, 240, [{ t: '数字  字符串', fs: 38, top: 96 }]);
  const cD3 = card(sheet, 1360, 460, 280, 240, [{ t: '列表  映射', fs: 38, top: 96 }]);

  show(sheet, 58.9, { d: 0.3, y: 0 }); sfx('whoosh', 58.9, { g: 0.5 });
  come(cP1, T('a8', '印') - 0.1); sfx('pop', T('a8', '印'), { g: 0.6, p: 0.3 });
  come(cK1, T('a9', '关键字') - 0.1); sfx('pop', T('a9', '关键字'), { g: 0.6, p: -0.3 });
  come(cK2, T('a9', '21') - 0.25); sfx('tick', T('a9', '21'), { g: 0.5, p: -0.2 });
  come(cC1, T('a9', '控制结构') - 0.1); sfx('pop', T('a9', '控制结构'), { g: 0.6, p: 0.3 });
  come(cC2, T('a9', 'if') - 0.15); sfx('tick', T('a9', 'if'), { g: 0.5, p: 0.2 });
  come(cD1, T('a10', '数据类型') - 0.1); sfx('pop', T('a10', '数据类型'), { g: 0.6, p: -0.3 });
  come(cD2, T('a10', '四种') - 0.2); sfx('tick', T('a10', '四种'), { g: 0.5, p: -0.1 });
  come(cD3, T('a10', '列表') - 0.87); sfx('tick', T('a10', '列表'), { g: 0.5, p: 0.2 });

  // a11：小不等于容易。速查表先收干净，只剩一张纸；再换上一块写代码的板，最后整张纸收走
  go([cP1, cK1, cK2], 74.3);
  go([cC1, cC2, cD1, cD2, cD3], 76.3);
  const cCode = card(board, X3 + 130, 300, 1660, 560, [{ t: 'print "Hello"', fs: 104, mono: true, weight: 700, top: 200 }]);
  come(cCode, 77.2); sfx('pop', 77.25, { g: 0.7, p: 0.2 });
  go(sheet, 79.6); sfx('whoosh', 79.6, { g: 0.5 });

  // ── 镜头：只在站与站之间走两次，其余时间不动（z 全程 1）──
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[45.3, { x: 2880 }, 1.4], [57.5, { x: 4800 }, 1.3]]);
});
