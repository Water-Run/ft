// intro：第 01 章「认识 Lua」。
// 主画面：左边的 Lua 标志（行星、圆洞、字样、轨道、月亮），右边跟着旁白换的对照面板——
// 年份与版本卡 → 画标志的 PostScript 程序 → 宿主与 C 库的关系图 → 发布包。
// 「此刻正在讲」的一处填成实心深蓝、字反白；填充与字色都由 t 直接算出，任意 seek 都一致。
// 画面里的每个数字与摘录都有出处：FACTS.md 的 P01/P02/P03/P45/P56/P57/Q30/V02，data.js 的 DATA.logo 与 DATA.counter。
scene('intro', ({ root, s, c0 }) => {
  const { world, cam } = stage(root);
  const ov = overlay(world);
  root.classList.add('s01');
  const style = document.createElement('style');
  style.textContent = '.s01 .hlon .s01kw { background: transparent !important; }';
  document.head.appendChild(style);

  const span = (id, f) => T(id) + (Tend(id) - T(id)) * f;
  const label = (x, y, text, color, size) => { const e = txt(world, x, y, text, 't-note'); e.style.fontSize = (size || 30) + 'px'; e.style.color = color; e.style.fontWeight = '500'; return e; };
  const lead = (a, b, t, o = {}) => { const p = wire(ov, a, b, { color: o.color || 'navy', w: o.w || 2.5 }); wireIn(p, t, o.d || 0.6); return p; };

  // ── 一块可以「点亮」的板 ──
  // 白底描边是常态；点亮时整块填成实心深蓝、文字反白。填充与字色都由 t 直接算出（不用补间），
  // 所以顺着播与直接跳到某处，画面完全一致。
  const plate = (x, y, w, hh, o = {}) => {
    const e = h('div', 'abs ' + (o.cls || ''), world);
    px(e, x, y, w, hh);
    e.style.border = '2px solid ' + (o.color || NAVY);
    e.style.background = '#FFFFFF';
    e.style.boxSizing = 'border-box';
    const bar = h('i', 'bar', e);
    const tx = h('span', 's01tx', e);
    tx.style.position = 'relative';
    tx.style.display = 'block';
    tx.style.padding = o.pad != null ? o.pad : '0 28px';
    tx.style.whiteSpace = o.wrap ? 'normal' : 'nowrap';
    tx.style.color = o.color || NAVY;
    tx.style.font = o.font || '500 44px "Inter", "Sans SC"';
    tx.style.lineHeight = o.lh || '1.35';
    tx.innerHTML = o.html || '';
    return { e, bar, tx };
  };
  // 点亮的时间窗（可多段）：窗内实心深蓝、字反白；窗外白底。
  const light = (p, wins, extra) => {
    const els = (p.tx ? [p.tx] : []).concat(extra || []);
    const base = els.map((e) => e.style.color);
    F((t) => {
      let k = 0;
      for (const [a, b] of wins) {
        const inK = Math.min(1, Math.max(0, (t - a) / 0.22));
        const outK = b == null ? 1 : Math.min(1, Math.max(0, (b - t) / 0.34));
        const s = Math.min(inK, outK);
        const e = s * s * (3 - 2 * s);
        if (e > k) k = e;
      }
      p.bar.style.opacity = k;
      for (let i = 0; i < els.length; i++) els[i].style.color = k > 0.5 ? '#FFFFFF' : base[i];
    });
  };
  // 框：白底描边、墨色标题栏；正在讲时整框（含标题栏）填成实心深蓝，标题字保持反白。
  const lightFrame = (fr, head, wins, extra) => {
    const bar = h('i', 'bar', fr);
    fr.insertBefore(bar, fr.firstChild);
    const els = extra || [];
    const base = els.map((e) => e.style.color || getComputedStyle(e).color);
    F((t) => {
      let k = 0;
      for (const [a, b] of wins) {
        const inK = Math.min(1, Math.max(0, (t - a) / 0.22));
        const outK = b == null ? 1 : Math.min(1, Math.max(0, (b - t) / 0.34));
        const s = Math.min(inK, outK);
        const e = s * s * (3 - 2 * s);
        if (e > k) k = e;
      }
      bar.style.opacity = k;
      head.style.background = mixHex(fr.classList.contains('navy') ? NAVY : INK, NAVY, k);
      for (let i = 0; i < els.length; i++) els[i].style.color = k > 0.5 ? '#FFFFFF' : base[i];
    });
  };

  // ── 标志：行星、圆洞、字样、轨道，外加一颗月亮（零件取自 DATA.logo）──
  const S = 400, LX = 180, LY = 170;
  const logo = h('div', 'abs', world); px(logo, LX, LY, S, S);
  const sv = svg('svg', { viewBox: DATA.logo.viewBox, width: S, height: S, style: 'display:block;overflow:visible' }, logo);
  const parts = DATA.logo.shapes.map((a) => { const { tag, ...rest } = a; return svg(tag, rest, sv); });
  const planet = parts[0], hole = parts[1], wordmark = parts[2], orbit = parts[3];
  const moon = svg('circle', DATA.logo.moon, sv);

  // 标志在画面里的位置：viewBox 的原点换算成像素
  const K = S / 2.98311, OX = LX + 1.53851 * K, OY = LY + 1.56889 * K;
  const polar = (r, deg) => [OX + r * K * Math.cos(deg * Math.PI / 180), OY + r * K * Math.sin(deg * Math.PI / 180)];
  // 明暗与高亮都由 t 直接算：顺序补间（to）的起点值是「上一次渲染时的样子」，
  // 倒着 seek 到的画面就跟顺着播不一样了；补间库还把 SVG 的 stroke-width 当成 px，轨道那圈虚线会被抹掉
  const curve = (t, segs, v0) => {
    let v = v0;
    for (const [t0, t1, a, b] of segs) {
      if (t < t0) break;
      const k = t1 > t0 ? Math.min(1, (t - t0) / (t1 - t0)) : 1;
      const s = k * k * (3 - 2 * k);
      v = a + (b - a) * s;
    }
    return v;
  };
  const mixHex = (a, b, k) => {
    const part = (q) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16));
    const A = part(a), B = part(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
  };

  // ── 一、1993 与名字 ──
  // 年份卡与版本卡：白底深蓝字；正在讲时整块填成实心深蓝、字反白。
  const cardY = plate(860, 230, 640, 170, { html: '1993', font: '500 150px "Mono", "Sans SC"', pad: '0 30px' });
  const cardV = plate(860, 445, 560, 92, { html: 'Lua 1.0', font: '500 46px "Mono", "Sans SC"' });
  const tY1 = T('i1'), tY2 = T('i1') + 1.6, tV = T('i1') + 4.1, tY3 = T('i2') + 0.9, tY4 = T('i2') + 2.4;
  fadeIn(cardY.e, tY1, { d: 0.4 }); sfx('blip', tY1, { g: 0.5 });
  keyed(cardY.tx).at(tY3, { html: '<span style="font-size:96px">1993-07-28</span>' });
  keyed(cardV.tx).at(tY4, { html: 'Lua 1.0 · 未公开发布' });
  light(cardY, [[tY1, tY2], [tY3, tY4 + 1.2]]);
  light(cardV, [[tV, tY4 + 1.2]]);
  fadeIn(cardV.e, tV, { d: 0.4 }); sfx('pop', tV, { g: 0.45 });
  fadeOut(cardY.e, tY4 + 1.25, { d: 0.4 });
  fadeOut(cardV.e, tY4 + 1.25, { d: 0.4 });

  // 「Lua」这个词：名字本身做成一块板
  const cardH = plate(860, 230, 470, 200, { html: 'Lua', font: '400 160px "Inter", "Sans SC"', pad: '0 34px' });
  const cardL = plate(860, 470, 840, 100, { html: '葡萄牙语', font: '500 48px "Inter", "Sans SC"' });
  const tH = T('i3') + 0.85, tL = T('i3') + 1.75, tL2 = T('i4') + 0.2, tL3 = T('i4') + 1.95;
  fadeIn(cardH.e, tH, { d: 0.4 }); sfx('blip', tH, { g: 0.5 });
  fadeIn(cardL.e, tL, { d: 0.4 }); sfx('pop', tL, { g: 0.45 });
  keyed(cardL.tx).at(tL2, { html: '不是缩写 · 就是葡语里「月亮」这个词' });
  light(cardH, [[tH, tL3 + 0.1]]);
  light(cardL, [[tL, tL3 + 0.1]]);
  fadeOut(cardH.e, tL3 + 0.15, { d: 0.4 });
  fadeOut(cardL.e, tL3 + 0.15, { d: 0.4 });

  // 标志：讲到「Tecgraf 组」时它才擦出来；聚光跟着旁白走——讲月亮时只亮月亮，讲轨道时整枚标志亮起来
  const tLogo = T('i1', 'Tec graf') - 0.4;
  wipe(logo, tLogo, { dir: 'l', d: 0.9 }); sfx('whoosh', tLogo, { g: 0.5 });
  const tSpot = T('i3') + 0.1, tAll = T('i5') + 0.05;
  const tSpot2 = T('i5', '月亮'), tAll2 = T('i6', '轨道');
  // i5 一句讲「一颗绕着它的月亮」：月亮沿自己的圆弧走一段，弧随它一起画出来
  const tGo = T('i5') + 0.6, tStop = T('i6') + 1.7;
  const A0 = -45, A1 = -135, RM = 1.41421;   /* A0 是官方标志里月亮的位置（FACTS P03：月亮在 (1,1)） */
  // 月亮沿自己的圆弧走出去一段再回到原位：停住时画面必须与官方标志一致，弧线也跟着一起收回去
  const trip = (t) => {
    const k = Math.min(1, Math.max(0, (t - tGo) / (tStop - tGo)));
    const u = k < 0.5 ? k * 2 : (1 - k) * 2;
    return u * u * (3 - 2 * u);
  };
  const [sax, say] = polar(RM, A0), [eax, eay] = polar(RM, A1);
  const arc = path(ov, 'M' + sax.toFixed(1) + ',' + say.toFixed(1) + ' A' + (RM * K).toFixed(2) + ',' + (RM * K).toFixed(2) + ' 0 0 0 ' + eax.toFixed(1) + ',' + eay.toFixed(1), 'navy', { w: 3, arrow: false });
  const arcLen = arc.getTotalLength();
  F((t) => {
    const v = curve(t, [[tSpot, tSpot + 0.45, 1, 0.28], [tAll, tAll + 0.45, 0.28, 1], [tSpot2, tSpot2 + 0.45, 1, 0.28], [tAll2, tAll2 + 0.45, 0.28, 1]], 1);
    for (const el of [planet, hole, wordmark, orbit]) el.style.opacity = v;
    const k = Math.min(1, Math.max(0, (t - tAll2 - 0.45) / 0.6));
    orbit.setAttribute('stroke', mixHex('#808080', '#5A5A5A', k));
    orbit.setAttribute('stroke-width', (0.03 + 0.025 * k).toFixed(4));
    const a = moonAngle(t) * Math.PI / 180;
    moon.setAttribute('cx', (RM * Math.cos(a)).toFixed(5));
    moon.setAttribute('cy', (RM * Math.sin(a)).toFixed(5));
    arc.style.strokeDasharray = arcLen;
    arc.style.strokeDashoffset = arcLen * (1 - trip(t));
  });
  const moonAngle = (t) => A0 + (A1 - A0) * trip(t);

  // ── 二、画标志的 PostScript 程序 ──
  const psBlock = (rows) => {
    const el = h('div', 'abs code cside', world); px(el, 860, 230, 900);
    const rs = rows.map((r) => {
      const row = h('div', 'row', el); const tx = h('span', 'tx', row);
      if (r.wrap) tx.style.whiteSpace = 'normal';
      tx.innerHTML = r.html != null ? r.html : esc(r.t);
      return row;
    });
    return { el, rows: rs };
  };
  const KW = (t) => '<span class="s01kw">' + t + '</span>';
  const head0 = psBlock([
    { t: '%!PS-Adobe-2.0 EPSF-2.0' },
    { t: '%%Title: Lua logo' },
    { t: '%%Creator: lua@tecgraf.puc-rio.br' },
  ]);
  const secs = psBlock([
    { t: '%-------------------------------------------------------------------- planet --', wrap: true, html: '%-------------------------------------------------------------------- ' + KW('planet') + ' --' },
    { t: 'PLANETCOLOR' },
    { t: '0 0 1 D' },
    { t: '%---------------------------------------------------------------------- moon --', wrap: true, html: '%---------------------------------------------------------------------- ' + KW('moon') + ' --' },
    { t: 'MOONCOLOR' },
    { t: '1 1 r D' },
    { t: '%--------------------------------------------------------------------- orbit --', wrap: true, html: '%--------------------------------------------------------------------- ' + KW('orbit') + ' --' },
    { t: 'ORBITCOLOR' },
    { t: '0.03 setlinewidth' },
  ]);
  const showBlock = (b, t, gap) => { show(b.el, t, { y: 0, d: 0.3 }); show(b.rows, t + 0.2, { y: 0, d: 0.3, stagger: gap }); };
  const hideBlock = (b, t) => { b.rows.forEach((r) => fadeOut(r, t, { d: 0.3 })); fadeOut(b.el, t, { d: 0.3 }); };
  showBlock(head0, T('i7'), 0.5); sfx('whoosh', T('i7'), { g: 0.45 });

  // 标志的三个零件，各自一个名字
  const tPlanet = T('i8', 'planet'), tMoon = T('i8', 'moon'), tOrbit = T('i9', 'orbit'), tDash = T('i9', '虚线');
  const partTag = (x, y, en, zh, t, to1) => {
    const e = label(x, y, '<b>' + en + '</b> <span style="color:#5A5A5A">' + zh + '</span>', NAVY, 30);
    e.style.fontFamily = '"Mono", "Sans SC"';
    fadeIn(e, t, { d: 0.35 }); sfx('pop', t, { g: 0.45 });
    const ln = lead([x - 6, y + 18], to1, t + 0.15, { color: 'navy', w: 2, d: 0.5 });
    return { e, ln };
  };
  // 深蓝带跟着旁白走：讲到哪里，带子落到哪一行
  hl(head0.rows[0], T('i7'), T('i7') + 0.85);
  hl(head0.rows[1], T('i7') + 0.9, T('i7') + 1.8);
  hideBlock(head0, tPlanet - 0.55);
  showBlock(secs, tPlanet - 0.95, 0.3); sfx('whoosh', tPlanet - 0.95, { g: 0.4 });
  secs.rows.forEach((r, i) => { if (i >= 6) fadeOut(r, tPlanet - 0.95, { d: 0.3 }); });
  hl(secs.rows[0], tPlanet, tMoon);
  hl(secs.rows[3], tMoon, tDash);
  hl(secs.rows[6], tDash, tOrbit);
  hl(secs.rows[7], tOrbit, T('i10') - 0.3);
  const tagPlanet = partTag(600, 330, 'planet', '行星', tPlanet, [OX + K, OY]);
  const tagMoon = partTag(600, 165, 'moon', '月亮', tMoon, polar(RM, A0));
  const tagOrbit = partTag(600, 520, 'orbit', '轨道', tOrbit, polar(1.29289, 45));

  hideBlock(secs, T('i10') - 0.1);
  [tagPlanet, tagMoon, tagOrbit].forEach((tg) => { fadeOut(tg.e, T('i10') - 0.1, { d: 0.35 }); fadeOut(tg.ln, T('i10') - 0.1, { d: 0.35 }); });

  // ── 三、宿主与 C 库 ──
  const hostA = frame(world, { x: 880, y: 620, w: 740, h: 320 });
  const capA = h('div', 'head', hostA, '命令行程序 lua');
  wipe(hostA, T('i10'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('i10'), { g: 0.45 });
  const tm = term(world, { x: 900, y: 690, w: 700, size: 40 });
  const tType = T('i10', 'lua') - 0.2;
  const cmdRow = tm.cmd('lua counter.lua', tType, { cps: 20, cursorUntil: T('i11', '脚本的名字') + 0.4 });
  // 高亮条是定位元素，会盖在宿主自己的普通文字之上：命令行的字要放进 position:relative 的子 span
  for (const ch of cmdRow.row.children) ch.style.position = 'relative';
  vanish(cmdRow.row, 0); appear(cmdRow.row, tType);
  const tOut = T('i11', '脚本的名字');
  const outs = DATA.counter.out.map((line, i) => { const r = tm.out(line, tOut + i * 0.4); r.style.fontSize = '30px'; return r; });
  outs.forEach((r, i) => sfx('pop', tOut + i * 0.4, { g: 0.4 }));
  // 回显一行一行出来，带子跟着最新的一行走
  hl(cmdRow.row, tType + 0.4, tOut);
  outs.forEach((r, i) => hl(r, tOut + i * 0.4, i < 3 ? tOut + (i + 1) * 0.4 : tOut + 1.9));

  const hostB = frame(world, { x: 880, y: 420, w: 280, h: 170 });
  const capB = h('div', 'head', hostB, '别的 C 程序');
  // 标题栏窄，字号降一级、留白也收窄，i18 换成「宿主 · 别的 C 程序」才放得下（否则末字溢出到白底上看不见）
  capB.style.font = '500 24px/64px "Mono", "Sans SC"';
  capB.style.padding = '0 16px';
  wipe(hostB, T('i15'), { dir: 'l', d: 0.6 }); sfx('pop', T('i15'), { g: 0.45 });

  const lib = frame(world, { x: 1200, y: 420, w: 460, h: 150 });
  const capL = h('div', 'head', lib, 'C 库');
  wipe(lib, T('i13'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('i13'), { g: 0.45 });

  const script = frame(world, { x: 1200, y: 185, w: 400, h: 150, cls: 'navy' });
  const capS = h('div', 'head', script, 'Lua 脚本');
  const scriptName = txt(world, 1216, 258, 'counter.lua', 'tag');
  wipe(script, T('i14') + 0.1, { dir: 'l', d: 0.6 }); sfx('pop', T('i14') + 0.1, { g: 0.45 });
  fadeIn(scriptName, T('i14') + 0.7, { d: 0.35 });

  // 三个动作的标签：讲到哪个，标签就亮成实心深蓝
  const chipLoad = plate(1420, 340, 260, 66, { html: '加载脚本', font: '500 30px "Inter", "Sans SC"', color: INK });
  const chipLink = plate(880, 330, 320, 66, { html: '链接 · 调用函数', font: '500 30px "Inter", "Sans SC"', color: INK });
  const chipBack = plate(1520, 552, 270, 66, { html: '结果取回', font: '500 30px "Inter", "Sans SC"', color: INK });
  // Lua 没有「主程序」：这个标签亮一下就消失
  const chipMain = plate(1420, 830, 190, 90, { html: '主程序', font: '500 34px "Inter", "Sans SC"', color: INK });
  const tLink = T('i14', '链接进来'), tLoad = T('i14', '加载脚本');
  fadeIn(chipLoad.e, tLoad - 0.2, { d: 0.35 });
  fadeIn(chipLink.e, tLink + 0.15, { d: 0.35 });
  fadeIn(chipBack.e, T('i17', '取回去') + 0.15, { d: 0.35 });
  const arrowLoad = lead([1400, 415], [1400, 320], tLoad - 0.65, { color: 'navy', w: 3, d: 0.6 });
  const arrowOther = lead([1165, 470], [1195, 470], T('i15') + 0.2, { color: 'ink', w: 3, d: 0.5 });
  lead([1160, 570], [1160, 615], tLink, { color: 'ink', w: 3, d: 0.7 });
  const arrowBack = lead([1470, 615], [1470, 575], T('i17', '取回去'), { color: 'ink', w: 3, d: 0.6 });
  keyed(chipBack.tx).at(T('i21', '宿主') + 0.1, { html: '结果回到宿主' });
  fadeIn(chipMain.e, T('i20') + 0.1, { d: 0.35 }); sfx('pop', T('i20') + 0.1, { g: 0.45 });
  light(chipMain, [[T('i20') + 0.1, T('i20') + 1.7]]);
  fadeOut(chipMain.e, T('i20') + 2.2, { d: 0.4 });
  light(chipLoad, [[tLoad - 0.2, tLoad + 1.1], [T('i16') + 1.2, T('i17') - 0.1]]);
  light(chipLink, [[tLink + 0.15, tLink + 1.1], [T('i16') + 2.6, T('i17') - 0.1]]);
  light(chipBack, [[T('i17', '取回去') + 0.15, T('i18') - 0.2], [T('i21', '宿主') + 0.1, T('i21', '宿主') + 1.0]]);

  // 手册把这样的程序叫作宿主
  const gl = gloss(world, { x: 880, y: 175, w: 300, term: '宿主', text: '' });
  const glTx = h('span', '', gl); glTx.style.position = 'relative'; glTx.style.display = 'block';
  glTx.innerHTML = '<b>宿主</b>：链接了 Lua 的 C 库、并调用库中函数的程序';
  gl.innerHTML = '';
  gl.appendChild(glTx);
  const glBar = h('i', 'bar', gl); gl.insertBefore(glBar, glTx);
  gl.style.background = '#FFFFFF';
  gl.style.paddingLeft = '16px';
  glTx.style.color = DIM;
  const glB = glTx.querySelector('b'); glB.style.color = NAVY;
  fadeIn(gl, T('i18') + 0.1, { d: 0.45 });
  keyed(capA).at(T('i18') + 0.1, { html: '宿主 · 命令行程序 lua' });
  keyed(capB).at(T('i18') + 0.1, { html: '宿主 · 别的 C 程序' });
  sfx('blip', T('i18'), { g: 0.5 });
  light({ e: gl, bar: glBar, tx: glTx }, [[T('i18') + 0.1, T('i19') - 0.1]], [glB]);

  // lua 只是个小程序：lua.c 有 794 行（放在右栏上端，C 库与别的 C 程序出现之前收走）
  const chipC = plate(880, 395, 240, 76, { html: 'lua.c', font: '500 32px "Mono", "Sans SC"', color: INK });
  const numBox = plate(880, 480, 380, 130, { font: '500 96px "Mono", "Sans SC"', pad: '0 20px' });
  const numSpan = h('span', '', numBox.tx); numSpan.style.font = '500 96px "Mono", "Sans SC"';
  const unit = h('span', '', numBox.tx, ' 行'); unit.style.font = '500 30px "Sans SC"';
  fadeIn(chipC.e, T('i12') + 0.2, { d: 0.3 }); fadeIn(numBox.e, T('i12') + 0.9, { d: 0.3 });
  countTo(numSpan, 0, 794, T('i12') + 0.9, 2.1, (v) => String(Math.round(v)));
  sfx('blip', T('i12') + 0.2, { g: 0.5 });
  light(chipC, [[T('i12') + 0.2, T('i12') + 1.8]]);
  light(numBox, [[T('i12') + 0.9, T('i12') + 4.4]]);
  // 终端先退淡（讲 lua.c 时），到讲 C 库时再回来。退淡由 t 直接算：同一元素上叠两个补间会因起点值而 NONDET。
  F((t) => {
    const k = curve(t, [[T('i12') + 0.2, T('i12') + 0.65, 1, 0.35], [T('i13'), T('i13') + 0.45, 0.35, 1]], 1);
    for (const el of [cmdRow.row, ...outs]) el.style.opacity = k;
  });
  fadeOut(chipC.e, T('i13') - 0.1, { d: 0.35 }); fadeOut(numBox.e, T('i13') - 0.1, { d: 0.35 });

  // 「此刻正在讲」的几块大板：谁在被讲，谁就填成实心深蓝
  lightFrame(lib, capL, [[T('i13'), T('i13') + 1.5], [tLink + 1.8, tLink + 2.9]]);
  lightFrame(script, capS, [[T('i14') + 0.1, tLoad + 1.1], [T('i16'), T('i16') + 1.1]], [scriptName]);
  lightFrame(hostB, capB, [[T('i15'), T('i15') + 1.2]]);
  // 终端里的字在宿主板变深蓝时也要反白
  const termTexts = [cmdRow.row, cmdRow.row.querySelector('.pr')].concat(outs);
  const termBase = termTexts.map((e) => getComputedStyle(e).color);
  const hostABar = h('i', 'bar', hostA); hostA.insertBefore(hostABar, hostA.firstChild);
  F((t) => {
    const a = T('i19') - 0.3, b = T('i19') + 2.0, c = T('i21') - 1.2, d2 = T('i21') + 0.4;
    let k = 0;
    for (const [x, y] of [[a, b], [c, d2]]) {
      const inK = Math.min(1, Math.max(0, (t - x) / 0.28));
      const outK = Math.min(1, Math.max(0, (y - t) / 0.34));
      const s = Math.min(inK, outK);
      const e = s * s * (3 - 2 * s);
      if (e > k) k = e;
    }
    hostABar.style.opacity = k;
    capA.style.background = mixHex(INK, NAVY, k);
    const on = k > 0.5;
    termTexts.forEach((e, i) => { e.style.color = on ? '#FFFFFF' : termBase[i]; });
  });

  // ── 四、发布包 ──
  const luac = frame(world, { x: 1200, y: 185, w: 400, h: 150 });
  const capL2 = h('div', 'head', luac, 'luac');
  wipe(luac, T('i22') + 0.3, { dir: 'l', d: 0.6 }); sfx('pop', T('i22') + 0.3, { g: 0.45 });
  fadeOut(script, T('i22') + 0.05, { d: 0.3 }); fadeOut(capS, T('i22') + 0.05, { d: 0.3 }); fadeOut(scriptName, T('i22') + 0.05, { d: 0.3 });
  hudFile(T('i12'), 'lua.c'); hudFile(T('i22'), 'luac.c');
  lightFrame(luac, capL2, [[T('i22') + 0.3, T('i22') + 1.9]]);

  const tmL = term(world, { x: 200, y: 640, w: 600, size: 34 });
  const tLuac = T('i22') + 0.4;
  const cmdL = tmL.cmd('luac -l counter.lua', tLuac, { cps: 18, cursorUntil: T('i23') + 1.0 });
  for (const ch of cmdL.row.children) ch.style.position = 'relative';
  vanish(cmdL.row, 0); appear(cmdL.row, tLuac);
  hl(cmdL.row, tLuac + 0.6, T('i23'));
  const lst = code(world, { x: 200, y: 700, w: 700, lines: DATA.counter.listing[0].code.slice(0, 4).map((c) => [null, '  ' + c.pc + '  ' + c.op + '  ' + c.args + (c.cmt ? '  ' + c.cmt : '')]), kind: 'c', size: 30, ln: false });
  show(lst.el, T('i23'), { y: 0, d: 0.3 });
  show(lst.rows, T('i23') + 0.1, { y: 0, d: 0.3, stagger: 0.45 });
  sfx('blip', T('i23'), { g: 0.45 });
  // 指令一条条列出来：带子跟着列表往下走
  lst.rows.forEach((r, i) => hl(r, T('i23') + 0.15 + i * 0.75, T('i23') + 0.15 + (i + 1) * 0.75));
  fadeOut(lst.el, T('i24') - 0.2, { d: 0.35 });
  fadeOut(lst.rows, T('i24') - 0.2, { d: 0.35 });
  fadeOut(cmdL.row, T('i24') - 0.2, { d: 0.35 });
  fadeOut(luac, T('i24') - 0.15, { d: 0.35 }); fadeOut(capL2, T('i24') - 0.15, { d: 0.35 });
  fadeOut(chipLoad.e, T('i22') - 0.1, { d: 0.35 }); fadeOut(chipLink.e, T('i22') - 0.1, { d: 0.35 }); fadeOut(chipBack.e, T('i22') - 0.1, { d: 0.35 });
  fadeOut(arrowLoad, T('i22') - 0.1, { d: 0.35 });   // 脚本框换成了 luac，这根「加载脚本」的箭头不再指向任何东西

  const pack = frame(world, { x: 860, y: 175, w: 940, h: 775, cls: 'soft' });
  const capPack = h('div', 'head', pack, '发布包');
  wipe(pack, T('i24'), { dir: 'l', d: 0.8 }); sfx('whoosh', T('i24'), { g: 0.5 });
  // 发布包里没有「别的 C 程序」，那是用户自己的程序；注解也已经讲完，收走
  fadeOut(hostB, T('i24') - 0.1, { d: 0.35 }); fadeOut(arrowOther, T('i24') - 0.1, { d: 0.35 });
  fadeOut(capB, T('i24') - 0.1, { d: 0.35 });
  fadeOut(gl, T('i24') - 0.1, { d: 0.35 });
  const bytes = plate(880, 250, 300, 84, { html: '398 643 字节', font: '500 34px "Mono", "Sans SC"' });
  fadeIn(bytes.e, T('i24') + 1.0, { d: 0.4 });
  light(bytes, [[T('i24') + 1.0, T('i24') + 2.9]]);
  const cStd = plate(880, 360, 260, 76, { html: '标准库', font: '500 34px "Inter", "Sans SC"' });
  const cMan = plate(880, 450, 300, 76, { html: '参考手册', font: '500 34px "Inter", "Sans SC"' });
  fadeIn(cStd.e, T('i25', '标准库') + 0.1, { d: 0.35 }); sfx('pop', T('i25', '标准库') + 0.1, { g: 0.45 });
  fadeIn(cMan.e, T('i25', '参考手册') + 0.1, { d: 0.35 }); sfx('pop', T('i25', '参考手册') + 0.1, { g: 0.45 });
  light(cStd, [[T('i25', '标准库') + 0.1, T('i25', '标准库') + 1.7]]);
  light(cMan, [[T('i25', '参考手册') + 0.1, T('i25', '参考手册') + 1.5]]);

  // 镜头：全程只朝一个方向极慢横移
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[c0 + 0.4, { x: 976 }, 92, { ease: 'none', sfx: false }]]);
});
