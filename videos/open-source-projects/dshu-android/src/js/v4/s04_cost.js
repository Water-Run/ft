// 场景 04：首启离线装好整套工具链；代价是体积（同一把尺子上的两条）和读写（多绕一道的路）。
scene('cost', ({ root, s }) => {
  makeCamera(root);
  const D = window.HERO; D.to = s.end + 0.9;
  const t1 = T('p1') - 0.1, t2 = T('p2'), t3 = T('p3') - 0.1, t4 = T('p4') - 0.35, t5 = T('p5'), t6 = T('p6') - 0.3;
  D.play(s.start - 0.05, 'boot', { x: 0.35, map: [[s.start - 0.05, 0.25], [t2 - 0.1, 9.4]] }).play(t2 + 0.35, 'bootend', { x: 0.4, map: [[t2, 7.5], [t2 + 1.4, 11]] }).play(t2 + 1.75, 'modes', { x: 0.55, hold: true, at: 0.2 });

  // 工具链：安装包锁定的版本
  const TOOLS = [['Node.js', '24.22.3'], ['Python', '3.15.3'], ['GCC', '16.2.1'], ['Rust', '1.100.1'], ['Go', '1.27.5'], ['Zig', '0.16.0'], ['Nim', '2.4.4'], ['Ruby', '4.0.10'], ['CMake', '4.3.0'], ['Neovim', '0.13.0'], ['SQLite', '3.54.1'], ['Valkey', '9.1.5']];
  const KEY = { 'Node.js': T('p1', 'Node') - 0.05, Python: T('p1', 'Python') - 0.05, GCC: T('p1', 'G C C') - 0.05 }, out = t3 + 0.35;
  TOOLS.forEach(([n, v], i) => {
    const col = i % 2, row = i >> 1, x = 860 + col * 480, y = 128 + row * 126, t = KEY[n] || t2 - 0.55 + (i - 3) * 0.1, o = out + row * 0.04 + col * 0.03;
    rule(root, x, y - 16, 420, t - 0.05, o); say(root, n, x, y, { size: 46, weight: 700, in: t, out: o, w: 260 }); say(root, v, x + 420, y + 14, { size: 30, weight: 500, font: '"Mono"', color: KEY[n] ? 'var(--ac)' : 'var(--dim)', align: 'right', in: t + 0.08, out: o, w: 200 }); sfx('tick', t, { g: 0.3, p: 0.2 + col * 0.2 });
  });
  sfx('chime', t2 + 1.8, { g: 0.4 });
  // 开箱即用：手机居中站一会儿
  D.move(t3 + 0.3, { x: 960 }, 1.0, 'io5'); D.move(t4, { x: 440 }, 1.0, 'io5'); sfx('whoosh', t3 + 0.3, { g: 0.4 }); sfx('whoosh', t4, { g: 0.4 });

  // 体积：3 GB 是整条尺子，安装包按同一比例占一截
  const X = 740, W = 1040, GB = 3 * 1024, o5 = t6 - 0.1, seg = [['离线软件包', 523.6, '#1d4ed8'], ['DSHU', 110.0, '#3b82f6'], ['Fedora 45', 51.7, '#60a5fa'], ['其余', 86.7, '#a9c7f7']];
  say(root, '安装包', X, 196, { size: 32, weight: 600, color: 'var(--dim)', in: t5 - 0.15, out: o5, w: 300 });
  const n = say(root, '<span>0</span> MiB', X, 240, { size: 104, weight: 700, in: t5 - 0.05, out: o5, w: 620, name: '安装包体积' }); countTo(n.querySelector('span'), 0, 772, t5, 1.1);
  const bar = h('div', 'abs', root); px(bar, X, 392, W, 40); let x = 0;
  for (const [nm, mib, c] of seg) { const w = mib / GB * W, e = h('div', 'abs', bar); px(e, x, 0, Math.max(2, w - 2), 40); css(e, { background: c, borderRadius: '5px', transformOrigin: '0 50%' }); fromTo(e, t5 + 0.1 + x / 260 * 0.5, { scaleX: 0 }, { scaleX: 1, duration: 0.45, ease: 'power3.out' }); x += w; }
  let lx = X; seg.forEach(([nm, mib, c], i) => { const g = h('div', 'abs', root), t = t5 + 0.75 + i * 0.08; px(g, lx, 452, 250); const d = h('div', 'abs', g); px(d, 0, 12, 14, 14); css(d, { background: c, borderRadius: '4px' }); say(g, `${nm} ${Math.round(mib)}`, 24, 0, { size: 25, weight: 500, color: 'var(--dim)', in: t, out: o5, w: 236 }); fromTo(d, t, { scale: 0 }, { scale: 1, duration: 0.4 }); to(d, o5, { autoAlpha: 0, duration: 0.25 }); lx += [262, 196, 226, 160][i]; });
  const t52 = T('p5', '最好') - 0.1;
  say(root, '建议留出', X, 570, { size: 32, weight: 600, color: 'var(--dim)', in: t52, out: o5, w: 300 }); say(root, '3 GB', X, 614, { size: 104, weight: 700, in: t52 + 0.08, out: o5, w: 620, name: '空间建议' }); say(root, '首次启动时的可用空间，安装包另算', X + 330, 682, { size: 30, weight: 500, color: 'var(--dim)', in: t52 + 0.35, out: o5, w: 620 }); tag(t6 + 0.2, 'sim');
  const b2 = h('div', 'abs', root); px(b2, X, 766, W, 40); css(b2, { borderRadius: '8px', background: 'repeating-linear-gradient(90deg, rgba(29,78,216,.16) 0 10px, rgba(29,78,216,.09) 10px 20px)', border: '2px solid rgba(29,78,216,.55)', boxSizing: 'border-box', transformOrigin: '0 50%' });
  fromTo(b2, t52 + 0.12, { scaleX: 0 }, { scaleX: 1, duration: 0.95, ease: 'power4.out' }); for (const e of [bar, b2]) to(e, o5, { autoAlpha: 0, duration: 0.28 }); sfx('drive', t5 + 0.1, { g: 0.3 }); sfx('thud', t52 + 0.15, { g: 0.5 });

  // 读写：每次系统调用都要从 PRoot 那里绕一道
  const g = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0' }, root); g.dataset.overlapOk = '1';
  const node = (cx, cy, w, tx, t, hot) => { const e = h('div', 'abs', root); px(e, cx - w / 2, cy - 44, w, 88); css(e, { borderRadius: '20px', background: hot ? '#1d4ed8' : '#ffffff', boxShadow: '0 14px 34px rgba(30,50,90,.16)', font: '700 34px/88px "Inter","Sans SC"', color: hot ? '#fff' : '#0f1115', textAlign: 'center' }); e.textContent = tx; fromTo(e, t, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }); to(e, s.end - 0.12, { autoAlpha: 0, duration: 0.2 }); };
  const Y1 = 330, Y2 = 620, xa = 860, xb = 1270, xc = 1680, ta = t6 + 0.32;
  say(root, '电脑', 742, Y1 - 128, { size: 30, weight: 600, color: 'var(--dim)', in: ta, out: s.end - 0.3, w: 300 }); say(root, '手机上的 Fedora', 742, Y2 - 128, { size: 30, weight: 600, color: 'var(--ac)', in: ta + 0.15, out: s.end - 0.3, w: 400 });
  const ln = (y) => { const p = svg('path', { d: `M${xa + 100},${y}H${xc - 100}`, fill: 'none', 'stroke-width': 3 }, g); p.style.stroke = 'rgba(15,17,21,.2)'; draw(p, ta + 0.1, 0.7); }; ln(Y1); ln(Y2); gate(g, ta + 0.1); to(g, s.end - 0.12, { autoAlpha: 0, duration: 0.2 });
  node(xa, Y1, 200, '程序', ta); node(xc, Y1, 200, '内核', ta + 0.12); node(xa, Y2, 200, '程序', ta + 0.1); node(xb, Y2, 220, 'PRoot', ta + 0.2, true); node(xc, Y2, 200, '内核', ta + 0.28);
  // 数据包：上面直来直去；下面到 PRoot 停一下、改完路径再走，回来同样
  const dot = (c) => { const q = svg('circle', { r: 10 }, g); q.style.fill = c; return q; }, NA = 5, NB = 4, da = Array.from({ length: NA }, () => dot('#0f1115')), db = Array.from({ length: NB }, () => dot('#1d4ed8'));
  F((t) => {
    if (t < t6 || t > s.end + 0.2) return; const fade = clamp((t - ta - 0.5) / 0.3), l = xa + 110, r = xc - 110;
    da.forEach((q, i) => { const u = (((t - ta) / 0.95 + i / NA) % 1 + 1) % 1, k = u < 0.5 ? u * 2 : 2 - u * 2; q.setAttribute('cx', lerp(l, r, k)); q.setAttribute('cy', Y1 + (u < 0.5 ? -7 : 7)); q.style.opacity = fade * Math.min(1, Math.sin(u * Math.PI) * 5); });
    db.forEach((q, i) => { const u = (((t - ta) / 3 + i / NB) % 1 + 1) % 1, v = u < 0.5 ? u * 2 : 2 - u * 2, k = v < 0.36 ? v / 0.36 * 0.5 : v < 0.64 ? 0.5 : 0.5 + (v - 0.64) / 0.36 * 0.5; q.setAttribute('cx', lerp(l, r, k)); q.setAttribute('cy', Y2 + (u < 0.5 ? -7 : 7)); q.style.opacity = fade * Math.min(1, Math.sin(u * Math.PI) * 5) * (v > 0.36 && v < 0.64 ? 0 : 1); });
  });
  say(root, '示意，不代表具体倍数', xc + 100, 742, { size: 26, weight: 500, color: 'var(--dim)', align: 'right', in: ta + 0.6, out: s.end - 0.3, w: 500 });
  D.move(s.end - 0.5, { y: 1700, rx: 18 }, 0.7, 'in');
});
