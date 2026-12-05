// 历史：一条时间轴（2018 公布 → 2019 配置文件、1903 正式提供 → 2022 22H2 → 2024 24H2 命令行 wsb）。终端里照录本机 wsb --help 的输出。
scene('history', ({ root, s }) => {
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);                                // 镜头不动：屏幕就是一块固定的桌面
  const { fx, top } = layer(world);
  wallpaper(world);
  const htb = taskbar(world); htb.items.run.style.opacity = 0;
  const card = h('div', 'abs', world); px(card, 110, 130, 1700, 330); css(card, { background: 'rgba(249,249,249,.92)', backdropFilter: 'blur(40px)', borderRadius: '8px', boxShadow: 'var(--sh)' }); card.dataset.name = '时间轴';
  pic(card, 'app-sbapp.png', 36, 28, 48, 48);
  const ct = txt(card, 't-h', 'Windows 沙盒的历史', 100, 26);
  const axis = blk(card, '', 60, 150, 1580, 6); css(axis, { background: 'var(--stroke2)', borderRadius: '3px' });
  const prog = blk(card, '', 60, 150, 0, 6); css(prog, { background: 'var(--ac)', borderRadius: '3px' }); prog.dataset.name = '进度';
  const NODES = [
    [100, '2018 年 12 月', '公布', 'Windows 10 预览版 18305', null, T('h1') + 0.1],
    [430, '2019 年 2 月', '.wsb 配置文件', '预览版 18342', 'ico-wsb.png', T('h2', '配置文件') - 0.3],
    [760, '2019 年', '正式提供', 'Windows 10 1903', null, T('h2', '一九零三')],
    [1090, '2022 年', '沙盒内重启保留数据', 'Windows 11 22H2', null, Tend('h2') + 0.1],
    [1420, '2024 年', '命令行工具 wsb', 'Windows 11 24H2', 'app-terminal.png', T('h3', '命令行')],
  ];
  const tStart = Q(T('h1') - 0.4);
  fromTo(card, tStart, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: FLUENT }); sfx('whoosh', tStart, { g: 0.4 });
  fromTo(axis, tStart + 0.2, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.6, ease: FLUENT });
  let lastX = 0, lastEnd = 0;
  NODES.sort((a, b) => a[5] - b[5]).forEach(([x, year, what, ver, icon, t]) => {
    const tt = Q(t);
    const dot = blk(card, '', 60 + x - 12, 141, 24, 24); css(dot, { borderRadius: '50%', background: 'var(--ac)', outline: '4px solid #FFF' }); dot.dataset.name = year;
    const y1 = txt(card, '', year, 60 + x - 12, 184); css(y1, { font: '600 30px/40px "SegUIVar", "YaHeiUI"', color: 'var(--ac)' });
    const w1 = txt(card, '', what, 60 + x - 12, 226); css(w1, { font: '600 30px/40px "SegUIVar", "YaHeiUI"' });
    const v1 = txt(card, 't-s', ver, 60 + x - 12, 268);
    const p0 = Math.max(lastEnd + 0.1, tt - 1.6);                // 进度线在两个节点之间慢慢走过去
    fromTo(prog, p0, { width: lastX }, { width: x, duration: tt - p0 + 0.05, ease: 'power1.inOut', immediateRender: false }); lastX = x; lastEnd = tt + 0.05;
    const first = year.startsWith('2018'), tw = first ? Q(T('h1', '公布')) - 0.2 : tt + 0.12, tv = first ? Q(T('h1', '预览版')) : tt + 0.18;
    pop(dot, tt, { s: 0.3 }); fin(y1, tt + 0.05, { from: { y: 8 } }); fin(w1, tw, { from: { y: 8 } }); fin(v1, tv, { from: { y: 8 } });
    if (first) { sfx('tick', tw, { g: 0.4, p: -0.7 }); sfx('tick', tv, { g: 0.35, p: -0.7 }); }
    if (tt - p0 > 1) sfx('whoosh', p0, { g: 0.25, p: (x - 760) / 900 });
    sfx('pop', tt, { g: 0.5, p: (x - 760) / 900 });
  });
  set(prog, 0, { width: 0 });
  // 讲到的每一个节点，下方换上一张大卡片
  const FEAT = [
    ['app-sbapp.png', '首次公布', 'Windows 10 专业版、企业版 · 预览版 18305', T('h1') + 0.3, T('h2') - 0.2, null, '18305', T('h1', '预览版')],
    ['ico-settings.png', '正式提供', 'Windows 10 1903 · 2019 年', T('h2') + 0.05, T('h2', '配置文件') - 0.25, null, '1903', T('h2', '一九零三')],
    ['ico-wsb.png', '.wsb 配置文件', '预览版 18342 起 · 用 XML 写启动设置', T('h2', '配置文件'), T('h3') - 0.55, '<Configuration>\n  <Networking>Disable</Networking>\n</Configuration>', '18342', T('h2', '配置文件') + 0.4],
  ];
  FEAT.forEach(([icon, title, sub, a, b, code, big, tb]) => {
    const c = h('div', 'abs', world); px(c, 340, 500, 1240, 340); css(c, { background: 'rgba(249,249,249,.94)', borderRadius: '8px', boxShadow: 'var(--sh)' }); c.dataset.name = title;
    pic(c, icon, 56, 56, 160, 160);
    const ft = txt(c, '', title, 260, 64); css(ft, { font: '600 64px/80px "SegUIVar", "YaHeiUI"' });
    const fs = txt(c, 't-b', sub, 264, 160); fs.style.color = 'var(--tx2)';
    if (code) { const cd = txt(c, 'code', esc(code), 264, 214); css(cd, { fontSize: '26px', lineHeight: '34px' }); }
    const bg = txt(c, '', big, 860, 120); css(bg, { font: '600 120px/1 "SegUIVar"', color: 'var(--ac)', width: '340px', textAlign: 'right' }); bg.dataset.name = big;
    fin(bg, Q(tb), { from: { scale: 1.06, x: 20 }, d: 0.4, ease: FLUENT }); sfx('thud', Q(tb), { g: 0.4 });
    fromTo(c, Q(a), { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: FLUENT });
    fromTo(c, Q(b), { autoAlpha: 1, x: 0 }, { autoAlpha: 0, x: -60, duration: 0.25, ease: 'power2.in', immediateRender: false });
    sfx('whoosh', Q(a), { g: 0.3 });
  });
  // h3：终端里运行 wsb --help（输出照录本机）
  const tm = h('div', 'term', world); px(tm, 340, 490, 1240, 370); tm.dataset.name = '终端';
  const tbar = blk(tm, '', 0, 0, 1240, 56); tbar.style.background = '#1F1F1F';
  const tab = blk(tbar, '', 12, 8, 300, 48); css(tab, { background: '#0C0C0C', borderRadius: '8px 8px 0 0' });
  pic(tab, 'app-terminal.png', 14, 10, 28, 28);
  const tabT = txt(tab, '', 'Windows PowerShell', 52, 6); css(tabT, { font: '400 24px/34px "SegUIVar"', color: '#FFF' });
  [0xE921, 0xE922, 0xE8BB].forEach((c, i) => glyph(tbar, c, 1240 - 220 + i * 74, 16, 24, '#FFF'));
  const OUT = ['Description:', '  Windows 沙盒命令行接口 (CLI)', 'Commands:', '  StartSandbox, start         启动 Windows 沙盒的实例。', '  ListRunningSandboxes, list  列出所有正在运行的 Windows 沙盒环境的 ID。', '  ShareFolder, share          将文件夹从主机共享到 Windows 沙盒会话。', '  StopSandbox, stop           终止正在运行的 Windows 沙盒。'];
  const cmd = txt(tm, 'code', '', 24, 72);
  const tT = Q(T('h3') - 0.5);
  winOpen(tm, tT, { y: 30 }); sfx('pop', tT, { g: 0.4 });
  const tTyped = typeText(cmd, 'PS C:\\&gt; <span style="color:#F9F1A5">wsb</span> --help', tT + 0.3, 30, { cursorUntil: tT + 1.2 });
  OUT.forEach((l, i) => { const e = txt(tm, 'code', esc(l), 24, 108 + i * 36); e.dataset.name = l.trim(); fin(e, tTyped + 0.15 + i * 0.07, { d: 0.12 }); });
  sfx('blip', tTyped + 0.15, { g: 0.4 });
  const hlC = blk(tm, '', 16, 108 + 2 * 36 + 34, 1208, 4 * 36); css(hlC, { background: 'rgba(0, 120, 212, .28)', borderRadius: '4px' }); tm.insertBefore(hlC, tm.firstChild.nextSibling);
  fin(hlC, Q(T('h3', '命令行') + 0.9)); sfx('tick', Q(T('h3', '命令行') + 0.9), { g: 0.4 });
  // 本机：沙盒现在是一个单独更新的应用（版本号读自本机 Get-AppxPackage）
  const now = h('div', 'card', world); px(now, 1600, 490, 260, 200); now.dataset.name = '本机的版本';
  pic(now, 'app-sbapp.png', 24, 22, 56, 56);
  const nt = txt(now, 't-s', '本机', 92, 32); const nv = txt(now, '', '0.8.114', 24, 96); css(nv, { font: '600 40px/52px "SegUIVar"' });
  const nk = txt(now, 't-s', 'Windows 沙盒应用', 24, 148); fin(nk, Q(Tend('h3') + 0.6), { from: { y: 8 } }); sfx('tick', Q(Tend('h3') + 0.6), { g: 0.35, p: 0.7 });
  winOpen(now, Q(Tend('h3') - 0.3), { y: 20 }); sfx('pop', Q(Tend('h3') - 0.3), { g: 0.45, p: 0.7 });
  // c1 收场：时间轴、终端收起；开头那两个来路不明的文件回到桌面，一个个放进任务栏上的沙盒
  const tC = Q(T('c1') - 0.25);
  winClose(card, tC, { s: 0.96 }); winClose(tm, tC + 0.05, { s: 0.96 }); winClose(now, tC + 0.1, { s: 0.96 }); sfx('whoosh', tC, { g: 0.35 });
  const fExe = dico(world, 'ico-exe.png', '安装包.exe', 16, 450), fZip = dico(world, 'ico-zip.png', '样片.zip', 16, 610);
  fin(fExe, Q(T('c1', '来路') - 0.1), { from: { y: -24 } }); fin(fZip, Q(T('c1', '来路') - 0.1) + 0.12, { from: { y: -24 } }); sfx('pop', Q(T('c1', '来路') - 0.1), { g: 0.5, p: -0.8 });
  const tIn = Q(T('c1', '沙盒') - 0.2), TB = [1249 - 84, 919 - 50];
  [[fExe, 450], [fZip, 610]].forEach(([e, y], i) => {
    fromTo(e, tIn + i * 0.18, { x: 0, y: 0, scale: 1, autoAlpha: 1 }, { x: TB[0] - 16, y: TB[1] - y, scale: 0.35, autoAlpha: 0, duration: 0.55, ease: 'power3.in', immediateRender: false });
  });
  sfx('whoosh', tIn, { g: 0.4, p: 0.2 });
  const tOn = tIn + 0.75;
  classSpans(htb.items.sandbox, 'hot', [[tOn, 999]]); fromTo(htb.items.run, tOn, { opacity: 0 }, { opacity: 1, duration: 0.25 }); sfx('chime', tOn, { g: 0.4, p: 0.3 });
  // 沙盒打开，两个文件已经在里面了
  const Wc = sandboxWin(world, SB);
  winOpen(Wc.el, tOn + 0.15, { s: 0.9, y: 40, origin: '50% 100%' }); Wc.ready(tOn + 0.45); sfx('whoosh', tOn + 0.15, { g: 0.35 });
  const ie = dico(Wc.desk, 'ico-exe.png', '安装包.exe', ...Wc.I(600, 214)), iz = dico(Wc.desk, 'ico-zip.png', '样片.zip', ...Wc.I(600, 374));
  fin(ie, tOn + 0.6, { from: { scale: 0.92 } }); fin(iz, tOn + 0.7, { from: { scale: 0.92 } }); sfx('pop', tOn + 0.6, { g: 0.45 });
  top();
});

