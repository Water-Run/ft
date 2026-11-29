// 05 改：同样一条 HSET 改成 43 → 27 字节还在原来的地址 → 只有 2a 变成 2b → 42 被覆盖 → InnoDB、PostgreSQL 给正在读的人留旧版本，Redis 不留
// 主画面还是那 27 个字节（上一章的那一条）；地址与 MEMORY USAGE 取自改前改后的回显（U01）。
scene('update', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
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
  const lp = P.bytes(world, 120, BY, { size: 52 });
  lp.spans.forEach((sp, i) => show(sp, c0 + 0.3 + i * 0.02, { y: -10, d: 0.3 }));
  lp.labels.forEach((e, i) => show(e, c0 + 0.6 + i * 0.04, { y: 8 }));
  const addr = P.txt(world, 120, BY - 70, 'Value at <span style="color:#dcff1e">0x7f3751a12580</span>', 'mono', `font-size:30px;color:${C.dusk30}`);
  show(addr, c0 + 0.6, { x: -12, y: 0 });
  const tPos = T('d3', '原来的位置');
  const addr2 = P.txt(world, 820, BY - 70, '改后：<span style="color:#dcff1e">0x7f3751a12580</span>', 'mono', `font-size:30px;color:${C.dusk30}`);
  show(addr2, tPos, { x: -12, y: 0 });
  const mem = P.txt(world, 1400, BY - 70, 'MEMORY USAGE：55 → 55', 'mono', `font-size:30px;color:${C.dusk30}`);
  show(mem, tPos + 0.3, { x: -12, y: 0 });

  /* 只有年龄那一个字节变了：2a → 2b */
  const i42 = D.listpack.parts[5].from, sp = lp.spans[i42];
  const x42 = 120 + sp.offsetLeft;
  const tB = T('d4', '一个字节');
  const mark = P.box(world, x42 - 4, BY - 4, lp.sz + 8, Math.round(lp.sz * 1.08) + 8, `border:3px solid ${C.red};border-radius:4px`);
  show(mark, tB - 0.3, { y: 0, s: 1.5, d: 0.35 });
  // 新字节从上方压下来，旧字节被挤出（覆盖）
  const nb = h('span', 'byte abs', world, '2b');
  css(nb, { left: x42 + 'px', top: BY + 'px', width: lp.sz + 'px', background: C.red, color: C.midnight, fontSize: Math.round(lp.sz * 0.62) + 'px', lineHeight: Math.round(lp.sz * 1.08) + 'px' });
  fromTo(nb, tB, { autoAlpha: 0, y: -90 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.in' });
  to(sp, tB + 0.42, { y: 70, opacity: 0, duration: 0.4, ease: 'power2.in' }); sfx('thud', tB + 0.45, { g: 0.55 });
  const lab43 = P.txt(world, x42, BY + Math.round(lp.sz * 1.08) + 10, '43', 'nw', `font-size:26px;color:${C.red};font-weight:700`);
  hide(lp.labels[5], tB + 0.4, { y: 0, d: 0.2 }); show(lab43, tB + 0.5, { y: -8 });
  const old = P.txt(world, x42 - 4, BY + 150, '2a', 'mono', `font-size:40px;color:${C.dusk50};text-decoration:line-through`);
  const oldL = P.txt(world, x42 + 70, BY + 158, '原来的 42', 'nw', `font-size:28px;color:${C.dusk50}`);
  const tOv = T('d5', '覆盖');
  show(old, tOv - 0.3, { y: -20 }); show(oldL, tOv, { x: -12, y: 0 });
  const others = P.txt(world, 120, BY + 220, '其余 26 个字节：一个也没动', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(others, T('d4', '变了') + 0.2, { y: 8 });

  /* 别的引擎留着旧版本，Redis 不留 */
  const tV = T('d6', 'InnoDB');
  const CY = 700, CW = 560, CG = 80;
  const col = (x, name, t) => { const n = P.txt(world, x, CY, name, 'nw', `font-size:34px;font-weight:800;color:${C.white}`); show(n, t, { y: 10 }); return n; };
  const ver = (x, y, v, cls, t, note) => {
    const e = P.blk(world, cls + ' mono', x, y, 130, 64, v, 32);
    show(e, t, { y: 10 });
    if (note) { const nn = P.txt(world, x + 150, y + 16, note, 'nw', `font-size:26px;color:${C.dusk30}`); show(nn, t + 0.1, { y: 0, x: -8 }); return [e, nn]; }
    return [e];
  };
  col(120, 'InnoDB', tV); ver(120, CY + 60, '43', 'red', tV + 0.15, '表里的行'); ver(120, CY + 140, '42', 'dark', tV + 0.35, 'undo 日志里的旧值');
  const tPg = T('d6', 'PostgreSQL');
  col(120 + CW + CG, 'PostgreSQL', tPg); ver(120 + CW + CG, CY + 60, '43', 'red', tPg + 0.15, '新版本'); ver(120 + CW + CG, CY + 140, '42', 'dark', tPg + 0.35, '旧版本，留在表里');
  // 正在读的 Bob 读到 42
  const tBob = T('d7', '正在读');
  const bob1 = P.tag(world, 'sky', 120 + 420, CY + 154, 'Bob 读到 42'); const bob2 = P.tag(world, 'sky', 120 + CW + CG + 410, CY + 154, 'Bob 读到 42');
  slide(bob1, tBob, { x: 20 }); slide(bob2, tBob + 0.12, { x: 20 });
  const tR = T('d8', 'Redis');
  col(120 + 2 * (CW + CG), 'Redis', tR);
  ver(120 + 2 * (CW + CG), CY + 60, '43', 'red', tR + 0.15, '内存里的那个字节');
  const none = P.blk(world, 'ghost', 120 + 2 * (CW + CG), CY + 140, 130, 64, '—', 32); show(none, T('d8', '旧版本'), { y: 10 });
});
