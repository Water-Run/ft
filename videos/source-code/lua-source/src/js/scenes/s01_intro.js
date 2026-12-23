// intro：第 01 章「认识 Lua」。
// 主画面：左边的 Lua 标志（行星、圆洞、字样、轨道、月亮），右边跟着旁白换的对照面板——
// 年份与版本卡 → 画标志的 PostScript 程序 → 宿主与 C 库的关系图 → 发布包。
// 「此刻正在讲」的一处填成实心深蓝、字反白；填充与字色都由 t 直接算出，任意 seek 都一致。
// 画面里的每个数字与摘录都有出处：FACTS.md 的 P01/P02/P03/P45/P56/P57/Q30/V02，data.js 的 DATA.logo 与 DATA.counter。
scene('intro', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  root.classList.add('s01');
  if (!document.getElementById('s01-style')) {
    const style = document.createElement('style');
    style.id = 's01-style';
    style.textContent = [
      '.s01 .s01kw { color: #000080; font-weight: 700; }',
      '.s01 .code .row.hlon .s01kw { color: #000080 !important; font-weight: 700; background: transparent !important; }',
      '.s01 .slab3d > .v { flex-direction: column; gap: 6px; padding: 0 18px; box-sizing: border-box; }',
    ].join('\n');
    document.head.appendChild(style);
  }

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
    css(e, { display: 'flex', flexDirection: 'column', justifyContent: 'center' });   // 字在牌里上下居中（此前按行高顶着上沿排）
    const bar = h('i', 'bar', e);
    const tx = h('span', 's01tx', e);
    tx.style.position = 'relative';
    tx.style.display = 'block';
    tx.style.padding = o.pad != null ? o.pad : '0 28px';
    tx.style.whiteSpace = o.wrap ? 'normal' : 'nowrap';
    if (o.center) tx.style.textAlign = 'center';
    tx.style.color = o.color || NAVY;
    tx.style.font = o.font || '500 44px "Inter", "Sans SC"';
    tx.style.lineHeight = o.lh || '1.35';
    tx.innerHTML = o.html || '';
    return { e, bar, tx };
  };
  // 点亮的时间窗（可多段）：窗内实心深蓝、字反白；窗外白底。
  // 底色与字色同时换：淡入淡出必然经过「半深蓝」，白字压在上面只有 2:1，对比度不够。
  const light = (p, wins, extra) => {
    const els = (p.tx ? [p.tx] : []).concat(extra || []);
    const base = els.map((e) => e.style.color);
    F((t) => {
      let on = false, wa = 0, wb = 0;
      for (const [a, b] of wins) if (t >= a && (b == null || t < b)) { on = true; wa = a; wb = b == null ? Infinity : b; break; }
      if (on && effOp(p.e) < BARGATE) on = false;   // 宿主被压淡时条不亮：条必须永远是实心深蓝
      p.bar.style.opacity = on ? '1' : '0';
      for (let i = 0; i < els.length; i++) els[i].style.color = on ? '#FFFFFF' : base[i];
      if (on) softenCode(p.bar, t, wa, wb);
    });
  };
  // 讲过了：整块退回浅紫，字仍是深蓝（浅紫底必须配深蓝字，10.8:1）。
  const past = (p, from, to) => {
    let last = null;
    F((t) => {
      const on = t >= from && (to == null || t < to);
      if (on === last) return;
      last = on;
      p.e.style.background = on ? '#D0D0FF' : '#FFFFFF';
      p.e.style.borderColor = on ? '#7B7BD0' : NAVY;
    });
  };
  // 给 .frame 加上纯平涂斜二测 3D 顶面与右侧面（零阴影、零渐变，严格 flat: true）
  const addBevel = (fr, w, hh, d = 9, baseTheme = 'white') => {
    fr.style.background = (OBOX_THEMES[baseTheme] || OBOX_THEMES.white).front;
    const sv3 = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}`, style: 'position:absolute;left:-2px;top:-2px;overflow:visible;pointer-events:none' }, fr);
    fr.insertBefore(sv3, fr.firstChild);
    const dx = +(d * 0.866).toFixed(2), dy = +(d * 0.5).toFixed(2);
    const th = OBOX_THEMES[baseTheme] || OBOX_THEMES.white;
    const topP = svg('polygon', { points: `0,0 ${dx},${-dy} ${w + dx},${-dy} ${w},0`, fill: th.top, stroke: th.stroke, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, sv3);
    const sideP = svg('polygon', { points: `${w},0 ${w + dx},${-dy} ${w + dx},${hh - dy} ${w},${hh}`, fill: th.side, stroke: th.stroke, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, sv3);
    const paint = (name) => {
      const t = OBOX_THEMES[name] || OBOX_THEMES.white;
      topP.setAttribute('fill', t.top); topP.setAttribute('stroke', t.stroke);
      sideP.setAttribute('fill', t.side); sideP.setAttribute('stroke', t.stroke);
    };
    fr._bevel = { paint, base: baseTheme };
    return fr;
  };
  // 框：白底描边、墨色标题栏；正在讲时整框（含标题栏与斜二测侧面）填成实心深蓝，标题字保持反白。
  const lightFrame = (fr, head, wins, extra) => {
    const bar = h('i', 'bar', fr);
    const ref = fr._bevel ? fr.children[1] : fr.firstChild;
    fr.insertBefore(bar, ref || null);
    const els = extra || [];
    const base = els.map((e) => e.style.color || getComputedStyle(e).color);
    F((t) => {
      let on = false, wa = 0, wb = 0;
      for (const [a, b] of wins) if (t >= a && (b == null || t < b)) { on = true; wa = a; wb = b == null ? Infinity : b; break; }
      if (on && effOp(fr) < BARGATE) on = false;   // 宿主被压淡时条不亮
      bar.style.opacity = on ? '1' : '0';
      head.style.background = on ? NAVY : (fr.classList.contains('navy') ? NAVY : INK);
      if (fr._bevel) fr._bevel.paint(on ? 'navy' : fr._bevel.base);
      for (let i = 0; i < els.length; i++) els[i].style.color = on ? '#FFFFFF' : base[i];
      if (on) softenCode(bar, t, wa, wb);
    });
  };

  // 高亮条：底色与字色同时换（阶跃），不经过「半深蓝」——
  // 半深蓝上的白字只有 2:1，条退到一半时灰字压在深蓝上也只有 2:1。
  const BW = new Map();
  const bandStep = (el, a, b) => {
    let w = BW.get(el);
    if (!w) {
      w = [];
      BW.set(el, w);
      const bar = h('i', 'bar', el);
      el.insertBefore(bar, el.firstChild);
      F((t) => {
        let on = false, wa = 0, wb = 0;
        for (const [x, y] of w) if (t >= x && t < y) { on = true; wa = x; wb = y; break; }
        if (on && effOp(el) < BARGATE) on = false;   // 宿主被压淡时条不亮
        bar.style.opacity = on ? '1' : '0';
        if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
        if (on) softenCode(bar, t, wa, wb);
      });
    }
    w.push([a, b]);
    return el;
  };

  // ── 标志：行星、圆洞、字样、轨道，外加一颗月亮（零件取自 DATA.logo）──
  const S = 400, LX = 180, LY = 170;
  const logo = h('div', 'abs', world); px(logo, LX, LY, S, S); logo.style.transformOrigin = '0 0';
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
  const tY1 = T('i1'), tY2 = T('i1') + 1.6, tV = T('i1') + 4.1, tY3 = T('i2') + 0.3, tY4 = T('i2') + 1.5;
  fadeIn(cardY.e, tY1, { d: 0.4 }); sfx('blip', tY1, { g: 0.5 });
  keyed(cardY.tx).at(tY3, { html: '<span style="font-size:96px;display:block;line-height:1.35">1993-07-28</span>' });
  keyed(cardV.tx).at(tY4, { html: 'Lua 1.0 · 未公开发布' });
  // 一次只亮一块：日期讲完换到版本，两块同时亮看不出此刻在讲哪一块
  light(cardY, [[tY1, tY2], [tY3, tY4]]);
  light(cardV, [[tY4, tY4 + 1.2]]);
  fadeIn(cardV.e, tV, { d: 0.4 }); sfx('pop', tV, { g: 0.45 });
  // 版本卡留到 i3 开头之后再退（「未公开发布」原来只稳定 1.6 秒）；「Lua」板 T('i3') + 0.85 才进场，不叠
  fadeOut(cardY.e, T('i3') + 0.4, { d: 0.4 });
  fadeOut(cardV.e, T('i3') + 0.4, { d: 0.4 });

  // 「Lua」这个词：名字本身做成一块板
  const cardH = plate(860, 230, 470, 200, { html: 'Lua', font: '400 160px "Inter", "Sans SC"', pad: '0 34px' });
  const cardL = plate(860, 470, 840, 100, { html: '葡萄牙语', font: '500 48px "Inter", "Sans SC"' });
  // r11：「葡萄牙语」原来 77.78 才进场，稳定只有 1.6 秒；提前到版本卡退完那一刻（76.83，旁白正念到「葡萄牙语」）
  const tH = T('i3') + 0.85, tL = T('i3') + 0.8, tL2 = T('i4') + 0.2, tL3 = T('i4') + 1.95;
  fadeIn(cardH.e, tH, { d: 0.4 }); sfx('blip', tH, { g: 0.5 });
  fadeIn(cardL.e, tL, { d: 0.4 }); sfx('pop', tL, { g: 0.45 });
  keyed(cardL.tx).at(tL2, { html: '葡语「月亮」' });
  // 先亮「Lua」这个词，等旁白说到意思时再换到下面那块
  light(cardH, [[tH, tL2]]);
  light(cardL, [[tL2, tL3 + 0.1]]);
  // 两块板留到绘图程序的源码进场前：i5–i6 讲标志上的月亮，右边正好是「葡语「月亮」」（此前 i4 一完就退，右半屏空 6 秒）
  fadeOut(cardH.e, T('i7') - 1.0, { d: 0.4 });
  fadeOut(cardL.e, T('i7') - 1.0, { d: 0.4 });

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
  // planet / moon 段与 orbit 段分成上下两块，接缝处不画边：orbit 段要到 i9 才进场，
  // 原来三段同在一块里，框先按九行的高度整块出现，下半截空着等了三秒多（F25）
  const secsA = psBlock([
    { t: '%-------------------------------------------------------------------- planet --', wrap: true, html: '%-------------------------------------------------------------------- ' + KW('planet') + ' --' },
    { t: 'PLANETCOLOR' },
    { t: '0 0 1 D' },
    { t: '%---------------------------------------------------------------------- moon --', wrap: true, html: '%---------------------------------------------------------------------- ' + KW('moon') + ' --' },
    { t: 'MOONCOLOR' },
    { t: '1 1 r D' },
  ]);
  const secsB = psBlock([
    { t: '%--------------------------------------------------------------------- orbit --', wrap: true, html: '%--------------------------------------------------------------------- ' + KW('orbit') + ' --' },
    { t: 'ORBITCOLOR' },
    { t: '0.03 setlinewidth' },
  ]);
  css(secsA.el, { paddingBottom: '0px', borderBottom: 'none' });
  css(secsB.el, { paddingTop: '0px', borderTop: 'none', top: (230 + secsA.el.offsetHeight) + 'px' });
  const secs = { el: [secsA.el, secsB.el], rows: [...secsA.rows, ...secsB.rows] };
  const showBlock = (b, t, gap) => { show(b.el, t, { y: 0, d: 0.3 }); show(b.rows, t + 0.2, { y: 0, d: 0.3, stagger: gap }); };
  const hideBlock = (b, t) => { b.rows.forEach((r) => fadeOut(r, t, { d: 0.3 })); fadeOut(b.el, t, { d: 0.3 }); };
  // r11：第三行 %%Creator 被 stagger 推迟到 90.86 才进，稳定只剩 1.6 秒；整块提前到 i6 说完后的停顿（89.51）
  // 并收紧行距，三行按原顺序一起进（同段的 %!PS-Adobe-2.0 与 %%Title 随整块提前，未单独改它们的时刻）
  showBlock(head0, T('i7') - 0.55, 0.05); sfx('whoosh', T('i7'), { g: 0.45 });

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
  bandStep(head0.rows[0], T('i7'), T('i7') + 0.85);
  bandStep(head0.rows[1], T('i7') + 0.9, T('i7') + 1.8);
  // 头部先退干净，零件代码再进场：planet/moon 先出，orbit 留到 i9 讲虚线时再进场
  hideBlock(head0, tPlanet - 1.0);
  // 框与第一行同时进场，不留一瞬只有左边竖线的空框
  show(secsA.el, tPlanet - 0.65, { y: 0, d: 0.3 }); sfx('whoosh', tPlanet - 0.65, { g: 0.4 });
  show(secs.rows.slice(0, 6), tPlanet - 0.65, { y: 0, d: 0.28, stagger: 0.12 });
  show(secsB.el, tDash - 0.35, { y: 0, d: 0.3 });
  show(secs.rows.slice(6), tDash - 0.35, { y: 0, d: 0.28, stagger: 0.14 });
  bandStep(secs.rows[0], tPlanet, tMoon);
  bandStep(secs.rows[3], tMoon, tDash);
  bandStep(secs.rows[6], tDash, tOrbit);
  bandStep(secs.rows[7], tOrbit, T('i10') - 0.6);
  const tagPlanet = partTag(600, 330, 'planet', '行星', tPlanet, [OX + K, OY]);
  const tagMoon = partTag(600, 165, 'moon', '月亮', tMoon, polar(RM, A0));
  const tagOrbit = partTag(600, 520, 'orbit', '轨道', tOrbit, polar(1.29289, 45));

  hideBlock(secs, T('i10') - 0.55);
  [tagPlanet, tagMoon, tagOrbit].forEach((tg) => { fadeOut(tg.e, T('i10') - 0.55, { d: 0.35 }); fadeOut(tg.ln, T('i10') - 0.55, { d: 0.35 }); });

  // i10–i25：标志收拢到左上偏下（x:120, y:220, S:250），把 x:460..1800 的 1340px 宽舞台留给宿主与 C 库架构图
  fromTo(logo, T('i10') - 0.45, { x: 0, y: 0, scale: 1 }, { x: 120 - LX, y: 220 - LY, scale: 250 / S, duration: 0.75, ease: 'power3.inOut', immediateRender: false });

  // ── 三、宿主与 C 库（宽幅双列架构图：左列 x:460..940，140px 横沟，右列 x:1080..1580，下方宿主终端 x:960..1780）──
  const hostA = addBevel(frame(world, { x: 960, y: 665, w: 820, h: 280 }), 820, 280, 9, 'white');
  const capA = h('div', 'head', hostA, '命令行程序 lua');
  wipe(hostA, T('i10'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('i10'), { g: 0.45 });
  const tm = term(world, { x: 988, y: 734, w: 764, size: 36 });
  // i10–i11 只讲命令行程序：终端先放在画面中央，i12 讲 lua.c 之前再让到右下角，给库与宿主的关系图腾地方
  // （原来一开始就停在右下角，上方与中间大片空白十秒）
  const tSlide = T('i12') - 0.3;
  fromTo([hostA, tm.el], tSlide, { x: -410, y: -265 }, { x: 0, y: 0, duration: 0.8, ease: 'power3.inOut' });
  sfx('whoosh', tSlide, { g: 0.35 });
  // 命令行程序一露面就把命令敲上去
  const tType = T('i10') + 0.3;
  const cmdRow = tm.cmd('lua 02_counter.lua', tType, { cps: 22, cursorUntil: T('i11', '脚本的名字') + 0.4 });
  cmdRow.row.style.position = 'relative';
  for (const ch of cmdRow.row.children) ch.style.position = 'relative';
  vanish(cmdRow.row, 0); appear(cmdRow.row, tType);
  const tOut = T('i11', '脚本的名字');
  const outs = DATA.counter.out.map((line, i) => {
    const r = tm.out(line, tOut + i * 0.4);
    r.style.fontSize = '28px'; r.style.lineHeight = '1.36';
    return r;
  });
  outs.forEach((r, i) => sfx('pop', tOut + i * 0.4, { g: 0.4 }));
  // 终端压淡必须先于 bandStep 注册，确保任意 seek 顺序下 effOp(el) 都是当帧值
  F((t) => {
    const k = curve(t, [[T('i12') + 0.2, T('i12') + 0.65, 1, DIMT], [T('i13'), T('i13') + 0.45, DIMT, 1]], 1);
    for (const el of [cmdRow.row, ...outs]) el.style.opacity = k;
  });
  // hostA 整块亮起到 i11 前结束，接着再单行点亮命令行与回显，不叠双层深蓝条
  bandStep(cmdRow.row, T('i11'), tOut);
  outs.forEach((r, i) => bandStep(r, tOut + i * 0.4, i < 3 ? tOut + (i + 1) * 0.4 : tOut + 1.9));

  const hostB = addBevel(frame(world, { x: 460, y: 420, w: 480, h: 165 }), 480, 165, 9, 'white');
  const capB = h('div', 'head', hostB, '别的 C 程序');
  const hostT1 = h('div', 'abs', hostB, '链接 Lua 的 C 库');
  px(hostT1, 24, 78); hostT1.style.font = '500 28px "Inter", "Sans SC"'; hostT1.style.color = NAVY;
  const hostT2 = h('div', 'abs', hostB, '调用库里的函数');
  px(hostT2, 24, 118); hostT2.style.font = '500 28px "Inter", "Sans SC"'; hostT2.style.color = NAVY;
  fadeIn(hostT1, T('i15') + 0.5, { d: 0.35 }); fadeIn(hostT2, T('i15') + 0.85, { d: 0.35 });
  wipe(hostB, T('i15'), { dir: 'l', d: 0.6 }); sfx('pop', T('i15'), { g: 0.45 });

  const lib = addBevel(frame(world, { x: 1080, y: 420, w: 500, h: 165 }), 500, 165, 9, 'white');
  const capL = h('div', 'head', lib, 'C 库');
  const libT1 = h('div', 'abs', lib, 'lua.h · lauxlib.h');
  px(libT1, 24, 78); libT1.style.font = '500 28px "Mono", "Sans SC"'; libT1.style.color = NAVY;
  const libT2 = h('div', 'abs', lib, 'lualib.h · luaconf.h');
  px(libT2, 24, 118); libT2.style.font = '500 28px "Mono", "Sans SC"'; libT2.style.color = NAVY;
  wipe(lib, T('i13'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('i13'), { g: 0.45 });
  fadeIn(libT1, T('i13') + 0.5, { d: 0.35 }); fadeIn(libT2, T('i13') + 0.85, { d: 0.35 });

  const script = addBevel(frame(world, { x: 1080, y: 185, w: 500, h: 145, cls: 'navy' }), 500, 145, 9, 'lav');
  const capS = h('div', 'head', script, 'Lua 脚本');
  const scriptName = txt(world, 1108, 268, '02_counter.lua', 'tag');
  wipe(script, T('i14') + 0.1, { dir: 'l', d: 0.6 }); sfx('pop', T('i14') + 0.1, { g: 0.45 });
  fadeIn(scriptName, T('i14') + 0.7, { d: 0.35 });

  // 三个动作徽标：整齐停靠在各自箭头旁边的 80–90px 通道内，全部落在 SAFE.r=1800 之内
  const chipLoad = plate(1360, 345, 220, 60, { html: '加载脚本', font: '500 28px "Inter", "Sans SC"', color: INK, pad: '0 18px', center: true });
  const chipLink = plate(910, 596, 300, 58, { html: '链接 · 调用函数', font: '500 28px "Inter", "Sans SC"', color: INK, pad: '0 18px', center: true });
  const chipBack = plate(1470, 596, 220, 58, { html: '结果取回', font: '500 28px "Inter", "Sans SC"', color: INK, pad: '0 18px', center: true });
  // Lua 没有「主程序」：挂在收拢后的标志正下方（x=120..370，中线 x=245）
  const chipMain = plate(145, 514, 200, 78, { html: '主程序', font: '500 32px "Inter", "Sans SC"', color: INK, center: true });
  const linkMain = wire(ov, [245, 474], [245, 510], { color: 'navy', w: 2.5, arrow: false });
  const tLink = T('i14', '链接进来'), tLoad = T('i14', '加载脚本');
  fadeIn(chipLoad.e, tLoad - 0.2, { d: 0.35 });
  fadeIn(chipLink.e, tLink + 0.15, { d: 0.35 });
  fadeIn(chipBack.e, T('i17', '取回去') + 0.15, { d: 0.35 });
  // 四条通道箭头：严格起止于各框外缘，绝不刺入框内；arrowBack 向下指向宿主（匹配「结果取回」）
  const arrowLoad = lead([1330, 418], [1330, 334], tLoad - 0.65, { color: 'navy', w: 3, d: 0.6 });
  const arrowOther = lead([944, 502], [1074, 502], T('i15') + 0.2, { color: 'ink', w: 3, d: 0.5 });
  const arrowHostLink = lead([1230, 663], [1230, 589], tLink, { color: 'ink', w: 3, d: 0.6 });
  const arrowBack = lead([1440, 587], [1440, 661], T('i17', '取回去'), { color: 'ink', w: 3, d: 0.6 });
  keyed(chipBack.tx).at(T('i21', '宿主') + 0.1, { html: '回到宿主' });
  // 「主程序」牌：原先 i20 句首亮起、142.7 就退场，旁白念到「没有自己的『主程序』」（142.7–143.8）时它已经不在了。
  // 现在句首亮起，念到「没有」时退回白底、虚线框、一道横线划掉；下一句「它总在某个宿主里运行」开口时才退场
  const tNoMain = T('i20', '没有');
  fadeIn(chipMain.e, T('i20') + 0.1, { d: 0.35 }); sfx('pop', T('i20') + 0.1, { g: 0.45 });
  wireIn(linkMain, T('i20') + 0.1, 0.4);
  light(chipMain, [[T('i20') + 0.1, tNoMain - 0.05]]);
  const strike = h('div', 'abs', chipMain.e);
  px(strike, 22, 36, 156, 4);
  css(strike, { background: INK, transformOrigin: '0 50%' });
  fromTo(strike, tNoMain, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power2.out' });
  sfx('tick', tNoMain, { g: 0.35 });
  F((t) => { const bs = t >= tNoMain ? 'dashed' : 'solid'; if (chipMain.e.style.borderStyle !== bs) chipMain.e.style.borderStyle = bs; });
  fadeOut(chipMain.e, T('i21') + 0.1, { d: 0.4 });
  to(linkMain, T('i21') + 0.1, { opacity: 0, duration: 0.4 });
  light(chipLoad, [[tLoad - 0.2, tLoad + 1.1], [T('i16') + 1.2, T('i17') - 0.1]]);
  light(chipLink, [[tLink + 0.15, tLink + 1.1], [T('i16') + 2.6, T('i17') - 0.1]]);
  light(chipBack, [[T('i17', '取回去') + 0.15, T('i18') - 0.2], [T('i21', '宿主') + 0.1, T('i21', '宿主') + 1.0]]);

  // 手册把这样的程序叫作宿主：克制的编辑风注解卡片（不闪成厚重深蓝砖，保留 data-gloss="宿主"）
  const gl = gloss(world, { x: 460, y: 185, w: 480, term: '宿主', text: '链接了 Lua 的 C 库、并调用库中函数的程序' });
  css(gl, {
    padding: '18px 22px',
    borderLeft: '6px solid #000080',
    borderTop: '1px solid #D8DCF0',
    borderRight: '1px solid #D8DCF0',
    borderBottom: '1px solid #D8DCF0',
    background: '#F6F7FC',
    fontSize: '28px',
    lineHeight: '1.48',
  });
  let glLast = null;
  F((t) => {
    const hot = t >= T('i18') + 0.1 && t < T('i19') - 0.1;
    if (hot === glLast) return;
    glLast = hot;
    gl.style.backgroundColor = hot ? '#E8E9FF' : '#F6F7FC';
  });
  fadeIn(gl, T('i18') + 0.1, { d: 0.45 });
  keyed(capA).at(T('i18') + 0.1, { html: '宿主 · 命令行程序 lua' });
  keyed(capB).at(T('i18') + 0.1, { html: '宿主 · 别的 C 程序' });
  sfx('blip', T('i18'), { g: 0.5 });

  // lua 只是个小程序：lua.c 有 794 行（放在左架构列，C 库与别的 C 程序出现前收走）
  const chipC = plate(460, 384, 240, 72, { html: 'lua.c', font: '500 32px "Mono", "Sans SC"', color: INK });
  const numBox = plate(460, 472, 380, 124, { font: '500 92px "Mono", "Sans SC"', pad: '0 20px' });
  const numSpan = h('span', '', numBox.tx); numSpan.style.font = '500 92px "Mono", "Sans SC"';
  const unit = h('span', '', numBox.tx, ' 行'); unit.style.font = '500 30px "Sans SC"';
  fadeIn(chipC.e, T('i12') + 0.2, { d: 0.3 }); fadeIn(numBox.e, T('i12') + 0.9, { d: 0.3 });
  // r11：数字原先在念到「794」前 1.1 秒就数完。改成念到「794」时到位；数完之前不点亮，念到「只有 794 行」才亮
  countTo(numSpan, 0, 794, T('i12') + 0.9, T('i12', '794') - 0.1 - T('i12') - 0.9, (v) => String(Math.round(v)));
  sfx('blip', T('i12') + 0.2, { g: 0.5 });
  light(chipC, [[T('i12') + 0.2, T('i12') + 1.4], [T('i12', '源码') + 0.2, T('i12', '只有') + 0.15]]);
  light(numBox, [[T('i12', '只有') + 0.15, T('i13') - 0.4]]);
  fadeOut(chipC.e, T('i13') - 0.35, { d: 0.35 }); fadeOut(numBox.e, T('i13') - 0.35, { d: 0.35 });

  // 「此刻正在讲」的几块大板：谁在被讲，谁就填成实心深蓝
  lightFrame(lib, capL, [[T('i13'), Tend('i13')], [tLink + 1.8, tLink + 2.9]], [libT1, libT2]);   // r11：原先在念到「C 库」之前就熄了
  lightFrame(script, capS, [[T('i14') + 0.1, tLoad + 1.1], [T('i16'), T('i16') + 1.1]], [scriptName]);
  lightFrame(hostB, capB, [[T('i15'), T('i15') + 1.2]], [hostT1, hostT2]);
  // 终端里的字在宿主板变深蓝时也要反白（与 cmdRow.row 单行高亮错开，绝不叠双层深蓝条）
  const termTexts = [cmdRow.row, cmdRow.row.querySelector('.pr')].concat(outs);
  const termBase = termTexts.map((e) => getComputedStyle(e).color);
  const hostABar = h('i', 'bar', hostA); hostA.insertBefore(hostABar, hostA.children[1] || null);
  // r11：i19 整块亮到句末，中间 3.2 秒只有宿主板一条深蓝（像素静止闸门报 STILL）。
  //      改成念到「命令」时整块熄掉、只留命令行那一行（cmdRow.row）的单行高亮，两段同一帧交接，不叠双层深蓝
  const tCmd = T('i19', '命令') - 0.05;
  bandStep(cmdRow.row, tCmd, Tend('i19') + 0.15);
  F((t) => {
    const a = T('i19') - 0.3, b = tCmd, c = T('i21') - 0.05, d2 = Tend('i21') + 0.15;   // r11：i19 的窗原先在念到「lua」前就结束（现改为念到「命令」交接给单行高亮），i21 的窗在念到「宿主」前就结束
    // r11：原先在 i11 前留了 0.15 秒空隙，整块熄灭时终端字会白→黑→白闪一下（闪烁扫描报出）；
    // 改成与单行高亮同一时刻交接：t < T('i11') 整块亮，t >= T('i11') 单行亮，两段仍不重叠
    const e3 = T('i10', 'lua') + 0.2, f3 = T('i11');
    let on = false, wa = 0, wb = 0;
    for (const [x, y] of [[a, b], [c, d2], [e3, f3]]) if (t >= x && t < y) { on = true; wa = x; wb = y; break; }
    if (on && effOp(hostA) < BARGATE) on = false;
    hostABar.style.opacity = on ? '1' : '0';
    capA.style.background = on ? NAVY : INK;
    if (hostA._bevel) hostA._bevel.paint(on ? 'navy' : hostA._bevel.base);
    termTexts.forEach((e, i) => { e.style.color = on ? '#FFFFFF' : termBase[i]; });
    if (on) softenCode(hostABar, t, wa, wb);
  });

  // ── 四、luac 与发布包 ──
  const luac = addBevel(frame(world, { x: 1080, y: 185, w: 500, h: 150 }), 500, 150, 9, 'white');
  const capL2 = h('div', 'head', luac, 'luac');
  const luacT1 = h('div', 'abs', luac, '编译与反汇编工具');
  px(luacT1, 24, 78); luacT1.style.font = '500 30px "Inter", "Sans SC"'; luacT1.style.color = NAVY;
  wipe(luac, T('i22') + 0.3, { dir: 'l', d: 0.6 }); sfx('pop', T('i22') + 0.3, { g: 0.45 });
  fadeIn(luacT1, T('i22') + 0.55, { d: 0.35 });
  fadeOut(script, T('i22') + 0.05, { d: 0.3 }); fadeOut(capS, T('i22') + 0.05, { d: 0.3 }); fadeOut(scriptName, T('i22') + 0.05, { d: 0.3 });
  fadeOut(lib, T('i22') - 0.1, { d: 0.35 }); fadeOut(capL, T('i22') - 0.1, { d: 0.35 });
  hudFile(T('i12'), 'lua.c'); hudFile(T('i22'), 'luac.c');
  lightFrame(luac, capL2, [[T('i22') + 0.3, T('i22') + 1.9]], [luacT1]);

  // luac 演示放在左下留白区（x:120..900, y:632..888），与 hostB(y<=585) 和 hostA(x>=960) 各自留足空隙
  const tmL = term(world, { x: 120, y: 632, w: 780, size: 34 });
  const tLuac = T('i22') + 0.4;
  const cmdL = tmL.cmd('luac -l 02_counter.lua', tLuac, { cps: 18, cursorUntil: T('i23') + 1.0 });
  cmdL.row.style.position = 'relative';
  for (const ch of cmdL.row.children) ch.style.position = 'relative';
  vanish(cmdL.row, 0); appear(cmdL.row, tLuac);
  hl(cmdL.row, tLuac + 0.6, T('i23'));
  const lst = code(world, { x: 120, y: 696, w: 780, lines: DATA.counter.listing[0].code.slice(0, 4).map((c) => [null, '  ' + c.pc + '  ' + c.op + '  ' + c.args + (c.cmt && c.cmt !== '<address>' ? '  ' + c.cmt : '')]), kind: 'c', size: 28, ln: false });
  show(lst.el, T('i23'), { y: 0, d: 0.3 });
  show(lst.rows, T('i23') + 0.1, { y: 0, d: 0.3, stagger: 0.45 });
  sfx('blip', T('i23'), { g: 0.45 });
  lst.rows.forEach((r, i) => hl(r, T('i23') + 0.15 + i * 0.75, T('i23') + 0.15 + (i + 1) * 0.75));
  fadeOut(lst.el, T('i24') - 0.2, { d: 0.35 });
  fadeOut(lst.rows, T('i24') - 0.2, { d: 0.35 });
  fadeOut(cmdL.row, T('i24') - 0.2, { d: 0.35 });
  fadeOut(luac, T('i24') - 0.15, { d: 0.35 }); fadeOut(capL2, T('i24') - 0.15, { d: 0.35 });
  fadeOut(chipLoad.e, T('i22') - 0.1, { d: 0.35 }); fadeOut(chipLink.e, T('i22') - 0.1, { d: 0.35 }); fadeOut(chipBack.e, T('i22') - 0.1, { d: 0.35 });
  fadeOut(arrowLoad, T('i22') - 0.1, { d: 0.35 });
  fadeOut(arrowHostLink, T('i22') - 0.1, { d: 0.35 });
  to(arrowBack, T('i22') - 0.1, { opacity: 0, duration: 0.35 });
  fadeOut(arrowOther, T('i22') - 0.1, { d: 0.35 });

  // 建筑感 3D 斜二测发布包容器（398,643 B），内置六个斜二测模块块
  const pack = addBevel(frame(world, { x: 460, y: 192, w: 1300, h: 420, cls: 'navy' }), 1300, 420, 16, 'sheet');
  const capPack = h('div', 'head', pack, '<span>发布包 · lua-5.5.1.tar.gz</span><span style="font-weight:700">398,643 B</span>');
  css(capPack, { display: 'flex', justifyContent: 'space-between', alignItems: 'center' });
  wipe(pack, T('i24'), { dir: 'l', d: 0.8 }); sfx('whoosh', T('i24'), { g: 0.5 });
  fadeOut(hostB, T('i24') - 0.1, { d: 0.35 });
  fadeOut(capB, T('i24') - 0.1, { d: 0.35 });
  fadeOut(gl, T('i24') - 0.4, { d: 0.35 });

  const mkTile = (x, y, w, hh, main, sub) => {
    const html = '<span class="t-m" style="font:700 32px/1.15 Mono,\'Sans SC\'">' + esc(main) + '</span>'
      + (sub ? '<span class="t-s" style="font:400 26px/1.2 Inter,\'Sans SC\'">' + esc(sub) + '</span>' : '');
    const sb = slab3d(world, { x, y, w, h: hh, d: 9, theme: 'white', text: html, raw: true });
    sb.el.style.backgroundColor = OBOX_THEMES.white.front;
    return sb;
  };
  const lightSlab = (sb, t0, t1) => {
    let last = '';
    F((t) => {
      const st = (t >= t0 && t < t1 && effOp(sb.el) >= BARGATE) ? 'navy' : (t >= t1 ? 'lav' : 'white');
      if (st === last) return;
      last = st;
      sb.setTheme(st);
      sb.el.style.backgroundColor = OBOX_THEMES[st].front;
      const subEl = sb.v.querySelector('.t-s');
      if (subEl) subEl.style.color = st === 'navy' ? '#D8DAFF' : (st === 'lav' ? '#000080' : '#5A5A5A');
    });
  };
  const tBytes = mkTile(492, 286, 364, 124, '398,643 B', '解压后约 1.5 MB');
  const tLines = mkTile(492, 440, 364, 124, '32 202 行 C', '核心与全部源码');
  const tLua = mkTile(892, 286, 404, 124, 'lua.c', '命令行宿主');
  const tileLuac = mkTile(1326, 286, 404, 124, 'luac.c', '编译与反汇编工具');
  const tStd = mkTile(892, 440, 404, 124, '标准库', '12 个库文件');
  const tMan = mkTile(1326, 440, 404, 124, '参考手册', '完整语言与 API 文档');

  // r11：i24 整句讲的都是压缩后的体积 —— 字节数块从出现一直亮到句尾（原先在念到「400 KB」之前就熄了，亮的反而是行数块）
  fadeIn(tBytes.el, T('i24') + 0.7, { d: 0.35 }); lightSlab(tBytes, T('i24') + 0.7, Tend('i24'));
  // 行数块只是背景事实（开场 o13 已讲过 32202 行），不抢高亮
  fadeIn(tLines.el, T('i24') + 1.4, { d: 0.35 });
  // i25：四块内容先成组进场，再随旁白逐个点亮（原先每块到念到时才淡入，亮不到半秒就换）
  const tPack = T('i25') - 0.25, tLang = T('i25', '语言') + 0.15, tStd0 = T('i25', '标准库'), tMan0 = T('i25', '参考手册');
  fadeIn(tLua.el, tPack, { d: 0.35 });
  fadeIn(tileLuac.el, tPack + 0.08, { d: 0.35 });
  fadeIn(tStd.el, tPack + 0.16, { d: 0.35 });
  fadeIn(tMan.el, tPack + 0.24, { d: 0.35 });
  lightSlab(tLua, tLang, tStd0); lightSlab(tileLuac, tLang, tStd0); sfx('pop', tLang, { g: 0.45 });
  lightSlab(tStd, tStd0, tMan0); sfx('pop', tStd0, { g: 0.45 });
  lightSlab(tMan, tMan0, Tend('i25') + 0.1); sfx('pop', tMan0, { g: 0.45 });

  // 镜头只在换话题时移动一次，停下就不动（第 10 稿；此前是 92 秒的缓慢横移，看不出目的，还让字的边缘一直在晃）
  // 开头只有标志与年份，推近；讲标志的绘图程序时退开，容下右侧源码；讲命令行程序时对准标志与终端；最后回到全景
  cam.track(s.start, { x: 857, y: 373, z: 1.36 }, [
    [T('i3') - 0.45, { x: 951, y: 463, z: 1.08 }, 1.3],
    [T('i10') - 0.45, { x: 769, y: 433, z: 1.39 }, 1.3],
    [T('i12') - 0.45, { x: 960, y: 540, z: 1 }, 1.3],
  ]);
});
