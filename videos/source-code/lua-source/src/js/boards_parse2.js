// 第 5 章开头与后半的整屏画面：三行对十条、a 那一行逐个记号走、优先级、填空、三行对十条的收尾。
function boardsParse2() {
  const y = (n, w) => (w ? T('p' + n, w) : T('p' + n)), end = L.scenes.find((x) => x.id === 'parse').end;
  const mk = (a, z, files) => board('parse', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const SRC = DATA.chapters.parse.src.slice(1), LST = DATA.chapters.parse.runs[0].listing[0].code, RY = (i) => 176 + i * 77;
  const GRP = [[1, 3], [4, 7], [8, 8]]; // 三行源码各占十条里的哪几条（从 0 数）

  // ── ⓪ 三行源码，十条指令（p1–p7）──
  {
    const c1 = y(1) - 0.3, c2 = y(8) - 0.35, b = mk(c1, c2, [[y(1), 'c06_compile.lua'], [y(3), 'luac.c']]);
    const ls = y(3) - 0.05, d = y(4) + 0.1, six = y(5, '在编译') - 0.2, mu = y(6, '乘法') - 0.1, ad = y(6, '加法') - 0.1, to = y(7, '直接') - 0.1;
    GRP.forEach(([p, q], i) => { b.box(120, RY(p), 660, (q - p + 1) * 77 - 9, SRC[i], { style: 'white', size: 44, mono: true, bw: 5 }).show(c1 + 0.2 + i * 0.25, Infinity, { dx: -40 }).paint([[0, i ? 'white' : 'navy'], [y(2) - 0.1, i === 1 ? 'navy' : 'white'], [y(2, '等于') - 0.3, i === 2 ? 'navy' : 'white'], [ls, 'white'], [d, i === 2 ? 'navy' : 'white'], [y(6) - 0.1, i === 1 ? 'navy' : 'white']]); });
    LST.forEach((c, i) => {
      const f = i === 8 ? [[0, 'white'], [d, 'navy'], [y(6) - 0.1, 'white']] : i === 4 ? [[0, 'white'], [mu, 'navy'], [ad, 'lav']] : i === 6 ? [[0, 'white'], [ad, 'navy']] : [[0, 'white']];
      b.box(1000, RY(i), 800, 68, `${String(c.pc).padStart(2)}  ${c.op.padEnd(11)}${c.args}`, { style: 'white', size: 42, mono: true, align: 'left' }).show(ls + 0.2 + i * 0.13, Infinity, { dx: 40 }).paint(f); b.sfx('tick', ls + 0.2 + i * 0.13, 0.3, 0.3);
    });
    b.line(`M790,${RY(8) + 34} L988,${RY(8) + 34}`, { w: 9, top: true }).show(d, y(6) - 0.1, 0.3); b.text(120, RY(9) + 4, '2 * 3，编译时就算成了 6', { size: 46, w: 820, align: 'left' }).show(six, y(6) - 0.1);
    b.line(`M790,${RY(4) + 34} L988,${RY(4) + 34}`, { w: 9, top: true }).show(mu, Infinity, 0.3); b.line(`M790,${RY(6) + 34} L988,${RY(6) + 34}`, { w: 9, top: true }).show(ad, Infinity, 0.3); b.text(796, RY(4) - 26, '先乘', { size: 42, w: 190 }).show(mu); b.text(796, RY(6) - 26, '后加', { size: 42, w: 190 }).show(ad);
    b.text(120, RY(9) + 4, '加的结果直接写进 0 号，0 号就是 a', { size: 46, w: 860, align: 'left' }).show(to, Infinity); b.sfx('blip', d, 0.35); b.sfx('chime', six, 0.35); b.sfx('blip', to, 0.35);
  }

  const TK = ['a', '=', 'b', '+', 'c', '*', '2'], TX = (i) => 120 + i * 242, TW = 228;
  // 记号条：fr[i] 是第 i 个记号被读到的时刻
  const strip = (b, a, fr, Y = 176, hh = 116) => TK.forEach((x, i) => { const nx = fr[i + 1] || Infinity; b.box(TX(i), Y, TW, hh, x, { style: 'white', size: 66, mono: true, bw: 4 }).show(a + i * 0.06).paint(fr[i] <= a ? [[0, 'lav']] : [[0, 'white'], [fr[i], 'navy'], [nx, 'lav']].filter((p) => p[0] < Infinity)); });

  // ── ⑤ 读到 a，先记下（p45–p55）──
  {
    const c1 = y(45) - 0.35, c2 = y(56) - 0.35, b = mk(c1, c2, [[y(45), 'c06_compile.lua'], [y(50) - 0.1, 'lparser.h']]);
    const ra = y(47) - 0.05, fd = y(47, '在当前') - 0.1, rw = y(48) + 0.1, now = y(49) + 0.05, ex = y(50) + 0.1, z0 = y(50, '0 号') - 0.2, wh = y(51, '在哪') - 0.2, dn = y(51, '算完') - 0.2, use = y(52) + 0.1, eq = y(53) - 0.05, tgt = y(53, '目标') - 0.2, rb = y(54, 'b') - 0.15, sm = y(54, '同样') - 0.1, non = y(55) + 0.2;
    strip(b, c1 + 0.2, [ra, eq, rb, Infinity]);
    // 下沿：寄存器的归属
    ['a', 'b', 'c', '空'].forEach((v, i) => { const X = 120 + i * 424; b.text(X, 776, i + ' 号', { size: 40, w: 408, color: DIM }).show(y(46) + 0.3 + i * 0.06); b.box(X, 826, 408, 118, v, { style: i === 3 ? 'plain' : 'white', size: i === 3 ? 48 : 64, mono: i < 3, dash: i === 3 }).show(y(46) + 0.3 + i * 0.06, Infinity, { dy: 24 }).paint(i > 2 ? [[0, 'plain']] : i === 0 ? [[0, 'white'], [fd, 'navy'], [rw, 'lav'], [z0, 'navy'], [use, 'lav']] : i === 1 ? [[0, 'white'], [rb + 0.8, 'navy'], [non, 'lav']] : [[0, 'white']]); });
    b.line('M234,300 L234,812', { w: 9, top: true }).show(fd, rw - 0.05, 0.45);
    [['… = a', '读'], ['a = …', '写']].forEach(([x, k], i) => { const X = 120 + i * 850, a = i ? y(48, '被写') - 0.2 : rw; b.box(X, 370, 830, 200, x, { style: 'lav', size: 100, mono: true }).show(a, ex - 0.1, { dy: 30 }).paint([[0, 'navy'], [i ? now : y(48, '被写') - 0.2, 'lav']]); b.text(X, 590, k + '？', { size: 60, w: 830 }).show(a, ex - 0.1); b.sfx('tick', a, 0.35, i * 0.4 - 0.2); }); b.box(120, 676, 1680, 86, '指令：0 条', { style: 'plain', size: 48, dash: true }).show(now, ex - 0.1, { dy: 20 });
    // expdesc：两张卡片
    const card = (X, W, a, k, w, st) => { b.box(X, 330, W, 400, '', { style: 'white', bw: 5 }).show(a, Infinity, { dy: 30 }); b.box(X, 330, W, 78, 'expdesc', { style: 'navy', size: 46, mono: true }).show(a, Infinity, { dy: 30 }).paint([[0, 'navy'], [st, 'lav']]); };
    card(120, 820, ex, 0, 0, rb); const q1 = b.text(160, 436, '哪一种：局部变量', { size: 52 }).show(ex + 0.3), q2 = b.text(160, 526, '在哪里：0 号', { size: 52 }).show(z0), q3 = b.text(160, 616, '算完没有：本来就有值', { size: 52 }).show(dn, tgt - 0.1); void q1; void q3;
    b.box(140, 516, 780, 84, '', { style: 'plain', bw: 6 }).show(wh, dn - 0.05).e.style.background = 'transparent'; b.box(140, 606, 780, 84, '', { style: 'plain', bw: 6 }).show(dn, use).e.style.background = 'transparent'; void q2;
    b.src([[ex + 0.1, [[78, 'typedef struct expdesc {'], [79, '  expkind k;'], [92, '      lu_byte ridx;']], [[1, ex + 0.3, z0], [2, z0, dn], [1, dn, use]]]], { x: 980, y: 336, w: 820, size: 38, until: eq - 0.05 });
    b.text(980, 560, '读：直接用 0 号', { size: 56 }).show(use, eq - 0.05); b.text(980, 640, '写：结果放进 0 号', { size: 56 }).show(use + 0.6, eq - 0.05);
    b.box(120, 640, 820, 90, '用途：赋值的目标', { style: 'navy', size: 50 }).show(tgt, Infinity, { dy: 24 }).paint([[0, 'navy'], [rb, 'lav']]);
    b.box(980, 420, 820, 200, '等号', { style: 'lav', size: 72 }).show(eq, rb - 0.1, { dy: 30 }); card(980, 820, sm, 0, 0, Infinity); b.text(1020, 436, '哪一种：局部变量', { size: 52 }).show(sm + 0.2); b.text(1020, 526, '在哪里：1 号', { size: 52 }).show(sm + 0.4); b.box(980, 640, 820, 90, '已经在寄存器里：0 条指令', { style: 'navy', size: 50 }).show(non, Infinity, { dy: 24 });
    b.sfx('whoosh', c1 + 0.1, 0.3); [ra, eq, rb].forEach((t) => b.sfx('tick', t, 0.45, -0.3)); b.sfx('blip', ex, 0.4); b.sfx('blip', sm, 0.4, 0.3);
  }

  // ── ⑥ 乘号更优先（p56–p60）──
  {
    const c1 = y(56) - 0.35, c2 = y(61) - 0.35, b = mk(c1, c2, [[y(56), 'lparser.c']]);
    const pl = y(56, '加号') - 0.1, cc = y(56, '加号后面') + 0.7, mu = y(56, '乘号') - 0.15, tb = y(57) + 0.1, ten = y(57, '加法') - 0.1, el = y(57, '乘法') - 0.1, rec = y(58) + 0.1, rd = y(58, '递归') - 0.2, cmp = y(59) + 0.1, hi = y(59, '更高') - 0.3, rdy = y(60) - 0.05;
    strip(b, c1 + 0.15, [0, 0, 0, pl, cc, mu, rdy + 0.4]);
    b.text(TX(3), 304, '10', { size: 80, mono: true, w: TW }).show(ten); b.text(TX(5), 304, '11', { size: 80, mono: true, w: TW }).show(el);
    b.src([[tb, [[1358, '   {10, 10}, {10, 10},           /* \'+\' \'-\' */'], [1359, '   {11, 11}, {11, 11},           /* \'*\' \'%\' */']], [[0, ten, el], [1, el, rec]]], [rec, [[1398, 'nextop = subexpr(ls, &v2, priority[op].right);'], [1391, 'while (op != OPR_NOBINOPR && priority[op].left > limit) {']], [[0, rd, cmp], [1, cmp, rdy]]]], { x: 120, y: 420, w: 1680, size: 38 });
    b.box(120, 590, 780, 350, '', { style: 'lav', bw: 5 }).show(rec, Infinity, { dx: -40 }); b.text(120, 612, '读加法的一层', { size: 48, w: 780 }).show(rec); b.box(200, 700, 620, 200, '10', { style: 'white', size: 130, mono: true }).show(rec + 0.1).paint([[0, 'white'], [rdy, 'plain']]);
    b.line('M908,760 L1012,760', { color: 'red', w: 10, top: true }).show(rd, Infinity, 0.3); b.box(1026, 590, 774, 350, '', { style: 'lav', bw: 5 }).show(rd + 0.15, Infinity, { dx: -40 }); b.text(1026, 612, '里面的一层，往右读', { size: 48, w: 774 }).show(rd + 0.15);
    b.box(1106, 700, 614, 200, '11 > 10', { style: 'navy', size: 110, mono: true }).show(cmp + 0.3, rdy, { dy: 30 }).paint([[0, 'white'], [hi, 'navy']]); b.box(1106, 700, 614, 200, 'c * 2', { style: 'navy', size: 120, mono: true }).show(rdy, Infinity, { dy: 30 });
    b.sfx('tick', pl, 0.4); b.sfx('tick', cc, 0.4); b.sfx('tick', mu, 0.4, 0.3); b.sfx('drive', rd, 0.35, 0.2); b.sfx('blip', hi, 0.4, 0.3); b.sfx('chime', rdy, 0.35, 0.3); b.sfx('whoosh', c1 + 0.1, 0.25);
  }

  // ── ⑦ 写下带空格的指令，再把空填上（p61–p77）──
  {
    const c1 = y(61) - 0.35, c2 = y(78) - 0.35, b = mk(c1, c2, [[y(61), 'lcode.c']]);
    const t61 = y(61) + 0.05, k2 = y(61, '常量') - 0.6, wr = y(62, '写下') - 0.1, K = y(62, 'K') - 0.1, ho = y(63, '此时') - 0.3, ed = y(64) + 0.05, mm = y(65, '后面') + 0.2, sk = y(66) + 0.1, bk = y(67) - 0.05, b1 = y(68) + 0.1, ne = y(69) + 0.1, fl = y(70, '填进') - 0.35, ad = y(71, '写下') - 0.05, m2 = y(71, '同样') + 0.2, h2 = y(72, '先空着') - 0.3, tg = y(73) + 0.1, f0 = y(74, '填进') - 0.4, all = y(75) + 0.1, rel = y(76) + 0.1, emp = y(77) + 0.1;
    const IX = [120, 460, 580, 700, 820], IW = [330, 110, 110, 110, 110], IY = (i) => 176 + i * 138, H = 122;
    b.box(120, 176, 830, H, 'c * 2', { style: 'navy', size: 72, mono: true }).show(c1 + 0.2, wr - 0.1);
    // 四条指令：[操作码, 三个操作数, 出现时刻, 空格填上的时刻]
    [['MULK', ['?', '2', '0'], wr, fl + 0.55, '3'], ['MMBINK', ['2', '0', '8', '0'], mm, 0], ['ADD', ['?', '1', '3'], ad, f0 + 0.55, '0'], ['MMBIN', ['1', '3', '6'], m2, 0]].forEach(([op, ar, a, fi, v], i) => {
      const nx = [ed, sk + 1.6, h2 + 1.5, h2 - 0.2][i];
      b.box(IX[0], IY(i), IW[0], H, op, { style: 'navy', size: 58, mono: true }).show(a, Infinity, { dx: -30 }).paint([[0, 'navy'], [nx, 'lav'], [i === 2 ? all : Infinity, 'navy'], [i === 2 ? rel : Infinity, 'lav']]);
      ar.forEach((x, k) => { const hole = x === '?', o = b.box(IX[k + 1], IY(i), IW[k + 1], H, x, { style: 'white', size: 58, mono: true, dash: hole, bw: hole ? 5 : 3 }).show(a + 0.1 + k * 0.06, hole ? fi : Infinity, { dx: -30, out: 0.05 }); if (hole) { o.e.style.borderColor = '#FF0000'; o.v.style.color = '#FF0000'; b.box(IX[k + 1], IY(i), IW[k + 1], H, v, { style: 'navy', size: 58, mono: true }).show(fi, Infinity, { d: 0.12 }).paint([[0, 'navy'], [i ? rel : ad, 'lav']]); } });
      b.sfx('tick', a, 0.45, -0.3);
    });
    // 寄存器
    b.text(1240, 176, '寄存器', { size: 44, w: 560, color: DIM }).show(c1 + 0.2);
    ['a', 'b', 'c', ''].forEach((v, i) => { const Y = 236 + i * 130; b.text(1120, Y + 30, i + ' 号', { size: 44, w: 110, align: 'right' }).show(c1 + 0.25 + i * 0.05); b.box(1250, Y, 550, 114, v, { style: 'white', size: 60, mono: true, dash: false, bw: 4 }).show(c1 + 0.25 + i * 0.05).paint([[0, 'white'], ...(i === 2 ? [[t61 + 0.2, 'navy'], [wr, 'lav'], [bk, 'white']] : i === 1 ? [[b1, 'navy'], [ne, 'white'], [all, 'navy'], [rel, 'white']] : i === 0 ? [[tg, 'navy'], [rel, 'white']] : [[ne + 0.6, 'plain'], [fl + 0.5, 'navy'], [ad, 'lav'], [all, 'navy'], [rel, 'white']])]).say(i < 3 ? [[0, v], [i === 0 ? all + 1.6 : Infinity, 'a = b + c * 2']] : [[0, '空'], [fl + 0.5, 'c * 2'], [rel + 0.5, '空']]).e.firstChild.style.fontFamily = '"Mono","Sans SC"'; });
    // 底下始终是这条语句：正在处理的几个记号亮着，处理完的转淡
    const AT = [[t61, [4]], [k2, [4, 5, 6]], [ed, []], [bk, [3]], [b1, [2]], [ne, [4, 5, 6]], [ad, [2, 3, 4, 5, 6]], [h2, [1]], [tg, [0]], [all, [0, 1, 2, 3, 4, 5, 6]], [rel, []]];
    TK.forEach((x, i) => { let was = false; const ps = [[0, 'white']]; AT.forEach(([t, on]) => { const now = on.includes(i); if (now || was) ps.push([t, now ? 'navy' : 'lav']); was = was || now; }); b.box(TX(i), 800, TW, 136, x, { style: 'white', size: 76, mono: true, bw: 4 }).show(c1 + 0.25 + i * 0.03).paint(ps); });
    b.text(830, 206, 'K：常量', { size: 46 }).show(K);
    // 填空：3 从 3 号飞进 MULK；0 从 0 号飞进 ADD
    [[fl, 3, '3', 0], [f0, 0, '0', 2]].forEach(([a, r, v, row]) => { b.box(1250, 236 + r * 130 + 4, 110, 106, v, { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#FF0000' }, size: 58, mono: true, bw: 6 }).show(a, a + 0.6, { d: 0.12, out: 0.08 }).move([[a + 0.05, { x: IX[1], y: IY(row), h: H }, 0.5]]); b.sfx('drive', a, 0.35); b.sfx('thud', a + 0.55, 0.45, -0.2); });
    b.sfx('chime', all + 1.6, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.25); b.sfx('tick', rel + 0.5, 0.35, 0.3);
  }

  // ── ⑧ 三行，十条（p78–p86）──
  {
    const c1 = y(78) - 0.35, b = mk(c1, end, [[y(78), 'lcode.c'], [y(82), 'lparser.c'], [y(84), 'lua.c']]);
    const l3 = y(78) + 0.1, six = y(79, '6') - 0.4, r3 = y(80) + 0.2, li = y(81, 'LOADI') - 0.2, va = y(82) + 0.2, vr = y(83) + 0.1, cm = y(84) + 0.1, rt = y(85) + 0.2, al = y(86) - 0.05;
    GRP.forEach(([p, q], i) => { b.box(120, RY(p), 660, (q - p + 1) * 77 - 9, SRC[i], { style: 'lav', size: 44, mono: true, bw: 5 }).show(c1 + 0.2 + i * 0.05).paint(i === 2 ? [[0, 'white'], [l3, 'navy'], [va, 'lav'], [al, 'navy']] : [[0, 'lav'], [al, 'navy']]); });
    LST.forEach((c, i) => { const a = i === 0 ? va : i === 8 ? li : i === 9 ? rt : c1 + 0.25 + i * 0.05, nx = i === 0 ? rt : i === 8 ? va : al; b.box(1000, RY(i), 800, 68, `${String(c.pc).padStart(2)}  ${c.op.padEnd(11)}${c.args}`, { style: 'lav', size: 42, mono: true, align: 'left' }).show(a, Infinity, { dx: 40 }).paint(i === 0 || i > 7 ? [[0, 'navy'], [nx, 'lav'], [al + 0.05 * i, 'navy']].filter((p, k, l) => k < 2 || p[0] > l[1][0]) : [[0, 'lav'], [al + 0.05 * i, 'navy']]); if (a !== c1 + 0.25 + i * 0.05) b.sfx('blip', a, 0.4, 0.3); });
    b.text(796, RY(8) - 66, '2 * 3 = 6', { size: 34, mono: true, w: 200 }).show(six, va - 0.1); b.line(`M790,${RY(8) + 34} L988,${RY(8) + 34}`, { w: 9, top: true }).show(li, va, 0.3); b.text(120, RY(9) + 4, 'd 住进空出来的 3 号', { size: 46 }).show(r3, va - 0.1);
    b.text(120, RY(0) + 4, '主函数 (...)', { size: 46 }).show(vr, al - 0.1); b.text(120, RY(9) + 4, '$ lua x.lua 1 2  →  ...', { size: 46, mono: true }).show(cm, rt - 0.1);
    b.sfx('whoosh', c1 + 0.1, 0.25); b.sfx('chime', al, 0.4);
  }
}
