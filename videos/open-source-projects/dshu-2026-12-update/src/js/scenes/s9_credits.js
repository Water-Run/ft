// 片尾名单：严格读取 project.json 的 credits，不配旁白。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'def');

  const col = h('div', 'abs credits', world);
  px(col, 180, 310);
  const row = (k, v) => h('div', 'credit-row', col, `<span class="t-note">${esc(k)}</span><br><span class="t-body">${esc(v)}</span>`);

  const same = (C.people || []).filter((p) => p.name === C.planner);
  const others = (C.people || []).filter((p) => p.name !== C.planner);
  const rows = [row([tr('策划', 'Planning'), ...same.flatMap((p) => (p.roles || []).map(label))].join(' · '), C.planner || '')];
  for (const p of others) rows.push(row((p.roles || []).map(label).join(' · '), p.name));
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row(tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row(tr('开源视频', 'Open-source video'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));

  rows.forEach((r, i) => slide(r, s.start + 0.18 + i * 0.11, { y: 28 }));
  const hold = Math.max(0.5, s.end - s.start - 0.2);
  const dx = Math.min(44, 1.8 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 540, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
