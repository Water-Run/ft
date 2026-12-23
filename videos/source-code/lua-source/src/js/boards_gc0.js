// 第 14 章前半（g1–g33）的整屏画面：两张互相引用的表、谁算死去、从根出发、弱表、三种颜色、标记与清扫、终结器。
// 颜色：白 = 还没访问，淡紫 = 灰，深蓝 = 黑。
function boardsGC0() {
  const y = (n, w) => (w ? T('g' + n, w) : T('g' + n));
  const mk = (a, z, files) => board('gc', { from: a, to: z, back: Infinity, files });
  const fin = (q) => q.filter((p) => p[0] < 1e8), RED = { fill: '#FFFFFF', stroke: '#FF0000', color: '#CC0000' };

  // ── ① 1152 KB，一次回收归零（g1–g4）──
  {
    const c1 = y(1) - 0.35, c2 = y(5) - 0.35, b = mk(c1, c2, [[y(1), 'c15_gc.lua']]), rf = y(1, '互相') - 0.1, fill = y(1, '十万') - 0.3, ret = y(2) + 0.1, kb = y(2, '多出') - 0.1, col = y(3, '回收') - 0.2, z = y(3, '归零') - 0.3, gone = y(4, '收走') - 0.4;
    const box = b.box(120, 180, 1680, 420, '', { style: 'white', bw: 5 }).show(c1 + 0.2, ret + 0.2); void box; b.text(150, 196, 'make_cycle()', { size: 54, mono: true }).show(c1 + 0.2, ret + 0.2);
    [['表 a', 200, '100 000 个整数'], ['表 b', 1160, '']].forEach(([n, X, x], i) => { b.box(X, 290, 560, 260, n, { style: 'navy', size: 100 }).show(c1 + 0.4 + i * 0.3, gone, { dy: 40, out: 0.5 }).paint(fin([[0, 'navy'], [ret, 'lav'], [i ? 1e9 : fill, 'navy'], [i ? 1e9 : ret, 'lav']])).say(x ? [[0, n], [fill, n + '<br><span style="font-size:56px">' + x + '</span>']] : [[0, n]]); });
    b.line('M770,370 L1146,370', { w: 11, top: true, color: 'red' }).show(rf, gone, 0.3); b.line('M1150,480 L774,480', { w: 11, top: true, color: 'red' }).show(rf + 0.3, gone, 0.3);
    b.text(120, 650, '多出的内存', { size: 54 }).show(ret); const n = b.text(1000, 630, '', { size: 100, mono: true, w: 800, align: 'right' }).show(kb - 0.3); b.box(120, 770, 1680, 150, '', { style: 'plain', bw: 4 }).show(ret); const m = b.box(120, 770, 1680, 150, '', { style: 'navy', bw: 0 }).show(ret); const V = (t) => 1152 * bdSm((t - kb + 0.3) / 0.9) * (1 - bdSm((t - z) / 0.7));
    b.tick((t) => { const v = V(t), s = Math.round(v) + ' KB'; if (n._n !== s) { n._n = s; n.v.textContent = s; } m.e.style.width = (1680 * v / 1152).toFixed(1) + 'px'; }); b.box(560, 636, 420, 90, '完整回收一次', { style: 'ink', size: 48 }).show(col);
    b.sfx('drive', rf, 0.35); b.sfx('drive', kb, 0.4); b.sfx('thud', col, 0.45); b.sfx('drive', z, 0.35); b.sfx('blip', gone, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ② 谁来释放，释放谁（g5–g9）──
  {
    const c1 = y(5) - 0.35, c2 = y(10) - 0.35, b = mk(c1, c2, [[y(5), 'lgc.c']]), DEAD = [2, 7, 8, 13, 16], who = y(5, '有人') - 0.3, au = y(6, '自动') - 0.3, tk = y(7, '收走') - 0.2, df = y(8, '死去') - 0.1, nv = y(9) + 0.1, tch = y(8, '确定') - 0.4;
    for (let i = 0; i < 18; i++) { const d = DEAD.includes(i); b.box(120 + (i % 6) * 282, 180 + Math.floor(i / 6) * 150, 270, 138, '对象', { style: 'white', size: 54 }).show(c1 + 0.2 + i * 0.03, d ? tk + 0.6 + DEAD.indexOf(i) * 0.2 : Infinity).paint(d ? [[0, 'white'], [tk, RED]] : [[0, 'white'], [nv, 'lav']]); if (d) b.sfx('tick', tk + 0.6 + DEAD.indexOf(i) * 0.2, 0.35, -0.3 + DEAD.indexOf(i) * 0.15); }
    b.text(120, 690, '谁来释放？', { size: 110, w: 1684 }).show(who, au - 0.1); b.box(120, 670, 1680, 240, '垃圾回收器', { style: 'ink', size: 120 }).show(au, df - 0.15, { dy: 40 });
    b.box(120, 670, 480, 240, '死去', { style: 'navy', size: 120 }).show(df, Infinity, { dx: -40 }); b.box(620, 670, 1180, 240, '？', { style: 'white', size: 84, bw: 5 }).show(tch, Infinity, { dx: 40 }).say([[0, '？'], [nv, '程序再也不会碰到它']]).paint([[0, 'white'], [nv, 'lav']]); b.sfx('thud', au, 0.4); b.sfx('chime', df, 0.35, -0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // 六个对象的位置，③④⑥ 三块板共用
  const P = { th: [120, 196, 440, 190, '主线程'], rg: [120, 520, 440, 190, '注册表'], wa: [700, 196, 440, 190, 'watch'], gl: [700, 520, 440, 190, '全局表'], a: [1360, 196, 440, 190, '表 a'], b: [1360, 520, 440, 190, '表 b'] };
  const node = (b, k, a, z, paint, o = {}) => b.box(P[k][0], P[k][1], P[k][2], P[k][3], P[k][4], { style: 'white', size: 76, bw: 5 }).show(a, z || Infinity, { dy: o.dy || 0 }).paint(paint);
  const links = (b, t, z = Infinity) => { b.line('M570,291 L686,291', { w: 10, top: true }).show(t[0], z, 0.25); b.line('M570,615 L686,615', { w: 10, top: true }).show(t[1], z, 0.25); };
  const ring = (b, t, z = Infinity) => { b.line('M1500,394 L1500,508', { w: 10, top: true }).show(t, z, 0.25); b.line('M1660,512 L1660,398', { w: 10, top: true }).show(t + 0.1, z, 0.25); };

  // ── ③ 从根出发（g10–g17）──
  {
    const c1 = y(10) - 0.35, c2 = y(18) - 0.35, b = mk(c1, c2, [[y(10), 'lgc.c']]), rt = c1 + 0.2, r1 = y(10, '主线程') - 0.2, r2 = y(10, '注册表') - 0.2, th = y(11) + 0.1, st = y(12, '放着') - 0.2, rg = y(13) + 0.1, gl = y(13, '全局表') - 0.2, al = y(14, '活着') - 0.3, tr = y(15) + 0.1, no = y(16, '走不到') - 0.4, nn = y(17, '不作数') - 0.3;
    b.text(120, 810, '根', { size: 110 }).show(rt, al - 0.1); b.text(260, 844, '查找的起点', { size: 60, color: DIM }).show(rt + 0.3, al - 0.1);
    b.text(120, 396, '宿主建立的 lua_State', { size: 40, w: 440, color: DIM }).show(th); b.text(120, 720, '解释器内部的表', { size: 40, w: 440, color: DIM }).show(rg); b.text(560, 178, '栈', { size: 48, w: 140 }).show(st);
    node(b, 'th', r1, 0, [[0, 'navy'], [r2, 'lav'], [th, 'navy'], [rg, 'lav'], [al, 'navy']], { dy: 40 }); node(b, 'rg', r2, 0, [[0, 'navy'], [th, 'lav'], [rg, 'navy'], [gl, 'lav'], [al, 'navy']], { dy: 40 }); node(b, 'wa', st, 0, [[0, 'navy'], [rg, 'white'], [al + 0.3, 'navy']]); node(b, 'gl', gl, 0, [[0, 'navy']]); links(b, [st - 0.2, gl - 0.2]);
    node(b, 'a', tr - 0.3, 0, [[0, 'white'], [no, RED]], { dy: 30 }); node(b, 'b', tr - 0.2, 0, [[0, 'white'], [no, RED]], { dy: 30 }); ring(b, tr);
    b.box(120, 800, 1020, 140, '活着', { style: 'navy', size: 84 }).show(al, Infinity, { dy: 24 }).paint([[0, 'navy'], [tr, 'lav']]); b.box(1360, 800, 440, 140, '垃圾', { style: RED, size: 84, bw: 5 }).show(y(15, '垃圾') - 0.2, Infinity, { dy: 24 });
    // 互相指着，不作数：两支箭头各划一道
    [['M1450,488 L1550,414', 0], ['M1610,488 L1710,414', 0.15]].forEach(([d, k]) => b.line(d, { w: 12, top: true, color: 'red', arrow: false }).show(nn + k, Infinity, 0.25)); b.sfx('tick', nn, 0.4, 0.3);
    b.line('M1210,180 L1210,730', { w: 8, top: true, color: 'red', dash: true, arrow: false }).show(no, Infinity, 0.4); b.sfx('blip', r1, 0.4, -0.3); b.sfx('blip', r2, 0.4, -0.3); b.sfx('drive', st - 0.2, 0.3); b.sfx('drive', gl - 0.2, 0.3); b.sfx('chime', al, 0.4); b.sfx('thud', no, 0.45, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ 弱表（g18–g20）──
  {
    const c1 = y(18) - 0.35, c2 = y(21) - 0.35, b = mk(c1, c2, [[y(18), 'c15_gc.lua'], [y(20), 'lgc.c']]), md = y(18, '元表') - 0.2, wk = y(19, '弱表') - 0.2, no = y(19, '挡不住') - 0.3, em = y(20, '空') - 0.3;
    b.src([[c1 + 0.15, [[3, 'local watch = setmetatable({}, {__mode = "v"})'], [9, '  watch.cycle = a']], [[0, md, wk], [1, wk, em]]]], { x: 120, y: 176, w: 1680, size: 42, kind: 'lua' });
    b.box(120, 380, 760, 110, 'watch', { style: 'ink', size: 72, mono: true }).show(c1 + 0.25); b.box(120, 490, 380, 200, 'cycle', { style: 'white', size: 72, mono: true }).show(c1 + 0.3); b.box(500, 490, 380, 200, '表 a', { style: 'white', size: 72 }).show(c1 + 0.3).say([[0, '表 a'], [em, 'nil']]).paint([[0, 'lav'], [em, 'navy']]);
    b.box(1240, 380, 560, 310, '表 a', { style: 'white', size: 110, bw: 5 }).show(c1 + 0.4, em - 0.3, { out: 0.5 }).paint([[0, 'white'], [no, RED]]); b.line('M890,590 L1226,540', { w: 10, top: true, dash: true, color: 'red' }).show(wk, em - 0.4, 0.3); b.text(920, 470, '弱引用', { size: 56 }).show(wk, em - 0.4);
    b.box(120, 770, 760, 170, '弱表', { style: 'navy', size: 100 }).show(wk, Infinity, { dy: 40 }); b.box(900, 770, 900, 170, '它的引用，挡不住回收', { style: 'white', size: 74, bw: 5 }).show(no, Infinity, { dx: 40 }); b.sfx('blip', md, 0.35, -0.2); b.sfx('chime', wk, 0.4, -0.2); b.sfx('thud', em, 0.45); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ 三种颜色（g21–g24）──
  {
    const c1 = y(21) - 0.35, c2 = y(25) - 0.35, b = mk(c1, c2, [[y(21), 'lgc.h']]), w = y(22) + 0.05, gr = y(23) + 0.05, gr2 = y(23, '引用') - 0.4, bk = y(24) + 0.05, bk2 = y(24, '都已') - 0.8;
    [['白', 'white', '还没有访问到', '', w, w + 0.4], ['灰', 'lav', '访问到了', '它引用的对象<br>还没检查', gr, gr2], ['黑', 'navy', '查完了', '引用的也查过', bk, bk2]].forEach(([n, st, x1, x2, a, a2], i) => { const X = 120 + i * 568; b.box(X, 190, 544, 440, n, { style: st, size: 240, bw: 6 }).show(c1 + 0.2 + i * 0.15, Infinity, { dy: 40 }); b.text(X, 670, x1, { size: 76, w: 544 }).show(a); if (x2) b.text(X - 10, 790, x2, { size: 48, w: 564, color: DIM }).show(a2); b.box(X, 920, 544, 14, '', { style: 'navy', bw: 0 }).show(a, [gr, bk, Infinity][i]); b.sfx('blip', a, 0.4, -0.3 + i * 0.3); }); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑥ 一轮标记与清扫（g25–g29）──
  {
    const c1 = y(25) - 0.35, c2 = y(30) - 0.35, b = mk(c1, c2, [[y(25), 'lgc.c']]), g0 = y(25, '灰色') - 0.3, s1 = y(26, '取出') - 0.1, s2 = y(27) + 0.1, s3 = y(27, '自己') - 0.1, t = [s3 + 0.5, s3 + 1.0, y(28) + 0.1, y(28) + 0.7], left = y(28, '白色') - 0.1, sw = y(29, '清扫') - 0.4, fr = y(29, '释放') - 0.2;
    const seq = { th: [[0, 'white'], [g0, 'lav'], [s3, 'navy']], rg: [[0, 'white'], [g0 + 0.15, 'lav'], [t[1], 'navy']], wa: [[0, 'white'], [s2, 'lav'], [t[2], 'navy']], gl: [[0, 'white'], [t[0], 'lav'], [t[3], 'navy']], a: [[0, 'white'], [left, RED]], b: [[0, 'white'], [left, RED]] };
    Object.keys(P).forEach((k, i) => node(b, k, c1 + 0.2 + i * 0.04, k.length === 1 ? fr + (k === 'b' ? 0.35 : 0) : 0, seq[k])); links(b, [c1 + 0.4, c1 + 0.4]); ring(b, c1 + 0.4, fr); const f = b.box(P.th[0] - 12, P.th[1] - 12, 464, 214, '', { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#000080' }, bw: 10 }).show(s1, left); f.e.style.background = 'transparent'; f.move([[t[0] - 0.1, { x: P.rg[0] - 12, y: P.rg[1] - 12 }, 0.35], [t[2] - 0.2, { x: P.wa[0] - 12, y: P.wa[1] - 12 }, 0.35], [t[3] - 0.2, { x: P.gl[0] - 12, y: P.gl[1] - 12 }, 0.35]]);
    b.src([[y(26) - 0.1, [[728, 'GCObject *o = g->gray;'], [729, 'nw2black(o);'], [730, 'g->gray = *getgclist(o);  /* remove from \'gray\' list */']], [[0, s1, s2], [1, s3, left]]]], { x: 120, y: 780, w: 1680, size: 34, until: sw - 0.15 });
    b.text(120, 760, '对象链表', { size: 46 }).show(sw); ['主线程', '表 a', 'watch', '注册表', '表 b', '全局表'].forEach((x, i) => { const d = i === 1 || i === 4, at = sw + 0.3 + i * (Math.max(1.2, fr - sw + 0.6) / 6); b.box(120 + i * 284, 830, 260, 110, x, { style: d ? 'white' : 'navy', size: 46, bw: 4 }).show(sw, d ? fr + (i === 4 ? 0.35 : 0) : Infinity).paint(d ? [[0, RED]] : [[0, 'navy'], [at, 'white']]); if (i) b.line(`M${120 + i * 284 - 24},885 L${120 + i * 284},885`, { w: 6, top: true, arrow: false }).show(sw, Infinity, 0.1); });
    [g0, s3, t[1], t[2], t[3]].forEach((q) => b.sfx('tick', q, 0.4, -0.2)); b.sfx('blip', left, 0.4, 0.3); b.sfx('drive', sw, 0.35); b.sfx('thud', fr, 0.45, 0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑦ 设了 __gc 的对象（g30–g33）──
  {
    const c1 = y(30) - 0.35, c2 = y(34) - 0.35, b = mk(c1, c2, [[y(30), 'lgc.c']]), cl = y(31, '调用') - 0.2, rv = y(32, '复活') - 0.4, us = y(32) + 0.1, nx = y(33, '下一轮') - 0.2;
    b.src([[c1 + 0.15, [[1669, 'case GCScallfin: {  /* call finalizers */'], [1672, '  GCTM(L);  /* call one finalizer */']], [[1, cl, rv]]]], { x: 120, y: 176, w: 1680, size: 40 });
    b.box(120, 370, 520, 260, '设了 __gc<br>的对象', { style: 'white', size: 76, bw: 6 }).show(c1 + 0.2, Infinity, { dx: -40 }).paint([[0, RED], [us, 'white'], [rv, 'navy'], [nx, 'plain']]); b.line('M650,500 L740,500', { w: 12, top: true, color: 'red' }).show(cl - 0.1, Infinity, 0.25); b.box(756, 370, 1044, 260, '调用它的 __gc', { style: 'navy', size: 100 }).show(cl, Infinity, { dx: 40 }).paint([[0, 'navy'], [rv, 'lav']]);
    [['这一轮：复活，还不能释放', rv], ['下一轮：释放', nx]].forEach(([x, a], i) => { b.box(120 + i * 848, 730, 832, 210, x, { style: 'white', size: 62, bw: 5 }).show(a, Infinity, { dy: 40 }).paint(i ? [[0, 'navy']] : [[0, 'navy'], [nx, 'lav']]); b.sfx('blip', a, 0.4, -0.2 + i * 0.4); }); b.line('M380,720 L380,642', { w: 12, top: true }).show(rv, Infinity, 0.25); b.sfx('pop', cl, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
}
