// 02 样式和交互（第二幕）：1:1 复刻 DSHU 2026.12.25.0 余额统计页（balance.webp）：
// 设置 → 模型 → 额度 / 余额与统计开关 → 浅灰图表卡（缩短不变段虚线 + 竖向虚线指示线 + 浮动读数 + 双端蓝色可拖动时间条 + 三栏指标）
// → 侧栏显示余额 & 侧栏曲线范围下拉（半天 / 1 天 / 中 · 7 天 / 15 天 / 30 天）+ 1214 极速雷霆大思考陡降观测。
scene('balance', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'def');

  const st = makeSettings(world, '模型');
  const ct = st.content;
  ct.innerHTML =
    `<div style="font:700 28px Sans SC;color:var(--ink);margin-bottom:14px">额度</div>` +
    `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;padding-right:6px">` +
      `<span style="font:600 24px Sans SC;color:var(--ink)">余额与统计</span>` +
      `<span class="toggle on"><i></i></span>` +
    `</div>`;

  // 主余额卡片（1:1 对齐 balance.webp：浅灰 #f4f6fa 卡片、API 实时 ⌄ + 刷新、当前总额 + 曲线 + 双端蓝色滑块 + 三栏指标 + 说明行）
  const card = h('div', '', ct);
  css(card, { background: '#f4f6fa', border: '1px solid #e2e6ef', borderRadius: '20px', padding: '18px 28px 16px' });
  card.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<span style="display:inline-flex;align-items:center;gap:10px;background:#fff;border:1px solid #d7dce6;border-radius:12px;padding:6px 16px;font:600 22px Sans SC;color:var(--ink)">API 实时 ⌄</span>` +
      `<span style="display:inline-flex;align-items:center;gap:8px;color:#525863;font:600 22px Sans SC">${icon('refresh')} 刷新</span>` +
    `</div>` +
    `<div style="display:flex;gap:34px;margin-top:12px;align-items:flex-start">` +
      `<div style="width:288px;flex:none;padding-top:6px">` +
        `<div style="font:500 22px Sans SC;color:#525863">当前总额</div>` +
        `<div class="bal-now" style="font:800 54px/1.12 Inter;color:var(--ink);margin-top:4px;font-variant-numeric:tabular-nums">¥40.31</div>` +
        `<div class="tag1214" style="margin-top:20px;padding:14px 16px;border-radius:14px;background:#141923;color:#f4f6fa;box-shadow:0 12px 28px rgba(10,16,30,.22)">` +
          `<div style="font:700 23px Inter;color:#93c5fd">1214 极速雷霆大思考</div>` +
          `<div style="font:500 23px/1.45 Sans SC;color:#cbd5e1;margin-top:4px">区间消耗 <b style="color:#fca5a5">-¥12.84</b> · 陡降清晰可见</div>` +
        `</div>` +
      `</div>` +
      `<div style="flex:1;min-width:0;position:relative">` +
        `<div style="position:relative;height:236px">` +
          `<svg class="bal-svg" width="960" height="236" viewBox="0 0 960 258" style="display:block;width:100%;height:236px">` +
            `<line x1="88" y1="30" x2="940" y2="30" stroke="#e2e6ef" stroke-width="1.5"/>` +
            `<line x1="88" y1="122" x2="940" y2="122" stroke="#e2e6ef" stroke-width="1.5"/>` +
            `<line x1="88" y1="214" x2="940" y2="214" stroke="#e2e6ef" stroke-width="1.5"/>` +
            `<text x="76" y="37" text-anchor="end" font-family="Inter" font-size="22" fill="#64748b">¥40.31</text>` +
            `<text x="76" y="221" text-anchor="end" font-family="Inter" font-size="22" fill="#64748b">¥27.47</text>` +
            `<rect class="sel-band" x="88" y="18" width="852" height="206" fill="rgba(37,99,235,.08)" rx="8"/>` +
            // 缩短的余额不变时段：横向虚线
            `<line x1="92" y1="34" x2="320" y2="34" stroke="#2563EB" stroke-width="4" stroke-dasharray="9 7"/>` +
            // 1214 极速雷霆大思考台阶式扣费曲线
            `<polyline class="bal-line" fill="none" stroke="#2563EB" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" points="320,34 378,38 416,48 456,72 496,92 536,128 586,148 636,170 686,188 742,196 820,204 934,212"/>` +
            `<line class="ind-v" x1="536" y1="16" x2="536" y2="222" stroke="#64748b" stroke-width="2.5" stroke-dasharray="6 5"/>` +
            `<circle class="ind-dot" cx="536" cy="128" r="8.5" fill="#2563EB" stroke="#fff" stroke-width="3.5"/>` +
            `<text x="92" y="248" font-family="Inter" font-size="22" fill="#64748b">12/14 09:00</text>` +
            `<text x="936" y="248" text-anchor="end" font-family="Inter" font-size="22" fill="#64748b">12/25 16:40</text>` +
          `</svg>` +
          // 浮动采样读数气泡（1:1 照 balance.webp）
          `<div class="bal-tip" style="position:absolute;left:552px;top:64px;background:#ffffff;border:1px solid #d7dce6;border-radius:12px;padding:10px 18px;box-shadow:0 12px 28px rgba(18,26,44,.15)">` +
            `<div class="bt-time" style="font:500 22px Inter;color:#525863">2026/12/14 14:29:33</div>` +
            `<div class="bt-val" style="font:800 27px Inter;color:var(--ink);margin-top:2px">¥33.90</div>` +
          `</div>` +
        `</div>` +
        `<div style="font:500 22px Sans SC;color:#525863;margin:6px 0 10px">悬停或轻触查看采样，聚焦后可用方向键逐点查看</div>` +
        // 双端蓝色可拖动时间条（1:1 照 balance.webp）
        `<div style="position:relative;height:40px;display:flex;align-items:center">` +
          `<div style="position:absolute;left:0;right:0;height:13px;border-radius:7px;background:#dfe4ef"></div>` +
          `<div class="sl-fill" style="position:absolute;left:0%;width:100%;height:13px;border-radius:7px;background:#9db8f8"></div>` +
          `<div class="sl-l" style="position:absolute;left:0%;width:20px;height:38px;border-radius:10px;background:#2563EB;box-shadow:0 4px 12px rgba(37,99,235,.38);margin-left:-10px"></div>` +
          `<div class="sl-r" style="position:absolute;left:100%;width:20px;height:38px;border-radius:10px;background:#2563EB;box-shadow:0 4px 12px rgba(37,99,235,.38);margin-left:-10px"></div>` +
        `</div>` +
      `</div>` +
    `</div>` +
    `<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px;margin-top:14px;padding-top:14px;border-top:1px solid #e2e6ef">` +
      `<div><div style="font:500 22px Sans SC;color:#525863">观测区间变化</div><div class="m-chg" style="font:700 27px Inter;color:var(--ink);margin-top:3px">-¥12.84</div></div>` +
      `<div><div style="font:500 22px Sans SC;color:#525863">已保存采样</div><div class="m-cnt" style="font:700 27px Inter;color:var(--ink);margin-top:3px">2,418</div></div>` +
      `<div><div style="font:500 22px Sans SC;color:#525863">最近采样时间</div><div style="font:600 26px Inter;color:var(--ink);margin-top:3px">2026/12/25 16:40:02</div></div>` +
    `</div>` +
    `<div style="font:500 22px Sans SC;color:#525863;margin-top:10px">余额变化包含充值、赠金和到期扣减，不等同于实际消费或账单。</div>`;

  // 底部两行设置（1:1 照 balance.webp：侧栏显示余额 + 侧栏曲线范围下拉）
  const footWrap = h('div', '', ct);
  css(footWrap, { marginTop: '10px', display: 'flex', flexDirection: 'column', position: 'relative' });
  footWrap.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between;padding:11px 6px;border-bottom:1px solid var(--line)">` +
      `<span style="font:500 24px Sans SC;color:var(--ink)">侧栏显示余额</span>` +
      `<span class="toggle on"><i></i></span>` +
    `</div>` +
    `<div style="display:flex;align-items:center;justify-content:space-between;padding:11px 6px;position:relative">` +
      `<span style="font:500 24px Sans SC;color:var(--ink)">侧栏曲线范围</span>` +
      `<span class="rng-btn" style="display:inline-flex;align-items:center;gap:14px;background:#fff;border:1px solid #d5dae3;border-radius:12px;padding:6px 18px;font:600 23px Sans SC;color:var(--ink)">中 · 7 天 ⌄</span>` +
    `</div>`;

  // 真实「侧栏曲线范围」下拉菜单（在 b2 时向上弹出切换时间范围，然后优雅收起，绝不压图）
  const rngMenu = h('div', 'ms-menu', footWrap);
  px(rngMenu, 1086, -184, 274);
  rngMenu.dataset.overlapOk = '';
  css(rngMenu, { padding: '10px', zIndex: 8 });
  rngMenu.innerHTML =
    `<div class="ms-row rm" style="font-size:22px;padding:8px 14px">半天</div>` +
    `<div class="ms-row rm" style="font-size:22px;padding:8px 14px">1 天</div>` +
    `<div class="ms-row rm sel" style="font-size:22px;padding:8px 14px;color:#1d4ed8;font-weight:700;background:#e8f0fe">${icon('check', 'style="width:18px;height:18px"')} 中 · 7 天</div>` +
    `<div class="ms-row rm" style="font-size:22px;padding:8px 14px">15 天</div>` +
    `<div class="ms-row rm" style="font-size:22px;padding:8px 14px">30 天</div>`;

  rise3d(st.el, s.start + 0.08, { rx: 10, z: 260, y: 20, d: 0.68 });

  // b2：弹出时间范围菜单，快速演示切换「1 天 → 30 天 → 中 · 7 天」后收起
  const tRng0 = T('b2') - 0.1;
  const tRngClose = T('b2') + 1.55;
  modalIn(rngMenu, tRng0);
  modalOut(rngMenu, tRngClose);
  sfx('tick', tRng0 + 0.25, { g: 0.55 });
  sfx('tick', tRng0 + 0.85, { g: 0.55 });

  // b4：1214 极速雷霆大思考卡片在左侧总额下方亮出（零重叠）
  const tag1214 = card.querySelector('.tag1214');
  fadeIn(tag1214, T('b4') - 0.15, { y: 12, d: 0.4 });
  sfx('pop', T('b4'), { g: 0.65 });

  const rmRows = [...rngMenu.querySelectorAll('.rm')];
  const rngBtn = footWrap.querySelector('.rng-btn');
  const rngLabels = ['半天', '1 天', '中 · 7 天', '15 天', '30 天'];
  const indV = card.querySelector('.ind-v');
  const indDot = card.querySelector('.ind-dot');
  const tipBox = card.querySelector('.bal-tip');
  const tipTime = card.querySelector('.bt-time');
  const tipVal = card.querySelector('.bt-val');
  const slFill = card.querySelector('.sl-fill');
  const slL = card.querySelector('.sl-l');
  const slR = card.querySelector('.sl-r');
  const selBand = card.querySelector('.sel-band');
  const balNow = card.querySelector('.bal-now');

  const pts = [
    [92, 34, 40.31, '12/14 09:00:15'],
    [320, 34, 40.31, '12/14 14:10:00'],
    [378, 38, 39.88, '12/14 14:15:30'],
    [456, 72, 37.65, '12/14 14:22:12'],
    [536, 128, 33.90, '12/14 14:29:33'],
    [636, 170, 30.84, '12/14 14:38:45'],
    [742, 196, 28.92, '12/14 14:46:20'],
    [934, 212, 27.47, '12/25 16:40:02'],
  ];

  const tSl0 = T('b3') - 0.15;
  const tSl1 = T('b4') + 0.4;
  sfx('whoosh', tSl0, { g: 0.45 });

  F((t) => {
    let activeIdx = 2;
    if (t >= tRng0 + 0.25 && t < tRng0 + 0.8) activeIdx = 1;
    else if (t >= tRng0 + 0.8 && t < tRng0 + 1.3) activeIdx = 4;
    else activeIdx = 2;
    rmRows.forEach((row, idx) => {
      const on = idx === activeIdx;
      row.style.background = on ? '#e8f0fe' : 'transparent';
      row.style.color = on ? '#1d4ed8' : '#3d434d';
      row.style.fontWeight = on ? '700' : '500';
    });
    rngBtn.textContent = rngLabels[activeIdx] + ' ⌄';

    const scanP = clamp((t - (s.start + 0.9)) / Math.max(2.0, s.end - s.start - 2.0));
    const segF = scanP * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const cx = lerp(pts[i0][0], pts[i0 + 1][0], f);
    const cy = lerp(pts[i0][1], pts[i0 + 1][1], f);
    const cv = lerp(pts[i0][2], pts[i0 + 1][2], f);
    indV.setAttribute('x1', cx.toFixed(1));
    indV.setAttribute('x2', cx.toFixed(1));
    indDot.setAttribute('cx', cx.toFixed(1));
    indDot.setAttribute('cy', cy.toFixed(1));
    balNow.textContent = '¥' + cv.toFixed(2);
    tipVal.textContent = '¥' + cv.toFixed(2);
    tipTime.textContent = '2026/' + pts[Math.min(pts.length - 1, Math.round(segF))][3];
    const tipX = cx > 630 ? cx - 280 : cx + 18;
    tipBox.style.left = Math.max(96, Math.min(650, tipX)).toFixed(1) + 'px';
    tipBox.style.top = Math.max(20, Math.min(162, cy - 38)).toFixed(1) + 'px';

    const dp = ease.io3(clamp((t - tSl0) / Math.max(0.6, tSl1 - tSl0)));
    const pL = lerp(0, 28, dp);
    const pR = lerp(100, 80, dp);
    slL.style.left = pL.toFixed(1) + '%';
    slR.style.left = pR.toFixed(1) + '%';
    slFill.style.left = pL.toFixed(1) + '%';
    slFill.style.width = (pR - pL).toFixed(1) + '%';
    const bx = 88 + (pL / 100) * 852;
    const bw = ((pR - pL) / 100) * 852;
    selBand.setAttribute('x', bx.toFixed(1));
    selBand.setAttribute('width', bw.toFixed(1));
  });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(s.start + 0.2, s.end, 1),
  ]);
});
