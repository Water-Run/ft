// 场景 0：open（0.00–12.00s）
// 悬念引入（同一行代码两人同改） → 方向 A 片名卡（100 秒搞明白 SVN） → 中心仓库按提交递增版本号。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const startCam = { x: 960, y: 484, z: 1 };
  let cam = null;
  // 防止第 0 帧镜头偏离起点（docs/reference/pitfalls.md）
  F((t) => { if (cam && t <= s.start + 0.05) Object.assign(cam.st, startCam); });
  cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tO1 = T('o1');
  const tO2 = T('o2');
  const tO3 = T('o3');
  const tP1Out = tO2 - 0.52;
  const tP2Out = tO3 - 0.35;

  // ── 阶段一（o1）：同一行代码的双人改动碰撞 ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, 0, tP1Out + 0.28, 0.01, 0.25);

  const p1Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p1);

  // 中央代码行卡片（帧 0 立即带内容在场并展开）
  const lineBox = h('div', 'doc-card', p1);
  px(lineBox, 360, 148, 1200, 212);
  const lineHead = h('div', 'doc-card-head', lineBox);
  h('span', 'doc-card-who mono', lineHead, SVN.file);
  h('span', 'doc-card-meta', lineHead, '第 1 行 · 同一行代码');
  const codeRow = h('div', '', lineBox);
  css(codeRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Mono", "Sans SC"', fontSize: '56px', fontWeight: '800', marginTop: '14px' });
  h('span', 'c-mid', codeRow, '&lt;button&gt;');
  h('span', 'c-ink', codeRow, SVN.revs[0].label);
  h('span', 'c-mid', codeRow, '&lt;/button&gt;');
  wipe(lineBox, 0.02, { dir: 'l', d: 0.45 });
  sfx('tick', 0.12, { g: 0.65 });

  // 左侧：小张改动卡
  const leftCard = h('div', 'doc-card', p1);
  px(leftCard, 120, 446, 660, 224);
  const lHead = h('div', 'doc-card-head', leftCard);
  h('span', 'doc-card-who c-bright', lHead, '小张的改动');
  h('span', 'doc-card-meta', lHead, '前面加字');
  const lRow = h('div', '', leftCard);
  css(lRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Sans SC", "Inter"', fontSize: '68px', fontWeight: '900', marginTop: '10px' });
  h('span', 'c-mark', lRow, '免费');
  h('span', 'c-ink', lRow, '下载');

  // 右侧：小林改动卡
  const rightCard = h('div', 'doc-card', p1);
  px(rightCard, 1140, 446, 660, 224);
  const rHead = h('div', 'doc-card-head', rightCard);
  h('span', 'doc-card-who c-mid', rHead, '小林的改动');
  h('span', 'doc-card-meta', rHead, '后面加字');
  const rRow = h('div', '', rightCard);
  css(rRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Sans SC", "Inter"', fontSize: '68px', fontWeight: '900', marginTop: '10px' });
  h('span', 'c-ink', rRow, '下载');
  h('span', 'c-mark', rRow, '原图');

  const tBoth = T('o1', '两个人都');
  const tEdited = T('o1', '改了');
  const tLater = T('o1', '后提交');

  slide(leftCard, tBoth - 0.15, { x: -120, d: 0.42 });
  sfx('pop', tBoth - 0.1, { g: 0.7, p: -0.45 });
  slide(rightCard, tEdited - 0.15, { x: 120, d: 0.42 });
  sfx('pop', tEdited - 0.1, { g: 0.7, p: 0.45 });

  // 从第 1 行向下分叉到两人的折线，以及中间相撞箭头
  const pSplitL = svg('path', { d: 'M720 360 V402 H450 V442', fill: 'none', stroke: C.bright, 'stroke-width': 5 }, p1Svg);
  const pSplitR = svg('path', { d: 'M1200 360 V402 H1470 V442', fill: 'none', stroke: C.mid, 'stroke-width': 5 }, p1Svg);
  draw(pSplitL, tBoth - 0.1, 0.35);
  draw(pSplitR, tEdited - 0.1, 0.35);

  const pHitL = svg('path', { d: 'M784 558 H886', fill: 'none', stroke: C.bright, 'stroke-width': 8 }, p1Svg);
  const pHitR = svg('path', { d: 'M1136 558 H1034', fill: 'none', stroke: C.mark, 'stroke-width': 8 }, p1Svg);
  draw(pHitL, tLater - 0.15, 0.3);
  draw(pHitR, tLater - 0.05, 0.3);

  // 中央问号冲突块
  const qBox = h('div', 'abs bg-mark c-white', p1, '?');
  px(qBox, 892, 488, 136, 140);
  css(qBox, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Inter"', fontSize: '96px', fontWeight: '900' });
  slam(qBox, tLater + 0.08, { from: 1.45, d: 0.35 });
  sfx('thud', tLater + 0.08, { g: 0.75 });

  const qSub = txt(p1, 't-3 c-mark', '后提交直接覆盖？', 560, 738, 800);
  qSub.style.textAlign = 'center';
  wipe(qSub, tEdited - 0.1, { dir: 'l', d: 0.4 });

  // ── 贯穿主角：中心仓库文件柜（o2 在右侧作片名卡主视觉，o3 丝滑平移至中央作中心化演示） ──
  const cab = makeArchive(world, 1080, 116, { scale: 0.92, label: null, sheets: 3 });
  fadeWindow(cab.root, tO2 - 0.2, s.end + 0.6, 0.32, 0.01);

  // ── 阶段二（o2）：方向 A 片名卡（100 秒搞明白 SVN） ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1060, VH);
  fadeWindow(p2, tO2 - 0.2, tP2Out + 0.24, 0.22, 0.22);

  const kicker = txt(p2, 'inter c-mark', '100 秒搞明白', 110, 174);
  css(kicker, { fontSize: '58px', fontWeight: '800', letterSpacing: '0.01em' });
  const hero = txt(p2, 't-hero c-ink', 'SVN', 92, 246);
  const subTitle = txt(p2, 'c-ink', '中心化的代码管理', 110, 622);
  css(subTitle, { fontSize: '84px', fontWeight: '900', lineHeight: '1.12' });
  const verLine = txt(p2, 'mono t-b c-mid', `Apache Subversion ${SVN.version}`, 112, 748);

  wipe(kicker, tO2 - 0.14, { dir: 'l', d: 0.32 });
  slam(hero, tO2 - 0.04, { from: 1.16, d: 0.34 });
  sfx('thud', tO2 - 0.02, { g: 0.85, p: -0.35 });
  wipe(subTitle, tO2 + 0.06, { dir: 'l', d: 0.38 });
  show(verLine, tO2 + 0.16, { y: 14, d: 0.3 });

  // ── 阶段三（o3）：共用一个仓库，每次提交成功版本加一 ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tO3 - 0.12, s.end + 0.6, 0.28, 0.01);

  const p3Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p3);

  // 左右两名协作者节点（纯平涂建筑框，对称内边距）
  const devL = h('div', 'doc-card', p3);
  px(devL, 108, 304, 360, 212);
  const dlH = h('div', 'doc-card-head', devL);
  h('span', 'doc-card-who c-bright', dlH, '协作者 A');
  h('span', 'doc-card-meta', dlH, 'zhang');
  const dlB = h('div', 't-3 c-ink', devL, '小张的电脑');
  css(dlB, { textAlign: 'center', marginTop: '18px' });

  const devR = h('div', 'doc-card', p3);
  px(devR, 1452, 304, 360, 212);
  const drH = h('div', 'doc-card-head', devR);
  h('span', 'doc-card-who c-mid', drH, '协作者 B');
  h('span', 'doc-card-meta', drH, 'lin');
  const drB = h('div', 't-3 c-ink', devR, '小林的电脑');
  css(drB, { textAlign: 'center', marginTop: '18px' });

  const tShare = T('o3', '共用');
  const tEach = T('o3', '每次提交');
  const tPlus = T('o3', '多一版');

  slide(devL, tShare - 0.1, { x: -80, d: 0.42 });
  slide(devR, tShare - 0.02, { x: 80, d: 0.42 });

  // 中心化汇总轨道与平滑数据流点（无频闪 F30）
  const railL = svg('path', { d: 'M472 410 H700', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, p3Svg);
  const railR = svg('path', { d: 'M1448 410 H1220', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, p3Svg);
  draw(railL, tShare + 0.05, 0.42);
  draw(railR, tShare + 0.1, 0.42);
  makeFlowDots(p3Svg, railL, tShare + 0.4, s.end, { count: 2, speed: 0.72, color: C.mark, r: 8 });
  makeFlowDots(p3Svg, railR, tShare + 0.55, s.end, { count: 2, speed: 0.72, color: C.bright, r: 8 });

  // 底部版本递增条：第 1 版 → 第 2 版 → 第 3 版（对应「每次提交成功，仓库就多一版」）
  const revStrip = h('div', 'abs', p3);
  px(revStrip, 380, 742, 1160, 116);
  css(revStrip, { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
  const revCards = ['第 1 版', '第 2 版', '第 3 版'].map((label, idx) => {
    const item = h('div', '', revStrip);
    css(item, {
      width: '340px', height: '104px', background: C.white, border: `4px solid ${C.ink}`,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px',
    });
    h('span', 'mono t-3 c-bright', item, `r${idx + 1}`);
    h('span', 't-3 c-ink', item, label);
    h('span', 'mono t-b c-mark', item, '+1');
    return item;
  });

  const tSteps = [tEach - 0.05, (tEach + tPlus) * 0.5, tPlus];
  revCards.forEach((card, i) => {
    slam(card, tSteps[i], { from: 1.15, d: 0.32 });
    sfx(i === 2 ? 'chime' : 'blip', tSteps[i], { g: i === 2 ? 0.65 : 0.7, p: (i - 1) * 0.35 });
  });

  // 驱动文件柜在 o2 → o3 间丝滑移到画面中央并按 r1/r2/r3 切换索引耳标与纸页升起
  let lastCabKey = null;
  F((t) => {
    const k = ease.io3(clamp((t - (tO3 - 0.35)) / 0.58));
    const cx = lerp(1080, 712, k);
    const cy = lerp(116, 134, k);
    const sc = lerp(1.0, 0.74, k);
    cab.root.style.transformOrigin = '0 0';
    cab.root.style.transform = `translate(${(cx - 1080).toFixed(1)}px, ${(cy - 116).toFixed(1)}px) scale(${sc.toFixed(4)})`;

    let stage = 0;
    if (t >= tSteps[2]) stage = 3;
    else if (t >= tSteps[1]) stage = 2;
    else if (t >= tSteps[0]) stage = 1;
    const key = String(stage);
    if (key !== lastCabKey) {
      if (stage === 0) {
        cab.setState(null, '', 3);
        cab.setTabPos(0);
      } else {
        cab.setState(`第 ${stage} 版`, `r${stage}`, stage);
        cab.setTabPos(stage - 1);
      }
      lastCabKey = key;
    }
    const pulse = stage > 0 ? -18 * Math.sin(clamp((t - tSteps[stage - 1]) / 0.38) * Math.PI) : 0;
    cab.setSheetOffset(pulse);
  });

  // 镜头：单方向极慢横移（<= 2px/s，无缩放、无往复）
  const hold = s.end - s.start - 0.2;
  const dx = Math.min(22, 1.8 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.08, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
