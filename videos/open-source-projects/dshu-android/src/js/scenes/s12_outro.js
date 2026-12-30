// 结尾：明亮实拍双机与设备要求徽章 -> 墨青深色舞台白鲸徽标与青色光轨（自由 / 便携 / 探索未至之境）。
scene('outro', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 20);

  // ── 前半段：明亮 README 实拍舞台 ──
  const lightLayer = h('div', 'abs', world);
  px(lightLayer, 0, 0, 1920, 1080);
  brandLockup(lightLayer, 130, 62, 1.0, false, false);

  const tb = tabletMockup(lightLayer, { x: 126, y: 146, w: 972, h: 648, name: '结尾平板' });
  cropImg('homeTablet', tb.screen, 0, 0, tb.w, tb.h);
  const ph = phoneMockup(lightLayer, { x: 994, y: 166, w: 380, h: 760, cam: false, name: '结尾手机' });
  cropImg('homePortrait', ph.screen, 0, 0, ph.w, ph.h);

  const ringT = h('div', 'abs', lightLayer);
  px(ringT, 114, 134, 996, 672);
  css(ringT, { border: '5px solid rgba(37,99,235,0)', borderRadius: '42px', background: 'transparent' });

  const b1 = pillTag(lightLayer, 'Android 9+', 1460, 330, 330, 84, { bg: '#ffffff', color: '#0f172a', border: '#bfdbfe', fs: 38, font: '"Inter"', radius: 42 });
  const b2 = pillTag(lightLayer, 'arm64-v8a', 1460, 442, 330, 84, { bg: '#eff6ff', color: '#1d4ed8', border: '#2563eb', fs: 36, font: '"Mono"', radius: 42 });
  textDiv(lightLayer, '设备要求', 1460, 266, 330, 40, { fs: 26, weight: 700, align: 'center', color: '#475569' });
  const dCap = pillTag(lightLayer, '手机与平板 · 一套 Fedora 45', 128, 846, 700, 58, { bg: '#ffffff', color: '#334155', border: '#cbd5e1', fs: 25, radius: 29, shadow: false });

  fadeIn(tb.outer, c0 + 0.1, { y: 30, d: 0.7 });
  fadeIn(ph.outer, c0 + 0.24, { y: 36, d: 0.7 });
  fadeIn(dCap, T('z1') - 0.1, { y: 16, d: 0.45 });
  slam(b1, T('z1'), { from: 1.18, d: 0.45 });
  slam(b2, T('z2'), { from: 1.18, d: 0.45 });
  fromTo(ringT, T('z2'), { borderColor: 'rgba(37,99,235,0)' }, { borderColor: 'rgba(37,99,235,0.65)', duration: 0.5 , immediateRender: false });
  sfx('pop', T('z1') + 0.1, { p: 0.3, g: 0.7 });
  sfx('pop', T('z2') + 0.1, { p: 0.3, g: 0.7 });
  sfx('chime', T('z2') + 0.4, { p: 0.25, g: 0.6 });

  // ── 后半段（z3 起）：墨青深色舞台与白鲸光轨（独立全屏层置于 world 之上，镜头漂移不影响满屏覆盖）──
  const darkStage = h('div', 'abs', root);
  px(darkStage, 0, 0, 1920, 1080);
  css(darkStage, {
    zIndex: 5,
    backgroundColor: '#0b1220',
    backgroundImage: 'radial-gradient(900px 620px at 50% 36%, rgba(20,184,166,0.22) 0%, rgba(37,99,235,0.14) 36%, rgba(11,18,32,0) 74%)',
  });

  const tZ3 = T('z3'), tZ4 = T('z4'), tZ5 = T('z5'), tZ6 = T('z6'), tZT = T('zT');
  fadeOut(lightLayer, tZ3 - 0.42, { d: 0.32 });
  vanish(lightLayer, tZ3 - 0.07);
  fromTo(darkStage, tZ3 - 0.04, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.75, ease: 'power2.out' });
  sfx('riser', tZ3 - 1.2, { g: 0.45 });

  const aurora = h('div', 'abs', darkStage);
  px(aurora, 120, 20, 1680, 860);
  css(aurora, {
    borderRadius: '50%', pointerEvents: 'none', opacity: '0',
    background: 'radial-gradient(closest-side, rgba(45,212,191,0.26), rgba(37,99,235,0.14) 56%, rgba(45,212,191,0) 100%)',
  });
  const halo = svg('svg', { viewBox: '0 0 700 700', width: 760, height: 760, style: 'position:absolute;left:580px;top:-10px;display:block' }, darkStage);
  const rA = svg('circle', { cx: 350, cy: 300, r: 210, fill: 'none', stroke: '#2dd4bf', 'stroke-width': 2, opacity: 0.22 }, halo);
  const rB = svg('circle', { cx: 350, cy: 300, r: 275, fill: 'none', stroke: '#38bdf8', 'stroke-width': 1.5, opacity: 0.16 }, halo);
  svg('circle', { cx: 350, cy: 300, r: 335, fill: 'none', stroke: '#2dd4bf', 'stroke-width': 1.5, 'stroke-dasharray': '6 14', opacity: 0.14 }, halo);

  const brandTag = textDiv(darkStage, 'DSHU FOR ANDROID', 0, 122, 1920, 40, { fs: 26, weight: 700, color: '#5eead4', font: '"Inter"', align: 'center' });
  const whaleMain = whaleGlyph(darkStage, 860, 186, 200, '#ffffff');
  const title = textDiv(darkStage, 'DeepSeek Harness Uncensored', 0, 358, 1920, 76, { fs: 56, weight: 800, color: '#ffffff', font: '"Inter", "Sans SC"', align: 'center' });

  fromTo(brandTag, tZ3 + 0.15, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 });
  fromTo(whaleMain, tZ3 + 0.25, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.7 });
  fromTo(title, tZ3 + 0.4, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8 });

  // z4「更自由的」：青色光轨舒展点亮（停顿留白期间光晕低频呼吸）
  const trailSvg = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;pointer-events:none' }, darkStage);
  const freeTrail = svg('path', { d: 'M 420 646 C 720 548, 1200 548, 1500 646', fill: 'none', stroke: '#2dd4bf', 'stroke-width': 4, opacity: 0.65, 'stroke-linecap': 'round' }, trailSvg);
  draw(freeTrail, tZ3 + 0.55, Math.max(0.8, (tZ5 + 0.2) - (tZ3 + 0.55)));

  // z5「且便携的」：手机 + 平板线框小图标轻轻托起
  const devPair = h('div', 'abs', darkStage);
  px(devPair, 860, 668, 200, 120);
  const dSvg = svg('svg', { viewBox: '0 0 200 120', width: 200, height: 120, style: 'display:block' }, devPair);
  svg('rect', { x: 30, y: 22, width: 64, height: 94, rx: 12, fill: '#0b1220', stroke: '#7dd3fc', 'stroke-width': 3 }, dSvg);
  svg('rect', { x: 40, y: 36, width: 44, height: 66, rx: 5, fill: '#155e75' }, dSvg);
  svg('rect', { x: 102, y: 12, width: 88, height: 64, rx: 10, fill: '#0b1220', stroke: '#5eead4', 'stroke-width': 3 }, dSvg);
  svg('rect', { x: 112, y: 22, width: 68, height: 44, rx: 4, fill: '#115e59' }, dSvg);
  slide(devPair, tZ5, { y: 40, d: 0.7 });
  sfx('blip', tZ5 + 0.2, { g: 0.55 });

  // z6「探索未至之境」：白鲸剪影沿弧线游出并拉出青色光轨；在 zT 前停稳，留足 ≥1 秒稳态收尾
  const whalePathD = 'M 500 836 C 880 760, 1280 830, 1590 800';
  const wTrailBg = svg('path', { d: whalePathD, fill: 'none', stroke: 'rgba(45,212,191,0.20)', 'stroke-width': 10, 'stroke-linecap': 'round' }, trailSvg);
  const wTrail = svg('path', { d: whalePathD, fill: 'none', stroke: '#2dd4bf', 'stroke-width': 6, 'stroke-linecap': 'round' }, trailSvg);
  const wLen = wTrail.getTotalLength();
  wTrail.style.strokeDasharray = wLen + ' ' + wLen;
  wTrailBg.style.opacity = '0';
  wTrail.style.opacity = '0';
  const swimW = 146;
  const swimWhale = whaleGlyph(darkStage, 420, 800, swimW, '#ffffff');
  css(swimWhale, { visibility: 'hidden', opacity: '0', transformOrigin: '50% 50%' });
  const swimStart = tZ6 - 0.05, swimEnd = Math.min(tZT - 0.08, tZ6 + 1.1);

  css(halo, { transformOrigin: '380px 326px' });
  F((t) => {
    const aSpan = Math.max(0.6, (tZ6 + 0.4) - (tZ3 - 0.3));
    const au = clamp((t - (tZ3 - 0.3)) / aSpan, 0, 1);
    const aEnv = Math.sin(clamp((t - (tZ3 - 0.3)) / 0.9, 0, 1) * Math.PI / 2) * (1 - clamp((t - (tZ6 - 0.2)) / 0.6, 0, 1));
    aurora.style.opacity = (0.95 * aEnv).toFixed(3);
    aurora.style.transform = `translateX(${(-180 + 360 * au).toFixed(1)}px)`;
    const g = ease.io3(clamp((t - tZ3) / Math.max(0.6, tZ6 - tZ3)));
    halo.style.transform = `scale(${(0.96 + 0.1 * g).toFixed(4)})`;
    const vis = t >= swimStart;
    swimWhale.style.visibility = vis ? 'visible' : 'hidden';
    swimWhale.style.opacity = vis ? '1' : '0';
    wTrailBg.style.opacity = vis ? '1' : '0';
    wTrail.style.opacity = vis ? '1' : '0';
    rA.setAttribute('opacity', (0.2 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2.2))).toFixed(3));
    rB.setAttribute('opacity', (0.14 + 0.1 * (0.5 + 0.5 * Math.sin(t * 1.8 + 1.2))).toFixed(3));
    if (!vis) { wTrail.style.strokeDashoffset = wLen.toFixed(1); return; }
    const u = ease.out3(clamp((t - swimStart) / Math.max(0.2, swimEnd - swimStart)));
    const pt = wTrail.getPointAtLength(u * wLen);
    const pt2 = wTrail.getPointAtLength(Math.min(wLen, u * wLen + 2));
    const ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
    swimWhale.style.left = (pt.x - swimW / 2).toFixed(1) + 'px';
    swimWhale.style.top = (pt.y - 46).toFixed(1) + 'px';
    swimWhale.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    wTrail.style.strokeDashoffset = (wLen * (1 - u)).toFixed(1);
  });
  sfx('riser', tZ6 - 1.2, { g: 0.4 });
  sfx('chime', tZ6 + 0.2, { g: 0.7 });
});
