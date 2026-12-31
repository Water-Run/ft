// 场景 10：应用级数据脆弱性与双备份保险箱（Porcelain Studio 亮调摄影棚）
// 第一幕（d1–d4）：应用私有存储 vs 桌面系统环境对比，卸载动画直观展示应用级数据随之清空。
// 第二幕（d5–d6）：设置 → 存储管理双备份体系（加密 ZIP 个人备份 + .dshu 系统镜像）与升降级导出备份流。
scene('more_data', ({ root, s, c0 }) => {
  const world = h('div', 'world on-light', root);
  const cam = makeCamera(world);

  const t1 = T('d1'), t2 = T('d2'), t3 = T('d3'), t4 = T('d4'), t5 = T('d5'), t6 = T('d6');

  // ── 左侧：CNC 旗舰手机（前半显示系统卸载确认，后半切至 DSHU 存储管理页）──
  const ph = phoneMockup(world, { x: 96, y: 80, w: 396, h: 840, dark: false, name: '存储与备份演示手机' });
  statusBar(ph.screen, ph.w, { dark: false, time: '10:53' });
  gestureBar(ph.screen, ph.w, ph.h, false);

  // 手机画面 A（d1–d4）：Android 应用信息 + 卸载弹窗
  const scrUn = h('div', 'abs', ph.screen);
  px(scrUn, 0, 38, ph.w, ph.h - 54);
  css(scrUn, { background: '#f4f6fa' });
  appIcon(scrUn, Math.round(ph.w / 2 - 42), 92, 84, 20);
  textDiv(scrUn, 'DSHU', 24, 192, ph.w - 48, 38, { fs: 28, weight: 800, color: '#0f1115', align: 'center' });
  textDiv(scrUn, 'com.dshuai · 应用私有存储', 24, 236, ph.w - 48, 30, { fs: 22, color: '#525866', align: 'center' });

  const unDlg = h('div', 'abs', scrUn);
  px(unDlg, 22, 324, ph.w - 44, 248);
  css(unDlg, {
    background: '#ffffff', border: '1.5px solid #fecaca', borderRadius: '20px',
    boxShadow: '0 18px 40px rgba(15,23,42,0.14)',
  });
  textDiv(unDlg, '要卸载此应用吗？', 24, 28, ph.w - 92, 36, { fs: 26, weight: 800, color: '#0f1115' });
  textDiv(unDlg, '应用私有目录下的项目、对话与配置将一并清除。', 24, 78, ph.w - 92, 72, { fs: 22, color: '#525866', lh: 32, wrap: true });
  pillTag(unDlg, '取消', 24, 174, 134, 46, { dark: false, bg: '#f1f5f9', color: '#334155', border: '#cbd5e1', fs: 23, radius: 12, shadow: false });
  pillTag(unDlg, '卸载', 176, 174, 134, 46, { dark: false, bg: '#dc2626', color: '#ffffff', border: '#dc2626', fs: 23, radius: 12, shadow: false });
  fadeIn(unDlg, t3, { y: 16, d: 0.45 });
  touchDot(unDlg, 243, 197, t4 - 0.1, 26, '#dc2626');

  // 手机画面 B（d5–d6）：DSHU 设置 → 存储管理页
  const scrBk = h('div', 'abs', ph.screen);
  px(scrBk, 0, 38, ph.w, ph.h - 54);
  css(scrBk, { background: '#ffffff' });
  const nav = h('div', 'abs', scrBk);
  px(nav, 0, 0, ph.w, 60);
  css(nav, { borderBottom: '1px solid #e5eaf2' });
  svgIcon('arrowL', nav, 18, 17, 26, '#2563eb', 2.4);
  textDiv(nav, '存储管理', 56, 12, 240, 36, { fs: 26, weight: 700, color: '#0f1115', lh: 36 });

  const bkRows = [
    ['个人备份', '加密 .zip · 恢复码'],
    ['系统镜像', '.dshu · Fedora 45'],
    ['应用更新', '断点续传与签名校验'],
  ];
  bkRows.forEach(([nm, ds], i) => {
    const rw = h('div', 'abs', scrBk);
    px(rw, 18, 86 + i * 102, ph.w - 36, 84);
    css(rw, { background: '#f6f8fb', border: '1px solid #e2e8f0', borderRadius: '14px' });
    textDiv(rw, nm, 20, 12, 280, 32, { fs: 24, weight: 700, color: '#0f1115' });
    textDiv(rw, ds, 20, 48, 290, 26, { fs: 22, color: '#525866' });
  });
  pillTag(scrBk, '导出个人备份', 24, 434, ph.w - 48, 56, {
    dark: false, bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 25, radius: 14,
  });
  touchDot(scrBk, Math.round(ph.w / 2), 462, t5 + 0.45, 26, '#93c5fd');

  visFade(scrUn, s.start - 0.1, t5 - 0.05, 0.22);
  visFade(scrBk, t5 - 0.05, s.end + 1, 0.22);

  // ── 右侧 Phase A（d1–d4）：应用级存储 vs 正常系统环境 ──
  const rightA = h('div', 'abs', world);
  px(rightA, 548, 76, 1272, 844);
  sceneHeader(rightA, '04 · APP-LEVEL STORAGE RISK', '应用级存储更脆弱：卸载即清空全部数据', 0, 0, 1240, false);

  // 左对比卡：Android 应用级数据（d4 卸载消散！）
  const appCard = h('div', 'abs surf-light', rightA);
  px(appCard, 0, 124, 616, 678);
  css(appCard, { borderTop: '6px solid #dc2626' });
  textDiv(appCard, 'Android 应用级存储', 30, 26, 400, 38, { fs: 30, weight: 800, color: '#0f1115' });
  textDiv(appCard, '/data/data/com.dshuai/files', 30, 72, 520, 30, { fs: 22, font: '"Mono"', color: '#dc2626' });

  const sandItems = [
    ['folder', '主目录项目 ~/work',      '代码与全部工作区文件'],
    ['chat',   '对话与跨会话记忆',       '~/.dsh-uncensored'],
    ['layers', '内置 Fedora 与本机备份', '同属应用私有目录'],
  ];
  const sandEls = sandItems.map(([ic, nm, ds], i) => {
    const it = h('div', 'abs surf-light-2', appCard);
    px(it, 30, 134 + i * 124, 556, 102);
    svgIcon(ic, it, 22, 34, 30, '#2563eb', 2);
    textDiv(it, nm, 70, 18, 460, 34, { fs: 25, weight: 700, color: '#0f1115' });
    textDiv(it, ds, 70, 56, 460, 30, { fs: 22, font: '"Mono", "Sans SC"', color: '#525866' });
    return it;
  });

  // 卸载清空警告条（d4 亮起，同时上方三块数据淡出变虚）
  const wipeWarn = h('div', 'abs', appCard);
  px(wipeWarn, 30, 540, 556, 104);
  css(wipeWarn, { background: '#fef2f2', border: '2px solid #dc2626', borderRadius: '16px' });
  svgIcon('trash', wipeWarn, 24, 34, 34, '#dc2626', 2.2);
  textDiv(wipeWarn, '一旦卸载应用，以上数据全部清空', 74, 32, 460, 40, { fs: 26, weight: 800, color: '#991b1b', lh: 40 });

  F((t) => {
    const u = clamp((t - t4) / 0.85);
    sandEls.forEach((el, idx) => {
      el.style.opacity = (1 - u * 0.72).toFixed(3);
      el.style.transform = `translateY(${(u * (10 + idx * 5)).toFixed(1)}px)`;
    });
  });
  fadeIn(wipeWarn, t4 - 0.1, { y: 12, d: 0.38 });

  // 右对比卡：正常桌面系统环境（独立稳固）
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

  // ── 右侧 Phase B（d5–d6）：两套分开的备份工具 + 升降级前导出备份流程 ──
  const rightB = h('div', 'abs', world);
  px(rightB, 548, 76, 1272, 844);
  sceneHeader(rightB, '04 · ENCRYPTED BACKUP & SYSTEM IMAGE', '个人备份与系统镜像分开保存，大操作前先导出', 0, 0, 1240, false);

  // 上排双卡：个人备份（加密 ZIP） + 系统镜像（.dshu）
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

  // 下排（d6）：导出到外部安全存储动画 + 升级/降级提醒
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

  // 滑行导出的加密 ZIP 胶囊
  const expRail = h('div', 'abs', safeFlow);
  px(expRail, 412, 186, 448, 6);
  css(expRail, { background: '#cbd5e1', borderRadius: '3px' });
  const zipFly = pillTag(safeFlow, 'dshu-backup.zip', 420, 164, 232, 50, {
    dark: false, bg: '#2563eb', color: '#ffffff', border: '#1d4ed8', font: '"Mono"', fs: 22, radius: 14,
  });
  F((t) => {
    const u = ease.io3(clamp((t - t5) / Math.max(1.2, s.end - t5 - 0.6)));
    zipFly.style.left = lerp(420, 628, u).toFixed(1) + 'px';
  });

  visFade(rightB, t5 - 0.05, s.end + 1, 0.24);
  fadeIn(ph.outer, c0 + 0.05, { x: -20, y: 0, d: 0.48 });
  fadeIn(appCard, t1, { y: 18, d: 0.48 });
  fadeIn(sysCard, t3 - 0.1, { y: 18, d: 0.48 });
  fadeIn(bPersonal, t5, { y: 16, d: 0.45 });
  fadeIn(bSystem, t5 + 0.2, { y: 16, d: 0.45 });
  fadeIn(safeFlow, t6 - 0.25, { y: 18, d: 0.48 });

  sfx('pop', t1, { g: 0.45 });
  sfx('error', t4, { g: 0.45 });
  sfx('whoosh', t5, { g: 0.45 });
  sfx('chime', t6 + 0.3, { g: 0.48 });

  camDrift(cam, s, -22);
});
