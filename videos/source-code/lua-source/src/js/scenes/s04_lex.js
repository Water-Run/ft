// lex：第 04 章「读入与记号」。
// 主画面：一条「读入 → 记号」的流水线，常驻在画面中带。
//   上面一整行是读入缓冲——十六个方格，一个字符一格；读入头像一根针在格子上走过，
//   读过的字符填成实心深蓝（一个字符被读入 = 一次状态改变），右边一排记号牌随切随长：
//   上排是种类（TK_LOCAL、TK_INT……），下排是它带的值。记号刚被切出来时牌面是实心深蓝底白字（此刻正在讲），
//   讲过的那个牌子退回浅紫 #D0D0FF。
// 上带：源码原文——lua.h 的标记、ldo.c 的第一个字节、lzio.h 的缓冲、llex.h 的枚举与记号结构、llex.c 的读法。
//       正在讲的那一行垫实心深蓝带，左边一根海军蓝指针跟着它走。
// 下带：词法分析与记号的注解、记号的两部分、extra 字节、global 的兼容处理。
// 事实：FACTS F11、P05、P09–P11、Q02；
//       lua.h:31–32、ldo.c:1139–1140、ldo.c:1148–1150、lzio.h:20、lzio.h:56–59、
//       llex.h:32–37、llex.h:45–46、llex.h:49–53、llex.h:56–59、
//       llex.c:79–83、llex.c:191–195、llex.c:264–271、llex.c:467–492、llex.c:566–571、llex.c:588–593、llex.c:599–603；
//       DATA.chapters.lex 的程序与真实回显。
if (!document.getElementById('lex-style')) {
  const st = document.createElement('style');
  st.id = 'lex-style';
  st.textContent = [
    '.lx-mid { position:absolute; font:500 34px/1.25 "Inter","Sans SC"; color:#000080; white-space:nowrap; }',
    '.lx-hx { display:inline-block; font:500 34px/1.25 "Inter","Sans SC"; color:#000080; white-space:nowrap; vertical-align:top; }',
    '.lx-note { position:absolute; font:500 30px/1.3 "Inter","Sans SC"; color:#5A5A5A; white-space:nowrap; }',
    '.lx-key { position:absolute; font:500 30px/1.2 "Mono","Sans SC"; color:#000080; white-space:pre; }',
    '.lx-lua { position:absolute; font:500 84px/1.15 "Mono","Sans SC"; color:#000080; white-space:pre; padding:4px 20px; }',
    '.lx-lua span { position:relative; }',
    '.lx-lua .cm { color:#525766; font-style:italic; }',
    '.lx-lbar { position:absolute; width:7px; background:#000080; }',
    '.lx-hrow { position:absolute; white-space:nowrap; }',
    '.lx-hrow.flex { display:flex; justify-content:space-between; align-items:baseline; }',
    '.lx-hrow > span { display:inline-block; vertical-align:top; }',
    '.lx-cell { display:inline-block; position:relative; box-sizing:border-box; width:100px; height:96px; border:2px solid #B8BCD0; background:#FFFFFF; text-align:center; font:500 44px/90px "Mono","Sans SC"; color:#000080; vertical-align:top; }',
    '.lx-cell .v { position:relative; }',
    '.lx-cell.dim { color:#5A5A5A; }',
    '.lx-cell.cur { color:#5A5A5A; }',
    '.lx-chip { position:absolute; box-sizing:border-box; border:2px solid #B8BCD0; border-top:5px solid #000080; background:#F6F7FC; text-align:center; white-space:nowrap; padding-top:8px; }',
    '.lx-chip .t { position:relative; display:inline-block; font:500 30px/1.2 "Mono","Sans SC"; color:#5A5A5A; }',
    '.lx-chip .v { position:relative; display:inline-block; font:500 40px/1.25 "Mono","Sans SC"; color:#000080; }',
    // 此刻正在讲 = 实心深蓝底 + 白字；已经讲过 = 柔和淡紫 #E6E8FA（告别刺眼大面积色块）。
    // 状态挂在 data-state 上（不是 class）：keyed() 会把 className 复位，挂在属性上才不会被它抹掉
    '.lx-chip[data-state="now"] { background:#000080; border-color:#000080; }',
    '.lx-chip[data-state="now"] .t, .lx-chip[data-state="now"] .v, .lx-chip[data-state="now"] .lx-lgk, .lx-chip[data-state="now"] .lx-lgv { color:#FFFFFF; }',
    '.lx-chip[data-state="done"] { background:#E6E8FA; border-color:#7B80C0; border-top-color:#000080; }',
    '.lx-chip[data-state="done"] .t, .lx-chip[data-state="done"] .v, .lx-chip[data-state="done"] .lx-lgk, .lx-chip[data-state="done"] .lx-lgv { color:#000080; }',
    '.lx-ptr { position:absolute; width:0; height:0; border-top:13px solid transparent; border-bottom:13px solid transparent; border-left:17px solid #000080; }',
    '.lx-needle { position:absolute; width:10px; background:#000080; }',
    '.lx-strip { position:absolute; white-space:nowrap; font:500 28px/80px "Mono","Sans SC"; }',
    '.lx-strip .sc { display:inline-block; box-sizing:border-box; width:44px; height:84px; border:2px solid #000080; background:#FFFFFF; color:#000080; text-align:center; vertical-align:top; }',
    '.lx-ntip { position:absolute; width:0; height:0; border-left:11px solid transparent; border-right:11px solid transparent; border-bottom:16px solid #000080; }',
    '.term .out.lx-out { font-size:36px; }',
    '.lx-lg { display:inline-block; font:500 28px/1.35 "Inter","Sans SC"; }',
    '.lx-lgk { font:500 30px/1.25 "Mono","Sans SC"; color:#000080; margin-right:14px; }',
    '.lx-lgv { font:500 28px/1.35 "Inter","Sans SC"; color:#5A5A5A; }',
  ].join('\n');
  document.head.appendChild(st);
}

