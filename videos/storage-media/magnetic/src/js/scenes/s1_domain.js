// 第 01 章——占位：场景铺开时整个文件换成本章的内容。
scene('domain', ({ root, s, c0 }) => {
  const w = W3.stage('domain', root);
  const p = W3.props.domains(w, {});
  p.group.scale.setScalar(4);
  W3.spin(p.group, 'y', s.start, s.end, 0.6);
  W3.cam(w, s.start, { pos: [0, 6, 11], look: [0, 0.4, 0] }, []);
  const t = h('div', 'abs d-2', root, s.chap ? s.chap[1] : s.id); px(t, 120, 160);
  show(t, c0 + 0.1);
});
