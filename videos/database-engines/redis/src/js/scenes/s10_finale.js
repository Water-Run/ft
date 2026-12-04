// 10 七个引擎：第一集那一行（16 字节）与这一集的 Alice（27 字节）→ 第一集的那句话 → 机制：MyISAM 最少，后面五集陆续出现日志、事务、行级锁、旧版本，文件的样子也在变
// → 六个都在磁盘上；Redis 放进内存，机制又少了 → 进程一被杀，靠的仍是磁盘上那一份（回到开场那一幕）→ 七个引擎，同样的五个问题 → 摊开来看都是字节与规则 → 没讲到的引擎，从这五个问题读起
// 各引擎有哪些机制取自前六集的旁白（FACTS S19）；画面上的字节：第一集那一行按第一集讲的字段排（S14），Alice 的 27 字节是真实回显（L03）。
scene('finale', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  P.frame(makeCamera(world), world, s);   // 镜头：按每段旁白里实际在场的内容取景（parts.js 的 P.frame）
  const ov = overlay(world);
  const crumbEl = P.crumb(world, s, '', c0 + 0.1); crumbEl.style.top = '30px';   // 七列的列名在 y=100，页顶小字往上让一点

  /* 第一集那一行 与 这一集的 Alice */
  const term = P.term(world, 120, 140, 1100, 160); term.el.style.fontSize = '28px';
  const tQ = T('z1', '查询') - 0.5;
  wipe(term.el, tQ, { dir: 'l', d: 0.5 });
  sfx1('tick', tQ, { g: 0.35 });
  term.line('<span class="p">mysql&gt;</span> <span class="c">SELECT * FROM users WHERE name = \'alice\';</span>', tQ + 0.1);
  term.line('| 1 | <span class="v">alice</span> | 30 |　<span class="d">1 row in set (0.007 sec)</span>', T('z1', 'alice'));
  const ep1 = P.tag(world, 'dark', 1260, 140, '第一集 · MyISAM'); show(ep1, tQ + 0.2, { x: -12, y: 0 });
  // 16 个字节：标志 1、id 4、名字 10（空格补齐）、年龄 1
  const RX = 120, RY = 360, SZ = 52;
  const row16 = h('div', 'bytes', world); px(row16, RX, RY);
  const cells16 = [['标志', 1], ['id', 4], ['alice', 10], ['30', 1]];
  const parts16 = [];
  cells16.forEach(([lab, n], j) => {
    for (let i = 0; i < n; i++) {
      const txt = j === 2 ? ('alice'[i] || '␣') : (j === 3 ? '30' : '&nbsp;');
      const e = h('span', 'byte', row16, txt);
      css(e, { width: SZ + 'px', background: j === 2 ? C.dusk : C.dusk90, marginRight: (i === n - 1 ? 10 : 2) + 'px', fontSize: '30px', lineHeight: '56px', color: j === 2 && i >= 5 ? C.dusk50 : C.white });
      parts16.push(e);
    }
  });
  const l16 = P.txt(world, RX, RY + 66, '数据文件 .MYD 里的一行：标志 1、id 4、名字 10、年龄 1，共 16 个字节', 'nw', `font-size:28px;color:${C.dusk30}`);
  const tRow = T('z2', '十六个字节');
  // 「一行」时一个字节一个字节排出来，到「十六个字节」排满
  const tLine = Math.min(L.cues.z2.start + 0.2, tRow - 1.5);
  appear(row16, tLine - 0.05); parts16.forEach((e, i) => show(e, tLine + i * ((tRow - tLine) / 16), { y: -12, d: 0.3 })); show(l16, tRow, { y: 8 });
  const lp = P.bytes(world, RX, RY + 150, { size: SZ, labels: false });
  // 两行各自的长度写在行尾：16 对 27
  const n16 = P.txt(world, RX + 16 * (SZ + 2) + 3 * 8 + 40, RY - 24, '16', 'num', `font-size:96px;color:${C.white}`);
  const n27 = P.txt(world, RX + lp.width + 40, RY + 126, '27', 'num', `font-size:96px;color:${C.redSoft}`);
  slam(n16, tRow - 0.5, { from: 1.3 });
  sfx1('thud', tRow - 0.5, { g: 0.4 });   // 16 个字节
  const l27 = P.txt(world, RX, RY + 216, 'Redis 内存里 Alice 的值：27 个字节', 'nw', `font-size:28px;color:${C.dusk30}`);
  const tLp = T('z2b', '27 个字节');
  // 「这一集的 Alice」时 27 个字节一个个排出来，「27 个字节」时写上长度
  const tLp0 = Math.min(T('z2b', 'Alice') - 0.1, tLp - 1.0);
  appear(lp.el, tLp0 - 0.05); lp.spans.forEach((e, i) => show(e, tLp0 + i * ((tLp - tLp0) / 27), { y: -12, d: 0.3 })); show(l27, tLp, { y: 8 }); slam(n27, tLp + 0.2, { from: 1.3 });
  sfx1('thud', tLp + 0.2, { g: 0.45 });   // 27 个字节
  // 第一集的那句话：三个文件
  const tRule = T('z3', '那一集');
  const FILES = ['.frm', '.MYD', '.MYI'];
  const fEls = FILES.map((f, i) => { const e = P.blk(world, (i === 1 ? 'line' : 'dark') + ' mono', 1260 + i * 180, 200, 160, 100, f, 32); show(e, tRule + i * 0.12, { y: 14 }); return e; });
  const myd = P.line(ov, 'M1520 304 C 1520 340, 900 330, 760 356', 'red', { w: 2.5, arrow: true }); arrowIn(myd, tRule + 1.0, 0.6);
  to(fEls[1], tRule + 1.0, { background: C.redDeep, duration: 0.3 });
  const eng = P.box(world, 1240, 186, 540, 128, `background:${C.dusk70};border-radius:10px`); eng.dataset.overlapOk = ''; world.insertBefore(eng, world.firstChild);
  wipe(eng, T('z3', '实现一个引擎') - 0.1, { dir: 'l', d: 0.5 }); exit(eng, T('z4', 'MyISAM') - 0.9, { y: -30, d: 0.35 });
  sfx1('pop', T('z3', '实现一个引擎'), { g: 0.4 });
  const fL = P.txt(world, 1260, 312, '一张表，三个文件', 'nw', `font-size:28px;color:${C.dusk30}`); show(fL, tRule + 0.4, { y: 8 });
  const rules = P.txt(world, 1260, 360, '＋ 读写的规则', 'nw', `font-size:40px;font-weight:800;color:${C.redSoft}`);
  show(rules, T('z3b', '读写的规则'), { y: 12 });
  parts16.forEach((e, i) => { const t = T('z3b', '本质上') + i * 0.03; const bg = e.style.background, fg = e.style.color; tl.fromTo(e, { backgroundColor: C.white }, { backgroundColor: bg, duration: 1.0, immediateRender: false }, t); tl.set(e, { color: C.midnight }, t); tl.set(e, { color: fg }, t + 0.5); });
  fEls.forEach((e, i) => { tl.fromTo(e, { backgroundColor: C.dusk70 }, { backgroundColor: i === 1 ? C.redDeep : C.dusk, duration: 0.9, immediateRender: false }, T('z3b', '这些文件') + i * 0.1); });

  /* 机制的阶梯：七列，上面是内存，下面是磁盘（开场第三屏的那两层） */
  const tM = T('z4', 'MyISAM') - 0.5;
  hide(myd, tM - 0.4, { y: 0, d: 0.3 });
  [term.el, ep1, row16, l16, lp.el, l27, n16, n27, fL, rules, ...fEls].forEach((e, i) => exit(e, tM - 0.4 + (i % 6) * 0.03, { y: -30, d: 0.35 }));
  const memBand = P.box(world, 120, 150, 1680, 200, `background:${C.dusk9}`);
  const dskBand = P.box(world, 120, 380, 1680, 470, `background:${C.dusk}`);
  const memL = P.txt(world, 140, 230, '内存', 'lab'), dskL = P.txt(world, 140, 400, '磁盘', 'lab');
  wipe(memBand, tM, { dir: 'l', d: 0.6 }); wipe(dskBand, tM + 0.1, { dir: 'l', d: 0.6 }); show(memL, tM + 0.3, { x: -12, y: 0 }); show(dskL, tM + 0.4, { x: -12, y: 0 });
  sfx1('whoosh', tM, { g: 0.35 });   // 内存、磁盘两层铺开
  const ENG = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
  // 按列高亮：讲到哪个引擎，它那一列（跨内存、磁盘两层）亮起；块建在两层之后、机制格之前，所以垫在机制格下面
  const X0c = 290, Wc = 180, Gc = 10;
  const colSteps = [];
  const colHL = (t, i) => colSteps.push([t, i]);
  const buildColHL = () => {
    const st = colSteps.filter((x) => Number.isFinite(x[0])).sort((a, b) => a[0] - b[0]);
    st.forEach((s, k) => {
      if (s[1] == null) return;
      const e = P.box(world, X0c + s[1] * (Wc + Gc) + 2, 150, Wc - 4, 700, 'background:#31606f;border-radius:8px');
      e.dataset.name = '这一列'; e.dataset.overlapOk = '';
      tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: 'none', immediateRender: true }, s[0]);
      const nx = st[k + 1]; if (nx) tl.to(e, { autoAlpha: 0, duration: 0.12, ease: 'none' }, nx[0]);
    });
  };
  colHL(T('z4', 'MyISAM'), 0); colHL(T('z4', '不记日志'), null); colHL(T('z4', '一把表锁'), 0); colHL(Tend('z4'), null);
  colHL(T('z6', '按列'), 4); colHL(T('z6', '按文档'), 5); colHL(T('z6', '一个文件'), 3); colHL(Tend('z6'), null);
  colHL(T('z10', 'Redis'), 6); colHL(T('z11', '一个线程'), null); colHL(T('z11', '不留旧版本'), 6); colHL(T('z11', '不回滚'), null); colHL(Tend('z11'), 6); colHL(T('z12', '被杀'), null);
  buildColHL();
  // 每个引擎有哪些机制（S19）：日志、事务、行级锁、旧版本；ClickHouse 的「旧版本」是旧片段
  const HAS = {
    MyISAM: [['表锁', 1]],
    InnoDB: [['日志', 1], ['事务', 1], ['行级锁', 1], ['旧版本', 1]],
    PostgreSQL: [['日志', 1], ['事务', 1], ['行级锁', 1], ['旧版本', 1]],
    SQLite: [['日志', 1], ['事务', 1], ['锁整个文件', 1]],
    ClickHouse: [['旧片段', 1]],
    MongoDB: [['日志', 1], ['事务', 1], ['旧版本', 1]],
  };
  const SHAPE = { SQLite: '一个文件', ClickHouse: '按列', MongoDB: '按文档' };
  const X0 = 290, W = 180, G = 10;   // 七列之后留出第八列的位置（终章最后一句）
  const colX = (i) => X0 + i * (W + G);
  const heads = [];
  ENG.forEach((e, i) => {
    const hd = P.txt(world, colX(i), 100, e, 'nw', `width:${W}px;text-align:center;font-size:${e.length > 8 ? 27 : 30}px;font-weight:700;color:${i === 6 ? C.redSoft : C.white}`);
    heads.push(hd);
  });
  const tMy = T('z4', 'MyISAM');
  show(heads[0], tMy - 0.2, { y: 10 });
  const chips = {};
  const chip = (eng, k, lab, t) => {
    const i = ENG.indexOf(eng);
    const e = P.blk(world, 'dark', colX(i) + 12, 800 - (k + 1) * 74, W - 24, 62, lab, 26);
    sfx1('tick', t, { g: 0.28, p: (colX(i) + W / 2 - 960) / 1400 });   // 机制一格格落进各列
    slide(e, t, { y: 30, d: 0.4 }); (chips[eng] = chips[eng] || []).push(e); return e;
  };
  chip('MyISAM', 0, '表锁', T('z4', '一把表锁'));
  const mNo = P.txt(world, colX(0) + 12, 560, '不记日志<br>没有事务', 'wrap', `font-size:28px;color:${C.dusk10};width:${W - 24}px;text-align:center;line-height:1.5`);
  show(mNo, T('z4', '不记日志'), { y: 8 });
  const tMore = T('z5', '后面五集');
  ['InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB'].forEach((e, j) => {
    show(heads[j + 1], tMore - 0.2 + j * 0.12, { y: 10 });
    HAS[e].forEach(([lab], k) => chip(e, k, lab, T('z5', '日志') - 0.2 + j * 0.25 + k * 0.12));
  });
  // 讲到哪种机制，各引擎里那一格一起闪红（机制格是这一刻正在讲的东西）
  const flashChips = (word, t) => { for (const list of Object.values(chips)) for (const e of list) if (e.textContent === word) { tl.fromTo(e, { backgroundColor: C.dusk, color: C.white }, { backgroundColor: C.red, color: C.midnight, duration: 0.15, ease: 'none', immediateRender: false }, t); tl.to(e, { backgroundColor: C.dusk, color: C.white, duration: 0.35, ease: 'power1.inOut' }, t + 1.0); } };   // 红底深字停 1 秒，再一起退回，中途不出现浅字压浅底
  ['日志', '事务', '行级锁', '旧版本'].forEach((w) => flashChips(w, T('z5', w)));
  // 文件的样子
  const tShape = T('z6', '文件的样子');
  const shapeEls = [];
  Object.entries(SHAPE).forEach(([e, lab], j) => {
    const i = ENG.indexOf(e);
    const sh = P.tag(world, 'red', colX(i) + 12, 420, lab); shapeEls.push(sh);
    show(sh, T('z6', { SQLite: '一个文件', ClickHouse: '按列', MongoDB: '按文档' }[e]), { y: -10 });
  });
  // 六个都在磁盘上
  const shapeL = P.txt(world, 300, 405, '文件的样子：', 'nw', `font-size:28px;color:${C.dusk10}`); show(shapeL, tShape, { x: -12, y: 0 }); shapeEls.push(shapeL);
  const tDisk = T('z9', '六个引擎');
  fromTo(dskBand, tDisk, { backgroundColor: C.dusk }, { backgroundColor: '#1c4152', duration: 0.15 });
  to(dskL, T('z9', '磁盘上'), { color: C.white, scale: 1.15, duration: 0.4 });
  tl.to(dskBand, { backgroundColor: '#24495a', duration: 0.4 }, T('z9', '磁盘上'));
  tl.to(memBand, { backgroundColor: C.midnight, duration: 0.4 }, T('z9', '磁盘上'));
  tl.to(memBand, { backgroundColor: C.dusk9, duration: 0.4 }, T('z10', 'Redis') - 0.2);
  // Redis：放进内存，机制又少了
  const tR = T('z10', 'Redis');
  show(heads[6], tR - 0.2, { y: 10 });
  const red = P.blk(world, 'red', colX(6) + 12, 175, W - 24, 150, '数据', 32);
  slide(red, T('z10', '内存'), { y: 300, d: 0.7, ease: 'power3.out' }); sfx('pop', T('z10', '内存') + 0.4, { g: 0.5 });
  const rChips = [['一个线程', T('z11', '一个线程')], ['不留旧版本', T('z11', '不留旧版本')], ['出错不回滚', T('z11', '不回滚')]];
  const rChipEls = rChips.map(([lab, t], k) => { const e = P.blk(world, 'line', colX(6) + 12, 800 - (k + 1) * 74, W - 24, 62, lab, 24); slide(e, t, { y: 30, d: 0.4 }); tl.fromTo(e, { backgroundColor: 'rgba(138,34,28,1)' }, { backgroundColor: 'rgba(138,34,28,0)', duration: 1.6, immediateRender: false }, t + 0.45); return e; });
  // 进程一被杀：回到开场那一幕
  const tK = T('z12', '被杀');
  const hole = P.blk(world, 'ghost', colX(6) + 12, 175, W - 24, 150, '', 30); hole.style.borderColor = C.red;
  appear(hole, tK); to(red, tK, { opacity: 0, duration: 0.35 }); sfx('error', tK, { g: 0.4 });
  const copy = P.blk(world, 'ghost', colX(6) + 12, 400, W - 24, 110, '另存的一份', 26); copy.style.borderColor = C.red; copy.style.color = C.white;
  show(copy, T('z12', '找回数据') - 0.2, { y: 10 });
  const up = P.line(ov, `M${colX(6) + W / 2} 396 L ${colX(6) + W / 2} 334`, 'red', { w: 3, arrow: true });
  arrowIn(up, T('z12b', '磁盘上'), 0.5);
  const back = P.blk(world, 'red', colX(6) + 12, 175, W - 24, 150, '数据', 32);
  show(back, T('z12b', '那一份'), { y: 30, d: 0.6 });
  tl.fromTo(dskBand, { backgroundColor: '#244b5c' }, { backgroundColor: '#1c4152', duration: 1.2, immediateRender: false }, T('z12b', '磁盘上'));

  /* 七个引擎，同样的五个问题 */
  const tX13 = T('z13', '七个引擎');
  const t5 = Math.min(T('z13', '五个问题') - 0.3, tX13 + 0.15);   // 七列一收起，五个问题就横着铺开，中间不留空屏
  const all = [memBand, dskBand, memL, dskL, mNo, hole, copy, back, ...Object.values(chips).flat(), ...shapeEls, ...rChipEls];
  const QS = ['数据怎么放', '怎么找', '改和删', '怎么并发', '出错怎么办'];
  // 七列压成七个名字，五个问题横贯七列
  all.forEach((e, i) => exit(e, tX13 + (i % 8) * 0.03, { y: 24, d: 0.4 }));
  hide(up, tX13, { y: 0, d: 0.4 });
  const qEls = QS.map((q, j) => {
    const y = 470 + j * 80;
    const ln = P.box(world, 290, y + 26, 1520, 2, `background:${C.dusk70}`);
    const qe = P.txt(world, 120, y, q, 'nw', `font-size:34px;font-weight:800`);
    wipe(ln, t5 + 0.3 + j * 0.12, { dir: 'l', d: 0.7 }); show(qe, t5 + 0.3 + j * 0.12, { x: -16, y: 0 });
    ENG.forEach((e, i) => { const d = P.box(world, colX(i) + W / 2 - 9, y + 18, 18, 18, `background:${i === 6 ? C.red : C.dusk10};border-radius:50%`); show(d, t5 + 0.6 + j * 0.12 + i * 0.05, { y: 0, s: 2, d: 0.3 }); });
    return [qe, ln];
  });
  // 摊开来看：都是字节，和读写这些字节的规则（两行字节回来）
  const tB = T('z14', '摊开来看');
  qEls.flat().forEach((e) => to(e, tB - 0.3, { opacity: 0.25, duration: 0.5 }));
  heads.forEach((e) => to(e, tB - 0.3, { opacity: 0.25, duration: 0.5 }));
  const row16b = h('div', 'bytes', world); px(row16b, 120, 200);
  cells16.forEach(([lab, n], j) => { for (let i = 0; i < n; i++) { const e = h('span', 'byte', row16b, j === 2 ? ('alice'[i] || '␣') : (j === 3 ? '30' : '&nbsp;')); css(e, { width: SZ + 'px', background: j === 2 ? C.dusk : C.dusk90, marginRight: (i === n - 1 ? 10 : 2) + 'px', fontSize: '30px', lineHeight: '56px' }); } });
  const lp2 = P.bytes(world, 120, 300, { size: SZ, labels: false });
  wipe(row16b, tB, { dir: 'l', d: 0.6 }); appear(lp2.el, tB + 0.15); lp2.spans.forEach((e, i) => show(e, tB + 0.2 + i * 0.02, { y: -10, d: 0.3 }));
  sfx1('whoosh', tB, { g: 0.3 });
  // 摊开来看：一道光扫过两行字节
  const sw = P.box(world, 120, 196, 120, 8, `background:${C.red};border-radius:2px`);   // 字节下面走过的一条红线
  const s0 = T('z14', '都是字节'), s1 = Math.max(s0 + 1.2, T('z14', '规则') - 0.1);
  // 红线走过的字节逐个点亮（黄绿内框），亮过的留着，到这一句说完再退
  const lit = [...row16b.children, ...lp2.spans], n0 = row16b.children.length;
  F((t) => { const k = clamp((t - s0) / (s1 - s0)), on = t < Tend('z14') + 0.6; lit.forEach((e, i) => { const f = i < n0 ? i / n0 * 0.5 : 0.5 + (i - n0) / lp2.spans.length * 0.5; const v = on && k > 0 && f < k ? '3px solid #dcff1e' : ''; if (e.style.outline !== v) { e.style.outline = v; e.style.outlineOffset = '-3px'; } }); });
  F((t) => { const k = clamp((t - s0) / (s1 - s0)); sw.style.opacity = t > s0 && t < s1 + 0.2 ? 1 : 0; const row = k < 0.5 ? 0 : 1, kk = (k % 0.5) * 2; sw.style.top = (262 + row * 100) + 'px'; sw.style.left = (120 + kk * (row ? 1400 : 880)) + 'px'; });
  const rule2 = P.txt(world, 1200, 210, '＋ 读写的规则', 'nw', `font-size:44px;font-weight:800;color:${C.redSoft}`);
  show(rule2, T('z14', '规则'), { x: -16, y: 0 });
  sfx1('chime', T('z14', '规则'), { g: 0.55 });
  // 没讲到的引擎：第八列，空着，等这五个问题
  const tNew = T('z16', '没有讲到的引擎');
  const eighth = P.blk(world, 'ghost', colX(7) + 6, 450, W - 12, 400, '', 40); eighth.style.borderColor = C.white; eighth.style.background = C.dusk90;
  const eq = P.txt(world, colX(7) + W / 2 - 34, 590, '?', 'num', `font-size:120px;color:${C.white}`); eq.dataset.overlapOk = '';
  show(eighth, tNew, { y: 20, d: 0.6 }); slam(eq, tNew + 0.4, { from: 1.4 }); sfx('thud', tNew + 0.4, { g: 0.5 });
  qEls.forEach(([qe, ln], j) => { to(qe, T('z16', '五个问题') + j * 0.1, { opacity: 1, duration: 0.4 }); to(ln, T('z16', '五个问题') + j * 0.1, { opacity: 1, duration: 0.4 }); });
  // 片名卡停留：五个问题一个个落进第八列；最后一行系列名
  const tz = L.cues.zT.start;
  QS.forEach((q, j) => { const d = P.box(world, colX(7) + 14, 470 + j * 80 + 2, W - 28, 50, `background:${C.white};border-radius:6px`); show(d, Tend('z16') + 0.4 + j * 0.9, { y: -20, s: 1.2, d: 0.35 }); });
  to(eq, Tend('z16') + 0.1, { opacity: 0, duration: 0.4 });   // 「?」先退，五个问题的点再落进这一列，不叠在一起
  const fin = P.txt(world, 120, 900, '一个数据库引擎是如何实现的？　全七集', 'nw', `font-size:30px;color:${C.dusk30}`); show(fin, tz + 2.6, { y: 10 });
  const dimEnd = P.box(world, 0, 0, 1920, 1080, `background:${C.midnight}`); dimEnd.dataset.overlapOk = '';
  fromTo(dimEnd, tz + 3.6, { autoAlpha: 0 }, { autoAlpha: 0.72, duration: 1.4, ease: 'power1.inOut' });
  world.appendChild(fin);   // 系列名那一行留在退暗层上面

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    [L.cues.zT.start - 0.7, [colX(0) - 10, 80, 8 * (W + G) + 20, 60]],
    S('z2b', '这一集', [100, 480, 1680, 160]),
    [L.cues.zT.start + 0.8, [colX(7) - 60, 430, W + 90, 440]],
    S('z2', '十六个字节', [100, 400, 1200, 80]),
    S('z3', '引擎', [1240, 290, 580, 140]),
    S('z4', '不记日志', [100, 500, 560, 200]),
    S('z9', '磁盘上', [120, 130, 1680, 740]),
    S('z11', '不留旧版本', [colX(6) - 10, 640, W + 20, 90]),
    S('z12b', '那一份', [colX(6) - 10, 130, W + 20, 420]),
    [Tend('z16') + 0.1, [100, 450, 1500, 420]],
    S('z1', '查询', [100, 120, 1140, 200]),
    S('z2', '数据文件', [100, 340, 1120, 140]),
    S('z2b', '27', [100, 490, 1640, 140]),
    S('z3', '实现一个引擎', [1240, 120, 580, 300]),
    S('z3b', '读写的规则', [700, 180, 1120, 280]),
    S('z4', 'MyISAM', [colX(0) - 10, 80, W + 20, 800]),
    S('z4', '一把表锁', [100, 680, 560, 180]),
    S('z5', '后面五集', [colX(1) - 10, 80, 5 * (W + G) + 10, 800]),
    S('z5', '日志', [colX(0), 718, 6 * (W + G), 78]),
    S('z5', '事务', [colX(0), 644, 6 * (W + G), 78]),
    S('z5', '行级锁', [colX(0), 570, 6 * (W + G), 78]),
    S('z5', '旧版本', [colX(0), 496, 6 * (W + G), 78]),
    S('z6', '文件的样子', [colX(0) - 10, 395, 7 * (W + G), 80]),
    S('z6', '按列', [colX(4) - 10, 80, W + 20, 800]),
    S('z6', '按文档', [colX(5) - 10, 80, W + 20, 800]),
    S('z6', '一个文件', [colX(3) - 10, 80, W + 20, 800]),
    S('z9', '六个引擎', [120, 370, 1680, 490]),
    S('z10', 'Redis', [colX(6) - 10, 80, W + 20, 800]),
    S('z10', '内存', [120, 140, 1680, 220]),
    S('z11', '一个线程', [colX(6) - 10, 560, W + 20, 260]),
    S('z11', '不回滚', [colX(0), 470, 7 * (W + G), 360]),
    S('z12', '被杀', [colX(5) - 10, 130, 2 * (W + G) + 20, 260]),
    S('z12b', '磁盘上', [colX(5) - 10, 380, 2 * (W + G) + 20, 180]),
    S('z13', '七个引擎', [colX(0) - 10, 80, 7 * (W + G) + 10, 60]),
    S('z13', '五个问题', [100, 450, 1720, 420]),
    S('z14', '摊开来看', [100, 180, 1640, 200]),
    S('z14', '规则', [1180, 190, 640, 100]),
    S('z16', '没有讲到的引擎', [colX(7) - 60, 430, W + 90, 440]),
    S('z16', '五个问题', [100, 450, 1720, 420]),
    [L.cues.zT.start + 1.6, [colX(7) - 10, 430, W + 20, 440]],
    [L.cues.zT.start + 3.4, [100, 860, 1100, 90]],
  ]);
});
