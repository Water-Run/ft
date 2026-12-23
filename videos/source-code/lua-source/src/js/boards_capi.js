// 第 15 章的整屏画面：左边总是 C（黑），右边总是 Lua（深蓝），两边之间只有一个虚拟栈。
function boardsCapi() {
  const y = (n, w) => (w ? T('a' + n, w) : T('a' + n)), e = (n) => Tend('a' + n), end = L.scenes.find((x) => x.id === 'capi').end;
  const clear = (o) => { o.e.style.background = 'transparent'; return o; };

  // ── ① 两边，和中间的虚拟栈（a1–a8）──
  {
    const c1 = y(1) - 0.3, c2 = y(9) - 0.35, sp = y(2) - 0.35, vs = y(7) - 0.15;
    const b = board('capi', { from: c1, to: c2, back: c2 + 0.35, files: [[y(1), ''], [y(6), 'lobject.h'], [y(7), 'lapi.c']] });
    // 先是 Lua 库整个嵌在宿主程序里，再拉开成左右两边
    b.box(120, 176, 1680, 770, '', { style: 'white', bw: 6 }).show(c1 + 0.12).move([[sp, { w: 500 }, 0.8]]).e.style.borderColor = INK;
    b.text(150, 194, '宿主程序，用 C 写', { size: 46, color: INK }).show(c1 + 0.2);
    b.box(620, 330, 680, 460, '', { style: 'white', bw: 6 }).show(y(1, '嵌进') - 0.6, Infinity, { dy: -60 }).move([[sp, { x: 1300, y: 176, w: 500, h: 770 }, 0.8]]);
    b.text(650, 348, 'Lua，一个 C 库', { size: 46 }).show(y(1, '嵌进') - 0.5, Infinity, { dy: -60 }).move([[sp, { x: 1330, y: 194 }, 0.8]]);
    // 互相调用
    b.box(1340, 290, 420, 100, 'Lua 的函数', { style: 'navy', size: 42 }).show(y(2, '调用') - 0.4, vs); b.box(160, 290, 420, 100, '宿主', { style: 'ink', size: 42 }).show(sp + 0.6, vs);
    b.line('M632,340 L1288,340', { color: 'red', w: 7 }).show(y(2, '调用') - 0.1, vs, 0.6); b.text(640, 276, '调用', { size: 40, w: 640 }).show(y(2, '调用') + 0.1, vs);
    b.box(1340, 420, 420, 100, 'Lua 代码', { style: 'navy', size: 42 }).show(y(3) + 0.1, vs); b.box(160, 420, 420, 100, 'C 写的函数', { style: 'ink', size: 42 }).show(y(3, '宿主') - 0.2, vs);
    b.line('M1288,470 L632,470', { color: 'red', w: 7 }).show(y(3, '调用') - 0.1, vs, 0.6); b.text(640, 406, '调用', { size: 40, w: 640 }).show(y(3, '调用') + 0.1, vs);
    // 值在两边来回
    const t4 = y(4) + 0.1, v = b.box(650, 566, 200, 104, '值', { style: 'navy', size: 46 }).show(t4, y(6) + 0.2).paint([[0, 'navy'], [y(5) - 0.05, 'lav']]); v.move([[t4 + 0.3, { x: 1070 }, 0.8], [t4 + 1.3, { x: 650 }, 0.8], [t4 + 2.3, { x: 850 }, 0.6]]);
    // 类型：C 的变量认死一种，Lua 的变量什么都装
    const t5 = y(5) - 0.05, lu = y(5, 'Lua') - 0.1;
    b.box(160, 566, 420, 104, 'lua_Integer a', { style: 'white', size: 42, mono: true }).show(t5, vs).e.style.color = INK; b.text(160, 680, '只能装整数', { size: 38, w: 420, color: INK }).show(t5 + 0.3, vs);
    b.box(1340, 566, 420, 104, 'x = 42', { style: 'white', size: 42, mono: true }).show(lu, vs).say([[0, 'x = 42'], [lu + 0.7, 'x = "counter"'], [lu + 1.4, 'x = {}']]); b.text(1340, 680, '什么都能装', { size: 38, w: 420 }).show(lu + 0.2, vs);
    // TValue 不出门
    const t6 = y(6) - 0.05, no = y(6, '不交给') - 0.1;
    b.box(1340, 770, 300, 110, 'TValue', { style: 'navy', size: 44, mono: true }).show(t6, vs); b.box(1640, 770, 120, 110, '标签', { style: 'lav', size: 38 }).show(t6 + 0.1, vs);
    b.line('M1330,825 L1010,825', { color: 'navy', w: 7, arrow: false }).show(no - 0.2, vs, 0.4); b.box(986, 756, 24, 140, '', { style: 'ink' }).show(no, vs); b.text(620, 800, '不交给宿主', { size: 42, w: 350, align: 'right', color: INK }).show(no + 0.05, vs);
    // 虚拟栈
    b.box(700, 176, 520, 770, '', { style: 'sheet', bw: 6 }).show(vs, Infinity, { dy: 60, d: 0.6 }).e.style.borderColor = NAVY; b.text(700, 194, '虚拟栈', { size: 54, w: 520, bold: true }).show(vs + 0.15);
    b.text(730, 270, '两边只在这里交接', { size: 36, w: 460, color: DIM }).show(vs + 0.4);
    const Y = (i) => 812 - i * 116, VS = ['42', '"counter"', '函数'], pu = y(8, '压进') - 0.9, gt = y(8, '按') - 0.1;
    for (let i = 0; i < 4; i++) b.box(800, Y(i), 380, 104, '', { style: 'plain', dash: true }).show(vs + 0.3 + i * 0.06);
    VS.forEach((x, i) => {
      b.box(800, Y(i), 380, 104, x, { style: 'navy', size: 44, mono: i < 2 }).show(pu + i * 0.42, Infinity, { dx: -520, d: 0.45 }).paint([[0, 'navy'], [pu + 1.6, 'lav'], [i === 1 ? gt + 0.5 : Infinity, 'navy']]); b.sfx('tick', pu + i * 0.42, 0.4, -0.3 + i * 0.2);
      b.text(716, Y(i) + 26, String(i + 1), { size: 44, mono: true, w: 76 }).show(gt + i * 0.12);
    });
    b.line(`M730,${Y(1) + 52} L592,${Y(1) + 52}`, { w: 7, top: true }).show(gt + 0.8, Infinity, 0.4); b.box(160, Y(1), 420, 104, '取第 2 个', { style: 'ink', size: 42 }).show(gt + 1.0, Infinity, { dx: 60 });
    b.box(160, Y(0), 420, 104, '压进去', { style: 'ink', size: 42 }).show(pu - 0.2, gt - 0.1);
    b.sfx('whoosh', sp, 0.35); b.sfx('drive', y(2, '调用') - 0.1, 0.35, 0.3); b.sfx('drive', y(3, '调用') - 0.1, 0.35, -0.3); b.sfx('error', no, 0.3); b.sfx('chime', vs + 0.2, 0.35); b.sfx('blip', gt + 1.0, 0.35, -0.3);
  }

  // ── ② 一个最小的宿主：c_add(19, 23)（a9–a16）──
  {
    const c1 = y(9) - 0.35, c2 = y(17) - 0.35, reg = y(10, '注册') - 0.1, ld = y(11, '加载') + 0.3, call = y(12) + 0.1, enter = y(12, '进入') - 0.1, args = y(13, '两个') - 0.9, r1 = y(14, '19') - 0.2, r2 = y(14, '23') - 0.2, pu = y(14, '压进') - 0.4, ret = y(15) + 0.1, back = y(16) + 0.1;
    const b = board('capi', { from: c1, to: c2, back: c2 + 0.35, files: [[y(9), '06_c_api.c']] });
    b.src([
      [c1 + 0.15, [[36, 'lua_State *L = luaL_newstate();'], [44, 'luaL_openlibs(L);'], [46, 'lua_pushcfunction(L, c_add);'], [47, 'lua_setglobal(L, "c_add");'], [48, 'assert(luaL_loadstring(L, "return c_add(19, 23)") == LUA_OK);'], [50, 'assert(lua_pcall(L, 0, 1, 0) == LUA_OK);']], [[2, y(10) + 0.2, reg], [3, reg, y(11) - 0.05], [4, y(11) + 0.1, call], [5, call, enter - 0.1]]],
      [enter, [[15, 'static int c_add(lua_State *L) {'], [16, '  lua_Integer a = luaL_checkinteger(L, 1);'], [17, '  lua_Integer b = luaL_checkinteger(L, 2);'], [19, '  lua_pushinteger(L, a + b);'], [20, '  return 1;'], [21, '}']], [[1, r1 - 0.2, r2 - 0.1], [2, r2 - 0.1, pu - 0.1], [3, pu - 0.1, ret - 0.1], [4, ret, back - 0.15]]],
      [back, [[50, 'assert(lua_pcall(L, 0, 1, 0) == LUA_OK);'], [51, 'assert(lua_tointeger(L, -1) == 42);']], [[1, back + 0.6, c2 - 0.2]]],
    ], { x: 120, y: 176, w: 1150, size: 28 });
    // 真实回显，一行一行跟着栈走
    [['host-before top=0', c1 + 0.8], ['host-loaded top=1 type=function', ld + 0.6], ['c-entry top=2 arg1=19 arg2=23', args + 0.7], ['host-result top=1 value=42', back + 0.9]].forEach(([x, a], i, all) => b.box(120, 636 + i * 78, 1120, 70, x, { style: 'ink', size: 36, mono: true, align: 'left' }).show(a, Infinity, { dy: 16 }).paint([[0, 'ink'], [(all[i + 1] || [0, Infinity])[1], 'sheet']]));
    b.box(120, 520, 1120, 86, '全局变量 c_add　→　一个 C 函数', { style: 'navy', size: 40 }).show(reg + 0.3, Infinity, { dy: -20 }).paint([[0, 'navy'], [y(11), 'lav']]);
    // 栈
    b.box(1290, 176, 510, 770, '', { style: 'sheet', bw: 6 }).show(c1 + 0.2).e.style.borderColor = NAVY; b.text(1290, 190, '虚拟栈', { size: 46, w: 510, bold: true }).show(c1 + 0.25);
    const Y = (i) => 820 - i * 116; for (let i = 0; i < 5; i++) b.box(1370, Y(i), 400, 104, '', { style: 'plain', dash: true }).show(c1 + 0.3 + i * 0.05);
    const slot = (i, x, a, z, q = {}) => { b.box(1370, Y(i), 400, 104, x, { style: q.style || 'navy', size: 42, mono: q.mono }).show(a, z, { dx: q.dx == null ? -160 : q.dx, d: 0.4 }).paint(q.paint || [[0, q.style || 'navy']]); b.sfx('tick', a, 0.4, 0.3); };
    slot(0, 'c_add', y(10) + 0.4, reg + 0.2, { mono: true });
    slot(0, '主函数', ld, back, { paint: [[0, 'navy'], [call, 'lav']] }); slot(1, 'c_add', call + 0.3, back, { mono: true, style: 'ink', dx: 0 });
    const flash = (a, z) => [[0, 'lav'], [a, 'navy'], [z, 'lav']];
    slot(2, '19', args, back, { mono: true, style: 'lav', paint: flash(r1, r2) }); slot(3, '23', args + 0.3, back, { mono: true, style: 'lav', paint: flash(r2, pu) });
    ['1', '2'].forEach((x, i) => b.text(1300, Y(i + 2) + 26, x, { size: 42, mono: true, w: 64 }).show(args + 0.3 + i * 0.2, back));
    clear(b.box(1360, Y(3) - 10, 420, 240, '', { bw: 8 })).show(y(13) + 0.1, r1, { d: 0.3 });
    // 42 先压在最上面，回到宿主时落到栈底
    b.box(1370, Y(4), 400, 104, '42', { style: 'navy', size: 52, mono: true }).show(pu, Infinity, { dx: -160 }).move([[back + 0.15, { y: Y(0) }, 0.6]]); b.sfx('blip', pu, 0.45, 0.3);
    b.box(1130, Y(4) + 10, 220, 84, '1 个返回值', { style: 'white', size: 36 }).show(y(15, '表示') - 0.2, back, { dx: -30 });
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('drive', enter, 0.35, 0.3); b.sfx('whoosh', back, 0.3, 0.3); b.sfx('chime', back + 0.7, 0.35, 0.3);
  }

  // ── ③ 只看得见自己的一段；正数从 1，负数从栈顶（a17–a20）──
  {
    const c1 = y(17) - 0.35, c2 = y(21) - 0.35, own = y(17, '属于') - 0.3, pos = y(18) + 0.1, reg = y(19) + 0.1, neg = y(20) + 0.1, top = e(20) - 1.5;
    const b = board('capi', { from: c1, to: c2, back: c2 + 0.35, files: [[y(17), 'lapi.c']] });
    const CW = 262, X = (i) => 120 + i * 284, YY = 396, CE = ['…', '主函数', 'c_add', '19', '23', '42'];
    CE.forEach((x, i) => b.box(X(i), YY, CW, 150, x, { style: i > 2 ? 'lav' : 'white', size: 52, mono: i > 1 }).show(c1 + 0.15 + i * 0.07).paint([[0, 'white'], [own, i > 2 ? 'lav' : 'plain'], [i === 3 ? y(18) + 1.7 : i === 5 ? top : Infinity, 'navy'], [i === 3 ? reg : Infinity, 'lav']]));
    clear(b.box(X(3) - 14, YY - 14, 3 * 284 + 6, 178, '', { bw: 9 })).show(own, Infinity, { d: 0.35 });
    b.text(X(3) - 14, 312, 'c_add 看得见的一段', { size: 44, w: 858 }).show(own + 0.1); b.text(120, 312, '看不见：前面各层的', { size: 44, w: 830, color: DIM }).show(own + 0.3);
    b.text(120, 582, '正数下标', { size: 40 }).show(pos); b.text(120, 662, '负数下标', { size: 40 }).show(neg);
    [1, 2, 3].forEach((n) => { b.text(X(n + 2), 574, String(n), { size: 56, mono: true, w: CW }).show(pos + 0.2 + n * 0.22); b.text(X(n + 2), 654, String(n - 4), { size: 56, mono: true, w: CW }).show(neg + 0.3 + (3 - n) * 0.3); b.sfx('tick', pos + 0.2 + n * 0.22, 0.35, 0.1 * n); });
    b.text(120, 188, '寄存器的编号', { size: 40, color: DIM }).show(reg, neg - 0.2); [0, 1, 2].forEach((n) => b.box(X(n + 3), 176, CW, 84, 'R' + n, { style: 'plain', size: 44, mono: true }).show(reg + 0.1 + n * 0.12, neg - 0.2));
    b.src([
      [pos, [[60, 'if (idx > 0) {'], [61, '  StkId o = ci->func.p + idx;']], [[1, pos + 0.4, reg]]],
      [neg, [[66, 'else if (!ispseudo(idx)) {  /* negative index */'], [69, '  return s2v(L->top.p + idx);']], [[1, neg + 0.5, c2 - 0.3]]],
    ], { x: 120, y: 780, w: 1680, size: 36 });
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('chime', own, 0.3, 0.3); b.sfx('blip', top, 0.4, 0.4);
  }

  // ── ④ 标准库也是这样写成的（a21–a24）──
  {
    const c1 = y(21) - 0.35, c2 = y(29) - 0.35, lib = y(22) - 0.05, api = y(24) - 0.05, inn = y(24, '从不') - 0.1;
    const b = board('capi', { from: c1, to: c2, back: c2 + 0.35, files: [[y(21), 'ldo.c'], [y(22), 'lbaselib.c'], [y(24), 'lapi.c']] });
    b.box(120, 176, 560, 770, '', { style: 'white', bw: 6 }).show(c1 + 0.12).move([[api - 0.25, { h: 636 }, 0.4]]).e.style.borderColor = INK; b.text(150, 190, 'C 写的函数', { size: 44, color: INK }).show(c1 + 0.2);
    b.box(1240, 176, 560, 770, '', { style: 'white', bw: 6 }).show(c1 + 0.12).move([[api - 0.25, { h: 636 }, 0.4]]); b.text(1270, 190, 'Lua 代码', { size: 44 }).show(c1 + 0.2);
    b.box(760, 176, 400, 770, '', { style: 'sheet', bw: 6 }).show(c1 + 0.12).move([[api - 0.25, { h: 636 }, 0.4]]).e.style.borderColor = NAVY; b.text(760, 190, '虚拟栈', { size: 44, w: 400, bold: true }).show(c1 + 0.2);
    [['c_add', 'c_add(19, 23)', y(21) + 0.1, 276], ['luaB_print', 'print', y(23) - 0.1, 414], ['luaB_pcall', 'pcall', y(23, 'pcall') - 0.1, 552], ['luaB_coresume', 'coroutine.resume', y(23, 'coroutine') - 0.1, 690]].forEach(([c, l, a, Y], i) => {
      const L1 = b.box(1280, Y, 480, 108, l, { style: 'navy', size: 42, mono: true }).show(a, Infinity, { dx: 40 }).paint([[0, 'navy'], [a + 1.4, 'lav']]), C1 = b.box(160, Y, 480, 108, c, { style: 'ink', size: 42, mono: true }).show(a + 0.35, Infinity, { dx: 40 });
      if (i) { L1.e.dataset.callback = l; C1.e.dataset.callback = l; }
      b.line(`M1272,${Y + 36} L652,${Y + 36}`, { color: 'red', w: 6, top: true }).show(a + 0.2, Infinity, 0.4); b.line(`M652,${Y + 76} L1268,${Y + 76}`, { color: 'red', w: 6, top: true }).show(a + 0.7, Infinity, 0.4);
      b.sfx('tick', a, 0.35, 0.3); b.sfx('blip', a + 0.35, 0.35, -0.3);
    });
    b.text(760, 240, '参数压进来', { size: 34, w: 400, color: DIM }).show(y(21) + 0.4); b.text(760, 370, '返回值留在栈顶', { size: 34, w: 400, color: DIM }).show(y(21) + 1.0);
    b.text(160, 818, '标准库', { size: 42, w: 480, color: INK }).show(lib, api - 0.1);
    b.box(120, 830, 1040, 116, 'lua_gettop　lua_tointegerx　lua_pushinteger', { style: 'white', size: 36, mono: true }).show(api, Infinity, { dy: 30 }).e.style.borderColor = INK;
    b.box(1380, 830, 420, 116, 'TValue', { style: 'navy', size: 42, mono: true }).show(inn, Infinity, { dx: 30 }); b.box(1180, 830, 180, 116, '不碰', { style: 'ink', size: 42 }).show(inn + 0.3);
    b.sfx('whoosh', c1 + 0.1, 0.35); b.sfx('chime', api, 0.3); b.sfx('error', inn + 0.3, 0.25, 0.3);
  }

  // ── ⑤ lua.c 的 main 从头到尾（a29–a33）──
  {
    const c1 = y(29) - 0.35, b = board('capi', { from: c1, to: end, back: Infinity, hold: true, files: [[y(29), 'lua.c']] });
    const RW = [
      [0, 779, 'luaL_newstate()', '建立解释器的状态', y(30) - 0.05, y(30, '保护') - 0.15],
      [0, 788, 'lua_pcall(L, 2, 1, 0)', '在保护模式下调用 pmain', y(30, '保护') - 0.15, y(31) - 0.05],
      [1, 751, 'luai_openlibs(L)', '打开标准库', y(31) + 0.1, y(31, '回收器') - 0.2],
      [1, 754, 'lua_gc(L, LUA_GCGEN)', '回收器切换到分代模式', y(31, '回收器') - 0.2, y(32) - 0.1],
      [1, 760, 'handle_script(L, …)', '加载、运行脚本', y(32) + 0.05, y(33) - 0.1],
      [0, 791, 'lua_close(L)', '释放所有的对象', y(33, 'lua close') - 0.15, Infinity],
    ];
    b.box(120, 176, 1680, 770, '', { style: 'white', bw: 6 }).show(c1 + 0.12).e.style.borderColor = INK; b.text(150, 188, 'main', { size: 46, mono: true, color: INK }).show(c1 + 0.2);
    b.text(330, 196, '也只是 C API 的一个使用者', { size: 40, color: DIM }).show(y(29, '也只是') - 0.1);
    // main 要做的几步先空着，讲到哪一步填哪一步
    [[150, 262, 1620, 94], [150, 376, 1620, 94], [170, 494, 1600, 328], [150, 836, 1620, 94]].forEach(([x, Y, w, hh], i) => b.box(x, Y, w, hh, '', { style: { fill: '#EDEDF8', stroke: '#CCCCCC', color: '#5A5A5A' }, bw: 2 }).show(y(29, 'main') + i * 0.3, Infinity, { dx: -40 }));
    b.box(170, 494, 1600, 328, '', { style: 'sheet', bw: 5 }).show(y(30, '保护') + 0.3).e.style.borderColor = INK; b.text(196, 500, 'pmain', { size: 40, mono: true, color: INK }).show(y(30, 'pmain') - 0.2);
    const RY = [262, 376, 556, 642, 728, 836], gone = y(33, '释放') + 0.15;   // 状态一关，前面建立的全都没了
    const GONE = { fill: '#EDEDF2', stroke: '#CCCCCC', color: '#5A5A5A' };
    RW.forEach(([lv, n, c, tx, a, z], i) => {
      const x = lv ? 200 : 150, hh = lv ? 78 : 94;
      b.box(x, RY[i], 1770 - x - (lv ? 30 : 0), hh, '', { style: 'white', bw: 3, name: c.replace(/\(.*/, '') + ' 那一行' }).show(a, Infinity, { dx: -40 }).paint(i < 5 ? [[0, 'navy'], [z, 'white'], [gone + i * 0.12, GONE]] : [[0, 'navy']]);
      const t1 = b.text(x + 30, RY[i] + hh / 2 - 26, c, { size: 40, mono: true }).show(a + 0.05, Infinity, { dx: -40 }), t2 = b.text(960, RY[i] + hh / 2 - 27, tx, { size: 42 }).show(a + 0.15, Infinity, { dx: -40 }), t3 = b.text(1600, RY[i] + hh / 2 - 20, '第 ' + n + ' 行', { size: 30, w: 130, align: 'right' }).show(a + 0.15);
      b.tick((t) => { const cc = t < z + 0.12 ? '#FFFFFF' : i < 5 && t > gone + i * 0.12 + 0.12 ? '#5A5A5A' : '#000080'; for (const q of [t1, t2, t3]) if (q.e.style.color !== cc) q.e.style.color = cc; });
      b.sfx(i === 5 ? 'thud' : 'pop', a, 0.4, -0.2 + i * 0.08);
    });
    b.sfx('whoosh', c1 + 0.1, 0.35);
  }
}
