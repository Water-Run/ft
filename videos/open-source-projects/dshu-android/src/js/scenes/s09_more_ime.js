// 场景 09：实体键盘中文输入与命令模式（Obsidian Studio 暗调 3D 平板 + 磁吸键盘核心重头戏！）
// 第一幕（k1–k2）：官方实拍 3D 磁吸键盘平板 tablet-keyboard-3d.webp 全景震撼出场，点破 Termux 实体键盘中文痛点。
// 第二幕（k3–k7）：旗舰平板终端 + 3D 透视磁吸实体键盘实时联动——中文模式光标内联组词与候选栏跟随 / 命令模式半角直输 / Ctrl+Shift+I 实时切换。
scene('more_ime', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);

  const t1 = T('k1'), t2 = T('k2'), t3 = T('k3'), t4 = T('k4'), t5 = T('k5'), t6 = T('k6'), t7 = T('k7');

  // ============================================================================
  // 第一幕（k1–k2）：官方实拍 3D 磁吸键盘平板 tablet-keyboard-3d.webp
  // ============================================================================
  const act1 = h('div', 'abs', world);
  px(act1, 0, 0, 1920, 960);

  sceneHeader(act1, '04 · PHYSICAL KEYBOARD & CJK IME', '接上实体键盘也能在终端顺畅打中文', 100, 42, 1720, true);

  // 左侧 monumental 3D 实拍（1600×900 -> 1220×686，无缝贴合暗调摄影棚）
  const kb3d = studioPlate('media/tablet-keyboard-3d.webp', act1, 100, 164, 1220, 686, {
    radius: 24, name: '小米平板外接磁吸键盘3D实拍', bg: '#0c1015',
  });
  css(kb3d.wrap, {
    boxShadow: '0 36px 86px -18px rgba(0,0,0,0.82), 0 0 0 1px rgba(255,255,255,0.10)',
  });
  // 右上角「中文」状态胶囊微光圈（随 k2 点亮）
  const imeRing = h('div', 'abs', act1);
  px(imeRing, 768, 286, 62, 34);
  css(imeRing, { border: '2.5px solid #6ea2ff', borderRadius: '17px', boxShadow: '0 0 18px rgba(110,162,255,0.75)', visibility: 'hidden' });
  F((t) => { imeRing.style.visibility = (t >= t2 + 0.6 && t < t3) ? 'visible' : 'hidden'; });

  // 右侧：痛点与重构对比卡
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

  fadeIn(kb3d.wrap, c0 + 0.05, { s: 0.96, y: 18, d: 0.6 });
  fadeIn(pCard1, t1, { x: 24, y: 0, d: 0.48 });
  fadeIn(pCard2, t2, { x: 24, y: 0, d: 0.48 });
  sfx('pop', t1, { g: 0.45, p: 0.35 });
  sfx('chime', t2 + 0.25, { g: 0.45, p: 0.35 });
  visFade(act1, c0 - 0.1, t3 - 0.05, 0.24);

  // ============================================================================
  // 第二幕（k3–k7）：旗舰平板终端 + 3D 磁吸键盘实时敲击与内联中文组词演示
  // ============================================================================
  const act2 = h('div', 'abs', world);
  px(act2, 0, 0, 1920, 960);

  // 左侧（x=88, w=1168）：上方旗舰暗色平板终端 + 下方 3D 透视磁吸实体键盘
  const tab = tabletMockup(act2, { x: 88, y: 66, w: 1168, h: 492, dark: true, radius: 28, bezel: 12, name: '接键盘平板终端' });
  statusBar(tab.screen, tab.w, { dark: true, time: '13:37' });
  const tUI = fishTermUI(tab.screen, tab.w, tab.h - 38, {
    title: '终端 1', sub: '~/work/dshu-android', prompt: '~/w/dshu-android', fs: 24, lineH: 38,
    keys: ['Esc', 'Tab', 'Ctrl', 'Alt', '^C', 'Home', 'End'],
  });
  css(tUI.root, { top: '38px' });

  // 终端顶部预置真实回显行
  textDiv(tUI.body, 'Fedora Linux 45 (Container Image) aarch64 · fish 4.9.3', 0, 4, tab.w - 40, 32, { fs: 22, font: '"Mono"', color: '#94a3b8' });
  textDiv(tUI.body, '~/work > git status -s', 0, 46, tab.w - 40, 32, { fs: 23, font: '"Mono"', color: '#93c5fd' });
  textDiv(tUI.body, ' M apps/android/src/TerminalInput.kt', 0, 86, tab.w - 40, 32, { fs: 23, font: '"Mono"', color: '#4ade80' });

  // 动态当前输入行（控制在安全宽度内，绝不触发右侧 CLIP）
  const liveLine = h('div', 'abs', tUI.body);
  px(liveLine, 0, 146, tab.w - 40, 44);
  css(liveLine, { font: '500 23px/44px "Mono", "Sans SC"', color: '#f8fafc', whiteSpace: 'nowrap' });
  // 隐藏默认空输入行改用我们的高精度内联行
  css(tUI.inputLine, { visibility: 'hidden' });

  // 跟随终端光标的中文输入法候选栏（CursorAnchorInfo 锚定）
  const candBar = h('div', 'abs', tUI.body);
  px(candBar, 320, 198, 430, 56);
  css(candBar, {
    background: '#1c2436', border: '1.5px solid #6ea2ff', borderRadius: '14px',
    boxShadow: '0 14px 32px rgba(0,0,0,0.6)', visibility: 'hidden', zIndex: 30,
  });
  textDiv(candBar, '1 修复', 18, 10, 114, 36, { fs: 23, weight: 700, color: '#ffffff', align: 'center', lh: 36 });
  const hiCand = h('div', 'abs', candBar);
  px(hiCand, 14, 8, 122, 40);
  css(hiCand, { background: 'rgba(37,99,235,0.45)', borderRadius: '10px', zIndex: -1 });
  textDiv(candBar, '2 修补', 152, 10, 114, 36, { fs: 23, color: '#9ba3b4', align: 'center', lh: 36 });
  textDiv(candBar, '3 休府', 286, 10, 114, 36, { fs: 23, color: '#9ba3b4', align: 'center', lh: 36 });

  // 下方：3D 透视悬浮磁吸实体键盘底座
  const kbd = cantileverKeyboard3D(act2, 88, 574, 1168, { h: 312, name: '3D 悬浮磁吸键盘' });

  // 纯函数驱动终端内联组词、候选栏跟随与顶栏「中文 / 命令」徽章状态
  const tPre = t4 + 0.35;
  const tCommit = t4 + 2.35;
  const tCmdStart = t5 + 0.35;
  const tToggle1 = t7 + 0.7;
  const tToggle2 = t7 + 1.8;

  F((t) => {
    const isCmd = (t >= t5 && t < tToggle1) || (t >= tToggle2);
    if (tUI.badge) {
      tUI.badge.textContent = isCmd ? '命令' : '中文';
      tUI.badge.style.background = isCmd ? '#312510' : '#162844';
      tUI.badge.style.color = isCmd ? '#fde047' : '#7bb0ff';
      tUI.badge.style.borderColor = isCmd ? '#facc15' : '#3b82f6';
    }
    const cur = (Math.floor(t * 2) % 2 === 0) ? '<span style="display:inline-block;width:10px;height:23px;background:#6ea2ff;vertical-align:-4px;margin-left:3px"></span>' : '';
    const pfx = '<span style="color:#6ea2ff">~/work</span> <span style="color:#94a3b8">&gt;</span> ';

    if (t < tPre) {
      liveLine.innerHTML = pfx + 'git commit -m "' + cur;
      candBar.style.visibility = 'hidden';
    } else if (t < tCommit) {
      const py = 'xiufu';
      const n = Math.max(1, Math.min(py.length, Math.floor((t - tPre) / 0.32) + 1));
      const sub = py.slice(0, n);
      liveLine.innerHTML = pfx + `git commit -m "<span style="color:#93c5fd;border-bottom:2.5px solid #6ea2ff;padding-bottom:2px">${sub}</span>` + cur;
      candBar.style.visibility = 'visible';
      candBar.style.left = (310 + n * 14) + 'px';
    } else if (t < tCmdStart) {
      liveLine.innerHTML = pfx + 'git commit -m "修复终端输入"' + cur;
      candBar.style.visibility = 'hidden';
    } else {
      const tail = ' && ./build.sh --arm64';
      const n = Math.min(tail.length, Math.floor((t - tCmdStart) * 14));
      liveLine.innerHTML = pfx + 'git commit -m "修复终端输入"' + esc(tail.slice(0, n)) + cur;
      candBar.style.visibility = 'hidden';
    }
  });

  // 3D 键帽按压动画（中文拼音键 → 命令符号键 → Ctrl + Shift + I 组合键！）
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

  // Ctrl + Shift + I 组合键两次亮蓝按压！
  [tToggle1, tToggle2].forEach((at) => {
    pressKey3D(kbd.ctrl,  at, at + 0.55, '#2563eb');
    pressKey3D(kbd.shift, at, at + 0.55, '#2563eb');
    pressKey3D(kbd.i,     at, at + 0.55, '#2563eb');
    sfx('blip', at, { g: 0.55, p: -0.1 });
  });

  // 右侧（x=1304, w=528）：三张极简高质感模式与快捷键说明卡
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

  // 三个放大物理键帽符号 Ctrl + Shift + I
  const bigCaps = [['Ctrl', 28, 114], ['Shift', 180, 128], ['I', 346, 86]];
  const capEls = bigCaps.map(([lb, kx, kw]) => {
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
    mCmd.style.borderColor = inCmd ? '#facc15' : 'rgba(255,255,255,0.10)';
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
