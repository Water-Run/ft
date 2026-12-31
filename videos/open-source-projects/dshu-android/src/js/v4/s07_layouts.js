// 场景 07：三套布局各自的细节。
scene('layouts', ({ root, s }) => {
  makeCamera(root);
  const D = window.HERO, K = (i, w) => T('l' + i, w), end = s.end + 0.6; D.to = K(9) + 1;
  // l1–l2 二级页面全屏，左上角返回
  const t2 = K(2) - 0.2, t3 = K(3) - 0.25, sm = [[s.start, 0.2], [t2 + 0.1, 0.85], [t2 + 0.5, 1.6], [t2 + 0.85, 2.9], [t2 + 1.25, 3.36]]; tag(s.start, 'rec');
  D.play(s.start + 0.1, 'sett2', { x: 0.4, map: sm }); D.move(K(1) + 0.35, { x: 560 }, 1.0, 'io5');
  const La = ST.lens([0, 30, 360, 200], { from: s.start, to: t3 + 1, order: 6 }).pose({ x: 2750, y: 450, s: 2.55, lift: 140 }).move(t2 + 0.3, { x: 1300 }, 1.0, 'land').play(0, 'sett2', { map: sm }).move(t3, { y: -340 }, 0.7, 'in'); hl(La, [8, 36, 28, 30], K(2, '统一') - 0.1, t3 - 0.05, { r: 30 }); sfx('blip', t2 + 0.2, { g: 0.4 }); sfx('whoosh', K(1) + 0.4, { g: 0.4 });
  // l3 指示条
  const t4 = K(4) - 0.35, im = [[t3, 4.9], [t3 + 0.75, 5.1], [t4 - 0.1, 6.9]]; D.play(t3 + 0.05, 'tabs', { x: 0.25, map: im }); swipeAt(D, t3 + 0.7, 300, 560, 70);
  ST.lens([0, 28, 360, 44], { from: t3, to: t4 + 0.9, order: 6 }).pose({ x: 1300, y: 1500, s: 2.75, lift: 130 }).move(t3 + 0.15, { y: 440 }, 0.95, 'land').play(0, 'tabs', { map: im }).move(t4, { x: 2800 }, 0.7, 'in');
  // l4 挖孔：贴近看顶部，内容从两侧让开
  const t5 = K(5) - 0.4; scrim(t4 + 0.1, t5 + 0.5); D.move(t4, { x: 960, y: 1330, s: 2.75, rx: -13 }, 1.15, 'io5'); D.move(t5, { x: 440, y: 482, s: 1.0, rx: 0 }, 1.05, 'io5');
  hl(D, [165, -1.5, 30, 30], K(4) + 0.55, t5, { r: 90 }); hl(D, [12, 2, 48, 22], K(4, '自动') - 0.1, t5, { r: 20, sfx: false }); hl(D, [298, 2, 52, 22], K(4, '自动') - 0.1, t5, { r: 20 }); sfx('whoosh', t4, { g: 0.5 }); sfx('whoosh', t5, { g: 0.4 });
  // l5–l6 竖屏：抽屉、底部菜单、两级设置
  const t6 = K(6) - 0.35, t7 = K(7) - 0.4, wm = K(6, '模型'), wb = K(6, '余额'), wset = K(6, '设置');
  D.play(t5 + 0.1, 'drawer', { x: 0.3, map: [[t5 + 0.75, 1.35], [t5 + 1.35, 2.0], [t7, 2.6]] }); tapAt(D, t5 + 0.8, 26, 48);
  const G = phone({ from: t5, to: t7 + 1, order: 2 }).pose({ x: 960, y: 1600, s: 1.0, rx: 24, lift: 200 }).move(t6 - 0.1, { y: 482, rx: 0, lift: 90 }, 1.05, 'land').play(0, 'model', { map: [[wm - 0.1, 0.8], [wm + 0.5, 1.4], [wb - 0.1, 1.6]] }).play(wb - 0.05, 'bal', { x: 0.2, map: [[wb, 0.9], [wb + 0.7, 1.83]] });
  const E = phone({ from: t5, to: t7 + 1, order: 1 }).pose({ x: 1480, y: -640, s: 1.0, rx: -24, lift: 200 }).move(wset - 0.75, { y: 482, rx: 0, lift: 90 }, 1.05, 'land').play(0, 'sett2', { map: [[wset - 0.2, 1.3], [wset + 0.55, 2.95], [wset + 0.9, 3.36]] }); sfx('pop', wm, { g: 0.45 }); sfx('pop', wb, { g: 0.4 }); sfx('pop', wset, { g: 0.45, p: 0.4 });
  // l7–l8 横屏：手机转过来放大，顶栏变窄、侧栏只剩图标
  const t8 = K(8) - 0.2, t9 = K(9) - 0.4; G.move(t7, { y: 1650, rx: 20 }, 0.75, 'in'); E.move(t7 + 0.05, { x: 2350, ry: 24 }, 0.8, 'io5');
  D.move(t7 + 0.05, { x: 960, y: 452, s: 1.86, rz: 90 }, 1.2, 'io5').play(t7 + 0.45, 'lconv', { x: 0.35, turn: 1, map: [[t7, 0.3], [t9 - 0.6, 4.1]] }); sfx('whoosh', t7, { g: 0.55 });
  hl(D, land([40, 22, 756, 34]), K(7, '顶栏') - 0.1, t8 + 0.05, { r: 10 }); hl(D, land([2, 60, 42, 296]), K(8, '侧栏') + 0.1, K(8, '把高度') + 0.1, { r: 10 }); D.play(K(8, '终端') - 0.35, 'lterm', { x: 0.35, turn: 1, map: [[K(8, '终端') - 0.3, 0.6], [K(8, '终端') + 0.8, 2.2]] });
  // l9–l11 平板：右栏依次是文件、终端、旁问
  const P = tablet({ from: t9 - 0.1, to: end, order: 5 }).pose({ x: 960, y: 1700, s: 0.99, rx: 26, lift: 220 }).move(t9 + 0.5, { y: 470, rx: 0, lift: 90 }, 1.25, 'land'); D.move(t9, { y: -620, rx: -12 }, 0.7, 'in'); sfx('whoosh', t9, { g: 0.55 });
  const t10 = K(10), wf = K(10, '展开'), wt = K(10, '终端'), wq = K(10, '旁问');
  const tc = t9 + 2.45; P.play(0, tab('n_t_home')).play(tc, 'tsideA', { x: 0.45, map: [[tc, 0.3], [wf - 0.45, 0.35], [wf + 0.05, 1.3], [wf + 0.15, 1.65], [wt - 0.2, 3.1]] }).play(wt - 0.1, 'tsideB', { x: 0.25, map: [[wt - 0.1, 2.3], [wt + 0.35, 4.5]] }).play(wq - 0.15, 'tsideB', { x: 0.25, hold: true, at: 6.66 }).play(K(11) + 0.5, tab('padd'), { x: 0.6 }); tapAt(P, tc - 0.12, 0.09, 0.53);
  hl(P, [2, 46, 260, 722], t10 + 0.05, wf - 0.3, { r: 16, fill: 'rgba(37,99,235,.10)' }); hl(P, [706, 46, 572, 722], wf + 0.35, wf + 1.2, { r: 16, fill: 'transparent' }); sfx('blip', wt, { g: 0.4, p: 0.4 }); sfx('blip', wq, { g: 0.4, p: 0.4 });
});
