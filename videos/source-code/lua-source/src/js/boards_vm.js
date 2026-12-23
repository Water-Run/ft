// 第 7 章的整屏画面：同一句加法的两种结果、解释循环、两种分派、寄存器、ADD 的快路、MMBIN 的后备、三条路并排、读字段。
function boardsVm() {
  const y = (n, w) => (w ? T('r' + n, w) : T('r' + n)), end = L.scenes.find((x) => x.id === 'vm').end;
  const mk = (a, z, files) => board('vm', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const LST = DATA.chapters.vm.runs[3].listing[0].code;
  // 一个带标签的值：左边是内容，下面是类型
  const val = (b, x, Y, w, hh, v, t, q = {}) => [b.box(x, Y, w, hh - 74, v, { style: 'white', size: q.size || 90, mono: true, bw: 5 }), b.box(x, Y + hh - 74, w, 74, t, { style: q.t || 'lav', size: 42, mono: true })];

  // ── ① 同一句加法，两个版本（r1–r6）──
  {
    const c1 = y(1) - 0.3, c2 = y(7) - 0.35, b = mk(c1, c2, [[y(1), 'c08_vm.lua'], [y(6), 'lvm.c']]), COL = [120, 700, 1262], CW = [556, 538, 538], RY = (i) => 280 + i * 226, RH = 210;
    const s1 = y(1) + 0.1, n1 = y(1, '整数') - 0.7, r55 = y(2, '得到') - 0.1, r53 = y(3, '得到') - 0.1, two = y(4) + 0.1, r4 = y(4, '都得') - 0.1, tb = y(5) + 0.1, er = y(5, '报错') - 0.2, fk = y(6) + 0.1;
    ['Lua 5.3', 'Lua 5.5'].forEach((n, i) => b.box(COL[i + 1], 176, CW[i + 1], 88, n, { style: 'ink', size: 50 }).show(i ? y(2) + 0.6 : y(3) + 0.3));
    b.box(COL[0], 176, CW[0], 88, 's + n', { style: 'sheet', size: 50, mono: true }).show(y(2) - 0.1);
    b.box(120, RY(0), 300, RH, '"10"', { style: 'navy', size: 84, mono: true }).show(s1, Infinity, { dy: 30 }).paint([[0, 'navy'], [n1, 'lav']]); b.box(436, RY(0), 240, RH, '1', { style: 'navy', size: 84, mono: true }).show(n1, Infinity, { dy: 30 }).paint([[0, 'navy'], [y(2), 'lav']]);
    b.text(120, RY(0) + RH + 16, 's，字符串', { size: 44, w: 300 }).show(s1 + 0.2, two - 0.1); b.text(436, RY(0) + RH + 16, 'n，整数', { size: 44, w: 240 }).show(n1 + 0.2, two - 0.1);
    [['11', 'integer', 2, r55], ['11.0', 'float', 1, r53]].forEach(([v, t, c, a]) => { val(b, COL[c], RY(0), CW[c], RH, v, t).forEach((o, k) => o.show(a + k * 0.12, Infinity, { dy: 40 }).paint(k ? [[0, 'navy'], [two, 'lav'], [fk, 'navy']] : [[0, 'white'], [fk, 'navy']])); b.sfx('blip', a, 0.45, c === 1 ? 0 : 0.35); });
    b.src([[c1 + 0.3, DATA.chapters.vm.src.slice(1, 4).map((x) => [null, x]), [[0, s1, y(2) - 0.05], [1, y(2), y(2, '得到')], [2, y(2, '得到'), two - 0.1]], 'lua']], { x: 120, y: 620, w: 1680, size: 54, until: two - 0.05 });
    b.box(120, RY(1), 300, RH, '"3.0"', { style: 'navy', size: 80, mono: true }).show(two, Infinity, { dy: 30 }).paint([[0, 'navy'], [r4, 'lav']]); b.box(436, RY(1), 240, RH, '1', { style: 'lav', size: 84, mono: true }).show(two + 0.1, Infinity, { dy: 30 });
    [1, 2].forEach((c) => val(b, COL[c], RY(1), CW[c], RH, '4.0', 'float').forEach((o, k) => { o.show(r4 + k * 0.12, Infinity, { dy: 40 }); if (k) o.paint([[0, 'navy'], [tb, 'lav']]); })); b.sfx('blip', r4, 0.4);
    b.box(120, RY(2), 300, RH, '{}', { style: 'navy', size: 84, mono: true }).show(tb, Infinity, { dy: 30 }).paint([[0, 'navy'], [er, 'lav']]); b.box(436, RY(2), 240, RH, '1', { style: 'lav', size: 84, mono: true }).show(tb + 0.1, Infinity, { dy: 30 });
    b.box(COL[1], RY(2), 1100, RH, 'attempt to perform<br>arithmetic on a table value', { style: 'white', size: 58, mono: true, bw: 5 }).show(er, Infinity, { dy: 40 }); b.sfx('thud', er, 0.45);
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('chime', fk, 0.3);
  }

  // ── ② 解释循环（r7–r13）──
  {
    const c1 = y(7) - 0.35, c2 = y(14) - 0.35, b = mk(c1, c2, [[y(7), 'lvm.c'], [y(8), 'lua.c'], [y(9), 'lvm.c']]);
    const ent = y(8) + 0.1, lp = y(9, '循环') - 0.4, pc = y(10) + 0.1, fe = y(11) + 0.1, inc = y(11, 'pc') - 0.1, di = y(12, '跳到') - 0.6, bk = y(13, '再') - 0.1, ag = y(13, '取下') - 0.1;
    // 进函数：lua.c → luaV_execute；随后标题退到上沿，循环占满右半边
    b.box(120, 420, 560, 200, 'lua.c', { style: 'ink', size: 80, mono: true }).show(ent, lp, { dx: -40 }); b.text(120, 640, '调用主函数', { size: 48, w: 560 }).show(ent + 0.2, lp); b.line('M690,520 L800,520', { w: 10 }).show(ent + 0.4, lp, 0.3);
    b.box(820, 380, 980, 280, 'luaV_execute', { style: 'navy', size: 110, mono: true }).show(c1 + 0.2).move([[lp, { x: 1000, y: 176, w: 800, h: 96, fs: 60 }, 0.6]]).paint([[0, 'navy'], [pc, 'lav']]); const cover = b.e; void cover;
    const st = [['取出一条指令', 'vmfetch();'], ['按操作码跳过去', 'vmdispatch (GET_OPCODE(i))'], ['处理它', '']], SY = (i) => 316 + i * 214, on = [fe, di, y(13) + 0.1], off = [di, on[2], bk];
    st.forEach(([t, c], i) => {
      b.box(1000, SY(i), 800, 156, '', { style: 'white', bw: 5 }).show(lp + 0.35 + i * 0.12, Infinity, { dy: 30 }).paint([[0, 'white'], [on[i], 'navy'], [off[i], 'lav'], [i ? Infinity : ag, 'navy']]);
      const q = [b.text(1000, SY(i) + (c ? 16 : 44), t, { size: 58, w: 800 }), c ? b.text(1000, SY(i) + 96, c, { size: 38, mono: true, w: 800 }) : null].filter(Boolean); q.forEach((o) => o.show(lp + 0.45 + i * 0.12, Infinity, { dy: 30 }));
      b.tick((t2) => { const w = (t2 >= on[i] + 0.12 && t2 < off[i] + 0.12) || (!i && t2 >= ag + 0.12), col = w ? '#FFFFFF' : '#000080'; q.forEach((o) => { if (o.e.style.color !== col) o.e.style.color = col; }); });
      if (i < 2) b.line(`M1400,${SY(i) + 162} L1400,${SY(i) + 206}`, { w: 8, top: true }).show(lp + 0.7 + i * 0.12, Infinity, 0.2); b.sfx('tick', on[i], 0.4, 0.3);
    });
    const loop = b.line(`M992,${SY(2) + 78} L870,${SY(2) + 78} L870,${SY(0) + 78} L984,${SY(0) + 78}`, { color: 'red', w: 10, top: true }).show(lp + 0.9, Infinity, 0.7); loop.p.dataset.name = '解释循环回边'; b.sfx('drive', lp + 0.9, 0.35, 0.2);
    // 左边的指令：pc 指着下一条
    const RY = (i) => 316 + i * 90, at = (t) => (t < inc ? 0 : t < ag + 0.4 ? 1 : 2);
    LST.slice(1, 8).forEach((c, i) => b.box(210, RY(i), 580, 78, `${c.op.padEnd(9)}${c.args}`, { style: 'white', size: 44, mono: true, align: 'left' }).show(pc - 0.35 + i * 0.05, Infinity, { dx: -40 }).paint(i === 0 ? [[0, 'white'], [fe, 'navy'], [bk, 'lav']] : i === 1 ? [[0, 'white'], [ag, 'navy']] : [[0, 'white']]));
    const mark = b.box(120, RY(0) + 9, 72, 60, 'pc', { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#CC0000' }, size: 40, mono: true, bw: 5 }).show(pc); mark.e.dataset.name = '下一条指令';
    mark.move([[inc, { y: RY(1) + 9 }, 0.4], [ag + 0.3, { y: RY(2) + 9 }, 0.4]]); void at; b.sfx('tick', inc, 0.4, -0.4); b.sfx('tick', ag + 0.3, 0.4, -0.4);
    b.text(210, 250, '编译好的指令', { size: 42, color: DIM }).show(pc - 0.3); b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('thud', ent + 0.5, 0.35);
  }

  // ── ③ 两种跳法（r14–r18）──
  {
    const c1 = y(14) - 0.35, c2 = y(19) - 0.35, b = mk(c1, c2, [[y(14), 'ljumptab.h'], [y(18), 'lvm.c']]), g = y(15) + 0.05, tbl = y(16) + 0.1, hit = y(17) + 0.05, sw = y(18) + 0.1;
    b.box(120, 176, 1080, 770, '', { style: 'plain', bw: 4 }).show(c1 + 0.15).paint([[0, 'plain'], [g, 'white'], [sw, 'plain']]); b.box(1230, 176, 570, 770, '', { style: 'plain', bw: 4 }).show(c1 + 0.3).paint([[0, 'plain'], [sw, 'white']]);
    b.box(120, 176, 1080, 96, '跳转表：GCC 这类编译器', { style: 'navy', size: 54 }).show(g).paint([[0, 'navy'], [sw, 'lav']]); b.box(1230, 176, 570, 96, 'switch：别的编译器', { style: 'navy', size: 46 }).show(sw);
    b.text(120, 480, '1', { size: 170, w: 1080, color: '#7A7AD0' }).show(c1 + 0.3, tbl - 0.1); b.text(1230, 480, '2', { size: 170, w: 570, color: '#7A7AD0' }).show(c1 + 0.45, sw);
    [['0', 'MOVE'], ['1', 'LOADI'], ['2', 'LOADF'], ['…', ''], ['34', 'ADD'], ['…', '']].forEach(([n, o], i) => {
      const Y = 296 + i * 106, a = tbl + i * 0.14; b.box(150, Y, 110, 90, n, { style: 'plain', size: 46, mono: true }).show(a);
      if (o) { b.box(272, Y, 420, 90, '&&L_OP_' + o, { style: 'white', size: 44, mono: true }).show(a).paint([[0, 'white'], [i === 4 ? hit : Infinity, 'navy']]); b.box(800, Y, 370, 90, o + ' 的代码', { style: 'white', size: 44 }).show(a + 0.3).paint([[0, 'white'], [i === 4 ? hit + 0.5 : Infinity, 'navy']]); b.line(`M698,${Y + 45} L790,${Y + 45}`, { w: i === 4 ? 6 : 4, color: i === 4 ? 'navy' : 'rule' }).show(a + 0.4, i === 4 ? hit : Infinity, 0.2); if (i === 4) b.line(`M698,${Y + 45} L790,${Y + 45}`, { w: 10, color: 'red', top: true }).show(hit + 0.15, Infinity, 0.3); }
    });
    ['switch (op) {', 'case OP_MOVE:', 'case OP_LOADI:', '  …', 'case OP_ADD:', '}'].forEach((x, i) => b.box(1260, 296 + i * 106, 510, 90, x, { style: i === 4 ? 'navy' : 'white', size: 44, mono: true, align: 'left', bw: i % 5 && i !== 3 ? 3 : 0 }).show(sw + 0.15 + i * 0.08, Infinity, { dx: 30 }));
    b.sfx('tick', tbl, 0.35); b.sfx('drive', hit + 0.15, 0.4); b.sfx('blip', sw, 0.35, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ 指令摆弄的是寄存器（r19–r22）──
  {
    const c1 = y(19) - 0.35, c2 = y(23) - 0.35, b = mk(c1, c2, [[y(19), 'lvm.c']]), seg = y(20) + 0.1, ba = y(21) - 0.05, ar = y(22) + 0.05, hop = y(22, '往后') - 0.5;
    b.src([[c1 + 0.15, [[1221, 'base = ci->func.p + 1;'], [1108, '#define RA(i)\t(base+GETARG_A(i))']], [[0, ba, ar], [1, ar, c2]]]], { x: 120, y: 172, w: 1680, size: 38 });
    const X = (i) => 120 + i * 212, W = 200, Y = 560; // 0、1 是上一层的；2 是函数本身；3 起是 0 号寄存器
    ['', '', '主函数', '"10"', '1', '', '', ''].forEach((v, i) => { b.box(X(i), Y, W, 170, v, { style: i < 3 ? 'plain' : 'white', size: i === 2 ? 48 : 68, mono: i !== 2, bw: 5 }).show(c1 + 0.25 + i * 0.05, Infinity, { dy: 30 }).paint([[0, i < 3 ? 'plain' : 'white'], [i > 2 ? seg : Infinity, 'lav'], [i === 5 ? hop + 0.9 : Infinity, 'navy']]); if (i > 2) b.text(X(i), Y + 180, (i - 3) + ' 号', { size: 42, w: W }).show(seg + (i - 3) * 0.08); });
    b.text(X(5), Y + 236, 'r 住在这里', { size: 38, w: W, color: DIM }).show(hop + 1.1); b.text(X(3), Y + 236, 's', { size: 42, w: W, mono: true, color: DIM }).show(seg + 0.4); b.text(X(4), Y + 236, 'n', { size: 42, w: W, mono: true, color: DIM }).show(seg + 0.4);
    b.box(X(3), 850, 5 * 212 - 12, 84, '当前函数的寄存器', { style: 'navy', size: 48 }).show(seg + 0.1, Infinity, { dy: 24 }).paint([[0, 'navy'], [ba, 'lav']]); b.text(120, 870, '栈', { size: 56 }).show(c1 + 0.4);
    b.box(X(3) - 10, 420, 220, 76, 'base', { style: 'navy', size: 50, mono: true }).show(ba, Infinity, { dy: -30 }).paint([[0, 'navy'], [hop + 0.9, 'lav']]); b.line(`M${X(3) + 40},500 L${X(3) + 40},550`, { w: 8, top: true }).show(ba + 0.2, Infinity, 0.2);
    b.box(120, 340, 200, 100, 'ADD', { style: 'white', size: 56, mono: true }).show(ar); ['2', '0', '1'].forEach((v, i) => b.box(334 + i * 114, 340, 104, 100, v, { style: i ? 'white' : 'navy', size: 56, mono: true }).show(ar + 0.08 + i * 0.06)); b.text(334, 446, 'A', { size: 40, w: 104, mono: true, color: DIM }).show(ar + 0.2);
    [0, 1].forEach((i) => b.line(`M${X(3 + i) + 110},552 C${X(3 + i) + 140},${505} ${X(4 + i) + 50},${505} ${X(4 + i) + 90},552`, { color: 'red', w: 9, top: true }).show(hop + i * 0.45, Infinity, 0.4)); b.text(X(4) + 60, 420, '数 2 格', { size: 48 }).show(hop + 0.3);
    b.sfx('blip', seg, 0.35); b.sfx('tick', ba, 0.4); b.sfx('tick', hop + 0.3, 0.45, 0.1); b.sfx('tick', hop + 0.75, 0.45, 0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ ADD 的快路，⑥ MMBIN 的后备：左边三条指令一直在（r23–r35）──
  {
    const c1 = y(23) - 0.35, c2 = y(31) - 0.35, c3 = y(36) - 0.35, b = mk(c1, c3, [[y(23), 'lvm.c'], [y(33), 'ltm.c'], [y(34), 'lstrlib.c']]);
    const chk = y(24) + 0.1, tag = y(24, '标签') - 0.2, ii = y(25) + 0.05, wr = y(26) + 0.1, wt = y(26, '标签') - 0.1, sk = y(27) + 0.1, f1 = y(28) + 0.05, fr = y(29) + 0.1, fs = y(29, '跳过') - 0.2, no = y(30, '字符串') - 0.3, fall = y(31, '落进') - 0.3, ask = y(32) + 0.1, fst = y(33) + 0.1, lib = y(34) + 0.05, ten = y(35) + 0.1, plus = y(35, '再') - 0.1, res = y(35, '得') - 0.1;
    const IY = [366, 562, 758], IX = 220, IW = 520; b.text(IX, 300, '接下来的三条', { size: 40, color: DIM }).show(c1 + 0.3);
    ['ADD 2 0 1', 'MMBIN 0 1 6', 'GETTABUP 3 0 1'].forEach((x, i) => b.box(IX, IY[i], IW, 148, x, { style: 'white', size: i === 2 ? 52 : 64, mono: true, bw: 5 }).show(c1 + 0.2 + i * 0.1).paint(i === 0 ? [[0, 'navy'], [sk + 0.5, 'lav'], [f1, 'navy'], [fs + 0.5, 'lav'], [no, 'navy'], [fall + 0.4, 'lav']] : i === 1 ? [[0, 'white'], [y(23, 'M M bin') - 0.1, 'navy'], [chk, 'white'], [sk, 'plain'], [f1, 'white'], [fs, 'plain'], [no, 'white'], [fall + 0.3, 'navy'], [res + 0.8, 'lav']] : [[0, 'white'], [sk + 0.4, 'navy'], [f1, 'white'], [fs + 0.4, 'navy'], [no, 'white']]));
    b.box(120, IY[1] + 40, 76, 68, 'pc', { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#CC0000' }, size: 42, mono: true, bw: 5 }).show(c1 + 0.4).move([[sk + 0.2, { y: IY[2] + 40 }, 0.45], [f1 - 0.1, { y: IY[1] + 40 }, 0.3], [fs + 0.2, { y: IY[2] + 40 }, 0.45], [no - 0.1, { y: IY[1] + 40 }, 0.3], [fall + 0.2, { y: IY[2] + 40 }, 0.45]]);
    [[sk, f1 - 0.1], [fs, no - 0.1]].forEach(([a, z]) => { b.line(`M748,${IY[0] + 74} L816,${IY[0] + 74} L816,${IY[2] + 74} L756,${IY[2] + 74}`, { color: 'red', w: 10, top: true }).show(a, z, 0.5); b.sfx('drive', a, 0.4, -0.3); });
    b.line(`M${IX + IW / 2},${IY[0] + 154} L${IX + IW / 2},${IY[1] - 6}`, { color: 'red', w: 10, top: true }).show(fall, Infinity, 0.2); b.sfx('thud', fall + 0.1, 0.45, -0.3);
    b.src([
      [chk - 0.1, [[999, 'if (ttisinteger(v1) && ttisinteger(v2)) {  \\'], [1002, '  pc++; setivalue(s2v(ra), iop(L, i1, i2));  \\']], [[0, tag - 0.2, ii], [1, ii, f1 - 0.2]]],
      [f1 - 0.1, [[971, 'if (tonumberns(v1, n1) && tonumberns(v2, n2)) {  \\'], [973, '  pc++; setfltvalue(s2v(ra), fop(L, n1, n2));  \\']], [[0, f1 + 0.2, fr], [1, fr, y(30)], [0, no, fall]]],
      [fall + 0.5, [[1569, 'Protect(luaT_trybinTM(L, s2v(ra), rb, result, tm));']], [[0, ask, fst - 0.3]]],
      [fst - 0.1, [[140, 'const TValue *tm = luaT_gettmbyobj(L, p1, event);  /* try first operand */']], [[0, fst + 0.2, lib - 0.2]]],
      [lib, [[291, 'if (tonum(L, 1) && tonum(L, 2))'], [292, '  lua_arith(L, op);  /* result will be on the top */']], [[0, ten, plus], [1, plus, c3]]],
    ], { x: 120, y: 172, w: 1680, size: 33 });
    // 右边：两个操作数、它们的标签、结果
    const QX = [880, 1376], QW = 424; b.text(1304, 400, '+', { size: 80, w: 72 }).show(chk, ask - 0.1);
    const A = val(b, QX[0], 340, QW, 230, '40', 'integer'), B = val(b, QX[1], 340, QW, 230, '2', 'integer');
    A.concat(B).forEach((o, i) => o.show(chk + i * 0.08, ask - 0.1, { dy: 30 })); A[0].say([[0, '40'], [no, '"10"']]); A[1].say([[0, 'integer'], [no, 'string']]).paint([[0, 'lav'], [tag, 'navy'], [wr, 'lav'], [f1, 'navy'], [fr, 'lav'], [no, 'navy']]); B[0].say([[0, '2'], [f1, '2.5'], [no, '1']]); B[1].say([[0, 'integer'], [f1, 'float'], [no, 'integer']]).paint([[0, 'lav'], [tag, 'navy'], [wr, 'lav'], [f1, 'navy'], [fr, 'lav']]);
    b.box(QX[0], 596, 920, 96, '都是整数', { style: 'navy', size: 54 }).show(ii, no - 0.1, { dy: -24 }).say([[0, '都是整数：整数加法'], [f1, '都是数字：浮点加法']]).paint([[0, 'navy'], [wr, 'lav'], [f1, 'navy'], [fr + 0.5, 'lav']]);
    const Rr = val(b, 1100, 716, 480, 222, '42', 'integer', { t: 'navy' }); Rr.forEach((o, i) => o.show(i ? wt : wr, f1 - 0.15, { dy: 30 })); const R2 = val(b, 1100, 716, 480, 222, '42.5', 'float', { t: 'navy' }); R2.forEach((o, i) => o.show(fr + 0.5 + i * 0.15, no - 0.1, { dy: 30 })); b.text(880, 800, '2 号', { size: 48 }).show(wr, f1 - 0.15).show(fr + 0.5, no - 0.1);
    b.box(QX[0], 596, 920, 150, '有字符串：两条快路都不管', { style: 'ink', size: 60 }).show(no + 0.1, ask - 0.1, { dy: -24 });
    // MMBIN：先问第一个操作数；所有字符串共用一张元表
    b.box(880, 316, 920, 130, '加法，有没有别的规定？', { style: 'navy', size: 60 }).show(ask, lib - 0.15, { dy: 30 }).paint([[0, 'navy'], [fst, 'lav']]);
    const S1 = val(b, 880, 476, 400, 230, '"10"', 'string'); S1.forEach((o, i) => o.show(ask + 0.3 + i * 0.1, lib - 0.15, { dy: 30 })); S1[0].paint([[0, 'white'], [fst, 'navy']]); const S2 = val(b, 1400, 476, 400, 230, '1', 'integer'); S2.forEach((o, i) => o.show(ask + 0.45 + i * 0.1, lib - 0.15, { dy: 30 }));
    b.text(880, 716, '先问它', { size: 52, w: 400 }).show(fst + 0.2, lib - 0.15); b.box(880, 800, 400, 130, '有规定', { style: 'navy', size: 58 }).show(y(33, '是字符串') + 0.2, lib - 0.15, { dy: 30 });
    b.box(880, 316, 920, 120, '字符串库给字符串定的加法', { style: 'navy', size: 58 }).show(lib, Infinity, { dy: 30 }).paint([[0, 'navy'], [ten, 'lav']]);
    b.box(880, 466, 440, 180, '"10"', { style: 'lav', size: 84, mono: true }).show(lib + 0.2, Infinity, { dy: 30 }); b.box(1360, 466, 440, 180, '1', { style: 'lav', size: 84, mono: true }).show(lib + 0.35, Infinity, { dy: 30 });
    b.line('M1100,652 L1100,682', { w: 8, top: true }).show(ten + 0.1, Infinity, 0.2); b.box(880, 692, 440, 110, '10', { style: 'navy', size: 72, mono: true }).show(ten + 0.2, Infinity, { dy: -24 }).paint([[0, 'navy'], [res, 'lav']]); b.box(1360, 692, 440, 110, '+ 1', { style: 'navy', size: 72, mono: true }).show(plus, Infinity, { dy: -24 }).paint([[0, 'navy'], [res, 'lav']]);
    b.box(880, 816, 920, 128, '11　整数', { style: 'navy', size: 80 }).show(res, Infinity, { dy: 24 }); b.sfx('blip', ten + 0.2, 0.4, 0.2); b.sfx('chime', res, 0.45, 0.3); b.sfx('tick', tag, 0.4, 0.2); b.sfx('blip', wr, 0.4, 0.3); b.sfx('blip', fr + 0.5, 0.4, 0.3); b.sfx('tick', fst, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3); void c2;
  }

  // ── ⑦ 5.3 与 5.4 以后（r36–r40）──
  {
    const c1 = y(36) - 0.35, c2 = y(41) - 0.35, b = mk(c1, c2, [[y(36), 'Lua 5.3.6'], [y(39), 'lvm.c']]), own = y(37) + 0.2, cv = y(37, '转成') - 0.2, fl = y(38) + 0.1, rs = y(38, '11') - 0.15, nw = y(39) - 0.05, notx = y(39, '不再') - 0.1, gv = y(39, '交给') - 0.1, tb = y(40) + 0.05, no1 = y(40, '数字') - 0.3, no2 = y(40, '加法') - 0.2, er = y(40, '只能') - 0.1;
    const Y = [176, 440, 704], H = 236, X = [120, 420, 860, 1340], W = [280, 420, 460, 460];
    const lane = (i, n, a, sub) => { b.box(X[0], Y[i], W[0], H, sub ? `${n}<br>${sub}` : n, { style: 'ink', size: 50 }).show(a, Infinity, { dx: -30 }); }, ar = (i, k, a) => b.line(`M${X[k] + W[k] + 2},${Y[i] + H / 2} L${X[k + 1] - 6},${Y[i] + H / 2}`, { w: 6, top: true }).show(a, Infinity, 0.12); void ar;
    const bx = (i, k, tx, st, a, q = {}) => b.box(X[k], Y[i], W[k], H, tx, { style: st, size: q.size || 60, mono: q.mono, bw: 5 }).show(a, Infinity, { dx: 40 });
    lane(0, 'Lua 5.3', c1 + 0.2); bx(0, 1, '"10" + 1', 'white', c1 + 0.4, { mono: true, size: 66 }); bx(0, 2, 'ADD 自己转换', 'navy', own, { size: 56 }).paint([[0, 'navy'], [fl, 'lav']]).say([[0, 'ADD 自己动手'], [cv, 'ADD 自己动手<br>"10" → 10.0']]); bx(0, 3, '11.0', 'navy', rs, { mono: true, size: 110 }).paint([[0, 'navy'], [nw, 'lav']]);
    b.box(X[0], Y[1], W[0], H, 'Lua 5.4<br>以后', { style: 'plain', size: 50 }).show(c1 + 0.5).paint([[0, 'plain'], [nw, 'ink']]); bx(1, 1, '"10" + 1', 'plain', c1 + 0.6, { mono: true, size: 66 }).paint([[0, 'plain'], [nw, 'white']]); [2, 3].forEach((k) => b.box(X[k], Y[1], W[k], H, '?', { style: 'plain', size: 100 }).show(c1 + 0.5 + k * 0.1, k === 2 ? notx : y(39, '字符串库') + 0.2)); b.box(X[2], Y[0], W[2], H, '?', { style: 'plain', size: 100 }).show(c1 + 0.6, own); b.box(X[3], Y[0], W[3], H, '?', { style: 'plain', size: 100 }).show(c1 + 0.7, rs); bx(1, 2, '', 'navy', notx, { size: 56 }).say([[0, 'ADD 不转换'], [gv, 'ADD 不转换<br>→ 字符串库']]).paint([[0, 'navy'], [tb, 'lav']]); bx(1, 3, '11', 'navy', y(39, '字符串库') + 0.2, { mono: true, size: 110 }).paint([[0, 'navy'], [tb, 'lav']]);
    lane(2, '两边<br>都一样', tb); bx(2, 1, '{} + 1', 'white', tb + 0.15, { mono: true, size: 66 }); bx(2, 2, '', 'navy', no1, { size: 52 }).say([[0, '不是数字'], [no2, '不是数字<br>也没有加法的规定']]).paint([[0, 'navy'], [er, 'lav']]); bx(2, 3, '报错', 'navy', er, { size: 90 });
    b.sfx('blip', own, 0.35); b.sfx('chime', rs, 0.4, 0.4); b.sfx('blip', y(39, '字符串库') + 0.2, 0.4, 0.4); b.sfx('thud', er, 0.45, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3); void fl;
  }

  // ── ⑧ 读字段也这样写；许多指令都这样（r41–r45）──
  {
    const c1 = y(41) - 0.35, c2 = y(44) - 0.35, b = mk(c1, end, [[y(41), 'lvm.c']]), f = y(42) + 0.05, n = y(43) + 0.05, g = y(43, '通用') - 0.3, m = y(44) + 0.1, q1 = y(45, '快路') - 0.3, q2 = y(45, '走不通') - 0.2, q3 = y(45, '通用') - 0.3;
    b.src([[c1 + 0.15, [[1350, 'luaV_fastget(rb, key, s2v(ra), luaH_getshortstr, tag);'], [1351, 'if (tagisempty(tag))'], [1352, '  Protect(luaV_finishget(L, rb, rc, ra, tag));']], [[0, f, n], [1, n, g], [2, g, c2]]]], { x: 120, y: 172, w: 1680, size: 38, until: c2 - 0.02 });
    b.box(120, 400, 480, 190, 'math.type', { style: 'white', size: 70, mono: true, bw: 5 }).show(c1 + 0.3, c2, { dy: 30 }); b.line('M608,495 L692,495', { w: 9, top: true }).show(f, c2, 0.25); b.box(706, 400, 520, 190, '在表里按键找', { style: 'navy', size: 60 }).show(f + 0.15, c2, { dx: -30 }).paint([[0, 'navy'], [n, 'lav']]); b.line('M1234,495 L1318,495', { w: 9, top: true }).show(f + 0.7, c2, 0.25); b.box(1332, 400, 468, 190, '有，就用它', { style: 'lav', size: 60 }).show(f + 0.9, c2, { dx: -30 });
    b.line('M966,598 L966,704', { color: 'red', w: 10, top: true }).show(n + 0.2, c2, 0.35); b.text(996, 622, '没有', { size: 50 }).show(n + 0.3, c2); b.box(706, 720, 1094, 190, '通用的处理：luaV_finishget', { style: 'navy', size: 60 }).show(g, c2, { dy: -30 });
    b.sfx('tick', f + 0.15, 0.4); b.sfx('drive', n + 0.2, 0.35); b.sfx('blip', g, 0.4, 0.3);
    // 并排：每条指令都有一条快路、一个后备
    const R = [['ADD', '两个都是数字', 'MMBIN'], ['MUL', '两个都是数字', 'MMBIN'], ['GETFIELD', '表里有这个键', 'luaV_finishget'], ['GETTABUP', '表里有这个键', 'luaV_finishget'], ['LT', '两个都是数字', 'lessthanothers']], RX = [120, 560, 1200], RW = [420, 620, 600];
    ['指令', '快路', '走不通，交给'].forEach((t, k) => b.box(RX[k], 176, RW[k], 88, t, { style: 'ink', size: 48 }).show([c2 + 0.2, c2 + 0.3, c2 + 0.4][k]));
    R.forEach((r, i) => { const Y = 280 + i * 134; r.forEach((x, k) => b.box(RX[k], Y, RW[k], 120, x, { style: 'white', size: k === 1 ? 50 : 54, mono: k !== 1 }).show(m - 0.2 + i * 0.22 + k * 0.08, Infinity, { dy: 24 }).paint([[0, k ? 'white' : 'lav'], [k === 1 ? q1 + i * 0.08 : k === 2 ? q3 + i * 0.08 : Infinity, 'navy'], [k === 1 ? q2 + i * 0.05 : Infinity, 'lav']])); b.sfx('tick', m - 0.2 + i * 0.22, 0.35, -0.3 + i * 0.12); });
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3); b.sfx('blip', q1, 0.35); b.sfx('blip', q3, 0.35, 0.3);
  }
}
