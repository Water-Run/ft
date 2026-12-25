// 01 核心（第一幕）：dsh-purge 切换 Community（6 次升级时间链 + 1214 密集跟进高亮）
// 与 DeepSeek Harness 上游内核 6 次升级时间链 + Computer Use / 远程访问 3D 展示。
scene('kernels', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const bg = stageBg(world, 'sec');

  // ── 链条 2：dsh-purge 破甲内核演进链（顶部，深色面板）──
  const purgeNodes = [
    { ver: 'e1d8e590', sub: '原版 MIT', t: T('c1', '内') - 0.05, dead: true },
    { ver: 'v1.7.20', sub: '11-24 切换', t: T('c5'), star: true },
    { ver: 'v1.7.25', sub: '12-05', t: lerp(T('c6'), Tend('c6'), 0.22) },
    { ver: 'v1.7.26', sub: '12-07', t: lerp(T('c6'), Tend('c6'), 0.42) },
    { ver: 'v1.7.33', sub: '12-15', t: lerp(T('c6'), Tend('c6'), 0.60) },
    { ver: 'v1.8.8', sub: '12-16', t: lerp(T('c6'), Tend('c6'), 0.75) },
    { ver: 'v1.8.16', sub: '12-19', t: lerp(T('c6'), Tend('c6'), 0.88) },
    { ver: 'v1.8.24', sub: '12-25 最新', t: Tend('c6') - 0.15, star: true },
  ];
  const purgeChain = makeChain(world, {
    x: 84, y: 56, w: 1752, h: 396,
    title: '破甲内核演进链 · dsh-purge → dsh-purge Community',
    badge: '切换社区版 · 升级 6 次',
    icon: 'shield',
    color: MC.sec,
    dark: true,
    padX: 102,
    railY: 146,
    nodeW: 174,
    bracketPadX: 84,
    bracketH: 164,
    nodes: purgeNodes,
    highlight: [4, 7, '1214 发布后密集跟进（4 连发）', T('c7') - 0.1],
  });
  rise3d(purgeChain.el, c0 + 0.08, { rx: 14, z: 320, y: 24, d: 0.72 });

  // 原版起点标注 + 原版删库停更红牌 + 切换箭头标注（落在顶部时间链上方空白，绝不压节点文字）
  const origTag = h('div', 'abs', purgeChain.stage);
  px(origTag, 18, 22);
  origTag.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;background:#1e293b;color:#cbd5e1;border:1px solid #475569;padding:5px 14px;border-radius:999px;font:700 22px Inter,Sans SC">首发 · 原版 dsh-purge</span>`;
  fadeIn(origTag, T('c2', '原') - 0.1, { y: -8, d: 0.35 });
  fadeOut(origTag, T('c3') - 0.18, { d: 0.16 });

  const deadTag = h('div', 'abs', purgeChain.stage);
  px(deadTag, 18, 22);
  deadTag.innerHTML = `<span style="display:inline-flex;align-items:center;gap:6px;background:#7f1d1d;color:#fecaca;border:1px solid #ef4444;padding:5px 14px;border-radius:999px;font:700 22px Sans SC">${icon('x', 'style="width:18px;height:18px"')} 原版删库停更</span>`;
  fadeIn(deadTag, T('c3') - 0.02, { y: -8, d: 0.35 });
  sfx('error', T('c3'), { g: 0.55, p: -0.4 });

  const switchTag = h('div', 'abs', purgeChain.stage);
  px(switchTag, 240, 22);
  switchTag.innerHTML = '<span style="display:inline-flex;align-items:center;gap:6px;background:#14532d;color:#bbf7d0;border:1px solid #22c55e;padding:5px 14px;border-radius:999px;font:700 22px Inter,Sans SC">⇄ 2026.11.24.3 切入 Community</span>';
  fadeIn(switchTag, T('c4') - 0.1, { y: -8, d: 0.4 });
  sfx('pop', T('c5'), { g: 0.7, p: -0.25 });

  // c1–c7 期间下方放一张简洁的破甲对比要点卡，c8 时退场让位给 DSH 内核链
  const purgeInfo = h('div', 'card3d', world);
  px(purgeInfo, 84, 480, 1752, 372);
  css(purgeInfo, { padding: '32px 42px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '28px', alignItems: 'stretch' });
  const pCards = [
    ['原版停更 → 切入社区版', '首发沿用原版 MIT 历史提交 e1d8e590；次日 v2026.11.24.3 切换 dsh-purge Community，补齐原生拒答自动重试', MC.sec, T('c1', '破') - 0.05],
    ['1.8 默认提示词换代', '1.8.0 退役旧版人设提示词，修复多轮反水、区分项目文档与真实指令；12.19 对齐四臂重试与无工具末臂救援', '#c2410c', T('c5') - 0.05],
    ['上游 41 版持续追踪', 'Community 从 v1.7.20 到 v1.8.24 上游迭代 41 个版本，DSHU 紧贴 1214 发布同步 7 个发版节点', MC.def, T('c6') + 0.45],
  ];
  pCards.forEach(([hd, desc, col, tt], i) => {
    const b = h('div', '', purgeInfo);
    css(b, { background: '#f7f8fb', borderRadius: '18px', padding: '24px 26px', borderTop: `5px solid ${col}`, display: 'flex', flexDirection: 'column', gap: '12px' });
    b.innerHTML = `<div style="font:700 27px Sans SC;color:var(--ink)">${hd}</div><div style="font:500 23px/1.55 Sans SC;color:#4a5160">${desc}</div>`;
    fadeIn(b, tt, { y: 18, d: 0.45 });
    sfx('tick', tt, { g: 0.5, p: lerp(-0.35, 0.35, i / 2) });
  });
  rise3d(purgeInfo, T('c1', '破') - 0.2, { rx: 12, z: 240, y: 24, d: 0.6 });

  // ── 链条 3：c8 起背景切回 DSHU 蓝，下方换成 DSH 上游内核 6 次更新链 ──
  const tDsh = T('c8') - 0.35;
  modeTo(bg, tDsh, 'sec', 'def', 0.65);
  sink3d(purgeInfo, tDsh, { d: 0.48 });

  const dshNodes = [
    { ver: '0.2.2-rc.5', sub: '11-23 首发', t: T('c9') - 0.1 },
    { ver: '0.2.3-a.2', sub: '11-28', t: T('c9') + 0.65 },
    { ver: '0.2.3-a.3', sub: '12-05', t: T('c9') + 1.35 },
    { ver: '0.2.3-a.4', sub: '12-12', t: T('c9') + 2.05 },
    { ver: '0.3.0-rc.2', sub: '12-15', t: T('c10') - 0.1 },
    { ver: '0.3.0-rc.4', sub: '12-19', t: T('c10') + 0.75 },
    { ver: '0.3.0-rc.5', sub: '12-25 最新', t: Tend('c10') - 0.2, star: true },
  ];
  const dshChain = makeChain(world, {
    x: 84, y: 486, w: 1752, h: 374,
    title: 'DeepSeek Harness 上游内核演进链',
    badge: '6 次内核更新 · 后续计划仅跟进 rc 稳定线',
    icon: 'chip',
    color: MC.def,
    dark: false,
    padX: 100,
    railY: 144,
    nodeW: 186,
    nodes: dshNodes,
  });
  rise3d(dshChain.el, tDsh + 0.35, { rx: 14, z: 320, y: 30, d: 0.72 });
  sfx('whoosh', tDsh + 0.35, { g: 0.55 });

  // ── c11–c12：上方破甲链退场，升起 Computer Use & 远程访问 两张 3D 实景卡 ──
  const tFeat = T('c11') - 0.25;
  sink3d(purgeChain.el, tFeat, { d: 0.48 });

  // 左卡：Computer Use 自动电脑操作（带平滑移动的虚拟指针！）
  const cuaCard = h('div', 'slab', world);
  px(cuaCard, 84, 62, 854, 386);
  cuaCard.dataset.name = 'Computer Use 预览卡';
  css(cuaCard, { padding: '26px 32px', overflow: 'hidden' });
  cuaCard.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<div style="display:flex;align-items:center;gap:12px;font:700 28px Inter,Sans SC"><span style="color:#60a5fa">${icon('cursor')}</span><span>Computer Use · 自动电脑操作</span></div>` +
      `<span class="chip" style="background:rgba(37,99,235,.28);color:#93c5fd;font-weight:700">0.3.0-rc.2 / rc.3</span>` +
    `</div>` +
    `<div class="cua-stage" style="position:relative;margin-top:20px;height:268px;border-radius:16px;background:#0f172a;border:1px solid rgba(148,163,184,.22);overflow:hidden">` +
      `<div style="height:38px;background:#1e293b;border-bottom:1px solid rgba(148,163,184,.18);display:flex;align-items:center;padding:0 16px;gap:8px">` +
        `<i style="width:12px;height:12px;border-radius:50%;background:#ef4444"></i><i style="width:12px;height:12px;border-radius:50%;background:#f59e0b"></i><i style="width:12px;height:12px;border-radius:50%;background:#22c55e"></i>` +
        `<span style="margin-left:12px;font:500 22px Mono;color:#94a3b8">桌面投屏预览 · 虚拟指针轨迹</span>` +
      `</div>` +
      `<div style="position:absolute;left:42px;top:76px;width:300px;height:142px;border-radius:12px;background:#1e293b;border:1px solid #334155;padding:18px 20px;font-size:22px;color:#cbd5e1">自动识别窗口控件<br><span style="color:#60a5fa">默认开启 · 预览需确认</span></div>` +
      `<div class="cua-btn" style="position:absolute;right:56px;top:116px;padding:14px 28px;border-radius:12px;background:#2563EB;color:#fff;font:700 24px Sans SC;box-shadow:0 8px 24px rgba(37,99,235,.45)">确认执行</div>` +
      `<svg width="790" height="268" viewBox="0 0 790 268" style="position:absolute;inset:0;pointer-events:none"><path class="cua-path" d="M 180 190 Q 400 70 618 142" fill="none" stroke="#60a5fa" stroke-width="4" stroke-dasharray="10 8" opacity=".85"/></svg>` +
      `<div class="cua-ptr" style="position:absolute;left:168px;top:176px;color:#38bdf8;filter:drop-shadow(0 4px 10px rgba(56,189,248,.7))">${icon('cursor', 'style="width:36px;height:36px"')}</div>` +
    `</div>`;
  rise3d(cuaCard, tFeat + 0.3, { rx: 14, ry: 6, z: 300, y: 24, d: 0.7 });
  sfx('pop', T('c12', 'Computer'), { g: 0.65, p: -0.35 });

  // 虚拟指针沿贝塞尔曲线平滑移动（纯函数 F(t)）
  const ptr = cuaCard.querySelector('.cua-ptr');
  const cbtn = cuaCard.querySelector('.cua-btn');
  const tPtr0 = T('c12', 'Computer') - 0.1;
  F((t) => {
    const p = ease.io3(clamp((t - tPtr0) / 1.4));
    const u = 1 - p;
    const x = u * u * 180 + 2 * u * p * 400 + p * p * 618;
    const y = u * u * 190 + 2 * u * p * 70 + p * p * 142;
    ptr.style.left = (x - 10).toFixed(1) + 'px';
    ptr.style.top = (y - 10).toFixed(1) + 'px';
    cbtn.style.background = p > 0.92 ? '#15803d' : '#2563EB';
  });

  // 右卡：桌面「设置 → 远程」面板（#70）
  const remCard = h('div', 'card3d', world);
  px(remCard, 982, 62, 854, 386);
  remCard.dataset.name = '设置远程连接预览卡';
  css(remCard, { padding: '26px 32px' });
  remCard.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<div style="display:flex;align-items:center;gap:12px;font:700 28px Sans SC"><span style="color:#2563EB">${icon('remote')}</span><span>设置 → 远程连接</span></div>` +
      `<span class="chip" style="background:#dbeafe;color:#1d4ed8;font-weight:700">12.25 新增 #70</span>` +
    `</div>` +
    `<div style="display:flex;gap:28px;margin-top:24px;align-items:center">` +
      `<div style="width:210px;height:210px;border-radius:18px;background:#f4f6fa;border:1px solid var(--line);display:grid;place-items:center;color:#1f2329;flex:none">` +
        `${icon('qr', 'style="width:148px;height:148px;stroke-width:1.6"')}` +
      `</div>` +
      `<div style="display:flex;flex-direction:column;gap:14px;flex:1">` +
        `<div style="font:700 24px Sans SC;color:var(--ink)">扫码登录 · 审批配对设备</div>` +
        `<div class="mono" style="background:#f3f5f9;border:1px solid var(--line);border-radius:10px;padding:10px 14px;font-size:22px;color:#1d4ed8">http://192.168.1.24:58600</div>` +
        `<div style="display:flex;gap:12px;flex-wrap:wrap">` +
          `<span class="chip" style="background:#dcfce7;color:#15803D;font-weight:700">● 手机浏览器 · 已在线</span>` +
          `<span class="chip" style="font-weight:600">一键踢出设备</span>` +
        `</div>` +
      `</div>` +
    `</div>`;
  rise3d(remCard, T('c12', '远程') - 0.35, { rx: 14, ry: -6, z: 300, y: 24, d: 0.7 });
  sfx('pop', T('c12', '远程'), { g: 0.65, p: 0.35 });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(c0 + 0.2, tDsh - 0.1, 1),
    [tDsh, { x: 960 }, 0.5, { sfx: false }],
    drift(tDsh + 0.6, s.end, -1),
  ]);
});
