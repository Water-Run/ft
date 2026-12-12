// 场景 4：history（91.50–121.50s，cues d1–d7）
// d1–d3 SVN(中心化, E170013) vs Git(2005 分布式) 架构对比 → d4–d6 SVN 未退场三大支点(整数版本、子目录与权限、二进制文件锁 E160039)
// → d7 中心仓库管住秩序与权限终局收束。
scene('history', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tD1 = T('d1');
  const tD2 = T('d2');
  const tD2Off = T('d2', '断网');
  const tD2NoCom = T('d2', '不能提交');
  const tD3 = T('d3');
  const tD3Dist = T('d3', '分布式');
  const tD3Off = T('d3', '也能提交');
  const tD4 = T('d4');
  const tD5 = T('d5');
  const tD6 = T('d6');
  const tD6Lock = T('d6', '文件锁');
  const tD7 = T('d7');
  const tD7Perm = T('d7', '权限');

  // ── 阶段一（d1–d3）：SVN 中心化 vs Git 分布式 架构对照 ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, s.start, tD4 - 0.06, 0.12, 0.16);

  // 左半栏：SVN · 中心化（2000）
  const svnBox = h('div', 'doc-card', p1);
  px(svnBox, 88, 114, 852, 572);
  css(svnBox, { padding: '18px 26px', borderColor: C.mark, borderTop: `10px solid ${C.mark}` });
  const shH = h('div', 'doc-card-head', svnBox);
  h('span', 'doc-card-who c-mark', shH, 'SVN · 中心化');
  h('span', 'doc-card-meta', shH, '2000 · 唯一中心库');

  const svnSvg = svg('svg', { width: 800, height: 390, viewBox: '0 0 800 390', style: 'display:block;margin:6px auto 0;' }, svnBox);
  // 顶：唯一中心仓库
  svg('rect', { x: 200, y: 12, width: 400, height: 102, fill: C.bright, stroke: C.ink, 'stroke-width': 4 }, svnSvg);
  const svT1 = svg('text', { x: 400, y: 54, 'font-size': 32, fill: C.white, 'font-weight': 900, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, svnSvg);
  svT1.textContent = '唯一中心仓库';
  const svT2 = svg('text', { x: 400, y: 92, 'font-size': 26, fill: C.pale, 'font-weight': 700, 'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle' }, svnSvg);
  svT2.textContent = '完整历史：r1 → r2 → r3';

  // 连线与断网红叉
  const svnLinkL = svg('path', { d: 'M310 116 V220 H190 V252', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, svnSvg);
  const svnLinkR = svg('path', { d: 'M490 116 V220 H610 V252', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, svnSvg);
  const netCrossG = svg('g', { opacity: 0 }, svnSvg);
  svg('rect', { x: 314, y: 146, width: 172, height: 50, fill: C.mark }, netCrossG);
  const ncTxt = svg('text', { x: 400, y: 180, 'font-size': 28, fill: C.white, 'font-weight': 900, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, netCrossG);
  ncTxt.textContent = '× 已断网';

  // 下：两台工作副本
  [
    { x: 48, who: '小张本机', sub: '仅当前工作副本' },
    { x: 468, who: '小林本机', sub: '仅当前工作副本' },
  ].forEach((n) => {
    svg('rect', { x: n.x, y: 256, width: 284, height: 112, fill: C.paper, stroke: C.ink, 'stroke-width': 4 }, svnSvg);
    const t1 = svg('text', { x: n.x + 142, y: 300, 'font-size': 30, fill: C.ink, 'font-weight': 800, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, svnSvg);
    t1.textContent = n.who;
    const t2 = svg('text', { x: n.x + 142, y: 342, 'font-size': 24, fill: C.mid, 'font-weight': 700, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, svnSvg);
    t2.textContent = n.sub;
  });

  // SVN 断网报错条（真实 E170013）
  const svnOffErr = h('div', 'cmd-card cmd-err', svnBox);
  svnOffErr.style.position = 'static';
  css(svnOffErr, { marginTop: '10px', padding: '12px 18px' });
  h('div', 'cmd-line', svnOffErr, '本地可改/diff  ·  提交被拦 E170013');
  svnOffErr.firstChild.style.fontSize = '27px';
  fadeWindow(svnOffErr, tD2Off - 0.15, tD4 - 0.06, 0.18, 0.14);

  // 术语定义注解：data-gloss="中心化"（与上方留足 48px 呼吸间距，杜绝 TIGHT）
  const glossCent = makeGloss(p1, {
    term: '中心化',
    heading: '中心化（Centralized）',
    body: '完整历史只在中心服务器，提交须连网。',
    x: 88, y: 734, w: 852,
  });
  fadeWindow(glossCent, tD2 - 0.1, tD4 - 0.06, 0.18, 0.16);

  // 右半栏：Git · 分布式（2005）
  const gitBox = h('div', 'doc-card', p1);
  px(gitBox, 980, 114, 852, 572);
  css(gitBox, { padding: '18px 26px', borderColor: C.bright, borderTop: `10px solid ${C.bright}` });
  const ghH = h('div', 'doc-card-head', gitBox);
  h('span', 'doc-card-who c-bright', ghH, 'Git · 分布式');
  h('span', 'doc-card-meta', ghH, '2005 · 每人完整镜像');

  const gitSvg = svg('svg', { width: 800, height: 390, viewBox: '0 0 800 390', style: 'display:block;margin:6px auto 0;' }, gitBox);
  // 顶：远端同步库（虚线可选）
  svg('rect', { x: 210, y: 12, width: 380, height: 92, fill: C.tint, stroke: C.ink, 'stroke-width': 4, 'stroke-dasharray': '12 8' }, gitSvg);
  const gt1 = svg('text', { x: 400, y: 54, 'font-size': 30, fill: C.ink, 'font-weight': 800, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, gitSvg);
  gt1.textContent = '远端仓库（联网后同步）';
  const gt2 = svg('text', { x: 400, y: 88, 'font-size': 24, fill: C.mid, 'font-weight': 700, 'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle' }, gitSvg);
  gt2.textContent = 'push / pull';

  svg('path', { d: 'M310 106 V196 H190 V222', fill: 'none', stroke: C.mid, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, gitSvg);
  svg('path', { d: 'M490 106 V196 H610 V222', fill: 'none', stroke: C.mid, 'stroke-width': 4, 'stroke-dasharray': '10 8' }, gitSvg);

  const gitCrossG = svg('g', { opacity: 0 }, gitSvg);
  svg('rect', { x: 314, y: 132, width: 172, height: 48, fill: C.ink }, gitCrossG);
  const gcTxt = svg('text', { x: 400, y: 165, 'font-size': 26, fill: C.pale, 'font-weight': 800, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, gitCrossG);
  gcTxt.textContent = '断网仍可提交';

  // 下：两台本机都自带完整仓库镜像
  [
    { x: 34, who: '小张本机' },
    { x: 454, who: '小林本机' },
  ].forEach((n) => {
    svg('rect', { x: n.x, y: 224, width: 312, height: 150, fill: C.white, stroke: C.bright, 'stroke-width': 4 }, gitSvg);
    const w1 = svg('text', { x: n.x + 156, y: 264, 'font-size': 28, fill: C.ink, 'font-weight': 800, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, gitSvg);
    w1.textContent = n.who;
    svg('rect', { x: n.x + 22, y: 282, width: 268, height: 74, fill: C.bright }, gitSvg);
    const w2 = svg('text', { x: n.x + 156, y: 316, 'font-size': 26, fill: C.white, 'font-weight': 800, 'font-family': '"Sans SC", "Inter"', 'text-anchor': 'middle' }, gitSvg);
    w2.textContent = '完整本地仓库镜像';
    const w3 = svg('text', { x: n.x + 156, y: 344, 'font-size': 22, fill: C.pale, 'font-weight': 700, 'font-family': '"Mono", "Sans SC"', 'text-anchor': 'middle' }, gitSvg);
    w3.textContent = 'git commit (本地)';
  });

  const gitOkBar = h('div', 'tag-box tag-bright', gitBox, '可离线本地提交，联网后推送');
  gitOkBar.style.position = 'static';
  css(gitOkBar, { display: 'flex', width: '100%', height: '54px', marginTop: '10px', fontSize: '27px' });

  // 右下方：分布式对比摘要卡（从 d3 进场至 d4 前，与上方留足 48px 间距）
  const distCard = h('div', 'gloss-card gloss-blue', p1);
  px(distCard, 980, 734, 852);
  h('div', 'gloss-term', distCard, '分布式（Distributed）');
  h('div', 'gloss-body', distCard, '每人有完整镜像，断网可提交。');
  fadeWindow(distCard, tD3 - 0.12, tD4 - 0.06, 0.18, 0.16);

  sfx('blip', tD1 + 0.1, { g: 0.6 });
  sfx('tick', tD2, { g: 0.56, p: -0.35 });
  sfx('pop', tD2Off - 0.08, { g: 0.65, p: -0.35 });
  sfx('error', tD2NoCom - 0.1, { g: 0.82, p: -0.35 });
  sfx('chime', tD3Off - 0.1, { g: 0.7, p: 0.35 });

  F((t) => {
    const onSvn = t >= tD2 - 0.1 && t < tD3 - 0.1;
    const onGit = t >= tD3 - 0.1;
    svnBox.style.opacity = onGit ? '0.86' : '1';
    gitBox.style.opacity = onSvn ? '0.45' : '1';

    const offSvn = ease.out3(clamp((t - (tD2Off - 0.08)) / 0.24));
    netCrossG.setAttribute('opacity', offSvn.toFixed(3));
    svnLinkL.setAttribute('stroke', offSvn > 0.3 ? C.mark : C.bright);
    svnLinkR.setAttribute('stroke', offSvn > 0.3 ? C.mark : C.bright);
    svnLinkL.setAttribute('stroke-dasharray', offSvn > 0.3 ? '12 10' : 'none');
    svnLinkR.setAttribute('stroke-dasharray', offSvn > 0.3 ? '12 10' : 'none');

    const offGit = ease.out3(clamp((t - (tD3Dist - 0.05)) / 0.28));
    gitCrossG.setAttribute('opacity', offGit.toFixed(3));
  });

  // ── 阶段二（d4–d6）：SVN 未退场的三大现实支点（三栏递增展开 + 虚线占位槽保持版面平衡） ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1920, VH);
  fadeWindow(p2, tD4 - 0.04, tD7 - 0.06, 0.16, 0.16);

  const p2BgSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p2);
  svg('rect', { x: 684, y: 146, width: 552, height: 548, fill: 'none', stroke: C.tint, 'stroke-width': 4, 'stroke-dasharray': '14 10' }, p2BgSvg);
  svg('rect', { x: 1272, y: 146, width: 552, height: 548, fill: 'none', stroke: C.tint, 'stroke-width': 4, 'stroke-dasharray': '14 10' }, p2BgSvg);

  // 栏 1（d4）：01 递增整数版本号（随旁白逐步高亮 r1 → r2 → r3，消除 3 秒静止）
  const col1 = h('div', 'doc-card', p2);
  px(col1, 96, 146, 552, 548);
  css(col1, { padding: '22px 26px', borderTop: `10px solid ${C.bright}` });
  const c1H = h('div', 'doc-card-head', col1);
  h('span', 'doc-card-who c-bright', c1H, '01 · 递增整数版本');
  const c1Step = h('span', 'doc-card-meta c-mark', c1H, '+1');

  const d4Rows = [
    { txt: 'r1 · 下载', activeBg: C.tint, activeFg: C.ink, activeBd: C.bright },
    { txt: 'r2 · 免费下载', activeBg: C.tint, activeFg: C.ink, activeBd: C.bright },
    { txt: 'r3 · 免费下载原图', activeBg: C.bright, activeFg: C.white, activeBd: C.bright },
  ].map((it) => {
    const row = h('div', 'mono t-b c-ink', col1, it.txt);
    css(row, {
      background: C.paper, border: `3px solid ${C.tint}`, padding: '18px 22px', marginTop: '20px',
      fontWeight: '800',
    });
    return { row, ...it };
  });

  const c1Cap = h('div', 't-b c-mid', col1, '全库连续编号，一目了然');
  css(c1Cap, { marginTop: '32px', textAlign: 'center' });

  // 栏 2（d5）：02 单个子目录签出与路径权限（实测 SVN.extra.subdir / subdir_file）
  const col2 = h('div', 'doc-card', p2);
  px(col2, 684, 146, 552, 548);
  css(col2, { padding: '22px 26px', borderTop: `10px solid ${C.bright}` });
  fadeWindow(col2, tD5 - 0.14, tD7 - 0.06, 0.2, 0.14);
  const c2H = h('div', 'doc-card-head', col2);
  h('span', 'doc-card-who c-bright', c2H, '02 · 子目录与权限');

  const dirRowEls = [
    { txt: '/code/app.js · 无权限', bg: C.paper, bar: C.mid, fg: 'c-mid' },
    { txt: `/${SVN.extra.subdir}${SVN.extra.subdir_file} · 单独签出`, bg: C.tint, bar: C.bright, fg: 'c-ink' },
  ].map((d) => {
    const row = h('div', CL('mono t-n', d.fg), col2, d.txt);
    css(row, {
      background: d.bg, borderLeft: `10px solid ${d.bar}`, padding: '20px 18px', marginTop: '24px',
      fontWeight: '700',
    });
    return row;
  });

  const subCmd = h('div', 'cmd-card', col2);
  subCmd.style.position = 'static';
  css(subCmd, { marginTop: '28px', padding: '16px 18px' });
  h('div', 'cmd-line', subCmd, `$ svn co .../repo/${SVN.extra.subdir}`);
  subCmd.firstChild.style.fontSize = '26px';
  h('div', 'cmd-out cmd-hot', subCmd, `仅拉取 ${SVN.extra.subdir_file}`);

  const c2Cap = h('div', 't-b c-mid', col2, '按目录精细授权，不拉全库');
  css(c2Cap, { marginTop: '28px', textAlign: 'center' });

  // 栏 3（d6）：03 二进制文件锁（几何 SVG 锁具 + 实测 svn lock & E160039）
  const col3 = h('div', 'doc-card', p2);
  px(col3, 1272, 146, 552, 548);
  css(col3, { padding: '22px 26px', borderColor: C.mark, borderTop: `10px solid ${C.mark}` });
  fadeWindow(col3, tD6 - 0.14, tD7 - 0.06, 0.2, 0.14);
  const c3H = h('div', 'doc-card-head', col3);
  h('span', 'doc-card-who c-mark', c3H, '03 · 二进制文件锁');

  const lockRow = h('div', '', col3);
  css(lockRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22px', marginTop: '20px', background: C.paper, padding: '18px 20px', border: `3px solid ${C.ink}` });
  const lockSvg = svg('svg', { width: 64, height: 74, viewBox: '0 0 64 74' }, lockRow);
  const lockShackle = svg('path', { d: 'M16 32 V20 C16 10 23 4 32 4 C41 4 48 10 48 20 V32', fill: 'none', stroke: C.ink, 'stroke-width': 7 }, lockSvg);
  svg('rect', { x: 6, y: 32, width: 52, height: 38, fill: C.mark, stroke: C.ink, 'stroke-width': 4 }, lockSvg);
  svg('rect', { x: 28, y: 44, width: 8, height: 15, fill: C.paper }, lockSvg);

  const lockInfo = h('div', 'mono t-b c-ink', lockRow, `${SVN.extra.subdir_file}<br><span class="c-mark" id="d6-lock-sub">已由 zhang 锁定</span>`);
  const lockSub = lockInfo.querySelector('#d6-lock-sub');
  css(lockInfo, { whiteSpace: 'normal', lineHeight: '1.35', fontWeight: '800' });

  const lockCmd = h('div', 'cmd-card cmd-err', col3);
  lockCmd.style.position = 'static';
  css(lockCmd, { marginTop: '26px', padding: '16px 18px' });
  h('div', 'cmd-line', lockCmd, '$ svn lock hero.bin');
  lockCmd.firstChild.style.fontSize = '27px';
  h('div', 'cmd-out cmd-hot', lockCmd, '他人提交被拒 · E160039');

  const c3Cap = h('div', 't-b c-mid', col3, '图片等难合并文件防覆盖');
  css(c3Cap, { marginTop: '28px', textAlign: 'center' });

  // 驱动 d4–d6 栏内逐步高亮推进与锁扣落锁（兼顾全部文字 F04 可读时长与连续动态无静止）
  let lastD46 = null;
  F((t) => {
    const step1 = t >= tD4 + 2.35 ? 3 : t >= tD4 + 1.15 ? 2 : 1;
    const hiSub = t >= tD5 + 1.15 ? 1 : 0;
    const locked = t >= tD6Lock - 0.1 ? 1 : 0;
    const k = `${step1}|${hiSub}|${locked}`;
    if (k !== lastD46) {
      d4Rows.forEach((d, idx) => {
        const on = idx < step1;
        const top = idx === step1 - 1;
        d.row.style.background = top && idx === 2 ? C.bright : on ? C.tint : C.paper;
        d.row.style.borderColor = top ? (idx === 2 ? C.mark : C.bright) : on ? C.bright : C.tint;
        d.row.style.color = top && idx === 2 ? C.white : C.ink;
      });
      c1Step.textContent = step1 === 3 ? 'r1→r3' : step1 === 2 ? 'r1→r2' : 'r1';
      dirRowEls[1].style.background = hiSub ? C.pale : C.tint;
      dirRowEls[1].style.borderLeftColor = hiSub ? C.mark : C.bright;
      lockRow.style.background = locked ? C.pale : C.paper;
      lockRow.style.borderColor = locked ? C.mark : C.ink;
      lockSub.className = locked ? 'c-ink' : 'c-mark';
      lockShackle.setAttribute('transform', locked ? 'translate(0 0)' : 'translate(0 -7)');
      lastD46 = k;
    }
  });

  // 底部术语注解：data-gloss="文件锁"（tD6 - 0.14 至 tD7 - 0.06，共 4.46 秒，满足 F04）
  const glossLock = makeGloss(p2, {
    term: '文件锁',
    heading: '文件锁（svn lock）',
    body: '锁定二进制文件，阻止他人覆盖。',
    x: 420, y: 730, w: 1080,
  });
  fadeWindow(glossLock, tD6 - 0.14, tD7 - 0.06, 0.18, 0.14);

  sfx('pop', tD4, { g: 0.68, p: -0.4 });
  sfx('tick', tD4 + 1.15, { g: 0.56, p: -0.3 });
  sfx('blip', tD4 + 2.35, { g: 0.65, p: -0.2 });
  sfx('pop', tD5 - 0.05, { g: 0.68 });
  sfx('tick', tD5 + 1.15, { g: 0.52 });
  sfx('pop', tD6, { g: 0.64, p: 0.35 });
  sfx('thud', tD6Lock - 0.08, { g: 0.8, p: 0.4 });

  // ── 阶段三（d7）：终局收束——用中心仓库管住秩序与权限，这就是 SVN ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tD7 - 0.04, s.end + 0.6, 0.18, 0.01);

  const p3Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p3);

  const heroCab = makeArchive(p3, 720, 144, { scale: 0.68, label: '免费下载原图', revLabel: '第 3 版 · r3', sheets: 3 });
  heroCab.setTabPos(2);

  const pillarL = h('div', 'doc-card', p3);
  px(pillarL, 96, 276, 516, 240);
  css(pillarL, { borderLeft: `14px solid ${C.bright}`, padding: '24px 28px' });
  h('div', 't-2 c-bright', pillarL, '秩序');
  const plSub = h('div', 't-b c-ink', pillarL, '递增版本 · 过期拦截<br>冲突由人显式解决');
  css(plSub, { marginTop: '14px', whiteSpace: 'normal' });

  const pillarR = h('div', 'doc-card', p3);
  px(pillarR, 1308, 276, 516, 240);
  css(pillarR, { borderLeft: `14px solid ${C.mark}`, padding: '24px 28px' });
  h('div', 't-2 c-mark', pillarR, '权限');
  const prSub = h('div', 't-b c-ink', pillarR, '单目录签出 · 路径授权<br>二进制文件锁防覆盖');
  css(prSub, { marginTop: '14px', whiteSpace: 'normal' });

  const rL = svg('path', { d: 'M614 396 H722', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, p3Svg);
  const rR = svg('path', { d: 'M1306 396 H1198', fill: 'none', stroke: C.mark, 'stroke-width': 7 }, p3Svg);
  draw(rL, tD7 + 0.1, 0.36);
  draw(rR, tD7 + 0.16, 0.36);
  makeFlowDots(p3Svg, rL, tD7 + 0.4, s.end, { count: 2, speed: 0.72, color: C.bright, r: 8 });
  makeFlowDots(p3Svg, rR, tD7 + 0.48, s.end, { count: 2, speed: 0.72, color: C.mark, r: 8 });

  const finalBar = h('div', 'tag-box tag-ink', p3, '中心仓库统一把关 · Apache Subversion');
  px(finalBar, 460, 760, 1000, 78);
  css(finalBar, { fontSize: '36px' });

  sfx('chime', tD7Perm, { g: 0.72 });

  F((t) => {
    if (t >= tD7 - 0.04) {
      const lift = -22 * (1 - ease.out3(clamp((t - tD7) / 0.45)));
      heroCab.setSheetOffset(lift);
    }
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 0.7 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
