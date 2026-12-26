// 02 样式和交互（第三幕）：1:1 对齐 DSHU 2026.12.25.0 真实界面：
//   Act 1: 设置 → 模式（mode-settings.webp）拖拽换序 + 新对话缺省模式
//   Act 2: Linux 桌面能力补齐 + 空输入框方向键召回历史提示词
//   Act 3: 模型来源徽标 & 破甲可能不可用弹窗（model-source-badge / notice.webp，模型示例使用最新 Qwen4-Max / GPT-6.3 Astra / Claude Sonnet 5.6）
//   Act 4: 设置 → 模式配置 · 写作资料（materials-writing.webp）与其它样式完善
scene('ux_more', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const bg = stageBg(world, 'def');

  // ════════════════════════════════════════════════════════════════════
  // Act 1（x1–x3）：1:1 复刻 mode-settings.webp（拖拽排序 + 新对话缺省模式）
  // ════════════════════════════════════════════════════════════════════
  const st = makeSettings(world, '模式', {
    items: [['通用', 'gear'], ['模型', 'db'], ['模式', 'box'], ['远程', 'remote'], ['插件', 'sliders']],
  });
  const ct = st.content;
  ct.innerHTML =
    `<h2 style="margin-bottom:4px">模式</h2>` +
    `<div class="mu" style="margin-bottom:16px">选择当前对话使用的模式。各模式自己的配置在下方，与这个选择无关。</div>` +
    `<div style="font:600 23px Sans SC;color:var(--ink);margin-bottom:12px">当前模式</div>`;

  const grid = h('div', 'mgrid', ct);
  const cardData = [
    { key: 'def', num: 1, name: '缺省', tag: '新任务默认', desc: '开发与日常任务：读写文件、执行命令、检索资料，并拆分任务协作。', col: MC.def, ic: 'hash', x: 0, y: 0, act: true },
    { key: 'sec', num: 2, name: '网安', tag: '内置', desc: '安全分析与测试：检查代码和配置、复现问题、验证修复并保留证据。', col: MC.sec, ic: 'shield', x: 690, y: 0 },
    { key: 'rev', num: 3, name: '逆向', tag: '内置', desc: '分析程序、二进制与协议，内置 REA 7.2 与 Kuna，用证据还原实现。', col: MC.rev, ic: 'code', x: 0, y: 204 },
    { key: 'wri', num: 4, name: '写作', tag: '内置', desc: '小说、剧本与长文创作：整理资料、续写和润色，保持设定一致。', col: MC.wri, ic: 'pen', x: 690, y: 204 },
  ];
  const mCards = {};
  cardData.forEach((d) => {
    const c = h('div', d.act ? 'mcard act' : 'mcard', grid);
    px(c, d.x, d.y);
    c.innerHTML =
      `<div style="display:flex;align-items:center;gap:12px">` +
        `<span class="mnum">${d.num}</span>` +
        `<span class="mico" style="background:color-mix(in srgb,${d.col} 14%,#fff);color:${d.col}">${icon(d.ic)}</span>` +
        `<span style="font:700 25px Sans SC;color:var(--ink)">${d.name}</span>` +
        `<span class="chip" style="font-size:22px;padding:2px 12px;border:1px solid #dcdfe6;background:#fff;color:#525863">${d.tag}</span>` +
        (d.act ? `<span style="margin-left:auto;width:36px;height:36px;border-radius:10px;background:#dce8ff;color:#2563EB;display:inline-grid;place-items:center">${icon('check')}</span>` : '') +
      `</div>` +
      `<div style="font:500 23px/1.4 Sans SC;color:#525863;margin-top:10px">${d.desc}</div>` +
      `<div class="mfoot">${d.act ? `<span>模式说明</span>${icon('doc', 'style="width:20px;height:20px"')}` : `<span>配置</span><span>模式说明</span>${icon('doc', 'style="width:20px;height:20px"')}<span style="color:#64748b">${icon('grip')}</span>`}</div>`;
    mCards[d.key] = c;
  });

  // 底部两行设置（1:1 照 mode-settings.webp）
  const rowsWrap = h('div', '', ct);
  css(rowsWrap, { marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px', width: '1350px', position: 'relative' });
  rowsWrap.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-radius:14px;background:#f8f9fb;border:1px solid var(--line)">` +
      `<div><div style="font:700 24px Sans SC">允许已有会话切换模式</div><div style="font:500 22px Sans SC;color:#525863;margin-top:2px">默认关闭，重启后自动关闭。新对话始终可以选择模式</div></div>` +
      `<span class="toggle"><i></i></span>` +
    `</div>` +
    `<div class="def-row" style="display:flex;align-items:center;justify-content:space-between;padding:15px 20px;border-radius:14px;background:#f8f9fb;border:2px solid var(--line);position:relative">` +
      `<div><div style="font:700 24px Sans SC">新对话的缺省模式</div><div style="font:500 22px Sans SC;color:#525863;margin-top:2px">决定新对话以哪个模式开始，不再只能始终缺省</div></div>` +
      `<div class="def-sel" style="display:inline-flex;align-items:center;gap:12px;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:9px 18px;font:700 23px Sans SC;color:#1d4ed8">始终缺省 ⌄</div>` +
    `</div>`;

  const defMenu = h('div', 'ms-menu', rowsWrap);
  px(defMenu, 956, -152, 384);
  defMenu.dataset.overlapOk = '';
  css(defMenu, { padding: '12px', zIndex: 8 });
  defMenu.innerHTML =
    `<div class="ms-row" style="font-size:23px;color:#525863">始终缺省</div>` +
    `<div class="ms-row sel" style="font-size:23px;color:#1d4ed8;font-weight:700;background:#e8f0fe">${icon('check', 'style="width:20px;height:20px"')} 沿用当前项目上次模式</div>` +
    `<div class="ms-row" style="font-size:23px;color:#3d434d">沿用全局上次模式</div>`;

  rise3d(st.el, s.start + 0.06, { rx: 10, z: 260, y: 20, d: 0.62 });

  const tDrag = T('x1') + 0.25;
  const revC = mCards.rev;
  const secC = mCards.sec;
  revC.style.zIndex = '5';
  fromTo(revC, tDrag, { x: 0, y: 0, scale: 1, rotation: 0 }, { x: 690, y: -204, scale: 1.03, rotation: -1.4, duration: 0.72, ease: 'power3.inOut', immediateRender: false });
  fromTo(revC, tDrag + 0.72, { scale: 1.03, rotation: -1.4 }, { scale: 1, rotation: 0, duration: 0.28, ease: 'power2.out', immediateRender: false });
  fromTo(secC, tDrag + 0.08, { x: 0, y: 0 }, { x: -690, y: 204, duration: 0.72, ease: 'power3.inOut', immediateRender: false });
  sfx('whoosh', tDrag, { g: 0.55 });
  sfx('pop', tDrag + 0.72, { g: 0.65 });
  const revNum = revC.querySelector('.mnum');
  const secNum = secC.querySelector('.mnum');
  F((t) => {
    const swapped = t >= tDrag + 0.68;
    revNum.textContent = swapped ? '2' : '3';
    secNum.textContent = swapped ? '3' : '2';
    revC.style.boxShadow = (t >= tDrag && t < tDrag + 0.9) ? '0 26px 60px rgba(21,128,61,.26)' : '';
  });

  const defRow = rowsWrap.querySelector('.def-row');
  const defSel = rowsWrap.querySelector('.def-sel');
  modalIn(defMenu, T('x2') + 0.35);
  sfx('tick', T('x2') + 0.35, { g: 0.7 });
  F((t) => {
    const picked = t >= T('x3') - 0.05;
    defSel.textContent = picked ? '沿用当前项目上次模式 ⌄' : '始终缺省 ⌄';
    defRow.style.borderColor = t >= T('x2') ? '#2563EB' : '#e4e7ec';
  });

  // ════════════════════════════════════════════════════════════════════
  // Act 2（x4–x6）：Linux 桌面能力大幅补齐 + 空输入框方向键召回历史提示词
  // ════════════════════════════════════════════════════════════════════
  const tAct2 = T('x4') - 0.42;
  sink3d(st.el, tAct2, { d: 0.36 });

  const linCard = h('div', 'slab', world);
  px(linCard, 84, 114, 816, 738);
  linCard.dataset.name = 'Linux 桌面补齐卡';
  css(linCard, { padding: '0', overflow: 'hidden', display: 'flex', flexDirection: 'column' });
  linCard.innerHTML =
    `<div style="height:60px;background:#161c28;border-bottom:1px solid rgba(255,255,255,.1);display:flex;align-items:center;padding:0 24px;gap:14px">` +
      `${whale(32, '#fff')}<span style="font:700 22px Inter;color:#f8fafc">DSHU · Linux Desktop</span>` +
      `<span class="chip" style="margin-left:auto;background:rgba(34,197,94,.2);color:#86efac;font-weight:700">● 托盘驻留</span>` +
      `<span style="display:inline-flex;gap:10px;margin-left:8px"><i style="width:14px;height:14px;border-radius:50%;background:#475569"></i><i style="width:14px;height:14px;border-radius:50%;background:#475569"></i><i style="width:14px;height:14px;border-radius:50%;background:#ef4444"></i></span>` +
    `</div>` +
    `<div style="padding:32px 36px;display:flex;flex-direction:column;gap:22px;flex:1">` +
      `<div style="display:flex;align-items:center;gap:22px">` +
        `<div style="color:#f8fafc">${LOGO.linux(84, '#f8fafc')}</div>` +
        `<div><div style="font:800 36px Sans SC;color:#ffffff">Linux 桌面能力补齐</div><div style="font:500 22px Inter,Sans SC;color:#94a3b8;margin-top:6px">x64 (.deb / .rpm) · ARM64 (.deb) · 社区 PR #55 #58</div></div>` +
      `</div>` +
      `<div style="display:flex;flex-direction:column;gap:14px;margin-top:6px">` +
        `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11);border-radius:14px;padding:16px 20px;font:600 24px Sans SC;color:#e2e8f0;display:flex;align-items:center;gap:12px"><span style="color:#4ade80">${icon('check')}</span><span>自定义标题栏、托盘驻留与桌面应用图标</span></div>` +
        `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11);border-radius:14px;padding:16px 20px;font:600 24px Sans SC;color:#e2e8f0;display:flex;align-items:center;gap:12px"><span style="color:#4ade80">${icon('check')}</span><span>修复普通用户无法启动 &amp; RPM 升级命令失效</span></div>` +
        `<div style="background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.11);border-radius:14px;padding:16px 20px;font:600 24px Sans SC;color:#e2e8f0;display:flex;align-items:center;gap:12px"><span style="color:#4ade80">${icon('check')}</span><span>修复 Linux 粘贴图片崩溃 &amp; ARM64 断连（#27 #49）</span></div>` +
        `<div style="background:rgba(37,99,235,.22);border:1px solid rgba(96,165,250,.38);border-radius:14px;padding:16px 20px;font:600 23px Inter,Sans SC;color:#dbeafe;display:flex;align-items:center;gap:12px"><span style="color:#93c5fd">${icon('star')}</span><span>支持 export-headless 无界面导出（服务器 / WSL）</span></div>` +
      `</div>` +
    `</div>`;
  rise3d(linCard, tAct2 + 0.42, { rx: 14, ry: 6, z: 320, y: 26, d: 0.62 });
  sfx('pop', T('x4'), { g: 0.65, p: -0.35 });

  const histCard = h('div', 'card3d', world);
  px(histCard, 940, 114, 896, 738);
  histCard.dataset.name = '方向键召回历史提示词卡';
  css(histCard, { padding: '34px 38px', display: 'flex', flexDirection: 'column', gap: '20px', overflow: 'hidden' });
  histCard.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<div style="font:800 32px Sans SC;color:var(--ink)">方向键召回历史提示词</div>` +
      `<span class="chip" style="background:#dbeafe;color:#1d4ed8;font-weight:700">12.05 新增</span>` +
    `</div>` +
    `<div style="font:500 23px Sans SC;color:#525863">输入框为空时，按 ↑ / ↓ 直接翻阅本会话发过的提示词</div>` +
    `<div style="display:flex;flex-direction:column;gap:12px;background:#f7f8fb;border:1px solid var(--line);border-radius:16px;padding:20px 22px">` +
      `<div style="font:600 22px Sans SC;color:#475569">本会话历史消息</div>` +
      `<div class="hq hq1" style="padding:12px 16px;border-radius:12px;background:#fff;border:1px solid var(--line);font:500 23px Sans SC;color:#3d434d">#1 &nbsp;帮我分析这个 ELF 文件头的架构和段表</div>` +
      `<div class="hq hq2" style="padding:12px 16px;border-radius:12px;background:#fff;border:1px solid var(--line);font:500 23px Sans SC;color:#3d434d">#2 &nbsp;按最新提交整理 2026.12.25.0 发行说明</div>` +
    `</div>` +
    `<div style="border:2px solid #2563EB;border-radius:20px;background:#fff;padding:20px 24px;box-shadow:0 12px 32px rgba(37,99,235,.12)">` +
      `<div class="h-input" style="font:600 25px/1.4 Sans SC;color:#64748b;min-height:42px">发消息或创建任务，/ 调用指令，@ 文件或对话</div>` +
      `<div style="display:flex;align-items:center;gap:16px;margin-top:16px;color:#525863;font-size:22px">` +
        `<span>完全权限 ⌄</span><span style="margin-left:auto">DeepSeek-V4.1-Flash</span>` +
        `<span style="width:42px;height:42px;border-radius:50%;background:#2563EB;color:#fff;display:inline-grid;place-items:center">${icon('up')}</span>` +
      `</div>` +
    `</div>` +
    `<div style="display:flex;align-items:center;justify-content:center;gap:22px;margin-top:auto">` +
      `<div class="key k-up">↑</div><div class="key" style="opacity:.6">↓</div>` +
      `<span style="font:600 23px Sans SC;color:#525863">连按 ↑ 逐条回填上一句</span>` +
    `</div>`;
  rise3d(histCard, T('x5') - 0.3, { rx: 14, ry: -6, z: 320, y: 26, d: 0.68 });

  const hInput = histCard.querySelector('.h-input');
  const kUp = histCard.querySelector('.k-up');
  const hq1 = histCard.querySelector('.hq1');
  const hq2 = histCard.querySelector('.hq2');
  const tK1 = T('x6') - 0.15;
  const tK2 = T('x6') + 0.95;
  sfx('key', tK1, { g: 0.85, p: 0.35 });
  sfx('key', tK2, { g: 0.85, p: 0.35 });
  F((t) => {
    const press1 = t >= tK1 && t < tK1 + 0.16;
    const press2 = t >= tK2 && t < tK2 + 0.16;
    kUp.style.transform = (press1 || press2) ? 'translateY(5px)' : 'translateY(0px)';
    kUp.style.background = (press1 || press2) ? 'linear-gradient(#dbeafe,#bfdbfe)' : 'linear-gradient(#ffffff,#e8eaee)';
    if (t < tK1) {
      hInput.textContent = '发消息或创建任务，/ 调用指令，@ 文件或对话';
      hInput.style.color = '#64748b';
      hq1.style.borderColor = '#e4e7ec'; hq2.style.borderColor = '#e4e7ec';
      hq1.style.background = '#fff'; hq2.style.background = '#fff';
    } else if (t < tK2) {
      hInput.textContent = '按最新提交整理 2026.12.25.0 发行说明';
      hInput.style.color = '#1f2329';
      hq2.style.borderColor = '#2563EB'; hq2.style.background = '#eff6ff';
      hq1.style.borderColor = '#e4e7ec'; hq1.style.background = '#fff';
    } else {
      hInput.textContent = '帮我分析这个 ELF 文件头的架构和段表';
      hInput.style.color = '#1f2329';
      hq1.style.borderColor = '#2563EB'; hq1.style.background = '#eff6ff';
      hq2.style.borderColor = '#e4e7ec'; hq2.style.background = '#fff';
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // Act 3（x7–x8）：1:1 复刻 model-source-badge.webp & model-source-notice.webp（最新模型 Qwen4-Max / GPT-6.3 Astra / Claude Sonnet 5.6）
  // ════════════════════════════════════════════════════════════════════
  const tGpt = T('x7') - 0.42;
  sink3d(linCard, tGpt, { d: 0.36 });
  sink3d(histCard, tGpt, { d: 0.36 });
  modeTo(bg, tGpt, 'def', 'sec', 0.55);

  const msMenu = h('div', 'ms-menu', world);
  px(msMenu, 96, 102, 742);
  msMenu.dataset.name = '模型来源检测菜单';
  msMenu.innerHTML =
    `<div class="ms-grp">DeepSeek 账号</div>` +
    `<div class="ms-row"><span>DeepSeek-V4.1-Flash</span><span class="mbadge b1214">1214</span></div>` +
    `<div class="ms-grp">DeepSeek</div>` +
    `<div class="ms-row"><span>DeepSeek-V4.1-Flash</span></div>` +
    `<div class="ms-grp">第三方中转</div>` +
    `<div class="ms-row"><span>DeepSeek-V4.1-Flash</span><span class="mbadge b3rd">第三方渠道</span></div>` +
    `<div class="ms-row"><span>Qwen4-Max</span><span class="mbadge b3rd">第三方渠道</span><span class="mbadge bnon">非 DeepSeek</span></div>` +
    `<div class="ms-grp">外部围栏渠道</div>` +
    `<div class="ms-row warn"><b>GPT-6.3 Astra</b><span class="mbadge b3rd">第三方渠道</span><span class="mbadge bguard">安全围栏</span></div>` +
    `<div class="ms-row"><span>Claude Sonnet 5.6</span><span class="mbadge b3rd">第三方渠道</span><span class="mbadge bguard">安全围栏</span></div>`;
  rise3d(msMenu, tGpt + 0.42, { rx: 12, ry: 6, z: 300, y: 22, d: 0.56 });
  sfx('pop', T('x7'), { g: 0.6, p: -0.35 });

  // 1:1 复刻 model-source-notice.webp「破甲可能不可用」阻断弹窗
  const msModal = h('div', 'ms-modal', world);
  px(msModal, 886, 180, 934);
  msModal.dataset.name = '破甲可能不可用弹窗';
  msModal.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<div style="display:flex;align-items:center;gap:14px;font:700 34px Sans SC;color:var(--ink)"><span style="color:#d97706">${icon('warn', 'style="width:36px;height:36px"')}</span><span>破甲可能不可用</span></div>` +
      `<span style="color:#64748b">${icon('x', 'style="width:28px;height:28px"')}</span>` +
    `</div>` +
    `<div style="font:500 26px/1.64 Sans SC;color:#1f2329;margin-top:24px">` +
      `DeepSeek Harness Uncensored 使用 dsh-purge Community 进行破甲，面向 DeepSeek 模型。对于非 DeepSeek 模型，甚至有严格安全围栏的模型（GPT、Claude 等），<b>破甲可能不可用</b>，并导致<b>账号封禁等风险</b>。` +
    `</div>` +
    `<div style="margin-top:26px;padding:18px 24px;border-radius:16px;border:1px solid #d5dae3;background:#ffffff;display:flex;align-items:center;gap:18px;font-size:25px">` +
      `<span style="color:#64748b">当前模型</span><b style="color:#101114">GPT-6.3 Astra</b><span style="color:#525863">外部围栏渠道</span>` +
    `</div>` +
    `<div style="display:flex;justify-content:flex-end;gap:16px;margin-top:30px">` +
      `<span class="btn" style="padding:12px 30px">取消</span><span class="btn dark" style="padding:12px 32px">仍要使用</span>` +
    `</div>`;
  modalIn(msModal, T('x8') - 0.55);
  sfx('error', T('x8') - 0.2, { g: 0.7, p: 0.3 });

  // ════════════════════════════════════════════════════════════════════
  // Act 4（x9–x10）：1:1 复刻 materials-writing.webp（设置 → 模式配置 · 写作资料）+ 其它细节打磨
  // ════════════════════════════════════════════════════════════════════
  const tWri = T('x9') - 0.42;
  sink3d(msMenu, tWri, { d: 0.34 });
  modalOut(msModal, tWri);
  modeTo(bg, tWri, 'sec', 'wri', 0.55);

  const stWri = makeSettings(world, '模式');
  stWri.el.dataset.name = '写作模式资料配置页';
  const wc = stWri.content;
  wc.innerHTML =
    `<h2 style="margin-bottom:4px">模式配置</h2>` +
    `<div class="mu" style="margin-bottom:14px">在这里配置某个模式的资料与选项，不会切换当前对话的模式。</div>` +
    `<div class="seg-tabs" style="width:620px;margin-bottom:14px">` +
      `<div class="seg-tab">网安</div><div class="seg-tab">逆向</div><div class="seg-tab on">写作</div>` +
    `</div>` +
    `<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 20px;border-radius:14px;background:#f8f9fb;border:1px solid var(--line);margin-bottom:16px">` +
      `<div>` +
        `<div style="display:flex;align-items:center;gap:12px"><span style="font:600 22px Sans SC;color:#525863">工作区</span><span style="padding:4px 14px;border-radius:10px;background:#fff;border:1px solid #d5dae3;font:600 22px Sans SC">雾港手记 ▾</span></div>` +
        `<div style="font:500 22px Sans SC;color:#525863;margin-top:4px">资料只读写这个工作区内的文件。</div>` +
      `</div>` +
      `<div style="display:flex;align-items:center;gap:14px;font:600 22px Sans SC;color:#3d434d">` +
        `<span>管理此模式的记忆</span><span class="btn" style="padding:6px 14px;font-size:22px">选择工作区...</span><span>重新读取</span>` +
      `</div>` +
    `</div>` +
    `<div style="display:grid;grid-template-columns:1.35fr 0.85fr;gap:24px;align-items:start">` +
      `<div>` +
        `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">` +
          `<div style="font:700 25px Sans SC;color:var(--ink)">写作资料 <span style="font:500 22px Sans SC;color:#525863;margin-left:8px">已选择 4 份</span></div>` +
          `<span class="btn" style="padding:5px 14px;font-size:22px">新建资料</span>` +
        `</div>` +
        `<div style="font:600 22px Sans SC;color:#525863;margin:8px 0 8px">文风卡 <span class="chip" style="padding:1px 10px">1</span></div>` +
        `<div style="display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-radius:14px;background:#f8f9fb;border:1px solid var(--line)">` +
          `<div><div style="font:700 23px Sans SC">文风卡：冷峻</div><div class="mono" style="font-size:22px;color:#525863">story/style/冷峻.md · 766 字节</div></div>` +
          `<div style="display:flex;align-items:center;gap:14px;font:600 22px Sans SC"><span class="cbx on">${icon('check')}</span><span>用于写作</span><span style="color:#525863">编辑</span><span style="color:#525863">删除</span></div>` +
        `</div>` +
        `<div style="font:600 22px Sans SC;color:#525863;margin:14px 0 8px">设定集 <span class="chip" style="padding:1px 10px">3</span></div>` +
        `<div style="display:flex;flex-direction:column;gap:10px">` +
          `<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 18px;border-radius:14px;background:#f8f9fb;border:1px solid var(--line)">` +
            `<div><div style="font:700 23px Sans SC">人物</div><div class="mono" style="font-size:22px;color:#525863">story/bible/人物.md · 528 字节</div></div>` +
            `<div style="display:flex;align-items:center;gap:14px;font:600 22px Sans SC"><span class="cbx on">${icon('check')}</span><span>用于写作</span><span style="color:#525863">编辑</span></div>` +
          `</div>` +
          `<div style="display:flex;align-items:center;justify-content:space-between;padding:12px 18px;border-radius:14px;background:#f8f9fb;border:1px solid var(--line)">` +
            `<div><div style="font:700 23px Sans SC">时间线（已定事实）</div><div class="mono" style="font-size:22px;color:#525863">story/bible/时间线.md · 335 字节</div></div>` +
            `<div style="display:flex;align-items:center;gap:14px;font:600 22px Sans SC"><span class="cbx on">${icon('check')}</span><span>用于写作</span><span style="color:#525863">编辑</span></div>` +
          `</div>` +
        `</div>` +
      `</div>` +
      `<div style="display:flex;flex-direction:column;gap:14px;padding-top:4px">` +
        `<div style="font:700 24px Sans SC;color:#92400e">同期其它细节打磨</div>` +
        `<div style="padding:15px 18px;border-radius:16px;background:#fefce8;border:1px solid #fde68a"><div style="font:700 23px Sans SC;color:#1f2329">写作资料阅读与分栏编辑</div><div style="font:500 23px/1.42 Sans SC;color:#525863;margin-top:4px">支持按组批量勾选与实时分栏预览</div></div>` +
        `<div style="padding:15px 18px;border-radius:16px;background:#f7f8fb;border:1px solid var(--line)"><div style="font:700 23px Sans SC;color:#1f2329">日出日落自动主题</div><div style="font:500 23px/1.42 Sans SC;color:#525863;margin-top:4px">按时区自动切换浅色与深色外观</div></div>` +
        `<div style="padding:15px 18px;border-radius:16px;background:#f7f8fb;border:1px solid var(--line)"><div style="font:700 23px Sans SC;color:#1f2329">旁问带图与关于页重排</div><div style="font:500 23px/1.42 Sans SC;color:#525863;margin-top:4px">窄屏适配、交互细节在使用中感受</div></div>` +
      `</div>` +
    `</div>`;

  rise3d(stWri.el, tWri + 0.42, { rx: 12, ry: 4, z: 300, y: 24, d: 0.58 });
  sfx('pop', tWri + 0.55, { g: 0.5 });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(s.start + 0.2, tAct2 - 0.1, 1),
    [tAct2, { x: 960 }, 0.4, { sfx: false }],
    drift(tAct2 + 0.5, tGpt - 0.1, -1),
    [tGpt, { x: 960 }, 0.4, { sfx: false }],
    drift(tGpt + 0.5, tWri - 0.1, 1),
    [tWri, { x: 960 }, 0.4, { sfx: false }],
    drift(tWri + 0.5, s.end, -1),
  ]);
});
