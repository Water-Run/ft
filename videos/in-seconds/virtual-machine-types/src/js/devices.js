/* SPDX-License-Identifier: GPL-3.0-or-later */
// 器件：把硬件画成真东西，状态画在器件自己身上。
// - CPU 是一块带针脚的芯片；芯片中间那块（die）涂成此刻在用它的那一方的颜色。
// - 内存是一根内存条，上面一排格子；哪一格归谁，就涂成谁的颜色。「管」「分」都在这排格子上看得见。
// - 磁盘是一张分成扇区的盘面；写进哪一格，那一格亮起。
// - 虚拟硬件是同样三样东西的虚线版：软件造的，不是真有其物（style.css 的图形语言）。
// 谁的颜色：客体（Linux）--guest，宿主或别的操作系统 --muted，监控器与 JVM --ac，冲突与正在流动的数据 --amber。
// 涂色只由 t 决定：每次 paint 在格子里叠一层颜色，按时刻淡入；同一格的上一层在新层盖满之后淡出。同一格的 paint 按时间先后调用。

const DEV_COL = (c) => (c && c[0] === '#' ? c : (window.PALETTE[c] || c));
// 一格的涂层：cellEl 是 div 或 SVG 的 <g>；make(color) 造一层并返回它
function paintCell(cell, t, color, make, d = 0.25) {
  const L = (cell._layers = cell._layers || []);
  const prev = L.filter((l) => l.out == null);
  if (color == null) { prev.forEach((l) => { A(l.el).at(t, { o: 0 }, d, 'io3'); l.out = t; }); return null; }
  const el = make(color);
  A(el).from({ o: 0 }).at(t, { o: 1 }, d, 'out3');
  prev.forEach((l) => { A(l.el).at(t + d, { o: 0 }, 0.05, 'lin'); l.out = t + d; });
  L.push({ el, t, out: null });
  return el;
}
function wedge(c, r0, r1, a0, a1) {
  const p = (r, a) => [(c + r * Math.cos(a * Math.PI / 180)).toFixed(2), (c + r * Math.sin(a * Math.PI / 180)).toFixed(2)];
  const [x0, y0] = p(r0, a0), [x1, y1] = p(r1, a0), [x2, y2] = p(r1, a1), [x3, y3] = p(r0, a1);
  return `M${x0},${y0} L${x1},${y1} A${r1},${r1} 0 0 1 ${x2},${y2} L${x3},${y3} A${r0},${r0} 0 0 0 ${x0},${y0} Z`;
}

