// 开场：981 Star 逼近 1K 小目标 + 一个月 11 个正式版 / 10 次版本更新总时间链条。
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'def');

  // ── Act 1（o1–o3）：大标志 + 标题 + GitHub Star 卡片 ──
  const hero = h('div', 'abs', world);
  px(hero, 0, 0, 1920, 960);

  const logoWrap = h('div', 'abs', hero);
  px(logoWrap, 130, 180, 310, 310);
  logoWrap.dataset.name = 'DSHU 标志';
  shadowPlate(logoWrap, 310, true, '0 36px 86px rgba(10,16,32,.46), 0 0 90px rgba(37,99,235,.22)');
  logoDark(310, logoWrap);

  const ttl = h('div', 'abs', hero);
  px(ttl, 494, 178, 1300);
  ttl.innerHTML =
    '<div style="font:800 66px/1.1 Inter;letter-spacing:-1px;color:var(--ink)">DeepSeek Harness <span style="display:inline-block;background:var(--blue);color:#fff;padding:2px 16px;border-radius:10px;font-size:52px;letter-spacing:3px;vertical-align:4px">UNCENSORED</span></div>' +
    '<div class="dateRow" style="margin-top:20px;font:600 28px/1.3 Inter,Sans SC;color:#4a5160">2026.11.23 首发 → 2026.12.25 满月更新汇总</div>';

  // GitHub 仓库与 Star 进度卡片
  const starCard = h('div', 'card3d', hero);
  px(starCard, 494, 356, 1276, 336);
  starCard.dataset.name = 'GitHub Star 进度卡';
  css(starCard, { padding: '32px 42px' });
  starCard.innerHTML =
    `<div style="display:flex;align-items:center;gap:16px;font-size:32px">` +
      `${LOGO.github(44)}<span class="av"></span>` +
      `<span style="color:#5c626e">Water-Run /</span><b>deepseek-harness-uncensored</b>` +
      `<span class="chip" style="margin-left:auto;background:#e8efff;color:#1d4ed8;font-weight:700">GPL-3.0-or-later</span>` +
    `</div>` +
    `<div style="display:flex;align-items:baseline;gap:28px;margin-top:34px">` +
      `<div style="display:inline-flex;align-items:center;gap:14px;color:#d97706">` +
        `<span style="width:54px;height:54px;display:inline-flex;align-items:center;justify-content:center">${icon('star', 'style="width:52px;height:52px"')}</span>` +
        `<span class="scnt" style="font:800 84px/1 Inter;color:var(--ink);font-variant-numeric:tabular-nums">0</span>` +
        `<span style="font:700 32px Inter;color:#525863">Stars</span>` +
      `</div>` +
      `<div style="margin-left:auto;text-align:right">` +
        `<div style="font:700 28px Inter,Sans SC;color:#1d4ed8">1K Star 小目标 · 98.1%</div>` +
        `<div style="font:500 23px Sans SC;color:#525863;margin-top:4px">237 Forks · 22,258 次安装包下载</div>` +
      `</div>` +
    `</div>` +
    `<div style="margin-top:26px;height:18px;border-radius:9px;background:#e7ebf3;overflow:hidden;position:relative">` +
      `<div class="sbar" style="height:100%;width:0%;border-radius:9px;background:linear-gradient(90deg,#2563EB,#3b82f6,#f59e0b)"></div>` +
    `</div>`;
  rasterImg(starCard.querySelector('.av'), 'design/assets/water-run-avatar.jpg', 44, { borderRadius: '50%', boxShadow: '0 0 0 1px rgba(31,35,41,.16)' });

  const disc = h('div', 'abs', world);
  css(disc, { left: '0', right: '0', top: '872px', textAlign: 'center', zIndex: 10 });
  disc.innerHTML = '<span style="display:inline-block;background:rgba(16,20,28,.88);color:#e5e9f2;font-size:23px;padding:7px 22px;border-radius:12px;box-shadow:0 0 0 1px rgba(255,255,255,.12)">动画页面 UI 按代码模拟渲染，真实页面截图参照 README</span>';

  // 开场第 0 帧即动起来
  rise3d(logoWrap, s.start, { rx: 10, ry: -16, z: 260, y: 16, d: 0.95 });
  fromTo(logoWrap, s.start + 0.95, { rotationY: 0, transformPerspective: P3 }, { rotationY: 8, duration: Math.max(1.5, T('o4') - s.start - 1.2), ease: 'sine.inOut', immediateRender: false });
  fadeIn(ttl, s.start + 0.25, { y: 18, d: 0.55 });
  rise3d(starCard, T('o1b') + 0.15, { rx: 16, z: 320, y: 26, d: 0.75 });
  sfx('whoosh', T('o1b') + 0.15, { g: 0.45 });
  fadeIn(disc, T('o1b') + 0.5, { y: 10, d: 0.45 });

  // o2–o3：Star 数字滚动到 981，进度条冲到 98.1%
  const tStar = T('o2') - 0.1;
  const tStarDur = Math.max(1.0, Tend('o2') - tStar);
  countTo(starCard.querySelector('.scnt'), 0, 981, tStar, tStarDur);
  fromTo(starCard.querySelector('.sbar'), tStar, { width: '0%' }, { width: '98.1%', duration: Math.max(1.4, Tend('o3') - tStar - 0.2), ease: 'power3.out' });
  sfx('chime', Tend('o2') - 0.25, { g: 0.55 });

  // ── Act 2（o4–o6）：上收成顶栏 + 11 个正式版 / 10 次更新主时间链条 ──
  const tChain = T('o4') - 0.42;
  sink3d(hero, tChain, { d: 0.36 });

  const topBar = h('div', 'card3d', world);
  px(topBar, 84, 58, 1752, 108);
  css(topBar, { padding: '0 34px', display: 'flex', alignItems: 'center', gap: '20px', borderRadius: '20px' });
  topBar.innerHTML =
    `${whale(48, '#1f2329')}` +
    `<span style="font:800 32px Inter">DeepSeek Harness</span>` +
    `<span class="tag u" style="background:#2563EB;color:#fff;font-size:24px;padding:5px 12px">UNCENSORED</span>` +
    `<span style="color:#525863;font-size:25px;margin-left:10px">2026.11.23 → 2026.12.25 · 满月更新总览</span>` +
    `<span class="chip" style="margin-left:auto;background:#fef3c7;color:#92400e;font-weight:700">${icon('star', 'style="width:20px;height:20px;color:#d97706"')} 981 Stars</span>` +
    `<span class="chip" style="background:#dbeafe;color:#1d4ed8;font-weight:700">379 次提交</span>`;
  fadeIn(topBar, tChain + 0.42, { y: -18, d: 0.45 });

  const rels = [
    ['11.23.0', '首发'],
    ['11.24.3', '换社区核'],
    ['11.28.0', '记忆转正'],
    ['11.29.0', 'REA 6.10'],
    ['12.05.0', 'PS 保护'],
    ['12.07.0', '随包Kuna'],
    ['12.12.2', 'Seep库'],
    ['12.15.4', '黑化安装'],
    ['12.16.2', '1.8换代'],
    ['12.19.0', 'REA 7.2'],
    ['12.25.0', '最新正式'],
  ];
  const tSpan0 = T('o4') + 0.35;
  const tSpan1 = Tend('o5') - 0.1;
  const chain = makeChain(world, {
    x: 84, y: 204, w: 1752, h: 438,
    title: 'DSHU 正式版发布时间链',
    badge: '11 个正式版 · 10 次版本更新',
    icon: 'clock',
    color: MC.def,
    dark: true,
    staggerLabels: true,
    padX: 78,
    railY: 164,
    nodeW: 152,
    startT: tSpan0,
    endT: tSpan1,
    nodes: rels.map(([ver, sub], i) => ({ ver, sub, star: i === 0 || i === rels.length - 1 })),
  });
  rise3d(chain.el, tChain + 0.42, { rx: 14, z: 320, y: 28, d: 0.65 });
  sfx('whoosh', tChain + 0.42, { g: 0.5 });

  // o6：四个主题预览胶囊依次落位
  const topics = [
    ['破甲内核 · dsh-purge Community', MC.sec, 'shield'],
    ['上游内核 · DSH 0.3.0-rc.5', MC.def, 'chip'],
    ['逆向 · REA 7.2 + Kuna + 知识库', MC.rev, 'code'],
    ['样式与交互 · 黑化动画与更新中心', MC.wri, 'sliders'],
  ];
  const tRow = T('o6') - 0.1;
  topics.forEach(([txt, col, ic], i) => {
    const c = h('div', 'card3d', world);
    px(c, 84 + i * 444, 682, 420, 148);
    css(c, { padding: '22px 24px', borderTop: `6px solid ${col}`, borderRadius: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '10px' });
    c.innerHTML = `<div style="display:flex;align-items:center;gap:10px;color:${col};font-weight:700;font-size:23px">${icon(ic)}<span>更新板块 0${i + 1}</span></div><div style="font:700 25px/1.35 Sans SC;color:var(--ink)">${txt}</div>`;
    rise3d(c, tRow + i * 0.14, { rx: 16, z: 220, y: 20, d: 0.52 });
    sfx('pop', tRow + i * 0.14, { g: 0.45, p: lerp(-0.35, 0.35, i / 3) });
  });

  // 全片第 0 帧保证 Act 2 元素隐藏（防 t=0 残留）
  F((t) => {
    if (t < tChain + 0.38) {
      topBar.style.visibility = 'hidden';
      chain.el.style.visibility = 'hidden';
    }
  });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(s.start + 0.2, tChain - 0.1, 1),
    [tChain, { x: 960 }, 0.5, { sfx: false }],
    drift(tChain + 0.6, s.end, -1),
  ]);
});
