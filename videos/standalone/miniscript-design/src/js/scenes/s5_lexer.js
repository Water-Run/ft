// 05 实现：切成记号。四步流水线里的第一步——词法分析：
// 一行源码被切成记号牌，每块牌多带一个「前面有没有空格」的标记，减号分两种记号，
// 排版软件粘来的乘号报什么错。
// 事实：research/FACTS.md 的「05 实现：切成记号」；回显 out_04_source_size.txt（Lexer.cs 455 行）、
// out_06_syntax.txt 的 k3（报错原文）。记号类型名沿用上一版核对过的写法：IDENTIFIER、LPAREN、EOL、MINUS、STRONG_NEGATE。
// 动作按 out/w/REWORK.md：每一步都是一组对象同时换状态（整组翻成深青、整块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
scene('lexer', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 记号牌左侧的小片：做成元素而不是伪元素——它要晚出现、要退淡、要再亮回来。
  const spMark = (tile, on) => { const i = h('i', 'spm' + (on ? ' on' : ''), tile); i.dataset.name = '空格标记'; return i; };
  // 一排记号牌（空格标记先收起来，位置先留出来）
  const tokenRow = (x, y, spec, o) => {
    const row = P.tiles(board, x, y, spec, o);
    const norm = P.norm(spec);
    const marks = row.tiles.map((k, i) => { k.className = 'tile'; k.style.marginLeft = '32px'; return spMark(k, norm[i][1] === 1); });
    return { row, marks };
  };
  // 记号的类型名：居中挂在记号下面，且不越过版心左边
  const typeTag = (x0, text, cx, y, fs) => {
    const el = P.tag(board, 0, 0, text, 'mono'); css(el, { fontSize: (fs || 34) + 'px' });
    css(el, { left: Math.max(x0, cx - el.offsetWidth / 2) + 'px', top: y + 'px' }); el.dataset.name = '类型 ' + text;
    return el;
  };
  const cxOf = (row, i) => row.el.offsetLeft + row.tiles[i].offsetLeft + row.tiles[i].offsetWidth / 2;

  // ══ 第一站：四步流水线 → 解析程序 → 第一步（词法分析）══
  const STEPS = ['切成记号', '排成树', '编成指令', '执行指令'];
  const blocks = STEPS.map((n, i) => P.step(board, 145 + i * 420, 215, 360, 140, n));
  // e1：四步分两组热着进场（每组两块同时翻），停一下退回浅色
  const tB = c0 + 0.55;
  P.hot(blocks.slice(0, 2), tB); P.hot(blocks.slice(2), tB + 0.62);
  sfx('pop', tB, { g: 0.5, p: -0.3 }); sfx('pop', tB + 0.62, { g: 0.5, p: 0.3 });

  // e2：「解析程序」的释义板 + 接力做成的六个文件
  const dpA = P.defPlate(board, 145, 440, 1630, 250, '解析程序', '读懂代码的那部分程序。', { gloss: '解析程序' });
  const filesA = ['cs/Lexer.cs', 'cs/Parser.cs', 'cs/AST.cs', 'cs/CodeGenerator.cs', 'cs/Bytecode.cs', 'cs/VM.cs'].map((f) => h('span', 'chip', dpA.extra, esc(f)));
  const tA = T('e2') - 0.2;
  show(dpA.el, tA, { d: 0.25, y: 0 }); sfx('blip', tA, { g: 0.6 });
  const tFiles = T('e2', '解析程序') + 0.35;
  filesA.forEach((f) => show(f, tFiles, { d: 0.2, y: 0 })); sfx('tick', tFiles, { g: 0.5 });   // 六个一起出现

  // e3：从源代码到运行起来，要经过四步——先亮两头（各带一个标签），再亮中间两步；说到「四步」时四块从左到右依次闪一下
  const labSrc = P.lab(board, 145, 370, '源代码', 'plain');
  const labRun = P.lab(board, 0, 370, '运行起来', 'plain'); css(labRun, { left: (1765 - labRun.offsetWidth) + 'px' });
  const t3a = T('e3', '源代码') - 0.2, t3b = T('e3', '运行起来') - 0.2, t3c = T('e3', '四步') - 0.75;
  show(labSrc, t3a, { y: 8, d: 0.3 }); show(labRun, t3b, { y: 8, d: 0.3 });
  // e4：四步逐个点亮（当前这一步是深青，讲过的退回浅色）
  const t4 = [T('e4', '切成记号') - 0.25, T('e4', '排成树') - 0.1, T('e4', '编成指令') - 0.1, T('e4', '执行指令') - 0.1];
  const t5a = T('e5', '第一步') - 0.2, t6a = T('e6', '这一步') - 0.2;
  const RIP = 0.1, RIPP = 0.2, rip = (i) => t3c + i * RIP;
  const PH1 = [
    [[t3a, rip(0), { out: 0.12 }], [rip(0) + RIPP, t4[1], { d: 0.15 }], [t5a, null]],
    [[t3a, rip(1), { out: 0.12 }], [rip(1) + RIPP, t4[0], { d: 0.15 }], [t4[1], t4[2]], [t6a, null]],
    [[t3b, rip(2), { out: 0.12 }], [rip(2) + RIPP, t4[0], { d: 0.15 }], [t4[2], t4[3]], [t6a, null]],
    [[t3b, rip(3), { out: 0.12 }], [rip(3) + RIPP, t4[0], { d: 0.15 }], [t4[3], t5a], [t6a, null]],
  ];
  blocks.forEach((b, i) => PH1[i].forEach(([a, z, o]) => P.on(b, a, z, o)));
  sfx('tick', t3a, { g: 0.5, p: -0.3 }); sfx('tick', t3b, { g: 0.5, p: 0.3 });
  [0, 1, 2, 3].forEach((i) => sfx('tick', rip(i), { g: 0.4, p: -0.3 + i * 0.2 }));
  t4.forEach((t, i) => sfx('tick', t, { g: 0.55, p: -0.3 + i * 0.2 }));
  sfx('tick', t5a, { g: 0.55, p: -0.3 }); sfx('tick', t6a, { g: 0.55, p: -0.3 });

  // e5：第一步叫词法分析——释义板换一块；把字符切成一个个记号（五个字符格并成一块牌）
  const dpB = P.defPlate(board, 145, 440, 1630, 250, '词法分析',
    '把源码切成一个个记号的那一步。<br>记号前面有没有空格，它也记下来。', { gloss: '词法分析' });
  const t5b = T('e5', '词法分析') - 0.2;
  hide(dpA.el, t5b - 0.3, { d: 0.25, y: 0 }); show(dpB.el, t5b, { d: 0.25, y: 0 }); sfx('pop', t5b, { g: 0.7 });
  const cells = ['p', 'r', 'i', 'n', 't'].map((ch, i) => P.tile(board, 145 + i * 170, 740, 150, 170, '<span>' + ch + '</span>', { fs: 84, name: '字符 ' + ch }));
  const t5c = T('e5', '词法分析') + 0.75;            // 词法分析说完，字符格进场（停够读完）
  P.hot(cells, t5c); sfx('tick', t5c, { g: 0.5, p: -0.3 });
  // 记号牌和五个字符格一样宽：这块牌一直亮着，它就是这一步切出来的东西
  const tok = P.tile(board, 145, 740, 830, 170, '<span>print</span>', { fs: 84, name: '记号 print' });
  const t5d = T('e5', '记号') - 0.05;
  cells.forEach((c) => hide(c, t5d, { d: 0.15, y: 0 }));
  const t5e = t5d + 0.18;                        // 字符格先收完，记号牌再出现：两块不叠在一起
  show(tok, t5e, { d: 0.2, y: 0 }); P.on(tok, t5e, null); sfx('pop', t5e + 0.1, { g: 0.6, p: -0.3 });

  // e6：这一步写在一个 455 行的文件里
  const card = P.plate(board, 1090, 740, 675, 190);
  const cardFile = h('div', '', card, 'cs/Lexer.cs'); cardFile.dataset.name = '文件名';
  css(cardFile, { position: 'absolute', left: '40px', top: '74px', fontFamily: 'var(--mono)', fontWeight: 500, fontSize: '38px', lineHeight: 1, color: '#ffffff', whiteSpace: 'nowrap' });
  const cardNum = h('div', '', card, '455'); cardNum.dataset.name = '行数';
  css(cardNum, { position: 'absolute', right: '118px', top: '31px', fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '124px', lineHeight: 1, color: '#ffffff', whiteSpace: 'nowrap' });
  const cardUnit = h('div', '', card, '行'); cardUnit.dataset.name = '单位 行';
  css(cardUnit, { position: 'absolute', right: '34px', top: '86px', fontSize: '60px', lineHeight: 1, color: '#ffffff', whiteSpace: 'nowrap' });
  const t6b = T('e6', '455') - 0.2;
  show(card, t6b, { d: 0.25, y: 0 }); sfx('blip', t6b + 0.1, { g: 0.6, p: 0.3 });

  // 镜头：两站之间各走一次，全程 z = 1
  const tMove1 = Tend('e6') + 0.05, tMove2 = Tend('e12') + 0.05;
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[tMove1, { x: 2880 }, 1.0], [tMove2, { x: 4800 }, 1.0]]);

  // ══ 第二站：一行源码被切成记号 ══
  const X2 = 1920, x2 = X2 + 120;
  const SRC = ['x1', 0, '=', 1, 'print', 1, '(', 1, '3', 0, '-', 1, '4', 1, ')', 0, ';', 0];
  const fileTag2 = P.tag(board, x2, 200, 'cs/Lexer.cs', 'mono'); css(fileTag2, { fontSize: '34px' });
  show(fileTag2, tMove1 + 0.7, { y: 0, d: 0.3 });
  const strip = P.strip(board, x2, 300, SRC, { th: 160, fs: 68, gw: 30 });
  const main = tokenRow(x2, 300, SRC, { th: 160, fs: 68 });
  // 源码条热着进场，一直亮到 e7 讲到「归成」：条收起，牌从每个记号原来的位置展开
  const t7a = T('e7', '归成') - 0.2, tStrip = tMove1 + 1.2;
  P.hot(strip.el, tStrip, { hold: t7a - tStrip }); sfx('pop', tStrip, { g: 0.6 });
  to(strip.el, t7a, { autoAlpha: 0, duration: 0.15 });
  main.row.tiles.forEach((tile, i) => {
    const k = strip.toks[i];
    const dx = strip.el.offsetLeft + k.offsetLeft - (main.row.el.offsetLeft + tile.offsetLeft);
    P.hot(tile, t7a, { d: 0.2, x: dx });
  });
  sfx('whoosh', t7a, { g: 0.6 });

  // 记号的类型：名字、括号、减号、句末
  const tg = { 0: typeTag(x2, 'IDENTIFIER', cxOf(main.row, 0), 478), 2: typeTag(x2, 'IDENTIFIER', cxOf(main.row, 2), 478),
    3: typeTag(x2, 'LPAREN', cxOf(main.row, 3), 478), 5: typeTag(x2, 'MINUS', cxOf(main.row, 5), 478), 8: typeTag(x2, 'EOL', cxOf(main.row, 8), 478) };
  Object.values(tg).forEach((g) => show(g, t7a + 0.15, { y: 0, d: 0.25 }));

  // e9：换行也是记号（牌比别的宽一点：它和分号是同一种记号，要一起看）
  const nl = h('div', 'tile', main.row.el, '<span>\\n</span>');
  css(nl, { marginLeft: '32px', width: '180px', padding: '0' }); nl.dataset.name = '记号 换行';
  main.marks.push(spMark(nl, false)); main.row.tiles.push(nl);

  // 每一步的时刻
  const t7b = T('e7', '名字') - 0.2;                    // 名字：x1、print 连同类型名亮
  const t8a = T('e8', '减号') - 0.2;                    // 减号：名字退掉，减号亮
  const t8x = T('e8', '括号') - 0.2;                    // 括号：两个括号亮
  const t8y = T('e8', '这些') - 0.1;                    // 这些符号：三个符号一起闪一下
  const t8c = T('e8', '各自') - 0.2;                    // 各自是一个记号：其余的亮
  const t9a = T('e9', '换行') - 0.2;                    // 换行：换行牌进场
  const t9s = T('e9', '分号') - 0.15;                  // 和分号：分号亮
  const t9b = T('e9', '同一种') - 0.2;                  // 同一种：换行牌亮起，分号与换行合用一块 EOL 板
  const t9c = T('e9', '一句话') - 0.2;                  // 一句话：整排亮
  const t10a = T('e10') - 0.2;                          // 整排退掉
  const t10b = T('e10', '标记') - 0.3;                  // 标记：图例板 + 空格标记出现
  const t10c = T('e10', '它前面') - 0.15;               // 前面有空格的一组亮
  const t10d = t10c + 1.1;                              // 前面没有空格的一组亮
  const t11a = Tend('e11') - 0.2;                       // 平时用不上：整排退掉，标记退淡
  const t12a = T('e12', '调用语句') - 0.15;             // 调用语句：print ( - 这一组亮，标记恢复
  const t12b = T('e12', '括号') - 0.2;                  // 括号：圈出括号前的空格标记
  const t12c = T('e12', '减号') - 0.1;                  // 减号：圈出减号前的空格标记
  P.hot(nl, t9a); sfx('tick', t9a, { g: 0.6, p: 0.3 }); sfx('tick', t9s, { g: 0.5, p: 0.2 });

  // 「同一种记号」：分号与换行下面合用一块 EOL 板
  const eolL = main.row.tiles[8].offsetLeft - 12, eolR = nl.offsetLeft + nl.offsetWidth + 12;
  const eolPlate = P.plate(board, x2 + eolL, 474, eolR - eolL, 140);   // 够大一块：它出现时连同换行牌一起亮，是一步量得出来的变化
  const eolTx = h('div', '', eolPlate, 'EOL'); css(eolTx, { position: 'absolute', left: '0', right: '0', top: '33px', textAlign: 'center', fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '62px', lineHeight: 1.2, color: '#ffffff' });
  hide(tg[8], t9b - 0.2, { d: 0.15, y: 0 }); show(eolPlate, t9b, { d: 0.2, y: 0 }); sfx('pop', t9b, { g: 0.6, p: 0.3 });   // 标签先收，板子再出现

  // e10：每个记号多带一个标记——图例板 + 空格标记逐个亮起
  const legend = P.plate(board, x2 + 180, 660, 1000, 120);
  h('div', 'legend w', legend, '<i class="on"></i>前面有空格<span style="width:70px"></span><i class="off"></i>前面没有空格');
  css(legend.firstChild, { position: 'absolute', left: '0', right: '0', top: '26px', justifyContent: 'center' });
  hide(eolPlate, t10a, { d: 0.25, y: 0 });
  P.span(legend, [[t10b, null]]); sfx('blip', t10b, { g: 0.6, p: 0.2 });   // 图例板一直留到镜头离开
  // 空格标记的出现、退淡、再点亮：只由 t 决定
  F((t) => {
    main.marks.forEach((m, i) => {
      const on = t10b + 0.1 + i * 0.12;
      let o;
      if (t < on) o = 0;
      else if (t < on + 0.3) o = (t - on) / 0.3;
      else if (t < t11a) o = 1;
      else if (t < t11a + 0.4) o = 1 - 0.75 * (t - t11a) / 0.4;
      else if (t < t12a) o = 0.25;
      else if (t < t12a + 0.4) o = 0.25 + 0.75 * (t - t12a) / 0.4;
      else o = 1;
      m.style.opacity = o.toFixed(3);
    });
  });

  // 讲到哪一组，哪一组连同它的类型名一起翻成深青
  const SYM = { out: 0.12 }, SYM2 = { d: 0.15 };
  const ALL = [t9c, t10a], WITH = [t10c, t10d], WITHOUT = [t10d, t11a], CALL = [t12a, t12c], OTHERS = [t12a, t12b], ARGS = [t12c, null];
  const PH2 = {
    0: [[t7b, t8a], ALL, WITHOUT, OTHERS], 1: [[t8c, t9a], ALL, WITH, OTHERS], 2: [[t7b, t8a], ALL, WITH, CALL],
    3: [[t8x, t8y, SYM], [t8y + 0.2, t8c, SYM2], ALL, WITH, CALL], 4: [[t8c, t9a], ALL, WITHOUT, ARGS],
    5: [[t8a, t8x], [t8y, t8c], ALL, WITH, ARGS], 6: [[t8c, t9a], ALL, WITH, OTHERS, ARGS],
    7: [[t8x, t8y, SYM], [t8y + 0.2, t8c, SYM2], ALL, WITHOUT, OTHERS], 8: [[t8c, t9a], [t9s, t10a], ALL, WITHOUT, OTHERS],
    9: [[t9b, t10a], ALL, WITHOUT, OTHERS],          // 换行牌：到「同一种记号」才和 EOL 板一起亮
  };
  const PH2T = { 0: [[t7b, t8a], ALL], 2: [[t7b, t8a], ALL], 3: [[t8x, t8y, SYM], [t8y + 0.2, t8c, SYM2], ALL], 5: [[t8a, t8x], [t8y, t8c], ALL], 8: [[t8c, t9a], ALL] };
  for (const i in PH2) PH2[i].forEach(([a, z, o]) => P.on(main.row.tiles[i], a, z, o));
  for (const i in PH2T) PH2T[i].forEach(([a, z, o]) => P.on(tg[i], a, z, o));
  [[t7b, -0.3], [t8a, -0.1], [t8x, 0.1], [t8y, 0.2], [t8c, 0.2], [t9a, 0.3], [t9b, 0.3], [t9c, 0], [t10a, 0], [t10b, 0.2], [t10c, -0.2], [t10d, 0.1], [t11a, 0], [t12a, 0], [t12b, 0.1], [t12c, 0.2]]
    .forEach(([t, p]) => sfx('tick', t, { g: 0.5, p }));
  // e12：分辨括号和减号属于谁——看的是它们前面的空格标记
  const hlL = P.flagHl(main.row, 3, t12b, Tend('e12') + 0.2); hlL.dataset.name = '括号前的空格标记';
  const hlM = P.flagHl(main.row, 5, t12c, Tend('e12') + 0.2); hlM.dataset.name = '减号前的空格标记';
  sfx('pop', t12b, { g: 0.6, p: 0.1 }); sfx('pop', t12c, { g: 0.6, p: 0.2 });

  // ══ 第三站：减号的两种记号；排版软件粘来的乘号 ══
  const X3 = 3840, x3 = X3 + 120;
  const fileTag3 = P.tag(board, x3, 200, 'cs/Lexer.cs', 'mono'); css(fileTag3, { fontSize: '34px' });
  show(fileTag3, tMove2 + 0.7, { y: 0, d: 0.3 });
  // f - 5 → 普通的减号；f -5 → 前面有空格、后面没有空格的减号
  const rowA = tokenRow(X3 + 200, 250, ['f', 0, '-', 1, '5', 1], { th: 200, fs: 96 });
  const rowB = tokenRow(X3 + 900, 250, ['f', 0, '-', 1, '5', 0], { th: 200, fs: 96 });
  const tgA = typeTag(X3 + 120, 'MINUS', cxOf(rowA.row, 1), 470, 40);
  const tgB = typeTag(X3 + 120, 'STRONG_NEGATE', cxOf(rowB.row, 1), 470, 40);
  const t13a = tMove2 + 1.15;
  P.hot([...rowA.row.tiles, ...rowB.row.tiles], t13a); show(tgA, t13a + 0.1, { y: 0, d: 0.25 }); show(tgB, t13a + 0.1, { y: 0, d: 0.25 });
  sfx('pop', t13a, { g: 0.6 });
  const t13b = T('e13', '两种记号') - 0.2;          // 两种记号：两个减号连同类型名一起亮
  const t14a = T('e14', '普通的减号') - 0.2;        // 普通的减号：左上一行亮
  const t14b = T('e14', '前面有空格') - 0.2;        // 前面有空格：右上一行亮，左上一行退掉
  const t14c = Tend('e14') - 0.6;                   // 的减号：两行只留减号，连同类型名亮
  const t15a = T('e15') - 0.35;                     // 两行收起
  P.on([rowA.row.tiles[1], tgA, rowB.row.tiles[1], tgB], t13b, t14a);
  P.on([rowA.row.tiles[1], tgA], t14c, t15a); P.on([rowB.row.tiles[1], tgB], t14c, t15a);
  rowA.row.tiles.forEach((k, i) => { if (i !== 1) P.on(k, t14a, t14b); });   // 讲到右边那行时，左边这行先退掉
  rowB.row.tiles.forEach((k, i) => { if (i !== 1) P.on(k, t14b, t14c); });
  sfx('pop', t13b, { g: 0.6 }); sfx('pop', t14a, { g: 0.6, p: -0.3 }); sfx('pop', t14b, { g: 0.6, p: 0.3 }); sfx('pop', t14c, { g: 0.6 });
  const hlA1 = P.flagHl(rowB.row, 1, t14b, Tend('e14') + 0.2); hlA1.dataset.name = '减号前的空格标记';
  const hlA2 = P.flagHl(rowB.row, 2, T('e14', '后面没有空格') - 0.1, Tend('e14') + 0.2); hlA2.dataset.name = '5 前面的空格标记';

  // e15、e16：排版软件粘来的乘号与报错原文（回显 out_06_syntax.txt 的 k3）
  const lineX = tokenRow(X3 + 200, 560, ['print', 0, '3', 1, '×', 1, '4', 1], { th: 150, fs: 64 });
  const t15c = T('e15', '从排版') - 0.1;             // 从排版软件里：这一行热着进场
  const t15b = T('e15', '粘贴') - 0.2;               // 粘贴过来的符号：整行亮
  const t16a = T('e16') - 0.2;                       // 报错原文出现
  const t16x = T('e16', '报错') - 0.15;              // 报错时：这一行变成出错的样子
  const t16b = T('e16', '该换成什么') - 0.2;         // 该换成什么：换成的那个字符
  P.hot(lineX.row.tiles, t15c); sfx('whoosh', t15c, { g: 0.5, p: -0.2 });
  lineX.row.tiles.forEach((k) => P.on(k, t15b, t16a));
  lineX.row.tiles.forEach((k) => P.on(k, t16x, t16b, { cls: 'k-term' }));
  sfx('blip', t15b, { g: 0.6 }); sfx('error', t16x, { g: 0.7 });
  const term = P.term(board, x3, 770, [{
    html: esc("Compiler Error: invalid character ") + "'<b>×</b>'" +
          esc(" (U+00D7 multiplication sign); use ") + "'<b>*</b>'" + esc(" instead")
  }], { fs: 42, w: 1420 });
  show(term.el, t16a, { d: 0.25, y: 0 }); sfx('error', t16a + 0.15, { g: 0.6 });
  const fix = P.plate(board, X3 + 900, 560, 620, 180, 'term');
  h('div', '', fix, '<span style="opacity:.45">×</span><span style="margin:0 46px">→</span><span style="color:#ffffff">*</span>');
  css(fix.firstChild, { position: 'absolute', left: '0', right: '0', top: '22px', textAlign: 'center', fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '120px', lineHeight: 1.1, whiteSpace: 'nowrap' });
  show(fix, t16b, { d: 0.25, y: 0 }); sfx('chime', t16b + 0.1, { g: 0.6, p: 0.3 });
});
