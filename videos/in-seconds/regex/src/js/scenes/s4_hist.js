// 历史：1951 年克莱尼的备忘录（H1–H4）→ 三种运算至今是骨架（WK）→ 六十年代汤普森让编辑器的搜索认得正则（R1）
// → 1968 年论文：以往的搜索走不通要退回去，他让所有可能同时走（T1）。
// 版面：上方年份轴常驻；1951 一段左边备忘录、右边神经元网络（随后换成命名的原话），下方三块运算；
// 六十年代一段三块运算收成上方一条，下面是编辑器的查找（写死的词 → 正则）；1968 一段换成两棵走法树：左边回溯，右边同时走。
scene('hist', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tH1 = Q(T('h1')), tNet = Q(T('h2', '神经元')), tOr = Q(T('h3', '或')), tThen = Q(T('h3', '接着')), tStar = Q(T('h3', '零次'));
  const tName = Q(T('h4', '正则事件')), tWel = Q(T('h5')), tBone = Q(T('h6', '骨架')), tSixty = Q(T('h7', '六十年代')), tEd = Q(T('h7', '编辑器'));
  const tRe = Q(T('h8', '认得了')), tBefore = Q(T('h8', '在那之前')), tPaper = Q(T('h9', '论文')), tBack = Q(T('h9', '以往')), tPar = Q(T('h10', '同时')), tFast = Q(T('h10', '极快'));

  yearAxis(world, [[s.start, 1951], [tSixty, 1968], [tPaper, 1968]], [[1951, '1951'], [1968, '1968'], [2026, tr('今天', 'now')]], c0 + 0.05);
  sfx('whoosh', c0 + 0.05, { g: 0.5 });

  // ── 1951：备忘录 ──
  const memo = card(world, 120, 236, 780, [
    ['k', tr('兰德公司研究备忘录 RM-704 · 1951 年 12 月', 'RAND Research Memorandum RM-704 · Dec 1951')],
    ['zh2', tr('神经网络与有限自动机中事件的表示', 'Representation of Events in Nerve Nets and Finite Automata')],
    ['en2', 'Representation of Events in Nerve Nets and Finite Automata'],
    ['who', tr('S. C. 克莱尼（Kleene），数学家', 'S. C. Kleene, mathematician')],
  ]);
  slide(memo, tH1 - 0.2, { x: -50, d: 0.5 }); sfx('pop', tH1 - 0.2, { g: 0.6, p: -0.5 });
  // 卡片里的几行依次出现：编号与日期、标题、作者（作者在说到「克莱尼」之前写出）
  const mRows = [...memo.children];
  mRows.forEach((r, i) => { if (i) { show(r, tH1 + 0.3 + 0.9 * i, { y: 8, d: 0.35 }); sfx('tick', tH1 + 0.3 + 0.9 * i, { g: 0.35, p: -0.5 }); } });

  // ── 神经元网络：三个输入接一个神经元；输入依次传来信号，凑成一种样子时它放电 ──
  const net = h('div', 'abs', world); px(net, 1000, 236, 800, 340);
  const ns = svg('svg', { width: 800, height: 340, viewBox: '0 0 800 340' }, net);
  const IN = [[70, 70], [70, 170], [70, 270]], OUT = [470, 170];
  const syn = IN.map(([x, y]) => svg('path', { d: `M${x + 30},${y} C${(x + OUT[0]) / 2},${y} ${(x + OUT[0]) / 2},${OUT[1]} ${OUT[0] - 46},${OUT[1]}`, fill: 'none', stroke: '#4A4C58', 'stroke-width': 5 }, ns));
  IN.forEach(([x, y]) => svg('circle', { cx: x, cy: y, r: 30, fill: 'none', stroke: '#8E8D9A', 'stroke-width': 5 }, ns));
  const axon = svg('path', { d: `M${OUT[0] + 46},${OUT[1]} L760,${OUT[1]}`, fill: 'none', stroke: '#4A4C58', 'stroke-width': 5 }, ns);
  const soma = svg('circle', { cx: OUT[0], cy: OUT[1], r: 46, fill: 'none', stroke: '#ECE9E2', 'stroke-width': 6 }, ns);
  const pulses = IN.map(() => svg('circle', { r: 10, fill: '#4FD6E0', opacity: 0 }, ns));
  const fire = svg('circle', { r: 12, fill: '#FF6AA8', opacity: 0 }, ns);
  const netLab = txt(net, 'lab', tr('神经元网络', 'nerve net'), 0, 300); css(netLab, { color: 'var(--ink)', fontSize: '32px', top: '300px', left: '20px' });
  const fireLab = txt(net, 'lab', tr('放电', 'fires'), 640, 110); css(fireLab, { color: 'var(--quant)', fontSize: '32px', opacity: 0 });
  show(net, tNet - 0.3, { y: 16, d: 0.5 });
  // 三轮：每轮三个输入依次发信号（0.25 秒一个），信号走到神经元；第三个到达时神经元放电，脉冲沿轴突跑出去
  const ROUND = 1.3, rounds = [0, 1, 2].map((k) => tNet + 0.2 + k * ROUND);
  const lens = syn.map((p) => p.getTotalLength());
  F((t) => {
    let fireA = 0, fx = 0;
    pulses.forEach((pl, i) => {
      let shown = false;
      for (const r0 of rounds) {
        const k = (t - (r0 + i * 0.25)) / 0.55;
        if (k >= 0 && k <= 1) { const pt = syn[i].getPointAtLength(lens[i] * ease.io3(k)); pl.setAttribute('cx', pt.x.toFixed(1)); pl.setAttribute('cy', pt.y.toFixed(1)); shown = true; }
      }
      pl.setAttribute('opacity', shown ? 1 : 0);
    });
    for (const r0 of rounds) { const k = (t - (r0 + 0.5 + 0.55)) / 0.5; if (k >= 0 && k <= 1) { fireA = 1; fx = k; } }
    fire.setAttribute('opacity', fireA); fire.setAttribute('cx', (OUT[0] + 46 + fx * 244).toFixed(1)); fire.setAttribute('cy', OUT[1]);
    soma.setAttribute('stroke', fireA && fx < 0.5 ? '#FF6AA8' : '#ECE9E2');
    fireLab.style.opacity = t >= rounds[0] + 1.05 ? 1 : 0;                  // 第一次放电之后一直标着
  });
  rounds.forEach((r0) => sfx('blip', r0 + 1.05, { g: 0.35, p: 0.5 }));
  fadeOutAt(net, tName - 0.4, 0.35);

  // ── 命名的原话：盖在神经元网络的位置 ──
  const qt = quote(world, 1000, 236, 800,
    tr('我们将描述一类事件，<br>称之为<span class="q1">「正则事件」</span>。<br><span class="q2">（欢迎提议更贴切的名称。）</span>', 'a class of events which we will call <span class="q1">“regular events.”</span> <span class="q2">(We would welcome any suggestions as to a more descriptive term.)</span>'),
    'We shall presently describe a class of events which we will call "regular events." (We would welcome any suggestions as to a more descriptive term.)',
    tr('RM-704 第 46 页', 'RM-704, p. 46'));
  show(qt, tName - 0.25, { y: 14, d: 0.45 }); sfx('pop', tName - 0.25, { g: 0.55, p: 0.5 });
  const q1 = qt.querySelector('.q1'), q2 = qt.querySelector('.q2');
  to(q1, tName, { color: '#FF6AA8', duration: 0.3 });
  fromTo(q2, tName - 0.25, { opacity: 0.35 }, { opacity: 0.35, duration: 0.01 });
  to(q2, tWel, { opacity: 1, color: '#FF6AA8', duration: 0.35 }); sfx('tick', tWel, { g: 0.5, p: 0.5 });

  // ── 三种运算：克莱尼的写法，h6 时右边接上今天的写法 ──
  const ops = h('div', 'abs', world); px(ops, 120, 628, 1680, 250);
  const OPS = [['E∨F', tr('或', 'or'), 'a|b', tOr], ['EF', tr('接着', 'then'), 'ab', tThen], ['E*F', tr('零次或多次', 'zero or more'), 'a*', tStar]];
  const tiles = OPS.map(([k, say, now, tt], i) => {
    const tile = h('div', 'op-tile', ops); px(tile, i * 580, 0, 520, 250);
    const sym = h('div', 'pat op-sym', tile, hl(k));
    const lab = h('div', 'op-lab', tile, say);
    const arr = h('div', 'op-arr', tile, '→');
    const nw = h('div', 'pat op-now', tile, hl(now));
    slide(tile, tt - 0.15, { y: 24, d: 0.4 }); sfx('pop', tt - 0.15, { g: 0.55, p: -0.6 + 0.6 * i });
    [arr, nw].forEach((e) => show(e, Q(T('h6')) + 0.1 + 0.15 * i, { x: -16, y: 0, d: 0.35 }));
    return tile;
  });
  const opsNote = txt(ops, 'lab', tr('1951 年的写法', 'Kleene, 1951'), 0, -46); css(opsNote, { fontSize: '30px', top: '-48px' });
  const nowNote = txt(ops, 'lab', tr('今天的写法', 'today'), 330, -46); css(nowNote, { fontSize: '30px', top: '-48px', color: 'var(--esc)' });
  show(opsNote, tOr - 0.15, { d: 0.3 }); show(nowNote, Q(T('h6')) + 0.1, { d: 0.3 });
  sfx('chime', tBone, { g: 0.5 });

  // ── 六十年代：备忘录与原话退场，三块运算收成上方一条（缩到 0.5），右上是汤普森 ──
  [memo, qt].forEach((e) => fadeOutAt(e, tSixty - 0.2, 0.4));
  fadeOutAt(opsNote, tSixty - 0.2, 0.3); fadeOutAt(nowNote, tSixty - 0.2, 0.3);
  to(ops, tSixty, { x: 0, y: 236 - 628, scale: 0.6, transformOrigin: '0% 0%', duration: 0.7, ease: 'power3.inOut' }); sfx('whoosh', tSixty, { g: 0.5 });
  const kt = h('div', 'abs', world); px(kt, 1190, 236, 640);
  const ktN = h('div', '', kt, tr('肯·汤普森（Thompson）', 'Ken Thompson')); css(ktN, { font: '700 46px "Sans SC"', color: 'var(--ink)' });
  const ktB = h('div', '', kt, tr('贝尔实验室', 'Bell Labs')); css(ktB, { font: '500 32px "Sans SC"', color: 'var(--mute)', marginTop: '6px' });
  const ktP = h('div', '', kt, tr('1968 年论文《正则表达式搜索算法》', '1968 paper “Regular Expression Search Algorithm”')); css(ktP, { font: '500 32px "Sans SC"', color: 'var(--mute)', marginTop: '6px' });
  slide(kt, tSixty + 0.2, { x: 40, d: 0.45 }); sfx('pop', tSixty + 0.2, { g: 0.5, p: 0.5 });
  fromTo(ktP, tSixty + 0.2, { opacity: 0 }, { opacity: 0, duration: 0.01 }); to(ktP, tPaper - 0.1, { opacity: 1, color: '#ECE9E2', duration: 0.35 });

  // ── 编辑器：同一行字，上一行按写死的词找，下一行按正则找 ──
  const WORDS = ['ad', 'abd', 'acd', 'abcbd', 'axd'];
  const LINE = WORDS.join('   ');
  const RE = /a(b|c)*d/g;
  const reHits = [...LINE.matchAll(RE)].map((m) => [m.index, m.index + m[0].length]);
  const litHits = [...LINE.matchAll(/abd/g)].map((m) => [m.index, m.index + 3]);
  const ed = h('div', 'panel', world); px(ed, 120, 430, 1680, 480);
  const edBar = h('div', 'abs mono', ed, 'ed'); css(edBar, { left: '0', top: '0', width: '100%', height: '56px', background: '#1B1D25', borderBottom: '2px solid #262833', padding: '10px 24px', fontSize: '28px', color: '#8E8D9A' });
  const lineHtml = (hits, cls) => { let o = '', i = 0; for (const [a, b] of hits) { o += esc(LINE.slice(i, a)) + `<span class="${cls}">${esc(LINE.slice(a, b))}</span>`; i = b; } return o + esc(LINE.slice(i)); };
  const mkRow = (y, query, hits, cls, n, label) => {
    const r = h('div', 'abs', ed); px(r, 40, y, 1600, 180);
    const lb = h('div', 'lab', r, label); css(lb, { position: 'absolute', left: 0, top: 0, fontSize: '32px', color: label.startsWith(tr('正则', 'regex')) ? 'var(--ink)' : 'var(--mute)' });
    const q = h('div', 'find', r); css(q, { left: '0', top: '46px' });
    const qi = h('div', 'in', q, query); css(qi, { minWidth: '300px' });
    const qn = h('div', 'res', q, tr(`${n} 处`, `${n}`)); css(qn, { minWidth: '80px', fontSize: '30px', color: 'var(--ink)' });
    const ln = h('div', 'edl', r, lineHtml(hits, cls)); css(ln, { left: '560px', top: '60px', fontSize: '52px', color: '#8E8D9A' });
    return { r, lb, ln };
  };
  const rowA = mkRow(80, esc('abd'), litHits, 'm lit', litHits.length, tr('写死的词', 'a fixed word'));
  const rowB = mkRow(290, hl('a(b|c)*d'), reHits, 'm', reHits.length, tr('正则：a，接着任意个 b 或 c，接着 d', 'regex: a, any number of b or c, then d'));
  wipe(ed, tEd - 0.3, { dir: 't', d: 0.45 }); sfx('whoosh', tEd - 0.3, { g: 0.45 });
  show(rowA.r, tEd, { y: 12, d: 0.35 }); sfx('pop', tEd, { g: 0.5 });
  show(rowB.r, tRe, { y: 12, d: 0.4 }); sfx('chime', tRe + 0.2, { g: 0.55 });
  // 「在那之前」：上一行（写死的词）亮一下，下一行退淡
  sfx('tick', tBefore, { g: 0.45 }); to(rowA.lb, tBefore, { color: '#ECE9E2', duration: 0.3 });
  fadeOutAt(ed, tPaper - 0.3, 0.4); sfx('whoosh', tPaper - 0.3, { g: 0.4 }); sfx('pop', tPaper + 0.1, { g: 0.45, p: -0.4 });

  // ── 1968：两棵走法树。左：以往的搜索，走不通就退回上一个岔口；右：汤普森，到岔口分头同时走 ──
  const PW = 800, PH = 480, PY = 430;
  const mkPanel = (x, title, mode, color) => {
    const p = h('div', 'abs', world); px(p, x, PY, PW, PH);
    const tt = h('div', '', p, title); css(tt, { font: '700 36px "Sans SC"', color });
    const tree = pathTree(p, 20, 70, PW - 120, 300, mode, { seg: 0.34 });
    const cnt = h('div', 'mono', p, ''); css(cnt, { position: 'absolute', left: '0', top: '400px', fontSize: '32px', color: 'var(--mute)' });
    return { p, tree, cnt };
  };
  const L1 = mkPanel(120, tr('以往：走不通，就退回去换一条', 'before: dead end → go back, try another'), 'back', '#ECE9E2');
  const R1 = mkPanel(1000, tr('汤普森：所有可能同时往前走', 'Thompson: all paths at once'), 'par', '#4FD6E0');
  show(L1.p, tPaper + 0.1, { y: 16, d: 0.45 }); show(R1.p, tPaper + 0.3, { y: 16, d: 0.45 });
  const endB = L1.tree.run(tBack), endP = R1.tree.run(tPar);
  // 走了几段：随点的移动加一
  const counter = (el, t0, n, seg) => { let last = null; F((t) => { const k = t < t0 ? 0 : Math.min(n, Math.floor((t - t0) / seg) + 1); const v = k ? tr(`走了 ${k} 段`, `${k} steps`) : ''; if (v !== last) { el.textContent = v; last = v; } }); };
  counter(L1.cnt, tBack, 12, 0.34); counter(R1.cnt, tPar, 4, 0.34);
  for (let i = 0; i < 12; i++) sfx(i % 3 === 2 ? 'error' : 'tick', tBack + i * 0.34, { g: i % 3 === 2 ? 0.25 : 0.3, p: -0.5 });
  for (let i = 0; i < 4; i++) sfx('tick', tPar + i * 0.34, { g: 0.35, p: 0.5 });
  sfx('chime', endB, { g: 0.35, p: -0.5 }); sfx('chime', endP, { g: 0.5, p: 0.5 });
  // 「极快」：右边一棵的终点亮起之后，标题下加一道青线
  const fastBar = blk(R1.p, '', 0, 54, 500, 5); fastBar.style.background = 'var(--esc)';
  fromTo(fastBar, tFast, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.4, ease: 'power3.out', immediateRender: true });

  gauge(s.start + 0.05, 'E∨F', null, '1951');
  gauge(tRe, 'a(b|c)*d', reHits.length, tr('六十年代', '1960s'));
  gauge(tPaper, 'a(b|c)*d', null, '1968');
  drift(cam, s, -1);
});