// 片尾：「关于」窗口里的名单（只读 project.json 的 credits）。名单一起淡入、停留可读，最后光标关上窗口
scene('outro', ({ root, s }) => {
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);
  const { fx, top } = layer(world);
  wallpaper(world); taskbar(world).items.run.style.opacity = 0;
  const cw = win(world, { x: 300, y: 130, w: 1320, h: 700, title: '关于这部视频', icon: 'app-sbapp.png', noMax: true });
  const t0 = s.start + 0.25;
  winOpen(cw.el, t0, { y: 20 }); sfx('pop', t0, { g: 0.5 });
  pic(cw.body, 'app-sbapp.png', 60, 40, 128, 128);
  const ct = txt(cw.body, '', 'Windows 沙盒', 56, 190); css(ct, { font: '600 64px/80px "SegUIVar", "YaHeiUI"' });
  const cs = txt(cw.body, 't-b', '系统自带的便携 VM', 60, 280); cs.style.color = 'var(--tx2)';
  const cs2 = txt(cw.body, 't-s', '100 秒了解', 60, 330);
  const CR = (window.PROJECT && window.PROJECT.credits) || {}, lab = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const rows = [
    ['策划', CR.planner || ''],
    ...[...(CR.models || []), ...(CR.services || [])].map((m) => [(m.roles || []).map(lab).join(' · '), m.name]),
    ['开源视频 · ' + ((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'), String(CR.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')],
  ];
  const card = h('div', 'card', cw.body); px(card, 560, 24, 720, 588);
  rows.forEach(([k, v], i) => {
    const y = 20 + i * 112, last = i === rows.length - 1;
    const a = txt(card, 't-s', k, 32, y); css(a, { fontSize: '26px' });
    const b = txt(card, last ? 'mono' : '', v, 32, y + 38); css(b, { font: last ? '400 30px/42px "Consolas"' : '600 34px/46px "SegUIVar", "YaHeiUI"', color: last ? 'var(--ac)' : 'var(--tx)' });
  });
  fin(card, t0 + 0.2, { from: { y: 12 }, d: 0.4 }); sfx('tick', t0 + 0.3, { g: 0.4, p: 0.4 });
  // 读名单的这几秒里，光标慢慢移到关闭按钮，最后关上窗口，回到桌面
  const XB = [300 + 1320 - 46, 130 + 32], tX = s.end - 0.9;
  cursorOn(fx, t0 + 1.2, 1760, 860, [[t0 + 1.4, XB[0], XB[1] + 4, tX - t0 - 1.6]], { out: s.end - 0.3 });
  click(fx, tX, ...XB);
  winClose(cw.el, tX + 0.1, { s: 0.96, d: 0.25 });
  top();
});
