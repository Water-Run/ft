// 第 12 章的整屏画面：抛出一张表、pcall 的保护框、待关闭变量、越过中间几层、setjmp 与 longjmp、跳转点的链、收拾现场、C++ 与 yield。
function boardsError() {
  const y = (n, w) => (w ? T('f' + n, w) : T('f' + n)), end = L.scenes.find((x) => x.id === 'error').end;
  const mk = (a, z, files) => board('error', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const fin = (q) => q.filter((p) => p[0] < 1e8), RED = { fill: '#FFFFFF', stroke: '#FF0000', color: '#CC0000' };

  // ── ① 抛出什么，接住什么（f1–f4）──
  {
    const c1 = y(1) - 0.35, c2 = y(5) - 0.35, b = mk(c1, c2, [[y(1), 'c13_error.lua']]), er = y(1, '抛出') - 0.3, any = y(2, '什么') - 0.3, tb = y(3, '一张表') - 0.3, ct = y(4) + 0.1, sm = y(4, '同一张') - 0.2, cd = y(4, '7') - 0.6;
    b.box(120, 190, 700, 300, 'error', { style: 'navy', size: 150, mono: true }).show(c1 + 0.2, Infinity, { dx: -40 }).paint([[0, 'navy'], [any, 'lav'], [tb, 'navy'], [ct, 'lav']]); [['"fail"', '字符串'], ['42', '数字'], ['{code = 7}', '表']].forEach(([x, k], i) => { b.box(900 + (i === 2 ? 0 : i * 455), i === 2 ? 345 : 190, i === 2 ? 900 : 445, 145, x, { style: 'white', size: 76, mono: true, bw: 5 }).show(any + i * 0.35, Infinity, { dx: 40 }).paint(fin([[0, 'white'], [i === 2 ? tb : 1e9, 'navy'], [i === 2 ? ct : 1e9, 'lav']])); b.sfx('tick', any + i * 0.35, 0.4, 0.1 + i * 0.15); void k; });
    b.line('M830,340 L886,340', { w: 11, top: true, color: 'red' }).show(er, Infinity, 0.25);
    b.box(120, 640, 700, 300, 'pcall', { style: 'plain', size: 150, mono: true }).show(c1 + 0.4, Infinity, { dy: 40 }).paint([[0, 'plain'], [ct, 'ink']]); b.box(900, 640, 900, 300, '{code = 7}', { style: 'navy', size: 120, mono: true }).show(sm, Infinity, { d: 0.3 }).paint([[0, 'navy']]); b.line('M1350,498 L1350,626', { w: 14, top: true, color: 'red' }).show(ct + 0.4, Infinity, 0.45); b.text(1400, 530, '同一张表', { size: 62 }).show(sm + 0.2); b.line('M886,790 L834,790', { w: 11, top: true, color: 'red' }).show(cd, Infinity, 0.2);
    b.sfx('thud', er, 0.4); b.sfx('drive', ct + 0.4, 0.4, 0.2); b.sfx('chime', sm, 0.45, 0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ② 保护模式（f5–f9）──
  {
    const c1 = y(5) - 0.35, c2 = y(10) - 0.35, b = mk(c1, c2, [[y(5), 'c13_error.lua']]), pr = y(5, '保护') - 0.2, bad = y(6, '出错') - 0.2, bk = y(6, '回到') - 0.3, r1 = y(7) + 0.2, r2 = y(7, '错误') - 0.3, tr = y(8) + 0.05, lu = y(9) + 0.1;
    b.box(120, 190, 1680, 420, '', { style: { fill: '#FFFFFF', stroke: '#18181F', color: '#000080' }, bw: 12 }).show(c1 + 0.2, tr - 0.15).paint([[0, 'white'], [pr, { fill: '#D0D0FF', stroke: '#000080', color: '#000080' }]]); b.text(170, 220, 'pcall', { size: 100, mono: true }).show(c1 + 0.25, tr - 0.15); b.text(170, 360, '保护模式', { size: 62 }).show(pr, tr - 0.15);
    b.box(860, 260, 860, 280, '被调用的函数', { style: 'navy', size: 92 }).show(pr + 0.3, tr - 0.15, { dx: 40 }).paint([[0, 'navy'], [bad, RED]]).say([[0, '被调用的函数'], [bad, '出错']]); b.line('M850,440 L520,440', { w: 14, top: true, color: 'red' }).show(bk, tr - 0.15, 0.35);
    [['false', 120, 660, r1], ['错误对象', 800, 1000, r2]].forEach(([x, X, W, t], i) => { b.box(X, 720, W, 220, x, { style: i ? 'navy' : 'ink', size: 120, mono: !i }).show(t, tr - 0.15, { dy: 40 }); b.sfx('pop', t, 0.4, -0.2 + i * 0.4); }); b.line('M450,622 L450,704', { w: 12, top: true }).show(r1 - 0.1, tr - 0.15, 0.2); b.line('M1300,622 L1300,704', { w: 12, top: true }).show(r2 - 0.1, tr - 0.15, 0.2);
    [['别的语言', 'try {<br>  f();<br>} catch (e) {<br>  …<br>}', tr, 120], ['Lua', 'local ok, e = pcall(f)', lu, 980]].forEach(([h1, x, t, X], i) => { b.box(X, 190, 820, 120, h1, { style: 'ink', size: 72 }).show(t, Infinity, { dy: 30 }); const o = b.box(X, 310, 820, 630, x.replace(/ {2}/g, '&nbsp;&nbsp;'), { style: 'white', size: i ? 56 : 72, mono: true, bw: 5, align: i ? undefined : 'left' }).show(t + 0.1, Infinity, { dy: 30 }).paint(i ? [[0, 'navy']] : [[0, 'white']]); o.e.style.lineHeight = '1.5'; b.sfx('blip', t, 0.4, i ? 0.3 : -0.3); });
    b.sfx('blip', pr, 0.35); b.sfx('thud', bad, 0.5, 0.3); b.sfx('drive', bk, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ 待关闭变量（f10–f13b）──
  {
    const c1 = y(10) - 0.35, c2 = y(14) - 0.35, b = mk(c1, c2, [[y(10), 'c13_error.lua']]), mkz = y(10, 'close') - 0.2, nm = y(11, '待关闭变量') - 0.2, er = y(12, '出错') - 0.2, cl = y(13) + 0.1, hd = y(13, '拿着') - 0.2, ok = y('13b') + 0.1, both = y('13b', '也会') - 0.4;
    b.box(120, 190, 1680, 190, 'local res &lt;close&gt; = …', { style: 'white', size: 100, mono: true, bw: 5 }).show(c1 + 0.2).paint([[0, 'white'], [mkz, 'navy'], [er, 'lav']]); b.text(120, 410, '待关闭变量', { size: 92 }).show(nm, er - 0.1); b.text(660, 438, '离开作用域时，它的 __close 会被叫到', { size: 54, color: DIM }).show(nm + 0.3, er - 0.1);
    b.box(120, 460, 480, 200, '函数出错', { style: RED, size: 84, bw: 6 }).show(er, Infinity, { dx: -40 }); b.line('M610,560 L700,560', { w: 12, top: true, color: 'red' }).show(cl - 0.1, Infinity, 0.25); b.box(716, 460, 560, 200, '__close', { style: 'navy', size: 110, mono: true }).show(cl, Infinity, { dx: -40 }).say([[0, '__close'], [hd, '<div style="font-size:70px;line-height:1.2">__close<br><span style="font-size:50px">拿着 "fail"</span></div>'], [both - 0.2, '__close']]); b.line('M1286,560 L1370,560', { w: 12, top: true }).show(cl + 0.9, Infinity, 0.25); b.box(1386, 460, 414, 200, 'pcall 返回', { style: 'ink', size: 64 }).show(er + 0.3, Infinity, { dx: 40 });
    b.box(120, 740, 480, 200, '正常离开', { style: 'white', size: 84, bw: 6 }).show(ok, Infinity, { dx: -40 }).paint([[0, 'navy'], [both + 0.4, 'white']]); b.line('M610,840 C800,840 996,800 996,676', { w: 12, top: true, color: 'red' }).show(both, Infinity, 0.5);
    b.sfx('blip', mkz, 0.4); b.sfx('chime', nm, 0.4, -0.2); b.sfx('thud', er, 0.5, -0.3); b.sfx('pop', cl, 0.4); b.sfx('blip', ok, 0.35, -0.3); b.sfx('drive', both, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ 越过中间各层（f14–f16）；⑤ setjmp 与 longjmp（f17–f19）──
  {
    const c1 = y(14) - 0.35, c2 = y(17) - 0.35, b = mk(c1, c2, [[y(14), '']]), deep = y(14, '好几层') - 0.6, bk = y(15, '回到') - 0.2, md = y(15, '中间') - 0.2, cf = y(16, 'C 函数') - 0.2, noex = y(16, '没有') - 0.4;
    const LV = [['pcall', 'ink'], ['函数', 'white'], ['C 函数', 'white'], ['函数', 'white'], ['error', 'navy']];
    LV.forEach(([x, st], i) => { const t = c1 + 0.2 + (i === 0 ? 0 : (deep - c1 - 0.2) * 0.4 + i * 0.28); b.box(120 + i * 60, 180 + i * 154, 860, 140, x, { style: st, size: 80, mono: /^[a-z]/.test(x), bw: 5 }).show(t, Infinity, { dy: -30 }).paint(i > 0 && i < 4 ? [[0, 'lav'], [md, 'plain'], ...(i === 2 ? [[cf, 'ink']] : [])] : [[0, st]]); b.sfx('tick', t, 0.35, -0.3 + i * 0.1); });
    b.line('M1230,866 C1470,866 1470,250 1000,250', { w: 16, top: true, color: 'red' }).show(bk, Infinity, 0.6); b.text(1440, 480, '直接回去', { size: 72 }).show(bk + 0.4, noex - 0.1);
    b.box(1440, 380, 360, 330, 'C 语言<br>没有异常', { style: 'ink', size: 72 }).show(noex, Infinity, { dx: 40 }); b.sfx('drive', bk, 0.45, 0.2); b.sfx('blip', cf, 0.35); b.sfx('thud', noex, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
    const c3 = y(20) - 0.35, d = mk(c2, c3, [[y(17), 'ldo.c']]), s0 = y(17, 'setjmp') - 0.1, l0 = y(17, 'longjmp') - 0.1, s1 = y(18, '记下') - 0.2, l1 = y(19, '更深') - 0.3, l2 = y(19, '跳回') - 0.3;
    d.src([[c2 + 0.15, [[104, '#define LUAI_THROW(L,c)		longjmp((c)->b, 1)'.replace(/\t+/g, '  ')], [105, '#define LUAI_TRY(L,c,f,ud)	if (setjmp((c)->b) == 0) ((f)(L, ud))'.replace(/\t+/g, '  ')]], [[1, s0, l0], [0, l0, y(18)], [1, y(18), y(19)], [0, y(19), c3]]]], { x: 120, y: 172, w: 1680, size: 38 });
    d.text(120, 330, 'C 的栈', { size: 50 }).show(c2 + 0.25); ['此刻的位置', '一层调用', '又一层', '再一层'].forEach((x, i) => d.box(120 + i * 60, 396 + i * 138, 720, 126, x, { style: 'white', size: 60, bw: 5 }).show(i ? l1 - 0.2 + i * 0.22 : s0 + 0.1, Infinity, { dy: -30 }).paint(i ? [[0, 'lav'], [l2 + 0.5, 'plain']] : [[0, 'white'], [s1, 'navy'], [l1, 'lav'], [l2 + 0.5, 'navy']]));
    d.box(1180, 396, 620, 200, 'setjmp', { style: 'white', size: 100, mono: true, bw: 5 }).show(s0, Infinity, { dx: 40 }).paint([[0, 'navy'], [l0, 'white'], [y(18), 'navy'], [y(19), 'white']]); d.text(1180, 612, '记下位置', { size: 54, w: 620 }).show(s1); d.box(1180, 740, 620, 200, 'longjmp', { style: 'white', size: 100, mono: true, bw: 5 }).show(l0, Infinity, { dx: 40 }).paint([[0, 'navy'], [y(18), 'white'], [y(19), 'navy']]); d.line('M1170,460 L856,460', { w: 11, top: true }).show(s1, l2 - 0.1, 0.35);
    d.line('M1030,880 C1130,880 1130,470 856,460', { w: 16, top: true, color: 'red' }).show(l2, Infinity, 0.55); d.sfx('blip', s0, 0.4, 0.3); d.sfx('blip', l0, 0.4, 0.3); d.sfx('pop', s1, 0.4, -0.2); d.sfx('drive', l2, 0.5); d.sfx('whoosh', c2 + 0.1, 0.3);
  }

  // ── ⑥ 放下跳转点（f20–f23）；⑦ 跳回去（f24–f26）──
  {
    const c1 = y(20) - 0.35, c2 = y(27) - 0.35, b = mk(c1, c2, [[y(20), 'ldo.c']]), pt = y(21, '跳转点') - 0.3, sj = y(21, 'setjmp') - 0.1, hg = y(22, '挂到') - 0.2, pv = y(22, '上一个') - 0.2, cal = y(23, '调用') - 0.2, er = y(24) + 0.1, tk = y(25, '取出') - 0.1, lj = y(25, 'longjmp') - 0.2, ret = y(26) + 0.2, wi = y(26, '带着') - 0.2;
    b.src([[c1 + 0.15, [[162, 'lua_longjmp lj;'], [164, 'lj.previous = L->errorJmp;  /* chain new error handler */'], [165, 'L->errorJmp = &lj;'], [166, 'LUAI_TRY(L, &lj, f, ud);  /* call \'f\' catching errors */']], [[0, pt, sj], [3, sj, hg], [2, hg, pv], [1, pv, cal], [3, cal, er]]], [er, [[126, 'if (L->errorJmp) {  /* thread has an error handler? */'], [127, '  L->errorJmp->status = errcode;  /* set status */'], [128, '  LUAI_THROW(L, L->errorJmp);  /* jump to it */']], [[0, tk, tk + 1], [1, tk + 1, lj], [2, lj, c2]]]], { x: 120, y: 172, w: 1680, size: 34 });
    // 左：C 栈，从上往下加深；右：L->errorJmp 牵着的一串跳转点
    [['pcall', 'ink', c1 + 0.2], ['跳转点', 'navy', pt], ['目标函数', 'white', cal], ['error', 'navy', er]].forEach(([x, st, t], i) => { b.box(120, 410 + i * 136, 640, 124, x, { style: st, size: 66, mono: /^[a-z]/.test(x), bw: 5 }).show(t, Infinity, { dy: -30 }).paint(i === 1 ? [[0, 'navy'], [cal, 'lav'], [tk, 'navy'], [wi, { fill: '#FFFFFF', stroke: '#FF0000', color: '#CC0000' }]] : i === 2 ? [[0, 'navy'], [er, 'lav'], [ret, 'plain']] : i === 3 ? [[0, 'navy'], [ret, 'plain']] : [[0, st]]).say(i === 1 ? [[0, x], [wi, '跳转点　带着错误']] : [[0, x]]); b.sfx('tick', t, 0.4, -0.3); });
    b.box(1180, 410, 620, 124, 'L->errorJmp', { style: 'white', size: 64, mono: true, bw: 5 }).show(c1 + 0.35); b.line('M1170,490 C1060,490 1040,560 776,586', { w: 12, top: true, color: 'red' }).show(hg + 0.1, lj - 0.1, 0.45); b.box(1180, 700, 620, 124, '上一个跳转点', { style: 'lav', size: 64 }).show(c1 + 0.4); b.line('M1490,542 L1490,688', { w: 10, top: true }).show(c1 + 0.6, hg, 0.3); b.line('M776,632 C980,650 1040,760 1166,762', { w: 12, top: true }).show(pv, Infinity, 0.45); b.text(950, 796, 'previous', { size: 46, mono: true }).show(pv + 0.2);
    b.line('M770,880 C960,880 960,640 780,610', { w: 16, top: true, color: 'red' }).show(lj, Infinity, 0.55);
    b.sfx('drive', hg + 0.1, 0.35, 0.2); b.sfx('drive', pv, 0.3, 0.2); b.sfx('thud', er, 0.45, -0.3); b.sfx('drive', lj, 0.5); b.sfx('chime', wi, 0.35, -0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑧ 收拾现场（f27–f32）──
  {
    const c1 = y(27) - 0.35, c2 = y('32b') - 0.4, b = mk(c1, c2, [[y(27), 'ldo.c'], [y(32), 'lbaselib.c']]), st = [y(28) + 0.1, y(29) + 0.1, y(30) + 0.1, y(31) + 0.1, y(32) + 0.1], r2 = y(32, '错误') - 0.3;
    b.src([[c1 + 0.15, [[1092, 'L->ci = old_ci;'], [1094, 'status = luaD_closeprotected(L, old_top, status);'], [1095, 'luaD_seterrorobj(L, status, restorestack(L, old_top));']], [[0, st[0], st[1]], [1, st[1], st[3]], [2, st[3], st[4]]]], [st[4] - 0.05, [[466, 'lua_pushboolean(L, 0);  /* first result (false) */'], [467, 'lua_pushvalue(L, -2);  /* error message */'], [468, 'return 2;  /* return false, msg */']], [[0, st[4] + 0.1, r2], [1, r2, c2]]]], { x: 120, y: 172, w: 1680, size: 36 });
    ['调用帧退回这一层', '开放上值，关闭', '__close，叫到', '错误对象，放回栈上', '返回 false 和它'].forEach((x, i) => { b.box(120, 366 + i * 116, 110, 106, String(i + 1), { style: 'white', size: 64, mono: true }).show(c1 + 0.2 + i * 0.05).paint([[0, 'white'], [st[i], 'navy'], [st[i + 1] || 1e8, 'lav']].filter((q) => q[0] < 1e8)); b.box(240, 366 + i * 116, 760, 106, x, { style: 'white', size: 60 }).show(st[i], Infinity, { dx: -40 }).paint(fin([[0, 'navy'], [st[i + 1] || 1e9, 'lav']])); b.sfx('blip', st[i], 0.4, -0.3); });
    // 右边：Lua 栈从深处一层层退回来
    b.text(1140, 366, 'Lua 的栈', { size: 48, w: 660 }).show(c1 + 0.2); const SR = [['pcall 的帧', 'ink', null], ['res', 'white', st[2] + 0.8], ['被捉住的变量', 'white', st[1] + 0.8], ['更深的帧', 'white', st[0] + 0.5]]; SR.forEach(([x, s, off], i) => { const t = [0, st[2], st[1], st[0]][i]; b.box(1140, 820 - i * 128, 660, 118, x, { style: s, size: 58, bw: 5 }).show(c1 + 0.25 + i * 0.06, off || Infinity, { dy: 20 }).paint(i ? [[0, 'white'], [t, RED]] : [[0, s]]); });
    b.box(1140, 692, 660, 118, '{ 错误对象 }', { style: 'navy', size: 58 }).show(Math.max(st[3], st[2] + 1.15), Infinity, { dy: -60 }); b.box(1140, 564, 660, 118, 'false', { style: 'navy', size: 64, mono: true }).show(st[4] + 0.2, Infinity, { dy: -60 }); b.sfx('drive', st[0] + 0.5, 0.35, 0.3); b.sfx('drive', st[1] + 0.8, 0.35, 0.3); b.sfx('drive', st[2] + 0.8, 0.35, 0.3); b.sfx('thud', st[3], 0.4, 0.3); b.sfx('chime', r2, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑨ C++ 里换成 try 与 throw（f33）；⑩ 半路停下（f35–f36）──
  {
    const c1 = y(33) - 0.35, c2 = y(35) - 0.35, b = mk(c1, c2, [[y(33), 'ldo.c']]), sw = y(33, '换成') - 0.2, th = y(33, 'throw') - 0.1;
    [['用 C 编译', 'setjmp', 'longjmp', 120, c1 + 0.2, c1 + 0.5], ['用 C++ 编译', 'try', 'throw', 1010, c1 + 0.35, 0]].forEach(([h1, p, q, X, a], i) => { b.box(X, 190, 790, 130, h1, { style: 'ink', size: 76 }).show(a, Infinity, { dy: 30 }); [[p, i ? sw : a + 0.2], [q, i ? th : a + 0.35]].forEach(([x, t], k) => { b.box(X, 340 + k * 305, 790, 290, x, { style: 'white', size: 130, mono: true, bw: 5 }).show(t, Infinity, { dx: i ? 40 : -40 }).paint(i ? [[0, 'navy']] : [[0, 'lav']]); if (i) { b.line(`M918,${485 + k * 305} L1000,${485 + k * 305}`, { w: 12, top: true, color: 'red' }).show(t, Infinity, 0.15); b.sfx('blip', t, 0.45, 0.3); } }); }); b.sfx('whoosh', c1 + 0.1, 0.3);
    const d = mk(c2, end, [[y(35), 'ldo.c']]), jp = y(35, '跨过') - 0.2, yl = y(36) + 0.1, us = y(36, '用的') - 0.2; const X = (i) => 120 + i * 340;
    [['pcall', 'ink'], ['C 函数', 'white'], ['C 函数', 'white'], ['C 函数', 'white'], ['error', 'navy']].forEach(([x, s], i) => d.box(X(i), 360, 320, 180, x, { style: s, size: 70, mono: /^[a-z]/.test(x), bw: 5 }).show(c2 + 0.2 + i * 0.06, Infinity, { dy: 30 }).paint(i > 0 && i < 4 ? [[0, 'white'], [jp + 0.4, 'plain']] : [[0, s], ...(i ? [[yl, 'lav']] : [])])); d.line(`M${X(4) + 160},350 C${X(4) + 160},160 ${X(0) + 160},160 ${X(0) + 160},346`, { w: 16, top: true, color: 'red' }).show(jp, Infinity, 0.7);
    [['resume', 'ink'], ['协程里的函数', 'lav'], ['yield', 'navy']].forEach(([x, s], i) => d.box(120 + i * 568, 760, 544, 180, x, { style: s, size: 78, mono: /^[a-z]/.test(x), bw: 5 }).show(yl + i * 0.15, Infinity, { dy: 40 })); d.line('M1528,750 C1528,600 392,600 392,746', { w: 16, top: true, color: 'red' }).show(us, Infinity, 0.7); d.text(660, 534, 'longjmp', { size: 60, mono: true, w: 600 }).show(us + 0.3); d.sfx('drive', jp, 0.5); d.sfx('pop', yl, 0.4); d.sfx('drive', us, 0.5); d.sfx('whoosh', c2 + 0.1, 0.3);
  }
}
