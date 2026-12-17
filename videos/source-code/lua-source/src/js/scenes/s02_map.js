// map：第 02 章「源码地图」。
// 主画面是整屏的文件图：两个程序、20 个核心文件、12 个库文件，按源码里的路线顺序排开；
// 旁白讲到哪个文件，哪个文件就点亮成实心深蓝（白字），讲过后退成浅紫；脚本的数据在文件之间流动。
// 左下角是贯穿程序（02_counter.lua 与它的 28 行），右下角是注解带。
if (!document.getElementById('map-style')) {
  const st = document.createElement('style');
  st.id = 'map-style';
  st.textContent = [
    '.m-file { border:2px solid #CCCCCC; background:#FFFFFF; box-sizing:border-box; }',
    '.m-file.prog { border-width:2.5px; }',
    '.m-file.lib { border-style:dashed; }',
    '.m-file .nm { position:absolute; left:14px; top:10px; font:500 28px/1 "Mono","Sans SC"; color:#000000; opacity:0; }',
    '.m-chip { box-sizing:border-box; background:#000080; color:#FFFFFF; border:2px solid #000080; font:500 26px/28px "Mono","Sans SC"; text-align:center; border-radius:4px; }',
    '.m-lab { font:500 28px/1.2 "Inter","Sans SC"; color:#5A5A5A; }',
    '.m-lab .nm { position:relative; display:inline-block; }',
    '.m-card { border:2px solid #000080; background:#FFFFFF; box-sizing:border-box; opacity:0; }',
    '.m-bars i { position:absolute; background:#000080; }',
    '.m-row { position:absolute; box-sizing:border-box; background:#000080; color:#FFFFFF; font:500 28px/34px "Mono","Sans SC"; padding-left:14px; white-space:pre; }',
    '.m-bar { position:absolute; box-sizing:border-box; background:#000000; color:#FFFFFF; font:500 32px/64px "Mono","Sans SC"; padding-left:24px; white-space:nowrap; }',
    '.m-tag { position:absolute; box-sizing:border-box; background:#000080; color:#FFFFFF; display:flex; align-items:center; justify-content:center; font:500 30px/1 "Inter","Sans SC"; border-radius:4px; }',
    '.m-status { box-sizing:border-box; background:#F6F7FC; border:2px solid #000080; border-left:6px solid #000080; }',
  ].join('\n');
  document.head.appendChild(st);
}

