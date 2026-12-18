// 它怎么工作：跟着一次请求走三站——浏览器、Web 服务器、解释器与输出——再回到浏览器。
scene('how', ({ root, s, c0 }) => {
  const world = h('div', 'world', root); world.style.width = '5760px';
  const cam = makeCamera(world, 1920, VH);
  const SX = 1920, IX = 3840;
  const PAN = 1.4;                                                        // 镜头三段平移的时长；缓动用 soft（梯形速度），见 parts.js

  // 轨道：请求走的线。ov 是浏览器到 Web 服务器这一条（回程时镜头还会经过）；ovS 是 Web 服务器这一站上的线，回程前收掉
  const mkOv = () => svg('svg', { class: 'abs', width: 5760, height: 968, viewBox: '0 0 5760 968' }, world);
  const ov = mkOv(), ovS = mkOv();
  const ln = (o, d, c = C.mist, w = 4) => svg('path', { d, fill: 'none', stroke: c, 'stroke-width': w }, o);
  const headR = (o, x, y, c = C.mist) => svg('path', { d: `M${x - 16},${y - 10} L${x},${y} L${x - 16},${y + 10} Z`, fill: c }, o);
  const headL = (o, x, y, c = C.mist) => svg('path', { d: `M${x + 16},${y - 10} L${x},${y} L${x + 16},${y + 10} Z`, fill: c }, o);
  ln(ov, `M1160 472 H${SX + 624}`); headR(ov, SX + 632, 472);                // 浏览器 → Web 服务器（第 1 行）
  ln(ovS, `M${SX + 1188} 472 H${SX + 1324}`); headR(ovS, SX + 1332, 472);    // Web 服务器 → PHP 解释器
  ln(ovS, `M${SX + 120} 592 H${SX + 624}`); headR(ovS, SX + 632, 592);      // 第 2 行进来
  ln(ovS, `M${SX + 1188} 592 H${SX + 1340} Q${SX + 1380} 592 ${SX + 1380} 632 V692 Q${SX + 1380} 732 ${SX + 1340} 732 H${SX + 140}`); headL(ovS, SX + 132, 732);   // 第 2 行原样折回

  // ── 站 B：浏览器。重放这次请求：页面先清空 ──
  const c1 = chip(world, 'GET /index', '.php', 830, 440);                     // 先建，藏在浏览器后面
  const B = browser(world, 120, 150, 1040, 700);
  B.url.textContent = 'example.com/index'; classAt(B.ext, 'on', 0);      // 与开场同一个网址
  const page = shopPage(B.page, 70, 46, DATA.requests[0]);
  const tReq = Q(T('h1', '浏览器'));                                         // 问句之后：「浏览器向服务器要这个文件」
  // 重放这次请求：页面先在（问「那它拿到的是什么？」时看到的就是它），发出请求前清空。
  // 后面的 wipe() 在构建时会把元素设成隐藏，所以这里要在本场开始时显式设成可见。
  set(page, s.start, { autoAlpha: 1, clipPath: 'inset(-30% -2% -30% -2%)' });
  vanish(c1.el, 0); appear(c1.el, tReq);
  to(c1.el, tReq, { x: 370, duration: 0.5, ease: soft }); sfx('pop', tReq, { g: 0.6 });   // 从浏览器背后滑到右缘外

  // ── 站 S：Web 服务器按后缀分拣 ──
  const srv = blk(world, 'bg-deep', SX + 640, 220, 540, 440); srv.dataset.name = 'Web 服务器';
  const srvL = txt(world, 'lab c-paper', 'Web 服务器', SX + 676, 244);
  const readPhp = txt(world, 'c-paper', '.php', SX + 795, 308); readPhp.style.font = '800 96px/1 "Mono"';
  const readHtml = txt(world, 'c-paper', '.html', SX + 766, 308); readHtml.style.font = '800 96px/1 "Mono"';
  const ip = h('div', 'abs', world); px(ip, SX + 1340, 315, 336, 200); ip.dataset.name = 'PHP 解释器'; ip.dataset.gloss = '解释器';
  blk(ip, 'bg-php', 0, 0, 336, 200);                                     // 注解是这块底板，文字放在它里面；宽度按最宽的一行（定义）定，左右各留 34px
  const ipT = txt(ip, 'c-ink', 'PHP 解释器', 34, 24); ipT.style.font = '900 44px/1.2 "Inter", "Sans SC"';
  const ipD = txt(ip, 'c-ink', '执行 PHP 代码的程序', 34, 90); ipD.style.font = '500 28px/1.3 "Inter", "Sans SC"';   // 注解的第一句是定义
  const ipV = txt(ip, 'c-ink', DATA.php, 34, 140); ipV.style.font = '500 28px/1.2 "Mono"';

  const tS = Q(T('h1', '要这个文件'));                                      // 请求在「要这个文件」时出发
  wipeOut(page, tS - 0.3, { dir: 't', d: 0.3 });                                // 问句说完后页面再留一会儿：请求出发前才清空
  const tSuf = Q(T('h2', '.php')), tHand = Q(T('h2', '把它交给'));
  const t2in = Q(T('h3')) - 0.1, tSuf2 = Q(T('h3', '.html')), tBack = Q(T('h3', '就原样'));
  to(c1.el, tS, { x: 2264 - 830, duration: PAN, ease: soft });                     // 与镜头同速同缓动：屏幕上只慢移 400px，标签不叠影。x 是绝对位移，基准位 830：1200 → 2264（服务器左缘）
  to(c1.ext, tSuf, { backgroundColor: C.php, duration: 0.12, ease: 'power1.out' }); set(c1.ext, tSuf + 0.12, { color: C.ink });
  wipe(readPhp, tSuf, { dir: 'l', d: 0.3 }); wipeOut(readPhp, tSuf2 - 0.25, { dir: 'l', d: 0.25 }); sfx('pop', tSuf, { g: 0.6 });   // 读到的后缀擦除退场，不在一帧里消失
  to(c1.el, tHand, { x: 2804 - 830, duration: 0.55, ease: soft }); sfx('whoosh', tHand, { g: 0.4, p: 0.2 });   // 滑进服务器：整块被服务器色块盖住，交给解释器
  vanish(c1.el, tHand + 0.6);
  fromTo(ip, tHand + 0.8, { scale: 1 }, { keyframes: [{ scale: 1.06, duration: 0.15, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '50% 50%', immediateRender: false });
  sfx('blip', tHand + 0.8, { g: 0.7, p: 0.5 });

  const c2 = chip(world, `GET /${DATA.static.name.replace(/\.html$/, '')}`, '.html', 2246, 560);
  slide(c2.el, t2in, { x: -760, d: 0.75, ease: soft }); sfx('pop', t2in, { g: 0.5, p: -0.4 });   // 760px 用 0.75 秒，峰值 1270px/s（back.out 起手 5600px/s）
  set(c2.ext, tSuf2, { color: C.paper }); to(c2.ext, tSuf2, { backgroundColor: C.ink, duration: 0.12, ease: 'power1.out' });
  wipe(readHtml, tSuf2, { dir: 'l', d: 0.3 }); sfx('pop', tSuf2, { g: 0.6 });
  to(c2.el, tBack, { x: 2956 - 2246, duration: 0.65, ease: soft }); sfx('whoosh', tBack, { g: 0.4, p: 0.2 });
  to(c2.el, tBack + 0.7, { y: 140, duration: 0.25, ease: soft });
  to(c2.el, tBack + 1.0, { x: 884 - 2246, duration: 1.9, ease: soft });             // 回到浏览器右缘：2072px 用 1.9 秒，峰值 1360px/s（1.0 秒 power2.in 时末段 6200px/s，标签会叠影）
  to(c2.el, tBack + 2.9, { autoAlpha: 0, duration: 0.25, ease: 'power1.in' });       // 回到浏览器后淡出，不在一帧里消失
  const backL = txt(world, 't-4 c-paper', '原样发回', SX + 1420, 690);
  const backN = txt(world, 't-g c-mist', `${DATA.static.file} 字节进，${DATA.static.body} 字节出`, SX + 1420, 748);
  wipe(backL, tSuf2 + 0.1, { dir: 'l', d: 0.3 }); wipe(backN, tSuf2 + 0.3, { dir: 'l', d: 0.3 }); sfx('tick', tSuf2 + 0.1, { g: 0.6, p: 0.4 });   // 服务器读到后缀就给出结论；两条要留够 3.1 秒

  // ── 站 I：服务器里。解释器逐行读 index.php，写出输出 ──
  blk(world, 'bg-deep', IX + SRV.x, SRV.y, SRV.w, SRV.h);
  const srvT = txt(world, 'lab c-paper', '服务器', IX + 100, 140);
  const fn = txt(world, 'c-paper', 'index.php', IX + 300, 142); fn.style.font = '500 30px/1.2 "Mono"';
  blk(world, 'bg-php', IX + 843, 142, 257, 44);                         // 标签条按文字定宽（左右各 16px），右缘与文件条对齐
  const itab = txt(world, 'c-ink', `PHP 解释器 ${DATA.php}`, IX + 859, 147); itab.style.font = '700 28px/1.2 "Inter", "Sans SC"';
  const F0 = fileStrip(world, IX + FILE.x, FILE.y);
  const O0 = outStrip(world, IX + OUT.x, OUT.y);
  const outL = txt(world, 't-g c-paper', '输出', IX + OUT.x, 150);
  const ov2 = svg('svg', { class: 'abs', width: 5760, height: 968, viewBox: '0 0 5760 968' }, world);

  // 读头：左侧一根纸白竖条 + 当前行下面一道细线；读头与输出之间的标签写「抄写 / 执行」
  const fx = IX + FILE.x, fy = FILE.y;
  const cur = blk(world, 'bg-paper', fx - 18, fy + lineY(0) + 4, 10, 40);
  const und = blk(world, 'bg-paper', fx, fy + lineY(0) + 45, FILE.w, 3);
  const mode = h('div', 'abs mode copy', world, '抄写'); px(mode, fx + FILE.w + 8, fy + lineY(0) + 4, 84, 40);
  // 读头走一步 0.2 秒。同一个元素上的两步不能重叠：重叠时后一步的起点取自「它第一次被渲染时」的位置，画面就取决于 seek 的历史，不再是 t 的纯函数。
  let stepEnd = 0;
  const step = (i, t) => { const t0 = Math.max(t - 0.12, stepEnd); stepEnd = t0 + 0.2; for (const e of [cur, und, mode]) to(e, t0, { y: i * LH, duration: 0.2, ease: 'power2.inOut' }); };
  const t4 = Q(T('h4')), tPeek = Q(T('h4', '从上往下')), t5 = Q(T('h5'));
  [cur, und].forEach((e) => { vanish(e, 0); to(e, t4, { autoAlpha: 1, duration: 0.25, ease: 'power1.out' }); });   // 读头淡入，不在一帧里蹦出
  vanish(mode, 0); to(mode, t5 - 0.1, { autoAlpha: 1, duration: 0.25, ease: 'power1.out' });
  for (const e of [cur, und]) {                                               // h4：先从上到下扫一遍
    to(e, tPeek, { y: 13 * LH, duration: 0.9, ease: 'power1.inOut' });
    to(e, t5 - 0.4, { y: 0, duration: 0.3, ease: 'power2.inOut' });
  }
  sfx('tick', t4, { g: 0.6 }); sfx('riser', tPeek, { g: 0.35 });

  // h5：前六行是 HTML，原样抄进输出
  const copyT = [0, 1, 2, 3, 4, 5].map((i) => t5 + i * 0.375);
  for (let i = 1; i < 6; i++) step(i, copyT[i]);
  copyT.forEach((t) => sfx('tick', t, { g: 0.55, p: 0.3 }));

  // h6：读到 <?php，改成执行
  const t6 = Q(T('h6')), tExec = Q(T('h6', '执行'));
  step(6, t6);
  keyed(mode).at(tExec, { html: '执行', cls: 'abs mode exec' }); sfx('blip', tExec, { g: 0.7 });
  to(mode, tExec - 0.1, { autoAlpha: 0, duration: 0.1, ease: 'power1.in' });         // 「抄写」先收掉，再亮起「执行」：换字换色不在一帧里完成
  to(mode, tExec, { autoAlpha: 1, duration: 0.2, ease: 'power1.out' });
  const py = fy + lineY(6), ph = 7 * LH, frame = [
    blk(world, 'bg-paper', fx - 4, py - 4, FILE.w + 8, 4), blk(world, 'bg-paper', fx - 4, py + ph, FILE.w + 8, 4),
    blk(world, 'bg-paper', fx - 4, py, 4, ph), blk(world, 'bg-paper', fx + FILE.w, py, 4, ph),
  ];
  frame.forEach((e) => wipe(e, tExec + 0.1, { dir: 'l', d: 0.4 }));

  // h7：第一句连上数据库，取出三件商品
  const t7 = Q(T('h7')), tDB = Q(T('h7', '连上')), tFetch = Q(T('h7', '取出'));
  step(7, t7);
  const dbL = txt(world, 't-g c-paper', `<span class="c-mist">数据库</span>：存放数据的文件 <span class="mono">${DATA.db}</span>`, IX + OUT.x, 714); dbL.dataset.gloss = '数据库';   // 注解的第一句是定义；不引入 SQLite 这个名词
  const off = [0, 166, 360];
  const dbC = DATA.requests[0].items.map(([n, p], k) => { const e = h('div', 'abs dbchip', world); h('span', '', e, `${n} ${p}`); px(e, IX + OUT.x + off[k], 780); e.dataset.overlapOk = '1'; if (e.offsetWidth > 0) e.style.width = e.offsetWidth + 'px'; return e; });   // 文字放在子元素里：飞行途中换字只隐去文字、不动底色；起飞后压在输出条上是有意的
  wipe(dbL, t7 - 0.1, { dir: 'l', d: 0.3 }); sfx('tick', t7, { g: 0.5, p: 0.3 });   // 读头落到「连上数据库」那一行时，注解先出现
  // 上面把标签的宽度取整写死：GSAP 初始化宽度补间（飞到输出那一步）时会把起点宽度取整后写进行内样式，之后倒着 seek 过的页面上标签宽度是整数、没倒过的页面是按文字量出来的小数（152.203px），DOM 就不再只由 t 决定。
  dbC.forEach((e, k) => slide(e, tDB + k * 0.1, { x: 260, d: 0.4, ease: soft }));   // 梯形速度：back.out 起手 2900px/s，入场头几帧标签叠影
  sfx('pop', tDB, { g: 0.6, p: 0.4 });
  const t8 = Q(T('h8'));
  to(dbL, t8 + 0.1, { autoAlpha: 0, duration: 0.2 });                   // 商品卡起飞前收掉标签，免得从它身上穿过去；多留 0.3 秒给注解读完
  step(8, tFetch);
  // 连线从「执行」标签的下缘（第 9 行：查询）接到数据库那一行；取完就收，不挡后面飞向输出的商品
  const wire = svg('path', { d: `M${fx + FILE.w + 50} ${fy + lineY(8) + 44} V802 H${IX + OUT.x - 8}`, fill: 'none', stroke: C.paper, 'stroke-width': 4 }, ov2);
  draw(wire, tFetch + 0.1, 0.4); sfx('drive', tFetch + 0.1, { g: 0.3, p: 0.3 });
  to(wire, t8 - 0.1, { autoAlpha: 0, duration: 0.25 });
  dbC.forEach((e, k) => {                                                           // 取出时亮一下，再慢慢退回：底色渐变，文字在底色到位的那一刻换色，不在一帧里弹回
    const t = tFetch + 0.5 + k * 0.12;
    to(e, t, { backgroundColor: C.php, duration: 0.12, ease: 'power1.out' });
    set(e, t + 0.12, { color: C.ink });
    set(e, t + 0.4, { color: C.paper });
    to(e, t + 0.4, { backgroundColor: C.night, duration: 0.3, ease: 'power1.inOut' });
    sfx('tick', t, { g: 0.6, p: 0.4 });
  });

  // h8：每件商品写成一个列表项——数据库里的那一条飞到输出里，变成 <li>
  const liT = [0, 1, 2].map((k) => Q(t8 + 0.3 + k * 0.9, 0.125));
  step(9, liT[0]); step(10, liT[1]); step(11, liT[2]);
  dbC.forEach((e, k) => {
    const t = liT[k], [n, p] = DATA.requests[0].items[k];
    to(e, t, { x: 78 - off[k], y: fy + lineY(6 + k) - 780, width: 430, fontSize: 34, duration: 0.55, ease: soft });
    // 飞行途中变成列表项：底色由夜转纸白，文字先隐去、换成 <li> 再显出来（深浅两色文字直接叠化会灰成一片）
    to(e, t + 0.2, { backgroundColor: C.paper, duration: 0.16, ease: 'power1.inOut' });
    const s = e.firstElementChild;
    to(s, t + 0.2, { autoAlpha: 0, duration: 0.08, ease: 'power1.in' });
    classAt(e, 'land', t + 0.28); keyed(s).at(t + 0.28, { html: `&lt;li&gt;${n} ${p} 元&lt;/li&gt;` });     // 转义：卡上要显示的是字面的 <li>…
    set(e, t + 0.28, { color: C.ink });                                              // 换字的那一刻把卡的字色换成墨色。子元素只做显隐、不补颜色：倒着 seek 时补间会回到起点值，颜色补在子元素上会盖掉卡的高亮字色
    to(s, t + 0.28, { autoAlpha: 1, duration: 0.08, ease: 'power1.out' });
    vanish(e, t + 0.85); sfx('pop', t + 0.55, { g: 0.6, p: 0.3 });                 // 落位后与输出里的那一行逐字相同：等那一行刷满再撤，交接处看不出变化
  });

  // h9：PHP 部分读完，输出十行 HTML
  const t9 = Q(T('h9')), tCount = Q(T('h9', '得到')), tEnd = tCount - 0.25;      // 「读完」在句首：读头先走到最后一行，再说「得到」
  step(12, t9); step(13, tEnd);
  [cur, und, mode, ...frame].forEach((e) => to(e, tEnd + 0.6, { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }));   // 读完：读头、标签与 PHP 块外框一起淡出，不在一帧里消失
  keyed(outL).at(tCount, { html: `输出 · ${DATA.output.length} 行 · ${DATA.bytes.body} 字节` }); sfx('pop', tCount, { g: 0.6, p: 0.3 });
  revealLines(O0.txt, O0.n, [...copyT.map((t) => t + 0.1), ...liT.map((t) => t + 0.6), tEnd + 0.1]);

  // h9b：输出里没有一行 PHP
  const t9b = Q(T('h9b')), tZero = Q(T('h9b', '没有'));
  const scan = blk(world, 'bg-php', IX + OUT.x + 16, fy + lineY(0) + 45, OUT.w - 32, 6);
  F((t) => {
    const k = (t - t9b) / 0.9, on = k >= 0 && k <= 1;
    scan.style.opacity = on ? Math.min(1, k / 0.25, (1 - k) / 0.25).toFixed(3) : '0';   // 扫描条两头渐亮渐灭，不在一帧里开关
    scan.style.transform = `translateY(${(Math.floor(clamp(k) * 10) * LH).toFixed(0)}px)`;
  });
  sfx('tick', t9b, { g: 0.6, p: 0.3 });
  const vT = txt(world, 'c-paper', '&lt;?php', IX + OUT.x, 836); vT.style.font = '800 52px/1 "Mono"';
  const v0 = txt(world, 'num c-paper', '0', IX + OUT.x + 196, 832); v0.style.fontSize = '92px';
  const vC = txt(world, 't-3 c-paper', '处', IX + OUT.x + 262, 862);
  wipe(vT, tZero, { dir: 'l', d: 0.3 }); slam(v0, tZero + 0.25, { from: 1.4, d: 0.4 }); wipe(vC, tZero + 0.4, { dir: 'l', d: 0.25 });
  sfx('thud', tZero + 0.25, { g: 0.7, p: 0.4 });

  // h10：输出的一份副本离开文件条，随镜头回到浏览器；浏览器把它画成页面
  const tB = T('h10') + 0.15;
  // 包的起点与输出条等宽、整条盖住第 4–6 行，像从文档里抽出一片；它是有意压在输出文字上的
  const P0 = { x: IX + OUT.x, y: fy + 144 };
  const pack = (x, y) => {
    const e = h('div', 'abs', world); px(e, x, y, OUT.w, 150); e.dataset.name = 'HTML'; e.dataset.overlapOk = '1';
    blk(e, 'bg-ink', -4, -4, OUT.w + 8, 158);                              // 墨色描边：纸白的包压在纸白的输出条上时，要看得出是一张卡
    blk(e, 'bg-paper', 0, 0, OUT.w, 150);
    const t = txt(e, 'c-ink', 'HTML', 24, 20); t.style.font = '800 56px/1 "Mono"';
    [OUT.w - 52, OUT.w - 167, OUT.w - 107].forEach((w, i) => blk(e, 'bg-deep', 26, 96 + i * 16, w, 6));   // 最长的一条到右缘也是 26px
    return e;
  };
  const p1 = pack(P0.x, P0.y);
  wipe(p1, tB - 0.15, { dir: 'l', d: 0.25 }); sfx('whoosh', tB, { g: 0.5 });
  to(p1, tB, { x: 1180 - P0.x, y: 420 - P0.y, duration: PAN, ease: soft });        // 与镜头同速同缓动：一路回到浏览器右边，屏幕上只慢移 57px
  to(p1, tB + PAN, { x: 480 - P0.x, duration: 0.7, ease: soft });                  // x 是绝对位移：1180 → 480，再进到浏览器页面里；700px 用 0.7 秒，峰值 1250px/s（每子帧 5.2px）；0.4 秒 power2.in 时末段 5300px/s，「HTML」会叠影
  to(p1, tB + PAN + 0.7, { autoAlpha: 0, duration: 0.25, ease: 'power1.in' });    // 落位的那一刻页面正好刷满（擦除从 tB + PAN + 0.2 起 0.5 秒），随后淡出
  wipe(page, tB + PAN + 0.2, { dir: 't', d: 0.5 }); sfx('chime', tB + 1.6, { g: 0.6 });   // 页面从提示音那一拍开始刷
  // 回程的镜头不再掠过 Web 服务器这一站：镜头离开那一站时就收了
  [ovS, srv, srvL, readPhp, readHtml, ip, ipT, ipD, ipV, backL, backN].forEach((e) => vanish(e, tB - 0.1));

  // 镜头：跟着请求走。停留时只朝右极慢横移
  const tI = Tend('h3') + 0.7;
  // 平移时屏幕上的文字先淡出、停稳前再淡入：平移途中两个子帧相距 7–14 px，文字会叠出两个半透明的影子；途中只留色块（色块边缘的叠影看起来就是模糊）。
  // 请求包与 HTML 包与镜头同速，标签不淡出。
  // 'out'：到 t0 淡出。'in'：从 t0 起淡入，之前一直隐藏（to 补间在开始前不会把元素设成隐藏，所以用 fromTo）。
  // 'outin'：先淡出、之后一直隐藏，到 t0 再淡入（淡入的起点取自淡出的终点，不在构建时就隐藏）。
  const calm = (els, t0, dir, d = 0.2) => els.flat().forEach((e) => {
    if (dir === 'out') to(e, t0, { autoAlpha: 0, duration: d, ease: 'sine.inOut' });
    else fromTo(e, t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: d, ease: 'sine.inOut', immediateRender: dir === 'in' });   // 本片封装的 fromTo 参数顺序是（元素, 时刻, 起, 止）
  });
  calm([B.url, B.ext], tS, 'out');                                                    // 第 1 段：浏览器地址栏里的网址
  calm([srvL, ipT, ipD, ipV], tS + PAN - 0.2, 'in');                              // 注解块的字也等镜头快停稳再出：紫色底板随镜头滑进来时是空着的
  calm([srvL, readHtml, ipT, ipD, ipV, backL, backN], tI, 'out');                     // 第 2 段：Web 服务器这一站的文字
  calm([srvT, fn, itab, F0.top, F0.mid, F0.bot, O0.txt, outL], tI + PAN - 0.2, 'in');   // 服务器里的文字：「解释器拿到文件」时出现
  calm([srvT, fn, itab, F0.top, F0.mid, F0.bot, O0.txt, outL, vT, v0, vC], tB, 'out', 0.14);   // 第 3 段（回程）：这一站读完了。回程峰值 3450px/s，是前两段的两倍：淡出要更快（0.2 秒时不透明度 0.22 处位移 6.9px）
  calm([B.url, B.ext], tB + PAN - 0.2, 'outin', 0.35);                              // 浏览器回来：网址重新显出来。淡入拉长到 0.35 秒，收尾那几帧里字还很淡（0.2 秒时不透明度 0.17 处位移 7.8px）

  cam.track(s.start, { x: 957, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 963 }, tS - s.start - 0.2, { ease: 'none', sfx: false }],
    [tS, { x: SX + 872 }, PAN, { ease: soft }],
    [tS + PAN + 0.15, { x: SX + 888 }, tI - tS - PAN - 0.3, { ease: 'none', sfx: false }],
    [tI, { x: IX + 938 }, PAN, { ease: soft }],
    [tI + PAN + 0.15, { x: IX + 982 }, tB - tI - PAN - 0.3, { ease: 'none', sfx: false }],
    [tB, { x: 956 }, PAN, { ease: soft }],
    [tB + PAN + 0.15, { x: 964 }, s.end - tB - PAN - 0.35, { ease: 'none', sfx: false }],
  ]);
});
