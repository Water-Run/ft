// code：第 06 章「指令」。
// 主画面：一条 32 位指令的位条 —— 32 个方格按字段分组（操作码 7 位 / A 8 位 / k 1 位 / B 8 位 / C 8 位）。
// 此刻正在讲的字段是实心深蓝（白字），讲过的退成浅紫；解出来的值另起一行深蓝值牌。
// 右边是同一条指令在指令列表里的那一行；底部是源码摘录，讲到哪一行，深蓝带就落到哪一行。
// 时刻全部由 T() 推出；画面只由 t 决定。
scene('code', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  cam.track(s.start, { x: 960, y: 540, z: 1 }, []);
  const PAST = '#D0D0FF';
  // 只退不动的淡出：fadeOut 走 hide()，它把 x/y 归零并带 overwrite —— 位移过的元素会被滑回原位
  const fadeOnly = (e, t, d = 0.3) => fromTo(e, t, { autoAlpha: 1 }, { autoAlpha: 0, duration: d, ease: 'power2.in', immediateRender: false });

  // ── 常用小工具 ────────────────────────────────────────────
  const mono = (x, y, t, o = {}) => {
    const e = h('div', 'abs', world); px(e, x, y);
    e.style.font = (o.weight || 400) + ' ' + (o.size || 30) + 'px "Mono", "Sans SC"';
    e.style.color = o.color || INK;
    e.style.whiteSpace = 'pre';
    if (o.w != null) e.style.width = o.w + 'px';
    if (o.center) e.style.textAlign = 'center';
    const sp = h('span', '', e); sp.style.position = 'relative'; sp.textContent = t;
    e._sp = sp;
    return e;
  };
  const note = (x, y, t, o = {}) => {
    const e = h('div', 'abs', world); px(e, x, y, o.w || 320);
    e.style.font = '400 ' + (o.size || 28) + 'px/1.35 "Inter", "Sans SC"';
    e.style.color = o.color || DIM;
    e.style.whiteSpace = 'normal';
    const sp = h('span', '', e); sp.style.position = 'relative'; sp.textContent = t;
    return e;
  };
  // 给值格/框加纯平涂斜二测 3D 顶面与右侧面（正面留给元素自身底色与高亮条，零阴影零渐变）
  const add3d = (el, w, hh, d = 10, theme = 'navy', sw = 1.6) => {
    const sv = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, el);
    el.insertBefore(sv, el.firstChild);
    const bx = obox(sv, 0, 0, w, hh, d, theme, { sw });
    bx.frontEl.style.display = 'none';
    el._box3d = bx;
    return bx;
  };
  // 指令列表的一行：pc、行号、助记符、操作数、注释
  const row = (x, y, it, rh = 36, fs = 28) => {
    const e = h('div', 'abs', world); px(e, x, y);
    e.style.font = '400 ' + fs + 'px "Mono", "Sans SC"';
    e.style.whiteSpace = 'pre';
    e.style.lineHeight = rh + 'px';
    e.style.width = '640px';          // 行带等宽：深蓝带面积够，不靠文字长短
    const a = h('span', '', e); a.style.position = 'relative';
    a.textContent = it.pc + '  [' + it.line + ']  ' + it.op + (it.args ? ' ' + it.args : '');
    if (it.cmt) { const b = h('span', '', e); b.style.position = 'relative'; b.style.color = DIM; b.textContent = '  ' + it.cmt; }
    return e;
  };
  // 累计不透明度（自己与祖先相乘）：宿主还没实起来时不能亮带
  const effOp = (el) => {
    let o = 1;
    for (let n = el; n && n.id !== 'stage'; n = n.parentElement) {
      const v = parseFloat(n.style.opacity);
      if (!isNaN(v)) o *= v;
    }
    return o;
  };
  // 多时间窗的高亮条：条与反白都只由 t 决定（同一元素可以亮多次）
  // 带与文字同帧切换：带一出现文字立刻转白，带一退文字立刻转回深蓝 ——
  // 带淡入淡出的半路会出现「白字压半透明深蓝」（对比度 2~4:1）或「深蓝字压正在退的深蓝带」（同色压同色），两种都不合格。
  // 宿主累计不透明度不到 BARGATE 时先不亮带：那时底色还压不住字（条必须实心）。
  const barWin = (el, wins, d = 0.25) => {
    if (!el._bar) { el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild); }
    const b = el._bar;
    F((t) => {
      let w = false, a = 0, c = 0;
      for (const [x, e] of wins) if (t >= x && t < e) { w = true; a = x; c = e; break; }
      const o = w && effOp(el) >= BARGATE ? '1' : '0';
      if (b.style.opacity !== o) b.style.opacity = o;
      const on = o === '1';
      if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
      if (on) softenCode(b, t, a, c);
    });
    return el;
  };
  const past = (e, t) => to(e, t, { backgroundColor: PAST, color: NAVY, borderColor: RULE, duration: 0.3 });
  // 深蓝值牌（「此刻正在讲」的一格）
  const chip = (x, y, w, hh, text, t, size) => {
    const e = cell(world, { x, y, w, h: hh, text, cls: 'solid' });
    if (size) e.style.fontSize = size + 'px';
    fadeIn(e, t, { d: 0.25 });
    return e;
  };
  // 带墨色标题栏的框 + 里面的注解
  const titled = (x, y, w, hh, title, t, term, text, tw) => {
    const f = frame(world, { x, y, w, h: hh });
    h('div', 'head', f, title);
    fadeIn(f, t, { d: 0.3 });
    const g = gloss(world, { x: x + 24, y: y + 94, w: tw || (w - 48), term: term || title, text });
    fadeIn(g, t, { d: 0.4 });
    return { f, g };
  };

  // ── 时刻 ────────────────────────────────────────────────
  const tC1 = T('c1'), tHex = T('c2'), tByte = T('c3');
  const tOp = T('c4', '操作码'), t25 = T('c5', '25'), tABC = T('c6'), tIABC = T('c6', 'I A B C');
  const tA = T('c7', 'A'), tK = T('c7', 'k');
  const tB = T('c8', 'B'), tC = T('c8', 'C');
  const tOpen = T('c9'), tC10 = T('c10'), tOpHex = T('c10', '22'), tOpDec = T('c10', '34');
  const tOpAdd = T('c11', 'add');
  const tAVal = T('c12', 'A');
  const tKVal = T('c13', 'k'), tBVal = T('c13', 'B'), tCVal = T('c13', 'C');
  const tRowC = T('c3') + 2.9, tRow = T('c13') + 4.0;
  const tABx = T('c14', 'I A B X'), tMerge = T('c14', 'k'), tJoin = T('c14', '并成'), tBx17 = T('c14', '17');
  const tKx = T('c15', '常量'), tISJ = T('c16', 'I S J'), tS25 = T('c16', '25'), tSJ = tISJ + 1.8;
  const t85a = T('c17', '五点五点一') + 0.1, t85 = T('c17', '85');
  const tRegA = T('c18', '寄存器') - 2.1, tReg = T('c18', '寄存器'), tFlow = T('c19', '写');
  const tABCback = T('c18') + 0.05;        // 念到「A、B、C」时位条回到 iABC 的分法（r9 要到「寄存器」才换，sJ 的标签多留了 2 秒）
  const tFlow12 = tFlow + 1.2, tFlow23 = tFlow + 2.3;
  const tRvm = T('c20', '寄存器式虚拟机'), tC20 = T('c20');
  const t40 = T('c21', '4点0'), tSrc = T('c22'), tArrow = tSrc + 2.0, tOther = T('c23', '得到');
  const tDim40 = T('c23') + 1.0, tC24 = T('c24');
  const tPush = T('c24', '压'), tNoArg = T('c25', '操作数');
  const tPop = T('c26', '弹出'), tSum = T('c26', '相加') + 0.9, tStore = T('c27', '存进'), tRow3 = T('c27') + 2.7;
  const tStack = T('c28', '栈式虚拟机');
  const t50 = T('c29', '5点0'), tAdd2 = T('c29', 'ADD') - 2.8, tEq2 = T('c29', 'ADD') - 1.0, tFew = T('c30', '指令');
  const t31 = T('c31'), tMMBIN = T('c31', 'MMBIN'), tAdd4 = T('c31', 'add') + 1.6;
  const tDim55 = T('c32', '数字'), tSkip = T('c32', '跳过');
  const tBack = T('c33') + 0.05, tFall = T('c33', '落到'), tExec = T('c33', '执行'), tRule = T('c34', '规定'), tNote = T('c34', '加法');

  hudFile(tC1, 'lobject.h');
  hudFile(tOp, 'lopcodes.h');

  // ═══ 主画面：32 位指令的位条（五段分色 + 字段间隙 + 斜二测 3D 体块）═══
  // 位序：左高右低（bit 31 .. 0），按 C(8) | B(8) | k(1) | A(8) | Op(7) 留 16px 字段间隙，
  // 宽 32×48 + 4×16 = 1600px，总深 d=10（dx=8.66），每个字段独立成块，一眼看清 32 位解剖结构。
  const BX = 140, BP = 48, BW = 48, BY = 230, BH = 58, FGAP = 16, BD = 10;
  const fieldGap = (i) => (i >= 25 ? 4 : i >= 17 ? 3 : i >= 16 ? 2 : i >= 8 ? 1 : 0) * FGAP;
  const bitX = (i) => i * BP + fieldGap(i);
  const barSvg = svg('svg', { width: 1600, height: BH, viewBox: '0 0 1600 ' + BH, style: 'display:block;overflow:visible' }, world);
  barSvg.style.position = 'absolute'; px(barSvg, BX, BY);
  const bitsLayer = svg('g', {}, barSvg);
  const textLayer = svg('g', {}, barSvg);
  const bits = [], bstate = [], bin = [];
  const BIN = '00000011000000010000000000100010';
  const bitOf = (i) => 31 - i;
  const FIELD = (i) => { const b = bitOf(i); return b <= 6 ? 'op' : b <= 14 ? 'A' : b === 15 ? 'k' : b <= 23 ? 'B' : 'C'; };
  const FIELD_THEME = { op: 'navy', A: 'cobalt', k: 'ink', B: 'slate', C: 'periw' };
  const g4 = (i) => (i >= 24 ? 0 : i >= 16 ? 1 : i >= 8 ? 2 : 3);       // 32 格分四组
  const g25 = (i) => (i <= 6 ? 0 : i <= 12 ? 1 : i <= 18 ? 2 : 3);       // 其余 25 位分四组
  for (let i = 0; i < 32; i++) {
    const x = bitX(i);
    const bx = obox(bitsLayer, x, 0, BW, BH, BD, 'soft', { sw: 1.5 });
    bits.push(bx); bstate.push('');
    const tx = svg('text', { x: x + BW / 2, y: BH / 2 + 11, 'text-anchor': 'middle', 'font-family': 'Mono, sans-serif', 'font-size': 30, fill: INK, opacity: 0 }, textLayer);
    tx.textContent = BIN[i];
    bin.push(tx);
    fromTo(bx.g, tC1 + g4(i) * 0.9, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' });
    fromTo(tx, tOpen + g4(i) * 0.5, { opacity: 0 }, { opacity: 1, duration: 0.16, ease: 'none' });
    to(tx, t40 - 0.2, { opacity: 0, duration: 0.4, ease: 'power2.in' });
  }
  // 字段状态表：cur = 此刻正在讲（按五字段配色亮起），done = 已经讲过（浅紫 lav）
  const MAPS = [
    [tABC,  { op: 'cur',  A: 'done', k: 'done', B: 'done', C: 'done' }],
    [tA,    { op: 'cur',  A: 'cur',  k: 'done', B: 'done', C: 'done' }],
    [tK,    { op: 'cur',  A: 'done', k: 'cur',  B: 'done', C: 'done' }],
    [tB,    { op: 'cur',  A: 'done', k: 'done', B: 'cur',  C: 'done' }],
    [tC,    { op: 'cur',  A: 'done', k: 'done', B: 'done', C: 'cur'  }],
    [tC10,  { op: 'cur',  A: 'done', k: 'done', B: 'done', C: 'done' }],
    [tAVal, { op: 'done', A: 'cur',  k: 'done', B: 'done', C: 'done' }],
    [tKVal, { op: 'done', A: 'done', k: 'cur',  B: 'done', C: 'done' }],
    [tBVal, { op: 'done', A: 'done', k: 'done', B: 'cur',  C: 'done' }],
    [tCVal, { op: 'done', A: 'done', k: 'done', B: 'done', C: 'cur'  }],
  ];
  const mapAt = (t) => { let m = {}; for (const [tt, mm] of MAPS) if (tt <= t) m = mm; return m; };
  const stateAt = (i, t) => {
    const f = FIELD(i), b = bitOf(i);
    if (t < tOp) return t >= tC1 + g4(i) * 0.9 ? 'cur' : 'none';
    if (t < t25) return f === 'op' ? 'cur' : 'none';
    if (t < tABC) return f === 'op' ? 'cur' : (t >= t25 + g25(i) * 0.7 ? 'cur' : 'none');
    if (t < tOpen) return mapAt(t)[f] || 'none';
    if (t < tC10) return t >= tOpen + g4(i) * 0.5 ? 'cur' : (f === 'op' ? 'cur' : 'done');
    if (t < tABx) return mapAt(t)[f] || 'none';
    if (t < tISJ) return b >= 15 ? 'cur' : 'done';
    if (t < t85a) return b >= 7 ? 'cur' : 'done';
    if (t < tReg) return 'done';
    if (t < tFlow12) return f === 'op' ? 'done' : 'cur';
    if (t < t40) return 'done';
    return 'none';
  };
  const bitTheme = (i, st) => (st === 'cur' ? FIELD_THEME[FIELD(i)] : st === 'done' ? 'lav' : 'soft');

  // 字段标签：位置随分段变，文字随讲解变（t40 起随位条一并彻底退场，不留残影）
  const LW = { op: 280, A: 200, k: 180, B: 200, C: 200, Bx: 340, sJ: 340 };
  const L = {};
  ['op', 'A', 'k', 'B', 'C', 'Bx', 'sJ'].forEach((key) => {
    const e = h('div', 'abs', world); px(e, 0, 300, LW[key]);
    e.style.font = '400 30px/1.2 "Inter", "Sans SC"';
    e.style.textAlign = 'center';
    e.style.color = DIM;
    e.style.whiteSpace = 'nowrap';
    const sp = h('span', '', e); sp.style.position = 'relative';
    L[key] = { el: e, sp, w: LW[key] };
  });
  const center = { op: 1572, A: 1196, k: 964, B: 732, C: 332, Bx: 564, sJ: 764 };
  const TEXT = { op: '操作码 Op · 7 位', A: 'A · 8 位', k: 'k · 1 位', B: 'B · 8 位', C: 'C · 8 位', Bx: 'Bx', sJ: 'sJ' };
  Object.keys(TEXT).forEach((k) => { L[k].sp.textContent = TEXT[k]; });
  keyed(L.Bx.sp).at(T('c14', '把'), { html: 'Bx = k + B + C' }).at(tBx17, { html: 'Bx · 17 位' });
  keyed(L.sJ.sp).at(tSJ, { html: 'sJ · 25 位' });
  const SPAN = {
    op: [[tOp, t40]],
    A: [[tABC, tISJ], [tABCback, t40]],
    k: [[tABC, tABx], [tABCback, t40]],
    B: [[tABC, tABx], [tABCback, t40]],
    C: [[tABC, tABx], [tABCback, t40]],
    Bx: [[tABx, tISJ]],
    sJ: [[tISJ, tABCback]],
  };
  const ramp = (t, a, b) => {
    if (t < a - 0.3 || (b != null && t > b + 0.3)) return 0;
    if (t < a) return Math.max(0, (t - (a - 0.3)) / 0.3);
    if (b != null && t > b) return Math.max(0, 1 - (t - b) / 0.3);
    return 1;
  };
  const spanOp = (key, t) => {
    let o = 0;
    for (const [a, b] of (SPAN[key] || [])) o = Math.max(o, ramp(t, a, b === Infinity ? null : b));
    return o;
  };
  const barDim = (t) => (t < t40 ? 1 : Math.max(0, 1 - (t - t40) / 0.35));   // t40 起随位条一起淡出到 0
  const segAt = (t) => (t < tABx ? 'iABC' : (t < tISJ ? 'iABx' : (t < tABCback ? 'isJ' : 'iABC')));
  const SEGPOS = { iABC: ['op', 'A', 'k', 'B', 'C'], iABx: ['op', 'A', 'Bx'], isJ: ['op', 'sJ'] };
  const REP = { op: 28, A: 20, k: 16, B: 12, C: 4, Bx: 8, sJ: 8 };   // 每个字段取一格代表
  F((t) => {
    for (let i = 0; i < 32; i++) {
      const st = stateAt(i, t);
      let thName = bitTheme(i, st);
      // 字段合并之后整段同色：k、B、C 并成 Bx（讲到「并成」起），A 与 Bx 并成 sJ（讲到「25 位」起）
      if (st === 'cur' && ((t >= tJoin && t < tISJ && bitOf(i) >= 15) || (t >= tS25 && t < t85a && bitOf(i) >= 7))) thName = 'slate';
      if (bstate[i] !== thName + st) {
        bstate[i] = thName + st;
        bits[i].setTheme(thName);
        bin[i].setAttribute('fill', st === 'none' ? INK : (OBOX_THEMES[thName].text || PAGE));
      }
    }
    const alive = SEGPOS[segAt(t)], dim = barDim(t);
    for (const key in L) {
      const el = L[key].el;
      const o = (alive.indexOf(key) >= 0 ? spanOp(key, t) : 0) * dim;
      const os = o < 0.002 ? '0' : o.toFixed(3);
      if (el.style.opacity !== os) el.style.opacity = os;
      if (o > 0.002) {
        const left = Math.round(center[key] - L[key].w / 2);
        if (el.style.left !== left + 'px') el.style.left = left + 'px';
        const c = stateAt(REP[key], t) === 'cur' ? NAVY : DIM;
        if (el.style.color !== c) el.style.color = c;
      }
    }
  });
  // 标签上的深蓝带：讲到格式名、字段名时落带
  barWin(L.op.el, [[tOp, t25]]);
  barWin(L.A.el, [[tIABC, tA]]);
  barWin(L.k.el, [[tIABC, tA]]);
  barWin(L.B.el, [[tIABC, tA]]);
  barWin(L.C.el, [[tIABC, tA]]);
  barWin(L.Bx.el, [[tBx17 - 1.2, tISJ]]);
  barWin(L.sJ.el, [[tS25, t85a]]);

  // 十六进制：八个 3D 斜二测深蓝字牌，一个一个写出来
  const HEX = '03010022';
  const hexSvg = svg('svg', { width: 888, height: 64, viewBox: '0 0 888 64', style: 'display:block;overflow:visible' }, world);
  hexSvg.style.position = 'absolute'; px(hexSvg, 140, 152);
  const hx = [];
  for (let k = 0; k < 8; k++) {
    const bx = obox(hexSvg, k * 112, 0, 102, 62, 8, 'navy', { sw: 1.6 });
    bx.g.setAttribute('opacity', '0');
    const tx = svg('text', { x: k * 112 + 51, y: 44, 'text-anchor': 'middle', 'font-family': 'Mono, sans-serif', 'font-size': 40, fill: PAGE, opacity: 0 }, hexSvg);
    tx.textContent = HEX[k];
    hx.push({ bx, tx, k });
  }
  F((t) => {
    for (const g of hx) {
      const tIn = tHex + g.k * 0.3;
      const o = t >= tIn ? Math.min(1, (t - tIn) / 0.2) : 0;
      const isPast = g.k >= 6 && t >= tOpHex;          // 最低两位就是操作码
      const th = isPast ? 'lav' : 'navy', tcol = isPast ? NAVY : PAGE;
      const fo = t >= t40 ? Math.max(0, 1 - (t - t40) / 0.35) : 1;
      const op = (o * fo).toFixed(3);
      if (g._o !== op) { g._o = op; g.bx.g.setAttribute('opacity', op); g.tx.setAttribute('opacity', op); }
      if (g._f !== th) { g._f = th; g.bx.setTheme(th); g.tx.setAttribute('fill', tcol); }
    }
  });
  const hexTag = mono(1050, 172, '第 7 条指令', { size: 28, color: DIM });
  fadeIn(hexTag, tHex + 1.7, { d: 0.3 });
  fadeOut(hexTag, tOp, { d: 0.3 });

  // 其余 25 位：先是一整块，讲到格式时才拆开
  const rest = mono(704, 300, '25 位', { size: 30, color: DIM, w: 120, center: true });
  fadeIn(rest, t25, { d: 0.3 });
  fadeOut(rest, tABC - 0.65, { d: 0.3 });
  // Bx 与 sJ 各是什么（Bx 的说明放在合并值牌下面一行）
  const bxNote = note(424, 420, '常量表下标', { w: 280, size: 28 });
  fadeIn(bxNote, tKx, { d: 0.35 });
  fadeOut(bxNote, tISJ, { d: 0.3 });
  const sjNote = note(624, 358, '跳转偏移量', { w: 280, size: 28 });
  fadeIn(sjNote, tSJ, { d: 0.35 });
  fadeOut(sjNote, tABCback - 0.1, { d: 0.3 });

  // ═══ 第 7 句：「k 的意思随指令而定」—— 从 k 字段引一根箭头下来，摆两条实例（FACTS Q29）═══
  // 念到「意思」出第一条，念到「随指令」出第二条；拆 03010022 之前退走（左中这块原来整句空着）
  const tKm = T('c7', '意思'), tKr = T('c7', '随指令'), tKout = T('c9') - 0.3;
  // 箭头从 k 的标签往下、再折向左边的两条实例（实例整体放在列表左侧 120px 以外，不贴着列表）
  const kArrow = path(ov, 'M964,342 L964,392 L540,392 L540,434', 'navy', { w: 2.5 });
  arrowIn(kArrow, tKm - 0.25, 0.3);
  to(kArrow, tKout, { opacity: 0, duration: 0.3 });
  const kEx = [['MMBINK', '里，k 表示两个操作数换过位置', tKm], ['RETURN', '里，k 表示要关闭上值', tKr]].map(([op, tx, t], i) => {
    const tag = chip(450, 446 + i * 72, 180, 48, op, t, 28);
    const nt = note(646, 449 + i * 72, tx, { w: 400, size: 28, color: INK });
    fadeIn(nt, t, { d: 0.3 });
    fadeOut(tag, tKout, { d: 0.3 }); fadeOut(nt, tKout, { d: 0.3 });
    sfx('tick', t, { g: 0.3 });
    return [tag, nt];
  });

  // ═══ 值牌：字段解出来的值（y=358 距上方 L.* 底 336 留 22px；底 406 距下方 luac 表头 430 留 24px；横向间距 ≥20px）═══
  const cOp1 = chip(1356, 358, 196, 48, '0x22', tOpHex);
  const cOp2 = chip(1572, 358, 200, 48, '= 34', tOpDec);
  const cA = chip(1098, 358, 196, 48, 'A = 0', tAVal);
  const cK = chip(866, 358, 196, 48, 'k = 0', tKVal);
  const cB = chip(634, 358, 196, 48, 'B = 1', tBVal);
  const cC = chip(234, 358, 196, 48, 'C = 3', tCVal);
  keyed(cOp1.firstChild).at(tOpAdd, { html: '34' });
  keyed(cOp2.firstChild).at(tOpAdd, { html: '= ADD' });
  past(cOp1, tAVal); past(cOp2, tAVal);
  past(cA, tKVal); past(cK, tBVal); past(cB, tCVal);
  [cOp1, cOp2, cA, cK, cB, cC].forEach((e) => fadeOut(e, tABx, { d: 0.3 }));
  // iABx：k、B、C 三块并成一个。三块值牌先在各自字段下摆出来，念到「并成」时朝 Bx 的中线收拢，
  // 挨上就退，换成一块合起来的值牌 8 + 8 + 1 = 17 位（对应下面 SIZE_Bx = SIZE_C + SIZE_B + 1）。
  // r9：三块只亮 1 秒就消失，看着像闪了一下
  const subC = chip(234, 358, 196, 48, 'C · 8 位', tABx + 0.35);
  const subB = chip(634, 358, 196, 48, 'B · 8 位', tABx + 0.35);
  const subK = chip(866, 358, 196, 48, 'k · 1 位', tABx + 0.35);
  // r11：三块原先同时滑向同一个 x，末段互相压叠成乱码。改成收拢成紧挨着的一排（间距 8px，全程不重叠），
  // 到位后先退场，合起来的值牌再出现，两拨文字不在同一时刻叠在一起。
  [[subC, 234, 262], [subB, 634, 466], [subK, 866, 670]].forEach(([e, x0, x1]) => {
    to(e, tJoin, { x: x1 - x0, duration: 0.4, ease: 'power2.inOut' });
    fadeOnly(e, tJoin + 0.3, 0.12);
  });
  const subBx = chip(564 - 170, 358, 340, 48, '8 + 8 + 1 = 17 位', tJoin + 0.42);
  fadeOut(subBx, tISJ - 0.1, { d: 0.3 });
  sfx('pop', tJoin + 0.42, { g: 0.4 });

  // ═══ 指令列表（右边一列）════════════════════════════════
  const LX = 1150, LY = 466, RH = 36;
  const listing = (code, t0, head, rh = RH, y0 = LY) => {
    const hd = mono(LX, y0 - 36, head, { size: 28, color: DIM, w: 640 });
    fadeIn(hd, t0, { d: 0.3 });
    const rows = code.map((it, i) => row(LX, y0 + i * rh, it, rh, rh <= 32 ? 28 : 30));
    rows.forEach((e, i) => fadeIn(e, t0 + 0.1 + i * 0.1, { d: 0.25 }));
    return { hd, rows };
  };
  const dropListing = (L2, t) => {
    L2.rows.forEach((e) => fadeOut(e, t, { d: 0.3 }));
    fadeOut(L2.hd, t, { d: 0.25 });
  };
  const A1 = DATA.chapters.parse.runs[0].listing[0].code;
  const V40 = DATA.add.listings['4.0.1'][0].code;
  const V50 = DATA.add.listings['5.0.3'][0].code;
  const V55 = DATA.add.listings['5.5.1'][0].code;
  const lA1 = listing(A1, tC1, 'c06_compile.lua · luac -l', 32);
  // 第 3 句：一条条指令依次亮起
  lA1.rows.forEach((e, i) => { if (i !== 6) barWin(e, [[tByte + 0.2 + (i < 6 ? i : i - 1) * 0.3, tByte + 2.9]]); });
  barWin(lA1.rows[6], [[tC1 + 1.35, tOpen], [tOpAdd, tABx], [tReg + 0.9, tC20]]);
  lA1.rows.forEach((e, i) => { if (i !== 6) to(e, tOp, { opacity: DIMT, duration: 0.35 }); });
  to(lA1.rows[6], tRowC, { color: NAVY, duration: 0.3 });

  // ═══ 底部：源码摘录（每块换的时候先退走，不叠字；全部用定宽空格替代原始 \t）════════
  const SX = 130, SY = 804;
  const srcBlock = (x, y, w, lines, t0, lh, rowT, fs = 28) => {
    const c = code(world, { x, y, w, lines: lines.map((t) => [null, t]), kind: 'c', size: fs, ln: false });
    c.el.style.lineHeight = lh || '1.12';
    c.el.style.padding = '5px 0';
    fromTo(c.el, t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
    c.rows.forEach((r, i) => fadeIn(r, rowT ? rowT[i] : t0 + 0.12 + i * 0.06, { d: 0.25 }));
    return c;
  };
  const dropSrc = (c, t) => to(c.el, t, { autoAlpha: 0, duration: 0.45 });
  // 源码摘录按讲解段合并（r8 每句换一块：有一块只亮 1 秒就换走，相邻两块大半行相同却退场重排一次）。
  // 同一组宏一起摆出来，深蓝带在行间原地移动；一段里后讲到的行用 rowT 推迟出现。并排两栏的段各自写明 drop。
  const SRC = [
    { t: tC1, lines: ['typedef l_uint32 Instruction;'] },
    // 操作码的宽度与位置；讲到「格式」时补上 OpMode 一行
    // r11：enum OpMode 行原来到 c6 开头（1061.27）才进场，稳定 2.7 秒（需 3.1）；
    // 提前到上一句 c5 说完那一刻（1060.67，正好说完「按不同的格式切成几个操作数」）
    { t: tOp, rowT: [tOp + 0.12, tOp + 0.18, Tend('c5')], bands: { 0: [[tOp + 1.5, tABC - 0.45]], 2: [[tIABC, tA - 0.45]] },
      lines: ['#define SIZE_OP  7', '#define POS_OP   0', 'enum OpMode {iABC, ivABC, iABx, iAsBx, iAx, isJ};'] },
    // A、k 与 B、C 两栏并排：左栏讲 A 和 k（讲到 k 时把取 k 的那行也摆出来），讲到 B、C 时右栏出现
    { t: tA, w: 780, drop: tOpen - 0.45, rowT: [tA + 0.12, tA + 0.18, tA + 0.24, tK + 0.4],
      lines: ['#define SIZE_A       8', '#define POS_A        (POS_OP + SIZE_OP)', '#define POS_k        (POS_A + SIZE_A)', '#define GETARG_k(i)  getarg(i, POS_k, 1)'],
      bands: { 0: [[tA + 0.3, tA + 1.5]], 1: [[tA + 1.5, tK]], 3: [[tK + 0.4, tB - 0.2]] } },
    { t: T('c8') - 0.4, x: 930, w: 820, drop: tOpen - 0.45, bands: { 0: [[tB + 0.1, tB + 1.0]], 1: [[tB + 1.0, tOpen - 0.45]] },
      lines: ['#define SIZE_B  8', '#define SIZE_C  8', '#define POS_B   (POS_k + 1)', '#define POS_C   (POS_B + SIZE_B)'] },
    // 拆开 03010022：取操作码、取字段的宏；讲到 ADD 时补上 OP_ADD 的注释行，讲到 A 时带子回到 GETARG_A
    { t: tOpen, rowT: [tOpen + 0.12, tOpen + 0.18, tOpen + 0.24, tOpAdd],
      bands: { 0: [[tOpHex, tOpDec]], 1: [[tOpDec, tOpAdd - 0.45]], 3: [[tOpAdd + 0.2, tAVal - 0.1]], 2: [[tAVal, tKVal - 0.45]] },
      lines: [
        '#define GET_OPCODE(i)       (cast(OpCode, ((i)>>POS_OP) & MASK1(SIZE_OP,0)))',
        '#define getarg(i,pos,size)  (cast_int(((i)>>(pos)) & MASK1(size,0)))',
        '#define GETARG_A(i)         getarg(i, POS_A, SIZE_A)',
        'OP_ADD,  /* A B C   R[A] := R[B] + R[C] */',
      ] },
    { t: tKVal, y: 782, w: 1000, lh: '1.08', bands: { 0: [[tKVal, tBVal]], 2: [[tBVal, tCVal]], 4: [[tCVal, tABx - 0.45]] },
      lines: [
        '#define GETARG_k(i)  getarg(i, POS_k, 1)',
        '#define GETARG_B(i)  \\',
        '  check_exp(checkopm(i, iABC), getarg(i, POS_B, SIZE_B))',
        '#define GETARG_C(i)  \\',
        '  check_exp(checkopm(i, iABC), getarg(i, POS_C, SIZE_C))',
      ] },
    // iABx：Bx 的宽度与位置；讲到「常量」时补上 LOADK
    // r11：OP_LOADK 行原来 1096.18 才进场、1098.7 就退，稳定 2.4 秒（需 3.1）：
    // 进场提前到上一句 c14 说完那一刻（1095.88），换段推迟 0.55 秒到旁白念「把」时（1099.60），旧段退完再接新段
    { t: tABx, rowT: [tABx + 0.12, tABx + 0.18, Tend('c14')], bands: { 0: [[tMerge, tBx17]], 1: [[tBx17, tKx - 0.45]], 2: [[tKx + 0.3, tISJ - 0.45]] },
      lines: ['#define SIZE_Bx  (SIZE_C + SIZE_B + 1)', '#define POS_Bx   POS_k', 'OP_LOADK,  /* A Bx   R[A] := K[Bx] */'] },
    // r11：为让上一段 OP_LOADK 多留，sJ 段推迟 0.55 秒进场（1099.60，仍早于「25 位」）
    { t: tISJ + 0.55, bands: { 0: [[tS25 + 1.4, tS25 + 2.5]], 2: [[tS25 + 2.5, t85a - 0.45]] },
      lines: ['#define SIZE_sJ  (SIZE_Bx + SIZE_A)', '#define POS_sJ   POS_A', 'OP_JMP,  /* sJ     pc += sJ */'] },
    { t: t85a, drop: tRegA - 0.45, bands: { 0: [[t85 + 0.9, tRegA - 0.45]] },
      lines: ['#define NUM_OPCODES  ((int)(OP_EXTRAARG) + 1)'] },
    { t: tFlow + 2.6, drop: t50 - 0.85, lines: ['OP_ADD,  /* A B C   R[A] := R[B] + R[C] */'] },
    // 5.4 起 ADD 的整数快路：句子一开口就摆出来（原先到「跳过」才出现，3 秒就换走）；先亮判断，再亮跳过 MMBIN 的 pc++
    // c33 开头这次判断不成立：if 那一行再亮一次，之后才换成 MMBIN 的代码（随列表一起上移 130px，字号 30）
    { t: T('c32') + 0.2, y: 648, lh: '1.08', fs: 30, bands: { 1: [[T('c32') + 0.6, tSkip - 0.2], [tBack + 0.2, tExec - 0.45]], 4: [[tSkip, tBack - 0.05]] },
      lines: [
        '#define op_arith_aux(L,v1,v2,iop,fop) {  \\',
        '  if (ttisinteger(v1) && ttisinteger(v2)) {  \\',
        '    StkId ra = RA(i);  \\',
        '    lua_Integer i1 = ivalue(v1); lua_Integer i2 = ivalue(v2);  \\',
        '    pc++; setivalue(s2v(ra), iop(L, i1, i2));  \\',
      ] },
    // MMBIN 只留三行，2.5 秒读得完：入口、取回前一条算术指令、取事件号（C = 6 → TM_ADD 接着在上面讲）
    { t: tExec + 0.05, y: 656, fs: 30, drop: tNote - 0.1, bands: { 0: [[tFall, tNote - 0.1]] },
      lines: [
        'vmcase(OP_MMBIN) {',
        '  Instruction pi = *(pc - 2);  /* original arith. expression */',
        '  TMS tm = (TMS)GETARG_C(i);',
      ] },
  ];
  const srcs = SRC.map((o) => srcBlock(o.x != null ? o.x : SX, o.y != null ? o.y : SY, o.w || 1620, o.lines, o.t, o.lh, o.rowT, o.fs));
  SRC.forEach((o, i) => {
    const d = o.drop != null ? o.drop : (i + 1 < SRC.length ? SRC[i + 1].t - 0.45 : null);
    if (d != null) dropSrc(srcs[i], d);
    if (o.bands) for (const k in o.bands) barWin(srcs[i].rows[+k], o.bands[k]);
  });

  // ═══ 注解 ═══════════════════════════════════════════════
  // 注解从 y+94 起，两行 78px：框高 190 才装得下（原来 150，底边框横穿第二行「行。」）
  const gByte = titled(130, 430, 1000, 190, '字节码', tByte + 1.45, '字节码', '编译出的指令', 950);
  fadeOut(gByte.f, tOp - 0.45, { d: 0.35 });
  fadeOut(gByte.g, tOp - 0.45, { d: 0.35 });

  // ═══ 第 17 句：85 种操作码 ═════════════════════════════
  const gridSvg = svg('svg', { width: 790, height: 240, viewBox: '0 0 790 240', style: 'display:block;overflow:visible' }, world);
  gridSvg.style.position = 'absolute'; px(gridSvg, 300, 400);
  const gcell = [];
  for (let i = 0; i < 85; i++) {
    const r = Math.floor(i / 17), c = i % 17;
    const rc = svg('rect', { x: c * 46, y: r * 46, width: 42, height: 42, fill: '#F8F8F8', stroke: '#CCCCCC', 'stroke-width': 2 }, gridSvg);
    gcell.push({ rc, r, i });
  }
  fromTo(gridSvg, t85a, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power2.out' });
  const gAdd = note(150, 498, 'ADD', { w: 120, size: 28, color: NAVY });
  fadeIn(gAdd, t85, { d: 0.3 });
  const gRange = note(300, 650, '操作码 0 … 84', { w: 320, size: 28 });
  fadeIn(gRange, t85 + 0.4, { d: 0.3 });
  F((t) => {
    for (const g of gcell) {
      let fill = '#F8F8F8', stroke = '#CCCCCC';
      if (t >= t85a + g.r * 0.25) { fill = NAVY; stroke = NAVY; }
      if (t >= t85) { fill = g.i === 34 ? NAVY : PAST; stroke = NAVY; }
      if (g._f !== fill) { g._f = fill; g.rc.setAttribute('fill', fill); g.rc.setAttribute('stroke', stroke); }
    }
  });
  fadeOut(gridSvg, tRegA - 0.1, { d: 0.35 });
  fadeOut(gAdd, tRegA - 0.1, { d: 0.3 });
  fadeOut(gRange, tRegA - 0.1, { d: 0.3 });

  // ═══ 第 18–20 句：操作数就是寄存器 ═════════════════════
  const RX = 150, RY = 500, RCW = 170, RCH = 64;
  const regCells = [0, 1, 2, 3].map((i) => {
    const c = cell(world, { x: RX + i * 190, y: RY, w: RCW, h: RCH, text: 'R' + i + ' = ' + [1, 2, 3, 6][i], cls: 'solid' });
    add3d(c, RCW, RCH, 10, 'navy');
    return c;
  });
  // 85 格的方阵在 tRegA−0.1 起退 0.35 秒：寄存器格等它退完再进（r9 两者叠了 0.25 秒，「ADD」压在 R0 上）
  regCells.forEach((e, i) => fadeIn(e, tRegA + 0.3 + i * 0.08, { d: 0.3 }));
  const regEq = chip(RX, 414, 420, 54, 'R[0] = R[1] + R[3]', tFlow, 34);
  past(regCells[2], tFlow);
  F((t) => {
    const t2 = t >= tFlow ? 'lav' : 'navy';
    if (regCells[2]._th3d !== t2) { regCells[2]._th3d = t2; regCells[2]._box3d.setTheme(t2); }
    const t13 = t >= tFlow23 ? 'lav' : 'navy';
    if (regCells[1]._th3d !== t13) { regCells[1]._th3d = t13; regCells[1]._box3d.setTheme(t13); regCells[3]._box3d.setTheme(t13); }
  });
  const w1 = path(ov, 'M' + (RX + 190 + RCW / 2) + ',' + (RY + RCH) + ' L' + (RX + 190 + RCW / 2) + ',' + (RY + RCH + 20) + ' L' + (RX + RCW / 2) + ',' + (RY + RCH + 20) + ' L' + (RX + RCW / 2) + ',' + (RY + RCH + 4), 'navy', { w: 2.5 });
  const w2 = path(ov, 'M' + (RX + 570 + RCW / 2) + ',' + (RY + RCH) + ' L' + (RX + 570 + RCW / 2) + ',' + (RY + RCH + 32) + ' L' + (RX + 40) + ',' + (RY + RCH + 32) + ' L' + (RX + 40) + ',' + (RY + RCH + 4), 'navy', { w: 2.5 });
  arrowIn(w1, tFlow, 0.5); arrowIn(w2, tFlow + 0.2, 0.5);
  swapAt(regCells[0].querySelector('.v'), 'R0 = 1', 'R0 = 8', tFlow + 0.45);
  past(regCells[1], tFlow23); past(regCells[3], tFlow23);
  past(regEq, tRvm + 1.2);
  const gRvm = titled(130, 614, 1000, 150, '寄存器式虚拟机', tRvm - 0.3, '寄存器式虚拟机', '按编号读写', 950);
  regCells.forEach((e) => fadeOut(e, t40 - 0.6, { d: 0.3 }));
  fadeOut(regEq, t40 - 0.6, { d: 0.3 });
  to(w1, t40 - 0.6, { opacity: 0, duration: 0.3 }); to(w2, t40 - 0.6, { opacity: 0, duration: 0.3 });
  fadeOut(gRvm.f, t40, { d: 0.35 });
  fadeOut(gRvm.g, t40, { d: 0.35 });

  // ═══ 第 21 句起：Lua 4.0 的栈式指令 ═════════════════════
  dropListing(lA1, t40);
  // 位条到这里已经没有意义了（讲的是 4.0 的指令），整块收走；
  // 空出来的上半屏换成「寄存器式 vs 栈式」的对照，不留一排空灰条。
  to(barSvg, t40, { opacity: 0, duration: 0.4 });
  const cmpF = frame(world, { x: 140, y: 160, w: 960, h: 148 });
  h('div', 'head', cmpF, '同一条加法，两种指令');
  const cmpA = h('div', 'abs', cmpF, '寄存器式　ADD 0 1 2');
  px(cmpA, 24, 76); cmpA.style.font = '400 30px "Mono", "Sans SC"'; cmpA.style.color = NAVY;
  const cmpB = h('div', 'abs', cmpF, '栈式　　　ADD');
  px(cmpB, 460, 76); cmpB.style.font = '400 30px "Mono", "Sans SC"'; cmpB.style.color = NAVY;
  fadeIn(cmpF, t40 + 0.4, { d: 0.35 });
  fadeOut(cmpF, t31, { d: 0.35 });
  const l40 = listing(V40, t40 + 0.25, '4.0.1 · add.lua');
  const luaName = mono(140, 366, 'add.lua', { size: 28, color: NAVY });
  fadeIn(luaName, tSrc - 0.15, { d: 0.3 });
  const luaSrc = code(world, { x: 140, y: 396, w: 560, lines: DATA.add.src.map((t) => [null, t]), kind: 'lua', size: 30, ln: false });
  luaSrc.el.style.lineHeight = '1.3';
  luaSrc.el.style.padding = '10px 0';
  fromTo(luaSrc.el, tSrc, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
  luaSrc.rows.forEach((r, i) => fadeIn(r, tSrc + 0.12 + i * 0.12, { d: 0.3 }));
  luaSrc.rows.forEach((r, i) => barWin(r, [[tSrc + 0.2 + i * 0.7, tArrow]]));
  // 交给编译器
  const compW = path(ov, 'M720,506 L1100,506', 'navy', { w: 2.5 });
  arrowIn(compW, tArrow, 0.6);
  const compLab = mono(790, 468, 'luac -l', { size: 28, color: DIM });
  fadeIn(compLab, tArrow - 0.3, { d: 0.3 });
  barWin(l40.rows[5], [[tOther, tSum]]);
  barWin(l40.rows[6], [[tStore, tRow3]]);
  to(l40.rows[5], tOther, { color: NAVY, duration: 0.3 });
  to(l40.rows[6], tRow3, { color: NAVY, duration: 0.3 });

  // 栈：b 与 c 依次压上去（源码与箭头在这一句之前退场）
  fadeOut(luaSrc.el, tC24 - 0.35, { d: 0.3 }); fadeOut(luaName, tC24 - 0.35, { d: 0.3 });
  fadeOut(compW, tC24 - 0.35, { d: 0.3 }); fadeOut(compLab, tC24 - 0.35, { d: 0.3 });
  const stF = frame(world, { x: 170, y: 396, w: 260, h: 290 });
  add3d(stF, 260, 290, 10, 'white');
  h('div', 'head', stF, '栈');
  fadeIn(stF, tC24, { d: 0.3 });
  const STX = 200, STW = 200, STH = 68;
  const cellB = cell(world, { x: STX, y: 606, w: STW, h: STH, text: 'b = 2', cls: 'solid' });
  const cellC = cell(world, { x: STX, y: 538, w: STW, h: STH, text: 'c = 3', cls: 'solid' });
  // 弹出两个之后栈是空的：和压回栈底那一格（r9 压在第三格，下面空着两格，不像栈）
  const cellR = cell(world, { x: STX, y: 606, w: STW, h: STH, text: '5', cls: 'solid' });
  add3d(cellB, STW, STH, 10, 'navy');
  add3d(cellC, STW, STH, 10, 'navy');
  add3d(cellR, STW, STH, 10, 'navy');
  F((t) => {
    const th = (t >= tNoArg && t < tPop) ? 'lav' : 'navy';
    if (cellB._th3d !== th) { cellB._th3d = th; cellB._box3d.setTheme(th); cellC._box3d.setTheme(th); }
  });
  const topLab = note(454, 482, '栈顶', { w: 120, size: 28 });
  fadeIn(topLab, tPush - 0.2, { d: 0.3 });
  fadeIn(cellB, tPush, { d: 0.3 });
  fadeIn(cellC, tPush + 0.4, { d: 0.3 });
  sfx('key', tPush, { g: 0.3 });
  // ADD 不带操作数：栈顶两格被圈住
  const plus = svg('svg', { width: 60, height: 40, viewBox: '0 0 60 40', style: 'display:block;overflow:visible' }, world);
  plus.style.position = 'absolute'; px(plus, STX + STW + 52, 572);
  svg('path', { d: 'M12,20 L48,20 M30,2 L30,38', stroke: NAVY, 'stroke-width': 3, fill: 'none' }, plus);
  fromTo(plus, tNoArg, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
  past(cellB, tNoArg); past(cellC, tNoArg);
  l40.rows.forEach((e, i) => { if (i < 3 || i === 7) to(e, tDim40, { opacity: DIMT, duration: 0.35 }); });
  // 弹出两个、相加、压回一个
  to(cellB, tPop, { backgroundColor: NAVY, color: PAGE, borderColor: NAVY, duration: 0.2 });
  to(cellC, tPop, { backgroundColor: NAVY, color: PAGE, borderColor: NAVY, duration: 0.2 });
  to(cellB, tPop, { x: 300, duration: 0.45, ease: 'power2.in' });
  to(cellB, tPop + 0.45, { autoAlpha: 0, duration: 0.2 });
  to(cellC, tPop + 0.18, { x: 300, duration: 0.45, ease: 'power2.in' });
  to(cellC, tPop + 0.63, { autoAlpha: 0, duration: 0.2 });
  pop(cellR, tPop + 0.55, { from: 1.2, g: 0.5 });
  fadeOut(topLab, tPop, { d: 0.25 });
  fadeOut(plus, tPop, { d: 0.25 });
  keyed(cellR.querySelector('.v')).at(tSum, { html: '2 + 3 = 5' });
  // 最后弹出来存进 a
  to(cellR, tStore, { x: 270, duration: 0.7, ease: 'power2.inOut' });
  keyed(cellR.querySelector('.v')).at(tStore + 0.5, { html: 'a = 5' });
  // 注解三行 118px：框高 230 才装得下（原来 200，底边框横穿第三行）
  const gStack = titled(700, 466, 430, 230, '栈式虚拟机', T('c28', '栈顶') - 0.35, '栈式虚拟机', '栈顶取值', 390);   // r11：原先念到「栈式虚拟机」才进，句首 2.1 秒没有新的一步；改为念到「栈顶」就进
  // r11：注解框进框之后 3.1 秒画面不动（像素静止闸门报 STILL）。念到「栈式虚拟机」时把整块框体垫成深蓝（430×230，同帧切换）；
  //      框里的注解卡是浅底深字，原样压在深蓝框体上，仍可读
  barWin(gStack.f, [[T('c28', '栈式') - 0.05, Tend('c28') + 0.2]]);

  // ═══ 第 29 句起：5.0 的一条 ADD ═════════════════════════
  dropListing(l40, t50);
  fadeOnly(cellR, t50, 0.3);
  fadeOut(stF, t50, { d: 0.3 });
  fadeOut(gStack.f, t50, { d: 0.3 });
  fadeOut(gStack.g, t50, { d: 0.3 });
  const l50 = listing(V50, t50 + 0.25, '5.0.3 · add.lua');
  barWin(l50.rows[3], [[tAdd2, Tend('c30')]]);   // r11：原先 tFew+1.6 就熄，「每条指令带的东西多了」后半句没有对应的亮条
  to(l50.rows[3], tAdd2, { color: NAVY, duration: 0.3 });
  const reg2 = [0, 1, 2].map((i) => {
    const c = cell(world, { x: RX + i * 190, y: RY, w: RCW, h: RCH, text: 'R' + i + ' = ' + [1, 2, 3][i], cls: 'solid' });
    add3d(c, RCW, RCH, 10, 'navy');
    return c;
  });
  reg2.forEach((e, i) => fadeIn(e, t50 + 0.5 + i * 0.08, { d: 0.3 }));
  const eq2 = chip(RX, 414, 420, 54, 'R[0] = R[1] + R[2]', tEq2, 34);
  swapAt(reg2[0].querySelector('.v'), 'R0 = 1', 'R0 = 5', tFew + 0.6);
  const n40 = DATA.add.listings['4.0.1'][0].n, n50 = DATA.add.listings['5.0.3'][0].n;
  swapAt(l50.hd._sp, '5.0.3 · add.lua', '4.0.1 ' + n40 + ' 条  →  5.0.3 ' + n50 + ' 条', tFew);
  barWin(l50.hd, [[tFew, t31 - 0.2]]);

  // ═══ 第 31 句起：5.5 的 ADD 后面跟着 MMBIN ═══════════════
  dropListing(l50, t31 - 0.2);
  reg2.forEach((e) => fadeOut(e, t31 - 1.0, { d: 0.3 }));
  fadeOut(eq2, t31 - 1.0, { d: 0.3 });
  // 这一段整体上移 130px（r9 上方 y150–430 空着、内容挤在下半屏）：源码、编译箭头、5.5.1 列表、下面的 C 源码都往上提；
  // 先等「同一条加法」那块框退完再进，免得 add.lua 叠在退场中的框上
  const UP = 130, LY55 = LY - UP, rowTop = (i) => (LY55 + i * RH + 7) + 'px';
  const l55 = listing(V55, t31, '5.5.1 · add.lua', RH, LY55);
  // 还是同一个 add.lua：5.5 编出来就是右边这几条
  const luaName3 = mono(140, 366 - UP, 'add.lua', { size: 28, color: NAVY });
  fadeIn(luaName3, t31 + 0.3, { d: 0.3 });
  const luaSrc3 = code(world, { x: 140, y: 396 - UP, w: 560, lines: DATA.add.src.map((t) => [null, t]), kind: 'lua', size: 30, ln: false });
  luaSrc3.el.style.lineHeight = '1.3';
  luaSrc3.el.style.padding = '10px 0';
  fromTo(luaSrc3.el, t31 + 0.36, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
  luaSrc3.rows.forEach((r, i) => fadeIn(r, t31 + 0.48 + i * 0.12, { d: 0.3 }));
  const compW3 = path(ov, 'M720,' + (506 - UP) + ' L1100,' + (506 - UP), 'navy', { w: 2.5 });
  arrowIn(compW3, t31 + 0.4, 0.6);
  const compLab3 = mono(790, 468 - UP, 'luac -l', { size: 28, color: DIM });
  fadeIn(compLab3, t31 + 0.4, { d: 0.3 });
  const pcMark = h('div', 'abs', world); px(pcMark, 1104, LY55 + 4 * RH + 7, 26, 22);
  const pcSvg = svg('svg', { width: 26, height: 22, viewBox: '0 0 26 22' }, pcMark);
  svg('path', { d: 'M0,0 L26,11 L0,22 Z', fill: RED }, pcSvg);
  fadeIn(pcMark, tMMBIN, { d: 0.3 });
  to(l55.rows[4], tAdd4, { color: NAVY, duration: 0.3 });
  // 执行顺序：数字 → ADD 做完，pc 跳过 MMBIN 到 RETURN；不是数字 → pc 回到 ADD 再走一遍，这次判断不成立，落到 MMBIN。
  // 指针与深蓝带始终在同一行（r9：落到 MMBIN 之前 2 秒，带已在 MMBIN、指针还停在 RETURN）
  barWin(l55.rows[4], [[t31 + 0.9, tMMBIN], [tDim55, tSkip], [tBack, tFall]]);
  barWin(l55.rows[5], [[tMMBIN, tDim55], [tFall, Infinity]]);
  barWin(l55.rows[6], [[tSkip, tBack]]);
  l55.rows.forEach((e, i) => { if (i < 4) to(e, tDim55, { opacity: DIMT, duration: 0.3 }); });
  // 两个数字相加：ADD 做完就跳过 MMBIN
  to(pcMark, tSkip, { top: rowTop(6), duration: 0.5, ease: 'power2.inOut' });
  sfx('blip', tSkip, { g: 0.45 });
  // 碰上不是数字的操作数：从 ADD 再来一遍
  to(pcMark, tBack, { top: rowTop(4), duration: 0.45, ease: 'power2.inOut' });
  sfx('tick', tBack, { g: 0.35 });
  // 执行才落到 MMBIN
  to(l55.rows[5], tFall, { color: NAVY, duration: 0.3 });
  to(pcMark, tFall, { top: rowTop(5), duration: 0.4, ease: 'power2.inOut' });
  sfx('blip', tFall, { g: 0.4 });

  // add.lua 与编译箭头留到元方法框进场前才退（原先在 tFall 就退，左半屏空 2.7 秒）
  fadeOut(luaSrc3.el, tNote - 0.35, { d: 0.3 }); fadeOut(luaName3, tNote - 0.35, { d: 0.3 });
  fadeOut(compW3, tNote - 0.35, { d: 0.3 }); fadeOut(compLab3, tNote - 0.35, { d: 0.3 });
  // 由 MMBIN 去查元方法
  const tmF = frame(world, { x: 130, y: 396 - UP, w: 940, h: 356 });
  h('div', 'head', tmF, '元方法标记 · ltm.h');
  fadeIn(tmF, tNote, { d: 0.3 });
  const tmCode = code(world, { x: 154, y: 468 - UP, w: 900, lines: [
    'typedef enum {',
    '  TM_INDEX,',
    '  TM_NEWINDEX,',
    '  TM_GC,',
    '  TM_MODE,',
    '  TM_LEN,',
    '  TM_EQ,  /* last tag method with fast access */',
    '  TM_ADD,',
  ].map((t) => [null, t]), kind: 'c', size: 28, ln: false });
  tmCode.el.style.lineHeight = '1.12';
  tmCode.el.style.padding = '6px 0';
  fromTo(tmCode.el, tNote, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
  barWin(tmCode.rows[7], [[tRule, Infinity]]);
  const tmNote = chip(130, 396 - UP + 356 + 22, 520, 56, 'MMBIN：C = 6 → TM_ADD', tRule, 30);

  // ── 声音 ────────────────────────────────────────────────
  sfx('whoosh', tC1, { g: 0.45 });
  sfx('tick', tHex, { g: 0.4 });
  sfx('tick', tByte + 0.2, { g: 0.35 });
  sfx('tick', tOp, { g: 0.4 });
  sfx('blip', tABC, { g: 0.4 });
  sfx('tick', tA, { g: 0.35 });
  sfx('tick', tK, { g: 0.35 });
  sfx('tick', tK + 0.4, { g: 0.3 });
  sfx('tick', tB, { g: 0.35 });
  sfx('tick', tC, { g: 0.35 });
  sfx('pop', tOpHex, { g: 0.45 });
  sfx('pop', tOpDec, { g: 0.45 });
  sfx('pop', tOpAdd, { g: 0.45 });
  sfx('pop', tAVal, { g: 0.45 });
  sfx('pop', tKVal, { g: 0.4 });
  sfx('pop', tBVal, { g: 0.4 });
  sfx('pop', tCVal, { g: 0.4 });
  sfx('whoosh', tABx, { g: 0.45 });
  sfx('whoosh', tISJ, { g: 0.45 });
  sfx('drive', t85a, { g: 0.35 });
  sfx('blip', tReg, { g: 0.4 });
  sfx('pop', tFlow, { g: 0.5 });
  sfx('whoosh', t40, { g: 0.45 });
  sfx('pop', tPop + 0.55, { g: 0.5 });
  sfx('pop', tStore + 0.5, { g: 0.5 });
  sfx('whoosh', t50, { g: 0.45 });
  sfx('tick', tMMBIN, { g: 0.45 });
  sfx('blip', tSkip, { g: 0.45 });
  sfx('chime', tNote, { g: 0.4 });
});
