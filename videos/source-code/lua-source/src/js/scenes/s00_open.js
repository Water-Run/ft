// open：开场。先看这四行输出是什么，再问它们怎样从三万多行 C 里走出来。
// 画面：标志 → 嵌进宿主框 → 28 行程序与四行输出 → 五个版本各跑一遍 → 34 / 27 / 32202 → 片名。
// 时刻全部由 T()/Tend() 推出。OPEN_DOCK、OPEN_UNDOCK 在 config.js 里（常驻层的标志与小地图要和这里配合）。
scene('open', ({ root }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const tDock = OPEN_DOCK - 0.9;       // 标志飞向左上角，0.9 秒到位
  const tTitle = OPEN_UNDOCK;          // 停顿开始：换成片名

  // ── 标志：零件取自 DATA.logo（由 src/img/lua-logo.svg 解析而来）——行星（深蓝圆盘）、圆洞、Lua 三个字、环绕的虚线；这里只多一件事——月亮绕行一圈 ──
  const S = 520, LX = 960 - S / 2, LY = 506 - S / 2;
  const logo = h('div', 'abs', world); px(logo, LX, LY, S, S); logo.style.transformOrigin = '0 0';
  const sv = svg('svg', { viewBox: DATA.logo.viewBox, width: S, height: S, style: 'display:block;overflow:visible' }, logo);
  const [planet, hole, word, orbit] = DATA.logo.shapes.map(({ tag, ...a }) => svg(tag, a, sv));
  const moon = svg('circle', DATA.logo.moon, sv);
  // 开场分四步：圆盘落位 → 圆洞与「Lua」刻上去 → 轨道出现 → 月亮出现并绕行（各是一步动作，不整体淡入）
  slam(planet, 0.2, { from: 0.6, d: 0.45 }); sfx('thud', 0.3, { g: 0.5 });
  slam(hole, T('o1'), { from: 0.3, d: 0.35 });
  slam(word, T('o1') + 0.08, { from: 1.5, d: 0.35 }); sfx('pop', T('o1') + 0.12, { g: 0.6 });
  fromTo(orbit, T('o1') + 0.15, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power1.out' });
  const R = Math.hypot(+DATA.logo.moon.cx, +DATA.logo.moon.cy), A0 = Math.atan2(+DATA.logo.moon.cy, +DATA.logo.moon.cx), r0 = +DATA.logo.moon.r;
  const tA = T('o1') + 0.2, tB = Tend('o3') - 0.1, tMoon = T('o1') + 0.3;
  const io2 = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  F((t) => {
    const a = A0 - Math.PI * 2 * io2(clamp((t - tA) / (tB - tA)));
    moon.setAttribute('cx', (R * Math.cos(a)).toFixed(4));
    moon.setAttribute('cy', (R * Math.sin(a)).toFixed(4));
    moon.setAttribute('r', (r0 * ease.out3(clamp((t - tMoon) / 0.35))).toFixed(4));
  });

  // 嵌进别的程序：一个框把它围起来；框上两个标签
  const host = frame(world, { x: 560, y: 196, w: 800, h: 628 }); host.style.borderWidth = '4px';
  wipe(host, T('o2'), { dir: 'l', d: 0.7 }); sfx('whoosh', T('o2'), { g: 0.5 });
  const chip = (x, text, t) => { const e = h('div', 'chip', world, text); px(e, x, 196 - 27); pop(e, t, { from: 1.15, g: 0.5 }); return e; };
  const chip1 = chip(640, '游戏', T('o3', '游戏')), chip2 = chip(790, '嵌入式系统', T('o3', '嵌入式'));
  fadeOut(host, tDock - 0.15, { d: 0.35 }); fadeOut(chip1, tDock - 0.15, { d: 0.3 }); fadeOut(chip2, tDock - 0.15, { d: 0.3 });
  fromTo(logo, tDock, { x: 0, y: 0, scale: 1 }, { x: 56 - LX, y: 34 - LY, scale: 56 / S, duration: 0.9, ease: 'power3.inOut' });
  // 标志让位给左上角的常驻标志，标题卡时再回来：只用不透明度，且由 t 直接决定。
  // 不用 vanish()/set()：autoAlpha 的还原会把 visibility 写成 hidden，而只管 opacity 的那条 set 不会把它改回来，
  // 倒放回开场时标志就再也看不见（scan.js 的 NONDET 与两句 NOTEXT 就是这么来的）。
  F((t) => { logo.style.opacity = (t < OPEN_DOCK || t >= tTitle) ? '1' : '0'; });

  // ── 28 行程序（左，28px 可读字号 + 视口确定性滚动）与它的四行输出（右）──
  const progWrap = h('div', 'abs', world);
  const lineH = 39, pageH = 19 * lineH;
  px(progWrap, 120, 170, 990, pageH + 2);
  css(progWrap, {
    overflow: 'hidden',
    background: 'var(--sheet)',
    borderTop: '1px solid var(--rule-soft)',
    borderRight: '1px solid var(--rule-soft)',
    borderBottom: '1px solid var(--rule-soft)',
    borderLeft: '5px solid var(--navy)',
    boxSizing: 'border-box',
  });
  const prog = code(progWrap, { x: 0, y: 0, w: 985, lines: DATA.counter.src.map((t, i) => [i + 1, t]), kind: 'lua', size: 28, ln: true });
  css(prog.el, { lineHeight: lineH + 'px', padding: '0', border: 'none', background: 'transparent' });
  prog.rows.forEach((r, idx) => {
    r.style.padding = '0 20px 0 18px';
    const ln = r.querySelector('.ln'), tx = r.querySelector('.tx');
    if (ln) css(ln, { minWidth: '2.0em', marginRight: '0.45em', padding: '0 4px', verticalAlign: 'top' });
    if (DATA.counter.src[idx].length > 50) {
      r.style.whiteSpace = 'normal';
      css(tx, { display: 'inline-block', verticalAlign: 'top', width: '862px', whiteSpace: 'pre-wrap' });
    }
  });
  // 右缘细滚动轨与深蓝滑块，随确定性视口滚动同步指示当前所在行段
  const rail = h('div', 'abs', progWrap);
  const railH = pageH - 28, maxScroll = prog.el.offsetHeight - pageH;
  px(rail, 976, 14, 4, railH);
  rail.style.background = '#E2E4EE';
  const thumb = h('div', 'abs', rail);
  const thumbH = railH * pageH / prog.el.offsetHeight;
  px(thumb, 0, 0, 4, thumbH);
  thumb.style.background = NAVY;

  wipe(progWrap, T('o4') - 0.1, { dir: 'l', d: 0.7 }); sfx('whoosh', T('o4') - 0.1, { g: 0.4 });
  const fName = txt(world, 1150, 176, 'counter.lua', 'lab navy'), fLines = txt(world, 1150 + 11 * 16.8 + 22, 176, '28 行', 'lab');
  fadeIn(fName, T('o4', '28')); fadeIn(fLines, T('o4', '28') + 0.15);

  // 终端往左挪 30 并加宽 20：最长的一行输出（protected false counter-error）实测 630px 宽，
  // 620 宽的容器切不下它，高亮条的右缘会把末字母切成两半
  const tm = term(world, { x: 1150, y: 250, w: 640, size: 36 });
  const tCmd = T('o4', '运行') - 0.1;
  const cmd = tm.cmd('lua counter.lua', tCmd, { cps: 22, cursorUntil: Tend('o8') + 0.6 });
  appear(cmd.row, tCmd - 0.05);
  const outs = DATA.counter.out.map((line, i) => { const r = tm.out(line.replace(/\t/g, '    '), T('o' + (5 + i)) + 0.3); r.style.fontSize = '30px'; sfx('pop', T('o' + (5 + i)) + 0.3, { g: 0.5 }); return r; });

  // o4：旁白说「打印出四行」——那四行正是这四个 print 打出来的：逐行点亮（按 t 直接算，正放倒放一致）
  const printRows = [15, 22, 24, 26];
  const tPrint = T('o4', '打印出'), tBarOut = T('o5') - 0.35;
  printRows.forEach((r, k) => hl(prog.rows[r], tPrint + k * 0.4, tBarOut));
  // 每一行输出各自牵动的源码行：make_counter(40) 与 print；协程的创建、让出、恢复；pcall 与 error
  const groups = [
    [[15, T('o5') + 0.3], [9, T('o5', '计数器')]],
    [[17, T('o6', '函数')], [18, T('o6', '停下')], [19, T('o6', '停下')], [20, T('o6', '45')], [21, T('o6', '45')], [22, T('o6', '45')]],
    [[23, T('o7', '醒来')], [24, T('o7', '46')]],
    [[25, T('o8', '错误')], [26, T('o8', '接住')]],
  ];
  const gEnd = [T('o6') - 0.1, T('o7') - 0.1, T('o8') - 0.1, Tend('o8') + 0.5];
  const allRows = prog.rows.map((_, i) => i);
  groups.forEach((rows, g) => {
    rows.forEach(([r, t]) => { hl(prog.rows[r], t, gEnd[g], { d: 0.25, out: 0.3 }); to(prog.rows[r], rows[0][1], { opacity: 1, duration: 0.25, ease: 'power1.out' }); });
    // 正在讲的行保持全亮，其余的退到后面
    allRows.filter((r) => !rows.some(([x]) => x === r)).forEach((r) => to(prog.rows[r], rows[0][1], { opacity: DIMT, duration: 0.3, ease: 'power1.out' }));
  });
  allRows.forEach((r) => to(prog.rows[r], T('o9') - 0.1, { opacity: DIMT, duration: 0.3, ease: 'power1.out' }));
  outs.forEach((r, i) => hl(r, T('o' + (5 + i)) + 0.3, i < 3 ? T('o' + (6 + i)) : Tend('o8') + 0.5, { d: 0.25, out: 0.3 }));

  // 确定性视口滚动：紧跟当前讲解的源码行（o4 四个 print → o5 计数器与第 16 行 → o6–o8 协程与 pcall）
  const middle = prog.rows[4].offsetTop;
  const scrollSegs = [
    [tPrint - 0.1, tPrint + 1.0, 0, maxScroll],
    [T('o5') - 0.15, T('o5') + 0.45, maxScroll, middle],
    [T('o6') - 0.15, T('o6') + 0.45, middle, maxScroll],
  ];
  F((t) => {
    let sy = 0;
    for (const [a, b, v0, v1] of scrollSegs) {
      if (t < a) break;
      sy = lerp(v0, v1, ease.io3(clamp((t - a) / Math.max(0.05, b - a))));
    }
    const tr = 'translateY(' + (-sy).toFixed(1) + 'px)';
    if (prog.el.style.transform !== tr) prog.el.style.transform = tr;
    const ty = (sy / Math.max(1, maxScroll) * (railH - thumbH)).toFixed(1) + 'px';
    if (thumb.style.top !== ty) thumb.style.top = ty;
  });

  // 第一行：计数器从 40 走到 42，又走到 45——每走到一个值，那个值格是实心的（此刻正在讲），前一个退回白底
  const strip = [40, 42, 45].map((v, i) => { const c = cell(world, { x: 1150 + i * 220, y: 524, w: 170, h: 120, text: String(v) }); c.style.fontSize = '56px'; return c; });
  const sArrows = [0, 1].map((i) => txt(world, 1150 + i * 220 + 180, 565, '→', 'lab navy'));
  const sT = [T('o5', '40'), T('o5', '42'), T('o5', '45')];
  strip.forEach((c, i) => { pop(c, sT[i], { from: 1.2, g: 0.45 }); classAt(c, 'solid', sT[i], sT[i + 1]); });
  sArrows.forEach((a, i) => fadeIn(a, sT[i + 1] + 0.08, { d: 0.25 }));
  [...strip, ...sArrows].forEach((e) => fadeOut(e, T('o6') - 0.1, { d: 0.3 }));

  // ── 五个版本：每一列是一个版本，四行输出各打一个 SVG 勾选标记 ──
  const VER = ['5.1.5', '5.2.4', '5.3.6', '5.4.9', '5.5.1'];
  // 版本号在 28px 下宽 84px：标签加宽到 96、列距 102（原来 24px / 84px / 86px）。留 6px 间隙，点亮的标签才不会连成一条
  const MY = 600, colX = (k) => 1338 + k * 102, rowY = (r) => MY + 62 + r * 42;
  const mTags = VER.map((v, k) => txt(world, colX(k) - 48, MY, v, 'vtag'));
  const mLabs = DATA.counter.out.map((line, r) => txt(world, 1150, rowY(r) + 1, line.split('\t')[0], 'lab'));
  const ticks = VER.map((v, k) => DATA.counter.out.map((line, r) => {
    const e = h('div', 'tick', world); px(e, colX(k) - 11, rowY(r) + 7);
    const ckSvg = svg('svg', { width: 18, height: 18, viewBox: '0 0 18 18', style: 'display:block' }, e);
    const ck = svg('path', { d: 'M3.5 9.5 L7.2 13.2 L14.5 5.2', fill: 'none', stroke: PAGE, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, ckSvg);
    return { e, ck };
  }));
  const tM = T('o9') - 0.1;
  show([...mTags, ...mLabs, ...ticks.flat().map((x) => x.e)], tM, { y: 0, d: 0.3, stagger: 0.02 });
  const tRun = T('o9', '再跑');
  VER.forEach((v, k) => {
    const tk = tRun + k * 0.42;
    fromTo(mTags[k], tk, { backgroundColor: PAGE, color: DIM, borderColor: RULE }, { backgroundColor: NAVY, color: PAGE, borderColor: NAVY, duration: 0.25, immediateRender: false });
    ticks[k].forEach(({ e, ck }, r) => {
      const tr = tk + 0.1 + r * 0.08;
      fromTo(e, tr, { backgroundColor: PAGE, borderColor: RULE }, { backgroundColor: NAVY, borderColor: NAVY, duration: 0.2, immediateRender: false });
      fromTo(ck, tr + 0.04, { opacity: 0 }, { opacity: 1, duration: 0.18, immediateRender: false });
    });
    sfx('tick', tk, { g: 0.6 });
  });
  const tSame = T('o10', '同样');
  outs.forEach((r, i) => hl(r, tSame + i * 0.18, tSame + 1.5 + i * 0.18, { d: 0.2, out: 0.4 }));

  // ── 四行输出收到左上；右边是那个 C 解释器 ──
  const tD = T('o11') - 0.35;
  fadeOut(progWrap, tD, { d: 0.4 });
  [fName, fLines, ...mTags, ...mLabs, ...ticks.flat().map((x) => x.e)].forEach((e) => fadeOut(e, tD, { d: 0.3 }));
  vanish(cmd.row, tD);
  outs.forEach((r) => to(r, tD + 0.1, { x: -1030, y: -104, duration: 0.8, ease: 'power3.inOut' }));
  sfx('whoosh', tD + 0.1, { g: 0.4 });
  // 「替它做完这些事」：这些事就是左边那四行
  outs.forEach((r, i) => hl(r, T('o11', '这些') + i * 0.12, T('o11', 'C') - 0.2 + i * 0.12, { d: 0.2, out: 0.3 }));

  const box = frame(world, { x: 820, y: 200, w: 980, h: 700 }); box.style.borderWidth = '4px';
  h('div', 'head', box, '<span>C 解释器</span>');
  // 框和框里的内容一起进场
  const tBox = T('o12') - 0.85;
  wipe(box, tBox, { dir: 'l', d: 0.7 }); sfx('whoosh', tBox, { g: 0.5 });
  // 箭头垂直居中对准移到左上的四行输出（y=200..380，中线 y=290），顶到最右缘 x=756
  const w = wire(ov, [820, 290], [756, 290], { color: 'ink', w: 4 });
  wireIn(w, T('o11', '解释器'), 0.5);

  const INT = (v) => String(Math.round(v));
  const sec = (y, n, label, t, o = {}) => {
    // 数字写在一个子元素里：hl() 垫在 e 里的高亮条不会被改数字的 textContent 冲掉
    const e = txt(world, 860, y, '<span class="v"></span>', 't-big ink'), v = e.firstChild, dur = o.d || 0.6;
    let last = null;
    fadeIn(e, t - 0.05, { d: 0.25 });
    F((t2) => { const k = o.linear ? clamp((t2 - t) / dur) : ease.out5(clamp((t2 - t) / dur)), s = INT(n * k); if (s !== last) { v.textContent = s; last = s; } });
    const l = txt(world, 860 + String(n).length * 57.6 + 24, y + 21, label, 't-body');
    fadeIn(l, o.lt != null ? o.lt : t + 0.15, { d: 0.3 });
    let blkWrap = null;
    if (o.blocks) {
      blkWrap = h('div', 'abs', world); px(blkWrap, 860, y + 108, 900, 86);
      const bSvg = svg('svg', { width: 900, height: 86, viewBox: '0 0 900 86', style: 'display:block;overflow:visible' }, blkWrap);
      const bw = o.bw || 38, bh = 22, d3 = 8, stepX = o.stepX || 52, stepY = 36;
      const gs = [];
      for (let i = 0; i < o.blocks; i++) {
        const col = i % o.per, row = Math.floor(i / o.per);
        const bx = obox(bSvg, col * stepX, 10 + row * stepY, bw, bh, d3, o.theme || 'navy', { sw: 1.4 });
        bx.g.style.opacity = '0';
        gs.push(bx.g);
      }
      show(gs, t + 0.1, { y: 0, d: 0.22, stagger: 0.016 });
    }
    let barWrap = null;
    if (o.bar) {
      // 32 段斜二测 3D 长条：前 26 段深蓝为主体代码，末尾 6 段淡紫标示包含在内的注释与空行
      barWrap = h('div', 'abs', world); px(barWrap, 860, y + 106, 900, 54);
      const barSvg = svg('svg', { width: 900, height: 54, viewBox: '0 0 900 54', style: 'display:block;overflow:visible' }, barWrap);
      const SEGS = 32, sw3 = 24, sh3 = 30, sd3 = 10, sp = 27.6;
      const segs = [];
      for (let i = 0; i < SEGS; i++) {
        const bx = obox(barSvg, i * sp, 14, sw3, sh3, sd3, i < 26 ? 'navy' : 'lav', { sw: 1.4 });
        bx.g.style.opacity = '0';
        segs.push(bx.g);
      }
      const bdur = o.bdur || dur;
      F((t2) => {
        const p = clamp((t2 - t) / bdur);
        const litN = Math.round(p * SEGS);
        for (let i = 0; i < SEGS; i++) {
          const op = i < litN ? '1' : '0';
          if (segs[i].style.opacity !== op) segs[i].style.opacity = op;
        }
      });
    }
    sfx('pop', t, { g: 0.6 });
    return { e, l, blkWrap, barWrap };
  };
  // 计数提前 0.62 秒开始，正好在旁白念出「34」的那一刻到位
  const s1 = sec(286, 34, '个 C 文件', T('o12') - 0.62, { d: 0.62, lt: T('o12') - 0.12, blocks: 34, per: 17, bw: 38, stepX: 52, theme: 'navy' });
  const s2 = sec(498, 27, '个头文件', T('o12', '27'), { blocks: 27, per: 14, bw: 46, stepX: 63, theme: 'white' });
  // 三万多行：数字在旁白念出「32202」的那一刻到位，3D 分段条继续延展至 o13 结束，随后亮出右端集成标注「含注释与空行」
  const t3 = T('o13') + 0.15, t3end = T('o13', '32202'), t3bar = Tend('o13') + 0.15;
  const s3 = sec(710, 32202, '行', t3, { d: t3end - t3, linear: true, bar: true, bdur: t3bar - t3, lt: t3end + 0.2 });
  sfx('thud', t3end, { g: 0.5 });
  const subTag = h('div', 'abs', world, '含注释与空行');
  px(subTag, 1528, 734, 232, 46);
  css(subTag, {
    background: 'var(--hl-soft)',
    borderLeft: '5px solid var(--navy)',
    color: NAVY,
    font: '500 28px/46px "Inter","Sans SC"',
    textAlign: 'center',
    boxSizing: 'border-box',
  });
  fadeIn(subTag, Tend('o13') - 0.25, { d: 0.35 });
  // 这一问：左边四行，右边三万多行（第一行高亮以 Tend('o13') + 0.35 相对衔接，无硬编码时刻）
  outs.forEach((r, i) => hl(r, i === 0 ? Tend('o13') + 0.35 : T('o14') + 0.1 + i * 0.12, T('o14') + 1.3 + i * 0.12, { d: 0.2, out: 0.4 }));
  hl(s3.e, T('o14', '三万'), T('o14', '三万') + 1.3, { d: 0.2, out: 0.4 });

  // ── 片名（呼应 key-fusion-1 建筑感刊面）──
  [box, w, s1.e, s1.l, s1.blkWrap, s2.e, s2.l, s2.blkWrap, s3.e, s3.l, s3.barWrap, subTag].forEach((e) => fadeOut(e, tTitle - 0.1, { d: 0.4 }));
  // 四行输出已经被移到左上：只退不动的淡出（fadeOut 走 hide()，会把 x/y 归零，让它们一路滑回原位、压过右边的框）
  outs.forEach((r) => fromTo(r, tTitle - 0.1, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', immediateRender: false }));
  to(logo, tTitle, { x: 217 - LX, y: 314 - LY, scale: 400 / S, duration: 0.9, ease: 'power3.inOut' });
  const title = h('div', 'abs h1', world); px(title, 687, 386);
  title.style.display = 'flex'; title.style.alignItems = 'center'; title.style.gap = '32px';
  mark(title, 96);
  h('span', '', title, 'Lua源码全解析');
  slam(title, tTitle + 0.45, { from: 1.12 }); sfx('thud', tTitle + 0.55, { g: 0.7 });
  const subTitle = txt(world, 692, 554, 'Lua 5.5.1 · 34 个 C 文件 · 27 个头文件 · 32202 行', 'mono ink');
  subTitle.style.fontSize = '34px'; subTitle.style.fontWeight = '500';
  fadeIn(subTitle, tTitle + 0.68, { d: 0.45 });
  // 标题下方的斜二测建筑色带（纯平涂 SVG，呼应五层源码建筑图）
  const stripWrap = h('div', 'abs', world); px(stripWrap, 692, 626, 940, 44);
  const stripSvg = svg('svg', { width: 940, height: 44, viewBox: '0 0 940 44', style: 'display:block;overflow:visible' }, stripWrap);
  [['white', 0, 148], ['lav', 162, 136], ['navy', 312, 236], ['cobalt', 562, 212], ['navy', 788, 140]].forEach(([th, sx, sw3]) => {
    obox(stripSvg, sx, 12, sw3, 20, 11, th, { sw: 1.5 });
  });
  wipe(stripWrap, tTitle + 0.85, { dir: 'l', d: 0.65 });
});