// ── 三样器件。x、y 是器件外接框的左上角（父元素坐标）；v 为 true 时是虚线版 ──
function cpuIcon(parent, x, y, S, v = false) {
  const e = h('div', 'dev-cpu' + (v ? ' v' : ''), parent); px(e, x, y, S, S);
  const n = S >= 56 ? 5 : 3, pl = Math.max(5, Math.round(S * 0.11)), pw = Math.max(4, Math.round(S * 0.07));
  // 盒子含 3px 边框（border-box），子元素以内边框为原点：外沿在 -3 与 S-3
  for (let i = 0; i < n; i++) {
    const o = Math.round(-3 + S * (i + 1) / (n + 1) - pw / 2);
    [[o, -3 - pl, pw, pl], [o, S - 3, pw, pl], [-3 - pl, o, pl, pw], [S - 3, o, pl, pw]].forEach(([a, b, w, hh]) => px(h('div', 'pin', e), a, b, w, hh));
  }
  const ins = Math.round(S * 0.2);
  const die = h('div', 'die', e); px(die, ins - 3, ins - 3, S - ins * 2, S - ins * 2);
  e.dataset.name = v ? 'vCPU' : 'CPU';
  const api = { el: e, die, x, y, S, cx: x + S / 2, cy: y + S / 2, top: [x + S / 2, y - pl], bottom: [x + S / 2, y + S + pl] };
  api.paint = (t, color, d) => paintCell(die, t, color, (c) => { const l = h('div', 'blk', die); css(l, { left: '0px', top: '0px', right: '0px', bottom: '0px', background: DEV_COL(c) }); return l; }, d);
  return api;
}
function ramIcon(parent, x, y, W, H, N, v = false) {
  const e = h('div', 'dev-ram' + (v ? ' v' : ''), parent); px(e, x, y, W, H);
  e.dataset.name = v ? '虚拟内存条' : '内存条';
  const pad = Math.max(5, Math.round(H * 0.11)), gap = Math.max(3, Math.round(W / N * 0.12)), ch = Math.round(H * (v ? 0.62 : 0.56));
  const cw = (W - 6 - pad * 2 - gap * (N - 1)) / N;
  const cells = [];
  for (let i = 0; i < N; i++) {
    const c = h('div', 'mcell', e); const cx0 = pad + i * (cw + gap);
    px(c, cx0, pad, cw, ch);
    cells.push({ el: c, x: x + 3 + cx0, y: y + 3 + pad, w: cw, h: ch, cx: x + 3 + cx0 + cw / 2, cy: y + 3 + pad + ch / 2 });
  }
  if (!v) {                                                   // 金手指：底边一排触点，中间一个缺口
    const ty = pad + ch + Math.max(4, Math.round(H * 0.08)), th = H - 6 - ty - 3, n = Math.floor((W - 30) / 11);
    for (let i = 0; i < n; i++) { if (Math.abs(i - n * 0.42) < 1.2) continue; px(h('div', 'tooth', e), 12 + i * 11, ty, 5, Math.max(4, th)); }
  }
  const api = { el: e, x, y, W, H, cells, top: [x + W / 2, y], bottom: [x + W / 2, y + H], cx: x + W / 2, cy: y + H / 2 };
  // paint([下标…], t, 颜色, { st: 相邻两格的间隔, d })；颜色为 null 时清空
  api.paint = (idx, t, color, o = {}) => {
    (Array.isArray(idx) ? idx : [idx]).forEach((i, k) => paintCell(cells[i].el, t + k * (o.st != null ? o.st : 0.05), color, (c) => {
      const l = h('div', 'blk', cells[i].el); css(l, { left: '-2px', top: '-2px', right: '-2px', bottom: '-2px', background: DEV_COL(c) }); return l;
    }, o.d));
  };
  // 一段格子的外接框（world 坐标），给圈注、映射线用
  api.span = (i0, i1) => { const a = cells[i0], b = cells[i1]; return { x: a.x, y: a.y, w: b.x + b.w - a.x, h: a.h, cx: (a.x + b.x + b.w) / 2, cy: a.cy, top: [(a.x + b.x + b.w) / 2, a.y], bottom: [(a.x + b.x + b.w) / 2, a.y + a.h] }; };
  return api;
}
function diskIcon(parent, x, y, D, N, v = false) {
  const s = svg('svg', { width: D, height: D, viewBox: `0 0 ${D} ${D}`, class: 'dev-disk' }, parent);
  css(s, { position: 'absolute', left: x + 'px', top: y + 'px', overflow: 'visible' });
  s.dataset.name = v ? '虚拟磁盘' : '磁盘';
  const c = D / 2, r1 = c - 2, r0 = Math.max(6, D * 0.17), step = 360 / N, g = N > 6 ? 3 : 4;
  const stroke = v ? C.guest : C.steel;
  svg('circle', { cx: c, cy: c, r: r1, fill: C.base || '#151B19', stroke, 'stroke-width': 3, ...(v ? { 'stroke-dasharray': '7 5' } : {}) }, s);
  const sectors = [];
  for (let i = 0; i < N; i++) {
    const a0 = -90 + i * step + g / 2, a1 = a0 + step - g;
    const gEl = svg('g', {}, s);
    const base = svg('path', { d: wedge(c, r0 + 4, r1 - 5, a0, a1), fill: 'none', stroke: v ? C.guest : C.line, 'stroke-width': 2, ...(v ? { 'stroke-dasharray': '4 4' } : {}) }, gEl);
    const am = (a0 + a1) / 2 * Math.PI / 180, rm = (r0 + r1) / 2;
    sectors.push({ el: gEl, base, d: wedge(c, r0 + 4, r1 - 5, a0, a1), cx: x + c + rm * Math.cos(am), cy: y + c + rm * Math.sin(am) });
  }
  svg('circle', { cx: c, cy: c, r: r0 - 2, fill: v ? 'none' : C.steel, stroke: stroke, 'stroke-width': 2, ...(v ? { 'stroke-dasharray': '4 3' } : {}) }, s);
  const api = { el: s, x, y, D, cx: x + c, cy: y + c, r: r1, sectors, top: [x + c, y], bottom: [x + c, y + D] };
  api.paint = (idx, t, color, o = {}) => {
    (Array.isArray(idx) ? idx : [idx]).forEach((i, k) => paintCell(sectors[i].el, t + k * (o.st != null ? o.st : 0.06), color, (col) => svg('path', { d: sectors[i].d, fill: DEV_COL(col), stroke: 'none' }, sectors[i].el), o.d));
  };
  return api;
}

