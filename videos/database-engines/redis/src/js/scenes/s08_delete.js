// 08 删：DEL 从哈希表里摘掉、内存随即释放 → 过期时间：访问时发现就删、定期抽查一批 → 内存设了上限：默认拒绝写入，或淘汰很久没用的键
// 主画面：桶阵与右边的终端（回显取自 out_06_delete.txt，D01–D04）。
scene('delete', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s, { zmax: 1.04 });   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）。r13：这一章的宽高正好都卡在 60px 安全线上（1080p 实测左缘 60.6px），
  // 640×360 抽帧里 JPEG 色度外溢把左缘量成 57；取景略松一点（1.052 → 1.04），内容离左右边约 70px，阈值不变
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  const g = P.board(world, 120, 150, { s: 4, name: '8192 个桶' });   // 669 × 349：右边留出够宽的终端，最长的命令一行排下
  show(g.img, c0 + 0.2, { y: 0 });
  const [bx, by] = g.at(B.alice);
  const aCell = P.box(world, bx - 3, by - 3, 6, 6, `background:${C.red}`); appear(aCell, c0 + 0.2);
  const ring = P.ring(world, bx, by, 10); show(ring, c0 + 0.4, { y: 0, s: 2, d: 0.4 });
  const where = P.tag(world, 'red', bx + 18, by - 50, `user:2050 · ${B.alice} 号桶`); slide(where, T('g1', 'user:2050') + 0.3, { x: -16 }); hide(where, T('g3', '释放'), { y: 0, d: 0.3 });
  const term = P.term(world, 920, 150, 910, 600); term.el.style.fontSize = '25px'; term.el.style.whiteSpace = 'pre-wrap';
  wipe(term.el, c0 + 0.15, { dir: 'l', d: 0.5 });

  /* DEL（g1–g3） */
  const tDel = Math.min(T('g1', 'DEL') - 0.3, L.cues.g1.start + 0.8);   // 章节卡一结束就开始敲，不让终端空着
  term.line('DEL user:2050', tDel, { type: true, cps: 16, cursorUntil: T('g3', '删除') - 0.1 });
  term.line('(integer) <span class="v">1</span>', Tend('g1') + 0.1);
  const tGone = T('g3', '删除');
  to(g.img, T('g1', 'user:2050'), { opacity: 0.35, duration: 0.5 }); to(g.img, T('g3', '释放') + 0.4, { opacity: 1, duration: 0.6 });
  to(aCell, tGone, { opacity: 0, duration: 0.4 }); hide(ring, tGone + 0.2, { y: 0, d: 0.4 }); sfx('pop', tGone, { g: 0.45 });
  // 那一格里的对象与 27 个字节一起消失
  const obj = P.blk(world, 'line mono', 120, 640, 300, 70, 'user:2050', 28);
  const delT = P.tag(world, 'red', 120, 596, 'DEL'); slide(delT, T('g1', 'DEL') + 0.4, { y: -20 }); hide(delT, T('g3', '释放'), { y: 0, d: 0.3 });
  const lp = P.bytes(world, 120, 726, { size: 36, gapIn: 1, gapSeg: 4, labels: false });
  css(lp.el, { width: '760px', whiteSpace: 'normal', lineHeight: '44px' });   // 键的下面折成两行（右边是终端）
  show(obj, c0 + 0.5, { y: 10 });
  tl.fromTo(obj, { backgroundColor: 'rgba(138,34,28,0)' }, { backgroundColor: 'rgba(138,34,28,1)', duration: 0.3, immediateRender: false }, T('g1', 'DEL') + 0.3); appear(lp.el, c0 + 0.55); lp.spans.forEach((sp, i) => show(sp, c0 + 0.6 + i * 0.01, { y: -6, d: 0.25 }));
  const free = T('g3', '释放');
  // 「这个键从哈希表里删除」：要删掉的对象与 27 个字节先整条标红
  lp.spans.forEach((sp, i) => tl.to(sp, { backgroundColor: C.redDeep, duration: 0.25 }, L.cues.g3.start + i * 0.01));
  tl.to(obj, { backgroundColor: C.red, color: C.midnight, duration: 0.25 }, L.cues.g3.start);
  to(obj, free - 0.2, { opacity: 0, scale: 0.6, duration: 0.4 }); lp.spans.forEach((sp, i) => to(sp, free - 0.2 + i * 0.012, { opacity: 0, y: 20, duration: 0.3 }));
  hide(lp.el, free + 0.5, { y: 0, d: 0.2 });
  const freed = P.txt(world, 440, 652, '55 字节还给了内存', 'nw', `font-size:30px;color:${C.dusk10}`); show(freed, free - 0.25, { y: 8 });
  term.line('DBSIZE', tGone + 0.6, { type: true, cps: 30, cursorUntil: tGone + 1.0 });
  term.line('(integer) <span class="v">4095</span>', tGone + 1.0);

  /* 过期（g4–g6） */
  const tEx = T('g4', '过期时间') - 0.3;
  hide(freed, tEx + 0.05, { y: 0, d: 0.3 });   // obj 已经淡到 0，不再收一次（autoAlpha 会在倒放时留下 hidden）
  term.line('EXPIRE user:2050 2', tEx, { type: true, cps: 30, cursorUntil: tEx + 0.8 });
  term.line('(integer) 1　<span class="d">2 秒后到期</span>', tEx + 0.8);
  // 一个带倒计时的键
  const kk = P.blk(world, 'line mono', 120, 640, 300, 70, 'user:2050', 28);
  const clk = P.txt(world, 440, 652, 'TTL 2', 'mono', `font-size:34px;color:${C.yellow}`);
  slide(kk, tEx + 0.2, { x: -20 }); show(clk, tEx + 0.4, { x: -12, y: 0 });
  const tPass = T('g5', '访问到');
  keyed(clk).at(tEx + 1.4, { html: 'TTL 1' }).at(tEx + 2.4, { html: 'TTL 0' }).at(T('g5', '过期'), { html: `<span style="background:${C.red};color:${C.midnight};padding:2px 12px;border-radius:4px">已过期</span>` });
  // 访问时发现过期，立即删掉（惰性删除）
  const visitor = P.tag(world, 'sky', 640, 652, 'EXISTS user:2050');
  slide(visitor, tPass - 0.2, { x: 420, d: 1.0, ease: 'power2.out' });   // 一次访问从终端那边过来，碰到这个键
  term.line('EXISTS user:2050', tPass - 0.2, { type: true, cps: 30, cursorUntil: tPass + 0.5 });
  tl.fromTo(kk, { backgroundColor: 'rgba(255,68,56,0)' }, { backgroundColor: 'rgba(255,68,56,1)', duration: 0.25, immediateRender: false }, T('g5', '过期'));
  P.litText(tl, [[kk, C.white]], T('g5', '过期'), 'rgba(255,68,56,0)', 'rgba(255,68,56,1)', 0.25);   // 底色转红后白字只有 3.4:1：按底色实际走过的颜色换深色字（与同屏的「已过期」标签一致）
  const tDelNow = T('g5', '立即删除');
  to(kk, tDelNow, { opacity: 0, x: -30, duration: 0.4 }); hide(clk, tDelNow, { y: 0, d: 0.3 }); sfx('pop', tDelNow, { g: 0.4 });
  term.line('(integer) <span class="v">0</span>　<span class="d">已过期，访问时删掉</span>', tDelNow);
  const lazyL = P.txt(world, 120, 740, '① 访问时检查', 'nw', `font-size:30px;font-weight:700;color:${C.sky}`); show(lazyL, tDelNow + 0.1, { y: 8 });
  // 定期抽查：一批带过期时间的键里随机挑 20 个
  const tAct = T('g6', '定期抽查');
  hide(visitor, tAct - 0.3, { y: 0, d: 0.3 });
  const r = seeded(11), probe = [];
  for (let round = 0; round < 2; round++) for (let i = 0; i < 20; i++) {         // 两轮抽查：每轮随机挑 20 个
    const b = Math.floor(r() * 8192), [px_, py_] = g.at(b), t0 = tAct + round * 2.0 + i * 0.05;
    const e = P.box(world, px_ - 16, py_ - 16, 32, 32, `border:3px solid ${C.yellow};background:rgba(220,255,30,.45);border-radius:4px`);
    show(e, t0, { y: 0, s: 1.8, d: 0.25 }); hide(e, t0 + 1.4, { y: 0, d: 0.3 }); probe.push(e);
  }
  const actL = P.txt(world, 120, 790, '② 定期抽查：每轮每个库挑 20 个带过期时间的键', 'nw', `font-size:30px;font-weight:700;color:${C.yellow}`);
  show(actL, tAct - 0.2, { y: 8 });

  /* 内存上限（g8b–g10） */
  const tM = L.cues.g8b.start - 0.2;
  hide(lazyL, tM - 0.3, { y: 0, d: 0.3 }); hide(actL, tM + 0.3, { y: 0, d: 0.3 });   // ② 这一行字多，留到内存条出来之后
  const MB = P.box(world, 120, 650, 760, 46, `background:${C.dusk9};border:2px solid ${C.dusk70};border-radius:6px`);
  const fill = P.box(world, 122, 652, 0, 42, `background:${C.dusk30};border-radius:4px`);
  const lim = P.box(world, 120 + 720, 630, 4, 86, `background:${C.red}`);
  const limL = P.txt(world, 120 + 560, 728, 'maxmemory', 'mono', `font-size:30px;color:${C.redSoft}`);
  const memL = P.txt(world, 120, 728, '用掉的内存', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(MB, tM, { y: 10 }); show(memL, tM + 0.1, { y: 8 });
  fromTo(fill, tM + 0.3, { width: 0 }, { width: 590, duration: Math.max(1.4, T('g8b', '用完') - tM - 0.3), ease: 'power1.in' });
  const tLim = T('g9', '上限');
  wipe(lim, tLim, { dir: 't', d: 0.4 }); show(limL, tLim + 0.2, { y: 8 });
  to(fill, tLim + 0.4, { width: 716, background: C.red, duration: 0.8, ease: 'power2.in' });
  term.line('HSET user:2050 name Alice age 42', T('g9', '拒绝写入') - 0.6, { type: true, cps: 40, cursorUntil: T('g9', '拒绝写入') });
  term.line(`<span class="r">${esc(D.oom)}</span>`, T('g9', '拒绝写入')); sfx('error', T('g9', '拒绝写入'), { g: 0.4 });
  // 淘汰很久没用的键：464 个格子暗下去
  const tEv = T('g10', '淘汰');
  term.line('CONFIG SET maxmemory-policy allkeys-lru', tEv - 0.8, { type: true, cps: 50, cursorUntil: tEv });
  term.line(`evicted_keys:<span class="v">${D.evicted}</span>　DBSIZE <span class="v">3633</span>`, tEv + 0.6);
  const ev = [], r2 = seeded(23);
  const evCv = h('canvas', 'abs', world); evCv.width = g.w * 2; evCv.height = g.h * 2; px(evCv, g.x, g.y, g.w, g.h);   // 2 倍画布要按原尺寸显示，否则淘汰的格子会落到桶阵外面
  const ctx = evCv.getContext('2d'); ctx.scale(2, 2); ctx.fillStyle = BOARD.empty;
  const cnt = [...B.counts].map(Number);
  let n = 0;
  while (n < D.evicted) { const b = Math.floor(r2() * 8192); if (cnt[b] > 0) { cnt[b]--; n++; if (cnt[b] === 0) { const [ex, ey, es] = g.rect(b); ctx.fillRect(ex - g.x, ey - g.y, es, es); } } }
  const evImg = freeze(evCv); evImg.className = 'abs'; evImg.dataset.name = '淘汰之后的桶';
  fromTo(evImg, tEv, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: 'power1.inOut' });
  to(fill, tEv + 0.3, { width: 640, background: C.dusk50, duration: 0.8 });
  const evL = P.txt(world, 120, 790, `淘汰了 ${D.evicted} 个很久没用的键`, 'nw', `font-size:30px;font-weight:700;color:${C.white}`);
  show(evL, tEv + 0.7, { y: 8 });
  const dbs = P.txt(world, 760, 776, '4,096', 'num', `font-size:48px;color:${C.white}`);
  show(dbs, tEv + 0.3, { y: 8 }); countTo(dbs, 4096, 3633, tEv + 0.5, 1.8, (v) => 'DBSIZE ' + fmt(Math.round(v)));

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('g3', '这个键', [bx - 200, by - 130, 400, 260]),
    [Tend('g10') + 0.2, [100, 600, 1720, 260]],
    S('g5', '过期', [100, 580, 1100, 180]),
    S('g1', '注销', [bx - 200, by - 130, 400, 260]),
    S('g1', 'DEL', [100, 560, 900, 190]),
    S('g3', '删除', [100, 570, 1400, 170]),
    S('g3', '释放', [bx - 200, by - 130, 400, 260]),
    S('g4', '过期时间', [1060, 240, 760, 170]),
    [T('g4', '过期时间') + 0.8, [100, 610, 820, 120]],
    S('g5', '访问到', [560, 610, 640, 120]),
    S('g5', '立即删除', [100, 710, 720, 80]),
    S('g6', '定期抽查', [100, 130, 960, 480]),
    S('g6', '过期的就删掉', [100, 760, 1060, 80]),
    S('g8b', '内存', [100, 610, 960, 160]),
    S('g9', '上限', [860, 600, 320, 180]),
    S('g9', '拒绝写入', [1060, 380, 760, 220]),
    S('g10', '淘汰', [100, 130, 960, 480]),
    S('g10', '腾出空间', [100, 760, 1240, 90]),
  ]);
});
