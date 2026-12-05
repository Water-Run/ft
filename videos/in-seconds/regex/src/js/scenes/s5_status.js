// 地位：Perl 把正则的本事越做越多，别的语言照搬（ECMA-262 的原话）；今天从编程语言、数据库到 Excel 都认它（X1–X5）；
// Larry Wall 却说这些「正则」和真正的正则只沾一点边（W1）。右栏六行是同一个日期正则在各处的写法。
scene('status', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tPerl = Q(T('s1', 'Perl')), tCopy = Q(T('s2', '照搬')), tNow = Q(T('s2', '今天')), tDb = Q(T('s3', '数据库')), tXl = Q(T('s3', 'Excel'));
  const tWall = Q(T('s4', '作者')), tReal = Q(T('s5', '真正')), tEdge = Q(T('s5', '一点边'));
  yearAxis(world, [[s.start, 1973], [tNow - 0.3, 2026]], [[1951, '1951'], [1968, '1968'], [1973, '1973'], [2026, tr('今天', 'now')]]);

  // 左栏：Perl
  const perl = txt(world, '', 'Perl', 150, 236); css(perl, { font: '800 120px "Inter"', letterSpacing: '-.03em' });
  const perlSub = txt(world, 't-s mute', tr('一种编程语言', 'a programming language'), 158, 376);
  slam(perl, tPerl, { from: 1.25, d: 0.4 }); sfx('thud', tPerl, { g: 0.6, p: -0.5 }); show(perlSub, tPerl + 0.2, { d: 0.3 });
  const ecma = quote(world, 150, 450, 560, 'The form and functionality of regular expressions is modelled after the regular expression facility in the Perl 5 programming language.',
    tr('正则表达式的形式与功能，照 Perl 5 语言的正则设计。', ''), 'ECMA-262 (JavaScript) · §22.2');
  ecma.querySelector('.en').style.fontSize = '30px'; ecma.querySelector('.zh').style.fontSize = '30px'; ecma.querySelector('.by').style.fontSize = '26px';
  wipe(ecma, Q(T('s1', '本事')), { dir: 'l', d: 0.6 }); sfx('tick', Q(T('s1', '本事')), { g: 0.5, p: -0.4 });
  // 右栏：六处写法
  const S = (c, x) => `<span style="color:var(--${c})">${esc(x)}</span>`;
  const ROWS = [
    ['JavaScript', 'text.match(' + hls(DATE) + S('anchor', 'g') + ')', tCopy + 0.1],
    ['Python', 're.findall(' + S('esc', 'r"\\d{4}-\\d{2}-\\d{2}"') + ', text)', tNow],
    ['Java', 'Pattern.compile(' + S('esc', '"\\\\d{4}-\\\\d{2}-\\\\d{2}"') + ')', tNow + 0.25],
    ['PostgreSQL', 'col ~ ' + S('esc', "'[0-9]{4}-[0-9]{2}-[0-9]{2}'"), tDb],
    ['MySQL', 'REGEXP_LIKE(col, ' + S('esc', "'[0-9]{4}-[0-9]{2}-[0-9]{2}'") + ')', tDb + 0.25],
    ['Excel', '=REGEXTEST(A1, ' + S('esc', '"\\d{4}-\\d{2}-\\d{2}"') + ')', tXl],
  ];
  const ov = overlay(world);
  const rows = ROWS.map(([name, code, t], i) => {
    const y = 232 + i * 108;
    const r = h('div', 'abs', world); px(r, 780, y, 1000, 96); css(r, { borderLeft: '4px solid #3A3C48', paddingLeft: '24px' });
    const n = h('div', 'abs', r, name); px(n, 24, 0); css(n, { font: '600 28px "Inter"', color: 'var(--mute)' });
    const c = h('div', 'abs mono', r, code); px(c, 24, 38); css(c, { fontSize: '34px', color: 'var(--ink)' });
    const p = path(ov, `M 560 300 C 680 300, 660 ${y + 48}, 776 ${y + 48}`, 'line', { w: 2, arrow: false });
    p.setAttribute('stroke', '#3A3C48');
    draw(p, t - 0.15, 0.4); slide(r, t, { x: -40, d: 0.45 }); sfx(i % 2 ? 'tick' : 'pop', t, { g: 0.5, p: 0.3 + 0.08 * i });
    return r;
  });
  // Larry Wall：这些「正则」和真正的正则只沾一点边
  const wall = quote(world, 150, 450, 560, 'what we call “regular expressions”, which are <mark>only marginally related to real regular expressions</mark>.',
    tr('我们所说的「正则表达式」，<span class="zm">和真正的正则表达式只沾一点边</span>。', ''), 'Larry Wall · Perl 的作者 · 2002');
  wall.querySelector('.en').style.fontSize = '30px'; wall.querySelector('.zh').style.fontSize = '30px'; wall.querySelector('.by').style.fontSize = '26px';
  exit(ecma, tWall - 0.2, { x: -60, d: 0.35 });
  wipe(wall, tWall + 0.1, { dir: 'l', d: 0.6 }); sfx('tick', tWall + 0.1, { g: 0.6 });
  rows.forEach((r) => to(r, tReal, { opacity: 0.45, duration: 0.5 })); sfx('tick', tReal, { g: 0.45, p: 0.4 });
  wall.querySelectorAll('mark, .zm').forEach((m) => to(m, tReal, { color: '#FF6AA8', duration: 0.3 }));
  // 「真正的正则」是什么：数学上的正则只有三种运算（WK、H3）
  const real = h('div', 'lab', world, tr('真正的正则：只有<br><b class="tk-alt">或</b>、<b class="tk-lit">接着</b>、<b class="tk-quant">零次或多次</b> 三种运算', 'real regular expressions: only <b class="tk-alt">or</b>, <b class="tk-lit">then</b>, <b class="tk-quant">zero or more</b>'));
  px(real, 150, box(wall, world).b + 26, 560); css(real, { whiteSpace: 'normal', lineHeight: '1.45' });
  wipe(real, tWall + 0.95, { dir: 'l', d: 0.5 }); sfx('tick', tWall + 0.95, { g: 0.4, p: -0.4 });   // s4 一开口就写出来，留够读的时间
  gauge(s.start + 0.05, DATE, null, tr('处处都认', 'everywhere'));
  drift(cam, s, 1);
});
