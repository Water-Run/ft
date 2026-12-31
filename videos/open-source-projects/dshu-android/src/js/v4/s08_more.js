// 场景 08–11：后台保活与环境提示、键盘中文、备份、内置浏览器。
// 随包发出的环境背景提示原文摘录（packages/context/prompt-appends/src/text/android-proot.zh.ts，提交 2bb4915a9）
const PROMPT = [
  ['h', '运行环境背景：Android 本地 PRoot Fedora 45'],
  ['a', '容器与权限边界：底层为 PRoot 托管的 Fedora 45，USER=root 为 PRoot 模拟身份而非真机 root。环境内无 systemd、内核模块、Docker、iptables、TUN/VPN 或桌面图形服务器，请勿依赖系统守护进程、内核网络改写或拉起 GUI 窗口。'],
  ['a', '安卓内核限制：只能监听 1024 及以上端口；没有 sudo、su、man、cron。当前已是模拟的 root，直接执行 dnf 即可。'],
  ['b', '语言与编译器：gcc / g++、cargo / rustc、go、zig、nim、python3 / pip / uv / ruff、node / npm、lua / luajit、ruby / bundler'],
  ['b', '构建与日常：git / lazygit / tig / delta、cmake / ninja / make / just / ccache、rg / fd / fzf / bat / eza / jq / yq、fish / tmux / nvim / micro / btop / fastfetch'],
];
scene('more_bg', ({ root, s }) => {
  makeCamera(root);
  const a = s.start + s.lead - 0.75, B = (i, w) => T('b' + i, w), end = s.end + 0.9, t4 = B(4) - 0.35, t5 = B(5) - 0.3;
  const D = (window.HERO = phone({ from: a - 0.3, to: end, order: 4 })).pose({ x: 960, y: -640, s: 1.05, rx: -24, lift: 200 }).move(a, { y: 482, rx: 0, lift: 90 }, 1.25, 'land').play(0, 'notif', { map: [[B(2) - 0.35, 1.1], [B(2) + 0.55, 1.9], [B(3), 2.4]] });
  tag(a, 'rec'); tag(t5 + 0.3, 'sim'); D.move(B(2) - 0.1, { x: 560 }, 1.0, 'io5'); sfx('whoosh', B(2) - 0.35, { g: 0.4 });
  const Ln = ST.lens([16, 266, 328, 158], { r: 27, from: B(2), to: t4 + 0.9, order: 6 }).pose({ x: 560, y: 390, s: 1.05, o: 0, lift: 60 }).move(B(3) - 0.35, { x: 1300, y: 440, s: 2.75, o: 1, lift: 150 }, 0.95, 'land').play(0, 'notif', { hold: true, at: 2.4 }).move(t4, { x: 2800 }, 0.75, 'in');
  hl(Ln, [58, 344, 214, 27], B(3, '服务状态') - 0.05, t4, { r: 12 }); sfx('pop', B(3) - 0.3, { g: 0.5 });
  // 环境背景提示：开关在这里，正文在旁边
  const t6 = B(6) - 0.3; D.play(t4 + 0.1, 'envp', { x: 0.35, map: [[t4 + 0.2, 0.55], [t4 + 1.8, 2.6]] }); hl(D, [6, 84, 348, 92], t4 + 1.9, t5 + 0.5, { r: 16 });
  const W = 1060, HH = 780, R = 2, rows = []; let ready = null;
  const layout = (g) => { let y = 196; for (const [k, tx] of PROMPT.slice(1)) { const x0 = 64, w = W - 128; g.font = '500 27px "Sans SC"'; let ln = '', ls = []; for (const ch of tx.match(/[A-Za-z0-9_+=./-]+[，。、；]?|[^A-Za-z0-9][，。、；：]?/g)) { if (g.measureText(ln + ch).width > w - 40) { ls.push(ln); ln = ch.trim() ? ch : ''; } else ln += ch; } if (ln) ls.push(ln); rows.push({ k, y, ls, x0 }); y += ls.length * 43 + 32; } ready = true; };
  const doc = (g, t) => {
    g.scale(R, R); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, HH); if (!ready) layout(g);
    g.textBaseline = 'alphabetic'; g.fillStyle = '#1d4ed8'; g.font = '600 24px "Sans SC"'; g.fillText('系统提示词', 64, 66); g.fillStyle = '#0f1115'; g.font = '700 38px "Inter","Sans SC"'; g.fillText(PROMPT[0][1], 64, 122);
    const ka = clamp((t - B(5, '限制') + 0.35) / 0.5), kb = clamp((t - B(5, '预装工具链') + 0.2) / 0.5), n = clamp((t - t5 - 0.35) / 1.5); let c = 0; const tot = rows.reduce((q, r) => q + r.ls.length, 0);
    for (const r of rows) { const k = r.k === 'a' ? ka : kb, hh = r.ls.length * 43 + 14; g.fillStyle = r.k === 'a' ? 'rgba(217,119,6,.13)' : 'rgba(37,99,235,.12)'; g.beginPath(); g.roundRect(44, r.y - 38, (W - 88) * ease.out5(k), hh, 14); g.fill(); g.font = '500 27px "Sans SC"'; g.fillStyle = '#1f2633'; r.ls.forEach((l, i) => { const v = clamp(n * tot * 1.15 - c++); g.globalAlpha = v; g.fillText(l, r.x0, r.y + i * 43 - 4); g.globalAlpha = 1; }); }
  };
  const Doc = ST.device('slab', { from: t5 - 0.1, to: t6 + 1.1, order: 7, spec: { sw: W, sh: HH, bez: 0, r: 26, d: 9, fr: 4, lip: 0.6 } }).pose({ x: 1290, y: 1620, z: 40, s: 0.99, lift: 150 }).play(0, doc, { w: W * R, h: HH * R }); Doc.move(t5, { y: 470 }, 1.1, 'land'); D.move(t5, { x: 420 }, 1.0, 'io5'); sfx('whoosh', t5, { g: 0.5 }); sfx('blip', B(5, '限制') - 0.3, { g: 0.4 }); sfx('blip', B(5, '预装工具链') - 0.15, { g: 0.4 });
  // 写进去：正文缩进手机，下一次任务一路顺下去
  const tw = T('b5b') + 0.55; tag(tw + 0.8, 'rec'); D.play(tw + 0.35, 'task', { x: 0.35, map: [[tw + 0.35, 5.5], [s.end, 19.3]] }); Doc.move(tw, { x: 420, y: 482, s: 0.33, z: 60, lift: 30 }, 0.8, 'io5').move(tw + 0.62, { s: 0.2, o: 0 }, 0.3, 'io'); sfx('whoosh', tw, { g: 0.4 }); sfx('pop', tw + 0.7, { g: 0.5 });
  D.move(tw + 0.55, { x: 560 }, 1.0, 'io5');
  ST.lens([14, 330, 332, 212], { fade: [22, 0, 0, 0], bg: BG, from: tw, to: end, order: 6 }).pose({ x: 2800, y: 460, s: 2.4, lift: 130 }).move(tw + 0.75, { x: 1310 }, 1.0, 'land').play(0, 'task', { map: [[tw + 0.35, 5.5], [s.end, 19.3]] }).move(s.end - 0.3, { x: 2800 }, 0.75, 'in');
  D.move(s.end - 0.35, { y: -640, rx: -20 }, 0.8, 'in'); ST.look(s.end - 0.2, 'dark', 0.6);
});

