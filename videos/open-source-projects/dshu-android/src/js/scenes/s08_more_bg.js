// 04 其它增强：手机后台保活与系统通知栏（服务状态、终端数量、实时计时）+ 默认环境背景提示写进系统提示词减少试错。
scene('more_bg', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, 24);

  const ph = phoneMockup(world, { x: 146, y: 92, w: 408, h: 828, cam: false, name: '后台保活手机' });
  const sw = ph.w, sh = ph.h;

  // 手机层 1：编译任务终端
  const tWrap = h('div', 'abs', ph.screen);
  px(tWrap, 0, 0, sw, sh);
  const fT = fishTermUI(tWrap, sw, sh, { title: '终端 1', sub: '~/work', lines: [] });
  typeText(fT.inputLine, '<span style="color:#5eead4">~/work</span> <span style="color:#93c5fd">&gt;</span> cargo build', c0 + 0.2, 16, { cursor: false, sfxGain: 0.45 });
  const logPool = ['Compiling core v0.4', 'Compiling cli v0.4', 'rustc aarch64 ok', 'Linking bin ...', 'Compiling utils', 'Checking deps'];
  const logEls = [0, 1, 2].map((i) => {
    const d = textDiv(fT.body, logPool[i], 0, 86 + i * 36, sw - 32, 32, { fs: 23, color: '#93c5fd', font: '"Mono", "Sans SC"', lh: 32 });
    return d;
  });
  const bProgBg = h('div', 'abs', fT.body); px(bProgBg, 0, 204, sw - 44, 12); css(bProgBg, { background: '#1e293b', borderRadius: '6px' });
  const bProgIn = h('div', 'abs', bProgBg); px(bProgIn, 0, 0, 40, 12); css(bProgIn, { background: '#2563eb', borderRadius: '6px' });
  F((t) => {
    const st = Math.floor(t * 1.1);
    for (let i = 0; i < 3; i++) {
      const txt = logPool[(st + i) % logPool.length];
      if (logEls[i].textContent !== txt) logEls[i].textContent = txt;
    }
    const p = 35 + ((t * 8) % 62);
    bProgIn.style.width = ((sw - 44) * p / 100).toFixed(1) + 'px';
  });

  // 手机层 2：切到天气应用
  const otherApp = h('div', 'abs', ph.screen);
  px(otherApp, 0, 0, sw, sh);
  css(otherApp, { backgroundColor: '#dbeafe', backgroundImage: 'linear-gradient(180deg, #bfdbfe 0%, #eff6ff 100%)' });
  statusBar(otherApp, sw, { time: '10:45' });
  textDiv(otherApp, '天气', 0, 80, sw, 44, { fs: 30, weight: 700, align: 'center', color: '#0f172a' });
  textDiv(otherApp, '24°', 0, 148, sw, 100, { fs: 78, weight: 300, align: 'center', color: '#0f172a', font: '"Inter"' });
  const sun = svg('svg', { viewBox: '0 0 100 100', width: 100, height: 100, style: 'position:absolute;left:' + (sw / 2 - 50) + 'px;top:266px' }, otherApp);
  svg('circle', { cx: 50, cy: 50, r: 26, fill: '#f59e0b' }, sun);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    svg('line', { x1: 50 + Math.cos(a) * 34, y1: 50 + Math.sin(a) * 34, x2: 50 + Math.cos(a) * 44, y2: 50 + Math.sin(a) * 44, stroke: '#f59e0b', 'stroke-width': 5, 'stroke-linecap': 'round' }, sun);
  }
  const wCard = h('div', 'abs', otherApp); px(wCard, 28, 400, sw - 56, 170); css(wCard, { background: '#ffffff', borderRadius: '24px' });
  textDiv(wCard, '移动办公中', 24, 22, sw - 104, 40, { fs: 25, weight: 600, color: '#0f172a' });
  textDiv(wCard, 'DSHU 已在后台继续编译', 24, 78, sw - 104, 40, { fs: 23, color: '#334155' });
  gestureBar(otherApp, sw, sh, false);

  // 手机层 3：通知栏下拉抽屉（深灰不透明）
  const shade = h('div', 'abs', ph.screen);
  px(shade, 0, 0, sw, Math.round(sh * 0.86));
  css(shade, { background: '#1b2432', borderRadius: '0 0 34px 34px', boxShadow: '0 20px 40px rgba(15,23,42,0.3)', zIndex: 40 });
  textDiv(shade, '10:45', 26, 20, 120, 40, { fs: 27, weight: 700, color: '#f8fafc', font: '"Inter"' });
  textDiv(shade, '12月30日 周三', sw - 220, 24, 194, 36, { fs: 23, color: '#cbd5e1', align: 'right' });
  const notif = h('div', 'abs', shade);
  px(notif, 20, 84, sw - 40, 268);
  css(notif, { background: '#2b3648', borderRadius: '22px' });
  appIcon(notif, 22, 24, 50, 12);
  textDiv(notif, 'DSHU', 86, 20, 140, 38, { fs: 26, weight: 700, color: '#ffffff' });
  textDiv(notif, '服务运行中', 86, 60, 200, 34, { fs: 23, color: '#86efac' });
  textDiv(notif, '终端 2 个运行中', 24, 122, 250, 38, { fs: 25, weight: 600, color: '#e2e8f0' });
  const shTimer = textDiv(notif, '04:12', sw - 196, 118, 166, 44, { fs: 32, weight: 700, color: '#5eead4', font: '"Mono"', align: 'right' });
  const nBarBg = h('div', 'abs', notif); px(nBarBg, 24, 190, sw - 88, 10); css(nBarBg, { background: '#1b2432', borderRadius: '5px' });
  const nBarIn = h('div', 'abs', nBarBg); px(nBarIn, 0, 0, 100, 10); css(nBarIn, { background: '#38bdf8', borderRadius: '5px' });
  textDiv(notif, '正在编译 · 点按返回', 24, 214, sw - 88, 34, { fs: 23, color: '#cbd5e1' });

  const qsCard = h('div', 'abs', shade);
  px(qsCard, 20, 370, sw - 40, 184);
  css(qsCard, { background: '#2b3648', borderRadius: '22px' });
  const mkSwitch = (parent, x, y, on) => {
    const tr = h('div', 'abs', parent); px(tr, x, y, 68, 38); css(tr, { background: on ? '#2563eb' : '#475569', borderRadius: '19px' });
    const kn = h('div', 'abs', tr); px(kn, on ? 32 : 4, 4, 30, 30); css(kn, { background: '#ffffff', borderRadius: '50%' });
    return { tr, kn };
  };
  textDiv(qsCard, '保持后台唤醒', 24, 22, 240, 38, { fs: 24, weight: 600, color: '#f1f5f9' });
  const sw1 = mkSwitch(qsCard, sw - 134, 22, false);
  textDiv(qsCard, '电池优化', 24, 90, 240, 38, { fs: 24, weight: 600, color: '#f1f5f9' });
  const sw2 = mkSwitch(qsCard, sw - 134, 90, true);
  const bOptNote = textDiv(qsCard, '电池优化限制已关闭', 24, 134, 300, 34, { fs: 23, color: '#86efac' });

  F((t) => {
    const base = 4 * 60 + 12 + Math.max(0, Math.floor(t - T('b3')));
    shTimer.textContent = `${String(Math.floor(base / 60) % 60).padStart(2, '0')}:${String(base % 60).padStart(2, '0')}`;
    css(nBarIn, { width: ((sw - 88) * (0.45 + 0.35 * ((t * 0.05) % 1))).toFixed(1) + 'px' });
    const tSh = T('b3') - 0.2;
    sw1.kn.style.left = t >= tSh + 0.5 ? '32px' : '4px';
    sw1.tr.style.backgroundColor = t >= tSh + 0.5 ? '#2563eb' : '#475569';
    sw2.kn.style.left = t >= tSh + 0.65 ? '4px' : '32px';
    sw2.tr.style.backgroundColor = t >= tSh + 0.65 ? '#475569' : '#2563eb';
    bOptNote.style.opacity = t >= tSh + 0.75 ? '1' : '0';
  });

  // b4 手机回到 DSHU 工具执行视图
  const agentView = h('div', 'abs', ph.screen);
  px(agentView, 0, 0, sw, sh);
  css(agentView, { background: '#f8fafc' });
  statusBar(agentView, sw, { time: '10:45' });
  const taskB = h('div', 'abs', agentView);
  px(taskB, 22, 66, sw - 44, 96);
  css(taskB, { background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '20px' });
  textDiv(taskB, '编译并检查当前项目', 22, 14, sw - 88, 38, { fs: 25, weight: 700, color: '#0f172a' });
  textDiv(taskB, 'Fedora 45 工作区', 22, 52, sw - 88, 32, { fs: 23, color: '#475569' });
  const toolRows = [['gcc', 'gcc -O2 main.c'], ['python3', 'python3 test.py'], ['git', 'git status']].map(([tag, cmd], i) => {
    const r = h('div', 'abs', agentView);
    px(r, 22, 190 + i * 130, sw - 44, 112);
    css(r, { background: '#ffffff', border: '1.5px solid #bbf7d0', borderRadius: '20px' });
    const ck = h('div', 'abs', r); px(ck, 18, 22, 40, 40); css(ck, { background: '#15803d', borderRadius: '50%' });
    svgIcon('check', ck, 8, 8, 24, '#ffffff', 2.6);
    textDiv(r, tag, 72, 14, sw - 120, 36, { fs: 24, weight: 700, color: '#15803d', font: '"Mono"' });
    textDiv(r, cmd, 24, 62, sw - 64, 36, { fs: 23, color: '#0f172a', font: '"Mono"' });
    return r;
  });

  const tB4 = T('b4');
  const tBg = T('b2') + 0.2, tShade = T('b3') - 0.2;
  visWhen(tWrap, (t) => t < tBg);
  visWhen(otherApp, (t) => t >= tBg && t < tShade);
  visWhen(shade, (t) => t >= tShade && t < tB4 + 0.05);
  visWhen(agentView, (t) => t >= tB4 + 0.05);
  toolRows.forEach((r, i) => {
    visWhen(r, (t) => t >= tB4 + 0.4 + i * 0.6);
  });

  fadeIn(ph.outer, c0 + 0.1, { y: 24, d: 0.55 });
  sfx('pop', tBg + 0.05, { p: -0.3, g: 0.6 });
  sfx('whoosh', tShade + 0.05, { g: 0.45, p: -0.3 });
  sfx('tick', tShade + 0.5, { p: -0.3, g: 0.6 });
  sfx('blip', tShade + 0.7, { p: -0.3, g: 0.5 });

  // ── 右侧阶段 1（b1–b3）：保活开关与放大的前台服务通知 ──
  const RG1 = h('div', 'abs', world);
  px(RG1, 640, 0, 1190, 940);
  const setCard = h('div', 'abs', RG1);
  px(setCard, 30, 130, 1110, 278);
  css(setCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 30px rgba(15,23,42,0.07)' });
  textDiv(setCard, '后台保活设置（设置 → 通用）', 34, 20, 720, 42, { fs: 27, weight: 700, color: '#0f172a' });

  const r1On = T('b1') + 0.05, r2On = T('b2') + 0.1;
  textDiv(setCard, '通知权限', 34, 84, 300, 48, { fs: 27, weight: 600, color: '#0f172a' });
  const tg1 = pillTag(setCard, '允许通知', 360, 86, 170, 46, { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', fs: 23, radius: 23, shadow: false });
  textDiv(setCard, '保持后台唤醒', 34, 154, 300, 48, { fs: 27, weight: 600, color: '#0f172a' });
  const tg2 = pillTag(setCard, '开启唤醒', 360, 156, 170, 46, { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', fs: 23, radius: 23, shadow: false });
  const tr1 = h('div', 'abs', setCard), kn1 = h('div', 'abs', tr1);
  px(tr1, 986, 89, 78, 44); css(tr1, { background: '#cbd5e1', borderRadius: '22px' }); px(kn1, 5, 5, 34, 34); css(kn1, { background: '#ffffff', borderRadius: '50%' });
  const tr2 = h('div', 'abs', setCard), kn2 = h('div', 'abs', tr2);
  px(tr2, 986, 159, 78, 44); css(tr2, { background: '#cbd5e1', borderRadius: '22px' }); px(kn2, 5, 5, 34, 34); css(kn2, { background: '#ffffff', borderRadius: '50%' });
  textDiv(setCard, '电池优化', 560, 84, 260, 48, { fs: 27, weight: 600, color: '#0f172a' });
  const bOptTag = pillTag(setCard, '关闭电池优化', 790, 86, 230, 46, { bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', fs: 23, radius: 23, shadow: false });
  textDiv(setCard, '切到别的应用，编译仍在后台继续', 560, 156, 520, 42, { fs: 24, color: '#475569' });

  const bigNotif = h('div', 'abs', RG1);
  px(bigNotif, 30, 448, 1110, 444);
  css(bigNotif, { background: '#1b2432', borderRadius: '32px', boxShadow: '0 22px 44px rgba(15,23,42,0.18)' });
  textDiv(bigNotif, 'Android 通知栏常驻卡片', 36, 26, 620, 42, { fs: 27, weight: 600, color: '#cbd5e1' });
  const nc = h('div', 'abs', bigNotif);
  px(nc, 36, 92, 1038, 310);
  css(nc, { background: '#2b3648', borderRadius: '26px' });
  appIcon(nc, 34, 32, 72, 17);
  textDiv(nc, 'DSHU', 124, 28, 200, 44, { fs: 32, weight: 800, color: '#ffffff' });
  const runPill = pillTag(nc, '服务运行中', 316, 30, 210, 48, { bg: '#14532d', color: '#86efac', border: '#15803d', fs: 25, radius: 24, shadow: false });
  textDiv(nc, '正在运行的终端数量', 34, 132, 420, 38, { fs: 24, color: '#cbd5e1' });
  textDiv(nc, '2 个终端运行中', 34, 178, 420, 48, { fs: 30, weight: 700, color: '#ffffff' });
  const bigTimer = textDiv(nc, '00:04:12', 700, 40, 300, 60, { fs: 46, weight: 800, color: '#5eead4', font: '"Mono"', align: 'right' });
  const bigBarBg = h('div', 'abs', nc); px(bigBarBg, 34, 256, 970, 14); css(bigBarBg, { background: '#1b2432', borderRadius: '7px' });
  const bigBarIn = h('div', 'abs', bigBarBg); px(bigBarIn, 0, 0, 120, 14); css(bigBarIn, { background: '#2563eb', borderRadius: '7px' });

  F((t) => {
    const base = 4 * 60 + 12 + Math.max(0, Math.floor(t - c0));
    bigTimer.textContent = `${String(Math.floor(base / 3600)).padStart(2, '0')}:${String(Math.floor(base / 60) % 60).padStart(2, '0')}:${String(base % 60).padStart(2, '0')}`;
    bigBarIn.style.width = (120 + ((t * 18) % 820)).toFixed(1) + 'px';
    const on1 = t >= r1On, on2 = t >= r2On;
    kn1.style.left = on1 ? '39px' : '5px'; tr1.style.backgroundColor = on1 ? '#2563eb' : '#cbd5e1';
    kn2.style.left = on2 ? '39px' : '5px'; tr2.style.backgroundColor = on2 ? '#2563eb' : '#cbd5e1';
    tg1.style.backgroundColor = on1 ? '#dcfce7' : '#f1f5f9';
    tg2.style.backgroundColor = on2 ? '#dcfce7' : '#f1f5f9';
    bOptTag.style.backgroundColor = t >= r2On + 0.4 ? '#dcfce7' : '#f1f5f9';
    runPill.style.opacity = t >= r2On ? '1' : '0';
  });
  visWhen(RG1, (t) => t < tB4 - 0.05);
  sfx('tick', r1On + 0.05, { p: 0.2, g: 0.6 });
  sfx('tick', r2On + 0.05, { p: 0.25, g: 0.6 });

  // ── 右侧阶段 2（b4–b6）：系统提示词追加与减少试错路径图 ──
  const RG2 = h('div', 'abs', world);
  px(RG2, 640, 0, 1190, 940);
  const doc = h('div', 'abs', RG2);
  px(doc, 30, 124, 1110, 448);
  css(doc, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 30px rgba(15,23,42,0.07)' });
  textDiv(doc, 'System Prompt', 34, 20, 380, 46, { fs: 30, weight: 800, color: '#0f172a', font: '"Mono"' });
  const envTg = h('div', 'abs', doc); px(envTg, 730, 20, 344, 52); css(envTg, { background: '#f8fafc', borderRadius: '26px', border: '1px solid #e2e8f0' });
  textDiv(envTg, '环境背景提示', 20, 0, 200, 52, { fs: 24, weight: 600, color: '#0f172a' });
  const envSwTr = h('div', 'abs', envTg); px(envSwTr, 250, 7, 78, 38); css(envSwTr, { background: '#cbd5e1', borderRadius: '19px' });
  const envSwKn = h('div', 'abs', envSwTr); px(envSwKn, 4, 4, 30, 30); css(envSwKn, { background: '#ffffff', borderRadius: '50%' });

  const frags = [
    '环境：PRoot 上的 Fedora 45 用户态',
    '身份：root 为模拟身份，无内核权限',
    '边界：无 systemd，不可运行 Docker',
    '预装工具：gcc / python3 / node / git',
  ];
  const tB5 = T('b5'), tB5b = T('b5b'), tB6 = T('b6');
  const fragTimes = [tB4 + 0.55, tB5 + 0.1, tB5 + Math.max(1.5, tB5b - tB5) * 0.42, tB5b + 0.05];
  frags.forEach((txt, i) => {
    const r = h('div', 'abs', doc);
    px(r, 34, 96 + i * 82, 1042, 66);
    css(r, { background: '#f8fafc', border: '1.5px solid #e2e8f0', borderRadius: '16px' });
    svgIcon('plus', r, 18, 19, 28, '#2563eb', 2.4);
    textDiv(r, txt, 60, 0, 960, 66, { fs: 25, weight: 600, color: '#0f172a' });
    visWhen(r, (t) => t >= fragTimes[i]);
  });
  visWhen(RG2, (t) => t >= tB4 - 0.05);

  // 下方工具选择路径图
  const pathCard = h('div', 'abs', RG2);
  px(pathCard, 30, 600, 1110, 324);
  css(pathCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 30px rgba(15,23,42,0.07)' });
  const pcSvg = svg('svg', { viewBox: '0 0 1110 324', width: 1110, height: 324, style: 'position:absolute;left:0;top:0' }, pathCard);
  svg('path', { d: 'M170 120 C 250 50, 380 30, 430 72 S 640 60, 700 76 C 800 90, 840 32, 880 58', fill: 'none', stroke: '#94a3b8', 'stroke-width': 4, 'stroke-dasharray': '9 8' }, pcSvg);
  svg('circle', { cx: 904, cy: 86, r: 36, fill: 'none', stroke: '#94a3b8', 'stroke-width': 4, 'stroke-dasharray': '6 6' }, pcSvg);
  pillTag(pathCard, 'systemctl', 420, 24, 174, 46, { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1', fs: 23, font: '"Mono"', radius: 12, shadow: false });
  pillTag(pathCard, 'docker', 630, 24, 148, 46, { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1', fs: 23, font: '"Mono"', radius: 12, shadow: false });
  textDiv(pathCard, '不可用的尝试打转', 730, 142, 340, 36, { fs: 23, color: '#b91c1c' });

  pillTag(pathCard, '模型', 26, 186, 124, 68, { bg: '#eff6ff', color: '#1d4ed8', border: '#2563eb', fs: 27, radius: 20 });
  const greenPath = svg('path', { d: 'M156 220 L1054 220', fill: 'none', stroke: '#15803d', 'stroke-width': 5, opacity: 0 }, pcSvg);
  [['gcc', 520], ['python3', 704], ['git', 888]].forEach(([nm, x]) => {
    pillTag(pathCard, nm, x, 244, 150, 50, { bg: '#dcfce7', color: '#14532d', border: '#15803d', fs: 24, font: '"Mono"', radius: 25, shadow: false });
  });
  const greyDot = svg('circle', { cx: 170, cy: 86, r: 9, fill: '#64748b' }, pcSvg);
  const greenDot = svg('circle', { cx: 156, cy: 220, r: 10, fill: '#15803d', opacity: 0 }, pcSvg);
  const greenLen = greenPath.getTotalLength();
  greenPath.style.strokeDasharray = greenLen + ' ' + greenLen;

  F((t) => {
    const onEnv = t >= tB4 + 0.2;
    envSwTr.style.backgroundColor = onEnv ? '#2563eb' : '#cbd5e1';
    envSwKn.style.left = onEnv ? '40px' : '4px';

    const tCap = Math.min(t, tB6 + 0.2);
    const u = ((tCap * 1.1) % 1 + 1) % 1, ang = u * Math.PI * 2;
    greyDot.setAttribute('cx', (904 + Math.cos(ang) * 36).toFixed(1));
    greyDot.setAttribute('cy', (86 + Math.sin(ang) * 36).toFixed(1));
    greyDot.setAttribute('opacity', t < tB6 + 0.1 ? '0.9' : Math.max(0, 0.9 - (t - tB6) * 2).toFixed(2));

    const gp = t < tB6 - 0.15 ? 0 : ease.io3(clamp((t - (tB6 - 0.15)) / 0.7));
    greenPath.style.strokeDashoffset = (greenLen * (1 - gp)).toFixed(1);
    greenPath.setAttribute('opacity', gp > 0 ? '1' : '0');
    const gu = ((t * 0.7) % 1 + 1) % 1;
    greenDot.setAttribute('cx', lerp(156, 1054, gu).toFixed(1));
    greenDot.setAttribute('opacity', t < tB6 - 0.3 ? '0' : Math.sin(gu * Math.PI).toFixed(3));
  });

  toolRows.forEach((_, i) => sfx('pop', tB4 + 0.42 + i * 0.6, { p: -0.2, g: 0.5 }));
  fragTimes.forEach((ft, i) => sfx(i % 2 ? 'tick' : 'pop', ft + 0.05, { p: 0.2, g: 0.5 }));
  sfx('chime', tB6 + 0.4, { p: 0.3, g: 0.65 });
});
