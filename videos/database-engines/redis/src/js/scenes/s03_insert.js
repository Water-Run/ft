// 03 增：一条 HSET 写入 → 桶里挂一个对象（键名、值的类型）→ 值是一段 27 字节，一项挨着一项 → 每项前面一个字节标明类型和长度，42 直接编码 → 紧凑格式的代价：字段名每人一份 → 这个键占 55 字节
// 主画面是 Alice 那 27 个真实字节（L03）：从桶里那一格拉出对象，再从对象拉出字节条，之后一直在场，标注一层层叠上去。
scene('insert', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  /* 终端：注册时写入 */
  const term = P.term(world, 120, 130, 980, 150);
  term.el.style.fontSize = '30px';
  wipe(term.el, c0 + 0.1, { dir: 'l', d: 0.5 });
  const tCmd = T('b1', 'HSET') - 0.6;
  term.line('HSET user:2050 name Alice age 42', tCmd, { type: true, cps: 24, cursorUntil: T('b2', 'name') - 0.2 });
  term.line('(integer) <span class="v">2</span>', T('b2', '两个字段'));

  /* 桶阵缩略：Alice 的那一格（上一章带过来） */
  const g = P.grid(world, 1250, 130, 3, 1, { name: '8192 个桶' });
  g.img.style.opacity = 0.75;
  const [bx, by] = g.at(B.alice);
  const cell = P.box(world, bx - 2, by - 2, 4, 4, `background:${C.red}`);
  const ring = P.ring(world, bx, by, 8);
  show(g.img, c0 + 0.2, { y: 0, a: 0.75 }); appear(cell, c0 + 0.2); show(ring, c0 + 0.4, { y: 0, s: 2, d: 0.4 });
  const gL = P.txt(world, 1250, 400, `${B.alice} 号桶`, 'mono', `font-size:26px;color:${C.red}`); show(gL, c0 + 0.5, { y: 8 });

  /* 对象：对象头（类型、编码…）+ 内嵌的键名，指向值 */
  const OY = 330;
  const obj = h('div', 'abs', world); px(obj, 120, OY);
  const oHead = P.blk(obj, 'dark', 0, 0, 520, 96, '', 26);
  oHead.innerHTML = `<div style="text-align:left;line-height:1.35"><div style="font-size:26px;color:${C.dusk50};font-weight:500">对象头 · 16 字节</div><div class="mono" style="font-size:24px">type=hash  encoding=listpack</div></div>`;
  const oKey = P.blk(obj, 'line mono', 530, 0, 290, 96, 'user:2050', 34);
  const oPtr = P.blk(obj, 'dark mono', 830, 0, 170, 96, 'ptr →', 30);
  obj.dataset.name = 'Alice 的对象';
  const tObj = T('b3', '对象');
  const fromCell = P.line(ov, `M${bx} ${by + 8} C ${bx} 300, 700 ${OY - 60}, 600 ${OY - 4}`, 'red', { w: 2.5, arrow: true });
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
  lp.spans.forEach((sp, i) => show(sp, tLp - 0.4 + i * 0.035, { y: -16, d: 0.35 }));
  const ptrLine = P.line(ov, `M${120 + 915} ${OY + 96} C ${120 + 830} ${OY + 150}, 300 ${BY - 60}, 260 ${BY - 6}`, 'ink', { w: 2.5, arrow: true });
  arrowIn(ptrLine, tLp - 0.6, 0.5);
  const lenTag = P.tag(world, 'dark', 120 + lp.width - 220, BY - 56, '27 字节，连续'); slide(lenTag, tLp + 0.6, { y: -10 });
  // 四项依次亮起（b7）：name、Alice、age、42
  const seg = D.listpack.parts;
  const tItems = [T('b7', 'name'), T('b7', 'Alice'), T('b7', 'age'), T('b7', '42')];
  lp.labels.forEach((lb, k) => show(lb, k < 2 ? tLp + 0.3 : (k === 6 ? tItems[3] + 0.3 : tItems[k - 2]), { y: 8 }));
  [2, 3, 4, 5].forEach((k, j) => {
    const p = seg[k];
    for (let i = p.from; i < p.from + p.len; i++) fromTo(lp.spans[i], tItems[j], { y: -10 }, { y: 0, duration: 0.35, ease: 'back.out(2)' });
  });
  // 每一项前面的那个字节（b9）：84 = 短字符串、长 4；85 = 长 5；83 = 长 3；2a 01 = 小整数 42
  const tHd = T('b9', '一个字节');
  const HEAD = [[6, '84', '字符串，长 4'], [12, '85', '字符串，长 5'], [19, '83', '字符串，长 3']];
  const hdEls = [];
  HEAD.forEach(([i, b, what], j) => {
    const sp = lp.spans[i];
    const mark = P.box(world, 120 + sp.offsetLeft - 3, BY - 3, lp.sz + 6, Math.round(lp.sz * 1.08) + 6, `border:3px solid ${C.yellow};border-radius:4px`);
    show(mark, tHd + j * 0.25, { y: 0, s: 1.4, d: 0.35 });
    const ex = P.txt(world, 120, 690 + j * 52, `<span class="mono" style="color:${C.yellow}">${b}</span>　${what}`, 'nw', `font-size:30px;color:${C.dusk10}`);
    show(ex, tHd + 0.2 + j * 0.25, { x: -12, y: 0 });
    hdEls.push(mark, ex);
  });
  const i42 = seg[5].from;
  const m42 = P.box(world, 120 + lp.spans[i42].offsetLeft - 3, BY - 3, lp.sz + 6, Math.round(lp.sz * 1.08) + 6, `border:3px solid ${C.red};border-radius:4px`);
  const tSm = T('b10', '小整数');
  show(m42, tSm, { y: 0, s: 1.4, d: 0.35 });
  const ex42 = P.txt(world, 120, 690 + 3 * 52, `<span class="mono" style="color:${C.red}">2a</span>　就是 42：0x2a = 42，数值直接写在这个字节里`, 'nw', `font-size:30px;color:${C.dusk10}`);
  show(ex42, tSm + 0.2, { x: -12, y: 0 }); sfx('blip', tSm, { g: 0.4 });
  const backlen = P.txt(world, 1000, 690, '每项末尾还有一个字节记这一项的长度，倒着读时用', 'wrap', `font-size:26px;color:${C.dusk50};width:760px`);
  show(backlen, tHd + 1.0, { y: 8 });
  // 紧凑格式的名字与条件（b11）
  const tCp = T('b11', '紧凑格式');
  const lpName = P.gloss(world, 1000, 770, 780, 'listpack', '这种紧凑格式的名字：几项挨着写进一段连续内存。哈希的字段不超过 512 个、每个值不超过 64 字节时用它。', 'listpack');
  show(lpName, tCp - 0.2, { x: -16, y: 0 });

  /* 代价：字段名每个用户都要存一遍（b12–b12b） */
  const tCost = T('b12', '字段名') - 0.5;
  [...hdEls, m42, ex42, backlen, lpName, typeHl].forEach((e, i) => hide(e, tCost - 0.2 + (i % 5) * 0.03, { y: 0, d: 0.3 }));
  // 其他用户的值：name、50 字节的演示名字、age、年龄；name、age 两段与 Alice 的一样
  const others = [['user:2049', 50], ['user:2051', 50], ['user:2052', 50]];
  const rowsO = [];
  others.forEach(([k, n], j) => {
    const y = 690 + j * 72;
    const kl = P.txt(world, 120, y + 12, k, 'mono', `font-size:28px;color:${C.dusk30}`);
    const r = h('div', 'abs nw', world); px(r, 320, y);
    const blkS = (w, txt, bg, fg) => { const e = h('span', '', r, txt); css(e, { display: 'inline-block', width: w + 'px', height: '52px', lineHeight: '52px', textAlign: 'center', background: bg, color: fg || C.white, marginRight: '8px', borderRadius: '3px', font: '600 26px Mono' }); return e; };
    blkS(6 * 20, 'name', C.red, C.midnight); blkS(52 * 20, `User${k.slice(5).padStart(5, '0')}-abc…MN（50 字节）`, C.dusk); blkS(5 * 20, 'age', C.red, C.midnight); blkS(2 * 20 + 20, String(18 + (parseInt(k.slice(5)) % 63)), C.dusk);
    show(kl, tCost + j * 0.15, { x: -12, y: 0 }); wipe(r, tCost + 0.05 + j * 0.15, { dir: 'l', d: 0.5 });
    rowsO.push(kl, r);
  });
  // Alice 自己的 name、age 两段也标红
  [2, 4].forEach((k) => { const p = seg[k]; for (let i = p.from; i < p.from + p.len; i++) to(lp.spans[i], T('b12', '每个用户'), { background: C.red, color: C.midnight, duration: 0.3 }); });
  const mongo = P.txt(world, 120, 912, 'MongoDB 一集：Alice 的文档 47 字节，其中 13 字节是字段名', 'nw', `font-size:26px;color:${C.dusk30}`);
  show(mongo, T('b12b', 'MongoDB'), { y: 8 });

  /* 这个键一共占多少（b13）：对象与键名 + 值 = 55 字节 */
  const tSum = T('b13', '55') - 0.6;
  rowsO.forEach((e, i) => hide(e, tSum - 0.4 + (i % 4) * 0.03, { y: 0, d: 0.3 })); hide(mongo, tSum - 0.4, { y: 0, d: 0.3 });
  const mu = P.term(world, 120, 690, 760, 150);
  mu.el.style.fontSize = '30px';
  wipe(mu.el, tSum, { dir: 'l', d: 0.4 });
  mu.line('MEMORY USAGE user:2050', tSum + 0.1, { type: true, cps: 30, cursorUntil: T('b13', '55') - 0.1 });
  mu.line(`(integer) <span class="v">${D.mem.alice}</span>`, T('b13', '55') - 0.05);
  const SX = 960, SW = 800, part1 = Math.round(SW * (55 - 27) / 55);
  const s1 = P.box(world, SX, 720, part1, 64, `background:${C.dusk70};border-radius:6px 0 0 6px`);
  const s2 = P.box(world, SX + part1 + 4, 720, SW - part1 - 4, 64, `background:${C.redDeep};border-radius:0 6px 6px 0`);
  const s1L = P.txt(world, SX, 796, '对象与键名', 'nw', `font-size:26px;color:${C.dusk30}`);
  const s2L = P.txt(world, SX + part1 + 4, 796, '值 27 字节', 'nw', `font-size:26px;color:${C.dusk30}`);
  wipe(s1, T('b13', '对象'), { dir: 'l', d: 0.5 }); show(s1L, T('b13', '对象') + 0.2, { y: 8 });
  wipe(s2, T('b13', '键名') + 0.2, { dir: 'l', d: 0.5 }); show(s2L, T('b13', '键名') + 0.4, { y: 8 });
  const tot = P.txt(world, SX, 850, '55 字节', 'num', `font-size:64px;color:${C.white}`);
  slam(tot, T('b13', '55'), { from: 1.3 }); sfx('thud', T('b13', '55'), { g: 0.45 });
});
