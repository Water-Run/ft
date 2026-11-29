// 02 一张哈希表：版本 → 4096 个用户各一个键 → 磁盘上的 B 树为的是少读页，内存里不必 → 哈希表：桶、哈希值、链 → 翻倍 → 写满后的真实分布 → Alice 的桶里只有她
// 主画面是右边那张 8192 个桶的格阵（按真实桶号排成 128 × 64，K07）：先空着，算出 Alice 的桶号后点亮那一格，再一批批写满。
scene('dict', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  /* 版本 */
  const term = P.term(world, 120, 130, 760, 110);
  term.el.style.fontSize = '28px'; term.el.style.padding = '16px 26px';
  const tV = T('a0', '8.12');
  wipe(term.el, c0 + 0.15, { dir: 'l', d: 0.5 });
  term.line('$ redis-server --version', c0 + 0.3, { type: true, prompt: false, cps: 30, cursorUntil: tV - 0.3 });
  term.line('Redis server v=<span class="v">8.12.0</span> … bits=64', tV - 0.2);

  /* 左：4096 个键 */
  const KEYS = ['user:1', 'user:2', 'user:3', '……', 'user:2049', 'user:2050', 'user:2051', '……', 'user:4096'];
  const keyEls = KEYS.map((k, i) => P.txt(world, 120, 290 + i * 56, k, 'mono', `font-size:${k === '……' ? 26 : 34}px;color:${k === 'user:2050' ? C.white : C.dusk10}`));
  const tK = T('a4', '4096');
  keyEls.forEach((e, i) => show(e, tK - 0.2 + i * 0.07, { x: -16, y: 0 }));
  const kCount = P.txt(world, 120, 800, '4,096 个用户，每人一个键', 'nw', `font-size:28px;color:${C.dusk50}`);
  show(kCount, tK + 0.6, { y: 8 });
  // 右边：4096 个键排成 64 × 64 的点阵（每个点是一个键），Alice 那一点是红的
  const kf = h('canvas', 'abs', world); kf.width = 640; kf.height = 640; px(kf, 1040, 250);
  { const c = kf.getContext('2d'); for (let i = 0; i < 4096; i++) { c.fillStyle = i === 2049 ? C.red : C.dusk50; c.fillRect((i % 64) * 10, Math.floor(i / 64) * 10, 7, 7); } }
  const kfi = freeze(kf); kfi.className = 'abs'; kfi.dataset.name = '4096 个键';
  wipe(kfi, tK, { dir: 't', d: 1.0 });
  exit(kfi, T('a1', 'B 树') - 0.6, { y: -30, d: 0.4 });
  const aliceKey = keyEls[5];
  const tAk = T('a5', 'user:2050');
  to(aliceKey, tAk, { color: C.red, duration: 0.3 });
  const aTag = P.tag(world, 'red', 330, 290 + 5 * 56 - 2, 'Alice'); slide(aTag, tAk + 0.1, { x: -20 });

  /* 右上：磁盘上的数据库用 B 树，为的是少读页（a1–a2） */
  const GX = 880, GY = 300;
  const bt = h('div', 'abs', world); px(bt, GX, GY); bt.dataset.name = 'B 树';
  const page = (x, y, w, lab, cls = 'dark') => { const e = P.blk(bt, cls, x, y, w, 70, lab, 26); return e; };
  const pr = page(330, 0, 220, '根页');
  const pm = [0, 1, 2].map((i) => page(60 + i * 300, 140, 220, '中间页'));
  const pl = [0, 1, 2, 3, 4, 5].map((i) => page(i * 150, 280, 130, '叶页'));
  const btOv = overlay(bt); btOv.style.left = '0px'; btOv.style.top = '0px';
  const edges = [];
  pm.forEach((m, i) => edges.push(P.line(btOv, `M440 70 L ${170 + i * 300} 140`, 'mute', { w: 2 })));
  pl.forEach((l, i) => edges.push(P.line(btOv, `M${170 + Math.floor(i / 2) * 300} 210 L ${65 + i * 150} 280`, 'mute', { w: 2 })));
  const diskTag = P.txt(world, GX, GY + 380, '磁盘上的页：每往下一层，读一页', 'nw', `font-size:28px;color:${C.dusk30}`);
  const tB = T('a1', 'B 树');
  show(pr, tB - 0.3, { y: -14 }); pm.forEach((e, i) => show(e, tB - 0.1 + i * 0.08, { y: -14 })); pl.forEach((e, i) => show(e, tB + 0.15 + i * 0.05, { y: -14 }));
  edges.forEach((e, i) => draw(e, tB + 0.05 + i * 0.03, 0.4));
  show(diskTag, T('a1b', '少读'), { y: 8 });
  // 找一个叶页：一层层亮下去
  const path3 = [pr, pm[1], pl[3]];
  path3.forEach((e, i) => { to(e, T('a1b', '少读') + 0.2 + i * 0.35, { background: C.red, color: C.midnight, borderColor: C.red, duration: 0.25 }); });
  const tA2 = T('a2', '页');
  to(bt, tA2, { opacity: 0.25, duration: 0.5 }); to(diskTag, tA2, { opacity: 0.25, duration: 0.5 });

  /* 哈希表：8192 个桶（a6–a7） */
  const tH = T('a6', '哈希表');
  [bt, diskTag].forEach((e, i) => exit(e, tH - 0.5 + i * 0.05, { y: -20, d: 0.4 }));
  const CELL = 6, GAP = 1;
  const empty = P.grid(world, GX, 210, CELL, GAP, { empty: true, name: '8192 个桶（空）' });
  wipe(empty.img, tH - 0.1, { dir: 't', d: 0.8 }); sfx('whoosh', tH - 0.1, { g: 0.4 });
  const gl = P.gloss(world, GX, 690, 900, '哈希表', '一种按键查找的结构：一排格子（桶），每个键算出一个数，按这个数直接落进其中一格。');
  show(gl, tH + 0.4, { x: -16, y: 0 });
  // 一格 = 一个桶：放大镜式的引出
  const tBk = T('a7', '桶');
  const zoomCell = P.box(world, GX - 1, 209, CELL + 2, CELL + 2, `border:2px solid ${C.white}`);
  const zoomBig = P.blk(world, 'ghost', GX + 120, 120, 140, 70, '一个桶', 26); zoomBig.style.borderColor = C.white; zoomBig.style.color = C.white;
  const zl = P.line(ov, `M${GX + 4} 209 L ${GX + 120} 160`, 'ink', { w: 2 });
  show(zoomCell, tBk - 0.2, { y: 0, s: 2 }); draw(zl, tBk, 0.35); show(zoomBig, tBk + 0.2, { x: -12, y: 0 });
  const nB = P.txt(world, GX + 300, 128, '8,192 个', 'num', `font-size:52px;color:${C.white}`);
  show(nB, tBk + 0.6, { x: -12, y: 0 });

  /* 算桶号：user:2050 → SipHash → 64 位哈希值 → 取低 13 位 → 第 3271 号桶（a8–a10） */
  const tP0 = T('a8', '哈希值') - 0.8;
  [zoomCell, zoomBig, nB, gl].forEach((e) => hide(e, tP0 - 0.3, { y: 0, d: 0.3 })); hide(zl, tP0 - 0.3, { y: 0, d: 0.3 });
  const PX = 470, PW = 330;
  const steps = [['user:2050', 'line'], ['SipHash', 'dark'], ['64 位哈希值', 'dark'], ['取低 13 位', 'dark'], [`第 ${B.alice} 号桶`, 'red']];
  const stepEls = steps.map(([s1, cls], i) => P.blk(world, cls + ' mono', PX, 290 + i * 118, PW, 70, s1, 30));
  const conn = [0, 1, 2, 3].map((i) => P.line(ov, `M${PX + PW / 2} ${360 + i * 118} L ${PX + PW / 2} ${408 + i * 118}`, 'ink', { w: 3 }));
  show(stepEls[0], tP0, { x: -20, y: 0 });
  const tHash = T('a8', '哈希值');
  [1, 2].forEach((i) => { draw(conn[i - 1], tHash - 0.5 + (i - 1) * 0.35, 0.25); show(stepEls[i], tHash - 0.35 + (i - 1) * 0.35, { y: -10 }); });
  const tPick = T('a8b', '哪个桶');
  draw(conn[2], tPick - 0.6, 0.25); show(stepEls[3], tPick - 0.45, { y: -10 });
  draw(conn[3], tPick - 0.2, 0.25); slam(stepEls[4], tPick, { from: 1.25 }); sfx('pop', tPick, { g: 0.5 });
  const mod = P.txt(world, PX, 890, '8,192 = 2¹³，低 13 位正好是桶号', 'nw', `font-size:24px;color:${C.dusk50}`);
  show(mod, tPick + 0.3, { y: 8 });
  const [bx, by] = empty.at(B.alice);
  const aCell = P.box(world, bx - CELL / 2, by - CELL / 2, CELL, CELL, `background:${C.red}`);
  const aRing = P.ring(world, bx, by, 9);
  const toB = P.line(ov, `M${PX + PW} ${290 + 4 * 118 + 35} C ${PX + PW + 60} ${290 + 4 * 118 + 35}, ${bx - 120} ${by + 80}, ${bx - 10} ${by + 6}`, 'red', { w: 2.5, arrow: true });
  arrowIn(toB, tPick + 0.15, 0.6); appear(aCell, tPick + 0.6); show(aRing, tPick + 0.6, { y: 0, s: 2, d: 0.4 });
  // 查找时再算一遍：流程再亮一次
  const tAgain = T('a10', '再算一遍');
  stepEls.slice(1, 4).forEach((e, i) => { fromTo(e, tAgain + i * 0.18, { borderColor: C.white }, { borderColor: C.dusk70, duration: 0.5, ease: 'power2.out' }); });
  fromTo(aRing, T('a10', '那个桶'), { scale: 1.8 }, { scale: 1, duration: 0.5, ease: 'power2.out' });

  /* 链：两个键落进同一个桶（a11–a11b） */
  const tCh = T('a11', '同一个桶');
  [...stepEls, mod].forEach((e, i) => exit(e, tCh - 0.6 + i * 0.03, { x: -30, d: 0.35 })); conn.forEach((e) => hide(e, tCh - 0.6, { y: 0, d: 0.3 })); hide(toB, tCh - 0.6, { y: 0, d: 0.3 });
  const keysIn = (b) => B.order.map((v, i) => (v === b ? 'user:' + (i + 1) : null)).filter(Boolean);
  const cnt = P.countsAfter(4096);
  const two = cnt.findIndex((c) => c === 2), twoKeys = keysIn(two);
  const chainY = 760;
  const chain = (b, keys, y, t, hl) => {
    const els = [];
    const cell = P.blk(world, 'dark mono', 470, y, 220, 70, `${b} 号桶`, 26);
    show(cell, t, { x: -16, y: 0 }); els.push(cell);
    keys.forEach((k, i) => {
      const x = 760 + i * 172;
      const e = P.blk(world, (hl && hl === k ? 'red' : 'dark') + ' mono', x, y, 152, 70, k, 22);
      const ar = P.line(ov, `M${x - 20} ${y + 35} L ${x - 3} ${y + 35}`, 'ink', { w: 2.5, arrow: true });
      arrowIn(ar, t + 0.2 + i * 0.22, 0.25); slide(e, t + 0.3 + i * 0.22, { x: -20 });
      els.push(e, ar);
    });
    return els;
  };
  const [cx2, cy2] = empty.at(two);
  const r2 = P.ring(world, cx2, cy2, 9, C.white);
  show(r2, tCh - 0.2, { y: 0, s: 2, d: 0.4 });
  const ch1 = chain(two, twoKeys, chainY, tCh);
  const tLong = T('a11b', '链长了');
  ch1.forEach((e) => hide(e, tLong - 0.4, { y: 0, d: 0.3 })); hide(r2, tLong - 0.4, { y: 0, d: 0.3 });
  const lb = B.longest.bucket, lk = B.longest.keys;
  const [lx, ly] = empty.at(lb);
  const r6 = P.ring(world, lx, ly, 9, C.white);
  show(r6, tLong - 0.2, { y: 0, s: 2, d: 0.4 });
  const ch2 = chain(lb, lk, chainY, tLong - 0.1);
  const cmpN = P.tag(world, 'dark', 760, chainY - 56, '最坏要比对 6 次'); show(cmpN, tLong + 1.5, { y: 10 });

  /* 翻倍（a11c） */
  const tDb = T('a11c', '翻一倍');
  ch2.forEach((e) => hide(e, T('a11c', '键和桶') - 0.3, { y: 0, d: 0.3 })); hide(cmpN, T('a11c', '键和桶') - 0.3, { y: 0, d: 0.3 });
  const dbl = h('div', 'abs', world); px(dbl, 470, 720);
  const half = P.box(dbl, 0, 40, 300, 150, `background:${C.dusk90};border-radius:6px`);
  const halfL = P.txt(dbl, 0, 200, '4,096 个桶', 'nw', `font-size:26px;color:${C.dusk30}`);
  const keysL = P.txt(dbl, 0, 0, '键 4,096 = 桶 4,096', 'nw', `font-size:28px;color:${C.white};font-weight:600`);
  const full = P.box(dbl, 420, 40, 600, 150, `background:${C.dusk90};border-radius:6px`);
  const fullL = P.txt(dbl, 420, 200, '8,192 个桶', 'nw', `font-size:26px;color:${C.white}`);
  const dar = P.line(ov, `M790 835 L 878 835`, 'ink', { w: 3, arrow: true });
  const tKb = T('a11c', '键和桶');
  show(keysL, tKb, { y: 8 }); wipe(half, tKb + 0.1, { dir: 'l', d: 0.4 }); show(halfL, tKb + 0.2, { y: 8 });
  arrowIn(dar, tDb - 0.2, 0.35); wipe(full, tDb, { dir: 'l', d: 0.6 }); show(fullL, tDb + 0.3, { y: 8 }); sfx('whoosh', tDb, { g: 0.35 });

  /* 写满 4096 个用户：一批批点亮（a12），分布（a13–a14） */
  const tFill = T('a12', '写完') - 0.2;
  hide(dbl, tFill - 0.3, { y: 0, d: 0.3 }); hide(dar, tFill - 0.3, { y: 0, d: 0.3 }); hide(r6, tFill - 0.3, { y: 0, d: 0.3 });
  const STAGES = [512, 1024, 2048, 3072, 4096];
  const stImgs = STAGES.map((n) => P.grid(world, GX, 210, CELL, GAP, { counts: P.countsAfter(n), name: `写入 ${n} 个键后的桶` }));
  const dur = Math.max(1.6, T('a12', '8192') - tFill);
  stImgs.forEach((g, i) => { fromTo(g.img, tFill + dur * (i / STAGES.length), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none' }); });
  const kc = P.txt(world, GX, 670, '0', 'num', `font-size:44px;color:${C.white}`);
  const kcL = P.txt(world, GX + 200, 684, '个键写入', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(kc, tFill, { y: 8 }); show(kcL, tFill, { y: 8 });
  countTo(kc, 0, 4096, tFill, dur);
  // 分布：0 到 6 个键的桶各有多少
  const dist = B.dist, KMAX = 6, HX = 470, BASE = 830, HMAX = 120;
  const bars = [];
  for (let k = 0; k <= KMAX; k++) {
    const n = dist[k] || 0, hh = n ? Math.max(3, Math.round(Math.sqrt(n / 5000) * HMAX)) : 0;
    const x = HX + k * 190;
    const bar = P.box(world, x, BASE - hh, 140, hh + 2, `background:${k === 0 ? C.dusk90 : SHADE[Math.min(k, 6)]};border-radius:3px`);
    const lab = P.txt(world, x, BASE + 10, `${k} 个键的桶`, 'nw', `font-size:24px;color:${C.dusk50}`);
    const val = P.txt(world, x, BASE + 40, fmt(n), 'num', `font-size:34px;color:${k === 1 ? C.white : C.dusk30}`);
    bars.push(bar, lab, val);
  }
  const tDist = T('a13', '不空的桶');
  [kc, kcL].forEach((e) => hide(e, tDist - 0.5, { y: 0, d: 0.3 }));
  bars.forEach((e, i) => show(e, tDist - 0.3 + Math.floor(i / 3) * 0.07, { y: 14 }));
  const used = B.used;
  const usedL = P.txt(world, HX, 668, `不空的桶 ${fmt(used)} 个，平均每个 ${(4096 / used).toFixed(2)} 个键`, 'nw', `font-size:26px;color:${C.dusk30}`);
  show(usedL, tDist + 0.6, { y: 8 });
  // 最长的一条链
  const tMax = T('a14', '6 个');
  const r6b = P.ring(world, lx, ly, 9, C.white); show(r6b, tMax - 0.2, { y: 0, s: 2, d: 0.4 });
  const maxTag = P.tag(world, 'dark', lx + 16, ly - 50, `${lb} 号桶 · 6 个键`); slide(maxTag, tMax, { x: -16 });
  to(bars[3 * 6], tMax, { background: C.white, duration: 0.3 });
  // Alice 的桶里只有她
  const tOne = T('a14b', '只有她一个');
  hide(maxTag, tOne - 0.6, { y: 0, d: 0.3 }); hide(r6b, tOne - 0.6, { y: 0, d: 0.3 });
  fromTo(aRing, tOne - 0.4, { scale: 2.2 }, { scale: 1, duration: 0.5, ease: 'power2.out' });
  const aT2 = P.tag(world, 'red', bx + 16, by - 50, `${B.alice} 号桶 · 只有 user:2050`); slide(aT2, tOne - 0.2, { x: -16 });
  const once = P.res(world, 1500, 668, '比对 1 次', 'red'); slam(once, T('a15', '一两次'), { from: 1.3 }); sfx('thud', T('a15', '一两次'), { g: 0.45 });
  // 收尾：Alice 的那一格带到下一章（下一章从这一格放大）
  to(aliceKey, Tend('a15') + 0.3, { opacity: 0.5, duration: 0.6 });
});
