// yaca 是什么：7.2 MB 的一个 exe，设计上兼容到 Windows 2000。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 标志：yaca 自己的动画（mark.js 逐行移植自它的源码）
  const badge = h('div', 'abs', world); px(badge, 64, 160, 300, 300);
  badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
  const mark = MARK.element(badge, 18, 18, 264, 0xffffff);
  const started = T('w1');
  F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });

  const name = h('div', 'abs t-title on-navy', world, 'yaca'); px(name, 420, 210);
  const sub = h('div', 'abs t-note on-navy', world, 'Yet Another Coding Agent'); px(sub, 424, 320);
  fromTo(name, T('w1'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(sub, T('w1') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.4 });

  // 7.2 MB
  const num = h('div', 'abs t-num amber', world, '7.2 MB'); px(num, 64, 560);
  const numNote = h('div', 'abs t-body on-navy', world, '一个绿色 exe，双击就开箱即用'); px(numNote, 64, 710);
  fromTo(num, T('w2'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
  fromTo(numNote, T('w2') + 0.25, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  sfx('thud', T('w2'), { g: 0.5 });

  // 兼容到 Windows 2000：真实标志一排
  const olds = h('div', 'abs', world); px(olds, 64, 830, 952, 120);
  ['win2000.svg', 'winxp.svg', 'winvista.svg', 'win7.svg', 'win8.svg', 'win10.svg', 'win11.svg'].forEach((f, i) => {
    const img = h('img', 'abs', olds); px(img, i * 136, 10, 120, 100);
    img.src = '/img/brand/' + f; img.style.objectFit = 'contain';
    fromTo(img, T('w3') + i * 0.06, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 });
  });
  const compat = h('div', 'abs t-lead amber', world, '设计上兼容到 Windows 2000'); px(compat, 64, 980);
  fromTo(compat, T('w3'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });

  // TLS 与根证书、Lua：两个注解牌
  const tls = h('div', 'abs t-body on-navy', world, 'HTTPS 要的 TLS 实现与根证书，都在里面');
  px(tls, 64, 1180); tls.dataset.gloss = 'TLS';
  const tlsNote = h('div', 'abs t-note on-navy', world, 'TLS：HTTPS 用来加密与验证证书的协议'); px(tlsNote, 64, 1250);
  fromTo(tls, T('w4'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(tlsNote, T('w4') + 0.3, { opacity: 0 }, { opacity: 1, duration: 0.4 });

  const lua = h('div', 'abs', world); px(lua, 64, 1380, 120, 120);
  const luaImg = h('img', 'abs', lua); px(luaImg, 0, 0, 120, 120); luaImg.src = '/img/brand/lua.svg'; luaImg.style.objectFit = 'contain';
  const luaText = h('div', 'abs t-body on-navy', world, '自带一整套 Lua 5.5 解释器，老系统不用跟 CMD 搏斗'); px(luaText, 210, 1400);
  lua.dataset.gloss = 'Lua';
  fromTo(lua, T('w5'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.4 });
  fromTo(luaText, T('w5') + 0.15, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.4 });
  sfx('blip', T('w5'), { g: 0.4 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
