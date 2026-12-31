// 场景 06：三套 UI。竖屏、横屏、平板从三个方向进场；转一下手机，界面跟着换；桌面缩进手机与原生页面对照。
scene('ui', ({ root, s }) => {
  makeCamera(root);
  const a = s.start + s.lead - 0.75, end = s.end + 0.6, U = (i, w) => T('u' + i, w);
  const A = (window.HERO = phone({ from: a - 0.3, to: end, order: 4 })).pose({ x: 430, y: 1620, s: 1.02, rx: 24, lift: 200 }).play(0, upr('p_dev'));
  const B = phone({ from: a - 0.3, to: U(6), order: 3 }).pose({ x: 2500, y: 770, s: 0.78, rz: 90, ry: -26, lift: 200 }).play(0, lnd('l_dev2'));
  const C = tablet({ from: a - 0.3, to: U(6), order: 2 }).pose({ x: 1220, y: -520, s: 0.67, rx: -26, lift: 220 }).play(0, tab('pad3'));
  // u1：上、下、右三个方向落位
  A.move(a + 0.1, { y: 482, rx: 0, lift: 90 }, 1.25, 'land'); C.move(a + 0.35, { y: 328, rx: 0, lift: 90 }, 1.3, 'land'); B.move(a + 0.6, { x: 1220, ry: 0, lift: 90 }, 1.25, 'land'); for (let i = 0; i < 3; i++) sfx('whoosh', a + 0.1 + i * 0.25, { g: 0.35, p: [-0.4, 0, 0.5][i] });

  // u2：手机转过来，界面在转动的半程换成横屏那套；再转回去
  const t2 = U(2) - 0.35, tr = U(2, '跟着') - 0.45, t3 = U(3) - 0.35;
  B.move(t2, { x: 2600 }, 0.9, 'io5'); C.move(t2 + 0.05, { y: -560 }, 0.9, 'io5'); A.move(t2, { x: 960, s: 1.04 }, 1.0, 'io5');
  A.move(tr, { rz: 90, s: 1.36, y: 470 }, 1.05, 'io5').play(tr + 0.34, lnd('l_dev2'), { x: 0.36 }); A.move(t3, { rz: 0, s: 1.0, x: 400, y: 440 }, 1.05, 'io5').play(t3 + 0.34, upr('p_dev'), { x: 0.36 }); sfx('whoosh', tr, { g: 0.5 }); sfx('blip', tr + 0.5, { g: 0.5 }); sfx('whoosh', t3, { g: 0.4 });
  const dim = (x, t, i, o) => mono(root, x, 960, 846, { align: 'center', size: 34, w: 600, in: t, out: o }); dim('800 × 360 dp', tr + 0.7, 0, t3 - 0.1);

  // u3–u4：各自的门槛
  const t4 = U(4) - 0.3, t5 = U(5) - 0.5, t5b = t5 + 0.6; const cap = (h1, x, y, t, o) => mono(root, h1, x, y, { align: 'center', size: 30, w: 760, in: t, out: o });
  B.move(U(3, '手机横屏') - 0.6, { x: 1280, y: 440, s: 1.2, ry: 0 }, 1.0, 'land', { x: 2700, y: 440, s: 1.2, ry: -26 });
  cap('窄窗口', 400, 878, t3 + 0.95, t4); cap('横屏，高度小于 480 dp', 1280, 720, U(3, '手机横屏') + 0.1, t4);
  A.move(t4 - 0.05, { x: -440, ry: 16 }, 0.75, 'io5'); B.move(t4 + 0.05, { y: 1500 }, 0.8, 'io5');
  const K = tablet({ from: t4 - 0.1, to: t5 + 1.4, order: 5, shadow: false }).pose({ x: 2700, y: 372, s: 0.74, rx: 8, ry: -34 }).move(t4 + 0.32, { x: 960, ry: 0 }, 1.3, 'land').play(0, tab('n_t_home')); ST.keyboard(K, { shade: 0.8 }).type(U(4, '尤其') + 0.35, 'hello dshu', 0.14);
  say(root, '宽度不小于 840 dp', 410, 400, { size: 30, weight: 500, font: '"Mono", "Sans SC"', color: 'var(--dim)', w: 330, wrap: true, align: 'right', lh: 1.4, in: t4 + 1.1, out: t5 }); sfx('whoosh', t4 + 0.05, { g: 0.55 }); for (let i = 0; i < 8; i++) sfx('key', U(4, '尤其') + 0.35 + i * 0.14, { g: 0.4 });

  // u5：把平板那张画面缩进手机，字小得没法看；旁边是给手机单做的页面
  const t6 = U(6) - 0.3, sw = Math.max(U(5, '缩小') - 0.35, t5b + 0.72); K.move(t5, { y: 1660, rx: 30 }, 0.65, 'in'); tag(a, 'rec'); tag(t4 + 0.3, 'kbd'); tag(t5b + 0.5, 'sim'); tag(t6 + 0.4, 'rec');
  A.move(t5b - 0.05, { x: -420, y: 482, s: 1.05, ry: 24, rx: 0 }, 0, 'lin').play(t5b - 0.05, (g) => { g.fillStyle = '#eef1f6'; g.fillRect(0, 0, 1080, 2400); }).move(t5b, { x: 560, ry: 0 }, 0.85, 'land');
  const Q = ST.lens([0, 0, 1280, 800], { full: [1280, 800], r: 14, from: t5b, to: t6 + 0.2, order: 8 }).pose({ x: 1240, y: -420, s: 0.62, lift: 160 }).play(0, tab('pad3')).move(t5b, { y: 400 }, 0.7, 'land').move(sw, { x: 560, y: 482, s: 0.281, z: 26, lift: 10 }, 0.85, 'io5'); sfx('whoosh', sw, { g: 0.4 });
  const N = phone({ from: sw, to: end, order: 6 }).pose({ x: 2400, y: 482, s: 1.05, ry: -24, lift: 190 }).move(sw + 0.5, { x: 1360, ry: 0, lift: 90 }, 1.05, 'land').play(0, 'goal', { hold: true, at: 0.3 });

  // u6：随问、旁问、目标
  A.move(t6, { x: -460, ry: 22 }, 0.8, 'io5'); Q.move(t6, { x: -460, ry: 22 }, 0.8, 'io5'); Q.to = t6 + 0.9; Q.shadow = true; N.move(t6 + 0.05, { x: 560 }, 1.0, 'io5');
  const t7 = U(7) - 0.25, t8 = U(8) - 0.25;
  const Lb = ST.lens([62, 652, 236, 58], { from: t6, to: t7 + 0.9, order: 9 }).pose({ x: 560, y: 760, s: 1.05, o: 0, lift: 60 }).move(t6 + 0.75, { x: 1290, y: 440, s: 4, o: 1, lift: 150 }, 0.95, 'land').play(0, 'goal', { hold: true, at: 0.3 }).move(t7 + 0.1, { x: 2800 }, 0.75, 'in'); sfx('pop', t6 + 0.8, { g: 0.5 });
  [['随问', 75], ['旁问', 145], ['目标', 215]].forEach(([w, x]) => hl(Lb, [x, 659, 63, 46], U(6, w) - 0.05, U(6, w) + 0.42, { r: 52 }));

  // u7–u8：点一下弹出底部面板；答完，主草稿还在原处
  const bm = [[t7, 0.2], [t7 + 0.55, 0.7], [t7 + 1.0, 1.2], [t8 - 0.35, 3.55], [t8 + 0.15, 4.3], [s.end, 5.6]]; N.play(t7, 'btw', { x: 0.25, map: bm }); tapAt(N, t7 + 0.5, 110, 405);
  ST.lens([0, 284, 360, 214], { fade: [0, 0, 0, 0], from: t7, to: end, order: 9 }).pose({ x: 1290, y: 1650, s: 2.5, lift: 140 }).move(t7 + 0.6, { y: 460 }, 1.0, 'land').play(0, 'btw', { map: bm, pan: (t) => [0, lerp(284, 441, ease.io3(clamp((t - t8 + 0.1) / 0.7))), 360, 214] });
  hl(N, [14, 562, 332, 90], U(8, '主草稿') - 0.35, s.end - 0.5, { r: 18 }); for (let i = 0; i < 9; i++) sfx('key', t7 + 1.0 + i * 0.13, { g: 0.4 });
  N.move(s.end - 0.35, { x: 960 }, 0.95, 'io5'); window.HERO = N; ST.look(s.end - 0.2, 'light', 0.6);
  ST.devices[ST.devices.length - 1].move(s.end - 0.4, { x: 2800 }, 0.75, 'in');
});
