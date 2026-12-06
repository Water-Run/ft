// 05 改：同样一条 HSET 改成 43 → 27 字节还在原来的地址 → 只有 2a 变成 2b → 42 被覆盖 → InnoDB、PostgreSQL 给正在读的人留旧版本，Redis 不留
// 主画面还是那 27 个字节（上一章的那一条）；地址与 MEMORY USAGE 取自改前改后的回显（U01）。
scene('update', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  const term = P.term(world, 120, 130, 900, 150);
  term.el.style.fontSize = '30px';
  wipe(term.el, c0 + 0.1, { dir: 'l', d: 0.5 });
  const tCmd = T('d1', 'HSET') - 0.4;
  term.line('HSET user:2050 age 43', tCmd, { type: true, cps: 24, cursorUntil: T('d1', '43') + 0.4 });
  term.line('(integer) <span class="v">0</span>　<span class="d">没有新字段，只是改值</span>', T('d1', '43') + 0.2);

  /* 27 个字节与地址 */
  const BY = 400;
  const lp = P.bytes(world, 120, BY, { size: 58 });   // r6：52 → 58，字节条横贯画面
  appear(lp.el, c0 + 0.25); lp.spans.forEach((sp, i) => show(sp, c0 + 0.3 + i * 0.02, { y: -10, d: 0.3 }));
  lp.labels.forEach((e, i) => show(e, c0 + 0.6 + i * 0.04, { y: 8 }));
  const addr = P.txt(world, 120, BY - 70, 'Value at <span style="color:#dcff1e">0x7f3751a12580</span>', 'mono', `font-size:30px;color:${C.dusk30}`);
  show(addr, c0 + 0.6, { x: -12, y: 0 });
  const tPos = T('d3', '原来的位置');
  const addr2 = P.txt(world, 820, BY - 70, '改后：<span style="color:#dcff1e">0x7f3751a12580</span>', 'mono', `font-size:30px;color:${C.dusk30}`);
  show(addr2, tPos, { x: -12, y: 0 });
  const mem = P.txt(world, 1400, BY - 70, 'MEMORY USAGE：55 → 55', 'mono', `font-size:30px;color:${C.dusk30}`);
  show(mem, tPos + 0.3, { x: -12, y: 0 });
  // 还在原来的位置：整段 27 字节垫一块底（同一块内存），讲到「一个字节」时其余 26 个退淡
  const slab = P.box(world, 108, BY - 12, lp.width + 24, Math.round(lp.sz * 1.08) + 24, `background:${C.dusk90};border-radius:8px`); slab.dataset.overlapOk = '';
  world.insertBefore(slab, world.firstChild); wipe(slab, tPos - 0.1, { dir: 'l', d: 0.6 });
  const i42_ = D.listpack.parts[5].from;
  lp.spans.forEach((e, i) => { if (i === i42_) return; to(e, T('d4', '一个字节') - 0.4, { opacity: 0.35, duration: 0.4 }); to(e, T('d6', 'InnoDB') - 0.4, { opacity: 1, duration: 0.4 }); });
  hide(slab, T('d6', 'InnoDB') - 0.4, { y: 0, d: 0.4 });

  // 「把年龄改成 43」：先指出要改的是哪一项（age 与 42 两段垫一块底），讲到「原来的位置」时收回
  let ageBg; { const pa = D.listpack.parts[4], p42 = D.listpack.parts[5], x0 = 120 + lp.spans[pa.from].offsetLeft, x1 = 120 + lp.spans[p42.from + p42.len - 1].offsetLeft + lp.sz;
    ageBg = P.box(world, x0 - 8, BY - 8, x1 - x0 + 16, Math.round(lp.sz * 1.08) + 16, `background:${C.yellow};border-radius:6px`); ageBg.dataset.overlapOk = '';
    lp.el.before(ageBg); wipe(ageBg, T('d1', '年龄') - 0.1, { dir: 'l', d: 0.45 }); hide(ageBg, T('d3', '原来的位置') - 0.4, { y: 0, d: 0.4 }); sfx1('tick', T('d1', '年龄'), { g: 0.4 }); }

  /* 只有年龄那一个字节变了：2a → 2b */
  const i42 = D.listpack.parts[5].from, sp = lp.spans[i42];
  const x42 = 120 + sp.offsetLeft;
  const tB = T('d4', '一个字节');
  const mark = P.box(world, x42 - 4, BY - 4, lp.sz + 8, Math.round(lp.sz * 1.08) + 8, `border:3px solid ${C.red};border-radius:4px`);
  show(mark, tB - 0.3, { y: 0, s: 1.5, d: 0.35 });
  // 新字节从上方压下来，旧字节被挤出（覆盖）
  const nb = h('span', 'byte abs', world, '2b'); nb.dataset.overlapOk = '';   // 有意叠在旧字节上：它就是覆盖上去的那个字节
  css(nb, { left: x42 + 'px', top: BY + 'px', width: lp.sz + 'px', background: C.red, color: C.midnight, fontSize: Math.round(lp.sz * 0.62) + 'px', lineHeight: Math.round(lp.sz * 1.08) + 'px' });
  fromTo(nb, tB, { autoAlpha: 0, y: -90 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.in' });
  to(sp, tB + 0.42, { opacity: 0, duration: 0.3, ease: 'power2.in' }); sfx('thud', tB + 0.45, { g: 0.55 });
  const lab43 = P.txt(world, x42, BY + Math.round(lp.sz * 1.08) + 10, '43', 'nw', `font-size:28px;color:${C.redSoft};font-weight:700`);
  hide(lp.labels[5], tB + 0.4, { y: 0, d: 0.2 }); show(lab43, tB + 0.5, { y: -8 });
  const old = P.txt(world, x42 - 4, BY + 150, '2a', 'mono', `font-size:40px;color:${C.dusk30};text-decoration:line-through`);
  const oldL = P.txt(world, x42 + 70, BY + 158, '原来的 42', 'nw', `font-size:30px;color:${C.dusk30}`);
  const tOv = T('d5', '覆盖');
  show(old, tOv - 0.3, { y: -20 }); show(oldL, tOv, { x: -12, y: 0 });
  [addr, addr2, mem].forEach((e) => to(e, T('d5', '原来的'), { opacity: 0.35, duration: 0.4 }));
  const others = P.txt(world, 120, BY + 156, '其余 26 个字节：一个也没动', 'nw', `font-size:30px;color:${C.dusk30}`);
  show(others, T('d4', '变了') + 0.2, { y: 8 });

  /* 别的引擎留着旧版本，Redis 不留 */
  const tV = T('d6', 'InnoDB');
  const CY = 672, CW = 560, CG = 80;
  const col = (x, name, t) => { const n = P.txt(world, x, CY - 10, name, 'nw', `font-size:42px;font-weight:800;color:${C.white}`); show(n, t, { y: 10 }); return n; };
  const ver = (x, y, v, cls, t, note) => {
    const e = P.blk(world, cls + ' mono', x, y, 150, 74, v, 38);
    show(e, t, { y: 10 });
    if (note) { const nn = P.txt(world, x + 170, y + 18, note, 'nw', `font-size:30px;color:${C.dusk10}`); show(nn, t + 0.1, { y: 0, x: -8 }); return [e, nn]; }
    return [e];
  };
  col(120, 'InnoDB', tV); ver(120, CY + 60, '43', 'red', tV + 0.15, '表里的行'); const oldI = ver(120, CY + 150, '42', 'dark', tV + 0.35, 'undo 日志里的旧值')[0];
  const tPg = T('d6', 'PostgreSQL');
  col(120 + CW + CG, 'PostgreSQL', tPg); ver(120 + CW + CG, CY + 60, '43', 'red', tPg + 0.15, '新版本'); const oldP = ver(120 + CW + CG, CY + 150, '42', 'dark', tPg + 0.35, '旧版本，留在表里')[0];
  // 正在读的 Bob 读到 42
  const tBob = T('d7', '正在读');
  const bob1 = P.tag(world, 'sky', 120, CY + 236, 'Bob 读到 42'); const bob2 = P.tag(world, 'sky', 120 + CW + CG, CY + 236, 'Bob 读到 42');
  slide(bob1, tBob, { x: 20 }); slide(bob2, tBob + 0.12, { x: 20 });
  // Bob 读的就是那两份旧的 42
  // 「保留旧版本」：两份旧的 42 亮起，新的 43 退一点
  const new43 = [...world.querySelectorAll('.blk.red')].filter((e) => parseFloat(e.style.top) === CY + 60);
  tl.to([oldI, oldP], { backgroundColor: C.dusk70, borderColor: C.white, duration: 0.3 }, T('d6', '旧版本'));
  tl.to(new43, { opacity: 0.45, duration: 0.3 }, T('d6', '旧版本')); tl.to(new43, { opacity: 1, duration: 0.4 }, T('d8', 'Redis') - 0.3);
  const tRd = T('d7', '修改前的数据');
  [oldI, oldP].forEach((e, i) => { to(e, tRd + i * 0.15, { background: C.sky, borderColor: C.sky, duration: 0.35 }); P.litText(tl, [[e, C.white]], tRd + i * 0.15, C.dusk70, C.sky, 0.35); });   // 底色与字色同时渐变会经过一段两者都读不出来的中间帧（实测 1.2:1）：字色改成跳变
  const tR = T('d8', 'Redis');
  col(120 + 2 * (CW + CG), 'Redis', tR);
  ver(120 + 2 * (CW + CG), CY + 60, '43', 'red', tR + 0.15, '内存里的那个字节');
  const none = P.blk(world, 'ghost', 120 + 2 * (CW + CG), CY + 150, 150, 74, '—', 36); show(none, T('d8', '旧版本'), { y: 10 });

  /* 上半部分（终端 + 27 个字节）先摆在画面正中；讲到别的引擎时上移，给下面三栏让位 */
  const top = h('div', 'abs', world); px(top, 0, 0); world.insertBefore(top, ov.nextSibling);
  [slab, ageBg, term.el, addr, addr2, mem, lp.el, ...lp.labels, mark, nb, lab43, old, oldL, others].forEach((e) => top.appendChild(e));
  gsap.set(top, { y: 170 }); to(top, Tend('d5') + 0.1, { y: 0, duration: 0.6, ease: 'power2.inOut' });

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('d6', '旧版本', [100, 800, 1280, 120]),
    S('d1', 'HSET', [100, 280, 920, 190]),
    S('d1', '43', [100, 480, 1720, 200]),
    S('d3', '原来的位置', [100, 480, 1720, 80]),
    S('d4', '一个字节', [x42 - 160, 550, 360, 160]),
    S('d5', '覆盖', [x42 - 120, 690, 620, 100]),
    [Tend('d5') + 0.05, null],
    S('d6', 'InnoDB', [100, 680, 580, 280]),
    S('d6', 'PostgreSQL', [100 + CW + CG, 680, 580, 280]),
    S('d7', '正在读', [100, 820, 1280, 100]),
    S('d8', 'Redis', [100 + 2 * (CW + CG), 680, 540, 280]),
    S('d8', '旧版本', [100, 300, 1720, 300]),
  ]);
});
