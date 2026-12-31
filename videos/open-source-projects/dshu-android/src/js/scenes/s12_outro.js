// 场景 12：结尾收束（Porcelain Studio 3D 亮棚双机与规格 → Obsidian Studio 深海鲸标地平线终章）
scene('outro', ({ root, s, c0 }) => {
  const world = h('div', 'world stage-3d', root);
  const cam = makeCamera(world);
  const D = window.DSHU_DATA;

  const t1 = T('z1'), t2 = T('z2'), t3 = T('z3'), t4 = T('z4'), t5 = T('z5'), t6 = T('z6');
  const tFlip = t3 - 0.32;

  // ============================================================================
  // 第一幕（z1–z2，Porcelain Studio）：官方 hero-light.webp 3D 悬浮实拍 + 设备要求铭牌
  // ============================================================================
  const act1 = h('div', 'abs on-light', world);
  px(act1, 0, 0, 1920, 960);

  const hlWrap = h('div', 'abs', act1);
  px(hlWrap, 96, 152, 1084, 624);
  const hLight = studioPlate('media/hero-light.webp', hlWrap, 0, 0, 1084, 624, {
    radius: 26, name: 'DSHU Android 亮棚双机实拍', bg: '#e6e8ec',
  });
  sweepSheen(hLight.wrap, 1084, 624, c0 + 0.35, 4.4, { radius: 26, alpha: 0.22, z: 24 });
  studioFloat3D(hLight.wrap, c0, tFlip + 0.2, { ry0: 3.8, ry1: -2.2, rx0: 1.2, rx1: -0.5, dy: 5, freq: 0.32 });

  const rSpec = h('div', 'abs', act1);
  px(rSpec, 1228, 174, 596, 580);
  brandLockup(rSpec, 0, 0, false, 1.0);
  textDiv(rSpec, 'for Android', 0, 82, 540, 74, { fs: 62, weight: 900, font: '"Inter"', color: '#2563eb', lh: 74, ls: '-1px' });

  const reqCards = [
    ['系统要求', D.androidMin, 'API Level 28 及以上'],
    ['芯片架构', D.abi,        '64 位 ARM 移动处理器'],
    ['空间建议', D.freeSpace,  '预留离线系统与工具链空间'],
  ].map(([k, v, ds], i) => {
    const c = h('div', 'abs surf-light', rSpec);
    px(c, 0, 190 + i * 124, 596, 104);
    textDiv(c, k, 28, 16, 160, 30, { fs: 22, weight: 600, color: '#525866' });
    textDiv(c, v, 28, 48, 250, 38, { fs: 30, weight: 800, font: '"Inter", "Mono"', color: '#0f1115', lh: 38 });
    textDiv(c, ds, 290, 36, 284, 34, { fs: 22, color: '#525866', align: 'right', lh: 34 });
    return c;
  });

  fadeIn(hlWrap, c0 + 0.05, { y: 18, s: 0.96, d: 0.55 });
  fadeIn(rSpec, c0 + 0.15, { x: 24, y: 0, d: 0.48 });
  reqCards.forEach((c, i) => fadeIn(c, t1 + 0.45 + i * 0.42, { y: 14, s: 0.95, d: 0.42, ease: 'back.out(1.6)' }));
  sfx('pop', t1, { g: 0.45 });
  sfx('tick', t2, { g: 0.45 });

  visFade(act1, c0 - 0.1, tFlip + 0.15, 0.24);

  // ============================================================================
  // 第二幕（z3–z6 + zT，Obsidian Studio 深海终章）：白鲸光轨与「更自由的，且便携的，探索未至之境」
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 1080);

  const mist = h('div', 'abs', act2);
  px(mist, -240, 120, 2400, 760);
  css(mist, {
    background: 'radial-gradient(960px 520px at 36% 48%, rgba(37,99,235,0.24) 0%, rgba(14,165,233,0.08) 46%, rgba(9,12,18,0) 74%)',
  });
  const mist2 = h('div', 'abs', act2);
  px(mist2, -240, 180, 2400, 700);
  css(mist2, {
    background: 'radial-gradient(840px 440px at 68% 54%, rgba(56,189,248,0.18) 0%, rgba(37,99,235,0.06) 44%, rgba(9,12,18,0) 72%)',
  });
  F((t) => {
    const u = clamp((t - tFlip) / Math.max(1, s.end - tFlip));
    mist.style.transform = `translateX(${lerp(-180, 260, u).toFixed(1)}px)`;
    mist2.style.transform = `translateX(${lerp(220, -200, u).toFixed(1)}px)`;
  });

  const logoWrap = h('div', 'abs', act2);
  px(logoWrap, 892, 168, 136, 136);
  appIcon(logoWrap, 0, 0, 136, 32);
  css(logoWrap, { boxShadow: '0 22px 58px rgba(0,0,0,0.68), 0 0 44px rgba(37,99,235,0.28)' });

  const finSvg = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;pointer-events:none' }, act2);
  const orbDrops = Array.from({ length: 8 }, (_, i) => ({
    el: svg('ellipse', { rx: 4.5, ry: 2.4, fill: '#7bb0ff', opacity: 0.65 }, finSvg),
    a0: i * Math.PI / 4, r: 96 + (i % 2) * 14,
  }));
  const arcPath = svg('path', {
    d: 'M 260 760 Q 960 660 1660 760',
    fill: 'none', stroke: '#6ea2ff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.85,
  }, finSvg);
  draw(arcPath, t4 + 0.15, 1.45);

  const devSil = svg('g', { opacity: 0 }, finSvg);
  svg('rect', { x: 890, y: 690, width: 92, height: 60, rx: 8, fill: '#111827', stroke: '#6ea2ff', 'stroke-width': 2.2 }, devSil);
  svg('rect', { x: 996, y: 698, width: 32, height: 52, rx: 6, fill: '#111827', stroke: '#4ade80', 'stroke-width': 2.2 }, devSil);
  fromTo(devSil, t5, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' });

  const sailDot = svg('circle', { cx: 260, cy: 760, r: 6.5, fill: '#93c5fd', opacity: 0 }, finSvg);
  F((t) => {
    const ang = (t - tFlip) * 0.72;
    for (const dp of orbDrops) {
      const a = dp.a0 + ang;
      const r = dp.r + Math.sin(t * 2.0 + dp.a0) * 5;
      const cx = 960 + Math.cos(a) * r, cy = 236 + Math.sin(a) * r;
      dp.el.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)})`);
    }
    if (t >= t4 + 0.2) {
      const u = ((t - t4 - 0.2) * 0.30) % 1;
      const x = (1 - u) * (1 - u) * 260 + 2 * (1 - u) * u * 960 + u * u * 1660;
      const y = (1 - u) * (1 - u) * 760 + 2 * (1 - u) * u * 660 + u * u * 760;
      sailDot.setAttribute('cx', x.toFixed(1));
      sailDot.setAttribute('cy', y.toFixed(1));
      sailDot.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));
    } else {
      sailDot.setAttribute('opacity', '0');
    }
  });

  const fBrand = textDiv(act2, 'DeepSeek Harness Uncensored', 260, 344, 1400, 62, {
    fs: 46, weight: 800, font: '"Inter"', color: '#f8fafc', align: 'center', lh: 62, ls: '-0.5px',
  });
  const fFree = textDiv(act2, '更自由的，', 260, 446, 700, 74, {
    fs: 58, weight: 800, color: '#f8fafc', align: 'right', lh: 74,
  });
  const fPort = textDiv(act2, '且便携的，', 964, 446, 700, 74, {
    fs: 58, weight: 800, color: '#6ea2ff', align: 'left', lh: 74,
  });
  const fExpl = textDiv(act2, '探索未至之境', 360, 548, 1200, 92, {
    fs: 78, weight: 900, color: '#ffffff', align: 'center', lh: 92, ls: '0.06em',
  });

  fadeIn(logoWrap, t3 - 0.15, { s: 0.88, y: 12, d: 0.55, ease: 'back.out(1.6)' });
  fadeIn(fBrand, t3, { y: 16, d: 0.5 });
  fadeIn(fFree,  t4, { y: 18, d: 0.5 });
  fadeIn(fPort,  t5, { y: 18, d: 0.5 });
  fadeIn(fExpl,  t6, { y: 22, s: 0.96, d: 0.6 });

  sfx('whoosh', tFlip, { g: 0.45 });
  sfx('chime', t4, { g: 0.42 });
  sfx('chime', t6 + 0.1, { g: 0.55 });

  visFade(act2, tFlip, s.end + 1, 0.28);

  camDrift(cam, s, -18);
});
