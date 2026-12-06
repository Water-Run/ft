// 04 实现：切成记号。主画面：第一站是四个工位（切成记号 / 排成树 / 编成指令 / 执行指令）、
// 「解析程序」与「词法分析」两块释义板、以及「字符格 → 一个记号」的示意板；
// 第二站是开头那两行代码被逐字符切成记号牌，每块牌左边多带一个「前面有没有空格」的小片。
// 事实：research/FACTS.md「04 实现：切成记号」（e2–e4、e5、e6、e8–e9、e10、e11–e12）。
// 真实原文：cs/Lexer.cs:157-160（名字的字符规则）、cs/Lexer.cs:423-424（括号各成一个记号）、
// cs/Lexer.cs:22（AfterSpace 标记）、cs/Parser.cs:267-300（读 AfterSpace 的两处）。
// 回显：research/lab/out_04_source_size.txt 的文件与行数（Lexer.cs 455、Parser.cs 907、CodeGenerator.cs 2723、VM.cs 3083）。
// 做法：一步是一组对象同时换状态；浅灰的牌落在灰桌面上量不出像素变化，所以大件一律用深青底或白底。
scene('lexer', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 3840);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 记号牌左侧的空格小片：做成元素而不是伪元素——它要晚出现、要退淡、还要再亮回来。
  const spMark = (tile, on) => { const i = h('i', 'spm' + (on ? ' on' : ''), tile); i.dataset.name = '空格标记'; return i; };
  // 一排白底记号牌：P.tiles 自带的 flag/hollow 伪元素换成自己的小片（小片要单独控制显隐）
  const tokenRow = (x, y, spec, o) => {
    const row = P.tiles(board, x, y, spec, Object.assign({}, o, { white: true }));
    const norm = P.norm(spec);
    const marks = row.tiles.map((k, i) => {
      k.className = 'tile w';
      k.style.marginLeft = '30px';
      return spMark(k, norm[i][1] === 1);
    });
    return { row, marks };
  };
  // 一行源码：深青底白字的一整条。空格画成空格格；行内元素，版面扫描不把它拆成八段
  const srcLine = (x, y, spec, o) => {
    const el = h('div', 'strip', board); px(el, x, y);
    css(el, { display: 'block', height: o.th + 'px', lineHeight: o.th + 'px', whiteSpace: 'nowrap', padding: '0 30px',
      background: 'var(--teal)', color: '#ffffff' });
    const toks = [];
    P.norm(spec).forEach(([t, sp], i) => {
      if (i) {
        const g = h('i', 'gap' + (sp ? ' on' : ''), el);
        css(g, { display: 'inline-block', width: (o.gw || 24) + 'px', height: (o.th - 26) + 'px', verticalAlign: 'middle' });
      }
      const k = h('span', 'tk', el, esc(t));
      css(k, { display: 'inline-block', verticalAlign: 'middle', fontSize: o.fs + 'px', lineHeight: '1' });
      toks.push(k);
    });
    el.dataset.name = '源码行 ' + P.norm(spec).map((k) => k[0]).join(' ');
    return { el, toks };
  };
  // 圈出记号牌左边那片小片的框
  const markHl = (row, i, t0, t1) => {
    const k = row.tiles[i], e = h('i', 'flaghl', row.el);
    px(e, k.offsetLeft - 28, 4, 26, k.offsetHeight - 8); e.dataset.name = '小片高亮';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    return e;
  };

  // ── 时刻（都由旁白的词推出来，不写死秒数）──
  const tIn = c0 + 0.1;                    // 章节卡收走后，第一块工位板进场
  const tFiles = tIn + 2.2;                // 四块板底下的文件名与行数
  const tDef1 = T('e2') - 0.1;             // 「解析程序」释义板整块出现
  const tList = T('e2', '统称') - 0.25;    // 板下补上实现这套东西的文件
  const tSteps = T('e3') - 0.02;           // 四个工位一个一个亮起来：要走四步
  const tS1 = T('e4', '切成记号') - 0.2;    // 第一个工位
  const tS2 = T('e4', '排成树') - 0.2;     // 第二个
  const tS3 = T('e4', '编成指令') - 0.2;   // 第三个
  const tS4 = T('e4', '执行指令') - 0.2;   // 第四个
  const tLex = T('e5') - 0.1;              // 释义板换成「词法分析」
  const tFirst = T('e5', '第一步') - 0.2;  // 又轮到第一个：它是词法分析
  const tCells = T('e5', '把') - 0.1;      // 五个字符格
  const tTok = T('e5', '记号') - 0.2;      // 切出来的一块记号
  const tUnit = T('e6') - 0.1;             // 这块记号就是最小的单位
  const tChars = T('e6', '最小') + 0.1;    // 字符退场：只剩下这一个记号
  const tDim = T('e6') + 2.4;              // 四个工位退淡，画面只剩这一件事
  const tMove = Tend('e6') + 0.05;         // 镜头移到第二站
  const tL1 = Tend('e6') + 0.15;           // 第一行源码（到站时它已经在场）
  const tL2 = T('e7', '代码') + 0.25;      // 第二行源码（与切开那一步相隔不到 2.2 秒）
  const tCut1 = T('e8') - 0.02;            // 第一行被切成记号牌
  const tSrc1 = T('e8') + 0.2;             // 源码：名字的字符规则
  const tGroup = T('e8', '归成') - 0.1;    // 名字连起来的几块先翻成深青
  const tSym = T('e9') - 0.02;             // 符号也各是一块
  const tSrc2 = T('e9', '这些') - 0.45;    // 源码换成单个符号
  const tSrc2b = T('e9', '各自') - 0.1;    // 源码退成浅色
  const tDim1 = T('e10') - 0.45;           // 第一排退淡
  const tCut2 = T('e10') - 0.2;            // 第二行被切成记号牌
  const tFlags = T('e10', '多') + 0.1;     // 每块牌左边多一个小片
  const tMarks = T('e10', '标记') + 0.2;   // 源码换成 AfterSpace 那一行
  const tFlip = T('e11') - 0.55;           // 源码退成浅色，小片退淡
  const tSrcFl = Tend('e11') - 0.05;       // 这块源码平时用不上，收起
  const tBoard = T('e12') + 0.3;           // 解析器读这个标记的两处
  const tCardP = T('e12', '才') - 0.85;    // 板上的括号那一张
  const tParen = T('e12', '括号') - 0.15;  // 括号前面的小片
  const tMinus = T('e12', '减号') - 0.15;  // 减号那一张

  // ═════════ 第一站：四个工位、解析程序、词法分析、记号的样子 ═════════
  const STEPS = [
    ['切成记号', 'cs/Lexer.cs', '455 行'],
    ['排成树', 'cs/Parser.cs', '907 行'],
    ['编成指令', 'cs/CodeGenerator.cs', '2723 行'],
    ['执行指令', 'cs/VM.cs', '3083 行'],
  ];
  const boards = STEPS.map((st, i) => {
    const el = h('div', 'step', board); px(el, 120 + i * 450, 195, 410, 220);
    css(el, { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '18px', padding: '18px' });
    const nm = h('div', '', el, st[0]);
    css(nm, { fontSize: '54px', fontWeight: '700', lineHeight: '1' });
    const fl = h('div', '', el, st[1] + '<br>' + st[2]);
    css(fl, { fontFamily: 'var(--mono)', fontSize: '30px', lineHeight: '1.25', textAlign: 'center',
      color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--mute))' });
    el.dataset.name = '工位 ' + st[0];
    return { el, nm, fl };
  });

  // 解析程序 / 词法分析 两块释义板（同一位置，先后出现）
  const dpA = P.defPlate(board, 100, 445, 1720, 270, '解析程序',
    '读懂源代码、照着源代码算出结果的程序。词法分析、语法分析、代码生成都属于它。', { gloss: '解析程序' });
  const dpB = P.defPlate(board, 100, 445, 1720, 270, '词法分析',
    '把源代码的字符切成一个个记号的那一步；切好的记号交给下一步。', { gloss: '词法分析' });
  const FILES = ['cs/Lexer.cs', 'cs/Parser.cs', 'cs/AST.cs', 'cs/CodeGenerator.cs', 'cs/Bytecode.cs', 'cs/VM.cs'];
  css(dpA.extra, { justifyContent: 'center' });
  const chips = FILES.map((f) => h('span', 'chip', dpA.extra, esc(f)));

  show(dpA.el, tDef1, { d: 0.25, y: 0 });
  chips.forEach((c) => show(c, tList, { d: 0.2, y: 0 }));
  show(dpB.el, tLex + 0.25, { d: 0.25, y: 0 });

  // 四块工位板：依次进场，底下的文件名与行数随后补上
  boards.forEach((b, i) => {
    const t = tIn + i * 0.55;
    P.hot(b.el, t, { hold: 0.35, d: 0.2 });
    sfx('pop', t, { g: 0.5, p: -0.3 + i * 0.2 });
  });
  boards.forEach((b) => { show(b.fl, tFiles, { d: 0.25, y: 0 }); });
  sfx('tick', tFiles, { g: 0.5 });
  sfx('blip', tDef1, { g: 0.6 });
  sfx('tick', tList, { g: 0.45, p: 0.2 });

  // e3–e5：四个工位一个一个亮起来（讲到的那个亮着，讲过的退回浅色）
  P.on(boards[0].el, tSteps, tS2);
  P.on(boards[1].el, tSteps + 1.0, tS1);
  P.on(boards[2].el, tSteps + 2.0, tS1);
  P.on(boards[3].el, tSteps + 3.0, tS1);
  P.on(boards[1].el, tS2, tS3);
  P.on(boards[2].el, tS3, tS4);
  P.on(boards[3].el, tS4, tFirst);
  P.on(boards[0].el, tFirst, null);
  sfx('pop', tSteps, { g: 0.55 });
  [1, 2, 3].forEach((i) => sfx('tick', tSteps + i, { g: 0.45, p: -0.3 + i * 0.2 }));
  [tS1, tS2, tS3, tS4].forEach((t, i) => sfx('tick', t, { g: 0.5, p: -0.3 + i * 0.2 }));
  sfx('pop', tFirst, { g: 0.55, p: -0.3 });
  hide(dpA.el, tLex, { d: 0.25, y: 0 });
  sfx('chime', tLex, { g: 0.5 });

  // e5–e6：五个字符格 → 一块记号（板子与释义板留够 24px，别让注解贴着别的板）
  const diag = P.plate(board, 100, 755, 1720, 200);
  const cellRow = h('div', '', diag);
  css(cellRow, { position: 'absolute', left: '80px', top: '30px', height: '120px', whiteSpace: 'nowrap', lineHeight: '120px' });
  const cells = 'print'.split('').map((ch, i) => {
    const sp = h('span', '', cellRow, ch);
    css(sp, { display: 'inline-block', width: '120px', height: '120px', lineHeight: '120px', textAlign: 'center',
      background: 'var(--code-bg)', color: 'var(--code)', fontFamily: 'var(--mono)', fontSize: '64px',
      marginRight: i < 4 ? '16px' : '0px', borderRadius: '8px', boxShadow: 'var(--lift)' });
    return sp;
  });
  const arrow = P.harrow(board, 900, 843, 90);
  const card = h('div', 'tile w', diag, '<span>print</span>');
  css(card, { position: 'absolute', left: '1010px', top: '10px', width: '620px', height: '150px', padding: '0px', fontSize: '104px' });
  card.dataset.name = '记号 print';
  const cardLab = P.lab(board, 1110, 920, '记号');
  css(cardLab, { color: '#ffffff', fontSize: '32px' });
  const charLab = P.lab(board, 180, 920, '字符');
  css(charLab, { color: '#ffffff', fontSize: '32px' });
  show(diag, tCells, { d: 0.25, y: 0 });
  show(arrow, tCells + 0.1, { d: 0.2, y: 0 });
  show(cells[0], tCells, { d: 0.2, y: 0 });
  cells.slice(1).forEach((c, i) => show(c, tCells + 0.06 * (i + 1), { d: 0.2, y: 0 }));
  show(charLab, tCells, { d: 0.25, y: 0 });
  show(card, tTok, { d: 0.25, y: 0 });
  P.on(card, tUnit, null);
  show(cardLab, tUnit, { d: 0.25, y: 0 });
  // e6：最小的单位是记号，字符退场——退场是整块消失，量得出来
  to(cellRow, tChars, { opacity: 0, duration: 0.22, ease: 'power3.out' });
  hide(arrow, tChars, { d: 0.2, y: 0 });
  hide(charLab, tChars, { d: 0.2, y: 0 });
  boards.forEach((b) => to(b.el, tDim, { opacity: 0.45, duration: 0.25, ease: 'power3.out' }));
  sfx('tick', tCells, { g: 0.5, p: -0.3 });
  sfx('pop', tTok, { g: 0.55 });
  sfx('chime', tUnit, { g: 0.5 });
  sfx('blip', tChars, { g: 0.45, p: 0.2 });

  // ═════════ 第二站：开头那两行被切成记号牌 ═════════
  const X2 = 1920;
  // 两行源码（FACTS c2–c6：开头那两行）
  const SRC1 = ['print', 0, '(', 0, '2', 0, '+', 1, '1', 1, ')', 0, '*', 1, '2', 1];
  const SRC2 = ['print', 0, '(', 1, '2', 0, '+', 1, '1', 1, ')', 0, '*', 1, '2', 1];
  const labA = P.lab(board, X2 + 120, 545, '第一行', 'mute');
  const labB = P.lab(board, X2 + 120, 700, '第二行', 'mute');
  css(labA, { fontSize: '30px' }); css(labB, { fontSize: '30px' });
  const strip1 = srcLine(X2 + 270, 520, SRC1, { th: 130, fs: 60, gw: 24 });
  const strip2 = srcLine(X2 + 270, 675, SRC2, { th: 130, fs: 60, gw: 24 });
  const row1 = tokenRow(X2 + 270, 520, SRC1, { th: 130, fs: 60 });
  const row2 = tokenRow(X2 + 270, 675, SRC2, { th: 130, fs: 60 });
  show(labA, tL1, { d: 0.25, y: 0 }); show(strip1.el, tL1, { d: 0.25, y: 0 });
  show(labB, tL2, { d: 0.25, y: 0 }); show(strip2.el, tL2, { d: 0.25, y: 0 });
  sfx('pop', tL1, { g: 0.5, p: -0.3 });
  sfx('tick', tL2, { g: 0.45, p: 0.3 });

  // 源码板：三段原文，逐字照抄。底色留成白纸，方便整块翻成深青
  const E8 = '  public static Boolean IsIdentifierChar(Char c) {\n    return IsIdentifierStartChar(c) || IsDigit(c);\n  }';
  const E9 = [
    "  case '(': singleTok = new Token(TokenType.LPAREN, \"(\", startLine, startColumn); break;",
    "  case ')': singleTok = new Token(TokenType.RPAREN, \")\", startLine, startColumn); break;",
  ].join('\n');
  const E10 = '  public Boolean AfterSpace;  // True if whitespace preceded this token';
  const srcTag = P.tag(board, X2 + 120, 195, 'cs/Lexer.cs:157-160', 'mono');
  const src = P.code(board, X2 + 120, 250, E8, { fs: 30, w: 1680 });
  css(src, { padding: '16px 14px', height: '170px',
    background: 'color-mix(in srgb, var(--on-bg) calc(var(--k) * 100%), var(--paper))',
    color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--code))' });
  const KSrc = keyed(src), KTag = keyed(srcTag);
  show(srcTag, tSrc1, { d: 0.25, y: 0 }); show(src, tSrc1, { d: 0.25, y: 0 });
  P.on(src, tSrc1, tSrc1 + 0.35);              // 热着进场：整块深青落下来，再退回浅色

  // 图例：记号牌左边的小片
  const legend = P.legend(board, X2 + 270, 825);
  show(legend, tFlags, { d: 0.25, y: 0 });

  // e8：第一行被切成记号牌
  P.cut(strip1, row1.row, tCut1, { d: 0.22 });
  sfx('whoosh', tCut1, { g: 0.6 });
  // 整排记号牌一起翻：这些是一个个记号
  const SYMS = [1, 3, 5, 6];          // ( + ) *
  const NOSYM = [0, 2, 4, 7];         // print 与三个数字
  NOSYM.forEach((i) => P.on(row1.row.tiles[i], tGroup, tSym));   // 名字：先是它们连成一个名字
  SYMS.forEach((i) => P.on(row1.row.tiles[i], tSym, null));      // 符号：各是一个记号
  sfx('blip', tSrc1, { g: 0.5 });
  sfx('pop', tGroup, { g: 0.6 });
  sfx('tick', tSym, { g: 0.5, p: 0.2 });
  // e9：源码换成单个符号
  KSrc.at(tSrc2, { html: esc(E9) });
  KTag.at(tSrc2, { html: 'cs/Lexer.cs:423-424' });
  P.on(src, tSrc2, tSrc2b);
  sfx('blip', tSrc2, { g: 0.5 });
  sfx('pop', tSrc2b, { g: 0.55 });

  // e10：第二行也被切成记号牌；每块牌左边多一个小片
  to(row1.row.el, tDim1, { opacity: 0.45, duration: 0.25, ease: 'power3.out' });
  sfx('tick', tDim1, { g: 0.45, p: -0.3 });
  P.cut(strip2, row2.row, tCut2, { d: 0.22 });
  sfx('whoosh', tCut2, { g: 0.6 });
  row2.row.tiles.forEach((tile, i) => P.on(tile, tFlags, null));
  // 小片的显隐只由 t 决定：e10 出现，e11 退淡，e12 再亮回来
  const marks = row1.marks.concat(row2.marks);
  F((t) => {
    let o = 0;
    if (t >= tFlags) o = 1;
    if (t >= tFlip) o = 0.3;
    if (t >= tBoard) o = 1;
    const v = o.toFixed(3);
    for (const m of marks) m.style.opacity = v;
  });
  KSrc.at(tMarks, { html: esc(E10) });
  KTag.at(tMarks, { html: 'cs/Lexer.cs:22' });
  P.on(src, tMarks, tFlip);
  sfx('pop', tFlags, { g: 0.55 });
  sfx('blip', tMarks, { g: 0.5 });

  // e11：这块源码平时用不上——收起，小片退淡
  hide(src, tSrcFl, { d: 0.2, y: 0 }); hide(srcTag, tSrcFl, { d: 0.2, y: 0 });
  sfx('pop', tFlip, { g: 0.5, p: 0.2 });
  sfx('tick', tSrcFl, { g: 0.45 });

  // e12：解析器读这个标记的地方有两处
  const board12 = P.plate(board, X2 + 100, 195, 1720, 300);
  const tag12 = P.tag(board, X2 + 160, 235, 'cs/Parser.cs:267-300', 'mono');
  const fn12 = P.lab(board, X2 + 160, 320, 'GetPrecedence', 'mono');
  css(fn12, { fontSize: '34px', color: '#ffffff' });
  const cardP = h('div', 'tile w', board12, '<span>(</span>');
  css(cardP, { position: 'absolute', left: '760px', top: '40px', width: '420px', height: '200px', padding: '0px', fontSize: '120px' });
  cardP.dataset.name = '记号 (';
  cardP.style.setProperty('--on-bg', 'var(--accent)');
  cardP.style.setProperty('--on-ink', 'var(--ink)');
  const cardM = h('div', 'tile w', board12, '<span>-</span>');
  css(cardM, { position: 'absolute', left: '1240px', top: '40px', width: '420px', height: '200px', padding: '0px', fontSize: '120px' });
  cardM.dataset.name = '记号 -';
  cardM.style.setProperty('--on-bg', 'var(--accent)');
  cardM.style.setProperty('--on-ink', 'var(--ink)');
  spMark(cardP, true); spMark(cardM, true);
  show(board12, tBoard, { d: 0.25, y: 0 });
  show(tag12, tBoard, { d: 0.25, y: 0 });
  show(fn12, tBoard, { d: 0.25, y: 0 });
  sfx('pop', tBoard, { g: 0.6 });
  show(cardP, tCardP, { d: 0.25, y: 0 });
  sfx('pop', tCardP, { g: 0.55, p: -0.2 });
  P.on(cardP, tParen, null);
  P.on(row2.row.tiles[1], tParen, null);
  markHl(row2.row, 1, tParen, null);
  sfx('pop', tParen, { g: 0.6, p: -0.2 });
  show(cardM, tMinus, { d: 0.25, y: 0 });
  P.on(cardM, tMinus, null);
  sfx('pop', tMinus, { g: 0.6, p: 0.2 });

  // ── 镜头：两站之间走一次，全程 z = 1 ──
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[tMove, { x: 2880 }, 0.35]]);
});
