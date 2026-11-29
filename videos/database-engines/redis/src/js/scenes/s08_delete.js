// 08 删：DEL 从哈希表里摘掉、内存随即释放 → 过期时间：访问时发现就删、定期抽查一批 → 内存设了上限：默认拒绝写入，或淘汰很久没用的键
// 主画面：桶阵与右边的终端（回显取自 out_06_delete.txt，D01–D04）。
scene('delete', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  const g = P.grid(world, 120, 150, 6, 1, { name: '8192 个桶' });
  show(g.img, c0 + 0.2, { y: 0 });
  const [bx, by] = g.at(B.alice);
  const aCell = P.box(world, bx - 3, by - 3, 6, 6, `background:${C.red}`); appear(aCell, c0 + 0.2);
  const ring = P.ring(world, bx, by, 10); show(ring, c0 + 0.4, { y: 0, s: 2, d: 0.4 });
  const term = P.term(world, 1080, 150, 720, 450); term.el.style.fontSize = '22px';
  wipe(term.el, c0 + 0.15, { dir: 'l', d: 0.5 });

  /* DEL（g1–g3） */
  const tDel = T('g1', 'DEL') - 0.3;
  term.line('DEL user:2050', tDel, { type: true, cps: 26, cursorUntil: T('g3', '删除') - 0.1 });
  term.line('(integer) <span class="v">1</span>', T('g3', '删除'));
  const tGone = T('g3', '删除');
  to(aCell, tGone, { opacity: 0, duration: 0.4 }); hide(ring, tGone + 0.2, { y: 0, d: 0.4 }); sfx('pop', tGone, { g: 0.45 });
  // 那一格里的对象与 27 个字节一起消失
  const obj = P.blk(world, 'line mono', 120, 640, 300, 70, 'user:2050', 28);
  const lp = P.bytes(world, 440, 649, { size: 18, gapIn: 1, gapSeg: 4, labels: false });
  show(obj, c0 + 0.5, { y: 10 }); lp.spans.forEach((sp, i) => show(sp, c0 + 0.6 + i * 0.01, { y: -6, d: 0.25 }));
  const free = T('g3', '释放');
  to(obj, free - 0.2, { opacity: 0, scale: 0.6, duration: 0.4 }); lp.spans.forEach((sp, i) => to(sp, free - 0.2 + i * 0.012, { opacity: 0, y: 20, duration: 0.3 }));
  const freed = P.txt(world, 120, 730, '55 字节还给了内存', 'nw', `font-size:30px;color:${C.dusk10}`); show(freed, free + 0.2, { y: 8 });
  term.line('DBSIZE', tGone + 0.6, { type: true, cps: 30, cursorUntil: tGone + 1.0 });
  term.line('(integer) <span class="v">4095</span>', tGone + 1.0);

  /* 过期（g4–g6） */
  const tEx = T('g4', '过期时间') - 0.3;
  [obj, freed].forEach((e) => hide(e, tEx - 0.3, { y: 0, d: 0.3 }));
  term.line('EXPIRE user:2050 2', tEx, { type: true, cps: 30, cursorUntil: tEx + 0.8 });
  term.line('(integer) 1　<span class="d">2 秒后到期</span>', tEx + 0.8);
  // 一个带倒计时的键
  const kk = P.blk(world, 'line mono', 120, 640, 300, 70, 'user:2050', 28);
  const clk = P.txt(world, 440, 652, 'TTL 2', 'mono', `font-size:34px;color:${C.yellow}`);
  slide(kk, tEx + 0.2, { x: -20 }); show(clk, tEx + 0.4, { x: -12, y: 0 });
  const tPass = T('g5', '访问到');
  keyed(clk).at(tEx + 1.4, { html: 'TTL 1' }).at(tEx + 2.4, { html: '已过期' });
  // 访问时发现过期，立即删掉（惰性删除）
  const visitor = P.tag(world, 'sky', 640, 652, 'EXISTS user:2050');
  slide(visitor, tPass, { x: 30 });
  const tDelNow = T('g5', '立即删除');
  to(kk, tDelNow, { opacity: 0, x: -30, duration: 0.4 }); hide(clk, tDelNow, { y: 0, d: 0.3 }); sfx('pop', tDelNow, { g: 0.4 });
  const lazyL = P.txt(world, 120, 740, '① 访问时检查', 'nw', `font-size:30px;font-weight:700;color:${C.sky}`); show(lazyL, tDelNow + 0.1, { y: 8 });
  // 定期抽查：一批带过期时间的键里随机挑 20 个
  const tAct = T('g6', '定期抽查');
  hide(visitor, tAct - 0.3, { y: 0, d: 0.3 });
  const r = seeded(11), probe = [];
  for (let i = 0; i < 20; i++) {
    const b = Math.floor(r() * 8192), [px_, py_] = g.at(b);
    const e = P.box(world, px_ - 6, py_ - 6, 12, 12, `border:2px solid ${C.yellow}`);
    show(e, tAct + i * 0.05, { y: 0, s: 1.8, d: 0.25 }); hide(e, tAct + 1.8 + i * 0.02, { y: 0, d: 0.3 }); probe.push(e);
  }
  const actL = P.txt(world, 120, 790, '② 定期抽查：每轮每个库挑 20 个带过期时间的键', 'nw', `font-size:30px;font-weight:700;color:${C.yellow}`);
  show(actL, tAct + 0.3, { y: 8 });

  /* 内存上限（g8b–g10） */
  const tM = T('g8b', '内存') - 0.3;
  [lazyL, actL].forEach((e) => hide(e, tM - 0.3, { y: 0, d: 0.3 }));
  const MB = P.box(world, 120, 650, 900, 46, `background:${C.dusk9};border:2px solid ${C.dusk70};border-radius:6px`);
  const fill = P.box(world, 122, 652, 0, 42, `background:${C.dusk50};border-radius:4px`);
  const lim = P.box(world, 120 + 860, 630, 4, 86, `background:${C.red}`);
  const limL = P.txt(world, 120 + 700, 728, 'maxmemory', 'mono', `font-size:28px;color:${C.red}`);
  const memL = P.txt(world, 120, 728, '用掉的内存', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(MB, tM, { y: 10 }); show(memL, tM + 0.1, { y: 8 });
  fromTo(fill, tM + 0.2, { width: 0 }, { width: 700, duration: 1.4, ease: 'power1.in' });
  const tLim = T('g9', '上限');
  wipe(lim, tLim, { dir: 't', d: 0.4 }); show(limL, tLim + 0.2, { y: 8 });
  to(fill, tLim + 0.4, { width: 856, background: C.red, duration: 0.8, ease: 'power2.in' });
  term.line('HSET user:2050 name Alice age 42', T('g9', '拒绝写入') - 0.6, { type: true, cps: 40, cursorUntil: T('g9', '拒绝写入') });
  term.line(`<span class="r">${esc(D.oom)}</span>`, T('g9', '拒绝写入')); sfx('error', T('g9', '拒绝写入'), { g: 0.4 });
  // 淘汰很久没用的键：464 个格子暗下去
  const tEv = T('g10', '淘汰');
  term.line('CONFIG SET maxmemory-policy allkeys-lru', tEv - 0.8, { type: true, cps: 50, cursorUntil: tEv });
  term.line(`evicted_keys:<span class="v">${D.evicted}</span>　DBSIZE <span class="v">3633</span>`, tEv + 0.6);
  const ev = [], r2 = seeded(23);
  const evCv = h('canvas', 'abs', world); evCv.width = g.w; evCv.height = g.h; px(evCv, g.x, g.y);
  const ctx = evCv.getContext('2d'); ctx.fillStyle = SHADE[0];
  const cnt = [...B.counts].map(Number);
  let n = 0;
  while (n < D.evicted) { const b = Math.floor(r2() * 8192); if (cnt[b] > 0) { cnt[b]--; n++; if (cnt[b] === 0) ctx.fillRect((b % 128) * 7, Math.floor(b / 128) * 7, 6, 6); } }
  const evImg = freeze(evCv); evImg.className = 'abs'; evImg.dataset.name = '淘汰之后的桶';
  fromTo(evImg, tEv, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: 'power1.inOut' });
  to(fill, tEv + 0.3, { width: 760, background: C.dusk50, duration: 0.8 });
  const evL = P.txt(world, 120, 790, `淘汰了 ${D.evicted} 个很久没用的键`, 'nw', `font-size:30px;font-weight:700;color:${C.white}`);
  show(evL, tEv + 0.7, { y: 8 });
});
