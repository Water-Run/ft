// table：一张表拆成两半——上排是数组部分的值格，下排是哈希部分的节点。
// 常驻对象是表 t 这一个框：前半讲它怎么分成两半；后半在哈希部分里逐格演示插入、冲突、借住、让位与重新散列。
scene('table', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  cam.track(s.start, { x: 960, y: 540, z: 1 }, []);

  const HL = '#D0D0FF';
  const sty = h('style', '', document.head);
  sty.textContent = [
    '.tb-node{position:absolute;box-sizing:border-box;}',
    '.tb-node > svg{position:absolute;left:0;top:0;overflow:visible;pointer-events:none;}',
    '.tb-node .tb-i{position:absolute;left:12px;top:8px;font:400 28px/1 "Mono","Sans SC";color:#5A5A5A;}',
    '.tb-node .tb-k{position:absolute;left:54px;top:44px;font:500 46px/1 "Mono","Sans SC";color:#000080;}',
    '.tb-node .tb-v{position:absolute;right:10px;top:98px;width:54px;height:54px;border:2px solid #000080;display:inline-block;background:#FFFFFF;}',
    '.tb-node .tb-v::after{content:"";display:block;width:24px;height:24px;margin:13px auto;background:#000080;}',
    '.tb-node .tb-x{position:absolute;left:12px;bottom:8px;font:400 28px/1 "Mono","Sans SC";color:#5A5A5A;}',
    '.tb-node.hlon .tb-v{border-color:#FFFFFF;background:transparent;}',
    '.tb-node.hlon .tb-v::after{background:#FFFFFF;}',
    '.tb-cell{position:absolute;box-sizing:border-box;border:2px solid #000080;background:#FFFFFF;color:#000080;display:flex;align-items:center;justify-content:center;font:500 30px/1 "Mono","Sans SC";}',
    '.tb-cell.solid{background:#000080;color:#FFFFFF;border-color:#000080;}',
    '.tb-calc{position:absolute;box-sizing:border-box;background:#000080;color:#FFFFFF;display:flex;align-items:center;padding:0 24px;font:500 30px/1.2 "Mono","Sans SC";}',
    '.tb-code{font:400 30px/1.3 "Mono","Sans SC";color:#000000;}',
    '.tb-ix{position:absolute;left:0;right:0;top:-32px;text-align:center;font:500 28px/1 "Mono","Sans SC";color:#5A5A5A;pointer-events:none;}',
    '.cell.hlon > .tb-ix{color:#5A5A5A !important;}',
    '.tb-plate{position:absolute;box-sizing:border-box;background:#000080;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font:500 36px/1.2 "Mono","Sans SC";white-space:nowrap;}',
    '.tb-tile{position:absolute;background:#000080;}',
    '.tb-title{justify-content:flex-start;padding:0 26px;font-size:30px;}',
  ].join('\n');

  const CX = 160, CY = 270, CW = 92, CH = 62, CG = 8;     // 数组部分的值格（下标在格顶之外，绝不与值碰撞）
  const NX = 160, NY = 422, NW = 186, NH = 182, NG = 16;  // 哈希部分的 3D 斜二测节点
  const BAND = 714;                                       // 源码摘录带（大框底边 690 之下 24px）

  hudFile(T('t16'), 'lobject.h');
  hudFile(T('t19'), 'ltable.c');
  hudFile(T('t69'), 'ltable.h');
  hudFile(T('t70'), 'ltable.c');
  // 键 0 留在哈希部分、两次运行位置不同、长度搜索落到第 4 格。
  sfx('tick', T('t60', '0') - 0.1, { g: 0.26, p: -0.3 });
  sfx('tick', T('t63') + 0.2, { g: 0.25, p: 0.32 });
  sfx('pop', T('t77') + 0.2, { g: 0.26, p: 0.32 });

  // 「此刻正在讲」＝实心深蓝底 + 白字。这条深蓝带自己按 t 算（不用补间），
  // 所以跳着播与顺着播一样；同一个元素可以反复点亮，窗口取并集。
  // 带与白字同帧切换：带淡入淡出的半路是「白字压半透明深蓝」（2~4:1）或「深蓝字压正在亮的深蓝」（同色压同色）。
  // 宿主（自己与祖先）累计不透明度不到 BARGATE 时先不亮：那时底色还压不住字。
  // 高亮窗规范化：窗口不得短于 HL_MIN 秒；同一元素上相邻两个窗口要么首尾相接，要么间隔 ≥HL_GAP 秒。
  // 太短的窗口让条只亮一帧；0.05–0.6 秒的缝让条掉下去又回来（看着像闪了一下）。
  // 规范化只依赖窗口表这张静态数据，与播放历史无关：画面仍是 t 的纯函数。
  const HL_MIN = 0.45, HL_GAP = 0.65;
  const normWins = (wins) => {
    const w = wins.map((x) => [x[0], x[1]]).sort((a, b) => a[0] - b[0]);
    for (const x of w) if (x[1] !== Infinity && x[1] - x[0] < HL_MIN) x[1] = x[0] + HL_MIN;
    for (let i = 1; i < w.length; i++) {
      const gap = w[i][0] - w[i - 1][1];
      if (gap > 0.001 && gap < HL_GAP) w[i - 1][1] = w[i][0];   // 缝太小：前一个窗口延到后一个窗口的起点（首尾相接）
    }
    return w;
  };
  const hotBar = (el) => {
    if (el._tb) return el._tb;
    const b = h('i', 'bar', el);
    if (el._obox) {
      b.style.background = 'transparent';
      el.insertBefore(b, el.firstChild ? el.firstChild.nextSibling : null);
    } else {
      el.insertBefore(b, el.firstChild);
    }
    const st = { win: [], norm: null, n: 0, on: null };
    F((t) => {
      if (st.n !== st.win.length) { st.norm = normWins(st.win); st.n = st.win.length; }
      let on = false, a = 0, c = 0;
      for (const w of st.norm) if (t >= w[0] && t < w[1]) { on = true; a = w[0]; c = w[1]; break; }
      if (on && effOp(el) < BARGATE) on = false;
      const ov = on ? '1' : '0';
      if (b.style.opacity !== ov) b.style.opacity = ov;
      if (on !== st.on) {
        st.on = on;
        el.classList.toggle('hlon', on);
        if (el._obox) el._obox.setTheme(on ? 'navy' : (el._hasKey ? 'white' : 'soft'));
      }
      if (on) softenCode(b, t, a, c);
    });
    el._tb = st;
    return st;
  };
  const hot = (el, t0, t1) => { hotBar(el).win.push([t0, t1]); return el; };
  // 只退不动的淡出：fadeOut 走 hide()，它把 x/y 归零并带 overwrite —— 位移过的元素会被滑回原位，还可能杀掉正在跑的位移补间
  const fadeOnly = (e, t, d = 0.3) => fromTo(e, t, { autoAlpha: 1 }, { autoAlpha: 0, duration: d, ease: 'power2.in', immediateRender: false });
  const hotAll = (els, t0, t1) => { els.forEach((e) => hot(e, t0, t1)); return els; };
  // 深蓝底 + 白字的牌子：一句结论、一个等式或一个量
  const plate = (x, y, w, hh) => {
    const e = h('div', 'abs tb-plate', world); px(e, x, y, w, hh);
    const sp = h('span', '', e, ''); sp.style.position = 'relative';
    return { el: e, sp };
  };
  // 值格（下标作为独立 div 悬在格子正上方，绝不压值字，也不被 .hlon span 规则反白）
  const cellOf = (x, y, text, idx, w, cls, hh) => {
    const c = cell(world, { x, y, w: w || CW, h: hh || CH, text, cls });
    if (idx != null) {
      const sp = h('div', 'tb-ix', c, String(idx));
      sp.style.opacity = '0';
      c._ix = sp;
    }
    return c;
  };
  // 哈希节点（斜二测 3D 体块）：左上角序号，中间是键，右侧一个值格，下面是 next 偏移
  const nodeOf = (x, y, idx) => {
    const e = h('div', 'abs tb-node', world); px(e, x, y, NW, NH);
    const sv = svg('svg', { width: NW, height: NH, viewBox: `0 0 ${NW} ${NH}` }, e);
    const bx = obox(sv, 0, 0, NW, NH, 12, 'soft', { sw: 1.8 });
    e._obox = bx; e._hasKey = false;
    const ix = h('span', 'tb-i', e, String(idx));
    ix.style.opacity = '0';
    const k = h('span', 'tb-k', e, '');
    const v = h('span', 'tb-v', e);
    v.style.opacity = '0';
    const nx = h('span', 'tb-x', e, '');
    const st = { ev: [] };
    F((t) => {
      let key = '', nxt = '';
      for (const ev of st.ev) { if (ev.t <= t) { if (ev.key !== undefined) key = ev.key; if (ev.next !== undefined) nxt = ev.next; } }
      if (k.textContent !== key) k.textContent = key;
      if (nx.textContent !== nxt) nx.textContent = nxt;
      const hasK = !!key;
      v.style.opacity = hasK ? '1' : '0';
      if (e._hasKey !== hasK) {
        e._hasKey = hasK;
        if (!e.classList.contains('hlon')) bx.setTheme(hasK ? 'white' : 'soft');
      }
    });
    return {
      el: e, k, v, x: nx, ix, bx,
      set(t, o) { st.ev.push(Object.assign({ t }, o)); },
    };
  };
  // 节点进场：框与序号一起
  const nodeIn = (n, t, d) => {
    fadeIn(n.el, t, { d: d || 0.35 });
    fromTo(n.ix, t, { opacity: 0 }, { opacity: 1, duration: d || 0.35 });
  };
  // 指认：正在讲的那一处整块变深蓝，键字反白
  const focusNode = (n, t, hold) => hot(n.el, t, t + hold);
  const focusCell = (c, t, hold) => hot(c, t, t + hold);
  // 注解整句淡入，避免打字尚未结束，下一轮操作已经开始。
  const define = (o, t) => {
    const g = gloss(world, o);
    fadeIn(g, t, { d: 0.35 });
    return g;
  };
  // 源码摘录：整块放在带子里，行号是源文件的真实行号；一行一行出现
  const codeAt = (lines) => {
    const c = code(world, { x: 140, y: BAND, w: 1640, kind: 'c', size: 30, lines });
    c.el.className += ' tb-code';
    return c;
  };
  // 描线之前先藏住：dash 动画还没开始时，路径的端点会露出一个小残点
  const drawIn = (p, t, d) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = len + ' ' + len;
    fromTo(p, t, { strokeDashoffset: len, autoAlpha: 0 }, { strokeDashoffset: 0, autoAlpha: 1, duration: d, ease: 'power2.inOut' });
    return p;
  };
  const codeIn = (c, t, st) => {
    const step = st || 0.12;
    c.rows.forEach((r, i) => { css(r, { opacity: 0 }); fromTo(r, t + step + i * step, { opacity: 0 }, { opacity: 1, duration: 0.3 }); });
    fromTo(c.el, t, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
  };
  // 代码行深蓝带：旁白讲到哪一行，带子就落到哪一行
  const band = (c, i, t0, t1) => hot(c.rows[i], t0, t1);

  // ═══ 表 t ═══════════════════════════════════════════════
  const tf = frame(world, { x: 120, y: 174, w: 620, h: 280 });
  const tBar = h('div', 'abs tb-plate tb-title', world); px(tBar, 120, 144, 620, 42);
  h('span', '', tBar, '表 t');
  fadeIn(tBar, T('t1'), { d: 0.3 });
  const arrLbl = txt(world, 160, 192, '数组部分', 'lab navy');
  const hashLbl = txt(world, 160, 370, '哈希部分', 'lab navy');
  const midRule = rule(world, 160, 354, 1616, { color: 'gray' });
  const A = [cellOf(160, CY, '10', 1), cellOf(260, CY, '20', 2), cellOf(360, CY, '30', 3)];
  const FC = cellOf(460, CY, 'name = "lua"', null, 248);

  wipe(tf, T('t1'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('t1'), { g: 0.5 });
  A.forEach((c, i) => pop(c, T('t1') + 0.35 + i * 0.4, { from: 1.12, g: 0.45 }));
  // 下标一个一个补上：值是排着下标放进去的
  A.forEach((c, i) => fromTo(c._ix, T('t1') + 0.9 + i * 0.4, { opacity: 0 }, { opacity: 1, duration: 0.3 }));
  // 三个值一起被点亮：这一排就是数组部分
  hotAll(A, T('t1') + 1.7, T('t1') + 3.7, { keep: true });

  // t2：name 这样的字段
  pop(FC, T('t2'), { from: 1.12, g: 0.45 });
  hot(FC, T('t2', 'name') + 0.1, T('t2', 'name') + 1.6, { keep: true });

  // t3：t.name 与 t["name"] 指向同一格
  const eq = plate(432, 472, 470, 68);
  const eqLead = wire(ov, [584, 470], [584, 336], { color: 'navy', w: 2, arrow: true });
  fadeIn(eq.el, T('t3', 'name') + 0.2, { d: 0.25 });
  typeText(eq.sp, 't.name = t["name"]', T('t3', 'name') + 0.25, 12, { cursor: false, sfx: false });
  wireIn(eqLead, T('t3', 'name') + 0.9, 0.6);
  sfx('blip', T('t3', 'name'), { g: 0.4 });
  hot(FC, T('t3', 'name') + 1.5, T('t3', 'name') + 2.4);
  fadeOut(eq.el, T('t4') - 0.35, { d: 0.3 }); fadeOut(eqLead, T('t4') - 0.35, { d: 0.3 });

  // t4：t[1.0] 与 t[1] 是同一个位置
  const kP = plate(150, 472, 400, 68);
  const lA = wire(ov, [205, 470], [200, 336], { color: 'navy', w: 2, arrow: true });
  const lB = wire(ov, [300, 470], [218, 336], { color: 'navy', w: 2, arrow: true });
  fadeIn(kP.el, T('t4', '1') + 0.1, { d: 0.25 });
  typeText(kP.sp, 't[1.0]  =  t[1]', T('t4', '1') + 0.15, 12, { cursor: false, sfx: false });
  wireIn(lA, T('t4', '1') + 0.5, 0.6);
  wireIn(lB, T('t4', '1') + 1.2, 0.6);
  sfx('blip', T('t4', '1'), { g: 0.45 });
  hot(A[0], T('t4', '1') + 0.5, T('t4', '1') + 2.0);
  [lA, lB].forEach((e) => fadeOut(e, T('t5') - 0.15, { d: 0.3 }));
  fadeOut(kP.el, T('t4', '1') + 2.4, { d: 0.3 });

  // ═══ 表 u ═══════════════════════════════════════════════
  const uf = frame(world, { x: 780, y: 174, w: 660, h: 280 });
  const uBar = h('div', 'abs tb-plate tb-title', world); px(uBar, 780, 144, 660, 42);
  h('span', '', uBar, '表 u');
  fadeIn(uBar, T('t5'), { d: 0.3 });
  const U = [cellOf(830, CY, '1', 1, 110), cellOf(950, CY, '2', 2, 110), cellOf(1070, CY, '', 3, 110, 'empty'), cellOf(1190, CY, '4', 4, 110)];
  const ghost = cellOf(1310, CY, '', 5, 110, 'empty');
  ghost.style.borderStyle = 'dashed';
  wipe(uf, T('t5'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('t5'), { g: 0.45 });
  U.forEach((c, i) => pop(c, T('t5') + 0.15 + i * 0.35, { from: 1.12, g: 0.4 }));
  U.forEach((c, i) => fromTo(c._ix, T('t5') + 1.4 + i * 0.3, { opacity: 0 }, { opacity: 1, duration: 0.3 }));
  fadeIn(ghost, T('t5') + 2.0, { d: 0.3 });
  // 放进 1、2、4 的那三格
  hotAll([U[0], U[1], U[3]], T('t5') + 1.1, T('t5') + 2.3, { keep: true });

  // t6：两个版本各答一个
  const v54 = plate(1120, 374, 300, 64);
  const v55 = plate(790, 374, 300, 64);
  fadeIn(v54.el, T('t6', '5点4') + 0.05, { d: 0.25 });
  typeText(v54.sp, '5.4.9：4', T('t6', '5点4') + 0.1, 10, { cursor: false, sfx: false });
  fadeIn(v55.el, T('t6', '5点5') + 0.05, { d: 0.25 });
  typeText(v55.sp, '5.5.1：2', T('t6', '5点5') + 0.1, 10, { cursor: false, sfx: false });
  sfx('tick', T('t6', '5点4'), { g: 0.5 }); sfx('tick', T('t6', '5点5'), { g: 0.5 });
  const br2 = path(ov, 'M950,338 L950,346 L1060,346 L1060,338', 'rule', { w: 3, arrow: false });
  const br4 = path(ov, 'M1190,338 L1190,346 L1300,346 L1300,338', 'rule', { w: 3, arrow: false });
  drawIn(br2, T('t6', '5点5') + 0.4, 0.5);
  drawIn(br4, T('t6', '5点4') + 0.4, 0.5);
  hot(U[3], T('t6', '5点4') + 0.5, T('t6', '5点4') + 1.6);
  hot(U[1], T('t6', '5点5') + 0.5, T('t6', '5点5') + 1.6);

  // t7：手册只承诺「边界」
  const gEdge = define({ x: 780, y: 484, w: 780, term: '边界', text: '本例中，有值且下一格为空的位置。#u 可以返回其中任意一个。' }, T('t7'));
  sfx('blip', T('t7'), { g: 0.4 });
  // 整排都是「长度」这件事的对象
  hotAll([U[0], U[1], U[2], U[3], ghost], T('t7') + 0.3, T('t7') + 1.8);
  // 「边界」＝这个位置有值，紧挨着的下一个没有值：位置 2 与位置 3
  hotAll([U[1], U[2]], T('t7') + 2.5, T('t7') + 3.2);
  // 位置 4 与位置 5 也是这样一对
  hotAll([U[3], ghost], T('t7') + 3.7, T('t7') + 4.5);

  // t8：先横向比较两个有值的格子，再一起右移一格。虚线 5 表示越过已分配的数组。
  const hasValue = T('t8', '有值'), nextSlot = T('t8', '下一个') + 0.55;
  hotAll([U[1], U[3]], hasValue, nextSlot);
  hotAll([U[2], ghost], nextSlot, T('t9') - 0.72);
  fadeIn(ghost._ix, nextSlot - 0.22, { d: 0.24 });
  for (const slot of [U[2], ghost]) {
    const value = slot.querySelector('.v');
    value.textContent = 'nil';
    fadeIn(value, nextSlot, { d: 0.25 });
  }
  sfx('tick', T('t8', 'nil'), { g: 0.5 });
  to(br2, T('t9', '2'), { stroke: NAVY, duration: 0.4 });
  to(br4, T('t9', '2') + 0.25, { stroke: NAVY, duration: 0.4 });
  // 2 和 4 都是边界：先看 2 那一对，再看 4 那一对，并同步高亮两个版本对应的结果牌
  hotAll([U[1], U[2]], T('t9'), T('t9') + 1.0);
  hotAll([U[3], ghost], T('t9') + 1.5, T('t9') + 2.4);
  hotAll([U[1], U[3]], T('t9') + 2.9, T('t9') + 3.7);
  // 从提出边界条件起，下方两个实际回显和上方对应的格子联动。
  // 讲“有值”“下一格”时同时比较两组，两个回显恢复等权。
  const compare = [
    [T('t7') + 2.5, 2], [T('t7') + 3.7, 4], [T('t8'), 0],
    [T('t9'), 2], [T('t9') + 1.5, 4], [T('t9') + 2.9, 0],
  ];
  let t9St = -1;
  F((t) => {
    let st = 0;
    for (const [at, boundary] of compare) { if (at > t) break; st = boundary; }
    if (st === t9St) return;
    t9St = st;
    for (const [plate, answer] of [[v54, 4], [v55, 2]]) {
      const selected = !st || st === answer;
      plate.el.style.backgroundColor = selected ? NAVY : '#D0D0FF';
      plate.sp.style.color = selected ? '#FFFFFF' : NAVY;
    }
  });
  sfx('chime', T('t9', '2'), { g: 0.4 });

  // t10-t11：镜头转回表 t 的存法（v54/v55 持续留场到 t12，不再淡出又立刻淡入闪烁）
  [uf, uBar, ...U, ghost, br2, br4, gEdge].forEach((e) => fadeOut(e, T('t10'), { d: 0.4 }));
  A.forEach((c, i) => to(c, T('t11') + i * 0.08, { backgroundColor: HL, duration: 0.4 }));
  hotAll(A, T('t11') + 0.2, T('t12') - 0.15);
  hot(FC, T('t11') + 0.45, T('t12') - 0.15);
  fadeOut(v54.el, T('t12') - 0.15, { d: 0.3 }); fadeOut(v55.el, T('t12') - 0.15, { d: 0.3 });
  sfx('blip', T('t11'), { g: 0.4 });

  // ═══ t12-t13：表是唯一的数据结构机制 ═══════════════════
  const GLY = [
    { k: 'arr', t: '数组' }, { k: 'list', t: '列表' }, { k: 'set', t: '集合' },
    { k: 'rec', t: '记录' }, { k: 'tree', t: '树' }, { k: 'graph', t: '图' },
  ];
  const glyphs = GLY.map((g, i) => {
    const gx = 820 + i * 160;
    const tile = h('div', 'abs tb-tile', world); px(tile, gx - 6, 214, 132, 132);
    const sv = svg('svg', { viewBox: '0 0 120 100', width: 120, height: 100, style: 'display:block;overflow:visible' }, world);
    css(sv, { position: 'absolute', left: gx + 'px', top: '230px' });
    const st = { fill: 'none', stroke: '#FFFFFF', 'stroke-width': 3 };
    if (g.k === 'arr') { svg('rect', { x: 8, y: 28, width: 30, height: 44, ...st }, sv); svg('rect', { x: 45, y: 28, width: 30, height: 44, ...st }, sv); svg('rect', { x: 82, y: 28, width: 30, height: 44, ...st }, sv); }
    else if (g.k === 'list') { svg('rect', { x: 6, y: 8, width: 28, height: 28, ...st }, sv); svg('rect', { x: 46, y: 40, width: 28, height: 28, ...st }, sv); svg('rect', { x: 86, y: 70, width: 28, height: 28, ...st }, sv); svg('path', { d: 'M34 22 L46 48', ...st }, sv); svg('path', { d: 'M74 54 L86 78', ...st }, sv); }
    else if (g.k === 'set') { svg('circle', { cx: 34, cy: 32, r: 17, ...st }, sv); svg('circle', { cx: 84, cy: 30, r: 17, ...st }, sv); svg('circle', { cx: 60, cy: 74, r: 17, ...st }, sv); }
    else if (g.k === 'rec') { svg('rect', { x: 14, y: 10, width: 92, height: 80, ...st }, sv); svg('path', { d: 'M14 37 L106 37 M14 63 L106 63', ...st }, sv); }
    else if (g.k === 'tree') { svg('circle', { cx: 60, cy: 20, r: 13, ...st }, sv); svg('circle', { cx: 28, cy: 74, r: 13, ...st }, sv); svg('circle', { cx: 92, cy: 74, r: 13, ...st }, sv); svg('path', { d: 'M60 33 L30 62 M60 33 L90 62', ...st }, sv); }
    else { svg('circle', { cx: 32, cy: 28, r: 14, ...st }, sv); svg('circle', { cx: 88, cy: 32, r: 14, ...st }, sv); svg('circle', { cx: 58, cy: 76, r: 14, ...st }, sv); svg('path', { d: 'M46 36 L52 62 M76 42 L66 62 M32 42 L48 66', ...st }, sv); }
    const lb = txt(world, gx + 20, 356, g.t, 'lab navy');
    const lead = wire(ov, [gx + 60, 232], [742, 250], { color: 'navy', w: 1.5, arrow: true, opacity: 0.7 });
    return { sv, lb, lead, tile };
  });
  glyphs.forEach((g, i) => {
    fadeIn(g.tile, T('t12') + 0.4 + i * 1.25, { d: 0.3 });
    fadeIn(g.sv, T('t12') + 0.4 + i * 1.25, { d: 0.3 });
    fadeIn(g.lb, T('t12') + 0.4 + i * 1.25, { d: 0.3 });
    wireIn(g.lead, T('t12') + 0.6 + i * 1.25, 0.8);
  });
  sfx('tick', T('t12'), { g: 0.45 });

  // ═══ t14-t15：只用一边都不行 ═══════════════════════════
  const t14 = T('t14', '哈希');
  to(tf, t14, { height: 380, duration: 0.8, ease: 'power2.inOut' });
  A.forEach((c, i) => to(c, t14 + i * 0.08, { y: 186, duration: 0.6, ease: 'power2.inOut' }));
  to(FC, t14 + 0.24, { y: 186, duration: 0.6, ease: 'power2.inOut' });
  // 整数键下移时先让路。下一次上移期间把标注留在右侧，再归位。
  fadeIn(hashLbl, t14 + 0.75, { d: 0.35 });
  glyphs.forEach((g) => { fadeOut(g.sv, t14 - 0.25, { d: 0.3 }); fadeOut(g.lb, t14 - 0.25, { d: 0.3 }); fadeOut(g.lead, t14 - 0.25, { d: 0.3 }); fadeOut(g.tile, t14 - 0.25, { d: 0.3 }); });
  // 只用哈希表：这一排整数键被挤到下面去算哈希
  hotAll(A, t14 - 0.1, t14 + 1.3, { keep: true });
  // 说到「连着的整数下标也得算哈希」：整排键（三个整数键与 name）一起亮——它们都只能走哈希那一半
  hotAll([...A, FC], t14 + 2.0, t14 + 3.3);
  sfx('whoosh', t14, { g: 0.4 });
  const t15 = T('t15');
  to(hashLbl, t15 - 0.45, { x: 300, duration: 0.42, ease: 'power2.inOut' });
  to(hashLbl, t15 + 0.87, { x: 0, duration: 0.42, ease: 'power2.inOut' });
  A.forEach((c, i) => to(c, t15 + i * 0.08, { y: 0, duration: 0.6, ease: 'power2.inOut' }));
  sfx('whoosh', t15, { g: 0.4 });
  // 只用数组：name 没有位置
  hot(FC, T('t15', 'name'), T('t15', 'name') + 1.2);
  sfx('blip', T('t15', 'name'), { g: 0.4 });

  // ═══ t16：ltable.c 把一张表分成两半 ════════════════════
  const t16 = T('t16', 'L table 点 c');
  /* 框底落在 690：哈希节点下面那一排（「待插入的键」芯片 614–670、它的标签 630–658）要整个收在框里，
     芯片原来探出框底 4px、标签离框底只有 8px。源码摘录带与术语注解跟着下移 24px，仍与框底隔 24px */
  to(tf, t16, { width: 1680, height: 516, duration: 1.0, ease: 'power3.inOut' });
  to(tBar, t16, { width: 1680, duration: 1.0, ease: 'power3.inOut' });
  fadeIn(midRule, t16 + 0.5, { d: 0.5 });
  fadeIn(arrLbl, t16 + 0.55, { d: 0.4 });
  A.forEach((c) => to(c, t16 + 0.3, { backgroundColor: '#FFFFFF', duration: 0.4 }));
  to(FC, t16 + 0.3, { backgroundColor: '#FFFFFF', duration: 0.4 });
  sfx('whoosh', t16, { g: 0.55 });
  // 分成两半：上排的整数键在数组部分，name 落到哈希部分
  A.forEach((c) => hot(c, t16 + 1.4, t16 + 2.4));
  hot(FC, t16 + 2.5, t16 + 3.4);

  // t17：数组部分
  const gArr = define({ x: 1150, y: 228, w: 610, term: '数组部分', text: '存放密集正整数键的连续格子，从 1 开始按下标取值。' }, T('t17', '数组部分'));
  sfx('blip', T('t17', '数组部分'), { g: 0.4 });
  const tb = codeAt([
    [780, '  lu_byte lsizenode;  /* log2 of size of \'node\' array */'],
    [781, '  unsigned int asize;  /* number of slots in \'array\' array */'],
    [782, '  Value *array;  /* array part */'],
    [783, '  Node *node;'],
    [784, '  struct Table *metatable;'],
  ]);
  codeIn(tb, T('t16') + 0.15, 0.12);
  band(tb, 1, T('t16') + 1.3, T('t17') + 0.2);
  band(tb, 2, T('t17') + 0.2, T('t17') + 2.0);
  band(tb, 1, T('t17') + 2.0, T('t18') + 0.1);
  hotAll(A, T('t17') + 0.4, T('t17') + 2.4, { keep: true });
  fadeOut(tb.el, T('t18'), { d: 0.35 });

  // t18：按下标直接找到（箭头居中指在 A[2] 下标 3 正上方）
  const arrowIdx = wire(ov, [406, 200], [406, 234], { color: 'navy', w: 3, arrow: true });
  wireIn(arrowIdx, T('t18'), 0.4);
  sfx('blip', T('t18'), { g: 0.4 });
  hot(A[2], T('t18'), T('t18') + 1.1);
  fadeOut(arrowIdx, T('t19') - 0.2, { d: 0.3 });

  // t19：其余的键进哈希部分
  const gHash = define({ x: 1150, y: 386, w: 610, term: '哈希部分', text: '按哈希值定位，next 串起冲突节点' }, T('t19', '哈希部分'));
  sfx('blip', T('t19', '哈希部分'), { g: 0.4 });
  const nameNode = nodeOf(NX, NY, 0);
  nameNode.set(0, { key: 'name' });
  nodeIn(nameNode, T('t19', '哈希部分') + 0.1);
  hot(nameNode.el, T('t19', '哈希部分') + 0.2, T('t20') - 0.1);
  fadeOut(FC, T('t19', '哈希部分') + 0.05, { d: 0.35 });
  sfx('pop', T('t19', '哈希部分') + 0.1, { g: 0.45 });
  fadeOut(gArr, T('t21') - 0.4, { d: 0.4 });

  // ═══ t20-t21：节点的样子 ═══════════════════════════════
  const pows = plate(380, 364, 680, 52);
  fadeIn(pows.el, T('t20'), { d: 0.25 });
  typeText(pows.sp, '1 · 2 · 4 · 8 · 16 · 32', T('t20') + 0.05, 8, { cursor: false, sfx: false });
  sfx('tick', T('t20'), { g: 0.5 });
  hot(nameNode.el, T('t20') + 1.4, T('t20') + 2.6);
  fadeOut(pows.el, T('t21') - 0.15, { d: 0.3 });

  const anKey = txt(world, 434, 428, '键', 'lab navy');
  const anVal = txt(world, 434, 498, '值', 'lab navy');
  const anNext = txt(world, 434, 568, 'next 偏移', 'lab navy');
  const lk1 = wire(ov, [422, 444], [322, 480], { color: 'navy', w: 2, arrow: true });
  const lk2 = wire(ov, [422, 514], [340, 544], { color: 'navy', w: 2, arrow: true });
  const lk3 = wire(ov, [422, 584], [274, 588], { color: 'navy', w: 2, arrow: true });
  const cbStruct = codeAt([
    [754, '    TValuefields;  /* fields for value */'],
    [755, '    lu_byte key_tt;  /* key type */'],
    [756, '    int next;  /* for chaining */'],
    [757, '    Value key_val;  /* key value */'],
  ]);
  codeIn(cbStruct, T('t21'), 0.12);
  band(cbStruct, 0, T('t21') + 0.2, T('t21') + 1.4);
  band(cbStruct, 1, T('t21') + 1.4, T('t21') + 2.6);
  band(cbStruct, 2, T('t21') + 2.6, T('t22') + 0.2);
  [anKey, anVal, anNext].forEach((e, i) => fadeIn(e, T('t21', 'next') + i * 0.35, { d: 0.35 }));
  wireIn(lk1, T('t21', 'next') + 0.4, 0.7);
  wireIn(lk2, T('t21', 'next') + 0.8, 0.7);
  wireIn(lk3, T('t21', 'next') + 1.2, 0.7);
  sfx('blip', T('t21', 'next'), { g: 0.4 });
  fadeOut(cbStruct.el, T('t22'), { d: 0.35 });

  // ═══ t22：主位置 ═══════════════════════════════════════
  const gMain = define({ x: 1150, y: 396, w: 610, term: '主位置', text: '按键的哈希值算出的起始节点。查找从这里沿链继续。' }, T('t22', '主位置'));
  sfx('blip', T('t22', '主位置'), { g: 0.4 });
  fadeOut(gHash, T('t21') - 0.3, { d: 0.35 });
  const mainMark = path(ov, 'M152,412 L152,406 L354,406 L354,412', 'navy', { w: 3, arrow: false });
  drawIn(mainMark, T('t22', '主位置') + 0.15, 0.4);
  hot(nameNode.el, T('t22') + 0.5, T('t22') + 2.6);
  fadeOut(mainMark, T('t23') - 0.2, { d: 0.3 });

  // ═══ t23-t24：两类键怎么找到主位置 ═════════════════════
  const cbHash = codeAt([
    [145, 'static Node *hashint (const Table *t, lua_Integer i) {'],
    [146, '  lua_Unsigned ui = l_castS2U(i);'],
    [147, '  if (ui <= cast_uint(INT_MAX))'],
    [148, '    return gnode(t, cast_int(ui) % cast_int((sizenode(t)-1) | 1));'],
    [149, '  else'],
  ]);
  codeIn(cbHash, T('t23', '短字符串'), 0.12);
  band(cbHash, 0, T('t23', '短字符串') + 0.3, T('t23', '短字符串') + 1.5);
  // 整数键的走法：签名 → 转成无符号 → 取余数，逐行走到 t24 的落点
  band(cbHash, 1, T('t23', '短字符串') + 1.5, T('t24') + 0.2);
  band(cbHash, 3, T('t24') + 0.2, T('t25') + 0.2);
  const lStr = txt(world, 1150, 250, '短字符串键', 'lab navy');
  const lInt = txt(world, 1150, 330, '整数键', 'lab navy');
  fadeIn(lStr, T('t23', '短字符串'), { d: 0.35 });
  fadeIn(lInt, T('t24', '整数'), { d: 0.35 });
  sfx('tick', T('t23', '短字符串'), { g: 0.45 });
  sfx('tick', T('t24', '整数'), { g: 0.45 });
  fadeOut(cbHash.el, T('t25') - 0.35, { d: 0.35 });

  // t25：1.0 查表前先变成整数
  const cbFlt = codeAt([
    [1030, '    case LUA_VNUMFLT: {'],
    [1031, '      lua_Integer k;'],
    [1032, '      if (luaV_flttointeger(fltvalue(key), &k, F2Ieq)) /* integral index? */'],
    [1033, '        return luaH_getint(t, k, res);  /* use specialized version */'],
  ]);
  codeIn(cbFlt, T('t25', '1点0') - 0.1, 0.12);
  band(cbFlt, 2, T('t25', '1点0') + 0.3, T('t25', '1点0') + 1.8);
  band(cbFlt, 3, T('t25', '1点0') + 1.8, T('t26') + 0.2);
  const conv = plate(1150, 236, 300, 64);
  fadeIn(conv.el, T('t25', '1点0') + 0.2, { d: 0.25 });
  typeText(conv.sp, '1.0 → 1', T('t25', '1点0') + 0.25, 8, { cursor: false, sfx: false });
  sfx('blip', T('t25', '1点0'), { g: 0.45 });
  hot(A[0], T('t25', '1点0') + 1.8, T('t25', '1点0') + 3.0);
  fadeOut(conv.el, T('t26') - 0.2, { d: 0.3 });
  fadeOut(lStr, T('t25') - 0.2, { d: 0.3 }); fadeOut(lInt, T('t25') - 0.2, { d: 0.3 });
  fadeOut(cbFlt.el, T('t26'), { d: 0.35 });

  // t26：于是落在同一个位置
  const kP2 = plate(1136, 240, 380, 64);
  fadeIn(kP2.el, T('t26', '1') + 0.1, { d: 0.25 });
  typeText(kP2.sp, 't[1.0] = t[1]', T('t26', '1') + 0.15, 12, { cursor: false, sfx: false });
  const lC = path(ov, 'M1210,306 Q720,348 200,336', 'navy', { w: 2, arrow: true });
  const lD = path(ov, 'M1390,306 Q800,352 216,336', 'navy', { w: 2, arrow: true });
  wireIn(lC, T('t26', '1') + 0.5, 0.7);
  wireIn(lD, T('t26', '1') + 1.3, 0.7);
  sfx('blip', T('t26', '1'), { g: 0.45 });
  hot(A[0], T('t26', '1') + 0.5, Tend('t26') - 0.35);
  let kp2Sw = null;
  F((t) => {
    const on = t >= Tend('t26') - 1.1 && t < T('t27') - 0.15;
    if (on === kp2Sw) return;
    kp2Sw = on;
    kP2.el.style.backgroundColor = on ? '#D0D0FF' : NAVY;
    kP2.sp.style.color = on ? NAVY : '#FFFFFF';
  });
  [lC, lD].forEach((e) => fadeOut(e, T('t27') - 0.15, { d: 0.3 }));
  fadeOut(kP2.el, T('t27') + 1.1, { d: 0.3 });
  fadeOut(gMain, T('t27') - 0.2, { d: 0.35 });
  [anKey, anVal, anNext, lk1, lk2, lk3].forEach((e) => fadeOut(e, T('t27') - 0.2, { d: 0.3 }));

  // ═══ t28 起：8 个节点的哈希部分 ════════════════════════
  const nodes = [];
  for (let i = 0; i < 8; i++) nodes.push(nodeOf(NX + i * (NW + NG), NY, i));
  nodes.forEach((n, i) => nodeIn(n, T('t28') + i * 0.18));
  fadeOut(nameNode.el, T('t28') - 0.1, { d: 0.3 });
  to(nameNode.ix, T('t28') - 0.1, { opacity: 0, duration: 0.3 });
  sfx('whoosh', T('t28'), { g: 0.45 });
  // 单独演示八节点哈希表时，收起上一张表的 10、20、30，避免被看作本次插入的数据。
  A.forEach((c) => { fadeOut(c, T('t28'), { d: 0.45 }); to(c._ix, T('t28'), { opacity: 0, duration: 0.3 }); });
  to(arrLbl, T('t28'), { opacity: 0, duration: 0.3 });

  // 算式栏：一块深蓝板，写着此刻的算式；换一条算式时整块换掉
  const calc = h('div', 'abs tb-calc', world); px(calc, 380, 364, 820, 42);
  const calcSp = h('span', '', calc, '');
  const calcEv = [];
  const setCalc = (t, s) => calcEv.push([t, s]);
  F((t) => {
    let i = -1, t0 = 0;
    for (let k = 0; k < calcEv.length; k++) if (calcEv[k][0] <= t) { i = k; t0 = calcEv[k][0]; }
    if (i < 0) { calc.style.opacity = '0'; if (calcSp.innerHTML !== '') calcSp.innerHTML = ''; return; }
    const more = i + 1 < calcEv.length;
    const next = more ? calcEv[i + 1][0] : Infinity;
    const age = t - t0;
    // 算式一次就给全。换算式时只在原位交替文字，整块底板不会反复熄灭。
    const cur = calcEv[i][1];
    const showText = Math.min(1, age / 0.2, (next - t) / 0.18);
    calc.style.opacity = String(clamp((t - calcEv[0][0]) / 0.35));
    calcSp.style.opacity = showText.toFixed(3);
    if (calcSp.textContent !== cur) calcSp.textContent = cur;
  });

  // t27-t32：为什么除数是 7
  setCalc(T('t27'), '主位置相同');
  setCalc(T('t28'), '8 个节点');
  setCalc(T('t29'), '除数 = 节点数 − 1 = 7');
  const cbMod = codeAt([
    [108, '/*'],
    [109, '** for other types, it is better to avoid modulo by power of 2, as'],
    [110, '** they can have many 2 factors.'],
    [111, '*/'],
    [112, '#define hashmod(t,n)\t(gnode(t, ((n) % ((sizenode(t)-1u)|1u))))'],
  ]);
  codeIn(cbMod, T('t30', '因子') - 0.2, 0.12);
  band(cbMod, 4, T('t30', '因子') + 0.2, T('t31') + 0.2);
  band(cbMod, 1, T('t31') + 0.2, T('t31') + 1.4);
  band(cbMod, 2, T('t31') + 1.4, T('t31') + 2.9);
  // 「所以换成奇数」：宏里那个 |1u
  band(cbMod, 4, T('t31') + 2.9, T('t32') + 0.2);
  setCalc(T('t30'), '余数集中');
  setCalc(T('t31'), '改用奇数作除数');
  sfx('blip', T('t30', '因子'), { g: 0.45 });
  fadeOut(cbMod.el, T('t32') - 0.25, { d: 0.35 });
  setCalc(T('t32'), '主位置 = 键 mod 7');
  // 8 个节点摆好之后，整排点一次：这就是哈希部分的全部位置
  hotAll(nodes.map((n) => n.el), T('t28') + 1.6, T('t29') + 0.3);
  // t29 说到「8 个节点就是 7」：8 个节点再整排亮一次，除数就是从它们数出来的
  hotAll(nodes.map((n) => n.el), T('t29', '8'), T('t29', '7') + 0.4);
  sfx('tick', T('t29', '8'), { g: 0.4 });
  // 除数 7：大字
  const seven = plate(1240, 198, 220, 140);
  seven.sp.style.fontSize = '112px';
  fadeIn(seven.el, T('t29') + 0.6, { d: 0.25 });
  typeText(seven.sp, '7', T('t29') + 0.65, 4, { cursor: false, sfx: false });
  fadeOut(seven.el, T('t30') + 0.2, { d: 0.3 });

  // 插入用的动作：把键放进某个节点
  const putKey = (n, key, t) => {
    n.set(t, { key: String(key) });
    sfx('pop', t, { g: 0.45 });
  };
  const setNext = (n, off, t) => { n.set(t, { next: 'next ' + off }); };

  // t33：放入 3
  const t33 = T('t33');
  setCalc(t33, '3 mod 7 = 3');
  putKey(nodes[3], 3, t33 + 0.3);
  hot(nodes[3].el, t33 + 0.3, t33 + 2.0, { keep: true });

  // t34-t38：10 撞上 3
  const t34 = T('t34');
  const t35 = T('t35');
  setCalc(t34, '10 mod 7 = 3');
  sfx('error', t34 + 0.2, { g: 0.3 });
  const cbOwn = codeAt([
    [883, '      if (gnext(mp) != 0)'],
    [884, '        gnext(f) = cast_int((mp + gnext(mp)) - f);  /* chain new position */'],
    [885, '      else lua_assert(gnext(f) == 0);'],
    [886, '      gnext(mp) = cast_int(f - mp);'],
    [887, '      mp = f;'],
  ]);
  codeIn(cbOwn, t34 + 0.25, 0.12);
  band(cbOwn, 0, t34 + 0.8, t34 + 1.9);
  band(cbOwn, 1, t34 + 1.9, t35 + 0.2);
  band(cbOwn, 3, t35 + 0.2, T('t36') + 0.2);
  setCalc(T('t35'), '3 占主位置');
  hot(nodes[3].el, T('t35') + 0.3, T('t35') + 1.6);

  // t36：空节点从表尾往前找 → 找到 7 号（箭头向上指入 7 号节点底边）
  const t36 = T('t36');
  const scanX = NX + 7 * (NW + NG) + NW / 2;
  const scan = path(ov, 'M' + scanX + ',658 L' + scanX + ',610', 'navy', { w: 4, arrow: true });
  drawIn(scan, t36 - 0.2, 0.4);
  sfx('tick', t36, { g: 0.5 });
  putKey(nodes[7], 10, t36 + 1.4);
  setCalc(t36 + 1.4, '10 → 7 号');
  hot(nodes[7].el, t36 + 1.4, t36 + 2.8);
  fadeOut(scan, T('t37') - 0.2, { d: 0.3 });

  // t37：3 号的 next 记下 4
  const t37 = T('t37');
  setCalc(t37, '3 号的 next = 4');
  setNext(nodes[3], 4, t37 + 0.3);
  const ARC_Y = NY + NH, ARC_B = 64;
  const arc37 = wire(ov, [NX + 3 * (NW + NG) + 40, ARC_Y], [NX + 7 * (NW + NG) + 40, ARC_Y], { color: 'navy', w: 3, bend: ARC_B, arrow: false });
  drawIn(arc37, t37 + 0.4, 0.6);
  sfx('blip', t37 + 0.3, { g: 0.5 });
  hot(nodes[3].el, t37 + 0.4, t37 + 1.8);
  hot(nodes[7].el, t37 + 2.06, T('t38') - 0.22);

  // t38：找 10 时先到 3 号，再沿 next 走到 7 号
  const t38 = T('t38');
  setCalc(t38, '查 10：3 号 → 7 号');
  const marker = svg('circle', { r: 22, fill: NAVY }, ov);
  const walkAt = (t, i, j, t0, t1) => {
    const x1 = NX + i * (NW + NG) + 40, x2 = NX + j * (NW + NG) + 40, y = ARC_Y;
    const cx = (x1 + x2) / 2, cy = y + ARC_B;
    const k = clamp((t - t0) / (t1 - t0), 0, 1), u = 1 - k;
    return [u * u * x1 + 2 * u * k * cx + k * k * x2, u * u * y + 2 * u * k * cy + k * k * y];
  };
  F((t) => {
    let p = null;
    if (t >= t38 && t <= Tend('t38') + 0.1) p = walkAt(t, 3, 7, t38, Tend('t38') - 0.15);
    else if (t >= t49 && t <= Tend('t49') + 0.1) p = walkAt(t, 0, 5, t49, Tend('t49') - 0.15);
    marker.setAttribute('opacity', p ? '1' : '0');
    marker.setAttribute('cx', p ? p[0].toFixed(1) : '0');
    marker.setAttribute('cy', p ? p[1].toFixed(1) : '0');
  });
  sfx('blip', t38, { g: 0.5 });
  hot(nodes[7].el, t38 + 0.8, t38 + 3.0);

  // t39-t42：0 与 7
  const t39 = T('t39');
  setCalc(t39, '0 mod 7 = 0');
  putKey(nodes[0], 0, t39 + 0.2);
  hot(nodes[0].el, t39 + 0.2, t39 + 1.4);

  const t40 = T('t40');
  setCalc(t40, '7 mod 7 = 0');
  sfx('error', t40 + 0.2, { g: 0.3 });
  hot(nodes[0].el, t40 + 0.2, t40 + 1.2);

  const t41 = T('t41');
  setCalc(t41, '7 → 6 号：借住');
  putKey(nodes[6], 7, t41 + 0.3);
  hot(nodes[6].el, t41 + 0.3, t41 + 1.5);
  sfx('pop', t41 + 0.3, { g: 0.45 });

  const t42 = T('t42');
  setCalc(t42, '0 号的 next = 6');
  setNext(nodes[0], 6, t42 + 0.2);
  const arc42 = wire(ov, [NX + 0 * (NW + NG) + 40, ARC_Y], [NX + 6 * (NW + NG) + 40, ARC_Y], { color: 'navy', w: 3, bend: ARC_B, arrow: false });
  drawIn(arc42, t42 + 0.3, 0.6);
  sfx('blip', t42 + 0.2, { g: 0.5 });
  hot(nodes[0].el, t42 + 0.2, t42 + 1.4);

  // t43-t47：6 来了，7 让位
  const t43 = T('t43');
  const t44 = T('t44');
  setCalc(t43, '6 mod 7 = 6');
  sfx('error', t43 + 0.2, { g: 0.3 });
  const cbMove = codeAt([
    [869, '    if (othern != mp) {  /* is colliding node out of its main position? */'],
    [870, '      /* yes; move colliding node into free position */'],
    [871, '      while (othern + gnext(othern) != mp)  /* find previous */'],
    [872, '        othern += gnext(othern);'],
    [873, '      gnext(othern) = cast_int(f - othern);  /* rechain to point to \'f\' */'],
  ]);
  codeIn(cbMove, t43 - 0.1, 0.12);
  band(cbMove, 0, t43 + 0.3, t43 + 1.4);
  band(cbMove, 2, t43 + 1.4, t44 + 0.2);
  band(cbMove, 4, t44 + 0.2, T('t45') + 0.2);
  fadeOut(cbOwn.el, t43 - 0.7, { d: 0.3 });
  setCalc(T('t44'), '7 从 0 号找');
  hot(nodes[6].el, T('t44') + 0.2, T('t44') + 1.4);

  const t45 = T('t45');
  setCalc(t45, '7 → 5 号');
  // 7 从 6 号搬到 5 号：在 t45 准时起飞，到达 5 号（t45+0.55）才写入并收走芯片
  const chip = h('div', 'abs tb-cell solid', world);
  px(chip, NX + 6 * (NW + NG) + 44, NY + 36, 104, 68);
  h('span', '', chip, '7');
  fromTo(chip, t45 - 0.12, { autoAlpha: 0, x: 0, y: 0 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.12 });
  fromTo(chip, t45, { x: 0, y: 0 }, { x: -(NW + NG), y: 0, duration: 0.55, ease: 'power2.inOut', immediateRender: false });
  sfx('whoosh', t45, { g: 0.45 });
  nodes[6].set(t45 - 0.12, { key: '' });
  nodes[5].set(t45 + 0.55, { key: '7' });
  fadeOnly(chip, t45 + 0.55, 0.18);
  hot(nodes[5].el, t45 + 0.58, t45 + 2.0);

  const t46 = T('t46');
  setCalc(t46, '0 号的 next = 5');
  nodes[0].set(t46 + 0.2, { next: 'next 5' });
  fadeOut(arc42, t46 + 0.2, { d: 0.25 });
  const arc46 = wire(ov, [NX + 0 * (NW + NG) + 40, ARC_Y], [NX + 5 * (NW + NG) + 40, ARC_Y], { color: 'navy', w: 3, bend: ARC_B, arrow: false });
  arc46.style.opacity = '0';
  fromTo(arc46, t46 + 0.3, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  sfx('blip', t46 + 0.2, { g: 0.5 });
  hot(nodes[0].el, t46 + 0.2, t46 + 1.4);

  const t47 = T('t47');
  setCalc(t47, '6 → 6 号');
  putKey(nodes[6], 6, t47);
  hot(nodes[6].el, t47, t47 + 1.2);

  // t48-t49：借住的人让位；每个键都有一条链
  const t48 = T('t48');
  setCalc(t48, '借位要让位');
  sfx('blip', t48, { g: 0.45 });
  hotAll([nodes[5].el, nodes[6].el], t48 + 0.2, t48 + 1.4);

  const t49 = T('t49');
  setCalc(t49, '每个键：主位置 → 一条链');
  sfx('chime', t49, { g: 0.4 });
  hot(nodes[0].el, t49 + 0.2, t49 + 2.0);
  hot(nodes[5].el, t49 + 2.6, t49 + 4.0);

  // ═══ t50-t60：8 个节点装满 → 重新散列 ═════════════════════
  const t50 = T('t50');
  setCalc(t50, '再放入 1、2、4');
  putKey(nodes[1], 1, t50 + 0.5);
  putKey(nodes[2], 2, t50 + 1.2);
  putKey(nodes[4], 4, t50 + 1.9);
  hot(nodes[1].el, t50 + 0.5, t50 + 1.5);
  hot(nodes[2].el, t50 + 1.2, t50 + 2.2);
  hot(nodes[4].el, t50 + 1.9, t50 + 2.9);

  // t51：放入 5 时没有空节点了
  const t51 = T('t51');
  setCalc(t51, '插入 5');
  hot(nodes[5].el, t51 + 0.4, t51 + 1.6);
  sfx('error', t51 + 0.4, { g: 0.3 });
  // 八个位置一个一个亮过去：没有空的了
  hotAll(nodes.map((n) => n.el), t51 + 1.3, t51 + 2.1, { keep: true });
  // 这个键谁也没住下：它单独待着，数键的时候算它一份
  const x5 = h('div', 'abs tb-cell solid', world);
  px(x5, NX + 5 * (NW + NG), 618, 92, 54);
  h('span', '', x5, '5');
  fadeIn(x5, t51 + 1.0, { d: 0.3 });
  const x5l = txt(world, NX + 5 * (NW + NG) + 112, 632, '待插入的键', 'lab navy');
  fadeIn(x5l, t51 + 1.2, { d: 0.3 });

  // t52：整张表要重新散列
  const t52 = T('t52');
  setCalc(t52, '重新散列');
  const gRe = define({ x: 140, y: 724, w: 1240, term: '重新散列', text: '重分数组和哈希空间' }, t52 - 1.46);
  sfx('whoosh', t52, { g: 0.5 });
  // 重新散列：八个键依次退淡；0 号键留到哈希部分，在 t59 恢复全不透明以便清晰高亮
  nodes.forEach((n, i) => dim(n.k, t52 + 0.3 + i * 0.13, i === 0 ? T('t59') : Infinity, DIMT));
  fadeOut(gRe, T('t53') - 0.35, { d: 0.3 });
  nodes[0].set(t52, { next: '' });
  nodes[3].set(t52, { next: '' });
  fadeOut(arc37, t52 - 0.3, { d: 0.3 });
  fadeOut(arc46, t52 - 0.3, { d: 0.3 });

  // t53：先数一遍所有的整数键
  const t53 = T('t53');
  setCalc(t53, '含 5 共 9 个键');
  const cbRehash = codeAt([
    [770, '  ct.total = 1;  /* count extra key */'],
    [771, '  if (ttisinteger(ek))'],
    [772, '    countint(ivalue(ek), &ct);  /* extra key may go to array */'],
    [773, '  numusehash(t, &ct);  /* count keys in hash part */'],
    [774, '  if (ct.na == 0) {'],
  ]);
  codeIn(cbRehash, t53, 0.12);
  band(cbRehash, 2, t53 + 0.5, t53 + 1.7);
  band(cbRehash, 3, t53 + 1.7, T('t54') + 0.2);
  fadeOut(cbMove.el, t52 - 1.91, { d: 0.3 });
  // 数整数键：一个节点一个键，挨个点过去 —— 点完就退条，八个节点不再一直亮着
  nodes.forEach((n, i) => hot(n.el, t53 + 0.2 + i * 0.45, t53 + 0.2 + i * 0.45 + 0.8));

  // t54：数组的大小在 2 的幂里挑
  const t54 = T('t54');
  setCalc(t54, '候选：1 · 2 · 4 · 8 · 16 · 32');
  // 旧的三个值格退场：数组部分要重新挑大小
  to(arrLbl, t54 - 0.35, { opacity: 1, duration: 0.3 });
  const cand = [1, 2, 4, 8, 16, 32].map((v, i) => {
    const c = cell(world, { x: 160 + i * 120, y: CY, w: 104, h: CH, text: String(v) });
    fadeIn(c, t54 + i * 0.16, { d: 0.3 });
    return c;
  });
  // 候选一个一个被摆上桌
  cand.forEach((c, i) => hot(c, t54 + 0.2 + i * 0.28, T('t56') - 0.2, { keep: true }));

  // t55：一个哈希节点约是数组一格的 3 倍
  const t55 = T('t55');
  setCalc(t55, '1 节点 ≈ 3 格');
  const cbX = codeAt([
    [431, "** hash nodes. (A hash node uses ~3 times more memory than an array"],
    [432, "** entry: Two values plus 'next' versus one value.) Evaluate with size_t"],
    [433, '** to avoid overflows.'],
    [434, '*/'],
    [435, '#define arrayXhash(na,nh)\t(cast_sizet(na) <= cast_sizet(nh) * 3)'],
  ]);
  codeIn(cbX, t55, 0.12);
  band(cbX, 4, t55 + 0.4, t55 + 1.6);
  band(cbX, 0, t55 + 1.6, T('t56') + 0.2);
  band(cbX, 4, T('t56') + 0.2, T('t57') + 0.2);
  fadeOut(cbRehash.el, t54 - 0.4, { d: 0.3 });

  // t56：落在范围里的整数键至少要占三分之一
  const t56 = T('t56');
  setCalc(t56, '16 ≤ 3 × 8 = 24');
  hot(cand[4], t56 + 0.2, t56 + 1.8);
  setCalc(t56 + 2.0, '保留 16 格');
  // 超出 24 的下一个候选是 32，比较后收起，留住合适的容量 16。
  const rejected = slab3d(world, { x: 1240, y: 255, w: 351, h: 78, d: 10, text: '32 > 24', size: 34, theme: 'ink' });
  show(rejected.el, t56 + 1.65, { y: 22, d: 0.58 });
  fadeOut(rejected.el, T('t57') - 0.56, { d: 0.43 });
  dim(cand[5], t56 + 2.0, Infinity, DIMT);

  // t57：数组部分 16 格，1 到 7 和 10 搬了进去
  const t57 = T('t57');
  setCalc(t57, '数组部分 16 格');
  // 把算式放到数组格上方，给哈希节点和数组之间的迁移让路。
  to(calc, t57 - 0.3, { y: -172, duration: 0.3 });
  to(calc, T('t58') - 0.3, { y: 0, duration: 0.3 });
  cand.forEach((c) => fadeOut(c, t57 - 0.35, { d: 0.3 }));
  const arr16 = [], idx16 = [];
  for (let i = 0; i < 16; i++) {
    const c = cell(world, { x: 160 + i * 100, y: CY, w: 92, h: CH, text: '' });
    const ix = h('div', 'tb-ix', c, String(i + 1));
    ix.style.opacity = '0';
    fadeIn(c, t57, { d: 0.35 });
    arr16.push(c); idx16.push(ix);
  }
  // 键从节点飞进数组：t0 起飞，t0+0.8 落地后才写入格子并收走芯片
  const MOVE = [[1, 1], [2, 2], [3, 3], [4, 4], [6, 6], [5, 7], [7, 10]];
  const landT = {};
  MOVE.forEach(([ni, key], i) => {
    const sx = NX + ni * (NW + NG) + 44, sy = NY + 36;
    const dx = 160 + (key - 1) * 100, dy = CY;
    const chip = h('div', 'abs tb-cell solid', world);
    px(chip, sx, sy, 92, CH);
    h('span', '', chip, String(key));
    const t0 = t57 + 0.36 + i * 0.22;
    to(nodes[ni].ix, t0 - 0.22, { opacity: 0, duration: 0.2 });
    nodes[ni].set(t0, { key: '' });
    hot(nodes[ni].el, t0, t0 + 0.8);
    // 入场只管透明度。若同时把 x/y 锁在原点，倒放时会覆盖下面的飞行位置。
    fromTo(chip, t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 });
    fromTo(chip, t0, { x: 0, y: 0 }, { x: dx - sx, y: dy - sy, duration: 0.8, ease: 'power2.inOut', immediateRender: false });
    fadeOnly(chip, t0 + 0.8, 0.12);
    keyed(arr16[key - 1].querySelector('.v')).at(t0 + 0.8, { html: String(key) });
    landT[key] = t0 + 0.82;
    sfx('tick', t0 + 0.8, { g: 0.4 });
  });
  // 新键 5：重新散列以后落进数组部分（单段确定性起飞 → 落地）
  {
    // 从插入失败时就存在的键要在新数组上方飞行，落格时才交还给数组。
    world.appendChild(x5);
    const t0 = t57 + 2.55;
    fromTo(x5, t0 - 0.5, { x: 0, y: 0 }, { x: 560 - (NX + 5 * (NW + NG)), y: CY - 618, duration: 0.75, ease: 'power2.inOut', immediateRender: false });
    fadeOnly(x5, t0 + 0.25, 0.14);
    keyed(arr16[4].querySelector('.v')).at(t0 + 0.25, { html: '5' });
    landT[5] = t0 + 0.28;
    fadeOut(x5l, t0 - 0.6, { d: 0.3 });
    sfx('tick', t0 + 0.25, { g: 0.4 });
  }
  // 搬进来的 8 个键所在的格子一起亮起来：1 到 7 与 10
  hotAll([1, 2, 3, 4, 5, 6, 7, 10].map((k) => arr16[k - 1]), t57 + 3, t57 + 4.1);

  // t58：16 格里有 8 个键
  const t58 = T('t58');
  for (let k = 1; k <= 16; k++) {
    const t = landT[k] != null ? landT[k] : t58 + (k % 8) * 0.06;
    fromTo(idx16[k - 1], t, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  }
  setCalc(t58, '16 格里有 8 个键');
  [0,1,2,3,4,5,6,9].forEach((idx, i) => hot(arr16[idx], t58 + 0.32 + i * 0.16, T('t59') - 0.25));
  // 放在 arrLbl 同行右侧，彻底清开顶部标题条 tBar（144..186）与下方格顶下标（238..266）
  const cntLbl = plate(1320, 192, 420, 38);
  cntLbl.sp.style.fontSize = '28px';
  fadeIn(cntLbl.el, t58 + 0.1, { d: 0.25 });
  typeText(cntLbl.sp, '8 个键 / 16 格', t58 + 0.15, 10, { cursor: false, sfx: false });

  // t59：剩 1 个节点
  const t59 = T('t59');
  setCalc(t59, '哈希部分只剩 1 个节点');
  nodes.forEach((n, i) => {
    if (i === 0) return;
    fadeOut(n.el, t59 + 0.2 + i * 0.08, { d: 0.3 });
  });
  hot(nodes[0].el, t59 + 0.9, t59 + 2.4);

  // t60：数组部分从 1 开始，0 进不去（只点亮真正有值的 8 格：1..7 与 10，并在 t61 结束）
  const t60 = T('t60');
  setCalc(t60, '键 0 留在哈希区');
  const brRange = path(ov, 'M160,336 L160,346 L1752,346 L1752,336', 'navy', { w: 3, arrow: false });
  drawIn(brRange, t60, 0.5);
  [0, 1, 2, 3, 4, 5, 6, 9].forEach((idx, k) => hot(arr16[idx], t60 + 0.2 + k * 0.12, T('t61') - 0.15));
  hot(nodes[0].el, T('t60', '0') - 0.1, T('t61') - 0.15);
  fadeOut(brRange, T('t64'), { d: 0.3 });

  // ═══ t61-t63：字符串键落在哪个节点（放入 tf 下半右侧空白区，彻底消除 1420×330 空白空洞） ═══
  const t61 = T('t61');
  setCalc(t61, '字符串键：看哈希值');
  const cbStr = codeAt([
    [217, '  stringtable *tb = &g->strt;'],
    [218, '  unsigned int h = luaS_hash(str, l, g->seed);'],
    [219, '  TString **list = &tb->hash[lmod(h, tb->size)];'],
  ]);
  codeIn(cbStr, t61, 0.12);
  band(cbStr, 1, t61 + 0.4, t61 + 1.6);
  band(cbStr, 2, t61 + 1.6, T('t62') + 0.2);
  fadeOut(cbX.el, t57 - 0.35, { d: 0.3 });   /* 搬键之前源码带先退场：16 格这一排要看得清 */

  const shKey = slab3d(world, { x: 420, y: 444, w: 180, h: 60, d: 12, theme: 'lav', text: '"name"', size: 30 });
  const shFn = slab3d(world, { x: 670, y: 444, w: 460, h: 60, d: 12, theme: 'white', text: 'luaS_hash(str, l, seed)', size: 28 });
  const shOut = slab3d(world, { x: 1200, y: 444, w: 280, h: 60, d: 12, theme: 'navy', text: '哈希值 → 节点', size: 28 });
  const shW1 = wire(ov, [614, 474], [666, 474], { color: 'navy', w: 2.5 });
  const shW2 = wire(ov, [1144, 474], [1196, 474], { color: 'navy', w: 2.5 });
  fadeIn(shKey.el, t61 + 0.15, { d: 0.3 });
  wireIn(shW1, t61 + 0.45, 0.35);
  fadeIn(shFn.el, t61 + 0.65, { d: 0.3 });
  wireIn(shW2, t61 + 1.2, 0.35);
  fadeIn(shOut.el, t61 + 1.45, { d: 0.3 });

  const t62 = T('t62');
  setCalc(t62, '种子 = 内存地址 + 时间');
  const cbSeed = codeAt([
    [1172, '  time_t t = time(NULL);'],
    [1173, '  char *b = (char*)buff;'],
    [1174, "  addbuff(b, b);  /* local variable's address */"],
    [1175, '  addbuff(b, t);  /* time */'],
  ]);
  codeIn(cbSeed, t62, 0.12);
  band(cbSeed, 2, t62 + 0.4, t62 + 1.7);
  band(cbSeed, 3, t62 + 1.7, T('t63') + 0.2);
  fadeOut(cbStr.el, t62 - 0.7, { d: 0.3 });

  const sdAddr = slab3d(world, { x: 420, y: 562, w: 290, h: 58, d: 12, theme: 'sheet', text: '栈变量地址 &buff', size: 28 });
  const sdPlus = txt(world, 732, 574, '+', 'lab navy');
  const sdTime = slab3d(world, { x: 774, y: 562, w: 290, h: 58, d: 12, theme: 'sheet', text: '启动时间 time()', size: 28 });
  const sdSeed = slab3d(world, { x: 1134, y: 562, w: 230, h: 58, d: 12, theme: 'lav', text: 'g->seed', size: 30 });
  const sdW1 = wire(ov, [1078, 591], [1130, 591], { color: 'navy', w: 2.5 });
  const sdW2 = path(ov, 'M1220,556 L1220,530 L980,530 L980,510', 'navy', { w: 2.5 });
  fadeIn(sdAddr.el, t62 + 0.2, { d: 0.3 });
  fadeIn(sdPlus, t62 + 0.65, { d: 0.25 });
  fadeIn(sdTime.el, t62 + 0.85, { d: 0.3 });
  wireIn(sdW1, t62 + 1.45, 0.35);
  fadeIn(sdSeed.el, t62 + 1.65, { d: 0.3 });
  wireIn(sdW2, t62 + 2.05, 0.45);

  // t63：同一个字符串键，两次运行可能落在不同的节点（放在 tf 下半右侧 y: 446..608）
  const t63 = T('t63');
  setCalc(t63, '同一键，位置可变');
  fadeOut(cbSeed.el, t63 - 0.6, { d: 0.3 });
  [shKey.el, shFn.el, shOut.el, shW1, shW2, sdAddr.el, sdPlus, sdTime.el, sdSeed.el, sdW1, sdW2].forEach((e) => fadeOut(e, t63 - 0.35, { d: 0.28 }));
  const miniRow = (y, pos, label, d) => {
    const parts = [];
    const g = txt(world, 416, y + 10, label, 'lab navy');
    fadeIn(g, d, { d: 0.3 });
    parts.push(g);
    for (let i = 0; i < 8; i++) {
      const b = cell(world, { x: 536 + i * 84, y, w: 76, h: 52, text: '', cls: 'solid' });
      fadeIn(b, d + i * 0.04, { d: 0.25 });
      parts.push(b);
    }
    const k = cell(world, { x: 536 + pos * 84, y, w: 76, h: 52, text: 'name' });
    k.style.fontSize = '28px';
    fadeIn(k, d + 0.5, { d: 0.25 });
    parts.push(k);
    return parts;
  };
  const row1 = miniRow(448, 2, '第 1 次', t63);
  const row2 = miniRow(540, 5, '第 2 次', t63 + 1.2);
  const seedLbl = plate(1260, 488, 440, 64);
  fadeIn(seedLbl.el, t63 + 2.2, { d: 0.25 });
  typeText(seedLbl.sp, '两次运行：种子不同', t63 + 2.25, 10, { cursor: false, sfx: false });

  // ═══ t64-t72：数组布局（斜二测 3D 字节体块 + 无重叠对照布局） ═════
  const t64 = T('t64');
  setCalc(t64, '5.5 改了数组部分的存法');
  [...row1, ...row2, seedLbl.el].forEach((e) => fadeOut(e, t64, { d: 0.3 }));
  arr16.forEach((c) => fadeOut(c, t64, { d: 0.4 }));
  idx16.forEach((ix) => to(ix, t64, { opacity: 0, duration: 0.4 }));
  fadeOut(midRule, t64, { d: 0.4 });
  fadeOut(hashLbl, t64, { d: 0.4 });
  fadeOut(arrLbl, t64, { d: 0.4 });
  fadeOut(nodes[0].el, t64 + 0.2, { d: 0.4 });
  to(nodes[0].ix, t64 + 0.2, { opacity: 0, duration: 0.4 });
  fadeOut(cntLbl.el, t64, { d: 0.3 });

  // 3D 斜二测字节条：每段 [dx, w, text, baseTheme, litTheme]；SVG 文字用 fill 属性控制颜色
  const mkBar = (x, y, segs, t) => {
    const g = svg('g', { opacity: 0 }, ov);
    const items = segs.map(([sx, sw, label, baseTh, litTh]) => {
      const th0 = OBOX_THEMES[baseTh] || OBOX_THEMES.white;
      const th1 = OBOX_THEMES[litTh || 'navy'] || OBOX_THEMES.navy;
      const bx = obox(g, x + sx, y, sw, 56, 12, th0, { sw: 1.8 });
      let tx = null;
      if (label) {
        tx = svg('text', {
          x: x + sx + sw / 2, y: y + 38,
          'font-size': 28, 'font-family': 'Mono, Sans SC', 'font-weight': 500,
          'text-anchor': 'middle', fill: th0.text,
        }, g);
        tx.textContent = label;
      }
      return { bx, tx, th0, th1, on: null };
    });
    fromTo(g, t, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    return { g, items };
  };
  const SEGS = [];
  const lightSeg = (bar, i, t) => {
    const it = bar.items[i];
    if (!it) return;
    let rec = SEGS.find((s) => s.it === it);
    if (!rec) { rec = { it, times: [] }; SEGS.push(rec); }
    rec.times.push(t);
  };
  F((t) => {
    for (const rec of SEGS) {
      const on = rec.times.some((t0) => t >= t0);
      if (on !== rec.it.on) {
        rec.it.on = on;
        const th = on ? rec.it.th1 : rec.it.th0;
        rec.it.bx.setTheme(th);
        if (rec.it.tx) rec.it.tx.setAttribute('fill', th.text);
      }
    }
  });

  // t65：5.4 的数组，每格是一个 16 字节的 TValue（上区 y: 214..346，右侧预留给 16,384 字节大板）
  const t65 = T('t65');
  setCalc(t65, '5.4 每格 16 字节');
  const barA = mkBar(160, 224, [
    [0, 500, '值 8B', 'navy', 'navy'],
    [514, 72, '1B', 'lav', 'navy'],
    [600, 430, '对齐空隙 7B', 'hollow', 'navy'],
  ], t65);
  const legA = plate(160, 294, 960, 52);
  legA.sp.style.fontSize = '30px';
  fadeIn(legA.el, t65 + 0.2, { d: 0.25 });
  keyed(legA.sp).at(t65 + 0.25, { html: '5.4.9：值 8 · 标签 1 · 对齐 7 = 16 字节/格' });
  const cbTv = codeAt([
    [67, 'typedef struct TValue {'],
    [68, '  TValuefields;'],
    [69, '} TValue;'],
  ]);
  codeIn(cbTv, t65, 0.12);
  band(cbTv, 0, t65 + 0.4, t65 + 1.6);
  band(cbTv, 1, t65 + 1.6, T('t66') + 0.2);
  band(cbTv, 1, T('t66') + 0.2, T('t67') + 0.2);

  // t66：其中 对齐补 7 字节
  const t66 = T('t66');
  setCalc(t66, '7 字节是对齐空出来的');
  lightSeg(barA, 2, t66);
  sfx('blip', t66, { g: 0.4 });

  // t67：5.5.1 把它拆开（下区 y: 452..578，与中栏 calc 364..406 及右侧大板 1230..1760 零碰撞）
  const t67 = T('t67');
  setCalc(t67, '5.5.1：值与标签分开');
  const barB = mkBar(160, 452, [
    [0, 500, '值 8B', 'sheet', 'navy'],
    [514, 58, '4B', 'soft', 'cobalt'],
    [586, 72, '1B', 'lav', 'navy'],
  ], t67);
  const legB = plate(160, 522, 960, 52);
  legB.sp.style.fontSize = '30px';
  fadeIn(legB.el, t67 + 0.2, { d: 0.25 });
  keyed(legB.sp).at(t67 + 0.25, { html: '5.5.1：值 8 · 标签 1 = 9 字节/格' });
  const cbLay = codeAt([
    [102, '             Values                              Tags'],
    [103, '  --------------------------------------------------------'],
    [104, '  ...  |   Value 1     |   Value 0     |unsigned|0|1|...'],
    [105, '  --------------------------------------------------------'],
  ]);
  codeIn(cbLay, t67, 0.12);
  band(cbLay, 2, t67 + 0.4, t67 + 1.6);
  band(cbLay, 0, t67 + 1.6, T('t68') + 0.2);
  band(cbLay, 2, T('t68') + 0.2, T('t69') + 0.2);
  fadeOut(cbTv.el, t67 - 0.6, { d: 0.3 });

  // t68：8 字节的值放一边，1 字节的标签放另一边（按旁白分两拍先后点亮值段与标签段）
  const t68 = T('t68');
  setCalc(t68, '值 8 字节 · 标签 1 字节');
  lightSeg(barB, 0, t68 + 0.15);
  lightSeg(barB, 2, t68 + 1.75);
  band(cbLay, 0, t68 + 0.2, t68 + 1.75);
  band(cbLay, 2, t68 + 1.75, T('t69') + 0.2);
  sfx('tick', t68, { g: 0.45 });

  // t69：两边中间夹着一个 4 字节的长度提示
  const t69 = T('t69');
  setCalc(t69, '长度提示占 4 字节');
  lightSeg(barB, 1, t69);
  const hintLbl = plate(846, 452, 360, 56);
  hintLbl.sp.style.fontSize = '28px';
  fadeIn(hintLbl.el, t69 + 0.1, { d: 0.25 });
  typeText(hintLbl.sp, '4B 长度提示（整表 1 个）', t69 + 0.15, 12, { cursor: false, sfx: false });
  const hintLead = path(ov, 'M703,444 L703,426 L1026,426 L1026,448', 'navy', { w: 2.5 });
  wireIn(hintLead, t69 + 0.3, 0.5);
  const cbHint = codeAt([
    [119, '/*'],
    [120, '** The unsigned between the two arrays is used as a hint for #t;'],
    [121, '** see luaH_getn. It is stored there to avoid wasting space in'],
    [122, '** the structure Table for tables with no array part.'],
    [124, '#define lenhint(t)\tcast(unsigned*, (t)->array)'],
  ]);
  codeIn(cbHint, t69, 0.12);
  band(cbHint, 1, t69 + 0.4, t69 + 1.6);
  band(cbHint, 2, t69 + 1.6, T('t70') + 0.2);
  fadeOut(cbLay.el, t69 - 0.5, { d: 0.3 });

  // t70-t71：两个版本各要多少字节（右栏 x: 1230..1760，彻底清开 legA / legB / calc / hintLbl）
  const t70 = T('t70');
  lightSeg(barA, 0, t70 + 1.9);
  lightSeg(barA, 1, t70 + 1.9);
  sfx('tick', t70 + 1.9, { g: 0.35 });
  band(cbHint, 3, t70 + 1.5, T('t71') + 0.2);
  let legASw = null;
  F((t) => {
    const on = t >= t70 + 1.4 && t < t70 + 3.2;
    if (on === legASw) return;
    legASw = on;
    legA.el.style.backgroundColor = on ? '#D0D0FF' : NAVY;
    legA.sp.style.color = on ? NAVY : '#FFFFFF';
  });
  setCalc(t70, '16 × 1024 = 16384');
  keyed(legA.sp).at(t70, { html: '5.4.9：16 字节/格 × 1024 格 =' });
  // Q21。每个总数只出现一次，在原位数到终值后保持，避免两层数字交叉叠印。
  const bytes = (y, t, total, duration) => {
    const block = plate(1230, y, 530, 126);
    block.sp.style.fontSize = '72px';
    fadeIn(block.el, t, { d: 0.3 });
    countTo(block.sp, 0, total, t, duration, (v) => Math.round(v).toLocaleString('en-US') + ' 字节');
    return block;
  };
  const bigA = bytes(220, t70, 16384, 3.2);
  const t71 = T('t71');
  setCalc(t71, '9 × 1024 + 4 = 9220');
  keyed(legB.sp).at(t71, { html: '5.5.1：9 字节/格 × 1024 格 + 4 =' });
  const bigB = bytes(448, t71 + 1.24, 9220, 1.85);
  sfx('tick', t70, { g: 0.45 });
  sfx('tick', t71, { g: 0.45 });

  // t72：多出的那 4 个字节就是长度提示
  const t72 = T('t72');
  setCalc(t72, '1024 × 9 = 9216');
  lightSeg(barB, 1, t72);
  sfx('blip', t72, { g: 0.45 });
  band(cbHint, 3, t72 + 0.2, t72 + 1.7);
  band(cbHint, 4, t72 + 1.7, T('t73') + 0.2);
  let legBSw = null;
  F((t) => {
    const on = t >= t72 + 1.6 && t < t72 + 3.3;
    if (on === legBSw) return;
    legBSw = on;
    legB.el.style.backgroundColor = on ? '#D0D0FF' : NAVY;
    legB.sp.style.color = on ? NAVY : '#FFFFFF';
  });
  let hintSw = null;
  F((t) => {
    const on = t >= t72 + 4.35 && t < t73;
    if (on === hintSw) return;
    hintSw = on;
    bigB.el.style.backgroundColor = on ? '#D0D0FF' : NAVY;
    bigB.sp.style.color = on ? NAVY : '#FFFFFF';
    hintLbl.el.style.backgroundColor = on ? '#D0D0FF' : NAVY;
    hintLbl.sp.style.color = on ? NAVY : '#FFFFFF';
  });
  setCalc(t72 + 3.3, '9216 + 4 = 9220');

  // ═══ t73-t82：u 的两个长度 ══════════════════════════════
  const t73 = T('t73');
  setCalc(t73 + 0.3, 'u 的长度为何不同？');
  fadeOut(barA.g, t73, { d: 0.4 });
  fadeOut(barB.g, t73, { d: 0.4 });
  fadeOut(legA.el, t73, { d: 0.3 }); fadeOut(legB.el, t73, { d: 0.3 });
  fadeOut(bigA.el, t73, { d: 0.3 }); fadeOut(bigB.el, t73, { d: 0.3 });
  fadeOut(hintLbl.el, t73, { d: 0.3 }); fadeOut(hintLead, t73, { d: 0.3 });
  fadeOut(cbHint.el, t73, { d: 0.35 });
  to(hashLbl, t73, { autoAlpha: 1, duration: 0.3 });
  to(arrLbl, t73 + 0.4, { autoAlpha: 1, duration: 0.3 });
  const hashEmpty = txt(world, 280, 370, '', 'lab navy');
  typeText(hashEmpty, '（空）', t73 + 0.3, 8, { cursor: false, sfx: false });
  const brU = path(ov, 'M160,336 L160,344 L552,344 L552,336', 'navy', { w: 3, arrow: false });
  drawIn(brU, t73 + 0.3, 0.5);
  const U2 = [1, 2, 3, 4].map((i) => {
    const c = cell(world, { x: 160 + (i - 1) * 100, y: CY, w: 92, h: CH, text: i === 3 ? '' : String(i), cls: i === 3 ? 'empty' : '' });
    const ix = h('div', 'tb-ix', c, String(i));
    ix.style.opacity = '0';
    fadeIn(c, t73 + 0.2 + i * 0.12, { d: 0.35 });
    fromTo(ix, t73 + 0.2 + i * 0.12, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    return { c, ix };
  });
  hotAll(U2.map((u) => u.c), t73 + 1.4, t73 + 2.6);
  const t74 = T('t74');
  setCalc(t74, '两版均为 4 格');
  const u4Lbl = plate(620, 268, 540, 62);
  fadeIn(u4Lbl.el, t74 + 0.3, { d: 0.25 });
  typeText(u4Lbl.sp, '5.4.9 与 5.5.1：都是 4 格', t74 + 0.35, 10, { cursor: false, sfx: false });
  const t74b = T('t74', '都是');
  U2.forEach((u, i) => hot(u.c, t74 + 0.68 + i * 1.05, t74 + 1.72 + i * 1.05));
  sfx('tick', t74b, { g: 0.35 });
  const xSeq = (el, moves) => {
    moves.sort((a, b) => a[0] - b[0]);
    const M = [];
    const posAt = (t) => {
      let x = 0;
      for (const m of M) {
        if (t < m.t) break;
        const k = m.d > 0 ? Math.min(1, (t - m.t) / m.d) : 1;
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;   // power2.inOut
        x = m.from + (m.to - m.from) * e;
      }
      return x;
    };
    for (const [t, tx, d] of moves) M.push({ t, to: tx, d, from: posAt(t) });
    F((t) => { const v = 'translateX(' + posAt(t).toFixed(2) + 'px)'; if (el.style.transform !== v) el.style.transform = v; });
  };
  const scanU = h('div', 'abs tb-cell solid', world); px(scanU, 160, 336, 92, 22);
  h('span', '', scanU, '');
  fadeIn(scanU, t74 + 0.3, { d: 0.2 });
  const t75 = T('t75');
  setCalc(t75, '第 3 格空着');
  xSeq(scanU, [[t74 + 1.3, 100, 0.7], [t74 + 2.4, 200, 0.7], [t74 + 3.4, 300, 0.7], [t75, 200, 0.7]]);
  fadeOut(scanU, t75 + 0.9, { d: 0.3 });
  hot(U2[2].c, t75, t75 + 1.2);

  // t76-t77：5.4 从数组末尾找起（scanMark 基座落在 U2[3] x=460，全程严格在 SAFE.l=120 内）
  const t76 = T('t76');
  setCalc(t76, '5.4：从数组末尾找起');
  const cb54 = codeAt([
    [938, 'lua_Unsigned luaH_getn (Table *t) {'],
    [939, '  unsigned int limit = t->alimit;'],
    [940, "  if (limit > 0 && isempty(&t->array[limit - 1])) {  /* (1)? */"],
  ]);
  codeIn(cb54, t76, 0.12);
  band(cb54, 1, t76 + 0.4, t76 + 1.8);
  band(cb54, 2, t76 + 1.8, T('t77') + 0.2);
  const scanMark = h('div', 'abs tb-cell solid', world); px(scanMark, 460, 336, 92, 22);
  h('span', '', scanMark, '');
  fadeIn(scanMark, t76 + 0.2, { d: 0.3 });
  const t77 = T('t77');
  setCalc(t77, '第 4 格有值，后面没有 → 长度 4');
  band(cb54, 1, t77 + 0.2, t77 + 1.6);
  band(cb54, 2, t77 + 1.6, T('t78') - 0.8);
  const brAns4 = path(ov, 'M460,336 L460,344 L552,344 L552,336', 'navy', { w: 3, arrow: false });
  drawIn(brAns4, t77, 0.4);
  const ans4 = plate(455, 424, 200, 64);
  fadeIn(ans4.el, t77, { d: 0.25 });
  typeText(ans4.sp, '4', t77 + 0.05, 6, { cursor: false, sfx: false });
  hot(U2[3].c, t77 + 0.2, t77 + 1.4);

  // t78-t80：5.5 从长度提示找起
  const t78 = T('t78');
  setCalc(t78, '5.5：从长度提示找起');
  const cb55 = codeAt([
    [1301, 'lua_Unsigned luaH_getn (lua_State *L, Table *t) {'],
    [1302, '  unsigned asize = t->asize;'],
    [1303, '  if (asize > 0) {  /* is there an array part? */'],
    [1304, '    const unsigned maxvicinity = 4;'],
    [1305, '    unsigned limit = *lenhint(t);  /* start with the hint */'],
  ]);
  codeIn(cb55, t78, 0.12);
  band(cb55, 4, t78 + 0.4, t78 + 1.8);
  band(cb55, 1, t78 + 1.8, T('t79') + 0.2);
  band(cb55, 4, T('t79') + 0.2, T('t80') + 0.2);
  fadeOut(cb54.el, t78 - 0.7, { d: 0.3 });
  const hintBox = cell(world, { x: 700, y: 424, w: 150, h: 56, text: '提示 2', cls: 'empty' });
  fadeIn(hintBox, t78 + 0.3, { d: 0.3 });
  const t79 = T('t79');
  setCalc(t79, '容量 4 → 提示 2');
  keyed(hintBox.querySelector('.v')).at(t79, { html: '提示 2' });
  hot(hintBox, t79 + 1.05, t79 + 2.85);
  hot(U2[1].c, t79 + 1.85, t79 + 3.28);
  const t80 = T('t80');
  setCalc(t80, '第 2 格有值，第 3 格空着 → 长度 2');
  // 从 U2[3]（460）出发 → t78 移到 U2[1]（260，偏移 -200）→ t80 探到 U2[2]（360，偏移 -100）
  xSeq(scanMark, [[t78 + 0.4, -200, 0.6], [t80 + 0.3, -100, 0.5]]);
  const brAns2 = path(ov, 'M260,336 L260,344 L352,344 L352,336', 'navy', { w: 3, arrow: false });
  drawIn(brAns2, t80 + 0.6, 0.4);
  const ans2 = plate(255, 424, 200, 64);
  fadeIn(ans2.el, t80 + 0.6, { d: 0.25 });
  typeText(ans2.sp, '2', t80 + 0.65, 6, { cursor: false, sfx: false });
  const tAns = T('t80', '答');
  hot(U2[1].c, t80 + 0.8, tAns + 1.5);
  hotAll([U2[0].c, U2[2].c], tAns, tAns + 1.5);
  hot(hintBox, tAns, tAns + 1.5);
  sfx('chime', tAns, { g: 0.4 });
  fadeOut(scanMark, T('t81') - 0.1, { d: 0.3 });
  fadeOut(brAns4, T('t80') - 0.2, { d: 0.3 });
  fadeOut(ans4.el, T('t80') - 0.2, { d: 0.3 });

  // t81-t82：容量不等于长度
  const t81 = T('t81');
  setCalc(t81, '数组的容量 ≠ 表的长度');
  const capLbl = plate(1200, 268, 340, 62);
  fadeIn(capLbl.el, t81, { d: 0.25 });
  typeText(capLbl.sp, '容量 4 格', t81 + 0.05, 8, { cursor: false, sfx: false });
  const t82 = T('t82');
  setCalc(t82, 'table.create 预留 8 格，长度仍是 0');
  U2.forEach((u) => { fadeOut(u.c, t82, { d: 0.3 }); to(u.ix, t82, { opacity: 0, duration: 0.3 }); });
  fadeOut(capLbl.el, t82, { d: 0.3 });
  fadeOut(hintBox, t82, { d: 0.3 });
  fadeOut(hashEmpty, t82, { d: 0.3 });
  fadeOut(brU, t82, { d: 0.3 });
  fadeOut(brAns2, t82, { d: 0.3 });
  fadeOut(u4Lbl.el, t82, { d: 0.3 });
  fadeOut(ans2.el, t82, { d: 0.3 });
  const cap8 = [];
  for (let i = 0; i < 8; i++) {
    const c = cell(world, { x: 160 + i * 100, y: CY, w: 92, h: CH, text: '', cls: 'empty' });
    fadeIn(c, t82 + 0.1 + i * 0.05, { d: 0.3 });
    cap8.push(c);
  }
  hotAll(cap8.slice(0, 4), t82 + 0.8, t82 + 1.8, { keep: true });
  hotAll(cap8.slice(4, 8), t82 + 1.8, t82 + 2.8, { keep: true });
  const lenLbl = plate(1000, 268, 420, 62);
  fadeIn(lenLbl.el, t82 + 0.9, { d: 0.25 });
  typeText(lenLbl.sp, '容量 8 格 · 长度 0', t82 + 0.95, 10, { cursor: false, sfx: false });

  // ═══ t83-t84：默认行为可以被改写（mtLead 在 calc 左侧，彻底清开算式栏；同帧硬切描边态） ═══
  const t83 = T('t83');
  fadeOut(cb55.el, t83 - 0.3, { d: 0.3 });
  setCalc(t83, '读、写、求长度：默认行为');
  const mt = plate(160, 444, 280, 74);
  mt.el.style.border = '2px solid ' + NAVY;
  fadeIn(mt.el, t83 + 0.2, { d: 0.3 });
  typeText(mt.sp, '元表', t83 + 0.25, 8, { cursor: false, sfx: false });
  const mtLead = wire(ov, [260, 442], [260, 338], { color: 'navy', w: 3, arrow: true });
  wireIn(mtLead, t83 + 0.5, 0.6);
  const ops = [['读', 0.45], ['写', 1.58], ['#t', 2.72]].map(([label, dt], i) => {
    const p = plate(520 + i * 270, 444, 240, 74);
    p.el.style.border = '2px solid ' + NAVY;
    p.sp.textContent = label;
    fadeIn(p.el, t83 + dt, { d: 0.2 });
    sfx('tick', t83 + dt, { g: 0.35 });
    return p;
  });
  const t84 = T('t84');
  setCalc(t84, '程序可以改写它们');
  const t84b = T('t84', '改写');
  const mtCards = [mt, ...ops];
  let mtSwapped = null;
  F((t) => {
    const on = t >= t84b;
    if (on === mtSwapped) return;
    mtSwapped = on;
    mtLead.setAttribute('stroke', on ? RED : NAVY);
    mtLead.setAttribute('marker-end', `url(#ah${ov._seq}-${on ? 'red' : 'navy'})`);
    mtCards.forEach((p) => {
      p.el.style.backgroundColor = on ? '#FFFFFF' : NAVY;
      p.sp.style.color = on ? NAVY : '#FFFFFF';
    });
  });
  sfx('blip', t84, { g: 0.5 });

});
