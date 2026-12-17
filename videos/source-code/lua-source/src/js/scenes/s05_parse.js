// parse：边读边生成。主画面是「编译台」——左边三行源码，右边 luac -l 列出的十条指令；
// 讲到寄存器时下面长出一排栈格，讲到生成过程时右下角出现编译器此刻记着的账和写下的指令。
// 「此刻正在讲」：代码行用 lua.org 淡紫选区 + 10px 深蓝左轨 + 深蓝反白行号；非代码格用实心深蓝底 + 白字。
// 画面只由 t 决定：明暗、出现、消失、高亮、指针位置一律按 t 直接算，不用补间，
// 倒着播与顺着播一样。
scene('parse', ({ root }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  const SRC = DATA.chapters.parse;
  const LIST = SRC.runs[0].listing[0].code;

  // ── 版面 ──
  const PY = 200, PRH = 44.4, LRH = 42;               // 代码块顶 / 源码行高 / 列表行高（紧凑 1.4）
  const srcRowY = (i) => PY + 14 + i * PRH + PRH / 2; // 左栏第 i 行中线
  const listRowY = (i) => PY + 12 + i * LRH + LRH / 2;// 右栏第 i 行中线
  const LX = 120, RX = 980, PX = 680;                 // 左栏 / 右栏 / 下方说明区

  // 给值格加纯平涂斜二测 3D 顶面与右侧面（正面留给 .cell 自身底色与高亮条，零阴影零渐变）
  const add3d = (el, w, hh, d = 10, theme = 'sheet', sw = 1.6) => {
    const sv = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, el);
    el.insertBefore(sv, el.firstChild);
    const bx = obox(sv, 0, 0, w, hh, d, theme, { sw });
    bx.frontEl.style.display = 'none';
    el._box3d = bx;
    return bx;
  };

  // ── 外观按 t 直接算 ──
  // 补间的起点取元素当时的值，倒着播会不一致；这里一律自己算。
  const LOOK = new Map();
  const look = (el, t0, v1, d = 0.3, v0) => {
    let s = LOOK.get(el);
    if (!s) { s = { segs: [], v: null }; LOOK.set(el, s); }
    s.segs.push({ t0, v1, d, v0 });
    s.segs.sort((a, b) => a.t0 - b.t0);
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
  // 高亮条：自己按 t 算不透明度，同一个元素可以反复点亮；
  // .code .row 走与 parts.js hl() 一致的 <i class="bar"> + .hlon（淡紫选区 + 10px 深蓝左轨 + 深蓝行号徽标）
  const BARS = new Map();
  const hot = (el, t0, t1 = Infinity) => {
    let s = BARS.get(el);
    if (!s) {
      const isRow = el.classList.contains('row');
      let bar = null;
      if (isRow) {
        bar = el._bar || h('i', 'bar', el);
        if (!el._bar) { el._bar = bar; el.insertBefore(bar, el.firstChild); }

      }
      s = { win: [], v: -1, on: null, isRow, bar };
      BARS.set(el, s);
    }
    s.win.push([t0, t1]);
    return el;
  };
  // 高亮窗规范化（条与指针共用）：同一目标上的窗口，短于 HL_MIN 的拉到 HL_MIN，
  // 间隔小于 HL_GAP 的并成一段 —— 短窗会让条闪一两帧，小缝会让条或指针掉一两帧。
  // 状态仍只由 t 决定：规范化只依赖登记下来的窗口表，窗口数变了就重算。
  const HL_MIN = 0.45, HL_GAP = 0.6;
  const NORM = new Map();
  const normWin = (win) => {
    const hit = NORM.get(win);
    if (hit && hit.n === win.length) return hit.out;
    const s = win.map(([a, b]) => [a, b]).sort((x, y) => x[0] - y[0]);
    for (const w of s) if (w[1] !== Infinity && w[1] - w[0] < HL_MIN) w[1] = w[0] + HL_MIN;
    const out = [];
    for (const w of s) {
      const last = out[out.length - 1];
      if (last && w[0] - last[1] < HL_GAP) { if (w[1] > last[1]) last[1] = w[1]; }
      else out.push(w);
    }
    NORM.set(win, { n: win.length, out });
    return out;
  };
  F((t) => {
    for (const [el, s] of LOOK) {
      let prev = s.segs.length && s.segs[0].v0 != null ? s.segs[0].v0 : 1, v = prev;
      for (const g of s.segs) {
        if (t < g.t0) break;
        const from = g.v0 != null ? g.v0 : prev;
        const k = g.d > 0 ? Math.min(1, (t - g.t0) / g.d) : 1;
        v = from + (g.v1 - from) * (k * k * (3 - 2 * k));
        prev = g.v1;
        if (k < 1) break;
      }
      if (v !== s.v) { s.v = v; el.style.opacity = v.toFixed(3); }
    }
    for (const [el, s] of BARS) {
      // 带与文字同帧切换；宿主累计不透明度不到 BARGATE 时先不亮带。
      let w = false, wa = 0, wb = 0;
      for (const [a, b] of normWin(s.win)) if (t >= a && t < b) { w = true; wa = a; wb = b; break; }
      const v = w && effOp(el) >= BARGATE ? 1 : 0;
      const on = v > 0;
      if (s.isRow) {
        if (on !== s.on) { s.on = on; el._hlon = on; el.classList.toggle('hlon', on); }
        const ovs = on ? '1' : '0';
        if (s.bar.style.opacity !== ovs) s.bar.style.opacity = ovs;
        if (on) softenCode(s.bar, t, wa, wb);
      } else {
        if (v !== s.v) {
          s.v = v;
          el.style.backgroundColor = on ? 'rgba(0,0,128,1)' : '';
        }
        if (on !== s.on) { s.on = on; el._hlon = on; el.classList.toggle('hlon', on); }
        if (on) softenCode(el, t, wa, wb);
      }
    }
  });

  // 一行固定宽度的字：外层垫高亮条，内层 span 换字（换字不会把条冲掉）
  const line = (parent, x, y, w, cls, fs) => {
    const box = h('div', 'abs ' + cls, parent);
    px(box, x, y, w, 44);
    box.style.lineHeight = '44px';
    if (fs) box.style.fontSize = fs + 'px';
    const sp = h('span', '', box, '');
    return { box, sp, at(t, html) { keyed(sp).at(t, { html }); } };
  };

  // 指针：此刻讲的是哪一处。位置与显隐都按 t 算：从上一个关键帧平滑滑入当前目标后稳稳停在当前目标上。
  // 只有指针在新关键帧之前一刻还亮着时才滑；藏了一阵再出来，就直接出现在新目标上
  // （r9：隔了半分钟的指针先在旧行亮起，再一下滑过八行，859 s）。
  const mkPtr = (fill, d = 'M0,-15 L19,0 L0,15 Z') => {
    const e = svg('path', { d, fill }, ov);
    const kf = [], win = [];
    const visAt = (tt) => normWin(win).some(([a, b]) => tt >= a && tt < b);
    F((t) => {
      let x = 0, y = 0, i = -1;
      for (let k = 0; k < kf.length; k++) if (kf[k][0] <= t) i = k;
      if (i >= 0) {
        x = kf[i][1]; y = kf[i][2];
        if (i > 0 && visAt(kf[i][0] - 0.02)) {
          const pv = kf[i - 1];
          const k = Math.min(1, (t - kf[i][0]) / 0.28), q = k * k * (3 - 2 * k);
          x = pv[1] + (x - pv[1]) * q;
          y = pv[2] + (y - pv[2]) * q;
        }
      }
      let o = 0;
      for (const [a, b] of normWin(win)) if (t >= a && t < b) o = 1;
      e.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
      e.style.opacity = o;
    });
    return { el: e, at(t, x, y) { kf.push([t, x, y]); kf.sort((a, b) => a[0] - b[0]); }, on(t0, t1) { win.push([t0, t1]); } };
  };
  const mkSrc = mkPtr('#000080'), mkList = mkPtr('#000000');
  const mkReg = mkPtr('#000080', 'M-13,-16 L13,-16 L0,2 Z');
  // 讲到哪里：这一处垫上深蓝底，指针挪过去，敲一声
  const focus = (el, t0, t1, ptr, ax, ay) => {
    hot(el, t0, t1);
    if (ptr) { ptr.at(t0, ax, ay); ptr.on(t0, t1); }
    sfx('tick', t0, { g: 0.22 });
  };

  // 带墨色标题栏的框 + 一句注解：出现与消失各算一次大变化
  const card = (parent, x, y, w, hh, title, term) => {
    const f = frame(parent, { x, y, w, h: hh, cls: '' });
    h('div', 'head', f, title);
    const bd = h('div', 'abs', f, '<span></span>');
    px(bd, 24, 90, w - 48);
    bd.style.whiteSpace = 'normal';
    bd.style.font = '400 28px/1.4 "Inter", "Sans SC"';
    bd.style.color = '#000000';
    if (term) bd.dataset.gloss = term;
    const sp = bd.firstChild;
    return { f, bd, sp, at(t, html) { keyed(sp).at(t, { html }); } };
  };

  // ── 左：源码（三行）──
  const srcLab = txt(world, LX, 160, '源码 ' + SRC.file, 'lab navy');
  const prog = code(world, {
    x: LX, y: PY, w: 560, kind: 'lua', size: 30, ln: false,
    lines: [SRC.src[1], SRC.src[2], SRC.src[3]].map((t) => [null, t]),
  });
  const srcRows = prog.rows;

  // 讲到哪里，哪一行源码才亮起淡紫选区 + 10px 深蓝左轨
  const srcFocus = (i, t0, t1, keep, quiet) => {
    look(srcRows[i], t0, 1, 0.25);
    if (!keep) look(srcRows[i], t1, DIMT, 0.25);
    hot(srcRows[i], t0, t1);
    mkSrc.at(t0, 92, srcRowY(i));
    mkSrc.on(t0, t1);
    if (!quiet) sfx('tick', t0, { g: 0.22 });
  };

  // ── 右：luac 列出的十条指令 ──
  const listLab = txt(world, RX, 160, 'luac -l -p ' + SRC.file, 'lab ink');
  const lst = code(world, {
    x: RX, y: PY, w: 820, kind: 'c', size: 30, ln: true,
    // 操作码列宽 11：VARARGPREP 正好 10 个字母，列宽 10 时它和参数 0 粘成「VARARGPREP0」
    lines: LIST.map((c) => [c.pc, '[' + c.line + ']  ' + c.op.padEnd(11) + c.args + (c.cmt ? '  ; ' + c.cmt : '')]),
  });
  lst.el.style.lineHeight = LRH + 'px';
  lst.el.style.padding = '12px 0';
  const listRows = lst.rows;

  // ═══ 一、三行程序（p1–p2）═══
  wipe(prog.el, T('p1') - 0.142, { dir: 'l', d: 0.6 });
  look(srcLab, T('p1') - 0.042, 1, 0.3, 0);
  look(srcRows[0], T('p1') + 0.158, 1, 0.3, 0);
  sfx('whoosh', T('p1') - 0.142, { g: 0.4 });
  // a、b、c 分别是 1、2、3：三个值格一个一个亮起来
  const vals = ['a = 1', 'b = 2', 'c = 3'].map((s, i) => {
    const c = cell(world, { x: PX + i * 230, y: 700, w: 210, h: 70, text: s, cls: 'nav' });
    add3d(c, 210, 70, 10, 'sheet');
    look(c, (T('p1') + 1.158) + i * 1.2, 1, 0.3, 0);
    return c;
  });
  F(() => {
    for (const c of vals) {
      const th = c._hlon ? 'navy' : 'sheet';
      if (c._th3d !== th) { c._th3d = th; c._box3d.setTheme(th); }
    }
  });
  focus(vals[0], T('p1') + 1.258, T('p1') + 2.358);
  focus(vals[1], T('p1') + 2.458, T('p1') + 3.558);
  focus(vals[2], T('p1') + 3.658, T('p1') + 4.958);
  // 然后 a 等于 b 加 c 乘 2，d 等于 2 乘 3：后两行接着出来，同时点亮参与运算的 b、c 值格与最终的 a
  look(srcRows[1], T('p2') + 0.058, 1, 0.3, 0);
  focus(srcRows[1], T('p2') + 0.158, T('p2') + 1.858);
  focus(vals[1], T('p2') + 0.35, T('p2') + 1.35);
  focus(vals[2], T('p2') + 1.35, T('p2') + 2.15);
  look(srcRows[2], T('p2') + 2.258, 1, 0.3, 0);
  focus(srcRows[2], T('p2') + 2.358, T('p2') + 3.958);
  focus(vals[0], T('p2') + 2.35, T('p2') + 3.65);
  vals.forEach((c) => look(c, T('p3') - 0.469, 0, 0.3));

  // ═══ 二、luac 的输出：十条指令（p3–p7）═══
  hudFile(T('p3') - 0.2, 'luac.c');
  wipe(lst.el, T('p3') - 0.369, { dir: 't', d: 0.5 });
  look(listLab, T('p3') - 0.369, 1, 0.3, 0);
  listRows.forEach((r, i) => look(r, (T('p3') + 0.131) + i * 0.13, 1, 0.25, 0));
  sfx('tick', T('p3') + 0.131, { g: 0.5 });
  srcRows.forEach((r) => look(r, T('p3') + 0.131, DIMT, 0.4));
  // 一共 10 条：从第一条看到最后一条
  focus(listRows[0], T('p3') + 0.831, T('p3') + 2.231, mkList, 950, listRowY(0));
  focus(listRows[9], T('p3') + 2.431, T('p4') - 0.214, mkList, 950, listRowY(9));
  // d 那一行只剩一条，直接把 6 装进 d
  focus(listRows[8], T('p4') + 0.086, T('p4') + 1.486, mkList, 950, listRowY(8));
  srcFocus(2, T('p4') + 1.686, T('p4') + 3.086);
  // 源码行与它编出的指令之间连一根线：哪一行变成了哪几条，一眼看得出（线从源码栏右缘画到指令行左边的指针前）
  const link = (i, j, tIn, tOut) => {
    const g = svg('g', {}, ov); g._seq = ov._seq;
    const p = wire(g, [690, srcRowY(i)], [930, listRowY(j)], { color: 'navy', w: 2.5 });
    wireIn(p, tIn, 0.45);
    look(g, tOut, 0, 0.3, 1);
    return p;
  };
  link(2, 8, T('p4') + 0.086, T('p6') - 0.2);
  // 折叠写在源码栏正下方，紧挨着它出自的那一行：2 * 3 原地变成 6
  const fold = line(world, LX + 26, 392, 560, 'mono ink', 30);
  look(fold.box, T('p4') + 1.686, 1, 0.3, 0);
  fold.at(T('p4') + 1.686, 'local d = 2 * 3');
  focus(fold.box, T('p4') + 1.786, T('p5') + 0.381);
  fold.at(T('p5') + 0.781, 'local d = 6　　编译时算好');
  focus(fold.box, T('p5') + 0.681, T('p5') + 2.581);
  // 「2 乘 3，在编译时就已经算完」：编译结果里写的是 6，源码里写的还是 2 * 3。
  // 两处轮流点亮（都是整行高亮条），这一句上画面才不会停住。
  focus(listRows[8], T('p5') - 0.18, T('p5') + 1.07, mkList, 950, listRowY(8));
  srcFocus(2, T('p5') + 1.17, T('p5') + 2.37);
  // a 那一行，乘法排在加法前面（避免 p6/p7 在 listRows[6] 上无缝合并导致长静止）
  focus(listRows[4], T('p6') + 0.126, T('p6') + 1.45, mkList, 950, listRowY(4));
  focus(listRows[5], T('p6') + 1.45, T('p6') + 2.15, mkList, 950, listRowY(5));
  focus(listRows[6], T('p6') + 2.15, T('p7') - 0.35, mkList, 950, listRowY(6));
  look(fold.box, T('p6') + 0.6, 0, 0.3);
  // 「a 那一行，乘法排在加法前面」：第 2 行源码连到 MULK 与 ADD 两条
  link(1, 4, T('p6') + 0.126, T('p8') + 0.1);
  link(1, 6, T('p6') + 2.15, T('p8') + 0.1);
  // 加法的结果直接落进 a，中间没有多余的搬运
  focus(listRows[6], T('p7') + 0.35, T('p7') + 1.85, mkList, 950, listRowY(6));
  // 「加法的结果直接落进 a」：加法那一行亮着的同时，把赋值的源码那一行也点亮（整行高亮条）
  srcFocus(1, T('p7') - 0.153, T('p7') + 2.15);
  focus(listRows[7], T('p7') + 2.15, T('p7') + 3.15, mkList, 950, listRowY(7));
  focus(listRows[6], T('p7') + 3.45, T('p7') + 4.55, mkList, 950, listRowY(6));

  // ═══ 三、没有语法树（p8–p12）═══
  // 指令还没写出来，右栏先退到后面
  listRows.forEach((r) => look(r, T('p8') + 0.318, DIMT, 0.4));
  // 标签清晰落在 lst（底 644）下方并左对齐流程框，上下均留 ≥26px 呼吸间距
  const dgLab1 = txt(world, 880, 672, '别的编译器', 'lab ink');
  const dgLab2 = txt(world, 880, 816, 'Lua', 'lab navy');
  const dgBox = (x, y, label) => {
    const f = frame(world, { x, y, w: 250, h: 74, cls: 'soft' });
    const t = h('div', 'abs lab ink', f, '<span>' + label + '</span>');
    px(t, 0, 22, 250);
    t.style.textAlign = 'center';
    t.style.lineHeight = '30px';
    return { f, t };
  };
  const dgA = dgBox(880, 716, '记号'), dgB = dgBox(1160, 716, '语法树'), dgC = dgBox(1440, 716, '指令');
  const dgD = dgBox(880, 860, '记号'), dgE = dgBox(1440, 860, '指令');
  const dgW1 = wire(ov, [1130, 753], [1160, 753], { color: 'ink', w: 3 });
  const dgW2 = wire(ov, [1410, 753], [1440, 753], { color: 'ink', w: 3 });
  const dgW3 = wire(ov, [1130, 897], [1440, 897], { color: 'ink', w: 3 });
  [dgLab1, dgLab2, dgA.f, dgA.t, dgB.f, dgB.t, dgC.f, dgC.t, dgD.f, dgD.t, dgE.f, dgE.t, dgW1, dgW2, dgW3]
    .forEach((e) => look(e, 0, 0, 0.01, 0));
  look(dgLab1, T('p8') + 0.218, 1, 0.3, 0);
  look(dgA.f, T('p8') + 0.218, 1, 0.3, 0);
  look(dgA.t, T('p8') + 0.218, 1, 0.3, 0);
  focus(dgA.f, T('p8') + 0.918, T('p8') + 2.518);
  look(dgB.f, T('p8') + 2.718, 1, 0.3, 0);
  look(dgB.t, T('p8') + 2.718, 1, 0.3, 0);
  focus(dgB.f, T('p9') + 0.073, T('p9') + 1.673);
  look(dgC.f, T('p9') + 1.873, 1, 0.3, 0);
  look(dgC.t, T('p9') + 1.873, 1, 0.3, 0);
  focus(dgC.f, T('p9') + 2.273, T('p10') - 0.416);
  // 许多编译器拿到记号，先建一棵完整的语法树
  focus(dgA.f, T('p10') + 0.084, T('p10') + 1.284);
  focus(dgB.f, T('p10') + 1.484, T('p10') + 2.684);
  focus(dgC.f, T('p10') + 2.884, T('p11') + 0.531);
  // Lua 的编译器读到哪里，指令就写到哪里：底下那一行没有语法树
  look(dgLab2, T('p11') + 0.731, 1, 0.3, 0);
  look(dgD.f, T('p11') + 0.931, 1, 0.3, 0);
  look(dgD.t, T('p11') + 0.931, 1, 0.3, 0);
  focus(dgD.f, T('p11') + 1.131, T('p12') + 0.236);
  look(dgE.f, T('p12') + 0.436, 1, 0.3, 0);
  look(dgE.t, T('p12') + 0.436, 1, 0.3, 0);
  focus(dgE.f, T('p12') + 0.436, T('p12') + 1.636);
  focus(dgD.f, T('p12') + 1.836, T('p12') + 3.036);
  focus(dgE.f, T('p12') + 3.236, T('p13') - 0.52);
  [dgLab1, dgLab2, dgA.f, dgA.t, dgB.f, dgB.t, dgC.f, dgC.t, dgD.f, dgD.t, dgE.f, dgE.t, dgW1, dgW2, dgW3]
    .forEach((e) => look(e, T('p13') - 0.32, 0, 0.4));

  // ═══ 四、递归下降（p13–p22）═══
  hudFile(T('p13'), 'lparser.c');
  const CHW = 240, PITCH = 270;                   // 调用链：格宽 240、格距 270，末格右缘 1790（不整体左移，左移会压到「递归下降」卡片）
  const chain = [0, 1, 2, 3].map((i) => {
    const x = 740 + i * PITCH, y = 700;
    const f = frame(world, { x, y, w: CHW, h: 76, cls: 'soft' });
    const t = h('div', 'abs lab ink', f, '<span></span>');
    px(t, 0, 22, CHW);
    t.style.textAlign = 'center';
    t.style.lineHeight = '32px';
    look(f, 0, 0, 0.01, 0);
    look(t, 0, 0, 0.01, 0);
    return { f, t, x, y, sp: t.firstChild };
  });
  const chW = [0, 1, 2].map((i) => wire(ov, [chain[i].x + CHW, 738], [chain[i + 1].x, 738], { color: 'red', w: 3 }));
  const chBack = wire(ov, [chain[3].x + CHW / 2, 790], [chain[2].x + CHW / 2, 790], { color: 'red', w: 3, bend: -60 });
  [chW, chBack].flat().forEach((e) => look(e, 0, 0, 0.01, 0));
  const gDesc = card(world, 120, 470, 580, 196, '递归下降', '递归下降');
  look(gDesc.f, 0, 0, 0.01, 0);
  gDesc.at(0, '用函数逐层分析嵌套的语法结构');
  // 语法本身一层套着一层
  look(chain[0].f, T('p13') + 0.48, 1, 0.3, 0);
  look(chain[0].t, T('p13') + 0.48, 1, 0.3, 0);
  keyed(chain[0].sp).at(T('p13') + 0.48, { html: '语句' });
  focus(chain[0].f, T('p13') + 0.48, T('p13') + 1.88);
  look(chain[1].f, T('p13') + 2.28, 1, 0.3, 0);
  look(chain[1].t, T('p13') + 2.28, 1, 0.3, 0);
  keyed(chain[1].sp).at(T('p13') + 2.28, { html: '表达式' });
  focus(chain[1].f, T('p13') + 2.28, T('p14') + 1.377);
  look(chain[2].f, T('p14') + 1.577, 1, 0.3, 0);
  look(chain[2].t, T('p14') + 1.577, 1, 0.3, 0);
  keyed(chain[2].sp).at(T('p14') + 1.577, { html: '更小的表达式' });
  focus(chain[2].f, T('p14') + 1.577, T('p14') + 3.377);
  // 差不多为每一种语法结构，都写了一个函数
  look(chain[3].f, T('p15') + 0.3, 1, 0.3, 0);
  look(chain[3].t, T('p15') + 0.3, 1, 0.3, 0);
  keyed(chain[3].sp).at(T('p15') + 0.3, { html: 'subexpr()' });
  focus(chain[3].f, T('p15') + 0.3, T('p15') + 1.435);
  keyed(chain[0].sp).at(T('p15') + 0.3, { html: 'statement()' });
  keyed(chain[1].sp).at(T('p15') + 0.3, { html: 'expr()' });
  keyed(chain[2].sp).at(T('p15') + 0.3, { html: 'subexpr()' });
  focus(chain[0].f, T('p15') + 1.635, T('p15') + 3.035);
  // 这些函数就怎样互相调用
  look(chW[0], T('p16') + 0.177, 1, 0.4, 0);
  focus(chain[1].f, T('p16') + 0.177, T('p16') + 1.277);
  look(chW[1], T('p16') + 1.377, 1, 0.4, 0);
  focus(chain[2].f, T('p16') + 1.477, T('p16') + 2.677);
  look(chW[2], T('p16') + 2.577, 1, 0.4, 0);
  focus(chain[3].f, T('p16') + 2.877, T('p17') - 0.042);
  // 读一条赋值语句，先进入处理语句的函数
  focus(chain[0].f, T('p17') + 0.058, T('p17') + 1.558);
  srcFocus(1, T('p17') + 1.758, T('p17') + 3.158);
  // 「它再调用 expr，去读等号右边」：等号右边就在源码的这一行里 —— 把它整行点亮
  srcFocus(1, T('p18') + 1.76, T('p18') + 2.56);
  // 它再调用 expr，去读等号右边
  focus(chain[1].f, T('p18') + 0.079, T('p18') + 1.579);
  // 这样顺着语法一层层调用下去，叫递归下降
  look(gDesc.f, T('p19') + 0.161, 1, 0.3, 0);
  focus(chain[2].f, T('p19') + 0.261, T('p19') + 1.661);
  look(chBack, T('p19') + 1.861, 1, 0.5, 0);
  focus(chain[3].f, T('p19') + 1.861, T('p19') + 3.061);
  focus(chain[0].f, T('p19') + 3.261, T('p20') - 0.563);
  // 每认出一部分，就当场写下对应的指令：十行一条条亮起来
  chain.forEach((c) => { look(c.f, T('p20') - 0.363, 0, 0.4); look(c.t, T('p20') - 0.363, 0, 0.4); });
  chW.forEach((e) => look(e, T('p20') - 0.363, 0, 0.4));
  look(chBack, T('p20') - 0.363, 0, 0.4);
  look(gDesc.f, T('p20') - 0.363, 0, 0.4);
  listRows.forEach((r, i) => {
    look(r, (T('p20') + 0.137) + i * 0.8, 1, 0.3);
    focus(r, (T('p20') + 0.137) + i * 0.8, T('p22') + 2.314, mkList, 950, listRowY(i));
  });
  // 指令也就全部写好了
  listRows.forEach((r) => look(r, T('p22') + 2.414, DIMT, 0.4));
  // 「源码读完一遍，指令也就全部写好了」：把三行源码从上一行读到最后一行
  srcFocus(0, T('p22') + 2.6, T('p22') + 3.15);
  srcFocus(1, T('p22') + 3.3, T('p22') + 3.85);
  srcFocus(2, T('p22') + 4.0, T('p22') + 4.55);

  // ═══ 五、函数原型（p23–p29）═══
  hudFile(T('p24'), 'lobject.h');
  const protoL1 = line(world, LX, 674, 1160, 'mono ink', 28);
  protoL1.at(0, 'main &lt;chapters/c06_compile.lua:0,0&gt; (10 instructions at &lt;address&gt;)');
  const protoL2 = line(world, LX, 724, 1160, 'mono ink', 28);
  protoL2.at(0, '0+ params, 4 slots, 1 upvalue, 4 locals, 1 constant, 0 functions');
  const protoCode = code(world, {
    x: LX, y: 780, w: 1160, kind: 'c', size: 28, ln: false,
    lines: [
      [null, '  TValue *k;  /* constants used by the function */'],
      [null, '  Instruction *code;  /* opcodes */'],
      [null, '  struct Proto **p;  /* functions defined inside the function */'],
    ],
  });
  const gProto = card(world, 1318, 724, 482, 208, '函数原型', '函数原型');
  look(protoL1.box, 0, 0, 0.01, 0);
  look(protoL2.box, 0, 0, 0.01, 0);
  look(protoCode.el, 0, 0, 0.01, 0);
  protoCode.rows.forEach((r) => look(r, 0, 0, 0.01, 0));
  look(gProto.f, 0, 0, 0.01, 0);
  // 指令按函数存放
  look(protoL1.box, T('p23') + 0.104, 1, 0.3, 0);
  focus(protoL1.box, T('p23') + 0.204, T('p23') + 1.404);
  // 源码里的每一个函数，编译后成为一个函数原型
  look(protoL2.box, T('p24') + 0.054, 1, 0.3, 0);
  focus(protoL2.box, T('p24') + 0.154, T('p24') + 1.354);
  look(gProto.f, T('p24') + 0.454, 1, 0.3, 0);
  gProto.at(T('p24') + 0.454, '编译期写下的函数说明书：指令、常量与上值；类型名 Proto');
  look(protoCode.el, T('p24') + 1.654, 1, 0.3, 0);
  protoCode.rows.forEach((r, i) => look(r, (T('p24') + 1.654) + i * 0.12, 1, 0.25, 0));
  focus(protoCode.rows[0], T('p24') + 1.754, T('p24') + 2.954);
  focus(protoCode.rows[1], T('p24') + 3.154, T('p25') - 0.12);   // r11：原先亮到 T(p25)+0.738，与下一行同时亮约 0.8 秒
  focus(protoCode.rows[2], T('p25') - 0.062, T('p25') + 1.138);
  // 里面有它的指令、它的常量（r11：原先先亮常量 k、再亮指令 code，与旁白「指令、它的常量」的顺序相反）
  focus(protoCode.rows[1], T('p26', '指令') - 0.12, T('p26', '常量') - 0.15);
  focus(protoCode.rows[0], T('p26', '常量') - 0.1, T('p27') - 0.043);
  // 还有嵌在它里面的那些函数的原型
  focus(protoCode.rows[2], T('p27') + 0.057, T('p27') + 1.257);
  // 「还有嵌在它里面的那些函数的原型」：函数原型这一块牌子亮起来
  focus(gProto.f, T('p27') + 1.45, T('p27') + 2.25);
  // 整个文件也当作一个函数来编译，叫主函数
  focus(protoL1.box, T('p28') + 0.088, T('p28') + 1.488);
  // 「整个文件也当作一个函数来编译」：三行源码一起亮 —— 整份文件就是主函数的函数体
  [0, 1, 2].forEach((i) => srcFocus(i, T('p28') + 1.688, T('p28') + 3.388, false, i > 0));   // 三行同时亮，只敲一声
  // 这三行没有定义别的函数，只有这一个主函数
  focus(protoL2.box, T('p29') + 0.127, T('p29') + 1.527);
  focus(protoCode.rows[0], T('p29') + 1.727, T('p29') + 2.927);
  [protoL1.box, protoL2.box, protoCode.el, gProto.f].forEach((e) => look(e, T('p29') + 3.327, 0, 0.4));
  protoCode.rows.forEach((r) => look(r, T('p29') + 3.327, 0, 0.4));

  // ═══ 六、寄存器（p30–p43）═══
  const RGX = 140, RGY = 790, CW = 122, CH = 112, GAP = 12;
  const regPtrX = (i) => RGX + i * (CW + GAP) + CW / 2;
  const regPtrY = RGY - 10;                           // 居中倒三角指针：底尖在 RGY-8，顶边在 RGY-26，与上方标签隔开
  const regLab = line(world, RGX, 720, 524, 'lab navy', 28);
  regLab.at(0, '解释器自己管理的栈');
  const regs = slots(world, { x: RGX, y: RGY, n: 4, w: CW, h: CH, gap: GAP, from: 0, cls: 'empty', idx: false });
  regs.cells.forEach((c) => {
    add3d(c, CW, CH, 10, 'soft');
    look(c, 0, 0, 0.01, 0);
  });
  // 格子左上角写住在里面的局部变量名（「a、b、c 是 0、1、2 号」时出现，d 在住进 3 号时出现）；值往下让一点
  const regNames = ['a', 'b', 'c', 'd'].map((nm, i) => {
    const c = regs.cells[i];
    c.style.paddingTop = '18px';
    const e = h('span', 'abs mono', c, nm);
    css(e, { left: '12px', top: '6px', font: '500 28px/1.2 "Mono", "Sans SC"', color: 'var(--navy)' });
    look(e, 0, 0, 0.01, 0);
    return e;
  });
  // LOADI 填入后，寄存器格由空灰切为清晰的 Lua 深蓝边框与斜二测冷白体块（按 t 决定，正放倒放一致）
  const regFillT = [T('p40') + 0.117, T('p40') + 1.317, T('p40') + 2.517, T('p80') + 0.082];
  F((t) => {
    for (let i = 0; i < 4; i++) {
      const c = regs.cells[i];
      const filled = t >= regFillT[i];
      const isHl = c.classList.contains('hlon');
      const nextCls = 'abs cell ' + (filled ? 'nav' : 'empty') + (isHl ? ' hlon' : '');
      if (c.className !== nextCls) c.className = nextCls;
      const th = isHl ? 'navy' : (filled ? 'sheet' : 'soft');
      if (c._th3d !== th) { c._th3d = th; c._box3d.setTheme(th); }
    }
  });
  const regIdxs = [0, 1, 2, 3].map((i) => {
    const e = txt(world, RGX + i * (CW + GAP), RGY + CH + 12, String(i), 'slotno mono');
    e.style.width = CW + 'px';
    e.style.textAlign = 'center';
    e.style.fontSize = '30px';
    look(e, 0, 0, 0.01, 0);
    return e;
  });
  const cStackLab = line(world, 710, 674, 280, 'lab ink', 28);
  cStackLab.at(0, 'C 的调用栈');
  const cStack = [0, 1, 2].map((i) => {
    const c = cell(world, { x: 710, y: 728 + i * 58, w: 220, h: 50, text: '', cls: 'c' });
    add3d(c, 220, 50, 8, 'white');
    look(c, 0, 0, 0.01, 0);
    return c;
  });
  F(() => {
    for (const c of cStack) {
      const th = c._hlon ? 'navy' : 'white';
      if (c._th3d !== th) { c._th3d = th; c._box3d.setTheme(th); }
    }
  });
  const segBar = wire(ov, [RGX, RGY + CH + 4], [RGX + 4 * CW + 3 * GAP, RGY + CH + 4], { color: 'navy', w: 4, arrow: false });
  look(regLab.box, 0, 0, 0.01, 0);
  look(cStackLab.box, 0, 0, 0.01, 0);
  look(segBar, 0, 0, 0.01, 0);
  // 账本只有一句话：盒子按字宽收窄，亮起时不是一条横贯半屏、左端几个字的深蓝长条
  const note2 = line(world, 710, 858, 520, 'mono ink', 30);
  note2.box.style.padding = '0 14px';
  note2.box.style.boxSizing = 'border-box';
  look(note2.box, 0, 0, 0.01, 0);
  // 写指令之前，还有一件事要定：局部变量和算到一半的结果放在哪里
  look(regLab.box, T('p30') + 0.142, 1, 0.3, 0);
  regs.cells.forEach((c, i) => look(c, (T('p30') + 0.942) + i * 0.16, 1, 0.3, 0));
  focus(regs.cells[0], T('p30') + 1.042, T('p30') + 1.942, mkReg, regPtrX(0), regPtrY);
  focus(regs.cells[1], T('p30') + 2.042, T('p31') + 0.365, mkReg, regPtrX(1), regPtrY);
  focus(regs.cells[2], T('p31') + 0.465, T('p31') + 1.365, mkReg, regPtrX(2), regPtrY);
  focus(regs.cells[3], T('p31') + 1.465, T('p31') + 2.365, mkReg, regPtrX(3), regPtrY);
  // Lua 把它们放在解释器自己管理的一块栈上
  regLab.at(T('p32') + 0.023, 'Lua 解释器自己管理的一块栈');
  focus(regs.cells[2], T('p32') + 0.223, T('p32') + 1.423, mkReg, regPtrX(2), regPtrY);
  focus(regs.cells[3], T('p32') + 1.623, T('p32') + 2.923, mkReg, regPtrX(3), regPtrY);
  // 它和 C 程序的调用栈，是两回事
  look(cStackLab.box, T('p33') + 0.178, 1, 0.3, 0);
  cStack.forEach((c, i) => look(c, (T('p33') + 0.178) + i * 0.3, 1, 0.3, 0));
  focus(cStack[0], T('p33') + 0.378, T('p33') + 1.678);
  focus(cStack[1], T('p33') + 1.878, T('p34') - 0.277);
  // 每调用一次函数，就在这块栈上分到连着的一段格子
  look(segBar, T('p34') + 0.023, 1, 0.4, 0);
  focus(regs.cells[0], T('p34') + 0.123, T('p34') + 1.023, mkReg, regPtrX(0), regPtrY);
  focus(regs.cells[1], T('p34') + 1.123, T('p34') + 2.023, mkReg, regPtrX(1), regPtrY);
  focus(regs.cells[2], T('p34') + 2.123, T('p34') + 3.023, mkReg, regPtrX(2), regPtrY);
  focus(regs.cells[3], T('p34') + 3.123, T('p34') + 4.023, mkReg, regPtrX(3), regPtrY);
  // 每个值放在第几格，编译时就要定好
  regIdxs.forEach((e) => look(e, T('p35') + 0.028, 1, 0.3, 0));
  // r11：原先只点 0 号一格，之后到 p36 有 2.3 秒没有新的一步；改成指针依次走过 0、1、2 号
  focus(regs.cells[0], T('p35') + 0.128, T('p35') + 1.028, mkReg, regPtrX(0), regPtrY);
  focus(regs.cells[1], T('p35') + 1.128, T('p35') + 2.028, mkReg, regPtrX(1), regPtrY);
  focus(regs.cells[2], T('p35') + 2.128, T('p35') + 3.028, mkReg, regPtrX(2), regPtrY);
  // Lua 把这些格子叫作寄存器
  const gReg = card(world, 140, 474, 520, 200, '寄存器', '寄存器');
  look(gReg.f, 0, 0, 0.01, 0);
  gReg.at(0, 'Lua 栈上有编号的值格，和 CPU 寄存器无关');
  look(gReg.f, T('p35') + 2.228, 1, 0.3, 0);
  focus(regs.cells[3], T('p36') + 0.065, T('p36') + 1.265, mkReg, regPtrX(3), regPtrY);   // r11：接着 p35 的 0、1、2 走到 3 号
  // 它们只是栈上的编号，和 CPU 里的寄存器无关
  look(cStackLab.box, T('p37') + 0.125, 0, 0.4);
  cStack.forEach((c) => look(c, T('p37') + 0.125, 0, 0.4));
  focus(regs.cells[1], T('p37') + 0.225, T('p37') + 1.425);
  focus(regs.cells[2], T('p37') + 1.625, T('p37') + 2.825);
  focus(regs.cells[3], T('p37') + 3.025, T('p38') - 0.628);
  look(gReg.f, T('p37') + 2.525, 0, 0.4);
  // 局部变量按出场的顺序占格子
  srcFocus(0, T('p38') + 0.072, T('p38') + 1.472);
  focus(regs.cells[0], T('p38') + 1.672, T('p38') + 2.872, mkReg, regPtrX(0), regPtrY);
  // 「局部变量按出场的顺序占格子」：a、b、c 就是源码里这一行 —— 把它再点亮一次
  srcFocus(0, T('p38') + 2.17, T('p38') + 2.87);
  // a、b、c 是 0、1、2 号：名字写进格子，和格子一起点亮
  [0, 1, 2].forEach((i) => look(regNames[i], T('p39') + 0.112 + i * 1.2, 1, 0.3, 0));
  focus(regs.cells[0], T('p39') + 0.112, T('p39') + 1.112, mkReg, regPtrX(0), regPtrY);
  focus(regs.cells[1], T('p39') + 1.312, T('p39') + 2.312, mkReg, regPtrX(1), regPtrY);
  focus(regs.cells[2], T('p39') + 2.512, T('p39') + 3.512, mkReg, regPtrX(2), regPtrY);
  // 「a、b、c 是 0、1、2 号」：三条 LOADI 就是把它们放进 0、1、2 号 —— 一条一条点亮
  // 那三行这时是压暗态（0.71），先把它们提亮，条才点得起来
  [1, 2, 3].forEach((i) => look(listRows[i], T('p39') + 0.0, 1, 0.2));
  focus(listRows[1], T('p39') + 0.23, T('p39') + 0.93, mkList, 950, listRowY(1));
  focus(listRows[2], T('p39') + 1.13, T('p39') + 1.83, mkList, 950, listRowY(2));
  focus(listRows[3], T('p39') + 2.03, T('p39') + 3.23, mkList, 950, listRowY(3));
  // 三条 LOADI，把 1、2、3 依次放进去
  look(listRows[1], T('p40') + 0.017, 1, 0.3);
  focus(listRows[1], T('p40') + 0.117, T('p40') + 1.217, mkList, 950, listRowY(1));
  look(listRows[2], T('p40') + 1.217, 1, 0.3);
  focus(listRows[2], T('p40') + 1.317, T('p40') + 2.417, mkList, 950, listRowY(2));
  look(listRows[3], T('p40') + 2.417, 1, 0.3);
  focus(listRows[3], T('p40') + 2.517, T('p40') + 3.617, mkList, 950, listRowY(3));
  [1, 2, 3].forEach((i) => look(listRows[i], T('p40') + 4.217, DIMT, 0.3));
  // 列表在第七段藏起来（p47 起）；其间把后六行清空：回来时只有已经写下的指令，
  // MULK … MMBIN 由下面写出的那几行飞进去，LOADI 3 6 与 RETURN 讲到时才落位
  for (let i = 4; i < 10; i++) look(listRows[i], T('p60'), 0, 0.01);
  keyed(regs.cells[0].querySelector('.v')).at(T('p40') + 0.117, { html: '1' });
  keyed(regs.cells[1].querySelector('.v')).at(T('p40') + 1.317, { html: '2' });
  keyed(regs.cells[2].querySelector('.v')).at(T('p40') + 2.517, { html: '3' });
  keyed(regs.cells[3].querySelector('.v')).at(T('p80') + 0.082, { html: '6' });
  // 编译器替这个函数记着进度
  look(note2.box, T('p41') - 0.504, 1, 0.3, 0);
  note2.at(T('p41') - 0.504, '已写指令 4 条');
  focus(note2.box, T('p41') - 0.404, T('p41') + 0.996);
  // 写了几条指令、用了哪些常量
  note2.at(T('p42') + 0.019, '已写指令 4 条 · 常量 0 个');
  focus(note2.box, T('p42') + 0.119, T('p42') + 1.0);
  // 「写了几条指令、用了哪些常量」：这条账本要亮够久，画面才停不下来
  // 两段之间隔 0.75 秒：小于 0.6 秒会被并成一段连续亮，就少了一个变化点
  focus(note2.box, T('p42') + 1.75, T('p42') + 2.6);
  // 下一个空着的寄存器是几号，此刻是 3 号
  focus(regs.cells[3], T('p43') + 0.074, T('p43') + 1.374, mkReg, regPtrX(3), regPtrY);
  note2.at(T('p43') + 0.174, '指令 4 条 · 空位 3 号');
  focus(note2.box, T('p43') + 0.274, T('p43') + 1.774);
  // 「下一个空着的寄存器是几号，此刻是 3 号」：0、1、2 已经被占，把这三个满格一起亮出来
  // 指针不挪（旁白指的是 3 号），只把三个满格换成实心深蓝
  hot(regs.cells[0], T('p43') + 2.11, T('p43') + 2.91);
  hot(regs.cells[1], T('p43') + 2.11, T('p43') + 2.91);
  hot(regs.cells[2], T('p43') + 2.11, T('p43') + 2.91);
  // 账本再亮一段（与上一段隔 0.73 秒），然后才淡出
  focus(note2.box, T('p43') + 2.5, T('p43') + 3.1);
  look(note2.box, T('p43') + 3.2, 0, 0.4);

  // ═══ 七、一个记号一个记号地走（p44–p86）═══
  // 版面（r9）：左上源码，左中记号，左下寄存器栈；右上是编译器给每个表达式记的账 expdesc（一条一行），
  // 右下是源码摘录与写下的指令。递归往下读一层，右栏就多一条账；退回一层，里面那条并进外面那条。
  // 记号格高 104（底 492），与源码块（底 361）隔 27px
  const TOKX = 210, TOKY = 388, TOKD = 108, TCW = 102, TCH = 104;
  const tokLab = txt(world, LX, TOKY + 34, '记号', 'lab navy');
  const tokEls = ['a', '=', 'b', '+', 'c', '*', '2'].map((t, i) => {
    const e = cell(world, { x: TOKX + i * TOKD, y: TOKY, w: TCW, h: TCH, text: t });
    e.style.fontSize = '42px';
    look(e, 0, 0, 0.01, 0);
    return e;
  });
  // 只点亮正在读的那一个记号。
  // 只动高亮条，不压淡文字：这条字幕按词对齐，相邻两次调用只隔 0.22 秒（p46 念「a 等于 b 加 c 乘 2」），
  // 早先每次调用都把所有记号的文字重设一遍，同一个记号的文字就在 0.2 秒里升到 1 又被压回去，平台期为零 ——
  // 实测（probe.js 逐帧）0.71→0.95→1→0.94→0.80→0.71，画面上是一下脉冲。
  // 条是阶跃、窗口经 normWin 规范化（≥0.45 秒），相邻记号的窗口首尾相叠，扫过去是一道连贯的带子。
  const tokFocus = (i, t0, t1) => {
    hot(tokEls[i], t0, t1);
  };
  // 原型、栈和寄存器都备齐了
  // 从寄存器分配回到赋值表达式。完整的反汇编会提前给出两个目的寄存器：
  // 已经写下的 4 条（VARARGPREP 与三条 LOADI）留在原处，还没写的 6 条从下往上收起；
  // 读到 a 时右栏整栏让给 expdesc，最后再把填好的指令放回原来的行（P13、P48、Q03、Q18）。
  hudFile(T('p41'), 'lparser.h');
  hudFile(T('p57'), 'lparser.c');
  hudFile(T('p62'), 'lcode.c');
  tl.fromTo(lst.el, { clipPath: 'inset(-30% -2% -30% -2%)' }, { clipPath: 'inset(-30% -2% 59.5% -2%)', duration: 0.6, ease: 'power2.inOut', immediateRender: false }, T('p45') - 0.44);
  for (const e of [lst.el, listLab]) {
    look(e, T('p47') + 0.2, 0, 0.4);
    look(e, T('p75') + 0.3, 1, 0.36);
  }
  tl.fromTo(lst.el, { clipPath: 'inset(-30% -2% 59.5% -2%)' }, { clipPath: 'inset(-30% -2% -30% -2%)', duration: 0.01, immediateRender: false }, T('p75') + 0.2);

  // ── 右栏：expdesc 账条 ──
  const XDX = 1000, XDW = 790;
  const xdGloss = gloss(world, { x: XDX, y: 172, w: XDW, term: 'expdesc', text: '描述一个表达式此刻在哪、算完了没有的结构' });
  look(xdGloss, 0, 0, 0.01, 0);
  // 换字时新值淡入 0.3 秒：不透明度按 t 直接算（同一个元素反复换字，不叠补间）
  const FADES = [];
  F((t) => {
    for (const f of FADES) {
      let last = -Infinity;
      for (const c of f.ch) if (c <= t) last = c;
      const s = (last === -Infinity ? 1 : Math.min(1, (t - last) / 0.3)).toFixed(3);
      if (f.el.style.opacity !== s) f.el.style.opacity = s;
    }
  });
  const fadeText = (el) => { const f = { el, ch: [] }; FADES.push(f); return f; };
  // 一格字段：上面一行灰色字段名，下面一行值；讲到它时整格实心深蓝（hot）。头一次写值时整格才出现，不留空格子等旁白
  // 一格字段：只放值，字段名写在表头（只写一次，三条账共用）；讲到它时整格实心深蓝（hot）。
  // 头一次写值时整格才出现，表头那一栏的名字也在这时出现 —— 不留空格子等旁白
  const XDH = 244;                                   // 表头一行的顶；账条 a / b / c 的顶是 304 / 424 / 544
  const HEADS = [];
  const colHead = (x, label) => {
    const e = txt(world, XDX + x + 12, XDH, label, 'lab');
    look(e, 0, 0, 0.01, 0);
    HEADS.push(e);
    return e;
  };
  const field = (parent, x, w, hdr) => {
    const box = h('div', 'abs', parent); px(box, x, 4, w, 84);
    const vl = h('div', 'abs', box, '<span></span>'); px(vl, 12, 24);
    css(vl, { font: '500 30px/1.25 "Mono", "Sans SC"', color: 'var(--navy)', whiteSpace: 'pre' });
    const fd = fadeText(vl.firstChild);
    let first = true;
    look(box, 0, 0, 0.01, 0);
    return {
      box,
      at(t, html) {
        keyed(vl.firstChild).at(t, { html });
        if (first) {
          first = false; look(box, t, 1, 0.3, 0);
          if (hdr) look(hdr, t, 1, 0.3, 0);
        } else fd.ch.push(t);
      },
    };
  };
  const strip = (y, name, withHead) => {
    const el = h('div', 'abs', world); px(el, XDX, y, XDW, 96);
    css(el, { border: '2px solid var(--navy)', background: 'var(--page)', boxSizing: 'border-box' });
    const hd = h('div', 'abs', el, '<span>' + name + '</span>'); px(hd, 0, 0, 140, 92);
    css(hd, { background: 'var(--ink)', color: 'var(--page)', font: '500 36px/92px "Mono", "Sans SC"', textAlign: 'center', whiteSpace: 'pre' });
    const hf = fadeText(hd.firstChild);
    const hx = withHead ? colHead(0, '表达式') : null;
    const k = field(el, 150, 196, withHead && colHead(150, '种类 k'));
    const pos = field(el, 356, 264, withHead && colHead(356, '位置'));
    const use = field(el, 626, 156, withHead && colHead(626, '用途'));
    look(el, 0, 0, 0.01, 0);
    return {
      el, k, pos, use, heads: withHead ? [hx] : [],
      head(t, s) { keyed(hd.firstChild).at(t, { html: s }); hf.ch.push(t); },
      // 出现：从右侧 36px 滑入；淡入淡出只走 look()，位移只走 x / y，一个属性一个写入者
      enter(t) {
        look(el, t, 1, 0.35, 0);
        if (hx) look(hx, t, 1, 0.35, 0);
        tl.fromTo(el, { x: 36 }, { x: 0, duration: 0.45, ease: 'power3.out', immediateRender: false }, t);
      },
    };
  };
  const xa = strip(304, 'a', true), xb = strip(424, 'b'), xc = strip(544, 'c');
  // 表头随账条一起退场
  HEADS.forEach((e) => look(e, T('p75') - 0.05, 0, 0.38));
  look(xdGloss, T('p75') - 0.05, 0, 0.38);

  focus(regs.cells[0], T('p44') - 0.582, T('p44') + 0.418, mkReg, regPtrX(0), regPtrY);
  focus(regs.cells[1], T('p44') + 0.518, T('p44') + 1.518, mkReg, regPtrX(1), regPtrY);
  focus(regs.cells[2], T('p44') + 1.618, T('p44') + 2.618, mkReg, regPtrX(2), regPtrY);
  look(srcRows[1], T('p44') - 0.082, 1, 0.3);
  // a 那一行，可以一个记号一个记号地走了
  look(tokLab, T('p45') + 0.233, 1, 0.3, 0);
  tokEls.forEach((e, i) => look(e, (T('p45') + 0.233) + i * 0.06, 1, 0.3, 0));
  for (let i = 0; i < 7; i++) tokFocus(i, (T('p45') + 0.333) + i * 0.4, (T('p45') + 0.713) + i * 0.4);
  // a 等于 b 加 c 乘 2：再一个记号一个记号地念一遍
  [['a', 0], ['等于', 1], ['b', 2], ['加', 3], ['c', 4], ['乘', 5], ['2', 6]].forEach(([w, i]) => {
    tokFocus(i, T('p46', w), T('p46', w) + 0.5);
  });
  // 读到 a，在当前函数里找到这个局部变量，住在 0 号：右栏出现 a 的账条，先写下位置
  tokFocus(0, T('p47') + 0.141, T('p47') + 1.341);
  xa.enter(T('p47') + 1.0);
  xa.pos.at(T('p47') + 1.541, '0 号寄存器');
  focus(regs.cells[0], T('p47') + 1.541, T('p47') + 2.741, mkReg, regPtrX(0), regPtrY);
  focus(xa.pos.box, T('p47') + 1.641, T('p47') + 2.741);
  hot(srcRows[1], T('p47') + 2.941, T('p47') + 3.941);
  // 这时还不知道 a 要被读还是被写：账条上的用途一栏写着问号；lparser.h 的结构摊开在右下
  const expCode = code(world, {
    x: PX, y: 750, w: 1100, kind: 'c', size: 30, ln: false,
    lines: [
      [null, '      struct {  /* for local variables */'],
      [null, '        lu_byte ridx;  /* register holding the variable */'],
      [null, "        short vidx;  /* index in 'actvar.arr' */"],
    ],
  });
  look(expCode.el, 0, 0, 0.01, 0);
  expCode.rows.forEach((r) => look(r, 0, 0, 0.01, 0));
  xa.use.at(T('p48') + 0.25, '读还是写？');
  focus(xa.use.box, T('p48') + 0.35, T('p48') + 2.2);
  look(expCode.el, T('p48') + 0.868, 1, 0.3, 0);
  expCode.rows.forEach((r, i) => look(r, (T('p48') + 0.868) + i * 0.25, DIMT, 0.25, 0));
  // 所以先不写指令：记号 a 与它还没定下来的用途一起再亮一次 —— 「所以」指的就是这个问号
  tokFocus(0, T('p49') + 0.1, T('p49') + 1.4);
  focus(xa.use.box, T('p49') + 0.1, T('p49') + 1.4);
  // 只在一个 expdesc 结构里记下，它是 0 号里的局部变量：注解出现，种类写上 VLOCAL，位置对上 ridx
  look(xdGloss, T('p50') + 0.073, 1, 0.3, 0);
  xa.k.at(T('p50') + 1.0, 'VLOCAL');
  look(expCode.rows[0], T('p50') + 0.9, 1, 0.2);
  focus(xa.k.box, T('p50') + 1.1, T('p50') + 2.6);
  focus(expCode.rows[0], T('p50') + 1.1, T('p50') + 2.6);
  look(expCode.rows[1], T('p50') + 2.6, 1, 0.2);
  focus(xa.pos.box, T('p50') + 2.8, T('p50') + 3.8);
  focus(expCode.rows[1], T('p50') + 2.8, T('p50') + 3.8);
  focus(regs.cells[0], T('p50') + 3.9, T('p50') + 4.9, mkReg, regPtrX(0), regPtrY);
  // expdesc 记着一个表达式此刻在哪、算完了没有
  // 「expdesc」：右下这段结构整块亮起；「一个表达式」就是记号 a；「此刻在哪」是位置一栏与 ridx；「算完了没有」看种类一栏
  expCode.rows.forEach((r) => look(r, T('p51') - 0.3, 1, 0.25));
  expCode.rows.forEach((r) => hot(r, T('p51') + 0.05, T('p51', '一个') - 0.15));
  sfx('tick', T('p51') + 0.05, { g: 0.22 });
  tokFocus(0, T('p51', '一个') - 0.1, T('p51', '在哪') - 0.35);
  focus(xa.pos.box, T('p51', '在哪') - 0.15, T('p51', '算完') - 0.15);
  hot(expCode.rows[1], T('p51', '在哪') - 0.15, T('p51', '算完') - 0.15);
  focus(xa.k.box, T('p51', '算完') - 0.1, T('p52') - 0.3);
  // 等用途明白了，再决定写什么指令、写到哪一格
  focus(xa.use.box, T('p52') + 0.2, T('p52') + 1.6);
  focus(xa.pos.box, T('p52') + 1.8, T('p52') + 3.2);
  // 这段结构留到 b 也记成 expdesc 之后（右下不空着），优先级表进场前退走
  look(expCode.el, T('p57') - 0.42, 0, 0.36);
  expCode.rows.forEach((r) => look(r, T('p57') - 0.42, 0, 0.36));
  // 读到等号，a 是赋值的目标，先放在一旁：用途写上「赋值目标」，整条退到半透明
  tokFocus(1, T('p53') + 0.081, T('p53') + 1.381);
  xa.use.at(T('p53') + 1.4, '赋值目标');
  focus(xa.use.box, T('p53') + 1.5, T('p53') + 2.7);
  look(xa.el, T('p53') + 2.9, DIMT, 0.4);
  // 右边先是 b，在 1 号，同样记成 expdesc：第二条账
  tokFocus(2, T('p54') + 0.116, T('p54') + 1.516);
  xb.enter(T('p54') + 1.0);
  xb.k.at(T('p54') + 1.6, 'VLOCAL');
  xb.pos.at(T('p54') + 2.2, '1 号寄存器');
  focus(xb.pos.box, T('p54') + 2.3, T('p54') + 3.1);
  hot(expCode.rows[1], T('p54') + 2.3, T('p54') + 3.1);       // 同样的结构：b 的 ridx 是 1
  focus(regs.cells[1], T('p54') + 3.216, T('p54') + 3.716, mkReg, regPtrX(1), regPtrY);
  // 它本来就在寄存器里，用不着任何指令
  focus(regs.cells[1], T('p55') + 0.103, T('p55') + 1.503, mkReg, regPtrX(1), regPtrY);
  focus(xb.pos.box, T('p55') + 1.703, T('p55') + 3.403);
  // 先读完整式。用记号下面的两层括号标出结合范围，两个运算在原位等到结果分配好。
  // 括号在 p59 才描出来：此前整组不显示（描线起点的线头在描之前会留下两个小点）
  const grouping = h('div', 'abs parse-groups', world);
  px(grouping, TOKX, TOKY + TCH + 14, 770, 173);
  look(grouping, 0, 0, 0.01, 0);
  look(grouping, T('p59') + 0.1, 1, 0.05);
  look(grouping, T('p75') - 0.69, 0, 0.47);
  const braces = svg('svg', { width: 770, height: 173, class: 'abs' }, grouping);
  const termGroup = (i, y, label, at) => {
    const l = i * TOKD + 3, r = 6 * TOKD + TCW - 3, mid = (l + r) / 2;
    const p = svg('path', { d: 'M'+l+' 1 V'+y+' H'+(mid-9)+' l9 9 9 -9 H'+r+' v-19',
      fill: 'none', stroke: NAVY, 'stroke-width': 4, 'stroke-linejoin': 'round' }, braces);
    draw(p, at, 1.05);
    const lab = txt(grouping, mid - 144, y + 16, label, 'mono navy');
    css(lab, { fontSize: '32px', textAlign: 'center', width: '288px' });
    show(lab, at + 0.5, { y: -12, d: 0.48 });
  };
  termGroup(4, 22, '先乘　c × 2', T('p59') + 0.15);
  termGroup(2, 112, '再加　b + 积', T('p67'));
  const operand = (i, text, at) => {
    const tag = slab3d(world, { x: TOKX + TOKD * i - 8, y: 526, w: 116, h: 70, d: 8,
      theme: 'navy', text, size: 34 });
    show(tag.el, at, { y: -20, d: 0.48 });
    fadeOut(tag.el, T('p59') - 0.52, { d: 0.42 });
  };
  operand(3, '10', T('p57') + 0.93);
  operand(5, '11', T('p57') + 2.81);
  // 接着是加号，加号后面是 c，c 后面是乘号：按念到的词逐个读记号。
  // 读到加号，b 的用途定下来（加号的左边），两处一起亮；读到 c，它住的 2 号格一起亮
  tokFocus(3, T('p56', '加号') - 0.08, T('p56', '后面') - 0.1);
  xb.use.at(T('p56') + 0.3, '加号左边');
  focus(xb.use.box, T('p56', '加号') + 0.06, T('p56', '后面') - 0.1);
  tokFocus(4, T('p56', 'c') - 0.12, T('p56', 'c 后面') + 0.75);
  // c 一直亮到乘号读完：分析器看到乘号时，c 还是眼下的操作数（r10 预演这里停住 3 秒）
  focus(regs.cells[2], T('p56', 'c') - 0.08, T('p56', '乘号') + 1.2, mkReg, regPtrX(2), regPtrY);
  tokFocus(5, T('p56', '乘号') - 0.12, T('p56', '乘号') + 1.2);
  // lparser.c 里有一张优先级表，加法 10，乘法 11
  const prioCode = code(world, {
    x: PX, y: 750, w: 960, kind: 'c', size: 30, ln: false,
    lines: [
      [null, "   {10, 10}, {10, 10},           /* '+' '-' */"],
      [null, "   {11, 11}, {11, 11},           /* '*' '%' */"],
    ],
  });
  look(prioCode.el, 0, 0, 0.01, 0);
  prioCode.rows.forEach((r) => look(r, 0, 0, 0.01, 0));
  look(prioCode.el, T('p57') + 0.174, 1, 0.3, 0);
  prioCode.rows.forEach((r, i) => look(r, (T('p57') + 0.174) + i * 0.2, 1, 0.3, 0));
  focus(prioCode.rows[0], T('p57') + 0.974, T('p57') + 2.574);
  focus(prioCode.rows[1], T('p57') + 2.974, T('p57') + 4.774);
  // 处理加号时，分析器带着加法的优先级，递归去读右边：往下一层，右栏多出 c 的账条（加号右边）
  focus(prioCode.rows[0], T('p58') + 0.088, T('p58') + 1.488);
  tokFocus(3, T('p58') + 1.688, T('p58') + 2.988);
  xc.enter(T('p58') + 2.6);
  xc.use.at(T('p58') + 2.6, '加号右边');
  focus(xc.use.box, T('p58') + 2.9, T('p58') + 4.3);
  xc.k.at(T('p58') + 3.0, 'VLOCAL');
  xc.pos.at(T('p58') + 3.35, '2 号寄存器');
  // 里面那一层看见乘号的优先级更高
  focus(prioCode.rows[1], T('p59') + 0.133, T('p59') + 1.533);
  // 就先把 c 乘 2 读完
  tokFocus(6, T('p60') + 0.119, T('p60') + 1.519);
  look(prioCode.el, T('p60') + 0.819, 0, 0.4);
  prioCode.rows.forEach((r) => look(r, T('p60') + 0.819, 0, 0.4));
  // c 在 2 号，2 是常量
  focus(regs.cells[2], T('p61') + 0.114, T('p61') + 1.914, mkReg, regPtrX(2), regPtrY);
  focus(xc.pos.box, T('p61') + 0.114, T('p61') + 1.914);
  // 于是写下 MULK（行高 44 + 6px 间距 = 50px 行距）。
  // 写出的指令与 luac 列表同一种排法（操作码占 11 格再接操作数）：p75 它们原样飞进列表第 5–8 行，
  // p81 的 LOADI 3 6 飞进第 9 行 —— 写下的就是列表里的那几条，不在两处各摆一份。
  // 盒子按字宽收窄并左右各留 14px：亮起时深蓝带包住字，不是半屏长条；盒子左缘在 PX（不贴栈格的侧面），字从 PX+14 起
  const GEN_W = 360, GEN_PAD = 14;
  const opFmt = (op, args) => op.padEnd(11) + (args || '');
  const genLines = [0, 1, 2, 3].map((i) => {
    const e = line(world, PX, 750 + i * 50, GEN_W, 'mono ink', 30);
    e.box.style.padding = '0 ' + GEN_PAD + 'px';
    e.box.style.boxSizing = 'border-box';
    look(e.box, 0, 0, 0.01, 0);
    return e;
  });
  // 飞行：字的左缘从 PX+14 到列表操作码一栏（列表字起点 1110 + 「[3]  」5 格 × 18px = 1200）；
  // 顶边从 750 + 50i 到列表第 j 行的字顶 214 + 42j
  const LIST_OPX = 1200, listTxtY = (j) => 214 + 42 * j;
  const flyGen = (i, j, t0, d = 0.7) => {
    const dx = LIST_OPX - (PX + GEN_PAD), dy = listTxtY(j) - 2 - (750 + i * 50);
    tl.fromTo(genLines[i].box, { x: 0, y: 0 }, { x: dx, y: dy, duration: d, ease: 'power2.inOut', immediateRender: false }, t0);
    // 落位那一刻：这一行在列表里显出来，飞来的这行同时退掉（两者操作码与操作数逐字重合）
    look(genLines[i].box, t0 + d - 0.05, 0, 0.25);
    look(listRows[j], t0 + d - 0.05, 1, 0.25);
    return t0 + d + 0.2;
  };
  look(genLines[0].box, T('p62') + 0.882, 1, 0.3, 0);
  genLines[0].at(T('p62') + 0.882, 'MULK');
  focus(genLines[0].box, T('p62') + 0.982, T('p62') + 2.382);
  // 「K 表示有一个操作数是常量」：那个常量就是记号 2
  tokFocus(6, T('p62', '常量') - 0.1, T('p62', '常量') + 1.3);
  // 积放在哪一格，此时还空着
  focus(regs.cells[3], T('p63') + 0.075, T('p63') + 1.475, mkReg, regPtrX(3), regPtrY);
  genLines[0].at(T('p63') + 1.575, opFmt('MULK', '? 2 0'));
  focus(genLines[0].box, T('p63') + 1.675, T('p63') + 2.675);
  // expdesc 只记下，结果在这条指令里，位置待定：c 的账条换成 c*2（Q18：表达式记为 VRELOC，目标寄存器稍后回填）
  xc.head(T('p64') + 0.1, 'c*2');
  xc.k.at(T('p64') + 0.6, 'VRELOC');
  focus(xc.k.box, T('p64') + 0.7, T('p64') + 1.8);
  xc.pos.at(T('p64') + 1.9, 'MULK 里·待定');
  focus(xc.pos.box, T('p64') + 2.0, T('p64') + 3.3);
  focus(genLines[0].box, T('p64') + 3.4, T('p64') + 4.6);
  // MULK 后面紧跟一条 MMBINK
  look(genLines[1].box, T('p65') + 0.38, 1, 0.3, 0);
  genLines[1].at(T('p65') + 0.38, opFmt('MMBINK', '2 0 8 0'));
  // 「MULK 后面紧跟一条 MMBINK」：先点亮 MULK 那一行，再点亮它下面那条 MMBINK —— 谁在前谁在后，看得见
  focus(genLines[0].box, T('p65') + 0.37, T('p65') + 1.22);
  focus(genLines[1].box, T('p65') + 1.22, T('p65') + 2.32);
  // 只有乘法碰上不是数字的值，它才会执行：先亮乘法那条，再亮后备的那条
  focus(genLines[0].box, T('p66', '乘法') - 0.1, T('p66', '乘法') + 1.2);
  focus(genLines[1].box, T('p66', '它才') - 0.1, T('p67') - 0.2);
  // 退回加法那一层：回到 b 的账条
  tokFocus(3, T('p67') + 0.106, T('p67') + 1.206);
  focus(xb.use.box, T('p67') + 0.106, T('p67') + 1.206);
  // 左边的 b 在 1 号
  focus(regs.cells[1], T('p68') + 0.079, T('p68') + 1.179, mkReg, regPtrX(1), regPtrY);
  focus(xb.pos.box, T('p68') + 0.079, T('p68') + 1.179);
  // 右边的积得先有个格子，才能参与加法
  focus(regs.cells[3], T('p69') + 0.126, T('p69') + 1.526, mkReg, regPtrX(3), regPtrY);
  focus(xc.pos.box, T('p69') + 1.7, T('p69') + 2.9);
  // 编译器这才把空着的 3 号，填进 MULK：指令、账条、3 号格先后对上
  genLines[0].at(T('p70') - 0.034, opFmt('MULK', '3 2 0'));
  focus(genLines[0].box, T('p70') + 0.066, T('p70') + 1.966);
  xc.pos.at(T('p70') + 0.6, '3 号寄存器');
  focus(xc.pos.box, T('p70') + 0.7, T('p70') + 2.0);
  xc.k.at(T('p70') + 2.0, '已落地');
  focus(regs.cells[3], T('p70') + 2.166, T('p70') + 3.066, mkReg, regPtrX(3), regPtrY);
  // 接着写下 ADD，后面同样跟着一条 MMBIN：里面那层退回来 —— c*2 的账条并进 b 的账条，b 那条变成整个右边
  // 并入：c*2 那条朝 b 那条上移并在 0.28 秒内退完 —— 退完时才挨上 b 的下沿，半路两条账的字不叠在一起
  look(xc.el, T('p71') + 0.3, 0, 0.28);
  tl.fromTo(xc.el, { y: 0 }, { y: -64, duration: 0.42, ease: 'power2.in', immediateRender: false }, T('p71') + 0.3);
  xb.head(T('p71') + 0.62, 'b+c*2');
  look(genLines[2].box, T('p71') + 0.666, 1, 0.3, 0);
  genLines[2].at(T('p71') + 0.666, 'ADD');
  focus(genLines[2].box, T('p71') + 0.766, T('p71') + 2.066);
  // 账条四栏依次换成整个右边的样子：名字、用途、种类、位置（ADD 的目标同样待定）
  xb.use.at(T('p71') + 0.9, '等号右边');
  xb.k.at(T('p71') + 1.6, 'VRELOC');
  xb.pos.at(T('p71') + 2.2, 'ADD 里·待定');
  look(genLines[3].box, T('p71') + 1.466, 1, 0.3, 0);
  genLines[3].at(T('p71') + 1.466, opFmt('MMBIN', '1 3 6'));
  focus(genLines[3].box, T('p71') + 1.666, T('p71') + 3.666);
  // ADD 的结果放在哪里，也先空着
  genLines[2].at(T('p72') + 0.2, opFmt('ADD', '? 1 3'));
  focus(genLines[2].box, T('p72') + 0.3, T('p72') + 1.3);
  focus(xb.pos.box, T('p72') + 1.4, T('p72') + 2.5);
  // 等号左边的目标，是 0 号里的 a：a 的账条回到前面
  look(xa.el, T('p73') - 0.35, 1, 0.3);
  focus(xa.use.box, T('p73') + 0.058, T('p73') + 1.0);
  focus(xa.pos.box, T('p73') + 1.1, T('p73') + 2.3);
  focus(regs.cells[0], T('p73') + 1.1, T('p73') + 2.3, mkReg, regPtrX(0), regPtrY);
  // 编译器把 0 填进 ADD：b+c*2 的位置落到 0 号，a 的账条用完，并进它
  genLines[2].at(T('p74') + 0.044, opFmt('ADD', '0 1 3'));
  focus(genLines[2].box, T('p74') + 0.144, T('p74') + 1.844);
  xb.pos.at(T('p74') + 0.0, '0 号·a');
  focus(xb.pos.box, T('p74') + 0.1, T('p75') - 0.1);
  // 并入：a 那条朝 b 那条下移，同样在挨上之前退完
  look(xa.el, T('p74') + 0.9, 0, 0.28);
  tl.fromTo(xa.el, { y: 0 }, { y: 64, duration: 0.42, ease: 'power2.in', immediateRender: false }, T('p74') + 0.9);
  look(xb.el, T('p75') - 0.05, 0, 0.38);
  // 最后成了 ADD 0 1 3，1 号加 3 号，写进 0 号：列表回来（只有已写下的前四条），
  // 下面写出的四行原样飞进第 5–8 行。ADD 那行与记号同高，不用列表指针（指针会压到记号「2」）
  [0, 1, 2, 3].forEach((i) => flyGen(i, 4 + i, T('p75') + 0.25 + i * 0.06));
  focus(listRows[6], T('p75') + 1.27, T('p75') + 2.7);
  [4, 5, 7].forEach((j) => look(listRows[j], T('p75') + 2.4, DIMT, 0.4));
  look(listRows[6], T('p75') + 2.7, DIMT, 0.3);
  focus(regs.cells[1], T('p75') + 1.886, T('p75') + 2.886, mkReg, regPtrX(1), regPtrY);
  focus(regs.cells[3], T('p75') + 3.086, T('p75') + 4.086, mkReg, regPtrX(3), regPtrY);
  focus(regs.cells[0], T('p75') + 4.186, T('p76') - 0.561, mkReg, regPtrX(0), regPtrY);
  // 一条语句结束，临时用过的寄存器全部释放：栈的标题换成 freereg 的读数
  focus(regs.cells[3], T('p76') + 0.139, T('p76') + 1.539, mkReg, regPtrX(3), regPtrY);
  regLab.at(T('p76') + 1.639, 'freereg = 3 · 临时寄存器全部释放');
  focus(regLab.box, T('p76') + 1.739, T('p76') + 3.539);
  // 3 号又空了出来
  focus(regs.cells[3], T('p77') + 0.137, T('p77') + 1.237, mkReg, regPtrX(3), regPtrY);
  // 3 号原来装的是 MULK 的积：列表里那一行跟着亮一下
  look(listRows[4], T('p77') + 0.3, 1, 0.12);
  focus(listRows[4], T('p77') + 0.437, T('p77') + 1.437);
  look(listRows[4], T('p77') + 1.437, DIMT, 0.3);
  // 飞走的第一行退回原位（此时不可见），留给 LOADI 3 6
  tl.fromTo(genLines[0].box, { x: LIST_OPX - (PX + GEN_PAD), y: listTxtY(4) - 2 - 750 }, { x: 0, y: 0, duration: 0.01, immediateRender: false }, T('p78'));
  look(regs.cells[3], T('p77') + 1.537, DIMT, 0.3);
  regLab.at(T('p78') + 0.095, 'Lua 解释器自己管理的一块栈');
  // 下一行，local d 等于 2 乘 3
  keyed(tokEls[0].querySelector('.v')).at(T('p78') + 0.095, { html: 'd' });
  keyed(tokEls[1].querySelector('.v')).at(T('p78') + 0.095, { html: '=' });
  keyed(tokEls[2].querySelector('.v')).at(T('p78') + 0.095, { html: '2' });
  keyed(tokEls[3].querySelector('.v')).at(T('p78') + 0.095, { html: '*' });
  keyed(tokEls[4].querySelector('.v')).at(T('p78') + 0.095, { html: '3' });
  keyed(tokEls[5].querySelector('.v')).at(T('p78') + 0.095, { html: '' });
  keyed(tokEls[6].querySelector('.v')).at(T('p78') + 0.095, { html: '' });
  // 用不上的两格随换行一起收起，不留空格子
  [5, 6].forEach((i) => look(tokEls[i], T('p78') - 0.2, 0, 0.3));
  srcFocus(2, T('p78') + 0.195, T('p78') + 1.495);
  tokFocus(0, T('p78') + 1.695, T('p78') + 3.195);
  // 两边都是常量，编译器直接算出 6
  tokFocus(2, T('p79') + 0.064, T('p79') + 1.464);
  tokFocus(4, T('p79') + 1.664, T('p79') + 3.064);
  // 「两边都是常量，编译器直接算出 6」：两个常量就在源码这一行里 —— 把它整行点亮
  srcFocus(2, T('p79') + 2.5, T('p79') + 3.7);
  // d 是第四个局部变量，住进 3 号：先把 3 号恢复到 1 再点亮，避免被 BARGATE 拦住
  look(regs.cells[3], T('p80') - 0.25, 1, 0.25);
  look(regNames[3], T('p80') + 0.082, 1, 0.3, 0);
  focus(regs.cells[3], T('p80') + 0.082, T('p80') + 1.582, mkReg, regPtrX(3), regPtrY);
  // d 那一格亮过之后，回到源码里的 d：第四个局部变量就是这一行声明的
  srcFocus(2, T('p80') + 1.782, T('p80') + 2.682);
  // 于是只有一条 LOADI 3 6
  // r11：LOADI 3 6 原来 1016.38 才进场、稳定只有 1.6 秒（需 2.1）：
  // 提前到上一句 p80 说完那一刻进场（句间停顿），飞行与落位整体后移 0.1 秒留出余量
  look(genLines[0].box, Tend('p80'), 1, 0.3, 0);
  genLines[0].at(Tend('p80'), opFmt('LOADI', '3 6'));
  focus(genLines[0].box, T('p81') + 0.271, T('p81') + 1.15);
  flyGen(0, 8, T('p81') + 1.35, 0.6);
  focus(listRows[8], T('p81') + 2.0, T('p82') + 0.17, mkList, 950, listRowY(8));
  look(listRows[8], T('p82') + 0.2, DIMT, 0.3);
  // 最前面还有一条 VARARGPREP
  look(listRows[0], T('p82') + 0.1, 1, 0.3);
  focus(listRows[0], T('p82') + 0.2, T('p82') + 2, mkList, 950, listRowY(0));
  hudFile(T('p82'), 'lparser.c');
  // 主函数总是接受可变个数的参数
  const varargCode = code(world, {
    x: PX, y: 750, w: 1100, kind: 'c', size: 30, ln: false,
    lines: [[null, '  setvararg(fs);  /* main function is always vararg */']],
  });
  look(varargCode.el, 0, 0, 0.01, 0);
  look(varargCode.rows[0], 0, 0, 0.01, 0);
  genLines.forEach((e) => look(e.box, T('p83') + 0.057, 0, 0.3));
  look(varargCode.el, T('p83') + 0.157, 1, 0.3, 0);
  look(varargCode.rows[0], T('p83') + 0.157, 1, 0.3, 0);
  focus(varargCode.rows[0], T('p83') + 0.257, T('p83') + 1.657);
  // 源码里的这一句，对应的就是列表第一条 VARARGPREP
  focus(listRows[0], T('p83') + 1.857, T('p83') + 2.757, mkList, 950, listRowY(0));
  look(listRows[0], T('p84') + 0.0, DIMT, 0.3);
  // lua.c 就是这样把命令行参数递进来的
  keyed(varargCode.rows[0].querySelector('.tx')).at(T('p84') + 0.15, { html: codeText('    int n = pushargs(L);  /* push arguments to script */', 'c') });
  focus(varargCode.rows[0], T('p84') + 0.25, T('p84') + 1.672);
  hudFile(T('p84'), 'lua.c');
  // 「lua.c 就是这样把命令行参数递进来的」（Q23）：上面摆一行命令，念到「命令行参数」时参数亮起；
  // 念到「递进来」时，压参数的这一行与主函数的第一条 VARARGPREP 一起亮 —— 参数从命令行一路递到主函数
  const term = h('div', 'abs mono', world);
  px(term, PX, 672, 520, 56);
  css(term, { background: 'var(--ink)', color: 'var(--page)', font: '400 30px/56px "Mono", "Sans SC"', padding: '0 20px', boxSizing: 'border-box', whiteSpace: 'pre' });
  term.innerHTML = '$ lua c06_compile.lua <span>x y</span>';
  const termArgs = term.querySelector('span');
  css(termArgs, { padding: '4px 6px' });
  look(term, 0, 0, 0.01, 0);
  look(term, T('p84') + 0.15, 1, 0.3, 0);
  const tArgs0 = T('p84', '命令') - 0.05, tArgs1 = T('p84', '递进') + 0.9;
  F((t) => {
    const on = t >= tArgs0 && t < tArgs1;
    const bg = on ? '#D0D0FF' : 'transparent', fg = on ? 'var(--navy)' : 'var(--page)';
    if (termArgs.style.background !== bg) termArgs.style.background = bg;
    if (termArgs.style.color !== fg) termArgs.style.color = fg;
  });
  sfx('tick', tArgs0, { g: 0.22 });
  focus(varargCode.rows[0], T('p84', '递进') - 0.06, T('p84', '递进') + 1.1);
  look(listRows[0], T('p84', '递进') - 0.3, 1, 0.2);
  hot(listRows[0], T('p84', '递进') + 0.04, T('p84', '递进') + 1.3);
  mkList.at(T('p84', '递进') + 0.04, 950, listRowY(0));
  mkList.on(T('p84', '递进') + 0.04, T('p84', '递进') + 1.3);
  look(listRows[0], T('p84', '递进') + 1.3, DIMT, 0.3);
  look(term, T('p85') - 0.15, 0, 0.4);
  // 最后一条 RETURN，是主函数的结尾
  look(listRows[9], T('p85') + 0.067, 1, 0.3);
  focus(listRows[9], T('p85') + 0.167, T('p85') + 2.267, mkList, 950, listRowY(9));
  // 三行源码，十条指令
  [tokLab, ...regIdxs, segBar, regLab.box].forEach((e) => look(e, T('p85') - 0.15, 0, 0.4));
  tokEls.forEach((e) => look(e, T('p85') - 0.15, 0, 0.4));
  regs.cells.forEach((c) => look(c, T('p85') - 0.15, 0, 0.4));
  look(varargCode.el, T('p85') - 0.15, 0, 0.4);
  look(varargCode.rows[0], T('p85') - 0.15, 0, 0.4);
  // 「三行源码，十条指令」：念到「三行源码」三行一起亮，念到「十条指令」十条一起亮；
  // 句末三根线把每行源码连到它编出的那几条（第 1 行 → 三条 LOADI，第 2 行 → MULK…MMBIN，第 3 行 → LOADI 3 6），
  // 首尾的 VARARGPREP 与 RETURN 不连线：它们属于主函数本身
  // 记号与栈退场后下半屏空了：整幅画面缓缓下移 120px，让源码与十条指令落在画面中部收尾（只此一次，不往复）
  cam.track(T('p1') - 4, { x: 960, y: 540, z: 1 }, [[T('p85') + 0.75, { y: 420 }, 1.3, { sfx: false }]]);
  srcRows.forEach((r) => look(r, T('p86') - 0.32, 1, 0.25));
  listRows.forEach((r) => look(r, T('p86') - 0.32, 1, 0.25));
  srcRows.forEach((r) => hot(r, T('p86', '三行') - 0.04, T('p86', '十条') - 0.1));
  sfx('tick', T('p86', '三行') - 0.04, { g: 0.22 });
  listRows.forEach((r) => hot(r, T('p86', '十条') - 0.04, T('p86') + 2.2));
  sfx('tick', T('p86', '十条') - 0.04, { g: 0.22 });
  const tLink = T('p86', '指令') - 0.1, tEnd = T('p86') + 30;   // r11：原先 T(p86)+2.3 才起笔，三根线画完离章节卡只剩 0.9 秒
  link(0, 1, tLink, tEnd);
  link(1, 4, tLink + 0.3, tEnd);
  link(2, 8, tLink + 0.6, tEnd);
});
