// 结论：一行符号描述文字的样子（片名卡的正则与示例文字回来）；下面三样各自回指前面的一章：1951 的三种运算、今天的六处、逐格去试的十段。
scene('end', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tSym = Q(T('c1', '符号')), tMath = Q(T('c1', '数学')), tAll = Q(T('c2', '到处')), tTry = Q(T('c2', '也得') - 0.4);
  const big = txt(world, 'pat', `${hls(DATE)}<span class="tk-anchor">g</span>`, 160, 206); css(big, { fontSize: '120px' });
  wipe(big, c0 + 0.05, { dir: 'l', d: 0.5 }); sfx('whoosh', c0 + 0.05, { g: 0.5 });
  const tp = tape(world, DATA.text, { x: TP.x, y: 446, cw: TP.cw, fs: TP.fs, state: (t) => (t >= tSym ? spansState(DATE, [[12, 22], [26, 36]]) : {}) });
  wipe(tp.el, c0 + 0.15, { dir: 'l', d: 0.5 }); sfx('chime', tSym, { g: 0.5 });
  // 三样回指
  const k1 = txt(world, 'pat', `${hl('E∨F')}　${hl('EF')}　${hl('E*F')}`, 160, 640); css(k1, { fontSize: '60px' });
  const k1l = txt(world, 'mono t-s mute', '1951', 160, 732);
  const k2 = h('div', 'abs', world, 'JavaScript · Python · Java<br>PostgreSQL · MySQL · Excel'); px(k2, 760, 632); css(k2, { font: '600 36px/1.5 "Inter"', color: 'var(--ink)' });
  const k2l = txt(world, 't-s mute', tr('今天', 'today'), 760, 756);
  const k3 = h('div', 'abs', world); px(k3, 1320, 640); css(k3, { display: 'flex' });
  DATA.pieces.forEach((p, j) => {
    const e = h('div', 'mono', k3, esc(p));
    const c = j < 4 ? 'var(--esc)' : j === 4 ? 'var(--bad)' : '#8E8D9A';
    css(e, { width: '50px', height: '64px', lineHeight: '60px', textAlign: 'center', fontSize: '30px', border: `2px solid ${j <= 4 ? c : '#3A3C48'}`, color: c, boxSizing: 'border-box' });
  });
  const k3l = txt(world, 't-s mute', tr('一个位置一个位置地试', 'trying position by position'), 1320, 724);
  slam(k1, tMath, { from: 1.2, d: 0.35 }); show(k1l, tMath + 0.15, { d: 0.3 }); sfx('pop', tMath, { g: 0.6, p: -0.5 });
  slide(k2, tAll, { y: 24, d: 0.4 }); show(k2l, tAll + 0.15, { d: 0.3 }); sfx('pop', tAll, { g: 0.6 });
  wipe(k3, tTry, { dir: 'l', d: 0.45 }); show(k3l, tTry + 0.15, { d: 0.3 }); sfx('pop', tTry, { g: 0.6, p: 0.5 });
  gauge(s.start + 0.05, DATE, 2);
  drift(cam, s, 1);
});
