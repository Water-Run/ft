// 场景 03：受限项逐条报名；随后终端与智能体两台手机站进同一个 Fedora 45 框里。
scene('limits', ({ root, s }) => {
  makeCamera(root);
  const D = window.HERO; D.to = s.end + 0.9;
  const t1 = T('r1') - 0.05, t3 = T('r3') - 0.15, t5 = T('r5') - 0.3, t7 = T('r7') - 0.2, t8 = T('r8') - 0.35;
  D.play(s.start + 0.1, upr('pd_dev'), { x: 0.4 });

  // 受限的四样：名字先到，说明跟上
  const item = (x, y, name, sub, t, out, gloss) => { rule(root, x, y - 22, 500, t - 0.1, out); say(root, name, x, y, { size: 52, weight: 700, in: t, out, w: 520, name }); if (sub) say(root, sub, x, y + 74, { size: 28, weight: 500, color: 'var(--dim)', in: t + 0.12, out, w: 520, lh: 1.42, wrap: true, gloss }); sfx('tick', t, { g: 0.35, p: 0.3 }); };
  const X1 = 800, X2 = 1360, o1 = t3 - 0.05;
  item(X1, 250, '桌面操控', '看屏幕、动鼠标键盘的那套工具', T('r1', '桌面操控'), o1);
  item(X2, 250, 'Landlock', 'Linux 内核的进程沙箱，限定进程能碰哪些文件', T('r1', 'Landlock') - 0.1, o1 + 0.05, 'Landlock');
  item(X1, 530, 'Frida', '动态插桩，在运行中的进程里挂钩子', T('r2') - 0.05, o1 + 0.1);
  item(X2, 530, 'Kuna', '桌面版随包的反编译器', T('r2', 'Kuna') - 0.05, o1 + 0.15);
  // 环境本身
  const o2 = t5 - 0.05;
  item(X1, 250, 'root', '模拟身份，不是手机真正的 root', T('r4') - 0.35, o2);
  item(X2, 250, 'Docker', '要用到的内核能力，普通应用拿不到', T('r4', 'Docker') - 0.3, o2 + 0.05);
  item(X1, 530, 'systemd', '没有完整的系统服务管理', T('r4', 'Docker') + 0.1, o2 + 0.1);
  item(X2, 530, '内核模块', '不能加载', T('r4', 'Docker') + 0.4, o2 + 0.15);
  D.play(T('r3') - 0.1, upr('n_pd_ff'), { x: 0.4 });

  // 同一套系统：框先画出来，两台手机站进去
  const X = 250, Y = 30, W = 1420, H = 900, g = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0' }, root), p = svg('path', { d: `M${X + 330},${Y + 26}H${X + W - 40}a40,40 0 0 1 40,40V${Y + H - 40}a40,40 0 0 1 -40,40H${X + 40}a40,40 0 0 1 -40,-40V${Y + 66}a40,40 0 0 1 40,-40H${X + 60}`, fill: 'none', 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
  p.style.stroke = 'var(--ac)'; g.dataset.overlapOk = '1'; gate(g, t5 + 0.1); draw(p, t5 + 0.1, 1.5); to(g, s.end - 0.35, { autoAlpha: 0, duration: 0.3 });
  say(root, 'Fedora 45', X + 78, Y + 2, { size: 40, weight: 700, color: 'var(--ac)', in: t5 + 0.3, out: s.end - 0.4, w: 260, name: 'Fedora 45' });
  D.move(t5, { x: 505, y: 500, s: 0.96 }, 1.0, 'io5').play(t5 + 0.1, 'dnf', { x: 0.3, map: [[t5, 0], [t7 - 0.5, 0.3], [t7 + 0.5, 1.9], [t7 + 1.6, 5.6], [t7 + 1.7, 12]] });
  const A = phone({ from: t5 - 0.1, to: s.end + 0.9, order: 2 }).pose({ x: 2300, y: 500, s: 0.96, ry: -26, lift: 200 }).move(t5 + 0.15, { x: 1415, ry: 0, lift: 90 }, 1.15, 'land').play(0, 'fig', { map: [[t5 + 0.6, 0.1], [t7 - 1.05, 3.2], [t7 + 1.4, 5.5], [t8, 12.6], [t8 + 0.8, 14.3], [t8 + 1.3, 16.6]] });
  sfx('whoosh', t5, { g: 0.5 });
  // 两块放大片：左边装好，右边直接拿来用
  ST.lens([0, 402, 356, 136], { edge: 0.7, from: t7 - 0.2, to: t8 + 0.9, order: 6 }).pose({ x: 505, y: 560, s: 0.96, o: 0, lift: 60 }).move(t7 + 0.75, { x: 960, y: 420, s: 1.5, o: 1, lift: 140 }, 0.85, 'land').move(t8 + 0.05, { x: 960, y: 1500 }, 0.7, 'in').play(0, 'dnf', { map: [[t7 + 0.5, 1.9], [t7 + 1.6, 5.6], [t7 + 1.7, 12]] });
  ST.lens([18, 334, 316, 150], { edge: 0.7, from: t8, to: s.end + 0.9, order: 7 }).pose({ x: 1415, y: 520, s: 0.96, o: 0, lift: 60 }).move(t8 + 0.75, { x: 960, y: 470, s: 1.7, o: 1, lift: 150 }, 0.9, 'land').play(0, 'fig', { map: [[t8, 12.6], [t8 + 0.8, 14.3], [t8 + 1.3, 16.6]] }).move(s.end - 0.4, { y: -520 }, 0.75, 'in');
  sfx('key', t7 + 0.1, { g: 0.6, p: -0.4 }); sfx('blip', t7 + 1.6, { g: 0.6, p: -0.3 }); sfx('pop', t8 + 0.8, { g: 0.6, p: 0.3 });
  A.move(s.end - 0.35, { x: 2350, ry: 24 }, 0.9, 'io5'); D.move(s.end - 0.35, { x: 470, y: 482, s: 1.05 }, 1.0, 'io5'); ST.look(s.end - 0.25, 'light', 0.6); sfx('whoosh', s.end - 0.35, { g: 0.5 });
});