scene('map', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  cam.cut(s.start, { x: 960, y: 540, z: 1 });
  const NAVY = '#000080', INK = '#000000', HL = '#D0D0FF', RULE = '#CCCCCC', PAGE = '#FFFFFF';
  const SOFT = '#F4F5FC';   // 讲过／语境文件：轻盈冷白瓷底 + 深蓝角标，不再把 34 格染成厚重满屏淡紫

  // ── 版面：六列六行。程序占左列，核心 20 个占中间五列四行，库 12 个在下面两行 ──
  const CW = 240, CH = 76, GX = 40, X0 = 120, Y0 = 212, ROW = 92, LIBY = 620;
  const cx = (k) => X0 + k * (CW + GX);
  const ry = (r) => Y0 + r * ROW;

  // ── 34 个文件瓦片（附轻盈 7px 斜二测 3D 顶/右侧面 + 已访问深蓝角标，纯平涂零阴影）──
  const cellEl = {}, cell3d = {}, pos = {}, names = [];
  const D3 = 7, DX3 = +(D3 * 0.866).toFixed(2), DY3 = +(D3 * 0.5).toFixed(2);
  const mk = (name, x, y, cls) => {
    const e = h('div', 'abs m-file' + (cls ? ' ' + cls : ''), world);
    px(e, x, y, CW, CH);
    const sv3 = svg('svg', { width: CW, height: CH, viewBox: `0 0 ${CW} ${CH}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, e);
    const topP = svg('polygon', { points: `0,0 ${DX3},${-DY3} ${CW + DX3},${-DY3} ${CW},0`, fill: '#F6F7FC', stroke: RULE, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, sv3);
    const sideP = svg('polygon', { points: `${CW},0 ${CW + DX3},${-DY3} ${CW + DX3},${CH - DY3} ${CW},${CH}`, fill: '#E2E4EE', stroke: RULE, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, sv3);
    const corner = svg('polygon', { points: `${CW - 18},2 ${CW - 2},2 ${CW - 2},18`, fill: NAVY, opacity: 0 }, sv3);
    const nm = h('span', 'nm', e, name);
    cellEl[name] = e; cell3d[name] = { topP, sideP, corner }; pos[name] = { x, y }; names.push(nm);
    return e;
  };
  DATA.files.programs.forEach((n, i) => mk(n, cx(0), ry(i), 'prog'));
  DATA.files.core.forEach((n, i) => mk(n, cx(1 + i % 5), ry(Math.floor(i / 5))));
  DATA.files.lib.forEach((n, i) => mk(n, cx(i % 6), LIBY + Math.floor(i / 6) * ROW, 'lib'));
  const nmOf = (n) => cellEl[n].querySelector('.nm');

  // 四种状态：未访白瓷（S0/S_CTX）→ 外框强调（S_OUT）→ 已访轻灰蓝+深蓝角标（S_LIT）→ 正在讲抬升实心深蓝（S_CUR）
  const FSTATE = new Map();
  const S0    = { bg: PAGE, top: '#F6F7FC', side: '#E2E4EE', bd: RULE,      fg: INK,  fw: 400, elev: 0,  mark: 0 };
  const S_CTX = { bg: PAGE, top: '#F6F7FC', side: '#E2E4EE', bd: '#C8CCE0', fg: INK,  fw: 400, elev: 0,  mark: 0 };
  const S_OUT = { bg: PAGE, top: '#F6F7FC', side: '#DCDFE8', bd: NAVY,      fg: INK,  fw: 500, elev: 0,  mark: 0 };
  const S_LIT = { bg: SOFT, top: '#FFFFFF', side: '#D8DBF0', bd: '#8B90C8', fg: NAVY, fw: 500, elev: 0,  mark: 1 };
  const S_CUR = { bg: NAVY, top: '#3B3BA0', side: '#000058', bd: NAVY,      fg: PAGE, fw: 700, elev: -4, mark: 0 };
  const pushState = (n, t, s) => {
    let a = FSTATE.get(n);
    if (!a) { a = []; FSTATE.set(n, a); }
    a.push({ t, ...s });
    a.sort((x, y) => x.t - y.t);
  };
  const stateAt = (n, t) => {
    const evs = FSTATE.get(n);
    let s = S0;
    if (evs) for (const e of evs) { if (t >= e.t) s = e; else break; }
    return s;
  };
  const setState = (n, t, st) => {
    pushState(n, t, st === 'cur' ? S_CUR : st === 'lit' ? S_LIT : S_CTX);
    to(nmOf(n), t, { opacity: st === 'ctx' ? DIMT : 1, duration: 0.15 });
    return n;
  };
  // 讲过的文件文字微退，主次分明
  const settle = (list, t) => to(list.map(nmOf), t, { opacity: DIMT, duration: 0.6, ease: 'power1.out' });
  // 一组文件依次抬升亮成实心深蓝（白字），停留到 tEnd 再退成轻盈已访态
  const sweep = (list, t0, dt, tEnd, restState) => {
    const rs = restState || S_LIT;
    list.forEach((n, k) => {
      const nm = nmOf(n), tIn = t0 + k * dt;
      pushState(n, tIn, S_CUR);
      pushState(n, tEnd, rs);
      to(nm, tIn, { opacity: rs === S_CTX ? DIMT : 1, duration: 0.15 });
    });
  };
  F((t) => {
    for (const n of Object.keys(cellEl)) {
      const s = stateAt(n, t);
      const e = cellEl[n], nm = nmOf(n), g3 = cell3d[n];
      if (e.style.backgroundColor !== s.bg) e.style.backgroundColor = s.bg;
      if (e.style.borderColor !== s.bd) e.style.borderColor = s.bd;
      const ty = (pos[n].y + s.elev) + 'px';
      if (e.style.top !== ty) e.style.top = ty;
      if (nm.style.color !== s.fg) nm.style.color = s.fg;
      if (nm.style.fontWeight !== String(s.fw)) nm.style.fontWeight = String(s.fw);
      const gkey = s.top + '|' + s.side + '|' + s.bd;
      if (g3._key !== gkey) {
        g3._key = gkey;
        g3.topP.setAttribute('fill', s.top); g3.topP.setAttribute('stroke', s.bd);
        g3.sideP.setAttribute('fill', s.side); g3.sideP.setAttribute('stroke', s.bd);
      }
      const mkOp = s.mark ? '1' : '0';
      if (g3.corner.getAttribute('opacity') !== mkOp) g3.corner.setAttribute('opacity', mkOp);
    }
  });

  // ── 分组标签 ──
  const mkLab = (x, y, text) => {
    const e = h('div', 'abs m-lab', world); px(e, x, y);
    h('span', 'nm', e, text);
    e.style.opacity = '0';
    return e;
  };
  const labProg = mkLab(X0, 164, '程序 · 2');
  const labCore = mkLab(cx(1), 164, '核心');
  const labLib = mkLab(X0, 576, '库');
  const labKey = (el, text, t) => keyed(el).at(t, { html: '<span class="nm">' + text + '</span>' });

  // ── 贯穿程序：02_counter.lua 与它的 28 行（28 根条：四列七行）──
  const card = h('div', 'abs m-card', world); px(card, X0, ry(2), CW, 166);
  const cardTitle = h('div', 'abs m-lab', world); px(cardTitle, X0 + 14, ry(2) + 8);
  h('span', 'nm', cardTitle, '02_counter.lua');
  cardTitle.style.opacity = '0';
  const cardLines = h('div', 'abs m-lab', world); px(cardLines, X0 + 14, ry(2) + 40);
  h('span', 'nm', cardLines, '28 行');
  cardLines.style.opacity = '0';
  const bars = h('div', 'abs m-bars', world); px(bars, X0 + 14, ry(2) + 76);
  for (let i = 0; i < 28; i++) {
    const b = h('i', '', bars); px(b, (i % 4) * 54, Math.floor(i / 4) * 12, 46, 10);
    b.style.background = 'currentColor';
  }
  // 卡片在 [a, b) 这段时间是实心深蓝的（白字），之后退成 rest；底色与字色同时换
  const CARD = [];
  const cardOn = (a, b, rest) => { CARD.push({ a, b, rest: rest || PAGE }); CARD.sort((x, y) => x.a - y.a); };
  const cardBgAt = (t) => {
    let bg = PAGE;
    for (const c of CARD) {
      if (t >= c.a && t < c.b) bg = NAVY;
      else if (t >= c.b) bg = c.rest;
    }
    return bg;
  };
  F((t) => {
    const bg = cardBgAt(t);
    const fg = bg === NAVY ? PAGE : (bg === SOFT ? NAVY : '#5A5A5A');
    if (card.style.backgroundColor !== bg) card.style.backgroundColor = bg;
    if (cardTitle.style.color !== fg) cardTitle.style.color = fg;
    if (cardLines.style.color !== fg) cardLines.style.color = fg;
  });

  // ── 注解带（右下）──
  const GX0 = 770, GW = 1010;
  const glossAt = (y, term, text, t, dur) => {
    const g = gloss(world, { x: GX0, y, w: GW, term, text });
    show(g, t, { y: 0, d: 0.35 });
    hide(g, t + dur, { y: 0, d: 0.4 });
    return g;
  };

  // 线画出来之前，箭头端点先藏起来（正放倒放严格一致）
  const arrowLater = (p, t) => {
    const id = p.getAttribute('marker-end');
    if (!id) return;
    p.removeAttribute('marker-end');
    F((tt) => {
      const on = tt >= t, cur = p.getAttribute('marker-end');
      if (on && cur !== id) p.setAttribute('marker-end', id);
      else if (!on && cur) p.removeAttribute('marker-end');
    });
  };

  // ── 数据片：沿格子下沿右下角停靠（y+46，彻底避开顶部文件名下伸部），位置与反白完全由 F(t) 确定性算出（零阴影，零深蓝撞深蓝）──
  const CHIP_W = 88, CHIP_H = 32;
  const chip = h('div', 'abs m-chip', world);
  px(chip, 0, 0, CHIP_W, CHIP_H);
  const chipTx = h('span', '', chip, '脚本');
  const chipKey = keyed(chipTx);
  const chipDock = (n, side = 'r') => ({ x: pos[n].x + (side === 'l' ? 14 : CW - CHIP_W - 6), y: pos[n].y + 46 });
  let chx = chipDock('lua.c').x, chy = chipDock('lua.c').y;
  const chipMoves = [];
  const chipMoveTo = (lx, ly, t, d) => {
    chipMoves.push({ t0: t, t1: t + d, x0: chx, y0: chy, x1: lx, y1: ly });
    chx = lx; chy = ly;
  };
  const chipAt = (n, t, d, side = 'r') => {
    const p = chipDock(n, side);
    chipMoveTo(p.x, p.y, t, d);
  };
  const chipPosAt = (t) => {
    let x = chipDock('lua.c').x, y = chipDock('lua.c').y;
    for (const m of chipMoves) {
      if (t < m.t0) break;
      const k = m.t1 > m.t0 ? clamp((t - m.t0) / (m.t1 - m.t0)) : 1;
      const s = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      x = m.x0 + (m.x1 - m.x0) * s;
      y = m.y0 + (m.y1 - m.y0) * s;
    }
    return [x, y];
  };
  const chipShow = [];   // 数据片在画面上的时段
  const chipOn = (a, b) => chipShow.push([a, b]);
  F((t) => {
    let vis = 0;
    for (const [a, b] of chipShow) {
      let k = 0;
      if (t >= a && t < b) k = Math.min(1, (t - a) / 0.3);
      else if (t >= b && t < b + 0.3) k = 1 - (t - b) / 0.3;
      if (k > vis) vis = k;
    }
    chip.style.opacity = vis.toFixed(3);
    const [px0, py0] = chipPosAt(t);
    const lx = px0.toFixed(1) + 'px', ly = py0.toFixed(1) + 'px';
    if (chip.style.left !== lx) chip.style.left = lx;
    if (chip.style.top !== ly) chip.style.top = ly;
    // 自动检测数据片下方是否为实心深蓝格：若是则反白为白底深蓝框（纯 border，零阴影）
    const mx = px0 + CHIP_W / 2, my = py0 + CHIP_H / 2;
    let onNavy = false;
    for (const n of Object.keys(pos)) {
      const p = pos[n];
      if (mx >= p.x && mx <= p.x + CW && my >= p.y - 6 && my <= p.y + CH + 6) {
        if (stateAt(n, t).bg === NAVY) onNavy = true;
        break;
      }
    }
    const bg = onNavy ? PAGE : NAVY;
    const fg = onNavy ? NAVY : PAGE;
    if (chip.style.backgroundColor !== bg) chip.style.backgroundColor = bg;
    if (chip.style.color !== fg) chip.style.color = fg;
    if (chip.style.borderColor !== NAVY) chip.style.borderColor = NAVY;
  });

  // ── 地图先排好；文件名在章节卡擦走之前就淡入到位（r11：原先卡片收走后才出现，露出 34 个没有名字的空格）──
  const TE = s.start + 0.55, T0 = c0 - 0.35;
  show(Object.keys(cellEl).map((n) => cellEl[n]), TE, { d: 0.45, stagger: 0.03 });
  show(card, TE + 0.2, { y: 0, d: 0.5 });
  sfx('whoosh', TE, { g: 0.4 });
  to(names, T0, { opacity: DIMT, duration: 0.3, stagger: 0.006 });
  to([cardTitle, cardLines], T0, { opacity: 1, duration: 0.4, stagger: 0.12 });

  // m1：src 目录里的两个程序 —— 说到哪个，哪个抬升亮成实心深蓝
  const t1a = T('m1', 'lua 点 c'), t1b = T('m1', 'lua C 点 c');
  setState('lua.c', t1a, 'cur');
  setState('luac.c', t1b, 'cur');
  sfx('pop', t1a, { g: 0.45 });
  sfx('pop', t1b, { g: 0.45 });
  show(labProg, T('m1', '两个程序'), { y: 0, d: 0.35 });
  hudFile(t1a, 'lua.c');

  // m2：其余的文件属于那个 C 库 —— 两个程序退回轻灰蓝已访态，32 个文件描上深蓝边
  const t2a = T('m2', '其余的文件'), t2b = T('m2', 'C 库');
  ['lua.c', 'luac.c'].forEach((n) => setState(n, t2a, 'lit'));
  show([labCore, labLib], t2a, { y: 0, d: 0.35, stagger: 0.15 });
  sfx('blip', t2a, { g: 0.4 });
  to([labCore, labLib], T('m2', '属于'), { color: NAVY, duration: 0.35 });
  DATA.files.core.concat(DATA.files.lib).forEach((n) => pushState(n, t2b, S_OUT));

  // m3：Makefile 把其中的 C 文件分成两组 —— 先画出分组框，m4 后收轻为 2px 建筑分组括号
  const ov = overlay(world);
  const rectCore = path(ov, 'M394,204 L1770,204 L1770,570 L394,570 Z', 'navy', { w: 4, arrow: false });
  const rectLib = path(ov, 'M114,612 L1770,612 L1770,796 L114,796 Z', 'navy', { w: 4, arrow: false });
  const brkCoreL = path(ov, 'M412,204 L394,204 L394,570 L412,570', '#8B90C8', { w: 2, arrow: false });
  const brkCoreR = path(ov, 'M1752,204 L1770,204 L1770,570 L1752,570', '#8B90C8', { w: 2, arrow: false });
  const brkLibL = path(ov, 'M132,612 L114,612 L114,796 L132,796', '#8B90C8', { w: 2, arrow: false });
  const brkLibR = path(ov, 'M1752,612 L1770,612 L1770,796 L1752,796', '#8B90C8', { w: 2, arrow: false });
  const t3a = T('m3', 'Makefile'), t3b = T('m3', '分成两组');
  glossAt(824, 'Makefile', '构建脚本：规定哪些 C 文件编成库、哪些编成程序', t3a, 7);
  sfx('tick', t3a, { g: 0.35 });
  draw(rectCore, t3a + 0.3, 0.9);
  draw(rectLib, t3b, 0.9);
  sfx('blip', t3b, { g: 0.35 });
  // m4 结束后把粗框平滑切换为轻盈 2px 分组括号，释放版面呼吸感
  const tSoft = T('m5') - 0.25;
  [rectCore, rectLib].forEach((p) => fromTo(p, tSoft, { opacity: 1 }, { opacity: 0, duration: 0.4, immediateRender: false }));
  [brkCoreL, brkCoreR, brkLibL, brkLibR].forEach((p) => fromTo(p, tSoft, { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: true }));

  // m4：20 个核心文件，12 个库文件 —— 依次亮起再落回轻盈已访态（不再满屏淡紫）
  const t4a = T('m4', '20 个核心文件'), t4b = T('m4', '12 个库文件');
  labKey(labCore, '核心 · 20', t4a);
  labKey(labLib, '库 · 12', t4b);
  sweep(DATA.files.core, t4a, 0.05, t4b - 0.08, S_LIT);
  sweep(DATA.files.lib, t4b, 0.07, t4b + 1.27, S_CTX);
  sfx('tick', t4a, { g: 0.35 });
  sfx('tick', t4b, { g: 0.35 });

  // m5：那 28 行交给 lua.c，核心文件一个接一个地动起来
  const t5a = T('m5', '28 行'), t5b = T('m5', 'lua 点 c'), t5c = T('m5', '核心文件');
  cardOn(t5a, t5b + 0.9, SOFT);
  sfx('pop', t5a, { g: 0.45 });
  chipMoveTo(chx, chy, t5b, 0.3);
  setState('lua.c', t5b, 'cur');
  sfx('blip', t5b, { g: 0.5 });
  sweep(DATA.files.core, t5c, 0.11, T('m6', 'lua 点 c'), S_CTX);

  // m6：lua.c 把脚本交给库去加载 —— 数据片到 lauxlib.c 停一下
  const t6a = T('m6', 'lua 点 c'), t6b = T('m6', '库');
  hudFile(t6a, 'lua.c');
  setState('lua.c', t6b, 'lit');
  chipAt('lauxlib.c', t6b, 0.7);
  setState('lauxlib.c', t6b + 0.65, 'cur');

  // m7：lzio 把读进来的数据接成一串字节
  const t7 = T('m7', 'L zio');
  setState('lauxlib.c', t7, 'lit');
  chipAt('lzio.c', t7, 1.4);
  setState('lzio.c', t7 + 1.35, 'cur');
  sfx('tick', t7, { g: 0.45 });
  hudFile(t7, 'lzio.c');

  // m8：llex 把字节切成一个个有意义的小单位
  const t8 = T('m8', 'L lex');
  setState('lzio.c', t8, 'lit');
  chipAt('llex.c', t8, 1.8);
  setState('llex.c', t8 + 1.75, 'cur');
  sfx('tick', t8, { g: 0.45 });
  hudFile(t8, 'llex.c');

  // m9：lparser 读懂语法，lcode 跟在后面写下指令
  const t9a = T('m9', 'L parser'), t9b = T('m9', 'L code'), t9i = T('m9', '指令');
  setState('llex.c', t9a, 'lit');
  chipAt('lparser.c', t9a, 1.4);
  setState('lparser.c', t9a, 'cur');
  setState('lparser.c', t9b, 'lit');
  chipAt('lcode.c', t9b, 1.4);
  setState('lcode.c', t9b + 1.35, 'cur');
  sfx('tick', t9a, { g: 0.45 });
  sfx('tick', t9b, { g: 0.45 });
  hudFile(t9a, 'lparser.c');
  hudFile(t9b, 'lcode.c');
  // 写下指令：注解带里排出五条真实的指令（02_counter.lua 主函数的头五条）
  const insCells = DATA.counter.listing[0].code.slice(0, 5).map((it, i) => {
    const c = cell(world, { x: GX0 + i * 192, y: 812, w: 180, h: 56, text: it.op, cls: 'solid' });
    c.style.fontSize = '28px';
    fadeIn(c, t9i + i * 0.08, { d: 0.25 });
    return c;
  });
  const gIns = gloss(world, { x: GX0, y: 896, w: GW, term: '指令', text: '虚拟机执行的一步操作' });
  fadeIn(gIns, t9b - 0.1, { d: 0.4 });

  // m10：整个脚本已经变成一个函数，交回 lua.c 手里
  const t10s = T('m10', '整个脚本'), t10f = T('m10', '函数');
  insCells.forEach((e) => fadeOut(e, t10s, { d: 0.3 }));
  fadeOut(gIns, t10f + 0.15, { d: 0.3 });
  chipKey.at(t10f, { html: '函数' });
  sfx('blip', t10f, { g: 0.5 });
  setState('lcode.c', t10f, 'lit');
  chipAt('lua.c', t10f, 1.4);
  hudFile(t10f, 'lua.c');            // r11：m10–m12 期间左上角原先一直停在 lcode.c
  setState('lua.c', t10f + 1.35, 'cur');
  settle(['lzio.c', 'llex.c', 'lparser.c', 'lcode.c'], t10f + 0.8);

  // m11–m12：可程序还一行都没有执行；lua.c 调用这个函数，程序才真正开始
  // 28 根条只表示源文件的行数。程序实际执行指令，不能用经过的时间推算已执行的源码行数（F10、P20）。
  const t11 = T('m11', '一行都没有'), t12 = T('m12'), t12a = T('m12', '调用'), t12b = T('m12', '真正开始'), t14d = T('m14', 'L do'), t15 = T('m15');
  cardOn(t11, t12b, PAGE);
  const statusCard = h('div', 'abs m-status', world); px(statusCard, X0, 824, 620, 82);
  const stLabel = h('div', 'abs', statusCard, '状态：已编译为函数，尚未执行');
  px(stLabel, 18, 10); css(stLabel, { font: '500 28px/1.2 "Inter","Sans SC"', color: NAVY });
  const stTrack = h('div', 'abs', statusCard); px(stTrack, 18, 56, 580, 10); stTrack.style.background = '#D8DCF0';
  const stFill = h('div', 'abs', stTrack); px(stFill, 0, 0, 0, 10); stFill.style.background = NAVY;
  fadeIn(statusCard, T('m11') + 0.1, { d: 0.35 });
  fadeOut(statusCard, t15 - 0.25, { d: 0.3 });
  let lastSt = '';
  F((t) => {
    bars.style.color = cardBgAt(t) === NAVY ? (t >= t12a ? PAGE : HL) : NAVY;
    // r11：「lvm.c 逐条执行指令」原先在念到「真正开始」时就切过去，比 lvm.c 点亮早了近 3 秒；改为念到 lvm 才切。
    // r11：「准备调用主函数」只闪现 0.6 秒就换成下一句，删掉这一档，文字与变色都落在念到「调用」上。
    // r11：ldo 一行原先等念到 Ldo 才换，只停 1.9 秒（13 个字要 3.9 秒），改为 ldo.c 变成当前文件时就换
    const msg = t < t12a ? '已加载，未执行'
      : t < t13a ? 'lua.c　调用主函数' : t < t14s ? 'lvm.c　逐条执行指令' : 'ldo.c　处理调用、返回与跳转';
    if (msg !== lastSt) { lastSt = msg; stLabel.textContent = msg; }
    // 状态卡在念到「调用」时才变深蓝（原先 m12 一开口就变，到「真正开始」之间画面停了约 3 秒）
    const callHot = (t >= t12a && t < t13a) || (t >= t14d && t < t15 - 0.25);
    const scBg = callHot ? NAVY : '#F6F7FC';
    if (statusCard.style.backgroundColor !== scBg) {
      statusCard.style.backgroundColor = scBg;
      stLabel.style.color = callHot ? PAGE : NAVY;
      stTrack.style.background = callHot ? '#3B3BA0' : '#D8DCF0';
      stFill.style.background = callHot ? PAGE : NAVY;
    }
    // r11：进度条从「已加载」到「ldo 接手」连续走完，不再每换一个阶段就从满格跳回 0
    const pCall = clamp((t - t11) / (t15 - t11));
    const fw = (580 * pCall).toFixed(1) + 'px';
    if (stFill.style.width !== fw) stFill.style.width = fw;
  });

  // m13：指令交给 lvm，一条一条地执行
  const t13a = T('m13', 'L V M');
  chipKey.at(t13a, { html: '指令' });
  sfx('blip', t13a, { g: 0.45 });
  setState('lua.c', t13a, 'lit');
  chipAt('lvm.c', t13a, 0.9, 'l');
  setState('lvm.c', t13a + 0.85, 'cur');
  chipAt('lvm.c', t13a + 1.0, 0.7, 'r');
  hudFile(t13a, 'lvm.c');

  // m14：函数的调用与返回、出错时的跳转归 ldo 管 —— 红色往返弧线收在 lvm.c 与 ldo.c 的 40px 通道内，绝不穿格
  const t14a = T('m14', '调用');
  const arc = path(ov, 'M' + (cx(1) + CW + 8) + ',' + (ry(1) + 26) + ' Q' + (cx(1) + CW + 23) + ',' + (ry(1) + 18) + ' ' + (cx(2) - 3) + ',' + (ry(1) + 26), 'red', { w: 3 });
  const arcRet = path(ov, 'M' + (cx(2) - 3) + ',' + (ry(1) + 52) + ' Q' + (cx(1) + CW + 23) + ',' + (ry(1) + 60) + ' ' + (cx(1) + CW + 8) + ',' + (ry(1) + 52), 'red', { w: 2.5, dashed: '5 4' });
  // 描线前虚线偏移等于全长，圆头线帽会在起点留下一个红点（从本章开头一直挂在 lvm.c 右边）：描线的路径都改平头
  arc.setAttribute('stroke-linecap', 'butt');
  arrowLater(arc, t14a);
  draw(arc, t14a, 0.6);
  arrowLater(arcRet, T('m14', '返回'));
  draw(arcRet, T('m14', '返回'), 0.6, { dash: '5 4' });
  sfx('tick', t14a, { g: 0.4 });
  setState('lvm.c', t14a, 'lit');
  // r11：数据片「指令」原先滑到 ldo.c 上停到 m16，像是在说指令交给 ldo；它留在 lvm.c 的停靠位（m14 讲的是调用、返回与跳转）
  const t14s = t14a + 0.95;   // ldo.c 变成当前文件的时刻；状态卡也在此刻换成 ldo，念到 Ldo 时再变深蓝
  setState('ldo.c', t14s, 'cur');
  sfx('pop', t14d, { g: 0.45 });
  hudFile(t14d, 'ldo.c');
  // m14 讲的三件事，各写一块小牌（不逐字重复旁白）
  const doTags = [['调用', T('m14', '调用')], ['返回', T('m14', '返回')], ['跳转', T('m14', '跳转')]].map(([w, t], i) => {
    const e = h('div', 'abs m-tag', world, w);
    px(e, GX0 + i * 150, 830, 130, 52);
    fadeIn(e, t, { d: 0.25 });
    return e;
  });
  doTags.forEach((e) => fadeOut(e, t15, { d: 0.3 }));

  // m15：四行输出，各自牵动了别的文件 —— 四行依次打出，都是实心深蓝的
  setState('ldo.c', t15, 'lit');
  settle(['lvm.c'], t15 + 0.8);
  [arc, arcRet].forEach((p) => to(p, t15, { opacity: 0, duration: 0.4 }));
  const outs = DATA.counter.out.map((line, i) => {
    const r = h('div', 'abs m-row', world, line.replace(/\t/g, '    ')); px(r, 120, 812 + i * 34, 620, 34);
    appear(r, t15 + i * 0.5);
    sfx('pop', t15 + i * 0.5, { g: 0.4 });
    return r;
  });
  const rowSet = (r, t, on) => to(r, t, { backgroundColor: on ? NAVY : SOFT, color: on ? PAGE : NAVY, duration: 0.25 });

  // m16：计数器的数住在一张表里，那是 ltable 的事 —— 其余三行退回轻灰蓝
  const t16a = T('m16', '计数器'), t16t = T('m16', '表'), t16c = T('m16', 'L table');
  // m16–m20 讲的是表、闭包、值这些内部结构，数据片先收起来（m21 讲程序与标准库时再拿出来）
  chipOn(t5b, t16a);
  // r11：原先在这里把数据片文字换回「脚本」，可数据片同一刻就开始退场，结果「脚本」只闪现 0.1 秒；退场后到 m21 再出现时直接换成「请求」
  [1, 2, 3].forEach((i) => rowSet(outs[i], t16a, false));
  // 「表」与「闭包」顺序复用同一 y=824 注解槽，前者在后者进场前干净退出，零重叠
  const t17a = T('m17', '函数'), t17b = T('m17', '接着走'), t17c = T('m17', 'L func');
  // 「表」的注解留到「闭包」进场前 0.45 秒再退（原来 m17 一开口就退，只稳定 2.8 秒，不够读）
  const tTabHide = t17b - 0.45;
  glossAt(824, '表', '按键存取值的结构', t16t, Math.max(1.2, tTabHide - t16t));
  setState('ltable.c', t16t, 'cur');
  sfx('tick', t16c, { g: 0.4 });
  hudFile(t16c, 'ltable.c');

  // m17：函数返回以后计数器还能接着走，靠的是 lfunc
  setState('ltable.c', t17a, 'lit');
  rowSet(outs[0], t17a, false);
  glossAt(824, '闭包', '函数和它引用的外层变量组成的对象', t17b, 5.5);
  setState('lfunc.c', t17b, 'cur');
  sfx('tick', t17c, { g: 0.4 });
  hudFile(t17c, 'lfunc.c');

  // m18：停下与醒来、抛出与接住，都要经过 ldo —— 三行输出依次亮起
  const t18a = T('m18', '停下'), t18b = T('m18', '醒来'), t18c = T('m18', '抛出'), t18d = T('m18', 'L do');
  setState('lfunc.c', t18a, 'lit');
  rowSet(outs[1], t18a, true); rowSet(outs[2], t18b, true); rowSet(outs[3], t18c, true);
  [1, 2, 3].forEach((i) => rowSet(outs[i], t18d - 0.9, false));
  setState('ldo.c', t18d, 'cur');
  sfx('tick', t18d, { g: 0.4 });
  hudFile(t18d, 'ldo.c');
  settle(['ltable.c', 'lfunc.c'], t18d + 0.8);

  // m19：值怎样表示，字符串怎样管理
  const t19a = T('m19', '值'), t19b = T('m19', '字符串');
  setState('ldo.c', t19a, 'lit');
  setState('lobject.c', t19a, 'cur');
  setState('lstring.c', t19b, 'cur');
  sfx('tick', t19a, { g: 0.4 });
  sfx('tick', t19b, { g: 0.4 });
  hudFile(t19a, 'lobject.c');

  // m20：内存怎样分配、怎样收回，也各有各的文件
  const t20 = T('m20'), t20a = T('m20', '分配'), t20b = T('m20', '收回');
  setState('lobject.c', t20, 'lit'); setState('lstring.c', t20, 'lit');
  setState('lmem.c', t20a, 'cur');
  setState('lgc.c', t20b, 'cur');
  setState('lmem.c', t20b + 0.9, 'lit');
  setState('lgc.c', t20b + 0.9, 'lit');
  sfx('tick', t20a, { g: 0.4 });
  sfx('tick', t20b, { g: 0.4 });
  settle(['lobject.c', 'lstring.c'], t20a + 0.8);
  hudFile(t20a, 'lmem.c');
  hudFile(t20b, 'lgc.c');

  // m21：lua.c 和标准库都不直接碰这些内部结构 —— 程序、标准库、内部结构，三块先后亮成实心深蓝
  const t21a = T('m21', 'lua 点 c'), t21b = T('m21', '标准库'), t21c = T('m21', '内部结构');
  chipOn(t21a, Infinity);
  // 数据片回到 lua.c 时就写「请求」：它此刻等着进核心，m22 才沿 lapi 走进去（原先先写着 m16 留下的「脚本」，到 m22 才改字）
  chipKey.at(t21a - 0.35, { html: '请求' });
  chipAt('lua.c', t21a - 0.3, 0.3);
  setState('lua.c', t21a, 'cur');
  sfx('blip', t21b, { g: 0.4 });
  DATA.files.lib.forEach((n, k) => setState(n, t21b + k * 0.03, 'cur'));
  settle(['lmem.c', 'lgc.c'], t21b + 0.8);
  // 「这些内部结构」：重新描出核心那一圈粗框，不再把 20 个核心文件也染成深蓝（原来整张图 33 格同时实心深蓝，看不出谁碰不到谁）
  fromTo(rectCore, t21c, { opacity: 0 }, { opacity: 1, duration: 0.35, immediateRender: false });
  to(rectCore, T('m22', 'L API') - 0.1, { opacity: 0, duration: 0.35 });
  sfx('blip', t21c, { g: 0.35 });
  hudFile(t21a, 'lua.c');

  // m22：它们只通过 lapi 留出的接口，和核心打交道 —— lapi.c 在念到 L API 时点亮成实心深蓝，念到「核心」后 1.25 秒退回已访态，只剩目标 lvm.c 是实心深蓝
  const t22 = T('m22'), t22a = T('m22', 'L API'), t22b = T('m22', '接口'), t22c = T('m22', '核心');
  glossAt(824, 'C API', '宿主调用 Lua 的公开接口', t22, 5);
  setState('lua.c', t22a, 'lit');
  DATA.files.lib.forEach((n) => setState(n, t22a, 'ctx'));
  sfx('blip', t22a, { g: 0.45 });
  hudFile(t22a, 'lapi.c');
  DATA.files.core.forEach((n) => { if (n !== 'lapi.c') setState(n, t22a, 'lit'); });
  setState('lapi.c', t22a, 'cur');          // r11：旁白说 lapi 时，它原先是唯一没点亮的格子
  chipAt('lapi.c', t22a, 0.6);
  chipAt('lvm.c', t22c, 0.9);
  setState('lvm.c', t22c, 'cur');
  setState('lapi.c', t22c + 1.25, 'lit');
  // r11：原先这里把 ltable.c 设成实心深蓝，旁白从没提到它，删去
  // 三条正交通道走线：沿列间沟道与核心/库横沟汇入 lapi.c，绝不斜穿任何文件格
  const w1 = path(ov, 'M' + (X0 + CW + 7) + ',' + (ry(0) + 38) + ' L383,' + (ry(0) + 38) + ' L383,' + (ry(3) + 38) + ' L' + (cx(1) - 2) + ',' + (ry(3) + 38), 'navy', { w: 2.5 });
  arrowLater(w1, t22b);
  draw(w1, t22b, 0.8);
  const w2 = path(ov, 'M760,' + (LIBY - 4) + ' L760,592 L' + (cx(1) + CW / 2) + ',592 L' + (cx(1) + CW / 2) + ',' + (ry(3) + CH + 2), 'navy', { w: 2.5 });
  arrowLater(w2, t22b + 0.2);
  draw(w2, t22b + 0.2, 0.6);
  const w3 = path(ov, 'M' + (cx(1) + CW + 7) + ',' + (ry(3) + 38) + ' L664,' + (ry(3) + 38) + ' L664,' + (ry(1) + 38) + ' L' + (cx(1) + CW + 9) + ',' + (ry(1) + 38), 'navy', { w: 2.5 });
  arrowLater(w3, t22c);
  draw(w3, t22c, 0.7);
  sfx('whoosh', t22b, { g: 0.4 });
  [rectCore, rectLib, w1, w2, w3].forEach((p) => p.setAttribute('stroke-linecap', 'butt'));
});