scene('more_ime', ({ root, s }) => {
  makeCamera(root);
  const K = (i, w) => T('k' + i, w), end = s.end + 0.7, t2 = K(2) - 0.2, t3 = K(3) - 0.3, t4 = K(4) - 0.2, t5 = K(5) - 0.3, t6 = K(6), t7 = K(7) - 0.35;
  const td = K(2, 'DSHU') - 0.15, im = [[td, 0.9], [td + 0.8, 1.7], [t3 + 0.25, 1.95], [t3 + 0.9, 2.45], [t4, 2.6], [t4 + 2.6, 5.7], [t5 - 0.15, 6.2], [t5 + 0.35, 6.5], [t5 + 1.1, 7.4], [t6 + 0.4, 7.8], [t6 + 3.6, 11.2]];
  const D = tablet({ from: s.start - 0.3, to: end, order: 4, shadow: false }).pose({ x: 980, y: 1700, s: 0.8, rx: 10, ry: -20, rz: -2 }).move(s.start + 0.05, { x: 960, y: 372, s: 0.74, ry: 0, rz: 0, rx: 8 }, 1.45, 'land').play(0, 'ime', { map: im });
  D.move(K(1, '键盘') - 0.5, { y: 236, s: 0.88 }, 1.3, 'io5').move(td - 0.35, { y: 372, s: 0.74 }, 1.0, 'io5');
  const kb = ST.keyboard(D, { shade: 0.8 }); sfx('whoosh', s.start, { g: 0.5 }); sfx('thud', s.start + 0.9, { g: 0.4 });
  tag(s.start + 0.2, 'kbd'); // 组词：候选栏跟着光标
  kb.type(t4 + 0.15, 'gengziyoudetansuo', 0.145); for (let i = 0; i < 17; i++) sfx('key', t4 + 0.15 + i * 0.145, { g: 0.42 }); kb.press(t4 + 2.75, ' ', 0.16);
  const L1 = ST.lens([262, 118, 520, 104], { full: [1280, 800], r: 14, from: td, to: t7 + 1, order: 8 }).pose({ x: 720, y: 220, s: 0.8, o: 0, lift: 60 }).move(td, { x: 960, y: 640, s: 2.05, o: 1, z: 200, lift: 150 }, 0.95, 'land').play(0, 'ime', { map: im, pan: (t) => { const e = (a, b) => ease.io3(clamp((t - a) / b)), u = 1 - e(t4 - 0.35, 0.6) + e(t5 - 0.35, 0.6) - e(t6 - 0.35, 0.6); const v = clamp((t - t4 + 0.35) / 0.01) * (1 - clamp((t - t5 - 0.4) / 0.01)), bw = lerp(520, 760, v), bh = lerp(104, 152, v), by = lerp(118, 112, v); return [lerp(262, 980, u), lerp(by, 66, u), lerp(bw, 300, u), lerp(bh, 60, u)]; } }); sfx('pop', td + 0.05, { g: 0.5 }); 
  // 命令模式：同一块放大片继续看这一行，再推近一档
  L1.move(t3 + 0.75, { s: 2.2, y: 622 }, 0.9, 'io5').move(t5 + 1.0, { s: 2.36, y: 604 }, 0.9, 'io5').move(t6 + 1.7, { s: 2.52, y: 586 }, 0.9, 'io5');
  kb.type(t6 + 0.45, '7', 0.15); kb.type(t6 + 1.3, 'ls', 0.4); kb.type(t6 + 2.2, 'src', 0.35); for (let i = 0; i < 7; i++) sfx('key', t6 + 0.45 + i * 0.42, { g: 0.42 });
  // Ctrl + Shift + I：放大键盘，三个键一起按，模式来回切
  L1.move(t7, { y: 1700 }, 0.7, 'in'); const p1 = K(7, 'Ctrl') + 0.1, p2 = K(7, '来回'), kc = [[t7, 11.25]];
  D.move(t7 + 0.05, { x: 1130, y: 148, s: 1.12, rx: 6 }, 1.2, 'io5'); scrim(t7 + 0.4, s.end - 0.1, { y: 850 }); sfx('whoosh', t7, { g: 0.45 });
  kb.press(p1, ['ctrl'], s.end - p1 - 0.7).press(K(7, 'Shift'), ['shift'], s.end - K(7, 'Shift') - 0.7).press(K(7, 'I') + 0.05, ['i'], 0.22).press(p2 + 0.45, ['i'], 0.22); for (const q of [p1, K(7, 'Shift'), K(7, 'I') + 0.05, p2 + 0.45]) sfx('key', q, { g: 0.8 });
  D.play(K(7, 'I') + 0.12, 'ime', { map: [[K(7, 'I') + 0.12, 1.3], [p2 + 0.45, 2.1]] }).play(p2 + 0.5, 'ime', { map: [[p2 + 0.5, 6.95], [s.end, 7.6]] });
  D.move(s.end - 0.4, { y: -900 }, 0.8, 'in'); ST.look(s.end - 0.2, 'light', 0.6);
});

