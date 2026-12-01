// 09 五个问题：一问一行，每一行带上它在前面几章里的那个画面的缩影（桶阵、那一格、2a → 2b、一条主线程、两种文件）。
scene('five', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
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
    const qe = P.txt(world, QX, y + 30, q, 'nw', `font-size:44px;font-weight:800`);
    const step = Math.min(0.7, (tHead - T('h1', '回头看')) / 5.5);
    wipe(line, T('h1', '回头看') + i * step, { dir: 'l', d: 0.6 }); show(qe, T('h1', '回头看') + 0.1 + i * step, { x: -16, y: 0, a: 0.6 }); to(qe, tHead + i * 0.1, { opacity: 1, duration: 0.3 });
    const t = T(id, w);
    fromTo(qe, t, { color: C.white }, { color: C.redSoft, duration: 0.3 });
    to(qe, t + 2.2, { color: C.white, duration: 0.6 });
  });
  // 一、桶阵 + 字节
  const t1 = T('h2', '哈希表');
  const g = P.grid(world, AX, Y0 + 6, 1, 1, { name: '桶阵缩略' });
  show(g.img, t1, { y: 0 });
  const lp = P.txt(world, AX + 300, Y0 + 36, '27 字节：<span style="color:#fff">name · Alice · age · 42</span>，一项挨着一项', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(lp, T('h2', '一段字节') - 0.3, { x: -12, y: 0 });
  // 二、键 → 那一格
  const t2 = T('h3', '用键找');
  const k = P.blk(world, 'line mono', AX, Y0 + RH + 30, 260, 64, 'user:2050', 28);
  const arr = P.txt(world, AX + 280, Y0 + RH + 36, '→ 算一次哈希 →', 'nw', `font-size:30px;color:${C.dusk30}`);
  const b = P.blk(world, 'red mono', AX + 560, Y0 + RH + 30, 240, 64, `${B.alice} 号桶`, 28);
  show(k, t2, { x: -12, y: 0 }); show(arr, t2 + 0.2, { x: -12, y: 0 }); show(b, T('h3', '就到'), { x: -12, y: 0 });
  // 三、2a → 2b；删
  const t3 = T('h4', '原地');
  const o1 = P.blk(world, 'dark mono', AX, Y0 + 2 * RH + 30, 90, 64, '2a', 30);
  const o2 = P.blk(world, 'red mono', AX + 150, Y0 + 2 * RH + 30, 90, 64, '2b', 30);
  const oa = P.txt(world, AX + 100, Y0 + 2 * RH + 40, '→', 'nw', `font-size:34px;color:${C.dusk30}`);
  const del = P.blk(world, 'ghost mono', AX + 320, Y0 + 2 * RH + 30, 300, 64, 'DEL · 释放', 28);
  show(o1, t3, { y: 10 }); show(oa, t3 + 0.15, { y: 0 }); show(o2, t3 + 0.3, { y: 10 }); show(del, T('h4', '删除'), { x: -12, y: 0 });
  // 四、一条主线程
  const t4 = T('h5', '一个线程');
  const lane = P.box(world, AX, Y0 + 3 * RH + 62, 820, 4, `background:${C.dusk50}`);
  wipe(lane, t4, { dir: 'l', d: 0.6 });
  const cols = [C.white, C.sky, C.violet, C.white, C.white, C.sky, C.violet, C.sky, C.white];
  cols.forEach((c, i) => { const e = P.box(world, AX + i * 90, Y0 + 3 * RH + 40, 76, 48, `background:${c};border-radius:4px`); show(e, T('h5', '逐条执行') - 0.3 + i * 0.06, { y: 0, s: 1.3, d: 0.2 }); });
  const mx = P.txt(world, AX + 860, Y0 + 3 * RH + 40, 'MULTI · WATCH', 'mono', `font-size:28px;color:${C.dusk30}`); show(mx, T('h5', '逐条执行') + 0.6, { x: -12, y: 0 });
  // 五、两种文件
  const t5 = T('h7', '快照');
  const f1 = P.blk(world, 'dark mono', AX, Y0 + 4 * RH + 30, 280, 64, 'dump.rdb', 28);
  const f2 = P.blk(world, 'line mono', AX + 320, Y0 + 4 * RH + 30, 280, 64, 'incr.aof', 28);
  show(f1, t5, { y: 10 }); show(f2, T('h7', '命令日志'), { y: 10 });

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
