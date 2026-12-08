// open：开场。先看这四行输出是什么，再问它们怎样从三万多行 C 里走出来。
// 画面：标志 → 嵌进宿主框 → 28 行程序与四行输出 → 五个版本各跑一遍 → 34 / 27 / 32202 → 片名。
// 时刻全部由 T()/Tend() 推出。OPEN_DOCK、OPEN_UNDOCK 在 config.js 里（常驻层的标志与小地图要和这里配合）。
scene('open', ({ root }) => {
  const { world } = stage(root);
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

  // ── 28 行程序（左）与它的四行输出（右）──
  // 28 行要一屏放下：27 行 × 26.88px + 20px 内边距 = 746px；30px 需要 974px，超过安全区高度 780px。
  // y=170 让整块落在安全区内（170..916）。
  const prog = code(world, { x: 120, y: 170, w: 990, lines: DATA.counter.src.map((t) => [null, t]), kind: 'lua', size: 24, ln: false });
  prog.el.style.lineHeight = '1.12'; prog.el.style.padding = '10px 0';
  // 第一行是一句长注释，比代码块宽：按编辑器的习惯折行显示（仍是 28 行）
  prog.rows[0].style.whiteSpace = 'normal'; prog.rows[0].firstChild.style.display = 'inline-block'; prog.rows[0].firstChild.style.width = '930px'; prog.rows[0].firstChild.style.whiteSpace = 'pre-wrap';
  wipe(prog.el, T('o4') - 0.1, { dir: 'l', d: 0.7 }); sfx('whoosh', T('o4') - 0.1, { g: 0.4 });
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

  // 第一行：计数器从 40 走到 42，又走到 45——每走到一个值，那个值格是实心的（此刻正在讲），前一个退回白底
  const strip = [40, 42, 45].map((v, i) => { const c = cell(world, { x: 1150 + i * 220, y: 524, w: 170, h: 120, text: String(v) }); c.style.fontSize = '56px'; return c; });
  const sArrows = [0, 1].map((i) => txt(world, 1150 + i * 220 + 181, 557, '→', 't-body navy'));
  const sT = [T('o5', '40'), T('o5', '42'), T('o5', '45')];
  strip.forEach((c, i) => { pop(c, sT[i], { from: 1.2, g: 0.45 }); classAt(c, 'solid', sT[i], sT[i + 1]); });
  sArrows.forEach((a, i) => fadeIn(a, sT[i + 1] - 0.1, { d: 0.25 }));
  [...strip, ...sArrows].forEach((e) => fadeOut(e, T('o6') - 0.1, { d: 0.3 }));

  // ── 五个版本：每一列是一个版本，四行输出各打一个勾 ──
  const VER = ['5.1.5', '5.2.4', '5.3.6', '5.4.9', '5.5.1'];
  // 版本号在 28px 下宽 84px：标签加宽到 96、列距 102（原来 24px / 84px / 86px）。留 6px 间隙，点亮的标签才不会连成一条
  const MY = 600, colX = (k) => 1338 + k * 102, rowY = (r) => MY + 62 + r * 42;
  const mTags = VER.map((v, k) => txt(world, colX(k) - 48, MY, v, 'vtag'));
  const mLabs = DATA.counter.out.map((line, r) => txt(world, 1150, rowY(r) + 1, line.split('\t')[0], 'lab'));
  const ticks = VER.map((v, k) => DATA.counter.out.map((line, r) => { const e = h('div', 'tick', world); px(e, colX(k) - 11, rowY(r) + 7); return e; }));
  const tM = T('o9') - 0.1;
  show([...mTags, ...mLabs, ...ticks.flat()], tM, { y: 0, d: 0.3, stagger: 0.02 });
  const tRun = T('o9', '再跑');
  VER.forEach((v, k) => {
    const tk = tRun + k * 0.42;
    to(mTags[k], tk, { backgroundColor: NAVY, color: PAGE, borderColor: NAVY, duration: 0.25 });
    ticks[k].forEach((e, r) => to(e, tk + 0.1 + r * 0.08, { backgroundColor: NAVY, borderColor: NAVY, duration: 0.2 }));
    sfx('tick', tk, { g: 0.6 });
  });
  const tSame = T('o10', '同样');
  outs.forEach((r, i) => hl(r, tSame + i * 0.18, tSame + 1.5 + i * 0.18, { d: 0.2, out: 0.4 }));

  // ── 四行输出收到左上；右边是那个 C 解释器 ──
  const tD = T('o11') - 0.35;
  fadeOut(prog.el, tD, { d: 0.4 });
  [fName, fLines, ...mTags, ...mLabs, ...ticks.flat()].forEach((e) => fadeOut(e, tD, { d: 0.3 }));
  vanish(cmd.row, tD);
  outs.forEach((r) => to(r, tD + 0.1, { x: -1030, y: -104, duration: 0.8, ease: 'power3.inOut' }));
  sfx('whoosh', tD + 0.1, { g: 0.4 });
  // 「替它做完这些事」：这些事就是左边那四行
  outs.forEach((r, i) => hl(r, T('o11', '这些') + i * 0.12, T('o11', 'C') - 0.2 + i * 0.12, { d: 0.2, out: 0.3 }));

  const box = frame(world, { x: 820, y: 200, w: 980, h: 700 }); box.style.borderWidth = '4px';
  h('div', 'head', box, '<span>C 解释器</span>');
  // 框和框里的内容一起进场：原来框在 40.9s 画好，内容 42.3s 才到，中间空着一个巨大的框
  const tBox = T('o12') - 0.85;
  wipe(box, tBox, { dir: 'l', d: 0.7 }); sfx('whoosh', tBox, { g: 0.5 });
  // 箭头顶到输出表实际的最右缘（最长的一行到 x=750），不再落在两行之间的空白里
  const w = wire(ov, [820, 357], [756, 357], { color: 'ink', w: 4 });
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
    const blocks = [];
    for (let i = 0; i < (o.blocks || 0); i++) { const b = h('div', 'blk' + (o.hollow ? ' h' : ''), world); px(b, 860 + (i % o.per) * 52, y + 118 + Math.floor(i / o.per) * 34); blocks.push(b); }
    if (blocks.length) show(blocks, t + 0.1, { y: 0, d: 0.25, stagger: 0.018 });
    // 随计数一起长出来的墨色长条：三万多行有多长，一眼看到
    let bar = null;
    if (o.bar) { bar = h('div', 'blk', world); px(bar, 860, y + 102, 0, 48); F((t2) => { bar.style.width = (900 * clamp((t2 - t) / (o.bdur || dur))).toFixed(1) + 'px'; }); }
    sfx('pop', t, { g: 0.6 });
    return { e, l, blocks, bar };
  };
  // 计数提前 0.62 秒开始，正好在旁白念出「34」的那一刻到位
  const s1 = sec(292, 34, '个 C 文件', T('o12') - 0.62, { d: 0.62, lt: T('o12') - 0.12, blocks: 34, per: 17 });
  const s2 = sec(506, 27, '个头文件', T('o12', '27'), { blocks: 27, per: 14, hollow: true });
  // 三万多行：数字在旁白念出「32202」的那一刻到位（画面与旁白对得上），
  // 墨色长条再往前长一点，画面不会在那一刻停住。
  const t3 = T('o13') + 0.15, t3end = T('o13', '32202'), t3bar = t3end + 1.25;
  const s3 = sec(720, 32202, '行', t3, { d: t3end - t3, linear: true, bar: true, bdur: t3bar - t3, lt: t3end + 0.25 });
  sfx('thud', t3end, { g: 0.5 });
  // o13 说完「一共 32202 行」到 o14 之间，画面会停住将近三秒：把这一句的另一半说清楚 ——
  // 「注释和空行也算在里头」做成一块深蓝底白字的牌子，压在 32202 行旁边。
  // 牌子出现与退场各是一次成块变化（面积够大，540p 的静止门槛测得到），不是呼吸式的微动。
  const notePlate = h('div', 'abs', world, '注释和空行也算在里头');
  px(notePlate, 1250, 716, 520, 70);
  notePlate.style.background = NAVY;
  notePlate.style.color = PAGE;
  notePlate.style.font = '500 34px/70px "Inter","Sans SC"';
  notePlate.style.textAlign = 'center';
  notePlate.style.borderRadius = '4px';
  fadeIn(notePlate, 50.5, { d: 0.35 });
  fadeOut(notePlate, 52.4, { d: 0.35 });
  // 这一问：左边四行，右边三万多行
  // o14 的第一行提前一点亮：o13 说完到下一句之间有近三秒的静默，先把「这四行」指出来，
  // 画面不会停住。条整块出现（读入线随条走），不是闪烁。
  outs.forEach((r, i) => hl(r, (i === 0 ? 52.4 : T('o14') + 0.1 + i * 0.12), T('o14') + 1.3 + i * 0.12, { d: 0.2, out: 0.4 }));
  hl(s3.e, T('o14', '三万'), T('o14', '三万') + 1.3, { d: 0.2, out: 0.4 });

  // ── 片名 ──
  [box, w, s1.e, s1.l, ...s1.blocks, s2.e, s2.l, ...s2.blocks, s3.e, s3.l, s3.bar].forEach((e) => fadeOut(e, tTitle - 0.1, { d: 0.4 }));
  // 四行输出已经被移到左上：只退不动的淡出（fadeOut 走 hide()，会把 x/y 归零，让它们一路滑回原位、压过右边的框）
  outs.forEach((r) => fromTo(r, tTitle - 0.1, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.4, ease: 'power2.in', immediateRender: false }));
  to(logo, tTitle, { x: 217 - LX, y: 320 - LY, scale: 400 / S, duration: 0.9, ease: 'power3.inOut' });
  const title = h('div', 'abs h1', world); px(title, 687, 447);
  title.style.display = 'flex'; title.style.alignItems = 'center'; title.style.gap = '32px';
  mark(title, 96);
  h('span', '', title, 'Lua源码全解析');
  slam(title, tTitle + 0.45, { from: 1.12 }); sfx('thud', tTitle + 0.55, { g: 0.7 });
});
