// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字。名单不配旁白。
scene('credits', ({ root: stage, s }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const C = (window.PROJECT && window.PROJECT.credits) || {}, label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const list = [['策划', C.planner || '']];
  for (const m of [...(C.models || []), ...(C.services || [])]) list.push([(m.roles || []).map(label).join('、'), m.name]);
  list.push(['许可', (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'], ['开源视频', String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')]);
  const col = put(root, 'credits', 120, 130); css(col, { width: '1680px' });
  list.forEach(([k, v], i) => { const r = h('div', 'credit-row', col, `<div class="t-note">${esc(k)}</div><div class="d-3">${esc(v)}</div>`); popIn(r, s.start + 0.15 + i * 0.75, { y: 24, s: 1, d: 0.4 }); if (i === list.length - 1) classAt(r, 'open', s.start + 5.2, s.end + 1); });
  // 片尾卡上的标志接着绕
  const lg = put(root, '', 1470, 560), m = logoMark(lg, 300); popIn(lg, s.start + 0.2, { s: 0.8 });
  F((t) => m.pose({ a: (t - s.start) * 22, look: -0.78 + 0.4 * Math.sin(t * 0.7), lid: blinkAt(t, s.start + 3.2), wink: 0 }));
});
