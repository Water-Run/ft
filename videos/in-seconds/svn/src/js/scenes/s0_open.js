// 场景 0：open（0.00–18.50s，cues o1–o4）
// o1 两人同改覆盖痛点 → o2 方向 A 片名卡 + 2000→2004→2010 简史 → o3 中心仓库递增编号 → o4 同一行碰撞与两大悬念问题。
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const startCam = { x: 960, y: 484, z: 1 };
  let cam = null;
  F((t) => { if (cam && t <= s.start + 0.05) Object.assign(cam.st, startCam); });
  cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tO1 = T('o1');
  const tO1Edit = T('o1', '同改');
  const tO1Save = T('o1', '后保存');
  const tO1Over = T('o1', '一覆盖');
  const tO1Lost = T('o1', '白干');

  const tO2 = T('o2');
  const tO2Cvs = T('o2', '替代');
  const tO2Collab = T('o2', '多人协作');

  const tO3 = T('o3');
  const tO3Repo = T('o3', '中心仓库');
  const tO3Ord = T('o3', '提交顺序');
  const tO3Ver = T('o3', '版本号');

  const tO4 = T('o4');
  const tO4Hit = T('o4', '同一行');
  const tO4Prev = T('o4', '防覆盖');
  const tO4Who = T('o4', '归谁解');

  // ── 阶段一（o1）：两人同改一个网页，后保存直接覆盖前一份 ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, 0, tO2 - 0.14, 0.01, 0.2);

  const p1Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p1);

  const lineBox = h('div', 'doc-card', p1);
  px(lineBox, 360, 134, 1200, 206);
  const lineHead = h('div', 'doc-card-head', lineBox);
  h('span', 'doc-card-who mono', lineHead, SVN.file);
  h('span', 'doc-card-meta', lineHead, '同一个网页文件');
  const codeRow = h('div', '', lineBox);
  css(codeRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Mono", "Sans SC"', fontSize: '54px', fontWeight: '800', marginTop: '12px' });
  h('span', 'c-mid', codeRow, '&lt;button&gt;');
  h('span', 'c-ink', codeRow, SVN.revs[0].label);
  h('span', 'c-mid', codeRow, '&lt;/button&gt;');
  wipe(lineBox, 0.02, { dir: 'l', d: 0.36 });
  sfx('tick', 0.1, { g: 0.65 });

  // 左侧：小张改动（将被覆盖）
  const leftCard = h('div', 'doc-card', p1);
  px(leftCard, 120, 434, 650, 224);
  const lHead = h('div', 'doc-card-head', leftCard);
  h('span', 'doc-card-who c-bright', lHead, '先保存 · 小张');
  h('span', 'doc-card-meta', lHead, '改按钮字');
  const lRow = h('div', '', leftCard);
  css(lRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Sans SC", "Inter"', fontSize: '66px', fontWeight: '900', marginTop: '12px' });
  h('span', 'c-bright', lRow, '免费');
  h('span', 'c-ink', lRow, '下载');

  // 覆盖删除线（仅在「一覆盖」时划过左侧卡片）
  const strikeG = svg('g', { opacity: 0 }, p1Svg);
  const strikeLine = svg('line', { x1: 148, y1: 546, x2: 742, y2: 546, stroke: C.mark, 'stroke-width': 10 }, strikeG);

  // 右侧：小林改动（后保存压过来）
  const rightCard = h('div', 'doc-card', p1);
  px(rightCard, 1150, 434, 650, 224);
  const rHead = h('div', 'doc-card-head', rightCard);
  h('span', 'doc-card-who c-mark', rHead, '后保存 · 小林');
  h('span', 'doc-card-meta', rHead, '直接覆盖');
  const rRow = h('div', '', rightCard);
  css(rRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Sans SC", "Inter"', fontSize: '66px', fontWeight: '900', marginTop: '12px' });
  h('span', 'c-ink', rRow, '下载');
  h('span', 'c-mark', rRow, '原图');

  const pSplitL = svg('path', { d: 'M720 340 V386 H445 V430', fill: 'none', stroke: C.bright, 'stroke-width': 5 }, p1Svg);
  const pSplitR = svg('path', { d: 'M1200 340 V386 H1475 V430', fill: 'none', stroke: C.mark, 'stroke-width': 5 }, p1Svg);
  draw(pSplitL, tO1Edit - 0.1, 0.3);
  draw(pSplitR, tO1Edit - 0.02, 0.3);

  slide(leftCard, tO1Edit - 0.1, { x: -90, d: 0.35 });
  sfx('pop', tO1Edit - 0.05, { g: 0.7, p: -0.45 });
  slide(rightCard, tO1Save - 0.35, { x: 90, d: 0.35 });
  sfx('pop', tO1Save - 0.3, { g: 0.7, p: 0.45 });

  // 右→左覆盖箭头
  const overShaft = svg('line', { x1: 1140, y1: 546, x2: 792, y2: 546, stroke: C.mark, 'stroke-width': 12 }, p1Svg);
  const overHead = svg('path', { d: 'M812 520 L774 546 L812 572 Z', fill: C.mark }, p1Svg);
  const overTag = h('div', 'tag-box tag-mark', p1, '覆盖');
  px(overTag, 892, 468, 136, 56);

  const lostBanner = h('div', 'tag-box tag-pale', p1, '× 已覆盖');
  px(lostBanner, 304, 712, 282, 68);
  css(lostBanner, { fontSize: '34px' });

  F((t) => {
    const kOver = ease.out3(clamp((t - (tO1Over - 0.12)) / 0.32));
    const curX2 = lerp(1140, 792, kOver);
    overShaft.setAttribute('x2', curX2.toFixed(1));
    overHead.setAttribute('transform', `translate(${(curX2 - 792).toFixed(1)} 0)`);
    overHead.setAttribute('opacity', kOver > 0.12 ? '1' : '0');
    const kLost = ease.out3(clamp((t - (tO1Over - 0.04)) / 0.28));
    strikeG.setAttribute('opacity', kLost.toFixed(3));
    strikeLine.setAttribute('x2', lerp(148, 742, kLost).toFixed(1));
    leftCard.style.opacity = lerp(1, 0.58, kLost).toFixed(3);
  });
  appear(overTag, tO1Over - 0.18);
  slam(lostBanner, tO1Over - 0.12, { from: 1.16, d: 0.26 });
  sfx('error', tO1Over, { g: 0.8 });

  // ── 贯穿主角：中心仓库文件柜（o2 右侧片名主视觉 → o3 平滑移入中央） ──
  const cab = makeArchive(world, 1110, 108, { scale: 0.88, label: null, sheets: 3 });
  fadeWindow(cab.root, tO2 - 0.14, s.end + 0.6, 0.24, 0.01);

  // ── 阶段二（o2）：方向 A 片名卡 + SVN 简史时间轴（2000 → 2004 → 2010） ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1080, VH);
  fadeWindow(p2, tO2 - 0.12, tO3 - 0.14, 0.2, 0.2);

  const kicker = txt(p2, 'inter c-mark', '128 秒搞明白', 102, 146);
  css(kicker, { fontSize: '54px', fontWeight: '800', letterSpacing: '0.01em' });
  const hero = txt(p2, 't-hero c-ink', 'SVN', 86, 206);
  css(hero, { fontSize: '296px' });
  const subTitle = txt(p2, 'c-ink', '中心化的代码管理', 102, 536);
  css(subTitle, { fontSize: '78px', fontWeight: '900', lineHeight: '1.12' });

  // 简史里程碑条（2000 → 2004 → 2010，严格依据 FACTS.md）
  const histBar = h('div', 'abs', p2);
  px(histBar, 102, 686, 940, 168);
  const histSvg = svg('svg', { width: 940, height: 168, viewBox: '0 0 940 168', style: 'position:absolute;left:0;top:0;pointer-events:none;' }, histBar);
  const histRail = svg('line', { x1: 60, y1: 28, x2: 880, y2: 28, stroke: C.bright, 'stroke-width': 6 }, histSvg);
  draw(histRail, tO2 + 0.12, 0.55);

  const milestones = [
    { x: 0, w: 300, yr: '2000', desc: '替代 CVS 发起', hot: true, t: tO2 + 0.08 },
    { x: 320, w: 280, yr: '2004', desc: '发布 1.0 版', hot: false, t: tO2 + 0.48 },
    { x: 620, w: 320, yr: '2010', desc: 'Apache 顶级项目', hot: false, t: tO2 + 0.88 },
  ];
  milestones.forEach((m) => {
    const cx = m.x + m.w / 2;
    const dot = svg('circle', { cx, cy: 28, r: 10, fill: m.hot ? C.mark : C.bright }, histSvg);
    appear(dot, m.t);
    const card = h('div', 'abs bg-white', histBar);
    px(card, m.x, 52, m.w, 114);
    css(card, {
      border: `3px solid ${m.hot ? C.mark : C.ink}`,
      borderTop: `8px solid ${m.hot ? C.mark : C.bright}`,
      padding: '12px 18px',
      textAlign: 'center',
    });
    h('div', CL('mono t-3', m.hot ? 'c-mark' : 'c-bright'), card, m.yr);
    const dEl = h('div', 't-n c-ink', card, m.desc);
    css(dEl, { marginTop: '4px' });
    show(card, m.t, { y: 14, d: 0.28 });
    sfx('tick', m.t, { g: 0.48, p: -0.3 });
  });

  wipe(kicker, tO2 - 0.08, { dir: 'l', d: 0.28 });
  slam(hero, tO2, { from: 1.14, d: 0.3 });
  sfx('thud', tO2, { g: 0.82, p: -0.35 });
  wipe(subTitle, tO2 + 0.08, { dir: 'l', d: 0.34 });

  // ── 阶段三（o3–o4）：中心仓库按顺序编号 → 同一行碰撞提出两大问题 ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tO3 - 0.1, s.end + 0.6, 0.22, 0.01);

  const p3Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p3);

  const p3Title = txt(p3, 't-3 c-ink', '中心仓库', 780, 96, 360);
  p3Title.style.textAlign = 'center';
  show(p3Title, tO3Repo - 0.15, { y: 12, d: 0.28 });

  const devL = h('div', 'doc-card', p3);
  px(devL, 96, 256, 372, 208);
  const dlH = h('div', 'doc-card-head', devL);
  h('span', 'doc-card-who c-bright', dlH, '协作者 A');
  h('span', 'doc-card-meta', dlH, 'zhang');
  const dlB = h('div', 't-3 c-ink', devL, '小张的电脑');
  css(dlB, { textAlign: 'center', marginTop: '14px' });

  const devR = h('div', 'doc-card', p3);
  px(devR, 1452, 256, 372, 208);
  const drH = h('div', 'doc-card-head', devR);
  h('span', 'doc-card-who c-mid', drH, '协作者 B');
  h('span', 'doc-card-meta', drH, 'lin');
  const drB = h('div', 't-3 c-ink', devR, '小林的电脑');
  css(drB, { textAlign: 'center', marginTop: '14px' });

  slide(devL, tO3Repo - 0.12, { x: -70, d: 0.34 });
  slide(devR, tO3Repo - 0.06, { x: 70, d: 0.34 });

  const railL = svg('path', { d: 'M472 360 H724', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, p3Svg);
  const railR = svg('path', { d: 'M1448 360 H1196', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, p3Svg);
  draw(railL, tO3Repo, 0.36);
  draw(railR, tO3Repo + 0.06, 0.36);
  makeFlowDots(p3Svg, railL, tO3Repo + 0.3, s.end, { count: 2, speed: 0.78, color: C.mark, r: 8 });
  makeFlowDots(p3Svg, railR, tO3Repo + 0.45, s.end, { count: 2, speed: 0.78, color: C.bright, r: 8 });

  // o3 底部：递增版本号条（o4 前平稳淡出，为双问题卡腾位，绝不重叠）
  const revStrip = h('div', 'abs', p3);
  px(revStrip, 380, 718, 1160, 112);
  css(revStrip, { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
  fadeWindow(revStrip, tO3Ord - 0.2, tO4 - 0.14, 0.16, 0.18);

  const revCards = ['第 1 版', '第 2 版', '第 3 版'].map((label, idx) => {
    const item = h('div', '', revStrip);
    css(item, {
      width: '344px', height: '104px', background: C.white, border: `4px solid ${C.ink}`,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px',
    });
    h('span', 'mono t-3 c-bright', item, `r${idx + 1}`);
    h('span', 't-3 c-ink', item, label);
    h('span', 'mono t-b c-mark', item, '+1');
    return item;
  });

  const tSteps = [tO3 + 0.12, tO3 + 0.72, tO3 + 1.32];
  revCards.forEach((card, i) => {
    slam(card, tSteps[i], { from: 1.12, d: 0.26 });
    sfx(i === 2 ? 'chime' : 'blip', tSteps[i], { g: i === 2 ? 0.62 : 0.66, p: (i - 1) * 0.35 });
  });

  // o4 底部：两大主问题卡（怎么防覆盖？冲突归谁解？）
  const qWrap = h('div', 'abs', p3);
  px(qWrap, 160, 706, 1600, 152);
  fadeWindow(qWrap, tO4 - 0.04, s.end + 0.6, 0.2, 0.01);

  const q1 = h('div', 'doc-card', qWrap);
  px(q1, 0, 0, 760, 148);
  css(q1, { borderLeft: `12px solid ${C.bright}`, padding: '18px 28px' });
  h('div', 'mono t-n c-bright', q1, '问题 01');
  h('div', 't-2 c-ink', q1, '怎么防覆盖？');

  const q2 = h('div', 'doc-card', qWrap);
  px(q2, 840, 0, 760, 148);
  css(q2, { borderLeft: `12px solid ${C.mark}`, padding: '18px 28px' });
  h('div', 'mono t-n c-mark', q2, '问题 02');
  h('div', 't-2 c-ink', q2, '冲突归谁解？');

  slam(q1, tO4 + 0.08, { from: 1.08, d: 0.28 });
  sfx('pop', tO4 + 0.1, { g: 0.72, p: -0.35 });
  slam(q2, tO4 + 0.85, { from: 1.08, d: 0.28 });
  sfx('thud', tO4Who - 0.22, { g: 0.78, p: 0.35 });

  // 驱动文件柜在 o2 → o3 间移至中央，在 o3 步进 r1→r3，在 o4 亮出同一行碰撞
  let lastCabKey = null;
  F((t) => {
    const k = ease.io3(clamp((t - (tO3 - 0.3)) / 0.5));
    const cx = lerp(1110, 736, k);
    const cy = lerp(108, 152, k);
    const sc = lerp(1.0, 0.67, k);
    cab.root.style.transformOrigin = '0 0';
    cab.root.style.transform = `translate(${(cx - 1110).toFixed(1)}px, ${(cy - 108).toFixed(1)}px) scale(${sc.toFixed(4)})`;

    let stage = 0;
    if (t >= tO4Hit - 0.1) stage = 4;
    else if (t >= tSteps[2]) stage = 3;
    else if (t >= tSteps[1]) stage = 2;
    else if (t >= tSteps[0]) stage = 1;
    const key = String(stage);
    if (key !== lastCabKey) {
      if (stage === 0) {
        cab.setState(null, '', 3);
        cab.setTabPos(0);
        railL.setAttribute('stroke', C.bright);
        railR.setAttribute('stroke', C.bright);
      } else if (stage === 4) {
        cab.setState('同一行碰撞', 'index.html', 3);
        cab.setTabPos(2);
        railL.setAttribute('stroke', C.mark);
        railR.setAttribute('stroke', C.mark);
      } else {
        cab.setState(`第 ${stage} 版`, `r${stage}`, stage);
        cab.setTabPos(stage - 1);
        railL.setAttribute('stroke', C.bright);
        railR.setAttribute('stroke', C.bright);
      }
      lastCabKey = key;
    }
    const pulseT = stage === 4 ? tO4Hit - 0.1 : (stage > 0 ? tSteps[stage - 1] : -99);
    const pulse = stage > 0 ? -18 * Math.sin(clamp((t - pulseT) / 0.36) * Math.PI) : 0;
    cab.setSheetOffset(pulse);
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(22, 1.2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.08, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
