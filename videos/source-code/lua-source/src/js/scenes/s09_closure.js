// closure：第 09 章「闭包与上值」。
// 主画面：外层函数的栈 —— 一列寄存器值格常驻在画面左下（竖排，R0 在下）；
//   栈格右边是挂在 lua_State 上的开放上值链表（一串小圆环，蓝线连回它指的那一格）；
//   再右边是堆上的闭包（圆盘），蓝线从闭包指向上值。链路都在原地随讲解推进。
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
      if (e._box3d) {
        const th = k > 0.5 ? 'lav' : 'sheet';
        if (e._th3d !== th) { e._th3d = th; e._box3d.setTheme(th); }
      }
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
  // 间隔小于 HL_GAP 的并成一段 —— 短窗会让条闪一两帧，小缝会让条与读入线掉一两帧。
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
      if (!el.classList.contains('disc')) pgOf(el._bar);   // 读入线：圆盘的条不接（会被圆角裁成底部一小段）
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
        if (on) pgLine(b, t, a, c); else pgOff(b);   // 读入线：条亮着就一直有东西在动
      });
    }
    BW.get(el).push([t0, t1 === undefined ? Infinity : t1]);
    return el;
  };
  const band = (key, row, t0, t1) => bandEl(B[key].rows[row], t0, t1);
  const ins = (n) => V.runs[1].out.find((l) => l.startsWith('\t' + n + '\t')).replace(/\t/g, '    ');
  mk('lua1', V.src.slice(1, 4).map((t) => [null, t]), 'lua', false);
  mk('lua2', V.src.slice(5, 10).map((t) => [null, t]), 'lua', false);
  mk('lua3', V.src.slice(11, 17).map((t) => [null, t]), 'lua', false);
  mk('lclo', [[707, "typedef struct LClosure {"], [708, "  ClosureHeader;"], [709, "  struct Proto *p;"], [710, "  UpVal *upvals[1];  /* list of upvalues */"], [711, "} LClosure;"]], 'c');
  mk('upv1', [[680, "typedef struct UpVal {"], [681, "  CommonHeader;"], [682, "  union {"], [683, "    TValue *p;  /* points to stack or to its own value */"], [684, "    ptrdiff_t offset;  /* used while the stack is being reallocated */"], [685, "  } v;"]], 'c');
  mk('upv2', [[688, "      struct UpVal *next;  /* linked list */"], [689, "      struct UpVal **previous;"], [690, "    } open;"], [691, "    TValue value;  /* the value (when closed) */"], [692, "  } u;"]], 'c');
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
    cells.push({ el: c, val, kf: keyed(val) });
  }
  const stkLab = lab(140, 906, '外层函数的栈（寄存器）', 'lab navy', 28);
  show(stkLab, T('u1') + 0.1, 1, 0.4);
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
  const UV = [];
  const uvAdd = (o) => {
    const d = disc(world, { x: CH_X, y: o.chY, d: CH_D, text: '', cls: 'hollow' });
    op(d, 0, 0);
    const ptr = path(ov, 'M0,0 L0,0', 'navy', { w: 2.5 });
    op(ptr, 0, 0);
    const u = Object.assign({ el: d, ptr, pos: [], open: [], kf: keyed(d.firstChild) }, o);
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
      // 指针起于上值圆盘左缘（不穿透圆心与数字），并在关闭滑移开始前完全淡出
      let po = 0;
      for (const iv of u.open) {
        if (t >= iv[0] && t < iv[1] - 0.16) po = 1;
        else if (t >= iv[1] - 0.16 && t < iv[1]) po = Math.max(po, (iv[1] - t) / 0.16);
      }
      u.ptr.setAttribute('d', 'M' + x.toFixed(1) + ',' + (y + CH_D / 2).toFixed(1) + ' L' + (SC_X + SC_W + 9) + ',' + (SC_Y[u.level] + SC_H / 2));
      u.ptr.style.opacity = t > T('u48') - 0.2 ? '0' : po.toFixed(3);
    }
    let head = null;
    for (const u of UV) {
      let on = false;
      for (const iv of u.open) if (t >= iv[0] && t < iv[1]) on = true;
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
  const o1 = tm.out(V.runs[0].out[0], T('u4') + 0.45);
  const o2 = tm.out(V.runs[0].out[1], T('u7', '1') + 0.15);
  const o3 = tm.out(V.runs[0].out[2], T('u9', '3') - 0.2);
  sfx('key', T('u4') - 1.1, { g: 0.35 });
  sfx('pop', T('u4') + 0.45, { g: 0.5 });
  sfx('pop', T('u7', '1') + 0.15, { g: 0.5 });
  sfx('pop', T('u9', '3') - 0.2, { g: 0.5 });
  cur(o1, T('u4') + 1.0, T('u5'));

  // ═══ 术语注解 ═══
  const glossAt = (t0, t1, term, text) => {
    const e = gloss(world, { x: 1200, y: 740, w: 580, term, text });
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
  band('lua1', 0, T('u3'), T('u3') + 1.32);                // u3：twice 接过一个函数
  band('lua1', 1, T('u3') + 1.32, T('u4'));                // u3：连用两次
  band('lua1', 2, T('u4'), T('u4') + 1.30);                // u4：把「加 3」交给它
  bandEl(o1, T('u4') + 1.30, T('u5'));                     // u4：1 就变成 7（终端回显）
  cells.forEach((c, i) => show(c.el, T('u1') + 0.1 + i * 0.05, 1, 0.35));
  sfx('blip', T('u1'), { g: 0.4 });
  const miniCell = cell(world, { x: 1440, y: 752, w: 140, h: 96, text: '' });
  op(miniCell, 0, 0);
  const miniDisc = disc(world, { x: 1290, y: 760, d: 76, text: '加 3', cls: 'hollow' });
  op(miniDisc, 0, 0);
  const miniArrow = path(ov, 'M1380,798 L1436,798', 'navy', { w: 2.5 });
  op(miniArrow, 0, 0);
  const miniLab = lab(1420, 866, 'twice 的参数 f', 'lab ink', 28);
  op(miniLab, 0, 0);
  show(miniDisc, T('u2'), 1, 0.35);
  show(miniCell, T('u2'), 1, 0.35);
  show(miniLab, T('u2') + 0.3, 1, 0.3);
  op(miniArrow, T('u2') + 1.3, 1, 0.5);
  draw(miniArrow, T('u2') + 1.3, 0.6);
  sfx('pop', T('u2'), { g: 0.45 });
  F((t) => {
    const k = ease.io3(clamp((t - (T('u3') + 0.1)) / 0.5));
    miniDisc.style.left = (lerp(1290, 1472, k)).toFixed(1) + 'px';
    miniDisc.style.top = (lerp(760, 762, k)).toFixed(1) + 'px';
  });
  op(miniArrow, T('u3') + 0.05, 0, 0.3);
  sfx('blip', T('u3'), { g: 0.45 });
  op(miniDisc, T('u5') - 0.15, 0, 0.4);
  op(miniCell, T('u5') - 0.15, 0, 0.4);
  op(miniLab, T('u5') - 0.15, 0, 0.35);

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
  const tIt = [T('u6') + 0.35, T('u6') + 1.45, T('u6') + 2.55];
  const tCls = [T('u6') + 1.25, T('u6') + 2.35, T('u6') + 3.45];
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

  // while 循环：只有一个 j，三个闭包共用同一个开放上值
  panel('lua3', T('u8'), T('u11'), V.file);
  dimRows('lua3', [1, 2, 3, 4], T('u8') - 0.1);
  band('lua3', 2, T('u8'), T('u8', '返回'));               // u8：换成 while 循环
  band('lua3', 4, T('u8', '返回'), T('u9'));              // u8：也造三个函数，返回 j
  band('lua3', 3, T('u9'), T('u9', '3') - 0.2);            // u9：j 每圈加一，答的都是最后那个
  bandEl(o3, T('u9', '3') - 0.2, T('u10'));                // u9：三个函数却都答 3（终端回显）
  band('lua3', 4, T('u10'), T('u10') + 1.3);               // u10：它们都用到了外面一层的变量
  band('lua3', 1, T('u10') + 1.3, T('u11'));               // u10 尾：j 是外层的局部变量
  // u8：for 循环那三个闭包先退场，现在看 while 循环那三个
  uvFor.forEach((o) => { op(o.c.el, T('u8') - 0.7, DIMT, 0.5); op(o.u.el, T('u8') - 0.7, DIMT, 0.5); });
  op(cells[4].el, T('u8') + 0.2, 1, 0.4);        // while 循环的 j 进场
  op(cells[5].el, T('u8') + 0.4, DIMT, 0.4);     // for 循环的 i 退场
  // uvWhile 圆心严格对齐 cells[4] 中线（SC_Y[4] + SC_H/2 = 650）；在 u38–u41 for 循环重播期间干净隐藏，绝不与 uvFor 重叠
  const uvWhileCy = SC_Y[4] + SC_H / 2;
  const uvWhileY = uvWhileCy - CH_D / 2;         // 614
  const uvWhile = uvAdd({ level: 4, chY: uvWhileY, tShow: T('u8') + 0.6, tClose: Infinity });
  uvWhile.pos.push({ t: T('u8') + 0.6, x: CH_X, y: uvWhileY });
  uvWhile.open.push([T('u8') + 0.6, T('u38') - 0.25], [T('u42') - 0.1, T('u48') - 0.2]);
  show(uvWhile.el, T('u8') + 0.6, 1, 0.3);
  op(uvWhile.el, T('u38') - 0.25, 0, 0.3);
  op(uvWhile.el, T('u42') - 0.1, 1, 0.35);
  const tWhile = [T('u8') + 0.6, T('u8') + 1.6, T('u8') + 2.6];
  const linkB = [];
  for (let k = 0; k < 3; k++) {
    const c = closB[k];
    show(c.el, tWhile[k], 1, 0.3);
    c.kf.at(tWhile[k], { html: 'gs[' + (k + 1) + ']' });
    // 三条独立总线：从 gs[k] 顶缘起，走已关闭上值（底 708）与 gs（顶 758）之间的净空走廊（y=740/733/726），
    // 在 uvNew 右侧（x=566/576/586）折向上方并平接入 uvWhile 真圆心高度（y=650），零穿圆零压字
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
  // 三圈连着讲，这一格从头到尾都是「此刻正在讲」的那一格：一次点亮到底。
  // 分成三段（每段 0.9 秒、隔 0.1 秒）的话，退淡与下一次亮起会搭在一起，
  // 底色中途掉下去又回来 —— 闪。
  lite([cells[4].el], tWhile[0], tWhile[2] + 0.9);
  sfx('chime', T('u9', '3') - 0.3, { g: 0.5 });
  setCell(4, T('u9'), 'j = 3');
  setCell(5, T('u10'), 'i = 3');

  // u21：三个闭包各带一份上值，逐个标出
  // 标签放在已关闭上值圆盘右侧空档（y=656，底 690 远在下方走廊 726 之上）
  const uvTags = [0, 1, 2].map((k) => { const e = lab(CL_X[k] + 90, 656, '上值', 'lab navy', 28); op(e, 0, 0); return e; });
  uvTags.forEach((e, k) => { op(e, T('u21') + 0.8 + k * 1.4, 1, 0.35); op(e, T('u22') + 0.2, 0, 0.35); });

  // ═══════════════════════════════════════════════════════
  // u10–u21：闭包与上值
  // ═══════════════════════════════════════════════════════
  panel('lclo', T('u11'), T('u16'), 'lobject.h');
  uvFor.forEach((o) => { op(o.c.el, T('u11') + 0.3, 1, 0.5); op(o.u.el, T('u11') + 0.3, 1, 0.5); });
  closB.forEach((c) => op(c.el, T('u11') + 0.4, DIMT, 0.5));
  dimRows('lclo', [0, 2, 3], T('u11') + 1.0);
  // u11–u15：闭包长什么样 —— 深蓝带在 LClosure 的几行之间走
  band('lclo', 0, T('u11'), T('u11', '运行时'));           // u11：函数定义本身是这样一个结构
  band('lclo', 2, T('u11', '运行时'), T('u12'));           // u11 尾：运行时求值的那份原型
  band('lclo', 0, T('u12'), T('u12') + 1.76);              // u12：每求值一次诞生一个实例
  band('lclo', 3, T('u12') + 1.76, T('u13') + 0.44);       // u12 尾/u13：实例里带着自己的上值表
  band('lclo', 2, T('u13') + 0.44, T('u13') + 1.6);        // u13：闭包 = 原型 + 上值
  band('lclo', 0, T('u13') + 1.6, T('u14'));               // u13 尾：这个实例就是闭包
  band('lclo', 3, T('u14'), T('u14') + 1.78);              // u14：能用外层作用域的局部变量
  band('lclo', 2, T('u14') + 1.78, T('u15'));              // u14 尾：原型加上外层的变量
  band('lclo', 0, T('u15'), T('u15') + 1.9);               // u15：那个作用域早已结束，闭包还在
  band('lclo', 3, T('u15') + 1.9, T('u16'));               // u15 尾：上值表还在
  const upNote = lab(1180, 463, '闭包 = 原型 + 上值', 'lab navy', 28);
  show(upNote, T('u11') + 1.2, 1, 0.35);
  keyed(upNote).at(T('u14') + 0.5, { html: '闭包 = 原型 + 外层的变量' });
  op(upNote, T('u16') - 0.2, 0, 0.35);
  glossAt(T('u13', '闭包') - 0.5, T('u16') - 0.2, '闭包', '堆上的函数对象，把函数原型和所需的上值放在一起。');
  sfx('pop', T('u13', '闭包') - 0.5, { g: 0.5 });
  lite([uvFor[0].u.el, uvFor[1].u.el, uvFor[2].u.el], T('u14'), T('u16'), { d: 0.3 });
  // u11 起整个栈退到后面；u15 用一行字交代那个作用域早已结束
  cells.forEach((c) => op(c.el, T('u11') - 0.25, DIMT, 0.5));
  const scopeLab = lab(140, 516, '那个作用域早已结束', 'lab navy', 28);
  op(scopeLab, 0, 0);
  op(scopeLab, T('u15') + 0.2, 1, 0.35);
  op(scopeLab, T('u17') - 0.35, 0, 0.35);
  // u16–u18：那段栈会被别的调用占去
  panel('upv1', T('u16') + 0.15, T('u19'), 'lobject.h');
  dimRows('upv1', [0, 3, 4], T('u16') + 1.0);
  band('upv1', 3, T('u16'), T('u16') + 2.18);              // u16：那个 TValue *p 指着栈上的一格
  band('upv1', 0, T('u16') + 2.18, T('u17') + 1.15);       // u17：作用域结束，上值本身留下
  band('upv1', 3, T('u17') + 1.15, T('u18') + 0.25);       // u18：指针还指着那一格
  band('upv1', 4, T('u18') + 0.25, T('u19') - 1.13);       // u18 尾：那一格在栈里的位置
  band('upv1', 3, T('u19') - 1.13, T('u19'));             // u18/u19：上值就指着那一格
  glossAt(T('u16', '寄存器') - 0.4, T('u21') - 0.2, '寄存器', '执行栈上的一格，用来放一个值；当前函数的寄存器从 base 起排。');
  const takenLab = lab(140, 516, '已被别的调用占去', 'lab', 28);
  show(takenLab, T('u17'), 1, 0.35);
  op(takenLab, T('u22'), 0, 0.35);
  setCell(4, T('u17'), '');
  setCell(5, T('u17'), '');
  sfx('thud', T('u17'), { g: 0.45 });
  lite([uvFor[0].u.el, uvFor[1].u.el, uvFor[2].u.el], T('u18') + 0.1, T('u20'), { d: 0.3 });
  // u19–u21：还得带上它用到的外层变量
  panel('upv2', T('u19') + 0.15, T('u22'), 'lobject.h');
  dimRows('upv2', [0, 2, 3], T('u19') + 1.0);
  band('upv2', 3, T('u19') + 0.15, T('u19') + 1.52);       // u19：光带上指令不够，还得带上值
  band('upv2', 2, T('u19') + 1.52, T('u20'));              // u19 尾：开放的那一支
  band('upv2', 0, T('u20'), T('u20') + 1.42);              // u20：外层变量的链表
  band('upv2', 3, T('u20') + 1.42, T('u21'));              // u20 尾/u21：上值里存着值
  band('upv2', 0, T('u21'), T('u21') + 1.68);              // u21：链表上的每一个都是上值
  band('upv2', 3, T('u21') + 1.68, T('u21') + 3.58);       // u21 尾：捕获的那份外层变量
  band('upv2', 0, T('u21') + 3.58, T('u22'));              // u21 尾：上值串在链表上
  glossAt(T('u21'), T('u24'), '上值', '闭包捕获的外层局部变量；外层函数返回后，闭包仍能读写它。');
  lite([uvFor[0].u.el, uvFor[1].u.el, uvFor[2].u.el], T('u21'), T('u24'), { d: 0.3 });
  // u9 之后：终端的回显说完了，退到后面，把右列让给注解
  op(tm.el, T('u10') + 0.25, DIMT, 0.6);   // u9 末那条「3 3 3」的深蓝带亮到 u10，终端退淡要等带熄灭之后
  // u24 之后：for 循环那三个闭包也退到后面
  uvFor.forEach((o) => { op(o.c.el, T('u24') + 0.5, DIMT, 0.5); op(o.u.el, T('u24') + 0.5, DIMT, 0.5); });

  // ═══════════════════════════════════════════════════════
  // u22–u33：分析器怎么记下上值
  // ═══════════════════════════════════════════════════════
  panel('singA', T('u22'), T('u23') + 0.6, 'lparser.c');
  dimRows('singA', [0, 1], T('u22') + 1.0);
  band('singA', 0, T('u22'), T('u22') + 1.61);              // u22：在当前这一层里找
  band('singA', 1, T('u22') + 1.61, T('u23'));              // u22 尾：v >= 0 就是找到了
  band('singA', 0, T('u23'), T('u23') + 0.6);              // u23：上一层也要再找一遍
  panel('singB', T('u23') + 0.6, T('u26'), 'lparser.c');
  dimRows('singB', [1, 2, 3, 4], T('u23') + 1.4);
  band('singB', 1, T('u23') + 0.6, T('u24'));               // u23 尾：还有上一层
  band('singB', 4, T('u24'), T('u24') + 1.3);               // u24：在原型里记下（newupvalue）
  band('singB', 3, T('u24') + 1.3, T('u25') + 0.6);         // u24 尾/u25：是局部变量还是上值
  band('singB', 4, T('u25') + 0.6, T('u25') + 2.13);        // u25：0 号上值，来自外层的寄存器
  band('singB', 3, T('u25') + 2.13, T('u26'));              // u25 尾：是局部变量还是上值
  // 标签正中落在 uvWhile（顶 614）上方 40px 处，垂直箭头向下指入圆盘上缘，绝不压圆盘或引线
  const uvNote = lab(428, 540, '0 号上值', 'lab navy', 28);
  show(uvNote, T('u25'), 1, 0.3);
  const uvArrow = path(ov, 'M488,576 L488,610', 'navy', { w: 2.5 });
  show(uvArrow, T('u25') + 0.1, 1, 0.3);
  op(uvNote, T('u27') - 0.15, 0, 0.3);
  op(uvArrow, T('u27') - 0.15, 0, 0.3);
  glossAt(T('u24') + 0.6, T('u25') + 2.2, '函数原型', '编译时记下的指令、常量和上值描述。');
  // u26：CLOSURE 指令才去找那个寄存器
  closB.forEach((c) => op(c.el, T('u26') + 0.2, 1, 0.5));
  panel('push', T('u26'), T('u27'), 'lvm.c');
  dimRows('push', [0, 1, 2], T('u26') + 1.0);
  band('push', 0, T('u26'), T('u26') + 1.19);              // u26：逐个把上值填进去
  band('push', 1, T('u26') + 1.19, T('u26') + 2.59);       // u26：它指的是局部变量吗
  band('push', 2, T('u26') + 2.59, T('u27'));              // u26 尾：去链表里找那个上值
  lite([uvWhile.el], T('u26') + 1.2, T('u27') + 0.3, { d: 0.3 });
  sfx('blip', T('u26', 'closure'), { g: 0.45 });
  // u27–u30：lua_State 上的链表
  panel('open', T('u27'), T('u29'), 'lstate.h');
  dimRows('open', [3, 4, 5], T('u27') + 1.0);
  band('open', 5, T('u27'), T('u27') + 1.83);              // u27：每个 lua state 上挂着这张链表
  band('open', 4, T('u27') + 1.83, T('u28') + 1.8);        // u28：这块栈的栈底
  band('open', 5, T('u28') + 1.8, T('u29') - 0.76);        // u28 尾：捉住哪些格子记在链表上
  band('open', 4, T('u29') - 0.76, T('u29'));              // u29：链表记的是这块栈上的格子
  // u28：这一格被闭包捉住了
  lite([cells[4].el], T('u28') + 0.2, T('u29') + 0.8, { d: 0.3 });
  const caughtLab = lab(140, 516, '被闭包捉住的一格', 'lab navy', 28);
  op(caughtLab, 0, 0);
  op(caughtLab, T('u28') + 1.6, 1, 0.35);
  op(caughtLab, T('u34'), 0, 0.35);
  uvWhile.kf.at(T('u28') + 2.4, { html: 'j' });
  show(stFrame, T('u27'), 1, 0.4);
  show(chainLab, T('u27') + 0.2, 1, 0.35);
  sfx('blip', T('u27'), { g: 0.45 });
  panel('find1', T('u29'), T('u32'), 'lfunc.c');
  dimRows('find1', [0, 3, 5], T('u29') + 1.0);
  band('find1', 0, T('u29'), T('u29') + 1.44);              // u29：pp 指着链表头
  band('find1', 3, T('u29') + 1.44, T('u30') + 0.28);       // u29 尾/u30：沿着链表找
  band('find1', 5, T('u30') + 0.28, T('u30') + 2.33);       // u30：uplevel 相同的就是那个上值
  band('find1', 3, T('u30') + 2.33, T('u31'));             // u30 尾：还指着栈的上值
  band('find1', 5, T('u31'), T('u31') + 2.12);              // u31：同一个 level 就是同一个上值
  band('find1', 3, T('u31') + 2.12, T('u32'));             // u31 尾：复用链表里那个
  // u31：这一格已经在链表里，复用同一个上值对象
  const reuseLab = lab(380, 708, '复用链表里这个', 'lab ink', 28);
  op(reuseLab, 0, 0);
  op(reuseLab, T('u31') + 1.1, 1, 0.35);
  cur(reuseLab, T('u31') + 2.5, null);
  op(reuseLab, T('u32') + 0.6, 0, 0.35);
  glossAt(T('u30', '开放上值') - 0.45, T('u32'), '开放上值', '仍指向栈上变量的上值。变量离开作用域时关闭。');
  lite([uvWhile.el], T('u31'), T('u32') + 0.4, { d: 0.3 });
  // u32–u33：不在就新造一个
  panel('find2', T('u32'), T('u34'), 'lfunc.c');
  dimRows('find2', [1, 3, 4], T('u32') + 1.0);
  band('find2', 3, T('u32'), T('u32') + 1.38);              // u32：没找到，就新造一个
  band('find2', 4, T('u32') + 1.38, T('u33'));              // u32 尾：newupval
  band('find2', 1, T('u33'), T('u33') + 1.06);              // u33：串进链表
  band('find2', 4, T('u33') + 1.06, T('u34'));              // u33 尾：上值指着栈上那一格
  op(cells[3].el, T('u32') + 0.5, 1, 0.4);
  const uvNewY = 706;                                       // 距 uvWhile 底（686）留 20px，不重叠
  const uvNew = uvAdd({ level: 3, chY: uvNewY, tShow: T('u33'), tClose: Infinity });
  uvNew.pos.push({ t: T('u33'), x: CH_X, y: uvNewY });
  uvNew.open.push([T('u33'), T('u35') + 0.3]);
  show(uvNew.el, T('u33'), 1, 0.35);
  setCell(3, T('u33'), 'i = 1');
  lite([cells[3].el], T('u33'), T('u35') + 0.5, { d: 0.3 });
  sfx('pop', T('u33'), { g: 0.45 });

  // ═══════════════════════════════════════════════════════
  // u34–u37：上值关闭
  // ═══════════════════════════════════════════════════════
  panel('close', T('u34'), T('u38'), 'lfunc.c');
  dimRows('close', [0, 1, 3, 4, 5], T('u34') + 1.0);
  band('close', 0, T('u34'), T('u34') + 1.75);              // u34：把要关闭的上值摘出来
  band('close', 3, T('u34') + 1.75, T('u35'));              // u34 尾：从链表里摘掉
  band('close', 4, T('u35'), T('u35') + 1.84);              // u35：值搬进上值里
  band('close', 5, T('u35') + 1.84, T('u36') + 0.39);       // u36：指针改指这份复制
  band('close', 4, T('u36') + 0.39, T('u37') + 0.75);       // u37：从此读写这个上值
  band('close', 5, T('u37') + 0.75, T('u37') + 2.86);       // u37 尾：值住在上值里
  band('close', 1, T('u37') + 2.86, T('u38'));              // u37 尾：值在上值里的新位置
  // u35–u37：值复制进上值，指针改指这份复制
  const copyLab = lab(416, 796, '值复制进来', 'lab navy', 28);
  op(copyLab, 0, 0);
  op(copyLab, T('u35') + 0.5, 1, 0.35);
  keyed(copyLab).at(T('u36') + 0.3, { html: '指针改指这里' });
  keyed(copyLab).at(T('u37') + 0.3, { html: '不再经过栈' });
  op(copyLab, T('u38') - 1.6, 0, 0.35);
  uvNew.kf.at(T('u35') + 0.3, { html: '1' });
  op(cells[3].el, T('u35') + 0.6, DIMT, 0.4);
  sfx('chime', T('u35', '复制'), { g: 0.5 });
  lite([uvNew.el], T('u35') + 0.3, T('u37') + 0.4, { d: 0.3 });
  op(uvNew.el, T('u37') + 0.5, 0, 0.4);
  lite([uvFor[0].u.el, uvFor[1].u.el, uvFor[2].u.el], T('u37') + 1.4, T('u38') + 1.0, { d: 0.3 });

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
  closB.forEach((c, k) => { op(c.el, T('u38') - 0.25, 0, 0.3); op(linkB[k], T('u38') - 0.25, 0, 0.3); });
  op(cells[5].el, T('u38') - 0.25, 1, 0.35);
  [0, 1, 2, 3, 4].forEach((i) => op(cells[i].el, T('u38') - 0.25, DIMT, 0.35));
  dimRows('list1', [0, 1, 2, 3, 4], T('u38') + 0.6);
  band('list1', 0, T('u38'), T('u38') + 1.6);               // u38：每一圈都从这里开始
  band('list1', 1, T('u38') + 1.6, T('u39'));              // u38 尾/u39：每圈造一个闭包
  band('list1', 3, T('u39'), T('u39') + 1.54);             // u39：循环体末尾有一条 CLOSE
  band('list1', 4, T('u39') + 1.54, T('u40'));            // u40：每圈结束回到 FORLOOP
  band('list1', 3, T('u40'), T('u40') + 1.73);             // u40 尾：这一圈的 i 就此关闭
  band('list1', 1, T('u40') + 1.73, T('u41') + 0.67);      // u41：三个闭包各是各的
  band('list1', 2, T('u41') + 0.67, T('u42') - 1.5);       // u41 尾：各带走一份
  const closeLab = lab(140, 516, '循环末尾：CLOSE', 'lab navy', 28);
  op(closeLab, 0, 0);
  op(closeLab, T('u39') - 0.4, 1, 0.35);
  op(closeLab, T('u42'), 0, 0.35);
  const tIt2 = [T('u39') + 1.0, T('u39') + 1.8, T('u39') + 2.6];
  const tCls2 = [T('u39') + 1.5, T('u39') + 2.3, T('u39') + 3.1];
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
  // u40–u41：三个闭包各自带走一份（位于已关闭上值下方 30px，与 gs 隐藏期错开）
  const threeLab = lab(640, 738, '三个闭包，三份上值', 'lab navy', 28);
  op(threeLab, 0, 0);
  op(threeLab, T('u40') + 1.1, 1, 0.35);
  keyed(threeLab).at(T('u41') + 0.2, { html: '1、2、3 各不相同' });
  keyed(threeLab).at(T('u41') + 2.6, { html: '换成 while 循环' });
  op(threeLab, T('u42'), 0, 0.35);
  // while 循环：没有 CLOSE，三个闭包共用同一个开放上值
  panel('list2', T('u42') - 0.4, T('u48'), 'luac -l');
  op(cells[4].el, T('u42'), 1, 0.35);
  dimRows('list2', [0, 2, 3, 4], T('u43') + 0.3);
  band('list2', 0, T('u42') - 0.4, T('u42') + 1.79);       // u42：j 从头到尾只有这一个
  band('list2', 2, T('u42') + 1.79, T('u43'));             // u42 尾/u43：每圈造一个闭包
  band('list2', 4, T('u43'), T('u44'));                    // u43：循环体里没有 CLOSE
  band('list2', 2, T('u44'), T('u44') + 1.76);             // u44：三个闭包找的是同一个上值
  band('list2', 3, T('u44') + 1.76, T('u45'));             // u44 尾/u45：都装进同一张表
  band('list2', 0, T('u45'), T('u45') + 2.15);             // u45：共用的还是那个 j
  band('list2', 2, T('u45') + 2.15, T('u46'));             // u46：造闭包那一刻并没有复制
  band('list2', 3, T('u46'), T('u46') + 2.05);             // u46 尾/u47：几个闭包装进同一张表
  band('list2', 0, T('u46') + 2.05, T('u47') + 1.01);      // u47：共用的还是那个 j
  band('list2', 2, T('u47') + 1.01, T('u47') + 2.05);      // u47：闭包记的是同一个上值
  band('list2', 0, T('u47') + 2.05, T('u48'));             // u47 尾：还是那个 j
  const tWhile2 = [T('u42') + 0.6, T('u43') + 1.0, T('u43') + 1.8];
  for (let k = 0; k < 3; k++) {
    const c = closB[k];
    show(c.el, tWhile2[k], 1, 0.3);
    c.kf.at(tWhile2[k], { html: 'gs[' + (k + 1) + ']' });
    show(linkB[k], tWhile2[k] + 0.12, 1, 0.3);
    setCell(4, tWhile2[k], 'j = ' + (k + 1));
    lite([cells[4].el], tWhile2[k], tWhile2[k] + 0.9);
    sfx('tick', tWhile2[k], { g: 0.4 });
  }
  uvFor.forEach((o) => { op(o.c.el, T('u41') + 2.5, DIMT); op(o.u.el, T('u41') + 2.5, DIMT); });
  lite([uvWhile.el], T('u44'), T('u46') + 0.5, { d: 0.3 });
  lite([cells[4].el], T('u45'), T('u47'), { d: 0.3 });
  sfx('chime', T('u45', '3') - 0.2, { g: 0.5 });
  const sameLab = lab(1200, 850, '三个闭包共用同一个上值', 'lab navy', 28);
  show(sameLab, T('u44') + 1.0, 1, 0.35);
  keyed(sameLab).at(T('u45') + 0.7, { html: '共用同一个 j' });
  keyed(sameLab).at(T('u47') + 1.1, { html: '一个变量，三个闭包共用' });
  op(sameLab, T('u48') - 0.2, 0, 0.35);
  // u45：读到的是同一个 j（正落于 uvWhile 正下方净空处，绝不与指针、栈格或总线相交）
  const shareLab = lab(424, 706, '同一个 j', 'lab navy', 28);
  op(shareLab, 0, 0);
  op(shareLab, T('u45') + 2.6, 1, 0.35);
  op(shareLab, T('u48'), 0, 0.35);
  lite([cells[4].el], T('u47') + 2.5, T('u48') + 0.4, { d: 0.3 });

  // ═══════════════════════════════════════════════════════
  // u48–u53：_ENV
  // ═══════════════════════════════════════════════════════
  // u48：全局变量的来历藏在闭包里 —— 回到 LClosure：全局表就是闭包里的一个上值
  panel('lclo', T('u48'), T('u49'), 'lobject.h');
  band('lclo', 3, T('u48'), T('u48') + 1.3);                // u48：全局表就是闭包里的一个上值
  band('lclo', 2, T('u48') + 1.3, T('u49'));                // u48 尾：原型加上上值
  uvFor.forEach((o) => { op(o.c.el, T('u48') - 0.2, 0, 0.3); op(o.ld, T('u48') - 0.2, 0, 0.3); op(o.u.el, T('u48') - 0.2, 0, 0.3); });
  closB.forEach((c, k) => { op(c.el, T('u48') - 0.2, 0, 0.3); op(linkB[k], T('u48') - 0.2, 0, 0.3); });
  op(loopBrk, T('u48') - 0.2, 0, 0.3);
  op(heapLab, T('u48') - 0.2, 0, 0.3);   // 闭包退场后，这个标签不留成孤零零的一行字
  op(chainLab, T('u48') - 0.2, 0, 0.3);
  op(stFrame, T('u48') - 0.2, 0, 0.3);
  op(uvWhile.el, T('u48') - 0.2, 0, 0.4);
  // 圆盘要装得下字：「主函数」28px 宽 84px、「_ENV」30px 宽 74px；全局表用斜二测 3D 框 + 内置 .head 标题条
  const mainDisc = disc(world, { x: 640, y: 796, d: 108, text: '主函数' });
  css(mainDisc.firstChild, { fontSize: '28px' });
  op(mainDisc, 0, 0);
  const envDisc = disc(world, { x: 796, y: 802, d: 96, text: '_ENV', cls: 'hollow' });
  op(envDisc, 0, 0);
  const gtBox = frame(world, { x: 944, y: 772, w: 210, h: 152, cls: 'navy' });
  add3d(gtBox, 210, 152, 10, 'sheet');
  const gtHead = h('div', 'head', gtBox, '全局表');
  css(gtHead, { height: '48px', lineHeight: '48px', fontSize: '28px', padding: '0 18px' });
  op(gtBox, 0, 0);
  const gtField = cell(world, { x: 964, y: 840, w: 170, h: 62, text: 'print', cls: 'nav' });
  op(gtField, 0, 0);
  const l1 = path(ov, 'M748,850 L794,850', 'navy', { w: 2.5 });
  op(l1, 0, 0);
  const l2 = path(ov, 'M892,850 L942,850', 'navy', { w: 2.5 });
  op(l2, 0, 0);
  show(mainDisc, T('u48'), 1, 0.4);
  show(envDisc, T('u49'), 1, 0.4);
  show(gtBox, T('u49'), 1, 0.4);
  show(gtField, T('u50'), 1, 0.4);
  show(l1, T('u49') + 1.5, 1, 0.35);
  show(l2, T('u50') + 0.2, 1, 0.35);
  const envNote = lab(944, 720, '_ENV.print', 'lab ink', 28);
  show(envNote, T('u50') + 0.3, 1, 0.35);
  // u53：全局变量原来只是全局表里的一个字段
  const fieldLab = lab(620, 636, '全局表里的一个字段', 'lab navy', 28);
  op(fieldLab, 0, 0);
  op(fieldLab, T('u53') + 0.2, 1, 0.35);
  op(fieldLab, T('u58'), 0, 0.35);
  keyed(envNote).at(T('u53') + 1.7, { html: '_ENV["print"]' });
  keyed(fieldLab).at(T('u53') + 3.2, { html: '全局变量 = 全局表的一个字段' });
  sfx('pop', T('u49'), { g: 0.45 });
  cells.forEach((c) => op(c.el, T('u48'), DIMT));
  panel('bg', T('u49'), T('u51'), 'lparser.c');
  dimRows('bg', [0, 3, 4, 5], T('u49') + 1.0);
  band('bg', 0, T('u49'), T('u49') + 1.9);                 // u49：这个名字是全局的
  band('bg', 3, T('u49') + 1.9, T('u50'));                 // u49 尾：_ENV 也许是个常量
  band('bg', 5, T('u50'), T('u50') + 1.08);                // u50：改写成 _ENV[varname]
  band('bg', 4, T('u50') + 1.08, T('u51'));                // u50 尾：key 就是变量名
  panel('mf', T('u51'), T('u52'), 'lparser.c');
  dimRows('mf', [0, 1, 2], T('u51') + 0.8);
  band('mf', 0, T('u51'), T('u51') + 1.26);                // u51：给主函数造一个 0 号上值
  band('mf', 2, T('u51') + 1.26, T('u52'));                // u51 尾：env->idx = 0
  glossAt(T('u51', 'env') - 0.3, T('u52') + 1.4, '_ENV', '查找全局名字的环境，主函数的第 0 个上值。');
  panel('load', T('u52'), T('u57'), 'lapi.c');
  dimRows('load', [0, 3, 4, 5], T('u52') + 0.8);
  band('load', 0, T('u52'), T('u52') + 1.82);               // u52：这个函数有没有上值
  band('load', 3, T('u52') + 1.82, T('u53'));               // u52：从注册表里取全局表
  band('load', 5, T('u53'), T('u53') + 2.28);               // u53：全局表就是全局变量的一个字段
  band('load', 4, T('u53') + 2.28, T('u54'));               // u53 尾：装进第一个上值
  band('load', 5, T('u54'), T('u54') + 2.10);               // u54：5.2 起：全局表装在 0 号上值里
  band('load', 0, T('u54') + 2.10, T('u55') + 0.8);        // u55：5.1 的函数没有这个上值
  band('load', 3, T('u55') + 0.8, T('u56'));                // u55 尾/u56：取到的就是全局表
  band('load', 5, T('u56'), T('u56') + 1.91);               // u56：默认和创建它的函数共用
  band('load', 4, T('u56') + 1.91, T('u57'));               // u56 尾：当作第一个上值
  // u53：全局变量就是这张表里的一个字段 —— 那一格亮一下（u56 再变成 navy 的值）
  to(gtField, T('u53') + 0.1, { backgroundColor: HL, duration: 0.3, ease: 'power1.out' });
  to(gtField, T('u54') + 0.5, { backgroundColor: PAGE, duration: 0.35, ease: 'power1.in' });

  // ═══════════════════════════════════════════════════════
  // u54–u61：5.1、5.2、5.5
  // ═══════════════════════════════════════════════════════
  const env51 = path(ov, 'M736,808 C816,742 886,742 942,782', 'navy', { w: 2.5, dashed: '9 7' });
  show(env51, T('u55'), 1, 0.35);
  const v52Lab = lab(1200, 850, '5.2 起：_ENV 上值', 'lab navy', 28);
  show(v52Lab, T('u54'), 1, 0.35);
  const v51Lab = lab(1200, 890, '5.1：函数挂一张环境表', 'lab navy', 28);
  show(v51Lab, T('u55') + 0.2, 1, 0.35);
  keyed(v51Lab).at(T('u56'), { html: '5.1：默认与创建它的函数共用' });
  sfx('blip', T('u55'), { g: 0.45 });
  lite([envDisc], T('u56') + 0.2, T('u57'), { d: 0.3 });
  // u56：默认环境表与创建它的函数共用 —— 亮出这张全局表和表里的字段（navy = Lua 一侧的值）
  to(gtBox, T('u56') + 0.7, { backgroundColor: NAVY, duration: 0.35, ease: 'power1.out' });
  to(gtField, T('u56') + 1.5, { backgroundColor: NAVY, color: PAGE, borderColor: PAGE, duration: 0.35, ease: 'power1.out' });
  F((t) => {
    const th = t >= T('u56') + 0.7 ? 'navy' : 'sheet';
    if (gtBox._th3d !== th) { gtBox._th3d = th; gtBox._box3d.setTheme(th); }
  });
  panel('bvar', T('u57'), null, 'lparser.c');   // 留到本章结束：末帧右上是实内容
  op(envNote, T('u54'), 0, 0.35);
  // 这一段每一行都会轮到（u57–u61），所以不压淡任何一行：深蓝带走到哪一行，哪一行就是此刻在讲的
  band('bvar', 2, T('u57'), T('u57') + 1.69);               // u57：global 声明管住这一段作用域
  band('bvar', 5, T('u57') + 1.69, T('u58'));               // u57 尾：声明了就走 buildglobal
  band('bvar', 0, T('u58'), T('u58') + 1.37);               // u58：这个名字是全局的
  band('bvar', 1, T('u58') + 1.37, T('u59'));               // u58 尾：info 记着这个声明
  band('bvar', 3, T('u59'), T('u60'));                     // u59：作用域里有没有这样的声明
  band('bvar', 4, T('u60'), T('u60') + 1.99);               // u60：没声明过的名字就报错
  band('bvar', 5, T('u60') + 1.99, T('u60') + 4.05);        // u60 尾：声明了才改写成全局
  band('bvar', 0, T('u60') + 4.05, T('u61'));               // u60 尾：改写成 _ENV 字段之前
  band('bvar', 2, T('u61'), T('u61') + 1.81);               // u61：没有 global 声明
  band('bvar', 0, T('u61') + 1.81, T('u61') + 3.54);        // u61 尾：和从前一样
  // 名字 x：声明过就改写成 _ENV 字段，没声明就报错（箭头干净止于全局表顶缘 766，绝不穿过标题）
  const nameBox = cell(world, { x: 989, y: 656, w: 120, h: 58, text: 'x' });
  op(nameBox, 0, 0);
  const nameLink = path(ov, 'M1049,714 L1049,766', 'ink', { w: 2.5 });
  op(nameLink, 0, 0);
  show(nameBox, T('u58'), 1, 0.35);
  show(nameLink, T('u58') + 0.2, 1, 0.35);
  sfx('blip', T('u58', 'global'), { g: 0.45 });
  const errMark = svg('svg', { width: 48, height: 48, viewBox: '0 0 48 48', style: 'position:absolute;display:block' }, world);
  px(errMark, 930, 660);
  svg('path', { d: 'M6,6 L42,42 M42,6 L6,42', stroke: RED, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, errMark);
  op(errMark, 0, 0);
  show(errMark, T('u60'), 1, 0.3);
  op(nameLink, T('u60'), 0, 0.3);
  const errLab = lab(900, 596, '报错', 'lab ink', 28);
  show(errLab, T('u60') + 0.8, 1, 0.35);
  keyed(errLab).at(T('u60') + 1.9, { html: '未声明就报错' });
  const beforeLab = lab(620, 636, '报错在改写之前', 'lab navy', 28);
  op(beforeLab, 0, 0);
  op(beforeLab, T('u60') + 3.7, 1, 0.35);
  op(beforeLab, T('u61'), 0, 0.35);
  sfx('error', T('u60'), { g: 0.5 });
  op(nameBox, T('u61'), 0, 0.35);
  op(errMark, T('u61') + 0.25, 0, 0.3);
  op(errLab, T('u61') + 0.35, 0, 0.35);
  // u61 末帧：errLab 退干净（+0.70）之后结论再登场（+0.90），不叠字
  const endLab = lab(380, 620, '结论：没有 global 声明，名字照旧查 _ENV', 'lab navy', 32);
  show(endLab, T('u61') + 0.9, 1, 0.35);

  // ── 当前源文件 ──
  hudFile(T('u11'), 'lobject.h');
  // 上值定义、原型中的记录、开放上值与环境绑定。
  sfx('pop', T('u21') + 0.8, { g: 0.28, p: 0.3 });
  sfx('tick', T('u24') + 0.5, { g: 0.26, p: 0.34 });
  sfx('pop', T('u30') + 0.28, { g: 0.28, p: 0.3 });
  sfx('tick', T('u52') + 0.8, { g: 0.27, p: 0.35 });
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
