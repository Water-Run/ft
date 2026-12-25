// 第 1 章后半与第 2 章的整屏画面：命令行程序与 C 库、宿主、luac、发布包；28 行一路走过的文件、四行输出牵动的文件、lapi 这道门。
function boardsIntro() {
  const y = (n, w) => (w ? T('i' + n, w) : T('i' + n)), end = L.scenes.find((x) => x.id === 'intro').end;
  const mk = (a, z, files) => board('intro', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const OUT = DATA.counter.out.map((x) => x.split('\t'));

  // ── ① 敲下 lua（i10–i12）──
  {
    const c1 = y(10) - 0.35, c2 = y(13) - 0.35, b = mk(c1, c2, [[y(10), ''], [y(12), 'lua.c']]), ty = y(11) + 0.1, run = y(11, '跑起来') - 0.3, sm = y(12) + 0.1, n = y(12, '只有') - 0.2;
    b.box(120, 176, 1680, 100, '命令行程序 lua', { style: 'ink', size: 56, align: 'left' }).show(c1 + 0.15); b.box(120, 276, 1680, 180, '', { style: 'white', bw: 4 }).show(c1 + 0.15).paint([[0, 'white'], [ty + 1.75, 'lav']]);   // 敲完一行，命令就交出去了
    const cmd = '$ lua 02_counter.lua', t = b.text(160, 316, '', { size: 78, mono: true }).show(c1 + 0.3); b.tick((x) => { const k = Math.round(clamp((x - ty) / 1.6) * (cmd.length - 5)) + (x >= y(10, 'lua') ? 5 : 1), s = cmd.slice(0, k); if (t._s !== s) { t._s = s; t.v.textContent = s; } });
    OUT.forEach((r, i) => { b.box(120, 474 + i * 118, 1680, 106, r.map((c, k) => (k ? c : c.padEnd(12))).join('  '), { style: 'navy', size: 56, mono: true, align: 'left' }).show(run + i * 0.12, sm - 0.1, { dx: 40 }); b.sfx('tick', run + i * 0.12, 0.35, 0.2); });
    b.box(120, 500, 620, 430, 'lua.c', { style: 'ink', size: 110, mono: true }).show(sm, Infinity, { dy: 30 }); b.text(800, 520, '794', { size: 300, mono: true }).show(n, Infinity, { dy: 30 }); b.text(1420, 760, '行', { size: 110 }).show(n + 0.15); b.sfx('thud', n, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ② 库与宿主（i13–i21）──
  {
    const c1 = y(13) - 0.35, c2 = y(22) - 0.35, b = mk(c1, c2, [[y(13), ''], [y(19), 'lua.c']]);
    const lb = y(13, 'C 库') - 0.4, ln = y(14, '链接') - 0.2, l1 = y(14, '加载') - 0.1, l2 = y(14, '运行') - 0.1, ot = y(15) + 0.1, s1 = y(16) + 0.1, s2 = y(16, '加载') - 0.1, s3 = y(16, '调用') - 0.1, s4 = y(17) + 0.1, hs = y(18, '宿主') - 0.2, cm = y(19) + 0.2, no = y(20, '没有') - 0.2, al = y(21) + 0.1;
    b.box(1100, 176, 700, 770, '', { style: 'lav', bw: 6 }).show(c1 + 0.3).paint([[0, 'plain'], [lb, 'navy'], [ln, 'lav'], [no, 'navy'], [al, 'lav']]); { const lt = b.text(1100, 200, 'C 库', { size: 90, w: 700 }).show(lb); b.tick((t) => { const c = (t >= lb + 0.05 && t < ln + 0.12) || (t >= no + 0.12 && t < al + 0.12) ? '#FFFFFF' : '#000080'; if (lt.e.style.color !== c) lt.e.style.color = c; }); }
    ['语言的核心', '标准库'].forEach((x, i) => b.box(1140, 350 + i * 200, 620, 176, x, { style: 'white', size: 64 }).show(lb + 0.25 + i * 0.15)); b.box(1140, 762, 620, 150, '没有「主程序」', { style: 'white', size: 66 }).show(no, Infinity, { dy: 30 });
    const host = (Y, n, a, cur) => { b.box(120, Y, 560, 370, '', { style: 'ink' }).show(a, Infinity, { dx: -40 }); b.text(120, Y + 130, n, { size: 60, w: 560, color: '#FFFFFF' }).show(a, Infinity, { dx: -40 }); void cur; };
    host(176, '命令行程序 lua', c1 + 0.2); host(576, '别的 C 程序', ot);
    [[176, ln, l1, l2, null], [576, s1, s2, s3, s4]].forEach(([Y, a, p, q, r]) => {
      const R = (k) => Y + (r ? 62 + k * 97 : 66 + k * 110);   // 四支箭头时等距收紧
      b.line(`M688,${R(0)} L1086,${R(0)}`, { w: 9, top: true }).show(a, Infinity, 0.35); b.text(690, R(0) - 60, '链接进来', { size: 42, w: 390 }).show(a);
      b.line(`M688,${R(1)} L1086,${R(1)}`, { w: 9, top: true }).show(p, Infinity, 0.35); b.text(690, R(1) - 60, '加载脚本', { size: 42, w: 390 }).show(p);
      b.line(`M688,${R(2)} L1086,${R(2)}`, { w: 9, top: true }).show(q, Infinity, 0.35); b.text(690, R(2) - 60, r ? '调用函数' : '运行脚本', { size: 42, w: 390 }).show(q);
      if (r) { b.line(`M1086,${R(3)} L692,${R(3)}`, { w: 9, top: true, color: 'red' }).show(r, Infinity, 0.35); b.text(690, R(3) - 60, '结果取回去', { size: 42, w: 390 }).show(r); }
      [a, p, q].forEach((t) => b.sfx('tick', t, 0.35));
    });
    [176, 576].forEach((Y, i) => b.box(120, Y, 560, 104, '宿主', { style: 'navy', size: 64 }).show(hs + i * 0.15, Infinity, { dy: -30 }).paint([[0, 'navy'], [i ? cm : 1e8, 'lav'], [i ? al : 1e8, 'navy']].filter((p) => p[0] < 1e8))); b.text(120, 456, '最常见的一个', { size: 46, w: 560, color: '#D0D0FF' }).show(cm); b.sfx('chime', hs, 0.4, -0.3); b.sfx('blip', no, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ luac 与发布包（i22–i25）──
  {
    const c1 = y(22) - 0.35, c2 = y(24) - 0.35, b = mk(c1, end, [[y(22), 'luac.c']]), ls = y(23, '一条条') - 1.0, LS = DATA.counter.listing[0].code.slice(0, 7);
    b.box(120, 176, 1680, 100, 'luac', { style: 'ink', size: 60, mono: true, align: 'left' }).show(c1 + 0.15, c2); b.box(120, 276, 1680, 110, '$ luac -l 02_counter.lua', { style: 'white', size: 62, mono: true, align: 'left' }).show(c1 + 0.4, c2);
    LS.forEach((c, i) => b.box(120, 400 + i * 78, 1680, 70, `${String(c.pc).padStart(2)}   ${c.op.padEnd(12)}${c.args}`, { style: 'lav', size: 46, mono: true, align: 'left' }).show(ls + i * 0.16, c2, { dx: 40 }).paint([[0, 'navy'], [ls + i * 0.16 + 0.3, 'lav']]));
    LS.forEach((c, i) => b.sfx('tick', ls + i * 0.16, 0.3, 0.2)); b.sfx('whoosh', c1 + 0.1, 0.3);
    const kb = y(24, '压缩') - 0.2, all = y(25) + 0.1, st = y(25, '标准库') - 0.1, mn = y(25, '参考手册') - 0.1;
    b.box(120, 176, 1680, 100, 'lua-5.5.1.tar.gz', { style: 'ink', size: 60, mono: true, align: 'left' }).show(c2 + 0.15); b.text(120, 300, '398 643', { size: 230, mono: true }).show(kb, Infinity, { dy: 30 }); b.text(1290, 430, '字节', { size: 100 }).show(kb + 0.15);
    [['语言的实现', all], ['标准库', st], ['参考手册', mn]].forEach(([x, a], i) => { b.box(120 + i * 568, 640, 544, 300, x, { style: 'navy', size: 76 }).show(a, Infinity, { dy: 40 }).paint([[0, 'navy'], [[st, mn, 1e8][i], 'lav']].filter((p) => p[0] < 1e8)); b.sfx('pop', a, 0.4, -0.3 + i * 0.3); }); b.sfx('thud', kb, 0.4);
  }
}

function boardsMap() {
  const y = (n, w) => (w ? T('m' + n, w) : T('m' + n)), end = L.scenes.find((x) => x.id === 'map').end;
  const mk = (a, z, files) => board('map', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });

  // ── ⓪ 34 个 C 文件（m1–m4）──
  {
    const c1 = y(1) - 0.35, c2 = y(5) - 0.35, b = mk(c1, c2, [[y(1), 'lua.c'], [y(2), '']]), F_ = DATA.files, X = (k) => 120 + k * 282, W = 270, H = 104;
    const lib = y(2) + 0.2, two = y(3, '分成两组') - 0.2, n20 = y(4) + 0.05, n12 = y(4, '12') - 0.2;
    b.text(X(0), 172, '程序 2', { size: 42 }).show(y(1, '两个程序') - 0.3); b.text(X(1), 172, '核心 20', { size: 42 }).show(n20); b.text(X(0), 684, '库 12', { size: 42 }).show(n12);
    F_.programs.forEach((f, i) => b.box(X(0), 230 + i * 114, W, H, f, { style: 'white', size: 42, mono: true }).show(c1 + 0.2 + i * 0.1).paint([[0, 'white'], [c1 + 0.5 + i * 0.9, 'navy'], [lib, 'lav']]));
    F_.core.forEach((f, i) => { const k = 0.02 * i; b.box(X(1 + i % 5), 230 + Math.floor(i / 5) * 114, W, H, f, { style: 'plain', size: 40, mono: true }).show(c1 + 0.3 + k).paint([[0, 'plain'], [lib + k, 'white'], [n20 + k, 'navy'], [n12, 'lav']]); });
    F_.lib.forEach((f, i) => { const k = 0.02 * i; b.box(X(i % 6), 740 + Math.floor(i / 6) * 104, W, 94, f, { style: 'plain', size: 40, mono: true }).show(c1 + 0.5 + k).paint([[0, 'plain'], [lib + 0.4 + k, 'white'], [n12 + k, 'navy']]); });
    b.box(X(1) - 8, 222, 5 * 282 + 4, 462, '', { style: 'white', bw: 6 }).show(two).e.style.background = 'transparent'; b.box(X(0) - 8, 732, 6 * 282 + 4, 214, '', { style: 'white', bw: 6 }).show(two + 0.2).e.style.background = 'transparent';
    b.sfx('tick', c1 + 0.5, 0.35, -0.4); b.sfx('tick', c1 + 1.4, 0.35, -0.4); b.sfx('drive', two, 0.3); b.sfx('blip', n20, 0.35); b.sfx('blip', n12, 0.35);
  }

  // ── ① 28 行走过的文件：上面一排是加载，下面一排是执行（m5–m14）──
  {
    const c1 = y(5) - 0.35, c2 = y(15) - 0.35, b = mk(c1, c2, [[y(5), 'lua.c'], [y(7), 'lzio.c'], [y(8), 'llex.c'], [y(9), 'lparser.c'], [y(9, 'lcode') - 0.1, 'lcode.c'], [y(10), 'lua.c'], [y(13), 'lvm.c'], [y(14), 'ldo.c']]);
    const ld = y(6) + 0.05, at = [y(5) + 0.1, y(7) - 0.05, y(8) - 0.05, y(9) - 0.05, y(9, 'lcode') - 0.15], fn = y(10, '一个函数') - 0.3, bk = y(10, '交回') - 0.1, z0 = y(11) + 0.2, call = y(12) + 0.05, go = y(12, '开始') - 0.3, vm = y(13) - 0.05, dl = y(14) + 0.1;
    const X = (i) => 120 + i * 340, W = 320, NM = ['lua.c', 'lzio', 'llex', 'lparser', 'lcode'], SUB = ['源码，28 行', '一串字节', '记号', '语法', '指令'];
    b.text(120, 168, '加载', { size: 46, color: DIM }).show(ld);
    NM.forEach((n, i) => {
      b.box(X(i), 230, W, 84, n, { style: i ? 'navy' : 'ink', size: 48, mono: true }).show(c1 + 0.2 + i * 0.08).paint([[0, i ? 'plain' : 'ink'], [i ? at[i] : 1e8, 'navy'], [i ? (at[i + 1] || fn) : 1e8, 'lav']].filter((p) => p[0] < 1e8)); b.box(X(i), 314, W, 250, '', { style: 'white', bw: 3 }).show(c1 + 0.2 + i * 0.08).paint([[0, 'plain'], [at[i], 'white']]); b.text(X(i), 578, SUB[i], { size: 40, w: W }).show(at[i] + 0.1, bk + 0.6);
      if (i) b.line(`M${X(i) - 44},272 L${X(i) + 14},272`, { w: 6, top: true, color: 'red' }).show(at[i] - 0.05, Infinity, 0.1); b.sfx('tick', at[i], 0.4, -0.4 + i * 0.2);
    });
    DATA.counter.src.slice(1, 15).forEach((x, i) => { const n = x.trim().length; if (n) b.box(X(0) + 20 + x.match(/^ */)[0].length * 7, 334 + i * 16, Math.min(280, n * 6), 8, '', { style: 'navy', bw: 0 }).show(at[0] + 0.1 + i * 0.02); });
    'local'.split('').forEach((c, i) => b.text(X(1) + 24, 330 + i * 45, `${c.charCodeAt(0).toString(16).toUpperCase()}　${c}`, { size: 38, mono: true }).show(at[1] + 0.1 + i * 0.12));
    ['local', 'function', 'make_counter', '('].forEach((c, i) => b.box(X(2) + 20, 326 + i * 56, 280, 48, c, { style: 'lav', size: 34, mono: true }).show(at[2] + 0.1 + i * 0.15));
    b.box(X(3) + 20, 332, 280, 214, '', { style: 'white', bw: 4 }).show(at[3] + 0.1); b.box(X(3) + 44, 392, 232, 136, '', { style: 'lav', bw: 4 }).show(at[3] + 0.3); b.box(X(3) + 70, 448, 180, 62, '', { style: 'navy', bw: 0 }).show(at[3] + 0.5); b.text(X(3) + 34, 340, '函数定义', { size: 32 }).show(at[3] + 0.1); b.text(X(3) + 58, 398, '语句', { size: 32 }).show(at[3] + 0.3); b.text(X(3) + 70, 458, '表达式', { size: 32, w: 180, color: '#FFFFFF' }).show(at[3] + 0.5);
    DATA.counter.listing[0].code.slice(0, 5).forEach((c, i) => b.text(X(4) + 24, 326 + i * 47, c.op, { size: 34, mono: true }).show(at[4] + 0.1 + i * 0.12));
    // 交回来的函数，和它的执行
    b.box(X(4), 230, W, 334, '一个函数', { style: 'navy', size: 60 }).show(fn, bk + 0.75, { d: 0.3, out: 0.1 }).move([[bk, { x: 120, y: 700, w: 440, h: 240 }, 0.7]]); b.box(120, 700, 440, 240, '一个函数', { style: 'navy', size: 60 }).show(bk + 0.68, Infinity, { d: 0.1 }).paint([[0, 'navy'], [call, 'lav']]);
    b.text(120, 636, '执行', { size: 46, color: DIM }).show(z0 - 0.1); b.text(620, 780, '已经执行：0 行', { size: 72 }).show(z0, call - 0.1);
    b.line('M568,820 L648,820', { w: 10, color: 'red', top: true }).show(call, Infinity, 0.2); b.box(664, 700, 320, 240, 'lua.c<br>调用', { style: 'ink', size: 56 }).show(call + 0.1, Infinity, { dx: -30 }); b.line('M992,820 L1052,820', { w: 10, color: 'red', top: true }).show(go, Infinity, 0.2);
    b.box(1068, 700, 340, 240, 'lvm<br>逐条执行', { style: 'navy', size: 56 }).show(go + 0.1, Infinity, { dx: -30 }).paint([[0, 'plain'], [vm, 'navy'], [dl, 'lav']]); b.line('M1416,820 L1460,820', { w: 10, color: 'red', top: true }).show(dl, Infinity, 0.2); b.box(1476, 700, 324, 240, 'ldo<br>调用、返回、跳转', { style: 'navy', size: 36 }).show(dl + 0.1, Infinity, { dx: -30 });
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('drive', bk, 0.35); b.sfx('thud', call + 0.1, 0.4); b.sfx('blip', vm, 0.35, 0.2); b.sfx('blip', dl, 0.35, 0.4);
  }

  // ── ② 四行输出，各自牵动的文件（m15–m20）──
  {
    const c1 = y(15) - 0.35, c2 = y(21) - 0.35, b = mk(c1, c2, [[y(15), ''], [y(16), 'ltable.c'], [y(17), 'lfunc.c'], [y(18), 'ldo.c'], [y(19), 'lobject.c'], [y(19, '字符串') - 0.1, 'lstring.c'], [y(20), 'lmem.c'], [y(20, '收回') - 0.1, 'lgc.c']]);
    const t1 = y(16) + 0.1, t2 = y(17) + 0.1, t3 = y(18) + 0.05, t4 = y(18, '抛出') - 0.1, v = [y(19) + 0.05, y(19, '字符串') - 0.1, y(20) + 0.05, y(20, '收回') - 0.1];
    DATA.counter.out.forEach((x, i) => { const Y = 176 + i * 140, a = c1 + 0.2 + i * 0.12, on = [t1, t3, t2, t4][i], [n, ...r] = x.split('\t'); b.box(120, Y, 880, 124, `${n.padEnd(10)}  ${r.join('  ')}`, { style: 'white', size: 42, mono: true, align: 'left', bw: 4 }).show(a, Infinity, { dx: -40 }).paint([[0, 'white'], [on, 'navy'], [on + 2.6, 'lav']]); b.line(`M1008,${Y + 62} L1076,${Y + 62}`, { w: 9, top: true }).show(on + 0.2, Infinity, 0.25); b.box(1092, Y, 708, 124, ['ltable　数放在表里', 'ldo　停下与醒来', 'lfunc　闭包留住计数', 'ldo　抛出与接住'][i], { style: 'navy', size: 48 }).show(on + 0.35, Infinity, { dx: 40 }).paint([[0, 'navy'], [on + 2.8, 'lav']]); b.sfx('blip', on + 0.35, 0.35, 0.3); });
    [['lobject', '值'], ['lstring', '字符串'], ['lmem', '分配'], ['lgc', '收回']].forEach(([f, x], i) => { b.box(120 + i * 426, 752, 402, 190, `${f}<br>${x}`, { style: 'navy', size: 54 }).show(v[i], Infinity, { dy: 40 }).paint([[0, 'navy'], [v[i + 1] || 1e8, 'lav']].filter((p) => p[0] < 1e8)); b.sfx('pop', v[i], 0.35, -0.3 + i * 0.2); });
    b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ lapi 是一道门（m21–m22）──
  {
    const c1 = y(21) - 0.35, b = mk(c1, end, [[y(21), ''], [y(22), 'lapi.c']]), a2 = y(21, '标准库') - 0.2, no = y(21, '不直接') - 0.2, gt = y(22, 'lapi') - 0.5;
    b.box(120, 176, 480, 370, 'lua.c', { style: 'ink', size: 84, mono: true }).show(c1 + 0.2, Infinity, { dx: -40 }); b.box(120, 576, 480, 370, '标准库', { style: 'ink', size: 84 }).show(a2, Infinity, { dx: -40 });
    b.box(1160, 176, 640, 770, '', { style: 'white', bw: 6 }).show(c1 + 0.3); b.text(1160, 196, '核心', { size: 56, w: 640 }).show(c1 + 0.35); ['值', '表', '栈', '字符串', '闭包', '回收'].forEach((x, i) => b.box(1190 + (i % 2) * 296, 300 + Math.floor(i / 2) * 212, 284, 196, x, { style: 'lav', size: 60 }).show(c1 + 0.4 + i * 0.06));
    [360, 760].forEach((Y, i) => { b.line(`M612,${Y} L1140,${Y}`, { color: 'rule', w: 10 }).show(no + i * 0.1, gt, 0.4); b.line(`M840,${Y - 50} L920,${Y + 50}`, { color: 'red', w: 14, arrow: false, top: true }).show(no + 0.4 + i * 0.1, gt, 0.15); b.line(`M920,${Y - 50} L840,${Y + 50}`, { color: 'red', w: 14, arrow: false, top: true }).show(no + 0.5 + i * 0.1, gt, 0.15); b.line(`M612,${Y} L742,${Y}`, { color: 'red', w: 11, top: true }).show(gt + 0.4 + i * 0.1, Infinity, 0.3); b.line(`M1008,${Y} L1146,${Y}`, { color: 'red', w: 11, top: true }).show(gt + 0.8 + i * 0.1, Infinity, 0.3); });
    b.box(760, 176, 240, 770, 'lapi', { style: 'navy', size: 84, mono: true }).show(gt, Infinity, { dy: -40 }); b.sfx('thud', no + 0.4, 0.35); b.sfx('chime', gt, 0.4); b.sfx('drive', gt + 0.4, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
}
