// 有趣与争议：邮箱正则 6343 个字符（PW）→「两个问题」的玩笑（Z1）→ 今天很多引擎回溯（RC、CF）→ (a+)+$ 碰上 aaaab：
// 八种分法挨个试完（L8、L9），每多一个 a 耗时翻一倍（L6）→ Cloudflare 2019 年 27 分钟（CF）→ 对策之一换引擎；汤普森的做法本来就不回头（T1）。
// 六段各占满一屏，换段时上一段退淡、下一段淡入；回溯一段与上一章的走法树是同一个部件（左右两种走法）。
scene('fun', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tWall = Q(T('f1', '邮件')), tSix = Q(T('f2', '六千')), tJoke = Q(T('f2', '玩笑')), tP1 = Q(T('f3', '遇到问题')), tRe = Q(T('f3', '我用正则')), tTwo = Q(T('f4', '两个'));
  const tTry = Q(T('f5', '试')), tBack = Q(T('f6', '退回去')), tThis = Q(T('f7', '这条正则')), tRun = Q(T('f7', '一串')), tEol = Q(T('f7', '行尾'));
  const tIn = Q(T('f8', '四个')), tDoom = Q(T('f8', '注定')), tEight = Q(T('f9', '八种')), tGive = Q(T('f9', '认输')), tMore = Q(T('f10', '每多')), tTime = Q(T('f10', '耗时'));
  const tCf = Q(T('f11', 'Cloudflare')), tCpu = Q(T('f11', '吃满')), t502 = Q(T('f12', '报错页')), t27 = Q(T('f12', '27 分钟'));
  const tFix = Q(T('f13', '对策')), tTh = Q(T('f14', '汤普森')), tNoBack = Q(T('f14', '不回头'));
  const seg1 = h('div', 'abs', world), seg2 = h('div', 'abs', world), seg3 = h('div', 'abs', world), seg4 = h('div', 'abs', world), seg5 = h('div', 'abs', world), seg6 = h('div', 'abs', world);
  [seg1, seg2, seg3, seg4, seg5, seg6].forEach((g) => px(g, 0, 0, 1920, VH));

  // ── 1：邮箱正则，一格一个字符 ──
  // 每一格是那条正则里的一个字符，颜色按它属于哪一类记号（research/lab/11_email_kinds.py → DATA.email.kinds），与全片的语法着色相同
  const EM = DATA.email, N = EM.n, COLS = 130, CELL = 11, WX = 180, WY = 290;
  const rowsN = Math.ceil(N / COLS);
  const cv = document.createElement('canvas'); cv.width = COLS * CELL; cv.height = rowsN * CELL;
  const g2 = cv.getContext('2d');
  const KC = { e: '#4FD6E0', q: '#FF6AA8', g: '#FFC24B', a: '#FF8A4C', n: '#A6E35A', l: '#ECE9E2' };
  for (let i = 0; i < N; i++) { const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL; g2.fillStyle = KC[EM.kinds[i]]; g2.fillRect(x, y, CELL - 2, CELL - 2); }
  cv.style.cssText = `position:absolute;left:${WX}px;top:${WY}px;width:${COLS * CELL}px;height:${rowsN * CELL}px`;
  seg1.appendChild(cv); const wall = freeze(cv);
  const dateRow = txt(seg1, 'pat', hl(DATE), WX, 196); css(dateRow, { fontSize: '56px' });
  const dateN = txt(seg1, 'lab', tr('日期正则：<b>17</b> 个字符', 'the date regex: <b>17</b> characters'), WX + 640, 212); css(dateN, { fontSize: '34px' });
  const wallN = txt(seg1, 'lab', '', WX, WY + rowsN * CELL + 22); css(wallN, { fontSize: '34px', color: 'var(--ink)' });
  const wallSrc = txt(seg1, 'lab', tr('一格一个字符 · 出自 Perl 模块 Mail::RFC822::Address', 'one square per character · from Mail::RFC822::Address'), WX, WY + rowsN * CELL + 72); css(wallSrc, { fontSize: '28px' });
  show(dateRow, c0 + 0.1, { d: 0.4 }); sfx('pop', c0 + 0.1, { g: 0.5 });
  show(dateN, Q(T('f1', '难缠')), { d: 0.4 }); sfx('tick', Q(T('f1', '难缠')), { g: 0.45 });
  const WD = 1.6;
  wipe(wall, tWall, { dir: 't', d: WD, ease: 'none' }); sfx('riser', tWall, { g: 0.45 });
  let lastWN = null;
  F((t) => { const k = clamp((t - tWall) / WD); const v = Math.round(N * k); const sv = t < tWall ? '' : tr(`<b style="color:var(--quant);font:800 44px Inter">${v.toLocaleString('en-US')}</b> 个字符`, `<b>${v}</b> characters`); if (sv !== lastWN) { wallN.innerHTML = sv; lastWN = sv; } });
  show(wallSrc, tWall + 0.3, { d: 0.35 }); sfx('thud', tWall + WD, { g: 0.6 });
  // 「足足六千多个字符」：日期正则也按同样的格子画一遍（17 格，颜色按记号种类），和下面那一大片放在一起比
  const DK = tokens(DATE).flatMap((x) => [...x.t].map(() => x.k)), mini = h('div', 'abs', seg1); px(mini, WX + 1010, 238); css(mini, { display: 'flex', gap: '2px' });
  DK.forEach((k) => { const q = h('div', '', mini); css(q, { width: (CELL - 2) + 'px', height: (CELL - 2) + 'px', background: KC[{ esc: 'e', quant: 'q', group: 'g', lit: 'l' }[k] || 'l'] }); });
  wipe(mini, tSix, { dir: 'l', d: 0.5 }); sfx('tick', tSix, { g: 0.5, p: 0.4 });
  const miniL = txt(seg1, 'lab', tr('← 同样大小的格子', '← same squares'), WX + 1010 + 17 * CELL + 20, 218); css(miniL, { fontSize: '28px' });
  show(miniL, tSix + 0.3, { x: -8, y: 0, d: 0.3 });
  fadeOutAt(seg1, tJoke - 0.25, 0.35);

  // ── 2：「两个问题」的玩笑：原文 + 问题的个数 ──
  const jq = h('div', 'abs', seg2); px(jq, 160, 250, 1000);
  const jen = h('div', '', jq, 'Some people, when confronted with a problem, think “I know, I’ll use <span class="j1">regular expressions</span>.” Now they have <span class="j2">two problems</span>.');
  css(jen, { font: '500 48px/1.35 "Inter"', color: 'var(--ink)', whiteSpace: 'normal' });
  const jby = h('div', '', jq, tr('Jamie Zawinski，1997 年的新闻组帖子', 'Jamie Zawinski, Usenet post, 1997')); css(jby, { font: '500 30px "Sans SC"', color: 'var(--mute)', marginTop: '28px' });
  show(jq, tJoke + 0.15, { y: 16, d: 0.45 }); sfx('pop', tJoke + 0.15, { g: 0.5 });
  to(jen.querySelector('.j1'), tRe, { color: '#4FD6E0', duration: 0.3 });
  to(jen.querySelector('.j2'), tTwo, { color: '#FF6AA8', duration: 0.3 });
  const pb = h('div', 'abs', seg2); px(pb, 1300, 250, 500, 560);
  const pN = h('div', '', pb, '1'); css(pN, { font: '800 220px/1 "Inter"', color: 'var(--ink)' });
  const pL = h('div', '', pb, tr('个问题', 'problem(s)')); css(pL, { font: '700 40px "Sans SC"', color: 'var(--mute)', marginTop: '6px' });
  const pA = h('div', 'pbox', pb, tr('原来的问题', 'the original problem')); css(pA, { marginTop: '30px' });
  const pB = h('div', 'pbox', pb, tr('+ 一条正则', '+ a regex')); css(pB, { marginTop: '16px', borderColor: '#FF6AA8', color: '#FF6AA8' });
  show(pN, tP1, { d: 0.35 }); show(pL, tP1, { d: 0.35 }); show(pA, tP1 + 0.15, { y: 12, d: 0.35 }); sfx('tick', tP1, { g: 0.5, p: 0.4 });
  slide(pB, tRe + 0.2, { x: 50, d: 0.45 }); sfx('pop', tRe + 0.2, { g: 0.55, p: 0.5 });
  keyed(pN).at(tTwo, { html: '2' }); fromTo(pN, tTwo, { scale: 1.25, color: '#FF6AA8' }, { scale: 1, duration: 0.4, ease: 'back.out(2)', transformOrigin: '0% 50%', immediateRender: false });
  sfx('thud', tTwo, { g: 0.6, p: 0.5 });
  fadeOutAt(seg2, tTry - 0.6, 0.35);

  // ── 3：今天很多引擎回溯：上一章那棵走法树，回溯的一棵 ──
  const bt = h('div', 'abs', seg3); px(bt, 160, 230, 1600);
  const btT = h('div', '', bt, tr('<b style="color:var(--ink)">回溯</b>：走不通，就退回上一个岔口，换一条再试', '<b>Backtracking</b>: at a dead end, go back to the last fork and try another way'));
  css(btT, { font: '500 40px "Sans SC"', color: 'var(--mute)' }); btT.dataset.gloss = '回溯';
  const btE = h('div', '', bt, tr('这样试的正则引擎：Perl · Python · Java · PHP · Ruby · JavaScript ……', 'engines that work this way: Perl · Python · Java · PHP · Ruby · JavaScript …'));
  css(btE, { font: '500 32px "Sans SC"', color: 'var(--mute)', marginTop: '18px' });
  const btSrc = h('div', '', bt, tr('Russ Cox 2007 年的对比；Python 与 JavaScript（Node.js）本机实测', 'Russ Cox (2007); Python and Node.js measured locally')); css(btSrc, { font: '500 26px "Sans SC"', color: '#8E8D9A', marginTop: '8px' });
  const tree3 = pathTree(seg3, 260, 470, 1300, 380, 'back', { seg: 0.42, sw: 11, r: 20 });
  show(bt, tTry - 0.2, { y: 14, d: 0.45 }); show(tree3.el, tTry, { y: 16, d: 0.45 }); sfx('whoosh', tTry, { g: 0.5 });
  const t3 = tTry + 0.35, end3 = tree3.run(t3);                // 「今天很多引擎对不上时」一开口就走起来，「退回去」时正在退
  for (let i = 0; i < 12; i++) sfx(i % 3 === 2 ? 'error' : 'tick', t3 + i * 0.42, { g: i % 3 === 2 ? 0.25 : 0.3, p: -0.4 + 0.07 * i });
  fadeOutAt(seg3, tThis - 0.6, 0.35);

  // ── 4：(a+)+$ 与 aaaab ──
  const PX = 140, PY = 214;
  const pat = txt(seg4, 'pat', hls('(a+)+$'), PX, PY); css(pat, { fontSize: '120px' });
  const CW = 72;                                             // 120px 等宽字一个字符宽
  // 注解：三处托线 + 字
  // 注解：a+ 与 $ 的托线在第一排，(…)+ 的托线在第二排；字挂在各自托线下面
  const ann = [[2, 2, tr('一串 a', 'a run of a'), 'esc', tRun - 0.2, 0], [6, 1, tr('行尾', 'end of line'), 'anchor', tEol - 0.1, 0], [1, 5, tr('这样的一组，可以有好几组', 'such a group, one or more times'), 'group', tRun + 0.4, 1]];
  ann.forEach(([c, n, say, k, tt, r]) => {
    const x = PX + c * CW + 6, w = n * CW - 12, y = PY + 140 + r * 76;
    const ln = blk(seg4, '', x, y, w, 5); ln.style.background = `var(--${k})`;
    const lb = txt(seg4, 'lab', say, x, y + 14); css(lb, { fontSize: '32px', color: `var(--${k})` });
    wipe(ln, tt, { dir: 'l', d: 0.3 }); show(lb, tt + 0.05, { y: 8, d: 0.3 }); sfx('tick', tt, { g: 0.45, p: -0.5 });
  });
  show(pat, tThis - 0.2, { y: 14, d: 0.4 }); sfx('pop', tThis - 0.2, { g: 0.6, p: -0.5 });
  // 输入：aaaab，一格一个字；当前在试的分法用琥珀框圈出每一组
  const IX = 1040, IY = 214, ICW = 112;
  const inLab = txt(seg4, 'lab', tr('要对的文字', 'the text'), IX, IY - 50); css(inLab, { fontSize: '30px' });
  const cells = [...'aaaab'].map((ch, i) => { const e = txt(seg4, 'mono', ch, IX + i * ICW, IY); css(e, { width: ICW + 'px', height: '120px', lineHeight: '120px', textAlign: 'center', fontSize: '84px', fontWeight: 600, color: 'var(--ink)' }); return e; });
  const groupBoxes = [0, 1, 2, 3].map(() => { const b = blk(seg4, '', 0, IY + 6, 0, 108); css(b, { border: '5px solid var(--group)', opacity: 0 }); return b; });
  // 先摆四个 a：对得上（青），后面一道绿线是行尾；「加个 b」时 b 插进来，行尾被挤到 b 后面；「注定」时 b 变红，四个 a 退回纸色
  const tA = tRun - 0.1, tB = Q(T('f8', '加个'));
  [inLab, ...cells.slice(0, 4)].forEach((e, i) => show(e, tA + 0.08 * i, { y: 12, d: 0.3 }));
  cells.slice(0, 4).forEach((e) => { fromTo(e, tA, { color: '#4FD6E0' }, { color: '#4FD6E0', duration: 0.01 }); to(e, tDoom, { color: '#ECE9E2', duration: 0.3 }); });
  sfx('key', tA, { g: 0.5, p: 0.5 });
  const eol = blk(seg4, '', IX + 4 * ICW + 2, IY + 10, 8, 100); eol.style.background = 'var(--anchor)';
  show(eol, tEol - 0.1, { y: 0, d: 0.3 }); sfx('tick', tEol - 0.1, { g: 0.45, p: 0.6 });
  to(eol, tB, { x: ICW, duration: 0.35, ease: 'power3.inOut' });
  slide(cells[4], tB, { y: -40, d: 0.35 }); sfx('pop', tB, { g: 0.55, p: 0.6 });
  to(cells[4], tDoom, { color: '#FF4D4D', duration: 0.25 }); sfx('error', tDoom, { g: 0.5, p: 0.6 });
  const why = txt(seg4, 'lab', tr('b：不是 a，也不是行尾', 'b: not an a, not the end'), IX + 4 * ICW - 140, IY + 140); css(why, { fontSize: '30px', color: 'var(--bad)' });
  show(why, tDoom + 0.1, { y: 8, d: 0.3 });
  // 八种分法：按引擎试的顺序（L9）逐行列出，每行试完打红叉
  const SPLITS = [[4], [3, 1], [2, 2], [2, 1, 1], [1, 3], [1, 2, 1], [1, 1, 2], [1, 1, 1, 1]];
  const r0 = tDoom + 0.8, r1 = tGive - 0.1, rdt = (r1 - r0) / 8;                // b 变红之后 0.8 秒开始试，「认输」前试完（「b：不是 a，也不是行尾」一直留着）
  const listX = 140, listY = 520, RH = 50;
  const rows = SPLITS.map((sp, i) => {
    const html = sp.map((n) => `<span class="tk-group">(</span><span class="tk-esc">${'a'.repeat(n)}</span><span class="tk-group">)</span>`).join('') + ' <span class="bb">b</span>';
    const e = txt(seg4, 'mono', html, listX, listY + i * RH); css(e, { fontSize: '38px', lineHeight: RH + 'px' });
    const x = txt(seg4, 'mono', tr('对不上', 'fail'), listX + 420, listY + i * RH); css(x, { fontSize: '30px', lineHeight: RH + 'px', color: 'var(--bad)', fontFamily: '"Sans SC"' });
    const ti = r0 + i * rdt;
    show(e, ti, { x: -12, y: 0, d: 0.2 }); show(x, ti + rdt * 0.7, { x: -8, y: 0, d: 0.15 });
    to(e.querySelector('.bb'), ti + rdt * 0.6, { color: '#FF4D4D', duration: 0.1 });
    sfx('tick', ti, { g: 0.3, p: -0.6 }); sfx('error', ti + rdt * 0.7, { g: 0.22, p: -0.6 });
    return e;
  });
  const tried = txt(seg4, 'lab', '', listX + 600, listY); css(tried, { fontSize: '34px', color: 'var(--ink)' });
  let lastTr = null;
  F((t) => { const k = t < r0 ? 0 : Math.min(8, Math.floor((t - r0) / rdt + 0.3) ); const v = k ? tr(`试了 <b style="font:700 52px Mono">${k}</b> / 8 种`, `tried <b>${k}</b> / 8`) : ''; if (v !== lastTr) { tried.innerHTML = v; lastTr = v; } });
  // 输入上的琥珀框：跟着当前在试的那一行
  F((t) => {
    const k = t < r0 ? -1 : Math.min(7, Math.floor((t - r0) / rdt));
    const fade = t > tMore ? clamp(1 - (t - tMore) / 0.4) : 1;
    if (k < 0) { groupBoxes.forEach((b) => (b.style.opacity = 0)); return; }
    let c = 0;
    groupBoxes.forEach((b, j) => {
      const n = SPLITS[k][j];
      if (!n) { b.style.opacity = 0; return; }
      b.style.left = (IX + c * ICW + 4) + 'px'; b.style.width = (n * ICW - 8) + 'px'; b.style.opacity = fade.toFixed(3); c += n;
    });
  });
  // 每多一个 a：本机实测耗时（Python 3.14，L6）与分法个数
  const BT = DATA.backtrack, CX = 1040, CY = 470, CWd = 760, CH = 360;
  const chart = h('div', 'abs', seg4); px(chart, CX, CY, CWd, CH + 120);
  const cTitle = h('div', 'lab', chart, tr('每多一个 a：本机实测耗时（Python）', 'one more a: measured time (Python)')); css(cTitle, { position: 'absolute', left: 0, top: 0, fontSize: '30px', color: 'var(--ink)' });
  const base = blk(chart, '', 0, CH + 40, CWd, 3); base.style.background = '#4A4C58';
  const bw = CWd / BT.length;
  const mx = BT[BT.length - 1].ms;
  const bars = BT.map((b, i) => {
    const hgt = Math.max(3, (b.ms / mx) * (CH - 40));
    const bar = blk(chart, '', i * bw + 8, CH + 40 - hgt, bw - 16, hgt); bar.style.background = 'var(--quant)'; if (i < BT.length - 1) bar.style.opacity = 0.7;
    const nl = h('div', 'mono', chart, String(b.n)); css(nl, { position: 'absolute', left: (i * bw) + 'px', width: bw + 'px', top: (CH + 52) + 'px', textAlign: 'center', fontSize: '26px', color: '#8E8D9A' });
    return { bar, hgt, nl };
  });
  const axl = h('div', 'lab', chart, tr('a 的个数', 'number of a')); css(axl, { position: 'absolute', left: 0, top: (CH + 90) + 'px', fontSize: '26px' });
  const fmt = (ms) => (ms >= 1000 ? (ms / 1000).toFixed(1) + tr(' 秒', ' s') : Math.round(ms) + ' ms');
  const LBL = { 18: 1, 20: 1, 22: 1, 24: 1 };   // 只标四根，挨着的两根不同时标
  const bstep = (tTime + 1.2 - tMore) / BT.length;
  bars.forEach(({ bar, hgt, nl }, i) => {
    const tb = tMore + i * bstep;
    fromTo(bar, tb, { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.3, ease: 'power2.out', immediateRender: true });
    show(nl, tb, { d: 0.2, y: 6 });
    sfx('tick', tb, { g: 0.3 + 0.03 * i, p: 0.2 + 0.05 * i });
    if (LBL[BT[i].n]) { const v = h('div', '', chart, fmt(BT[i].ms)); css(v, { position: 'absolute', left: (i * bw - 60) + 'px', width: (bw + 52) + 'px', textAlign: 'right', top: (CH + 40 - hgt - 38) + 'px', font: '600 24px "Mono", "Sans SC"', whiteSpace: 'nowrap', color: i === BT.length - 1 ? 'var(--quant)' : 'var(--ink)' }); show(v, tb + 0.2, { d: 0.25, y: 6 }); }
  });
  // 24 个 a 的分法个数、a+$ 的对照
  const ways = h('div', 'lab', chart, tr('24 个 a：<b>838 万</b>种分法', '24 a’s: <b>8.4 million</b> ways')); css(ways, { position: 'absolute', left: '0', top: '56px', fontSize: '30px' });
  show(ways, Q(T('f10', '分法')), { d: 0.3 });
  const safe = h('div', 'lab', chart, tr(`写成 <span class="pat">${hl('a+$')}</span>：每次 ${BT[0].safe_us}–${BT[BT.length - 1].safe_us} 微秒`, `as <span class="pat">${hl('a+$')}</span>: ${BT[0].safe_us}–${BT[BT.length - 1].safe_us} µs`)); css(safe, { position: 'absolute', left: '0', top: '100px', fontSize: '30px' });
  show(safe, tTime, { d: 0.3 });
  show(chart, tMore - 0.3, { d: 0.3 });
  // 列表与正则在 f10 时退淡，让出注意力给右边的图
  [...rows, tried].forEach((e) => dimTo(e, tMore + 0.8, 0.45));
  fadeOutAt(seg4, tCf - 0.75, 0.35);

  // ── 5：Cloudflare 2019 ──
  const CF = '(?:(?:\\"|\'|\\]|\\}|\\\\|\\d|(?:nan|infinity|true|false|null|undefined|symbol|math)|\\`|\\-|\\+)+[)]*;?((?:\\s|-|~|!|{}|\\|\\||\\+)*.*(?:.*=.*)))';
  const cfH = txt(seg5, '', tr('Cloudflare · 2019 年 7 月 2 日', 'Cloudflare · 2 July 2019'), 140, 214); css(cfH, { font: '700 52px "Sans SC"', color: 'var(--ink)' });
  const cfS = txt(seg5, 'lab', tr('事故报告里的那条正则：', 'the regex in the incident report:'), 140, 300); css(cfS, { fontSize: '30px' });
  const cut = CF.indexOf('((?:\\s');
  const cf1 = txt(seg5, 'pat', hl(CF.slice(0, cut)), 140, 350), cf2 = txt(seg5, 'pat', hl(CF.slice(cut)), 140, 400);
  [cf1, cf2].forEach((e) => css(e, { fontSize: '30px' }));
  show(cfH, tCf - 0.3, { y: 12, d: 0.4 }); show(cfS, tCf, { d: 0.3 }); wipe(cf1, tCf + 0.1, { dir: 'l', d: 0.6 }); wipe(cf2, tCf + 0.4, { dir: 'l', d: 0.6 }); sfx('thud', tCf, { g: 0.6 }); sfx('key', tCf + 0.1, { g: 0.4 });
  // CPU：一条长条涨到接近 100%
  const cpuL = txt(seg5, 'lab', 'CPU', 140, 488); css(cpuL, { fontSize: '34px', color: 'var(--ink)' });
  const cpuB = blk(seg5, '', 250, 490, 1100, 40); cpuB.style.border = '2px solid #4A4C58';
  const cpuF = blk(seg5, '', 254, 494, 1092, 32); cpuF.style.background = 'var(--bad)';
  const cpuV = txt(seg5, 'mono', '', 1380, 486); css(cpuV, { fontSize: '36px', color: 'var(--bad)', fontWeight: 700 });
  [cpuL, cpuB].forEach((e) => show(e, tCpu - 0.4, { d: 0.3 }));
  fromTo(cpuF, tCpu - 0.4, { scaleX: 0 }, { scaleX: 0.04, transformOrigin: '0 50%', duration: 0.3, immediateRender: true });
  to(cpuF, tCpu, { scaleX: 0.98, duration: 0.9, ease: 'power2.in' });
  let lastCpu = null;
  F((t) => { const k = clamp((t - tCpu) / 0.9); const v = t < tCpu - 0.4 ? '' : Math.round(4 + 94 * ease.io3(k)) + '%'; if (v !== lastCpu) { cpuV.textContent = v; lastCpu = v; } });
  sfx('riser', tCpu, { g: 0.5 }); sfx('error', tCpu + 0.9, { g: 0.6 });
  // 用它的网站：一排浏览器窗口依次变成 502
  const sites = [];
  for (let i = 0; i < 6; i++) {
    const x = 140 + i * 280, y = 600;
    const w = h('div', 'site', seg5); px(w, x, y, 248, 170);
    const bar = h('div', 'site-bar', w);
    const body = h('div', 'site-body', w, '<span class="n">502</span><span class="d">Bad Gateway</span>');
    sites.push({ w, body });
  }
  sites.forEach(({ w, body }, i) => {
    const tt = t502 - 0.3 + i * 0.16;
    show(w, tt - 0.3, { y: 10, d: 0.3 });
    fromTo(body, tt, { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: true });
    sfx('error', tt, { g: 0.22 + 0.03 * i, p: -0.6 + 0.24 * i });
  });
  // 时间：13:42 部署，14:09 恢复（UTC），中间 27 分钟
  const tlx = 140, tly = 850, tlw = 1100;
  const tlLine = blk(seg5, '', tlx, tly, tlw, 4); tlLine.style.background = 'var(--bad)';
  const a1 = txt(seg5, 'mono', tr('13:42 上线', '13:42 deployed'), tlx, tly + 16); css(a1, { fontSize: '28px', color: '#8E8D9A', fontFamily: '"Mono","Sans SC"' });
  const a2 = txt(seg5, 'mono', tr('14:09 恢复（UTC）', '14:09 restored (UTC)'), tlx + tlw - 250, tly + 16); css(a2, { fontSize: '28px', color: '#8E8D9A', fontFamily: '"Mono","Sans SC"' });
  wipe(tlLine, t27 - 1.0, { dir: 'l', d: 0.8 }); show(a1, t27 - 1.0, { d: 0.3 }); show(a2, t27 - 1.0, { d: 0.3 });
  const min = h('div', 'abs', seg5); px(min, 1330, 806); css(min, { display: 'flex', alignItems: 'baseline', font: '800 136px "Inter"', color: 'var(--ink)', lineHeight: 1 });
  const minN = h('div', '', min, '0'); const minU = h('div', 'sans', min, tr('分钟', 'min')); css(minU, { fontSize: '48px', fontWeight: 700, marginLeft: '14px' });
  show(min, t27 - 0.6, { d: 0.25 }); countTo(minN, 0, 27, t27 - 0.5, 0.5); sfx('thud', t27, { g: 0.65 });
  fadeOutAt(seg5, tFix - 0.5, 0.35);

  // ── 6：对策之一；汤普森的做法本来就不回头 ──
  const fix = quote(seg6, 140, 230, 760, tr('「改用 re2 或 Rust 的正则引擎：<br>两者都保证运行时间。」', ''),
    'Switching to either the re2 or Rust regex engine which both have run-time guarantees.', tr('Cloudflare 事故报告里列出的对策之一', 'one of the fixes listed by Cloudflare'));
  fix.querySelector('.zh').style.fontSize = '40px';
  show(fix, tFix - 0.1, { y: 14, d: 0.45 }); sfx('pop', tFix - 0.1, { g: 0.55, p: -0.4 });
  // 「保证运行时间」是什么意思：Rust regex 文档的原话（RS），白话写在前面
  const gu = h('div', 'abs', seg6); px(gu, 140, 560, 760); css(gu, { whiteSpace: 'normal' });
  const guZ = h('div', '', gu, tr('保证运行时间：最坏的情况下，耗时也只和<br><b style="color:var(--ink)">正则的长度 × 文字的长度</b>成正比，不会翻着倍涨', 'run-time guarantee: worst case grows only with regex length × text length'));
  css(guZ, { font: '500 32px/1.5 "Sans SC"', color: 'var(--mute)' });
  const guS = h('div', '', gu, tr('Rust regex 的文档：worst case O(m * n)', 'Rust regex docs: worst case O(m * n)')); css(guS, { font: '500 26px "Sans SC"', color: '#8E8D9A', marginTop: '12px' });
  show(gu, tFix + 0.9, { y: 12, d: 0.4 }); sfx('tick', tFix + 0.9, { g: 0.4, p: -0.4 });
  const thT = txt(seg6, '', tr('汤普森，1968：所有可能同时往前走', 'Thompson, 1968: all paths at once'), 1000, 230); css(thT, { font: '700 36px "Sans SC"', color: 'var(--esc)' });
  const tree6 = pathTree(seg6, 1010, 330, 780, 300, 'par', { seg: 0.34 });
  show(thT, tTh - 0.3, { y: 12, d: 0.4 }); show(tree6.el, tTh - 0.2, { y: 14, d: 0.4 });
  const end6 = tree6.run(tTh + 0.4);
  for (let i = 0; i < 4; i++) sfx('tick', tTh + 0.4 + i * 0.34, { g: 0.35, p: 0.5 });
  sfx('chime', end6, { g: 0.55, p: 0.5 });
  const nb = txt(seg6, 'lab', tr('一遍走完，不退回去', 'one pass, no going back'), 1010, 670); css(nb, { fontSize: '32px', color: 'var(--ink)' });
  show(nb, tNoBack, { d: 0.3 });

  gauge(s.start + 0.05, DATE, null, tr('17 个字符', '17 chars'));
  gauge(tWall, DATE, null, tr('对照：6343 个字符', 'vs 6343 chars'));
  gauge(tTry, '(a+)+$', null, tr('回溯', 'backtracking'));
  gauge(tCf, '.*(?:.*=.*)', null, 'Cloudflare 2019');
  gauge(tFix, '(a+)+$', null, tr('不回头', 'no going back'));
  drift(cam, s, -1);
});
