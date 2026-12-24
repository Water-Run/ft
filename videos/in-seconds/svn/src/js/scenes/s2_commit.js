// 场景 2：commit（40.00–57.50s，cues b1–b5）
// b1 小张先提交，把改动送进仓库 → b2 整库升到第 2 版，按钮变成「免费下载」→ b3 小林仍基于第 1 版，当场被拒
// → b4 SVN 报文件过期（术语注解）→ b5 先提交的已进仓库，后提交的必须自己来对齐。
scene('commit', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tB1 = T('b1'), tB1Send = T('b1', '送进');
  const tB2R2 = T('b2', '第 2 版'), tB2Free = T('b2', '免费');
  const tB3 = T('b3'), tB3Base = T('b3', '基于'), tB3Rej = T('b3', '被拒');
  const tB4 = T('b4'), tB4Term = T('b4', '文件过期'), tB4Ahead = T('b4', '仓库'), tB4No = T('b4', '不许');
  const tB5 = T('b5'), tB5Later = T('b5', '后提交'), tB5Align = T('b5', '对齐');
  const tOut = tB5 - 0.08;
  const tS0 = tB1Send - 0.15;              // 提交纸页出发
  const tArr0 = tB3Rej - 0.79, tArr1 = tB3Rej - 0.29;

  // ── 舞台与上一场相同：左小张、右小林、中间中心仓库 ──
  const cab = makeArchive(world, 737, 150, { scale: 0.62, label: '下载', revLabel: '第 1 版 · team', sheets: 1 });
  cab.setTabPos(0);
  const head = h('div', 'abs cab-head cab-line', world);
  px(head, 737, 100, 446, 50);
  const HEAD = (rev) => `<span class="c-ink">中心仓库</span><span class="mono c-bright"> · ${rev}</span>`;
  steps(head, [[-1, HEAD('第 1 版')], [tB2R2, HEAD('第 2 版')]]);
  pulse(head, [tB2R2, tB3Base - 0.1, tB4Ahead]);

  const mkSide = (x, who, name, label, hl) => {
    const title = txt(world, 't-3 c-ink', who, x, 176, 441);
    const lap = makeLaptop(world, x, 232, { scale: 0.7, file: '', base: '第 1 版', name, label, btnFill: C.ink });
    lap.setContent(label, { highlight: hl, btnFill: C.ink });
    return { title, lap };
  };
  const zhang = mkSide(80, '小张', '小张的工作副本', '免费下载', '免费');
  const lin = mkSide(1399, '小林', '小林的工作副本', '下载原图', '原图');

  // ── b1：提交纸页从小张的电脑滑进文件柜（滑道在电脑之上、前页之下）──
  const lane = h('div', 'abs', world);
  px(lane, 0, 0, 1920, VH);
  world.insertBefore(lane, cab.front);
  const cs = makeFlyingSheet(lane, 0, cab.inY, { w: 200, h: 80, sub: '', label: '免费下载', fontSize: 36 });   // 矮纸页不写副标题
  slideSheet(cs, { t0: tS0, t1: tS0 + 0.9, x0: 528, x1: cab.inX, y: cab.inY, fadeIn: 0.12 });
  sfx('whoosh', tS0, { g: 0.5, p: -0.3 });
  sfx('thud', tS0 + 0.9, { g: 0.7 });
  sfx('chime', tB2R2, { g: 0.6 });
  sfx('pop', tB2Free, { g: 0.55 });

  // ── b3：小林的基准版本落后于仓库；提交被挡板拦下 ──
  const rejWrap = h('div', 'abs', world);
  px(rejWrap, 0, 0, 1920, VH);
  fadeWindow(rejWrap, tB3Base - 0.1, tB5Later + 0.08, 0.16, 0.2);
  const rejSvg = stageSvg(rejWrap);
  svg('path', { d: 'M1397 273 H1185', fill: 'none', stroke: C.mark, 'stroke-width': 5, 'stroke-dasharray': '12 10' }, rejSvg);
  const shaft = svg('path', { d: 'M1392 350 H1392', fill: 'none', stroke: C.mark, 'stroke-width': 10 }, rejSvg);
  const arrowHead = svg('path', { d: 'M1236 330 L1204 350 L1236 370 Z', fill: C.mark, opacity: 0 }, rejSvg);
  const wall = svg('rect', { x: 1180, y: 292, width: 14, height: 116, fill: C.mark, opacity: 0 }, rejSvg);
  const neq = h('div', 'abs neq-box', rejWrap, '≠');
  px(neq, 1263, 248, 56, 50);
  pulse(neq, [tB4No]);
  sfx('pop', tB3Base - 0.1, { g: 0.6, p: 0.35 });
  sfx('whoosh', tArr0, { g: 0.5, p: 0.3 });
  sfx('error', tB3Rej, { g: 0.85 });
  sfx('thud', tB3Rej + 0.06, { g: 0.66, p: -0.2 });
  sfx('tick', tB4No, { g: 0.5, p: 0.3 });

  let lastRej = '';
  F((t) => {
    const k = ease.out3(clamp((t - tArr0) / (tArr1 - tArr0)));
    const recoil = t >= tB3Rej ? 16 * Math.sin(clamp((t - tB3Rej) / 0.34) * Math.PI) : 0;
    const x2 = lerp(1392, 1236, k) + recoil;
    const wOp = ease.out3(clamp((t - (tB3Rej - 0.06)) / 0.16));
    const key = `${x2.toFixed(1)}|${wOp.toFixed(3)}`;
    if (key === lastRej) return;
    lastRej = key;
    shaft.setAttribute('d', `M1392 350 H${x2.toFixed(1)}`);
    arrowHead.setAttribute('transform', `translate(${(x2 - 1236).toFixed(1)} 0)`);
    arrowHead.setAttribute('opacity', k > 0.12 ? '1' : '0');
    wall.setAttribute('opacity', wOp.toFixed(3));
  });

  // ── 终端：实测命令与回显逐字照录 ──
  const term = makeTerm(world, 460, 796, 1000, { name: '提交终端' });
  term.at(tB1 + 0.29, { tag: '小张的终端', cmd: '$ svn commit -m "Add free"', typed: true, cps: 44 })
      .at(tB2R2, { tag: '小张的终端', cmd: '$ svn commit -m "Add free"', out: 'Committed revision 2.', hot: true })
      .at(tB3 + 0.41, { tag: '小林的终端', cmd: '$ svn commit -m "Edit page"', typed: true, cps: 44 })
      .at(tB3Rej, { tag: '小林的终端', cmd: '$ svn commit -m "Edit page"', out: SVN.stale, err: true, hot: true });

  // 术语注解：文件过期（单行，垫在文件柜与终端之间）
  const glossStale = makeGloss(world, {
    term: '文件过期',
    heading: '文件过期（out of date）',
    body: '本机基准落后于仓库最新版，提交被拒。',
    x: 460, y: 656, w: 1000,
  });
  glossStale.classList.add('gloss-inline');
  io(glossStale, { t0: tB4Term - 0.15, d: 0.26, y: 12, fadeIn: 0.18 });
  sfx('blip', tB4Term - 0.15, { g: 0.6 });

  // ── b5：先提交的已进仓库；后提交的必须自己来对齐 ──
  const ownL = h('div', 'abs tag-box tag-bright', world, '先提交 · 已进仓库');
  px(ownL, 80, 562, 441, 48);
  io(ownL, { t0: tB5 + 0.02, d: 0.26, y: 12, fadeIn: 0.16 });
  const ownR = h('div', 'abs tag-box tag-mark', world, '后提交 · 待对齐');
  px(ownR, 1399, 562, 441, 48);
  io(ownR, { t0: tB5Later - 0.02, d: 0.26, y: 12, fadeIn: 0.16 });

  const alWrap = h('div', 'abs', world);
  px(alWrap, 0, 0, 1920, VH);
  fadeWindow(alWrap, tB5Align - 1.0, s.end + 0.6, 0.2, 0.01);
  const alSvg = stageSvg(alWrap);
  const alLine = svg('path', { d: 'M1186 350 H1368', fill: 'none', stroke: C.bright, 'stroke-width': 7, 'stroke-dasharray': '14 10' }, alSvg);
  svg('path', { d: 'M1366 332 L1398 350 L1366 368 Z', fill: C.bright }, alSvg);
  makeFlowDots(alSvg, alLine, tB5Align - 0.8, s.end + 0.5, { count: 2, speed: 0.7, color: C.bright, r: 8 });
  const alTag = h('div', 'abs tag-box tag-bright', world, '对齐');
  px(alTag, 1243, 288, 96, 48);
  io(alTag, { t0: tB5Align - 1.0, d: 0.26, y: 10, fadeIn: 0.16 });
  sfx('tick', tB5 + 0.02, { g: 0.6, p: -0.35 });
  sfx('tick', tB5Later - 0.02, { g: 0.6, p: 0.35 });
  sfx('blip', tB5Align - 1.0, { g: 0.62, p: 0.3 });

  // ── 两台电脑的状态 ──
  let lastZ = null, lastL = null;
  F((t) => {
    // 每个状态都把基准版本与状态条写全，跳播跳过中间状态时也不会留下上一次的值
    const z = t >= tOut ? 2 : t >= tB2R2 ? 1 : 0;
    if (z !== lastZ) {
      zhang.lap.setBase(z === 1 ? '第 2 版' : '第 1 版');
      zhang.lap.setStatus(z === 1 ? '已提交' : null, 'bright');
      lastZ = z;
    }
    const l = t >= tOut ? 3 : t >= tB3Rej ? 2 : t >= tB3Base - 0.1 ? 1 : 0;
    if (l !== lastL) {
      lin.lap.setBase('第 1 版', l >= 1 ? { fill: C.mark, color: C.white } : {});
      lin.lap.setStatus(l === 2 ? '提交被拒' : null, 'mark');
      lastL = l;
    }
  });

  // ── 文件柜：升到第 2 版；前页在入库与「免费下载」时各跳一次 ──
  let lastCab = null;
  F((t) => {
    const r2 = t >= tB2R2;
    if (r2 !== lastCab) {
      if (r2) { cab.setState('免费下载', '第 2 版 · zhang', 2); cab.setTabPos(1); }
      else { cab.setState('下载', '第 1 版 · team', 1); cab.setTabPos(0); }
      lastCab = r2;
    }
    let lift = 0;
    for (const t0 of [tB2R2, tB2Free]) if (t >= t0 && t <= t0 + 0.4) lift = Math.min(lift, -20 * Math.sin(((t - t0) / 0.4) * Math.PI));
    cab.setSheetOffset(lift);
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.1 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
