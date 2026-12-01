// 06 事务与并发：一个线程逐条执行 → 慢命令让后面的都等 → 一条命令不会被打断（各加一万次 = 两万）→ 应用自己算就丢一次加一 → MULTI/EXEC 不被插队，但读不到值 → WATCH 被改就放弃、重来 → 出错不回滚
// 主画面是一组泳道：上面是各个客户端，最下面是「主线程」；客户端的命令落进主线程，一条做完才轮到下一条。播放头随旁白推着这个过程走（F23）。
scene('concur', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  const LX = 380, LW = 1400;
  const LY = { a: 250, b: 340, c: 430, m: 570 };          // 泳道的中线
  const laneName = (key, s1, color, t) => { const e = P.txt(world, 120, LY[key] - 22, s1, 'lane-name', `color:${color}`); show(e, t, { x: -16, y: 0 }); return e; };
  const laneLine = (key, color, t, w = 2) => { const e = P.box(world, LX, LY[key] - w / 2, LW, w, `background:${color}`); wipe(e, t, { dir: 'l', d: 0.7 }); return e; };
  const tA0 = c0 + 0.2;
  const nA = laneName('a', 'Alice', C.white, tA0), nB = laneName('b', 'Bob', C.sky, tA0 + 0.1), nC = laneName('c', 'Carol', C.violet, tA0 + 0.2);
  const nM = laneName('m', '主线程', C.white, T('e2', '一个线程') - 0.3); nM.style.fontSize = '38px';
  const lA = laneLine('a', C.dusk90, tA0), lB = laneLine('b', C.dusk90, tA0 + 0.1), lC = laneLine('c', C.dusk90, tA0 + 0.2);
  const lM = laneLine('m', C.dusk50, T('e2', '一个线程') - 0.3, 4);

  // 段落：每段把旁白时间映射到横轴；方块的位置由它的时刻算出，播放头也是
  const SEGS = [];
  const seg = (t0, t1) => { const g = { t0, t1, x: (t) => LX + 30 + clamp((t - t0) / (t1 - t0)) * (LW - 60), els: [] }; SEGS.push(g); return g; };
  const blk = (g, lane, t, label, cls, w = 150, o = {}) => {
    const x = o.x != null ? o.x : g.x(t);
    const e = P.blk(world, cls + ' mono', x, LY[lane] - 28, w, 56, label, o.fs || 24);
    if (o.slide) slide(e, t, { y: -30, d: 0.4 }); else show(e, t, { y: 0, s: 1.25, d: 0.3 });
    g.els.push(e); return e;
  };
  const drop = (g, lane, t, x, x2) => { const p = P.line(ov, `M${x} ${LY[lane] + 28} C ${x} ${LY.m - 40}, ${x2} ${LY[lane] + 60}, ${x2} ${LY.m - 30}`, 'mute', { w: 2, arrow: true }); arrowIn(p, t, 0.35); g.els.push(p); return p; };
  const endSeg = (g, t) => g.els.forEach((e, i) => hide(e, t + (i % 6) * 0.02, { y: 0, d: 0.35 }));

  /* A. 一个线程，命令排成一队（e0–e6） */
  const gA = seg(T('e0', 'Alice') - 0.3, Tend('e1') + 0.6);
  const tSet = T('e0', '修改年龄'), tGet = T('e0', 'Bob 正好来读');
  const aSet = blk(gA, 'a', tSet, 'HSET age 43', 'line', 210, { slide: true });
  const bGet = blk(gA, 'b', tGet, 'HGET age', 'sky', 170, { slide: true });
  // 落进主线程：先 HSET，后 HGET（这一次的顺序）
  const tQ = T('e3', '排成一队');
  const mSet = blk(gA, 'm', tQ, 'HSET', 'red', 140, { x: gA.x(tQ) });
  const mGet = blk(gA, 'm', tQ + 0.45, 'HGET', 'sky', 140, { x: gA.x(tQ) + 150 });
  drop(gA, 'a', tQ - 0.35, gA.x(tSet) + 105, gA.x(tQ) + 70);
  drop(gA, 'b', tQ + 0.1, gA.x(tGet) + 85, gA.x(tQ) + 220);
  // 之前或之后：两种排法
  const tOr = T('e1', '之前或之后');
  const alt = P.txt(world, LX + 30, LY.m + 50, 'HGET 排在前面：读到 42　·　排在后面：读到 43', 'nw', `font-size:28px;color:${C.sky}`);
  show(alt, tOr, { x: -12, y: 0 }); gA.els.push(alt);
  const tNo = T('e6', '加锁');
  const noLock = P.res(world, LX + 30, 700, '不加锁', 'dark'), noVer = P.res(world, LX + 260, 700, '不留旧版本', 'dark');
  slam(noLock, tNo, { from: 1.3 }); slam(noVer, T('e6', '旧版本'), { from: 1.3 }); sfx('thud', tNo, { g: 0.4 });
  gA.els.push(noLock, noVer);
  endSeg(gA, Tend('e6') + 0.15);

  /* B. 慢命令：Carol 拖半秒，Bob 等了 0.4 秒（e7–e11） */
  const gB0 = Tend('e6') + 0.35;
  const fast = P.txt(world, LX + 30, 700, '简单的命令：几微秒', 'nw', `font-size:30px;color:${C.dusk10}`);
  const fastBlocks = [];
  const tFast = T('e7', '几微秒');
  for (let i = 0; i < 18; i++) { const e = P.box(world, LX + 40 + i * 30, LY.m - 20, 20, 40, `background:${i % 3 === 1 ? C.sky : (i % 3 === 2 ? C.violet : C.dusk10)};border-radius:3px`); show(e, tFast - 0.4 + i * 0.05, { y: 0, s: 1.4, d: 0.2 }); fastBlocks.push(e); }
  show(fast, tFast, { y: 8 });
  // 命令一条接一条从右边流进主线程（位置只由 t 算出）
  F((t) => { const sh = clamp((t - tFast + 0.4) / Math.max(1, tBig - tFast)) * 360; fastBlocks.forEach((e, i) => { e.style.left = (LX + 40 + i * 30 + 360 - sh) + 'px'; }); });
  const tBig = T('e9', '慢了');
  [fast, ...fastBlocks].forEach((e, i) => hide(e, tBig - 0.3 + (i % 6) * 0.02, { y: 0, d: 0.3 }));
  // 秒轴 0.0–0.6
  const AX = (sec) => LX + 30 + sec / 0.6 * (LW - 60);
  const ticks = [];
  for (let k = 0; k <= 6; k++) { const tk = P.txt(world, AX(k / 10) - 30, LY.m + 70, (k / 10).toFixed(1) + ' 秒', 'axis-tick'); show(tk, tBig - 0.2 + k * 0.04, { y: 6 }); ticks.push(tk); }
  const tCarol = T('e10', 'Carol'), tBob = T('e11', 'Bob'), tGot = T('e11', '拿到结果');
  const sleepW = AX(0.5) - AX(0);
  const cBlk = P.blk(world, 'violet mono', AX(0), LY.c - 28, sleepW, 56, 'DEBUG SLEEP 0.5', 26);
  const cMain = P.box(world, AX(0), LY.m - 28, 0, 56, `background:${C.violet};border-radius:8px`);
  const cMainL = P.txt(world, AX(0) + 20, LY.m - 16, '让服务端停半秒', 'nw', `font-size:24px;color:${C.midnight};font-weight:700`);
  wipe(cBlk, tCarol, { dir: 'l', d: 0.5 }); show(cMainL, tCarol + 0.4, { y: 0 });
  // Carol 的命令在主线程上从 0 长到 0.5 秒，Bob 0.1 秒时到达，等到 0.5 秒
  const bDot = P.box(world, AX(0.1) - 9, LY.b - 9, 18, 18, `background:${C.sky};border-radius:50%`);
  const bDash = P.box(world, AX(0.1), LY.b - 1, 0, 3, `background:repeating-linear-gradient(90deg, ${C.sky} 0 10px, transparent 10px 18px)`);
  const bGet2 = P.blk(world, 'sky mono', AX(0.5) + 4, LY.m - 28, 120, 56, 'HGET', 24);
  const wait = P.box(world, AX(0.1), LY.m + 130, AX(0.5) - AX(0.1), 14, `border:3px solid ${C.sky};border-top:none`);
  const waitL = P.txt(world, AX(0.1) + 120, LY.m + 160, `等了 ${D.conc.wait.toFixed(1)} 秒`, 'num', `font-size:44px;color:${C.sky}`);
  F((t) => {
    const k = clamp((t - tCarol) / (tGot - tCarol));
    cMain.style.width = (sleepW * clamp(k / (0.5 / 0.55))) + 'px';
    cMain.style.opacity = t >= tCarol && t < Tend('e11') + 0.5 ? 1 : 0;
    const kb = clamp((t - tBob) / (tGot - tBob));
    bDash.style.width = ((AX(0.5) - AX(0.1)) * kb) + 'px';
    bDash.style.opacity = t >= tBob && t < Tend('e11') + 0.5 ? 1 : 0;
  });
  show(bDot, tBob, { y: 0, s: 2, d: 0.3 }); show(bGet2, tGot, { y: 0, s: 1.3, d: 0.3 }); sfx('blip', tGot, { g: 0.4 });
  wipe(wait, tGot + 0.1, { dir: 'l', d: 0.4 }); slam(waitL, tGot + 0.35, { from: 1.3 });
  const tEndB = Tend('e11') + 0.3;
  [cBlk, cMainL, bDot, bGet2, wait, waitL, ...ticks].forEach((e, i) => hide(e, tEndB + (i % 6) * 0.02, { y: 0, d: 0.35 }));

  /* C. 一条命令不会被打断：两个客户端各加一万次（e4–e5c） */
  const tC = T('e4', '执行到一半') - 0.2;
  keyed(nA).at(tC, { html: '客户端 1' }); keyed(nC).at(tC, { html: '客户端 2' });
  fromTo(nB, tC, { opacity: 1 }, { opacity: 0.25, duration: 0.3 }); fromTo(lB, tC, { opacity: 1 }, { opacity: 0.25, duration: 0.3 });
  const incrA = P.blk(world, 'line mono', LX + 30, LY.a - 28, 520, 56, 'HINCRBY user:2050 visits 1 ×10000', 22);
  const incrC = P.blk(world, 'violet mono', LX + 30, LY.c - 28, 520, 56, 'HINCRBY user:2050 visits 1 ×10000', 22);
  const tI = T('e5', '加一的命令');
  slide(incrA, tI - 0.2, { x: -40 }); slide(incrC, tI, { x: -40 });
  // 主线程：两边的加一交错排开，每一条都完整做完
  const r = seeded(7), ticksC = [];
  for (let i = 0; i < 40; i++) { const e = P.box(world, LX + 30 + i * 34, LY.m - 22, 26, 44, `background:${r() < 0.5 ? C.white : C.violet};border-radius:3px`); show(e, T('e5b', '一万次') - 0.4 + i * 0.03, { y: 0, s: 1.3, d: 0.2 }); ticksC.push(e); }
  const whole = P.txt(world, LX + 30, LY.m + 40, '每一条加一都整条做完，中间不会插进另一条', 'nw', `font-size:26px;color:${C.dusk30}`);
  show(whole, T('e4', '打断'), { y: 8 });
  const sum = P.txt(world, LX + 30, 690, '0', 'num', `font-size:120px;color:${C.white}`);
  const tSum = T('e5b', '一万次');
  show(sum, tSum - 0.2, { y: 10 }); countTo(sum, 0, D.conc.sum, tSum, Math.max(1.2, T('e5c', '两万') - tSum));
  const ok = P.tag(world, 'dark', LX + 640, 740, '= 10000 + 10000'); show(ok, T('e5c', '两万'), { x: -12, y: 0 });
  const tEndC = Tend('e5c') + 0.3;
  [incrA, incrC, whole, sum, ok, ...ticksC].forEach((e, i) => hide(e, tEndC + (i % 6) * 0.02, { y: 0, d: 0.35 }));

  /* D. 由应用自己算：先读、加一、再写，两条命令中间被插队（e18–e21） */
  const tD = T('e18', '假设');
  keyed(nA).at(tD - 0.3, { html: 'Alice' }); keyed(nC).at(tD - 0.3, { html: 'Carol' });
  const gD = seg(T('e19', '先读出') - 0.4, Tend('e21') + 0.2);
  const app = P.txt(world, LX + 30, 690, '应用里：<span class="mono" style="color:#fff">age = HGET … ; HSET age+1</span>', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(app, tD, { y: 8 }); gD.els.push(app);
  const tTwo = T('e19b', '两条命令');
  const twoL = P.txt(world, LX + 30, 740, '一次读、一次写：两条命令', 'nw', `font-size:28px;color:${C.dusk30}`); show(twoL, tTwo, { y: 8 }); gD.els.push(twoL);
  const tAr = T('e20b', '都读到'), tAw = T('e20b', '都写回');
  // 交错：Alice 读、Carol 读、Alice 写、Carol 写（实验里写定的先后，C04）
  const evs = [['a', tAr - 0.3, 'HGET → 42', 'line'], ['c', tAr + 0.05, 'HGET → 42', 'violet'], ['a', tAw - 0.2, 'HSET 43', 'line'], ['c', tAw + 0.15, 'HSET 43', 'violet']];
  const ex = 200;
  evs.forEach(([lane, t, lab, cls], i) => {
    const x = LX + 60 + i * (ex + 30);
    blk(gD, lane, t, lab, cls, ex, { x, fs: 22 });
    const m = blk(gD, 'm', t + 0.15, lab.split(' ')[0], cls === 'line' ? 'red' : 'violet', ex, { x, fs: 22 });
    drop(gD, lane, t + 0.05, x + ex / 2, x + ex / 2);
  });
  const res43 = P.res(world, LX + 60 + 4 * (ex + 30), LY.m - 32, 'age = 43', 'red'); slam(res43, T('e21', '只多了一岁'), { from: 1.3 }); gD.els.push(res43);
  const lost = P.txt(world, LX + 60 + 4 * (ex + 30), LY.m + 40, '加了两次', 'nw', `font-size:28px;color:${C.redSoft}`); show(lost, T('e21', '加了两次'), { y: 8 }); gD.els.push(lost);
  endSeg(gD, Tend('e21') + 0.2);

  /* E. MULTI / EXEC：打包，执行时不被插队；可读的结果也要等到 EXEC（e22–e24b） */
  const tE = T('e22', 'MULTI');
  const gE = seg(tE - 0.2, Tend('e24b') + 0.2);
  const mq = ['MULTI', 'HGET age', 'HSET age ?', 'EXEC'];
  const mqEls = mq.map((lab, i) => blk(gE, 'a', tE + i * 0.3, lab, i === 0 || i === 3 ? 'red' : 'line', 200, { x: LX + 40 + i * 230, fs: 24 }));
  const queued = [1, 2].map((i) => { const e = P.txt(world, LX + 40 + i * 230, LY.a + 36, 'QUEUED', 'mono', `font-size:22px;color:${C.dusk50}`); show(e, tE + i * 0.3 + 0.2, { y: -6 }); gE.els.push(e); return e; });
  const gl = P.gloss(world, 1300, 690, 480, 'MULTI、EXEC', 'Redis 的事务命令：MULTI 之后的命令先排队，EXEC 时一口气按顺序执行完。', 'MULTI||EXEC');
  show(gl, T('e22', '事务'), { x: -16, y: 0 }); gE.els.push(gl);
  const tRun = T('e22b', '到 EXEC');
  const runBlk = P.blk(world, 'red mono', LX + 40 + 3 * 230, LY.m - 28, 430, 56, 'HGET · HSET', 24);
  show(runBlk, tRun, { y: 0, s: 1.2, d: 0.35 }); gE.els.push(runBlk);
  drop(gE, 'a', tRun - 0.2, LX + 40 + 3 * 230 + 100, LX + 40 + 3 * 230 + 100);
  const bW = P.blk(world, 'sky mono', LX + 40 + 3 * 230 + 440, LY.m - 28, 130, 56, 'HGET', 22);
  const bWb = P.blk(world, 'sky mono', LX + 40 + 3 * 230 + 440, LY.b - 28, 130, 56, 'HGET', 22);
  show(bWb, T('e23', '执行期间') - 0.2, { y: 0, s: 1.2, d: 0.3 }); show(bW, T('e23', '插进'), { y: 0, s: 1.2, d: 0.3 });
  const after = P.txt(world, LX + 40 + 3 * 230 + 440, LY.m + 40, '排在后面', 'nw', `font-size:26px;color:${C.sky}`); show(after, T('e23', '插进') + 0.2, { y: 8 });
  gE.els.push(bW, bWb, after);
  const tQ2 = T('e24', '读年龄的命令');
  fromTo(queued[0], tQ2, { color: C.dusk50 }, { color: C.redSoft, duration: 0.3 });
  const qm = P.txt(world, LX + 40 + 2 * 230 + 150, LY.a - 80, '?', 'num', `font-size:64px;color:${C.redSoft}`); slam(qm, T('e24b', '算不出'), { from: 1.5 }); gE.els.push(qm);
  endSeg(gE, Tend('e24b') + 0.2);

  /* F. WATCH：被别人改过，EXEC 就放弃；重来一遍（e25–e27b） */
  const tF = T('e25', 'WATCH') - 0.2;
  const gF = seg(tF, Tend('e27b') + 0.2);
  const W = 160, X = (i) => LX + 30 + i * (W + 14);
  const wq = [['WATCH', 'red', T('e25', 'WATCH')], ['HGET → 42', 'line', T('e25b', '读出年龄')], ['MULTI', 'red', T('e25b', 'MULTI')], ['HSET 43', 'line', T('e25b', '写回')], ['EXEC', 'red', T('e25c', 'EXEC')]];
  wq.forEach(([lab, cls, t], i) => blk(gF, 'a', t, lab, cls, W, { x: X(i), fs: 22 }));
  const glW = P.gloss(world, 1300, 690, 480, 'WATCH', '盯住一个或几个键；EXEC 时只要其中有键被别的客户端改过，整个事务就不执行。', 'WATCH');
  show(glW, T('e25', 'WATCH') + 0.3, { x: -16, y: 0 }); gF.els.push(glW);
  const tCs = T('e26', '抢先');
  const cs = blk(gF, 'c', tCs, 'HSET 43', 'violet', W, { x: X(2) + 40, fs: 22 });
  const csM = blk(gF, 'm', tCs + 0.15, 'HSET 43', 'violet', W, { x: X(2) + 40, fs: 22 });
  drop(gF, 'c', tCs + 0.05, X(2) + 40 + W / 2, X(2) + 40 + W / 2);
  const nil = blk(gF, 'm', T('e26b', '什么也没有'), '(nil)', 'ghost', W, { x: X(4), fs: 24 });
  nil.style.borderColor = C.red; nil.style.color = C.redSoft;
  // 重来一遍：读到 43，写回 44
  const tRe = T('e27', '重来');
  const rq = [['WATCH', 'red'], ['HGET → 43', 'line'], ['MULTI', 'red'], ['HSET 44', 'line'], ['EXEC', 'red']];
  rq.forEach(([lab, cls], i) => blk(gF, 'b', tRe + i * 0.22, lab, cls, W, { x: X(i) + 180 + 5 * 0, fs: 22 }));
  // Bob 的那条泳道在这一段借给 Alice 的第二次尝试
  keyed(nB).at(tRe - 0.2, { html: 'Alice 再来' }); fromTo(nB, tRe - 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.3 }); fromTo(lB, tRe - 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.3 });
  nB.style.color = C.sky;
  const okM = blk(gF, 'm', T('e27', '写回 44'), 'EXEC ✓', 'red', W, { x: X(4) + 180, fs: 24 });
  const r44 = P.res(world, X(4) + 360, LY.m - 32, 'age = 44', 'red'); slam(r44, T('e27b', '都算上了'), { from: 1.3 }); gF.els.push(r44);
  endSeg(gF, Tend('e27b') + 0.2);
  keyed(nB).at(Tend('e27b') + 0.2, { html: 'Bob' });

  /* G. 出错不回滚（e27c–e30b） */
  const tG = T('e27c', '保证的是');
  [nA, nB, nC, nM, lA, lB, lC, lM].forEach((e, i) => hide(e, Tend('e27b') + 0.3 + (i % 4) * 0.03, { y: 0, d: 0.4 }));
  const term = P.term(world, 120, 230, 1100, 420);
  term.el.style.fontSize = '30px';
  wipe(term.el, tG, { dir: 'l', d: 0.5 });
  term.line('MULTI', tG + 0.1, { type: true, cps: 30, cursorUntil: tG + 0.4 });
  term.line('HSET user:2050 age 43', tG + 0.5, { type: true, cps: 34, cursorUntil: tG + 1.3 });
  term.line('HINCRBY user:2050 name 1', tG + 1.3, { type: true, cps: 34, cursorUntil: T('e28', '出错') - 0.3 });
  term.line('EXEC', T('e28', '出错') - 0.3, { type: true, cps: 30, cursorUntil: T('e28', '出错') });
  term.line('1) (integer) 0', T('e28', '出错'));
  const err = term.line('2) <span class="r">(error) ERR hash value is not an integer</span>', T('e28', '出错') + 0.1);
  sfx('error', T('e28', '出错') + 0.1, { g: 0.4 });
  const mkE = h('div', 'mk', term.el); mkE.dataset.overlapOk = ''; px(mkE, 0, 24 + 5 * 45, 1096, 45); css(mkE, { background: '#4a1d1a' }); show(mkE, T('e28', '出错') + 0.1, { y: 0, d: 0.12 });
  const mkR = h('div', 'mk', term.el); mkR.dataset.overlapOk = ''; px(mkR, 0, 24 + 7 * 45, 1096, 45); show(mkR, T('e29', '照样生效'), { y: 0, d: 0.12 });
  term.line('HGET user:2050 age', T('e29', '照样生效') - 0.5, { type: true, cps: 34, cursorUntil: T('e29', '照样生效') });
  term.line('"<span class="v">43</span>"', T('e29', '照样生效'));
  const quote = P.txt(world, 120, 700, '“Redis does not support rollbacks of transactions since supporting rollbacks<br>would have a significant impact on the simplicity and performance of Redis.”', 'wrap', `font-size:28px;color:${C.dusk10};font-style:italic;width:1500px;line-height:1.5`);
  const qBy = P.txt(world, 120, 800, '— Redis 文档 · 事务', 'nw', `font-size:24px;color:${C.dusk50}`);
  show(quote, T('e30', '文档'), { y: 12 }); show(qBy, T('e30', '文档') + 0.3, { y: 8 });
  to(term.el, T('e30b', '简单'), { opacity: 0.35, duration: 0.5 }); to(quote, Tend('e30b') + 0.3, { opacity: 0.55, duration: 0.6 });
  keyed(quote).at(T('e30b', '简单'), { html: '“Redis does not support rollbacks of transactions since supporting rollbacks<br>would have a significant impact on the <span style="color:#fff;background:rgba(255,68,56,.35);font-style:normal">simplicity and performance</span> of Redis.”' });
  const zh = P.txt(world, 120, 850, '支持回滚，会明显影响 Redis 的简单与性能', 'nw', `font-size:28px;color:${C.dusk10}`); show(zh, T('e30b', '它就'), { y: 8 });

  // 播放头：只在 A、D、E、F 四段出现
  const ph = P.box(world, 0, LY.a - 60, 3, LY.m - LY.a + 100, `background:${C.red}`);
  const phHead = P.box(world, -8, LY.a - 72, 19, 14, `background:${C.red}`);
  // 播放头垫在命令块与标签下面：它扫过时不压住正在读的字
  world.insertBefore(ph, world.firstChild); world.insertBefore(phHead, world.firstChild);
  F((t) => {
    const g = SEGS.find((x) => t >= x.t0 - 0.2 && t <= x.t1 + 0.2);
    if (!g) { ph.style.opacity = 0; phHead.style.opacity = 0; return; }
    const a = Math.min(clamp((t - g.t0 + 0.2) / 0.3), clamp((g.t1 + 0.2 - t) / 0.3));
    const x = g.x(t);
    ph.style.left = (x - 1.5) + 'px'; phHead.style.left = (x - 9.5) + 'px';
    ph.style.opacity = a * 0.8; phHead.style.opacity = a;
  });

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('e4', '打断', [100, 200, 1720, 440]),
    S('e1', 'Bob', [100, 290, 1720, 100]),
    S('e6', '逐条执行', [100, 515, 1720, 110]),
    S('e18', '应用自己来算', [100, 200, 1720, 440]),
    S('e19', '再写回去', [100, 500, 1720, 140]),
    S('e19b', '插进', [100, 380, 1720, 100]),
    S('e22b', '逐条执行', [100, 500, 1720, 140]),
    S('e24', '结果', [100, 190, 1720, 450]),
    S('e25b', '读出年龄', [300, 200, 600, 100]),
    S('e25c', '别人改过', [100, 380, 1720, 100]),
    S('e27', '写回 44', [1100, 290, 720, 100]),
    S('e28', '回滚', [60, 180, 1220, 520]),
    S('e0', '修改年龄', [100, 215, 1720, 70]),
    S('e0', 'Bob 正好来读', [100, 305, 1720, 70]),
    S('e2', '一个线程', [100, 525, 1720, 90]),
    S('e3', '排成一队', [100, 200, 1720, 440]),
    S('e1', '之前或之后', [100, 600, 1720, 90]),
    S('e6', '加锁', [360, 680, 760, 110]),
    S('e7', '几微秒', [100, 525, 1720, 90]),
    S('e9', '慢了', [100, 200, 1720, 440]),
    S('e10', 'Carol', [100, 395, 1720, 70]),
    S('e11', 'Bob', [100, 305, 1720, 70]),
    S('e11', '拿到结果', [100, 640, 1720, 200]),
    S('e4', '执行到一半', [100, 525, 1720, 90]),
    S('e5', '加一的命令', [100, 215, 1720, 250]),
    S('e5b', '一万次', [100, 525, 1720, 90]),
    S('e5c', '两万', [360, 670, 900, 190]),
    S('e18', '假设', [360, 670, 1000, 110]),
    S('e19', '先读出', [100, 215, 1720, 70]),
    S('e19b', '两条命令', [100, 380, 1720, 260]),
    S('e20', '设回 42', [100, 200, 1720, 440]),
    S('e20b', '都写回', [100, 525, 1720, 90]),
    S('e21', '只多了一岁', [1260, 510, 560, 170]),
    S('e22', 'MULTI', [100, 215, 1720, 70]),
    S('e22', '事务', [1280, 680, 520, 240]),
    S('e22b', '到 EXEC', [880, 190, 620, 110]),
    S('e23', '插进', [1280, 290, 540, 360]),
    S('e24', '读年龄', [560, 190, 760, 140]),
    S('e24b', '算不出', [100, 190, 1720, 450]),
    S('e25', 'WATCH', [100, 215, 1720, 70]),
    S('e25', '监视', [1280, 680, 520, 240]),
    S('e25b', 'MULTI', [100, 200, 1180, 100]),
    S('e25c', '放弃执行', [100, 200, 1720, 440]),
    S('e26', '抢先', [100, 395, 1720, 70]),
    S('e26b', '什么也没有', [100, 525, 1720, 90]),
    S('e27', '重来', [100, 305, 1720, 70]),
    S('e27b', '都算上了', [100, 525, 1720, 90]),
    S('e27c', '保证的是', [1240, 200, 600, 480]),
    S('e28', '出错', [1240, 400, 600, 280]),
    S('e29', '照样生效', [60, 180, 1220, 520]),
    S('e30', '文档', [100, 680, 1620, 150]),
    S('e30b', '它就', [100, 830, 920, 80]),
  ]);
});
