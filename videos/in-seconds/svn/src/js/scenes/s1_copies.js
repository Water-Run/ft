// 场景 1：copies（12.00–35.50s）
// 网页下载按钮 → 导入空仓库成第 1 版 → 小张与小林各取一份工作副本 → 各自修改并保存本机，仓库仍为「下载」。
scene('copies', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tA1 = T('a1');
  const tA2 = T('a2');
  const tA2In = T('a2', '放进');
  const tA2R1 = T('a2', '第 1 版');
  const tA3 = T('a3');
  const tA4 = T('a4');
  const tA5 = T('a5');
  const tA5Add = T('a5', '免费');
  const tA6 = T('a6');
  const tA6Add = T('a6', '原图');
  const tA7 = T('a7');
  const tA7Save = T('a7', '保存');
  const tA7Repo = T('a7', '仓库');

  // ── 阶段一（a1）：网页上的“下载”按钮（先给出观众最熟悉的物件） ──
  const pageBox = h('div', 'doc-card', world);
  px(pageBox, 460, 174, 1000, 496);
  fadeWindow(pageBox, s.start, tA2 + 0.1, 0.22, 0.28);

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

  const tA1Btn = T('a1', '按钮');
  const tA1Word = T('a1', '下载');

  // 引导竖线：精准落在按钮底边与下方 HTML 框上沿的间隙中，绝不碰触文字（F19 / F23）
  const linkSvg = svg('svg', { width: 1000, height: 496, viewBox: '0 0 1000 496', style: 'position:absolute;left:0;top:0;pointer-events:none;' }, pageBox);
  const linkStem = svg('path', { d: 'M500 304 V328', fill: 'none', stroke: C.mark, 'stroke-width': 6 }, linkSvg);
  const linkHead = svg('path', { d: 'M489 320 L500 333 L511 320 Z', fill: C.mark }, linkSvg);
  draw(linkStem, tA1Btn + 0.05, 0.32);
  appear(linkHead, tA1Btn + 0.3);

  // 按钮点击聚焦与源码词高亮（由 t 确定性驱动，消除 a1 停留段静止并强化按钮 ↔ HTML 对应）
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

  slam(btnPreview, T('a1', '网页') - 0.05, { from: 1.12, d: 0.35 });
  sfx('pop', tA1Btn - 0.05, { g: 0.7 });
  wipe(htmlLine, T('a1', '网页') + 0.15, { dir: 'l', d: 0.4 });
  sfx('tick', tA1Word - 0.05, { g: 0.6 });

  // ── 贯穿主角（a2–a7）：中央中心仓库文件柜 + 左右两台工作副本电脑 ──
  const stageSvg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, world);

  const cab = makeArchive(world, 718, 178, { scale: 0.67, label: null, sheets: 0 });
  fadeWindow(cab.root, tA2 - 0.12, s.end + 0.6, 0.3, 0.01);

  const cabTitle = txt(world, 't-3 c-ink', '中心仓库', 736, 114, 240);
  const cabRev = txt(world, 't-4 c-bright mono', '空仓库 · r0', 972, 122, 260);
  fadeWindow(cabTitle, tA2 - 0.1, s.end + 0.6, 0.25, 0.01);
  fadeWindow(cabRev, tA2 - 0.1, s.end + 0.6, 0.25, 0.01);

  // a2 导入时的飞行纸页：从左侧飞入中心文件柜槽口
  const importSheet = makeFlyingSheet(world, 220, 260, { label: '下载', sub: 'svn import', w: 250, h: 122 });
  fadeWindow(importSheet.root, tA2In - 0.15, tA2R1 + 0.1, 0.18, 0.18);
  F((t) => {
    const k = ease.io3(clamp((t - (tA2In - 0.1)) / Math.max(0.35, tA2R1 - tA2In + 0.05)));
    importSheet.root.style.transform = `translate(${(580 * k).toFixed(1)}px, ${(-70 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });
  sfx('whoosh', tA2In, { g: 0.55, p: -0.25 });
  sfx('thud', tA2R1, { g: 0.85 });
  sfx('chime', tA2R1 + 0.08, { g: 0.55 });

  // a2 入库确认标（a3 开始后平稳淡出，保证阅读完整）
  const r1Tag = h('div', 'tag-box tag-bright', world, '已导入 · 第 1 版');
  px(r1Tag, 790, 746, 340, 62);
  fadeWindow(r1Tag, tA2R1 - 0.08, tA3 + 0.35, 0.2, 0.22);

  // 左右两台工作副本电脑（a3 进场并常驻至本场结束，距左右画面边缘 >= 72px）
  // 虚线工作副本外框（a4 亮起，标明本机隔离区）
  const boxL = svg('rect', { x: 74, y: 212, width: 498, height: 500, fill: 'none', stroke: C.bright, 'stroke-width': 4, 'stroke-dasharray': '14 10', opacity: 0 }, stageSvg);
  const boxR = svg('rect', { x: 1348, y: 212, width: 498, height: 500, fill: 'none', stroke: C.mid, 'stroke-width': 4, 'stroke-dasharray': '14 10', opacity: 0 }, stageSvg);

  const zhangGroup = h('div', 'abs', world);
  px(zhangGroup, 86, 228, 476, 466);
  const zHead = txt(zhangGroup, 't-3 c-ink', '小张', 8, 0);
  const zRole = txt(zhangGroup, 't-n c-mid', '工作副本 · 基于第 1 版', 124, 16);
  const lapL = makeLaptop(zhangGroup, 0, 78, { scale: 0.75, label: '下载', base: '第 1 版', name: '小张的工作副本' });

  const linGroup = h('div', 'abs', world);
  px(linGroup, 1358, 228, 476, 466);
  const lHead = txt(linGroup, 't-3 c-ink', '小林', 8, 0);
  const lRole = txt(linGroup, 't-n c-mid', '工作副本 · 基于第 1 版', 124, 16);
  const lapR = makeLaptop(linGroup, 0, 78, { scale: 0.75, label: '下载', base: '第 1 版', name: '小林的工作副本' });

  slide(zhangGroup, tA3 - 0.05, { x: -90, d: 0.45 });
  slide(linGroup, tA3 + 0.05, { x: 90, d: 0.45 });

  // 两条由中心向左右签出的轨道（checkout）
  const outL = svg('path', { d: 'M722 456 H584', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, stageSvg);
  const outR = svg('path', { d: 'M1198 456 H1336', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, stageSvg);
  draw(outL, tA3 + 0.15, 0.4);
  draw(outR, tA3 + 0.22, 0.4);

  // 两份签出飞行纸页（a3 从中心柜沿通道滑入两台电脑后干净收隐，不悬停压盖屏幕）
  const coL = makeFlyingSheet(world, 670, 396, { label: '下载', sub: 'r1 签出', w: 180, h: 96, fontSize: 30 });
  const coR = makeFlyingSheet(world, 1070, 396, { label: '下载', sub: 'r1 签出', w: 180, h: 96, fontSize: 30 });
  fadeWindow(coL.root, tA3 + 0.2, tA3 + 1.3, 0.14, 0.2);
  fadeWindow(coR.root, tA3 + 0.25, tA3 + 1.35, 0.14, 0.2);
  F((t) => {
    const kL = ease.io3(clamp((t - (tA3 + 0.2)) / 0.85));
    const kR = ease.io3(clamp((t - (tA3 + 0.25)) / 0.85));
    coL.root.style.transform = `translate(${(-140 * kL).toFixed(1)}px, 0px)`;
    coR.root.style.transform = `translate(${(140 * kR).toFixed(1)}px, 0px)`;
  });
  sfx('pop', tA3 + 0.45, { g: 0.7, p: -0.45 });
  sfx('pop', tA3 + 0.55, { g: 0.7, p: 0.45 });

  // a4：工作副本定义注解（data-gloss="工作副本"，单行凝练定义，留足 5 秒阅读保持）
  const glossWC = makeGloss(world, {
    term: '工作副本',
    heading: '工作副本（Working Copy）',
    body: '签出到本机、带基准版本号的可编辑文件。',
    x: 470, y: 748, w: 980, blue: true,
  });
  fadeWindow(glossWC, tA3 + 1.55, tA5 - 0.1, 0.26, 0.22);
  sfx('blip', tA4, { g: 0.65 });

  // a5 / a6：两人各自修改标注与按键声
  const editTagL = h('div', 'tag-box tag-mark', world, '小张改动：前面加“免费”');
  px(editTagL, 84, 738, 476, 58);
  fadeWindow(editTagL, tA5Add - 0.08, s.end + 0.6, 0.22, 0.01);

  const editTagR = h('div', 'tag-box tag-mark', world, '小林改动：后面加“原图”');
  px(editTagR, 1360, 738, 476, 58);
  fadeWindow(editTagR, tA6Add - 0.08, s.end + 0.6, 0.22, 0.01);

  sfx('key', tA5Add - 0.12, { g: 0.8, p: -0.5 });
  sfx('key', tA5Add - 0.02, { g: 0.8, p: -0.5 });
  sfx('pop', tA5Add + 0.06, { g: 0.75, p: -0.5 });
  sfx('key', tA6Add - 0.12, { g: 0.8, p: 0.5 });
  sfx('key', tA6Add - 0.02, { g: 0.8, p: 0.5 });
  sfx('pop', tA6Add + 0.06, { g: 0.75, p: 0.5 });

  // a7：本机已保存徽章 vs 中心仓库仍未变
  const saveL = h('div', 'tag-box tag-tint', world, '已保存本机 · 未提交');
  px(saveL, 84, 818, 476, 56);
  fadeWindow(saveL, tA7Save - 0.08, s.end + 0.6, 0.22, 0.01);

  const saveR = h('div', 'tag-box tag-tint', world, '已保存本机 · 未提交');
  px(saveR, 1360, 818, 476, 56);
  fadeWindow(saveR, tA7Save - 0.02, s.end + 0.6, 0.22, 0.01);

  const repoStill = h('div', 'tag-box tag-ink', world, '中心仓库仍是第 1 版：下载');
  px(repoStill, 650, 768, 620, 72);
  fadeWindow(repoStill, tA7Repo - 0.08, s.end + 0.6, 0.25, 0.01);

  sfx('tick', tA7Save, { g: 0.75, p: -0.45 });
  sfx('tick', tA7Save + 0.09, { g: 0.75, p: 0.45 });
  sfx('thud', tA7Repo, { g: 0.72 });

  // 确定性状态机：同步驱动仓库纸页、两台电脑屏幕、焦点明暗、连线虚实与本机框
  let lastSt = null;
  F((t) => {
    const hasR1 = t >= tA2R1;
    const zEd = t >= tA5Add;
    const lEd = t >= tA6Add;
    const railDim = t >= tA5 - 0.1;

    const stKey = `${hasR1 ? 1 : 0}|${zEd ? 1 : 0}|${lEd ? 1 : 0}|${railDim ? 1 : 0}`;
    if (stKey !== lastSt) {
      if (!hasR1) {
        cab.setState(null, '', 0);
        cabRev.textContent = '空仓库 · r0';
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

    // 虚线工作副本外框自 a4 起平滑出现
    const bOp = ease.out3(clamp((t - (tA4 - 0.08)) / 0.32));
    boxL.setAttribute('opacity', bOp.toFixed(3));
    boxR.setAttribute('opacity', bOp.toFixed(3));

    // a7 说到「仓库里写的还是下载」时，让仓库纸页轻抬 22px 吸引视线
    const liftR1 = hasR1 && t < tA2R1 + 0.5
      ? -36 * (1 - ease.out3(clamp((t - tA2R1) / 0.45)))
      : (t >= tA7Repo ? -22 * ease.out3(clamp((t - tA7Repo) / 0.35)) : 0);
    cab.setSheetOffset(liftR1);
  });

  // 与上一场相反方向的极慢单向横移（<= 1px/s，保证不靠近左右安全边距）
  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.0 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
