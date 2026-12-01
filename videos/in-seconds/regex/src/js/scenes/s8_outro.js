// 片尾名单：名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字。不配旁白。
// 保留三样：策划、全部参与的模型与服务及分工、「开源视频」与完整的仓库地址。
scene('outro', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const t0 = s.start + 0.25;
  const mark = txt(world, 'pat', `${hls(DATE)}<span class="tk-anchor">g</span>`, 120, 220); css(mark, { fontSize: '64px' });
  const ttl = txt(world, 'sans', tr('200 秒了解正则表达式', 'Regular Expressions in 200 Seconds'), 120, 320); css(ttl, { font: '900 64px "Sans SC"' });
  wipe(mark, t0, { dir: 'l', d: 0.45 }); slide(ttl, t0 + 0.1, { x: -40, d: 0.45 });
  const rows = [
    [tr('策划', 'Planning'), C.planner || ''],
    ...[...(C.models || []), ...(C.services || [])].map((m) => [(m.roles || []).map(label).join(' · '), m.name]),
    [tr('开源视频', 'Open-source video') + ' · ' + ((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')],
  ];
  rows.forEach(([k, v], i) => {
    const y = 214 + i * 128, last = i === rows.length - 1;
    const rule = blk(world, '', 1000, y, 800, last ? 5 : 2); rule.style.background = last ? 'var(--esc)' : '#3A3C48';
    const a = txt(world, 'credit-k', esc(k), 1000, y + 14);
    const b = txt(world, 'credit-v', esc(v), 1000, y + 52); if (last) css(b, { fontFamily: 'Mono', color: 'var(--esc)', fontSize: '36px' });
    const tt = t0 + 0.2 + i * 0.12;
    fromTo(rule, tt, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.35, ease: 'power3.out', immediateRender: true });
    wipe(a, tt + 0.05, { dir: 'l', d: 0.3 }); wipe(b, tt + 0.12, { dir: 'l', d: 0.35 });
    sfx(last ? 'chime' : 'tick', tt, { g: last ? 0.5 : 0.6, p: 0.4 });
  });
  gauge(s.start + 0.05, DATE, 2);
  drift(cam, s, -1);
});
