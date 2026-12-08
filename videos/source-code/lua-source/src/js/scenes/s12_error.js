// error：第 12 章「错误」。error 抛出的可以是任何值（这里是一张表）→ pcall 以保护模式接住同一张表 →
//   <close> 变量在 pcall 返回之前先被关闭 → 出错时控制直接回到 pcall，中间隔着 C 函数 →
//   ldo.c 用 setjmp / longjmp：pcall 在 C 栈上放一个跳转点，error 走 luaD_throw 跳回它 →
//   luaD_pcall 复原 ci、关闭上值与待关闭变量、把错误对象放回栈上原来的位置。
// 主画面：左边一根调用栈（Lua 帧 navy、C 帧 ink），红线走栈右侧的走廊表示控制往哪走；右边是此刻的源码与终端。
// 事实：FACTS F25、F36、F37、F48、P27、P35、Q09、H05；DATA.chapters.error 的程序与真实回显；
//       ldo.c / lbaselib.c / lfunc.c 的原文摘录。时刻全部由 T() / c0 推出。
scene('error', ({ root, s, c0 }) => {
  const { world, cam } = stage(root);
  const ov = overlay(world);
  const V = DATA.chapters.error, SRC = V.src, OUT = V.runs[0].out;
  const PAGE = '#FFFFFF', MONO = '"Mono", "Sans SC"', SANS = '"Inter", "Sans SC"', KEY = '#5A5A5A';
  const HUD = [[c0, 'c13_error.lua']];

  /* 透明度只由 t 算出来。
     GSAP 的 to() 补间起点会漂（跳播时同一个时刻正放倒放结果不同），而且同一个元素上叠了几条补间时，
     后渲染的那条会把前一条的结果盖掉：代码块淡出之后又「淡回来」半截，看着像闪。
     这里给每个元素排一条按时间的关键帧链，链上每一步的起点就是上一步的终点，
     退场、压暗、恢复都记进链里，画面只由 t 决定。 */
  const OPQ = new Map();
  const opq = (el, k) => { const w = OPQ.get(el) || []; w.push(k); w.sort((a, b) => a.t - b.t); OPQ.set(el, w); return el; };
  /* 入场也交给这条链。入场原来靠 GSAP 的 autoAlpha：补间播完之后不会再渲染，帧函数在更晚的时刻写下的
     退场值（opacity:0; visibility:hidden）就留在元素上没人撤销 —— 倒着 seek 回来时这些元素会永久消失
     （闸门的倒放检查、并行渲染的分片都会碰到）。所以登记每个元素的入场，帧函数每一帧都写：
     第一个关键帧之前按入场曲线算；生来可见的元素（代码行、终端框）撤掉帧函数自己写过的内联值，
     回到「没有内联不透明度」，与正放时一致。 */
  const ENT = new Map(), MINE = new WeakSet();
  const ent = (el, t, d, a = 1, k = 'out3') => { if (!ENT.has(el)) ENT.set(el, { t, d, a, k }); return el; };
  const entVal = (e0, t) => {
    if (e0.k === 'const') return e0.a;                                                                            /* 生来可见 */
    if (t < e0.t) return 0;
    const u = clamp((t - e0.t) / e0.d);
    if (e0.k === 'lin') return e0.a * u;                                                                          /* appear()：0.01 秒 */
    if (e0.k === 'io2') return e0.a * (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);                    /* arrowIn()：power2.inOut */
    if (e0.k === 'back') return Math.min(1, e0.a * (1 + 3.2 * Math.pow(u - 1, 3) + 2.2 * Math.pow(u - 1, 2)));    /* slam()：back.out(2.2) */
    return e0.a * (1 - Math.pow(1 - u, 3));                                                                       /* show()：power3.out */
  };
  F((t) => {
    for (const [el, ks] of OPQ) {
      let cur = null, prev = 1;
      for (const k of ks) {
        if (t < k.t) break;
        const u = clamp((t - k.t) / k.d);
        const a0 = k.a0 == null ? prev : k.a0;          /* 不写 a0 就接着上一步的终点 */
        cur = a0 + (k.a1 - a0) * (1 - (1 - u) * (1 - u));
        prev = k.a1;
      }
      if (cur == null) {
        const e0 = ENT.get(el);
        if (e0) cur = entVal(e0, t);
        else {
          if (MINE.has(el)) { el.style.removeProperty('opacity'); el.style.removeProperty('visibility'); MINE.delete(el); }
          continue;
        }
      }
      el.style.opacity = cur.toFixed(3); el.style.visibility = cur > 0.002 ? 'visible' : 'hidden'; MINE.add(el);
    }
  });
  /* 本场景里的这三个入场动作是本地版本：除了登记 GSAP 补间，还把入场曲线登记给上面的帧函数。 */
  const fadeIn = (e, t, o = {}) => { const d = o.d || 0.5, a = o.a != null ? o.a : 1; ent(e, t, d, a, 'out3'); return show(e, t, { y: 0, d, a }); };
  const wireIn = (p, t, d = 0.7) => {
    if (p.getAttribute('marker-end')) { if (p.getAttribute('stroke-dasharray')) ent(p, t, d * 0.6, 1, 'out3'); else ent(p, t, d, 1, 'io2'); arrowIn(p, t, d); }
    else { ent(p, -Infinity, 1, 1, 'const'); draw(p, t, d); }
    return p;
  };
  const pop = (e, t, o = {}) => { ent(e, t, o.d || 0.4, 1, 'back'); slam(e, t, { from: o.from || 1.25, d: o.d || 0.4 }); sfx(o.sfx || 'pop', t + 0.05, { g: o.g != null ? o.g : 0.7 }); return e; };
  const again = (e, t, d = 0.35) => { opq(e, { t, a0: 0, a1: 1, d }); return e; };
  const fade = (e, t, d = 0.3) => { opq(e, { t, a1: 0, d }); return e; };
  const dimTo = (e, t, a = DIMT, d = 0.4) => { opq(e, { t, a1: a, d }); return e; };
  const pulse = (e, t, k = 1.18, d = 0.5) => { to(e, t, { scale: k, duration: d * 0.4, ease: 'power2.out' }); to(e, t + d * 0.4, { scale: 1, duration: d * 0.6, ease: 'power2.inOut' }); };
  const mono = (parent, x, y, text, o = {}) => { const e = txt(parent, x, y, esc(text), ''); e.style.font = (o.w || 400) + ' ' + (o.size || 30) + 'px/1.3 ' + MONO; e.style.color = o.color || NAVY; return e; };
  const sans = (parent, x, y, text, o = {}) => { const e = txt(parent, x, y, esc(text), ''); e.style.font = (o.w || 400) + ' ' + (o.size || 28) + 'px/1.3 ' + SANS; e.style.color = o.color || INK; return e; };
  const tabs = (str) => { let out = ''; for (const p of str.split('\t')) { out += p; out += ' '.repeat((8 - out.length % 8) % 8); } return out.trimEnd(); };
  const pillAt = (x, y, text, w, hh = 56) => {
    const e = h('div', 'abs', world); px(e, x, y, w, hh);
    css(e, { border: '2px solid ' + NAVY, background: PAGE, color: NAVY, font: '500 28px/' + (hh - 4) + 'px ' + MONO, textAlign: 'center', boxSizing: 'border-box' });
    e.textContent = text;
    return e;
  };
  /* 代码块：行号列按位数收窄；行号与注释压在高亮条上也要够深 */
  const cb = (x, y, w, kind, lines, o = {}) => {
    const c = code(world, { x, y, w, kind, lines, ln: o.ln });
    if (o.tab) c.el.style.tabSize = String(o.tab); c.rows.forEach((r) => { r.style.paddingLeft = '14px'; });
    if (o.ln !== false) {
      const n = String(Math.max.apply(null, lines.map((l) => l[0] || 0))).length;
      const em = n >= 4 ? 2.5 : n === 3 ? 2.1 : n === 2 ? 1.3 : 0.6;
      c.rows.forEach((r) => { const ln = r.firstChild; ln.style.width = em + 'em'; ln.style.marginRight = '0.3em'; ln.style.color = KEY; });
    }
    c.el.querySelectorAll('.cm').forEach((e) => { e.style.color = KEY; });
    return c;
  };
  /* 高亮条只由 t 算出：同一根条可以被多次点亮，任意 seek 的结果都一样（不用 to()，它的起点取「上一次渲染时的样子」）。
     条整块出现、整块消失，与文字反白（bandOn）同帧：条淡入淡出的半路是「白字压半透明深蓝」或「深色字压正在亮的深蓝」，
     两种都读不出。host 是压在这根条上的那个元素：它自己还没显实（累计不透明度不到 BARGATE）时先不亮条。 */
  const BARS = new Map();
  const barWin = (el, t0, t1 = Infinity, host = null) => {
    if (!BARS.has(el)) { BARS.set(el, []); el._pgr = !(host && host.classList.contains('disc')); if (el._pgr) pgOf(el); }
    BARS.get(el).push([t0, t1, host]);
    return el;
  };
  F((t) => {
    for (const [el, wins] of BARS) {
      let on = false, a = 0, c = Infinity;
      for (const [x, b, host] of wins) if (t >= x && t < b) { on = !host || effOp(host) >= BARGATE; a = x; c = b; break; }
      const ov = on ? '1' : '0';
      if (el.style.opacity !== ov) el.style.opacity = ov;
      if (on && el._pgr) pgLine(el, t, a, c); else pgOff(el);
    }
  });
  /* 高亮条与行并列（不插进行内）：一行仍算一段文字 */
  const hlC = (row, t0, t1 = Infinity, o = {}) => {
    if (!row._sb) { const b = h('i', 'bar', row.parentNode); row.parentNode.insertBefore(b, row.parentNode.firstChild); /* 垫条排在所有行之前，行（定位元素）才画在条上面 */ b.style.top = row.offsetTop + 'px'; b.style.bottom = 'auto'; b.style.height = row.offsetHeight + 'px'; row._sb = b; }
    barWin(row._sb, t0, t1, row);
    bandOn(row, t0, t1, o.out || 0.4);          /* 条亮着时行号与代码反白，否则深色字压深蓝底读不出 */
  };

  /* ── 主画面：调用栈（帧高 56、步距 62，从 y 190 起）与它右侧的走廊 ── */
  const SX = 120, SW = 380, FH = 56, FS = 62, SY = 190;
  const fy = (i) => SY + i * FS;
  const mkFrame = (name, kind, i) => {
    const f = h('div', 'abs', world); px(f, SX, fy(i), SW, FH);
    const c = kind === 'c' ? INK : NAVY;
    css(f, { border: '2px solid ' + c, background: PAGE, boxSizing: 'border-box' });
    const bar = h('i', 'bar', f); px(bar, 2, 2, SW - 4, FH - 4);
    const r = h('div', 'abs', f); px(r, 2, 2, SW - 4, FH - 4);
    const sp = h('span', '', r, esc(name));
    sp.style.cssText = 'position:relative;display:inline-block;padding-left:10px;font:500 28px/' + (FH - 4) + 'px ' + MONO + ';color:' + c;
    return { el: f, bar, kind };
  };
  const hlF = (fr, t0, t1 = Infinity, o = {}) => {
    barWin(fr.bar, t0, t1, fr.el);
    bandOn(fr.el, t0, t1, o.out || 0.4);        /* 帧名反白 */
  };
  const go = (fr, t, i, d = 0.6) => to(fr.el, t, { top: fy(i) + 'px', duration: d, ease: 'power2.inOut' });
  const F0 = mkFrame('主程序', 'lua', 0), Fpc = mkFrame('pcall', 'c', 1), Fan = mkFrame('匿名函数', 'lua', 2), Fer = mkFrame('error', 'c', 1);
  const Fpr = mkFrame('print', 'c', 1), Ff = mkFrame('f', 'lua', 3), Fg = mkFrame('g', 'lua', 4), Fc = mkFrame('C 函数', 'c', 5), Fh = mkFrame('h', 'lua', 6);
  const Fd1 = mkFrame('luaD_pcall', 'c', 2), Fd2 = mkFrame('luaD_rawrunprotected', 'c', 3), Fd3 = mkFrame('luaV_execute', 'c', 4), Fd4 = mkFrame('luaD_throw', 'c', 11);

  /* 控制流上的小红点：沿一条红线从起点跑到终点 */
  const dot = svg('circle', { cx: 0, cy: 0, r: 9, fill: RED, opacity: 0 }, ov);
  const RUNS = [];
  const run = (p, t0, d = 0.7) => RUNS.push({ p, t0, d });
  F((t) => {
    let on = 0, x = 0, y = 0;
    for (const r of RUNS) { if (t >= r.t0 && t <= r.t0 + r.d) { const pt = r.p.getPointAtLength(r.p.getTotalLength() * ease.io3((t - r.t0) / r.d)); x = pt.x; y = pt.y; on = 1; } }
    dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); dot.setAttribute('opacity', on);
  });

  /* ── 第一段（f1–f9）：error 抛出一张表，pcall 接住同一张表 ── */
  const codeA = cb(540, 190, 1180, 'lua', [[2, SRC[1]], [3, SRC[2]], [4, SRC[3]]]);
  fadeIn(codeA.el, c0 + 0.05, { d: 0.4 });
  fadeIn(F0.el, c0 + 0.15, { d: 0.4 });
  const D = disc(world, { x: 354, y: 470, d: 150, text: '表' }); D.style.fontSize = '28px';
  const mkRow = (y, name) => { const l = mono(world, 120, y + 13, name, { size: 28, color: KEY }); const c = cell(world, { x: 230, y, w: 100, h: 60, text: '' }); c.style.borderColor = NAVY; c.style.fontSize = '28px'; return { l, c }; };
  const rM = mkRow(470, 'marker'), rE = mkRow(580, 'e'), rK = mkRow(690, 'ok');
  rK.c.firstChild.textContent = 'false';
  const PM = wire(ov, [332, 500], [357, 516], { color: 'navy', w: 3 });
  const PE = wire(ov, [332, 610], [362, 583], { color: 'navy', w: 3 });
  const thrA = path(ov, 'M330,310 C330,400 429,380 429,464', 'red', { w: 4 });                 /* 主程序 → error 时抛出的那条 */
  const thrA2 = path(ov, 'M330,434 C330,464 344,466 370,486', 'red', { w: 4 });                /* 插进 pcall 之后，error 换了位置 */
  const catA = path(ov, 'M506,545 L520,545 L520,280 L504,280', 'red', { w: 4 });
  [rM.l, rM.c, D].forEach((e, i) => fadeIn(e, c0 + 0.5 + i * 0.12, { d: 0.35 }));
  wireIn(PM, c0 + 0.9, 0.45);
  const t1 = T('f1'), t1e = T('f1', 'error') - 0.2, t1t = T('f1', '抛出') - 0.2;
  hlC(codeA.rows[1], t1 + 0.1, t1e - 0.1);
  fadeIn(Fer.el, t1e, { d: 0.35 }); sfx('blip', t1e, { g: 0.3 });
  hlF(Fer, t1e, t1t - 0.1);                        /* error 这个 C 帧：主动抛出 */
  hlF(F0, t1t, T('f2') - 0.1);                     /* 抛出的动作从主程序出发 */
  wireIn(thrA, t1t, 0.6); sfx('whoosh', t1t, { g: 0.3 });
  const t2 = T('f2'), t2a = t2 + 0.2, t2b = T('f2', '什么') - 0.2, t2c = T('f2', '都行') + 0.1;
  hlC(codeA.rows[1], T('f2'), t2b);                /* 抛出的不必是字符串 */
  const alt = [cell(world, { x: 354, y: 644, w: 150, h: 64, text: '"oops"', cls: 'solid' }), cell(world, { x: 354, y: 718, w: 150, h: 64, text: '42', cls: 'solid' })];
  alt.forEach((e) => { e.style.fontSize = '30px'; });     /* 「什么值都行」：两个可选值做成实心深蓝，成块才够一次变化 */
  const altL = sans(world, 354, 794, '也可以是', { color: DIM });
  pop(alt[0], t2a, { from: 1.2, g: 0.3 }); pop(alt[1], t2b, { from: 1.2, g: 0.3 }); fadeIn(altL, t2b + 0.3, { d: 0.3 });
  pulse(D, t2c, 1.12, 0.5);
  const t3 = T('f3');
  [alt[0], alt[1], altL].forEach((e) => fade(e, t3 - 0.25, 0.3));
  hlC(codeA.rows[0], t3 - 0.05, T('f4') - 0.35);
  pulse(D, T('f3', '一张') - 0.15, 1.15, 0.5); pulse(rM.c, T('f3', '一张') + 0.25, 1.2, 0.45);
  const t4 = T('f4') - 0.3, t4c = T('f4', '接住') - 0.15, t4e = T('f4', '还是') - 0.25, t4k = T('f4', 'code') - 0.2;
  fade(thrA, t4, 0.25);
  go(Fer, t4, 3, 0.6);
  /* error 帧从 1 号滑去 3 号（0.6 秒）：pcall、匿名函数等它滑过自己的位置再淡入，不与它同位重叠 */
  fadeIn(Fpc.el, t4 + 0.30, { d: 0.35 }); fadeIn(Fan.el, t4 + 0.42, { d: 0.35 });
  wireIn(thrA2, t4 + 0.55, 0.45);
  hlC(codeA.rows[1], T('f4') - 0.05, t4k - 0.1);
  hlC(codeA.rows[2], t4k, T('f5') - 0.2);          /* code 仍是 7：print 那一行 */
  hlF(Fpc, t4c, t4e + 0.25);                       /* pcall 接住：条要亮够 0.45 秒以上，不然只亮一帧 */
  hlF(Fan, t4e + 0.25, t4k - 0.1);                 /* 还是同一张表：接在 pcall 那一段之后 */
  wireIn(catA, t4c, 0.7); sfx('whoosh', t4c, { g: 0.3 });
  [rE.l, rE.c].forEach((e) => fadeIn(e, t4e, { d: 0.3 })); wireIn(PE, t4e + 0.2, 0.45);
  keyed(D.firstChild).at(t4k, { html: 'code = 7', cls: 'v mono' });
  pulse(D, T('f4', '7') - 0.1, 1.12, 0.45);
  const t5 = T('f5'), t5p = T('f5', '保护') - 0.15;
  hlF(Fpc, T('f5') + 0.1, T('f5') + 1.2);       /* pcall：保护模式 */
  hlF(Fan, T('f5') + 1.2, T('f6') - 0.1);          /* 被调用的那个函数 */
  pulse(Fpc.el, t5p, 1.06, 0.5);
  const gl5 = gloss(world, { x: 540, y: 500, w: 1180, term: '保护模式', text: '函数出错时不把错误抛出去，而是把它变成 pcall 的返回值' });
  fadeIn(gl5, t5 + 0.35, { d: 0.35 });
  pulse(Fan.el, T('f5', '函数') - 0.1, 1.06, 0.5);
  const t6e = T('f6', '出错') - 0.15, t6b = T('f6', '控制') - 0.1;
  hlF(Fer, T('f6') + 0.1, t6b);                  /* 被调用的函数一出错 */
  hlF(Fpc, t6b + 0.7, T('f7') - 0.2);              /* 控制立刻回到 pcall */
  pulse(Fer.el, t6e, 1.06, 0.5); sfx('error', t6e, { g: 0.3 });
  run(catA, t6b, 0.7); pulse(Fpc.el, t6b + 0.7, 1.06, 0.5);
  const t7 = T('f7'), t7f = T('f7', 'false') - 0.2, t7e = T('f7', '错误对象') - 0.1;
  hlC(codeA.rows[2], t7 - 0.05, T('f8') - 0.4);
  fadeIn(rK.l, t7f - 0.1, { d: 0.25 }); pop(rK.c, t7f, { from: 1.25, g: 0.4 });
  pulse(rE.c, t7e, 1.2, 0.45);
  hlF(Fpc, t7f, t7e - 0.1);                        /* pcall 返回 false */
  const tmA = term(world, { x: 540, y: 400, w: 900, size: 40 });
  const oA = tmA.out(tabs(OUT[0]), t7e + 0.35); ent(oA, t7e + 0.35, 0.01, 1, 'lin');
  hl(oA, t7e + 0.35, t7e + 1.5);                   /* 真实回显：false true 7 */

  /* try / catch 与 pcall：两件事对一次函数调用 */
  const mkBox = (x, y, w, title, rows, lua) => {
    const f = frame(world, { x, y, w, h: 24 + rows.length * 45, title, cls: lua ? 'navy' : '' });
    const rs = rows.map((text, i) => {
      const bar = h('i', 'bar', f); px(bar, 4, 22 + i * 45, w - 8, 45);
      const r = h('div', 'abs', f); px(r, 4, 22 + i * 45, w - 8, 45);
      const sp = h('span', '', r, esc(text)); sp.style.cssText = 'position:relative;display:inline-block;padding-left:16px;font:400 30px/45px ' + MONO + ';color:' + (lua ? NAVY : INK);
      return { bar, r };
    });
    return { el: f, rs };
  };
  const hlB = (row, t0, t1 = Infinity, o = {}) => {
    barWin(row.bar, t0, t1, row.r);
    bandOn(row.r, t0, t1, o.out || 0.4);        /* 框里的行反白 */
  };
  const t8 = T('f8') - 0.35, t8a = T('f8', 'try') - 0.15, t8b = T('f8', 'catch') - 0.15;
  dimTo(codeA.el, t8, DIMT); fade(gl5, t8, 0.3);
  [rM.l, rM.c, rE.l, rE.c, rK.l, rK.c, D, PM, PE, thrA2, catA].forEach((e) => dimTo(e, t8, DIMT));
  const bxL = mkBox(540, 640, 500, '别的语言', ['try {', '    f()', '} catch (e) { … }'], false);
  const bxR = mkBox(1190, 640, 420, 'Lua', ['pcall( f )', '    f()'], true);
  const arcL = path(ov, 'M890,731 C960,731 960,776 890,776', 'red', { w: 3 });
  const arcR = path(ov, 'M1360,731 C1440,731 1440,686 1410,686', 'red', { w: 3 });
  const brk9 = path(ov, 'M1052,668 L1070,668 L1070,794 L1052,794 M1070,731 L1130,731 L1130,686 L1182,686', 'navy', { w: 3 });
  fadeIn(bxL.el, T('f8') - 0.1, { d: 0.35 });
  hlB(bxL.rs[0], t8a, t8b - 0.1); hlB(bxL.rs[2], t8b, T('f9') - 0.2);
  wireIn(arcL, t8b + 0.4, 0.45);
  fadeIn(bxR.el, T('f9') - 0.2, { d: 0.35 });
  const t9a = T('f9', '一次') - 0.15;
  hlB(bxR.rs[0], t9a, T('f10') - 0.6);
  wireIn(brk9, t9a + 0.45, 0.7); wireIn(arcR, t9a + 0.95, 0.45);

  /* ── 第二段（f10–f13）：<close> 变量在 pcall 返回之前先被关闭 ── */
  const t10 = T('f10') - 0.35;
  [codeA.el, oA, bxL.el, bxR.el, arcL, arcR, brk9, rM.l, rM.c, rE.l, rE.c, rK.l, rK.c, D, PM, PE, thrA2, catA].forEach((e) => fade(e, t10, 0.3));
  const codeC = cb(540, 190, 1260, 'lua', [[6, SRC[5]], [7, SRC[6]], [8, SRC[7]], [9, SRC[8]], [10, SRC[9]], [11, SRC[10]]]);
  fadeIn(codeC.el, t10 + 0.15, { d: 0.4 });
  go(Fpc, t10, 2); go(Fan, t10, 3); go(Fer, t10, 4);                          /* print(pcall(…))：主程序 → print → pcall → 匿名函数 → error */
  fadeIn(Fpr.el, t10 + 0.42, { d: 0.35 });   /* pcall 帧 0.6 秒滑出 1 号位（t10+0.40 才完全离开），print 帧等它走了再淡入 */
  const pillC = pillAt(358, 384, '<close>', 132, 40);
  const v54 = mono(world, 262, 388, '5.4起', { size: 28, color: KEY });
  const DC = disc(world, { x: 354, y: 520, d: 150, text: '__close' });
  const PC = path(ov, 'M492,404 L510,404 L510,500 L470,535', 'navy', { w: 3 });
  const failC = cell(world, { x: 120, y: 540, w: 210, h: 60, text: '"fail"' }); failC.style.borderColor = NAVY;
  const thrC = path(ov, 'M228,496 L228,534', 'red', { w: 4 });
  const callC = path(ov, 'M332,570 L356,570', 'red', { w: 4 });
  const catC = path(ov, 'M429,672 L429,702 L530,702 L530,342 L504,342', 'red', { w: 4 });
  const t10k = T('f10', 'close') - 0.25, t10v = T('f10', '局部变量') + 0.2;
  hlC(codeC.rows[1], t10k, T('f11') - 0.1);
  hlF(Fan, T('f11') + 0.1, T('f11', '5.4') - 0.2); /* 待关闭变量就在这个函数里 */
  hlC(codeC.rows[1], T('f11', '5.4') - 0.2, T('f12') - 0.2);
  pop(pillC, t10k + 0.1, { from: 1.25, g: 0.4 });
  fadeIn(DC, t10v, { d: 0.35 }); wireIn(PC, t10v + 0.1, 0.6);
  const t11 = T('f11');
  const gl11 = gloss(world, { x: 540, y: 514, w: 1180, term: '待关闭变量', text: '用 <close> 标出的局部变量，离开作用域时 __close 被调用' });
  fadeIn(gl11, t11 + 0.25, { d: 0.35 });
  pulse(pillC, T('f11', '待关闭') - 0.1, 1.15, 0.5);
  pop(v54, T('f11', '5.4') - 0.1, { from: 1.2, g: 0.3 });
  const t12e = T('f12', '出错') - 0.2;
  hlC(codeC.rows[4], t12e, T('f13') - 0.2);
  [0, 2, 3, 5].forEach((i) => dimTo(codeC.rows[i], t12e, DIMT));
  pulse(Fer.el, t12e, 1.06, 0.5); sfx('error', t12e, { g: 0.3 });
  pop(failC, t12e + 0.3, { from: 1.25, g: 0.4 }); wireIn(thrC, t12e + 0.6, 0.3);
  const t13c = T('f13', 'close') - 0.25;
  wireIn(callC, t13c, 0.4); pulse(DC, t13c + 0.4, 1.12, 0.5); sfx('blip', t13c, { g: 0.3 });
  pulse(failC, T('f13', '手里') - 0.1, 1.15, 0.45);
  const tmC = term(world, { x: 540, y: 584, w: 900, size: 40 });
  const oC1 = tmC.out(tabs(OUT[1]), T('f13', 'fail') - 0.1); ent(oC1, T('f13', 'fail') - 0.1, 0.01, 1, 'lin');
  hl(oC1, T('f13', 'fail') - 0.1, T('f13', 'fail') + 1.0);    /* 真实回显：closing fail */
  const t13r = Tend('f13') - 0.55;
  wireIn(catC, t13r, 0.6);
  const oC2 = tmC.out(tabs(OUT[2]), t13r + 0.7); ent(oC2, t13r + 0.7, 0.01, 1, 'lin');
  hl(oC2, t13r + 0.7, t13r + 1.6);
  hlF(Fpc, T('f13') + 0.1, T('f13', '手里') - 0.2);           /* close 先被叫到：pcall 返回之前 */

  /* ── 第三段（f14–f19）：控制直接回到 pcall；ldo.c 用的是 setjmp / longjmp ── */
  const t14 = T('f14') - 0.3, t14a = t14 + 0.65;
  [pillC, v54, gl11].forEach((e) => fade(e, t14 - 0.2, 0.25));
  [codeC.el, DC, PC, failC, thrC, callC, catC, Fpr.el, tmC.el].forEach((e) => fade(e, t14, 0.3));   /* 上一段的终端回显随段收走 */
  go(Fpc, t14, 1); go(Fan, t14, 2); go(Fer, t14, 3);   /* 三帧同时长：error 帧原来 0.5 秒比另两帧快，中途会贴上匿名函数帧 */
  cam.to(t14, { x: 400, y: 468, z: 1.4 }, { d: 1.2 });                          /* 推近调用栈：它长深了 */
  /* error 帧从 3 号滑去 7 号：f、g 两帧等它滑过自己的位置再淡入（原来 f 在 error 还没离开时就淡入，两者叠在一起） */
  [Ff, Fg, Fc, Fh].forEach((fr, k) => fadeIn(fr.el, t14a + [0.35, 0.55, 0.65, 0.9][k], { d: 0.3 }));
  go(Fer, t14a, 7, 0.95);
  hlF(Ff, t14a + 1.3, t14a + 2.1); hlF(Fg, t14a + 2.1, T('f15') - 0.2);   /* 好几层调用之下：中间各层依次亮起 */
  const t15a = T('f15', '直接') - 0.2, t15m = T('f15', '中间') - 0.1;
  const LD = path(ov, 'M504,652 L520,652 L520,280 L504,280', 'red', { w: 4 });
  wireIn(LD, t15a, 0.8); run(LD, t15a + 0.05, 0.8); sfx('whoosh', t15a, { g: 0.35 });
  hlF(Fpc, t15a, t15m - 0.1);                      /* 控制得直接回到 pcall */
  hlF(Fer, t15m + 1.1, T('f16') - 0.2);            /* 中间各层都不再往下走 */
  [Fan, Ff, Fg, Fc, Fh].forEach((fr) => dimTo(fr.el, t15m, DIMT));
  run(LD, Tend('f15') - 0.9, 0.7);
  const t16c = T('f16', 'C') - 0.2;
  dimTo(Fc.el, t16c, 1); pulse(Fc.el, t16c + 0.1, 1.06, 0.5); pulse(Fer.el, t16c + 0.35, 1.06, 0.5);
  hlF(Fc, t16c, T('f17') - 0.3);            /* 「这几层里可能有 C 函数」：那一层整块亮起（成块变化，像素闸门才认） */
  const gl16 = gloss(world, { x: 540, y: 420, w: 420, term: '异常', text: '出错时沿调用栈向外传的控制流。C 语言没有它' });
  fadeIn(gl16, T('f16') + 0.3, { d: 0.35 });
  const t17 = T('f17');
  fade(gl16, t17 - 0.45, 0.3); fade(oC1, t17 - 0.45, 0.3); fade(oC2, t17 - 0.45, 0.3);
  cam.to(t17 - 0.45, { x: 960, y: 540, z: 1 }, { d: 1.1 });
  const capM = mono(world, 540, 170, 'ldo.c 103–105', { size: 28, color: KEY });
  const codeM = cb(540, 216, 1240, 'c', [[103, '/* ISO C handling with long jumps */'], [104, '#define LUAI_THROW(L,c)\t\tlongjmp((c)->b, 1)'], [105, '#define LUAI_TRY(L,c,f,ud)\tif (setjmp((c)->b) == 0) ((f)(L, ud))']], { ln: false, tab: 4 });
  fadeIn(capM, t17 + 0.6, { d: 0.3 }); fadeIn(codeM.el, t17 + 0.65, { d: 0.4 });
  HUD.push([t17 - 0.2, 'ldo.c']);
  /* 一条「C 程序的执行」竖线：setjmp 在此刻插一个记号，longjmp 从更深处一步跳回它 */
  const axL = sans(world, 700, 392, 'C 程序的执行', { color: DIM });
  const axis = path(ov, 'M780,440 L780,780', 'rule', { w: 3, arrow: false });
  const pin = svg('path', { d: 'M780,504 L796,520 L780,536 L764,520 Z', fill: INK }, ov);
  const pinL = mono(world, 826, 452, 'setjmp', { size: 28, color: INK });
  const tick1 = path(ov, 'M764,660 L796,660', 'rule', { w: 3, arrow: false });
  const tick2 = path(ov, 'M764,720 L796,720', 'rule', { w: 3, arrow: false });
  const deepL = sans(world, 606, 676, '更深的调用', { color: DIM });
  const arc19 = path(ov, 'M798,720 C960,720 960,520 802,520', 'red', { w: 4 });
  const arcL19 = mono(world, 944, 604, 'longjmp', { size: 28, color: INK });
  const t17k = T('f17', '标准库') - 0.3, t17s = T('f17', 'setjmp') - 0.15, t17l = T('f17', 'longjmp') - 0.15;
  fadeIn(axL, t17k, { d: 0.3 }); draw(axis, t17k + 0.1, 0.6); ent(axis, -Infinity, 1, 1, 'const');
  hlC(codeM.rows[0], t17k, t17s - 0.1);          /* ISO C：用标准库的两个函数 */
  hlC(codeM.rows[2], t17s, t17l - 0.1); hlC(codeM.rows[1], t17l, T('f18') - 0.2);
  const t18p = T('f18', '记下') - 0.2;
  hlC(codeM.rows[2], T('f18', '此刻') - 0.1, T('f19') - 0.2);   /* 说到「此刻所在的位置」再亮 setjmp 那一行：整句中间留一次成块变化 */
  pop(pin, t18p, { from: 1.5, g: 0.4 }); fadeIn(pinL, t18p + 0.15, { d: 0.3 });
  pulse(pin, T('f18', '此刻') - 0.1, 1.4, 0.5); pulse(pinL, T('f18', '位置') - 0.1, 1.15, 0.5);
  const t19d = T('f19', '更深') - 0.2, t19j = T('f19', '一步') - 0.2;
  appear(tick1, t19d); appear(tick2, t19d + 0.2); ent(tick1, t19d, 0.01, 1, 'lin'); ent(tick2, t19d + 0.2, 0.01, 1, 'lin'); fadeIn(deepL, t19d + 0.25, { d: 0.3 });
  hlC(codeM.rows[1], t19j, T('f20') - 0.4);
  wireIn(arc19, t19j + 0.1, 0.7); run(arc19, t19j + 0.15, 0.7); fadeIn(arcL19, t19j + 0.35, { d: 0.3 });

  /* ── 第四段（f20–f26）：pcall 在 C 栈上放一个跳转点；error 走 luaD_throw 跳回它 ── */
  const t20 = T('f20') - 0.35;
  [capM, codeM.el, axL, axis, pin, pinL, tick1, tick2, deepL, arc19, arcL19, LD].forEach((e) => fade(e, t20, 0.3));
  [[Fan, 5], [Ff, 6], [Fg, 7], [Fc, 8], [Fh, 9], [Fer, 10]].forEach(([fr, i]) => go(fr, t20 + 0.1, i, 0.9));
  /* 旧帧各自往下挪三格（0.9 秒）：2 号位要等匿名函数滑出，3 号位还要等它路过，4 号位再等 f 路过；
     原来 t20+0.2 起就淡入，新旧两帧在同一格上重影 */
  [Fd1, Fd2, Fd3].forEach((fr, k) => fadeIn(fr.el, t20 + 0.46 + k * 0.17, { d: 0.35 }));      /* pcall → luaD_pcall → luaD_rawrunprotected → luaV_execute */
  pulse(Fd1.el, T('f20', '走进') - 0.1, 1.05, 0.5);
  const codeE1 = cb(540, 190, 1250, 'c', [
    [162, '  lua_longjmp lj;'],
    [163, '  lj.status = LUA_OK;'],
    [164, '  lj.previous = L->errorJmp;  /* chain new error handler */'],
    [165, '  L->errorJmp = &lj;'],
    [166, '  LUAI_TRY(L, &lj, f, ud);  /* call \'f\' catching errors */'],
    [167, '  L->errorJmp = lj.previous;  /* restore old error handler */']]);
  fadeIn(codeE1.el, T('f20') + 0.5, { d: 0.4 });
  [1, 2, 3, 5].forEach((i) => dimTo(codeE1.rows[i], T('f20') + 0.9, DIMT));
  const t21 = T('f21'), t21a = t21 + 0.15, t21b = T('f21', '跳转点') - 0.2, t21c = T('f21', 'setjmp') - 0.2;
  hlC(codeE1.rows[0], t21a, t21b - 0.1);
  dimTo(codeE1.rows[0], t21b + 0.3, DIMT);
  const tab = h('div', 'abs', world); px(tab, 106, fy(3) + 6, 12, FH - 12); tab.style.background = INK;   /* 跳转点所在的帧：左侧的黑书签 */
  pop(tab, t21b, { from: 1.5, g: 0.4 });
  hlF(Fd2, t21b + 0.1, t21c); hlF(Fd2, t21c, T('f23') - 0.3);   /* 两段首尾相接，中间不留缝 */
  const gl21 = gloss(world, { x: 540, y: 514, w: 1180, term: '跳转点', text: 'setjmp 在 C 栈上记下的位置，longjmp 一步跳回这里' });
  fadeIn(gl21, t21b + 0.5, { d: 0.35 });
  hlC(codeE1.rows[4], t21c, T('f22') - 0.3);
  dimTo(codeE1.rows[4], T('f22') - 0.1, DIMT);
  /* L->errorJmp → lj → 上一个跳转点 */
  const t22 = T('f22'), t22a = T('f22', '挂到') - 0.2, t22b = T('f22', '上一个') - 0.25;
  const DL = disc(world, { x: 640, y: 630, d: 170, cls: 'c', text: 'lua_State' }); DL.firstChild.style.font = '500 28px/1.15 ' + MONO;
  const ljB = h('div', 'abs', world); px(ljB, 930, 680, 170, 70);
  css(ljB, { border: '2px solid ' + INK, background: PAGE, font: '500 30px/66px ' + MONO, color: INK, textAlign: 'center', boxSizing: 'border-box' }); ljB.textContent = 'lj';
  const pvB = h('div', 'abs', world); px(pvB, 1230, 670, 300, 90);
  css(pvB, { border: '2px dashed ' + ORBIT, background: PAGE, font: '400 28px/86px ' + SANS, color: DIM, textAlign: 'center', boxSizing: 'border-box' }); pvB.textContent = '上一个跳转点';
  const wL = wire(ov, [814, 715], [924, 715], { color: 'navy', w: 3 });
  const wP = wire(ov, [1104, 715], [1224, 715], { color: 'navy', w: 3 });
  const lEj = mono(world, 816, 620, 'errorJmp', { size: 28 }), lPv = mono(world, 1094, 636, 'previous', { size: 28 });
  fadeIn(DL, t22 - 0.3, { d: 0.35 });
  pulse(DL, T('f22', '解释器') - 0.1, 1.08, 0.5);
  dimTo(codeE1.rows[3], t22a - 0.3, 1); hlC(codeE1.rows[3], t22a, t22b - 0.1);
  fadeIn(ljB, t22a - 0.15, { d: 0.3 }); wireIn(wL, t22a, 0.45); fadeIn(lEj, t22a + 0.2, { d: 0.3 });
  dimTo(codeE1.rows[2], t22b - 0.3, 1); hlC(codeE1.rows[2], t22b, T('f23') - 0.3);
  fadeIn(pvB, t22b, { d: 0.3 }); wireIn(wP, t22b + 0.15, 0.45); fadeIn(lPv, t22b + 0.3, { d: 0.3 });
  const t23 = T('f23') - 0.3, t23c = T('f23', '调用') - 0.2;
  [DL, ljB, pvB, wL, wP, lEj, lPv].forEach((e) => fade(e, t23, 0.3));
  [2, 3].forEach((i) => dimTo(codeE1.rows[i], t23, DIMT));
  dimTo(codeE1.rows[4], t23, 1); hlC(codeE1.rows[4], t23 + 0.35, T('f24') - 0.4);
  [Fan, Ff, Fg, Fh].forEach((fr, k) => dimTo(fr.el, t23c + k * 0.08, 1, 0.3));
  pulse(Fd3.el, t23c, 1.05, 0.5);
  [Fan, Ff, Fg, Fc, Fh, Fer].forEach((fr, k) => pulse(fr.el, t23c + 0.25 + k * 0.14, 1.05, 0.4));   /* 调用一路往下走到 error */
  const t24 = T('f24') - 0.35;
  [codeE1.el, gl21].forEach((e) => fade(e, t24, 0.3));
  fadeIn(Fd4.el, t24 + 0.3, { d: 0.35 });
  [Ff, Fg, Fh].forEach((fr) => dimTo(fr.el, t24 + 0.1, DIMT));                       /* 此刻看的是最底下：error → luaD_throw */
  const chip = cell(world, { x: 374, y: fy(10) + 6, w: 116, h: 44, text: '"fail"' }); chip.style.borderColor = NAVY; chip.style.fontSize = '28px';   /* 错误对象：一直跟着讲 */
  pop(chip, T('f24', 'error') + 0.35, { from: 1.25, g: 0.4 });
  const codeE2 = cb(540, 190, 1150, 'c', [
    [125, 'l_noret luaD_throw (lua_State *L, TStatus errcode) {'],
    [126, '  if (L->errorJmp) {  /* thread has an error handler? */'],
    [127, '    L->errorJmp->status = errcode;  /* set status */'],
    [128, '    LUAI_THROW(L, L->errorJmp);  /* jump to it */']]);
  fadeIn(codeE2.el, T('f24') + 0.2, { d: 0.4 });
  hlC(codeE2.rows[0], T('f24') + 0.7, T('f25') - 0.2);
  [1, 2, 3].forEach((i) => dimTo(codeE2.rows[i], T('f24') + 0.3, DIMT, 0.25));
  const t25a = T('f25', '最近') - 0.25, t25b = T('f25', 'longjmp') - 0.2;
  dimTo(codeE2.rows[1], t25a - 0.3, 1); hlC(codeE2.rows[1], t25a, t25a + 0.9);
  dimTo(codeE2.rows[2], t25a + 0.6, 1); hlC(codeE2.rows[2], t25a + 0.9, t25b - 0.1);
  dimTo(codeE2.rows[3], t25b - 0.3, 1); hlC(codeE2.rows[3], t25b, T('f26') - 0.3);
  hlF(Fd2, t25a, t25b - 0.1); pulse(Fd2.el, t25a, 1.05, 0.5);
  const L25 = path(ov, 'M504,' + (fy(11) + 28) + ' L520,' + (fy(11) + 28) + ' L520,' + (fy(3) + 28) + ' L504,' + (fy(3) + 28), 'red', { w: 4 });
  wireIn(L25, t25b, 0.8); run(L25, t25b + 0.05, 0.8); sfx('whoosh', t25b, { g: 0.4 });
  const t26 = T('f26') - 0.2, t26a = T('f26', '落回') - 0.1, t26e = T('f26', '带着') - 0.25, t26x = T('f26', '错误') - 0.1;
  fade(codeE2.el, t26, 0.3);
  const codeE3 = cb(540, 190, 1250, 'c', [
    [166, '  LUAI_TRY(L, &lj, f, ud);  /* call \'f\' catching errors */'],
    [167, '  L->errorJmp = lj.previous;  /* restore old error handler */'],
    [168, '  L->nCcalls = oldnCcalls;'],
    [169, '  return lj.status;']]);
  fadeIn(codeE3.el, t26 + 0.15, { d: 0.4 });
  [1, 2, 3].forEach((i) => dimTo(codeE3.rows[i], t26 + 0.95, DIMT));   /* 压暗要等代码块淡入结束，否则行亮度先到顶再回落 */
  hlC(codeE3.rows[0], t26a, t26e - 0.2);
  [Fd3, Fc, Fd4].forEach((fr) => fade(fr.el, t26a + 0.25, 0.4));              /* longjmp 跨过的 C 帧：luaV_execute、C 函数、luaD_throw */
  [Ff, Fg, Fh].forEach((fr) => dimTo(fr.el, t26a + 0.25, 1));                     /* Lua 的调用帧还在 */
  pulse(Fd2.el, t26a + 0.3, 1.05, 0.5); hlF(Fd2, t26a + 0.3, T('f27') - 0.3);
  const stL = mono(world, 540, 432, 'lj.status', { size: 28, color: INK });
  const stC = cell(world, { x: 700, y: 420, w: 230, h: 56, text: 'LUA_ERRRUN', cls: 'c' }); stC.style.fontSize = '28px';
  fadeIn(stL, t26e, { d: 0.3 }); pop(stC, t26e + 0.2, { from: 1.2, g: 0.4 });
  dimTo(codeE3.rows[3], t26x - 0.3, 1); hlC(codeE3.rows[3], t26x, T('f27') - 0.35);

  /* ── 第五段（f27–f32）：luaD_pcall 复原状态，pcall 返回 false 和错误对象 ── */
  const t27 = T('f27') - 0.35, t27s = T('f27', '状态') - 0.25;
  [codeE3.el, stL, stC].forEach((e) => fade(e, t27, 0.3));
  const codeF = cb(540, 190, 1250, 'c', [
    [1091, '  if (l_unlikely(status != LUA_OK)) {  /* an error occurred? */'],
    [1092, '    L->ci = old_ci;'],
    [1093, '    L->allowhook = old_allowhooks;'],
    [1094, '    status = luaD_closeprotected(L, old_top, status);'],
    [1095, '    luaD_seterrorobj(L, status, restorestack(L, old_top));']]);
  fadeIn(codeF.el, t27 + 0.2, { d: 0.4 });
  [1, 2, 3, 4].forEach((i) => dimTo(codeF.rows[i], t27 + 0.95, DIMT));   /* 压暗要等代码块淡入结束 */
  hlC(codeF.rows[0], T('f27') + 0.2, T('f28') - 0.15);
  const ci = h('div', 'abs', world); px(ci, 62, fy(10) + 4, 58, 48);              /* L->ci：当前调用帧 */
  const ciL = h('span', '', ci, 'ci'); ciL.style.cssText = 'font:500 28px/48px ' + MONO + ';color:' + NAVY;
  const ciT = svg('svg', { width: 20, height: 24, viewBox: '0 0 20 24', style: 'display:block;position:absolute;left:38px;top:12px' }, ci);
  svg('path', { d: 'M2,2 L18,12 L2,22 Z', fill: NAVY }, ciT);
  fadeIn(ci, t27s, { d: 0.3 }); pulse(ci, t27s + 0.3, 1.25, 0.5);
  const t28 = T('f28'), t28a = T('f28', '退回') - 0.2;
  dimTo(codeF.rows[1], t28 - 0.25, 1); hlC(codeF.rows[1], t28 - 0.05, T('f29') - 0.4);
  to(ci, t28a, { top: (fy(1) + 4) + 'px', duration: 0.6, ease: 'power2.inOut' });
  [Fan, Ff, Fg, Fh, Fer].forEach((fr) => fade(fr.el, t28a + 0.6, 0.4));           /* 调用帧退回 pcall 所在的那一层 */
  fade(L25, t28a + 0.6, 0.4);
  const t29 = T('f29') - 0.3, t29c = T('f29', '关闭') - 0.25;
  dimTo(codeF.rows[3], t29 - 0.1, 1); hlC(codeF.rows[3], t29 + 0.1, t29c);
  hlF(Fd1, t29c, T('f30') - 0.1);                  /* 关闭上值：luaD_pcall 里做 */
  const stLbl = sans(world, 124, 500, '已退出的帧', { color: DIM });
  const strip3 = [0, 1, 2].map((i) => { const c = cell(world, { x: 124 + i * 100, y: 556, w: 92, h: 58, text: i === 1 ? 'n' : '' }); c.style.borderColor = NAVY; return c; });
  const DClo = disc(world, { x: 191, y: 700, d: 158, text: '<span class="v">闭包</span>' });
  DClo.style.flexDirection = 'column'; DClo.style.gap = '6px';
  const uvC = h('span', '', DClo);
  css(uvC, { display: 'inline-block', width: 64, height: 40, border: '2px solid ' + PAGE, color: PAGE, font: '500 28px/36px ' + MONO, textAlign: 'center', boxSizing: 'border-box' });
  const wUV = path(ov, 'M270,736 L270,620', 'navy', { w: 3 });
  const uvL = sans(world, 290, 656, '开放上值', { color: DIM });
  [stLbl, ...strip3, DClo, wUV, uvL].forEach((e, i) => fadeIn(e, t29 + i * 0.05, { d: 0.3 }));
  fade(wUV, t29c, 0.3); fade(uvL, t29c + 0.1, 0.3);
  keyed(uvC).at(t29c + 0.35, { html: 'n' });
  pulse(DClo, t29c + 0.35, 1.1, 0.45); sfx('tick', t29c + 0.35, { g: 0.4 });
  [stLbl, ...strip3].forEach((e) => dimTo(e, t29c + 0.3, DIMT));
  const t30 = T('f30') - 0.3, t30c = T('f30', 'close') - 0.3;
  // stLbl 与 strip3 在 t29c + 0.3 已经压到 0.3：这里只压 DClo（同一个不透明度上再叠一条压暗，倒着渲染会读回上一条的值）
  dimTo(DClo, t30, DIMT);
  const pillD = pillAt(1180, 612, 'res <close>', 230);
  const DD2 = disc(world, { x: 1492, y: 560, d: 140, text: '__close' });
  const wPD = wire(ov, [1414, 640], [1488, 640], { color: 'navy', w: 3 });
  const callD = path(ov, 'M1682,630 L1638,630', 'red', { w: 4 });
  fadeIn(pillD, t30, { d: 0.3 }); fadeIn(DD2, t30 + 0.1, { d: 0.3 }); wireIn(wPD, t30 + 0.2, 0.4);
  to(chip, t30c, { left: '1684px', top: '608px', duration: 0.6, ease: 'power2.inOut' });
  wireIn(callD, t30c + 0.6, 0.35); pulse(DD2, t30c + 0.95, 1.12, 0.5);
  hlF(Fd1, t30c + 0.6, T('f31') - 0.2);            /* 待关闭变量的 close 也在这时被叫到 */
  const t31 = T('f31') - 0.2, t31m = T('f31', '放回') - 0.25;
  fade(callD, t31, 0.25);
  dimTo(codeF.rows[3], t31 - 0.05, DIMT); dimTo(codeF.rows[4], t31 - 0.05, 1); hlC(codeF.rows[4], t31 + 0.05, T('f32') - 0.3);
  /* 退场只退到 0.02，不退到 0：退到 0 时 chip 会被藏起来（visibility:hidden），
     重新出现的前后正好夹着一帧「看不见」，探测器把它算成一次可见闪烁。 */
  opq(chip, { t: t31m - 0.3, a1: 0.02, d: 0.25 });
  to(chip, t31m - 0.02, { left: '374px', top: (fy(0) + 6) + 'px', duration: 0.01 });
  opq(chip, { t: t31m, a0: 0.02, a1: 1, d: 0.3 }); pulse(chip, t31m + 0.4, 1.2, 0.45);
  const t32 = T('f32') - 0.3, t32f = T('f32', 'false') - 0.2, t32e = T('f32', '错误对象') - 0.15;
  [pillD, DD2, wPD].forEach((e) => fade(e, t32 - 0.1, 0.3));
  [0, 1, 4].forEach((i) => dimTo(codeF.rows[i], t32, DIMT));     /* 整块退淡：只压还亮着的行（行 2、3 已经是 DIMT，再压一层就成 0.504） */
  const codeB = cb(540, 470, 1200, 'c', [
    [466, '    lua_pushboolean(L, 0);  /* first result (false) */'],
    [467, '    lua_pushvalue(L, -2);  /* error message */'],
    [468, '    return 2;  /* return false, msg */']]);
  fadeIn(codeB.el, t32 + 0.1, { d: 0.35 });
  HUD.push([t32, 'lbaselib.c']);
  hlC(codeB.rows[0], t32f, t32e - 0.1); hlC(codeB.rows[1], t32e, Tend('f32') + 0.2);
  const fC = cell(world, { x: 240, y: fy(0) + 6, w: 110, h: 44, text: 'false' }); fC.style.borderColor = NAVY; fC.style.fontSize = '28px';
  pop(fC, t32f, { from: 1.25, g: 0.4 });
  const tmF = term(world, { x: 540, y: 780, w: 900, size: 40 });
  const oF = tmF.out(tabs(OUT[2]), t32e + 0.45);
  pulse(Fpc.el, Tend('f32') - 0.45, 1.06, 0.5);
  [Fd1, Fd2].forEach((fr) => fade(fr.el, Tend('f32') - 0.15, 0.35)); fade(tab, Tend('f32') - 0.15, 0.3);
  to(ci, Tend('f32') - 0.2, { top: (fy(0) + 4) + 'px', duration: 0.5, ease: 'power2.inOut' });

  /* ── 第六段（f33–f36）：C++ 分支、正常离开作用域、longjmp 跨过的只有 C 栈 ── */
  const t33 = T('f33') - 0.35, t33a = T('f33', '同样') - 0.2, t33b = T('f33', '换成') - 0.3, t33c = T('f33', 'try') - 0.2;
  [codeF.el, codeB.el].forEach((e) => fade(e, t33, 0.3));
  HUD.push([t33, 'ldo.c']);
  const capG = mono(world, 540, 170, 'ldo.c 103–105', { size: 28, color: KEY });
  const codeG1 = cb(540, 216, 1240, 'c', [[103, '/* ISO C handling with long jumps */'], [104, '#define LUAI_THROW(L,c)\t\tlongjmp((c)->b, 1)'], [105, '#define LUAI_TRY(L,c,f,ud)\tif (setjmp((c)->b) == 0) ((f)(L, ud))']], { ln: false, tab: 4 });
  fadeIn(capG, t33 + 0.15, { d: 0.3 }); fadeIn(codeG1.el, t33 + 0.2, { d: 0.35 });
  pulse(codeG1.rows[1], t33a, 1.03, 0.5); pulse(codeG1.rows[2], t33a + 0.2, 1.03, 0.5);
  hlC(codeG1.rows[2], t33a, t33b - 0.1);           /* 同样的地方：LUAI_TRY 那一行 */
  const codeG2 = cb(540, 400, 1000, 'c', [
    [78, '/* C++ exceptions */'],
    [79, '#define LUAI_THROW(L,c)\t\tthrow(c)'],
    [82, '  try {'],
    [83, '    f(L, ud);  /* call function protected */']]);
  fadeIn(codeG2.el, t33b, { d: 0.35 });
  hlC(codeG2.rows[2], t33c, T('f34') - 0.4); hlC(codeG2.rows[1], T('f33', 'throw') - 0.15, T('f34') - 0.4);
  const t34 = T('f34') - 0.35, t34c = T('f34', 'close') - 0.25, t34n = T('f34', '同样') - 0.25, t34a = T('f34') + 0.25;
  [capG, codeG1.el, codeG2.el].forEach((e) => fade(e, t34, 0.3));
  HUD.push([t34, 'lfunc.c']);
  const codeL = cb(540, 190, 1260, 'c', [
    [233, '    StkId tbc = L->tbclist.p;  /* get variable index */'],
    [234, '    poptbclist(L);  /* remove it from list */'],
    [235, '    prepcallclosemth(L, tbc, status, yy);  /* close variable */']]);
  fadeIn(codeL.el, t34 + 0.15, { d: 0.35 });
  [0, 1].forEach((i) => dimTo(codeL.rows[i], t34 + 0.5, DIMT));
  hlC(codeL.rows[2], t34c, T('f35') - 0.4);
  const scope = h('div', 'abs', world); px(scope, 1150, 520, 290, 160); css(scope, { border: '2px dashed ' + ORBIT, boxSizing: 'border-box' });
  const scopeL = sans(world, 1150, 474, '作用域', { color: DIM });
  const pillN = pillAt(1180, 572, 'res <close>', 230);
  const DN = disc(world, { x: 1492, y: 530, d: 140, text: '__close' });
  const nilC = cell(world, { x: 1684, y: 578, w: 116, h: 44, text: 'nil' }); nilC.style.borderColor = NAVY; nilC.style.fontSize = '28px';
  const wPN = wire(ov, [1414, 600], [1488, 600], { color: 'navy', w: 3 });
  const callN = path(ov, 'M1682,600 L1638,600', 'red', { w: 4 });
  fadeIn(scope, t34a, { d: 0.3 }); fadeIn(scopeL, t34a + 0.05, { d: 0.3 }); fadeIn(pillN, t34a + 0.1, { d: 0.3 });
  fadeIn(DN, t34n, { d: 0.3 }); wireIn(wPN, t34n + 0.15, 0.4);
  pop(nilC, t34n + 0.6, { from: 1.25, g: 0.35 }); wireIn(callN, t34n + 0.85, 0.35);
  const t35 = T('f35') - 0.35, t35a = T('f35', '跨过') - 0.25, t35c = T('f35', 'C') - 0.2;
  [codeL.el, scope, scopeL, pillN, DN, nilC, wPN, callN, stLbl, ...strip3, DClo, fC, chip, ci].forEach((e) => fade(e, t35, 0.3));
  HUD.push([t35, 'ldo.c']);
  again(capM, t35 + 0.1); again(codeM.el, t35 + 0.15);
  [0, 2].forEach((i) => dimTo(codeM.rows[i], t35 + 0.3, DIMT));
  hlC(codeM.rows[1], t35a, T('f36') - 0.3);
  [Fd3, Fan, Ff, Fg, Fc, Fh, Fer, Fd4].forEach((fr, k) => again(fr.el, t35 + 0.15 + k * 0.05, 0.3));
  /* 压暗推到 t35 + 1.05：这些帧刚「again()」亮到 1（t35 + 0.55 才亮满），
     0.7 秒就压暗的话，亮起来那一段的尾巴与压暗那一段的头会挨着：
     同一个亮度在三四帧里出现两次，看着像闪。 */
  [Fan, Ff, Fg, Fh].forEach((fr) => opq(fr.el, { t: t35 + 1.05, a0: 1, a1: DIMT, d: 0.4 }));
  again(tab, t35 + 0.3); again(L25, t35 + 0.3, 0.3);
  run(L25, t35a + 0.1, 0.8);
  [Fd3, Fc].forEach((fr) => dimTo(fr.el, t35c, DIMT));
  const t36 = T('f36') - 0.2, t36a = T('f36', '半路') - 0.25, t36b = T('f36', '它') - 0.25;
  dimTo(codeM.rows[1], t36, DIMT); opq(capM, { t: t36, a0: 1, a1: DIMT, d: 0.4 });     /* 行 0、2 已经是 DIMT：只压还亮着的行 1 */
  [Fan, Ff, Fg, Fh].forEach((fr, k) => { dimTo(fr.el, t36a - 0.3 + k * 0.05, 1, 0.3); pulse(fr.el, t36a + 0.15 + k * 0.12, 1.05, 0.45); });
  const yL = mono(world, 540, 420, 'lua_yieldk', { size: 28, color: INK });
  const codeY = cb(540, 460, 1100, 'c', [[1021, '  L->status = LUA_YIELD;'], [1031, '    luaD_throw(L, LUA_YIELD);']]);
  fadeIn(yL, t36 + 0.1, { d: 0.3 }); fadeIn(codeY.el, t36 + 0.2, { d: 0.35 });
  hlC(codeY.rows[0], t36a, t36b - 0.1); hlC(codeY.rows[1], t36b, Infinity);
  pulse(Fd4.el, t36b + 0.1, 1.06, 0.5);

  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));
  world.appendChild(ov);
});
