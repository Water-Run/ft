// 10 七个引擎：第一集那一行（16 字节）与这一集的 Alice（27 字节）→ 第一集的那句话 → 机制：MyISAM 最少，后面五集陆续出现日志、事务、行级锁、旧版本，文件的样子也在变
// → 六个都在磁盘上；Redis 放进内存，机制又少了 → 进程一被杀，靠的仍是磁盘上那一份（回到开场那一幕）→ 七个引擎，同样的五个问题 → 摊开来看都是字节与规则 → 没讲到的引擎，从这五个问题读起
// 各引擎有哪些机制取自前六集的旁白（FACTS S19）；画面上的字节：第一集那一行按第一集讲的字段排（S14），Alice 的 27 字节是真实回显（L03）。
scene('finale', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  /* 第一集那一行 与 这一集的 Alice */
  const term = P.term(world, 120, 140, 1100, 160); term.el.style.fontSize = '28px';
  const tQ = T('z1', '查询') - 0.5;
  wipe(term.el, tQ, { dir: 'l', d: 0.5 });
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
  const l16 = P.txt(world, RX, RY + 66, '数据文件 .MYD 里的一行：标志 1、id 4、名字 10、年龄 1，共 16 个字节', 'nw', `font-size:26px;color:${C.dusk30}`);
  const tRow = T('z2', '十六个字节');
  parts16.forEach((e, i) => show(e, tRow - 0.4 + i * 0.03, { y: -12, d: 0.3 })); show(l16, tRow, { y: 8 });
  const lp = P.bytes(world, RX, RY + 150, { size: SZ, labels: false });
  const l27 = P.txt(world, RX, RY + 216, 'Redis 内存里 Alice 的值：27 个字节', 'nw', `font-size:26px;color:${C.dusk30}`);
  const tLp = T('z2b', '27 个字节');
  lp.spans.forEach((e, i) => show(e, tLp - 0.4 + i * 0.025, { y: -12, d: 0.3 })); show(l27, tLp, { y: 8 });
  // 第一集的那句话：三个文件
  const tRule = T('z3', '实现一个引擎');
  const FILES = ['.frm', '.MYD', '.MYI'];
  const fEls = FILES.map((f, i) => { const e = P.blk(world, (i === 1 ? 'line' : 'dark') + ' mono', 1260 + i * 180, 200, 160, 100, f, 32); show(e, tRule + i * 0.12, { y: 14 }); return e; });
  const fL = P.txt(world, 1260, 312, '一张表，三个文件', 'nw', `font-size:26px;color:${C.dusk30}`); show(fL, tRule + 0.4, { y: 8 });
  const rules = P.txt(world, 1260, 360, '＋ 读写的规则', 'nw', `font-size:40px;font-weight:800;color:${C.red}`);
  show(rules, T('z3b', '读写的规则'), { y: 12 });

  /* 机制的阶梯：七列，上面是内存，下面是磁盘（开场第三屏的那两层） */
  const tM = T('z4', 'MyISAM') - 0.5;
  [term.el, ep1, row16, l16, lp.el, l27, fL, rules, ...fEls].forEach((e, i) => exit(e, tM - 0.4 + (i % 6) * 0.03, { y: -30, d: 0.35 }));
  const memBand = P.box(world, 120, 150, 1680, 200, `background:${C.dusk9}`);
  const dskBand = P.box(world, 120, 380, 1680, 470, `background:${C.dusk}`);
  const memL = P.txt(world, 140, 230, '内存', 'lab'), dskL = P.txt(world, 140, 400, '磁盘', 'lab');
  wipe(memBand, tM, { dir: 'l', d: 0.6 }); wipe(dskBand, tM + 0.1, { dir: 'l', d: 0.6 }); show(memL, tM + 0.3, { x: -12, y: 0 }); show(dskL, tM + 0.4, { x: -12, y: 0 });
  const ENG = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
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
    const hd = P.txt(world, colX(i), 100, e, 'nw', `width:${W}px;text-align:center;font-size:${e.length > 8 ? 27 : 30}px;font-weight:700;color:${i === 6 ? C.red : C.white}`);
    heads.push(hd);
  });
  const tMy = T('z4', 'MyISAM');
  show(heads[0], tMy - 0.2, { y: 10 });
  const chips = {};
  const chip = (eng, k, lab, t) => {
    const i = ENG.indexOf(eng);
    const e = P.blk(world, 'dark', colX(i) + 12, 800 - (k + 1) * 74, W - 24, 62, lab, 26);
    slide(e, t, { y: 30, d: 0.4 }); (chips[eng] = chips[eng] || []).push(e); return e;
  };
  chip('MyISAM', 0, '表锁', T('z4', '一把表锁'));
  const mNo = P.txt(world, colX(0) + 12, 560, '不记日志<br>没有事务', 'wrap', `font-size:24px;color:${C.dusk50};width:${W - 24}px;text-align:center;line-height:1.5`);
  show(mNo, T('z4', '不记日志'), { y: 8 });
  const tMore = T('z5', '后面五集');
  ['InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB'].forEach((e, j) => {
    show(heads[j + 1], tMore - 0.2 + j * 0.12, { y: 10 });
    HAS[e].forEach(([lab], k) => chip(e, k, lab, T('z5', '日志') - 0.2 + j * 0.25 + k * 0.12));
  });
  // 文件的样子
  const tShape = T('z6', '文件的样子');
  const shapeEls = [];
  Object.entries(SHAPE).forEach(([e, lab], j) => {
    const i = ENG.indexOf(e);
    const sh = P.tag(world, 'red', colX(i) + 12, 420, lab); shapeEls.push(sh);
    show(sh, tShape + 0.3 + j * 0.3, { y: -10 });
  });
  // 六个都在磁盘上
  const tDisk = T('z9', '磁盘上');
  fromTo(dskBand, tDisk, { backgroundColor: C.dusk }, { backgroundColor: '#1c4152', duration: 0.5 });
  to(dskL, tDisk, { color: C.white, scale: 1.15, duration: 0.4 });
  // Redis：放进内存，机制又少了
  const tR = T('z10', 'Redis');
  show(heads[6], tR - 0.2, { y: 10 });
  const red = P.blk(world, 'red', colX(6) + 12, 175, W - 24, 150, '数据', 32);
  slide(red, T('z10', '内存'), { y: 300, d: 0.7, ease: 'power3.out' }); sfx('pop', T('z10', '内存') + 0.4, { g: 0.5 });
  const rChips = [['一个线程', T('z11', '一个线程')], ['不留旧版本', T('z11', '不留旧版本')], ['出错不回滚', T('z11', '不回滚')]];
  const rChipEls = rChips.map(([lab, t], k) => { const e = P.blk(world, 'line', colX(6) + 12, 800 - (k + 1) * 74, W - 24, 62, lab, 24); slide(e, t, { y: 30, d: 0.4 }); return e; });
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

  /* 七个引擎，同样的五个问题 */
  const t5 = T('z13', '五个问题') - 0.3;
  const all = [memBand, dskBand, memL, dskL, mNo, red, hole, copy, back, ...Object.values(chips).flat(), ...shapeEls, ...rChipEls];
  const QS = ['数据怎么放', '怎么找', '改和删', '怎么并发', '出错怎么办'];
  // 七列压成七个名字，五个问题横贯七列
  all.forEach((e, i) => exit(e, t5 - 0.2 + (i % 8) * 0.03, { y: 24, d: 0.4 }));
  hide(up, t5, { y: 0, d: 0.4 });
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
  wipe(row16b, tB, { dir: 'l', d: 0.6 }); lp2.spans.forEach((e, i) => show(e, tB + 0.2 + i * 0.02, { y: -10, d: 0.3 }));
  const rule2 = P.txt(world, 1200, 210, '＋ 读写的规则', 'nw', `font-size:44px;font-weight:800;color:${C.red}`);
  show(rule2, T('z14', '规则'), { x: -16, y: 0 });
  // 没讲到的引擎：第八列，空着，等这五个问题
  const tNew = T('z16', '没有讲到的引擎');
  const eighth = P.blk(world, 'ghost', colX(7) + 6, 450, W - 12, 400, '', 40); eighth.style.borderColor = C.white;
  const eq = P.txt(world, colX(7) + W / 2 - 34, 590, '?', 'num', `font-size:120px;color:${C.white}`);
  show(eighth, tNew, { y: 20, d: 0.6 }); slam(eq, tNew + 0.4, { from: 1.4 }); sfx('thud', tNew + 0.4, { g: 0.5 });
  qEls.forEach(([qe, ln], j) => { to(qe, T('z16', '五个问题') + j * 0.1, { opacity: 1, duration: 0.4 }); to(ln, T('z16', '五个问题') + j * 0.1, { opacity: 1, duration: 0.4 }); });
});
