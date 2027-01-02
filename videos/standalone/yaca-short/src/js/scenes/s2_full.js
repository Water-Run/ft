// 重头：简洁不等于简陋。体积小不是因为砍功能，而是靠分层与自带。
scene('full', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  const num = h('div', 'abs t-num amber', world, '7.2 MB'); px(num, 64, 130);
  const lead = h('div', 'abs t-lead on-navy', world, '简洁不等于简陋'); px(lead, 64, 290);
  const lead2 = h('div', 'abs t-body on-navy', world, '体积小不是因为砍了功能'); px(lead2, 64, 350);
  fromTo(num, c0, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.45 });
  fromTo(lead, T('f1'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(lead2, T('f2'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35 });
  sfx('thud', T('f1'), { g: 0.45 });

  // C 与 Lua 写，LuaInstaller 打包
  const stack = h('div', 'abs', world); px(stack, 64, 400, 952, 190);
  const block = (x, w, label, sub, color) => {
    const b = h('div', 'abs', stack); px(b, x, 20, w, 150);
    b.style.background = color;
    const t = h('div', 'abs t-lead', world, label); px(t, x + 24, 54);
    t.style.color = '#fff';
    const s2 = h('div', 'abs t-note', world, sub); px(s2, x + 24, 112);
    s2.style.color = 'rgba(255,255,255,.72)';
    fromTo(b, T('f2') + x / 400, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4 });
    return b;
  };
  block(0, 300, 'C', '贴近系统的那一层', '#1b1f2a');
  block(340, 300, 'Lua', '逻辑与界面', '#1a369d');
  const pack = h('div', 'abs', stack); px(pack, 690, 20, 200, 150);
  pack.style.background = 'var(--navy)'; pack.style.border = '3px solid #e8a33d';
  const packT = h('div', 'abs t-lead', world, '一个 exe'); px(packT, 716, 64);
  packT.style.color = '#fff';
  fromTo(pack, T('f2') + 0.5, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' });
  const packN = h('div', 'abs t-note', world, 'LuaInstaller 打包'); px(packN, 690, 196);
  fromTo(packN, T('f2') + 0.6, { opacity: 0 }, { opacity: 1, duration: 0.35 });

  // 命令行弱的老系统，自带 Lua 解释器
  const lua = h('img', 'abs', world); px(lua, 64, 660, 120, 120); lua.src = '/img/brand/lua.svg'; lua.style.objectFit = 'contain';
  const luaT = h('div', 'abs t-body on-navy', world, '自带一整套 Lua 5.5 解释器'); px(luaT, 210, 690);
  fromTo(lua, T('f3'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35 });
  fromTo(luaT, T('f3') + 0.12, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.35 });

  // 自带的东西：真实界面截图
  const cards = [
    ['/media/feat-markdown.png', 'Markdown 渲染器'],
    ['/media/feat-viewer.png', '带行号的查看器'],
    ['/media/feat-zipa.png', '解压'],
    ['/media/feat-guide.png', '离线手册'],
  ];
  cards.forEach(([src, label], i) => {
    const x = 64 + (i % 2) * 488, y = 860 + Math.floor(i / 2) * 300;
    const card = h('div', 'abs', world); px(card, x, y, 464, 264);
    card.style.background = '#fff';
    const im = h('img', 'abs', card); px(im, 8, 8, 448, 200);
    im.src = src; im.style.objectFit = 'cover'; im.style.objectPosition = 'left top';
    const lb = h('div', 'abs t-body', world, label); px(lb, x + 18, y + 216);
    lb.style.color = '#111318';
    fromTo(card, T('f4') + i * 0.16, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
  });
  const tail = h('div', 'abs t-lead amber', world, '都装在这 7.2 MB 里'); px(tail, 64, 1470);
  fromTo(tail, T('f5'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
  sfx('blip', T('f5'), { g: 0.4 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
