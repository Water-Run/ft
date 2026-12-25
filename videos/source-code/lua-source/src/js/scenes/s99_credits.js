// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何模型名；check.js --final 核对画面上的名单与它一致。
// 名单只上画面。左栏列制作分工，右栏列策划、服务、标志设计与开源信息。
scene('credits', ({ root, s }) => {
  const project = window.PROJECT || {};
  const C = project.credits || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  // 开场的 Lua 标志回到标题旁。右边的卫星不经过正文，虚线轨道随卫星动态留白。
  const CX = 1790, CY = 700;   // 整圈在右栏文字之外，右边由画框裁掉
  const bgSvg = svg('svg', { class: 'abs', width: 1920, height: 1080, viewBox: '0 0 1920 1080', style: 'left:0;top:0;pointer-events:none;overflow:visible' }, world);
  const bgDefs = svg('defs', {}, bgSvg);
  const bgMask = svg('mask', { id: 'credits-orb-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, bgDefs);
  svg('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#FFFFFF' }, bgMask);
  const orbClear = svg('circle', { cx: CX + 240, cy: CY, r: 26, fill: '#000000' }, bgMask);
  svg('circle', { cx: CX, cy: CY, r: 240, fill: 'none', stroke: '#EAEBF4', 'stroke-width': 2.5, 'stroke-dasharray': '12 10', mask: 'url(#credits-orb-mask)' }, bgSvg);
  svg('circle', { cx: CX, cy: CY, r: 150, fill: 'none', stroke: '#F0F1F8', 'stroke-width': 2 }, bgSvg);
  const orbDot = svg('circle', { cx: CX + 240, cy: CY, r: 14, fill: '#D0D0FF', stroke: '#000080', 'stroke-width': 2 }, bgSvg);

  const head = h('div', 'abs', world); px(head, 138, 108);
  const logo = h('img', 'abs', head); logo.src = 'img/lua-logo.svg'; px(logo, 0, 0, 136, 136);
  txt(head, 168, 2, esc(label(project.titles) || 'Lua源码全解析'), 'h2');
  const { c, h: headers, lines } = DATA.totals;
  txt(head, 170, 84, `Lua 5.5.1　·　${c} 个 C 文件　·　${headers} 个头文件　·　${lines} 行`, 't-note');
  const rule = h('div', 'abs credit-rule', head); px(rule, 0, 174, 1632, 3);
  const roles = (m) => m.roles.map(label).join(' · ');
  const left = (C.models || []).map((m) => [roles(m), m.name]);
  const right = [
    [tr('策划', 'Planning'), C.planner || ''],
    ...(C.services || []).map((m) => [roles(m), m.name]),
    [tr('Lua 标志设计（保留权利）', 'Lua Logo Design (Lua.org)'), 'Alexandre Nakonechnyj'],
    [tr('许可', 'License'), project.license || 'GPL-3.0-or-later'],
    [tr('开源视频', 'Open-source video'), (C.repository || '').replace(/^https?:\/\//, '').replace(/\/$/, '')],
  ];
  fadeIn(head, s.start + 0.34, { d: 0.45 });
  [left, right].forEach((column, j) => {
    const col = h('div', 'abs credits', world); px(col, j ? 1020 : 138, 327);
    column.forEach(([role, name], i) => {
      const row = h('div', 'credit-row', col);
      h('div', 't-note', row, esc(role));
      h('div', 't-body', row, esc(name));
      slide(row, s.start + 0.58 + i * 0.13 + j * 0.06, { y: 18, d: 0.42 });
    });
  });

  const hold = s.end - s.start - 0.3, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 540, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
  F((t) => {
    if (t < s.start || t > s.end) return;
    const p = clamp((t - s.start) / Math.max(1, s.end - s.start));
    const a = -2.6 + p * 0.9;
    const mx = (CX + 240 * Math.cos(a)).toFixed(1), my = (CY + 240 * Math.sin(a)).toFixed(1);
    orbDot.setAttribute('cx', mx); orbDot.setAttribute('cy', my);
    orbClear.setAttribute('cx', mx); orbClear.setAttribute('cy', my);
  });
});
