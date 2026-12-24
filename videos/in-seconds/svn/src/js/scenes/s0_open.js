// 场景 0：open（0.00–18.00s，cues o1–o4）
// o1 两人同改覆盖痛点 → o2 片名卡 + 2000→2004→2010 简史 → o3 中心仓库按序编号 → o4 同一行碰撞与两大悬念问题。
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tO1Edit = T('o1', '同改');
  const tO1Save = T('o1', '后保存');
  const tO1Over = T('o1', '一覆盖');
  const tO1Lost = T('o1', '白干');
  const tO2 = T('o2');
  const tO2Cvs = T('o2', '替代');
  const tO3 = T('o3');
  const tO3Repo = T('o3', '中心仓库');
  const tO3Ord = T('o3', '提交顺序');
  const tO4 = T('o4');
  const tO4Hit = T('o4', '同一行');
  const tO4Q1 = T('o4', '怎么防覆盖');
  const tO4Q2 = T('o4', '冲突');
  const STEPS = window.O3_STEPS;

  // ── o1：两人同改一个网页，后保存的直接覆盖前一份 ──
  // 共享文件卡：开场第一帧就在画面上；o1 说完后缩着飞进文件柜
  const fileCard = h('div', 'doc-card', world);
  px(fileCard, 360, 118, 1200, 204);
  fileCard.style.transformOrigin = '50% 50%';
  const fHead = h('div', 'doc-card-head', fileCard);
  h('span', 'doc-card-who mono c-ink', fHead, SVN.file);
  h('span', 'doc-card-meta', fHead, '同一个网页文件');
  const fRow = h('div', '', fileCard);
  css(fRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"Mono", "Sans SC"', fontSize: '54px', fontWeight: '800', marginTop: '12px' });
  h('span', 'c-mid', fRow, '&lt;button&gt;');
  const fWord = h('span', 'c-ink', fRow, SVN.revs[0].label);
  h('span', 'c-mid', fRow, '&lt;/button&gt;');
  steps(fWord, [[tO1Over - 0.05, '下载<span class="hl-pale">原图</span>']]);
  sfx('tick', 0.1, { g: 0.6 });

  const tFly0 = tO2 - 0.4, tFly1 = tO2;
  let lastFly = '';
  F((t) => {
    const k = ease.io3(clamp((t - tFly0) / (tFly1 - tFly0)));
    const tf = `translate(${(394 * k).toFixed(1)}px, ${(162 * k).toFixed(1)}px) scale(${lerp(1, 0.22, k).toFixed(4)})`;
    const key = tf + (k < 1 ? 'v' : 'h');
    if (key === lastFly) return;
    lastFly = key;
    fileCard.style.transform = tf;
    fileCard.style.visibility = k < 1 ? 'visible' : 'hidden';
  });
  sfx('whoosh', tFly0, { g: 0.5, p: 0.3 });

  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, -1, tO2 - 0.14, 0.01, 0.2);
  const p1Svg = stageSvg(p1);

  // 左：先保存的小张（被覆盖的那一份）
  const lWrap = h('div', 'abs', p1);
  px(lWrap, 120, 420, 650, 224);
  const leftCard = h('div', 'doc-card', lWrap);
  css(leftCard, { left: '0px', top: '0px', width: '100%', height: '100%' });
  const lHead = h('div', 'doc-card-head', leftCard);
  h('span', 'doc-card-who c-bright', lHead, '先保存 · 小张');
  h('span', 'doc-card-meta', lHead, '改按钮字');
  const lRow = h('div', '', leftCard);
  css(lRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '66px', fontWeight: '900', marginTop: '12px' });
  h('span', 'c-bright', lRow, '免费');
  h('span', 'c-ink', lRow, '下载');

  // 右：后保存的小林（压过来的那一份）
  const rWrap = h('div', 'abs', p1);
  px(rWrap, 1150, 420, 650, 224);
  const rightCard = h('div', 'doc-card', rWrap);
  css(rightCard, { left: '0px', top: '0px', width: '100%', height: '100%' });
  const rHead = h('div', 'doc-card-head', rightCard);
  h('span', 'doc-card-who c-mark', rHead, '后保存 · 小林');
  h('span', 'doc-card-meta', rHead, '改按钮字');
  const rRow = h('div', '', rightCard);
  css(rRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '66px', fontWeight: '900', marginTop: '12px' });
  h('span', 'c-ink', rRow, '下载');
  h('span', 'c-mark', rRow, '原图');

  const linkL = svg('path', { d: 'M445 326 V416', fill: 'none', stroke: C.bright, 'stroke-width': 5 }, p1Svg);
  const linkR = svg('path', { d: 'M1475 326 V416', fill: 'none', stroke: C.mark, 'stroke-width': 5 }, p1Svg);
  draw(linkL, tO1Edit - 0.1, 0.3);
  draw(linkR, tO1Edit, 0.3);
  io(lWrap, { t0: tO1Edit - 0.1, d: 0.35, x: -90 });
  sfx('pop', tO1Edit - 0.05, { g: 0.7, p: -0.45 });
  io(rWrap, { t0: tO1Save - 0.35, d: 0.35, x: 90 });
  sfx('pop', tO1Save - 0.3, { g: 0.7, p: 0.45 });

  // 被覆盖：左卡变暗并下沉（仍保持可读，不透明度不低于 0.5）
  let lastL = '';
  F((t) => {
    const k1 = ease.out3(clamp((t - (tO1Over - 0.04)) / 0.28));
    const k2 = ease.out3(clamp((t - (tO1Lost - 0.06)) / 0.3));
    const op = (1 - 0.32 * k1 - 0.14 * k2).toFixed(3), ty = (12 * k1 + 12 * k2).toFixed(1);
    const key = op + '|' + ty;
    if (key === lastL) return;
    lastL = key;
    leftCard.style.opacity = op;
    leftCard.style.transform = `translate(0px, ${ty}px)`;
  });

  // 右 → 上：后保存的那一份盖到共享文件上
  const overPath = svg('path', { d: 'M1690 418 V222 H1596', fill: 'none', stroke: C.mark, 'stroke-width': 8, 'stroke-linejoin': 'round' }, p1Svg);
  const overHead = svg('path', { d: 'M1600 204 L1572 222 L1600 240 Z', fill: C.mark }, p1Svg);
  draw(overPath, tO1Over - 0.3, 0.3);
  appear(overHead, tO1Over - 0.06);
  const overTag = h('div', 'abs tag-box tag-mark', p1, '覆盖');
  px(overTag, 1712, 296, 96, 48);
  io(overTag, { t0: tO1Over - 0.14, d: 0.26, s: 1.3 });
  sfx('whoosh', tO1Over - 0.3, { g: 0.5, p: 0.4 });
  sfx('error', tO1Over, { g: 0.8 });
  sfx('thud', tO1Lost, { g: 0.7, p: -0.4 });

  // ── o2：片名卡 + SVN 简史（2000 → 2004 → 2010） ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1080, VH);
  fadeWindow(p2, tO2 - 0.12, tO3 - 0.14, 0.2, 0.2);

  const kicker = txt(p2, 'inter c-mark', '128 秒搞明白', 102, 120);
  css(kicker, { fontSize: '54px', fontWeight: '800', letterSpacing: '0.01em' });
  const hero = txt(p2, 't-hero c-ink', 'SVN', 86, 176);
  css(hero, { fontSize: '296px' });
  const subTitle = txt(p2, 'c-ink', '中心化的代码管理', 102, 486);
  css(subTitle, { fontSize: '78px', fontWeight: '900', lineHeight: '1.12' });
  wipe(kicker, tO2 - 0.08, { dir: 'l', d: 0.28 });
  slam(hero, tO2, { from: 1.14, d: 0.3 });
  wipe(subTitle, tO2 + 0.08, { dir: 'l', d: 0.34 });
  sfx('thud', tO2, { g: 0.82, p: -0.35 });

  const histBar = h('div', 'abs', p2);
  px(histBar, 102, 604, 940, 190);
  const histSvg = svg('svg', { width: 940, height: 190, viewBox: '0 0 940 190', style: 'position:absolute;left:0;top:0;pointer-events:none;' }, histBar);
  const histRail = svg('line', { x1: 60, y1: 24, x2: 880, y2: 24, stroke: C.bright, 'stroke-width': 6 }, histSvg);
  draw(histRail, tO2 + 0.12, 0.55);

  const milestones = [
    { x: 0, w: 300, yr: '2000', desc: '为替代 CVS 发起', hot: true, t: tO2 + 0.08 },
    { x: 320, w: 280, yr: '2004', desc: '发布 1.0 版', hot: false, t: tO2 + 0.48 },
    { x: 620, w: 320, yr: '2010', desc: 'Apache 顶级项目', hot: false, t: tO2 + 0.88 },
  ];
  milestones.forEach((m) => {
    const cx = m.x + m.w / 2;
    const dot = svg('circle', { cx, cy: 24, r: 10, fill: m.hot ? C.mark : C.bright }, histSvg);
    appear(dot, m.t);
    const card = h('div', 'abs bg-white', histBar);
    px(card, m.x, 48, m.w, 140);
    css(card, { border: `3px solid ${C.ink}`, borderTop: `8px solid ${C.bright}`, padding: '12px 18px', textAlign: 'center' });
    const yr = h('div', 'mono t-3 c-bright', card, m.yr);
    const dEl = h('div', 't-n c-ink', card, m.desc);
    css(dEl, { marginTop: '4px' });
    if (m.hot) {
      // 「为替代 CVS」：说到 CVS 时这一格转成朱红
      tints(yr, 'color', [[-9, C.bright], [tO2Cvs, C.mark]]);
      tints(card, 'borderColor', [[-9, C.ink], [tO2Cvs, C.mark]]);
      tints(card, 'borderTopColor', [[-9, C.bright], [tO2Cvs, C.mark]]);
      tints(dEl, 'backgroundColor', [[-9, C.white], [tO2Cvs, C.pale]]);
    }
    show(card, m.t, { y: 14, d: 0.28 });
    sfx('tick', m.t, { g: 0.48, p: -0.3 });
  });

  // CVS 图注：贴在「2000」卡片下沿，与卡片同时出现——图上出现 CVS 的那一刻就带着注解。
  // 三行讲清「CVS 是什么」（逐行出处见 research/FACTS.md 的「o2 画面图注」一节）：全称、它是什么、它的版本号怎么编。
  // 独立一层、不随 p2 退场：o2 只有 4.2 秒，三行读不完；多留到 o3 的版本号行出现之后，
  // 「每个文件各自编版本号」正好与 o3 的「全库统一编版本号」对照。
  const cvsCap = h('div', 'abs fig-cap', world);
  // 框高 130：.fig-cap 是 28px × 1.3 行高、上下内边距各 10px，三行要 109.2 + 20 = 129.2；
  // 早先按两行定的 118 会让第三行的行盒溢出边框底（墨迹不溢出，看不出，但换字体就可能被切）
  px(cvsCap, 102, 792, 600, 130);
  css(cvsCap, { borderLeft: '10px solid ' + C.ink });
  tints(cvsCap, 'borderLeftColor', [[-9, C.ink], [tO2Cvs, C.mark]]);   // 说到 CVS 时左侧朱红条与「2000」卡片一起转色
  h('div', 'fig-cap-term', cvsCap, 'CVS = Concurrent Versions System');
  h('div', 'fig-cap-body', cvsCap, '1986 年起步的开源版本控制工具');
  h('div', 'fig-cap-body', cvsCap, '每个文件各自编版本号：1.1、1.2…');
  io(cvsCap, { t0: tO2 + 0.08, d: 0.28, y: 14, fadeIn: 0.18, t1: STEPS[2] + 0.2, dOut: 0.3, fadeOut: 0.3 });
  sfx('blip', tO2Cvs - 0.1, { g: 0.6, p: -0.3 });

  // ── 贯穿主角：中心仓库文件柜（o2 右侧主视觉 → o3 移到中央） ──
  const cab = makeArchive(world, 1110, 108, { scale: 0.88, label: null, sheets: 3 });
  // o3 起文件柜移到中央并缩小：以左上角为原点平移 (dx, dy) 再缩放 k（见文件末尾的 setTransform）
  const CAB3 = { x: 1110, y: 108, dx: -374, dy: 44, k: 0.67 };
  const cab3X = (x) => CAB3.x + (x - CAB3.x) * CAB3.k + CAB3.dx;
  const cab3Y = (y) => CAB3.y + (y - CAB3.y) * CAB3.k + CAB3.dy;
  fadeCab(cab, tO2 - 0.14, s.end + 0.6, 0.24, 0.01);

  // ── o3–o4：中心仓库按提交顺序编号 → 同一行碰撞 → 两大问题 ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tO3 - 0.1, s.end + 0.6, 0.22, 0.01);
  const p3Svg = stageSvg(p3);

  const p3Title = txt(p3, 't-3 c-ink', '中心仓库', 736, 96, 482);
  p3Title.style.textAlign = 'center';
  io(p3Title, { t0: tO3Repo - 0.15, d: 0.28, y: 12 });

  const lapL = makeLaptop(p3, 80, 250, { scale: 0.7, base: null, name: '小张的电脑' });
  const lapR = makeLaptop(p3, 1399, 250, { scale: 0.7, base: null, name: '小林的电脑' });
  const nameL = txt(p3, 't-3 c-ink', '小张', 80, 192, 441);
  const nameR = txt(p3, 't-3 c-ink', '小林', 1399, 192, 441);
  io(lapL.root, { t0: tO3Repo - 0.12, d: 0.34, x: -70 });
  io(nameL, { t0: tO3Repo - 0.12, d: 0.34, x: -70 });
  io(lapR.root, { t0: tO3Repo - 0.06, d: 0.34, x: 70 });
  io(nameR, { t0: tO3Repo - 0.06, d: 0.34, x: 70 });
  sfx('pop', tO3Repo - 0.1, { g: 0.66, p: -0.4 });
  sfx('pop', tO3Repo - 0.04, { g: 0.66, p: 0.4 });

  // 连线单独一层：稍后移到纸页滑道之下，连线才不会画在飞行纸页上面、压住纸页上的字
  const railSvg = stageSvg(world);
  const railL = svg('path', { d: 'M525 350 H740', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, railSvg);
  const railR = svg('path', { d: 'M1395 350 H1209', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, railSvg);
  draw(railL, tO3Repo, 0.36);
  draw(railR, tO3Repo + 0.06, 0.36);

  // 纸页在文件柜背板与前页之间滑行：滑到 inX / inY 就被前页挡住，像真的进了抽屉
  const lane = h('div', 'abs', world);
  px(lane, 0, 0, 1920, VH);
  world.insertBefore(lane, cab.front);
  world.insertBefore(railSvg, lane);      // 连线层排在滑道之下：纸页压住连线，连线不压纸页
  // inX / inY 是文件柜未变换时的坐标，o3 里必须按 CAB3 换算：直接用 cab.inX 的话，纸页会滑过柜子、
  // 在右侧柜沿外凭空消失（r4 及之前就是这样）
  const inX3 = cab3X(cab.inX), inY3 = cab3Y(cab.inY);
  const mkSheet = (sub) => makeFlyingSheet(lane, 0, inY3, { w: 220, h: 110, sub, label: '提交' });
  const sh1 = mkSheet('小张'), sh2 = mkSheet('小林'), sh3 = mkSheet('小张');
  slideSheet(sh1, { t0: STEPS[0] - 0.36, t1: STEPS[0], x0: 528, x1: inX3, y: inY3, fadeIn: 0.08 });
  slideSheet(sh2, { t0: STEPS[1] - 0.36, t1: STEPS[1], x0: 1392, x1: inX3, y: inY3, fadeIn: 0.08 });
  slideSheet(sh3, { t0: STEPS[2] - 0.36, t1: STEPS[2], x0: 528, x1: inX3, y: inY3, fadeIn: 0.08 });
  for (const st of STEPS) sfx('whoosh', st - 0.36, { g: 0.5 });

  // 版本号行：每进一张纸页，版本号 +1
  const revRow = h('div', 'abs', p3);
  px(revRow, 580, 700, 760, 64);
  css(revRow, { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '22px' });
  fadeWindow(revRow, tO3Ord - 0.2, tO4 - 0.14, 0.16, 0.18);
  h('span', 't-3 c-ink', revRow, '版本号');
  ['r1', 'r2', 'r3'].forEach((r, i) => {
    if (i > 0) {
      const plus = h('span', 'ver-plus', revRow, '+1');
      io(plus, { t0: STEPS[i] - 0.1, d: 0.2, x: -12 });
    }
    const tag = h('span', 'ver-tag', revRow, r);
    io(tag, { t0: STEPS[i], d: 0.26, s: 1.25 });
    sfx(i === 2 ? 'chime' : 'blip', STEPS[i], { g: 0.64, p: (i - 1) * 0.35 });
  });

  // o4：两张写着「同一行」的纸页从两侧同时抵住柜沿
  const hitL = makeFlyingSheet(lane, 0, 330, { w: 160, h: 100, sub: '小张', label: '同一行' });
  const hitR = makeFlyingSheet(lane, 0, 330, { w: 160, h: 100, sub: '小林', label: '同一行' });
  const tHit0 = tO4Hit - 0.4;
  let lastHit = '';
  F((t) => {
    if (t < tHit0) {
      if (lastHit !== 'off') { hitL.root.style.visibility = 'hidden'; hitR.root.style.visibility = 'hidden'; lastHit = 'off'; }
      return;
    }
    const k = ease.out3(clamp((t - tHit0) / 0.3));
    let shake = 0;
    for (const t0 of [tHit0 + 0.3, tO4Q2 - 0.1]) {
      if (t >= t0 && t <= t0 + 0.42) shake += 8 * Math.abs(Math.sin(((t - t0) / 0.42) * Math.PI * 2)) * (1 - (t - t0) / 0.42);
    }
    const xl = (lerp(440, 578, k) - shake).toFixed(1), xr = (lerp(1310, 1211, k) + shake).toFixed(1);
    const key = xl + '|' + xr;
    if (key === lastHit) return;
    lastHit = key;
    hitL.root.style.visibility = 'visible';
    hitR.root.style.visibility = 'visible';
    hitL.root.style.left = xl + 'px';
    hitR.root.style.left = xr + 'px';
  });
  sfx('whoosh', tHit0, { g: 0.5 });
  sfx('thud', tHit0 + 0.3, { g: 0.8 });
  sfx('blip', tO4Q2 - 0.1, { g: 0.55 });

  // 两大悬念问题
  const q1 = h('div', 'doc-card', p3);
  px(q1, 160, 790, 760, 158);
  css(q1, { borderLeft: `12px solid ${C.bright}`, padding: '18px 28px' });
  h('div', 'mono t-n c-bright', q1, '问题 01');
  h('div', 't-2 c-ink', q1, '怎么防覆盖？');
  const q2 = h('div', 'doc-card', p3);
  px(q2, 1000, 790, 760, 158);
  css(q2, { borderLeft: `12px solid ${C.mark}`, padding: '18px 28px' });
  h('div', 'mono t-n c-mark', q2, '问题 02');
  h('div', 't-2 c-ink', q2, '冲突归谁解？');
  io(q1, { t0: tO4Q1 - 0.15, d: 0.28, s: 1.08 });
  sfx('pop', tO4Q1 - 0.13, { g: 0.72, p: -0.35 });
  io(q2, { t0: tO4Q2 - 0.12, d: 0.28, s: 1.08 });
  sfx('thud', tO4Q2 - 0.1, { g: 0.78, p: 0.35 });

  // 文件柜：o2 → o3 移到中央；纸页每进一张升一级；o4 亮出「同一行碰撞」
  let lastCab = null;
  F((t) => {
    const k = ease.io3(clamp((t - (tO3 - 0.3)) / 0.5));
    cab.setTransform(`translate(${(lerp(0, CAB3.dx, k)).toFixed(1)}px, ${(lerp(0, CAB3.dy, k)).toFixed(1)}px) scale(${lerp(1, CAB3.k, k).toFixed(4)})`);

    let stage = 0;
    if (t >= tO4Hit - 0.1) stage = 4;
    else for (let i = 0; i < 3; i++) if (t >= STEPS[i]) stage = i + 1;
    if (stage !== lastCab) {
      if (stage === 0) { cab.setState(null, '', 3); cab.setTabPos(0); }
      else if (stage === 4) { cab.setState('同一行碰撞', 'index.html', 3); cab.setTabPos(2); }
      else { cab.setState(`第 ${stage} 版`, `r${stage}`, stage); cab.setTabPos(stage - 1); }
      lastCab = stage;
    }
    const pulseT = stage === 4 ? tO4Hit - 0.1 : stage > 0 ? STEPS[stage - 1] : -99;
    cab.setSheetOffset(stage > 0 ? -18 * Math.sin(clamp((t - pulseT) / 0.36) * Math.PI) : 0);
  });
  sfx('whoosh', tO3 - 0.3, { g: 0.5, p: -0.2 });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(22, 1.2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.08, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
