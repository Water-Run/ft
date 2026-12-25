// 第 5 章 p8–p43 的整屏画面：没有语法树、递归下降、边认边写与函数原型、寄存器。
function boardsParse() {
  const p = (n, w) => (w ? T('p' + n, w) : T('p' + n)), e = (n) => Tend('p' + n);
  const LIST = DATA.chapters.parse.runs[0].listing[0].code;
  const c1 = p(8) - 0.35, c2 = p(13) - 0.35, c3 = p(20) - 0.35, c4 = p(30) - 0.35, c5 = p(45) - 0.12;

  // ── ① 别的编译器先建树，Lua 边读边写（p8–p12）──
  {
    const b = board('parse', { from: c1, to: c2, back: Infinity, files: [[p(12), 'lparser.c']] });
    const TX = 120, TW = 150, TP = 164, TY = 180, TH = 120, tok = ['a', '=', 'b', '+', 'c', '*', '2'], cx = (i) => TX + i * TP + TW / 2;
    const p10 = p(10) - 0.15, p12 = p(12) - 0.2;
    // 记号：每读到一个就亮一下。第一遍在 p8，第二遍在 p12
    const r1 = (i) => p(8) + 0.35 + i * 0.36, r2 = (i) => p12 + 0.45 + i * 0.34;
    tok.forEach((x, i) => {
      b.box(TX + i * TP, TY, TW, TH, x, { style: 'white', size: 68, mono: true }).show(c1 + 0.15 + i * 0.05)
        .paint([[0, 'white'], [r1(i), 'navy'], [r1(i) + 0.42, 'lav'], [p10, 'white'], [r2(i), 'navy'], [r2(i) + 0.36, 'lav']], 0.12);
      b.sfx('tick', r1(i), 0.18, -0.3 + i * 0.1); b.sfx('tick', r2(i), 0.2, -0.3 + i * 0.1);
    });
    // 右栏：写下的指令
    const IX = 1310, INS = ['MULK    3 2 0', 'MMBINK  2 0 8 0', 'ADD     0 1 3', 'MMBIN   1 3 6'];
    b.text(IX, 162, '写下的指令', { size: 44 }).show(c1 + 0.3);
    b.box(IX, TY + 46, 490, 440, '', { style: 'plain', bw: 2 }).show(c1 + 0.3);
    const w1 = [r1(6) + 0.2, r1(6) + 0.35, r1(6) + 0.75, r1(6) + 0.9], w2 = [p(11) + 0.8, p(11) + 0.95, p(11) + 1.6, p(11) + 1.75], w3 = [r2(6) + 0.15, r2(6) + 0.3, r2(6) + 0.6, r2(6) + 0.75];
    INS.forEach((x, i) => b.box(IX + 10, TY + 56 + i * 106, 470, 100, x, { style: 'white', bw: 0, size: 48, mono: true, align: 'left' })
      .show(w1[i], p10 - 0.1, { d: 0.25, dx: 30 }).show(w2[i], p12 - 0.05, { d: 0.25, dx: 30 }).show(w3[i], Infinity, { d: 0.25, dx: 30 })
      .paint([[0, 'lav'], [w1[i] + 0.8, 'white'], [w2[i], 'lav'], [w2[i] + 0.8, 'white'], [w3[i], 'lav'], [w3[i] + 1.2, 'white']]));
    // 语法树：每个节点正对着它的记号，层次往下长
    const NW = 144, NH = 104, lv = [1, 0, 2, 1, 3, 2, 3], NY = (i) => 378 + lv[i] * 152, edges = [[1, 0], [1, 3], [3, 2], [3, 5], [5, 4], [5, 6]];
    const ghost = p(9, '语法树') - 0.35, order = [1, 0, 3, 2, 5, 4, 6], tn = (i) => p(10, '先建') - 0.1 + order.indexOf(i) * 0.24;
    const visit = { 4: p(11) + 0.1, 6: p(11) + 0.35, 5: p(11) + 0.6, 2: p(11) + 1.05, 3: p(11) + 1.4, 0: p(11) + 1.8, 1: p(11) + 2.0 };
    const GHOST = { fill: '#FFFFFF', stroke: '#8E94B8', color: '#525674' };
    edges.forEach(([a, c]) => {
      const d = `M${cx(a)},${NY(a) + NH} L${cx(a)},${NY(a) + NH + 24} L${cx(c)},${NY(a) + NH + 24} L${cx(c)},${NY(c)}`;
      b.line(d, { w: 3.5, arrow: false, dash: true, color: '#9DA3C4' }).show(ghost, p10, 0.4);
      b.line(d, { w: 4, arrow: false }).show(tn(c) - 0.1, p12 - 0.1, 0.35);
    });
    tok.forEach((x, i) => {
      b.box(cx(i) - NW / 2, NY(i), NW, NH, x, { style: GHOST, dash: true, bw: 3, size: 54, mono: true }).show(ghost + 0.05 + lv[i] * 0.08, p10);
      b.box(cx(i) - NW / 2, NY(i), NW, NH, x, { style: 'white', size: 62, mono: true }).show(tn(i), p12 - 0.1, { dy: -20, d: 0.3 }).paint([[0, 'white'], [visit[i], 'navy'], [visit[i] + 0.5, 'lav']], 0.12);
      b.sfx('pop', tn(i), 0.2);
    });
    // 三句话，说出此刻看到的是谁的做法
    const say = (t0, t1, a, c) => { b.text(IX, 712, a, { size: 80 }).show(t0, t1, { dy: 16 }); b.text(IX, 830, c, { size: 44, color: DIM }).show(t0 + 0.15, t1, { dy: 16 }); };
    say(ghost, p10 - 0.05, '语法树', '把整段代码按层次展开');
    say(p10 + 0.1, p12 - 0.1, '许多编译器', '先建树，再沿树生成代码');
    say(p12 + 0.1, Infinity, 'Lua', '只走一遍，不建树');
    // p8：它「当场定下」的三件事，前面刚在列表里见过
    [['2 * 3', '当场算成 6'], ['c * 2', '排在加法前面'], ['和', '直接写进 a']].forEach(([x, y], i) => {
      const t = p(8, '一切') - 1.5 + i * 0.4;
      b.box(TX, 390 + i * 182, 500, 160, x, { style: 'lav', size: 76, mono: i < 2 }).show(t, ghost - 0.15, { dy: 24 });
      b.text(TX + 540, 424 + i * 182, y, { size: 68 }).show(t + 0.1, ghost - 0.15, { dy: 24 });
    });
    // p12：读头和写头连在一起走
    const head = b.box(TX, TY + TH + 18, TW, 12, '', { style: 'navy', bw: 0 }).show(r2(0) - 0.1, Infinity, { d: 0.15 }); head.move(tok.map((_, i) => [r2(i) - 0.12, { x: TX + i * TP }, 0.2]));
    b.line(`M${cx(6)},${TY + TH + 30} L${cx(6)},430 L${IX - 12},430`, { w: 9, top: true }).show(r2(6), Infinity, 0.45);
    b.text(TX, 600, '表达式一认出来，指令就落笔', { size: 84 }).show(p12 + 0.5, Infinity, { dy: 20 });
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('thud', ghost, 0.35); b.sfx('chime', r2(6) + 0.3, 0.35);
  }

  // ── ② 语法一层套一层，函数一层调一层（p13–p19）──
  {
    const b = board('parse', { from: c2, to: c3, back: Infinity, files: [[p(13), 'lparser.c']] });
    const F_ = [
      { x: 120, y: 176, w: 1680, h: 560, t: p(14, '语句') - 0.15, name: '语句', fn: 'statement', call: p(17) },
      { x: 520, y: 286, w: 1240, h: 412, t: p(14, '表达式') - 0.15, name: '表达式', fn: 'expr', call: p(18, '去读') },
      { x: 1000, y: 396, w: 720, h: 264, t: p(14, '更小') - 0.15, name: '更小的表达式', fn: 'subexpr', call: p(19) + 0.3 },
    ];
    const fnT = (i) => p(15, '每一种') - 0.2 + i * 0.55, out = (i) => p(19, '递归') - 0.5 + (2 - i) * 0.55, nest = p(16, '嵌套') - 0.1;
    const TAG = { fill: '#FFFFFF', stroke: '#18181F', color: '#18181F' }, run = [p(17, '进入') - 0.1, p(18, '调用') - 0.1, p(19) + 0.3];   // 正在执行的那个函数涂黑
    F_.forEach((f, i) => {
      b.box(f.x, f.y, f.w, f.h, '', { style: ['white', 'sheet', 'white'][i], bw: 4 }).show(f.t, Infinity, { d: 0.35 })
        .paint([[0, ['white', 'sheet', 'white'][i]], [nest + i * 0.45, 'lav'], [nest + 1.7 + i * 0.1, ['white', 'sheet', 'white'][i]], [f.call - 0.05, 'lav'], [i < 2 ? F_[i + 1].call - 0.05 : out(2), 'sheet'], [out(i), 'lav'], [out(i) + 0.6, 'white']]);
      b.text(f.x + 28, f.y + 18, f.name, { size: 44 }).show(f.t + 0.1);
      const tag = b.box(f.x + f.w - 330, f.y - 4, 330, 72, f.fn + '()', { style: TAG, size: 38, mono: true }).show(fnT(i), Infinity, { dx: 40 }).paint([[0, TAG], [run[i], 'ink'], [i < 2 ? run[i + 1] : out(2), TAG]]);
      b.sfx('thud', f.t, 0.35, -0.4 + i * 0.4); b.sfx('key', fnT(i), 0.35, -0.4 + i * 0.4); b.sfx('blip', f.call, 0.3, -0.4 + i * 0.4);
      void tag;
    });
    // 这条语句本身，字写得够大，正好落进自己那一层
    const chr = (x, s0) => b.text(x, 506, s0, { size: 104, mono: true }).show(c2 + 0.2, Infinity);
    chr(180, 'a'); chr(320, '='); chr(590, 'b'); chr(800, '+'); chr(1080, 'c'); chr(1310, '*'); chr(1540, '2');
    // 调用：一层进到下一层（控制流用红线），读完再一层层退回来
    const go = (x1, x2, y, t) => b.line(`M${x1},${y} L${x2},${y}`, { color: 'red', w: 6, top: true }).show(t, out(1) - 0.2, 0.4);
    go(150, 508, 672, p(16, '函数') - 0.1); go(556, 988, 634, p(16, '互相') - 0.05);
    const back = (x1, x2, y, t) => b.line(`M${x1},${y} L${x2},${y}`, { color: 'red', w: 6, top: true }).show(t, Infinity, 0.4);
    back(988, 556, 634, out(1) - 0.1); back(508, 150, 672, out(0) - 0.1);
    b.gloss(120, 768, 470, '递归下降', '每种语法结构一个函数，结构怎样嵌套，函数就怎样调用', p(19) + 0.1, Infinity);
    b.src([[p(16) + 0.2, [[2052, 'static void statement (LexState *ls) {'], [1407, 'static void expr (LexState *ls, expdesc *v) {'], [1377, 'static BinOpr subexpr (LexState *ls, expdesc *v, int limit) {']],
      [[0, p(17) + 0.1, run[1] - 0.05], [1, run[1] + 0.05, F_[2].call - 0.05], [2, F_[2].call + 0.05, out(2)]]]], { x: 620, y: 764, w: 1180, size: 28 });
    b.sfx('whoosh', c2 + 0.1, 0.35);
  }

  // ── ③ 认出一部分，写下几条；写好的指令装进函数原型（p20–p29）──
  {
    const b = board('parse', { from: c3, to: c4, back: Infinity, files: [[p(20), 'lcode.c'], [p(24), 'lobject.h']] });
    const LX = 120, LW = 640, RX = 900, RW = 900, RH = 48, RY = 262, proto = p(24, '函数原型') - 0.35;
    // 左：三行源码
    b.text(LX, 160, DATA.chapters.parse.file, { size: 32, mono: true }).show(c3 + 0.15);
    const srcs = DATA.chapters.parse.src.slice(1, 4), rows = [[1, 2, 3], [4, 5, 6, 7], [8]];
    const wt = LIST.map((_, i) => p(20) + 0.5 + i * ((e(22) - p(20) - 1.5) / LIST.length));
    srcs.forEach((x, i) => b.box(LX, 226 + i * 92, LW, 80, esc(x), { style: 'white', size: 42, mono: true, align: 'left' }).show(c3 + 0.2 + i * 0.1)
      .paint([[0, 'plain'], [wt[rows[i][0]] - 0.3, 'navy'], [wt[rows[i][rows[i].length - 1]] + 0.45, 'lav'], [p(23), 'white'], [p(28) + 0.2, 'lav'], [p(30), 'lav']]));
    // 中间两方：认语法的，写指令的
    const M1 = 540, t21 = p(21) - 0.1;
    b.box(LX, M1, 270, 104, 'lparser.c', { style: 'ink', size: 45, mono: true }).show(p(20) + 0.2, p(23) - 0.1);
    b.text(LX, M1 + 116, '认出语法', { size: 42, w: 270, color: DIM }).show(p(20) + 0.3, p(23) - 0.1);
    b.box(LX + 370, M1, 270, 104, 'lcode.c', { style: 'ink', size: 45, mono: true }).show(t21, p(23) - 0.1, { dx: -30 });
    b.text(LX + 370, M1 + 116, '写下指令', { size: 42, w: 270, color: DIM }).show(t21 + 0.1, p(23) - 0.1);
    b.line(`M${LX + 278},${M1 + 52} L${LX + 360},${M1 + 52}`, { w: 5, color: 'red' }).show(t21, p(23) - 0.1, 0.25);
    b.line(`M${LX + 646},${M1 + 52} L${RX - 14},${M1 + 52}`, { w: 5, color: 'red' }).show(t21 + 0.3, p(23) - 0.1, 0.4);
    // 右：十条指令，写一条出一条
    const frame_ = b.box(RX, 172, RW, 764, '', { style: 'white', bw: 5 }).show(proto, Infinity, { d: 0.35 });
    void frame_;
    b.text(RX + 28, 186, '指令', { size: 38 }).show(c3 + 0.3);
    b.text(RX + 116, 194, 'code', { size: 30, mono: true, color: DIM }).show(p(26, '指令') - 0.1);
    LIST.forEach((c, i) => {
      b.box(RX + 20, RY + i * RH, RW - 40, RH - 4, `${String(c.pc).padStart(2)}  ${c.op.padEnd(11)}${c.args}`, { style: 'white', bw: 0, size: 38, mono: true, align: 'left' })
        .show(wt[i], Infinity, { d: 0.2, dx: -40 }).paint([[0, 'lav'], [wt[i] + 0.6, 'white'], [p(26, '指令') - 0.1, 'lav'], [p(26, '常量') - 0.15, 'white']]);
      b.sfx('key', wt[i], 0.3, 0.3);
    });
    // 原型的另外两样：常量、嵌套的原型
    const KY = RY + 10 * RH + 14, kt = p(26, '常量') - 0.1, nt = p(27, '嵌') - 0.1;
    b.box(RX + 20, KY, RW - 40, 78, '', { style: 'plain', bw: 2 }).show(kt).paint([[0, 'lav'], [nt - 0.1, 'white']]);
    b.text(RX + 44, KY + 16, '常量', { size: 38 }).show(kt); b.text(RX + 132, KY + 24, 'k', { size: 30, mono: true, color: DIM }).show(kt);
    b.box(RX + 420, KY + 8, 90, 62, '2', { style: 'white', size: 36, mono: true }).show(kt + 0.4, Infinity, { dy: -16 });
    b.box(RX + 20, KY + 90, RW - 40, 78, '', { style: 'plain', bw: 2 }).show(nt).paint([[0, 'lav'], [p(28) - 0.1, 'white'], [p(29) + 0.1, 'lav']]);
    b.text(RX + 44, KY + 106, '嵌套函数的原型', { size: 38 }).show(nt); b.text(RX + 326, KY + 114, 'p', { size: 30, mono: true, color: DIM }).show(nt);
    [0, 1, 2].forEach((i) => b.box(RX + 420 + i * 150, KY + 98, 134, 62, 'Proto', { style: 'white', size: 32, mono: true }).show(nt + 0.3 + i * 0.2, p(29) + 0.3, { dy: -16 }));
    b.text(RX + 420, KY + 106, '这个文件里：0 个', { size: 38 }).show(p(29, '没有') + 0.2, Infinity);
    // 左下：函数原型是什么，主函数是什么
    b.box(LX, 560, LW, 96, '一个函数', { style: 'lav', size: 54 }).show(p(24) + 0.1, p(28) - 0.1, { dy: 24 });
    b.line(`M${LX + LW + 8},608 L${RX - 14},608`, { w: 6 }).show(proto, p(28) - 0.1, 0.45);
    b.box(LX, 676, LW, 96, '一个函数原型', { style: 'navy', size: 54 }).show(proto + 0.2, p(28) - 0.1, { dy: 24 }).say([[0, '一个函数原型'], [p(25) - 0.1, '一个函数原型　Proto']]);
    b.gloss(LX, 812, LW, '函数原型', '编译时写下的函数说明书', proto + 0.4, Infinity);
    b.box(LX - 16, 212, LW + 32, 298, '', { bw: 6 }).show(p(28) + 0.2, Infinity, { d: 0.3 }).e.style.background = 'transparent';
    b.box(LX, 560, LW, 96, '整个文件，也是一个函数', { style: 'lav', size: 54 }).show(p(28) + 0.3, Infinity, { dy: 24 });
    b.line(`M${LX + LW + 24},608 L${RX - 14},608`, { w: 6 }).show(p(28) + 0.9, Infinity, 0.45);
    b.box(LX, 676, LW, 96, '主函数', { style: 'navy', size: 54 }).show(p(28, '主函数') - 0.1, Infinity, { dy: 24 });
    b.sfx('whoosh', c3 + 0.1, 0.35); b.sfx('thud', proto, 0.45); b.sfx('pop', kt, 0.35, 0.3); b.sfx('pop', nt, 0.35, 0.3); b.sfx('blip', p(28) + 0.2, 0.35, -0.3);
  }

  // ── ④ 值放在哪里：Lua 自己的栈与寄存器（p30–p43）──
  {
    const b = board('parse', { from: c4, to: c5, back: c5 + 0.4, files: [[p(43), 'lparser.h']] });
    const N = 11, CW = 144, CG = 9.6, SX = 120, SY = 420, CH = 144, X = (i) => SX + i * (CW + CG);
    const t32 = p(32) - 0.1, t33 = p(33) - 0.1, t34 = p(34) - 0.1, t35 = p(35) - 0.1, t36 = p(36, '寄存器') - 0.2, t37 = p(37) - 0.1, t38 = p(38) - 0.1, t39 = p(39) - 0.1, t40 = p(40), t43 = p(43);
    // p30–31：三个局部变量，一个算到一半的结果，还没有地方放
    [['a', 1], ['b', 2], ['c', 3]].forEach(([x], i) => b.box(300 + i * 230, 250, 200, 130, x, { style: 'white', size: 60, mono: true }).show(p(31) - 0.1 + i * 0.2, t32 + 0.3, { dy: -20 }).move([[t32, { y: 420, x: 300 + i * 230 }, 0.5]]));
    b.box(1050, 250, 400, 130, 'c * 2 的积', { style: 'white', size: 48, dash: true }).show(p(31, '算到') - 0.1, t32 + 0.3, { dy: -20 }).move([[t32, { y: 420, x: 1050 }, 0.5]]);
    b.text(300, 400, '局部变量', { size: 36, w: 660, color: DIM }).show(p(31), t32); b.text(1050, 400, '算到一半的结果', { size: 36, w: 400, color: DIM }).show(p(31, '算到'), t32);
    b.text(120, 620, '放在哪里？', { size: 110, w: 1680 }).show(p(31, '放在') - 0.1, t32, { dy: 30 });
    b.src([[p(30) + 0.3, [[2, 'local a, b, c = 1, 2, 3'], [3, 'a = b + c * 2']], [[0, p(30) + 0.8, p(30, '还有') + 0.6], [1, p(30, '还有') + 0.6, p(31) - 0.3]], 'lua']], { x: 120, y: 280, w: 1680, size: 60, until: p(31) - 0.2 });
    // 栈：一长排格子
    b.text(SX, 176, 'Lua 自己管理的栈', { size: 44 }).show(t32 + 0.1);
    const segA = [0, 1, 2, 3], used = { 0: t40 + 0.35, 1: t40 + 1.55, 2: t40 + 2.75 };
    const cells = [];
    for (let i = 0; i < N; i++) {
      const own = i >= 3 && i <= 6, k = i - 3, o = b.box(X(i), SY, CW, CH, '', { style: 'plain', size: 60, mono: true }).show(t32 + 0.15 + i * 0.05, Infinity, { dy: 24 });
      if (own) o.paint([[0, 'plain'], [t34 + 1.0 + k * 0.12, 'white'], [t35 + 0.3 + k * 0.45, 'lav'], [t35 + 0.75 + k * 0.45, 'white'], ...(used[k] ? [[p(39, '号') - 1.5 + k * 0.5, 'lav'], [used[k], 'navy'], [used[k] + 1.0, 'lav']] : [[t43 + 0.6, 'navy'], [c5 - 0.6, 'navy']])]);
      else if (i < 3) o.paint([[0, 'plain'], [t34 + 0.2, 'sheet']]);
      else o.paint([[0, 'plain'], [p(34, '一段') + 0.4, 'sheet']]);
      if (own && used[k]) o.say([[0, ''], [used[k], String(k + 1)]]);
      cells.push(o);
    }
    // 函数各占一段
    const seg = (i0, i1, label, t, z, style) => {
      b.box(X(i0), SY - 92, X(i1) + CW - X(i0), 68, label, { style, size: 34 }).show(t, z, { dy: -20 });
    };
    seg(0, 2, '别的调用', t34 + 0.2, Infinity, 'plain'); seg(3, 6, '主函数的一段', t34 + 0.9, Infinity, 'navy'); seg(7, 10, '下一次调用的一段', p(34, '一段') + 0.4, Infinity, 'plain');
    // 编号：每一段都从 0 数起
    [0, 1, 2, 3].forEach((k) => { b.text(X(k + 3), SY + CH + 10, String(k), { size: 52, mono: true, w: CW }).show(t35 + 0.3 + k * 0.45); b.sfx('tick', t35 + 0.3 + k * 0.45, 0.3); });
    b.text(X(7) + 10, SY + CH + 20, '← 编译时就定好的编号', { size: 36, color: DIM }).show(p(35, '编译') - 0.1, t36 - 0.1);
    // C 的调用栈：另一回事
    const CY = 700;
    b.text(SX, CY, 'C 程序的调用栈', { size: 44, color: INK }).show(t33, t34);
    ['main', 'pmain', '…', 'luaV_execute'].forEach((x, i) => b.box(SX + i * 424, CY + 80, 408, 110, x, { style: 'ink', size: 42, mono: true }).show(t33 + 0.25 + i * 0.18, t34, { dy: 24 }));
    b.sfx('thud', t33 + 0.2, 0.35);
    // 寄存器
    b.box(X(3) - 12, SY - 14, X(6) + CW - X(3) + 24, CH + 86, '', { bw: 6 }).show(t36, t38, { d: 0.3 }).e.style.background = 'transparent';
    b.text(SX, 700, '寄存器', { size: 92 }).show(t36, t38, { dy: 24 });
    b.gloss(SX + 330, 706, 620, '寄存器', '函数在 Lua 栈上那一段里的格子编号', t36 + 0.3, t38);
    b.box(SX + 1010, 706, 670, 84, 'CPU 里也有寄存器，两者无关', { style: 'ink', size: 40 }).show(p(37, 'CPU') - 0.5, t38, { dy: 24 });
    // a、b、c 依次住进 0、1、2 号，三条 LOADI 把值写进去
    ['a', 'b', 'c'].forEach((x, k) => { const t = p(39, x) - 0.12; b.box(X(k + 3) + CW / 2 - 34, SY + CH + 78, 68, 68, x, { style: 'lav', size: 44, mono: true }).show(t, Infinity, { dy: 24 }); b.sfx('pop', t, 0.35); });
    b.src([
      [t38 + 0.2, [[2, 'local a, b, c = 1, 2, 3']], [[0, t38 + 0.5, t39]], 'lua'],
      [t40 - 0.1, [[2, 'LOADI  0 1'], [3, 'LOADI  1 2'], [4, 'LOADI  2 3']], [[0, t40 + 0.15, t40 + 1.35], [1, t40 + 1.35, t40 + 2.55], [2, t40 + 2.55, t40 + 3.9]], 'c'],
      [t43 + 0.1, [[183, '  lu_byte freereg;  /* first free register */']], [[0, p(43, '此刻') - 0.1, e(43)]], 'c'],
    ], { x: SX, y: 748, w: 1680, size: 38 });
    [0, 1, 2].forEach((k) => b.sfx('key', used[k], 0.45));
    // 下一个空位
    b.box(X(6) + CW / 2 - 110, SY + CH + 78, 220, 68, '下一个空位', { style: 'navy', size: 36 }).show(p(43, '空着') - 0.2, Infinity, { dy: 24 });
    b.sfx('whoosh', c4 + 0.1, 0.35); b.sfx('whoosh', t32, 0.3); b.sfx('blip', t34 + 0.9, 0.35); b.sfx('chime', t36, 0.35); b.sfx('blip', p(43, '空着') - 0.1, 0.35);
    void segA; void cells; void t37;
  }
}
