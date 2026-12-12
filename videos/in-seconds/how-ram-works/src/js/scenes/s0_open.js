// 第 01 场（0.00–20.25 s）：
//   第一幕 o1–o2：真实比例尺竞速（内存 129 ns 仅占 2 像素 vs NVMe SSD 112,162 ns 慢 873 倍）
//   第二幕 oT：全屏英雄片名卡 128 + 完整实物 288 针 DDR5 内存条（彻底消除半屏空白）
//   第三幕 o3：片名卡干净退场，全屏呈现 7200 转机械硬盘半圈等待（417 万 ns · 慢 32,415 倍）与三层对照
//   第四幕 o4：全屏居中 DDR5 内存条通电脉冲 → 锁定第 3 颗硅芯片，无缝放大衔接第 02 场
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 18;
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

  const D = window.LAB_DATA;
  const tO1 = T('o1'), tO2 = T('o2'), tOT = T('oT'), tO3 = T('o3'), tO4 = T('o4');

  // ════════════════════════════════════════════════════════════════
  // 第一幕（0.00–7.55 s）：读字母 'A' —— 内存 129 ns vs NVMe SSD 112 µs（真实比例尺震撼对照）
  // ════════════════════════════════════════════════════════════════
  const raceWrap = h('div', 'abs', world); px(raceWrap, 0, 0, 1920, 968);
  const rSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, raceWrap);
  svg('line', { x1: 84, y1: 118, x2: 1836, y2: 118, stroke: C.line, 'stroke-width': 2 }, rSvg);

  // 左上：目标字符 'A' 实体卡
  svg('rect', { x: 84, y: 146, width: 284, height: 356, fill: C.deep, stroke: C.gold, 'stroke-width': 3 }, rSvg);
  svg('rect', { x: 108, y: 170, width: 236, height: 170, fill: C.gold }, rSvg);
  txt(raceWrap, 'inter deep', 'A', 108, 182).style.cssText += ';width:236px;text-align:center;font-size:140px;font-weight:900;line-height:1;';
  txt(raceWrap, 'mono gold', 'ASCII 65 · 0x41', 108, 362).style.cssText += ';width:236px;text-align:center;font-size:26px;font-weight:800;';
  txt(raceWrap, 'mono silk', '01000001', 108, 420).style.cssText += ';width:236px;text-align:center;font-size:34px;font-weight:900;';

  // 右上：两张并排实测读数卡（DDR5 内存 vs NVMe 固态硬盘）
  svg('rect', { x: 404, y: 146, width: 694, height: 356, fill: C.deep, stroke: C.gold, 'stroke-width': 3 }, rSvg);
  svg('rect', { x: 404, y: 146, width: 694, height: 62, fill: C.gold }, rSvg);
  txt(raceWrap, 'sans deep', '主内存 · DDR5 随机读', 432, 160).style.cssText += ';font-size:32px;font-weight:900;';
  const ramNum = txt(raceWrap, 'inter gold', '--- ns', 432, 246);
  ramNum.style.cssText += ';font-size:112px;font-weight:900;line-height:1;';
  const ramSub = txt(raceWrap, 'mono silk', '0.000129 毫秒 · 瞬间返回', 432, 396);
  ramSub.style.cssText += ';font-size:28px;font-weight:700;';
  txt(raceWrap, 'mono muted', '本机 DDR5-5600（64 B 随机实测）', 432, 444).style.fontSize = '25px';

  const ssdCard = h('div', 'abs', raceWrap); px(ssdCard, 1132, 146, 704, 356);
  const scSvg = svg('svg', { width: 704, height: 356, viewBox: '0 0 704 356' }, ssdCard);
  svg('rect', { x: 0, y: 0, width: 704, height: 356, fill: C.deep, stroke: C.warn, 'stroke-width': 3 }, scSvg);
  svg('rect', { x: 0, y: 0, width: 704, height: 62, fill: C.board }, scSvg);
  svg('rect', { x: 0, y: 0, width: 8, height: 62, fill: C.warn }, scSvg);
  txt(ssdCard, 'sans silk', '同机 NVMe 固态硬盘', 28, 14).style.cssText += ';font-size:30px;font-weight:800;';
  const ssdNum = txt(ssdCard, 'inter silk', '112,162 ns', 28, 102);
  ssdNum.style.cssText += ';font-size:96px;font-weight:900;line-height:1;';
  const ssdRatio = txt(ssdCard, 'sans gold', '慢 873 倍（约 0.112 毫秒）', 28, 244);
  ssdRatio.style.cssText += ';font-size:32px;font-weight:900;';
  txt(ssdCard, 'mono muted', '4 KB 无缓冲随机实测', 28, 298).style.fontSize = '25px';

  // 底部全宽：真实线性比例尺（让观众亲眼看见「慢 873 倍」有多悬殊！）
  svg('rect', { x: 84, y: 538, width: 1752, height: 366, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, rSvg);
  txt(raceWrap, 'mono gold', '真实线性比例尺（不压缩坐标）· 同台电脑实测耗时对比', 118, 562).style.cssText += ';font-size:26px;font-weight:800;';

  // 内存真实线性条（129 / 112162 * 1660 = 1.91 px，用 4px 金针标出并拉引线说明）
  svg('rect', { x: 118, y: 632, width: 1684, height: 56, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, rSvg);
  const ramLinear = svg('rect', { x: 118, y: 632, width: 0, height: 56, fill: C.gold }, rSvg);
  const ramNeedleCall = txt(raceWrap, 'mono gold', '◄ 内存 129 ns（真实比例不足 2 像素，占整条 0.11%）', 142, 644);
  ramNeedleCall.style.cssText += ';font-size:26px;font-weight:800;';

  // SSD 真实线性条（铺满整条 1684px！）
  svg('rect', { x: 118, y: 726, width: 1684, height: 68, fill: C.pcb, stroke: C.line, 'stroke-width': 2 }, rSvg);
  const ssdLinear = svg('rect', { x: 118, y: 726, width: 0, height: 68, fill: C.row, stroke: C.warn, 'stroke-width': 2 }, rSvg);
  const ssdBarLbl = txt(raceWrap, 'sans silk', 'NVMe 固态硬盘：112,162 ns（873×）', 146, 742);
  ssdBarLbl.style.cssText += ';font-size:30px;font-weight:900;';

  txt(raceWrap, 'mono muted', '硬件口径：同机 DDR5-5600（03_ram_vs_ssd.c 实测）vs 本地 NVMe SSD（FILE_FLAG_NO_BUFFERING）', 118, 840).style.fontSize = '25px';

  show(raceWrap, 0.04, { d: 0.25, y: 8 });
  sfx('blip', 0.12, { g: 0.6, p: -0.4 });
  const tRamHit = T('o1', '内');
  show(ramSub, tRamHit, { d: 0.25, y: 6 });
  fromTo(ramLinear, tRamHit - 0.05, { attr: { width: 0 } }, { attr: { width: 6 }, duration: 0.25, ease: 'power3.out' });
  countTo(ramNum, 0, Math.round(D.ram_vs_storage.ram_random_64b_ns), tRamHit - 0.05, 0.55, (v) => `${Math.round(v)} ns`);
  sfx('chime', tRamHit + 0.25, { g: 0.68, p: -0.15 });

  // o2：一开句就立刻亮出 SSD 卡并拉满 1684px 真实比例条
  show(ssdCard, tO2 - 0.08, { d: 0.32, x: 20 });
  fromTo(ssdLinear, tO2 + 0.08, { attr: { width: 0 } }, { attr: { width: 1684 }, duration: 1.75, ease: 'power2.inOut' });
  show(ssdBarLbl, tO2 + 0.35, { d: 0.3 });
  sfx('thud', T('o2', '慢'), { g: 0.68, p: 0.3 });

  hide(raceWrap, tOT - 0.22, { d: 0.22, y: -12 });

  // ════════════════════════════════════════════════════════════════
  // 第二幕（7.65–10.15 s）：全屏英雄片名卡 128 + 完整实物 288 针 DDR5 内存条
  // ════════════════════════════════════════════════════════════════
  const titleWrap = h('div', 'abs', world); px(titleWrap, 0, 0, 1920, 968);
  const tSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, titleWrap);
  svg('line', { x1: 84, y1: 118, x2: 1836, y2: 118, stroke: C.line, 'stroke-width': 2 }, tSvg);

  const n128 = txt(titleWrap, 't-hero gold', '128', 84, 152);
  const hLine1 = txt(titleWrap, 'sans silk', '秒了解内存是怎么工作的', 596, 166);
  hLine1.style.cssText += ';font-size:54px;font-weight:800;line-height:1.15;';
  const hLine2 = txt(titleWrap, 'sans silk', '以及它<span class="gold">为什么这么快</span>', 596, 240);
  hLine2.style.cssText += ';font-size:70px;font-weight:900;line-height:1.15;';
  svg('rect', { x: 596, y: 344, width: 1240, height: 3, fill: C.gold }, tSvg);
  txt(titleWrap, 'mono muted', '实测：129 ns vs 112 µs', 596, 372).style.fontSize = '28px';

  // 片名卡下半部完整呈现 288 针阻焊绿 DDR5 内存条（无提前剖切剧透）
  const titleDimm = buildDimmSVG(tSvg, 130, 520, 1, { cutIdx: -1 });
  txt(titleWrap, 'mono muted', 'DDR5 · 288 针 UDIMM', 130, 856).style.fontSize = '26px';

  const tHero = tOT - 0.04;
  show(titleWrap, tHero, { d: 0.22 });
  slam(n128, tHero, { from: 1.14, d: 0.32 }); sfx('thud', tHero, { g: 0.85, p: -0.3 });
  wipe(hLine1, tHero + 0.06, { dir: 'l', d: 0.26 });
  wipe(hLine2, tHero + 0.14, { dir: 'l', d: 0.28 }); sfx('blip', tHero + 0.22, { g: 0.55, p: 0.2 });
  // 2.2 秒片名卡结束后完整退场，绝不滞留压着后两幕！
  hide(titleWrap, tO3 - 0.22, { d: 0.22, y: -14 });

  // ════════════════════════════════════════════════════════════════
  // 第三幕（10.22–15.10 s）：全屏 7200 转机械硬盘物理等待 + 三档延迟全景
  // ════════════════════════════════════════════════════════════════
  const hddWrap = h('div', 'abs', world); px(hddWrap, 0, 0, 1920, 968);
  const hddSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, hddWrap);
  txt(hddWrap, 't-3 silk', '7200 转机械硬盘：<span class="gold">等半圈</span>超四百万纳秒', 84, 112);
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, hddSvg);

  // 左侧大尺寸旋转机械盘片（x=84..748, y=206..896）
  svg('rect', { x: 84, y: 206, width: 664, height: 690, fill: C.deep, stroke: C.bdr, 'stroke-width': 2.5 }, hddSvg);
  txt(hddWrap, 'mono gold', '7200 RPM 机械硬盘 · 物理转动示意', 118, 232).style.cssText += ';font-size:26px;font-weight:800;';

  const platterG = svg('g', {}, hddSvg);
  svg('circle', { cx: 416, cy: 540, r: 224, fill: C.board, stroke: C.muted, 'stroke-width': 3.5 }, platterG);
  svg('circle', { cx: 416, cy: 540, r: 162, fill: 'none', stroke: C.line, 'stroke-width': 2 }, platterG);
  svg('circle', { cx: 416, cy: 540, r: 100, fill: 'none', stroke: C.line, 'stroke-width': 2 }, platterG);
  // 目标扇区标红 180° 半圈等待弧
  svg('path', { d: 'M 416,316 A 224,224 0 0 1 416,764', fill: 'none', stroke: C.warn, 'stroke-width': 12 }, platterG);
  svg('rect', { x: 404, y: 332, width: 24, height: 38, fill: C.gold }, platterG);
  svg('circle', { cx: 416, cy: 540, r: 36, fill: C.deep, stroke: C.gold, 'stroke-width': 3.5 }, platterG);

  const armG = svg('g', {}, hddSvg);
  svg('line', { x1: 688, y1: 724, x2: 502, y2: 534, stroke: C.silk, 'stroke-width': 12 }, armG);
  svg('circle', { cx: 688, cy: 724, r: 26, fill: C.gold }, armG);
  svg('polygon', { points: '488,520 518,528 504,548', fill: C.warn }, armG);
  txt(hddWrap, 'mono muted', '红弧 = 扇区转半圈（180°）到达磁头', 118, 838).style.fontSize = '25px';

  // 右侧：物理耗时算式 + 三档速度阶梯（把 o1 / o2 / o3 串成一条完整因果线）
  svg('rect', { x: 784, y: 206, width: 1052, height: 320, fill: C.deep, stroke: C.warn, 'stroke-width': 2.5 }, hddSvg);
  txt(hddWrap, 'sans silk', '每分钟 7200 转 → 转一圈 8.33 ms，等半圈：', 822, 238).style.cssText += ';font-size:32px;font-weight:700;';
  txt(hddWrap, 'inter gold', '4.17 ms  =  4,166,667 ns', 822, 312).style.cssText += ';font-size:66px;font-weight:900;';
  txt(hddWrap, 'mono silk', '比内存慢 32,415 倍以上（未计寻道）', 822, 424).style.cssText += ';font-size:27px;font-weight:700;';

  // 右下三档速览卡片
  const cmpRows = [
    { name: 'DDR5 主内存（本机实测）', val: '129 ns',       tag: '基准 1×',      col: C.gold, bdr: C.gold },
    { name: 'NVMe 固态硬盘（本机实测）', val: '112,162 ns',  tag: '慢 873×',     col: C.silk, bdr: C.bdr },
    { name: '7200 转机械硬盘（半圈下限）', val: '4,166,667 ns', tag: '慢 32,415×', col: C.silk, bdr: C.warn },
  ];
  cmpRows.forEach((r, idx) => {
    const ry = 556 + idx * 116;
    svg('rect', { x: 784, y: ry, width: 1052, height: 96, fill: C.deep, stroke: r.bdr, 'stroke-width': idx === 2 ? 3 : 2 }, hddSvg);
    svg('rect', { x: 784, y: ry, width: 8, height: 96, fill: idx === 2 ? C.warn : (idx === 0 ? C.gold : C.row) }, hddSvg);
    txt(hddWrap, 'sans silk', r.name, 818, ry + 30).style.cssText += ';font-size:28px;font-weight:700;';
    txt(hddWrap, 'inter ' + (idx === 0 ? 'gold' : 'silk'), r.val, 1296, ry + 22).style.cssText += ';font-size:40px;font-weight:900;';
    txt(hddWrap, 'mono ' + (idx === 0 ? 'gold' : 'muted'), r.tag, 1630, ry + 30).style.cssText += ';font-size:26px;font-weight:800;';
  });

  show(hddWrap, tO3 - 0.05, { d: 0.3, y: 12 });
  sfx('drive', tO3 + 0.08, { g: 0.72, p: -0.3 });
  sfx('thud', T('o3', '四'), { g: 0.68, p: 0.25 });
  hide(hddWrap, tO4 - 0.20, { d: 0.22, y: -12 });

  // ════════════════════════════════════════════════════════════════
  // 第四幕（15.20–20.25 s）：全屏居中 DDR5 内存条 —— 无转动件，通电即达，锁定单颗硅芯片衔接下一场
  // ════════════════════════════════════════════════════════════════
  const dimmWrap = h('div', 'abs', world); px(dimmWrap, 0, 0, 1920, 968);
  const dSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, dimmWrap);
  txt(dimmWrap, 't-3 silk', '内存条无转动部件，全靠<span class="gold">通电硅芯片</span>', 84, 112);
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, dSvg);

  // 居中放大展示实物比例 DDR5 UDIMM
  const dimm = buildDimmSVG(dSvg, 130, 344, 1, { cutIdx: 2 });
  // 第 3 颗硅芯片的放大框（精确对称套住 Chip #2: x=584,y=386,w=152,h=176）
  const zoomFrame = svg('rect', { x: 576, y: 378, width: 168, height: 192, fill: 'none', stroke: C.gold, 'stroke-width': 4, opacity: 0 }, dSvg);
  const callLine = svg('path', { d: 'M 660,378 L 660,272 L 742,272', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, dSvg);
  const callDot = svg('circle', { cx: 660, cy: 378, r: 7, fill: C.gold }, dSvg);
  const callTxt = txt(dimmWrap, 'mono gold', '单颗硅芯片 → 即将放大内部阵列', 760, 254);
  callTxt.style.cssText += ';font-size:28px;font-weight:800;';

  // 底部说明条：把物理形态与纯电特性交代清楚
  svg('rect', { x: 130, y: 716, width: 1660, height: 150, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, dSvg);
  txt(dimmWrap, 'sans silk', '8 颗硅芯片直连金手指：无马达、无磁头', 166, 744).style.cssText += ';font-size:32px;font-weight:800;';
  txt(dimmWrap, 'mono muted', 'JEDEC DDR5 · 133.35×31.25 mm · 288 针', 166, 806).style.fontSize = '26px';

  show(dimmWrap, tO4 - 0.04, { d: 0.3, y: 12 });
  sfx('blip', tO4 + 0.08, { g: 0.62, p: 0 });
  const tSil = T('o4', '硅');
  revealDraw(callLine, tO4 + 0.25, 0.4);
  show(callDot, tO4 + 0.25, { d: 0.2 });
  wipe(callTxt, tO4 + 0.3, { dir: 'l', d: 0.32 });
  sfx('chime', tSil + 0.1, { g: 0.6, p: 0.15 });

  // ── 纯函数连续动效（全分支由 t 唯一决定）──
  F((t) => {
    // 片名卡金手指扫描高光
    const tSweep = Math.floor(Math.max(0, t - tOT) * 38) % 90;
    titleDimm.pins.forEach((p, idx) => {
      p.setAttribute('fill', Math.abs(idx - tSweep) < 4 ? C.silk : C.gold);
    });

    // 机械盘片旋转 + 摆臂轻晃
    const ang = (Math.max(0, t - tO3) * 165) % 360;
    platterG.setAttribute('transform', `rotate(${ang.toFixed(1)} 416 540)`);
    const armDeg = Math.sin(Math.max(0, t - tO3) * 2.8) * 7;
    armG.setAttribute('transform', `rotate(${armDeg.toFixed(1)} 688 724)`);

    // 第 4 幕：8 颗硅芯片依次通电波纹 + 末段锁定第 3 颗芯片准备放大
    const chipWave = Math.floor(Math.max(0, t - tO4) * 4.5) % 8;
    const locked = t >= tSil - 0.2;
    zoomFrame.setAttribute('opacity', locked ? '1' : '0');
    dimm.chips.forEach((ch, idx) => {
      if (idx === 2) {
        ch.rect.setAttribute('stroke', locked ? C.silk : C.gold);
        ch.rect.setAttribute('stroke-width', locked ? '4' : '3');
      } else {
        const hi = !locked && idx === chipWave;
        ch.rect.setAttribute('stroke', hi ? C.gold : C.bdr);
        ch.rect.setAttribute('stroke-width', hi ? '3' : '2');
      }
    });
    const litGold = t < tSil || clamp((t - tSil) / 0.5, 0, 1) > 0.25;
    dimm.cutCells.forEach((cell) => {
      if (cell.lit) cell.el.setAttribute('fill', litGold ? C.gold : C.row);
    });
  });
});
