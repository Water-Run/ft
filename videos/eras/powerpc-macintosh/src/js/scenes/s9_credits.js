// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字。名单不配旁白。
// 右栏是真实素材的署名：作者与许可取自 js/real_credits.js（由 tools/fetch_materials.py 按 tools/materials.json 生成），同样不手写。
// 整屏深蓝由常驻层的幕布带进来（config.js 的 chrome），本场在自己的底色上排名单。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const R = window.REAL_CREDITS || { groups: [], other: [] };
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const col = h('div', 'abs credits', world); px(col, 150, 80);
  const row = (k, v) => h('div', 'credit-row', col, `<span class="t-note">${esc(k)}</span><br><span class="t-body">${esc(v)}</span>`);
  const rows = [row(tr('策划', 'Planning'), C.planner || '')];
  for (const m of [...(C.models || []), ...(C.services || [])]) rows.push(row((m.roles || []).map(label).join(' · '), m.name));
  // 许可与开源地址合成一行（左栏的名单变长了，分两行放不下）
  rows.push(h('div', 'credit-row', col, `<span class="t-note">${esc(tr('许可 · 开源视频', 'License · Open-source video'))}</span><br><span class="t-body">${esc((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later')}</span><br><span class="t-body nw">${esc(String(C.repository || '').replace(/^https:[/][/]/, '').replace(/[/]$/, ''))}</span>`));
  // 名单分步出现：左栏逐行、右栏逐块，整段 9 秒里一直有内容在动，最后只留不到 2.5 秒的静止（静止靠内容解决，不靠镜头）。
  rows.forEach((r, i) => slide(r, s.start + 0.55 + i * 0.75, { y: 30 }));

  // 真实素材署名：照片按许可分组；苹果官方素材单列
  const LIC = { 'Public domain': tr('公有领域', 'Public domain') };
  const side = h('div', 'abs real-credits', world); px(side, 960, 80);
  const blocks = [];
  const block = (cls, html) => blocks.push(h('div', cls, side, html));
  block('rc-head', esc(tr('真实照片 · 维基共享资源', 'Photos · Wikimedia Commons')));
  for (const g of R.groups) block('rc-group', `<span class="rc-lic">${esc(LIC[g.license] || g.license)}</span>${g.authors.map((a) => esc(a)).join(' · ')}`);
  block('rc-head', esc(tr('发布会影像与新闻稿图片', 'Keynote footage and press images')));
  for (const g of R.other) block('rc-group', `<span class="rc-lic">${esc(g.authors.join(' · '))}</span>${esc(LIC[g.license] || g.license)}`);
  block('rc-note', esc(tr('照片经裁切、缩放后使用；逐项出处见 research/MATERIALS.md', 'Photos cropped and resized; see research/MATERIALS.md for each source')));
  blocks.forEach((b, j) => slide(b, s.start + 0.9 + j * 0.68, { y: 30 }));

  const hold = s.end - s.start - 0.2, dx = Math.min(48, 2 * hold);   // 停留：只朝一个方向极慢横移，不缩放
  cam.track(s.start, { x: 960 - dx / 2, y: 540, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
