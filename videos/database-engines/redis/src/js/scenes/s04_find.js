// 04 查：用键直达（算哈希 → 那个桶 → 比对键名 → 读 27 字节）就是开头那五微秒 → 只知道名字：没有索引，4096 个键逐个看，三四毫秒 → 另存一个键
// 主画面：右边的桶阵与左边 Bob 的终端；按键查是一条直线，按名字查是扫过整张表的一道光。
scene('find', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  const ovTop = overlay(world);   // 压在内存板之上的引线：场景建完后挪到 world 的最后（见本文件末尾）
  P.crumb(world, s, '', c0 + 0.1);

  /* Bob 的终端 */
  const who = P.tag(world, 'sky', 120, 130, 'Bob'); who.style.fontSize = '34px'; slide(who, T('c1', 'Bob'), { x: -20 });
  const term = P.term(world, 120, 180, 860, 300);
  term.el.style.borderColor = C.sky;
  wipe(term.el, T('c1', 'Bob') + 0.1, { dir: 'l', d: 0.5 });
  const tCmd = Math.min(T('c1b', 'HGETALL') - 0.3, T('c1', 'Bob') + 0.35);
  term.line('HGETALL user:2050', tCmd, { type: true, cps: 26, cursorUntil: T('c3', '27') });
  const tOut = T('c3', '读出');
  ['1) "name"', '2) "<span class="v">Alice</span>"', '3) "age"', '4) "<span class="v">42</span>"'].forEach((l, i) => term.line(l, tOut + 0.3 + i * 0.06));
  const outBg = h('div', 'mk', term.el); outBg.dataset.overlapOk = ''; term.el.insertBefore(outBg, term.el.firstChild);
  css(outBg, { background: C.dusk90 }); px(outBg, 10, 24 + 48, 836, 4 * 48); wipe(outBg, tOut + 0.2, { dir: 't', d: 0.4 }); hide(outBg, T('c4', '五微秒') + 0.6, { y: 0, d: 0.4 });

  /* 桶阵 */
  const g = P.board(world, 1060, 140, { s: 4, name: '8192 个桶' });   // 669 × 349
  show(g.img, c0 + 0.2, { y: 0 });
  const [bx, by] = g.at(B.alice);
  const cell = P.box(world, bx - 3, by - 3, 6, 6, `background:${C.red}`); appear(cell, c0 + 0.2);
  const want = P.res(world, bx > 1500 ? bx - 330 : bx + 20, by + 24, 'user:2050 · Alice', 'red');
  slide(want, T('c1', '数据'), { y: -16, d: 0.4 }); exit(want, T('c2', '哈希值') - 0.2, { y: -16, d: 0.35 });
  // 请求从 Bob 的终端走到服务端的那一格
  const req = P.txt(world, 0, 0, 'HGETALL', 'mono', `font-size:28px;font-weight:700;background:${C.sky};color:${C.midnight};padding:8px 14px;border-radius:6px`);
  const q0 = T('c1b', 'HGETALL') + 0.2, q1 = Math.max(q0 + 1.2, T('c2', '哈希值') - 0.1);
  // 请求一发出，整张桶阵压暗，只留它要去的那一格：用键找只看这一格（c1b–c3）
  to(g.img, (q0 + q1) / 2 - 0.3, { opacity: 0.4, duration: 0.6 }); to(g.img, Tend('c3') + 0.3, { opacity: 1, duration: 0.6 });   // 请求飞到一半时压暗，落进那一格；读完再亮回来
  F((t) => { const k = clamp((t - q0) / (q1 - q0)); const on = t > q0 && t < q1 + 0.2; req.style.opacity = on ? 1 : 0; if (!on) return; const e = ease.io3(k); req.style.left = (lerp(980, bx, e) - 60) + 'px'; req.style.top = (lerp(330, by, e) - 22 - Math.sin(e * Math.PI) * 80) + 'px'; });

  /* 用键直达：四步 */
  const SX = 120, SY = 540;
  const STEP = [['算哈希值', 'SipHash'], ['除以桶数取余', `余数 ${B.alice}`], [`到 ${B.alice} 号桶`, '只看这一个桶'], ['比对键名', 'user:2050 相同'], ['读出 27 字节', 'listpack']];
  const SW = 300, SG = 330;
  const stepEls = STEP.map(([a, b], i) => {
    const e = P.blk(world, 'dark', SX + i * SG, SY, SW, 150, `<div><div style="font-size:24px;color:${C.dusk30};font-family:Mono;margin-bottom:4px">0${i + 1}</div><div style="font-size:30px">${a}</div><div class="mono" style="font-size:25px;color:${C.dusk10};margin-top:8px;font-weight:500">${b}</div></div>`, 30);
    e.style.whiteSpace = 'normal';
    return e;
  });
  const arrs = [0, 1, 2, 3].map((i) => P.line(ov, `M${SX + i * SG + SW + 2} ${SY + 75} L ${SX + (i + 1) * SG - 2} ${SY + 75}`, 'ink', { w: 2.5, arrow: true }));
  const u1 = T('c2', '哈希值'), u2 = T('c2', '除以桶数'), u3 = T('c2', '那个桶'), u4 = T('c3', '比对键名'), u5 = T('c3', '27');
  [u1, u2, u3, u4, u5].forEach((t, i) => { slide(stepEls[i], t - 0.15, { y: 20 }); to(stepEls[i], t + 0.1, { background: C.redDeep, borderColor: C.red, duration: 0.3 }); if (i) arrowIn(arrs[i - 1], t - 0.25, 0.25); });
  const ring = P.ring(world, bx, by, 9);
  show(ring, u3, { y: 0, s: 2.2, d: 0.4 }); sfx('blip', u3, { g: 0.4 });
  // 从第 03 块的上沿出去，沿终端与步骤行之间的空当走，再伸进桶阵
  const toCell = P.line(ovTop, `M${SX + 2 * SG + SW - 60} ${SY - 2} C ${SX + 2 * SG + SW - 20} ${SY - 35}, ${bx - 120} ${SY - 35}, ${bx - 8} ${by + 8}`, 'red', { w: 2, arrow: true });
  arrowIn(toCell, u3, 0.5);
  // 五微秒：四步合起来
  const t5 = T('c4', '五微秒');
  const brk = P.box(world, SX, SY + 170, 4 * SG + SW, 16, `border:4px solid ${C.red};border-top:none;border-radius:0 0 6px 6px`);
  const us = P.txt(world, SX + 673, SY + 196, `${median(D.hgetallUs)} 微秒`, 'num', `font-size:96px;color:${C.redSoft}`);
  wipe(brk, t5 - 0.3, { dir: 'l', d: 0.5 }); slam(us, t5, { from: 1.3 }); sfx('thud', t5, { g: 0.45 });
  // 这五微秒走过的四步：四块依次轻跳一下（不改底色：亮红底上的白字看不清）
  const w0 = t5 + 0.2;
  stepEls.forEach((e, i) => { to(e, w0 + i * 0.4, { y: -12, duration: 0.16, ease: 'power2.out' }); to(e, w0 + i * 0.4 + 0.16, { y: 0, duration: 0.24, ease: 'power2.inOut' }); sfx('tick', w0 + i * 0.4, { g: 0.35 }); });

  /* 只知道名字：没有索引，只能一个个看 */
  const tN = T('c5', '她叫 Alice'), tX = L.cues.c5.start - 0.35;   // r12：步骤行在 c4 讲完就收（原来等到「她叫 Alice」前才收，c4 句末到 c5 之间有近 3 秒不动）
  [...stepEls, brk, us].forEach((e, i) => exit(e, tX + (i % 5) * 0.03, { y: 20, d: 0.35 })); arrs.forEach((e) => hide(e, tX, { y: 0, d: 0.3 })); hide(toCell, tX, { y: 0, d: 0.3 }); hide(ring, tX, { y: 0, d: 0.3 });
  const q = P.blk(world, 'sky mono', SX, SY, 420, 90, 'name = "Alice"', 32);
  slide(q, tN - 0.2, { x: -30 });
  const noIdx = P.blk(world, 'ghost', SX + 470, SY, 430, 90, '按名字的索引', 30);   // 虚线框：这样东西不存在（不写「：没有」）
  noIdx.style.borderColor = C.red; noIdx.style.color = C.white;
  show(noIdx, T('c6', '没有索引'), { x: -12, y: 0 }); sfx('error', T('c6', '没有索引'), { g: 0.3 });
  // 拿名字去问哈希表：线伸过去，碰了壁
  // 线从名字那一块的上沿出去，沿终端与步骤行之间的空当走到右侧，再从终端与桶阵之间伸上去碰壁（原先的走法从终端底下穿过，被终端盖住约四成）
  const probe = P.line(ov, `M${SX + 380} ${SY - 2} C ${SX + 440} ${SY - 40}, 800 ${SY - 35}, 970 ${SY - 35} C 1030 ${SY - 35}, 1045 450, 1048 345`, 'sky', { w: 2.5 });
  probe.setAttribute('stroke-dasharray', '10 8'); arrowIn(probe, T('c5', '没有这么快'), 0.6);
  const xx = P.txt(world, 1030, 300, '×', 'num', `font-size:64px;color:${C.redSoft}`); xx.dataset.overlapOk = ''; slam(xx, T('c6', '只能用键'), { from: 1.6 });
  // 哈希表只认键：把键名贴在那一格旁边，一根箭头指过去（不写「哈希表只认键：user:2050 → 那一格」）
  const keyOnly = P.txt(world, 1150, 560, 'user:2050', 'mono', `font-size:28px;font-weight:600;background:${C.sky};color:${C.midnight};padding:6px 14px;border-radius:6px`);
  const keyArr = P.line(ovTop, `M1240 556 C 1240 470, 1400 420, ${bx - 5} ${by + 7}`, 'sky', { w: 2.5, arrow: true });
  show(keyOnly, T('c6', '用键查找'), { y: 8 }); arrowIn(keyArr, T('c6', '用键查找') + 0.2, 0.5);
  // 扫：一道光从第 0 号桶扫到第 8191 号，计数 0 → 4096
  // r12：扫描从「4096」一词起（原来从「逐个取出」起，c6 句末到扫描开始之间有 2.95 秒不动，卡在 3 秒线上）
  const tScan = T('c7', '4096') - 0.2, tScanEnd = Tend('c7') + 0.2;
  const sweep = P.box(world, 0, 0, 8, 8, `background:${C.sky}`);
  const sweepRow = P.box(world, g.inner.x - 3, 0, g.inner.w + 6, 0, `background:rgba(128,219,255,.30)`);   // 正在扫的那一排
  const seen = P.box(world, g.inner.x - 3, g.inner.y - 3, g.inner.w + 6, 0, `background:rgba(128,219,255,.13)`);   // 已经扫过的部分（与内存板同宽，不是一块压在板上的深色矩形）
  const cnt = P.txt(world, SX, SY + 140, '0', 'num', `font-size:64px;color:${C.sky}`);
  const cntL = P.txt(world, SX + 230, SY + 166, '/ 4,096 个键已比对名字', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(cnt, tScan, { y: 10 }); show(cntL, tScan, { y: 10 });
  // 计数跟着光走：countTo 自带 out5 缓动，数字会跑到光前面（光扫过两成时已数到六成），这里按同一进度线性数
  F((t) => { const v = fmt(Math.round(4096 * clamp((t - tScan) / (tScanEnd - tScan)))); if (cnt.textContent !== v) cnt.textContent = v; });
  F((t) => {
    const k = clamp((t - tScan) / (tScanEnd - tScan));
    const on = t >= tScan && t < tScanEnd + 0.4;
    const idx = Math.floor(k * 8191), [x, y, sz] = g.rect(idx);
    sweep.style.opacity = on && k < 1 ? 1 : 0; sweepRow.style.opacity = on && k < 1 ? 1 : 0;
    sweep.style.left = (x - 2) + 'px'; sweep.style.top = (y - 2) + 'px';
    sweepRow.style.top = (y - 2) + 'px'; sweepRow.style.height = (sz + 4) + 'px';
    seen.style.height = (t < tScan ? 0 : (y + sz + 2 - (g.inner.y - 3))) + 'px';
    seen.style.opacity = t >= tScan ? clamp(1 - (t - tScanEnd - 0.4) / 0.6) : 0;   // 扫完之后淡回内存板本来的样子
  });
  // 找到 Alice：扫到她那一格时亮一下
  const tHit = tScan + (B.alice / 8191) * (tScanEnd - tScan);
  const hit = P.ring(world, bx, by, 9, C.sky); show(hit, tHit, { y: 0, s: 2.2, d: 0.35 }); sfx('blip', tHit, { g: 0.35 });
  // 比较：五微秒对三四毫秒
  const tCmp = T('c8', '三四毫秒') - 0.3;
  const CX = 120, CW = 1400, CY = 800;
  const sMax = Math.max(...D.scanUs), sMed = median(D.scanUs);
  const kBar = P.box(world, CX + 260, CY, Math.max(3, CW * median(D.hgetallUs) / sMax), 46, `background:${C.red}`);
  const kL = P.txt(world, CX, CY + 4, '用键', 'nw', `font-size:32px;font-weight:700;color:${C.redSoft}`);
  const kV = P.txt(world, CX + 290, CY + 4, `${median(D.hgetallUs)} 微秒`, 'nw', `font-size:30px;font-weight:700`);
  const nBar = P.box(world, CX + 260, CY + 70, CW * sMed / sMax, 46, `background:${C.sky}`);
  const nL = P.txt(world, CX, CY + 74, '扫名字', 'nw', `font-size:32px;font-weight:700;color:${C.sky}`);
  const nV = P.txt(world, CX + 270 + CW * sMed / sMax - 360, CY + 128, `${D.scanUs.map(fmt).join('、')} 微秒（3 次）`, 'nw', `font-size:30px;color:${C.dusk10}`);
  [q, noIdx, keyOnly, cnt, cntL, xx].forEach((e) => hide(e, tCmp - 0.3, { y: 0, d: 0.3 })); [probe, keyArr].forEach((e) => hide(e, tCmp - 0.3, { y: 0, d: 0.3 }));
  show(kL, tCmp, { x: -12, y: 0 }); wipe(kBar, tCmp + 0.1, { dir: 'l', d: 0.2 }); show(kV, tCmp + 0.2, { x: -12, y: 0 });
  show(nL, tCmp + 0.4, { x: -12, y: 0 }); wipe(nBar, tCmp + 0.5, { dir: 'l', d: 1.2, ease: 'power1.inOut' }); show(nV, tCmp + 1.4, { y: 8 });

  /* 另存一个键：名字 → 编号（c10）；按名字查 = 先拿到编号，再按编号查（c10b） */
  const tIx = T('c10', '另存一个键') - 0.3;
  [kBar, kL, kV, nBar, nL, nV, hit].forEach((e, i) => exit(e, tIx - 0.5 + (i % 5) * 0.03, { y: -16, d: 0.35 }));
  const R1 = SY + 10, R2 = SY + 150, RH = 84;   // 两行：写入时多写一个键 / 按名字查
  const r1L = P.txt(world, SX, R1 + 24, '写入时', 'nw', `font-size:30px;color:${C.dusk30}`);
  const ik = P.blk(world, 'line mono', SX + 130, R1, 330, RH, 'name:Alice', 34);
  const ia = P.line(ov, `M${SX + 470} ${R1 + 42} L ${SX + 530} ${R1 + 42}`, 'ink', { w: 3, arrow: true });
  const iv = P.blk(world, 'dark mono', SX + 540, R1, 200, RH, '2050', 40);
  const ex = P.txt(world, SX + 770, R1 + 24, '应用多写一个键：名字对应用户编号', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(r1L, tIx, { x: -12, y: 0 }); slide(ik, tIx, { x: -30 }); show(ex, tIx + 0.4, { y: 8 });
  arrowIn(ia, T('c10', '名字对应') - 0.3, 0.35); slide(iv, T('c10', '名字对应'), { x: -20 });
  const tId = T('c10', '用户编号');   // r12：旁白说到「用户编号」时这一对（名字、编号）一起亮一下（原来滑入之后到 c10b 之间有 3 秒不动）
  // 只亮编号那一格时整帧变化量正好卡在 −48 dB 线上（区间渲染里量得出、全片渲染里量不出），所以名字那一格也一起亮
  tl.fromTo(iv, { backgroundColor: C.white }, { backgroundColor: C.dusk, duration: 0.8, immediateRender: false }, tId); P.litText(tl, [[iv, C.white]], tId, C.white, C.dusk, 0.8);
  tl.fromTo(ik, { backgroundColor: C.white }, { backgroundColor: 'rgba(255,255,255,0)', duration: 0.8, immediateRender: false }, tId); P.litText(tl, [[ik, C.white]], tId, C.white, 'rgba(255,255,255,0)', 0.8);
  sfx1('pop', tId, { g: 0.3, p: 0.2 });
  // r13：整行一起亮——行尾的说明文字也跟着从白退回灰。两块底色带透明度、字色跳变又落在两个取样点之间，扫描的签名里看不出这一下高亮，
  // 于是从 iv 落定（约 339.3 秒）到「按名字查」进场（341.6 秒）被判成 3.0 秒静止；文字颜色在签名里，亮一下就断开了这段
  tl.fromTo(ex, { color: C.white }, { color: C.dusk30, duration: 0.8, immediateRender: false }, tId);
  // 按名字查：Alice → name:Alice → 2050 → user:2050 → 那一格
  const tA = T('c10b', '先拿到'), tB = T('c10b', '再按编号');
  const r2L = P.txt(world, SX, R2 + 24, '按名字查', 'nw', `font-size:30px;color:${C.dusk30}`);
  const qn = P.blk(world, 'sky mono', SX + 130, R2, 200, RH, 'Alice', 34);
  const a1 = P.line(ov, `M${SX + 340} ${R2 + 42} L ${SX + 400} ${R2 + 42}`, 'ink', { w: 3, arrow: true });
  const k1 = P.blk(world, 'line mono', SX + 410, R2, 330, RH, 'name:Alice', 34);
  const a2 = P.line(ov, `M${SX + 750} ${R2 + 42} L ${SX + 810} ${R2 + 42}`, 'ink', { w: 3, arrow: true });
  const v1 = P.blk(world, 'dark mono', SX + 820, R2, 200, RH, '2050', 40);
  const a3 = P.line(ov, `M${SX + 1030} ${R2 + 42} L ${SX + 1090} ${R2 + 42}`, 'ink', { w: 3, arrow: true });
  const k2 = P.blk(world, 'red mono', SX + 1100, R2, 330, RH, 'user:2050', 34);
  const ib = P.line(ovTop, `M${SX + 1265} ${R2 - 2} C ${SX + 1265} ${SY - 40}, ${bx - 40} ${SY - 40}, ${bx - 8} ${by + 8}`, 'red', { w: 2.5, arrow: true });
  const s1 = P.txt(world, SX + 410, R2 + RH + 12, '① 先拿到编号', 'nw', `font-size:26px;color:${C.dusk30}`);
  const s2 = P.txt(world, SX + 1100, R2 + RH + 12, '② 再按编号查', 'nw', `font-size:26px;color:${C.dusk30}`);
  show(r2L, tA - 0.4, { x: -12, y: 0 }); slide(qn, tA - 0.3, { x: -30 });
  arrowIn(a1, tA - 0.1, 0.25); slide(k1, tA, { x: -20 }); arrowIn(a2, tA + 0.3, 0.25); slide(v1, tA + 0.4, { x: -20 }); show(s1, tA + 0.5, { y: 8 });
  arrowIn(a3, tB - 0.25, 0.25); slide(k2, tB - 0.1, { x: -20 }); show(s2, tB + 0.1, { y: 8 }); arrowIn(ib, tB + 0.3, 0.6);
  const ring2 = P.ring(world, bx, by, 9); show(ring2, tB + 0.8, { y: 0, s: 2, d: 0.4 }); sfx('blip', tB + 0.8, { g: 0.4 });

  /* r13：有序集合与跳表（c11–c14b）。按键找、按名字查之后：要按分数从高到低取前几名，得换一种值 */
  const Z = D.zset, t11 = L.cues.c11.start, t11b = L.cues.c11b.start, t12 = L.cues.c12.start, t13 = L.cues.c13.start, t13b = L.cues.c13b.start, t14 = L.cues.c14.start, t14b = L.cues.c14b.start;
  // c11「这张哈希表只会按键找」：c10b 的两行收场；按键查到的那一格还亮着，拿「按分数取前 3 名」去问则碰壁（与 c5–c6 同一画法）
  // r13：两行分开收场——上一行在 c10b 说完就收（给「按分数取前 3 名」让出位置），下一行晚 0.3 秒收（「② 再按编号查」原来只稳定 2.3 秒，补回 F04 下限 2.5 秒）
  const zX1 = t11 - 1.0, zX2 = t11 - 0.15;
  [r1L, ik, ia, iv, ex].forEach((e, i) => exit(e, zX1 + i * 0.02, { y: 16, d: 0.35 }));
  [r2L, qn, a1, k1, a2, v1, a3, k2, s1, s2].forEach((e, i) => exit(e, zX2 + (i % 5) * 0.02, { y: 16, d: 0.35 }));
  hide(ib, zX2, { y: 0, d: 0.3 });
  const q2 = P.blk(world, 'sky', SX, SY, 460, 90, '按分数取前 3 名', 32);
  slide(q2, t11 - 0.6, { x: -30 });   // r13：提前 0.5 秒（上一行已收），稳定 3.0 秒，达 F04 下限 2.9 秒
  const probe2 = P.line(ov, `M${SX + 380} ${SY - 2} C ${SX + 440} ${SY - 40}, 800 ${SY - 35}, 970 ${SY - 35} C 1030 ${SY - 35}, 1045 450, 1048 345`, 'sky', { w: 2.5 });
  probe2.setAttribute('stroke-dasharray', '10 8'); arrowIn(probe2, t11 + 0.35, 0.6);
  const xx2 = P.txt(world, 1030, 300, '×', 'num', `font-size:64px;color:${C.redSoft}`); xx2.dataset.overlapOk = ''; slam(xx2, t11 + 0.85, { from: 1.6 }); sfx('error', t11 + 0.85, { g: 0.3 });
  // c11b：换一种值。碰壁的一组收场，敲下真正的命令，三行结果
  const zH = t11b - 0.15;
  [q2, probe2, xx2, ring2].forEach((e) => hide(e, zH, { y: 0, d: 0.3 }));
  const zCmd = `ZREVRANGE ${Z.key} 0 2 WITHSCORES`;
  const cmd = P.blk(world, 'dark mono', SX, SY, 740, 90, '<span></span>', 28);
  cmd.style.justifyContent = 'flex-start'; cmd.style.paddingLeft = '32px';
  slide(cmd, t11b - 0.05, { x: -24, d: 0.4 });
  const tTyped = typeText(cmd.firstChild, zCmd, t11b + 0.2, 26, { cursorUntil: t12 - 0.3, sfxGain: 0.5 });
  const RX = 900, RY = [544, 592, 640];
  const pairBox = Z.top.map((_, i) => P.box(world, RX - 12, RY[i] - 2, 232, 44, `background:${C.dusk90};border:2px solid ${C.sky};border-radius:6px`));   // r13：加亮边——「成对」是这一句的要点，原来暮蓝底色压在午夜蓝上几乎看不出
  const rows = Z.top.map(([m, sc], i) => { const e = P.txt(world, RX, RY[i], `<span>${m}</span><span style="display:inline-block;width:${172 - m.length * 18}px"></span><span style="color:${C.yellow}">${sc}</span>`, 'mono', 'font-size:30px;line-height:40px'); e.style.zIndex = 1; show(e, tTyped + 0.15 + i * 0.15, { y: 0, d: 0.25 }); return e; });
  sfx1('blip', tTyped + 0.15, { g: 0.3, p: 0.2 });
  // r13（预演后补）：c11b 末到 c12 开头在像素上 3.0 秒不动——只有注解卡和两枚小标签在动，量不出变化。按「对象自己分步变化」补三步，不动镜头：
  to(term.el, T('c11b', '换'), { opacity: 0.4, duration: 0.6 });   // ① 「需要换一种值」：终端里那个哈希值（name / age）退到后面
  const zGloss = P.gloss(world, 1420, 540, 380, '有序集合', 'Redis 里的一种值：成员不重复，每个成员带一个分数，按分数排好序。', '有序集合');
  show(zGloss, T('c11b', '有序集合') - 0.2, { x: -16, y: 0 });
  // c12「把成员和分数成对存着，按分数排好」：每一对圈成一块；分数从高到低
  const hdM = P.txt(world, RX, 504, '成员', 'nw', `font-size:26px;color:${C.dusk30}`); show(hdM, T('c12', '成员') - 0.2, { y: 8 });
  const hdS = P.txt(world, RX + 172, 504, '分数', 'nw', `font-size:26px;color:${C.dusk30}`); show(hdS, T('c12', '分数') - 0.2, { y: 8 });
  pairBox.forEach((e, i) => { show(e, T('c12', '成对') - 0.25 + i * 0.1, { y: 0, d: 0.3 }); sfx1('tick', T('c12', '成对') - 0.2 + i * 0.1, { g: 0.3 }); });
  const sArr = P.line(ov, `M${RX + 250} ${RY[0] + 6} L ${RX + 250} ${RY[2] + 34}`, 'ink', { w: 2.5, arrow: true }); arrowIn(sArr, T('c12', '按分数') - 0.85, 0.5);   // r13：箭头与标签提前到「成对」圈完就出（「从高到低」原来只稳定 1.6 秒，需 2.3 秒）
  const sLab = P.txt(world, RX + 266, RY[1] + 4, '从高到低', 'nw', `font-size:26px;color:${C.dusk30}`); show(sLab, T('c12', '按分数') - 0.7, { x: -10, y: 0 });
  // c13「元素少的时候，是一段紧凑的字节」：同样三个成员放进小集合 top3，是 43 个字节
  const z13 = t13 - 0.25;
  [cmd, hdM, hdS, sLab, zGloss, ...pairBox, ...rows].forEach((e) => hide(e, z13, { y: 0, d: 0.3 })); hide(sArr, z13, { y: 0, d: 0.3 });
  const BX = 120, BY = 566;
  const lp3 = P.bytes(world, BX, BY, { bytes: Z.top3.hex.match(/../g), parts: Z.top3.parts, size: 35, labels: false, colors: [C.dusk90, C.dusk90, C.dusk, C.redDeep, C.dusk, C.redDeep, C.dusk, C.redDeep, C.dusk90] });
  appear(lp3.el, t13 + 0.35);   // 容器与字节格一起入场（容器不隐藏会被 look.js / overlap.js 当成可见文字）
  const lpT = P.txt(world, BX, 512, `top3：3 个成员，${Z.top3.bytes} 字节`, 'nw', `font-size:30px;color:${C.dusk30}`); show(lpT, t13 + 0.1, { y: 8 });
  const segOf = (i) => Z.top3.parts.findIndex((p) => i >= p.from && i < p.from + p.len);
  lp3.spans.forEach((sp, i) => { const k = segOf(i), p = Z.top3.parts[k]; show(sp, t13 + 0.45 + k * 0.14 + (i - p.from) * 0.012, { y: 0, d: 0.2 }); });
  const lbM = P.txt(world, BX + lp3.segX[2], BY + 54, '成员', 'nw', `font-size:26px;color:${C.dusk30}`); show(lbM, t13 + 0.45 + 2 * 0.14 + 0.25, { y: 6 });
  const lbS = P.txt(world, BX + lp3.segX[3], BY + 54, '分数', 'nw', `font-size:26px;color:${C.dusk30}`); show(lbS, t13 + 0.45 + 3 * 0.14 + 0.25, { y: 6 });
  sfx1('blip', t13 + 0.45, { g: 0.3, p: -0.2 });
  // c13b「元素多的时候，是一张哈希表加一棵 B+ 树」：终端让位；字节条里的三个成员升进哈希表；下面画出 B+ 树
  const z13b = t13b + 0.2;   // r13：晚 0.5 秒——「top3：3 个成员，43 字节」多停 0.5 秒（达 F04 下限 3.3 秒），哈希表面板也正好落在「是一张哈希表」上
  [term.el, who, lpT, lp3.el, lbM, lbS].forEach((e) => hide(e, z13b, { y: 0, d: 0.3 }));
  to(g.img, z13b + 0.2, { opacity: 0.4, duration: 0.6 }); to(cell, z13b + 0.2, { opacity: 0.4, duration: 0.6 });   // 键空间的桶阵退到后面：现在讲的是这个值自己的结构
  const HX = 148, HY = 244, HP = 50;
  const hP = P.panel(world, 120, 180, 640, 290, `哈希表：成员 → 分数（${fmt(Z.card)} 个成员）`);
  show(hP, z13b + 0.2, { y: 0, d: 0.4 });
  const hRows = [...Z.top3.order, ['user:2050', Z.alice]].map(([m, sc], i) => P.txt(world, HX, HY + i * HP, `<span>${m}</span><span style="color:${C.dusk30}"> → </span><span style="color:${C.yellow}">${sc}</span>`, 'mono', 'font-size:30px;line-height:40px'));
  hRows.forEach((e, i) => {
    if (i < 3) { const dx = BX + lp3.segX[2 + 2 * i] - HX, dy = BY - (HY + i * HP); tl.fromTo(e, { autoAlpha: 0, x: dx, y: dy }, { autoAlpha: 1, x: 0, y: 0, duration: 0.8, ease: 'power3.inOut', immediateRender: true }, z13b + 0.15 + i * 0.1); }
    else show(e, z13b + 0.6, { y: 12, d: 0.4 });
  });
  sfx1('whoosh', z13b + 0.2, { g: 0.3 });
  const btTag = P.tag(world, 'dark', 120, 514, Z.key); show(btTag, z13b + 0.7, { y: 8 });
  const btL = P.txt(world, 374, 520, 'B+ 树（示意）', 'nw', `font-size:30px;font-weight:700;color:${C.dusk10}`); show(btL, z13b + 0.8, { x: -12, y: 0 });
  const nd = (x, y, w, hh, cells, fs = 28) => P.blk(world, 'dark mono', x, y, w, hh, cells.map((c) => `<span style="flex:1;text-align:center">${c}</span>`).join(`<span style="color:${C.dusk30}">│</span>`), fs);
  const btRoot = nd(840, 570, 240, 54, ['41', '80']);
  const btIn = [nd(420, 660, 240, 54, ['27', '41']), nd(1260, 660, 240, 54, ['55', '80'])];
  const LX = [150, 560, 970, 1380];
  const btLeaves = ['18 … 27', '28 … 41', '42 … 55', '56 … 80'].map((s, i) => nd(LX[i], 770, 330, 64, [s]));
  const btE = [P.line(ov, 'M960 624 L540 660', 'mute', { w: 2.5 }), P.line(ov, 'M960 624 L1380 660', 'mute', { w: 2.5 }), P.line(ov, 'M540 714 L315 770', 'mute', { w: 2.5 }), P.line(ov, 'M540 714 L725 770', 'mute', { w: 2.5 }), P.line(ov, 'M1380 714 L1135 770', 'mute', { w: 2.5 }), P.line(ov, 'M1380 714 L1545 770', 'mute', { w: 2.5 })];
  const btLk = [0, 1, 2].flatMap((i) => [P.line(ov, `M${LX[i] + 334} 798 L${LX[i + 1] - 4} 798`, 'sky', { w: 2, arrow: true }), P.line(ov, `M${LX[i + 1] - 4} 806 L${LX[i] + 334} 806`, 'sky', { w: 2, arrow: true })]);
  // r13：整棵树提前 0.45 秒画（原来叶子只稳定 1.6–1.8 秒，需 1.9 秒；提前后整棵树在「加一棵 B+ 树」时已经画完）
  show(btRoot, t13b + 0.65, { y: -10, d: 0.4 }); sfx1('tick', t13b + 0.65, { g: 0.3 });
  btE.slice(0, 2).forEach((e, i) => arrowIn(e, t13b + 0.95 + i * 0.08, 0.3));
  btIn.forEach((e, i) => { show(e, t13b + 1.1 + i * 0.1, { y: -10, d: 0.4 }); sfx1('tick', t13b + 1.1 + i * 0.1, { g: 0.3 }); });
  [2, 3, 4, 5].forEach((k, i) => arrowIn(btE[k], t13b + 1.45 + i * 0.08, 0.3));
  btLeaves.forEach((e, i) => { show(e, t13b + 1.65 + i * 0.1, { y: -10, d: 0.4 }); sfx1('tick', t13b + 1.65 + i * 0.1, { g: 0.3 }); });
  btLk.forEach((e, i) => arrowIn(e, t13b + 2.25 + Math.floor(i / 2) * 0.12, 0.3));
  // c14「传统上这里是跳表：分层的链表」：同一处换成跳表；哈希表不变（传统编码也是哈希表 + 跳表）
  const z14 = t14 - 0.3;
  [btL, btRoot, ...btIn, ...btLeaves, ...btE, ...btLk].forEach((e) => hide(e, z14, { y: 0, d: 0.3 }));
  const slL = P.txt(world, 374, 520, '跳表（示意）', 'nw', `font-size:30px;font-weight:700;color:${C.dusk10}`); show(slL, z14 + 0.3, { x: -12, y: 0 });
  const SLX = 150, SLY = 800, SLW = 120, SLH = 50, LVH = 56;
  const slSc = [18, 27, 35, 42, 55, 68, 80], slLv = [1, 3, 2, 4, 1, 2, 1];   // 层数是示意：每升一层的概率是 1/4（Z06）
  const slN = slSc.map((sc, i) => P.blk(world, 'dark mono', SLX + i * 165, SLY, SLW, SLH, String(sc), 28));
  const slUp = [];
  slLv.forEach((lv, i) => { for (let k = 1; k < lv; k++) slUp.push({ k, e: P.box(world, SLX + i * 165, SLY - k * LVH, SLW, SLH, `background:${C.dusk90};border:2px solid ${C.dusk70};border-radius:8px`) }); });
  const slA = [];
  for (let k = 0; k < 4; k++) { const idx = slLv.map((lv, i) => (lv > k ? i : -1)).filter((i) => i >= 0); for (let j = 0; j + 1 < idx.length; j++) { const a = idx[j], b = idx[j + 1], y = SLY - k * LVH + SLH / 2; slA.push({ k, e: P.line(ov, `M${SLX + a * 165 + SLW + 3} ${y} L${SLX + b * 165 - 3} ${y}`, 'sky', { w: 2.5, arrow: true }) }); } }
  slN.forEach((e, i) => show(e, t14 + 0.1 + i * 0.07, { y: 10, d: 0.35 }));
  sfx1('tick', t14 + 0.1, { g: 0.3 });
  slA.filter((a) => a.k === 0).forEach((a, i) => arrowIn(a.e, t14 + 0.7 + i * 0.06, 0.25));
  const tLv = T('c14', '分层') - 0.3;
  [1, 2, 3].forEach((k) => { slUp.filter((u) => u.k === k).forEach((u) => show(u.e, tLv + (k - 1) * 0.35, { y: 10, d: 0.3 })); slA.filter((a) => a.k === k).forEach((a) => arrowIn(a.e, tLv + (k - 1) * 0.35 + 0.15, 0.3)); sfx1('tick', tLv + (k - 1) * 0.35, { g: 0.3 }); });
  const slG = P.gloss(world, 1420, 516, 380, '跳表', '一种有序结构：在有序链表上叠几层，<br>每高一层节点越少；查找从最高层往下走。', '跳表');
  show(slG, T('c14', '跳表') - 0.2, { x: -16, y: 0 });
  // c14b「8.12 里，它只在并集、交集、差集运算时临时用一下」：哈希表让位给三条命令；跳表标上「临时用」；结果存成 listpack 或 btree
  const z14b = t14b - 0.3;
  [hP, ...hRows].forEach((e) => hide(e, z14b, { y: 0, d: 0.3 }));
  const CMDS = [['ZUNIONSTORE', '并集'], ['ZINTERSTORE', '交集'], ['ZDIFFSTORE', '差集']];
  const cBlk = CMDS.map(([c, zh], i) => { const e = P.blk(world, 'dark mono', 120, 190 + i * 76, 560, 62, `<span style="width:320px;text-align:left">${c}</span><span style="font-weight:500;color:${C.dusk30}">${zh}</span>`, 28); slide(e, t14b + 0.15 + i * 0.12, { x: -24, d: 0.4 }); return e; });
  CMDS.forEach(([, zh], i) => { const t = T('c14b', zh); to(cBlk[i], t - 0.15, { borderColor: C.sky, backgroundColor: C.dusk, duration: 0.25 }); to(cBlk[i], t + 0.8, { borderColor: C.dusk90, backgroundColor: C.dusk90, duration: 0.4 }); sfx1('pop', t - 0.1, { g: 0.3, p: -0.2 }); });
  const tmp = P.tag(world, 'red', 580, 514, '临时用'); slam(tmp, T('c14b', '临时') - 0.2, { from: 1.4 }); sfx1('pop', T('c14b', '临时') - 0.2, { g: 0.3 });
  const res = P.txt(world, 120, 440, `运算结果存成 <span style="color:${C.yellow}">listpack</span> 或 <span style="color:${C.yellow}">btree</span>；这张哈希表里没有 skiplist`, 'nw', `font-size:28px;color:${C.dusk30}`); show(res, t14b + 0.75, { y: 8 });   // r13：在「它只在」处就摆出结论（原来等「临时用」之后才出，只稳定 2.5 秒，需 5.1 秒）
  [...slN, ...slUp.map((u) => u.e), ...slA.map((a) => a.e)].forEach((e) => to(e, Tend('c14b') - 0.1, { opacity: 0.4, duration: 0.8 }));   // 临时结构：讲完就退到后面

  world.appendChild(ovTop);   // 这些引线要画在内存板之上

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    [T('c1b', 'HGETALL') + 2.4, [bx - 180, by - 120, 360, 240]],
    S('c4', '用在', [100, 500, 1660, 330]),
    S('c6', '只能用键', [1040, 500, 800, 110]),
    [Tend('c10b') + 0.2, [100, 530, 1460, 310]],
    S('c1', 'Bob', [40, 100, 1000, 470]),
    [T('c1b', 'HGETALL') + 0.8, [880, 100, 1000, 560]],
    S('c2', '哈希值', [100, 520, 340, 190]),
    S('c2', '除以桶数', [420, 520, 340, 190]),
    S('c2', '那个桶', [740, 200, 1010, 530]),
    S('c3', '比对键名', [1060, 520, 340, 190]),
    S('c3', '读出', [100, 160, 900, 340]),
    S('c3', '27', [1400, 520, 360, 190]),
    S('c4', '五微秒', [100, 520, 1660, 300]),
    S('c5', '她叫', [100, 520, 940, 120]),
    S('c5', '没有这么快', [480, 270, 640, 340]),
    S('c6', '没有索引', [560, 510, 480, 130]),
    // r12：桶阵与扫描同时亮起（原来等到「逐个取出」，扫描的头一秒多被压在暗处）
    S('c7', '4096', [1040, 120, 800, 420]),
    S('c7', '比对名字', [100, 660, 820, 110]),
    S('c8', '三四毫秒', [100, 690, 1720, 260]),
    S('c8', '几百倍', [980, 690, 420, 110]),
    S('c10', '另存', [100, 530, 1200, 130]),
    S('c10', '名字对应', [100, 530, 1200, 130]),
    S('c10b', '先拿到', [100, 670, 1060, 160]),
    S('c10b', '再按编号', [1100, 670, 480, 160]),
    // r13：有序集合与跳表（c11–c14b）。c13b 起桶阵自己退到后面（见上），这里不再挖洞
    [t11 - 0.2, [100, 280, 1700, 330]],
    [t11b + 0.1, [100, 500, 1200, 200]],
    [T('c12', '把成员') - 0.2, [860, 480, 1000, 230]],   // r13：② 「把成员和分数」讲的是三行结果，命令块退到后面（注解卡与三行结果、箭头留亮）
    [T('c12', '成对') - 0.2, [100, 490, 1200, 210]],
    [t13 + 0.2, [100, 490, 1700, 140]],
    // c13b 起不再退淡：这一层若留到本章结束，会把 c13 之后才出现的 B+ 树、跳表、三条命令都压暗，还留下按 c13 时刻算的洞（r13 渲染前查出）
    [z13b + 0.2, null],
  ]);
});
