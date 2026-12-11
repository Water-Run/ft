// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何模型名；check.js --final 核对画面上的名单与它一致。
// 名单只上画面，不配旁白。版式按本片的视觉系统：白底、菱形标记、蓝色标题、轨道母题、标志版权致谢；停留时只朝一个方向极慢横移。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const { world, cam } = stage(root);

  // 背景右侧淡雅 Lua 轨道几何装饰（纯静态矢量，平涂）
  const bgSvg = svg('svg', { class: 'abs', width: 1920, height: 1080, viewBox: '0 0 1920 1080', style: 'left:0;top:0;pointer-events:none' }, world);
  svg('circle', { cx: 1620, cy: 520, r: 340, fill: 'none', stroke: '#EAEBF4', 'stroke-width': 2.5, 'stroke-dasharray': '12 10' }, bgSvg);
  svg('circle', { cx: 1620, cy: 520, r: 210, fill: 'none', stroke: '#F0F1F8', 'stroke-width': 2 }, bgSvg);
  const orbDot = svg('circle', { cx: 1620 + 340, cy: 520, r: 14, fill: '#D0D0FF', stroke: '#000080', 'stroke-width': 2 }, bgSvg);

  // 停留时镜头朝一个方向漂移 dx（22px）：世界坐标 x 的元素，屏幕上是 x+11 → x-11。起点定在 132，漂移终点落在 121，不越左安全区。
  const head = h('div', 'abs h2', world); px(head, 132, 146);
  mark(head, 44); h('span', '', head, tr('Lua源码全解析', 'Lua Source Code, Fully Explained'));
  const sub = txt(world, 132, 214, 'Lua 5.5.1 · 34 个 C 文件 · 27 个头文件 · 32202 行', 't-note');
  const col = h('div', 'abs credits', world); px(col, 132, 286);
  const row = (k, v) => h('div', 'credit-row', col, '<span class="t-note">' + esc(k) + '</span><br><span class="t-body">' + esc(v) + '</span>');
  const rows = [row(tr('策划', 'Planning'), C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  rows.push(row(tr('Lua 标志设计（保留权利）', 'Lua Logo Design (Lua.org)'), 'Alexandre Nakonechnyj'));
  rows.push(row(tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'));
  rows.push(row(tr('开源视频', 'Open-source video'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')));
  fadeIn(head, s.start + 0.1, { d: 0.5 });
  fadeIn(sub, s.start + 0.2, { d: 0.45 });
  rows.forEach((r, i) => slide(r, s.start + 0.3 + i * 0.12, { y: 26 }));

  const hold = s.end - s.start - 0.3, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 540, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
  F((t) => {
    if (t < s.start || t > s.end) return;
    const p = clamp((t - s.start) / Math.max(1, s.end - s.start));
    const a = -1.1 + p * 0.9;
    orbDot.setAttribute('cx', (1620 + 340 * Math.cos(a)).toFixed(1));
    orbDot.setAttribute('cy', (520 + 340 * Math.sin(a)).toFixed(1));
  });
});
