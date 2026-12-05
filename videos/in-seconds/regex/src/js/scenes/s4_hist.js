// 历史：1951 年克莱尼的备忘录（三种运算、「正则事件」、欢迎更贴切的名字）→ 汤普森让编辑器的搜索认得正则（1968 年 CACM）→ grep 取名自 g/re/p。
// 引文与日期见 research/FACTS.md 的 hist 一节（H1–H4、WK、R1、T1、M1、U1）。
scene('hist', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tKle = Q(T('h1', '源头')), tNet = Q(T('h2', '神经元')), tOr = Q(T('h3', '或')), tThen = Q(T('h3', '接着')), tStar = Q(T('h3', '零次'));
  const tReg = Q(T('h4', '正则事件')), tWel = Q(T('h5', '欢迎')), tOps = Q(T('h6', '三种'));   // tOps：说到「三种运算」，每行接上今天的写法
  const tTh = Q(T('h7', '汤普森')), tSearch = Q(T('h8', '认得')), tBefore = Q(T('h8', '之前')), tPub = Q(T('h9', '发表'));
  const tBig = Q(T('h10', '文件太大')), tFit = Q(T('h10', '装不下')), tGrep = Q(T('h11', 'grep')), tG = Q(T('h13', '全局')), tP = Q(T('h13', '打印'));
  const tB = Q(Tend('h6') + 0.1);                                       // 换到汤普森一段
  const tY = T('h7', '六十年代') - 0.1;                               // 「六十年代」：年份轴从 1951 走到 1968，大号年份同步数过去，填上克莱尼退场后的空场
  const tC = Q(Tend('h9') + 0.1);                                       // 换到 grep 一段

  yearAxis(world, [[s.start, 1951], [tY, 1968], [tC, 1973]], [[1951, '1951'], [1968, '1968'], [1973, '1973']], c0 + 0.1);
  sfx('whoosh', c0 + 0.1, { g: 0.5 });
  const yrBig = txt(world, '', '1951', 1000, 360); css(yrBig, { font: '800 220px "Inter"', letterSpacing: '-.03em', color: 'var(--ink)', lineHeight: 1 });
  let yrLast = null;
  F((t) => { const s = String(Math.round(1951 + 17 * ease.io3(clamp((t - tY) / 0.8)))); if (s !== yrLast) { yrBig.textContent = s; yrLast = s; } });
  slam(yrBig, tY, { from: 1.2, d: 0.4 }); sfx('whoosh', tY, { g: 0.4, p: 0.3 }); sfx('tick', tY + 0.8, { g: 0.5, p: 0.3 });
  exit(yrBig, Q(T('h7', '编辑器')), { x: 80, d: 0.4 });              // 说到「编辑器的搜索」时让出右栏，查找框随后进场

  // ── A：克莱尼 ──
  const memo = card(world, 140, 240, 760, [['k', 'RAND RM-704 · 15 December 1951'], ['en', 'Representation of Events in Nerve Nets and Finite Automata'],
    ['zh', tr('《神经网络与有限自动机中事件的表示》', '')], ['k', 'S. C. Kleene']]);
  slide(memo, tKle, { x: -60, d: 0.5 }); sfx('thud', tKle, { g: 0.6, p: -0.5 });
  // 神经网络的小图：三个输入神经元连到一个输出神经元
  const net = h('div', 'abs', world); px(net, 980, 236, 800, 360);
  const sv = svg('svg', { width: 800, height: 360, viewBox: '0 0 800 360' }, net); net.dataset.name = '神经网络';
  const ins = [70, 160, 250].map((y) => [90, y]), outN = [420, 160];
  const lines = ins.map(([x, y]) => svg('line', { x1: x + 34, y1: y, x2: outN[0] - 44, y2: outN[1], stroke: '#8E8D9A', 'stroke-width': 4 }, sv));
  ins.forEach(([x, y]) => svg('circle', { cx: x, cy: y, r: 32, fill: 'none', stroke: '#ECE9E2', 'stroke-width': 4 }, sv));
  const outC = svg('circle', { cx: outN[0], cy: outN[1], r: 42, fill: 'none', stroke: '#FF6AA8', 'stroke-width': 5 }, sv);
  const fire = svg('path', { d: `M ${outN[0] + 50} ${outN[1]} L 620 ${outN[1]}`, stroke: '#FF6AA8', 'stroke-width': 5, fill: 'none', 'marker-end': '' }, sv);
  // 问句：中文一行、原文一行，各算一段（中文是观众读的，原文是出处）
  const q1 = h('div', 'gloss', net); px(q1, 0, 268, 800);
  const q1z = h('div', '', q1, tr('什么样的「事件」，能让网络里某个神经元放电？', 'To what kinds of events can a McCulloch-Pitts nerve net respond by firing a certain neuron?')); css(q1z, { fontSize: '28px', fontWeight: 700, color: 'var(--ink)' });
  const q1e = h('div', '', q1, tr('To what kinds of events can a McCulloch-Pitts nerve net respond by firing a certain neuron?', '')); css(q1e, { fontSize: '26px', marginTop: '4px' });
  wipe(net, Math.min(tNet, Q(tKle + 1.0)), { dir: 'l', d: 0.5 });
  fromTo(fire, tNet + 0.5, { strokeDasharray: '0 200' }, { strokeDasharray: '200 0', duration: 0.5, ease: 'power2.out', immediateRender: true });
  sfx('blip', tNet + 0.5, { g: 0.5, p: 0.4 });
  fadeOutAt(net, tOr - 0.35, 0.3);
  // 三种运算：右栏三行，说到哪一种亮哪一行；h6 时每行接上今天的写法
  const OPS = [['E∨F', tr('或', 'or'), 'a|b', tOr], ['EF', tr('接着', 'then'), 'ab', tThen], ['E*F', tr('零次或多次', 'zero or more'), 'a*', tStar]];
  const head1 = txt(world, 't-s mute', tr('1951 年的写法', 'In 1951'), 980, 252), head2 = txt(world, 't-s mute', tr('今天的正则', 'Regex today'), 1550, 252);
  show(head1, tOr - 0.1, { d: 0.3 }); show(head2, tOps, { d: 0.3 });
  OPS.forEach(([op, name, now, t], i) => {
    const y = 310 + i * 150;
    const a = txt(world, 'pat', hl(op), 980, y); css(a, { fontSize: '84px' });
    const b = txt(world, 'sans t-4', name, 1240, y + 18); b.style.color = 'var(--ink)';
    const arr = txt(world, 'mono t-4 mute', '→', 1470, y + 14);
    const c = txt(world, 'pat', hl(now), 1550, y); css(c, { fontSize: '84px' });
    slam(a, t, { from: 1.3, d: 0.35 }); wipe(b, t + 0.1, { dir: 'l', d: 0.35 }); sfx('pop', t, { g: 0.6, p: 0.2 + 0.15 * i });
    wipe(arr, tOps + 0.15 + i * 0.12, { dir: 'l', d: 0.3 }); sfx('tick', tOps + 0.25 + i * 0.12, { g: 0.35 });
    fromTo(a, tOps + 0.25 + i * 0.12, { scale: 1.12 }, { scale: 1, duration: 0.3, ease: 'power2.out', immediateRender: false }); slide(c, tOps + 0.25 + i * 0.12, { x: -40, d: 0.4 });
    [a, b, arr, c].forEach((e) => fadeOutAt(e, tB, 0.35));
  });
  sfx('chime', tOps, { g: 0.5 });
  [head1, head2].forEach((e) => fadeOutAt(e, tB, 0.35));
  // §7.1 原文：叫作「正则事件」，括号里欢迎更贴切的名称
  const q2 = quote(world, 140, 530, 760,
    'We shall presently describe a class of events which we will call “regular events.” <mark class="w">(We would welcome any suggestions as to a more descriptive term.)</mark>',
    tr('我们将描述一类事件，称之为「正则事件」。<span class="zm">（欢迎提议更贴切的名称。）</span>', ''), 'RM-704 · p.46');
  q2.querySelector('.en').style.fontSize = '34px'; q2.querySelector('.zh').style.fontSize = '30px';
  wipe(q2, tReg, { dir: 'l', d: 0.6 }); sfx('tick', tReg, { g: 0.6 });
  q2.querySelectorAll('mark, .zm').forEach((m) => to(m, tWel, { color: '#FF6AA8', duration: 0.3 })); sfx('pop', tWel, { g: 0.55, p: -0.4 });
  [memo, q2].forEach((e) => exit(e, tB, { x: -80, d: 0.4 }));

  // ── B：汤普森 ──
  const th = card(world, 140, 240, 760, [['k', 'Communications of the ACM · June 1968'], ['en', 'Regular Expression Search Algorithm'],
    ['zh', tr('《正则表达式搜索算法》', '')], ['k', 'Ken Thompson · Bell Telephone Laboratories']]);
  slide(th, tTh, { x: -60, d: 0.5 }); sfx('thud', tTh, { g: 0.6, p: -0.5 });
  const thq = quote(world, 140, 560, 760, 'This compile-search algorithm is incorporated as the context search in a time-sharing text editor.',
    tr('这种先编译再搜索的算法，被用作一个分时文本编辑器里的上下文搜索。', ''), 'CACM 11(6), p.419');
  thq.querySelector('.en').style.fontSize = '34px'; thq.querySelector('.zh').style.fontSize = '30px';
  wipe(thq, tPub, { dir: 'l', d: 0.6 }); sfx('tick', tPub, { g: 0.55, p: -0.4 });
  // 右栏：编辑器的查找框，先「认得正则」（论文里的例子 a(b|c)*d），再回看「之前」只能搜写死的词
  const lblA = txt(world, 't-s mute', tr('之后：搜索认得正则', 'After: search understands regex'), 980, 470);
  const fa = h('div', 'find', world); px(fa, 980, 510); h('div', 'in', fa, hl('a(b|c)*d')).style.minWidth = '520px';
  const lblB = txt(world, 't-s mute', tr('之前：只能搜写死的词', 'Before: only a fixed word'), 980, 270);
  const fb = h('div', 'find', world); px(fb, 980, 310); h('div', 'in', fb, '<span class="tk-lit">2026-11-28</span>').style.minWidth = '520px';
  slide(fa, tSearch, { y: 20, d: 0.45 }); wipe(lblA, tSearch + 0.1, { dir: 'l', d: 0.35 }); sfx('pop', tSearch, { g: 0.6, p: 0.4 });
  slide(fb, tBefore, { y: -20, d: 0.45 }); wipe(lblB, tBefore + 0.1, { dir: 'l', d: 0.35 }); sfx('tick', tBefore, { g: 0.6, p: 0.4 });
  const exa = txt(world, 't-s mute', tr('论文里的例子：a，然后 b 或 c 任意次，然后 d', 'The paper’s example: a, any number of b or c, then d'), 980, 630);
  wipe(exa, tSearch + 0.3, { dir: 'l', d: 0.4 });
  [lblA, fa, lblB, fb, exa].forEach((e) => exit(e, tC, { x: -80, d: 0.4 }));
  [th, thq].forEach((e) => exit(e, tGrep - 0.45, { x: -80, d: 0.4 }));                // 左栏的论文卡留到 grep 出场

  // ── C：grep ──
  const man = card(world, 140, 240, 760, [['k', tr('Unix 第 4 版手册 · 1973 年 3 月', 'Unix 4th Edition manual · March 1973')], ['en', 'grep — search a file for a pattern'],
    ['zh', tr('grep：在文件里按模式搜索', '')]]);
  slide(man, tGrep, { x: -60, d: 0.5 }); sfx('thud', tGrep, { g: 0.6, p: -0.5 });
  // 右栏：一个比编辑器窗口高得多的文件
  const frame = h('div', 'abs', world); px(frame, 1000, 300, 340, 300); css(frame, { border: '3px solid #ECE9E2' });
  const fl = txt(world, 't-s mute', tr('编辑器', 'editor'), 1000, 610);
  const file = h('div', 'abs', world); px(file, 1380, 240, 360, 640); file.dataset.name = '大文件';
  const R = seeded(7);
  const hot = [6, 15, 27, 33];
  for (let i = 0; i < 32; i++) { const b = blk(file, '', 0, i * 20, 120 + Math.floor(R() * 220), 8); b.style.background = hot.includes(i) ? '#FF4D4D' : '#3A3C48'; }
  const fll = txt(world, 't-s mute', tr('文件', 'file'), 1380, 896 - 24);
  wipe(file, tBig, { dir: 't', d: 0.8 }); sfx('whoosh', tBig, { g: 0.45, p: 0.5 }); show(fll, tBig + 0.3, { d: 0.3 });
  wipe(frame, tFit, { dir: 'l', d: 0.4 }); show(fl, tFit + 0.2, { d: 0.3 }); sfx('error', tFit + 0.2, { g: 0.4 });
  // 编辑器装不下这个文件：框变红，框里写明
  const nofit = h('div', 'lab', world, tr('装不下', "doesn't fit")); px(nofit, 1000, 420, 340); css(nofit, { textAlign: 'center', color: 'var(--bad)', fontWeight: 700 });
  show(nofit, tFit + 0.2, { y: 8, d: 0.3 }); to(frame, tFit + 0.2, { borderColor: '#FF4D4D', duration: 0.25 });
  const tOut = Q(T('h11', '单独'));                                        // 把识别正则的代码从编辑器里单独拿出来：编辑器框收走
  [frame, fl, nofit].forEach((e) => exit(e, tOut, { y: 60, d: 0.45 })); sfx('whoosh', tOut, { g: 0.4, p: 0.3 });
  // g/re/p：三段各一种颜色，下面写含义
  // ed 手册里的那条命令（Unix 第 4 版 ed(1)，U1）：取名的出处
  const edl = h('div', 'abs', world, '<span class="mono" style="font-size:34px"><span class="tk-quant">g</span><span class="tk-slash">/</span><span class="tk-esc">regular expression</span><span class="tk-slash">/</span><span class="tk-anchor">command list</span></span>' +
    tr('<div class="sans" style="font-size:26px;color:var(--mute);margin-top:6px">ed 编辑器的命令（1973）：对得上正则的每一行，执行后面的命令</div>', '<div style="font-size:26px;color:var(--mute);margin-top:6px">the ed command: for every line matching the regex, run the commands (ed(1), 1973)</div>'));
  px(edl, 160, 472, 900); css(edl, { whiteSpace: 'normal' });
  wipe(edl, Q(T('h12', '编辑器')), { dir: 'l', d: 0.5 }); sfx('tick', Q(T('h12', '编辑器')), { g: 0.5, p: -0.4 });
  // g/re/p：读到 G、R、P 时各落一段
  const G1 = txt(world, 'pat', '<span class="tk-quant">g</span>', 160, 600), G2 = txt(world, 'pat', '<span class="tk-slash">/</span><span class="tk-esc">re</span>', 250, 600), G3 = txt(world, 'pat', '<span class="tk-slash">/</span><span class="tk-anchor">p</span>', 520, 600);
  [G1, G2, G3].forEach((e) => css(e, { fontSize: '150px' }));
  const GL = [['g', tr('全局：每一行都看', 'global: every line'), 160, 'quant', tG], ['re', tr('正则：对得上的行', 'regular expression'), 340, 'esc', tG + 0.4], ['p', tr('打印出来', 'print'), 610, 'anchor', tP]];
  const glEls = GL.map(([k, m, x, c, t], i) => { const e = txt(world, 'lab', '<b style="color:inherit">' + k + '</b>　' + m, x, 790 + i * 46); e.style.color = `var(--${c})`; wipe(e, t, { dir: 'l', d: 0.35 }); sfx('tick', t, { g: 0.5 }); return e; });
  [[G1, 'G'], [G2, 'R'], [G3, 'P']].forEach(([e, w], i) => { const t = Q(T('h12', w)); slam(e, t, { from: 1.3, d: 0.35 }); sfx('pop', t, { g: 0.55, p: -0.4 + 0.3 * i }); });
  // 打印：文件里对得上的四行飞到画面下方
  const outs = hot.map((i, k) => { const b = blk(world, '', 1000, 700 + k * 22, 200, 8); b.style.background = '#FF4D4D'; return b; });
  outs.forEach((b, k) => fromTo(b, tP + k * 0.08, { x: 380, y: -460 + (hot[k] * 20) - k * 22, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.55, ease: 'power3.inOut', immediateRender: true }));
  sfx('blip', tP + 0.3, { g: 0.5, p: 0.3 });
  gauge(s.start + 0.05, null, null, tr('1951 · 正则事件', '1951 · regular events'));
  gauge(tY + 0.8, null, null, '1968');                                    // 年份落到 1968，附注跟着换
  gauge(tTh, 'a(b|c)*d', null, 'CACM 1968');
  gauge(tGrep, null, null, 'g/re/p · 1973');
  drift(cam, s, -1);
});