scene('more_data', ({ root, s }) => {
  makeCamera(root);
  const K = (i, w) => T('d' + i, w), end = s.end + 0.9, t0 = s.start - 0.05, t4 = K(4), t5 = K(5) - 0.3;
  // 手机放倒：应用一层，数据一层，拴在一起
  const D = (window.HERO = phone({ from: t0 - 0.2, to: end, order: 4 })).pose({ x: 1330, y: 1560, s: 0.98, rx: -57, spin: -36, lift: 60 }).move(t0, { y: 640 }, 1.25, 'land'), icon = shotSvg('icon.svg');
  D.play(0, (g) => { g.scale(3, 3); const b = g.createLinearGradient(0, 0, 360, 800); b.addColorStop(0, '#dfe7f3'); b.addColorStop(1, '#b9c7dc'); g.fillStyle = b; g.fillRect(0, 0, 360, 800); });
  const slab = (draw) => (g, w, hh) => { g.beginPath(); g.roundRect(3, 3, w - 6, hh - 6, 34); draw(g, w, hh); };
  const Y1 = ST.layer(D, { order: 10, w: 300, h: 460, draw: slab((g, w, hh) => { const f = g.createLinearGradient(0, 0, w, hh); f.addColorStop(0, '#1b2130'); f.addColorStop(1, '#0a0d14'); g.fillStyle = f; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); g.drawImage(icon, 28, 30, 92, 92); g.fillStyle = '#fff'; g.font = '700 40px Inter'; g.fillText('DSHU', 28, 180); }) });
  icon.addEventListener('load', () => { const g = Y1.ms.material.map.image.getContext('2d'); g.drawImage(icon, 28, 30, 92, 92); Y1.ms.material.map.needsUpdate = true; });
  const Y2 = ST.layer(D, { order: 20, w: 300, h: 460, draw: slab((g, w, hh) => { g.fillStyle = 'rgba(250,252,255,.97)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(37,99,235,.55)'; g.stroke(); g.font = '600 27px "Sans SC"'; ['主目录与项目', '对话记录', '配置与账号', 'Fedora 45'].forEach((n, i) => { const y = 26 + i * 104; g.fillStyle = '#e8effc'; g.beginPath(); g.roundRect(24, y, w - 48, 90, 18); g.fill(); g.fillStyle = '#2563eb'; g.beginPath(); g.roundRect(44, y + 32, 26, 26, 8); g.fill(); g.fillStyle = '#0f1115'; g.fillText(n, 88, y + 55); }); }) });
  Y1.move(K(1) - 0.05, { z: 90, o: 1 }, 1.0, 'land', { z: 0, o: 0 }); Y2.move(K(2) - 0.1, { z: 250, o: 1 }, 1.0, 'land', { z: 90, o: 0 }); sfx('pop', K(1), { g: 0.5 }); sfx('pop', K(2), { g: 0.6 });
  const lab = (y, ti, sub, t, o) => { say(root, ti, 170, y, { size: 56, weight: 700, in: t, out: o, w: 640, name: ti }); say(root, sub, 170, y + 80, { size: 30, weight: 500, color: 'var(--dim)', in: t + 0.1, out: o, w: 660 }); };
  lab(226, '应用私有目录', '数据和应用放在同一处，归系统管', K(2) + 0.2, t4 + 0.55); leader(root, (t) => ST.project(D, t, 40, 300, Y2.tr.at(t).z), 700, 262, K(2) + 0.4, t4 + 0.3, { elbow: 760 });
  lab(560, 'DSHU', '卸载时，上面那层一起走', K(3) - 0.1, t4 + 0.55); leader(root, (t) => ST.project(D, t, 40, 480, Y1.tr.at(t).z), 560, 596, K(3) + 0.1, t4 + 0.3, { elbow: 640 });
  // 卸载：两层一起消失
  Y2.move(t4 + 0.35, { z: 430, o: 0 }, 0.75, 'in'); Y1.move(t4 + 0.45, { z: 240, o: 0 }, 0.7, 'in'); sfx('whoosh', t4 + 0.35, { g: 0.55 }); sfx('thud', t4 + 0.95, { g: 0.4 });
  tag(K(1) - 0.4, 'sim'); tag(t5 + 0.4, 'rec');
  // 备份：应用自带的入口
  const st = [[t5, 0.4], [t5 + 0.7, 1.0], [t5 + 1.5, 2.6], [K(6) - 0.35, 7.35], [K(6) + 0.2, 7.9], [s.end, 9]]; D.play(t5 + 0.2, 'stor', { x: 0.4, map: st }).move(t5, { x: 560, y: 482, s: 1.05, rx: 0, spin: 0, lift: 90 }, 1.2, 'io5'); sfx('whoosh', t5, { g: 0.5 });
  ST.lens([28, 201, 304, 204], { from: t5, to: end, order: 7 }).pose({ x: 2800, y: 450, s: 2.6, lift: 140 }).move(t5 + 0.75, { x: 1310 }, 1.0, 'land').play(0, 'stor', { map: st, pan: (t) => { const k = ease.io3(clamp((t - K(6) + 0.2) / 0.6)); return [lerp(28, 40, k), lerp(201, 306, k), lerp(304, 276, k), lerp(204, 185, k)]; } }).move(s.end - 0.35, { x: 2800 }, 0.75, 'in');
  // 个人备份之外，系统可以单独导出镜像
  const L6 = ST.devices[ST.devices.length - 1], tx = K(6, '建议') - 0.1; L6.move(tx, { y: 312 }, 0.9, 'io5'); ST.lens([36, 398, 288, 104], { from: tx, to: end, order: 8 }).pose({ x: 1310, y: 1640, s: 2.6, lift: 140 }).move(tx + 0.1, { y: 740 }, 1.0, 'land').play(0, 'stor', { hold: true, at: 5 }).move(s.end - 0.3, { x: 2800 }, 0.75, 'in');
  sfx('pop', K(6), { g: 0.4 }); sfx('pop', tx + 0.2, { g: 0.4 });
});

