// 片尾名单：系列约定用一条数据库查询列出贡献；Redis 一集是 redis-cli 里的一条 HGETALL credits，回复逐项列出分工。
// 名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字；名单只上画面，不配旁白。
scene('credits', ({ root, s }) => {
  const Cr = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const term = P.term(world, 90, 90, 1740, 900); term.el.style.fontSize = '32px'; term.el.style.lineHeight = '1.5';
  const t0 = s.start + 0.2;
  wipe(term.el, t0, { dir: 't', d: 0.5 });
  const end = term.line('HGETALL credits', t0 + 0.3, { type: true, cps: 22, cursorUntil: t0 + 1.2 })._end;
  const pairs = [['策划', Cr.planner || '']];
  for (const m of [...(Cr.models || []), ...(Cr.services || [])]) pairs.push([(m.roles || []).map(label).join(' · '), m.name]);
  pairs.push(['许可', (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later']);
  pairs.push(['开源视频', String(Cr.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')]);
  let n = 0;
  pairs.forEach(([k, v], i) => {
    const t = end + 0.15 + i * 0.12;
    term.line(`<span class="d">${String(++n).padStart(2)})</span> "${esc(k)}"`, t);
    term.line(`<span class="d">${String(++n).padStart(2)})</span> "<span class="v">${esc(v)}</span>"`, t + 0.04);
  });
  // 行数：与前六集一样，查询之后给出行数（这里是 HLEN）
  const tH = end + 0.15 + pairs.length * 0.12 + 0.45;
  const end2 = term.line('HLEN credits', tH, { type: true, cps: 22, cursorUntil: tH + 0.6 })._end;
  term.line(`(integer) <span class="v">${pairs.length}</span>`, end2 + 0.15);
  const hold = s.end - s.start - 0.2, dx = Math.min(40, 2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 540, z: 1 }, [[s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