// ── 真硬件托板：左边名字，右边 CPU、内存条、磁盘，各自下面一行名字 ──
// o: { name, h, cells, sectors, labels: false 不写器件名, nameW }
function machine(parent, x, y, w, o = {}) {
  const H = o.h || 150, compact = w < 700;
  const tray = h('div', 'tray', parent); px(tray, x, y, w, H);
  tray.dataset.name = (o.name || '物理硬件');
  const nm = h('b', 'nm', tray, o.name || '物理硬件');
  if (compact) nm.style.fontSize = '32px';
  nm.style.top = Math.round((H - 6 - 52) / 2) + 'px';
  const labels = o.labels !== false;
  const nameW = o.nameW || (compact ? 176 : w < 1000 ? 222 : 250);
  const zx = nameW, zw = w - 4 - 26 - zx;                       // 器件区（托板内坐标）
  const iy = labels ? 10 : Math.round((H - 6) * 0.12), ih = labels ? H - 6 - 10 - 38 : Math.round((H - 6) * 0.76);   // 图标的高度带
  let S = Math.round(Math.min(ih * 0.82, 84)), Dd = Math.round(Math.min(ih, 100));
  let ramW = Math.round(Math.min(zw * 0.5, 560)), ramH = Math.round(Math.min(ih * 0.7, 64));
  const need = S + 16 + ramW + Dd + 48;
  if (need > zw) { const k = (zw - 48) / (S + 16 + ramW + Dd); S = Math.round(S * k); Dd = Math.round(Dd * k); ramW = Math.round(ramW * k); ramH = Math.round(Math.min(ramH, ramH * k * 1.2)); }
  const gapAll = zw - (S + 16) - ramW - Dd, gx = gapAll / 2;
  const cpuX = zx + 8, ramX = cpuX + S + 8 + gx, diskX = ramX + ramW + gx;
  const midY = iy + ih / 2;
  const cpu = cpuIcon(tray, cpuX, midY - S / 2, S);
  const ram = ramIcon(tray, ramX, midY - ramH / 2, ramW, ramH, o.cells || Math.max(5, Math.min(12, Math.round(ramW / 40))));
  const disk = diskIcon(tray, diskX, midY - Dd / 2, Dd, o.sectors || 8);
  const labs = {};
  if (labels) [['CPU', cpuX + S / 2], ['内存', ramX + ramW / 2], ['磁盘', diskX + Dd / 2]].forEach(([k, cx]) => {
    const l = txt(tray, 'devlab', k, cx, H - 6 - 37); css(l, { transform: 'translateX(-50%)' }); labs[k] = l;
  });
  // 托板内坐标 → 父元素坐标（托板边框 2px）
  const ox = x + 2, oy = y + 6;
  const shift = (api) => {
    const sh = (p) => [p[0] + ox, p[1] + oy];
    api.top = sh(api.top); api.bottom = sh(api.bottom); api.cx += ox; api.cy += oy;
    if (api.cells) api.cells.forEach((c) => { c.x += ox; c.y += oy; c.cx += ox; c.cy += oy; });
    if (api.sectors) api.sectors.forEach((c) => { c.cx += ox; c.cy += oy; });
    return api;
  };
  [cpu, ram, disk].forEach(shift);
  const M = { el: tray, nm, cpu, ram, disk, labs, x, y, w, h: H };
  M.dev = { CPU: cpu, 内存: ram, 磁盘: disk };
  M.top = (k) => M.dev[k].top;
  return M;
}

// ── 虚拟硬件条：一条虚线板，左边「虚拟硬件」，右边三样器件的虚线版 ──
// 返回 { el, cpu, ram, disk, dev, top(k) }；which 决定画哪几样（Dom0 不画磁盘）
// o.ox、o.oy：父元素自己在 world 里的内边框原点（虚拟机卡里用），器件坐标按 world 给出
function vhwBar(parent, x, y, w, hh = 70, which = ['vCPU', '内存', '磁盘'], o = {}) {
  const bar = board(parent, { x, y, w, h: hh, name: o.name || '虚拟硬件', kind: 'vhw' });
  const out = { el: bar, dev: {} };
  if (!which.length) return out;
  const S = 38, Dd = 46, ramW = Math.min(170, Math.round(w * 0.3)), ramH = 34;
  const right = w - 4 - 22, my = (hh - 4) / 2;
  let cx = right;
  const place = (k) => {
    if (k === '磁盘') { cx -= Dd; out.disk = shiftV(diskIcon(bar, cx, my - Dd / 2, Dd, 6, true)); cx -= 26; }
    if (k === '内存') { cx -= ramW; out.ram = shiftV(ramIcon(bar, cx, my - ramH / 2, ramW, ramH, o.cells || 6, true)); cx -= 30; }
    if (k === 'vCPU') { cx -= S + 6; out.cpu = shiftV(cpuIcon(bar, cx + 3, my - S / 2, S, true)); cx -= 26; }
  };
  const ox = (o.ox || 0) + x + 2, oy = (o.oy || 0) + y + 2;
  function shiftV(api) {
    api.top = [api.top[0] + ox, api.top[1] + oy]; api.bottom = [api.bottom[0] + ox, api.bottom[1] + oy]; api.cx += ox; api.cy += oy;
    if (api.cells) api.cells.forEach((c) => { c.x += ox; c.y += oy; c.cx += ox; c.cy += oy; });
    if (api.sectors) api.sectors.forEach((c) => { c.cx += ox; c.cy += oy; });
    return api;
  }
  [...which].reverse().forEach(place);
  out.dev = { vCPU: out.cpu, 内存: out.ram, 磁盘: out.disk };
  out.top = (k) => out.dev[k].top;
  return out;
}
const rng = (a, b) => Array.from({ length: Math.max(0, b - a) }, (_, i) => a + i);
