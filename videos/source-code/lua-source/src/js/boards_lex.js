// 第 4 章的整屏画面：三行源码的去留、第一个字节、从字符到记号、记号的两部分、switch、保留字的编号、global。
function boardsLex() {
  const y = (n, w) => (w ? T('x' + n, w) : T('x' + n)), end = L.scenes.find((x) => x.id === 'lex').end;
  const mk = (a, z, files) => board('lex', { from: a, to: z, back: z >= end - 0.1 ? Infinity : z + 0.35, hold: z >= end - 0.1, files });
  const RW = ['and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for', 'function', 'global', 'goto', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat', 'return', 'then', 'true', 'until', 'while'];

  // ── ① 三行，去留各不相同（x1–x6）──
  {
    const c1 = y(1) - 0.3, c2 = y(7) - 0.35, b = mk(c1, c2, [[y(1), 'c05_lex.lua']]), a1 = y(1) + 0.1, no = y(2, '拒绝') - 0.1, msg = y(3) + 0.1, a2 = y(4) + 0.05, ok2 = y(4, '打印') - 0.2, a3 = y(5) + 0.1, ok3 = y(5, '照样') - 0.1, q = y(6) + 0.1;
    const Y = (i) => 176 + i * 260, H = 236;
    [1, 2].forEach((i) => { b.box(120, Y(i), 1000, H, ['', 'local global = 5', 'local a = 1--[[ 注释 ]]+2'][i], { style: 'plain', size: i === 2 ? 60 : 78, mono: true }).show(c1 + 0.3 + i * 0.15, [0, a2, a3][i] + 0.2); b.box(1150, Y(i), 650, H, '?', { style: 'plain', size: 110 }).show(c1 + 0.4 + i * 0.15, [0, ok2, ok3][i] + 0.2); }); b.box(1150, Y(0), 650, H, '?', { style: 'plain', size: 110 }).show(c1 + 0.4, no + 0.2);
    [['local while = 1', a1, a2], ['local global = 5', a2, a3], ['local a = 1--[[ 注释 ]]+2', a3, q]].forEach(([x, a, z], i) => { b.box(120, Y(i), 1000, H, x, { style: 'white', size: i === 2 ? 60 : 78, mono: true, bw: 5 }).show(a, Infinity, { dx: -40 }).paint([[0, 'navy'], [z, 'white'], [q, 'lav']]); b.sfx('blip', a, 0.35, -0.3); });
    b.text(144, Y(0) + 16, 'load', { size: 42, mono: true, color: '#FFFFFF' }).show(a1 + 0.3, a2);
    b.box(1150, Y(0), 650, H, '拒绝', { style: 'ink', size: 90 }).show(no, Infinity, { dx: 40 }).say([[0, '拒绝'], [msg, '<name> expected<br>near \'while\''.replace('<name>', '&lt;name&gt;')]]).move([[msg - 0.05, { fs: 52 }, 0.05]]);
    b.box(1150, Y(1), 650, H, '5', { style: 'navy', size: 130, mono: true }).show(ok2, Infinity, { dx: 40 }).paint([[0, 'navy'], [a3, 'lav'], [q, 'navy']]); b.box(1150, Y(2), 650, H, '3', { style: 'navy', size: 130, mono: true }).show(ok3, Infinity, { dx: 40 });
    b.sfx('thud', no, 0.45, 0.3); b.sfx('chime', ok2, 0.35, 0.3); b.sfx('chime', ok3, 0.35, 0.3);
  }

  // ── ② 第一个字节（x7–x10）──
  {
    const c1 = y(7) - 0.35, c2 = y(11) - 0.35, b = mk(c1, c2, [[y(7), 'ldo.c'], [y(9), 'lundump.c'], [y(10), 'lparser.c']]), rd = y(7, '第') - 0.1, bn = y(8) + 0.05, un = y(9) + 0.05, tx = y(10) + 0.05, ps = y(10, '源码') - 0.1;
    b.src([[c1 + 0.15, [[1139, 'c = zgetc(p->z);  /* read first character */'], [1140, 'if (c == LUA_SIGNATURE[0]) {'], [1146, '  cl = luaU_undump(L, p->z, anchor, p->name, fixed);'], [1150, '  cl = luaY_parser(L, p->z, anchor, &p->buff, &p->dyd, p->name, c);']], [[0, rd, bn], [1, bn, un], [2, un, tx], [3, tx + 0.4, c2]]]], { x: 120, y: 172, w: 1680, size: 34 });
    b.box(120, 420, 420, 500, '?', { style: 'white', size: 200, mono: true, bw: 6 }).show(c1 + 0.3).paint([[0, 'white'], [rd, 'navy'], [tx + 0.3, 'navy']]).say([[0, '?'], [bn + 0.2, '<span style="font-size:110px">0x1B</span>'], [tx, 'l']]); b.text(120, 436, '第一个字节', { size: 44, w: 420, color: '#FFFFFF' }).show(rd + 0.2);
    [[420, '0x1B：预先编译好的二进制块', 'lundump', bn + 0.4, un, tx], [686, '别的：源码文本', 'lparser', tx + 0.3, ps + 0.4, 1e9]].forEach(([Y, t, f, a, a2, off], i) => {
      b.line(`M548,${Y + 117} L672,${Y + 117}`, { color: 'red', w: 10, top: true }).show(a, off > 1e8 ? Infinity : off, 0.3); b.box(688, Y, 1112, 234, '', { style: 'plain', bw: 4 }).show(c1 + 0.4 + i * 0.1).paint([[0, 'plain'], [a + 0.2, 'navy'], [off, 'plain']].filter((p) => p[0] < 1e8));
      const q = [b.text(688, Y + 34, t, { size: 60, w: 1112 }).show(a + 0.15), b.text(688, Y + 124, '交给 ' + f, { size: 52, w: 1112 }).show(a2)]; b.tick((t2) => { const c = t2 >= a + 0.3 && t2 < off + 0.12 ? '#FFFFFF' : '#5A5A5A'; q.forEach((o) => { if (o.e.style.color !== c) o.e.style.color = c; }); });
    });
    b.sfx('blip', rd, 0.4, -0.3); b.sfx('drive', bn + 0.4, 0.35); b.sfx('drive', tx + 0.3, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ③ 一串字符，切成记号（x11–x17）──
  const STR = 'local while = 1', CW = 112, CX = (i) => 120 + i * CW, SP = [[0, 5, 'local'], [6, 11, 'while'], [12, 13, '='], [14, 15, '1']];
  {
    const c1 = y(11) - 0.35, c2 = y(18) - 0.35, b = mk(c1, c2, [[y(11), 'lzio.c'], [y(14), 'llex.c']]);
    const rd = ['l', 'o', 'c', 'a', 'l', '空格', 'w'].map((w, i) => (i === 4 ? y(12, 'a') + 0.55 : y(12, w) - 0.08)), un = y(13) + 0.1, big = y(14) + 0.1, slot = [y(15, 'local') - 0.3, y(15, '名字') - 0.3, y(15, '等号') - 0.3, y(15, '数字') - 0.3], cut = y(16) + 0.2, nm = y(16, '词法分析') - 0.15, tk = y(17, '记号') - 0.15;
    const at = (i) => (i < 7 ? rd[i] : rd[6] + 0.35 + (i - 7) * 0.13);
    STR.split('').forEach((c, i) => { const g = SP.findIndex(([p, q]) => i >= p && i < q), z = cut + Math.max(0, g) * 0.35; b.box(CX(i), 190, CW - 6, 150, c === ' ' ? '' : c, { style: 'white', size: 72, mono: true, bw: 4 }).show(c1 + 0.2 + i * 0.03, Infinity, { dy: 24 }).paint([[0, 'white'], [at(i), 'navy'], [at(i) + 0.3, 'lav'], [un, 'white'], [z, g < 0 ? 'plain' : 'navy'], [z + 0.6, g < 0 ? 'plain' : 'lav']]); if (i < 8) b.sfx('tick', at(i), 0.35, -0.4 + i * 0.05); });
    b.text(120, 370, '一串字符', { size: 52, w: 1680, color: DIM }).show(c1 + 0.5, big);
    b.text(120, 470, 'l、o、c、a、l 是什么，还不知道', { size: 64, w: 1680 }).show(un, big - 0.05);
    // 语法要的是更大的单位；切出来的记号落进这一排
    b.text(120, 730, '语法分析要的', { size: 48 }).show(big, y(17) - 0.4); ['关键字 local', '一个名字', '一个等号', '一个数字'].forEach((x, i) => { b.box(120 + i * 422, 800, 408, 140, x, { style: 'lav', size: 52 }).show(slot[i], Infinity, { dy: 30 }).paint([[0, 'navy'], [slot[i] + 0.7, 'lav']]); b.sfx('blip', slot[i], 0.35, -0.3 + i * 0.2); });
    SP.forEach(([p, q, x], i) => { const z = cut + i * 0.35, w = (q - p) * CW - 6, X = 120 + i * 422; b.box(CX(p), 190, w, 150, x, { style: 'navy', size: 72, mono: true }).show(z, Infinity, { d: 0.12 }).move([[z + 0.1, { x: X, y: 470, w: 408, h: 200 }, 0.55]]); b.sfx('drive', z, 0.3, -0.3 + i * 0.2); });
    b.text(120, 366, '词法分析', { size: 70 }).show(nm); b.text(480, 384, '把字符切成单位', { size: 46, color: DIM }).show(nm + 0.2); b.text(120, 700, '记号', { size: 70 }).show(y(17) - 0.1); b.text(480, 712, 'token', { size: 50, mono: true, color: DIM }).show(y(17) + 0.1); b.sfx('chime', tk, 0.35); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ④ 记号的两部分（x18–x21）──
  {
    const c1 = y(18) - 0.35, c2 = y(22) - 0.35, b = mk(c1, c2, [[y(18), 'llex.h']]), k = y(19, '种类') - 0.2, s = y(19, '和') + 0.2, nn = y(20) + 0.05, pt = y(20, '指向') - 0.3, nu = y(21) + 0.05;
    b.src([[c1 + 0.15, [[56, 'typedef struct Token {'], [57, '  int token;'], [58, '  SemInfo seminfo;'], [59, '} Token;']], [[1, k, s], [2, s, nn]]]], { x: 120, y: 172, w: 780, size: 38 }); b.src([[c1 + 0.25, [[50, '  lua_Number r;'], [51, '  lua_Integer i;'], [52, '  TString *ts;'], [53, '} SemInfo;  /* semantics information */']], [[2, nn, nu], [1, nu, c2]]]], { x: 940, y: 172, w: 860, size: 30 });
    b.text(120, 420, '种类', { size: 48, w: 520 }).show(k); b.text(664, 420, '附带的内容', { size: 48, w: 520 }).show(s);
    [['TK_NAME', '指针', 'global', nn, 490, 'white'], ['TK_STRING', '指针', '"10"', nn + 0.7, 646, 'white'], ['TK_INT', '1', '', nu, 802, 'white']].forEach(([t, v, o, a, Y], i) => {
      b.box(120, Y, 520, 138, t, { style: 'white', size: 60, mono: true }).show(k + 0.1 + i * 0.1).paint([[0, 'lav'], [a, 'navy'], [i < 2 ? nu : Infinity, 'lav']]); b.box(664, Y, 520, 138, v, { style: 'white', size: 60 }).show(s + 0.1 + i * 0.1).paint([[0, 'white'], [a + 0.15, 'navy'], [i < 2 ? nu : Infinity, 'lav']]);
      if (o) { b.line(`M1192,${Y + 69} L1288,${Y + 69}`, { w: 9, top: true }).show(pt + i * 0.3, Infinity, 0.3); b.box(1304, Y, 496, 138, o, { style: 'lav', size: 60, mono: true }).show(pt + 0.2 + i * 0.3, Infinity, { dx: 40 }); } else b.text(1304, Y + 38, '数值就在里面', { size: 52, w: 496 }).show(nu + 0.4);
      b.sfx('blip', a, 0.35, -0.2);
    });
    b.text(1304, 420, '字符串对象', { size: 48, w: 496 }).show(pt + 0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑤ 看眼前的字符，决定怎样读（x22–x28）──
  {
    const c1 = y(22) - 0.35, c2 = y(31) - 0.35, b = mk(c1, c2, [[y(22), 'llex.c']]), sp = y(23) + 0.05, cm = y(24) + 0.05, lg = y(25) + 0.1, sk = y(25, '跳过') - 0.5, th = y(26, '三个') - 0.3, t1 = y(27, '1') - 0.1, tp = y(27, '加号') - 0.1, t2 = y(27, '2') - 0.1, qs = y(28, '引号') - 0.1, ds = y(28, '数字') - 0.1, ls = y(28, '字母') - 0.1, ln = y(24) - 0.3;
    b.box(120, 176, 700, 112, 'switch (ls->current)', { style: 'ink', size: 48, mono: true }).show(c1 + 0.2);
    [['空白、换行', '跳过', sp, cm - 0.2], ['--', '注释，跳过', cm, th], ['引号', '读字符串', qs, ds], ['数字', '读数值', ds, ls], ['字母', '读名字', ls, 1e9]].forEach(([x, d, a, z], i) => { const Y = 304 + i * 128; b.box(120, Y, 700, 114, '', { style: 'white', bw: 4 }).show(c1 + 0.3 + i * 0.1, Infinity, { dx: -30 }).paint([[0, 'white'], [a, 'navy'], [z, 'lav']].filter((p) => p[0] < 1e8)); const q = [b.text(150, Y + 28, x, { size: 50, mono: i === 1 }), b.text(520, Y + 28, d, { size: 50 })]; q.forEach((o) => o.show(c1 + 0.35 + i * 0.1, Infinity, { dx: -30 })); b.tick((t) => { const c = t >= a + 0.12 && t < z + 0.12 ? '#FFFFFF' : '#000080'; q.forEach((o) => { if (o.e.style.color !== c) o.e.style.color = c; }); }); b.sfx('tick', a, 0.4, -0.3); });
    // 右边：夹着注释的那一段，中间整块跳过
    const CH = ['1', '-', '-', '[', '[', '注', '释', ']', ']', '+', '2'], W = 82, X = (i) => 890 + i * W;
    b.text(890, 190, '1--[[ 注释 ]]+2', { size: 60, mono: true, w: 910 }).show(ln, qs - 0.1);
    CH.forEach((c, i) => { const cut = i > 0 && i < 9; b.box(X(i), 304, W - 6, 120, c, { style: 'white', size: 54, mono: true }).show(ln + 0.1 + i * 0.04, qs - 0.1).paint(cut ? [[0, 'white'], [i < 3 ? cm + 0.1 : i < 5 ? lg : sk + (i - 5) * 0.1, 'navy'], [sk + 0.7, 'plain']] : [[0, 'white'], [i === 0 ? t1 : i === 9 ? tp : t2, 'navy']]); });
    b.line(`M${X(0) + 38},440 L${X(0) + 38},484 L${X(9) + 38},484 L${X(9) + 38},436`, { color: 'red', w: 10, top: true }).show(sk + 0.2, qs - 0.1, 0.6); b.text(X(1), 500, '整段跳过', { size: 48, w: 8 * W }).show(sk + 0.5, qs - 0.1);
    b.text(890, 600, '切完，三个记号', { size: 52 }).show(th, qs - 0.1); [['1', t1], ['+', tp], ['2', t2]].forEach(([x, a], i) => { b.box(890 + i * 306, 690, 290, 200, x, { style: 'navy', size: 120, mono: true }).show(a, qs - 0.1, { dy: -40 }); b.sfx('blip', a, 0.4, 0.1 + i * 0.15); });
    [['"10"', '"', qs], ['16', '1', ds], ['while', 'w', ls]].forEach(([x, f, a], i) => { b.box(890, 304 + i * 214, 200, 190, f, { style: 'white', size: 100, mono: true }).show(a, Infinity, { dy: 24 }); b.line(`M1098,${399 + i * 214} L1178,${399 + i * 214}`, { w: 9, top: true }).show(a + 0.25, Infinity, 0.2); b.box(1194, 304 + i * 214, 606, 190, x, { style: 'lav', size: 100, mono: true }).show(a + 0.4, Infinity, { dx: -30 }); });
    b.sfx('drive', sk + 0.2, 0.4, 0.2); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑥ 保留字，还是名字（x31–x35）──
  {
    const c1 = y(31) - 0.35, c2 = y(36) - 0.35, b = mk(c1, c2, [[y(31), 'llex.c'], [y(35), 'lstring.c']]), rw = y(32) + 0.1, sep = y(33, '分开') - 0.4, tab = y(34) + 0.1, no = y(35) + 0.1, yes = y(35, '借用') - 0.4;
    const W6 = [['local', 0], ['counter', 1], ['function', 0], ['value', 1], ['while', 0], ['state', 1]];
    W6.forEach(([x, k], i) => { b.box(k ? 990 : 120, 300 + Math.floor(i / 2) * 200, 810, 176, x, { style: 'white', size: 72, mono: true, bw: 4 }).show(c1 + 0.2 + i * 0.1, tab - 0.1, { dy: 24 }).paint([[0, 'white'], [k ? Infinity : rw + i * 0.15, 'navy']]); });
    b.text(120, 210, '保留字', { size: 60, w: 810 }).show(sep + 0.4, tab - 0.1); b.text(990, 210, '普通的名字', { size: 60, w: 810 }).show(sep + 0.4, tab - 0.1);
    b.box(120, 380, 460, 180, 'while', { style: 'navy', size: 84, mono: true }).show(tab, Infinity, { dx: -40 }); b.text(120, 300, '每读到一个名字', { size: 44, w: 460 }).show(tab);
    b.line('M590,440 L700,320', { w: 9, top: true }).show(tab + 0.4, no, 0.3); b.box(716, 190, 1084, 260, '', { style: 'white', bw: 5 }).show(tab + 0.5, Infinity, { dx: 40 }).paint([[0, 'white'], [no + 0.3, 'plain']]); b.text(716, 206, '办法一：查一张保留字表', { size: 50, w: 1084 }).show(tab + 0.6, no + 0.2); b.text(716, 206, '办法一：查一张保留字表', { size: 50, w: 1084, color: '#5A5A5A' }).show(no + 0.3);
    RW.slice(0, 5).concat(['…']).forEach((x, i) => b.box(740 + i * 175, 310, 165, 100, x, { style: 'plain', size: 38, mono: true }).show(tab + 0.7 + i * 0.08).paint([[0, 'plain'], [i < 5 && tab + 1.2 + i * 0.4 < no ? tab + 1.2 + i * 0.4 : Infinity, 'lav'], [no, 'plain']]));
    b.line('M730,440 L1786,200', { color: 'red', w: 12, arrow: false, top: true }).show(no, Infinity, 0.4); b.box(716, 560, 1084, 260, '办法二：字符串的驻留', { style: 'navy', size: 84 }).show(yes, Infinity, { dx: 40 }); b.line('M590,500 L700,680', { w: 9, top: true }).show(yes, Infinity, 0.3);
    b.sfx('thud', no + 0.1, 0.4, 0.2); b.sfx('chime', yes, 0.4, 0.2); b.sfx('drive', sep, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }

  // ── ⑦ extra 里的编号；⑧ local 后面跟着 while（x36–x45）──
  const GX = (i) => 120 + (i % 6) * 281, GY = (i) => 360 + Math.floor(i / 6) * 148;
  {
    const c1 = y(36) - 0.35, c2 = y(44) - 0.35, b = mk(c1, c2, [[y(36), 'lobject.h'], [y(37), 'llex.c']]), ex = y(36, 'extra') - 0.4, mkr = y(37) + 0.3, num = y(38, '编号') - 0.4, zero = y(39) + 0.1, rd = y(40) + 0.1, same = y(42) + 0.1, chk = y(43) + 0.1, z0 = y(43, '0') - 0.5;
    b.box(260, 330, 900, 300, '"while"', { style: 'white', size: 130, mono: true, bw: 6 }).show(c1 + 0.25, mkr - 0.1); b.box(1160, 330, 500, 300, '?', { style: 'navy', size: 130, mono: true }).show(ex, mkr - 0.1, { dx: -60 }); b.text(260, 660, '一个字符串对象', { size: 52, w: 900 }).show(c1 + 0.4, mkr - 0.1); b.text(1160, 660, 'extra，1 个字节', { size: 52, w: 500 }).show(ex + 0.2, mkr - 0.1);
    b.src([[mkr - 0.05, [[80, 'TString *ts = luaS_new(L, luaX_tokens[i]);'], [82, 'ts->extra = cast_byte(i+1);  /* reserved word */']], [[0, mkr + 0.1, num], [1, num, zero]]], [rd, [[568, 'ts = luaS_newlstr(ls->L, luaZ_buffer(ls->buff),'], [570, 'if (isreserved(ts))   /* reserved word? */'], [571, '  return ts->extra - 1 + FIRST_RESERVED;']], [[0, rd + 0.2, chk], [1, chk, c2]]]], { x: 120, y: 172, w: 1680, size: 38 });
    RW.concat(['value']).forEach((x, i) => { const last = i === 23, a = last ? zero : mkr + 0.15 + i * 0.07, hot = i === 22; b.box(GX(i), GY(i), 270, 136, '', { style: last ? 'plain' : 'white', bw: 3 }).show(a, Infinity, { dy: 20 }).paint([[0, last ? 'plain' : 'white'], [last ? zero + 0.1 : num + i * 0.06, last ? 'white' : 'navy'], [last ? Infinity : num + i * 0.06 + 0.5, 'lav'], [hot ? same : Infinity, 'navy'], [last ? z0 : Infinity, 'navy'], [hot ? z0 : Infinity, 'lav']].filter((p) => p[0] < Infinity)); const n = b.text(GX(i), GY(i) + 12, x, { size: 42, mono: true, w: 270 }).show(a, Infinity, { dy: 20 }), v = b.text(GX(i), GY(i) + 68, last ? '0' : String(i + 1), { size: 46, mono: true, w: 270 }).show(last ? zero + 0.3 : num + i * 0.06); b.tick((t) => { const w = last ? t >= z0 + 0.12 : (t >= num + i * 0.06 + 0.12 && t < num + i * 0.06 + 0.62) || (hot && t >= same + 0.12 && t < z0 + 0.12), c = w ? '#FFFFFF' : '#000080'; [n, v].forEach((o) => { if (o.e.style.color !== c) o.e.style.color = c; }); }); });
    // 读到 while：驻留交回来的就是启动时造好的那一个
    const fly = b.box(1480, 176, 320, 110, 'while', { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#000080' }, size: 68, mono: true, bw: 7 }).show(rd + 0.5, same + 0.55, { dy: -30, out: 0.12 }); fly.move([[same - 0.1, { x: GX(22), y: GY(22), w: 270, h: 136, fs: 42 }, 0.6]]);
    b.box(GX(22) - 5, GY(22) - 5, 280, 146, '', { style: { fill: '#FFFFFF', stroke: '#FF0000', color: '#000080' }, bw: 8 }).show(same + 0.5).e.style.background = 'transparent'; b.sfx('drive', mkr, 0.3); b.sfx('blip', num, 0.35); b.sfx('drive', same - 0.1, 0.35); b.sfx('thud', same + 0.5, 0.45, 0.2); b.sfx('blip', z0, 0.35, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
  {
    const c1 = y(44) - 0.35, c2 = y(46) - 0.35, b = mk(c1, c2, [[y(44), 'lparser.c']]), w = y(44, 'while') - 0.2, nm = y(45, '名字') - 0.4, rs = y(45, '保留字') - 0.3, er = y(45, '当场') - 0.1;
    b.text(120, 176, '语法分析要的', { size: 48 }).show(c1 + 0.2); b.box(120, 246, 820, 200, '关键字 local', { style: 'lav', size: 72 }).show(c1 + 0.25); b.box(980, 246, 820, 200, '一个名字', { style: 'white', size: 72, bw: 5 }).show(c1 + 0.35).paint([[0, 'white'], [nm, 'navy']]);
    b.text(120, 490, '来的', { size: 48 }).show(c1 + 0.4); b.box(120, 560, 820, 200, 'local', { style: 'lav', size: 90, mono: true }).show(c1 + 0.45, Infinity, { dy: 40 }); b.box(980, 560, 820, 200, 'while', { style: 'navy', size: 90, mono: true }).show(w, Infinity, { dy: 40 }).move([[rs, { h: 130 }, 0.3]]); b.box(980, 690, 820, 70, '保留字，23 号', { style: 'lav', size: 44 }).show(rs + 0.15);
    b.line('M1200,456 L1580,550', { color: 'red', w: 12, arrow: false, top: true }).show(er - 0.2, Infinity, 0.2); b.line('M1580,456 L1200,550', { color: 'red', w: 12, arrow: false, top: true }).show(er, Infinity, 0.2);
    b.box(120, 800, 1680, 140, '&lt;name&gt; expected near \'while\'', { style: 'ink', size: 68, mono: true }).show(er + 0.1, Infinity, { dy: 30 }); b.sfx('blip', w, 0.4, 0.3); b.sfx('thud', er, 0.5);
  }

  // ── ⑨ global 的例外（x46–x55）──
  {
    const c1 = y(46) - 0.35, c2 = y(51) - 0.35, b = mk(c1, c2, [[y(46), 'llex.h'], [y(48), 'luaconf.h'], [y(49), 'llex.c']]), de = y(46, '声明') - 0.3, man = y(47) + 0.1, op = y(48) + 0.1, z = y(49, '改回') - 0.2, nm = y(50) + 0.1;
    b.box(120, 190, 1060, 260, 'global', { style: 'navy', size: 150, mono: true }).show(c1 + 0.2).paint([[0, 'navy'], [nm, 'white']]); b.box(1210, 190, 590, 260, '10', { style: 'lav', size: 150, mono: true }).show(c1 + 0.35).say([[0, '10'], [z + 0.15, '0']]).paint([[0, 'lav'], [z, 'navy']]); b.text(1210, 462, 'extra', { size: 48, w: 590, mono: true }).show(c1 + 0.45);
    b.text(120, 462, '5.5 新加入，声明全局变量', { size: 48, w: 1060 }).show(de, nm - 0.1); b.text(120, 462, '普通的名字', { size: 48, w: 1060 }).show(nm);
    b.box(120, 560, 820, 170, '手册：保留字', { style: 'lav', size: 68 }).show(man, Infinity, { dy: 30 }).paint([[0, 'navy'], [op, 'lav']]); b.box(980, 560, 820, 170, '发布包：兼容选项，开着', { style: 'navy', size: 62 }).show(op, Infinity, { dy: 30 }).paint([[0, 'navy'], [z, 'lav']]);
    b.src([[op + 0.3, [[191, '#if LUA_COMPAT_GLOBAL'], [193, '  ls->glbn = luaS_newliteral(L, "global");  /* get "global" string */'], [194, '  ls->glbn->extra = 0;  /* mark it as not reserved */']], [[0, op + 0.5, y(49)], [2, z, nm]]]], { x: 120, y: 780, w: 1680, size: 36 });
    b.sfx('blip', man, 0.35, -0.2); b.sfx('blip', op, 0.35, 0.2); b.sfx('thud', z + 0.1, 0.5, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
    const c3 = c2, b2 = mk(c3, end, [[y(51), 'lparser.c'], [y(53), 'llex.c'], [y(54), 'lparser.c']]), st = y(51, '开头') - 0.3, fo = y(51, '后面') - 0.1, dc = y(52, '声明') - 0.3, la = y(53, '往后') - 0.3, two = y(54, '多看') - 0.4, old = y(55) + 0.2;
    [['global', 'x', '1', '声明', 200, 0], ['global', '=', '5', '变量名', 560, 1]].forEach(([p, q, r, res, Y, i]) => {
      const a = i ? two : c3 + 0.2; b2.box(120, Y, 460, 220, p, { style: 'navy', size: 100, mono: true }).show(a, Infinity, { dx: -40 }).paint([[0, 'navy'], [i ? two + 1 : fo, 'lav']]); b2.box(600, Y, 330, 220, q, { style: 'white', size: 100, mono: true, bw: 5 }).show(a + 0.1, Infinity, { dx: -40 }).paint(i ? [[0, 'white'], [two + 0.4, 'navy'], [old, 'lav']] : [[0, 'white'], [fo, 'navy'], [dc, 'lav'], [la, 'navy'], [two, 'lav']]);
      b2.line(`M940,${Y + 110} L1060,${Y + 110}`, { w: 10, top: true }).show(i ? old - 0.6 : dc - 0.1, Infinity, 0.3); b2.box(1080, Y, 720, 220, res, { style: 'navy', size: 100 }).show(i ? old - 0.4 : dc, Infinity, { dx: -40 }).paint(i ? [[0, 'navy']] : [[0, 'navy'], [la, 'lav']]); b2.sfx('blip', i ? old - 0.4 : dc, 0.4, 0.3); void r;
    });
    b2.src([[c3 + 0.35, [[2121, 'if (ls->t.seminfo.ts == ls->glbn) {  /* current = "global"? */'], [2122, '  int lk = luaX_lookahead(ls);'], [2123, '  if (lk == \'<\' || lk == TK_NAME || lk == \'*\' || lk == TK_FUNCTION) {'], [2126, '    globalstatfunc(ls, line);']], [[0, st, fo], [2, fo, dc], [3, dc, la], [1, la, two - 0.1]]]], { x: 120, y: 600, w: 1680, size: 36, until: two - 0.05 });
    b2.text(120, 436, '语句的开头', { size: 46, w: 460 }).show(st); b2.text(600, 436, '往后多看一个', { size: 46, w: 330 }).show(la); b2.line('M350,192 C400,140 700,140 756,190', { color: 'red', w: 9, top: true }).show(la, Infinity, 0.45); b2.line('M350,552 C400,500 700,500 756,550', { color: 'red', w: 9, top: true }).show(two + 0.3, Infinity, 0.45);
    b2.box(120, 830, 1680, 110, 'global = 5　　合法', { style: 'lav', size: 60 }).show(old + 0.3, Infinity, { dy: 30 }); b2.sfx('drive', la, 0.35); b2.sfx('whoosh', c3 + 0.1, 0.3);
  }
}
