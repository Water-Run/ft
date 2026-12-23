// 第 11 章的整屏画面：两张表相加、rex 的三张表、元表与元方法、顺着 __index 往上问、查找循环、写入、flags 的记性、MMBIN、25 种事件。
function boardsMeta() {
  const y = (n, w) => (w ? T('e' + n, w) : T('e' + n)), end = L.scenes.find((x) => x.id === 'meta').end;
  const mk = (a, z, files) => board('meta', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const fin = (q) => q.filter((p) => p[0] < 1e8), RED = { fill: '#FFFFFF', stroke: '#FF0000', color: '#CC0000' };

  // ── ① 两张表相加（e1–e3）──
  {
    const c1 = y(1) - 0.35, c2 = y(4) - 0.35, b = mk(c1, c2, [[y(1), 'c12_meta.lua']]), no = y(1, '不能') - 0.1, mt = y(2, '元表') - 0.2, ad = y(2, 'add') - 0.4, go = y(3, '相加') - 0.2, rs = y(3, '得到') - 0.1;
    [['{x = 1, y = 2}', 120], ['{x = 10, y = 20}', 1020]].forEach(([x, X], i) => { b.box(X, 190, 780, 210, x, { style: 'navy', size: 72, mono: true }).show(c1 + 0.2 + i * 0.12, Infinity, { dx: i ? 40 : -40 }).paint([[0, 'navy'], [mt, 'lav'], [go, 'navy'], [rs, 'lav']]); b.line(`M${X + 390},408 L${i ? 1130 : 790},${496}`, { w: 10, top: true }).show(mt + 0.4, Infinity, 0.35); });
    b.text(900, 220, '+', { size: 130, mono: true, w: 120 }).show(c1 + 0.4); b.line('M905,190 L1015,400', { w: 12, top: true, color: 'red', arrow: false }).show(no, mt, 0.2);
    b.box(560, 510, 800, 90, '元表 V', { style: 'ink', size: 58 }).show(mt, Infinity, { dy: 40 }); b.box(560, 600, 800, 130, '__add = 一个函数', { style: 'white', size: 66, mono: true, bw: 5 }).show(ad, Infinity, { dy: 30 }).paint([[0, 'white'], [go, 'navy'], [rs, 'white']]);
    b.line('M960,738 L960,786', { w: 11, top: true, color: 'red' }).show(rs - 0.1, Infinity, 0.2); b.box(560, 800, 800, 140, '{x = 11, y = 22}', { style: 'navy', size: 78, mono: true }).show(rs, Infinity, { dy: 40 });
    b.sfx('thud', no, 0.45); b.sfx('pop', mt, 0.4); b.sfx('blip', ad, 0.35); b.sfx('chime', rs, 0.45); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ② rex、Dog、Animal（e4–e9）──
  const TX = (i) => 120 + i * 568;
  const tables = (b, a, tone, rows) => ['rex', 'Dog', 'Animal'].map((n, i) => { b.box(TX(i), rows.y, 544, 100, n, { style: 'ink', size: 64, mono: true }).show(a[i], Infinity, { dy: 30 }); return rows.f.map((q, r) => (q[0] === i ? b.box(TX(i), rows.y + 100 + q[1] * 110, 544, 110, q[2], { style: 'white', size: 56, mono: true }).show(q[3], Infinity).paint(fin(q[4] || [[0, 'white']])) : null)); });
  {
    const c1 = y(4) - 0.35, c2 = y(10) - 0.35, b = mk(c1, c2, [[y(4), 'c12_meta.lua']]), nm = y(5, '名字') - 0.3, f1 = y(6) + 0.1, f2 = y(6, '得到') - 0.1, s1 = y(7) + 0.1, s2 = y(7, '得到') - 0.1, wf = y(8) + 0.1, ws = y(8, 'speak') - 0.1, none = y(9, '一个') - 0.2;
    tables(b, [c1 + 0.2, wf - 0.2, ws - 0.2], null, { y: 190, f: [[0, 0, 'name = "Rex"', nm, [[0, 'navy'], [f1, 'lav'], [none, 'white']]], [1, 0, 'fetch', wf, [[0, 'navy'], [ws, 'lav']]], [2, 0, 'speak', ws, [[0, 'navy'], [none, 'lav']]]] });
    b.box(120, 400, 544, 110, '没有方法', { style: RED, size: 60 }).show(none, Infinity, { dy: 30 });
    [['rex:fetch()', 'Rex fetches', f1, f2, 600], ['rex:speak()', 'Rex makes a sound', s1, s2, 780]].forEach(([x, z, a, r, Y], i) => { b.box(120, Y, 660, 150, x, { style: 'white', size: 76, mono: true, bw: 5 }).show(a, Infinity, { dx: -40 }).paint([[0, 'navy'], [i ? wf : s1, 'lav']]); b.line(`M790,${Y + 75} L880,${Y + 75}`, { w: 11, top: true, color: 'red' }).show(r - 0.1, Infinity, 0.2); b.box(896, Y, 904, 150, z, { style: 'white', size: 70, mono: true, bw: 5 }).show(r, Infinity, { dx: 40 }); b.sfx('blip', a, 0.35, -0.3); b.sfx('chime', r, 0.35, 0.3); });
    b.sfx('pop', wf, 0.4); b.sfx('pop', ws, 0.4, 0.3); b.sfx('thud', none, 0.4, -0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ 元表是一张普通的表，里面是元方法（e10–e16）──
  {
    const c1 = y(10) - 0.35, c2 = y(17) - 0.35, b = mk(c1, c2, [[y(10), 'ltm.h']]), op = y(10, '操作') - 0.3, tb = y(11) + 0.1, fs = y(12) + 0.2, nm = y(13, '元方法') - 0.2, ad = y(14) + 0.1, ix = y(15) + 0.1, st = y(16) + 0.1, sm = y(16, '元表') - 0.2;
    b.box(120, 200, 560, 260, '一个值', { style: 'navy', size: 110 }).show(c1 + 0.2, st - 0.15).paint([[0, 'navy'], [tb, 'lav']]); ['加', '读', '写', '比较'].forEach((x, i) => b.box(120 + (i % 2) * 285, 560 + Math.floor(i / 2) * 190, 275, 176, x, { style: 'white', size: 74 }).show(op + i * 0.12, st - 0.15, { dy: 30 }).paint(fin([[0, 'navy'], [op + 0.8, 'white'], [i === 0 ? ad : i === 1 ? ix : 1e9, 'navy'], [i === 0 ? ix : 1e9, 'white']]))); b.line('M400,470 L400,546', { w: 10, top: true }).show(op, st - 0.15, 0.25);
    b.line('M690,330 L790,330', { w: 11, top: true, color: 'red' }).show(tb - 0.9, st - 0.15, 0.3); b.box(806, 190, 994, 120, '元表', { style: 'ink', size: 72 }).show(tb - 0.8, st - 0.15, { dx: 40 }).say([[0, '元表'], [tb, '元表：一张普通的表']]);
    [['__add', '加法'], ['__index', '读不存在的键'], ['__newindex', '写不存在的键'], ['__eq', '比较相等'], ['__len', '求长度']].forEach(([k, x], i) => { const Y = 310 + i * 126; b.box(806, Y, 470, 126, k, { style: 'white', size: 62, mono: true }).show(fs + i * 0.1, st - 0.15).paint(fin([[0, 'white'], [nm + i * 0.05, 'lav'], [i === 0 ? ad : i === 1 ? ix : 1e9, 'navy'], [i === 0 ? ix : 1e9, 'lav']])); b.box(1276, Y, 524, 126, x, { style: 'white', size: 54 }).show([ad, ix, ix + 0.6, ix + 0.75, ix + 0.9][i], st - 0.15, { dx: -30 }); });
    b.box(1276, 310, 524, 630, '元方法', { style: 'navy', size: 120 }).show(nm, ad - 0.1, { dx: -40, out: 0.2 });
    b.box(120, 190, 1680, 210, '"10" + 1', { style: 'navy', size: 130, mono: true }).show(st, Infinity, { dy: 40 }).paint([[0, 'navy'], [sm, 'lav']]); b.line('M960,410 L960,490', { w: 12, top: true, color: 'red' }).show(sm - 0.1, Infinity, 0.25); b.box(500, 506, 920, 110, '字符串的元表', { style: 'ink', size: 66 }).show(sm, Infinity, { dy: 30 }); b.box(500, 616, 920, 190, '__add', { style: 'navy', size: 120, mono: true }).show(y(16, '里') - 0.1, Infinity, { dy: 30 });
    b.sfx('blip', op, 0.35, -0.3); b.sfx('pop', tb - 0.8, 0.4, 0.3); b.sfx('chime', nm, 0.4, 0.2); b.sfx('blip', ad, 0.4, 0.2); b.sfx('blip', ix, 0.4, 0.2); b.sfx('thud', sm, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ speak 住在哪一张表里（e17–e24）──
  {
    const TX = (i) => 120 + i * 610, CW = 460;   // 列间留出 150，放「元表」与箭头
    const c1 = y(17) - 0.35, c2 = y(25) - 0.35, b = mk(c1, c2, [[y(17), 'c12_meta.lua'], [y(19), 'lvm.c']]), lg = y(17, '简写') - 0.8, rd = y(18, '读出') - 0.3, n0 = y(19, '没有') - 0.1, m0 = y(19, '元表') - 0.2, i1 = y(20) + 0.3, n1 = y(21) + 0.1, m1 = y(22, '元表') - 0.2, i2 = y(23) + 0.3, ok = y(23, '找到了') - 0.2, way = y(24) + 0.1;
    b.box(120, 180, 780, 170, 'rex:speak()', { style: 'navy', size: 84, mono: true }).show(c1 + 0.2, n0 - 0.2).paint([[0, 'navy'], [lg, 'lav']]); b.text(910, 210, '=', { size: 96, w: 100 }).show(lg, n0 - 0.2); b.box(1020, 180, 780, 170, 'rex.speak(rex)', { style: 'navy', size: 84, mono: true }).show(lg, n0 - 0.2, { dx: 40 });
    b.src([[n0, [[304, 'tm = fasttm(L, hvalue(t)->metatable, TM_INDEX);  /* table\'s metamethod */'], [315, 't = tm;  /* else try to access \'tm[key]\' */'], [316, 'luaV_fastget(t, key, s2v(val), luaH_get, tag);']], [[0, m0, i1], [1, i1, i1 + 1.3], [2, i1 + 1.3, m1 - 0.1], [0, m1, i2], [1, i2, i2 + 1.3], [2, i2 + 1.3, way]]]], { x: 120, y: 172, w: 1680, size: 34 });
    [['rex', 'name', '', c1 + 0.4], ['Dog', 'fetch', '__index = Dog', rd], ['Animal', 'speak', '__index = Animal', rd + 0.12]].forEach(([n, f, ix, a], i) => { b.box(TX(i), 410, CW, 100, n, { style: 'ink', size: 64, mono: true }).show(a, Infinity, { dy: 30 }); b.box(TX(i), 510, CW, 120, f, { style: 'white', size: 64, mono: true }).show(a).paint(fin([[0, 'white'], [i === 2 ? ok : 1e9, 'navy']])); b.box(TX(i), 630, CW, 110, ix || '没有 speak', { style: 'white', size: ix ? 43 : 54, mono: !!ix }).show(ix ? a : n0).paint(fin(ix ? [[0, 'white'], [i === 1 ? i1 : i2, 'navy'], [i === 1 ? n1 : ok, 'white']] : [[0, RED]])); });
    b.text(TX(1) - 142, 376, '元表', { size: 44, w: 134 }).show(m0); b.line(`M${TX(1) - 140},468 L${TX(1) - 12},468`, { w: 10, top: true, color: 'red' }).show(m0, Infinity, 0.25); b.text(TX(2) - 142, 376, '元表', { size: 44, w: 134 }).show(m1); b.line(`M${TX(2) - 140},468 L${TX(2) - 12},468`, { w: 10, top: true, color: 'red' }).show(m1, Infinity, 0.25);
    const q = b.box(TX(0), 800, CW, 140, 'speak？', { style: RED, size: 84, bw: 8 }).show(rd, Infinity, { dy: 40 }).move([[i1, { x: TX(1) }, 0.7], [i2, { x: TX(2) }, 0.7]]); q.paint([[0, RED], [ok, 'navy']]).say([[0, 'speak？'], [ok, '找到 speak']]); b.text(TX(1), 750, '没有 speak', { size: 44, w: CW, color: '#CC0000' }).show(n1, i2);
    b.box(TX(0), 800, CW, 140, '先问自己', { style: 'lav', size: 70 }).show(way, Infinity, { dx: -40 }); b.box(TX(1), 800, CW, 140, '再问 Dog', { style: 'lav', size: 70 }).show(way + 0.5, Infinity, { dx: -40 });
    b.sfx('blip', lg, 0.35, 0.3); b.sfx('pop', rd, 0.4, -0.3); b.sfx('thud', n0, 0.35, -0.3); b.sfx('drive', i1, 0.4); b.sfx('thud', n1, 0.35); b.sfx('drive', i2, 0.4, 0.3); b.sfx('chime', ok, 0.5, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ 查找是一个循环（e25–e28）──
  {
    const c1 = y(25) - 0.35, c2 = y('28b') - 0.4, b = mk(c1, c2, [[y(25), 'lvm.c']]), lp = y(25, '循环') - 0.2, fn = y(26) + 0.1, cl = y(26, '调用') - 0.2, tb = y(27) + 0.1, nx = y(27, '接着') - 0.2, mx = y(28, '2000') - 0.4;
    b.src([[c1 + 0.15, [[295, 'for (loop = 0; loop < MAXTAGLOOP; loop++) {'], [311, '  if (ttisfunction(tm)) {  /* is metamethod a function? */'], [312, '    tag = luaT_callTMres(L, tm, t, key, val);  /* call it */'], [315, '  t = tm;  /* else try to access \'tm[key]\' */']], [[0, lp, fn], [1, fn, cl], [2, cl, tb], [3, tb, mx], [0, mx, c2]]]], { x: 120, y: 172, w: 1680, size: 36 });
    b.box(120, 450, 560, 420, '__index<br>是什么？', { style: 'white', size: 92, bw: 6 }).show(c1 + 0.25).paint([[0, 'white'], [lp, 'navy'], [fn, 'lav']]);
    [['函数', '拿表和键去调用它', 420, fn, cl, tb], ['表', '到那张表里接着找', 680, tb, nx, 1e9]].forEach(([k, x, Y, a, z, off]) => { b.line(`M690,${Y + 110} L770,${Y + 110}`, { w: 11, top: true, color: 'red' }).show(a, Infinity, 0.25); b.box(786, Y, 300, 220, k, { style: 'white', size: 90, bw: 5 }).show(c1 + 0.4).paint(fin([[0, 'white'], [a, 'navy'], [off, 'lav']])); b.box(1100, Y, 700, 220, x, { style: 'white', size: 68, bw: 5 }).show(z, Infinity, { dx: 40 }).paint(fin([[0, 'navy'], [off, 'lav']])).say(k === '表' ? [[0, x], [mx, '<span style="font-size:92px">最多 2000 层</span>']] : [[0, x]]); b.sfx('blip', a, 0.4, -0.1); b.sfx('tick', z, 0.35, 0.3); });
    b.line('M1450,908 C1450,960 400,960 400,884', { w: 11, top: true, color: 'red' }).show(nx + 0.4, Infinity, 0.7); b.sfx('drive', nx + 0.4, 0.35); b.sfx('thud', mx, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑥ 写入（e29–e30）；⑦ flags 的记性（e31–e36）──
  {
    const c1 = y(29) - 0.35, c2 = y(31) - 0.35, b = mk(c1, c2, [[y(29), 'c12_meta.lua']]), nw = y(29) + 1.0, a1 = y(30) + 0.1, a2 = y(30, '已有') - 0.2;
    b.box(120, 190, 480, 100, 'rex', { style: 'ink', size: 64, mono: true }).show(c1 + 0.2); b.box(120, 290, 480, 130, 'name = "Rex"', { style: 'white', size: 54, mono: true }).show(c1 + 0.25).say([[0, 'name = "Rex"'], [a2 + 0.9, 'name = "Max"']]).paint([[0, 'white'], [a2 + 0.7, 'navy']]);
    b.box(760, 190, 1040, 230, '__newindex', { style: 'navy', size: 130, mono: true }).show(nw, Infinity, { dx: 40 }).paint([[0, 'navy'], [a2, 'lav']]);
    [['rex.age = 5', '没有这个键', '查 __newindex', 500, a1], ['rex.name = "Max"', '已有这个键', '直接写入', 740, a2]].forEach(([x, k, z, Y, a], i) => { b.box(120, Y, 660, 200, x, { style: 'navy', size: 62, mono: true }).show(a, Infinity, { dx: -40 }).paint(fin([[0, 'navy'], [i ? 1e9 : a2, 'lav']])); b.box(800, Y, 420, 200, k, { style: 'white', size: 58 }).show(a + 0.35, Infinity, { dx: -30 }); b.line(`M1230,${Y + 100} L1300,${Y + 100}`, { w: 11, top: true, color: 'red' }).show(a + 0.7, Infinity, 0.2); b.box(1316, Y, 484, 200, z, { style: 'white', size: 58, bw: 5 }).show(a + 0.8, Infinity, { dx: -30 }); b.sfx('blip', a, 0.4, -0.3); b.sfx('tick', a + 0.8, 0.35, 0.3); }); b.sfx('pop', nw, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
    // 每次找元方法，都要查一次哈希；没有的，每次都白查
    const c3 = y(33) - 0.35, d = mk(c2, c3, [[y(31), 'ltm.c']]), hs = y(31, '哈希') - 0.5, em = y(32, '白查') - 1.6;
    d.box(120, 190, 640, 110, '元表', { style: 'ink', size: 66 }).show(c2 + 0.2); ['speak', '__index'].forEach((x, i) => d.box(120, 300 + i * 120, 640, 120, x, { style: 'white', size: 60, mono: true }).show(c2 + 0.25)); d.box(960, 190, 840, 350, '有 __len 吗？', { style: 'navy', size: 100, mono: true }).show(hs - 0.6, Infinity, { dx: 40 }); d.line('M950,365 L776,365', { w: 12, top: true, color: 'red' }).show(hs, Infinity, 0.35);
    [0, 1, 2, 3].forEach((i) => { d.box(120 + i * 426, 640, 402, 250, '查一遍哈希<br>没有', { style: RED, size: 60, bw: 5 }).show(em + i * 0.45, Infinity, { dy: 40 }); d.sfx('tick', em + i * 0.45, 0.4, -0.4 + i * 0.25); }); d.sfx('drive', hs, 0.35); d.sfx('whoosh', c2 + 0.1, 0.3);
    const c4 = y(37) - 0.35, f = mk(c3, c4, [[y(33), 'lobject.h'], [y(34), 'ltm.c'], [y(35), 'ltm.h']]), lo = y(33, '6') - 0.3, st = y(34, '设成') - 0.2, dr = y(35) + 0.1, sk = y(35, '不再') - 0.2, six = y(36) + 0.1, B = (i) => 120 + (7 - i) * 212;
    f.src([[c3 + 0.15, [[779, 'lu_byte flags;  /* 1<<p means tagmethod(p) is not present */']], [[0, y(33) + 0.4, y(34) - 0.1]]], [y(34) + 0.05, [[61, 'const TValue *tm = luaH_Hgetshortstr(events, ename);'], [64, 'events->flags |= cast_byte(1u<<event);  /* cache this fact */']], [[0, y(34) + 0.2, st], [1, st, dr]]], [dr, [[63, '#define checknoTM(mt,e)	((mt) == NULL || (mt)->flags & (1u<<(e)))'.replace('\t', '  ')]], [[0, dr + 0.2, six]]]], { x: 120, y: 172, w: 1680, size: 38 });
    for (let i = 7; i >= 0; i--) { const nmz = ['__index', '__newindex', '__gc', '__mode', '__len', '__eq'][i]; f.text(B(i), 330, i + ' 位', { size: 44, w: 200 }).show(c3 + 0.3); const o = f.box(B(i), 396, 200, 200, '0', { style: i > 5 ? 'plain' : 'white', size: 120, mono: true, bw: 4 }).show(c3 + 0.25 + (7 - i) * 0.03).paint(fin([[0, i > 5 ? 'plain' : 'white'], [i > 5 ? 1e9 : lo + (5 - i) * 0.08, 'lav'], [i === 4 ? st : 1e9, 'navy']])); if (i === 4) o.say([[0, '0'], [st + 0.1, '1']]); if (nmz) f.box(B(i), 612, 200, 90, nmz, { style: 'white', size: 31, mono: true }).show(lo + 0.3 + (5 - i) * 0.1).paint([[0, 'white'], [six + (5 - i) * 0.15, 'navy']]); }
    f.box(120, 806, 860, 134, '查过，没有 __len', { style: 'navy', size: 76 }).show(y(34) + 0.2, dr - 0.1, { dy: 30 }); f.line(`M${B(4) + 100},798 L${B(4) + 100},714`, { w: 11, top: true, color: 'red' }).show(st - 0.3, dr - 0.1, 0.4);
    f.box(120, 806, 760, 134, '第 4 位 = 1', { style: 'navy', size: 84 }).show(dr, six - 0.1, { dy: 30 }); f.line('M890,873 L1020,873', { w: 11, top: true, color: 'red' }).show(sk - 0.1, six - 0.1, 0.25); f.box(1040, 806, 760, 134, '没有 __len', { style: 'white', size: 84, bw: 5 }).show(sk, six - 0.1, { dx: 40 }); f.text(120, 790, '其余 19 种，每次都查哈希', { size: 72, w: 1684, color: DIM }).show(six + 1.4);
    f.sfx('blip', lo, 0.35); f.sfx('thud', st, 0.45); f.sfx('blip', sk, 0.4, 0.3); f.sfx('chime', six + 0.6, 0.35); f.sfx('whoosh', c3 + 0.1, 0.3);
  }

  // ── ⑧ 向量相加走的路（e37–e40）；⑨ 25 种事件（e41）──
  {
    const c1 = y(37) - 0.35, c2 = y(41) - 0.35, b = mk(c1, c2, [[y(37), 'lvm.c'], [y(40), 'ltm.c']]), mb = y(37, 'M M bin') - 0.2, no = y(38, '走不通') - 0.2, fall = y(38, '落进') - 0.2, ev = y(39, '6') - 0.3, ad = y(39, 'add') - 0.4, p1 = y(40) + 0.3, p2 = y(40, '两个') - 0.1, go = y(40, '调用') - 0.2;
    b.box(120, 190, 800, 190, 'ADD', { style: 'white', size: 110, mono: true, bw: 5 }).show(c1 + 0.2).paint([[0, 'white'], [y(38), 'navy'], [no, RED]]); b.text(980, 240, '快路：两个数字才走得通', { size: 60 }).show(no); b.line('M520,390 L520,446', { w: 12, top: true, color: 'red' }).show(fall, Infinity, 0.25);
    b.box(120, 460, 800, 190, 'MMBIN', { style: 'white', size: 110, mono: true, bw: 5 }).show(mb).paint([[0, 'navy'], [y(38), 'white'], [fall, 'navy'], [p1, 'lav']]); b.box(940, 460, 200, 190, '6', { style: 'white', size: 120, mono: true, bw: 5 }).show(ev, Infinity, { dx: -30 }).paint([[0, 'navy'], [p1, 'lav']]); b.line('M1150,555 L1230,555', { w: 11, top: true, color: 'red' }).show(ad, Infinity, 0.2); b.box(1246, 460, 554, 190, '__add', { style: 'white', size: 120, mono: true, bw: 5 }).show(ad + 0.1, Infinity, { dx: -30 }).paint([[0, 'navy'], [go, 'lav']]);
    [['第一个的元表 V', p1], ['第二个的元表 V', p2]].forEach(([x, t], i) => b.box(120 + i * 568, 740, 544, 200, x, { style: 'white', size: 60, bw: 5 }).show(p1 - 0.2 + i * 0.1, Infinity, { dy: 40 }).paint(i ? [[0, 'white']] : [[0, 'white'], [t, 'navy']])); b.line(`M392,660 L392,726`, { w: 11, top: true, color: 'red' }).show(p1, Infinity, 0.25); b.box(1256, 740, 544, 200, '调用', { style: 'navy', size: 78 }).show(go, Infinity, { dx: 40 });
    b.sfx('pop', mb, 0.4, -0.3); b.sfx('thud', no, 0.45, -0.3); b.sfx('drive', fall, 0.35); b.sfx('blip', ev, 0.4); b.sfx('blip', ad, 0.4, 0.3); b.sfx('tick', p1, 0.35); b.sfx('chime', go, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
    const d = mk(c2, end, [[y(41), 'ltm.h']]); 'index newindex gc mode len eq add sub mul mod pow div idiv band bor bxor shl shr unm bnot lt le concat call close'.split(' ').forEach((x, i) => d.box(120 + (i % 5) * 338, 180 + Math.floor(i / 5) * 154, 328, 144, '__' + x, { style: i < 6 ? 'lav' : 'white', size: 52, mono: true }).show(c2 + 0.2 + i * 0.05, Infinity, { dy: 24 }).paint([[0, 'white'], [c2 + 0.35 + i * 0.05, 'navy'], [c2 + 0.75 + i * 0.05, i === 6 ? 'navy' : 'lav']])); d.sfx('drive', c2 + 0.3, 0.3); d.sfx('whoosh', c2 + 0.1, 0.3);
  }
}
