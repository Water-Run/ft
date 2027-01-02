// 简短示例：一台刚重置的 Win8 平板，系统自带的证书停在 2012 年；yaca 自带 TLS 与根证书，连得上。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 平板实物照片与 Win8 标志
  const shot = h('img', 'abs', world); px(shot, 64, 140, 560, 400);
  shot.src = '/media/k0x.jpg'; shot.style.objectFit = 'contain';
  const win8 = h('img', 'abs', world); px(win8, 700, 200, 240, 140); win8.src = '/img/brand/win8.svg'; win8.style.objectFit = 'contain';
  const lead = h('div', 'abs t-lead on-navy', world, '就拿一台刚重置的 Win8 平板来说'); px(lead, 64, 590);
  fromTo(lead, T('w1'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(shot, T('w1') - 0.2, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 0.4 });
  fromTo(win8, T('w1') + 0.1, { opacity: 0 }, { opacity: 1, duration: 0.4 });

  // 两张对照牌：系统自带停在 2012 年，yaca 自带 TLS 与根证书
  const card = (x, y, title, sub, color, bg) => {
    const c = h('div', 'abs', world); px(c, x, y, 440, 190);
    c.style.background = bg; c.style.borderTop = '8px solid ' + color;
    const t = h('div', 'abs t-lead', world, title); px(t, x + 28, y + 40);
    t.style.color = color;
    const s2 = h('div', 'abs t-note', world, sub); px(s2, x + 28, y + 112);
    s2.style.color = '#c9cde0';
    return c;
  };
  const a = card(64, 720, '系统自带', '证书与 TLS 停在 2012 年', '#c2453c', '#1b1f2a');
  fromTo(a, T('w2'), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.4 });
  sfx('pop', T('w2'), { g: 0.4 });
  const bad = h('div', 'abs t-body', world, '网页一验就过期，现在的 https 都上不去'); px(bad, 64, 940);
  bad.style.color = '#c2453c';
  fromTo(bad, T('w3'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.35 });

  const b = card(576, 720, 'yaca 自带', '一整套 TLS 与根证书', '#2f9e5f', '#12241c');
  fromTo(b, T('w4'), { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.4 });
  sfx('pop', T('w4'), { g: 0.4 });

  // 一次真实的请求：200 OK，证书校验通过
  const line = h('div', 'abs t-mono', world, "http.get('https://…')"); px(line, 64, 1060);
  line.style.color = '#e8e6e0';
  const reply = h('div', 'abs t-mono', world, '200 OK，证书校验通过'); px(reply, 64, 1130);
  reply.style.color = '#5fd08c';
  fromTo(line, T('w5'), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.3 });
  fromTo(reply, T('w5') + 0.35, { opacity: 0 }, { opacity: 1, duration: 0.35 });
  sfx('blip', T('w5') + 0.4, { g: 0.4 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
