// 01 来历：一个网站的难处 → 三百行原型 → 用 C 重写与名字 → 公开时写明的代价与回报 → 自己换用后的数字 → 2010 年前后
// 顶部一条 2007–2011 的时间轴贯穿全章，播放头随故事走，事件一个个钉上去；下面的板子在原地接续（F29）。
scene('origin', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  // 时间轴单独一层，不随镜头动；镜头只给下面的板子取景（可读区从时间轴下沿起）。最后一段有从轴上连到卡片的线，镜头回原位
  const band = h('div', 'world', root);
  const ov = overlay(world);
  P.crumb(world, s, '', c0 + 0.1);

  /* ───── 时间轴 ───── */
  const AX0 = 200, AX1 = 1720, AY = 168, Y0 = 2007, Y1 = 2012;
  const ax = (y, m = 1) => AX0 + ((y - Y0) + (m - 1) / 12) / (Y1 - Y0) * (AX1 - AX0);
  const axis = P.box(band, AX0, AY - 2, AX1 - AX0, 8, `background:${C.dusk90};border-radius:4px`);
  const past = P.box(band, AX0, AY - 2, 0, 8, `background:${C.red};border-radius:4px`);
  wipe(axis, c0 + 0.15, { dir: 'l', d: 0.9 });
  for (let y = Y0; y < Y1; y++) {
    const tk = P.box(band, ax(y) - 2, AY - 14, 4, 34, `background:${C.dusk70}`);
    const lb = P.txt(band, ax(y) + 12, AY + 20, String(y), 'mono', `font-size:32px;font-weight:600;color:${C.dusk10}`);
    show(tk, c0 + 0.2 + (y - Y0) * 0.08, { y: 0 }); show(lb, c0 + 0.25 + (y - Y0) * 0.08, { y: 8 });
  }
  const head = P.box(band, 0, AY - 18, 4, 40, `background:${C.red}`);
  const dot = P.box(band, -13, AY - 11, 26, 26, `background:${C.red};border-radius:50%`);
  const headAt = []; // [t, x]
  const moveHead = (t, x) => headAt.push([t, x]);
  // 事件：钉在轴上，名字写在上方
  // 新的事件钉上去时，前一个事件的名字收起（只留圆点），免得轴上的字挤在一起；靠右的名字向左排
  let lastPin = null;
  const pin = (t, y, m, s1, up = true, keep = false, left = false, pre = 0) => {
    const x = ax(y, m);
    const p = P.box(band, x - 8, AY - 6, 16, 16, `background:${C.white};border-radius:50%`);
    const lb = P.txt(band, x - 8, up ? AY - 56 : AY + 60, s1, 'nw', `font-size:30px;font-weight:600;color:${C.white}`);
    if (x > 1500 && !left) { lb.style.left = ''; lb.style.right = (1920 - x - 6) + 'px'; }   // left：靠右的事件名也贴着圆点向左排
    show(p, t, { y: 0, s: 1.8, d: 0.4 }); show(lb, t + 0.1, { y: up ? 8 : -8 });
    if (lastPin && !lastPin.keep) hide(lastPin.lb, t - pre, { y: 0, d: 0.3 });   // pre：与新名字同侧且挨得近时，上一条先收
    lastPin = { lb, keep };
    return lb;
  };

  const STAGE_Y = 290;
  const clear = (els, t) => els.forEach((e, i) => exit(e, t + (i % 8) * 0.03, { y: -24, d: 0.35 }));

  /* ───── A. 一个网站：别的网站接入，实时看到访客（r0–r3b） ───── */
  const tA = Math.min(T('r0', '网站'), c0 + 0.3);   // 章节卡一撤，网站面板就在（不留只有时间轴的一帧）
  moveHead(c0 + 0.6, ax(2007, 1));
  const site = P.panel(world, 640, STAGE_Y, 860, 470, ''); site.style.background = C.dusk;
  const siteBar = P.box(world, 640, STAGE_Y, 860, 56, `background:${C.dusk90};border-radius:10px 10px 0 0`);
  const siteName = P.txt(world, 668, STAGE_Y + 8, 'LLOOGG', 'mono', `font-size:30px;color:${C.white};font-weight:600`);
  const siteSub = P.txt(world, 860, STAGE_Y + 13, '实时访客', 'nw', `font-size:28px;color:${C.dusk30}`);
  const live = P.box(world, 834, STAGE_Y + 27, 14, 14, `background:${C.red};border-radius:50%`);   // 「实时」：一颗跳动的红点
  wipe(site, tA, { dir: 't', d: 0.5 }); wipe(siteBar, tA + 0.05, { dir: 'l', d: 0.5 }); show(siteName, tA + 0.3, { x: -12, y: 0 }); show(siteSub, tA + 0.4, { x: -12, y: 0 });
  appear(live, tA + 0.5); tl.fromTo(live, { scale: 1, opacity: 1 }, { scale: 1.7, opacity: 0.3, duration: 0.8, ease: 'none', repeat: 5, yoyo: true }, T('r3', '实时看到'));
  const yr = pin(T('r1', '2007'), 2007, 2, '2007 · LLOOGG 在运行', true, true);
  moveHead(T('r1', '2007'), ax(2007, 2));
  // 西西里岛在哪：岛的轮廓 + 一枚定位针，放在面板左边的空处（地名「意大利 · 西西里」留在图下，不再压住面板的角）
  const map = P.box(world, 170, STAGE_Y + 16, 420, 304, `background:${C.dusk9};border:3px solid ${C.dusk90};border-radius:10px`);
  const isle = svg('svg', { viewBox: '0 0 320 200', width: 384, height: 240 }, map); isle.style.cssText = 'position:absolute;left:18px;top:12px';
  svg('polygon', { points: '10,95 90,55 160,40 300,35 275,115 290,175 265,195 180,165 90,165 20,150', fill: C.dusk90, stroke: C.dusk50, 'stroke-width': 4, 'stroke-linejoin': 'round' }, isle);
  const pinMark = svg('g', {}, svg('g', { transform: 'translate(226 112)' }, isle));   // 名字不能叫 pin：本文件里 pin 是时间轴上钉事件的函数
  svg('path', { d: 'M0 -46 C 18 -46 26 -32 26 -22 C 26 -6 0 16 0 16 C 0 16 -26 -6 -26 -22 C -26 -32 -18 -46 0 -46 Z', fill: C.red }, pinMark);
  svg('circle', { cx: 0, cy: -24, r: 8, fill: C.midnight }, pinMark);
  P.txt(map, 18, 254, '意大利 · 西西里', 'nw', `font-size:30px;font-weight:600;color:${C.dusk10}`);
  wipe(map, T('r1', '西西里') - 0.3, { dir: 'l', d: 0.5 }); slam(pinMark, T('r1', '西西里'), { from: 1.8 }); sfx('pop', T('r1', '西西里'), { g: 0.4 });
  // 列头与访客行：每来一次访问，末尾追加一行
  const COLS = [[680, '访客'], [860, '页面'], [1170, '来源']];
  const colH = COLS.map(([x, s1]) => P.txt(world, x, STAGE_Y + 76, s1, 'nw', `font-size:28px;color:${C.dusk30};font-weight:600`));
  // 访客记录从面板一出现就一条条进来（实时）：面板不空着等旁白；r3c 时列头依次指认
  const POST = [['#2201', '/blog/hello', '搜索引擎'], ['#2202', '/photos', '直接打开']];
  const PRE = [['#2185', '/', '搜索引擎'], ['#2186', '/blog/hello', '直接打开'], ['#2187', '/photos', '某论坛'], ['#2188', '/about', '搜索引擎'], ['#2189', '/blog/redis', '友情链接'], ['#2190', '/', '直接打开'], ['#2191', '/blog/hello', '某博客'], ['#2192', '/contact', '搜索引擎']];
  const ROWS = [...PRE, ['#2193', '/blog/hello', '搜索引擎'], ['#2194', '/about', '直接打开'], ['#2195', '/blog/hello', '某论坛'], ['#2196', '/photos', '搜索引擎'], ['#2197', '/', '友情链接'], ['#2198', '/blog/redis', '某博客'], ['#2199', '/blog/hello', '搜索引擎'], ['#2200', '/contact', '直接打开'], ...POST];
  const rowEls = ROWS.map((r) => { const e = h('div', 'abs nw', world); r.forEach((v, j) => { const c = h('span', 'abs nw', e, v); css(c, { left: (COLS[j][0] - 680) + 'px', fontSize: '28px', fontFamily: j === 1 ? 'Mono' : 'Inter', color: C.dusk10 }); }); px(e, 680, 0); return e; });
  // 行的位置由 t 算出：第 k 行在 tk 时刻出现在底部，此后每来一行就上移一格；最多显示 6 行
  const tRow0 = T('r3c', '谁在访问') - 0.3;
  const tE0 = tA + 0.6, np = PRE.length, sp = Math.max(0.6, (tRow0 - tE0) / np);   // 面板刷出来之后紧接着第一行就进来
  const nMain = ROWS.length - POST.length;
  const rowT = ROWS.map((_, k) => (k >= nMain ? [T('r4', '追加'), T('r4', '记录') + 0.2][k - nMain] : k < np ? tE0 + k * sp : tRow0 + ((k - np) < 3 ? (k - np) * 0.55 : 1.65 + (k - np - 2) * 0.9)));
  // 新来的那一行：底色亮一下再退
  const newBand = P.box(world, 668, 0, 820, 50, `background:${C.dusk90};border-radius:6px`); newBand.dataset.overlapOk = ''; siteBar.after(newBand);
  F((t) => { const n = rowT.filter((x) => t >= x).length; const a = n && t < T('r7', '撑了一阵') ? clamp(1 - (t - rowT[n - 1]) / 0.8) : 0; newBand.style.opacity = a; newBand.style.top = (STAGE_Y + 124 + 5 * 52 - 10) + 'px'; });
  // r4 之后来得更快（追加）
  F((t) => {
    const n = rowT.filter((x) => t >= x).length;
    const frac = n ? clamp((t - rowT[n - 1]) / 0.35) : 0;
    rowEls.forEach((e, k) => {
      if (k >= n) { e.style.opacity = 0; return; }
      const p = (n - 1 - k) - (1 - frac);                     // 离底部几格：最新一行从下面滑上来，其余跟着上移
      e.style.opacity = (k === n - 1 ? clamp(frac * 1.6) : 1) * clamp(5.2 - p);
      e.style.top = (STAGE_Y + 124 + 5 * 52 - p * 52) + 'px';
    });
  });
  colH.forEach((e, i) => show(e, tE0 - 0.3 + i * 0.08, { y: 8 }));
  // 谁在访问、看了哪一页、从哪里来：列头依次点亮（底色亮起再退回）
  [['谁在访问', 0], ['哪一页', 1], ['从哪里来', 2]].forEach(([w, j]) => {
    const band = P.box(world, COLS[j][0] - 14, STAGE_Y + 70, j === 2 ? 300 : (COLS[j + 1][0] - COLS[j][0] - 16), 44 + 6 * 52, `background:${C.dusk90};border-radius:6px`);
    band.dataset.overlapOk = ''; siteBar.after(band);
    const tw = T('r3c', w);
    fromTo(band, tw - 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }); to(band, tw + 1.1, { autoAlpha: 0, duration: 0.5 });
    fromTo(colH[j], tw - 0.1, { color: C.dusk50 }, { color: C.white, duration: 0.25 }); to(colH[j], tw + 1.1, { color: C.dusk50, duration: 0.5 });
  });
  sfx('tick', tRow0, { g: 0.35 });
  // 接入的网站：左侧三个小站，线连进来
  // 三个小站：迷你浏览器窗口（标题栏 + 三个圆点），不只是一块写着「网站 A」的方块
  const sites = ['网站 A', '网站 B', '网站 C'].map((s1, i) => {
    const e = P.box(world, 160, STAGE_Y + 70 + i * 140, 240, 92, `background:${C.dusk9};border:3px solid ${C.dusk50};border-radius:10px`);
    P.box(e, 0, 0, 234, 28, `background:${C.dusk90};border-radius:7px 7px 0 0`);
    [0, 1, 2].forEach((k) => P.box(e, 12 + k * 17, 9, 10, 10, `background:${C.dusk50};border-radius:50%`));
    P.txt(e, 0, 38, s1, 'nw', `width:234px;text-align:center;font-size:30px;font-weight:700;color:#fff`);
    return e;
  });
  const tS = T('r3', '接入');
  exit(map, tS - 0.45, { y: -24, d: 0.35 });   // 地图先收：三个小站要占左边这一块
  sites.forEach((e, i) => { slide(e, tS + i * 0.12, { x: -50 }); const l = P.line(ov, `M400 ${STAGE_Y + 116 + i * 140} C 520 ${STAGE_Y + 116 + i * 140}, 540 ${STAGE_Y + 250}, 636 ${STAGE_Y + 250}`, 'mute', { w: 2.5, arrow: true }); arrowIn(l, tS + 0.25 + i * 0.12, 0.6); sites[i]._l = l; });
  const who = P.blk(world, 'line', 160, STAGE_Y + 520, 520, 92, '', 30);
  who.innerHTML = `<span style="font-weight:700">Salvatore Sanfilippo</span>`;
  const handle = P.txt(world, 700, STAGE_Y + 548, '网名 antirez', 'nw', `font-size:30px;color:${C.dusk30}`);
  slide(who, T('r3b', 'Salvatore'), { y: 40 }); show(handle, T('r3b', 'Salvatore') + 0.15, { x: -10, y: 0 }); sfx('pop', T('r3b', 'Salvatore'), { g: 0.4 });

  /* ───── B. 访问记录存在 MySQL：追加、取最近一批，撑不住（r6–r7） ───── */
  const tB = Math.min(Tend('r3b') + 0.8, L.cues.r6.start + 0.1);
  clear([who, handle, ...sites], tB); sites.forEach((e) => hide(e._l, tB, { y: 0, d: 0.3 }));
  const my = P.blk(world, 'dark', 160, STAGE_Y + 120, 340, 230, '', 34);
  my.innerHTML = `<div><div style="font-size:40px;font-weight:800">MySQL</div><div style="font-size:28px;color:${C.dusk30};margin-top:8px;font-weight:500">访问记录</div></div>`;
  const tMy = T('r6', 'MySQL');
  wipe(my, tMy - 0.2, { dir: 'b', d: 0.5 });
  tl.fromTo(my, { backgroundColor: C.red }, { backgroundColor: C.dusk, duration: 1.4, immediateRender: false }, tMy + 0.3);
  P.litText(tl, [[my, C.white], [my.lastElementChild.lastElementChild, C.dusk30]], tMy + 0.3, C.red, C.dusk, 1.4);   // 红底上白字、浅灰字都读不出来：亮起的这一段换深色字（原先那句静态改色的选择器选到了外层 div，从未生效）
  const pipe = P.line(ov, `M636 ${STAGE_Y + 235} L 504 ${STAGE_Y + 235}`, 'mute', { w: 3, arrow: true });
  arrowIn(pipe, tMy, 0.5);
  // 追加：一条记录从网站流进 MySQL
  const pkt = P.box(world, 600, STAGE_Y + 225, 22, 22, `background:${C.yellow};border-radius:3px`);
  const tAp = T('r4', '追加');
  appear(pkt, tAp - 0.4); fromTo(pkt, tAp - 0.4, { x: 0 }, { x: -110, duration: 0.6, ease: 'power2.in' }); vanish(pkt, tAp + 0.21);
  // 取最近一批：右侧列表末尾几行被括起来、读出
  const tLast = T('r5', '最近的一批');
  const lastBg = P.box(world, 668, STAGE_Y + 124 + 3 * 52 - 6, 820, 3 * 52, `background:rgba(128,219,255,.22);border-radius:6px`); lastBg.dataset.overlapOk = ''; siteBar.after(lastBg);
  fromTo(lastBg, T('r5', '最近的一批') - 0.2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); to(lastBg, T('r7', '撑了一阵'), { autoAlpha: 0, duration: 0.4 });
  const brk = P.box(world, 1460, STAGE_Y + 124 + 3 * 52, 14, 3 * 52 - 6, `border:3px solid ${C.sky};border-left:none;border-radius:0 6px 6px 0`);
  wipe(brk, tLast - 0.2, { dir: 't', d: 0.4 });
  const pull = P.line(ov, `M504 ${STAGE_Y + 300} L 636 ${STAGE_Y + 300}`, 'sky', { w: 3, arrow: true });
  arrowIn(pull, tLast + 0.2, 0.5);
  // 站长再看一次：又取一批（最近几行再亮一次，三块记录沿着「取」的箭头流回去）
  const tAgain = tLast + 1.5;
  tl.fromTo(lastBg, { backgroundColor: 'rgba(128,219,255,.7)' }, { backgroundColor: 'rgba(128,219,255,.22)', duration: 1.0, immediateRender: false }, tAgain);
  sfx1('tick', tAgain, { g: 0.35, p: 0.3 });
  for (let i = 0; i < 3; i++) { const q = P.box(world, 636, STAGE_Y + 290, 22, 22, `background:${C.sky};border-radius:3px`); const t = tAgain + 0.2 + i * 0.25; appear(q, t); fromTo(q, t, { x: 0 }, { x: -120, duration: 0.5, ease: 'power2.in' }); vanish(q, t + 0.5); }
  // 撑不住：负载条涨满
  const loadBg = P.box(world, 160, STAGE_Y + 380, 340, 26, `background:${C.dusk9};border:2px solid ${C.dusk70};border-radius:6px`);
  const load = P.box(world, 162, STAGE_Y + 382, 0, 22, `background:${C.dusk50};border-radius:4px`);
  const loadL = P.txt(world, 160, STAGE_Y + 420, '负载', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(loadBg, tMy + 0.4, { y: 8 }); show(loadL, tMy + 0.5, { y: 8 });
  const tStr = T('r7', '撑了一阵'), tFail = T('r7', '扩展不下去');
  fromTo(load, tMy + 0.5, { width: 0 }, { width: 150, duration: Math.max(0.3, tStr - tMy - 0.55), ease: 'none' });
  tl.fromTo(load, { width: 150, background: C.dusk50 }, { width: 336, background: C.red, duration: tFail - tStr + 0.3, ease: 'power2.in', immediateRender: false }, tStr);
  show(load, tMy + 0.4, { y: 8 });
  sfx('error', tFail + 0.2, { g: 0.35 });

  /* ───── C. 三百行原型：数据全在内存里，收到命令才存成文件（r8–r11） ───── */
  const tC = Tend('r7') + 0.15;
  clear([site, siteBar, siteName, siteSub, live, ...colH, my, brk, loadBg, load, loadL], tC);
  [pipe, pull].forEach((e) => hide(e, tC, { y: 0, d: 0.3 }));
  F((t) => { if (t >= tC) rowEls.forEach((e) => { e.style.opacity = Math.min(+e.style.opacity, clamp(1 - (t - tC) / 0.35)); }); });
  const tP = T('r8', 'Tcl');
  moveHead(tC + 0.1, ax(2009, 2));
  pin(tP, 2009, 2, '2009-02 · Tcl 原型', false);
  const code = P.term(world, 460, STAGE_Y + 10, 1000, 440);   // 这一句只有它：先居中，「三百行」时让到左边
  code.el.style.fontSize = '28px';
  const CODE = [
    ['# LVDB - LLOOGG Memory DB', 'd', 1],
    ['# Copyriht (C) 2009 Salvatore Sanfilippo', 'd', 2],
    ['array set ::db {}', 'mem', 23],
    ['proc cmd_set {fd argv} {', 'w', 164],
    ['proc cmd_lpush {fd argv} {', 'w', 221],
    ['proc savedb {} {', 'save', 248],
    ['    set fp [open "saved.lmdb" w]', 'save', 250],
    ['proc cmd_save {fd argv} {', 'save', 279],
    ['set ::listensocket [socket -server accept 6379]', '', 314],
  ];
  const tCode = tC + 0.4;   // 上一段收完，代码板紧接着刷出来，代码行跟着进（板子里不留空）
  const codeEls = CODE.map(([s1, k, n], i) => code.line(`<span class="d">${String(n).padStart(3)}  </span>${k === 'd' ? `<span class="d">${esc(s1)}</span>` : esc(s1)}`, tCode + 0.25 + i * 0.2));   // 九行在 1.6 秒里一行一行写出来（原来 0.6 秒挤在一起，之后画面要停 3 秒）
  wipe(code.el, tCode, { dir: 'l', d: 0.5 });
  to(code.el, T('r8b', '三百行') - 0.4, { x: -300, duration: 0.5, ease: 'power2.inOut' });
  const lines = P.txt(world, 1180, STAGE_Y + 30, '319', 'num', `font-size:120px;color:${C.white}`);
  const linesL = P.txt(world, 1190, STAGE_Y + 160, '行 · lmdb.tcl', 'nw', `font-size:30px;color:${C.dusk30}`);
  slam(lines, T('r8b', '三百行'), { from: 1.3 }); show(linesL, T('r8b', '三百行') + 0.2, { y: 10 });
  const memBox = P.panel(world, 1200, STAGE_Y + 260, 520, 130, '内存'); const memIn = P.txt(world, 1300, STAGE_Y + 312, '::db', 'mono', `font-size:34px;color:${C.yellow}`);
  const fileBox = P.panel(world, 1200, STAGE_Y + 430, 520, 130, '磁盘', true); const fileIn = P.txt(world, 1300, STAGE_Y + 482, 'saved.lmdb', 'mono', `font-size:34px;color:${C.dusk30}`);
  const tMemC = Math.min(T('r9', '内存'), T('r9', '原型') + 0.4);
  // 代码行的衬底：放在终端里、字的下面
  const hiMem = h('div', 'mk', code.el); hiMem.dataset.overlapOk = ''; css(hiMem, { left: '0px', width: '996px', height: '42px', borderLeft: `4px solid ${C.red}`, background: '#3a1c1c', borderRadius: '0' });
  const lineY = (i) => STAGE_Y + 10 + 26 + i * 42, inY = (i) => 24 + i * 42;
  hiMem.style.top = inY(2) + 'px';
  show(hiMem, tMemC - 0.2, { y: 0, d: 0.3 }); wipe(memBox, tMemC, { dir: 'l', d: 0.5 }); show(memIn, tMemC + 0.3, { y: 8 });
  // 数据住在内存那一格：底色亮起并留着
  tl.fromTo(memBox, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.4, immediateRender: false }, tMemC + 0.3);
  const wArrow = P.line(ov, `M1160 ${lineY(3) + 20} C 1180 ${lineY(3) + 20}, 1180 ${STAGE_Y + 325}, 1196 ${STAGE_Y + 325}`, 'red', { w: 2.5, arrow: true });
  arrowIn(wArrow, tMemC + 0.4, 0.5);
  const tSave = T('r9b', '收到命令');
  to(hiMem, tSave, { top: inY(5), height: 42 * 3, duration: 0.45 });
  wipe(fileBox, tSave + 0.1, { dir: 'l', d: 0.5 }); show(fileIn, tSave + 0.35, { y: 8 });
  // 收到 save 命令时，文件那一格亮一下（写了一次文件）；平时的写入只落在内存那一格
  tl.fromTo(fileBox, { backgroundColor: 'rgba(45,71,84,0)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.3, immediateRender: false }, tSave + 0.5);
  tl.to(fileBox, { backgroundColor: 'rgba(45,71,84,0)', duration: 0.5 }, T('r9b', '平时的写入') - 0.1);
  tl.to(hiMem, { top: inY(3), height: 42 * 2, duration: 0.4 }, T('r9b', '平时的写入') - 0.1);   // 衬底回到 set、lpush 两行
  tl.fromTo(memBox, { backgroundColor: 'rgba(138,34,28,1)' }, { backgroundColor: 'rgba(45,71,84,1)', duration: 0.9, immediateRender: false }, T('r9b', '不碰磁盘') - 0.2);
  const sArrow = P.line(ov, `M1160 ${lineY(6) + 20} C 1180 ${lineY(6) + 20}, 1180 ${STAGE_Y + 495}, 1196 ${STAGE_Y + 495}`, 'mute', { w: 2.5, arrow: true });
  arrowIn(sArrow, tSave + 0.4, 0.5);
  for (let i = 0; i < 4; i++) { const w = P.box(world, 1100, lineY(3 + (i % 2)) - 8, 64, 40, `background:${C.yellow};border-radius:4px`); w.dataset.overlapOk = ''; const t = T('r9b', '平时的写入') + i * 0.35; fromTo(w, t, { autoAlpha: 0, x: 0, y: 0 }, { autoAlpha: 1, duration: 0.1 }); to(w, t + 0.1, { x: 220, y: STAGE_Y + 300 - lineY(3 + (i % 2)), duration: 0.5, ease: 'power2.in' }); to(w, t + 0.6, { autoAlpha: 0, duration: 0.15 }); }
  const quote = P.txt(world, 160, STAGE_Y + 480, '“in a 300 line so of code trow-away there was already most of Redis main ideas”', 'wrap', `width:1000px;font-size:30px;line-height:1.4;color:${C.dusk10};font-style:italic`);   // 折成两行：不压到右边「磁盘 / saved.lmdb」那一块
  const quoteBy = P.txt(world, 160, STAGE_Y + 572, '— antirez，2017', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(quote, T('r11', '主要想法') - 0.3, { y: 12 }); show(quoteBy, T('r11', '主要想法'), { y: 8 });

  /* ───── D. 用 C 重写：Redis 这个名字、一个键对应一个值（r12–r15c） ───── */
  const tD = Tend('r11') + 0.15;
  clear([code.el, lines, linesL, memBox, memIn, fileBox, fileIn, quote, quoteBy, hiMem], tD);
  [wArrow, sArrow].forEach((e) => hide(e, tD, { y: 0, d: 0.3 }));
  const cBlk = P.blk(world, 'dark', 160, STAGE_Y + 20, 200, 120, 'Tcl', 44);
  const cTo = P.blk(world, 'red', 460, STAGE_Y + 20, 200, 120, 'C', 52);
  const cArrow = P.line(ov, `M370 ${STAGE_Y + 80} L 450 ${STAGE_Y + 80}`, 'ink', { w: 3, arrow: true });
  const tCr = T('r12', '用 C');
  show(cBlk, Math.min(tCr - 0.3, tD + 0.45), { x: -20, y: 0 }); arrowIn(cArrow, tCr, 0.4); slam(cTo, tCr + 0.25, { from: 1.4 }); sfx('thud', tCr + 0.25, { g: 0.5 });
  const name = P.txt(world, 760, STAGE_Y + 34, '', 't-big nw');
  name.innerHTML = `<span style="color:${C.redSoft}">Re</span>mote <span style="color:${C.redSoft}">Di</span>ctionary <span style="color:${C.redSoft}">S</span>erver`;
  const tN = T('r13b', 'Remote');
  wipe(name, tN - 0.1, { dir: 'l', d: 0.7 });
  const red = P.txt(world, 760, STAGE_Y + 130, 'Redis', 'num', `font-size:110px;color:${C.redSoft}`);
  slide(red, T('r12', 'Redis'), { y: 20 });
  const redBg = P.box(world, 740, STAGE_Y + 124, 340, 140, `background:${C.redDeep};border-radius:10px`); redBg.dataset.overlapOk = '';
  world.insertBefore(redBg, world.firstChild);
  fromTo(redBg, T('r12', 'Redis') + 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
  tl.to(redBg, { backgroundColor: C.red, duration: 0.3 }, T('r13', '名字') - 0.2); tl.to(red, { color: C.midnight, duration: 0.3 }, T('r13', '名字') - 0.2);
  tl.to(red, { color: C.redSoft, duration: 0.4 }, T('r14', '意思是') + 0.2); to(redBg, T('r14', '意思是') + 0.2, { autoAlpha: 0, duration: 0.5 });
  const cn = P.txt(world, 1080, STAGE_Y + 178, '远程字典服务', 'nw', `font-size:44px;color:${C.dusk10}`);
  show(cn, T('r14', '远程字典服务'), { x: -16, y: 0 });
  const dictBg = P.box(world, 740, STAGE_Y + 22, 1120, 112, `background:${C.dusk90};border-radius:10px`); dictBg.dataset.overlapOk = '';
  world.insertBefore(dictBg, world.firstChild);
  fromTo(dictBg, T('r14', '远程字典服务') + 0.4, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }); to(dictBg, T('r15b', '对应'), { autoAlpha: 0, duration: 0.5 });
  // 字典：一个键 → 一个值
  const kB = P.blk(world, 'line', 160, STAGE_Y + 320, 420, 110, '<span class="mono" style="font-size:44px">user:2050</span>', 44);
  const vB = P.blk(world, 'dark', 720, STAGE_Y + 320, 560, 110, '<span class="mono" style="font-size:38px">name Alice · age 42</span>', 38);
  const kv = P.line(ov, `M590 ${STAGE_Y + 375} L 708 ${STAGE_Y + 375}`, 'ink', { w: 3, arrow: true });
  const kL = P.txt(world, 170, STAGE_Y + 440, '键', 'nw', `font-size:30px;color:${C.dusk30}`), vL = P.txt(world, 730, STAGE_Y + 440, '值', 'nw', `font-size:30px;color:${C.dusk30}`);
  const tK = T('r15b', '每个键');
  slide(kB, tK - 0.1, { x: -40 }); show(kL, tK + 0.1, { y: 8 }); arrowIn(kv, T('r15b', '对应'), 0.4); slide(vB, T('r15b', '一个值'), { x: 40 }); show(vL, T('r15b', '一个值') + 0.2, { y: 8 });
  const gl = P.gloss(world, 1330, STAGE_Y + 310, 480, '键值数据库', '给一个键，拿回对应的那个值；<br>不按表、行、列组织数据。');
  show(gl, T('r15b', '字典') + 0.4, { x: -16, y: 0 });   // 定义卡与键框一起出现（多停 1.6 秒），旁白说到「键值数据库」时它已在场多时

  /* ───── E. 2009-02-25 公开：写明的代价与回报（r16–r20c） ───── */
  const tE = L.cues.r16.start + 0.35;   // 定义卡留到下一句开头再收
  clear([cBlk, cTo, name, red, cn, kB, vB, kL, vL, gl], tE); [cArrow, kv].forEach((e) => hide(e, tE, { y: 0, d: 0.3 }));
  moveHead(tE + 0.1, ax(2009, 2.8));
  pin(T('r16', '2 月 25 日'), 2009, 2.8, '02-25 · 第一个测试版');
  const tRm = T('r15', '早期的说明文件');
  // r16 这一句画面上不只剩时间轴：公开那天的日期与项目页的第一句（H21）
  const betaD = P.txt(world, 160, STAGE_Y + 40, '2009-02-25', 'num', `font-size:120px;color:${C.white}`);
  const betaT = P.txt(world, 166, STAGE_Y + 190, '第一个测试版公开', 'nw', `font-size:40px;color:${C.dusk10}`);
  const betaP = P.panel(world, 880, STAGE_Y + 20, 880, 300, 'Google Code 项目页');
  const betaQ = P.txt(world, 912, STAGE_Y + 100, '“Redis is a key-value database. It is similar to memcached but the dataset is not volatile …”', 'wrap', `font-size:32px;color:${C.dusk10};font-style:italic;width:816px;line-height:1.5`);
  const tBeta = T('r16', '2 月 25 日');
  // 日期等上一段收掉再进（否则与还在淡出的 Tcl→C 叠在一起）
  slide(betaD, Math.max(tBeta - 0.2, tE + 0.3), { x: -30, y: 0 });
  show(betaT, tBeta + 0.1, { y: 10, d: 0.4 }); wipe(betaP, tBeta + 0.2, { dir: 'l', d: 0.5 }); show(betaQ, tBeta + 0.5, { y: 10, d: 0.4 });   // 引文跟着面板一起出现（面板不空着，英文也能多停一会儿）
  clear([betaD, betaT, betaP, betaQ], tRm - 0.3);
  pin(tRm, 2009, 3.7, '03-22 · 第一次提交', false);
  const rm = P.term(world, 160, STAGE_Y + 230, 1600, 150);   // 这一句只有它：先摆在舞台正中，讲到项目主页时再上移让位
  rm.el.style.whiteSpace = 'pre-wrap';
  rm.el.style.fontSize = '30px';
  rm.line('<span class="d">README</span>  redis is a <span class="v">very simple database</span> implementing a dictionary where keys are associated with values', tRm + 0.1);
  wipe(rm.el, tRm, { dir: 'l', d: 0.5 });
  const rmCur = h('div', 'mk', rm.el); rmCur.dataset.overlapOk = ''; rm.el.insertBefore(rmCur, rm.el.firstChild);
  css(rmCur, { background: '#24424f' }); px(rmCur, 20, 24 + 2, 1556, 88);
  wipe(rmCur, T('r15', '很简单') - 0.3, { dir: 'l', d: 0.5 }); hide(rmCur, T('r17', '项目主页'), { y: 0, d: 0.4 });
  const pg = P.term(world, 160, STAGE_Y + 180, 1600, 230);
  pg.el.style.fontSize = '30px'; pg.el.style.whiteSpace = 'pre-wrap';
  const tPg = T('r17', '项目主页');
  to(rm.el, tPg - 0.45, { top: STAGE_Y + 10, duration: 0.55, ease: 'power2.inOut' });
  pg.line('<span class="d">项目主页 · 2009-02</span>', tPg + 0.1);
  pg.line('…the whole dataset is taken in memory and from time to time and/or when a number of', tPg + 0.2);
  pg.line('changes to the dataset are performed it is written asynchronously on disk.', tPg + 0.25);
  pg.line('<span class="v">You may lost the last few queries that is acceptable in many applications</span>…', T('r20', '可能会丢') - 0.2);
  wipe(pg.el, tPg, { dir: 'l', d: 0.5 });
  // 原文按词衬底（等宽 30px，每字 18px；正文从 x=192 起）
  const mark = (term0, li, str, phrase, t) => { const col = str.indexOf(phrase); const e = h('div', 'mk', term0.el); e.dataset.overlapOk = ''; px(e, 32 + col * 18 - 2, 24 + li * 45 + 2, phrase.length * 18 + 4, 42); show(e, t, { y: 0, d: 0.3 }); return e; };
  // 当前讲到的那一行垫一条底（像编辑器里的当前行）：第一行 → 第二行 → 第三行
  const curLine = h('div', 'mk', pg.el); curLine.dataset.overlapOk = ''; pg.el.insertBefore(curLine, pg.el.firstChild);
  css(curLine, { background: C.dusk90 }); px(curLine, 20, 24 + 45 + 2, 1556, 42);
  wipe(curLine, T('r19', '数据') - 0.15, { dir: 'l', d: 0.4 });
  to(curLine, T('r19', '改动攒够了') - 0.1, { top: 24 + 90 + 2, duration: 0.3, ease: 'power2.inOut' });
  to(curLine, T('r20', '可能会丢') - 0.1, { top: 24 + 135 + 2, duration: 0.3, ease: 'power2.inOut' });
  hide(curLine, Tend('r20') + 0.2, { y: 0, d: 0.3 });
  // 原文说的那件事：写入一直落在内存，隔一段时间或改动攒够了，才整批写到磁盘
  const TLX = 360, TLW = 1100, TY = STAGE_Y + 440;   // 项目主页那段原文（到 y≈700）下面
  const tlM = P.txt(world, 160, TY, '内存', 'nw', `font-size:30px;font-weight:700;color:${C.dusk10}`), tlD = P.txt(world, 160, TY + 56, '磁盘', 'nw', `font-size:30px;font-weight:700;color:${C.dusk30}`);
  const rM = P.box(world, TLX, TY + 18, TLW, 3, `background:${C.dusk70}`), rD = P.box(world, TLX, TY + 74, TLW, 3, `background:${C.dusk70}`);
  const tW0 = T('r19', '数据') - 0.2, tW1 = T('r20', '最后几次') - 0.2;
  const tlEls = [tlM, tlD, rM, rD];
  [tlM, tlD].forEach((e, i) => show(e, tW0 + i * 0.1, { x: -12, y: 0 })); [rM, rD].forEach((e, i) => wipe(e, tW0 + i * 0.1, { dir: 'l', d: 0.5 }));
  for (let i = 0; i < 14; i++) { const w = P.box(world, TLX + 20 + i * 76, TY + 4, 44, 30, `background:${C.yellow};border-radius:3px`); show(w, tW0 + 0.3 + i * (tW1 - tW0 - 0.6) / 14, { y: -10, s: 1.3, d: 0.2 }); tlEls.push(w); }
  // 隔一段时间 / 改动攒够了：前面攒下的一整批写到磁盘
  [[T('r19', '隔一段时间'), 0, 6], [T('r19', '改动攒够了'), 6, 11]].forEach(([t, a0, a1]) => {
    const blk = P.box(world, TLX + 20 + a0 * 76 - 6, TY + 54, (a1 - a0) * 76 - 20, 44, `background:${C.dusk10};border-radius:4px`);
    show(blk, t + 0.2, { y: -40, d: 0.4 }); tlEls.push(blk);
  });
  // 最后几次可能会丢：还没写到磁盘的那几条变红
  const lostT = P.box(world, TLX + 20 + 11 * 76 - 6, TY + 52, 3 * 76 - 20, 46, `border:3px dashed ${C.red};border-radius:4px`); show(lostT, T('r20', '可能会丢'), { y: 0, s: 1.2, d: 0.3 }); tlEls.push(lostT);
  tlEls.forEach((e) => to(e, T('r20b', '他当时说') - 0.5, { autoAlpha: 0, duration: 0.35 }));
  const L1 = '…the whole dataset is taken in memory and from time to time and/or when a number of', L2 = 'changes to the dataset are performed it is written asynchronously on disk.', L3 = 'You may lost the last few queries that is acceptable in many applications…';
  const marks = [
    mark(pg, 1, L1, 'taken in memory', T('r19', '数据') - 0.1),
    mark(pg, 1, L1, 'from time to time', T('r19', '隔一段时间')),
    mark(pg, 2, L2, 'changes to the dataset are performed', T('r19', '改动攒够了')),
    mark(pg, 2, L2, 'written asynchronously on disk', T('r19', '写到磁盘上')),
    mark(pg, 3, L3, 'acceptable in many applications', T('r20', '可以接受')),
    mark(rm, 0, 'README  redis is a very simple database', 'very simple database', T('r15', '很简单')),
  ];
  // 回报：每秒一万次写入；MySQL 达不到
  const BX = 360, BW = 1100, BY = STAGE_Y + 450;
  const rL = P.txt(world, 160, BY + 6, 'Redis', 'nw', `font-size:34px;font-weight:700;color:${C.redSoft}`);
  const rBar = P.box(world, BX, BY, BW, 56, `background:${C.red};border-radius:6px`);
  const rV = P.txt(world, BX + BW + 20, BY + 6, '10,000 次写入 / 秒', 'nw', `font-size:32px;font-weight:700`);
  const mL = P.txt(world, 160, BY + 96, 'MySQL', 'nw', `font-size:34px;font-weight:700;color:${C.dusk30}`);
  const mBar = P.box(world, BX, BY + 90, BW * 0.62, 56, `background:${C.dusk70};border-radius:6px`);
  const mEnd = P.box(world, BX + BW * 0.62, BY + 90, BW * 0.38, 56, `border:2px dashed ${C.dusk70};border-left:none;border-radius:0 6px 6px 0`);
  const mV = P.txt(world, BX + BW + 20, BY + 96, '试过的配置都达不到', 'nw', `font-size:30px;color:${C.dusk30}`);
  const by2 = P.txt(world, 160, BY + 170, 'antirez 在 Hacker News 上的回复，2009-02-27', 'nw', `font-size:28px;color:${C.dusk30}`);
  const tR1 = T('r20b', '一万次');
  show(rL, T('r20b', '他当时说'), { x: -12, y: 0 }); wipe(rBar, T('r20b', 'Redis'), { dir: 'l', d: Math.max(0.7, tR1 - T('r20b', 'Redis')) }); show(rV, tR1 + 0.3, { x: -12, y: 0 });
  const tM1 = T('r20c', 'MySQL');
  show(mL, tM1 - 0.2, { x: -12, y: 0 }); wipe(mBar, tM1, { dir: 'l', d: 0.6 }); show(mEnd, T('r20c', '达不到'), { y: 0, d: 0.4 }); show(mV, tM1 + 0.5, { x: -12, y: 0 }); show(by2, tM1 + 0.6, { y: 8 });

  /* ───── F. 同年 6 月，自己换上：八天约五千万条命令，CPU 35 分钟（r21–r23） ───── */
  const tF = L.cues.r21.start + 0.65;
  clear([rm.el, pg.el, rL, rBar, rV, mL, mBar, mEnd, mV, by2, ...marks], tF);
  moveHead(tF + 0.1, ax(2009, 6.6));
  pin(T('r21', '6 月'), 2009, 6.6, '06-19 · 换用 Redis');
  const info = P.term(world, 160, STAGE_Y + 20, 900, 380);
  info.el.style.fontSize = '30px';
  const tI = T('r21', 'Redis') - 0.2;
  wipe(info.el, tI, { dir: 'l', d: 0.5 });
  info.line('<span class="d">数据库服务器上的 Redis 主库 · INFO</span>', tI + 0.1);
  info.line('redis_version:0.900', tI + 0.2);
  const lUp = info.line('uptime_in_days:<span class="v">8</span>', tI + 0.3);
  const lCmd = info.line('total_commands_processed:<span class="v">49106754</span>', tI + 0.4);
  info.line('<span class="d">ps：CPU 时间</span>', tI + 0.5);
  const lCpu = info.line('<span class="v">34:23</span>  ./redis-server redis.conf', tI + 0.6);
  const swapM = P.blk(world, 'dark', 1140, STAGE_Y + 40, 420, 130, 'MySQL', 48);
  const swapR = P.blk(world, 'red', 1140, STAGE_Y + 40, 420, 130, 'Redis', 48);
  slide(swapM, Math.min(T('r21', 'MySQL') - 0.2, tF + 0.4), { x: 30 });
  const tSw = T('r21', '换成了');
  to(swapM, tSw, { y: 150, opacity: 0, duration: 0.5, ease: 'power2.in' }); slide(swapR, tSw + 0.15, { y: -60, d: 0.5 }); sfx('pop', tSw + 0.3, { g: 0.4 });
  exit(swapR, T('r22', '五千万') - 0.5, { y: -30, d: 0.35 });
  const big1 = P.txt(world, 1140, STAGE_Y + 40, '约 5,000 万', 'num', `font-size:92px;color:${C.white}`);
  const big1L = P.txt(world, 1146, STAGE_Y + 168, '条命令 · 8 天', 'nw', `font-size:32px;color:${C.dusk30}`);
  const big2 = P.txt(world, 1140, STAGE_Y + 250, '35 分钟', 'num', `font-size:92px;color:${C.redSoft}`);
  const big2L = P.txt(world, 1146, STAGE_Y + 378, 'CPU 时间', 'nw', `font-size:32px;color:${C.dusk30}`);
  slam(big1, T('r22', '五千万'), { from: 1.3 }); show(big1L, T('r22', '五千万') + 0.25, { y: 8 }); sfx('thud', T('r22', '五千万'), { g: 0.45 });
  slam(big2, T('r23', '35'), { from: 1.3 }); show(big2L, T('r23', 'CPU') + 0.1, { y: 8 }); sfx('thud', T('r23', '35'), { g: 0.45 });   // 先出「CPU 时间」，数字随「35」砸下
  const srcF = P.txt(world, 160, STAGE_Y + 430, 'antirez 在 redis-db 邮件列表的帖子，2009-06-27', 'nw', `font-size:28px;color:${C.dusk30}`);
  show(srcF, tI + 0.8, { y: 8 });

  /* ───── G. 2010 年前后（r26、r25） ───── */
  const tG = L.cues.r26.start + 0.4;   // 「35 分钟」留到下一句开头
  clear([info.el, big1, big1L, big2, big2L, srcF], tG);
  moveHead(tG + 0.1, ax(2010, 3));
  const tV = L.cues.r26.start + 0.75;   // 上一段退场后出卡（这一句前半段在说 2010 年，VMware 三个字在后面）
  pin(tV, 2010, 3, '2010-03 · VMware', true, true, false, 0.3);   // 与「06-19 · 换用 Redis」同在轴上方且首尾相接：上一条先收
  const tGh = T('r25', 'GitHub');
  pin(tGh, 2009, 11, '2009-11 · GitHub', false, true);
  pin(T('r25', 'Instagram'), 2011, 11, '约 2011<br>Instagram', false, true, true);
  moveHead(T('r25', 'Instagram'), ax(2011, 11));
  // 轴下方：用到的人越来越多（GitHub、Instagram 的两张卡）
  const g1 = P.blk(world, 'dark', 160, STAGE_Y + 160, 520, 150, '', 30);
  g1.innerHTML = `<div><div style="font-size:36px;font-weight:800">GitHub</div><div style="font-size:28px;color:${C.dusk30};font-weight:500;margin-top:6px">Resque：基于 Redis 的后台任务库</div></div>`;
  const g2 = P.blk(world, 'dark', 1220, STAGE_Y + 160, 520, 150, '', 30);
  g2.innerHTML = `<div><div style="font-size:36px;font-weight:800">Instagram</div><div style="font-size:28px;color:${C.dusk30};font-weight:500;margin-top:6px">主信息流建在 Redis 上</div></div>`;
  const vm = P.blk(world, 'line', 720, STAGE_Y + 160, 460, 150, '', 30);   // 这一句只有它：先居中、放大；GitHub 与 Instagram 进场时缩回原大小，三张卡按时间顺序排（连线不交叉）
  vm.innerHTML = `<div><div style="font-size:36px;font-weight:800">VMware</div><div style="font-size:28px;color:${C.dusk30};font-weight:500;margin-top:6px">2010 · 全职开发</div></div>`;
  vm.style.background = C.redDeep; vm.querySelectorAll('div')[2].style.cssText += ';color:#ffffff;font-weight:700';
  gsap.set(vm, { scale: 1.25 });
  // 「全职」：卡片轻轻一跳（不换底色：亮红底上的字对比度不够）
  tl.to(vm, { scale: 1.36, duration: 0.16, ease: 'power2.out' }, T('r26', '全职')); tl.to(vm, { scale: 1.25, duration: 0.4, ease: 'power2.inOut' }, T('r26', '全职') + 0.16); sfx('pop', T('r26', '全职'), { g: 0.4 });
  slide(vm, tV, { y: 40 }); slide(g1, tGh, { y: 40 }); slide(g2, T('r25', 'Instagram'), { y: 40 });
  to(vm, tGh - 0.5, { scale: 1, duration: 0.6, ease: 'power2.inOut' });
  const home = P.txt(world, 720, STAGE_Y + 350, '照旧在西西里的家里写代码', 'nw', `font-size:28px;color:${C.dusk30}`); show(home, T('r26', '全职') + 0.8, { y: 8 });
  // 轴上的三个点到三张卡：同族弧线，各自绕开轴下的年份与事件名；卡片落位后依次画出（GitHub → VMware → Instagram）
  [[ax(2009, 11), `M${ax(2009, 11)} ${AY + 12} C 980 186, 820 270, 390 ${STAGE_Y + 156}`, tGh + 0.4], [ax(2010, 3), `M${ax(2010, 3)} ${AY + 12} C 1010 ${AY + 12}, 970 270, 950 ${STAGE_Y + 156}`, tGh + 0.7], [ax(2011, 11), `M${ax(2011, 11)} ${AY + 12} C 1600 190, 1530 280, 1480 ${STAGE_Y + 156}`, T('r25', 'Instagram') + 0.45]].forEach(([, d, t]) => { const ln = P.line(ov, d, 'mute', { w: 2 }); draw(ln, t, 0.5); });
  const now = P.txt(world, 160, STAGE_Y + 420, '用的人越来越多', 'nw', `font-size:30px;color:${C.dusk10};font-weight:600`);
  show(now, T('r25', 'Instagram') + 1.7, { y: 10 });

  P.frame(cam, world, s, { top: 286, move: 2.5, plain: [[L.cues.r26.start, s.end]] });   // 镜头：按每段在场的内容取景；最后两段回原位（卡片与从轴上连下来的线对齐）

  // 播放头：按登记的时刻依次移动（每段显式给出起止）
  headAt.sort((a, b) => a[0] - b[0]);
  F((t) => {
    let x = headAt[0][1];
    for (let i = 0; i < headAt.length; i++) {
      const [ti, xi] = headAt[i];
      if (t < ti) break;
      const prev = i ? headAt[i - 1][1] : xi;
      x = lerp(prev, xi, ease.io3(clamp((t - ti) / 0.9)));
    }
    head.style.left = (x - 2) + 'px'; dot.style.left = (x - 13) + 'px';
    const a = clamp((t - c0 - 0.5) / 0.4);
    head.style.opacity = a; dot.style.opacity = a;
    past.style.width = Math.max(0, x - AX0) + 'px'; past.style.opacity = a;
  });

  /* 聚光：讲到哪一块，哪一块的底板亮起（P.spot） */
  const S = (id, w, r) => [w ? T(id, w) : T(id), r];
  P.spot(world, [
    S('r21', '网站', [100, 260, 1040, 500]),
    S('r3', '实时看到', [660, 340, 860, 420]),
    S('r3c', '哪一页', [840, 370, 340, 360]),
    S('r3c', '从哪里来', [1150, 370, 380, 360]),
    S('r7', '后来的说法', [600, 300, 960, 500]),
    S('r7', '撑了一阵', [140, 370, 440, 250]),
    S('r11', '他后来说', [140, 280, 1040, 480]),
    S('r11', '三百行', [1160, 280, 640, 220]),
    S('r15', '很简单', [140, 500, 1640, 190]),
    S('r20', '可以接受', [100, 720, 1720, 230]),
    S('r1', '运营', [620, 270, 900, 500]),
    S('r5', '站长', [140, 380, 420, 360]),
    S('r9b', '不碰磁盘', [1180, 540, 560, 150]),   // 内存那一格（写入只落在这一格）
    S('r12', '这就是', [740, 420, 820, 120]),
    S('r15b', '一个值', [700, 590, 640, 200]),
    S('r16', '公开', [860, 280, 920, 340]),
    S('r19', '数据', [140, 535, 1640, 40]),   // 第一行（不含整块终端的中心）
    S('r19', '写到磁盘上', [140, 470, 1640, 380]),
    [L.cues.r26.start, null],   // 2010 年这一句只有一张卡：不做退淡（上一句的退淡层在句首收掉）
    S('r0', '网站', [620, 270, 900, 500]),
    S('r1', '2007', [180, 100, 1560, 130]),
    S('r1', '西西里', [160, 300, 440, 320]),
    S('r3', '接入', [140, 340, 520, 440]),
    S('r3c', '谁在访问', [640, 370, 240, 380]),
    S('r3b', 'Salvatore', [140, 780, 920, 130]),
    S('r6', 'MySQL', [140, 380, 420, 360]),
    S('r4', '追加', [140, 330, 1400, 220]),
    S('r5', '最近', [660, 550, 840, 180]),   // 末尾那三行（被括起来、读出的那一批）
    S('r7', '撑了一阵', [140, 620, 440, 160]),
    S('r7', '扩展不下去', [140, 380, 1400, 420]),
    S('r8', 'Tcl', [440, 280, 1040, 480]),
    S('r8b', '三百行', [1160, 280, 640, 220]),
    S('r9', '内存', [1170, 530, 600, 180]),
    S('r9b', '收到命令', [1170, 700, 600, 200]),
    S('r11', '主要想法', [140, 740, 1320, 180]),
    S('r12', '用 C', [140, 290, 580, 180]),
    S('r13', '名字', [740, 290, 1080, 140]),
    S('r14', '远程', [740, 420, 820, 120]),
    S('r15b', '每个键', [140, 590, 1180, 200]),
    S('r15c', '键值数据库', [1300, 580, 480, 230]),
    S('r16', '2 月', [140, 280, 1720, 340]),
    S('r15', '说明文件', [100, 480, 1720, 240]),
    S('r17', '项目主页', [140, 450, 1640, 290]),
    S('r19', '改动攒够了', [140, 595, 1640, 250]),
    S('r20', '可能会丢', [100, 440, 1720, 310]),
    S('r20b', '一万次', [140, 720, 1640, 120]),
    S('r20c', 'MySQL', [140, 810, 1640, 120]),
    S('r21', '6 月', [180, 100, 1560, 160]),
    S('r21', 'Redis', [1100, 280, 740, 460]),
    S('r22', '五千万', [1110, 290, 720, 220]),
    S('r23', '35', [1110, 520, 720, 220]),
    // r26 这一句只有一张卡，不做退淡
    S('r25', 'GitHub', [140, 430, 500, 220]),
    S('r25', 'Instagram', [1120, 430, 620, 220]),
    [T('r25', 'Instagram') + 2.4, [140, 100, 1640, 760]],
  ]);
});
