// 片尾名单：名字与分工只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字。
// 底是一块深色的三维世界，一盘开盘磁带缓缓转动；名单不配旁白。
// 同一型号的多次登记合并成一条（分工去重后用「 · 」连起来）：左栏是策划与模型，实物下方是配音服务，底部一行是许可与仓库地址。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const K = W3.look();
  const w = W3.stage('credits', root, { bg: K.creditsBg, shadow: 0, table: false, rim: 1.4 });

  // 实物：一盘开盘磁带，立着缓缓转
  const reel = W3.props.reel(w, { pack: 0.55 });
  reel.group.scale.setScalar(0.45);
  reel.group.position.y = -reel.size[1] / 2;
  const pivot = W3.group(w);
  pivot.position.set(2.28, 1.59, 0);
  pivot.rotation.x = Math.PI / 2 - 0.12;
  pivot.add(reel.group);
  W3.spin(pivot, 'y', s.start, s.end, 0.3);
  W3.cam(w, s.start, { pos: [0, 2.6, 10], look: [0, 0.6, 0] }, []);

  // 深色底上的常驻角标换亮色（章节标记在片尾由 config.js 收起，这里不管）
  { const e = document.querySelector('.badge'); if (e) classAt(e, 'on-dark', s.start + 1.4, s.end + 1); }

  // 名单：左栏、右栏、底部一行
  const colL = h('div', 'abs cr-col', root); px(colL, 120, 110, 820);
  const colR = h('div', 'abs cr-col', root); px(colR, 1040, 590, 760);
  const foot = h('div', 'abs cr-foot', root); px(foot, 120, 884, 1680);
  const t0 = s.start + 1.2;
  const merge = (rows) => {
    const out = [], at = {};
    for (const m of rows || []) {
      if (!(m.name in at)) { at[m.name] = out.length; out.push({ name: m.name, roles: [] }); }
      for (const r of (m.roles || []).map(label)) if (!out[at[m.name]].roles.includes(r)) out[at[m.name]].roles.push(r);
    }
    return out;
  };
  let n = 0;
  const block = (parent, name, roles) => {
    const b = h('div', 'cr-block', parent);
    h('div', 'cr-name', b, esc(name));
    h('div', 'cr-roles', b, esc(roles.join(' · ')));
    show(b, t0 + (n++) * 0.06, { y: 14, d: 0.5 });
  };
  const head = h('div', 'cr-head', colL, '<span class="t-note">策划</span><span class="t-body">' + esc(C.planner || '') + '</span>');
  show(head, t0 + (n++) * 0.06, { y: 14, d: 0.5 });
  for (const m of merge(C.models)) block(colL, m.name, m.roles);
  for (const m of merge(C.services)) block(colR, m.name, m.roles);
  const repo = String(C.repository || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const ft = h('div', 'cr-foot-in', foot,
    '<span><span class="t-note">许可</span><span class="t-body">' + esc((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later') + '</span></span>'
    + '<span><span class="t-note">开源视频</span><span class="t-body">' + esc(repo) + '</span></span>');
  show(ft, t0 + (n++) * 0.06, { y: 14, d: 0.5 });
});
