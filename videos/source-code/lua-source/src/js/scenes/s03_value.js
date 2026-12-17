// value：一个值。变量没有类型，类型跟着值走；解释器里每个值是 16 个字节——8 字节的 Value、1 字节的标签、7 字节对齐；
//        标签的 8 个位；堆对象与它们的公共头；最后是短字符串的驻留。
// 画面：左栏是正在读的源码（Lua 程序 → lobject.h → lstring.c），右栏是本章的主对象——x 的那个值格：
//        先是「值 | 标签」，再展开成 16 个字节、标签的 8 个位、它指向的堆对象，最后换成全局字符串表。
// 事实：FACTS F19–F23、P06–P08、Q01、Q14；lobject.h、lstring.c、lstring.h 原文；DATA.chapters.value 的程序与真实回显。
// 节奏：预览的静止门槛是像素级的——只认「相对上一次变化累计的面积 × 与底色的亮度差」。
//       所以此刻正在讲的对象一律做成实心深蓝底 + 白字（lite），讲过后退回白底或浅紫；
//       代码行的高亮带跟着旁白逐句移动，每句至少换一次落点。
scene('value', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  const V = DATA.chapters.value, OUT = V.runs[0].out;
  const HL = '#D0D0FF', PAGE = '#FFFFFF', RULE = '#CCCCCC';
  const LX = 120, LW = 730;
  hudFile(c0, 'c04_value.lua');

  // ── 小工具 ──
  const fin = (e, t, d = 0.4) => fadeIn(e, t, { d });
  // 只退不动的淡出：fadeOut 走 hide()，它把 x/y 归零并带 overwrite —— 位移过的元素会被滑回原位。
  // 这里也不写死起点的不透明度：被 dim() 压到 0.71 的元素若从 1 起手淡出，会先跳回不透明，
  // 合成色在一帧内回到原值，看上去是闪了一下。to() 从当下的不透明度起手。
  const fout = (e, t, d = 0.35) => to(e, t, { autoAlpha: 0, duration: d, ease: 'power2.in' });

  // 「此刻正在讲」= 实心深蓝底 + 白字；讲过后退回白底或浅紫 #D0D0FF。
  // 底色与字色按 t 直接算（不叠补间，正放倒放一致）；同一处可以登记多段，每一帧取最后开始的那一段。
  // .plate 是压在格子里的那块小底（盖住后面的格线），跟着格子的底色一起走。
  const LITE = new Map();
  // 状态：'n' 实心深蓝（此刻正在讲）｜'p' 浅紫（讲过／相关）｜'w' 白底。
  // lite(元素, 起, 止, {after}) 或 lite(元素, [[时刻, 状态], …])；底色与字色按 t 直接算，正放倒放一致。
  // 支持普通 DOM 格与斜二测 3D 体块（e._obox）；带 e._softPast 的列表行讲过后退回轻灰蓝 #F0F1FC。
  const lite = (els, t0, t1 = Infinity, o = {}) => {
    const seq = Array.isArray(t0) ? t0 : [[t0, 'n'], [t1 === Infinity ? null : t1, o.after === 'hl' ? 'p' : 'w']];
    for (const e of [].concat(els)) {
      if (!LITE.has(e)) {
        const ts = e._obox ? [] : [e, ...e.querySelectorAll('*')].filter((n) => n.classList.contains('v') || ((n.textContent || '').trim() && n.children.length === 0));
        LITE.set(e, {
          bg0: getComputedStyle(e).backgroundColor,
          ts: ts.map((n) => ({ el: n, c0: getComputedStyle(n).color })),
          plates: [...e.querySelectorAll('.plate')],
          ivs: [],
        });
      }
      LITE.get(e).ivs.push(...seq.filter((p) => p[0] != null));
    }
  };
  // 某个元素此刻的状态（'n' 实心深蓝 / 'p' 浅紫 / 'w' 白底 / null 还没开始）
  const liteState = (e, t) => {
    const o = LITE.get(e); if (!o) return null;
    if (!o.sorted) { o.ivs.sort((a, b) => a[0] - b[0]); o.sorted = true; }
    let idx = -1;
    for (let i = 0; i < o.ivs.length; i++) if (t >= o.ivs[i][0]) idx = i;
    return idx < 0 ? null : o.ivs[idx][1];
  };
  F((t) => {
    for (const [e, o] of LITE) {
      if (!o.sorted) { o.ivs.sort((a, b) => a[0] - b[0]); o.sorted = true; }
      let idx = -1;
      for (let i = 0; i < o.ivs.length; i++) if (t >= o.ivs[i][0]) idx = i;
      const st = idx < 0 ? null : o.ivs[idx][1];
      if (e._obox) {
        const th = st === 'n' ? 'navy' : st === 'p' ? 'lav' : (e._oboxBase || 'white');
        if (e._oboxCur !== th) {
          e._oboxCur = th;
          e._obox.setTheme(th);
          e.style.backgroundColor = th === 'hollow' ? 'transparent' : OBOX_THEMES[th].front;
        }
        continue;
      }
      let bg = o.bg0;
      if (st === 'n') bg = 'rgb(0,0,128)';
      else if (st === 'p') bg = e._softPast ? 'rgb(240,241,252)' : 'rgb(208,208,255)';
      else if (st === 'w') bg = 'rgb(255,255,255)';
      e.style.backgroundColor = bg;
      for (const q of o.ts) q.el.style.color = st === 'n' ? 'rgb(255,255,255)' : q.c0;
      for (const p of o.plates) p.style.backgroundColor = bg;
    }
  });
  // 斜二测 3D 体块（与 lite() 无缝联动，平涂零阴影）
  const cell3d = (x, y, w, hh, d, baseTheme, text = '', size = 28) => {
    const sb = slab3d(world, { x, y, w, h: hh, d, theme: baseTheme, text, size });
    sb.el._obox = sb;
    sb.el._oboxBase = baseTheme;
    sb.el.style.backgroundColor = baseTheme === 'hollow' ? 'transparent' : OBOX_THEMES[baseTheme].front;
    return sb;
  };

  // 列表里「正在讲的那一项」：变蓝、加粗（只用在不受 lite 管理的文字上）
  // 按 t 直接写（不用颜色补间）：补间记下的起点色会混进 dimPass 的对比度补偿色，倒着 seek 与顺着播不一致（scan NONDET t=396.9）
  const cur = (el, t0, t1) => F((t) => {
    const on = t >= t0 && (t1 == null || t < t1);
    el.style.color = on ? NAVY : '';
    el.style.fontWeight = on ? '700' : '';
  });
  // 等宽文字；文字包在定位的 span 里，之后可以垫高亮条
  const mono = (x, y, html, size, cls = '') => {
    const e = txt(world, x, y, '<span class="v">' + html + '</span>', 'mono ' + cls);
    e.style.fontSize = size + 'px'; e.style.lineHeight = '1.2';
    return e;
  };
  const ctr = (e, w) => { e.style.width = w + 'px'; e.style.textAlign = 'center'; return e; };
  // 给一个元素里的文字垫高亮条（文字先包进定位的 span，压在条上）
  const hlText = (el, t0, t1, o) => {
    if (!el._w) { const w = h('span', '', el); w.style.position = 'relative'; w.innerHTML = el.innerHTML; el.innerHTML = ''; el.appendChild(w); el._w = w; }
    return hl(el, t0, t1, o);
  };
  const lua = (lines, y = 210, w = LW) => code(world, { x: LX, y, w, lines: lines.map((t) => [null, t]), kind: 'lua', size: 30, ln: false });
  const csrc = (lines, y = 210, w = LW, size = 30) => code(world, { x: LX, y, w, lines, kind: 'c', size });
  const tx = (blk, i) => blk.rows[i].querySelector('.tx');
  const wrap = (s, at) => [s.slice(0, at), '    ' + s.slice(at)];

  // ── A：同一个变量 x，三次赋值（v1–v3）──
  // 章节卡盖着的前三秒里场景里不放文字（卡上本章涉及的文件在逐个点亮）；卡收走时源码与命令一起进场
  const tOpen = c0 + 0.1;
  const fName = txt(world, LX, 172, 'c04_value.lua', 'lab navy');
  fin(fName, tOpen, 0.3);
  const codeA = lua(V.src.slice(1, 7));
  wipe(codeA.el, tOpen + 0.1, { dir: 'l', d: 0.6 });
  const tm = term(world, { x: LX, y: 560, w: LW, size: 36 });
  // r11：G2-15 命令打完就收起光标，不再让光标空闪到 v13 结束
  const cmd = tm.cmd('lua c04_value.lua', tOpen + 0.9, { cps: 22, cursorUntil: tOpen + 0.9 + 17 / 22 });
  appear(cmd.row, tOpen + 0.85);

  const AX = 1010, AW = 340, AG = 220, AY = [300, 470, 640], AH = 110;
  // 列头往上提：原来贴着 250 起的深蓝格，字被格边切掉
  const hdV = ctr(txt(world, AX, 186, '值', 'lab'), AW), hdG = ctr(txt(world, AX + AW, 186, '标签', 'lab'), AG);
  const tA = [T('v1', '先放'), T('v1', '再放字符串'), T('v1', '最后放一张表')];
  const tG = [T('v2', 'number'), T('v2', 'string'), T('v2', 'table')];
  fin(hdV, tA[0] - 0.1); fin(hdG, T('v2') - 0.1);
  const aRows = [['1', 'number'], ['"one"', 'string'], ['{}', 'table']].map(([v, g], i) => {
    const lab = mono(940, AY[i] + 32, 'x', 44, 'navy');
    const cv = cell(world, { x: AX, y: AY[i], w: AW, h: AH, text: v });
    const cg = cell(world, { x: AX + AW, y: AY[i], w: AG, h: AH, text: g, cls: 'nav' });
    fin(lab, tA[i] - 0.35, 0.3);
    pop(cv, tA[i], { from: 1.12, g: 0.45 });
    lite(cv, tA[i], i < 2 ? tA[i + 1] : T('v2') - 0.12, { after: 'hl' });
    pop(cg, tG[i], { from: 1.12, g: 0.45 });
    lite(cg, tG[i], i < 2 ? tG[i + 1] : T('v3'), { after: 'hl' });
    return { lab, cv, cg };
  });
  hl(codeA.rows[0], tA[0] - 0.1, tA[1] - 0.1);
  hl(codeA.rows[2], tA[1], tA[2] - 0.1);
  hl(codeA.rows[4], tA[2], T('v2') - 0.1);
  hl(codeA.rows[1], tG[0] - 0.2, tG[1] - 0.2);
  hl(codeA.rows[3], tG[1], tG[2] - 0.2);
  hl(codeA.rows[5], tG[2], Tend('v2') + 0.2);
  [0, 1, 2].forEach((i) => { const r = tm.out(OUT[i], tG[i] + 0.25); hl(r, tG[i] + 0.25, tG[i] + 1.1, { d: 0.2, out: 0.3 }); });
  // v3「变量没有类型，类型跟着值走」：三行依次亮起来——值格与标签格成对地深蓝，再一起退回浅紫
  const tV3 = T('v3', '类型跟着');
  const tV3s = [T('v3'), tV3, tV3 + 1.0];
  aRows.forEach((r, i) => {
    hlText(r.lab, tV3s[i], tV3s[i] + 0.85, { d: 0.2, out: 0.3 });
    lite([r.cv, r.cg], tV3s[i], i < 2 ? tV3s[i + 1] : Tend('v3') + 0.3, { after: 'hl' });
  });
  hl(codeA.rows[0], T('v3'), tV3s[1] - 0.05);
  hl(codeA.rows[1], tV3s[1] - 0.05, Tend('v3') + 0.3);

  // ── B：整数与浮点数（v4–v13）──
  const tB = T('v4') - 0.3;
  aRows.forEach((r) => { fout(r.lab, tB); fout(r.cv, tB); fout(r.cg, tB); });
  fout(codeA.el, tB);
  const codeB = lua([...wrap(V.src[7], V.src[7].indexOf(' 3 ==')), ...wrap(V.src[8], V.src[8].indexOf(' math.mininteger')), V.src[9]]);
  wipe(codeB.el, T('v4') - 0.1, { dir: 'l', d: 0.5 });
  hl(codeB.rows[0], T('v4'), T('v7') - 0.1);
  // 1) 3 与 3.0：值相同，标签不同
  const b1 = cell(world, { x: AX, y: 250, w: AW, h: AH, text: '3' }), b1t = cell(world, { x: AX + AW, y: 250, w: AG, h: AH, text: 'integer', cls: 'nav' });
  const b2 = cell(world, { x: AX, y: 400, w: AW, h: AH, text: '3.0' }), b2t = cell(world, { x: AX + AW, y: 400, w: AG, h: AH, text: 'float', cls: 'nav' });
  pop(b1, T('v5', 'type'), { from: 1.12, g: 0.45 }); lite(b1, T('v5', 'type'), T('v6') - 0.05, { after: 'hl' });
  pop(b1t, T('v5', 'integer'), { from: 1.12, g: 0.45 }); lite(b1t, T('v5', 'integer'), T('v6') - 0.05, { after: 'hl' });
  pop(b2, T('v6', 'type'), { from: 1.12, g: 0.45 }); lite(b2, T('v6', 'type'), T('v7') - 0.05, { after: 'hl' });
  pop(b2t, T('v6', 'float'), { from: 1.12, g: 0.45 }); lite(b2t, T('v6', 'float'), T('v7') - 0.05, { after: 'hl' });
  const eq = mono(1590, 292, '3 == 3.0', 36, 'ink');
  const tru = cell(world, { x: 1580, y: 340, w: 200, h: 96, text: 'true', cls: 'nav' });
  tru.firstChild.style.fontSize = '56px';
  fin(eq, T('v7'), 0.3);
  pop(tru, T('v7', '成立'), { from: 1.2, g: 0.55 }); lite(tru, T('v7', '成立'), T('v8') - 0.1, { after: 'hl' });
  const o4 = tm.out(OUT[3], T('v7', '成立') + 0.3); hl(o4, T('v7', '成立') + 0.3, T('v8') - 0.1);
  const tOnly = T('v7', '只看');
  lite([b1, b2], T('v7', '='), tOnly, { after: 'hl' });
  dim([b1t, b2t], tOnly - 0.1, Infinity, DIMT);
  // v7「比较时只看数值」：紧贴右侧 3 == 3.0 → true 下方的集成标注，念到「只看」时同步深蓝反白强调
  const onlyVal = h('div', 'abs', world, '比较时只看数值');
  px(onlyVal, 1580, 448, 220, 48);   // 与 true 格左缘对齐，不压到 float 标签格（原来左伸 16px）
  css(onlyVal, {
    background: 'var(--hl-soft)',
    borderLeft: '5px solid var(--navy)',
    color: NAVY,
    font: '500 28px/48px "Inter","Sans SC"',
    textAlign: 'center',
    boxSizing: 'border-box',
  });
  let ovHot = null;
  F((t) => {
    const on = t >= tOnly && t < T('v8') - 0.1;
    if (on === ovHot) return;
    ovHot = on;
    onlyVal.style.backgroundColor = on ? NAVY : '#E8E9FF';
    onlyVal.style.color = on ? '#FFFFFF' : NAVY;
  });
  // 「比较时只看数值」从「比较」起就在（淡紫），说到「只看」再转深蓝：原来只稳定 2.4 秒，不够读（readable F04）
  fin(onlyVal, T('v7', '比较') - 0.05, 0.35);
  const tB2 = T('v8') - 0.1;
  fout(onlyVal, tB2, 0.3);
  hl(codeB.rows[1], T('v7'), T('v8') - 0.1);
  const beat1 = [b1, b2, eq, tru], tags1 = [b1t, b2t];
  // r9：v8–v12 讲越界与精度，右栏整列让给数轴与二进制位；3 / 3.0 两行先退场，v13 原样回来
  [...beat1, ...tags1, hdV, hdG].forEach((e) => fout(e, tB2, 0.3));
  // 2) 整数走到尽头，绕回来：数轴占右栏上半，+1 的弧从最大值一端跨回最小值一端
  const NX0 = 950, NX1 = 1730, NY = 380, QX = 1340, QY = 200;
  const axis = rule(world, NX0, NY, NX1 - NX0, { color: 'navy', h: 3 });
  const tickL = rule(world, NX0, NY - 9, 3, { color: 'navy', h: 21 }), tickR = rule(world, NX1 - 3, NY - 9, 3, { color: 'navy', h: 21 });
  const nMax = txt(world, 1370, NY + 26, 'math.maxinteger', 'lab');
  const vMax = cell(world, { x: 1370, y: NY + 66, w: 400, h: 60, text: '9223372036854775807', cls: 'nav' });
  vMax.firstChild.style.fontSize = '30px';
  const nMin = txt(world, 920, NY + 26, 'math.mininteger', 'lab');
  const vMin = cell(world, { x: 920, y: NY + 66, w: 420, h: 60, text: '-9223372036854775808', cls: 'nav' });
  vMin.firstChild.style.fontSize = '30px';
  const dotW = h('div', 'abs', world); px(dotW, NX1 - 19, NY - 19, 38, 38);
  const dot = cell(dotW, { x: 0, y: 0, w: 38, h: 38, cls: 'solid' });
  const arc = path(ov, 'M' + NX1 + ',' + (NY - 8) + ' Q' + QX + ',' + QY + ' ' + NX0 + ',' + (NY - 12), 'navy', { w: 4 });
  const plus = mono(QX - 28, 226, '+1', 40, 'navy b');
  const tGo = T('v9', '变成了');
  F((t) => {
    const u = ease.io3(clamp((t - tGo) / 1.0));
    const x = (1 - u) * (1 - u) * NX1 + 2 * u * (1 - u) * QX + u * u * NX0;
    const y = (1 - u) * (1 - u) * NY + 2 * u * (1 - u) * QY + u * u * NY;
    dot.style.transform = 'translate(' + (x - NX1).toFixed(2) + 'px,' + (y - NY).toFixed(2) + 'px)';
  });
  // 等 3 / 3.0 那几块退干净（tB2 + 0.3）再进场，过渡帧不叠在一起
  [axis, tickL, tickR, nMax].forEach((e) => fin(e, T('v8') + 0.2, 0.3));
  pop(vMax, T('v8') + 0.3, { from: 1.1, g: 0.4 }); lite(vMax, T('v8') + 0.3, T('v9') + 0.2, { after: 'hl' });
  pop(dotW, T('v8') + 0.4, { from: 1.4, g: 0.45 });
  arrowIn(arc, T('v8', '绕回来'), 0.9);
  pop(plus, T('v9'), { from: 1.2, g: 0.45 });
  fin(nMin, tGo, 0.3); pop(vMin, T('v9', '最小'), { from: 1.1, g: 0.4 }); lite(vMin, T('v9', '最小'), T('v10') - 0.1, { after: 'hl' });
  hl(codeB.rows[2], T('v8') - 0.1, T('v9') - 0.05);
  hl(codeB.rows[3], T('v9') - 0.05, T('v10') - 0.1);
  const o5 = tm.out(OUT[4], Tend('v9') - 0.1); hl(o5, Tend('v9') - 0.1, T('v10') + 0.2);
  // 3) 浮点数：2^53 与 2^53 + 1 得到同一个值；再把 2^53 + 1 写成二进制——
  //    浮点数只有 53 位精度，从最高位数起正好用到「二位」，个位上的那个 1 放不下，被舍掉（FACTS Q01、F21）
  const FY = 566;
  const row = (left, y) => {
    const c = cell(world, { x: 920, y, w: 600, h: 54, cls: 'nav' });
    c.firstChild.style.fontSize = '30px';
    c.firstChild.innerHTML = '<span style="display:inline-block;width:7.5ch;text-align:left">' + left + '</span> → 9007199254740992.0';
    return c;
  };
  const r1 = row('2^53', FY), r2 = row('2^53 + 1', FY + 66);
  const f1 = cell(world, { x: 1560, y: FY, w: 180, h: 54, text: 'float', cls: 'nav' });
  const f2 = cell(world, { x: 1560, y: FY + 66, w: 180, h: 54, text: 'float', cls: 'nav' });
  f1.firstChild.style.fontSize = '30px'; f2.firstChild.style.fontSize = '30px';
  // 二进制：最高位的 1，接着 52 个 0（画出 11 个，中间 41 个省略），然后是个位上的 1
  const BIN_Y = 756, BIN_P = 50;
  const binLab = txt(world, 920, 712, '2^53 + 1 写成二进制', 'lab');
  const binDigits = [], binXs = [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12];
  binXs.forEach((k, i) => {
    const c = cell(world, { x: 920 + k * BIN_P, y: BIN_Y, w: 46, h: 60, text: i === 0 ? '1' : '0', cls: 'nav' });
    c.firstChild.style.fontSize = '30px';
    binDigits.push(c);
  });
  const binDots = ctr(mono(920 + 6 * BIN_P, BIN_Y + 10, '…', 30, 'navy'), 46);
  const one = cell(world, { x: 1600, y: BIN_Y, w: 60, h: 60, text: '1', cls: 'nav' });
  one.firstChild.style.fontSize = '30px';
  const b53 = brk(world, { x: 920, y: BIN_Y + 70, w: 12 * BIN_P + 46, text: '53 位精度', below: true, color: 'navy', cls: 'navy' });
  const lOne = ctr(txt(world, 1600, BIN_Y + 92, '个位', 'lab'), 60);
  const tFl = T('v12', '浮点数'), tBin = tFl + 0.3, tPrec = T('v12', '精度'), tDrop = T('v12', '用完');
  // 「相邻的整数分不清」：v11 说到「一样」时两行一起亮，值相同；个位的 1 被舍掉时再一起亮一次
  pop(r1, T('v10', '相邻'), { from: 1.1, g: 0.4 });
  lite(r1, [[T('v10', '相邻'), 'n'], [T('v11') - 0.05, 'p'], [T('v11', '一样') - 0.1, 'n'], [T('v12') - 0.05, 'p'], [tDrop, 'n'], [Tend('v12') + 0.3, 'p']]);
  pop(r2, T('v11', '加 1'), { from: 1.1, g: 0.4 });
  lite(r2, [[T('v11', '加 1'), 'n'], [T('v12') - 0.05, 'p'], [tDrop, 'n'], [Tend('v12') + 0.3, 'p']]);
  pop(f1, tFl - 0.25, { from: 1.15, g: 0.4 }); lite(f1, tFl - 0.25, tPrec - 0.1, { after: 'hl' });
  pop(f2, tFl - 0.1, { from: 1.15, g: 0.4 }); lite(f2, tFl - 0.1, tPrec - 0.1, { after: 'hl' });
  fin(binLab, tBin, 0.3);
  show([...binDigits.slice(0, 6), binDots, ...binDigits.slice(6), one], tBin + 0.1, { y: 0, d: 0.25, stagger: 0.03 });
  fin(lOne, tBin + 0.5, 0.3);
  lite(one, [[tBin + 0.5, 'n'], [tDrop, 'w']]);
  fin(b53, tPrec - 0.1, 0.3);
  lite(binDigits, tPrec - 0.1, tDrop, { after: 'hl' });
  // 个位的 1 掉出去，格子剩下虚线：这一位存不下
  to(one.firstChild, tDrop, { y: 30, autoAlpha: 0, duration: 0.45, ease: 'power2.in' });
  classAt(one, 'pad', tDrop + 0.25);
  hl(codeB.rows[4], T('v10') - 0.1, Tend('v12') + 0.3);
  const o6 = tm.out(OUT[5], tDrop + 0.3); hl(o6, tDrop + 0.3, Tend('v12') + 0.6);
  const beat2 = [axis, tickL, tickR, nMax, vMax, nMin, vMin, dotW, arc, plus];
  const beat3 = [r1, r2, f1, f2, binLab, ...binDigits, binDots, one, b53, lOne];
  beat2.forEach((e) => dim(e, T('v10') - 0.1, Infinity, DIMT));
  // 两种数在解释器里是两样东西：数轴与二进制退场后，3 / 3.0 两行回到原位
  const t13 = T('v13') - 0.25;
  [...beat2, ...beat3].forEach((e) => fout(e, t13));
  [...beat1, ...tags1, hdV, hdG].forEach((e) => to(e, t13 + 0.3, { autoAlpha: 1, duration: 0.4 }));
  hl(codeB.rows[0], T('v13'), Tend('v13') + 0.3); hl(codeB.rows[1], T('v13'), Tend('v13') + 0.3);
  lite([b1t, b2t], T('v13', '两样东西'), Tend('v13') + 0.3);

  // ── C：每个放值的位置（v14–v16），再展开成一个值的 16 个字节（v17–v23）──
  const t14 = T('v14') - 0.3;
  [...beat1, ...tags1, hdV, hdG].forEach((e) => fout(e, t14));
  fout(codeB.el, t14); fout(tm.el, t14);
  const codeC0 = lua([V.src[1], V.src[3], V.src[5]]);
  wipe(codeC0.el, T('v14') - 0.05, { dir: 'l', d: 0.5 });
  const SY = 420, SW = 160, SH = 120;
  const SV = ['1', '"one"', '{}', 'true', 'nil'], SG = ['integer', 'string', 'table', 'boolean', 'nil'];
  // 五个放值的位置：先是空着的浅紫格子（事先不知道会放什么），再一个一个填上值与标签
  const slots = SV.map((v, i) => {
    const e = cell(world, { x: 900 + i * 180, y: SY, w: SW, h: SH, text: '?' });
    e.style.backgroundColor = 'rgb(208,208,255)';
    e.firstChild.style.fontSize = '44px';
    e.firstChild.style.color = 'rgb(0,0,0)';
    return e;
  });
  const tags = SG.map((g, i) => cell(world, { x: 900 + i * 180, y: SY + SH + 26, w: SW, h: 64, text: g, cls: 'nav' }));
  const xLab = mono(962, 368, 'x', 36, 'navy');
  const tabF = frame(world, { x: 1066, y: 396, w: 730, h: 152, title: 't' });
  fin(xLab, T('v14'), 0.3);
  pop(slots[0], T('v14') + 0.05, { from: 1.1, g: 0.4 });
  wipe(tabF, T('v14', '表里'), { dir: 'l', d: 0.5 });
  // 四格一起弹出：只配一声（原先 0.3 秒里四声 pop，像机枪）
  slots.slice(1).forEach((q, i) => slam(q, T('v14', '表里') + 0.3 + i * 0.1, { from: 1.1, d: 0.4 }));
  sfx('pop', T('v14', '表里') + 0.35, { g: 0.4 });
  const tPrior = T('v14', '事先');
  const tS = [0, 1, 2, 3, 4].map((i) => T('v15') + 0.05 + i * 0.5);
  const tG16 = [0, 1, 2, 3, 4].map((i) => T('v16') + 0.1 + i * 0.32);
  slots.forEach((q, i) => {
    keyed(q.firstChild).at(tS[i], { html: SV[i] });
    // 事先：五个格子先后亮起来（还看不出会放什么）；v15：逐个装进值，转回白底；v16：说出是哪一种，再转深蓝，标签同时亮
    lite(q, [[tPrior + i * 0.25, 'n'], [tS[i], 'w'], [tG16[i], 'n'], [Tend('v16') + 0.4, 'p']]);
    pop(tags[i], tG16[i], { from: 1.15, g: 0.35 });
    lite(tags[i], [[tG16[i], 'n'], [i < 4 ? tG16[i + 1] : Tend('v16') + 0.4, 'p']]);
  });
  hl(codeC0.rows[0], T('v14'), T('v14', '表里') - 0.1); hl(codeC0.rows[2], T('v14', '表里'), T('v15') - 0.1);
  hl(codeC0.rows[1], T('v15'), T('v16') - 0.1); hl(codeC0.rows[2], T('v16'), T('v17') - 0.1);

  const t17 = T('v17') - 0.15;
  // v17–v23 只有两样东西：左边 lobject.h 的几行、右边这一条 16 字节。它们都长在画面上半截（172–550），
  // 下半截空了 27 秒。镜头在 x 的格子并成字节条的同时下移 200px，让这一屏的内容落在画面竖直居中处；
  // v24 标签字节要往下展开成 8 个位时，镜头再回到原位，给位块腾出下半截。两站之间各走一次，停留时不动。
  const CAMDY = 200, tCamBack = Tend('v23') + 0.3;
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [t17, { y: 540 - CAMDY }, 0.9, { sfx: false }],   // 并格本身已有一声 whoosh（t17 + 0.15）
    [tCamBack, { y: 540 }, 0.8, { g: 0.3 }],
  ]);
  [tabF, ...slots.slice(1), ...tags.slice(1)].forEach((e) => fout(e, t17));
  fout(codeC0.el, t17 - 0.3, 0.28);
  keyed(fName).at(t17, { html: 'lobject.h', cls: 'abs lab ink' });
  hudFile(t17, 'lobject.h');
  // ── 16 字节 TValue（斜二测 3D 建筑体块：8B Value + 1B tt_ + 7B 虚线对齐空隙，呼应 key-fusion-3）──
  const BW16 = 52, BH16 = 54, D16 = 14;
  const valSlabs = []; for (let i = 0; i < 8; i++) valSlabs.push(cell3d(900 + i * BW16, 250, BW16, BH16, D16, 'white', '', 26));
  const valCells = valSlabs.map((s) => s.el);
  const tt3d = cell3d(1326, 250, BW16, BH16, D16, 'lav', '03', 28);
  const tt = tt3d.el;
  const padSlabs = []; for (let j = 0; j < 7; j++) padSlabs.push(cell3d(1388 + j * BW16, 250, BW16, BH16, D16, 'hollow', '', 26));
  const padCells = padSlabs.map((s) => s.el);
  const valSpan = slots[0].firstChild;
  valSpan.className = 'v plate'; valSpan.style.padding = '2px 14px';
  // 值本身另画一个元素，压在 8 字节 3D 体块正面中央，底色随体块实时同步
  const valText = cell(world, { x: 1084, y: 251, w: 48, h: 52, text: '' });
  valText.style.border = 'none';
  valText.style.background = 'transparent';
  valText.firstChild.className = 'v vplate';
  valText.firstChild.style.fontSize = '42px';
  valText.firstChild.style.padding = '0 8px';
  keyed(valSpan).at(t17 + 0.8, { html: '' });
  keyed(valText.firstChild).at(t17 + 0.8, { html: '1' });
  F((t) => {
    const st = liteState(valCells[0], t);
    const fg = st === 'n' ? '#FFFFFF' : st === 'p' ? '#000080' : '#000080';
    const bg = st === 'n' ? '#000080' : st === 'p' ? '#D0D0FF' : '#FFFFFF';
    if (valText.firstChild.style.color !== fg) valText.firstChild.style.color = fg;
    if (valText.firstChild.style.backgroundColor !== bg) valText.firstChild.style.backgroundColor = bg;
  });
  to(slots[0], t17 + 0.15, { left: 900, top: 250, width: 416, height: 54, duration: 0.8, ease: 'power3.inOut' });
  to(xLab, t17 + 0.15, { x: -62, y: -186, duration: 0.8, ease: 'power3.inOut' });
  to(tags[0], t17 + 0.15, { left: 1326, top: 250, width: 52, height: 54, duration: 0.8, ease: 'power3.inOut' });
  keyed(tags[0].firstChild).at(t17 + 0.5, { html: '03' });
  // r11：G2-14 先让挂着「03」的旧标签退干净，tt_ 体块再淡入，同一坐标不叠字
  fout(tags[0], t17 + 0.55, 0.2);
  fin(tt, t17 + 0.75, 0.25);
  valCells.forEach((c, i) => fin(c, t17 + 0.75 + i * 0.04, 0.3));
  lite(valCells, t17 + 0.75, T('v18') - 0.5, { after: 'hl' });
  fout(slots[0], t17 + 0.85, 0.2);
  sfx('whoosh', t17 + 0.15, { g: 0.4 });
  const tSplit = T('v17', '拆成');
  lite(tt, tSplit, T('v18') - 0.5, { after: 'hl' });
  const codeC1 = csrc([[49, 'typedef union Value {'], [50, '  struct GCObject *gc;'], [51, '  void *p;'], [52, '  lua_CFunction f;'], [53, '  lua_Integer i;'], [54, '  lua_Number n;'], [57, '} Value;']]);
  wipe(codeC1.el, t17 + 0.15, { dir: 'l', d: 0.5 });
  const bV = brk(world, { x: 900, y: 226, w: 416, text: 'Value', color: 'ink', cls: 'ink' });
  fin(bV, T('v18'), 0.3);
  keyed(bV.lastChild).at(T('v18', '联合体'), { html: 'Value · 8 字节' });
  lite(valCells, T('v18'), T('v19') - 0.05, { after: 'hl' });
  lite(tt, T('v18'), T('v19') - 0.05, { after: 'hl' });
  hl(codeC1.rows[0], T('v18'), T('v19') - 0.05);
  // 指针、整数、浮点数轮流用这 8 个字节
  const mT = [T('v19', '指针'), T('v19', '整数'), T('v19', '浮点数')];
  const mHtml = (m, zh) => '<span>' + m + '</span>  <span style="font:400 28px Inter">' + zh + '</span>';
  const tOnce = T('v19', '一次');
  const MEMBERS = [['gc', '指针'], ['i', '整数'], ['n', '浮点数']];
  const mChips = MEMBERS.map(([m, zh], i) => {
    const c = cell(world, { x: 900 + i * 160, y: 316, w: 152, h: 64, text: '', cls: 'c' });
    c.firstChild.innerHTML = mHtml(m, zh);
    c.firstChild.style.fontSize = '28px';
    return c;
  });
  const mTurn = [mT[0], mT[1], mT[2], mT[2] + 0.77, mT[2] + 1.57, tOnce, tOnce + 0.5, tOnce + 1.0];
  const mWho = [0, 1, 2, 0, 1, 0, 1, 2];
  mChips.forEach((c) => { fin(c, mT[0] - 0.1, 0.2); fout(c, Tend('v19') + 0.05, 0.2); });
  mTurn.forEach((t, k) => mChips.forEach((c, i) => lite(c, [[t, i === mWho[k] ? 'n' : 'w']])));
  keyed(valText.firstChild).at(mT[0] - 0.15, { html: '' }).at(Tend('v19') + 0.05, { html: '1' });
  // r11：G2-9 行高亮跟着芯片的 mTurn/mWho 走（gc→i→n→gc→i→gc→i→n），不再整段停在 n 行
  const mRows = [1, 4, 5];
  const mEdges = [mT[0] - 0.1, mT[1] - 0.05, mT[2] - 0.05, mTurn[3], mTurn[4], mTurn[5], mTurn[6], mTurn[7], Tend('v19') + 0.3];
  mEdges.slice(0, -1).forEach((t, k) => hl(codeC1.rows[mRows[mWho[k]]], t, mEdges[k + 1]));
  [mT[0], mT[1], mT[2], tOnce, tOnce + 0.3, tOnce + 0.6].forEach((t) => sfx('tick', t, { g: 0.45 }));
  // 另一半是 1 字节的标签
  const bT = brk(world, { x: 1326, y: 226, w: 52, text: 'tt_', color: 'navy', cls: 'navy' });
  bT.lastChild.style.width = '180px'; bT.lastChild.style.left = '-64px';
  lite(tt, T('v20'), Infinity, { after: 'hl' }); fin(bT, T('v20'), 0.3);
  keyed(bT.lastChild).at(T('v20', '标签') - 0.1, { html: 'tt_ · 1 字节' });
  fout(codeC1.el, T('v20') - 0.1);
  const codeC2 = csrc([[65, '#define TValuefields'], ['', '  Value value_; lu_byte tt_'], [67, 'typedef struct TValue {'], [68, '  TValuefields;'], [69, '} TValue;']]);
  wipe(codeC2.el, T('v20'), { dir: 'l', d: 0.5 });
  hl(codeC2.rows[1], T('v20'), T('v21') - 0.05);
  // 合在一起叫标签值
  lite([...valCells, tt], T('v21'), T('v22') - 0.5, { after: 'hl' });
  const gl = gloss(world, { x: 900, y: 478, w: 720, term: '标签值', text: '一个值本身，加上说明它是哪种类型的标签。' });
  fin(gl, T('v21', '叫作'), 0.4);
  const bTV = brk(world, { x: 900, y: 316, w: 478, text: 'TValue', below: true, color: 'ink', cls: 'ink' });
  fin(bTV, T('v21', '类型名'), 0.3);
  bTV.lastChild.style.padding = '6px 0';
  lite(bTV.lastChild, [[T('v21', '类型名'), 'n']]);
  hl(codeC2.rows[3], T('v21'), T('v22') - 0.05);
  // 16 字节：7 个字节空着，只为对齐（只代表本平台）
  lite([...valCells, tt], T('v22'), T('v23') - 0.05, { after: 'hl' });
  const plat = cell(world, { x: 900, y: 384, w: 430, h: 64, text: '本平台 · 64 位 Windows', cls: 'nav' });
  plat.firstChild.style.fontSize = '28px';
  pop(plat, T('v22', 'Windows'), { from: 1.08, g: 0.4 }); lite(plat, T('v22', 'Windows'), T('v22', '占') - 0.05, { after: 'hl' });
  fout(bTV, T('v22', '一个') - 0.1);
  padCells.forEach((c, j) => { fin(c, T('v22', '占') - 0.3 + j * 0.05, 0.25); lite(c, T('v22', '占')); });
  const bTV16 = brk(world, { x: 900, y: 316, w: 852, text: 'TValue · 16 字节', below: true, color: 'ink', cls: 'ink' });
  fin(bTV16, T('v22', '16'), 0.3);
  lite(valCells, T('v22', '16'), T('v23') - 0.05, { after: 'hl' });
  lite(padCells, T('v22', '16'));
  lite(tt, T('v22', '16'), T('v23') - 0.05, { after: 'hl' });
  const bP = brk(world, { x: 1388, y: 226, w: 364, text: '对齐', color: 'ink', cls: 'ink' });
  // 七个空字节：在「空着」时还原为虚线空心 3D 线框体块（呼应 key-fusion-3）
  lite(padCells, [[T('v23', '空着'), 'w']]);
  lite(valCells, [[T('v23', '空着'), 'n'], [T('v23', '对齐'), 'p']]);
  fin(bP, T('v23'), 0.3);
  keyed(bP.lastChild).at(T('v23', '空着'), { html: '对齐 · 7 字节' });

  // ── D：标签那一个字节的 8 个位（斜二测 3D 位块，v24–v35）──
  // 三条注解先退，镜头再回原位（tCamBack），不让它们跟着整屏上移
  [gl, bTV16, plat].forEach((e) => fout(e, tCamBack - 0.25, 0.3));
  const BX = (i) => 938 + (7 - i) * 102, BY = 434, BW = 88, BH = 84;
  const bitsD = [], bitSlabs = [], numsD = [];
  // r11：G2-8 第 4、5 位的「0」跟着 v32 进场的节拍写出，别让深蓝块空着；G2-7 位号 4、5 等旁白提到再出现
  const tGc = T('v35', '归不归') - 0.1;
  const tagT = [T('v25') + 0.1, T('v25') + 0.2, T('v25') + 0.3, T('v25') + 0.4, T('v32') + 0.5, T('v32') + 0.6, tGc];
  const numT = [T('v24') + 0.1, T('v24') + 0.3, T('v24') + 0.5, T('v24') + 0.7, T('v32') + 0.1, T('v32') + 0.2, T('v35') + 0.1];
  const tagV = ['1', '1', '0', '0', '0', '0', '0'];
  for (let i = 0; i < 8; i++) {
    const sb = cell3d(BX(i), BY, BW, BH, 12, i === 7 ? 'hollow' : 'white', '', 34);
    if (i < 7) keyed(sb.v).at(tagT[i], { html: tagV[i] });
    bitSlabs.push(sb);
    bitsD.push(sb.el);
    numsD.push(ctr(txt(world, BX(i), BY - 42, String(i), 'slotno'), BW));
  }
  const c1 = path(ov, 'M1326,304 L938,390', 'rule', { w: 2, arrow: false }), c2 = path(ov, 'M1378,304 L1740,390', 'rule', { w: 2, arrow: false });
  // 描线前虚线偏移等于全长，圆头线帽会在起点留下一个点（本章开头起就挂在 3 / 3.0 格里）：改平头
  [c1, c2].forEach((p) => p.setAttribute('stroke-linecap', 'butt'));
  bitsD.forEach((c, i) => { fin(c, T('v24') + 0.05 + i * 0.16, 0.25); lite(c, T('v24') + 0.05 + i * 0.16, T('v25') - 0.4); });
  numsD.forEach((n, i) => fin(n, numT[i], 0.2));
  draw(c1, T('v24') + 0.2, 0.5); draw(c2, T('v24') + 0.2, 0.5);
  const kB = brk(world, { x: BX(3), y: BY + BH + 14, w: 394, text: '基本类型', below: true, color: 'navy', cls: 'navy' });
  const kV = brk(world, { x: BX(5), y: BY + BH + 14, w: 190, text: '变体', below: true, color: 'navy', cls: 'navy' });
  const kC = brk(world, { x: BX(6), y: BY + BH + 14, w: BW, text: '可回收', below: true, color: 'navy', cls: 'navy' });
  lite(bitsD.slice(0, 4), T('v25') + 0.5, T('v32'), { after: 'hl' });
  fin(kB, T('v25') + 0.1, 0.3);
  sfx('tick', T('v25') + 0.5, { g: 0.28, p: 0.4 });
  // 左栏：手册里的 8 种基本类型，与内部的 9 个编号（默认白底细分隔线，避免满屏淡紫；cBox 置于列表右缘之外）
  const LY = 236, LH = 42;
  const mkRow = (name, no, y, tNo) => {
    const r = h('div', 'abs', world); px(r, LX, y, 440, 40);
    r.style.backgroundColor = 'rgb(255,255,255)';
    r.style.borderBottom = '1px solid #E2E4EE';
    r.style.borderLeft = '3px solid #D0D4E8';
    r.style.boxSizing = 'border-box';
    r._softPast = true;
    const n = h('span', 'v', r, ''); n.style.cssText = 'display:inline-block;width:44px;text-align:right;margin-right:18px;font:500 28px/38px "Mono","Sans SC";color:#000080';
    const nmS = h('span', '', r, name); nmS.style.cssText = 'font:400 32px/38px "Inter","Sans SC";color:var(--ink)';
    if (no != null) keyed(n).at(tNo, { html: no });
    return { r, n, nm: nmS, tNo };
  };
  const TYPES = [['nil', '0'], ['boolean', '1'], ['number', '3'], ['string', '4'], ['function', '6'], ['table', '5'], ['userdata', '7'], ['thread', '8']];
  const rowsT = TYPES.map(([name, no], i) => mkRow(name, no, LY + i * LH, T('v30') + i * 0.08));
  rowsT.forEach((x, i) => fin(x.r, T('v26') + i * 0.07, 0.3));
  fout(codeC2.el, T('v26') - 0.2);
  // 一行行点亮：说到哪一行，那一行深蓝，讲过退回轻灰蓝
  const on = [T('v27', 'nil'), T('v27', '布尔'), T('v27', '数字'), T('v27', '字符串'), T('v27', '函数'), T('v27', '表'), T('v28'), T('v29')];
  const off = [on[1], on[2], on[3], on[4], on[5], on[6], on[7], Tend('v29') + 0.2];
  rowsT.forEach((x, i) => lite(x.r, on[i], off[i], { after: 'hl' }));
  lite(rowsT[6].r, [[T('v28', 'C'), 'p'], [T('v28', '存放'), 'n']]);
  lite(rowsT[7].r, [[T('v29', '停下'), 'p'], [T('v29', '醒来'), 'n']]);
  // userdata：C 一侧的块置于列表右缘（x=560）之外的 x=640，80px 清晰箭头槽
  const uy = LY + 6 * LH, ty = LY + 7 * LH + 20;
  const cBox = cell(world, { x: 640, y: uy, w: 160, h: 40, text: 'C', cls: 'c' });
  cBox.firstChild.style.fontSize = '30px';
  const wC = wire(ov, [636, uy + 20], [564, uy + 20], { color: 'ink', w: 2.5 });
  slam(cBox, T('v28', 'C'), { from: 1.1, d: 0.05 }); sfx('pop', T('v28', 'C') + 0.05, { g: 0.4 });
  lite(cBox, [[T('v28', 'C'), 'n']]);
  wireIn(wC, T('v28', '存放'), 0.4);
  // thread 停下/醒来图示也放到列表右缘之外（x=584..714），绝不与深蓝行撞色
  const th1 = path(ov, 'M584,' + ty + ' H638', 'navy', { w: 3, arrow: false }), th2 = path(ov, 'M662,' + ty + ' H714', 'navy', { w: 3 });
  const tb1 = rule(world, 642, ty - 12, 5, { color: 'navy', h: 24 }), tb2 = rule(world, 653, ty - 12, 5, { color: 'navy', h: 24 });
  draw(th1, T('v29') + 0.3, 0.4);
  pop(tb1, T('v29', '停下'), { from: 1.3, g: 0.35 }); pop(tb2, T('v29', '停下') + 0.08, { from: 1.3, g: 0.35 });
  arrowIn(th2, T('v29', '醒来'), 0.4);
  // 编号：按号排好，2 号空着；light userdata 补进来
  // r11：G2-5 两行同在 x=LX，同时反向换位会在半程叠字；借右侧空位错开：table 先右移让位，function 下移，table 上移再归位
  const tSwap = T('v30') + 0.9;
  to(rowsT[5].r, tSwap, { x: 320, duration: 0.22, ease: 'power2.inOut' });
  to(rowsT[4].r, tSwap + 0.22, { y: LH, duration: 0.22, ease: 'power2.inOut' });
  to(rowsT[5].r, tSwap + 0.44, { y: -LH, duration: 0.22, ease: 'power2.inOut' });
  to(rowsT[5].r, tSwap + 0.66, { x: 0, duration: 0.22, ease: 'power2.inOut' });
  const tIns = T('v31') + 0.1;
  [2, 3, 4, 5, 6, 7].forEach((i) => to(rowsT[i].r, tIns, { y: (i === 4 ? LH : i === 5 ? -LH : 0) + LH, duration: 0.5, ease: 'power3.inOut' }));
  const lu = mkRow('light userdata', '2', LY + 2 * LH, tIns + 0.25);
  fin(lu.r, tIns + 0.25, 0.3);
  [cBox, wC, th1, th2, tb1, tb2].forEach((e) => to(e, tIns, { y: LH, duration: 0.5, ease: 'power3.inOut' }));
  lite(lu.r, T('v31', '轻量'), T('v31', '完整'), { after: 'hl' });
  lite(rowsT[6].r, T('v31', '完整'), Tend('v31') + 0.3, { after: 'hl' });
  // 序号的深蓝底与白字：这些登记必须排在整行的登记之后 —— lite() 每帧按登记顺序写，
  // 排在后面的一份赢，序号的底色与字色才是同一套状态，不会被整行的浅紫盖成灰字
  rowsT.forEach((x) => lite(x.n, x.tNo, T('v32'), { after: 'hl' }));
  lite(lu.n, lu.tNo, T('v32'), { after: 'hl' });
  // 变体与可回收
  const codeD1 = csrc([[42, '#define makevariant(t,v)'], [42, '  ((t) | ((v) << 4))']], 650);
  wipe(codeD1.el, T('v32') - 0.1, { dir: 'l', d: 0.5 });
  hl(codeD1.rows[1], T('v32') - 0.1, T('v33') - 0.1);
  // r11：G2-4 第 4、5 位一直亮到 v34 句尾（「看的是这两位」），不再在 v34 开头熄灭
  lite(bitsD.slice(4, 6), T('v32') + 0.8, Tend('v34') + 0.1, { after: 'hl' });
  fin(kV, T('v32') + 0.1, 0.3);
  lite(rowsT[2].r, T('v32', '同一类型') - 0.1, T('v34') - 0.1, { after: 'hl' });
  const vI = cell(world, { x: BX(5), y: 620, w: 340, h: 56, text: '00   integer', cls: 'nav' });
  const vF = cell(world, { x: BX(5), y: 680, w: 340, h: 56, text: '01   float', cls: 'nav' });
  vI.firstChild.style.fontSize = '28px'; vF.firstChild.style.fontSize = '28px';
  vI.style.backgroundColor = 'rgb(208,208,255)'; vF.style.backgroundColor = 'rgb(208,208,255)';
  pop(vI, T('v33', '整数'), { from: 1.1, g: 0.4 });
  pop(vF, T('v33', '浮点数'), { from: 1.1, g: 0.4 });
  // v33–v34：整数与浮点数依次亮起，再一起亮起呼应「数字的两个变体」，v34 由 math.type 依次点名
  // r11：G2-4 vI/vF 的最后一段延到 v34 句尾，配合上面第 4、5 位的高亮，说「看的是这两位」时有强调
  lite(vI, [
    [T('v33', '整数'), 'n'],
    [T('v33', '浮点数'), 'p'],
    [T('v33', '数字'), 'n'],
    [T('v34') - 0.25, 'p'],
    [T('v34', 'integer') - 0.05, 'n'],
    [Tend('v34') + 0.1, 'p'],
  ]);
  lite(vF, [
    [T('v33', '浮点数'), 'n'],
    [T('v34') - 0.25, 'p'],
    [T('v34', 'float') - 0.05, 'n'],
    [Tend('v34') + 0.1, 'p'],
  ]);
  // r11：v34「看的是这两位」——第 4、5 位的位号变蓝加粗、位块轻轻一跳。这句后半原来 2.6 秒没有任何变化（scan STILL）
  const pulse = (e, t, k = 1.14, d = 0.5) => { to(e, t, { scale: k, duration: d * 0.4, ease: 'power2.out' }); to(e, t + d * 0.4, { scale: 1, duration: d * 0.6, ease: 'power2.inOut' }); };
  const tTwoBits = T('v34', '这两位') - 0.15;
  // r11-fix：bitsD 存的是位块的根元素（sb.el），原先写成 bitsD[i].el 取到 undefined，GSAP 报 4 条 target undefined、位块从未跳过
  [4, 5].forEach((i, k) => { cur(numsD[i], tTwoBits + k * 0.2, Tend('v34') + 0.1); pulse(bitsD[i], tTwoBits + k * 0.2); });
  const codeD2 = csrc([[312, '#define BIT_ISCOLLECTABLE'], [312, '  (1 << 6)']], 790);
  lite(bitsD[6], T('v35') + 0.1, T('v36') - 0.2); fin(kC, T('v35') + 0.1, 0.3);
  cur(numsD[6], T('v35', '记着') - 0.1, T('v36') - 0.2);
  fout(vI, T('v35') - 0.2); fout(vF, T('v35') - 0.2);
  // r11：G2-13 两格补全第 6 位的可回收类别（lobject.h:278/378/465/646/648/733），并补上第 6 位为 0 的 light userdata（lobject.h:460/473）。
  //      函数要分清：闭包（Lua 闭包 LUA_VLCL、C 闭包 LUA_VCCL）第 6 位为 1，轻量 C 函数 LUA_VLCF 为 0（lobject.h:641-643、Q17）；
  //      0 行因此多一项，两格加宽到 1000（左侧这一带是空的）并缩到 24px，右缘仍在安全区内
  const cN = cell(world, { x: 782, y: 620, w: 1000, h: 56, text: '0    number · boolean · nil · light userdata · light C function', cls: 'nav' });
  const cY = cell(world, { x: 782, y: 680, w: 1000, h: 56, text: '1    string · table · function（闭包） · userdata · thread', cls: 'nav' });
  cN.firstChild.style.fontSize = '24px'; cY.firstChild.style.fontSize = '24px';
  // r11：G2-13 两格文字加长后（需 2.7s）原在「垃圾回收」「管」才弹出只有 1.9s；改成念到「这个值归不归」就弹出，深蓝高亮仍在「垃圾回收」
  pop(cN, T('v35', '这个') - 0.1, { from: 1.1, g: 0.4 }); lite(cN, T('v35', '垃圾回收') - 0.1, T('v36') - 0.2, { after: 'hl' });
  pop(cY, T('v35', '这个') + 0.05, { from: 1.1, g: 0.4 }); lite(cY, T('v35', '垃圾回收') - 0.1, T('v36') - 0.2, { after: 'hl' });
  wipe(codeD2.el, T('v35') + 0.4, { dir: 'l', d: 0.5 });
  hl(codeD2.rows[1], T('v35', '垃圾回收') - 0.1, T('v36') - 0.2);

  // ── E：值住在哪里（v36–v43）──
  const tE = T('v36') - 0.2;
  [...bitsD, ...numsD, kB, kV, kC, cN, cY, c1, c2].forEach((e) => fout(e, tE));
  const read = cell(world, { x: 1326, y: 346, w: 280, h: 66, text: 'integer', cls: 'nav' });
  read.firstChild.style.fontSize = '34px';
  // 等位块那一排退干净（tE + 0.35）再弹出：原先同一刻弹出，放大的读数牌压在半透明的位号与位格上
  const tRead = T('v36') + 0.2;
  pop(read, tRead, { from: 1.1, g: 0.4 });
  lite(valCells, T('v36', '住在那'), T('v37') - 0.05, { after: 'hl' });
  const ttSpan = tt3d.v;
  // r11：可读时长「false」只有 0.4s（需 1.7s）：false 提前到上一句 v36 说完后的句间停顿（405.28s 之后），
  // nil、true 与它各隔 1.9s 依次切换：false 405.3–407.1，nil 407.2–409.0
  const tB37 = Tend('v36') + 0.02, tN37 = tB37 + 1.9, tD37 = tN37 + 1.9;
  keyed(ttSpan).at(tB37, { html: '01' }).at(tN37, { html: '00' }).at(tD37, { html: '11' });
  keyed(read.firstChild).at(tB37, { html: 'false' }).at(tN37, { html: 'nil' }).at(tD37, { html: 'true' });
  keyed(valText.firstChild).at(T('v37') - 0.1, { html: '' });
  lite(tt, T('v37'), T('v38') - 0.1, { after: 'hl' });
  lite(rowsT[1].r, tB37 - 0.05, tN37 - 0.05, { after: 'hl' });
  lite(rowsT[0].r, tN37 - 0.05, tD37 - 0.05, { after: 'hl' });
  lite(rowsT[1].r, tD37 - 0.05, T('v38') - 0.1, { after: 'hl' });
  // r11：true 推到 409.10s 后，原句尾减 0.6 早于起点；与布尔行一起亮到 v38 前
  lite(rowsT[0].r, tD37 - 0.05, T('v38') - 0.1, { after: 'hl' });
  // 堆上的对象：轻盈冷白瓷底 + 顶部横幅，只高亮顶部横幅与外框边，不再把整块 900×380 涂成深蓝吞掉 dS/dT
  const heap = frame(world, { x: 900, y: 520, w: 900, h: 380, cls: 'soft' });
  css(heap, { background: '#F6F7FC', borderColor: '#B8BCD8' });
  const heapHead = h('div', 'abs', heap, '<span style="position:relative">堆 · 动态分配</span>');
  px(heapHead, 0, 0, 896, 46);
  css(heapHead, {
    background: '#E8E9FF',
    borderBottom: '2px solid #000080',
    color: NAVY,
    font: '500 28px/46px "Inter","Sans SC"',
    padding: '0 22px',
    boxSizing: 'border-box',
  });
  const dS = disc(world, { x: 1060, y: 664, d: 130, text: '"one"' }), dT = disc(world, { x: 1400, y: 634, d: 170, text: '{}' });
  // 指针画在堆框之上：原来与 ov 同层，被后建的堆框底色盖住，线停在堆的上沿，箭头看不见，指不到对象
  const ovP = overlay(world);
  pop(dS, T('v38', '字符串'), { from: 1.2, g: 0.45 }); pop(dT, T('v38', '表'), { from: 1.2, g: 0.45 });
  wipe(heap, T('v39') - 0.05, { dir: 'l', d: 0.5 });
  hl(heapHead, T('v39') + 0.5, T('v40') - 0.1);
  F((t) => {
    const hot = t >= T('v39') + 0.5 && t < T('v40') - 0.1;
    const bc = hot ? NAVY : '#B8BCD8';
    if (heap.style.borderColor !== bc) heap.style.borderColor = bc;
  });
  keyed(ttSpan).at(T('v40'), { html: '44' }); keyed(read.firstChild).at(T('v40'), { html: 'string' });
  const pSa = wire(ovP, [1108, 304], [1125, 662], { color: 'navy', w: 3 });
  wireIn(pSa, T('v40'), 0.6); lite(valCells, T('v40', '指针') - 0.1, Infinity, { after: 'hl' });
  // x 从 1 换成字符串、又换成表：变的只是这 16 个字节
  const t41 = T('v41') - 0.3;
  [...rowsT.map((x) => x.r), lu.r, cBox, wC, th1, th2, tb1, tb2, codeD1.el, codeD2.el].forEach((e) => fout(e, t41));
  const codeE = lua([V.src[1], V.src[3], V.src[5]]);
  wipe(codeE.el, T('v41') - 0.05, { dir: 'l', d: 0.4 });
  // 标题等旧源码退干净、新源码擦进来时再换字（原先在旧块淡出的头 0.3 秒里，新标题已经挂在旧源码上面）
  keyed(fName).at(T('v41') - 0.05, { html: 'c04_value.lua', cls: 'abs lab navy' });
  hudFile(t41, 'c04_value.lua');
  vanish(pSa, T('v41') - 0.05);
  // r11：可读时长「integer」(1.4s)、「string」(1.2s) 都不足 1.7s：integer 提前到上一句 v40 说完后的句间停顿（418.34s 之后），
  // string 提前到「换成字符串」的「成」，table 推迟到 v41 句尾、v42 开口前（三段各约 1.8s）
  const tI41 = Tend('v40') + 0.02, tStr = T('v41', '成') + 0.02, tTab = T('v42') - 0.21;
  for (const t of [tStr, tTab]) sfx('pop', t, { g: 0.24, p: 0.3 });
  // r11：与 read 读数牌同刻切换，避免读数先变而值/标签还停在上一状态
  keyed(valText.firstChild).at(tI41, { html: '1' }).at(tStr, { html: '' });
  keyed(ttSpan).at(tI41, { html: '03' }).at(tStr, { html: '44' }).at(tTab, { html: '45' });
  keyed(read.firstChild).at(tI41, { html: 'integer' }).at(tStr, { html: 'string' }).at(tTab, { html: 'table' });
  const pSb = wire(ovP, [1108, 304], [1125, 662], { color: 'navy', w: 3 }), pT = wire(ovP, [1108, 304], [1485, 632], { color: 'navy', w: 3 });
  wireIn(pSb, tStr, 0.4); vanish(pSb, tTab - 0.05); wireIn(pT, tTab, 0.4);
  // r11：table 换字推到 422.15s，原行 2 高亮只剩 0.11s，延长到 v42 开头之后
  hl(codeE.rows[0], T('v41') - 0.1, tStr - 0.1); hl(codeE.rows[1], tStr, tTab - 0.1); hl(codeE.rows[2], tTab, T('v42') + 0.4);
  lite(valCells, T('v41') - 0.1, tStr - 0.6, { after: 'hl' });
  lite(valCells, tStr, tTab - 0.05, { after: 'hl' });
  lite([...valCells, tt, ...padCells], T('v42'), T('v43', '标签') - 0.7, { after: 'hl' });
  // 标签换了，内容从一个整数换成一个指针
  // r11：可读时长「integer」偏短：从「内容」开口就切到整数（与 valCells 高亮同刻），integer 可读 2.1s
  const tI43 = T('v43', '内容') - 0.1, tP43 = T('v43', '指针') - 0.1;
  lite(tt, T('v43', '标签') - 0.1, tI43, { after: 'hl' });
  lite(valCells, T('v43', '内容') - 0.1, tP43, { after: 'hl' });
  vanish(pT, tI43);
  keyed(valText.firstChild).at(tI43, { html: '1' }).at(tP43, { html: '' });
  keyed(ttSpan).at(tI43, { html: '03' }).at(tP43, { html: '45' });
  keyed(read.firstChild).at(tI43, { html: 'integer' }).at(tP43, { html: 'table' });
  const pTc = wire(ovP, [1108, 304], [1485, 632], { color: 'navy', w: 3 });
  wireIn(pTc, tP43, 0.4); lite(valCells, tP43, Tend('v43') + 0.3);
  // 读数牌：每次换读数就换一次底色（数字 → 布尔 → nil → 字符串 → 表）
  // r11：true 推到 409.10s、table 推到 422.15s，底色退浅紫的时刻跟着后移，免得高亮只剩一两帧
  lite(read, [
    [tRead, 'n'], [T('v36', '不用'), 'p'],
    [tB37, 'n'], [tN37, 'p'], [tD37, 'n'], [T('v38') - 0.1, 'p'],
    [T('v40'), 'n'], [T('v40', '指针') + 0.4, 'p'],
    [tStr, 'n'], [tTab, 'n'], [T('v42') + 0.2, 'p'],
    [tI43, 'n'], [tP43, 'p'],
  ]);

  // ── F：堆对象的公共头（v44–v46）──
  const t44 = T('v44') - 0.25;
  fout(codeE.el, t44);
  keyed(fName).at(T('v44'), { html: 'lobject.h', cls: 'abs lab ink' });
  hudFile(t44, 'lobject.h');
  const codeF = csrc([[302, '#define CommonHeader'], [302, '  struct GCObject *next;'], [302, '  lu_byte tt;'], [302, '  lu_byte marked']]);
  wipe(codeF.el, T('v44'), { dir: 'l', d: 0.5 });
  [heap, dS, dT].forEach((e) => fout(e, t44)); vanish(pTc, t44);
  const mkObj = (y, dw, text) => {
    const nx = cell(world, { x: 960, y, w: 100, h: 80, text: 'next', cls: 'c' }), tg = cell(world, { x: 1060, y, w: 70, h: 80, text: 'tt', cls: 'c' });
    const mk = cell(world, { x: 1130, y, w: 130, h: 80, text: 'marked', cls: 'c' }), dt = cell(world, { x: 1260, y, w: dw, h: 80, text, cls: 'nav' });
    return { nx, tg, mk, dt, all: [nx, tg, mk, dt] };
  };
  const oT = mkObj(600, 240, '{}'), oS = mkObj(770, 120, '"one"');
  [...oT.all, ...oS.all].forEach((e) => fin(e, T('v44') + 0.1, 0.35));
  const pT2 = wire(ov, [1290, 304], [1290, 598], { color: 'navy', w: 3 });
  wireIn(pT2, T('v44') + 0.2, 0.5);
  lite([oT.nx, oT.tg, oT.mk, oS.nx, oS.tg, oS.mk], T('v44', '开头') - 0.1, T('v45') - 0.5, { after: 'hl' });
  hl(codeF.rows[0], T('v44') + 0.2, T('v45') - 0.1);
  const tTt = T('v45', 'tt'), tMk = T('v45', 'marked');
  lite([oT.tg, oS.tg], tTt - 0.1, tMk - 0.1, { after: 'hl' }); lite([oT.mk, oS.mk], tMk - 0.1, T('v46') - 0.9, { after: 'hl' });
  hl(codeF.rows[2], tTt - 0.1, tMk - 0.1); hl(codeF.rows[3], tMk - 0.1, T('v46') - 0.1);
  const tNx = T('v46', 'next'), tLk = T('v46', '挂到'), tOn = T('v46', '一个个');
  lite([oT.nx, oS.nx], tNx - 0.1, Tend('v46') - 0.9, { after: 'hl' }); hl(codeF.rows[1], tNx - 0.1, Tend('v46') + 0.3);
  const allgc = cell(world, { x: 960, y: 496, w: 300, h: 60, text: 'allgc  回收器链表', cls: 'nav' });
  allgc.firstChild.style.fontSize = '28px';
  const w1 = wire(ov, [1010, 556], [1010, 596], { color: 'navy', w: 3 }), w2 = wire(ov, [1010, 682], [1010, 766], { color: 'navy', w: 3 });
  pop(allgc, tLk - 0.1, { from: 1.1, g: 0.4 }); lite(allgc, tLk - 0.1, Tend('v46') + 0.3, { after: 'hl' }); wireIn(w1, tLk, 0.4); wireIn(w2, tOn, 0.4);

  // ── G：字符串驻留（v47–v62）──
  const t47 = T('v47') - 0.25;
  [...oT.all, ...oS.all, allgc, pT2, w1, w2, ...valCells, ...padCells, tt, read, xLab, bV, bT, bP, slots[0], valText].forEach((e) => fout(e, t47));
  fout(codeF.el, t47);
  // 源码块的标题跟着源码块走：v47–v50 左栏没有源码，标题先退；v51 lstring.c 的源码进来时它再回来
  // （原先「lstring.c」在空着的左栏顶上单挂了 15 秒）
  fout(fName, t47);
  keyed(fName).at(T('v51') - 0.3, { html: 'lstring.c', cls: 'abs lab ink' });
  to(fName, T('v51'), { autoAlpha: 1, duration: 0.3 });
  hudFile(t47, 'lstring.c');
  // 1) 字段名、全局变量名都是字符串；每出现一次新建一份，就只能逐字节比较
  const dA = disc(world, { x: 700, y: 224, d: 150, text: '"label"' }), dB = disc(world, { x: 1000, y: 196, d: 190, text: '"counter"' });
  const dA2 = disc(world, { x: 700, y: 524, d: 140, text: '"label"' }), dA3 = disc(world, { x: 1000, y: 524, d: 140, text: '"label"' });
  [dA, dB, dA2, dA3].forEach((d) => { d.style.fontFamily = '"Mono","Sans SC"'; d.style.fontSize = '28px'; });
  const capA = cell(world, { x: 690, y: 400, w: 250, h: 72, text: '字段名', cls: 'nav' });
  const capB = cell(world, { x: 980, y: 410, w: 320, h: 72, text: '全局变量名', cls: 'nav' });
  capA.firstChild.style.fontSize = '28px'; capB.firstChild.style.fontSize = '28px';
  pop(dA, T('v47') + 0.1, { from: 1.15, g: 0.45 }); pop(dB, T('v47') + 0.35, { from: 1.15, g: 0.45 });
  pop(capA, T('v48', '字段名'), { from: 1.1, g: 0.4 }); lite(capA, T('v48', '字段名'), T('v48', '全局变量'), { after: 'hl' });
  pop(capB, T('v48', '全局变量'), { from: 1.1, g: 0.4 });
  lite(capB, [[T('v48', '全局变量'), 'n'], [T('v48', '也是'), 'p']]);
  pop(dA2, T('v49') + 0.1, { from: 1.15, g: 0.4 }); pop(dA3, T('v49', '新建'), { from: 1.15, g: 0.4 });
  const bytesOf = (x0, y) => 'label'.split('').map((ch, k) => cell(world, { x: x0 + k * 100, y, w: 90, h: 100, text: ch }));
  const bA = bytesOf(640, 690), bB = bytesOf(1150, 690);
  bA.concat(bB).forEach((c) => { c.firstChild.style.fontSize = '44px'; });
  bA.concat(bB).forEach((c) => { c.style.backgroundColor = 'rgb(208,208,255)'; });
  show([...bA, ...bB], T('v50') + 0.1, { y: 0, d: 0.25, stagger: 0.03 });
  for (let k = 0; k < 5; k++) {
    const tk = T('v50', '一个字节') + k * 0.5;
    lite([bA[k], bB[k]], tk, tk + 0.5, { after: 'hl' });
    sfx('tick', tk, { g: 0.4 });
  }

  // 2) 短字符串：先去全局字符串表里找
  const t51 = T('v51') - 0.25;
  [dA, dB, capA, capB, dA2, dA3, ...bA, ...bB].forEach((e) => fout(e, t51));
  // r11：F-1a/G2-6 lstring.c:214 是一整行签名（215 是 TString *ts;），视觉续行不挂行号
  const codeG1 = csrc([
    [214, 'static TString *internshrstr (lua_State *L,'],
    ['', '    const char *str, size_t l) {'],
    [218, '  unsigned int h = luaS_hash(str, l, g->seed);'],
    [219, '  TString **list ='],
    ['', '    &tb->hash[lmod(h, tb->size)];'],
    [221, '  for (ts = *list; ts != NULL;'],
    ['', '       ts = ts->u.hnext) {'],
    [222, '    if (l == cast_uint(ts->shrlen) &&'],
    [223, '        (memcmp(str, getshrstr(ts),'],
    ['', '         l * sizeof(char)) == 0)) {'],
    [227, '      return ts;'],
    [228, '    }'],
    [229, '  }'],
    [235, '  ts = createstrobj(L, sizestrshr(l),'],
    ['', '      LUA_VSHRSTR, h);'],
  ], 210, 920, 28);
  // 留出 20px 左内边距，确保 10px 深蓝高亮左轨绝不与 .ln 行号相撞；字号 28px 下最长行舒适容纳
  const tight = (b) => b.rows.forEach((r) => {
    r.style.paddingLeft = '20px'; r.style.paddingRight = '8px';
    const ln = r.querySelector('.ln'); if (ln) { ln.style.minWidth = '2.2em'; ln.style.marginRight = '0.35em'; }
  });
  tight(codeG1);
  wipe(codeG1.el, T('v51'), { dir: 'l', d: 0.6 });
  hl(codeG1.rows[0], T('v51') + 0.3, T('v52') - 0.1);
  // 表格原来占 1090–1850，越过右安全区 50px；左边贴着代码块（高亮条到 1040），只能收到 1064–1800
  const tab = frame(world, { x: 1064, y: 396, w: 736, h: 140, title: '全局字符串表' });
  const bk = []; for (let i = 0; i < 8; i++) bk.push(cell(world, { x: 1075 + i * 90, y: 446, w: 84, h: 66, cls: 'c' }));
  wipe(tab, T('v51', '40') - 0.3, { dir: 'l', d: 0.5 });
  show(bk, T('v51', '40') - 0.1, { y: 0, d: 0.25, stagger: 0.05 });
  lite(bk, T('v51', '40') - 0.1, T('v51', '40') + 0.5, { after: 'hl' });
  const l40 = cell(world, { x: 1160, y: 186, w: 300, h: 70, text: '≤ 40 字节', cls: 'nav' });
  l40.firstChild.style.fontSize = '30px';
  const rq = cell(world, { x: 1160, y: 262, w: 240, h: 72, text: '"label"', cls: 'nav' });
  rq.firstChild.style.fontSize = '30px';
  // 两条请求连线原来都指到 x=1500（第 5 只桶），命中的却是第 4 只（1345–1429）；现在都落在命中桶的上沿，一左一右，箭头不叠在一起
  const wRq = wire(ov, [1280, 334], [1365, 444], { color: 'navy', w: 3 });
  // 「TString 字符串对象」原来在格子上面（620–654），正好横在桶与格子之间的连线路上：两条连线都会从字上穿过。
  // 改到格子下面（732–766），连线的通道（536–620）空出来；格子整体上移到 620，注解仍在 800。
  const tCap = mono(1260, 732, '<span class="ink">TString</span>  <span style="font:400 28px Inter;color:var(--dim)">字符串对象</span>', 28);
  const tHash = cell(world, { x: 1260, y: 620, w: 120, h: 88, text: 'hash', cls: 'c' });
  const tShr = cell(world, { x: 1380, y: 620, w: 130, h: 88, text: 'shrlen', cls: 'c' });
  const tHn = cell(world, { x: 1510, y: 620, w: 110, h: 88, text: 'hnext', cls: 'c' });
  const tData = cell(world, { x: 1620, y: 620, w: 170, h: 88, text: '"label"', cls: 'nav' });
  const wB = wire(ov, [1387, 514], [1560, 618], { color: 'navy', w: 3 });
  const tF = T('v52', '找');
  pop(l40, T('v51', '40') - 0.1, { from: 1.1, g: 0.4 });
  lite(l40, [[T('v51', '40') - 0.1, 'n'], [Tend('v51') - 1.15, 'p']]);
  pop(rq, T('v52') - 0.1, { from: 1.1, g: 0.4 }); lite(rq, T('v52') - 0.1, T('v56') - 0.5, { after: 'hl' });
  wireIn(wRq, tF - 0.5, 0.5);
  show([tHash, tShr, tHn, tData], tF - 0.1, { y: 0, d: 0.3, stagger: 0.06 }); fin(tCap, tF - 0.1, 0.3);
  wireIn(wB, tF + 0.3, 0.5);
  // 去表里找：桶从左到右扫，扫到第 4 只命中就停。原来扫完 8 只后整行一起亮、命中的那只再变回白底，
  // 命中桶反而看不出来；现在命中的那只一直亮到「就用那一个」说完，再和其余的一起退回浅紫。
  const HIT = 3;
  const tScan = T('v52', '全局') - 0.1, scanStep = (tF - 0.1 - tScan) / (HIT + 1);
  for (let i = 0; i <= HIT; i++) lite(bk[i], tScan + i * scanStep, i === HIT ? T('v53') - 0.1 : tScan + (i + 1) * scanStep, { after: 'hl' });
  hl(codeG1.rows[3], T('v52', '全局') - 0.1, T('v53') - 0.1); hl(codeG1.rows[4], T('v52', '全局') - 0.1, T('v53') - 0.1);
  const found = mono(1484, 196, '找到', 28, 'navy');
  lite([tHn, tData], T('v53'), Infinity, { after: 'hl' }); fin(found, T('v53', '一模一样'), 0.3);
  [7, 8, 9].forEach((i) => hl(codeG1.rows[i], T('v53'), T('v53', '就用') - 0.1)); hl(codeG1.rows[10], T('v53', '就用') - 0.1, Tend('v53') + 0.3);
  // 28 个字在 28px 下要 803px，736 的框里断行会把「象。」孤零零留在第二行；在逗号后断行，两行都短
  const gl2 = gloss(world, { x: 1064, y: 800, w: 736, term: '驻留', text: '内容相同的短字符串，在全局字符串表里只留一个对象。' });
  gl2.innerHTML = '<b>驻留</b>：内容相同的短字符串，<br>在全局字符串表里只留一个对象。';
  fin(gl2, T('v54'), 0.4);
  lite([tHn, tData], T('v54'), T('v55') - 0.5, { after: 'hl' });
  // 3) 只有一个对象：比较只比指针；哈希值出生时就带着
  const rq2 = cell(world, { x: 1470, y: 262, w: 240, h: 72, text: '"label"', cls: 'nav' });
  rq2.firstChild.style.fontSize = '30px';
  const wRq2 = wire(ov, [1590, 334], [1409, 444], { color: 'navy', w: 3 });
  const tOne = T('v55', '只有一个');
  fout(found, T('v55') - 0.1);
  // 第二个同样的短字符串：在「只有一个」之前一点点砸进来——正被查的就是它
  const tRq2 = T('v55', '只有一个') - 1.4;
  slam(rq2, tRq2, { from: 1.1, d: 0.05 }); sfx('pop', tRq2 + 0.05, { g: 0.4 });
  lite(rq2, [[tRq2, 'n']]);
  wireIn(wRq2, tOne - 0.4, 0.5);
  lite([tHn, tData], tOne - 0.1, T('v56') - 0.5);
  const eqp = mono(1408, 272, '==', 32, 'ink');
  const tPt = T('v56', '指针');
  fin(eqp, T('v56'), 0.3);
  lite([rq, rq2], tPt - 0.1, Tend('v56') + 0.3, { after: 'hl' });
  to([wRq, wRq2], tPt - 0.1, { strokeWidth: 6, duration: 0.2 }); to([wRq, wRq2], Tend('v56') + 0.2, { strokeWidth: 3, duration: 0.3 });
  const tHv = T('v57', '哈希值'), tCarry = T('v57', '带在身上');
  lite(tHash, T('v57') + 0.2, T('v58') - 0.1);
  hl(codeG1.rows[2], T('v57'), T('v58') - 0.1); hl(codeG1.rows[13], tCarry - 0.1, T('v58') - 0.1); hl(codeG1.rows[14], tCarry - 0.1, T('v58') - 0.1);
  lite([tShr, tHn, tData], tCarry - 0.1, T('v58') - 0.1, { after: 'hl' });
  const wH = wire(ov, [1320, 618], [1365, 516], { color: 'ink', w: 3 });
  wireIn(wH, T('v58'), 0.5); lite(bk[3], T('v58'), Tend('v58') + 0.2, { after: 'hl' });
  hl(codeG1.rows[3], T('v58'), Tend('v58') + 0.3); hl(codeG1.rows[4], T('v58'), Tend('v58') + 0.3);

  // 4) 长字符串不驻留：两块内存各造一次
  const t59 = T('v59') - 0.25;
  [tab, ...bk, rq, rq2, l40, tCap, tHash, tShr, tHn, tData, eqp, gl2].forEach((e) => fout(e, t59));
  [wRq, wRq2, wB, wH].forEach((w) => vanish(w, t59));
  fout(codeG1.el, t59);
  // r11：F-1b/G2-6 续行不挂行号：显示 249 签名 + 续行、250 if、251 return、252 else
  const codeG2 = csrc([
    [249, 'TString *luaS_newlstr (lua_State *L,'],
    ['', '    const char *str, size_t l) {'],
    [250, '  if (l <= LUAI_MAXSHORTLEN)'],
    [251, '    return internshrstr(L, str, l);'],
    [252, '  else {'],
    [256, '    ts = luaS_createlngstrobj(L, l);'],
    [257, '    memcpy(getlngstr(ts), str,'],
    ['', '        l * sizeof(char));'],
    [258, '    return ts;'],
    [259, '  }'],
    [260, '}'],
  ], 210, 920, 28);
  tight(codeG2);
  wipe(codeG2.el, T('v59'), { dir: 'l', d: 0.5 });
  hl(codeG2.rows[2], T('v59') + 0.2, T('v60') - 0.1);
  const sCap = txt(world, 1100, 206, '≤ 40 字节', 'lab'), lCap = txt(world, 1100, 520, '> 40 字节', 'lab');
  const bf1 = cell(world, { x: 1100, y: 250, w: 260, h: 64, text: 'buf1  label', cls: 'c' });
  const bf2 = cell(world, { x: 1100, y: 350, w: 260, h: 64, text: 'buf2  label', cls: 'c' });
  const bxS = cell(world, { x: 1520, y: 300, w: 240, h: 72, text: '"label"', cls: 'nav' });
  const wS1 = wire(ov, [1360, 282], [1518, 322], { color: 'navy', w: 3 }), wS2 = wire(ov, [1360, 382], [1518, 342], { color: 'navy', w: 3 });
  const bf3 = cell(world, { x: 1100, y: 564, w: 260, h: 64, text: "buf3  41×'x'", cls: 'c' });
  const bf4 = cell(world, { x: 1100, y: 664, w: 260, h: 64, text: "buf4  41×'x'", cls: 'c' });
  const bxL1 = cell(world, { x: 1520, y: 564, w: 240, h: 72, text: "41×'x'", cls: 'nav' });
  const bxL2 = cell(world, { x: 1520, y: 664, w: 240, h: 72, text: "41×'x'", cls: 'nav' });
  const wL1 = wire(ov, [1360, 596], [1518, 596], { color: 'navy', w: 3 }), wL2 = wire(ov, [1360, 696], [1518, 696], { color: 'navy', w: 3 });
  const tLong = T('v59', '长字符串') - 0.1, tMk2 = T('v60', '各造'), tStr2 = T('v60', '字符串');
  // 长字符串自带一块内存：块砸进来就是深蓝（正在讲），接着它自己那一份内容也亮出来——它不进那张表
  const tLongVal = T('v59', '不驻留') + 0.25;
  fin(lCap, tLong, 0.3);
  slam(bf3, tLong, { from: 1.12, d: 0.05 }); sfx('pop', tLong + 0.05, { g: 0.4 });
  lite(bf3, [[tLong, 'n'], [T('v61') - 0.1, 'p']]);
  slam(bxL1, tLongVal, { from: 1.15, d: 0.05 }); sfx('pop', tLongVal + 0.05, { g: 0.4 });
  lite(bxL1, [[tLongVal, 'n']]);
  wireIn(wL1, tLongVal + 0.1, 0.35);
  // 短字符串：两块内存里各写一份 label；两块都退回浅紫，只剩下同一个对象
  fin(sCap, T('v60') - 0.1, 0.3);
  slam(bf1, T('v60') + 0.1, { from: 1.12, d: 0.05 }); sfx('pop', T('v60') + 0.15, { g: 0.4 });
  lite(bf1, [[T('v60') + 0.1, 'n'], [T('v61', '同一个'), 'p']]);
  slam(bf2, tMk2, { from: 1.12, d: 0.05 }); sfx('pop', tMk2 + 0.05, { g: 0.4 });
  lite(bf2, [[tMk2, 'n'], [T('v61', '同一个'), 'p']]);
  slam(bxS, tStr2, { from: 1.15, d: 0.05 }); sfx('pop', tStr2 + 0.05, { g: 0.45 });
  lite(bxS, [[tStr2, 'n'], [T('v61') - 0.05, 'p']]);
  wireIn(wS1, tStr2 + 0.2, 0.4); wireIn(wS2, tStr2 + 0.45, 0.4);
  hl(codeG2.rows[0], T('v60'), T('v61') - 0.1);
  const t41b = T('v62', '41'), tTwo = T('v62', '两个');
  slam(bf4, T('v62') + 0.05, { from: 1.12, d: 0.05 }); sfx('pop', T('v62') + 0.1, { g: 0.4 });
  lite(bf4, [[t41b, 'n'], [Tend('v62') + 0.4, 'p']]);
  slam(bxL2, t41b + 0.15, { from: 1.15, d: 0.05 }); sfx('pop', t41b + 0.2, { g: 0.4 });
  lite(bxL2, [[t41b + 0.15, 'n']]);
  wireIn(wL2, t41b + 0.4, 0.35);
  lite([bxL1, bxL2], [[tTwo - 0.1, 'p']]);
  hl(codeG2.rows[3], T('v61'), T('v62') - 0.1);
  hl(codeG2.rows[5], t41b - 0.1, Tend('v62') + 0.4);
});
