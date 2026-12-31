// 场景 01：开场。应用自带的欢迎动画在真机身上放完，墨满的那一刻棚面同时转暗；随后三套界面从三个方向进场。
// 欢迎动画原速 7.6 秒，这里压到 5.1 秒，让「墨满」落在 o3（DSHU 正式加入……）开口处
scene('open', ({ root, s }) => {
  makeCamera(root);
  const burst = T('o3') - 0.02, fan = T('o4') - 0.12, end = s.end + 0.6;
  ST.look(0, 'light'); ST.look(burst - 0.05, 'dark', 0.42);

  const hero = ST.device('phone', { to: end, order: 3 }).pose({ x: 960, y: 1600, s: 1.05, rx: 16, z: 0, lift: 150 });
  hero.move(0.05, { y: 482, rx: 0, lift: 90 }, 1.25, 'land');
  hero.play(0, 'welcome', { map: [[0.55, 0.1], [burst, 7.62], [burst + 1.6, 9.1]] });
  // 墨满：手机让到右侧，标题从左侧出来
  hero.move(burst + 0.28, { x: 1385 }, 1.15, 'io5');

  const title = h('div', 'abs', root); px(title, 168, 356, 900, 330); title.dataset.name = '片头标题';
  const l1 = h('div', 'abs', title, 'DSHU'), l2 = h('div', 'abs', title, 'for Android');
  px(l1, 0, 0, 900, 140); px(l2, 0, 142, 900, 140);
  for (const e of [l1, l2]) css(e, { font: '700 124px/140px "Inter"', letterSpacing: '-0.03em', color: '#f5f7fb', whiteSpace: 'nowrap' });
  for (const [e, d] of [[l1, 0], [l2, 0.09]]) {
    tl.fromTo(e, { autoAlpha: 0, x: -56 }, { autoAlpha: 1, x: 0, duration: 0.75, ease: 'power4.out', immediateRender: true }, burst + 0.72 + d);
    tl.to(e, { autoAlpha: 0, x: -44, duration: 0.34, ease: 'power2.in' }, fan - 0.3 + d * 0.5);
  }

  const cap = (n) => { const i = new Image(); const p = new Promise((r, j) => { i.onload = r; i.onerror = () => j(new Error('缺图 ' + n)); }); i.src = `media/cap/${n}.png`; (window.PENDING = window.PENDING || []).push(p); return i; };
  const pad = cap('padd'), land = cap('ld_dev2'), term = cap('ld_term2'), up = cap('pd_dev'), upTerm = cap('pd_term'), turn = (im) => (g) => { g.translate(0, 2400); g.rotate(-Math.PI / 2); g.drawImage(im, 0, 0, 2400, 1080); };
  // 三套界面：平板自上、横屏手机自左、竖屏手机换位到右；进场路线都不穿过字幕
  hero.move(fan, { x: 1560, y: 482, s: 1.0 }, 1.05, 'io5');
  const g0 = T('o6') - 0.5;
  hero.play(fan + 0.16, (g) => g.drawImage(up, 0, 0, 1080, 2400), { x: 0.45 });
  ST.device('tablet', { from: fan - 0.1, to: g0 + 0.9, order: 1 }).pose({ x: 640, y: -420, s: 0.71, rx: -24, lift: 220 }).move(fan + 0.08, { y: 338, rx: 0, lift: 90 }, 1.25, 'land').move(g0, { y: -460, rx: -18 }, 0.8, 'in').play(0, (g) => g.drawImage(pad, 0, 0, 2560, 1600));
  ST.device('phone', { from: fan - 0.1, to: g0 + 0.9, order: 2 }).pose({ x: -420, y: 802, s: 0.66, rz: 90, ry: 24, lift: 220 }).move(fan + 0.34, { x: 640, ry: 0, lift: 90 }, 1.2, 'land').move(g0 + 0.06, { x: -460, ry: 18 }, 0.8, 'in').play(0, turn(land)).play(T('o5') + 0.15, turn(term), { x: 0.45 });
  hero.play(T('o5') + 1.35, (g) => g.drawImage(upTerm, 0, 0, 1080, 2400), { x: 0.45 }); sfx('blip', T('o5') + 0.15, { g: 0.35 }); sfx('blip', T('o5') + 1.35, { g: 0.35, p: 0.3 });

  // 下载、首次启动、登录：左侧交代动作，手机里放对应的真实录像
  hero.move(g0 + 0.1, { x: 1385, s: 1.05 }, 0.95, 'io5');
  const g1 = T('o6') + 0.1, g2 = T('o7') - 0.1, g3 = T('o8') - 0.1, g4 = T('o8', '直接') - 0.1, g5 = T('o9') - 0.05;
  say(root, 'GitHub Releases', 170, 322, { size: 34, weight: 600, color: 'var(--ac)', in: g1, out: g2 - 0.16, w: 800 });
  mono(root, 'DSHU-2026.12.31.0-android-arm64.apk', 170, 388, { size: 38, color: 'var(--fg)', in: g1 + 0.1, out: g2 - 0.12, w: 960 });
  const bar = h('div', 'abs', root), fill = h('div', 'abs', bar), dl0 = T('o6', '下载'), dl1 = g2 - 0.42; px(bar, 172, 482, 760, 10); px(fill, 0, 0, 760, 10); bar.dataset.name = '下载进度'; css(bar, { borderRadius: '5px', background: 'rgba(255,255,255,.14)', overflow: 'hidden' }); css(fill, { borderRadius: '5px', background: '#5b93ff', transformOrigin: '0 50%' });
  fromTo(bar, g1 + 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); fromTo(fill, dl0, { scaleX: 0 }, { scaleX: 1, duration: dl1 - dl0, ease: 'power1.inOut' }); to(bar, g2 - 0.14, { autoAlpha: 0, duration: 0.25 });
  mono(root, '772 MiB', 172, 520, { size: 32, color: 'var(--dim)', in: g1 + 0.25, out: g2 - 0.08, w: 400 }); sfx('pop', g1, { g: 0.45 }); sfx('blip', dl1, { g: 0.4, p: 0.3 });
  say(root, '首次启动', 170, 372, { size: 76, weight: 700, in: g2 + 0.3, out: g3 + 0.05, w: 800 }); say(root, '离线展开系统和工具，一般 2 到 5 分钟（画面已加速）', 172, 486, { size: 32, weight: 500, color: 'var(--dim)', in: g2 + 0.4, out: g3 + 0.1, w: 900 });
  hero.play(g2, 'boot', { x: 0.4, map: [[g2, 0.1], [g3 - 0.75, 9.4]] }).play(g3 - 0.75, 'bootend', { x: 0.25, map: [[g3 - 0.75, 9.4], [g3 + 0.05, 10.9]] }).play(g3, 'welcome', { x: 0.4, map: [[g3, 10.75], [g3 + 0.9, 12.2]] });
  tag(0.6, 'rec'); tag(g1, 'sim'); tag(g2 + 0.2, 'rec');
  const lg = [[g4, 4.55], [g4 + 1.0, 6.0], [g5, 9]]; hero.play(g4, 'login', { x: 0.4, map: lg }); sfx('whoosh', g4, { g: 0.45 });
  ST.lens([0, 28, 360, 220], { from: g4, to: end, order: 8 }).pose({ x: -700, y: 470, s: 2.4, lift: 150 }).move(g4 + 0.1, { x: 610 }, 1.0, 'land').play(0, 'login', { map: lg, pan: (t) => [0, lerp(28, 348, ease.io3(clamp((t - g4 - 1.15) / 0.95))), 360, 220] }).move(g5 - 0.05, { x: -700 }, 0.7, 'in');
  hero.move(g5 - 0.05, { x: 960 }, 1.0, 'io5');
  hero.play(g5, (g) => g.drawImage(up, 0, 0, 1080, 2400), { x: 0.45 }); sfx('pop', g5, { g: 0.45 });

});
