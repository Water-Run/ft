// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字。
// 底是一块深色的三维世界（颜色随视觉方向），一件本集的实物缓缓转动；名单不配旁白。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const K = W3.look();
  const w = W3.stage('credits', root, { bg: K.creditsBg, shadow: 0, table: false });
  const g = W3.group(w); g.position.set(3.5, 0.3, 0); g.rotation.x = 0.5;
  W3.mesh(w, W3.rbox(2.6, 0.12, 2.6, 0.05, 3), W3.mat.metal('#c9ccd2'), { parent: g });
  W3.spin(g, 'y', s.start, s.end, 0.6);
  W3.cam(w, s.start, { pos: [0, 2.6, 10], look: [0, 0.6, 0] }, []);

  const col = h('div', 'abs credits', root); px(col, 120, 170);
  const row = (k, v) => h('div', 'credit-row', col, '<span class="t-note">' + esc(k) + '</span><br><span class="t-body">' + esc(v) + '</span>');
  const rows = [row('策划', C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row('许可', (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row('开源视频', String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));
  rows.forEach((r, i) => slide(r, s.start + 0.95 + i * 0.12, { y: 30 }));
});
