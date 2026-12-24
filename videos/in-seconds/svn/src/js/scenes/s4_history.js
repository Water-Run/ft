// 场景 4：history（91.50–121.50s，cues d1–d7）
// d1–d3 拉远看：SVN（中心化，断网能改却不能提交 E170013）对 Git（2005，分布式，断网也能提交）
// → d4 版本号是递增整数 → d5 只签出子目录、按目录分权限 → d6 二进制文件加锁（E160039）→ d7 用中心仓库管住秩序与权限，这就是 SVN。
scene('history', ({ root, s }) => {
  const world = h('div', 'world', root);
  makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tD1Pull = T('d1', '拉');
  const tD2 = T('d2'), tD2Cent = T('d2', '中心化'), tD2Hist = T('d2', '历史'), tD2Off = T('d2', '断网'), tD2NoCom = T('d2', '不能提交');
  const tD3Dist = T('d3', '分布式'), tD3Each = T('d3', '每'), tD3Off = T('d3', '断网'), tD3Also = T('d3', '也能提交');
  const tD4 = T('d4'), tD4Int = T('d4', '递增整数'), tD4One = T('d4', '一目了然');
  const tD5 = T('d5'), tD5Sub = T('d5', '子目录'), tD5Dir = T('d5', '按目录'), tD5Perm = T('d5', '权');
  const tD6 = T('d6'), tD6Img = T('d6', '图'), tD6Bin = T('d6', '二进制'), tD6Lock = T('d6', '文件锁'), tD6Add = T('d6', '加');
  const tD7 = T('d7'), tD7Order = T('d7', '秩序'), tD7Perm = T('d7', '权限'), tD7This = T('d7', '这就是');

  const tGrow0 = tD4 + 1.69, tGrow1 = tGrow0 + 0.6;     // 106.00–106.60：对照面板收起，小柜长成主柜
  const tPulse = tD4 + 0.05;                            // 「但 SVN 没退场」：小柜一跳
  const tFiles = tD5 + 0.75;                            // 小张只签出 art/
  const tBack = tD7 - 0.05;                             // 回到按钮视图、开锁

  // 镜头：d1「拉远看」——开场略近（1.06 倍），1.8 秒内拉回全景，之后只朝一个方向极慢横移。位置只由 t 决定。
  // 缩放支点取两张对照卡的上沿（y=96）：放大时卡片上沿不动，不会顶进左上倒计时与右上版本表。
  const PIVOT_Y = 96;
  const tPull0 = tD1Pull + 0.08, tDrift0 = tPull0 + 1.95;
  F((t) => {
    const z = 1 + 0.06 * (1 - ease.io3(clamp((t - tPull0) / 1.8)));
    const x = 960 + 8 * clamp((t - tDrift0) / (s.end - tDrift0));
    world.style.transform = `translate(960px, ${PIVOT_Y}px) scale(${z.toFixed(5)}) translate(${(-x).toFixed(2)}px, ${-PIVOT_Y}px)`;
  });

  // ── 阶段一（d1–d3）：SVN 中心化 vs Git 分布式 架构对照 ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, -1, tGrow0 - 0.2, 0.01, 0.3);

  // 左：SVN · 中心化——唯一中心仓库在上，两台电脑各拿一份当前副本
  const svnBox = h('div', 'doc-card', p1);
  px(svnBox, 80, 96, 860, 550);
  const shH = h('div', 'doc-card-head head-line', svnBox);
  css(shH, { textAlign: 'justify', textAlignLast: 'justify' });
  h('span', 'doc-card-who c-mark', shH, 'SVN · 中心化');
  h('span', 'doc-card-meta', shH, '2000 · 唯一中心仓库');
  const svnSvg = svg('svg', { width: 796, height: 412, viewBox: '0 0 796 412', style: 'position:absolute;left:28px;top:110px;' }, svnBox);
  const linkL = svg('path', { d: 'M398 172 V202 H98 V236', fill: 'none', stroke: C.bright, 'stroke-width': 6, 'stroke-linejoin': 'round' }, svnSvg);
  const linkR = svg('path', { d: 'M398 172 V202 H682 V236', fill: 'none', stroke: C.bright, 'stroke-width': 6, 'stroke-linejoin': 'round' }, svnSvg);
  makeLaptop(p1, 116, 446, { scale: 0.3, mini: true, name: '小张的本机' });
  makeLaptop(p1, 700, 446, { scale: 0.3, mini: true, name: '小林的本机' });

  // 右：Git · 分布式——每台电脑自带完整库
  const gitBox = h('div', 'doc-card', p1);
  px(gitBox, 980, 96, 860, 550);
  const ghH = h('div', 'doc-card-head head-line', gitBox);
  css(ghH, { textAlign: 'justify', textAlignLast: 'justify' });
  h('span', 'doc-card-who c-bright', ghH, 'Git · 分布式');
  h('span', 'doc-card-meta', ghH, '2005 · 另一种版本管理工具');
  const gitSvg = svg('svg', { width: 796, height: 412, viewBox: '0 0 796 412', style: 'position:absolute;left:28px;top:110px;' }, gitBox);
  svg('path', { d: 'M167 214 V236', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, gitSvg);
  svg('path', { d: 'M671 214 V236', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, gitSvg);
  const peer = svg('path', { d: 'M246 127 H592', fill: 'none', stroke: C.mid, 'stroke-width': 6, 'stroke-dasharray': '12 10', opacity: 0 }, gitSvg);
  makeArchive(gitBox, 116, 150, { scale: 0.22, plain: true, name: '小张的完整库' });
  makeArchive(gitBox, 620, 150, { scale: 0.22, plain: true, name: '小林的完整库' });
  makeLaptop(gitBox, 100, 346, { scale: 0.3, mini: true, name: '小张的本机' });
  makeLaptop(gitBox, 604, 346, { scale: 0.3, mini: true, name: '小林的本机' });

  const mlabel = (text, x, y, w, t0) => {
    const el = txt(p1, 'mini-label', text, x, y, w);
    if (w) el.style.textAlign = 'center';
    io(el, { t0, d: 0.26, y: 10, fadeIn: 0.16 });
    return el;
  };
  mlabel('小张 · 当前副本', 90, 588, 240, tD2 - 0.1);
  mlabel('小林 · 当前副本', 674, 588, 240, tD2 + 0.2);
  mlabel('中心仓库 · 全部历史', 620, 262, 280, tD2Hist - 0.1);   // 给宽度：零宽的盒子点不中，会被压盖检查当成被面板盖住
  mlabel('小张 · 完整库', 1090, 206, 180, tD3Each - 0.1);
  mlabel('小林 · 完整库', 1594, 206, 180, tD3Each + 0.2);

  const offSvn = h('div', 'abs tag-box tag-mark', p1, '断网：能改，不能提交');
  px(offSvn, 350, 390, 320, 42);
  io(offSvn, { t0: tD2Off - 0.08, d: 0.24, s: 1.2, fadeIn: 0.16 });
  const offGit1 = h('div', 'abs tag-box tag-ink', p1, '断网');
  px(offGit1, 1391, 316, 80, 42);
  io(offGit1, { t0: tD3Off - 0.08, d: 0.24, s: 1.2, fadeIn: 0.16 });
  const offGit2 = h('div', 'abs tag-box tag-bright', p1, '断网：也能提交');
  px(offGit2, 1313, 372, 236, 42);
  io(offGit2, { t0: tD3Also - 0.16, d: 0.24, y: 10, fadeIn: 0.16 });

  let lastOff = null;
  F((t) => {
    const off = t >= tD2Off - 0.08;
    if (off !== lastOff) {
      for (const l of [linkL, linkR]) {
        l.setAttribute('stroke', off ? C.mark : C.bright);
        l.setAttribute('stroke-dasharray', off ? '12 10' : 'none');
      }
      lastOff = off;
    }
    peer.setAttribute('opacity', ease.out3(clamp((t - (tD3Dist - 0.05)) / 0.3)).toFixed(3));
  });

  // 术语注解：中心化
  const glossCent = makeGloss(p1, {
    term: '中心化',
    heading: '中心化（centralized）',
    body: '全部历史只在中心仓库，各人电脑只拿一份副本。',
    x: 80, y: 670, w: 860,
  });
  io(glossCent, { t0: tD2Cent - 0.05, d: 0.26, y: 12, fadeIn: 0.18 });

  // 断网时提交的实测报错（E170013）
  const termOff = makeTerm(p1, 80, 844, 1760, { name: '小张的终端', pan: -0.2 });
  termOff.at(tD2NoCom - 0.84, { tag: '小张的终端', cmd: '$ svn commit -m "Offline change"', typed: true, cps: 44 })
         .at(tD2NoCom, { tag: '小张的终端', cmd: '$ svn commit -m "Offline change"', out: "svn: E170013: Unable to connect to a repository at URL 'file:///demo/main/repo'", err: true, hot: true });

  sfx('blip', tD2 - 0.1, { g: 0.55, p: -0.4 });
  sfx('blip', tD2 + 0.2, { g: 0.55, p: -0.2 });
  sfx('tick', tD2Hist - 0.1, { g: 0.55, p: -0.4 });
  sfx('blip', tD2Cent - 0.05, { g: 0.6, p: -0.4 });
  sfx('error', tD2Off - 0.08, { g: 0.8, p: -0.4 });
  sfx('whoosh', tD3Dist - 0.05, { g: 0.45, p: 0.4 });
  sfx('pop', tD3Each - 0.1, { g: 0.58, p: 0.3 });
  sfx('pop', tD3Each + 0.2, { g: 0.58, p: 0.5 });
  sfx('tick', tD3Off - 0.08, { g: 0.6, p: 0.4 });
  sfx('chime', tD3Also - 0.16, { g: 0.68, p: 0.4 });

  // ── 贯穿两阶段的主角：中心仓库文件柜（阶段一是 SVN 面板里的小柜，d4 长成主柜）──
  const cab = makeArchive(world, 737, 104, { scale: 0.56, plain: true, sheets: 3 });
  cab.setTabPos(2);
  const MINI = { x: 431, y: 208, k: 0.22 / 0.56 };
  let lastBig = null;
  F((t) => {
    const k = ease.io3(clamp((t - tGrow0) / (tGrow1 - tGrow0)));
    let sc = lerp(MINI.k, 1, k);
    if (t >= tPulse && t <= tPulse + 0.42) sc *= 1 + 0.14 * Math.sin(((t - tPulse) / 0.42) * Math.PI);
    cab.setTransform(`translate(${lerp(MINI.x - 737, 0, k).toFixed(1)}px, ${lerp(MINI.y - 104, 0, k).toFixed(1)}px) scale(${sc.toFixed(4)})`);
    const big = t >= tGrow0;
    if (big !== lastBig) {
      for (const el of [cab.labelText, cab.revSub, cab.plate]) el.style.display = big ? '' : 'none';
      if (big) cab.setState(SVN.revs[2].label, '第 3 版 · lin', 3);
      else cab.setState(null, '', 3);      // 回到小柜时把代码符号放回去：两个状态都写全，跳播回来才和顺播一样
      lastBig = big;
    }
    // d4：r1 → r2 → r3 三层档案纸依次一抬
    const lifts = [tD4Int + 0.43, tD4Int + 0.63, tD4Int + 0.83];
    for (let i = 0; i < 3; i++) {
      const t0 = lifts[i];
      cab.setSheetOffset(t >= t0 && t <= t0 + 0.36 ? -16 * Math.sin(((t - t0) / 0.36) * Math.PI) : 0, i);
    }
    // d6：文件锁落锁；d7 开锁
    cab.setLock(Math.min(ease.out3(clamp((t - (tD6Lock - 0.1)) / 0.3)), 1 - clamp((t - tBack) / 0.2)));
  });
  sfx('pop', tPulse, { g: 0.6, p: -0.4 });
  sfx('whoosh', tGrow0, { g: 0.55 });
  sfx('pop', tGrow1, { g: 0.6 });

  // ── 阶段二（d4–d7）：SVN 没退场的三个支点，落在同一座中心仓库上 ──
  const head = h('div', 'abs cab-head cab-line', world);
  px(head, 737, 54, 446, 50);
  head.innerHTML = '<span class="c-ink">中心仓库</span><span class="mono c-bright"> · 第 3 版</span>';
  io(head, { t0: tGrow0 + 0.2, d: 0.3, y: -10, fadeIn: 0.2 });

  const mkLap = (x, who, dir) => {
    const lap = makeLaptop(world, x, 206, { scale: 0.7, file: who + ' · ' + SVN.file, base: null, name: who + '的工作副本', label: SVN.revs[2].label });
    lap.setContent(SVN.revs[2].label, { highlight: '原图', btnFill: C.bright });
    io(lap.root, { t0: tGrow0, d: 0.4, x: dir * 70, fadeIn: 0.2 });
    return lap;
  };
  const zhang = mkLap(80, '小张', -1), lin = mkLap(1399, '小林', 1);

  // d4：版本号是递增整数
  const vRow = h('div', 'abs', world);
  px(vRow, 630, 624, 660, 60);
  css(vRow, { display: 'flex', alignItems: 'center', justifyContent: 'center' });
  io(vRow, { t0: tGrow1, d: 0.3, y: 12, fadeIn: 0.2, t1: tD5 + 0.7, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  const vIn = h('div', '', vRow);
  css(vIn, { display: 'flex', alignItems: 'center', gap: '10px' });
  pulse(vIn, [tD4One + 0.3]);
  const vLab = h('span', 'tag-box tag-ink', vIn, '递增整数');
  vLab.style.position = 'static';
  ['r1', 'r2', 'r3'].forEach((r, i) => {
    const t0 = tD4Int + 0.43 + i * 0.2;
    if (i > 0) {
      const plus = h('span', 'ver-plus', vIn, '+1');
      io(plus, { t0, d: 0.2, x: -10 });
    }
    const tag = h('span', 'ver-tag', vIn, r);
    io(tag, { t0, d: 0.26, s: 1.25 });
    sfx(i === 2 ? 'chime' : 'blip', t0, { g: 0.6, p: (i - 1) * 0.3 });
  });

  // d5–d7：两台电脑在「按钮视图」与「art/ 文件列表」之间切换；文件柜铭牌同步
  let lastLap = null;
  F((t) => {
    const st = t >= tBack ? 3 : t >= tD6Add - 0.4 ? 2 : t >= tFiles ? 1 : 0;
    const chip = t >= tD6Bin, lock = t >= tD6Lock && t < tBack;
    const hot = t >= tD6Img - 0.1 && t < tD6Bin - 0.1;     // d6 开头「图片等难合并的…」：讲到这一行时把 hero.bin 标出来
    const key = st + (chip ? 4 : 0) + (lock ? 8 : 0) + (hot ? 16 : 0);
    if (key === lastLap) return;
    lastLap = key;
    // 每个状态都把两台电脑的视图、地址栏、文件柜铭牌与行内标记写全，跳播跳过中间状态时也不会留下上一次的值
    const files = [SVN.extra.subdir, SVN.extra.subdir_file];
    const zFiles = st === 1 || st === 2, lFiles = st === 2;
    zhang.setFiles(zFiles ? files : null);
    zhang.fileTxt.textContent = '小张 · ' + (zFiles ? SVN.extra.subdir : SVN.file);
    lin.setFiles(lFiles ? files : null);
    lin.fileTxt.textContent = '小林 · ' + (lFiles ? SVN.extra.subdir : SVN.file);
    if (zFiles) cab.setFolders(['code/', SVN.extra.subdir]); else cab.setPlate(SVN.file);
    zhang.setRowChip(chip);
    zhang.setRowHot(hot);
    zhang.setRowLock(lock);
    lin.setRowChip(false);      // 小林的文件列表只为说明「他也有 hero.bin」，不再重复「二进制」标签
    lin.setRowLock(false);
  });

  // d5：只签出子目录 art/；按目录分权限（示意）
  const subTag = h('div', 'abs tag-box tag-tint', world);
  px(subTag, 80, 534, 441, 52);
  const subIn = h('span', '', subTag, '只签出子目录 art/');
  subIn.style.display = 'inline-block';
  io(subTag, { t0: tD5Sub - 0.17, d: 0.26, y: 12, fadeIn: 0.16, t1: tD6Add - 0.6, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  const permTag = h('div', 'abs tag-box tag-tint', world);
  px(permTag, 737, 556, 446, 52);
  const permIn = h('span', '', permTag, '按目录分权限（示意）');
  permIn.style.display = 'inline-block';
  io(permTag, { t0: tD5Dir + 0.39, d: 0.26, y: 12, fadeIn: 0.16, t1: tD6Add - 0.6, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  pulse(permIn, [tD5Perm - 0.1]);
  sfx('pop', tFiles, { g: 0.62, p: -0.4 });
  sfx('tick', tD5Dir + 0.39, { g: 0.6 });
  sfx('thud', tD5Perm - 0.1, { g: 0.6 });

  // 终端：小张签出 art/ 并上锁；小林提交被拦（E160039）
  const T1 = makeTerm(world, 80, 676, 1760, { name: '小张的终端', pan: -0.2, tIn: tD5Sub - 0.47, tOut: tD7 + 1.32, dIn: 0.16, dOut: 0.2 });
  T1.at(tD5Sub - 0.47, { tag: '小张的终端', cmd: '$ svn checkout file:///demo/extra/repo/art art_zhang', typed: true, cps: 44 })
    .at(tD5Sub + 0.38, { tag: '小张的终端', cmd: '$ svn checkout file:///demo/extra/repo/art art_zhang', out: 'A    art_zhang\\hero.bin', hot: true })
    .at(tD6Lock - 0.91, { tag: '小张的终端', cmd: '$ svn lock hero.bin -m "Editing hero art"', typed: true, cps: 70 })
    .at(tD6Lock, { tag: '小张的终端', cmd: '$ svn lock hero.bin -m "Editing hero art"', out: SVN.extra.lock_ok, hot: true });

  // 小林的报错终端留到场景结束：E160039 的回显有 18 个词，要读够 5 秒（d7 收束时仍在场）
  const T3 = makeTerm(world, 80, 798, 1760, { name: '小林的终端', pan: -0.2, tIn: tD6Add + 0.5, tOut: s.end + 0.6, dIn: 0.16, dOut: 0.01 });
  T3.at(tD6Add + 0.5, { tag: '小林的终端', cmd: '$ svn commit -m "Overwrite art"', typed: true, cps: 44 })
    .at(tD6Add + 1.2, { tag: '小林的终端', cmd: '$ svn commit -m "Overwrite art"', out: "svn: E160039: User 'lin' does not own lock on path '/art/hero.bin'\n(currently locked by 'zhang')", err: true, hot: true, small: true });
  sfx('pop', tD6Bin, { g: 0.6, p: -0.4 });
  sfx('thud', tD6Lock - 0.1, { g: 0.8, p: -0.2 });
  sfx('pop', tD6Add - 0.4, { g: 0.55, p: 0.4 });
  sfx('error', tD6Add + 1.2, { g: 0.82, p: 0.2 });

  // 术语注解：文件锁
  const glossLock = makeGloss(world, {
    term: '文件锁',
    heading: '文件锁（svn lock）',
    body: '独占标记：只许持锁者提交。',
    x: 600, y: 566, w: 740,
  });
  glossLock.classList.add('gloss-inline');
  io(glossLock, { t0: tD6Lock - 0.26, d: 0.26, y: 12, fadeIn: 0.18, t1: tD7This + 0.23, dOut: 0.2, outY: -8, fadeOut: 0.2 });

  // d7：秩序（版本）与权限（目录、锁）都从中心仓库出发
  const finSvg = stageSvg(world);
  const lineL = svg('path', { d: 'M530 336 H712', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, finSvg);
  const headL = svg('path', { d: 'M706 320 L730 336 L706 352 Z', fill: C.bright }, finSvg);
  const lineR = svg('path', { d: 'M1390 336 H1160', fill: 'none', stroke: C.mark, 'stroke-width': 7 }, finSvg);
  const headR = svg('path', { d: 'M1166 320 L1148 336 L1166 352 Z', fill: C.mark }, finSvg);
  draw(lineL, tD7Order - 0.1, 0.3);
  appear(headL, tD7Order + 0.18);
  draw(lineR, tD7Perm - 0.1, 0.3);
  appear(headR, tD7Perm + 0.18);
  makeFlowDots(finSvg, lineL, tD7Order + 0.2, s.end + 0.5, { count: 2, speed: 0.7, color: C.bright, r: 8 });
  makeFlowDots(finSvg, lineR, tD7Perm + 0.2, s.end + 0.5, { count: 2, speed: 0.7, color: C.mark, r: 8 });
  const orderTag = h('div', 'abs tag-box tag-bright', world, '秩序');
  px(orderTag, 582, 312, 96, 48);
  io(orderTag, { t0: tD7Order - 0.1, d: 0.24, s: 1.2, fadeIn: 0.16 });
  const permTag2 = h('div', 'abs tag-box tag-mark', world, '权限');
  px(permTag2, 1221, 312, 96, 48);
  io(permTag2, { t0: tD7Perm - 0.1, d: 0.24, s: 1.2, fadeIn: 0.16 });
  const apache = h('div', 'abs tag-box tag-ink', world, 'Apache Subversion');
  px(apache, 737, 556, 446, 52);
  io(apache, { t0: tD7This + 0.43, d: 0.26, y: 12, fadeIn: 0.18 });
  sfx('whoosh', tBack, { g: 0.45 });
  sfx('blip', tD7Order - 0.1, { g: 0.62, p: -0.4 });
  sfx('blip', tD7Perm - 0.1, { g: 0.62, p: 0.4 });
  sfx('chime', tD7This + 0.43, { g: 0.7 });
});
