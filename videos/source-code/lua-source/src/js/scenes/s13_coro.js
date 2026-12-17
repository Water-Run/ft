// coro：第 13 章「协程」。
// 主画面：两个执行栈 —— 左主线程（消费者）、右协程（生产者），各有一列 Lua 值格与一条 CallInfo 链；
//   上面一条「控制」通道，红点表示控制此刻在哪一侧；下面一条 C 栈，resume 设下的跳转点标在 resume 帧上；
//   中间一列放证据：程序源码、C 源码、终端回显、global_State 与术语注解。
// 事实：FACTS F34、F35、F38、P36、P37、Q10、Q22；DATA.chapters.coro（程序与真实回显）；
//   C 源码逐字取自 research/_src/lua-5.5.1/src（lcorolib.c、ldo.c、lstate.h、lstate.c、lbaselib.c、ltablib.c），行号写在左边。
scene('coro', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  // 运行权切换、独立栈、参数移交、让出和续接。
  sfx('tick', T('y24') + 0.1, { g: 0.26, p: 0.28 });
  sfx('pop', T('y35') + 0.25, { g: 0.28, p: 0.32 });
  sfx('tick', T('y38') + 0.25, { g: 0.28, p: 0.36 });
  sfx('blip', T('y40') + 0.9, { g: 0.26, p: -0.32 });
  sfx('tick', T('y61'), { g: 0.28, p: 0.34 });
  const ov = overlay(world);
  const V = DATA.chapters.coro;
  const PAGE = '#FFFFFF', HL = '#D0D0FF', SHEET = '#F6F7FC', GREY = '#5A5A5A';
  const T0 = c0 + 0.05;                 // 紧贴章节卡收走即就位，消除 0.75s 入场滞后

  // ── 工具：透明度、底色、位置与文字都由 t 直接算出（不叠补间，正放倒放一致）──
  const OP = new Map();
  const op = (el, t, a, d = 0.34) => { if (!OP.has(el)) OP.set(el, []); OP.get(el).push({ t, a, d }); return el; };
  F((t) => {
    for (const [el, ks] of OP) {
      let cv = 1, prev = 1;
      for (const k of ks) { if (t < k.t) break; const u = clamp((t - k.t) / (k.d || 0.34)); cv = prev + (k.a - prev) * (1 - (1 - u) * (1 - u)); prev = k.a; }
      el.style.opacity = cv.toFixed(3);
    }
  });
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixc = (a, b, k) => { const x = rgb(a), y = rgb(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',') + ')'; };
  /* 相接的两段窗口并成一段。
     实心底色取「进场曲线」与「退场曲线」的较小值：前一段退场（0.3 秒）与后一段进场（0.25 秒）叠在一起时，
     中间那一点会掉到白底再回到深蓝 —— 标题栏白一下又变深蓝，看着像闪。
     把相接的窗口并成一段：语义没变（本来就是连续的一段），画面也不再掉下去。窗口表变了才重新并一次。 */
  const mergeWin = (wins) => {
    const v = wins.map((w) => [w[0], w[1] == null ? Infinity : w[1]]).filter((w) => w[1] > w[0]).sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const w of v) { const p = out[out.length - 1]; if (p && w[0] <= p[1]) { if (w[1] > p[1]) p[1] = w[1]; } else out.push([w[0], w[1]]); }
    return out;
  };
  const merged = (o, src) => { if (o._mn !== src.length) { o._mn = src.length; o._mv = mergeWin(src); } return o._mv; };
  const LITE = new Map();
  const lite = (els, t0, t1 = Infinity, base = PAGE) => {
    for (const e of [].concat(els)) {
      if (!LITE.has(e)) LITE.set(e, { base, ivs: [] });
      const o = LITE.get(e); if (base !== PAGE) o.base = base;
      o.ivs.push({ t0, t1 });
    }
  };
  F((t) => {
    for (const [e, o] of LITE) {
      let k = 0;
      for (const v of merged(o, o.ivs.map((x) => [x.t0, x.t1]))) {
        if (t <= v[0]) continue;
        const a = Math.min(1, (t - v[0]) / 0.25), b = (v[1] === Infinity || t <= v[1]) ? 1 : Math.max(0, 1 - (t - v[1]) / 0.35);
        k = Math.max(k, Math.min(1 - (1 - a) * (1 - a), b * b));
      }
      e.style.backgroundColor = k <= 0 ? o.base : mixc(o.base, HL, k);
    }
  });
  const ANIM = new Map();
  const anim = (el, keys, vEl) => { ANIM.set(el, { keys, vEl }); return el; };
  F((t) => {
    for (const [el, o] of ANIM) {
      const ks = o.keys; let i = 0;
      for (let j = 0; j < ks.length; j++) { if (ks[j].t <= t) i = j; else break; }
      const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
      const dur = b.t - a.t, k = dur > 0 ? ease.io3(clamp((t - a.t) / dur)) : 1;
      el.style.left = lerp(a.x, b.x, k).toFixed(1) + 'px';
      el.style.top = lerp(a.y, b.y, k).toFixed(1) + 'px';
      const oa = a.op == null ? 1 : a.op, ob = b.op == null ? oa : b.op;
      el.style.opacity = lerp(oa, ob, k).toFixed(3);
      if (o.vEl) { const v = (b.text !== undefined && t >= b.t) ? b.text : a.text; if (o.vEl._v !== v) { o.vEl.textContent = v; o.vEl._v = v; } }
    }
  });
  const lab = (parent, x, y, text, cls = 'lab navy', size = 28) => { const e = txt(parent, x, y, text, cls); e.style.fontSize = size + 'px'; return e; };

  // ═══ 版面 ═══
  const LX = 120, RX = 1420, PW = 380;
  const CHY = 480, TITLE_Y = 505, LAB_Y = 560, ROW_Y = [598, 650, 702], CI_Y = [598, 670];
  const MX = 540, MW = 860;
  const CST_Y = 896;

  // ═══ 控制通道：红点表示控制此刻在哪一侧 ═══
  rule(world, 300, CHY, 1320, { color: 'gray', h: 3 });
  const dot = svg('circle', { cx: 300, cy: CHY, r: 13, fill: RED }, ov);
  dot.dataset.name = '控制权';
  // F34、F38、P36。每次进入和交回都有明确的两端，交接之外停在执行方。
  // 主线程、协程标题和状态栏共用同一张表，避免停在错误一侧。
  const runs = [];
  const runUntil = (begin, end) => {
    if (end <= begin || (runs.length && begin <= runs.at(-1)[1])) throw Error('协程控制权交接时刻冲突');
    runs.push([begin, end]);
  };
  F(t => {
    let x = 0;
    for (const [a, b] of runs) {
      if (t < a - 0.38) break;
      if (t > b + 0.38) continue;
      const k = clamp(Math.min(t - a + 0.38, b + 0.38 - t) / 0.76);
      x = k * k * (3 - 2 * k);
      break;
    }
    dot.setAttribute('cx', lerp(300, 1620, x).toFixed(1));
  });
  const ctrlLab = lab(world, 1638, 442, '控制');
  op(ctrlLab, 0, 0); op(ctrlLab, T0, 1, 0.3);

  // ═══ 两块面板 ═══
  // 高对比度建筑切换：同帧整块切换实心深蓝/墨黑（白字）与冷白瓷底，杜绝补间中点低对比度灰蓝态；同时原生支持 slab3d
  const SOLID = [];
  const solid = (el, tx, wins, fg = NAVY, bd = INK, col = NAVY) => { SOLID.push({ el, tx, wins, fg, bd, col, on: null }); return el; };
  const solid3d = (sl, wins, onTh = 'navy', offTh = 'white') => { SOLID.push({ sl, wins, onTh, offTh, on: null }); return sl; };
  F((t) => {
    for (const o of SOLID) {
      let on = false;
      for (const [a, b] of merged(o, o.wins)) { if (t >= a && t < b) { on = true; break; } }
      if (on === o.on) continue;
      o.on = on;
      if (o.sl) {
        o.sl.setTheme(on ? o.onTh : o.offTh);
      } else {
        o.el.style.backgroundColor = on ? o.col : PAGE;
        if (o.bd) o.el.style.borderColor = on ? o.col : o.bd;
        if (o.tx) o.tx.style.color = on ? PAGE : o.fg;
      }
    }
  });
  // 面板标题条：控制在哪一侧，那一侧的标题条就是实心深蓝 + 白字
  const mkPanel = (x, title) => {
    const w = h('div', 'abs', world); px(w, x, 490, PW, 300);
    const tb = h('div', 'abs', w); px(tb, 0, 4, PW, 56);
    tb.style.borderBottom = '2px solid ' + NAVY;
    const ti = txt(tb, 12, 7, title, '');
    ti.style.font = '500 36px/1.2 "Inter", "Sans SC"'; ti.style.color = NAVY;
    op(tb, 0, 0); op(tb, T0, 1, 0.35);
    w._tb = tb; w._ti = ti;
    return w;
  };
  const wL = mkPanel(LX, '主线程（消费者）');
  const wR = mkPanel(RX, '协程（生产者）');
  const SIDEW = { L: [], R: [] };

  solid(wL._tb, wL._ti, SIDEW.L, NAVY, null);
  solid(wR._tb, wR._ti, SIDEW.R, NAVY, null);
  const lStack = lab(wL, 10, LAB_Y - 490, 'Lua 栈');
  const rStack = lab(wR, 20, LAB_Y - 490, 'Lua 栈');
  [lStack, rStack].forEach((e) => { op(e, 0, 0); op(e, T0, 1, 0.35); });
  /* 斜二测 3D Lua 栈槽（对照 fusion.html f===7 架构） */
  const Lcell = ROW_Y.map((y) => slab3d(wL, { x: 10, y: y - 490, w: 144, h: 46, d: 10, theme: 'white', text: '', size: 28 }));
  const Rcell = ROW_Y.map((y) => slab3d(wR, { x: 20, y: y - 490, w: 144, h: 46, d: 10, theme: 'white', text: '', size: 28 }));
  Lcell.forEach((s) => { op(s.el, 0, 0); op(s.el, T0, 1, 0.35); });
  Rcell.forEach((s) => { op(s.el, 0, 0); op(s.el, T0, 1, 0.35); });
  const setL = (i, s, t) => keyed(Lcell[i].v).at(t, { html: s });
  const setR = (i, s, t) => keyed(Rcell[i].v).at(t, { html: s });
  const LW = [[], [], []], RW = [[], [], []];
  const fillL = (i, t0, t1) => LW[i].push([t0, t1]);
  const fillR = (i, t0, t1) => RW[i].push([t0, t1]);
  Lcell.forEach((s, i) => solid3d(s, LW[i], 'navy', 'white'));
  Rcell.forEach((s, i) => solid3d(s, RW[i], 'navy', 'white'));

  // CallInfo 链：3D 斜二测卡片；卡里一排可见指令槽，红标 pc 由时间纯函数步进
  const CI_TH = { front: '#FFFFFF', top: '#E8E9FF', side: '#C5C8EC', stroke: NAVY, text: NAVY };
  const CI_HI = { front: '#D0D0FF', top: '#E8E9FF', side: '#A6A8E8', stroke: NAVY, text: NAVY };
  const CI_NAVY = { front: NAVY, top: '#3B3BA0', side: '#000058', stroke: NAVY, text: '#FFFFFF' };   // 接住返回值的那一帧
  const ALL_CI = [];
  const mkCI = (parent, x, y, lv) => {
    const c = h('div', 'abs', parent); px(c, x, y - 490, 186, 62);
    const sv = svg('svg', { width: 186, height: 62, viewBox: '0 0 186 62', style: 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none' }, c);
    const bx = obox(sv, 0, 0, 186, 62, 8, CI_TH, { sw: 1.8 });
    const nm = h('div', 'abs', c, '层 ' + lv); px(nm, 12, 4); nm.style.font = '500 26px/1.2 "Inter", "Sans SC"'; nm.style.color = NAVY;
    const ins = [];
    for (let i = 0; i < 4; i++) {
      const e = cell(c, { x: 12 + i * 42, y: 38, w: 34, h: 14, text: '' });
      e.style.borderColor = NAVY; e.style.background = '#F2F4FC';
      ins.push(e);
    }
    const pc = h('div', 'abs', c); px(pc, 6, 36, 5, 18); pc.style.background = RED;
    op(c, 0, 0); op(nm, 0, 0); op(pc, 0, 0); ins.forEach((e) => op(e, 0, 0));
    const o = { el: c, nm, ins, pc, bx, pcKeys: [{ t: 0, i: 0 }], hiWins: [], curI: -1, curHi: null };
    ALL_CI.push(o);
    return o;
  };
  const Lci = [mkCI(wL, 174, CI_Y[0], 1), mkCI(wL, 174, CI_Y[1], 2)];
  const Rci = [mkCI(wR, 184, CI_Y[0], 1), mkCI(wR, 184, CI_Y[1], 2)];
  const ciLab = (parent, x) => { const e = lab(parent, x, LAB_Y - 490, 'CallInfo 链'); op(e, 0, 0); return e; };
  const lChain = ciLab(wL, 174), rChain = ciLab(wR, 184);
  /* 修复 Bug 1：ciOn 同时显出 4 个指令槽 o.ins，让红色 pc 标落在真实可见指令格上 */
  const ciOn = (t) => {
    [...Lci, ...Rci].forEach((o) => {
      op(o.el, t, 1, 0.35); op(o.nm, t, 1, 0.35); op(o.pc, t, 1, 0.3);
      o.ins.forEach((e) => op(e, t, 1, 0.3));
    });
  };
  /* 修复 Bug 2：pcAt 按时间登记关键帧，由帧函数纯函数求值，正放倒放完全一致 */
  const pcAt = (o, i, t) => { o.pcKeys.push({ t, i }); o.pcKeys.sort((a, b) => a.t - b.t); };
  const ciLite = (list, t0, t1) => list.forEach((o) => o.hiWins.push([t0, t1]));
  F((t) => {
    for (const o of ALL_CI) {
      let idx = 0;
      for (const k of o.pcKeys) if (t >= k.t) idx = k.i; else break;
      if (idx !== o.curI) {
        o.curI = idx;
        o.pc.style.left = (6 + idx * 42) + 'px';
        o.ins.forEach((e, k) => { e.style.background = k === idx ? HL : '#F2F4FC'; });
      }
      const hi = (o.navyWins || []).some(([a, b]) => t >= a && t < b) ? 2 : o.hiWins.some(([a, b]) => t >= a && t < b) ? 1 : 0;
      if (hi !== o.curHi) {
        o.curHi = hi;
        o.bx.setTheme(hi === 2 ? CI_NAVY : hi ? CI_HI : CI_TH);
        o.nm.style.color = hi === 2 ? '#FFFFFF' : NAVY;   // 反白时「层 N」随之转白，不压在深蓝底上
      }
    }
  });

  // ═══ C 栈：resume 设下的跳转点 ═══
  const cstLab = lab(world, 120, 900, 'C 栈', 'lab ink');
  op(cstLab, 0, 0); op(cstLab, T0, 1, 0.3);
  const mkC = (t, x, showAt, w = 190) => {
    const e = cell(world, { x, y: CST_Y, w, h: 46, text: t, cls: 'c' });
    e.firstChild.style.fontSize = '28px';
    op(e, 0, 0);
    if (showAt != null) op(e, showAt, 1, 0.35);
    return e;
  };
  const cResume = mkC('resume', 280, T0);
  const cSort = mkC('table.sort', 490);
  const cCmp = mkC('比较函数', 700);
  // r11：cCmp 只在 y27–y28；y53–y54、y56–y57 讲 table.sort 本身，用 CW2 反白 cSort
  const CW = [], CW2 = [];
  solid(cCmp, cCmp.firstChild, CW, INK, INK, INK);
  solid(cSort, cSort.firstChild, CW2, INK, INK, INK);
  const jpLab = lab(world, 232, 838, '跳转点');
  op(jpLab, 0, 0);
  const jpArrow = path(ov, 'M375,872 L375,890', 'red', { w: 3 });
  /* 跳转点的红箭头与「跳转点」三个字同时在 y39 出现：原来箭头从开场就挂在 resume 上，两分多钟没人解释 */
  const tJump = T('y39', '跳转点') - 0.2;
  arrowIn(jpArrow, tJump, 0.35);
  const deepLab = lab(world, 910, 906, '越往右越深', 'lab ink');
  op(deepLab, 0, 0);

  // ═══ 中列：终端、global_State、注解 ═══
  const tm = term(world, { x: MX, y: 570, w: MW, size: 28 });
  const cmdRow = tm.cmd('lua ' + V.file, T0, { cps: 22, cursorUntil: T('y12') });
  op(cmdRow.row, 0, 0); op(cmdRow.row, T0, 1, 0.3);
  const tmOut = (i, t) => {
    const r = h('div', 'out', tm.el, '<span class="v">' + esc(V.runs[0].out[i]).replace(/\t/g, '    ') + '</span>');
    r.style.fontSize = '28px';
    op(r, 0, 0); op(r, t, 1, 0.3);
    return r;
  };
  /* 共享底座 global_State（参照 fusion.html f===7：底部实心深蓝斜二测 3D 基座 + 上方三块斜二测子系统体块） */
  const G = h('div', 'abs', world); px(G, MX, 566, 830, 212);
  op(G, 0, 0);
  const gBase = slab3d(G, { x: 0, y: 146, w: 820, h: 56, d: 12, theme: 'navy', text: 'global_State（所有协程共用）', size: 28 });
  const gItems = [['全局表', '注册表里'], ['字符串表', 'strt'], ['垃圾回收器', 'GCmarked']].map(([n, s2], i) => {
    const b = slab3d(G, { x: 12 + i * 272, y: 20, w: 248, h: 72, d: 10, theme: 'white', text: n, size: 30 });
    const t2 = lab(G, 12 + i * 272, 102, s2);
    op(b.el, 0, 0); op(t2, 0, 0);
    return [b, t2];
  });
  const glossAt = (t0, t1, term, text, y, x) => {
    const e = gloss(world, { x: x || 700, y: y || 796, w: 700, term, text });
    op(e, 0, 0); op(e, t0, 1, 0.35);
    if (t1 != null) op(e, t1, 0, 0.4);
    return e;
  };

  // ═══ 证据带：一次只放一段源码；正在讲的那一行亮着，其余退淡 ═══
  const EX = {
    src: { f: 'c14_coro.lua', k: 'lua', rows: [[2, V.src[1]], [3, V.src[2]], [4, V.src[3]], [5, V.src[4]], [6, V.src[5]]] },
    csrc: { f: 'c14_coro.lua', k: 'lua', rows: [[7, V.src[6]], [8, V.src[7]], [9, V.src[8]]] },
    psrc: { f: 'c14_coro.lua', k: 'lua', rows: [[11, V.src[10]], [12, V.src[11]], [13, V.src[12]], [14, V.src[13]]] },
    psrc2: { f: 'c14_coro.lua', k: 'lua', rows: [[16, V.src[15]], [17, V.src[16]], [18, V.src[17]]] },
    ci: { f: 'lstate.h', k: 'c', rows: [[189, '  StkIdRel top;  /* top for this function */'], [190, '  struct CallInfo *previous, *next;  /* dynamic call link */'], [191, '  union {'], [192, '    struct {  /* only for Lua functions */'], [193, '      const Instruction *savedpc;']] },
    lstate: { f: 'lstate.h', k: 'c', rows: [[285, 'struct lua_State {'], [286, '  CommonHeader;'], [287, '  lu_byte allowhook;'], [288, '  TStatus status;'], [289, '  StkIdRel top;  /* first free slot in the stack */']] },
    yldB: { f: 'lcorolib.c', k: 'c', rows: [[113, 'static int luaB_yield (lua_State *L) {'], [114, '  return lua_yield(L, lua_gettop(L));'], [115, '}']] },
    ci2: { f: 'lstate.h', k: 'c', rows: [[189, '  StkIdRel top;  /* top for this function */'], [190, '  struct CallInfo *previous, *next;  /* dynamic call link */'], [191, '  union {'], [192, '    struct {  /* only for Lua functions */'], [193, '      const Instruction *savedpc;']] },
    /* y12–y15 合成一段：create、resume、yield 三个库函数在同一个文件里，按文件里的先后排（57 → 96 → 113），
       旁白讲到哪个就亮哪一行。原来 12 秒里换三段源码，每段两三秒，来不及看 */
    cry: { f: 'lcorolib.c', k: 'c', rows: [[57, 'static int luaB_coresume (lua_State *L) {'], [60, '  r = auxresume(L, co, lua_gettop(L) - 1);'], [96, 'static int luaB_cocreate (lua_State *L) {'], [99, '  NL = lua_newthread(L);'], [113, 'static int luaB_yield (lua_State *L) {'], [114, '  return lua_yield(L, lua_gettop(L));']] },
    res: { f: 'lcorolib.c', k: 'c', rows: [[64, '    return 2;  /* return false + error message */'], [65, '  }'], [66, '  else {'], [67, '    lua_pushboolean(L, 1);'], [68, '    lua_insert(L, -(r + 1));']] },
    wrp: { f: 'lcorolib.c', k: 'c', rows: [[106, 'static int luaB_cowrap (lua_State *L) {'], [107, '  luaB_cocreate(L);'], [108, '  lua_pushcclosure(L, luaB_auxwrap, 1);'], [109, '  return 1;'], [110, '}']] },
    stt: { f: 'lcorolib.c', k: 'c', rows: [[124, 'static const char *const statname[] ='], [125, '  {"running", "dead", "suspended", "normal"};']] },
    thr: { f: 'lstate.c', k: 'c', rows: [[284, '  /* create new thread */'], [285, '  o = luaC_newobjdt(L, LUA_TTHREAD, sizeof(LX), offsetof(LX, l));'], [286, '  L1 = gco2th(o);'], [287, '  /* anchor it on L stack */'], [288, '  setthvalue2s(L, L->top.p, L1);']] },
    srt: { f: 'ltablib.c', k: 'c', rows: [[279, '    lua_pushvalue(L, 2);    /* push function */'], [280, '    lua_pushvalue(L, a-1);  /* -1 to compensate function */'], [281, '    lua_pushvalue(L, b-2);  /* -2 to compensate function and \'a\' */'], [282, '    lua_call(L, 2, 1);      /* call function */'], [283, '    res = lua_toboolean(L, -1);  /* get result */']] },
    pcl: { f: 'lbaselib.c', k: 'c', rows: [[477, '  luaL_checkany(L, 1);'], [478, '  lua_pushboolean(L, 1);  /* first result if no errors */'], [479, '  lua_insert(L, 1);  /* put it in place */'], [480, '  status = lua_pcallk(L, lua_gettop(L) - 2, LUA_MULTRET, 0, 0, finishpcall);'], [481, '  return finishpcall(L, status, 0);']] },
    stt2: { f: 'lstate.h', k: 'c', rows: [[290, '  struct global_State *l_G;'], [291, '  CallInfo *ci;  /* call info for current function */'], [292, '  StkIdRel stack_last;  /* end of stack (last element + 1) */'], [293, '  StkIdRel stack;  /* stack base */'], [294, '  UpVal *openupval;  /* list of open upvalues in this stack */']] },
    glb: { f: 'lstate.h', k: 'c', rows: [[332, '  l_mem GCmarked;  /* number of objects marked in a GC cycle */'], [334, '  stringtable strt;  /* hash table for strings */'], [335, '  TValue l_registry;']] },
    rs2: { f: 'ldo.c', k: 'c', rows: [[984, '  luai_userstateresume(L, nargs);'], [985, '  api_checkpop(L, (L->status == LUA_OK) ? nargs + 1 : nargs);'], [986, '  status = luaD_rawrunprotected(L, resume, &nargs);'], [987, '   /* continue running after recoverable errors */'], [988, '  status = precover(L, status);']] },
    jp: { f: 'ldo.c', k: 'c', rows: [[162, '  lua_longjmp lj;'], [163, '  lj.status = LUA_OK;'], [164, '  lj.previous = L->errorJmp;  /* chain new error handler */'], [165, '  L->errorJmp = &lj;'], [166, "  LUAI_TRY(L, &lj, f, ud);  /* call 'f' catching errors */"]] },
    yk: { f: 'ldo.c', k: 'c', rows: [[1021, '  L->status = LUA_YIELD;'], [1022, '  ci->u2.nyield = nresults;  /* save number of results */'], [1023, '  if (isLua(ci)) {  /* inside a hook? */']] },
    thr2: { f: 'ldo.c', k: 'c', rows: [[1028, '  else {'], [1029, '    if ((ci->u.c.k = k) != NULL)  /* is there a continuation? */'], [1030, '      ci->u.c.ctx = ctx;  /* save context */'], [1031, '    luaD_throw(L, LUA_YIELD);'], [1032, '  }']] },
    // P36。沿相同行号跨过三个原来分开换页的时刻，保留识别、收尾、继续三步。
    resumePath: { f: 'ldo.c', k: 'c', rows: [
      [925, '    lua_assert(L->status == LUA_YIELD);'],
      [926, '    L->status = LUA_OK;'],
      [942, '      luaD_poscall(L, ci, n);'],
      [944, '    unroll(L, NULL);'],
      [871, '  while ((ci = L->ci) != &L->base_ci) {'],
    ] },
    cont: { f: 'ldo.c', k: 'c', rows: [[936, '      if (ci->u.c.k != NULL) {  /* does it have a continuation function? */'], [937, '        lua_unlock(L);'], [938, '        n = (*ci->u.c.k)(L, LUA_YIELD, ci->u.c.ctx); /* call continuation */'], [939, '        lua_lock(L);'], [940, '        api_checknelems(L, n);']] },
    ncc: { f: 'lstate.h', k: 'c', rows: [[95, "** About 'nCcalls':  This count has two parts: the lower 16 bits counts"], [96, '** the number of recursive invocations in the C stack; the higher'], [97, "** 16 bits counts the number of non-yieldable calls in the stack."], [98, '** (They are together so that we can change and save both with one'], [99, '** instruction.)']] },
    yb: { f: 'ldo.c', k: 'c', rows: [[1015, '  if (l_unlikely(!yieldable(L))) {'], [1016, '    if (L != mainthread(G(L)))'], [1017, '      luaG_runerror(L, "attempt to yield across a C-call boundary");']] },
  };
  const BAND = {};
  for (const k in EX) {
    const e = EX[k];
    const maxLen = Math.max(0, ...e.rows.map((r) => (r[1] || '').length));
    const sz = maxLen > 68 ? 23 : maxLen > 56 ? 25 : 28;
    const b = code(world, { x: 120, y: 186, w: 1180, lines: e.rows, kind: e.k, size: sz });
    op(b.el, 0, 0);
    b.rows.forEach((r) => op(r, 0, DIMT));
    BAND[k] = b;
  }
  let CURB = null;
  const band = (k, tIn) => {
    // 退场要 0.4 秒：退得太快，宿主累计不透明度会一下子跌破 BARGATE，条在半路被掐掉，
    // 那行字从白字（压深蓝条）一下变回黑字，合成色在两三帧里转一圈，看着像闪。
    if (CURB && CURB !== k) op(BAND[CURB].el, tIn - 0.4, 0, 0.4);
    CURB = k;
    op(BAND[k].el, tIn, 1, 0.35);
    hudFile(tIn, EX[k].f);
  };
  // 讲到哪里亮到哪里：一行一个深蓝带（同一行可以有多个时间窗，都由 t 直接算），其余行退淡
  const ROWW = new Map();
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
  const barWin = (row, wins) => {
    if (!ROWW.has(row)) { ROWW.set(row, []); row._bar = h('i', 'bar', row); row.insertBefore(row._bar, row.firstChild); }
    for (const w of wins) ROWW.get(row).push(w);
    fixWin(ROWW.get(row));
  };
  F((t) => {
    for (const [row, wins] of ROWW) {
      let k = 0, a = 0, c = Infinity;
      for (const [x, e] of wins) {
        if (t <= x) continue;
        const u = Math.min(1, (t - x) / 0.25);
        const v = (e === Infinity || t <= e) ? 1 : Math.max(0, 1 - (t - e) / 0.4);
        const kk = Math.min(1 - (1 - u) * (1 - u), v * v);
        if (kk > k) { k = kk; a = x; c = e; }        /* 记下是哪一段窗：读入线按窗单调推进 */
      }
      /* 高亮行：底色要么整块深蓝（配白字），要么没有 —— 半透明的深蓝底上白字只有 2~4:1，看不清，
         所以这里不取中间态：条要么完全不透明，要么完全透明。 */
      const on = k >= 0.62 && effOp(row) >= BARGATE;
      row._bar.style.opacity = on ? '1' : '0';
      if (on !== row._hlon) { row._hlon = on; row.classList.toggle('hlon', on); }
      if (on) softenCode(row._bar, t, a, c);
    }
  });
  const walk = (k, segs) => segs.forEach(([r, t, e]) => {
    op(BAND[k].rows[r], t, 1, 0.25);
    op(BAND[k].rows[r], e, DIMT, 0.25);
    barWin(BAND[k].rows[r], [[t, e]]);
  });
  const walkBand = (k, t0, step, order) => walk(k, order.map((r, i) => [r, t0 + i * step, t0 + (i + 1) * step]));

  // ═══════════════════════════════════════════════════════
  // y1–y12：生产者依次交出 lua、is、small
  // ═══════════════════════════════════════════════════════
  const t1 = T('y1'), t2 = T('y2'), t3 = T('y3'), t4 = T('y4'), t5 = T('y5'), t6 = T('y6'), t7 = T('y7');
  const t8 = T('y8'), t9 = T('y9'), t10 = T('y10'), t11 = T('y11'), t12 = T('y12');
  // y1：一个生产者，依次交出 lua、is、small —— 三个词先到生产者手里
  band('src', T0, t2 - 0.05);
  walk('src', [[0, t1, t1 + 2.0], [1, t1 + 2.0, t2 - 0.05]]);
  // y2：消费者每次取走一个，改成大写 —— 控制交回消费者，词一个一个搬过去
  band('csrc', t2, t4 - 0.05);
  walk('csrc', [[1, t2 + 0.3, t3 + 0.2], [2, t3 + 0.2, t4 - 0.05]]);
  const delivered = [t1 + 2.64, t2 + 0.68, t2 + 2.62];
  ['lua', 'is', 'small'].forEach((word, i) => {
    const at = delivered[i];
    runUntil(i ? delivered[i-1] + 1 : t1 + 0.42, at);
    setR(i, word, t1 + 0.25); fillR(i, t1 + 0.25, at);
    setR(i, '', at); setL(i, word.toUpperCase(), at); fillL(i, at, t4 + 0.25);
    sfx('chime', at, { g: 0.35 });
  });
  sfx('tick', t1 + 0.25, { g: 0.35 });
  runUntil(t4 + 0.25, t4 + 2.1);
  runUntil(t5 + 0.2, t5 + 1.7);
  runUntil(t6 + 0.9, t6 + 1.9);
  runUntil(t8 + 0.2, t9 + 0.7);
  runUntil(t10 + 0.2, t10 + 1.1);
  runUntil(t11 + 0.2, t11 + 1.5);
  // y3：拼在一起，是 lua is small
  const tm1 = tmOut(0, t3 + 0.15);
  hl(tm1, t3 + 1.9, t4 - 0.3);
  sfx('pop', t3 + 0.15, { g: 0.45 });
  // y4：生产者每交出一个词，就停在那里，等消费者来取 —— 回到一次交接，慢慢看
  band('src', t4, t10 + 2.2);
  walk('src', [
    [2, t4 + 0.25, t5 + 0.2], [1, t5 + 0.2, t5 + 1.7], [2, t5 + 1.7, t6 + 0.25],
    [0, t6 + 0.25, t7 + 0.2], [2, t7 + 0.2, t8 + 0.2], [0, t8 + 0.2, t8 + 2.1], [4, t8 + 2.1, t9 + 0.7],
    [2, t10 + 0.2, t10 + 2.05],
  ]);
  setL(0, '', t4 + 0.25); setL(1, '', t4 + 0.25); setL(2, '', t4 + 0.25);
  setR(0, 'lua', t4 + 0.25); fillR(0, t4 + 0.25, t4 + 2.1);
  /* 修复 Bug 3：用清晰独立的 suspended 暂停徽标替代压边框红条，停在控制通道上方空白处（1420..1616），恢复时干净关闭 */
  const pause = h('div', 'abs', world); px(pause, 1420, 432, 198, 40);
  css(pause, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', background: SHEET, border: '2px solid ' + RED, borderLeft: '6px solid ' + RED, boxSizing: 'border-box' });
  const pSvg = svg('svg', { width: 14, height: 18, viewBox: '0 0 14 18', style: 'display:block;flex:none' }, pause);
  svg('rect', { x: 1, y: 1, width: 4, height: 16, fill: RED }, pSvg);
  svg('rect', { x: 9, y: 1, width: 4, height: 16, fill: RED }, pSvg);
  const pTxt = h('span', '', pause, 'suspended');
  pTxt.style.cssText = 'font:500 24px/1 "Mono","Sans SC";color:' + NAVY;
  op(pause, 0, 0); op(pause, t4 + 2.1, 1, 0.3);
  setR(0, '', t4 + 2.1); setL(0, 'LUA', t4 + 2.1); fillL(0, t4 + 2.1, t8 + 0.2);
  sfx('chime', t4 + 2.1, { g: 0.4 });
  // y5：下一次，从停下的地方接着走
  op(pause, t5 + 0.2, 0, 0.3);
  setR(0, 'is', t5 + 0.2); fillR(0, t5 + 0.2, t5 + 1.7);
  setR(0, '', t5 + 1.7); setL(1, 'IS', t5 + 1.7); fillL(1, t5 + 1.7, t8 + 0.2);
  sfx('chime', t5 + 1.7, { g: 0.35 });
  // y6–y7：停、醒、再走；Lua 叫它协程
  setL(0, '', t8 + 0.2); setL(1, '', t8 + 0.2); setR(0, '', t8 + 0.2);
  // r11：定义提前到 y6 开头、留到 y8 前（可读停留 3.2s → 约 5.9s）
  glossAt(T('y6') + 0.1, t8 - 0.15, '协程', '能在半路停下、过后再接着走的执行过程');   // 注解先给完整定义（F31），不只是「能暂停再继续」
  sfx('pop', t7, { g: 0.45 });
  op(tm.el, T('y6'), DIMT, 0.5);

  // ═══════════════════════════════════════════════════════
  // y8–y11：普通函数调用 与 协程 的对比
  // ═══════════════════════════════════════════════════════
  // 两块对比牌：正在讲的那一块是实心深蓝 + 白字
  const plate = (x, text) => {
    const e = h('div', 'abs', world); px(e, x, 500, 420, 64);
    e.style.border = '2px solid ' + NAVY; e.style.background = PAGE;
    e.style.font = '500 38px/60px "Inter", "Sans SC"'; e.style.textAlign = 'center';
    const sp = h('span', '', e, text); sp.style.position = 'relative'; sp.style.color = NAVY;
    op(e, 0, 0); op(e, t8 + 0.2, 1, 0.3); op(e, t12 - 0.3, 0, 0.3);
    return [e, sp];
  };
  const [cmpA, cmpAtx] = plate(540, '普通函数调用');
  const [cmpB, cmpBtx] = plate(980, '协程');
  const AW = [], BW = [];
  solid(cmpA, cmpAtx, AW, NAVY, NAVY); solid(cmpB, cmpBtx, BW, NAVY, NAVY);
  AW.push([t8 + 0.2, t10 + 0.2]);
  BW.push([t10 + 0.2, t12 - 0.3]);
  // y10：协程在半路停下，控制交还调用方 —— 右侧那道红杠标着停下来的位置
  op(pause, t10 + 1.25, 1, 0.3);
  // y11：过后从停下的地方接着走 —— 控制再交给协程；走完一段，又交还
  op(pause, t11 + 0.2, 0, 0.3);
  // 让出后仍能看到暂停点，消费者和生产者的交接由下方两条栈上的控制点表示。
  walk('src', [[2, t10 + 2.2, t11 + 0.05]]);
  walk('src', [[1, t11 + 0.2, t12 - 0.05]]);

  // ═══════════════════════════════════════════════════════
  // y12–y22：coroutine.create / resume / yield / wrap / status
  // ═══════════════════════════════════════════════════════
  setL(0, '', T('y12') - 0.05); setR(0, '', T('y12') - 0.05);
  band('cry', T('y12'), T('y16') - 0.05);
  // 六行不再加空档：加了会压到下面的控制通道（红点 y 467–493）；函数之间靠行号的跳变（60 → 96、99 → 113）分开
  const tYw = T('y15', 'yield');
  walk('cry', [
    [2, T('y12') + 0.25, T('y12') + 1.9],          // 96  luaB_cocreate：把一个函数包成协程
    [3, T('y12') + 1.9, T('y14') - 0.05],          // 99  lua_newthread：新线程有了，还没开始走
    [0, T('y14') + 0.25, T('y14') + 1.4],          // 57  luaB_coresume
    [1, T('y14') + 1.4, T('y15', '或者') - 0.1],   // 60  auxresume：一直走到函数结束……
    [4, T('y15', '或者') - 0.1, tYw + 0.65],       // 113 ……或者它调用 yield（luaB_yield）
    [5, tYw + 0.65, T('y16') - 0.05],              // 114 lua_yield
  ]);
  band('res', T('y16'), T('y19') - 0.05);
  walkBand('res', T('y16') + 0.25, 2.2, [3, 0, 1, 4, 2]);
  band('wrp', T('y19'), T('y21') - 0.05);
  walkBand('wrp', T('y19') + 0.25, 1.5, [0, 1, 2, 3, 4]);
  band('stt', T('y21'), T('y22') + 0.3);
  walkBand('stt', T('y21') + 0.25, 1.3, [1, 0]);
  sfx('whoosh', T('y12'), { g: 0.35 }); sfx('whoosh', T('y16'), { g: 0.35 });
  sfx('whoosh', T('y21'), { g: 0.35 });
  // 状态：suspended / running / dead（当前的那个变蓝）
  const stateBox = h('div', 'abs', world); px(stateBox, MX, 500, 860, 60);
  op(stateBox, 0, 0);
  const SW = [[], [], []];
  const states = ['suspended', 'running', 'dead'].map((n, i) => {
    const e = h('div', 'abs', stateBox);
    px(e, i * 300, 0, 260, 60);
    e.style.border = '2px solid ' + NAVY; e.style.background = PAGE;
    e.style.font = '500 32px/56px "Mono", "Sans SC"'; e.style.textAlign = 'center';
    const sp = h('span', '', e, n); sp.style.position = 'relative'; sp.style.color = GREY;
    op(e, 0, 0); op(e, T('y13') + 0.1, 1, 0.3);
    return [e, sp];
  });
  states.forEach(([e, sp], k) => solid(e, sp, SW[k], GREY, NAVY));
  op(stateBox, T('y13') + 0.1, 1, 0.3);
  const enter = T('y14') + 0.3, suspend = T('y15', 'yield') - 0.1;
  const finalRun = T('y22', 'running') - 0.1, ended = T('y22', 'dead') - 0.1;
  const send = T('y18') + 0.82, wrap = T('y20') + 0.52;
  runUntil(enter, suspend);
  runUntil(send, T('y19') - 0.12);
  runUntil(wrap, T('y21') - 0.1);
  runUntil(finalRun, ended);
  SW[0].push([T('y13') + 0.15, enter], [suspend, send], [T('y19') - 0.12, wrap], [T('y21') - 0.1, finalRun]);
  SW[1].push([enter, suspend], [send, T('y19') - 0.12], [wrap, T('y21') - 0.1], [finalRun, ended]);
  SW[2].push([ended, T('y23') - 0.3]);
  op(states[0][0], T('y23') - 0.3, 0, 0.3); op(states[1][0], T('y23') - 0.3, 0, 0.3); op(states[2][0], T('y23') - 0.3, 0, 0.3);
  op(stateBox, T('y23') - 0.3, 0, 0.3);
  // 面板标题条跟着控制走（讲到哪一侧，哪一侧的标题条就是实心深蓝）
  // y16–y18：resume 的返回值
  setL(0, 'true', T('y16') + 0.2); fillL(0, T('y16') + 0.2, T('y17'));
  setL(1, 'lua', T('y17') + 0.2); fillL(1, T('y17') + 0.2, T('y18') - 0.15);
  sfx('blip', T('y16') + 0.2, { g: 0.4 }); sfx('blip', T('y17') + 0.2, { g: 0.35 });
  // y18：resume 递进去的参数成了 yield 的返回值
  setL(0, '', T('y18') - 0.15); setL(1, '', T('y18') - 0.15); setR(0, '', T('y18') - 0.15);
  /* 「参数」从主线程的栈搬到协程的栈：绕开终端区（芯片横穿过去会盖住命令行与回显）；
     落进格子之后芯片先收干净，格子里再出现「参数」——两者不同时出现在同一位置 */
  const param = cell(world, { x: 0, y: 0, w: 140, h: 44, text: '' });
  // r11：搬运途中的值改成实心深蓝 + 白字（与 y38/y50 的「参数」芯片同一画法）。淡紫芯片 140×44 在画面上太弱，
  //      y50 那一次横穿过去，像素静止闸门当作没动
  css(param, { background: NAVY, borderColor: NAVY }); param.firstChild.style.color = PAGE;
  // r11：「参数」芯片可见 1.2s → 2.2s（F04 下限 1.9s，实测 1.8s 不够），落格与写入随之后移
  anim(param, [
    { t: 0, x: 130, y: 598, op: 0, text: '' },
    { t: T('y18') + 0.1, x: 130, y: 598, op: 0, text: '' },
    { t: T('y18') + 0.3, x: 130, y: 598, op: 1, text: '参数' },
    { t: T('y18') + 0.65, x: 130, y: 782, op: 1, text: '参数' },
    { t: T('y18') + 1.25, x: 1440, y: 782, op: 1, text: '参数' },
    { t: T('y18') + 1.65, x: 1440, y: 598, op: 1, text: '参数' },
    { t: T('y18') + 2.2, x: 1440, y: 598, op: 1, text: '参数' },
    { t: T('y18') + 2.5, x: 1440, y: 598, op: 0, text: '' },
  ], param.firstChild);
  setR(0, '参数', T('y18') + 2.6); fillR(0, T('y18') + 2.6, T('y18') + 3.6);
  setR(0, '', T('y19') - 0.1);            // 讲完就收：原来「参数」一直留在协程栈里到 y31，四十多秒没人提
  sfx('chime', T('y18') + 1.2, { g: 0.4 });
  // y19–y20：wrap 把协程包成普通函数，每调用一次唤醒一次
  sfx('drive', T('y20') + 0.1, { g: 0.3 });

  // ═══════════════════════════════════════════════════════
  // y23–y29：不是操作系统线程；协程也有到不了的地方
  // ═══════════════════════════════════════════════════════
  band('thr', T('y23'), T('y26') - 0.05);
  walkBand('thr', T('y23') + 0.25, 1.9, [1, 2, 3, 4, 0]);
  /* CallInfo 链在 y31「调用到了哪一层」才出现：原来 y25 就摆出来，「层 1 / 层 2」和指令格要等二十秒才有人讲 */
  const tCI = T('y31', '调用') - 0.2;
  ciOn(tCI);
  op(lChain, tCI, 1, 0.35); op(rChain, tCI, 1, 0.35);
  runUntil(T('y24') + 0.1, T('y25'));
  runUntil(T('y27') + 0.2, T('y28'));
  runUntil(T('y29') + 0.45, T('y30') - 0.1);
  runUntil(T('y38') + 1.42, T('y44') + 0.4);
  runUntil(T('y48', '停着') + 0.45, T('y52') - 0.1);   // 控制在 926 行「L->status = LUA_OK」亮起那一刻才交给协程（见 y48 段）
  runUntil(T('y53') + 0.35, T('y57') + 1.4);
  runUntil(T('y60') + 0.3, T('y62') + 0.51);
  runUntil(T('y63') + 0.2, T('y64') - 0.15);
  for (const [i, interval] of runs.entries()) {
    SIDEW.L.push([i ? runs[i - 1][1] : T0, interval[0]]);
    SIDEW.R.push(interval);
  }
  SIDEW.L.push([runs.at(-1)[1], Infinity]);
  op(pause, T('y25'), 1, 0.3);
  op(pause, T('y27'), 0, 0.25);
  pcAt(Rci[0], 2, T('y25'));
  // y26：sort 的 C 帧上栈
  op(deepLab, T('y26') + 0.3, 1, 0.35);
  // y27：协程走进 table.sort 的比较函数
  CW.push([T('y27'), T('y28')]);
  // y28：不让出，resume 返回 false
  op(tm.el, T('y27') + 0.6, 1, 0.5);
  const tmErr = tmOut(1, T('y28') + 0.25);
  hl(tmErr, T('y28') + 3.0, T('y29') - 0.3);
  const barrier = path(ov, 'M468,896 L468,942 M456,904 L480,934 M480,904 L456,934', 'red', { w: 3.5 });
  arrowIn(barrier, T('y28') + 0.1, 0.4);
  sfx('error', T('y28') + 0.1, { g: 0.5 });
  to(barrier, T('y29'), { opacity: 0, duration: 0.4 });
  op(tm.el, T('y29') + 0.2, DIMT, 0.5);
  op(deepLab, T('y29'), 0, 0.35);
  // y29：换成 pcall：C 帧换成 pcall，并登记续接函数
  const cPcall = mkC('pcall', 490);
  /* 续接函数 finishpcall 只在 y58 讲到时出现（原来 y29 就挂在 pcall 上方，三十多秒没人解释）；
     位置在 pcall 帧的右上方，左缘离主线程的 lua_State 框 28px（原来压在框的右下角上），一根短线连到它登记所在的 pcall 帧 */
  const contChip = h('div', 'abs', world);
  px(contChip, 530, 790, 240, 58);
  contChip.style.border = '2px solid ' + INK; contChip.style.background = PAGE;
  contChip.style.font = '500 28px/54px "Mono", "Sans SC"'; contChip.style.textAlign = 'center';
  const contTx = h('span', '', contChip, 'finishpcall'); contTx.style.position = 'relative'; contTx.style.color = INK;
  solid(contChip, contTx, [[T('y58') + 0.5, T('y63') - 0.2]], INK, INK, INK);
  op(contChip, 0, 0);
  const contReg = path(ov, 'M600,850 L600,894', 'ink', { w: 2.5, arrow: false });
  op(contReg, 0, 0); op(contReg, T('y58') + 0.6, 1, 0.3); op(contReg, T('y63') - 0.2, 0, 0.35);

  // ═══════════════════════════════════════════════════════
  // y30–y37：协程停下时留住什么；lua_State 与 global_State
  // ═══════════════════════════════════════════════════════
  band('psrc', T('y26'), T('y29') - 0.05);
  walkBand('psrc', T('y26') + 0.25, 1.9, [0, 1, 2, 3]);
  band('psrc2', T('y29'), T('y30') - 0.05);
  walkBand('psrc2', T('y29') + 0.25, 1.2, [0, 1, 2]);
  band('ci', T('y30'), T('y33') - 0.05);
  // r11：y31「局部变量 / 调用到了哪一层」对 189 top、190 previous/next；y32「哪条指令」对 193 savedpc
  walkBand('ci', T('y30') + 0.25, 1.5, [2, 0, 1, 3, 4]);
  // y31：局部变量
  setR(0, 'w', T('y31') + 0.2); fillR(0, T('y31') + 0.2, T('y33'));
  setL(0, 'out', T('y31') + 0.5); fillL(0, T('y31') + 0.5, T('y33'));
  // y32：每层走到哪条指令
  pcAt(Rci[0], 3, T('y32')); pcAt(Lci[0], 1, T('y32'));
  sfx('tick', T('y32') + 0.2, { g: 0.35 });
  // y33：基本类型里的线程就是协程（停在 1180px 代码带右侧空白处，绝不与 5 行 lstate 代码重叠）
  const threadChip = h('div', 'abs', world, '线程类型');
  px(threadChip, 1420, 412, 200, 44);
  threadChip.style.border = '2px solid ' + NAVY; threadChip.style.background = SHEET;
  threadChip.style.font = '500 28px/40px "Mono", "Sans SC"'; threadChip.style.color = NAVY; threadChip.style.textAlign = 'center';
  op(threadChip, 0, 0); op(threadChip, T('y33') + 0.2, 1, 0.35); op(threadChip, T('y34'), 0, 0.35);
  band('lstate', T('y33'), T('y35') - 0.05);
  walkBand('lstate', T('y33') + 0.25, 1.1, [0, 1, 2, 3, 4]);
  // y34：两个 lua_State（fR 右缘收到 1798 <= SAFE.r=1800）
  const fL = frame(world, { x: 120, y: 554, w: 382, h: 232, cls: 'navy' });
  const fR = frame(world, { x: 1410, y: 554, w: 388, h: 232, cls: 'navy' });
  fL.style.borderTopWidth = '6px'; fR.style.borderTopWidth = '6px';
  op(fL, 0, 0); op(fR, 0, 0);
  op(fL, T('y34'), 1, 0.4); op(fR, T('y34'), 1, 0.4);
  const stL = lab(world, 290, 748, 'lua_State');
  const stR = lab(world, 1600, 748, 'lua_State');
  op(stL, 0, 0); op(stR, 0, 0);
  op(stL, T('y34'), 1, 0.4); op(stR, T('y34'), 1, 0.4);
  glossAt(T('y34') + 0.3, T('y35') + 2.4, 'lua_State', '协程自己的栈和调用记录');
  // y35：自己的栈与 CallInfo 链
  band('stt2', T('y35'), T('y36') - 0.2);
  walkBand('stt2', T('y35') + 0.25, 1.4, [0, 1, 2, 3, 4]);
  ciLite([Lci[0], Lci[1], Rci[0], Rci[1]], T('y35') + 0.3, T('y36') - 0.1);
  glossAt(T('y35') + 3.0, T('y37') - 0.2, 'CallInfo', '记录函数、栈顶和执行位置');
  // y36：共用的一块 global_State
  op(tm.el, T('y36'), 0, 0.5);
  op(G, T('y36') + 0.2, 1, 0.45);
  gItems.forEach(([b, t2], i) => { op(b.el, T('y36') + 0.4 + i * 0.15, 1, 0.35); op(t2, T('y36') + 0.4 + i * 0.15, 1, 0.35); });
  band('glb', T('y36') + 0.3, T('y38') - 0.05);
  gItems.forEach(([, t2]) => { op(t2, T('y38'), 0, 0.45); });
  gItems.forEach(([b]) => { op(b.el, T('y61') - 0.6, 0, 0.45); });
  op(G, T('y61') - 0.6, 0, 0.45);
  walkBand('glb', T('y36') + 0.55, 1.2, [2, 1, 0]);
  // y37：两个 lua_State 都指着 global_State 底座（精准停在 G 边缘 538 与 1374，绝不刺入内部；并随 G 在 y61-0.6 一起退场）
  const pL = wire(ov, [504, 740], [536, 740], { color: 'navy', w: 3 });
  const pR = wire(ov, [1408, 740], [1374, 740], { color: 'navy', w: 3 });
  wireIn(pL, T('y37') + 2.2, 0.4); wireIn(pR, T('y37') + 2.5, 0.4);
  to(pL, T('y61') - 0.6, { opacity: 0, duration: 0.45 });
  to(pR, T('y61') - 0.6, { opacity: 0, duration: 0.45 });
  glossAt(T('y37') + 0.2, T('y38') - 0.1, 'global_State', '同一解释器中各线程共享的状态。');
  const gCellWin = [[], [], []];
  gItems.forEach(([b], i) => solid3d(b, gCellWin[i], 'navy', 'white'));
  const y37T = T('y37');
  [[2, 0], [1, 1], [0, 2]].forEach(([r, gi], i) => {   // 代码里的行 → 框里的第几块
    const t0 = y37T + 0.7 + i * 1.7, t1 = Math.min(t0 + 1.55, T('y38') - 0.1);
    walk('glb', [[r, t0, t1]]);
    gCellWin[gi].push([t0, t1]);
  });

  // ═══════════════════════════════════════════════════════
  // y38–y51：resume 与 yield 之间来回
  // ═══════════════════════════════════════════════════════
  band('rs2', T('y38'), T('y39') + 0.8);
  walkBand('rs2', T('y38') + 0.25, 1.1, [2, 0, 1, 3, 4]);
  op(jpLab, tJump, 1, 0.3);
  /* 「参数」从 C 栈上的 resume 帧搬到协程的栈：绕开 global_State 那一块（直穿会盖住「垃圾回收器」）；
     落进格子之后芯片先收干净，格子里再出现「参数」 */
  const argChip = cell(world, { x: 0, y: 0, w: 140, h: 44, text: '' });
  // r11：实心深蓝 + 白字（与 y18 的「参数」芯片同一画法）：y49–y50 之间 3.7 秒只有它在动，淡紫底太弱，闸门当作静止
  css(argChip, { background: NAVY, borderColor: NAVY }); argChip.firstChild.style.color = PAGE;
  anim(argChip, [
    { t: 0, x: 490, y: 896, op: 0, text: '' },
    { t: T('y38') + 0.55, x: 490, y: 896, op: 0, text: '' },
    // r11：y38/y50 的「参数」芯片各延长到约 2.15s 可见（F04 下限 1.9s），落格随之后移
    { t: T('y38') + 0.7, x: 490, y: 896, op: 1, text: '参数' },
    { t: T('y38') + 1.15, x: 620, y: 902, op: 1, text: '参数' },
    { t: T('y38') + 1.7, x: 1440, y: 902, op: 1, text: '参数' },
    { t: T('y38') + 2.15, x: 1440, y: 598, op: 1, text: '参数' },
    { t: T('y38') + 2.55, x: 1440, y: 598, op: 1, text: '参数' },
    { t: T('y38') + 2.85, x: 1440, y: 598, op: 0, text: '' },
    // y50：下一次 resume 的参数走同一条路进协程的栈，成为 yield 的返回值（同一个物件，同一条路，前后呼应）
    { t: T('y50') - 0.3, x: 490, y: 896, op: 0, text: '' },
    { t: T('y50') - 0.1, x: 490, y: 896, op: 1, text: '参数' },
    { t: T('y50') + 0.35, x: 620, y: 902, op: 1, text: '参数' },
    { t: T('y50') + 0.9, x: 1440, y: 902, op: 1, text: '参数' },
    { t: T('y50') + 1.4, x: 1440, y: 598, op: 1, text: '参数' },
    { t: T('y50') + 1.75, x: 1440, y: 598, op: 1, text: '参数' },
    { t: T('y50') + 2.05, x: 1440, y: 598, op: 0, text: '' },
  ], argChip.firstChild);
  setR(0, '', T('y38') + 0.6);            // 旧值先让开：芯片到达之前，格子里不许还有别的字
  setR(0, '参数', T('y38') + 2.95);        // 芯片收走之后，值才写进格子
  // r11：y39 的 jp 摘录提前 0.9s 入场、yldB 晚 0.1s 接手，可读停留 2.7s → 约 3.7s（下限 3.5s）
  band('jp', T('y39') - 0.1, T('y40') + 1.0);
  walkBand('jp', T('y39') + 0.25, 0.85, [0, 1, 3, 4]);
  glossAt(T('y39') + 0.9, T('y41') - 0.05, '跳转点', 'resume 在 C 栈上留下的返回位置');   // r11：注解多留 0.15s（可读 4.4s → 约 4.55s，下限 4.5s）
  // y40–y44：协程走到 yield，yield 沿抛出错误的路回去
  band('yldB', T('y40') + 1.0, T('y42') - 0.05);
  walkBand('yldB', T('y40') + 1.15, 1.4, [0, 1]);
  const cYield = mkC('coroutine.yield', 540, null, 300);
  band('yk', T('y42'), T('y43') - 0.05);
  walkBand('yk', T('y42') + 0.25, 1.1, [0, 1]);
  setR(0, 'lua', T('y42') + 0.3); fillR(0, T('y42') + 0.3, T('y43'));
  band('thr2', T('y43'), T('y45') - 0.05);
  walkBand('thr2', T('y43') + 0.25, 1.1, [3, 1, 4]);
  const ljArrow = wire(ov, [585, 890], [375, 890], { color: 'red', w: 3.5, bend: 60 });
  wireIn(ljArrow, T('y43') + 0.6, 0.5);
  sfx('whoosh', T('y43') + 0.6, { g: 0.4 });
  op(pause, T('y44') + 0.4, 1, 0.25);
  // y45：C 栈上比 resume 更深的部分整个被丢下 —— 说到「更深的部分」时 yield 那一帧亮起，说到「丢下」时它往下掉出 C 栈并消失
  const tDeep = T('y45', '更深') - 0.1, tDrop = T('y45', '丢下') - 0.2;
  lite(cYield, tDeep, tDrop);
  to(cYield, tDrop, { y: 40, duration: 0.45, ease: 'power2.in' });
  to(ljArrow, tDrop, { opacity: 0, duration: 0.4 });
  sfx('thud', tDrop + 0.2, { g: 0.5 });
  // r11：ci2 从 y46 才入场，y46 讲「栈和 CallInfo 链」先亮 190（previous/next），再 189/191/193
  band('ci2', T('y46') - 0.1, T('y48') - 0.05);
  walkBand('ci2', T('y46') + 0.2, 1.1, [1, 0, 2, 4, 3]);
  // y46：协程自己的栈与 CallInfo 原封不动
  ciLite([Rci[0], Rci[1], Lci[0], Lci[1]], T('y46'), T('y48'));
  fillR(0, T('y46'), T('y48')); fillL(0, T('y46'), T('y48'));
  // y48–y51：源码不换页，先标明保存的状态，传入的值交给 yield，再沿旧的帧继续。
  const resumeAt = T('y48'), finishAt = T('y49'), transferAt = T('y50'), unrollAt = T('y51');
  band('resumePath', resumeAt);
  /* 这五行摘自两个函数：925–944 在 resume() 里（中间跳过了 hook 与续接函数的分支），871 在 unroll() 里。
     行与行之间按原文的断开处留空，右边用括线标出各自所在的函数 —— 不让 871 看着像是紧接在 944 后面 */
  const RP = BAND.resumePath;
  RP.el.classList.add('resume-path');   // tools/check_layout.js 据此确认恢复过程源码不提前切走
  RP.rows[2].style.marginTop = '12px';
  RP.rows[4].style.marginTop = '22px';
  const rpTag = (r0, r1, name, tIn) => {
    const a = box(RP.rows[r0]), b = box(RP.rows[r1]);
    const y0 = a.y + 6, y1 = b.b - 6;
    const ln = path(ov, `M1318,${y0} L1330,${y0} L1330,${y1} L1318,${y1}`, 'navy', { w: 2.5, arrow: false });
    const tg = lab(world, 1346, (y0 + y1) / 2 - 18, name, 'lab navy', 28);
    tg.style.fontFamily = '"Mono", "Sans SC"';
    op(ln, 0, 0); op(tg, 0, 0);
    op(ln, tIn, 1, 0.3); op(tg, tIn + 0.1, 1, 0.3);
    op(ln, T('y52') - 0.4, 0, 0.4); op(tg, T('y52') - 0.4, 0, 0.4);
  };
  rpTag(0, 3, 'resume()', resumeAt + 0.3);
  rpTag(4, 4, 'unroll()', unrollAt + 1.3);
  /* 925 行断言「协程停着」，旁白说到「停着」时暂停牌跳一下；926 行把状态改回 LUA_OK 时摘掉暂停牌，控制点同时交给协程
     （runUntil 的起点也取这一刻）；942 行 luaD_poscall 替上次的 yield 收尾，一直亮到参数落进协程的栈 */
  const tStop = T('y48', '停着') - 0.1, tRun = tStop + 0.55;
  walk('resumePath', [
    [0, resumeAt + 0.22, tRun], [1, tRun, finishAt + 0.6],
    [2, finishAt + 0.6, unrollAt], [3, unrollAt, unrollAt + 1.54], [4, unrollAt + 1.54, T('y52') - 0.35],
  ]);
  to(pause, tStop, { scale: 1.12, duration: 0.2, ease: 'power2.out' }); to(pause, tStop + 0.2, { scale: 1, duration: 0.3, ease: 'power2.inOut' });
  op(pause, tRun, 0, 0.3);
  setR(0, '', resumeAt + 0.34);
  // r11：参数芯片延长到约 2.15s，交给 yield 的值与层 2 反白随之后移
  setR(0, '参数', transferAt + 2.15);
  fillR(0, transferAt + 2.15, unrollAt + 0.33);
  setR(0, '', T('y52') - 0.15);
  /* y49「替上次那个 yield 收尾」：942 行 luaD_poscall 收的是协程最上面那一层（让出时留下的那一帧），
     那张 CallInfo 卡亮着，直到参数开始搬运；y51「沿着 CallInfo 链」：从上往下，层 2 先接着走，再回到层 1，
     各自的红标在亮起时往前走一格。原来 y49 整句只有一行源码亮着，画面 4 秒不动 */
  ciLite([Rci[1]], finishAt + 0.15, transferAt + 2.3);
  // y50：resume 这个 C 函数把参数搬过去（C 栈上的 resume 帧亮成墨黑），参数落进协程的栈，
  // 成为 yield 的返回值：接住它的层 2 当场反白（r10 预演 y49–y50 停住 4.3 秒）
  solid(cResume, cResume.firstChild, [[transferAt - 0.1, transferAt + 2.2]], INK, INK, INK);
  Rci[1].navyWins = [[transferAt + 2.15, unrollAt + 0.2]];
  const tWalk2 = T('y51', 'CallInfo') - 0.1, tWalk1 = T('y51', '接着走') - 0.2;
  ciLite([Rci[1]], tWalk2, tWalk1);
  ciLite([Rci[0]], tWalk1, T('y52') - 0.4);
  pcAt(Rci[1], 2, tWalk2 + 0.3); pcAt(Rci[0], 0, tWalk1 + 0.3);
  sfx('chime', T('y51'), { g: 0.45 });

  // ═══════════════════════════════════════════════════════
  // y52–y62：C 边界；nCcalls；续接函数
  // ═══════════════════════════════════════════════════════
  band('srt', T('y52'), T('y55') - 0.05);
  /* r11：原来五步各 1.9 秒，第 5 步（283 行）一直亮到换页，y54 后半句「一丢就再也接不回来」画面 3.3 秒不动（像素静止闸门报 STILL）。
     改成第 5 步停在「再也」之前，随后回到 282 行 lua_call —— 接不回来的正是这一次 C 调用 —— 一直亮到换页 */
  const tSrt = T('y52') + 0.25, tBack = T('y54', '再也') - 0.05;
  walk('srt', [[3, tSrt, tSrt + 1.9], [0, tSrt + 1.9, tSrt + 3.8], [1, tSrt + 3.8, tSrt + 5.7], [2, tSrt + 5.7, T('y54') + 0.74],
               [4, T('y54') + 0.74, tBack], [3, tBack, T('y55') - 0.05]]);
  op(deepLab, T('y52') + 0.3, 1, 0.35);
  CW2.push([T('y53'), T('y54')]);
  sfx('thud', T('y54') + 0.3, { g: 0.45 });
  band('ncc', T('y55'), T('y57') - 0.05);
  // r11：table.sort/比较函数两帧留到 y58 pcall 出场（原来 y54 就收走，y56/y57 无可指的一层）。
  //      「越往右越深」在 y56 的标签进场前让位：标签占着它右半边的位置，两个留在一起会压盖约 8.8 秒。
  op(deepLab, T('y56') - 0.4, 0, 0.3);
  walkBand('ncc', T('y55') + 0.25, 1.2, [0, 1, 2, 3, 4]);
  const nccChip = h('div', 'abs', world);
  px(nccChip, 960, 888, 440, 60);
  nccChip.style.border = '2px solid ' + INK; nccChip.style.background = PAGE;
  nccChip.style.font = '500 30px/56px "Inter", "Sans SC"'; nccChip.style.textAlign = 'center';
  const nccTx = h('span', '', nccChip, '不能让出的 C 调用：1 层'); nccTx.style.position = 'relative'; nccTx.style.color = INK;
  solid(nccChip, nccTx, [[T('y56'), T('y58')]], INK, INK, INK);
  op(nccChip, 0, 0); op(nccChip, T('y56'), 1, 0.35);
  CW2.push([T('y56'), T('y57')]);
  band('yb', T('y57'), T('y58') + 0.3);
  walkBand('yb', T('y57') + 0.25, 1.1, [0, 1, 2]);
  // r11：红叉与 y28 的 barrier 同一位置、同一画法：yield 走到 resume 就停，右边那一层（table.sort + 比较函数）不能让出。
  //      （审片建议把它移到 table.sort 与比较函数之间，那样等于把边界画进了「一层」里面，不采纳）
  const barrier2 = path(ov, 'M468,896 L468,942 M456,904 L480,934 M480,904 L456,934', 'red', { w: 3.5 });
  arrowIn(barrier2, T('y57') + 0.4, 0.4);
  sfx('error', T('y57') + 0.4, { g: 0.5 });
  /* 讲完 table.sort 报错后立刻撤掉红叉，绝不留到后面讲 pcall 可以 yield */
  to(barrier2, T('y58') + 0.1, { opacity: 0, duration: 0.35 });
  op(nccChip, T('y58'), 0, 0.35);
  // y58–y60：pcall 登记了续接函数
  band('cont', T('y58') + 0.3, T('y61') - 0.05);
  // r11：y58–y59 前半亮 936（有没有续接函数），y59「续接函数」起直到 y61 亮 938（调用续接）；
  //      939/937 的 lock/unlock 不再各占一拍
  walk('cont', [[0, T('y58') + 0.55, T('y59', '续接') - 0.45], [2, T('y59', '续接') - 0.45, T('y61') - 0.6]]);
  op(contChip, T('y58') + 0.5, 1, 0.35); op(contChip, T('y63') - 0.2, 0, 0.35);
  /* 续接函数箭头沿 G 下方通道（y=817）绕到右侧间隙（x=1394）接入协程，绝不斜穿 global_State */
  // F38、P37、Q22。pcall 登记的续接函数为 finishpcall。
  glossAt(T('y59'), T('y62') - 0.2, '续接函数', '协程恢复时接手后续工作的函数。pcall 登记的是 finishpcall。', 856, 800);   // x=800：与 finishpcall 牌左右隔开 30px
  const contArrow = path(ov, 'M772,819 L1390,819 L1390,640 L1412,640', 'navy', { w: 2.5 });
  wireIn(contArrow, T('y60') + 0.2, 0.5);
  to(contArrow, T('y61') - 0.2, { opacity: 0, duration: 0.4 });
  // y61–y62：pcall 里面也能 yield
  band('pcl', T('y61'), T('y66') - 0.05);
  walkBand('pcl', T('y61') + 0.25, 1.05, [3, 0, 1, 2, 4]);
  walkBand('pcl', T('y63') + 0.3, 1.85, [1, 4, 3, 2, 0]);   // 这段源码留到片尾，上方不空着
  setR(0, '', T('y62') + 0.3);
  op(tm.el, T('y62') + 0.1, 1, 0.5);
  const tmP = tmOut(2, T('y62') + 0.5);

  // ═══════════════════════════════════════════════════════
  // y63–y67：返回值；下一章的过渡
  // ═══════════════════════════════════════════════════════
  setL(1, 'true', T('y63') + 0.3); fillL(1, T('y63') + 0.3, T('y65'));
  setL(2, 'resumed', T('y63') + 0.9); fillL(2, T('y63') + 0.9, T('y65'));
  setL(0, 'true', T('y64') + 0.2); fillL(0, T('y64') + 0.2, T('y65'));
  const tmR = tmOut(3, T('y65') - 0.2);
  hl(tmR, T('y65') + 0.3, T('y66') - 0.05);
  sfx('pop', T('y65') - 0.2, { g: 0.45 });
  // 收尾：C 栈空出来，画面交给下一章
  op(cResume, T('y65') + 0.7, DIMT, 0.8);
  to(jpArrow, T('y65') + 2.0, { opacity: 0, duration: 0.6 });
  op(jpLab, T('y65') + 2.0, DIMT, 0.6);
  // y66–y67：程序一直在造对象，却没释放过一个
  op(tm.el, T('y66'), 0, 0.6);
  const objs = [['表', 570], ['闭包', 730], ['协程', 890]].map(([n, x]) => {
    const d = disc(world, { x, y: 570, d: 150, text: n });
    d.firstChild.style.fontSize = '32px';
    op(d, 0, 0);
    return d;
  });
  objs.forEach((d, i) => { op(d, T('y66') + 0.3 + i * 1.1, 1, 0.4); sfx('pop', T('y66') + 0.3 + i * 1.1, { g: 0.35 }); });
  // 三个对象底下一个计数：亲手释放了几个。原来左边还有一块「造出来的对象一个也没释放」，把旁白原话又写一遍（F22），删掉；
  // 计数落在三个圆盘正下方居中（圆盘 570–1040），念到「亲手」时出现
  const relBox = cell(world, { x: 640, y: 736, w: 330, h: 60, text: '亲手释放：0' });
  relBox.firstChild.style.fontSize = '32px';
  const tRel = T('y67', '亲手') - 0.1;
  solid(relBox, relBox.firstChild, [[tRel, Infinity]], INK, INK, INK);
  op(relBox, 0, 0); op(relBox, tRel, 1, 0.35);
  // 计数停在 0，对象还在一个个造出来：y67 说完后再添两个，堆着不放，交给下一章「回收」
  [['表', 1070], ['闭包', 1210]].forEach(([n, x], i) => {
    const d = disc(world, { x, y: 585, d: 120, text: n });
    d.firstChild.style.fontSize = '30px';
    op(d, 0, 0); op(d, Tend('y67') + 0.15 + i * 0.75, 1, 0.35);
    sfx('pop', Tend('y67') + 0.15 + i * 0.75, { g: 0.25 });
  });

  // C 栈上的帧按时间先后排好（同一个元素的透明度序列必须按时间递增）
  op(cSort, T('y26'), 1, 0.35); op(cCmp, T('y26') + 0.3, 1, 0.35);
  op(cCmp, T('y29'), 0, 0.35); op(cSort, T('y29'), 0, 0.35);
  op(cPcall, T('y29') + 0.6, 1, 0.35);
  op(cPcall, T('y31'), 0, 0.35);
  op(cPcall, T('y41'), 0, 0.4);
  op(cYield, T('y41'), 1, 0.35);
  op(cYield, T('y45', '丢下') - 0.2, 0, 0.45);
  op(cSort, T('y52'), 1, 0.35); op(cCmp, T('y52') + 0.3, 1, 0.35);
  // r11：随 G6-01 延到 y58 再收走
  op(cSort, T('y58'), 0, 0.4); op(cCmp, T('y58'), 0, 0.4);
  op(cPcall, T('y58') + 0.3, 1, 0.35);
  op(cPcall, T('y63') + 2.2, 0, 0.4);

  world.appendChild(ov);
  // ── 下一段从这里续写 ──
});
