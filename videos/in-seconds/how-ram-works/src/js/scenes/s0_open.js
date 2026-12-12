// 第 01 场（0.00–20.25 s）：去 PPT 化全物理模拟开场
//   第一幕 o1–o2（0.0–7.6s）：CPU ⇄ DDR5 内存条（疯狂完成 873 次金色往返）vs CPU ⇄ NVMe 固态硬盘（艰难爬完第 1 次）实时电路竞速！
//   第二幕 oT（7.65–10.15s）：片名卡 128 + 动态铜箔描线 + 288 针 DDR5 金手指电涌流光
//   第三幕 o3（10.2–15.1s）：7200 转机械硬盘物理转动寻道 + 实时纳秒秒表 vs 内存同步狂跑 32,415 次
//   第四幕 o4（15.2–20.25s）：居中 DDR5 内存条 288 针电流涌入 8 颗硅芯片 → 锁定第 3 颗芯片放大衔接第 02 场
scene('open', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.3;
  const dx = 16;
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
  // 第一幕（0.00–7.55 s）：实时硬件电路竞速 —— CPU 读字母 'A'，内存 vs NVMe SSD
  // ════════════════════════════════════════════════════════════════
  const raceWrap = h('div', 'abs', world); px(raceWrap, 0, 0, 1920, 968);
  const rSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, raceWrap);
  svg('line', { x1: 84, y1: 118, x2: 1836, y2: 118, stroke: C.line, 'stroke-width': 2 }, rSvg);

  // 左侧真实 LGA CPU 芯片封装（四周镀金焊盘 + Pin-1 定位切角 + 阶梯式 IHS 金属顶盖）
  buildCpuPackage(rSvg, 84, 156, 280, 708, { padStep: 24 });
  const cpuCoreBox = svg('rect', { x: 118, y: 310, width: 212, height: 210, fill: C.chip, stroke: C.gold, 'stroke-width': 3 }, rSvg);
  const cpuPulseRing = svg('rect', { x: 132, y: 324, width: 184, height: 182, fill: 'none', stroke: C.gold, 'stroke-width': 2, opacity: 0.4 }, rSvg);
  txt(raceWrap, 'inter gold', 'CPU', 114, 214).style.cssText += ';width:220px;text-align:center;font-size:64px;font-weight:900;';
  txt(raceWrap, 'sans muted', '读取目标字符', 114, 336).style.cssText += ';width:220px;text-align:center;font-size:25px;font-weight:700;';
  txt(raceWrap, 'inter gold', 'A', 114, 372).style.cssText += ';width:220px;text-align:center;font-size:112px;font-weight:900;line-height:1;';
  txt(raceWrap, 'mono silk', '01000001', 114, 548).style.cssText += ';width:220px;text-align:center;font-size:30px;font-weight:900;';
  txt(raceWrap, 'sans muted', 'ASCII 65 · 8 位', 114, 594).style.cssText += ';width:220px;text-align:center;font-size:24px;';
  const cpuReturnBadge = txt(raceWrap, 'mono gold', '已收到 A!', 114, 710);
  cpuReturnBadge.style.cssText += ';width:220px;text-align:center;font-size:30px;font-weight:900;border:2px solid #E5A93B;padding:8px 0;background:#153B2B;';

  // ── 赛道 1（上半部 y=156..492）：CPU ⇄ 实物 DDR5 内存条（极速往返电脉冲 + 873 次实时累加！）──
  svg('rect', { x: 404, y: 156, width: 1432, height: 336, fill: C.deep, stroke: C.gold, 'stroke-width': 2.5 }, rSvg);
  txt(raceWrap, 'sans gold', '赛道 ① 主内存（DDR5 内存条）', 436, 174).style.cssText += ';font-size:30px;font-weight:900;';
  const ramLatencyLbl = txt(raceWrap, 'inter gold', '129 纳秒', 936, 168);
  ramLatencyLbl.style.cssText += ';font-size:40px;font-weight:900;';
  const ramTripsLbl = txt(raceWrap, 'mono silk', '往返完成：1 次', 1438, 178);
  ramTripsLbl.style.cssText += ';font-size:28px;font-weight:800;';

  // 上行发地址线（y=292）与下行回传 'A' 数据线（y=364），连接 CPU(364) ↔ DDR5 内存条(1220)
  svg('line', { x1: 364, y1: 292, x2: 1218, y2: 292, stroke: C.bdr, 'stroke-width': 6 }, rSvg);
  svg('line', { x1: 364, y1: 292, x2: 1218, y2: 292, stroke: C.gold, 'stroke-width': 2 }, rSvg);
  svg('line', { x1: 364, y1: 364, x2: 1218, y2: 364, stroke: C.bdr, 'stroke-width': 6 }, rSvg);
  svg('line', { x1: 364, y1: 364, x2: 1218, y2: 364, stroke: C.gold, 'stroke-width': 2 }, rSvg);
  txt(raceWrap, 'sans muted', '发出请求 →', 436, 248).style.fontSize = '24px';
  txt(raceWrap, 'sans gold', '← 秒回字母 A（电信号直达）', 436, 384).style.cssText += ';font-size:24px;font-weight:700;';

  // 内存赛道上的多组极速往返金色数据包（持续穿梭！）
  const ramReqDots = [0, 1, 2].map(() => svg('rect', { x: 380, y: 280, width: 64, height: 24, fill: C.gold }, rSvg));
  const ramRetDots = [0, 1, 2].map(() => svg('rect', { x: 1120, y: 352, width: 64, height: 24, fill: C.silk }, rSvg));
  // 右端小型实物 DDR5 内存条（scale=0.34 → 564×101）
  const miniRam = buildDimmSVG(rSvg, 1226, 272, 0.34, { cutIdx: 2 });
  // 内存高速进度脉冲条（底部，每完成一次就闪烁拉满）
  svg('rect', { x: 436, y: 440, width: 1368, height: 24, fill: C.pcb, stroke: C.line, 'stroke-width': 1.5 }, rSvg);
  const ramMeterFill = svg('rect', { x: 436, y: 440, width: 1368, height: 24, fill: C.gold }, rSvg);

  // ── 赛道 2（下半部 y=524..864）：CPU ⇄ 实物 NVMe M.2 固态硬盘（艰难爬完 1 次，慢 873 倍！）──
  const ssdTrackG = h('div', 'abs', raceWrap); px(ssdTrackG, 404, 524, 1432, 340);
  const stSvg = svg('svg', { width: 1432, height: 340, viewBox: '0 0 1432 340' }, ssdTrackG);
  svg('rect', { x: 0, y: 0, width: 1432, height: 340, fill: C.deep, stroke: C.warn, 'stroke-width': 2.5 }, stSvg);
  txt(ssdTrackG, 'sans silk', '赛道 ② 固态硬盘（SSD）', 32, 18).style.cssText += ';font-size:30px;font-weight:900;';
  const ssdLatencyLbl = txt(ssdTrackG, 'inter silk', '112,162 纳秒', 506, 14);
  ssdLatencyLbl.style.cssText += ';font-size:40px;font-weight:900;';
  const ssdTripsLbl = txt(ssdTrackG, 'mono gold', '慢 873 倍 · 第 1 次读取中', 996, 22);
  ssdTripsLbl.style.cssText += ';font-size:27px;font-weight:800;';

  // 慢速 PCIe/NVMe 请求与排队链路
  svg('line', { x1: 0, y1: 140, x2: 816, y2: 140, stroke: C.bdr, 'stroke-width': 6 }, stSvg);
  svg('line', { x1: 0, y1: 212, x2: 816, y2: 212, stroke: C.bdr, 'stroke-width': 6 }, stSvg);
  txt(ssdTrackG, 'sans muted', '主控队列 → 映射 → 读闪存 →', 32, 96).style.fontSize = '24px';
  txt(ssdTrackG, 'sans muted', '← 等待返回（同机实测）', 32, 230).style.fontSize = '24px';

  // 缓慢爬行的单个固态硬盘请求包 + 真实 M.2 2280 SSD 外形（M-key 防呆缺口 + 右侧半圆螺丝缺口！）
  const ssdPacket = svg('rect', { x: 14, y: 128, width: 78, height: 24, fill: C.warn }, stSvg);
  const m2 = buildM2Ssd(stSvg, 822, 104, 564, 138);
  const ssdCtrl = m2.ctrl, ssdNand1 = m2.nand1;
  txt(ssdTrackG, 'sans silk', '主控', 876, 158).style.cssText += ';width:96px;text-align:center;font-size:24px;font-weight:700;';
  txt(ssdTrackG, 'sans muted', '闪存颗粒', 1034, 158).style.cssText += ';width:152px;text-align:center;font-size:24px;font-weight:700;';
  txt(ssdTrackG, 'sans muted', '闪存颗粒', 1202, 158).style.cssText += ';width:152px;text-align:center;font-size:24px;font-weight:700;';

  // 底部 SSD 真实进度条（从 0 缓慢爬到 100%）
  svg('rect', { x: 32, y: 288, width: 1368, height: 24, fill: C.pcb, stroke: C.line, 'stroke-width': 1.5 }, stSvg);
  const ssdMeterFill = svg('rect', { x: 32, y: 288, width: 0, height: 24, fill: C.warn }, stSvg);

  show(raceWrap, 0.04, { d: 0.25 });
  sfx('blip', 0.12, { g: 0.6, p: -0.4 });
  const tRamHit = T('o1', '内');
  sfx('chime', tRamHit + 0.15, { g: 0.68, p: -0.15 });
  show(ssdTrackG, tO2 - 0.12, { d: 0.3, y: 16 });
  sfx('thud', T('o2', '慢'), { g: 0.68, p: 0.3 });
  hide(raceWrap, tOT - 0.22, { d: 0.22, y: -12 });

  // ════════════════════════════════════════════════════════════════
  // 第二幕（7.65–10.15 s）：动态片名卡 128 + 实时描线铜箔 + 288 针流光内存条
  // ════════════════════════════════════════════════════════════════
  const titleWrap = h('div', 'abs', world); px(titleWrap, 0, 0, 1920, 968);
  const tSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, titleWrap);
  svg('line', { x1: 84, y1: 118, x2: 1836, y2: 118, stroke: C.line, 'stroke-width': 2 }, tSvg);

  const n128 = txt(titleWrap, 't-hero gold', '128', 84, 152);
  const hLine1 = txt(titleWrap, 'sans silk', '秒了解内存是怎么工作的', 596, 166);
  hLine1.style.cssText += ';font-size:54px;font-weight:800;line-height:1.15;';
  const hLine2 = txt(titleWrap, 'sans silk', '以及它<span class="gold">为什么这么快</span>', 596, 240);
  hLine2.style.cssText += ';font-size:70px;font-weight:900;line-height:1.15;';
  const tTrace = svg('path', { d: 'M 596,356 L 1824,356 L 1824,474 L 960,474 L 960,518', fill: 'none', stroke: C.gold, 'stroke-width': 3.5 }, tSvg);
  txt(titleWrap, 'sans muted', '129 纳秒 vs 慢 873 倍', 596, 384).style.fontSize = '27px';

  const titleDimm = buildDimmSVG(tSvg, 130, 520, 1, { cutIdx: -1 });
  txt(titleWrap, 'sans muted', 'DDR5 · 288 根金手指', 130, 856).style.fontSize = '26px';

  const tHero = tOT - 0.04;
  show(titleWrap, tHero, { d: 0.22 });
  slam(n128, tHero, { from: 1.14, d: 0.32 }); sfx('thud', tHero, { g: 0.85, p: -0.3 });
  wipe(hLine1, tHero + 0.06, { dir: 'l', d: 0.26 });
  wipe(hLine2, tHero + 0.14, { dir: 'l', d: 0.28 }); sfx('blip', tHero + 0.22, { g: 0.55, p: 0.2 });
  revealDraw(tTrace, tHero + 0.1, 0.7);
  hide(titleWrap, tO3 - 0.22, { d: 0.22, y: -14 });

  // ════════════════════════════════════════════════════════════════
  // 第三幕（10.22–15.10 s）：7200 转机械硬盘物理转动寻道 + 实时纳秒秒表 vs 内存狂跑 32,415 次
  // ════════════════════════════════════════════════════════════════
  const hddWrap = h('div', 'abs', world); px(hddWrap, 0, 0, 1920, 968);
  const hddSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, hddWrap);
  txt(hddWrap, 't-3 silk', '7200 转机械硬盘：<span class="gold">等半圈</span>超四百万纳秒', 84, 112);
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, hddSvg);

  // 左侧真实 3.5 寸机械硬盘外腔 + 四角螺孔 + 音圈马达(VCM)磁体 + 锥形寻道摆臂
  const hddMech = buildHddChassis(hddSvg, 84, 206, 664, 690, 396, 540, 212);
  const platterG = hddMech.platterG, armG = hddMech.armG;
  txt(hddWrap, 'sans gold', '7200 转机械硬盘 · 内部结构', 132, 230).style.cssText += ';font-size:25px;font-weight:800;';
  txt(hddWrap, 'sans muted', '红弧 = 等盘片转半圈（180°）才能读到', 132, 838).style.fontSize = '25px';

  // 右上：实时跳动纳秒秒表 + 动态旋转进度条
  svg('rect', { x: 784, y: 206, width: 1052, height: 320, fill: C.deep, stroke: C.warn, 'stroke-width': 2.5 }, hddSvg);
  txt(hddWrap, 'sans silk', '盘片每分钟转 7200 圈，光等它转半圈就要：', 822, 236).style.cssText += ';font-size:32px;font-weight:700;';
  const hddWatch = txt(hddWrap, 'inter gold', '4,166,667 纳秒', 822, 304);
  hddWatch.style.cssText += ';font-size:66px;font-weight:900;';
  txt(hddWrap, 'sans silk', '（约 4.17 毫秒）', 1420, 340).style.fontSize = '28px';
  // 实时等待进度条（伴随盘片转动推进）
  svg('rect', { x: 822, y: 422, width: 974, height: 28, fill: C.pcb, stroke: C.line, 'stroke-width': 1.5 }, hddSvg);
  const hddProgFill = svg('rect', { x: 822, y: 422, width: 0, height: 28, fill: C.warn }, hddSvg);
  const hddRamRuns = txt(hddWrap, 'sans gold', '等这一半圈的工夫，内存已能读完 32,415 次！', 822, 466);
  hddRamRuns.style.cssText += ';font-size:27px;font-weight:800;';

  // 右下：三档速度实时脉冲对比轨（全部统一用「纳秒」，小白一眼看懂差距！）
  const laneSpecs = [
    { name: '主内存（DDR5）', val: '129 纳秒',    col: C.gold, bdr: C.gold, spd: 3.4 },
    { name: '固态硬盘（SSD）', val: '11.2 万纳秒', col: C.row,  bdr: C.bdr,  spd: 0.42 },
    { name: '机械硬盘（转半圈）', val: '417 万纳秒', col: C.warn, bdr: C.warn, spd: 0.14 },
  ];
  const hddLanes = [];
  laneSpecs.forEach((r, idx) => {
    const ry = 556 + idx * 116;
    svg('rect', { x: 784, y: ry, width: 1052, height: 96, fill: C.deep, stroke: r.bdr, 'stroke-width': idx === 2 ? 3 : 2 }, hddSvg);
    txt(hddWrap, 'sans silk', r.name, 816, ry + 14).style.cssText += ';font-size:26px;font-weight:800;';
    txt(hddWrap, 'inter ' + (idx === 0 ? 'gold' : 'silk'), r.val, 1534, ry + 24).style.cssText += ';font-size:34px;font-weight:900;';
    svg('rect', { x: 816, y: ry + 56, width: 694, height: 22, fill: C.pcb, stroke: C.line, 'stroke-width': 1 }, hddSvg);
    const runner = svg('rect', { x: 816, y: ry + 56, width: idx === 0 ? 120 : 68, height: 22, fill: r.col }, hddSvg);
    hddLanes.push({ runner, spd: r.spd, w: idx === 0 ? 120 : 68 });
  });

  show(hddWrap, tO3 - 0.05, { d: 0.3, y: 12 });
  sfx('drive', tO3 + 0.08, { g: 0.72, p: -0.3 });
  sfx('thud', T('o3', '四'), { g: 0.68, p: 0.25 });
  hide(hddWrap, tO4 - 0.20, { d: 0.22, y: -12 });

  // ════════════════════════════════════════════════════════════════
  // 第四幕（15.20–20.25 s）：全屏 DDR5 内存条 288 针电流涌入 8 颗硅芯片 → 放大锁定第 3 颗芯片
  // ════════════════════════════════════════════════════════════════
  const dimmWrap = h('div', 'abs', world); px(dimmWrap, 0, 0, 1920, 968);
  const dSvg = svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, dimmWrap);
  txt(dimmWrap, 't-3 silk', '内存条无转动部件，全靠<span class="gold">通电硅芯片</span>', 84, 112);
  svg('line', { x1: 84, y1: 176, x2: 1836, y2: 176, stroke: C.line, 'stroke-width': 2 }, dSvg);

  const dimm = buildDimmSVG(dSvg, 130, 344, 1, { cutIdx: 2 });
  // 8 道从底部金手指冲向 8 颗硅芯片的实时电流光弹！
  const pinPulses = [];
  for (let k = 0; k < 8; k++) {
    const cx = 130 + 62 + k * 196 + 76;
    pinPulses.push(svg('rect', { x: cx - 8, y: 610, width: 16, height: 28, fill: C.silk, opacity: 0 }, dSvg));
  }
  const zoomFrame = svg('rect', { x: 576, y: 378, width: 168, height: 192, fill: 'none', stroke: C.gold, 'stroke-width': 4, opacity: 0 }, dSvg);
  const callLine = svg('path', { d: 'M 660,378 L 660,272 L 742,272', fill: 'none', stroke: C.gold, 'stroke-width': 3 }, dSvg);
  const callDot = svg('circle', { cx: 660, cy: 378, r: 7, fill: C.gold }, dSvg);
  const callTxt = txt(dimmWrap, 'sans gold', '单颗黑色硅芯片 → 放大看内部！', 760, 254);
  callTxt.style.cssText += ';font-size:28px;font-weight:800;';

  svg('rect', { x: 130, y: 716, width: 1660, height: 150, fill: C.deep, stroke: C.bdr, 'stroke-width': 2 }, dSvg);
  txt(dimmWrap, 'sans silk', '8 颗硅芯片直连金手指：无马达、无转盘', 166, 744).style.cssText += ';font-size:32px;font-weight:800;';
  txt(dimmWrap, 'sans muted', '288 根金手指将电信号直达芯片', 166, 806).style.fontSize = '26px';

  show(dimmWrap, tO4 - 0.04, { d: 0.3, y: 12 });
  sfx('blip', tO4 + 0.08, { g: 0.62, p: 0 });
  const tSil = T('o4', '硅');
  revealDraw(callLine, tO4 + 0.25, 0.4);
  show(callDot, tO4 + 0.25, { d: 0.2 });
  wipe(callTxt, tO4 + 0.3, { dir: 'l', d: 0.32 });
  sfx('chime', tSil + 0.1, { g: 0.6, p: 0.15 });

  // ── 纯函数连续物理模拟驱动（全分支由 t 唯一决定）──
  F((t) => {
    // 1. 第一幕：CPU ⇄ DDR5 平滑往返（873 次） vs CPU ⇄ SSD 苦爬第 1 次（平滑无频闪）
    const dt1 = Math.max(0, t - 0.1);
    const ramSpd = t >= tO2 ? 1.55 : 1.05;
    ramReqDots.forEach((d, idx) => {
      const u = (dt1 * ramSpd + idx * 0.33) % 1;
      d.setAttribute('x', (364 + u * 786).toFixed(1));
      d.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 3.0, 0, 1).toFixed(2));
    });
    ramRetDots.forEach((d, idx) => {
      const u = (dt1 * ramSpd + idx * 0.33 + 0.16) % 1;
      d.setAttribute('x', (1150 - u * 786).toFixed(1));
      d.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 3.0, 0, 1).toFixed(2));
    });
    // CPU 核心框平滑呼吸光（避免高频硬闪烁）
    const pulseGlow = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(dt1 * 4.5));
    cpuPulseRing.setAttribute('opacity', pulseGlow.toFixed(2));
    cpuCoreBox.setAttribute('stroke', C.gold);
    ramMeterFill.setAttribute('width', (1368 * (0.92 + 0.06 * Math.sin(dt1 * 3.8))).toFixed(1));

    // 往返次数计数（在 o2 期间从 12 次顺滑飙升到 873 次，与下方 SSD 仅完成 1 次形成强烈反差）
    const ssdK = clamp((t - tO2) / 2.6, 0, 1);
    const trips = t < tO2
      ? Math.max(1, Math.min(24, Math.floor(dt1 * 6)))
      : Math.max(24, Math.min(873, Math.round(24 + ease.io3(ssdK) * 849)));
    ramTripsLbl.textContent = `往返完成：${trips} 次`;
    cpuReturnBadge.textContent = t < tRamHit ? '请求 A ...' : `已收到 A ×${trips}`;

    // SSD 慢动作：去程 0..0.38 → 主控/NAND 平滑处理 0.38..0.68 → 回程 0.68..1.0（零频闪）
    ssdMeterFill.setAttribute('width', (1368 * ease.io3(ssdK)).toFixed(1));
    if (ssdK < 0.38) {
      const k = ssdK / 0.38;
      ssdPacket.setAttribute('x', (14 + k * 740).toFixed(1));
      ssdPacket.setAttribute('y', '128');
      ssdPacket.setAttribute('fill', C.warn);
      ssdPacket.setAttribute('opacity', '1');
      ssdCtrl.setAttribute('stroke', C.bdr);
      ssdNand1.setAttribute('stroke', C.bdr);
    } else if (ssdK < 0.68) {
      const pWait = 0.5 + 0.5 * Math.sin((t - tO2) * 4.5);
      ssdPacket.setAttribute('x', '754');
      ssdPacket.setAttribute('y', '160');
      ssdPacket.setAttribute('fill', C.warn);
      ssdPacket.setAttribute('opacity', (0.55 + 0.45 * pWait).toFixed(2));
      ssdCtrl.setAttribute('stroke', C.warn);
      ssdNand1.setAttribute('stroke', C.gold);
    } else {
      const k = (ssdK - 0.68) / 0.32;
      ssdPacket.setAttribute('x', (754 - k * 740).toFixed(1));
      ssdPacket.setAttribute('y', '200');
      ssdPacket.setAttribute('fill', C.silk);
      ssdPacket.setAttribute('opacity', '1');
      ssdCtrl.setAttribute('stroke', C.bdr);
      ssdNand1.setAttribute('stroke', C.bdr);
    }
    ssdTripsLbl.textContent = ssdK >= 0.96 ? '慢 873 倍 · 刚完成第 1 次' : '慢 873 倍 · 第 1 次读取中';
    // 迷你内存条 8 颗芯片缓慢依次点亮（零高频频闪）
    const mChip = Math.floor(dt1 * 3.0) % 8;
    miniRam.chips.forEach((ch, idx) => {
      if (idx === 2) return;
      ch.rect.setAttribute('stroke', idx === mChip ? C.gold : C.bdr);
    });

    // 2. 第二幕：片名卡金手指平滑扫光
    const tSweep = (Math.max(0, t - tOT) * 32) % 90;
    titleDimm.pins.forEach((p, idx) => {
      p.setAttribute('fill', Math.abs(idx - tSweep) < 5 ? C.silk : C.gold);
    });

    // 3. 第三幕：7200 RPM 盘片持续旋转 + 锥形摆臂围绕真实枢轴寻道 + 实时等待进度条 + 三赛道平滑竞速
    const dt3 = Math.max(0, t - tO3);
    const ang = (dt3 * 160) % 360;
    platterG.setAttribute('transform', `rotate(${ang.toFixed(1)} 396 540)`);
    const armDeg = Math.sin(dt3 * 2.6) * 8;
    armG.setAttribute('transform', `rotate(${armDeg.toFixed(1)} ${hddMech.pivotX.toFixed(1)} ${hddMech.pivotY.toFixed(1)})`);
    const halfProg = (dt3 % 2.8) / 2.8;
    hddProgFill.setAttribute('width', (974 * halfProg).toFixed(1));
    const smoothSpds = [1.35, 0.35, 0.12];
    hddLanes.forEach((ln, idx) => {
      const u = (dt3 * smoothSpds[idx]) % 1;
      ln.runner.setAttribute('x', (816 + u * (694 - ln.w)).toFixed(1));
      ln.runner.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 3.2, 0, 1).toFixed(2));
    });

    // 4. 第四幕：288 针电流平滑涌入 8 颗硅芯片 + 末段金框锁定第 3 颗芯片
    const dt4 = Math.max(0, t - tO4);
    const locked = t >= tSil - 0.25;
    zoomFrame.setAttribute('opacity', locked ? '1' : '0');
    const pulseK = (dt4 * 1.15) % 1;
    pinPulses.forEach((pp, idx) => {
      const u = (pulseK + idx * 0.12) % 1;
      pp.setAttribute('opacity', clamp(Math.sin(u * Math.PI) * 2.6, 0, 1).toFixed(2));
      pp.setAttribute('y', (616 - u * 130).toFixed(1));
      pp.setAttribute('fill', idx === 2 && locked ? C.gold : C.silk);
    });
    const chipWave = Math.floor(dt4 * 2.8) % 8;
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
    const cellGlow = t < tSil ? 1 : (0.68 + 0.32 * Math.sin(dt4 * 3.6));
    dimm.cutCells.forEach((cell) => {
      if (cell.lit) {
        cell.el.setAttribute('fill', C.gold);
        cell.el.setAttribute('opacity', cellGlow.toFixed(2));
      }
    });
  });
});
