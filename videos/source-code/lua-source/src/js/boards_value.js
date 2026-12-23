// 第 3 章的整屏画面：值与类型、整数与浮点数、16 个字节、标签的八个位、住在哪里、驻留。
function boardsValue() {
  const y = (n, w) => (w ? T('v' + n, w) : T('v' + n)), e = (n) => Tend('v' + n), end = L.scenes.find((x) => x.id === 'value').end;
  const clear = (o) => { o.e.style.background = 'transparent'; return o; };
  const mk = (a, z, files) => board('value', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const V = DATA.chapters.value;

  // ── ① 变量没有类型，类型跟着值走（v1–v3）；两种数字（v4–v7）──
  {
    const c1 = y(1) - 0.3, c2 = y(4) - 0.35, c3 = y(8) - 0.35, b = mk(c1, c3, [[y(1), 'c04_value.lua']]);
    const X = (i) => 120 + i * 568, W = 544, at = [y(1, '先放'), y(1, '再放字符串'), y(1, '最后放一张表')].map((t) => t - 0.1), ty = [y(2, 'number'), y(2, 'string'), y(2, 'table')].map((t) => t - 0.1), fo = y(3, '类型跟着') - 0.1;
    [V.src[1], V.src[3], V.src[5]].forEach((x, i) => {
      b.box(X(i), 176, W, 92, x, { style: 'sheet', size: 46, mono: true }).show(at[i], c2, { dy: -20 }).paint([[0, 'navy'], [at[i + 1] || y(2), 'sheet']]);
      b.line(`M${X(i) + W / 2},398 L${X(i) + W / 2},446`, { w: 7 }).show(at[i] + 0.3, c2, 0.25);
      b.box(X(i), 456, W, 230, ['1', '"one"', '{}'][i], { style: 'white', size: 104, mono: true, bw: 5 }).show(at[i] + 0.35, c2, { dy: 40 });
      b.box(X(i), 730, W, 120, ['number', 'string', 'table'][i], { style: 'navy', size: 58, mono: true }).show(ty[i], c2, { dy: 30 }).paint([[0, 'navy'], [ty[i + 1] || fo, 'lav'], [fo, 'navy']]).move([[fo, { y: 686 }, 0.45]]);
      b.sfx('pop', at[i] + 0.35, 0.4, -0.3 + i * 0.3); b.sfx('tick', ty[i], 0.4, -0.3 + i * 0.3);
    });
    const vx = b.box(X(0) + 122, 290, 300, 104, 'x', { style: 'ink', size: 60, mono: true }).show(c1 + 0.3, c2).move([[at[1], { x: X(1) + 122 }, 0.6], [at[2], { x: X(2) + 122 }, 0.6]]); void vx;
    b.text(120, 836, '类型写在值上，不写在变量上', { size: 52, w: 1680 }).show(fo + 0.3, c2);
    b.sfx('chime', fo + 0.2, 0.3);
    const i1 = y(5) - 0.1, f1 = y(6) - 0.1, eq = y(7) + 0.3, tr = y(7, '成立') - 0.15, only = y(7, '只看') - 0.1;
    b.text(120, 190, '数字，分两种', { size: 60 }).show(c2 + 0.2, i1 - 0.15);
    [['3', 'integer', i1, 0], ['3.0', 'float', f1, 1]].forEach(([v, t, a, k]) => {
      b.box(120 + k * 868, 300, 812, 260, v, { style: 'white', size: 150, mono: true, bw: 5 }).show(c2 + 0.3 + k * 0.15).paint([[0, 'white'], [only, 'navy']]);
      b.box(120 + k * 868, 560, 812, 120, t, { style: 'navy', size: 60, mono: true }).show(a + 0.5, Infinity, { dy: -30 }).paint([[0, 'navy'], [a + 2.2, 'lav'], [only, 'plain']]); b.sfx('blip', a + 0.5, 0.4, k ? 0.3 : -0.3);
      b.text(120 + k * 868, 232, `math.type(${v})`, { size: 42, mono: true, w: 812, color: DIM }).show(a, eq - 0.1);
    });
    b.box(120, 756, 1100, 150, '3 == 3.0', { style: 'sheet', size: 80, mono: true }).show(eq, Infinity, { dy: 30 }); b.box(1244, 756, 556, 150, 'true', { style: 'navy', size: 80, mono: true }).show(tr, Infinity, { dx: 40 }); b.sfx('chime', tr, 0.4);
    b.text(120, 190, '只看数值', { size: 52 }).show(only, Infinity);
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3);
  }

  // ── ② 整数绕成一个圈；浮点数的刻度越来越稀（v8–v13）──
  {
    const c1 = y(8) - 0.35, c2 = y(10) - 0.35, c3 = y(13) - 0.35, c4 = y(14) - 0.35, b = mk(c1, c4, [[y(8), 'c04_value.lua']]);
    // 环：0 在顶上，最大与最小在底部相邻
    const R = 290, GP = 0.32, CX = 960, CY = 520, pt = (a, r = R) => [CX + r * Math.sin(a), CY - r * Math.cos(a)], seg = (a0, a1) => { const n = 60; let d = ''; for (let i = 0; i <= n; i++) { const [x, Y] = pt(lerp(a0, a1, i / n)); d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + Y.toFixed(1) + ' '; } return d; };
    b.line(seg(0.0, Math.PI - GP), { w: 10, arrow: false }).show(c1 + 0.2, c2, 0.8); b.line(seg(0, -(Math.PI - GP)), { w: 10, arrow: false }).show(c1 + 0.2, c2, 0.8);
    b.box(CX - 60, CY - R - 34, 120, 68, '0', { style: 'white', size: 44, mono: true }).show(c1 + 0.3, c2);
    b.text(CX + R + 40, CY - 40, '越来越大', { size: 42, color: DIM }).show(c1 + 0.6, c2); b.text(CX - R - 250, CY - 40, '越来越小', { size: 42, color: DIM }).show(c1 + 0.6, c2);
    const mx = y(9) - 0.05, wr = y(9, '变成了') - 0.35;
    b.box(1070, 846, 730, 96, '最大　9223372036854775807', { style: 'white', size: 42, mono: true }).show(mx, c2, { dx: 40 }).paint([[0, 'navy'], [wr + 0.5, 'lav']]);
    b.box(120, 846, 730, 96, '-9223372036854775808　最小', { style: 'navy', size: 42, mono: true }).show(wr + 0.4, c2, { dx: -40 });
    b.line(seg(Math.PI - GP + 0.09, Math.PI + GP - 0.09), { color: 'red', w: 9, top: true }).show(wr, c2, 0.45); b.text(CX - 60, CY + R - 92, '+1', { size: 56, mono: true, w: 120 }).show(wr - 0.1, c2);
    const dot = b.box(0, 0, 44, 44, '', { style: 'navy', round: true, bw: 0 }).show(c1 + 0.5, c2);
    b.tick((t) => { const k = bdSm((t - c1 - 0.8) / (mx - c1 - 0.3)), w = bdSm((t - wr) / 0.5), a = lerp(0, Math.PI - GP, k) + w * 2 * GP, [x, Y] = pt(a); dot.e.style.left = (x - 22).toFixed(1) + 'px'; dot.e.style.top = (Y - 22).toFixed(1) + 'px'; });
    b.sfx('whoosh', wr, 0.4); b.sfx('blip', wr + 0.45, 0.4, -0.3);
    // 2^53 附近：整数一格一个，浮点数隔一个才有一格
    const TX = (k) => 360 + (k + 2) * 210, nb = y(10, '相邻') - 0.2, ad = y(11, '加 1') - 0.1, sm = y(11, '一样') - 0.2, hi = y(12, '精度') - 0.1;
    b.text(120, 190, '2 的 53 次方，9007199254740992', { size: 54 }).show(c2 + 0.2, c3);
    b.text(120, 392, '整数', { size: 48 }).show(c2 + 0.3, c3); b.text(120, 652, '浮点数', { size: 48 }).show(c2 + 0.5, c3);
    for (const Y of [470, 730]) b.line(`M${TX(-2) - 40},${Y} L${TX(4) + 60},${Y}`, { w: 6, color: 'rule' }).show(c2 + 0.3, c3, 0.5);
    for (let k = -2; k <= 4; k++) {
      const nm = k === 0 ? '2^53' : (k > 0 ? '+' : '−') + Math.abs(k), fl = k <= 0 || k % 2 === 0;
      b.box(TX(k) - 78, 360, 156, 90, nm, { style: k ? 'white' : 'lav', size: 44, mono: true }).show(c2 + 0.4 + (k + 2) * 0.07, c3).paint([[0, k ? 'white' : 'lav'], [k === 1 ? ad : Infinity, 'navy']]);
      b.box(TX(k) - 78, 620, 156, 90, fl ? nm : '', { style: fl ? (k ? 'white' : 'lav') : 'plain', dash: !fl, size: 44, mono: true }).show(nb - 0.3 + (k + 2) * 0.07, c3).paint([[0, fl ? (k ? 'white' : 'lav') : 'plain'], [k === 0 ? sm : Infinity, 'navy']]);
    }
    b.line(`M${TX(1)},478 L${TX(1)},540 L${TX(0)},540 L${TX(0)},608`, { color: 'red', w: 8, top: true }).show(ad + 0.6, c3, 0.6); b.text(TX(1) + 24, 510, '没有这一格，落到旁边', { size: 40 }).show(sm, c3);
    b.box(120, 812, 1180, 116, '2^53 + 1 == 2^53', { style: 'sheet', size: 64, mono: true }).show(ad - 0.6, c3, { dy: 30 }); b.box(1324, 812, 476, 116, 'true', { style: 'navy', size: 64, mono: true }).show(sm + 0.3, c3, { dx: 30 });
    b.box(1000, 172, 800, 92, '刻度隔着走', { style: 'lav', size: 46 }).show(hi, c3, { dx: 40 }); b.sfx('drive', ad + 0.6, 0.35); b.sfx('chime', sm + 0.3, 0.35);
    // v13：两样东西
    [['3', '整数', 0], ['3.0', '浮点数', 1]].forEach(([v, t, k]) => { b.box(120 + k * 868, 230, 812, 420, v, { style: k ? 'lav' : 'navy', size: 220, mono: true }).show(c3 + 0.15 + k * 0.2, Infinity, { dx: k ? 60 : -60 }); b.text(120 + k * 868, 690, t, { size: 72, w: 812 }).show(c3 + 0.4 + k * 0.2); });
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3);
  }

  // ── ③ 一个位置容得下任何值：16 个字节（v14–v23）──
  {
    const c1 = y(14) - 0.35, c2 = y(17) - 0.35, c3 = y(24) - 0.35, b = mk(c1, c3, [[y(14), 'c04_value.lua'], [y(17), 'lobject.h']]);
    const VS = ['1', '"one"', '{}', 'true', 'nil', '3.0', 'print'], tb = y(14, '表里') - 0.1, q = y(14, '事先') - 0.1, any = y(15) + 0.1, wh = y(16) + 0.1;
    b.text(120, 206, '变量 x', { size: 48 }).show(c1 + 0.15, c2); b.box(120, 280, 460, 230, '?', { style: 'white', size: 110, mono: true, bw: 6 }).show(c1 + 0.2, c2).say([[0, '?'], [any, '1'], [any + 0.6, '"one"'], [any + 1.2, '{}'], [any + 1.8, 'true'], [any + 2.4, '3.0']]).move([[wh, { h: 166 }, 0.3]]);
    b.text(660, 206, '一张表', { size: 48 }).show(tb, c2);
    for (let i = 0; i < 6; i++) { const X = 660 + (i % 3) * 388, Y = 280 + Math.floor(i / 3) * 254; b.box(X, Y, 364, 230, '?', { style: 'white', size: 84, mono: true, bw: 4 }).show(tb + 0.1 + i * 0.06, c2).say([[0, '?'], [any + 0.15 + i * 0.1, VS[(i + 1) % 7]], [any + 0.95 + i * 0.1, VS[(i + 3) % 7]], [any + 1.75 + i * 0.1, VS[(i + 5) % 7]]]).move([[wh + 0.3 + i * 0.12, { h: 166 }, 0.3]]); b.box(X, Y + 162, 364, 68, ['number', 'function', 'number', 'string', 'table', 'boolean'][i], { style: 'navy', size: 40, mono: true }).show(wh + 0.3 + i * 0.12, c2, { dy: 20 }); }
    b.box(120, 442, 460, 68, 'number', { style: 'navy', size: 40, mono: true }).show(wh, c2, { dy: 20 }); b.text(120, 560, '什么都得放得下', { size: 44 }).show(any, c2); b.text(120, 640, '放了什么，也得说清', { size: 44 }).show(wh, c2); void q;
    b.sfx('tick', any, 0.35); b.sfx('tick', any + 0.6, 0.35); b.sfx('tick', any + 1.2, 0.35); b.sfx('blip', wh, 0.35);
    // 16 个格子就是 16 个字节
    const BX = (i) => 120 + i * 105, BW = 99, BY = 520, BH = 150, two = y(17, '拆成') - 0.1, un = y(18) + 0.1, tg = y(20) + 0.1, nm = y(21, '叫作') - 0.1, all = y(22, '占') - 0.2, pad = y(23, '空着') - 0.4;
    const tp = y(19, '指针') - 0.1, ti = y(19, '整数') - 0.1, tf = y(19, '浮点数') - 0.1, on = y(19, '一次') - 0.1;
    b.src([
      [c2 + 0.15, [[49, 'typedef union Value {'], [50, '  struct GCObject *gc;    /* collectable objects */'], [53, '  lua_Integer i;   /* integer numbers */'], [54, '  lua_Number n;    /* float numbers */'], [57, '} Value;']], [[0, un, tp], [1, tp, ti], [2, ti, tf], [3, tf, on]]],
      [tg - 0.1, [[65, '#define TValuefields\tValue value_; lu_byte tt_'], [67, 'typedef struct TValue {'], [68, '  TValuefields;'], [69, '} TValue;']], [[0, tg + 0.2, nm], [1, nm, all - 0.1]]],
    ], { x: 120, y: 172, w: 1680, size: 32 });
    for (let i = 0; i < 8; i++) b.box(BX(i), BY, BW, BH, '', { style: 'navy' }).show(two + i * 0.04, Infinity, { dy: 30 }).paint([[0, 'navy'], [tg, 'lav'], [nm, 'navy'], [pad, 'lav']]);
    b.box(BX(8), BY, BW, BH, 'tt_', { style: 'lav', size: 40, mono: true }).show(two + 0.6, Infinity, { dy: 30 }).paint([[0, 'lav'], [tg, 'navy'], [pad, 'lav']]);
    for (let i = 9; i < 16; i++) b.box(BX(i), BY, BW, BH, '', { style: 'plain', dash: true, bw: 3 }).show(all + (i - 9) * 0.06, Infinity);
    b.text(BX(0), BY + BH + 14, 'Value，8 字节', { size: 42, w: 834 }).show(un); b.text(BX(8) - 80, BY + BH + 14, '标签，1 字节', { size: 38, w: 262 }).show(tg);
    [['指针', tp], ['整数', ti], ['浮点数', tf]].forEach(([x, a], i, l) => { b.box(120 + i * 280, 760, 270, 92, x, { style: 'white', size: 46 }).show(un + 0.5 + i * 0.12, tg - 0.1).paint([[0, 'white'], [a, 'navy'], [(l[i + 1] || [0, on + 0.9])[1], 'white']]); b.sfx('tick', a, 0.4, -0.3 + i * 0.2); });
    b.text(120, 868, '一次只装一种', { size: 42, color: DIM }).show(on, tg - 0.1);
    clear(b.box(110, BY - 10, 105 * 9 + 6, BH + 20, '', { bw: 9 })).show(nm, all - 0.1, { d: 0.3 }); b.text(120, 768, '标签值', { size: 100 }).show(nm, Infinity, { dy: 30 }); b.text(470, 806, 'TValue', { size: 64, mono: true }).show(y(21, '类型名') - 0.1);
    clear(b.box(110, BY - 10, 1692, BH + 20, '', { bw: 9 })).show(all + 0.4, Infinity, { d: 0.3 }); b.text(1080, 730, '16 字节', { size: 100, w: 720, align: 'right' }).show(y(22, '16') - 0.15); b.text(1080, 852, '64 位 Windows', { size: 40, w: 720, align: 'right', color: DIM }).show(y(22, 'Windows') - 0.1);
    b.text(BX(9), BY + 48, '空着，为了对齐', { size: 48, w: 730 }).show(pad); b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3); b.sfx('chime', nm, 0.35); b.sfx('thud', all + 0.4, 0.4);
  }

  // ── ④ 标签的八个位（v24–v35）──
  {
    const c1 = y(24) - 0.35, c2 = y(36) - 0.35, b = mk(c1, c2, [[y(24), 'lobject.h'], [y(26), 'lua.h'], [y(32), 'lobject.h']]);
    const X = (bit) => 120 + (7 - bit) * 212, W = 198, YY = 250, base = y(25) - 0.05, var_ = y(32) - 0.05, gc = y(35, '记着') - 0.2;
    // 每一刻标签里的数，决定八个位各是 0 还是 1
    const TY = [['nil', 0], ['布尔', 1], ['数字', 3], ['字符串', 4], ['函数', 6], ['表', 5]].map(([n, v]) => [y(27, n) - 0.1, v]);
    const VALS = [[0, 3], ...TY.map(([t, v]) => [t, v]), [y(28) - 0.05, 7], [y(29) - 0.05, 8], [var_, 3], [y(33, '浮点数') - 0.1, 0x13], [y(34, 'integer') - 0.1, 3], [y(34, 'float') - 0.1, 0x13], [y(34, '这两位'), 3], [gc + 0.9, 0x44], [gc + 2.0, 0x45]].sort((a, c) => a[0] - c[0]);
    const at = (t) => { let v = VALS[0][1]; for (const [a, x] of VALS) if (t >= a) v = x; return v; };
    b.text(120, 176, '标签', { size: 44, color: DIM }).show(c1 + 0.2, y(24, '第 0') - 0.3);
    b.box(120, 578, X(0) + W - 120, 172, 'x = 1，标签这个字节是 03', { style: 'lav', size: 64 }).show(c1 + 0.5, y(26) - 0.1, { dy: 30 });
    for (let bit = 7; bit >= 0; bit--) {
      const g = bit < 4 ? 'b' : bit < 6 ? 'v' : bit === 6 ? 'g' : 'x';
      const o = b.box(X(bit), YY, W, 190, '0', { style: 'white', size: 100, mono: true, bw: 5 }).show(c1 + 0.2 + (7 - bit) * 0.05, Infinity, { dy: 30 });
      b.text(X(bit), 196, String(bit), { size: 38, mono: true, w: W, color: DIM }).show(Math.max(c1 + 0.4, y(24, '第 0') - 0.2 + bit * 0.14));
      o.paint(g === 'b' ? [[0, 'white'], [base, 'navy'], [y(29) + 4.4, 'lav']] : g === 'v' ? [[0, 'white'], [var_, 'navy'], [gc, 'lav']] : g === 'g' ? [[0, 'white'], [gc, 'navy']] : [[0, 'plain']]);
      b.tick((t) => { const s = (at(t) >> bit) & 1 ? '1' : '0'; if (o.v.textContent !== s) o.v.textContent = s; });
    }
    b.box(X(3), 456, X(0) + W - X(3), 76, '基本类型', { style: 'navy', size: 44 }).show(base + 0.2, Infinity, { dy: -20 }).paint([[0, 'navy'], [var_, 'lav']]); b.box(X(5), 456, X(4) + W - X(5), 76, '变体', { style: 'navy', size: 44 }).show(var_ + 0.2, Infinity, { dy: -20 }).paint([[0, 'navy'], [gc, 'lav']]); b.box(X(6), 456, W, 76, '归回收', { style: 'navy', size: 44 }).show(gc + 0.2, Infinity, { dy: -20 });
    // 八种基本类型，说到谁，上面的低四位就变成谁的编号
    const T8 = [['nil', '0', TY[0][0]], ['布尔', '1', TY[1][0]], ['数字', '3', TY[2][0]], ['字符串', '4', TY[3][0]], ['函数', '6', TY[4][0]], ['表', '5', TY[5][0]], ['userdata', '7', y(28) - 0.05], ['线程', '8', y(29) - 0.05]], out = var_ - 0.2, halt = y(29, '停下') - 0.1, wake = Math.max(halt + 0.8, y(29, '醒来') + 0.05);
    T8.forEach(([n, v, a], i) => {
      const x = 120 + (i % 4) * 424, Y = 578 + Math.floor(i / 4) * 188, nx = i < 5 ? T8[i + 1][2] : i === 5 ? y(27, '表') + 1.1 : i === 6 ? y(29) - 0.05 : y(29) + 4.4;
      b.box(x, Y, 408, 172, '', { style: 'plain', bw: 3 }).show(y(26) + 0.1 + i * 0.07, out).paint([[0, 'plain'], [a, 'navy'], ...(i === 7 ? [[halt, 'lav'], [wake, 'navy']] : []), [nx, 'lav']]);   // 线程那一格真的停一下，再醒来
      const l = b.text(x, Y + 30, n, { size: 58, w: 300 }).show(y(26) + 0.15 + i * 0.07, out), k = b.text(x + 300, Y + 34, v, { size: 56, mono: true, w: 90 }).show(y(26) + 0.15 + i * 0.07, out), u = i > 5 ? b.text(x, Y + 112, ['替 C 存放数据', '停下，也能醒来'][i - 6], { size: 36, w: 408 }).show(i === 6 ? y(28, '存放') - 0.2 : y(29, '停下') - 0.2, out) : null;
      b.tick((t) => { const c = t >= a + 0.1 && t < nx + 0.1 && !(i === 7 && t >= halt + 0.1 && t < wake + 0.1) ? '#FFFFFF' : '#000080'; for (const q of [l, k, u]) if (q && q.e.style.color !== c) q.e.style.color = c; }); b.sfx('tick', a, 0.35, -0.3 + (i % 4) * 0.2);
    });
    // 变体：3 与 3.0
    b.src([[var_ + 0.1, [[42, '#define makevariant(t,v)\t((t) | ((v) << 4))']], [[0, var_ + 0.4, y(33)]]], [gc - 0.05, [[312, '#define BIT_ISCOLLECTABLE\t(1 << 6)']], [[0, gc + 0.2, c2]]]], { x: 120, y: 570, w: 1680, size: 36 });
    [['3', 'integer', '00', y(33, '整数') - 0.1, y(34, 'integer') - 0.1, y(34, 'float') - 0.1], ['3.0', 'float', '01', y(33, '浮点数') - 0.1, y(34, 'float') - 0.1, y(34, '这两位')]].forEach(([v, n, d, a, h1, h2], i) => {
      const Y = 676 + i * 134; b.box(120, Y, 1680, 120, '', { style: 'white', bw: 3 }).show(a, gc - 0.1, { dy: 20 }).paint([[0, 'navy'], [i ? y(34) : y(33, '浮点数') - 0.1, 'white'], [h1, 'navy'], [h2, 'white']]);
      const q = [b.text(160, Y + 26, v, { size: 56, mono: true }), b.text(520, Y + 28, d, { size: 56, mono: true }), b.text(900, Y + 28, n, { size: 54, mono: true })]; q.forEach((o) => o.show(a + 0.05, gc - 0.1, { dy: 20 }));
      b.tick((t) => { const w1 = (t >= a && t < (i ? y(34) : y(33, '浮点数') - 0.1) + 0.12) || (t >= h1 + 0.12 && t < h2 + 0.12), c = w1 ? '#FFFFFF' : '#000080'; q.forEach((o) => { if (o.e.style.color !== c) o.e.style.color = c; }); }); b.sfx('blip', a, 0.35, i ? 0.3 : -0.3);
    });
    [['0', '数字、布尔、nil：不归', 'white', gc + 0.4], ['1', '字符串、表：归', 'navy', gc + 0.9]].forEach(([d, x, st, a], i) => b.box(120, 676 + i * 134, 1680, 120, d + '　　' + x, { style: st, size: 54, align: 'left' }).show(a, Infinity, { dy: 20 }));
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('chime', gc, 0.35);
  }

  // ── ⑤ 住在值里，还是住在堆上（v36–v46）──
  {
    const c1 = y(36) - 0.35, c2 = y(44) - 0.35, c3 = y(47) - 0.35, b = mk(c1, c3, [[y(36), 'lobject.h']]);
    const bo = y(37) + 0.1, ni = bo + 1.4, st = y(38) - 0.05, hp = y(39) - 0.1, ptr = y(40, '指针') - 0.6, x1 = y(41) + 0.1, x2 = y(41, '成') - 0.1, x3 = x2 + 1.2, big = y(42) + 0.1, tg = y(43, '标签') - 0.1, ct = y(43, '内容') - 0.1;
    b.text(120, 204, 'x', { size: 96, mono: true }).show(c1 + 0.2, c2);
    const val = b.box(220, 190, 900, 150, '1', { style: 'navy', size: 84, mono: true }).show(c1 + 0.2, c2).say([[0, '1'], [bo, ''], [st, '指针'], [x1, '1'], [x2, '指针']]).paint([[0, 'navy'], [bo, 'plain'], [st, 'lav'], [ptr, 'navy'], [x1, 'navy'], [x1 + 0.9, 'lav'], [ct, 'navy']]); void val;
    b.box(1130, 190, 220, 150, '03', { style: 'lav', size: 76, mono: true }).show(c1 + 0.2, c2).say([[0, '03'], [bo, '11'], [ni, '00'], [st, '44'], [x1, '03'], [x2, '44'], [x3, '45']]).paint([[0, 'lav'], [bo, 'navy'], [st, 'lav'], [x1 + 0.9, 'lav'], [tg, 'navy'], [ct, 'lav']]);
    b.text(1380, 232, 'integer', { size: 56, mono: true }).show(c1 + 0.3, c2).say([[0, 'integer'], [bo, 'true'], [ni, 'nil'], [st, 'string'], [x1, 'integer'], [x2, 'string'], [x3, 'table']]);
    b.text(220, 356, '内容，8 字节', { size: 38, w: 900, color: DIM }).show(c1 + 0.4, c2); b.text(1130, 356, '标签', { size: 38, w: 220, color: DIM }).show(c1 + 0.4, c2);
    b.box(120, 450, 1680, 490, '', { style: 'sheet', bw: 4 }).show(c1 + 0.3, c2); b.text(150, 466, '堆', { size: 54 }).show(c1 + 0.35, c2);
    b.text(120, 630, '另外分配：0 字节', { size: 72, w: 1680, color: DIM }).show(y(36) + 0.2, st - 0.1);
    b.box(260, 640, 660, 180, '"one"', { style: 'navy', size: 80, mono: true }).show(y(38, '字符串') - 0.1, c2, { dy: 40 }).paint([[0, 'navy'], [x1, 'lav'], [x2, 'navy'], [x3, 'lav']]); b.box(1100, 580, 560, 290, '{}', { style: 'navy', size: 110, mono: true }).show(y(38, '表') - 0.1, c2, { dy: 40 }).paint([[0, 'navy'], [hp + 1.2, 'lav'], [x3, 'navy']]);
    b.line('M860,344 L860,628', { color: 'navy', w: 9, top: true }).show(ptr, x1 - 0.1, 0.5).show(x2, x3, 0.4); b.line('M960,344 L960,520 L1380,520 L1380,568', { color: 'navy', w: 9, top: true }).show(x3, c2, 0.5);
    clear(b.box(210, 180, 1150, 170, '', { bw: 10 })).show(big, tg, { d: 0.3 }); b.text(1380, 356, '共 16 字节', { size: 38 }).show(big, c2);
    [bo, st, x2, x3].forEach((t) => b.sfx('tick', t, 0.4)); b.sfx('drive', ptr, 0.35);
    // 对象的开头：next、tt、marked
    const hd = y(44, '开头') - 0.1, ttt = y(45, 'tt') - 0.15, mk_ = y(45, 'marked') - 0.1, nx = y(46) + 0.1, on = y(46, '一个个') - 0.3;
    b.src([[c2 + 0.15, [[302, '#define CommonHeader\tstruct GCObject *next; lu_byte tt; lu_byte marked']], [[0, hd, c3]]]], { x: 120, y: 166, w: 1680, size: 33 });
    [['"one"', 0], ['{}', 1], ['函数', 2]].forEach(([n, k]) => {
      const X0 = 120, Y = 300 + k * 222, W3 = [330, 200, 300], NMS = ['next', 'tt', 'marked'];
      let x = X0; NMS.forEach((m, i) => { const on1 = [nx, ttt, mk_][i], off = [Infinity, mk_, nx][i]; b.box(x, Y, W3[i], 150, m, { style: 'lav', size: 50, mono: true }).show(c2 + 0.2 + k * 0.12, Infinity, { dx: -30 }).paint([[0, 'white'], [hd, 'navy'], [ttt, 'lav'], [on1 + 0.01, 'navy'], [off, 'lav']].sort((p, q) => p[0] - q[0])); x += W3[i] + 6; });
      b.box(x, Y, 1800 - x, 150, n, { style: 'white', size: 64, mono: k < 2 }).show(c2 + 0.2 + k * 0.12, Infinity, { dx: 30 });
      if (k < 2) b.line(`M285,${Y + 156} L285,${Y + 214}`, { color: 'navy', w: 9, top: true }).show(on + 0.5 + k * 0.6, Infinity, 0.35);
    });
    b.text(1000, 246, '每个对象自己的内容', { size: 36, w: 800, color: DIM }).show(hd + 0.3); b.text(120, 246, '所有对象都一样的开头', { size: 36, w: 842, color: DIM }).show(hd + 0.1);
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3); b.sfx('tick', on + 0.5, 0.4); b.sfx('tick', on + 1.1, 0.4);
  }

  // ── ⑥ 到处是字符串（v47–v50）──
  {
    const c1 = y(47) - 0.35, c2 = y(49) - 0.35, c3 = y(51) - 0.35, b = mk(c1, c3, [[y(47), '02_counter.lua']]);
    const F1 = ['value', 'label', '__index', 'create', 'yield', 'resume', 'status'], G1 = ['setmetatable', 'print', 'coroutine', 'pcall', 'error', 'assert'], fa = y(48, '字段名') - 0.1, ga = y(48, '全局变量') - 0.1;
    b.text(120, 190, '字段名', { size: 52 }).show(fa, c2); b.text(990, 190, '全局变量的名字', { size: 52 }).show(ga, c2);
    F1.forEach((x, i) => b.box(120 + (i % 2) * 420, 280 + Math.floor(i / 2) * 164, 404, 146, x, { style: 'white', size: 54, mono: true }).show(c1 + 0.3 + i * 0.13, c2, { dy: 24 }).paint([[0, 'white'], [fa, 'navy'], [ga, 'lav']]));
    G1.forEach((x, i) => b.box(990 + (i % 2) * 414, 280 + Math.floor(i / 2) * 164, 398, 146, x, { style: 'white', size: 48, mono: true }).show(c1 + 0.4 + i * 0.13, c2, { dy: 24 }).paint([[0, 'white'], [ga, 'navy']]));
    // 每出现一次新建一份，比较就得一个字节一个字节来
    const nw = y(49) - 0.05, cmp = y(50) + 0.2, by = y(50, '一个字节') - 0.3;
    const CNT = DATA.counter.src.join('\n').split('value').length - 1, n6 = Math.min(6, CNT);
    for (let i = 0; i < n6; i++) b.box(120 + (i % 3) * 568, 190 + Math.floor(i / 3) * 150, 544, 130, 'value', { style: 'lav', size: 60, mono: true }).show(nw + i * 0.4, c3, { dy: 30 }).paint([[0, 'lav'], [i < 2 ? cmp : Infinity, 'navy']]);
    [0, 1].forEach((r) => 'value'.split('').forEach((c, i) => b.box(120 + i * 200, 536 + r * 190, 184, 150, c, { style: 'white', size: 86, mono: true, bw: 4 }).show(cmp + 0.1 + r * 0.15, c3).paint([[0, 'white'], [by + i * 0.42, 'navy']])));
    'value'.split('').forEach((c, i) => { b.sfx('tick', by + i * 0.42, 0.45, -0.3 + i * 0.1); }); b.text(1160, 640, '比到最后一个字节，', { size: 48 }).show(by + 0.4, c3); b.text(1160, 710, '才知道是不是一样', { size: 48 }).show(by + 0.4, c3);
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3);
  }

  // ── ⑦ 驻留（v51–v62）──
  {
    const c1 = y(51) - 0.35, c2 = y(59) - 0.35, b = mk(c1, end, [[y(51), 'lstring.c']]);
    const q0 = y(52) - 0.1, tab = y(52, '全局') - 0.2, fnd = y(53) + 0.2, use = y(53, '就用') - 0.1, nm = y(54) + 0.1, one = y(55, '只有一个') - 0.2, pc = y(56, '指针') - 0.3, hs = y(57, '哈希值') - 0.2, fast = y(58) + 0.1;
    b.src([
      [c1 + 0.15, [[250, 'if (l <= LUAI_MAXSHORTLEN)  /* short string? */'], [251, '  return internshrstr(L, str, l);']], [[0, y(51, '40') - 0.2, q0]]],
      [q0, [[221, 'for (ts = *list; ts != NULL; ts = ts->u.hnext) {'], [223, '    (memcmp(str, getshrstr(ts), l * sizeof(char)) == 0)) {'], [227, '  return ts;']], [[0, tab, fnd], [1, fnd, use], [2, use, nm]]],
      [hs - 0.1, [[218, 'unsigned int h = luaS_hash(str, l, g->seed);'], [235, 'ts = createstrobj(L, sizestrshr(l), LUA_VSHRSTR, h);']], [[0, hs + 0.2, y(57, '带在') - 0.1], [1, y(57, '带在') - 0.1, fast]]],
    ], { x: 120, y: 172, w: 1680, size: 32, until: c2 - 0.02 });
    b.box(120, 356, 560, 120, 'label', { style: 'navy', size: 60, mono: true }).show(y(51, '短字符串') - 0.1, c2, { dx: -40 }).paint([[0, 'navy'], [use, 'lav']]); b.text(710, 392, '不超过 40 字节', { size: 44 }).show(y(51, '40') - 0.1, tab);
    // 全局的字符串表：八个桶，对象挂在桶下
    b.text(700, 500, '全局的字符串表', { size: 42, color: DIM }).show(tab, one - 0.1);
    for (let i = 0; i < 8; i++) b.box(120 + i * 210, 560, 200, 76, '', { style: 'white', bw: 4 }).show(tab + i * 0.05, one - 0.1).paint([[0, 'white'], [i === 2 ? tab + 0.8 : Infinity, 'navy']]);
    [['value', 0], ['print', 4], ['counter', 6]].forEach(([x, i]) => { b.box(120 + i * 210, 700, 290, 90, x, { style: 'plain', size: 44, mono: true }).show(tab + 0.3, one - 0.1); b.line(`M${220 + i * 210},640 L${220 + i * 210},692`, { w: 5, color: 'rule' }).show(tab + 0.3, one - 0.1, 0.2); });
    b.line('M400,482 L400,524 L640,524 L640,552', { w: 7, top: true }).show(tab + 0.6, one, 0.4);
    b.box(540, 700, 380, 120, 'label', { style: 'white', size: 60, mono: true, bw: 5 }).show(tab + 0.35, c2).paint([[0, 'white'], [fnd, 'navy']]).move([[one, { x: 560, y: 620, w: 800, h: 170 }, 0.6]]); b.line('M640,640 L640,690', { w: 7 }).show(tab + 0.35, one, 0.2);
    b.text(540, 846, '有，就用这一个', { size: 46 }).show(use, nm);
    b.text(1000, 392, '驻留', { size: 104 }).show(nm, one, { dy: 30 }).move([[0, { y: 350 }, 0.01]]); b.gloss(120, 868, 1680, '驻留', '内容相同的短字符串，只留一个对象', nm + 0.1, hs - 0.1);
    // 两个变量指着同一个对象，比较指针就够
    b.box(1240, 356, 560, 120, 'label', { style: 'lav', size: 60, mono: true }).show(one, c2, { dx: 40 }); [[400, 800], [1520, 1120]].forEach(([p, q]) => b.line(`M${p},482 L${p},550 L${q},550 L${q},608`, { w: 8, top: true }).show(one + 0.4, c2, 0.5)); b.box(700, 356, 520, 120, '指针 == 指针', { style: 'navy', size: 50 }).show(pc, c2, { dy: -20 }).paint([[0, 'navy'], [hs, 'lav']]);
    b.box(560, 796, 800, 120, '哈希值，出生时算好', { style: 'navy', size: 54 }).show(hs, c2, { dy: -30 }); b.text(1392, 826, '查表直接用', { size: 48 }).show(fast, c2);
    b.sfx('pop', y(51, '短字符串') - 0.1, 0.4, -0.3); b.sfx('drive', tab + 0.6, 0.3); b.sfx('chime', fnd, 0.4); b.sfx('blip', pc, 0.4); b.sfx('tick', hs, 0.4);
    // 实验：两块内存，各造一次
    const mk1 = y(60) - 0.05, same = y(61, '同一个') - 0.2, lg = y(62) - 0.05, two = y(62, '两个') - 0.2;
    b.src([[c2 + 0.15, [[252, 'else {'], [256, '  ts = luaS_createlngstrobj(L, l);'], [257, '  memcpy(getlngstr(ts), str, l * sizeof(char));'], [258, '  return ts;']], [[1, y(59, '不驻留') - 0.3, mk1]]]], { x: 120, y: 190, w: 1680, size: 40, until: mk1 - 0.05 });
    b.text(120, 186, '短字符串：驻留', { size: 48 }).show(mk1, Infinity); b.text(120, 566, '超过 40 字节：不驻留', { size: 48 }).show(c2 + 0.2, Infinity);
    b.box(120, 646, 1680, 290, '', { style: 'plain', bw: 3 }).show(c2 + 0.25); b.box(120, 262, 1680, 270, '', { style: 'plain', bw: 3 }).show(mk1);
    [0, 1].forEach((i) => {
      b.box(150, 286 + i * 116, 620, 104, '内存 ' + (i + 1) + '：label', { style: 'lav', size: 44 }).show(mk1 + 0.3 + i * 0.5); b.line(`M776,${338 + i * 116} L1060,${396}`, { w: 7, top: true }).show(same - 0.3 + i * 0.15, Infinity, 0.4);
      b.box(150, 676 + i * 122, 620, 108, '内存 ' + (i + 1) + '：41 个 x', { style: 'lav', size: 44 }).show(lg + 0.2 + i * 0.4); b.line(`M776,${730 + i * 122} L1060,${730 + i * 122}`, { w: 7, top: true }).show(two - 0.3 + i * 0.15, Infinity, 0.4);
      b.box(1076, 676 + i * 122, 694, 108, '第 ' + (i + 1) + ' 个对象', { style: 'navy', size: 50 }).show(two + i * 0.2, Infinity, { dx: 40 }); b.sfx('blip', two + i * 0.2, 0.4, 0.3);
    });
    b.box(1076, 330, 694, 132, '同一个对象', { style: 'navy', size: 56 }).show(same, Infinity, { dx: 40 }); b.sfx('chime', same, 0.4, 0.3);
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3);
  }
}
