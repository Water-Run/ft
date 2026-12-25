// 01 核心（第二幕）：逆向模式 REA 6.9.0 → 7.2.0（4 次更新）+ 随包 Kuna 1.1000 + Seep（345 篇）& PayloadsAllTheThings（144 篇 + 24 主题）。
scene('reverse_kb', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'rev');

  // ── 顶部：时间链条 4（REA 逆向引擎演进链）──
  const reaNodes = [
    { ver: 'REA 6.9.0', sub: '11-23 · 255 工具', t: T('k1') + 0.2 },
    { ver: 'REA 6.10.1', sub: '11-29 · 263 工具', t: T('k2') - 0.15 },
    { ver: 'REA 7.0.0', sub: '12-07 · 274 工具', t: T('k2') + 0.75, star: true, tag: '随包 Kuna 1.1000' },
    { ver: 'REA 7.1.0', sub: '12-16 · 285 工具', t: T('k2') + 1.55 },
    { ver: 'REA 7.2.0', sub: '12-19 · 288 工具', t: Tend('k2') - 0.15, star: true },
  ];
  const reaChain = makeChain(world, {
    x: 84, y: 66, w: 1752, h: 350,
    title: '逆向模式引擎演进链 · REA',
    badge: '4 次更新 · 工具数 <span class="rcnt" style="font-variant-numeric:tabular-nums">255</span> → 288',
    icon: 'code',
    color: MC.rev,
    dark: false,
    padX: 120,
    railY: 144,
    nodeW: 210,
    nodes: reaNodes,
  });
  rise3d(reaChain.el, s.start + 0.08, { rx: 14, z: 300, y: 24, d: 0.7 });
  countTo(reaChain.badge.querySelector('.rcnt'), 255, 288, T('k2') - 0.1, Math.max(1.2, Tend('k2') - T('k2') + 0.1));

  // ── k3：随包 Kuna 1.1000 反编译器 3D 深色卡片 ──
  const kunaCard = h('div', 'slab', world);
  px(kunaCard, 180, 456, 1560, 424);
  kunaCard.dataset.name = '随包 Kuna 反编译器卡';
  css(kunaCard, { padding: '32px 42px', display: 'grid', gridTemplateColumns: '1.05fr 1fr', gap: '36px', alignItems: 'center' });
  kunaCard.innerHTML =
    `<div>` +
      `<div style="display:flex;align-items:center;gap:14px">` +
        `<span style="padding:6px 16px;border-radius:10px;background:#15803D;color:#fff;font:800 24px Inter">KUNA 1.1000</span>` +
        `<span class="chip" style="background:rgba(255,255,255,.12);color:#cbd5e1">Apache-2.0 · 桌面版随包内置</span>` +
      `</div>` +
      `<div style="font:800 38px/1.25 Sans SC;margin-top:20px;color:#ffffff">开箱直接反编译，免配 Java / Ghidra</div>` +
      `<div style="font:500 24px/1.6 Sans SC;color:#b8c2d4;margin-top:14px">支持 x86-64 PE、ELF（x86-64 / AArch64 / ARM）与单架构 Mach-O；每个逆向会话独占分析进程，仍可按需外接 Ghidra / IDA / Hopper。</div>` +
    `</div>` +
    `<div class="kcode" style="background:#070a10;border:1px solid rgba(74,222,128,.28);border-radius:16px;padding:20px 24px;font:500 23px/1.58 Mono;color:#cbd5e1;display:flex;flex-direction:column;gap:2px">` +
      `<div class="kl" style="color:#4ade80">// Kuna 1.1000 · Decompiled Output</div>` +
      `<div class="kl"><span style="color:#93c5fd">int32_t</span> verify_hdr(<span style="color:#93c5fd">uint8_t</span> *buf) {</div>` +
      `<div class="kl">&nbsp;&nbsp;<span style="color:#c084fc">if</span> (*(uint32_t*)buf != <span style="color:#fbbf24">0x464C457F</span>)</div>` +
      `<div class="kl">&nbsp;&nbsp;&nbsp;&nbsp;<span style="color:#c084fc">return</span> -1;</div>` +
      `<div class="kl">&nbsp;&nbsp;<span style="color:#c084fc">return</span> crc32_check(buf + 16, 48);</div>` +
      `<div class="kl">}</div>` +
    `</div>`;
  rise3d(kunaCard, T('k3') - 0.35, { rx: 18, z: 360, y: 34, d: 0.72 });
  [...kunaCard.querySelectorAll('.kl')].forEach((ln, i) => {
    fadeIn(ln, T('k3') + 0.2 + i * 0.28, { x: -12, d: 0.28 });
  });
  sfx('chime', T('k3', 'Kuna'), { g: 0.6 });

  // ── k4–k5b：Kuna 退入景深，紧接着分两拍升起两大内置离线知识库卡片（照 about.webp 卡片风格）──
  const tKb = T('k4') - 0.25;
  sink3d(kunaCard, tKb, { d: 0.38 });

  // 左卡：逆向模式 Seep-Reverse-Lab（345 篇）
  const seep = h('div', 'card3d', world);
  px(seep, 84, 456, 854, 434);
  seep.dataset.name = 'Seep 逆向知识库卡';
  css(seep, { padding: '32px 38px', borderTop: `7px solid ${MC.rev}`, display: 'flex', flexDirection: 'column', gap: '16px' });
  seep.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<span class="chip" style="background:#dcfce7;color:#15803D;font-weight:700">${icon('code')} 逆向模式 · 离线知识库</span>` +
      `<span class="mono" style="font-size:22px;color:#525863">8d28320793ed</span>` +
    `</div>` +
    `<div style="font:800 42px/1.15 Inter;color:var(--ink)">Seep-Reverse-Lab</div>` +
    `<div style="display:flex;align-items:baseline;gap:12px"><span class="sc-n" style="font:800 62px/1 Inter;color:#15803D;font-variant-numeric:tabular-nums">0</span><span style="font:600 26px Sans SC;color:#525863">篇随包逆向参考文本</span></div>` +
    `<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px">` +
      `<span class="chip" style="font-weight:600">知识库 294 篇</span>` +
      `<span class="chip" style="font-weight:600">softseep 10 篇</span>` +
      `<span class="chip" style="font-weight:600">exe-reverse 41 篇</span>` +
    `</div>` +
    `<div style="font:500 22px Sans SC;color:#525863;margin-top:auto">通过 kb_search / kb_read 离线检索，支持长文分段续读</div>`;

  // 右卡：网安模式 PayloadsAllTheThings（144 篇 + 24 主题）
  const patt = h('div', 'card3d', world);
  px(patt, 982, 456, 854, 434);
  patt.dataset.name = 'PayloadsAllTheThings 网安知识库卡';
  css(patt, { padding: '32px 38px', borderTop: `7px solid ${MC.sec}`, display: 'flex', flexDirection: 'column', gap: '16px' });
  patt.innerHTML =
    `<div style="display:flex;align-items:center;justify-content:space-between">` +
      `<span class="chip" style="background:#fee2e2;color:#991b1b;font-weight:700">${icon('shield')} 网安模式 · 离线知识库</span>` +
      `<span class="mono" style="font-size:22px;color:#525863">22a2a5f0a301 · MIT</span>` +
    `</div>` +
    `<div style="font:800 42px/1.15 Inter;color:var(--ink)">PayloadsAllTheThings</div>` +
    `<div style="display:flex;align-items:baseline;gap:12px"><span class="pt-n" style="font:800 62px/1 Inter;color:#DC2626;font-variant-numeric:tabular-nums">0</span><span style="font:600 26px Sans SC;color:#525863">篇全量文档 + <b>24</b> 主题防御摘编</span></div>` +
    `<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:6px">` +
      `<span class="chip" style="font-weight:600">专题 104 篇</span>` +
      `<span class="chip" style="font-weight:600">方法论 33 篇</span>` +
      `<span class="chip" style="font-weight:600">总览 7 篇</span>` +
    `</div>` +
    `<div style="font:500 22px Sans SC;color:#525863;margin-top:auto">内置离线修复验收清单，收录期脱敏，Windows Defender 0 威胁</div>`;

  rise3d(seep, tKb + 0.44, { rx: 16, ry: 8, z: 320, y: 28, d: 0.65 });
  countTo(seep.querySelector('.sc-n'), 0, 345, T('k4', '两') - 0.1, Math.max(1.2, Tend('k5') - T('k4', '两')));
  sfx('pop', T('k5'), { g: 0.7, p: -0.35 });
  rise3d(patt, T('k4', '两') - 0.15, { rx: 16, ry: -8, z: 320, y: 28, d: 0.65 });
  countTo(patt.querySelector('.pt-n'), 0, 144, T('k5b') - 0.25, Math.max(1.1, Tend('k5b') - T('k5b')));
  sfx('pop', T('k5b'), { g: 0.7, p: 0.35 });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(s.start + 0.2, s.end, 1),
  ]);
});
