// 场景 12：三台设备合影与系统要求；墨面收束成标志与片名。
scene('outro', ({ root, s }) => {
  makeCamera(root);
  const Z = (i, w) => T('z' + i, w), D = window.HERO, t3 = Z(3) - 0.45, end = t3 + 1.1; D.to = end;
  D.move(s.start - 0.3, { x: 1560, y: 482, s: 1.0 }, 1.15, 'io5').play(s.start - 0.1, upr('pd_dev'), { x: 0.45 });
  tablet({ from: s.start - 0.3, to: end, order: 1 }).pose({ x: -700, y: 330, z: -50, s: 0.63, ry: -22, lift: 220 }).move(s.start + 0.12, { x: 985, ry: 0, lift: 90 }, 1.25, 'land').play(0, tab('padd'));
  phone({ from: s.start - 0.3, to: end, order: 2 }).pose({ x: 985, y: 1500, s: 0.62, rz: 90, rx: 20, lift: 220 }).move(s.start + 0.15, { y: 752, rx: 0, lift: 90 }, 1.25, 'land').play(0, lnd('ld_dev2'));
  say(root, 'Android 9+', 120, 300, { size: 76, weight: 700, in: Z(2) - 0.15, out: t3, w: 460 }); say(root, 'arm64-v8a', 120, 420, { size: 48, weight: 600, font: '"Mono"', color: 'var(--ac)', in: Z(2, '阿姆') - 0.2, out: t3 + 0.03, w: 460 }); rule(root, 124, 520, 320, Z(2, '阿姆') - 0.1, t3); mono(root, '约 772 MiB', 122, 548, { in: Z(2, '阿姆'), out: t3 + 0.06, w: 420 });
  sfx('whoosh', s.start - 0.1, { g: 0.5 }); sfx('pop', Z(2) - 0.1, { g: 0.4 }); tag(s.start, 'rec'); tag(t3 - 0.1, null);
  // Android 9 当年的 P 标
  const pie = h('img', 'abs', root); pie.src = 'media/logo/android-9-pie.svg'; px(pie, 122, 150, 97, 130); pie.dataset.name = 'Android 9 标志'; css(pie, { transformOrigin: '50% 100%' }); fromTo(pie, Z(2) - 0.25, { autoAlpha: 0, scale: 0.6, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: 'back.out(1.6)' }); to(pie, t3 - 0.04, { autoAlpha: 0, duration: 0.25 });
  // 墨盖住棚面，标志从墨里亮起来
  const next = L.scenes.find((q) => q.id === 'credits'), out = next.start + 0.1; flood(t3, out + 0.15, 0, { din: 0.95, dout: 1.0, seed: 4.2, to: 'dark' });
  const box = h('div', 'abs', document.getElementById('hud')); px(box, 0, 0, 1920, 1080);
  // 标志用应用自带的那一份（欢迎页字标），鲸鱼、deepseek、HARNESS、UNCENSORED 依次出现
  const BW = 1430, BH = 115, G = h('div', 'abs', box), zf = Z(3, 'for') - 0.1; px(G, 245, 330, BW, BH); G.dataset.name = 'DSHU 标志';
  [[0, 8.8, t3 + 0.75], [8.8, 43.4, Z(3) - 0.05], [45.2, 65.4, Z(3, 'Harness') - 0.1], [65.4, 100, Z(3, 'Uncensored') - 0.1]].forEach(([l, r, t], i) => { const e = h('img', 'abs', G); e.src = 'media/logo/dshu-brand.svg'; px(e, 0, 0, BW, BH); css(e, { clipPath: `inset(-20% ${100 - r}% -20% ${l}%)`, transformOrigin: `${(l + r) / 2}% 50%` }); fromTo(e, t, { autoAlpha: 0, scale: i ? 0.94 : 0.7, y: i ? 26 : 0 }, { autoAlpha: 1, scale: 1, y: 0, duration: i ? 0.6 : 0.9, ease: 'power4.out' }); if (i) sfx('tick', t, { g: 0.4 }); });
  say(box, 'for Android', 960, 492, { size: 92, weight: 600, font: '"Inter"', color: '#7bb0ff', align: 'center', in: zf, out: out - 0.2, w: 1100, name: '产品名' });
  mono(box, 'github.com/Water-Run/deepseek-harness-uncensored', 960, 716, { size: 32, color: '#c3ccdc', align: 'center', in: Z(6) - 0.1, out: out - 0.12, w: 1300 });
  rule(box, 900, 800, 120, Z(6) + 0.9, out - 0.1); mono(box, '2026.12.31.0', 960, 822, { size: 30, color: '#8fa3c4', align: 'center', in: Z(6) + 1.15, out: out - 0.1, w: 900 });
  to(G, out - 0.25, { autoAlpha: 0, duration: 0.35 }); sfx('whoosh', t3, { g: 0.6 }); sfx('riser', t3 + 0.2, { g: 0.4 }); sfx('thud', zf + 0.1, { g: 0.6 }); sfx('chime', Z(6), { g: 0.5 });
});

// 片尾：名单从 project.json 读
scene('credits', ({ root, s }) => {
  makeCamera(root);
  const P = window.PROJECT || {}, C = P.credits || {}, R = (r) => (typeof r === 'string' ? r : r[LANG] || r.zh), a = s.start + 0.65, out = 1e6; let n = 0;
  const rowX = [170, 1010], y = [150, 150];
  say(root, '片尾名单', rowX[0], 70, { size: 28, weight: 600, color: 'var(--ac)', in: a, w: 400 });
  const put = (c, name, roles) => { const t = a + 0.1 + n++ * 0.2, x = rowX[c]; rule(root, x, y[c] - 14, 740, t - 0.05); say(root, name, x, y[c], { size: 40, weight: 700, in: t, w: 740 }); if (roles) { say(root, roles, x, y[c] + 58, { size: 26, weight: 500, color: 'var(--dim)', in: t + 0.06, w: 740, wrap: true, lh: 1.42 }); } y[c] += roles && roles.length > 44 ? 166 : 130; };
  const people = {}; people[C.planner] = ['策划']; for (const p of C.people || []) (people[p.name] = people[p.name] || []).push(...p.roles.map(R));
  for (const k in people) put(0, k, people[k].join(' · ')); for (const m of C.models || []) put(0, m.name, m.roles.map(R).join(' · ')); for (const v of C.services || []) put(1, v.name, v.roles.map(R).join(' · '));
  put(1, '素材', 'DSHU Android 版界面录像 · Fedora 与 Android 9 标志（Wikimedia Commons）'); put(1, 'DSHU for Android 所用开源项目', 'Termux PRoot · Fedora · Material Files · Sora Editor'); 
  rule(root, 170, 838, 1580, a + 1.5); say(root, '开源视频', 170, 862, { size: 32, weight: 700, color: 'var(--ac)', in: a + 1.6, w: 200 }); mono(root, (C.repository || '').replace(/^https?:\/\//, ''), 340, 866, { size: 30, color: 'var(--fg)', in: a + 1.7, w: 800 }); mono(root, P.license || '', 1750, 866, { size: 30, align: 'right', in: a + 1.8, w: 600 });
  to(document.getElementById('stage'), s.end - 0.7, { autoAlpha: 0, duration: 0.65, ease: 'power2.in' });
});
