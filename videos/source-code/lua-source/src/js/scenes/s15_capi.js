// capi：第 15 章「与 C 的边界」。
// 主画面：虚拟栈 —— 常驻在 C 宿主与 Lua 之间的一列值格；值从两边压进来，再按位置取出去。
// 上层是两边与栈的关系（宿主 · 栈 · Lua 一侧），下层是真实的 C 源码摘录（带真实行号）。
// 时刻全部由 T() 推出；画面只由 t 决定。
scene('capi', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);

  // ── 版面：左宿主 · 中虚拟栈 · 右 Lua 一侧；下面一层是源码 ──
  const LX = 120, LW = 580;        // 宿主：120–700
  const SX = 730, SW = 450;        // 虚拟栈：730–1180
  const RX = 1210, RW = 590;       // Lua 一侧：1210–1800
  const PY = 250, BY = 620;
  const CELLX = 796, CELLW = 312, CELLH = 48;
  const slotY = (i) => 518 - i * 54;

  // ── 代码行的不透明度：入场、压暗、恢复都只记成一步，由 F() 按 t 依次混合 ──
  // 同一属性上叠两条补间时画面会依赖 seek 路径（GSAP 倒着渲染先写后一条、再写前一条；后一条是 to 补间时，
  // 起点还取决于它第一次被渲染在哪一帧）。压暗与恢复挨得近（不足 0.4 秒）就会叠上，所以这一项只留一个写入者。
  const OSEQ = new Map();
  const oStep = (el, t, target, d, ease) => { const a = OSEQ.get(el) || []; a.push([t, target, d, ease]); OSEQ.set(el, a); return el; };
  const O_EASE = { out2: (k) => 1 - (1 - k) * (1 - k), out4: (k) => 1 - Math.pow(1 - k, 4) };
  F((t) => {
    for (const [el, steps] of OSEQ) {
      if (!steps.sorted) { steps.sort((a, b) => a[0] - b[0]); steps.sorted = true; }
      let v = 0;
      for (const [s, target, d, e] of steps) { if (t < s) break; v += (target - v) * O_EASE[e](Math.min(1, (t - s) / d)); }
      const op = v.toFixed(4), vs = v > 0 ? 'inherit' : 'hidden';
      if (el.style.opacity !== op) el.style.opacity = op;
      if (el.style.visibility !== vs) el.style.visibility = vs;
    }
  });

  // ── 高亮条与实心牌都由 t 直接算 ──
  /* 高亮窗的规矩：一段至少亮 0.45 秒；同一元素的下一段，要么接着上一段，要么隔 0.6 秒以上。
     挨得太近，条会灭一下又亮起来；亮得太短，条只亮一两帧 —— 两样都看着像闪。
     窗口在登记时就理顺，画面仍然只由 t 决定。 */
  const fixWin = (ws) => {
    const v = ws.map((w) => [w[0], w[1] == null ? Infinity : w[1]]).filter((w) => w[1] > w[0]).sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const w of v) {
      const p = out[out.length - 1];
      if (p && w[0] - p[1] < 0.6) { if (w[1] > p[1]) p[1] = w[1]; }
      else out.push([w[0], w[1]]);
    }
    for (const p of out) if (p[1] - p[0] < 0.45) p[1] = p[0] + 0.45;
    ws.length = 0;
    for (const p of out) ws.push(p);
    return ws;
  };
  const ROWW = new Map();
  const barWin = (el, wins) => {
    if (!ROWW.has(el)) {
      ROWW.set(el, []);
      el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild);
    }
    for (const w of wins) ROWW.get(el).push(w);
    fixWin(ROWW.get(el));
    return el;
  };
  // 元素此刻的实际不透明度：把祖先链上的 opacity 乘起来。
  // 元素还没显实（自己正在淡入）时，深蓝底是半透明的，白字压不住它 —— 这时先不点亮。
  const visOf = (e) => { let v = 1, n = e; while (n && n.nodeType === 1) { const o = parseFloat(n.style.opacity); if (!isNaN(o)) v *= o; n = n.parentElement; } return v; };
  // 深蓝底与白字必须同帧切换：条一旦半透明，白字压不住底；条退了字还没换，深蓝字又压深蓝底
  F((t) => {
    for (const [el, wins] of ROWW) {
      let on = false, a = 0, c = 0;
      for (const [x, e] of wins) if (t >= x && t < e) { on = true; a = x; c = e; break; }
      if (on && visOf(el) < BARGATE) on = false;
      el._bar.style.opacity = on ? '1' : '0';
      if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
      if (on) softenCode(el._bar, t, a, c);
    }
  });

  const SOLID = [];
  const solid = (el, tx, wins, fg = NAVY, bd = INK, col = NAVY) => { SOLID.push({ el, tx, wins, fg, bd, col }); return el; };
  F((t) => {
    for (const o of SOLID) {
      let on = false;
      for (const [a, b] of o.wins) if (t >= a && (b === Infinity || t < b)) { on = true; break; }
      if (on && visOf(o.el) < BARGATE) on = false;
      o.el.style.backgroundColor = on ? o.col : PAGE;
      if (o.bd) o.el.style.borderColor = on ? o.col : o.bd;
      if (o.tx) o.tx.style.color = on ? PAGE : o.fg;
    }
  });

  // 一块实心牌：窗口内底色实心、字反白，窗外回到白底
  const plate = (x, y, w, hh, text, col, wins, o = {}) => {
    const e = h('div', 'abs', world); px(e, x, y, w, hh);
    e.style.border = '2px solid ' + col; e.style.background = PAGE; e.style.boxSizing = 'border-box';
    e.style.font = '500 ' + (o.size || 30) + 'px/' + (hh - 4) + 'px ' + (o.mono ? '"Mono", "Sans SC"' : '"Inter", "Sans SC"');
    e.style.textAlign = o.align || 'left'; if (!o.align) e.style.paddingLeft = '18px';
    const sp = h('span', '', e, text); sp.style.position = 'relative'; sp.style.color = col;
    solid(e, sp, wins, col, col, col);
    return e;
  };

  // 文字：等宽（行内套一层定位的 span，高亮条才垫得住）与说明两种
  const cmono = (x, y, t, o = {}) => {
    const e = h('div', 'abs', world); px(e, x, y, o.w);
    e.style.font = (o.weight || 400) + ' ' + (o.size || 30) + 'px "Mono", "Sans SC"';
    e.style.color = o.color || NAVY;
    e.style.whiteSpace = 'pre';
    const sp = h('span', '', e); sp.style.position = 'relative'; sp.textContent = t;
    return e;
  };
  // 自己收场：不用 fadeOut（它带 overwrite，会在不同 seek 路径下杀掉不同的补间）
  const out = (e, t, d) => to(e, t, { autoAlpha: 0, duration: d || 0.3, ease: 'power2.in' });
  // 高亮一行代码：使用全局淡紫选区 + 10px 深蓝左轨 + 深蓝反白行号徽标（不再覆写 .ln 颜色）
  const markRow = (row, t0, t1) => barWin(row, [[t0, t1]]);

  // ── 常驻的两端（带浅冷灰底与建筑感标题栏，不再是空荡白框） ──
  const hostFrame = frame(world, { x: LX, y: PY, w: LW, h: 266, title: '宿主程序（C）' });
  hostFrame.style.background = SHEET;
  const luaFrame = frame(world, { x: RX, y: PY, w: RW, h: 266, cls: 'navy', title: 'Lua 一侧' });
  luaFrame.style.background = SHEET;

  // ── 源码层：一次只放一段摘录，行号是真的，跳过的行在行号栏里留空档 ──
  let curCode = null;
  const setCode = (lines, t, o = {}) => {
    if (o.tag) hudFile(t, o.tag);
    // 旧的一段要先退干净：两段源码在同一处一起出现，行号与文件名会叠在一起
    if (curCode) { out(curCode.el, t - 0.4); out(curCode.tag, t - 0.4); }
    const c = code(world, { x: LX, y: BY, w: o.w || 1680, lines, kind: o.kind || 'c' });
    // 上下留白收到 7px：最长的七行摘录块高 343 → 329，底 963 → 949（安全区下界 950）
    c.el.style.padding = '7px 0';
    const st = o.stagger != null ? o.stagger : 0.22;
    c.rows.forEach((r, i) => oStep(r, t + 0.08 + i * st, 1, 0.01, 'out4'));
    wipe(c.el, t + 0.05, { dir: 'l', d: 0.45 });
    const tag = cmono(LX, BY - 36, o.tag || '', { size: 28, color: DIM });
    fadeIn(tag, t + 0.12, { d: 0.3 });
    curCode = { el: c.el, tag, rows: c.rows };
    return curCode;
  };
  // 只把正在讲的那几行留在亮处，其余退淡：压暗 0.4 秒到 DIMT，恢复 0.3 秒到 1（各记成 oStep 的一步）
  // 刚亮起来的行又要压暗时，压暗要往后挪 0.6 秒：恢复与压暗挨得太近，这一行的亮度会
  // 「亮到头又落回来」，合成色在两三帧里转一圈，看着像闪。
  const lastOn = new WeakMap();
  const focus = (rows, keep, t) => rows.forEach((r, i) => {
    if (keep.indexOf(i) >= 0) { oStep(r, t, 1, 0.3, 'out4'); lastOn.set(r, t); }
    else {
      const lo = lastOn.get(r);
      const t0 = lo != null && t - lo < 0.6 ? lo + 0.6 : t;
      oStep(r, t0, DIMT, 0.4, 'out2');
    }
  });
  // 回显行仍走补间：每行只压暗一次，压暗与退场隔得远，不会叠上（tw-overlap.js 会盯住这一条）
  const dimmed = new WeakSet();

  // ── 宿主侧与 Lua 侧的动态状态内容（换段时旧的先收干净，避免长时间大块留空）──
  let curHost = [];
  const setHost = (els, t) => {
    curHost.forEach((e) => out(e, t - 0.35));
    els.forEach((e, i) => fadeIn(e, t + i * 0.12, { d: 0.3 }));
    curHost = els;
  };
  let curLua = [];
  const setLua = (els, t) => {
    curLua.forEach((e) => out(e, t - 0.4));
    els.forEach((e, i) => fadeIn(e, t + i * 0.14, { d: 0.3 }));
    curLua = els;
  };

  // ═══ a1：两个端点 ═══
  const t1 = T('a1');
  /* 牌宽收到 220（140–360）：右边留给来回传递的「Lua 值」值格（384–624），
     值格原来停在 520–760，一半骑在宿主框右缘 700 上 */
  const hostName = plate(LX + 20, PY + 16, 220, 60, 'lua.c', INK, [[t1 + 0.3, T('a5') - 0.4]], { size: 32, mono: true });
  const libFiles = ['lapi.c', 'lauxlib.c', 'lbaselib.c', 'lcorolib.c'].map((f, i) => {
    const at = t1 + (i < 2 ? 0.7 + i * 0.1 : 1.7 + (i - 2) * 0.1);
    return { e: plate(RX + 20, PY + 40 + i * 50, 300, 46, f, NAVY, [[at, t1 + 2.6]], { size: 30, mono: true }), at };
  });
  wipe(hostFrame, t1, { dir: 'l', d: 0.5 });
  fadeIn(hostName, t1 + 0.3, { d: 0.3 });
  wipe(luaFrame, t1 + 0.45, { dir: 'r', d: 0.5 });
  libFiles.forEach((o) => fadeIn(o.e, o.at, { d: 0.25 }));
  hudFile(t1, 'lua.c');
  sfx('whoosh', t1, { g: 0.4 });

  // ═══ a2：宿主调用 Lua 的函数 ═══
  const t2 = T('a2');
  const w1 = wire(ov, [LX + LW + 16, 318], [RX - 16, 318], { color: 'ink', w: 3 });
  wireIn(w1, t2, 0.8);
  const l1 = plate(755, 262, 400, 56, '宿主调用 Lua 的函数', INK, [[t2 + 0.35, T('a3') - 0.1]], { size: 30 });
  fadeIn(l1, t2 + 0.35, { d: 0.3 });
  hudFile(t2, 'lapi.c');

  // ═══ a3：Lua 调用宿主用 C 写的函数 ═══
  const t3 = T('a3');
  const w2 = wire(ov, [RX - 16, 442], [LX + LW + 16, 442], { color: 'navy', w: 3 });
  wireIn(w2, t3, 0.8);
  const l2 = plate(765, 380, 380, 56, 'Lua 调用 C 写的函数', NAVY, [[t3 + 0.35, T('a4')]], { size: 30 });
  fadeIn(l2, t3 + 0.35, { d: 0.3 });
  const c3 = setCode([[106, 'typedef int (*lua_CFunction) (lua_State *L);']], t3 + 0.2, { tag: 'lua.h' });
  markRow(c3.rows[0], t3 + 1.4, T('a4') - 0.2);

  // ═══ a4：值来回传递 ═══
  const t4 = T('a4');
  out(l1, t4); out(l2, t4);                 // 「Lua 值」t4+0.5 才横穿过来，那时两块牌已经退干净
  libFiles.forEach((o) => out(o.e, t4 - 0.4));
  to(w1, t4 - 0.2, { opacity: 0, duration: 0.3 }); to(w2, t4 - 0.2, { opacity: 0, duration: 0.3 });
  const v1 = cell(world, { x: 384, y: 280, w: 240, h: 60, text: 'Lua 值', cls: 'solid' });
  pop(v1, t4, { from: 1.2, g: 0.4 });
  fromTo(v1, t4 + 0.5, { x: 0 }, { x: 926, duration: 1.15, ease: 'power2.inOut' });   /* 384 → 1310：Lua 一侧 */
  const v2 = cell(world, { x: 1310, y: 350, w: 240, h: 60, text: 'Lua 值', cls: 'solid' });
  // 只淡入、不碰位移：横移由下面那条补间独自写（同一属性上两条补间会让画面依赖 seek 路径）
  fromTo(v2, t4 + 1.9, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: true });
  fromTo(v2, t4 + 1.9, { x: 0 }, { x: -926, duration: 1.15, ease: 'power2.inOut' });  /* 1310 → 384：宿主一侧 */
  out(v1, t4 + 1.75); out(v2, t4 + 3.15);

  // ═══ a5：C 的变量有固定类型，Lua 的变量没有 ═══
  const t5 = T('a5');
  out(hostName, t5 - 0.4);
  setHost([
    plate(LX + 20, PY + 40, 520, 48, 'lua_Integer a  /  int isnum', INK, [[t5, T('a6') - 0.1], [T('a7', '两边') - 0.1, T('a7', '虚拟栈') - 0.85]], { size: 28, mono: true }),
    cmono(LX + 24, PY + 106, 'C 侧：变量类型在编译期固定', { size: 28, color: DIM }),
  ], t5);
  setLua([
    plate(RX + 20, PY + 40, 550, 52, 'return c_add(19, 23)', NAVY, [[t5, T('a6') - 0.1], [T('a7', '两边') - 0.1, T('a7', '虚拟栈') - 0.85]], { size: 30, mono: true }),
    cmono(RX + 24, PY + 108, 'Lua 侧：变量无类型，值带标签', { size: 28, color: DIM }),
  ], t5);
  const c5 = setCode([
    [448, 'LUALIB_API lua_Integer luaL_checkinteger (lua_State *L, int arg) {'],
    [449, '  int isnum;'],
    [450, '  lua_Integer d = lua_tointegerx(L, arg, &isnum);'],
    [451, '  if (l_unlikely(!isnum)) {'],
    [452, '    interror(L, arg);'],
    [454, '  return d;'],
    [455, '}'],
  ], t5 + 0.2, { tag: 'lauxlib.c', stagger: 0.24 });
  focus(c5.rows, [0], t5 + 1.8);
  focus(c5.rows, [0, 2], t5 + 2.6);
  markRow(c5.rows[0], t5 + 1.8, t5 + 2.9);
  markRow(c5.rows[2], t5 + 3.0, T('a6') - 0.1);
  // a6 讲的是 TValue，这段源码整块退淡
  focus(c5.rows, [], T('a6') + 0.1);

  // ═══ a6：TValue 是解释器的内部结构 ═══
  const t6 = T('a6');
  hudFile(t6, 'lobject.h');   // r11：框里是 lobject.h:67–69 的 TValue，顶栏原先还停在 a5 的 lauxlib.c
  const tvBox = frame(world, { x: SX, y: 240, w: SW, h: 290, title: 'TValue' });
  // 行号列会把这一行顶到右栏（Lua 一侧）里去：去掉行号列，行号写进下面的文件名标签
  const tvCode = code(world, { x: SX + 8, y: 286, w: 440, kind: 'c', ln: false, lines: [
    [67, 'typedef struct TValue {'],
    [68, '  TValuefields;'],
    [69, '} TValue;'],
  ] });
  tvCode.rows.forEach((r, i) => appear(r, t6 + 0.25 + i * 0.5));
  tvCode.rows.forEach((r, i) => markRow(r, t6 + 0.6 + i * 0.6, t6 + 1.2 + i * 0.6));
  const tvTag = cmono(SX + 24, 538, 'lobject.h  67–69', { size: 28, color: DIM });
  const tvWall = rule(world, SX - 18, 250, 3, { color: 'rule', h: 270 });
  // 「不交给宿主」挪进框内下方：框外的这一行留给文件名标签（lobject.h 67–69），两者不再压在一起
  const tvNote = plate(SX + 190, 450, 250, 56, '不交给宿主', INK, [[t6 + 1.8, T('a7') - 0.05]], { size: 28 });
  wipe(tvBox, t6, { dir: 'l', d: 0.5 });
  wipe(tvCode.el, t6 + 0.1, { dir: 'l', d: 0.45 });
  fadeIn(tvTag, t6 + 0.3, { d: 0.3 });
  fadeIn(tvWall, t6 + 1.4, { d: 0.4 });
  fadeIn(tvNote, t6 + 1.8, { d: 0.3 });

  // ═══ a7：虚拟栈 ═══
  const t7 = T('a7');
  hudFile(t7 + 0.3, '');      // 栈框不对应某一个文件：TValue 退净后顶栏不留 lobject.h
  out(tvBox, t7 - 0.05, 0.35); out(tvCode.el, t7 - 0.05, 0.35);
  out(tvTag, t7 - 0.05, 0.3); out(tvWall, t7 - 0.05, 0.3); out(tvNote, t7 - 0.05, 0.3);
  const stackFrame = frame(world, { x: SX, y: 314, w: SW, h: 282 });
  const stackTitle = txt(world, SX, 238, '虚拟栈', 't-body navy');
  css(stackTitle, { width: SW + 'px', textAlign: 'center' });
  stackFrame.style.background = PAGE;
  wipe(stackFrame, t7 + 0.4, { dir: 'l', d: 0.6 });        /* 旧的 TValue 代码块 t7+0.30 才退干净：标题等它退完再出，否则两者相交 */
  // 定义退场后由独立标题接替，给栈框里的下标说明留出整行。
  // 注解先给定义（F40：C API 通过栈交换参数和结果），一行放得下，不压到下面的标题位置
  const glF = gloss(world, { x: SX, y: 202, w: SW, term: '虚拟栈', text: '交换参数和结果的栈' });
  fadeIn(glF, t7 + 0.35, { d: 0.5 });
  sfx('whoosh', t7 + 0.1, { g: 0.4 });

  // 栈里的值格：斜二测 3D 块（slab3d），从栈底往上长，窗口内切深蓝立体、窗外回清白立体
  const SLAB_WINS = [];
  const pushCell = (text, i, t, o = {}) => {
    const baseTheme = o.theme || (o.cls === 'solid' ? 'navy' : 'white');
    const sb = slab3d(world, { x: CELLX, y: o.y != null ? o.y : slotY(i), w: CELLW, h: CELLH, d: 10, theme: baseTheme, text, size: 30 });
    if (o.wins) SLAB_WINS.push({ sb, wins: o.wins, baseTheme, activeTheme: o.col === INK ? 'ink' : 'navy' });
    if (o.fromRight) fromTo(sb.el, t, { x: 280, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: 'power2.out' });
    else if (o.fromLeft) fromTo(sb.el, t, { x: -280, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.55, ease: 'power2.out' });
    else pop(sb.el, t, { from: 1.12, g: 0.4 });
    return sb.el;
  };
  F((t) => {
    for (const s of SLAB_WINS) {
      let on = false;
      for (const [a, b] of s.wins) if (t >= a && (b === Infinity || t < b)) { on = true; break; }
      if (on && visOf(s.sb.el) < BARGATE) on = false;
      const th = on ? s.activeTheme : s.baseTheme;
      if (s._last !== th) { s._last = th; s.sb.setTheme(th); }
    }
  });
  const idxLabel = (txt, y, side, t) => {
    const e = cmono(side === 'p' ? SX + 14 : SX + 398, y + 10, txt, { size: 28, color: side === 'p' ? NAVY : DIM, weight: 600 });
    fadeIn(e, t, { d: 0.25 });
    return e;
  };
  /* 栈框里从下往上排出四个空格子（浅灰，不带字），念到「虚拟栈」时排齐：这就是两边之间那一列栈。
     a8 的 19、23 正好落进最下面两格，取走以后空格子还在原处；a9 换成最小宿主时一起收走。
     原来只有一个虚线「空」格在 a7 末尾出现，画面 4 秒几乎不动 */
  // a7「两边」：宿主那一行与 Lua 那一行先一起亮起，C API 就放在它们之间；念到「虚拟栈」时两边退回描边，空格子在中间排起来
  const tHoles = T('a7', '虚拟栈') - 0.85;
  const holes = [0, 1, 2, 3].map((i) => {
    const sb = slab3d(world, { x: CELLX, y: slotY(i), w: CELLW, h: CELLH, d: 10, theme: 'soft', text: '', size: 30 });
    show(sb.el, tHoles + i * 0.22, { y: 16, d: 0.4 });
    return sb.el;
  });
  sfx('tick', tHoles, { g: 0.22 });

  // ═══ a8：压进栈，再按位置取出来 ═══
  const t8 = T('a8'), t8p = T('a8', '压进栈'), t8g = T('a8', '取出来');
  // 注解（定义）留到「取出来」，读得完（F04：一行 12 字要 3.9 秒）；它退场后标题「虚拟栈」才在同一位置出现
  out(glF, t8g - 0.2, 0.45);
  fadeIn(stackTitle, t8g + 0.3, { d: 0.35 });
  const c8a = pushCell('19', 0, t8p, { fromLeft: true, wins: [[t8p, t8g + 0.35]] });
  const c8b = pushCell('23', 1, t8p + 0.85, { fromLeft: true, wins: [[t8p + 0.85, T('a9')]] });
  const i8 = idxLabel('1', slotY(0), 'p', t8g);
  // 取出来：值格看得见地被取走（滑向宿主一侧淡出），不能一下子不见
  to(c8a, t8g + 0.35, { x: -430, autoAlpha: 0, duration: 0.5, ease: 'power2.in' });
  out(i8, t8g + 0.35);
  sfx('pop', t8p, { g: 0.4 });

  // ═══ a9：一个最小的宿主 ═══
  const t9 = T('a9');
  setHost([], t9);
  to(c8b, t9, { x: -430, autoAlpha: 0, duration: 0.5, ease: 'power2.in' });
  holes.forEach((e) => out(e, t9 + 0.1, 0.35));
  const c9 = setCode([
    [36, '  lua_State *L = luaL_newstate();'],
    [44, '  luaL_openlibs(L);'],
    [45, '  printf("host-before top=%d\\n", lua_gettop(L));'],
    [46, '  lua_pushcfunction(L, c_add);'],
    [47, '  lua_setglobal(L, "c_add");'],
    [48, '  assert(luaL_loadstring(L, "return c_add(19, 23)") == LUA_OK);'],
  ], t9 + 0.2, { tag: '06_c_api.c', stagger: 0.16 });
  focus(c9.rows, [], t9 + 1.3);
  const tm = term(world, { x: LX + 14, y: PY + 52, w: 550, size: 28 });
  const echoRows = [];
  const echo = (text, t) => {
    echoRows.forEach((r) => { if (!dimmed.has(r)) { dim(r, t, Infinity, DIMT); dimmed.add(r); } });
    const r = tm.out(text, t, 'small'); r.style.fontSize = '28px'; echoRows.push(r);
    barWin(r, [[t, t + 1.2]]);
    return r;
  };
  echo('host-before top=0', t9 + 0.5);

  // ═══ a10：把 C 函数注册成全局变量 ═══
  const t10 = T('a10');
  focus(c9.rows, [3, 4], t10);
  markRow(c9.rows[3], t10 + 0.35, t10 + 2.2);
  markRow(c9.rows[4], t10 + 0.35, t10 + 2.2);
  // lua_setglobal 把栈顶的 c_add 取走、登记成全局变量：值格跟着第 47 行的高亮一起离开
  const c10 = pushCell('c_add', 0, t10 + 0.3, { wins: [[t10 + 0.3, t10 + 2.2]] });
  out(c10, t10 + 2.2);

  // ═══ a11：再加载 return c_add(19, 23)，栈上多了一个函数 ═══
  const t11 = T('a11');
  focus(c9.rows, [5], t11);
  markRow(c9.rows[5], t11 + 0.35, t11 + 2.6);
  const c11 = pushCell('函数', 0, t11 + 0.4, { wins: [[t11 + 0.4, T('a16') + 0.2]] });
  echo('host-loaded top=1 type=function', t11 + 1.6);

  // ═══ a12：调用这个函数，进入 c_add ═══
  const t12 = T('a12');
  const c12 = setCode([
    [15, 'static int c_add(lua_State *L) {'],
    [16, '  lua_Integer a = luaL_checkinteger(L, 1);'],
    [17, '  lua_Integer b = luaL_checkinteger(L, 2);'],
    [19, '  lua_pushinteger(L, a + b);'],
    [20, '  return 1;'],
    [21, '}'],
  ], t12 + 0.2, { tag: '06_c_api.c', stagger: 0.3 });
  focus(c12.rows, [0], t12 + 1.9);
  markRow(c12.rows[0], t12 + 1.9, T('a13') - 0.1);

  // ═══ a13：它看到的栈上，正好是两个参数 ═══
  const t13 = T('a13');
  focus(c12.rows, [0, 1], t13);
  markRow(c12.rows[0], t13 + 0.35, t13 + 1.2);
  markRow(c12.rows[1], t13 + 1.2, T('a14') - 0.1);
  const c13a = pushCell('19', 1, t13, { fromLeft: true, wins: [[t13, T('a16') + 0.2]] });
  const c13b = pushCell('23', 2, t13 + 0.5, { fromLeft: true, wins: [[t13 + 0.5, T('a16') + 0.2]] });
  echo('c-entry top=2 arg1=19 arg2=23', t13 + 1.1);   // 两个参数都落进栈（23 在 t13+1.05 落定）再回显
  sfx('pop', t13, { g: 0.4 });

  // ═══ a14：读出 19 和 23，把 42 压进栈 ═══
  const t14 = T('a14');
  focus(c12.rows, [1, 2, 3], t14);
  markRow(c12.rows[1], t14 + 0.35, t14 + 1.4);
  markRow(c12.rows[2], t14 + 1.4, t14 + 2.45);
  markRow(c12.rows[3], t14 + 2.45, T('a15') - 0.1);
  // 「把 42 压进栈」：值格跟着这个词出现，不要等旁白念完半句才落进来
  const t42 = T('a14', '42');
  const c14 = pushCell('42', 3, t42, { wins: [[t42, T('a17') - 0.1]] });

  // ═══ a15：返回 1，表示有 1 个返回值 ═══
  const t15 = T('a15');
  focus(c12.rows, [3, 4], t15);
  markRow(c12.rows[4], t15 + 0.35, t15 + 1.3);
  markRow(c12.rows[3], t15 + 1.3, T('a16') - 0.1);

  // ═══ a16：回到宿主，栈上只剩这个 42 ═══
  const t16 = T('a16');
  const c16 = setCode([
    [50, '  assert(lua_pcall(L, 0, 1, 0) == LUA_OK);'],
    [51, '  assert(lua_tointeger(L, -1) == 42);'],
    [53, '  lua_settop(L, 0);'],
  ], t16 + 0.15, { tag: '06_c_api.c', stagger: 0.3 });
  focus(c16.rows, [0, 1], t16 + 1.3);
  markRow(c16.rows[0], t16 + 1.3, t16 + 2.3);
  markRow(c16.rows[1], t16 + 2.3, T('a17') - 0.1);
  [c11, c13a, c13b].forEach((c) => out(c, t16 + 0.2, 0.35));
  // 回到宿主时栈上只剩这个 42：它留在栈顶，不再往下掉到栈底
  echo('host-result top=1 value=42', t16 + 1.8);

  // ═══ a17：每个 C 函数看到的，只是属于自己的那一段栈 ═══
  const t17 = T('a17');
  out(c14, t17 - 0.1, 0.3);
  echoRows.forEach((r) => out(r, t17 - 0.1, 0.3));
  setHost([
    plate(LX + 20, PY + 40, 520, 48, 'c_add(lua_State *L)', INK, [[t17, T('a19') - 0.3]], { size: 28, mono: true }),
    cmono(LX + 24, PY + 106, '仅可见本帧的栈片段', { size: 28, color: DIM }),
  ], t17);
  setLua([
    plate(RX + 20, PY + 40, 550, 48, '正数 1..top · 负数 -1..-top', NAVY, [[t17, T('a21') - 0.2]], { size: 28, mono: true }),
    cmono(RX + 24, PY + 106, '栈帧边界由 ci->func.p 划定', { size: 28, color: DIM }),
  ], t17);
  // 栈顶在上：下标大的在上面（23 是下标 2，在 19（下标 1）的上面）
  const s17a = pushCell('19', 0, t17 + 0.3, { y: 432, wins: [[t17 + 0.3, T('a21') - 0.1]] });
  const s17b = pushCell('23', 0, t17 + 0.6, { y: 378, wins: [[t17 + 0.6, T('a21') - 0.1]] });
  // 分界线下面是 c_add 这个函数本身占的那一格（ci->func.p 指着它），属于调用它的那一层；它上面才是 c_add 的栈段
  const s17c = pushCell('c_add 本身', 0, t17 + 0.9, { y: 538, wins: [[t17 + 0.9, T('a19')]], col: INK });
  const seg1 = plate(SX + 14, 326, 310, 40, 'C 函数的栈段', NAVY, [[t17 + 0.75, T('a18') - 0.35]], { size: 28 });
  const seg2 = plate(SX + 14, 492, 310, 38, '调用者的那段', INK, [[t17 + 1.8, T('a18') - 0.35]], { size: 28 });
  fadeIn(seg1, t17 + 0.75, { d: 0.3 });
  fadeIn(seg2, t17 + 1.8, { d: 0.3 });
  const divider = rule(world, SX + 10, 486, SW - 20, { color: 'gray', h: 3 });
  fadeIn(divider, t17 + 0.9, { d: 0.3 });

  // ═══ a18：正数下标从 1 数起 ═══
  const t18 = T('a18');
  const l18 = plate(SX + 14, 326, 400, 40, '正数下标：从 1 数起', NAVY, [[t18, T('a20') - 0.35]], { size: 28 });
  fadeIn(l18, t18, { d: 0.3 });
  out(seg1, t18 - 0.35, 0.3);
  const c18 = setCode([
    [174, 'LUA_API int lua_gettop (lua_State *L) {'],
    [175, '  return cast_int(L->top.p - (L->ci->func.p + 1));'],
    [176, '}'],
  ], t18 + 0.2, { tag: 'lapi.c', stagger: 0.3 });
  focus(c18.rows, [0, 1], t18 + 1.0);
  markRow(c18.rows[1], t18 + 1.0, t18 + 2.4);
  markRow(c18.rows[0], t18 + 2.4, T('a19') - 0.1);
  focus(c18.rows, [], T('a19') + 0.1);
  const p18a = idxLabel('1', 432, 'p', t18 + 2.6);
  const p18b = idxLabel('2', 378, 'p', t18 + 3.0);
  sfx('tick', t18 + 2.6, { g: 0.3 });

  // ═══ a19：和寄存器从 0 数起不同 ═══
  const t19 = T('a19');
  setHost([], t19);
  // 寄存器：清晰标出 R[0]、R[1] 槽位与 0 起编号（不再画空黑块）
  const regs = strip(world, { x: 156, y: 368, n: 2, w: 146, h: 68, gap: 18, from: 0, texts: ['R[0]', 'R[1]'], cls: 'nav' });
  // r11：F04「寄存器：从 0 数起」需 2.9s；牌延后到 a20 宿主新内容进场前退场（见下）
  const l19b = plate(LX + 24, 304, 380, 44, '寄存器：从 0 数起', NAVY, [[t19, T('a20') + 0.5]], { size: 28 });
  fadeIn(l19b, t19, { d: 0.3 });
  regs.cells.forEach((c, i) => {
    const at = t19 + 0.15 + i * 0.14;
    fadeIn(c, at, { d: 0.25 });
  });
  regs.idxs.forEach((e, i) => fadeIn(e, t19 + 0.3 + i * 0.14, { d: 0.25 }));

  // ═══ a20：负数下标从栈顶倒着数 ═══
  const t20 = T('a20');
  out(l18, t20 - 0.35, 0.3);
  // r11：寄存器格原先在 a19 还没说完（2968.85）就退场，「R[1]」只稳 1.8 秒（需 1.9 秒）；留到 a20 开口时再退
  regs.cells.forEach((e) => out(e, t20 - 0.15, 0.3));
  regs.idxs.forEach((e) => out(e, t20 - 0.15, 0.3));
  // r11：l19b 延到 t20+0.5 退场（稳定 3.0s）；a20 宿主新内容推迟到 l19b 退净后的 t20+0.8，避免在同位置叠字
  out(l19b, t20 + 0.5, 0.3);
  setHost([
    plate(LX + 20, PY + 40, 520, 48, 'lua_tointeger(L, -1)', INK, [[t20, T('a21') - 0.1]], { size: 28, mono: true }),
    cmono(LX + 24, PY + 106, '无需知道栈深，直接取栈顶', { size: 28, color: DIM }),
  ], t20 + 0.8);
  const l20 = plate(SX + 14, 326, 400, 40, '负数下标：从栈顶倒着数', NAVY, [[t20, T('a21') - 0.1]], { size: 28 });
  fadeIn(l20, t20, { d: 0.3 });
  const c20 = setCode([
    [58, 'static TValue *index2value (lua_State *L, int idx) {'],
    [60, '  if (idx > 0) {'],
    [61, '    StkId o = ci->func.p + idx;'],
    [66, '  else if (!ispseudo(idx)) {  /* negative index */'],
    [69, '    return s2v(L->top.p + idx);'],
  ], t20 + 0.2, { tag: 'lapi.c', stagger: 0.35 });
  focus(c20.rows, [3, 4], t20 + 2.0);
  markRow(c20.rows[3], t20 + 2.0, t20 + 3.0);
  markRow(c20.rows[4], t20 + 3.0, T('a21') - 0.1);
  // 同一帧里倒着数：栈顶的 23 是 -1，19 是 -2（函数那一格不在 c_add 的栈段里，不编号）
  const n20a = idxLabel('-1', 378, 'n', t20 + 2.2);
  const n20b = idxLabel('-2', 432, 'n', t20 + 2.6);
  sfx('tick', t20 + 2.2, { g: 0.3 });

  // ═══ a21：Lua 调用 C 写的函数，走的就是这条路 ═══
  const t21 = T('a21');
  [s17a, s17b, s17c, l20, p18a, p18b, n20a, n20b, seg2].forEach((e) => out(e, t21 - 0.1, 0.3));
  to(divider, t21 - 0.1, { opacity: 0, duration: 0.3 });
  // r11：F04「标准库与宿主走同一条通道」需 3.9s；提前到 a20 说完的停顿里进场，并把 a22 的接替推迟 0.5s（接替文字时长充裕）
  setHost([
    plate(LX + 20, PY + 40, 520, 48, '(*f)(L)  →  C 函数执行', INK, [[Tend('a20'), T('a25') - 0.2]], { size: 28, mono: true }),
    cmono(LX + 24, PY + 106, '标准库与宿主走同一条通道', { size: 28, color: DIM }),
  ], Tend('a20'));

  // P22、P44。从具体的 c_add 切回通用的传参过程，不把 19、23 误当作 print 的参数。
  const exitAPI = T('a25') - 0.2;
  const c21 = pushCell('参数', 0, t21 + 0.47, { wins: [[t21 + 0.47, T('a24') + 2.4]] });
  const c21b = setCode([
    [644, 'l_sinline int precallC (lua_State *L, StkId func, unsigned status,'],
    [645, '                                              lua_CFunction f) {'],
    [657, '  n = (*f)(L);  /* do the actual call */'],
    [659, '  api_checknelems(L, n);'],
  ], t21 + 0.2, { tag: 'ldo.c', stagger: 0.16 });
  focus(c21b.rows, [2], t21 + 1.6);
  markRow(c21b.rows[2], t21 + 1.6, T('a22') + 0.49);

  // 同一个函数指针调用能接上三个库函数。让 Lua 名字和 C 入口同时留在各自一侧。
  const t22 = T('a22'), t23 = T('a23');
  const callbacks = [
    ['print', 'luaB_print', 'lbaselib.c', 25],
    ['pcall', 'luaB_pcall', 'lbaselib.c', 475],
    ['coroutine.resume', 'luaB_coresume', 'lcorolib.c', 57],
  ];
  const hostNames = [], luaNames = [];
  callbacks.forEach(([name, entry, file, no], i) => {
    const y = PY + 37 + 72 * i;
    const start = t23 + i * 1.46, end = i === 2 ? T('a24') : start + 1.46;
    const times = [[start, end]];
    const hostName = plate(LX + 18, y, 544, 58, entry.padEnd(15) + file + ':' + no, INK, times, {size: 28, mono: true});
    hostName.style.whiteSpace = 'pre';
    const luaName = plate(RX + 20, y, 548, 58, name, NAVY, times, {size: 31, mono: true});
    hostName.dataset.callback = luaName.dataset.callback = name;
    hostNames.push(hostName); luaNames.push(luaName);
  });
  // r11：a21 的说明文字要留够 3.9s，宿主侧名单晚 0.5s 进场；a21 旧内容退净后才出现，不叠字
  setHost(hostNames, t22 + 0.5);
  setLua(luaNames, t22);
  const c23 = pushCell('返回值', 1, T('a24') + 1.74, { wins: [[T('a24') + 2.4, exitAPI]] });
  markRow(c21b.rows[2], t23 + 0.45, T('a24') - 0.35);

  // ═══ a24：用同一套 API 读写，从不碰内部结构 ═══
  const t24 = T('a24');
  // r11：提前到 a23 说完的停顿（c21b 已亮 9 秒），让 c24 仍留足 4.4s，同时给 c25 腾出更早的进场时刻
  const c24 = setCode([
    [174, 'LUA_API int lua_gettop (lua_State *L) {'],
    [399, 'LUA_API lua_Integer lua_tointegerx (lua_State *L, int idx, int *pisnum) {'],
    [530, 'LUA_API void lua_pushinteger (lua_State *L, lua_Integer n) {'],
  ], Tend('a23'), { tag: 'lapi.c', stagger: 0.1 });
  focus(c24.rows, [0, 1, 2], t24 + 2.2);
  // r11：原先只亮第 1、3 行，且「写」出口时第 3 行才亮；改成「读」亮取值的 lua_tointegerx、「写」亮压栈的 lua_pushinteger
  markRow(c24.rows[0], t24 + 0.56, T('a24', '写') - 0.05);
  markRow(c24.rows[1], T('a24', '读') - 0.1, T('a24', '写') - 0.05);
  markRow(c24.rows[2], T('a24', '写') - 0.05, T('a25') - 0.15);

  // ═══ a25：加载哪些库，由宿主决定 ═══
  const t25 = T('a25');
  setHost([
    plate(LX + 20, PY + 40, 520, 48, 'luaL_openselectedlibs(L, ...)', INK, [[t25, T('a29') - 0.2]], { size: 28, mono: true }),
    cmono(LX + 24, PY + 106, '宿主按需开启标准库与模块', { size: 28, color: DIM }),
  ], t25);
  [c21, c23].forEach((c) => out(c, t25 - 0.2, 0.3));
  // r11：F04 两行源码需 4.1s / 3.3s；提前到 a24 说完的停顿（仍不早于上一句结尾），并让 c26 晚到 t26+1.0 接替
  const c25 = setCode([
    [59, 'LUALIB_API void (luaL_openselectedlibs) (lua_State *L, int load, int preload);'],
    [62, '#define luaL_openlibs(L)\tluaL_openselectedlibs(L, ~0, 0)'],
  ], Tend('a24') + 0.1, { tag: 'lualib.h', stagger: 0.5 });
  focus(c25.rows, [1], t25 + 1.2);
  markRow(c25.rows[1], t25 + 1.2, T('a26') - 0.1);
  // 开一个库：库表压栈、登记好以后弹出（luaL_requiref 之后 lua_pop），栈上不留东西
  // r11：F04「base 库」需 1.9s；推走/退场从 t25+1.5 延到 t25+2.4（下一格 c26b 在 2993.9 才进，不冲突）
  const c25b = pushCell('base 库', 0, t25 + 0.5, { wins: [[t25 + 0.5, t25 + 2.4]] });
  to(c25b, t25 + 2.4, { x: 430, autoAlpha: 0, duration: 0.45, ease: 'power2.in' });

  // ═══ a26：用 require 加载的模块 ═══
  const t26 = T('a26');
  setLua([plate(RX + 20, PY + 40, 550, 46, 'require("mymod")', NAVY, [[t26, T('a27') - 0.3]], { size: 30, mono: true })], t26);
  const c26 = setCode([
    [650, 'static int ll_require (lua_State *L) {'],
    [651, '  const char *name = luaL_checkstring(L, 1);'],
    [652, '  lua_settop(L, 1);  /* LOADED table will be at index 2 */'],
    [653, '  lua_getfield(L, LUA_REGISTRYINDEX, LUA_LOADED_TABLE);'],
    [654, '  lua_getfield(L, 2, name);  /* LOADED[name] */'],
    [655, '  if (lua_toboolean(L, -1))  /* is it there? */'],
    [656, '    return 1;  /* package is already loaded */'],
  ], t26 + 1.0, { tag: 'loadlib.c', stagger: 0.14 });   // r11：c25 两行要读到 2994.0，c26 晚 1.0s 接替仍余 6s 以上
  focus(c26.rows, [0], t26 + 1.2);
  markRow(c26.rows[0], t26 + 1.2, T('a27') - 0.1);
  const c26b = pushCell('"mymod"', 0, t26 + 0.8, { fromRight: true, wins: [[t26 + 0.8, T('a27') + 0.2]] });   // 1 号：模块名

  // ═══ a27：缓存在 package.loaded 里 ═══
  const t27 = T('a27');
  curLua.forEach((e) => out(e, t27 - 0.15, 0.3));
  const loadedBox = frame(world, { x: RX + 20, y: PY + 62, w: RW - 40, h: 150, cls: 'navy' });
  const loadedHead = h('div', 'head', loadedBox, 'package.loaded');
  loadedHead.style.height = '44px'; loadedHead.style.lineHeight = '44px'; loadedHead.style.fontSize = '28px';
  const loadedName = plate(RX + 40, PY + 122, 250, 50, 'mymod', NAVY, [[t27 + 0.5, T('a28') + 2.0]], { size: 30, mono: true });
  const loadedArrow = txt(world, RX + 302, PY + 128, '→', 'lab navy');
  const loadedVal = plate(RX + 342, PY + 122, 200, 50, '模块', NAVY, [[t27 + 0.8, T('a29') - 0.2]], { size: 30 });
  wipe(loadedBox, t27 + 0.2, { dir: 'r', d: 0.45 });
  fadeIn(loadedName, t27 + 0.5, { d: 0.3 });
  fadeIn(loadedArrow, t27 + 0.65, { d: 0.3 });
  fadeIn(loadedVal, t27 + 0.8, { d: 0.3 });
  focus(c26.rows, [3, 4], t27);
  markRow(c26.rows[3], t27 + 0.3, T('a28') - 0.1);
  const c27s = pushCell('package.loaded', 1, t27 + 0.35, { wins: [[t27 + 0.35, T('a28') + 0.2]] });   // 2 号：LOADED 表

  // ═══ a28：再次 require，直接取出缓存 ═══
  const t28 = T('a28');
  focus(c26.rows, [3, 4, 5, 6], t28);
  markRow(c26.rows[4], t28 + 0.2, t28 + 1.2);
  markRow(c26.rows[5], t28 + 1.2, t28 + 2.1);
  markRow(c26.rows[6], t28 + 2.1, T('a29') - 0.1);
  const c28s = pushCell('模块', 2, t28 + 0.35, { wins: [[t28 + 0.35, T('a29') - 0.2]] });             // 3 号：LOADED[name]，命中就把它返回
  [c26b, c27s, c28s].forEach((c) => out(c, T('a29') - 0.2, 0.3));

  // ═══ a29：lua.c 的 main，也只是这套 API 的一个使用者 ═══
  const t29 = T('a29');
  hudFile(t29, 'lua.c');
  setHost([
    plate(LX + 20, PY + 40, 520, 48, 'lua.c : main → pmain', INK, [[t29, T('a33') + 0.5]], { size: 28, mono: true }),
    cmono(LX + 24, PY + 106, '命令行宿主也只用公开 C API', { size: 28, color: DIM }),
  ], t29);
  [loadedBox, loadedName, loadedArrow, loadedVal].forEach((e) => out(e, t29 - 0.2, 0.3));
  const c29 = setCode([
    [777, 'int main (int argc, char **argv) {'],
    [779, '  lua_State *L = luaL_newstate();  /* create state */'],
    [785, '  lua_pushcfunction(L, &pmain);  /* to call \'pmain\' in protected mode */'],
    [788, '  status = lua_pcall(L, 2, 1, 0);  /* do the call */'],
    [791, '  lua_close(L);'],
    [793, '}'],
  ], t29 + 0.2, { tag: 'lua.c', stagger: 0.18 });
  focus(c29.rows, [0, 1], t29 + 1.3);
  markRow(c29.rows[0], T('a29', '的') - 0.1, t29 + 2.3);   // r11：第 777 行 main 跟着「main」出口亮起（原先晚 0.6 秒）
  markRow(c29.rows[1], t29 + 2.3, T('a30') - 0.1);

  // ═══ a30：建立状态，在保护模式下调用 pmain ═══
  const t30 = T('a30');
  focus(c29.rows, [1, 2, 3], t30);
  markRow(c29.rows[1], t30, t30 + 1.2);
  markRow(c29.rows[2], t30 + 1.2, t30 + 2.4);
  markRow(c29.rows[3], t30 + 2.4, T('a31') - 0.1);
  const c30a = pushCell('argc', 0, t30 + 0.3, { wins: [[t30 + 0.3, T('a31') + 1.0]] });
  const c30b = pushCell('argv', 1, t30 + 0.6, { wins: [[t30 + 0.6, T('a31') + 1.0]] });

  // ═══ a31：pmain 打开标准库，把回收器切换到分代模式 ═══
  const t31 = T('a31');
  const c31 = setCode([
    [751, '  luai_openlibs(L);  /* open standard libraries */'],
    [752, '  createargtable(L, argv, argc, script);  /* create table \'arg\' */'],
    [753, '  lua_gc(L, LUA_GCRESTART);  /* start GC... */'],
    [754, '  lua_gc(L, LUA_GCGEN);  /* ...in generational mode */'],
  ], Tend('a30'), { tag: 'lua.c', stagger: 0.2 });   // r11：提前到 a30 说完的停顿，给第 754 行留余量，也让 c32 能更早进场
  // r11：三行跟着「打开」「回收器」「分代」出口亮起（原先从 t31+1.8 起每 0.6 秒一行，落在句尾之后）
  focus(c31.rows, [0, 2, 3], t31 + 0.9);
  markRow(c31.rows[0], T('a31', '打开') - 0.05, T('a31', '回收器') - 0.15);
  markRow(c31.rows[2], T('a31', '回收器') - 0.15, T('a31', '分代') - 0.1);
  markRow(c31.rows[3], T('a31', '分代') - 0.1, T('a32') - 0.1);
  out(c30a, t31 + 1.0, 0.3); out(c30b, t31 + 1.0, 0.3);

  // ═══ a32：然后加载、运行脚本 ═══
  const t32 = T('a32');
  // 这一句只有 2 秒：只留「加载」「运行」两行和函数头
  const c32 = setCode([
    [264, 'static int handle_script (lua_State *L, char **argv) {'],
    [269, '  status = luaL_loadfilex(L, fname, "bt");'],
    [272, '    status = docall(L, n, LUA_MULTRET);'],
  ], Tend('a31'), { tag: 'lua.c', stagger: 0.12 });   // r11：F04 第 264 行需 3.5s；提前到 a31 说完的停顿
  focus(c32.rows, [1, 2], t32 + 0.9);
  markRow(c32.rows[1], t32 + 0.9, t32 + 1.6);
  markRow(c32.rows[2], t32 + 1.6, T('a33') - 0.1);
  setLua([plate(RX + 20, PY + 40, 550, 46, 'lua script.lua', NAVY, [[t32, T('a33') + 0.5]], { size: 30, mono: true })], t32);
  const c32cell = pushCell('脚本', 0, t32 + 0.5, { wins: [[t32 + 0.5, T('a33') + 0.5]] });

  // ═══ a33：最后，lua_close 释放所有的对象 ═══
  const t33 = T('a33');
  // 回到 main：还是 a29 那几行，这次亮第 791 行 lua_close
  const c33 = setCode([
    [777, 'int main (int argc, char **argv) {'],
    [779, '  lua_State *L = luaL_newstate();  /* create state */'],
    [785, '  lua_pushcfunction(L, &pmain);  /* to call \'pmain\' in protected mode */'],
    [788, '  status = lua_pcall(L, 2, 1, 0);  /* do the call */'],
    [791, '  lua_close(L);'],
    [793, '}'],
  ], t33 + 0.6, { tag: 'lua.c', stagger: 0.08 });   // r11：推迟 c33 接替，让 c32 三行稳定满 3.5s；c33 长行仍留 3.8s
  focus(c33.rows, [4], t33 + 0.9);
  markRow(c33.rows[4], t33 + 0.9, Tend('a33') + 0.35);
  out(c32cell, t33 + 0.5, 0.5);
  curHost.forEach((e) => out(e, t33 + 1.2, 0.5));
  curLua.forEach((e) => out(e, t33 + 1.2, 0.5));
  sfx('whoosh', t33 + 0.5, { g: 0.4 });
  const tEndOut = Math.max(Tend('a33') + 0.45, s.end - 0.55);
  out(curCode.el, tEndOut, 0.4); out(curCode.tag, tEndOut, 0.4);
  out(hostFrame, tEndOut, 0.45);
  out(stackFrame, tEndOut, 0.45);
  out(stackTitle, tEndOut, 0.45);
  out(luaFrame, tEndOut, 0.45);
});
