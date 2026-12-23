// 第 18 章的整屏画面：四种一再出现的做法、手册的那句话、三万多行、六样东西、从 main 到 luaV_execute、三个问题、宿主里的标志。
function boardsEnd() {
  const y = (n, w) => (w ? T('z' + n, w) : T('z' + n)), e = (n) => Tend('z' + n), end = L.scenes.find((x) => x.id === 'end').end;
  const mk = (a, z, files, o = {}) => board('end', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, files, ...o });

  // ── ① 四种做法（z1–z9）──
  {
    const c1 = y(1) - 0.3, c2 = y(13) - 0.35, b = mk(c1, c2, [[y(1), ''], [y(3), 'lstring.c'], [y(5), 'ldo.c'], [y(6), 'ltable.c'], [y(7), 'lvm.c']]);
    const Q = [[120, 176], [972, 176], [120, 566], [972, 566]], at = [y(3) - 0.15, y(5) - 0.15, y(6) - 0.15, y(7) - 0.15], NM = ['驻留', 'longjmp', '表', '快路与后备'];
    Q.forEach(([x, Y], i) => {
      b.box(x, Y, 828, 374, '', { style: 'plain', bw: 3 }).show(c1 + 0.2 + i * 0.12).paint([[0, 'plain'], [at[i], 'white'], [at[i + 1] || c2, 'plain']]);
      b.text(x + 28, Y + 16, NM[i], { size: 48 }).show(at[i]); b.sfx('pop', at[i], 0.4, i % 2 ? 0.3 : -0.3);
      const q = b.text(x, Y + 130, '?', { size: 96, w: 828, color: '#7A7AD0' }).show(c1 + 0.4 + i * 0.12, at[i] - 0.15); void q;
    });
    { // 驻留
      const [x, Y] = Q[0], k = y(4) - 0.05;
      [0, 1].forEach((i) => { b.box(x + 40, Y + 104 + i * 74, 190, 60, '指针', { style: 'white', size: 34 }).show(at[0] + 0.3 + i * 0.12); b.line(`M${x + 236},${Y + 134 + i * 74} L${x + 356},${Y + 171}`, { w: 5, top: true }).show(at[0] + 0.55 + i * 0.12, Infinity, 0.3); });
      b.box(x + 370, Y + 116, 410, 110, '"counter"', { style: 'navy', size: 46, mono: true }).show(at[0] + 0.45).paint([[0, 'navy'], [k, 'lav']]);
      b.box(x + 40, Y + 270, 330, 80, 'function', { style: 'lav', size: 40, mono: true }).show(k + 0.1); b.box(x + 384, Y + 270, 90, 80, '9', { style: 'navy', size: 44, mono: true }).show(k + 0.5); b.text(x + 496, Y + 286, '只看这一个字节', { size: 38 }).show(y(4, '只看') - 0.1);
    }
    { // longjmp
      const [x, Y] = Q[1];
      ['', '', '跳转点'].forEach((t, i) => b.box(x + 60, Y + 100 + i * 84, 300, 74, t, { style: i === 2 ? 'white' : 'ink', size: 38 }).show(at[1] + 0.2 + (2 - i) * 0.12));
      b.line(`M${x + 366},${Y + 137} L${x + 430},${Y + 137} L${x + 430},${Y + 305} L${x + 374},${Y + 305}`, { color: 'red', w: 7, top: true }).show(at[1] + 0.6, Infinity, 0.5); b.sfx('drive', at[1] + 0.6, 0.35, 0.3);
      b.box(x + 480, Y + 116, 300, 90, '处理错误', { style: 'navy', size: 42 }).show(y(5, '处理') - 0.1, Infinity, { dx: -30 }).paint([[0, 'navy'], [y(5, '暂停') - 0.1, 'lav']]); b.box(x + 480, Y + 226, 300, 90, '暂停协程', { style: 'navy', size: 42 }).show(y(5, '暂停') - 0.1, Infinity, { dx: -30 }).paint([[0, 'navy'], [at[2], 'lav']]);
    }
    { // 表
      const [x, Y] = Q[2], W5 = ['数组', '记录', '全局表', '元表', '注册表'], all = y(6, '全都是') - 0.1;
      b.box(x + 254, Y + 100, 320, 110, '表', { style: 'navy', size: 60 }).show(all, Infinity, { dy: -30 });
      W5.forEach((w, i) => { const a = y(6, w) - 0.1, X = x + 34 + i * 154; b.box(X, Y + 270, 144, 80, w, { style: 'navy', size: 36 }).show(a, Infinity, { dy: 24 }).paint([[0, 'navy'], [all, 'lav']]); b.line(`M${X + 72},${Y + 264} L${x + 414 + (i - 2) * 50},${Y + 218}`, { w: 5 }).show(all + 0.15 + i * 0.06, Infinity, 0.25); b.sfx('tick', a, 0.35, -0.3 + i * 0.12); });
    }
    { // 快路与后备
      const [x, Y] = Q[3], f = y(8) - 0.1, s = y(9) - 0.1, sk = y(8, '跳过') - 0.1;
      b.box(x + 30, Y + 112, 240, 90, '整数 + 整数', { style: 'lav', size: 36 }).show(y(7, '常见') - 0.1); b.line(`M${x + 276},${Y + 157} L${x + 326},${Y + 157}`, { w: 6 }).show(f + 0.3, Infinity, 0.2); b.box(x + 340, Y + 112, 180, 90, 'ADD', { style: 'navy', size: 42, mono: true }).show(f + 0.4).paint([[0, 'navy'], [s, 'lav']]);
      b.box(x + 590, Y + 112, 200, 90, 'MMBIN', { style: 'plain', dash: true, size: 38, mono: true }).show(sk); b.line(`M${x + 526},${Y + 130} C${x + 580},${Y + 70} ${x + 770},${Y + 70} ${x + 800},${Y + 106}`, { color: 'red', w: 6, top: true }).show(sk + 0.1, Infinity, 0.45);
      b.box(x + 30, Y + 244, 240, 90, '"10" + 1', { style: 'lav', size: 36, mono: true }).show(y(7, '少见') - 0.1); b.line(`M${x + 276},${Y + 289} L${x + 326},${Y + 289}`, { w: 6 }).show(s + 0.3, Infinity, 0.2); b.box(x + 340, Y + 244, 180, 90, 'MMBIN', { style: 'navy', size: 42, mono: true }).show(s + 0.4); b.line(`M${x + 526},${Y + 289} L${x + 576},${Y + 289}`, { w: 6 }).show(y(9, '交给') - 0.1, Infinity, 0.2); b.box(x + 590, Y + 244, 200, 90, '字符串库', { style: 'navy', size: 38 }).show(y(9, '字符串库') - 0.15);
    }
    b.sfx('whoosh', c1 + 0.15, 0.35);
  }

  // ── ② 手册的第一章；三万多行（z13–z18）──
  {
    const c1 = y(13) - 0.35, c2 = y(16) - 0.35, c3 = y(19) - 0.35, b = mk(c1, c3, [[y(13), '']]);
    b.text(120, 190, '《Lua 5.5 参考手册》第 1 章', { size: 38, color: DIM }).show(c1 + 0.15, c2);
    const P = [[y(14) - 0.05, y(14, '描述') - 0.1], [y(14, '描述') - 0.1, y(14, '语义') - 0.1], [y(14, '语义') - 0.1, y(15)]];
    const LN = [['Lua combines simple procedural syntax', 0], ['with powerful data description constructs', 1], ['based on associative arrays', 1], ['and extensible semantics', 2]];
    LN.forEach(([x, k], i) => b.box(120, 266 + i * 92, 1680, 82, x, { style: 'white', size: 54, align: 'left', bw: 0 }).show(c1 + 0.25 + i * 0.18, c2, { dy: 16 }).paint([[0, 'white'], [P[k][0], 'navy'], [P[k][1], 'white'], [k ? y(15, k === 1 ? '描述' : '扩展') - 0.1 : Infinity, 'navy'], [k === 1 ? y(15, '扩展') - 0.1 : Infinity, 'white']], 0.2));
    ['语法简单', '描述数据的能力强', '语义可以扩展'].forEach((x, i) => b.box(120 + i * 568, 668, 544, 100, x, { style: 'lav', size: 46 }).show(P[i][0], c2, { dy: 24 }));
    [['表', 1, y(15, '表') - 0.15], ['元表', 2, y(15, '元表') - 0.15]].forEach(([x, i, a]) => { b.line(`M${120 + i * 568 + 272},774 L${120 + i * 568 + 272},812`, { w: 6 }).show(a - 0.1, c2, 0.2); b.box(120 + i * 568, 822, 544, 116, x, { style: 'navy', size: 60 }).show(a, c2, { dy: -24 }); b.sfx('blip', a, 0.4, i === 1 ? 0 : 0.3); });
    // 三万多行：一格一百行，铺满
    b.text(120, 200, '生产级的解释器', { size: 84 }).show(c2 + 0.2, c3);
    b.text(120, 330, 'lua.org：许多工业应用', { size: 46, color: DIM }).show(y(17) + 0.1, c3);
    ['嵌入式系统', '游戏'].forEach((x, i) => { const a = y(17, x) - 0.15; b.box(760 + i * 380, 318, 360, 86, x, { style: 'lav', size: 44 }).show(a, c3, { dx: 30 }); b.sfx('pop', a, 0.35, 0.3); });
    const t0 = y(18) - 0.05, t1 = y(18, '只有') + 0.3, tot = DATA.totals.lines, N = Math.ceil(tot / 200), CO = 41, cw = 1680 / CO;
    for (let i = 0; i < N; i++) b.box(120 + (i % CO) * cw, 452 + Math.floor(i / CO) * 41, cw - 6, 34, '', { style: 'plain', bw: 2 }).show(c2 + 0.5 + i * 0.012, c3, { d: 0.2 });
    for (let i = 0; i < N; i++) b.box(120 + (i % CO) * cw, 452 + Math.floor(i / CO) * 41, cw - 6, 34, '', { style: i % 7 === 3 ? 'lav' : 'navy', bw: 0 }).show(lerp(t0, t1, i / N), c3, { d: 0.12 });
    const num = b.text(120, 650, '0', { size: 200, mono: true }).show(t0, c3), unit = b.text(1010, 744, '行 C，连同注释和空行', { size: 56 }).show(t0 + 0.2, c3); void unit;
    b.tick((t) => { const v = String(Math.round(tot * ease.out3(clamp((t - t0) / (t1 - t0 + 0.2))))).replace(/\B(?=(\d{3})+$)/g, ' '); if (num.v.textContent !== v) num.v.textContent = v; });
    b.text(120, 890, '一格 200 行', { size: 34, color: DIM }).show(t0 + 0.4, c3);
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('whoosh', c2 + 0.1, 0.35); b.sfx('drive', t0, 0.4); b.sfx('thud', t1 + 0.2, 0.45);
  }

  // ── ③ 撑起它的六样东西（z19–z23）──
  {
    const c1 = y(19) - 0.35, c2 = y(24) - 0.35, b = mk(c1, c2, [[y(19), '']]), G = (i) => [120 + (i % 3) * 568, i < 3 ? 176 : 566];
    const NM = ['标签值', '表', '解释循环', '栈', '跳转点', '虚拟栈'], DO = ['存值，也说明类型', '数组、记录、元表', '快路，也走后备', '寄存器、调用帧、上值', '错误，也管协程', '传值，也管调用'];
    const at = [y(20, '标签值'), y(20, '一种表'), y(20, '解释循环'), y(20, '栈'), y(21, '跳转点'), y(21, '虚拟栈')].map((t) => t - 0.15), one = y(22, '合在一起') - 0.1, whole = y(22, '成了') - 0.1, more = y(23, '多做') - 0.3;
    NM.forEach((n, i) => {
      const [x, Y] = G(i), nx = at[i + 1] || y(22) - 0.1;
      b.box(x, Y, 544, 374, '', { style: 'lav', bw: 3 }).show(c1 + 0.15 + i * 0.45, Infinity, { dy: 30 }).paint([[0, 'lav'], [at[i], 'white'], [one, 'white']]).move([[one, { x: 120 + (i % 3) * 560, w: 560, y: i < 3 ? 176 : 560, h: 384 }, 0.6]]);
      b.box(x + 20, Y + 280, 504, 76, n, { style: 'navy', size: 44 }).show(at[i], more + i * 0.22, { dy: 24, out: 0.15 }).paint([[0, 'navy'], [nx, 'lav'], [whole + 0.5 + i * 0.3, 'navy']]);
      b.box(x + 20, Y + 280, 504, 76, DO[i], { style: 'lav', size: 40 }).show(more + 0.1 + i * 0.22); b.sfx('pop', at[i], 0.4, -0.3 + (i % 3) * 0.3); b.sfx('tick', more + 0.1 + i * 0.22, 0.3, -0.3 + (i % 3) * 0.3);
      const g = (dx, dy, w, hh, tx, st, k = 0, q = {}) => b.box(x + dx, Y + dy, w, hh, tx, { style: st, size: q.size || 40, mono: q.mono !== false, bw: q.bw || 3, round: q.round, dash: q.dash }).show(at[i] + 0.1 + k * 0.08);
      if (i === 0) { g(90, 90, 230, 110, '42', 'white', 0, { size: 52 }); g(330, 90, 124, 110, '整数', 'lav', 1, { mono: false }); }
      if (i === 1) { [0, 1, 2, 3].forEach((k) => g(102 + k * 86, 50, 80, 80, String(k + 1), 'white', k)); [0, 1].forEach((k) => { g(102 + k * 172, 150, 100, 80, '键', 'lav', 4 + k, { mono: false, size: 36 }); g(202 + k * 172, 150, 66, 80, '值', 'white', 4 + k, { mono: false, size: 36 }); }); }
      if (i === 2) { g(60, 60, 190, 84, '取指令', 'white', 0, { mono: false }); g(294, 60, 190, 84, '执行', 'navy', 2, { mono: false }); b.line(`M${x + 256},${Y + 102} L${x + 284},${Y + 102}`, { w: 6, top: true }).show(at[i] + 0.3, Infinity, 0.15); b.line(`M${x + 389},${Y + 152} L${x + 389},${Y + 220} L${x + 155},${Y + 220} L${x + 155},${Y + 156}`, { color: 'red', w: 6, top: true }).show(at[i] + 0.4, Infinity, 0.45); }
      if (i === 3) [0, 1, 2, 3].forEach((k) => g(150, 206 - k * 58, 244, 50, '', k === 3 ? 'navy' : k === 2 ? 'lav' : 'white', k));
      if (i === 4) { [0, 1, 2].forEach((k) => g(110, 186 - k * 68, 210, 60, '', k ? 'ink' : 'white', k)); b.line(`M${x + 326},${Y + 80} L${x + 410},${Y + 80} L${x + 410},${Y + 216} L${x + 332},${Y + 216}`, { color: 'red', w: 7, top: true }).show(at[i] + 0.35, Infinity, 0.45); }
      if (i === 5) { g(40, 100, 110, 90, 'C', 'ink', 0, { size: 48 }); [0, 1, 2].forEach((k) => g(200, 184 - k * 66, 144, 58, '', k === 2 ? 'navy' : 'white', 1 + k)); g(394, 100, 110, 90, 'Lua', 'navy', 4, { size: 44 }); }
    });
    clear0(b.box(110, 166, 1700, 788, '', { bw: 12 })).show(whole, Infinity, { d: 0.4 }); b.sfx('chime', whole, 0.45); NM.forEach((n, i) => { b.sfx('tick', c1 + 0.2 + i * 0.45, 0.3, -0.3 + (i % 3) * 0.3); }); b.sfx('whoosh', c1 + 0.1, 0.35);
  }

  // ── ④ 从 main 一路读到 luaV_execute（z24–z26）──
  {
    const c1 = y(24) - 0.35, c2 = y(27) - 0.35, b = mk(c1, c2, [[y(24), 'lua.c'], [y(25), 'ldo.c'], [y(25, 'lua V') - 0.1, 'lvm.c'], [y(26, 'luac'), 'luac.c']]);
    const ST = [['main', 'lua.c'], ['lua_pcall', 'lapi.c'], ['pmain', 'lua.c'], ['handle_script', 'lua.c'], ['docall', 'lua.c'], ['lua_pcall', 'lapi.c'], ['luaD_callnoyield', 'ldo.c'], ['luaV_execute', 'lvm.c']];
    const a0 = y(24, 'main') - 0.2, a1 = y(25, 'lua V') - 0.1, at = ST.map((_, i) => (i === 0 ? a0 : i === 7 ? a1 : lerp(a0 + 0.6, a1 - 0.35, (i - 1) / 6)));
    ST.forEach(([n, f], i) => {
      const X = 120 + i * 184, Y = 170 + i * 79;
      b.box(X, Y, 392, 66, n, { style: i === 0 || i === 7 ? 'navy' : 'lav', size: 38, mono: true }).show(at[i], Infinity, { dx: -40, dy: -20 }).paint([[0, 'navy'], [i === 7 ? Infinity : at[i + 1] + 0.1, 'lav']]);
      if (i < 7) b.text(X + 408, Y + 12, f, { size: 32, mono: true, color: DIM }).show(at[i] + 0.1); b.sfx('tick', at[i], 0.4, -0.4 + i * 0.11);
    });
    const lt = y(26, 'luac') - 0.2, LS = DATA.counter.listing[0].code.slice(0, 5);
    b.text(120, 560, '$ luac -l 02_counter.lua', { size: 38, mono: true, color: INK }).show(lt);
    b.src([[lt + 0.25, LS.map((c) => [c.pc, c.op.padEnd(11) + c.args + (c.cmt && c.cmt !== '<address>' ? '   ; ' + c.cmt : '')]), [[2, y(26, '指令') - 0.1, c2], [3, y(26, '指令') - 0.1, c2], [4, y(26, '指令') - 0.1, c2]]]], { x: 120, y: 624, w: 900, size: 34 });
    b.box(1060, 834, 740, 84, DATA.counter.src[9], { style: 'white', size: 28, mono: true }).show(y(26, '对照') - 0.3, Infinity, { dx: -40 }); b.line('M1024,790 L1044,790 L1044,876 L1056,876', { w: 5, arrow: false }).show(y(26, '对照') - 0.3, Infinity, 0.3);
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('chime', a1, 0.4, 0.4); b.sfx('key', lt, 0.35, -0.3);
  }

  // ── ⑤ 每个解释器都要回答的三件事（z27–z29）──
  {
    const c1 = y(27) - 0.35, c2 = y(30) - 0.35, b = mk(c1, c2, [[y(27), '']]), at = [y(28, '值怎样'), y(28, '代码怎样'), y(28, '内存怎样')].map((t) => t - 0.1), an = y(29) + 0.1;
    ['值怎样表示', '代码怎样执行', '内存怎样收回'].forEach((q, i) => {
      const X = 120 + i * 568; b.box(X, 176, 544, 590, '', { style: 'plain', bw: 3 }).show(c1 + 0.15 + i * 0.1).paint([[0, 'plain'], [at[i], 'white']]);
      b.text(X, 300, '?', { size: 240, w: 544, color: '#7A7AD0' }).show(y(27, '同样') - 0.4 + i * 0.15, at[i] - 0.1); b.box(X, 176, 544, 110, q, { style: 'navy', size: 54 }).show(at[i], Infinity, { dy: -20 }).paint([[0, 'navy'], [at[i + 1] || an, 'lav']]); b.sfx('pop', at[i], 0.4, -0.3 + i * 0.3);
      b.box(X + 30, 654, 484, 90, ['TValue', 'luaV_execute', 'lgc.c'][i], { style: 'navy', size: 44, mono: true }).show(an + i * 0.25, Infinity, { dy: 24 });
    });
    b.box(180, 400, 250, 130, '40', { style: 'white', size: 64, mono: true }).show(at[0] + 0.15); b.box(440, 400, 164, 130, '整数', { style: 'lav', size: 44 }).show(at[0] + 0.3);
    const OPS = DATA.counter.listing[0].code.slice(0, 5); OPS.forEach((c, i) => { b.box(748, 316 + i * 64, 424, 56, c.op, { style: 'white', size: 34, mono: true }).show(at[1] + 0.1 + i * 0.05).paint([[0, 'white'], [at[1] + 0.35 + i * 0.32, 'navy'], [at[1] + 0.35 + (i + 1) * 0.32, 'lav']], 0.12); });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const dead = (r * 5 + c * 3) % 7 < 3; b.box(1296 + c * 78, 322 + r * 78, 68, 68, '', { style: dead ? 'plain' : 'navy' }).show(at[2] + 0.05 + (r * 6 + c) * 0.012, dead ? at[2] + 0.8 + (r * 6 + c) * 0.04 : Infinity, { d: 0.2 }); }
    const nn = y(29, '三万多') - 0.1; b.box(120, 796, 1680, 146, '32 202 行 C', { style: 'navy', size: 84, mono: true }).show(nn, Infinity, { dy: 30 }); b.sfx('thud', nn, 0.5); b.sfx('whoosh', c1 + 0.1, 0.35);
  }

  // ── ⑥ 标志、宿主，和下一次运行（z30–z34）──
  {
    const c1 = y(30) - 0.35, b = mk(c1, end, [[y(30), ''], [y(31, 'lua') - 0.1, 'lua.c'], [y(33), '02_counter.lua']]);
    const PCX = 900, tH = y(31, '宿主') - 0.15, S0 = 700, S1 = 520, mv = tH - 0.2;
    const host = b.box(600, 176, 600, 770, '', { style: 'white', bw: 8 }).show(tH, Infinity, { d: 0.5 }); host.e.style.borderColor = INK;
    b.box(600, 176, 600, 92, '宿主', { style: 'ink', size: 50 }).show(tH, Infinity, { d: 0.5 }).say([[0, '某个宿主'], [y(31, 'lua') - 0.15, '命令行程序 lua']]);
    const lg = h('div', 'abs', b.el), sv = svg('svg', { viewBox: DATA.logo.viewBox, width: 1000, height: 1000, style: 'display:block;overflow:visible;width:100%;height:100%' }, lg);
    for (const { tag, ...a } of DATA.logo.shapes) svg(tag, a, sv);
    const moon = svg('circle', DATA.logo.moon, sv), MR = Math.hypot(+DATA.logo.moon.cx, +DATA.logo.moon.cy), MA = Math.atan2(+DATA.logo.moon.cy, +DATA.logo.moon.cx), tM = y(30, '月亮') - 0.2;
    b.tick((t) => {
      const k = bdSm((t - mv) / 0.8), S = lerp(S0, S1, k), cx = lerp(960, PCX, k), cy = lerp(560, 608, k), v = bdSm((t - c1 - 0.15) / 0.5);
      px(lg, 0, 0, S0, S0); lg.style.transformOrigin = '0 0'; lg.style.opacity = v.toFixed(3);
      const z = S / S0 * (0.9 + 0.1 * ease.out3(clamp((t - c1 - 0.15) / 0.8)));
      lg.style.transform = `translate(${(cx - 1.53851 / 2.98311 * S0 * z).toFixed(2)}px, ${(cy - 1.56889 / 2.98311 * S0 * z).toFixed(2)}px) scale(${z.toFixed(5)})`;
      const a = MA - Math.PI * 2 * Math.max(0, t - tM) / 9; moon.setAttribute('cx', (MR * Math.cos(a)).toFixed(4)); moon.setAttribute('cy', (MR * Math.sin(a)).toFixed(4));
    });
    // 这条路：源码、记号、指令、执行、输出，每加载一次就从头走一遍
    const t2 = y(32) - 0.05, r1 = y(32, '宿主') - 0.2, r2 = y(32, '从头') - 0.2, t3 = y(33) - 0.15, dd = 0.32;
    ['源码', '记号', '指令', '执行', '输出'].forEach((x, i) => {
      const Y = 176 + i * 158, wl = [[0, 'white']]; for (const r of [r1, r2]) wl.push([r + i * dd, 'navy'], [r + (i + 1) * dd + 0.1, 'lav']);
      b.box(120, Y, 400, 118, x, { style: 'white', size: 52 }).show(t2 + i * 0.07, t3, { dx: -30 }).paint(wl, 0.12); if (i < 4) b.line(`M320,${Y + 122} L320,${Y + 152}`, { w: 6 }).show(t2 + 0.3 + i * 0.07, t3, 0.2);
      b.sfx('tick', r1 + i * dd, 0.35, -0.3); b.sfx('tick', r2 + i * dd, 0.35, -0.3);
    });
    b.box(120, 176, 440, 770, '', { style: 'white', bw: 4 }).show(t3 + 0.25); b.box(120, 176, 440, 92, '02_counter.lua', { style: 'navy', size: 40, mono: true }).show(t3 + 0.25);
    DATA.counter.src.forEach((x, i) => { const ind = x.match(/^ */)[0].length, n = Math.min(46, x.trim().length); if (n) b.box(146 + ind * 9, 290 + i * 23, Math.max(16, n * 7.6), 12, '', { style: 'navy', bw: 0 }).show(t3 + 0.35 + i * 0.035, Infinity, { d: 0.2, dx: -20 }); });
    const pr = y(34, '打印') - 0.1;
    b.text(1240, 196, '$ lua 02_counter.lua', { size: 38, mono: true, color: INK }).show(y(34) - 0.1);
    DATA.counter.out.forEach((x, i) => { const a = pr + i * 0.55, [n, ...r] = x.split('\t'); b.box(1240, 290 + i * 168, 560, 148, '', { style: 'navy' }).show(a, Infinity, { dx: 40 }); b.text(1268, 306 + i * 168, n, { size: 46, mono: true, color: '#FFFFFF' }).show(a + 0.05, Infinity, { dx: 40 }); b.text(1268, 370 + i * 168, r.join('   '), { size: 38, mono: true, color: '#D0D0FF' }).show(a + 0.1, Infinity, { dx: 40 }); b.sfx('blip', a, 0.45, 0.3); });
    b.sfx('whoosh', c1 + 0.1, 0.4); b.sfx('thud', tH, 0.35);
  }
}
const clear0 = (o) => { o.e.style.background = 'transparent'; return o; };
