// 有趣与争议：六千多字符的邮箱正则（PW）→「两个问题」（Z1）→ 回溯：(a+)+$ 四个 a 有 8 种分法、引擎挨个去试（L6、L8，DATA.backtrack）
// → Cloudflare 2019（CF）→ 对策是换有运行时间保证的引擎；同一条正则在两种引擎上的对照；汤普森 1968 年的做法本来就不回溯（T1、RC）。
scene('fun', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const tHard = Q(T('f1', '难缠')), tMail = Q(T('f1', '邮件')), t6k = Q(T('f2', '六千')), tJoke = Q(T('f2', '玩笑'));
  const tSome = Q(T('f3', '有些人')), tUse = Q(T('f3', '我用正则')), tTwo = Q(T('f4', '两个问题'));
  const tTry = Q(T('f5', '试')), tEng = Q(T('f5', '引擎')), tFail = Q(T('f5', '对不上')), tBack = Q(T('f6', '退回去')), tAgain = Q(T('f6', '换一种'));
  const tFour = Q(T('f7')), tWays = Q(T('f7', '括号')), tOne = Q(T('f8', '引擎')), tEach = Q(T('f8', '每多')), tDbl = Q(T('f8', '翻一倍'));   // tFour：f7 一开口，版面从「演两行」切到「列八种」
  const tCf = Q(T('f9', 'Cloudflare')), tCpu = Q(T('f9', '吃满')), t502 = Q(T('f10', '报错页')), t27 = Q(T('f10', '27 分钟'));
  const tFix = Q(T('f11', '对策')), tChg = Q(T('f11', '换成')), tTh = Q(T('f12', '汤普森')), tNo = Q(T('f12', '不回头'));
  const tS2 = Q(tJoke), tS3 = Q(tTry - 0.3), tS4 = Q(Tend('f8') + 1.2), tS5 = Q(Tend('f10') + 0.15);   // tS4：回溯段退场，留到 f9 开口之后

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
  // 标签分三块：数字、「个字符」、说明。数字在数的时候每帧都变，单独成块
  const mLab = h('div', 'lab', world); px(mLab, gx + 600, 272); css(mLab, { display: 'flex', alignItems: 'baseline', gap: '8px' });
  const mNum = h('div', 'mono', mLab, '0'); css(mNum, { color: 'var(--quant)', fontWeight: 700, fontSize: '40px' });
  h('div', '', mLab, tr('个字符', 'characters'));
  h('div', 'mute', mLab, tr('按 RFC 822 校验邮箱地址的一条正则', 'one regex validating RFC 822 e-mail addresses')).style.marginLeft = '22px';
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
  const tIn = Math.max(tTry, tS3 + 0.4), tSweep = tIn + 0.3;            // tSweep：第一遍从行首开始对
  wipe(pat, Math.max(tTry - 0.1, tS3 + 0.4), { dir: 'l', d: 0.5 }); sfx('pop', tIn, { g: 0.6 });
  // 输入：四个 a 加一个 b，读到「试」时进场，「对不上」时 b 变红。
  // 大字写的是引擎此刻的对法：先 (aaaa)；「换一种对法」时改成 (aaa)(a)；f7 要列八种分法，回到不带括号的输入
  // 标签和大字同在一组里动：两次「对不上」都摇头；「退回去」时退后一步，重试期间一直退着；f7 要列八种分法，带着不带括号的输入回到原位
  const grp = (k) => `<span class="tk-group">(</span>${'a'.repeat(k)}<span class="tk-group">)</span>`;
  const inpG = h('div', 'abs', world); px(inpG, 0, 0);
  const inp = h('div', 'abs mono', inpG); px(inp, 1100, 150); css(inp, { fontSize: '110px', color: 'var(--ink)', letterSpacing: '.08em' });
  const inpA = h('span', '', inp, grp(4)), inpB = h('span', 'ib', inp, 'b');
  const inpL = txt(inpG, 'lab', tr('输入', 'input'), 1010, 196);
  slide(inp, tIn, { x: 60, d: 0.45 }); show(inpL, tIn + 0.1, { d: 0.3 }); sfx('pop', tIn, { g: 0.5, p: 0.5 });
  to(inpB, tFail, { color: '#FF4D4D', duration: 0.25 }); sfx('error', tFail, { g: 0.4 });
  keyed(inpA).at(tAgain, { html: grp(3) + grp(1) }).at(tFour, { html: 'aaaa' });
  let inpX = null;
  F((t) => {
    const u = clamp((t - tFail) / 0.45), v = clamp((t - tAgain - 0.5) / 0.45);
    const shake = (u > 0 && u < 1 ? 14 * Math.sin(u * Math.PI * 3) * (1 - u) : 0)                        // 第一次对不上：摇头，一个半周期来回，逐渐停下
      + (v > 0 && v < 1 ? 10 * Math.sin(v * Math.PI * 3) * (1 - v) : 0);                                // 第二次对不上：再摇一次，轻一点
    const back = -36 * ease.out3(clamp((t - tBack) / 0.3)) + 36 * ease.out3(clamp((t - tFour) / 0.3));    // 退后一步 → f7 开头回到原位
    const x = (shake + back).toFixed(1);
    if (x !== inpX) { inpG.style.transform = `translateX(${x}px)`; inpX = x; }
  });
  // 回溯的说法
  const labA = h('div', 'lab', world, tr('<b>回溯</b>：对不上 → 退回去 → 换个对法', '<b>backtracking</b>: fail → back up → try another way')); px(labA, 164, 384);
  wipe(labA, tEng, { dir: 'l', d: 0.5 }); sfx('tick', tEng, { g: 0.45 });
  // 八种分法逐行列出。f5–f6 先演两行：对不上 → 退回去 → 换一种对法重试；f7 补齐 8 种；f8 游标从头挨个扫一遍，扫到的那一行才标「对不上」
  const labB = h('div', 'lab', world, tr('四个 a 的括号，有 <b>8</b> 种分法', 'four a’s can be grouped in <b>8</b> ways')); px(labB, 164, 384);
  fadeOutAt(labA, tFour - 0.2, 0.3);
  wipe(labB, tFour, { dir: 'l', d: 0.5 }); sfx('tick', tFour, { g: 0.45 });
  const parts = []; (function rec(n, acc) { if (!n) { parts.push(acc); return; } for (let k = n; k >= 1; k--) rec(n - k, acc.concat(k)); })(4, []);
  const RY = 450, RH = 58, SW = 0.25, FX = 590, CX0 = 128;
  const tm = (r) => tOne + r * SW + 0.1;                                   // 游标扫到第 r 行的时刻
  const partEls = [];
  // 「对不上」标记的可见性只由 t 算出（不用补间，同一个元素不被两段补间抢）：[a, b) 是第一遍，结尾 0.3 秒淡出；[c, tS4) 是第二遍，结尾 0.4 秒淡出
  const markVis = (e, a, b, c) => {
    let last = null;
    F((t) => {
      let v = 0;
      if (t >= a && t < b + 0.3) v = Math.min(1, (b + 0.3 - t) / 0.3);
      if (t >= c && t < tS4 + 0.4) v = Math.max(v, Math.min(1, (tS4 + 0.4 - t) / 0.4));
      const s = v.toFixed(3);
      if (s !== last) { e.style.opacity = s; e.style.visibility = v <= 0.001 ? 'hidden' : 'visible'; last = s; }
    });
  };
  parts.forEach((p, r) => {
    const gp = p.map(grp).join('');
    const e = txt(world, 'mono', `${gp}<span class="mute"> b</span>`, 164, RY + r * RH); css(e, { fontSize: '46px' });
    const f = txt(world, 'sans', tr('对不上', 'fail'), FX, RY + r * RH + 3); css(f, { fontSize: '40px', fontWeight: 700, color: 'var(--bad)' });
    const t = r === 0 ? tSweep : r === 1 ? tAgain : tWays + (r - 2) * 0.15;      // 后六行从「括号」起每 0.15 秒落一行
    slide(e, t, { x: -24, d: 0.25 }); sfx('tick', t, { g: 0.35, p: -0.5 });
    if (r < 2) { markVis(f, r ? tAgain + 0.5 : tFail + 0.1, tFour - 0.2, tm(r)); if (r) sfx('error', tAgain + 0.5, { g: 0.3 }); }
    else markVis(f, tm(r), tm(r), tm(r));
    sfx('tick', tm(r), { g: 0.4, p: -0.3 });
    partEls.push(e);
  });
  // 游标：引擎此刻试到哪一行。f5 停在第一行行尾；f6 退回行首、再到第二行试到行尾；f8 从第一行起逐行往下
  const CW = partEls[0].offsetWidth / 8, END = (r) => 170 + CW * (parts[r].length * 2 + 6);   // 第 r 行行尾（b 之后）：每格 CW，组数 × 2 个括号 + 4 个 a + 空格与 b
  const cur = blk(world, '', CX0, RY + 4, 10, 44); cur.style.background = 'var(--ink)';
  F((t) => {
    let x = END(0), y = RY + 4, o = 1;
    if (t < tSweep) o = 0;
    else if (t < tFail) x = CX0 + (END(0) - CX0) * ease.io3(clamp((t - tSweep) / (tFail - tSweep)));   // 第一遍：从行首对到行尾，正好「对不上」
    else if (t < tAgain) x = END(0) + (CX0 - END(0)) * ease.io3(clamp((t - tBack) / 0.4));
    else if (t < tFour - 0.2) { y = RY + 4 + ease.io3(clamp((t - tAgain) / 0.15)) * RH; x = CX0 + (END(1) - CX0) * ease.io3(clamp((t - tAgain - 0.15) / 0.35)); }
    else if (t < tOne) o = 0;
    else { const u = (t - tOne) / SW, k = clamp(Math.floor(u + 1e-6), 0, 7); x = CX0; y = RY + 4 + (k ? k - 1 + ease.io3(clamp((u - k) / 0.4)) : 0) * RH; }
    if (t >= tS4) o = Math.max(0, 1 - (t - tS4) / 0.4);        // 退场也在这里算：这一帧函数每帧都写不透明度，不能再叠一段补间
    cur.style.opacity = o.toFixed(3); cur.style.left = x.toFixed(1) + 'px'; cur.style.top = y.toFixed(1) + 'px';
  });
  // 计数：已试 n / 8（数字单独一格，变化的只有数字）
  const tried = h('div', 'abs', world); px(tried, 600, 384); css(tried, { display: 'flex', alignItems: 'baseline', gap: '10px', font: '500 30px "Sans SC"', color: 'var(--mute)' });
  h('div', '', tried, tr('已试', 'tried')); const triedN = h('div', 'mono', tried, '0'); css(triedN, { color: 'var(--ink)', fontWeight: 700, minWidth: '20px', textAlign: 'right' }); h('div', 'mono', tried, '/ 8');
  show(tried, tOne - 0.1, { d: 0.25 });
  F((t) => { const k = t < tOne ? 0 : clamp(Math.floor((t - tOne - 0.1) / SW + 1e-6) + 1, 0, 8); if (triedN.textContent !== String(k)) triedN.textContent = String(k); });
  // 实测耗时：n 个 a 加一个 b（线性纵轴，取偶数 n）
  const BT = DATA.backtrack.filter((r) => r.n % 2 === 0), mx = BT[BT.length - 1].ms;
  const bx = 900, by = 860, bw = 104, H = 470;
  const fmt = (ms) => (ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms >= 10 ? Math.round(ms) + ' ms' : ms.toFixed(1) + ' ms');
  const head = h('div', 'lab', world, tr('每多一个 a，耗时约 <b class="tk-quant">×2</b>', 'each extra a: time <b class="tk-quant">×2</b>')); px(head, bx, 300); head.style.fontSize = '34px';
  const sub = h('div', 'lab', world, tr(`同样的输入，${hl('a+$')} 只要 ${BT[BT.length - 1].safe_us} 微秒`, `same input, ${hl('a+$')} takes ${BT[BT.length - 1].safe_us} µs`)); px(sub, bx, 350);
  const axl = h('div', 'lab', world, tr('a 的个数　·　Python 3.14 实测', 'number of a’s · measured, Python 3.14')); px(axl, bx, by + 52); axl.style.fontSize = '28px';
  wipe(head, tEach, { dir: 'l', d: 0.4 }); show(axl, tEach, { d: 0.3 }); wipe(sub, tEach + 0.15, { dir: 'l', d: 0.4 });
  const barEls = [];
  BT.forEach((r, k) => {
    const hh = Math.max(4, r.ms / mx * H), x = bx + k * (bw + 30), last = k === BT.length - 1;
    const b = blk(world, '', x, by - hh, bw, hh); b.style.background = last ? 'var(--quant)' : '#4A4C58';
    const n = txt(world, 'mono t-s mute', String(r.n), x + bw / 2 - 16, by + 10);
    const v = h('div', 'abs mono', world, fmt(r.ms)); px(v, x - 10, by - hh - 44, bw + 20); css(v, { textAlign: 'center', fontSize: '28px', color: last ? 'var(--quant)' : 'var(--mute)' });
    const t = Q(tEach + 0.15 + k * Math.max(0.2, (tDbl - tEach) / BT.length), 0.125);
    fromTo(b, t, { height: 0, top: by }, { height: hh, top: by - hh, duration: 0.35, ease: 'power3.out', immediateRender: true });
    show(n, t, { d: 0.2 }); show(v, t + 0.2, { d: 0.2 }); sfx('tick', t, { g: 0.3 + 0.08 * k, p: 0.2 + 0.1 * k });
    barEls.push(b, n, v);
  });
  [pat, inp, inpL, labB, tried, head, sub, axl, ...barEls, ...partEls].forEach((e) => fadeOutAt(e, tS4, 0.4));
  gauge(s.start + 0.05, DATE, null, tr('难缠', 'notorious'));
  gauge(tTry - 0.1, '(a+)+$', 0, tr('回溯', 'backtracking'));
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
  cq.querySelector('.en').style.fontSize = '32px'; cq.querySelector('.zh').style.fontSize = '30px'; cq.querySelector('.by').style.fontSize = '26px';
  wipe(cq, tCf + 0.6, { dir: 'l', d: 0.6 });
  // 时间线：13:42 部署 → 14:09 恢复（UTC），中间满是 502
  const tlx = 192, tly = 800, tlw = 1000;
  const tlLine = blk(world, '', tlx, tly, tlw, 3); tlLine.style.background = '#4A4C58';
  const a1 = txt(world, 'mono t-s mute', '13:42 UTC', tlx - 10, tly + 16), a2 = txt(world, 'mono t-s mute', '14:09', tlx + tlw - 50, tly + 16);
  const errs = []; for (let i = 0; i < 9; i++) { const e = txt(world, 'mono', '502', tlx + 30 + i * 108, tly - 52); css(e, { fontSize: '30px', color: 'var(--bad)', fontWeight: 800 }); errs.push(e); }
  [tlLine, a1, a2].forEach((e) => show(e, t502 - 0.3, { d: 0.3 }));
  const errStep = Math.max(0.07, (tS5 - 0.4 - t502) / errs.length);
  errs.forEach((e, i) => { show(e, Q(t502 + i * errStep, 0.125), { y: 10, d: 0.2 }); sfx('error', Q(t502 + i * errStep, 0.125), { g: 0.25 + 0.03 * i }); });
  // 「27 分钟」：数字与「分钟」各一块；数字在数的时候每帧都变，单独成块
  const min = h('div', 'abs', world); px(min, 1340, 640); css(min, { display: 'flex', alignItems: 'baseline', font: '800 150px "Inter"', color: 'var(--ink)', lineHeight: 1 });
  const minN = h('div', '', min, '0');
  const minU = h('div', 'sans', min, tr('分钟', 'min')); css(minU, { fontSize: '48px', fontWeight: 700, marginLeft: '14px' });
  show(min, t27 - 0.95, { d: 0.25 }); countTo(minN, 0, 27, t27 - 0.4, 0.4); sfx('thud', t27, { g: 0.6 });
  [cfHead, l1, l2, cpuL, cpuB, cpuF, cpuV, cq, tlLine, a1, a2, min, ...errs].forEach((e) => fadeOutAt(e, tS5, 0.4));
  gauge(tCf, '.*(?:.*=.*)', null, 'Cloudflare 2019');

  // ── 5：对策、两种引擎的对照、汤普森 ──
  const fix = card(world, 160, 236, 760, [['k', tr('Cloudflare 的对策之一', 'One of Cloudflare’s fixes')], ['en', 'Switching to either the re2 or Rust regex engine which both have run-time guarantees.'],
    ['zh', tr('改用 re2 或 Rust 的正则引擎：两者都保证运行时间。', '')]]);
  slide(fix, tFix, { x: -60, d: 0.5 }); sfx('pop', tFix, { g: 0.6, p: -0.4 });
  // Rust regex 文档写明的最坏情况：O(m × n)，m 跟正则的长短有关，n 跟文字的长短有关（RS）
  const tBadge = Q(tChg + 0.25);
  const badge = h('div', 'abs', world); px(badge, 160, 640, 760); css(badge, { borderLeft: '6px solid var(--anchor)', paddingLeft: '28px', whiteSpace: 'normal' });
  h('div', 'mono', badge, '<span style="font-size:64px;font-weight:700;color:var(--anchor)">O(m × n)</span>');
  h('div', 'sans', badge, tr('Rust regex 文档：最坏情况也只和「正则长度 × 文字长度」成正比', 'Rust regex docs: worst case proportional to regex size × text size')).style.cssText = 'font-size:30px;color:var(--mute);margin-top:8px';
  wipe(badge, tBadge, { dir: 'l', d: 0.5 }); sfx('pop', tBadge, { g: 0.5, p: -0.4 });
  // 右栏：同一条正则、同一个输入。回溯的引擎把 8 种分法挨个试；不回溯的引擎让所有走法同时走（RC、T1）
  const PX = 1000, BW = 40, BG = 10, BWALL = 8 * BW + 7 * BG;
  const ph = h('div', 'abs', world, `<span class="pat" style="font-size:40px">${hls('(a+)+$')}</span><span class="sans" style="font-size:30px;color:var(--mute)">　对　</span><span class="mono" style="font-size:40px">aaaab</span>`); px(ph, PX, 236);
  const r1 = txt(world, 'lab', tr('<b>回溯</b>：一种一种试', '<b>backtracking</b>: one at a time'), PX, 306);
  const r2 = txt(world, 'lab', tr('<b>不回溯</b>：所有走法同时走', '<b>no backtracking</b>: all ways at once'), PX, 416);
  wipe(ph, tChg, { dir: 'l', d: 0.4 }); sfx('tick', tChg, { g: 0.5, p: 0.4 });
  [r1, r2].forEach((e, i) => wipe(e, tChg + 0.15 + i * 0.12, { dir: 'l', d: 0.35 }));
  const cells = []; for (let i = 0; i < 8; i++) { const b = blk(world, '', PX + i * (BW + BG), 354, BW, 40); css(b, { border: '2px solid #4A4C58', background: 'var(--panel)', boxSizing: 'border-box' }); cells.push(b); }
  const bar2 = blk(world, '', PX, 464, BWALL, 40); css(bar2, { border: '2px solid #4A4C58', background: 'var(--panel)', boxSizing: 'border-box' });
  const fill2 = blk(world, '', PX + 2, 466, BWALL - 4, 36); fill2.style.background = 'var(--anchor)';
  [...cells, bar2].forEach((e) => show(e, tChg + 0.3, { y: 10, d: 0.3 })); sfx('pop', tChg + 0.3, { g: 0.4, p: 0.4 });
  const tSw = Q(tChg + 0.5), SW5 = 0.25;
  cells.forEach((b, i) => { const t = tSw + i * SW5; fromTo(b, t, { backgroundColor: '#14161C', borderColor: '#4A4C58' }, { backgroundColor: '#FF4D4D', borderColor: '#FF4D4D', duration: 0.12, immediateRender: false }); sfx('tick', t, { g: 0.4, p: 0.2 }); });
  const t5 = h('div', 'abs', world); px(t5, PX + BWALL + 30, 354); css(t5, { display: 'flex', alignItems: 'baseline', gap: '10px', font: '500 30px "Sans SC"', color: 'var(--mute)' });
  h('div', '', t5, tr('已试', 'tried')); const t5N = h('div', 'mono', t5, '0'); css(t5N, { color: 'var(--ink)', fontWeight: 700, minWidth: '20px', textAlign: 'right' }); h('div', 'mono', t5, '/ 8');
  show(t5, tChg + 0.4, { d: 0.25 });
  F((t) => { const k = t < tSw ? 0 : clamp(Math.floor((t - tSw) / SW5 + 1e-6) + 1, 0, 8); if (t5N.textContent !== String(k)) t5N.textContent = String(k); });
  // 说到「本来」：不回溯那一行一次走完；说到「不回头」：三个字砸在它旁边
  const tDo = Q(T('f12', '做法')), tOrig = Q(T('f12', '本来')), tFill = Q(tOrig + 0.25);
  fromTo(fill2, tFill, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: true }); to(bar2, tFill, { borderColor: '#A6E35A', duration: 0.12 }); sfx('thud', tFill, { g: 0.5, p: 0.3 });
  const no = txt(world, 'sans', tr('不回头', 'no backtracking'), PX + BWALL + 30, 440); css(no, { font: '900 80px "Sans SC"', color: 'var(--anchor)' });
  slam(no, tNo, { from: 1.25, d: 0.4 }); sfx('chime', tNo, { g: 0.6 });
  const th = card(world, PX, 572, 760, [['k', 'Ken Thompson · CACM · 1968'], ['en', 'The <span class="par">parallel</span> nature of this algorithm makes it <span class="fast">extremely fast</span>.'],
    ['zh', tr('这个算法是<span class="par">并行</span>的，因此极快。', '')]]);
  slide(th, tTh, { x: 60, d: 0.5 }); sfx('thud', tTh, { g: 0.6, p: 0.4 });
  th.querySelector('.en').style.fontSize = '34px';
  th.querySelectorAll('.par').forEach((m) => to(m, tDo, { color: '#A6E35A', duration: 0.3 })); sfx('tick', tDo, { g: 0.5, p: 0.4 });
  th.querySelectorAll('.fast').forEach((m) => to(m, tOrig, { color: '#A6E35A', duration: 0.3 })); sfx('tick', tOrig, { g: 0.5, p: 0.5 });
  gauge(tFix, '(a+)+$', null, tr('不回溯的引擎', 'no backtracking'));
  drift(cam, s, -1);
});
