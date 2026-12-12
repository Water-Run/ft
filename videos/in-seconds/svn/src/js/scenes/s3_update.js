// 场景 3：update（52.50–75.00s）
// 小林执行 svn update 取回改动 → 对照实验：改不同行自动合并（G） → 同一行触发冲突（C 与真实冲突标记） → A3 英雄构图人工商定 → 标记解决（仍是第 2 版）再提交形成第 3 版。
scene('update', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tC1 = T('c1');
  const tC1Upd = T('c1', '更新');
  const tC2 = T('c2');
  const tC2Auto = T('c2', '自动合并');
  const tC3 = T('c3');
  const tC3Conf = T('c3', '冲突');
  const tC4 = T('c4');
  const tC4Merged = T('c4', '免费下载原图');
  const tC5 = T('c5');
  const tC5Res = T('c5', '已解决');
  const tC5Sub = T('c5', '再提交');
  const tC5R3 = T('c5', '第 3 版');

  // ── 段落 1（c1）：svn update 反向取回第 2 版（承接上一场 A2 双栏布局） ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, s.start, tC2 - 0.05, 0.2, 0.25);

  const p1Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p1);

  const cab1Wrap = h('div', 'abs', p1);
  px(cab1Wrap, 104, 114, 560, 620);
  css(cab1Wrap, { transformOrigin: '0 0', transform: 'scale(1.03)' });
  txt(cab1Wrap, 't-3 c-ink', '中心仓库', 18, 0);
  txt(cab1Wrap, 't-4 c-bright mono', '第 2 版', 248, 8);
  makeArchive(cab1Wrap, 0, 66, { scale: 0.67, label: '免费下载', revLabel: '第 2 版 · zhang', sheets: 2 });

  const lin1Wrap = h('div', 'abs', p1);
  px(lin1Wrap, 1152, 132, 640, 560);
  css(lin1Wrap, { transformOrigin: '0 0', transform: 'scale(1.14)' });
  txt(lin1Wrap, 't-3 c-ink', '小林的工作副本', 6, 0);
  txt(lin1Wrap, 't-n c-bright', '准备取回仓库改动', 6, 62);
  makeLaptop(lin1Wrap, 0, 108, { scale: 0.75, label: '下载原图', base: '第 1 版', name: '小林的工作副本' });

  const updRail = svg('path', { d: 'M684 492 H1126', fill: 'none', stroke: C.bright, 'stroke-width': 12 }, p1Svg);
  const updHead = svg('path', { d: 'M1110 462 L1164 492 L1110 522 Z', fill: C.bright }, p1Svg);
  draw(updRail, tC1Upd - 0.1, 0.45);
  appear(updHead, tC1Upd + 0.28);
  makeFlowDots(p1Svg, updRail, tC1Upd + 0.2, tC2 - 0.1, { count: 3, speed: 0.9, color: C.white, r: 6 });

  const updCmd = txt(p1, 'mono c-bright', SVN.update, 740, 304, 360);
  css(updCmd, { fontSize: '46px', fontWeight: '800', textAlign: 'center' });
  const updSub = txt(p1, 't-4 c-mid', '取回小张的改动', 740, 544, 360);
  css(updSub, { textAlign: 'center' });
  wipe(updCmd, s.start + 0.25, { dir: 'l', d: 0.35 });
  show(updSub, s.start + 0.45, { y: 12, d: 0.3 });

  const pullSheet = makeFlyingSheet(p1, 696, 424, { label: '免费下载', sub: 'r2 取回', w: 220, h: 102, fontSize: 30, stroke: C.bright });
  fadeWindow(pullSheet.root, tC1Upd, tC1Upd + 1.05, 0.14, 0.18);
  F((t) => {
    const k = ease.io3(clamp((t - tC1Upd) / 0.85));
    pullSheet.root.style.transform = `translate(${(206 * k).toFixed(1)}px, ${(-26 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });

  // 术语定义注解：data-gloss="更新"（与左侧文件柜留出充裕纵横间距）
  const glossUpd = makeGloss(p1, {
    term: '更新',
    heading: '更新（svn update）',
    body: '拉回仓库新版本，尝试与本地改动合并。',
    x: 684, y: 754, w: 1120, blue: true,
  });
  fadeWindow(glossUpd, s.start + 0.25, tC2 - 0.08, 0.25, 0.22);
  sfx('whoosh', tC1Upd, { g: 0.55 });
  sfx('blip', tC1Upd + 0.35, { g: 0.7, p: 0.35 });

  // ── 段落 2（c2）：对照组——改不同行时 SVN 自动合并（真实 control 实验数据） ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1920, VH);
  fadeWindow(p2, tC2 - 0.12, tC3 - 0.08, 0.26, 0.25);

  const p2Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p2);
  txt(p2, 't-2 c-ink', '两处改动错开时', 104, 120);
  const gBadge = h('div', 'tag-box tag-bright mono', p2, `${SVN.control.status}  ·  自动合并`);
  px(gBadge, 1240, 128, 576, 62);
  slam(gBadge, tC2 + 0.85, { from: 1.15, d: 0.32 });
  sfx('chime', tC2Auto, { g: 0.65, p: 0.3 });

  // 左侧两张错开的行改动卡（t-4 保证左右留白均衡 F34）
  const cTop = h('div', 'doc-card', p2);
  px(cTop, 104, 240, 696, 196);
  const ctH = h('div', 'doc-card-head', cTop);
  h('span', 'doc-card-who c-mid', ctH, '小林改第 1 行');
  h('span', 'doc-card-meta', ctH, 'Line 1');
  const ctB = h('div', 'mono t-4 c-ink', cTop, '&lt;h1&gt;<span class="c-mark">我的</span>相册&lt;/h1&gt;');
  css(ctB, { textAlign: 'center', marginTop: '20px' });

  const cBot = h('div', 'doc-card', p2);
  px(cBot, 104, 486, 696, 196);
  const cbH = h('div', 'doc-card-head', cBot);
  h('span', 'doc-card-who c-bright', cbH, '小张改第 3 行');
  h('span', 'doc-card-meta', cbH, 'Line 3');
  const cbB = h('div', 'mono t-4 c-ink', cBot, '&lt;button&gt;<span class="c-bright">免费</span>下载&lt;/button&gt;');
  css(cbB, { textAlign: 'center', marginTop: '20px' });

  slide(cTop, tC2, { x: -60, d: 0.38 });
  slide(cBot, tC2 + 0.14, { x: -60, d: 0.38 });
  sfx('tick', tC2 + 0.08, { g: 0.65, p: -0.4 });
  sfx('tick', tC2 + 0.22, { g: 0.65, p: -0.4 });

  // 中间合并折线（从第 1 行和第 3 行各自水平入合并卡，互不碰撞）
  const mPath1 = svg('path', { d: 'M806 338 H996', fill: 'none', stroke: C.mid, 'stroke-width': 6 }, p2Svg);
  const mPath3 = svg('path', { d: 'M806 584 H996', fill: 'none', stroke: C.bright, 'stroke-width': 6 }, p2Svg);
  draw(mPath1, tC2 + 0.35, 0.38);
  draw(mPath3, tC2 + 0.42, 0.38);
  makeFlowDots(p2Svg, mPath1, tC2 + 0.65, tC3 - 0.1, { count: 2, speed: 0.85, color: C.mark, r: 7 });
  makeFlowDots(p2Svg, mPath3, tC2 + 0.72, tC3 - 0.1, { count: 2, speed: 0.85, color: C.bright, r: 7 });

  // 右侧合并结果文件（三行完整展示）
  const mFile = h('div', 'doc-card', p2);
  px(mFile, 1004, 240, 812, 442);
  const mfH = h('div', 'doc-card-head', mFile);
  h('span', 'doc-card-who mono c-ink', mfH, SVN.file);
  h('span', 'doc-card-meta c-bright', mfH, '合并后全文');

  const mergedRows = [
    { no: '01', html: '&lt;h1&gt;<span class="c-mark">我的</span>相册&lt;/h1&gt;', bg: C.pale, note: '保留小林' },
    { no: '02', html: '&lt;p&gt;照片&lt;/p&gt;', bg: C.paper, note: '未改动' },
    { no: '03', html: '&lt;button&gt;<span class="c-bright">免费</span>下载&lt;/button&gt;', bg: C.tint, note: '保留小张' },
  ];
  mergedRows.forEach((row, i) => {
    const rEl = h('div', '', mFile);
    css(rEl, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: row.bg, padding: '16px 22px', marginTop: i === 0 ? '8px' : '16px',
    });
    h('span', 'mono t-n c-mid', rEl, row.no);
    h('span', 'mono t-4 c-ink', rEl, row.html);
    h('span', 't-n c-ink', rEl, row.note);
    wipe(rEl, tC2 + 0.55 + i * 0.14, { dir: 'l', d: 0.3 });
  });

  const c2Foot = h('div', 'tag-box tag-tint', p2, '不同行改动可自动合并');
  px(c2Foot, 104, 746, 1712, 72);
  fadeWindow(c2Foot, tC2 + 0.85, tC3 - 0.1, 0.25, 0.22);

  // ── 段落 3（c3）：同一行触发冲突（真实 SVN.markers + 中文释义 + 冲突定义注解） ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tC3 - 0.12, tC4 - 0.08, 0.24, 0.25);

  txt(p3, 't-2 c-ink', '这次改了同一行', 104, 120);
  const cBadge = h('div', 'tag-box tag-mark mono', p3, `${SVN.conflict}  ·  ${SVN.count} 处文本冲突`);
  px(cBadge, 1236, 128, 580, 62);
  slam(cBadge, tC3 + 0.35, { from: 1.15, d: 0.32 });
  sfx('error', tC3Conf - 0.05, { g: 0.85 });

  // 左侧：真实冲突标记文件面板（全部 7 行来自 data.js 的 SVN.markers）
  const confCard = h('div', 'doc-card', p3);
  px(confCard, 104, 222, 1094, 656);
  const ccH = h('div', 'doc-card-head', confCard);
  h('span', 'doc-card-who mono c-ink', ccH, `${SVN.file}（工作副本）`);
  h('span', 'doc-card-meta c-mark', ccH, '冲突标记');

  const rowMeta = {
    0: { bg: C.paper, note: '', col: C.mid, bar: '' },
    1: { bg: C.pale, note: '小林的改动', col: C.ink, bold: true, bar: C.mark },
    2: { bg: C.paper, note: '', col: C.mid, bar: '' },
    3: { bg: C.paper, note: '第 1 版原文', col: C.ink, bold: true, bar: C.mid },
    4: { bg: C.paper, note: '', col: C.mid, bar: '' },
    5: { bg: C.tint, note: '小张的改动', col: C.ink, bold: true, bar: C.bright },
    6: { bg: C.paper, note: '', col: C.mid, bar: '' },
  };
  SVN.markers.forEach((lineStr, idx) => {
    const m = rowMeta[idx];
    const row = h('div', '', confCard);
    css(row, {
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: m.bg, padding: '12px 22px', marginTop: idx === 0 ? '4px' : '10px',
      borderLeft: m.bar ? `8px solid ${m.bar}` : `8px solid ${C.paper}`,
    });
    const codeSpan = h('span', 'mono', row, esc(lineStr));
    css(codeSpan, { fontSize: m.bold ? '36px' : '30px', fontWeight: m.bold ? '800' : '600', color: m.col });
    if (m.note) {
      const noteSpan = h('span', '', row, m.note);
      css(noteSpan, { fontSize: '28px', fontWeight: '800', color: m.col });
    }
    wipe(row, tC3 + 0.08 + idx * 0.1, { dir: 'l', d: 0.25 });
  });
  sfx('tick', tC3 + 0.2, { g: 0.6, p: -0.35 });
  sfx('tick', tC3 + 0.55, { g: 0.6, p: -0.35 });

  // 右上：真实命令状态回执（随本段前半就位，留足 4.5s 阅读时间）
  const confCmd = h('div', 'cmd-card cmd-err', p3);
  px(confCmd, 1236, 222, 580, 232);
  h('div', 'cmd-line', confCmd, `$ ${SVN.update}`);
  h('div', 'cmd-out cmd-hot', confCmd, `${SVN.conflict}`);
  h('div', 'cmd-out', confCmd, `Text conflicts: ${SVN.count}`);
  h('div', 'cmd-out cmd-hot', confCmd, '仓库仍停在第 2 版');
  wipe(confCmd, tC3 + 0.32, { dir: 'r', d: 0.35 });

  // 右下：术语定义注解 data-gloss="冲突"（紧随进场，凝练两行平衡排版）
  const glossConf = makeGloss(p3, {
    term: '冲突',
    heading: '文本冲突（Conflict）',
    body: '两处修改落在同一行，需由人手工取舍。',
    x: 1236, y: 500, w: 580,
  });
  fadeWindow(glossConf, tC3 + 0.45, tC4 - 0.08, 0.25, 0.22);

  // ── 段落 4（c4）：方向 A 英雄合并构图（完整还原审片页 A3） ──
  const p4 = h('div', 'abs', world);
  px(p4, 0, 0, 1920, VH);
  fadeWindow(p4, tC4 - 0.12, tC5 - 0.1, 0.26, 0.24);

  const p4Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p4);

  const pageZ = makePageCard(p4, 104, 154, 656, 246, {
    who: '小张', meta: '仓库 · 第 2 版', leftTxt: '免费', rightTxt: '下载', leftHot: true,
  });
  const pageL = makePageCard(p4, 104, 546, 656, 246, {
    who: '小林', meta: '工作副本', leftTxt: '下载', rightTxt: '原图', rightHot: true,
  });
  slide(pageZ.root, tC4 - 0.05, { x: -70, d: 0.38 });
  slide(pageL.root, tC4 + 0.04, { x: -70, d: 0.38 });

  // 汇聚括号与朱红汇合节点
  const brTop = svg('path', { d: 'M776 277 H928 V474 H1080', fill: 'none', stroke: C.mid, 'stroke-width': 8 }, p4Svg);
  const brBot = svg('path', { d: 'M776 669 H928 V474', fill: 'none', stroke: C.mid, 'stroke-width': 8 }, p4Svg);
  const brArr = svg('path', { d: 'M1058 446 L1106 474 L1058 502 Z', fill: C.mid }, p4Svg);
  const brNode = svg('rect', { x: 914, y: 460, width: 28, height: 28, fill: C.mark }, p4Svg);
  draw(brTop, tC4 + 0.15, 0.45);
  draw(brBot, tC4 + 0.2, 0.45);
  appear(brArr, tC4 + 0.52);
  slam(brNode, tC4 + 0.45, { from: 1.5, d: 0.3 });

  // 右侧商定后的深蓝英雄大按钮
  const decHead = txt(p4, 't-2 c-mid', '两人商定', 1124, 270);
  const heroBtn = h('div', 'abs bg-ink', p4);
  px(heroBtn, 1120, 366, 696, 212);
  css(heroBtn, { display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '90px', fontWeight: '900', letterSpacing: '0.02em' });
  h('span', 'c-pale', heroBtn, '免费');
  h('span', 'c-white', heroBtn, '下载');
  h('span', 'c-pale', heroBtn, '原图');

  const decFile = txt(p4, 'mono t-4 c-mid', SVN.file, 1126, 616);
  const decWait = txt(p4, 't-4 c-mark', '待解决与提交', 1484, 616, 332);
  decWait.style.textAlign = 'right';

  wipe(decHead, tC4 + 0.2, { dir: 'l', d: 0.32 });
  slam(heroBtn, tC4Merged - 0.12, { from: 1.12, d: 0.4 });
  show(decFile, tC4 + 0.35, { y: 12, d: 0.28 });
  show(decWait, tC4 + 0.4, { y: 12, d: 0.28 });
  sfx('thud', tC4Merged - 0.08, { g: 0.8, p: 0.3 });
  sfx('chime', tC4Merged + 0.02, { g: 0.72, p: 0.3 });

  // ── 段落 5（c5）：明确分开三拍——标记解决（仍是第 2 版）→ 重新提交 → 仓库进入第 3 版 ──
  const p5 = h('div', 'abs', world);
  px(p5, 0, 0, 1920, VH);
  fadeWindow(p5, tC5 - 0.12, s.end + 0.6, 0.24, 0.01);

  const p5Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p5);

  txt(p5, 't-2 c-ink', '解决冲突再提交', 104, 120);

  // 第 1 步卡：svn resolve（加宽至 884px，右侧留白宽裕 F34）
  const step1 = h('div', 'cmd-card', p5);
  px(step1, 104, 244, 884, 206);
  const s1Cmd = h('div', 'cmd-line', step1, '$ svn resolve --accept working index.html');
  s1Cmd.style.fontSize = '29px';
  h('div', 'cmd-out', step1, `状态：C → ${SVN.resolved}（冲突标记已清除）`);
  h('div', 'cmd-out cmd-hot', step1, '注意：此时仓库仍停在第 2 版');
  wipe(step1, tC5 - 0.04, { dir: 'l', d: 0.36 });
  sfx('blip', tC5Res, { g: 0.75, p: -0.35 });

  // 第 2 步卡：svn commit（紧随入场，到点更新输出）
  const step2 = h('div', 'cmd-card', p5);
  px(step2, 104, 496, 884, 206);
  const s2Cmd = h('div', 'cmd-line', step2, '$ svn commit -m "Include original"');
  s2Cmd.style.fontSize = '29px';
  const s2Out = h('div', 'cmd-out cmd-hot', step2, '等待重新提交');
  const s2Done = h('div', 'cmd-out', step2, 'Committed revision 3.  (author: lin)');
  fadeWindow(step2, tC5 + 0.35, s.end + 0.6, 0.24, 0.01);
  fadeWindow(s2Done, tC5R3 - 0.08, s.end + 0.6, 0.22, 0.01);

  // 飞向右侧仓库的轨道与第 3 版纸页
  const subRail = svg('path', { d: 'M996 566 H1198', fill: 'none', stroke: C.bright, 'stroke-width': 8 }, p5Svg);
  draw(subRail, tC5Sub - 0.08, 0.42);
  makeFlowDots(p5Svg, subRail, tC5Sub + 0.15, s.end, { count: 2, speed: 0.9, color: C.bright, r: 8 });

  const sheet3 = makeFlyingSheet(p5, 940, 492, { label: '免费下载原图', sub: 'r3 提交', w: 252, h: 106, fontSize: 28, stroke: C.bright });
  fadeWindow(sheet3.root, tC5Sub, tC5R3 + 0.06, 0.14, 0.16);
  F((t) => {
    const k = ease.io3(clamp((t - tC5Sub) / Math.max(0.4, tC5R3 - tC5Sub)));
    sheet3.root.style.transform = `translate(${(300 * k).toFixed(1)}px, ${(-84 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });
  sfx('whoosh', tC5Sub, { g: 0.55, p: 0.15 });
  sfx('thud', tC5R3, { g: 0.88, p: 0.35 });
  sfx('chime', tC5R3 + 0.08, { g: 0.72, p: 0.35 });

  // 右侧中心仓库文件柜：在 resolve 时明确留在第 2 版，直到 tC5R3 落入第 3 版
  const cab5Wrap = h('div', 'abs', p5);
  px(cab5Wrap, 1214, 134, 620, 680);
  txt(cab5Wrap, 't-3 c-ink', '中心仓库', 16, 0);
  const cab5Rev = txt(cab5Wrap, 't-4 c-bright mono', '第 2 版', 246, 8);
  const cab5 = makeArchive(cab5Wrap, 0, 68, { scale: 0.78, label: '免费下载', revLabel: '第 2 版 · zhang', sheets: 2 });

  const r3Banner = h('div', 'tag-box tag-bright', p5, '仓库升至第 3 版');
  px(r3Banner, 104, 756, 884, 72);
  fadeWindow(r3Banner, tC5R3 - 0.06, s.end + 0.6, 0.24, 0.01);

  let lastR3 = null;
  F((t) => {
    const isR3 = t >= tC5R3;
    if (isR3 !== lastR3) {
      if (isR3) {
        cab5.setState('免费下载原图', '第 3 版 · lin', 3);
        cab5.setTabPos(2);
        cab5Rev.textContent = '第 3 版';
        cab5Rev.className = 'abs t-4 c-mark mono';
        s2Out.textContent = '提交成功：仓库 +1';
      } else {
        cab5.setState('免费下载', '第 2 版 · zhang', 2);
        cab5.setTabPos(1);
        cab5Rev.textContent = '第 2 版';
        cab5Rev.className = 'abs t-4 c-bright mono';
        s2Out.textContent = '等待重新提交';
      }
      lastR3 = isR3;
    }
    const drop3 = isR3 ? -36 * (1 - ease.out3(clamp((t - tC5R3) / 0.45))) : 0;
    cab5.setSheetOffset(drop3);
  });

  // 停留时极慢单向横移（与上一场方向相反）
  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.0 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
