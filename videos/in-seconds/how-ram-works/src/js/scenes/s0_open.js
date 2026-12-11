// 第 01 场（0.00–20.25 s）：开场反差（129 ns vs SSD 112 µs）→ 片名卡 128 → 7200 转机械硬盘 → 实物 DDR5 内存条剖切
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  // 防止第 0 帧镜头错位（pitfalls.md）：在 makeCamera 之前登记归位帧函数
  const hold = s.end - s.start - 0.3;
  const dx = 22;
  let camRef = null;
  F((t) => {
    if (camRef && t < s.start + 0.08) {
      camRef.st.x = 960 + dx / 2; camRef.st.y = 484; camRef.st.z = 1; camRef.st.r = 0;
    }
  });
  const cam = makeCamera(world, 1920, VH);
  camRef = cam;
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const D = window.LAB_DATA;
  const tO1 = T('o1'), tO2 = T('o2'), tOT = T('oT'), tO3 = T('o3'), tO4 = T('o4');

  // ── 顶部水平分隔工程线 ──
  svg('line', { x1: 68, y1: 118, x2: 1852, y2: 118, stroke: C.line, 'stroke-width': 2 }, ov);

  // ════════════════════════════════════════════════════════════════
  // 第一幕（0.05 – 7.55 s）：实时竞速 —— 读字母 'A'，内存 129 ns vs SSD 112 µs
  // ════════════════════════════════════════════════════════════════
  const raceWrap = h('div', 'abs', world); px(raceWrap, 0, 0, 1920, 968);
  const rSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, raceWrap);
  // 左侧目标字节 'A' 实体块
  svg('rect', { x: 84, y: 204, width: 280, height: 320, fill: C.deep, stroke: C.gold, 'stroke-width': 3 }, rSvg);
  svg('rect', { x: 108, y: 228, width: 232, height: 156, fill: C.gold }, rSvg);
  txt(raceWrap, 'inter deep', 'A', 108, 238).style.cssText += ';width:232px;text-align:center;font-size:132px;font-weight:900;line-height:1;';
  txt(raceWrap, 'mono gold', '0x41 · 65', 108, 404).style.cssText += ';width:232px;text-align:center;font-size:28px;font-weight:800;';
  txt(raceWrap, 'mono silk', '01000001', 108, 452).style.cssText += ';width:232px;text-align:center;font-size:32px;font-weight:900;';

  // 右侧两条实测延迟轨道：轨道 1 DDR5 内存；轨道 2 NVMe 固态硬盘
  svg('rect', { x: 420, y: 204, width: 1416, height: 144, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, rSvg);
  svg('rect', { x: 420, y: 380, width: 1416, height: 144, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, rSvg);
  // 内存高速短条（瞬间到达）
  const ramBar = svg('rect', { x: 452, y: 282, width: 0, height: 42, fill: C.gold }, rSvg);
  const ssdBar = svg('rect', { x: 452, y: 458, width: 0, height: 42, fill: C.row, stroke: C.bdr, 'stroke-width': 2 }, rSvg);

  // 底部实时对数刻度标尺
  svg('line', { x1: 452, y1: 590, x2: 1804, y2: 590, stroke: C.bdr, 'stroke-width': 2 }, rSvg);
  [
    [452, '10 ns'], [790, '100 ns'], [1128, '1 µs (1,000 ns)'], [1466, '10 µs'], [1720, '100 µs+'],
  ].forEach(([lx, lb]) => {
    svg('line', { x1: lx, y1: 580, x2: lx, y2: 602, stroke: C.muted, 'stroke-width': 2 }, rSvg);
    txt(raceWrap, 'mono muted', lb, lx, 612).style.fontSize = '24px';
  });

  txt(raceWrap, 'sans gold', '主内存 · DDR5 随机读', 452, 224).style.cssText += ';font-size:32px;font-weight:800;';
  const ramNum = txt(raceWrap, 'inter gold', '0 ns', 860, 272); ramNum.style.cssText += ';font-size:48px;font-weight:900;';

  const ssdTitle = txt(raceWrap, 'sans silk', '同机 NVMe 固态硬盘 · 无缓冲随机读', 452, 400);
  ssdTitle.style.cssText += ';font-size:32px;font-weight:700;';
  const ssdNum = txt(raceWrap, 'inter silk', '112,162 ns（慢 873 倍）', 452, 452);
  ssdNum.style.cssText += ';font-size:40px;font-weight:800;';

  // 实测底部小说明（不复述台词，给硬件型号口径）
  txt(raceWrap, 'mono muted', '同台电脑实测 · DDR5-5600（64 B 随机） vs NVMe SSD（4 KB 无缓冲随机）', 84, 700).style.fontSize = '26px';

  // 开场 0.05s 即在场并立即开始动作
  show(raceWrap, 0.05, { d: 0.28, y: 12 });
  sfx('blip', 0.12, { g: 0.6, p: -0.4 });
  const tRamHit = T('o1', '只');
  fromTo(ramBar, tRamHit - 0.1, { attr: { width: 0 } }, { attr: { width: 376 }, duration: 0.35, ease: 'power3.out' });
  countTo(ramNum, 0, Math.round(D.ram_vs_storage.ram_random_64b_ns), tRamHit - 0.1, 0.5, (v) => `${Math.round(v)} ns`);
  sfx('chime', tRamHit + 0.15, { g: 0.65, p: 0.2 });

  // o2: SSD 条缓慢爬行到 873 倍位置
  const tSsd = T('o2', '固');
  fromTo(ssdBar, tSsd, { attr: { width: 0 } }, { attr: { width: 1300 }, duration: 1.85, ease: 'power2.inOut' });
  show(ssdNum, tSsd + 0.18, { d: 0.32, x: -16 });
  F((t) => {
    const k = clamp((t - tSsd) / 1.85, 0, 1);
    const w = 1300 * ease.io3(k);
    ssdNum.style.left = Math.min(1320, Math.max(468, 468 + w - 420)).toFixed(1) + 'px';
  });
  sfx('thud', T('o2', '慢'), { g: 0.65, p: 0.3 });

  // 7.45 s：竞速画面淡出，让位给片名卡与实体 DDR5 内存条
  hide(raceWrap, tOT - 0.22, { d: 0.25, y: -14 });

  // ════════════════════════════════════════════════════════════════
  // 第二幕（7.7 – 20.25 s）：片名卡 128 + 实物 DDR5 内存条 + 7200 转机械硬盘对照
  // ════════════════════════════════════════════════════════════════
  const tHero = tOT - 0.05;
  const n128 = txt(world, 't-hero gold', '128', 68, 140);
  const hLine1 = txt(world, 'sans silk', '秒了解内存是怎么工作的', 580, 146);
  hLine1.style.cssText += ';font-size:50px;font-weight:800;line-height:1.15;';
  const hLine2 = txt(world, 'sans silk', '以及它<span class="gold">为什么这么快</span>', 580, 216);
  hLine2.style.cssText += ';font-size:66px;font-weight:900;line-height:1.15;';

  slam(n128, tHero, { from: 1.18, d: 0.42 }); sfx('thud', tHero, { g: 0.85, p: -0.35 });
  wipe(hLine1, tHero + 0.16, { dir: 'l', d: 0.36 });
  wipe(hLine2, tHero + 0.32, { dir: 'l', d: 0.4 }); sfx('blip', tHero + 0.34, { g: 0.55, p: 0.2 });

  // 三个实测锚点行（从片名卡后半段起常驻到本场结束）
  const statRule = blk(world, 'bg-line', 580, 316, 1264, 2);
  fromTo(statRule, tHero + 0.55, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.4, ease: 'power3.out' });

  const st1k = txt(world, 'mono muted', "本机实测 · 内存随机读 'A'", 580, 336); st1k.style.fontSize = '26px';
  const st1v = txt(world, 'inter gold', '129 ns', 580, 376); st1v.style.cssText += ';font-size:56px;font-weight:900;';
  const st2k = txt(world, 'mono muted', '同机 NVMe 固态硬盘', 980, 336); st2k.style.fontSize = '26px';
  const st2v = txt(world, 'inter silk', '112,162 ns', 980, 376); st2v.style.cssText += ';font-size:56px;font-weight:800;';
  const st3k = txt(world, 'mono muted', '7200 转机械硬盘半圈下限', 1356, 336); st3k.style.fontSize = '26px';
  const st3v = txt(world, 'inter silk', '4,166,667 ns', 1356, 376); st3v.style.cssText += ';font-size:56px;font-weight:900;';
  const st3u = blk(world, 'bg-warn', 1356, 444, 344, 5);

  show([st1k, st1v], tHero + 0.65, { d: 0.35, y: 12 });
  show([st2k, st2v], tHero + 0.9, { d: 0.35, y: 12 });
  sfx('tick', tHero + 0.92, { g: 0.5, p: 0.1 });

  // o3：机械硬盘旋转盘片实景示意（y=515..930 居中，随后退让给完整 DDR5 内存条）
  const hddWrap = h('div', 'abs', world); px(hddWrap, 68, 502, 1784, 434);
  const hddSvg = svg('svg', { width: 1784, height: 434, viewBox: '0 0 1784 434' }, hddWrap);
  svg('rect', { x: 0, y: 0, width: 1784, height: 434, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, hddSvg);
  // 机械盘片（连续旋转，纯函数由 t 决定）
  const platterG = svg('g', {}, hddSvg);
  svg('circle', { cx: 290, cy: 217, r: 162, fill: C.board, stroke: C.muted, 'stroke-width': 3 }, platterG);
  svg('circle', { cx: 290, cy: 217, r: 112, fill: 'none', stroke: C.line, 'stroke-width': 2 }, platterG);
  svg('circle', { cx: 290, cy: 217, r: 64, fill: 'none', stroke: C.line, 'stroke-width': 2 }, platterG);
  // 目标扇区标红半圈路径
  svg('path', { d: 'M 290,55 A 162,162 0 0 1 290,379', fill: 'none', stroke: C.warn, 'stroke-width': 10 }, platterG);
  svg('rect', { x: 280, y: 66, width: 20, height: 30, fill: C.gold }, platterG);
  svg('circle', { cx: 290, cy: 217, r: 28, fill: C.deep, stroke: C.gold, 'stroke-width': 3 }, platterG);
  // 机械摆臂
  const armG = svg('g', {}, hddSvg);
  svg('line', { x1: 520, y1: 356, x2: 368, y2: 204, stroke: C.silk, 'stroke-width': 10 }, armG);
  svg('circle', { cx: 520, cy: 356, r: 22, fill: C.gold }, armG);
  svg('polygon', { points: '356,192 380,198 370,214', fill: C.warn }, armG);

  txt(hddWrap, 'sans silk', '7200 RPM 机械硬盘 · 物理等待（示意）', 620, 62).style.cssText += ';font-size:38px;font-weight:800;';
  txt(hddWrap, 'sans muted', '转一圈 8.33 ms，等半圈转到磁头下：', 620, 134).style.cssText += ';font-size:30px;';
  txt(hddWrap, 'inter gold', '4.17 ms  =  4,166,667 ns', 620, 198).style.cssText += ';font-size:58px;font-weight:900;';
  txt(hddWrap, 'mono silk', '比内存慢 32,415 倍以上（未计寻道）', 620, 294).style.cssText += ';font-size:28px;';

  F((t) => {
    const ang = ((t - tO3) * 160) % 360;
    platterG.setAttribute('transform', `rotate(${ang.toFixed(1)} 290 217)`);
    const armDeg = Math.sin((t - tO3) * 2.6) * 8;
    armG.setAttribute('transform', `rotate(${armDeg.toFixed(1)} 520 356)`);
  });

  show([st3k, st3v, st3u], tO3, { d: 0.35, y: 12 });
  show(hddWrap, tO3, { d: 0.35, y: 18 });
  sfx('drive', tO3 + 0.1, { g: 0.72, p: -0.3 });
  sfx('thud', T('o3', '四'), { g: 0.65, p: 0.25 });

  // o4：收走机械硬盘，完整实物比例 DDR5 288 针阻焊绿内存条登场并剖开第 3 颗芯片
  hide(hddWrap, tO4 - 0.18, { d: 0.28, y: 16 });

  const dimmWrap = h('div', 'abs', world); px(dimmWrap, 0, 0, 1920, 968);
  const dSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, dimmWrap);
  svg('line', { x1: 68, y1: 486, x2: 1852, y2: 486, stroke: C.line, 'stroke-width': 2 }, dSvg);
  const dimm = buildDimmSVG(dSvg, 130, 582, 1, { cutIdx: 2 });

  // 底部工程尺寸刻度线
  svg('line', { x1: 130, y1: 896, x2: 1790, y2: 896, stroke: C.muted, 'stroke-width': 1.5, 'stroke-dasharray': '6 6' }, dSvg);
  svg('line', { x1: 130, y1: 886, x2: 130, y2: 906, stroke: C.muted, 'stroke-width': 2 }, dSvg);
  svg('line', { x1: 1790, y1: 886, x2: 1790, y2: 906, stroke: C.muted, 'stroke-width': 2 }, dSvg);

  // 第 3 颗剖开芯片引出折线
  const callLine = svg('path', { d: 'M 660,624 L 660,532 L 736,532', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, dSvg);
  const callDot = svg('circle', { cx: 660, cy: 624, r: 7, fill: C.gold }, dSvg);
  const callTxt = txt(dimmWrap, 'mono gold', "颗粒剖切 · 二维阵列（'A' = 01000001）", 752, 514);
  callTxt.style.cssText += ';font-size:26px;font-weight:700;';
  const dimTxt = txt(dimmWrap, 'mono muted', 'JEDEC DDR5 UDIMM · 133.35 mm × 31.25 mm · 288 镀金引脚', 130, 912);
  dimTxt.style.fontSize = '26px';

  show(dimmWrap, tO4 + 0.02, { d: 0.35, y: 20 });
  sfx('blip', tO4 + 0.1, { g: 0.6, p: 0 });
  const tSil = T('o4', '硅');
  revealDraw(callLine, tO4 + 0.3, 0.42);
  show(callDot, tO4 + 0.3, { d: 0.2 });
  wipe(callTxt, tO4 + 0.42, { dir: 'l', d: 0.35 });
  sfx('chime', tSil + 0.15, { g: 0.55, p: 0.1 });

  // 剖开芯片里 8 颗细胞在结尾脉动一次（完整纯函数，任意 seek 可复现）
  F((t) => {
    const litGold = t < tSil || clamp((t - tSil) / 0.6, 0, 1) > 0.3;
    dimm.cutCells.forEach((cell) => {
      if (cell.lit) cell.el.setAttribute('fill', litGold ? C.gold : C.row);
    });
  });
});