scene('more_web', ({ root, s }) => {
  makeCamera(root);
  const D = window.HERO, end = s.end + 0.9, w1 = T('w1'), w2 = T('w2') - 0.2, wo = T('w1', '内置'); D.to = end;
  const lm = [[s.start, 0.1], [wo - 0.9, 0.55], [wo - 0.5, 1.3], [wo + 0.25, 2.5], [wo + 1.0, 3.6], [s.end, 7]];
  tag(s.start, 'rec');
  D.play(s.start - 0.1, 'login', { x: 0.4, map: lm }); D.move(s.start + 0.1, { x: 560 }, 0.5, 'io');
  ST.lens([0, 28, 360, 46], { from: s.start, to: w2 + 1, order: 7 }).pose({ x: 2800, y: 440, s: 2.75, lift: 140 }).move(wo + 0.15, { x: 1290 }, 1.0, 'land').play(0, 'login', { map: lm }).move(w2 + 0.1, { y: 190 }, 0.9, 'io5'); ST.devices[ST.devices.length - 1].to = end;
  const L2 = ST.lens([0, 196, 360, 226], { from: w2, to: end, order: 6 }).pose({ x: 1290, y: 1640, s: 2.3, lift: 140 }).move(w2 + 0.25, { y: 570 }, 1.0, 'land').play(0, 'login', { map: lm, pan: (t) => [0, lerp(196, 341, ease.io3(clamp((t - T('w2', '直接') + 0.1) / 0.9))), 360, 226] }); sfx('pop', wo + 0.2, { g: 0.5 }); sfx('whoosh', w2 + 0.1, { g: 0.4 });
  for (const Q of ST.devices.slice(-2)) Q.move(s.end - 0.6, { x: 2850 }, 0.6, 'in'); ST.look(s.end - 0.25, 'dark', 0.6);
});
