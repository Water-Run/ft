// gc：回收。主画面是一张对象图，从本章开头常驻到结尾：
//      左边是根（主线程的栈、注册表），中间与右边是堆上的对象，蓝线是引用。
//      开头是互相引用的两张表 a、b（a 挂着十万个整数的数组块）与弱表 watch；
//      讲根时从根出发沿引用走；讲三色时在同一张图上把对象逐个涂成灰、黑；
//      讲写屏障时重演「黑 A 写入白 B」；讲两种白色时用两种浅色区分新旧；
//      讲分代时在对象上标年龄，并画出小回收与大回收的范围。下方常驻一块源码板。
// 事实：FACTS F43、F45–F47、P38–P43、P54、Q11、Q25、Q26、H08；lgc.c / lgc.h / lstate.c / lua.c 原文；
//       DATA.chapters.gc 的程序与真实回显。
scene('gc', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const V = DATA.chapters.gc, OUT = V.runs[0].out;
  const PAGE = '#FFFFFF', HL = '#D0D0FF';
  const ov = overlay(world);                       // 连线：蓝线 = 指针（画在卡片后面）
  const ovF = overlay(world);                      // 描边：指认正在讲的那一处（画在最上层）
  const sty = h('style', '', document.head);
  sty.textContent = [
    '.gc-card{position:absolute;box-sizing:border-box;border:2px solid #000080;background:#FFFFFF;}',
    '.gc-hd{position:absolute;left:0;top:0;right:0;height:42px;background:#F6F7FC;border-bottom:1px solid #E2E4EE;display:flex;align-items:center;justify-content:space-between;padding:0 10px 0 14px;box-sizing:border-box;}',
    '.gc-hd-sm{height:36px;padding:0 8px 0 10px;}',
    '.gc-ti{position:relative;font:500 28px/1 "Inter","Sans SC";color:#000080;}',
    '.gc-hd-sm .gc-ti{font-size:26px;}',
    '.gc-bdg{position:relative;font:700 22px/1 "Inter","Sans SC";padding:3px 8px;border:1.5px solid #808080;box-sizing:border-box;opacity:0;}',
    '.gc-card.hlon > .gc-hd{background:#000080 !important;border-bottom-color:#000080 !important;}',
    '.gc-card.hlon > .gc-hd .gc-ti{color:#FFFFFF !important;}',
    '.gc-card.hlon > .gc-hd .gc-bdg{background:#D0D0FF !important;color:#000080 !important;border-color:#D0D0FF !important;}',
    '.gc-card.hlon .slab3d .v{color:#000080 !important;}',
    '.gc-age{position:absolute;box-sizing:border-box;padding:4px 12px;font:500 26px/1.2 "Inter","Sans SC";border:2px solid #000080;}',
  ].join('\n');

  // ── 透明度：元素按若干时间段淡入淡出；同一元素可以反复进出，任意 seek 一致 ──
  const OP = new Map(), DIMIV = new Map();       // 注意：不能叫 DIM —— 那是 parts.js 里次要文字的灰色 #5A5A5A
  const op = (els, t0, t1 = Infinity, a = 1, d = 0.35) => {
    for (const e of [].concat(els)) { if (!OP.has(e)) OP.set(e, []); OP.get(e).push({ t0, t1, a, d }); }
  };
  // 退淡：区间内降到 a，区间前后回到 1；a = 0 即隐藏
  const dimTo = (els, t0, t1 = Infinity, a = DIMT, d = 0.35) => {
    for (const e of [].concat(els)) { if (!DIMIV.has(e)) DIMIV.set(e, []); DIMIV.get(e).push({ t0, t1, a, d }); }
  };
  const dimOf = (e, t) => {
    const ivs = DIMIV.get(e); if (!ivs) return 1;
    let d = 1;
    for (const iv of ivs) {
      const k = Math.min(1, (t - iv.t0) / iv.d);
      const x = t < iv.t0 ? 1 : t < iv.t1 ? iv.a + (1 - iv.a) * (1 - k) : iv.a + (1 - iv.a) * Math.min(1, (t - iv.t1) / iv.d);
      d = Math.min(d, x);
    }
    return d;
  };
  // 元素此刻的不透明度（进场淡入 × 退淡）：压深蓝条的元素若还没显实，条也跟着半透明，白字就压不住它
  const opOf = (e, t) => {
    // 没登记过 op() 的元素就是满不透明的（不是 0）：否则压条永远点不亮
    const ivs = OP.get(e); let v = ivs ? 0 : 1;
    if (ivs) for (const iv of ivs) {
      if (t < iv.t0) continue;
      const k = Math.min(1, (t - iv.t0) / iv.d);
      v = Math.max(v, (t < iv.t1 ? k : Math.max(0, 1 - (t - iv.t1) / iv.d)) * iv.a);
    }
    return v * dimOf(e, t);
  };
  F((t) => {
    for (const [e, ivs] of OP) {
      let v = 0;
      for (const iv of ivs) {
        if (t < iv.t0) continue;
        const k = Math.min(1, (t - iv.t0) / iv.d);
        v = Math.max(v, (t < iv.t1 ? k : Math.max(0, 1 - (t - iv.t1) / iv.d)) * iv.a);
      }
      e.style.opacity = (v * dimOf(e, t)).toFixed(3);
    }
    for (const [e] of DIMIV) if (!OP.has(e)) e.style.opacity = dimOf(e, t).toFixed(3);
  });

  // ── 颜色：标记色（白 / 灰 / 黑）与两种白，由时刻直接算出 ──
  const PAINT = new Map();
  const paint = (el, frames) => {
    if (!PAINT.has(el)) PAINT.set(el, []);
    const a = PAINT.get(el); a.push(...frames);
    a.sort((x, y) => x.t - y.t);          // 同一元素上的色帧按时刻排好，谁在讲谁就是当前色
  };
  F((t) => {
    for (const [el, fr] of PAINT) {
      let c = fr[0];
      for (const f of fr) if (t >= f.t) c = f;
      el.style.backgroundColor = c.fill;
      if (c.stroke) el.style.borderColor = c.stroke;
      if (c.color) el.style.color = c.color;
    }
  });

  // ── 三色标记状态卡（顶栏 + 轻层次体色区分白/灰/黑，清晰可读且状态切换能量充足） ──
  const TRI_ST = {
    obj:   { bd: NAVY, bw: '2px',   bg: PAGE,      hbg: SHEET,     hbd: '#E2E4EE', ti: NAVY, bdg: '',   bbg: PAGE, bfg: DIM,  bbd: ORBIT },
    white: { bd: RULE, bw: '2px',   bg: PAGE,      hbg: PAGE,      hbd: RULE,      ti: NAVY, bdg: '白', bbg: PAGE, bfg: DIM,  bbd: ORBIT },
    gray:  { bd: NAVY, bw: '2.5px', bg: '#E2E5FF', hbg: '#B6BCFF', hbd: NAVY,      ti: NAVY, bdg: '灰', bbg: PAGE, bfg: NAVY, bbd: NAVY  },
    black: { bd: NAVY, bw: '3px',   bg: '#C2C7FF', hbg: NAVY,      hbd: NAVY,      ti: PAGE, bdg: '黑', bbg: HL,   bfg: NAVY, bbd: HL    },
  };
  const TRIS = new Map();
  const triPaint = (el, frames) => {
    if (!TRIS.has(el)) TRIS.set(el, []);
    const a = TRIS.get(el); a.push(...frames);
    a.sort((x, y) => x.t - y.t);
  };
  F((t) => {
    for (const [el, fr] of TRIS) {
      let st = fr[0].st;
      for (const f of fr) if (t >= f.t) st = f.st;
      if (el._triSt === st) continue;
      el._triSt = st;
      const c = TRI_ST[st] || TRI_ST.obj;
      el.style.borderColor = c.bd;
      el.style.borderWidth = c.bw;
      el.style.backgroundColor = c.bg;
      el._hd.style.backgroundColor = c.hbg;
      el._hd.style.borderBottomColor = c.hbd;
      el._ti.style.color = c.ti;
      if (c.bdg) {
        el._bdg.textContent = c.bdg;
        el._bdg.style.opacity = '1';
        el._bdg.style.backgroundColor = c.bbg;
        el._bdg.style.color = c.bfg;
        el._bdg.style.borderColor = c.bbd;
      } else {
        el._bdg.style.opacity = '0';
      }
    }
  });
  const triCard = (parent, x, y, w, ht, title, o = {}) => {
    const e = h('div', 'abs gc-card', parent); px(e, x, y, w, ht);
    const hd = h('div', 'gc-hd' + (o.sm ? ' gc-hd-sm' : ''), e);
    const ti = h('span', 'gc-ti', hd, esc(title));
    const bdg = h('span', 'gc-bdg', hd, '');
    e._hd = hd; e._ti = ti; e._bdg = bdg;
    return e;
  };

  // ── 小工具 ──
  const card = (parent, x, y, w, ht, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, ht);
    e.style.border = '2px solid ' + (o.border || NAVY); e.style.background = o.bg || PAGE; e.style.color = NAVY;
    return e;
  };
  // 文字：包在定位的 span 里，之后可以垫高亮条
  const name = (parent, x, y, s, o = {}) => {
    const e = txt(parent, x, y, '', '');
    e.style.font = (o.weight || 500) + ' ' + (o.size || 30) + 'px/1.25 ' + (o.mono ? '"Mono","Sans SC"' : '"Inter","Sans SC"');
    if (o.color) e.style.color = o.color;
    const sp = h('span', '', e, s); sp.style.position = 'relative';
    return e;
  };
  // 边：连同箭头尖一起随描线淡入，否则箭头会先于线露出来
  const edge = (d, t, o = {}) => { const p = path(ov, d, o.color || 'navy', { w: o.w || 3, arrow: o.arrow !== false }); draw(p, t, o.d || 0.7); op([p], t, Infinity, 1, o.d || 0.7); return p; };
  const src = (x, y, w, lines, kind) => {
    // 28px 宽幅 1220px 源码板，完整容纳 62 字符 C 源码行并自然启用 style.css 淡紫选区 + 10px 深蓝左轨
    const cb = code(world, { x, y, w, lines, kind, size: 28, ln: false });
    cb.el.style.tabSize = '4';
    return cb;
  };
  // 指认：正在讲的那一处，深蓝条亮起再退回。
  // 深蓝底与白字必须同帧切换：条一旦半透明，深蓝字压深蓝底谁也读不出，浅紫底上的白字也读不出。
  // 所以条不再淡入淡出，而是整块出现、整块消失，.hlon（白字）与它同一帧换。
  // 条与 .hlon 都由 t 直接算出（不靠补间的起始态），所以倒着跳播与顺着播的画面一致。
  /* 高亮窗的规矩：一段至少亮 0.45 秒；同一元素的下一段，要么接着上一段，要么隔 0.6 秒以上。
     挨得太近，条会灭一下又亮起来；亮得太短，条只亮一两帧 —— 两样都看着像闪。 */
  const fixBars = (ws) => {
    const v = ws.filter((w) => w.t1 > w.t0).sort((a, b) => a.t0 - b.t0);
    const o = [];
    for (const w of v) {
      const p = o[o.length - 1];
      if (p && w.t0 - p.t1 < 0.6) { if (w.t1 > p.t1) p.t1 = w.t1; }
      else o.push({ t0: w.t0, t1: w.t1 });
    }
    for (const p of o) if (p.t1 - p.t0 < 0.45) p.t1 = p.t0 + 0.45;
    ws.length = 0;
    for (const p of o) ws.push(p);
    return ws;
  };
  const foc = (el, t, dur = 1.6) => {
    if (!el) return el;
    const t0 = Math.max(t, el._ready || 0), t1 = t + dur;   // 代码行要等整块显出来再压条
    if (!el._bar) {
      el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild);
    }
    if (!el._bars) {
      el._bars = [];
      F((tt) => {
        let v = 0, a = 0, c = 0;
        for (const w of el._bars) if (tt >= w.t0 && tt < w.t1) { v = 1; a = w.t0; c = w.t1; break; }
        // 元素自己还在淡入淡出或被压淡时，深蓝条也半透明，白字压不住它：这时先不点亮（条必须实心）
        const on = v === 1 && opOf(el, tt) >= BARGATE;
        el._bar.style.opacity = on ? '1' : '0';
        if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
        if (on) softenCode(el._bar, tt, a, c);
      });
    }
    el._bars.push({ t0, t1 });
    fixBars(el._bars);
    return el;
  };
  // 一组对象同时「正在讲」
  const lit = (els, t0, t1) => { for (const e of [].concat(els)) foc(e, t0, t1 - t0); };
  // 指认一个色块：只画一圈描边，不盖住它本身的颜色
  const markBox = (x, y, w, ht, t, dur = 1.6) => {
    const r = svg('rect', { x: x - 6, y: y - 6, width: w + 12, height: ht + 12, fill: 'none', stroke: NAVY, 'stroke-width': 4, opacity: 0 }, ovF);
    tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: true }, t);
    tl.to(r, { opacity: 0, duration: 0.3, ease: 'power1.in' }, t + dur);
    return r;
  };
  // 深色卡片上垫淡紫底会压不住白字，改画一圈淡紫描边
  const ring = (x, y, w, ht, t, dur = 1.6) => {
    const r = svg('rect', { x: x - 7, y: y - 7, width: w + 14, height: ht + 14, fill: 'none', stroke: HL, 'stroke-width': 4, opacity: 0 }, ovF);
    tl.fromTo(r, { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: true }, t);
    tl.to(r, { opacity: 0, duration: 0.3, ease: 'power1.in' }, t + dur);
    return r;
  };
  const G = (n) => T('g' + n);
  // 注册表、黑色标记、原子阶段收束、换白与分代。
  sfx('pop', G(13), { g: 0.26, p: -0.32 });
  sfx('tick', G(24), { g: 0.27, p: 0.36 });
  sfx('blip', G(52), { g: 0.24, p: 0.34 });
  sfx('tick', G(59), { g: 0.28, p: 0.36 });

  // ── 三种标记色与两种白（用于图例、对象链表圆点、圆盘与小方格） ──
  const WHITE = { fill: '#FFFFFF', stroke: RULE, color: NAVY };
  const CHAIN_W = { fill: '#FFFFFF', stroke: NAVY, color: NAVY };
  const OBJ = { fill: '#FFFFFF', stroke: NAVY, color: NAVY };
  const GRAY = { fill: HL, stroke: NAVY, color: NAVY };
  const BLACK = { fill: NAVY, stroke: NAVY, color: PAGE };

  // ── 主画面：对象图（白底建筑三色顶栏卡，彻底杜绝 gtab 隐没进 registry） ──
  const thread = triCard(world, 600, 185, 220, 210, '主线程');
  const stack = [0, 1, 2].map(i => card(thread, 24, 58 + i * 48, 168, 40, { border: RULE }));
  const registry = triCard(world, 600, 430, 220, 180, '注册表');
  const gtab = triCard(world, 622, 484, 176, 110, '全局表', { sm: true });
  const watch = triCard(world, 870, 185, 280, 210, 'watch');
  const cycleC = cell(watch, { x: 16, y: 80, w: 124, h: 46, text: 'cycle' });
  const valC = cell(watch, { x: 154, y: 80, w: 60, h: 46, text: 'a' });
  const mathT = triCard(world, 870, 430, 280, 180, '表 math');
  const tblA = triCard(world, 1210, 430, 280, 180, '表 a');
  /* 用斜二测 3D 内存块替代 11 个空小方格 */
  const arrSlab = slab3d(tblA, { x: 18, y: 68, w: 232, h: 86, d: 10, theme: 'lav', text: '100,000 个整数', size: 28, color: NAVY });
  const tblB = triCard(world, 1530, 430, 180, 160, '表 b');
  const chainLbl = name(world, 570, 626, '对象链表', { size: 28, color: DIM });
  const chain = [0, 1, 2, 3, 4].map(i => {
    const e = card(world, 700 + i * 78, 620, 30, 30, { border: NAVY }); e.style.borderRadius = '50%'; return e;
  });
  edge('M684,640 L698,636', G(28) + 0.2, { w: 2, arrow: false });

  // ── ① 互相对着的两张表（g1–g4）──
  const t1 = G(1), t2 = G(2), t3 = G(3), t4 = G(4), t5 = G(5);
  op([watch, cycleC, valC, tblB, ...chain], c0, Infinity, 1, 0.4);
  op([tblA], t1, Infinity, 1, 0.4);
  op([arrSlab.el], t1 + 0.8, Infinity, 1, 0.4);
  // 右上：内存条（函数返回后多出约 1152 KB，一次完整回收后归零）
  const memLbl = name(world, 1240, 250, '内存', { size: 28, color: DIM });
  const memVal = name(world, 1340, 246, '', { size: 32, mono: true, color: NAVY });
  const memBar = card(world, 1240, 290, 500, 44, { border: RULE });
  const memFill = card(memBar, 0, 0, 0, 44, { border: NAVY, bg: NAVY });
  op([memLbl, memVal, memBar], t1 + 0.2, t9() + 1.7, 1, 0.4);
  const MEMKB = 1152, MEMMAX = 1200;
  F((t) => {
    let kb = 0;
    if (t >= t2 + 0.2) kb = t < t3 + 0.4 ? MEMKB * Math.min(1, (t - t2 - 0.2) / 0.8) : MEMKB * Math.max(0, 1 - (t - t3 - 0.4) / 0.8);
    memFill.style.width = (kb / MEMMAX * 500).toFixed(1) + 'px';
  });
  keyed(memVal).at(t2 + 0.6, { html: MEMKB + ' KB' }).at(t3 + 0.9, { html: '0 KB' });
  // 左栏：终端（真实回显）
  const tm = term(world, { x: 120, y: 210, w: 456, size: 30 });
  tm.cmd('lua c15_gc.lua', t1 + 0.3, { cps: 22, cursorUntil: t2, sfxGain: 0.45 });
  const out1 = tm.out(OUT[0].replace(/\t/g, '    '), t2 + 0.5);
  const out2 = tm.out(OUT[1].replace(/\t/g, '    '), t3 + 0.5);
  out2.style.whiteSpace = 'pre-wrap';
  op(tm.el, t1 + 0.2, t5, 1, 0.4);
  sfx('blip', t2 + 0.5, { g: 0.35 }); sfx('blip', t3 + 0.5, { g: 0.35 });
  // 两条互相引用的边 + 完整包住 tblA 与 tblB 的循环虚线椭圆
  const eAB = edge('M1490,520 L1530,520', t1 + 1.6);
  const eBA = edge('M1620,430 L1620,410 L1450,410 L1450,430', t1 + 2.1);
  sfx('drive', t1 + 1.6, { g: 0.3 });
  const cyc = svg('ellipse', { cx: 1460, cy: 516, rx: 275, ry: 135, fill: 'none', stroke: ORBIT, 'stroke-width': 3, 'stroke-dasharray': '9 8' }, ov);
  draw(cyc, t1 + 2.4, 0.8); op([cyc], t1 + 2.4, Infinity, 1, 0.1);
  foc(out2, t4, 1.8);

  // ── 源码板（下方常驻，w=1220 适配 28px 62 字符 C 源码行，与左栏 gloss 保持 36px 净空） ──
  const srcBox = card(world, 576, 668, 1224, 282, { border: RULE, bg: '#F6F7FC' });
  const fileLbl = name(world, 596, 672, 'c15_gc.lua', { size: 28, mono: true, color: DIM });
  op([srcBox, fileLbl], c0, Infinity, 1, 0.4);
  let srcRows = [], prevBlock = null;
  const setSrc = (t, file, lines, kind, label, reveal) => {
    if (prevBlock) dimTo(prevBlock, t, Infinity, 0, 0.35);
    const cb = src(580, 716, 1220, lines, kind || 'c');
    op(cb.el, t + 0.3, Infinity, 1, 0.35);
    prevBlock = cb.el;
    srcRows = cb.rows;
    if (reveal) cb.rows.forEach((r, i) => { if (reveal[i] != null) op(r, reveal[i], Infinity, 1, 0.3); });
    cb.rows.forEach((r, i) => { r._ready = reveal && reveal[i] != null ? Math.max(t + 0.56, reveal[i] + 0.2) : t + 0.56; });
    const nos = lines.map((l) => l[0]).filter((n) => n != null);
    const tag = nos.length ? ' ' + nos[0] + (nos.length > 1 ? '–' + nos[nos.length - 1] : '') : '';
    keyed(fileLbl).at(t, { html: label || file + tag });
    hudFile(t, file);
    return cb.rows;
  };
  // g1：函数造两张互相引用的表，其中一张装着十万个整数
  const rowsA = setSrc(t1, 'c15_gc.lua', [
    [null, 'local function make_cycle()'],
    [null, '  local a, b = {}, {}'],
    [null, '  a.other, b.other = b, a'],
    [null, '  for i = 1, 100000 do a[i] = i end'],
  ], 'lua', null, [t1, t1 + 0.9, t1 + 1.8, t1 + 2.7]);
  foc(rowsA[0], t1 + 0.2, 0.8);
  foc(rowsA[1], t1 + 1.1, 0.8);
  foc(rowsA[2], t1 + 2.0, 0.9);
  foc(rowsA[3], t1 + 3.0, t2 - t1 - 3.0);
  // g2–g4：测内存、做一次完整回收、结果
  const rowsB = setSrc(t2, 'c15_gc.lua', [
    [null, 'local base = kb()'],
    [null, 'print("cycle made", kb() - base, watch.cycle ~= nil)'],
    [null, 'collectgarbage("collect")'],
    [null, 'print("after collect", kb() - base, watch.cycle == nil)'],
  ], 'lua');
  foc(rowsB[1], t2 + 0.2, 1.7);
  foc(rowsB[2], t3, 1.7);
  foc(rowsB[3], t4, 2.2);
  foc(tblA, t2 + 1.5, 1.8);
  foc(tblB, t4 + 1.0, 1.6);
  // g5–g9：分配到一定程度就顺手叫一次回收器
  const rowsC = setSrc(t5 + 0.3, 'lgc.h', [
    [233, '#define luaC_condGC(L,pre,pos) \\'],
    [234, '  { if (G(L)->GCdebt <= 0) { pre; luaC_step(L); pos;}; \\'],
    [235, '    condchangemem(L,pre,pos,0); }'],
  ], 'c');
  foc(memBar, t5, 1.5);
  foc(rowsC[1], t6(), 1.9);
  foc(rowsC[1], t7(), 1.7);
  foc(rowsC[0], t8(), 1.6);
  foc(memBar, t9(), 1.6);
  function t6() { return G(6); } function t7() { return G(7); } function t8() { return G(8); } function t9() { return G(9); }

  // ── ② Lua 不亲手释放内存（g5–g9）──
  const deadG = gloss(world, { x: 120, y: 620, w: 420, term: '死去', text: '回收器确认程序不会再访问的对象' });
  op(deadG, G(8) + 0.2, G(10) - 0.6, 1, 0.35);
  sfx('tick', G(8) + 0.2, { g: 0.3 });
  foc(tblA, G(7), 1.4); foc(tblB, G(7) + 1.6, 1.4);

  // ── ③ 根：主线程与注册表（g10–g14）──
  const t10 = G(10), t11 = G(11), t13 = G(13), t14 = G(14), t15 = G(15), t16 = G(16), t17 = G(17);
  const rootG = gloss(world, { x: 120, y: 620, w: 420, term: '根', text: '回收器判断「还活着」的起点：只有从它们出发能走到的对象才留着' });
  op(rootG, t10 + 0.15, t14 + 0.3, 1, 0.35);
  op([thread, registry, gtab], t10, Infinity, 1, 0.4);
  op(stack, t11 + 0.2, Infinity, 1, 0.4);
  op(mathT, t13, Infinity, 1, 0.4);
  edge('M820,290 L870,290', t11 + 0.7);
  edge('M792,528 L845,528 L870,528', t13 + 0.4);
  const rowsD = setSrc(t10 + 0.3, 'lgc.c', [
    [440, 'static void restartcollection (global_State *g) {'],
    [441, '  cleargraylists(g);'],
    [443, '  markobject(g, mainthread(g));'],
    [444, '  markvalue(g, &g->l_registry);'],
  ], 'c');
  sfx('blip', t10, { g: 0.35 });
  foc(rowsD[2], t10 + 0.6, 1.8);
  foc(rowsD[3], t10 + 2.5, 1.7);
  foc(rowsD[0], t11, 1.3);
  foc(rowsD[2], t12(), 1.7);
  foc(rowsD[3], t13, 1.8);
  foc(rowsD[2], t14, 1.8);
  foc(rowsD[3], t15, 1.6);
  foc(rowsD[2], t16, 1.8);
  foc(rowsD[3], t16 + 1.9, 1.5);
  foc(rowsD[0], t17, 1.6);
  function t12() { return G(12); }
  foc(watch, t14, 1.6);
  foc(gtab, t14, 2.2);
  foc(mathT, t14, 2.8);
  foc(thread, t10 + 1.5, 1.5); foc(registry, t10 + 2.9, 1.5);
  foc(thread, t11 + 1.4, 1.6);
  lit(stack, t12(), t12() + 1.7);
  foc(mathT, t13 + 2.8, 1.6);
  foc(registry, t13 + 0.9, 1.8);
  foc(gtab, t13 + 1.2, 1.6);

  // ── ④ 走不到的就是垃圾（g15–g17）──
  foc(tblA, t15, t17 + 0.4 - t15);
  foc(tblB, t15, t17 + 0.4 - t15);
  dimTo([thread, registry, gtab, mathT, watch], t16, G(18), DIMT);   // 退到 DIMT：再淡字就读不出来了
  sfx('thud', t17, { g: 0.35 });
  foc(tblA, t17 + 0.8, 1.4);
  foc(tblB, t17 + 1.0, 1.4);

  // ── ⑤ 弱表 watch（g18–g20）──
  const t18 = G(18), t19 = G(19), t20 = G(20), t21 = G(21);
  // watch 里的两个值格不再退淡：它们压在会涂成深蓝的 watch 框上，一退就压不住字了
  // 先看元表声明，再把视线带到 watch 本身。
  foc(watch, t18 + 1.68, t21 - t18 - 1.68);
  /* 标签放进 watch 框里（坐标相对框内）：框被高亮时它跟着反白，不会灰字压深蓝 */
  /* 标签离右边框 20px、离值格 22px、离框底 23px：原先贴着右边框（4px）又顶着「a」格的角 */
  const weakLbl = name(watch, 176, 152, '弱引用', { size: 28, color: DIM });
  op(weakLbl, t19 + 0.1, t21, 1, 0.3);
  const eWA = edge('M1150,370 L1180,370 L1180,450 L1210,450', t19);   // watch 的弱引用指向表 a
  const rowsE = setSrc(t18, 'c15_gc.lua', [
    [null, 'local watch = setmetatable({}, {__mode = "v"})'],
    [null, '  watch.cycle = a'],
    [null, 'print("cycle made", kb() - base, watch.cycle ~= nil)'],
  ], 'lua');
  foc(rowsE[0], t18, 1.7);
  foc(rowsE[1], t19, 1.8);
  foc(rowsE[2], t19 + 1.9, 1.1);
  const rowsF = setSrc(t20 + 0.3, 'lgc.c', [
    [1564, 'clearbyvalues(g, g->weak, NULL);'],
    [1565, 'clearbyvalues(g, g->allweak, NULL);'],
    [1569, "propagateall(g);  /* remark, to propagate 'resurrection' */"],
  ], 'c');
  foc(rowsF[2], t20, 1.6);
  foc(rowsF[1], t20 + 1.4, 1.0);
  const weakG = gloss(world, { x: 120, y: 620, w: 420, term: '弱表', text: '元表里写着 __mode 的表；它里面的引用挡不住回收' });
  op(weakG, t19 + 0.15, t21 - 0.4, 1, 0.35);
  keyed(valC.firstChild).at(t20 + 0.4, { html: '' });     // 回收之后，watch 里那一项空了
  sfx('blip', t20 + 0.4, { g: 0.35 });
  foc(cycleC, t18 + 1.6, 1.5);
  foc(cycleC, t19 + 1.3, 1.5);

  // ── ⑥ 三色标记（g21–g29）──
  const t25 = G(25), t26 = G(26), t27 = G(27), t28 = G(28), t29 = G(29);
  const legend = card(world, 1560, 200, 210, 170, { border: RULE });
  const sw = ['白', '灰', '黑'].map((s, i) => {
    const e = card(legend, 26, 16 + i * 50, 40, 40, { border: NAVY });
    const l = name(legend, 84, 24 + i * 50, s, { size: 30 });
    return { e, l };
  });
  op([legend, ...sw.map((x) => x.e), ...sw.map((x) => x.l)], t21, t28 + 0.2, 1, 0.4);
  paint(sw[0].e, [{ t: 0, ...WHITE }]); paint(sw[1].e, [{ t: 0, ...GRAY }]); paint(sw[2].e, [{ t: 0, ...BLACK }]);
  markBox(1560, 200, 210, 170, t21 + 0.3, 1.4);
  const triG = gloss(world, { x: 120, y: 620, w: 420, term: '三色标记', text: '用白、灰、黑三色记录每个对象被访问到哪一步' });
  op(triG, t21 + 0.15, t25 + 0.3, 1, 0.35);
  dimTo([arrSlab.el], t21, Infinity, DIMT);
  op(chainLbl, t28 + 0.2, Infinity, 1, 0.3);
  /* 唯一一套无冲突三色日程（顶部状态带 + 角标表达白/灰/黑，g30 回收完成后恢复清爽 obj 态，不再全屏深蓝 173 秒） */
  const t30Reset = G(30);
  triPaint(watch,    [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23(), st: 'gray' }, { t: t24(), st: 'black' }, { t: t25, st: 'white' }, { t: t25 + 0.3, st: 'gray' }, { t: t25 + 2.2, st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(mathT,    [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23(), st: 'gray' }, { t: t24(), st: 'black' }, { t: t25, st: 'white' }, { t: t25 + 0.3, st: 'gray' }, { t: t26 + 0.3, st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(thread,   [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23() + 1.7, st: 'gray' }, { t: t24() + 1.0, st: 'black' }, { t: t25, st: 'white' }, { t: t25 + 0.3, st: 'gray' }, { t: t25 + 1.6, st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(registry, [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23() + 1.7, st: 'gray' }, { t: t24() + 1.0, st: 'black' }, { t: t25, st: 'white' }, { t: t25 + 0.3, st: 'gray' }, { t: t25 + 4.0, st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(gtab,     [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23() + 1.7, st: 'gray' }, { t: t24() + 1.0, st: 'black' }, { t: t25, st: 'white' }, { t: t25 + 0.3, st: 'gray' }, { t: t25 + 3.2, st: 'black' }, { t: t30Reset, st: 'obj' }]);
  /* 走不到的两张表 tblA / tblB 全程保持 WHITE（绝不在清扫前误涂成 BLACK！） */
  triPaint(tblA, [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }]);
  triPaint(tblB, [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }]);
  for (const c of chain) paint(c, [{ t: 0, ...CHAIN_W }]);
  paint(chain[2], [{ t: 0, ...CHAIN_W }, { t: t25 + 1.2, ...GRAY }, { t: t25 + 2.0, ...BLACK }]);
  paint(chain[3], [{ t: 0, ...CHAIN_W }, { t: t25 + 3.2, ...GRAY }, { t: t25 + 4.0, ...BLACK }]);
  paint(chain[4], [{ t: 0, ...CHAIN_W }, { t: t26 + 0.3, ...GRAY }, { t: t26 + 0.9, ...BLACK }]);
  const rowsG = setSrc(t21 + 0.3, 'lgc.c', [
    [727, 'static l_mem propagatemark (global_State *g) {'],
    [728, '  GCObject *o = g->gray;'],
    [729, '  nw2black(o);'],
    [730, "  g->gray = *getgclist(o);  /* remove from 'gray' list */"],
  ], 'c');
  foc(rowsG[0], t21 + 0.4, 0.6);
  foc(rowsG[1], t22() + 0.2, 0.7);
  foc(rowsG[2], t23() + 0.3, 1.3);
  foc(rowsG[3], t23() + 1.7, 1.0);
  foc(rowsG[0], t24(), 0.9);
  foc(rowsG[1], t24() + 1.0, 0.9);
  foc(rowsG[2], t24() + 2.0, 1.0);
  foc(rowsG[1], t25 + 0.4, 1.2);
  foc(rowsG[2], t25 + 1.7, 1.2);
  foc(rowsG[3], t25 + 3.0, 1.3);
  foc(rowsG[0], t26, 1.2);
  foc(rowsG[1], t26 + 1.3, 1.3);
  foc(rowsG[2], t27, 1.2);
  foc(rowsG[3], t27 + 1.3, 1.4);
  foc(rowsG[0], t28, 1.4);
  foc(rowsG[1], t28 + 1.5, 1.4);
  foc(rowsG[2], t28 + 3.0, 1.1);
  sfx('tick', t21, { g: 0.35 });
  markBox(1588, 218, 40, 40, G(22));
  markBox(1588, 268, 40, 40, G(23));
  markBox(1588, 318, 40, 40, G(24));
  markBox(870, 185, 280, 210, G(24) + 3.2, 1.4);
  markBox(600, 185, 220, 210, t25 + 2.0, 1.4);
  markBox(870, 430, 280, 180, t26 + 1.4, 1.4);
  foc(chain[4], t27 + 0.3, 1.4);
  // 走不到的：还是白的
  const junk = name(world, 1210, 630, '', { size: 30, color: NAVY });
  op(junk, t28 + 0.2, t29 + 0.6, 1, 0.3);
  keyed(junk).at(t28 + 0.2, { html: '走不到的两张表' });
  // 清扫：沿对象链表释放白色对象（精确对齐 chain[0..4] 圆心 x: 717..1029, cy: 637）
  const sweep = svg('circle', { cx: 717, cy: 637, r: 10, fill: NAVY }, ov);
  const SW0 = t28 + 1.4, SW1 = t29 + 2.2;
  F((t) => {
    const k = t < SW0 ? 0 : t > SW1 ? 1 : (t - SW0) / (SW1 - SW0);
    sweep.setAttribute('cx', (717 + k * 312).toFixed(1));
    sweep.setAttribute('opacity', t >= SW0 && t <= SW1 + 0.4 ? '1' : '0');
  });
  sfx('drive', SW0, { g: 0.3 });
  const chainG = gloss(world, { x: 120, y: 620, w: 420, term: '对象链表', text: '回收器把所有可回收对象挂成的一条链表' });
  op(chainG, t29 + 0.15, G(31) + 0.3, 1, 0.35);
  const rowsH = setSrc(t29 + 0.3, 'lgc.c', [
    [899, "    if (isdeadm(ow, marked)) {  /* is 'curr' dead? */"],
    [900, "      *p = curr->next;  /* remove 'curr' from list */"],
    [901, "      freeobj(L, curr);  /* erase 'curr' */"],
    [903, "    else {  /* change mark to 'white' and age to 'new' */"],
  ], 'c');
  foc(rowsH[0], t29 + 0.4, 0.8);
  foc(rowsH[1], t29 + 1.3, 0.8);
  foc(rowsH[2], t29 + 2.2, 0.7);
  foc(rowsH[3], t29 + 3.0, 0.6);
  // 走到这一步：两张死去的白表被指认并直接释放（全程保持白色，绝不误涂黑）
  markBox(1210, 430, 280, 180, t29 + 0.25, 0.65);
  markBox(1530, 430, 180, 160, t29 + 0.25, 0.65);
  dimTo([tblA, tblB, arrSlab.el], t29 + 0.9, Infinity, 0, 0.4);
  dimTo([eAB, eBA, cyc, eWA], t29 + 0.9, Infinity, 0, 0.4);
  dimTo([chain[0], chain[1]], t29 + 0.9, Infinity, 0, 0.4);
  sfx('thud', t29 + 0.9, { g: 0.45 });

  // ── ⑦ 设了 __gc 的对象是个例外（g30–g33）──
  const t30 = G(30), t32 = G(32), t34 = G(34);
  const gcObj = card(world, 1240, 204, 200, 104);
  name(gcObj, 18, 10, '设了 __gc');
  const gcTag = name(world, 1240, 322, '先调用 __gc', { size: 28, color: DIM });
  const aliveTag = name(world, 1240, 368, '暂时复活', { size: 28, color: DIM });
  op([gcObj, gcTag], t30 + 0.2, t34, 1, 0.4);
  op(aliveTag, t32 + 0.2, t34, 1, 0.3);
  sfx('blip', t30 + 0.2, { g: 0.3 }); sfx('chime', t32 + 0.2, { g: 0.3 });
  const rowsI = setSrc(t30 + 0.3, 'lgc.c', [
    [1669, 'case GCScallfin: {  /* call finalizers */'],
    [1670, 'if (g->tobefnz && !g->gcemergency && luaD_checkminstack(L)) {'],
    [1672, 'GCTM(L);  /* call one finalizer */'],
  ], 'c');
  foc(rowsI[0], t30 + 0.5, 2.0);
  foc(rowsI[1], t31(), 2.1);
  foc(rowsI[2], t32 + 0.2, 1.6);
  foc(rowsI[1], t32 + 1.6, 1.0);
  foc(rowsI[0], t33() + 0.2, 1.4);
  foc(gcObj, G(31), 1.6);
  foc(gcTag, t32 + 0.8, 1.2);
  foc(aliveTag, G(33), 1.6);
  function t31() { return G(31); } function t33() { return G(33); }

  // ── ⑧ 增量模式（g34–g39）──
  const t35 = G(35), t36 = G(36), t37 = G(37), t38 = G(38), t39 = G(39), t40 = G(40);
  const rowsJ = setSrc(t34 + 0.3, 'lgc.c', [
    [1617, 'static l_mem singlestep (lua_State *L, int fast) {'],
    [1622, 'switch (g->gcstate) {'],
    [1635, 'stepresult = propagatemark(g);  /* traverse one gray object */'],
  ], 'c');
  const rowsK = setSrc(t36 + 0.3, 'lstate.c', [
    [363, 'setnilvalue(&g->l_registry);'],
    [365, 'g->gcstate = GCSpause;'],
    [366, 'g->gckind = KGC_INC;'],
  ], 'c');
  const incG = gloss(world, { x: 120, y: 620, w: 420, term: '增量', text: '把一轮回收切成小步，与程序的执行交替进行' });
  op(incG, t37 + 0.15, t40 - 0.4, 1, 0.35);
  const mode = slab3d(world, { x: 1236, y: 272, w: 444, h: 94, d: 14, theme: 'navy', size: 34, text: 'KGC_INC　增量' });
  show(mode.el, t36 + 1.48, { y: 35, d: 0.67 });
  fadeOut(mode.el, t38 - 0.55, { d: 0.45 });
  // 交替：程序跑一段，回收器走一小步
  // 每次分配之后追加一小段回收工作。两个轨道上下对齐，已完成的步骤留在时间轴上。
  const timeline = h('div', 'abs', world); px(timeline, 1200, 217, 590, 305);
  const phases = ['程序分配', '回收一步'];
  phases.forEach((label, i) => name(timeline, 0, 19 + i * 112, label, { size: 30, color: NAVY }));
  fadeIn(timeline, t38, { d: 0.42 });
  [t38 + 0.44, t38 + 1.94, t39 + 0.12, t39 + 1.28, t39 + 2.50, t39 + 3.77].forEach((at, i) => {
    const row = i % 2, x = 154 + Math.floor(i / 2) * 143;
    const unit = slab3d(timeline, { x, y: 112 * row, w: 119, h: 78, d: 10,
      theme: row ? 'ink' : 'navy', text: row ? 'GC' : 'Lua', size: 32 });
    show(unit.el, at, { y: row ? -25 : 25, d: 0.65 });
  });
  fadeOut(timeline, t40 - 0.46, { d: 0.42 });
  const rowsL = setSrc(t38 + 0.3, 'lgc.h', [
    [233, '#define luaC_condGC(L,pre,pos) \\'],
    [234, '  { if (G(L)->GCdebt <= 0) { pre; luaC_step(L); pos;}; \\'],
    [235, '    condchangemem(L,pre,pos,0); }'],
  ], 'c');
  foc(rowsJ[0], t34 + 0.5, 1.5);
  foc(rowsJ[1], t34 + 2.1, 1.3);
  foc(rowsJ[2], t35 + 0.2, 2.2);
  foc(rowsJ[0], t35 + 1.1, 1.0);
  foc(rowsK[2], t36 + 0.5, 1.5);
  foc(rowsK[2], t37, 1.3);
  foc(rowsL[1], t38 + 0.5, 1.4);
  foc(rowsL[1], t39 + 0.2, 1.6);
  foc(rowsL[2], t39 + 1.9, 1.1);
  sfx('blip', t36, { g: 0.3 });

  // ── ⑨ 交替的问题与写屏障（g40–g48）──
  const t41 = G(41), t42 = G(42), t43 = G(43), t44 = G(44), t45 = G(45), t46 = G(46), t47 = G(47), t48 = G(48);
  const objA = triCard(world, 1240, 240, 170, 110, '表 A');
  const objB = triCard(world, 1500, 240, 170, 110, '表 B');
  const abLbl = name(world, 1240, 200, 'A.x = B', { size: 30, mono: true, color: INK });
  op([objA, objB], t40 + 0.3, t48, 1, 0.4);
  op(abLbl, t42 - 0.1, t48, 1, 0.4);
  triPaint(objA, [{ t: 0, st: 'gray' }, { t: t41 + 1.52, st: 'black' }, { t: t47, st: 'gray' }]);
  const checked = slab3d(world, { x: 1226, y: 408, w: 210, h: 73, d: 10, theme: 'navy', size: 30, text: 'A 已检查' });
  const missed = slab3d(world, { x: 1472, y: 408, w: 238, h: 73, d: 10, theme: 'ink', size: 30, text: 'B 仍为白色' });
  show(checked.el, t41 + 1.62, { y: -26, d: 0.65 });
  show(missed.el, t43 + 2.03, { y: -26, d: 0.65 });
  fadeOut(checked.el, t45 - 0.62);
  fadeOut(missed.el, t44 + 0.32);
  triPaint(objB, [{ t: 0, st: 'white' }]);
  const eA2B = edge('M1410,295 L1500,295', t42);
  sfx('blip', t40 + 0.3, { g: 0.3 });
  // g40–g44：问题出在交替上（程序还在写，回收器已经往前走了）
  foc(rowsL[1], t40, 1.6);
  foc(rowsL[2], t41, 1.8);
  foc(rowsL[1], t42, 1.8);
  foc(rowsL[2], t43, 1.8);
  foc(rowsL[1], t44, 1.7);
  foc(rowsL[0], t44 + 2.4, 1.1);
  foc(abLbl, t43, t44 + 0.3 - t43);
  markBox(1500, 240, 170, 110, t43, 1.8);
  markBox(1240, 240, 170, 110, t43 + 2.34, t44 - t43 - 2.34);
  // 白色对象被当成垃圾释放：整张卡退场，原地留一个叉号（箭头还指着这里：A.x 仍指向已被释放的 B）
  dimTo([objB], t44 + 0.1, t46 - 0.2, 0, 0.35);
  sfx('thud', t44 + 0.1, { g: 0.4 });
  const xMark = svg('path', { d: 'M1512,252 L1658,338 M1658,252 L1512,338', fill: 'none', stroke: NAVY, 'stroke-width': 4, opacity: 0 }, ov);
  tl.fromTo(xMark, { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: true }, t44 + 0.5);
  // 讲到写屏障（g46「黑色对象一旦指向白色对象」）：叉号退场，B 回到画面里
  tl.to(xMark, { opacity: 0, duration: 0.3, ease: 'power1.in' }, t46 - 0.6);
  const barG = gloss(world, { x: 120, y: 620, w: 420, term: '写屏障', text: '往对象里写入引用时当场做的事：黑色对象一旦指向白色对象，就在这里补救' });
  op(barG, t45 + 0.15, G(49) - 0.4, 1, 0.35);
  const rowsM = setSrc(t45 + 0.3, 'lgc.c', [
    [268, 'void luaC_barrierback_ (lua_State *L, GCObject *o) {'],
    [273, 'if (getage(o) == G_TOUCHED2)  /* already in gray list? */'],
    [275, "else  /* link it in 'grayagain' and paint it gray */"],
  ], 'c');
  foc(rowsM[0], t45 + 0.5, 2.1);
  foc(rowsM[1], t46, 1.6);
  foc(rowsM[2], t46 + 1.7, 1.4);
  foc(rowsM[0], t47 + 0.3, 3.0);
  foc(rowsM[1], t47 + 1.5, 1.4);
  foc(rowsM[2], t48 + 0.3, 1.2);
  foc(rowsM[1], t48 + 1.3, 1.3);
  foc(rowsM[0], t48 + 2.7, 1.2);
  foc(rowsM[1], t48 + 3.9, 0.8);
  markBox(1240, 240, 170, 110, t47, t48 - t47);
  sfx('blip', t47, { g: 0.35 });
  dimTo([objA, abLbl], t48, Infinity, 0, 0.4);
  const clObj = disc(world, { x: 1270, y: 250, d: 96, text: '闭包' });
  const uvObj = disc(world, { x: 1490, y: 250, d: 96, text: '上值' });
  uvObj.style.border = '3px solid ' + NAVY;
  clObj.firstChild.style.fontSize = '28px'; uvObj.firstChild.style.fontSize = '28px';
  const uvLbl = name(world, 1240, 360, '直接把它指向的对象涂灰', { size: 28, color: DIM });
  op([clObj, uvObj, uvLbl], t48, G(49), 1, 0.4);
  // 闭包是黑的；上值起初是白的，讲到「涂灰」时被写屏障直接涂灰（外圈指认，绝不用深蓝 .bar 盖住刚涂上的灰色！）
  paint(clObj, [{ t: 0, ...BLACK }]); paint(uvObj, [{ t: 0, ...OBJ }, { t: T('g48', '涂灰'), ...GRAY }]);
  const uvRing = svg('circle', { cx: 1538, cy: 298, r: 58, fill: 'none', stroke: NAVY, 'stroke-width': 4, opacity: 0 }, ovF);
  op(uvRing, T('g48', '涂灰'), G(49) - 0.1, 1, 0.25);
  const eB2A = edge('M1366,298 L1490,298', t48 + 0.2);
  dimTo([eA2B], t48, Infinity, 0, 0.4);
  dimTo([eB2A], G(49) + 0.1, Infinity, 0, 0.4);
  markBox(1240, 240, 170, 110, t41, 1.6);
  markBox(1500, 240, 170, 110, t42 + 0.8, 1.4);

  // ── ⑩ 原子阶段（g49–g52）：精准对齐旁白词点，52px 高卡片垂直居中 ──
  const t49 = G(49), t50 = G(50), t51 = G(51), t52 = G(52), t53 = G(53);
  const atG = gloss(world, { x: 120, y: 620, w: 420, term: '原子阶段', text: '标记的最后一段，不能拆开：这些事必须一口气做完' });
  op(atG, t49 + 0.15, t53 - 0.4, 1, 0.35);
  const atItems = ['被写屏障涂灰的，再查一遍', '弱表在这里清理', '挑出要执行 __gc 的'];
  const atCards = atItems.map((s, i) => {
    const c = card(world, 1240, 202 + i * 62, 520, 52, { border: NAVY });
    css(c, { display: 'flex', alignItems: 'center', paddingLeft: '18px', boxSizing: 'border-box' });
    const sp = h('span', '', c, esc(s));
    sp.style.cssText = 'position:relative;font:500 28px/1.2 "Inter","Sans SC";color:' + NAVY;
    return c;
  });
  op(atCards, t49 + 0.3, t53, 1, 0.4);
  const rowsN = setSrc(t49 + 0.3, 'lgc.c', [
    [1559, 'g->gray = grayagain;'],
    [1560, "propagateall(g);  /* traverse 'grayagain' list */"],
    [1564, 'clearbyvalues(g, g->weak, NULL);'],
    [1567, 'separatetobefnz(g, 0);  /* separate objects to be finalized */'],
  ], 'c');
  const t51gc = T('g51', '执行') - 0.15;
  foc(rowsN[0], t49 + 0.5, 1.4);
  /* g50：写屏障重新涂灰过的对象，在这里再查一遍 → atCards[0] + rowsN[0..1] */
  foc(rowsN[0], t50 + 0.1, 1.5);
  foc(rowsN[1], t50 + 1.65, t51 - t50 - 1.75);
  foc(atCards[0], t50, t51 - t50 - 0.15);
  /* g51 前半：弱表在这里清理 → atCards[1] + rowsN[2]；g51 后半：挑出 __gc → atCards[2] + rowsN[3] */
  foc(rowsN[2], t51 + 0.1, t51gc - t51 - 0.15);
  foc(atCards[1], t51, t51gc - t51 - 0.1);
  foc(rowsN[3], t51gc, t52 - t51gc - 0.1);
  foc(atCards[2], t51gc, t52 - t51gc - 0.1);
  /* g52：这些都得一口气做完 → 全部 3 项清单一起亮起收官 */
  lit(atCards, t52, t53 - 0.15);
  foc(rowsN[3], t52 + 0.1, t53 - t52 - 0.25);
  sfx('blip', t49 + 0.3, { g: 0.3 });

  // ── ⑪ 两种白色（g53–g57）──
  const t54 = G(54), t55 = G(55), t56 = G(56), t57 = G(57), t58 = G(58);
  const OLDW = { fill: '#FFFFFF', stroke: RULE, color: NAVY };
  const NEWW = { fill: '#E4E4FF', stroke: '#7B7BD0', color: NAVY };
  // g53：清扫期间程序还在不停地造新对象（左栏空地上一个接一个冒出来的白圆盘）
  const babies = [0, 1, 2, 3, 4].map((i) => disc(world, { x: 130 + i * 86, y: 240, d: 76 }));
  const babyLbl = name(world, 130, 330, '新对象', { size: 28, color: DIM });
  const babyT = [t53 + 0.4, t53 + 1.1, t53 + 1.8, t54 + 0.2, t54 + 1.1];
  // g57：新对象一个接一个涂上新的当前白色
  const babyWhite = [t57 + 0.3, t57 + 1.7, t57 + 2.6, t57 + 3.5, t57 + 4.4];
  babies.forEach((d, i) => {
    d.style.border = '3px solid ' + NAVY;
    paint(d, [{ t: 0, ...OBJ }, { t: babyWhite[i], ...NEWW }]);
    op(d, babyT[i], Infinity, 1, 0.4);
  });
  op(babyLbl, t53 + 0.3, t58, 1, 0.3);
  const wOld = card(world, 1240, 230, 130, 130, { border: NAVY });
  const wNew = card(world, 1420, 230, 130, 130, { border: NAVY });
  const wOldT = name(world, 1240, 372, '旧白', { size: 28, color: DIM });
  const wNewT = name(world, 1420, 372, '新白', { size: 28, color: DIM });
  const curLbl = name(world, 1580, 262, '', { size: 28, color: NAVY });
  op([wOld, wNew, wOldT, wNewT, curLbl], t55, t58, 1, 0.4);
  paint(wOld, [{ t: 0, ...OLDW }]); paint(wNew, [{ t: 0, ...NEWW }]);
  keyed(curLbl).at(t55, { html: '当前白色：旧白' }).at(t56 + 0.4, { html: '当前白色：新白' });
  sfx('blip', t56 + 0.4, { g: 0.35 });
  const rowsO = setSrc(t53, 'lgc.c', [
    [899, "    if (isdeadm(ow, marked)) {  /* is 'curr' dead? */"],
    [900, "      *p = curr->next;  /* remove 'curr' from list */"],
    [901, "      freeobj(L, curr);  /* erase 'curr' */"],
    [903, "    else {  /* change mark to 'white' and age to 'new' */"],
  ], 'c');
  foc(rowsO[0], t53 + 0.4, 1.4);
  foc(rowsO[3], t53 + 1.9, 2.1);
  foc(rowsO[1], t53 + 2.6, 0.9);
  foc(rowsO[0], t54 + 0.3, 1.4);
  const rowsP = setSrc(t55 + 0.3, 'lgc.h', [
    [79, '#define WHITE0BIT\t3  /* object is white (type 0) */'],
    [80, '#define WHITE1BIT\t4  /* object is white (type 1) */'],
    [81, '#define BLACKBIT\t5  /* object is black */'],
  ], 'c');
  foc(rowsP[0], t55 + 0.4, 1.2);
  foc(rowsP[1], t55 + 1.7, 1.1);
  /* g56：切换当前白色 → 高亮 WHITE0BIT 与 WHITE1BIT，绝不高亮 BLACKBIT */
  foc(rowsP[0], t56 + 0.2, 1.2);
  foc(rowsP[1], t56 + 1.5, 1.5);
  const rowsQ = setSrc(t57 + 0.3, 'lgc.c', [
    [1576, 'clearbyvalues(g, g->weak, origweak);'],
    [1577, 'clearbyvalues(g, g->allweak, origall);'],
    [1579, 'g->currentwhite = cast_byte(otherwhite(g));'],
  ], 'c');
  foc(rowsQ[2], t57 + 0.4, 1.6);
  foc(rowsQ[1], t57 + 2.1, 1.4);
  foc(rowsQ[0], t57 + 3.6, 1.0);
  foc(rowsQ[0], t57 + 4.7, 0.8);
  dimTo([wOld, wOldT], t57 + 0.3, Infinity, 0, 0.4);   // 清扫只释放带着旧白色的对象
  dimTo(babies, t58, Infinity, 0, 0.4);
  markBox(1240, 230, 130, 130, t55);
  markBox(1420, 230, 130, 130, t56);

  // ── ⑫ 分代回收（g58–g71）──
  const t59 = G(59), t60 = G(60), t61 = G(61), t62 = G(62), t63 = G(63), t64 = G(64), t65 = G(65), t66 = G(66), t67 = G(67), t68 = G(68), t69 = G(69), t70 = G(70), t71 = G(71);
  // 增量：每一轮都把活着的对象全部标记一遍（t60 讲分代时干净退场）
  const loop = svg('ellipse', { cx: 1010, cy: 396, rx: 162, ry: 218, fill: 'none', stroke: ORBIT, 'stroke-width': 3, 'stroke-dasharray': '9 8' }, ov);
  draw(loop, t58 + 0.2, 0.9); op([loop], t58 + 0.2, t60, 1, 0.1);
  const roundLbl = name(world, 1240, 205, '', { size: 30, color: DIM });
  op(roundLbl, t58 + 0.2, t60, 1, 0.3);
  keyed(roundLbl).at(t58 + 0.2, { html: '第 1 轮' }).at(t58 + 1.6, { html: '第 2 轮' }).at(t59 + 0.3, { html: '第 3 轮' }).at(t59 + 1.7, { html: '第 4 轮' }).at(t59 + 3.1, { html: '第 5 轮' });
  // 每一轮都把活着的对象重新标记一遍：五个方格先清空，再一个一个涂黑；一轮一轮重来
  // 第 4、5 轮各往后挪一点：原来第 4 轮只有 1 秒，装不下「涂黑留 0.45 秒 + 清空后隔 0.45 秒再涂」
  const ROUND = [t58 + 0.2, t58 + 1.6, t59 + 0.3, t59 + 1.7, t59 + 3.1];
  const ROUND_END = [ROUND[1], ROUND[2], ROUND[3], ROUND[4], t60];
  const roundSq = [0, 1, 2, 3, 4].map((i) => card(world, 1240 + i * 86, 250, 72, 72, { border: NAVY }));
  const roundNote = name(world, 1240, 334, '活着的对象', { size: 28, color: DIM });
  op([...roundSq, roundNote], t58 + 0.2, t60, 1, 0.4);
  roundSq.forEach((sq, i) => {
    const fr = [{ t: 0, ...WHITE }];
    ROUND.forEach((rs, r) => {
      if (r > 0) fr.push({ t: rs, ...WHITE });            // 上一轮的标记清掉，重新来
      /* 一深一浅两个方向都要留够 0.45 秒：涂黑要亮够 0.45 秒，下一轮清空之后也要隔够 0.45 秒才重新涂上。
         否则同一个方格在两三帧里深→浅→深（底色白→深蓝→白），看着像闪。
         五个涂黑的点就挤在「本轮开始+0.45 秒」到「本轮结束-0.45 秒」这一段里。 */
      const span = ROUND_END[r] - rs;
      const step = Math.max(0.05, (span - 0.9) / 4);
      fr.push({ t: rs + 0.45 + step * i, ...BLACK });
    });
    paint(sq, fr);
  });
  const genG = gloss(world, { x: 120, y: 620, w: 380, term: '分代', text: '按对象的年龄分开回收：平时只查新近出生的对象' });
  op(genG, t62 + 0.15, t65 + 0.3, 1, 0.35);
  // 版本：5.2 实验特性 → 5.3 拿掉 → 5.4 请回
  const vers = ['5.2', '5.3', '5.4'].map((v, i) => {
    const c = card(world, 1250 + i * 160, 230, 140, 90, { border: NAVY });
    name(c, 44, 26, v, { size: 30, mono: true });
    return c;
  });
  const verLbl = name(world, 1250, 334, '深色 = 这一版有分代模式', { size: 28, color: DIM });
  op([...vers, verLbl], t63, t65, 1, 0.4);
  paint(vers[0], [{ t: 0, ...WHITE }, { t: t63 + 0.3, ...BLACK }]);
  paint(vers[1], [{ t: 0, ...WHITE }]);
  paint(vers[2], [{ t: 0, ...WHITE }, { t: t64, ...BLACK }]);
  sfx('blip', t63 + 0.3, { g: 0.3 }); sfx('chime', t64, { g: 0.35 });
  // 年龄
  const rowsR = setSrc(t58 + 0.3, 'lgc.c', [
    [440, 'static void restartcollection (global_State *g) {'],
    [441, '  cleargraylists(g);'],
    [443, '  markobject(g, mainthread(g));'],
    [444, '  markvalue(g, &g->l_registry);'],
  ], 'c');
  foc(rowsR[0], t58 + 0.5, 1.3);
  foc(rowsR[1], t58 + 1.9, 2.3);
  foc(rowsR[2], t59, 1.8);
  foc(rowsR[3], t59 + 1.9, 2.6);
  const rowsS = setSrc(t60 + 0.3, 'lgc.c', [
    [1750, 'case KGC_INC: case KGC_GENMAJOR:'],
    [1751, '  incstep(L, g);'],
    [1753, 'case KGC_GENMINOR:'],
    [1754, '  youngcollection(L, g);'],
  ], 'c');
  foc(rowsS[3], t60 + 0.5, 1.3);
  foc(rowsS[0], t60 + 1.9, 2.1);
  foc(rowsS[2], t60 + 2.4, 1.0);
  foc(rowsS[1], t61 + 0.2, 1.7);
  foc(rowsS[2], t61 + 2.0, 1.4);
  foc(rowsS[3], t62 + 0.2, 2.0);
  foc(rowsS[0], t63, 1.8);
  foc(rowsS[1], t64, 1.6);
  const rowsT = setSrc(t65 + 0.3, 'lgc.h', [
    [110, '#define G_NEW\t\t0\t/* created in current cycle */'],
    [111, '#define G_SURVIVAL\t\t1\t/* created in previous cycle */'],
    [114, '#define G_OLD\t\t4\t/* really old object */'],
  ], 'c');
  foc(rowsT[0], t65 + 0.5, 1.7);
  foc(rowsT[1], t66 + 0.2, 1.4);
  foc(rowsT[2], t66 + 1.7, 1.3);
  /* 年龄徽标（卡片白底上高对比度深蓝/淡紫徽标） */
  const ageMath = h('div', 'abs gc-age', mathT, '活过一轮'); px(ageMath, 18, 108);
  css(ageMath, { background: '#E8E9FF', color: NAVY });
  const ageGtab = h('div', 'abs gc-age', gtab, '老'); px(ageGtab, 100, 52);
  css(ageGtab, { background: NAVY, color: PAGE });
  const newObj = disc(world, { x: 1250, y: 214, d: 112 });
  newObj.style.border = '3px solid ' + NAVY;
  const ageNew = name(world, 1276, 336, '新生', { size: 28, color: NAVY });
  op([newObj, ageNew], t66, Infinity, 1, 0.4);
  op(ageMath, t66 + 1.0, Infinity, 1, 0.3);
  op(ageGtab, t66 + 2.0, Infinity, 1, 0.3);
  paint(newObj, [{ t: 0, ...OBJ }]);
  // 小回收：完整包住 newObj 与 ageNew；大回收：大回收徽标挂在 major 右上角（y=184），彻底远离底部源码板（y=668）
  const minor = svg('rect', { x: 1215, y: 195, width: 182, height: 192, fill: 'none', stroke: NAVY, 'stroke-width': 2.5, 'stroke-dasharray': '12 9' }, ov);
  const major = svg('rect', { x: 600, y: 175, width: 1190, height: 445, fill: 'none', stroke: NAVY, 'stroke-width': 2.5, 'stroke-dasharray': '12 9' }, ov);
  const minorLbl = name(world, 1215, 396, '小回收', { size: 30, color: NAVY });
  const majorLbl = name(world, 1656, 184, '大回收', { size: 28, color: NAVY });
  css(majorLbl, { background: '#E8E9FF', border: '2px solid ' + NAVY, padding: '2px 14px', boxSizing: 'border-box' });
  op([minor, minorLbl], t67, Infinity, 1, 0.4);
  op([major, majorLbl], t69, Infinity, 1, 0.4);
  draw(minor, t67, 0.7); draw(major, t69, 0.7);
  sfx('blip', t67, { g: 0.3 }); sfx('thud', t69, { g: 0.4 });
  // 老对象占的内存涨到一定程度（带清晰标签）
  const oldLbl = name(world, 1420, 224, '老对象占用内存', { size: 28, color: DIM });
  op(oldLbl, t68 + 0.1, Infinity, 1, 0.3);
  const oldCells = [];
  for (let i = 0; i < 6; i++) oldCells.push(card(world, 1420 + i * 62, 266, 52, 52, { border: NAVY, bg: '#E8E9FF' }));
  oldCells.forEach((c, i) => op(c, t68 + 0.2 + i * 0.45, Infinity, 1, 0.3));
  // 官方命令行程序一启动就切到分代
  const rowsU = setSrc(t70 + 0.3, 'lua.c', [
    [753, 'lua_gc(L, LUA_GCRESTART);  /* start GC... */'],
    [754, 'lua_gc(L, LUA_GCGEN);  /* ...in generational mode */'],
  ], 'c');
  foc(rowsT[0], t67, 1.6);
  foc(rowsT[1], t68, 1.6);
  foc(rowsT[2], t69, 1.6);
  foc(rowsU[0], t70 + 0.5, 1.4);
  foc(rowsU[1], t70 + 2.0, 1.3);
  foc(rowsU[0], t71 + 0.3, 1.4);
  foc(rowsU[1], t71 + 1.8, 1.4);
  sfx('blip', t70, { g: 0.35 });
  markBox(870, 430, 280, 180, t60 + 0.8, 1.4);
  markBox(622, 484, 176, 110, t61, 1.6);
  /* 精准框住 vers[2]（5.4，x: 1570..1710, y: 230..320），不再框在空白间隙上 */
  ring(1570, 230, 140, 90, t64 + 0.4, 1.4);
  foc(vers[1], t63 + 1.6, 1.4);
  foc(rowsT[0], t66 + 0.6, 1.4);
  foc(minorLbl, t67 + 1.2, 1.4);
  foc(majorLbl, t69 + 1.0, 1.4);
  // 5.5：大回收也能分步完成 —— 描线进度由 t 直接算（起笔、画完、按步推进），正放倒放一致
  const majLen = major.getTotalLength(), majDraw = 0.7;
  F((t) => {
    let off;
    if (t < t69) off = majLen;                       // 还没起笔
    else if (t < t69 + majDraw) {                   // 正在描这一圈
      const k = (t - t69) / majDraw;
      off = majLen * (1 - (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2));
    } else if (t < t71) off = 0;                     // 描完了
    else off = Math.floor((t - t71) * 2) * 60;      // 大回收按步推进：虚线一段一段往前挪
    major.style.strokeDashoffset = String(off);
  });
  sfx('drive', t71, { g: 0.3 });
  function t22() { return G(22); } function t23() { return G(23); } function t24() { return G(24); }
  world.appendChild(ovF);              // 描边层放到最上面
});
