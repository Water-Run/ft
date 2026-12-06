// 06 事务与并发：一个线程逐条执行 → 慢命令让后面的都等 → 一条命令不会被打断（各加一万次 = 两万）→ 应用自己算就丢一次加一 → MULTI/EXEC 不被插队，但读不到值 → WATCH 被改就放弃、重来 → 出错不回滚
// 主画面是一组泳道：上面是各个客户端，最下面是「主线程」；客户端的命令落进主线程，一条做完才轮到下一条。播放头随旁白推着这个过程走（F23）。
scene('concur', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  const ovTop = overlay(world);   // 压在方块之上的标记：场景建完后挪到 world 的最后（见本文件末尾）
  P.crumb(world, s, '', c0 + 0.1);

  const LX = 380, LW = 1400;
  const LY = { a: 230, b: 350, c: 470, m: 640 };          // 泳道的中线（r6：拉开间距，泳道组占满上下）
  const laneName = (key, s1, color, t) => { const e = P.txt(world, 120, LY[key] - 22, s1, 'lane-name', `color:${color}`); show(e, t, { x: -16, y: 0 }); return e; };
  const laneLine = (key, color, t, w = 2) => { const e = P.box(world, LX, LY[key] - w / 2, LW, w, `background:${color}`); wipe(e, t, { dir: 'l', d: 0.7 }); return e; };
  const tA0 = c0 + 0.2;
  const nA = laneName('a', 'Alice', C.white, tA0), nB = laneName('b', 'Bob', C.sky, tA0 + 0.1), nC = laneName('c', 'Carol', C.violet, tA0 + 0.2);
  const nM = laneName('m', '主线程', C.white, L.cues.e2.start); nM.style.fontSize = '38px';
  const lA = laneLine('a', C.dusk90, tA0), lB = laneLine('b', C.dusk90, tA0 + 0.1), lC = laneLine('c', C.dusk90, tA0 + 0.2);
  const lM = laneLine('m', C.dusk50, T('e2', '一个线程') - 0.3, 4);
  const track = P.box(world, LX, LY.m - 34, LW, 68, `background:${C.dusk};border-radius:8px`); track.dataset.overlapOk = '';
  world.insertBefore(track, world.firstChild); wipe(track, L.cues.e2.start, { dir: 'l', d: 0.7 });
  tl.fromTo(track, { backgroundColor: C.dusk70 }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, T('e2', '一个线程'));
  tl.fromTo(track, { backgroundColor: C.dusk70 }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, T('e3', '逐条执行'));

  // 段落：每段把旁白时间映射到横轴；方块的位置由它的时刻算出，播放头也是
  const SEGS = [];
  const seg = (t0, t1) => { const g = { t0, t1, x: (t) => LX + 30 + clamp((t - t0) / (t1 - t0)) * (LW - 60), els: [] }; SEGS.push(g); return g; };
  const blk = (g, lane, t, label, cls, w = 150, o = {}) => {
    const x = o.x != null ? o.x : g.x(t);
    const e = P.blk(world, cls + ' mono', x, LY[lane] - 33, w, 66, label, (o.fs || 25) + 3);
    if (o.slide) slide(e, t, { y: -30, d: 0.4 }); else show(e, t, { y: 0, s: 1.25, d: 0.3 });
    g.els.push(e); return e;
  };
  const drop = (g, lane, t, x, x2) => { const p = P.line(ov, `M${x} ${LY[lane] + 28} C ${x} ${LY.m - 40}, ${x2} ${LY[lane] + 60}, ${x2} ${LY.m - 30}`, 'mute', { w: 2, arrow: true }); arrowIn(p, t, 0.35); g.els.push(p); return p; };
  const endSeg = (g, t) => g.els.forEach((e, i) => hide(e, t + (i % 6) * 0.02, { y: 0, d: 0.35 }));

  /* A. 一个线程，命令排成一队（e0–e6） */
  const gA = seg(T('e0', '修改年龄') - 0.1, Tend('e1') + 0.6);   // 第一块命令出现时播放头才出现
  const tSet = T('e0', '修改年龄'), tGet = T('e0', 'Bob 正好来读');
  const aSet = blk(gA, 'a', tSet, 'HSET age 43', 'line', 210, { slide: true });
  const bGet = blk(gA, 'b', tGet, 'HGET age', 'sky', 170, { slide: true });
  // 落进主线程：先 HSET，后 HGET（这一次的顺序）
  const tQ = T('e3', '排成一队');
  const mSet = blk(gA, 'm', tQ, 'HSET', 'red', 140, { x: gA.x(tQ) });
  const mGet = blk(gA, 'm', tQ + 0.45, 'HGET', 'sky', 140, { x: gA.x(tQ) + 150 });
  drop(gA, 'a', tQ - 0.35, gA.x(tSet) + 30, gA.x(tQ) + 70);   // 从这一块的左段落下：原先从正中落下，会从 Bob 那一块背后穿过
  drop(gA, 'b', tQ + 0.1, gA.x(tGet) + 85, gA.x(tQ) + 220);
  // 之前或之后：两种排法
  const tOr = T('e1', '之前或之后');
  const alt = P.txt(world, LX + 30, LY.m + 50, 'HGET 排在前面：读到 42　·　排在后面：读到 43', 'nw', `font-size:30px;color:${C.sky}`);
  show(alt, tOr, { x: -12, y: 0 }); gA.els.push(alt);
  to(mGet, T('e1', '之前'), { x: -150, duration: 0.45, ease: 'power2.inOut' }); to(mSet, T('e1', '之前'), { x: 150, duration: 0.45, ease: 'power2.inOut' });
  sfx1('tick', T('e1', '之前'), { g: 0.4, p: -0.2 }); sfx1('tick', T('e1', '之后'), { g: 0.4, p: 0.2 });   // 两块换一次位置
  to(mGet, T('e1', '之后'), { x: 0, duration: 0.45, ease: 'power2.inOut' }); to(mSet, T('e1', '之后'), { x: 0, duration: 0.45, ease: 'power2.inOut' });
  // e6：内存里的值跟着 HSET 变（42 → 43），Bob 的 HGET 读到 43；「也不必保留旧版本」时这一格再亮一下：里面只有这一份
  const memX6 = gA.x(tQ) + 340, tM6 = tOr, tW6 = L.cues.e6.start + 0.65, tR6 = T('e6', '数据'), tP6 = T('e6', '也不必');   // r12：这一格与「排在前面：读到 42」那行同时出现（原来在「之后」后 0.5 秒才出现，42 只停 1.2 秒就变成 43，读不完）
  const memL6 = P.txt(world, memX6, LY.m - 76, '内存里的值', 'nw', `font-size:26px;color:${C.dusk30}`);
  const mem6 = P.blk(world, 'dark mono', memX6, LY.m - 32, 230, 64, 'age = 42', 27); mem6.style.borderColor = C.sky;
  const res6 = P.blk(world, 'dark mono', gA.x(tGet) + 182, LY.b - 33, 124, 66, '→ 43', 28); res6.style.borderColor = C.sky;
  show(memL6, tM6, { y: 8 }); show(mem6, tM6 + 0.1, { y: 0, s: 1.2, d: 0.3 }); gA.els.push(memL6, mem6);
  keyed(mem6).at(tW6, { html: 'age = 43' }); tl.fromTo(mem6, { backgroundColor: C.white }, { backgroundColor: C.dusk, duration: 0.8, immediateRender: false }, tW6); P.litText(tl, [[mem6, C.white]], tW6, C.white, C.dusk, 0.8); sfx1('pop', tW6, { g: 0.3, p: 0.4 });   // HSET 执行完：42 被直接盖成 43
  show(res6, tR6, { y: 0, s: 1.2, d: 0.3 }); tl.fromTo(res6, { backgroundColor: C.white }, { backgroundColor: C.dusk, duration: 0.6, immediateRender: false }, tR6); P.litText(tl, [[res6, C.white]], tR6, C.white, C.dusk, 0.6); sfx1('tick', tR6, { g: 0.35, p: -0.3 }); gA.els.push(res6);   // HGET 排在后面：读到 43
  tl.fromTo(mem6, { backgroundColor: C.sky }, { backgroundColor: C.dusk, duration: 0.7, immediateRender: false }, tP6); P.litText(tl, [[mem6, C.white]], tP6, C.white, C.dusk, 0.7);   // 这一格里只有一份 43
  const tUp = Tend('e6') - 0.55;   // 讲完这一句，泳道组回到原位：下一句要在泳道下面摆秒轴与说明
  [mSet, mGet].forEach((e, i) => tl.fromTo(e, { backgroundColor: C.white }, { backgroundColor: i ? C.sky : C.red, duration: 0.8, immediateRender: false }, L.cues.e6.start + i * 0.3));   // 「逐条执行」：两条命令依次亮一下
  endSeg(gA, Tend('e6') + 0.15);

  /* B. 慢命令：Carol 拖半秒，Bob 等了 0.4 秒（e7–e11） */
  // e7–e8：三个客户端各发几条命令，一条接一条落进主线程排成一队（上面三条泳道不留空）
  const tBig = T('e9', '慢了');
  const tFast = T('e7', '几微秒');
  const tFast0 = L.cues.e7.start - 0.05;
  const fast = P.txt(world, LX + 60, 768, '简单的命令：几微秒一条', 'nw', `font-size:30px;color:${C.dusk10}`);
  const fastBlocks = [], fastLines = [];
  const NQ = 10, QX = (i) => LX + 60 + i * 104;
  for (let i = 0; i < NQ; i++) {
    const lane = ['a', 'b', 'c'][i % 3], col = [C.dusk10, C.sky, C.violet][i % 3], ti = tFast0 + i * 0.5;   // 每 0.5 秒落一块：队排满时 e8「排成一队，也足够快」正好说完（原来 0.36 秒一块，队排满后画面要停 3 秒）
    const e = P.box(world, QX(i), LY[lane] - 24, 56, 48, `background:${col};border-radius:4px`);
    show(e, ti, { y: 0, s: 1.4, d: 0.2 });
    to(e, ti + 0.3, { y: LY.m - LY[lane], duration: 0.35, ease: 'power2.in' });   // 落进主线程
    const ln = P.line(ov, `M${QX(i) + 28} ${LY[lane] + 28} L ${QX(i) + 28} ${LY.m - 30}`, 'mute', { w: 2, arrow: true });
    arrowIn(ln, ti + 0.25, 0.3);
    sfx1('tick', ti + 0.62, { g: 0.3, p: (QX(i) - 960) / 1400 });
    fastBlocks.push(e); fastLines.push(ln);
  }
  show(fast, tFast, { y: 8 });
  // （e9 的慢命令与这一段的收尾见下）
  // 秒轴 0.0–0.6
  const AX = (sec) => LX + 30 + sec / 0.6 * (LW - 60);
  const ticks = [];
  for (let k = 0; k <= 6; k++) { const tk = P.txt(world, AX(k / 10) - 30, LY.m + 70, (k / 10).toFixed(1) + ' 秒', 'axis-tick'); show(tk, tBig - 0.2 + k * 0.04, { y: 6 }); ticks.push(tk); }
  const tCarol = T('e10', 'Carol'), tBob = T('e11', 'Bob'), tGot = T('e11', '拿到结果');
  // e9「只要有一条慢了，后面的都得等」：队里第 5 条换成一条慢命令，越拖越长；后面几条被顶到后面、压暗
  const tSlow = L.cues.e9.start + 0.15, tWait = T('e9', '后面'), tClrB = tCarol - 0.45;
  const slowG = P.box(world, QX(4), LY.m - 24, 56, 48, `background:${C.violet};border-radius:4px`);
  show(slowG, tSlow - 0.1, { y: 0, s: 1.3, d: 0.25 }); to(slowG, tSlow, { width: 56 + 2 * 104, duration: 0.6, ease: 'power2.out' }); sfx1('whoosh', tSlow, { g: 0.3, p: 0.1 });
  [...fastBlocks.slice(5), ...fastLines.slice(5)].forEach((e) => to(e, tSlow, { x: 208, duration: 0.6, ease: 'power2.out' }));
  fastBlocks.slice(5).forEach((e) => to(e, tWait, { opacity: 0.35, duration: 0.35 }));   // 慢命令后面的全都压暗：它们在等
  [fast, slowG].forEach((e, i) => hide(e, tClrB + (i % 4) * 0.02, { y: 0, d: 0.3 }));
  [...fastBlocks, ...fastLines].forEach((e, i) => to(e, tClrB + (i % 6) * 0.02, { autoAlpha: 0, duration: 0.3 }));   // 只淡出，不动位置
  const sleepW = AX(0.5) - AX(0);
  const cBlk = P.blk(world, 'violet mono', AX(0), LY.c - 32, sleepW, 64, 'DEBUG SLEEP 0.5', 29);
  const cMain = P.box(world, AX(0), LY.m - 32, 0, 64, `background:${C.violet};border-radius:8px`);
  const cMainL = P.txt(world, AX(0) + 20, LY.m - 18, '让服务端停半秒', 'nw', `font-size:28px;color:${C.midnight};font-weight:700`);
  wipe(cBlk, tCarol, { dir: 'l', d: 0.5 }); show(cMainL, tCarol + 0.4, { y: 0 });
  sfx1('whoosh', tCarol, { g: 0.35, p: 0.2 });   // Carol 那条慢命令铺开
  // Carol 的命令在主线程上从 0 长到 0.5 秒，Bob 0.1 秒时到达，等到 0.5 秒
  const bDot = P.box(world, AX(0.1) - 9, LY.b - 9, 18, 18, `background:${C.sky};border-radius:50%`);
  const bDash = P.box(world, AX(0.1), LY.b - 2, 0, 0, `border-top:4px dashed ${C.sky}`);
  const bGet2 = P.blk(world, 'sky mono', AX(0.5) + 4, LY.m - 32, 120, 64, 'HGET', 27);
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
  [cBlk, cMainL, bDot, bGet2, ...ticks].forEach((e, i) => hide(e, tEndB + (i % 6) * 0.02, { y: 0, d: 0.35 })); [wait, waitL].forEach((e, i) => hide(e, L.cues.e4.start + 0.75 + i * 0.02, { y: 0, d: 0.35 }));   // 「等了 0.4 秒」是这一段的结论，多留一秒

  /* C. 一条命令不会被打断：两个客户端各加一万次（e4–e5c） */
  const tC = T('e4', '执行到一半') - 0.2;
  keyed(nA).at(tC, { html: '客户端 1' }); keyed(nC).at(tC, { html: '客户端 2' });
  fromTo(nB, tC, { opacity: 1 }, { opacity: 0.25, duration: 0.3 }); fromTo(lB, tC, { opacity: 1 }, { opacity: 0.25, duration: 0.3 });
  const tAt = T('e4', '执行到一半');
  const atom = P.blk(world, 'line mono', LX + 30, LY.m - 32, 360, 64, '', 27);
  const atomFill = P.box(atom, 0, 0, 0, 58, `background:${C.dusk70};border-radius:5px`); atomFill.style.left = '0px';
  const atomL = P.txt(atom, 0, 11, 'HINCRBY … 1', 'mono', `font-size:28px;color:${C.white};width:100%;text-align:center`);
  const waitB = P.blk(world, 'violet mono', LX + 430, LY.m - 32, 200, 64, 'HINCRBY', 27);
  show(atom, tAt - 0.3, { y: 0, s: 1.2, d: 0.3 });
  const tAe = T('e4', '打断') + 0.4;
  fromTo(atomFill, tAt, { width: 0 }, { width: 354, duration: tAe - tAt, ease: 'none' });
  sfx1('tick', tAt, { g: 0.4 }); sfx1('pop', tAe, { g: 0.4 });   // 一条命令走完，另一条才进来
  fromTo(waitB, T('e4', '别的命令') - 0.3, { autoAlpha: 0, x: 300 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power2.out' });
  to(waitB, tAe, { x: -400, duration: 0.4, ease: 'power2.inOut' }); to(atom, tAe, { opacity: 0.3, duration: 0.3 });
  [atom, waitB].forEach((e) => to(e, T('e5', '加一的命令') - 0.5, { opacity: 0, duration: 0.3 }));
  const incrA = P.blk(world, 'line mono', LX + 30, LY.a - 32, 520, 64, 'HINCRBY user:2050 visits 1 ×10000', 24);
  const incrC = P.blk(world, 'violet mono', LX + 30, LY.c - 32, 520, 64, 'HINCRBY user:2050 visits 1 ×10000', 24);
  const tI = L.cues.e5.start + 0.3;   // 句首就把两条命令摆出来（这一句前半段在说「两个客户端同时」）
  slide(incrA, tI, { x: -40 }); slide(incrC, tI + 0.35, { x: -40 });
  sfx1('pop', tI, { g: 0.4, p: -0.3 }); sfx1('pop', tI + 0.35, { g: 0.35, p: -0.3 });
  // 「同时用加一的命令」：两条命令同时轻轻一跳
  const tHop = T('e5', '加一的命令');
  [incrA, incrC].forEach((e) => { tl.fromTo(e, { y: 0 }, { y: -10, duration: 0.16, ease: 'power2.out', immediateRender: false }, tHop); tl.to(e, { y: 0, duration: 0.24, ease: 'power2.inOut' }, tHop + 0.16); });
  sfx1('tick', tHop, { g: 0.3, p: -0.3 });
  // 主线程：两边的加一交错排开，每一条都完整做完
  const r = seeded(7), ticksC = [];
  const tTicks = T('e5b', '同一个计数器');   // 「给同一个计数器」一开口，加一就开始一条条落进主线程，「一万次」时正好落完
  for (let i = 0; i < 40; i++) { const e = P.box(world, LX + 30 + i * 34, LY.m - 22, 26, 44, `background:${r() < 0.5 ? C.white : C.violet};border-radius:3px`); show(e, tTicks + i * 0.03, { y: 0, s: 1.3, d: 0.2 }); ticksC.push(e); }
  const whole = P.txt(world, LX + 30, LY.m + 40, '每一条加一都整条做完，中间不会插进另一条', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(whole, tTicks - 0.1, { y: 8 });
  const per = P.txt(world, LX + 660, 680, `每格 = ${fmt(Math.round(D.conc.sum / 40))} 次加一`, 'nw', `font-size:26px;color:${C.dusk50}`); show(per, tTicks + 0.5, { y: 8 });   // 40 格代表两万次加一
  const sumK = P.txt(world, LX + 30, 802, 'visits =', 'mono', `font-size:40px;color:${C.dusk30}`);   // 这个数就是计数器 visits 的值
  const sum = P.txt(world, LX + 240, 740, '0', 'num', `font-size:120px;color:${C.white};width:420px`);   // 定宽：退淡层按布局盒挖空，数字变长后不会只亮前几位
  const tSum = tTicks + 0.2;
  show(sumK, tSum - 0.2, { y: 10 }); show(sum, tSum - 0.2, { y: 10 }); countTo(sum, 0, D.conc.sum, tSum, Math.max(1.2, T('e5c', '两万') - tSum));
  const ok = P.tag(world, 'dark', LX + 720, 800, '= 10000 + 10000'); show(ok, T('e5c', '两万'), { x: -12, y: 0 });
  sfx1('chime', T('e5c', '两万'), { g: 0.6 });   // 正好两万：这一段演示的结果
  const tEndC = Tend('e5c') + 0.3;
  [incrA, incrC, whole, per, ...ticksC].forEach((e, i) => hide(e, tEndC + (i % 6) * 0.02, { y: 0, d: 0.35 })); [sumK, sum, ok].forEach((e, i) => hide(e, T('e18', '应用自己来算') - 0.5 + i * 0.02, { y: 0, d: 0.35 }));   // 结果（两万 = 10000 + 10000）留到下一句的「由应用自己来算」之前

  /* D. 由应用自己算：先读、加一、再写，两条命令中间被插队（e18–e21） */
  const tD = T('e18', '假设');
  keyed(nA).at(tD - 0.3, { html: 'Alice' }); keyed(nC).at(tD - 0.3, { html: 'Carol' });
  const gD = seg(T('e19', '先读出') - 0.4, Tend('e21') + 0.2);
  const noCmd = P.blk(world, 'mono', LX + 60, LY.a - 32, 420, 64, '<s>HINCRBY</s>　假设没有', 29); noCmd.style.background = C.redDeep; noCmd.style.color = C.white;
  slide(noCmd, T('e18', '没有现成的'), { x: -30, d: 0.4 }); exit(noCmd, T('e19', '读出') - 0.4, { y: -20, d: 0.35 });
  sfx1('tick', T('e18', '没有现成的'), { g: 0.4 });
  const app = P.blk(world, 'dark', LX + 30, 740, 760, 70, '应用里：<span class="mono" style="color:#fff;margin-left:10px">age = HGET … ; HSET age+1</span>', 28); app.style.color = C.dusk10;
  wipe(app, T('e18', '应用自己来算') - 0.1, { dir: 'l', d: 0.5 }); gD.els.push(app);
  const tTwo = T('e19b', '两条命令');
  const twoL = P.txt(world, LX + 30, 826, '一次读、一次写：两条命令', 'nw', `font-size:30px;color:${C.dusk30}`); show(twoL, tTwo, { y: 8 }); gD.els.push(twoL);
  const g19 = [], X19 = (i) => LX + 60 + i * (200 + 30);
  // 内存里的值：这一格跟着每一条写命令变（读的时候不变）
  const memX = X19(4), memL = P.txt(world, memX, LY.m - 76, '内存里的值', 'nw', `font-size:26px;color:${C.dusk30}`);
  const mem = P.blk(world, 'dark mono', memX, LY.m - 32, 230, 64, 'age = 42', 27); mem.style.borderColor = C.sky;
  const setMem = (t, v) => { keyed(mem).at(t, { html: `age = ${v}` }); tl.fromTo(mem, { backgroundColor: C.white }, { backgroundColor: C.dusk, duration: 0.8, immediateRender: false }, t); P.litText(tl, [[mem, C.white]], t, C.white, C.dusk, 0.8); sfx1('pop', t, { g: 0.3, p: 0.4 }); };
  const t19r = T('e19', '读出'), t19p = T('e19', '加一'), t19w = T('e19', '写回去');
  show(memL, t19r - 0.6, { y: 8 }); show(mem, t19r - 0.5, { y: 0, s: 1.2, d: 0.3 }); gD.els.push(memL, mem);
  const r19 = P.blk(world, 'line mono', X19(0), LY.a - 32, 200, 64, 'HGET → 42', 25), r19m = P.blk(world, 'red mono', X19(0), LY.m - 32, 200, 64, 'HGET', 25);
  const p19 = P.blk(world, 'dark mono', X19(1), LY.a - 32, 200, 64, '42 + 1 = 43', 25);
  const w19 = P.blk(world, 'line mono', X19(2), LY.a - 32, 200, 64, 'HSET 43', 25), w19m = P.blk(world, 'red mono', X19(2), LY.m - 32, 200, 64, 'HSET', 25);
  slide(r19, t19r - 0.2, { y: -30, d: 0.4 }); show(r19m, t19r + 0.2, { y: -60, d: 0.35 });
  sfx1('pop', t19r, { g: 0.35, p: -0.3 }); sfx1('tick', t19p, { g: 0.35 }); sfx1('pop', t19w, { g: 0.35, p: -0.3 });   // 读、加一、写
  show(p19, t19p, { y: 0, s: 1.2, d: 0.3 });
  slide(w19, t19w - 0.2, { y: -30, d: 0.4 }); show(w19m, t19w + 0.2, { y: -60, d: 0.35 });
  setMem(t19w + 0.5, 43);   // 写回去：内存里的值变成 43
  // 两条命令中间的空当：别的客户端的命令可能插进来
  const gap19 = P.blk(world, 'ghost mono', X19(1), LY.m - 32, 200, 64, '?', 30); gap19.style.borderColor = C.red; gap19.style.color = C.redSoft; gap19.style.background = 'rgba(138,34,28,.45)';
  show(gap19, T('e19b', '插进'), { y: 0, s: 1.3, d: 0.35 });
  const c19 = P.blk(world, 'violet mono', X19(1), LY.c - 32, 200, 64, 'HSET 43', 25);
  slide(c19, T('e19b', '两条命令'), { x: 60, d: 0.4 });
  to(c19, T('e19b', '别的客户端') - 0.1, { y: LY.m - LY.c, duration: 0.6, ease: 'power2.inOut' });
  sfx1('error', T('e19b', '别的客户端') + 0.4, { g: 0.45 });   // Carol 的命令插进空当
  keyed(gap19).at(T('e19b', '别的客户端') + 0.1, { html: '' });   // 空当被插进来的那条命令占住，「?」随之撤掉
  tl.fromTo(gap19, { backgroundColor: 'rgba(138,34,28,.45)' }, { backgroundColor: 'rgba(255,68,56,1)', duration: 0.3, immediateRender: false }, T('e19b', '别的客户端') + 0.4);
  setMem(T('e19b', '别的客户端') + 0.8, 43);   // Carol 写的也是 43：值没有再变
  const tOut19 = T('e20', '交错') - 0.2;
  [r19, r19m, p19, w19, w19m, gap19, c19].forEach((e, i) => to(e, tOut19 + (i % 3) * 0.03, { opacity: 0, duration: 0.35 }));
  setMem(T('e20', '42'), 42); sfx1('thud', T('e20', '42'), { g: 0.45 });   // 把年龄设回 42：这一格先回到 42，再看两边交错着来
  const tAr = T('e20b', '都读到'), tAw = T('e20b', '都写回');
  // 交错：Alice 读、Carol 读、Alice 写、Carol 写（实验里写定的先后，C04）；各自在应用里把 42 加一成 43
  const evs = [['a', tAr - 0.3, 'HGET → 42', 'line'], ['c', tAr + 0.05, 'HGET → 42', 'violet'], ['a', tAw - 0.2, 'HSET 43', 'line'], ['c', tAw + 0.15, 'HSET 43', 'violet']];
  const ex = 200;
  evs.forEach(([lane, t, lab, cls], i) => {
    const x = X19(i);
    blk(gD, lane, t, lab, cls, ex, { x, fs: 23 });
    const m = blk(gD, 'm', t + 0.15, lab.split(' ')[0], cls === 'line' ? 'red' : 'violet', ex, { x, fs: 23 });
    drop(gD, lane, t + 0.05, x + ex / 2, x + ex / 2);
  });
  blk(gD, 'a', tAr + 0.35, '42 + 1 = 43', 'dark', ex, { x: X19(1), fs: 23 }); blk(gD, 'c', tAr + 0.6, '42 + 1 = 43', 'dark', ex, { x: X19(2), fs: 23 });   // 应用里的加一：两边各自算
  setMem(tAw + 0.25, 43); setMem(tAw + 0.6, 43);   // 两条 HSET 43 先后写进去：值停在 43
  const t43 = T('e21', '只多了一岁');
  tl.to(mem, { backgroundColor: C.red, duration: 0.3 }, t43); P.litText(tl, [[mem, C.white]], t43, C.dusk, C.red, 0.3);
  sfx1('error', t43, { g: 0.6 });   // 加了两次，只多一岁
  const lost = P.txt(world, memX, LY.m + 40, '加了两次', 'nw', `font-size:30px;color:${C.redSoft}`); show(lost, T('e21', '加了两次'), { y: 8 }); gD.els.push(lost);
  const lost2 = P.txt(world, memX, LY.m + 82, '本该是 44', 'nw', `font-size:26px;color:${C.dusk30}`); show(lost2, T('e21', '加了两次'), { y: 8 }); gD.els.push(lost2);   // r12：与「加了两次」同时出现（原来在「只多了一岁」之后才出现，只停 1.6 秒，读不完）
  endSeg(gD, Tend('e21') + 0.2);

  /* E. MULTI / EXEC：打包，执行时不被插队；可读的结果也要等到 EXEC（e22–e24b） */
  const tE = T('e22', 'MULTI');
  const gE = seg(tE - 0.2, Tend('e24b') + 0.2);
  const mq = ['MULTI', 'HGET age', 'HSET age ?', 'EXEC'];
  const mqEls = mq.map((lab, i) => blk(gE, 'a', tE + i * 0.3, lab, i === 0 || i === 3 ? 'red' : 'line', 200, { x: LX + 40 + i * 230, fs: 24 }));
  const queued = [1, 2].map((i) => { const e = P.txt(world, LX + 40 + i * 230, LY.a + 36, 'QUEUED', 'mono', `font-size:28px;color:${C.dusk30}`); show(e, tE + i * 0.3 + 0.2, { y: -6 }); gE.els.push(e); return e; });
  const gl = P.gloss(world, 1300, 744, 480, 'MULTI、EXEC', 'Redis 的事务命令：<br>MULTI 之后的命令先排队，<br>EXEC 时一口气按顺序执行完。', 'MULTI||EXEC');
  show(gl, T('e22', '事务'), { x: -16, y: 0 }); gE.els.push(gl);
  sfx1('tick', tE + 0.5, { g: 0.35 }); sfx1('tick', tE + 0.8, { g: 0.3 });   // QUEUED
  const tRun = T('e22b', '到 EXEC');
  const runBlk = P.blk(world, 'red mono', LX + 40 + 3 * 230, LY.m - 32, 430, 64, 'HGET · HSET', 27);
  show(runBlk, tRun, { y: 0, s: 1.2, d: 0.35 }); gE.els.push(runBlk);
  sfx1('thud', tRun, { g: 0.45 });   // EXEC：整个事务一次执行
  drop(gE, 'a', tRun - 0.2, LX + 40 + 3 * 230 + 100, LX + 40 + 3 * 230 + 100);
  const bW = P.blk(world, 'sky mono', LX + 40 + 3 * 230 + 440, LY.m - 32, 130, 64, 'HGET', 25);
  const bWb = P.blk(world, 'sky mono', LX + 40 + 3 * 230 + 440, LY.b - 32, 130, 64, 'HGET', 25);
  const mqBg = P.box(world, LX + 26, LY.a - 40, 3 * 230 + 238, 80, `background:${C.dusk90};border-radius:10px`); mqBg.dataset.overlapOk = ''; world.insertBefore(mqBg, world.firstChild);
  wipe(mqBg, T('e23', '执行期间') - 0.3, { dir: 'l', d: 0.5 }); gE.els.push(mqBg);
  show(bWb, T('e23', '执行期间') - 0.2, { y: 0, s: 1.2, d: 0.3 });
  fromTo(bW, T('e23', '插进') - 0.2, { autoAlpha: 0, y: LY.b - LY.m }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.inOut' });
  const after = P.txt(world, LX + 40 + 3 * 230 + 440, LY.m + 40, '排在后面', 'nw', `font-size:28px;color:${C.sky}`); show(after, T('e23', '插进') + 0.2, { y: 8 });
  sfx1('pop', T('e23', '插进') + 0.2, { g: 0.4, p: 0.3 });   // Bob 排在后面
  gE.els.push(bW, bWb, after);
  const tQ2 = T('e24', '读年龄的命令');
  fromTo(queued[0], tQ2, { color: C.dusk50 }, { color: C.redSoft, duration: 0.3 });
  tl.fromTo(runBlk, { backgroundColor: C.white }, { backgroundColor: C.red, duration: 0.8, immediateRender: false }, T('e24', 'EXEC'));
  const waitE = P.box(world, LX + 40 + 230, LY.a + 62, 3 * 230 - 30 + 200, 14, `border:3px solid ${C.red};border-top:none;border-radius:0 0 6px 6px`); gE.els.push(waitE);
  wipe(waitE, T('e24', '要等到') - 0.1, { dir: 'l', d: 0.6 });
  tl.to(mqBg, { backgroundColor: C.redDeep, duration: 0.3 }, T('e24', '读年龄'));
  tl.fromTo(mqEls[3], { backgroundColor: C.white }, { backgroundColor: C.red, duration: 0.9, immediateRender: false }, T('e24', '才有结果'));
  tl.fromTo(mqEls[1], { backgroundColor: 'rgba(138,34,28,0)' }, { backgroundColor: 'rgba(138,34,28,1)', duration: 0.3, immediateRender: false }, tQ2);
  tl.to([mqEls[0], mqEls[3]], { opacity: 0.4, duration: 0.3 }, T('e24b', '读不到'));
  tl.fromTo(runBlk, { backgroundColor: C.white }, { backgroundColor: C.red, duration: 0.8, immediateRender: false }, T('e24b', '读不到'));
  tl.fromTo(mqEls[2], { backgroundColor: 'rgba(138,34,28,0)' }, { backgroundColor: 'rgba(138,34,28,1)', duration: 0.3, immediateRender: false }, T('e24b', '算不出') - 0.3);
  const qm = P.txt(world, LX + 40 + 2 * 230 + 150, LY.a - 80, '?', 'num', `font-size:64px;color:${C.redSoft}`); slam(qm, T('e24b', '算不出'), { from: 1.5 }); gE.els.push(qm);
  sfx1('error', T('e24b', '算不出'), { g: 0.4 });
  endSeg(gE, Tend('e24b') + 0.2);

  /* F. WATCH：被别人改过，EXEC 就放弃；重来一遍（e25–e27b） */
  const tF = T('e25', 'WATCH') - 0.2;
  const gF = seg(tF, Tend('e27b') + 0.2);
  const W = 160, X = (i) => LX + 30 + i * (W + 14);
  const wq = [['WATCH', 'red', T('e25', 'WATCH')], ['HGET → 42', 'line', T('e25b', '读出年龄')], ['MULTI', 'red', T('e25b', 'MULTI')], ['HSET 43', 'line', T('e25b', '写回')], ['EXEC', 'red', T('e25c', 'EXEC')]];
  wq.forEach(([lab, cls, t], i) => { const e = blk(gF, 'a', t, lab, cls, W, { x: X(i), fs: 23 }); if (cls === 'line') e.style.background = C.dusk90; if (i < 3) { const m = blk(gF, 'm', t + 0.25, lab.split(' ')[0], cls === 'red' ? 'red' : 'dark', W, { x: X(i), fs: 23 }); drop(gF, 'a', t + 0.1, X(i) + W / 2, X(i) + W / 2); } });
  const glW = P.gloss(world, 1300, 712, 480, 'WATCH', '盯住一个或几个键；<br>EXEC 时只要其中有键<br>被别的客户端改过，<br>整个事务就不执行。', 'WATCH');
  show(glW, T('e25', 'WATCH') + 0.3, { x: -16, y: 0 }); gF.els.push(glW);
  const wKey = P.blk(world, 'dark mono', 1420, LY.a - 32, 340, 64, 'user:2050 · 盯住', 27); wKey.style.borderColor = C.sky; wKey.style.background = C.dusk90;
  slide(wKey, T('e25', '监视'), { x: 30, d: 0.4 }); gF.els.push(wKey);
  sfx1('pop', T('e25', '监视'), { g: 0.45, p: 0.3 });
  tl.fromTo(wKey, { backgroundColor: C.white }, { backgroundColor: C.dusk90, duration: 0.8, immediateRender: false }, T('e25c', '这期间'));
  P.litText(tl, [[wKey, C.white]], T('e25c', '这期间'), C.white, C.dusk90, 0.8);   // 底色与字色同时渐变会经过一段两者都读不出来的中间帧：字色改成跳变
  tl.fromTo(wKey, { backgroundColor: C.dusk90 }, { backgroundColor: C.sky, duration: 0.3, immediateRender: false }, T('e25c', '别人改过'));
  P.litText(tl, [[wKey, C.white]], T('e25c', '别人改过'), C.dusk90, C.sky, 0.3);
  tl.to(wKey, { backgroundColor: C.dusk90, duration: 0.5 }, T('e25c', '放弃执行'));
  P.litText(tl, [[wKey, C.white]], T('e25c', '放弃执行'), C.sky, C.dusk90, 0.5);
  const wqBg = P.box(world, X(0) - 12, LY.a - 40, 5 * (W + 14) + 10, 80, `background:${C.dusk90};border-radius:10px`); wqBg.dataset.overlapOk = ''; world.insertBefore(wqBg, world.firstChild);
  wipe(wqBg, T('e25c', 'EXEC') - 0.2, { dir: 'l', d: 0.5 }); gF.els.push(wqBg);
  const tCs = T('e26', '另一个客户端') - 0.1, tCsD = T('e26', '抢先');   // 「另一个客户端」：它的命令先到；「抢先」：落进主线程，盯住的键变红
  const cs = blk(gF, 'c', tCs, 'HSET 43', 'violet', W, { x: X(3), fs: 23 });
  const csM = blk(gF, 'm', tCsD, 'HSET 43', 'violet', W, { x: X(3), fs: 23 });
  drop(gF, 'c', tCsD - 0.1, X(3) + W / 2, X(3) + W / 2);
  const tVoid = T('e26b', '什么也没有') + 0.2;   // 第一次尝试作废：那一排从这一刻起退淡
  tl.fromTo(wKey, { backgroundColor: C.dusk90 }, { backgroundColor: C.red, duration: 0.3, immediateRender: false }, tCsD + 0.15);
  P.litText(tl, [[wKey, C.white]], tCsD + 0.15, C.dusk90, C.red, 0.3, 'power3.out', C.midnight, tVoid);   // 变红后这一块落进退淡层（这一步的洞在 EXEC 那一列与主线程那一行，不覆盖它）：压暗的红底配白字 2.9:1、深色字 2.7:1 都读不出来——变红期间整块不压暗（深色字 5.2:1），到这一排退淡为止
  sfx1('error', tCsD + 0.15, { g: 0.5 });   // 盯住的键被改过：这次 EXEC 放弃
  tl.fromTo(csM, { backgroundColor: C.white }, { backgroundColor: C.violet, duration: 0.8, immediateRender: false }, T('e26', '43'));
  tl.to(wqBg, { backgroundColor: C.redDeep, duration: 0.3 }, T('e26b', '什么也没有'));
  const nil = blk(gF, 'm', T('e26b', '什么也没有'), '(nil)', 'ghost', W, { x: X(4), fs: 24 });
  // 第一次尝试作废：那一排退淡
  gF.els.filter((e) => e.classList && e.classList.contains('blk') && Math.abs(parseFloat(e.style.top) - (LY.a - 32)) < 2).forEach((e) => to(e, T('e26b', '什么也没有') + 0.2, { opacity: 0.35, duration: 0.4 }));
  nil.style.borderColor = C.red; nil.style.background = C.red; nil.style.color = C.midnight; nil.style.borderStyle = 'solid';
  // 重来一遍：读到 43，写回 44
  const tRe = T('e27', '重来');
  const rq = [['WATCH', 'red'], ['HGET → 43', 'line'], ['MULTI', 'red'], ['HSET 44', 'line'], ['EXEC', 'red']];
  rq.forEach(([lab, cls], i) => blk(gF, 'b', tRe + i * 0.22, lab, cls, W, { x: X(i) + 180 + 5 * 0, fs: 23 }));
  // Bob 的那条泳道在这一段借给 Alice 的第二次尝试
  keyed(nB).at(tRe - 0.2, { html: 'Alice 再来' }); fromTo(nB, tRe - 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.3 }); fromTo(lB, tRe - 0.2, { opacity: 0.25 }, { opacity: 1, duration: 0.3 });
  nB.style.color = C.sky;
  const okM = blk(gF, 'm', T('e27', '写回 44'), 'EXEC 执行', 'red', W, { x: X(4) + 180, fs: 24 });
  const r44 = P.res(world, X(4) + 360, LY.m - 32, 'age = 44', 'red'); slam(r44, T('e27b', '都算上了'), { from: 1.3 }); gF.els.push(r44);
  sfx1('chime', T('e27b', '都算上了'), { g: 0.6 });
  endSeg(gF, L.cues.e27c.start - 0.3);   // 上一段的说明卡与结果在终端刷出之前退干净：终端 0.25 秒后才从左揭开，两者不并存
  // 「Alice 再来」这个泳道名随泳道一起退场，不再换回 Bob

  /* G. 出错不回滚（e27c–e30b） */
  const tG = T('e27c', '保证的是');
  [nA, nB, nC, nM, lA, lB, lC, lM, track].forEach((e, i) => hide(e, L.cues.e27c.start + 0.05 + (i % 4) * 0.03, { y: 0, d: 0.4 }));
  const term = P.term(world, 410, 230, 1100, 420);
  term.el.style.fontSize = '30px';
  wipe(term.el, L.cues.e27c.start + 0.25, { dir: 'l', d: 0.5 });   // 上一段的泳道退场（0.4 秒）之后终端紧接着刷出来（不留半秒空屏，也不压在正在淡出的泳道上）；命令仍从「保证的是」起敲
  term.line('MULTI', tG + 0.1, { type: true, cps: 30, cursorUntil: tG + 0.4 });
  term.line('HSET user:2050 age 43', tG + 0.5, { type: true, cps: 34, cursorUntil: tG + 1.3 });
  term.line('HINCRBY user:2050 name 1', tG + 1.3, { type: true, cps: 34, cursorUntil: T('e28', '出错') - 0.3 });
  term.line('EXEC', T('e28', '出错') - 0.3, { type: true, cps: 30, cursorUntil: T('e28', '出错') });
  term.line('1) (integer) 0', T('e28', '出错'));
  const txB = h('div', 'mk', term.el); txB.dataset.overlapOk = ''; px(txB, 0, 24, 1096, 4 * 45); css(txB, { background: C.dusk90 });
  show(txB, T('e27c', '不被插队') - 0.2, { y: 0, d: 0.3 }); hide(txB, T('e28', '出错') - 0.1, { y: 0, d: 0.3 });
  const err = term.line('2) <span class="r">(error) ERR hash value is not an integer</span>', T('e28', '出错') + 0.1);
  sfx('error', T('e28', '出错') + 0.1, { g: 0.4 });
  const mkE = h('div', 'mk', term.el); mkE.dataset.overlapOk = ''; px(mkE, 0, 24 + 5 * 45, 1096, 45); css(mkE, { background: '#5c2420' });
  const mkOk = h('div', 'mk', term.el); mkOk.dataset.overlapOk = ''; px(mkOk, 0, 24 + 4 * 45, 1096, 45); show(mkOk, T('e28', '并不回滚'), { y: 0, d: 0.2 }); show(mkE, T('e28', '出错') + 0.1, { y: 0, d: 0.12 });
  const mkR = h('div', 'mk', term.el); mkR.dataset.overlapOk = ''; px(mkR, 0, 24 + 7 * 45, 1096, 45); show(mkR, T('e29', '照样生效'), { y: 0, d: 0.12 });
  // 行尾的记号：这一条保证（✓）/ 不保证（✗），画在对应的输出行上
  const mkMark = (ok, row, t, span = 1) => {
    const x = 410 + 1096 - 56, y = Math.round(230 + 24 + row * 45 + (span * 45 - 40) / 2);
    const sq = P.box(world, x, y, 40, 40, `background:${ok ? C.yellow : C.red};border-radius:8px`);
    const ic = ok ? P.line(ovTop, `M${x + 9} ${y + 21} L${x + 17} ${y + 29} L${x + 31} ${y + 12}`, '#091a23', { w: 4.5 })
      : P.line(ovTop, `M${x + 11} ${y + 11} L${x + 29} ${y + 29} M${x + 29} ${y + 11} L${x + 11} ${y + 29}`, '#ffffff', { w: 4.5 });
    slide(sq, t, { x: -20, d: 0.35 }); draw(ic, t + 0.15, 0.25);
    return [sq, ic];
  };
  const marks = [mkMark(1, 0, T('e27c', '不被插队'), 4), mkMark(0, 5, T('e28', '并不回滚')), mkMark(1, 7, T('e29', '照样生效') + 0.1)];
  term.line('HGET user:2050 age', T('e29', '照样生效') - 0.5, { type: true, cps: 34, cursorUntil: T('e29', '照样生效') });
  term.line('"<span class="v">43</span>"', T('e29', '照样生效'));
  const quote = P.txt(world, 410, 700, '“Redis does not support rollbacks of transactions since supporting rollbacks<br>would have a significant impact on the simplicity and performance of Redis.”', 'wrap', `font-size:30px;color:${C.dusk10};font-style:italic;width:max-content;line-height:1.5`);
  const qBy = P.txt(world, 410, 800, '— Redis 文档 · 事务', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(quote, T('e30', '文档'), { y: 12 }); show(qBy, T('e30', '文档') + 0.3, { y: 8 });
  sfx1('tick', T('e30', '文档'), { g: 0.4 });
  to(term.el, T('e30b', '这样快'), { opacity: 0.35, duration: 0.5 }); to(marks.flat(), T('e30b', '这样快'), { opacity: 0.35, duration: 0.5 }); to(quote, Tend('e30b') + 0.3, { opacity: 0.55, duration: 0.6 });
  keyed(quote).at(T('e30b', '简单'), { html: '“Redis does not support rollbacks of transactions since supporting rollbacks<br>would have a significant impact on the <span style="color:#fff;background:rgba(255,68,56,.35);font-style:normal">simplicity and performance</span> of Redis.”' });
  const zh = P.txt(world, 410, 850, '支持回滚，会明显影响 Redis 的简单与性能', 'nw', `font-size:30px;color:${C.dusk10}`); show(zh, T('e30b', '它就'), { y: 8 });
  // G 段：终端先摆在画面正中；文档引文出现时上移，给引文让位
  const gG0 = h('div', 'abs', world); px(gG0, 0, 0);
  [term.el, ...marks.flat()].forEach((e) => { if (e instanceof HTMLElement) gG0.appendChild(e); else { gsap.set(e, { y: 90 }); to(e, T('e30', '文档') - 0.9, { y: 0, duration: 0.7, ease: 'power2.inOut' }); } });
  gsap.set(gG0, { y: 90 }); to(gG0, T('e30', '文档') - 0.9, { y: 0, duration: 0.7, ease: 'power2.inOut' });

  // 播放头：只在 A、D、E、F 四段出现
  // 第 9 稿：播放头改用中性的灰（红色只给正在讲的那一样），细一些，不与命令块抢眼
  const ph = P.box(world, 0, LY.a - 60, 2, LY.m - LY.a + 100, `background:${C.dusk50}`);
  const phHead = P.box(world, -6, LY.a - 70, 14, 10, `background:${C.dusk50}`);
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

  /* A 段（e0–e6）只有泳道：整组先下移摆在画面正中；这一句讲完时回到原位，下一句要在泳道下面摆秒轴与说明 */
  const gA0 = h('div', 'abs', world); px(gA0, 0, 0); world.insertBefore(gA0, ov.nextSibling);
  [phHead, ph, track, lA, lB, lC, lM, nA, nB, nC, nM, ...gA.els].forEach((e) => { if (e instanceof HTMLElement) gA0.appendChild(e); else { gsap.set(e, { y: 100 }); to(e, tUp, { y: 0, duration: 0.7, ease: 'power2.inOut' }); } });
  gsap.set(gA0, { y: 100 }); to(gA0, tUp, { y: 0, duration: 0.7, ease: 'power2.inOut' });

  world.appendChild(ovTop);   // 终端行尾的 ✓ / ✗ 要画在行底色之上

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('e4', '打断', [100, 200, 1720, 440]),
    S('e1', 'Bob', [100, 390, 1720, 100]),
    S('e6', '逐条执行', [100, 280, 1720, 640]),   // r12：这一句是整段的收束，主线程、内存里的值、Bob 读到的 43 都在讲，整组不退淡
    [tUp - 0.4, null],
    S('e18', '应用自己来算', [100, 200, 1720, 440]),
    S('e19', '再写回去', [100, 500, 1720, 200]),
    S('e19b', '插进', [100, 380, 1720, 100]),
    S('e19b', '别的客户端', [100, 500, 1720, 200]),
    S('e22b', '逐条执行', [100, 500, 1720, 140]),
    S('e24', '结果', [100, 190, 1720, 450]),
    S('e25b', '读出年龄', [300, 200, 600, 100]),
    S('e25c', '别人改过', [100, 380, 1720, 100]),
    S('e27', '写回 44', [1100, 290, 720, 100]),
    S('e28', '回滚', [60, 180, 1220, 520]),
    S('e0', '修改年龄', [100, 315, 1720, 70]),
    S('e0', 'Bob 正好来读', [100, 405, 1720, 70]),
    S('e2', '一个线程', [100, 625, 1720, 90]),
    S('e3', '排成一队', [100, 300, 1720, 440]),
    S('e1', '之前或之后', [100, 760, 1720, 90]),
    S('e7', '几微秒', [100, 200, 1720, 480]),
    S('e9', '慢了', [100, 200, 1720, 440]),
    S('e10', 'Carol', [100, 395, 1720, 70]),
    S('e11', 'Bob', [100, 305, 1720, 70]),
    S('e11', '拿到结果', [100, 700, 1720, 200]),
    S('e4', '执行到一半', [100, 525, 1720, 90]),
    S('e5', '加一的命令', [100, 190, 1720, 290]),
    S('e5b', '同一个计数器', [100, 525, 1720, 200]),
    S('e5c', '两万', [360, 670, 1000, 260]),
    S('e18', '假设', [360, 730, 1000, 110]),
    S('e19', '先读出', [100, 215, 1720, 70]),
    S('e19', '加一', [100, 215, 1720, 70]),
    S('e19b', '两条命令', [100, 380, 1720, 320]),
    S('e20', '设回 42', [100, 200, 1720, 500]),
    S('e20b', '都读到', [100, 190, 1720, 330]),
    S('e20b', '都写回', [100, 500, 1720, 200]),
    S('e21', '只多了一岁', [1260, 510, 560, 260]),
    S('e22', 'MULTI', [100, 215, 1720, 70]),
    S('e22', '事务', [1280, 740, 520, 240]),
    S('e22b', '到 EXEC', [880, 190, 620, 110]),
    S('e23', '插进', [1280, 290, 540, 360]),
    S('e24', '读年龄', [560, 190, 760, 140]),
    S('e24b', '算不出', [100, 190, 1720, 450]),
    S('e25', 'WATCH', [100, 215, 1720, 70]),
    S('e25', '监视', [1280, 740, 520, 240]),
    S('e25b', 'MULTI', [100, 200, 1180, 100]),
    S('e25c', '放弃执行', [100, 200, 1720, 440]),
    S('e26', '抢先', [100, 395, 1720, 70]),
    S('e26b', '什么也没有', [100, 525, 1720, 90]),
    S('e27', '重来', [100, 305, 1720, 70]),
    S('e27b', '都算上了', [100, 525, 1720, 90]),
    S('e27c', '保证的是', [400, 334, 1120, 200]),
    S('e28', '出错', [400, 558, 1120, 66]),
    S('e29', '照样生效', [400, 310, 1120, 440]),
    S('e30', '文档', [400, 690, 1200, 170]),
    S('e30b', '它就', [400, 690, 1200, 210]),
  ]);
});
