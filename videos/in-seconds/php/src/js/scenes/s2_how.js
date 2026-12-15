// 它怎么工作：跟着一次请求走三站——浏览器、Web 服务器、解释器与输出——再回到浏览器。
scene('how', ({ root, s, c0 }) => {
  const world = h('div', 'world', root); world.style.width = '5760px';
  const cam = makeCamera(world, 1920, VH);
  const SX = 1920, IX = 3840;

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
  wipeOut(page, tReq - 0.3, { dir: 't', d: 0.3 });
  vanish(c1.el, 0); appear(c1.el, tReq);
  to(c1.el, tReq, { x: 370, duration: 0.5, ease: 'power2.out' }); sfx('pop', tReq, { g: 0.6 });   // 从浏览器背后滑到右缘外

  // ── 站 S：Web 服务器按后缀分拣 ──
  const srv = blk(world, 'bg-deep', SX + 640, 220, 540, 440); srv.dataset.name = 'Web 服务器';
  const srvL = txt(world, 'lab c-paper', 'Web 服务器', SX + 676, 244);
  const readPhp = txt(world, 'c-paper', '.php', SX + 795, 308); readPhp.style.font = '800 96px/1 "Mono"';
  const readHtml = txt(world, 'c-paper', '.html', SX + 766, 308); readHtml.style.font = '800 96px/1 "Mono"';
  const ip = h('div', 'abs', world); px(ip, SX + 1340, 300, 380, 230); ip.dataset.name = 'PHP 解释器'; ip.dataset.gloss = '解释器';
  blk(ip, 'bg-php', 0, 0, 380, 230);                                     // 注解是这块底板，文字放在它里面
  const ipT = txt(ip, 'c-ink', 'PHP 解释器', 32, 22); ipT.style.font = '900 44px/1.2 "Inter", "Sans SC"';
  const ipV = txt(ip, 'c-ink', DATA.php, 34, 82); ipV.style.font = '500 32px/1.2 "Mono"';

  const tS = Q(T('h1', '要这个文件'));                                      // 请求在「要这个文件」时出发
  const tSuf = Q(T('h2', '.php')), tHand = Q(T('h2', '把它交给'));
  const t2in = Q(T('h3')) - 0.1, tSuf2 = Q(T('h3', '.html')), tBack = Q(T('h3', '就原样'));
  to(c1.el, tS, { x: 2264 - 830, duration: 1.3, ease: 'power2.inOut' });            // x 是绝对位移，基准位 830：1200 → 2264（服务器左缘）
  classAt(c1.ext, 'on', tSuf);
  wipe(readPhp, tSuf, { dir: 'l', d: 0.3 }); vanish(readPhp, tSuf2 - 0.25); sfx('pop', tSuf, { g: 0.6 });
  to(c1.el, tHand, { x: 2804 - 830, duration: 0.55, ease: 'power2.inOut' }); sfx('whoosh', tHand, { g: 0.4, p: 0.2 });   // 滑进服务器：整块被服务器色块盖住，交给解释器
  vanish(c1.el, tHand + 0.6);
  fromTo(ip, tHand + 0.8, { scale: 1 }, { keyframes: [{ scale: 1.06, duration: 0.15, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '50% 50%', immediateRender: false });
  sfx('blip', tHand + 0.8, { g: 0.7, p: 0.5 });

  const c2 = chip(world, `GET /${DATA.static.name.replace(/\.html$/, '')}`, '.html', 2246, 560);
  slide(c2.el, t2in, { x: -760, d: 0.6 }); sfx('pop', t2in, { g: 0.5, p: -0.4 });
  classAt(c2.ext, 'rev', tSuf2);
  wipe(readHtml, tSuf2, { dir: 'l', d: 0.3 }); sfx('pop', tSuf2, { g: 0.6 });
  to(c2.el, tBack, { x: 2956 - 2246, duration: 0.55, ease: 'power2.inOut' }); sfx('whoosh', tBack, { g: 0.4, p: 0.2 });
  to(c2.el, tBack + 0.6, { y: 140, duration: 0.25, ease: 'power2.inOut' });
  to(c2.el, tBack + 0.9, { x: 884 - 2246, duration: 1.0, ease: 'power2.in' });       // 回到浏览器右缘
  vanish(c2.el, tBack + 1.95);
  const backL = txt(world, 't-4 c-paper', '原样发回', SX + 1420, 690);
  const backN = txt(world, 't-g c-mist', `${DATA.static.file} 字节进，${DATA.static.body} 字节出`, SX + 1420, 748);
  wipe(backL, tSuf2 + 0.1, { dir: 'l', d: 0.3 }); wipe(backN, tSuf2 + 0.3, { dir: 'l', d: 0.3 }); sfx('tick', tSuf2 + 0.1, { g: 0.6, p: 0.4 });   // 服务器读到后缀就给出结论；两条要留够 3.1 秒

  // ── 站 I：服务器里。解释器逐行读 index.php，写出输出 ──
  blk(world, 'bg-deep', IX + SRV.x, SRV.y, SRV.w, SRV.h);
  txt(world, 'lab c-paper', '服务器', IX + 100, 140);
  const fn = txt(world, 'c-paper', 'index.php', IX + 300, 142); fn.style.font = '500 30px/1.2 "Mono"';
  blk(world, 'bg-php', IX + 816, 142, 284, 44);
  const itab = txt(world, 'c-ink', `PHP 解释器 ${DATA.php}`, IX + 832, 150); itab.style.font = '700 28px/1.2 "Inter", "Sans SC"';
  const F0 = fileStrip(world, IX + FILE.x, FILE.y);
  const O0 = outStrip(world, IX + OUT.x, OUT.y);
  const outL = txt(world, 't-g c-paper', '输出', IX + OUT.x, 150);
  const ov2 = svg('svg', { class: 'abs', width: 5760, height: 968, viewBox: '0 0 5760 968' }, world);

  // 读头：左侧一根纸白竖条 + 当前行下面一道细线；读头与输出之间的标签写「抄写 / 执行」
  const fx = IX + FILE.x, fy = FILE.y;
  const cur = blk(world, 'bg-paper', fx - 18, fy + lineY(0) + 4, 10, 40);
  const und = blk(world, 'bg-paper', fx, fy + lineY(0) + 45, FILE.w, 3);
  const mode = h('div', 'abs mode copy', world, '抄写'); px(mode, fx + FILE.w + 8, fy + lineY(0) + 4, 84, 40);
  const step = (i, t) => { for (const e of [cur, und, mode]) to(e, t - 0.12, { y: i * LH, duration: 0.2, ease: 'power2.inOut' }); };
  const t4 = Q(T('h4')), tPeek = Q(T('h4', '从上往下')), t5 = Q(T('h5'));
  [cur, und].forEach((e) => { vanish(e, 0); appear(e, t4); });
  vanish(mode, 0); appear(mode, t5);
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
  const py = fy + lineY(6), ph = 7 * LH, frame = [
    blk(world, 'bg-paper', fx - 4, py - 4, FILE.w + 8, 4), blk(world, 'bg-paper', fx - 4, py + ph, FILE.w + 8, 4),
    blk(world, 'bg-paper', fx - 4, py, 4, ph), blk(world, 'bg-paper', fx + FILE.w, py, 4, ph),
  ];
  frame.forEach((e) => wipe(e, tExec + 0.1, { dir: 'l', d: 0.4 }));

  // h7：第一句连上数据库，取出三件商品
  const t7 = Q(T('h7')), tDB = Q(T('h7', '连上')), tFetch = Q(T('h7', '取出'));
  step(7, t7);
  const dbL = txt(world, 'c-paper', `${DATA.db} · SQLite`, IX + OUT.x, 716); dbL.style.font = '700 28px/1.2 "Inter", "Sans SC"'; dbL.dataset.gloss = '数据库';
  const off = [0, 166, 360];
  const dbC = DATA.requests[0].items.map(([n, p], k) => { const e = h('div', 'abs dbchip', world, `${n} ${p}`); px(e, IX + OUT.x + off[k], 776); return e; });
  wipe(dbL, tDB - 0.1, { dir: 'l', d: 0.3 });
  dbC.forEach((e, k) => slide(e, tDB + k * 0.1, { x: 260, d: 0.4 }));
  sfx('pop', tDB, { g: 0.6, p: 0.4 });
  const t8 = Q(T('h8'));
  to(dbL, t8 - 0.2, { autoAlpha: 0, duration: 0.2 });                   // 商品卡起飞前收掉标签，免得从它身上穿过去
  step(8, tFetch);
  // 连线从「执行」标签的下缘（第 9 行：查询）接到数据库那一行；取完就收，不挡后面飞向输出的商品
  const wire = svg('path', { d: `M${fx + FILE.w + 50} ${fy + lineY(8) + 44} V802 H${IX + OUT.x - 8}`, fill: 'none', stroke: C.paper, 'stroke-width': 4 }, ov2);
  draw(wire, tFetch + 0.1, 0.4); sfx('drive', tFetch + 0.1, { g: 0.3, p: 0.3 });
  to(wire, t8 - 0.1, { autoAlpha: 0, duration: 0.25 });
  dbC.forEach((e, k) => { classAt(e, 'hot', tFetch + 0.5 + k * 0.12, tFetch + 0.5 + k * 0.12 + 0.4); sfx('tick', tFetch + 0.5 + k * 0.12, { g: 0.6, p: 0.4 }); });

  // h8：每件商品写成一个列表项——数据库里的那一条飞到输出里，变成 <li>
  const liT = [0, 1, 2].map((k) => Q(t8 + 0.3 + k * 0.9, 0.125));
  step(9, liT[0]); step(10, liT[1]); step(11, liT[2]);
  dbC.forEach((e, k) => {
    const t = liT[k], [n, p] = DATA.requests[0].items[k];
    to(e, t, { x: 78 - off[k], y: fy + lineY(6 + k) - 776, width: 430, fontSize: 34, duration: 0.55, ease: 'power2.inOut' });
    classAt(e, 'land', t + 0.36); keyed(e).at(t + 0.36, { html: `<li>${n} ${p} 元</li>` });
    vanish(e, t + 0.6); sfx('pop', t + 0.55, { g: 0.6, p: 0.3 });
  });

  // h9：PHP 部分读完，输出十行 HTML
  const t9 = Q(T('h9')), tCount = Q(T('h9', '得到')), tEnd = tCount - 0.25;      // 「读完」在句首：读头先走到最后一行，再说「得到」
  step(12, t9); step(13, tEnd);
  [cur, und, mode, ...frame].forEach((e) => vanish(e, tEnd + 0.6));
  keyed(outL).at(tCount, { html: `输出 · ${DATA.output.length} 行 · ${DATA.bytes.body} 字节` }); sfx('pop', tCount, { g: 0.6, p: 0.3 });
  revealLines(O0.txt, O0.n, [...copyT.map((t) => t + 0.1), ...liT.map((t) => t + 0.6), tEnd + 0.1]);

  // h9b：输出里没有一行 PHP
  const t9b = Q(T('h9b')), tZero = Q(T('h9b', '没有'));
  const scan = blk(world, 'bg-php', IX + OUT.x + 16, fy + lineY(0) + 45, OUT.w - 32, 6);
  F((t) => {
    const k = (t - t9b) / 0.9, on = k >= 0 && k <= 1;
    scan.style.opacity = on ? '1' : '0';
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
    const e = h('div', 'abs', world); px(e, x, y, 600, 150); e.dataset.name = 'HTML'; e.dataset.overlapOk = '1';
    blk(e, 'bg-ink', -4, -4, 608, 158);                                    // 墨色描边：纸白的包压在纸白的输出条上时，要看得出是一张卡
    blk(e, 'bg-paper', 0, 0, 600, 150);
    const t = txt(e, 'c-ink', 'HTML', 24, 20); t.style.font = '800 56px/1 "Mono"';
    [520, 400, 460].forEach((w, i) => blk(e, 'bg-deep', 26, 96 + i * 16, w, 6));
    return e;
  };
  const p1 = pack(P0.x, P0.y);
  wipe(p1, tB - 0.15, { dir: 'l', d: 0.25 }); sfx('whoosh', tB, { g: 0.5 });
  to(p1, tB, { x: 1180 - P0.x, y: 420 - P0.y, duration: 1.4, ease: 'power3.inOut' });   // 与镜头同速同缓动：一路回到浏览器右边
  to(p1, tB + 1.4, { x: 480 - P0.x, duration: 0.4, ease: 'power2.in' });                  // x 是绝对位移：1180 → 480，再进到浏览器页面里
  vanish(p1, tB + 1.8);
  wipe(page, tB + 1.45, { dir: 't', d: 0.4 }); sfx('chime', tB + 1.6, { g: 0.6 });
  // 回程的镜头不再掠过 Web 服务器这一站：镜头离开那一站时就收了
  [ovS, srv, srvL, readPhp, readHtml, ip, ipT, ipV, backL, backN].forEach((e) => vanish(e, tB - 0.1));

  // 镜头：跟着请求走。停留时只朝右极慢横移
  const tI = Tend('h3') + 0.7;
  cam.track(s.start, { x: 957, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 963 }, tS - s.start - 0.2, { ease: 'none', sfx: false }],
    [tS, { x: SX + 872 }, 1.0],
    [tS + 1.15, { x: SX + 888 }, tI - tS - 1.3, { ease: 'none', sfx: false }],
    [tI, { x: IX + 938 }, 1.0],
    [tI + 1.15, { x: IX + 982 }, tB - tI - 1.3, { ease: 'none', sfx: false }],
    [tB, { x: 956 }, 1.4],
    [tB + 1.55, { x: 964 }, s.end - tB - 1.75, { ease: 'none', sfx: false }],
  ]);
});
