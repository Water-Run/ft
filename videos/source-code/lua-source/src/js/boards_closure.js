// 第 9 章的整屏画面：函数当作值、两种循环造出的函数、闭包实例、上值怎样登记、怎样找到栈格、怎样关闭、_ENV 与 global。
function boardsClosure() {
  const y = (n, w) => (w ? T('u' + n, w) : T('u' + n)), end = L.scenes.find((x) => x.id === 'closure').end;
  const mk = (a, z, files) => board('closure', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const RED = { fill: '#FFFFFF', stroke: '#FF0000', color: '#000080' };
  const fin = (q) => q.filter((p) => p[0] < 1e8);

  // ── ① 函数是一种值（u1–u4）──
  {
    const c1 = y(1) - 0.35, c2 = y(5) - 0.35, b = mk(c1, c2, [[y(1), 'c10_closure.lua']]), v2 = y(2) + 0.1, arg = y(2, '参数') - 0.3, tw = y(3) + 0.1, go = y(4) + 0.1, m1 = y(4, '1') - 0.2, m3 = y(4, '7') - 0.1;
    [['1', '数字'], ['"one"', '字符串'], ['{ }', '表'], ['加 3', '函数']].forEach(([x, k], i) => { b.box(120 + i * 426, 180, 402, 220, x, { style: i === 3 ? 'navy' : 'white', size: 84, mono: i < 3 }).show(c1 + 0.2 + i * 0.12, tw - 0.15, { dy: 30 }); b.text(120 + i * 426, 420, k, { size: 52, w: 402 }).show(c1 + 0.25 + i * 0.12, tw - 0.15); b.sfx('tick', c1 + 0.2 + i * 0.12, 0.3, -0.3 + i * 0.2); });
    b.box(120, 560, 800, 340, '', { style: 'white', bw: 5 }).show(v2, tw - 0.15); b.text(120, 580, '变量 add3', { size: 56, w: 800 }).show(v2, tw - 0.15); b.box(1000, 560, 800, 340, '', { style: 'white', bw: 5 }).show(arg, tw - 0.15); b.text(1000, 580, 'twice 的参数 f', { size: 56, w: 800 }).show(arg, tw - 0.15);
    b.box(1398, 180, 402, 220, '加 3', { style: 'navy', size: 84 }).show(v2 + 0.2, tw - 0.15).move([[v2 + 0.25, { x: 240, y: 680, w: 560, h: 180 }, 0.7]]); b.box(240, 680, 560, 180, '加 3', { style: 'navy', size: 84 }).show(arg + 0.1, tw - 0.15).move([[arg + 0.15, { x: 1120 }, 0.7]]);
    // twice(add3, 1)：同一个函数连用两次
    b.box(120, 180, 1680, 150, 'twice(加 3, 1)　=　f(f(x))', { style: 'ink', size: 78, mono: true }).show(tw + 0.15); [0, 1].forEach((i) => { b.box(440 + i * 560, 450, 440, 420, '加 3', { style: 'white', size: 110, bw: 6 }).show(tw + 0.4 + i * 0.4, Infinity, { dy: 40 }).paint([[0, 'white'], [m1 + 0.35 + i * 0.55, 'navy'], [m1 + 0.9 + i * 0.55, 'lav']]); b.text(440 + i * 560, 880, i ? '第二次' : '第一次', { size: 48, w: 440 }).show(tw + 0.45 + i * 0.4); });
    [['1', 120, 280, m1], ['4', 896, 88, m1 + 0.7], ['7', 1500, 300, m3]].forEach(([x, X, W, t], i) => { b.box(X, 570, W, 180, x, { style: i === 1 ? 'white' : 'lav', size: i === 1 ? 70 : 130, mono: true, bw: i === 1 ? 5 : 3 }).show(t, Infinity, { dx: -40 }); b.sfx(i === 2 ? 'chime' : 'tick', t, 0.4, -0.3 + i * 0.3); }); void go;
    b.sfx('drive', v2 + 0.25, 0.3, -0.3); b.sfx('drive', arg + 0.15, 0.3, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ② 两种循环，各造三个函数（u5–u10）──
  {
    const c1 = y(5) - 0.35, c2 = y('10b') - 0.4, b = mk(c1, c2, [[y(5), 'c10_closure.lua']]), f0 = y(6) + 0.8, an = y(7, '1') - 0.1, w0 = y(8) + 0.1, w1 = y(8, '三个函数') - 0.1, bn = y(9, '3') - 0.1, qq = y(10) + 0.2;
    const side = (X, head, body, a, mkT, ans, vals, off) => {
      b.box(X, 176, 820, 90, head, { style: 'ink', size: 56 }).show(a); b.box(X, 266, 820, 180, body, { style: 'white', size: 48, mono: true, bw: 4 }).show(a).e.style.lineHeight = '1.45';
      [0, 1, 2].forEach((i) => { const Z = X + i * 276, t = mkT + i * 0.7, r = ans + i * 0.35; b.box(Z, 480, 268, 200, '函数', { style: 'navy', size: 64 }).show(t, Infinity, { dy: 40 }).paint(fin([[0, 'navy'], [t + 0.6, 'lav'], [r, 'navy'], [off, 'lav']])); b.line(`M${Z + 134},690 L${Z + 134},734`, { w: 9, top: true }).show(r, Infinity, 0.15); b.box(Z, 750, 268, 190, vals[i], { style: 'white', size: 120, mono: true, bw: 5 }).show(r, Infinity, { dy: -30 }).paint(fin([[0, 'white'], [vals[0] === vals[1] ? r + 0.2 : 1e9, 'navy']])); b.sfx('pop', t, 0.35, X > 900 ? 0.3 : -0.3); b.sfx('tick', r, 0.4, X > 900 ? 0.3 : -0.3); });
    };
    side(120, 'for 循环', 'for <span class="bd-v">i</span> = 1, 3 do<br>  返回 <span class="bd-v">i</span> 的函数', c1 + 0.2, f0, an, ['1', '2', '3'], w0); side(980, 'while 循环', 'while <span class="bd-v">j</span> &lt; 3 do<br>  返回 <span class="bd-v">j</span> 的函数', w0, w1, bn, ['3', '3', '3'], 1e9);
    b.tick((t) => { const on = t >= qq; b.el.querySelectorAll('.bd-v').forEach((e) => { const c = on ? '#000080' : 'transparent', k = on ? '#FFFFFF' : 'inherit'; if (e.style.backgroundColor !== c) { e.style.backgroundColor = c; e.style.color = k; e.style.padding = '0 10px'; } }); });
    b.sfx('blip', qq, 0.45); b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', w0, 0.25, 0.3);
  }

  // ── ③ 每求值一次，诞生一个实例（u11–u15）──
  {
    const c1 = y(11) - 0.35, c2 = y(16) - 0.35, b = mk(c1, c2, [[y(11), 'c10_closure.lua'], [y(13), 'lobject.h']]), ev = y(11, '求值') - 0.3, one = y(12) + 0.1, nm = y(13, '闭包') - 0.2, lk = y(14, '外层') - 0.3, gone = y(15) + 0.2;
    b.box(120, 180, 1680, 150, 'function() return i end', { style: 'ink', size: 92, mono: true }).show(c1 + 0.2); b.text(120, 344, '一个表达式', { size: 48, color: DIM, w: 1680 }).show(ev, one - 0.1);
    [0, 1, 2].forEach((i) => { const X = 120 + i * 568, t = one + 0.1 + i * 0.55; b.line(`M${X + 272},340 L${X + 272},416`, { w: 10, color: 'red', top: true }).show(t - 0.05, Infinity, 0.2); b.box(X, 432, 544, 180, '实例 ' + (i + 1), { style: 'navy', size: 80 }).show(t, Infinity, { dy: -40 }).paint([[0, 'navy'], [t + 0.5, 'lav'], [nm, 'navy']]).say([[0, '实例 ' + (i + 1)], [nm, '闭包 ' + (i + 1)]]); b.sfx('pop', t, 0.4, -0.3 + i * 0.3);
      b.line(`M${X + 272},620 L${X + 272},736`, { w: 9, top: true }).show(lk + i * 0.12, Infinity, 0.3); b.box(X, 752, 544, 170, 'i = ' + (i + 1), { style: 'white', size: 90, mono: true, bw: 5 }).show(lk + 0.15 + i * 0.12, Infinity, { dy: 30 }); });
    b.box(100, 700, 1720, 240, '', { style: { fill: '#FFFFFF', stroke: '#8A8A9A', color: '#5A5A5A' }, dash: true, bw: 5 }).show(lk + 0.4, gone + 0.3); b.text(120, 704, '外层作用域', { size: 40, color: DIM }).show(lk + 0.4, gone + 0.3); b.sfx('chime', nm, 0.4); b.sfx('blip', lk, 0.35); b.sfx('thud', gone + 0.2, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ i 和 j 住在栈上，栈很快会被占去（u16–u20）──
  {
    const c1 = y(16) - 0.35, c2 = y(21) - 0.35, b = mk(c1, c2, [[y(16), ''], [y(19), 'lobject.h']]), ed = y(17) + 0.1, ov = y(18, '占去') - 0.6, ins = y(19, '指令') - 0.3, up = y(20, '外层变量') - 0.3;
    b.text(120, 172, '外层函数的栈', { size: 48 }).show(c1 + 0.2); [['5 号', 'i = 3', 1], ['4 号', 'j = 3', 1], ['3 号', '', 0], ['2 号', 'fs', 0], ['1 号', 'add3', 0], ['0 号', 'twice', 0]].forEach(([n, x, on], i) => { const Y = 240 + i * 117; b.text(120, Y + 28, n, { size: 42 }).show(c1 + 0.2); b.box(250, Y, 590, 108, x, { style: 'white', size: 56, mono: true }).show(c1 + 0.25 + i * 0.04).paint([[0, on ? 'navy' : 'white'], [ed, 'plain'], [ov + (5 - i) * 0.12, 'ink']]).say([[0, x], [ov + (5 - i) * 0.12 + 0.1, '别的调用']]); b.sfx('tick', ov + (5 - i) * 0.12, 0.3, -0.3); });
    b.box(960, 240, 840, 110, '闭包', { style: 'navy', size: 70 }).show(y(19), Infinity, { dx: 40 }); b.box(960, 350, 840, 210, '指令', { style: 'white', size: 90, bw: 5 }).show(ins, Infinity, { dx: 40 }).paint([[0, 'lav']]); b.box(960, 560, 840, 210, '用到的外层变量', { style: 'white', size: 80, bw: 5 }).show(y(19) + 0.3).say([[0, '？'], [up, '用到的外层变量']]).paint([[0, 'white'], [up, 'navy']]);
    b.src([[y(19) + 0.4, [[709, 'struct Proto *p;'], [710, 'UpVal *upvals[1];  /* list of upvalues */']], [[0, ins, up], [1, up, c2]]]], { x: 960, y: 820, w: 840, size: 27 }); b.text(960, 420, '循环一结束，这几格就空出来', { size: 56, w: 840 }).show(ed + 0.2, ov - 0.1); b.text(960, 420, '已被盖掉', { size: 56, w: 840 }).show(ov + 0.2, y(19) - 0.2);
    b.sfx('blip', ed, 0.35, -0.3); b.sfx('blip', ins, 0.35, 0.3); b.sfx('chime', up, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ 编译时记下来源（u21–u26）──
  {
    const c1 = y(21) - 0.35, c2 = y(27) - 0.35, b = mk(c1, c2, [[y(21), 'c10_closure.lua'], [y(22), 'lparser.c'], [y(26), 'lvm.c']]), nm = y(21, '上值') - 0.2, no = y(22, '找不到') - 0.1, ot = y(23) + 0.1, fd = y(24) + 0.05, rec = y(24, '记下') - 0.2, z = y(25) + 0.1, run = y(26) + 0.1;
    b.text(120, 172, '一个函数用到的外层局部变量', { size: 54 }).show(c1 + 0.3, y(22) - 0.1); b.text(900, 164, '上值', { size: 72 }).show(nm, y(22) - 0.1);
    b.src([[y(22) + 0.05, [[489, 'if (idx < 0) {  /* not found? */'], [491, '    singlevaraux(fs->prev, n, var, 0);  /* try upper levels */'], [493, '    idx  = newupvalue(fs, n, var);  /* will be a new upvalue */']], [[0, no, ot], [1, ot, rec], [2, rec, run - 0.1]]], [run, [[848, 'for (i = 0; i < nup; i++) {  /* fill in its upvalues */'], [849, '  if (uv[i].instack)  /* upvalue refers to local variable? */'], [850, '    ncl->upvals[i] = luaF_findupval(L, base + uv[i].idx);']], [[0, run + 0.1, y(26, '真正') - 0.2], [2, y(26, '真正') - 0.2, c2]]]], { x: 120, y: 172, w: 1680, size: 36 });
    b.box(120, 370, 1680, 576, '', { style: 'white', bw: 5 }).show(c1 + 0.2).paint([[0, 'white'], [ot, 'lav']]); b.text(150, 386, '外层函数', { size: 52 }).show(c1 + 0.2); [['fs', '2 号'], ['i', '5 号']].forEach(([x, r], i) => b.box(560 + i * 616, 390, 596, 110, `${x}　　${r}`, { style: 'white', size: 56, mono: true }).show(c1 + 0.3).paint(i ? [[0, 'white'], [fd, 'navy']] : [[0, 'white']]));
    b.box(200, 560, 1520, 356, '', { style: 'white', bw: 5 }).show(c1 + 0.3).paint([[0, 'lav'], [ot, 'white']]); b.text(230, 580, '当前函数', { size: 52 }).show(c1 + 0.35); b.text(200, 700, 'return i', { size: 130, mono: true, w: 1520 }).show(c1 + 0.35, rec - 0.1); b.text(980, 580, '局部：没有', { size: 50, color: '#CC0000' }).show(no, ot - 0.05);
    b.line('M1190,720 C1290,640 1420,610 1450,512', { color: 'red', w: 10, top: true }).show(ot + 0.1, z - 0.1, 0.4);
    b.box(230, 680, 480, 200, '0 号上值', { style: 'navy', size: 72 }).show(rec, Infinity, { dy: 40 }); b.box(740, 680, 940, 200, '来自外层的 5 号寄存器', { style: 'navy', size: 64 }).show(z, Infinity, { dx: 40 }).paint([[0, 'navy'], [run, 'lav']]);
    b.line('M1480,672 L1480,512', { color: 'red', w: 11, top: true }).show(y(26, '真正') - 0.1, Infinity, 0.35); b.text(980, 580, '运行到 CLOSURE', { size: 54 }).show(run + 0.2);
    b.sfx('chime', nm, 0.4, -0.2); b.sfx('thud', no, 0.35); b.sfx('drive', ot, 0.35); b.sfx('blip', fd, 0.4, 0.3); b.sfx('pop', rec, 0.4, -0.3); b.sfx('drive', y(26, '真正') - 0.1, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑥ 开放上值的链表（u27–u33）──
  {
    const c1 = y(27) - 0.35, c2 = y(34) - 0.35, b = mk(c1, c2, [[y(27), 'lstate.h'], [y(29), 'lfunc.c']]), ls = y(27, '链表') - 0.3, ct = y(28, '捉住') - 0.3, nm = y(30, '开放') - 0.2, re = y(31) + 0.2, nw = y(32, '新造') - 0.2, pt = y(33) + 0.1;
    b.src([[c1 + 0.15, [[294, 'UpVal *openupval;  /* list of open upvalues in this stack */']], [[0, ls, y(29) - 0.1]]], [y(29), [[91, 'while ((p = *pp) != NULL && uplevel(p) >= level) {  /* search for it */'], [94, '    return p;  /* return it */'], [98, 'return newupval(L, level, pp);']], [[0, y(29) + 0.2, re], [1, re, nw], [2, nw, c2]]]], { x: 120, y: 172, w: 1680, size: 34 });
    b.box(120, 344, 420, 142, 'lua_State', { style: 'ink', size: 60, mono: true }).show(c1 + 0.25); b.line('M548,392 L642,392', { w: 10, top: true, color: 'red' }).show(ls, Infinity, 0.3); b.box(656, 344, 420, 142, 'UpVal', { style: 'white', size: 64, mono: true, bw: 5 }).show(ls + 0.2, Infinity, { dx: -30 }).paint([[0, 'white'], [ct, 'navy'], [re - 0.2, 'white'], [re + 0.5, 'navy'], [nw, 'white']]);
    b.text(746, 504, '开放上值', { size: 54, w: 330 }).show(nm);
    [['5 号', 'i', 0], ['4 号', 'j', 1], ['3 号', 'gs', 0], ['2 号', 'fs', 0]].forEach(([n, x, on], i) => { const Y = 360 + i * 148; b.box(1300, Y, 500, 136, n + '　' + x, { style: 'white', size: 62, mono: true }).show(c1 + 0.3 + i * 0.05).paint(on ? [[0, 'white'], [ct, 'navy']] : i ? [[0, 'white']] : [[0, 'white'], [pt, 'navy']]); });
    b.line('M1084,435 C1190,435 1180,576 1286,576', { w: 10, top: true }).show(ct, Infinity, 0.4);
    ['闭包 1', '闭包 2'].forEach((x, i) => { b.box(120 + i * 270, 760, 256, 180, x, { style: 'lav', size: 56 }).show(i ? re : ct - 0.2, Infinity, { dy: 40 }).paint([[0, i ? 'navy' : 'lav'], [nw, 'lav']]); }); b.line('M248,752 C248,572 470,466 642,466', { w: 9, top: true }).show(ct, Infinity, 0.4); b.line('M518,752 C518,630 695,620 704,498', { w: 9, top: true, color: 'red' }).show(re + 0.2, Infinity, 0.4); b.text(120, 640, '复用', { size: 50, w: 120 }).show(re + 0.4, nw - 0.1);
    b.box(690, 760, 386, 180, '新的 UpVal', { style: 'navy', size: 56 }).show(nw, Infinity, { dy: 40 }); b.line('M1084,850 C1230,850 1130,428 1286,428', { w: 11, top: true, color: 'red' }).show(pt, Infinity, 0.6);
    b.sfx('drive', ls, 0.35); b.sfx('blip', ct, 0.4, 0.3); b.sfx('chime', nm, 0.4); b.sfx('drive', re + 0.2, 0.35, -0.3); b.sfx('pop', nw, 0.4); b.sfx('drive', pt, 0.35, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑦ 关闭一个上值（u34–u37）──
  {
    const c1 = y(34) - 0.35, c2 = y(38) - 0.35, b = mk(c1, c2, [[y(34), 'lfunc.c']]), cl = y(34, '关闭') - 0.2, cp = y(35, '复制') - 0.3, tn = y(36, '改指') - 0.3, off = y(37) + 0.3;
    b.src([[c1 + 0.15, [[200, 'TValue *slot = &uv->u.value;  /* new position for value */'], [202, 'luaF_unlinkupval(uv);  /* remove upvalue from \'openupval\' list */'], [203, 'setobj(L, slot, uv->v.p);  /* move value to upvalue slot */'], [204, 'uv->v.p = slot;  /* now current value lives here */']], [[1, cl, cp], [2, cp, tn], [3, tn, c2]]]], { x: 120, y: 172, w: 1680, size: 36 });
    b.text(120, 410, '栈上的一格', { size: 50, w: 520 }).show(c1 + 0.2); b.box(120, 480, 520, 260, 'i = 1', { style: 'navy', size: 120, mono: true }).show(c1 + 0.25).paint([[0, 'navy'], [cp + 0.3, 'white'], [off, 'plain']]).say([[0, 'i = 1'], [off + 0.6, '别的调用']]);
    b.box(920, 420, 860, 520, '', { style: 'white', bw: 6 }).show(c1 + 0.3); b.text(950, 432, 'UpVal', { size: 60, mono: true }).show(c1 + 0.3); b.box(956, 520, 704, 180, '指针 v.p', { style: 'lav', size: 72 }).show(c1 + 0.35).paint([[0, 'lav'], [tn, 'navy']]); b.box(956, 730, 704, 180, '', { style: 'white', size: 100, mono: true, bw: 5 }).show(c1 + 0.4).paint([[0, 'white'], [cp + 0.7, 'navy'], [tn, 'lav']]);
    b.text(986, 784, '自己的值', { size: 48, color: DIM }).show(c1 + 0.4, cp + 0.5); b.box(120, 480, 520, 260, '1', { style: 'navy', size: 120, mono: true }).show(cp, cp + 0.95, { d: 0.15, out: 0.15 }).move([[cp + 0.1, { x: 956, y: 730, w: 704, h: 180 }, 0.75]]); b.text(956, 762, '1', { size: 110, mono: true, w: 704, color: '#FFFFFF' }).show(cp + 0.8, tn); b.text(956, 762, '1', { size: 110, mono: true, w: 704 }).show(tn);
    b.line('M946,610 L656,610', { w: 12, top: true }).show(c1 + 0.5, tn, 0.4); b.line('M1668,610 C1762,610 1762,820 1674,820', { w: 12, top: true, color: 'red' }).show(tn + 0.1, Infinity, 0.5); b.text(120, 790, 'v.p = &amp;u.value', { size: 54, mono: true, w: 520 }).show(off);
    b.sfx('blip', cl, 0.35); b.sfx('drive', cp + 0.1, 0.4); b.sfx('thud', cp + 0.85, 0.4, 0.3); b.sfx('drive', tn + 0.1, 0.4, 0.3); b.sfx('blip', off, 0.35, -0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑧ for：每圈一个新的 i（u38–u41）──
  const LST = (from, n) => DATA.chapters.closure.runs[1].out.filter((x) => /^\t\d+\t\[\d+\]/.test(x)).slice(from - 1, from - 1 + n).map((x) => { const p = x.split('\t').filter(Boolean); return [+p[0], `${p[2].trim().padEnd(10)}${(p[3] || '')}`]; });
  {
    const c1 = y(38) - 0.35, c2 = y(42) - 0.35, b = mk(c1, c2, [[y(38), 'luac -l']]), cl = y(39, 'CLOSE') - 0.2, ea = y(40) + 0.1, three = y(41) + 0.1;
    b.src([[c1 + 0.15, LST(16, 4), [[0, y(38) + 0.4, cl], [2, cl, c2]]]], { x: 120, y: 176, w: 760, size: 42, kind: 'luac' });
    b.text(960, 180, '栈上的 5 号', { size: 48, w: 840 }).show(c1 + 0.2); const cell = b.box(960, 246, 840, 170, 'i = 1', { style: 'navy', size: 100, mono: true }).show(c1 + 0.25), R = [y(38, '每一圈') - 0.1, ea + 0.5, ea + 1.4]; cell.say([[0, 'i = 1'], [R[1] + 0.5, 'i = 2'], [R[2] + 0.5, 'i = 3']]).paint([[0, 'navy'], [R[1], 'white'], [R[1] + 0.5, 'navy'], [R[2], 'white'], [R[2] + 0.5, 'navy'], [three, 'white']]);
    const T3 = [ea + 0.1, ea + 1.1, three - 0.2]; [0, 1, 2].forEach((i) => { const X = 120 + i * 568, t = T3[i]; b.text(X, 470, `第 ${i + 1} 圈`, { size: 48, w: 544 }).show(c1 + 0.3 + i * 0.08); b.box(X, 540, 544, 170, '闭包 ' + (i + 1), { style: 'lav', size: 76 }).show(t - 0.25, Infinity, { dy: 30 }).paint(fin([[0, 'lav'], [three + 0.4 + i * 0.45, 'navy'], [i < 2 ? three + 0.4 + (i + 1) * 0.45 : 1e9, 'lav']])); b.line(`M${X + 272},716 L${X + 272},752`, { w: 10, top: true }).show(t, Infinity, 0.15); b.box(X, 768, 544, 172, `${i + 1}`, { style: 'white', size: 120, mono: true, bw: 5 }).show(t + 0.1, Infinity, { dy: -40 }).paint([[0, 'navy'], [t + 0.7, 'white']]); b.sfx('thud', t + 0.1, 0.4, -0.3 + i * 0.3); });
    b.sfx('blip', cl, 0.4, -0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑨ while：从头到尾一个 j（u42–u45）；⑩ 两种情形并排（u46–u47）──
  {
    const c1 = y(42) - 0.35, c2 = y(46) - 0.35, b = mk(c1, c2, [[y(42), 'luac -l']]), one = y(42, '只有') - 0.2, no = y(43) + 0.1, sm = y(44, '同一个') - 0.4, sh = y(45) + 0.1, th = y(45, '3') - 1.25;
    b.src([[c1 + 0.15, LST(33, 5), [[0, y(42) + 0.4, no], [2, no, sm], [4, sm, c2]]]], { x: 120, y: 176, w: 760, size: 38, kind: 'luac' });
    b.text(960, 180, '栈上的 4 号', { size: 48, w: 840 }).show(c1 + 0.2); b.box(960, 246, 840, 190, 'j = 1', { style: 'navy', size: 110, mono: true }).show(c1 + 0.25).say([[0, 'j = 1'], [one, 'j = 2'], [no + 0.4, 'j = 3']]).paint([[0, 'navy'], [sm, 'lav'], [th, 'navy']]);
    b.line('M1380,552 L1380,450', { w: 12, top: true, color: 'red' }).show(sm, Infinity, 0.3); b.box(960, 566, 840, 130, '同一个开放上值', { style: 'navy', size: 68 }).show(sm - 0.1, Infinity, { dy: 30 }).paint([[0, 'navy'], [th, 'lav']]);
    [0, 1, 2].forEach((i) => { const X = 120 + i * 568; b.box(X, 790, 544, 150, '闭包 ' + (i + 1), { style: 'lav', size: 76 }).show(c1 + 0.4 + i * 0.3, Infinity, { dy: 30 }).say([[0, '闭包 ' + (i + 1)], [th + i * 0.15, '闭包 ' + (i + 1) + '　答 3']]).paint([[0, 'lav'], [th + i * 0.15, 'navy']]); b.line(`M${X + 272},782 L${[1080, 1380, 1680][i]},708`, { w: 9, top: true }).show(sh + i * 0.12 - 1.2, Infinity, 0.3); });
    b.sfx('blip', no, 0.35, -0.3); b.sfx('drive', sm, 0.4, 0.3); b.sfx('chime', th, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
    const c3 = y('47b') - 0.4, d = mk(c2, c3, [[y(46), 'c10_closure.lua']]), nc = y(46, '不在') - 0.1, sr = y(47, '共用') - 0.2;
    [['for', ['i = 1', 'i = 2', 'i = 3'], 120], ['while', ['j'], 980]].forEach(([n, vs, X], k) => { d.box(X, 180, 820, 110, n, { style: 'ink', size: 70, mono: true }).show(c2 + 0.2 + k * 0.1); [0, 1, 2].forEach((i) => { const Z = X + i * 276; d.box(Z, 340, 268, 180, '闭包', { style: 'lav', size: 66 }).show(c2 + 0.25 + i * 0.05); d.line(`M${Z + 134},530 L${k ? X + 200 + i * 210 : Z + 134},676`, { w: 10, top: true, color: 'red' }).show(nc + i * 0.12, Infinity, 0.35); }); vs.forEach((v, i) => d.box(k ? X : X + i * 276, 690, k ? 820 : 268, 250, v, { style: 'white', size: k ? 130 : 66, mono: true, bw: 5 }).show(c2 + 0.35 + i * 0.05).paint(k ? [[0, 'white'], [sr, 'navy']] : [[0, 'white']])); });
    d.sfx('drive', nc, 0.35); d.sfx('chime', sr, 0.4, 0.3); d.sfx('whoosh', c2 + 0.1, 0.3);
  }

  // ── ⑪ print 从哪里来（u48–u53）──
  {
    const c1 = y(48) - 0.35, c2 = y(57) - 0.35, b = mk(c1, c2, [[y(48), 'lparser.c'], [y(52), 'lapi.c']]), n1 = y(49, '找不到') - 0.9, n2 = y(49, '找不到') - 0.1, rw = y(50, '改写') - 0.1, ev = y(51) + 0.1, zr = y(51, '0 号') - 0.2, gt = y(52, '全局表') - 0.3, fl = y(53, '字段') - 0.6;
    b.box(120, 180, 820, 170, 'print', { style: 'navy', size: 110, mono: true }).show(c1 + 0.2).say([[0, 'print'], [rw, '_ENV.print']]).paint([[0, 'navy'], [ev, 'lav'], [fl, 'navy']]);
    b.box(120, 390, 1680, 550, '', { style: 'white', bw: 5 }).show(c1 + 0.3, ev - 0.15).paint([[0, 'white'], [n2, 'lav']]); b.box(200, 580, 1520, 320, '', { style: 'white', bw: 5 }).show(c1 + 0.35, ev - 0.15).paint([[0, 'white'], [n1, 'lav'], [n2, 'white']]);
    [['外层函数', 150, 420, n2], ['当前函数', 230, 610, n1]].forEach(([x, X, Y, t], i) => { b.text(X, Y, x, { size: 70 }).show(c1 + 0.4, ev - 0.15); b.text(1000, Y, '没有 print', { size: 70, color: '#CC0000' }).show(t, ev - 0.15); b.sfx('tick', t, 0.4, i * 0.2); });
    b.box(120, 520, 480, 400, '主函数', { style: 'white', size: 84, bw: 6 }).show(ev); b.line('M612,720 L700,720', { w: 11, top: true, color: 'red' }).show(zr, Infinity, 0.25); b.box(716, 600, 420, 240, '_ENV', { style: 'navy', size: 100, mono: true }).show(ev + 0.3, Infinity, { dx: -30 }).paint([[0, 'navy'], [gt, 'lav']]); b.text(716, 530, '0 号上值', { size: 50, w: 420 }).show(zr);
    b.line('M1148,720 L1236,720', { w: 11, top: true, color: 'red' }).show(gt, Infinity, 0.25); b.box(1252, 460, 548, 480, '', { style: 'white', bw: 6 }).show(gt + 0.1, Infinity, { dx: 40 }); b.box(1252, 460, 548, 100, '全局表', { style: 'ink', size: 60 }).show(gt + 0.1, Infinity, { dx: 40 }); ['print', 'pairs', 'string'].forEach((x, i) => b.box(1282, 584 + i * 116, 488, 104, x, { style: 'white', size: 54, mono: true }).show(gt + 0.3 + i * 0.08).paint(i ? [[0, 'white']] : [[0, 'white'], [fl, 'navy']]));
    b.sfx('chime', rw, 0.4, -0.3); b.sfx('blip', zr, 0.35); b.sfx('thud', gt + 0.1, 0.4, 0.3); b.sfx('blip', fl, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑫ global 声明（u57–u61）──
  {
    const c1 = y(57) - 0.35, b = mk(c1, end, [[y(57), 'lparser.c']]), gd = y(57, '守在') - 0.2, dc = y(58) + 0.1, sc = y(59, '声明') - 0.3, no = y(60) + 0.1, er = y(60, '报错') - 0.3, old = y(61) + 0.2;
    b.src([[c1 + 0.15, [[524, 'if (var->k == VGLOBAL) {  /* global name? */'], [527, '  if (info == -2)'], [528, '    luaK_semerror(ls, "variable \'%s\' not declared", getstr(varname));'], [529, '  buildglobal(ls, varname, var);']], [[0, gd, dc], [1, no, er], [2, er, old], [3, old, end]]]], { x: 120, y: 172, w: 1680, size: 36 });
    b.box(120, 420, 420, 520, '', { style: 'white', bw: 5 }).show(c1 + 0.2); b.text(120, 436, '源码里的名字', { size: 46, w: 420 }).show(c1 + 0.2); b.box(750, 420, 420, 520, '声明过吗？', { style: 'navy', size: 72 }).show(gd, Infinity, { dy: -40 }).paint([[0, 'navy'], [old, 'lav']]); b.box(1380, 420, 420, 520, '', { style: 'white', bw: 5 }).show(c1 + 0.3); b.text(1380, 436, '_ENV 的字段', { size: 46, w: 420 }).show(c1 + 0.3); b.text(750, 830, 'global x', { size: 60, mono: true, w: 420, color: '#FFFFFF' }).show(dc, old - 0.1);
    [['x', 530, dc + 0.5, 0], ['y', 730, no, 1]].forEach(([x, Y, t, bad]) => { b.box(160, Y, 340, 170, x, { style: 'white', size: 100, mono: true }).show(c1 + 0.35, old - 0.1).paint([[0, 'white'], [t, 'navy'], [t + 1.6, 'lav']]); b.line(`M508,${Y + 85} L738,${Y + 85}`, { w: 11, top: true, color: 'red' }).show(t, old - 0.1, 0.4); if (!bad) { b.line(`M1178,${Y + 85} L1368,${Y + 85}`, { w: 11, top: true, color: 'red' }).show(t + 0.5, old - 0.1, 0.3); b.box(1410, Y, 360, 170, '_ENV.x', { style: 'lav', size: 72, mono: true }).show(t + 0.8, old - 0.1, { dx: -30 }); } else b.box(1190, Y + 10, 610, 150, "variable 'y' <br>not declared", { style: 'ink', size: 50, mono: true }).show(er, old - 0.1, { dy: 30 }); });
    b.box(160, 610, 340, 170, '名字', { style: 'white', size: 80 }).show(old); b.line('M508,695 L738,695', { w: 11, top: true, color: 'red' }).show(old + 0.3, Infinity, 0.3); b.line('M1178,695 L1368,695', { w: 11, top: true, color: 'red' }).show(old + 0.6, Infinity, 0.3); b.box(1410, 610, 360, 170, '_ENV.名字', { style: 'navy', size: 60, mono: true }).show(old + 0.9, Infinity, { dx: -30 }); b.text(750, 850, '一个声明也没有', { size: 50, w: 420 }).show(old + 0.1);
    void sc; b.sfx('thud', gd, 0.4); b.sfx('drive', dc + 0.5, 0.35, -0.2); b.sfx('drive', no, 0.35, -0.2); b.sfx('thud', er, 0.5, 0.3); b.sfx('drive', old + 0.3, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
}
