// 场景 05：02 三个面板（Obsidian Studio 暗调实拍 → 像素级原生文件浏览器 → 像素级多窗 fish 终端平板 → 共用主目录与重试容错）
scene('panels', ({ root, s, c0 }) => {
  const world = h('div', 'world stage-3d', root);
  const cam = makeCamera(world);

  const t1 = T('m1'), t2 = T('m2'), t3 = T('m3'), t4 = T('m4'), t5 = T('m5');
  const t6 = T('m6'), t7 = T('m7'), t8 = T('m8'), t9 = T('m9'), t10 = T('m10'), t11 = T('m11'), t12 = T('m12');
  const t13 = T('m13'), t14 = T('m14'), t15 = T('m15');
  const t16 = T('m16'), t17 = T('m17'), t18 = T('m18'), t19 = T('m19');

  // ============================================================================
  // 第一幕（m1–m5）：官方 three-panels.webp 全景 + 弹性滑行聚光与触控滑动手势
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  sceneHeader(act1, '02 · THREE PANELS', '顶部三标签：文件 · 开发 · 终端', 110, 22, 920, true);

  // 顶部右侧放大交互标签胶囊条（真实弹性滑动胶囊 + 标签 RGB 混色！）
  const topTabCard = h('div', 'abs surf-dark', act1);
  px(topTabCard, 1210, 32, 600, 74);
  topTabCard.dataset.name = '顶部三标签交互条';
  const topPill = h('div', 'abs', topTabCard);
  px(topPill, 214, 10, 172, 54);
  css(topPill, {
    backgroundImage: 'linear-gradient(180deg, #1b2f52 0%, #162542 100%)',
    border: '1.5px solid #3b82f6', borderRadius: '14px',
    boxShadow: '0 6px 20px rgba(37,99,235,0.28)',
  });
  const topTabNames = ['文件', '开发', '终端'];
  const topTabLbls = topTabNames.map((nm, i) => textDiv(topTabCard, nm, 32 + i * 182, 13, 172, 48, {
    fs: 27, weight: 700, align: 'center', color: i === 1 ? '#93c5fd' : '#9ba3b4', lh: 48,
  }));
  const topTabInd = h('div', 'abs', topTabCard);
  px(topTabInd, 250, 66, 100, 4.5);
  css(topTabInd, { background: '#6ea2ff', borderRadius: '3px' });

  // 棚拍柔光主光束
  const spotBeam = h('div', 'abs', act1);
  px(spotBeam, 220, 120, 760, 820);
  css(spotBeam, {
    background: 'radial-gradient(ellipse at 50% 48%, rgba(37,99,235,0.24) 0%, rgba(110,162,255,0.08) 44%, rgba(11,14,22,0) 72%)',
    pointerEvents: 'none',
  });

  // 官方实拍 three-panels.webp + 柔和玻璃扫光
  const trio = studioPlate('media/three-panels.webp', act1, 330, 192, 1260, 730, {
    seamless: true, radius: 22, name: '文件开发终端三联手机实拍',
  });
  sweepSheen(trio.wrap, 1260, 730, c0 + 0.5, 5.2, { radius: 22, alpha: 0.12, z: 24 });

  // 三台手机顶部架构角色标牌
  const badgeF = pillTag(act1, 'Android 原生文件', 500, 138, 246, 42, {
    bg: '#13261e', color: '#4ade80', border: 'rgba(74,222,128,0.45)', fs: 22, radius: 12,
  });
  const badgeD = pillTag(act1, 'WebView · 默认开发页', 824, 138, 272, 42, {
    bg: '#162542', color: '#7bb0ff', border: 'rgba(110,162,255,0.50)', fs: 22, radius: 12,
  });
  const badgeT = pillTag(act1, 'Android 原生终端', 1173, 138, 246, 42, {
    bg: '#13261e', color: '#4ade80', border: 'rgba(74,222,128,0.45)', fs: 22, radius: 12,
  });

  const phoneXs = [476, 813, 1149];
  const phoneVeils = phoneXs.map((rx) => {
    const v = h('div', 'abs', act1);
    px(v, rx, 222, 294, 634);
    css(v, {
      borderRadius: '34px',
      backgroundImage: 'linear-gradient(180deg, rgba(8,11,18,0.54) 0%, rgba(8,11,18,0.62) 100%)',
      opacity: 0, pointerEvents: 'none',
    });
    return v;
  });

  // 单一连续丝滑滑行的蓝绿聚焦外框（在三台手机之间平滑飞跃，绝不生硬闪烁！）
  const glideRing = h('div', 'abs', act1);
  px(glideRing, phoneXs[1], 222, 294, 634);
  glideRing.dataset.name = '聚焦手机滑行框';
  css(glideRing, {
    border: '3.5px solid #6ea2ff', borderRadius: '34px',
    boxShadow: '0 0 0 7px rgba(110,162,255,0.18), 0 0 36px rgba(37,99,235,0.28)',
    opacity: 0, visibility: 'hidden', pointerEvents: 'none',
  });

  // 滑动手势指示光环（m3 左右滑切时横跨三联手机）
  const swipeHand = h('div', 'abs', act1);
  px(swipeHand, 520, 480, 44, 44);
  css(swipeHand, {
    borderRadius: '50%', background: 'rgba(110,162,255,0.22)', border: '2.5px solid #7bb0ff',
    boxShadow: '0 0 22px rgba(110,162,255,0.75)', visibility: 'hidden', pointerEvents: 'none',
  });

  const kfFocus = [
    [t1,        1.0],
    [t2 - 0.1,  1.0],
    [t2 + 0.45, 0.0],
    [t2 + 1.55, 0.0],
    [t2 + 2.05, 1.0],
    [t2 + 3.05, 1.0],
    [t2 + 3.55, 2.0],
    [t3 + 0.40, 2.0],
    [t3 + 1.25, 0.0],
    [t3 + 2.05, 0.0],
    [t3 + 2.75, 1.0],
    [t4 + 2.2,  1.0],
    [t5 + 0.15, 0.0],
    [t5 + 1.35, 2.0],
    [t6,        2.0],
  ];
  const pillXs = [32, 214, 396];
  const indXs = [68, 250, 432];
  const beamXs = [243, 580, 916];

  F((t) => {
    const p = stepKeyframes(t, kfFocus, springU);
    const cp = clamp(p, 0, 2);
    const pillX = cp <= 1 ? lerp(pillXs[0], pillXs[1], cp) : lerp(pillXs[1], pillXs[2], cp - 1);
    const indX  = cp <= 1 ? lerp(indXs[0], indXs[1], cp)   : lerp(indXs[1], indXs[2], cp - 1);
    const ringX = cp <= 1 ? lerp(phoneXs[0], phoneXs[1], cp) : lerp(phoneXs[1], phoneXs[2], cp - 1);
    const bmX   = cp <= 1 ? lerp(beamXs[0], beamXs[1], cp) : lerp(beamXs[1], beamXs[2], cp - 1);

    topPill.style.left = pillX.toFixed(1) + 'px';
    topTabInd.style.left = indX.toFixed(1) + 'px';
    spotBeam.style.left = (bmX + Math.sin((t - s.start) * 1.15) * 34).toFixed(1) + 'px';
    topTabLbls.forEach((lb, idx) => {
      lb.style.color = mixHex('#9ba3b4', '#93c5fd', clamp(1 - Math.abs(cp - idx), 0, 1));
    });

    const spotA = clamp((t - (t1 + 0.5)) / 0.35) * (t < t6 ? 1 : 0);
    glideRing.style.visibility = spotA > 0.02 ? 'visible' : 'hidden';
    glideRing.style.opacity = spotA.toFixed(3);
    glideRing.style.left = ringX.toFixed(1) + 'px';
    const isNative = Math.abs(cp - 1) > 0.45;
    glideRing.style.borderColor = isNative ? '#4ade80' : '#6ea2ff';

    phoneVeils.forEach((v, idx) => {
      if (spotA < 0.02) { v.style.opacity = '0'; return; }
      const dist = clamp(Math.abs(cp - idx), 0, 1);
      const eff = (t >= t5 - 0.05) ? (idx === 1 ? 0.86 : 0.0) : dist * 0.86;
      v.style.opacity = (eff * spotA).toFixed(3);
    });

    if (t < t3 || t > t3 + 2.6) { swipeHand.style.visibility = 'hidden'; swipeHand.style.opacity = '0'; return; }
    const u = (t - t3) / 2.6;
    const sx = u < 0.5 ? lerp(1280, 610, ease.io3(u * 2)) : lerp(610, 955, ease.io3((u - 0.5) * 2));
    swipeHand.style.visibility = 'visible';
    swipeHand.style.left = (sx - 22).toFixed(1) + 'px';
    swipeHand.style.opacity = Math.sin(u * Math.PI).toFixed(3);
  });

  fadeIn(topTabCard, c0 + 0.2, { x: 20, y: 0, d: 0.45 });
  fadeIn(trio.wrap, c0 + 0.05, { y: 18, d: 0.55 });
  fadeIn(badgeD, t4, { y: -12, d: 0.42 });
  fadeIn(badgeF, t5, { y: -12, d: 0.42 });
  fadeIn(badgeT, t5 + 0.16, { y: -12, d: 0.42 });
  sfx('pop', t2, { g: 0.45 });
  sfx('whoosh', t3, { g: 0.42 });
  sfx('blip', t4, { g: 0.45 });
  sfx('pop', t5, { g: 0.48 });

  visFade(act1, c0 - 0.1, t6 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（m6–m12）：像素级原生文件浏览器手机（含三张快捷入口卡 + 滑动行高亮 + 底部菜单）+ 右侧多格式剧场
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  const ph = phoneMockup(act2, { x: 96, y: 84, w: 394, h: 836, dark: true, name: '原生文件页手机', sweepT0: t6 });
  const filesUI = dshuFilesUI(ph.screen, ph.w, ph.h, { dark: true });
  F((t) => {
    // 焦点行随旁白丝滑滑动：work(0) → server.py(2) → shot.webp(4) → demo-app(1)
    const rowPos = stepKeyframes(t, [
      [t6,        0],
      [t8 - 0.15, 0],
      [t8 + 0.30, 2],
      [t9 - 0.10, 2],
      [t9 + 0.35, 4],
      [t11 - 0.2, 4],
      [t11 + 0.2, 1],
    ], springU);
    const inMulti = t >= t10 && t < t11;
    filesUI.setFocus(rowPos, !inMulti && t >= t6 + 0.25);
    filesUI.setMulti(inMulti ? ease.out3(clamp((t - t10) / 0.38)) : 0, [2, 3, 4]);
    const menuU = t >= t11 ? springU(clamp((t - t11) / 0.48)) : 0;
    const menuAct = t >= t12 ? 1 : (t >= t11 + 0.35 ? 0 : -1);
    filesUI.setMenu(menuU, menuAct);
  });

  // 右侧多阶段预览剧场
  const rStage = h('div', 'abs', act2);
  px(rStage, 540, 84, 1280, 836);

  // 2A（m6–m8）：代码直接编辑（真实 tablet-yaml-editor.webp + 实时高亮编辑器）
  const subCode = h('div', 'abs surf-dark', rStage);
  px(subCode, 0, 0, 1280, 836);
  textDiv(subCode, '内置完整文件浏览器 · 代码直接编辑', 34, 26, 760, 40, { fs: 32, weight: 800, color: '#f8fafc' });
  pillTag(subCode, 'Sora CodeEditor · 语法高亮', 926, 24, 320, 42, {
    bg: '#162542', color: '#7bb0ff', border: 'rgba(110,162,255,0.42)', fs: 22, radius: 12, shadow: false,
  });

  const yamlFrame = h('div', 'abs', subCode);
  px(yamlFrame, 34, 92, 606, 396);
  css(yamlFrame, { borderRadius: '18px', overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.16)', boxShadow: '0 16px 38px rgba(0,0,0,0.45)' });
  cropImg('yamlTab', yamlFrame, 0, 0, 606, 396, 16, 'cover');
  sweepSheen(yamlFrame, 606, 396, t6 + 0.4, 4.4, { radius: 16, alpha: 0.14, z: 12 });

  const liveEd = h('div', 'abs', subCode);
  px(liveEd, 668, 92, 578, 396);
  css(liveEd, { background: '#0e1118', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px' });
  textDiv(liveEd, 'server.py   UTF-8', 24, 16, 400, 30, { fs: 22, font: '"Mono"', color: '#9ba3b4' });
  const edHi = h('div', 'abs', liveEd);
  px(edHi, 12, 210, 554, 44);
  css(edHi, { background: 'rgba(37,99,235,0.14)', borderLeft: '3px solid #6ea2ff', borderRadius: '6px' });
  [
    '<span style="color:#c084fc">from</span> http.server <span style="color:#c084fc">import</span> HTTPServer',
    '<span style="color:#c084fc">def</span> <span style="color:#6ea2ff">serve</span>(port=<span style="color:#facc15">8080</span>):',
    '  print(<span style="color:#4ade80">"Fedora 45 ready"</span>)',
  ].forEach((html, i) => {
    textDiv(liveEd, '', 24, 72 + i * 44, 530, 36, { html, fs: 23, font: '"Mono"', color: '#e2e8f0', lh: 36 });
  });
  const typedLine = textDiv(liveEd, '', 24, 214, 530, 36, { fs: 23, font: '"Mono"', color: '#e2e8f0', lh: 36 });
  typeText(typedLine, '  HTTPServer((<span style="color:#4ade80">"127.0.0.1"</span>, port)).serve()', t8, 22, { cursorUntil: t9 - 0.1 });

  const capStrip = h('div', 'abs surf-dark-2', subCode);
  px(capStrip, 34, 524, 1212, 274);
  textDiv(capStrip, '无需切换外部应用，一站完成浏览、编辑与项目操作', 30, 24, 900, 36, { fs: 27, weight: 700, color: '#f8fafc' });
  [
    ['code', '代码编辑', '行号与语法高亮', '#4ade80'],
    ['file', '文档预览', 'Markdown / PDF', '#6ea2ff'],
    ['film', '媒体播放', '图片 / 音视频直看', '#c084fc'],
    ['zip',  '归档管理', '多选压缩与解压', '#facc15'],
  ].forEach(([ic, nm, ds, col], i) => {
    const fc = h('div', 'abs', capStrip);
    px(fc, 30 + i * 292, 86, 274, 158);
    css(fc, { background: '#151923', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' });
    svgIcon(ic, fc, 22, 22, 30, col, 2);
    textDiv(fc, nm, 22, 68, 230, 34, { fs: 25, weight: 700, color: '#f8fafc' });
    textDiv(fc, ds, 22, 108, 230, 30, { fs: 22, color: '#9ba3b4' });
    fadeIn(fc, t6 + 0.35 + i * 0.16, { y: 12, s: 0.94, d: 0.4, ease: 'back.out(1.6)' });
  });

  // 2B（m9）：四格式直接预览（带实时滚动、翻页与视频波形）
  const subPrev = h('div', 'abs surf-dark', rStage);
  px(subPrev, 0, 0, 1280, 836);
  textDiv(subPrev, '四类常用内容直接内置预览查看', 34, 26, 760, 40, { fs: 32, weight: 800, color: '#f8fafc' });
  const pvCards = [
    { x: 34,  y: 94,  w: 594, h: 344, title: 'Markdown 渲染预览', tag: 'README.md', col: '#6ea2ff' },
    { x: 652, y: 94,  w: 594, h: 344, title: '图片高清查看',       tag: 'shot.webp', col: '#facc15' },
    { x: 34,  y: 462, w: 594, h: 344, title: 'PDF 多页浏览',       tag: 'spec.pdf',  col: '#f87171' },
    { x: 652, y: 462, w: 594, h: 344, title: '音视频直接播放',     tag: 'demo.mp4',  col: '#c084fc' },
  ];
  const pvWraps = pvCards.map((pc, i) => {
    const c = h('div', 'abs surf-dark-2', subPrev);
    px(c, pc.x, pc.y, pc.w, pc.h);
    textDiv(c, pc.title, 24, 18, 360, 34, { fs: 25, weight: 700, color: '#f8fafc' });
    pillTag(c, pc.tag, pc.w - 178, 16, 154, 34, { bg: '#131722', color: pc.col, border: 'rgba(255,255,255,0.14)', font: '"Mono"', fs: 22, radius: 9, shadow: false });
    fadeIn(c, t9 + i * 0.22, { y: 14, s: 0.96, d: 0.42 });
    return c;
  });
  textDiv(pvWraps[0], '# Fedora 45 环境说明', 24, 78, 540, 36, { fs: 26, weight: 700, color: '#93c5fd' });
  textDiv(pvWraps[0], '• 免 Root 离线展开全部开发工具链', 24, 130, 540, 32, { fs: 22, color: '#cbd5e1' });
  textDiv(pvWraps[0], '• 支持图文混排与代码块高亮渲染', 24, 174, 540, 32, { fs: 22, color: '#cbd5e1' });
  textDiv(pvWraps[0], '• Markwon 原生渲染引擎', 24, 218, 540, 32, { fs: 22, color: '#94a3b8' });

  const picPrev = studioPlate('media/tablet-keyboard-3d.webp', pvWraps[1], 24, 70, 546, 250, { radius: 12, name: '内置图片预览' });
  sweepSheen(picPrev.wrap, 546, 250, t9 + 0.3, 3.6, { radius: 12, alpha: 0.16, z: 12 });

  const pdfBox = h('div', 'abs', pvWraps[2]);
  px(pdfBox, 24, 72, 546, 248);
  css(pdfBox, { background: '#f8fafc', borderRadius: '12px' });
  textDiv(pdfBox, 'DSHU Android Architecture Spec', 24, 22, 480, 34, { fs: 24, weight: 700, color: '#0f1115' });
  for (let ln = 0; ln < 4; ln++) {
    const bar = h('div', 'abs', pdfBox);
    px(bar, 24, 76 + ln * 26, ln === 3 ? 320 : 480, 12);
    css(bar, { background: '#cbd5e1', borderRadius: '4px' });
  }
  const pdfPg = pillTag(pdfBox, '第 1 / 14 页', 372, 194, 152, 36, { dark: false, bg: '#1e293b', color: '#f8fafc', border: '#1e293b', fs: 22, radius: 10, shadow: false });

  const vidBox = h('div', 'abs', pvWraps[3]);
  px(vidBox, 24, 72, 546, 248);
  css(vidBox, { background: '#0b0f19', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.10)' });
  // 实时律动音频波形条
  const eqSvg = svg('svg', { viewBox: '0 0 546 160', width: 546, height: 160, style: 'position:absolute;left:0;top:18px;pointer-events:none' }, vidBox);
  const eqBars = Array.from({ length: 18 }, (_, i) => svg('rect', { x: 64 + i * 24, y: 60, width: 12, height: 40, rx: 6, fill: i % 2 === 0 ? '#c084fc' : '#6ea2ff', opacity: 0.72 }, eqSvg));
  const vTrk = h('div', 'abs', vidBox);
  px(vTrk, 24, 198, 498, 10);
  css(vTrk, { background: '#262d3d', borderRadius: '5px', overflow: 'hidden' });
  const vFill = h('div', 'abs', vTrk);
  px(vFill, 0, 0, 0, 10);
  css(vFill, { background: 'linear-gradient(90deg, #6ea2ff, #c084fc)' });
  const vTime = textDiv(vidBox, '00:12 / 00:48', 330, 214, 192, 26, { fs: 22, font: '"Mono"', color: '#cbd5e1', align: 'right', lh: 26 });
  F((t) => {
    const pg = Math.min(14, 1 + Math.floor(clamp((t - t9) / 4.0) * 5));
    pdfPg.textContent = `第 ${pg} / 14 页`;
    const u = clamp((t - t9) / 4.2);
    vFill.style.width = (lerp(0.20, 0.88, u) * 498).toFixed(1) + 'px';
    vTime.textContent = `00:${String(Math.round(lerp(9, 42, u))).padStart(2, '0')} / 00:48`;
    eqBars.forEach((b, i) => {
      const hh = 20 + 68 * Math.abs(Math.sin(t * 4.5 + i * 0.55));
      b.setAttribute('height', hh.toFixed(1));
      b.setAttribute('y', (88 - hh / 2).toFixed(1));
    });
  });

  // 2C（m10）：长按多选与压缩解压（带粒子汇聚入包动效）
  const subZip = h('div', 'abs surf-dark', rStage);
  px(subZip, 0, 0, 1280, 836);
  textDiv(subZip, '长按多选 · 一键压缩与解压', 34, 26, 760, 40, { fs: 32, weight: 800, color: '#f8fafc' });
  pillTag(subZip, '已选 3 项', 1076, 24, 170, 42, { bg: '#162542', color: '#7bb0ff', border: '#3b82f6', fs: 23, radius: 12, shadow: false });
  ['server.py (1.8 KB)', 'README.md (4.2 KB)', 'shot.webp (108 KB)'].forEach((nm, i) => {
    const it = h('div', 'abs surf-dark-2', subZip);
    px(it, 34, 120 + i * 114, 520, 90);
    css(it, { borderColor: '#6ea2ff' });
    svgIcon('check', it, 24, 30, 28, '#6ea2ff', 2.4);
    textDiv(it, nm, 68, 26, 420, 38, { fs: 25, font: '"Mono", "Sans SC"', color: '#f8fafc', lh: 38 });
  });
  const zipFlow = svg('svg', { viewBox: '0 0 1280 540', width: 1280, height: 540, style: 'position:absolute;left:0;top:110px;pointer-events:none' }, subZip);
  const zDots = [55, 169, 283].map((yy) => {
    svg('path', { d: `M 554 ${yy} C 620 ${yy} 620 198 680 198`, fill: 'none', stroke: 'rgba(110,162,255,0.45)', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, zipFlow);
    return { y0: yy, el: svg('circle', { cx: 554, cy: yy, r: 5.5, fill: '#6ea2ff' }, zipFlow) };
  });
  const zipTarget = h('div', 'abs', subZip);
  px(zipTarget, 680, 150, 560, 320);
  css(zipTarget, {
    background: 'linear-gradient(150deg, #1b2840 0%, #131926 100%)',
    border: '1.5px solid rgba(110,162,255,0.52)', borderRadius: '22px',
  });
  svgIcon('zip', zipTarget, 248, 42, 64, '#6ea2ff', 1.8);
  textDiv(zipTarget, 'release-pack.zip', 30, 128, 500, 40, { fs: 30, weight: 700, font: '"Mono"', color: '#f8fafc', align: 'center' });
  const zBarBg = h('div', 'abs', zipTarget);
  px(zBarBg, 56, 198, 448, 16);
  css(zBarBg, { background: '#0e131d', borderRadius: '8px', overflow: 'hidden' });
  const zBarFill = h('div', 'abs', zBarBg);
  px(zBarFill, 0, 0, 0, 16);
  css(zBarFill, { background: 'linear-gradient(90deg, #2563eb, #4ade80)' });
  textDiv(zipTarget, '支持 ZIP 打包与直接解压到当前目录', 30, 240, 500, 36, { fs: 23, color: '#9ba3b4', align: 'center' });
  F((t) => {
    const u = ease.out3(clamp((t - t10) / 1.8));
    zBarFill.style.width = (u * 448).toFixed(1) + 'px';
    zDots.forEach((d, idx) => {
      const pu = ((t * 0.8 + idx * 0.33) % 1 + 1) % 1;
      d.el.setAttribute('cx', lerp(554, 680, pu).toFixed(1));
      d.el.setAttribute('cy', lerp(d.y0, 198, ease.io2(pu)).toFixed(1));
      d.el.setAttribute('opacity', Math.sin(pu * Math.PI).toFixed(3));
    });
  });

  // 2D（m11–m12）：文件夹操作菜单（带真实触控光标点击与按钮弹性按压！）
  const subMenu = h('div', 'abs surf-dark', rStage);
  px(subMenu, 0, 0, 1280, 836);
  textDiv(subMenu, '文件夹操作菜单：一步打通工作区与终端', 34, 26, 860, 40, { fs: 32, weight: 800, color: '#f8fafc' });
  const folderHero = h('div', 'abs surf-dark-2', subMenu);
  px(folderHero, 34, 118, 520, 180);
  svgIcon('folder', folderHero, 32, 34, 48, '#6ea2ff', 1.8);
  textDiv(folderHero, '~/work/demo-app', 98, 30, 380, 38, { fs: 28, weight: 700, font: '"Mono"', color: '#f8fafc' });
  textDiv(folderHero, '包含 12 个文件 · Fedora 共享路径', 98, 76, 390, 32, { fs: 22, color: '#9ba3b4' });

  const menuCard = h('div', 'abs', subMenu);
  px(menuCard, 614, 118, 632, 430);
  css(menuCard, {
    background: '#1a1f2b', border: '1.5px solid rgba(255,255,255,0.14)', borderRadius: '22px',
    boxShadow: '0 28px 64px rgba(0,0,0,0.55)',
  });
  const mActRows = [
    ['layers', '设为工作区',       '立即切到开发页并在该目录开始对话', '#6ea2ff'],
    ['term',   '在此目录新建终端', '在当前路径打开独立 fish 终端窗口', '#4ade80'],
    ['zip',    '压缩为 ZIP 归档',  '保留目录结构导出分享',             '#9ba3b4'],
  ].map(([ic, nm, ds, col], i) => {
    const r = h('div', 'abs', menuCard);
    px(r, 24, 32 + i * 124, 584, 102);
    css(r, { background: '#222838', borderRadius: '16px', border: '1.5px solid rgba(255,255,255,0.08)' });
    svgIcon(ic, r, 24, 34, 32, col, 2);
    textDiv(r, nm, 76, 18, 480, 34, { fs: 27, weight: 700, color: '#f8fafc' });
    textDiv(r, ds, 76, 56, 480, 30, { fs: 22, color: '#9ba3b4' });
    return r;
  });
  pointerRig(menuCard, [
    { t: t11 + 0.05, x: 460, y: 120 },
    { t: t11 + 0.45, x: 480, y: 83, tap: true },
    { t: t12 + 0.25, x: 480, y: 207, tap: true },
  ], { color: '#6ea2ff', start: t11, end: t13 });
  F((t) => {
    const p0 = pressPulse(t, t11 + 0.45, 0.24), p1 = pressPulse(t, t12 + 0.25, 0.24);
    mActRows[0].style.borderColor = (t >= t11 + 0.35 && t < t12 + 0.15) ? '#6ea2ff' : 'rgba(255,255,255,0.08)';
    mActRows[0].style.background = (t >= t11 + 0.35 && t < t12 + 0.15) ? '#1a2c4d' : '#222838';
    mActRows[0].style.transform = `scale(${(1 - p0 * 0.03).toFixed(3)})`;
    mActRows[1].style.borderColor = (t >= t12 + 0.15) ? '#4ade80' : 'rgba(255,255,255,0.08)';
    mActRows[1].style.background = (t >= t12 + 0.15) ? '#153024' : '#222838';
    mActRows[1].style.transform = `scale(${(1 - p1 * 0.03).toFixed(3)})`;
  });

  visFade(subCode, t6 - 0.1, t9 - 0.05, 0.22);
  visFade(subPrev, t9 - 0.05, t10 - 0.05, 0.22);
  visFade(subZip,  t10 - 0.05, t11 - 0.05, 0.22);
  visFade(subMenu, t11 - 0.05, t13 - 0.05, 0.22);
  visFade(act2, t6 - 0.05, t13 - 0.05, 0.24);
  sfx('whoosh', t6, { g: 0.45 });
  sfx('blip', t9, { g: 0.45 });
  sfx('pop', t10, { g: 0.45 });
  sfx('pop', t11 + 0.45, { g: 0.48 });
  sfx('blip', t12 + 0.25, { g: 0.48 });

  // ============================================================================
  // 第三幕（m13–m15）：像素级多窗口原生 fish 终端平板（左侧窗口栏丝滑切换 3 个独立 PTY 进程！）
  // ============================================================================
  const act3 = h('div', 'abs', world);
  px(act3, 0, 0, 1920, 960);

  sceneHeader(act3, '02 · NATIVE FISH TERMINAL', '默认 fish Shell · 停在当前工作区 · 多窗口独立进程', 100, 40, 1720, true);

  // 左侧 CNC 旗舰暗色平板：像素级复刻 tablet-terminal.webp，含左侧 3 窗口列表实时切换！
  const tTab = tabletMockup(act3, { x: 100, y: 150, w: 1140, h: 742, dark: true, radius: 28, bezel: 12, name: '多窗口 fish 终端平板', sweepT0: t13 });
  const multiTerm = dshuTerminalUI(tTab.screen, tTab.w, tTab.h, {
    sidebar: true, title: '终端 1 · 构建', sub: '~/work/demo-app', fs: 14.5, lineH: 26, maxLines: 16,
    windows: [
      ['终端 1 · 构建', 'cargo build --release'],
      ['终端 2 · 服务', 'python3 server.py'],
      ['终端 3 · 系统', 'fastfetch · Fedora 45'],
    ],
  });
  const winBuffers = [
    [
      { t: '~/work/demo-app > echo $SHELL', c: '#93c5fd' },
      { t: '/usr/bin/fish (fish 4.9.3)', c: '#6ea2ff' },
      { t: '~/work/demo-app > cargo build --release', c: '#93c5fd' },
      { t: '   Compiling dshu-core v0.4.2', c: '#cbd5e1' },
      { t: '   Compiling pty-bridge v0.4.2', c: '#cbd5e1' },
      { t: '    Finished `release` target(s) in 8.42s', c: '#4ade80' },
    ],
    [
      { t: '~/work/demo-app > python3 server.py', c: '#93c5fd' },
      { t: 'Serving HTTP on 127.0.0.1 port 8080 ...', c: '#4ade80' },
      { t: '[10:53:04] GET /api/health   200 OK  (1.2ms)', c: '#cbd5e1' },
      { t: '[10:53:06] GET /api/sessions 200 OK  (3.8ms)', c: '#cbd5e1' },
      { t: '[10:53:09] POST /api/run     200 OK  (14.5ms)', c: '#86efac' },
    ],
    [
      { t: '~/work/demo-app > fastfetch --logo none', c: '#93c5fd' },
      { t: 'OS: Fedora Linux 45 (Container Image) aarch64', c: '#f8fafc' },
      { t: 'Kernel: Linux 6.17.0-PRoot-Distro', c: '#cbd5e1' },
      { t: 'Shell: fish 4.9.3', c: '#7bb0ff' },
      { t: 'Packages: 307 (rpm)  ·  Memory: 5.18 / 7.36 GiB', c: '#facc15' },
    ],
  ];
  const winTitles = ['终端 1 · 构建', '终端 2 · 服务', '终端 3 · 系统'];

  // 右侧：3 张实时独立进程状态卡（与平板左侧窗口栏同步高亮与进度前进）
  const rProcCards = [
    ['终端 1 · 构建', 'cargo build --release', '#6ea2ff'],
    ['终端 2 · 服务', 'python3 server.py :8080', '#4ade80'],
    ['终端 3 · 系统', 'fish 4.9.3 · Fedora 45', '#facc15'],
  ].map(([nm, cmd, col], i) => {
    const c = h('div', 'abs surf-dark', act3);
    px(c, 1284, 150 + i * 254, 536, 230);
    css(c, { borderLeft: '6px solid ' + col });
    textDiv(c, nm, 28, 22, 300, 36, { fs: 27, weight: 800, color: '#f8fafc' });
    pillTag(c, '独立 PTY', 384, 20, 128, 36, { bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.4)', fs: 22, radius: 10, shadow: false });
    textDiv(c, cmd, 28, 76, 480, 32, { fs: 23, font: '"Mono"', color: '#93c5fd' });
    textDiv(c, '切走窗口不杀进程，输出持续保留', 28, 120, 480, 30, { fs: 22, color: '#9ba3b4' });
    const bg = h('div', 'abs', c);
    px(bg, 28, 176, 480, 12);
    css(bg, { background: '#1e2432', borderRadius: '6px', overflow: 'hidden' });
    const fl = h('div', 'abs', bg);
    px(fl, 0, 0, 0, 12);
    css(fl, { background: col });
    fadeIn(c, t13 + i * 0.25, { x: 24, y: 0, d: 0.45 });
    return { c, fl, col };
  });

  F((t) => {
    const wPos = stepKeyframes(t, [
      [t13,        0],
      [t14 - 0.1,  0],
      [t14 + 0.45, 1],
      [t15 - 0.2,  1],
      [t15 + 0.35, 2],
    ], springU);
    const wIdx = Math.round(clamp(wPos, 0, 2));
    multiTerm.setActiveWin(clamp(wPos, 0, 2), winTitles[wIdx]);
    const buf = winBuffers[wIdx];
    const lineCount = Math.min(buf.length, Math.max(2, Math.floor(clamp((t - t13) / 3.2) * buf.length) + 2));
    multiTerm.setLines(buf.slice(0, lineCount));
    multiTerm.setCursor(lineCount, 4, (Math.floor(t * 2.5) % 2) === 0);

    const prog = clamp((t - t13) / Math.max(1, t16 - t13));
    rProcCards.forEach(({ c, fl, col }, i) => {
      fl.style.width = (lerp(0.22 + i * 0.08, 0.98, prog) * 480).toFixed(1) + 'px';
      c.style.borderColor = i === wIdx ? col : 'rgba(255,255,255,0.10)';
      c.style.transform = i === wIdx ? 'translateX(-8px)' : 'translateX(0px)';
    });
  });

  fadeIn(tTab.outer, t13, { y: 20, s: 0.97, d: 0.52 });
  visFade(act3, t13 - 0.05, t16 - 0.05, 0.24);
  sfx('whoosh', t13, { g: 0.45 });
  sfx('tick', t14, { g: 0.48 });
  sfx('tick', t15, { g: 0.48 });

  // ============================================================================
  // 第四幕（m16–m19）：共用 ~/work 主目录（带文件飞包连线）+ 开发页重试不中断后台进程
  // ============================================================================
  const act4 = h('div', 'abs', world);
  px(act4, 0, 0, 1920, 960);

  sceneHeader(act4, '02 · SHARED HOME & RESILIENCE', '三面板共用主目录 · 开发页重试不中断后台任务', 100, 44, 1720, true);

  // 连线与同步文件包粒子
  const syncSvg = svg('svg', { viewBox: '0 0 1920 560', width: 1920, height: 560, style: 'position:absolute;left:0;top:140px;pointer-events:none' }, act4);
  svg('line', { x1: 620, y1: 212, x2: 720, y2: 212, stroke: 'rgba(110,162,255,0.5)', 'stroke-width': 3.5, 'stroke-dasharray': '7 5' }, syncSvg);
  svg('line', { x1: 1200, y1: 212, x2: 1300, y2: 212, stroke: 'rgba(74,222,128,0.5)', 'stroke-width': 3.5, 'stroke-dasharray': '7 5' }, syncSvg);
  const pkt1 = svg('circle', { cx: 620, cy: 212, r: 7, fill: '#6ea2ff' }, syncSvg);
  const pkt2 = svg('circle', { cx: 1200, cy: 212, r: 7, fill: '#4ade80' }, syncSvg);

  const devCard = h('div', 'abs surf-dark', act4);
  px(devCard, 100, 174, 520, 356);
  textDiv(devCard, '开发页 · WebView', 28, 22, 320, 36, { fs: 27, weight: 700, color: '#6ea2ff' });
  const devStat = pillTag(devCard, '正常显示', 368, 20, 126, 36, { bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.4)', fs: 22, radius: 10, shadow: false });
  const devInfo = h('div', 'abs', devCard);
  px(devInfo, 28, 86, 464, 100);
  textDiv(devInfo, '智能体已写入 demo.py', 0, 6, 464, 34, { fs: 24, weight: 600, color: '#f8fafc' });
  textDiv(devInfo, '保存路径：~/work/demo.py', 0, 48, 464, 32, { fs: 22, font: '"Mono", "Sans SC"', color: '#9ba3b4' });

  const retryMask = h('div', 'abs', devCard);
  px(retryMask, 18, 76, 484, 260);
  css(retryMask, { background: '#1b1d26', border: '1.5px solid rgba(250,204,21,0.50)', borderRadius: '16px', visibility: 'hidden' });
  textDiv(retryMask, '开发页渲染已停止', 24, 46, 436, 36, { fs: 26, weight: 700, color: '#fde047', align: 'center' });
  textDiv(retryMask, '仅重新加载前端显示', 24, 92, 436, 32, { fs: 22, color: '#9ba3b4', align: 'center' });
  const retryBtn = pillTag(retryMask, '重试', 172, 158, 140, 48, { bg: '#2563eb', color: '#ffffff', border: '#60a5fa', fs: 25, radius: 14 });
  pointerRig(retryMask, [
    { t: t18 + 0.35, x: 332, y: 224 },
    { t: t18 + 0.90, x: 288, y: 192, tap: true },
  ], { color: '#93c5fd', start: t18 + 0.25, end: t18 + 1.45 });

  const homeNode = h('div', 'abs', act4);
  px(homeNode, 720, 214, 480, 276);
  css(homeNode, {
    background: 'linear-gradient(150deg, #172642 0%, #111827 100%)',
    border: '1.5px solid rgba(110,162,255,0.54)', borderRadius: '22px',
    boxShadow: '0 22px 54px rgba(0,0,0,0.5)',
  });
  svgIcon('folder', homeNode, 214, 34, 52, '#6ea2ff', 1.9);
  textDiv(homeNode, '共用主目录 ~/work', 24, 106, 432, 38, { fs: 28, weight: 800, color: '#f8fafc', align: 'center' });
  pillTag(homeNode, 'demo.py', 154, 170, 172, 46, {
    bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.48)', font: '"Mono"', fs: 24, radius: 12, shadow: false,
  });

  const runCard = h('div', 'abs surf-dark', act4);
  px(runCard, 1300, 174, 520, 356);
  textDiv(runCard, '原生终端 · 独立 PTY', 28, 22, 320, 36, { fs: 27, weight: 700, color: '#4ade80' });
  const runPre = h('div', 'abs', runCard);
  px(runPre, 28, 92, 464, 220);
  css(runPre, { font: '500 22px/40px "Mono", "Sans SC"', color: '#e2e8f0', whiteSpace: 'pre-wrap' });

  const bgBar = h('div', 'abs surf-dark', act4);
  px(bgBar, 100, 584, 1720, 290);
  css(bgBar, { borderColor: 'rgba(74,222,128,0.40)' });
  textDiv(bgBar, '后台本机服务与终端进程（独立于 WebView）', 34, 28, 860, 38, { fs: 28, weight: 700, color: '#f8fafc' });
  pillTag(bgBar, '重试期间持续运行', 1430, 26, 256, 40, { bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.45)', fs: 23, radius: 12, shadow: false });
  textDiv(bgBar, 'RuntimeService 前台服务 · cargo build --release · 2 个 fish 终端活跃', 34, 88, 1300, 34, { fs: 24, font: '"Mono", "Sans SC"', color: '#9ba3b4' });
  const bgTrk = h('div', 'abs', bgBar);
  px(bgTrk, 34, 160, 1510, 24);
  css(bgTrk, { background: '#1e2432', borderRadius: '12px', overflow: 'hidden' });
  const bgFill = h('div', 'abs', bgTrk);
  px(bgFill, 0, 0, 0, 24);
  css(bgFill, { background: 'linear-gradient(90deg, #2563eb, #4ade80)' });
  const bgPct = textDiv(bgBar, '38%', 1564, 152, 120, 38, { fs: 28, weight: 800, font: '"Inter"', color: '#4ade80', align: 'right', lh: 38 });

  F((t) => {
    const frozen = t >= t18 && t < t19 + 0.35;
    retryMask.style.visibility = frozen ? 'visible' : 'hidden';
    devInfo.style.visibility = frozen ? 'hidden' : 'visible';
    devStat.textContent = frozen ? '正在重载' : '正常显示';
    devStat.style.color = frozen ? '#fde047' : '#4ade80';
    const rp = pressPulse(t, t18 + 0.90, 0.24);
    retryBtn.style.transform = `scale(${(1 - rp * 0.08).toFixed(3)})`;

    if (t < t17) runPre.textContent = '~/work > _';
    else if (t < t17 + 0.9) runPre.textContent = '~/work > python3 demo.py';
    else runPre.textContent = '~/work > python3 demo.py\nFedora 45 OK\nExit code: 0';

    const u = clamp((t - t16) / Math.max(1, s.end - t16));
    const pct = lerp(0.32, 0.98, u);
    bgFill.style.width = (pct * 1510).toFixed(1) + 'px';
    bgPct.textContent = Math.round(pct * 100) + '%';

    const p1 = ((t * 0.85) % 1 + 1) % 1;
    const p2 = ((t * 0.85 + 0.45) % 1 + 1) % 1;
    pkt1.setAttribute('cx', lerp(620, 720, p1).toFixed(1));
    pkt1.setAttribute('opacity', Math.sin(p1 * Math.PI).toFixed(3));
    pkt2.setAttribute('cx', lerp(1200, 1300, p2).toFixed(1));
    pkt2.setAttribute('opacity', Math.sin(p2 * Math.PI).toFixed(3));
  });

  visFade(act4, t16 - 0.05, s.end + 1, 0.24);
  fadeIn(devCard, t16, { x: -18, y: 0, d: 0.45 });
  fadeIn(homeNode, t16 + 0.12, { s: 0.94, y: 0, d: 0.45 });
  fadeIn(runCard, t17 - 0.2, { x: 18, y: 0, d: 0.45 });
  fadeIn(bgBar, t18 - 0.3, { y: 20, d: 0.45 });
  sfx('whoosh', t16, { g: 0.45 });
  sfx('blip', t17 + 0.6, { g: 0.48, p: 0.35 });
  sfx('pop', t18 + 0.9, { g: 0.5, p: -0.3 });
  sfx('chime', t19 + 0.2, { g: 0.45 });

  camDrift(cam, s, 26);
});
