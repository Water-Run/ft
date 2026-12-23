// 开场的四行输出在正文里逐行兑现（第 10 稿）。
// 讲到与某一行有关的章，这块板子出来两次：先把那几个字摆出来当问题，机制讲完再答掉。
// 答过的字段留成淡紫，往后每次出来都比上次多填几格；到第 15 章，四行全部填满。
// 板子左边是 02_counter.lua 里管这件事的几行，右边是四行输出，箭头从源码指到它打印出的字段。
// 状态全部由 t 算出：FILLS 是全片的「答掉」时刻表，每块板子按它给字段上色。
const FOUR = { wins: {}, fills: [] };
// 此刻板子在场的程度（0–1）：场景内容与导读句按它让位
function fourLinesShown(sceneId, t) {
  let k = 0;
  for (const [a, b] of FOUR.wins[sceneId] || []) k = Math.max(k, clamp(Math.min((t - a) / 0.3, (b - t) / 0.3)));
  return k * k * (3 - 2 * k);
}
// o: { from, to, back（本场内容回来的时刻）, src: [行号…], focus: [[时刻, [行号…]]…], lit: [[时刻, 行, 字段序号数组 | null]…], fill: [[时刻, 行, 字段 | null]…] }
// 行、字段从 0 数起；字段为 null 表示整行。lit 的每一项亮到下一个时刻不同的项为止。
function fourLines(ctx, o) {
  const { root, world, s } = ctx;
  const first = !FOUR.wins[s.id];
  (FOUR.wins[s.id] = FOUR.wins[s.id] || []).push([o.from, o.back]);
  if (first) veilWorld(s.id, world);              // 见 boards.js
  for (const [t, row, fields] of o.fill || []) FOUR.fills.push({ t, row, fields });

  const board = h('div', 'abs four', root);
  board.dataset.name = '四行输出';
  F((t) => {
    const on = t >= o.from && t < o.to;
    if (board._on !== on) { board._on = on; board.style.display = on ? '' : 'none'; }
    if (on) { const k = clamp(Math.min((t - o.from - 0.12) / 0.3, (o.to - 0.12 - t) / 0.25)); board.style.opacity = (k * k * (3 - 2 * k)).toFixed(3); }
  });

  // 上：源码。下：输出。两块左缘对齐，从源码引一条折线到它打印出的那一行
  const n = o.src.length, LH = 60, RH = 86, OX = 480, CX = 120, CW = 1680;
  const CH = n * LH + 32, GAP = 104, CY = Math.round(560 - (CH + GAP + 4 * RH) / 2 + 20), OY = CY + CH + GAP;
  txt(board, CX, CY - 50, '02_counter.lua', 'lab navy');
  txt(board, OX, OY - 46, '$ lua 02_counter.lua', 'lab ink');
  const cd = code(board, { x: CX, y: CY, w: CW, kind: 'lua', size: 34, lines: o.src.map((k) => [k, DATA.counter.src[k - 1]]) });
  cd.el.style.lineHeight = LH + 'px'; cd.el.style.padding = '15px 0'; cd.el.style.boxSizing = 'border-box';
  cd.rows.forEach((r, i) => {
    const w = (o.focus || []).map(([t, ls], j) => [t, (o.focus[j + 1] || [o.to + 1])[0], ls]).filter((x) => x[2].includes(o.src[i]));
    const edge = h('div', 'abs', r); px(edge, 0, 0, 10, LH); css(edge, { background: '#000080', opacity: 0 }); r.style.position = 'relative';
    F((t) => {
      if (t < o.from || t > o.to) return;
      let k = 0; for (const [a, b] of w) k = Math.max(k, clamp(Math.min((t - a) / 0.3, (b - t) / 0.3)));
      k = k * k * (3 - 2 * k);
      r.style.backgroundColor = `rgba(174,180,255,${k.toFixed(3)})`;
      edge.style.opacity = k.toFixed(3);
    });
    r.style.paddingLeft = '20px';
  });

  // 批注：[时刻, 源码行号, 文字]，贴在那一行的右端，说出这一行此刻做了什么；同一行的下一条接替上一条
  const notes = o.notes || [];
  for (const [t, line, text] of notes) {
    const e = txt(board, 0, CY + 16 + o.src.indexOf(line) * LH, esc(text), 'four-n');
    px(e, CX + CW - 440, CY + 15 + o.src.indexOf(line) * LH + 7, 424, LH - 14);
    const nx = notes.find((q) => q[1] === line && q[0] > t);
    F((tt) => { const k = clamp(Math.min((tt - t) / 0.2, nx ? (nx[0] - tt) / 0.12 : 1)), v = k.toFixed(3); if (e.style.opacity !== v) e.style.opacity = v; });
  }
  const rows = DATA.counter.out.map((line, i) => {
    let x = OX;
    return line.split('\t').map((v) => {
      const w = Math.round(v.length * 22.2 + 44), e = h('div', 'abs four-f', board, esc(v));
      px(e, x, OY + i * RH + 8, w, RH - 16); x += w + 12;
      return e;
    });
  });
  const lits = (o.lit || []).slice().sort((a, b) => a[0] - b[0]);
  const hit = (r, f, row, fs) => r === row && (fs == null || fs.includes(f));
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const IDLE = [255, 255, 255], DONE = [208, 208, 255], ON = [0, 0, 128];
  rows.forEach((fs, r) => fs.forEach((e, f) => F((t) => {
    if (t < o.from || t > o.to) return;
    let done = 0, on = 0;
    for (const x of FOUR.fills) if (hit(r, f, x.row, x.fields)) done = Math.max(done, clamp((t - x.t) / 0.25));
    for (const [a, row, ff] of lits) {
      if (!hit(r, f, row, ff)) continue;
      const nx = lits.find((q) => q[0] > a + 0.01), b = nx ? nx[0] : o.to + 1;
      on = Math.max(on, clamp(Math.min((t - a) / 0.16, (b - t) / 0.16)));
    }
    e.style.backgroundColor = `rgb(${mix(mix(IDLE, DONE, done), ON, on).join()})`;
    e.style.borderColor = on > 0.5 || done > 0.5 ? '#000080' : '#CCCCCC';
    e.style.color = on > 0.5 ? '#FFFFFF' : done > 0.5 ? '#000080' : '#5A5A5A';
  })));

  // 折线：源码板的下沿 → 它打印出的那一行
  const ov = overlay(board);
  for (const [t, row] of o.arrow || []) {
    const y1 = CY + CH + 8, y2 = OY + row * RH + RH / 2, x1 = 236 + row * 30;
    wireIn(path(ov, `M${x1},${y1} L${x1},${y2} L${OX - 14},${y2}`, 'navy', { w: 3 }), t, 0.55);
  }
  sfx('whoosh', o.from + 0.1, { g: 0.35 });
  for (const [t] of lits) sfx('tick', t, { g: 0.35 });
  for (const [t] of (o.fill || []).slice(0, 1)) sfx('chime', t, { g: 0.4 });
  return board;
}
// 板子在场时左上角不留上一段的文件名；退场后换回来。在 config.js 的 after() 里、文件名排序之前调用
function fourLinesHud() {
  const files = window.HUD_FILES.slice().sort((a, b) => a.t - b.t);
  for (const id in FOUR.wins) {
    const sc = L.scenes.find((x) => x.id === id);
    for (const [a, b] of FOUR.wins[id]) {
      const inside = files.filter((f) => f.t >= a - 0.01 && f.t < b), prev = files.filter((f) => f.t >= sc.start && f.t < a).pop();
      window.HUD_FILES = window.HUD_FILES.filter((f) => !inside.includes(f));
      const last = inside.pop() || prev;
      window.HUD_FILES.push({ t: a, name: '' });
      if (last) window.HUD_FILES.push({ t: b - 0.05, name: last.name });
    }
  }
}

