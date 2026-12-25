// open：开场。先看这四行输出是什么，再问它们怎样从三万多行 C 里走出来。
// 画面：标志 → 嵌进宿主框 → 28 行程序与四行输出 → 五个版本各跑一遍 → 34 / 27 / 32202 → 片名。
// 时刻全部由 T()/Tend() 推出。OPEN_DOCK、OPEN_UNDOCK 在 config.js 里（常驻层的标志与小地图要和这里配合）。
scene('open', ({ root }) => {
  const world = h('div', 'world', root);
  makeCamera(world);
  const ov = overlay(world);
  const tDock = OPEN_DOCK - 0.9;       // 标志飞向左上角，0.9 秒到位
  const tTitle = OPEN_UNDOCK;          // 停顿开始：换成片名

  // ── 标志：零件取自 DATA.logo（由 src/img/lua-logo.svg 解析而来）——行星（深蓝圆盘）、圆洞、Lua 三个字、动态净空虚线轨道与绕行月亮 ──
  const S = 520, LX = 960 - S / 2, LY = 506 - S / 2;
  const lg = luaLogoAnimated(world, { size: S, initReveal: 0 });
  const { el: logo, planet, hole, word, A0 } = lg;
  px(logo, LX, LY, S, S); logo.style.transformOrigin = '0 0';
  // 开场分四步：圆盘落位 → 圆洞与「Lua」原地刻上去 → 整圈虚线轨道顺时针扫出 → 月亮绽出并平滑避让轨道绕行一周
  fromTo(planet, 0.2, { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2.2)' });
  sfx('thud', 0.3, { g: 0.5 });
  fromTo(hole, T('o1'), { autoAlpha: 0, scale: 0.3, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(2.2)' });
  fromTo(word, T('o1') + 0.08, { autoAlpha: 0, scale: 1.5, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(2.2)' });
  sfx('pop', T('o1') + 0.12, { g: 0.6 });
  const tOrb = T('o1') + 0.14, tMoon = T('o1') + 0.34, tA = T('o1') + 0.52, tB = Tend('o3') - 0.1;
  const io2 = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  F((t) => {
    lg.setOrbitReveal(ease.out3(clamp((t - tOrb) / 0.58)));
    const a = A0 - Math.PI * 2 * io2(clamp((t - tA) / (tB - tA)));
    const rScale = ease.out3(clamp((t - tMoon) / 0.35));
    lg.setMoon(a, rScale);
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

  // T02–T08。一份连续的源文件，只向下移动两次。右侧先看计数，再看四行回显。
  const run = T('o4'), count = T('o5'), pause = T('o6'), resume = T('o7'), caught = T('o8');
  const versions = T('o9'), tD = T('o11') - 0.35;
  const progWrap = counterSource(world, {
    x: 86, y: 129, pitch: 45, count: 16,
    moves: [[run + 3.1, 1.7, 4], [pause - 0.33, 1.64, 28]],
    focus: [
      [run, [2, 3, 4, 5, 6]], [run + 4.7, [10, 16]],
      [pause + 0.92, [18, 19, 22, 23]], [resume, [20, 24, 25]],
      [caught, [26]], [T('o8', '接住') - 0.4, [26, 27]], [versions, []],
    ],
  });
  show(progWrap, run - 0.1, { y: 28, d: 0.68 });
  const x = 1172, width = 650;
  const lead = txt(world, x, 146, 'make_counter 创建一个计数器', 'open-caption');
  fadeIn(lead, run + 0.8);
  fadeOut(lead, count - 0.67);
  const state = h('div', 'abs', world); px(state, x, 117, width, 200);
  const varName = txt(state, 0, 0, '计数表里的值　state.value', 'open-label');
  fadeIn(varName, count - 0.24);
  const valueTimes = [T('o5', '40'), T('o5', '42'), T('o5', '45'), T('o7', '46')];
  // 沿同一条路径保留三个加数。交出 45 时停在第三格，再次恢复才走最后一步。
  const axis = svg('svg', { class: 'abs', width, height: 194 }, state);
  [40, 42, 45, 46].forEach((value, i) => {
    const tx = i * 177, at = valueTimes[i];
    const slab = slab3d(state, { x: tx, y: 80, w: 107, h: 94, text: String(value), size: 47,
      d: 11, theme: 'navy' });
    let past;
    F(t => {
      const done = t >= (valueTimes[i + 1] ?? Infinity);
      if (past !== done) { past = done; slab.setTheme(done ? 'sheet' : 'navy'); }
    });
    show(slab.el, at - 0.32, { x: -14, y: 0, d: 0.53 });
    sfx('tick', at, { g: 0.27, p: 0.26 });
    if (!i) return;
    const arrow = svg('path', { d: 'M'+(tx-58)+' 128 h44 m-11 -10 l11 10 -11 10',
      stroke: NAVY, 'stroke-width': 3.5, fill: 'none' }, axis);
    const start = i === 3 ? T('o7','醒来') - 0.38 : at - 0.79;
    const delta = txt(state, tx - 54, 77, '+' + [2,3,1][i-1], 'mono navy');
    delta.style.fontSize = '31px';
    fadeIn(delta, start, { d: 0.35 });
    const aLen = arrow.getTotalLength(), aDur = Math.max(0.15, at - start - 0.15);
    F((t) => {
      const k = io2(clamp((t - start) / aDur));
      const vis = k > 0.002 ? 'visible' : 'hidden';
      if (arrow.style.visibility !== vis) arrow.style.visibility = vis;
      arrow.style.strokeDasharray = `${(aLen * k).toFixed(1)} ${(aLen + 10).toFixed(1)}`;
    });
  });
  const stopped = slab3d(state, { x: 531, y: 80, w: 107, h: 94, d: 11, text: '暂停', size: 34, theme: 'ink' });
  show(stopped.el, T('o6','停下') - 0.3, { y: -36, d: 0.65 });
  fadeOut(stopped.el, T('o7','醒来') - 0.88, { d: 0.48 });

  const tm = term(world, { x, y: 328, w: width, size: 34 });
  const tCmd = T('o4', '运行') - 0.76;
  const cmd = tm.cmd('lua 02_counter.lua', tCmd, { cps: 19, cursorUntil: count - 0.1 });
  appear(cmd.row, tCmd - 0.05);
  const notes = [
    ['16 行', 'print 打印两次相加的结果'],
    ['19 行', '交出 45，在这里暂停'],
    ['20 行', '恢复后加 1，协程结束'],
    ['26 行', 'pcall 接住错误，程序继续'],
  ];
  const beginnings = [count, pause, resume, caught];
  const reveals = [valueTimes[2] + 0.15, T('o6','45') + 0.12, valueTimes[3] + 0.17, T('o8','接住') - 0.25];
  const outs = DATA.counter.out.map((line, i) => {
    const [ref, why] = notes[i];
    const label = txt(world, x, 411 + 128*i, '<span class="ref">'+ref+'</span>' + why, 'open-caption');
    show(label, beginnings[i] + 0.12, { y: 12, d: 0.56 });
    fadeOut(label, versions - 0.36, { d: 0.38 });
    const r = tm.out(line.replace(/\t/g, '   '), reveals[i]);
    css(r, { position: 'absolute', top: (138 + i*128) + 'px', width: width+'px', color: INK, fontSize: '32px' });
    sfx('blip', reveals[i], { g: 0.28, p: 0.4 });
    // 只收起说明。版本比较和后面的 C 解释器始终沿用这四个原始输出节点。
    const compress = -(66 + i*78);
    to(r, versions + 0.05, { y: compress, duration: 0.8, ease: 'power2.inOut' });
    fromTo(r, tD + 0.15, { x: 0, y: compress }, {
      x: 120-x, y: -266 - i*78, duration: 1.0, ease: 'power3.inOut', immediateRender: false,
    });
    return r;
  });

  // T01–T08。每跑一次，在不变的四行输出下面留下一个版本号和一个勾。
  const runs = h('div', 'abs', world); px(runs, x, 650, width, 250);
  const versionsRun = ['5.1.5','5.2.4','5.3.6','5.4.9','5.5.1'];
  const same = txt(runs, 0, 192, '五个版本的四行输出完全相同', 'open-label');
  versionsRun.forEach((v, i) => {
    const at = versions + 1.06 + i * 0.8, dx = i * 131;
    const tile = slab3d(runs, { x: dx, y: 16, w: 111, h: 79, d: 11, text: v, theme: 'navy', size: 30 });
    const pen = svg('svg', { class: 'abs', width: 60, height: 50, style: 'left:' + (dx + 26) + 'px;top:110px' }, runs);
    const check = svg('path', { d: 'M8,21 L22,35 L51,6', fill: 'none', stroke: NAVY, 'stroke-width': 6 }, pen);
    show(tile.el, at, { y: 26, d: 0.51 });
    const cLen = check.getTotalLength();
    F((t) => {
      const k = io2(clamp((t - (at + 0.28)) / 0.42));
      const vis = k > 0.002 ? 'visible' : 'hidden';
      if (pen.style.visibility !== vis) pen.style.visibility = vis;
      check.style.strokeDasharray = `${(cLen * k).toFixed(1)} ${(cLen + 10).toFixed(1)}`;
    });
    sfx('tick', at + 0.39, { g: 0.33 });
  });
  fadeIn(same, T('o10') - 0.15);

  // ── 四行输出收到左上；右边是那个 C 解释器 ──
  fadeOut(progWrap, tD, { d: 0.4 });
  [state, runs].forEach((e) => fadeOut(e, tD, { d: 0.3 }));
  vanish(cmd.row, tD);
  sfx('whoosh', tD + 0.1, { g: 0.4 });
  const question = txt(world, 120, 533, '这四行输出', 'h2');
  const question2 = txt(world, 120, 622, '是怎样从 C 里走出来的？', 'h2');
  question.style.fontSize = question2.style.fontSize = '51px';
  show(question, T('o14') - 0.44, { y: 18, d: 0.58 });
  show(question2, T('o14') + 0.65, { y: 18, d: 0.65 });

  const box = frame(world, { x: 820, y: 200, w: 980, h: 700 }); box.style.borderWidth = '4px';
  h('div', 'head', box, '<span>C 解释器</span>');
  // 框和框里的内容一起进场
  const tBox = T('o11') + 2.25;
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
      // 计数条只表示累计总量，不预设代码和注释各占多少。
      barWrap = h('div', 'abs', world); px(barWrap, 860, y + 106, 900, 54);
      const barSvg = svg('svg', { width: 900, height: 54, viewBox: '0 0 900 54', style: 'display:block;overflow:visible' }, barWrap);
      const SEGS = 32, sw3 = 24, sh3 = 30, sd3 = 10, sp = 27.6;
      const segs = [];
      for (let i = 0; i < SEGS; i++) {
        const bx = obox(barSvg, i * sp, 14, sw3, sh3, sd3, 'navy', { sw: 1.4 });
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
  const s3 = sec(710, 32202, '行', t3, { d: t3end - t3, linear: true, bar: true, bdur: t3bar - t3, lt: t3 + 0.15 });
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
  hl(s3.e, T('o14', '三万') + 0.26, tTitle - 0.68);

  // ── 片名（呼应 key-fusion-1 建筑感刊面）──
  [question, question2, box, w, s1.e, s1.l, s1.blkWrap, s2.e, s2.l, s2.blkWrap, s3.e, s3.l, s3.barWrap, subTag].forEach((e) => fadeOut(e, tTitle - 0.1, { d: 0.4 }));
  // 四行输出已经被移到左上：只退不动的淡出（fadeOut 走 hide()，会把 x/y 归零，让它们一路滑回原位、压过右边的框）
  outs.forEach((r) => fromTo(r, tTitle - 0.1, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', immediateRender: false }));
  to(logo, tTitle, { x: 217 - LX, y: 314 - LY, scale: 400 / S, duration: 0.9, ease: 'power3.inOut' });
  const title = h('div', 'abs h1', world); px(title, 687, 386);
  title.style.display = 'flex'; title.style.alignItems = 'center'; title.style.gap = '32px';
  mark(title, 96);
  h('span', '', title, 'Lua源码全解析');
  slam(title, tTitle + 0.45, { from: 1.12 }); sfx('thud', tTitle + 0.55, { g: 0.7 });
  const subTitle = txt(world, 692, 554, 'Lua 5.5.1 · 共 32202 行', 'mono ink');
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
