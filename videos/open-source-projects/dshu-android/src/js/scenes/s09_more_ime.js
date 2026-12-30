// 外接键盘中文输入：Termux 直通痛点 -> DSHU 重做输入层（中文光标组词、候选栏跟随光标）-> 命令模式半角直通 -> Ctrl+Shift+I 切换。
scene('more_ime', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  camDrift(cam, s, -22);

  // 上方：横屏手机终端特写（深色）
  const ph = phoneMockup(world, { x: 120, y: 84, w: 1020, h: 472, dark: true, cam: false, bg: '#10151f', name: '横屏终端手机' });
  const sw = ph.w, sh = ph.h;

  const hd = h('div', 'abs', ph.screen);
  px(hd, 0, 0, sw, 64);
  css(hd, { background: '#171c27', borderBottom: '1px solid #283142' });
  const dot = h('div', 'abs', hd); px(dot, 24, 26, 12, 12); css(dot, { borderRadius: '50%', background: '#22c55e' });
  textDiv(hd, '终端 1', 48, 12, 110, 40, { fs: 25, weight: 600, color: '#f1f5f9' });
  textDiv(hd, '~/work', 168, 14, 220, 36, { fs: 23, color: '#94a3b8', font: '"Mono"' });
  const modeBadge = pillTag(hd, '直通', sw - 184, 11, 124, 42, { bg: '#fef3c7', color: '#92400e', border: '#f59e0b', fs: 24, radius: 21, shadow: false });
  svgIcon('code', hd, sw - 232, 18, 28, '#cbd5e1', 2);

  const extBar = h('div', 'abs', ph.screen);
  px(extBar, 0, sh - 58, sw, 58);
  css(extBar, { background: '#181e2a', borderTop: '1px solid #2b3547' });
  ['Esc', 'Tab', 'Ctrl', 'Alt'].forEach((k, i) => {
    const kd = h('div', 'abs', extBar, k);
    px(kd, 16 + i * 112, 9, 100, 40);
    css(kd, { background: '#232c3b', border: '1px solid #344054', borderRadius: '9px', font: '600 23px "Mono"', color: '#e2e8f0', textAlign: 'center', lineHeight: '40px' });
  });
  ['M4 16 L16 16 M12 10 L16 16 L12 22', 'M16 16 L4 16 M8 10 L4 16 L8 22'].forEach((dStr, i) => {
    const box = h('div', 'abs', extBar); px(box, 480 + i * 70, 9, 60, 40); css(box, { background: '#232c3b', border: '1px solid #344054', borderRadius: '9px' });
    const sv = svg('svg', { viewBox: '0 0 20 32', width: 24, height: 32, style: 'position:absolute;left:18px;top:4px' }, box);
    svg('path', { d: dStr, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, sv);
  });

  textDiv(ph.screen, 'Fedora Linux 45 · fish', 28, 86, 620, 36, { fs: 23, color: '#94a3b8' });

  const lineEl = h('div', 'abs', ph.screen);
  px(lineEl, 28, 146, sw - 56, 44);
  css(lineEl, { font: '500 25px "Mono", "Sans SC"', color: '#f8fafc', lineHeight: '44px', whiteSpace: 'nowrap' });

  const candBar = h('div', 'abs', ph.screen);
  px(candBar, 160, 202, 486, 62);
  css(candBar, { background: '#ffffff', borderRadius: '16px', boxShadow: '0 12px 26px rgba(0,0,0,0.32)', zIndex: 20 });
  const cand1 = pillTag(candBar, '1 你好', 8, 7, 166, 48, { bg: '#2563eb', color: '#ffffff', border: '#2563eb', fs: 25, radius: 11, shadow: false });
  const cand2 = textDiv(candBar, '2 拟好', 188, 7, 140, 48, { fs: 25, color: '#0f172a', align: 'center' });
  const cand3 = textDiv(candBar, '3 尼好', 332, 7, 140, 48, { fs: 25, color: '#0f172a', align: 'center' });

  const kb = kbdDeck(world, 120, 596, 1020, { h: 328, name: '外接蓝牙键盘' });

  // 时间锚点
  const tK1 = T('k1'), tK2 = T('k2'), tK3 = T('k3'), tK4 = T('k4'), tK5 = T('k5'), tK7 = T('k7');
  const rawStart = tK1 + (tK2 - tK1) * 0.55;
  const rawChars = 'nihao';
  const rawStep = Math.max(0.1, Math.min(0.2, (tK2 - rawStart - 0.3) / 5));
  const tReinput = tK2 + (Tend('k2') - tK2) * 0.55;

  const tK4End = Tend('k4');
  const spanC = Math.max(2.4, tK5 - (tK4 - 0.2));
  const tp0 = tK4 - 0.2;
  const dk1 = Math.min(0.17, spanC * 0.045);
  const tC1 = tp0 + 5 * dk1 + spanC * 0.10;
  const tC2 = Math.min(tK5 - 0.06, tK4End + 0.18);
  const tp2 = tC1 + Math.max(0.2, (tC2 - tC1) * 0.18);
  const dk2 = Math.max(0.06, Math.min(0.13, (tC2 - tp2 - 0.2) / 6));

  const cmdStr = 'git -C ./src commit -m "fix"';
  const tc0 = T('k6') - 0.25;
  const cmdBudget = Math.max(1.8, tK7 - tc0 - 0.55);
  const dCmd = clamp(cmdBudget / (cmdStr.length + 3), 0.075, 0.12);

  // 物理键帽按压（pressKey 无音效，手工登记间隔充足的 key 声）
  const pressTimes = [];
  for (let i = 0; i < 5; i++) pressTimes.push([kb[rawChars[i].toUpperCase()], tp0 + i * dk1]);
  'shijie'.split('').forEach((ch, i) => pressTimes.push([kb[ch.toUpperCase()], tp2 + i * dk2]));
  for (let i = 0; i < cmdStr.length; i++) {
    const ch = cmdStr[i], keyEl = kb[ch.toUpperCase()];
    if (keyEl) pressTimes.push([keyEl, tc0 + i * dCmd]);
  }
  for (const [kd, t] of pressTimes) {
    if (kd) pressKey(kd, t, t + 0.12, '#1d4ed8', '#364152');
    sfx('key', t, { g: 0.35, p: -0.1 });
  }

  // 右侧卡片
  const rMode = h('div', 'abs', world);
  px(rMode, 1200, 86, 620, 210);
  css(rMode, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 30px rgba(15,23,42,0.08)' });
  textDiv(rMode, '当前输入状态', 32, 20, 300, 38, { fs: 24, weight: 600, color: '#475569' });
  const rModeBadge = pillTag(rMode, '按键直通', 32, 74, 240, 64, { bg: '#fef3c7', color: '#92400e', border: '#f59e0b', fs: 29, radius: 32, shadow: false });
  const rModeDesc = textDiv(rMode, '拼音原样落入命令行，无法上屏中文', 32, 152, 560, 40, { fs: 24, weight: 500, color: '#0f172a' });

  const rPipe = h('div', 'abs', world);
  px(rPipe, 1200, 324, 620, 360);
  css(rPipe, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 30px rgba(15,23,42,0.08)' });
  textDiv(rPipe, '按键到终端的路径', 32, 18, 540, 40, { fs: 26, weight: 700, color: '#0f172a' });
  pillTag(rPipe, '实体键盘按键', 150, 78, 320, 58, { bg: '#f8fafc', color: '#0f172a', border: '#cbd5e1', fs: 25, radius: 29 });
  pillTag(rPipe, 'DSHU 中文输入层', 150, 196, 320, 58, { bg: '#eff6ff', color: '#1d4ed8', border: '#2563eb', fs: 25, radius: 29 });
  pillTag(rPipe, 'Fedora fish 终端', 150, 292, 320, 52, { bg: '#0f172a', color: '#5eead4', border: '#0f172a', fs: 24, font: '"Mono"', radius: 26, shadow: false });
  const pSvg = svg('svg', { viewBox: '0 0 620 360', width: 620, height: 360, style: 'position:absolute;left:0;top:0' }, rPipe);
  svg('path', { d: 'M310 138 V 192 M310 256 V 286', stroke: '#2563eb', 'stroke-width': 3.5, fill: 'none' }, pSvg);
  svg('polygon', { points: '303,186 317,186 310,196', fill: '#2563eb' }, pSvg);
  svg('polygon', { points: '303,280 317,280 310,290', fill: '#2563eb' }, pSvg);
  // 直通旁路（tReinput 前可见）
  const bpLineWrap = h('div', 'abs', rPipe);
  px(bpLineWrap, 0, 0, 620, 360);
  const bpSvg = svg('svg', { viewBox: '0 0 620 360', width: 620, height: 360, style: 'position:absolute;left:0;top:0' }, bpLineWrap);
  svg('path', { d: 'M148 106 L66 106 L66 316 L146 316', fill: 'none', stroke: '#dc2626', 'stroke-width': 3, 'stroke-dasharray': '8 7' }, bpSvg);
  pillTag(bpLineWrap, '未走输入法', 4, 184, 134, 44, { bg: '#fef2f2', color: '#b91c1c', border: '#fca5a5', fs: 23, radius: 22, shadow: false });
  visWhen(bpLineWrap, (t) => t < tReinput);

  const bCard = h('div', 'abs', world);
  px(bCard, 1200, 710, 620, 216);
  css(bCard, { background: '#ffffff', border: '1.5px solid rgba(15,23,42,0.10)', borderRadius: '28px', boxShadow: '0 14px 30px rgba(15,23,42,0.08)' });

  const symGroup = h('div', 'abs', bCard);
  px(symGroup, 0, 0, 620, 216);
  textDiv(symGroup, 'TYPE_NULL · 原始按键输入', 32, 22, 550, 40, { fs: 26, weight: 700, color: '#0f172a' });
  const symKeys = [['-', 70], ['/', 250], ['"', 430]].map(([ch, x]) => {
    const kd = h('div', 'abs', symGroup, ch);
    px(kd, x, 88, 120, 92);
    css(kd, { background: '#f8fafc', border: '2px solid #cbd5e1', borderRadius: '16px', boxShadow: '0 6px 0 #94a3b8', font: '800 34px "Mono"', color: '#0f172a', textAlign: 'center', lineHeight: '88px' });
    return { kd, ch };
  });

  const comboGroup = h('div', 'abs', bCard);
  px(comboGroup, 0, 0, 620, 216);
  textDiv(comboGroup, '组合键切换中文 / 命令', 32, 22, 560, 40, { fs: 26, weight: 700, color: '#0f172a' });
  const comboKeys = [['Ctrl', 46, 190], ['Shift', 242, 180], ['I', 428, 130]].map(([label, x, w]) => {
    const kd = h('div', 'abs', comboGroup, label);
    px(kd, x, 88, w, 92);
    css(kd, { background: '#f8fafc', border: '2px solid #cbd5e1', borderRadius: '16px', boxShadow: '0 6px 0 #94a3b8', font: '800 32px "Inter"', color: '#0f172a', textAlign: 'center', lineHeight: '88px' });
    return kd;
  });
  visWhen(symGroup, (t) => t < tK7);
  visWhen(comboGroup, (t) => t >= tK7);

  const cT1 = tK7 + 0.25, cT2 = tK7 + 0.48, cT3 = tK7 + 0.71, cRel = tK7 + 1.55, cSwap = tK7 + 0.95;
  pressKey(kb.ctrl, cT1, cRel, '#1d4ed8', '#364152');
  pressKey(kb.shift, cT2, cRel, '#1d4ed8', '#364152');
  pressKey(kb.i, cT3, cRel, '#1d4ed8', '#364152');
  sfx('key', cT1, { g: 0.5 }); sfx('key', cT2, { g: 0.5 }); sfx('thud', cT3, { g: 0.4 });

  fadeIn(rMode, c0 + 0.1, { y: 20, d: 0.5 });
  fadeIn(rPipe, c0 + 0.18, { y: 20, d: 0.5 });
  fadeIn(bCard, c0 + 0.26, { y: 20, d: 0.5 });

  const styleModeBadge = (el, bg, col, bd) => css(el, { background: bg, color: col, borderColor: bd });
  let lastBadgeSt = '';
  F((t) => {
    let st = 'raw';
    if (t >= cSwap) st = 'zh';
    else if (t >= tK5) st = 'cmd';
    else if (t >= tK3) st = 'zh';
    else if (t >= tReinput + 0.05) st = 'ready';
    if (st !== lastBadgeSt) {
      lastBadgeSt = st;
      let bTxt = '直通', rbTxt = '按键直通', desc = '拼音原样落入命令行，无法上屏中文';
      if (st === 'ready') { bTxt = '就绪'; rbTxt = '输入层就绪'; desc = 'DSHU 重做了终端中文输入层'; }
      else if (st === 'zh') { bTxt = '中文'; rbTxt = '中文'; desc = t >= cSwap ? '当前输入法状态：中文文字输入' : '候选位置随光标行列实时计算'; }
      else if (st === 'cmd') { bTxt = '命令'; rbTxt = '命令'; desc = '不做组词，字母与半角符号直通'; }
      if (st === 'raw') { styleModeBadge(modeBadge, '#fef3c7', '#92400e', '#f59e0b'); }
      else if (st === 'ready') styleModeBadge(modeBadge, '#eff6ff', '#1d4ed8', '#2563eb');
      else if (st === 'zh') styleModeBadge(modeBadge, '#14532d', '#86efac', '#22c55e');
      else styleModeBadge(modeBadge, '#1e3a8a', '#93c5fd', '#3b82f6');
      modeBadge.textContent = bTxt;

      rModeBadge.textContent = rbTxt; rModeDesc.textContent = desc;
      const rmBg = st === 'raw' ? '#fef3c7' : st === 'zh' ? '#dcfce7' : st === 'cmd' ? '#dbeafe' : '#eff6ff';
      const rmCol = st === 'raw' ? '#92400e' : st === 'zh' ? '#14532d' : st === 'cmd' ? '#1e40af' : '#1d4ed8';
      styleModeBadge(rModeBadge, rmBg, rmCol, rmCol);
    }
    // 若 st 相同但 desc 条件跨越 cSwap 也要同步（cSwap 本身 st 从 cmd 变 zh，已触发分支）
  });

  let lastLine = '', lastCands = '';
  F((t) => {
    const cursor = (Math.floor(t * 2) % 2 === 0) ? '<span style="display:inline-block;width:13px;height:28px;background:#60a5fa;vertical-align:-5px;margin-left:3px"></span>' : '';
    const promptHtml = '<span style="color:#5eead4">~/work</span> <span style="color:#93c5fd">&gt;</span> ';
    let bodyHtml = '', cVisible = false, candLeft = 200, cMode = 0;
    if (t >= rawStart && t < tReinput) {
      const n = clamp(Math.floor((t - rawStart) / rawStep) + 1, 0, 5);
      bodyHtml = `<span style="color:#fbbf24">${rawChars.slice(0, n)}</span>`;
    } else if (t >= tReinput && t < tK5) {
      if (t < tC1) {
        const n = t < tp0 ? 0 : clamp(Math.floor((t - tp0) / dk1) + 1, 0, 5);
        const pre = rawChars.slice(0, n);
        if (pre) {
          bodyHtml = `<span style="color:#93c5fd;border-bottom:3px solid #60a5fa">${pre}</span>`;
          cVisible = true; cMode = 1; candLeft = 170 + n * 16;
        }
      } else if (t < tp2) {
        bodyHtml = '<span style="color:#f8fafc">你好</span>';
      } else if (t < tC2) {
        const n = clamp(Math.floor((t - tp2) / dk2) + 1, 0, 6);
        const pre = 'shijie'.slice(0, n);
        bodyHtml = `<span style="color:#f8fafc">你好</span><span style="color:#93c5fd;border-bottom:3px solid #60a5fa">${pre}</span>`;
        cVisible = true; cMode = 2; candLeft = 245 + n * 16;
      } else {
        bodyHtml = '<span style="color:#f8fafc">你好世界</span>';
      }
    } else if (t >= tK5) {
      const n = t < tc0 ? 0 : clamp(Math.floor((t - tc0) / dCmd) + 1, 0, cmdStr.length);
      bodyHtml = `<span style="color:#f8fafc">${esc(cmdStr.slice(0, n))}</span>`;
    }
    const html = promptHtml + bodyHtml + cursor;
    if (html !== lastLine) { lineEl.innerHTML = html; lastLine = html; }
    const showCand = cVisible && t < tK5;
    candBar.style.visibility = showCand ? 'visible' : 'hidden';
    candBar.style.opacity = showCand ? '1' : '0';
    candBar.style.left = Math.min(sw - 510, candLeft).toFixed(1) + 'px';
    if (showCand) {
      const cKey = cMode + '';
      if (cKey !== lastCands) {
        if (cMode === 1) { cand1.textContent = '1 你好'; cand2.textContent = '2 拟好'; cand3.textContent = '3 尼好'; }
        else { cand1.textContent = '1 世界'; cand2.textContent = '2 时间'; cand3.textContent = '3 事件'; }
        lastCands = cKey;
      }
    }
    const nCmd = t < tc0 ? 0 : clamp(Math.floor((t - tc0) / dCmd) + 1, 0, cmdStr.length);
    symKeys.forEach((sk) => {
      const idx = cmdStr.indexOf(sk.ch);
      const hit = t >= tc0 && nCmd > idx && idx >= 0;
      sk.kd.style.backgroundColor = hit ? '#dbeafe' : '#f8fafc';
      sk.kd.style.borderColor = hit ? '#2563eb' : '#cbd5e1';
      sk.kd.style.color = hit ? '#1d4ed8' : '#0f172a';
    });
    const cStates = [[cT1, cRel], [cT2, cRel], [cT3, cRel]];
    comboKeys.forEach((kd, i) => {
      const down = t >= cStates[i][0] && t < cStates[i][1];
      kd.style.top = down ? '94px' : '88px';
      kd.style.backgroundColor = down ? '#1d4ed8' : '#f8fafc';
      kd.style.color = down ? '#ffffff' : '#0f172a';
    });
  });

  sfx('blip', tReinput + 0.1, { p: -0.2, g: 0.6 });
  sfx('pop', tC1, { p: -0.2, g: 0.55 });
  sfx('pop', tC2, { p: -0.2, g: 0.55 });
  sfx('chime', cSwap + 0.2, { p: 0.3, g: 0.65 });
});