// 全片的九次出场。src 是 02_counter.lua 的行号
function buildFourLines() {
  const at = (id) => { const s = L.scenes.find((x) => x.id === id), root = document.getElementById('sc-' + id); return { root, s, world: root.querySelector(':scope > .world'), c0: s.start + s.lead - 0.4 }; };
  const put = (id, first, next, o) => { const c = at(id); fourLines(c, { from: first ? T(first) - 0.35 : c.c0, to: T(next) - 0.1, back: T(next) + 0.4, ...o }); };
  put('value', null, 'v1', { src: [3, 10, 13],
    notes: [[T('v0a', '40') - 0.1, 10, '40 是整数'], [T('v0a', 'counter') - 0.1, 13, '"counter" 是字符串'], [T('v0b', 'state') - 0.1, 3, 'state 是一张表']],
    focus: [[T('v0a', '40') - 0.3, [10]], [T('v0a', 'counter') - 0.3, [13]], [T('v0b', 'state') - 0.3, [3]], [T('v0b', '哪') + 0.4, [3, 10]], [T('v0b', '哪') + 1.1, [3, 10, 13]]],
    lit: [[T('v0a', 'counter') - 0.2, 0, [0]], [T('v0b'), 0, []]] });
  // 第 9 章：计数器为什么还记得数到几
  put('closure', 'u10b', 'u11', { src: [3, 5, 10, 16],
    notes: [[T('u10c', '返回') - 0.5, 10, 'make_counter 已返回'], [T('u10c', '记得') - 0.1, 5, '40 → 42 → 45']],
    focus: [[T('u10b') + 0.2, [16]], [T('u10c', '返回') - 0.6, [10]], [T('u10c', '记得'), [5]]],
    lit: [[T('u10b', '计数器') - 0.1, 0, [1, 2]]], arrow: [[T('u10b', '计数器') - 0.1, 0]] });
  const a9 = T('u47c', '45') + 0.7;
  put('closure', 'u47b', 'u48', { src: [3, 5, 10, 16],
    notes: [[T('u47b', '留在') - 0.1, 3, 'state 留在 UpVal 里'], [T('u47c', '42') - 0.1, 5, '40 + 2 = 42'], [T('u47c', '45') - 0.1, 5, '42 + 3 = 45']],
    focus: [[T('u47b', 'state') - 0.2, [3]], [T('u47c'), [5]]],
    lit: [[T('u47c', '42') - 0.1, 0, [1]], [T('u47c', '45') - 0.1, 0, [2]], [a9, 0, []]], fill: [[a9, 0, [1, 2]]] });
  // 第 11 章：state 里没有的 label
  put('meta', null, 'e1', { src: [3, 10, 16],
    notes: [[T('e0a', 'label') - 0.2, 16, '要 state.label'], [T('e0b', 'state'), 3, '里面只有 value'], [T('e0b', '没有'), 16, 'label 从哪来？']],
    focus: [[T('e0a', 'label') - 0.4, [16]], [T('e0b') - 0.1, [3]]],
    lit: [[T('e0a', 'counter') - 0.1, 0, [0]]], arrow: [[T('e0a', 'counter'), 0]] });
  const a11 = T('e28c', '它答') + 1.2;
  put('meta', 'e28b', 'e29', { src: [11, 12, 13, 16],
    notes: [[T('e28b', '元表') - 0.1, 11, '给 state 配上元表'], [T('e28b', 'index') - 0.1, 12, '是一个函数'], [T('e28c', '它答') - 0.1, 13, 'label → counter']],
    focus: [[T('e28b', '元表') - 0.3, [11]], [T('e28b', 'index') - 0.3, [12]], [T('e28c') + 0.1, [16]], [T('e28c', '它答') - 0.2, [13]]],
    lit: [[T('e28c', '它答'), 0, [0]], [a11, 0, []]], fill: [[a11, 0, [0]]] });
  // 第 12 章：错误抛出，程序没有倒下
  put('error', null, 'f1', { src: [26, 27],
    notes: [[T('f0a', '倒下') - 0.6, 27, '下一行照样执行'], [T('f0b', '接在') - 0.1, 27, 'err 就是接住的错误']],
    focus: [[T('f0a', '抛出') - 0.5, [26]], [T('f0a', '倒下') - 0.6, [27]], [T('f0b', '打印') - 0.5, [27]]],
    lit: [[T('f0a', '第四') + 0.1, 3, null]], arrow: [[T('f0b', '打印') - 0.2, 3]] });
  const a12 = T('f32b', '就是');
  put('error', 'f32b', 'f33', { src: [26, 27], focus: [[T('f32b') + 0.1, [26]], [a12, [27]]],
    lit: [[T('f32b', 'false') - 0.1, 3, [1]], [T('f32b', 'counter') - 0.1, 3, [2]], [a12 + 0.2, 3, []]], fill: [[a12 + 0.2, 3, null]] });
  // 第 13 章：停在半路，再醒来
  put('coro', null, 'y1', { src: [19, 20, 23, 25],
    notes: [[T('y0a', '停在') - 0.1, 19, '停在这里'], [T('y0b', '醒来') - 0.1, 20, '醒来，走到底']],
    focus: [[T('y0a', '打印') - 0.3, [23]], [T('y0a', '停在') - 0.2, [19]], [T('y0b'), [25]], [T('y0b', '走完') - 0.3, [20]]],
    lit: [[T('y0a', '停在') - 0.1, 1, [3]], [T('y0b', '走完') - 0.1, 2, [3]]], arrow: [[T('y0a', '打印'), 1], [T('y0b') + 0.2, 2]] });
  const a13 = T('y51b', '交出') + 0.6, b13 = T('y51c', '算出') + 0.7;
  put('coro', 'y51b', 'y52', { src: [19, 20, 23, 25],
    notes: [[T('y51b', '交出') - 0.1, 19, '交出 45'], [T('y51c', '算出') - 0.1, 20, '45 + 1 = 46']],
    focus: [[T('y51b') + 0.2, [19]], [T('y51c') + 0.1, [20]]],
    lit: [[T('y51b', '45') - 0.1, 1, [2]], [a13, 1, []], [T('y51c', '46') - 0.1, 2, [2]], [b13, 2, []]], fill: [[a13, 1, null], [b13, 2, null]] });
  // 第 15 章：四行都填满了，它们都从 print 出来
  const t4 = [0, 1, 2, 3].map((i) => T('a0a', '每一行') + 0.1 + i * 0.5), P4 = [16, 23, 25, 27];
  put('capi', null, 'a1', { src: P4,
    notes: [[T('a0b', 'print') - 0.1, 16, 'print → luaB_print'], [T('a0b', 'C'), 23, '在 lbaselib.c 里']],
    focus: [...t4.map((t, i) => [t, [P4[i]]]), [T('a0b', 'print') - 0.2, P4]],
    lit: [...t4.map((t, i) => [t, i, null]), [t4[3] + 0.7, 0, []]] });
}
