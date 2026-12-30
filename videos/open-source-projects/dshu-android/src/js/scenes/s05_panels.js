// 02 三个面板：同一台实拍手机机身内连续切换文件/开发/终端，右侧局部放大镜同步演示细节。
// 屏幕内与放大窗口内的多阶段切换统一用 visWhen（纯 t 函数），标签指示条用 fromTo 平滑滑动。
scene('panels', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, -28);

  // ── 固定主机身与常驻顶部原生标签栏 ──
  const ph = phoneMockup(world, { x: 180, y: 86, w: 416, h: 842, name: '三面板手机' });
  const sw = ph.w, sh = ph.h, bodyH = sh - 100;
  statusBar(ph.screen, sw, { time: '10:53' });
  const tabs = nativeTabs(ph.screen, sw, { y: 36, h: 64, active: 1 });
  gestureBar(ph.screen, sw, sh, false);

  const bodyWrap = h('div', 'abs', ph.screen);
  px(bodyWrap, 0, 100, sw, bodyH);

  // 开发层（默认页）
  const lDev = h('div', 'abs', bodyWrap);
  px(lDev, 0, 0, sw, bodyH);
  devHomeUI(lDev, sw, bodyH, { noTop: true, draft: 'demo.py' });

  // 文件层（原生列表）
  const lFiles = h('div', 'abs', bodyWrap);
  px(lFiles, 0, 0, sw, bodyH);
  css(lFiles, { background: '#ffffff' });
  pillTag(lFiles, '主目录', 18, 14, 136, 46, { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', radius: 12, fs: 24, shadow: false });
  svgIcon('search', lFiles, sw - 104, 24, 26, '#475569');
  svgIcon('plus', lFiles, sw - 52, 24, 26, '#475569');
  const fileRowsData = [['work', 'folder'], ['projects', 'folder'], ['dshu-notes', 'folder'], ['.dsh-uncensored', 'lock'], ['demo.py', 'code'], ['README.md', 'file']];
  const phoneFileRows = fileRowsData.map(([nm, ic], i) => {
    const r = h('div', 'abs', lFiles);
    px(r, 16, 78 + i * 70, sw - 32, 60);
    css(r, { background: i === 0 ? '#eff6ff' : '#f8fafc', border: '1px solid #e8edf5', borderRadius: '14px' });
    svgIcon(ic === 'lock' ? 'folder' : ic, r, 14, 16, 28, ic === 'code' ? '#1d4ed8' : '#2563eb');
    textDiv(r, nm, 54, 0, sw - 150, 60, { fs: 23, weight: 500, color: '#0f172a', font: '"Mono", "Sans SC"' });
    svgIcon(ic === 'lock' ? 'lock' : 'arrowR', r, sw - 76, 18, 24, ic === 'lock' ? '#475569' : '#64748b');
    return r;
  });
  const mChecks = [1, 2, 3].map((ri) => {
    const ck = h('div', 'abs', phoneFileRows[ri]);
    px(ck, sw - 76, 13, 34, 34);
    css(ck, { background: '#2563eb', borderRadius: '50%' });
    svgIcon('check', ck, 5, 5, 24, '#ffffff', 2.6);
    return ck;
  });
  const mBar = h('div', 'abs', lFiles);
  px(mBar, 16, bodyH - 74, sw - 32, 62);
  css(mBar, { background: '#2563eb', borderRadius: '16px' });
  textDiv(mBar, '多选 · 压缩 / 解压', 20, 0, sw - 72, 62, { fs: 24, weight: 600, color: '#ffffff', align: 'center' });

  // 终端层（默认 fish）
  const lTermWrap = h('div', 'abs', bodyWrap);
  px(lTermWrap, 0, 0, sw, bodyH);
  const fTerm = fishTermUI(lTermWrap, sw, bodyH, {
    title: '终端 1', sub: '~/work',
    lines: [{ txt: '~/work > echo $SHELL', color: '#e2e8f0' }, { txt: '/usr/bin/fish', color: '#5eead4' }],
  });
  const phoneCmd = fTerm.inputLine;
  const phoneOut1 = textDiv(fTerm.body, 'Hello, DSHU', 0, 118, sw - 32, 32, { fs: 23, color: '#5eead4', font: '"Mono"' });
  const phoneOut2 = textDiv(fTerm.body, 'Exit code: 0', 0, 154, sw - 32, 32, { fs: 23, color: '#93c5fd', font: '"Mono"' });
  const winFloat = h('div', 'abs', lTermWrap);
  px(winFloat, 22, bodyH - 166, sw - 44, 96);
  css(winFloat, { background: '#1e293b', border: '1.5px solid #38bdf8', borderRadius: '18px' });
  textDiv(winFloat, '窗口 1 · 2 · 3', 18, 10, sw - 80, 36, { fs: 24, weight: 700, color: '#7dd3fc' });
  textDiv(winFloat, '各自保留进程与输出', 18, 50, sw - 80, 34, { fs: 23, color: '#e2e8f0' });

  // 页面卡住层（骨架 + 重试按钮）
  const lStuck = h('div', 'abs', bodyWrap);
  px(lStuck, 0, 0, sw, bodyH);
  css(lStuck, { background: '#eef1f6' });
  for (let i = 0; i < 5; i++) {
    const sk = h('div', 'abs', lStuck);
    px(sk, 26, 56 + i * 66, sw - 52 - (i % 2) * 60, 34);
    css(sk, { background: '#d5dce8', borderRadius: '10px' });
  }
  const retryCard = h('div', 'abs', lStuck);
  px(retryCard, sw / 2 - 148, bodyH / 2 - 20, 296, 232);
  css(retryCard, { background: '#ffffff', borderRadius: '26px', border: '1.5px solid #cbd5e1', boxShadow: '0 18px 36px rgba(15,23,42,0.14)' });
  const spinSvg = svg('svg', { viewBox: '0 0 44 44', width: 52, height: 52, style: 'position:absolute;left:122px;top:24px' }, retryCard);
  svg('circle', { cx: 22, cy: 22, r: 17, fill: 'none', stroke: '#94a3b8', 'stroke-width': 4, 'stroke-dasharray': '68 40', 'stroke-linecap': 'round' }, spinSvg);
  css(spinSvg, { transformOrigin: '26px 50px' });
  F((t) => { spinSvg.style.transform = `rotate(${((t * 120) % 360).toFixed(1)}deg)`; });
  pillTag(retryCard, '重试', 48, 104, 200, 64, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 28, radius: 32 });

  const lDev2 = h('div', 'abs', bodyWrap);
  px(lDev2, 0, 0, sw, bodyH);
  devHomeUI(lDev2, sw, bodyH, { noTop: true, draft: 'demo.py' });

  fadeIn(ph.outer, c0 + 0.1, { y: 24, d: 0.6 });

  // 手机屏幕层时间窗口（纯区间判断）
  const m6t = T('m6'), m13t = T('m13'), m16t = T('m16'), m17t = T('m17'), m18t = T('m18');
  const tRetry = m18t + (Tend('m19') - m18t) * 0.48;
  visWhen(lDev, (t) => t < m6t - 0.05 || (t >= m16t + 0.05 && t < m17t - 0.05));
  visWhen(lFiles, (t) => t >= m6t - 0.05 && t < m13t - 0.05);
  visWhen(lTermWrap, (t) => (t >= m13t - 0.05 && t < m16t + 0.05) || (t >= m17t - 0.05 && t < m18t - 0.05));
  visWhen(lStuck, (t) => t >= m18t - 0.05 && t < tRetry);
  visWhen(lDev2, (t) => t >= tRetry);
  visWhen(winFloat, (t) => t >= T('m14') + 0.35 && t < m16t + 0.05);
  visWhen(phoneOut1, (t) => t >= T('m14') + 0.2 || t >= m17t + 1.6);
  visWhen(phoneOut2, (t) => t >= m17t + 1.75);
  visWhen(mBar, (t) => t >= T('m10') + 0.25 && t < T('m11') - 0.05);
  mChecks.forEach((ck) => visWhen(ck, (t) => t >= T('m10') + 0.05 && t < T('m11') - 0.05));

  F((t) => {
    let sel = 0;
    if (t >= T('m8') && t < T('m9')) sel = 4;
    phoneFileRows.forEach((r, i) => {
      const hi = i === sel || (t >= T('m10') + 0.05 && t < T('m11') - 0.05 && i >= 1 && i <= 3);
      r.style.backgroundColor = hi ? '#eff6ff' : '#f8fafc';
    });
  });

  // 终端命令行字符串（纯 F 计算，不叠打字层）
  const cmdFastfetch = 'fastfetch', cmdPy = 'python3 demo.py';
  let lastPhoneCmd = '';
  F((t) => {
    let lineHtml = '';
    if (t >= m17t - 0.05 && t < m18t) {
      const n = t < m17t + 0.45 ? 0 : clamp(Math.floor((t - (m17t + 0.45)) * 22) + 1, 0, cmdPy.length);
      lineHtml = `<span style="color:#5eead4">~/work</span> <span style="color:#93c5fd">&gt;</span> ${cmdPy.slice(0, n)}`;
    } else if (t >= m13t && t < m16t) {
      const n = t < T('m13') + 0.6 ? 0 : clamp(Math.floor((t - (T('m13') + 0.6)) * 18) + 1, 0, cmdFastfetch.length);
      lineHtml = `<span style="color:#5eead4">~/work</span> <span style="color:#93c5fd">&gt;</span> ${cmdFastfetch.slice(0, n)}`;
    }
    if (lineHtml !== lastPhoneCmd) { phoneCmd.innerHTML = lineHtml; lastPhoneCmd = lineHtml; }
    phoneOut1.textContent = t >= m17t ? 'Hello, DSHU' : 'Fedora Linux 45';
  });

  // 手机标签指示条时间线（间距充足、不重叠）
  tabs.moveTo(0, T('m2') + 0.3, 0.32);
  tabs.moveTo(1, T('m3') + 0.65, 0.32);
  tabs.moveTo(0, m6t - 0.2, 0.32);
  tabs.moveTo(2, m13t - 0.25, 0.32);
  tabs.moveTo(1, m16t - 0.2, 0.32);
  tabs.moveTo(2, m17t + 0.05, 0.32);
  tabs.moveTo(1, m18t - 0.2, 0.3);

  touchDot(ph.screen, tabs.centers[0] + 25, 66, T('m2') + 0.25, 24);
  touchDot(ph.screen, tabs.centers[1] + 25, 66, T('m3') + 0.6, 24);
  touchDot(lFiles, 80, 78 + 70 + 30, T('m11') - 0.3, 26);
  touchDot(retryCard, 148, 136, tRetry - 0.12, 36);
  sfx('pop', T('m2') + 0.3, { g: 0.5, p: -0.35 });
  sfx('pop', T('m3') + 0.65, { g: 0.5, p: -0.35 });

  // ── 右侧阶段 1：m1–m5 大标签栏与开发主界面 ──
  const R1 = h('div', 'abs', world);
  px(R1, 672, 0, 1158, 940);
  const bigTabCard = h('div', 'abs', R1);
  px(bigTabCard, 20, 130, 1100, 148);
  css(bigTabCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 32px rgba(15,23,42,0.08)' });
  const bigTabs = ['文件', '开发', '终端'].map((nm, i) => textDiv(bigTabCard, nm, 70 + i * 350, 18, 300, 112, { fs: 36, weight: i === 1 ? 700 : 500, align: 'center', color: i === 1 ? '#2563eb' : '#475569' }));
  const bigInd = h('div', 'abs', bigTabCard);
  px(bigInd, 70 + 350 + 105, 132, 90, 6);
  css(bigInd, { background: '#2563eb', borderRadius: '3px' });
  const bigCenters = [0, 1, 2].map((i) => 70 + i * 350 + 105);
  const m2b = T('m2') + 0.3, m3b = T('m3') + 0.65;
  fromTo(bigInd, m2b, { left: bigCenters[1] + 'px' }, { left: bigCenters[0] + 'px', duration: 0.32, immediateRender: false });
  fromTo(bigTabs[0], m2b, { color: '#475569' }, { color: '#2563eb', duration: 0.3, immediateRender: false });
  fromTo(bigTabs[1], m2b, { color: '#2563eb' }, { color: '#475569', duration: 0.3, immediateRender: false });
  fromTo(bigInd, m3b, { left: bigCenters[0] + 'px' }, { left: bigCenters[1] + 'px', duration: 0.32, immediateRender: false });
  fromTo(bigTabs[0], m3b, { color: '#2563eb' }, { color: '#475569', duration: 0.3, immediateRender: false });
  fromTo(bigTabs[1], m3b, { color: '#475569' }, { color: '#2563eb', duration: 0.3, immediateRender: false });

  const badgeWeb = pillTag(R1, '开发 · 本机 DSHU 主界面', 20, 300, 420, 56, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 25, radius: 28 });
  const badgeNat = pillTag(R1, '文件 / 终端 · Android 原生', 466, 300, 476, 56, { bg: '#f0fdf4', color: '#15803d', border: '#86efac', fs: 25, radius: 28 });
  fadeIn(badgeWeb, T('m4') + 0.2, { y: 14 });
  fadeIn(badgeNat, T('m5') + 0.1, { y: 14 });

  const devCard = h('div', 'abs', R1);
  px(devCard, 20, 374, 1100, 548);
  css(devCard, { background: '#ffffff', borderRadius: '28px', border: '1.5px solid rgba(15,23,42,0.08)', boxShadow: '0 20px 44px rgba(15,23,42,0.12)', overflow: 'hidden' });
  devHomeUI(devCard, 1100, 548, { sidebar: true, sideW: 284, noTop: true, compactInput: true, draft: '整理构建脚本与测试' });
  fromTo(devCard, T('m4'), { borderColor: '#e2e8f0' }, { borderColor: '#2563eb', duration: 0.4, immediateRender: false });
  touchDot(bigTabCard, 70 + 150, 72, m2b, 34);
  touchDot(bigTabCard, 70 + 350 + 150, 72, m3b, 34);
  sfx('pop', T('m5') + 0.2, { p: 0.25, g: 0.6 });
  visWhen(R1, (t) => t < m6t - 0.05);

  // ── 右侧阶段 2：m6–m12 完整文件浏览器放大镜 ──
  const R2 = h('div', 'abs', world);
  px(R2, 672, 0, 1158, 940);
  visWhen(R2, (t) => t >= m6t - 0.05 && t < m13t - 0.05);
  const win = h('div', 'abs', R2);
  px(win, 0, 122, 1158, 798);
  css(win, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 20px 44px rgba(15,23,42,0.10)' });

  svgIcon('folder', win, 28, 22, 32, '#2563eb');
  const crumb = textDiv(win, '主目录', 74, 16, 520, 44, { fs: 28, weight: 700, color: '#0f172a' });
  const fmtPill = pillTag(win, '目录', 942, 14, 188, 48, { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', fs: 24, radius: 24, shadow: false });
  const hdrRule = h('div', 'abs', win); px(hdrRule, 24, 74, 1110, 2); css(hdrRule, { background: '#eef1f6' });

  const sideItems = [['projects', 'folder'], ['demo.py', 'code'], ['README.md', 'file'], ['shot.webp', 'film'], ['spec.pdf', 'file'], ['clip.mp4', 'film']];
  const sideRows = sideItems.map(([nm, ic], i) => {
    const r = h('div', 'abs', win);
    px(r, 20, 92 + i * 72, 268, 60);
    css(r, { background: i === 0 ? '#eff6ff' : '#f8fafc', border: '1px solid #e8edf5', borderRadius: '14px' });
    svgIcon(ic, r, 14, 16, 26, i === 0 ? '#1d4ed8' : '#2563eb');
    textDiv(r, nm, 50, 0, 206, 60, { fs: 23, color: '#0f172a', font: '"Mono", "Sans SC"' });
    return r;
  });
  const sharePill = pillTag(win, '共用主目录 ~', 20, 554, 268, 50, { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', fs: 23, radius: 25, shadow: false });
  void sharePill;

  const pv = h('div', 'abs', win);
  px(pv, 312, 92, 822, 580);

  const pvTree = h('div', 'abs', pv);
  px(pvTree, 0, 0, 822, 580);
  css(pvTree, { background: '#f8fafc', borderRadius: '20px' });
  const tSvg = svg('svg', { viewBox: '0 0 822 580', width: 822, height: 580, style: 'position:absolute;left:0;top:0' }, pvTree);
  svg('path', { d: 'M170 92 V 430 M170 170 H 268 M170 280 H 268 M170 390 H 268', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 3 }, tSvg);
  pillTag(pvTree, 'work', 44, 54, 210, 72, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 27, font: '"Mono"', radius: 18 });
  ['projects', 'dshu-notes', 'demo.py'].forEach((nm, i) => {
    pillTag(pvTree, nm, 268, 132 + i * 110, 300, 72, { bg: '#ffffff', color: '#0f172a', border: '#cbd5e1', fs: 26, font: '"Mono", "Sans SC"', radius: 16 });
  });
  textDiv(pvTree, '目录树 · 列表 · 面包屑', 28, 508, 500, 38, { fs: 24, color: '#475569' });

  const pvCode = h('div', 'abs', pv);
  px(pvCode, 0, 0, 822, 580);
  css(pvCode, { background: '#0f172a', borderRadius: '20px' });
  textDiv(pvCode, 'demo.py', 26, 14, 200, 38, { fs: 24, weight: 700, color: '#93c5fd', font: '"Mono"' });
  pillTag(pvCode, 'Python · 可编辑', 566, 10, 230, 44, { bg: '#1e293b', color: '#93c5fd', border: '#334155', fs: 23, radius: 22, shadow: false });
  const codeLines = [
    'def setup_fedora():',
    '    pkgs = ["gcc", "node"]',
    '    rootfs = "Fedora 45"',
    '    return pkgs, rootfs',
    '',
    'print(setup_fedora())',
  ];
  const codeHtml = [
    '<span style="color:#c084fc">def</span> <span style="color:#60a5fa">setup_fedora</span>():',
    '    pkgs = [<span style="color:#86efac">"gcc"</span>, <span style="color:#86efac">"node"</span>]',
    '    rootfs = <span style="color:#86efac">"Fedora 45"</span>',
    '    <span style="color:#c084fc">return</span> pkgs, rootfs',
    '',
    '<span style="color:#60a5fa">print</span>(setup_fedora())',
  ];
  const codeLineEls = codeLines.map((_, i) => {
    const y = 76 + i * 70;
    textDiv(pvCode, String(i + 1), 20, y, 46, 42, { fs: 23, color: '#94a3b8', font: '"Mono"', align: 'right' });
    const d = h('div', 'abs', pvCode);
    px(d, 84, y, 710, 44);
    css(d, { font: '500 25px "Mono"', color: '#e2e8f0', lineHeight: '42px', whiteSpace: 'nowrap' });
    return d;
  });
  // 代码行纯 F 按进度渲染 token 文本（保证倒序 seek 一致且全程可见性不受干扰）
  const plainCode = ['def setup_fedora():', '    pkgs = ["gcc", "node"]', '    rootfs = "Fedora 45"', '    return pkgs, rootfs', '', 'print(setup_fedora())'];
  let lastCodeKey = '';
  F((t) => {
    const t8 = T('m8');
    const key = Math.floor(Math.max(0, t - t8) * 60) + '';
    if (key === lastCodeKey && t >= t8) { /* still compute per-line below only on char count change */ }
    let counts = plainCode.map(() => -1);
    if (t >= t8 + 0.1) {
      const budget = Math.max(0, t - (t8 + 0.08)) * 34;
      counts[0] = clamp(Math.floor(budget), 0, plainCode[0].length);
      counts[1] = clamp(Math.floor(budget - 18), 0, plainCode[1].length);
      counts[2] = clamp(Math.floor(budget - 45), 0, plainCode[2].length);
      counts[3] = t >= t8 + 1.45 ? plainCode[3].length : -1;
      counts[5] = t >= t8 + 1.6 ? plainCode[5].length : -1;
    }
    const ck = counts.join(',');
    if (ck !== lastCodeKey) {
      for (let i = 0; i < codeLineEls.length; i++) {
        if (counts[i] < 0) codeLineEls[i].innerHTML = '';
        else if (i <= 2) codeLineEls[i].textContent = plainCode[i].slice(0, counts[i]);
        else codeLineEls[i].innerHTML = codeHtml[i];
      }
      lastCodeKey = ck;
    }
  });

  const pvMd = h('div', 'abs', pv);
  px(pvMd, 0, 0, 822, 580);
  css(pvMd, { background: '#f8fafc', borderRadius: '20px', border: '1.5px solid #e2e8f0' });
  textDiv(pvMd, 'README.md', 32, 22, 300, 40, { fs: 25, weight: 700, color: '#1d4ed8', font: '"Mono"' });
  textDiv(pvMd, 'Fedora 45 开发环境', 32, 92, 740, 52, { fs: 34, weight: 800, color: '#0f172a' });
  const mdRule = h('div', 'abs', pvMd); px(mdRule, 32, 160, 758, 2); css(mdRule, { background: '#cbd5e1' });
  const qBar = h('div', 'abs', pvMd); px(qBar, 32, 196, 8, 62); css(qBar, { background: '#2563eb', borderRadius: '4px' });
  textDiv(pvMd, '免 Root 运行完整 Linux 用户态', 58, 202, 700, 50, { fs: 26, color: '#334155' });
  textDiv(pvMd, '· 预装 GCC / Node / Python 工具链', 32, 310, 740, 44, { fs: 26, color: '#0f172a' });
  textDiv(pvMd, '· fish 终端与文件浏览器共享主目录', 32, 376, 740, 44, { fs: 26, color: '#0f172a' });
  textDiv(pvMd, 'Markdown 实时预览', 32, 496, 300, 40, { fs: 23, color: '#475569' });

  const pvImg = h('div', 'abs', pv);
  px(pvImg, 0, 0, 822, 580);
  css(pvImg, { background: '#0f172a', borderRadius: '20px' });
  textDiv(pvImg, 'shot.webp', 28, 20, 280, 40, { fs: 25, weight: 700, color: '#e2e8f0', font: '"Mono"' });
  const picWrap = h('div', 'abs', pvImg);
  px(picWrap, 141, 78, 540, 390);
  css(picWrap, { borderRadius: '18px', overflow: 'hidden', background: '#e0f2fe' });
  const picSvg = svg('svg', { viewBox: '0 0 540 390', width: 540, height: 390, style: 'display:block' }, picWrap);
  svg('rect', { x: 0, y: 0, width: 540, height: 390, fill: '#bae6fd' }, picSvg);
  svg('circle', { cx: 410, cy: 96, r: 46, fill: '#f59e0b' }, picSvg);
  svg('polygon', { points: '0,390 180,150 360,390', fill: '#2563eb' }, picSvg);
  svg('polygon', { points: '180,390 360,110 540,390', fill: '#1e3a8a' }, picSvg);
  textDiv(pvImg, '图片直接查看 · 支持缩放', 141, 500, 540, 42, { fs: 24, color: '#cbd5e1', align: 'center' });

  const pvPdf = h('div', 'abs', pv);
  px(pvPdf, 0, 0, 822, 580);
  css(pvPdf, { background: '#e2e8f0', borderRadius: '20px' });
  pillTag(pvPdf, 'PDF', 24, 20, 96, 46, { bg: '#dc2626', color: '#ffffff', border: '#dc2626', fs: 24, font: '"Inter"', radius: 12, shadow: false });
  const pgInd = pillTag(pvPdf, '1 / 3', 668, 20, 130, 46, { bg: '#ffffff', color: '#0f172a', border: '#cbd5e1', fs: 24, radius: 23, shadow: false });
  const pgBack = h('div', 'abs', pvPdf); px(pgBack, 246, 84, 380, 478); css(pgBack, { background: '#cbd5e1', borderRadius: '10px' });
  const pgFront = h('div', 'abs', pvPdf); px(pgFront, 218, 76, 380, 478); css(pgFront, { background: '#ffffff', borderRadius: '10px', boxShadow: '0 12px 24px rgba(15,23,42,0.14)' });
  const pfBand = h('div', 'abs', pgFront); px(pfBand, 0, 0, 380, 64); css(pfBand, { background: '#2563eb', borderRadius: '10px 10px 0 0' });
  for (let i = 0; i < 7; i++) {
    const bar = h('div', 'abs', pgFront);
    px(bar, 30, 100 + i * 46, i % 3 === 2 ? 220 : 316, 20);
    css(bar, { background: i === 0 ? '#334155' : '#cbd5e1', borderRadius: '6px' });
  }

  const pvVid = h('div', 'abs', pv);
  px(pvVid, 0, 0, 822, 580);
  css(pvVid, { background: '#10151f', borderRadius: '20px' });
  textDiv(pvVid, 'clip.mp4', 28, 20, 260, 40, { fs: 25, weight: 700, color: '#e2e8f0', font: '"Mono"' });
  const vStage = h('div', 'abs', pvVid);
  px(vStage, 61, 82, 700, 360);
  css(vStage, { backgroundColor: '#1e293b', backgroundImage: 'linear-gradient(140deg, #1e3a8a, #0f172a 65%)', borderRadius: '16px' });
  const playTri = svg('svg', { viewBox: '0 0 80 80', width: 96, height: 96, style: 'position:absolute;left:302px;top:110px' }, vStage);
  svg('circle', { cx: 40, cy: 40, r: 38, fill: '#1e40af' }, playTri);
  svg('path', { d: 'M31 24 L58 40 L31 56 Z', fill: '#ffffff' }, playTri);
  const vTrack = h('div', 'abs', vStage); px(vTrack, 32, 306, 636, 10); css(vTrack, { background: '#334155', borderRadius: '5px' });
  const vFill = h('div', 'abs', vTrack); px(vFill, 0, 0, 60, 10); css(vFill, { background: '#3b82f6', borderRadius: '5px' });
  const vTime = textDiv(vStage, '00:08', 32, 250, 200, 34, { fs: 23, color: '#e2e8f0', font: '"Mono"' });

  // 预览子视图按时间区间纯函数显隐
  const m9a = T('m9'), m9b = m9a + (T('m10') - m9a) * 0.92, seg = (m9b - m9a) / 4;
  const m8t = T('m8'), m10t = T('m10'), m11t = T('m11'), m12t = T('m12');
  visWhen(pvTree, (t) => t >= m6t - 0.05 && t < m8t);
  visWhen(pvCode, (t) => t >= m8t && t < m9a);
  visWhen(pvMd, (t) => t >= m9a && t < m9a + seg);
  visWhen(pvImg, (t) => t >= m9a + seg && t < m9a + seg * 2);
  visWhen(pvPdf, (t) => t >= m9a + seg * 2 && t < m9a + seg * 3);
  visWhen(pvVid, (t) => t >= m9a + seg * 3 && t < m11t - 0.05);

  // 选中行与面包屑、格式胶囊（F 驱动文本与颜色，无补间历史）
  const rowTimes = [m6t - 0.05, m8t, m9a, m9a + seg, m9a + seg * 2, m9a + seg * 3];
  F((t) => {
    let active = 0;
    for (let i = 0; i < rowTimes.length; i++) if (t >= rowTimes[i]) active = i;
    if (t >= m8t - 0.15 && t < m9a) active = 1;
    sideRows.forEach((r, i) => {
      r.style.backgroundColor = i === active ? '#dbeafe' : '#f8fafc';
      r.style.borderColor = i === active ? '#93c5fd' : '#e8edf5';
    });
    let fmt = '目录';
    if (t >= m8t && t < m9a) fmt = 'Python';
    else if (t >= m9a && t < m9a + seg) fmt = 'Markdown';
    else if (t >= m9a + seg && t < m9a + seg * 2) fmt = '图片';
    else if (t >= m9a + seg * 2 && t < m9a + seg * 3) fmt = 'PDF';
    else if (t >= m9a + seg * 3 && t < m11t - 0.05) fmt = '音视频';
    else if (t >= m11t - 0.05) fmt = '文件夹';
    if (fmtPill.textContent !== fmt) fmtPill.textContent = fmt;
    crumb.textContent = t >= m8t - 0.1 ? '主目录 / work' : '主目录';
  });

  // 图片微缩放、PDF 翻页与视频进度（纯 F）
  F((t) => {
    const u = clamp((t - (m9a + seg)) / Math.max(0.4, seg));
    picWrap.style.transform = `scale(${(1 + 0.1 * ease.out3(u)).toFixed(4)})`;
    const pu = clamp((t - (m9a + seg * 2 + seg * 0.45)) / 0.35);
    pgFront.style.transform = `translateX(${(22 * ease.out3(pu)).toFixed(1)}px)`;
    pgInd.textContent = t >= m9a + seg * 2 + seg * 0.5 ? '2 / 3' : '1 / 3';
    const vp = clamp((t - (m9a + seg * 3)) / Math.max(0.4, m9b - m9a - seg * 3));
    vFill.style.width = (60 + vp * 576).toFixed(1) + 'px';
    vTime.textContent = `00:${String(Math.floor(8 + vp * 40)).padStart(2, '0')}`;
  });

  // 多选压缩栏与 zip 结果（纯 F 区间显隐）
  const selBar = h('div', 'abs', win);
  px(selBar, 312, 688, 822, 100);
  css(selBar, { background: '#eff6ff', border: '1.5px solid #93c5fd', borderRadius: '20px' });
  const cbBox = h('div', 'abs', selBar); px(cbBox, 24, 28, 44, 44); css(cbBox, { background: '#2563eb', borderRadius: '10px' });
  svgIcon('check', cbBox, 8, 8, 28, '#ffffff', 2.6);
  textDiv(selBar, '已选 3 项', 84, 28, 170, 44, { fs: 26, weight: 700, color: '#1d4ed8' });
  pillTag(selBar, '压缩 .zip', 436, 22, 176, 56, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 24, radius: 28, shadow: false });
  pillTag(selBar, '解压', 628, 22, 146, 56, { bg: '#ffffff', color: '#1d4ed8', border: '#93c5fd', fs: 24, radius: 28, shadow: false });
  const zipOut = pillTag(win, 'archive.zip', 20, 624, 268, 54, { bg: '#fffbeb', color: '#92400e', border: '#f59e0b', fs: 24, font: '"Mono"', radius: 14, shadow: false });
  visWhen(selBar, (t) => t >= m10t + 0.15 && t < m11t - 0.05);
  visWhen(zipOut, (t) => t >= m10t + 0.8 && t < m11t - 0.05);

  // 长按上下文菜单（覆盖干净预览底 pvBlank，不压任何其他文字）
  const pvBlank = h('div', 'abs', pv);
  px(pvBlank, 0, 0, 822, 580);
  css(pvBlank, { background: '#f8fafc', borderRadius: '20px' });
  svgIcon('folder', pvBlank, 380, 250, 64, '#cbd5e1');
  visWhen(pvBlank, (t) => t >= m11t - 0.05 && t < m13t - 0.05);

  const ctxMenu = h('div', 'abs', win);
  px(ctxMenu, 392, 120, 456, 368);
  css(ctxMenu, { background: '#ffffff', border: '1.5px solid #cbd5e1', borderRadius: '24px', boxShadow: '0 24px 48px rgba(15,23,42,0.22)' });
  const ctxItems = [['设为工作区', 'folder'], ['在终端中打开', 'term'], ['压缩', 'zip'], ['重命名', 'edit']];
  const ctxRows = ctxItems.map(([nm, ic], i) => {
    const r = h('div', 'abs', ctxMenu);
    px(r, 18, 20 + i * 84, 420, 70);
    css(r, { background: '#ffffff', borderRadius: '16px' });
    const ico = svgIcon(ic, r, 20, 20, 30, '#334155');
    const txt = textDiv(r, nm, 66, 0, 330, 70, { fs: 26, weight: 600, color: '#0f172a' });
    return { r, ico, txt };
  });
  visWhen(ctxMenu, (t) => t >= m11t + 0.02 && t < m13t - 0.05);
  F((t) => {
    const on0 = t >= m11t + 0.5 && t < m12t - 0.05, on1 = t >= m12t + 0.05;
    ctxRows.forEach((row, i) => {
      const on = i === 0 ? on0 : i === 1 ? on1 : false;
      row.r.style.backgroundColor = on ? '#2563eb' : '#ffffff';
      row.txt.style.color = on ? '#ffffff' : '#0f172a';
    });
  });

  sfx('blip', m6t + 0.15, { p: 0.3, g: 0.6 });
  sfx('tick', m8t + 0.05, { p: 0.3, g: 0.5 });
  sfx('tick', m9a + 0.05, { p: 0.3, g: 0.5 });
  sfx('tick', m9a + seg + 0.05, { p: 0.3, g: 0.5 });
  sfx('pop', m9a + seg * 2 + 0.05, { p: 0.3, g: 0.5 });
  sfx('blip', m9a + seg * 3 + 0.05, { p: 0.3, g: 0.5 });
  sfx('pop', m10t + 0.8, { p: 0.3, g: 0.6 });
  sfx('pop', m11t + 0.05, { p: 0.3 });
  sfx('blip', m12t + 0.1, { p: 0.3 });
  // 代码打字音效（间隔 ≥0.07s）
  for (let k = 0; k < 26; k++) sfx('key', m8t + 0.1 + k * 0.075, { g: 0.35, p: 0.25 });

  // ── 右侧阶段 3：m13–m15 三个独立 fish 窗口 ──
  const R3 = h('div', 'abs', world);
  px(R3, 672, 0, 1158, 940);
  visWhen(R3, (t) => t >= m13t && t < m16t - 0.05);

  pillTag(R3, 'fish · 默认 Shell', 0, 126, 264, 56, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 25, radius: 28 });
  const winTabs = ['窗口 1', '窗口 2', '窗口 3'].map((nm, i) => pillTag(R3, nm, 640 + i * 166, 126, 154, 56, { bg: i === 0 ? '#dbeafe' : '#ffffff', color: i === 0 ? '#1d4ed8' : '#0f172a', border: i === 0 ? '#2563eb' : '#cbd5e1', fs: 25, radius: 28 }));

  const termSpecs = [
    { title: '构建 · cargo', color: '#60a5fa', lines: ['Compiling v0.4', 'Linking bin ...', 'rustc 2021', 'Finished ok', 'cargo test ok', '0 errors'], rate: 1.15 },
    { title: '服务 · :8080', color: '#5eead4', lines: ['GET /api 200', 'GET /app.js 200', 'POST /rpc 200', 'SSE open', 'keep-alive', 'GET /ok 200'], rate: 1.45 },
    { title: 'Python 执行', color: '#fbbf24', lines: ['Python 3.15', 'import math', 'run_job(42)', 'step 1/4 ok', 'step 2/4 ok', 'ret = 42.0'], rate: 1.05 },
  ];
  const termCards = termSpecs.map((ts, k) => {
    const card = h('div', 'abs', R3);
    px(card, k * 392, 212, 368, 612);
    css(card, { background: '#10151f', border: '2px solid #2b3547', borderRadius: '24px' });
    const dot = h('div', 'abs', card); px(dot, 20, 22, 12, 12); css(dot, { borderRadius: '50%', background: '#22c55e' });
    textDiv(card, ts.title, 42, 10, 310, 38, { fs: 23, weight: 600, color: '#f1f5f9' });
    const sep = h('div', 'abs', card); px(sep, 16, 60, 336, 1.5); css(sep, { background: '#283142' });
    const lineEls = [];
    for (let j = 0; j < 6; j++) {
      const d = textDiv(card, ts.lines[j], 20, 82 + j * 64, 328, 40, { fs: 23, color: j % 3 === 0 ? ts.color : '#cbd5e1', font: '"Mono", "Sans SC"' });
      lineEls.push(d);
    }
    const pBar = h('div', 'abs', card); px(pBar, 20, 562, 328, 10); css(pBar, { background: '#1e293b', borderRadius: '5px' });
    const pIn = h('div', 'abs', pBar); px(pIn, 0, 0, 120, 10); css(pIn, { background: ts.color, borderRadius: '5px' });
    return { card, lineEls, pIn, ts, t0: T('m14') + k * 0.55, lastStep: -1 };
  });
  F((t) => {
    for (const tc of termCards) {
      const step = t < tc.t0 ? 0 : Math.floor((t - tc.t0) * tc.ts.rate);
      if (step !== tc.lastStep) {
        for (let j = 0; j < 6; j++) tc.lineEls[j].textContent = tc.ts.lines[(step + j) % tc.ts.lines.length];
        tc.lastStep = step;
      }
      const w = t < tc.t0 ? 40 : 60 + ((t * 53 + tc.t0 * 17) % 268);
      tc.pIn.style.width = w.toFixed(1) + 'px';
    }
    // 窗口胶囊激活态（浅蓝底深字，对比度充足）
    let activeW = 0;
    if (t >= T('m14') + 0.1 && t < T('m15') + 0.1) activeW = 1;
    else if (t >= T('m15') + 0.1) activeW = 2;
    winTabs.forEach((wt, i) => {
      const on = i === activeW;
      wt.style.backgroundColor = on ? '#2563eb' : '#ffffff';
      wt.style.color = on ? '#ffffff' : '#0f172a';
    });
  });
  sfx('key', m13t + 0.3, { g: 0.6, p: -0.3 });
  sfx('pop', T('m14') + 0.1, { p: 0.2, g: 0.55 });
  sfx('pop', T('m15') + 0.1, { p: 0.3, g: 0.55 });

  // ── 右侧阶段 4 + 手机联动：m16–m19 共用主目录、页面卡住点重试不影响后台 ──
  const R4 = h('div', 'abs', world);
  px(R4, 672, 0, 1158, 940);
  visWhen(R4, (t) => t >= m16t - 0.05);

  const hubCard = h('div', 'abs', R4);
  px(hubCard, 0, 122, 1158, 496);
  css(hubCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 18px 38px rgba(15,23,42,0.08)' });
  pillTag(hubCard, '共用主目录  ~/work', 34, 26, 420, 58, { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', fs: 26, font: '"Mono", "Sans SC"', radius: 29 });
  const hubSvg = svg('svg', { viewBox: '0 0 1158 496', width: 1158, height: 496, style: 'position:absolute;left:0;top:0' }, hubCard);
  svg('path', { d: 'M170 120 V 128 H 989 M989 128 V 130', fill: 'none', stroke: '#cbd5e1', 'stroke-width': 3 }, hubSvg);
  svg('path', { d: 'M170 346 V 412 H 989 V 346', fill: 'none', stroke: '#93c5fd', 'stroke-width': 3, 'stroke-dasharray': '8 8' }, hubSvg);
  const nodes4 = [['开发', 'code', 40], ['文件', 'folder', 450], ['终端', 'term', 860]];
  nodes4.forEach(([nm, ic, nx]) => {
    const nd = h('div', 'abs', hubCard);
    px(nd, nx, 130, 258, 216);
    css(nd, { background: '#f8fafc', border: '2px solid #cbd5e1', borderRadius: '24px' });
    svgIcon(ic, nd, 103, 34, 52, '#2563eb', 1.9);
    textDiv(nd, nm, 20, 118, 218, 48, { fs: 30, weight: 700, align: 'center', color: '#0f172a' });
    textDiv(nd, nm === '开发' ? 'WebView' : 'Android 原生', 20, 168, 218, 34, { fs: 23, align: 'center', color: '#475569' });
  });
  const chipPy = pillTag(hubCard, 'demo.py', 74, 387, 190, 50, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 25, font: '"Mono"', radius: 25, shadow: false });
  F((t) => {
    const t0 = m16t + 0.6, t1 = m17t + 0.35;
    const u = ease.io3(clamp((t - t0) / Math.max(0.5, t1 - t0)));
    chipPy.style.left = lerp(74, 890, u).toFixed(1) + 'px';
    chipPy.style.top = '387px';
    chipPy.style.opacity = t < m16t ? '0' : '1';
  });

  const webStatus = h('div', 'abs', R4);
  px(webStatus, 0, 646, 560, 274);
  css(webStatus, { background: '#ffffff', border: '2px solid #cbd5e1', borderRadius: '24px' });
  textDiv(webStatus, '开发页 WebView', 26, 20, 360, 40, { fs: 26, weight: 700, color: '#0f172a' });
  const wsState = pillTag(webStatus, '正常显示', 26, 86, 230, 52, { bg: '#f0fdf4', color: '#15803d', border: '#86efac', fs: 24, radius: 26, shadow: false });
  pillTag(webStatus, '重试', 344, 156, 186, 68, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 28, radius: 34, shadow: false });

  const bgTerm = h('div', 'abs', R4);
  px(bgTerm, 592, 646, 566, 274);
  css(bgTerm, { background: '#10151f', border: '2px solid #15803d', borderRadius: '24px' });
  const bgDot = h('div', 'abs', bgTerm); px(bgDot, 24, 26, 12, 12); css(bgDot, { borderRadius: '50%', background: '#22c55e' });
  textDiv(bgTerm, '后台终端任务', 46, 12, 260, 40, { fs: 24, weight: 600, color: '#e2e8f0' });
  const bgLines = ['cargo build --release', 'Compiling core v0.4', 'Linking bin ...', 'rustc aarch64 ok', 'Compiling cli v0.4', 'Finished target'];
  const bgLineEls = [0, 1, 2].map((i) => textDiv(bgTerm, bgLines[i], 24, 66 + i * 42, 518, 34, { fs: 23, color: i === 0 ? '#5eead4' : '#cbd5e1', font: '"Mono"' }));
  const bgBarBg = h('div', 'abs', bgTerm); px(bgBarBg, 24, 206, 518, 14); css(bgBarBg, { background: '#1e293b', borderRadius: '7px' });
  const bgBarIn = h('div', 'abs', bgBarBg); px(bgBarIn, 0, 0, 40, 14); css(bgBarIn, { background: '#22c55e', borderRadius: '7px' });
  const bgPct = textDiv(bgTerm, '0%', 448, 12, 96, 38, { fs: 24, weight: 700, color: '#4ade80', font: '"Mono"', align: 'right' });
  let lastBgStep = -1;
  F((t) => {
    const dt = Math.max(0, t - m16t);
    const st = Math.floor(dt * 1.3);
    if (st !== lastBgStep) {
      for (let i = 0; i < 3; i++) bgLineEls[i].textContent = bgLines[(st + i) % bgLines.length];
      lastBgStep = st;
    }
    const p = (t * 9.5) % 100;
    bgBarIn.style.width = (40 + p * 4.7).toFixed(1) + 'px';
    bgPct.textContent = Math.round(p) + '%';
    // WebView 状态标签在卡住与恢复间切换
    let stTxt = '正常显示', stBg = '#f0fdf4', stCol = '#15803d', bd = '#86efac';
    if (t >= m18t - 0.05 && t < tRetry) { stTxt = '显示已停滞'; stBg = '#f1f5f9'; stCol = '#334155'; bd = '#94a3b8'; }
    else if (t >= tRetry) { stTxt = '重试已恢复'; }
    wsState.textContent = stTxt;
    wsState.style.backgroundColor = stBg; wsState.style.color = stCol; wsState.style.borderColor = bd;
    webStatus.style.backgroundColor = t >= tRetry ? '#f0fdf4' : (t >= m18t ? '#f8fafc' : '#ffffff');
    webStatus.style.borderColor = t >= tRetry ? '#15803d' : '#cbd5e1';
  });

  sfx('blip', m16t + 0.15, { p: 0.25, g: 0.55 });
  for (let k = 0; k < 12; k++) sfx('key', m17t + 0.45 + k * 0.07, { g: 0.35, p: -0.3 });
  sfx('blip', m17t + 1.65, { p: -0.3, g: 0.7 });
  touchDot(world, 672 + 437, 646 + 190, tRetry - 0.12, 36);
  sfx('pop', tRetry, { p: -0.3, g: 0.7 });
  sfx('chime', tRetry + 0.35, { p: 0.3, g: 0.7 });
  void wsState;
});
