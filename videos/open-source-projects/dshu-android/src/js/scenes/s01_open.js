// 场景 01：开场（Obsidian Studio 暗调实拍主视觉 + 3D 影棚微悬浮与玻璃扫光）
// 官方黑底白鲸与 360° 墨滴动态启幕，引出 2026.12.30.0 版本与 3D 悬浮质感 hero-dark.webp 双机工作台。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world stage-3d', root);
  const cam = makeCamera(world);
  const D = window.DSHU_DATA;

  // 双层动态影棚柔光晕（持续缓慢呼吸漂移，杜绝静态底板感）
  const halo1 = h('div', 'abs', world);
  px(halo1, 700, 50, 1180, 860);
  css(halo1, {
    background: 'radial-gradient(ellipse at 52% 48%, rgba(37,99,235,0.22) 0%, rgba(110,162,255,0.06) 44%, rgba(11,14,22,0) 72%)',
    borderRadius: '50%', pointerEvents: 'none',
  });
  const halo2 = h('div', 'abs', world);
  px(halo2, 40, 260, 760, 620);
  css(halo2, {
    background: 'radial-gradient(ellipse at 45% 50%, rgba(56,189,248,0.11) 0%, rgba(11,14,22,0) 70%)',
    borderRadius: '50%', pointerEvents: 'none',
  });
  F((t) => {
    const u = clamp((t - s.start) / Math.max(1, s.end - s.start));
    halo1.style.transform = `translate(${lerp(-38, 42, u).toFixed(1)}px, ${Math.sin(t * 0.7).toFixed(1) * 14}px)`;
    halo2.style.transform = `translate(${lerp(24, -28, u).toFixed(1)}px, ${Math.cos(t * 0.6).toFixed(1) * 12}px)`;
  });

  // 左侧品牌与主标题列
  const iconBox = h('div', 'abs', world);
  px(iconBox, 112, 138, 86, 86);
  iconBox.dataset.name = 'DSHU 官方图标';
  appIcon(iconBox, 0, 0, 86, 20);
  css(iconBox, { boxShadow: '0 16px 38px rgba(0,0,0,0.58), 0 0 28px rgba(37,99,235,0.22)' });

  // 围绕图标的 360° 墨滴动态轨道（复现官方墨滴启动语汇）
  const dropSvg = svg('svg', { viewBox: '-76 -76 152 152', width: 162, height: 162, style: 'position:absolute;left:74px;top:100px;overflow:visible;pointer-events:none' }, world);
  const drops = Array.from({ length: 8 }, (_, i) => ({
    el: svg('ellipse', { rx: 4.0, ry: 2.1, fill: '#7bb0ff', opacity: 0.7 }, dropSvg),
    a0: i * Math.PI / 4, r: 58 + (i % 2) * 10,
  }));
  F((t) => {
    const ang = (t - s.start) * 0.85;
    for (const dp of drops) {
      const a = dp.a0 + ang;
      const r = dp.r + Math.sin(t * 2.2 + dp.a0) * 4;
      const cx = Math.cos(a) * r, cy = Math.sin(a) * r;
      dp.el.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)})`);
      dp.el.setAttribute('opacity', (0.30 + 0.55 * (0.5 + 0.5 * Math.sin(a * 2 + t))).toFixed(2));
    }
  });

  const brand = brandLockup(world, 220, 148, true, 1.0);
  const h1 = textDiv(world, '现已支持', 112, 294, 560, 96, { fs: 76, weight: 800, color: '#f8fafc', lh: 90 });
  const h2 = textDiv(world, 'Android', 108, 392, 580, 124, { fs: 112, weight: 900, font: '"Inter"', color: '#6ea2ff', lh: 116, ls: '-2px' });

  const accentBar = h('div', 'abs', world);
  px(accentBar, 114, 536, 156, 6);
  css(accentBar, { background: 'linear-gradient(90deg, #2563eb, #6ea2ff, #38bdf8)', borderRadius: '3px', transformOrigin: '0 50%' });

  const verBadge = pillTag(world, '版本 ' + D.version, 112, 574, 296, 50, {
    bg: '#161e2e', color: '#93c5fd', border: 'rgba(110,162,255,0.44)', font: '"Mono", "Sans SC"', fs: 25, radius: 12,
  });

  const sub1 = pillTag(world, 'Fedora 45 · 免 Root', 112, 654, 274, 48, {
    bg: '#151a24', color: '#cbd5e1', border: 'rgba(255,255,255,0.14)', fs: 23, radius: 12,
  });
  const sub2 = pillTag(world, '三面板 · 三套 UI', 402, 654, 240, 48, {
    bg: '#151a24', color: '#cbd5e1', border: 'rgba(255,255,255,0.14)', fs: 23, radius: 12,
  });

  const slogan = textDiv(world, '更自由 · 更便携 · 探索未至之境', 112, 748, 580, 42, {
    fs: 28, weight: 600, color: '#94a3b8', lh: 42,
  });

  // 右侧官方实拍棚图 hero-dark.webp（含 3D 影棚微悬浮透视 + 动态玻璃扫光！）
  const heroWrap = h('div', 'abs', world);
  px(heroWrap, 744, 152, 1084, 624);
  const hero = studioPlate('media/hero-dark.webp', heroWrap, 0, 0, 1084, 624, {
    radius: 26, name: 'DSHU Android 实拍双机工作台', bg: '#202226',
  });
  css(hero.wrap, {
    boxShadow: '0 44px 96px -20px rgba(0,0,0,0.82), 0 0 0 1px rgba(255,255,255,0.11)',
  });
  sweepSheen(hero.wrap, 1084, 624, c0 + 0.6, 4.8, { radius: 26, alpha: 0.16, z: 30 });
  studioFloat3D(hero.wrap, c0, s.end, { ry0: -4.8, ry1: 2.6, rx0: 1.6, rx1: -0.7, dy: 6, freq: 0.28 });

  // 实拍图下方设备状态注脚（带实时脉动绿灯）
  const footBar = h('div', 'abs', world);
  px(footBar, 744, 804, 1084, 52);
  const fDot = h('div', 'abs', footBar);
  px(fDot, 4, 20, 10, 10);
  css(fDot, { borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 12px rgba(74,222,128,0.75)' });
  F((t) => {
    const p = 0.65 + 0.35 * Math.sin(t * 4.2);
    fDot.style.opacity = p.toFixed(2);
    fDot.style.transform = `scale(${(0.9 + 0.22 * p).toFixed(2)})`;
  });
  textDiv(footBar, '平板工作台 + 手机原生终端 · 本机 PRoot Fedora 45 独立运行', 28, 6, 980, 38, {
    fs: 25, weight: 500, color: '#9ba3b4', lh: 38,
  });

  // 时序编排：带回弹手感的错落入场
  const t1 = T('o1'), t2 = T('o2'), t3 = T('o3'), t4 = T('o4'), t5 = T('o5');
  fadeIn(iconBox, c0, { y: 16, s: 0.88, d: 0.52, ease: 'back.out(1.6)' });
  fadeIn(brand, t1, { x: -20, y: 0, d: 0.48 });
  fadeIn(heroWrap, t1 + 0.2, { x: 46, y: 0, s: 0.96, d: 0.85, ease: 'power3.out' });
  sfx('pop', c0 + 0.05, { g: 0.45, p: -0.4 });

  fadeIn(verBadge, t2, { y: 16, s: 0.94, d: 0.46, ease: 'back.out(1.6)' });
  fadeIn(h1, t2 + 0.5, { y: 22, d: 0.48 });
  sfx('tick', t2, { g: 0.5, p: -0.4 });

  fadeIn(h2, t3 - 0.1, { y: 26, s: 0.95, d: 0.55, ease: 'power3.out' });
  fromTo(accentBar, t3 + 0.16, { scaleX: 0.02, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.55, ease: 'power3.out' });
  sfx('thud', t3, { g: 0.55, p: 0.2 });

  fadeIn(sub1, t4, { y: 16, s: 0.94, d: 0.45, ease: 'back.out(1.6)' });
  fadeIn(sub2, t4 + 0.18, { y: 16, s: 0.94, d: 0.45, ease: 'back.out(1.6)' });
  fadeIn(footBar, t4 + 0.25, { y: 12, d: 0.48 });
  sfx('blip', t4 + 0.1, { g: 0.45 });

  fadeIn(slogan, t5, { y: 14, d: 0.52 });
  sfx('chime', t5 + 0.2, { g: 0.42 });

  camDrift(cam, s, 28);
});
