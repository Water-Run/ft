// 收尾：更多完整介绍的长视频也在 B 站；GPL-3.0 开源；最后一句与片尾名单同屏。
scene('out', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 1 · 更多完整介绍的长视频也在 B 站
  beat(world, s, 'u1', 'u2', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '更多完整介绍的'); px(t1, 64, 200);
    const t2 = h('div', 'abs t-hero on-navy', b, '长视频'); px(t2, 64, 280);
    t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0'; t2.style.fontSize = '150px';
    const t3 = h('div', 'abs t-title amber', b, '也在 B 站'); px(t3, 64, 500);
    fromTo(t1, T('u1'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('u1') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('u1') + 0.3, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('pop', T('u1') + 0.3, { g: 0.4 });
    // 长视频的封面（4:3），下面是链接
    const cover = h('img', 'abs', b); px(cover, 64, 640, 620, 465);
    cover.src = '/media/long-cover-4x3.jpg'; cover.style.objectFit = 'cover';
    fromTo(cover, T('u1') + 0.5, { opacity: 0, y: 30, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
    const cap = h('div', 'abs t-lead on-navy', b, '完整版'); px(cap, 720, 660);
    const cap2 = h('div', 'abs t-body on-navy', b, '12 分钟'); px(cap2, 720, 740);
    const url = h('div', 'abs t-mono on-navy', b, 'bilibili.com/video/BV17QmMz4E8F'); px(url, 64, 1140);
    url.style.color = 'var(--amber)';
    fromTo(cap, T('u1') + 0.7, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.3 });
    fromTo(cap2, T('u1') + 0.8, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.3 });
    fromTo(url, T('u1') + 0.9, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    const badge = h('div', 'abs', b); px(badge, 64, 1240, 180, 180);
    badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
    const mark = MARK.element(badge, 11, 11, 158, 0xffffff);
    const started = T('u1') + 0.6;
    F((t) => { mark.show(MARK.pose('about', Math.max(0, t - started) * 1000)); });
    fromTo(badge, T('u1') + 0.6, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' });
    const what = h('div', 'abs t-body on-navy', b, '讲清它是什么、怎么用'); px(what, 280, 1270, 700, 60);
    const what2 = h('div', 'abs t-note on-navy', b, '中文'); px(what2, 280, 1340);
    fromTo(what, T('u1') + 0.8, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(what2, T('u1') + 1.0, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sweep(b, 1440, T('u1') + 0.4, T('u2') - 0.2);
  });

  // 2 · yaca 以 GPL-3.0 开源在 GitHub
  beat(world, s, 'u2', 'u3', (b) => {
    const t1 = h('div', 'abs t-hero on-navy', b, 'GPL-3.0'); px(t1, 64, 240);
    t1.style.fontSize = '150px';
    const t2 = h('div', 'abs t-title on-navy', b, '开源在 GitHub'); px(t2, 64, 440);
    fromTo(t1, T('u2'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('u2') + 0.15, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('u2'), { g: 0.4 });
    const chip = (x, src) => { const c = h('div', 'abs', b); px(c, x, 600, 190, 190); c.style.background = 'var(--paper)'; const im = h('img', 'abs', c); px(im, 20, 20, 150, 150); im.src = src; im.style.objectFit = 'contain'; return c; };
    const gh = chip(64, '/img/brand/github.svg');
    const gpl = chip(274, '/img/brand/gplv3.svg');
    fromTo(gh, T('u2') + 0.3, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(gpl, T('u2') + 0.4, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    const repoBand = h('div', 'abs', b); px(repoBand, 64, 830, 952, 100);
    repoBand.style.background = 'var(--deep)';
    fromTo(repoBand, T('u2') + 0.6, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    repoBand.style.transformOrigin = 'left center';
    const repo = h('div', 'abs t-mono on-navy', b, 'github.com/Water-Run/yaca'); px(repo, 96, 860);
    repo.style.color = 'var(--amber)';
    fromTo(repo, T('u2') + 0.7, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    fromTo(t1, T('u2') + 1.6, { scale: 1 }, { scale: 1.04, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    sweep(b, 980, T('u2') + 0.3, T('u3') - 0.2);
  });

  // 3 · 最后一句：yaca 的简介与名单同屏（与片尾场景是同一屏）
  beat(world, s, 'u3', null, (b) => {
    const g = signoff(b, T('u3'));
    fromTo(g.badge, T('u3'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
    fromTo(g.name, T('u3') + 0.15, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35 });
    fromTo(g.sub, T('u3') + 0.3, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    g.rows.forEach((r, i) => { fromTo(r, T('u3') + 0.5 + i * 0.22, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 }); });
    sfx('chime', T('u3'), { g: 0.45 });
    g.rows.forEach((r, i) => sfx('tick', T('u3') + 0.55 + i * 0.22, { g: 0.2 }));
    sweep(b, 1650, T('u3') + 0.3, s.end - 0.1);
  });

  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
