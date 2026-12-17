// closure：第 09 章「闭包与上值」。
// 主画面：外层函数的栈 —— 一列寄存器值格常驻在画面左下（竖排，R0 在下）；
//   栈格右边是挂在 lua_State 上的开放上值链表（一串小圆环，蓝线连回它指的那一格）；
//   再右边是堆上的闭包（圆盘），蓝线从闭包指向上值。链路都在原地随讲解推进。
// 讲概念的段落也让这张图自己动（r10）：u12 表达式一次次「求值」飞成闭包；u16–u18 栈格反白、清空、被别的调用占去；
//   u22–u26 右栏的嵌套作用域里，名字块 i 由内向外找，原型里写下「上值 0 ← 寄存器 5」；
//   u32–u37 for 循环第一圈的慢镜头：新 UpVal 挂进链表、指针伸进 5 号格、摘链、值飞进 UpVal、指针改指自己、挂到闭包下；
//   u48–u61 _ENV：名字块在横道上走过各层函数，改写成 _ENV 字段；运行期一行是主函数 → _ENV → 全局表，
//   5.1 的函数环境用虚线，5.5 的 global 声明是插在改写之前的一站。
// 事实：FACTS F14、F24、F25、P09、P12、P26、P27、P50、Q06、Q29、N01、N02、H02、H03、H06；
//   DATA.chapters.closure（本章程序、真实回显、luac 指令列表）；
//   C 源码摘录（research/_src/lua-5.5.1/src，逐字引用）：
//     lobject.h 680–693（UpVal 结构）、707–711（LClosure）；lfunc.c 88–98（luaF_findupval）、199–204（luaF_closeupval）；
//     lvm.c 848–853（pushclosure 填上值）；lparser.c 477–494（singlevaraux）、507–512（buildglobal）、
//     524–529（buildvar）、2158–2163（mainfunc 建 _ENV 上值）；lapi.c 1131–1136（lua_load 放全局表）；
//     lstate.h 289–294（lua_State.openupval）。
scene('closure', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const V = DATA.chapters.closure;
  const PAGE = '#FFFFFF', HL = '#D0D0FF';

  // 给栈格与全局表加纯平涂斜二测 3D 顶面与右侧面（正面留给元素自身底色与高亮，零阴影零渐变）
  const add3d = (el, w, hh, d = 8, theme = 'sheet', sw = 1.5) => {
    const sv = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, el);
    el.insertBefore(sv, el.firstChild);
    const bx = obox(sv, 0, 0, w, hh, d, theme, { sw });
    bx.frontEl.style.display = 'none';
    el._box3d = bx;
    return bx;
  };

  // ── 透明度按 t 直接算：同一属性不叠补间，数组按时刻排序，正放倒放一致 ──
  const OP = new Map();
  const op = (el, t, a, d = 0.34) => {
    if (!OP.has(el)) OP.set(el, []);
    const arr = OP.get(el);
    arr.push({ t, a, d });
    arr.sort((x, y) => x.t - y.t);
    return el;
  };
  const show = (el, t, a, d) => {
    if (!OP.has(el)) op(el, 0, 0, 0.01);
    op(el, t, a == null ? 1 : a, d || 0.35);
    return el;
  };
  F((t) => {
    for (const [el, ks] of OP) {
      let cv = 1, prev = 1;
      for (const k of ks) {
        if (t < k.t) break;
        const u = clamp((t - k.t) / (k.d || 0.34));
        cv = prev + (k.a - prev) * (1 - (1 - u) * (1 - u));
        prev = k.a;
      }
      el.style.opacity = cv.toFixed(3);
    }
  });
  // 累计不透明度（自己与祖先相乘）：宿主还没实起来时不能亮带
  const effOp = (el) => {
    let o = 1;
    for (let n = el; n && n.id !== 'stage'; n = n.parentElement) {
      const v = parseFloat(n.style.opacity);
      if (!isNaN(v)) o *= v;
    }
    return o;
  };
  // 「正在讲的那一项」：整项变蓝加粗（加在元素上，扫描器看得见）
  const cur = (el, t0, t1) => {
    to(el, t0, { color: NAVY, fontWeight: 700, duration: 0.2, ease: 'power1.out' });
    if (t1 != null) to(el, t1, { color: INK, fontWeight: 400, duration: 0.25, ease: 'power1.in' });
  };
  // 值格底色：亮起与退回都按 t 算
  const LITE = new Map();
  const lite = (els, t0, t1 = Infinity, o = {}) => {
    for (const e of [].concat(els)) { if (!LITE.has(e)) LITE.set(e, []); LITE.get(e).push({ t0, t1, d: o.d || 0.25, out: o.out || 0.35 }); }
  };
  F((t) => {
    for (const [e, ivs] of LITE) {
      let k = 0;
      for (const v of ivs) {
        if (t <= v.t0) continue;
        const a = Math.min(1, (t - v.t0) / v.d), b = v.t1 === Infinity || t <= v.t1 ? 1 : Math.max(0, 1 - (t - v.t1) / v.out);
        // 重叠的窗口按亮度相加并封顶 1（不是取最大）：一段退淡与下一段亮起搭在一起时，
        // 取最大会让底色中途掉下去又回来（浅紫 → 白 → 浅紫），那一下就是闪。
        k = Math.min(1, k + Math.min(1 - (1 - a) * (1 - a), b * b));
      }
      e.style.backgroundColor = k <= 0 ? PAGE : k >= 1 ? HL : 'rgb(' + Math.round(255 - 47 * k) + ',' + Math.round(255 - 47 * k) + ',255)';
      e._litk = k;   // 3D 顶面与侧面的配色由文件末尾的统一函数决定（反白 / 被占 / 浅紫 / 平常，一个写者）
    }
  });
  const lab = (x, y, text, cls = 'lab navy', size = 28) => { const e = txt(world, x, y, text, cls); e.style.fontSize = size + 'px'; return e; };

  // ═══ 版面：上方代码区（y=174..≤421），下方三区闭包图（y=442..940）═══
  const SC_X = 140, SC_W = 172, SC_H = 48;                 // 左区：栈列（竖排，间距 6px）
  const SC_Y = { 5: 572, 4: 626, 3: 680, 2: 734, 1: 788, 0: 842 };
  const CH_X = 452, CH_D = 72;                             // 中区：开放上值链表（圆心 x=488）
  const CL_X = [640, 816, 992], CL_D = 88, CL_A = 508, ATT_Y = 636, CL_B = 758;

  // ═══ 证据面板：程序源码 / luac 列表 / C 源码（最多六行，底边 ≤421px，给下方闭包图留足净空）═══
  const B = {};
  const mk = (key, lines, kind, ln = true) => {
    const fs = lines.length >= 6 ? 28 : 30;
    const b = code(world, { x: 120, y: 174, w: 1680, lines, kind, size: fs, ln });
    b.el.style.lineHeight = '1.35';
    b.el.style.padding = '10px 0';
    op(b.el, 0, 0);
    B[key] = b;
    return b;
  };
  // 「此刻正在讲」：一条实心深蓝的带子垫在正在讲的那一行上（深蓝底 + 白字），跟着旁白落到它此刻指的那一行。
  // 整行带子 1676×45 ≈ 24‰，换一行就是一次够得着门槛的大变化。
  // 带与文字同帧切换：带一出现文字立刻转白，带一退文字立刻转回深蓝 ——
  // 带自己淡入淡出的半路会出现「白字压半透明深蓝」（对比度 2~4:1）或「深蓝字压正在退的深蓝带」（同色压同色）。
  // 宿主累计不透明度不到 BARGATE 时先不亮带：那时底色还压不住字（条必须实心）。
  // 同一行先后被讲到多次：所有时段取并集（否则后一次登记会盖掉前一次，那一段就没有高亮）
  const BW = new Map();
  // 高亮窗规范化（与 s05_parse 同一套口径）：同一目标上的窗口，短于 HL_MIN 的拉到 HL_MIN，
  // 间隔小于 HL_GAP 的并成一段 —— 短窗会让条闪一两帧，小缝会让条掉一两帧。
  // 状态仍只由 t 决定：规范化只依赖登记下来的窗口表，窗口数变了就重算。
  const HL_MIN = 0.45, HL_GAP = 0.6;
  const BNN = new Map();
  const normWin = (win) => {
    const hit = BNN.get(win);
    if (hit && hit.n === win.length) return hit.out;
    const s = win.map(([a, b]) => [a, b]).sort((x, y) => x[0] - y[0]);
    for (const w of s) if (w[1] !== Infinity && w[1] - w[0] < HL_MIN) w[1] = w[0] + HL_MIN;
    const out = [];
    for (const w of s) {
      const last = out[out.length - 1];
      if (last && w[0] - last[1] < HL_GAP) { if (w[1] > last[1]) last[1] = w[1]; }
      else out.push(w);
    }
    BNN.set(win, { n: win.length, out });
    return out;
  };
  const bandEl = (el, t0, t1) => {
    if (!el._bar) {
      el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild);
    }
    if (!BW.has(el)) {
      BW.set(el, []);
      const b = el._bar;
      F((t) => {
        let on = false, a = 0, c = 0;
        for (const [x, y] of normWin(BW.get(el))) if (t >= x && t < y) { on = true; a = x; c = y; break; }
        if (on && effOp(el) < BARGATE) on = false;
        if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
        const o = on ? '1' : '0';
        if (b.style.opacity !== o) b.style.opacity = o;
        if (on) softenCode(b, t, a, c);
      });
    }
    BW.get(el).push([t0, t1 === undefined ? Infinity : t1]);
    return el;
  };
  const band = (key, row, t0, t1) => bandEl(B[key].rows[row], t0, t1);
  // CLOSURE 的注释是 luac 打印的原型地址，实验数据里只留了占位符「<address>」：画面上不写这个占位符（第 17 章同样处理）
  const ins = (n) => V.runs[1].out.find((l) => l.startsWith('\t' + n + '\t')).replace(/\s*;\s*<address>/, '').replace(/\t/g, '    ');
  mk('lua1', V.src.slice(1, 4).map((t) => [null, t]), 'lua', false);
  mk('lua2', V.src.slice(5, 10).map((t) => [null, t]), 'lua', false);
  mk('lua3', V.src.slice(11, 17).map((t) => [null, t]), 'lua', false);
  mk('lclo', [[707, "typedef struct LClosure {"], [708, "  ClosureHeader;"], [709, "  struct Proto *p;"], [710, "  UpVal *upvals[1];  /* list of upvalues */"], [711, "} LClosure;"]], 'c');
  mk('upv1', [[680, "typedef struct UpVal {"], [681, "  CommonHeader;"], [682, "  union {"], [683, "    TValue *p;  /* points to stack or to its own value */"], [684, "    ptrdiff_t offset;  /* used while the stack is being reallocated */"], [685, "  } v;"]], 'c');
  mk('singA', [[477, "  int v = searchvar(fs, n, var);  /* look up variables at current level */"], [478, "  if (v >= 0) {  /* found? */"], [479, "    if (!base) {"], [480, "      if (var->k == VVARGVAR)  /* vararg parameter? */"], [481, "        luaK_vapar2local(fs, var);  /* change it to a regular local */"], [482, "      if (var->k == VLOCAL)"]], 'c');
  mk('singB', [[489, "    if (idx < 0) {  /* not found? */"], [490, "      if (fs->prev != NULL)  /* more levels? */"], [491, "        singlevaraux(fs->prev, n, var, 0);  /* try upper levels */"], [492, "      if (var->k == VLOCAL || var->k == VUPVAL)  /* local or upvalue? */"], [493, "        idx  = newupvalue(fs, n, var);  /* will be a new upvalue */"], [494, "      else  /* it is a global or a constant */"]], 'c');
  mk('push', [[848, "  for (i = 0; i < nup; i++) {  /* fill in its upvalues */"], [849, "    if (uv[i].instack)  /* upvalue refers to local variable? */"], [850, "      ncl->upvals[i] = luaF_findupval(L, base + uv[i].idx);"], [851, "    else  /* get upvalue from enclosing function */"], [852, "      ncl->upvals[i] = encup[uv[i].idx];"], [853, "    luaC_objbarrier(L, ncl, ncl->upvals[i]);"]], 'c');
  mk('open', [[289, "  StkIdRel top;  /* first free slot in the stack */"], [290, "  struct global_State *l_G;"], [291, "  CallInfo *ci;  /* call info for current function */"], [292, "  StkIdRel stack_last;  /* end of stack (last element + 1) */"], [293, "  StkIdRel stack;  /* stack base */"], [294, "  UpVal *openupval;  /* list of open upvalues in this stack */"]], 'c');
  mk('find1', [[88, "  UpVal **pp = &L->openupval;"], [89, "  UpVal *p;"], [90, "  lua_assert(isintwups(L) || L->openupval == NULL);"], [91, "  while ((p = *pp) != NULL && uplevel(p) >= level) {  /* search for it */"], [92, "    lua_assert(!isdead(G(L), p));"], [93, "    if (uplevel(p) == level)  /* corresponding upvalue? */"]], 'c');
  mk('find2', [[94, "      return p;  /* return it */"], [95, "    pp = &p->u.open.next;"], [96, "  }"], [97, "  /* not found: create a new upvalue after 'pp' */"], [98, "  return newupval(L, level, pp);"]], 'c');
  mk('close', [[199, "  while ((uv = L->openupval) != NULL && uplevel(uv) >= level) {"], [200, "    TValue *slot = &uv->u.value;  /* new position for value */"], [201, "    lua_assert(uplevel(uv) < L->top.p);"], [202, "    luaF_unlinkupval(uv);  /* remove upvalue from 'openupval' list */"], [203, "    setobj(L, slot, uv->v.p);  /* move value to upvalue slot */"], [204, "    uv->v.p = slot;  /* now current value lives here */"]], 'c');
  mk('list1', [15, 16, 17, 18, 19].map((n) => [null, ins(n)]), 'lua', false);
  mk('list2', [33, 34, 35, 36, 37].map((n) => [null, ins(n)]), 'lua', false);
  mk('bg', [[507, "  if (var->k == VGLOBAL)"], [508, "    luaK_semerror(ls, \"%s is global when accessing variable '%s'\","], [509, "                      LUA_ENV, getstr(varname));"], [510, "  luaK_exp2anyregup(fs, var);  /* _ENV could be a constant */"], [511, "  codestring(&key, varname);  /* key is variable name */"], [512, "  luaK_indexed(fs, var, &key);  /* 'var' represents _ENV[varname] */"]], 'c');
  mk('mf', [[2158, "  env = allocupvalue(fs);  /* ...set environment upvalue */"], [2159, "  env->instack = 1;"], [2160, "  env->idx = 0;"], [2161, "  env->kind = VDKREG;"], [2162, "  env->name = ls->envn;"], [2163, "  luaC_objbarrier(ls->L, fs->f, env->name);"]], 'c');
  mk('load', [[1131, "    if (f->nupvalues >= 1) {  /* does it have an upvalue? */"], [1132, "      /* get global table from registry */"], [1133, "      TValue gt;"], [1134, "      getGlobalTable(L, &gt);"], [1135, "      /* set global table as 1st upvalue of 'f' (may be LUA_ENV) */"], [1136, "      setobj(L, f->upvals[0]->v.p, &gt);"]], 'c');
  mk('bvar', [[524, "  if (var->k == VGLOBAL) {  /* global name? */"], [525, "    int info = var->u.info;"], [526, "    /* global by default in the scope of a global declaration? */"], [527, "    if (info == -2)"], [528, "      luaK_semerror(ls, \"variable '%s' not declared\", getstr(varname));"], [529, "    buildglobal(ls, varname, var);"]], 'c');

  const panel = (key, tIn, tOut) => {
    const b = B[key];
    // 旧代码块先退干净，新代码块才淡进来（两者错开 0.30 秒）：两块字不会叠在一起
    op(b.el, tIn - 0.02, 1, 0.30);
    if (tOut != null) op(b.el, tOut - 0.32, 0, 0.30);
  };
  // 暂时不讲的行退淡（仍是画面上的一部分，只是退到后面）
  const dimRows = (key, keep, t) => {
    const b = B[key];
    b.rows.forEach((r, i) => { if (keep.indexOf(i) < 0) op(r, t, DIMT); });
  };

  // ═══ 主画面：栈列（斜二测 3D 值格）═══
  const cells = [];
  for (let i = 0; i < 6; i++) {
    const c = cell(world, { x: SC_X, y: SC_Y[i], w: SC_W, h: SC_H, text: '', cls: 'nav' });
    const v = c.querySelector('.v');
    const ix = h('span', '', v, String(i));
    css(ix, { fontSize: '28px', color: '#5A5A5A', fontWeight: '400', marginRight: '12px' });
    const val = h('span', '', v, '');
    css(val, { fontSize: '28px' });
    add3d(c, SC_W, SC_H, 8, 'sheet');
    // 「已被别的调用占去」：一块深灰压满这一格（u18）
    const taken = h('i', '', c);
    css(taken, { position: 'absolute', left: '0', top: '0', right: '0', bottom: '0', background: '#5A5A5A' });
    op(taken, 0, 0);
    cells.push({ el: c, val, kf: keyed(val), taken });
  }
  const stkLab = lab(140, 906, '外层函数的栈（寄存器）', 'lab navy', 28);
  show(stkLab, T('u5') + 0.3, 1, 0.4);
  const setCell = (i, t, text) => cells[i].kf.at(t, { html: text });

  // ═══ 主画面：lua_State 与开放上值链表（正中对齐开放上值列 x=488，彻底避开下方圆环）═══
  const chainLab = lab(388, 442, '开放上值链表', 'lab navy', 28);
  chainLab.style.width = '200px';
  chainLab.style.textAlign = 'center';
  op(chainLab, 0, 0);
  const stFrame = h('div', 'abs', world, 'lua_State');
  px(stFrame, 398, 478, 180, 42);
  css(stFrame, { border: '2px solid var(--navy)', background: 'var(--sheet)', color: 'var(--navy)', font: '500 28px/38px "Mono","Sans SC"', textAlign: 'center', boxSizing: 'border-box' });
  op(stFrame, 0, 0);
  const heapLab = lab(760, 442, '堆上的闭包', 'lab navy', 28);   // 与 fs[1..3] 顶（508）拉开 34px
  heapLab.style.width = '200px';
  heapLab.style.textAlign = 'center';
  show(heapLab, T('u6') - 0.3, 1, 0.4);
  const stArrow = path(ov, 'M488,522 L488,556', 'navy', { w: 2.5 });
  stArrow.style.opacity = '0';

  // ═══ 主画面：堆上的闭包 ═══
  const clos = [];
  for (let i = 0; i < 3; i++) {
    const d = disc(world, { x: CL_X[i], y: CL_A, d: CL_D, text: '' });
    op(d, 0, 0);
    clos.push({ el: d, kf: keyed(d.firstChild) });
  }
  const closB = [];
  for (let i = 0; i < 3; i++) {
    const d = disc(world, { x: CL_X[i], y: CL_B, d: CL_D, text: '' });
    op(d, 0, 0);
    closB.push({ el: d, kf: keyed(d.firstChild) });
  }

  // ═══ 上值对象与指针 ═══
  // open：指针指着栈格的时段（开头 0.4 秒从圆盘伸向那一格；第三项为 'retract' 时，最后 0.4 秒缩回圆盘，否则末尾淡出）；
  // list：挂在开放上值链表上的时段（缺省与 open 相同，lua_State 的箭头指向链表头）；
  // self：关闭之后指针改指自己那份值的时刻（画成从圆盘左缘绕出、回到圆盘里的小弯箭头）。
  // 指针的不透明度乘上圆盘自己的不透明度：圆盘压淡或退场，指针跟着走，不另写一份。
  const UV = [];
  const uvAdd = (o) => {
    const d = disc(world, { x: CH_X, y: o.chY, d: CH_D, text: '', cls: 'hollow' });
    op(d, 0, 0);
    const ptr = path(ov, 'M0,0 L0,0', 'navy', { w: 2.5 });
    ptr.style.opacity = '0';
    const u = Object.assign({ el: d, ptr, pos: [], open: [], list: null, self: null, kf: keyed(d.firstChild) }, o);
    u.pos.push({ t: -1e9, x: CH_X, y: o.chY });
    UV.push(u);
    return u;
  };
  const linkChain = (from, to) => {
    const p = path(ov, 'M0,0 L0,0', 'navy', { w: 2.5 });
    op(p, 0, 0);
    p.setAttribute('d', 'M' + from.x + ',' + from.cy + ' L' + (to.x + CH_D + 2) + ',' + to.cy);
    return p;
  };
  const linkDown = (from, to) => {
    const p = path(ov, 'M0,0 L0,0', 'navy', { w: 2.5 });
    op(p, 0, 0);
    p.setAttribute('d', 'M' + (from.x + CL_D / 2) + ',' + (from.y + CL_D) + ' L' + (to.x + CH_D / 2) + ',' + (to.y - 2));
    return p;
  };
  F((t) => {
    for (const u of UV) {
      let i = 0;
      for (let j = 0; j < u.pos.length; j++) { if (u.pos[j].t <= t) i = j; else break; }
      const a = u.pos[i], b = u.pos[Math.min(i + 1, u.pos.length - 1)];
      let x = a.x, y = a.y;
      if (b !== a && b.t > a.t && !b.jump) {
        const k = ease.io3(clamp((t - a.t) / (b.t - a.t)));
        x = lerp(a.x, b.x, k); y = lerp(a.y, b.y, k);
      }
      u.el.style.left = x.toFixed(1) + 'px';
      u.el.style.top = y.toFixed(1) + 'px';
      // 指针起于上值圆盘左缘（不穿透圆心与数字）：开头从圆盘伸向栈格；关闭时或淡出（圆盘随即滑走），或缩回圆盘
      let po = 0, reach = 0;
      for (const iv of u.open) {
        if (t < iv[0] || t >= iv[1]) continue;
        reach = ease.io3(clamp((t - iv[0]) / 0.4));
        if (iv[2] === 'retract') { reach = Math.min(reach, ease.io3(clamp((iv[1] - t) / 0.4))); po = 1; }
        else po = Math.min(1, (iv[1] - t) / 0.16);
      }
      const host = parseFloat(u.el.style.opacity) || 0;
      const y0 = y + CH_D / 2, x1 = SC_X + SC_W + 9, y1 = SC_Y[u.level] + SC_H / 2;
      if (po > 0 && reach > 0.02) {
        u.ptr.setAttribute('d', 'M' + x.toFixed(1) + ',' + y0.toFixed(1) + ' L' + lerp(x, x1, reach).toFixed(1) + ',' + lerp(y0, y1, reach).toFixed(1));
      } else if (u.self != null && t >= u.self) {
        // 改指自己：从圆盘左缘绕出去，箭头回到圆盘左上方
        po = clamp((t - u.self) / 0.35);
        u.ptr.setAttribute('d', 'M' + x.toFixed(1) + ',' + (y0 + 10).toFixed(1) + ' C' + (x - 52).toFixed(1) + ',' + (y0 + 44).toFixed(1) + ' ' + (x - 56).toFixed(1) + ',' + (y - 16).toFixed(1) + ' ' + (x + 12).toFixed(1) + ',' + (y + 12).toFixed(1));
      } else po = 0;
      u.ptr.style.opacity = t > T('u48') - 0.2 ? '0' : (po * host).toFixed(3);
    }
    let head = null;
    for (const u of UV) {
      let on = false;
      for (const iv of (u.list || u.open)) if (t >= iv[0] && t < iv[1]) on = true;
      if (on && (!head || u.chY < head.chY)) head = u;
    }
    if (head && t > T('u28') + 0.3 && t < T('u48') - 0.2) {
      stArrow.setAttribute('d', 'M488,522 L488,' + (head.chY - 4));
      stArrow.style.opacity = '1';
    } else stArrow.style.opacity = '0';
  });

  // ═══ 终端：真实回显 ═══
  const tm = term(world, { x: 1200, y: 500, w: 580, size: 34 });
  const cmd = tm.cmd('lua ' + V.file, T('u4') - 1.1, { cps: 20, cursorUntil: Tend('u9') + 0.6 });
  appear(cmd.row, T('u4') - 1.15);
  const o1 = tm.out(V.runs[0].out[0], T('u4', '7') - 0.05);   // 与图里的 7 同时出现
  const o2 = tm.out(V.runs[0].out[1], T('u7', '1') + 0.15);
  const o3 = tm.out(V.runs[0].out[2], T('u9', '3') - 0.2);
  sfx('key', T('u4') - 1.1, { g: 0.35 });
  sfx('pop', T('u4', '7') - 0.05, { g: 0.5 });
  sfx('pop', T('u7', '1') + 0.15, { g: 0.5 });
  sfx('pop', T('u9', '3') - 0.2, { g: 0.5 });
  cur(o1, T('u4', '7'), T('u5'));

  // ═══ 术语注解 ═══
  const glossAt = (t0, t1, term, text, at = [1200, 740, 580]) => {
    const e = gloss(world, { x: at[0], y: at[1], w: at[2], term, text });
    op(e, 0, 0);
    op(e, t0, 1, 0.35);
    if (t1 != null) op(e, t1, 0, 0.4);
    return e;
  };

  // ═══════════════════════════════════════════════════════
  // u1–u4：函数是一种值
  // ═══════════════════════════════════════════════════════
  panel('lua1', T('u1'), T('u5'), V.file);
  // u1–u4：函数是一种值 —— 深蓝带跟着旁白在源码三行之间走
  band('lua1', 0, T('u1'), T('u2'));                       // u1：twice 的定义
  band('lua1', 1, T('u2'), T('u2', '参数'));               // u2：函数放进变量
  band('lua1', 2, T('u2', '参数'), T('u3'));               // u2：函数当参数交给别的函数
  band('lua1', 0, T('u3'), T('u4'));                       // u3：twice 接过一个函数，f(f(x)) 连用两次
  band('lua1', 2, T('u4'), T('u4', '7') - 0.05);           // u4：把「加 3」交给它
  bandEl(o1, T('u4', '7') - 0.05, T('u5'));                // u4：1 就变成 7（终端回显）
  // 栈列在 u5（循环开始造函数）才进场：u1–u4 讲的是函数值，栈还用不上，不先摆一列空格子等着
  cells.forEach((c, i) => show(c.el, T('u5') + 0.3 + i * 0.05, 1, 0.35));
  sfx('blip', T('u1'), { g: 0.4 });
  // u1–u4：函数是一种值 —— 「加 3」这个函数值放进 twice 的参数 f；再看 1 经过它两次，先成 4、再成 7，正是 f(f(x))
  const miniCell = cell(world, { x: 700, y: 520, w: 200, h: 140, text: '' });
  op(miniCell, 0, 0);
  const miniDisc = disc(world, { x: 380, y: 535, d: 110, text: '加 3', cls: 'hollow' });
  op(miniDisc, 0, 0);
  const miniArrow = path(ov, 'M500,590 L690,590', 'navy', { w: 2.5 });
  op(miniArrow, 0, 0);
  const miniLab = lab(700, 672, 'twice 的参数 f', 'lab ink', 28);
  op(miniLab, 0, 0);
  const tArg = T('u2', '参数');
  show(miniDisc, T('u1') + 0.3, 1, 0.35);
  show(miniCell, tArg - 0.2, 1, 0.35);
  show(miniLab, tArg, 1, 0.3);
  op(miniArrow, tArg + 0.4, 1, 0.5);
  draw(miniArrow, tArg + 0.4, 0.6);
  sfx('pop', T('u1') + 0.3, { g: 0.45 });
  F((t) => {
    const k = ease.io3(clamp((t - (T('u3') + 0.1)) / 0.5));
    miniDisc.style.left = (lerp(380, 745, k)).toFixed(1) + 'px';
  });
  op(miniArrow, T('u3') + 0.05, 0, 0.3);
  sfx('blip', T('u3'), { g: 0.45 });
  // u4：1 → 加 3 → 4 → 加 3 → 7
  const CHY = 752;
  const chainEls = [];
  const chainAt = (el, t) => { op(el, 0, 0); op(el, t, 1, 0.3); chainEls.push(el); return el; };
  const tOne = T('u4', '1') - 0.25, tSeven = T('u4', '7') - 0.05;
  const tStep = (tSeven - tOne) / 4;
  chainAt(cell(world, { x: 380, y: CHY, w: 96, h: 72, text: '1' }), tOne);
  [[484, 520], [608, 636], [744, 780], [868, 896]].forEach(([x1, x2], i) => {
    const a = path(ov, 'M' + x1 + ',' + (CHY + 36) + ' L' + x2 + ',' + (CHY + 36), 'navy', { w: 2.5 });
    chainAt(a, tOne + (i + 0.5) * tStep);
  });
  chainAt(disc(world, { x: 524, y: CHY - 2, d: 76, text: '加 3', cls: 'hollow' }), tOne + tStep);
  chainAt(cell(world, { x: 640, y: CHY, w: 96, h: 72, text: '4' }), tOne + 2 * tStep);
  chainAt(lab(646, 838, 'f(x)', 'lab navy', 28), tOne + 2 * tStep);
  chainAt(disc(world, { x: 784, y: CHY - 2, d: 76, text: '加 3', cls: 'hollow' }), tOne + 3 * tStep);
  chainAt(cell(world, { x: 900, y: CHY, w: 96, h: 72, text: '7' }), tSeven);
  chainAt(lab(890, 838, 'f(f(x))', 'lab navy', 28), tSeven);
  sfx('tick', tOne + 2 * tStep, { g: 0.4 });
  // 函数值这一小节在循环开始、栈进场之后才退：最后的 7 至少留 1.5 秒
  [miniDisc, miniCell, miniLab, ...chainEls].forEach((e) => op(e, T('u5') + 0.7, 0, 0.35));

  // ═══════════════════════════════════════════════════════
  // u5–u9：两个循环各造三个函数
  // ═══════════════════════════════════════════════════════
  panel('lua2', T('u5'), T('u8'), V.file);
  dimRows('lua2', [1, 2, 3, 4], T('u5') - 0.1);
  band('lua2', 2, T('u5'), T('u6'));                       // u5：函数在循环里诞生
  band('lua2', 1, T('u6'), T('u6', '每圈'));               // u6：for 循环转三圈
  band('lua2', 2, T('u6', '每圈'), T('u6', '返回'));        // u6：每圈造一个函数
  band('lua2', 4, T('u6', '返回'), T('u7'));               // u6：返回那一圈的 i
  bandEl(o2, T('u7'), T('u7') + 1.8);                      // u7：三个函数分别答出 1、2、3
  band('lua2', 4, T('u7') + 1.8, T('u8'));                // u7 尾：那一行 print 把答案打出来
  sfx('blip', T('u5'), { g: 0.45 });
  const loopBrk = path(ov, 'M324,574 L344,574 L344,618 L324,618', 'orbit', { w: 2.5, dashed: '9 7' });
  show(loopBrk, T('u5') + 1.5, 1, 0.35);
  // for 循环：每一圈一个新 i、一个新闭包、一个新上值；圈末 CLOSE 把这一格的值复制进上值
  const uvFor = [];
  const uvForY = SC_Y[5] + SC_H / 2 - CH_D / 2;   // 560：圆心 596 对齐 cells[5]，顶边距 stFrame 底（520）留 40px
  // u6：只有用到的寄存器是实的，其余的退到后面
  [0, 1, 2, 3, 4].forEach((i) => op(cells[i].el, T('u6') - 0.2, DIMT, 0.5));
  // r11：可读时长「5i = 1」「5i = 2」各只有 1.1s（需 2.1s）：三次替换拉开到 2.3s 一步，
  // 第一次提前到上一句 u5 说完后的句间停顿（1557.80s 之后），关闭动画仍比每圈晚 0.9s
  const tIt0 = Tend('u5') + 0.05;
  const tIt = [tIt0, tIt0 + 2.3, tIt0 + 4.6];
  const tCls = tIt.map((t) => t + 0.9);
  for (let k = 0; k < 3; k++) {
    const u = uvAdd({ level: 5, chY: uvForY, tShow: tIt[k], tClose: tCls[k] });
    u.pos.push({ t: tIt[k], x: CH_X, y: uvForY, jump: true });
    u.pos.push({ t: tCls[k] - 0.04, x: CH_X, y: uvForY });
    u.pos.push({ t: tCls[k] + 0.28, x: CL_X[k] + 8, y: ATT_Y });
    u.open.push([tIt[k], tCls[k] - 0.04]);
    const c = clos[k];
    show(c.el, tIt[k], 1, 0.3);
    show(u.el, tIt[k], 1, 0.3);
    c.kf.at(tIt[k], { html: 'fs[' + (k + 1) + ']' });
    const lc = linkChain({ x: CL_X[k], cy: CL_A + CL_D / 2 }, { x: CH_X, cy: uvForY + CH_D / 2 });
    show(lc, tIt[k] + 0.12, 1, 0.3);
    const ld = linkDown({ x: CL_X[k], y: CL_A }, { x: CL_X[k] + 8, y: ATT_Y });
    op(ld, 0, 0);
    u.kf.at(tCls[k], { html: String(k + 1) });
    op(lc, tCls[k] - 0.05, 0, 0.25);
    show(ld, tCls[k] + 0.25, 1, 0.3);
    setCell(5, tIt[k], 'i = ' + (k + 1));
    lite([cells[5].el], tIt[k], tCls[k] + 0.3);
    sfx('tick', tIt[k], { g: 0.4 });
    sfx('chime', tCls[k], { g: 0.45 });
    uvFor.push({ u, lc, ld, c });
  }
  setCell(5, T('u7'), 'i = 3');
  sfx('chime', T('u7', '1'), { g: 0.5 });

  // ── 小工具：圆盘（深蓝实心）转为浅紫「正在讲」；元素沿一串移动走（相邻两段缓入缓出，只由 t 决定）──
  const LAV = new Map();
  const lavD = (els, t0, t1) => { for (const e of [].concat(els)) { if (!LAV.has(e)) LAV.set(e, []); LAV.get(e).push([t0, t1]); } };
  F((t) => {
    for (const [e, ws] of LAV) {
      let k = 0;
      for (const [a, b] of ws) k = Math.max(k, Math.min(clamp((t - a) / 0.25), clamp((b - t) / 0.25)));
      const bg = k <= 0 ? '' : 'rgb(' + Math.round(208 * k) + ',' + Math.round(208 * k) + ',' + Math.round(128 + 127 * k) + ')';
      if (e.style.backgroundColor !== bg) e.style.backgroundColor = bg;
      const col = k > 0.5 ? NAVY : '';
      if (e._lavCol !== col) { e._lavCol = col; e.style.color = col; }
      const ol = k > 0 ? '3px solid ' + NAVY : '';
      if (e._lavOl !== ol) { e._lavOl = ol; e.style.outline = ol; e.style.outlineOffset = '-3px'; }
    }
  });
  const mover = (el, x0, y0, moves) => {     // moves：[[开始时刻, 时长, x, y], …]，依次进行
    F((t) => {
      let x = x0, y = y0;
      for (const [ts, d, x1, y1] of moves) {
        if (t <= ts) break;
        const k = ease.io3(clamp((t - ts) / d));
        x = lerp(x, x1, k); y = lerp(y, y1, k);
        if (k < 1) break;
      }
      el.style.left = x.toFixed(1) + 'px';
      el.style.top = y.toFixed(1) + 'px';
    });
  };

  // ═══════════════════════════════════════════════════════
  // while 循环：只有一个 j，三个闭包共用同一个开放上值
  // ═══════════════════════════════════════════════════════
  panel('lua3', T('u8'), T('u11'), V.file);
  dimRows('lua3', [1, 2, 3, 4], T('u8') - 0.1);
  band('lua3', 2, T('u8'), T('u8', '返回'));               // u8：换成 while 循环
  band('lua3', 4, T('u8', '返回'), T('u9'));              // u8：也造三个函数，返回 j
  band('lua3', 3, T('u9'), T('u9', '3') - 0.2);            // u9：j 每圈加一，答的都是最后那个
  bandEl(o3, T('u9', '3') - 0.2, T('u10'));                // u9：三个函数却都答 3（终端回显）
  band('lua3', 4, T('u10'), T('u10') + 1.3);               // u10：它们都用到了外面一层的变量
  band('lua3', 1, T('u10') + 1.3, T('u11'));               // u10 尾：j 是外层的局部变量
  // u8：for 循环那三个闭包（连同上值与下挂线）压淡，现在看 while 循环那三个
  uvFor.forEach((o) => [o.c.el, o.u.el, o.ld].forEach((e) => op(e, T('u8') - 0.7, DIMT, 0.5)));
  // r11：「4j = 1」「4j = 2」可读时长各只有 1.0s（需 2.1s）：j 格提前到 u8 开口前（u7 说完后的句间停顿）实起来
  op(cells[4].el, T('u8') - 0.1, 1, 0.4);        // while 循环的 j 进场
  op(cells[5].el, T('u8') + 0.4, DIMT, 0.4);     // for 循环的 i 退场
  // r11：while 上值、闭包与 j 的第一次出场统一提前到 u8 开口（j=1 与闭包同刻，不先冒出断头的连线）
  const tJ0 = T('u8') + 0.05;
  // uvWhile 圆心对齐 cells[4] 中线（650）
  const uvWhileCy = SC_Y[4] + SC_H / 2;
  const uvWhileY = uvWhileCy - CH_D / 2;         // 614
  const uvWhile = uvAdd({ level: 4, chY: uvWhileY });
  uvWhile.pos.push({ t: tJ0, x: CH_X, y: uvWhileY });
  // 指针：u8 起指着 j 那一格；u16–u28 讲「栈会被别的调用占去」和编译期，指针收起；u28「被闭包捉住」时重新伸进那一格
  uvWhile.open.push([tJ0, T('u16') - 0.1], [T('u28', '捉住') - 0.5, T('u32') + 0.1], [T('u42') - 0.1, T('u48') - 0.2]);
  show(uvWhile.el, tJ0, 1, 0.3);
  // r11：j 的三次替换拉开到 2.3s 一步：j=1 在 1567.29s，j=2 在 1569.59s，j=3 在 1571.89s（仍在「答 3」之前）
  const tWhile = [tJ0, tJ0 + 2.3, tJ0 + 4.6];
  const linkB = [];
  for (let k = 0; k < 3; k++) {
    const c = closB[k];
    show(c.el, tWhile[k], 1, 0.3);
    c.kf.at(tWhile[k], { html: 'gs[' + (k + 1) + ']' });
    // 三条独立总线：从 gs[k] 顶缘起，走已关闭上值（底 708）与 gs（顶 758）之间的走廊（y=740/733/726），
    // 在 x=566/576/586 折向上方，平接入 uvWhile 圆心高度（y=650）
    const cxk = CL_X[k] + CL_D / 2;
    const busY = 740 - k * 7;
    const turnX = 566 + k * 10;
    const dBus = 'M' + cxk + ',' + CL_B +
      ' L' + cxk + ',' + (busY + 8) + ' Q' + cxk + ',' + busY + ' ' + (cxk - 8) + ',' + busY +
      ' L' + (turnX + 8) + ',' + busY + ' Q' + turnX + ',' + busY + ' ' + turnX + ',' + (busY - 8) +
      ' L' + turnX + ',' + (uvWhileCy + 8) + ' Q' + turnX + ',' + uvWhileCy + ' ' + (turnX - 8) + ',' + uvWhileCy +
      ' L' + (CH_X + CH_D + 2) + ',' + uvWhileCy;
    const lc = path(ov, dBus, 'navy', { w: 2.5 });
    op(lc, 0, 0);
    show(lc, tWhile[k] + 0.12, 1, 0.3);
    linkB.push(lc);
    setCell(4, tWhile[k], 'j = ' + (k + 1));
    sfx('tick', tWhile[k], { g: 0.4 });
  }
  // 三圈连着讲，这一格从头到尾都是「此刻正在讲」的那一格：一次点亮到底（分段亮会在缝里掉色，闪）
  lite([cells[4].el], tWhile[0], tWhile[2] + 0.9);
  sfx('chime', T('u9', '3') - 0.3, { g: 0.5 });
  // r11：j = 3 由上面第三圈在 tWhile[2]（1571.89s）切好，不再在 u9 开头提前覆盖，免得把 j = 2 压到 1.5s
  setCell(5, T('u10'), 'i = 3');
  op(tm.el, T('u10') + 0.25, DIMT, 0.6);   // u9 末那条「3 3 3」的深蓝带亮到 u10，终端退淡要等带熄灭之后

  // ═══════════════════════════════════════════════════════
  // u11–u13：函数定义是一个表达式；每求值一次，诞生一个实例；这样的实例叫闭包
  // 源码回到 for 循环，表达式 function() return i end 垫上深蓝底；u12 每说一次「求值」的意思，
  // 就有一份表达式从源码里飞出，缩进一个 fs 闭包里（三次求值、三个实例）。
  // ═══════════════════════════════════════════════════════
  const tLclo = T('u13', '闭包') - 0.45;               // 说出「闭包」时换成 LClosure 的定义
  panel('lua2', T('u11'), tLclo);
  band('lua2', 2, T('u11'), tLclo);                     // u11–u13：函数定义 fs[i] = function() return i end
  uvFor.forEach((o) => [o.c.el, o.u.el, o.ld].forEach((e) => op(e, T('u11') + 0.3, 1, 0.5)));
  [...closB.map((c) => c.el), ...linkB, uvWhile.el].forEach((e) => op(e, T('u11') + 0.4, DIMT, 0.5));
  cells.forEach((c) => op(c.el, T('u11') - 0.25, DIMT, 0.5));
  // 表达式在源码里的位置（构建期量出）：把 function … end 这一段包进一个 span
  const tx2 = B.lua2.rows[2].querySelector('.tx');
  const kids = [...tx2.childNodes];
  const iFn = kids.findIndex((n) => n.nodeType === 1 && n.textContent === 'function');
  const exprSp = document.createElement('span');
  tx2.insertBefore(exprSp, kids[iFn]);
  kids.slice(iFn).forEach((n) => exprSp.appendChild(n));
  const eb = box(exprSp), rb = box(B.lua2.rows[2]);
  // 表达式本身垫上深蓝底、字转白（改的是源码里这段字自己，不另叠一层字）；随源码块一起退
  const tExprOn = T('u11', '求值') - 0.3, tExprOff = tLclo - 0.32;
  const exprKids = [...exprSp.querySelectorAll('*')];
  F((t) => {
    const k = Math.min(clamp((t - tExprOn) / 0.3), 1 - clamp((t - tExprOff) / 0.3));
    const bg = k > 0 ? 'rgba(0,0,128,' + k.toFixed(3) + ')' : '';
    if (exprSp.style.backgroundColor !== bg) exprSp.style.backgroundColor = bg;
    const on = k > 0.5;
    if (exprSp._on !== on) {
      exprSp._on = on;
      [exprSp, ...exprKids].forEach((n) => { if (on) n.style.setProperty('color', PAGE, 'important'); else n.style.removeProperty('color'); });
    }
  });
  css(exprSp, { padding: '3px 0', boxDecorationBreak: 'clone' });
  // 飞行路线会擦过「堆上的闭包」这行字：飞行期间先收起，说出「闭包」时再回来
  op(heapLab, T('u11', '求值') - 0.3, 0, 0.3);
  op(heapLab, tLclo + 0.1, 1, 0.35);
  const FLY = 0.75;
  const tFly = [0, 1, 2].map((k) => T('u12') + 0.3 + k * 0.9);
  // 每一份：一块深蓝从表达式上脱出（先快后慢，尽快离开源码区），边走边收成圆，正好落成那个闭包圆盘
  const W0 = eb.w + 16, H0 = rb.h - 4, X0 = eb.x + eb.w / 2, Y0 = rb.y + rb.h / 2;
  tFly.forEach((t0, k) => {
    const e = h('div', 'abs', world);
    world.insertBefore(e, clos[0].el);   // 垫在闭包圆盘之下：落地时不压圆盘上的字
    css(e, { background: NAVY });
    e.style.opacity = '0';
    const X1 = CL_X[k] + CL_D / 2, Y1 = CL_A + CL_D / 2;
    F((t) => {
      const u = (t - t0) / FLY;
      if (u <= 0 || u >= 1) { if (e.style.opacity !== '0') e.style.opacity = '0'; return; }
      const p = ease.out3(u), m = ease.io3(u);
      const w = lerp(W0, CL_D, m), hh = lerp(H0, CL_D, m);
      px(e, lerp(X0, X1, p) - w / 2, lerp(Y0, Y1, p) - hh / 2, w, hh);
      e.style.borderRadius = (Math.min(w, hh) / 2 * m).toFixed(1) + 'px';
      e.style.opacity = (1 - clamp((u - 0.8) / 0.2)).toFixed(3);
    });
    sfx('pop', t0 + FLY - 0.05, { g: 0.4 });
  });
  // 落进去的那一刻，这个实例垫上一圈浅紫底环；说到「外层的局部变量」时退
  [0, 1, 2].forEach((k) => {
    const halo = h('div', 'abs', world);
    px(halo, CL_X[k] - 10, CL_A - 10, CL_D + 20, CL_D + 20);
    css(halo, { background: '#AEB4FF', borderRadius: '50%' });
    world.insertBefore(halo, clos[k].el);
    op(halo, 0, 0);
    op(halo, tFly[k] + FLY - 0.15, 1, 0.3);
    op(halo, T('u14') - 0.2, 0, 0.35);
  });
  panel('lclo', tLclo, T('u16'));
  dimRows('lclo', [0, 2, 3], tLclo + 1.0);
  band('lclo', 0, tLclo, T('u14'));                     // u13：这样的实例叫闭包 —— LClosure
  band('lclo', 3, T('u14'), T('u16'));                  // u14–u15：闭包带着的上值表 upvals
  glossAt(T('u13', '闭包') - 0.5, T('u16') - 0.2, '闭包', '堆上的函数对象，把函数原型和所需的上值放在一起。');
  sfx('pop', T('u13', '闭包') - 0.5, { g: 0.5 });

  // ═══════════════════════════════════════════════════════
  // u14–u21：为什么要上值 —— 外层变量住在栈上，栈很快会被别人占去，所以闭包得把变量带在身上
  // ═══════════════════════════════════════════════════════
  const uvForEls = uvFor.map((o) => o.u.el);
  // u14：闭包能用外层的局部变量 —— 三个闭包各自带着的那一份反白
  uvForEls.forEach((e) => bandEl(e, T('u14', '外层') - 0.1, T('u16')));
  // u15：哪怕那个作用域早已结束 —— 循环早结束了，终端上的 1 2 3 仍是它们答出来的
  op(tm.el, T('u15') - 0.15, 1, 0.3);
  bandEl(o2, T('u15', '作用域') - 0.3, T('u16') + 0.1);
  op(tm.el, T('u16') + 0.25, 0, 0.4);         // 终端到 u40 才再用上
  [...closB.map((x) => x.el), ...linkB, uvWhile.el].forEach((e) => op(e, T('u16') + 0.25, 0, 0.4));   // while 那一组到 u27 链表出场时再回来
  const scopeLab = lab(140, 516, 'for 循环已结束', 'lab navy', 28);
  op(scopeLab, 0, 0);
  op(scopeLab, T('u15') + 0.2, 1, 0.35);
  op(scopeLab, T('u17') - 0.35, 0, 0.35);
  // u16–u18：UpVal 里的指针 p 指着栈；栈上的格子会被别的调用占去
  panel('upv1', T('u16') + 0.15, T('u19'), 'lobject.h');
  dimRows('upv1', [0, 3, 4], T('u16') + 1.0);
  band('upv1', 3, T('u16'), T('u19'));                  // u16–u18：TValue *p 指着栈上那一格（或自己那份值）
  glossAt(T('u16', '寄存器') - 0.4, T('u21') - 0.2, '寄存器', '执行栈上的一格，用来放一个值；当前函数的寄存器从 base 起排。');
  // u16：i 和 j 住在栈上的寄存器里 —— 那两格反白
  const tReg = T('u16', '寄存器');
  [4, 5].forEach((i) => { op(cells[i].el, tReg - 0.55, 1, 0.3); bandEl(cells[i].el, tReg - 0.25, T('u17') + 0.6); });
  // u17：循环一结束、函数一返回 —— 两格里的值没了
  setCell(4, T('u17', '返回') - 0.1, '');
  setCell(5, T('u17', '返回') - 0.1, '');
  [4, 5].forEach((i) => op(cells[i].el, T('u17', '返回'), DIMT, 0.4));
  // u18：那段栈被别的调用占去 —— 深灰从 0 号格往上一格一格占满（栈向上长），整段说完正好占满
  const tTaken = T('u18') - 0.2;
  cells.forEach((c, i) => {
    const t0 = tTaken + i * 0.3;
    op(c.taken, t0, 1, 0.35); op(c.el, t0, 1, 0.35);
    op(c.taken, T('u22') + 0.2, 0, 0.35); op(c.el, T('u22') + 0.2, DIMT, 0.35);
  });
  const takenLab = lab(140, 516, '别的调用', 'lab', 28);
  op(takenLab, 0, 0);
  op(takenLab, tTaken + 0.3, 1, 0.35);
  op(takenLab, T('u22') + 0.2, 0, 0.35);
  sfx('thud', tTaken, { g: 0.45 });
  // u19–u21：光带上指令（原型）不够，还得带上外层变量（上值表）；说出「上值」时换成 UpVal 的定义
  const tUpv = T('u21', '上值') - 0.4;
  panel('lclo', T('u19'), T('u22'));
  band('lclo', 2, T('u19'), T('u20'));                  // u19：光带上指令 —— 原型 Proto *p
  band('lclo', 3, T('u20'), T('u22'));                  // u20–u21：还得带上外层变量 —— upvals（上值表）
  uvForEls.forEach((e) => bandEl(e, T('u20', '外层') - 0.2, T('u21') + 0.4));
  // u21「一个函数用到的外层局部变量」：三个闭包（函数）浅紫；「叫上值」：它们带着的那一份再反白，挂上牌子
  lavD(clos.map((c) => c.el), T('u21', '外层') - 0.2, tUpv);
  uvForEls.forEach((e) => bandEl(e, tUpv, T('u22') + 0.1));
  // u21：这样的外层局部变量叫上值 —— 每一份旁边挂上深蓝的「上值」牌子
  const uvTags = [0, 1, 2].map((k) => {
    const e = lab(CL_X[k] + 96, 656, '上值', 'lab', 28);
    css(e, { background: NAVY, color: PAGE, padding: '2px 6px' });
    op(e, 0, 0);
    return e;
  });
  uvTags.forEach((e, k) => { op(e, tUpv + k * 0.12, 1, 0.3); op(e, T('u22') + 0.2, 0, 0.35); });
  sfx('pop', tUpv, { g: 0.3, p: 0.3 });
  glossAt(tUpv, T('u24'), '上值', '闭包捕获的外层局部变量；外层函数返回后，闭包仍能读写它。');

  // ═══════════════════════════════════════════════════════
  // u22–u26：编译期 —— 分析器在哪里找 i，又在原型里记下什么
  // 右栏（终端退场后）画一个嵌套的作用域：外层函数里有 i（寄存器 5），当前函数（第 8 行）里没有。
  // 名字块 i 先在当前函数里找，找不到就上到外层；找到后，在当前函数的原型里写下「上值 0 ← 寄存器 5」。
  // （luac：内层函数 1 upvalue、GETUPVAL 0 0 ; i；外层的 i 在 5 号寄存器：CLOSE 5、SETTABLE 2 5 6）
  // ═══════════════════════════════════════════════════════
  op(tm.el, T('u22') - 0.35, 0, 0.35);
  [...closB.map((x) => x.el), ...linkB, uvWhile.el].forEach((e) => op(e, T('u22') + 0.1, 0, 0.35));   // 编译期与 while 那一组无关：先收起，u27 链表出场时再回来
  panel('singA', T('u22'), T('u23') + 0.9, 'lparser.c');
  dimRows('singA', [0, 1], T('u22') + 1.0);
  band('singA', 0, T('u22'), T('u23') + 0.9);              // u22–u23：先在当前这一层里找 i
  panel('singB', T('u23') + 0.9, T('u26'), 'lparser.c');
  dimRows('singB', [1, 2, 3, 4], T('u23') + 1.4);
  band('singB', 2, T('u23') + 0.9, T('u24'));               // u23 尾：找不到，就到上一层去找
  band('singB', 4, T('u24'), T('u25'));                     // u24：找到了，在原型里记下一个新上值
  band('singB', 3, T('u25'), T('u26'));                     // u25：它是外层的局部变量（某个寄存器）
  glossAt(T('u24') + 0.6, T('u25') + 2.2, '函数原型', '含指令、常量、上值');
  const CP_X = 1200, CP_Y = 466, CP_W = 580;
  const cpEls = [];
  const cpAdd = (e) => { op(e, 0, 0); cpEls.push(e); return e; };
  const cpOuter = cpAdd(h('div', 'abs', world));
  px(cpOuter, CP_X, CP_Y, CP_W, 246);
  css(cpOuter, { border: '2px solid ' + NAVY, background: '#F6F7FC', boxSizing: 'border-box' });
  cpAdd(lab(CP_X + 20, CP_Y + 12, '外层函数（主函数）', 'lab navy', 28));
  cpAdd(lab(CP_X + 20, CP_Y + 64, '局部变量', 'lab', 28));
  cpAdd(cell(world, { x: CP_X + 168, y: CP_Y + 56, w: 80, h: 48, text: 'fs', cls: 'nav' }));
  const cpI = cpAdd(cell(world, { x: CP_X + 262, y: CP_Y + 56, w: 250, h: 48, text: 'i · 寄存器 5', cls: 'nav' }));
  css(cpI, { fontSize: '28px' });
  const cpInner = cpAdd(h('div', 'abs', world));
  px(cpInner, CP_X + 20, CP_Y + 116, CP_W - 40, 116);
  css(cpInner, { border: '2px solid ' + NAVY, background: PAGE, boxSizing: 'border-box' });
  cpAdd(lab(CP_X + 38, CP_Y + 126, '当前函数（第 8 行）', 'lab navy', 28));
  const cpNone = cpAdd(cell(world, { x: CP_X + 38, y: CP_Y + 168, w: 206, h: 48, text: '局部变量：无', cls: 'nav' }));
  css(cpNone, { fontSize: '28px' });
  const cpRec = cell(world, { x: CP_X + 258, y: CP_Y + 168, w: 284, h: 48, text: '上值 0 ← 寄存器 5', cls: 'nav' });   // 写下的那一刻才出现，不先摆空格子
  css(cpRec, { fontSize: '28px' });
  const tRec = T('u24', '记下') - 0.3;
  op(cpRec, 0, 0);
  op(cpRec, tRec, 1, 0.3);
  op(cpRec, T('u27') - 0.35, 0, 0.35);
  const ovCp = overlay(world);   // 面板有实底：这支箭头画在面板之上的叠加层里
  const cpArr = path(ovCp, 'M' + (CP_X + 400) + ',' + (CP_Y + 166) + ' L' + (CP_X + 400) + ',' + (CP_Y + 108), 'navy', { w: 2.5 });
  op(cpArr, 0, 0);
  cpEls.forEach((e) => { op(e, T('u22') + 0.1, 1, 0.35); op(e, T('u27') - 0.35, 0, 0.35); });
  // 要找的名字 i：先在当前函数里（找不到），再上到外层函数（找到）
  const cpName = cell(world, { x: CP_X + 492, y: CP_Y + 120, w: 50, h: 40, text: 'i', cls: 'solid' });
  op(cpName, 0, 0);
  op(cpName, T('u22') + 0.6, 1, 0.3);
  op(cpName, tRec + 0.2, 0, 0.3);
  mover(cpName, CP_X + 492, CP_Y + 120, [[T('u23', '外面') - 0.35, 0.55, CP_X + 492, CP_Y + 8]]);
  bandEl(cpNone, T('u22', '找不到') - 0.3, T('u23', '外面') - 0.35);   // u22：当前函数里没有 i
  // 正在被搜的那一层作用域铺上浅紫：先是当前函数，名字块上移时换成外层函数，找到后退
  const tOut = T('u23', '外面') - 0.35;
  F((t) => {
    const kin = Math.min(clamp((t - (T('u22') + 0.6)) / 0.3), 1 - clamp((t - tOut) / 0.3));
    const kout = Math.min(clamp((t - tOut) / 0.3), 1 - clamp((t - (T('u24') + 0.3)) / 0.3));
    const mix = (a, k) => 'rgb(' + a.map((v, i) => Math.round(v + ([208, 208, 255][i] - v) * k)).join(',') + ')';
    const bi = mix([255, 255, 255], kin), bo = mix([246, 247, 252], kout);
    if (cpInner.style.backgroundColor !== bi) cpInner.style.backgroundColor = bi;
    if (cpOuter.style.backgroundColor !== bo) cpOuter.style.backgroundColor = bo;
  });
  bandEl(cpI, T('u24') + 0.25, tRec + 0.05);                         // u24：外层找到了
  bandEl(cpRec, tRec + 0.05, T('u25', '寄存器') - 0.4);               // u24 尾：在原型里记下
  op(cpArr, T('u25', '寄存器') - 0.4, 1, 0.3);                        // u25：0 号上值来自外层的那个寄存器
  op(cpArr, T('u27') - 0.35, 0, 0.35);
  bandEl(cpI, T('u25', '寄存器') - 0.4, T('u27') - 0.35);
  sfx('tick', T('u24') + 0.25, { g: 0.26, p: 0.34 });
  sfx('pop', tRec + 0.05, { g: 0.35 });
  // u26：运行到 CLOSURE 才去找那个寄存器 —— 栈上 5 号格（第一圈 i = 1）与记录里的「寄存器 5」同时反白
  panel('push', T('u26'), T('u27'), 'lvm.c');
  dimRows('push', [0, 1, 2], T('u26') + 1.0);
  band('push', 0, T('u26'), T('u26') + 1.19);              // u26：逐个把上值填进去
  band('push', 1, T('u26') + 1.19, T('u26') + 2.59);       // u26：它指的是局部变量吗
  band('push', 2, T('u26') + 2.59, T('u27'));              // u26 尾：去链表里找那个上值
  sfx('blip', T('u26', 'closure'), { g: 0.45 });
  const tFind = T('u26', '寄存器') - 0.3;
  setCell(5, tFind - 0.3, 'i = 1');
  op(cells[5].el, tFind - 0.3, 1, 0.3);
  bandEl(cells[5].el, tFind, T('u27') + 0.1);
  op(cells[5].el, T('u27') + 0.2, DIMT, 0.4);
  setCell(5, T('u27') + 0.6, '');                         // 回到 while 循环：5 号格里不留 for 循环的旧值
  uvFor.forEach((o) => [o.c.el, o.u.el, o.ld].forEach((e) => op(e, T('u24') + 0.5, DIMT, 0.5)));

  // ═══════════════════════════════════════════════════════
  // u27–u31：lua_State 上的开放上值链表（while 循环的 j 那一份挂在上面）
  // ═══════════════════════════════════════════════════════
  panel('open', T('u27'), T('u29'), 'lstate.h');
  dimRows('open', [3, 4, 5], T('u27') + 1.0);
  band('open', 5, T('u27'), T('u28', '栈') - 0.1);           // u27：每个 lua_State 上挂着这张链表
  band('open', 4, T('u28', '栈') - 0.1, T('u28', '捉住') - 0.3);   // u28：这块栈
  band('open', 5, T('u28', '捉住') - 0.3, T('u29'));          // u28 尾：被闭包捉住的格子，记在 openupval 上
  [...closB.map((c) => c.el), ...linkB, uvWhile.el].forEach((e) => op(e, T('u27') + 0.2, 1, 0.4));
  setCell(4, T('u27'), 'j = 3');
  op(cells[4].el, T('u27') + 0.2, 1, 0.4);
  lite([cells[4].el], T('u28') + 0.2, T('u29') + 0.8, { d: 0.3 });
  const caughtLab = lab(140, 516, '被闭包捉住的一格', 'lab navy', 28);
  op(caughtLab, 0, 0);
  op(caughtLab, T('u28', '捉住') - 0.1, 1, 0.35);
  op(caughtLab, T('u32') - 0.3, 0, 0.35);
  uvWhile.kf.at(T('u28') + 2.4, { html: 'j' });
  show(stFrame, T('u27'), 1, 0.4);
  show(chainLab, T('u27') + 0.2, 1, 0.35);
  sfx('blip', T('u27'), { g: 0.45 });
  panel('find1', T('u29'), T('u32'), 'lfunc.c');
  dimRows('find1', [0, 3, 5], T('u29') + 1.0);
  band('find1', 0, T('u29'), T('u30'));                     // u29：从链表头 openupval 开始
  band('find1', 3, T('u30'), T('u31'));                     // u30：沿着这串开放上值往下找
  band('find1', 5, T('u31'), T('u32'));                     // u31：同一格（level 相同）就复用那个上值
  // u30：这些仍指向栈的上值叫开放上值 —— j 的上值和它指着的那一格反白
  const tOpen = T('u30', '开放上值') - 0.3;
  glossAt(tOpen - 0.15, T('u32'), '开放上值', '指向栈上的变量，离开作用域时关闭');
  bandEl(uvWhile.el, tOpen, T('u31') + 0.2);
  bandEl(cells[4].el, tOpen, T('u31') + 0.2);
  sfx('pop', tOpen, { g: 0.28, p: 0.3 });
  // u31：要捉的格子已在链表里，就复用 —— gs[2]、gs[3] 找到的正是这一个
  const tReuse = T('u31', '复用') - 0.3;
  bandEl(uvWhile.el, tReuse, T('u32') - 0.3);
  lavD([closB[1].el, closB[2].el], tReuse, T('u32') - 0.3);

  // ═══════════════════════════════════════════════════════
  // u32–u37：for 循环第一圈的慢镜头（i 住在 5 号寄存器）
  //   新造 UpVal 挂进链表 → 指针伸进 5 号格 → 圈末关闭：摘下链表、值复制进来、指针改指自己、跟着闭包走；
  //   5 号格随即住进第二圈的新 i。while 循环此时还没开始：那一组先收起，到 u42 重放时再出现。
  // ═══════════════════════════════════════════════════════
  const tPrep = T('u32') - 0.3;
  [clos[1].el, clos[2].el, ...uvFor.map((o) => o.u.el), ...uvFor.map((o) => o.ld)].forEach((e) => op(e, tPrep, 0, 0.35));
  op(clos[0].el, tPrep, 1, 0.35);
  [...closB.map((c) => c.el), ...linkB, uvWhile.el].forEach((e) => op(e, T('u32') + 0.1, 0, 0.35));
  setCell(4, T('u32') + 0.45, '');
  setCell(5, T('u32') + 0.1, 'i = 1');
  op(cells[4].el, T('u32') + 0.1, DIMT, 0.4);
  op(cells[5].el, T('u32') + 0.1, 1, 0.4);
  lite([cells[5].el], T('u32') + 0.2, T('u33', '指针') - 0.15);
  const roundLab = lab(140, 516, 'for 循环第一圈', 'lab navy', 28);
  op(roundLab, 0, 0);
  op(roundLab, T('u32') + 0.1, 1, 0.35);
  op(roundLab, T('u38') - 0.25, 0, 0.3);
  panel('find2', T('u32'), T('u34'), 'lfunc.c');
  dimRows('find2', [1, 3, 4], T('u32') + 1.0);
  band('find2', 3, T('u32'), T('u32') + 1.38);              // u32：没找到
  band('find2', 4, T('u32') + 1.38, T('u34'));              // u32 尾–u33：newupval 新造一个，指着栈上那一格
  const tNew = T('u32') + 1.38;
  const tPtr = T('u33', '指针') - 0.15;
  const tUnl = T('u34') + 1.75;                             // luaF_unlinkupval：从链表摘下
  const tCopy = T('u35', '复制') - 0.2;                     // setobj：值复制进 UpVal
  const tRet = T('u36') + 0.7;                              // uv->v.p = slot：指针改指自己那份
  const tAtt = T('u37') + 0.3;                              // 从此跟着闭包走，不再经过栈
  const tNext = T('u37', '不再') - 0.15;                         // 5 号格住进第二圈的 i
  const UNL_X = 548, UNL_Y = 640;
  const uvNew = uvAdd({ level: 5, chY: uvForY });
  uvNew.list = [[tNew, tUnl]];
  uvNew.open.push([tPtr, tRet, 'retract']);
  uvNew.self = tRet;
  uvNew.pos.push({ t: tUnl, x: CH_X, y: uvForY }, { t: tUnl + 0.5, x: UNL_X, y: UNL_Y }, { t: tAtt, x: UNL_X, y: UNL_Y }, { t: tAtt + 0.6, x: CL_X[0] + 8, y: ATT_Y });
  show(uvNew.el, tNew, 1, 0.3);
  op(uvNew.el, T('u38') - 0.25, 0, 0.3);
  sfx('pop', tNew, { g: 0.45 });
  // fs[1] → 这个 UpVal 的连线：跟着 UpVal 的位置走（链表里 → 摘下 → 挂到闭包下面）
  const nLink = path(ov, 'M0,0 L0,0', 'navy', { w: 2.5 });
  nLink.style.opacity = '0';
  F((t) => {
    const a = clamp((t - (tNew + 0.15)) / 0.3) * (1 - clamp((t - (T('u38') - 0.25)) / 0.3));
    if (a <= 0) { if (nLink.style.opacity !== '0') nLink.style.opacity = '0'; return; }
    const ux = parseFloat(uvNew.el.style.left) + CH_D / 2 + 3, uy = parseFloat(uvNew.el.style.top) + CH_D / 2 + 3;
    const cx = CL_X[0] + CL_D / 2, cy = CL_A + CL_D / 2;
    const dx = ux - cx, dy = uy - cy, len = Math.hypot(dx, dy) || 1;
    const sx = cx + dx / len * (CL_D / 2), sy = cy + dy / len * (CL_D / 2);
    const ex = ux - dx / len * (CH_D / 2 + 6), ey = uy - dy / len * (CH_D / 2 + 6);
    nLink.setAttribute('d', 'M' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' L' + ex.toFixed(1) + ',' + ey.toFixed(1));
    nLink.style.opacity = a.toFixed(3);
  });
  // u33：用一个指针指着栈上那一格 —— 指针伸进 5 号格，两头反白
  bandEl(cells[5].el, tPtr, T('u34'));
  bandEl(uvNew.el, tPtr, T('u34'));
  // u34–u37：上值关闭
  panel('close', T('u34'), T('u38'), 'lfunc.c');
  dimRows('close', [0, 1, 3, 4, 5], T('u34') + 1.0);
  band('close', 0, T('u34'), tUnl);                        // u34：离开作用域的上值逐个关闭
  band('close', 3, tUnl, T('u35'));                        // u34 尾：先从链表里摘掉（lua_State 的箭头随之收回）
  band('close', 4, T('u35'), T('u36'));                    // u35：栈上的值复制进 UpVal
  band('close', 5, T('u36'), T('u38'));                    // u36–u37：指针改指这份复制，此后不再经过栈
  // u35：值 1 从 5 号格飞进 UpVal
  const vChip = h('div', 'abs', world, '1');
  css(vChip, { width: '60px', height: '46px', background: NAVY, color: PAGE, font: '500 32px/46px "Mono","Sans SC"', textAlign: 'center' });
  vChip.style.opacity = '0';
  const P0 = [SC_X + 98, SC_Y[5] + 1], P2 = [UNL_X + CH_D / 2 + 3 - 30, UNL_Y + CH_D / 2 + 3 - 23], PC = [430, 520];
  F((t) => {
    const u = (t - tCopy) / 0.65;
    if (u <= 0 || u >= 1) { if (vChip.style.opacity !== '0') vChip.style.opacity = '0'; return; }
    const k = ease.io3(u), a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
    vChip.style.left = (a * P0[0] + b * PC[0] + c * P2[0]).toFixed(1) + 'px';
    vChip.style.top = (a * P0[1] + b * PC[1] + c * P2[1]).toFixed(1) + 'px';
    vChip.style.opacity = (u < 0.12 ? u / 0.12 : u > 0.85 ? (1 - u) / 0.15 : 1).toFixed(3);
  });
  uvNew.kf.at(tCopy + 0.6, { html: '1' });
  bandEl(uvNew.el, tCopy + 0.55, T('u37', '不再'));        // 值进来了：这个 UpVal 自己装着 1（挂到闭包下之后再退）
  sfx('chime', tCopy + 0.6, { g: 0.5 });
  // u36：指针缩回、改指自己（见 uvAdd 的 self）；5 号格不再被用到，退淡
  op(cells[5].el, tRet, DIMT, 0.4);
  sfx('tick', tRet, { g: 0.35 });
  // 右半边：这个 UpVal 的两个字段（lobject.h 683 的 v.p，lfunc.c 200/204 的 u.value 与改指）。
  // 开放时 v.p 指着 5 号格；关闭时值复制进 u.value，v.p 改指它；此后读写都落在 u.value 上，不再经过栈。
  const UVC_X = 1080, UVC_Y = 560, UVC_W = 720, UVR_H = 68;
  const uvCard = h('div', 'abs', world);
  css(uvCard, { left: UVC_X + 'px', top: UVC_Y + 'px', width: UVC_W + 'px', height: (UVR_H * 2 + 64) + 'px', border: '2px solid ' + RULE, background: PAGE, boxSizing: 'border-box' });
  const uvTitle = h('div', 'abs', uvCard, 'UpVal');
  css(uvTitle, { left: '20px', top: '10px', font: '500 30px/40px "Mono","Sans SC"', color: NAVY });
  const uvRow = (i, key) => {
    const r = h('div', 'abs', uvCard);
    css(r, { left: '0px', top: (56 + i * UVR_H) + 'px', width: (UVC_W - 4) + 'px', height: (UVR_H - 6) + 'px', boxSizing: 'border-box', padding: '0 20px', font: '500 30px/' + (UVR_H - 6) + 'px "Mono","Sans SC"', color: NAVY, background: PAGE });
    const k = h('span', '', r, key); css(k, { display: 'inline-block', width: '170px', color: DIM });
    const v = h('span', '', r, '');
    return { r, k, v };
  };
  const uvP = uvRow(0, 'v.p'), uvV = uvRow(1, 'u.value');
  op(uvCard, 0, 0); op(uvCard, T('u33') - 0.1, 1, 0.35); op(uvCard, T('u38') - 0.25, 0, 0.3);
  keyed(uvP.v).at(tPtr, { html: '→ 栈上 5 号格' }).at(T('u36', '复制') - 0.1, { html: '→ 自己的 u.value' });
  keyed(uvV.v).at(tCopy + 0.6, { html: '1' });
  const UV_LIT = [[uvP, [[tPtr, T('u34')], [T('u36', '复制') - 0.1, T('u37', '读写') - 0.1]]], [uvV, [[T('u37', '读写') - 0.1, T('u38') - 0.3]]]];
  F((t) => {
    for (const [row, wins] of UV_LIT) {
      const on = wins.some(([a, b]) => t >= a && t < b);
      if (row._on === on) continue;
      row._on = on;
      row.r.style.background = on ? NAVY : PAGE;
      row.r.style.color = on ? PAGE : NAVY;
      row.k.style.color = on ? PAGE : DIM;
    }
  });
  sfx('tick', T('u37', '读写') - 0.1, { g: 0.3 });
  // u37：UpVal 挂到 fs[1] 下面；5 号格住进第二圈的 i
  sfx('tick', tAtt, { g: 0.3 });
  setCell(5, tNext, 'i = 2');
  op(cells[5].el, tNext, 1, 0.35);
  bandEl(cells[5].el, tNext + 0.05, T('u38') - 0.3);         // 「不再经过栈」：栈上这一格已是第二圈的 i，UpVal 里仍是 1
  keyed(roundLab).at(tNext, { html: '第二圈：新的 i' });

  // ═══════════════════════════════════════════════════════
  // u38–u47：两个循环再走一遍，这次看得见 CLOSE
  // ═══════════════════════════════════════════════════════
  panel('list1', T('u38'), T('u42') - 1.5, 'luac -l');
  uvFor.forEach((o) => {
    op(o.c.el, T('u38') - 0.25, 0, 0.3);
    op(o.ld, T('u38') - 0.25, 0, 0.3);
    op(o.u.el, T('u38') - 0.25, 0, 0.3);
    o.u.pos.push({ t: T('u38') - 0.25, x: CH_X, y: uvForY, jump: true });
    o.u.kf.at(T('u38') - 0.25, { html: '' });
  });
  setCell(5, T('u38') - 0.25, '');
  op(cells[5].el, T('u38') - 0.25, 1, 0.35);
  [0, 1, 2, 3, 4].forEach((i) => op(cells[i].el, T('u38') - 0.25, DIMT, 0.35));
  band('list1', 0, T('u38'), T('u38') + 1.7);               // u38：for 循环从这里开始
  band('list1', 4, T('u38') + 1.7, T('u39'));               // u38 尾：每一圈回到 FORLOOP，i 是一个新的局部变量
  lite([cells[5].el], T('u38') + 2.2, T('u39') - 0.1);      // 「新的局部变量」：i 住的那一格
  band('list1', 3, T('u39'), T('u41'));                     // u39–u40：循环体末尾的 CLOSE，这一圈的 i 就此关闭
  band('list1', 1, T('u41'), T('u42') - 1.5);               // u41：每圈造的闭包各带走一份
  const closeLab = lab(140, 516, '循环末尾：CLOSE', 'lab navy', 28);
  op(closeLab, 0, 0);
  op(closeLab, T('u39') - 0.4, 1, 0.35);
  op(closeLab, T('u42'), 0, 0.35);
  // 三圈铺在 u39–u40 上：第三圈的 CLOSE 正落在「每圈结束，这一圈的 i 就被关闭」里
  const tIt2 = [0, 1, 2].map((k) => T('u39') + 0.5 + 2.15 * k);
  const tCls2 = tIt2.map((x) => x + 0.9);
  for (let k = 0; k < 3; k++) {
    const o = uvFor[k];
    const u = o.u;
    u.open.push([tIt2[k], tCls2[k] - 0.04]);
    u.pos.push({ t: tIt2[k], x: CH_X, y: uvForY, jump: true });
    u.pos.push({ t: tCls2[k] - 0.04, x: CH_X, y: uvForY });
    u.pos.push({ t: tCls2[k] + 0.26, x: CL_X[k] + 8, y: ATT_Y });
    show(o.c.el, tIt2[k], 1, 0.3);
    show(u.el, tIt2[k], 1, 0.3);
    o.c.kf.at(tIt2[k], { html: 'fs[' + (k + 1) + ']' });
    show(o.lc, tIt2[k] + 0.1, 1, 0.3);
    op(o.ld, tIt2[k] + 0.25, 0, 0.3);
    u.kf.at(tCls2[k], { html: String(k + 1) });
    op(o.lc, tCls2[k] - 0.05, 0, 0.25);
    show(o.ld, tCls2[k] + 0.2, 1, 0.3);
    setCell(5, tIt2[k], 'i = ' + (k + 1));
    lite([cells[5].el], tIt2[k], tCls2[k] + 0.3);
    sfx('tick', tIt2[k], { g: 0.4 });
    sfx('chime', tCls2[k], { g: 0.45 });
  }
  const threeLab = lab(640, 738, '各有上值', 'lab navy', 28);
  op(threeLab, 0, 0);
  op(threeLab, tCls2[2] + 0.4, 1, 0.35);
  op(threeLab, T('u42') - 0.2, 0, 0.35);
  // u41：三个闭包各自带走一份 1、2、3 —— 终端回来，「1 2 3」那一行反白
  op(tm.el, T('u40'), DIMT, 0.5);
  op(tm.el, T('u41') - 0.1, 1, 0.3);
  bandEl(o2, T('u41', '1') - 0.3, T('u42') - 0.6);
  op(tm.el, T('u42') - 0.4, DIMT, 0.4);
  // while 循环：没有 CLOSE，三个闭包共用同一个开放上值
  panel('list2', T('u42') - 0.4, T('u48'), 'luac -l');
  op(cells[4].el, T('u42'), 1, 0.35);
  dimRows('list2', [0, 2, 3, 4], T('u43') + 0.3);
  band('list2', 0, T('u42') - 0.4, T('u43'));               // u42：j 从头到尾只有这一个（ADDI 改的是同一格）
  band('list2', 4, T('u43'), T('u44'));                     // u43：循环体里没有 CLOSE，直接跳回去
  band('list2', 2, T('u44'), T('u45'));                     // u44：每次 CLOSURE 找到的是同一个开放上值
  band('list2', 0, T('u45'), T('u46'));                     // u45：共用的那个 j，最后加到 3
  band('list2', 2, T('u46'), T('u47'));                     // u46：造闭包那一刻并不复制
  band('list2', 0, T('u47'), T('u48'));                     // u47：几个闭包共用的，就是 ADDI 改的这一格
  op(uvWhile.el, T('u42') - 0.1, 1, 0.35);
  // 三个闭包铺在 u42–u43 上：j 一格一格加上去，三条总线接到同一个上值
  const tWhile2 = [T('u42') + 0.6, T('u42') + 2.8, T('u43') + 1.3];
  for (let k = 0; k < 3; k++) {
    const c = closB[k];
    show(c.el, tWhile2[k], 1, 0.3);
    c.kf.at(tWhile2[k], { html: 'gs[' + (k + 1) + ']' });
    show(linkB[k], tWhile2[k] + 0.12, 1, 0.3);
    setCell(4, tWhile2[k], 'j = ' + (k + 1));
    lite([cells[4].el], tWhile2[k], tWhile2[k] + 0.9);
    sfx('tick', tWhile2[k], { g: 0.4 });
  }
  uvFor.forEach((o) => [o.c.el, o.u.el, o.ld].forEach((e) => op(e, T('u41') + 2.5, DIMT)));
  // u44：三个闭包找到的是同一个开放上值
  const tSame = T('u44', '同一个') - 0.3;
  bandEl(uvWhile.el, tSame, T('u45') + 0.1);
  lavD(closB.map((c) => c.el), tSame, T('u45') + 0.1);
  // u45：共用一个 j，读到的都是最后那个 3 —— 终端「3 3 3」那一行反白
  lite([cells[4].el], T('u45'), T('u47'), { d: 0.3 });
  sfx('chime', T('u45', '3') - 0.2, { g: 0.5 });
  op(tm.el, T('u45') + 0.3, 1, 0.3);
  bandEl(o3, T('u45', '最后') - 0.3, T('u46') + 0.15);
  op(tm.el, T('u46') + 0.3, DIMT, 0.4);
  const shareLab = lab(424, 706, '同一个 j', 'lab navy', 28);
  op(shareLab, 0, 0);
  op(shareLab, T('u45') + 2.6, 1, 0.35);
  op(shareLab, T('u48') - 0.2, 0, 0.3);
  // u46：上值不在造闭包时复制 —— 它仍指着栈上那一格
  bandEl(uvWhile.el, T('u46') + 1.3, T('u47') + 0.2);
  bandEl(cells[4].el, T('u46') + 1.3, T('u47') + 0.2);
  // u47：几个闭包因此共用同一个变量
  lavD(closB.map((c) => c.el), T('u47', '共用') - 0.3, T('u48') - 0.3);

  // ═══════════════════════════════════════════════════════
  // u48–u61：_ENV
  // 上半（编译期）：名字块在一条横道上走，下面两站是「当前函数」「外层函数」；都没有，就改写成 _ENV 的字段。
  //   5.5 的 global 声明是插在两站与改写之间的一道检查。
  // 下半（运行期）：主函数（也是一个闭包）→ 0 号上值 _ENV → 全局表；5.1 的函数环境用虚线另画。
  // ═══════════════════════════════════════════════════════
  // 闭包图整体退场：栈列、链表、闭包与终端都和这一段无关，不留成背景里的旧数据
  uvFor.forEach((o) => [o.c.el, o.ld, o.u.el].forEach((e) => op(e, T('u48') - 0.2, 0, 0.3)));
  [...closB.map((c) => c.el), ...linkB, loopBrk, heapLab, chainLab, stFrame, uvWhile.el, threeLab].forEach((e) => op(e, T('u48') - 0.2, 0, 0.3));
  cells.forEach((c) => op(c.el, T('u48') - 0.2, 0, 0.35));
  op(stkLab, T('u48') - 0.2, 0, 0.35);
  op(tm.el, T('u48') - 0.2, 0, 0.35);
  panel('lclo', T('u48'), T('u49') + 0.15, 'lobject.h');
  // r11：整句「也藏在闭包里」都留在第 3 行（UpVal *upvals[1]），原先后半句切到 struct Proto *p 与旁白不符
  band('lclo', 3, T('u48'), T('u49') + 0.15);                // u48：全局表就藏在闭包的上值里
  const LANE_Y = 466, ST_Y = 548;
  // 运行期一行：主函数 → _ENV → 全局表（中线 y=765）
  const mainDisc = disc(world, { x: 220, y: 690, d: 150, text: '主函数' });
  css(mainDisc.firstChild, { fontSize: '32px' });
  op(mainDisc, 0, 0);
  const envDisc = disc(world, { x: 520, y: 699, d: 126, text: '_ENV', cls: 'hollow' });
  css(envDisc.firstChild, { fontSize: '32px' });
  op(envDisc, 0, 0);
  const envSub = lab(527, 850, '0 号上值', 'lab navy', 28);
  op(envSub, 0, 0);
  const l1 = path(ov, 'M374,765 L512,765', 'navy', { w: 2.5 });
  op(l1, 0, 0);
  const l2 = path(ov, 'M656,765 L812,765', 'navy', { w: 2.5 });
  op(l2, 0, 0);
  const GT_X = 820, GT_Y = 650;
  const gtBox = frame(world, { x: GT_X, y: GT_Y, w: 440, h: 230, cls: 'navy' });
  add3d(gtBox, 440, 230, 10, 'sheet');
  const gtHead = h('div', 'head', gtBox, '全局表');
  css(gtHead, { height: '48px', lineHeight: '48px', fontSize: '28px', padding: '0 18px' });
  const fPrint = cell(gtBox, { x: 28, y: 86, w: 200, h: 64, text: 'print', cls: 'nav' });
  // r11-fix：「…」原来在 print 格右边，飞行芯片落点前要从它上面划过；挪到 print 正下方，表示表里还有别的字段
  const fMore = lab(112, 172, '…', 'lab', 32);
  gtBox.appendChild(fMore);
  op(gtBox, 0, 0);
  show(mainDisc, T('u48') + 0.2, 1, 0.4);
  show(envDisc, T('u48', '闭包') - 0.3, 1, 0.4);           // 「藏在闭包里」：主函数这个闭包带着一个上值
  show(l1, T('u48', '闭包') - 0.1, 1, 0.35);
  sfx('pop', T('u48', '闭包') - 0.3, { g: 0.4 });
  // 编译期一行：名字块与两站
  const stA = cell(world, { x: 540, y: ST_Y, w: 220, h: 56, text: '当前函数', cls: 'nav' });
  const stB = cell(world, { x: 790, y: ST_Y, w: 220, h: 56, text: '外层函数', cls: 'nav' });
  const stG = cell(world, { x: 1060, y: ST_Y, w: 260, h: 56, text: 'global 声明', cls: 'nav' });
  [stA, stB, stG].forEach((e) => { css(e, { fontSize: '28px' }); op(e, 0, 0); });
  const nm = cell(world, { x: 140, y: LANE_Y, w: 330, h: 60, text: 'print', cls: 'nav' });
  op(nm, 0, 0);
  const nmKf = keyed(nm.querySelector('.v'));
  panel('bg', T('u49') + 0.15, T('u51'), 'lparser.c');
  dimRows('bg', [0, 3, 4, 5], T('u49') + 1.0);
  band('bg', 0, T('u49'), T('u50'));                       // u49：哪一层都找不到 —— 全局名字
  band('bg', 5, T('u50'), T('u51'));                       // u50：改写成 _ENV[varname]
  // u49：print 这样的名字，在哪一层函数里都找不到 —— 名字块走过两站，每站亮一下，没有
  show(nm, T('u49') + 0.2, 1, 0.35);
  show(stA, T('u49') + 0.3, 1, 0.35);
  show(stB, T('u49') + 0.4, 1, 0.35);
  const tA = T('u49', '哪一层') - 0.5, tB = tA + 0.9;
  const tRw = T('u50', '改写') - 0.25;
  mover(nm, 140, LANE_Y, [[tA, 0.45, 485, LANE_Y], [tB, 0.45, 735, LANE_Y], [tRw, 0.6, 1440, LANE_Y]]);
  bandEl(stA, tA + 0.35, tB + 0.05);
  bandEl(stB, tB + 0.35, T('u50') - 0.1);
  op(stA, tB + 0.1, DIMT, 0.35);
  op(stB, T('u50'), DIMT, 0.35);
  sfx('tick', tA + 0.35, { g: 0.3 });
  sfx('tick', tB + 0.35, { g: 0.3 });
  // u50：改写成 _ENV.print —— 名字块走到横道尽头，换上新的写法并反白
  nmKf.at(tRw + 0.55, { html: '_ENV.print' });
  bandEl(nm, tRw + 0.55, T('u51') + 0.3);
  sfx('blip', tRw + 0.55, { g: 0.4 });
  // u51：_ENV 是主函数带着的 0 号上值
  panel('mf', T('u51'), T('u52') + 0.45, 'lparser.c');
  dimRows('mf', [0, 1, 2], T('u51') + 0.8);
  band('mf', 0, T('u51'), T('u51') + 1.26);                // u51：给主函数造一个上值
  band('mf', 2, T('u51') + 1.26, T('u52') + 0.45);                // u51 尾：env->idx = 0
  show(envSub, T('u51', '0') - 0.3, 1, 0.35);
  bandEl(envDisc, T('u51', '0') - 0.3, T('u52') - 0.2);
  glossAt(T('u51') + 0.3, T('u53'), '_ENV', '主函数的第 0 个上值，提供全局环境', [1330, 668, 460]);
  // u52：lua_load 把全局表放进这个上值 —— 全局表从右边进来，_ENV 指向它
  panel('load', T('u52') + 0.45, T('u57'), 'lapi.c');
  dimRows('load', [0, 3, 4, 5], T('u52') + 0.8);
  band('load', 3, T('u52'), T('u52') + 1.82);               // u52：lua_load 取出全局表
  band('load', 5, T('u52') + 1.82, T('u55'));               // u52 尾–u54：放进主函数的第 0 号上值；5.2 起如此
  const tGt = T('u52', '全局表') - 0.45;
  op(gtBox, tGt, 1, 0.4);
  mover(gtBox, GT_X, GT_Y + 50, [[tGt, 0.7, GT_X, GT_Y]]);   // 从下方升到位（不横穿右边的注解）
  show(l2, T('u52', '放进'), 1, 0.35);
  sfx('tick', tGt, { g: 0.27, p: 0.35 });
  // u53：全局变量只是全局表里的一个字段 —— _ENV["print"]，与表里的 print 同时反白
  nmKf.at(T('u53') + 0.3, { html: '_ENV["print"]' });
  bandEl(nm, T('u53') + 0.3, T('u54') + 0.2);
  // 名字当作键，从 _ENV["print"] 里飞进全局表，落在 print 那一格上：全局变量就是表里的一个字段
  // r11：飞行从 0.8 秒拉长到 1.7 秒（起点提前 0.9 秒、落点不变），让「"print"」读得完（F04）
  // r11-fix：起点原在名字块正上方，「"print"」与「_ENV["print"]」两行字叠印；改到名字块正下方、与块里 "print" 一段对齐。
  //          落点原压着格里的 print；芯片压上来之前把格里的字隐去，芯片退完再淡回。
  const kFly0 = T('u53', '全局表') - 0.25 - 0.9, kFlyD = 1.7, kLand = kFly0 + kFlyD;
  const kChip = h('div', 'abs', world, '"print"');
  css(kChip, { background: NAVY, color: PAGE, font: '500 30px/52px "Mono","Sans SC"', textAlign: 'center', boxSizing: 'border-box' });
  kChip.style.opacity = '0';
  const fPrintV = fPrint.querySelector('.v');
  fPrintV.style.opacity = '1';
  const KA = [1563, LANE_Y + 66, 200, 52], KB = [GT_X + 28, GT_Y + 86, 200, 64];
  F((t) => {
    const u = (t - kFly0) / kFlyD;
    const vo = u <= 0.6 || u >= 1.35 ? 1 : u >= 1.2 ? (u - 1.2) / 0.15 : 0;      // 格里的 print：芯片压到之前隐去，芯片退完再淡回
    const vs = vo.toFixed(3);
    if (fPrintV.style.opacity !== vs) fPrintV.style.opacity = vs;
    if (u <= 0 || u >= 1.2) { if (kChip.style.opacity !== '0') kChip.style.opacity = '0'; return; }
    const k = ease.io3(Math.min(1, u));
    const [x, y, w, hh] = KA.map((v, i) => v + (KB[i] - v) * k);
    css(kChip, { left: x.toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: w.toFixed(1) + 'px', height: hh.toFixed(1) + 'px', lineHeight: hh.toFixed(1) + 'px' });
    kChip.style.opacity = (u < 0.1 ? u / 0.1 : u > 1 ? 1 - (u - 1) / 0.2 : 1).toFixed(3);
  });
  bandEl(fPrint, kLand - 0.05, T('u54') + 0.2);
  sfx('tick', kLand, { g: 0.3 });
  // u54：5.2 定下的
  const v52 = lab(1330, 700, '5.2 起：_ENV 是上值', 'lab navy', 28);
  show(v52, T('u54', '5.2') - 0.3, 1, 0.35);
  // u55–u56：5.1 —— 没有 _ENV 上值，函数直接挂着环境表（虚线），默认与创建它的函数共用
  const t51 = T('u55') + 0.2;
  [envDisc, l1, l2, nm].forEach((e) => op(e, t51, DIMT, 0.4));
  op(envSub, t51, 0, 0.35);
  const d51a = path(ov, 'M352,712 C430,632 740,632 816,700', 'navy', { w: 2.5, dashed: '9 7' });
  op(d51a, 0, 0);
  show(d51a, T('u55', '环境表') - 0.9, 1, 0.4);
  const v51 = lab(1330, 770, '5.1：函数各挂环境表', 'lab navy', 28);
  op(v51, 0, 0);
  show(v51, T('u55', '环境表') - 0.2, 1, 0.35);
  sfx('blip', T('u55', '环境表') - 0.9, { g: 0.45 });
  const child = disc(world, { x: 400, y: 860, d: 90, text: '子函数' });
  css(child.firstChild, { fontSize: '28px' });
  op(child, 0, 0);
  const mkChild = path(ov, 'M346,818 L398,872', 'navy', { w: 2.5 });
  op(mkChild, 0, 0);
  const d51b = path(ov, 'M494,905 C600,905 760,900 816,872', 'navy', { w: 2.5, dashed: '9 7' });
  op(d51b, 0, 0);
  show(child, T('u56') + 0.15, 1, 0.35);
  show(mkChild, T('u56') + 0.3, 1, 0.35);
  show(d51b, T('u56', '共用') - 0.4, 1, 0.4);
  lite([gtBox], T('u56', '共用') - 0.4, T('u57') + 0.1, { d: 0.35 });   // 两个函数挂的是同一张表：这张表亮起
  sfx('pop', T('u56') + 0.15, { g: 0.4 });
  // u57：回到 5.5 —— 虚线退场；在两站与改写之间插进 global 声明这一站
  const t55 = T('u57') + 0.1;
  [d51a, d51b, child, mkChild, v51, v52].forEach((e) => op(e, t55, 0, 0.35));
  [envDisc, l1, l2].forEach((e) => op(e, t55, 1, 0.4));
  op(envSub, t55, 1, 0.35);
  op(nm, t55, 0, 0.35);
  panel('bvar', T('u57'), null, 'lparser.c');   // 留到本章结束：末帧右上是实内容
  // 这一段每一行都会轮到（u57–u61），所以不压淡任何一行：深蓝带走到哪一行，哪一行就是此刻在讲的
  band('bvar', 2, T('u57'), T('u57') + 1.69);               // u57：在 global 声明的作用域里
  band('bvar', 5, T('u57') + 1.69, T('u58'));               // u57 尾：守在 buildglobal（改写）之前
  band('bvar', 0, T('u58'), T('u58') + 1.37);               // u58：x 是全局名字
  band('bvar', 1, T('u58') + 1.37, T('u59'));               // u58 尾：info 记着这个声明
  band('bvar', 3, T('u59'), T('u60'));                      // u59：作用域里有了声明（info == -2 时检查）
  band('bvar', 4, T('u60'), T('u60', '改写') - 0.1);         // u60：没声明过的名字就报错
  band('bvar', 5, T('u60', '改写') - 0.1, T('u60', '之前') - 0.1);   // 「改写成 _ENV 字段」：buildglobal 这一行
  band('bvar', 4, T('u60', '之前') - 0.1, T('u61'));          // 「之前就会报错」：报错那一行在它上面
  band('bvar', 5, T('u61'), T('u61') + 3.54);               // u61：没有任何声明，名字照旧改写成 _ENV 字段
  const tGate = T('u57', '改写') - 0.9;
  show(stG, tGate, 1, 0.35);
  bandEl(stG, tGate + 0.1, T('u58') - 0.2);
  sfx('blip', tGate, { g: 0.4 });
  // u58：写 global x —— 这一站记下 x；名字块 x 走到这一站，查过，放行，改写成 _ENV.x
  keyed(stG.querySelector('.v')).at(T('u58', 'global'), { html: 'global x' });
  const nmX = cell(world, { x: 140, y: LANE_Y, w: 180, h: 60, text: 'x', cls: 'nav' });
  op(nmX, 0, 0);
  const tX0 = T('u58') + 0.5, tXend = T('u58', '全局变量') - 0.3;
  show(nmX, T('u58') + 0.2, 1, 0.3);
  mover(nmX, 140, LANE_Y, [[tX0, 0.9, 1100, LANE_Y], [tXend, 0.5, 1440, LANE_Y]]);
  bandEl(stG, tX0 + 0.85, tXend + 0.1);
  keyed(nmX.querySelector('.v')).at(tXend + 0.45, { html: '_ENV.x' });
  op(nmX, T('u59') + 1.0, 0, 0.35);
  sfx('blip', T('u58', 'global'), { g: 0.45 });
  // u59：作用域里一旦有了这样的声明 —— 这一站反白，守着后面的名字
  bandEl(stG, T('u59') + 0.2, T('u61') + 0.2);
  // u60：没有声明过的名字 y —— 走到这一站被拦下，报错，不会改写（实验：global x; y = 1 被拒绝）
  const nmY = cell(world, { x: 140, y: LANE_Y, w: 180, h: 60, text: 'y', cls: 'nav' });
  op(nmY, 0, 0);
  show(nmY, T('u60') + 0.1, 1, 0.3);
  mover(nmY, 140, LANE_Y, [[T('u60') + 0.4, 0.9, 1100, LANE_Y]]);
  // r11：红叉原来在「改写成」就出现（早于「就会报错」约 2 秒），改到「之前」前 0.3 秒，标签与音效随之
  const tErr = T('u60', '之前') - 0.3;
  const errMark = svg('svg', { width: 48, height: 48, viewBox: '0 0 48 48', style: 'position:absolute;display:block' }, world);
  px(errMark, 1298, LANE_Y + 6);
  svg('path', { d: 'M6,6 L42,42 M42,6 L6,42', stroke: RED, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, errMark);
  op(errMark, 0, 0);
  show(errMark, tErr, 1, 0.3);
  const errLab = lab(1362, LANE_Y + 12, "variable 'y' not declared", 'lab ink', 28);
  op(errLab, 0, 0);
  show(errLab, tErr + 0.3, 1, 0.35);
  sfx('error', tErr, { g: 0.5 });
  // u61：一个 global 声明也没有 —— 这一站撤掉，print 照旧一路走到尽头，改写成 _ENV.print
  const t61 = T('u61') + 0.2;
  [stG, nmY].forEach((e) => op(e, t61, 0, 0.35));
  // r11：报错标签移到「之前」后只剩约 1 秒就读不完（F04 需 2.3 秒）；红叉与标签留到 u61 开头再退
  const tErrOut = T('u61') + 0.8;
  [errMark, errLab].forEach((e) => op(e, tErrOut, 0, 0.35));
  const nmP = cell(world, { x: 140, y: LANE_Y, w: 330, h: 60, text: 'print', cls: 'nav' });
  op(nmP, 0, 0);
  show(nmP, T('u61') + 0.6, 1, 0.3);
  const tRun = T('u61', '从前') - 0.9;
  mover(nmP, 140, LANE_Y, [[tRun, 1.0, 1440, LANE_Y]]);
  keyed(nmP.querySelector('.v')).at(tRun + 0.95, { html: '_ENV.print' });
  bandEl(nmP, tRun + 0.95, Infinity);
  sfx('blip', tRun + 0.95, { g: 0.4 });

  // ── 值格 3D 面的配色：一个写者（反白 → 深蓝；被别的调用占去 → 深灰；浅紫 → 浅紫；平常 → 冷白）──
  const TAKEN = { front: '#5A5A5A', top: '#7C7C7C', side: '#3C3C3C', stroke: '#5A5A5A', text: '#FFFFFF' };
  F(() => {
    for (const c of cells) {
      const e = c.el;
      const taken = parseFloat(c.taken.style.opacity) > 0.5;
      const th = e._hlon ? 'navy' : (taken ? TAKEN : ((e._litk || 0) > 0.5 ? 'lav' : 'sheet'));
      if (e._th3d !== th) { e._th3d = th; e._box3d.setTheme(th); }
      // 被别的调用占去时，格里原来的编号与值让位（深灰压住，不留被盖住的字）
      const vis = taken ? 'hidden' : '';
      if (c.vEl === undefined) c.vEl = e.querySelector('.v');
      if (c.vEl.style.visibility !== vis) c.vEl.style.visibility = vis;
    }
  });

  // ── 当前源文件 ──
  hudFile(T('u11'), V.file);
  hudFile(tLclo, 'lobject.h');
  hudFile(T('u22'), 'lparser.c');
  hudFile(T('u26'), 'lvm.c');
  hudFile(T('u27'), 'lstate.h');
  hudFile(T('u29'), 'lfunc.c');
  hudFile(T('u38'), 'luac -l');
  hudFile(T('u48'), 'lobject.h');
  hudFile(T('u49'), 'lparser.c');
  hudFile(T('u52'), 'lapi.c');
  hudFile(T('u57'), 'lparser.c');
});
