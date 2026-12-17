// error：第 12 章「错误」。error 抛出的可以是任何值（这里是一张表）→ pcall 以保护模式接住同一张表 →
//   <close> 变量在 pcall 返回之前先被关闭 → 出错时控制直接回到 pcall，中间隔着 C 函数 →
//   ldo.c 用 setjmp / longjmp：pcall 在 C 栈上放一个跳转点，error 走 luaD_throw 跳回它 →
//   luaD_pcall 复原 ci、关闭上值与待关闭变量、把错误对象放回栈上原来的位置。
// 主画面：左边一根调用栈（Lua 帧 navy、C 帧 ink），红线走栈右侧的走廊表示控制往哪走；右边是此刻的源码与终端。
// 事实：FACTS F25、F36、F37、F48、P27、P35、Q09、H05；DATA.chapters.error 的程序与真实回显；
//       ldo.c / lbaselib.c / lfunc.c 的原文摘录。时刻全部由 T() / c0 推出。
scene('error', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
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
  /* 代码块：行号列按位数预留宽裕徽标宽度，不写死行号/注释内联色，交给 style.css 淡紫主带 + 10px 深蓝左轨 + 深蓝反白行号徽标 */
  const cb = (x, y, w, kind, lines, o = {}) => {
    const maxLen = Math.max(0, ...lines.map((l) => (l[1] || '').length));
    const sz = o.size || (maxLen > 56 ? 28 : 30);
    const c = code(world, { x, y, w, kind, lines, ln: o.ln, size: sz });
    if (o.tab) c.el.style.tabSize = String(o.tab);
    if (o.ln !== false) {
      const n = String(Math.max.apply(null, lines.map((l) => l[0] || 0))).length;
      const em = n >= 4 ? 3.0 : n === 3 ? 2.5 : n === 2 ? 1.9 : 1.5;
      c.rows.forEach((r) => { const ln = r.firstChild; ln.style.minWidth = em + 'em'; ln.style.marginRight = '0.45em'; });
    }
    return c;
  };
  /* 高亮条只由 t 算出：同一根条可以被多次点亮，任意 seek 的结果都一样。 */
  const BARS = new Map();
  const barWin = (el, t0, t1 = Infinity, host = null) => {
    if (!BARS.has(el)) { BARS.set(el, []); }
    BARS.get(el).push([t0, t1, host]);
    return el;
  };
  F((t) => {
    for (const [el, wins] of BARS) {
      let on = false, a = 0, c = Infinity;
      for (const [x, b, host] of wins) if (t >= x && t < b) { on = !host || effOp(host) >= BARGATE; a = x; c = b; break; }
      const ov = on ? '1' : '0';
      if (el.style.opacity !== ov) el.style.opacity = ov;
      if (on) softenCode(el, t, a, c);
    }
  });
  /* 代码行高亮：直接将 <i class="bar"> 放入 .row 内，完美启用 style.css 淡紫选区 + 10px 深蓝左轨 + 深蓝反白行号 */
  const hlC = (row, t0, t1 = Infinity, o = {}) => {
    if (!row._sb) { const b = h('i', 'bar', row); row.insertBefore(b, row.firstChild); row._sb = b; }
    barWin(row._sb, t0, t1, row);
    bandOn(row, t0, t1, o.out || 0.4);
  };

  /* ── 主画面：调用栈（SX=172, SW=330；左留 tab/ci 在 SAFE.l=120 内，右开 84px 走廊 502..586 放优雅红色贝塞尔跳转弧） ── */
  const SX = 172, SW = 330, FH = 56, FS = 62, SY = 190, RX = 590;
  const fy = (i) => SY + i * FS;
  const LUA_TH = { front: '#FFFFFF', top: '#E8E9FF', side: '#C5C8EC', stroke: NAVY, text: NAVY };
  const C_TH   = { front: '#FFFFFF', top: '#EFEFEF', side: '#CCCCCC', stroke: INK, text: INK };
  const FRAMES = [];
  const mkFrame = (name, kind, i) => {
    const f = h('div', 'abs', world); px(f, SX, fy(i), SW, FH);
    const c = kind === 'c' ? INK : NAVY;
    const sv = svg('svg', { width: SW, height: FH, viewBox: `0 0 ${SW} ${FH}`, style: 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none' }, f);
    const bx = obox(sv, 0, 0, SW, FH, 8, kind === 'c' ? C_TH : LUA_TH, { sw: 1.8 });
    const bar = h('i', 'bar', f); px(bar, 2, 2, SW - 4, FH - 4); bar.style.background = 'transparent';
    const r = h('div', 'abs', f); px(r, 2, 2, SW - 4, FH - 4);
    const fsz = name.length > 14 ? 24 : 28;
    const sp = h('span', '', r, esc(name));
    sp.style.cssText = 'position:relative;display:inline-block;padding-left:10px;font:500 ' + fsz + 'px/' + (FH - 4) + 'px ' + MONO + ';color:' + c;
    const gh = h('span', '', r, '已越过');
    gh.style.cssText = 'position:absolute;right:10px;top:0;font:400 22px/' + (FH - 4) + 'px ' + SANS + ';color:' + KEY + ';opacity:0';
    const fr = { el: f, bar, kind, bx, sp, gh, hiWins: [], ghWins: [], st: null };
    FRAMES.push(fr);
    return fr;
  };
  const hlF = (fr, t0, t1 = Infinity) => { fr.hiWins.push([t0, t1]); };
  const ghostF = (fr, t0, t1 = Infinity) => { fr.ghWins.push([t0, t1]); };
  F((t) => {
    for (const fr of FRAMES) {
      let on = false, a = 0, c = Infinity;
      for (const [x, b] of fr.hiWins) if (t >= x && t < b) { on = effOp(fr.el) >= BARGATE; a = x; c = b; break; }
      const gh = !on && fr.ghWins.some(([x, b]) => t >= x && t < b);
      const st = on ? 2 : gh ? 1 : 0;
      if (st !== fr.st) {
        fr.st = st;
        if (st === 2) {
          fr.bx.setTheme(fr.kind === 'c' ? 'ink' : 'navy');
          fr.sp.style.color = PAGE;
          fr.gh.style.opacity = '0';
          fr.bar.style.opacity = '1';
        } else if (st === 1) {
          fr.bx.setTheme('hollow');
          fr.sp.style.color = KEY;
          fr.gh.style.opacity = '1';
          fr.bar.style.opacity = '0';
        } else {
          fr.bx.setTheme(fr.kind === 'c' ? C_TH : LUA_TH);
          fr.sp.style.color = fr.kind === 'c' ? INK : NAVY;
          fr.gh.style.opacity = '0';
          fr.bar.style.opacity = '0';
        }
      }
      if (on) softenCode(fr.bar, t, a, c);
    }
  });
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
  const codeA = cb(RX, 190, 1180, 'lua', [[2, SRC[1]], [3, SRC[2]], [4, SRC[3]]]);
  fadeIn(codeA.el, c0 + 0.05, { d: 0.4 });
  fadeIn(F0.el, c0 + 0.15, { d: 0.4 });
  const D = disc(world, { x: 352, y: 470, d: 150, text: '表' }); D.style.fontSize = '28px';
  const mkRow = (y, name) => { const l = mono(world, 120, y + 13, name, { size: 28, color: KEY }); const c = cell(world, { x: 232, y, w: 96, h: 60, text: '' }); c.style.borderColor = NAVY; c.style.fontSize = '28px'; return { l, c }; };
  const rM = mkRow(470, 'marker'), rE = mkRow(580, 'e'), rK = mkRow(690, 'ok');
  rK.c.firstChild.textContent = 'false';
  const PM = wire(ov, [330, 500], [355, 516], { color: 'navy', w: 3 });
  const PE = wire(ov, [330, 610], [360, 583], { color: 'navy', w: 3 });
  const thrA = path(ov, 'M337,310 C337,400 427,380 427,464', 'red', { w: 4 });
  const thrA2 = path(ov, 'M337,434 C337,464 352,466 376,486', 'red', { w: 4 });
  const catA = path(ov, 'M506,545 C580,545 580,280 512,280', 'red', { w: 4 });
  [rM.l, rM.c, D].forEach((e, i) => fadeIn(e, c0 + 0.5 + i * 0.12, { d: 0.35 }));
  wireIn(PM, c0 + 0.9, 0.45);
  const t1 = T('f1'), t1e = T('f1', 'error') - 0.2, t1t = T('f1', '抛出') - 0.2;
  hlC(codeA.rows[1], t1 + 0.1, t1e - 0.1);
  fadeIn(Fer.el, t1e, { d: 0.35 }); sfx('blip', t1e, { g: 0.3 });
  hlF(Fer, t1e, t1t - 0.1);
  hlF(F0, t1t, T('f2') - 0.1);
  wireIn(thrA, t1t, 0.6); sfx('whoosh', t1t, { g: 0.3 });
  const t2 = T('f2'), t2a = t2 + 0.2, t2b = T('f2', '什么') - 0.2, t2c = T('f2', '都行') + 0.1;
  hlC(codeA.rows[1], T('f2'), t2b);
  const alt = [cell(world, { x: 352, y: 644, w: 150, h: 64, text: '"oops"', cls: 'solid' }), cell(world, { x: 352, y: 718, w: 150, h: 64, text: '42', cls: 'solid' })];
  alt.forEach((e) => { e.style.fontSize = '30px'; });
  const altL = sans(world, 352, 794, '也可以是', { color: DIM });
  pop(alt[0], t2a, { from: 1.2, g: 0.3 }); pop(alt[1], t2b, { from: 1.2, g: 0.3 }); fadeIn(altL, t2a + 0.3, { d: 0.3 });
  pulse(D, t2c, 1.12, 0.5);
  const t3 = T('f3');
  [alt[0], alt[1], altL].forEach((e) => fade(e, t3 - 0.25, 0.3));
  hlC(codeA.rows[0], t3 - 0.05, T('f4') - 0.35);
  pulse(D, T('f3', '一张') - 0.15, 1.15, 0.5); pulse(rM.c, T('f3', '一张') + 0.25, 1.2, 0.45);
  const t4 = T('f4') - 0.3, t4c = T('f4', '接住') - 0.15, t4e = T('f4', '还是') - 0.25, t4k = T('f4', 'code') - 0.2;
  fade(thrA, t4, 0.25);
  go(Fer, t4, 3, 0.6);
  fadeIn(Fpc.el, t4 + 0.30, { d: 0.35 }); fadeIn(Fan.el, t4 + 0.42, { d: 0.35 });
  wireIn(thrA2, t4 + 0.55, 0.45);
  hlC(codeA.rows[1], T('f4') - 0.05, t4k - 0.1);
  hlC(codeA.rows[2], t4k, T('f5') - 0.2);
  hlF(Fpc, t4c, t4e + 0.25);
  hlF(Fan, t4e + 0.25, t4k - 0.1);
  wireIn(catA, t4c, 0.7); sfx('whoosh', t4c, { g: 0.3 });
  [rE.l, rE.c].forEach((e) => fadeIn(e, t4e, { d: 0.3 })); wireIn(PE, t4e + 0.2, 0.45);
  keyed(D.firstChild).at(t4k, { html: 'code = 7', cls: 'v mono' });
  pulse(D, T('f4', '7') - 0.1, 1.12, 0.45);
  const t5 = T('f5'), t5p = T('f5', '保护') - 0.15;
  hlF(Fpc, T('f5') + 0.1, T('f5') + 1.2);
  hlF(Fan, T('f5') + 1.2, T('f6') - 0.1);
  pulse(Fpc.el, t5p, 1.06, 0.5);
  const gl5 = gloss(world, { x: RX, y: 500, w: 1180, term: '保护模式', text: '函数出错时不把错误抛出去，而是把它变成 pcall 的返回值' });
  fadeIn(gl5, t5 + 0.35, { d: 0.35 });
  pulse(Fan.el, T('f5', '函数') - 0.1, 1.06, 0.5);
  const t6e = T('f6', '出错') - 0.15, t6b = T('f6', '控制') - 0.1;
  hlF(Fer, T('f6') + 0.1, t6b);
  hlF(Fpc, t6b + 0.7, T('f7') - 0.2);
  pulse(Fer.el, t6e, 1.06, 0.5); sfx('error', t6e, { g: 0.3 });
  run(catA, t6b, 0.7); pulse(Fpc.el, t6b + 0.7, 1.06, 0.5);
  const t7 = T('f7'), t7f = T('f7', 'false') - 0.2, t7e = T('f7', '错误对象') - 0.1;
  hlC(codeA.rows[2], t7 - 0.05, T('f8') - 0.4);
  fadeIn(rK.l, t7f - 0.1, { d: 0.25 }); pop(rK.c, t7f, { from: 1.25, g: 0.4 });
  pulse(rE.c, t7e, 1.2, 0.45);
  hlF(Fpc, t7f, t7e - 0.1);
  const tmA = term(world, { x: RX, y: 400, w: 900, size: 40 });
  const oA = tmA.out(tabs(OUT[0]), t7e + 0.35); ent(oA, t7e + 0.35, 0.01, 1, 'lin');
  hl(oA, t7e + 0.35, t7e + 1.5);

  /* try / catch 与 pcall：两件事对一次函数调用 */
  const mkBox = (x, y, w, title, rows, lua) => {
    const f = frame(world, { x, y, w, h: 24 + rows.length * 45, title, cls: lua ? 'navy' : '' });
    const rs = rows.map((text, i) => {
      const bar = h('i', 'bar', f); px(bar, 4, 22 + i * 45, w - 8, 45);
      const r = h('div', 'abs', f); px(r, 4, 22 + i * 45, w - 8, 45);
      /* white-space:pre：保留缩进（「    f()」在 try 与 pcall 里面），否则前导空格被吞掉，f() 看着和 try 同级 */
      const sp = h('span', '', r, esc(text)); sp.style.cssText = 'position:relative;display:inline-block;white-space:pre;padding-left:16px;font:400 30px/45px ' + MONO + ';color:' + (lua ? NAVY : INK);
      return { bar, r };
    });
    return { el: f, rs };
  };
  const hlB = (row, t0, t1 = Infinity, o = {}) => {
    barWin(row.bar, t0, t1, row.r);
    bandOn(row.r, t0, t1, o.out || 0.4);
  };
  const t8 = T('f8') - 0.35, t8a = T('f8', 'try') - 0.15, t8b = T('f8', 'catch') - 0.15;
  dimTo(codeA.el, t8, DIMT); fade(gl5, t8, 0.3);
  [rM.l, rM.c, rE.l, rE.c, rK.l, rK.c, D, PM, PE, thrA2, catA].forEach((e) => dimTo(e, t8, DIMT));
  const bxL = mkBox(RX, 640, 480, '别的语言', ['try {', '    f()', '} catch (e) { … }'], false);
  const bxR = mkBox(1210, 640, 420, 'Lua', ['pcall( f )', '    f()'], true);
  const arcL = path(ov, 'M920,731 C990,731 990,776 920,776', 'red', { w: 3 });
  const arcR = path(ov, 'M1380,731 C1460,731 1460,686 1430,686', 'red', { w: 3 });
  const brk9 = path(ov, 'M1082,668 L1100,668 L1100,794 L1082,794 M1100,731 L1154,731 L1154,686 L1202,686', 'navy', { w: 3 });
  fadeIn(bxL.el, T('f8') - 0.1, { d: 0.35 });
  hlB(bxL.rs[0], t8a, t8b - 0.1); hlB(bxL.rs[2], t8b, T('f9') - 0.2);
  wireIn(arcL, t8b + 0.4, 0.45);
  fadeIn(bxR.el, T('f9') - 0.2, { d: 0.35 });
  const t9a = T('f9', '一次') - 0.15;
  hlB(bxR.rs[0], t9a, T('f10') - 0.6);
  wireIn(brk9, t9a + 0.45, 0.7); wireIn(arcR, t9a + 0.95, 0.45);

  /* ── 第二段（f10–f13）：<close> 变量在 pcall 返回之前先被关闭（同轴锚定挂钩卡） ── */
  const t10 = T('f10') - 0.35;
  [codeA.el, oA, bxL.el, bxR.el, arcL, arcR, brk9, rM.l, rM.c, rE.l, rE.c, rK.l, rK.c, D, PM, PE, thrA2, catA].forEach((e) => fade(e, t10, 0.3));
  const codeC = cb(RX, 190, 1210, 'lua', [[6, SRC[5]], [7, SRC[6]], [8, SRC[7]], [9, SRC[8]], [10, SRC[9]], [11, SRC[10]]], { size: 28 });
  fadeIn(codeC.el, t10 + 0.15, { d: 0.4 });
  go(Fpc, t10, 2); go(Fan, t10, 3); go(Fer, t10, 4);
  fadeIn(Fpr.el, t10 + 0.42, { d: 0.35 });
  const pillC = pillAt(370, fy(3) + 8, '<close>', 124, 40);
  const DC = slab3d(world, { x: 344, y: 548, w: 158, h: 64, d: 10, theme: 'navy', text: '__close', size: 30 });
  const v54 = mono(world, 344, 622, 'Lua 5.4起', { size: 26, color: KEY });
  const PC = path(ov, 'M498,' + (fy(3) + 28) + ' L524,' + (fy(3) + 28) + ' L524,568 L510,568', 'navy', { w: 3 });
  const failC = cell(world, { x: 172, y: 548, w: 124, h: 64, text: '"fail"' }); failC.style.borderColor = NAVY;
  const thrC = path(ov, 'M234,496 L234,542', 'red', { w: 4 });
  const callC = path(ov, 'M300,580 L338,580', 'red', { w: 4 });
  const catC = path(ov, 'M512,586 C582,586 582,342 512,342', 'red', { w: 4 });
  const t10k = T('f10', 'close') - 0.25, t10v = T('f10', '局部变量') + 0.2;
  hlC(codeC.rows[1], t10k, T('f11') - 0.1);
  hlF(Fan, T('f11') + 0.1, T('f11', '5.4') - 0.2);
  hlC(codeC.rows[1], T('f11', '5.4') - 0.2, T('f12') - 0.2);
  pop(pillC, t10k + 0.1, { from: 1.25, g: 0.4 });
  fadeIn(DC.el, t10v, { d: 0.35 }); wireIn(PC, t10v + 0.1, 0.6);
  const t11 = T('f11');
  const gl11 = gloss(world, { x: RX, y: 508, w: 1180, term: '待关闭变量', text: '用 <close> 标出的局部变量，离开作用域时 __close 被调用' });
  fadeIn(gl11, t11 + 0.25, { d: 0.35 });
  pulse(pillC, T('f11', '待关闭') - 0.1, 1.15, 0.5);
  pop(v54, T('f11', '5.4') - 0.1, { from: 1.2, g: 0.3 });
  const t12e = T('f12', '出错') - 0.2;
  hlC(codeC.rows[4], t12e, T('f13') - 0.2);
  [0, 2, 3, 5].forEach((i) => dimTo(codeC.rows[i], t12e, DIMT));
  pulse(Fer.el, t12e, 1.06, 0.5); sfx('error', t12e, { g: 0.3 });
  pop(failC, t12e + 0.3, { from: 1.25, g: 0.4 }); wireIn(thrC, t12e + 0.6, 0.3);
  const t13c = T('f13', 'close') - 0.25;
  wireIn(callC, t13c, 0.4); pulse(DC.el, t13c + 0.4, 1.12, 0.5); sfx('blip', t13c, { g: 0.3 });
  pulse(failC, T('f13', '手里') - 0.1, 1.15, 0.45);
  const tmC = term(world, { x: RX, y: 584, w: 900, size: 40 });
  const oC1 = tmC.out(tabs(OUT[1]), T('f13', 'fail') - 0.1); ent(oC1, T('f13', 'fail') - 0.1, 0.01, 1, 'lin');
  hl(oC1, T('f13', 'fail') - 0.1, T('f13', 'fail') + 1.0);
  const t13r = Tend('f13') - 0.55;
  wireIn(catC, t13r, 0.6);
  const oC2 = tmC.out(tabs(OUT[2]), t13r + 0.7); ent(oC2, t13r + 0.7, 0.01, 1, 'lin');
  hl(oC2, t13r + 0.7, t13r + 1.6);
  hlF(Fpc, T('f13') + 0.1, T('f13', '手里') - 0.2);

  /* ── 第三段（f14–f19）：控制直接回到 pcall；ldo.c 用的是 setjmp / longjmp ── */
  const t14 = T('f14') - 0.3, t14a = t14 + 0.65;
  [pillC, v54, gl11].forEach((e) => fade(e, t14 - 0.2, 0.25));
  [codeC.el, DC.el, PC, failC, thrC, callC, catC, Fpr.el].forEach((e) => fade(e, t14, 0.3));
  fade(tmC.el, t14 + 1.2, 0.3);                                       /* 回显「false fail」在 f13 末尾才出来：多留 1.2 秒读完，镜头推近时它仍在右侧空处 */
  go(Fpc, t14, 1); go(Fan, t14, 2); go(Fer, t14, 3);
  /* 镜头中心 y=452：放大后栈顶「主程序」离导读句 30px 以上（y=468 时只差 9px），栈底 error 仍在 870 以内 */
  cam.to(t14, { x: 430, y: 452, z: 1.4 }, { d: 1.2 });
  [Ff, Fg, Fc, Fh].forEach((fr, k) => fadeIn(fr.el, t14a + [0.35, 0.55, 0.65, 0.9][k], { d: 0.3 }));
  go(Fer, t14a, 7, 0.95);
  hlF(Ff, t14a + 1.3, t14a + 2.1); hlF(Fg, t14a + 2.1, T('f15') - 0.2);
  const t15a = T('f15', '直接') - 0.2, t15m = T('f15', '中间') - 0.1;
  /* 宽阔的 84px 走廊（502..586）内优雅红色贝塞尔跳转弧 */
  const LD = path(ov, 'M510,652 C584,610 584,322 512,280', 'red', { w: 4 });
  wireIn(LD, t15a, 0.8); run(LD, t15a + 0.05, 0.8); sfx('whoosh', t15a, { g: 0.35 });
  hlF(Fpc, t15a, t15m - 0.1);
  hlF(Fer, t15m + 1.1, T('f16') - 0.2);
  [Fan, Ff, Fg, Fc, Fh].forEach((fr) => dimTo(fr.el, t15m, DIMT));
  run(LD, Tend('f15') - 0.9, 0.7);
  const t16c = T('f16', 'C') - 0.2;
  dimTo(Fc.el, t16c, 1); pulse(Fc.el, t16c + 0.1, 1.06, 0.5); pulse(Fer.el, t16c + 0.35, 1.06, 0.5);
  hlF(Fc, t16c, T('f17') - 0.3);
  const gl16 = gloss(world, { x: RX, y: 420, w: 420, term: '异常', text: '沿调用栈传出' });
  fadeIn(gl16, T('f16') + 0.3, { d: 0.35 });
  const t17 = T('f17');
  fade(gl16, t17 - 0.45, 0.3); fade(oC1, t17 - 0.45, 0.3); fade(oC2, t17 - 0.45, 0.3);
  cam.to(t17 - 0.45, { x: 960, y: 540, z: 1 }, { d: 1.1 });
  const capM = mono(world, RX, 170, 'ldo.c 103–105', { size: 28, color: KEY });
  const codeM = cb(RX, 216, 1210, 'c', [[103, '/* ISO C handling with long jumps */'], [104, '#define LUAI_THROW(L,c)\t\tlongjmp((c)->b, 1)'], [105, '#define LUAI_TRY(L,c,f,ud)\tif (setjmp((c)->b) == 0) ((f)(L, ud))']], { ln: false, tab: 4, size: 28 });
  fadeIn(capM, t17 + 0.6, { d: 0.3 }); fadeIn(codeM.el, t17 + 0.65, { d: 0.4 });
  HUD.push([t17 - 0.2, 'ldo.c']);
  /* 一条「C 程序的执行」竖线：setjmp 紧靠菱形锚点，longjmp 一步跳回 */
  const axL = sans(world, 750, 392, 'C 程序的执行', { color: DIM });
  const axis = path(ov, 'M830,440 L830,780', 'rule', { w: 3, arrow: false });
  const pin = svg('path', { d: 'M830,504 L846,520 L830,536 L814,520 Z', fill: INK }, ov);
  const pinL = mono(world, 696, 502, 'setjmp', { size: 28, color: INK });
  const tick1 = path(ov, 'M814,660 L846,660', 'rule', { w: 3, arrow: false });
  const tick2 = path(ov, 'M814,720 L846,720', 'rule', { w: 3, arrow: false });
  const deepL = sans(world, 656, 676, '更深的调用', { color: DIM });
  const arc19 = path(ov, 'M848,720 C1010,720 1010,520 852,520', 'red', { w: 4 });
  const arcL19 = mono(world, 994, 604, 'longjmp', { size: 28, color: INK });
  const t17k = T('f17', '标准库') - 0.3, t17s = T('f17', 'setjmp') - 0.15, t17l = T('f17', 'longjmp') - 0.15;
  fadeIn(axL, t17k, { d: 0.3 }); draw(axis, t17k + 0.1, 0.6); ent(axis, -Infinity, 1, 1, 'const');
  hlC(codeM.rows[0], t17k, t17s - 0.1);
  hlC(codeM.rows[2], t17s, t17l - 0.1); hlC(codeM.rows[1], t17l, T('f18') - 0.2);
  const t18p = T('f18', '记下') - 0.2;
  hlC(codeM.rows[2], T('f18', '此刻') - 0.1, T('f19') - 0.2);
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
  [Fd1, Fd2, Fd3].forEach((fr, k) => fadeIn(fr.el, t20 + 0.46 + k * 0.17, { d: 0.35 }));
  pulse(Fd1.el, T('f20', '走进') - 0.1, 1.05, 0.5);
  const codeE1 = cb(RX, 190, 1210, 'c', [
    [162, '  lua_longjmp lj;'],
    [163, '  lj.status = LUA_OK;'],
    [164, '  lj.previous = L->errorJmp;  /* chain new error handler */'],
    [165, '  L->errorJmp = &lj;'],
    [166, '  LUAI_TRY(L, &lj, f, ud);  /* call \'f\' catching errors */'],
    [167, '  L->errorJmp = lj.previous;  /* restore old error handler */']], { size: 28 });
  fadeIn(codeE1.el, T('f20') + 0.5, { d: 0.4 });
  [1, 2, 3, 5].forEach((i) => dimTo(codeE1.rows[i], T('f20') + 0.9, DIMT));
  const t21 = T('f21'), t21a = t21 + 0.15, t21b = T('f21', '跳转点') - 0.2, t21c = T('f21', 'setjmp') - 0.2;
  hlC(codeE1.rows[0], t21a, t21b - 0.1);
  dimTo(codeE1.rows[0], t21b + 0.3, DIMT);
  const tab = h('div', 'abs', world); px(tab, 152, fy(3) + 6, 12, FH - 12); tab.style.background = INK;   /* 跳转点书签：安全在 SAFE.l=120 内 */
  pop(tab, t21b, { from: 1.5, g: 0.4 });
  hlF(Fd2, t21b + 0.1, t21c); hlF(Fd2, t21c, T('f23') - 0.3);
  const gl21 = gloss(world, { x: RX, y: 514, w: 1180, term: '跳转点', text: 'setjmp 在 C 栈上记下的位置，longjmp 一步跳回这里' });
  fadeIn(gl21, t21b + 0.5, { d: 0.35 });
  hlC(codeE1.rows[4], t21c, T('f22') - 0.3);
  dimTo(codeE1.rows[4], T('f22') - 0.1, DIMT);
  /* L->errorJmp → lj → 上一个跳转点（lEj / lPv 同一基线 y=668） */
  const t22 = T('f22'), t22a = T('f22', '挂到') - 0.2, t22b = T('f22', '上一个') - 0.25;
  const DL = disc(world, { x: 650, y: 630, d: 170, cls: 'c', text: 'lua_State' }); DL.firstChild.style.font = '500 28px/1.15 ' + MONO;
  const ljB = h('div', 'abs', world); px(ljB, 960, 680, 170, 70);
  css(ljB, { border: '2px solid ' + INK, background: PAGE, font: '500 30px/66px ' + MONO, color: INK, textAlign: 'center', boxSizing: 'border-box' }); ljB.textContent = 'lj';
  const pvB = h('div', 'abs', world); px(pvB, 1270, 670, 300, 90);
  css(pvB, { border: '2px dashed ' + ORBIT, background: PAGE, font: '400 28px/86px ' + SANS, color: DIM, textAlign: 'center', boxSizing: 'border-box' }); pvB.textContent = '上一个跳转点';
  const wL = wire(ov, [824, 715], [954, 715], { color: 'navy', w: 3 });
  const wP = wire(ov, [1134, 715], [1264, 715], { color: 'navy', w: 3 });
  const lEj = mono(world, 822, 668, 'errorJmp', { size: 28 }), lPv = mono(world, 1132, 668, 'previous', { size: 28 });
  fadeIn(DL, t22 - 0.3, { d: 0.35 });
  pulse(DL, T('f22', '解释器') - 0.1, 1.08, 0.5);
  dimTo(codeE1.rows[3], t22a - 0.3, 1); hlC(codeE1.rows[3], t22a, t22b - 0.1);
  fadeIn(ljB, t22a - 0.15, { d: 0.3 }); wireIn(wL, t22a, 0.45); fadeIn(lEj, t22a + 0.2, { d: 0.3 });
  dimTo(codeE1.rows[2], t22b - 0.3, 1); hlC(codeE1.rows[2], t22b, T('f23') - 0.3);
  fadeIn(pvB, t22b, { d: 0.3 }); wireIn(wP, t22b + 0.15, 0.45); fadeIn(lPv, t22b + 0.3, { d: 0.3 });
  const t23 = T('f23') - 0.3, t23c = T('f23', '调用') - 0.2;
  [DL, ljB, pvB, wL, wP, lEj, lPv].forEach((e) => fade(e, Tend('f23') - 0.3, 0.3));   /* 「上一个跳转点」在 f22 句末才出来：留到 f23 讲完 */
  [2, 3].forEach((i) => dimTo(codeE1.rows[i], t23, DIMT));
  dimTo(codeE1.rows[4], t23, 1); hlC(codeE1.rows[4], t23 + 0.35, T('f24') - 0.4);
  [Fan, Ff, Fg, Fh].forEach((fr, k) => dimTo(fr.el, t23c + k * 0.08, 1, 0.3));
  pulse(Fd3.el, t23c, 1.05, 0.5);
  [Fan, Ff, Fg, Fc, Fh, Fer].forEach((fr, k) => pulse(fr.el, t23c + 0.25 + k * 0.14, 1.05, 0.4));
  const t24 = T('f24') - 0.35;
  [codeE1.el, gl21].forEach((e) => fade(e, t24, 0.3));
  fadeIn(Fd4.el, t24 + 0.3, { d: 0.35 });
  [Ff, Fg, Fh].forEach((fr) => dimTo(fr.el, t24 + 0.1, DIMT));
  const chip = cell(world, { x: 380, y: fy(10) + 6, w: 112, h: 44, text: '"fail"' }); chip.style.borderColor = NAVY; chip.style.fontSize = '28px';
  pop(chip, T('f24', 'error') + 0.35, { from: 1.25, g: 0.4 });
  const codeE2 = cb(RX, 190, 1180, 'c', [
    [125, 'l_noret luaD_throw (lua_State *L, TStatus errcode) {'],
    [126, '  if (L->errorJmp) {  /* thread has an error handler? */'],
    [127, '    L->errorJmp->status = errcode;  /* set status */'],
    [128, '    LUAI_THROW(L, L->errorJmp);  /* jump to it */']], { size: 28 });
  fadeIn(codeE2.el, T('f24') + 0.2, { d: 0.4 });
  hlC(codeE2.rows[0], T('f24') + 0.7, T('f25') - 0.2);
  [1, 2, 3].forEach((i) => dimTo(codeE2.rows[i], T('f24') + 0.3, DIMT, 0.25));
  const t25a = T('f25', '最近') - 0.25, t25b = T('f25', 'longjmp') - 0.2;
  dimTo(codeE2.rows[1], t25a - 0.3, 1); hlC(codeE2.rows[1], t25a, t25a + 0.9);
  dimTo(codeE2.rows[2], t25a + 0.6, 1); hlC(codeE2.rows[2], t25a + 0.9, t25b - 0.1);
  dimTo(codeE2.rows[3], t25b - 0.3, 1); hlC(codeE2.rows[3], t25b, T('f26') - 0.3);
  hlF(Fd2, t25a, t25b - 0.1); pulse(Fd2.el, t25a, 1.05, 0.5);
  /* 「最近的那个跳转点」就是 f21 放下的那枚黑色书签：取出时它跳一下，落回时再跳一下，把红弧的终点和它连起来 */
  pulse(tab, T('f25', '跳转点') - 0.1, 1.6, 0.5);
  /* 宽阔走廊内的剧烈红色长跳转贝塞尔弧：从 luaD_throw（槽 11）一步飞回 luaD_rawrunprotected（槽 3） */
  const L25 = path(ov, 'M510,' + (fy(11) + 28) + ' C586,' + fy(9) + ' 586,' + fy(5) + ' 512,' + (fy(3) + 28), 'red', { w: 4 });
  wireIn(L25, t25b, 0.8); run(L25, t25b + 0.05, 0.8); sfx('whoosh', t25b, { g: 0.4 });
  const t26 = T('f26') - 0.2, t26a = T('f26', '落回') - 0.1, t26e = T('f26', '这一回') - 0.15, t26x = T('f26', '错误') - 0.1;
  fade(codeE2.el, t26, 0.3);
  const codeE3 = cb(RX, 190, 1210, 'c', [
    [166, '  LUAI_TRY(L, &lj, f, ud);  /* call \'f\' catching errors */'],
    [167, '  L->errorJmp = lj.previous;  /* restore old error handler */'],
    [168, '  L->nCcalls = oldnCcalls;'],
    [169, '  return lj.status;']], { size: 28 });
  fadeIn(codeE3.el, t26 + 0.15, { d: 0.4 });
  [1, 2, 3].forEach((i) => dimTo(codeE3.rows[i], t26 + 0.95, DIMT));
  hlC(codeE3.rows[0], t26a, t26e - 0.2);
  /* 被 longjmp 跨过的 C 帧（luaV_execute、C 函数、luaD_throw）：改成虚线幽灵轮廓「已越过」，避免栈列中出现突兀白洞 */
  [Fd3, Fc, Fd4].forEach((fr) => { ghostF(fr, t26a + 0.25, T('f35') - 0.5); dimTo(fr.el, t26a + 0.25, DIMT, 0.35); });
  [Ff, Fg, Fh].forEach((fr) => dimTo(fr.el, t26a + 0.25, 1));
  pulse(Fd2.el, t26a + 0.3, 1.05, 0.5); hlF(Fd2, t26a + 0.3, T('f27') - 0.3); pulse(tab, t26a + 0.3, 1.6, 0.5);
  const stL = mono(world, RX, 432, 'lj.status', { size: 28, color: INK });
  const stC = cell(world, { x: 750, y: 420, w: 230, h: 56, text: 'LUA_ERRRUN', cls: 'c' }); stC.style.fontSize = '28px';
  fadeIn(stL, t26e, { d: 0.3 }); pop(stC, t26e + 0.2, { from: 1.2, g: 0.4 });
  dimTo(codeE3.rows[3], t26x - 0.3, 1); hlC(codeE3.rows[3], t26x, T('f27') - 0.35);

  /* ── 第五段（f27–f32）：luaD_pcall 复原状态，pcall 返回 false 和错误对象 ── */
  const t27 = T('f27') - 0.35, t27s = T('f27', '状态') - 0.25;
  [codeE3.el, stL, stC].forEach((e) => fade(e, t27, 0.3));
  const codeF = cb(RX, 190, 1210, 'c', [
    [1091, '  if (l_unlikely(status != LUA_OK)) {  /* an error occurred? */'],
    [1092, '    L->ci = old_ci;'],
    [1093, '    L->allowhook = old_allowhooks;'],
    [1094, '    status = luaD_closeprotected(L, old_top, status);'],
    [1095, '    luaD_seterrorobj(L, status, restorestack(L, old_top));']], { size: 28 });
  fadeIn(codeF.el, t27 + 0.2, { d: 0.4 });
  [1, 2, 3, 4].forEach((i) => dimTo(codeF.rows[i], t27 + 0.95, DIMT));
  hlC(codeF.rows[0], T('f27') + 0.2, T('f28') - 0.15);
  /* L->ci 指针：紧贴在 SAFE.l=120 内（120..168），指向栈左缘 SX=172 */
  const ci = h('div', 'abs', world); px(ci, 120, fy(10) + 4, 48, 48);
  const ciL = h('span', '', ci, 'ci'); ciL.style.cssText = 'font:500 24px/48px ' + MONO + ';color:' + NAVY;
  const ciT = svg('svg', { width: 16, height: 20, viewBox: '0 0 20 24', style: 'display:block;position:absolute;left:32px;top:14px' }, ci);
  svg('path', { d: 'M2,2 L18,12 L2,22 Z', fill: NAVY }, ciT);
  fadeIn(ci, t27s, { d: 0.3 }); pulse(ci, t27s + 0.3, 1.25, 0.5);
  const t28 = T('f28'), t28a = T('f28', '退回') - 0.2;
  dimTo(codeF.rows[1], t28 - 0.25, 1); hlC(codeF.rows[1], t28 - 0.05, T('f29') - 0.4);
  to(ci, t28a, { top: (fy(1) + 4) + 'px', duration: 0.6, ease: 'power2.inOut' });
  [Fd3, Fan, Ff, Fg, Fc, Fh, Fer, Fd4].forEach((fr) => fade(fr.el, t28a + 0.6, 0.4));
  /* 帧退掉以后，错误对象不能悬在原来 error 帧的空位上：它跟着栈顶上移，停在 luaD_rawrunprotected 下面一格（槽 4），
     等 f30 被交给 __close、f31 放回栈上原来的位置 */
  to(chip, t28a + 1.0, { top: (fy(4) + 6) + 'px', duration: 0.55, ease: 'power2.inOut' });
  fade(L25, t28a + 0.6, 0.4);
  const t29 = T('f29') - 0.3, t29c = T('f29', '关闭') - 0.25;
  dimTo(codeF.rows[3], t29 - 0.1, 1); hlC(codeF.rows[3], t29 + 0.1, t29c);
  hlF(Fd1, t29c, T('f30') - 0.1);
  const stLbl = sans(world, 172, 524, '已退出的帧', { color: DIM });   /* 比原来下移 24px：上面槽 4 停着错误对象 */
  const strip3 = [0, 1, 2].map((i) => { const c = cell(world, { x: 172 + i * 100, y: 580, w: 92, h: 58, text: i === 1 ? 'n' : '' }); c.style.borderColor = NAVY; return c; });
  const DClo = disc(world, { x: 195, y: 724, d: 158, text: '<span class="v">闭包</span>' });
  DClo.style.flexDirection = 'column'; DClo.style.gap = '6px';
  const uvC = h('span', '', DClo);
  css(uvC, { display: 'inline-block', width: 64, height: 40, border: '2px solid ' + PAGE, color: PAGE, font: '500 28px/36px ' + MONO, textAlign: 'center', boxSizing: 'border-box' });
  /* 开放上值连线：从 DClo 顶部圆缘出发，DClo 右缘 353 与右侧 chip(x=380) 保持 27px 净空 */
  const wUV = path(ov, 'M274,722 L304,644', 'navy', { w: 3 });
  const uvL = sans(world, 314, 670, '开放上值', { color: DIM });
  [stLbl, ...strip3, DClo, wUV, uvL].forEach((e, i) => fadeIn(e, t29 + i * 0.05, { d: 0.3 }));
  fade(wUV, t29c + 0.25, 0.3); fade(uvL, t29c + 0.3, 0.3);   /* 上值在 t29c+0.35 关进闭包：连线与「开放上值」在那一刻才退（也够 2.3 秒读完） */
  keyed(uvC).at(t29c + 0.35, { html: 'n' });
  pulse(DClo, t29c + 0.35, 1.1, 0.45); sfx('tick', t29c + 0.35, { g: 0.4 });
  [stLbl, ...strip3].forEach((e) => dimTo(e, t29c + 0.3, DIMT));
  const t30 = T('f30') - 0.3, t30c = T('f30', 'close') - 0.3;
  dimTo(DClo, t30, DIMT);
  /* 同轴锚定的 <close> → __close 挂钩卡（全部严格对齐中心线 y = 644） */
  const pillD = pillAt(1140, 612, 'res <close>', 220, 64);
  const DD2 = slab3d(world, { x: 1430, y: 612, w: 180, h: 64, d: 10, theme: 'navy', text: '__close', size: 30 });
  const wPD = wire(ov, [1364, 644], [1424, 644], { color: 'navy', w: 3 });
  const callD = path(ov, 'M1680,644 L1624,644', 'red', { w: 4 });
  fadeIn(pillD, t30, { d: 0.3 }); fadeIn(DD2.el, t30 + 0.1, { d: 0.3 }); wireIn(wPD, t30 + 0.2, 0.4);
  to(chip, t30c, { left: '1684px', top: '622px', duration: 0.6, ease: 'power2.inOut' });
  wireIn(callD, t30c + 0.6, 0.35); pulse(DD2.el, t30c + 0.95, 1.12, 0.5);
  hlF(Fd1, t30c + 0.6, T('f31') - 0.2);
  const t31 = T('f31') - 0.2, t31m = T('f31', '放回') - 0.25;
  fade(callD, t31, 0.25);
  dimTo(codeF.rows[3], t31 - 0.05, DIMT); dimTo(codeF.rows[4], t31 - 0.05, 1); hlC(codeF.rows[4], t31 + 0.05, T('f32') - 0.3);
  opq(chip, { t: t31m - 0.3, a1: 0.02, d: 0.25 });
  to(chip, t31m - 0.02, { left: '380px', top: (fy(0) + 6) + 'px', duration: 0.01 });
  opq(chip, { t: t31m, a0: 0.02, a1: 1, d: 0.3 }); pulse(chip, t31m + 0.4, 1.2, 0.45);
  const t32 = T('f32') - 0.3, t32f = T('f32', 'false') - 0.2, t32e = T('f32', '错误对象') - 0.15;
  [pillD, DD2.el, wPD].forEach((e) => fade(e, t32 - 0.1, 0.3));
  [0, 1, 4].forEach((i) => dimTo(codeF.rows[i], t32, DIMT));
  const codeB = cb(RX, 470, 1200, 'c', [
    [466, '    lua_pushboolean(L, 0);  /* first result (false) */'],
    [467, '    lua_pushvalue(L, -2);  /* error message */'],
    [468, '    return 2;  /* return false, msg */']], { size: 28 });
  fadeIn(codeB.el, t32 + 0.1, { d: 0.35 });
  HUD.push([t32, 'lbaselib.c']);
  hlC(codeB.rows[0], t32f, t32e - 0.1); hlC(codeB.rows[1], t32e, Tend('f32') + 0.2);
  const fC = cell(world, { x: 276, y: fy(0) + 6, w: 96, h: 44, text: 'false' }); fC.style.borderColor = NAVY; fC.style.fontSize = '28px';
  pop(fC, t32f, { from: 1.25, g: 0.4 });
  const tmF = term(world, { x: RX, y: 780, w: 900, size: 40 });
  const oF = tmF.out(tabs(OUT[2]), t32e + 0.45); ent(oF, t32e + 0.45, 0.01, 1, 'lin');
  pulse(Fpc.el, Tend('f32') - 0.45, 1.06, 0.5);
  [Fd1, Fd2].forEach((fr) => fade(fr.el, Tend('f32') - 0.15, 0.35)); fade(tab, Tend('f32') - 0.15, 0.3);
  to(ci, Tend('f32') - 0.2, { top: (fy(0) + 4) + 'px', duration: 0.5, ease: 'power2.inOut' });

  /* ── 第六段（f33–f36）：C++ 分支、正常离开作用域、longjmp 跨过的只有 C 栈 ── */
  const t33 = T('f33') - 0.35, t33a = T('f33', '同样') - 0.2, t33b = T('f33', '换成') - 0.3, t33c = T('f33', 'try') - 0.2;
  /* tmF / oF 随 f32 结束干净退场，绝不泄漏到 f33–f36 */
  [codeF.el, codeB.el].forEach((e) => fade(e, t33, 0.3));
  [tmF.el, oF].forEach((e) => fade(e, t33 + 0.6, 0.3));            /* 回显在下方，与 f33 的代码不同位：多留 0.6 秒读完 */
  HUD.push([t33, 'ldo.c']);
  const capG = mono(world, RX, 170, 'ldo.c 103–105', { size: 28, color: KEY });
  const codeG1 = cb(RX, 216, 1210, 'c', [[103, '/* ISO C handling with long jumps */'], [104, '#define LUAI_THROW(L,c)\t\tlongjmp((c)->b, 1)'], [105, '#define LUAI_TRY(L,c,f,ud)\tif (setjmp((c)->b) == 0) ((f)(L, ud))']], { ln: false, tab: 4, size: 28 });
  fadeIn(capG, t33 + 0.15, { d: 0.3 }); fadeIn(codeG1.el, t33 + 0.2, { d: 0.35 });
  pulse(codeG1.rows[1], t33a, 1.03, 0.5); pulse(codeG1.rows[2], t33a + 0.2, 1.03, 0.5);
  hlC(codeG1.rows[2], t33a, t33b - 0.1);
  const codeG2 = cb(RX, 400, 1000, 'c', [
    [78, '/* C++ exceptions */'],
    [79, '#define LUAI_THROW(L,c)\t\tthrow(c)'],
    [82, '  try {'],
    [83, '    f(L, ud);  /* call function protected */']]);
  fadeIn(codeG2.el, t33b, { d: 0.35 });
  hlC(codeG2.rows[2], t33c, T('f34') - 0.4); hlC(codeG2.rows[1], T('f33', 'throw') - 0.15, T('f34') - 0.4);
  const t34 = T('f34') - 0.35, t34c = T('f34', 'close') - 0.25, t34n = T('f34', '同样') - 0.25, t34a = T('f34') + 0.25;
  [capG, codeG1.el, codeG2.el].forEach((e) => fade(e, t34, 0.3));
  HUD.push([t34, 'lfunc.c']);
  // r11：行号与 lfunc.c 原文对齐（luaF_close 循环体 234–236，原 233–235 整体少 1）
  const codeL = cb(RX, 190, 1210, 'c', [
    [234, '    StkId tbc = L->tbclist.p;  /* get variable index */'],
    [235, '    poptbclist(L);  /* remove it from list */'],
    [236, '    prepcallclosemth(L, tbc, status, yy);  /* close variable */']], { size: 28 });
  fadeIn(codeL.el, t34 + 0.15, { d: 0.35 });
  [0, 1].forEach((i) => dimTo(codeL.rows[i], t34 + 0.5, DIMT));
  hlC(codeL.rows[2], t34c, T('f35') - 0.4);
  /* 正常离开作用域：同轴锚定 <close> → __close 挂钩卡（严格对齐中心线 y = 600） */
  const scope = h('div', 'abs', world); px(scope, 1100, 524, 290, 152); css(scope, { border: '2px dashed ' + ORBIT, boxSizing: 'border-box' });
  const scopeL = sans(world, 1100, 478, '作用域', { color: DIM });
  const pillN = pillAt(1130, 568, 'res <close>', 230, 64);
  const DN = slab3d(world, { x: 1440, y: 568, w: 180, h: 64, d: 10, theme: 'navy', text: '__close', size: 30 });
  const nilC = cell(world, { x: 1684, y: 578, w: 116, h: 44, text: 'nil' }); nilC.style.borderColor = NAVY; nilC.style.fontSize = '28px';
  const wPN = wire(ov, [1364, 600], [1434, 600], { color: 'navy', w: 3 });
  const callN = path(ov, 'M1680,600 L1634,600', 'red', { w: 4 });
  fadeIn(scope, t34a, { d: 0.3 }); fadeIn(scopeL, t34a + 0.05, { d: 0.3 }); fadeIn(pillN, t34a + 0.1, { d: 0.3 });
  fadeIn(DN.el, t34n, { d: 0.3 }); wireIn(wPN, t34n + 0.15, 0.4);
  pop(nilC, t34n + 0.6, { from: 1.25, g: 0.35 }); wireIn(callN, t34n + 0.85, 0.35);
  const t35 = T('f35') - 0.35, t35a = T('f35', '跨过') - 0.25, t35c = T('f35', 'C') - 0.2;
  [codeL.el, scope, scopeL, pillN, DN.el, nilC, wPN, callN, stLbl, ...strip3, DClo, fC, chip, ci].forEach((e) => fade(e, t35, 0.3));
  HUD.push([t35, 'ldo.c']);
  again(capM, t35 + 0.1); again(codeM.el, t35 + 0.15);
  [0, 2].forEach((i) => dimTo(codeM.rows[i], t35 + 0.3, DIMT));
  hlC(codeM.rows[1], t35a, T('f36') - 0.3);
  /* f35–f36 完整复原全部调用栈（含 Fd1 槽 2 与 Fd2 槽 3），让 tab 与红色贝塞尔 L25 精准落到 luaD_rawrunprotected */
  [Fd1, Fd2, Fd3, Fan, Ff, Fg, Fc, Fh, Fer, Fd4].forEach((fr, k) => again(fr.el, t35 + 0.12 + k * 0.04, 0.3));
  [Fan, Ff, Fg, Fh].forEach((fr) => opq(fr.el, { t: t35 + 1.05, a0: 1, a1: DIMT, d: 0.4 }));
  again(tab, t35 + 0.3); again(L25, t35 + 0.3, 0.3);
  run(L25, t35a + 0.1, 0.8);
  [Fd3, Fc].forEach((fr) => { ghostF(fr, t35c, Infinity); dimTo(fr.el, t35c, DIMT); });
  const t36 = T('f36') - 0.2, t36a = T('f36', '半路') - 0.25, t36b = T('f36', '它') - 0.25;
  dimTo(codeM.rows[1], t36, DIMT); opq(capM, { t: t36, a0: 1, a1: DIMT, d: 0.4 });
  [Fan, Ff, Fg, Fh].forEach((fr, k) => { dimTo(fr.el, t36a - 0.3 + k * 0.05, 1, 0.3); pulse(fr.el, t36a + 0.15 + k * 0.12, 1.05, 0.45); });
  const yL = mono(world, RX, 420, 'lua_yieldk', { size: 28, color: INK });
  const codeY = cb(RX, 460, 1100, 'c', [[1021, '  L->status = LUA_YIELD;'], [1031, '    luaD_throw(L, LUA_YIELD);']]);
  fadeIn(yL, t36 + 0.1, { d: 0.3 }); fadeIn(codeY.el, t36 + 0.2, { d: 0.35 });
  hlC(codeY.rows[0], t36a, t36b - 0.1); hlC(codeY.rows[1], t36b, Infinity);
  pulse(Fd4.el, t36b + 0.1, 1.06, 0.5);

  HUD.sort((a, b) => a[0] - b[0]).forEach(([t, n]) => hudFile(t, n));
  world.appendChild(ov);
});
