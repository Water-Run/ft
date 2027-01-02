// 简洁不等于简陋：C 与 Lua 写成，自带解释器与一堆小工具，都在这一个 exe 里。
scene('full', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 1 · 简洁不等于简陋：体积小不是因为砍了功能
  beat(world, s, 'f1', 'f3', (b) => {
    const t1 = h('div', 'abs t-hero on-navy', b, '简洁'); px(t1, 64, 480);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '150px';
    const t2 = h('div', 'abs t-lead on-navy', b, '不等于简陋'); px(t2, 64, 660);
    const t3 = h('div', 'abs t-lead amber', b, '体积小不是因为砍了功能'); px(t3, 64, 800);
    fromTo(t1, T('f1'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('f1') + 0.15, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t3, T('f2'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('f1'), { g: 0.5 });
    const strip = h('div', 'abs', b); px(strip, 64, 980, 952, 8);
    strip.style.background = 'var(--amber)';
    fromTo(strip, T('f2'), { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power3.out' });
    strip.style.transformOrigin = 'left center';
  });

  // 2 · C 与 Lua 写成：两块合成一个 exe
  beat(world, s, 'f3', 'f4', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, 'C 与 Lua 写成'); px(t1, 64, 150);
    fromTo(t1, T('f3'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    const blk = (x, y, w, hgt, label, sub, color) => {
      const box = h('div', 'abs', b); px(box, x, y, w, hgt);
      box.style.background = color;
      const lb = h('div', 'abs t-lead', b, label); px(lb, x + 28, y + 34);
      lb.style.color = '#fff';
      const sb = h('div', 'abs t-note', b, sub); px(sb, x + 28, y + 110);
      sb.style.color = 'rgba(255,255,255,.75)';
      return box;
    };
    const c1 = blk(64, 300, 440, 200, 'C', '贴近系统的那一层', '#1b1f2a');
    const c2 = blk(576, 300, 440, 200, 'Lua', '逻辑与界面', '#1a369d');
    const plus = h('div', 'abs t-title on-navy', b, '+'); px(plus, 500, 360);
    fromTo(c1, T('f3') + 0.1, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3 });
    fromTo(plus, T('f3') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    fromTo(c2, T('f3') + 0.3, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.3 });
    const arrow = h('div', 'abs', b); px(arrow, 520, 560, 40, 120);
    arrow.style.background = 'var(--amber)';
    fromTo(arrow, T('f3') + 0.5, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25 });
    arrow.style.transformOrigin = 'top center';
    const out1 = blk(64, 720, 952, 220, '一个 exe', 'LuaInstaller 打包', 'var(--deep)');
    fromTo(out1, T('f3') + 0.6, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('blip', T('f3') + 0.6, { g: 0.35 });
    const note = h('div', 'abs t-note on-navy', b, '不用安装，不用运行时'); px(note, 64, 980);
    fromTo(note, T('f3') + 0.9, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  });

  // 3 · 自带一整个 Lua 解释器，供 LLM 调用
  beat(world, s, 'f4', 'f5', (b) => {
    const lua = h('img', 'abs', b); px(lua, 64, 200, 260, 260);
    lua.src = '/img/brand/lua.svg'; lua.style.objectFit = 'contain';
    fromTo(lua, T('f4'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
    const t1 = h('div', 'abs t-title on-navy', b, '自带一整个'); px(t1, 64, 520);
    const t2 = h('div', 'abs t-title amber', b, 'Lua 5.5 解释器'); px(t2, 64, 620);
    const t3 = h('div', 'abs t-lead on-navy', b, '供 LLM 调用'); px(t3, 64, 740);
    fromTo(t1, T('f4') + 0.1, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('f4') + 0.2, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('f4') + 0.5, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('blip', T('f4') + 0.2, { g: 0.35 });
    const code = h('div', 'abs', b); px(code, 64, 900, 952, 260);
    code.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, "http.get('https://lua.org')"); px(l1, 96, 940);
    l1.style.color = '#dfe3f5';
    const l2 = h('div', 'abs t-mono', b, '200 OK，证书校验通过'); px(l2, 96, 1010);
    l2.style.color = 'var(--ok)';
    const l3 = h('div', 'abs t-mono', b, '老系统不用跟 CMD 搏斗'); px(l3, 96, 1080);
    l3.style.color = 'var(--dim)';
    fromTo(code, T('f4') + 0.7, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(l1, T('f4') + 0.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l2, T('f4') + 1.3, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l3, T('f4') + 1.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  });

  // 4 · Markdown 渲染器、代码查看器：2008 上的真实界面
  beat(world, s, 'f5', 'f6', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '以及'); px(t1, 64, 140);
    fromTo(t1, T('f5'), { opacity: 0 }, { opacity: 1, duration: 0.25 });
    [['feat-markdown.png', 'Markdown 渲染器', 0], ['feat-viewer.png', '代码查看器', 1]].forEach(([f, label, i]) => {
      const y = 240 + i * 520;
      const card = h('div', 'abs', b); px(card, 64, y, 952, 480);
      card.style.background = '#fff';
      const im = h('img', 'abs', card); px(im, 10, 10, 932, 380);
      im.src = '/media/' + f; im.style.objectFit = 'cover'; im.style.objectPosition = 'left top';
      const lb = h('div', 'abs t-lead', b, label); px(lb, 96, y + 404);
      lb.style.color = 'var(--ink)';
      fromTo(card, T('f5') + 0.1 + i * 0.35, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
      sfx('tick', T('f5') + 0.1 + i * 0.35, { g: 0.28 });
    });
    const more = h('div', 'abs t-lead on-navy', b, '都在这一个 exe 里'); px(more, 64, 1300);
    fromTo(more, T('f5') + 1.9, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('blip', T('f5') + 1.9, { g: 0.3 });
    sweep(b, 1420, T('f5') + 0.2, T('f6') - 0.2);
  });

  // 5 · 解压缩工具等一系列小工具、包括一个图文并茂的离线手册
  beat(world, s, 'f6', 'f7', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '解压缩工具等一系列小工具'); px(t1, 64, 140);
    fromTo(t1, T('f6'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    [['feat-zipa.png', '解压缩工具', 0], ['feat-guide.png', '图文并茂的离线手册', 1]].forEach(([f, label, i]) => {
      const y = 240 + i * 520;
      const card = h('div', 'abs', b); px(card, 64, y, 952, 480);
      card.style.background = '#fff';
      const im = h('img', 'abs', card); px(im, 10, 10, 932, 380);
      im.src = '/media/' + f; im.style.objectFit = 'cover'; im.style.objectPosition = 'left top';
      const lb = h('div', 'abs t-lead', b, label); px(lb, 96, y + 404);
      lb.style.color = 'var(--ink)';
      fromTo(card, T('f6') + 0.1 + i * 0.35, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
      sfx('tick', T('f6') + 0.1 + i * 0.35, { g: 0.28 });
    });
  });

  // 6 · 都装在这 7.2 MB 里
  beat(world, s, 'f7', null, (b) => {
    const hero = h('div', 'abs t-hero amber', b, '7.2 MB'); px(hero, 64, 330);
    fromTo(hero, T('f7'), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    sfx('thud', T('f7'), { g: 0.45 });
    const t1 = h('div', 'abs t-title on-navy', b, '都装在这里'); px(t1, 64, 560);
    fromTo(t1, T('f7') + 0.15, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    ['feat-markdown.png', 'feat-viewer.png', 'feat-zipa.png', 'feat-guide.png'].forEach((f, i) => {
      const im = h('img', 'abs', b); px(im, 64 + (i % 2) * 488, 720 + Math.floor(i / 2) * 260, 464, 240);
      im.src = '/media/' + f; im.style.objectFit = 'cover'; im.style.objectPosition = 'left top';
      fromTo(im, T('f7') + 0.3 + i * 0.08, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    });
    const t2 = h('div', 'abs t-body on-navy', b, '解释器、TLS、渲染器、查看器、解压、手册'); px(t2, 64, 1260);
    fromTo(t2, T('f7') + 0.6, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    const t3 = h('div', 'abs t-lead amber', b, '一个文件，不用安装'); px(t3, 64, 1340);
    fromTo(t3, T('f7') + 1.2, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('blip', T('f7') + 1.2, { g: 0.3 });
    sweep(b, 1450, T('f7') + 0.3, s.end - 0.2);
  });

  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
