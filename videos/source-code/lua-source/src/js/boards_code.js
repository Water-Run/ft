// 第 6 章的整屏画面：32 个位怎样分段、另外两种格式、寄存器式的 ADD、4.0 的栈、三代同一句加法、ADD 与 MMBIN。
function boardsCode() {
  const y = (n, w) => (w ? T('c' + n, w) : T('c' + n)), end = L.scenes.find((x) => x.id === 'code').end;
  const mk = (a, z, files) => board('code', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const LST = DATA.chapters.parse.runs[0].listing[0].code;

  // ── ① 03010022 这 32 个位（c1–c13）──
  {
    const c1 = y(1) - 0.3, c2 = y(14) - 0.35, b = mk(c1, c2, [[y(1), 'lobject.h'], [y(4), 'lopcodes.h']]);
    const W = 52.5, X = (bit) => 120 + (31 - bit) * W, CODE = 0x03010022, FD = [['op', 0, 7, '操作码 7 位'], ['A', 7, 8, 'A　8 位'], ['k', 15, 1, 'k'], ['B', 16, 8, 'B　8 位'], ['C', 24, 8, 'C　8 位']];
    const op = y(4, '操作码') - 0.2, r25 = y(5) + 0.1, split = y(6) + 0.1, open = y(9) - 0.05;
    const on = [op, y(7, 'A') - 0.1, y(7, 'k') - 0.1, y(8, 'B') - 0.1, y(8, 'C') - 0.1], off = [r25, on[2], y(7, '随指令') + 0.9, on[4], open], dec = [y(10) - 0.05, y(12, 'A') - 0.1, y(13, 'k') - 0.1, y(13, 'B') - 0.1, y(13, 'C') - 0.1], doff = [dec[1], dec[2], dec[3], dec[4], Infinity];
    // 顶上：这条指令的写法。译回来时，解出谁，谁亮
    [['ADD', 0], ['0', 1], ['1', 3], ['3', 4]].forEach(([x, f], i) => b.box(i ? 400 + (i - 1) * 150 : 120, 176, i ? 134 : 264, 100, x, { style: 'white', size: 58, mono: true }).show(c1 + 0.2 + i * 0.08).paint([[0, 'white'], [f ? dec[f] : y(11) + 0.1, 'navy'], [doff[f], 'lav']]));
    b.text(1000, 196, '一个 32 位整数', { size: 52, w: 800, align: 'right' }).show(y(1, '32') - 0.3, y(3) - 0.1); b.text(1000, 196, '字节码', { size: 64, w: 800, align: 'right' }).show(y(3) + 1.6, y(4) - 0.2);
    '03010022'.split('').forEach((d, i) => b.box(120 + i * 210, 306, 204, 84, d, { style: 'lav', size: 56, mono: true }).show(y(2) + 0.7 + i * 0.12, Infinity, { dy: -24 }).paint([[0, 'navy'], [y(2) + 2.6, 'lav'], [i > 5 ? y(10) - 0.05 : Infinity, 'navy'], [i > 5 ? y(11) : Infinity, 'lav']]));
    for (let bit = 31; bit >= 0; bit--) {
      const f = FD.findIndex(([, a, n]) => bit >= a && bit < a + n), pt = [[0, 'white'], [on[0], f ? 'white' : 'navy'], [r25, f ? 'navy' : 'lav'], [split, 'lav'], [on[f] > split ? on[f] : 1e8, 'navy'], [off[f] > split ? off[f] : 1e8, 'lav'], [dec[f], 'navy'], [doff[f], 'lav']].filter((p) => p[0] < 1e8);
      b.box(X(bit), 404, W - 4, 130, String((CODE >>> bit) & 1), { style: 'white', size: 40, mono: true, bw: 2 }).show(c1 + 0.45 + (31 - bit) * 0.03, Infinity, { d: 0.25, dy: 20 }).paint(pt.sort((p, q) => p[0] - q[0]), 0.2);
    }
    FD.forEach(([n, a, k, lab], i) => {
      const x = X(a + k - 1), w = k * W - 4, a0 = i ? split + 0.1 + i * 0.08 : op;
      b.box(x, 546, w, 78, lab, { style: 'white', size: k === 1 ? 40 : 40 }).show(a0, Infinity, { dy: -20 }).paint([[0, i ? 'white' : 'navy'], [i ? on[i] : r25, i ? 'navy' : 'lav'], [i ? off[i] : dec[0], i ? 'lav' : 'navy'], [i ? dec[i] : doff[0], i ? 'navy' : 'lav'], [i ? doff[i] : Infinity, 'lav']]);
      b.box(x + (k === 1 ? -10 : 0), 640, k === 1 ? 68 : w, 108, ['0x22 = 34', '0', '0', '1', '3'][i], { style: 'navy', size: k === 1 ? 62 : i ? 72 : 52, mono: true }).show(dec[i], Infinity, { dy: -24 }).paint([[0, 'navy'], [doff[i], 'lav']]).say(i ? [[0, ['', '0', '0', '1', '3'][i]]] : [[0, '0x22'], [y(10, '34') - 0.1, '= 34'], [y(11, 'add') - 0.1, 'ADD']]); b.sfx('tick', dec[i], 0.45, 0.4 - i * 0.2);
    });
    b.box(120, 546, X(7) + W - 4 - 120, 78, '25 位，操作数', { style: 'navy', size: 44 }).show(r25, split, { dy: -20 });
    b.text(120, 660, '0x03010022', { size: 190, mono: true, w: 1680 }).show(y(2) + 0.9, y(3) - 0.15, { dy: 30 });
    // 字节码：整段程序编好的十条指令
    LST.forEach((c, i) => b.box(120 + (i % 5) * 338, 660 + Math.floor(i / 5) * 146, 326, 128, c.op, { style: c.pc === 7 ? 'navy' : 'lav', size: 46, mono: true }).show(y(3) + i * 0.09, op - 0.1, { dy: 30 }));
    b.src([[r25, [[42, '#define SIZE_C\t\t8'], [44, '#define SIZE_B\t\t8'], [47, '#define SIZE_A\t\t8'], [51, '#define SIZE_OP\t\t7']], [[2, on[1], on[2]], [1, on[3], on[4]], [0, on[4], open - 0.1]]]], { x: 120, y: 760, w: 700, size: 30, until: open - 0.05 });
    b.src([[open + 0.1, [[278, 'OP_ADD,/*\tA B C\tR[A] := R[B] + R[C]\t*/']], [[0, y(11), c2]]]], { x: 120, y: 758, w: 1680, size: 35 });
    const kx = y(7, '意思') - 0.1; b.box(860, 770, 300, 78, 'MMBINK', { style: 'lav', size: 42, mono: true }).show(kx, open - 0.15); b.text(1184, 782, 'k：两个操作数换过位置', { size: 40 }).show(kx, open - 0.15); b.box(860, 862, 300, 78, 'RETURN', { style: 'lav', size: 42, mono: true }).show(y(7, '随指令') - 0.1, open - 0.15); b.text(1184, 874, 'k：还有上值要关闭', { size: 40 }).show(y(7, '随指令') - 0.1, open - 0.15);
    b.text(120, 860, '0 号 = 1 号 + 3 号', { size: 60 }).show(y(13, 'C') - 0.1);
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('drive', c1 + 0.5, 0.3); b.sfx('blip', op, 0.4, 0.4); b.sfx('blip', r25, 0.35, -0.2); b.sfx('chime', y(11, 'add') - 0.1, 0.35, 0.3); b.sfx('chime', y(3) + 1.6, 0.3);
  }

  // ── ② 另外两种切法（c14–c17）──
  {
    const c1 = y(14) - 0.35, c2 = y(18) - 0.35, b = mk(c1, c2, [[y(14), 'lopcodes.h']]), X0 = 400, U = 1400 / 32, xb = (a, n) => X0 + (32 - a - n) * U;
    const jn = y(14, '并成') - 0.2, sj = y(16) + 0.1, n85 = y(17, '85') - 0.3;
    const strip = (Y, nm, a, z = Infinity) => b.box(120, Y, 250, 130, nm, { style: 'ink', size: 56, mono: true }).show(a, z);
    strip(176, 'iABC', c1 + 0.15); [['Op', 0, 7], ['A', 7, 8], ['k', 15, 1], ['B', 16, 8], ['C', 24, 8]].forEach(([n, a, k], i) => b.box(xb(a, k), 176, k * U - 5, 130, n, { style: 'lav', size: 50, mono: true }).show(c1 + 0.2 + i * 0.06));
    strip(356, 'iABx', y(14, 'I A B X') - 0.1); [['Op', 0, 7], ['A', 7, 8]].forEach(([n, a, k]) => b.box(xb(a, k), 356, k * U - 5, 130, n, { style: 'lav', size: 50, mono: true }).show(y(14, 'I A B X')));
    [['k', 15, 1], ['B', 16, 8], ['C', 24, 8]].forEach(([n, a, k], i) => b.box(xb(a, k), 176, k * U - 5, 130, n, { style: 'navy', size: 50, mono: true }).show(y(14, '把') - 0.1 + i * 0.1, jn + 0.55, { d: 0.15, out: 0.1 }).move([[y(14, '把') + i * 0.1, { y: 356 }, 0.6]]));
    b.box(xb(15, 17), 356, 17 * U - 5, 130, 'Bx，17 位', { style: 'navy', size: 56 }).show(jn + 0.45, Infinity, { d: 0.2 }).paint([[0, 'navy'], [sj, 'lav']]); b.sfx('thud', jn + 0.45, 0.4);
    b.text(xb(15, 17), 500, 'LOADK：第几号常量', { size: 42, w: 17 * U - 5 }).show(y(15) + 0.2);
    strip(570, 'isJ', sj); b.box(xb(0, 7), 570, 7 * U - 5, 130, 'Op', { style: 'lav', size: 50, mono: true }).show(sj); b.box(xb(7, 25), 570, 25 * U - 5, 130, 'sJ，25 位', { style: 'navy', size: 56 }).show(y(16, '25') - 0.2, Infinity, { dx: 40 }).paint([[0, 'navy'], [n85, 'lav']]); b.text(xb(7, 25), 714, 'JMP：跳多远', { size: 42, w: 25 * U - 5 }).show(y(16, '跳转') - 0.1, n85); b.sfx('thud', y(16, '25'), 0.35);
    for (let i = 0; i < 85; i++) b.box(700 + (i % 29) * 38, 776 + Math.floor(i / 29) * 56, 32, 48, '', { style: i === 34 ? 'navy' : 'lav', bw: 2 }).show(n85 + i * 0.012, Infinity, { d: 0.15 });
    b.text(120, 752, '85', { size: 140, mono: true }).show(n85); b.text(330, 822, '种操作码', { size: 60 }).show(n85 + 0.1); b.sfx('drive', n85, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ 操作数就是寄存器的编号（c18–c20）──
  {
    const c1 = y(18) - 0.35, c2 = y(21) - 0.35, b = mk(c1, c2, [[y(18), 'lopcodes.h']]), rg = y(18, '寄存器') - 0.1, rd = y(19, '读') - 0.1, wr = y(19, '写到') - 0.3, nm = y(20, '寄存器式虚拟机') - 0.15;
    const RX = (i) => 120 + i * 426;
    [['ADD', ''], ['0', 'A'], ['1', 'B'], ['3', 'C']].forEach(([x, l], i) => { b.box(RX(i), 226, 402, 150, x, { style: 'white', size: 84, mono: true, bw: 5 }).show(c1 + 0.2 + i * 0.08).paint([[0, 'white'], [i ? rg : Infinity, 'navy'], [i ? rd : Infinity, i === 1 ? 'white' : 'navy'], [i ? wr : Infinity, i === 1 ? 'navy' : 'lav'], [i === 1 ? nm : Infinity, 'lav']]); if (l) b.text(RX(i), 172, l, { size: 42, w: 402, mono: true, color: DIM }).show(c1 + 0.3); });
    ['1', '2', '3', '6'].forEach((v, i) => { b.box(RX(i), 580, 402, 200, v, { style: 'white', size: 100, mono: true, bw: 5 }).show(rg + i * 0.08, Infinity, { dy: 30 }).paint([[0, 'white'], [i === 1 || i === 3 ? rd + 0.3 : Infinity, 'navy'], [i === 0 ? wr + 0.4 : i === 2 ? Infinity : nm, i === 0 ? 'navy' : 'lav'], [i === 0 ? nm : Infinity, 'lav']].filter((p) => p[0] < Infinity)).say([[0, v], [i === 0 ? wr + 0.5 : Infinity, '8']]); b.text(RX(i), 520, i + ' 号', { size: 42, w: 402 }).show(rg + i * 0.08); });
    b.line(`M${RX(2) + 201},382 L${RX(2) + 201},446 L${RX(1) + 201},446 L${RX(1) + 201},512`, { w: 8, top: true }).show(rd + 0.1, wr, 0.45); b.line(`M${RX(3) + 201},382 L${RX(3) + 201},512`, { w: 8, top: true }).show(rd + 0.1, wr, 0.45); b.line(`M${RX(1) + 201},382 L${RX(1) + 201},446 L${RX(0) + 201},446 L${RX(0) + 201},512`, { w: 8, top: true }).show(wr, Infinity, 0.45);
    b.text(120, 822, '寄存器式虚拟机', { size: 92 }).show(nm, Infinity, { dy: 30 }); b.text(900, 850, '操作数写明在指令里', { size: 48, color: DIM }).show(nm + 0.1);
    b.sfx('blip', rd + 0.3, 0.4); b.sfx('chime', wr + 0.5, 0.4, -0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ Lua 4.0：操作数都在栈顶（c21–c28）──
  {
    const c1 = y(21) - 0.35, c2 = y(29) - 0.35, b = mk(c1, c2, [[y(21), 'Lua 4.0.1']]), C40 = DATA.add.listings['4.0.1'][0].code.slice(3, 7);
    const got = y(23, '得到') - 0.1, pb = y(24, '压') - 0.5, pc = pb + 0.7, no = y(25) + 0.1, pop = y(26, '弹出') - 0.1, sum = y(26, '相加') - 0.1, psh = y(26, '压回') - 0.1, st = y(27, '弹出') + 0.2, nm = y(28, '栈式') - 0.15, at = [pb, pc, no, st];
    b.box(120, 176, 700, 100, 'Lua 4.0', { style: 'ink', size: 60 }).show(c1 + 0.15); b.box(120, 292, 700, 110, 'a = b + c', { style: 'sheet', size: 68, mono: true }).show(y(22) + 0.1, Infinity, { dy: 20 });
    C40.forEach((c, i) => {
      const o = b.box(120, 440 + i * 128, 700, 112, `${c.op} ${c.args}`.trim(), { style: 'white', size: 60, mono: true }).show(got + i * 0.15, Infinity, { dx: -40 }).paint([[0, 'white'], [at[i], 'navy'], [at[i + 1] || nm - 0.1, 'lav']]);
      if (i === 2) o.say([[0, 'ADD'], [no + 0.2, 'ADD　<span style="font-size:38px;font-family:\'Inter\',\'Sans SC\'">（没有操作数）</span>'], [st, 'ADD']]);
    });
    // 栈：a、b、c 占着底下三格，运算在它们上面进行
    const SX = 1000, SW = 520, SY = (i) => 946 - (i + 1) * 128, sh = y(24) - 0.1;
    b.text(SX, 176, '栈', { size: 60, w: SW }).show(got + 0.4);
    ['1', '2', '3'].forEach((v, i) => { b.box(SX, SY(i), SW, 120, v, { style: 'white', size: 72, mono: true, bw: 4 }).show(got + 0.4 + i * 0.1).paint([[0, 'white'], [i === 0 ? st + 0.75 : Infinity, 'navy']]).say([[0, v], [i ? Infinity : st + 0.75, '5']]); b.text(SX + SW + 34, SY(i) + 26, 'abc'[i], { size: 60, mono: true }).show(got + 0.5 + i * 0.1); }); void sh;
    b.box(SX, SY(1), SW, 120, '2', { style: 'navy', size: 72, mono: true }).show(pb, pop + 0.5, { d: 0.15 }).move([[pb, { y: SY(3) }, 0.55], [pop, { y: SY(4) - 18 }, 0.4]]); b.box(SX, SY(2), SW, 120, '3', { style: 'navy', size: 72, mono: true }).show(pc, pop + 0.5, { d: 0.15 }).move([[pc, { y: SY(4) }, 0.55]]);
    b.box(SX, SY(4) - 10, SW, 120, '2 + 3', { style: 'white', size: 72, mono: true, bw: 5 }).show(pop + 0.45, psh + 0.5, { d: 0.2 }).say([[0, '2 + 3'], [sum + 0.3, '5']]).move([[psh, { y: SY(3) }, 0.5]]);
    b.box(SX, SY(3), SW, 120, '5', { style: 'navy', size: 72, mono: true }).show(psh + 0.4, st + 0.9, { d: 0.2, out: 0.15 }).move([[st + 0.1, { y: SY(0) }, 0.7]]);
    b.text(SX + SW + 34, SY(3) + 26, '栈顶', { size: 48, color: DIM }).show(pb + 0.4, st).move([[pc + 0.3, { y: SY(4) + 26 }, 0.4], [psh + 0.2, { y: SY(3) + 26 }, 0.4]]);
    b.box(SX, 292, 800, 118, '栈式虚拟机', { style: 'navy', size: 80 }).show(nm, Infinity, { dy: -30 });
    [pb + 0.5, pc + 0.5, psh + 0.4, st + 0.75].forEach((t) => b.sfx('tick', t, 0.45, 0.2)); b.sfx('chime', nm, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ 三代，同一句加法（c29–c31）──
  {
    const c1 = y(29) - 0.35, c2 = y(32) - 0.35, b = mk(c1, c2, [[y(29), '']]), X = (i) => 120 + i * 568, W = 544, five = y(29, '5点0') - 0.15, few = y(30) + 0.1, four = y(31) + 0.05, mm = y(31, 'add') + 0.5;
    b.box(120, 176, 1680, 96, 'a = b + c', { style: 'sheet', size: 60, mono: true }).show(c1 + 0.15);
    [['Lua 4.0', c1 + 0.2], ['Lua 5.0 起', five], ['Lua 5.4 起', four]].forEach(([n, a], i) => b.box(X(i), 296, W, 92, n, { style: 'ink', size: 50 }).show(a));
    DATA.add.listings['4.0.1'][0].code.slice(3, 7).forEach((c, i) => b.box(X(0), 410 + i * 134, W, 120, `${c.op} ${c.args}`.trim(), { style: 'lav', size: 54, mono: true }).show(c1 + 0.3 + i * 0.06));
    b.box(X(1), 410, W, 254, 'ADD 0 1 2', { style: 'navy', size: 80, mono: true }).show(y(29, 'ADD') - 0.7, Infinity, { dy: 30 }).paint([[0, 'navy'], [four, 'lav']]);
    b.box(X(1), 678, W, 254, '一条就够，<br>三个编号都写着', { style: 'white', size: 50 }).show(few, Infinity, { dy: 30 });
    b.box(X(2), 410, W, 254, 'ADD 0 1 2', { style: 'lav', size: 80, mono: true }).show(four + 0.2, Infinity, { dy: 30 }); b.box(X(2), 678, W, 254, 'MMBIN 1 2 6', { style: 'navy', size: 66, mono: true }).show(mm, Infinity, { dy: 40 });
    b.sfx('thud', y(29, 'ADD') - 0.6, 0.4); b.sfx('blip', mm, 0.45, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑥ 跳过它，还是落到它（c32–c34）──
  {
    const c1 = y(32) - 0.35, b = mk(c1, end, [[y(32), 'lvm.c']]), ok = y(32) + 0.1, sk = y(32, '跳过') - 0.25, no = y(33) + 0.1, fl = y(33, '落到') - 0.2, q = y(34) + 0.1;
    [['ADD 0 1 2', 176], ['MMBIN 1 2 6', 436], ['RETURN 3 1 1', 696]].forEach(([x, Y], i) => b.box(120, Y, 700, 200, x, { style: i === 1 ? 'lav' : 'white', size: 78, mono: true, bw: 5 }).show(c1 + 0.15 + i * 0.1).paint(i === 0 ? [[0, 'white'], [ok, 'navy'], [sk + 0.3, 'white'], [no, 'navy'], [fl + 0.3, 'white']] : i === 1 ? [[0, 'lav'], [sk, 'plain'], [no, 'lav'], [fl + 0.3, 'navy']] : [[0, 'white'], [sk + 0.5, 'navy'], [no, 'white']]));
    b.line('M828,276 L920,276 L920,796 L836,796', { color: 'red', w: 10, top: true }).show(sk, no, 0.6); b.line('M470,384 L470,426', { color: 'red', w: 10, top: true }).show(fl, Infinity, 0.25);
    b.box(980, 176, 820, 200, '数字 + 数字', { style: 'navy', size: 72 }).show(ok, no - 0.15, { dx: 40, out: 0.15 }); b.box(980, 696, 820, 200, '算完，跳过 MMBIN', { style: 'white', size: 64 }).show(sk + 0.1, no, { dx: 40 });
    b.box(980, 176, 820, 200, '有一个不是数字', { style: 'navy', size: 72 }).show(no, Infinity, { dx: 40 }).paint([[0, 'navy'], [fl + 0.3, 'lav']]); b.box(980, 436, 820, 200, '加法，<br>有没有别的规定？', { style: 'navy', size: 62 }).show(q, Infinity, { dx: 40 }); b.line('M828,536 L968,536', { w: 9, top: true }).show(q, Infinity, 0.3);
    b.sfx('drive', sk, 0.4); b.sfx('thud', fl, 0.4); b.sfx('blip', q, 0.35, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
}
