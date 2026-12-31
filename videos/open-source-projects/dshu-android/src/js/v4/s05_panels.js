// 场景 05：三个面板。三台手机分别是开发（H）、文件（F）、终端（R），讲到谁谁上前。
scene('panels', ({ root, s }) => {
  makeCamera(root);
  const a = s.start + s.lead - 0.75, end = s.end + 0.6, M = (i, w) => T('m' + i, w);
  const H = (window.HERO = phone({ from: a - 0.4, to: end, order: 4 })).pose({ x: 960, y: 1640, s: 1.05, rx: 20, lift: 190 }).move(a, { y: 482, rx: 0, lift: 90 }, 1.3, 'land').play(0, 'tabs', { hold: true, at: 0.2 });
  const F = phone({ from: M(2) - 0.4, to: end, order: 2 }).pose({ x: 960, y: 482, s: 0.9, z: -200, o: 0 }), R = phone({ from: M(2) - 0.4, to: end, order: 1 }).pose({ x: 960, y: 482, s: 0.9, z: -200, o: 0 });
  F.play(0, 'files', { hold: true, at: 0.2 }); R.play(0, 'run', { hold: true, at: 0.2 });

  // m2 顶部三个标签：凑近看，左右各滑出一台
  const z = { s: 1.52, y: 716, z: 0, o: 1 }, t2 = M(2) - 0.25, t3 = M(3) - 0.3;
  scrim(t2 + 0.1, t3 + 0.5);
  H.move(t2, { s: 1.52, y: 716 }, 1.05, 'io5'); F.move(t2 + 0.2, z, 0.8, 'io5'); R.move(t2 + 0.2, z, 0.8, 'io5');
  F.move(M(2, '文件') - 0.35, { x: 344 }, 0.95, 'io5'); R.move(M(2, '终端') - 0.5, { x: 1576 }, 0.95, 'io5');
  hl(F, [68, 32, 50, 34], M(2, '文件') + 0.3, t3); hl(H, [156, 32, 50, 34], M(2, '开发') + 0.05, t3); hl(R, [244, 32, 50, 34], M(2, '终端') + 0.3, t3); sfx('whoosh', t2, { g: 0.5 });

  // m3 点一下或左右滑动：指示条跟手
  F.move(t3, { x: 960, s: 0.9, y: 482, z: -200, o: 0 }, 0.8, 'io5'); R.move(t3, { x: 960, s: 0.9, y: 482, z: -200, o: 0 }, 0.8, 'io5'); H.move(t3, { x: 520, y: 482, s: 1.05 }, 1.0, 'io5');
  const tabMap = [[t3, 0.4], [t3 + 0.9, 1.35], [t3 + 4.55, 5.0]]; H.play(t3, 'tabs', { map: tabMap });
  const Lt = ST.lens([0, 28, 360, 44], { from: t3, to: M(4) + 0.7, order: 6 }).pose({ x: 2700, y: 420, s: 2.75, lift: 130 }).move(t3 + 0.3, { x: 1290 }, 1.0, 'land').play(0, 'tabs', { map: tabMap }).move(M(4) - 0.2, { y: -260 }, 0.7, 'in');
  swipeAt(H, t3 + 0.95, 70, 560, 300); swipeAt(H, t3 + 2.8, 300, 560, 70);

  // m4 开发页：派活、读文件、改代码、跑一遍
  const t4 = M(4) - 0.15, t5 = M(5) - 0.3, tm = [[t4, 0.9], [t4 + 1.25, 4.0], [t5 + 0.1, 19.3]];
  H.play(t4 + 0.05, 'task', { x: 0.3, map: tm });
  ST.lens([12, 252, 336, 292], { fade: [22, 0, 0, 0], bg: BG, from: t4, to: t5 + 0.9, order: 6 }).pose({ x: 1290, y: 1620, s: 2.45, lift: 130 }).move(t4 + 0.15, { y: 470 }, 1.0, 'land').play(0, 'task', { map: tm }).move(t5, { x: 2700 }, 0.75, 'in'); sfx('key', t4 + 0.4, { g: 0.5 }); sfx('key', t4 + 0.8, { g: 0.5 }); sfx('blip', t4 + 1.3, { g: 0.4 });

  // m5 文件和终端上前，开发页退后
  const t6 = M(6) - 0.3; H.move(t5, { x: 960, z: -520, dim: 0.72 }, 0.95, 'io5');
  F.move(t5 + 0.02, { x: -420, y: 482, s: 1.05, z: 0, o: 1, ry: -24 }, 0, 'lin').move(t5 + 0.08, { x: 560, ry: 0 }, 1.0, 'land'); R.move(t5 + 0.02, { x: 2340, y: 482, s: 1.05, z: 0, o: 1, ry: 24 }, 0, 'lin').move(t5 + 0.18, { x: 1360, ry: 0 }, 1.0, 'land'); sfx('whoosh', t5, { g: 0.5 });

  tag(s.start + s.lead - 0.4, 'rec');
  // m6–m7 文件浏览器：一级一级往里走
  const fm = [[t6, 0.7], [M(7), 1.7], [M(7) + 1.6, 4.2], [M(8) - 0.4, 6.4]];
  R.move(t6, { x: 2400, ry: 20 }, 0.8, 'io5'); H.move(t6, { o: 0, z: -900 }, 0.6, 'io'); F.play(t6, 'files', { map: fm });
  const Lf = ST.lens([0, 72, 360, 228], { from: t6, to: M(9), order: 6 }).pose({ x: 2700, y: 460, s: 2.35, lift: 130 }).move(t6 + 0.35, { x: 1310 }, 1.0, 'land').play(0, 'files', { map: fm });
  // 出处：文件浏览器和编辑器各自基于的开源项目
  const src = (a, b, c, t, o) => { say(root, `${a} <span style="color:var(--ac);font-weight:700">${b}</span>`, 890, 750, { size: 34, weight: 600, in: t, out: o, w: 860, name: b }); say(root, c, 890, 802, { size: 27, weight: 500, color: 'var(--dim)', in: t + 0.08, out: o, w: 860 }); };
  src('目录导航、排序和多选改自开源项目', 'Material Files', 'Hai Zhang 与贡献者 · GPL-3.0-or-later', M(7) - 0.05, M(8) - 0.35); src('代码编辑使用开源项目', 'Sora Editor', 'Rosemoe 与贡献者 · LGPL-2.1-or-later', M(8) + 0.2, M(9) - 0.3);
  tapAt(F, M(7) - 0.45, 120, 228); tapAt(F, M(7) + 1.5, 120, 210);

  // m8 直接编辑：同一块放大片换成代码
  const t8 = M(8) - 0.15, t9 = M(9) - 0.25, em = [[t8, 1.2], [t8 + 0.45, 2.45], [t9 + 0.2, 6.4]];
  F.play(t8, 'edit', { map: em }); Lf.play(t8, 'edit', { map: em, x: 0.2, pan: () => [0, 269, 360, 228] }).move(t9, { y: 1700 }, 0.7, 'in'); for (let i = 0; i < 6; i++) sfx('key', t8 + 0.55 + i * 0.11, { g: 0.5 });

  // m9 Markdown、图片、PDF、音视频：四台从四个方向落位
  const X = [330, 750, 1170, 1590], w9 = [M(9, 'Markdown'), M(9, '图片'), M(9, 'P D F'), M(9, '音视频')], N = ['mdp', 'img', 'pdf', 'vid'], from = [null, { x: 750, y: -640, rx: -24 }, { x: 1170, y: 1600, rx: 24 }, { x: 2400, y: 478, ry: 24 }], t10 = M(10) - 0.3;
  const V = N.map((n, i) => { const D = i ? phone({ from: t9 - 0.2, to: t10 + 1.2, order: i }).pose({ s: 0.92, lift: 190, ...from[i] }).move(w9[i] - 0.45, { x: X[i], y: 478, rx: 0, ry: 0, lift: 90 }, 1.0, 'land') : F.move(t9, { x: X[0], y: 478, s: 0.92 }, 0.9, 'io5'); D.play(i ? 0 : t9 + 0.1, n, { x: i ? 0 : 0.25, map: [[w9[i] - 0.1, 1.2], [w9[i] + 0.35, i === 3 ? 1.6 : 1.7], [t10 + 0.6, i === 3 ? 4.4 : 1.7]] }); sfx('pop', w9[i], { g: 0.45, p: -0.5 + i * 0.33 }); return D; });
  // m10 多选与压缩
  V[1].move(t10, { y: 1650, rx: 18 }, 0.75, 'in'); V[2].move(t10 + 0.05, { y: -660, rx: -18 }, 0.75, 'in'); V[3].move(t10 + 0.2, { x: 1300, s: 1.05, y: 482 }, 0.95, 'io5'); F.move(t10 + 0.1, { x: 620, s: 1.05, y: 482 }, 0.95, 'io5');
  const t11 = M(11) - 0.3; F.play(t10 + 0.1, 'multi', { x: 0.25, map: [[t10 + 0.3, 1.45], [t10 + 1.9, 4.4]] }); tapAt(F, t10 + 0.45, 110, 152);
  const Z = phone({ from: t10 + 1.1, to: t11 + 1.2, order: 5 }).pose({ x: 1300, y: 482, s: 1.05 }).play(0, 'zip', { map: [[M(10, '压缩') - 0.15, 1.2], [M(10, '压缩') + 0.9, 4.0], [t11 + 0.3, 5.2]] }); Z.shadow = false; V[3].to = t10 + 1.18; sfx('blip', M(10, '压缩') + 0.7, { g: 0.5 });

  // m11–m12 文件夹菜单
  const hm = [[t11 + 0.1, 1.1], [t11 + 0.75, 2.2], [M(12) + 0.35, 2.68], [M(12) + 0.95, 3.2]], t13 = M(13) - 0.2;
  Z.shadow = true; Z.move(t11, { x: 2400, ry: 22 }, 0.8, 'io5'); F.play(t11 + 0.05, 'here', { x: 0.25, map: hm }); tapAt(F, t11 + 0.28, 334, 332);
  const Lm = ST.lens([160, 334, 186, 144], { from: t11 + 0.6, to: t13 + 0.6, order: 6 }).pose({ x: 720, y: 500, s: 1.05, o: 0, lift: 60 }).move(t11 + 0.85, { x: 1300, y: 470, s: 3.7, o: 1, lift: 140 }, 0.85, 'land').play(0, 'here', { map: [[t11 + 0.1, 1.1], [t11 + 0.75, 2.2], [t13, 2.5]] }).move(M(12) + 0.55, { x: 2700 }, 0.7, 'in');
  hl(Lm, [168, 386, 170, 40], M(11, '工作区') - 0.2, M(12) - 0.15); hl(Lm, [168, 339, 170, 40], M(12) - 0.05, M(12) + 0.5);

  // m13 fish：输入时灰字先补全；F 这台一路跟到终端页
  const t14 = M(14) - 0.25, rm = [[t13, 0.3], [t13 + 0.7, 1.0], [t13 + 1.5, 1.36], [t14, 1.41]];
  F.play(t13 + 0.05, 'run', { x: 0.3, map: rm });
  ST.lens([0, 132, 352, 60], { from: t13, to: t14 + 1, order: 6 }).pose({ x: 2700, y: 440, s: 2.7, lift: 130 }).move(t13 + 0.15, { x: 1310 }, 0.95, 'land').play(0, 'run', { map: rm }).move(t14, { y: -300 }, 0.7, 'in'); for (let i = 0; i < 5; i++) sfx('key', t13 + 0.75 + i * 0.12, { g: 0.5 });
  // m14–m15 多窗口
  const t16 = M(16) - 0.3, wm = [[t14, 0.7], [t14 + 0.8, 1.25], [M(15) - 0.75, 2.2], [M(15) - 0.2, 3.2], [M(15) + 0.7, 4.45], [M(15) + 1.6, 5.35], [t16, 5.8]];
  F.play(t14 + 0.05, 'wins', { x: 0.2, map: wm });
  ST.lens([0, 74, 360, 322], { from: t14, to: t16 + 1, order: 6 }).pose({ x: 1310, y: 1640, s: 2.05, lift: 130 }).move(t14 + 0.4, { y: 470 }, 1.0, 'land').play(0, 'wins', { map: wm }).move(t16, { x: 2700 }, 0.75, 'in'); tapAt(F, t14 + 0.72, 26, 48); tapAt(F, M(15) + 0.62, 26, 48);

  // m16 同一个主目录：三台并排，路径连到一处
  const t17 = M(17) - 0.25, S0 = { s: 0.88, y: 566, z: 0, o: 1, ry: 0, dim: 1 };
  R.move(t16 - 0.05, { x: 1500, y: 1640, s: 0.88, ry: 0 }, 0, 'lin').play(t16 - 0.05, 'run', { hold: true, at: 0.2 }).move(t16 + 0.2, { ...S0, x: 1500 }, 1.0, 'land');
  H.move(t16 - 0.05, { x: 960, y: 1640, s: 0.88, z: 0, o: 1, dim: 1 }, 0, 'lin').play(t16 - 0.05, 'modes', { hold: true, at: 0.2 }).move(t16 + 0.1, { ...S0, x: 960 }, 1.0, 'land'); F.move(t16, { ...S0, x: 420 }, 0.95, 'io5').play(t16 + 0.05, 'mdp', { x: 0.3, hold: true, at: 0.1 });
  const pt = t16 + 0.75, px0 = say(root, '~/work/tide-clock', 960, 34, { size: 40, weight: 600, font: '"Mono"', color: 'var(--ac)', align: 'center', in: pt, out: t17, w: 700, name: '共用路径' });
  for (const [D, r, c, i] of [[F, [190, 80, 64, 32], 222, 0], [H, [22, 386, 112, 32], 78, 1], [R, [0, 134, 134, 24], 67, 2]]) { hl(D, r, pt + 0.1 + i * 0.12, t17, { sfx: i === 0 }); leader(root, (t) => ST.project(D, t, c, r[1]), 960, 104, pt + 0.2 + i * 0.12, t17, { elbow: 960 }); }

  // m17 开发页写好代码，切到终端就能跑
  const t18 = M(18) - 0.3; F.move(t17, { x: -420, ry: -20 }, 0.85, 'io5'); H.move(t17, { x: 560, y: 482, s: 1.05 }, 0.95, 'io5').play(t17 + 0.05, 'task', { x: 0.3, map: [[t17, 7], [t17 + 1.6, 19.3]] }); R.move(t17, { x: 1360, y: 482, s: 1.05 }, 0.95, 'io5');
  const tk = M(17, '终端') - 0.1; R.play(tk - 0.3, 'run', { map: [[tk - 0.2, 0.95], [tk + 0.55, 1.41]] }).play(tk + 0.6, 'wins', { x: 0.12, hold: true, at: 0.1 }); sfx('key', tk, { g: 0.5 }); sfx('key', tk + 0.2, { g: 0.5 }); sfx('blip', tk + 0.6, { g: 0.5 }); hl(R, [0, 162, 200, 72], tk + 0.75, t18, { sfx: false });
  // m18–m19 重试：页面重来，终端那边照常
  const rt = M(18, '重试') + 0.25; H.play(t18, 'retry', { x: 0.2, map: [[t18 + 0.1, 0.35], [t18 + 0.5, 0.8], [rt, 6.35], [rt + 1.4, 7.5], [rt + 2, 8.2]] }); tapAt(H, rt, 180, 513); sfx('error', t18 + 0.35, { g: 0.35 }); sfx('chime', rt + 1.1, { g: 0.4 });
  hl(R, [0, 252, 356, 72], M(19) - 0.1, s.end - 0.3);
});
