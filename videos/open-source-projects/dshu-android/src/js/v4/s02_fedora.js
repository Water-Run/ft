// 场景 02：手机放倒，沙盒、PRoot、Fedora 45 三层从屏幕里升起来，再收回去、立起来就能用。
scene('fedora', ({ root, s }) => {
  makeCamera(root);
  const a = s.start + s.lead - 0.75, t3 = T('f3') - 0.1, t4 = T('f4') - 0.05, t5 = T('f5') - 0.05, t6 = T('f6') - 0.35, t7 = T('f7') - 0.15, t8 = T('f8') - 0.2, t10 = T('f10') - 0.35, end = s.end + 0.9;
  const D = (window.HERO = phone({ from: a - 0.4, to: end, order: 3 })).pose({ x: 640, y: 1500, s: 0.98, rx: -57, spin: 36, lift: 60 });
  D.move(a, { y: 640 }, 1.35, 'land');

  // 屏幕：一格一个应用，彼此隔开
  const icon = shotSvg('icon.svg'), X0 = 30, Y0 = 96, W = 84, G = 24, cell = (c, r) => [X0 + c * (W + G), Y0 + r * (W + G + 18)], me = [1, 2];
  const HUE = [212, 158, 34, 268, 8, 190, 330, 48, 226, 142, 20, 290, 200, 110, 250];
  D.play(0, (g) => {
    g.scale(3, 3); const bg = g.createLinearGradient(0, 0, 360, 800); bg.addColorStop(0, '#dfe7f3'); bg.addColorStop(1, '#b9c7dc'); g.fillStyle = bg; g.fillRect(0, 0, 360, 800);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const [x, y] = cell(c, r), i = r * 3 + c; g.beginPath(); g.roundRect(x + 14, y + 14, 56, 56, 16); if (c === me[0] && r === me[1]) { g.drawImage(icon, x + 14, y + 14, 56, 56); continue; } const f = g.createLinearGradient(x, y, x, y + 84); f.addColorStop(0, `hsl(${HUE[i]} 34% 74%)`); f.addColorStop(1, `hsl(${HUE[i]} 30% 62%)`); g.fillStyle = f; g.fill(); }
  });
  // 隔板：同一圈线叠起来就是墙
  const wall = (g, all) => { for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { const own = c === me[0] && r === me[1]; if (own === all) continue; const [x, y] = cell(c, r); g.beginPath(); g.roundRect(x, y, W, W, 22); g.lineWidth = own ? 2.6 : 2; g.strokeStyle = own ? 'rgba(37,99,235,.95)' : 'rgba(70,84,112,.62)'; g.stroke(); } };
  for (let i = 0; i < 13; i++) for (const own of [false, true]) {
    const y = ST.layer(D, { order: i, draw: (g) => wall(g, !own ? true : false) }), z = (i + 1) * 3.4;
    y.move(a + 0.85 + (own ? 0.12 : 0), { z, o: i === 12 ? 1 : 0.34 }, 0.9, 'out').move(t6, { z: 0, o: 0 }, 0.55, 'io');
  }
  // PRoot：一片蓝玻璃，写着它做的事
  const slab = (draw) => (g, w, hh) => { g.beginPath(); g.roundRect(3, 3, w - 6, hh - 6, 30); draw(g, w, hh); };
  const pr = ST.layer(D, { order: 20, w: 344, h: 640, draw: slab((g, w, hh) => {
    const f = g.createLinearGradient(0, 0, w, hh); f.addColorStop(0, 'rgba(96,150,255,.62)'); f.addColorStop(1, 'rgba(29,78,216,.72)'); g.fillStyle = f; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke();
    g.fillStyle = '#fff'; g.font = '700 46px Inter'; g.fillText('PRoot', 28, 74); g.font = '500 17px Mono'; const rows = [['open', '/usr/bin/gcc'], ['stat', '/etc/fedora-release'], ['exec', '/usr/bin/node'], ['open', '/root/work/tide.py'], ['read', '/usr/lib64/libc.so.6']];
    rows.forEach(([k, v], i) => { const y = 142 + i * 92; g.globalAlpha = 0.72; g.fillText(k, 28, y); g.globalAlpha = 1; g.fillText(v, 82, y); g.globalAlpha = 0.55; g.fillText('→ rootfs' + v, 28, y + 30); g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(28, y + 50, w - 56, 1.2); g.fillStyle = '#fff'; }); }) });
  pr.move(t3, { z: 60, o: 0 }, 0.01).move(t3, { z: 158, o: 1 }, 1.05, 'land').move(t6, { z: 0, o: 0 }, 0.6, 'io');
  // Fedora 45：最上面一层，标准目录
  const fe = ST.layer(D, { order: 30, w: 344, h: 640, draw: slab((g, w, hh) => {
    g.fillStyle = 'rgba(250,252,255,.97)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(37,99,235,.5)'; g.stroke(); g.fillStyle = '#0f1115'; g.font = '700 46px Inter'; g.fillText('Fedora 45', 28, 74);
    g.font = '600 23px Mono'; ['bin', 'etc', 'home', 'opt', 'root', 'tmp', 'usr', 'var'].forEach((n, i) => { const x = 28 + (i % 2) * 150, y = 118 + (i >> 1) * 116; g.fillStyle = '#e8effc'; g.beginPath(); g.roundRect(x, y, 138, 98, 16); g.fill(); g.fillStyle = '#2563eb'; g.beginPath(); g.roundRect(x + 16, y + 20, 34, 25, 5); g.fill(); g.fillStyle = '#6f9bff'; g.fillRect(x + 16, y + 15, 16, 8); g.fillStyle = '#1b2333'; g.fillText('/' + n, x + 16, y + 78); }); }) });
  fe.move(t4, { z: 200, o: 0 }, 0.01).move(t4, { z: 316, o: 1 }, 1.05, 'land').move(t6, { z: 0, o: 0 }, 0.62, 'io');
  tag(a, 'sim'); tag(t6 + 0.5, 'rec'); sfx('riser', a + 0.8, { g: 0.35 }); sfx('pop', t3 + 0.1, { g: 0.6 }); sfx('pop', t4 + 0.1, { g: 0.7 });

  // 三层的名字与说明：引线跟着薄板走
  const LX = 1130, lab = (y, ti, sub, t, gloss) => { say(root, ti, LX, y, { size: 58, weight: 700, in: t + 0.25, out: t6 - 0.1, w: 700, name: ti }); say(root, sub, LX, y + 82, { size: 30, weight: 500, color: 'var(--dim)', in: t + 0.34, out: t6 - 0.06, w: 700, gloss }); };
  lab(706, 'Android 应用沙盒', '应用只能用自己目录里的东西', a + 1.0); leader(root, (t) => ST.project(D, t, 220, 300, 44), LX - 24, 742, a + 1.15, t6 - 0.1);
  lab(452, 'PRoot', '拦下系统调用，把路径换到自带的系统里', t3, 'PRoot'); leader(root, (t) => ST.project(D, t, 330, 330, pr.tr.at(t).z), LX - 24, 488, t3 + 0.3, t6 - 0.1);
  lab(198, 'Fedora 45', '目录结构、dnf 和软件源都是标准的', t4); leader(root, (t) => ST.project(D, t, 330, 300, fe.tr.at(t).z), LX - 24, 234, t4 + 0.3, t6 - 0.1);
  // PRoot 的来路：Termux 项目的 PRoot，DSHU 自己构建
  const chip = (x, w, tx, t, hot) => { const e = h('div', 'abs', root, tx); px(e, x, 602, w, 52); css(e, { font: '600 27px/50px "Inter","Sans SC"', textAlign: 'center', borderRadius: '14px', boxSizing: 'border-box', border: '2px solid var(--ac)', background: hot ? '#1d4ed8' : 'rgba(255,255,255,.72)', color: hot ? '#fff' : '#1d4ed8' }); e.dataset.name = tx; fromTo(e, t, { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 0.5, ease: 'power3.out' }); to(e, t6 - 0.06, { autoAlpha: 0, duration: 0.25 }); sfx('tick', t, { g: 0.4, p: 0.3 }); };
  const c1 = T('f3', 'Termux') - 0.05, c2 = T('f3', '自行') - 0.05; chip(LX, 268, '来自 Termux 项目', c1); chip(LX + 338, 226, 'DSHU 自行构建', c2, true);
  { const g = svg('svg', { viewBox: '0 0 70 52', width: 70, height: 52, style: `position:absolute;left:${LX + 268}px;top:602px` }, root), p = svg('path', { d: 'M10,26H58M46,15L58,26L46,37', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); p.style.stroke = 'var(--ac)'; gate(g, c2 - 0.2); draw(p, c2 - 0.2, 0.4); to(g, t6 - 0.06, { autoAlpha: 0, duration: 0.25 }); }
  // 不需要 Root：两边看到的身份
  const id = h('div', 'abs', root); px(id, LX, 338, 700); say(id, '里面看到的是 root，外面仍是普通应用', 0, 0, { size: 30, weight: 600, color: 'var(--ac)', in: t5 + 0.1, out: t6 - 0.06, w: 700 });

  // 三层摆好后缓缓转过一个角度，看清层间关系
  D.move(t4 + 1.35, { spin: 27 }, t6 - t4 - 1.4, 'io');

  // 收回、立起、直接能用
  D.move(t6, { x: 960, y: 482, s: 1.05, rx: 0, spin: 0, lift: 90 }, 1.25, 'io5'); D.play(t6 + 0.35, 'modes', { x: 0.45, hold: true, at: 0.2 }); sfx('whoosh', t6, { g: 0.6 }); sfx('chime', t6 + 1.05, { g: 0.4 });

  // Fedora 是标准的 Linux：终端里自己报名字
  ST.look(t7, 'dark', 0.55);
  D.move(t7, { x: 470 }, 1.05, 'io5').play(t7 + 0.05, 'ff', { x: 0.3, map: [[t7, 1.5], [t7 + 0.8, 3.4]] }).play(t7 + 0.95, upr('n_pd_ff'), { x: 0.1 });
  // 右侧只放 Fedora 标志：先是图标，再推出字标
  const fl = h('div', 'abs', root); px(fl, 800, 356, 900, 254); fl.dataset.name = 'Fedora 标志'; const part = (l, r) => { const e = h('img', 'abs', fl); e.src = 'media/logo/fedora.svg'; px(e, 0, 0, 900, 254); css(e, { clipPath: `inset(0 ${r}% 0 ${l}%)` }); return e; }, fi = part(0, 71), fw = part(29, 71);
  css(fi, { transformOrigin: '14% 50%' }); fromTo(fi, t7 + 0.6, { autoAlpha: 0, scale: 0.62 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(1.5)' }); F((now) => { const k = ease.io3(clamp((now - t7 - 0.85) / 0.8)); fw.style.clipPath = `inset(0 ${(71 * (1 - k)).toFixed(2)}% 0 29%)`; }); gate(fw, t7 + 0.85); to(fl, t8 - 0.1, { autoAlpha: 0, x: 60, duration: 0.3, ease: 'power2.in' });
  sfx('pop', t7 + 0.65, { g: 0.5 }); sfx('key', t7 + 0.9, { g: 0.6 });

  // 大部分能力都在：真实任务从头跑到尾
  ST.look(t8 + 0.1, 'light', 0.6);
  D.move(t8, { x: 610, s: 1.05 }, 1.0, 'io5').play(t8 + 0.15, 'task', { x: 0.4, map: [[t8, 5.6], [t10, 18.6]] });
  const K = ST.lens([14, 330, 332, 212], { from: t8 - 0.2, to: t10 + 1, fade: [22, 0, 0, 0], bg: BG }).pose({ x: 1330, y: 1500, s: 2.3, lift: 130 }).move(t8 + 0.25, { y: 460 }, 1.05, 'land').move(t10 - 0.1, { x: 2600 }, 0.75, 'in').play(t8, 'task', { map: [[t8, 5.6], [t10, 18.6]] });
  sfx('whoosh', t8, { g: 0.5 }); sfx('whoosh', t10, { g: 0.6 });

  // 四种模式、旁问随问、费用面板：三台并排，从三个方向进场
  const w1 = T('f10') - 0.05, w2 = T('f10', '旁问'), w3 = T('f10', '费用面板'), out = s.end - 0.25;
  D.move(t10 - 0.1, { x: 960, s: 0.98, y: 478 }, 0.8, 'io5').play(w2 - 0.55, 'side', { x: 0.3, map: [[w2 - 0.5, 1.1], [w2 + 0.9, 2.5]] });
  phone({ from: t10 - 0.3, to: end, order: 1 }).pose({ x: 440, y: 1560, s: 0.98, rx: 24, lift: 200 }).move(t10 + 0.34, { y: 478, rx: 0, lift: 90 }, 1.1, 'land').play(0, 'modes', { map: [[w1 + 0.45, 1.3], [w1 + 1.1, 1.95]] }).move(out - 0.15, { x: -460, ry: -14 }, 0.7, 'io5');
  phone({ from: t10 - 0.3, to: end, order: 2 }).pose({ x: 1480, y: -640, s: 0.98, rx: -24, lift: 200 }).move(t10 + 0.42, { y: 478, rx: 0, lift: 90 }, 1.1, 'land').play(0, 'cost', { map: [[w3 - 0.1, 1.5], [w3 + 1.9, 5.2]] }).move(out - 0.1, { x: 2380, ry: 14 }, 0.75, 'io5');
  sfx('tick', w1 + 0.42, { g: 0.6, p: -0.5 }); sfx('tick', w2 - 0.3, { g: 0.6 }); sfx('tick', w3 - 0.1, { g: 0.6, p: 0.5 });
  ST.look(s.end - 0.3, 'dark', 0.55); D.move(out + 0.2, { x: 470, s: 1.05, y: 482 }, 0.9, 'io5');
});
