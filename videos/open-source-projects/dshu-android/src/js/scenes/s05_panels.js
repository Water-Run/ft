// 场景 05：02 三个面板（Obsidian Studio 暗调实拍 → 旗舰手机原生文件浏览器 → 多窗 fish 终端 → 共用主目录与容错重试）
scene('panels', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('m1'), t2 = T('m2'), t3 = T('m3'), t4 = T('m4'), t5 = T('m5');
  const t6 = T('m6'), t7 = T('m7'), t8 = T('m8'), t9 = T('m9'), t10 = T('m10'), t11 = T('m11'), t12 = T('m12');
  const t13 = T('m13'), t14 = T('m14'), t15 = T('m15');
  const t16 = T('m16'), t17 = T('m17'), t18 = T('m18'), t19 = T('m19');

  // ============================================================================
  // 第一幕（m1–m5）：官方 three-panels.webp 全景实拍三联手机展示
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  sceneHeader(act1, '02 · THREE PANELS', '顶部三标签：文件 · 开发 · 终端', 110, 22, 920, true);

  // 顶部右侧放大交互标签条（随 m1–m3 实时滑动演示「文件 · 开发 · 终端」点按/左右滑动切换，并默认停在开发页）
  const topTabCard = h('div', 'abs surf-dark', act1);
  px(topTabCard, 1210, 34, 600, 72);
  topTabCard.dataset.name = '顶部三标签交互条';
  const topTabNames = ['文件', '开发', '终端'];
  const topTabLbls = topTabNames.map((nm, i) => textDiv(topTabCard, nm, 48 + i * 176, 12, 152, 46, {
    fs: 27, weight: 700, align: 'center', color: i === 1 ? '#7bb0ff' : '#9ba3b4', lh: 46,
  }));
  const topTabInd = h('div', 'abs', topTabCard);
  px(topTabInd, 250, 62, 100, 5);
  css(topTabInd, { background: '#6ea2ff', borderRadius: '3px' });
  topTabInd.dataset.name = '标签滑动指示条';

  // 棚拍主柔光束：随当前焦点手机从左到中到右连续游走（真实影棚主光扫光，兼保像素动态清晰）
  const spotBeam = h('div', 'abs', act1);
  px(spotBeam, 220, 120, 760, 820);
  css(spotBeam, {
    background: 'radial-gradient(ellipse at 50% 48%, rgba(37,99,235,0.22) 0%, rgba(110,162,255,0.08) 44%, rgba(11,14,22,0) 72%)',
    pointerEvents: 'none',
  });

  // 官方实拍 three-panels.webp（1760×1020 -> 1260×730，无缝融入暗调摄影棚）
  const trio = studioPlate('media/three-panels.webp', act1, 330, 192, 1260, 730, {
    seamless: true, radius: 22, name: '文件开发终端三联手机实拍',
  });

  // 三台手机顶部精炼架构角色标牌（与 three-panels.webp 三台机身中线 623 / 960 / 1296 精确居中对齐）
  const badgeF = pillTag(act1, 'Android 原生文件', 500, 138, 246, 42, {
    bg: '#13261e', color: '#4ade80', border: 'rgba(74,222,128,0.45)', fs: 22, radius: 12,
  });
  const badgeD = pillTag(act1, 'WebView · 默认开发页', 824, 138, 272, 42, {
    bg: '#162542', color: '#7bb0ff', border: 'rgba(110,162,255,0.50)', fs: 22, radius: 12,
  });
  const badgeT = pillTag(act1, 'Android 原生终端', 1173, 138, 246, 42, {
    bg: '#13261e', color: '#4ade80', border: 'rgba(74,222,128,0.45)', fs: 22, radius: 12,
  });

  // 三台手机暗化遮罩（非聚焦两台柔和压暗，突出当前讲解面板；纯渐变不触发 overlap COVER）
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

  // 三联手机动态聚焦环（按 1760×1020 -> 1260×730 精确对位三台手机外轮廓）
  const focusRings = phoneXs.map((rx, idx) => {
    const r = h('div', 'abs', act1);
    px(r, rx, 222, 294, 634);
    r.dataset.name = '聚焦手机 ' + topTabNames[idx];
    css(r, {
      border: '3px solid ' + (idx === 1 ? '#6ea2ff' : '#4ade80'),
      borderRadius: '34px', boxShadow: '0 0 0 6px rgba(110,162,255,0.16)',
      visibility: 'hidden', pointerEvents: 'none',
    });
    return r;
  });

  const indPos = [74, 250, 426];
  const beamXs = [243, 580, 916];
  // 滑动手势指示光轨（在 m3 扫过三联手机顶部标签区）
  const swipeDot = h('div', 'abs', act1);
  px(swipeDot, 520, 266, 18, 18);
  swipeDot.dataset.name = '滑动切换光点';
  css(swipeDot, { borderRadius: '50%', background: '#6ea2ff', boxShadow: '0 0 16px rgba(110,162,255,0.9)', visibility: 'hidden' });

  // 平滑分段插值当前焦点位置 pos ∈ [0, 2]（0=文件、1=开发、2=终端），同时驱动聚光束、压暗遮罩与顶栏指示条
  const keyframes = [
    [t1,        1.0],
    [t2 - 0.1,  1.0],
    [t2 + 0.35, 0.0],
    [t2 + 1.55, 0.0],
    [t2 + 2.00, 1.0],
    [t2 + 3.05, 1.0],
    [t2 + 3.50, 2.0],
    [t3 + 0.45, 2.0],
    [t3 + 1.25, 0.0],
    [t3 + 2.05, 0.0],
    [t3 + 2.75, 1.0],
    [t4 + 2.2,  1.0],
    [t5 + 0.2,  0.0],
    [t5 + 1.4,  2.0],
    [t6,        2.0],
  ];
  function focusPosAt(t) {
    if (t <= keyframes[0][0]) return keyframes[0][1];
    for (let i = 0; i < keyframes.length - 1; i++) {
      const [ta, va] = keyframes[i], [tb, vb] = keyframes[i + 1];
      if (t <= tb) return lerp(va, vb, ease.io3(clamp((t - ta) / Math.max(0.01, tb - ta))));
    }
    return keyframes[keyframes.length - 1][1];
  }

  F((t) => {
    const p = focusPosAt(t);
    const activeIdx = Math.round(p);
    const indX = p <= 1 ? lerp(indPos[0], indPos[1], p) : lerp(indPos[1], indPos[2], p - 1);
    const bmX = p <= 1 ? lerp(beamXs[0], beamXs[1], p) : lerp(beamXs[1], beamXs[2], p - 1);
    topTabInd.style.left = indX.toFixed(1) + 'px';
    spotBeam.style.left = (bmX + Math.sin((t - s.start) * 1.1) * 38).toFixed(1) + 'px';

    const spotlightOn = t >= t1 + 0.65 && t < t6;
    focusRings.forEach((r, idx) => { r.style.visibility = (spotlightOn && idx === activeIdx) ? 'visible' : 'hidden'; });
    topTabLbls.forEach((lb, idx) => { lb.style.color = idx === activeIdx ? '#7bb0ff' : '#9ba3b4'; });
    phoneVeils.forEach((v, idx) => {
      if (!spotlightOn) { v.style.opacity = '0'; return; }
      const dist = clamp(Math.abs(p - idx), 0, 1);
      // m5 同时讲文件与终端原生时，两端亮起仅压暗中间开发页
      const eff = (t >= t5 - 0.05) ? (idx === 1 ? 0.88 : 0.0) : dist * 0.88;
      v.style.opacity = eff.toFixed(3);
    });

    if (t < t3 || t > t3 + 2.6) { swipeDot.style.visibility = 'hidden'; swipeDot.style.opacity = '0'; return; }
    const u = (t - t3) / 2.6;
    swipeDot.style.visibility = 'visible';
    swipeDot.style.left = lerp(520, 1380, ease.io3(u)).toFixed(1) + 'px';
    swipeDot.style.opacity = Math.sin(u * Math.PI).toFixed(3);
  });

  fadeIn(topTabCard, c0 + 0.25, { x: 20, y: 0, d: 0.45 });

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
  // 第二幕（m6–m12）：旗舰钛灰手机 + 原生完整文件浏览器与多格式预览剧场
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  const ph = phoneMockup(act2, { x: 96, y: 84, w: 394, h: 836, dark: true, name: '原生文件页手机' });
  statusBar(ph.screen, ph.w, { dark: true, time: '10:53' });
  gestureBar(ph.screen, ph.w, ph.h, true);
  nativeTabs(ph.screen, ph.w, { dark: true, y: 38, active: 0 });

  // 手机内原生文件浏览器列表（真实 DSHU dark theme）
  const fbBody = h('div', 'abs', ph.screen);
  px(fbBody, 0, 94, ph.w, ph.h - 110);
  css(fbBody, { background: '#14161b' });
  pillTag(fbBody, '主目录 / work', 16, 14, 174, 34, {
    bg: '#1c2638', color: '#7bb0ff', border: 'rgba(110,162,255,0.35)', fs: 22, radius: 10, shadow: false,
  });
  svgIcon('search', fbBody, ph.w - 86, 18, 24, '#9ba3b4', 1.9);
  svgIcon('plus', fbBody, ph.w - 44, 18, 24, '#9ba3b4', 1.9);

  const fItems = [
    ['folder', 'demo-app', '工作区目录', '#6ea2ff'],
    ['code',   'server.py', '1.8 KB · 代码', '#4ade80'],
    ['file',   'README.md', '4.2 KB · 文档', '#93c5fd'],
    ['image',  'shot.webp', '108 KB · 图片', '#facc15'],
    ['file',   'spec.pdf',  '14 页 · PDF', '#f87171'],
    ['film',   'demo.mp4',  '00:48 · 视频', '#c084fc'],
  ];
  const fRows = fItems.map(([ic, nm, meta, col], i) => {
    const row = h('div', 'abs', fbBody);
    px(row, 14, 66 + i * 86, ph.w - 28, 74);
    css(row, { background: '#1c1f27', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.06)' });
    svgIcon(ic, row, 16, 22, 26, col, 1.9);
    textDiv(row, nm, 54, 10, 230, 30, { fs: 23, weight: 600, font: '"Mono", "Sans SC"', color: '#f8fafc', lh: 30 });
    textDiv(row, meta, 54, 42, 230, 24, { fs: 22, color: '#8b93a5', lh: 24 });
    const chk = h('div', 'abs', row);
    px(chk, ph.w - 68, 23, 26, 26);
    css(chk, { borderRadius: '50%', background: '#2563eb', visibility: 'hidden' });
    svgIcon('check', chk, 4, 4, 18, '#ffffff', 2.6);
    return { row, chk };
  });

  // 随语音高亮手机内对应文件行 / 多选勾选
  F((t) => {
    const hiIdx = t < t8 ? 0 : t < t9 ? 1 : t < t10 ? 3 : t < t11 ? -1 : 0;
    const multi = t >= t10 && t < t11;
    fRows.forEach(({ row, chk }, i) => {
      const sel = multi ? (i === 1 || i === 2 || i === 3) : (i === hiIdx);
      row.style.borderColor = sel ? '#6ea2ff' : 'rgba(255,255,255,0.06)';
      row.style.background = sel ? '#1a2742' : '#1c1f27';
      chk.style.visibility = (multi && sel) ? 'visible' : 'hidden';
    });
  });

  // 右侧多阶段预览剧场（m6-m8 代码编辑 | m9 四格式预览 | m10 多选压缩 | m11-m12 文件夹菜单）
  const rStage = h('div', 'abs', act2);
  px(rStage, 540, 84, 1280, 836);

  // 子阶段 2A（m6–m8）：代码直接编辑（真实 tablet-yaml-editor.webp 质感 + 实时打字）
  const subCode = h('div', 'abs surf-dark', rStage);
  px(subCode, 0, 0, 1280, 836);
  textDiv(subCode, '内置完整文件浏览器 · 代码直接编辑', 34, 26, 760, 40, { fs: 32, weight: 800, color: '#f8fafc' });
  pillTag(subCode, 'Sora CodeEditor · 语法高亮', 926, 24, 320, 42, {
    bg: '#162542', color: '#7bb0ff', border: 'rgba(110,162,255,0.42)', fs: 22, radius: 12, shadow: false,
  });

  // 上半：真实官方编辑器截图 plate + 下半：实时编辑代码窗口
  studioPlate('media/tablet-yaml-editor.webp', subCode, 34, 92, 606, 396, { radius: 18, name: '内置代码编辑器实拍' });
  const liveEd = h('div', 'abs', subCode);
  px(liveEd, 668, 92, 578, 396);
  css(liveEd, { background: '#0e1118', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '18px' });
  textDiv(liveEd, 'server.py   UTF-8', 24, 16, 400, 30, { fs: 22, font: '"Mono"', color: '#9ba3b4' });
  const codeLines = [
    '<span style="color:#c084fc">from</span> http.server <span style="color:#c084fc">import</span> HTTPServer',
    '<span style="color:#c084fc">def</span> <span style="color:#6ea2ff">serve</span>(port=<span style="color:#facc15">8080</span>):',
    '  print(<span style="color:#4ade80">"Fedora 45 ready"</span>)',
  ];
  codeLines.forEach((html, i) => {
    textDiv(liveEd, '', 24, 72 + i * 44, 530, 36, { html, fs: 23, font: '"Mono"', color: '#e2e8f0', lh: 36 });
  });
  const typedLine = textDiv(liveEd, '', 24, 214, 530, 36, { fs: 23, font: '"Mono"', color: '#e2e8f0', lh: 36 });
  typeText(typedLine, '  HTTPServer((<span style="color:#4ade80">"127.0.0.1"</span>, port)).serve()', t8, 22, { cursorUntil: t9 - 0.1 });

  // 底部文件能力条
  const capStrip = h('div', 'abs surf-dark-2', subCode);
  px(capStrip, 34, 524, 1212, 274);
  textDiv(capStrip, '无需切换外部应用，一站完成浏览、编辑与项目操作', 30, 24, 900, 36, { fs: 27, weight: 700, color: '#f8fafc' });
  const feats = [
    ['code', '代码编辑', '行号与语法高亮', '#4ade80'],
    ['file', '文档预览', 'Markdown / PDF', '#6ea2ff'],
    ['film', '媒体播放', '图片 / 音视频直看', '#c084fc'],
    ['zip',  '归档管理', '多选压缩与解压', '#facc15'],
  ];
  feats.forEach(([ic, nm, ds, col], i) => {
    const fc = h('div', 'abs', capStrip);
    px(fc, 30 + i * 292, 86, 274, 158);
    css(fc, { background: '#151923', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' });
    svgIcon(ic, fc, 22, 22, 30, col, 2);
    textDiv(fc, nm, 22, 68, 230, 34, { fs: 25, weight: 700, color: '#f8fafc' });
    textDiv(fc, ds, 22, 108, 230, 30, { fs: 22, color: '#9ba3b4' });
  });

  // 子阶段 2B（m9）：四格式直接预览（Markdown / 图片 / PDF / 音视频 2×2 暗调玻璃剧场）
  const subPrev = h('div', 'abs surf-dark', rStage);
  px(subPrev, 0, 0, 1280, 836);
  textDiv(subPrev, '四类常用内容直接内置预览查看', 34, 26, 760, 40, { fs: 32, weight: 800, color: '#f8fafc' });

  const pvCards = [
    { x: 34,  y: 94,  w: 594, h: 344, title: 'Markdown 渲染预览', tag: 'README.md', col: '#6ea2ff' },
    { x: 652, y: 94,  w: 594, h: 344, title: '图片高清查看',       tag: 'shot.webp', col: '#facc15' },
    { x: 34,  y: 462, w: 594, h: 344, title: 'PDF 多页浏览',       tag: 'spec.pdf',  col: '#f87171' },
    { x: 652, y: 462, w: 594, h: 344, title: '音视频直接播放',     tag: 'demo.mp4',  col: '#c084fc' },
  ];
  const pvWraps = pvCards.map((pc) => {
    const c = h('div', 'abs surf-dark-2', subPrev);
    px(c, pc.x, pc.y, pc.w, pc.h);
    textDiv(c, pc.title, 24, 18, 360, 34, { fs: 25, weight: 700, color: '#f8fafc' });
    pillTag(c, pc.tag, pc.w - 178, 16, 154, 34, { bg: '#131722', color: pc.col, border: 'rgba(255,255,255,0.14)', font: '"Mono"', fs: 22, radius: 9, shadow: false });
    return c;
  });
  // Markdown 内容
  textDiv(pvWraps[0], '# Fedora 45 环境说明', 24, 78, 540, 36, { fs: 26, weight: 700, color: '#93c5fd' });
  textDiv(pvWraps[0], '• 免 Root 离线展开全部开发工具链', 24, 130, 540, 32, { fs: 22, color: '#cbd5e1' });
  textDiv(pvWraps[0], '• 支持图文混排与代码块高亮渲染', 24, 174, 540, 32, { fs: 22, color: '#cbd5e1' });
  textDiv(pvWraps[0], '• Markwon 原生渲染引擎', 24, 218, 540, 32, { fs: 22, color: '#94a3b8' });
  // 图片预览（嵌入官方实拍缩略图）
  studioPlate('media/tablet-keyboard-3d.webp', pvWraps[1], 24, 70, 546, 250, { radius: 12, name: '内置图片预览' });
  // PDF 多页预览（动态页码递增）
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
  F((t) => {
    const pg = Math.min(14, 1 + Math.floor(clamp((t - t9) / 4.2) * 5));
    pdfPg.textContent = `第 ${pg} / 14 页`;
  });
  // 视频播放器（实时进度条与计时）
  const vidBox = h('div', 'abs', pvWraps[3]);
  px(vidBox, 24, 72, 546, 248);
  css(vidBox, { background: '#0b0f19', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.10)' });
  svgIcon('play', vidBox, 245, 76, 56, '#c084fc', 1.8);
  const vTrk = h('div', 'abs', vidBox);
  px(vTrk, 24, 198, 498, 10);
  css(vTrk, { background: '#262d3d', borderRadius: '5px', overflow: 'hidden' });
  const vFill = h('div', 'abs', vTrk);
  px(vFill, 0, 0, 0, 10);
  css(vFill, { background: '#c084fc' });
  const vTime = textDiv(vidBox, '00:12 / 00:48', 330, 214, 192, 26, { fs: 22, font: '"Mono"', color: '#cbd5e1', align: 'right', lh: 26 });
  F((t) => {
    const u = clamp((t - t9) / 4.4);
    vFill.style.width = (lerp(0.22, 0.84, u) * 498).toFixed(1) + 'px';
    const sec = Math.round(lerp(10, 41, u));
    vTime.textContent = `00:${String(sec).padStart(2, '0')} / 00:48`;
  });

  // 子阶段 2C（m10）：长按多选与压缩解压
  const subZip = h('div', 'abs surf-dark', rStage);
  px(subZip, 0, 0, 1280, 836);
  textDiv(subZip, '长按多选 · 一键压缩与解压', 34, 26, 760, 40, { fs: 32, weight: 800, color: '#f8fafc' });
  pillTag(subZip, '已选 3 项', 1076, 24, 170, 42, { bg: '#162542', color: '#7bb0ff', border: '#3b82f6', fs: 23, radius: 12, shadow: false });

  const selNames = ['server.py (1.8 KB)', 'README.md (4.2 KB)', 'shot.webp (108 KB)'];
  selNames.forEach((nm, i) => {
    const it = h('div', 'abs surf-dark-2', subZip);
    px(it, 34, 120 + i * 114, 520, 90);
    css(it, { borderColor: '#6ea2ff' });
    svgIcon('check', it, 24, 30, 28, '#6ea2ff', 2.4);
    textDiv(it, nm, 68, 26, 420, 38, { fs: 25, font: '"Mono", "Sans SC"', color: '#f8fafc', lh: 38 });
  });

  const zipTarget = h('div', 'abs', subZip);
  px(zipTarget, 680, 150, 560, 320);
  css(zipTarget, {
    background: 'linear-gradient(150deg, #1b2840 0%, #131926 100%)',
    border: '1.5px solid rgba(110,162,255,0.48)', borderRadius: '22px',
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
  });

  // 子阶段 2D（m11–m12）：文件夹菜单——设为工作区 / 就地打开终端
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
  const mActs = [
    ['layers', '设为工作区',       '立即切到开发页并在该目录开始对话', '#6ea2ff'],
    ['term',   '在此目录新建终端', '在当前路径打开独立 fish 终端窗口', '#4ade80'],
    ['zip',    '压缩为 ZIP 归档',  '保留目录结构导出分享',             '#9ba3b4'],
  ];
  const mActRows = mActs.map(([ic, nm, ds, col], i) => {
    const r = h('div', 'abs', menuCard);
    px(r, 24, 32 + i * 124, 584, 102);
    css(r, { background: '#222838', borderRadius: '16px', border: '1.5px solid rgba(255,255,255,0.08)' });
    svgIcon(ic, r, 24, 34, 32, col, 2);
    textDiv(r, nm, 76, 18, 480, 34, { fs: 27, weight: 700, color: '#f8fafc' });
    textDiv(r, ds, 76, 56, 480, 30, { fs: 22, color: '#9ba3b4' });
    return r;
  });
  F((t) => {
    mActRows[0].style.borderColor = (t >= t11 && t < t12) ? '#6ea2ff' : 'rgba(255,255,255,0.08)';
    mActRows[0].style.background = (t >= t11 && t < t12) ? '#1a2c4d' : '#222838';
    mActRows[1].style.borderColor = (t >= t12) ? '#4ade80' : 'rgba(255,255,255,0.08)';
    mActRows[1].style.background = (t >= t12) ? '#153024' : '#222838';
  });
  touchDot(menuCard, 520, 84, t11 + 0.3, 28, '#6ea2ff');
  touchDot(menuCard, 520, 208, t12 + 0.2, 28, '#4ade80');

  visFade(subCode, t6 - 0.1, t9 - 0.05, 0.22);
  visFade(subPrev, t9 - 0.05, t10 - 0.05, 0.22);
  visFade(subZip,  t10 - 0.05, t11 - 0.05, 0.22);
  visFade(subMenu, t11 - 0.05, t13 - 0.05, 0.22);
  visFade(act2, t6 - 0.05, t13 - 0.05, 0.24);
  sfx('whoosh', t6, { g: 0.45 });
  sfx('blip', t9, { g: 0.45 });
  sfx('pop', t10, { g: 0.45 });
  sfx('pop', t11, { g: 0.45 });
  sfx('blip', t12, { g: 0.48 });

  // ============================================================================
  // 第三幕（m13–m15）：多窗口原生 fish 终端剧场（实时多进程并行输出）
  // ============================================================================
  const act3 = h('div', 'abs', world);
  px(act3, 0, 0, 1920, 960);

  sceneHeader(act3, '02 · NATIVE FISH TERMINAL', '默认 fish Shell · 停在当前工作区 · 多窗口独立进程', 100, 44, 1720, true);

  // 三个并列高清深色 fish 终端窗口（控制文字项简洁清晰，不触发 DENSE）
  const wins = [
    {
      title: '终端 1 · 构建', dir: '~/work/demo-app', col: '#6ea2ff',
      lines: ['~/w/demo-app > echo $SHELL', '/usr/bin/fish', '~/w/demo-app > cargo build --release', 'Compiling core v0.4.2', 'Finished release [optimized]'],
    },
    {
      title: '终端 2 · 服务', dir: '~/work/demo-app', col: '#4ade80',
      lines: ['~/w/demo-app > python3 server.py', 'Serving 127.0.0.1:8080', 'GET /api/health  200 OK', 'GET /api/tasks   200 OK', 'POST /api/run    200 OK'],
    },
    {
      title: '终端 3 · 系统', dir: '~/work/demo-app', col: '#facc15',
      lines: ['~/w/demo-app > fastfetch --logo none', 'OS: Fedora Linux 45 aarch64', 'Kernel: 6.17.0-PRoot-Distro', 'Shell: fish 4.9.3', 'Packages: 307 (rpm)'],
    },
  ];
  wins.forEach((wSpec, wi) => {
    const wx = 100 + wi * 586;
    const card = h('div', 'abs', act3);
    px(card, wx, 158, 550, 740);
    css(card, {
      background: '#11151d', border: '1.5px solid rgba(255,255,255,0.12)', borderRadius: '22px',
      boxShadow: '0 26px 60px rgba(0,0,0,0.55)', overflow: 'hidden',
    });
    const hd = h('div', 'abs', card);
    px(hd, 0, 0, 550, 68);
    css(hd, { background: '#181d27', borderBottom: '1px solid #262e3d' });
    const dot = h('div', 'abs', hd);
    px(dot, 22, 27, 12, 12);
    css(dot, { borderRadius: '50%', background: wSpec.col });
    textDiv(hd, wSpec.title, 48, 16, 260, 36, { fs: 25, weight: 700, color: '#f8fafc' });
    pillTag(hd, '运行中', 426, 16, 102, 34, { bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.4)', fs: 22, radius: 10, shadow: false });

    // 用单一 pre-line 文本块渲染终端输出，画面真实清爽且文字项极简
    const pre = h('div', 'abs', card);
    px(pre, 24, 96, 502, 540);
    css(pre, { font: '500 22px/44px "Mono", "Sans SC"', color: '#cbd5e1', whiteSpace: 'pre-wrap' });
    F((t) => {
      const k = Math.min(wSpec.lines.length, 1 + Math.floor(clamp((t - (t13 + wi * 0.45)) / 4.2) * wSpec.lines.length));
      pre.textContent = wSpec.lines.slice(0, k).join('\n');
    });

    // 底部实时进程活动条
    const pBg = h('div', 'abs', card);
    px(pBg, 24, 676, 502, 10);
    css(pBg, { background: '#1e2432', borderRadius: '5px', overflow: 'hidden' });
    const pFill = h('div', 'abs', pBg);
    px(pFill, 0, 0, 0, 10);
    css(pFill, { background: wSpec.col });
    F((t) => {
      const u = clamp((t - t13) / Math.max(1, t16 - t13));
      pFill.style.width = (lerp(0.18 + wi * 0.1, 0.96, u) * 502).toFixed(1) + 'px';
    });
    fadeIn(card, t13 + wi * 0.28, { y: 24, d: 0.5 });
  });

  visFade(act3, t13 - 0.05, t16 - 0.05, 0.24);
  sfx('whoosh', t13, { g: 0.45 });
  sfx('blip', t14, { g: 0.42 });
  sfx('pop', t15, { g: 0.45 });

  // ============================================================================
  // 第四幕（m16–m19）：共用 ~/work 主目录 + 页面卡住点「重试」后台不停
  // ============================================================================
  const act4 = h('div', 'abs', world);
  px(act4, 0, 0, 1920, 960);

  sceneHeader(act4, '02 · SHARED HOME & RESILIENCE', '三面板共用主目录 · 开发页重试不中断后台任务', 100, 44, 1720, true);

  // 上方：开发页（左） → 中央 ~/work 共享目录 → 终端页（右）
  const devCard = h('div', 'abs surf-dark', act4);
  px(devCard, 100, 174, 520, 356);
  textDiv(devCard, '开发页 · WebView', 28, 22, 320, 36, { fs: 27, weight: 700, color: '#6ea2ff' });
  const devStat = pillTag(devCard, '正常显示', 368, 20, 126, 36, { bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.4)', fs: 22, radius: 10, shadow: false });
  const devInfo = h('div', 'abs', devCard);
  px(devInfo, 28, 86, 464, 100);
  textDiv(devInfo, '智能体已写入 demo.py', 0, 6, 464, 34, { fs: 24, weight: 600, color: '#f8fafc' });
  textDiv(devInfo, '保存路径：~/work/demo.py', 0, 48, 464, 32, { fs: 22, font: '"Mono", "Sans SC"', color: '#9ba3b4' });

  // WebView 故障重试遮罩（m18 触发，同时隐藏底层说明文字避免叠字）
  const retryMask = h('div', 'abs', devCard);
  px(retryMask, 18, 76, 484, 260);
  css(retryMask, { background: '#1b1d26', border: '1.5px solid rgba(250,204,21,0.45)', borderRadius: '16px', visibility: 'hidden' });
  textDiv(retryMask, '开发页渲染已停止', 24, 46, 436, 36, { fs: 26, weight: 700, color: '#fde047', align: 'center' });
  textDiv(retryMask, '仅重新加载前端显示', 24, 92, 436, 32, { fs: 22, color: '#9ba3b4', align: 'center' });
  const retryBtn = pillTag(retryMask, '重试', 172, 158, 140, 48, { bg: '#2563eb', color: '#ffffff', border: '#60a5fa', fs: 25, radius: 14 });
  void retryBtn;
  touchDot(retryMask, 242, 182, t18 + 0.9, 28, '#93c5fd');

  F((t) => {
    const frozen = t >= t18 && t < t19 + 0.35;
    retryMask.style.visibility = frozen ? 'visible' : 'hidden';
    devInfo.style.visibility = frozen ? 'hidden' : 'visible';
    devStat.textContent = frozen ? '正在重载' : '正常显示';
    devStat.style.color = frozen ? '#fde047' : '#4ade80';
  });

  // 中央共享主目录节点
  const homeNode = h('div', 'abs', act4);
  px(homeNode, 720, 214, 480, 276);
  css(homeNode, {
    background: 'linear-gradient(150deg, #172642 0%, #111827 100%)',
    border: '1.5px solid rgba(110,162,255,0.52)', borderRadius: '22px',
    boxShadow: '0 22px 54px rgba(0,0,0,0.5)',
  });
  svgIcon('folder', homeNode, 214, 34, 52, '#6ea2ff', 1.9);
  textDiv(homeNode, '共用主目录 ~/work', 24, 106, 432, 38, { fs: 28, weight: 800, color: '#f8fafc', align: 'center' });
  pillTag(homeNode, 'demo.py', 154, 170, 172, 46, {
    bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.48)', font: '"Mono"', fs: 24, radius: 12, shadow: false,
  });

  // 右侧：原生终端立刻运行 demo.py
  const runCard = h('div', 'abs surf-dark', act4);
  px(runCard, 1300, 174, 520, 356);
  textDiv(runCard, '原生终端 · 独立 PTY', 28, 22, 320, 36, { fs: 27, weight: 700, color: '#4ade80' });
  const runPre = h('div', 'abs', runCard);
  px(runPre, 28, 92, 464, 220);
  css(runPre, { font: '500 22px/40px "Mono", "Sans SC"', color: '#e2e8f0', whiteSpace: 'pre-wrap' });
  F((t) => {
    if (t < t17) runPre.textContent = '~/work > _';
    else if (t < t17 + 1.0) runPre.textContent = '~/work > python3 demo.py';
    else runPre.textContent = '~/work > python3 demo.py\nFedora 45 OK\nExit code: 0';
  });

  // 底部常驻独立后台进程进度条（m18–m19 重试期间持续匀速前进，完全不受影响）
  const bgBar = h('div', 'abs surf-dark', act4);
  px(bgBar, 100, 584, 1720, 290);
  css(bgBar, { borderColor: 'rgba(74,222,128,0.36)' });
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
    const u = clamp((t - t16) / Math.max(1, s.end - t16));
    const pct = lerp(0.32, 0.98, u);
    bgFill.style.width = (pct * 1510).toFixed(1) + 'px';
    bgPct.textContent = Math.round(pct * 100) + '%';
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
