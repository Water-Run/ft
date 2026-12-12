// 场景 1：copies（18.50–40.00s，cues a1–a6）
// a1 网页按钮 → a2 导入空库成 r1 → a3 签出工作副本(+GLOSS) → a4 本机仅存当前版、完整历史留中心 → a5 各自修改 → a6 本机保存仓库仍为下载。
scene('copies', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tA1Btn = T('a1', '按钮');
  const tA1Word = T('a1', '下载');
  const tA2 = T('a2');
  const tA2In = T('a2', '放进');
  const tA2R1 = T('a2', '第 1 版');
  const tA3 = T('a3');
  const tA3WC = T('a3', '工作副本');
  const tA4 = T('a4');
  const tA4Hist = T('a4', '完整历史');
  const tA5 = T('a5');
  const tA5Free = T('a5', '免费');
  const tA5Orig = T('a5', '原图');
  const tA6 = T('a6');
  const tA6Save = T('a6', '保存');
  const tA6Repo = T('a6', '仓库');

  // ── 阶段一（a1）：网页上的“下载”按钮与 HTML 源码行 ──
  const pageBox = h('div', 'doc-card', world);
  px(pageBox, 460, 170, 1000, 496);
  fadeWindow(pageBox, s.start, tA2 - 0.08, 0.2, 0.22);

  const pHead = h('div', 'doc-card-head', pageBox);
  h('span', 'doc-card-who mono c-ink', pHead, SVN.file);
  h('span', 'doc-card-meta', pHead, '网页按钮示例');

  const btnPreview = h('div', '', pageBox);
  css(btnPreview, {
    width: '540px', height: '164px', background: C.bright, color: C.white,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '76px', fontWeight: '900', margin: '44px auto 38px',
  });
  btnPreview.textContent = SVN.revs[0].label;

  const htmlLine = h('div', 'mono', pageBox);
  css(htmlLine, {
    width: '720px', height: '72px', background: C.paper, border: `3px solid ${C.tint}`,
    color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '38px', fontWeight: '700', margin: '0 auto',
  });
  htmlLine.innerHTML = `<span class="c-mid">&lt;button&gt;</span><span class="c-ink" id="a1-word">${SVN.revs[0].label}</span><span class="c-mid">&lt;/button&gt;</span>`;
  const a1Word = htmlLine.querySelector('#a1-word');
  css(a1Word, { padding: '4px 14px', margin: '0 6px' });

  const linkSvg = svg('svg', { width: 1000, height: 496, viewBox: '0 0 1000 496', style: 'position:absolute;left:0;top:0;pointer-events:none;' }, pageBox);
  const linkStem = svg('path', { d: 'M500 304 V328', fill: 'none', stroke: C.mark, 'stroke-width': 6 }, linkSvg);
  const linkHead = svg('path', { d: 'M489 320 L500 333 L511 320 Z', fill: C.mark }, linkSvg);
  draw(linkStem, tA1Btn + 0.04, 0.28);
  appear(linkHead, tA1Btn + 0.26);

  let lastA1Key = null;
  F((t) => {
    const onBtn = t >= tA1Btn;
    const onWord = t >= tA1Word - 0.1;
    const k = `${onBtn ? 1 : 0}|${onWord ? 1 : 0}`;
    if (k !== lastA1Key) {
      btnPreview.style.background = onBtn ? C.ink : C.bright;
      btnPreview.style.color = onWord ? C.pale : C.white;
      a1Word.style.background = onWord ? C.pale : C.paper;
      a1Word.style.color = C.ink;
      htmlLine.style.borderColor = onWord ? C.mark : C.tint;
      lastA1Key = k;
    }
  });

  slam(btnPreview, T('a1', '网页') - 0.04, { from: 1.1, d: 0.32 });
  sfx('pop', tA1Btn - 0.04, { g: 0.7 });
  wipe(htmlLine, T('a1', '网页') + 0.12, { dir: 'l', d: 0.36 });
  sfx('tick', tA1Word - 0.04, { g: 0.6 });

  // ── 贯穿主角（a2–a6）：中央中心仓库文件柜 + 左右两台工作副本电脑 ──
  const stageSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, world);

  const cab = makeArchive(world, 744, 218, { scale: 0.6, label: null, sheets: 0 });
  fadeWindow(cab.root, tA2 - 0.12, s.end + 0.6, 0.24, 0.01);

  const cabTitle = txt(world, 't-3 c-ink', '中心仓库', 744, 98, 220);
  const cabRev = txt(world, 't-4 c-bright mono', '空仓库', 964, 106, 220);
  fadeWindow(cabTitle, tA2 - 0.1, s.end + 0.6, 0.22, 0.01);
  fadeWindow(cabRev, tA2 - 0.1, s.end + 0.6, 0.22, 0.01);

  // a2 导入时的飞行纸页
  const importSheet = makeFlyingSheet(world, 220, 270, { label: '下载', sub: 'svn import', w: 250, h: 120 });
  fadeWindow(importSheet.root, tA2In - 0.12, tA2R1 + 0.08, 0.16, 0.16);
  F((t) => {
    const k = ease.io3(clamp((t - (tA2In - 0.08)) / Math.max(0.32, tA2R1 - tA2In + 0.06)));
    importSheet.root.style.transform = `translate(${(580 * k).toFixed(1)}px, ${(-64 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });
  sfx('whoosh', tA2In, { g: 0.55, p: -0.25 });
  sfx('thud', tA2R1, { g: 0.84 });
  sfx('chime', tA2R1 + 0.08, { g: 0.55 });

  // a2 入库确认标（短字保证可读时间充裕，a3 签出后退隐）
  const r1Tag = h('div', 'tag-box tag-bright', world, '已导入 · r1');
  px(r1Tag, 830, 742, 260, 58);
  fadeWindow(r1Tag, tA2 - 0.05, tA3 + 0.1, 0.18, 0.16);

  // 虚线工作副本边界框（a3 签出后亮起，a4 强化对比）
  const boxL = svg('rect', { x: 74, y: 214, width: 498, height: 486, fill: 'none', stroke: C.bright, 'stroke-width': 4, 'stroke-dasharray': '14 10', opacity: 0 }, stageSvg);
  const boxR = svg('rect', { x: 1348, y: 214, width: 498, height: 486, fill: 'none', stroke: C.mid, 'stroke-width': 4, 'stroke-dasharray': '14 10', opacity: 0 }, stageSvg);

  const zhangGroup = h('div', 'abs', world);
  px(zhangGroup, 86, 228, 476, 462);
  txt(zhangGroup, 't-3 c-ink', '小张', 8, 0);
  txt(zhangGroup, 't-n c-mid', '工作副本 · 基于第 1 版', 124, 16);
  const lapL = makeLaptop(zhangGroup, 0, 76, { scale: 0.75, label: '下载', base: '第 1 版', name: '小张的工作副本' });

  const linGroup = h('div', 'abs', world);
  px(linGroup, 1358, 228, 476, 462);
  txt(linGroup, 't-3 c-ink', '小林', 8, 0);
  txt(linGroup, 't-n c-mid', '工作副本 · 基于第 1 版', 124, 16);
  const lapR = makeLaptop(linGroup, 0, 76, { scale: 0.75, label: '下载', base: '第 1 版', name: '小林的工作副本' });

  slide(zhangGroup, tA3 - 0.04, { x: -86, d: 0.4 });
  slide(linGroup, tA3 + 0.04, { x: 86, d: 0.4 });

  // 签出轨道
  const outL = svg('path', { d: 'M734 452 H584', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, stageSvg);
  const outR = svg('path', { d: 'M1186 452 H1336', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, stageSvg);
  draw(outL, tA3 + 0.12, 0.36);
  draw(outR, tA3 + 0.18, 0.36);

  // 两份签出飞行纸页（收隐干净，绝不压盖屏幕）
  const coL = makeFlyingSheet(world, 676, 396, { label: '下载', sub: 'r1 签出', w: 176, h: 94, fontSize: 28 });
  const coR = makeFlyingSheet(world, 1068, 396, { label: '下载', sub: 'r1 签出', w: 176, h: 94, fontSize: 28 });
  fadeWindow(coL.root, tA3 + 0.16, tA3 + 1.12, 0.12, 0.18);
  fadeWindow(coR.root, tA3 + 0.2, tA3 + 1.16, 0.12, 0.18);
  F((t) => {
    const kL = ease.io3(clamp((t - (tA3 + 0.16)) / 0.72));
    const kR = ease.io3(clamp((t - (tA3 + 0.2)) / 0.72));
    coL.root.style.transform = `translate(${(-132 * kL).toFixed(1)}px, 0px)`;
    coR.root.style.transform = `translate(${(132 * kR).toFixed(1)}px, 0px)`;
  });
  sfx('pop', tA3 + 0.4, { g: 0.7, p: -0.45 });
  sfx('pop', tA3 + 0.48, { g: 0.7, p: 0.45 });

  // a3–a4 底部：工作副本术语注解（data-gloss="工作副本"，跨越 a3 末并停留至 a5 前，共 6.9 秒，充足易读）
  const glossWC = makeGloss(world, {
    term: '工作副本',
    heading: '工作副本（Working Copy）',
    body: '签出到本机、带基准版本号的可编辑文件。',
    x: 460, y: 746, w: 1000, blue: true,
  });
  fadeWindow(glossWC, tA3 + 0.3, tA5 - 0.1, 0.22, 0.18);
  sfx('blip', tA3WC - 0.06, { g: 0.62 });

  // a4 顶部三栏架构伏笔：本机「仅存当前版 r1」 vs 中心仓库「存完整历史 r1..rN」
  const scopeL = h('div', 'tag-box tag-tint', world, '本机：仅存当前版');
  px(scopeL, 142, 144, 362, 54);
  fadeWindow(scopeL, tA4 - 0.04, tA5 - 0.12, 0.2, 0.18);

  const scopeR = h('div', 'tag-box tag-tint', world, '本机：仅存当前版');
  px(scopeR, 1416, 144, 362, 54);
  fadeWindow(scopeR, tA4 + 0.04, tA5 - 0.12, 0.2, 0.18);

  const scopeCenter = h('div', 'tag-box tag-mark', world, '完整历史留中心');
  px(scopeCenter, 816, 162, 288, 46);
  css(scopeCenter, { fontSize: '26px' });
  fadeWindow(scopeCenter, tA4 - 0.08, tA5 - 0.12, 0.18, 0.16);
  sfx('tick', tA4, { g: 0.55, p: -0.35 });
  sfx('blip', tA4Hist - 0.12, { g: 0.65 });

  // a5：两人各自修改（同句连说两处改动）
  const editTagL = h('div', 'tag-box tag-mark', world, '小张：免费下载');
  px(editTagL, 84, 732, 476, 56);
  fadeWindow(editTagL, tA5Free - 0.08, s.end + 0.6, 0.2, 0.01);

  const editTagR = h('div', 'tag-box tag-mark', world, '小林：下载原图');
  px(editTagR, 1360, 732, 476, 56);
  fadeWindow(editTagR, tA5Orig - 0.08, s.end + 0.6, 0.2, 0.01);

  sfx('key', tA5Free - 0.1, { g: 0.78, p: -0.5 });
  sfx('pop', tA5Free + 0.04, { g: 0.72, p: -0.5 });
  sfx('key', tA5Orig - 0.1, { g: 0.78, p: 0.5 });
  sfx('pop', tA5Orig + 0.04, { g: 0.72, p: 0.5 });

  // a6：本机已保存 vs 仓库仍是下载（均在 2.8s 以上确保易读）
  const saveL = h('div', 'tag-box tag-tint', world, '已存本机 · 未提交');
  px(saveL, 84, 808, 476, 54);
  fadeWindow(saveL, tA6 - 0.06, s.end + 0.6, 0.18, 0.01);

  const saveR = h('div', 'tag-box tag-tint', world, '已存本机 · 未提交');
  px(saveR, 1360, 808, 476, 54);
  fadeWindow(saveR, tA6, s.end + 0.6, 0.18, 0.01);

  const repoStill = h('div', 'tag-box tag-ink', world, '仓库仍为 r1：下载');
  px(repoStill, 690, 766, 540, 68);
  fadeWindow(repoStill, tA6 + 0.08, s.end + 0.6, 0.2, 0.01);

  sfx('tick', tA6Save, { g: 0.72, p: -0.45 });
  sfx('tick', tA6Save + 0.08, { g: 0.72, p: 0.45 });
  sfx('thud', tA6Repo - 0.1, { g: 0.72 });

  // 确定性状态机
  let lastSt = null;
  F((t) => {
    const hasR1 = t >= tA2R1;
    const zEd = t >= tA5Free;
    const lEd = t >= tA5Orig;
    const railDim = t >= tA5 - 0.1;
    const showHist = t >= tA4 - 0.08 && t < tA5 - 0.1;

    const stKey = `${hasR1 ? 1 : 0}|${zEd ? 1 : 0}|${lEd ? 1 : 0}|${railDim ? 1 : 0}|${showHist ? 1 : 0}`;
    if (stKey !== lastSt) {
      if (!hasR1) {
        cab.setState(null, '', 0);
        cabRev.textContent = '空仓库';
      } else if (showHist) {
        cab.setState('下载', 'r1 · 全历史', 3);
        cab.setTabPos(0);
        cabRev.textContent = '第 1 版';
      } else {
        cab.setState('下载', '第 1 版 · team', 1);
        cab.setTabPos(0);
        cabRev.textContent = '第 1 版';
      }
      lapL.setContent(zEd ? '免费下载' : '下载', {
        base: '第 1 版',
        highlight: zEd ? '免费' : null,
        btnFill: zEd ? C.ink : C.bright,
      });
      lapR.setContent(lEd ? '下载原图' : '下载', {
        base: '第 1 版',
        highlight: lEd ? '原图' : null,
        btnFill: lEd ? C.ink : C.bright,
      });
      outL.setAttribute('stroke-dasharray', railDim ? '10 10' : 'none');
      outR.setAttribute('stroke-dasharray', railDim ? '10 10' : 'none');
      outL.setAttribute('stroke', railDim ? C.tint : C.bright);
      outR.setAttribute('stroke', railDim ? C.tint : C.bright);
      lastSt = stKey;
    }

    const bOp = ease.out3(clamp((t - (tA3WC - 0.1)) / 0.3));
    boxL.setAttribute('opacity', bOp.toFixed(3));
    boxR.setAttribute('opacity', bOp.toFixed(3));

    const liftR1 = hasR1 && t < tA2R1 + 0.5
      ? -34 * (1 - ease.out3(clamp((t - tA2R1) / 0.42)))
      : (t >= tA6Repo - 0.1 ? -22 * ease.out3(clamp((t - (tA6Repo - 0.1)) / 0.32)) : 0);
    cab.setSheetOffset(liftR1);
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.0 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
