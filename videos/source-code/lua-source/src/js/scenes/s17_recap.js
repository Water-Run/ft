/* recap：再走一遍 —— 把 02_counter.lua 这 28 行程序从头到尾走一遍。
   主画面：左侧是这份程序本身（窗口位置不动，内容在窗口里滚动；当前行垫淡紫底，其余退淡）；
   右下是它的四行输出（讲到一处多出一行，那一行整行压实心深蓝底、白字）；
   右上是「此刻的机制」小图：每段只画一个机制，此刻正在讲的那一块实心深蓝底、白字，讲过后退回白底。
   事实：FACTS T01–T08、F02、F10、F23、F31、P09、P10、P14、P21、P26、P27、P33、P35、P36、P45；
   DATA.counter 的 src / out / listing；lua-5.5.1 的 llex.c:44–53（保留字表）、llex.c:75–84（extra 编号）。
   画面只由 t 决定：滚动、行的高亮与退场、实心块的亮起与退回都用 F() 直接算，不用补间、不用随机数。 */
scene('recap', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const PAGE = '#FFFFFF', NAVY = '#000080', INK = '#000000', RED = '#FF0000', HL = '#D0D0FF', DIM = '#5A5A5A', RULE = '#CCCCCC';
  const MONO = '"Mono", "Sans SC"';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (k) => k * k * (3 - 2 * k);

  // 右栏机制图的关键变化。文件加载、访问字段用轻击，创建对象用弹出声。
  for (const t of [T('w6') + 0.5, T('w9', 'local'), T('w16', '上值'), T('w19', 'env'),
    T('w24', 'call'), T('w30', 'up val'), T('w32', 'set metatable'), T('w36', 'index'),
    T('w39', 'get tab up'), T('w41', 'set tab up')]) sfx('tick', t, { g: 0.26, p: 0.36 });
  for (const t of [T('w25') + 0.2, T('w27') + 0.3]) sfx('pop', t, { g: 0.3, p: 0.38 });

  /* ── 小工具 ── */
  const mono = (parent, x, y, html, o = {}) => {
    const e = txt(parent, x, y, html, '');
    e.style.font = (o.w || 500) + ' ' + (o.size || 30) + 'px/1.3 ' + MONO;
    e.style.color = o.color || INK;
    return e;
  };
  const lab = (parent, x, y, html, o = {}) => {
    const e = txt(parent, x, y, html, '');
    e.style.font = (o.w || 400) + ' ' + (o.size || 28) + 'px/1.3 "Inter", "Sans SC"';
    e.style.color = o.color || DIM;
    return e;
  };
  const box = (parent, x, y, w, hh, html, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + (o.border || NAVY), background: o.bg || PAGE, display: 'flex', alignItems: 'center', justifyContent: 'center' });
    if (html != null) {
      const s = h('span', 'v', e, html);
      s.style.font = (o.w || 500) + ' ' + (o.size || 30) + 'px/1.25 ' + MONO;
      s.style.color = o.color || NAVY; s.style.textAlign = 'center';
    }
    return e;
  };
  const frameBox = (parent, x, y, w, hh, text, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + (o.border || NAVY), background: PAGE });
    const s = h('span', 'v', e, esc(text));
    s.style.cssText = 'position:relative;display:block;margin:14px 0 0 14px;font:500 ' + (o.size || 30) + 'px/1.2 ' + MONO + ';color:' + (o.color || NAVY);
    return e;
  };
  const card = (parent, x, y, w, hh, title, o = {}) => {
    const e = h('div', 'abs', parent); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + (o.border || NAVY), background: PAGE });
    const t = h('div', 'abs', e, esc(title));
    t.style.left = '14px'; t.style.top = '10px';
    t.style.font = '500 ' + (o.tsize || 30) + 'px/1.2 ' + MONO; t.style.color = o.color || NAVY;
    return e;
  };
  const link = (x1, y1, x2, y2, color, t, o = {}) => {
    const p = wire(ov, [x1, y1], [x2, y2], { color, w: o.w || 3, arrow: o.arrow !== false, dashed: o.dashed, bend: o.bend });
    if (t != null) wireIn(p, t, o.d || 0.5);
    return p;
  };
  const pulse = (e, t, k = 1.14, d = 0.6) => { to(e, t, { scale: k, duration: d * 0.4, ease: 'power2.out' }); to(e, t + d * 0.4, { scale: 1, duration: d * 0.6, ease: 'power2.inOut' }); };
  const put = (parent, x, y, w, hh, text, o = {}) => { const e = cell(parent, { x, y, w, h: hh, text }); if (o.cls) e.className = 'cell ' + o.cls; return e; };
  const obj = (parent, x, y, d, text, o = {}) => { const e = disc(parent, { x, y, d, text, cls: o.cls }); if (o.size) e.firstChild.style.fontSize = o.size + 'px'; return e; };

  /* 实心：此刻正在讲的那一块 —— 实心深蓝底 + 白字。
     亮起与退回都按 t 直接算（画面是 t 的纯函数）；文字在条亮到六成时反白：
     深蓝底上不能还是深色字，而深蓝底只在一半以上时才算底色，低的时候退回原色正合适。
     同一个块可以有几段亮起的时间，窗口攒在块身上，条只有一条。 */
  const solid = (host, parts, windows) => {
    if (!host._solid) {
      host._solid = true;
      host._win = [];
      const bar = h('i', 'bar', host);
      css(bar, { left: '0px', top: '0px', right: '0px', bottom: '0px' });
      host.insertBefore(bar, host.firstChild);
      const round = host.classList.contains('disc');   /* 圆盘的条不接读入线：线会被圆角裁成底部一小段 */
      if (!round) pgOf(bar);
      const ps = Array.isArray(parts) ? parts : [parts];
      // 深蓝底与白字必须同帧切换：条一旦半透明，白字压不住底；条退了字还没换，深蓝字又压深蓝底
      F((t) => {
        let on = false, a = 0, c = Infinity;
        for (const [x, b] of host._win) if (t >= x && (b == null || t < b)) { on = true; a = x; c = b == null ? Infinity : b; break; }
        // 宿主（自己与祖先）被压淡时不亮条：条必须实心，压淡的底压不住白字
        if (on && effOp(host) < BARGATE) on = false;
        bar.style.opacity = on ? '1' : '0';
        for (const p of ps) p.el.style.color = on ? PAGE : p.base;
        if (on && !round) pgLine(bar, t, a, c); else pgOff(bar);
      });
    }
    for (const w of windows) host._win.push(w);
    return host;
  };
  /* 一组块依次点亮：上一块退下去的时候下一块正好亮起（两块相接，中间不留缝）。
     一块要亮太久，就切成几段：段与段之间留 0.65 秒的空 —— 亮与退各算一次画面变化，
     中间不会长时间不动。空档要够 0.6 秒：两段挨得太近，条会灭一下又亮起来，看着像闪。
     每段至少亮 0.45 秒：亮不满 0.45 秒的窗，条只亮一两帧，也会被看成闪。 */
  const SEQGAP = 0.65;
  const seq = (list, times, end) => list.forEach((o, i) => {
    const a = times[i];
    const nxt = i + 1 < times.length ? times[i + 1] : end;
    const span = Math.max(0, nxt - a);
    const n = Math.max(1, Math.round((span + SEQGAP) / 2.1));
    const L = Math.max(0.45, (span - (n - 1) * SEQGAP) / n);
    const wins = [];
    for (let k = 0; k < n; k++) {
      const st = a + k * (L + SEQGAP);
      wins.push([st, st + L]);
    }
    solid(o.e, o.p, wins);
  });

  /* ── ① 左侧：这份 28 行程序本身（窗口位置不动，内容在窗口里滚动）── */
  const CX = 120, CY = 175, CW = 1040, CH = 647;
  const wrap = h('div', 'abs', world); px(wrap, CX, CY, CW, CH);
  css(wrap, { background: '#F6F7FC', borderLeft: '5px solid ' + NAVY, borderTop: '1px solid #D4D6E4', borderBottom: '2px solid #D4D6E4', clipPath: 'inset(0px)' });
  const titleH = 62, viewH = CH - titleH;
  const viewport = h('div', 'abs', wrap); px(viewport, 0, titleH, CW, viewH);
  viewport.style.overflow = 'hidden';
  const scroller = h('div', 'abs', viewport); px(scroller, 0, 0, CW);
  // 标题与滚动区分开，视口高 585 = 15 × 39，停住时能看清首尾两行。
  const cb = code(scroller, {
    x: 0, y: 0, w: CW, kind: 'lua', size: 30,
    lines: DATA.counter.src.map((t, i) => [i + 1, t]),
  });
  cb.el.style.background = 'transparent';
  cb.el.style.borderLeft = 'none';
  cb.el.style.borderTop = 'none';
  cb.el.style.borderBottom = 'none';
  cb.el.style.padding = '0';
  cb.el.style.lineHeight = '1.3';
  cb.rows.forEach((r) => {
    r.style.padding = '0 16px 0 18px';
    const ln = r.firstChild, tx = r.lastChild;
    ln.style.minWidth = '2.2em'; ln.style.width = '2.2em'; ln.style.marginRight = '0.7em'; ln.style.padding = '0 6px';
    tx.style.display = 'inline-block'; tx.style.verticalAlign = 'top';
    tx.style.width = '910px'; tx.style.whiteSpace = 'pre-wrap';
  });
  // 每行一条 lua.org 淡紫选区带 + 10px 深蓝左轨（样式由 .code > .bar 与 .code .row.hlon 统一接管）
  const bars = cb.rows.map((r) => {
    const b = h('i', 'bar', cb.el);
    b.style.left = '0px'; b.style.right = '0px';
    b.style.top = r.offsetTop + 'px'; b.style.height = r.offsetHeight + 'px';
    cb.el.insertBefore(b, cb.el.firstChild);              // 垫条在文字下面，亮的那行字才看得见
    pgOf(b);
    return b;
  });
  const rowTop = cb.rows.map((r) => r.offsetTop);
  // 每行的高度：折成两行的代码行是 78px，不是 39px（可见带 585 = 15×39，行高都是 39 的倍数）
  const rowH = cb.rows.map((r) => r.offsetHeight);
  const fileName = mono(wrap, 18, 15, '02_counter.lua', { size: 32, color: NAVY, w: 600 });
  // 标题栏右侧：实时等宽行号读数 + 4px 连续进度轨，替代 28 个杂乱灰块
  const mapN = DATA.counter.src.length;
  const lineCounter = mono(wrap, CW - 250, 18, '第 01 / ' + mapN + ' 行', { size: 28, color: DIM });
  lineCounter.style.width = '230px'; lineCounter.style.textAlign = 'right';
  const progTrack = h('div', 'abs', wrap); px(progTrack, 0, 58, CW, 4); progTrack.style.background = '#D4D6E4';
  const progFill = h('div', 'abs', wrap); px(progFill, 0, 58, 0, 4); progFill.style.background = NAVY;
  const maxScroll = Math.max(0, cb.el.offsetHeight - viewH);

  /* 当前讲到的行：一条时刻表。相邻两条讲同一组行时合成一条（带子不退回）。
     行与垫条的透明度、文字的颜色都由 t 直接算出（画面是 t 的纯函数） */
  const FOCUS = [
    // 文件自己摆出来：带子跟着写出来的行往下走
    [c0 + 0.73, [1, 2]], [c0 + 1.85, [5, 6]], [c0 + 2.97, [9, 10]], [c0 + 4.09, [13, 14]],
    [c0 + 5.21, [17, 18]], [c0 + 6.33, [21, 22]], [c0 + 7.45, [25, 26]], [c0 + 8.01, [27, 28]],
    // 加载与词法：带子指出此刻说的那个词在源码里的哪一行
    [T('w6', '脚本') - 0.25, [1]],
    [T('w7'), [1]],
    [T('w8', 'L lex') - 0.15, [2, 4]],
    [T('w9', 'local'), [2]],
    [T('w9', 'function'), [4]],
    [T('w9', 'return'), [6]],
    [T('w10', 'extra'), [6]],
    [T('w11', 'value'), [3]],
    [T('w11', 'label'), [13]],
    [T('w12'), [3, 13]],
    // 编译：四个函数各自编成一个嵌套的原型
    [T('w13'), [2]],
    [T('w13', 'L code'), [3, 4]],
    [T('w14', 'make counter'), [2]],
    [T('w14', '元表'), [12]],
    [T('w14', '协程'), [18]],
    [T('w14', '出错'), [26]],
    [T('w15'), [2, 12, 18, 26]],
    [T('w16', '上值'), [4]],
    [T('w16', 'state'), [3]],
    [T('w17', '主函数'), [1]],
    [T('w18', '闭包'), [2]],
    [T('w19', 'lua load'), [10]],
    [T('w19', 'env'), [16]],
    [T('w20', '一航'), [10]],
    [T('w20', '一航') + 1.2, [16]],
    // 执行：一行一行走过去
    [T('w21'), [10]],
    [T('w21', '主函数'), [16]],
    [T('w22', 'lua V execute'), [10]],
    [T('w22') + 2.0, [11]],
    [T('w23', 'make counter'), [10]],
    [T('w23', '40'), [2]],
    [T('w24', 'call'), [2]],
    [T('w24', '40'), [3]],
    [T('w25', 'NEWTABLE'), [3]],
    [T('w26', '哈希部分'), [3]],
    [T('w27', 'closure'), [4]],
    [T('w28', '上值'), [3]],
    [T('w28', 'state'), [7]],
    [T('w29', 'make counter'), [7]],
    [T('w29', '上值'), [4]],
    [T('w30'), [3]],
    [T('w30', 'up val'), [4]],
    [T('w31', 'next value'), [10]],
    [T('w31', 'state'), [16]],
    [T('w32', 'set metatable'), [11]],
    [T('w33', 'index'), [12]],
    [T('w34', 'print'), [16]],
    [T('w34', 'state 点 label'), [12]],
    [T('w35', 'label'), [13]],
    [T('w36', 'lua V finish get'), [12]],
    [T('w36', 'index'), [13]],
    [T('w37', 'counter'), [13]],
    [T('w38', 'next value'), [16]],
    [T('w38') + 1.6, [4]],
    [T('w39', 'get tab up'), [5]],
    [T('w39', 'state'), [3, 5]],
    [T('w39', '40'), [3]],
    [T('w40', 'add'), [5]],
    [T('w40', '42'), [6]],
    [T('w41', 'set tab up'), [5]],
    [T('w41', 'return'), [6]],
    [T('w42', 'next value'), [16]],
    [T('w42', '45'), [5]],
    [T('w43', 'print'), [16]],
    [T('w44'), [16]],
    [T('w45', 'coroutine 点 create'), [18]],
    [T('w45', 'lua state'), [19]],
    [T('w46'), [18]],
    [T('w47', 'resume'), [22]],
    [T('w47', '跳转点'), [19]],
    [T('w48', 'state'), [19]],
    [T('w49', 'yield'), [19]],
    [T('w49', 'long jump'), [22]],
    [T('w50', 'C 栈'), [22]],
    [T('w50', 'resume'), [19]],
    [T('w51', 'yield'), [23]],
    [T('w52', 'resume'), [24]],
    [T('w53', 'next value'), [20]],
    [T('w53', '46'), [5]],
    [T('w54'), [21]],
    [T('w55', 'return'), [25]],
    [T('w56', 'P call'), [26]],
    [T('w57', 'error'), [26]],
    [T('w58', 'long jump'), [26]],
    [T('w59', 'protected'), [27]],
    [T('w60', '表'), [3]],
    [T('w60', '闭包'), [4]],
    [T('w60', '字符串'), [13]],
    [T('w60', '协程'), [19]],
    [T('w61', '回收器'), [3]],
    [T('w62', 'lua close'), [28]],
    [T('w63'), [28]],
  ];
  const STATES = [];
  FOCUS.sort((a, b) => a[0] - b[0]).forEach(([t, lines]) => {
    const key = lines.join(',');
    const last = STATES[STATES.length - 1];
    if (last && last.key === key) { last.to = t; return; }
    STATES.push({ t, to: t, lines, key });
  });
  STATES.forEach((st, i) => { st.until = i + 1 < STATES.length ? STATES[i + 1].t : Infinity; });
  // 条与白字同帧：整块亮、整块退（渐变的半路是「白字压半透明深蓝」或「深蓝字压正在亮的深蓝」，都读不出）
  const litOf = (t, line) => {
    let v = 0;
    for (const st of STATES) {
      if (!st.lines.includes(line)) continue;
      if (t >= st.t && t < st.until) v = 1;
    }
    return v;
  };
  /* 同一行的亮起窗口 [起, 止]：读入线按窗单调推进，要用窗的起止 */
  const litWin = (t, line) => {
    for (const st of STATES) {
      if (!st.lines.includes(line)) continue;
      if (t >= st.t && t < st.until) return [st.t, st.until];
    }
    return [0, 0];
  };
  /* 窗口里的滚动：当前讲到的行滑出窗口时才翻页；停下时上下沿正好切在行的边界上 */
  const scrollKeys = [];
  {
    let sc = 0;
    STATES.forEach((st) => {
      if (st.lines.length) {
        const i = st.lines[0] - 1;
        const rt = rowTop[i], rb = rt + rowH[i];
        // 两行高的语句只露出一半也需要滚动。当前行旁尽量保留一行上下文。
        const prevH = i > 0 ? rowH[i - 1] : 0, nextH = i + 1 < rowH.length ? rowH[i + 1] : 0;
        if (rt < sc) sc = Math.max(0, rt - prevH);
        else if (rb > viewH + sc) sc = Math.min(maxScroll, rb - viewH + nextH);
      }
      const last = scrollKeys.at(-1);
      if (!last || last.y !== sc) scrollKeys.push({ t: st.t, y: sc });
    });
  }
  const scrollAt = (t) => {
    let i = 0;
    while (i < scrollKeys.length - 1 && scrollKeys[i + 1].t <= t) i++;
    const a = scrollKeys[i], b = scrollKeys[i + 1];
    if (!b) return a.y;
    // 换行前完成整段缓动。原来在下一锚点前 0.3 秒启动 1.2 秒的滚动，
    // 切段时只走了 15.6%，余下的位移全落在一帧。
    const d = Math.min(b.t - a.t, 0.36 + Math.abs(b.y - a.y) / 1200);
    const k = clamp(1 - (b.t - t) / d);
    return a.y + (b.y - a.y) * smooth(k);
  };
  F((t) => {
    scroller.style.transform = 'translateY(' + (-scrollAt(t)).toFixed(1) + 'px)';
    for (let i = 0; i < cb.rows.length; i++) {
      const rv = clamp((t - (c0 + 0.45 + i * 0.28)) / 0.25);      // 文件一行一行出现
      const v = litOf(t, i + 1);
      const w = litWin(t, i + 1);
      cb.rows[i].style.opacity = ((DIMT + (1 - DIMT) * v) * rv).toFixed(3);
      const on = v === 1 && rv >= BARGATE;
      bars[i].style.opacity = on ? '1' : '0';
      if (on) pgLine(bars[i], t, w[0], w[1]); else pgOff(bars[i]);
      if (on !== cb.rows[i]._hlon) { cb.rows[i]._hlon = on; cb.rows[i].classList.toggle('hlon', on); }
    }
  });
  // 标题栏右侧读数与连续进度轨：随当前高亮行平滑推进
  const curLine = (t) => { let l = 1; for (const st of STATES) if (st.t <= t && st.lines.length) l = st.lines[0]; return l; };
  F((t) => {
    const cur = curLine(t);
    const tx = '第 ' + String(cur).padStart(2, '0') + ' / ' + mapN + ' 行';
    if (tx !== lineCounter._tx) { lineCounter.textContent = tx; lineCounter._tx = tx; }
    progFill.style.width = (CW * cur / mapN).toFixed(1) + 'px';
  });
  fadeIn(wrap, c0 + 0.05, { d: 0.5 });
  fadeIn(fileName, c0 + 0.05, { d: 0.4 });
  fadeIn(lineCounter, c0 + 0.2, { d: 0.4 });

  /* ── ② 右下：它的四行输出（讲到一处多出一行；刚出来的那一行整行压实心深蓝底、白字）── */
  const tm = term(world, { x: 1200, y: 572, w: 600, size: 32 });
  const cmdRow = tm.cmd('lua 02_counter.lua', T('w3') - 0.4, { cps: 24, cursorUntil: T('w4'), sfxGain: 0.35 });
  // $ 提示符等到开始敲命令才出现：章节卡还在屏上时，它会压住卡上的文件名
  fromTo(cmdRow.row, T('w3') - 0.4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true });
  // 输出的真实分隔符是制表符，按列宽排版，第四行的 counter-error 保持完整。
  const OUTS = DATA.counter.out.map((s) => s.split('\t'));
  // 只有后面还有字段的行才需要为这一列留空，末列错误字符串不挤占状态列。
  const widths = [];
  for (const row of OUTS) row.slice(0, -1).forEach((v, j) => {
    widths[j] = Math.max(widths[j] || 0, v.length + 2);
  });
  const outRows = [[T('w44') + 0.2, 0], [T('w51') + 0.2, 1], [T('w55') + 0.2, 2], [T('w59') + 0.2, 3]].map(([t, i]) => {
    const r = tm.out(OUTS[i].map((v, j, row) => j === row.length - 1 ? v : v.padEnd(widths[j])).join(''), t);
    css(r, { fontSize: '30px', paddingLeft: '19px', whiteSpace: 'pre' });
    sfx('chime', t, { g: 0.35 });
    return { r, t };
  });
  outRows.forEach((o) => {
    solid(o.r, [{ el: o.r.querySelector('.v'), base: DIM }], [[o.t, o.t + 2.6]]);
  });
  // 收尾那一句「四行输出」：四行依次再亮一遍
  outRows.forEach((o, i) => {
    const a = T('w63') + 0.1 + i * 0.9;
    solid(o.r, [{ el: o.r.querySelector('.v'), base: DIM }], [[a, a + 0.5]]);
  });

  /* ── 右上的「此刻的机制」小图：九段，每段一个机制 ── */
  const P = [[], [], [], [], [], [], [], [], []];
  // 一段退场 0.5 秒：0.4 秒太短，实心深蓝圆盘上的白字在退场那几帧里合成色走一圈（暗→亮→暗），看着像闪
  const fadePhase = (i, t) => { P[i].forEach((e) => to(e, t, { autoAlpha: 0, duration: 0.5, ease: 'power1.in' })); };
  /* 一个块：白底 + 边框 + 标签。p 是「实心时反白、平时原色」的字 */
  const mk = (parent, x, y, w, hh, label, o = {}) => {
    const e = box(parent, x, y, w, hh, label, o);
    return { e, p: [{ el: e.querySelector('span'), base: o.color || NAVY }] };
  };

  /* ① 宿主与加载（w3–w6） */
  const A1 = mk(world, 1200, 190, 170, 92, 'lua.c', { border: INK, color: INK });
  const A2 = mk(world, 1400, 190, 200, 92, 'lua_State', { border: INK, color: INK });
  const A3 = mk(world, 1630, 190, 170, 92, 'pmain', { border: INK, color: INK });
  const A4 = mk(world, 1250, 315, 180, 92, '标准库', {});
  const A5 = mk(world, 1520, 315, 180, 92, '分代回收', { size: 28 });
  const A6 = mk(world, 1200, 445, 300, 60, '02_counter.lua', { size: 28 });
  P[0].push(A1.e, A2.e, A3.e, A4.e, A5.e, A6.e);
  fadeIn(A1.e, T('w3') + 0.2, { d: 0.4 });
  fadeIn(A2.e, T('w4') + 0.5, { d: 0.4 });
  fadeIn(A3.e, T('w4') + 2.1, { d: 0.4 });
  fadeIn(A4.e, T('w5') + 0.5, { d: 0.4 });
  fadeIn(A5.e, T('w5') + 2.1, { d: 0.4 });
  fadeIn(A6.e, T('w6') + 0.2, { d: 0.4 });
  P[0].push(link(1370, 236, 1400, 236, 'ink', T('w4') + 0.7, { d: 0.4 }));
  P[0].push(link(1600, 236, 1630, 236, 'red', T('w4') + 2.3, { d: 0.4 }));
  P[0].push(link(1670, 282, 1360, 315, 'ink', T('w5') + 0.8, { d: 0.45 }));
  P[0].push(link(1715, 282, 1625, 315, 'ink', T('w5') + 1.2, { d: 0.45 }));
  P[0].push(link(1250, 282, 1250, 445, 'ink', T('w6') + 0.5, { d: 0.5 }));
  seq([A1, A2, A3, A4, A5, A6],
    [T('w3') + 0.6, T('w4') + 0.9, T('w4') + 2.5, T('w5') + 0.9, T('w5') + 2.5, T('w6') + 0.6],
    T('w7') - 0.8);
  fadePhase(0, T('w7') - 0.5);

  /* ② 词法与字符串表（w7–w12） */
  const B0 = mk(world, 1200, 190, 108, 118, '0x1B', { border: RULE, color: DIM });
  // 语义叉不再压在「0x1B」上：缩成小角标，挪到代码窗与机制图之间的空档（x 1160–1200），
  // 与方框、与字都留出净空；角标整个在白底上，方框亮起（深蓝底）时也看得见
  const sigX = path(ov, 'M1167,236 L1191,260 M1191,236 L1167,260', 'dim', { w: 3.5, arrow: false });
  const BYTES = [...DATA.counter.src[0]].slice(0, 4).map((c) => c.codePointAt(0).toString(16).toUpperCase().padStart(2, '0'));
  const byteCells = BYTES.map((b, i) => mk(world, 1316 + i * 116, 190, 108, 118, b, { border: INK, color: INK }));
  P[1].push(B0.e, sigX, ...byteCells.map((b) => b.e));
  fadeIn(B0.e, T('w7') + 0.1, { d: 0.35 });
  fromTo(sigX, T('w7') + 0.3, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, immediateRender: true });
  byteCells.forEach((c, i) => fadeIn(c.e, T('w7') + 0.5 + i * 0.2, { d: 0.35 }));
  const TOKS = [['local', 150], ['function', 160], ['return', 140]];
  const tokCells = TOKS.map(([t, w], i) => mk(world, [1250, 1430, 1610][i], 345, w, 96, t, { border: RULE }));
  P[1].push(...tokCells.map((c) => c.e));
  const tokArrow = link(1440, 308, 1440, 345, 'ink', T('w8') + 0.2, { d: 0.5 });
  P[1].push(tokArrow);
  tokCells.forEach((c, i) => fadeIn(c.e, T('w8') + 0.5 + i * 0.3, { d: 0.35 }));
  byteCells.forEach((c, i) => to(c.e, T('w9') - 0.5 - i * 0.05, { autoAlpha: 0, duration: 0.35 }));
  to(B0.e, T('w9') - 0.5, { autoAlpha: 0, duration: 0.35 }); to(sigX, T('w9') - 0.5, { autoAlpha: 0, duration: 0.35 });
  // 讲到 w9 才把这三个保留字点亮：颜色要改在字自己那一层，改框上的 color 不算数
  tokCells.forEach((c, i) => {
    const t = T('w9') + 0.3 + i * 0.4;
    to(c.e, t, { borderColor: NAVY, duration: 0.3 });
  });
  tokCells.forEach((c, i) => { keyed(c.e.querySelector('span')).at(T('w10') + 0.2 + i * 0.35, { html: esc(TOKS[i][0]) + '<br>' + TOKS[i][1] }); });
  const strTitle = lab(world, 1200, 318, '字符串表', { size: 28, color: NAVY });
  const strCells = [['value', 1250], ['label', 1410], ['counter', 1570]].map(([n, x]) => mk(world, x, 395, 135, 95, n, {}));
  P[1].push(strTitle, ...strCells.map((c) => c.e));
  tokCells.forEach((c, i) => to(c.e, T('w11') - 0.4, { autoAlpha: 0, duration: 0.3 }));
  to(tokArrow, T('w11') - 0.4, { autoAlpha: 0, duration: 0.3 });
  fadeIn(strTitle, T('w11') + 0.2, { d: 0.35 });
  strCells.forEach((c, i) => fadeIn(c.e, T('w11') + 0.3 + i * 0.25, { d: 0.35 }));
  seq([B0, byteCells[0], byteCells[1], byteCells[2], byteCells[3]],
    [T('w7') + 0.5, T('w7') + 2.0, T('w8') + 0.6, T('w8') + 1.6, T('w8') + 2.6],
    T('w9') - 0.8);
  seq([tokCells[0], tokCells[1], tokCells[2]],
    [T('w9') + 0.1, T('w9') + 0.9, T('w9') + 1.7], T('w10') - 0.5);
  seq([tokCells[0], tokCells[1], tokCells[2]],
    [T('w10'), T('w10') + 0.9, T('w10') + 1.8], T('w11') - 0.6);
  seq([strCells[0], strCells[1], strCells[2]],
    [T('w11') + 0.5, T('w11') + 1.4, T('w11') + 2.3], T('w12') + 0.6);
  seq([strCells[2]], [T('w12') + 0.6], T('w13') - 0.9);
  fadePhase(1, T('w13') - 0.5);

  /* ③ 编译：原型树（w13–w20） */
  const E1 = mk(world, 1620, 190, 180, 82, '源文件', {});
  const E2 = mk(world, 1330, 190, 250, 82, '主函数', {});
  const E3 = mk(world, 1240, 330, 150, 82, '2–8', {});
  const E4 = mk(world, 1410, 330, 150, 82, '12–14', {});
  const E5 = mk(world, 1580, 330, 150, 82, '18–21', {});
  const E6 = mk(world, 1580, 425, 165, 80, '26', {});
  const E7 = mk(world, 1215, 425, 165, 80, '4–7', {});
  const E8 = mk(world, 1400, 425, 165, 80, 'state', {});
  P[2].push(E1.e, E2.e, E3.e, E4.e, E5.e, E6.e, E7.e, E8.e);
  fadeIn(E1.e, T('w13') + 0.4, { d: 0.4 });
  fadeIn(E2.e, T('w13') + 0.9, { d: 0.4 });
  P[2].push(link(1620, 231, 1580, 231, 'ink', T('w13') + 1.3, { d: 0.5 }));
  fadeIn(E3.e, T('w14') + 0.2, { d: 0.35 });
  fadeIn(E4.e, T('w14') + 0.6, { d: 0.35 });
  fadeIn(E5.e, T('w14') + 1.0, { d: 0.35 });
  fadeIn(E6.e, T('w14') + 1.4, { d: 0.35 });
  fadeIn(E7.e, T('w15') + 0.2, { d: 0.35 });
  fadeIn(E8.e, T('w16') + 0.3, { d: 0.35 });
  const treeLine = path(ov, 'M1455,272 L1455,300 L1315,300 L1315,330 M1455,300 L1485,300 L1485,330 M1455,300 L1655,300 L1655,330 M1655,300 L1758,300 L1758,465 L1745,465 M1297,412 L1297,425', 'navy', { w: 2.5, arrow: false });
  P[2].push(treeLine);
  fromTo(treeLine, T('w13') + 1.4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, immediateRender: true });
  sfx('pop', T('w13') + 0.9, { g: 0.5 });            // 编译产物（原型树）出现
  P[2].push(link(1380, 465, 1400, 465, 'navy', T('w16') + 0.8, { d: 0.45 }));
  const E9 = mk(world, 1620, 190, 180, 82, '全局表', {});
  const envLab = mono(world, 1550, 148, '', { size: 28, color: NAVY });
  const envTx = h('span', '', envLab, '_ENV'); envTx.style.position = 'relative';   // 文字包进定位的 span，实心条才压不住它
  P[2].push(E9.e, envLab);
  fadeIn(E9.e, T('w19') + 0.2, { d: 0.4 });
  to(E1.e, T('w19') - 0.2, { autoAlpha: 0, duration: 0.35 });   // 源文件这个框讲完就让位给全局表
  fadeIn(envLab, T('w19') + 0.7, { d: 0.35 });
  P[2].push(link(1620, 231, 1580, 231, 'navy', T('w19') + 1.0, { d: 0.5 }));
  const E10 = obj(world, 1180, 185, 140, '闭包', { size: 28 });
  P[2].push(E10);
  fadeIn(E10, T('w18') + 0.2, { d: 0.4 });
  P[2].push(link(1320, 255, 1330, 231, 'navy', T('w18') + 0.6, { d: 0.4 }));
  seq([E1, E2, E3, E4, E5, E6, E7, E8, E8, E2, E8, E9, { e: envLab, p: [{ el: envTx, base: NAVY }] }],
    [T('w13') + 1.1, T('w13') + 2.7, T('w14') + 0.3, T('w14') + 1.0, T('w14') + 1.7, T('w14') + 2.7,
     T('w15') + 0.5, T('w16') + 0.4, T('w16') + 2.4, T('w17') + 0.2, T('w18') + 0.2,
     T('w19') + 0.7, T('w19') + 1.4],
    T('w21') - 0.5);
  fadePhase(2, T('w21') - 0.5);

  /* ④ 执行：调用帧与指令（w21–w31）——指令按 data.js 里真实的 luac -l 列表读出 */
  const MAIN = DATA.counter.listing.find((f) => f.where === '02_counter.lua:0,0');
  const MKC = DATA.counter.listing.find((f) => f.where === '02_counter.lua:2,8');
  const ins = (c) => c.pc + '  ' + c.op + ' ' + c.args + (c.cmt ? '  ' + c.cmt : '');
  const instrBox = box(world, 1220, 185, 560, 56, '', { border: RULE });
  const instrTx = mono(instrBox, 18, 12, '', { size: 30, color: INK });
  const instrTag = box(world, 1220, 250, 240, 44, '主函数', { border: RULE, color: DIM, size: 28 });
  const frameMain = frameBox(world, 1220, 400, 330, 66, '主函数', {});
  const frameMc = frameBox(world, 1220, 310, 330, 66, 'make_counter', {});
  // 「40」是新一层的 0 号寄存器：画在 make_counter 这一层里面（名字右边留 24px；脉冲放大到 1.12 也不出框）
  const regCell = put(world, 1474, 321, 64, 44, '40', {});
  // 右簇整体右移到调用帧右边 24px 之外：state 表 → 计数函数 → UpVal 上下各隔 20px 以上，底沿留足与终端间距
  const stateTbl = card(world, 1574, 248, 214, 84, 'state');
  const stateVal = mono(stateTbl, 24, 44, 'value = 40', { size: 28, color: NAVY });
  // 「哈希」是这张表的一部分：收进卡片右上角，不再压住卡片角、也不再伸出右边界
  const hashTag = box(stateTbl, 124, 8, 76, 36, '哈希', { border: RULE, color: DIM, size: 28 });
  const cloObj = obj(world, 1666, 356, 120, '计数函数', { size: 28 });
  const upvalBox = box(world, 1574, 498, 214, 54, 'UpVal', { border: RULE, color: INK });
  const hands = mono(world, 1220, 480, '', { size: 28, color: NAVY });
  // 两个局部变量分两行写：字尾离 UpVal 框（左边框 x=1574）还隔 50px 以上
  const handsTx = h('span', '', hands, 'next_value<br>state'); handsTx.style.position = 'relative';
  P[3].push(instrBox, instrTx, instrTag, frameMain, frameMc, regCell, stateTbl, stateVal, hashTag, cloObj, upvalBox, hands);
  fadeIn(instrBox, T('w21') + 0.4, { d: 0.4 });
  fadeIn(instrTag, T('w21') + 0.4, { d: 0.4 });
  sfx('blip', T('w21') + 0.4, { g: 0.45 });          // 开始逐条读指令
  // 主函数的指令：一条一条取
  keyed(instrTx)
    .at(T('w21') + 0.4, { html: esc(ins(MAIN.code[0])) })
    .at(T('w22') + 0.2, { html: esc(ins(MAIN.code[1])) })
    .at(T('w22') + 1.0, { html: esc(ins(MAIN.code[2])) })
    .at(T('w22') + 1.8, { html: esc(ins(MAIN.code[3])) })
    .at(T('w22') + 2.6, { html: esc(ins(MAIN.code[4])) });
  fadeIn(frameMain, T('w21') + 1.4, { d: 0.4 });
  fadeIn(frameMc, T('w23') - 0.3, { d: 0.4 });      // CALL 一取到，新的一层就压上来
  fadeIn(regCell, T('w23') + 0.5, { d: 0.35 });
  pulse(frameMc, T('w23') + 2.0, 1.06, 0.6);
  P[3].push(link(1350, 400, 1350, 376, 'red', T('w24') + 0.9, { d: 0.4 }));
  pulse(regCell, T('w24') + 2.2, 1.12, 0.6);
  // w25 起换到 make_counter：框上的名字跟着换，指令也从它的第一条开始
  keyed(instrTag.firstChild).at(T('w25') + 0.2, { html: 'make_counter' });
  keyed(instrTx)
    .at(T('w25') + 0.2, { html: esc(ins(MKC.code[0])) })
    .at(T('w25') + 1.0, { html: esc(ins(MKC.code[2])) })
    .at(T('w27') + 0.3, { html: esc(ins(MKC.code[3])) })
    .at(T('w28') + 0.3, { html: esc(ins(MKC.code[4])) })
    .at(T('w29') + 0.3, { html: esc(ins(MKC.code[5])) });
  fadeIn(stateTbl, T('w25') + 1.6, { d: 0.4 });
  fadeIn(stateVal, T('w25') + 2.0, { d: 0.35 });
  fadeIn(hashTag, T('w26') + 0.3, { d: 0.35 });
  pulse(stateTbl, T('w26') + 1.6, 1.06, 0.6);
  fadeIn(cloObj, T('w27') + 0.9, { d: 0.4 });
  P[3].push(link(1726, 356, 1726, 334, 'navy', T('w28') + 0.4, { d: 0.5 }));   // 计数函数 → state 表（箭头停在表的下边框外 2px）
  pulse(cloObj, T('w28') + 1.6, 1.1, 0.6);
  fadeIn(upvalBox, T('w27') + 0.9, { d: 0.35 });
  P[3].push(link(1684, 464, 1644, 496, 'navy', T('w29') + 1.3, { d: 0.5 }));   // 计数函数 → UpVal
  pulse(stateTbl, T('w30') + 0.6, 1.06, 0.6);
  pulse(upvalBox, T('w30') + 2.0, 1.08, 0.6);
  fadeIn(hands, T('w31') + 0.3, { d: 0.35 });
  pulse(hands, T('w31') + 1.6, 1.06, 0.6);
  const G1 = { e: instrBox, p: [{ el: instrTx, base: INK }] };
  const G2 = { e: frameMain, p: [{ el: frameMain.querySelector('span'), base: NAVY }] };
  const G3 = { e: frameMc, p: [{ el: frameMc.querySelector('span'), base: NAVY }] };
  const G4 = { e: regCell, p: [{ el: regCell.querySelector('span'), base: NAVY }] };
  const G5 = { e: stateTbl, p: [{ el: stateTbl.firstChild, base: NAVY }, { el: stateVal, base: NAVY }] };
  const G6 = { e: upvalBox, p: [{ el: upvalBox.querySelector('span'), base: INK }] };
  const G7 = { e: hands, p: [{ el: handsTx, base: NAVY }] };
  // 指令行、调用帧、寄存器、那张 state 表、上值：谁正在被讲，谁就实心（21 项与 21 个时刻严格对齐）
  seq([G1, G2, G1, G3, G1, G4, G3, G4, G3, G5, G1, G5, G1, G6, G5, G6, G1, G5, G6, G5, G7],
    [T('w21') + 0.9, T('w21') + 2.6, T('w22') + 0.3, T('w22') + 2.0, T('w22') + 3.4, T('w23') + 0.9, T('w24') + 0.1,
     T('w24') + 1.8, T('w24') + 3.5, T('w25') + 1.4, T('w25') + 2.6, T('w25') + 3.7, T('w27') + 0.6, T('w28') + 0.4,
     T('w28') + 2.4, T('w29') + 1.0, T('w29') + 2.4, T('w30') + 0.8, T('w30') + 2.5, T('w31') + 0.3, T('w31') + 2.0],
    T('w32') - 0.8);
  fadePhase(3, T('w32') - 0.5);

  /* ⑤ 元表与 __index（w32–w37） */
  const H1 = card(world, 1404, 230, 264, 120, '元表');
  const mtIdx = mono(H1, 24, 56, '__index', { size: 30, color: NAVY });
  const mtFn = obj(world, 1684, 234, 112, '函数', { size: 28 });
  const labelCell = mk(world, 1200, 230, 168, 90, 'label', { border: RULE, color: INK });
  const mtState = mk(world, 1200, 345, 168, 90, 'state', {});
  const resCell = mk(world, 1404, 405, 250, 90, 'counter', {});
  // 同上：缩成小角标，挪到空档里，「label」与角标之间留出净空
  const missX = path(ov, 'M1167,262 L1191,286 M1191,262 L1167,286', 'dim', { w: 3.5, arrow: false });
  P[4].push(H1, mtIdx, mtFn, labelCell.e, mtState.e, resCell.e, missX);
  fadeIn(H1, T('w32') + 0.3, { d: 0.4 });
  P[4].push(link(1368, 376, 1404, 326, 'navy', T('w32') + 0.8, { d: 0.5 }));
  fadeIn(mtState.e, T('w32') + 1.2, { d: 0.4 });
  fadeIn(mtIdx, T('w33') + 0.3, { d: 0.35 });
  fadeIn(mtFn, T('w33') + 0.9, { d: 0.35 });
  fadeIn(labelCell.e, T('w34') + 0.4, { d: 0.35 });
  pulse(mtState.e, T('w34') + 1.6, 1.08, 0.6);
  fromTo(missX, T('w35') + 0.3, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, immediateRender: true });
  to(labelCell.e, T('w35') + 0.7, { borderColor: RULE, duration: 0.3 });
  pulse(labelCell.e, T('w35') + 2.0, 1.12, 0.5);
  P[4].push(link(1368, 275, 1404, 275, 'red', T('w36') + 0.4, { d: 0.5 }));
  pulse(mtFn, T('w36') + 1.4, 1.15, 0.6);
  pulse(mtIdx, T('w36') + 2.6, 1.12, 0.6);
  fadeIn(resCell.e, T('w37') + 0.3, { d: 0.35 });
  P[4].push(link(1510, 355, 1524, 405, 'navy', T('w37') + 0.7, { d: 0.45 }));
  const K1 = { e: H1, p: [{ el: H1.firstChild, base: NAVY }, { el: mtIdx, base: NAVY }] };
  const K2 = { e: mtState.e, p: [{ el: mtState.e.querySelector('span'), base: NAVY }] };
  const K3 = { e: labelCell.e, p: [{ el: labelCell.e.querySelector('span'), base: INK }] };
  const K4 = { e: resCell.e, p: [{ el: resCell.e.querySelector('span'), base: NAVY }] };
  seq([K1, K2, K1, K3, K1, K1, K4],
    [T('w32') + 0.6, T('w32') + 1.6, T('w33') + 0.5, T('w34') + 0.6, T('w35') + 0.6, T('w36') + 0.7, T('w37') + 0.5],
    T('w38') - 0.7);
  fadePhase(4, T('w38') - 0.5);

  /* ⑥ 内层函数的指令与算术（w38–w44） */
  const inner = DATA.counter.listing.find((f) => f.where === '02_counter.lua:4,7');
  // 右边收在 1800：29px 等宽字留足 18px 左侧深蓝轨与 10px 右内距
  const lst = code(world, {
    x: 1178, y: 185, w: 602, kind: 'c', size: 27, ln: false,
    lines: inner.code.map((c) => [null, c.pc + '  ' + c.op + '  ' + c.args + (c.cmt ? '  ' + c.cmt : '')]),
  });
  lst.el.style.background = 'transparent'; lst.el.style.borderLeft = 'none'; lst.el.style.borderTop = 'none'; lst.el.style.borderBottom = 'none'; lst.el.style.padding = '6px 0'; lst.el.style.lineHeight = '1.25';
  lst.rows.forEach((r) => { r.style.padding = '0 10px 0 18px'; r.style.opacity = String(DIMT); });
  const lstBars = lst.rows.map((r) => {
    const b = h('i', 'bar', lst.el);
    b.style.left = '0px'; b.style.right = '0px';
    b.style.top = r.offsetTop + 'px'; b.style.height = r.offsetHeight + 'px';
    lst.el.insertBefore(b, lst.el.firstChild);
    pgOf(b);
    return b;
  });
  P[5].push(lst.el);
  fadeIn(lst.el, T('w38') + 0.2, { d: 0.4 });
  const valCells = [40, 42, 45].map((v, i) => mk(world, 1200 + i * 142, 454, 132, 88, String(v), {}));
  P[5].push(...valCells.map((c) => c.e));
  fadeIn(valCells[0].e, T('w39') + 0.4, { d: 0.35 });
  fadeIn(valCells[1].e, T('w40') + 0.6, { d: 0.35 });
  fadeIn(valCells[2].e, T('w42') + 0.2, { d: 0.35 });
  const skipArc = path(ov, 'M1784,264 Q1798,294 1784,322', 'red', { w: 3 });   /* 紧贴清单右侧净空，绝不压过 "value" */
  P[5].push(skipArc);
  fromTo(skipArc, T('w40', 'M M bin') - 0.15, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, immediateRender: true });
  const printBox = mk(world, 1656, 454, 144, 88, 'print', { border: INK, color: INK, size: 28 });
  P[5].push(printBox.e);
  fadeIn(printBox.e, T('w43') + 0.3, { d: 0.4 });
  P[5].push(link(1616, 498, 1656, 498, 'ink', T('w43') + 0.8, { d: 0.45 }));
  // 指令一条一条取：lua.org 淡紫带 + 10px 深蓝轨跟着指令往下走
  const ROWT = [T('w39', 'get tab up'), T('w40', 'add'), T('w40', 'M M bin'), T('w41', 'set tab up'), T('w41') + 0.9, T('w41', 'return'), T('w42', 'next value')];
  F((t) => {
    for (let i = 0; i < lst.rows.length; i++) {
      let v = 0, a = 0, b = Infinity;
      for (let k = 0; k < ROWT.length; k++) {
        const x = ROWT[k], y = k + 1 < ROWT.length ? ROWT[k + 1] : Infinity;
        if (i === k && t >= x && t < y) { v = 1; a = x; b = y; }
      }
      lst.rows[i].style.opacity = (DIMT + (1 - DIMT) * v).toFixed(3);
      lstBars[i].style.opacity = v ? '1' : '0';
      if (v) pgLine(lstBars[i], t, a, b); else pgOff(lstBars[i]);
      const on = !!v;
      if (on !== lst.rows[i]._hlon) { lst.rows[i]._hlon = on; lst.rows[i].classList.toggle('hlon', on); }
    }
  });
  const V0 = { e: valCells[0].e, p: [{ el: valCells[0].e.querySelector('span'), base: NAVY }] };
  const V1 = { e: valCells[1].e, p: [{ el: valCells[1].e.querySelector('span'), base: NAVY }] };
  const V2 = { e: valCells[2].e, p: [{ el: valCells[2].e.querySelector('span'), base: NAVY }] };
  const PR = { e: printBox.e, p: [{ el: printBox.e.querySelector('span'), base: INK }] };
  // 值格：一个值被读到时亮起，被写回时再亮一次；打印前三个值依次亮一遍
  solid(V0.e, V0.p, [[T('w39') + 0.7, T('w39') + 1.4], [T('w39', '40'), T('w40') - 0.1]]);  /* 第二段原来只有 0.32 秒：亮不满 0.45 秒的窗，条只亮两三帧，看着像闪 */
  solid(V1.e, V1.p, [[T('w40') + 0.8, T('w40', 'M M bin') - 0.3], [T('w40', '42'), T('w40', '42') + 0.6], [T('w41', '42') - 0.4, T('w42') - 0.4]]);
  solid(V2.e, V2.p, [[T('w42') + 0.4, T('w43') - 0.3]]);
  solid(PR.e, PR.p, [[T('w43') + 0.5, T('w43') + 1.2]]);
  solid(V0.e, V0.p, [[T('w43') + 1.5, T('w43') + 2.0]]);
  solid(V1.e, V1.p, [[T('w43') + 2.2, T('w43') + 2.7]]);
  solid(V2.e, V2.p, [[T('w43') + 2.9, T('w44') - 0.3]]);
  solid(V0.e, V0.p, [[T('w44') + 0.3, T('w44') + 0.9]]);   /* 原来只有 0.35 秒：补到 0.6 秒 */
  solid(V1.e, V1.p, [[T('w44') + 1.0, T('w44') + 1.6]]);   /* 同上 */
  solid(V2.e, V2.p, [[T('w44') + 1.7, T('w44') + 2.9]]);
  fadePhase(5, T('w45') - 0.4);

  /* ⑦ 协程（w45–w55） */
  const resumeBox = mk(world, 1360, 185, 185, 76, 'resume', { border: INK, color: INK });
  const jumpMark = box(world, 1200, 200, 128, 46, 'setjmp', { border: RED, color: INK, size: 28 });
  const coMain = card(world, 1200, 300, 284, 128, '主线程');
  const coThread = card(world, 1510, 300, 290, 128, '协程');
  const mainSlots = ['fn', 'st', 'co'].map((nm, i) => {
    const e = put(coMain, 14 + i * 86, 62, 78, 46, nm);
    e.style.fontSize = '28px';
    return e;
  });
  const coSlots = [0].map(() => {
    const e = put(coThread, 24, 60, 146, 52, '—');
    e.style.fontSize = '30px';
    return e;
  });
  keyed(coSlots[0].querySelector('span'))
    .at(T('w48') + 0.4, { html: '45' })
    .at(T('w53') + 0.4, { html: '46' })
    .at(T('w54') + 0.4, { html: '—' });
  const globCard = card(world, 1200, 468, 284, 62, '全局表');
  const gcCard = card(world, 1510, 468, 290, 62, '回收器', { border: INK, color: INK });
  P[6].push(resumeBox.e, jumpMark, coMain, coThread, ...mainSlots, ...coSlots, globCard, gcCard);
  fadeIn(resumeBox.e, T('w47') + 0.3, { d: 0.4 });
  fadeIn(coMain, T('w45') + 0.2, { d: 0.4 });
  fadeIn(coThread, T('w45') + 0.6, { d: 0.4 });
  sfx('pop', T('w45') + 0.2, { g: 0.5 });            // 多出一条执行流（协程）
  mainSlots.forEach((c, i) => fadeIn(c, T('w45') + 1.0 + i * 0.15, { d: 0.3 }));
  coSlots.forEach((c, i) => fadeIn(c, T('w45') + 1.5 + i * 0.15, { d: 0.3 }));
  pulse(coMain, T('w45') + 2.2, 1.05, 0.6);
  pulse(coThread, T('w45') + 3.4, 1.05, 0.6);
  fadeIn(globCard, T('w46') + 0.2, { d: 0.4 });
  fadeIn(gcCard, T('w46') + 0.6, { d: 0.4 });
  P[6].push(link(1342, 428, 1342, 468, 'navy', T('w46') + 1.0, { d: 0.45 }));
  P[6].push(link(1655, 428, 1655, 468, 'navy', T('w46') + 1.3, { d: 0.45 }));
  const resArrow1 = link(1470, 261, 1590, 300, 'red', T('w47') + 0.8, { d: 0.5 });
  P[6].push(resArrow1);
  sfx('tick', T('w47') + 0.8, { g: 0.28, p: 0.35 });
  fadeIn(jumpMark, T('w47') + 1.4, { d: 0.3 });
  pulse(resumeBox.e, T('w47') + 1.8, 1.1, 0.6);
  pulse(coThread, T('w47') + 3.2, 1.06, 0.6);
  const suspLab = mono(world, 1606, 204, 'suspended', { size: 28, color: INK });
  P[6].push(suspLab);
  pulse(coSlots[0], T('w48') + 1.6, 1.12, 0.6);
  pulse(coThread, T('w48') + 2.8, 1.06, 0.6);
  to(resArrow1, T('w49') + 0.1, { autoAlpha: 0, duration: 0.25 });
  const yieldArrow = link(1555, 300, 1440, 261, 'red', T('w49') + 0.3, { d: 0.5, bend: -22 });
  P[6].push(yieldArrow);
  sfx('blip', T('w49') + 0.3, { g: 0.25, p: 0.2 });
  pulse(resumeBox.e, T('w49') + 2.0, 1.1, 0.6);
  const cFrames = ['resume', 'yield'].map((nm, i) => box(world, 1570 + i * 122, 200, 114 - i * 8, 46, nm, { border: RULE, color: DIM, size: 28 }));
  P[6].push(...cFrames);
  cFrames.forEach((c, i) => fadeIn(c, T('w50') + 0.2 + i * 0.18, { d: 0.3 }));
  cFrames.forEach((c, i) => to(c, T('w50') + 2.8 - i * 0.18, { autoAlpha: 0, duration: 0.3 }));
  pulse(coThread, T('w50') + 2.2, 1.06, 0.6);
  fadeIn(suspLab, T('w51') + 0.5, { d: 0.35 });
  pulse(suspLab, T('w51') + 1.8, 1.1, 0.6);
  pulse(coThread, T('w51') + 3.0, 1.06, 0.6);
  to(yieldArrow, T('w52') + 0.1, { autoAlpha: 0, duration: 0.25 });
  to(suspLab, T('w52'), { autoAlpha: 0, duration: 0.3 });
  P[6].push(link(1470, 261, 1590, 300, 'red', T('w52') + 0.3, { d: 0.5 }));
  pulse(resumeBox.e, T('w52') + 1.6, 1.1, 0.6);
  pulse(coSlots[0], T('w53') + 1.6, 1.12, 0.6);
  pulse(coThread, T('w53') + 2.8, 1.06, 0.6);
  const deadLab = mono(world, 1606, 204, 'dead', { size: 28, color: INK });
  P[6].push(deadLab);
  // 第二次恢复后已不再挂起，返回后才显示 dead（T06–T07、P53）。
  fadeIn(deadLab, T('w54') + 0.7, { d: 0.3 });
  pulse(deadLab, T('w55') + 1.2, 1.1, 0.6);
  pulse(coThread, T('w55') + 2.6, 1.06, 0.6);
  const C1 = { e: resumeBox.e, p: [{ el: resumeBox.e.querySelector('span'), base: INK }] };
  const C2 = { e: coMain, p: [{ el: coMain.firstChild, base: NAVY }] };
  const C3 = { e: coThread, p: [{ el: coThread.firstChild, base: NAVY }] };
  const C4 = { e: globCard, p: [{ el: globCard.firstChild, base: NAVY }] };
  const C5 = { e: gcCard, p: [{ el: gcCard.firstChild, base: INK }] };
  const C6 = { e: coSlots[0], p: [{ el: coSlots[0].querySelector('span'), base: NAVY }] };
  // 主线程那张卡、协程那张卡、resume、协程栈顶值槽：谁正在被讲，谁就实心
  seq([C2, C3, C4, C5, C1, C3, C1, C3, C6, C1, C3, C1, C3, C1, C3, C1, C3, C1, C6, C3, C1, C2, C3, C2, C3, C1],
    [T('w45') + 0.6, T('w45') + 2.6, T('w46') + 0.9, T('w46') + 1.6, T('w47') + 0.9, T('w48') + 0.1,
     T('w48') + 1.2, T('w48') + 1.8, T('w48') + 3.0, T('w49') + 0.3, T('w49') + 1.4, T('w49') + 2.6,
     T('w50') + 0.4, T('w50') + 1.6, T('w50') + 3.2, T('w51') + 1.0, T('w51') + 2.4, T('w52') + 0.8,
     T('w53') + 0.5, T('w53') + 1.6, T('w54') + 0.5, T('w54') + 1.6, T('w55') + 0.3, T('w55') + 1.4,
     T('w55') + 2.4, T('w55') + 3.4],
    T('w56') - 0.5);
  fadePhase(6, T('w56') - 0.4);

  /* ⑧ 保护调用与错误（w56–w59） */
  const pcallBox = mk(world, 1360, 196, 240, 78, 'pcall', { border: INK, color: INK });
  const pcallMark = box(world, 1200, 212, 128, 46, 'setjmp', { border: RED, color: INK, size: 28 });
  const errCell = mk(world, 1330, 386, 300, 82, 'counter-error', {});
  const cFrames2 = ['pcall', 'error'].map((nm, i) => box(world, 1350 + i * 124, 300, 108, 48, nm, { border: RULE, color: DIM, size: 28 }));
  P[7].push(pcallBox.e, pcallMark, errCell.e, ...cFrames2);
  fadeIn(pcallBox.e, T('w56') + 0.3, { d: 0.4 });
  fadeIn(pcallMark, T('w56') + 0.9, { d: 0.3 });
  cFrames2.forEach((c, i) => fadeIn(c, T('w56') + 1.2 + i * 0.15, { d: 0.3 }));
  fadeIn(errCell.e, T('w57') + 0.3, { d: 0.35 });
  // 跳转路径绕开中间的两个 C 帧，落到 pcall 留下的 setjmp 位置。
  const jumpBack = path(ov, 'M1330,427 H1264 V258', 'red', { w: 3 });
  wireIn(jumpBack, T('w57') + 0.8, 0.6);
  P[7].push(jumpBack);
  cFrames2.forEach((c, i) => to(c, T('w58') + 0.2 + i * 0.15, { autoAlpha: 0, duration: 0.3 }));
  P[7].push(link(1328, 235, 1360, 235, 'red', T('w58') + 0.7, { d: 0.45 }));
  pulse(pcallBox.e, T('w58') + 1.8, 1.1, 0.6);
  pulse(pcallBox.e, T('w59') + 1.4, 1.1, 0.6);
  const D1 = { e: pcallBox.e, p: [{ el: pcallBox.e.querySelector('span'), base: INK }] };
  const D2 = { e: errCell.e, p: [{ el: errCell.e.querySelector('span'), base: NAVY }] };
  seq([D1, D2, D1, D2],
    [T('w56') + 0.6, T('w57') + 0.6, T('w58') + 0.6, T('w59') + 0.6],
    T('w60') - 0.5);
  fadePhase(7, T('w60') - 0.4);

  /* ⑨ 回收器的链表与 lua_close（w60–w63） */
  const chainLine = path(ov, 'M1240,290 L1770,290', 'ink', { w: 3, arrow: false });
  P[8].push(chainLine);
  fromTo(chainLine, T('w60') + 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, immediateRender: true });
  // 最后一格左移 5px：放大 1.12 倍时右缘到 1803，越界 3px；左移后放大时右缘 1798
  const chainObjs = [['表', 1225], ['闭包', 1370], ['字符串', 1515], ['协程', 1655]].map(([n, x]) => obj(world, x, 225, 135, n, { size: 28 }));
  P[8].push(...chainObjs);
  chainObjs.forEach((o, i) => fadeIn(o, T('w60') + 0.6 + i * 0.5, { d: 0.35 }));
  pulse(chainObjs[3], T('w61') + 0.8, 1.12, 0.6);
  const closeLab = mono(world, 1380, 400, 'lua_close', { size: 30, color: INK });
  const closeNote = lab(world, 1560, 402, '关掉状态', { size: 28 });
  P[8].push(closeLab, closeNote);
  fadeIn(closeLab, T('w62') + 0.3, { d: 0.35 });
  fadeIn(closeNote, T('w62') + 0.6, { d: 0.35 });
  chainObjs.forEach((o, i) => to(o, T('w62') + 1.1 + i * 0.55, { autoAlpha: 0, duration: 0.35 }));
  to(chainLine, T('w62') + 1.1, { autoAlpha: 0, duration: 0.5 });
  to(closeLab, T('w63') - 0.6, { autoAlpha: 0, duration: 0.4 });
  to(closeNote, T('w63') - 0.6, { autoAlpha: 0, duration: 0.4 });

  /* ── ③ 收尾：一排从左到右的路径标签（w63）── */
  const PATH = [['lua.c'], ['lzio.c', 'llex.c'], ['lparser.c', 'lcode.c'], ['lvm.c'], ['ltable.c'], ['ltm.c'], ['lcorolib.c', 'ldo.c'], ['lgc.c', 'lstate.c']];
  const pathTags = [];
  let px0 = 120;          // 收进安全区左界：整排标签从 x=120 起，最右一个到 1477
  PATH.forEach((grp) => {
    const wmax = Math.max(...grp.map((s) => s.length)) * 16.8 + 30;
    const e = h('div', 'abs', world); px(e, px0, 866, wmax, 78);
    css(e, { border: '2px solid ' + RULE, background: PAGE, opacity: '0', display: 'grid', placeItems: 'center' });
    const sp = h('span', 'v', e, grp.map(esc).join('<br>'));
    sp.style.cssText = 'position:relative;display:block;text-align:center;font:500 28px/1.2 ' + MONO + ';color:' + DIM;
    pathTags.push({ e, sp, x: px0, w: wmax });
    px0 += wmax + 30;
  });
  const pathArrows = [];
  for (let i = 0; i < pathTags.length - 1; i++) {
    const a = pathTags[i], b = pathTags[i + 1];
    pathArrows.push(path(ov, 'M' + (a.x + a.w + 6) + ',905 L' + (b.x - 6) + ',905', 'ink', { w: 2.5 }));
  }
  // 一组一组点亮：灰框灰字 → 深框深字压在淡紫底上（同左栏高亮用的同一个紫）
  pathTags.forEach((p, i) => {
    const t = T('w63') + 0.25 + i * 0.42;
    to(p.e, t, { opacity: 1, duration: 0.25 });
    to(p.e, t + 0.25, { backgroundColor: HL, borderColor: NAVY, duration: 0.25 });
    fromTo(p.sp, t + 0.25, { color: DIM }, { color: NAVY, duration: 0.25 });   /* 起点写死成 DIM：to() 会在初始化时读上一帧的内联色，读到的是 dimPass 给灰字的补偿色，倒放回到起点时颜色就与正放不同 */
    sfx('tick', t, { g: 0.3 });
  });
  pathArrows.forEach((a, i) => fromTo(a, T('w63') + 0.5 + i * 0.42, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, immediateRender: true }));

  /* ── 术语注解（第一次出现的地方）── */
  const glossAt = (id, term, text) => {
    // 注解放在右栏底下的空带（终端之下）：右栏中段被机制图与终端占满，
    // 固定在 y=508 会同时贴住「$」「value」「26」「全局表」等字与框
    const g = gloss(world, { x: 1200, y: 840, w: 600, term, text });
    fadeIn(g, T(id) + 0.1, { d: 0.35 });
    to(g, Tend(id) - 0.15, { autoAlpha: 0, duration: 0.45, ease: 'power1.in' });
    return g;
  };
  glossAt('w5', '分代回收', '平时侧重回收新对象');
  glossAt('w12', '字符串表', '复用短串的表');
  glossAt('w15', '原型', '函数的编译结果');
  glossAt('w24', '调用帧', '一次函数调用的栈上记录');
  glossAt('w47', '跳转点', 'longjmp 跳回的 C 栈位置');

  /* ── 当前源文件（左上角）── */
  const HUD = [
    [T('w4'), 'lua.c'], [T('w8', 'L zio'), 'lzio.c'], [T('w8', 'L lex'), 'llex.c'],
    [T('w13', 'L parser'), 'lparser.c'], [T('w13', 'L code'), 'lcode.c'], [T('w19'), 'lapi.c'],
    [T('w22', 'lua V execute'), 'lvm.c'], [T('w25'), 'ltable.c'], [T('w27'), 'lfunc.c'],
    [T('w32'), 'ltable.c'], [T('w36'), 'ltm.c'], [T('w38'), 'lvm.c'], [T('w43'), 'lbaselib.c'],
    [T('w45', 'coroutine 点 create'), 'lcorolib.c'], [T('w45', 'lua state'), 'lstate.c'],
    [T('w56', 'P call'), 'lbaselib.c'], [T('w58'), 'ldo.c'], [T('w61'), 'lgc.c'], [T('w62'), 'lstate.c'],
  ];
  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));

  world.appendChild(ov);
});
