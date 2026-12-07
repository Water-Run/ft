// 02 一张哈希表：版本 → 4096 个用户各一个键 → 磁盘上的 B 树为的是少读页，内存里不必 → 哈希表：桶、哈希值、链 → 翻倍 → 写满后的真实分布 → Alice 的桶里只有她
// 主画面是右边那张 8192 个桶的格阵（按真实桶号排成 128 × 64，K07）：先空着，算出 Alice 的桶号后点亮那一格，再一批批写满。
scene('dict', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  const ovTop = overlay(world);   // 压在内存板之上的引线：场景建完后挪到 world 的最后（见本文件末尾）
  P.crumb(world, s, '', c0 + 0.1);

  /* 版本 */
  const term = P.term(world, 120, 130, 700, 110);   // 右沿 820：与右边一列（880 起）留 60px 间隙，a6 的标题不贴着终端
  term.el.style.fontSize = '28px'; term.el.style.padding = '16px 26px';
  const tV = T('a0', '8.12');
  wipe(term.el, c0 + 0.15, { dir: 'l', d: 0.5 });
  term.line('$ redis-server --version', c0 + 0.3, { type: true, prompt: false, cps: 30, cursorUntil: tV - 0.3 });
  term.line('Redis server v=<span class="v">8.12.0</span> … bits=64', tV - 0.2);
  const vCur = h('div', 'mk', term.el); vCur.dataset.overlapOk = ''; term.el.insertBefore(vCur, term.el.firstChild);
  css(vCur, { background: '#24424f' }); px(vCur, 10, 16 + 42, 676, 40); wipe(vCur, tV - 0.1, { dir: 'l', d: 0.4 });
  hide(vCur, T('a4', '4096') - 0.3, { y: 0, d: 0.4 });
  const ga = P.res(world, 900, 140, '8.12 GA · 2026-11-22', 'red'); ga.style.fontSize = '38px';
  tl.set(ga, { color: C.white }, T('a0', '发布') + 0.8); tl.to(ga, { backgroundColor: C.dusk, duration: 0.6 }, T('a0', '发布') + 0.8); slide(ga, T('a0', '2026'), { x: -20 });
  sfx1('pop', T('a0', '2026'), { g: 0.4, p: 0.2 });   // 版本与发布日期
  const labV = P.txt(world, 900, 206, '实验：8.12.0 源码编译，只用核心服务端', 'nw', `font-size:28px;color:${C.dusk30}`); show(labV, T('a0', '发布') + 0.3, { y: 8 });
  exit(ga, T('a1', 'B 树') - 0.6, { y: -20, d: 0.4 }); exit(labV, T('a1', 'B 树') - 0.55, { y: -20, d: 0.4 });
  // 这一句只有版本信息：把版本号和发布日期放大摆在舞台正中（证据在上面的终端里）
  const CX = 'text-align:center;width:1920px';
  const verL = P.txt(world, 0, 342, '这一集拆开的版本', '', `font-size:40px;color:${C.dusk30};${CX}`);
  const verB = P.txt(world, 0, 402, '8.12', 'num', `font-size:240px;line-height:1.1;color:${C.white};${CX}`);
  const verD = P.txt(world, 0, 686, '2026 年 11 月发布', '', `font-size:52px;font-weight:700;color:${C.white};${CX}`);
  show(verL, L.cues.a0.start + 0.1, { y: 10 }); slam(verB, tV, { from: 1.25 }); sfx('thud', tV, { g: 0.5 }); show(verD, T('a0', '2026'), { y: 12 });
  [verL, verB, verD].forEach((e) => exit(e, L.cues.a4.start - 0.3, { y: -24, d: 0.35 }));

  /* 左：4096 个键 */
  const KEYS = ['user:1', 'user:2', 'user:3', '……', 'user:2049', 'user:2050', 'user:2051', '……', 'user:4096'];
  const keyEls = KEYS.map((k, i) => P.txt(world, 120, 290 + i * 56, k, 'mono', `font-size:${k === '……' ? 26 : 34}px;color:${k === 'user:2050' ? C.white : C.dusk10}`));
  const tK = Math.min(T('a4', '4096'), L.cues.a4.start + 0.2);   // 句首就开始：键一个个写进来
  keyEls.forEach((e, i) => show(e, tK - 0.2 + i * Math.min(0.4, (T('a5', '键名') - tK) / 9), { x: -16, y: 0 }));
  const prefix = P.box(world, 108, 280, 196, 9 * 56 + 4, `background:${C.dusk90};border-radius:6px`); prefix.dataset.overlapOk = '';
  world.insertBefore(prefix, world.firstChild);
  fromTo(prefix, T('a5', '键名') - 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }); to(prefix, T('a5', 'user:2050') - 0.1, { autoAlpha: 0, duration: 0.4 });
  // Alice 那一行：垫一条红底，留到 B 树出现
  const aRow = P.box(world, 108, 290 + 5 * 56 - 6, 330, 50, `background:${C.dusk};border:2px solid ${C.red};border-radius:6px`); aRow.dataset.overlapOk = '';
  world.insertBefore(aRow, world.firstChild);
  fromTo(aRow, Tend('a5') - 0.4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }); to(aRow, T('a1', '数据库') + 0.6, { autoAlpha: 0, duration: 0.4 });
  const kCount = P.txt(world, 120, 800, '4,096 个键', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(kCount, tK + 0.6, { y: 8 });
  // 右边：4096 个键排成 64 × 64 的点阵（每个点是一个键），Alice 那一点是红的
  const kf = h('canvas', 'abs', world); kf.width = 640; kf.height = 640; px(kf, 1040, 250);
  { const c = kf.getContext('2d'); for (let i = 0; i < 4096; i++) { c.fillStyle = i === 2049 ? C.red : C.dusk50; c.fillRect((i % 64) * 10, Math.floor(i / 64) * 10, 7, 7); } }
  const kfi = freeze(kf); kfi.className = 'abs'; kfi.dataset.name = '4096 个键';
  wipe(kfi, tK, { dir: 't', d: Math.max(1.2, T('a5', '键名') - tK) });          // 按 user:1、user:2 … 的顺序一行行写进来
  sfx1('tick', tK, { g: 0.35, p: -0.3 });   // 键一行行写进来
  exit(kfi, Tend('a5') + 0.15, { y: -30, d: 0.4 });
  // Alice 那一点放大，引线连到左边的 user:2050
  const aDot = P.box(world, 1040 + 1 * 10 - 8, 250 + 32 * 10 - 8, 22, 22, `background:${C.red};border-radius:2px`);
  show(aDot, T('a5', 'user:2050'), { y: 0, s: 2.4, d: 0.4 }); exit(aDot, Tend('a5') + 0.15, { y: -30, d: 0.4 });
  sfx1('blip', T('a5', 'user:2050'), { g: 0.4 });
  const aLead = P.line(ov, `M${1040 + 6} ${250 + 32 * 10 + 4} L 470 ${290 + 5 * 56 + 22}`, 'red', { w: 2 });
  draw(aLead, T('a5', 'user:2050') + 0.3, 0.5); hide(aLead, Tend('a5') + 0.15, { y: 0, d: 0.3 });
  const aliceKey = keyEls[5];
  const tAk = T('a5', 'user:2050');
  to(aliceKey, tAk, { color: C.redSoft, duration: 0.3 });
  const aTag = P.tag(world, 'red', 330, 290 + 5 * 56 - 2, 'Alice'); slide(aTag, tAk + 0.1, { x: -20 });
  sfx1('pop', tAk + 0.1, { g: 0.4, p: -0.4 });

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
  const diskTag = P.txt(world, GX, GY + 380, '磁盘上的页：每往下一层，读一页', 'nw', `font-size:30px;color:${C.dusk30}`);
  const tB = L.cues.a1.start + 0.4;   // 句首就摆出 B 树（上一句的点阵已经收走）
  show(pr, tB - 0.3, { y: -14 }); pm.forEach((e, i) => show(e, tB - 0.1 + i * 0.08, { y: -14 })); pl.forEach((e, i) => show(e, tB + 0.15 + i * 0.05, { y: -14 }));
  edges.forEach((e, i) => draw(e, tB + 0.05 + i * 0.03, 0.4));
  show(diskTag, tB + 0.7, { y: 8 });   // 图一摆好就标注：框是磁盘上的页，每往下一层读一页（原先到「少读」才出现，只停 2.1 秒，读不完）
    // 根页右侧、与根页齐平：不压第三个「中间页」
  const reads = P.res(world, GX + 600, GY - 10, '找一个叶页：读 3 页', 'dark');
  show(reads, T('a1', '往下找') - 0.2, { x: -12, y: 0 });   // 红色路径开始往下亮时给出计数：找一个叶页、读 3 页（原先到「少读」才出现；现在留足阅读时间，「少读」时由聚光把它单独亮出来）
  // 找一个叶页：一层层亮下去
  const path3 = [pr, pm[1], pl[3]];
  path3.forEach((e, i) => { tl.set(e, { background: C.red, color: C.midnight, borderColor: C.red }, T('a1', '往下找') - 0.2 + i * 0.35); sfx1('tick', T('a1', '往下找') - 0.2 + i * 0.35, { g: 0.3 }); });   // 瞬间点亮：渐变的中间帧字与底色对比度不够
  const tA2 = T('a2', '页');
  // 「数据在内存里」时 B 树退场，「按页来组织」时内存里的 4096 个键铺开
  const tA2m = Math.min(T('a2', '内存'), tA2 - 1.2);
  [bt, diskTag, reads].forEach((e) => to(e, tA2m, { opacity: 0, duration: 0.5 }));   // 「数据在内存里」：磁盘上的 B 树整个退场
  // 内存里：4096 个键平铺成一片，等着放进哈希表
  const kf2 = h('canvas', 'abs', world); kf2.width = 896; kf2.height = 224; px(kf2, GX, 300);
  { const c = kf2.getContext('2d'); for (let i = 0; i < 4096; i++) { c.fillStyle = i === 2049 ? C.red : C.dusk50; c.fillRect((i % 128) * 7, Math.floor(i / 128) * 7, 5, 5); } }
  const kf2i = freeze(kf2); kf2i.className = 'abs'; kf2i.dataset.name = '内存里的 4096 个键';
  wipe(kf2i, tA2m + 0.6, { dir: 'l', d: 0.8 });
  sfx1('whoosh', tA2m + 0.6, { g: 0.3 });   // B 树铺开
  const kf2L = P.txt(world, GX, 540, '4,096 个键', 'nw', `font-size:30px;color:${C.dusk30}`); show(kf2L, tA2m + 1.0, { y: 8 });
  keyed(kf2L).at(T('a6', '字典'), { html: '要放进名字里说的「字典」' });
  // 注解：有序集合按分数排序，结构不同（a2–a7）。只上画面，旁白不讲；它的结构在 04 章末尾讲
  const skipN = P.txt(world, 470, 600, '有序集合按分数排序，结构不同<br>04 章末尾讲', 'nw', `font-size:26px;line-height:1.5;color:${C.dusk30};padding-left:16px;border-left:3px solid ${C.dusk70}`);
  show(skipN, T('a2', '内存') + 1.2, { x: -12, y: 0 }); hide(skipN, T('a8', '哈希值') - 1.2, { y: 0, d: 0.3 });
  // 「名字里说的字典」：回到 01 章的名字，Remote Dictionary Server 里的 Dictionary
  const dictN = P.txt(world, GX, 200, `Remote <span style="color:${C.redSoft}">Dictionary</span> Server`, 'nw', `font-size:56px;font-weight:800;color:${C.dusk30}`);
  show(dictN, L.cues.a6.start + 0.1, { x: -16, y: 0, d: 0.5 });   // 句首就到：「名字里说的…」时标题已在场，「字典」时下面的说明换成「要放进名字里说的「字典」」

  /* 哈希表：8192 个桶（a6–a7） */
  const tH = T('a6', '哈希表');
  [kf2i, kf2L, dictN].forEach((e, i) => exit(e, tH - 0.5 + i * 0.05, { y: -20, d: 0.4 }));   // B 树已经用 opacity 退到 0，不再用 autoAlpha 收一次
  // 桶阵分两半：翻倍前只有上半（4,096 个桶），a11c 翻倍时下半（另外 4,096 个）铺开。整张 8,192 桶的图画两遍，各用 clip-path 露出一半；
  // 铺开之后换回整张图（像素相同），不留裁剪缝
  const empty = P.board(world, GX, 210, { s: 5, empty: true, name: '4,096 个桶（空）' });   // 823 × 439
  const lower = P.board(world, GX, 210, { s: 5, empty: true, name: '翻倍后多出来的 4,096 个桶' });
  const CUT = 219;   // 上半（第 0–31 行）与下半（第 32–63 行）之间那条缝的中线，在图里的 y
  const HALF = `inset(0px 0px ${empty.h - CUT}px 0px)`;
  empty.img.style.clipPath = HALF;
  lower.img.style.clipPath = `inset(${empty.h}px 0px 0px 0px)`;
  wipe(empty.img, tH - 0.1, { dir: 't', d: 0.8 }); sfx('whoosh', tH - 0.1, { g: 0.4 });
  tl.set(empty.img, { clipPath: HALF }, tH + 0.7);   // wipe 刷完会把裁剪改成「整张图」：这里改回上半张，否则翻倍时下半张早就露着，「翻一倍」什么也看不出来
  const gl = P.gloss(world, GX, 480, 900, '哈希表', '一种按键查找的结构：一排格子（桶），<br>每个键算出一个数，按这个数直接落进其中一格。');
  show(gl, tH + 0.4, { x: -16, y: 0 });
  // 一格 = 一个桶：放大镜式的引出
  const tBk = T('a7', '一排格子');
  const emptyHi = P.board(world, GX, 210, { s: 5, empty: true, name: '每一格是一个桶', color: () => C.dusk70 });
  emptyHi.img.style.clipPath = HALF;
  fromTo(emptyHi.img, T('a7', '每一格') - 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); to(emptyHi.img, T('a8', '每个键') - 0.3, { autoAlpha: 0, duration: 0.5 });
  const [zx, zy, zs] = empty.rect(0);
  const zoomCell = P.box(world, zx - 2, zy - 2, zs + 4, zs + 4, `border:2px solid ${C.white}`);
  const zoomBig = P.blk(world, 'ghost', GX + 120, 120, 140, 70, '一个桶', 26); zoomBig.style.borderColor = C.white; zoomBig.style.color = C.white;
  const zl = P.line(ovTop, `M${zx + zs / 2} ${zy - 2} L ${GX + 120} 160`, 'ink', { w: 2 });
  show(zoomCell, tBk - 0.2, { y: 0, s: 2 }); draw(zl, tBk, 0.35); show(zoomBig, tBk + 0.2, { x: -12, y: 0 });

  /* 算桶号：user:2050 → SipHash → 64 位哈希值 → 取低 13 位 → 第 3271 号桶（a8–a10） */
  const tP0 = T('a8', '哈希值') - 0.8;
  [zoomCell, zoomBig, gl].forEach((e) => hide(e, tP0 - 0.3, { y: 0, d: 0.3 })); hide(zl, tP0 - 0.3, { y: 0, d: 0.3 });
  const PX = 470, PW = 360;
  const steps = [['user:2050', 'line'], ['SipHash', 'dark'], ['64 位哈希值', 'dark'], ['除以 4,096，余 3,271', 'dark'], [`第 ${B.alice} 号桶`, 'red']];
  const stepEls = steps.map(([s1, cls], i) => P.blk(world, cls + ' mono', PX, 290 + i * 118, PW, 70, s1, i === 3 ? 27 : 30));
  const conn = [0, 1, 2, 3].map((i) => P.line(ov, `M${PX + PW / 2} ${360 + i * 118} L ${PX + PW / 2} ${408 + i * 118}`, 'ink', { w: 3 }));
  show(stepEls[0], tP0, { x: -20, y: 0 });
  const tHash = T('a8', '哈希值');
  [1, 2].forEach((i) => { draw(conn[i - 1], tHash - 0.5 + (i - 1) * 0.35, 0.25); show(stepEls[i], tHash - 0.35 + (i - 1) * 0.35, { y: -10 }); });
  const tMod = T('a8b', '除以桶数'), tPick = T('a8b', '几号桶');
  draw(conn[2], tMod - 0.25, 0.25); show(stepEls[3], tMod - 0.1, { y: -10 });
  draw(conn[3], tPick - 0.3, 0.25); slam(stepEls[4], tPick, { from: 1.25 }); sfx('pop', tPick, { g: 0.5 });
  const [bx, by] = empty.at(B.alice);
  const [ax0, ay0, as0] = empty.rect(B.alice);
  const aCell = P.box(world, ax0, ay0, as0, as0, `background:${C.red}`);
  const aRing = P.ring(world, bx, by, 9);
  const toB = P.line(ovTop, `M${PX + PW} ${290 + 4 * 118 + 35} C ${PX + PW + 60} ${290 + 4 * 118 + 35}, ${bx - 120} ${by + 80}, ${bx - 10} ${by + 6}`, 'red', { w: 2.5, arrow: true });
  arrowIn(toB, tPick + 0.15, 0.6); appear(aCell, tPick + 0.6); show(aRing, tPick + 0.6, { y: 0, s: 2, d: 0.4 });
  // 查找时再算一遍：流程再亮一次
  const tAgain = T('a10', '再算一遍');
  stepEls.slice(1, 4).forEach((e, i) => { tl.fromTo(e, { borderColor: C.white, backgroundColor: C.dusk70 }, { borderColor: C.dusk70, backgroundColor: C.dusk, duration: 0.9, ease: 'power2.out', immediateRender: false }, tAgain + i * 0.18); });
  tl.fromTo(aRing, { scale: 1.8 }, { scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, T('a10', '那个桶'));
  // 第二次查找：一个点沿着那条线走到桶里
  const runner = P.box(world, 0, 0, 24, 24, `background:${C.red};border-radius:50%`);
  const tr0 = T('a10', '再算一遍'), tr1 = Math.max(tr0 + 0.8, T('a10', '那个桶'));
  F((t) => { const k = clamp((t - tr0) / (tr1 - tr0)); const on = t > tr0 && t < tr1 + 0.3; runner.style.opacity = on ? 1 : 0; if (!on) return; const L0 = toB.getTotalLength(), p = toB.getPointAtLength(ease.io3(k) * L0); runner.style.left = (p.x - 12) + 'px'; runner.style.top = (p.y - 12) + 'px'; });

  /* 链：两个键落进同一个桶（a11–a11b） */
  const tCh = T('a11', '同一个桶');
  stepEls.forEach((e, i) => exit(e, tCh - 0.6 + i * 0.03, { x: -30, d: 0.35 })); conn.forEach((e) => hide(e, tCh - 0.6, { y: 0, d: 0.3 })); hide(toB, tCh - 0.6, { y: 0, d: 0.3 });
  const keysIn = (b, mod = 8192) => B.order.map((v, i) => (v % mod === b ? 'user:' + (i + 1) : null)).filter(Boolean);
  const cnt4 = P.countsAfter(4096, 4096);   // 翻倍前：4,096 个桶里每个桶的键数（K07 的桶号对 4096 取余）
  const lb4 = cnt4.indexOf(Math.max(...cnt4)), lk4 = keysIn(lb4, 4096);   // 最长的那条链：第 3813 号桶，6 个键
  const lb = B.longest.bucket, [lx, ly] = empty.at(lb);   // 翻倍后这 6 个键在第 7909 号桶
  const chainY = 760, tLong = T('a11b', '链长了');
  const [lx4, ly4] = empty.at(lb4);
  const rCh = P.ring(world, lx4, ly4, 9, C.white);
  show(rCh, tCh - 0.2, { y: 0, s: 2, d: 0.4 });
  const chBg = P.box(world, 456, chainY - 14, 652, 98, `background:${C.dusk90};border-radius:10px`); chBg.dataset.overlapOk = ''; world.insertBefore(chBg, world.firstChild);
  wipe(chBg, T('a11', '一条链') - 0.3, { dir: 'l', d: 0.5 });
  tl.fromTo(chBg, { width: 652 }, { width: 1400, duration: 1.1, ease: 'power2.inOut', immediateRender: true }, tLong - 0.3);   // 底条跟着链变长：只有两个键时不留一长条空槽
  const chCell = P.blk(world, 'dark mono', 470, chainY, 220, 70, `${lb4} 号桶`, 26);
  show(chCell, tCh, { x: -16, y: 0 });
  tl.fromTo(chCell, { backgroundColor: C.red }, { backgroundColor: C.dusk, duration: 1.0, immediateRender: false }, tCh + 0.4);
  P.litText(tl, [[chCell, C.white]], tCh + 0.4, C.red, C.dusk, 1.0);   // 底色与字色同时渐变会经过一段两者都读不出来的中间帧：字色改成跳变
  // 链上的键：a11 先到两个（两个键落进同一个桶），a11b 再到四个（同一条链越接越长）
  const tK2 = T('a11', '两个键') + 0.3;
  const kT = (i) => (i < 2 ? tK2 + i * 0.4 : tLong - 0.2 + (i - 2) * 0.3);
  const kEls = lk4.map((k, i) => {
    const x = 760 + i * 172;
    const e = P.blk(world, 'dark mono', x, chainY, 152, 70, k, 22);
    const ar = P.line(ov, `M${x - 20} ${chainY + 35} L ${x - 3} ${chainY + 35}`, 'ink', { w: 2.5, arrow: true });
    arrowIn(ar, kT(i) - 0.1, 0.25); slide(e, kT(i), { x: -20, d: 0.4 });
    return { e, ar };
  });
  // 沿链比对：桶和链上的键依次亮白（白底时字换成深色，底色暗到两边都够读时换回白字）
  const lit = (e, t) => { tl.fromTo(e, { backgroundColor: C.white }, { backgroundColor: C.dusk, duration: 0.7, immediateRender: false }, t); P.litText(tl, [[e, C.white]], t, C.white, C.dusk, 0.7); };
  [chCell, kEls[0].e, kEls[1].e].forEach((e, i) => lit(e, T('a11', '连成') + 0.1 + i * 0.3));
  // 链长了：沿着链一个一个比对过去，每比一个跳出一个序号（1 … 6），不写「最坏要比对 6 次」
  const tHop = tLong + 0.05;   // 「链长了」一开口就开始逐个比对：6 个序号在 a11c 句首前跳完
  const hops = kEls.map(({ e }, i) => { const n = P.txt(world, 760 + i * 172, chainY - 50, String(i + 1), 'num', `width:152px;text-align:center;font-size:44px;line-height:1;color:${C.white}`); show(n, tHop + i * 0.3, { y: 14, s: 1.5, d: 0.3 }); sfx1('tick', tHop + i * 0.3, { g: 0.28 }); lit(e, tHop + i * 0.3); return n; });
  // 序号在 a11c 句首撤掉（下面要摆「键写满」的计数）；整条链留到「翻一倍」之前（a11 句首到 a11c 的「翻一倍」，约 7 秒）
  const tChOff = T('a11c', '翻一倍') - 0.3;
  hops.forEach((e, i) => hide(e, T('a11c', '键和桶') - 0.1 + i * 0.02, { y: 0, d: 0.25 }));
  [chCell, chBg, rCh, ...kEls.flatMap(({ e, ar }) => [e, ar])].forEach((e, i) => hide(e, tChOff + (i % 6) * 0.02, { y: 0, d: 0.3 }));

  /* 翻倍（a11c）：键写满 4,096 个（键 = 桶）→ 桶阵自己长大一倍 → 键从上往下逐个桶搬进新表（a12） */
  const tKb = T('a11c', '键和桶'), tDb = T('a11c', '翻一倍'), tDist = T('a13', '不空的桶');
  const keysL = P.txt(world, 470, 248, '键 4,096 = 桶 4,096', 'nw', `font-size:32px;color:${C.white};font-weight:700`);
  const brk = (y0, y1) => P.line(ovTop, `M${GX - 14} ${y0} L ${GX - 24} ${y0} L ${GX - 24} ${y1} L ${GX - 14} ${y1}`, 'ink', { w: 2.5 });
  const brk1 = brk(214, 426), brk2 = brk(432, 645);
  const halfL = P.txt(world, GX - 262, 300, '4,096 个桶', 'nw', `width:226px;text-align:right;font-size:32px;color:${C.white}`);
  const fullL = P.txt(world, GX - 262, 518, '8,192 个桶', 'nw', `width:226px;text-align:right;font-size:32px;color:${C.white}`);
  show(keysL, tKb, { y: 8 }); draw(brk1, tKb + 0.1, 0.35); show(halfL, tKb + 0.2, { x: -12, y: 0 });
  // 键写满：上半个桶阵按 4,096 个桶的分布亮起来（与刚才那条 6 个键的链是同一张表）
  const mig = (m, n = 4096) => { const a = new Array(8192).fill(0); for (let i = 0; i < n; i++) { const v = B.order[i], o = v & 4095; a[o < m ? v : o]++; } return a; };   // 翻倍前：前 n 个键对 4,096 取余；翻倍后：旧桶 0…m-1 里的键已搬进新表（桶号不变或 +4,096）
  const STAGES = [1024, 2048, 3072, 4096];
  const st4 = STAGES.map((n) => { const g = P.board(world, GX, 210, { s: 5, counts: mig(0, n), name: `写入 ${n} 个键后的桶` }); g.img.style.clipPath = HALF; return g; });
  const tFill = tKb + 0.2, dur = Math.max(1.0, tDb - 0.2 - tFill);
  st4.forEach((g, i) => { fromTo(g.img, tFill + dur * (i / STAGES.length), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none' }); });
  const kc = P.txt(world, GX, 670, '0', 'num', `font-size:44px;color:${C.white}`);
  const kcL = P.txt(world, GX + 200, 684, '个键写入', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(kc, tFill, { y: 8 }); show(kcL, tFill, { y: 8 });
  countTo(kc, 0, 4096, tFill, dur);
  sfx1('tick', tFill, { g: 0.35, p: 0.3 });   // 键写满 4,096 个
  // 翻一倍：下半张（另外 4,096 个桶）从上到下铺开
  tl.fromTo(lower.img, { clipPath: `inset(${empty.h}px 0px 0px 0px)` }, { clipPath: `inset(${CUT}px 0px 0px 0px)`, duration: 0.8, ease: 'power2.inOut', immediateRender: true }, tDb);
  sfx('whoosh', tDb, { g: 0.35 });
  draw(brk2, tDb + 0.2, 0.35); show(fullL, tDb + 0.3, { x: -12, y: 0 });
  tl.set(empty.img, { clipPath: 'inset(0px 0px 0px 0px)' }, tDb + 0.85); tl.set(lower.img, { autoAlpha: 0 }, tDb + 0.85);   // 两半拼回整张图

  /* 搬键（a11c 末–a12）：旧桶按桶号从小到大逐个搬进新表；搬完就是 K07 的分布。之后是分布条（a13–a14） */
  const NM = 16, tM0 = tDb + 0.9, tM1 = Math.max(tM0 + 2.4, T('a12', '8192') - 0.4);
  const migEls = Array.from({ length: NM + 1 }, (_, i) => P.board(world, GX, 210, { s: 5, counts: mig(i * 256), name: `搬键 ${i}/${NM}` }).img);
  migEls.forEach((e, i) => { fromTo(e, tM0 + (tM1 - tM0) * (i / NM), { autoAlpha: 0 }, { autoAlpha: 1, duration: Math.min(0.3, (tM1 - tM0) / NM * 1.5), ease: 'none' }); });
  const migN = P.txt(world, GX, 736, '键不一口气搬完：旧桶从上往下，逐个搬进新表', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(migN, tM0, { y: 8 }); hide(migN, tDist - 0.3, { y: 0, d: 0.3 });
  sfx1('tick', tM0 + 0.1, { g: 0.3, p: 0.2 }); sfx1('tick', tM0 + (tM1 - tM0) / 2, { g: 0.3, p: 0.2 });   // 搬键
  [keysL, brk1, brk2, halfL, fullL].forEach((e) => hide(e, tDist - 0.3, { y: 0, d: 0.3 }));   // 两半的标注留到分布条出现之前（a12 说的就是「有 8192 个桶」）
  // 分布：0 到 6 个键的桶各有多少
  const dist = B.dist, KMAX = 6, HX = 470, BASE = 830, HMAX = 120;
  const bars = [];
  for (let k = 0; k <= KMAX; k++) {
    const n = dist[k] || 0, hh = n ? Math.max(3, Math.round(Math.sqrt(n / 5000) * HMAX)) : 0;
    const x = HX + k * 190;
    const bar = P.box(world, x, BASE - hh, 140, hh + 2, `background:${k === 0 ? C.dusk90 : BOARD.shade[Math.min(k, 6)]};border-radius:3px`);   // 与桶阵里每一格同色：看到多亮的格子，就知道它有几个键
    const lab = P.txt(world, x, BASE + 10, `${k} 个键的桶`, 'nw', `font-size:28px;color:${C.dusk30}`);
    const val = P.txt(world, x, BASE + 40, fmt(n), 'num', `font-size:34px;color:${k === 1 ? C.white : C.dusk30}`);
    countTo(val, 0, n, T('a13', '不空的桶') + 0.2, 2.2);
    bars.push(bar, lab, val);
  }
  [kc, kcL].forEach((e) => hide(e, tDist - 0.5, { y: 0, d: 0.3 }));   // 计数留到分布条出现之前
  bars.forEach((e, i) => show(e, tDist - 0.3 + Math.floor(i / 3) * 0.07, { y: 14 }));
  const oneG = P.board(world, GX, 210, { s: 5, counts: P.countsAfter(4096), name: '只有一个键的桶', color: (i, k) => (k === 1 ? C.white : k === 0 ? BOARD.empty : C.dusk70) });
  fromTo(oneG.img, T('a13', '键数不同') - 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }); to(oneG.img, T('a14', '最长') - 0.2, { autoAlpha: 0, duration: 0.4 });
  const used = B.used;
  const usedL = P.txt(world, HX, 668, `不空的桶 ${fmt(used)} 个，平均每个 ${(4096 / used).toFixed(2)} 个键`, 'nw', `font-size:28px;color:${C.dusk30}`);
  show(usedL, tDist + 0.6, { y: 8 });
  // 最长的一条链
  const tMax = T('a14', '6 个');
  const r6b = P.ring(world, lx, ly, 9, C.white); show(r6b, tMax - 0.2, { y: 0, s: 2, d: 0.4 });
  const dots = (n, col) => Array.from({ length: n }, () => `<i style="display:inline-block;width:14px;height:14px;margin-left:6px;border-radius:3px;background:${col};vertical-align:middle"></i>`).join('');   // 桶里有几个键：画成几个小方点，不写「6 个键」
  const maxTag = P.tag(world, 'dark', lx + 16, ly - 50, `${lb} 号桶${dots(6, C.white)}`); if (lx > 1500) { maxTag.style.left = ''; maxTag.style.right = (1920 - lx + 24) + 'px'; } slide(maxTag, tMax, { x: -16 });   // 靠右的桶：标签排在桶的左侧，不盖住这一格
  sfx1('pop', tMax, { g: 0.4, p: 0.4 });
  to(bars[3 * 6], tMax, { background: C.white, duration: 0.3 });
  // 只有一个键的桶最多：那一条亮起来；比对一两次就够，两个键的那一条也亮
  to(bars[3 * 1], T('a15', '用键查找'), { background: C.red, duration: 0.3 }); to(bars[3 * 2], T('a15', '一两次'), { background: C.redSoft, duration: 0.3 });
  // Alice 的桶里只有她
  const tOne = T('a14b', '只有她一个');
  hide(maxTag, Tend('a14b') + 0.1, { y: 0, d: 0.3 }); hide(r6b, Tend('a14b') + 0.1, { y: 0, d: 0.3 });   // 最长那条链的标注留到「Alice 的桶里只有她一个」说完，两处可以对照
  tl.fromTo(aRing, { scale: 2.2 }, { scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, tOne - 0.4);
  const aT2 = P.tag(world, 'red', bx + 16, by - 50, `${B.alice} 号桶${dots(1, C.midnight)}`); slide(aT2, tOne - 0.2, { x: -16 });
  sfx1('pop', tOne - 0.2, { g: 0.4, p: 0.4 });
  const once = P.res(world, 1480, 652, '比对 1 次', 'red'); once.style.fontSize = '44px'; once.style.padding = '12px 30px'; slam(once, T('a15', '一两次'), { from: 1.3 }); sfx('thud', T('a15', '一两次'), { g: 0.45 });
  // 收尾：Alice 的那一格带到下一章（下一章从这一格放大）
  to(aliceKey, Tend('a15') + 0.3, { opacity: 0.5, duration: 0.6 });

  world.appendChild(ovTop);   // 这些引线要画在内存板之上

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('a4', '一个应用', [100, 270, 420, 580]),
    S('a11', '一条链', [lx4 - 170, ly4 - 120, 340, 240]),
    S('a13', '一个键', [600, 650, 560, 310]),
    S('a0', '发布', [100, 110, 1720, 700]),
    [T('a5', 'user:2050') + 0.8, [1020, 500, 720, 220]],
    S('a0', '8.12', [100, 110, 1720, 700]),
    S('a0', '2026', [100, 110, 1720, 700]),
    S('a4', '4096', [1020, 230, 680, 680]),
    S('a4', '每人', [100, 270, 420, 580]),
    S('a5', 'user:2050', [100, 520, 1660, 130]),
    S('a5', 'Alice', [1020, 860, 520, 90]),
    S('a1', 'B 树', [860, 280, 980, 440]),
    S('a1b', '少读', [1400, 280, 440, 150]),   // 只框住计数标签：第三个「中间页」不在焦点里，免得一页亮、三页暗
    S('a2', '内存', [440, 280, 1400, 420]),
    S('a6', '哈希表', [440, 190, 1360, 480]),
    S('a7', '一排格子', [440, 100, 1360, 560]),
    S('a7', '桶', [860, 190, 940, 480]),
    S('a8', '哈希值', [450, 270, 400, 380]),
    S('a8b', '除以桶数', [450, 620, 400, 130]),
    S('a8b', '几号桶', [450, 360, 950, 500]),
    S('a10', '再算一遍', [450, 270, 400, 620]),
    S('a10', '那个桶', [bx - 160, by - 110, 320, 220]),
    S('a11', '同一个桶', [450, 700, 1420, 170]),
    S('a11b', '链长了', [450, 700, 1420, 170]),
    S('a11b', '查找', [450, 700, 1420, 170]),
    S('a11c', '键和桶', [450, 190, 1300, 480]),
    S('a11c', '翻一倍', [600, 190, 1120, 480]),
    S('a12', '写完', [860, 190, 940, 600]),
    S('a12', '8192', [600, 190, 1120, 480]),
    S('a13', '键数不同', [860, 190, 940, 540]),
    S('a13', '不空的桶', [450, 650, 1400, 310]),
    S('a14', '6 个', [Math.min(lx - 170, 1500), ly - 110, 340, 220]),
    S('a14b', '只有她', [bx - 170, by - 110, 340, 220]),
    S('a15', '用键', [450, 650, 1340, 280]),
    S('a15', '一两次', [600, 650, 560, 310]),
    [Tend('a15') + 0.3, null],
  ]);
});
