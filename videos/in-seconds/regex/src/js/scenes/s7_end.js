// 结论：回到开头那一行字。大号日期正则、字带与找到的两处，与 what、scan 两场同一处；
// 「生在数学里」——下方左边接上 1951 年的三种运算；「如今到处都是」——右边接上今天认它的地方；
// 「电脑怎么试」——十段格子在字带上从头再走一遍，十段全对的两处亮起。
scene('end', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tMath = Q(T('c1', '数学')), tAll = Q(T('c2', '到处')), tTry = Q(T('c2', '怎么试'));

  const pat = txt(world, 'pat', hls(DATE) + '<span class="tk-anchor">g</span>', PAT.x, PAT.y); css(pat, { fontSize: PAT.fs + 'px' });
  show(pat, c0 + 0.05, { y: -12, d: 0.45 }); sfx('pop', c0 + 0.05, { g: 0.5 });
  const DATES = [12, 26];
  const tp = tape(world, DATA.text, { x: TP.x, y: TP.y, cw: TP.cw, fs: TP.fs, state: (t) => {
    const st = {};
    for (const p of DATES) if (t < tTry || t >= tTry + (p === 12 ? 0.75 : 1.5)) for (let i = 0; i < 10; i++) st[p + i] = PIECE_KIND[i];
    return st;
  } });
  wipe(tp.el, c0 + 0.15, { dir: 'l', d: 0.5 });

  // 生在数学里：三种运算（与 hist 结尾同一个样子，缩到 0.6）
  const ops = h('div', 'abs', world); px(ops, 120, 690, 1680, 250); css(ops, { transformOrigin: '0% 0%' });
  const OPS = [['E∨F', tr('或', 'or'), 'a|b'], ['EF', tr('接着', 'then'), 'ab'], ['E*F', tr('零次或多次', 'zero or more'), 'a*']];
  OPS.forEach(([k, say, now], i) => {
    const tile = h('div', 'op-tile', ops); px(tile, i * 580, 0, 520, 250);
    h('div', 'pat op-sym', tile, hl(k)); h('div', 'op-lab', tile, say); h('div', 'op-arr', tile, '→'); h('div', 'pat op-now', tile, hl(now));
  });
  fromTo(ops, tMath - 0.2, { autoAlpha: 0, scale: 0.6, y: 20 }, { autoAlpha: 1, scale: 0.6, y: 0, duration: 0.45, ease: 'power3.out', immediateRender: true });
  const y51 = txt(world, 'lab', tr('1951 年，数学', '1951, mathematics'), 120, 640); css(y51, { fontSize: '30px' });
  show(y51, tMath - 0.2, { d: 0.35 }); sfx('pop', tMath - 0.2, { g: 0.5, p: -0.5 });

  // 如今到处都是
  const now = txt(world, 'lab', tr('今天', 'today'), 1200, 640); css(now, { fontSize: '30px' });
  const names = h('div', 'abs', world); px(names, 1200, 690, 620); css(names, { whiteSpace: 'normal', font: '700 34px/1.65 "Inter"', color: 'var(--ink)' });
  names.innerHTML = ['JavaScript', 'Python', 'Java', 'PostgreSQL', 'MySQL', 'Excel'].map((n) => `<span style="margin-right:28px">${n}</span>`).join(' ');
  show(now, tAll - 0.2, { d: 0.35 }); show(names, tAll - 0.1, { y: 12, d: 0.4 }); sfx('pop', tAll - 0.1, { g: 0.5, p: 0.5 });

  // 电脑怎么试：十段格子从头再走一遍（每个起点 0.06 秒，十段全对的两处停一下）
  const row = h('div', 'abs', world); css(row, { display: 'flex' }); px(row, TP.x, TP.y - 84);
  DATA.pieces.forEach((p, k) => { const e = h('div', 'mono', row, esc(p)); css(e, { width: TP.cw + 'px', height: '70px', lineHeight: '66px', textAlign: 'center', fontSize: '30px', fontWeight: 600, border: '2px solid var(--esc)', color: PIECE_KIND[k] === 'esc' ? 'var(--esc)' : 'var(--ink)' }); });
  const STOPS = [[0, 0], [12, 0.75], [12, 1.0], [26, 1.5], [26, 1.8], [29, 2.0]];   // [起点, 相对 tTry 的时刻]
  F((t) => {
    const k = t - tTry; let pos = 0;
    for (let i = 0; i < STOPS.length - 1; i++) { const [p0, a] = STOPS[i], [p1, b] = STOPS[i + 1]; if (k >= a) pos = p0 + (p1 - p0) * clamp((k - a) / (b - a)); }
    row.style.left = (TP.x + pos * TP.cw).toFixed(1) + 'px';
  });
  fromTo(row, tTry - 0.15, { autoAlpha: 0, y: -30 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out', immediateRender: true });
  fadeOutAt(row, tTry + 2.5, 0.35);
  sfx('whoosh', tTry, { g: 0.4 }); sfx('chime', tTry + 0.75, { g: 0.5, p: -0.3 }); sfx('chime', tTry + 1.5, { g: 0.5, p: 0.3 });

  gauge(s.start + 0.05, DATE, 2);
  drift(cam, s, 1);
});