scene('lex', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  cam.cut(s.start, { x: 960, y: 540, z: 1 });

  const V = DATA.chapters.lex, OUT = V.runs[0].out;
  const NAVY = '#000080', PAST = '#D0D0FF', PASTBD = '#7B7BD0';

  // ── 补间小工具：起点写死，画面只由时刻决定 ──
  const tf = (e, t, a, b) => tl.fromTo(e, a, { ...b, immediateRender: false }, t);
  const DIMA = DIMT;                       // 退到半格：此刻不是正在讲的那一处
  const fin = (e, t, d = 0.35) => tl.fromTo(e, { autoAlpha: 0, y: 0 }, { autoAlpha: 1, y: 0, duration: d, ease: 'power3.out', immediateRender: true }, t);
  const inDim = (e, t, d = 0.35) => tl.fromTo(e, { autoAlpha: 0, y: 0 }, { autoAlpha: DIMA, y: 0, duration: d, ease: 'power3.out', immediateRender: true }, t);
  const fout = (e, t, d = 0.35, from = 1) => tf(e, t, { opacity: from }, { opacity: 0, duration: d, ease: 'power1.in' });
  const spot = (e, t0, t1) => {
    tf(e, t0, { opacity: DIMA }, { opacity: 1, duration: 0.25, ease: 'power1.out' });
    if (t1 != null) tf(e, t1, { opacity: 1 }, { opacity: DIMA, duration: 0.3, ease: 'power1.in' });
    return e;
  };
  // 轻轻一跳：提醒观众「就是这里」
  const pulse = (e, t, k = 1.05) => {
    tf(e, t, { scale: 1 }, { scale: k, duration: 0.25, ease: 'power2.out' });
    tf(e, t + 0.28, { scale: k }, { scale: 1, duration: 0.3, ease: 'power2.in' });
  };

  // ── 深蓝高亮条：亮起与退回都是阶跃（画面是 t 的纯函数）──
  // 底色与字色必须同时换：淡入淡出会经过「半深蓝」，白字压在上面只有 2:1；
  // 条退到一半时字已经变回灰色，灰字压在深蓝上同样只有 2:1。
  const barWin = (el, wins) => {
    if (!el._bar) { el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild); }
    const b = el._bar;
    F((t) => {
      let on = false, wa = 0, wc = 0;
      for (const [a, e] of wins) if (t >= a && t < e) { on = true; wa = a; wc = e; break; }
      if (on && effOp(el) < BARGATE) on = false;   // 宿主被压淡时条不亮：条必须永远是实心深蓝
      if (b.style.opacity !== (on ? '1' : '0')) b.style.opacity = on ? '1' : '0';
      if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
      if (on) softenCode(b, t, wa, wc);
    });
    return el;
  };
  // 同一行可以有多段时间窗：窗口表放在一个数组里，补间只注册一次
  const BANDW = new Map();
  const band = (el, t0, t1) => {
    let w = BANDW.get(el);
    if (!w) { w = []; BANDW.set(el, w); barWin(el, w); }
    w.push([t0, t1]);
    return el;
  };

  // ── 「此刻正在讲」的对象：实心深蓝底 + 白字；讲过后退回浅紫 ──
  // （亮度与文字颜色都由时刻直接算出，倒着跳播与顺着播的画面一致）
  const LIT = [];
  const LITMAP = new Map();
  const lit = (el, t0, t1) => {
    let r = LITMAP.get(el);
    if (!r) {
      const kids = [];
      el.querySelectorAll('.v, .t, .cm, .lgk, .lgv').forEach((k) => kids.push({ el: k, c: k.style.color }));
      r = { el, wins: [], st: null, kids,
        bg: el.style.background, bc: el.style.borderColor, co: el.style.color };
      LITMAP.set(el, r); LIT.push(r);
    }
    r.wins.push([t0, t1 == null ? Infinity : t1]);
    return el;
  };
  F((t) => {
    for (const r of LIT) {
      let now = false, past = false;
      for (const [a, b] of r.wins) { if (t >= a && t < b) now = true; else if (t >= b) past = true; }
      // 条必须实心：宿主还没淡入到位（自己的不透明度 < BARGATE）时不算「正在讲」，条不亮；
      // 宿主一到位条立刻亮。宿主若在窗口里始终没到 BARGATE，条就不亮 —— 由测量保证没有这种漏亮。
      if (now && effOp(r.el) < BARGATE) now = false;
      const st = now ? 'now' : (past ? 'done' : '');
      if (r.st === st) continue;
      r.st = st;
      const e = r.el;
      e.style.background = st === 'now' ? NAVY : st === 'done' ? PAST : r.bg;
      e.style.borderColor = st === 'now' ? NAVY : st === 'done' ? PASTBD : r.bc;
      e.style.color = st === 'now' ? '#FFFFFF' : st === 'done' ? NAVY : r.co;
      for (const k of r.kids) k.el.style.color = st === 'now' ? '#FFFFFF' : st === 'done' ? NAVY : k.c;
    }
  });

  // ── 记号牌与图例牌的状态：'' 空 / 'now' 正在讲 / 'done' 讲过了 ──
  const CLS = new Map();
  const clsState = (el, t, st) => {
    let a = CLS.get(el); if (!a) { a = []; CLS.set(el, a); }
    a.push({ t, st });
    return el;
  };
  F((t) => {
    for (const [el, frames] of CLS) {
      let st = '', best = -Infinity;
      for (const f of frames) if (f.t <= t && f.t >= best) { best = f.t; st = f.st; }
      if (el.dataset.state !== st) el.dataset.state = st;
    }
  });

  // ── 版面 ──
  const AY = 176, ROWH = 45;              // 上带：代码块顶（每行 45px）
  const HY = 500;                          // 中带：读入缓冲的抬头
  const BY = 542, BH = 96, CWD = 100, N = 16, BX = 120;
  const TY2 = 668;                         // 中带：记号的抬头
  const TY = 710, CHW = 310, CHH = 104, CHG = 25;
  const CY = 832, ITY = 866;               // 下带：注解与图示（整带上移 12px，格底 950 正好压在下界上）

  // ── 指针：跟着正在讲的那一行走（海军蓝；红只表示控制流）──
  // 计划表登记完之后按时刻排一次；相邻两段（间隔 ≤ PTR_GAP）并成一段：
  // 段内指针一直亮着，只在窗口起点之间滑动；段首淡入、段尾淡出。
  // 不并段的话，两段之间那 0.05–0.6 秒的缝会让指针掉到 0 再回来（一两帧的闪）。
  const PTR_GAP = 0.65;
  const ptrPlan = [];
  let ptrSegs = null;
  const getPtrSegs = () => {
    if (ptrSegs) return ptrSegs;
    const s = ptrPlan
      .map((p) => ({ t: p.t, until: p.until == null ? Infinity : p.until, x: p.x, y: p.y }))
      .sort((a, b) => a.t - b.t);
    ptrSegs = [];
    for (const p of s) {
      const last = ptrSegs[ptrSegs.length - 1];
      if (last && p.t - last.until <= PTR_GAP) {
        if (p.until > last.until) last.until = p.until;
        last.wps.push(p);
      } else ptrSegs.push({ t: p.t, until: p.until, wps: [p] });
    }
    return ptrSegs;
  };
  const ptr = h('div', 'lx-ptr', world);
  px(ptr, 94, 200);
  ptr.style.opacity = 0;
  ptr.dataset.name = '指针';

  // ── 代码块：继承全局 .code .row.hlon（lua.org 淡紫选区 + 10px 深蓝轨 + 深蓝反白行号徽标）──
  const mkCode = (lines, x, y, w) => {
    const blk = code(world, { x, y, w, lines, kind: 'c', size: 30 });
    blk.x = x; blk.y = y;
    return blk;
  };
  // idx = 这块代码马上要聚焦的那一行：它不参与「整块压淡」，保持不透明，
  // 这样高亮条在 focus 的时刻就能立刻亮（否则那一行要先暗到 DIMA 再提亮，0.5 秒里来回一次）
  const showCode = (blk, t, idx) => {
    fin(blk.el, t, 0.4);
    const others = blk.rows.filter((r, j) => j !== idx);
    if (others.length) tf(others, t + 0.02, { opacity: 1 }, { opacity: DIMA, duration: 0.15 });
    blk.rows.forEach((r, j) => { r._lit = j === idx; });
  };
  const hideCode = (blk, t) => { fout(blk.el, t, 0.4); };
  const focus = (blk, i, t0, t1) => {
    blk.rows.forEach((r, j) => {
      if (j === i) {
        if (!r._lit) { r._lit = true; tf(r, t0 - 0.02, { opacity: DIMA }, { opacity: 1, duration: 0.25, ease: 'power1.out' }); }
      } else if (r._lit) {
        r._lit = false;
        tf(r, t0 - 0.02, { opacity: 1 }, { opacity: DIMA, duration: 0.25, ease: 'power1.out' });
      }
    });
    band(blk.rows[i], t0, t1);
    ptrPlan.push({ t: t0, until: t1, x: blk.x - 27, y: blk.y + 14 + i * ROWH + (ROWH - 26) / 2 });
  };

  // ── 中带：读入缓冲（一行十六格）──
  const LINES = {
    A: 'local while = 1',
    B: '1--[[ 注释 ]]+2',
    C: '0x10 1e2 7 // 2',
    D: 'local while',
    E: 'local global = 5',
  };
  const BUF = [
    { t: T('x11') + 0.3, k: 'A' },
    { t: T('x24') + 0.4, k: 'B' },
    { t: T('x28') + 0.2, k: 'C' },
    { t: T('x31') + 0.3, k: 'D' },
    { t: T('x46') + 0.3, k: 'E' },
  ];
  const READ = [
    ['A', T('x12') + 0.25, 1], ['A', T('x12') + 0.85, 2], ['A', T('x12') + 1.45, 3], ['A', T('x12') + 2.05, 4],
    ['A', T('x12') + 2.65, 5],
    ['A', T('x15') + 0.25, 5], ['A', T('x15') + 1.35, 11], ['A', T('x15') + 2.45, 13], ['A', T('x15') + 3.55, 15],
    ['B', T('x26') + 0.2, 1], ['B', T('x26') + 1.46, 12], ['B', T('x26') + 2.54, 13],
    ['C', T('x29') + 0.2, 4], ['C', T('x29') + 1.5, 5], ['C', T('x29') + 2.4, 6], ['C', T('x29') + 3.4, 7], ['C', T('x29') + 4.3, 8],
    ['C', T('x30') + 0.2, 10], ['C', T('x30') + 0.8, 12], ['C', T('x30') + 1.4, 14],
    ['D', T('x31') + 1.4, 3], ['D', T('x32') + 0.9, 5], ['D', T('x32') + 1.4, 11],
    ['E', T('x46') + 0.9, 5], ['E', T('x46') + 1.5, 12],
    ['E', T('x47') - 0.6, 14], ['E', T('x47') + 0.55, 16],
  ];
  const hdr = h('div', 'abs lx-hrow flex', world); px(hdr, BX, HY, N * CWD);
  const hdrLab = h('span', 'lx-hx', hdr, '读入缓冲');
  const hdrCtr = h('span', 'lx-hx', hdr, '');
  hdrCtr.style.fontFamily = '"Mono", "Sans SC"';
  const bufRow = h('div', 'abs lx-hrow', world); px(bufRow, BX, BY, N * CWD);
  const cells = [];
  for (let i = 0; i < N; i++) {
    const c = h('span', 'lx-cell', bufRow);
    const v = h('span', 'v', c);
    cells.push({ c, v });
  }
  const needle = h('div', 'lx-needle', world); px(needle, BX - 4, BY, 6, BH);
  needle.style.opacity = 0;
  needle.dataset.name = '读入头';
  const ntip = h('div', 'lx-ntip', world); px(ntip, BX + 39, BY + BH + 4, 22, 16);
  ntip.style.opacity = 0;
  ntip.dataset.name = '读入头尖';

  // ── 中带：记号（一排五块牌子）──
  const hdr2 = h('div', 'abs lx-hrow flex', world); px(hdr2, BX, TY2, N * CWD);
  h('span', 'lx-hx', hdr2, '记号');
  const hdr2Ctr = h('span', 'lx-hx', hdr2, '');
  hdr2Ctr.style.fontFamily = '"Mono", "Sans SC"';
  // 字符与记号不一一对应。两处都固定单位和读数的位置，归零时也能看出二者的区别。
  const readout = (host, label, unit) => {
    css(host, { display: 'flex', gap: '14px', alignItems: 'baseline' });
    h('span', '', host, label);
    const value = h('b', '', host);
    css(value, { minWidth: '2ch', textAlign: 'right' });
    const suffix = h('span', '', host, unit);
    return (n, total) => {
      value.textContent = String(n);
      if (total != null) suffix.textContent = '/ ' + total + ' ' + unit;
    };
  };
  const readChars = readout(hdrCtr, '已读', '字符');
  const tokenCount = readout(hdr2Ctr, '切出', '个');
  const chipEls = [];
  for (let i = 0; i < 5; i++) {
    const e = h('div', 'abs lx-chip', world);
    px(e, BX + i * (CHW + CHG), TY, CHW, CHH);
    e.style.opacity = 0;
    chipEls.push(e);
  }
  const chipIn = (e, t) => tf(e, t, { opacity: DIMA, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.5)' });
  const chipOut = (e, t) => tf(e, t, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.92, duration: 0.25, ease: 'power1.in' });
  const tokCount = [];
  const chipLive = [false, false, false, false, false];
  const putTok = (i, t, kind, val) => {
    keyed(chipEls[i]).at(t, { html: '<span class="t">' + esc(kind) + '</span><br><span class="v">' + esc(val) + '</span>' });
    chipIn(chipEls[i], t + 0.05);
    clsState(chipEls[i], t + 0.05, 'now');
    for (let j = 0; j < chipEls.length; j++) if (j !== i && chipLive[j]) clsState(chipEls[j], t + 0.05, 'done');
    chipLive[i] = true;
    tokCount.push([t + 0.05, i + 1]);
    sfx('pop', t + 0.05, { g: 0.4 });
  };
  const clearToks = (t) => {
    chipEls.forEach((e, i) => {
      keyed(e).at(t, { html: '' });
      if (chipLive[i]) { chipLive[i] = false; chipOut(e, t); clsState(e, t, 'done'); }
    });
    tokCount.push([t, 0]);
  };

  // 画面只由时刻决定：缓冲里是哪一行、读到第几个字符、针在哪儿、指针在哪儿，都按时刻算出来
  F((t) => {
    let k = 'A';
    for (const b of BUF) if (t >= b.t) k = b.k;
    let n = 0;
    for (const e of READ) if (e[0] === k && t >= e[1]) n = e[2];
    const s = LINES[k];
    const live = t >= BUF[0].t;
    const idx = n > 0 ? Math.min(n - 1, s.length - 1) : 0;
    for (let i = 0; i < N; i++) {
      const c = cells[i];
      const ch = !live || i >= s.length ? '' : (s[i] === ' ' ? '·' : s[i]);
      if (c.v.textContent !== ch) c.v.textContent = ch;
      const op = ch ? '1' : '0';
      if (c.c.style.opacity !== op) c.c.style.opacity = op;
      // 刚刚读到的当前字符实心深蓝反白，之前已读的字符退为柔和淡紫，未读保持冷白
      const isCur = live && n > 0 && i === n - 1;
      const isPast = live && i < n - 1;
      const bg = isCur ? NAVY : isPast ? '#C8CCFF' : '#FFFFFF';
      if (c.c.style.background !== bg) c.c.style.background = bg;
      const bc = isCur ? NAVY : isPast ? '#7B80C0' : '#B8BCD0';
      if (c.c.style.borderColor !== bc) c.c.style.borderColor = bc;
      const co = isCur ? '#FFFFFF' : (ch ? NAVY : '#A8A8A8');
      if (c.c.style.color !== co) c.c.style.color = co;
    }
    // 读入头停在「下一个要读的字符」前面（两个记号各自按时刻定位，互不影响）
    const head = n > 0 ? n : 0;
    const nl = (BX + head * CWD - 4) + 'px';
    if (needle.style.left !== nl) needle.style.left = nl;
    const tl2 = (BX + head * CWD - 8) + 'px';
    if (ntip.style.left !== tl2) ntip.style.left = tl2;
    hdrCtr.style.visibility = live ? 'visible' : 'hidden';
    if (live) readChars(n, s.length);
    let tc = 0;
    for (const e of tokCount) if (t >= e[0]) tc = e[1];
    tokenCount(tc);
    // 指针：走到正在讲的那一行
    const segs = getPtrSegs();
    let seg = null;
    for (const g of segs) if (t >= g.t) seg = g;
    if (!seg || t >= seg.until) {
      if (ptr.style.opacity !== '0') ptr.style.opacity = '0';
    } else {
      let prev = null, cur = null;
      for (const w of seg.wps) if (t >= w.t) { prev = cur; cur = w; }
      let x = cur.x, y = cur.y;
      if (prev) {
        const kk = Math.min(1, (t - cur.t) / 0.35);
        const ee = 1 - Math.pow(1 - kk, 3);
        x = prev.x + (cur.x - prev.x) * ee;
        y = prev.y + (cur.y - prev.y) * ee;
      }
      ptr.style.left = x.toFixed(1) + 'px';
      ptr.style.top = y.toFixed(1) + 'px';
      const a = Math.max(0, Math.min(1, (t - seg.t) / 0.25, (seg.until - t) / 0.25));
      const o = a.toFixed(2);
      if (ptr.style.opacity !== o) ptr.style.opacity = o;
    }
  });

  // ══ A：三行源码与终端里的真实回显（x1–x6）══
  hudFile(T('x1'), 'c05_lex.lua');
  sfx('tick', T('x4') + 0.2, { g: 0.26, p: -0.35 });
  const SRC = [
    { y: 190, html: '<span>local </span><span class="kw"><span>while</span></span><span> = 1</span>' },
    { y: 330, html: '<span>local global = 5</span>' },
    { y: 470, html: '<span>local a = 1</span><span class="cm">--[[ 注释 ]]</span><span>+2</span>' },
  ];
  const srcEls = SRC.map((s) => {
    const bar = h('div', 'abs lx-lbar', world); px(bar, 140, s.y + 12, 7, 96);
    const e = txt(world, 168, s.y, s.html, 'lx-lua');
    return { bar, e };
  });
  fin(srcEls[0].e, T('x1') + 0.147, 0.4); fin(srcEls[0].bar, T('x1') + 0.147, 0.4);
  inDim(srcEls[1].e, T('x1') + 0.547, 0.4); inDim(srcEls[1].bar, T('x1') + 0.547, 0.4);
  inDim(srcEls[2].e, T('x1') + 0.947, 0.4); inDim(srcEls[2].bar, T('x1') + 0.947, 0.4);
  // 此刻正在讲的那一行源码：实心深蓝底 + 白字；讲过后退回浅紫
  lit(srcEls[0].e, T('x1') + 0.147, T('x3') - 0.044);
  lit(srcEls[1].e, T('x4') + 0.03, T('x5') - 0.039);
  lit(srcEls[2].e, T('x5') + 0.061, T('x6') - 0.052);

  const tm = term(world, { x: 120, y: 640, w: 1680, size: 48 });
  const cmd = tm.cmd('lua c05_lex.lua', T('x1') + 0.347, { cps: 13, cursorUntil: T('x2') + 0.4 });
  appear(cmd.row, T('x1') + 0.297);
  const outRows = [];
  // 压淡的时刻由高亮条决定：条亮着的时候宿主必须是不透明的，条才是实心深蓝，
  // 白字也才压得住底色；压淡要等条熄灭之后再开始
  const putOut = (i, t, dimAt) => {
    const r = tm.out(OUT[i], t, 'lx-out');
    if (dimAt != null) tf(r, dimAt, { opacity: 1 }, { opacity: DIMA, duration: 0.15 });
    outRows[i] = r;
    return r;
  };
  putOut(0, T('x2') + 0.2, null);
  putOut(1, T('x4') + 0.2, T('x4') + 3.93);
  putOut(2, T('x5') + 0.2, T('x6') - 0.152);
  sfx('tick', T('x1') + 0.747, { g: 0.4 });
  // 回显里正在讲的那一行，垫一条实心深蓝带
  band(outRows[0], T('x2') + 0.2, T('x3') + 2.056);
  band(outRows[1], T('x4') + 0.25, T('x4') + 3.93);
  band(outRows[2], T('x5') + 0.25, T('x6') - 0.152);
  // 报错里点名的那个 while
  band(srcEls[0].e.querySelector('.kw'), T('x3') + 0.556, T('x4') - 0.37);

  // 亮起之前先把这行源码提到不透明：条必须实心，0.71 的半透明底配白字既不是深蓝也不是浅紫
  spot(srcEls[1].e, T('x4') - 0.22, T('x5') - 0.039);
  spot(srcEls[2].e, T('x5') - 0.19, T('x6') - 0.052);
  spot(srcEls[1].bar, T('x4') + 0.3, T('x5') - 0.1);
  spot(srcEls[2].bar, T('x5') + 0.3, T('x6') + 0.1);
  tf(cmd.row, T('x3') + 0.3, { opacity: 1 }, { opacity: DIMA, duration: 0.3 });
  tf(outRows[0], T('x4') + 0.2, { opacity: 1 }, { opacity: DIMA, duration: 0.3 });
  pulse(outRows[0], T('x2') + 1.5, 1.04);
  pulse(srcEls[0].e, T('x3') + 1.2, 1.03);
  pulse(srcEls[1].e, T('x4') + 2.6, 1.03);
  pulse(srcEls[2].e, T('x5') + 2.4, 1.03);
  // 退场的起点必须接此刻的不透明度：第二、三行与它们的左竖条此时已被压淡到 DIMA，
  // 从 1 起淡出会先亮一下再淡（字色补偿也跟着跳，画面上是一帧的闪）
  fout(srcEls[0].e, T('x6') + 0.85, 0.4, 1); fout(srcEls[0].bar, T('x6') + 0.85, 0.4, 1);
  fout(srcEls[1].e, T('x6') + 0.85, 0.4, DIMA); fout(srcEls[1].bar, T('x6') + 0.85, 0.4, DIMA);
  fout(srcEls[2].e, T('x6') + 0.85, 0.4, DIMA); fout(srcEls[2].bar, T('x6') + 0.85, 0.4, DIMA);
  fout(tm.el, T('x6') + 0.95, 0.4);

  // ══ B：第一个字节（x7–x10）══
  hudFile(T('x7'), 'ldo.c');
  sfx('tick', T('x10') + 0.15, { g: 0.28, p: -0.3 });
  const exSig = mkCode([
    [31, "/* mark for precompiled code ('<esc>Lua') */"],
    [32, '#define LUA_SIGNATURE   "\\x1bLua"'],
  ], 120, 176, 960);
  const exRead = mkCode([
    [1139, '  c = zgetc(p->z);  /* read first character */'],
    [1140, '  if (c == LUA_SIGNATURE[0]) {'],
  ], 120, 300, 1680);
  const exElse = mkCode([
    [1148, '  else {'],
    [1149, '    checkmode(L, mode, "text");'],
    [1150, '    cl = luaY_parser(L, p->z, anchor, &p->buff, &p->dyd, p->name, c);'],
  ], 120, 300, 1680);
  showCode(exSig, T('x6') + 1.4, 1);
  showCode(exRead, T('x6') + 1.6, 0);
  focus(exSig, 1, T('x6') + 1.8, T('x7') + 0.1);
  focus(exRead, 0, T('x7') + 0.15, T('x8') + 0.4);

  const firstLab = txt(world, 560, 520, '首字节判别', 'lx-mid');
  const sigSlab = slab3d(world, { x: 770, y: 472, w: 380, h: 136, d: 14, theme: 'navy', text: '0x1B', size: 64 });
  const sigCell = sigSlab.el;
  sigCell.dataset.name = '第一个字节';
  const undSlab = slab3d(world, { x: 280, y: 718, w: 480, h: 116, d: 12, theme: 'white', text: 'luaU_undump', size: 44 });
  const parSlab = slab3d(world, { x: 1160, y: 718, w: 480, h: 116, d: 12, theme: 'white', text: 'luaY_parser', size: 44 });
  const undBox = undSlab.el, parBox = parSlab.el;
  const undLab = txt(world, 355, 852, '读预先编译好的二进制块', 'lx-note');
  const parLab = txt(world, 1310, 852, '当作源码文本', 'lx-note');
  const brEq = txt(world, 588, 636, '== 0x1B', 'lx-key');
  const brNe = txt(world, 1212, 636, '!= 0x1B', 'lx-key');
  const wU = wire(ov, [960, 610], [520, 712], { color: 'navy', w: 3 });
  const wP = wire(ov, [960, 610], [1400, 712], { color: 'navy', w: 3 });
  fin(firstLab, T('x6') + 2.0, 0.35);
  fin(sigCell, T('x6') + 2.2, 0.4);
  fin(undBox, T('x6') + 2.6, 0.35); fin(parBox, T('x6') + 2.7, 0.35);
  fin(brEq, T('x8') + 0.3, 0.3); fin(brNe, T('x10') + 0.5, 0.3);
  fin(undLab, T('x8') + 0.4, 0.35); fin(parLab, T('x10') + 0.9, 0.35);
  wireIn(wU, T('x6') + 2.8, 0.5); wireIn(wP, T('x6') + 2.9, 0.5);
  sfx('pop', T('x6') + 2.2, { g: 0.45 });
  // 两条去路：用 3D 斜二测体块切换主题（正在讲 = navy，讲过 = lav）
  const slabLight = (sb, t0, t1) => {
    let last = '';
    F((t) => {
      const st = (t >= t0 && t < t1 && effOp(sb.el) >= BARGATE) ? 'navy' : (t >= t1 ? 'lav' : 'white');
      if (st !== last) { last = st; sb.setTheme(st); }
    });
  };
  slabLight(undSlab, T('x9') + 0.1, T('x10') + 0.1);
  slabLight(parSlab, T('x10') + 0.15, T('x11') - 0.2);
  pulse(sigCell, T('x7') + 0.5, 1.05);
  // x7：在 0x1B 右侧以斜二测 3D 注解块给出 ASCII 码值（ESC = 27），替代旧版钝牌
  const escSpec = slab3d(world, { x: 1200, y: 492, w: 460, h: 96, d: 10, theme: 'lav', text: 'ESC (27) · 二进制签名', size: 32 });
  fin(escSpec.el, T('x7', '第'), 0.35);
  slabLight(escSpec, T('x7', '第') + 0.15, T('x7', '节') + 0.45);
  fout(escSpec.el, T('x7', '节') + 0.55, 0.35);
  pulse(sigCell, T('x8') + 2.2, 1.05);
  // 「是 0x1B」：这个字节的值写在 lua.h 的 LUA_SIGNATURE 里 —— 指针与高亮条移到那一行，
  // 说完「二进制块」再回到 ldo.c。
  const tSig = T('x8', '便'), tBack = tSig + 1.8;
  focus(exRead, 1, T('x8') + 0.45, tSig);
  focus(exSig, 1, tSig, tBack);
  focus(exRead, 1, tBack, T('x10') + 0.2);
  showCode(exElse, T('x10') + 0.4, 2);
  focus(exElse, 2, T('x10') + 0.7, T('x11') - 0.2);
  hideCode(exRead, T('x10'));
  [firstLab, brEq, brNe, undLab, parLab].forEach((e) => fout(e, T('x11') - 0.2, 0.35, 1));
  fout(undBox, T('x11') - 0.2, 0.35, 1);
  fout(parBox, T('x11') - 0.2, 0.35, 1);
  fout(sigCell, T('x11') - 0.2, 0.35, 1);
  [wU, wP].forEach((p) => tf(p, T('x11') - 0.3, { opacity: 1 }, { opacity: 0, duration: 0.3 }));
  hideCode(exSig, T('x11') - 0.25);
  hideCode(exElse, T('x11') - 0.25);

  // ══ C：源码起初只是一串字符（x11–x15）══
  hudFile(T('x11'), 'lzio.h');
  sfx('tick', T('x13') + 0.3, { g: 0.23, p: 0.25 });
  const exZgetc = mkCode([
    [20, '#define zgetc(z)  (((z)->n--)>0 ?  cast_uchar(*(z)->p++) : luaZ_fill(z))'],
  ], 120, AY, 1680);
  const exZio = mkCode([
    [56, 'struct Zio {'],
    [57, '  size_t n;             /* bytes still unread */'],
    [58, '  const char *p;        /* current position in buffer */'],
    [59, '  lua_Reader reader;    /* reader function */'],
  ], 120, AY + 59, 1680);
  showCode(exZgetc, T('x11') + 0.1, 0);
  showCode(exZio, T('x11') + 0.4, 1);
  focus(exZgetc, 0, T('x11') + 0.7, T('x11') + 2.0);
  focus(exZio, 0, T('x11') + 2.0, T('x12') - 0.15);
  focus(exZio, 1, T('x12') + 0.9, T('x13') + 0.3);
  focus(exZio, 2, T('x13') + 0.3, T('x13') + 1.94);
  focus(exZio, 3, T('x13') + 1.94, T('x14') + 0.47);
  focus(exZgetc, 0, T('x14') + 0.47, T('x15') - 0.1);
  fin(hdr, T('x11') + 0.5, 0.35);
  fin(hdr2, T('x11') + 0.6, 0.35);
  tf(needle, T('x11') + 0.5, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  tf(ntip, T('x11') + 0.5, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  pulse(hdrLab, T('x11') + 2.0, 1.06);

  // x15：切出四个单位
  const tA = T('x15');
  putTok(0, tA + 0.25, '', 'local');
  putTok(1, tA + 1.35, '', 'while');
  putTok(2, tA + 2.45, '', '=');
  putTok(3, tA + 3.55, '', '1');

  // ══ D：词法分析与记号（x16–x17）══
  const titled = (x, y, w, hh, title, term, text) => {
    const f = frame(world, { x, y, w, h: hh, cls: 'navy' });
    f.style.background = '#F6F7FC';
    const hd = h('div', 'head', f, title);
    hd.style.height = '44px'; hd.style.lineHeight = '44px'; hd.style.fontSize = '28px';
    const g = gloss(f, { x: 20, y: 70, w: w - 40, term, text });
    g.style.background = '#FFFFFF';
    return { f, g };
  };
  const gLex = titled(BX, 810, 830, 140, '词法分析', '词法分析', '把字符流切成记号的工作。');
  const gTok = titled(980, 810, 800, 140, '记号', '记号', '词法单元');
  fin(gLex.f, T('x16') + 0.2, 0.4);
  fin(gLex.g, T('x16') + 0.3, 0.4);
  fin(gTok.f, T('x17') + 0.2, 0.4);
  fin(gTok.g, T('x17') + 0.3, 0.4);
  // 托架原来上边在 y=700，正好从「记号」「切出 N 个」两行字的下面横穿过去（看着像划掉了）：
  // 改成开口的托架，只留左右两条边与下边，牌子挂在托架上
  const tokFrame = path(ov, 'M108,706 L108,812 L1782,812 L1782,706', 'navy', { w: 3, arrow: false });
  draw(tokFrame, T('x16') + 0.4, 2.4);
  // x16：旁白说「把字符流切成这些单位」——这几个单位一个一个被点出来。
  // 整块换色才是画面上看得见的变化：只换字，静止检测看不出来。
  [[0, 1.05, 'now'], [0, 1.80, 'done'], [1, 1.80, 'now'], [1, 2.55, 'done'], [2, 2.55, 'now'], [2, 3.30, 'done']]
    .forEach(([i, d, st]) => clsState(chipEls[i], T('x16') + d, st));
  [['TK_LOCAL', 'local'], ['TK_WHILE', 'while'], ['TK_EQ', '='], ['TK_INT', '1']].forEach(([k, v], i) => {
    keyed(chipEls[i]).at(T('x17') + 0.5 + i * 0.12, { html: '<span class="t">' + k + '</span><br><span class="v">' + v + '</span>' });
  });
  fout(gLex.f, T('x18') - 0.2, 0.3); fout(gLex.g, T('x18') - 0.2, 0.3);
  fout(gTok.f, T('x18') - 0.2, 0.3); fout(gTok.g, T('x18') - 0.2, 0.3);
  tf(tokFrame, T('x18') - 0.25, { opacity: 1 }, { opacity: 0, duration: 0.3 });

  // ══ E：一个记号的两部分（x18–x21）══
  hudFile(T('x18'), 'llex.h');
  const exToken = mkCode([
    [56, 'typedef struct Token {'],
    [57, '  int token;'],
    [58, '  SemInfo seminfo;'],
    [59, '} Token;'],
  ], 120, AY, 780);
  const exSem = mkCode([
    [49, 'typedef union {'],
    [50, '  lua_Number r;'],
    [51, '  lua_Integer i;'],
    [52, '  TString *ts;'],
    [53, '} SemInfo;  /* semantics information */'],
  ], 960, AY, 840);
  showCode(exToken, T('x18') + 0.2, 1);
  showCode(exSem, T('x18') + 1.9, 0);
  focus(exToken, 1, T('x18') + 0.9, T('x18') + 2.85);
  focus(exToken, 2, T('x18') + 2.85, T('x19') + 1.1);
  focus(exSem, 0, T('x19') + 1.1, T('x20') + 0.2);
  focus(exSem, 1, T('x20') + 0.2, T('x20') + 0.9);
  focus(exSem, 3, T('x20') + 0.9, T('x21') + 0.2);
  focus(exSem, 1, T('x21') + 0.2, T('x22') - 0.3);
  hideCode(exZgetc, T('x18') - 0.25);
  hideCode(exZio, T('x18') - 0.25);

  const lKind = txt(world, BX, CY, '种类', 'lx-note');
  const lVal = txt(world, BX + 330, CY, '内容', 'lx-note');
  const cKind = cell(world, { x: BX, y: ITY, w: 300, h: 84, text: 'TK_INT' });
  const cVal = cell(world, { x: BX + 330, y: ITY, w: 300, h: 84, text: 'i = 1' });
  fin(lKind, T('x19') + 0.2, 0.3); fin(cKind, T('x19') + 0.35, 0.3);
  fin(lVal, T('x19') + 0.5, 0.3); fin(cVal, T('x19') + 0.65, 0.3);
  lit(cKind, T('x19') + 0.35, T('x21') + 0.2);
  lit(cVal, T('x19') + 0.65, T('x21') + 0.2);
  sfx('pop', T('x19') + 0.35, { g: 0.28, p: 0.32 });
  sfx('pop', T('x19') + 0.65, { g: 0.22, p: 0.38 });
  // 圆盘右移到 x=816，指针箭头从 cVal 右沿(750) 干净指向圆盘左沿(814)，绝不穿框
  const strDisc = disc(world, { x: 816, y: 828, d: 120, text: '字符串', cls: 'hollow' });
  strDisc.style.fontSize = '30px';
  const wPtr = wire(ov, [750, ITY + 42], [814, 888], { color: 'navy', w: 2.5 });
  fin(strDisc, T('x20') + 0.35, 0.3);
  wireIn(wPtr, T('x20') + 0.5, 0.4);
  keyed(cKind.querySelector('.v')).at(T('x20') + 2.8, { html: 'TK_NAME' });
  keyed(cVal.querySelector('.v')).at(T('x20') + 2.8, { html: 'TString *' });
  keyed(cKind.querySelector('.v')).at(T('x21') + 0.2, { html: 'TK_FLT' });
  keyed(cVal.querySelector('.v')).at(T('x21') + 0.2, { html: 'r = 100.0' });
  lit(strDisc, T('x20') + 2.8, T('x21') + 2.5);
  lit(cKind, T('x21') + 0.2, T('x22') - 0.2);
  lit(cVal, T('x21') + 0.2, T('x22') - 0.2);
  [lKind, lVal, strDisc].forEach((e) => fout(e, T('x22') - 0.2, 0.35));
  [cKind, cVal].forEach((e) => fout(e, T('x22') - 0.2, 0.35, 1));
  tf(wPtr, T('x22') - 0.3, { opacity: 1 }, { opacity: 0, duration: 0.3 });

  // ══ F：一个大的 switch（x22–x27）══
  hudFile(T('x22'), 'llex.c');
  sfx('tick', T('x23') + 0.3, { g: 0.24, p: -0.32 });
  const exSwitch = mkCode([
    [467, 'static int llex (LexState *ls, SemInfo *seminfo) {'],
    [468, '  luaZ_resetbuffer(ls->buff);'],
    [469, '  for (;;) {'],
    [470, '    switch (ls->current) {'],
  ], 120, AY, 1680);
  showCode(exSwitch, T('x22') + 0.2, 0);
  focus(exSwitch, 0, T('x22') + 0.35, T('x22') + 1.45);
  focus(exSwitch, 2, T('x22') + 1.45, T('x22') + 2.35);
  focus(exSwitch, 3, T('x22') + 2.35, T('x23') - 0.3);
  hideCode(exToken, T('x22') - 0.25);
  hideCode(exSem, T('x22') - 0.25);
  const exSkip = mkCode([
    [471, "      case '\\n': case '\\r': {  /* line breaks */"],
    [472, '        inclinenumber(ls);'],
    [473, '        break;'],
    [474, '      }'],
    [475, "      case ' ': case '\\f': case '\\t': case '\\v': {  /* spaces */"],
  ], 120, AY, 1680);
  showCode(exSkip, T('x23') + 0.1, 0);
  hideCode(exSwitch, T('x23') - 0.3);
  focus(exSkip, 0, T('x23') + 0.3, T('x23') + 0.75);
  focus(exSkip, 4, T('x23') + 0.9, T('x24') - 0.1);
  const exComment = mkCode([
    [479, "      case '-': {  /* '-' or '--' (comment) */"],
    [480, '        next(ls);'],
    [481, "        if (ls->current != '-') return '-';"],
    [482, '        /* else is a comment */'],
    [483, '        next(ls);'],
    [484, "        if (ls->current == '[') {  /* long comment? */"],
  ], 120, AY, 1680);
  showCode(exComment, T('x24') + 0.1, 0);
  hideCode(exSkip, T('x24') - 0.3);
  focus(exComment, 0, T('x24') + 0.4, T('x24') + 0.85);
  focus(exComment, 3, T('x24') + 0.85, T('x25') - 0.1);
  const exLong = mkCode([
    [485, '          size_t sep = skip_sep(ls);'],
    [486, "          luaZ_resetbuffer(ls->buff);  /* 'skip_sep' may dirty the buffer */"],
    [487, '          if (sep >= 2) {'],
    [488, '            read_long_string(ls, NULL, sep);  /* skip long comment */'],
    [489, "            luaZ_resetbuffer(ls->buff);  /* previous call may dirty the buff. */"],
  ], 120, AY, 1680);
  showCode(exLong, T('x25') + 0.1, 0);
  hideCode(exComment, T('x25') - 0.3);
  focus(exLong, 0, T('x25') + 0.3, T('x25') + 1.5);
  focus(exLong, 2, T('x25') + 1.5, T('x25') + 2.6);
  focus(exLong, 3, T('x25') + 2.6, T('x26') + 0.8);
  focus(exLong, 4, T('x26') + 0.8, T('x28') - 0.4);
  pulse(exSwitch.rows[3], T('x22') + 2.2, 1.03);
  pulse(exLong.rows[3], T('x25') + 1.8, 1.03);

  // x26–x27：那一行切完只剩三个记号
  const tB = T('x26');
  clearToks(T('x24') + 0.4);
  putTok(0, tB + 0.2, 'TK_INT', '1');
  putTok(1, tB + 1.46, '', '+');
  putTok(2, tB + 2.54, 'TK_INT', '2');

  // ══ G：引号、数字与字母（x28–x30）══
  const exNumA = mkCode([
    [264, '  if (ttisinteger(&obj)) {'],
    [265, '    seminfo->i = ivalue(&obj);'],
    [266, '    return TK_INT;'],
    [267, '  }'],
  ], 120, AY, 780);
  const exNumB = mkCode([
    [268, '  else {'],
    [269, '    lua_assert(ttisfloat(&obj));'],
    [270, '    seminfo->r = fltvalue(&obj);'],
    [271, '    return TK_FLT;'],
  ], 960, AY, 840);
  showCode(exNumA, T('x28') + 0.2, 2);
  showCode(exNumB, T('x28') + 0.5, 3);
  focus(exNumA, 2, T('x28') + 0.7, T('x29') + 0.2);
  focus(exNumB, 3, T('x29') + 0.2, T('x31') - 0.3);
  hideCode(exLong, T('x28') - 0.4);
  // 引号 / 数字 / 字母：三个方框，讲到哪一个哪一个就实心深蓝
  const legendEls = [['"', 'TK_STRING'], ['0–9', 'TK_INT / TK_FLT'], ['a–z', 'TK_NAME']].map(([k, v], i) => {
    const e = h('div', 'abs lx-chip', world);
    px(e, BX + i * 350, CY + 8, 330, 84);
    e.style.opacity = 0;
    const g = h('div', 'lx-lg', e);
    g.style.textAlign = 'center';
    h('span', 'lx-lgk', g, esc(k));
    h('span', 'lx-lgv', g, esc(v));
    return e;
  });
  legendEls.forEach((e, i) => {
    fin(e, T('x28') + 0.4 + i * 0.05, 0.3);
    clsState(e, T('x28') + 1.2 + i * 1.1, 'now');
    clsState(e, T('x29') + 0.2 + i * 1.1, 'done');
  });
  const tC = T('x29');
  clearToks(T('x28') + 0.2);
  putTok(0, tC + 0.2, 'TK_INT', '16');
  putTok(1, tC + 1.5, 'TK_FLT', '100.0');
  putTok(2, T('x30') + 0.2, 'TK_INT', '7');
  putTok(3, T('x30') + 0.8, 'TK_IDIV', '//');
  putTok(4, T('x30') + 1.4, 'TK_INT', '2');
  const tm2 = term(world, { x: 1180, y: CY + 6, w: 620, size: 30 });
  const o3 = tm2.out(OUT[3], T('x30') + 2.0, 'small');
  band(o3, T('x30') + 2.0, T('x31') - 0.2);
  fout(o3, T('x31') - 0.2, 0.35);
  fout(legendEls[0], T('x31') - 0.2, 0.35);
  fout(legendEls[1], T('x31') - 0.2, 0.35);
  fout(legendEls[2], T('x31') - 0.2, 0.35);
  sfx('tick', T('x30') + 2.0, { g: 0.4 });
  pulse(exNumA.rows[2], T('x28') + 2.6, 1.03);
  pulse(exNumB.rows[3], T('x29') + 4.5, 1.03);

  // ══ H：读名字，保留字与普通名字（x31–x35）══
  const exName = mkCode([
    [566, '          } while (lislalnum(ls->current));'],
    [567, '          /* find or create string */'],
    [568, '          ts = luaS_newlstr(ls->L, luaZ_buffer(ls->buff),'],
    [569, '                                   luaZ_bufflen(ls->buff));'],
    [570, '          if (isreserved(ts))   /* reserved word? */'],
    [571, '            return ts->extra - 1 + FIRST_RESERVED;'],
  ], 120, AY, 1680);
  showCode(exName, T('x31') + 0.15, 2);
  focus(exName, 2, T('x31') + 0.6, T('x34') + 0.4);
  focus(exName, 4, T('x34') + 0.9, T('x35') - 1.28);
  focus(exName, 2, T('x35') - 1.28, T('x35') + 0.72);
  const exName2 = mkCode([
    [566, '          } while (lislalnum(ls->current));'],
    [567, '          /* find or create string */'],
    [568, '          ts = luaS_newlstr(ls->L, luaZ_buffer(ls->buff),'],
    [569, '                                   luaZ_bufflen(ls->buff));'],
    [570, '          if (isreserved(ts))   /* reserved word? */'],
    [571, '            return ts->extra - 1 + FIRST_RESERVED;'],
  ], 120, AY, 1680);
  hideCode(exNumA, T('x31') - 0.2);
  hideCode(exNumB, T('x31') - 0.2);
  const resLab = txt(world, BX, CY, '保留字', 'lx-note');
  const resWords = ['local', 'function', 'while'].map((w, i) => cell(world, { x: BX + i * 250, y: ITY, w: 240, h: 84, text: w }));
  const namLab = txt(world, BX + 900, CY, '普通的名字', 'lx-note');
  const namWord = cell(world, { x: BX + 900, y: ITY, w: 240, h: 84, text: 'x' });
  fin(resLab, T('x32') + 0.2, 0.3);
  resWords.forEach((e, i) => fin(e, T('x32') + 0.35 + i * 0.14, 0.3));
  fin(namLab, T('x33') + 0.15, 0.3); fin(namWord, T('x33') + 0.3, 0.3);
  clearToks(T('x31') + 0.3);
  putTok(0, T('x32') + 0.9, 'TK_LOCAL', 'local');
  putTok(1, T('x32') + 1.4, 'TK_WHILE', 'while');
  // 三个保留字一个一个被点出来
  lit(resWords[0], T('x32') + 1.9, T('x32') + 3.4);
  lit(resWords[1], T('x32') + 3.4, T('x32') + 4.7);
  lit(resWords[2], T('x32') + 4.7, T('x34') - 0.2);
  lit(namWord, T('x33') + 0.7, T('x34') - 0.2);
  [resLab, namLab].forEach((e) => fout(e, T('x34') - 0.2, 0.3, 1));
  [...resWords, namWord].forEach((e) => fout(e, T('x34') - 0.2, 0.3, 1));

  const qName = cell(world, { x: BX, y: ITY, w: 280, h: 84, text: '名字' });
  const qTab = cell(world, { x: BX + 420, y: ITY, w: 340, h: 84, text: '保留字表' });
  const qAns = txt(world, BX + 800, ITY + 22, '是 / 不是', 'lx-key');
  const qLook = txt(world, BX + 800, CY, '查一遍', 'lx-note');
  const wQ = wire(ov, [BX + 280, ITY + 42], [BX + 420, ITY + 42], { color: 'navy', w: 2.5 });
  const wQ2 = wire(ov, [BX + 760, ITY + 42], [BX + 800, ITY + 42], { color: 'navy', w: 2.5 });
  fin(qName, T('x34') + 0.3, 0.3); fin(qTab, T('x34') + 0.45, 0.3);
  wireIn(wQ, T('x34') + 0.6, 0.4); fin(qAns, T('x34') + 0.8, 0.3);
  wireIn(wQ2, T('x34') + 0.95, 0.4); fin(qLook, T('x34') + 0.7, 0.3);
  lit(qName, T('x34') + 0.3, T('x35') - 0.1);
  lit(qTab, T('x34') + 0.45, T('x35') + 0.25);
  keyed(qTab.querySelector('.v')).at(T('x35') + 0.2, { html: '字符串驻留表' });
  keyed(qAns).at(T('x35') + 0.2, { html: '就是它' });
  lit(qTab, T('x35') + 0.25, T('x35') + 2.9);
  tf(qAns, T('x35') + 0.5, { opacity: 1 }, { opacity: DIMA, duration: 0.3 });
  pulse(qTab, T('x35') + 2.3, 1.04);
  [qLook, wQ, wQ2].forEach((e) => fout(e, T('x36') - 0.2, 0.3));
  // qAns 在 T('x35') + 0.5 已经被压淡到 DIMA，退场从 DIMA 接上
  [qName, qTab].forEach((e) => fout(e, T('x36') - 0.2, 0.3, 1));
  fout(qAns, T('x36') - 0.2, 0.3, DIMA);

  // ══ I：extra 字节与 23 个保留字（x36–x43）══
  const exNumRes = mkCode([
    [45, '/* number of reserved words */'],
    [46, '#define NUM_RESERVED   (cast_int(TK_WHILE-FIRST_RESERVED + 1))'],
  ], 120, AY, 1480);
  showCode(exNumRes, T('x37') + 0.2, 1);
  focus(exNumRes, 1, T('x37') + 0.7, T('x37') + 1.7);
  hideCode(exNumRes, T('x37') + 1.7);
  const exInit = mkCode([
    [79, '  for (i=0; i<NUM_RESERVED; i++) {'],
    [80, '    TString *ts = luaS_new(L, luaX_tokens[i]);'],
    [81, '    luaC_fix(L, obj2gco(ts));  /* reserved words are never collected */'],
    [82, '    ts->extra = cast_byte(i+1);  /* reserved word */'],
    [83, '  }'],
  ], 120, AY, 1680);
  showCode(exInit, T('x37') + 1.9, 1);
  focus(exInit, 1, T('x37') + 2.6, T('x38') + 0.3);
  focus(exInit, 3, T('x38') + 0.4, T('x39') - 0.2);
  hideCode(exInit, T('x39') - 0.2);
  hideCode(exName, T('x37') - 0.2);

  const objLab = txt(world, BX, CY, '一个字符串对象', 'lx-note');
  const strObj = cell(world, { x: BX, y: ITY, w: 260, h: 84, text: 'TString' });
  const extLab = txt(world, BX + 290, CY, 'extra', 'lx-note');
  const extraBox = cell(world, { x: BX + 290, y: ITY, w: 200, h: 84, text: '0' });
  fin(objLab, T('x36') + 0.3, 0.3); fin(strObj, T('x36') + 0.45, 0.3);
  fin(extLab, T('x36') + 0.6, 0.3); fin(extraBox, T('x36') + 0.75, 0.3);
  fout(objLab, T('x37') - 0.2, 0.3);
  lit(strObj, T('x36') + 0.45, T('x36') + 2.1);
  lit(extraBox, T('x36') + 0.75, T('x36') + 2.1);
  sfx('pop', T('x36') + 0.75, { g: 0.28, p: 0.36 });
  lit(strObj, T('x42') + 1.6, T('x43') + 1.2);
  lit(extraBox, T('x43') + 0.2, T('x43') + 1.6);
  const stripLab = txt(world, BX + 520, CY, '23 个保留字', 'lx-note');
  // 23 个小格并排成一行：整行只算一段文字，不拆成 23 段
  const stripRow = h('div', 'abs lx-strip', world); px(stripRow, BX + 520, ITY, 23 * 44);
  const stripCells = [];
  for (let i = 0; i < 23; i++) {
    const c = h('span', 'sc', stripRow);
    c.style.opacity = 0;
    stripCells.push(c);
  }
  fin(stripLab, T('x37') + 0.4, 0.3);
  // 解释器启动时先把 23 个保留字造成字符串（一格一格出现）
  stripCells.forEach((c, i) => tf(c, T('x37') + 0.55 + i * 0.055, { opacity: 0 }, { opacity: 1, duration: 0.2 }));
  // 接着在 extra 里写下编号：六格一组填成实心深蓝
  const waveT = (i) => T('x38') + 0.4 + Math.floor(i / 6) * 0.9;
  for (let i = 0; i < 23; i++) {
    keyed(stripCells[i]).at(waveT(i) + 0.04, { html: String(i + 1) });
    lit(stripCells[i], waveT(i), T('x39') + 0.5);
  }
  const plainLab = txt(world, BX + 1560, CY, '普通名字', 'lx-note');
  const plainBox = cell(world, { x: BX + 1560, y: ITY, w: 120, h: 84, text: '0' });
  fin(plainLab, T('x39') + 0.2, 0.3); fin(plainBox, T('x39') + 0.35, 0.3);
  lit(plainBox, T('x39') + 0.35, T('x43') + 1.2);
  sfx('pop', T('x39') + 0.35, { g: 0.24, p: 0.36 });
  sfx('tick', T('x42') + 1.6, { g: 0.26, p: 0.32 });
  const mkName = cell(world, { x: BX + 520, y: ITY, w: 200, h: 84, text: '名字' });
  const mkTable = cell(world, { x: BX + 780, y: ITY, w: 230, h: 84, text: '驻留表' });
  const mkBack = cell(world, { x: BX + 1070, y: ITY, w: 280, h: 84, text: '同一个对象' });
  const wMk1 = wire(ov, [BX + 720, ITY + 42], [BX + 780, ITY + 42], { color: 'navy', w: 2.5 });
  const wMk2 = wire(ov, [BX + 1010, ITY + 42], [BX + 1070, ITY + 42], { color: 'navy', w: 2.5 });
  fin(mkName, T('x40') + 0.2, 0.3); fin(mkTable, T('x40') + 0.35, 0.3);
  wireIn(wMk1, T('x40') + 0.5, 0.4);
  lit(mkName, T('x40') + 0.2, T('x40') + 2.3);
  lit(mkTable, T('x40') + 0.35, T('x42') + 0.2);
  fin(mkBack, T('x42') + 0.2, 0.3);
  wireIn(wMk2, T('x42') + 0.35, 0.4);
  lit(mkBack, T('x42') + 0.2, T('x43') + 1.2);
  showCode(exName2, T('x40') + 0.1, 2);
  focus(exName2, 2, T('x40') + 0.5, T('x41') + 0.3);
  focus(exName2, 4, T('x41') + 0.3, T('x42') + 1.0);
  focus(exName2, 5, T('x42') + 1.0, T('x43') + 1.0);
  hideCode(exName2, T('x44') - 0.8);
  fout(stripLab, T('x40') - 0.2, 0.3);
  stripCells.forEach((e) => fout(e, T('x40') - 0.2, 0.3, 1));
  // 编号随整排一起退场：格子里不再留字，后面的格子才排得开
  stripCells.forEach((c, i) => keyed(c).at(T('x40') + 0.05, { html: '' }));
  [extLab, plainLab].forEach((e) => fout(e, T('x44') - 0.2, 0.35));
  [strObj, extraBox, plainBox, mkName, mkTable, mkBack].forEach((e) => fout(e, T('x44') - 0.2, 0.35, 1));
  [wMk1, wMk2].forEach((p) => tf(p, T('x44') - 0.3, { opacity: 1 }, { opacity: 0, duration: 0.3 }));

  // ══ J：local 后面跟着 while（x44–x45）══
  hudFile(T('x44'), 'llex.h');
  const exEnum = mkCode([
    [32, 'enum RESERVED {'],
    [33, '  /* terminal symbols denoted by reserved words */'],
    [34, '  TK_AND = FIRST_RESERVED, TK_BREAK,'],
    [35, '  TK_DO, TK_ELSE, TK_ELSEIF, TK_END, TK_FALSE, TK_FOR, TK_FUNCTION,'],
    [36, '  TK_GLOBAL, TK_GOTO, TK_IF, TK_IN, TK_LOCAL, TK_NIL, TK_NOT, TK_OR,'],
    [37, '  TK_REPEAT, TK_RETURN, TK_THEN, TK_TRUE, TK_UNTIL, TK_WHILE,'],
  ], 120, AY, 1680);
  showCode(exEnum, T('x44') + 0.2, 5);
  focus(exEnum, 5, T('x44') + 0.6, T('x46') - 0.15);
  focus(exEnum, 4, T('x46') + 0.3, T('x48') - 0.3);
  const tm3 = term(world, { x: 750, y: ITY + 14, w: 1050, size: 30 });
  const errRow = tm3.out("<name> expected near 'while'", T('x45') + 0.6, 'small');
  band(errRow, T('x45') + 0.6, T('x45') + 3.6);
  const wantName = txt(world, BX, CY, '要的是', 'lx-note');
  const gotRes = txt(world, BX + 290, CY, '来的是', 'lx-note');
  const wName = cell(world, { x: BX, y: ITY, w: 250, h: 84, text: '一个名字' });
  const wRes = cell(world, { x: BX + 290, y: ITY, w: 290, h: 84, text: '保留字 while' });
  fin(wantName, T('x45') + 0.6, 0.3); fin(wName, T('x45') + 0.75, 0.3);
  fin(gotRes, T('x45') + 0.85, 0.3); fin(wRes, T('x45') + 1.0, 0.3);
  lit(wName, T('x45') + 0.75, T('x45') + 2.6);
  lit(wRes, T('x45') + 1.45, T('x45') + 3.6);
  lit(wRes, T('x45') + 3.6, T('x46') - 0.2);
  [wantName, gotRes].forEach((e) => fout(e, T('x46') - 0.2, 0.3));
  [wName, wRes].forEach((e) => fout(e, T('x46') - 0.2, 0.3, 1));
  fout(tm3.el, T('x46') - 0.2, 0.3);

  // ══ K：global 是关键字，默认构建却放它一马（x46–x55）══
  hudFile(T('x48'), 'llex.c');
  const manLab = txt(world, BX, CY, '手册', 'lx-note');
  const manRes = cell(world, { x: BX, y: ITY, w: 320, h: 84, text: 'global 保留字' });
  const manNote = cell(world, { x: BX + 390, y: ITY, w: 420, h: 84, text: 'Lua 5.5 声明关键字' });
  const wMan = wire(ov, [BX + 320, ITY + 42], [BX + 390, ITY + 42], { color: 'navy', w: 2.5 });
  fin(manLab, T('x47') - 1.2, 0.3); fin(manRes, T('x47') - 0.85, 0.3);
  fin(manNote, T('x47') - 0.55, 0.3); wireIn(wMan, T('x47') - 0.65, 0.35);
  lit(manRes, T('x47') + 0.75, T('x48') + 0.25);
  fout(manLab, T('x48') - 0.15, 0.3, 1);
  fout(manRes, T('x48') + 0.25, 0.3, 1);
  fout(manNote, T('x48') + 0.25, 0.3, 1);
  fout(wMan, T('x48') + 0.2, 0.3, 1);
  const compBox = cell(world, { x: BX, y: ITY, w: 390, h: 84, text: 'LUA_COMPAT_GLOBAL', cls: 'c' });
  fin(compBox, T('x48') + 0.25, 0.3);
  lit(compBox, T('x48') + 0.4, T('x49') + 0.6);
  const exCompat = mkCode([
    [191, '#if LUA_COMPAT_GLOBAL'],
    [192, '  /* compatibility mode: "global" is not a reserved word */'],
    [193, '  ls->glbn = luaS_newliteral(L, "global");  /* get "global" string */'],
    [194, '  ls->glbn->extra = 0;  /* mark it as not reserved */'],
    [195, '#endif'],
  ], 120, AY, 1680);
  showCode(exCompat, T('x48') + 0.4, 0);
  focus(exCompat, 0, T('x48') + 0.8, T('x49') - 0.1);
  focus(exCompat, 3, T('x49') - 0.1, T('x53') - 0.3);
  hideCode(exEnum, T('x48') - 0.2);
  const gBox = cell(world, { x: BX + 460, y: ITY, w: 240, h: 84, text: 'extra = 0' });
  const wCompat1 = wire(ov, [BX + 390, ITY + 42], [BX + 460, ITY + 42], { color: 'navy', w: 2.5 });
  const globBox = cell(world, { x: BX + 770, y: ITY, w: 370, h: 84, text: 'TK_NAME（普通名字）' });
  const wCompat2 = wire(ov, [BX + 700, ITY + 42], [BX + 770, ITY + 42], { color: 'navy', w: 2.5 });
  fin(gBox, T('x49') + 0.6, 0.3); wireIn(wCompat1, T('x49') + 0.4, 0.35);
  lit(gBox, T('x49') + 0.6, T('x50') + 0.3);
  sfx('pop', T('x49') + 0.6, { g: 0.28, p: 0.36 });
  sfx('tick', T('x53') + 0.3, { g: 0.24, p: -0.28 });
  fin(globBox, T('x50') + 0.3, 0.3); wireIn(wCompat2, T('x50') + 0.15, 0.35);
  lit(globBox, T('x50') + 0.3, T('x51') - 0.3);
  [compBox, gBox, globBox, wCompat1, wCompat2].forEach((e) => fout(e, T('x51') - 0.35, 0.3, 1));
  const condA = cell(world, { x: BX, y: ITY, w: 280, h: 84, text: '语句开头' });
  const condPlus = txt(world, BX + 296, ITY + 20, '+', 'lx-mid');
  const condB = cell(world, { x: BX + 340, y: ITY, w: 340, h: 84, text: '后面是名字或 *' });
  const wCond = wire(ov, [BX + 680, ITY + 42], [BX + 744, ITY + 42], { color: 'navy', w: 2.5 });
  const condC = cell(world, { x: BX + 744, y: ITY, w: 300, h: 84, text: '认它是声明' });
  fin(condA, T('x51') + 0.3, 0.3); fin(condPlus, T('x51') + 1.2, 0.25); fin(condB, T('x51') + 1.4, 0.3);
  wireIn(wCond, T('x51') + 3.5, 0.35); fin(condC, T('x51') + 3.8, 0.3);
  lit(condA, T('x51') + 0.3, T('x51') + 2.4);
  lit(condB, T('x51') + 2.4, T('x51') + 4.4);
  lit(condC, T('x51') + 4.4, T('x52') + 1.5);
  [condA, condPlus, condB, wCond, condC].forEach((e) => fout(e, T('x53') + 0.3, 0.3, 1));
  const exNext = mkCode([
    [588, 'void luaX_next (LexState *ls) {'],
    [589, '  ls->lastline = ls->linenumber;'],
    [590, '  if (ls->lookahead.token != TK_EOS) {  /* is there a look-ahead token? */'],
    [591, '    ls->t = ls->lookahead;  /* use this one */'],
    [592, '    ls->lookahead.token = TK_EOS;  /* and discharge it */'],
    [593, '  }'],
  ], 120, AY, 1680);
  hideCode(exCompat, T('x53') - 0.3);
  showCode(exNext, T('x53') + 0.2, 2);
  focus(exNext, 2, T('x53') + 0.6, T('x54') - 0.1);
  const curTokCell = cell(world, { x: BX, y: ITY, w: 340, h: 84, text: 'ls->t（当前记号）' });
  const lookCell = cell(world, { x: BX + 420, y: ITY, w: 420, h: 84, text: 'ls->lookahead（预看格）' });
  const wLook = wire(ov, [BX + 420, ITY + 42], [BX + 340, ITY + 42], { color: 'navy', w: 2.5 });
  fin(curTokCell, T('x53') + 1.8, 0.3);
  fin(lookCell, T('x53') + 2.3, 0.3);
  wireIn(wLook, T('x54') + 0.2, 0.35);
  lit(lookCell, T('x53') + 2.3, T('x54') + 2.5);
  lit(curTokCell, T('x54') + 2.5, T('x55') + 0.6);
  const exAhead = mkCode([
    [599, 'int luaX_lookahead (LexState *ls) {'],
    [600, '  lua_assert(ls->lookahead.token == TK_EOS);'],
    [601, '  ls->lookahead.token = llex(ls, &ls->lookahead.seminfo);'],
    [602, '  return ls->lookahead.token;'],
    [603, '}'],
  ], 120, AY, 1680);
  showCode(exAhead, T('x54') + 0.2, 2);
  hideCode(exNext, T('x54') - 0.45);
  focus(exAhead, 2, T('x54') + 0.5, T('x55') + 3.6);
  clearToks(T('x46') + 0.3);
  putTok(0, T('x46') + 0.9, 'TK_LOCAL', 'local');
  putTok(1, T('x46') + 1.5, 'TK_NAME', 'global');
  putTok(2, T('x55') + 0.2, 'TK_EQ', '=');
  putTok(3, T('x55') + 0.7, 'TK_INT', '5');
  clsState(chipEls[1], T('x49') + 2.26, 'done');
  clsState(chipEls[3], T('x55') + 2.3, 'done');
  sfx('chime', T('x55') + 0.9, { g: 0.45 });
  pulse(exCompat.rows[3], T('x48') + 2.2, 1.03);
  [curTokCell, lookCell, wLook].forEach((e) => fout(e, T('x55') + 0.6, 0.3, 1));
});
