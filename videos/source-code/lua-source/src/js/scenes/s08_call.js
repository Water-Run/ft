// call：第 08 章「调用」。同样是递归，结局却有三样：深递归把 Lua 自己的栈用光，
// 经 pcall 的递归把 C 的栈用光，尾调用两个栈都不长。
// 主画面：两条并排的栈 —— 左边是 Lua 自己的栈（navy 值格，一格一个寄存器），右边是 C 的栈（ink 黑格）；
//          左边栈旁贴着 CallInfo 卡片（一层一张），两条栈下各有一条用量条；底部整条是源码摘录。
// 事实：FACTS F16、F17、F39、P22、P24、P25、Q05、Q20；DATA.chapters.call 的程序与真实回显；
//       ldo.c / lstate.h / lvm.c / ldo.h / lopcodes.h 的原文摘录。
scene('call', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const V = DATA.chapters.call;
  const OUT = V.runs[0].out;                 // 真实回显的六行

  // 本场景的样式（只属于本场）
  const st = document.createElement('style');
  st.textContent = '.call8 .cell.ck{background:#000;color:#fff;border-color:#fff}' +
    '.call8 .cell.occ{background:#000080;color:#fff;border-color:#000080}' +
    '.call8 .bx.occ{background:#000080;color:#fff;border-color:#000080}' +
    '.call8 .bk.occ{background:#000080;color:#fff;border-color:#000080}' +
    '.call8 .kc{position:absolute;border:2px solid var(--navy);background:#fff;padding:6px 14px;box-sizing:border-box;' +
    'font:400 28px/1.35 "Inter","Sans SC";color:var(--ink);white-space:normal;display:flex;align-items:center}' +
    '.call8 .kc b{font-family:"Mono","Sans SC";font-weight:500;color:var(--navy)}' +
    '.call8 .kc span{position:relative}' +
    '.call8 .hlon b{color:#fff !important}' +
    // 框反白时标题不跟着变白：.frame .cap 自带白底、又压在高亮带之上，变白就成了白底白字（r11 复检帧里「调用帧」看不见）。
    // 标题保持白底深蓝字，与框里反白后变白底的牌子同一套读法。
    '.call8 .bx{position:absolute;border:2px solid var(--rule);background:#fff;box-sizing:border-box;' +
    'font:500 34px/1 "Mono","Sans SC";color:var(--navy);text-align:center;display:flex;align-items:center;justify-content:center}' +
    '.call8 .bk{position:absolute;border:2px solid var(--navy);background:#fff;box-sizing:border-box;' +
    'font:500 30px/1.1 "Inter","Sans SC";color:var(--navy);text-align:center;display:flex;align-items:center;justify-content:center;padding:0 10px}' +
    '.call8 .bk span{position:relative}';   // 高亮条垫在文字底下，文字自己压在条上
  document.head.appendChild(st);
  world.classList.add('call8');

  // 给栈格与调用帧加纯平涂斜二测 3D 顶面与右侧面（正面留给元素自身底色与高亮条，零阴影零渐变）
  const add3d = (el, w, hh, d = 8, theme = 'sheet', sw = 1.5) => {
    const sv = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, el);
    el.insertBefore(sv, el.firstChild);
    const bx = obox(sv, 0, 0, w, hh, d, theme, { sw });
    bx.frontEl.style.display = 'none';
    el._box3d = bx;
    return bx;
  };

  // ── 透明度按 t 直接算：同一属性上不叠补间，正放倒放一致 ──
  const OPM = new Map();
  const op = (el, t, a, d = 0.34) => {
    if (!OPM.has(el)) OPM.set(el, []);
    const arr = OPM.get(el);
    arr.push({ t, a, d });
    arr.sort((x, y) => x.t - y.t);
  };
  const HIDE = (el) => { if (!OPM.has(el)) op(el, 0, 0); };
  const SHOW = (el, t, a = 1, d) => { HIDE(el); op(el, t, a, d); };
  F((t) => {
    for (const [el, ks] of OPM) {
      let cur = 1, prev = 1;
      for (const k of ks) {
        if (t < k.t) break;
        const u = clamp((t - k.t) / (k.d || 0.34));
        cur = prev + (k.a - prev) * (1 - (1 - u) * (1 - u));
        prev = k.a;
      }
      el.style.opacity = cur.toFixed(3);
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
  // 深蓝带（此刻正在讲）：带与文字同帧切换 ——
  // 带自己淡入淡出的半路会出现「白字压半透明深蓝」（对比度 2~4:1）或「深蓝字压正在退的深蓝带」（同色压同色），两种都不合格。
  // 宿主累计不透明度不到 BARGATE 时先不亮带：那时底色还压不住字（条必须实心）。
  // 同一行先后被讲到多次：所有时段取并集（否则后一次登记会盖掉前一次，那一段就没有高亮）
  const HLW = new Map();
  // 高亮窗规范化（与 s05_parse 同一套口径）：同一目标上的窗口，短于 HL_MIN 的拉到 HL_MIN，
  // 间隔小于 HL_GAP 的并成一段 —— 短窗会让条闪一两帧，小缝会让条掉一两帧。
  // 状态仍只由 t 决定：规范化只依赖登记下来的窗口表，窗口数变了就重算。
  const HL_MIN = 0.45, HL_GAP = 0.6;
  const HNN = new Map();
  const normWin = (win) => {
    const hit = HNN.get(win);
    if (hit && hit.n === win.length) return hit.out;
    const s = win.map(([a, b]) => [a, b]).sort((x, y) => x[0] - y[0]);
    for (const w of s) if (w[1] !== Infinity && w[1] - w[0] < HL_MIN) w[1] = w[0] + HL_MIN;
    const out = [];
    for (const w of s) {
      const last = out[out.length - 1];
      if (last && w[0] - last[1] < HL_GAP) { if (w[1] > last[1]) last[1] = w[1]; }
      else out.push(w);
    }
    HNN.set(win, { n: win.length, out });
    return out;
  };
  const hl = (el, t0, t1 = Infinity, o = {}) => {
    if (!el._bar) {
      el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild);
    }
    if (!HLW.has(el)) {
      HLW.set(el, []);
      const b = el._bar;
      F((t) => {
        let on = false, a = 0, c = 0;
        for (const [x, y] of normWin(HLW.get(el))) if (t >= x && t < y) { on = true; a = x; c = y; break; }
        if (on && effOp(el) < BARGATE) on = false;
        if (on !== el._hlon) {
          el._hlon = on;
          el.classList.toggle('hlon', on);
          if (el._box3d) el._box3d.setTheme(on ? 'navy' : (el._base3d || 'sheet'));
        }
        const ov = on ? '1' : '0';
        if (b.style.opacity !== ov) b.style.opacity = ov;
        if (on) softenCode(b, t, a, c);
      });
    }
    HLW.get(el).push([t0, t1]);
    return el;
  };
  // 一段东西：在 [t0,t1) 之间在场
  const seg = (t0, t1, els) => {
    for (const e of [].concat(els)) {
      SHOW(e, t0);
      if (t1 != null) op(e, t1, 0, 0.35);
    }
  };
  // 文字按时刻换（HTML）
  const TXM = new Map();
  const textAt = (el, steps) => {
    const arr = steps.map((s) => [s[0], s[1]]).sort((a, b) => a[0] - b[0]);
    TXM.set(el, arr); el.innerHTML = arr[0][1];
  };
  F((t) => {
    for (const [el, arr] of TXM) {
      let html = arr[0][1];
      for (const [tt, v] of arr) { if (t >= tt) html = v; else break; }
      if (el._h !== html) { el._h = html; el.innerHTML = html; }
    }
  });
  // 值格：正在讲的那几格填实心深蓝（白字），讲过以后回到白底
  // 同一格可以有几段「正在讲」的时段：按各时段取并集（两段之间要留出空档，否则看着像闪）
  const OCC = new Map();
  const occ = (el, t0, t1) => { const w = OCC.get(el) || []; w.push([t0, t1]); OCC.set(el, w); };
  F((t) => {
    for (const [el, ws] of OCC) {
      const on = ws.some(([a, b]) => t >= a && t < b);
      if (el._occ !== on) {
        el._occ = on;
        el.classList.toggle('occ', on);
        if (el._box3d) el._box3d.setTheme(on ? 'navy' : (el._base3d || 'sheet'));
      }
    }
  });

  // ── 时刻 ──
  const tA0 = T('k1') + 0.30;                 // 第一种写法开始往下长
  const tA100k = T('k2', '十万层');
  const tA499k = T('k3', '499990');
  const tB0 = T('k5') + 0.40;
  const tB197 = T('k7', '200');
  const tC0 = T('k9') + 0.40;
  const tC10m = T('k10', '一千万层');
  sfx('blip', tC10m + 0.55, { g: 0.32, p: 0.38 });
  const tD0 = T('k32');
  const tD499k = T('k38', '五十万层');
  const tE0 = T('k39');
  const tE197 = T('k43', 'C stack overflow') - 0.5;
  const tF0 = T('k44');

  // Q05、Q20：deep 每深一层多占两格。尾调用复用帧，递归次数与栈深分开表示。
  const interp = (kf, t) => {
    if (t <= kf[0][0]) return kf[0][1];
    for (let i = 1; i < kf.length; i++) {
      if (t < kf[i][0]) { const a = kf[i - 1], b = kf[i]; return a[1] + (b[1] - a[1]) * ((t - a[0]) / (b[0] - a[0])); }
    }
    return kf[kf.length - 1][1];
  };
  const PH = [
    { t0: tA0, lua: [[tA0, 1], [tA100k, 100000], [Tend('k2') + 0.02, 100000], [tA499k, 499990]], cc: [[tA0, 1]], grow: 1 },
    { t0: tB0, lua: [[tB0, 1], [tB197, 197]], cc: [[tB0, 1], [tB197, 197]], grow: 1 },
    { t0: tC0, lua: [[tC0, 1], [tC10m, 10000000]], cc: [[tC0, 1]], grow: 0 },
    // 右栏用量尺在 k32 开头把十万层重放一遍（1.4 秒从 0 长到十万），再一路长到 499990
    { t0: tD0, lua: [[tD0, 1], [tD0 + 1.4, 100000], [Tend('k32') + 0.02, 100000], [tD499k, 499990]], cc: [[tD0, 1]], grow: 1 },
    { t0: tE0, lua: [[tE0, 1], [tE197, 197]], cc: [[tE0, 1], [tE197, 197]], grow: 1 },
    // r11：计数到一千万的时刻与 loop(0) 交接对齐（按「一千万层」读完算，原来落在词首，比延后的 loop(0) 早 0.7 秒）
    { t0: tF0, lua: [[tF0, 1], [T('k48', '层'), 10000000]], cc: [[tF0, 1]], grow: 0 },
  ];
  // lv：递归到第几层；slots：Lua 自己的栈占了几格；cc：C 的栈占了几层
  const stateAt = (t) => {
    let p = PH[0];
    for (const q of PH) if (t >= q.t0) p = q;
    const lv = interp(p.lua, t), cc = interp(p.cc, t);
    return { lv, cc, grow: p.grow, slots: p.grow ? Math.round(lv * 2) : 2 };
  };
  const fmtN = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

  // ── 左边：Lua 栈（148..300）、CallInfo 链（332..656）、C 栈（716..892）──
  // 每 2 个寄存器构成一帧（高 112px），帧间留 14px 间隙；CallInfo 与 C 栈间留出 60px 清晰间隔，pcRing 绝不碰卡片
  const LX = 148, LW = 152, LH = 52, R0 = 232, NROW = 6;
  const CX = 716, CW = 176;
  const rowY = (i) => R0 + Math.floor(i / 2) * 126 + (i % 2) * 60;
  const luaCells = [], cCells = [], slotNo = [];
  const CTXT = ['n', 'deep', 'n-1', 'deep', 'n-2', 'deep'];
  for (let i = 0; i < NROW; i++) {
    const c = cell(world, { x: LX, y: rowY(i), w: LW, h: LH, text: CTXT[i], cls: 'nav' });
    c._base3d = 'sheet';
    add3d(c, LW, LH, 8, 'sheet');
    luaCells.push(c); HIDE(c);
    const cc = cell(world, { x: CX, y: rowY(i), w: CW, h: LH, text: '', cls: 'ck' });
    cc._base3d = 'ink';
    add3d(cc, CW, LH, 8, 'ink');
    cCells.push(cc); HIDE(cc);
    const sn = txt(world, 120, rowY(i) + 10, String(i), 'slotno');
    HIDE(sn); slotNo.push(sn);
  }
  // C 栈第 2 格：经过 pcall 的那一层
  const cCellTxt = h('span', '', cCells[1], 'pcall');
  cCellTxt.style.position = 'relative'; cCellTxt.style.fontSize = '30px';
  // 指到这一格的蓝框（黑格上的字是白字，不能垫淡紫底；左侧 706 距 CallInfo 右缘 656 留足 50px 净空）
  const pcRing = path(ov, 'M706,' + (rowY(1) - 6) + ' L904,' + (rowY(1) - 6) + ' L904,' + (rowY(1) + LH + 6) + ' L706,' + (rowY(1) + LH + 6) + ' Z', 'navy', { w: 3, arrow: false });
  HIDE(pcRing);

  // Q05、Q20。标签、读数和单位各占固定位置，增长时只更新数字。
  // 递归深度和尾调用次数是两个量，尾调用时始终只有一个活动帧。
  const luaHdr = txt(world, LX, 153, '', 'mono navy');
  const cHdr = txt(world, CX, 153, '', 'mono ink');
  const meter = (parent, y, columns, cls) => {
    const line = txt(parent, 0, y, '', cls);
    css(line, { display: 'grid', gridTemplateColumns: columns, alignItems: 'baseline',
      fontSize: '28px', lineHeight: '34px', whiteSpace: 'nowrap' });
    const label = h('span', '', line), value = h('b', 'meter-value', line), unit = h('span', '', line);
    css(value, { textAlign: 'right', fontSize: '30px', fontVariantNumeric: 'tabular-nums' });
    unit.style.paddingLeft = '10px';
    return (name, number = '', suffix = '') => {
      if (label.textContent !== name) label.textContent = name;
      if (value.textContent !== number) value.textContent = number;
      if (unit.textContent !== suffix) unit.textContent = suffix;
    };
  };
  const depth = meter(luaHdr, 0, '160px 182px auto', 'lua-depth');
  const size = meter(luaHdr, 34, '160px 182px auto', 'lua-usage');
  const cDepth = meter(cHdr, 0, '68px 60px auto', 'c-depth');
  txt(cHdr, 0, 34, '上限 200 层', 'mono ink').style.fontSize = '28px';

  // 两个用量条：Lua 的栈上限一百万格，C 的调用上限 200 层（底 666，距下方代码块 684 留 18px）
  const BARH = 22;
  const bar = (x, y, w, color) => {
    const track = h('div', 'abs', world); px(track, x, y, w, BARH);
    track.style.background = '#E4E4E4';
    const fill = h('div', 'abs', track); px(fill, 0, 0, 0, BARH); fill.style.background = color;
    return { track, fill, w };
  };
  const luaBar = bar(LX, 644, LW, NAVY), cBar = bar(CX, 644, CW, INK);

  // ── CallInfo 卡片：与每 2 格 Lua 帧严格等高（h=112）并用深蓝折括号相连 ──
  const KY = [rowY(0), rowY(2), rowY(4)], KH = 112, KX = 332, KW = 324;
  const cards = [], brackets = [];
  for (let k = 0; k < 3; k++) {
    const c = h('div', 'abs kc', world); px(c, KX, KY[k], KW, KH);
    c._base3d = 'sheet';
    add3d(c, KW, KH, 8, 'sheet');
    const sp = h('span', '', c);
    textAt(sp, [[0, '第 ' + (k + 1) + ' 层'],
      [T('k19') - 0.3, 'CallInfo · 第 ' + (k + 1) + ' 层']]);   // 第 2、3 张卡在 k19 前 0.25 秒回到画面：先换好字，不在出场后 0.6 秒再改一次
    HIDE(c); cards.push(c);
    const yT = KY[k] + 10, yB = KY[k] + KH - 10, yM = KY[k] + KH / 2;
    const br = path(ov, 'M309,' + yT + ' L319,' + yT + ' L319,' + yB + ' L309,' + yB + ' M319,' + yM + ' L331,' + yM, 'navy', { w: 2.5, arrow: false });
    HIDE(br); brackets.push(br);
  }
  // 卡片之间的链：每一层的 CallInfo 用 previous 指回上一层（lstate.h:190），从下一层画回上一层，
  // 走卡片右侧 668..694 的空隙（卡片的 3D 侧面到 662，C 栈从 716 起）。
  // 原先是两张卡之间 14px 缝里的两小截竖线，k27 讲「连成一条链」时几乎看不见
  const chain = [0, 1].map((k) => {
    const y1 = KY[k + 1] + 40, y2 = KY[k] + KH - 40;
    const p = path(ov, 'M668,' + y1 + ' C702,' + y1 + ' 702,' + y2 + ' 672,' + y2, 'navy', { w: 2.5 });
    HIDE(p); return p;
  });

  // ── 右边：讲解区 ──
  // 三种写法（真程序里的三行）
  const form = (y, label, code) => {
    const e = h('div', 'abs', world);
    css(e, { left: '940px', top: y + 'px', width: '670px', height: '54px', borderLeft: '4px solid ' + NAVY, paddingLeft: '16px', font: '400 28px/1.9 "Inter","Sans SC"', color: DIM, whiteSpace: 'nowrap' });
    // 文字要定位，才能压在 hl() 的深蓝带之上（带是绝对定位的）
    const lb = h('span', '', e, label + '　'); lb.style.position = 'relative';
    const c = h('span', '', e, code); c.style.position = 'relative'; c.style.fontFamily = 'Mono, "Sans SC"'; c.style.color = NAVY;
    HIDE(e); return e;
  };
  const f1 = form(170, '深递归', 'return 1 + deep(n - 1)');
  const f2 = form(230, '经 pcall', 'local ok, err = pcall(viapcall)');
  const f3 = form(290, '尾调用', 'return loop(n - 1)');
  // 每种写法的结局，在终端打出那一行的同时写到这一行的右端（终端回显的中文释义）。
  // 挂在 form 里（随它压淡、收起），放在深蓝带之外；用 div 不用 span，带子亮起时字不跟着反白。
  const outcome = (f, text, overflow, t) => {
    const e = h('div', '', f);
    css(e, { position: 'absolute', left: '708px', top: '0', height: '54px', display: 'flex', alignItems: 'center', gap: '8px',
      font: '500 28px/1 "Inter","Sans SC"', color: overflow ? INK : NAVY, whiteSpace: 'nowrap' });
    if (overflow) {
      const s = svg('svg', { width: 18, height: 18, viewBox: '0 0 18 18' }, e);
      svg('path', { d: 'M2,2 L16,16 M16,2 L2,16', stroke: RED, 'stroke-width': 3, fill: 'none' }, s);
    }
    e.appendChild(document.createTextNode(text));
    SHOW(e, t, 1, 0.3);
    return e;
  };

  // 终端：程序真的跑出来的六行（合成一个元素逐行出现；拆成六行会吃掉同屏文字的额度）
  const tm = term(world, { x: 940, y: 352, w: 760, size: 30 });
  const cmd = tm.cmd('lua c09_call.lua', tA0, { cps: 20, cursorUntil: tA0 + 1.4 });
  appear(cmd.row, tA0 - 0.05);
  const outs = [
    [OUT[0], tA100k + 0.25],
    [OUT[1], tA499k + 0.25],
    [OUT[2], T('k4', 'stack overflow') + 0.25],
    [OUT[3], T('k8', 'C stack overflow') + 0.25],
    [OUT[4], T('k8') + 1.15],
    [OUT[5], T('k10', '一千万层') + 0.55],
  ];
  const outEl = h('div', 'abs', world);
  css(outEl, { left: '940px', top: '397px', width: '780px', font: '400 30px/1.5 "Mono","Sans SC"', color: DIM, whiteSpace: 'pre' });
  const outSteps = []; let acc = [];
  for (const [o, t] of outs) { acc.push(esc(o.replace(/\t/g, '    '))); outSteps.push([t, acc.join('<br>')]); }
  textAt(outEl, outSteps);
  HIDE(outEl);

  // ── k12–k15：调用之前 ──
  const fnCell = cell(world, { x: 1040, y: 200, w: 270, h: 120, text: 'deep', cls: 'nav' });
  const argCell = cell(world, { x: 1350, y: 200, w: 270, h: 120, text: 'n-1', cls: 'nav' });
  const r1 = txt(world, 1040, 164, '1 号', 'mono navy'); r1.style.fontSize = '28px';
  const r2 = txt(world, 1350, 164, '2 号', 'mono navy'); r2.style.fontSize = '28px';
  // Q20 的 CALL 只传入 n-1，只取一个结果。字段编码和实际个数分开标。
  const boxA = h('div', 'abs bx', world, 'A 1'); px(boxA, 980, 338, 240, 96);
  const boxB = h('div', 'abs bx', world, 'B 2'); px(boxB, 1240, 338, 240, 96);
  const boxC = h('div', 'abs bx', world, 'C 2'); px(boxC, 1500, 338, 240, 96);
  const capA = txt(world, 980, 442, '函数在 1 号', 't-note navy');
  const capB = txt(world, 1240, 442, '传 1 个参数', 't-note navy');
  const capC = txt(world, 1500, 442, '取 1 个结果', 't-note navy');
  for (const cap of [capA, capB, capC]) css(cap, { width: '240px', textAlign: 'center' });
  const callTxt = txt(world, 980, 490, 'CALL 1 2 2', 'mono navy'); css(callTxt, { width: '760px', textAlign: 'center', fontSize: '34px' });
  const arrowA = path(ov, 'M1100,336 L1100,322', 'navy', { w: 2.5 });
  const arrowB = path(ov, 'M1410,336 L1410,322', 'navy', { w: 2.5 });
  [fnCell, argCell, r1, r2, boxA, boxB, boxC, capA, capB, capC, callTxt].forEach(HIDE);
  HIDE(arrowA); HIDE(arrowB);

  // ── k16–k18：ldo.c 分辨被调用的是什么 ──
  const qBox = h('div', 'abs bk', world); h('span', '', qBox, '被调用的是什么？'); px(qBox, 1040, 196, 420, 80);
  qBox.style.fontSize = '30px';
  const cBox = h('div', 'abs bk', world); h('span', '', cBox, 'C 函数'); px(cBox, 1000, 350, 380, 80);
  const lBox = h('div', 'abs bk', world); h('span', '', lBox, 'Lua 函数'); px(lBox, 1440, 350, 340, 80);
  const cBoxSub = txt(world, 1000, 444, 'print、pcall', 't-note navy');
  const resCell = cell(world, { x: 1000, y: 496, w: 240, h: 120, text: '结果', cls: 'nav' });
  const brA = path(ov, 'M1150,282 L1150,344', 'red', { w: 2.5 });
  const brB = path(ov, 'M1350,282 L1500,344', 'red', { w: 2.5 });
  [qBox, cBox, lBox, cBoxSub, resCell].forEach(HIDE); HIDE(brA); HIDE(brB);

  // ── k19–k22：调用帧记什么 ──
  const ciBox = frame(world, { x: 1040, y: 190, w: 640, h: 340, title: 'CallInfo', cls: 'navy' });
  const ciRow = (y, k, cn) => {
    const e = h('div', 'abs', ciBox);
    css(e, { left: '35px', top: (y - 190) + 'px', width: '570px', height: '56px', font: '400 28px/1.3 "Inter","Sans SC"', color: INK, whiteSpace: 'normal' });
    // 文字要定位，才能压在 hl() 的深蓝带之上（带是绝对定位的）
    const kb = h('b', '', e, k); kb.style.position = 'relative';
    const sp = h('span', '', e, '　' + cn); sp.style.position = 'relative';
    HIDE(e); return e;
  };
  const ci1 = ciRow(248, 'func', '这一层的寄存器从哪一格开始');
  const ci2 = ciRow(318, 'top', '这一层到哪一格为止');
  const ci3 = ciRow(388, 'savedpc', '眼下执行到哪条指令');
  const ci4 = ciRow(458, 'previous', '上一层的那一帧');
  HIDE(ciBox);

  // ── k23–k27：新一层的 0 号寄存器与 CallInfo 链 ──
  // P24、Q34。固定参数的例子中同一个栈槽上下两种编号，绝不画成复制到第三格。
  const s5a = cell(world, { x: 1130, y: 238, w: 266, h: 124, text: 'deep', cls: 'nav' });
  const s5b = cell(world, { x: 1402, y: 238, w: 288, h: 124, text: 'n − 1', cls: 'nav shared-argument' });
  const s5r1 = txt(world, 1200, 176, '1 号', 'mono navy');
  const s5r2 = txt(world, 1500, 176, '2 号', 'mono navy');
  const s5chain = txt(world, 978, 178, '上一层', 't-note navy');
  const s5new = txt(world, 978, 427, '新一层', 't-note navy');
  const s5lab = txt(world, 1398, 422, '0 号参数　n', 'mono navy shared-index');
  for (const label of [s5r1, s5r2, s5lab]) label.style.fontSize = '38px';
  const alias = path(ov, 'M1404,376 v18 H1688 v-18', 'navy', { w: 5, arrow: false });
  [s5a, s5b, s5r1, s5r2, s5lab, s5chain, s5new, alias].forEach(HIDE);

  // ── k28–k31：luaV_execute 换帧 ──
  const exBox = frame(world, { x: 1040, y: 196, w: 640, h: 260, title: 'luaV_execute', cls: 'navy' });
  const exCur = h('div', 'abs bk', world); h('span', '', exCur, '当前帧'); px(exCur, 1090, 258, 170, 66);
  const exNew = h('div', 'abs bk', world); h('span', '', exNew, '新帧'); px(exNew, 1430, 258, 170, 66);
  const exLab = txt(world, 1210, 336, 'goto startfunc', 'mono navy'); exLab.style.fontSize = '28px';
  const exArrow = path(ov, 'M1270,290 L1420,290', 'red', { w: 2.5 });
  const exBack = path(ov, 'M1515,400 L1235,400', 'red', { w: 2.5 });
  const exBackLab = txt(world, 1235, 406, 'ci = ci->previous', 'mono navy'); exBackLab.style.fontSize = '28px';
  [exBox, exCur, exNew, exLab, exBackLab].forEach(HIDE); HIDE(exArrow); HIDE(exBack);
  // k30：返回值。画在左边的栈上：从第 3 层的起点升到上一格（原来放 deep 的那一格）
  const retChip = cell(world, { x: LX, y: rowY(4), w: LW, h: LH, text: '结果', cls: 'solid' });
  add3d(retChip, LW, LH, 8, 'navy');
  HIDE(retChip);

  // ── k44–k48：尾调用（tcChip 在 tcBox 内四周均留 ≥26px 净空）──
  const tcBox = frame(world, { x: 1040, y: 210, w: 560, h: 196, title: '调用帧', cls: 'navy' });
  // 帧里放的是「哪一次调用」：k47 起 TAILCALL 让下一次调用顶替它，帧本身不换。两块牌子轮流顶替（tcChip2 一直是实心深蓝）
  const tcChip = h('div', 'abs bk', world); const tcSp = h('span', '', tcChip); px(tcChip, 1180, 264, 280, 104);
  const tcChip2 = h('div', 'abs bk occ', world); const tcSp2 = h('span', '', tcChip2); px(tcChip2, 1180, 264, 280, 104);
  for (const c of [tcChip, tcChip2]) c.style.font = '500 30px/1.1 "Mono","Sans SC"';
  const tcLab = txt(world, 1040, 426, 'TAILCALL', 'mono navy'); tcLab.style.fontSize = '30px';
  const tcArc = path(ov, 'M1460,290 C1580,218 1060,218 1180,290', 'red', { w: 2.5 });
  [tcBox, tcChip, tcChip2, tcLab].forEach(HIDE); HIDE(tcArc);

  // ── k49–k52：收束（箭头精确起于每框右缘 1156/1361/1566、止于下框左缘 1171/1376/1581）──
  // 四块等宽 190、间隔 26：最长的「栈上的寄存器」（6 字 × 28px）两侧各留出余量；流水线是数据的去向，箭头用深蓝（红色只给控制流）
  const FLX = (k) => 950 + 216 * k;
  const flow = (x, t) => { const e = h('div', 'abs bk', world); h('span', '', e, t); px(e, x, 250, 190, 110); e.style.fontSize = '28px'; HIDE(e); return e; };
  const fl1 = flow(FLX(0), '字符'), fl2 = flow(FLX(1), '记号'), fl3 = flow(FLX(2), '原型与指令'), fl4 = flow(FLX(3), '栈上的寄存器');
  const flAr = [0, 1, 2].map((k) => { const p = path(ov, 'M' + (FLX(k) + 192) + ',305 L' + (FLX(k + 1) - 3) + ',305', 'navy', { w: 2.5 }); HIDE(p); return p; });
  const flChips = [0, 1, 2, 3].map((k) => { const e = h('div', 'abs bk', world); h('span', '', e, 'CallInfo'); px(e, 1050 + 190 * k, 430, 170, 80); e.style.fontSize = '28px'; HIDE(e); return e; });
  const flFn = h('div', 'abs bk', world); h('span', '', flFn, '函数'); px(flFn, 1450, 548, 300, 110); flFn.style.fontSize = '30px'; HIDE(flFn);

  // ── 注解 ──
  const gl1 = gloss(world, { x: 940, y: 564, w: 700, term: '寄存器', text: '解释器执行栈上相对函数基址的一个槽位，一个值占一格；不是 CPU 的寄存器' });
  const gl2 = gloss(world, { x: 980, y: 556, w: 760, term: '调用帧', text: '记录一次调用的结构 CallInfo，保存本层的寄存器范围和指令位置。' });
  const gl3 = gloss(world, { x: 940, y: 528, w: 700, term: '尾调用', text: '函数在返回前最后一步调用的另一个函数；被调用的函数直接占用当前这一帧，栈不再增长' });
  [gl1, gl2, gl3].forEach(HIDE);

  // ── 源码摘录。阅读与逐行指认分开计时。 ──
  const codeAt = (t0, t1, lines, reveal, kind, lh) => {
    const b = code(world, { x: 120, y: 684, w: 1680, lines, kind: kind || 'c', size: 30 });
    if (lh) { b.el.style.lineHeight = lh + 'px'; b.el.style.padding = '10px 0'; }
    HIDE(b.el); op(b.el, t0 - 0.02, 1, 0.30);
    if (t1 != null) op(b.el, t1 - 0.36, 0, 0.30);
    // 先给出可通读的片段，词级锚点只负责移交阅读焦点。
    // 较长的演示保留原有渐进揭示，同时给每一行预留通读时间。
    if (reveal) b.rows.forEach((row, i) => {
      const first = t0 + 0.07 * i;
      const showAt = Math.min(reveal[i] ?? t0, t1 == null ? Infinity : t1 - 5.4 + 0.07 * i);
      op(row, 0, 0, 0.3);
      op(row, Math.max(first, showAt - 0.3), 1, 0.3);
    });
    return b;
  };
  // 每一段 [行号, 起, 止]：这一行在此期间是「此刻正在讲」
  const bandRows = (b, list) => { for (const [i, t0, t1] of list) if (b.rows[i]) hl(b.rows[i], t0, t1 == null ? Infinity : t1, { d: 0.3, out: 0.45 }); };

  // k1–k4：Lua 程序 c09_call.lua 里的 deep
  const tLA = [T('k1') + 0.15, T('k1', '一层') + 0.30, T('k2') - 0.60, T('k2') + 0.15, T('k2', '十万层') + 0.85];
  const LA = codeAt(tLA[0] - 0.12, T('k3') - 0.05, [
    [2, 'local function deep(n)'],
    [3, '  if n == 0 then return 0 end'],
    [4, '  return 1 + deep(n - 1)'],
    [5, 'end'],
    [6, 'print(deep(100000))'],
  ], tLA, 'lua');
  bandRows(LA, [[0, tLA[0], tLA[1]], [1, tLA[1], tLA[2]], [2, tLA[2], tLA[3]], [3, tLA[3], tLA[4]], [4, tLA[4], T('k3') - 0.05]]);

  // k3–k4：二分查找最深能到多少层
  const tLB = [T('k3') + 0.05, T('k3') + 1.40, T('k4') - 0.70, T('k4') + 0.70, T('k4') + 2.10];
  const LB = codeAt(tLB[0] - 0.12, T('k5') - 0.05, [
    [11, '    if pcall(deep, mid) then lo = mid else hi = mid - 1 end'],
    [13, '  return lo'],
    [15, 'local max = probe(100000, 1000000)'],
    [16, 'print("deepest", max)'],
    [17, 'print(select(2, pcall(deep, max + 1)))'],
  ], tLB, 'lua');
  bandRows(LB, [[0, tLB[0], tLB[1]], [1, tLB[1], tLB[2]], [2, tLB[2], tLB[3]], [3, tLB[3], tLB[4]], [4, tLB[4], T('k5') - 0.05]]);

  // k5–k8：每一层都经过 pcall
  const tLC = [T('k5') + 0.05, T('k5') + 1.50, T('k5', 'P') + 0.45, T('k6') + 1.40, T('k6') + 3.10, T('k7') + 0.10];
  const LC = codeAt(tLC[0] - 0.12, T('k9') - 0.05, [
    [20, 'local function viapcall()'],
    [21, '  level = level + 1'],
    [22, '  local ok, err = pcall(viapcall)'],
    [23, '  if not ok then error(err, 0) end'],
    [24, 'end'],
    [25, 'print(pcall(viapcall))'],
  ], tLC, 'lua', 40);
  bandRows(LC, [[0, tLC[0], tLC[1]], [1, tLC[1], tLC[2]], [2, tLC[2], tLC[3]], [3, tLC[3], tLC[4]], [4, tLC[4], tLC[5]],
                [5, tLC[5], T('k7') + 1.60], [2, T('k7') + 1.60, T('k8') + 0.30], [3, T('k8') + 0.30, T('k9') - 0.05]]);

  // k9–k11：尾调用
  const tLD = [T('k9') + 0.05, T('k9') + 1.50, T('k9') + 2.90, T('k10') - 0.30, T('k10', '一千万层') + 0.20];
  const LD = codeAt(tLD[0] - 0.12, T('k12'), [
    [28, 'local function loop(n)'],
    [29, '  if n == 0 then return "done" end'],
    [30, '  return loop(n - 1)'],
    [31, 'end'],
    [32, 'print(loop(10000000))'],
  ], tLD, 'lua');
  bandRows(LD, [[0, tLD[0], tLD[1]], [1, tLD[1], tLD[2]], [2, tLD[2], tLD[3]], [3, tLD[3], tLD[4]], [4, tLD[4], T('k10') + 1.60],
                [2, T('k10') + 1.60, T('k11')]]);

  // k12–k15：call 指令（lopcodes.h）
  const C1 = codeAt(T('k12'), T('k16'), [[320, 'OP_CALL,  /* A B C    R[A], ... ,R[A+C-2] := R[A](R[A+1], ... ,R[A+B-1]) */']]);
  bandRows(C1, [[0, T('k12') + 0.05, T('k15') + 1.60]]);

  // k16–k18：ldo.c 先分辨被调用的是什么
  const tC2 = [T('k16') + 0.05, T('k16') + 1.70, T('k17') - 0.60, T('k17') + 1.00, T('k17') + 2.60];
  const C2 = codeAt(T('k16'), T('k19'), [
    [721, 'switch (ttypetag(s2v(func))) {'],
    [722, 'case LUA_VCCL:  /* C closure */'],
    [723, '  precallC(L, func, status, clCvalue(s2v(func))->f);'],
    [724, '  return NULL;'],
    [725, 'case LUA_VLCF:  /* light C function */'],
  ], tC2);
  // r11：末行（LUA_VLCF）的带子随 k17 结束，k18「结果留在栈上」不再停在 k17 的代码行
  bandRows(C2, [[0, tC2[0], tC2[1]], [1, tC2[1], tC2[2]], [2, tC2[2], tC2[3]], [3, tC2[3], tC2[4]], [4, tC2[4], T('k18') - 0.05]]);

  // k19–k22：调用帧记什么（lstate.h）
  // r11：行 188/189/190 的带子比旁白慢一行（top 亮在「从哪一格开始」、previous,next 亮在「到哪一格为止」）；
  //      func 亮到「到」之前，top 接「到哪一格为止」，previous,next 在这一句不亮
  const tC3 = [T('k19') + 0.05, T('k20') - 1.60, T('k20', '到') - 0.05, T('k21') - 0.10];
  const C3 = codeAt(T('k19'), T('k21') + 0.10, [
    [187, 'struct CallInfo {'],
    [188, '  StkIdRel func;  /* function index in the stack */'],
    [189, '  StkIdRel top;  /* top for this function */'],
    [190, '  struct CallInfo *previous, *next;  /* dynamic call link */'],
  ], tC3);
  bandRows(C3, [[0, tC3[0], tC3[1]], [1, tC3[1], tC3[2]], [2, tC3[2], tC3[3]]]);
  // 眼下执行到哪条指令：savedpc 在 union 里的 l 这一支
  const tC4 = [T('k21') + 0.60, T('k21') + 1.45, T('k21') + 2.25, T('k21') + 3.05];
  const C4 = codeAt(T('k21') + 0.60, T('k23') - 0.10, [
    [191, '  union {'],
    [192, '    struct {  /* only for Lua functions */'],
    [193, '      const Instruction *savedpc;'],
    [194, '      volatile l_signalT trap;  /* function is tracing lines/counts */'],
  ], tC4);
  bandRows(C4, [[0, tC4[0], tC4[1]], [1, tC4[1], tC4[2]], [2, tC4[2], tC4[3]], [3, tC4[3], T('k22') + 0.60],
                [2, T('k22') + 0.60, T('k23') - 0.10]]);

  // k23–k27：准备新的一层（ldo.c）
  const tC5 = [T('k23') + 0.05, T('k23') + 1.875, T('k24'), T('k24') + 1.40];
  const C5 = codeAt(T('k23'), T('k28'), [
    [735, 'L->ci = ci = prepCallInfo(L, func, status, func + 1 + fsize);'],
    [736, 'ci->u.l.savedpc = p->code;  /* starting point */'],
    [737, 'for (; narg < nfixparams; narg++)'],
    [738, '  setnilvalue2s(L->top.p++);  /* complete missing arguments */'],
  ], tC5);
  bandRows(C5, [[0, tC5[0], tC5[1]], [1, tC5[1], tC5[2]], [2, tC5[2], tC5[3]], [3, tC5[3], T('k28') - 0.10]]);

  // k28–k31：luaV_execute 换帧（lvm.c）
  const tC6 = [T('k28'), T('k28') + 0.90, T('k28') + 1.80, T('k28') + 2.70];
  const C6 = codeAt(T('k28'), T('k29'), [
    [1726, 'vmcase(OP_CALL) {'],
    [1727, '  StkId ra = RA(i);'],
    [1728, '  CallInfo *newci;'],
    [1729, '  int b = GETARG_B(i);'],
  ], tC6);
  bandRows(C6, [[0, tC6[0], tC6[1]], [1, tC6[1], tC6[2]], [2, tC6[2], tC6[3]], [3, tC6[3], T('k29') - 0.05]]);
  const tC7 = [T('k29'), T('k29') + 0.90, T('k29') + 1.80, T('k29') + 2.70];
  const C7 = codeAt(T('k29'), T('k30'), [
    [1737, 'else {  /* Lua call: run function in this same C frame */'],
    [1738, '  ci = newci;'],
    [1739, '  goto startfunc;'],
    [1740, '}'],
  ], tC7);
  bandRows(C7, [[0, tC7[0], tC7[1]], [1, tC7[1], tC7[2]], [2, tC7[2], tC7[3]], [3, tC7[3], T('k30') - 0.05]]);
  // P23。把结果写到原函数所在的格，再恢复上一层。行号保留省略处。
  const returning = codeAt(T('k30'), T('k32'), [
    [1822, '  StkId ra = RA(i);'],
    [1823, '  setobjs2s(L, base - 1, ra);'],
    [1824, '  L->top.p = base;'],
    [1830, '  if (ci->callstatus & CIST_FRESH)'],
    [1831, '    return;  /* end this frame */'],
    // r11：lvm.c 1832 是 else {，ci = ci->previous; 在 1833 行
    [1833, '    ci = ci->previous;'],
  ], null, 'c', 40);
  bandRows(returning, [[1, T('k30') + 0.35, T('k31')], [5, T('k31'), T('k32') - 0.45]]);

  // k32–k38：Lua 的栈最多一百万格（ldo.c）
  const tCA = [T('k32'), T('k32') + 1.40, T('k32') + 2.56, T('k32') + 3.76, T('k32') + 4.96, T('k32') + 6.16];
  const CA = codeAt(T('k32'), T('k39'), [
    [190, '#if !defined(LUAI_MAXSTACK)'],
    [191, '#if 1000000 < (INT_MAX / 2)'],
    [192, '#define LUAI_MAXSTACK           1000000'],
    [193, '#else'],
    [194, '#define LUAI_MAXSTACK           (INT_MAX / 2u)'],
    [195, '#endif'],
  ], tCA, 'c', 40);
  bandRows(CA, [[0, tCA[0], tCA[1]], [1, tCA[1], tCA[2]], [2, tCA[2], tCA[3]], [3, tCA[3], tCA[4]], [4, tCA[4], tCA[5]],
                // 第 3 行的亮条落在旁白说「一百万」的那一刻（k34）：原先在 tCA[5] 就亮起并停住，k34 前后约 3 秒没有任何成块变化
                [2, T('k34', '一百万'), T('k38') + 0.60], [2, T('k38') + 0.60, T('k39') - 0.05]]);

  // k39–k41：pcall 是 C 写的（ldo.c）
  const tCB = [T('k39'), T('k39') + 1.30, T('k40') + 0.60, T('k40') + 2.00];
  const CB = codeAt(T('k39'), T('k41'), [
    [759, 'l_sinline void ccall (lua_State *L, StkId func, int nResults, l_uint32 inc) {'],
    [760, '  CallInfo *ci;'],
    [761, '  L->nCcalls += inc;'],
    [762, '  if (l_unlikely(getCcalls(L) >= LUAI_MAXCCALLS)) {'],
  ], tCB);
  bandRows(CB, [[0, tCB[0], tCB[1]], [1, tCB[1], tCB[2]], [2, tCB[2], tCB[3]], [3, tCB[3], T('k41') - 0.05]]);

  // P25。由调用处的上限检查转向定义，只看本次构建采用的宏。
  const CC = codeAt(T('k41'), T('k42'), [
    [62, '#if !defined(LUAI_MAXCCALLS)'],
    [63, '#define LUAI_MAXCCALLS    200'],
  ], null, 'c', 48);
  bandRows(CC, [[1, T('k41') + 0.51, T('k42') - 0.38]]);

  const tCD = [T('k42'), T('k42') + 1.10, T('k42') + 1.95, T('k42') + 3.10, T('k43') - 0.30, T('k43') + 0.80];
  const CD = codeAt(T('k42'), T('k44'), [
    [759, 'l_sinline void ccall (lua_State *L, StkId func, int nResults, l_uint32 inc) {'],
    [760, '  CallInfo *ci;'],
    [761, '  L->nCcalls += inc;'],
    [762, '  if (l_unlikely(getCcalls(L) >= LUAI_MAXCCALLS)) {'],
    [763, '    checkstackp(L, 0, func);  /* free any use of EXTRA_STACK */'],
    [764, '    luaE_checkcstack(L);'],
  ], tCD, 'c', 40);
  bandRows(CD, [[0, tCD[0], tCD[1]], [1, tCD[1], tCD[2]], [2, tCD[2], tCD[3]], [3, tCD[3], tCD[4]], [4, tCD[4], tCD[5]],
                [5, tCD[5], T('k43') + 1.70], [3, T('k43') + 1.70, T('k43') + 3.00], [2, T('k43') + 3.00, T('k44') - 0.05]]);

  // k44–k47：尾调用复用这一帧（ldo.c）
  // r11：原来按 tCE 每 ~1.4 秒逐行淡入并扫高亮，与旁白无对应；整块六行直接给出，只按句子高亮
  const CE = codeAt(T('k44'), T('k47'), [
    [690, '      for (; narg1 <= nfixparams; narg1++)'],
    [691, '        setnilvalue2s(func + narg1);  /* complete missing arguments */'],
    [692, '      ci->top.p = func + 1 + fsize;  /* top for new function */'],
    [693, '      lua_assert(ci->top.p <= L->stack_last.p);'],
    [694, '      ci->u.l.savedpc = p->code;  /* starting point */'],
    [695, '      ci->callstatus |= CIST_TAIL;'],
  ], null, 'c', 40);
  // r11：底部 ldo.c 的带子原来每 ~1.4 秒机械扫一行（690→695），与旁白对不上；
  //      k44/k45 停在 694（新函数在同一帧里从 p->code 开始），k46「叫尾调用」才亮 695（CIST_TAIL）
  bandRows(CE, [[4, T('k44'), T('k46') - 0.05], [5, T('k46'), T('k47') - 0.05]]);

  // k47 起：两条指令（lopcodes.h）
  const CF = codeAt(T('k47'), null, [
    [320, 'OP_CALL,      /* A B C    R[A], ... ,R[A+C-2] := R[A](R[A+1], ... ,R[A+B-1]) */'],
    [321, 'OP_TAILCALL,  /* A B C k  return R[A](R[A+1], ... ,R[A+B-1]) */'],
  ]);
  // 带子只落在旁白讲到的那条指令上：k47–k48 讲 TAILCALL；k51「除了尾调用」→ TAILCALL，「每调用一次」→ CALL。
  // k49–k50 讲的是整条流水线，这里不亮带（原先两行来回换带，和旁白无关）
  bandRows(CF, [[1, T('k47'), Tend('k48') + 0.30],
                [1, T('k51'), T('k51') + 1.00], [0, T('k51') + 1.00, Tend('k51') + 0.30]]);

  // ── 溢出标记：红箭头 + 红叉，分别正中落在 Lua 栈（x=224）与 C 栈（x=804）下方 ──
  const overflow = (x) => {
    const ar = path(ov, 'M' + x + ',599 L' + x + ',619', 'red', { w: 3 });
    const xx = path(ov, 'M' + (x - 9) + ',622 L' + (x + 9) + ',640 M' + (x + 9) + ',622 L' + (x - 9) + ',640', 'red', { w: 3, arrow: false });
    HIDE(ar); HIDE(xx); return [ar, xx];
  };
  const ovLua = overflow(LX + LW / 2), ovC = overflow(CX + CW / 2);

  // ── 时间线 ──
  // k1：第一种写法登场，Lua 栈一层层往下长
  seg(tA0 - 0.2, null, [f1]);
  seg(tA0 - 0.3, null, [luaHdr, cHdr, luaBar.track, luaBar.fill, cBar.track, cBar.fill, cards[0], brackets[0]]);
  // 第 2、3 层的 CallInfo 卡片跟着那一层的值格一起出现，不先摆两张空卡等着
  [1, 2].forEach((k) => { const tt = tA0 + 1.55 * 2 * k - 0.1; SHOW(cards[k], tt, 1, 0.3); SHOW(brackets[k], tt, 1, 0.3); });
  seg(tA0 - 0.1, null, [luaCells[0]]);
  seg(tA0 - 0.05, null, [cCells[0]]);
  occ(luaCells[0], tA0 - 0.1, tA0 + 2.6);
  sfx('blip', tA0, { g: 0.4 });
  for (let i = 1; i < NROW; i++) { const tt = tA0 + 1.55 * i; SHOW(luaCells[i], tt, 1, 0.3); occ(luaCells[i], tt, tt + 2.6); sfx('tick', tt, { g: 0.3 }); }
  SHOW(outEl, outs[0][1]);
  sfx('pop', tA100k, { g: 0.45 });
  // k4：再深一层，Lua 栈到头
  SHOW(ovLua[0], T('k4') - 0.1); SHOW(ovLua[1], T('k4') - 0.05);
  op(ovLua[0], T('k5') - 0.35, 0, 0.35); op(ovLua[1], T('k5') - 0.35, 0, 0.35);
  sfx('error', T('k4') - 0.05, { g: 0.5 });
  // k5：换成经过 pcall 的写法，两个栈一起长
  const tBshow = tB0 - 0.3;
  seg(tBshow, null, [f2]);
  op(f1, tBshow, DIMT, 0.3);
  for (let i = 1; i < NROW; i++) { op(luaCells[i], tBshow, 0, 0.25); op(cCells[i], tBshow, 0, 0.25); }
  for (let i = 1; i < NROW; i++) {
    const tt = tB0 + 0.5 * i;
    SHOW(luaCells[i], tt, 1, 0.3); SHOW(cCells[i], tt, 1, 0.3);
    occ(luaCells[i], tt, tt + 2.2);
    sfx('tick', tt, { g: 0.25 });
  }
  // k6：pcall 替调用方去调用（黑格上的字是白字，用蓝框指出来，不垫淡紫底）
  SHOW(pcRing, T('k6'), 1, 0.25);
  op(pcRing, T('k6') + 2.4, 0, 0.4);
  // k7：不到 200 层，C 栈到头
  SHOW(ovC[0], T('k7', '200') - 0.1); SHOW(ovC[1], T('k7', '200') - 0.05);
  op(ovC[0], T('k9') - 0.35, 0, 0.35); op(ovC[1], T('k9') - 0.35, 0, 0.35);
  sfx('error', T('k7', '200') - 0.05, { g: 0.5 });
  // k9：第三种写法，两个栈都不长
  const tCshow = tC0 - 0.3;
  seg(tCshow, null, [f3]);
  op(f2, tCshow, DIMT, 0.3);
  for (let i = 2; i < NROW; i++) op(luaCells[i], tCshow, 0, 0.25);
  for (let i = 1; i < NROW; i++) op(cCells[i], tCshow, 0, 0.25);
  // pcall 示例没有 deep 的 n、n-1，不能沿用上一段的值。尾调用只保留一层。
  luaCells.forEach((el, i) => {
    const name = CTXT[i], pc = i % 2 ? 'pcall' : '…';
    textAt(el.querySelector('.v'), [[0, name], [tB0, pc], [tC0, i ? 'loop' : 'n'],
      [T('k12'), name], [tE0, pc], [tF0, i ? 'loop' : 'n']]);
  });
  [...cards.slice(1), ...brackets.slice(1)].forEach((el) => op(el, tCshow, 0, 0.3));
  // k11：三种结局并排；带子从一种写法移到另一种写法
  outcome(f1, '栈溢出', true, outs[2][1]);
  outcome(f2, 'C 栈溢出', true, outs[3][1]);
  outcome(f3, '完成', false, outs[5][1]);
  SHOW(f1, T('k11'), 1); SHOW(f2, T('k11'), 1); SHOW(f3, T('k11'), 1);
  // 带子逐行走过三种写法，每行约 1 秒（行尾已经写着各自的结局）
  hl(f1, T('k11') + 0.1, T('k11') + 1.1, { d: 0.3, out: 0.45 });
  hl(f2, T('k11') + 1.1, T('k11') + 2.1, { d: 0.3, out: 0.45 });
  hl(f3, T('k11') + 2.1, T('k12') - 0.3, { d: 0.3, out: 0.45 });
  // k12 起：三种写法与终端收走，讲解区换人
  const tHideS1 = T('k12') - 0.3;
  [f1, f2, f3, cmd.row, outEl, luaCells[1]].forEach((e) => op(e, tHideS1, 0, 0.35));
  [...cards, ...brackets].forEach((c) => op(c, T('k19') - 0.25, 1, 0.35));
  [cards[0], brackets[0]].forEach((c) => op(c, tHideS1, DIMT, 0.35));
  // 从传入函数和实参，到逐层换帧，示意图与右栏同步生长。
  [T('k12'), T('k13'), T('k25'), T('k26'), T('k27')].forEach((t, i) => {
    SHOW(luaCells[i + 1], t, 1, 0.32);
    occ(luaCells[i + 1], t + 0.35, t + 1.6);
  });
  // k12–k15：调用之前
  seg(T('k12'), T('k16') - 0.3, [fnCell]);
  occ(fnCell, T('k12') + 2.30, T('k12') + 4.20);
  seg(T('k12') + 1.5, T('k16') - 0.3, [gl1]);
  seg(T('k12', '寄存器') - 0.1, T('k16') - 0.3, [r1]);
  seg(T('k13') - 0.05, T('k16') - 0.3, [argCell, r2]);
  occ(argCell, T('k13') - 0.05, T('k13') + 2.10);
  seg(T('k14', 'call'), T('k16') - 0.3, [boxA, boxB, boxC, arrowA, arrowB]);
  occ(boxA, T('k14', 'call'), T('k14', 'call') + 1.44);
  sfx('tick', T('k14', 'call'), { g: 0.26, p: 0.28 });
  sfx('tick', T('k17', 'print'), { g: 0.26, p: 0.35 });
  sfx('pop', T('k20') + 0.1, { g: 0.3, p: -0.36 });
  occ(boxB, T('k14', 'call') + 1.44, T('k14', 'call') + 2.54);
  occ(boxC, T('k14', 'call') + 2.54, T('k14', 'call') + 4.44);
  seg(T('k14', 'call') + 0.45, T('k16') - 0.3, [capA]);
  seg(T('k14', 'call') + 1.25, T('k16') - 0.3, [capB]);
  seg(T('k14', 'call') + 2.05, T('k16') - 0.3, [capC]);
  seg(T('k15'), T('k16') - 0.3, [callTxt]);
  // k16–k18：ldo.c 先分辨
  seg(T('k16') + 0.05, T('k19') - 0.5, [qBox]);   /* 上一组 T('k16')-0.3 起退 0.35 秒：问题框与 deep/n-1 两个值格同位，不能交叉淡变 */
  seg(T('k16') + 2.2, T('k19') - 0.5, [brA, brB]);
  seg(T('k16') + 3.6, T('k19') - 0.5, [cBox, lBox]);
  seg(T('k17', 'print'), T('k19') - 0.5, [cBoxSub]);
  seg(T('k17', '当场') + 0.3, T('k19') - 0.5, [resCell]);    // 「当场调用」就有了结果；k18 才点亮（原先只在画面上留 1.7 秒）
  occ(resCell, T('k18') - 0.05, T('k18') + 1.40);
  hl(cBox, T('k17', 'print'), T('k18') + 0.6, { d: 0.3, out: 0.4 });
  // k19–k22：调用帧
  seg(T('k19') - 0.25, T('k23') - 0.3, [ciBox]);
  seg(T('k19') + 0.5, T('k23') - 0.3, [ci1]);
  seg(T('k20'), T('k23') - 0.3, [ci2]);
  seg(T('k21'), T('k23') - 0.3, [ci3]);
  seg(T('k22', '调用帧'), T('k23') - 0.3, [ci4]);
  seg(T('k20') + 0.4, T('k23') - 0.3, [gl2]);
  // 四行依次点亮：四条带都在面板退场（k23 前）之前走完，一行换一次
  const t22b = T('k22', '调用帧') - 0.20, t22e = T('k23') - 0.35, st22 = (t22e - t22b) / 4;
  hl(ci1, t22b, t22b + st22, { d: 0.3, out: 0.45 });
  hl(ci2, t22b + st22, t22b + 2 * st22, { d: 0.3, out: 0.45 });
  hl(ci3, t22b + 2 * st22, t22b + 3 * st22, { d: 0.3, out: 0.45 });
  hl(ci4, t22b + 3 * st22, t22e, { d: 0.3, out: 0.45 });
  sfx('chime', T('k22', '调用帧'), { g: 0.4 });
  // k23–k27：新一层的 0 号寄存器
  // k25 起这几张卡片要亮深蓝带：条必须实心，所以卡片在带亮之前就回到前景（k27 讲 CallInfo 链时它们仍在前景）
  [...cards, ...brackets].forEach((c) => { op(c, T('k23'), DIMT, 0.35); op(c, T('k25') + 0.75, 1, 0.35); });
  const stop = T('k28') - 0.35;
  seg(T('k23'), stop, [s5chain, s5a, s5r1]);
  seg(T('k23') + 1.3, stop, [s5b]);
  seg(T('k24') + 0.2, stop, [s5r2]);
  hl(s5a, T('k23') + 0.93, T('k24') + 0.6);
  hl(s5b, T('k24') + 0.6, T('k24') + 3.08);
  // k25「deep 调用自己时，放好的参数 n - 1」：先指 deep，再指 n - 1；
  // k26「成了新一层的 0 号寄存器」：这时才在同一格下面标出新一层的编号（括线、「新一层」、「0 号参数 n」）
  hl(s5a, T('k25'), T('k25') + 1.3);
  hl(s5b, T('k25') + 1.35, T('k27') - 0.2);
  seg(T('k26') - 0.1, stop, [s5new]);
  seg(T('k26'), stop, [alias]);
  seg(T('k26') + 0.45, stop, [s5lab]);
  // k27「连成一条链」：两根 previous 指针从下往上依次画出来
  const tChain = T('k27', '连成') - 0.3;
  [chain[1], chain[0]].forEach((p, i) => {
    const len = p.getTotalLength(), t = tChain + i * 0.45;
    p.style.strokeDasharray = len + ' ' + len;
    fromTo(p, t, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' });
    SHOW(p, t, 1, 0.2);
  });
  // k23–k27：几层的 CallInfo 卡片依次点亮（每张卡一条深蓝带）
  hl(cards[0], T('k25') + 1.20, T('k25') + 2.40, { d: 0.3, out: 0.45 });
  hl(cards[1], T('k25') + 2.40, T('k26') + 1.60, { d: 0.3, out: 0.45 });
  hl(cards[2], T('k26') + 1.60, T('k27') + 1.00, { d: 0.3, out: 0.45 });
  // k28–k31：luaV_execute 换帧
  seg(T('k28', 'lua V execute') - 0.3, T('k32') - 0.5, [exBox]);
  seg(T('k28', 'lua V execute') - 0.2, T('k32') - 0.5, [exCur]);
  seg(T('k28') + 2.4, T('k32') - 0.5, [exNew]);
  seg(T('k29', '换成新帧'), T('k32') - 0.5, [exArrow]);
  seg(T('k29', '换成新帧') + 0.85, T('k32') - 0.5, [exLab]);
  // 当前帧是哪一层：备好新帧时仍是第 2 层，换成新帧后是第 3 层，返回后又回到第 2 层（P22、P23）
  hl(cards[1], T('k28') + 0.2, T('k29') + 0.6, { d: 0.3, out: 0.45 });
  hl(cards[2], T('k29') + 1.0, T('k31') + 0.1, { d: 0.3, out: 0.45 });
  hl(cards[1], T('k31') + 0.3, T('k32') - 0.45, { d: 0.3, out: 0.45 });
  // P23：返回时结果放进 base−1，即原来函数所在的格 —— 结果从第 3 层的起点升到上一格的 deep 上
  const tRet = T('k30') + 0.25, tRetUp = T('k30') + 1.5;
  SHOW(retChip, tRet, 1, 0.3);
  fromTo(retChip, tRetUp, { y: 0 }, { y: rowY(3) - rowY(4), duration: 0.6, ease: 'power2.inOut' });
  sfx('pop', tRetUp + 0.55, { g: 0.3, p: -0.4 });
  // 当前帧换回上一层：第 3 层的两格退场（k32 起重新长出来）
  op(luaCells[4], T('k31') + 0.2, 0, 0.35); op(luaCells[5], T('k31') + 0.2, 0, 0.35);
  op(retChip, T('k32') - 0.4, 0, 0.35);
  // 结果写进这一格，原来的字就不在了：第 3 层起点上的 n-2 在结果出现时退掉，上一格的 deep 在结果落定时退掉（结果收走后恢复）
  const v4 = luaCells[4].querySelector('.v'), v3 = luaCells[3].querySelector('.v');
  op(v4, tRet, 0, 0.2); op(v4, tD0 + 0.42 * 4, 1, 0.3);
  // 上一格的 deep 在结果开始上升时就退干净：原先等结果升到一半才退，飞行中途结果块压着半个 deep 字
  op(v3, tRetUp - 0.05, 0, 0.2); op(v3, T('k32') - 0.4, 1, 0.35);
  seg(T('k31') - 0.1, T('k32') - 0.5, [exBack]);
  seg(T('k31'), T('k32') - 0.5, [exBackLab]);
  // k32–k38：Lua 的栈最多一百万格
  [...cards, ...brackets].forEach((c) => op(c, T('k32') - 0.4, 0, 0.35));
  chain.forEach((p) => op(p, T('k32') - 0.4, 0, 0.35));
  // k35–k38：讲寄存器编号，几层的 CallInfo 卡片又回到画面上（k34 讲的是栈的上限，原先卡片在那句里就先回来了）
  [...cards, ...brackets].forEach((c) => op(c, T('k35') - 0.30, 1, 0.35));
  chain.forEach((p) => op(p, T('k35') - 0.30, 1, 0.35));
  seg(T('k35', '1 号寄存器') - 0.4, T('k39'), [slotNo[1]]);
  seg(T('k36') - 0.2, T('k39'), [slotNo[2]]);
  seg(T('k37') - 0.2, T('k39'), [slotNo[3], slotNo[4]]);
  seg(T('k38') + 1.7, T('k39'), [slotNo[0]]);
  for (let i = 1; i < NROW; i++) { const tt = tD0 + 0.42 * i; SHOW(luaCells[i], tt, 1, 0.3); occ(luaCells[i], tt, tt + 2.2); sfx('tick', tt, { g: 0.25 }); }
  SHOW(ovLua[0], T('k38', '五十万层') - 0.1); SHOW(ovLua[1], T('k38', '五十万层') - 0.05);
  op(ovLua[0], T('k39') - 0.35, 0, 0.35); op(ovLua[1], T('k39') - 0.35, 0, 0.35);
  sfx('error', T('k38', '五十万层') - 0.05, { g: 0.5 });
  // k35–k38：三层 CallInfo 卡片依次点亮
  hl(cards[0], T('k35', '1 号寄存器') - 0.40, T('k36') - 0.20, { d: 0.3, out: 0.45 });
  hl(cards[1], T('k36') - 0.20, T('k37') - 0.20, { d: 0.3, out: 0.45 });
  hl(cards[2], T('k37') - 0.20, T('k38', '五十万层') - 0.10, { d: 0.3, out: 0.45 });
  hl(cards[2], T('k39') - 1.45, T('k39') - 0.95, { d: 0.3, out: 0.45 });   // 这一下要够 0.45 秒，否则是「闪一下」
  /* k38：栈到头了 —— 前两层调用帧跟着一起亮（两块 340×96 的实心深蓝，成块的画面变化） */
  hl(cards[0], T('k38', '五十万层') + 0.05, T('k39') - 1.45, { d: 0.3, out: 0.45 });
  hl(cards[1], T('k38', '五十万层') + 0.05, T('k39') - 1.45, { d: 0.3, out: 0.45 });
  // k39–k43：pcall 是 C 写的
  [...cards, ...brackets].forEach((c) => op(c, T('k39') - 0.35, 0, 0.35));
  chain.forEach((p) => op(p, T('k39') - 0.35, 0, 0.35));
  for (let i = 1; i < NROW; i++) { const tt = tE0 + 0.36 * i; SHOW(luaCells[i], tt, 1, 0.3); SHOW(cCells[i], tt, 1, 0.3); occ(luaCells[i], tt, tt + 2.2); }
  SHOW(ovC[0], T('k43', 'C stack overflow') - 0.1); SHOW(ovC[1], T('k43', 'C stack overflow') - 0.05);
  op(ovC[0], T('k44') - 0.35, 0, 0.35); op(ovC[1], T('k44') - 0.35, 0, 0.35);
  sfx('error', T('k43', 'C stack overflow') - 0.05, { g: 0.5 });
  // k44–k48：尾调用
  for (let i = 2; i < NROW; i++) op(luaCells[i], tF0 - 0.2, 0, 0.25);
  for (let i = 1; i < NROW; i++) op(cCells[i], tF0 - 0.2, 0, 0.25);
  seg(T('k44') - 0.1, T('k49') - 0.3, [tcBox, tcChip]);
  seg(T('k46', '尾调用') + 0.2, T('k49') - 0.3, [gl3]);
  seg(T('k47', 'tail call'), T('k49') - 0.3, [tcArc, tcLab]);
  /* r11：k44–k45 原来 4.6 秒只有牌子一条深蓝带（像素静止闸门报 STILL）。改成牌与帧交替：
     「return loop(n - 1)」念到「减」时整块调用帧反白；「当前函数已经无事可做」回到牌子（当前函数就是牌子上的这次调用）。
     两处都是同一帧交接，不叠双层深蓝；牌子第二段与 k46 的第三段隔 0.65 秒 */
  const tArg = T('k44', '减') - 0.05, tDone = T('k45', '当前') - 0.05;
  hl(tcChip, T('k44') + 0.10, tArg, { d: 0.3, out: 0.45 });
  hl(tcBox, tArg, tDone, { d: 0.3, out: 0.45 });
  hl(tcChip, tDone, T('k46') - 0.45, { d: 0.3, out: 0.45 });
  hl(tcChip, T('k46') + 0.20, T('k47') + 1.00, { d: 0.3, out: 0.45 });
  occ(tcChip, T('k47') + 1.00, Infinity);          // 与上一条带同一帧交接：带退、实心底接上，牌子一直是深蓝
  // k47「让被调用的函数直接用当前这一帧」、k48 开头、k48「一千万层」：帧里的这次调用被下一次顶替 ——
  // 旧的一块往下落并退掉（0.25 秒），退干净后新的一块在原位出现（0.25 秒），两块从不同时压在一起；
  // 左边栈上的 n 那一格同时亮起：新的 n 写进的还是这一格。最后一次换成 loop(0)，正好是计数到一千万的时刻。
  // r9 这里 5 秒没有成块的变化（只有左上角的计数在跳）。
  // 第一次顶替在「被调用的函数」时发生，loop(n - 1) 在帧里留 2.4 秒；中间的 loop(n - 2) 只是「又顶替了一次」，
  // r11：原来只停约 1 秒（F04 读不完），末次顶替从「一千万层」前挪到「也」前，loop(n - 2) 多停 0.75 秒，仍在「也一样」里换成 loop(0)
  const TC_SW = [T('k47', '被调用') - 0.1, T('k48') - 0.25, T('k48', '也') - 0.15];
  textAt(tcSp, [[0, 'loop(n)'], [TC_SW[1] + 0.1, 'loop(n - 2)']]);
  textAt(tcSp2, [[0, 'loop(n - 1)'], [TC_SW[2] + 0.1, 'loop(0)']]);
  TC_SW.forEach((s, i) => {
    const [out, inn] = i % 2 ? [tcChip2, tcChip] : [tcChip, tcChip2];
    op(out, s, 0, 0.25); op(inn, s + 0.25, 1, 0.25);
    sfx('tick', s + 0.25, { g: 0.22, p: 0.3 });
  });
  op(tcChip2, T('k49') - 0.3, 0, 0.35);
  occ(luaCells[0], TC_SW[0] + 0.25, TC_SW[0] + 1.2);
  occ(luaCells[0], TC_SW[1] + 0.25, TC_SW[2] + 1.2);
  F((t) => {
    [tcChip, tcChip2].forEach((el, role) => {
      let y = 0, sc = 1;
      TC_SW.forEach((s, i) => {
        if (t < s || t >= s + 0.6) return;
        if (i % 2 === role) { const u = clamp((t - s) / 0.25); y = 26 * u * u; }
        else { const u = clamp((t - s - 0.25) / 0.25); sc = 0.92 + 0.08 * (1 - (1 - u) * (1 - u)); }
      });
      const tf = y || sc !== 1 ? 'translateY(' + y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')' : '';
      if (el.style.transform !== tf) el.style.transform = tf;
    });
  });
  // k49–k52：收束
  // 每一步变换点亮它的两头：字符→记号（k49 前半）、记号→原型与指令（k49 后半）、指令→栈上的寄存器（k50）。
  // 箭头跟它指向的那一块一起出现（原先三根箭头在四块都出来以后才从左往右补上，「栈上的寄存器」比旁白早 1.7 秒，
  // k50 后半到 k51 的调用帧出现之间又有 3 秒没有成块变化）
  const tS1 = T('k49', '字符切成记号') - 0.1, tS2 = T('k49', '记号变成') - 0.05, tS3 = T('k50', '栈上') - 0.15;
  seg(tS1, null, [fl1, flAr[0], fl2]);
  occ(fl1, tS1, tS2 - 0.3); occ(fl2, tS1, T('k49', '原型') + 0.2);
  seg(tS2 - 0.3, null, [flAr[1], fl3]);
  occ(fl3, tS2 - 0.3, T('k50', '一条条') + 0.05);      // 「一条条执行」时只剩寄存器那一块亮着
  seg(tS3 - 0.3, null, [flAr[2], fl4]);
  occ(fl4, tS3 - 0.3, T('k50') + 2.9);
  // k51「每调用一次 Lua 函数，就换上一个调用帧」：调用帧一块块接上来，实心深蓝的「当前帧」跟着走到最新的一块
  // k52：话题从「调用帧」转到「函数本身」—— 说到「函数」它出现，「不只是」时点亮（navy = Lua 一侧的值），
  // 「被调用的东西」时最后那块当前帧熄灭、几块帧退到后面。三步错开，每一步都是成块的变化（r9 这里静止 3.1 秒）
  const tFnOn = T('k52', '不只') - 0.05, tFrOff = T('k52', '东西') - 0.05;
  const tCh = T('k51') + 1.2;
  flChips.forEach((e, k) => {
    const a = tCh + k * 1.0;
    seg(a - 0.35, null, [e]);                 // 先淡入成白块，再变成实心的「当前帧」
    occ(e, a, k < 3 ? a + 1.0 : tFrOff);
    sfx('tick', a, { g: 0.22, p: 0.3 });
  });
  seg(T('k52', '函数') - 0.25, null, [flFn]);           // 说到「函数」时它才出现
  flChips.forEach((e) => op(e, tFrOff, DIMT, 0.4));
  occ(flFn, tFnOn, Infinity);   // 「函数」整块换成实心深蓝底白字：同帧硬切，深蓝字压深蓝底看不见；一直亮到本场结束（原先在场末前 0.06 秒熄灭，最后一帧闪一下）

  // ── k32–k43：右栏的两把用量尺（Q05、Q20、P25、LUAI_MAXSTACK、LUAI_MAXCCALLS）──
  // 左边的栈只画得下三层，读数又小；这两段旁白讲的正是「哪个栈在长、长到哪里为止」，
  // 所以把读数放大到右栏空着的地方：递归深度一行，Lua 栈、C 栈各一把尺，尺上的填充随层数实时增长。
  const GX = 960, GW = 780, GEND = GX + GW;
  const gEls = [];
  const gTxt = (x, y, html, font, color, o = {}) => {
    const e = h('div', 'abs', world);
    css(e, { font, color, whiteSpace: 'nowrap', padding: o.pad ? '0 10px' : '0' });
    const sp = h('span', '', e, html); sp.style.position = 'relative';
    px(e, x, y);
    if (o.right != null) e.style.left = (o.right - e.offsetWidth) + 'px';   // 右端对齐到尺的末端（字体在建场景前已载入）
    e._sp = sp; HIDE(e); gEls.push(e);
    return e;
  };
  const setSp = (e, s) => { if (e._sp.textContent !== s) e._sp.textContent = s; };
  const gDepL = gTxt(GX, 196, '递归深度', '400 30px/1.3 "Inter","Sans SC"', DIM);
  const gDepV = gTxt(GX + 150, 184, '', '500 44px/1.2 "Mono","Sans SC"', NAVY, { pad: 1 });
  const gLuaL = gTxt(GX, 268, 'Lua 栈', '500 30px/1.3 "Inter","Sans SC"', NAVY);
  const gLuaV = gTxt(GX + 150, 264, '', '500 34px/1.25 "Mono","Sans SC"', NAVY, { pad: 1 });
  const gLuaM = gTxt(0, 270, '上限 100 万格', '400 28px/1.3 "Inter","Sans SC"', NAVY, { pad: 1, right: GEND });
  const gTrack = (y, color) => {
    const tr = h('div', 'abs', world); px(tr, GX, y, GW, 40); tr.style.background = '#E4E4E4';
    const fl = h('div', 'abs', tr); px(fl, 0, 0, 0, 40); fl.style.background = color;
    HIDE(tr); gEls.push(tr);
    return fl;
  };
  const gLuaFill = gTrack(316, NAVY);
  const gForm = gTxt(GX, 374, '', '400 28px/1.3 "Mono","Sans SC"', INK);
  const gCL = gTxt(GX, 452, 'C 栈', '500 30px/1.3 "Inter","Sans SC"', INK);
  const gCV = gTxt(GX + 150, 448, '', '500 34px/1.25 "Mono","Sans SC"', INK, { pad: 1 });
  const gCM = gTxt(0, 454, '上限 200 层', '400 28px/1.3 "Inter","Sans SC"', INK, { pad: 1, right: GEND });
  const gCFill = gTrack(500, INK);
  const gLuaRow = [gLuaL, gLuaV, gLuaM, gLuaFill.parentElement];
  gEls.splice(gEls.indexOf(gForm), 1);                  // 算式单独进出
  // 尺的末端：栈到头时打红叉（与左边栈下的溢出标记同时）
  const gX = (y) => { const p = path(ov, 'M' + (GEND + 13) + ',' + (y + 11) + ' L' + (GEND + 31) + ',' + (y + 29) + ' M' + (GEND + 31) + ',' + (y + 11) + ' L' + (GEND + 13) + ',' + (y + 29), 'red', { w: 3, arrow: false }); HIDE(p); return p; };
  const gXLua = gX(316), gXC = gX(500);
  const tPanelOut = tF0 - 0.35;
  gEls.forEach((e) => { SHOW(e, tD0, 1, 0.4); op(e, tPanelOut, 0, 0.35); });
  SHOW(gForm, T('k37') - 0.1, 1, 0.3); op(gForm, tE0 - 0.35, 0, 0.3);
  gLuaRow.forEach((e) => { op(e, tE0 - 0.3, 0.4, 0.35); });          // 经 pcall 的一段：看的是 C 栈，Lua 栈一行退淡
  SHOW(gXLua, T('k38', '五十万层') - 0.1, 1, 0.25); op(gXLua, T('k39') - 0.35, 0, 0.35);
  SHOW(gXC, T('k43', 'C stack overflow') - 0.1, 1, 0.25); op(gXC, T('k44') - 0.35, 0, 0.35);
  // 带子跟着旁白在读数之间走：十万层 → C 栈没动 → 长的是 Lua 栈 → 上限一百万格 → 到头；
  // 经 pcall：C 栈 → 上限 200 → 递归深度与 C 栈同步 → 到上限
  hl(gDepV, T('k32'), T('k32') + 1.5);
  hl(gCV, T('k32') + 1.5, T('k33') - 0.2);
  hl(gLuaV, T('k33'), T('k34') - 0.1);
  hl(gLuaM, T('k34'), T('k35') - 0.3);
  hl(gCV, T('k40'), T('k41'));
  hl(gCM, T('k41') + 0.5, T('k42') - 0.2);
  hl(gDepV, T('k42'), T('k42') + 2.0);
  hl(gCV, T('k42') + 2.0, T('k43'));
  hl(gCM, T('k43'), T('k44') - 0.45);

  // ── 每一帧都算出来的三样：递归层数、两条用量条、头部的两行字 ──
  let lf = -1, cf = -1;
  F((t) => {
    const s = stateAt(t);
    const teaching = t >= T('k12') && t < tD0;
    const panel = t >= tD0 && t < tF0;                    // 读数在右栏放大显示，左上角只留两个栈的名字
    const viaC = (t >= tB0 && t < tC0) || (t >= tE0 && t < tF0);
    const n = fmtN(s.lv);
    if (teaching) {
      depth('Lua 栈 · deep'); size('函数与参数');
    } else if (panel) {
      depth('Lua 栈'); size('');
    } else if (!s.grow) {
      depth('尾调用次数', n, '次'); size('复用同一帧');
    } else {
      depth('递归深度', n, '层');
      if (viaC) size('经 pcall 调用');
      else size('Lua 栈约占', fmtN(2 * Math.round(s.lv)), '/ 100 万格');
    }
    if (panel) cDepth('C 栈'); else cDepth('C 栈', fmtN(s.cc), '层');
    if (t >= tD0 - 0.1 && t < tF0) {
      const inD = t < tE0, slots = 2 * Math.round(s.lv);
      setSp(gDepV, n + ' 层');
      setSp(gLuaV, inD ? fmtN(slots) + ' 格' : '');
      setSp(gForm, inD ? n + ' 层 × 2 格 = ' + fmtN(slots) + ' 格' : '');
      setSp(gCV, fmtN(s.cc) + ' 层');
      let lk = inD ? slots / 1000000 : 0;
      if (!inD && t < tE0 + 0.45) lk = lerp(2 * 499990 / 1000000, 0, ease.io3(clamp((t - tE0) / 0.45)));   // 换实验：尺上的填充退回，不一帧清空
      gLuaFill.style.width = (clamp(lk) * GW).toFixed(1) + 'px';
      gCFill.style.width = (clamp(s.cc / 200) * GW).toFixed(1) + 'px';
    }
    cBar.track.style.display = panel ? 'none' : '';
    luaBar.track.style.display = teaching || panel || viaC || !s.grow ? 'none' : '';
    const f = (Math.min(1, s.slots / 1000000) * luaBar.w).toFixed(1);
    const g = (Math.min(1, s.cc / 200) * cBar.w).toFixed(1);
    if (f !== lf) { lf = f; luaBar.fill.style.width = f + 'px'; }
    if (g !== cf) { cf = g; cBar.fill.style.width = g + 'px'; }
  });

  // ── 当前源文件 ──
  hudFile(T('k12'), 'lopcodes.h');
  hudFile(T('k16', 'L do 点 c'), 'ldo.c');
  hudFile(T('k19', 'Lua 函数'), 'lstate.h');
  hudFile(T('k28', 'lua V execute'), 'lvm.c');
  // 参数进入下一帧，切换执行位置，再把返回值放回调用方。
  sfx('pop', T('k25', 'n 减 1'), { g: 0.3, p: 0.36 });
  sfx('tick', T('k28', 'lua V execute'), { g: 0.24, p: -0.32 });
  sfx('blip', T('k30') + 0.9, { g: 0.27, p: -0.34 });
  hudFile(T('k32'), 'ldo.c');
  hudFile(T('k41', '200'), 'ldo.h');
  hudFile(T('k47', 'tail call'), 'lvm.c');
  sfx('pop', T('k46', '尾调用') + 0.2, { g: 0.34, p: 0.35 });
  sfx('tick', T('k50') + 0.6, { g: 0.25, p: 0.32 });
});
