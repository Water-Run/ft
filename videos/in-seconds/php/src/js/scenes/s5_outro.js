// 片尾：主题词、一句话的概括、制作名单与开源仓库地址。名单只取自 project.json 的 credits，这里不手写名字。
scene('outro', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const t0 = s.start + 0.25;                                   // 刷线到画面中线时大字砸入：新场景左侧不留空底色
  const big = txt(world, 'c-php', 'PHP', 92, 250); css(big, { font: '900 300px "Inter"', letterSpacing: '-.04em', lineHeight: '1' });
  const line1 = txt(world, 't-3 c-paper', '服务器上执行，', 108, 560), line2 = txt(world, 't-3 c-paper', '浏览器只收 HTML', 108, 650);
  slam(big, t0, { from: 1.2, d: 0.4 }); sfx('thud', t0, { g: 0.8, p: -0.3 });
  wipe(line1, t0 + 0.3, { dir: 'l', d: 0.4 }); wipe(line2, t0 + 0.5, { dir: 'l', d: 0.4 });
  const C = (window.PROJECT && window.PROJECT.credits) || {}, label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const rows = [
    [tr('策划', 'Planning'), C.planner || ''],
    ...[...(C.models || []), ...(C.services || [])].map((m) => [(m.roles || []).map(label).join(' · '), m.name]),
    [tr('开源视频', 'Open-source video') + ' · ' + ((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')],
  ];
  const X = 800, W = 1020;                                     // 右栏：名单（5 行）；左栏的大字到 x≈680
  const fit = (e, fs) => { if (e.offsetWidth > W) e.style.fontSize = Math.max(24, Math.floor(fs * W / e.offsetWidth)) + 'px'; };   // 过长的分工或服务名按比例缩到栏宽内
  rows.forEach(([k, v], i) => {
    const y = 250 + i * 122, last = i === rows.length - 1;
    const rule = blk(world, last ? 'bg-php' : 'bg-paper', X, y, W, last ? 6 : 3);
    const a = txt(world, 't-g c-mist', k, X, y + 14);
    const b = txt(world, (last ? 'mono ' : '') + 't-4 c-paper', v, X, y + 52); if (last) b.style.fontWeight = 700;
    fit(a, 28); fit(b, 44);
    const tt = t0 + 0.2 + i * 0.1;
    fromTo(rule, tt, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.35, ease: 'power3.out' });
    wipe(a, tt + 0.05, { dir: 'l', d: 0.3 }); wipe(b, tt + 0.12, { dir: 'l', d: 0.35 });
    sfx(last ? 'chime' : 'tick', tt, { g: last ? 0.6 : 0.7, p: 0.4 });
  });
  // 停留：朝左极慢横移
  const hold = s.end - s.start - 0.2, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [[s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
