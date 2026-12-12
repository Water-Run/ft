// 场景 4：history（75.00–92.50s）
// 小张更新拿到六个字 → 摊开 r1/r2/r3 历史版本并定位第 2 版作者 → 断网可改代码但无法提交（E170013） → 共用中心仓库与「中心化」定义收束。
scene('history', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tD1 = T('d1');
  const tD1Upd = T('d1', '更新');
  const tD1See = T('d1', '也看到');
  const tD1Six = T('d1', '六个字');
  const tD2 = T('d2');
  const tD2R2 = T('d2', '第 2 版');
  const tD3 = T('d3');
  const tD3Edit = T('d3', '能改');
  const tD3No = T('d3', '没法提交');
  const tD4 = T('d4');
  const tD4Cen = T('d4', '中心化');

  // ── 段落 1（d1）：小张更新同步第 3 版（承接上一场右侧中心仓库位置） ──
  const p1 = h('div', 'abs', world);
  px(p1, 0, 0, 1920, VH);
  fadeWindow(p1, s.start, tD2 - 0.08, 0.2, 0.24);

  const p1Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p1);

  const zWrap = h('div', 'abs', p1);
  px(zWrap, 104, 178, 600, 560);
  txt(zWrap, 't-3 c-ink', '小张的工作副本', 8, 0);
  const zState = txt(zWrap, 't-n c-mid', '更新前：停在第 2 版', 8, 64);
  const lapZ = makeLaptop(zWrap, 0, 114, { scale: 0.92, label: '免费下载', base: '第 2 版', name: '小张的工作副本' });

  const cab1Wrap = h('div', 'abs', p1);
  px(cab1Wrap, 1214, 134, 620, 680);
  txt(cab1Wrap, 't-3 c-ink', '中心仓库', 16, 0);
  txt(cab1Wrap, 't-4 c-mark mono', '第 3 版', 246, 8);
  makeArchive(cab1Wrap, 0, 68, { scale: 0.78, label: '免费下载原图', revLabel: '第 3 版 · lin', sheets: 3 });

  // 仓库向左推回给小张的更新轨道
  const syncRail = svg('path', { d: 'M1196 476 H720', fill: 'none', stroke: C.bright, 'stroke-width': 12 }, p1Svg);
  const syncHead = svg('path', { d: 'M736 446 L682 476 L736 506 Z', fill: C.bright }, p1Svg);
  draw(syncRail, tD1Upd - 0.05, 0.42);
  appear(syncHead, tD1Upd + 0.3);
  makeFlowDots(p1Svg, syncRail, tD1Upd + 0.15, tD2 - 0.12, { count: 3, speed: 0.95, color: C.white, r: 6 });

  const syncCmd = txt(p1, 'mono t-3 c-bright', SVN.update, 748, 304, 420);
  syncCmd.style.textAlign = 'center';
  const syncOut = txt(p1, 'mono t-4 c-mid', SVN.updated, 748, 534, 420);
  syncOut.style.textAlign = 'center';
  wipe(syncCmd, s.start + 0.2, { dir: 'r', d: 0.32 });
  show(syncOut, tD1See - 0.1, { y: 12, d: 0.26 });

  const pull3 = makeFlyingSheet(p1, 954, 418, { label: '免费下载原图', sub: 'r3 同步', w: 250, h: 102, fontSize: 28, stroke: C.bright });
  fadeWindow(pull3.root, tD1Upd, tD1See + 0.25, 0.14, 0.18);
  F((t) => {
    const k = ease.io3(clamp((t - tD1Upd) / Math.max(0.45, tD1See - tD1Upd + 0.15)));
    pull3.root.style.transform = `translate(${(-254 * k).toFixed(1)}px, ${(-26 * Math.sin(k * Math.PI)).toFixed(1)}px)`;
  });
  sfx('whoosh', tD1Upd, { g: 0.5, p: 0.25 });
  sfx('chime', tD1Six, { g: 0.65, p: -0.35 });

  let lastZSync = null;
  F((t) => {
    const synced = t >= tD1See;
    if (synced !== lastZSync) {
      lapZ.setContent(synced ? '免费下载原图' : '免费下载', {
        base: synced ? '第 3 版' : '第 2 版',
        highlight: synced ? '原图' : null,
        btnFill: synced ? C.ink : C.bright,
        badgeFill: synced ? C.bright : C.tint,
        badgeColor: synced ? C.white : C.ink,
      });
      zState.textContent = synced ? '已同步第 3 版' : '更新前：第 2 版';
      zState.className = synced ? 'abs t-n c-bright' : 'abs t-n c-mid';
      lastZSync = synced;
    }
  });

  // ── 段落 2（d2）：摊开三版历史，查第 2 版定位「谁加的免费」 ──
  const p2 = h('div', 'abs', world);
  px(p2, 0, 0, 1920, VH);
  fadeWindow(p2, tD2 - 0.12, tD3 - 0.08, 0.25, 0.24);

  const p2Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p2);
  txt(p2, 't-2 c-ink', '按版本号回查历史', 104, 120);
  const catCmd = h('div', 'tag-box tag-ink mono', p2, '$ svn cat -r 2 index.html');
  px(catCmd, 1244, 128, 572, 62);
  wipe(catCmd, tD2 + 0.15, { dir: 'l', d: 0.35 });

  // 底部版本时间轴连线
  svg('line', { x1: 366, y1: 786, x2: 1554, y2: 786, stroke: C.mid, 'stroke-width': 6 }, p2Svg);
  const authorMap = { team: '初始导入 (team)', zhang: '小张 (zhang)', lin: '小林 (lin)' };
  const cardXs = [104, 698, 1292];

  const histCards = SVN.revs.map((rev, i) => {
    const isR2 = rev.n === 2;
    const card = h('div', 'doc-card', p2);
    px(card, cardXs[i], 254, 524, 416);
    css(card, { borderColor: isR2 ? C.mark : C.ink, borderWidth: isR2 ? '6px' : '4px' });

    const hd = h('div', 'doc-card-head', card);
    h('span', CL('doc-card-who', isR2 ? 'c-mark' : 'c-ink'), hd, `第 ${rev.n} 版`);
    h('span', 'doc-card-meta', hd, `r${rev.n}`);

    const btn = h('div', '', card);
    css(btn, {
      height: '126px', background: isR2 ? C.ink : C.bright, color: C.white,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: rev.label.length >= 6 ? '50px' : '58px', fontWeight: '900', margin: '26px 0 28px',
    });
    btn.innerHTML = isR2 ? '<span class="c-pale">免费</span>下载' : rev.label;

    const meta = h('div', 't-b c-mid', card, `提交者：${authorMap[rev.author] || rev.author}`);
    css(meta, { textAlign: 'center' });

    // 时间轴圆点
    const cx = cardXs[i] + 262;
    svg('circle', { cx, cy: 786, r: isR2 ? 16 : 11, fill: isR2 ? C.mark : C.bright }, p2Svg);
    slide(card, tD2 + i * 0.14, { y: 40, d: 0.36 });
    sfx('tick', tD2 + i * 0.14, { g: 0.65, p: (i - 1) * 0.4 });
    return card;
  });

  const r2Pin = h('div', 'tag-box tag-mark', p2, '第 2 版：小张加入“免费”');
  px(r2Pin, 668, 824, 584, 62);
  fadeWindow(r2Pin, tD2 + 0.72, tD3 - 0.08, 0.24, 0.2);
  sfx('blip', tD2R2, { g: 0.8 });

  // 说到「第 2 版」时，中间卡片平稳上浮 34px，左右两卡柔和退淡聚焦
  F((t) => {
    const k = ease.out3(clamp((t - (tD2R2 - 0.08)) / 0.34));
    histCards[1].style.transform = `translate(0px, ${(-34 * k).toFixed(1)}px)`;
    histCards[0].style.opacity = lerp(1, 0.6, k).toFixed(3);
    histCards[2].style.opacity = lerp(1, 0.6, k).toFixed(3);
  });

  // ── 段落 3（d3）：连不上仓库时——本机能改、能 diff，但无法提交（E170013） ──
  const p3 = h('div', 'abs', world);
  px(p3, 0, 0, 1920, VH);
  fadeWindow(p3, tD3 - 0.12, tD4 - 0.08, 0.25, 0.24);

  const p3Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p3);

  const offLeft = h('div', 'abs', p3);
  px(offLeft, 104, 152, 620, 560);
  txt(offLeft, 't-3 c-ink', '本机工作副本', 6, 0);
  txt(offLeft, 't-n c-bright', '离线仍可编辑并查看本地差异', 6, 60);
  makeLaptop(offLeft, 0, 106, { scale: 0.92, label: '下载', base: '本机已改', btnFill: C.ink, badgeFill: C.bright, badgeColor: C.white });

  // 本机 diff 证据卡（左下角，使用 esc 转义确保 <button> 以纯代码回显显示）
  const diffCard = h('div', 'cmd-card', p3);
  px(diffCard, 104, 712, 740, 178);
  h('div', 'cmd-line', diffCard, '$ svn diff   （本机可用）');
  h('div', 'cmd-out', diffCard, esc(SVN.offline.del_line));
  h('div', 'cmd-out cmd-hot', diffCard, esc(SVN.offline.add_line));
  wipe(diffCard, tD3 + 0.25, { dir: 'l', d: 0.35 });
  sfx('pop', tD3Edit, { g: 0.72, p: -0.4 });

  // 中间断开的连接轨道（明确用断裂缺口 + 朱红断口线表现连不上）
  svg('line', { x1: 724, y1: 448, x2: 912, y2: 448, stroke: C.mark, 'stroke-width': 9, 'stroke-dasharray': '14 10' }, p3Svg);
  svg('line', { x1: 1038, y1: 448, x2: 1210, y2: 448, stroke: C.mid, 'stroke-width': 6, 'stroke-dasharray': '14 10', opacity: 0.5 }, p3Svg);
  const snapA = svg('path', { d: 'M926 410 L954 486', fill: 'none', stroke: C.mark, 'stroke-width': 10 }, p3Svg);
  const snapB = svg('path', { d: 'M996 410 L1024 486', fill: 'none', stroke: C.mark, 'stroke-width': 10 }, p3Svg);
  draw(snapA, tD3 + 0.15, 0.25);
  draw(snapB, tD3 + 0.22, 0.25);

  const offMidTxt = txt(p3, 't-3 c-mark', '无法连接', 816, 330, 320);
  offMidTxt.style.textAlign = 'center';
  const offNoSub = txt(p3, 't-4 c-mark', '提交失败', 816, 514, 320);
  offNoSub.style.textAlign = 'center';
  slam(offNoSub, tD3 + 0.7, { from: 1.15, d: 0.3 });
  sfx('error', tD3No, { g: 0.85, p: 0.2 });

  // 右侧不可达的中心仓库（柔和退淡）
  const offCab = h('div', 'abs', p3);
  px(offCab, 1236, 148, 580, 560);
  css(offCab, { opacity: '0.45' });
  txt(offCab, 't-3 c-mid', '中心仓库（不可达）', 10, 0);
  makeArchive(offCab, 0, 68, { scale: 0.72, label: '免费下载原图', revLabel: '第 3 版 · 停滞', sheets: 3 });

  // 右下真实错误回执（提前就位，保证完整可读时间 >= 3.2s）
  const errCard = h('div', 'cmd-card cmd-err', p3);
  px(errCard, 904, 712, 912, 178);
  h('div', 'cmd-line', errCard, '$ svn commit   （无法提交）');
  h('div', 'cmd-out cmd-hot', errCard, SVN.offline.err);
  h('div', 'cmd-out', errCard, '仓库仍停在第 3 版');
  wipe(errCard, tD3 + 0.55, { dir: 'r', d: 0.35 });

  // ── 段落 4（d4）：中心化收束（共用唯一中心仓库 + 中心化定义注解） ──
  const p4 = h('div', 'abs', world);
  px(p4, 0, 0, 1920, VH);
  fadeWindow(p4, tD4 - 0.12, s.end + 0.6, 0.26, 0.01);

  const p4Svg = svg('svg', { width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`, style: 'position:absolute;left:0;top:0;pointer-events:none;' }, p4);

  // 中央中心仓库文件柜（主角回到正中！）
  const hubCab = makeArchive(p4, 720, 146, { scale: 0.68, label: '免费下载原图', revLabel: '第 1 → 2 → 3 版', sheets: 3 });
  hubCab.setTabPos(2);
  txt(p4, 't-3 c-ink', '唯一中心仓库', 784, 98, 352).style.textAlign = 'center';

  // 左右两侧同步节点
  const nodeL = h('div', 'doc-card', p4);
  px(nodeL, 104, 290, 420, 232);
  const nlH = h('div', 'doc-card-head', nodeL);
  h('span', 'doc-card-who c-bright', nlH, '小张');
  h('span', 'doc-card-meta', nlH, '已同步 r3');
  const nlB = h('div', 't-3 c-ink', nodeL, '免费下载原图');
  css(nlB, { textAlign: 'center', marginTop: '22px' });

  const nodeR = h('div', 'doc-card', p4);
  px(nodeR, 1396, 290, 420, 232);
  const nrH = h('div', 'doc-card-head', nodeR);
  h('span', 'doc-card-who c-mid', nrH, '小林');
  h('span', 'doc-card-meta', nrH, '已同步 r3');
  const nrB = h('div', 't-3 c-ink', nodeR, '免费下载原图');
  css(nrB, { textAlign: 'center', marginTop: '22px' });

  slide(nodeL, tD4 + 0.05, { x: -70, d: 0.4 });
  slide(nodeR, tD4 + 0.12, { x: 70, d: 0.4 });

  // 双向汇总实线与平滑流点
  const hubL = svg('path', { d: 'M528 406 H720', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, p4Svg);
  const hubR = svg('path', { d: 'M1392 406 H1200', fill: 'none', stroke: C.bright, 'stroke-width': 7 }, p4Svg);
  draw(hubL, tD4 + 0.12, 0.42);
  draw(hubR, tD4 + 0.16, 0.42);
  makeFlowDots(p4Svg, hubL, tD4 + 0.45, s.end, { count: 2, speed: 0.72, color: C.mark, r: 8 });
  makeFlowDots(p4Svg, hubR, tD4 + 0.55, s.end, { count: 2, speed: 0.72, color: C.bright, r: 8 });

  // 术语定义注解：data-gloss="中心化"（随本段前部就位，单行凝练，留足 5.9s 保持）
  const glossCen = makeGloss(p4, {
    term: '中心化',
    heading: '中心化版本控制（Centralized VCS）',
    body: '全队共用唯一仓库，版本号全库统一递增。',
    x: 430, y: 732, w: 1060,
  });
  fadeWindow(glossCen, tD4 + 0.25, s.end + 0.6, 0.28, 0.01);
  sfx('thud', tD4Cen - 0.05, { g: 0.75 });
  sfx('chime', tD4Cen + 0.06, { g: 0.75 });

  // 收束停留期间让仓库主纸页做柔和低频呼吸位移，既保持生动又不闪烁
  F((t) => {
    if (t >= tD4) {
      const lift = -12 * (0.5 + 0.5 * Math.sin((t - tD4) * 2.2));
      hubCab.setSheetOffset(lift);
    }
  });

  // 停留时极慢单向横移（与上一场方向相反）
  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.2 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
