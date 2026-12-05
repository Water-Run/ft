// 电脑怎么试：正则拆成十小段，从左往右在每个起点一段段去对。每个起点对上几段取自 out_02_scan.txt（DATA.scan）。
scene('scan', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const P = DATA.pieces, R = DATA.scan;

  // ── 排程：每个起点的开始时刻 ts 与逐段点亮的间隔 dt ──
  const plan = [];
  const add = (row, ts, dt) => plan.push({ ...row, ts, dt });
  const tE2 = T('e2'), tE3 = Q(T('e3', '订单号')), t6 = Q(T('e4', '却是')), tMove = Q(T('e4', '挪到'));
  const tTen = Q(T('e5', '十段')), tRec = Q(T('e5', '记下')), tWalk = Q(T('e5', '走完')), tLeft = Q(T('e5', '找出'));
  R.slice(0, 3).forEach((r, i) => add(r, Q(tE2 + 0.3 + i * 0.5), 0.2));                          // 订、单、空格：第一段就对不上
  add(R[3], tE3, (t6 - tE3) / 4.2);                                                                  // 7302 6：前四段对上，第五段卡在 6
  const mid = R.slice(4, 12);                                                                        // 起点 4–11：快速走过
  const midStep = Math.max(0.2, Math.min(0.3, (tTen - 0.3 - tMove) / mid.length));
  mid.forEach((r, i) => add(r, tMove + i * midStep, 0.035));
  add(R[12], tTen, Math.max(0.06, (tRec - tTen) / 10));                                              // 起点 12：十段全对
  const tail = R.slice(13, 18);                                                                      // 22–25 失败，26 十段全对
  const tailStep = Math.max(0.16, Math.min(0.25, (tLeft - 0.9 - tWalk) / tail.length));
  tail.forEach((r, i) => add(r, tWalk + i * tailStep, r.match ? 0.05 : 0.03));
  // 36 之后剩下的三个起点不演：十段的格子会伸出画面右缘
  plan.forEach((p) => { p.lit = p.match ? 10 : p.depth; p.tDone = p.ts + p.lit * p.dt; p.fail = !p.match; });
  const rowAt = (t) => { let k = -1; for (let i = 0; i < plan.length; i++) if (plan[i].ts <= t) k = i; return k; };
  const recs = plan.filter((p) => p.match);

  // ── 上方的正则：开场就在（与上一场同一处），说到「十小段」时拆成十格落到字带上方 ──
  const pat = txt(world, 'pat', hls(DATE), 120, PATY); css(pat, { fontSize: '120px' });
  const tSplit = Q(T('e1', '十小段'));
  to(pat, tSplit, { opacity: 0.55, duration: 0.4 });
  const lab10 = h('div', 'lab', world, tr('拆成十小段：四个数字、横杠、两个数字、横杠、两个数字', 'ten pieces: four digits, dash, two digits, dash, two digits')); px(lab10, 120, PATY + 156);
  wipe(lab10, Q(T('e1') + 0.45), { dir: 'l', d: 0.5 });          // e1 一开口就写出来，留够读的时间
  fadeOutAt(lab10, tE3, 0.4);

  // ── 十段：一排格子，对齐在当前起点上方，随起点平移 ──
  const PY = TP.y - 132;
  const row = h('div', 'abs', world); css(row, { display: 'flex' }); px(row, TP.x, PY);
  const pc = P.map((p, k) => {
    const e = h('div', 'mono', row, esc(p)); css(e, { width: TP.cw + 'px', height: '60px', lineHeight: '56px', textAlign: 'center', fontSize: '30px', border: '2px solid #3A3C48', marginRight: '0px', boxSizing: 'border-box' });
    return e;
  });
  wipe(row, tSplit + 0.15, { dir: 'l', d: 0.5 }); sfx('pop', tSplit + 0.15, { g: 0.6 });
  // 起点标记：「起点」与数字分成两块，数字随起点变，「起点」二字不动
  const mk = h('div', 'lab', world); px(mk, TP.x, TP.y + 132); css(mk, { display: 'flex', alignItems: 'baseline', gap: '10px' });
  const mkA = h('div', '', mk, '▲'); css(mkA, { position: 'absolute', left: '18px', top: '-40px', color: 'var(--ink)' });
  const mkS = h('div', '', mk, tr('起点', 'start'));
  const mkN = h('div', 'mono', mk, ''); css(mkN, { color: 'var(--ink)', fontWeight: 700 });
  show(mk, plan[0].ts, { d: 0.3 });
  // 失败处的说明：只在起点 3 这一次出现
  const why = h('div', 'lab', world, tr('第 5 段要 <b class="tk-lit">-</b>，这里是 <b class="tk-bad">6</b>', 'piece 5 wants <b>-</b>, here is <b class="tk-bad">6</b>'));
  px(why, TP.x + 8 * TP.cw + 16, PY - 56);
  show(why, Q(T('e3', '第五段')), { y: 8, d: 0.3 }); fadeOutAt(why, tMove + 0.2, 0.3);   // 说到「第五段」就写出来
  sfx('error', t6, { g: 0.5 });

  // ── 每帧：由 t 算出当前起点、点亮几段、是否卡住、已经记下的匹配 ──
  let lastKey = '';
  F((t) => {
    const k = rowAt(t);
    const cur = k >= 0 ? plan[k] : null;
    // 平移：从上一个起点滑到这一个，0.16 秒
    let x = TP.x;
    if (cur) {
      const prev = k > 0 ? plan[k - 1].pos : cur.pos;
      const a = ease.io3(clamp((t - cur.ts) / 0.16));
      x = TP.x + (prev + (cur.pos - prev) * a) * TP.cw;
    }
    row.style.left = x.toFixed(1) + 'px';
    const lit = cur ? clamp(Math.floor((t - cur.ts - 0.16) / cur.dt) + 1, 0, cur.lit) : 0;
    const failed = cur && cur.fail && t >= cur.tDone + 0.16;
    const key = `${k}|${lit}|${failed}`;
    if (key === lastKey) return; lastKey = key;
    pc.forEach((e, j) => {
      const on = j < lit, bad = failed && j === cur.lit;
      e.style.color = bad ? 'var(--bad)' : on ? (PIECE_KIND[j] === 'esc' ? 'var(--esc)' : 'var(--ink)') : '#8E8D9A';
      e.style.borderColor = bad ? 'var(--bad)' : on ? (PIECE_KIND[j] === 'esc' ? 'var(--esc)' : 'var(--ink)') : '#3A3C48';
    });
    if (cur) { mk.style.left = (TP.x + cur.pos * TP.cw - 8).toFixed(0) + 'px'; mkN.textContent = String(cur.pos); }
  });
  const tp = tape(world, DATA.text, { x: TP.x, y: TP.y, cw: TP.cw, fs: TP.fs, ix: true, state: (t) => {
    const st = {};
    for (const p of recs) if (t >= p.tDone + 0.16) for (let i = 0; i < 10; i++) st[p.pos + i] = PIECE_KIND[i];
    const k = rowAt(t); if (k < 0) return st;
    const cur = plan[k];
    const lit = clamp(Math.floor((t - cur.ts - 0.16) / cur.dt) + 1, 0, cur.lit);
    for (let i = 0; i < lit; i++) st[cur.pos + i] = PIECE_KIND[i];
    if (cur.fail && t >= cur.tDone + 0.16 && cur.pos + cur.lit < DATA.text.length) st[cur.pos + cur.lit] = 'bad';
    return st;
  } });
  recs.forEach((p, i) => { sfx('chime', p.tDone + 0.16, { g: 0.55, p: -0.3 + 0.6 * i }); gauge(p.tDone + 0.16, DATE, i + 1); });
  plan.forEach((p) => { if (p.ts > tSplit) sfx('tick', p.ts, { g: 0.35, p: -0.6 + 1.2 * p.pos / DATA.text.length }); });
  gauge(s.start + 0.05, DATE, 0);
  sfx('tick', s.start + 0.3, { g: 0.5 }); sfx('pop', T('e1'), { g: 0.4, p: 0.3 });
  drift(cam, s, 1);
});
