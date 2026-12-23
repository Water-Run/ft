// 04 C + Lua：两层摞在 Windows 上 → LuaInstaller 压成一个 exe → 界面里哪些是系统的、哪些是画的 → 标志怎样不闪 → 量出来的快
scene('stack', ({ root: stage, s, c0 }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const c2 = T('c2'), c3 = T('c3'), c4 = T('c4'), c5 = T('c5'), c6 = T('c6'), c6c = T('c6c'), c6d = T('c6d'), c7 = T('c7'), c8 = T('c8'), c9 = T('c9');
  // 三层：最下面是 Windows，中间 C，上面 Lua。先只有两门语言，再各自落到自己的位置
  const lay = [['win', 'Windows', '', 715], ['c', 'C', '约 2 万行', 495], ['lua', 'Lua', '约 3.3 万行', 275]], el = {};
  lay.forEach(([k, n, note, y]) => { el[k] = put(root, 'slab ' + k, 120, y, `<b>${n}</b><span>${note}</span>`); });
  [['c', 0.0], ['lua', 0.35]].forEach(([k, d]) => { const t = T('c1', k === 'c' ? 'C' : 'Lua') + d * 0; tl.fromTo(el[k], { autoAlpha: 0, y: -60 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: true }, k === 'c' ? c0 + 0.1 : t); sfx('thud', k === 'c' ? c0 + 0.2 : t + 0.1, { g: 0.6 }); });
  tl.fromTo(el.win, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: true }, T('c2', 'Windows') - 0.1);
  const chips = { c: [['窗口', 'c2b', '窗口'], ['网络', 'c2b', '网络'], ['进程', 'c2b', '进程']], lua: [['界面逻辑', 'c3', '界面'], ['对话', 'c3', '对话'], ['Agent', 'c3', 'Agent']] };
  for (const k in chips) chips[k].forEach(([n, c, w], i) => { const e = h('div', 'chip', el[k], n); px(e, 760 + i * 300, 46); popIn(e, T(c, w) - 0.08, { s: 0.7 }); sfx('tick', T(c, w) - 0.05, { g: 0.5 }); });
  // 讲哪一层亮哪一层，另一层退后；打包时一起亮回来
  const dim = (e, o, t) => tl.to(e, { autoAlpha: o, duration: 0.35, ease: 'power2.out' }, t);
  dim(el.lua, 0.35, T('c2b', '窗口') - 0.1); dim(el.lua, 1, c3 - 0.05); dim(el.c, 0.35, c3 + 0.1); dim(el.c, 1, T('c4', 'Lua') - 0.1);
  // 打包：C、Lua 和解释器压到一起
  const itp = put(root, 'slab itp', 120, 55, '<b>Lua 解释器</b><span>5.5.1</span>'); tl.fromTo(itp, { autoAlpha: 0, y: -80 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: true }, T('c4', '连') - 0.3);
  const zip = T('c4b') - 0.05, wrap = h('div', 'box', root); wrap.dataset.name = '打包范围'; px(wrap, 104, 262, 1712, 440); wrap.style.borderColor = 'var(--accent)';
  tl.fromTo(wrap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, immediateRender: true }, T('c4', 'Lua') - 0.05); tl.fromTo(wrap, { top: 262, height: 440 }, { top: 40, height: 662, duration: 0.4, ease: 'power3.inOut', immediateRender: false }, T('c4', '连') + 0.1); fadeOut(wrap, zip - 0.05, 0.2);
  fadeOut(el.win, zip - 0.1);
  [[itp, 45], [el.lua, -115], [el.c, -255]].forEach(([e, dy]) => tl.to(e, { y: dy + 220, scaleX: 0.13, scaleY: 0.3, duration: 0.5, ease: 'power3.in' }, zip)); [itp, el.lua, el.c].forEach((e) => fadeOut(e, zip + 0.42, 0.12)); sfx('whoosh', zip, { g: 0.7 }); sfx('thud', zip + 0.5);
  const exe = deskIcon(root, 818, 300, 'yaca', 'yaca.exe', 200); popIn(exe, zip + 0.45, { s: 0.6 });
  const by = put(root, 'd-3', 1180, 334, 'LuaInstaller'); wipe(by, zip + 0.7, { d: 0.35 });
  tag(root, 1180, 424, '把 Lua 打成单个 exe', zip + 1.45, c5 - 0.15, { cls: 'lite', dx: 30 });
  F((t) => exe.mark.pose({ a: Math.max(0, t - zip - 1) * 26, look: -0.78, lid: 0, wink: 0 })); [exe, by].forEach((e) => fadeOut(e, c5 - 0.15));

  // 界面：真窗口，圈出系统的与自己画的
  const w = footage(root, 'task', 48, 18, { size: [912, 466] }); winOpen(w.el, c5 - 0.05); w.play([[c5, 0], [c5 + 1, 600]]);
  const el_ = tag(root, 1130, 560, 'Electron<br><span class="t-note">自带一整个浏览器的界面框架</span>', c5 + 0.2, c6 + 1.4, { dx: 30 });
  popIn(el_.querySelector('.t-note'), c5 + 0.95, { y: 10, s: 1 });
  w.ring(3, 3, 906, 44, T('c6') - 0.1, T('c6b') - 0.1); w.ring(29, 335, 854, 46, T('c6', '窗口') + 0.5, T('c6b') - 0.1);
  tag(root, 1290, 130, '系统控件', T('c6', '窗口') + 0.2, T('c6b') - 0.1, { dx: 30 });
  w.ring(780, 389, 98, 33, T('c6b', '按钮'), c6c - 0.1); w.ring(48, 51, 122, 33, T('c6b', '标签'), c6c - 0.1); w.ring(16, 57, 24, 22, T('c6b', '图标'), c6c - 0.1); w.ring(874, 57, 26, 22, T('c6b', '图标') + 0.12, c6c - 0.1);
  // 放大十倍，看得见一个个像素
  const zoom = footage(root, 'task', 1000, 420, { z: 8, size: [912, 466], crop: [782, 391, 94, 30] }); zoom.play([[0, 0]]); zoom.el.classList.add('lens'); winOpen(zoom.el, T('c6b', 'GDI') - 0.1); winClose(zoom.el, c6c - 0.2);
  winClose(w.el, c6c - 0.15);

  // 标志：跟着指针转眼珠、眨眼。录像里就有，这里只补画指针
  const lg = footage(root, 'logo', 528, 120, { z: 6, size: [1340, 740], crop: [598, 209, 144, 116] });
  winOpen(lg.el, c6c - 0.05); const m0 = window.LOGO_T || [0, 3300, 9300];
  lg.play([[c6c + 0.1, m0[0]], [c6c + 2.0, m0[1]], [c6d + 3.2, m0[2]]]);
  const cur = pointer(root, 0, 0, c6c + 0.05), cx = 528 + 72 * 6, cy = 120 + 58 * 6;
  F((t) => { const k = clamp((t - c6c - 0.1) / 1.9), a = k * 2 * Math.PI - Math.PI / 2; cur.el.style.left = cx + Math.cos(a) * 280 + 'px'; cur.el.style.top = cy + Math.sin(a) * 280 + 'px'; });
  cur.off(c6d - 0.1);
  tl.to(lg.el, { x: -408, duration: 0.6, ease: 'power3.inOut' }, c6d - 0.1);
  // 双缓冲：右边先在内存里画齐，再一次贴到左边
  const pad = put(root, 'mem', 1160, 168), t0 = c6d + 0.35; popIn(pad, c6d + 0.1, { s: 1, y: 30 });
  const ms = svg('svg', { viewBox: '-24 -24 304 304', width: 560, height: 560 }, pad), P = [];
  P.push(svg('circle', { cx: 128, cy: 128, r: 120, fill: 'none', stroke: '#808080', 'stroke-width': 4, 'stroke-dasharray': '9 7.04' }, ms), svg('circle', { cx: 128, cy: 128, r: 88, fill: '#000080' }, ms), svg('circle', { cx: 164.8, cy: 91.2, r: 28, fill: '#fff' }, ms), svg('circle', { cx: 174, cy: 82, r: 12, fill: '#000080' }, ms), svg('ellipse', { cx: 172, cy: 155, rx: 12, ry: 7.2, fill: '#fff' }, ms));
  const sat = svg('g', {}, ms); svg('circle', { cx: 212.85, cy: 43.15, r: 28, fill: '#000080' }, sat); svg('circle', { cx: 205, cy: 40.5, r: 10, fill: '#fff' }, sat); svg('circle', { cx: 201.5, cy: 44, r: 4.6, fill: '#000080' }, sat); P.push(sat);
  P.forEach((e, i) => { tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: true }, t0 + i * 0.26); sfx('tick', t0 + i * 0.26, { g: 0.35 }); });
  // 下一帧：先在内存里把卫星挪一点，再整块贴一次
  const nxt = t0 + 6 * 0.26 + 1.35; tl.fromTo(sat, { rotation: 0, svgOrigin: '128 128' }, { rotation: 24, duration: 0.3, ease: 'power2.inOut', immediateRender: false }, nxt);
  const ml = put(root, 't-body', 1160, 840, '内存里的一帧'), wl = put(root, 't-body', 120, 840, '屏幕上'); popIn(ml, c6d + 0.2, { y: 14, s: 1 }); popIn(wl, c6d + 0.4, { y: 14, s: 1 });
  const go = t0 + 6 * 0.26 + 0.35, fly = h('div', 'box', root); px(fly, 1160, 168, 600, 600);
  tl.fromTo(fly, { autoAlpha: 0, x: 0, y: 0, scale: 1 }, { autoAlpha: 1, duration: 0.1, immediateRender: true }, go - 0.1); tl.to(fly, { x: -908, y: 0, scale: 1.16, duration: 0.45, ease: 'power3.inOut' }, go); tl.to(fly, { autoAlpha: 0, duration: 0.2 }, go + 0.45); sfx('whoosh', go, { g: 0.5 }); sfx('blip', go + 0.42, { g: 0.6 });
  tl.fromTo(fly, { autoAlpha: 0, x: 0, scale: 1 }, { autoAlpha: 1, duration: 0.1, immediateRender: false }, nxt + 0.35); tl.to(fly, { x: -908, scale: 1.16, duration: 0.45, ease: 'power3.inOut' }, nxt + 0.4); tl.to(fly, { autoAlpha: 0, duration: 0.2 }, nxt + 0.85); sfx('blip', nxt + 0.82, { g: 0.5 });
  [lg.el, pad, ml, wl].forEach((e) => fadeOut(e, c7 - 0.3));

  // 量出来的：从启动到能打字，一把慢放的尺
  const X = (ms_) => 120 + ms_ * 4.6, y0 = 420, ax = h('div', 'line', root); px(ax, 120, y0, X(320) - 120, 5); tl.fromTo(ax, { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut', immediateRender: true }, c7);
  const all = [ax]; for (let v = 0; v <= 300; v += 100) { const e = put(root, 't-note', X(v), y0 + 16, v ? v + ' 毫秒' : '0'); popIn(e, c7 + 0.2 + v / 600, { y: 10, s: 1 }); all.push(e); }
  const cap = put(root, 't-body', 120, 120, '从双击到可以打字'); popIn(cap, c7 + 0.1, { y: 14, s: 1 }); all.push(cap);
  const cpu = put(root, 't-note', 120, 184, '处理器 2011 年 10 月发布；Windows Server 2008 SP2 实测'); popIn(cpu, T('c8', '二零一一'), { y: 14, s: 1 }); all.push(cpu);
  const bar = (ms_, y, t, d, lab, cls, off = 30) => { const b = h('div', 'bar ' + cls, root); px(b, 120, y, ms_ * 4.6, 110); tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: d, ease: 'none', immediateRender: true }, t); const n = put(root, 'd-2', 0, y + 6, ''); countTo2(n, ms_, t, d, off); const l = put(root, 't-body', 144, y + 26, lab); css(l, { color: 'var(--ink)' }); popIn(l, t + d * 0.5, { y: 0, s: 1 }); all.push(b, n, l); sfx('tick', t + d, { g: 0.9 }); };
  function countTo2(e, v, t0_, d, off) { let last = null; F((t) => { const k = clamp((t - t0_) / d), x = t < t0_ ? '' : Math.round(v * k) + ' 毫秒'; if (x !== last) { e.textContent = x; e.style.left = X(v * k) + off + 'px'; last = x; } }); }
  bar(296, 260, c7 + 0.9, 1.3, '第一次', 'soft'); bar(187, 510, T('c8b', '不到') - 0.5, 1.0, '再次打开', 'key', X(200) - X(187) + 28);
  const mk = h('div', 'line', root); px(mk, X(200), 490, 5, 150); mk.style.background = 'var(--accent)'; const ml2 = put(root, 't-body accent', X(200) + 28, 636, '0.2 秒'); wipe(mk, T('c8b', '零点') - 0.05, { dir: 'b', d: 0.4 }); popIn(ml2, T('c8b', '零点') + 1.1, { y: 10, s: 1 }); all.push(mk, ml2);
  const chip = put(root, 'cpu', 1480, 640, '<i></i><div>AMD<b>FX-6100</b></div>'); popIn(chip, T('c8', '一颗') - 0.1, { s: 0.8, y: 30 }); sfx('thud', T('c8', '一颗'), { g: 0.6 });
  // 说到内存，前面的时间条退到后面去
  [...all, chip].forEach((e) => { e.classList.add('back'); }); const q0 = T('c9') - 0.1; F((t) => { root.style.setProperty('--back', (1 - 0.62 * clamp((t - q0) / 0.35)).toFixed(3)); }); all.push(chip);
  const mem = put(root, 'd-1 accent', 120, 700, '15 MB'), mn = put(root, 't-body', 620, 754, '<div>刚打开时的内存</div><div class="t-note">任务管理器：15,456 K</div>'); css(mn, { top: '730px' });
  wipe(mem, T('c9', '十五') - 0.15, { d: 0.35 }); wipe(mn, T('c9', '内存') - 0.1, { d: 0.35 }); sfx('thud', T('c9', '十五') - 0.05); all.push(mem, mn);
  all.forEach((e) => fadeOut(e, s.end - 0.4));
});
