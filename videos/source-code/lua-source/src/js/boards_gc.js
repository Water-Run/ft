// 第 14 章后半（g34–g71）的整屏画面：增量、写屏障、原子阶段与两种白、分代。
// 颜色与前半段的三色标记同一套：白 = 还没访问，淡紫 = 灰，深蓝 = 黑；黑底块 = 回收器（C）在跑，深蓝块 = Lua 程序在跑。
function boardsGC() {
  const g = (n, w) => (w ? T('g' + n, w) : T('g' + n)), e = (n) => Tend('g' + n);
  const s = L.scenes.find((x) => x.id === 'gc'), END = s.end + 0.6;
  const cut1 = g(40) - 0.35, cut2 = g(49) - 0.35, cut3 = g(58) - 0.35, cut4 = g(65) - 0.35;

  // ── ① 一口气走完，还是切成小步（g34–g39）──
  {
    const b = board('gc', { from: g(34) - 0.35, to: cut1, back: Infinity, files: [[g(34), 'lgc.c'], [g(36), 'lstate.c'], [g(38), 'lgc.h']] });
    const X0 = 330, W = 1470, Y1 = 188, Y2 = 296, H = 82;
    b.text(120, Y1 + 18, '程序', { size: 38 }).show(g(34) - 0.2);
    b.text(120, Y2 + 18, '回收器', { size: 38, color: INK }).show(g(34) - 0.2);
    // 大量对象：一格一个，回收器走到哪里，哪里涂黑
    const COLS = 30, ROWS = 5, N = COLS * ROWS, GX = 49, GY = 446;
    b.text(120, GY + 84, '对象', { size: 38 }).show(g(34) - 0.2);
    const gs = svg('g', {}, b.ov), cells = [];
    for (let i = 0; i < N; i++) cells.push(svg('rect', { x: X0 + Math.floor(i / ROWS) * GX, y: GY + (i % ROWS) * GX, width: 41, height: 41, fill: '#FFFFFF', stroke: NAVY, 'stroke-width': 2 }, gs));
    // 第一种做法：回收器从头走到尾，程序停下来等
    const xa = X0 + 190, wa = 1090, ta = g(34, '走') - 0.1, tz = g(35, '程序') + 1.7, tw = g(35, '程序') - 0.15;
    b.box(X0, Y1, 178, H, '运行', { style: 'navy', size: 34 }).show(g(34) + 0.1, g(38) - 0.25, { dx: -30 });
    b.box(xa, Y1, wa, H, '停下来等', { style: 'plain', dash: true, size: 34 }).show(tw, g(38) - 0.25);
    b.box(xa + wa + 12, Y1, 178, H, '运行', { style: 'navy', size: 34 }).show(tz + 0.1, g(38) - 0.25, { dx: -30 });
    const long = b.box(xa, Y2, wa, H, '', { style: 'ink', size: 34 }).show(ta, g(38) - 0.25, { d: 0.05 });
    const longT = b.text(xa, Y2 + 18, '一口气走完一整轮', { size: 34, w: wa, color: '#FFFFFF' }).show(tw - 0.3, g(38) - 0.25);
    b.tick((t) => { const k = clamp((t - ta) / (tz - ta)); long.e.style.clipPath = `inset(0 ${(100 - 100 * k).toFixed(2)}% 0 0)`; longT.e.style.clipPath = `inset(0 ${(100 - 100 * k).toFixed(2)}% 0 0)`; });
    // 第二种做法：程序分配一段，回收器走一小步
    const P = 6, u = W / P, t0 = g(38) + 0.25, st = (g(40) - 0.9 - t0) / P, kt = (i) => t0 + i * st;
    for (let i = 0; i < P; i++) {
      b.box(X0 + i * u, Y1, u / 2 - 8, H, '分配', { style: 'navy', size: 32 }).show(kt(i), Infinity, { d: 0.3, dx: -20 });
      b.box(X0 + i * u + u / 2, Y2, u / 2 - 8, H, '一步', { style: 'ink', size: 32 }).show(kt(i) + st * 0.42, Infinity, { d: 0.3, dx: -20 });
      b.sfx('tick', kt(i), 0.22, -0.2); b.sfx('blip', kt(i) + st * 0.42, 0.2, 0.2);
    }
    b.tick((t) => {
      const first = t < g(38) - 0.1;
      for (let i = 0; i < N; i++) {
        let k;
        if (first) k = clamp((ta + (i + 1) / N * (tz - ta) - t) / -0.12) * (1 - bdSm((t - g(36) - 0.1) / 0.5));
        else { const j = Math.floor(i / (N / P)), q = (i % (N / P)) / (N / P); k = clamp((t - (kt(j) + st * 0.42 + 0.1 + q * st * 0.4)) / 0.12); }
        const c = bdMix('#FFFFFF', '#000080', k);
        if (cells[i]._c !== c) { cells[i]._c = c; cells[i].setAttribute('fill', c); }
      }
      const o = bdSm((t - g(34) + 0.1) / 0.5).toFixed(3); if (gs.style.opacity !== o) gs.style.opacity = o;
    });
    b.gloss(120, 762, 470, '增量', '把一轮回收切成小步，与程序交替进行', g(37) - 0.1, Infinity);
    b.src([
      [g(34) + 0.4, [[1617, 'static l_mem singlestep (lua_State *L, int fast) {'], [1622, '  switch (g->gcstate) {'], [1635, '        stepresult = propagatemark(g);']], [[2, g(34, '大量') - 0.2, e(35)]]],
      [g(36) + 0.2, [[363, 'setnilvalue(&g->l_registry);'], [365, 'g->gcstate = GCSpause;'], [366, 'g->gckind = KGC_INC;']], [[2, g(37) - 0.2, g(38)]]],
      [g(38) + 0.1, [[233, '#define luaC_condGC(L,pre,pos) \\'], [234, '  { if (G(L)->GCdebt <= 0) { pre; luaC_step(L); pos;}; \\'], [235, '    condchangemem(L,pre,pos,0); }']], [[1, g(39) - 0.1, g(40) - 0.5]]],
    ], { x: 630, y: 762, w: 1170, size: 30 });
    b.sfx('whoosh', g(34) - 0.2, 0.35); b.sfx('drive', ta, 0.3); b.sfx('thud', tw, 0.35); b.sfx('chime', tz + 0.1, 0.3);
  }

  // ── ② 交替的漏洞与写屏障（g40–g48）──
  {
    const b = board('gc', { from: cut1, to: cut2, back: Infinity, files: [[g(40), ''], [g(45), 'lgc.c']] });
    const AX = 120, BX = 1220, BW = 580, BY = 300, BH = 300, FY = BY + 176;
    const black = g(41, '涂黑') - 0.1, wr = g(42, '执行') - 0.1, dead = g(44, '释放') - 0.1, bar = g(45, '写屏障') - 0.1, t48 = g(48) - 0.1;
    // 两张表
    const A = b.box(AX, BY, BW, BH, '', { style: 'lav', bw: 4 }).show(g(40) + 0.1, t48, { dx: -60 }).paint([[0, 'lav'], [black, 'navy'], [g(47, '涂灰') - 0.1, 'lav']]);
    const B = b.box(BX, BY, BW, BH, '', { style: 'white', bw: 4 }).show(g(40) + 0.3, dead + 0.1, { dx: 60 }).show(bar - 0.7, t48, { d: 0.4 });
    b.box(BX, BY, BW, BH, '已释放', { style: 'plain', dash: true, size: 44 }).show(dead + 0.25, bar - 0.8);
    const tint = (o, fr) => b.tick((t) => { let c = fr[0][1]; for (const [a, x] of fr) if (t >= a) c = x; if (o.e.style.color !== c) o.e.style.color = c; });
    const At = b.text(AX + 40, BY + 32, '表 A', { size: 72 }).show(g(40) + 0.1, t48, { dx: -60 }); tint(At, [[0, NAVY], [black + 0.12, '#FFFFFF'], [g(47, '涂灰') + 0.02, NAVY]]);
    const Bt = b.text(BX + 40, BY + 32, '表 B', { size: 72 }).show(g(40) + 0.3, dead + 0.1, { dx: 60 }).show(bar - 0.7, t48, { d: 0.4 });
    const As = b.text(AX + 260, BY + 52, '', { size: 34 }).show(g(41), t48); tint(As, [[0, NAVY], [black + 0.12, '#FFFFFF'], [g(47, '涂灰') + 0.02, NAVY]]);
    As.say([[0, '灰：正在查'], [black + 0.12, '黑：已经查完'], [g(47, '涂灰') + 0.02, '灰：稍后再查一遍']]);
    b.text(BX + 260, BY + 52, '白：还没访问到', { size: 34 }).show(g(42, '还是') - 0.2, dead + 0.1).show(bar - 0.7, t48);
    // A 的字段 x，和从它指出去的引用
    const fx = b.box(AX + 40, FY, 500, 84, 'x = nil', { style: 'white', size: 40, mono: true }).show(g(41) + 0.3, t48);
    fx.say([[0, 'x = nil'], [wr + 0.55, 'x = B']]);
    const ref = b.line(`M${AX + BW + 6},${FY + 42} L${BX - 10},${FY + 42}`, { w: 7 }).show(wr + 0.6, t48, 0.5);
    // 程序执行的那一句
    b.box(760, 186, 400, 80, 'A.x = B', { style: 'navy', size: 42, mono: true }).show(wr, dead + 0.4, { dy: -30 }).show(bar - 0.7, t48, { dy: -30 });
    // 下方一条时间线：两边谁先谁后，漏洞出在先后上
    const lz = bar - 0.75, L1 = 742, L2 = 838, LH = 78;
    b.text(120, L1 + 16, '程序', { size: 36 }).show(g(40) + 0.5, lz);
    b.text(120, L2 + 16, '回收器', { size: 36, color: INK }).show(g(40) + 0.5, lz);
    [[330, L2, 400, '查完表 A', 'ink', black], [742, L1, 330, 'A.x = B', 'navy', wr], [1084, L2, 360, '接着查别的', 'ink', g(43, '又') - 0.1], [1456, L2, 344, '清扫，释放 B', 'ink', dead]].forEach(([x, y, w, tx, st, t]) =>
      b.box(x, y, w, LH, tx, { style: st, size: 34 }).show(t, lz, { dx: -30 }));
    // 漏掉它的理由
    b.text(AX, BY + BH + 26, '不会再查第二遍', { size: 40, w: BW }).show(g(43, '又') - 0.1, bar - 0.8, { dy: -16 });
    b.text(BX, BY + BH + 26, '唯一的引用，来自黑色的 A', { size: 40, w: BW }).show(g(43) + 0.1, dead, { dy: -16 });
    b.text(BX, BY + BH + 26, 'A.x 还指着这里', { size: 40, w: BW }).show(dead + 0.8, bar - 0.8, { dy: -16 });
    // 写屏障：立在引用中间
    const wall = b.box(920, BY - 10, 80, BH + 20, '写<br>屏<br>障', { style: 'ink', size: 44 }).show(bar, t48, { dy: -60, d: 0.35 });
    wall.v.style.lineHeight = '1.35'; wall.v.style.textAlign = 'center';
    const flash = g(46, '当场') - 0.1;
    b.box(908, BY - 22, 104, BH + 44, '', { style: 'white', bw: 5 }).show(flash, flash + 1.5, { d: 0.2 }).e.style.background = 'transparent';
    // 表 A 重新排队
    const q = g(47, '稍后') - 0.1;
    b.box(120, 648, 1680, 92, '', { style: 'plain', dash: true }).show(g(47), t48);
    b.text(150, 672, 'grayagain：原子阶段再查一遍的对象', { size: 32, color: DIM }).show(g(47), t48);
    b.box(900, 658, 220, 72, '表 A', { style: 'lav', size: 36 }).show(q, t48, { dx: -160, d: 0.6 });
    // 闭包、上值：直接把被指向的一方涂灰
    const gray = g(48, '涂灰') - 0.1;
    b.box(AX, BY, BW, BH, '闭包、上值', { style: 'navy', bw: 4, size: 64 }).show(t48 + 0.25, Infinity);
    b.box(BX, BY, BW, BH, '被指向的对象', { style: 'white', bw: 4, size: 64 }).show(t48 + 0.35, Infinity).paint([[0, 'white'], [gray, 'lav']]);
    b.line(`M${AX + BW + 6},${BY + BH / 2} L${BX - 10},${BY + BH / 2}`, { w: 7 }).show(t48 + 0.5, Infinity, 0.5);
    const wall2 = b.box(920, BY - 10, 80, BH + 20, '写<br>屏<br>障', { style: 'ink', size: 44 }).show(t48 + 0.25, Infinity);
    wall2.v.style.lineHeight = '1.35'; wall2.v.style.textAlign = 'center';
    b.text(BX, BY + BH + 26, '当场涂灰', { size: 40, w: BW }).show(Math.min(gray + 0.1, t48 + 0.9), Infinity, { dy: -16 });
    b.gloss(120, 768, 470, '写屏障', '往对象里写入引用时当场做的检查，不让黑色对象指向白色对象', bar + 0.2, Infinity);
    b.src([
      [bar + 0.3, [[268, 'void luaC_barrierback_ (lua_State *L, GCObject *o) {'], [273, '  if (getage(o) == G_TOUCHED2)  /* already in gray list? */'], [275, "  else  /* link it in 'grayagain' and paint it gray */"]], [[0, bar + 0.6, g(47) - 0.1], [2, g(47, '涂灰') - 0.2, t48 - 0.05]]],
      [t48 + 0.2, [[246, 'void luaC_barrier_ (lua_State *L, GCObject *o, GCObject *v) {'], [249, '  if (keepinvariant(g)) {  /* must keep invariant? */'], [250, '    reallymarkobject(g, v);  /* restore invariant */']], [[0, t48 + 0.5, gray - 0.1], [2, gray - 0.1, cut2 - 0.3]]],
    ], { x: 620, y: 768, w: 1180, size: 28 });
    b.sfx('whoosh', g(40) - 0.1, 0.35); b.sfx('thud', black, 0.35, -0.3); b.sfx('key', wr, 0.5); b.sfx('blip', wr + 0.7, 0.3);
    b.sfx('error', dead, 0.4, 0.3); b.sfx('thud', bar, 0.5); b.sfx('pop', g(47, '涂灰') - 0.1, 0.4, -0.3); b.sfx('tick', q, 0.35); b.sfx('pop', gray, 0.4, 0.3);
  }

  // ── ③ 原子阶段，清扫与两种白（g49–g57）：上方那条「一轮回收」的进度从头留到尾 ──
  {
    const b = board('gc', { from: cut2, to: cut3, back: Infinity, files: [[g(49), 'lgc.c'], [g(55), 'lgc.h'], [g(56, '换成'), 'lgc.c']] });
    const PY = 206, PH = 76, at = g(49, '最后') + 0.1, sw = g(53) - 0.05;
    const step = (x, w, k, t) => b.box(x, PY, w, PH, '一步', { style: 'ink', size: 28 }).show(t, Infinity, { d: 0.25, dx: -16 });
    b.text(120, 160, '标记', { size: 32, color: DIM }).show(cut2 + 0.1);
    b.text(1190, 160, '清扫', { size: 32, color: DIM }).show(cut2 + 0.1);
    for (let i = 0; i < 5; i++) step(120 + i * 131, 116, i, cut2 + 0.15 + i * 0.16);
    b.box(778, PY - 10, 396, PH + 20, '原子阶段', { style: 'white', size: 40 }).show(at, Infinity, { dy: -26 }).paint([[0, 'navy'], [sw, 'lav'], [g(56) - 0.1, 'navy'], [g(57), 'lav']]);
    for (let i = 0; i < 5; i++) { b.box(1190 + i * 123, PY, 108, PH, '一步', { style: 'plain', size: 28, dash: true }).show(at + 0.4, sw + 0.2 + i * 0.75); step(1190 + i * 123, 108, i, sw + 0.2 + i * 0.75); b.sfx('tick', sw + 0.2 + i * 0.75, 0.2, 0.3); }

    // 原子阶段里的三件事
    const PX = [120, 690, 1260], PW = 540, P1 = 400, P2 = 540, tp = [g(50) - 0.15, g(51) - 0.15, g(51, '执行') - 0.35], out = sw - 0.15;
    b.gloss(120, 312, 1680, '原子阶段', '标记的最后一段，中间不让程序插进来，三件事一口气做完', at + 0.3, out);
    ['再查一遍', '清理弱表', '挑出要执行 __gc 的'].forEach((x, i) => {
      b.box(PX[i], P1, PW, P2, '', { style: 'plain', bw: 3 }).show(at + 0.6 + i * 0.25, out, { dy: 24 }).paint([[0, 'plain'], [tp[i], 'white'], [i < 2 ? tp[i + 1] : Infinity, 'plain']]);
      b.text(PX[i] + 34, P1 + 28, x, { size: 44 }).show(at + 0.6 + i * 0.25, out, { dy: 24 });
      b.text(PX[i] + 34, P1 + P2 - 66, ['1560  propagateall', '1564  clearbyvalues', '1567  separatetobefnz'][i], { size: 32, mono: true, color: INK }).show(tp[i], out);
      b.sfx('thud', tp[i], 0.35, (i - 1) * 0.3);
    });
    ['表 A', '表 C', '表 D'].forEach((x, i) => b.box(PX[0] + 34, P1 + 118 + i * 108, 472, 88, x + '：写屏障涂灰过', { style: 'lav', size: 34 }).show(tp[0] + 0.1 + i * 0.12, out).paint([[0, 'lav'], [tp[0] + 1.1 + i * 0.7, 'navy']]));
    b.text(PX[1] + 34, P1 + 118, '弱表 watch', { size: 34 }).show(tp[1] + 0.1, out);
    b.box(PX[1] + 34, P1 + 174, 180, 100, 'cycle', { style: 'sheet', size: 36, mono: true }).show(tp[1] + 0.1, out);
    const wk = b.box(PX[1] + 214, P1 + 174, 292, 100, '表 a（白）', { style: 'white', size: 36 }).show(tp[1] + 0.1, out); wk.paint([[0, 'white'], [g(51, '清理') - 0.1, 'plain']]).say([[0, '表 a（白）'], [g(51, '清理'), '空']]);
    b.text(PX[1] + 34, P1 + 318, '值没有标记到，这一项就清掉', { size: 30, color: DIM }).show(g(51, '清理') - 0.1, out);
    const fin = tp[2] + 0.9;
    [0, 1, 2].forEach((i) => b.box(PX[2] + 34 + i * 162, P1 + 118, 148, 100, i === 1 ? '' : '白', { style: 'white', size: 34 }).show(tp[2] + 0.1, out));
    b.box(PX[2] + 34, P1 + 320, 472, 124, '', { style: 'plain', dash: true }).show(tp[2] + 0.1, out);
    b.text(PX[2] + 54, P1 + 282, '等着执行', { size: 30, color: DIM }).show(tp[2] + 0.1, out);
    b.box(PX[2] + 196, P1 + 118, 148, 100, '__gc', { style: 'lav', size: 36, mono: true }).show(tp[2] + 0.1, out).move([[fin, { y: P1 + 332 }, 0.6]]);
    b.sfx('blip', fin + 0.4, 0.35, 0.3);

    // 清扫：一条对象链表，光标往后走；新对象接在表头
    const LY = 700, OW = 132, OP2 = 148, OX = 616, kinds = [1, 0, 1, 1, 0, 1, 0, 1];      // 1 = 标记过（黑）；0 = 没走到（白）
    const two = g(55) - 0.1, flip = g(56, '换成') - 0.05, fresh = g(57, '新的') - 0.1;
    // 光标每一步的时刻：先走三格，提出问题时停住，g57 接着走完
    const tk = [sw + 1.5, sw + 2.6, sw + 3.7, g(57, '清扫') - 0.5, g(57, '清扫') + 0.15, g(57, '清扫') + 0.8, g(57, '清扫') + 1.45, g(57, '清扫') + 2.1];
    b.text(120, LY - 104, '对象链表', { size: 34 }).show(sw + 0.3);
    // 链表连线只画在相邻方块的空隙之间：绝不穿过半透明进场的方块，也不在左侧悬空露出一段空线
    for (let i = 0; i < kinds.length - 1; i++) {
      b.line(`M${OX + i * OP2 + OW},${LY + 66} L${OX + (i + 1) * OP2},${LY + 66}`, { w: 4, arrow: false }).show(sw + 0.38 + i * 0.08, Infinity, 0.2);
    }
    kinds.forEach((k, i) => {
      const o = b.box(OX + i * OP2, LY, OW, OW, k ? '黑' : '白', { style: k ? 'navy' : 'white', size: 40 }).show(sw + 0.3 + i * 0.08);
      if (k) {
        o.paint([[0, 'navy'], [tk[i], 'white']]).say([[0, '黑'], [tk[i] + 0.12, i < 3 ? '白' : '白 1'], ...(i < 3 ? [[fresh, '白 1']] : [])]);
        b.sfx('tick', tk[i], 0.25, 0.2);
      } else {
        o.paint([[0, 'white'], [tk[i], { fill: '#FFFFFF', stroke: '#CCCCCC', color: '#5A5A5A' }]]);
        o.say([[0, '白'], ...(tk[i] > two ? [[two, '白 0']] : []), [tk[i] + 0.12, '释放']]);
        b.sfx('thud', tk[i], 0.35, 0.2);
      }
    });
    const cur = b.box(OX - 8, LY - 8, OW + 16, OW + 16, '', { bw: 6 }).show(sw + 1.0, Infinity); cur.e.style.background = 'transparent';
    cur.move(tk.map((t, i) => [t - 0.3, { x: OX - 8 + i * OP2 }, 0.3]));
    // 新对象：程序还在造，接在链表头上，落位后才连上右侧节点
    const nb = [sw + 1.0, sw + 2.2, sw + 3.4];
    nb.forEach((t, i) => {
      const nx = 120 + (2 - i) * OP2;
      b.box(nx, LY, OW, OW, '白', { style: 'white', size: 40 }).show(t, Infinity, { dy: -70, d: 0.45 }).paint([[0, 'white'], [fresh + i * 0.12, 'lav'], [fresh + 1.6, 'white']]).say([[0, '白'], [fresh + i * 0.12, '白 1']]);
      const rx = i === 0 ? OX : 120 + (3 - i) * OP2;
      b.line(`M${nx + OW},${LY + 66} L${rx},${LY + 66}`, { w: 4, arrow: false }).show(t + 0.25, Infinity, 0.22);
    });
    nb.forEach((t) => b.sfx('pop', t, 0.3, -0.4));
    b.box(108, LY - 14, 3 * OP2 - 16 + 24, OW + 28, '', { style: 'white', bw: 4, dash: true }).show(g(54) - 0.05, two, { d: 0.25 });
    b.text(120, LY + 160, '新造的：留着', { size: 34 }).show(g(54, '可') - 0.1, two + 0.1).show(fresh, Infinity);
    b.text(OX + 4 * OP2, LY + 160, '走不到的：清掉', { size: 34 }).show(g(54, '可') + 0.3, two + 0.1).show(fresh, Infinity);
    b.text(120, 400, '都是白的，怎么分？', { size: 60 }).show(g(54, '可') - 0.4, two - 0.05, { dy: 20 });
    // 两种白色与「当前白色」
    b.box(120, 384, 260, 148, '白 0', { style: 'white', size: 60, bw: 4 }).show(two + 0.2, Infinity, { dy: 24 }).paint([[0, 'lav'], [flip, 'white']]);
    b.box(410, 384, 260, 148, '白 1', { style: 'white', size: 60, bw: 4 }).show(two + 0.4, Infinity, { dy: 24 }).paint([[0, 'white'], [flip, 'lav']]);
    b.text(120, 542, '当前白色', { size: 34, w: 260 }).show(two + 0.6, Infinity).move([[flip, { x: 410 }, 0.5]]);
    b.src([
      [two + 0.4, [[79, '#define WHITE0BIT\t3  /* object is white (type 0) */'], [80, '#define WHITE1BIT\t4  /* object is white (type 1) */']], [[0, two + 0.7, two + 1.6], [1, two + 1.6, flip - 0.3]]],
      [flip - 0.1, [[1579, 'g->currentwhite = cast_byte(otherwhite(g));']], [[0, flip + 0.15, fresh]]],
      [fresh + 0.15, [[899, "if (isdeadm(ow, marked)) {  /* is 'curr' dead? */"], [901, "  freeobj(L, curr);  /* erase 'curr' */"]], [[0, g(57, '清扫') - 0.3, g(57, '清扫') + 1.2], [1, g(57, '清扫') + 1.2, cut3 - 0.4]]],
    ], { x: 730, y: 400, w: 1070, size: 30 });
    b.sfx('whoosh', cut2 + 0.1, 0.35); b.sfx('chime', flip, 0.4);
  }

  // ── ④ 每一轮都重查一遍，还是只查新的（g58–g62）──
  {
    const b = board('gc', { from: cut3, to: cut4, back: Infinity, files: [[g(58), 'lgc.c']] });
    const C = 96, S = 86, OY = 226, OLD = 11, NEWC = 6, RW = 5, NX = 1230;
    const R = [g(58) + 0.4, g(58) + 2.4, g(59) + 0.4, g(59) + 2.3], RD = 1.5;               // 四轮，每轮从左扫到右
    b.text(120, 158, '一直活着的老对象', { size: 38 }).show(cut3 + 0.15);
    b.text(NX, 158, '新近出生的对象', { size: 38 }).show(cut3 + 0.15);
    const die = seeded(14), born = g(60) + 0.3, only = g(61, '只') - 0.1;
    const total = OLD + NEWC;
    for (let c = 0; c < OLD; c++) for (let r = 0; r < RW; r++) {
      const at = (i) => R[i] + (c + r * 0.12) / total * RD;
      b.box(120 + c * C, OY + r * C, S, S, '', { style: 'white', size: 34, bw: 2 }).show(cut3 + 0.15 + c * 0.02).paint([[0, 'white'], [at(0), 'navy'], [born, 'lav']], 0.18).say([[0, ''], ...R.map((_, i) => [at(i), String(i + 1)])]);
    }
    for (let c = 0; c < NEWC; c++) for (let r = 0; r < RW; r++) {
      const x = NX + c * C, y = OY + r * C, k = die(), late = die();
      // 前四轮里的「新对象」：每轮都换一批，来了又走
      const at = (i) => R[i] + (OLD + c + r * 0.12) / total * RD;
      const keep = (c + r * 2) % 7 === 0;
      b.box(x + 12, y + 12, S - 24, S - 24, '', { style: 'plain', dash: true, bw: 2 }).show(cut3 + 0.15);
      const b0 = cut3 + 0.2 + late * 0.4, o = b.box(x, y, S, S, '', { style: 'white', size: 34, bw: 2 });
      if (keep) o.show(b0, Infinity).paint([[0, 'white'], [at(0), 'navy'], [born, 'white'], [only + 0.5 + c * 0.16, 'navy']], 0.18).say([[0, ''], ...R.map((_, i) => [at(i), String(i + 1)]), [born, ''], [only + 0.5 + c * 0.16, '1']]);
      else o.show(b0, R[0] + 1.6 + k * 4.2, { out: 0.5 }).show(born + late * 1.4, g(60, '死得') - 0.2 + k * 1.3, { out: 0.5 }).paint([[0, 'white']]);
    }
    // 轮次
    const rd = b.text(120, 734, '', { size: 64 }).show(R[0] - 0.1, born - 0.2);
    rd.say([[0, '第 1 轮'], [R[1], '第 2 轮'], [R[2], '第 3 轮'], [R[3], '第 4 轮']]);
    b.text(400, 756, '', { size: 40, color: DIM }).show(R[0] + 0.3, born - 0.2).say([[0, ''], ...R.map((t, i) => [t + RD * OLD / total, `老对象查了 ${OLD * RW * (i + 1)} 次`])]);
    R.forEach((t, i) => b.sfx('drive', t, 0.25));
    const scan = b.box(112, OY - 14, 8, RW * C + 18, '', { style: 'navy', bw: 0 }).show(R[0], born - 0.3, { d: 0.1 });
    b.tick((t) => { let x = 0; for (const a of R) if (t >= a) { x = clamp((t - a) / RD); } const px_ = x * total; const X = px_ <= OLD ? 112 + px_ * C : NX - 8 + (px_ - OLD) * C; scan.e.style.transform = `translate(${(X - 112).toFixed(1)}px, 0px)`; });
    b.text(120, 734, '多数对象死得早', { size: 64 }).show(g(60, '多数') - 0.1, only - 0.1);
    const box = b.box(NX - 18, OY - 16, NEWC * C + 24, RW * C + 24, '', { bw: 6 }).show(only, Infinity, { d: 0.3 }); box.e.style.background = 'transparent';
    b.text(120, 734, '平时只查这一小片', { size: 64 }).show(only + 0.1, Infinity);
    b.gloss(120, 850, 700, '分代', '按年龄分开，平时只查新的', g(61) + 0.6, Infinity);
    b.src([[g(60) + 0.9, [[1753, 'case KGC_GENMINOR:'], [1754, '  youngcollection(L, g);']], [[1, only + 0.3, g(62) - 0.1], [0, g(62) - 0.1, Infinity]]]], { x: 1000, y: 816, w: 800, size: 32 });
    b.sfx('whoosh', cut3 + 0.1, 0.35); b.sfx('pop', born, 0.35, 0.4); b.sfx('thud', only, 0.4, 0.4); b.sfx('chime', g(62) - 0.1, 0.3);
  }

  // ── ⑤ 年龄、小回收与大回收（g65–g71）──
  {
    const b = board('gc', { from: cut4, to: END, back: Infinity, hold: true, files: [[g(65), 'lgc.h'], [g(70), 'lua.c']] });
    const ZX = [120, 690, 1260], ZW = 540, ZY = 214, ZH = 400, ta = [g(66, '新生') - 0.15, g(66, '活过') - 0.15, g(66, '老') - 0.15];
    const t67 = g(67), t68 = g(68), t69 = g(69), t70 = g(70), t71 = g(71);
    ['新生', '活过一轮', '老'].forEach((x, i) => {
      b.box(ZX[i], ZY, ZW, ZH, '', { style: ['white', 'sheet', 'lav'][i], bw: 3 }).show(cut4 + 0.2 + i * 0.12, Infinity, { dy: 24 });
      b.text(ZX[i] + 26, ZY + 18, x, { size: 44 }).show(ta[i]);
      b.text(ZX[i] + [128, 236, 86][i], ZY + 30, ['G_NEW', 'G_SURVIVAL', 'G_OLD'][i], { size: 30, mono: true, color: DIM }).show(ta[i] + 0.1);
      b.sfx('pop', ta[i], 0.35, (i - 1) * 0.4);
    });
    // 同一批对象，一轮一轮地往右搬
    const slot = (z, i) => ({ x: ZX[z] + 28 + (i % 5) * 100, y: ZY + 104 + Math.floor(i / 5) * 96 }), Q = 84;
    const mark = (o, fr) => o.paint(fr, 0.2);
    const minor = t67 + 0.9, major = t69 + 0.9, mk = (z, i) => (z < 2 ? minor + z * 0.45 + i * 0.07 : 0);
    const stepAt = (n) => t71 + 0.7 + n * 0.55;
    const mj = (z, i) => major + z * 0.35 + (i % 5) * 0.05, sm = (z, i) => stepAt(z * 2 + (i % 5 > 2 ? 1 : 0));
    const col = (z, i) => { const f = [[0, 'white']]; if (z < 2) f.push([mk(z, i), 'navy'], [t68 - 0.1, 'white']); f.push([mj(z, i), 'navy'], [t70, 'white'], [sm(z, i), 'navy']); return f; };
    for (let i = 0; i < 6; i++) mark(b.box(slot(0, i).x, slot(0, i).y, Q, Q, '', { bw: 2 }).show(cut4 + 0.5 + i * 0.08), col(0, i));
    for (let i = 0; i < 4; i++) { const p = slot(0, 6 + i), q = slot(1, i); mark(b.box(p.x, p.y, Q, Q, '', { bw: 2 }).show(cut4 + 0.9 + i * 0.08).move([[ta[1], q, 0.7]]), col(1, i)); }
    for (let i = 0; i < 3; i++) { const p = slot(0, 10 + i), m = slot(1, 5 + i), q = slot(2, i); mark(b.box(p.x, p.y, Q, Q, '', { bw: 2 }).show(cut4 + 1.2 + i * 0.08).move([[ta[1] + 0.1, m, 0.6], [ta[2], q, 0.6]]), col(2, i)); }
    for (let i = 3; i < 15; i++) mark(b.box(slot(2, i).x, slot(2, i).y, Q, Q, '', { bw: 2 }).show(t68 + 0.2 + (i - 3) * 0.17, Infinity, { d: 0.25 }), col(2, i));
    b.text(ZX[2] + 26, ZY + ZH + 24, '老对象越积越多', { size: 34, color: DIM }).show(t68 + 0.2, t69);
    // 小回收框住左边两格，大回收框住全部
    const fr = (x, w, a, z) => { const o = b.box(x, ZY - 16, w, ZH + 32, '', { bw: 7 }).show(a, z, { d: 0.3 }); o.e.style.background = 'transparent'; return o; };
    fr(104, 1142, t67 + 0.3, t69 - 0.1); fr(104, 1712, t69 + 0.3, t70);
    b.text(120, ZY + ZH + 24, '小回收：只遍历年轻的对象', { size: 40 }).show(t67 + 0.4, t69 - 0.1);
    b.text(120, ZY + ZH + 24, '大回收：遍历全部对象', { size: 40 }).show(t69 + 0.4, t70);
    // 5.5：大回收也切成小步
    const SY = ZY + ZH + 22;
    for (let n = 0; n < 6; n++) { b.box(120 + n * 285, SY, 271, 64, '大回收，第 ' + (n + 1) + ' 步', { style: 'ink', size: 30 }).show(stepAt(n) - 0.05, Infinity, { d: 0.22, dx: -20 }); b.sfx('tick', stepAt(n), 0.3, -0.4 + n * 0.16); }
    // 启动时的模式
    const sw = T('g70', '分代') - 0.1;
    b.text(120, SY + 8, 'lua 启动时', { size: 38 }).show(t70 + 0.2, t71 - 0.1);
    b.box(350, SY, 260, 64, '增量模式', { style: 'white', size: 34 }).show(t70 + 0.3, t71 - 0.1).paint([[0, 'white'], [sw, 'plain']]);
    b.line(`M622,${SY + 32} L700,${SY + 32}`, { w: 5 }).show(sw - 0.3, t71 - 0.1, 0.3);
    b.box(714, SY, 260, 64, '分代模式', { style: 'navy', size: 34 }).show(sw, t71 - 0.1, { dx: -30 });
    b.src([
      [ta[0] - 0.3, [[110, '#define G_NEW\t\t0\t/* created in current cycle */'], [111, '#define G_SURVIVAL\t1\t/* created in previous cycle */'], [114, '#define G_OLD\t\t4\t/* really old object */']], [[0, ta[0], ta[1]], [1, ta[1], ta[2]], [2, ta[2], t67]]],
      [t70 + 0.1, [[753, 'lua_gc(L, LUA_GCRESTART);  /* start GC... */'], [754, 'lua_gc(L, LUA_GCGEN);  /* ...in generational mode */']], [[1, sw, t71]]],
    ], { x: 120, y: 748, w: 1680, size: 32 });
    b.sfx('whoosh', cut4 + 0.1, 0.35); b.sfx('blip', t67 + 0.3, 0.35, -0.3); b.sfx('thud', t69 + 0.3, 0.45); b.sfx('chime', sw, 0.35);
  }
}
