// 第 16 章的整屏画面：七代各占一列。上半是一张越填越满的表，每一代留下了什么就落在它那一列；下半放正在讲的那一件。
function boardsVersions() {
  const y = (n, w) => (w ? T('h' + n, w) : T('h' + n)), en = L.scenes.find((x) => x.id === 'versions').end;
  const c1 = y(1) - 0.3, b = board('versions', { from: c1, to: en, back: Infinity, hold: true, files: [[y(1), '02_counter.lua'], [y(3), ''], [y(6), 'add.lua'], [y(7), ''], [y(16), '02_counter.lua']] });
  const V = ['4.0.1', '5.0.3', '5.1.5', '5.2.4', '5.3.6', '5.4.9', '5.5.1'], X = (i) => 120 + i * 242, W = 228, HY = 164, BY = 242, SL = (k) => BY + 10 + k * 86;
  const run = (ch, i) => DATA.chapters[ch].runs.filter((r) => !r.listing)[i];
  const swap = y(5) - 0.25;                                   // 上半的表从「结果」换成「留下了什么」

  // ── 七列的牌头：正在讲的一代深蓝，讲过的淡紫 ──
  const ON = { 1: [[y(6) - 0.1, y(8)]], 0: [[y(5) + 0.2, y(6) - 0.1], [y(15), y(15, '名字相近')]], 2: [[y(1, '5点1'), y(1, '5点1') + 0.4], [y(8), y(9)]], 3: [[y(9), y(10)]],
    4: [[y(3, '5点3') - 0.1, y(3, '5点4')], [y(10), y(11)]], 5: [[y(3, '5点4') - 0.1, y(3, '以后') + 0.5], [y(4, '5点4') - 0.1, y(4, '量出')], [y(11), y(13)], [y(16), y(17, '五点五点一') - 0.1]],
    6: [[y(3, '以后') + 0.5, y(4) - 0.1], [y(4, '量出'), swap - 0.05], [y(13), y(15)], [y(15, '里面'), y(16)], [y(17, '五点五点一') - 0.1, Infinity]] };
  V.forEach((v, i) => {
    const fr = [[0, 'white']];
    for (const [a, z] of (ON[i] || []).sort((p, q) => p[0] - q[0])) { fr.push([a, 'navy']); if (z !== Infinity) fr.push([z, 'lav']); }
    fr.push([swap, 'white']);
    b.box(X(i), HY, W, 70, v, { style: 'white', size: 42, mono: true }).show(c1 + 0.1 + i * 0.06).paint(fr.sort((p, q) => p[0] - q[0]));
    b.box(X(i), BY, W, 356, '', { style: 'plain', bw: 2 }).show(c1 + 0.15 + i * 0.06);
  });
  const card = (i, k, tx, a, z = Infinity, q = {}) => { const o = b.box(X(i) + 8, SL(k), W - 16, 78, tx, { style: 'navy', size: q.size || 34, mono: q.mono }).show(a, z, { dy: 60, d: 0.45 }).paint([[0, 'navy'], [q.old || a + 1.6, 'lav']]); b.sfx('pop', a, 0.35, -0.4 + i * 0.13); return o; };

  // ── 一样的与变了的（h1–h4）──
  [2, 3, 4, 5, 6].forEach((i, n) => card(i, 0, '四行相同', lerp(y(1, '5点1'), y(1, '5点5'), n / 4) + 0.1, swap, { old: y(2) }));
  DATA.counter.out.forEach((x, i) => b.box(120, 626 + i * 80, 1680, 72, x.replace(/\t/g, '    '), { style: 'lav', size: 42, mono: true, align: 'left' }).show(y(1, '四行') - 0.3 + i * 0.12, y(3) - 0.35, { dx: -30 }));
  [[4, '5点3'], [5, '5点4']].forEach(([i, w], n) => card(i, 1, run('vm', n).out[0].split('\t')[0], y(3, w) - 0.05, swap, { mono: true, size: 46, old: y(4) }));
  card(6, 1, run('vm', 2).out[0].split('\t')[0], y(3, '以后') + 0.5, swap, { mono: true, size: 46, old: y(4) });
  b.src([[y(3) - 0.05, DATA.chapters.vm.src.slice(1, 4).map((x) => [null, x]), [[1, y(3) + 0.4, y(4) - 0.4]]]], { x: 120, y: 650, w: 1680, size: 42, kind: 'lua', until: y(4) - 0.35 });
  card(5, 2, run('table', 0).out[2], y(4, '5点4') - 0.05, swap, { mono: true, size: 46 }); card(6, 2, run('table', 1).out[2], y(4, '量出') + 0.1, swap, { mono: true, size: 46 });
  b.src([[y(4) - 0.05, DATA.chapters.table.src.slice(5, 8).map((x) => [null, x]), [[2, y(4, '量出') - 0.2, swap - 0.2]]]], { x: 120, y: 650, w: 1000, size: 38, kind: 'lua', until: swap - 0.05 });
  ['1', '2', '', '4'].forEach((x, i) => b.box(1180 + i * 156, 670, 146, 146, x, { style: x ? 'navy' : 'plain', dash: !x, size: 60, mono: true }).show(y(4) + 0.2 + i * 0.1, swap - 0.05));
  b.text(1492, 830, '空洞', { size: 38, w: 146, color: DIM }).show(y(4, '空洞') - 0.1, swap - 0.05);

  // ── 每一代留下了什么（h5–h14）──
  // 5.0：同一句加法，四条指令变成一条
  {
    const a = y(5) + 0.1, z = y(7) - 0.3, li = DATA.add.listings, ins = (c) => c.op + (c.args ? ' ' + c.args : '');
    b.text(120, 612, 'a = b + c', { size: 50, mono: true }).show(a, z);
    b.text(120, 712, '4.0.1', { size: 42, mono: true }).show(a + 0.3, z); li['4.0.1'][0].code.slice(3, 7).forEach((c, i) => { b.box(330 + i * 370, 690, 356, 100, ins(c), { style: 'lav', size: 42, mono: true }).show(a + 0.5 + i * 0.28, z, { dx: -24 }); b.sfx('tick', a + 0.5 + i * 0.28, 0.35, -0.3 + i * 0.2); });
    b.text(120, 842, '5.0.3', { size: 42, mono: true }).show(y(6) - 0.1, z); b.box(330, 820, 356, 100, ins(li['5.0.3'][0].code[3]), { style: 'navy', size: 42, mono: true }).show(y(6, '寄存器式虚拟机') - 0.1, z, { dx: -24 });
    b.text(720, 844, '1 号 + 2 号', { size: 42 }).show(y(6, '寄存器式虚拟机') + 0.3, z);
    card(0, 0, '栈式', a + 0.7); card(1, 0, '寄存器式', y(6, '寄存器式虚拟机'));
  }
  const panel = (i, n, name, a, z) => { const w = (1680 - (n - 1) * 24) / n, x = 120 + i * (w + 24); b.box(x, 620, w, 322, '', { style: 'plain', bw: 3 }).show(a, z); b.text(x + 24, 632, name, { size: 40 }).show(a + 0.05, z); return [x, w]; };
  {
    const z = y(8) - 0.3, a = [y(7, '协程') - 0.2, y(7, '元表') - 0.15, y(7, '词法作用域') - 0.15];
    ['协程', '元表', '词法作用域'].forEach((x, i) => card(1, i + 1, x, a[i]));
    const [p] = panel(0, 3, '停下，再接着走', a[0], z);
    [0, 1, 0, 1].forEach((r, i) => b.box(p + 30 + i * 122, 720 + r * 104, 116, 88, '', { style: r ? 'navy' : 'lav' }).show(a[0] + 0.2 + i * 0.18, z));
    const [q] = panel(1, 3, '另一张表管它的行为', a[1], z);
    b.box(q + 36, 770, 180, 104, '表', { style: 'lav', size: 44 }).show(a[1] + 0.15, z); b.line(`M${q + 222},822 L${q + 306},822`, { w: 6, top: true }).show(a[1] + 0.3, z, 0.25); b.box(q + 316, 770, 190, 104, '元表', { style: 'navy', size: 44 }).show(a[1] + 0.4, z);
    const [r] = panel(2, 3, '里层用得到外层', a[2], z);
    b.box(r + 36, 700, 472, 216, '', { style: 'lav' }).show(a[2] + 0.15, z); b.text(r + 60, 712, '外层的 x', { size: 38 }).show(a[2] + 0.2, z); b.box(r + 210, 790, 270, 104, '里层用 x', { style: 'navy', size: 42 }).show(a[2] + 0.4, z);
  }
  // 5.1：一次做完，换成一小步一小步
  {
    const a = y(8) - 0.05, s1 = y(8, '一小步') - 0.15, z = y(9) - 0.3;
    card(2, 0, '分步回收', s1);
    b.text(120, 672, '5.0', { size: 42, mono: true }).show(a, z); b.text(120, 832, '5.1', { size: 42, mono: true }).show(a + 0.1, z);
    [['程序', 'lav', 420], ['回收，一次做完', 'ink', 620], ['程序', 'lav', 420]].reduce((x, [tx, st, w], i) => { b.box(300 + x, 646, w, 104, tx, { style: st, size: 40 }).show(a + 0.1 + i * 0.12, z); return x + w + 14; }, 0);
    for (let i = 0; i < 13; i++) { b.box(300 + Math.floor(i / 2) * 231 + (i % 2 ? 154 : 0), 806, i % 2 ? 62 : 148, 104, '', { style: i % 2 ? 'ink' : 'lav', bw: 3 }).show(s1 + i * 0.09, z, { d: 0.2 }); if (i % 2) b.sfx('tick', s1 + i * 0.09, 0.3, -0.3 + i * 0.05); }
  }
  // 5.2：print 是 _ENV 的字段；yield 能从 pcall 里出来
  {
    const a = y(9) - 0.05, e2 = y(9, 'env') - 0.1, k = y(9, '让') - 0.1, z = y(10) - 0.3;
    card(3, 0, '_ENV', e2, Infinity, { mono: true, size: 40 }); card(3, 1, 'pcall 里让出', y(9, 'yield'), Infinity, { size: 32 });
    const [p] = panel(0, 2, '全局名字', a, z); b.box(p + 40, 750, 220, 110, 'print', { style: 'lav', size: 48, mono: true }).show(a + 0.15, z); b.line(`M${p + 268},805 L${p + 372},805`, { w: 6, top: true }).show(e2, z, 0.25); b.box(p + 384, 750, 390, 110, '_ENV.print', { style: 'navy', size: 48, mono: true }).show(e2 + 0.15, z);
    const [q] = panel(1, 2, '协程', k, z); b.box(q + 300, 690, 480, 220, '', { style: 'sheet', bw: 4 }).show(k + 0.15, z); b.text(q + 324, 702, 'pcall', { size: 42, mono: true }).show(k + 0.15, z); b.box(q + 430, 776, 310, 104, 'yield', { style: 'white', size: 48, mono: true }).show(k + 0.25, z).paint([[0, 'white'], [y(9, 'yield') - 0.1, 'navy']]);
    b.line(`M${q + 424},828 L${q + 60},828`, { color: 'red', w: 7, top: true }).show(y(9, 'yield') + 0.15, z, 0.4);
  }
  // 5.3：3 与 3.0
  {
    const a = y(10) - 0.05, i1 = y(10, '整数') - 0.1, f1 = y(10, '浮点') - 0.1, z = y(11) - 0.3;
    card(4, 0, '整数', i1); card(4, 1, '浮点数', f1);
    b.src([[a, [[null, DATA.chapters.value.src[7]]]]], { x: 120, y: 636, w: 1680, size: 38, kind: 'lua', until: z });
    b.box(120, 750, 800, 170, '3', { style: 'lav', size: 96, mono: true }).show(a + 0.15, z, { dy: 30 }).paint([[0, 'lav'], [i1, 'navy']]);
    b.box(1000, 750, 800, 170, '3.0', { style: 'lav', size: 96, mono: true }).show(a + 0.3, z, { dy: 30 }).paint([[0, 'lav'], [f1, 'navy']]);
    const tInt = b.text(150, 850, 'integer', { size: 40, mono: true }).show(a + 0.2, z), tFlt = b.text(1030, 850, 'float', { size: 40, mono: true }).show(a + 0.35, z);
    b.tick((t) => { const ci = t >= i1 + 0.12 ? '#D0D0FF' : '#000080', cf = t >= f1 + 0.12 ? '#D0D0FF' : '#000080'; if (tInt.e.style.color !== ci) tInt.e.style.color = ci; if (tFlt.e.style.color !== cf) tFlt.e.style.color = cf; });
  }
  // 5.4：分代、待关闭变量、MMBIN
  {
    const a = y(11, '分代回收') - 0.2, c = y(11, '待关闭变量') - 0.15, m = y(12) - 0.1, z = y(13) - 0.3;
    card(5, 0, '分代回收', a); card(5, 1, '待关闭变量', c); card(5, 2, 'MMBIN', y(12, 'M M bin') - 0.1, Infinity, { mono: true, size: 40 });
    const [p] = panel(0, 3, '年轻的常扫，年老的少扫', a, z);
    for (let i = 0; i < 6; i++) b.box(p + 30 + i * 41, 716 + 50, 34, 90, '', { style: 'white', bw: 3 }).show(a + 0.15 + i * 0.04, z); for (let i = 0; i < 5; i++) b.box(p + 290 + i * 46, 716 + 50, 38, 90, '', { style: 'navy', bw: 3 }).show(a + 0.4 + i * 0.04, z);
    b.text(p + 30, 872, '年轻', { size: 36, w: 240, color: DIM }).show(a + 0.2, z); b.text(p + 290, 872, '年老', { size: 36, w: 222, color: DIM }).show(a + 0.45, z);
    const [q] = panel(1, 3, '离开作用域就关闭', c, z); b.box(q + 40, 720, 464, 86, 'local f &lt;close&gt;', { style: 'lav', size: 40, mono: true }).show(c + 0.15, z); b.line(`M${q + 272},810 L${q + 272},838`, { w: 6, top: true }).show(c + 0.4, z, 0.2); b.box(q + 40, 844, 464, 82, '__close', { style: 'navy', size: 40, mono: true }).show(c + 0.5, z);
    const [r] = panel(2, 3, '加不成时，走后备', m, z);   // P17：5.4.9 与 5.5.1 这两条指令相同
    const ls = DATA.add.listings['5.5.1'][0].code, ad = ls.findIndex((k) => k.op === 'ADD');
    b.box(r + 40, 720, 464, 86, 'ADD ' + ls[ad].args, { style: 'lav', size: 40, mono: true }).show(m + 0.15, z); b.box(r + 40, 844, 464, 82, 'MMBIN ' + ls[ad + 1].args, { style: 'navy', size: 40, mono: true }).show(y(12, 'M M bin') - 0.1, z);
  }
  // 5.5：global、紧凑数组、大回收分步
  {
    const a = y(13, 'global') - 0.15, r = y(13, '紧凑的数组') - 0.2, m = y(14) - 0.05, z = y(15) - 0.3;
    card(6, 0, 'global 声明', a, Infinity, { size: 32 }); card(6, 1, '紧凑数组', r); card(6, 2, '大回收分步', m);
    const [p] = panel(0, 3, '全局名字也能声明', a, z); b.box(p + 40, 750, 464, 120, 'global x', { style: 'navy', size: 56, mono: true }).show(a + 0.15, z);
    const [q] = panel(1, 3, '1024 格的数组', r, z), full = 484;
    b.text(q + 30, 706, '5.4.9　16384 字节', { size: 34 }).show(r + 0.1, z); b.box(q + 30, 752, full, 56, '', { style: 'lav' }).show(r + 0.1, z).move([[0, { w: 1 }, 0.01], [r + 0.15, { w: full }, 0.5]]);
    b.text(q + 30, 824, '5.5.1　9220 字节', { size: 34 }).show(r + 0.35, z); b.box(q + 30, 870, full, 56, '', { style: 'navy' }).show(r + 0.35, z).move([[0, { w: 1 }, 0.01], [r + 0.4, { w: Math.round(full * 9220 / 16384) }, 0.5]]);
    const [o] = panel(2, 3, '大回收拆成几步', m, z); for (let i = 0; i < 9; i++) { b.box(o + 30 + Math.floor(i / 2) * 104 + (i % 2 ? 62 : 0), 760, i % 2 ? 36 : 56, 110, '', { style: i % 2 ? 'ink' : 'lav', bw: 2 }).show(m + 0.2 + i * 0.12, z, { d: 0.2 }); if (i % 2) b.sfx('tick', m + 0.2 + i * 0.12, 0.3, 0.3); }
  }

  // ── 同一个名字，里面一再换过；字节码不能通用（h15–h17）──
  {
    const at = [y(15) + 0.1, y(15, '名字相近') - 0.1, y(15, '里面') - 0.1], z = y(16) - 0.3, li = DATA.add.listings, f = (v, o) => { const k = li[v][0].code.find((q) => q.op === o); return o + (k.args ? ' ' + k.args : ''); };
    ['4.0.1', '5.0.3', '5.5.1'].forEach((v, i) => { const [p, w] = panel(i, 3, v, at[i], z); b.box(p + 30, 704, w - 60, 100, f(v, 'ADD'), { style: 'navy', size: 48, mono: true }).show(at[i] + 0.15, z, { dx: -24 }); if (i === 2) b.box(p + 30, 818, w - 60, 100, f(v, 'MMBIN'), { style: 'lav', size: 48, mono: true }).show(at[i] + 0.25, z, { dx: -24 }).paint([[0, 'lav'], [y(15, '一再换过') - 0.1, 'navy']]); b.sfx('blip', at[i] + 0.15, 0.35, -0.3 + i * 0.3); });
    const a = y(16) - 0.05, g = y(17, '编译出的文件') - 0.2, t5 = y(17, '五点五点一') - 0.2, no = y(17, '拒绝加载') - 0.1;
    b.box(120, 640, 440, 130, 'luac 5.4.9', { style: 'lav', size: 50, mono: true }).show(a + 0.1); b.line('M568,705 L664,705', { w: 7 }).show(a + 0.7, Infinity, 0.4);
    b.box(676, 640, 520, 130, 'counter.luac', { style: 'white', size: 50, mono: true }).show(a + 1.0, Infinity, { dx: -40 }).paint([[0, 'white'], [g, 'navy'], [no, 'lav']]);
    b.line('M1204,705 L1318,705', { w: 7 }).show(t5, Infinity, 0.4); b.box(1344, 640, 456, 130, 'lua 5.5.1', { style: 'lav', size: 50, mono: true }).show(t5 + 0.2, Infinity, { dx: 40 });
    b.box(1322, 620, 16, 170, '', { style: 'ink' }).show(no);
    b.box(120, 822, 1680, 104, 'counter.luac: bad binary format (version mismatch)', { style: 'ink', size: 46, mono: true }).show(no, Infinity, { dy: 24 });
    b.sfx('thud', a + 1.0, 0.35); b.sfx('error', no, 0.5); b.sfx('whoosh', swap, 0.3); b.sfx('whoosh', c1 + 0.1, 0.3);
  }
}
