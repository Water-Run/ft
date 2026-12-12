// 场景 2：commit（40.00–57.50s，cues b1–b5）
// b1–b2 小张先提交升至 r2 → b3 重排至 A2 英雄双栏并拦截小林提交 → b4 E160028 文件过期(+GLOSS) → b5 明确责任归属：先提交落袋、后提交对齐。
scene('commit', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tB1 = T('b1');
  const tB1Send = T('b1', '送进');
  const tB2R2 = T('b2', '第 2 版');
  const tB3 = T('b3');
  const tB3Rej = T('b3', '被拒');
  const tB4 = T('b4');
  const tB5 = T('b5');
  const tB5Later = T('b5', '后提交');

  const tReframe0 = tB3 - 0.36;
  const tReframe1 = tB3 + 0.28;

  const stageSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, world);

  // 1) 小张工作台（b1–b2 在左侧，b3 向左平滑退场）
  const zhangGroup = h('div', 'abs', world);
  px(zhangGroup, 84, 200, 476, 494);
  txt(zhangGroup, 't-3 c-ink', '小张的工作副本', 6, 0);
  txt(zhangGroup, 't-n c-bright', '准备提交 · 免费下载', 6, 60);
  makeLaptop(zhangGroup, 0, 106, { scale: 0.75, label: '免费下载', base: '第 1 版', name: '小张的工作副本' });

  // 2) 中心仓库文件柜（b1–b2 中央 → b3 左英雄位）
  const cabWrap = h('div', 'abs', world);
  px(cabWrap, 0, 0, 560, 620);
  txt(cabWrap, 't-3 c-ink', '中心仓库', 18, 0);
  const cabRev = txt(cabWrap, 't-4 c-bright mono', '第 1 版', 248, 8);
  const cab = makeArchive(cabWrap, 0, 66, { scale: 0.67, label: '下载', revLabel: '第 1 版 · team', sheets: 1 });

  // 3) 小林工作台（b1–b2 右侧 → b3 右英雄位）
  const linWrap = h('div', 'abs', world);
  px(linWrap, 0, 0, 640, 560);
  txt(linWrap, 't-3 c-ink', '小林的工作副本', 6, 0);
  const linSub = txt(linWrap, 't-n c-mid', '基于第 1 版修改', 6, 60);
  makeLaptop(linWrap, 0, 106, { scale: 0.75, label: '下载原图', base: '第 1 版', name: '小林的工作副本' });

  // ── b1–b2：小张提交轨道（包在 <g> 里退隐无残留）与飞行纸页 ──
  const railZG = svg('g', {}, stageSvg);
  const railZ = svg('path', { d: 'M566 456 H712', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, railZG);
  draw(railZ, tB1 + 0.06, 0.36);
  makeFlowDots(railZG, railZ, tB1 + 0.16, tB2R2 + 0.35, { count: 2, speed: 0.95, color: C.bright, r: 8 });

  const commitZ = makeFlyingSheet(world, 340, 392, { label: '免费下载', sub: 'svn commit', w: 224, h: 108, fontSize: 32, stroke: C.bright });
  fadeWindow(commitZ.root, tB1Send - 0.16, tB2R2 + 0.06, 0.14, 0.14);
  F((t) => {
    const k = ease.io3(clamp((t - (tB1Send - 0.12)) / Math.max(0.38, tB2R2 - tB1Send + 0.1)));
    commitZ.root.style.transform = `translate(${(430 * k).toFixed(1)}px, ${(-62 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });
  sfx('whoosh', tB1Send - 0.08, { g: 0.55, p: -0.35 });
  sfx('thud', tB2R2, { g: 0.84 });
  sfx('chime', tB2R2 + 0.08, { g: 0.6 });

  const r2Receipt = h('div', 'cmd-card', world);
  px(r2Receipt, 600, 744, 720, 124);
  h('div', 'cmd-line', r2Receipt, '$ svn commit -m "Add free"');
  h('div', 'cmd-out cmd-hot', r2Receipt, 'Committed revision 2.  (zhang)');
  fadeWindow(r2Receipt, tB2R2 - 0.05, tReframe0 + 0.12, 0.2, 0.18);

  // ── b3 末–b4：A2 英雄构图中的朱红拒绝箭头与挡板（b5 时淡出，切换给责任归属卡） ──
  const rejWrap = h('div', 'abs', world);
  px(rejWrap, 0, 0, 1920, VH);
  fadeWindow(rejWrap, tReframe1, tB5 - 0.1, 0.16, 0.18);

  const rejSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, rejWrap);
  const rejShaft = svg('line', { x1: 1138, y1: 492, x2: 734, y2: 492, stroke: C.mark, 'stroke-width': 12 }, rejSvg);
  const rejHead = svg('path', { d: 'M748 462 L694 492 L748 522 Z', fill: C.mark }, rejSvg);
  const rejWall = svg('rect', { x: 664, y: 432, width: 16, height: 120, fill: C.mark }, rejSvg);

  const rejTitle = txt(rejWrap, 'c-mark', '提交被拒', 738, 386, 360);
  css(rejTitle, { fontSize: '58px', fontWeight: '900', textAlign: 'center' });
  const rejSub = txt(rejWrap, 't-4 c-mid', '文件已过期', 738, 550, 360);
  css(rejSub, { textAlign: 'center' });

  // ── b5 中央英雄位：清晰回答「谁解决」的责任归属卡 ──
  const ownWrap = h('div', 'abs', world);
  px(ownWrap, 656, 264, 464, 344);
  fadeWindow(ownWrap, tB5 - 0.08, s.end + 0.6, 0.2, 0.01);

  const ownRule1 = h('div', 'doc-card', ownWrap);
  px(ownRule1, 0, 0, 464, 152);
  css(ownRule1, { borderLeft: `12px solid ${C.bright}`, padding: '18px 24px' });
  h('div', 't-n c-bright', ownRule1, '先提交 · 小张');
  h('div', 't-3 c-ink', ownRule1, '← 已落袋 r2');

  const ownRule2 = h('div', 'doc-card', ownWrap);
  px(ownRule2, 0, 184, 464, 158);
  css(ownRule2, { borderLeft: `12px solid ${C.mark}`, padding: '18px 24px', background: C.pale });
  h('div', 't-n c-ink', ownRule2, '后提交 · 小林');
  h('div', 't-3 c-ink', ownRule2, '负责更新对齐 →');

  slam(ownRule1, tB5 - 0.04, { from: 1.08, d: 0.28 });
  sfx('blip', tB5, { g: 0.65, p: -0.35 });
  slam(ownRule2, tB5Later - 0.14, { from: 1.1, d: 0.28 });
  sfx('thud', tB5Later - 0.1, { g: 0.76, p: 0.3 });

  // 底部常驻：真实报错 E160028 + 术语定义注解 data-gloss="文件过期"（b3 拒收起常驻到场尾，约 8 秒充裕易读）
  const staleCard = h('div', 'cmd-card cmd-err', world);
  px(staleCard, 1146, 754, 706, 134);
  h('div', 'cmd-line', staleCard, 'svn: E160028');
  h('div', 'cmd-out cmd-hot', staleCard, "File '/index.html' is out of date");
  fadeWindow(staleCard, tB3Rej + 0.08, s.end + 0.6, 0.22, 0.01);

  const glossStale = makeGloss(world, {
    term: '文件过期',
    heading: '文件过期（Out of Date）',
    body: '本机基准落后于仓库最新版，提交被拒。',
    x: 96, y: 754, w: 1006,
  });
  fadeWindow(glossStale, tB3Rej + 0.05, s.end + 0.6, 0.22, 0.01);

  sfx('whoosh', tReframe1 + 0.1, { g: 0.52, p: 0.3 });
  sfx('error', tB3Rej, { g: 0.88 });
  sfx('thud', tB3Rej + 0.06, { g: 0.68, p: -0.2 });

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

    const k = ease.io3(clamp((t - tReframe0) / (tReframe1 - tReframe0)));

    zhangGroup.style.transform = `translate(${(-620 * k).toFixed(1)}px, 0px)`;
    zhangGroup.style.opacity = (1 - k).toFixed(3);
    zhangGroup.style.visibility = k >= 0.995 ? 'hidden' : 'visible';
    railZG.style.opacity = (1 - k).toFixed(3);
    railZG.style.visibility = k >= 0.995 ? 'hidden' : 'visible';

    const cabX = lerp(718, 104, k);
    const cabY = lerp(112, 114, k);
    const cabSc = lerp(1.0, 1.03, k);
    cabWrap.style.transformOrigin = '0 0';
    cabWrap.style.transform = `translate(${cabX.toFixed(1)}px, ${cabY.toFixed(1)}px) scale(${cabSc.toFixed(4)})`;

    const linX = lerp(1358, 1152, k);
    const linY = lerp(200, 132, k);
    const linSc = lerp(1.0, 1.14, k);
    linWrap.style.transformOrigin = '0 0';
    linWrap.style.transform = `translate(${linX.toFixed(1)}px, ${linY.toFixed(1)}px) scale(${linSc.toFixed(4)})`;

    const warnBase = t >= tB3 + 0.12;
    linSub.textContent = warnBase ? '基于第 1 版  ≠  仓库第 2 版' : '基于第 1 版修改';
    linSub.className = warnBase ? 'abs t-n c-mark' : 'abs t-n c-mid';

    const flyStart = tReframe1 + 0.15;
    const kFly = ease.out3(clamp((t - flyStart) / Math.max(0.24, tB3Rej - flyStart)));
    const curX2 = lerp(1138, 734, kFly);
    const recoil = t >= tB3Rej ? 18 * Math.sin(clamp((t - tB3Rej) / 0.34) * Math.PI) : 0;
    rejShaft.setAttribute('x2', (curX2 + recoil).toFixed(1));
    rejHead.setAttribute('transform', `translate(${(curX2 - 734 + recoil).toFixed(1)} 0)`);
    rejHead.setAttribute('opacity', kFly > 0.15 ? '1' : '0');

    const wallK = ease.out3(clamp((t - (tB3Rej - 0.08)) / 0.16));
    rejWall.setAttribute('opacity', wallK.toFixed(3));
    rejTitle.style.opacity = ease.out3(clamp((t - tB3Rej) / 0.2)).toFixed(3);
    rejSub.style.opacity = ease.out3(clamp((t - (tB3Rej + 0.12)) / 0.22)).toFixed(3);

    const drop2 = hasR2 ? -32 * (1 - ease.out3(clamp((t - tB2R2) / 0.42))) : 0;
    cab.setSheetOffset(drop2);
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.1 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
