// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字；check.js --final 核对画面上的名单与它一致。
// 名单只上画面，不配旁白。版式按本片的视觉系统：白底、菱形标记、蓝色标题；停留时只朝一个方向极慢横移。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const { world, cam } = stage(root);
  const head = h('div', 'abs h2', world); px(head, 120, 160);
  mark(head, 44); h('span', '', head, tr('Lua源码全解析', 'Lua Source Code, Fully Explained'));
  const col = h('div', 'abs credits', world); px(col, 120, 280);
  const row = (k, v) => h('div', 'credit-row', col, '<span class="t-note">' + esc(k) + '</span><br><span class="t-body">' + esc(v) + '</span>');
  const rows = [row(tr('策划', 'Planning'), C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row(tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row(tr('开源视频', 'Open-source video'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));
  fadeIn(head, s.start + 0.1, { d: 0.5 });
  rows.forEach((r, i) => slide(r, s.start + 0.3 + i * 0.14, { y: 30 }));
  const hold = s.end - s.start - 0.3, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 540, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
