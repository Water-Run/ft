// 地位：到了 Perl，正则的本事越做越多，别的语言照搬（E1 的原话）；今天从编程语言、数据库到 Excel 都认它（X1–X5）；
// Perl 的作者却说这些「正则」和真正的正则只沾一点边（W1）。
// 版面：年份轴与左上一条三种运算与上一场同一处；左栏 Perl 与 JavaScript 规范的原话（s4 起换成 Perl 作者的原话）；
// 右栏六行是同一个日期正则在各处的写法，s4 起退淡；s5 时三种运算那一条亮起：「真正的正则」只有这三种。
scene('status', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tPerl = Q(T('s1', 'Perl')), tCopy = Q(T('s2', '照搬')), tNow = Q(T('s2', '今天')), tDb = Q(T('s3', '数据库')), tXl = Q(T('s3', 'Excel'));
  const tWall = Q(T('s4', '作者')), tReal = Q(T('s5', '真正')), tEdge = Q(T('s5', '一点边'));
  yearAxis(world, [[s.start, 1968], [tNow - 0.2, 2026]], [[1951, '1951'], [1968, '1968'], [2026, tr('今天', 'now')]]);

  // 左上：三种运算一条（上一场收成的样子，同一处、同一大小）
  const ops = h('div', 'abs', world); px(ops, 120, 236, 1680, 250); css(ops, { transform: 'scale(0.6)', transformOrigin: '0% 0%' });
  const OPS = [['E∨F', tr('或', 'or'), 'a|b'], ['EF', tr('接着', 'then'), 'ab'], ['E*F', tr('零次或多次', 'zero or more'), 'a*']];
  const tiles = OPS.map(([k, say, now], i) => {
    const tile = h('div', 'op-tile', ops); px(tile, i * 580, 0, 520, 250);
    h('div', 'pat op-sym', tile, hl(k)); h('div', 'op-lab', tile, say); h('div', 'op-arr', tile, '→'); h('div', 'pat op-now', tile, hl(now));
    return tile;
  });
  dimTo(ops, tPerl - 0.3, 0.4);
  // s5：「真正的正则」——三块的边框变青，右边写上它是什么
  to(ops, tReal - 0.2, { opacity: 1, duration: 0.35 });
  tiles.forEach((tl_, i) => to(tl_, tReal - 0.2 + 0.08 * i, { borderColor: '#4FD6E0', duration: 0.3 }));
  const realLab = txt(world, 'lab', tr('数学上真正的正则：<b>只有这三种运算</b>', 'real regular expressions: <b>just these three operations</b>'), 1160, 296); css(realLab, { fontSize: '34px' });
  show(realLab, tReal - 0.2, { x: -16, y: 0, d: 0.35 }); sfx('chime', tReal - 0.2, { g: 0.5, p: 0.3 });

  // ── 左栏：Perl ──
  const perl = txt(world, '', 'Perl', 120, 420); css(perl, { font: '800 112px "Inter"', letterSpacing: '-.03em', lineHeight: 1 });
  const perlSub = txt(world, 'lab', tr('一种编程语言', 'a programming language'), 128, 548); css(perlSub, { fontSize: '32px' });
  slam(perl, tPerl, { from: 1.2, d: 0.4 }); sfx('thud', tPerl, { g: 0.6, p: -0.5 }); show(perlSub, tPerl + 0.2, { d: 0.3 });
  const ecma = quote(world, 120, 630, 700, tr('「正则表达式的形式与功能，<br>照 Perl 5 语言的正则设计。」', ''),
    'The form and functionality of regular expressions is modelled after the regular expression facility in the Perl 5 programming language.',
    tr('JavaScript 的语言规范 ECMA-262 §22.2', 'ECMA-262 (JavaScript) §22.2'));
  ecma.querySelector('.zh').style.fontSize = '38px';
  const tSkill = Q(T('s1', '本事'));
  wipe(ecma, tSkill - 0.1, { dir: 'l', d: 0.6 }); sfx('tick', tSkill - 0.1, { g: 0.5, p: -0.4 });
  fadeOutAt(ecma, tWall - 0.35, 0.35);
  const wall = quote(world, 120, 630, 720, tr('「我们所说的“正则表达式”，<br>和真正的正则表达式<span class="hl">只沾一点边</span>。」', ''),
    'what we call “regular expressions”, which are only marginally related to real regular expressions',
    tr('Larry Wall，Perl 的作者，2002 年', 'Larry Wall, creator of Perl, 2002'));
  wall.querySelector('.zh').style.fontSize = '38px';
  show(wall, tWall - 0.1, { y: 14, d: 0.4 }); sfx('pop', tWall - 0.1, { g: 0.55, p: -0.4 });
  to(wall.querySelector('.hl'), tEdge, { color: '#FF6AA8', duration: 0.3 }); sfx('tick', tEdge, { g: 0.5, p: -0.4 });

  // ── 右栏：同一个日期正则在六个地方的写法（只有正则那一段着色，其余退成灰） ──
  const R = (x) => `<span class="tk-esc">${esc(x)}</span>`, G = (x) => `<span style="color:#8E8D9A">${esc(x)}</span>`;
  const ROWS = [
    ['JavaScript', G('text.match(') + hls(DATE) + `<span class="tk-anchor">g</span>` + G(')'), tCopy - 0.3],
    ['Python', G('re.findall(') + R('r"\\d{4}-\\d{2}-\\d{2}"') + G(', text)'), tCopy + 0.2],
    ['Java', G('Pattern.compile(') + R('"\\\\d{4}-\\\\d{2}-\\\\d{2}"') + G(')'), tCopy + 0.6],
    ['PostgreSQL', G('col ~ ') + R("'[0-9]{4}-[0-9]{2}-[0-9]{2}'"), tNow],
    ['MySQL', G('REGEXP_LIKE(col, ') + R("'[0-9]{4}-[0-9]{2}-[0-9]{2}'") + G(')'), tNow + 0.35],
    ['Excel', G('=REGEXTEST(A1, ') + R('"\\d{4}-\\d{2}-\\d{2}"') + G(')'), tNow + 0.7],
  ];
  const right = h('div', 'abs', world); px(right, 880, 466, 940, 500);
  ROWS.forEach(([name, code, t], i) => {
    const y = i * 84;
    const nm = h('div', '', right, name); css(nm, { position: 'absolute', left: '0', top: y + 'px', font: '700 30px "Inter"', color: 'var(--ink)', lineHeight: '44px' });
    const cd = h('div', 'mono', right, code); css(cd, { position: 'absolute', left: '196px', top: y + 'px', fontSize: '28px', lineHeight: '44px', whiteSpace: 'nowrap' });
    [nm, cd].forEach((e) => wipe(e, Q(t, 0.125), { dir: 'l', d: 0.4 }));
    sfx(i % 2 ? 'tick' : 'blip', Q(t, 0.125), { g: 0.35, p: 0.2 + 0.1 * i });
  });
  const rule = blk(right, '', 176, 0, 3, 6 * 84 - 40); rule.style.background = '#3A3C48';
  wipe(rule, tCopy, { dir: 't', d: 0.5 });
  dimTo(right, tWall - 0.2, 0.3);
  const nowLab = txt(world, 'lab', tr('今天，同一条日期正则：', 'today, the same date regex:'), 880, 410); css(nowLab, { fontSize: '30px' });
  show(nowLab, tNow - 0.2, { d: 0.3 }); dimTo(nowLab, tWall - 0.2, 0.3);

  gauge(s.start + 0.05, DATE, null, 'Perl');
  gauge(tNow, DATE, null, tr('处处都认', 'everywhere'));
  gauge(tReal, 'a|b', null, tr('真正的正则', 'the real thing'));
  drift(cam, s, 1);
});
