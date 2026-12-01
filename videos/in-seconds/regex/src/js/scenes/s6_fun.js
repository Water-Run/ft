// 有趣与争议：六千多字符的邮箱正则（PW）→「两个问题」（Z1）→ 回溯：(a+)+$ 每多一个 a 耗时约翻一倍（L6，DATA.backtrack）
// → Cloudflare 2019（CF）→ 对策是换有运行时间保证的引擎；汤普森 1968 年的做法本来就不回溯（T1）。
scene('fun', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tHard = Q(T('f1', '难缠')), tMail = Q(T('f1', '邮件')), t6k = Q(T('f2', '六千')), tJoke = Q(T('f2', '玩笑'));
  const tSome = Q(T('f3', '有些人')), tUse = Q(T('f3', '我用正则')), tTwo = Q(T('f4', '两个问题'));
  const tTry = Q(T('f5', '试')), tBack = Q(T('f6', '退回去')), tThis = Q(T('f7', '这条正则')), tMany = Q(T('f7', '太多')), tEach = Q(T('f8', '每多')), tDbl = Q(T('f8', '翻一倍'));
  const tCf = Q(T('f9', 'Cloudflare')), tCpu = Q(T('f9', '吃满')), t502 = Q(T('f10', '报错页')), t27 = Q(T('f10', '27 分钟'));
  const tFix = Q(T('f11', '对策')), tStuck = Q(T('f11', '卡死')), tTh = Q(T('f12', '汤普森')), tNo = Q(T('f12', '不回头'));
  const tS2 = Q(tJoke), tS3 = Q(tTry - 0.3), tS4 = Q(Tend('f8') + 0.15), tS5 = Q(Tend('f10') + 0.15);

  // ── 1：长度对比。日期正则 17 个字符 vs 按 RFC 822 校验邮箱的一条正则 6343 个字符（一格一个字符）──
  const N = 6343, cols = 133, pitch = 12, gx = 160, gy = 330;
  // 日期正则写出来：17 个字符，一格一个
  const dPat = txt(world, 'pat', hls(DATE), gx, 196); css(dPat, { fontSize: '56px' });
  const dLab = h('div', 'lab', world, tr(`<b class="tk-esc">${DATE.length}</b> 个字符`, `<b class="tk-esc">${DATE.length}</b> characters`)); px(dLab, gx + 19 * 33.6 + 24, 210);
  const dateRow = h('div', 'abs', world); px(dateRow, gx, 276);
  for (let i = 0; i < DATE.length; i++) { const b = blk(dateRow, '', i * pitch, 0, pitch - 2, pitch - 2); b.style.background = 'var(--esc)'; }
  wipe(dPat, c0 + 0.1, { dir: 'l', d: 0.6 }); sfx('pop', c0 + 0.1, { g: 0.5 });
  wipe(dLab, tHard, { dir: 'l', d: 0.4 }); wipe(dateRow, tHard + 0.2, { dir: 'l', d: 0.5 }); sfx('tick', tHard, { g: 0.5 });
  fromTo(dPat, tHard, { y: 0 }, { y: -6, duration: 0.25, ease: 'power2.out', immediateRender: false });
  const cv = document.createElement('canvas'); cv.width = cols * pitch; cv.height = Math.ceil(N / cols) * pitch;
  const g = cv.getContext('2d'); g.fillStyle = '#FF6AA8';
  for (let i = 0; i < N; i++) g.fillRect((i % cols) * pitch, Math.floor(i / cols) * pitch, pitch - 2, pitch - 2);
  css(cv, { position: 'absolute', left: gx + 'px', top: gy + 'px' });
  world.appendChild(cv);
  const grid = freeze(cv); grid.dataset.name = '6343 个字符';
  wipe(grid, tMail, { dir: 't', d: 1.4, ease: 'none' }); sfx('riser', tMail - 0.2, { g: 0.4 });
  const mLab = h('div', 'lab', world, ''); px(mLab, gx + 600, 272);
  const mNum = h('span', 'mono', mLab, '0'); css(mNum, { color: 'var(--quant)', fontWeight: 700, fontSize: '40px' });
  h('span', '', mLab, tr(' 个字符　<span class="mute">按 RFC 822 校验邮箱地址的一条正则</span>', ' characters  <span class="mute">one regex validating RFC 822 e-mail addresses</span>'));
  show(mLab, tMail, { d: 0.3 }); countTo(mNum, 0, N, tMail, 1.4, (v) => String(Math.round(v))); sfx('thud', t6k, { g: 0.6 });
  to(grid, tS2, { opacity: 0.12, duration: 0.5 });
  [dPat, dateRow, dLab, mLab].forEach((e) => fadeOutAt(e, tS2, 0.4));

  // ── 2：「两个问题」──
  const zq = quote(world, 160, 300, 1100, 'Some people, when confronted with a problem, think “<span class="use">I know, I’ll use regular expressions.</span>” Now they have <mark>two problems</mark>.',
    tr('有些人遇到问题，心想：「我知道，用正则表达式吧。」现在，他们有<span class="zm">两个问题</span>了。', ''), 'Jamie Zawinski · 1997');
  wipe(zq, tJoke + 0.15, { dir: 'l', d: 0.6 }); sfx('tick', tJoke + 0.15, { g: 0.6 });
  zq.querySelectorAll('mark, .zm').forEach((m) => to(m, tTwo, { color: '#FF6AA8', duration: 0.3 }));
  fromTo(zq.querySelector('.use'), tUse, { color: '#ECE9E2' }, { color: '#4FD6E0', duration: 0.3, immediateRender: false }); sfx('tick', tUse, { g: 0.4 });
  const cnt = h('div', 'abs', world); px(cnt, 1400, 300); css(cnt, { font: '800 200px "Inter"', color: 'var(--quant)', lineHeight: 1 });
  const cntL = txt(world, 'lab', tr('个问题', 'problems'), 1410, 520);
  keyed(cnt).at(tSome, { html: '1' }).at(tTwo, { html: '2' });
  slam(cnt, tSome + 0.2, { from: 1.3, d: 0.35 }); sfx('pop', tSome + 0.2, { g: 0.55, p: 0.5 }); show(cntL, tSome + 0.3, { d: 0.3 });
  fromTo(cnt, tTwo, { scale: 1.3 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }); sfx('thud', tTwo, { g: 0.7 });
  // 玩笑的两个问题：原来那个，再加上那条正则
  const pb1 = h('div', 'abs sans', world, tr('原来的问题', 'the original problem')); px(pb1, 1400, 590, 380);
  const pb2 = h('div', 'abs', world, tr('<span class="sans">+ 一条正则</span>　', '<span class="sans">+ a regex</span>  ') + hl('(a+)+$')); px(pb2, 1400, 672, 380);
  [pb1, pb2].forEach((e) => css(e, { border: '2px solid #4A4C58', padding: '12px 18px', font: '500 30px "Mono", "Sans SC"', color: 'var(--ink)' }));
  slide(pb1, tSome + 0.3, { x: 40, d: 0.4 });
  slide(pb2, tUse, { x: 40, d: 0.4 }); sfx('pop', tUse + 0.05, { g: 0.5, p: 0.5 });
  to(pb2, tTwo, { borderColor: '#FF6AA8', duration: 0.3 });
  [zq, cnt, cntL, pb1, pb2].forEach((e) => exit(e, tS3, { x: -60, d: 0.4 }));
  fadeOutAt(grid, tS3, 0.4);

  // ── 3：回溯 ──
  const pat = txt(world, 'pat', hls('(a+)+$'), 160, 230); css(pat, { fontSize: '110px' });
  wipe(pat, Math.max(tTry - 0.1, tS3 + 0.4), { dir: 'l', d: 0.5 }); sfx('pop', Math.max(tTry, tS3 + 0.4), { g: 0.6 });
  // 输入：四个 a 加一个 b，读到「试」时进场，「对不上」时 b 变红
  const inp = h('div', 'abs mono', world, 'aaaa<span class="ib">b</span>'); px(inp, 1240, 150); css(inp, { fontSize: '110px', color: 'var(--ink)', letterSpacing: '.08em' });
  const inpL = txt(world, 'lab', tr('输入', 'input'), 1120, 196);
  slide(inp, Math.max(tTry, tS3 + 0.5), { x: 60, d: 0.45 }); show(inpL, Math.max(tTry, tS3 + 0.5) + 0.1, { d: 0.3 }); sfx('pop', Math.max(tTry, tS3 + 0.5), { g: 0.5, p: 0.5 });
  to(inp.querySelector('.ib'), Q(T('f5', '对不上')), { color: '#FF4D4D', duration: 0.25 }); sfx('error', Q(T('f5', '对不上')), { g: 0.4 });
  const inLab = h('div', 'lab', world, tr('去对 <b class="mono">aaaab</b>：四个 a 有 8 种分法，引擎一种种试，全部对不上', 'against <b class="mono">aaaab</b>: 8 ways to group four a’s, tried one by one, all fail')); px(inLab, 164, 384);
  wipe(inLab, Q(T('f5', '引擎')), { dir: 'l', d: 0.5 }); sfx('tick', Q(T('f5', '引擎')), { g: 0.45 });
  const parts = []; (function rec(n, acc) { if (!n) { parts.push(acc); return; } for (let k = n; k >= 1; k--) rec(n - k, acc.concat(k)); })(4, []);
  const t0 = Q(T('f5', '对不上')), t1 = Math.max(t0 + 2.0, tMany - 0.2), stp = (t1 - t0) / parts.length;
  const partEls = [];
  parts.forEach((p, r) => {
    const gp = p.map((k) => `<span class="tk-group">(</span>${'a'.repeat(k)}<span class="tk-group">)</span>`).join('');
    const e = txt(world, 'mono', `${gp}<span class="mute"> b</span>  <span class="tk-bad sans" style="font-size:28px">${tr('对不上', 'fail')}</span>`, 164, 450 + r * 58); css(e, { fontSize: '38px' });
    const t = Q(t0 + r * stp, 0.125);
    slide(e, t, { x: -24, d: 0.25 }); sfx('tick', t, { g: 0.35, p: -0.5 });
    partEls.push(e);
  });
  // 实测耗时：n 个 a 加一个 b（线性纵轴，取偶数 n）
  const BT = DATA.backtrack.filter((r) => r.n % 2 === 0), mx = BT[BT.length - 1].ms;
  const bx = 900, by = 860, bw = 104, H = 470;
  const fmt = (ms) => (ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms >= 10 ? Math.round(ms) + ' ms' : ms.toFixed(1) + ' ms');
  const head = h('div', 'lab', world, tr('每多一个 a，耗时约 <b class="tk-quant">×2</b>', 'each extra a: time <b class="tk-quant">×2</b>')); px(head, bx, 300); head.style.fontSize = '34px';
  const sub = h('div', 'lab', world, tr(`同样的输入，${hl('a+$')} 只要 ${BT[BT.length - 1].safe_us} 微秒`, `same input, ${hl('a+$')} takes ${BT[BT.length - 1].safe_us} µs`)); px(sub, bx, 350);
  const axl = h('div', 'lab', world, tr('a 的个数　·　Python 3.14 实测', 'number of a’s · measured, Python 3.14')); px(axl, bx, by + 52); axl.style.fontSize = '24px';
  wipe(head, tEach, { dir: 'l', d: 0.4 }); show(axl, tEach, { d: 0.3 }); wipe(sub, tDbl + 0.3, { dir: 'l', d: 0.4 });
  const barEls = [];
  BT.forEach((r, k) => {
    const hh = Math.max(4, r.ms / mx * H), x = bx + k * (bw + 30), last = k === BT.length - 1;
    const b = blk(world, '', x, by - hh, bw, hh); b.style.background = last ? 'var(--quant)' : '#4A4C58';
    const n = txt(world, 'mono t-s mute', String(r.n), x + bw / 2 - 16, by + 10);
    const v = h('div', 'abs mono', world, fmt(r.ms)); px(v, x - 10, by - hh - 40, bw + 20); css(v, { textAlign: 'center', fontSize: '24px', color: last ? 'var(--quant)' : 'var(--mute)' });
    const t = Q(tEach + 0.15 + k * Math.max(0.2, (tDbl - tEach) / BT.length), 0.125);
    fromTo(b, t, { height: 0, top: by }, { height: hh, top: by - hh, duration: 0.35, ease: 'power3.out', immediateRender: true });
    show(n, t, { d: 0.2 }); show(v, t + 0.2, { d: 0.2 }); sfx('tick', t, { g: 0.3 + 0.08 * k, p: 0.2 + 0.1 * k });
    barEls.push(b, n, v);
  });
  [pat, inp, inpL, inLab, head, sub, axl, ...barEls, ...partEls].forEach((e) => fadeOutAt(e, tS4, 0.4));
  gauge(s.start + 0.05, DATE, null, tr('难缠', 'notorious'));
  gauge(tTry - 0.1, '(a+)+$', 0);
  gauge(Q(tEach + 0.15 + (BT.length - 1) * Math.max(0.2, (tDbl - tEach) / BT.length), 0.125), '(a+)+$', 0, fmt(mx));

  // ── 4：Cloudflare 2019 ──
  const CF = '(?:(?:\\"|\'|\\]|\\}|\\\\|\\d|(?:nan|infinity|true|false|null|undefined|symbol|math)|\\`|\\-|\\+)+[)]*;?((?:\\s|-|~|!|{}|\\|\\||\\+)*.*(?:.*=.*)))';
  const cut = CF.indexOf('((?:\\s');
  const cfHead = card(world, 160, 236, 1600, [['k', tr('Cloudflare 事故报告 · 2019 年 7 月 2 日', 'Cloudflare outage report · 2 July 2019')]]);
  css(cfHead, { padding: '20px 32px', border: 'none', background: 'transparent' });
  const l1 = txt(world, 'pat', hl(CF.slice(0, cut)), 192, 300), l2 = txt(world, 'pat', hl(CF.slice(cut, CF.length - '.*(?:.*=.*)))'.length)) + '<span style="outline:3px solid var(--bad);outline-offset:4px">' + hl('.*(?:.*=.*)') + '</span>' + hl('))'), 192, 360);
  [l1, l2].forEach((e) => css(e, { fontSize: '28px' }));
  wipe(cfHead, Math.min(tCf - 0.1, tS4 + 0.3), { dir: 'l', d: 0.4 }); sfx('tick', Math.min(tCf - 0.1, tS4 + 0.3), { g: 0.45 }); wipe(l1, tCf, { dir: 'l', d: 0.6 }); wipe(l2, tCf + 0.2, { dir: 'l', d: 0.6 }); sfx('thud', tCf, { g: 0.6 });
  const cpuL = txt(world, 'lab', 'CPU', 192, 470), cpuB = blk(world, '', 290, 476, 1000, 32); cpuB.style.border = '2px solid #4A4C58';
  const cpuF = blk(world, '', 292, 478, 0, 28); cpuF.style.background = 'var(--bad)';
  const cpuV = txt(world, 'mono t-n', '', 1310, 470); cpuV.style.color = 'var(--bad)';
  [cpuL, cpuB, cpuV].forEach((e) => show(e, tCpu - 0.3, { d: 0.3 }));
  appear(cpuF, tCpu - 0.3);
  fromTo(cpuF, tCpu, { width: 0 }, { width: 970, duration: 0.8, ease: 'power2.in', immediateRender: true });
  keyed(cpuV).at(tCpu + 0.8, { html: tr('接近 100%', 'nearly 100%') }); sfx('error', tCpu + 0.8, { g: 0.6 });
  const cq = quote(world, 192, 540, 1000, 'a regular expression that backtracked enormously and exhausted CPU used for HTTP/HTTPS serving',
    tr('一条正则表达式大量回溯，耗尽了处理网页请求的 CPU', ''), 'blog.cloudflare.com · 2019-07-12');
  cq.querySelector('.en').style.fontSize = '32px'; cq.querySelector('.zh').style.fontSize = '30px'; cq.querySelector('.by').style.fontSize = '24px';
  wipe(cq, tCpu + 0.4, { dir: 'l', d: 0.6 });
  // 时间线：13:42 部署 → 14:09 恢复（UTC），中间满是 502
  const tlx = 192, tly = 800, tlw = 1000;
  const tlLine = blk(world, '', tlx, tly, tlw, 3); tlLine.style.background = '#4A4C58';
  const a1 = txt(world, 'mono t-s mute', '13:42 UTC', tlx - 10, tly + 16), a2 = txt(world, 'mono t-s mute', '14:09', tlx + tlw - 50, tly + 16);
  const errs = []; for (let i = 0; i < 9; i++) { const e = txt(world, 'mono', '502', tlx + 30 + i * 108, tly - 52); css(e, { fontSize: '30px', color: 'var(--bad)', fontWeight: 800 }); errs.push(e); }
  [tlLine, a1, a2].forEach((e) => show(e, t502 - 0.3, { d: 0.3 }));
  const errStep = Math.max(0.07, (tS5 - 0.4 - t502) / errs.length);
  errs.forEach((e, i) => { show(e, Q(t502 + i * errStep, 0.125), { y: 10, d: 0.2 }); sfx('error', Q(t502 + i * errStep, 0.125), { g: 0.25 + 0.03 * i }); });
  const min = h('div', 'abs', world); px(min, 1340, 640); css(min, { font: '800 150px "Inter"', color: 'var(--ink)', lineHeight: 1 });
  const minN = h('span', '', min, '0'); h('span', 'sans', min, tr('<span style="font-size:48px;font-weight:700"> 分钟</span>', '<span style="font-size:48px"> min</span>'));
  show(min, t27 - 0.2, { d: 0.25 }); countTo(minN, 0, 27, t27 - 0.2, 0.8); sfx('thud', t27 + 0.6, { g: 0.6 });
  [cfHead, l1, l2, cpuL, cpuB, cpuF, cpuV, cq, tlLine, a1, a2, min, ...errs].forEach((e) => fadeOutAt(e, tS5, 0.4));
  gauge(tCf, '.*(?:.*=.*)', null, 'Cloudflare 2019');

  // ── 5：对策与汤普森 ──
  const fix = card(world, 160, 250, 760, [['k', tr('Cloudflare 的对策之一', 'One of Cloudflare’s fixes')], ['en', 'Switching to either the re2 or Rust regex engine which both have run-time guarantees.'],
    ['zh', tr('改用 re2 或 Rust 的正则引擎：两者都保证运行时间。', '')]]);
  slide(fix, tFix, { x: -60, d: 0.5 }); sfx('pop', tFix, { g: 0.6, p: -0.4 });
  // Rust regex 文档写明的最坏情况：O(m × n)，m 跟正则的长短有关，n 跟文字的长短有关（RS）
  const tBadge = Q((tFix + tStuck) / 2);
  const badge = h('div', 'abs', world); px(badge, 160, 640, 760); css(badge, { borderLeft: '6px solid var(--anchor)', paddingLeft: '28px', whiteSpace: 'normal' });
  h('div', 'mono', badge, '<span style="font-size:64px;font-weight:700;color:var(--anchor)">O(m × n)</span>');
  h('div', 'sans', badge, tr('Rust regex 文档：最坏情况也只和「正则长度 × 文字长度」成正比', 'Rust regex docs: worst case proportional to regex size × text size')).style.cssText = 'font-size:28px;color:var(--mute);margin-top:8px';
  wipe(badge, tBadge, { dir: 'l', d: 0.5 }); sfx('pop', tBadge, { g: 0.5, p: -0.4 });
  const th = card(world, 1000, 250, 760, [['k', 'Ken Thompson · CACM · 1968'], ['en', 'Previous search algorithms involve <span class="bk">backtracking</span> when a partially successful search path fails. … The parallel nature of this algorithm makes it <span class="fast">extremely fast</span>.'],
    ['zh', tr('以往的搜索算法，走到一半失败就要回溯……这个算法是并行的，因此极快。', '')]]);
  slide(th, tTh, { x: 60, d: 0.5 }); sfx('thud', tTh, { g: 0.6, p: 0.4 });
  th.querySelector('.en').style.fontSize = '34px';
  const tDo = Q(T('f12', '做法')), tOrig = Q(T('f12', '本来'));
  to(th.querySelector('.bk'), tDo, { color: '#FF4D4D', duration: 0.3 }); sfx('tick', tDo, { g: 0.5, p: 0.4 });
  to(th.querySelector('.fast'), tOrig, { color: '#A6E35A', duration: 0.3 }); sfx('tick', tOrig, { g: 0.5, p: 0.5 });
  const no = txt(world, 'sans', tr('不回头', 'no backtracking'), 1000, 760); css(no, { font: '900 96px "Sans SC"', color: 'var(--anchor)' });
  slam(no, tNo, { from: 1.25, d: 0.4 }); sfx('chime', tNo, { g: 0.6 });
  gauge(tFix, DATE, null, tr('不回溯的引擎', 'no backtracking'));
  drift(cam, s, -1);
});
