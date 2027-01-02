// 收尾：干运维的活、放进 U 盘带走、完整版视频与开源地址。
scene('out', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  const badge = h('div', 'abs', world); px(badge, 64, 180, 260, 260);
  badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
  const mark = MARK.element(badge, 16, 16, 228, 0xffffff);
  const started = T('u1');
  F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });
  const line = h('div', 'abs t-lead on-navy', world, '它更多时候<br>是干运维的活'); px(line, 370, 230);
  fromTo(line, T('u1'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.4 });

  // U 盘：本体与机器，立体地摆着
  const stage = h('div', 'abs', world); px(stage, 64, 560, 952, 360);
  stage.style.perspective = '900px';
  const usb = h('div', 'abs', stage); px(usb, 120, 120, 150, 230);
  usb.style.background = 'var(--navy)'; usb.style.borderRadius = '8px';
  const tip = h('div', 'abs', stage); px(tip, 120, 40, 150, 90);
  tip.style.background = 'linear-gradient(180deg,#d8d9dd,#8f9298)';
  const usbText = h('div', 'abs t-body on-navy', world, '把 exe 放进 U 盘'); px(usbText, 330, 150);
  const usbText2 = h('div', 'abs t-body on-navy', world, '插到哪台老机器就在哪台干活'); px(usbText2, 330, 220);
  fromTo(stage, T('u2'), { opacity: 0, y: 26, rotateY: -18 }, { opacity: 1, y: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' });
  fromTo(usbText, T('u2') + 0.2, { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.4 });
  fromTo(usbText2, T('u2') + 0.35, { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.4 });
  sfx('blip', T('u2') + 0.1, { g: 0.4 });

  // 完整介绍视频在 B 站
  const card = h('div', 'abs', world); px(card, 64, 1010, 952, 260);
  card.style.background = '#fff';
  const cTitle = h('div', 'abs t-lead', world, '完整介绍视频在 B 站'); px(cTitle, 96, 1046);
  cTitle.style.color = '#111318';
  const cUrl = h('div', 'abs t-mono', world, 'bilibili.com/video/BV17QmMz4E8F'); px(cUrl, 96, 1140);
  cUrl.style.color = '#000080';
  fromTo(card, T('u3'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  fromTo(cUrl, T('u3') + 0.25, { opacity: 0 }, { opacity: 1, duration: 0.4 });
  sfx('pop', T('u3'), { g: 0.4 });

  // 开源地址
  const gh = h('img', 'abs', world); px(gh, 64, 1350, 88, 88); gh.src = '/img/brand/github.svg'; gh.style.objectFit = 'contain';
  const gpl = h('img', 'abs', world); px(gpl, 176, 1350, 88, 88); gpl.src = '/img/brand/gplv3.svg'; gpl.style.objectFit = 'contain';
  const repo = h('div', 'abs t-body on-navy', world, 'yaca 以 GPL-3.0 开源在 GitHub'); px(repo, 64, 1460);
  const repoAddr = h('div', 'abs t-mono on-navy', world, 'github.com/Water-Run/yaca'); px(repoAddr, 64, 1520);
  repoAddr.style.color = 'var(--dim)';
  fromTo(gh, T('u4'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35 });
  fromTo(gpl, T('u4') + 0.1, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35 });
  fromTo(repo, T('u4') + 0.05, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35 });
  fromTo(repoAddr, T('u4') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.35 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
