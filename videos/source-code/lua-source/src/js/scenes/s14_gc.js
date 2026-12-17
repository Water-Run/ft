// gc：回收。主画面是一张对象图，从本章开头常驻到结尾：
//      左边是根（主线程的栈、注册表），中间与右边是堆上的对象，蓝线是引用。
//      开头是互相引用的两张表 a、b（a 挂着十万个整数的数组块）与弱表 watch；
//      讲根时从根出发沿引用走；讲三色时在同一张图上把对象逐个涂成灰、黑；
//      讲写屏障时重演「黑 A 写入白 B」；讲两种白色时用白 0 / 白 1 两个编号区分新旧；
//      讲分代时在对象上标年龄，并画出小回收与大回收的范围。下方常驻一块源码板。
// 事实：FACTS F43、F45–F47、P38–P43、P54、Q11、Q25、Q26、H08；lgc.c / lgc.h / lstate.c / lua.c 原文；
//       DATA.chapters.gc 的程序与真实回显。
scene('gc', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  // 对象图整体放进一个左移的容器：图里的坐标照旧（600–1790），画面上居中到 365–1555，
  // 左右各留约 240px，不再一边空出三分之一。源码板、注解与开头的终端仍按画面坐标放在 world 里。
  const GX = 235;
  const gw = h('div', 'abs', world); px(gw, -GX, 0);
  const GLY = 690;                                  // 注解在源码板左侧，对象链表（y 618–650）之下
  const V = DATA.chapters.gc, OUT = V.runs[0].out;
  const PAGE = '#FFFFFF', HL = '#D0D0FF';
  const ov = overlay(gw);                       // 连线：蓝线 = 指针（画在卡片后面）
  const ovF = overlay(gw);                      // 描边：指认正在讲的那一处（画在最上层）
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
  const src = (x, y, w, lines, kind, lh) => {
    // 30px 宽幅 1220px 源码板：最长的 63 字符 C 源码行到 x≈1740，仍在板内；淡紫选区 + 10px 深蓝左轨来自 style.css
    const cb = code(world, { x, y, w, lines, kind, size: 30, ln: false });
    cb.el.style.tabSize = '4';
    // r11：非连续摘录之间的「…」省略行压成小行，并允许整块指定行高，避免源码板越过底部安全区。
    //      省略行 26px、字号 22px：16px 低于 22px 下限，行高 12px 时字还会垂进下一行的高亮条（overlap COVER/EDGE）
    if (lh) cb.el.style.lineHeight = lh;
    cb.rows.forEach((r, i) => {
      if (((lines[i][1] || '').trim()) === '…') {
        r.style.height = '26px'; r.style.lineHeight = '26px'; r.style.color = '#5A5A5A';
        r.style.fontSize = '22px';
      }
    });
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
  const OBJ = { fill: '#FFFFFF', stroke: NAVY, color: NAVY };
  const GRAY = { fill: HL, stroke: NAVY, color: NAVY };
  const BLACK = { fill: NAVY, stroke: NAVY, color: PAGE };

  // ── 主画面：对象图（白底建筑三色顶栏卡，彻底杜绝 gtab 隐没进 registry） ──
  const thread = triCard(gw, 600, 185, 220, 210, '主线程');
  // 主线程栈上的三格：主块的局部变量 kb、watch、make_cycle（c15_gc.lua 第 2、3、5 行）。watch 这一格指向弱表 watch
  const stack = ['kb', 'watch', 'make_cycle'].map((s, i) => {
    const e = card(thread, 12, 58 + i * 48, 192, 40, { border: RULE });
    css(e, { display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' });
    const sp = h('span', '', e, esc(s));
    sp.style.cssText = 'position:relative;font:400 28px/1 "Mono","Sans SC";color:' + NAVY;
    return e;
  });
  const registry = triCard(gw, 600, 430, 220, 180, '注册表');
  const gtab = triCard(gw, 622, 484, 176, 110, '全局表', { sm: true });
  const watch = triCard(gw, 870, 185, 280, 210, 'watch');
  const cycleC = cell(watch, { x: 16, y: 80, w: 124, h: 46, text: 'cycle' });
  const valC = cell(watch, { x: 154, y: 80, w: 60, h: 46, text: 'a' });
  const mathT = triCard(gw, 870, 430, 280, 180, '表 math');
  const tblA = triCard(gw, 1210, 430, 280, 180, '表 a');
  /* 用斜二测 3D 内存块替代 11 个空小方格 */
  const arrSlab = slab3d(tblA, { x: 18, y: 68, w: 232, h: 86, d: 10, theme: 'lav', text: '100,000 个整数', size: 28, color: NAVY });
  const tblB = triCard(gw, 1530, 430, 180, 160, '表 b');
  // 对象链表：回收器把可回收的对象串成一条链，新对象挂在链头，所以刚建的表 b、表 a 排在最前。
  // 七个点对应画面上的七个对象，讲到「走不到的」时才出现（g28），清扫时沿链逐个处理（g29）。
  // 点的颜色、去留、位置与链线都由后面的一个 F() 按 t 算出（唯一写入者）。
  const CH_X0 = 704, CH_STEP = 62, CH_Y = 624, CH_D = 30;   // 卡片底 610 与源码板顶 668 之间居中
  const chainLbl = name(gw, 570, 621, '对象链表', { size: 28, color: DIM });
  const chain = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const e = card(gw, CH_X0 + i * CH_STEP, CH_Y, CH_D, CH_D, { border: NAVY });
    css(e, { borderRadius: '50%', boxSizing: 'border-box' });
    return e;
  });
  const chainLine = path(ov, 'M688,639 L688,639', 'navy', { w: 2.5, arrow: false });

  // ── ① 互相对着的两张表（g1–g4）──
  const t1 = G(1), t2 = G(2), t3 = G(3), t4 = G(4), t5 = G(5);
  // watch 等到 g11 讲主线程的栈时才出现（栈上 watch 那一格连过去）：原来开场就摆着，近 40 秒没人提它
  op([cycleC, valC, tblB], c0, Infinity, 1, 0.4);
  op([watch], G(11) + 0.45, Infinity, 1, 0.4);
  op([tblA], t1, Infinity, 1, 0.4);
  op([arrSlab.el], t1 + 0.8, Infinity, 1, 0.4);
  // 右上：内存条（函数返回后多出约 1152 KB，一次完整回收后归零）
  const memLbl = name(gw, 1240, 250, '内存', { size: 28, color: DIM });
  const memVal = name(gw, 1340, 246, '', { size: 32, mono: true, color: NAVY });
  const memBar = card(gw, 1240, 290, 500, 44, { border: RULE });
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
  out1.style.fontSize = out2.style.fontSize = '28px';     // 回显最长 26 字符：28px 到 x≈557，不碰右边的 watch（635）
  op(tm.el, t1 + 0.2, t5, 1, 0.4);
  sfx('blip', t2 + 0.5, { g: 0.35 }); sfx('blip', t3 + 0.5, { g: 0.35 });
  // 两条互相引用的边 + 完整包住 tblA 与 tblB 的循环虚线椭圆
  const eAB = edge('M1490,520 L1530,520', t1 + 1.6);
  const eBA = edge('M1620,430 L1620,410 L1450,410 L1450,430', t1 + 2.1);
  sfx('drive', t1 + 1.6, { g: 0.3 });
  const cyc = svg('ellipse', { cx: 1460, cy: 516, rx: 275, ry: 135, fill: 'none', stroke: ORBIT, 'stroke-width': 3, 'stroke-dasharray': '9 8' }, ov);
  draw(cyc, t1 + 2.4, 0.8); op([cyc], t1 + 2.4, Infinity, 1, 0.1);
  foc(out2, t4, 1.8);

  // ── 源码板（下方常驻，w=1220，与左栏注解保持 36px 净空）。板高随当前摘录的行数伸缩，不留一大截空白 ──
  const srcBox = card(world, 576, 668, 1224, 282, { border: RULE, bg: '#F6F7FC' });
  const fileLbl = name(world, 596, 672, 'c15_gc.lua', { size: 28, mono: true, color: DIM });
  op([srcBox, fileLbl], c0, Infinity, 1, 0.4);
  let srcRows = [], prevBlock = null;
  const BOXH = [];                                 // [时刻, 板高]：换摘录时板高在 0.3 秒里平滑地伸缩
  F((t) => {
    if (!BOXH.length) return;
    if (!BOXH.sorted) { BOXH.sort((a, b) => a[0] - b[0]); BOXH.sorted = true; }
    let hh = BOXH[0][1];
    for (let i = 1; i < BOXH.length; i++) {
      if (t < BOXH[i][0]) break;
      const k = clamp((t - BOXH[i][0]) / 0.3);
      hh = BOXH[i - 1][1] + (BOXH[i][1] - BOXH[i - 1][1]) * k * k * (3 - 2 * k);
    }
    const v = hh.toFixed(1) + 'px';
    if (srcBox.style.height !== v) srcBox.style.height = v;
  });
  const setSrc = (t, file, lines, kind, label, reveal, lh) => {
    if (prevBlock) dimTo(prevBlock, t, Infinity, 0, 0.35);
    const cb = src(580, 716, 1220, lines, kind || 'c', lh);
    op(cb.el, t + 0.3, Infinity, 1, 0.35);
    prevBlock = cb.el;
    srcRows = cb.rows;
    BOXH.push([t + 0.2, 716 - 668 + cb.el.offsetHeight + 22]);
    if (reveal) cb.rows.forEach((r, i) => { if (reveal[i] != null) op(r, reveal[i], Infinity, 1, 0.3); });
    cb.rows.forEach((r, i) => { r._ready = reveal && reveal[i] != null ? Math.max(t + 0.56, reveal[i] + 0.2) : t + 0.56; });
    const nos = lines.map((l) => l[0]).filter((n) => n != null);
    const tag = nos.length ? ' ' + nos[0] + (nos.length > 1 ? '–' + nos[nos.length - 1] : '') : '';
    keyed(fileLbl).at(t + 0.2, { html: label || file + tag });   // 文件名随新摘录一起换（旧摘录 t 起退场，新摘录 t+0.3 起显出）
    hudFile(t, file);
    return cb.rows;
  };
  // g1：函数造两张互相引用的表，其中一张装着十万个整数
  const rowsA = setSrc(t1, 'c15_gc.lua', [
    [null, 'local function make_cycle()'],
    [null, '  local a, b = {}, {}'],
    [null, '  a.other, b.other = b, a'],
    [null, '  for i = 1, 100000 do a[i] = i end'],
  ], 'lua', null, [t1, t1 + 0.7, t1 + 1.4, t1 + 2.1]);   // 第 4 行（十万个整数）要读得完：早出、晚换
  foc(rowsA[0], t1 + 0.2, 0.7);
  foc(rowsA[1], t1 + 0.9, 0.7);
  foc(rowsA[2], t1 + 1.6, 0.8);
  foc(rowsA[3], t1 + 2.4, t2 + 0.6 - t1 - 2.4);
  // g2–g4：测内存、做一次完整回收、结果
  // r11：补上被跳过的 make_cycle()（c15_gc.lua 第 13–17 行连续），行高 36px 让 5 行仍留在安全区内
  const rowsB = setSrc(t2 + 0.6, 'c15_gc.lua', [
    [13, 'local base = kb()'],
    [14, 'make_cycle()'],
    [15, 'print("cycle made", kb() - base, watch.cycle ~= nil)'],
    [16, 'collectgarbage("collect")'],
    [17, 'print("after collect", kb() - base, watch.cycle == nil)'],
  ], 'lua', null, null, '36px');
  foc(rowsB[1], t2 + 0.95, 0.7);
  foc(rowsB[2], t2 + 1.9, 1.5);
  foc(rowsB[3], t3, 1.7);
  foc(rowsB[4], t4, 2.2);
  foc(tblA, t2 + 1.5, 1.8);
  foc(tblB, t4 + 1.0, 1.6);
  // g5–g9：分配到一定程度就顺手叫一次回收器
  const rowsC = setSrc(t5 + 0.3, 'lgc.h', [
    [233, '#define luaC_condGC(L,pre,pos) \\'],
    [234, '  { if (G(L)->GCdebt <= 0) { pre; luaC_step(L); pos;}; \\'],
    [235, '    condchangemem(L,pre,pos,0); }'],
  ], 'c');
  markBox(1240, 290, 500, 44, t5, 1.5);          // 只描边：深蓝条盖住内存条，0 KB 看着像满了
  foc(rowsC[1], t6(), 1.9);
  foc(rowsC[1], t7(), 1.7);
  foc(rowsC[0], t8(), 1.6);
  // g9「程序再也不会碰到它」：「它」就是这两张表 —— 两张卡一起亮起（原来在已经归零的内存条上再描一圈，画面 4 秒不动）
  lit([tblA, tblB], t9() + 0.1, G(10) - 0.3);
  function t6() { return G(6); } function t7() { return G(7); } function t8() { return G(8); } function t9() { return G(9); }

  // ── ② Lua 不亲手释放内存（g5–g9）──
  const deadG = gloss(world, { x: 120, y: GLY, w: 420, term: '死去', text: '回收器确认程序不会再访问的对象' });
  op(deadG, G(8) + 0.2, G(10) - 0.6, 1, 0.35);
  sfx('tick', G(8) + 0.2, { g: 0.3 });
  foc(tblA, G(7), 1.4); foc(tblB, G(7) + 1.6, 1.4);

  // ── ③ 根：主线程与注册表（g10–g14）──
  const t10 = G(10), t11 = G(11), t13 = G(13), t14 = G(14), t15 = G(15), t16 = G(16), t17 = G(17);
  const rootG = gloss(world, { x: 120, y: GLY, w: 420, term: '根', text: '回收器判断「还活着」的起点：只有从它们出发能走到的对象才留着' });
  op(rootG, t10 + 0.15, t14 + 0.3, 1, 0.35);
  op([thread, registry, gtab], t10, Infinity, 1, 0.4);
  op(stack, t11 + 0.2, Infinity, 1, 0.4);
  op(mathT, t13, Infinity, 1, 0.4);
  edge('M806,313 L870,313', t11 + 0.7);      // 从栈上 watch 那一格指向 watch 表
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
  const weakG = gloss(world, { x: 120, y: GLY, w: 420, term: '弱表', text: '元表里写着 __mode 的表；它里面的引用挡不住回收' });
  op(weakG, t19 + 0.15, t21 - 0.4, 1, 0.35);
  keyed(valC.firstChild).at(t20 + 0.4, { html: '' });     // 回收之后，watch 里那一项空了
  dimTo([eWA], t20 + 0.4, Infinity, 0, 0.35);               // 那一项空了，弱引用的箭头也跟着撤掉
  sfx('blip', t20 + 0.4, { g: 0.35 });
  foc(cycleC, t18 + 1.6, 1.5);
  foc(cycleC, t19 + 1.3, 1.5);

  // ── ⑥ 三色标记（g21–g29）──
  const t25 = G(25), t26 = G(26), t27 = G(27), t28 = G(28), t29 = G(29);
  const legend = card(gw, 1560, 200, 210, 170, { border: RULE });
  const sw = ['白', '灰', '黑'].map((s, i) => {
    const e = card(legend, 26, 16 + i * 50, 40, 40, { border: NAVY });
    const l = name(legend, 84, 24 + i * 50, s, { size: 30 });
    return { e, l };
  });
  // 图例留到 g28「还是白色的，就是走不到的」讲完：涂色要到 g28 开头才收完，原来图例在收尾那几步里就退场了
  op([legend, ...sw.map((x) => x.e), ...sw.map((x) => x.l)], t21, t29 - 0.2, 1, 0.4);
  paint(sw[0].e, [{ t: 0, ...WHITE }]); paint(sw[1].e, [{ t: 0, ...GRAY }]); paint(sw[2].e, [{ t: 0, ...BLACK }]);
  markBox(1560, 200, 210, 170, t21 + 0.3, 1.4);
  const triG = gloss(world, { x: 120, y: GLY, w: 420, term: '三色标记', text: '用白、灰、黑三色记录每个对象被访问到哪一步' });
  op(triG, t21 + 0.15, t25 + 0.3, 1, 0.35);
  dimTo([arrSlab.el], t21, Infinity, DIMT);
  /* 唯一一套无冲突三色日程（顶部状态带 + 角标表达白/灰/黑，g30 回收完成后恢复清爽 obj 态，不再全屏深蓝 173 秒） */
  const t30Reset = G(30);
  /* g25–g28 按算法一步一步来，时刻跟着旁白：
     g25「根被涂成灰色」：只有根（主线程、注册表）变灰 —— 原来 watch、表 math 也同一帧变灰，它们不是根；
     g26「取出一个灰色对象」：描边框住主线程；g27「把它引用的白色对象涂灰」：主线程栈上指着的 watch 变灰，「再把它自己涂黑」：主线程变黑；
     之后剩下的灰色对象按同样的规矩每 0.55 秒处理一个（注册表 → 全局表 → watch → 表 math），在「灰色对象处理完」前后收完。
     watch 是弱表（__mode = "v"），它的值不涂灰，所以表 a 一直是白的。原来五个对象在 g25 里就全部涂完，g26、g27 讲步骤时画面已经不动了 */
  const tRG = T('g25', '灰色') - 0.15, tTake = T('g26', '取出') - 0.1, tW = T('g27', '涂灰') - 0.1, tB = T('g27', '涂黑') - 0.15;
  const CASC = [0, 1, 2, 3].map((i) => tB + 0.55 * (i + 1));
  // 「所有对象都是白的」：一轮开始时逐个复位成白色，跟着这几个字走（不再同一帧全部翻白，之后 3 秒画面不动）
  const tWh = (i) => T('g25', '所有') - 0.1 + 0.32 * i;
  // g27「把它引用的」：主线程栈上的三格就是它引用的东西，讲到「引用」时一起反白，直到它自己涂黑
  //（r10 预演这里只有 watch 换成淡紫，画面停住 3.2 秒）
  const refOn = T('g27', '引用') - 0.1;
  const stackBg = stack.map((e) => e.style.background);
  let stackLit = null;
  F((t) => {
    const on = t >= refOn && t < tB;
    if (on === stackLit) return;
    stackLit = on;
    stack.forEach((e, i) => { e.style.background = on ? NAVY : stackBg[i]; e.querySelector('span').style.color = on ? PAGE : NAVY; });
  });
  sfx('tick', refOn, { g: 0.24 });
  triPaint(watch,    [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23(), st: 'gray' }, { t: t24(), st: 'black' }, { t: tWh(3), st: 'white' }, { t: tW, st: 'gray' }, { t: CASC[2], st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(mathT,    [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23(), st: 'gray' }, { t: t24(), st: 'black' }, { t: tWh(4), st: 'white' }, { t: CASC[1], st: 'gray' }, { t: CASC[3], st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(thread,   [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23() + 1.7, st: 'gray' }, { t: t24() + 1.0, st: 'black' }, { t: tWh(0), st: 'white' }, { t: tRG, st: 'gray' }, { t: tB, st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(registry, [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23() + 1.7, st: 'gray' }, { t: t24() + 1.0, st: 'black' }, { t: tWh(1), st: 'white' }, { t: tRG, st: 'gray' }, { t: CASC[0], st: 'black' }, { t: t30Reset, st: 'obj' }]);
  triPaint(gtab,     [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }, { t: t23() + 1.7, st: 'gray' }, { t: t24() + 1.0, st: 'black' }, { t: tWh(2), st: 'white' }, { t: CASC[0], st: 'gray' }, { t: CASC[1], st: 'black' }, { t: t30Reset, st: 'obj' }]);
  /* 走不到的两张表 tblA / tblB 全程保持 WHITE（绝不在清扫前误涂成 BLACK！） */
  triPaint(tblA, [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }]);
  triPaint(tblB, [{ t: 0, st: 'obj' }, { t: t21, st: 'white' }]);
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
  // g25 的根由 restartcollection 涂灰（不在这段摘录里），这段源码从「取出一个灰色对象」开始对上
  foc(rowsG[0], t26, tTake - t26 - 0.05);
  foc(rowsG[1], tTake, 1.8);                         // o = g->gray：取出一个灰色对象
  foc(rowsG[2], tB, 0.5);                            // nw2black(o)：把它涂黑
  foc(rowsG[1], CASC[0] - 0.05, CASC[3] - CASC[0] + 0.45);   // 剩下的灰色对象，一个一个取出来
  foc(rowsG[3], t28 + 1.6, 1.4);                     // 灰色链表空了
  sfx('tick', t21, { g: 0.35 });
  // 涂色的每一步都有一声轻响：根涂灰、逐个涂黑、链表的点出现（r9 补：此前 21 秒没有任何音效）
  // （g24 的那一声已在章首登记，这里不再叠第二声）
  sfx('tick', tRG, { g: 0.26, p: -0.2 });
  sfx('tick', tW, { g: 0.24, p: 0.1 });
  sfx('tick', tB, { g: 0.24, p: 0.2 });
  CASC.forEach((c, i) => sfx('tick', c, { g: 0.15, p: -0.1 + i * 0.1 }));
  markBox(1588, 218, 40, 40, G(22));
  markBox(1588, 268, 40, 40, G(23));
  markBox(1588, 318, 40, 40, G(24));
  markBox(870, 185, 280, 210, G(24) + 3.2, 1.4);
  markBox(600, 185, 220, 210, tTake, tB - tTake + 0.25);   // 被取出来处理的灰色对象：主线程
  // g28「还是白色的」：走不到的两张表各描一圈
  markBox(1210, 430, 280, 180, T('g28', '还是白') - 0.1, 1.7);
  markBox(1530, 430, 180, 160, T('g28', '还是白') - 0.1, 1.7);
  // 走不到的：还是白的
  const junk = name(gw, 1210, 621, '', { size: 30, color: NAVY });
  const tJunk = T('g28', '走不到') - 0.2;
  keyed(junk).at(tJunk, { html: '走不到的两张表' });
  // ── 清扫：沿对象链表逐个处理（g28 链表出现，g29 清扫）──
  // 链头是最新的两张表 b、a（白色，释放）；其余五个是活着的对象（黑色，改回白色留给下一轮）。
  // 光标走到哪个点，哪个点就当场处理，画面上对应的卡片同一刻退场或换色；最后活着的点向前收拢，链重新接上。
  // 链表的点随 g29「沿着对象链表」一起出现（原来 g28 就先冒出来，比「对象链表」四个字早三秒多）
  const DOT_IN = t29 + 0.05, SW0 = t29 + 1.4, STEP = 0.42, CH_OUT = G(34);
  const tDot = (i) => SW0 + i * STEP;
  const DEAD = [true, true, false, false, false, false, false];
  const CL0 = tDot(6) + 0.5, CLD = 0.5;
  const sstep = (k) => k * k * (3 - 2 * k);
  const cx0 = CH_X0 + CH_D / 2;
  const cursor = svg('circle', { cx: cx0, cy: CH_Y + CH_D / 2, r: 20, fill: 'none', stroke: NAVY, 'stroke-width': 3.5, opacity: 0 }, ovF);
  op(chainLbl, t29, CH_OUT, 1, 0.35);
  F((t) => {
    const out = 1 - clamp((t - CH_OUT) / 0.35);
    const shift = -2 * CH_STEP * sstep(clamp((t - CL0) / CLD));
    chain.forEach((e, i) => {
      let a = clamp((t - DOT_IN - i * 0.06) / 0.3) * out, sc = 1;
      const ti = tDot(i);
      let fill = DEAD[i] ? PAGE : NAVY;
      if (DEAD[i] && t >= ti) { const k = clamp((t - ti) / 0.3); a *= 1 - k; sc = 1 - 0.5 * k; }
      if (!DEAD[i] && t >= ti) fill = PAGE;            // else 分支：活着的对象改回白色
      const dx = DEAD[i] ? 0 : shift;
      const op_ = a.toFixed(3), tf = 'translateX(' + dx.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
      if (e.style.opacity !== op_) e.style.opacity = op_;
      if (e.style.transform !== tf) e.style.transform = tf;
      if (e._fill !== fill) { e._fill = fill; e.style.backgroundColor = fill; e.style.borderColor = NAVY; }
    });
    // 链线：从「对象链表」标签接到最后一个点；收拢时跟着缩短
    const endX = 688 + (CH_X0 + 6 * CH_STEP + CH_D / 2 + shift - 688) * sstep(clamp((t - t29) / 0.5));
    chainLine.setAttribute('d', 'M688,' + (CH_Y + CH_D / 2) + ' L' + endX.toFixed(1) + ',' + (CH_Y + CH_D / 2));
    chainLine.setAttribute('opacity', (t >= t29 ? out : 0).toFixed(3));
    // 光标：在 tDot(i) 前 0.22 秒从上一个点移到第 i 个点
    let pos = 0;
    for (let i = 1; i < 7; i++) if (t >= tDot(i) - 0.22) pos = (i - 1) + sstep(clamp((t - (tDot(i) - 0.22)) / 0.22));
    cursor.setAttribute('cx', (cx0 + pos * CH_STEP).toFixed(1));
    const ca = Math.min(clamp((t - (SW0 - 0.3)) / 0.25), 1 - clamp((t - (tDot(6) + 0.3)) / 0.25));
    cursor.setAttribute('opacity', ca.toFixed(3));
  });
  sfx('drive', SW0, { g: 0.3 });
  sfx('pop', DOT_IN + 0.1, { g: 0.26 });
  const chainG = gloss(world, { x: 120, y: GLY, w: 420, term: '对象链表', text: '回收器把所有可回收对象挂成的一条链表' });
  op(chainG, t29 + 0.15, G(31) + 0.3, 1, 0.35);
  const rowsH = setSrc(t29 + 0.3, 'lgc.c', [
    [899, "    if (isdeadm(ow, marked)) {  /* is 'curr' dead? */"],
    [900, "      *p = curr->next;  /* remove 'curr' from list */"],
    [901, "      freeobj(L, curr);  /* erase 'curr' */"],
    [903, "    else {  /* change mark to 'white' and age to 'new' */"],
  ], 'c');
  foc(rowsH[0], t29 + 0.6, SW0 - t29 - 0.6);            // 先看判定：这个对象死了吗
  lit([rowsH[1], rowsH[2]], SW0, tDot(2) - 0.05);        // 表 b、表 a：从链上摘下、释放
  foc(rowsH[3], tDot(2), tDot(6) + 0.6 - tDot(2));       // 其余的：改回白色
  // 光标到哪张死表，哪张表当场退场（表 a 带着它的数组、它发出的边和那圈循环）
  op(junk, tJunk, tDot(1), 1, 0.3);
  dimTo([tblB, eBA], tDot(0), Infinity, 0, 0.35);
  dimTo([tblA, arrSlab.el, eAB, cyc], tDot(1), Infinity, 0, 0.35);
  sfx('thud', tDot(0), { g: 0.35 }); sfx('thud', tDot(1), { g: 0.4 });
  // 活着的对象：光标经过时改回白色（下一轮的起点），讲 __gc 时再恢复普通样式
  [mathT, watch, gtab, registry, thread].forEach((c, k) => triPaint(c, [{ t: tDot(k + 2), st: 'white' }]));

  // ── ⑦ 设了 __gc 的对象是个例外（g30–g33）──
  const t30 = G(30), t32 = G(32), t34 = G(34);
  const gcObj = card(gw, 1240, 204, 200, 104);
  name(gcObj, 18, 10, '设了 __gc');
  const gcTag = name(gw, 1240, 322, '先调用 __gc', { size: 28, color: DIM });
  const aliveTag = name(gw, 1240, 368, '暂时复活', { size: 28, color: DIM });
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
  // r11：非连续行之间加「…」省略行；g34「可能要经过大量对象」高亮 1635 propagatemark
  const rowsJ = setSrc(t34 + 0.3, 'lgc.c', [
    [1617, 'static l_mem singlestep (lua_State *L, int fast) {'],
    [null, '  …'],
    [1622, '  switch (g->gcstate) {'],
    [null, '  …'],
    [1635, '        stepresult = propagatemark(g);'],
  ], 'c');
  const rowsK = setSrc(t36 + 0.3, 'lstate.c', [
    [363, 'setnilvalue(&g->l_registry);'],
    [365, 'g->gcstate = GCSpause;'],
    [366, 'g->gckind = KGC_INC;'],
  ], 'c');
  /* g34–g35「一口气走完，程序就得停下来等」：在 g38 交替时间轴的同一位置、同一套积木，先摆出不切分的样子 ——
     程序跑一段（Lua），回收器一口气走完一整轮（一块拉长的 GC，从左往右慢慢刷出来），程序那一行只能空等。
     g38 换成切碎的交替积木，两种做法前后对照。原来 g34–g36 右半边空着 7 秒，只有源码在亮 */
  const stw = h('div', 'abs', gw); px(stw, 1200, 217, 590, 305);
  ['程序', '回收'].forEach((label, i) => name(stw, 0, 19 + i * 112, label, { size: 30, color: NAVY }));
  fadeIn(stw, t34 + 0.45, { d: 0.42 });
  const stwLua = slab3d(stw, { x: 154, y: 0, w: 119, h: 78, d: 10, theme: 'navy', text: 'Lua', size: 32 });
  show(stwLua.el, t34 + 0.75, { y: 25, d: 0.65 });
  const stwGC = slab3d(stw, { x: 297, y: 112, w: 262, h: 78, d: 10, theme: 'ink', text: 'GC', size: 32 });
  wipe(stwGC.el, T('g34', '大量') - 0.45, { dir: 'l', d: 1.6, ease: 'none' });
  const stwWait = slab3d(stw, { x: 297, y: 0, w: 262, h: 78, d: 10, theme: 'soft', text: '等', size: 32 });
  show(stwWait.el, T('g35', '程序') - 0.1, { y: 25, d: 0.65 });
  fadeOut(stw, t36 - 0.45, { d: 0.42 });
  sfx('tick', t34 + 0.75, { g: 0.22 }); sfx('thud', T('g35', '程序') - 0.1, { g: 0.3 });
  const incG = gloss(world, { x: 120, y: GLY, w: 420, term: '增量', text: '把一轮回收切成小步，与程序的执行交替进行' });
  op(incG, t37 + 0.15, t40 - 0.4, 1, 0.35);
  const mode = slab3d(gw, { x: 1236, y: 272, w: 444, h: 94, d: 14, theme: 'navy', size: 34, text: 'KGC_INC　增量' });
  show(mode.el, t36 + 1.48, { y: 35, d: 0.67 });
  fadeOut(mode.el, t38 - 0.55, { d: 0.45 });
  // 交替：程序跑一段，回收器走一小步
  // 每次分配之后追加一小段回收工作。两个轨道上下对齐，已完成的步骤留在时间轴上。
  const timeline = h('div', 'abs', gw); px(timeline, 1200, 217, 590, 305);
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
  // r11：g34 对准 propagatemark（1635），g35 再回到 switch 与 singlestep
  foc(rowsJ[4], t34 + 0.2, 2.9);
  foc(rowsJ[2], t35 + 0.2, 1.2);
  foc(rowsJ[0], t35 + 1.4, 1.3);
  foc(rowsK[2], t36 + 0.5, 1.5);
  foc(rowsK[2], t37, 1.3);
  foc(rowsL[1], t38 + 0.5, 1.4);
  foc(rowsL[1], t39 + 0.2, 1.6);
  foc(rowsL[2], t39 + 1.9, 1.1);
  sfx('blip', t36, { g: 0.3 });

  // ── ⑨ 交替的问题与写屏障（g40–g48）──
  const t41 = G(41), t42 = G(42), t43 = G(43), t44 = G(44), t45 = G(45), t46 = G(46), t47 = G(47), t48 = G(48);
  const t44f = T('g44', '释放') - 0.1;              // 「会被当成垃圾释放」：B 在这个词上被收走
  /* A、B 两张卡放大到 260×170 / 240×170，占满右半边（原来 170×110，缩在一角，右侧大片空白）。
     g42 程序执行 A.x = B：A 的卡里先长出一格字段 x，引用的箭头从这一格出发指向 B（原来只有一根细线和一行字） */
  const AX = 1250, AY = 200, AW = 260, AH = 170, BX = 1700, BY = 200, BW = 240, BH = 170, ROWY = 292;
  const objA = triCard(gw, AX, AY, AW, AH, '表 A');
  const objB = triCard(gw, BX, BY, BW, BH, '表 B');
  const fieldX = cell(objA, { x: 20, y: 64, w: 220, h: 56, text: 'x' });   // 写进 A 的新字段：占满一行，A 涂黑后也看得清
  fieldX.firstChild.style.fontSize = '30px';
  const abLbl = name(gw, 1528, 236, 'A.x = B', { size: 30, mono: true, color: INK });   // 写在这条引用的箭头上方
  // 程序执行的这一句做成墨黑底白字的一块（C 一侧的颜色是程序在跑，不是回收器）：「执行」时出现，r10 预演这里停住 4.7 秒
  css(abLbl, { background: INK, color: PAGE, padding: '6px 14px' });
  const tWrite = T('g42', '执行') - 0.1, tField = T('g42', 'x') - 0.25, tPtr = T('g42', 'B') - 0.35;
  op([objA, objB], t40 + 0.3, t48, 1, 0.4);
  op(abLbl, tWrite, t48, 1, 0.4);
  op(fieldX, tField, Infinity, 1, 0.3);
  sfx('pop', tField, { g: 0.3 });
  triPaint(objA, [{ t: 0, st: 'gray' }, { t: T('g41', '涂黑') - 0.1, st: 'black' }, { t: t47, st: 'gray' }]);
  const checked = slab3d(gw, { x: AX, y: 402, w: 230, h: 73, d: 10, theme: 'navy', size: 30, text: 'A 已检查' });
  const missed = slab3d(gw, { x: BX, y: 402, w: 240, h: 73, d: 10, theme: 'ink', size: 30, text: 'B 仍为白色' });
  show(checked.el, T('g41', '查完') - 0.25, { y: -26, d: 0.65 });
  show(missed.el, t43 + 2.03, { y: -26, d: 0.65 });
  fadeOut(checked.el, t45 - 0.62);
  fadeOut(missed.el, t44f);
  triPaint(objB, [{ t: 0, st: 'white' }]);
  const eA2B = edge(`M1490,${ROWY} L${BX},${ROWY}`, tPtr);
  sfx('blip', t40 + 0.3, { g: 0.3 });
  // g40–g44：问题出在交替上（程序还在写，回收器已经往前走了）
  // 源码只在「回收器走了一步、把 A 涂黑」时指认 luaC_step；A.x = B 这次写入不在这段宏里，之后不再亮行
  foc(rowsL[1], t41 + 0.2, 2.0);
  foc(rowsL[1], t44 + 0.2, 1.8);                    // 「到最后」：回收器照常一步步走完，A 不会再被查
  foc(abLbl, t43, t44 + 0.3 - t43);
  markBox(BX, BY, BW, BH, t43, 1.8);
  markBox(AX, AY, AW, AH, t43 + 2.34, t44 - t43 - 2.34);
  // 白色对象被当成垃圾释放：整张卡退场，原地留一个叉号（箭头还指着这里：A.x 仍指向已被释放的 B）
  dimTo([objB], t44f, t46 - 0.2, 0, 0.35);
  sfx('thud', t44f, { g: 0.4 });
  const xMark = svg('path', { d: `M${BX + 16},${BY + 16} L${BX + BW - 16},${BY + BH - 16} M${BX + BW - 16},${BY + 16} L${BX + 16},${BY + BH - 16}`, fill: 'none', stroke: NAVY, 'stroke-width': 4, opacity: 0 }, ov);
  tl.fromTo(xMark, { opacity: 0 }, { opacity: 1, duration: 0.25, immediateRender: true }, t44f + 0.35);
  // 讲到写屏障（g46「黑色对象一旦指向白色对象」）：叉号退场，B 回到画面里
  tl.to(xMark, { opacity: 0, duration: 0.3, ease: 'power1.in' }, t46 - 0.6);
  const barG = gloss(world, { x: 120, y: GLY, w: 420, term: '写屏障', text: '往对象里写入引用时当场做的事：黑色对象一旦指向白色对象，就在这里补救' });
  op(barG, t45 + 0.15, G(49) - 0.4, 1, 0.35);
  const rowsM = setSrc(t45 + 0.3, 'lgc.c', [
    [268, 'void luaC_barrierback_ (lua_State *L, GCObject *o) {'],
    [273, '  if (getage(o) == G_TOUCHED2)  /* already in gray list? */'],
    [275, "  else  /* link it in 'grayagain' and paint it gray */"],
  ], 'c');
  foc(rowsM[0], t45 + 0.5, 2.1);
  foc(rowsM[1], t46, 1.6);
  foc(rowsM[2], t46 + 1.7, 1.4);
  foc(rowsM[0], t47 + 0.3, 1.1);
  // r11：g47「把这张表重新涂灰」交给 275 行（else link it in 'grayagain' and paint it gray）
  foc(rowsM[2], T('g47', '涂灰') - 0.25, 2.0);
  // r11：g48 讲闭包、上值的向前屏障，换成 lgc.c 的 luaC_barrier_（246–251）；rowsM 的高亮收在 g47 结束
  const rowsM2 = setSrc(t48, 'lgc.c', [
    [246, 'void luaC_barrier_ (lua_State *L, GCObject *o, GCObject *v) {'],
    [249, '  if (keepinvariant(g)) {  /* must keep invariant? */'],
    [250, '    reallymarkobject(g, v);  /* restore invariant */'],
    [251, '    if (isold(o)) {'],
  ], 'c');
  foc(rowsM2[0], t48 + 0.5, 1.2);
  foc(rowsM2[1], t48 + 1.8, 1.7);
  foc(rowsM2[2], T('g48', '涂灰') - 0.25, 1.9);
  markBox(AX, AY, AW, AH, t47, t48 - t47);
  sfx('blip', t47, { g: 0.35 });
  dimTo([objA, abLbl], t48, Infinity, 0, 0.4);
  // 闭包、上值也放大一档，接在 A、B 原来的位置上；等 A、B 退干净（0.4 秒）再进来，两组不在同一处叠着
  const clObj = disc(gw, { x: 1290, y: 215, d: 130, text: '闭包' });
  const uvObj = disc(gw, { x: 1640, y: 215, d: 130, text: '上值' });
  uvObj.style.border = '3px solid ' + NAVY;
  clObj.firstChild.style.fontSize = '30px'; uvObj.firstChild.style.fontSize = '30px';
  const uvLbl = name(gw, 1290, 372, '直接把它指向的对象涂灰', { size: 28, color: DIM });
  op([clObj, uvObj, uvLbl], t48 + 0.4, G(49), 1, 0.4);
  // 闭包是黑的；上值起初是白的，讲到「涂灰」时被写屏障直接涂灰（外圈指认，绝不用深蓝 .bar 盖住刚涂上的灰色！）
  paint(clObj, [{ t: 0, ...BLACK }]); paint(uvObj, [{ t: 0, ...OBJ }, { t: T('g48', '涂灰'), ...GRAY }]);
  const uvRing = svg('circle', { cx: 1705, cy: 280, r: 76, fill: 'none', stroke: NAVY, 'stroke-width': 4, opacity: 0 }, ovF);
  op(uvRing, T('g48', '涂灰'), G(49) - 0.1, 1, 0.25);
  const eB2A = edge('M1420,280 L1640,280', t48 + 0.6);
  dimTo([eA2B], t48, Infinity, 0, 0.4);
  dimTo([eB2A], G(49) + 0.1, Infinity, 0, 0.4);
  markBox(AX, AY, AW, AH, t41, 1.6);
  markBox(BX, BY, BW, BH, T('g42', '还是') - 0.1, 1.3);   // 「而 B 还是白的」

  // ── ⑩ 原子阶段（g49–g52）：精准对齐旁白词点，52px 高卡片垂直居中 ──
  const t49 = G(49), t50 = G(50), t51 = G(51), t52 = G(52), t53 = G(53);
  const atG = gloss(world, { x: 120, y: GLY, w: 420, term: '原子阶段', text: '标记的最后一段，不能拆开：这些事必须一口气做完' });
  op(atG, t49 + 0.15, t53 - 0.4, 1, 0.35);
  const atItems = ['被写屏障涂灰的，再查一遍', '弱表在这里清理', '挑出要执行 __gc 的'];
  const atCards = atItems.map((s, i) => {
    const c = card(gw, 1240, 202 + i * 62, 520, 52, { border: NAVY });
    css(c, { display: 'flex', alignItems: 'center', paddingLeft: '18px', boxSizing: 'border-box' });
    const sp = h('span', '', c, esc(s));
    sp.style.cssText = 'position:relative;font:500 28px/1.2 "Inter","Sans SC";color:' + NAVY;
    return c;
  });
  op(atCards, t49 + 0.3, t53, 1, 0.4);
  // r11：非连续行之间加「…」省略行，行高 36px 让 6 行（含两条 26px 的省略行）仍留在底部安全区
  const rowsN = setSrc(t49 + 0.3, 'lgc.c', [
    [1559, '  g->gray = grayagain;'],
    [1560, "  propagateall(g);  /* traverse 'grayagain' list */"],
    [null, '  …'],
    [1564, '  clearbyvalues(g, g->weak, NULL);'],
    [null, '  …'],
    [1567, '  separatetobefnz(g, 0);  /* separate objects to be finalized */'],
  ], 'c', null, null, '36px');
  const t51gc = T('g51', '执行') - 0.15;
  foc(rowsN[0], t49 + 0.5, 1.4);
  /* g50：写屏障重新涂灰过的对象，在这里再查一遍 → atCards[0] + rowsN[0..1] */
  foc(rowsN[0], t50 + 0.1, 1.5);
  foc(rowsN[1], t50 + 1.65, t51 - t50 - 1.75);
  foc(atCards[0], t50, t51 - t50 - 0.15);
  /* g51 前半：弱表在这里清理 → atCards[1] + rowsN[3]；g51 后半：挑出 __gc → atCards[2] + rowsN[5] */
  foc(rowsN[3], t51 + 0.1, t51gc - t51 - 0.15);
  foc(atCards[1], t51, t51gc - t51 - 0.1);
  foc(rowsN[5], t51gc, t52 - t51gc - 0.1);
  foc(atCards[2], t51gc, t52 - t51gc - 0.1);
  /* g52：这些都得一口气做完 → 全部 3 项清单一起亮起收官 */
  lit(atCards, t52, t53 - 0.15);
  foc(rowsN[5], t52 + 0.1, t53 - t52 - 0.25);
  sfx('blip', t49 + 0.3, { g: 0.3 });

  // ── ⑪ 两种白色（g53–g57）──
  const t54 = G(54), t55 = G(55), t56 = G(56), t57 = G(57), t58 = G(58);
  const OLDW = { fill: '#FFFFFF', stroke: RULE, color: NAVY };
  /* 两种白都是白底，用 lgc.h 里的编号 0 / 1 区分（WHITE0BIT、WHITE1BIT，源码板此刻正亮着这两行）。
     原来新白用淡紫底，和两分钟前三色标记里的「灰」几乎同色，新对象看着像被涂灰了 */
  const NEWW = { fill: '#FFFFFF', stroke: NAVY, color: NAVY };
  // g53：清扫期间程序还在不停地造新对象（表 a、b 退场后空出的位置上一个接一个冒出来的白圆盘）
  const babies = [0, 1, 2, 3, 4].map((i) => disc(gw, { x: 1240 + i * 86, y: 470, d: 76 }));   // 两张表退场后空出的位置
  const babyLbl = name(gw, 1240, 560, '新对象', { size: 28, color: DIM });
  const babyT = [t53 + 0.4, t53 + 1.1, t53 + 1.8, t54 + 0.2, t54 + 1.1];
  // g57：新对象一个接一个涂上新的当前白色
  const babyWhite = [t57 + 0.3, t57 + 1.7, t57 + 2.6, t57 + 3.5, t57 + 4.4];
  babies.forEach((d, i) => {
    d.style.border = '3px solid ' + NAVY;
    paint(d, [{ t: 0, ...OBJ }, { t: babyWhite[i], ...NEWW }]);
    d.firstChild.style.font = '500 34px/1 "Mono","Sans SC"';
    keyed(d.firstChild).at(babyWhite[i], { html: '1' });       // 涂上新的当前白色：白 1
    op(d, babyT[i], Infinity, 1, 0.4);
  });
  op(babyLbl, t53 + 0.3, t58, 1, 0.3);
  const wOld = card(gw, 1240, 230, 130, 130, { border: NAVY });
  const wNew = card(gw, 1420, 230, 130, 130, { border: NAVY });
  const wOldT = name(gw, 1240, 372, '旧白', { size: 28, color: DIM });
  const wNewT = name(gw, 1420, 372, '新白', { size: 28, color: DIM });
  const curLbl = name(gw, 1580, 262, '', { size: 28, color: NAVY });
  op([wOld, wNew, wOldT, wNewT, curLbl], t55, t58, 1, 0.4);
  paint(wOld, [{ t: 0, ...OLDW }]); paint(wNew, [{ t: 0, ...NEWW }]);
  [[wOld, '0'], [wNew, '1']].forEach(([c, n]) => {
    css(c, { display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' });
    const sp = h('span', '', c, n); sp.style.cssText = 'position:relative;font:500 56px/1 "Mono","Sans SC";color:' + NAVY;
  });
  keyed(curLbl).at(t55, { html: '当前白色：白 0' }).at(t56 + 0.4, { html: '当前白色：白 1' });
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
  const roundLbl = name(gw, 1240, 205, '', { size: 30, color: DIM });
  // r11：五轮里第 2 轮只停 1.8 秒（比可读下限少 0.3 秒），其余四轮各 2.2 秒也不宽裕。改成四轮：每轮 ≥ 2.2 秒，
  //      牌与方格延到 t60+0.3 退场（只占右上角，不与 g60 的元素重叠）。旁白「一轮又一轮」不数轮数，四轮同样成立
  op(roundLbl, t58 + 0.2, t60 + 0.3, 1, 0.3);
  keyed(roundLbl).at(t58 + 0.2, { html: '第 1 轮' }).at(t58 + 2.55, { html: '第 2 轮' }).at(t59 + 0.4, { html: '第 3 轮' }).at(t59 + 2.6, { html: '第 4 轮' });
  // 每一轮都把活着的对象重新标记一遍：五个方格先清空，再一个一个涂黑；一轮一轮重来
  // r11：与 roundLbl 同步（四轮各 ≥ 2.2s，整块延到 t60+0.3 退场，每轮仍有足够时间涂黑）
  const ROUND = [t58 + 0.2, t58 + 2.55, t59 + 0.4, t59 + 2.6];
  const ROUND_END = [ROUND[1], ROUND[2], ROUND[3], t60 + 0.3];
  const roundSq = [0, 1, 2, 3, 4].map((i) => card(gw, 1240 + i * 86, 250, 72, 72, { border: NAVY }));
  const roundNote = name(gw, 1240, 334, '活着的对象', { size: 28, color: DIM });
  op([...roundSq, roundNote], t58 + 0.2, t60 + 0.3, 1, 0.4);   // r11：与轮次牌一起多留，保持「第 4 轮」下方的方格同步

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
  const genG = gloss(world, { x: 120, y: GLY, w: 420, term: '分代', text: '按对象的年龄分开回收：平时只查新近出生的对象' });
  op(genG, t62 - 0.2, t65 + 0.3, 1, 0.35);   // r11：提前 0.35 秒淡入，念到「分代」时注解已经显实
  /* r11：g62–g64 讲的是「分代」，注解卡却一直不动（像素静止闸门报 STILL 3.9s / 3.6s / 3.4s）。
     念到「分代」「5.3 又拿掉了」「分代模式」这三处时把整块注解卡垫成实心深蓝 + 白字（同帧切换）。
     g63 那一下在念到「5.3 又拿掉了」时亮：版本牌只描边指认，不涂黑（见下方 markBox） */
  const tGenOn = T('g62', '分代') - 0.05, genB = genG.querySelector('b');
  const GEN_ON = [[tGenOn, Tend('g62') + 0.1], [T('g63', '5点3') - 0.05, T('g63', '又拿掉') - 0.05], [T('g64', '分代') - 0.05, Tend('g64') + 0.2]];
  F((t) => {
    const on = opOf(genG, t) >= BARGATE && GEN_ON.some(([a, b]) => t >= a && t < b);
    genG.style.backgroundColor = on ? NAVY : '';
    genG.style.color = on ? PAGE : '';
    genB.style.color = on ? PAGE : '';
  });
  // 版本：5.2 实验特性 → 5.3 拿掉 → 5.4 请回
  const vers = ['5.2', '5.3', '5.4'].map((v, i) => {
    const c = card(gw, 1250 + i * 160, 230, 140, 90, { border: NAVY });
    name(c, 44, 26, v, { size: 30, mono: true });
    return c;
  });
  const verLbl = name(gw, 1250, 334, '深色 = 这一版有分代模式', { size: 28, color: DIM });
  op([...vers, verLbl], t63, t65, 1, 0.4);
  paint(vers[0], [{ t: 0, ...WHITE }, { t: t63 + 0.3, ...BLACK }]);
  // 5.3 这一格全程白底：下面的标签写着「深色 = 这一版有分代模式」，念到「5.3 又拿掉了」时涂黑会读成「这一版有」。
  // 指认交给下方 t63 + 1.6 的 markBox（只描边），画面上的对应一步由注解卡反白给出。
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
    [1750, '      case KGC_INC: case KGC_GENMAJOR:'],
    [1751, '        incstep(L, g);'],
    [1753, '      case KGC_GENMINOR:'],
    [1754, '        youngcollection(L, g);'],
  ], 'c');
  // r11：g60 先看分支（增量 incstep → 分代 minor）
  foc(rowsS[0], t60 + 0.95, 0.85);
  foc(rowsS[1], t60 + 1.9, 0.8);
  foc(rowsS[2], t60 + 2.8, 0.9);
  foc(rowsS[3], t60 + 3.8, 0.7);
  /* r11：g61–g62 原来从 2862.8 到 2866.7 整整 3.9 秒只有 1754 一行亮着（两段窗隔 0.42 秒，被并成一段），像素静止闸门报 STILL。
     改成：g61「只检查」亮 1753（KGC_GENMINOR），「新近出生的对象」起亮 1754 并留到 g62；
     g62「这叫分代回收」回到 1753（GENMINOR 就是分代这一支的名字）。两处交接都让新旧两行叠 0.2 秒 ——
     淡紫行带单行只有约一个单位的面积，旧行收、新行起同时在画面上，交接才是稳稳的一步 */
  const tMinor = T('g61', '新') - 0.05;
  foc(rowsS[2], t61 + 0.05, tMinor - (t61 + 0.05));
  foc(rowsS[3], tMinor - 0.2, tGenOn - (tMinor - 0.2));
  foc(rowsS[2], tGenOn - 0.2, T('g63') - 0.1 - (tGenOn - 0.2));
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
  const newObj = disc(gw, { x: 1250, y: 214, d: 112 });
  newObj.style.border = '3px solid ' + NAVY;
  const ageNew = name(gw, 1276, 336, '新生', { size: 28, color: NAVY });
  op([newObj, ageNew], t66, Infinity, 1, 0.4);
  op(ageMath, t66 + 1.0, Infinity, 1, 0.3);
  op(ageGtab, t66 + 2.0, Infinity, 1, 0.3);
  paint(newObj, [{ t: 0, ...OBJ }]);
  // 小回收：完整包住 newObj 与 ageNew；大回收：大回收徽标挂在 major 右上角（y=184），彻底远离底部源码板（y=668）
  const minor = svg('rect', { x: 1215, y: 195, width: 182, height: 192, fill: 'none', stroke: NAVY, 'stroke-width': 2.5, 'stroke-dasharray': '12 9' }, ov);
  const major = svg('rect', { x: 600, y: 175, width: 1190, height: 445, fill: 'none', stroke: NAVY, 'stroke-width': 2.5, 'stroke-dasharray': '12 9' }, ov);
  const minorLbl = name(gw, 1215, 396, '小回收', { size: 30, color: NAVY });
  const majorLbl = name(gw, 1656, 184, '大回收', { size: 28, color: NAVY });
  css(majorLbl, { background: '#E8E9FF', border: '2px solid ' + NAVY, padding: '2px 14px', boxSizing: 'border-box' });
  op([minor, minorLbl], t67, Infinity, 1, 0.4);
  op([major, majorLbl], t69, Infinity, 1, 0.4);
  draw(minor, t67, 0.7); draw(major, t69, 0.7);
  sfx('blip', t67, { g: 0.3 }); sfx('thud', t69, { g: 0.4 });
  // 老对象占的内存涨到一定程度（带清晰标签）
  const oldLbl = name(gw, 1420, 224, '老对象占用内存', { size: 28, color: DIM });
  op(oldLbl, t68 + 0.1, Infinity, 1, 0.3);
  const oldCells = [];
  for (let i = 0; i < 6; i++) oldCells.push(card(gw, 1420 + i * 62, 266, 52, 52, { border: NAVY, bg: '#E8E9FF' }));
  oldCells.forEach((c, i) => op(c, t68 + 0.2 + i * 0.45, Infinity, 1, 0.3));
  // g71「大回收也能分步完成」：大回收的虚线框每 0.5 秒往前挪一步，老对象跟着一步标记一个（涂黑），不再一口气做完
  const OLDC = { fill: '#E8E9FF', stroke: NAVY, color: NAVY };
  oldCells.forEach((c, i) => paint(c, [{ t: 0, ...OLDC }, { t: t71 + 0.5 * (i + 1), ...BLACK }]));
  // 官方命令行程序一启动就切到分代
  const rowsU = setSrc(t70 + 0.3, 'lua.c', [
    [753, 'lua_gc(L, LUA_GCRESTART);  /* start GC... */'],
    [754, 'lua_gc(L, LUA_GCGEN);  /* ...in generational mode */'],
  ], 'c');
  foc(rowsT[0], t67, 1.6);
  foc(rowsT[1], t68, 1.6);
  foc(rowsT[2], t69, 1.6);
  // g70：lua 一启动就切到分代模式。原来表 a、b 的位置上摆一块模式牌：先是 lua_newstate 给的增量，
  // 念到「分代模式」时随第 754 行 lua_gc(L, LUA_GCGEN) 翻成分代（深蓝）
  const tGen = T('g70', '分代') - 0.1;
  const modeLbl = name(gw, 1240, 466, 'lua 启动时的回收模式', { size: 28, color: DIM });
  const modeS = slab3d(gw, { x: 1240, y: 510, w: 300, h: 72, d: 12, theme: 'white', size: 32, text: '增量模式' });
  op([modeLbl, modeS.el], t70 + 0.3, Infinity, 1, 0.35);
  keyed(modeS.v).at(tGen, { html: '分代模式' });
  F((t) => { const on = t >= tGen; if (modeS._on !== on) { modeS._on = on; modeS.setTheme(on ? 'navy' : 'white'); } });
  sfx('pop', tGen, { g: 0.35 });
  foc(rowsU[0], t70 + 0.5, tGen - t70 - 0.9);
  foc(rowsU[1], tGen, 1.6);
  foc(rowsU[0], t71 + 0.3, 1.4);
  foc(rowsU[1], t71 + 1.8, 1.4);
  sfx('blip', t70, { g: 0.35 });
  markBox(870, 430, 280, 180, t60 + 0.8, 1.4);
  markBox(622, 484, 176, 110, t61, 1.6);
  /* 精准框住 vers[2]（5.4，x: 1570..1710, y: 230..320），不再框在空白间隙上 */
  ring(1570, 230, 140, 90, t64 + 0.4, 1.4);
  markBox(1410, 230, 140, 90, t63 + 1.6, 1.4);      // 指认 5.3 只描边：深蓝底会让它看着像「有分代模式」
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
  gw.appendChild(ovF);              // 描边层放到最上面
});
