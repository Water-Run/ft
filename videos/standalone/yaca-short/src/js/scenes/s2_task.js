// 在一台 Windows Server 2008 上真干一次活：备份失败，只剩一份 backup.log。
scene('task', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  const srv = h('img', 'abs', world); px(srv, 64, 140, 280, 130); srv.src = '/img/brand/ws2008.png'; srv.style.objectFit = 'contain';
  const srvText = h('div', 'abs t-lead on-navy', world, '再看一台 Windows Server 2008'); px(srvText, 64, 300);
  fromTo(srvText, T('t1'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(srv, T('t1') - 0.2, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 });

  // 备份失败，只剩一份日志
  const card = h('div', 'abs', world); px(card, 64, 390, 952, 230);
  card.style.background = '#fff';
  const title = h('div', 'abs t-mono', world, 'backup.log'); px(title, 96, 420);
  title.style.color = '#111318';
  const lines = ['02:08:30  Access denied: D:\\Archive\\orders.zip', '02:08:30  Backup stopped'];
  lines.forEach((t, i) => {
    const l = h('div', 'abs t-mono', world, t); px(l, 96, 490 + i * 58);
    l.style.color = i ? '#c2453c' : '#111318';
    fromTo(l, T('t2') + i * 0.15, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.3 });
  });
  fromTo(card, T('t1') + 0.3, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  sfx('thud', T('t1') + 0.32, { g: 0.45 });

  // 把目录拖进 yaca：真实界面
  const shot = h('img', 'abs', world); px(shot, 64, 690, 952, 560);
  shot.src = '/media/ui/main.png'; shot.style.objectFit = 'cover'; shot.style.objectPosition = 'left top';
  fromTo(shot, T('t3'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
  sfx('whoosh', T('t3'), { g: 0.4 });
  const ask = h('div', 'abs t-body on-navy', world, '把目录拖进 yaca 问它为什么'); px(ask, 64, 1290);
  fromTo(ask, T('t3'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35 });

  const ans = h('div', 'abs t-body on-navy', world, '它读日志，给出判断：'); px(ans, 64, 1380);
  const hit = h('div', 'abs t-mono', world, '第 2 行提示：08:30:04 访问 D:\\Archive\\orders.zip 时被拒绝'); px(hit, 64, 1450);
  hit.style.color = 'var(--amber)';
  fromTo(ans, T('t4'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35 });
  fromTo(hit, T('t4') + 0.35, { opacity: 0 }, { opacity: 1, duration: 0.45 });
  sfx('blip', T('t4') + 0.4, { g: 0.4 });

  // 命令行弱的老系统，自带 Lua
  const lua = h('img', 'abs', world); px(lua, 64, 1560, 110, 110); lua.src = '/img/brand/lua.svg'; lua.style.objectFit = 'contain';
  const luaText = h('div', 'abs t-note on-navy', world, '命令行弱的老系统，自带一整套 Lua 解释器'); px(luaText, 200, 1580);
  fromTo(lua, T('t5'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35 });
  fromTo(luaText, T('t5') + 0.12, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.35 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
