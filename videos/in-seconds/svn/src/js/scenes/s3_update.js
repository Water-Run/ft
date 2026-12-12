// 场景 3：update（57.50–91.50s，cues c1–c8）
// c1 svn update 拉回 r2(+GLOSS) → c2 不同行自动合并(G) → c3–c5 同一行冲突(C、7行三方标记、3个侧文件、决定权归小林)
// → c6 A3 英雄合成(留一方或商量合写，同步 M1 乐段升调) → c7 两步收尾(resolve仍r2 → commit成r3) → c8 小张同步与 r2 溯源。
scene('update', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tC1 = T('c1');
  const tC1Pull = T('c1', '拉回');
  const tC2 = T('c2');
  const tC2Auto = T('c2', '自动合并');
  const tC3 = T('c3');
  const tC3Stop = T('c3', '停手');
  const tC4 = T('c4');
  const tC4Lin = T('c4', '小林');
  const tC4Base = T('c4', '原文');
  const tC4Zhang = T('c4', '小张');
  const tC5 = T('c5');
  const tC5Who = T('c5', '决定权');
  const tC6 = T('c6');
  const tC6One = T('c6', '只留');
  const tC6Merge = T('c6', '商量');
  const tC6Final = T('c6', '免费下载原图');
  const tC7 = T('c7');
  const tC7Res = T('c7', '标记');
  const tC7Com = T('c7', '再提交');
  const tC7R3 = T('c7', '第 3 版');
  const tC8 = T('c8');
  const tC8Trace = T('c8', '第 2 版');

  // ── 阶段一（c1）：小林先执行 svn update 拉回第 2 版（承接上一场 A2 构图） ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, s.start, tC2 - 0.06, 0.05, 0.16);

  const p1Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p1);

  const cabWrap1 = h('div', 'abs', p1);
  px(cabWrap1, 104, 114, 560, 620);
  txt(cabWrap1, 't-3 c-ink', '中心仓库', 18, 0);
  txt(cabWrap1, 't-4 c-bright mono', '第 2 版', 248, 8);
  makeArchive(cabWrap1, 0, 66, { scale: 0.69, label: '免费下载', revLabel: '第 2 版 · zhang', sheets: 2 });

  const linWrap1 = h('div', 'abs', p1);
  px(linWrap1, 1152, 132, 680, 560);
  txt(linWrap1, 't-3 c-ink', '小林的工作副本', 6, 0);
  txt(linWrap1, 't-n c-bright', '拉取仓库第 2 版', 6, 60);
  makeLaptop(linWrap1, 0, 106, { scale: 0.85, label: '下载原图', base: '第 1 版', name: '小林的工作副本' });

  const updCmd = h('div', 'cmd-card', p1);
  px(updCmd, 738, 138, 356, 78);
  css(updCmd, { padding: '14px 24px' });
  h('div', 'cmd-line', updCmd, `$ ${SVN.update}`);

  const pullShaft = svg('line', { x1: 682, y1: 422, x2: 1094, y2: 422, stroke: C.bright, 'stroke-width': 11 }, p1Svg);
  const pullHead = svg('path', { d: 'M1082 396 L1132 422 L1082 448 Z', fill: C.bright }, p1Svg);
  draw(pullShaft, tC1 + 0.15, 0.52);
  appear(pullHead, tC1 + 0.62);

  const pullSheet = makeFlyingSheet(p1, 682, 260, { label: '免费下载', sub: 'r2 拉回', w: 220, h: 104, fontSize: 30, stroke: C.bright });
  fadeWindow(pullSheet.root, tC1 + 0.35, tC1Pull + 0.9, 0.14, 0.16);
  F((t) => {
    const k = ease.io3(clamp((t - (tC1 + 0.4)) / Math.max(0.45, tC1Pull - tC1 + 0.25)));
    pullSheet.root.style.transform = `translate(${(340 * k).toFixed(1)}px, ${(-30 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });

  // 术语定义注解：data-gloss="更新"（短文字 + 全段可见 3.65 秒，完全满足 F04）
  const glossUpd = makeGloss(p1, {
    term: '更新',
    heading: '更新（update）',
    body: '拉回仓库最新改动。',
    x: 104, y: 748, w: 940, blue: true,
  });
  fadeWindow(glossUpd, s.start + 0.04, tC2 - 0.06, 0.14, 0.14);
  sfx('whoosh', tC1 + 0.35, { g: 0.55, p: 0.25 });
  sfx('blip', tC1 + 0.1, { g: 0.62 });

  // ── 阶段二（c2）：对照组——改在不同行，SVN 自动合并（G index.html） ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1920, VH);
  fadeWindow(p2, tC2 - 0.04, tC3 - 0.06, 0.16, 0.16);

  const p2Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p2);

  const ctrlL = h('div', 'doc-card', p2);
  px(ctrlL, 96, 168, 760, 488);
  const clH = h('div', 'doc-card-head', ctrlL);
  h('span', 'doc-card-who c-bright', clH, '对照 · 改在不同行');
  h('span', 'doc-card-meta', clH, SVN.file);

  const ctrlRowsL = [
    { line: SVN.control.merged[0], tag: '小林改标题', bg: C.tint, bar: C.bright },
    { line: SVN.control.before[1], tag: '未改动', bg: C.paper, bar: C.tint },
    { line: SVN.control.merged[2], tag: '小张改按钮', bg: C.pale, bar: C.mark },
  ];
  ctrlRowsL.forEach((r) => {
    const row = h('div', '', ctrlL);
    css(row, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: r.bg, borderLeft: `10px solid ${r.bar}`, padding: '20px 22px', marginTop: '22px',
    });
    h('span', 'mono t-b c-ink', row, esc(r.line));
    h('span', 't-n c-ink', row, r.tag);
  });

  // 中间合并箭头（分步推进消除 2.5s 静止）
  const mgShaft = svg('line', { x1: 874, y1: 412, x2: 1002, y2: 412, stroke: C.bright, 'stroke-width': 10 }, p2Svg);
  const mgHead = svg('path', { d: 'M992 388 L1038 412 L992 436 Z', fill: C.bright }, p2Svg);
  draw(mgShaft, tC2 + 1.15, 0.55);
  appear(mgHead, tC2 + 1.65);

  const ctrlR = h('div', 'doc-card', p2);
  px(ctrlR, 1054, 168, 770, 488);
  css(ctrlR, { borderColor: C.bright });
  const crH = h('div', 'doc-card-head', ctrlR);
  h('span', 'doc-card-who c-bright', crH, '自动合并结果');
  h('span', 'tag-box tag-bright', crH, SVN.control.status);
  crH.lastChild.style.position = 'static';
  crH.lastChild.style.fontSize = '26px';
  crH.lastChild.style.padding = '4px 14px';

  const ctrlRowREls = SVN.control.merged.map((line, idx) => {
    const row = h('div', '', ctrlR);
    css(row, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: idx === 1 ? C.paper : C.tint, borderLeft: `10px solid ${idx === 1 ? C.mid : C.bright}`,
      padding: '20px 22px', marginTop: '22px',
    });
    h('span', 'mono t-b c-ink', row, esc(line));
    h('span', 't-n c-mid', row, idx === 1 ? '保留' : '已合入');
    return row;
  });

  const ctrlFoot = h('div', 'tag-box tag-ink', p2, '两处不重叠：SVN 自动合并，无冲突');
  px(ctrlFoot, 540, 728, 840, 70);
  css(ctrlFoot, { fontSize: '34px' });

  // 在 c2 过程中让合并结果行逐步亮起并推入底部横幅，保证连续动作且全文字留足可读时长
  let lastC2 = null;
  F((t) => {
    const hiMerged = t >= tC2Auto - 0.35;
    if (hiMerged !== lastC2) {
      ctrlR.style.background = hiMerged ? C.white : C.paper;
      ctrlRowREls[0].style.background = hiMerged ? C.tint : C.paper;
      ctrlRowREls[2].style.background = hiMerged ? C.pale : C.paper;
      ctrlFoot.className = hiMerged ? 'tag-box tag-bright' : 'tag-box tag-ink';
      lastC2 = hiMerged;
    }
  });
  sfx('blip', tC2 + 0.1, { g: 0.62 });
  sfx('pop', tC2 + 1.55, { g: 0.6 });
  sfx('chime', tC2Auto - 0.08, { g: 0.65 });

  // ── 阶段三（c3–c5）：同一行撞车 → C 冲突标记 + 三份内容 + 三个参考文件 + 决定权归小林 ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tC3 - 0.04, tC6 - 0.06, 0.16, 0.16);

  // 左侧主卡片：真实 7 行冲突标记（SVN.markers）
  const confCard = h('div', 'doc-card', p3);
  px(confCard, 96, 128, 1020, 624);
  css(confCard, { borderColor: C.mark, padding: '20px 26px' });
  const cfH = h('div', 'doc-card-head', confCard);
  h('span', 'doc-card-who mono c-ink', cfH, SVN.file);
  const cfStat = h('span', 'tag-box tag-mark', cfH, `${SVN.conflict} · 1 处冲突`);
  cfStat.style.position = 'static';
  cfStat.style.fontSize = '26px';
  cfStat.style.padding = '5px 16px';

  // 7 行冲突标记逐行构造（高对比度：#142E57 墨字配 #FFD6B6 / #CCDBED 底）
  const markerMeta = [
    { role: 'sep', badge: '' },
    { role: 'mine', badge: '小林的', bar: C.mark, bg: C.pale },
    { role: 'sep', badge: '' },
    { role: 'base', badge: '原文 r1', bar: C.mid, bg: C.tint },
    { role: 'sep', badge: '' },
    { role: 'theirs', badge: '小张的', bar: C.bright, bg: C.pale },
    { role: 'sep', badge: '' },
  ];
  const mRowEls = SVN.markers.map((line, i) => {
    const meta = markerMeta[i];
    const row = h('div', '', confCard);
    css(row, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: meta.role === 'sep' ? '6px 16px' : '12px 18px',
      marginTop: '8px',
      background: meta.role === 'sep' ? C.paper : C.white,
      borderLeft: `10px solid ${meta.role === 'sep' ? C.tint : meta.bar}`,
    });
    const codeSpan = h('span', CL('mono', meta.role === 'sep' ? 't-n c-mid' : 't-b c-ink'), row, esc(line));
    let tagEl = null;
    if (meta.badge) {
      tagEl = h('span', 'tag-box tag-ink', row, meta.badge);
      tagEl.style.position = 'static';
      tagEl.style.fontSize = '26px';
      tagEl.style.padding = '4px 14px';
    }
    return { row, meta, codeSpan, tagEl };
  });

  // 右侧上：术语注解 data-gloss="冲突"（贯穿 c3–c5，共 12.2 秒）
  const glossConf = makeGloss(p3, {
    term: '冲突',
    heading: '冲突（Conflict）',
    body: '同一行出现两种改法，SVN 停手交由人决定。',
    x: 1156, y: 128, w: 668,
  });
  fadeWindow(glossConf, tC3 + 0.08, tC6 - 0.06, 0.18, 0.16);

  // 右侧中（c5 进场）：真实生成的三个参考文件（SVN.sidecars）
  const sideCard = h('div', 'doc-card', p3);
  px(sideCard, 1156, 336, 668, 304);
  css(sideCard, { padding: '18px 24px', borderColor: C.bright });
  const scH = h('div', 'doc-card-head', sideCard);
  h('span', 'doc-card-who c-bright', scH, '三份参考文件');
  h('span', 'doc-card-meta', scH, '工作副本内');
  const sideLabels = ['小林本机版', '共同原版 r1', '仓库新版 r2'];
  SVN.sidecars.forEach((fname, i) => {
    const r = h('div', '', sideCard);
    css(r, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: C.paper, borderLeft: `8px solid ${i === 0 ? C.mark : i === 1 ? C.mid : C.bright}`,
      padding: '10px 16px', marginTop: '12px',
    });
    h('span', 'mono t-n c-ink', r, fname);
    h('span', 't-n c-mid', r, sideLabels[i]);
  });
  fadeWindow(sideCard, tC5 - 0.1, tC6 - 0.06, 0.2, 0.14);

  // 右侧下（c5 进场）：决定权归后提交的小林
  const decideTag = h('div', 'tag-box tag-mark', p3, '决定权：后提交的小林');
  px(decideTag, 1156, 668, 668, 84);
  css(decideTag, { fontSize: '36px' });
  fadeWindow(decideTag, tC5 - 0.04, tC6 - 0.06, 0.2, 0.14);

  // 底部提示条（c3–c4 保持干净留白与简洁说明）
  const c3Hint = h('div', 'tag-box tag-ink', p3, 'SVN 不替人做决定，三份原文完整保留');
  px(c3Hint, 420, 788, 1080, 68);
  css(c3Hint, { fontSize: '34px' });

  sfx('error', tC3Stop - 0.06, { g: 0.85 });
  sfx('tick', tC4Lin - 0.05, { g: 0.65, p: -0.3 });
  sfx('tick', tC4Base - 0.05, { g: 0.65 });
  sfx('tick', tC4Zhang - 0.05, { g: 0.65, p: 0.3 });
  sfx('pop', tC5, { g: 0.72, p: 0.35 });
  sfx('thud', tC5Who - 0.08, { g: 0.75, p: 0.3 });

  let lastC4Key = null;
  F((t) => {
    const hiMine = t >= tC4Lin - 0.08;
    const hiBase = t >= tC4Base - 0.08;
    const hiTheirs = t >= tC4Zhang - 0.08;
    const k = `${hiMine ? 1 : 0}|${hiBase ? 1 : 0}|${hiTheirs ? 1 : 0}`;
    if (k !== lastC4Key) {
      mRowEls.forEach(({ row, meta, tagEl }) => {
        if (meta.role === 'mine') {
          row.style.background = hiMine ? C.pale : C.white;
          if (tagEl) tagEl.className = hiMine ? 'tag-box tag-mark' : 'tag-box tag-ink';
        } else if (meta.role === 'base') {
          row.style.background = hiBase ? C.tint : C.white;
        } else if (meta.role === 'theirs') {
          row.style.background = hiTheirs ? C.pale : C.white;
          if (tagEl) tagEl.className = hiTheirs ? 'tag-box tag-bright' : 'tag-box tag-ink';
        }
      });
      lastC4Key = k;
    }
  });

  // ── 阶段四（c6）：A3 英雄合成——可只留一方，也能商量后合写成「免费下载原图」（同步 M1 升调） ──
  const p4 = h('div', 'abs', world);
  px(p4, 0, 0, 1920, VH);
  fadeWindow(p4, tC6 - 0.04, tC7 - 0.06, 0.16, 0.16);

  // 顶部：方式 1（只留一方：mine-full / theirs-full）
  const optRow = h('div', 'abs', p4);
  px(optRow, 180, 124, 1560, 118);
  css(optRow, { display: 'flex', alignItems: 'center', justifyContent: 'space-between' });

  const opt1 = h('div', 'doc-card', optRow);
  opt1.style.position = 'static';
  css(opt1, { width: '718px', padding: '16px 26px', borderColor: C.mid, display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
  h('span', 't-b c-mid', opt1, '只留一方');
  h('span', 'mono t-n c-ink', opt1, 'mine-full / theirs-full');

  const orPill = h('div', 'tag-box tag-mark', optRow, '或');
  orPill.style.position = 'static';
  css(orPill, { width: '76px', height: '64px', fontSize: '34px' });

  const opt2 = h('div', 'doc-card', optRow);
  opt2.style.position = 'static';
  css(opt2, { width: '696px', padding: '16px 26px', borderColor: C.mark, borderLeft: `12px solid ${C.mark}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' });
  h('span', 't-b c-ink', opt2, '商量手工合写');
  h('span', 'mono t-n c-mark', opt2, '--accept working');

  // 中部：A3 双折角纸页并排 + 下方英雄合成卡
  const pageL = makePageCard(p4, 180, 286, 680, 224, {
    who: '小张（r2）', meta: '+ 免费', leftTxt: '免费', rightTxt: '下载', leftHot: true, border: C.bright,
  });
  const pageR = makePageCard(p4, 1060, 286, 680, 224, {
    who: '小林（本机）', meta: '+ 原图', leftTxt: '下载', rightTxt: '原图', rightHot: true, border: C.mark,
  });

  const p4Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p4);
  const mPathL = svg('path', { d: 'M520 510 V566 H870', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, p4Svg);
  const mPathR = svg('path', { d: 'M1400 510 V566 H1050', fill: 'none', stroke: C.mark, 'stroke-width': 7 }, p4Svg);
  draw(mPathL, tC6Merge - 0.1, 0.34);
  draw(mPathR, tC6Merge - 0.1, 0.34);

  const heroMerged = h('div', 'doc-card', p4);
  px(heroMerged, 480, 588, 960, 260);
  css(heroMerged, { border: `6px solid ${C.ink}`, borderLeft: `18px solid ${C.mark}`, padding: '22px 34px' });
  const hmH = h('div', 'doc-card-head', heroMerged);
  h('span', 'doc-card-who c-ink', hmH, '最终按钮文字');
  h('span', 'doc-card-meta', hmH, esc('<button>免费下载原图</button>'));
  const hmBtn = h('div', '', heroMerged);
  css(hmBtn, {
    width: '680px', height: '120px', background: C.bright, color: C.white,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '74px', fontWeight: '900', margin: '18px auto 0', letterSpacing: '0.03em',
  });
  hmBtn.innerHTML = `<span class="c-pale">免费</span><span>下载</span><span class="c-pale">原图</span>`;

  slam(heroMerged, tC6 + 0.16, { from: 1.06, d: 0.28 });
  let lastC6 = null;
  F((t) => {
    const hiFin = t >= tC6Final - 0.16;
    if (hiFin !== lastC6) {
      hmBtn.style.background = hiFin ? C.ink : C.bright;
      lastC6 = hiFin;
    }
  });
  sfx('blip', tC6One, { g: 0.62, p: -0.3 });
  sfx('chime', tC6Final - 0.12, { g: 0.8 });
  sfx('thud', tC6Final - 0.08, { g: 0.65 });

  // ── 阶段五（c7）：两步收尾——先 resolve（仍 r2），再 commit（成 r3） ──
  const p5 = h('div', 'abs', world);
  px(p5, 0, 0, 1920, VH);
  fadeWindow(p5, tC7 - 0.04, tC8 - 0.06, 0.16, 0.16);

  const p5Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p5);

  // 第 1 步卡
  const step1 = h('div', 'doc-card', p5);
  px(step1, 96, 176, 730, 560);
  css(step1, { borderColor: C.bright, padding: '26px 32px' });
  const s1H = h('div', 'doc-card-head', step1);
  h('span', 'doc-card-who c-bright', s1H, '第 1 步 · 标记已解决');
  h('span', 'doc-card-meta', s1H, '仅改本机状态');

  const s1Cmd = h('div', 'cmd-card', step1);
  s1Cmd.style.position = 'static';
  css(s1Cmd, { marginTop: '24px', padding: '18px 22px' });
  h('div', 'cmd-line', s1Cmd, '$ svn resolve --accept working');
  h('div', 'cmd-out cmd-hot', s1Cmd, `状态：${SVN.resolved}`);

  const s1Note = h('div', 'tag-box tag-tint', step1, '此时仓库仍是第 2 版（未新增版本）');
  s1Note.style.position = 'static';
  css(s1Note, { display: 'flex', width: '100%', height: '84px', marginTop: '36px', fontSize: '30px' });

  const s1Hint = h('div', 't-b c-mid', step1, '只清理冲突标记与三份参考文件');
  css(s1Hint, { marginTop: '28px', textAlign: 'center' });

  // 连接箭头
  const sArrow = svg('line', { x1: 842, y1: 456, x2: 966, y2: 456, stroke: C.mark, 'stroke-width': 12 }, p5Svg);
  const sHead = svg('path', { d: 'M954 430 L1004 456 L954 482 Z', fill: C.mark }, p5Svg);
  draw(sArrow, tC7Com - 0.25, 0.32);
  appear(sHead, tC7Com);

  // 第 2 步卡
  const step2 = h('div', 'doc-card', p5);
  px(step2, 1020, 176, 804, 560);
  css(step2, { borderColor: C.mark, borderLeft: `14px solid ${C.mark}`, padding: '26px 32px' });
  const s2H = h('div', 'doc-card-head', step2);
  h('span', 'doc-card-who c-mark', s2H, '第 2 步 · 正式提交');
  h('span', 'doc-card-meta', s2H, '生成新版本');

  const s2Cmd = h('div', 'cmd-card cmd-err', step2);
  s2Cmd.style.position = 'static';
  css(s2Cmd, { marginTop: '24px', padding: '18px 22px' });
  h('div', 'cmd-line', s2Cmd, '$ svn commit -m "Merge"');
  h('div', 'cmd-out cmd-hot', s2Cmd, 'Committed revision 3.  (lin)');

  const s2Rev = h('div', 'tag-box tag-mark', step2, '仓库升至第 3 版 · 免费下载原图');
  s2Rev.style.position = 'static';
  css(s2Rev, { display: 'flex', width: '100%', height: '88px', marginTop: '36px', fontSize: '32px' });

  const s2Meta = h('div', 'mono t-b c-ink', step2, 'r1 → r2 → r3（免费下载原图）');
  css(s2Meta, { marginTop: '28px', textAlign: 'center', fontSize: '28px' });

  sfx('tick', tC7Res, { g: 0.72, p: -0.35 });
  sfx('thud', tC7R3 - 0.05, { g: 0.85, p: 0.3 });
  sfx('chime', tC7R3 + 0.05, { g: 0.65 });

  let lastC7 = null;
  F((t) => {
    const onR3 = t >= tC7R3 - 0.1;
    if (onR3 !== lastC7) {
      step2.style.background = onR3 ? C.white : C.paper;
      s2Rev.className = onR3 ? 'tag-box tag-mark' : 'tag-box tag-tint';
      lastC7 = onR3;
    }
  });

  // ── 阶段六（c8）：小张更新拿到新版 + 查「免费」谁加的，看第 2 版就行 ──
  const p6 = h('div', 'abs', world);
  px(p6, 0, 0, 1920, VH);
  fadeWindow(p6, tC8 - 0.04, s.end + 0.6, 0.16, 0.01);

  // 左：小张同步新版
  const syncCard = h('div', 'doc-card', p6);
  px(syncCard, 96, 152, 740, 668);
  css(syncCard, { padding: '24px 30px' });
  const syH = h('div', 'doc-card-head', syncCard);
  h('span', 'doc-card-who c-bright', syH, '小张同步新版');
  h('span', 'doc-card-meta', syH, SVN.updated);

  const lapZ = makeLaptop(syncCard, 114, 108, { scale: 0.8, label: '免费下载原图', base: 'r3', name: '小张已同步第 3 版' });
  lapZ.setContent('免费下载原图', { base: 'r3', highlight: '原图', btnFill: C.bright });

  const syCmd = h('div', 'cmd-card', syncCard);
  px(syCmd, 30, 500, 680, 128);
  h('div', 'cmd-line', syCmd, '$ svn update');
  h('div', 'cmd-out cmd-hot', syCmd, `${SVN.updated}   (已同步至 r3)`);

  // 右：按版本号溯源（r1 / r2 / r3，高亮 r2 zhang）
  const histCard = h('div', 'doc-card', p6);
  px(histCard, 886, 152, 938, 668);
  css(histCard, { padding: '24px 30px', borderColor: C.ink });
  const hiH = h('div', 'doc-card-head', histCard);
  h('span', 'doc-card-who c-ink', hiH, '按版本号查谁加了“免费”');
  h('span', 'doc-card-meta', hiH, 'svn cat -r 2');

  const revRowEls = SVN.revs.map((rv) => {
    const row = h('div', '', histCard);
    css(row, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '22px 28px', marginTop: '22px',
      background: C.paper, border: `3px solid ${C.tint}`, borderLeft: `12px solid ${C.mid}`,
    });
    const rTag = h('span', 'mono t-3 c-bright', row, `r${rv.n}`);
    css(rTag, { width: '96px' });
    const rLbl = h('span', 't-3 c-ink', row, rv.label);
    css(rLbl, { flex: '1', textAlign: 'center', fontSize: '42px' });
    const rWho = h('span', 'mono t-b c-mid', row, rv.author);
    css(rWho, { width: '140px', textAlign: 'right' });
    return { row, rv, rTag, rLbl, rWho };
  });

  const traceNote = h('div', 'tag-box tag-mark', histCard, '查 r2 即定位：小张（zhang）加入“免费”');
  px(traceNote, 30, 540, 878, 84);
  css(traceNote, { fontSize: '32px' });

  sfx('pop', tC8 + 0.1, { g: 0.7, p: -0.35 });
  sfx('chime', tC8Trace - 0.1, { g: 0.72, p: 0.35 });

  let lastC8 = null;
  F((t) => {
    const hitR2 = t >= tC8Trace - 0.18;
    if (hitR2 !== lastC8) {
      revRowEls.forEach(({ row, rv, rTag, rWho }) => {
        if (rv.n === 2 && hitR2) {
          row.style.background = C.pale;
          row.style.borderColor = C.mark;
          row.style.borderLeftColor = C.mark;
          rTag.className = 'mono t-3 c-ink';
          rWho.className = 'mono t-b c-ink';
        } else {
          row.style.background = C.paper;
          row.style.borderColor = C.tint;
          row.style.borderLeftColor = C.mid;
          rTag.className = 'mono t-3 c-bright';
          rWho.className = 'mono t-b c-mid';
        }
      });
      lastC8 = hitR2;
    }
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 0.7 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
