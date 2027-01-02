// 收尾：更多完整介绍的长视频也在 B 站；GPL-3.0 开源；yaca，Yet Another Coding Agent。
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
    const card = h('div', 'abs', b); px(card, 64, 700, 952, 320);
    card.style.background = '#fff';
    const url = h('div', 'abs t-mono', b, 'bilibili.com/video/BV17QmMz4E8F'); px(url, 96, 760);
    url.style.color = 'var(--navy)';
    const cap = h('div', 'abs t-body', b, '完整版：12 分钟'); px(cap, 96, 840);
    cap.style.color = 'var(--ink)';
    fromTo(card, T('u1') + 0.5, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35 });
    fromTo(url, T('u1') + 0.7, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(cap, T('u1') + 0.9, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  });

  // 2 · yaca 以 GPL-3.0 开源在 GitHub
  beat(world, s, 'u2', 'u3', (b) => {
    const t1 = h('div', 'abs t-hero on-navy', b, 'GPL-3.0'); px(t1, 64, 240);
    t1.style.fontSize = '150px';
    const t2 = h('div', 'abs t-title on-navy', b, '开源在 GitHub'); px(t2, 64, 440);
    fromTo(t1, T('u2'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('u2') + 0.15, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('u2'), { g: 0.4 });
    const gh = h('img', 'abs', b); px(gh, 64, 620, 150, 150); gh.src = '/img/brand/github.svg'; gh.style.objectFit = 'contain';
    const gpl = h('img', 'abs', b); px(gpl, 250, 620, 150, 150); gpl.src = '/img/brand/gplv3.svg'; gpl.style.objectFit = 'contain';
    fromTo(gh, T('u2') + 0.3, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' });
    fromTo(gpl, T('u2') + 0.4, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' });
    const repoBand = h('div', 'abs', b); px(repoBand, 64, 800, 952, 100);
    repoBand.style.background = 'var(--deep)';
    fromTo(repoBand, T('u2') + 0.6, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    repoBand.style.transformOrigin = 'left center';
    const repo = h('div', 'abs t-mono on-navy', b, 'github.com/Water-Run/yaca'); px(repo, 96, 830);
    repo.style.color = 'var(--amber)';
    fromTo(repo, T('u2') + 0.7, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    fromTo(t1, T('u2') + 1.6, { scale: 1 }, { scale: 1.04, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    sweep(b, 940, T('u2') + 0.3, T('u3') - 0.2);
  });

  // 3 · yaca，Yet Another Coding Agent
  beat(world, s, 'u3', null, (b) => {
    const badge = h('div', 'abs', b); px(badge, 290, 420, 500, 500);
    badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
    const mark = MARK.element(badge, 30, 30, 440, 0xffffff);
    const started = T('u3');
    F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });
    fromTo(badge, T('u3'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
    sfx('chime', T('u3'), { g: 0.45 });
    const name = h('div', 'abs t-hero on-navy', b, 'yaca'); px(name, 64, 1000);
    name.style.textAlign = 'center';
    fromTo(name, T('u3') + 0.15, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35 });
    const sub = h('div', 'abs t-lead on-navy', b, 'Yet Another Coding Agent'); px(sub, 64, 1200);
    sub.style.textAlign = 'center';
    fromTo(sub, T('u3') + 0.3, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(badge, T('u3') + 1.3, { scale: 1 }, { scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    fromTo(badge, T('u3') + 2.3, { scale: 1 }, { scale: 1.07, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut' });
    sfx('pop', T('u3') + 1.3, { g: 0.3 });
    sfx('pop', T('u3') + 2.3, { g: 0.3 });
  });

  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
