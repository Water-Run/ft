// 电脑怎么试：正则拆成十小段，从左往右在每个起点一段段去对。每个起点对上几段取自 out_02_scan.txt（DATA.scan）。
// 字带、大号正则、结果一排都与上一场同一处。十段排成一排格子，贴在字带上方、对齐当前起点，随起点平移；
// 起点 3（订单号）这一次在下方放大：前四段对上，第五段要「-」、这里是「6」。
scene('scan', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const P = DATA.pieces, R = DATA.scan;

  // ── 排程：每个起点的开始时刻 ts 与逐段点亮的间隔 dt ──
  const plan = [];
  const add = (row, ts, dt) => plan.push({ ...row, ts, dt });
  const tSplit = Q(T('e1', '十小段')), tE2 = Q(T('e2', '每个')), tE3 = Q(T('e3', '订单号')), t5 = Q(T('e3', '第五段')), t6 = Q(T('e4', '却是')), tMove = Q(T('e4', '挪到'));
  const tTen = Q(T('e5', '十段')), tRec = Q(T('e5', '记下')), tWalk = Q(T('e5', '走完')), tTwo = Q(T('e5', '找出'));
  R.slice(0, 3).forEach((r, i) => add(r, tE2 - 0.5 + i * 0.6, 0.25));                              // 订、单、空格：第一段就对不上
  add(R[3], tE3, (t5 - tE3) / 4);                                                                   // 7302 6：前四段对上，第五段卡在 6
  const mid = R.slice(4, 12);                                                                       // 起点 4–11：快速走过
  const tGo = tMove + 0.6;                                                                          // 在起点 3 多停 0.6 秒，让「6」看清楚
  const midStep = Math.min(0.32, (tTen - 0.2 - tGo) / mid.length);
  mid.forEach((r, i) => add(r, tGo + i * midStep, 0.04));
  add(R[12], tTen, (tRec - tTen) / 10);                                                             // 起点 12：十段全对
  const tail = R.slice(13, 18);                                                                     // 记下之后从 22 接着找：22–25 失败，26 十段全对
  const tailStep = Math.min(0.3, (tTwo - 0.9 - tWalk) / tail.length);
  tail.forEach((r, i) => add(r, tWalk + i * tailStep, r.match ? 0.06 : 0.04));
  // 36 之后剩下的三个起点不演：十段的格子会伸出画面右缘
  plan.forEach((p) => { p.lit = p.match ? 10 : p.depth; p.tDone = p.ts + 0.16 + p.lit * p.dt; p.fail = !p.match; });
  const rowAt = (t) => { let k = -1; for (let i = 0; i < plan.length; i++) if (plan[i].ts <= t) k = i; return k; };
  const litAt = (p, t) => clamp(Math.floor((t - p.ts - 0.16) / p.dt) + 1, 0, p.lit);
  const recs = plan.filter((p) => p.match);
  const tEnd = plan[plan.length - 1].tDone + 0.5;

  // ── 大号正则：开场就在（与上一场同一处），说到「十小段」时退淡，十段格子从它那里落到字带上方 ──
  const pat = txt(world, 'pat', hls(DATE), PAT.x, PAT.y); css(pat, { fontSize: PAT.fs + 'px' });
  dimTo(pat, tSplit, 0.4);

  // ── 十段：一排格子，对齐在当前起点上方，随起点平移；格子上方标 1–10 ──
  const PY = TP.y - 84, PH = 70;
  const row = h('div', 'abs', world); css(row, { display: 'flex' }); px(row, TP.x, PY);
  const pc = P.map((p, k) => {
    const e = h('div', 'mono', row, esc(p)); css(e, { position: 'relative', width: TP.cw + 'px', height: PH + 'px', lineHeight: (PH - 4) + 'px', textAlign: 'center', fontSize: '30px', fontWeight: 600, border: '2px solid #3A3C48', color: '#8E8D9A' });
    const n = h('div', 'mono', e, String(k + 1)); css(n, { position: 'absolute', left: 0, right: 0, top: '-34px', lineHeight: '28px', fontSize: '24px', fontWeight: 500, color: k === 4 ? 'var(--ink)' : '#8E8D9A' });
    return e;
  });
  fromTo(row, tSplit, { autoAlpha: 0, y: -150 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out', immediateRender: true });
  sfx('whoosh', tSplit, { g: 0.6 }); sfx('pop', tSplit + 0.5, { g: 0.6 });
  fadeOutAt(row, tEnd, 0.4);

  // ── 起点标记：三角 + 「起点 N」，随起点平移 ──
  const mk = h('div', 'abs', world); px(mk, TP.x, TP.y + 96); css(mk, { display: 'flex', alignItems: 'baseline', gap: '10px', font: '500 32px "Sans SC"', color: '#8E8D9A', whiteSpace: 'nowrap' });
  const tri = h('div', '', mk); css(tri, { width: 0, height: 0, borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderBottom: '20px solid var(--ink)', alignSelf: 'flex-start', marginTop: '-4px' });
  h('div', '', mk, tr('起点', 'start'));
  const mkN = h('div', 'mono', mk, ''); css(mkN, { color: 'var(--ink)', fontWeight: 700, fontSize: '34px' });
  show(mk, plan[0].ts, { d: 0.3 });
  fadeOutAt(mk, tEnd, 0.4);

  // ── 每帧：由 t 算出当前起点、点亮几段、是否卡住 ──
  let lastKey = '';
  F((t) => {
    const k = rowAt(t), cur = k >= 0 ? plan[k] : null;
    let x = TP.x;
    if (cur) { const prev = k > 0 ? plan[k - 1].pos : cur.pos; x = TP.x + (prev + (cur.pos - prev) * ease.io3(clamp((t - cur.ts) / 0.16))) * TP.cw; }
    row.style.left = x.toFixed(1) + 'px';
    mk.style.left = (x + TP.cw / 2 - 13).toFixed(1) + 'px';
    const lit = cur ? litAt(cur, t) : 0, failed = cur && cur.fail && t >= cur.tDone;
    const key = `${k}|${lit}|${failed}`;
    if (key === lastKey) return; lastKey = key;
    pc.forEach((e, j) => {
      const on = j < lit, bad = failed && j === cur.lit;
      const c = bad ? 'var(--bad)' : on ? (PIECE_KIND[j] === 'esc' ? 'var(--esc)' : 'var(--ink)') : '#8E8D9A';
      e.style.color = c; e.style.borderColor = bad || on ? c : '#3A3C48';
    });
    if (cur) mkN.textContent = String(cur.pos);
  });
  const tp = tape(world, DATA.text, { x: TP.x, y: TP.y, cw: TP.cw, fs: TP.fs, state: (t) => {
    const st = {};
    for (const p of recs) if (t >= p.tDone) for (let i = 0; i < 10; i++) st[p.pos + i] = PIECE_KIND[i];
    const k = rowAt(t); if (k < 0 || t > tEnd) return st;
    const cur = plan[k], lit = litAt(cur, t);
    for (let i = 0; i < lit; i++) st[cur.pos + i] = PIECE_KIND[i];
    if (cur.fail && t >= cur.tDone && cur.pos + cur.lit < DATA.text.length) st[cur.pos + cur.lit] = 'bad';
    return st;
  } });

  // ── 放大：起点 3 这一次，五段对五个字，前四个「=」，第五个「≠」 ──
  const p3 = plan[3], IX = 200, IY = 652, BW = 96, BH = 84, GAP = 26, IW = 36 + 5 * BW + 4 * GAP + 150;
  const inset = h('div', 'abs', world); px(inset, IX, IY, IW, 2 * BH + 120); css(inset, { border: '2px solid #4A4C58', background: 'var(--panel)' });
  const zl = overlay(world);
  const zA = path(zl, `M${tp.X(3)},${TP.y + tp.h + 4} L${IX},${IY}`, '#4A4C58', { arrow: false, w: 2 });
  const zB = path(zl, `M${tp.X(8)},${TP.y + tp.h + 4} L${IX + IW},${IY}`, '#4A4C58', { arrow: false, w: 2 });
  const boxes = [0, 1, 2, 3, 4].map((j) => {
    const x = 36 + j * (BW + GAP);
    const top = h('div', 'mono', inset, esc(P[j])); px(top, x, 28, BW, BH); css(top, { position: 'absolute', textAlign: 'center', lineHeight: (BH - 4) + 'px', fontSize: '48px', fontWeight: 600, border: '3px solid #3A3C48', color: '#8E8D9A' });
    const sign = h('div', 'mono', inset, j < 4 ? '=' : '≠'); px(sign, x, 28 + BH + 4, BW, 40); css(sign, { position: 'absolute', textAlign: 'center', fontSize: '36px', lineHeight: '40px', fontWeight: 700, color: j < 4 ? 'var(--esc)' : 'var(--bad)', opacity: 0 });
    const bot = h('div', 'mono', inset, esc(DATA.text[3 + j])); px(bot, x, 28 + BH + 48, BW, BH); css(bot, { position: 'absolute', textAlign: 'center', lineHeight: (BH - 4) + 'px', fontSize: '52px', fontWeight: 600, border: '3px solid #3A3C48', color: '#8E8D9A' });
    return { top, sign, bot };
  });
  const tIn = tE3 - 0.35, tOut = tGo - 0.3;                   // 起点挪开之前收起：放大的是起点 3，不能挂到起点 4、5、6 上
  fromTo(inset, tIn, { autoAlpha: 0, scale: 0.92 }, { autoAlpha: 1, scale: 1, transformOrigin: '20% 0%', duration: 0.35, ease: 'power3.out', immediateRender: true });
  [zA, zB].forEach((z) => { fromTo(z, tIn, { opacity: 0 }, { opacity: 1, duration: 0.35, immediateRender: true }); fadeOutAt(z, tOut, 0.35); });
  fadeOutAt(inset, tOut, 0.35);
  boxes.forEach(({ top, sign, bot }, j) => {
    const tj = j < 4 ? p3.ts + 0.16 + (j + 1) * p3.dt - 0.02 : p3.tDone;
    const col = j < 4 ? (PIECE_KIND[j] === 'esc' ? 'var(--esc)' : 'var(--ink)') : 'var(--bad)';
    to(top, tj, { color: col, borderColor: col, duration: 0.15 });
    to(bot, tj, { color: col, borderColor: col, duration: 0.15 });
    to(sign, tj, { opacity: 1, duration: 0.15 });
    sfx(j < 4 ? 'tick' : 'error', tj, { g: j < 4 ? 0.5 : 0.6, p: -0.6 + 0.15 * j });
  });
  // 第五格下方的旁注：要的是横杠
  const want = h('div', 'lab', inset, tr('要横杠', 'wants “-”')); px(want, 36 + 4 * (BW + GAP) + BW + 18, 46); css(want, { position: 'absolute', color: 'var(--ink)', fontSize: '30px' });
  const got = h('div', 'lab', inset, tr('是 6', 'got 6')); px(got, 36 + 4 * (BW + GAP) + BW + 18, 28 + BH + 66); css(got, { position: 'absolute', color: 'var(--bad)', fontSize: '30px' });
  show(want, t5, { x: -8, y: 0, d: 0.3 }); show(got, p3.tDone + 0.05, { x: -8, y: 0, d: 0.3 });

  // ── 结果一排：上一场的「找到 2 处」在 e1 收起（这段时间下方要放大起点 3），记下第一处前再回来，每记下一处加一块 ──
  const tClear = Q(T('e1')) + 0.3;
  sfx('whoosh', tClear, { g: 0.35, p: -0.3 }); sfx('tick', s.start + 0.2, { g: 0.35 });
  const res = resultRow(world, (t) => (t < tClear + 0.3 ? [['2026-11-28', 'esc'], ['2026-12-01', 'esc']] : recs.filter((p) => t >= p.tDone).map((p) => [p.match, 'esc', p.tDone])));
  F((t) => {
    const a = t < tClear ? 1 : t < tClear + 0.3 ? 1 - ease.io3((t - tClear) / 0.3) : t < recs[0].tDone - 0.25 ? 0 : ease.io3(clamp((t - (recs[0].tDone - 0.25)) / 0.25));
    res.style.opacity = a.toFixed(3); res.style.visibility = a < 0.001 ? 'hidden' : 'visible';
  });

  recs.forEach((p, i) => { sfx('chime', p.tDone, { g: 0.6, p: -0.3 + 0.6 * i }); gauge(p.tDone, DATE, i + 1); });
  plan.forEach((p) => { if (p.ts > tSplit) sfx('tick', p.ts, { g: 0.3, p: -0.6 + 1.2 * p.pos / DATA.text.length }); });
  gauge(s.start + 0.05, DATE, 2);
  gauge(Q(T('e1')) + 0.4, DATE, 0);
  drift(cam, s, 1);
});
