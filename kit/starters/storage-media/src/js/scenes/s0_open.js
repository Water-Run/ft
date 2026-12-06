// 开场：片名 + 一件实物。TODO: 起点示例，整个文件换成本集自己的实物与片名。
// 三维对象的属性用 W3 的动作函数登记到时间线上；标签是 DOM，用 W3.label 钉在对象上。
scene('open', ({ root, s, c0 }) => {
  const w = W3.stage('open', root);
  const g = W3.group(w); g.position.set(2.1, 0, 0);
  W3.mesh(w, W3.rbox(3.4, 0.5, 2.4, 0.14, 3), W3.mat.plastic('#2a2c30'), { parent: g, pos: [0, 0.25, 0] });
  W3.mesh(w, W3.rbox(2.2, 0.08, 1.4, 0.03, 2), W3.mat.metal('#c9ccd2'), { parent: g, pos: [0, 0.54, 0] });
  W3.mesh(w, new W3.THREE.CylinderGeometry(0.32, 0.36, 0.3, 64), W3.mat.gold(), { parent: g, pos: [0.6, 0.73, 0] });
  W3.drop(g, s.start + 0.05, { h: 1.6, d: 0.8 }); sfx('thud', s.start + 0.5, { g: 0.7 });
  W3.cam(w, s.start, { pos: [0.4, 3.2, 10], look: [0.6, 0.5, 0] }, []);

  const kicker = h('div', 'abs t-note', root, '存储介质 · 第 1 集'); px(kicker, 120, 250);
  const title = h('div', 'abs d-1', root, '片名'); px(title, 112, 300);
  const sub = h('div', 'abs t-body', root, '一句话说清这一集讲什么'); px(sub, 120, 500);
  show(kicker, s.start + 0.3, { y: 12 });
  slam(title, T('o1'), { from: 1.15 }); sfx('thud', T('o1') + 0.1, { g: 0.6 });
  show(sub, T('o2'), { y: 16 });
});
