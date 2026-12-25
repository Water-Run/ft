// 第 13 章的整屏画面：接力与普通调用、resume 与 yield 的来回、丢下 C 栈留住自己的栈、table.sort 与 pcall。
// 红线只表示控制流；黑块 = C 栈上的一层调用；深蓝 / 淡紫 = 协程自己保存的东西。
function boardsCoro() {
  const y = (n, w) => (w ? T('y' + n, w) : T('y' + n)), e = (n) => Tend('y' + n);
  const clear = (o) => { o.e.style.background = 'transparent'; return o; };

  const V = DATA.chapters.coro, row = (n) => [n, V.src[n - 1]];

  // ── ⓪ 例子：交出三个词，改成大写，拼在一起（y1–y3）──
  {
    const c1 = y(1) - 0.25, c2 = y(4) - 0.35, W3 = ['lua', 'is', 'small'], up = y(2, '改成') - 0.2, j = y(3) - 0.05;
    const b = board('coro', { from: c1, to: c2, back: y(4), files: [[y(1), 'c14_coro.lua']] });
    b.src([[c1 + 0.1, [2, 3, 4, 5, 6, 7, 8, 9].map(row), [[2, y(1, '交出') - 0.1, y(2) - 0.05], [6, y(2) - 0.05, j], [7, j, c2]]]], { x: 120, y: 170, w: 1680, size: 32, kind: 'lua' });
    W3.forEach((w, i) => {
      const X = 120 + i * 420, a = y(1, w) - 0.15;
      b.box(X, 590, 380, 110, w, { style: 'lav', size: 52, mono: true }).show(a, Infinity, { dy: -30 }); b.sfx('blip', a, 0.35, -0.3 + i * 0.3);
      b.line(`M${X + 190},704 L${X + 190},756`, { w: 6 }).show(up + i * 0.35, Infinity, 0.25);
      b.box(X, 766, 380, 110, w.toUpperCase(), { style: 'navy', size: 52, mono: true }).show(up + 0.15 + i * 0.35, j + 0.12, { dy: -30, out: 0.05 }); b.sfx('tick', up + 0.15 + i * 0.35, 0.35, -0.3 + i * 0.3);
    });
    b.box(120, 766, 1220, 110, 'LUA IS SMALL', { style: 'navy', size: 60, mono: true }).show(j, Infinity, { d: 0.12 }); b.sfx('chime', j, 0.35);
    b.text(1380, 616, '生产者交出', { size: 42 }).show(y(1, '交出')); b.text(1380, 792, '消费者改写', { size: 42 }).show(up);
  }

  // ── ① 接力：控制在两边来回；普通调用只有一个来回（y4–y10）──
  {
    const c1 = y(4) - 0.35, c2 = y(8) - 0.35, c3 = y(12) - 0.35;
    const b = board('coro', { from: c1, to: c3, back: c3 + 0.35, files: [[y(4), 'c14_coro.lua'], [y(8), '']] });
    const Y1 = 300, Y2 = 600, H = 130, X0 = 330, P = [['交出 lua', 1], ['LUA', 0], ['交出 is', 1], ['IS', 0], ['交出 small', 1], ['SMALL', 0]], W = 226, STEP = 246;
    const t0 = y(4) + 0.4, dt = (e(5) + 0.1 - t0) / 6, tt = (i) => t0 + i * dt;
    b.text(120, Y1 + 40, '消费者', { size: 42 }).show(c1 + 0.15, c2); b.text(120, Y2 + 40, '生产者', { size: 42 }).show(c1 + 0.15, c2);
    P.forEach(([x, k], i) => {
      const X = X0 + i * STEP, Y = k ? Y2 : Y1;
      b.box(X, k ? Y1 : Y2, W, H, k ? '等着' : '停着', { style: 'plain', dash: true, size: 34 }).show(tt(i) + 0.1, c2);
      b.box(X, Y, W, H, x, { style: 'navy', size: 38 }).show(tt(i), c2, { d: 0.3 }).paint([[0, 'navy'], [tt(i + 1), 'lav']]);
      if (i < 5) { const n = P[i + 1][1]; b.line(k ? `M${X + W - 40},${Y2 - 6} L${X + W - 40},${(Y1 + H + Y2) / 2} L${X + STEP + 40},${(Y1 + H + Y2) / 2} L${X + STEP + 40},${Y1 + H + 10}` : `M${X + W - 40},${Y1 + H + 6} L${X + W - 40},${(Y1 + H + Y2) / 2} L${X + STEP + 40},${(Y1 + H + Y2) / 2} L${X + STEP + 40},${Y2 - 10}`, { color: 'red', w: 6 }).show(tt(i + 1) - 0.3, c2, 0.35); void n; }
      b.sfx('tick', tt(i), 0.35, k ? 0.3 : -0.3);
    });
    b.text(120, 180, '控制在两边来回', { size: 44 }).show(c1 + 0.3, c2);
    clear(b.box(X0 - 18, Y2 - 18, 6 * STEP + 16, H + 36, '', { bw: 6 })).show(y(6) - 0.1, c2, { d: 0.3 });
    b.text(120, 806, '协程', { size: 92 }).show(y(7) - 0.1, c2, { dy: 24 });
    b.gloss(380, 822, 900, '协程', '能在半路停下，过后再接着走的执行过程', y(6) + 0.2, c2);
    b.sfx('chime', y(7), 0.35);
    // 普通调用与协程，左右对照。每条竖线是一方，粗块是它正在走的那一段
    const pan = (x, name, segs, t1, t2, lab) => {
      const w = 820, L_ = x + 60, R_ = x + 480, SW = 280, top = 300, unit = 76;
      b.box(x, 176, w, 760, '', { style: 'plain', bw: 3 }).show(t1 - 0.1); b.text(x + 32, 190, name, { size: 46 }).show(t1);
      b.text(L_, 256, '调用方', { size: 32, w: SW, color: DIM }).show(t1 + 0.1); b.text(R_, 256, lab, { size: 32, w: SW, color: DIM }).show(t1 + 0.1);
      const total = segs.reduce((a, q) => a + q[1], 0); let u = 0, prev = null;
      segs.forEach(([k, len, tx], i) => {
        const Y = top + u * unit, at = t1 + 0.4 + (u / total) * (t2 - t1 - 0.4), z = t1 + 0.4 + ((u + len) / total) * (t2 - t1 - 0.4);
        const o = b.box(k ? R_ : L_, Y, SW, len * unit - 10, tx || '', { style: k ? 'navy' : 'lav', size: 34 }).show(at, Infinity, { d: 0.12 });
        b.tick((t) => { o.e.style.clipPath = `inset(0 0 ${(100 * (1 - clamp((t - at) / Math.max(0.15, z - at)))).toFixed(1)}% 0)`; });
        if (prev != null) { b.line(k ? `M${L_ + SW + 4},${Y - 4} L${R_ - 10},${Y - 4}` : `M${R_ - 4},${Y - 4} L${L_ + SW + 10},${Y - 4}`, { color: 'red', w: 6, top: true }).show(at - 0.1, Infinity, 0.2); b.sfx('tick', at, 0.35, k ? 0.3 : -0.3); }
        prev = k; u += len;
      });
    };
    pan(120, '普通的函数调用', [[0, 1, '调用'], [1, 5, '一直走到返回'], [0, 1.6, '接着走']], y(8) - 0.05, y(9, '调用方'), '被调用的函数');
    pan(980, '协程', [[0, 1, '唤醒'], [1, 1.4, '走一段，停下'], [0, 1, '再唤醒'], [1, 1.4, '接着走，停下'], [0, 1, '再唤醒'], [1, 1.4, '走到返回'], [0, 0.4, '']], y(10) - 0.4, e(10) - 0.5, '协程');
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('whoosh', c2 + 0.1, 0.3);
  }

  // ── ② resume 与 yield 的来回（y12–y22）──
  {
    const c1 = y(12) - 0.35, c2 = y(23) - 0.35;
    const b = board('coro', { from: c1, to: c2, back: c2 + 0.35, files: [[y(12), 'lcorolib.c']] });
    b.src([
      [y(12, '包成') - 0.2, [[96, 'static int luaB_cocreate (lua_State *L) {'], [99, '  NL = lua_newthread(L);']], [[1, y(12, '包成'), y(13)]]],
      [y(14) - 0.05, [[57, 'static int luaB_coresume (lua_State *L) {'], [60, '  r = auxresume(L, co, lua_gettop(L) - 1);']], [[1, y(14, '走') - 0.1, e(14)]]],
      [y(15, 'coroutine') - 0.3, [[113, 'static int luaB_yield (lua_State *L) {'], [114, '  return lua_yield(L, lua_gettop(L));']], [[1, y(15, 'coroutine'), e(15)]]],
      [y(16) - 0.05, [[67, 'lua_pushboolean(L, 1);'], [68, 'lua_insert(L, -(r + 1));'], [69, 'return r + 1;  /* return true + \'resume\' returns */']], [[0, y(16, '第一') - 0.1, y(17)], [2, y(17, '交出') - 0.2, e(17)]]],
    ], { x: 120, y: 800, w: 1680, size: 30, until: y(19) - 0.4 });
    const LX = 370, RX = 1550, run = y(14, '走') - 0.1, yl = y(15, 'coroutine') - 0.1, r2 = y(18) - 0.1, z = y(19) - 0.15, S = y(21) - 0.15;
    b.box(120, 176, 500, 92, '调用方', { style: 'white', size: 46 }).show(c1 + 0.15);
    b.box(1300, 176, 500, 92, '协程', { style: 'navy', size: 46 }).show(y(12, '包成') - 0.1, Infinity, { dx: 60 });
    // 协程此刻的状态，写在它的名字左边
    b.box(1030, 184, 250, 76, 'suspended', { style: 'white', size: 36, mono: true }).show(y(13) - 0.1, S)
      .paint([[0, 'white'], [run + 0.4, 'navy'], [yl + 0.5, 'white'], [r2 + 0.7, 'navy']]).say([[0, 'suspended'], [run + 0.4, 'running'], [yl + 0.5, 'suspended'], [r2 + 0.7, 'running']]).e.dataset.name = 'resume 与 yield 的状态';
    b.line(`M${LX},272 L${LX},730`, { w: 5, arrow: false, color: 'rule' }).show(c1 + 0.3, Infinity, 0.6); b.line(`M${RX},272 L${RX},730`, { w: 5, arrow: false, color: 'rule' }).show(y(12, '包成') + 0.2, Infinity, 0.6);
    const msg = (Y, right, tx, t) => { b.line(right ? `M${LX + 8},${Y} L${RX - 12},${Y}` : `M${RX - 8},${Y} L${LX + 12},${Y}`, { color: 'red', w: 6 }).show(t, Infinity, 0.45); b.text(640, Y - 62, tx, { size: 40, mono: true, w: 640 }).show(t + 0.1); b.sfx('blip', t + 0.1, 0.35, right ? 0.3 : -0.3); };
    msg(350, true, 'coroutine.resume(co)', run); msg(460, false, 'coroutine.yield(45)', yl);
    // 第一次 resume 得到的返回值
    b.box(120, 492, 160, 84, 'true', { style: 'lav', size: 42, mono: true }).show(y(16, '第一') - 0.1, Infinity, { dy: -20 }); b.text(120, 582, '成没成', { size: 32, w: 160, color: DIM }).show(y(16, '第一'));
    b.box(400, 492, 160, 84, '45', { style: 'lav', size: 42, mono: true }).show(y(17, '交出') - 0.2, Infinity, { dy: -20 }); b.text(380, 582, 'yield 交出的', { size: 32, w: 200, color: DIM }).show(y(17, '交出') - 0.1);
    msg(650, true, 'coroutine.resume(co, "ok")', r2);
    b.box(1300, 682, 500, 84, 'yield 返回 "ok"', { style: 'lav', size: 42, mono: true }).show(y(18, '成了') - 0.2, Infinity, { dy: -20 });
    // wrap：把上面这一整套包成普通函数
    b.box(120, 806, 560, 104, 'coroutine.wrap(f)', { style: 'white', size: 44, mono: true }).show(z, S, { dy: 24 });
    b.line('M690,858 L850,858', { w: 6 }).show(y(19, '包成') - 0.2, S, 0.4);
    b.box(864, 806, 420, 104, '一个普通函数', { style: 'navy', size: 44 }).show(y(19, '包成'), S, { dx: -30 });
    b.text(1320, 830, '调一次 = resume 一次', { size: 42 }).show(y(20) + 0.1, S);
    // 三种状态
    const sx = [120, 740, 1360], ST = ['suspended', 'running', 'dead'], NM = ['没开始，或停着', '正在走', '走完了'], at = [S + 0.1, y(22) - 0.1, y(22, '走完') - 0.1];
    ST.forEach((x, i) => { b.box(sx[i], 800, 440, 92, x, { style: 'white', size: 44, mono: true }).show(at[i], Infinity, { dy: 24 }).paint([[0, 'navy'], [at[i + 1] || Infinity, 'white']]); b.text(sx[i], 896, NM[i], { size: 34, w: 440, color: DIM }).show(at[i] + 0.1); b.sfx('pop', at[i], 0.35, -0.3 + i * 0.3); });
    b.line('M568,826 L730,826', { color: 'red', w: 5 }).show(at[1] + 0.2, Infinity, 0.3); b.line('M732,866 L570,866', { color: 'red', w: 5 }).show(at[1] + 0.4, Infinity, 0.3); b.line('M1188,846 L1350,846', { color: 'red', w: 5 }).show(at[2] + 0.1, Infinity, 0.3);
    b.sfx('whoosh', c1 + 0.1, 0.35);
  }

  // ── ②b 一次只走一个；到不了的地方（y23–y29）──
  {
    const c1 = y(23) - 0.35, c2 = y(26) - 0.35, c3 = y(30) - 0.35;
    const b = board('coro', { from: c1, to: c3, back: c3 + 0.35, files: [[y(23), ''], [y(26), 'c14_coro.lua']] });
    const pan = (x, name, sub, at) => { b.box(x, 176, 820, 760, '', { style: 'plain', bw: 3 }).show(at, c2); b.text(x + 32, 194, name, { size: 46 }).show(at + 0.05, c2); b.text(x + 32, 262, sub, { size: 34, color: DIM }).show(at + 0.1, c2); };
    pan(120, '操作系统的线程', '几条可以同时走', c1 + 0.1); pan(980, '协程', '一次只走一条', y(24) - 0.2);
    const LY = [350, 540, 730], LEN = 756, a0 = c1 + 0.5, a1 = c2 - 0.3;
    LY.forEach((Y, i) => {
      for (const x of [152, 1012]) b.box(x, Y, LEN, 130, '', { style: 'plain', dash: true, bw: 2 }).show(x < 900 ? a0 - 0.1 : y(24), c2);
      const o = b.box(152, Y, LEN, 130, '', { style: 'navy', bw: 0 }).show(a0, c2, { d: 0.1 });
      b.tick((t) => { o.e.style.width = Math.max(1, LEN * clamp((t - a0) / (a1 - a0) * (1 - i * 0.08))).toFixed(1) + 'px'; });
    });
    const s0 = y(24) + 0.3, SW = LEN / 6, dt = (a1 - s0) / 6;
    [0, 1, 2, 0, 1, 2].forEach((lane, i) => {
      const at = s0 + i * dt, o = b.box(1012 + i * SW, LY[lane], SW, 130, '', { style: 'navy', size: 32, bw: 0, mono: true }).show(at, c2, { d: 0.1 }).paint([[0, 'navy'], [at + dt, 'lav']]);
      b.tick((t) => { o.e.style.clipPath = `inset(0 ${(100 * (1 - clamp((t - at) / dt))).toFixed(1)}% 0 0)`; });
      if (i < 5) b.line(`M${1012 + (i + 1) * SW},${LY[lane] + (lane < 2 ? 134 : -4)} L${1012 + (i + 1) * SW},${LY[(lane + 1) % 3] + (lane < 2 ? -8 : 138)}`, { color: 'red', w: 6, top: true }).show(at + dt - 0.1, c2, 0.2);
      b.text(1012 + i * SW, LY[lane] + 44, 'yield', { size: 32, mono: true, w: SW }).show(Math.max(at + dt, y(25, '明明') - 0.1), c2);
      b.sfx('tick', at, 0.3, 0.3);
    });
    // 同一个 yield，放进两个 C 函数里：一个报错，一个成了
    const t2 = y(29) - 0.15;
    b.text(120, 172, 'table.sort 的比较函数里', { size: 42 }).show(c2 + 0.1);
    b.src([[c2 + 0.15, [11, 12, 13, 14].map(row), [[1, y(27) - 0.1, y(28) - 0.05], [3, y(28) - 0.05, t2]]]], { x: 120, y: 236, w: 1680, size: 30, kind: 'lua' });
    b.box(120, 448, 1680, 92, V.runs[0].out[1].replace(/\t/g, '    '), { style: 'ink', size: 38, mono: true, align: 'left' }).show(y(28, 'false') - 0.1, Infinity, { dy: -20 }).paint([[0, 'ink']]);
    // 让出要穿过 table.sort 那一层，被挡住
    const er = y(28, '跨过') - 0.2;
    [['resume', 'white'], ['table.sort', 'ink'], ['比较函数', 'white'], ['yield', 'navy']].forEach(([x, st], i) => b.box(120 + i * 440, 640, 360, 110, x, { style: st, size: 44, mono: /[a-z]/.test(x) }).show(y(27) + 0.1 + i * 0.35, t2 - 0.25, { dx: -30 }));
    [0, 1, 2].forEach((i) => b.line(`M${486 + i * 440},695 L${552 + i * 440},695`, { w: 6 }).show(y(27) + 0.35 + i * 0.35, t2 - 0.25, 0.2));
    b.line('M1620,756 L1620,850 L960,850', { color: 'red', w: 7, arrow: false }).show(er, t2 - 0.25, 0.5); b.box(936, 770, 24, 160, '', { style: 'ink' }).show(er - 0.2, t2 - 0.25); b.text(560, 822, 'C 调用的边界', { size: 42, w: 356, align: 'right', color: INK }).show(er - 0.1, t2 - 0.25);
    b.text(120, 572, 'pcall 里', { size: 42 }).show(t2);
    b.src([[t2 + 0.05, [16, 17, 18, 19, 20].map(row), [[1, t2 + 0.4, y(29, '里面') - 0.1], [4, y(29, '里面') - 0.1, c3 - 0.2]]]], { x: 120, y: 636, w: 1680, size: 30, kind: 'lua' });
    b.box(120, 884, 1680, 72, V.runs[0].out[2].replace(/\t/g, '    '), { style: 'navy', size: 38, mono: true, align: 'left' }).show(y(29, '里面') + 0.1, Infinity, { dy: -20 });
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('whoosh', c2 + 0.1, 0.3); b.sfx('error', y(28, 'false') - 0.1, 0.4); b.sfx('chime', y(29, '里面') + 0.1, 0.4);
  }

  // ── ②c 停下时要留住什么：lua_State 与 global_State（y30–y37）──
  {
    const c1 = y(30) - 0.35, c2 = y(38) - 0.35, nm = y(34) + 0.1, more = y(35) - 0.1, g1 = y(36) - 0.15;
    const b = board('coro', { from: c1, to: c2, back: c2 + 0.35, files: [[y(30), ''], [y(34), 'lstate.h']] });
    const CXS = [120, 700, 1280], W = 520, TY = 176, HH = 470;
    const want = [y(31) - 0.05, y(31, '调用') - 0.15, y(32) + 0.1];
    CXS.forEach((X, c) => {
      const at = c ? more + (c - 1) * 0.35 : c1 + 0.15, k = c ? (n) => at + 0.1 + n * 0.08 : (n) => want[n];
      b.box(X, TY, W, HH, '', { style: 'white', bw: 4 }).show(at, Infinity, { dy: c ? 30 : 0 });
      const ti = b.text(X + 26, TY + 14, ['一个协程', '另一个协程', '主程序'][c], { size: 42 }).show(at + 0.05); if (!c) ti.say([[0, '一个协程']]);
      b.text(X + 250, TY + 22, 'lua_State', { size: 34, mono: true, w: 246, align: 'right' }).show(c ? at + 0.1 : nm);
      ['', '', ''].forEach((_, i) => b.box(X + 26, TY + 86 + i * 104, 150, 94, [['w', '2', '"lua"'], ['i', 'v', ''], ['out', 'co', '']][c][i], { style: 'white', size: 36, mono: true }).show(k(0) + i * 0.08).paint(c ? [[0, 'white']] : [[0, 'lav'], [want[1], 'white']]));
      for (let i = 0; i < 2; i++) {
        b.box(X + 200, TY + 86 + i * 156, 294, 146, '', { style: 'white', bw: 3 }).show(k(1) + i * 0.12).paint(c ? [[0, 'white']] : [[0, 'lav'], [want[2], 'white']]);
        b.text(X + 220, TY + 96 + i * 156, '第 ' + (i + 1) + ' 层', { size: 34 }).show(k(1) + i * 0.12);
        const at2 = [[3, 5], [4, 2], [2, 4]][c][i];
        for (let n = 0; n < 6; n++) b.box(X + 220 + n * 43, TY + 164 + i * 156, 36, 40, '', { style: n < at2 ? 'navy' : 'plain', bw: 2 }).show(k(2) + i * 0.15 + n * 0.04);
      }
      b.text(X + 26, TY + 404, 'Lua 栈', { size: 32, color: DIM }).show(c ? k(0) : nm + 0.3); b.text(X + 200, TY + 404, 'CallInfo 链', { size: 32, color: DIM }).show(c ? k(1) : nm + 0.4);
    });
    // 三样东西各是什么，用大字写在旁边，讲到结构时换成源码
    b.text(700, 196, '停下时，要留住什么？', { size: 60 }).show(c1 + 0.2, nm - 0.1);
    [['局部变量', 0], ['调用到了哪一层', 1], ['每一层走到了哪条指令', 2]].forEach(([x, i]) => { b.box(700, 320 + i * 112, 1100, 96, x, { style: 'navy', size: 46, align: 'left' }).show(want[i], nm - 0.1, { dx: 40 }).paint([[0, 'navy'], [want[i + 1] || y(33), 'lav']]); b.sfx('blip', want[i], 0.35, -0.2 + i * 0.2); });
    b.box(120, 700, 1680, 110, '基本类型里的 thread，就是协程', { style: 'sheet', size: 48 }).show(y(33) + 0.1, g1 - 0.1, { dy: 24 });
    b.src([[nm, [[285, 'struct lua_State {'], [288, '  TStatus status;'], [289, '  StkIdRel top;  /* first free slot in the stack */'], [291, '  CallInfo *ci;  /* call info for current function */'], [293, '  StkIdRel stack;  /* stack base */']], [[0, nm + 0.3, more - 0.1]]]], { x: 700, y: 196, w: 1100, size: 28, until: more - 0.1 });
    // 所有协程共用的一份
    b.box(120, 740, 1680, 206, '', { style: 'white', bw: 5 }).show(g1, Infinity, { dy: 40 });
    ['全局表', '字符串表', '垃圾回收器'].forEach((x, i) => { const a = y(36, x) - 0.15; b.box(150 + i * 550, 826, 520, 96, x, { style: 'navy', size: 44 }).show(a, Infinity, { dy: 24 }).paint([[0, 'navy'], [y(37) + 0.2, 'lav']]); b.sfx('pop', a, 0.35, -0.3 + i * 0.3); });
    b.text(150, 758, 'global_State', { size: 42, mono: true }).show(y(37, 'global') - 0.2); b.text(1200, 760, '所有协程共用一份', { size: 40, w: 570, align: 'right' }).show(y(37, '所有') - 0.1);
    CXS.forEach((X, i) => b.line(`M${X + W / 2},650 L${X + W / 2},732`, { w: 6 }).show(y(37, '所有') - 0.1 + i * 0.12, Infinity, 0.35));
    b.sfx('whoosh', c1 + 0.1, 0.3); b.sfx('chime', y(33) + 0.1, 0.3); b.sfx('whoosh', more, 0.3); b.sfx('thud', g1, 0.35);
  }

  // C 栈在左，协程自己保存的东西在右。levels：[[文字, 进场, 被丢下的时刻, 副文字]…]，从栈底往上
  const CX = 120, CW = 800, RX = 980, RW = 820, LV = (i) => 862 - i * 82, LH = 74;
  const stage = (b, t, right) => {
    b.box(CX, 346, CW, 600, '', { style: 'plain', bw: 3 }).show(t); b.text(CX + 28, 360, 'C 栈', { size: 42, color: INK }).show(t + 0.1);
    b.box(RX, 346, RW, 600, '', { style: 'white', bw: 3 }).show(t + 0.1); b.text(RX + 28, 360, right, { size: 42 }).show(t + 0.2);
  };
  const layer = (b, i, tx, at, drop, q = {}) => {
    const x = CX + 150, w = CW - 180;
    const o = b.box(x, LV(i), w, LH, tx, { style: q.style || 'ink', size: 36, mono: q.mono !== false }).show(at, drop == null ? Infinity : drop, { d: 0.3, dy: -40, out: 0.35 });
    if (drop != null && !q.quiet) b.box(x, LV(i), w, LH, '', { style: 'plain', dash: true, bw: 2 }).show(drop + 0.1, q.ghost || Infinity);
    b.sfx('thud', at, 0.3, -0.3); return o;
  };
  const flag = (b, i, at, z = Infinity) => { b.box(CX + 20, LV(i) + 8, 118, LH - 16, '跳转点', { style: 'white', size: 32 }).show(at, z, { dx: -30 }); };
  // 跳回去：从最上面那层绕到右侧，再落到 resume 上（控制流，红线）
  const jump = (b, i, j, at, z = Infinity) => b.line(`M${CX + CW - 30},${LV(i) + LH / 2} L${CX + CW - 12},${LV(i) + LH / 2} L${CX + CW - 12},${LV(j) + LH / 2} L${CX + CW - 26},${LV(j) + LH / 2}`, { color: 'red', w: 7, top: true }).show(at, z, 0.6);

  // ── ③ 停下与醒来（y38–y51）──
  {
    const c1 = y(38) - 0.35, c2 = T('y51b') - 0.3;
    const b = board('coro', { from: c1, to: c2, back: c2 + 0.3, files: [[y(38), 'ldo.c']] });
    const yd = y(40, 'coroutine') - 0.1, st = y(42, '状态') - 0.1, nv = y(42, '记下') - 0.1, thr = y(43) + 0.2, jp = y(44) + 0.1, drop = y(45, '整个') - 0.1, keep = y(46) - 0.1, only = y(47) - 0.05, again = y(48) + 0.1, fin = y(49, '收尾') - 0.3, ret = y(50, '成为') - 0.2, on = y(51) - 0.05;
    stage(b, c1 + 0.15, '协程自己的 lua_State');
    layer(b, 0, '调用方', c1 + 0.4, null, { mono: false }); layer(b, 1, 'lua_resume', y(38) + 0.1); flag(b, 1, y(39, '跳转') - 0.2);
    layer(b, 2, 'luaV_execute', y(38, '运行') - 0.1, drop, { ghost: on }); layer(b, 3, 'coroutine.yield', yd, drop, { ghost: on });
    jump(b, 3, 1, jp, drop + 0.6);
    layer(b, 2, 'luaV_execute', on + 0.2);
    // 右：它自己的栈
    b.text(RX + 40, 430, 'Lua 栈', { size: 34, color: DIM }).show(c1 + 0.4);
    ['w', '2', ''].forEach((x, i) => b.box(RX + 40, 480 + i * 104, 240, 96, x, { style: 'white', size: 44, mono: true }).show(c1 + 0.45 + i * 0.08));
    const arg = b.box(RX + 40, 688, 240, 96, '参数', { style: 'navy', size: 38 }).show(y(38, '参数') - 0.1, yd - 0.1, { dx: -500, d: 0.7 }); void arg;
    b.box(RX + 40, 688, 240, 96, '"lua"', { style: 'lav', size: 40, mono: true }).show(yd + 0.3, ret - 0.1);
    b.box(RX + 40, 688, 240, 96, '参数', { style: 'navy', size: 38 }).show(ret, Infinity, { dx: -500, d: 0.7 });
    b.text(RX + 40, 792, 'yield 的返回值', { size: 34 }).show(ret + 0.5);
    b.text(RX + 340, 430, 'CallInfo 链', { size: 34, color: DIM }).show(c1 + 0.4);
    const ci = (Y, name, a, z, p0, p1, t1, t2) => {
      b.box(RX + 340, Y, 440, 128, '', { style: 'white', bw: 3 }).show(a, z); b.text(RX + 364, Y + 12, name, { size: 36 }).show(a, z);
      for (let k = 0; k < 8; k++) b.box(RX + 364 + k * 50, Y + 74, 42, 30, '', { style: 'white', bw: 2 }).show(a, z).paint([[0, k < p0 ? 'navy' : 'plain'], [k >= p0 && k < p1 ? t1 + (k - p0) / Math.max(1, p1 - p0) * (t2 - t1) : Infinity, 'navy']]);
    };
    ci(480, '协程的主函数', c1 + 0.5, Infinity, 0, 4, y(38, '运行'), yd - 0.2);
    // 醒来以后主函数接着往下走
    for (let k = 4; k < 8; k++) b.box(RX + 364 + k * 50, 554, 42, 30, '', { style: 'navy', bw: 2 }).show(on + 0.7 + (k - 4) * 0.4);
    b.box(RX + 340, 626, 440, 128, '', { style: 'white', bw: 3 }).show(yd + 0.1, fin + 0.5); b.text(RX + 364, 638, 'coroutine.yield', { size: 36 }).show(yd + 0.1, fin + 0.5); b.text(RX + 364, 694, 'C 函数，停在这里', { size: 32, color: DIM }).show(yd + 0.1, fin + 0.5);
    b.box(RX + 40, 852, 740, 76, '状态：正在走', { style: 'sheet', size: 38 }).show(c1 + 0.6).paint([[0, 'sheet'], [st, 'navy'], [thr, 'lav'], [again + 0.6, 'sheet']]).say([[0, '状态：正在走'], [st, '状态：暂停'], [nv, '状态：暂停，交出 1 个值'], [again + 0.6, '状态：正在走']]).e.dataset.name = '协程状态';
    clear(b.box(RX - 10, 336, RW + 20, 620, '', { bw: 9 })).show(keep, again, { d: 0.3 });
    b.text(CX + 180, LV(3) + 14, '丢下了', { size: 40, color: DIM }).show(drop + 0.5, on);
    const [, , back3] = b.src([
      [y(38) + 0.1, [[986, 'status = luaD_rawrunprotected(L, resume, &nargs);']], [[0, y(38, '保护') - 0.1, e(39)]]],
      [yd + 0.1, [[1021, 'L->status = LUA_YIELD;'], [1022, 'ci->u2.nyield = nresults;  /* save number of results */'], [1031, 'luaD_throw(L, LUA_YIELD);']], [[0, st, nv], [1, nv, thr], [2, thr, drop]]],
      [again, [[926, 'L->status = LUA_OK;  /* mark that it is running (again) */'], [942, "luaD_poscall(L, ci, n);  /* finish 'luaD_call' */"], [944, 'unroll(L, NULL);  /* run continuation */']], [[0, again + 0.3, fin], [1, fin, on], [2, on, c2 - 0.4]]],
    ], { x: 120, y: 158, w: 1680, size: 28 });
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('pop', y(39, '跳转') - 0.2, 0.35, -0.3); b.sfx('tick', st, 0.4, 0.3); b.sfx('drive', jp, 0.45); b.sfx('error', drop, 0.3, -0.3); b.sfx('chime', keep, 0.35, 0.3); b.sfx('blip', ret, 0.35, 0.3);
    back3.el.classList.add('resume-path');   // tools/check_layout.js 据此确认恢复过程的源码不提前切走
    void only;
  }

  // ── ④ table.sort 为什么不行，pcall 为什么行（y52–y62）──
  {
    const c1 = y(52) - 0.3, c2 = y(58) - 0.35, c3 = y(63) - 0.35;
    const b = board('coro', { from: c1, to: c3, back: c3 + 0.35, files: [[y(52), 'ltablib.c'], [y(55), 'lstate.h'], [y(57), 'ldo.c'], [y(58), 'lbaselib.c']] });
    const lost = y(54, '一丢') - 0.1, num = y(55, '几层') - 0.3, one = y(56, '一层') - 0.4, chk = y(57) + 0.1, err = y(57, '报错') - 0.1;
    stage(b, c1 + 0.12, '协程自己的 lua_State');
    layer(b, 0, '调用方', c1 + 0.2, null, { mono: false }); layer(b, 1, 'lua_resume', c1 + 0.25); flag(b, 1, c1 + 0.3);
    const up = [['luaV_execute', 2], ['table.sort', 3], ['luaV_execute', 4], ['coroutine.yield', 5]];
    up.forEach(([x, i], k) => { const o = layer(b, i, x, c1 + 0.35 + k * 0.12, lost, { ghost: num - 0.2 }); if (k === 1) o.say([[0, x], [y(53, '一半') - 0.4, 'table.sort　排到一半']]).paint([[0, 'ink'], [y(53, '一半') - 0.4, 'navy']]); layer(b, i, x, num - 0.1, c2, { quiet: true }); });
    b.text(CX + 180, LV(3) + 14, '排到一半的进度，跟着没了', { size: 38, color: DIM }).show(lost + 0.4, num - 0.2);
    clear(b.box(CX + 136, LV(5) - 10, CW - 152, 4 * 82 + 6, '', { bw: 6 })).show(y(52, '丢下') - 0.2, y(53), { d: 0.25 });
    b.text(RX + 40, 430, 'CallInfo 链', { size: 34, color: DIM }).show(c1 + 0.5, num - 0.2);
    ['协程的主函数', 'table.sort', '比较函数', 'coroutine.yield'].forEach((x, i) => b.box(RX + 40, 480 + i * 96, 740, 86, x, { style: 'white', size: 38, mono: /[a-z]/.test(x) }).show(c1 + 0.5 + i * 0.12, num - 0.2).paint([[0, 'white'], [lost + 0.3, i === 1 ? 'lav' : 'white']]));
    b.text(RX + 40, 872, '还知道停在 table.sort，却接不上了', { size: 38 }).show(lost + 0.6, num - 0.2);
    b.text(RX + 40, 440, '不能让出的 C 调用', { size: 44 }).show(num, c2 + 0.1);
    b.box(RX + 40, 510, 740, 200, '0', { style: 'white', size: 120, mono: true }).show(num + 0.1, c2 + 0.1).paint([[0, 'white'], [one, 'navy']]).say([[0, '0'], [one, '1']]);
    b.text(RX + 40, 728, 'table.sort → 比较函数', { size: 38, w: 740, color: DIM }).show(one, c2 + 0.1);
    b.box(RX + 40, 806, 740, 104, '不是 0，yield 报错', { style: 'ink', size: 44 }).show(Math.min(err, y(57) + 0.4), c2 + 0.1, { dy: 24 });
    // pcall：C 栈照样丢，但它事先留下了一个续接函数
    const reg = y(59, '登记') - 0.2, dr = y(60) - 0.15, call = y(60, '调用') - 0.1, ok = y(62) + 0.1;
    const up2 = [['luaV_execute', 2], ['pcall', 3], ['luaV_execute', 4], ['coroutine.yield', 5]];
    up2.forEach(([x, i], k) => layer(b, i, x, c2 + 0.5 + k * 0.12, dr, { ghost: call }));
    b.text(RX + 40, 430, 'CallInfo 链', { size: 34, color: DIM }).show(c2 + 0.5);
    b.box(RX + 40, 480, 740, 100, '协程的主函数', { style: 'white', size: 40 }).show(c2 + 0.6);
    b.box(RX + 40, 594, 740, 190, '', { style: 'white', bw: 4 }).show(c2 + 0.7).paint([[0, 'white'], [reg, 'lav'], [ok + 1.5, 'white']]); b.text(RX + 66, 608, 'pcall', { size: 42, mono: true }).show(c2 + 0.7);
    b.box(RX + 66, 676, 688, 88, '续接函数：finishpcall', { style: 'navy', size: 42 }).show(reg, Infinity, { dy: -24 });
    b.gloss(RX + 40, 808, 740, '续接函数', 'C 函数事先登记好的后半段', reg + 0.2, Infinity);
    layer(b, 2, 'finishpcall', call);
    b.line(`M${RX + 60},720 L${RX - 30},720 L${RX - 30},${LV(2) + LH / 2} L${CX + CW - 22},${LV(2) + LH / 2}`, { color: 'red', w: 7, top: true }).show(call + 0.1, Infinity, 0.5);
    b.text(CX + 180, LV(3) + 12, '接着往下做', { size: 40 }).show(call + 0.5);
    b.src([
      [c1 + 0.3, [[282, 'lua_call(L, 2, 1);      /* call function */']], [[0, y(53) + 0.2, lost]]],
      [num, [[97, '** 16 bits counts the number of non-yieldable calls in the stack.'], [104, '#define yieldable(L)\t\t(((L)->nCcalls & 0xffff0000) == 0)']], [[0, num + 0.3, one], [1, one, chk - 0.1]]],
      [chk, [[1015, 'if (l_unlikely(!yieldable(L))) {'], [1017, '    luaG_runerror(L, "attempt to yield across a C-call boundary");']], [[0, chk + 0.2, err], [1, err, c2 - 0.1]]],
      [c2 + 0.4, [[480, 'status = lua_pcallk(L, lua_gettop(L) - 2, LUA_MULTRET, 0, 0, finishpcall);']], [[0, y(61) - 0.1, ok + 1.6]]],
    ], { x: 120, y: 186, w: 1680, size: 32 });
    b.sfx('error', lost, 0.35, -0.3); b.sfx('tick', one, 0.45, 0.3); b.sfx('error', err, 0.4, 0.3); b.sfx('pop', reg, 0.4, 0.3); b.sfx('drive', call + 0.1, 0.35); b.sfx('chime', ok, 0.4);
  }
  // ── ⑤ 两个 true 各是谁给的；程序一直在造新的对象（y63–y67）──
  {
    const c1 = y(63) - 0.35, c2 = y(66) - 0.35, end = L.scenes.find((x) => x.id === 'coro').end;
    const b = board('coro', { from: c1, to: end, back: Infinity, hold: true, files: [[y(63), 'c14_coro.lua'], [y(66), '']] });
    const p1 = y(63, 'true') - 0.1, p2 = y(63, 'resumed') - 0.1, o1 = y(64, 'true') - 0.1, pr = y(65, 'true') - 0.1;
    b.src([[c1 + 0.1, [17, 18, 19, 20, 21].map(row), [[1, p1 - 0.2, o1 - 0.2], [4, o1 - 0.2, c2]]]], { x: 120, y: 170, w: 1680, size: 30, kind: 'lua', until: c2 });
    b.box(120, 440, 1680, 330, '', { style: 'white', bw: 5 }).show(y(64) - 0.1, c2); b.text(150, 456, 'resume 返回的', { size: 40 }).show(y(64) - 0.05, c2);
    b.box(150, 530, 420, 200, 'true', { style: 'navy', size: 72, mono: true }).show(o1, c2, { dy: -30 }).paint([[0, 'navy'], [pr, 'lav']]);
    b.box(620, 476, 1150, 270, '', { style: 'sheet', bw: 4 }).show(c1 + 0.3, c2); b.text(650, 488, 'pcall 返回的', { size: 40 }).show(c1 + 0.35, c2);
    [['true', p1, 420], ['resumed', p2, 640]].forEach(([x, a, w], i) => { b.box(650 + i * 450, 556, w, 164, x, { style: 'navy', size: 72, mono: true }).show(a, c2, { dy: -30 }).paint([[0, 'navy'], [pr, 'lav']]); b.sfx('blip', a, 0.4, i * 0.3); });
    b.box(120, 820, 1680, 110, V.runs[0].out[3].replace(/\t/g, '    '), { style: 'navy', size: 60, mono: true, align: 'left' }).show(pr, c2, { dy: 24 });
    b.sfx('blip', o1, 0.4, -0.3); b.sfx('chime', pr, 0.4);
    // 对象一格一格铺满屏幕，没有一格被拿走
    const N = ['表', '闭包', '协程'], C = 14, R = 6, rnd = seeded(1313), t0 = y(66) - 0.15, t1 = y(67) - 0.2;
    const order = Array.from({ length: C * R }, (_, i) => i).sort((a, b2) => a - b2 + (rnd() - 0.5) * 22);
    order.forEach((cell, n) => {
      const kind = n < 3 ? n : Math.floor(rnd() * 3), a = n < 3 ? y(66, N[n]) - 0.1 : lerp(y(66, '程序') - 0.1, t1, Math.pow((n - 3) / (C * R - 4), 0.75));
      b.box(120 + (cell % C) * 120.6, 176 + Math.floor(cell / C) * 104, 112, 95, N[kind], { style: ['white', 'lav', 'navy'][kind], size: 34 }).show(a, Infinity, { d: 0.25, dy: -16 });
      if (n < 3 || n % 9 === 0) b.sfx('tick', a, 0.3, -0.4 + 0.8 * (cell % C) / C);
    });
    b.box(120, 822, 1680, 116, '亲手释放过的：0 个', { style: 'ink', size: 52 }).show(y(67) + 0.1, Infinity, { dy: 30 }); b.sfx('thud', y(67) + 0.1, 0.4);
    void t0;
  }
}
