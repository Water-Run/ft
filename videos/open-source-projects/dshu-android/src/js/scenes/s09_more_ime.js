// 场景 09：实体键盘中文输入与命令模式（Obsidian Studio 暗调 3D 平板 + 磁吸键盘核心重头戏）
// 第一幕（k1–k2）：官方实拍 3D 磁吸键盘平板 tablet-keyboard-3d.webp（带 3D 影棚微悬浮 + 玻璃扫光 + 「中文」徽章呼吸光圈）！
// 第二幕（k3–k7）：像素级 DSHU 平板终端（含左侧终端窗口栏与 15 键底条）+ 3D 悬浮磁吸实体键盘实时联动敲击、内联拼音组词、候选栏跟随与 Ctrl+Shift+I 弹簧切换！
scene('more_ime', ({ root, s, c0 }) => {
  const world = h('div', 'world stage-3d', root);
  const cam = makeCamera(world);

  const t1 = T('k1'), t2 = T('k2'), t3 = T('k3'), t4 = T('k4'), t5 = T('k5'), t6 = T('k6'), t7 = T('k7');

  // ============================================================================
  // 第一幕（k1–k2）：官方实拍 3D 磁吸键盘平板（3D 悬浮 + 玻璃扫光）
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  sceneHeader(act1, '04 · PHYSICAL KEYBOARD & CJK IME', '接上实体键盘也能在终端顺畅打中文', 100, 42, 1720, true);

  const kbWrap = h('div', 'abs', act1);
  px(kbWrap, 100, 164, 1220, 686);
  const kb3d = studioPlate('media/tablet-keyboard-3d.webp', kbWrap, 0, 0, 1220, 686, {
    radius: 24, name: '小米平板外接磁吸键盘3D实拍', bg: '#0c1015',
  });
  css(kb3d.wrap, {
    boxShadow: '0 38px 88px -18px rgba(0,0,0,0.84), 0 0 0 1px rgba(255,255,255,0.11)',
  });
  sweepSheen(kb3d.wrap, 1220, 686, c0 + 0.4, 4.6, { radius: 24, alpha: 0.16, z: 24 });
  studioFloat3D(kb3d.wrap, c0, t3, { ry0: -3.5, ry1: 2.2, rx0: 1.2, rx1: -0.6, dy: 5, freq: 0.30 });

  const imeRing = h('div', 'abs', kb3d.wrap);
  px(imeRing, 668, 122, 62, 34);
  css(imeRing, { border: '2.5px solid #6ea2ff', borderRadius: '17px', boxShadow: '0 0 20px rgba(110,162,255,0.85)', opacity: 0, pointerEvents: 'none', zIndex: 30 });
  F((t) => {
    const on = t >= t2 + 0.45 && t < t3;
    const sc = 1 + 0.12 * Math.sin(t * 6);
    imeRing.style.opacity = on ? '1' : '0';
    imeRing.style.transform = `scale(${sc.toFixed(3)})`;
  });

  const pCard1 = h('div', 'abs surf-dark', act1);
  px(pCard1, 1364, 186, 456, 284);
  css(pCard1, { borderLeft: '6px solid #f87171' });
  textDiv(pCard1, 'Termux 传统痛点', 28, 26, 380, 38, { fs: 28, weight: 800, color: '#fca5a5' });
  textDiv(pCard1, '连接实体键盘后终端里无法内联输入中文，写中文提交说明或配置只能切到别处复制粘贴。', 28, 86, 400, 164, { fs: 23, color: '#cbd5e1', lh: 36, wrap: true });

  const pCard2 = h('div', 'abs surf-dark', act1);
  px(pCard2, 1364, 514, 456, 284);
  css(pCard2, { borderLeft: '6px solid #6ea2ff' });
  textDiv(pCard2, 'DSHU 重做终端输入', 28, 26, 380, 38, { fs: 28, weight: 800, color: '#7bb0ff' });
  textDiv(pCard2, '在 PtyView 重写 InputConnection：原生支持中文内联组词与命令直输双模式无缝切换。', 28, 86, 400, 164, { fs: 23, color: '#cbd5e1', lh: 36, wrap: true });

  fadeIn(kbWrap, c0 + 0.05, { s: 0.96, y: 18, d: 0.6 });
  fadeIn(pCard1, t1, { x: 24, y: 0, d: 0.48 });
  fadeIn(pCard2, t2, { x: 24, y: 0, d: 0.48 });
  sfx('pop', t1, { g: 0.45, p: 0.35 });
  sfx('chime', t2 + 0.25, { g: 0.45, p: 0.35 });
  visFade(act1, c0 - 0.1, t3 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（k3–k7）：像素级 DSHU 平板终端 + 3D 磁吸实体键盘实时敲击与内联中文组词
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  const tab = tabletMockup(act2, { x: 88, y: 66, w: 1168, h: 492, dark: true, radius: 28, bezel: 12, name: '接键盘平板终端', sweepT0: t3 });
  const termUI = dshuTerminalUI(tab.screen, tab.w, tab.h, {
    sidebar: true, title: '终端 1', sub: '~/work/dshu-android', fs: 15, lineH: 29, maxLines: 9,
    windows: [['终端 1', '运行中 · ~/w/dshu-android']],
  });

  // 下方：3D 透视悬浮磁吸实体键盘底座
  const kbd = cantileverKeyboard3D(act2, 88, 574, 1168, { h: 312, name: '3D 悬浮磁吸键盘' });

  const tPre = t4 + 0.35;
  const tCommit = t4 + 2.35;
  const tCmdStart = t5 + 0.35;
  const tToggle1 = t7 + 0.65;
  const tToggle2 = t7 + 1.75;

  F((t) => {
    // 平滑切换「中文 ⇄ 命令」徽章颜色与弹簧按压回弹！
    const cmdAmt = stepKeyframes(t, [
      [t3,              0],
      [t5 - 0.1,        0],
      [t5 + 0.32,       1],
      [tToggle1 - 0.05, 1],
      [tToggle1 + 0.32, 0],
      [tToggle2 - 0.05, 0],
      [tToggle2 + 0.32, 1],
    ], springU);
    const pulse = Math.max(pressPulse(t, t5, 0.24), pressPulse(t, tToggle1, 0.24), pressPulse(t, tToggle2, 0.24));
    termUI.setImeCmd(cmdAmt, pulse);

    const blink = (Math.floor(t * 2.4) % 2) === 0;
    const baseLines = [
      { t: 'Fedora Linux 45 (Container Image) aarch64 · fish 4.9.3', c: '#94a3b8' },
      { t: '~/work > git status -s',                                c: '#93c5fd' },
      { t: ' M apps/android/src/TerminalInput.kt',                  c: '#4ade80' },
      { t: '', c: '#f8fafc' },
    ];
    const pfx = '~/work > git commit -m "';
    const basePx = 218; // 等宽 15px 约 9px/字符
    if (t < tPre) {
      baseLines[3].t = pfx;
      termUI.setLines(baseLines);
      termUI.setCursor(3, basePx, blink);
    } else if (t < tCommit) {
      const py = 'xiufu';
      const n = Math.max(1, Math.min(py.length, Math.floor((t - tPre) / 0.32) + 1));
      const sub = py.slice(0, n);
      baseLines[3].t = pfx + sub;
      termUI.setLines(baseLines);
      termUI.setCursor(3, basePx + n * 9.2, blink, basePx, basePx + n * 9.2, true);
    } else if (t < tCmdStart) {
      baseLines[3].t = pfx + '修复终端输入"';
      termUI.setLines(baseLines);
      termUI.setCursor(3, basePx + 102, blink);
    } else {
      const tail = ' && ./build.sh --arm64';
      const n = Math.min(tail.length, Math.floor((t - tCmdStart) * 14));
      baseLines[3].t = pfx + '修复终端输入"' + tail.slice(0, n);
      termUI.setLines(baseLines);
      termUI.setCursor(3, basePx + 102 + n * 9.0, blink);
    }
  });

  // 3D 键帽实时按压联动
  ['X', 'I', 'U', 'F', 'U'].forEach((k, idx) => {
    const at = tPre + idx * 0.32;
    pressKey3D(kbd[k], at, at + 0.24, '#2563eb');
    sfx('key', at, { g: 0.9, p: -0.2 });
  });
  pressKey3D(kbd['1'], tCommit - 0.1, tCommit + 0.25, '#15803d');
  sfx('pop', tCommit, { g: 0.45, p: -0.2 });

  ['.', '/', '-', '='].forEach((k, idx) => {
    const at = tCmdStart + 0.5 + idx * 0.55;
    pressKey3D(kbd[k], at, at + 0.30, '#d97706');
    sfx('key', at, { g: 0.95, p: -0.2 });
  });

  [tToggle1, tToggle2].forEach((at) => {
    pressKey3D(kbd.ctrl,  at, at + 0.55, '#2563eb');
    pressKey3D(kbd.shift, at, at + 0.55, '#2563eb');
    pressKey3D(kbd.i,     at, at + 0.55, '#2563eb');
    sfx('blip', at, { g: 0.55, p: -0.1 });
  });

  // 右侧模式与快捷键说明卡
  const rCol = h('div', 'abs', act2);
  px(rCol, 1304, 66, 528, 840);

  const mZh = h('div', 'abs surf-dark', rCol);
  px(mZh, 0, 0, 528, 250);
  textDiv(mZh, '中文输入模式（默认）', 28, 24, 340, 36, { fs: 27, weight: 800, color: '#7bb0ff' });
  pillTag(mZh, '中文', 416, 22, 84, 36, { bg: '#162844', color: '#7bb0ff', border: '#3b82f6', fs: 22, radius: 12, shadow: false });
  textDiv(mZh, '拼音直接在终端光标处内联组词，通过 CursorAnchorInfo 让候选栏紧跟光标移动，选定汉字后再提交 PTY。', 28, 80, 472, 140, { fs: 23, color: '#cbd5e1', lh: 34, wrap: true });

  const mCmd = h('div', 'abs surf-dark', rCol);
  px(mCmd, 0, 282, 528, 250);
  textDiv(mCmd, '命令直输模式', 28, 24, 340, 36, { fs: 27, weight: 800, color: '#fde047' });
  pillTag(mCmd, '命令', 416, 22, 84, 36, { bg: '#312510', color: '#fde047', border: '#facc15', fs: 22, radius: 12, shadow: false });
  textDiv(mCmd, '设为 TYPE_NULL 跳过拼音组词，英文字母与半角标点符号直接送进终端，敲路径、参数与脚本更顺手。', 28, 80, 472, 140, { fs: 23, color: '#cbd5e1', lh: 34, wrap: true });

  const mKey = h('div', 'abs surf-dark', rCol);
  px(mKey, 0, 564, 528, 272);
  textDiv(mKey, '实体键盘快捷切换', 28, 24, 380, 36, { fs: 27, weight: 800, color: '#f8fafc' });
  textDiv(mKey, '仅切换当前终端窗口，Ctrl / 左 Alt 照常直通 tmux 与 nvim', 28, 70, 472, 62, { fs: 22, color: '#9ba3b4', lh: 30, wrap: true });

  const capEls = [['Ctrl', 28, 114], ['Shift', 180, 128], ['I', 346, 86]].map(([lb, kx, kw]) => {
    const kc = pillTag(mKey, lb, kx, 162, kw, 68, {
      bg: '#232938', color: '#f8fafc', border: '#6ea2ff', font: '"Inter"', fs: 27, radius: 14,
    });
    css(kc, { boxShadow: '0 6px 0 #111520' });
    return kc;
  });
  textDiv(mKey, '+', 144, 174, 34, 42, { fs: 28, weight: 700, color: '#6ea2ff', align: 'center', lh: 42 });
  textDiv(mKey, '+', 310, 174, 34, 42, { fs: 28, weight: 700, color: '#6ea2ff', align: 'center', lh: 42 });

  F((t) => {
    const inZh = t < t5 || (t >= tToggle1 && t < tToggle2);
    const inCmd = (t >= t5 && t < tToggle1) || t >= tToggle2;
    mZh.style.borderColor = inZh ? '#6ea2ff' : 'rgba(255,255,255,0.10)';
    mZh.style.transform = inZh ? 'translateX(-6px)' : 'translateX(0px)';
    mCmd.style.borderColor = inCmd ? '#facc15' : 'rgba(255,255,255,0.10)';
    mCmd.style.transform = inCmd ? 'translateX(-6px)' : 'translateX(0px)';
    mKey.style.borderColor = t >= t7 ? '#6ea2ff' : 'rgba(255,255,255,0.10)';
    const keyGlow = (t >= tToggle1 && t < tToggle1 + 0.55) || (t >= tToggle2 && t < tToggle2 + 0.55);
    capEls.forEach((el) => {
      el.style.background = keyGlow ? '#2563eb' : '#232938';
      el.style.transform = keyGlow ? 'translateY(4px)' : 'translateY(0px)';
    });
  });

  fadeIn(tab.outer, t3, { y: 18, d: 0.48 });
  fadeIn(kbd.stage, t3 + 0.12, { y: 24, d: 0.52 });
  fadeIn(mZh, t3, { x: 20, y: 0, d: 0.45 });
  fadeIn(mCmd, t5 - 0.15, { x: 20, y: 0, d: 0.45 });
  fadeIn(mKey, t7 - 0.2, { y: 16, d: 0.45 });
  sfx('whoosh', t3, { g: 0.45 });
  sfx('pop', t5, { g: 0.45 });

  visFade(act2, t3 - 0.05, s.end + 1, 0.24);

  camDrift(cam, s, 26);
});
