// 第 8 章的整屏画面：三种递归、一次 CALL、两类函数、调用帧、同一格两个编号、换帧、两块栈、尾调用。
function boardsCall() {
  const y = (n, w) => (w ? T('k' + n, w) : T('k' + n)), end = L.scenes.find((x) => x.id === 'call').end;
  const mk = (a, z, files) => board('call', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const num = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ' ');
  // 计数：frames [[起, 止, 从, 到]…]，由 t 直接算出
  const counter = (b, o, frames, tail = '') => b.tick((t) => { let v = frames[0][2]; for (const [a, z, p, q] of frames) if (t >= a) v = p + (q - p) * Math.pow(clamp((t - a) / (z - a)), 1.6); const s = num(v) + tail; if (o._n !== s) { o._n = s; o.v.textContent = s; } });
  const tone = (b, os, wins, base) => b.tick((t) => { const c = wins.some(([a, z]) => t >= a + 0.12 && t < z + 0.12) ? '#FFFFFF' : base || '#000080'; os.forEach((o) => { if (o.e.style.color !== c) o.e.style.color = c; }); });

  // ── ① 三种写法，三个结局（k1–k11）──
  {
    const c1 = y(1) - 0.35, c2 = y(12) - 0.35, b = mk(c1, c2, [[y(1), 'c89_call.lua']]), Y = (i) => 172 + i * 262, H = 246;
    const n1 = y(1) + 0.6, n2 = y(2) + 0.1, n3 = y(3) + 0.1, e1 = y(4, '报错') - 0.1, r2 = y(5) + 0.1, pc = y(6) + 0.1, n4 = y(7) + 0.1, e2 = y(8) + 0.1, r3 = y(9) + 0.1, n5 = y(10) + 0.1, all = y(11) + 0.1;
    const rows = [['return 1 + deep(n - 1)', c1 + 0.2, r2, 0], ['pcall(viapcall)', c1 + 0.35, r3, r2], ['return loop(n - 1)', r3 - 0.1, all, r3]];
    rows.forEach(([x, a, z, on], i) => {
      b.box(120, Y(i), 1680, H, '', { style: 'white', bw: 4, name: ['第一种写法', '第二种写法', '第三种写法'][i] }).show(a, Infinity, { dx: -40 }).paint([[0, on ? 'plain' : 'navy'], [on || c1, 'navy'], [z, 'lav']]);
      const c = b.text(150, Y(i) + 88, x, { size: 50, mono: true }).show(a, Infinity, { dx: -40 }); b.tick((t) => { const k = t >= z + 0.12 ? '#000080' : t >= (on || 0) + 0.12 ? '#FFFFFF' : '#5A5A5A'; if (c.e.style.color !== k) c.e.style.color = k; });
    });
    const val = [[n1, [[n1, y(1) + 3.2, 1, 60000], [n2, n2 + 1.4, 60000, 100000], [n3, n3 + 1.8, 100000, 499990]], r2], [n4, [[n4, n4 + 1.5, 1, 197]], r3], [n5, [[n5, n5 + 2, 1, 10000000]], all]];
    val.forEach(([a, fr, z], i) => { const o = b.text(840, Y(i) + 40, '', { size: 92, mono: true, w: 560 }).show(a), u = b.text(840, Y(i) + 172, '层', { size: 44, w: 560 }).show(a); o.e.className += ' depth-value'; o.e.dataset.row = i; counter(b, o, fr); tone(b, [o, u], [[a, z]]); });
    [['stack<br>overflow', e1, 'ink'], ['C stack<br>overflow', e2, 'ink'], ['done', n5 + 2, 'white']].forEach(([x, a, st], i) => { const o = b.box(1410, Y(i) + 26, 364, H - 52, x, { style: st, size: 52, mono: true }).show(a, Infinity, { dx: 40 }); o.e.className += ' depth-result'; b.sfx(i < 2 ? 'thud' : 'chime', a, 0.45, 0.3); });
    // pcall 替调用方去调用
    [['viapcall', 120, 'lav'], ['pcall', 700, 'ink'], ['viapcall', 1280, 'navy']].forEach(([x, X, st], i) => b.box(X, Y(2), 520, 150, x, { style: st, size: 58, mono: true }).show(pc + i * 0.5, r3 - 0.4, { dx: -30 })); [644, 1224].forEach((X, i) => b.line(`M${X},${Y(2) + 75} L${X + 46},${Y(2) + 75}`, { w: 9, top: true, color: 'red' }).show(pc + 0.4 + i * 0.5, r3 - 0.4, 0.2)); b.text(700, Y(2) + 166, '标准库里的函数', { size: 46, w: 520 }).show(pc + 0.6, r3 - 0.4);
    b.sfx('drive', n1, 0.3); b.sfx('drive', n3, 0.3); b.sfx('blip', r2, 0.35, -0.3); b.sfx('blip', r3, 0.35, -0.3); b.sfx('drive', n5, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ② 一条 CALL（k12–k15）──
  {
    const c1 = y(12) - 0.35, c2 = y(16) - 0.35, b = mk(c1, c2, [[y(12), 'lopcodes.h']]), f = y(12, '放进') - 0.1, p = y(13) + 0.1, a = y(14, '函数') - 0.3, bb = y(15) + 0.1, cc = y(15, '返回值') - 0.6;
    b.src([[c1 + 0.15, [[320, 'OP_CALL,/*	A B C	R[A], ... ,R[A+C-2] := R[A](R[A+1], ... ,R[A+B-1]) */'.replace(/\t/g, ' ')]], [[0, y(14), c2]]]], { x: 120, y: 176, w: 1680, size: 34 });
    [['0 号', 'n', c1 + 0.3], ['1 号', 'deep', f], ['2 号', 'n - 1', p]].forEach(([i, x, t], k) => { const X = 120 + k * 568; b.text(X, 270, i, { size: 48, w: 544 }).show(c1 + 0.25); b.box(X, 336, 544, 220, '', { style: 'plain' }).show(c1 + 0.25); b.box(X, 336, 544, 220, x, { style: 'white', size: 110, mono: true, bw: 5 }).show(t, Infinity, { dy: -40 }).paint([[0, k ? 'navy' : 'white'], [[1e8, p, bb][k], 'lav'], ...(k === 1 ? [[a + 0.3, 'navy'], [bb, 'lav']] : k === 2 ? [[bb + 0.1, 'navy'], [cc, 'lav']] : [])].filter((q) => q[0] < 1e8)); if (k) b.sfx('pop', t, 0.4, -0.1 + k * 0.2); });
    [['CALL', '', '', y(14)], ['1', 'A', '函数在 1 号', a], ['2', 'B', '带 1 个参数', bb], ['2', 'C', '要 1 个返回值', cc]].forEach(([v, n, x, t], i) => { const X = 120 + i * 426; b.box(X, 640, 402, 200, v, { style: i ? 'white' : 'ink', size: 110, mono: true }).show(y(14) + i * 0.08, Infinity, { dy: 40 }).paint(i ? [[0, 'white'], [t, 'navy'], [[0, bb, cc, 1e8][i], 'lav']].filter((q) => q[0] < 1e8) : [[0, 'ink']]); if (n) { [b.text(X + 20, 650, n, { size: 40, mono: true }).show(y(14) + i * 0.08)].forEach((q) => tone(b, [q], [[t, [0, bb, cc, 1e9][i]]])); b.text(X, 860, x, { size: 50, w: 402 }).show(t); b.sfx('tick', t, 0.4, -0.2 + i * 0.2); } });
    b.line('M747,632 L960,566', { color: 'red', w: 9, top: true }).show(a + 0.2, bb - 0.1, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ 被调用的是哪一类（k16–k18）──
  {
    const c1 = y(16) - 0.35, c2 = y(19) - 0.35, b = mk(c1, c2, [[y(16), 'ldo.c']]), q = y(16, '分辨') - 0.2, cf = y(17) + 0.1, go = y(17, '当场') - 0.1, rs = y(18) + 0.05;
    b.src([[c1 + 0.15, [[721, 'switch (ttypetag(s2v(func))) {'], [722, '  case LUA_VCCL:  /* C closure */'], [723, '    precallC(L, func, status, clCvalue(s2v(func))->f);'], [728, '  case LUA_VLCL: {  /* Lua function */']], [[0, q, cf], [1, cf, go], [2, go, c2]]]], { x: 120, y: 172, w: 1680, size: 36 });
    b.box(120, 420, 480, 520, 'CALL', { style: 'white', size: 110, mono: true, bw: 6 }).show(c1 + 0.2).paint([[0, 'white'], [q, 'navy'], [cf, 'lav']]); b.text(120, 830, '是哪一类？', { size: 54, w: 480, color: '#FFFFFF' }).show(q + 0.2, cf);
    b.line('M612,550 L736,550', { color: 'red', w: 10, top: true }).show(cf, Infinity, 0.3); b.line('M612,850 L736,850', { color: 'rule', w: 10, top: true }).show(q + 0.3, Infinity, 0.3);
    b.box(752, 420, 1048, 320, '', { style: 'ink' }).show(q + 0.2, Infinity, { dx: 40 }); b.text(790, 440, 'C 函数', { size: 84, color: '#FFFFFF' }).show(q + 0.2, Infinity, { dx: 40 }); b.text(1180, 462, 'print　pcall', { size: 56, mono: true, color: '#D0D0FF' }).show(cf + 0.3);
    [['当场调用', go], ['结果留在栈上', rs]].forEach(([x, t], i) => { b.box(790 + i * 494, 580, 478, 130, x, { style: 'white', size: 58 }).show(t, Infinity, { dy: 30 }); b.sfx('blip', t, 0.4, i * 0.3); });
    b.box(752, 760, 1048, 180, 'Lua 函数', { style: 'white', size: 84, bw: 5 }).show(q + 0.35, Infinity, { dx: 40 }); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ 调用帧（k19–k22）──
  {
    const c1 = y(19) - 0.35, c2 = y(23) - 0.35, b = mk(c1, c2, [[y(19), 'lstate.h']]), st = y(20, '开始') - 0.4, tp = y(20, '为止') - 0.5, pc = y(21) + 0.1, nm = y(22, '调用帧') - 0.2;
    b.src([[c1 + 0.15, [[187, 'struct CallInfo {'], [188, '  StkIdRel func;  /* function index in the stack */'], [189, '  StkIdRel top;  /* top for this function */'], [193, '      const Instruction *savedpc;']], [[1, st, tp], [2, tp, pc], [3, pc, nm], [0, nm, c2]]]], { x: 120, y: 172, w: 1680, size: 36 });
    b.box(120, 420, 760, 110, 'Lua 函数的这一次调用', { style: 'ink', size: 58 }).show(c1 + 0.2).say([[0, 'Lua 函数的这一次调用'], [nm, '调用帧　CallInfo']]).paint([[0, 'ink'], [nm, 'navy']]);
    [['func', '从哪一格开始', st, tp], ['top', '到哪一格为止', tp, pc], ['savedpc', '执行到哪条指令', pc, nm]].forEach(([k, x, t, z], i) => { const Y = 530 + i * 138; b.box(120, Y, 760, 138, '', { style: 'white', bw: 4 }).show(c1 + 0.25 + i * 0.08).paint([[0, 'white'], [t, 'navy'], [z, 'lav']]); const o = [b.text(150, Y + 40, x, { size: 54 }).show(t), b.text(630, Y + 44, k, { size: 46, mono: true }).show(t)]; tone(b, o, [[t, z]]); b.sfx('blip', t, 0.4, -0.2); });
    ['', 'deep', 'n - 1', 'deep', '', ''].forEach((x, i) => b.box(1060, 420 + (5 - i) * 87, 260, 82, x, { style: i > 0 && i < 5 ? 'white' : 'plain', size: 44, mono: true }).show(c1 + 0.3 + i * 0.05).paint([[0, i > 0 && i < 5 ? 'white' : 'plain'], [i === 1 ? st : i === 4 ? tp : 1e8, 'navy'], [i === 1 ? tp : i === 4 ? pc : 1e8, 'lav']].filter((q) => q[0] < 1e8)));
    b.line('M890,599 C960,599 960,809 1048,809', { color: 'red', w: 9, top: true }).show(st + 0.1, Infinity, 0.4); b.line('M890,737 C980,737 980,548 1048,548', { color: 'red', w: 9, top: true }).show(tp + 0.1, Infinity, 0.4);
    ['EQK', 'JMP', 'GETUPVAL', 'ADDI', 'CALL', 'ADDI'].forEach((x, i) => b.box(1440, 420 + i * 87, 360, 82, x, { style: 'plain', size: 42, mono: true }).show(c1 + 0.4 + i * 0.05).paint([[0, 'plain'], [i === 2 ? pc : 1e8, 'navy']].filter((q) => q[0] < 1e8)));
    b.line('M890,875 C1000,960 1380,960 1390,760 C1394,690 1400,635 1428,635', { color: 'red', w: 9, top: true }).show(pc + 0.1, Infinity, 0.6); b.sfx('chime', nm, 0.4, -0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ 同一格，两个编号（k23–k27）──
  {
    const c1 = y(23) - 0.35, c2 = y(28) - 0.35, b = mk(c1, c2, [[y(23), 'ldo.c']]), z = y(23, '紧挨着') - 0.3, stay = y(24, '本来') - 0.2, ar = y(25, '放好的') - 0.2, ix = y(26) + 0.15, ch = y(27) + 0.1, X = (i) => 120 + i * 338, W = 328;
    b.src([[c1 + 0.15, [[735, 'L->ci = ci = prepCallInfo(L, func, status, func + 1 + fsize);'], [736, 'ci->u.l.savedpc = p->code;  /* starting point */'], [737, 'for (; narg < nfixparams; narg++)'], [738, '  setnilvalue2s(L->top.p++);  /* complete missing arguments */']], [[0, y(23), y(24)], [2, y(24), y(25)]]]], { x: 120, y: 172, w: 1680, size: 34 });
    b.box(X(0), 410, 3 * 338 - 10, 64, '第 1 层', { style: 'lav', size: 40 }).show(c1 + 0.25); [0, 1, 2].forEach((i) => b.text(X(i), 484, i + ' 号', { size: 44, w: W }).show(c1 + 0.3));
    ['n', 'deep', 'n - 1', 'deep', 'n - 2'].forEach((x, i) => { const o = b.box(X(i), 544, W, 150, x, { style: 'white', size: 78, mono: true, bw: 5 }).show(i < 3 ? c1 + 0.3 + i * 0.08 : ix + 0.6 + (i - 3) * 0.25, Infinity, { dy: -30 }).paint(i === 1 ? [[0, 'white'], [y(23), 'navy'], [stay, 'white']] : i === 2 ? [[0, 'white'], [z, 'navy']] : [[0, 'white']]); if (i === 2) o.e.classList.add('shared-argument'); });
    b.box(X(2), 778, 3 * 338 - 10, 64, '第 2 层', { style: 'navy', size: 40 }).show(ix, Infinity, { dy: 20 }); [2, 3, 4].forEach((i) => { const o = b.text(X(i) + 84, 706, (i - 2) + ' 号', { size: 44, w: 160 }).show(ix + (i - 2) * 0.12); if (i === 2) o.e.classList.add('shared-index'); });
    b.box(X(0), 862, 780, 84, 'CallInfo　第 1 层', { style: 'lav', size: 44, mono: true }).show(ch, Infinity, { dy: 20 }); b.box(X(0) + 900, 862, 780, 84, 'CallInfo　第 2 层', { style: 'navy', size: 44, mono: true }).show(ch + 0.3, Infinity, { dy: 20 }); b.line(`M912,890 L1008,890`, { w: 8, top: true, color: 'red' }).show(ch + 0.6, Infinity, 0.25); b.line(`M1008,922 L912,922`, { w: 8, top: true, color: 'red' }).show(ch + 0.8, Infinity, 0.25);
    b.sfx('blip', z, 0.35); b.sfx('blip', ar, 0.35); b.sfx('chime', ix, 0.4, 0.2); b.sfx('drive', ch + 0.6, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑥ 一个解释循环，换来换去的帧（k28–k31）──
  {
    const c1 = y(28) - 0.35, c2 = y(32) - 0.35, b = mk(c1, c2, [[y(28), 'lvm.c']]), no = y(28, '并不') - 0.1, sw = y(29, '换成') - 0.2, lp = y(29, '循环') - 0.3, rt = y(30) + 0.1, bk = y(31) + 0.1;
    b.src([[c1 + 0.15, [[1737, 'else {  /* Lua call: run function in this same C frame */'], [1738, '  ci = newci;'], [1739, '  goto startfunc;']], [[0, no, sw], [1, sw, lp], [2, lp, rt - 0.2]]], [rt, [[1823, 'setobjs2s(L, base - 1, ra);  /* at least this result */'], [1833, 'ci = ci->previous;'], [1834, 'goto returning;  /* continue running caller in this frame */']], [[0, rt + 0.1, bk], [1, bk, c2]]]], { x: 120, y: 172, w: 1680, size: 38 });
    b.box(120, 400, 720, 546, '', { style: 'ink' }).show(c1 + 0.2); b.text(120, 420, 'luaV_execute', { size: 72, mono: true, w: 720, color: '#FFFFFF' }).show(c1 + 0.2); b.text(120, 516, '只有这一层', { size: 50, w: 720, color: '#D0D0FF' }).show(no);
    b.line('M330,860 C200,860 200,640 330,640 L630,640 C760,640 760,860 640,860', { color: 'red', w: 10, top: true }).show(lp, Infinity, 0.8); b.text(120, 716, '取下一条指令', { size: 52, w: 720, color: '#FFFFFF' }).show(c1 + 0.3);
    const FY = (i) => 400 + i * 188; [['第 1 层', 'deep(n)'], ['第 2 层', 'deep(n - 1)'], ['第 3 层', '']].forEach(([x, f], i) => { if (i > 1) return; b.box(1080, FY(i) + (i ? 90 : 0), 720, 250, '', { style: 'white', bw: 5 }).show(i ? no + 0.2 : c1 + 0.3, Infinity, { dx: 40 }).paint(i ? [[0, 'white'], [sw + 0.3, 'navy'], [bk + 0.3, 'white']] : [[0, 'navy'], [sw + 0.3, 'white'], [bk + 0.3, 'navy']]); const Y = FY(i) + (i ? 90 : 0), o = [b.text(1110, Y + 20, x, { size: 50 }), b.text(1420, Y + 24, f, { size: 48, mono: true })]; o.forEach((q) => q.show(i ? no + 0.2 : c1 + 0.3)); tone(b, o, i ? [[sw + 0.3, bk + 0.3]] : [[0, sw + 0.3], [bk + 0.3, 1e9]]); });
    b.box(850, 500, 216, 90, 'ci', { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#000080' }, size: 60, mono: true, bw: 7 }).show(c1 + 0.35).move([[sw, { y: 800 }, 0.6], [bk, { y: 500 }, 0.6]]);
    ['n', 'deep', 'n - 1'].forEach((x, i) => b.box(1110 + i * 226, 520, 212, 100, x, { style: 'white', size: 48, mono: true }).show(c1 + 0.35, i === 1 ? rt + 0.75 : Infinity)); b.box(1110, 798, 212, 100, 'n', { style: 'white', size: 48, mono: true }).show(no + 0.3); b.box(1336, 798, 212, 100, '结果', { style: 'lav', size: 48 }).show(rt - 0.1, Infinity, { d: 0.25 }).move([[rt + 0.4, { y: 520 }, 0.8]]);
    b.sfx('drive', sw, 0.4, 0.2); b.sfx('tick', lp, 0.35); b.sfx('drive', rt + 0.4, 0.35, 0.3); b.sfx('drive', bk, 0.4, 0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑦ 两块栈（k32–k38）──
  {
    const c1 = y(32) - 0.35, c2 = y(39) - 0.35, b = mk(c1, c2, [[y(32), 'c89_call.lua'], [y(34), 'ldo.c'], [y(35), 'luac -l']]), lu = y(33) + 0.1, mx = y(34, '最多') - 0.1, s1 = y(35, '1 号') - 0.3, s2 = y(36, '2 号') - 0.3, pl = y(37, '多占') - 0.1, ful = y(38) + 0.1, top = y(38, '到了头') - 0.1;
    const dep = [[c1 + 0.3, y(32) + 2.4, 1, 100000], [ful, top, 100000, 499990]], D = (t) => { let v = 1; for (const [a, z, p, q] of dep) if (t >= a) v = p + (q - p) * Math.pow(clamp((t - a) / (z - a)), 1.6); return v; };
    const bar = (Y, name, unit, lim, f, limV, a0, c) => { b.text(120, Y, name, { size: 60 }).show(c1 + 0.2); const n = b.text(480, Y - 14, '', { size: 84, mono: true }).show(c1 + 0.25); b.text(1240, Y + 20, lim, { size: 46, w: 556, align: 'right' }).show(a0); b.box(120, Y + 96, 1680, 90, '', { style: 'plain', bw: 4 }).show(c1 + 0.2); const m = b.box(120, Y + 96, 8, 90, '', { style: c, bw: 0 }).show(c1 + 0.3); b.tick((t) => { const v = f(t), s = num(v) + ' ' + unit; if (n._n !== s) { n._n = s; n.v.textContent = s; } m.e.style.width = Math.max(8, 1680 * clamp(v / limV)).toFixed(1) + 'px'; }); };
    bar(176, 'C 的栈', '层', '上限 200', () => 1, 200, c1 + 0.4, 'ink'); bar(396, 'Lua 的栈', '格', '上限 1 000 000', (t) => Math.min(1e6, D(t) * 2), 1e6, mx, 'navy');
    b.box(108, 388, 1704, 206, '', { style: 'white', bw: 8 }).show(lu, s1 - 0.1).e.style.background = 'transparent'; const d = b.text(120, 640, '', { size: 180, mono: true }).show(c1 + 0.3, s1 - 0.5); counter(b, d, dep, ' 层');
    ['n', 'deep', '参数', 'deep', '参数'].forEach((x, i) => { const a = i < 3 ? s1 - 0.2 + i * 0.06 : pl + 0.2 + (i - 3) * 0.15; b.box(120 + i * 238, 690, 228, 150, x, { style: 'white', size: 60, mono: true, bw: 4 }).show(a, Infinity, { dy: 30 }).paint(i === 1 ? [[0, 'white'], [s1, 'navy'], [s2, 'lav']] : i === 2 ? [[0, 'white'], [s2, 'navy'], [pl, 'lav']] : i > 2 ? [[0, 'navy'], [ful, 'lav']] : [[0, 'white']]); if (i < 3) b.text(120 + i * 238, 630, i + ' 号', { size: 44, w: 228 }).show(a); });
    b.text(120 + 476, 856, '新的一层从这里开始', { size: 44 }).show(s2); b.text(1330, 690, '+2 格', { size: 130 }).show(pl, ful - 0.1); const d2 = b.text(1310, 690, '', { size: 92, mono: true, w: 490 }).show(ful); counter(b, d2, dep, ''); b.text(1310, 800, '层', { size: 48, w: 490 }).show(ful, top); b.box(1310, 806, 490, 130, 'stack overflow', { style: 'ink', size: 50, mono: true }).show(top, Infinity, { dy: 30 });
    b.sfx('drive', c1 + 0.4, 0.3); b.sfx('blip', lu, 0.35); b.sfx('tick', s1, 0.35); b.sfx('tick', s2, 0.35); b.sfx('pop', pl, 0.4, 0.3); b.sfx('drive', ful, 0.35); b.sfx('thud', top, 0.5, 0.3);
  }

  // ── ⑧ 经过 pcall，每层都占一层 C 栈（k39–k43）──
  {
    const c1 = y(39) - 0.35, c2 = y(44) - 0.35, b = mk(c1, c2, [[y(39), 'lbaselib.c'], [y(40), 'ldo.c'], [y(41), 'ldo.h'], [y(42), 'ldo.c']]), on = y(40, '实实在在') - 0.3, lim = y(41, '200') - 0.4, run = y(42) + 0.2, full = y(43, 'C stack') - 0.2;
    b.box(120, 180, 800, 230, 'viapcall', { style: 'navy', size: 100, mono: true }).show(c1 + 0.2, Infinity, { dx: -40 }).paint([[0, 'navy'], [on, 'lav']]); b.line('M930,295 L990,295', { w: 10, color: 'red', top: true }).show(c1 + 0.5, Infinity, 0.25); b.box(1000, 180, 800, 230, 'pcall', { style: 'ink', size: 100, mono: true }).show(c1 + 0.3, Infinity, { dx: 40 }); b.text(1000, 342, '用 C 写的', { size: 36, w: 800, color: '#D0D0FF' }).show(c1 + 0.6);
    b.text(120, 440, 'C 的栈', { size: 60 }).show(on - 0.4); const n = b.text(420, 428, '', { size: 80, mono: true }).show(on); b.text(1400, 448, '上限 200 层', { size: 50, w: 400, align: 'right' }).show(lim);
    // 200 格：最前面 3 格是进入递归之前已有的调用
    const lay = (t) => (t < run ? (t >= on + 0.3 ? 4 : 3) : 4 + Math.floor(196 * Math.pow(clamp((t - run) / (full - run)), 1.4)));
    for (let i = 0; i < 200; i++) { const X = 120 + (i % 25) * 67.4, Y = 540 + Math.floor(i / 25) * 39, o = b.box(X, Y, 62, 34, '', { style: 'plain', bw: 2 }).show(on - 0.3); b.tick((t) => { const c = lay(t) > i ? (i < 3 ? '#8A8A9A' : '#18181F') : '#FFFFFF'; if (o.e.style.backgroundColor !== c) o.e.style.backgroundColor = c; }); }
    b.tick((t) => { const s = lay(t) + ' 层'; if (n._n !== s) { n._n = s; n.v.textContent = s; } });
    b.box(120, 860, 1680, 86, 'C stack overflow', { style: 'ink', size: 58, mono: true }).show(full, Infinity, { dy: 30 }); b.text(120, 868, '开头 3 层，是进入递归之前已有的调用', { size: 44, color: DIM }).show(run - 0.2, full - 0.1);
    b.sfx('thud', on, 0.4); b.sfx('blip', lim, 0.35, 0.3); b.sfx('drive', run, 0.4); b.sfx('thud', full, 0.5); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑨ 尾调用（k44–k48）──
  {
    const c1 = y(44) - 0.35, c2 = y(49) - 0.35, b = mk(c1, c2, [[y(44), 'c89_call.lua'], [y(47), 'lopcodes.h']]), idle = y(45, '无事可做') - 0.2, nm = y(46, '尾调用') - 0.2, same = y(47) + 0.1, run = y(48) + 0.1;
    [['return 1 + deep(n - 1)', '回来还要加 1', 'lav', c1 + 0.2], ['return loop(n - 1)', '回来无事可做', 'navy', c1 + 0.35]].forEach(([x, z, st, a], i) => { b.box(120, 180 + i * 190, 1030, 170, x, { style: st, size: 64, mono: true }).show(a, same - 0.15, { dx: -40 }); b.box(1170, 180 + i * 190, 630, 170, z, { style: 'white', size: 60 }).show(idle + (i ? 0 : 0.2), same - 0.15, { dx: 40 }); });
    b.text(120, 600, '尾调用', { size: 130 }).show(nm, same - 0.15, { dy: 30 }); b.text(560, 650, '这一帧已用不着', { size: 52, color: DIM }).show(nm + 0.1, same - 0.15);
    b.src([[same + 0.1, [[321, 'OP_TAILCALL,/*	A B C k	return R[A](R[A+1], ... ,R[A+B-1])	*/'.replace(/\t/g, '  ')]], [[0, same + 0.3, run]]]], { x: 120, y: 176, w: 1680, size: 40 });
    b.box(120, 290, 1680, 300, '', { style: 'white', bw: 8 }).show(same + 0.1); b.text(150, 306, '同一帧', { size: 56 }).show(same + 0.2); const fr = b.box(440, 380, 1040, 170, '', { style: 'navy', size: 90, mono: true }).show(same + 0.3); b.tick((t) => { const s = t < same + 1.6 ? 'loop(n)' : t < run ? 'loop(n - 1)' : 'loop(' + num(1e7 * (1 - Math.pow(clamp((t - run) / 2.2), 1.6))) + ')'; if (fr._n !== s) { fr._n = s; fr.v.textContent = s; } });
    b.text(120, 640, '走过的层数', { size: 50 }).show(run); const d = b.text(120, 700, '', { size: 180, mono: true }).show(run); counter(b, d, [[run, run + 2.2, 1, 1e7]]); b.text(1340, 640, '用掉的帧', { size: 50 }).show(run); b.text(1340, 700, '1', { size: 180, mono: true }).show(run);
    b.sfx('blip', idle, 0.35, 0.3); b.sfx('chime', nm, 0.4, -0.2); b.sfx('thud', same + 0.3, 0.35); b.sfx('drive', run, 0.4); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑩ 走到这里的一条线（k49–k52）──
  {
    const c1 = y(49) - 0.35, b = mk(c1, end, [[y(49), '']]), t2 = y(49, '记号变成') - 0.1, t3 = y(50) + 0.1, t4 = y(51, '每调用') - 0.1, fn = y(52) + 0.2;
    [['字符', c1 + 0.2], ['记号', y(49, '记号') - 0.1], ['原型和指令', t2 + 0.3], ['寄存器', t3], ['调用帧', t4]].forEach(([x, a], i, A) => { b.box(120 + i * 340, 190, 320, 300, x, { style: 'navy', size: i === 2 ? 54 : 68 }).show(a, Infinity, { dy: 40 }).paint([[0, 'navy'], [A[i + 1] ? A[i + 1][1] : fn, 'lav']]); if (i) b.line(`M${120 + i * 340 - 40},520 L${120 + i * 340 + 24},520`, { w: 9, color: 'red', top: true }).show(a, Infinity, 0.2); b.sfx('tick', a, 0.4, -0.4 + i * 0.2); });
    [['l o c a l<br>w h i l e', c1 + 0.3, 1], ['local<br>while', y(49, '记号') + 0.1, 1], ['ADD<br>MMBIN<br>RETURN1', t2 + 0.5, 1], ['n<br>deep<br>n - 1', t3 + 0.2, 1], ['第 1 层<br>第 2 层<br>第 3 层', t4 + 0.2, 0]].forEach(([x, a, m], i) => b.box(120 + i * 340, 550, 320, 390, x, { style: 'white', size: 50, mono: !!m }).show(a, fn - 0.1, { dy: 30 }).e.style.lineHeight = '1.7');
    b.box(120, 580, 1000, 360, '函数', { style: 'navy', size: 180 }).show(fn, Infinity, { dy: 50 }); b.box(1140, 580, 660, 170, '被调用', { style: 'lav', size: 76 }).show(fn + 0.5, Infinity, { dx: 40 }); b.box(1140, 770, 660, 170, '还能做什么？', { style: 'white', size: 76, bw: 5 }).show(fn + 1.1, Infinity, { dx: 40 }); b.sfx('thud', fn, 0.4); b.sfx('blip', fn + 1.1, 0.4, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
}
