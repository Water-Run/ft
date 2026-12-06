// 开场：编辑器里的 Ctrl+F 只能搜一个写死的词 → 打开「.*」改用正则，六个日期全亮 → 片名卡。
// 编辑器里的四行字是虚构的；高亮由浏览器的 JavaScript 正则在构建期算出（与 research/lab 的 L4 同一种引擎）。
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const LINES = [DATA.text, '会议改到 2026-12-15，地点不变', '合同 2026-01-09 签署，2027-01-08 到期', '截止日期：2026-12-31'];
  const LIT = '2026-11-28';
  const tType = s.start + 0.3, tLit = Q(T('o1', '写死')), tAsk = Q(T('o2', '日期')), tRe = Q(T('o3', '日期')), tAll = Q(T('o3', '样'));

  // 编辑器面板
  const pan = h('div', 'panel', world); px(pan, 140, 140, 1640, 640);
  wipe(pan, s.start + 0.05, { dir: 't', d: 0.45 });
  const bar = blk(world, '', 140, 140, 1640, 64); css(bar, { background: '#1B1D25', borderBottom: '2px solid #262833' });
  const fname = txt(world, 'mono t-s mute', 'notes.txt', 172, 158);
  [bar, fname].forEach((e) => wipe(e, s.start + 0.1, { dir: 'l', d: 0.4 }));
  // 四行文字：日期包进 span，按时刻换类名
  const dates = [];
  LINES.forEach((line, li) => {
    let html = '', i = 0;
    for (const m of line.matchAll(/\d{4}-\d{2}-\d{2}/g)) {
      html += esc(line.slice(i, m.index)) + `<span class="d${dates.length}">${m[0]}</span>`;
      dates.push({ li, s: m[0] }); i = m.index + m[0].length;
    }
    html += esc(line.slice(i));
    const row = txt(world, 'edl', html, 210, 330 + li * 100);
    const ln = txt(world, 'mono t-s', String(li + 1), 166, 340 + li * 100); ln.style.color = '#8E8D9A';
    slide(row, s.start + 0.2 + li * 0.1, { x: -30, d: 0.5 }); show(ln, s.start + 0.2 + li * 0.1, { d: 0.3 });
  });
  const dateEls = dates.map((d, k) => world.querySelector('.d' + k));
  dateEls.forEach((e, k) => {
    const isLit = dates[k].s === LIT && k === 0;
    const kf = keyed(e);
    if (isLit) kf.at(tLit, { cls: 'm lit' });
    else { kf.at(tAsk + 0.25 * k, { cls: 'q' }); sfx('tick', tAsk + 0.25 * k, { g: 0.4, p: -0.4 + 0.15 * k }); }
    kf.at(tAll + 0.1 * k, { cls: 'm' });
  });
  // 查找框：先打字面的 2026-11-28，再换成正则并打开「.*」
  const find = h('div', 'find', world); px(find, 800, 222);
  const inp = h('div', 'in', find); const inLit = h('span', '', inp); const inRe = h('span', '', inp);
  css(inp, { position: 'relative' }); css(inRe, { position: 'absolute', left: '10px', top: '4px' });   // 两段字叠在同一处：藏起来的字面词不占宽度
  const tgA = h('div', 'tg', find, 'Aa'); const tgW = h('div', 'tg', find, 'ab'); const tgR = h('div', 'tg', find, '.*');
  const res = h('div', 'res', find, '');
  slide(find, s.start + 0.25, { y: -24, d: 0.45 });
  typeText(inLit, LIT, tType + 0.2, 16);
  vanish(inLit, tRe);
  typeText(inRe, hl(DATE), tRe, 26);
  vanish(inRe, 0); appear(inRe, tRe - 0.05);                 // 正则那一段的光标在换上之前不出现（否则压在字面词的第一个字上）
  classAt(tgR, 'on', tRe - 0.25);
  keyed(res).at(tLit, { html: tr('1 处', '1 of 1') }).at(tAsk, { html: tr('1 处', '1 of 1') }).at(tAll, { html: tr('6 处', '1 of 6') });
  sfx('pop', tLit, { g: 0.6, p: 0.3 }); sfx('tick', tRe - 0.25, { g: 0.8, p: 0.4 }); sfx('chime', tAll, { g: 0.6 });
  const tip = txt(world, 't-s mute', tr('「.*」：按正则查找', '“.*”: search by regex'), 1480, 156);
  show(tip, tRe - 0.2, { y: -8, d: 0.3 });

  gauge(s.start + 0.1, LIT, null);
  gauge(tLit, LIT, 1);
  gauge(tAll, DATE, 6);

  // 片名卡：正则在上，被它吃掉的日期在下；背后压着全片会出现的正则
  const tCard = Qf(T('oT'));
  const cardEl = h('div', 'abs', root); px(cardEl, 0, 0, 1920, VH); css(cardEl, { background: 'var(--bg)', overflow: 'hidden' });
  const soup = h('div', 'abs mono', cardEl, ['\\d{4}-\\d{2}-\\d{2}   2026   \\d   \\d{4}   (a+)+$   a(b|c)*d   g/re/p   E∨F   EF   E*F',
    '[0-9]{4}   a+$   \\d+   .*(?:.*=.*)   ^[\\s]+|[\\s]+$   \\d{4}-\\d{2}-\\d{2}   2026-1[12]   发货|送达'].join('\n').repeat(6));
  px(soup, 40, 20); css(soup, { font: '500 30px/1.9 "Mono"', color: '#ECE9E2', opacity: 0.045, whiteSpace: 'pre' }); soup.dataset.overlapOk = '1'; soup.dataset.bleed = '1';
  const big = txt(cardEl, 'pat', `${hls(DATE)}<span class="tk-anchor">g</span>`, 112, 132); css(big, { fontSize: '128px' });
  const dx0 = 192, cwT = 76;
  // 卡片下半截收紧：片名下面留出一行给「正则表达式」的注解，与片名保持 30 像素以上的间距（片名卡会缓慢推近 2%）
  const dt = tape(cardEl, DATA.text, { from: 12, to: 22, x: dx0, y: 346, cw: cwT, fs: 60, state: () => spansState(DATE, [[12, 22]]) });
  [['\\d{4}', 0, 4], ['-', 4, 5], ['\\d{2}', 5, 7], ['-', 7, 8], ['\\d{2}', 8, 10]].forEach(([p, a]) => {
    const l = txt(cardEl, 'pat', hl(p), dx0 + a * cwT + 6, 458); css(l, { fontSize: '26px' });
  });
  const t1 = txt(cardEl, 'sans', tr('<span style="font:800 128px Inter;letter-spacing:-4px;color:var(--quant)">200</span> 秒了解', '<span style="font:800 128px Inter;color:var(--quant)">200</span> seconds'), 112, 528); css(t1, { font: '700 60px "Sans SC"' });
  const t2 = txt(cardEl, 't-1 sans', tr('正则表达式', 'Regular Expressions'), 100, 664);
  [soup, big, t1, t2].forEach((e) => { e.dataset.overlapOk = '1'; });
  wipe(cardEl, tCard, { dir: 'b', d: 0.45 }); sfx('whoosh', tCard - 0.05, { g: 0.7 });
  vanish(world, tCard + 0.5);                              // 片名卡盖满之后撤掉底下的编辑器
  wipe(big, tCard + 0.2, { dir: 'l', d: 0.55 });
  wipe(dt.el, tCard + 0.4, { dir: 'l', d: 0.5 });
  slam(t2, tCard + 0.55, { from: 1.15, d: 0.4 }); sfx('thud', tCard + 0.55);
  slide(t1, tCard + 0.45, { x: -60, d: 0.45 });
  // 片名卡停留：整张卡极慢推近 2%（卡片自己的动作）
  fromTo(cardEl, tCard + 0.5, { scale: 1 }, { scale: 1.02, duration: Math.max(0.5, s.end + XF - tCard - 0.5), ease: 'none', transformOrigin: '30% 50%', immediateRender: false });
  // 正则表达式的注解：o4 一开口就出现在编辑器下方；片名卡盖上来时往下挪到片名下面，留在画面上直到本场结束
  const gl = h('div', 'gloss', root, tr('<b>正则表达式</b>（regular expression）：用一串符号描述一类文字长什么样，再拿它去找', '<b>Regular expression</b>: a string of symbols that describes what a kind of text looks like')); px(gl, 160, 806, 1600);
  gl.dataset.gloss = tr('正则表达式', 'regular expression');
  wipe(gl, Q(T('o4')), { dir: 'l', d: 0.5 });
  to(gl, tCard, { y: 98, duration: 0.5, ease: 'power2.inOut' });
  fadeOutAt(gl, s.end - 0.3, 0.3);

  drift(cam, s, 1);
});
