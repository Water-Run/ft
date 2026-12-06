// 03 增：一条 HSET 写入 → 桶里挂一个对象（键名、值的类型）→ 值是一段 27 字节，一项挨着一项 → 每项前面一个字节标明类型和长度，42 直接编码 → 紧凑格式的代价：字段名每人一份 → 这个键占 55 字节
// 主画面是 Alice 那 27 个真实字节（L03）：从桶里那一格拉出对象，再从对象拉出字节条，之后一直在场，标注一层层叠上去。
scene('insert', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  const ovTop = overlay(world);   // 压在内存板之上的引线：场景建完后挪到 world 的最后（见本文件末尾）
  P.crumb(world, s, '', c0 + 0.1);

  /* 终端：注册时写入 */
  const term = P.term(world, 120, 130, 980, 150);
  term.el.style.fontSize = '30px';
  wipe(term.el, c0 + 0.1, { dir: 'l', d: 0.5 });
  const tCmd = Math.min(T('b1', 'HSET') - 0.6, L.cues.b1.start + 0.3);
  term.line('HSET user:2050 name Alice age 42', tCmd, { type: true, cps: 24, cursorUntil: T('b2', 'name') - 0.2 });
  term.line('(integer) <span class="v">2</span>', T('b2', '两个字段'));
  // 命令里的两个字段名：下面衬一条（等宽 30px，每字 18px）
  const cmdX = (col) => 120 + 32 + col * 18, cmdY = 130 + 24 + 42;
  const u1 = P.box(world, cmdX(16 + 15), cmdY, 4 * 18, 8, `background:${C.red}`), u2 = P.box(world, cmdX(16 + 26), cmdY, 3 * 18, 8, `background:${C.red}`);
  wipe(u1, T('b2', 'name'), { dir: 'l', d: 0.3 }); wipe(u2, T('b2', 'age'), { dir: 'l', d: 0.3 });
  // 写下的两个字段：各成一块，Redis 建对象时收进去
  const fN = P.blk(world, 'dark mono', 120, 330, 340, 90, 'name → Alice', 32), fA = P.blk(world, 'dark mono', 500, 330, 300, 90, 'age → 42', 32);
  [fN, fA].forEach((e) => { e.style.background = C.dusk70; e.style.color = C.white; });
  slide(fN, T('b2', 'name'), { y: -30, d: 0.4 }); slide(fA, T('b2', 'age'), { y: -30, d: 0.4 });
  [fN, fA].forEach((e, i) => to(e, T('b3', '对象') - 0.5 + i * 0.08, { x: 300 - i * 200, autoAlpha: 0, scale: 0.6, duration: 0.5, ease: 'power2.in' }));

  /* 桶阵缩略：Alice 的那一格（上一章带过来） */
  const g = P.board(world, 1250, 130, { s: 3, name: '8192 个桶' });   // 541 × 285
  g.img.style.opacity = 0.75;
  const [bx, by] = g.at(B.alice);
  const cell = P.box(world, bx - 3, by - 3, 6, 6, `background:${C.red}`);
  const ring = P.ring(world, bx, by, 8);
  show(g.img, c0 + 0.2, { y: 0, a: 0.75 }); appear(cell, c0 + 0.2); show(ring, c0 + 0.4, { y: 0, s: 2, d: 0.4 });
  const gL = P.txt(world, 1250, 430, `${B.alice} 号桶`, 'mono', `font-size:28px;color:${C.redSoft}`); show(gL, c0 + 0.5, { y: 8 });

  /* 对象：对象头（类型、编码…）+ 内嵌的键名，指向值 */
  const OY = 330;
  const obj = h('div', 'abs', world); px(obj, 120, OY);
  const oHead = P.blk(obj, 'dark', 0, 0, 520, 96, '', 26);
  oHead.innerHTML = `<div style="text-align:left;line-height:1.35"><div style="font-size:28px;color:${C.dusk30};font-weight:500">对象头 · 16 字节</div><div class="mono" style="font-size:28px">type=hash  encoding=listpack</div></div>`;
  const oKey = P.blk(obj, 'line mono', 530, 0, 290, 96, 'user:2050', 34);
  const oPtr = P.blk(obj, 'dark mono', 830, 0, 170, 96, 'ptr →', 30);
  obj.dataset.name = 'Alice 的对象';
  const tObj = T('b3', '对象');
  const fromCell = P.line(ovTop, `M${bx} ${by + 8} C ${bx} 300, 700 ${OY - 60}, 600 ${OY - 4}`, 'red', { w: 2.5, arrow: true });
  arrowIn(fromCell, tObj - 0.4, 0.6);
  wipe(oHead, tObj - 0.1, { dir: 'l', d: 0.45 });
  slide(oKey, T('b3', '键名'), { x: -30 });
  fromTo(oHead.firstChild, T('b3', '类型'), { color: C.dusk10 }, { color: C.white, duration: 0.3 });
  const typeHl = P.box(world, 120 + 24, OY + 52, 200, 34, `border-bottom:3px solid ${C.red}`);
  show(typeHl, T('b3', '类型'), { y: 0, d: 0.3 });
  show(oPtr, T('b3', '类型') + 0.4, { x: -16, y: 0 });

  /* 值：27 个字节 */
  const BY = 540;
  const lp = P.bytes(world, 120, BY, { size: 52 });
  const tLp = T('b6', '27 个字节');
  appear(lp.el, tLp - 0.45); lp.spans.forEach((sp, i) => show(sp, tLp - 0.4 + i * 0.035, { y: -16, d: 0.35 }));
  const ptrLine = P.line(ov, `M${120 + 915} ${OY + 96} C ${120 + 830} ${OY + 150}, 300 ${BY - 60}, 260 ${BY - 6}`, 'ink', { w: 2.5, arrow: true });
  arrowIn(ptrLine, tLp - 0.6, 0.5);
  const lenTag = P.tag(world, 'dark', 120 + lp.width - 220, BY - 56, '27 字节，连续'); slide(lenTag, tLp + 0.6, { y: -10 });
  // 四项依次亮起（b7）：name、Alice、age、42
  const seg = D.listpack.parts;
  const tItems = [T('b7', 'name'), T('b7', 'Alice'), T('b7', 'age'), T('b7', '42')];
  lp.labels.forEach((lb, k) => show(lb, k < 2 ? tLp + 0.3 : (k === 6 ? tItems[3] + 0.3 : tItems[k - 2]), { y: 8 }));
  // 念到哪一项，那一项连同一个框抬起一点、亮着；念到「一项挨着一项」时四项一起落回原处，四个框并成一个长框：它们本来就连在一起
  const tJoin = Math.max(tItems[3] + 0.6, T('b7', '挨着') - 0.1);
  const hlBox = (from, to_) => P.box(world, 120 + lp.spans[from].offsetLeft - 3, BY - 3, lp.spans[to_].offsetLeft + lp.sz - lp.spans[from].offsetLeft + 6, Math.round(lp.sz * 1.08) + 6, `border:3px solid ${C.white};border-radius:4px`);
  [2, 3, 4, 5].forEach((k, j) => {
    const p = seg[k];
    const hl = hlBox(p.from, p.from + p.len - 1); hl.style.borderWidth = '4px';
    show(hl, tItems[j], { y: 0, d: 0.2 }); hide(hl, tJoin, { y: 0, d: 0.3 });
    const its = lp.spans.slice(p.from, p.from + p.len);
    to(its, tItems[j], { y: -12, duration: 0.25, ease: 'power2.out' }); to(its, tJoin, { y: 0, duration: 0.3 });
    to(hl, tItems[j], { y: -12, duration: 0.25, ease: 'power2.out' });
  });
  const joined = hlBox(seg[2].from, seg[5].from + seg[5].len - 1);
  show(joined, tJoin + 0.2, { y: 0, d: 0.3 }); hide(joined, Tend('b7') + 0.5, { y: 0, d: 0.4 });
  // 每一项前面的那个字节（b9）：84 = 短字符串、长 4；85 = 长 5；83 = 长 3；2a 01 = 小整数 42
  const tHd = T('b9', '每一项');
  const cols0 = lp.spans.map((e) => e.style.background);
  // 「长度」：每个类型字节管着后面几个字节，框出来
  [[7, 4], [13, 5], [20, 3]].forEach(([i0, n], j) => {
    const a = lp.spans[i0], b = lp.spans[i0 + n - 1];
    const rg = P.box(world, 120 + a.offsetLeft - 2, BY - 2, b.offsetLeft + lp.sz - a.offsetLeft + 4, Math.round(lp.sz * 1.08) + 4, `border:3px solid ${C.yellow};border-radius:4px`); rg.dataset.overlapOk = '';
    fromTo(rg, T('b9', '长度') + j * 0.15, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); to(rg, T('b10', '小整数') - 0.2, { autoAlpha: 0, duration: 0.4 });
  });
  const HEAD = [[6, '84', '字符串，长 4'], [12, '85', '字符串，长 5'], [19, '83', '字符串，长 3']];
  const hdEls = [];
  HEAD.forEach(([i, b, what], j) => {
    const sp = lp.spans[i];
    const mark = P.box(world, 120 + sp.offsetLeft - 3, BY - 3, lp.sz + 6, Math.round(lp.sz * 1.08) + 6, `border:3px solid ${C.yellow};border-radius:4px`);
    show(mark, tHd + j * 0.25, { y: 0, s: 1.4, d: 0.35 });
    tl.fromTo(sp, { backgroundColor: cols0[i] }, { backgroundColor: C.yellow, color: C.midnight, duration: 0.3, immediateRender: false }, tHd + j * 0.25);
    tl.to(sp, { backgroundColor: cols0[i], color: C.white, duration: 0.5 }, T('b10', '小整数') - 0.2);
    const ex = P.txt(world, 120, 690 + j * 52, `<span class="mono" style="color:${C.yellow}">${b}</span>　${what}`, 'nw', `font-size:30px;color:${C.dusk10}`);
    show(ex, tHd + 0.2 + j * 0.25, { x: -12, y: 0 });
    hdEls.push(mark, ex);
  });
  const i42 = seg[5].from;
  const m42 = P.box(world, 120 + lp.spans[i42].offsetLeft - 3, BY - 3, lp.sz + 6, Math.round(lp.sz * 1.08) + 6, `border:3px solid ${C.red};border-radius:4px`);
  const tSm = T('b10', '小整数');
  show(m42, tSm, { y: 0, s: 1.4, d: 0.35 });
  const ex42 = P.txt(world, 120, 690 + 3 * 52, `<span class="mono" style="color:${C.redSoft}">2a</span>　就是 42：0x2a = 42，数值直接写在这个字节里`, 'nw', `font-size:30px;color:${C.dusk10}`);
  show(ex42, tSm + 0.2, { x: -12, y: 0 }); sfx('blip', tSm, { g: 0.4 });
  const exBg = P.box(world, 106, 690 + 3 * 52 - 6, 860, 2 * 52 + 4, `background:${C.dusk90};border-radius:8px`); exBg.dataset.overlapOk = ''; world.insertBefore(exBg, world.firstChild);
  wipe(exBg, tSm - 0.1, { dir: 'l', d: 0.5 }); hdEls.push(exBg);
  const bits = P.txt(world, 120, 690 + 4 * 52, '<span class="mono" style="color:#fff">0x2a = 0 0101010</span>　开头是 0：后 7 位就是数值', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(bits, T('b10', '直接编码'), { x: -12, y: 0 });
  '00101010'.split('').forEach((bit, i) => { const e = P.blk(world, 'mono', 1120 + i * 54, 690 + 3 * 52 - 4, 48, 52, bit, 28); e.style.background = i === 0 ? C.dusk70 : (bit === '1' ? C.yellow : C.dusk90); e.style.color = bit === '1' && i ? C.midnight : C.white; show(e, T('b10', '直接编码') + i * 0.04, { y: -14, d: 0.25 }); hide(e, T('b11', '字段少') - 0.3 + i * 0.02, { y: 0, d: 0.3 }); });   // listpack 的注解出来之前先收
  const backlen = P.txt(world, 1000, 690, '每项末尾还有一个字节记这一项的长度，倒着读时用', 'wrap', `font-size:28px;color:${C.dusk30};width:760px`);
  show(backlen, T('b9', '长度'), { y: 8 });
  keyed(backlen).at(T('b11', '紧凑格式'), { html: `写入 4,096 个用户后，used_memory 多了 ${fmt(D.mem.after - D.mem.before)} 字节` });
  // 紧凑格式的名字与条件（b11）
  const tCp = T('b11', '字段少') + 0.2;
  const lpName = P.gloss(world, 1000, 770, 840, 'listpack', '这种紧凑格式的名字：几项挨着写进一段连续内存。<br>哈希的字段不超过 512 个、每个值不超过 64 字节时用它。', 'listpack');
  show(lpName, tCp - 0.2, { x: -16, y: 0 });
  // 整段值是一块连续的内存：下面衬一条红线
  const whole = P.box(world, 120, BY + Math.round(lp.sz * 1.08) + 46, lp.width, 6, `background:${C.red}`); wipe(whole, T('b11', 'Redis'), { dir: 'l', d: 0.8 });
  const slab = P.box(world, 108, BY - 12, lp.width + 24, Math.round(lp.sz * 1.08) + 24, `background:${C.dusk90};border-radius:8px`); slab.dataset.overlapOk = '';
  world.insertBefore(slab, world.firstChild); wipe(slab, T('b11', '紧凑格式') - 0.2, { dir: 'l', d: 0.6 });

  /* 代价：字段名每个用户都要存一遍（b12–b12b） */
  const tCost = T('b12', '字段名') - 0.5;
  [...hdEls, m42, ex42, bits, backlen, lpName, typeHl, whole, slab].forEach((e, i) => hide(e, tCost - 0.2 + (i % 5) * 0.03, { y: 0, d: 0.3 }));
  // 其他用户的值：name、50 字节的演示名字、age、年龄；name、age 两段与 Alice 的一样
  const others = [['user:2049', 50], ['user:2051', 50], ['user:2052', 50]];
  const rowsO = [];
  others.forEach(([k, n], j) => {
    const y = 690 + j * 72;
    const kl = P.txt(world, 120, y + 12, k, 'mono', `font-size:30px;color:${C.dusk30}`);
    const r = h('div', 'abs nw', world); px(r, 320, y);
    const blkS = (w, txt, bg, fg) => { const e = h('span', '', r, txt); css(e, { display: 'inline-block', width: w + 'px', height: '52px', lineHeight: '52px', textAlign: 'center', background: bg, color: fg || C.white, marginRight: '8px', borderRadius: '3px', font: '600 26px Mono' }); return e; };
    blkS(6 * 20, 'name', C.red, C.midnight); blkS(52 * 20, `User${k.slice(5).padStart(5, '0')}-abc…MN（50 字节）`, C.dusk); blkS(5 * 20, 'age', C.red, C.midnight); blkS(2 * 20 + 20, String(18 + (parseInt(k.slice(5)) % 63)), C.dusk);
    show(kl, tCost + 0.2 + j * 0.15, { x: -12, y: 0 }); wipe(r, tCost + 0.25 + j * 0.15, { dir: 'l', d: 0.5 });   // 等上面一层的注解退干净再进场
    rowsO.push(kl, r);
  });
  // Alice 自己的 name、age 两段也标红
  [2, 4].forEach((k) => { const p = seg[k]; for (let i = p.from; i < p.from + p.len; i++) to(lp.spans[i], T('b12', '每个用户'), { background: C.red, color: C.midnight, duration: 0.3 }); });
  const mongo = P.txt(world, 120, 912, 'MongoDB 一集：Alice 的文档 47 字节，其中 13 字节是字段名', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(mongo, T('b12b', 'MongoDB'), { y: 8 });
  // MongoDB：47 字节的文档里，13 字节是字段名（S03）
  const mw = 470, mb1 = P.box(world, 1000, 912, Math.round(mw * 34 / 47), 30, `background:${C.dusk70};border-radius:4px 0 0 4px`);
  const mb2 = P.box(world, 1000 + Math.round(mw * 34 / 47) + 3, 912, Math.round(mw * 13 / 47), 30, `background:${C.red};border-radius:0 4px 4px 0`);
  wipe(mb1, T('b12b', '每份文档'), { dir: 'l', d: 0.5 }); wipe(mb2, T('b12b', '字段名'), { dir: 'l', d: 0.4 });

  /* 这个键一共占多少（b13）：对象与键名 + 值 = 55 字节 */
  const tSum = T('b13', '55') - 0.6;
  const tOut3 = Math.min(tSum, T('b13', '对象')) - 0.5;
  rowsO.forEach((e, i) => hide(e, tOut3 + (i % 4) * 0.03, { y: 0, d: 0.3 })); [u1, u2].forEach((e) => hide(e, tOut3, { y: 0, d: 0.3 })); [mongo, mb1, mb2].forEach((e) => hide(e, tSum - 0.2, { y: 0, d: 0.3 }));   // MongoDB 的对照留到下一句的终端出来之前
  const mu = P.term(world, 120, 690, 760, 150);
  mu.el.style.fontSize = '30px';
  wipe(mu.el, tSum, { dir: 'l', d: 0.4 });
  mu.line('MEMORY USAGE user:2050', tSum + 0.1, { type: true, cps: 30, cursorUntil: T('b13', '55') - 0.1 });
  mu.line(`(integer) <span class="v">${D.mem.alice}</span>`, T('b13', '55') - 0.05);
  const SX = 960, SW = 800, part1 = Math.round(SW * (55 - 27) / 55);
  const s1 = P.box(world, SX, 720, part1, 64, `background:${C.dusk70};border-radius:6px 0 0 6px`);
  const s2 = P.box(world, SX + part1 + 4, 720, SW - part1 - 4, 64, `background:${C.redDeep};border-radius:0 6px 6px 0`);
  const s1L = P.txt(world, SX, 796, '对象与键名', 'nw', `font-size:28px;color:${C.dusk30}`);
  const s2L = P.txt(world, SX + part1 + 4, 796, '值 27 字节', 'nw', `font-size:28px;color:${C.dusk30}`);
  wipe(s1, T('b13', '对象'), { dir: 'l', d: 0.5 }); show(s1L, T('b13', '对象') + 0.2, { y: 8 });
  wipe(s2, T('b13', '键名') + 0.2, { dir: 'l', d: 0.5 }); show(s2L, T('b13', '键名') + 0.4, { y: 8 });
  const tot = P.txt(world, SX, 850, '55 字节', 'num', `font-size:64px;color:${C.white}`);
  slam(tot, T('b13', '55'), { from: 1.3 }); sfx('thud', T('b13', '55'), { g: 0.45 });
  const tHome = Tend('b13') + 0.4;
  [s1, s2].forEach((e) => { e.style.transformOrigin = '0 0'; to(e, tHome, { x: bx - SX - (e === s2 ? part1 + 4 : 0), y: by - 720, scale: 0.02, opacity: 0, duration: 0.9, ease: 'power2.in' }); });
  tl.fromTo(ring, { scale: 2.4 }, { scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, tHome + 0.8);

  world.appendChild(ovTop);   // 这些引线要画在内存板之上

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('b2', '两个字段', [100, 300, 1100, 140]),
    S('b3', 'Redis', [100, 300, 1100, 180]),
    S('b10', '直接编码', [100, 870, 1000, 90]),
    S('b1', '注册', [1220, 100, 600, 350]),
    S('b2', 'age', [1220, 100, 600, 350]),
    S('b12b', '字段名', [940, 860, 860, 110]),
    S('b1', 'HSET', [40, 80, 1140, 260]),
    S('b2', 'name', [40, 80, 1140, 260]),
    S('b3', '对象', [100, 300, 560, 180]),
    S('b3', '类型', [1230, 110, 580, 330]),
    S('b6', '27', [100, 520, 1600, 170]),
    S('b7', 'name', [100 + lp.segX[2], 460, lp.segX[3] - lp.segX[2] + 20, 260]),
    S('b7', 'Alice', [100 + lp.segX[3], 460, lp.segX[4] - lp.segX[3] + 20, 260]),
    S('b7', 'age', [100 + lp.segX[4], 460, lp.segX[5] - lp.segX[4] + 20, 260]),
    S('b7', '42', [100 + lp.segX[5], 460, lp.segX[6] - lp.segX[5] + 60, 260]),
    S('b9', '每一项', [100, 670, 860, 180]),
    S('b9', '长度', [980, 670, 820, 100]),
    S('b10', '小整数', [100, 820, 900, 150]),
    S('b11', '字段少', [980, 750, 820, 200]),
    S('b11', 'Redis', [100, 500, 1600, 230]),
    S('b12', '字段名', [100, 670, 1700, 240]),
    S('b12b', 'MongoDB', [100, 880, 1500, 80]),
    S('b13', '对象', [100, 670, 820, 200]),
    S('b13', '55', [940, 690, 860, 260]),
  ]);
});
