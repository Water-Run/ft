// 场景 08：04 其它增强（前半：后台保活与常驻通知 + 环境背景提示注入；Obsidian Studio 暗调）
// 重点动效：三枚设置开关真实灰→蓝弹簧拨动、Android 通知卡片下拉脉动计时、System Prompt 实时注入流与红/绿双智能体路径竞速！
scene('more_bg', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('b1'), t2 = T('b2'), t3 = T('b3');
  const t4 = T('b4'), t5 = T('b5'), t5b = T('b5b'), t6 = T('b6');

  // ============================================================================
  // 第一幕（b1–b3）：Android 暗色通知栏下拉与前台服务常驻保活
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  const ph = phoneMockup(act1, { x: 100, y: 80, w: 396, h: 840, dark: true, name: '后台保活通知栏手机', sweepT0: c0 });
  statusBar(ph.screen, ph.w, { dark: true, time: '10:53' });
  gestureBar(ph.screen, ph.w, ph.h, true);

  const wall = h('div', 'abs', ph.screen);
  px(wall, 0, 38, ph.w, ph.h - 54);
  css(wall, { background: 'linear-gradient(168deg, #162238 0%, #0f141e 55%, #0a0d14 100%)' });
  textDiv(wall, '10:53', 24, 68, ph.w - 48, 74, { fs: 62, weight: 800, font: '"Inter"', color: '#f8fafc', align: 'center', lh: 74 });
  textDiv(wall, '12月30日 周三', 24, 148, ph.w - 48, 32, { fs: 23, color: '#94a3b8', align: 'center' });

  const phNotif = h('div', 'abs', wall);
  px(phNotif, 18, 224, ph.w - 36, 206);
  css(phNotif, {
    background: 'rgba(28,33,46,0.96)', border: '1.5px solid rgba(110,162,255,0.40)',
    borderRadius: '20px', boxShadow: '0 18px 36px rgba(0,0,0,0.52)',
  });
  appIcon(phNotif, 18, 20, 42, 10);
  textDiv(phNotif, 'DSHU · 服务运行中', 74, 18, 240, 30, { fs: 23, weight: 700, color: '#f8fafc', lh: 30 });
  const phTimer = textDiv(phNotif, '00:14:22', 74, 52, 220, 26, { fs: 22, font: '"Mono"', color: '#4ade80', lh: 26 });
  textDiv(phNotif, '2 个终端运行中', 18, 96, 300, 32, { fs: 23, color: '#cbd5e1', lh: 32 });
  pillTag(phNotif, '保持唤醒', 18, 146, 138, 40, { bg: '#162542', color: '#7bb0ff', border: '#3b82f6', fs: 22, radius: 12, shadow: false });
  pillTag(phNotif, '停止', 170, 146, 96, 40, { bg: '#262b38', color: '#cbd5e1', border: 'rgba(255,255,255,0.12)', fs: 22, radius: 12, shadow: false });

  const phKeep = h('div', 'abs', wall);
  px(phKeep, 18, 456, ph.w - 36, 126);
  css(phKeep, { background: '#171c27', border: '1px solid rgba(255,255,255,0.10)', borderRadius: '18px' });
  textDiv(phKeep, 'RuntimeService 前台服务', 20, 22, 300, 32, { fs: 23, weight: 700, color: '#6ea2ff' });
  textDiv(phKeep, '切到其他应用时继续执行长任务', 20, 62, 300, 44, { fs: 22, color: '#9ba3b4', lh: 30 });

  // 右侧：权限设置与放大常驻通知卡片
  const rA = h('div', 'abs', act1);
  px(rA, 556, 76, 1264, 844);
  sceneHeader(rA, '04 · FOREGROUND SERVICE & KEEP-ALIVE', '打开通知权限，后台稳定保活与状态常驻', 0, 0, 1240, true);

  const permCard = h('div', 'abs surf-dark', rA);
  px(permCard, 0, 118, 1264, 248);
  textDiv(permCard, '后台运行配置（设置 → 通用）', 32, 24, 520, 36, { fs: 27, weight: 700, color: '#f8fafc' });

  // 三枚真实灰→蓝弹簧拨动开关（配触控波纹！）
  const swTracks = [];
  [
    ['bell',   '通知权限',     '显示常驻运行状态', t1 + 0.15],
    ['bolt',   '保持后台唤醒', '长编译持 WakeLock', t2 + 0.05],
    ['shield', '关闭电池优化', '降低系统后台冻结', t2 + 0.65],
  ].forEach(([ic, nm, ds, at], i) => {
    const bx = 32 + i * 408;
    const tile = h('div', 'abs surf-dark-2', permCard);
    px(tile, bx, 84, 384, 134);
    svgIcon(ic, tile, 22, 24, 30, '#6ea2ff', 2);
    textDiv(tile, nm, 66, 20, 200, 34, { fs: 25, weight: 700, color: '#f8fafc' });
    textDiv(tile, ds, 66, 62, 290, 30, { fs: 22, color: '#9ba3b4' });
    const sw = h('div', 'abs', tile);
    px(sw, 304, 22, 58, 30);
    css(sw, { borderRadius: '15px', background: '#334155' });
    const knob = h('div', 'abs', sw);
    px(knob, 3, 3, 24, 24);
    css(knob, { borderRadius: '50%', background: '#ffffff', boxShadow: '0 2px 6px rgba(0,0,0,0.35)' });
    swTracks.push({ sw, knob, tile, at });
    fadeIn(tile, at - 0.25, { y: 12, d: 0.42 });
  });
  pointerRig(permCard, [
    { t: t1 - 0.05, x: 356, y: 150 },
    { t: t1 + 0.15, x: 364, y: 121, tap: true },
    { t: t2 + 0.05, x: 772, y: 121, tap: true },
    { t: t2 + 0.65, x: 1180, y: 121, tap: true },
  ], { color: '#6ea2ff', start: t1 - 0.1, end: t3 + 0.3, z: 30 });

  // 下卡（b3）：放大版 Android 通知栏常驻卡片（带实时脉动绿灯与秒表）
  const bigNotif = h('div', 'abs', rA);
  px(bigNotif, 0, 404, 1264, 396);
  css(bigNotif, {
    background: 'linear-gradient(155deg, #1a2130 0%, #121722 100%)',
    border: '1.5px solid rgba(110,162,255,0.44)', borderRadius: '24px',
    boxShadow: '0 26px 64px rgba(0,0,0,0.56)',
  });
  textDiv(bigNotif, 'Android 系统通知栏常驻卡片', 36, 28, 520, 34, { fs: 24, weight: 600, color: '#93c5fd' });
  const bigTimer = textDiv(bigNotif, '00:14:22', 980, 26, 248, 42, { fs: 32, weight: 800, font: '"Mono"', color: '#4ade80', align: 'right', lh: 42 });

  const innerN = h('div', 'abs', bigNotif);
  px(innerN, 36, 90, 1192, 266);
  css(innerN, { background: '#11151f', border: '1px solid rgba(255,255,255,0.10)', borderRadius: '18px' });
  appIcon(innerN, 32, 34, 68, 16);
  textDiv(innerN, 'DSHU 本机服务运行中', 124, 32, 460, 40, { fs: 32, weight: 800, color: '#f8fafc', lh: 40 });
  const liveDot = h('div', 'abs', innerN);
  px(liveDot, 578, 46, 12, 12);
  css(liveDot, { borderRadius: '50%', background: '#4ade80', boxShadow: '0 0 12px rgba(74,222,128,0.8)' });
  pillTag(innerN, '服务运行中', 604, 32, 166, 40, { bg: '#132a20', color: '#4ade80', border: 'rgba(74,222,128,0.45)', fs: 23, radius: 12, shadow: false });
  textDiv(innerN, '当前活跃终端：2 个终端运行中（cargo build · python3）', 124, 92, 960, 36, { fs: 25, color: '#cbd5e1', lh: 36 });
  pillTag(innerN, '保持后台唤醒', 124, 166, 224, 52, { bg: '#162542', color: '#7bb0ff', border: '#3b82f6', fs: 24, radius: 14, shadow: false });
  pillTag(innerN, '停止服务', 372, 166, 174, 52, { bg: '#222734', color: '#cbd5e1', border: 'rgba(255,255,255,0.14)', fs: 24, radius: 14, shadow: false });

  F((t) => {
    const sec = 22 + Math.floor(Math.max(0, t - s.start));
    const mm = 14 + Math.floor(sec / 60), ss = sec % 60;
    const str = `00:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
    phTimer.textContent = str;
    bigTimer.textContent = str;
    const pulse = 0.65 + 0.35 * Math.sin(t * 5);
    liveDot.style.opacity = pulse.toFixed(2);
    liveDot.style.transform = `scale(${(0.9 + 0.25 * pulse).toFixed(2)})`;

    for (const st of swTracks) {
      const u = springU(clamp((t - st.at) / 0.38));
      st.knob.style.transform = `translateX(${(u * 28).toFixed(1)}px)`;
      st.sw.style.background = mixHex('#334155', '#2563eb', clamp(u));
      st.tile.style.borderColor = u > 0.5 ? 'rgba(110,162,255,0.45)' : 'rgba(255,255,255,0.11)';
    }
  });

  fadeIn(ph.outer, c0 + 0.05, { x: -24, y: 0, d: 0.5 });
  fadeIn(phNotif, t1 + 0.18, { y: -44, d: 0.52, ease: 'back.out(1.4)' });
  fadeIn(bigNotif, t3 - 0.2, { y: 20, d: 0.5 });
  sfx('pop', t1 + 0.15, { g: 0.45 });
  sfx('tick', t2 + 0.05, { g: 0.48 });
  sfx('tick', t2 + 0.65, { g: 0.48 });
  sfx('chime', t3 + 0.1, { g: 0.42 });

  visFade(act1, c0 - 0.1, t4 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（b4–b6）：环境背景提示注入 System Prompt + 双轨智能体路径实时竞速！
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  sceneHeader(act2, '04 · ENVIRONMENT PROMPT INJECTION', '默认开启环境背景提示：让模型一开始就知道自己在哪', 100, 44, 1720, true);

  const setBox = h('div', 'abs surf-dark', act2);
  px(setBox, 100, 166, 540, 740);
  textDiv(setBox, '设置 → 通用', 30, 26, 260, 32, { fs: 23, color: '#9ba3b4' });
  textDiv(setBox, '环境背景提示', 30, 68, 340, 42, { fs: 32, weight: 800, color: '#f8fafc' });
  pillTag(setBox, '默认开启', 376, 68, 134, 40, { bg: '#162542', color: '#7bb0ff', border: '#3b82f6', fs: 22, radius: 12, shadow: false });
  textDiv(setBox, '仅在 Android 本地模式通过 android.overlay.yml 自动启用，向模型写明当前运行环境。', 30, 132, 480, 108, { fs: 23, color: '#9ba3b4', lh: 34, wrap: true });

  [
    ['容器形态', 'PRoot Fedora 45 (aarch64)', '#6ea2ff'],
    ['权限边界', '模拟 root · 无 systemd / Docker', '#facc15'],
    ['预装工具', 'Node 24 · Python 3.15 · GCC · Rust', '#4ade80'],
    ['共享目录', '~/work 工作区与终端互通', '#c084fc'],
  ].forEach(([k, v, col], i) => {
    const rw = h('div', 'abs surf-dark-2', setBox);
    px(rw, 28, 268 + i * 108, 484, 90);
    css(rw, { borderLeft: '5px solid ' + col });
    textDiv(rw, k, 22, 12, 200, 28, { fs: 22, weight: 700, color: col, lh: 28 });
    textDiv(rw, v, 22, 46, 444, 30, { fs: 22, font: '"Mono", "Sans SC"', color: '#f1f5f9', lh: 30 });
    fadeIn(rw, t4 + 0.25 + i * 0.16, { x: -12, y: 0, d: 0.4 });
  });

  // 右上（b5–b5b）：System Prompt 代码注入流
  const promptBox = h('div', 'abs', act2);
  px(promptBox, 684, 166, 1136, 360);
  css(promptBox, {
    background: '#10141d', border: '1.5px solid rgba(110,162,255,0.42)', borderRadius: '20px',
    boxShadow: '0 22px 54px rgba(0,0,0,0.48)',
  });
  textDiv(promptBox, 'System Prompt  ·  append: runtime/android-proot', 30, 22, 760, 34, { fs: 24, weight: 700, font: '"Mono"', color: '#7bb0ff' });
  [
    '+ 运行环境：Android PRoot 托管的 Fedora 45 Minimal 用户态',
    '+ 权限边界：USER=root 为模拟身份；无 systemd、无 Docker、无图形桌面',
    '+ 预装工具：Node 24 / Python 3.15 / GCC / Rust / Go / Nim / fish',
    '+ 共享工作区：~/work 与原生文件页、终端直接互通',
  ].forEach((ln, i) => {
    const el = textDiv(promptBox, ln, 30, 82 + i * 62, 1076, 48, {
      fs: 23, font: '"Mono", "Sans SC"', color: i === 1 ? '#fde047' : '#86efac', lh: 48,
    });
    css(el, { background: 'rgba(255,255,255,0.035)', paddingLeft: '14px', borderRadius: '8px' });
    fadeIn(el, t5 + i * 0.42, { x: 20, y: 0, d: 0.42 });
  });

  // 右下（b6）：红/绿双轨智能体竞速（红球撞 systemctl × 弹回打转，绿球一路直达完成！）
  const routeBox = h('div', 'abs surf-dark', act2);
  px(routeBox, 684, 558, 1136, 348);
  textDiv(routeBox, '模型执行路径对比：减少试错打转', 30, 22, 620, 36, { fs: 27, weight: 700, color: '#f8fafc' });

  const rSvg = svg('svg', { viewBox: '0 0 1076 250', width: 1076, height: 250, style: 'position:absolute;left:30px;top:76px' }, routeBox);
  svg('path', { d: 'M 40 64 Q 260 6 420 64 T 780 64', fill: 'none', stroke: 'rgba(248,113,113,0.45)', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, rSvg);
  svg('rect', { x: 248, y: 20, width: 196, height: 38, rx: 10, fill: '#2b161b', stroke: '#f87171', 'stroke-width': 1.5 }, rSvg);
  svg('rect', { x: 560, y: 20, width: 176, height: 38, rx: 10, fill: '#2b161b', stroke: '#f87171', 'stroke-width': 1.5 }, rSvg);
  svg('text', { x: 346, y: 40, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#fca5a5', style: 'font: 600 20px "Mono"' }, rSvg).textContent = 'systemctl ×';
  svg('text', { x: 648, y: 40, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#fca5a5', style: 'font: 600 20px "Mono"' }, rSvg).textContent = 'docker ×';
  svg('text', { x: 920, y: 46, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#94a3b8', style: 'font: 500 21px "Sans SC"' }, rSvg).textContent = '无提示：反复碰壁';

  svg('line', { x1: 40, y1: 184, x2: 780, y2: 184, stroke: '#4ade80', 'stroke-width': 4 }, rSvg);
  svg('circle', { cx: 40, cy: 184, r: 9, fill: '#6ea2ff' }, rSvg);
  svg('rect', { x: 248, y: 158, width: 240, height: 50, rx: 12, fill: '#132a20', stroke: '#4ade80', 'stroke-width': 2 }, rSvg);
  svg('text', { x: 368, y: 184, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#86efac', style: 'font: 700 21px "Mono"' }, rSvg).textContent = 'gcc / python3 / dnf';
  svg('rect', { x: 560, y: 158, width: 220, height: 50, rx: 12, fill: '#162542', stroke: '#6ea2ff', 'stroke-width': 2 }, rSvg);
  svg('text', { x: 670, y: 184, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#93c5fd', style: 'font: 700 22px "Sans SC"' }, rSvg).textContent = '直接完成任务';
  svg('text', { x: 920, y: 184, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#4ade80', style: 'font: 700 22px "Sans SC"' }, rSvg).textContent = '直达可用方案';

  const badDot = svg('circle', { cx: 40, cy: 64, r: 7, fill: '#f87171' }, rSvg);
  const okDot  = svg('circle', { cx: 40, cy: 184, r: 7.5, fill: '#ffffff' }, rSvg);
  F((t) => {
    const u = ((t * 0.52) % 1 + 1) % 1;
    // 红球：撞到 346 退回，再撞到 648 退回
    let bx;
    if (u < 0.35) bx = lerp(40, 310, u / 0.35);
    else if (u < 0.50) bx = lerp(310, 180, (u - 0.35) / 0.15);
    else if (u < 0.85) bx = lerp(180, 610, (u - 0.50) / 0.35);
    else bx = lerp(610, 480, (u - 0.85) / 0.15);
    badDot.setAttribute('cx', bx.toFixed(1));
    badDot.setAttribute('cy', (64 - Math.sin(u * Math.PI * 4) * 14).toFixed(1));
    badDot.setAttribute('opacity', Math.sin(u * Math.PI).toFixed(3));

    const gu = ((t * 0.62) % 1 + 1) % 1;
    okDot.setAttribute('cx', (40 + gu * 740).toFixed(1));
    okDot.setAttribute('opacity', Math.sin(gu * Math.PI).toFixed(3));
  });

  fadeIn(setBox, t4, { x: -20, y: 0, d: 0.48 });
  fadeIn(promptBox, t5 - 0.15, { y: 16, d: 0.48 });
  fadeIn(routeBox, t6 - 0.25, { y: 20, d: 0.48 });
  sfx('whoosh', t4, { g: 0.45 });
  sfx('blip', t5, { g: 0.45 });
  sfx('tick', t5b, { g: 0.45 });
  sfx('chime', t6 + 0.1, { g: 0.48 });

  visFade(act2, t4 - 0.05, s.end + 1, 0.24);

  camDrift(cam, s, -24);
});
