// 09 五个问题：一问一行，每一行带上它在前面几章里的那个画面的缩影（桶阵、那一格、2a → 2b、一条主线程、两种文件）。
scene('five', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  P.crumb(world, s, '', c0 + 0.1);
  const QX = 120, AX = 640, Y0 = 200, RH = 140;
  const rows = [
    ['数据怎么放', 'h2', '数据怎么放'],
    ['怎么找', 'h3', '怎么找'],
    ['改和删', 'h4', '改和删'],
    ['怎么并发', 'h5', '怎么并发'],
    ['出错怎么办', 'h7', '出错怎么办'],
  ];
  const tHead = T('h1b', '五个问题');
  rows.forEach(([q, id, w], i) => {
    const y = Y0 + i * RH;
    const line = P.box(world, QX, y + RH - 14, 1680, 2, `background:${C.dusk90}`);
    const band = P.box(world, QX - 20, y + 4, 1720, RH - 22, `background:${C.dusk};border-radius:10px`); band.dataset.overlapOk = '';
    world.insertBefore(band, world.firstChild);
    const nx = rows[i + 1] ? T(rows[i + 1][1], rows[i + 1][2]) - 0.1 : Tend('h7') + 0.4;
    fromTo(band, T(id, w) - 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); to(band, nx, { autoAlpha: 0, duration: 0.4 });
    const qBg = P.box(world, QX - 14, y + 20, 300, 74, `background:${C.dusk90};border-radius:8px`); qBg.dataset.overlapOk = '';
    const qe = P.txt(world, QX, y + 30, q, 'nw', `font-size:44px;font-weight:800`);
    const tIn = c0 + 0.1;   // r13：章节卡擦出的同时第一行就开始进场（原 T('h1', '回头看')，卡退场后有 0.3 秒只剩章目）
    const step = Math.min(0.7, (tHead - tIn) / 5.5);
    wipe(line, tIn + i * step, { dir: 'l', d: 0.6 }); wipe(qBg, tIn + i * step, { dir: 'l', d: 0.4 }); show(qe, tIn + 0.1 + i * step, { x: -16, y: 0, a: 0.6 }); to(qe, tHead + i * 0.1, { opacity: 1, duration: 0.3 });
    // 「一个引擎必须回答的」：五个问题连同底块依次轻跳一下（点到这五问）；底色不动，白字任何一帧都看得清
    const tSweep = T('h1b', '引擎') + i * 0.14;
    [qBg, qe].forEach((e) => { tl.to(e, { y: -10, duration: 0.16, ease: 'power2.out' }, tSweep); tl.to(e, { y: 0, duration: 0.24, ease: 'power2.in' }, tSweep + 0.16); });
    sfx1('tick', tSweep, { g: 0.3, p: -0.4 });
    const t = T(id, w);
    sfx1('pop', t, { g: 0.45, p: -0.4 });   // 讲到哪一问，哪一问瞬间亮红并跳一下（颜色不渐变，中间帧也看得清）
    tl.set(qBg, { backgroundColor: C.red }, t); tl.set(qe, { color: C.midnight }, t);
    tl.fromTo(qBg, { scale: 1.08 }, { scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, t);
    tl.set(qBg, { backgroundColor: C.dusk90 }, t + 2.5); tl.set(qe, { color: C.white }, t + 2.5);
  });
  // 一、桶阵 + 字节
  const t1 = T('h2', '哈希表');
  // 内存板的一角：第 17–32 行、第 64–95 列（两块 16 × 8，共 512 个桶），Alice 那一格（第 3271 号桶）标红
  const g0 = 17 * 128 + 64, cnt = [];
  for (let r = 17; r < 32; r++) for (let c = 64; c < 96; c++) cnt.push(+B.counts[r * 128 + c]);
  const aLocal = (25 - 17) * 32 + (71 - 64);
  const g = P.board(world, AX, Y0 + 8, { s: 5, seam: 3, pad: 7, bw: 2, cols: 32, rows: 16, counts: cnt, name: '内存板的一角', color: (i, k) => (i === aLocal ? C.red : BOARD.shade[Math.min(k, 6)]) });   // 208 × 112
  show(g.img, t1, { y: 0 });
  const [ax9, ay9] = g.at(aLocal);
  const gRing = P.ring(world, ax9, ay9, 9); show(gRing, t1 + 0.2, { y: 0, s: 2, d: 0.35 });
  sfx1('tick', t1, { g: 0.35 });
  const ITEMS = [['name', 140, C.dusk70], ['Alice', 160, C.red], ['age', 120, C.dusk70], ['42', 90, C.red]];
  let ix = AX + g.w + 30;
  const lpEls = ITEMS.map(([t1, w1, bg], k) => { const e = P.blk(world, 'mono', ix, Y0 + 22, w1, 80, t1, 34); e.style.background = bg; e.style.color = bg === C.red ? C.midnight : C.white; ix += w1 + 4; show(e, T('h2', '小的值') - 0.2 + k * 0.15, { y: -12, d: 0.3 }); return e; });
  const lpBg = P.box(world, AX + g.w + 14, Y0 + 8, ix - AX - g.w - 14 + 16, 108, `background:${C.dusk50};border-radius:8px`); lpBg.dataset.overlapOk = ''; lpEls[0].before(lpBg);
  wipe(lpBg, T('h2', '一段字节') - 0.2, { dir: 'l', d: 0.5 });
  // 「紧凑地」：四项依次亮白（白底时字换成深色，退回一半再换回）
  lpEls.forEach((e, k) => { const t = T('h2', '紧凑') + k * 0.12, bg = e.style.background, fg = e.style.color; tl.fromTo(e, { backgroundColor: C.white }, { backgroundColor: bg, duration: 1.0, immediateRender: false }, t); tl.set(e, { color: C.midnight }, t); tl.set(e, { color: fg }, t + 0.5); });
  const lp = P.txt(world, ix + 30, Y0 + 44, '27 字节', 'nw', `font-size:30px;color:${C.dusk10}`);
  show(lp, T('h2', '一段字节') + 0.3, { x: -12, y: 0 });
  // 二、键 → 那一格
  const t2 = T('h3', '用键找');
  const k = P.blk(world, 'line mono', AX, Y0 + RH + 22, 260, 80, 'user:2050', 34);
  const arr = P.txt(world, AX + 300, Y0 + RH + 40, '→ 算一次哈希 →', 'nw', `font-size:34px;color:${C.dusk10}`);
  const b = P.blk(world, 'red mono', AX + 560, Y0 + RH + 22, 240, 80, `${B.alice} 号桶`, 34);
  show(k, t2, { x: -12, y: 0 }); show(arr, t2 + 0.2, { x: -12, y: 0 }); show(b, T('h3', '就到'), { x: -12, y: 0 });
  sfx1('blip', T('h3', '就到'), { g: 0.4 });
  // 三、2a → 2b；删
  const t3 = T('h4', '原地');
  const o1 = P.blk(world, 'dark mono', AX, Y0 + 2 * RH + 22, 110, 80, '2a', 38);
  const o2 = P.blk(world, 'red mono', AX + 196, Y0 + 2 * RH + 22, 110, 80, '2b', 38);
  const oa = P.txt(world, AX + 132, Y0 + 2 * RH + 36, '→', 'nw', `font-size:40px;color:${C.dusk10}`);
  const del = P.blk(world, 'red mono', AX + 380, Y0 + 2 * RH + 22, 320, 80, 'DEL · 释放', 34);
  show(o1, t3, { y: 10 }); show(oa, t3 + 0.15, { y: 0 }); show(o2, t3 + 0.3, { y: 10 }); show(del, T('h4', '删除'), { x: -12, y: 0 });
  sfx1('thud', t3 + 0.3, { g: 0.35 }); sfx1('tick', T('h4', '删除'), { g: 0.4 });
  // 四、一条主线程
  const t4 = T('h5', '一个线程');
  const lane = P.box(world, AX, Y0 + 3 * RH + 60, 880, 6, `background:${C.dusk50}`);
  wipe(lane, t4, { dir: 'l', d: 0.6 });
  sfx1('tick', T('h5', '逐条执行') - 0.3, { g: 0.35 });
  const cols = [C.white, C.sky, C.violet, C.white, C.white, C.sky, C.violet, C.sky, C.white];
  cols.forEach((c, i) => { const e = P.box(world, AX + i * 98, Y0 + 3 * RH + 30, 84, 66, `background:${c};border-radius:5px`); show(e, T('h5', '逐条执行') - 0.3 + i * 0.06, { y: 0, s: 1.3, d: 0.2 }); });
  const mx = P.txt(world, AX + 920, Y0 + 3 * RH + 40, 'MULTI · WATCH', 'mono', `font-size:34px;color:${C.dusk10}`); show(mx, T('h5', '逐条执行') + 0.6, { x: -12, y: 0 });
  // 五、两种文件
  const t5 = T('h7', '快照');
  const f1 = P.blk(world, 'dark mono', AX, Y0 + 4 * RH + 22, 280, 80, 'dump.rdb', 34);
  const f2 = P.blk(world, 'line mono', AX + 320, Y0 + 4 * RH + 22, 280, 80, 'incr.aof', 34); f2.style.background = C.redDeep; f1.style.background = C.dusk90;
  show(f1, t5, { y: 10 }); show(f2, T('h7', '命令日志'), { y: 10 });
  sfx1('tick', t5, { g: 0.35 }); sfx1('tick', T('h7', '命令日志'), { g: 0.35 });

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('h1', '内存', [100, 190, 1720, 710]),
    S('h4', '一个字节', [100, 470, 1720, 140]),   // 整行连同下面的分隔线
    S('h2', '哈希表', [100, 190, 1720, 140]),
    S('h1', '回头看', [100, 190, 1720, 710]),
    S('h1b', '五个问题', [100, 190, 520, 710]),
    S('h2', '数据怎么放', [100, 190, 520, 140]),
    S('h2', '一段字节', [AX + 280, 190, 1000, 130]),
    S('h3', '怎么找', [100, 330, 1720, 130]),
    S('h3', '就到', [AX - 20, 330, 1200, 130]),
    S('h4', '改和删', [100, 470, 520, 140]),
    S('h4', '删除', [AX + 280, 470, 700, 130]),
    S('h4', '释放', [100, 470, 1720, 140]),
    S('h5', '怎么并发', [100, 610, 1720, 130]),
    S('h5', '逐条执行', [AX - 20, 610, 1200, 130]),
    S('h7', '出错怎么办', [100, 750, 1720, 130]),
    S('h7', '命令日志', [AX - 20, 750, 1200, 130]),
    [Tend('h7') + 0.3, [100, 190, 1720, 710]],
  ]);
});
