// 场景 2：commit（35.50–52.50s）
// 小张先提交升至第 2 版 → 丝滑推入方向 A 英雄双栏（A2 构图）：小林直接提交被朱红挡板拒收 → E160028 文件过期与定义注解。
scene('commit', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tB1 = T('b1');
  const tB1Send = T('b1', '送进');
  const tB2 = T('b2');
  const tB2R2 = T('b2', '第 2 版');
  const tB3 = T('b3');
  const tB4 = T('b4');
  const tB4Rej = T('b4', '被拒');
  const tB5 = T('b5');
  const tReframe0 = tB3 - 0.45;
  const tReframe1 = tB3 + 0.18;

  const stageSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, world);

  // ── 三个贯穿物件：承接上一场末尾完全一致的三列位置，随后在 b3 丝滑重排为 A2 双栏英雄构图 ──
  // 1) 小张工作台（b1–b2 在左侧与小林完全水平对齐，b3 向左平滑退场）
  const zhangGroup = h('div', 'abs', world);
  px(zhangGroup, 84, 200, 476, 494);
  txt(zhangGroup, 't-3 c-ink', '小张的工作副本', 6, 0);
  txt(zhangGroup, 't-n c-bright', '准备提交 · 免费下载', 6, 62);
  makeLaptop(zhangGroup, 0, 108, { scale: 0.75, label: '免费下载', base: '第 1 版', name: '小张的工作副本' });

  // 2) 中心仓库文件柜（b1–b2 位于中央 x=718, y=178；b3 平滑移至左侧 x=104, y=224, scale 1.0 → 1.12）
  const cabWrap = h('div', 'abs', world);
  px(cabWrap, 0, 0, 560, 620);
  const cabHead = txt(cabWrap, 't-3 c-ink', '中心仓库', 18, 0);
  const cabRev = txt(cabWrap, 't-4 c-bright mono', '第 1 版', 248, 8);
  const cab = makeArchive(cabWrap, 0, 66, { scale: 0.67, label: '下载', revLabel: '第 1 版 · team', sheets: 1 });

  // 3) 小林工作台（b1–b2 位于右侧 x=1360, y=228；b3 平滑移至 A2 右侧英雄位 x=1170, y=218, scale 1.0 → 1.24）
  const linWrap = h('div', 'abs', world);
  px(linWrap, 0, 0, 640, 560);
  const linHead = txt(linWrap, 't-3 c-ink', '小林的工作副本', 6, 0);
  const linSub = txt(linWrap, 't-n c-mid', '从第 1 版改起', 6, 62);
  const lapR = makeLaptop(linWrap, 0, 108, { scale: 0.75, label: '下载原图', base: '第 1 版', name: '小林的工作副本' });

  // ── b1–b2：小张提交轨道与飞入仓库的纸页（包在独立 <g> 里，退场时整组平滑归零无残留） ──
  const railZG = svg('g', {}, stageSvg);
  const railZ = svg('path', { d: 'M566 456 H712', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, railZG);
  draw(railZ, tB1 + 0.08, 0.45);
  makeFlowDots(railZG, railZ, tB1 + 0.2, tB2R2 + 0.4, { count: 2, speed: 0.9, color: C.bright, r: 8 });

  const commitZ = makeFlyingSheet(world, 340, 392, { label: '免费下载', sub: 'svn commit', w: 224, h: 108, fontSize: 32, stroke: C.bright });
  fadeWindow(commitZ.root, tB1Send - 0.2, tB2R2 + 0.08, 0.16, 0.16);
  F((t) => {
    const k = ease.io3(clamp((t - (tB1Send - 0.15)) / Math.max(0.45, tB2R2 - tB1Send + 0.1)));
    commitZ.root.style.transform = `translate(${(430 * k).toFixed(1)}px, ${(-64 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });
  sfx('whoosh', tB1Send - 0.1, { g: 0.55, p: -0.35 });
  sfx('thud', tB2R2, { g: 0.85 });
  sfx('chime', tB2R2 + 0.08, { g: 0.6 });

  // b2 入库回执卡（b3 重排前平稳退场）
  const r2Receipt = h('div', 'cmd-card', world);
  px(r2Receipt, 600, 744, 720, 124);
  h('div', 'cmd-line', r2Receipt, '$ svn commit -m "Add free"');
  h('div', 'cmd-out cmd-hot', r2Receipt, 'Committed revision 2.  (author: zhang)');
  fadeWindow(r2Receipt, tB2R2 + 0.05, tReframe0 + 0.12, 0.24, 0.22);

  // ── b4–b5：A2 英雄构图中的朱红拒绝箭头、挡板、报错与定义注解 ──
  const rejWrap = h('div', 'abs', world);
  px(rejWrap, 0, 0, 1920, VH);
  fadeWindow(rejWrap, tB4 - 0.1, s.end + 0.6, 0.18, 0.01);

  const rejSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, rejWrap);

  // 朱红提交箭头（向右左发射，止于仓库外的挡板）
  const rejShaft = svg('line', { x1: 1138, y1: 492, x2: 734, y2: 492, stroke: C.mark, 'stroke-width': 12 }, rejSvg);
  const rejHead = svg('path', { d: 'M748 462 L694 492 L748 522 Z', fill: C.mark }, rejSvg);
  const rejWall = svg('rect', { x: 664, y: 432, width: 16, height: 120, fill: C.mark }, rejSvg);

  const rejTitle = txt(rejWrap, 'c-mark', '提交被拒', 738, 386, 360);
  css(rejTitle, { fontSize: '58px', fontWeight: '900', textAlign: 'center' });
  const rejSub = txt(rejWrap, 't-4 c-mid', '文件已过期', 738, 550, 360);
  css(rejSub, { textAlign: 'center' });

  // 真实报错回显（取自 SVN.stale，附中文释义 F11）
  const staleCard = h('div', 'cmd-card cmd-err', world);
  px(staleCard, 1146, 754, 706, 134);
  h('div', 'cmd-line', staleCard, 'svn: E160028');
  h('div', 'cmd-out cmd-hot', staleCard, "File '/index.html' is out of date");
  fadeWindow(staleCard, tB4Rej + 0.25, s.end + 0.6, 0.25, 0.01);

  // 术语定义注解：data-gloss="文件过期"（b4 拒收后随即就位，留足 6 秒完整阅读）
  const glossStale = makeGloss(world, {
    term: '文件过期',
    heading: '文件过期（Out of Date）',
    body: '本机基准落后于仓库最新版，提交被拒。',
    x: 96, y: 754, w: 1006,
  });
  fadeWindow(glossStale, tB4Rej + 0.2, s.end + 0.6, 0.24, 0.01);

  sfx('whoosh', tB4 + 0.08, { g: 0.55, p: 0.3 });
  sfx('error', tB4Rej, { g: 0.9 });
  sfx('thud', tB4Rej + 0.06, { g: 0.7, p: -0.2 });
  sfx('blip', tB5 + 0.05, { g: 0.65, p: -0.3 });

  // ── 确定性布局与动效驱动 ──
  let lastRev2 = null;
  F((t) => {
    const hasR2 = t >= tB2R2;
    if (hasR2 !== lastRev2) {
      if (hasR2) {
        cab.setState('免费下载', '第 2 版 · zhang', 2);
        cab.setTabPos(1);
        cabRev.textContent = '第 2 版';
      } else {
        cab.setState('下载', '第 1 版 · team', 1);
        cab.setTabPos(0);
        cabRev.textContent = '第 1 版';
      }
      lastRev2 = hasR2;
    }

    // b3 重排插值 k: 0 = 三列布局，1 = A2 双栏英雄构图
    const k = ease.io3(clamp((t - tReframe0) / (tReframe1 - tReframe0)));

    // 小张工作台平滑左移淡出，轨道整组同步退隐（不与 draw() 竞争 railZ 行内 opacity）
    zhangGroup.style.transform = `translate(${(-620 * k).toFixed(1)}px, 0px)`;
    zhangGroup.style.opacity = (1 - k).toFixed(3);
    zhangGroup.style.visibility = k >= 0.995 ? 'hidden' : 'visible';
    railZG.style.opacity = (1 - k).toFixed(3);
    railZG.style.visibility = k >= 0.995 ? 'hidden' : 'visible';

    // 中心仓库文件柜：从中央 (718, 112) 平滑移至左侧英雄位 (104, 114) 并小幅放大至 1.03（与底部注解留足 36px 呼吸间距）
    const cabX = lerp(718, 104, k);
    const cabY = lerp(112, 114, k);
    const cabSc = lerp(1.0, 1.03, k);
    cabWrap.style.transformOrigin = '0 0';
    cabWrap.style.transform = `translate(${cabX.toFixed(1)}px, ${cabY.toFixed(1)}px) scale(${cabSc.toFixed(4)})`;

    // 小林工作台：从右侧 (1358, 200) 与小张对齐起步，平滑移至 A2 英雄位 (1152, 132) 并放大至 1.14
    const linX = lerp(1358, 1152, k);
    const linY = lerp(200, 132, k);
    const linSc = lerp(1.0, 1.14, k);
    linWrap.style.transformOrigin = '0 0';
    linWrap.style.transform = `translate(${linX.toFixed(1)}px, ${linY.toFixed(1)}px) scale(${linSc.toFixed(4)})`;

    // 小林电脑顶部提示在 b3 之后强调「从第 1 版改起 ≠ 仓库第 2 版」
    const warnBase = t >= tB3 + 0.1;
    linSub.textContent = warnBase ? '从第 1 版改起  ≠  仓库第 2 版' : '从第 1 版改起';
    linSub.className = warnBase ? 'abs t-n c-mark' : 'abs t-n c-mid';

    // b4 拒绝箭头的射出与撞墙回弹
    const kFly = ease.out3(clamp((t - tB4) / Math.max(0.25, tB4Rej - tB4)));
    const curX2 = lerp(1138, 734, kFly);
    const recoil = t >= tB4Rej ? 18 * Math.sin(clamp((t - tB4Rej) / 0.34) * Math.PI) : 0;
    rejShaft.setAttribute('x2', (curX2 + recoil).toFixed(1));
    rejHead.setAttribute('transform', `translate(${(curX2 - 734 + recoil).toFixed(1)} 0)`);
    rejHead.setAttribute('opacity', kFly > 0.15 ? '1' : '0');

    const wallK = ease.out3(clamp((t - (tB4Rej - 0.08)) / 0.16));
    rejWall.setAttribute('opacity', wallK.toFixed(3));
    rejTitle.style.opacity = ease.out3(clamp((t - tB4Rej) / 0.22)).toFixed(3);
    rejSub.style.opacity = ease.out3(clamp((t - (tB4Rej + 0.15)) / 0.25)).toFixed(3);

    // b2 入库时新纸页轻落
    const drop2 = hasR2 ? -32 * (1 - ease.out3(clamp((t - tB2R2) / 0.45))) : 0;
    cab.setSheetOffset(drop2);
  });

  // 停留时极慢单向横移（与上一场方向相反）
  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
