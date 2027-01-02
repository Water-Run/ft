// 收尾：它更多时候是干运维的活；完整介绍视频在 B 站；GPL-3.0 开源。
scene('out', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  const badge = h('div', 'abs', world); px(badge, 64, 200, 240, 240);
  badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
  const mark = MARK.element(badge, 14, 14, 212, 0xffffff);
  const started = T('u1');
  F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });
  const line = h('div', 'abs t-title on-navy', world, '它更多时候<br>是干运维的活'); px(line, 350, 240);
  fromTo(line, T('u1'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4 });

  // 完整介绍视频在 B 站
  const card = h('div', 'abs', world); px(card, 64, 640, 952, 250);
  card.style.background = '#fff';
  const cTitle = h('div', 'abs t-lead', world, '完整介绍视频在 B 站'); px(cTitle, 96, 676);
  cTitle.style.color = '#111318';
  const cUrl = h('div', 'abs t-mono', world, 'bilibili.com/video/BV17QmMz4E8F'); px(cUrl, 96, 770);
  cUrl.style.color = '#000080';
  fromTo(card, T('u2'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  fromTo(cUrl, T('u2') + 0.25, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  sfx('pop', T('u2'), { g: 0.4 });

  // 开源地址
  const gh = h('img', 'abs', world); px(gh, 64, 980, 96, 96); gh.src = '/img/brand/github.svg'; gh.style.objectFit = 'contain';
  const gpl = h('img', 'abs', world); px(gpl, 186, 980, 96, 96); gpl.src = '/img/brand/gplv3.svg'; gpl.style.objectFit = 'contain';
  const repo = h('div', 'abs t-body on-navy', world, 'yaca 以 GPL-3.0 开源在 GitHub'); px(repo, 64, 1110);
  const repoAddr = h('div', 'abs t-mono on-navy', world, 'github.com/Water-Run/yaca'); px(repoAddr, 64, 1170);
  repoAddr.style.color = 'var(--dim)';
  fromTo(gh, T('u3'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35 });
  fromTo(gpl, T('u3') + 0.1, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35 });
  fromTo(repo, T('u3') + 0.05, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35 });
  fromTo(repoAddr, T('u3') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.35 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
