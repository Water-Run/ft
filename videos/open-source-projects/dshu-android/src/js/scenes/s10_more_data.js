// 场景 10：应用级数据脆弱性与双备份保险箱（Porcelain Studio 亮调摄影棚）
// 第一幕（d1–d4）：应用私有存储 vs 常规桌面系统对比，触控点击「卸载」后应用级数据真实沉降消散；
// 第二幕（d5–d6）：像素级 DSHU 存储管理页（对齐 StorageScreen.kt，五色动态用量条 + 按钮弹簧点击）+ AES-256 加密备份滑行导出流！
scene('more_data', ({ root, s, c0 }) => {
  const world = h('div', 'world on-light', root);
  const cam = makeCamera(world);

  const t1 = T('d1'), t2 = T('d2'), t3 = T('d3'), t4 = T('d4'), t5 = T('d5'), t6 = T('d6');

  // ── 左侧：CNC 旗舰手机（前半卸载弹窗 → 后半像素级 StorageScreen 存储管理）──
  const ph = phoneMockup(world, { x: 96, y: 80, w: 396, h: 840, dark: false, name: '存储与备份演示手机', sweepT0: c0 });

  // 画面 A（d1–d4）：Android 应用信息与卸载确认弹窗
  const scrUn = h('div', 'abs', ph.screen);
  px(scrUn, 0, 0, ph.w, ph.h);
  css(scrUn, { background: '#f4f6fa' });
  statusBar(scrUn, ph.w, { dark: false, time: '10:53' });
  gestureBar(scrUn, ph.w, ph.h, false);
  appIcon(scrUn, Math.round(ph.w / 2 - 42), 130, 84, 20);
  textDiv(scrUn, 'DSHU', 24, 230, ph.w - 48, 38, { fs: 28, weight: 800, color: '#0f1115', align: 'center' });
  textDiv(scrUn, 'com.dshuai · 应用私有存储', 24, 274, ph.w - 48, 30, { fs: 22, color: '#525866', align: 'center' });

  const unDlg = h('div', 'abs', scrUn);
  px(unDlg, 22, 362, ph.w - 44, 248);
  css(unDlg, {
    background: '#ffffff', border: '1.5px solid #fecaca', borderRadius: '20px',
    boxShadow: '0 18px 40px rgba(15,23,42,0.14)',
  });
  textDiv(unDlg, '要卸载此应用吗？', 24, 28, ph.w - 92, 36, { fs: 26, weight: 800, color: '#0f1115' });
  textDiv(unDlg, '应用私有目录下的项目、对话与配置将一并清除。', 24, 78, ph.w - 92, 72, { fs: 22, color: '#525866', lh: 32, wrap: true });
  pillTag(unDlg, '取消', 24, 174, 134, 46, { dark: false, bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', fs: 23, radius: 12, shadow: false });
  const unBtn = pillTag(unDlg, '卸载', 176, 174, 134, 46, { dark: false, bg: '#dc2626', color: '#ffffff', border: '#dc2626', fs: 23, radius: 12, shadow: false });
  fadeIn(unDlg, t3, { y: 18, s: 0.94, d: 0.45, ease: 'back.out(1.6)' });
  pointerRig(unDlg, [
    { t: t3 + 0.4, x: 204, y: 232 },
    { t: t4 - 0.1, x: 282, y: 206, tap: true },
  ], { color: '#dc2626', start: t3 + 0.3, end: t4 + 0.45 });

  // 画面 B（d5–d6）：像素级 DSHU 存储管理页（对齐 StorageScreen.kt！）
  const scrBk = h('div', 'abs', ph.screen);
  px(scrBk, 0, 0, ph.w, ph.h);
  const storUI = dshuStorageUI(scrBk, ph.w, ph.h);
  pointerRig(scrBk, [
    { t: t5 + 0.20, x: storUI.expCenter.x + 56, y: storUI.expCenter.y + 44 },
    { t: t5 + 0.65, x: storUI.expCenter.x,      y: storUI.expCenter.y, tap: true },
  ], { color: '#2563eb', start: t5 + 0.15, end: s.end, z: 50 });

  visFade(scrUn, s.start - 0.1, t5 - 0.05, 0.22);
  visFade(scrBk, t5 - 0.05, s.end + 1, 0.22);

  // ── 右侧 Phase A（d1–d4）：应用级存储 vs 正常系统环境 ──
  const rightA = h('div', 'abs', world);
  px(rightA, 548, 76, 1272, 844);
  sceneHeader(rightA, '04 · APP-LEVEL STORAGE RISK', '应用级存储更脆弱：卸载即清空全部数据', 0, 0, 1240, false);

  const appCard = h('div', 'abs surf-light', rightA);
  px(appCard, 0, 124, 616, 678);
  css(appCard, { borderTop: '6px solid #dc2626' });
  textDiv(appCard, 'Android 应用级存储', 30, 26, 400, 38, { fs: 30, weight: 800, color: '#0f1115' });
  textDiv(appCard, '/data/data/com.dshuai/files', 30, 72, 520, 30, { fs: 22, font: '"Mono"', color: '#dc2626' });

  const sandEls = [
    ['folder', '主目录项目 ~/work',      '代码与全部工作区文件'],
    ['chat',   '对话与跨会话记忆',       '~/.dsh-uncensored'],
    ['layers', '内置 Fedora 与本机备份', '同属应用私有目录'],
  ].map(([ic, nm, ds], i) => {
    const it = h('div', 'abs surf-light-2', appCard);
    px(it, 30, 134 + i * 124, 556, 102);
    svgIcon(ic, it, 22, 34, 30, '#2563eb', 2);
    textDiv(it, nm, 70, 18, 460, 34, { fs: 25, weight: 700, color: '#0f1115' });
    textDiv(it, ds, 70, 56, 460, 30, { fs: 22, font: '"Mono", "Sans SC"', color: '#525866' });
    return it;
  });

  const wipeWarn = h('div', 'abs', appCard);
  px(wipeWarn, 30, 540, 556, 104);
  css(wipeWarn, { background: '#fef2f2', border: '2px solid #dc2626', borderRadius: '16px' });
  svgIcon('trash', wipeWarn, 24, 34, 34, '#dc2626', 2.2);
  textDiv(wipeWarn, '一旦卸载应用，以上数据全部清空', 74, 32, 460, 40, { fs: 26, weight: 800, color: '#991b1b', lh: 40 });

  const sysCard = h('div', 'abs surf-light', rightA);
  px(sysCard, 656, 124, 616, 678);
  css(sysCard, { borderTop: '6px solid #15803d' });
  textDiv(sysCard, '常规系统环境（桌面）', 30, 26, 420, 38, { fs: 30, weight: 800, color: '#0f1115' });
  textDiv(sysCard, '独立用户目录与系统分区', 30, 72, 520, 30, { fs: 22, color: '#15803d' });

  ['独立用户主目录与项目盘', '重装或卸载软件不删个人文件', '系统级文件系统持久保存'].forEach((nm, i) => {
    const it = h('div', 'abs surf-light-2', sysCard);
    px(it, 30, 134 + i * 124, 556, 102);
    svgIcon('shield', it, 22, 34, 30, '#15803d', 2);
    textDiv(it, nm, 70, 32, 460, 38, { fs: 25, weight: 700, color: '#0f1115', lh: 38 });
  });
  const stableTag = h('div', 'abs', sysCard);
  px(stableTag, 30, 540, 556, 104);
  css(stableTag, { background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '16px' });
  svgIcon('check', stableTag, 24, 34, 34, '#15803d', 2.4);
  textDiv(stableTag, '数据生命周期与单个软件解耦', 74, 32, 460, 40, { fs: 25, weight: 700, color: '#166534', lh: 40 });

  visFade(rightA, c0 - 0.1, t5 - 0.05, 0.24);

  // ── 右侧 Phase B（d5–d6）：两套独立备份工具 + AES-256 加密包实时导出滑行流 ──
  const rightB = h('div', 'abs', world);
  px(rightB, 548, 76, 1272, 844);
  sceneHeader(rightB, '04 · ENCRYPTED BACKUP & SYSTEM IMAGE', '个人备份与系统镜像分开保存，大操作前先导出', 0, 0, 1240, false);

  const bPersonal = h('div', 'abs surf-light', rightB);
  px(bPersonal, 0, 124, 616, 328);
  css(bPersonal, { borderTop: '6px solid #2563eb' });
  svgIcon('zip', bPersonal, 30, 30, 38, '#2563eb', 2);
  textDiv(bPersonal, '个人备份（加密 ZIP）', 82, 28, 380, 40, { fs: 29, weight: 800, color: '#0f1115' });
  pillTag(bPersonal, 'AES-256', 476, 26, 114, 36, { dark: false, bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', font: '"Mono"', fs: 22, radius: 10, shadow: false });
  textDiv(bPersonal, '• 包含主目录项目、对话记录、配置与隐藏文件', 30, 102, 556, 36, { fs: 23, color: '#1e293b' });
  textDiv(bPersonal, '• 每次导出生成独立随机恢复码，导出后自动复读校验', 30, 154, 556, 68, { fs: 23, color: '#525866', lh: 34, wrap: true });
  pillTag(bPersonal, '适合换设备与卸载前留底', 30, 250, 340, 44, { dark: false, bg: '#eef3fd', color: '#1d4ed8', border: '#bfdbfe', fs: 22, radius: 12, shadow: false });

  const bSystem = h('div', 'abs surf-light', rightB);
  px(bSystem, 656, 124, 616, 328);
  css(bSystem, { borderTop: '6px solid #15803d' });
  svgIcon('layers', bSystem, 30, 30, 38, '#15803d', 2);
  textDiv(bSystem, '系统镜像（.dshu）', 82, 28, 360, 40, { fs: 29, weight: 800, color: '#0f1115' });
  pillTag(bSystem, '独立存放', 476, 26, 114, 36, { dark: false, bg: '#f0fdf4', color: '#15803d', border: '#86efac', fs: 22, radius: 10, shadow: false });
  textDiv(bSystem, '• 包含 Fedora 45 系统、自装 dnf 软件包与环境配置', 30, 102, 556, 36, { fs: 23, color: '#1e293b' });
  textDiv(bSystem, '• 与项目对话彻底分离，重装或升级系统不伤个人资料', 30, 154, 556, 68, { fs: 23, color: '#525866', lh: 34, wrap: true });
  pillTag(bSystem, '恢复时旧系统自动留底可换回', 30, 250, 380, 44, { dark: false, bg: '#f0fdf4', color: '#15803d', border: '#86efac', fs: 22, radius: 12, shadow: false });

  const safeFlow = h('div', 'abs surf-light', rightB);
  px(safeFlow, 0, 488, 1272, 314);
  textDiv(safeFlow, '升级、降级、重装等大操作前建议导出备份', 34, 26, 860, 40, { fs: 29, weight: 800, color: '#0f1115' });
  pillTag(safeFlow, '存储升级 v3 不可直接降级', 908, 24, 330, 42, { dark: false, bg: '#fef3c7', color: '#92400e', border: '#f59e0b', fs: 22, radius: 12, shadow: false });

  const srcBox = h('div', 'abs surf-light-2', safeFlow);
  px(srcBox, 34, 108, 360, 168);
  textDiv(srcBox, 'DSHU 应用私有目录', 24, 26, 312, 36, { fs: 25, weight: 700, color: '#0f1115', align: 'center' });
  textDiv(srcBox, '主目录 · 对话 · 配置', 24, 82, 312, 34, { fs: 23, color: '#525866', align: 'center' });

  const dstBox = h('div', 'abs', safeFlow);
  px(dstBox, 878, 108, 360, 168);
  css(dstBox, { background: '#f0fdf4', border: '2px solid #15803d', borderRadius: '16px' });
  svgIcon('shield', dstBox, 158, 22, 44, '#15803d', 2);
  textDiv(dstBox, '外部安全位置（SAF 导出）', 20, 78, 320, 36, { fs: 25, weight: 800, color: '#166534', align: 'center' });
  textDiv(dstBox, '独立于应用生命周期', 20, 120, 320, 30, { fs: 22, color: '#15803d', align: 'center' });

  const expRail = h('div', 'abs', safeFlow);
  px(expRail, 412, 186, 448, 8);
  css(expRail, { background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' });
  const expRailFill = h('div', 'abs', expRail);
  px(expRailFill, 0, 0, 0, 8);
  css(expRailFill, { background: 'linear-gradient(90deg, #2563eb, #15803d)' });

  const zipFly = pillTag(safeFlow, 'dshu-backup.zip', 420, 164, 232, 50, {
    dark: false, bg: '#2563eb', color: '#ffffff', border: '#1d4ed8', font: '"Mono"', fs: 22, radius: 14,
  });

  F((t) => {
    const up = pressPulse(t, t4 - 0.1, 0.24);
    unBtn.style.transform = `scale(${(1 - up * 0.08).toFixed(3)})`;

    const u = clamp((t - t4) / 0.85);
    sandEls.forEach((el, idx) => {
      el.style.opacity = (1 - u * 0.74).toFixed(3);
      el.style.transform = `translateY(${(u * (12 + idx * 6)).toFixed(1)}px)`;
    });

    storUI.setProgress(clamp((t - t5) / 1.1), pressPulse(t, t5 + 0.65, 0.26));

    const eu = ease.io3(clamp((t - (t5 + 0.7)) / Math.max(1.2, s.end - t5 - 1.2)));
    zipFly.style.left = lerp(420, 628, eu).toFixed(1) + 'px';
    expRailFill.style.width = (eu * 448).toFixed(1) + 'px';
    dstBox.style.boxShadow = eu > 0.9 ? '0 0 0 4px rgba(21,128,61,0.18)' : 'none';
  });

  visFade(rightB, t5 - 0.05, s.end + 1, 0.24);
  fadeIn(ph.outer, c0 + 0.05, { x: -20, y: 0, d: 0.48 });
  fadeIn(appCard, t1, { y: 18, d: 0.48 });
  fadeIn(sysCard, t3 - 0.1, { y: 18, d: 0.48 });
  fadeIn(wipeWarn, t4 - 0.1, { y: 12, d: 0.38 });
  fadeIn(bPersonal, t5, { y: 16, d: 0.45 });
  fadeIn(bSystem, t5 + 0.2, { y: 16, d: 0.45 });
  fadeIn(safeFlow, t6 - 0.25, { y: 18, d: 0.48 });

  sfx('pop', t1, { g: 0.45 });
  sfx('error', t4, { g: 0.45 });
  sfx('whoosh', t5, { g: 0.45 });
  sfx('blip', t5 + 0.65, { g: 0.48, p: -0.3 });
  sfx('chime', t6 + 0.3, { g: 0.48 });

  camDrift(cam, s, -22);
});
