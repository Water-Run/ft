// 场景 5：outro（92.50–100.00s，7.5 秒无旁白片尾）
// 深档案蓝底（方向 A 主墨色），左侧主题词 + 一句话总结 + 迷你版本回顾文件柜，右侧动态读取 project.json 的完整署名与开源信息。
scene('outro', ({ root, s, c0 }) => {
  root.classList.add('scene-dark');
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);

  // 深蓝档案底板与微弱工程刻度线
  blk(world, 'bg-ink', -120, -120, 2160, 1260);
  const bgSvg = svg('svg', {
    width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`,
    style: 'position:absolute;left:0;top:0;pointer-events:none;opacity:0.2;',
  }, world);
  for (let x = 120; x < 1920; x += 160) {
    svg('line', { x1: x, y1: 110, x2: x, y2: VH - 36, stroke: C.mid, 'stroke-width': 1.5 }, bgSvg);
  }
  for (let y = 160; y < VH - 30; y += 160) {
    svg('line', { x1: 64, y1: y, x2: 1856, y2: y, stroke: C.mid, 'stroke-width': 1.5 }, bgSvg);
  }

  const t0 = s.start + 0.28;

  // ── 左侧：主题词、一句话总结、迷你文件柜版本回顾 ──
  const big = txt(world, 'inter c-paper', 'SVN', 96, 114);
  css(big, { fontSize: '236px', fontWeight: '900', lineHeight: '0.96', letterSpacing: '-0.04em' });
  const accentBar = blk(world, 'bg-mark', 104, 366, 260, 10);
  const summary = txt(world, 'c-pale', '共用一个中心仓库<br>按提交顺序记录每一版', 104, 404, 680);
  css(summary, { fontSize: '42px', fontWeight: '800', lineHeight: '1.32', whiteSpace: 'normal' });

  slam(big, t0, { from: 1.16, d: 0.38 });
  sfx('thud', t0, { g: 0.72, p: -0.35 });
  fromTo(accentBar, t0 + 0.14, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.35, ease: 'power3.out' });
  wipe(summary, t0 + 0.22, { dir: 'l', d: 0.42 });

  // 左侧下方：迷你中心仓库文件柜，在 7.5 秒片尾里柔和回顾 r1 → r2 → r3（既呼应主题又自然保持画面鲜活无静止）
  const miniCab = makeArchive(world, 104, 534, { scale: 0.48, label: '下载', revLabel: '', sheets: 1 });
  fadeWindow(miniCab.root, t0 + 0.3, s.end + 0.5, 0.35, 0.01);

  const miniStage = txt(world, 'mono t-b c-tint', 'r1 · 下载', 476, 686, 360);
  fadeWindow(miniStage, t0 + 0.35, s.end + 0.5, 0.3, 0.01);

  const revCycles = [
    { t: s.start, label: '下载', sub: '', tab: 0, sheets: 1, tag: 'r1 · 下载' },
    { t: s.start + 2.7, label: '免费下载', sub: '', tab: 1, sheets: 2, tag: 'r2 · 免费下载' },
    { t: s.start + 5.2, label: '免费下载原图', sub: '', tab: 2, sheets: 3, tag: 'r3 · 免费下载原图' },
  ];
  let lastCyc = -1;
  F((t) => {
    let idx = 0;
    if (t >= revCycles[2].t) idx = 2;
    else if (t >= revCycles[1].t) idx = 1;
    const rc = revCycles[idx];
    if (idx !== lastCyc) {
      miniCab.setState(rc.label, rc.sub, rc.sheets);
      miniCab.setTabPos(rc.tab);
      miniStage.textContent = rc.tag;
      lastCyc = idx;
    }
    const localDt = t - rc.t;
    const drop = -32 * (1 - ease.out3(clamp(localDt / 0.42)));
    miniCab.setSheetOffset(drop);
  });

  // ── 右侧：完整制作与开源署名（唯一来源：window.PROJECT.credits 与 license） ──
  const P = window.PROJECT || {};
  const CR = P.credits || {};
  const roleLabel = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);

  const rows = [
    ['策划', CR.planner || ''],
    ...[...(CR.models || []), ...(CR.services || [])].map((m) => [
      (m.roles || []).map(roleLabel).join(' · '),
      m.name || '',
    ]),
    [
      '开源视频 · ' + (P.license || 'GPL-3.0-or-later'),
      String(CR.repository || '').replace(/^https:\/\//, '').replace(/\/$/, ''),
    ],
  ];

  const topY = rows.length >= 6 ? 124 : 148;
  const stepY = rows.length >= 6 ? 126 : 144;

  rows.forEach(([role, name], i) => {
    const y = topY + i * stepY;
    const isLast = i === rows.length - 1;
    const rule = blk(world, isLast ? 'bg-mark' : 'bg-mid', 880, y, 956, isLast ? 6 : 3);
    const kEl = txt(world, 't-n c-tint', role, 880, y + 14, 956);
    kEl.style.fontSize = '26px';
    const vEl = txt(world, CL(isLast ? 'mono c-pale' : 'c-paper'), name, 880, y + 54, 956);
    css(vEl, { fontSize: name.length > 32 ? '34px' : '40px', fontWeight: isLast ? '800' : '800', lineHeight: '1.18' });

    const tt = t0 + 0.16 + i * 0.22;
    fromTo(rule, tt, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.38, ease: 'power3.out' });
    wipe(kEl, tt + 0.06, { dir: 'l', d: 0.34 });
    wipe(vEl, tt + 0.14, { dir: 'l', d: 0.38 });
    sfx(isLast ? 'chime' : 'tick', tt, { g: isLast ? 0.52 : 0.42, p: 0.4 });
  });

  // 停留时极慢单向横移（与上一场方向相反，<= 2px/s）
  const hold = s.end - s.start - 0.2;
  const dx = Math.min(18, 1.8 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
