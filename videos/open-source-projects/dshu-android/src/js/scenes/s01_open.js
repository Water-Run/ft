// 场景 01：开场（Obsidian Studio 暗调实拍主视觉）
// 以官方黑底白鲸与 360° 墨滴启幕，引出 2026.12.30.0 版本与 hero-dark.webp 实拍双机工作台。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const D = window.DSHU_DATA;

  // 背景极细微建筑光晕与地平线
  const halo = h('div', 'abs', world);
  px(halo, 760, 80, 1120, 820);
  css(halo, {
    background: 'radial-gradient(ellipse at 54% 48%, rgba(37,99,235,0.16) 0%, rgba(110,162,255,0.05) 42%, rgba(11,14,22,0) 72%)',
    borderRadius: '50%',
  });
  F((t) => {
    const u = clamp((t - s.start) / Math.max(1, s.end - s.start));
    halo.style.transform = `translateX(${lerp(-24, 24, u).toFixed(1)}px)`;
  });

  // 左侧品牌与主标题列
  const iconBox = h('div', 'abs', world);
  px(iconBox, 112, 138, 86, 86);
  iconBox.dataset.name = 'DSHU 官方图标';
  appIcon(iconBox, 0, 0, 86, 20);
  css(iconBox, { boxShadow: '0 16px 36px rgba(0,0,0,0.55)' });

  // 围绕图标的微弱墨滴轨道（呼应官方 360° 墨滴启动，纯函数平滑运转）
  const dropSvg = svg('svg', { viewBox: '-70 -70 140 140', width: 150, height: 150, style: 'position:absolute;left:80px;top:106px;overflow:visible;pointer-events:none' }, world);
  const drops = Array.from({ length: 6 }, (_, i) => ({
    el: svg('ellipse', { rx: 3.6, ry: 2.0, fill: '#7bb0ff', opacity: 0.65 }, dropSvg),
    a0: i * Math.PI / 3, r: 58 + (i % 2) * 8,
  }));
  F((t) => {
    const ang = (t - s.start) * 0.55;
    for (const dp of drops) {
      const a = dp.a0 + ang;
      const cx = Math.cos(a) * dp.r, cy = Math.sin(a) * dp.r;
      dp.el.setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)})`);
      dp.el.setAttribute('opacity', (0.28 + 0.42 * (0.5 + 0.5 * Math.sin(a * 2))).toFixed(2));
    }
  });

  const brand = brandLockup(world, 220, 148, true, 1.0);
  const h1 = textDiv(world, '现已支持', 112, 294, 560, 96, { fs: 76, weight: 800, color: '#f8fafc', lh: 90 });
  const h2 = textDiv(world, 'Android', 108, 392, 580, 124, { fs: 112, weight: 900, font: '"Inter"', color: '#6ea2ff', lh: 116, ls: '-2px' });

  const accentBar = h('div', 'abs', world);
  px(accentBar, 114, 536, 132, 6);
  css(accentBar, { background: 'linear-gradient(90deg, #2563eb, #6ea2ff)', borderRadius: '3px', transformOrigin: '0 50%' });

  const verBadge = pillTag(world, '版本 ' + D.version, 112, 574, 290, 50, {
    bg: '#161e2e', color: '#93c5fd', border: 'rgba(110,162,255,0.40)', font: '"Mono", "Sans SC"', fs: 25, radius: 12,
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

  // 右侧官方实拍棚图 hero-dark.webp（2240×1290 -> 1068×615，原图精致机身与暗调棚拍光影完整呈现）
  const hero = studioPlate('media/hero-dark.webp', world, 744, 152, 1084, 624, {
    radius: 26, name: 'DSHU Android 实拍双机工作台', bg: '#202226',
  });
  css(hero.wrap, {
    boxShadow: '0 40px 90px -20px rgba(0,0,0,0.78), 0 0 0 1px rgba(255,255,255,0.10)',
  });

  // 实拍图下方一行精炼设备注脚（不与底部字幕区重叠，y=808）
  const footBar = h('div', 'abs', world);
  px(footBar, 744, 804, 1084, 52);
  const fDot = h('div', 'abs', footBar);
  px(fDot, 4, 20, 10, 10);
  css(fDot, { borderRadius: '50%', background: '#4ade80' });
  textDiv(footBar, '平板工作台 + 手机原生终端 · 本机 PRoot Fedora 45 独立运行', 28, 6, 980, 38, {
    fs: 25, weight: 500, color: '#9ba3b4', lh: 38,
  });

  // 时序编排：开场前两秒即呈现双机实拍主视觉与品牌标，版本与主标题紧跟落位
  const t1 = T('o1'), t2 = T('o2'), t3 = T('o3'), t4 = T('o4'), t5 = T('o5');
  fadeIn(iconBox, c0, { y: 14, s: 0.92, d: 0.5 });
  fadeIn(brand, t1, { x: -18, y: 0, d: 0.5 });
  fadeIn(hero.wrap, t1 + 0.25, { x: 42, y: 0, s: 0.97, d: 0.9, ease: 'power3.out' });
  sfx('pop', c0 + 0.05, { g: 0.45, p: -0.4 });

  fadeIn(verBadge, t2, { y: 14, d: 0.48 });
  fadeIn(h1, t2 + 0.55, { y: 20, d: 0.5 });
  sfx('tick', t2, { g: 0.5, p: -0.4 });

  fadeIn(h2, t3 - 0.1, { y: 24, d: 0.55 });
  fromTo(accentBar, t3 + 0.18, { scaleX: 0.02, autoAlpha: 0 }, { scaleX: 1, autoAlpha: 1, duration: 0.55, ease: 'power3.out' });
  sfx('thud', t3, { g: 0.55, p: 0.2 });

  fadeIn(sub1, t4, { y: 16, d: 0.45 });
  fadeIn(sub2, t4 + 0.18, { y: 16, d: 0.45 });
  fadeIn(footBar, t4 + 0.25, { y: 12, d: 0.5 });
  sfx('blip', t4 + 0.1, { g: 0.45 });

  fadeIn(slogan, t5, { y: 14, d: 0.55 });
  sfx('chime', t5 + 0.2, { g: 0.4 });

  camDrift(cam, s, 26);
});
