// 01 核心（第三幕）：提示词优化与设置里三个积极调用开关、实验性功能转正与移除目标保护、PowerShell $HOME 四道防误删保护。
// 严格校对盒高与内距，确保零底部溢出、零水平溢出。
scene('prompts_guard', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'def');

  // ── 左上（g1–g3）：提示词优化 & 设置里的积极调用开关（高 494px，内距紧凑、零溢出）──
  const swCard = h('div', 'card3d', world);
  px(swCard, 84, 42, 856, 494);
  swCard.dataset.name = '设置积极调用开关卡';
  css(swCard, { padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: '14px', overflow: 'hidden' });
  swCard.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<div style="display:flex;align-items:center;gap:12px;font:700 27px Sans SC"><span style="color:#2563EB">${icon('sliders')}</span><span>设置 → 模式配置 · 积极调用</span></div>` +
      `<span class="chip" style="background:#dbeafe;color:#1d4ed8;font-weight:700">提示词多次优化</span>` +
    `</div>` +
    `<div style="font:500 23px/1.32 Sans SC;color:#525863">可在各模式中开启可选的积极检查，强化内置工具与离线知识库调用</div>`;

  const swDefs = [
    ['逆向 · 更积极使用 REA 工具链', '先启用起步工具集再打开样本', MC.rev, T('g2') + 0.15],
    ['逆向 · 更积极查阅 Seep 知识库', '遇到未知格式优先检索 345 篇参考', MC.rev, T('g3') + 0.15],
    ['网安 · 更积极查阅 PayloadsAllTheThings', '审计阶段主动调用 144 篇文档与防御摘编', MC.sec, T('g3') + 0.75],
  ];
  swDefs.forEach(([title, sub, col, tt]) => {
    const row = h('div', '', swCard);
    css(row, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderRadius: '14px', background: '#f7f8fb', border: '1px solid var(--line)', gap: '14px' });
    row.innerHTML = `<div style="min-width:0"><div style="font:700 23px/1.28 Sans SC;color:var(--ink)">${title}</div><div style="font:500 23px/1.28 Sans SC;color:#525863;margin-top:2px">${sub}</div></div>`;
    const tg = toggleEl(row, false);
    toggleOn(tg, tt, col);
  });
  rise3d(swCard, s.start + 0.1, { rx: 14, ry: 6, z: 300, y: 24, d: 0.7 });

  // ── 右上（g4–g5）：实验性功能转正 & 网安目标保护移除（高 494px，5 项完美容纳）──
  const gradCard = h('div', 'card3d', world);
  px(gradCard, 980, 42, 856, 494);
  gradCard.dataset.name = '实验性功能转正卡';
  css(gradCard, { padding: '24px 30px', display: 'flex', flexDirection: 'column', gap: '12px', overflow: 'hidden' });
  gradCard.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">` +
      `<div style="display:flex;align-items:center;gap:12px;font:700 27px Sans SC"><span style="color:#15803D">${icon('check')}</span><span>实验性功能状态总览</span></div>` +
      `<span class="chip" style="background:#dcfce7;color:#15803D;font-weight:700">4 项转正 · 1 项移除</span>` +
    `</div>`;

  const feats = [
    ['跨对话记忆', '11.28 转正 · 默认关闭', T('g4') + 0.1, false],
    ['网安案件记录 & 报告', '12.12 转正', T('g4') + 0.45, false],
    ['逆向分析案件', '12.12 转正', T('g4') + 0.8, false],
    ['网安独立代理（含 MCP 分流）', '12.15 转正', T('g4') + 1.15, false],
    ['网安真实目标保护', '12.25 已移除', T('g5') + 0.15, true],
  ];
  feats.forEach(([name, noteTxt, tt, removed]) => {
    const r = h('div', '', gradCard);
    css(r, { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderRadius: '12px', background: '#f7f8fb', border: '1px solid var(--line)', gap: '12px' });
    const nm = h('span', '', r, name);
    css(nm, { font: '700 23px/1.25 Sans SC', color: 'var(--ink)' });
    const pill = h('span', 'chip', r, '实验性');
    css(pill, { background: '#fef3c7', color: '#b45309', fontWeight: '700' });

    let st = 0;
    F((t) => {
      const done = t >= tt ? 1 : 0;
      if (done === st) return;
      st = done;
      if (!done) {
        nm.style.textDecoration = '';
        nm.style.color = '#1f2329';
        r.style.background = '#f7f8fb';
        r.style.borderColor = '#e4e7ec';
        pill.textContent = '实验性';
        pill.style.background = '#fef3c7';
        pill.style.color = '#b45309';
      } else if (!removed) {
        r.style.background = '#f0fdf4';
        r.style.borderColor = '#bbf7d0';
        pill.textContent = '已转正 · ' + noteTxt;
        pill.style.background = '#dcfce7';
        pill.style.color = '#14532d';
      } else {
        nm.style.textDecoration = 'line-through';
        nm.style.color = '#7f1d1d';
        r.style.background = '#fef2f2';
        r.style.borderColor = '#fecaca';
        pill.textContent = '已移除 · ' + noteTxt;
        pill.style.background = '#fee2e2';
        pill.style.color = '#991b1b';
      }
    });
    sfx(removed ? 'error' : 'pop', tt, { g: removed ? 0.65 : 0.5, p: 0.3 });
  });
  rise3d(gradCard, T('g4') - 0.55, { rx: 14, ry: -6, z: 300, y: 24, d: 0.7 });

  // ── 下半屏（g6–g7）：PowerShell $HOME 误删保护终端（零水平/垂直溢出）──
  const psTerm = h('div', 'slab', world);
  px(psTerm, 84, 560, 1752, 352);
  psTerm.dataset.name = 'PowerShell 误删保护终端';
  css(psTerm, { padding: '22px 32px', display: 'flex', flexDirection: 'column', gap: '14px', overflow: 'hidden' });
  psTerm.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<div style="display:flex;align-items:center;gap:12px;font:700 26px Inter,Sans SC"><span style="color:#60a5fa">${icon('term')}</span><span>PowerShell 递归删除保护（12.05 / 12.12 加固）</span></div>` +
      `<span class="chip" style="background:rgba(220,38,38,.25);color:#fca5a5;font-weight:700">遇错即停 · 静态预检</span>` +
    `</div>` +
    `<div class="ps-cmd mono" style="background:#05070c;border:1px solid rgba(148,163,184,.25);border-radius:14px;padding:16px 22px;font-size:24px;color:#e2e8f0;min-height:62px;white-space:nowrap;overflow:hidden"></div>` +
    `<div class="ps-block" style="display:flex;align-items:center;gap:14px;background:rgba(220,38,38,.20);border:2px solid #ef4444;border-radius:14px;padding:13px 20px;color:#fecaca;font:700 24px Sans SC">` +
      `<span style="color:#f87171">${icon('shield', 'style="width:26px;height:26px"')}</span>` +
      `<span>已拦截高危递归删除：检测到内置只读变量 $HOME 赋值，拒绝执行！</span>` +
    `</div>` +
    `<div class="ps-rules" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">` +
      `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:12px 16px;font:600 22px Sans SC;color:#e2e8f0">① 内置只读变量赋值</div>` +
      `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:12px 16px;font:600 22px Sans SC;color:#e2e8f0">② 受保护根目录</div>` +
      `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:12px 16px;font:600 22px Sans SC;color:#e2e8f0">③ 通配符危险目标</div>` +
      `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:12px 16px;font:600 22px Sans SC;color:#e2e8f0">④ 符号链接 / Junction</div>` +
    `</div>`;

  rise3d(psTerm, T('g6') - 0.4, { rx: 14, z: 320, y: 28, d: 0.7 });
  const cmdEl = psTerm.querySelector('.ps-cmd');
  const cmdStr = 'PS&gt; $HOME = "./tmp"; Remove-Item -Recurse -Force "$HOME\\*"';
  typeText(cmdEl, cmdStr, T('g6') + 0.1, 26, { cursorUntil: T('g7') + 0.1, sfxGain: 0.7 });

  const blk = psTerm.querySelector('.ps-block');
  const rules = [...psTerm.querySelectorAll('.ps-rules > div')];
  fadeIn(blk, T('g7') - 0.1, { y: 14, d: 0.32 });
  sfx('thud', T('g7') - 0.08, { g: 0.75 });
  rules.forEach((rl, i) => {
    fadeIn(rl, T('g7') + 0.35 + i * 0.14, { y: 12, d: 0.32 });
    sfx('tick', T('g7') + 0.35 + i * 0.14, { g: 0.45, p: lerp(-0.35, 0.35, i / 3) });
  });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(s.start + 0.2, s.end, -1),
  ]);
});
