// 它是什么：同一行字上，正则从 2026 一步步写成 \d{4}-\d{2}-\d{2}。每一步的匹配取自 research/lab 的 out_01_build.txt（DATA.steps）。
// 版面：大号正则在上，记号的图例挂在它下面一排；字带居中；最下面一排是「找到的」每一处。订单号的 7302 在 \d{4} 这一步混进来（结果一排里标红），
// 接上横杠以后它对不上了：7302 后面那一格「6」标红，留给下一场去讲为什么。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const ST = DATA.steps;
  // 每一步出现的时刻：2026 → \d → \d{4} → 接上横杠 → 补齐后面两段
  // 「横杠」与「后面两段」只隔不到半秒，中间一步（\d{4}-）会一闪而过，所以直接补齐
  const SHOW = [0, 1, 2, 6];
  const at = [Q(T('w1', '2026')), Q(T('w2', '反斜杠')), Q(T('w3', '花括号')), Q(T('w5', '横杠'))];
  const stepAt = (t) => { let k = -1; for (let i = 0; i < at.length; i++) if (at[i] <= t) k = SHOW[i]; return k; };
  const tBad = Q(T('w4', '订单号')), tNo = Q(T('w5', '订单号'));

  // ── 大号正则：每换一步整串换掉，新的一串从上方落一下 ──
  const pat = txt(world, 'pat', '', PAT.x, PAT.y); css(pat, { fontSize: PAT.fs + 'px' });
  keyed(pat);
  at.forEach((t, i) => {
    pat._kf.at(t, { html: hls(ST[SHOW[i]].pattern) });
    fromTo(pat, t, { y: -14, opacity: 0.4 }, { y: 0, opacity: 1, duration: 0.3, ease: 'power3.out', immediateRender: false });
    sfx(i >= 3 ? 'thud' : 'pop', t, { g: 0.6, p: -0.3 + 0.12 * i });
  });
  vanish(pat, 0); appear(pat, at[0]);

  // ── 图例：一个记号一块，从左往右排在正则下面；讲到哪个记号，哪一块出现 ──
  const LG = [
    ['2026', 'lit', tr('普通字符：只找它自己', 'plain characters: match themselves'), at[0], at[1] + 0.1],
    ['\\d', 'esc', tr('任意一个数字', 'any one digit'), at[1] + 0.2, Infinity],
    ['{4}', 'quant', tr('前面这个重复四次', 'the one before, four times'), at[2] + 0.2, Infinity],
    ['-', 'lit', tr('横杠就是横杠', 'a dash is a dash'), at[3] + 0.2, Infinity],
  ];
  const lgRow = h('div', 'abs', world); px(lgRow, PAT.x + 8, PAT.y + 178); css(lgRow, { display: 'flex', gap: '64px', alignItems: 'baseline' });
  LG.forEach(([tok, k, say, tIn, tOut], i) => {
    const e = h('div', '', lgRow, `<span class="mono tk-${k}" style="font-size:44px;font-weight:600">${esc(tok)}</span>&nbsp;&nbsp;<span style="font:500 34px 'Sans SC';color:var(--ink)">${say}</span>`);
    css(e, { whiteSpace: 'nowrap' });
    if (i === 0) { css(e, { position: 'absolute', left: 0, top: 0 }); }            // 「2026」那块与后面的叠在同一处：它走了，\d 接上
    show(e, tIn, { y: 10, d: 0.35 });
    if (tOut < Infinity) fadeOutAt(e, tOut - 0.15, 0.3);
    sfx('tick', tIn, { g: 0.4, p: -0.5 + 0.3 * i });
  });

  // ── 字带：示例文字，被当前这一步吃掉的字符染色；w5 起 7302 后面的「6」标红 ──
  const tp = tape(world, DATA.text, { x: TP.x, y: TP.y, cw: TP.cw, fs: TP.fs, state: (t) => {
    const k = stepAt(t); const st = k < 0 ? {} : spansState(ST[k].pattern, ST[k].spans);
    if (t >= tNo) st[7] = 'bad';
    return st;
  } });
  wipe(tp.el, c0 + 0.1, { dir: 'l', d: 0.6 }); sfx('whoosh', c0 + 0.1, { g: 0.5 });
  // 订单号：一道托线标出 730261，w4 起标粉（混进来的），w5 起退成虚线
  const ordX = tp.X(3), ordW = 6 * TP.cw;
  const ordL = blk(world, '', ordX + 4, TP.y + tp.h + 14, ordW - 8, 4); ordL.style.background = 'var(--quant)';
  const ordT = txt(world, 'lab', tr('订单号', 'order no.'), ordX + 4, TP.y + tp.h + 30); css(ordT, { color: 'var(--quant)', fontSize: '34px' });
  wipe(ordL, tBad, { dir: 'l', d: 0.3 }); show(ordT, tBad + 0.05, { y: 8, d: 0.3 }); sfx('pop', tBad, { g: 0.6, p: -0.6 });
  to(ordL, tNo, { opacity: 0.35, duration: 0.3 }); to(ordT, tNo, { color: '#8E8D9A', duration: 0.3 });
  // 两个日期之下各标「日期」
  const dateLab = [12, 26].map((i, k) => {
    const d = txt(world, 'lab', tr('日期', 'date'), tp.X(i) + 5 * TP.cw - 34, TP.y + tp.h + 30); css(d, { color: 'var(--esc)', fontSize: '34px' });
    show(d, at[3] + 0.5 + 0.12 * k, { y: 8, d: 0.35 }); sfx('tick', at[3] + 0.5 + 0.12 * k, { g: 0.35, p: -0.2 + 0.4 * k });
    return d;
  });
  sfx('chime', at[3], { g: 0.55 }); sfx('error', tNo + 0.05, { g: 0.3, p: -0.6 });

  // ── 结果一排：这一步找到的每一处；\d 一步有 22 处，只列前 10 处再加省略号 ──
  const res = resultRow(world, (t) => {
    const k = stepAt(t); if (k < 0) return [];
    const i = SHOW.indexOf(k), kind = k === 0 ? 'lit' : 'esc', tb = at[i] + 0.15;
    const list = ST[k].spans.map(([a, , g], j) => [g, k === 2 && a === 3 && t >= tBad ? 'bad' : kind, tb + 0.04 * Math.min(j, 10)]);
    return list.length > 10 ? { list: [...list.slice(0, 10), ['…', 'lit', tb + 0.4]], n: list.length } : list;
  });
  fadeBetween(res, at[0] - 0.05, at[0] + 0.25);

  SHOW.forEach((k, i) => gauge(at[i], ST[k].pattern, ST[k].spans.length));
  drift(cam, s, -1);
});
