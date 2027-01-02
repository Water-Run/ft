// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字；check.js --final 核对画面上的名单与它一致。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);
  const col = h('div', 'abs credits', world); px(col, 64, 260);
  const row = (k, v) => { const r = h('div', 'credit-row', col, `<span class="t-note">${esc(k)}</span><br><span class="t-body">${esc(v)}</span>`); r.style.background = 'var(--deep)'; r.style.padding = '14px 18px'; return r; };
  const rows = [row(tr('策划', 'Planning'), C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row(tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row(tr('开源视频', 'Open-source video'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));
  // 名单一行一行出现，停留时画面一直在动
  rows.forEach((r, i) => { fromTo(r, s.start + 0.3 + i * 1.0, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }); sfx('tick', s.start + 0.35 + i * 1.0, { g: 0.22 }); });
  sweep(world, 1440, s.start + 0.3, s.end - 0.2);
  // 标志一直在动：名单停留时画面不静止
  const badge = h('div', 'abs', world); px(badge, 64, 1180, 220, 220);
  badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
  const mark = MARK.element(badge, 14, 14, 192, 0xffffff);
  const started = s.start + 0.3;
  F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });
  fromTo(badge, s.start + 0.3, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
  // 名单出完后，标志再跳两下：片尾不留死屏
  fromTo(badge, s.start + 8.6, { scale: 1 }, { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
  fromTo(badge, s.start + 9.3, { scale: 1 }, { scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
  sfx('pop', s.start + 8.6, { g: 0.25 });
  sfx('pop', s.start + 9.3, { g: 0.25 });
  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
