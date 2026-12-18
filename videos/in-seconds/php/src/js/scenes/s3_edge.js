// 边界与请求级热更新：三次请求。改一行代码、改数据库，都不用重启服务器。
scene('edge', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);

  // 顶排：index.php 的第 5 行；shop.db 里的一件商品
  const fL = txt(world, 'c-mist', 'index.php', 150, 112); fL.style.font = '500 28px/1.2 "Mono"';
  blk(world, 'bg-ink', 150, 152, 840, 132);
  // 第 5 行的原文与改后多出来的字都取自 DATA（请求 2 的标题 = 请求 1 的标题 + 插入的字）
  const h1a = DATA.requests[0].h1, insT = DATA.requests[1].h1.slice(h1a.length);
  const code = h('div', 'abs code on-ink', world, `<span class="no">5</span>&lt;h1&gt;${esc(h1a)}&lt;/h1&gt;<span class="ins">${esc(insT)}</span>`); px(code, 166, 194);
  const ins = code.querySelector('.ins');
  const dL = txt(world, 'c-mist', DATA.db, 1050, 112); dL.style.font = '500 28px/1.2 "Mono"';
  blk(world, 'bg-deep', 1050, 152, 720, 132);
  const off = [20, 186, 380, 566];
  const dbC = DATA.requests[0].items.map(([n, p], k) => { const e = h('div', 'abs dbchip', world, `${n} ${p}`); px(e, 1050 + off[k], 192); return e; });

  // 第二排：等待条（真实的两秒）与服务器进程
  blk(world, 'bg-deep', 150, 348, 840, 14);
  const fill = blk(world, 'bg-php', 150, 348, 0, 14);
  const tT0 = T('e3') + 0.1;
  F((t) => { fill.style.width = (840 * clamp((t - tT0) / 2)).toFixed(1) + 'px'; });
  const waitL = txt(world, 't-n c-paper', '等 2 秒', 150, 300);
  wipe(waitL, Q(T('e3')), { dir: 'l', d: 0.3 });
  keyed(waitL).at(REQ_AT[1] + 0.3, { html: 'PHP 缺省每 2 秒检查一次改动' });
  const proc = txt(world, 't-n c-paper', `服务器进程 <span class="mono">${DATA.pid}</span>`, 1050, 300);
  const tKeep = Q(T('e2', '不用重启'));
  keyed(proc).at(tKeep, { html: `服务器进程 <span class="mono">${DATA.pid}</span> · 未重启` }); sfx('pop', tKeep, { g: 0.6, p: 0.3 });

  // 三张页面卡：请求 1、请求 2（改了代码之后）、请求 3（改了数据库之后）
  const CX = [150, 730, 1310], CY = 420, CW = 540, CH = 420;
  const tCard = [Q(T('e1')), REQ_AT[1], REQ_AT[2]], t5 = Q(T('e5', '浏览器'));
  const sweep = blk(world, 'bg-php', 166, 240, 130, 6);
  DATA.requests.forEach((req, i) => {
    const el = h('div', 'abs', world); px(el, CX[i], CY, CW, CH); el.dataset.name = '请求 ' + (i + 1);
    blk(el, 'bg-paper', 0, 0, CW, CH);
    shopPage(el, 32, 26, req, 0.625, 0.75);
    const vd = h('div', 'abs verdict', el, `<span>请求 ${i + 1}</span>`); px(vd, 0, CH - 64, CW, 64);
    keyed(vd).at(t5 + i * 0.25, { html: `<span>请求 ${i + 1}</span><span class="z">&lt;?php 0 处</span>` });
    sfx('tick', t5 + i * 0.25, { g: 0.6, p: (i - 1) * 0.5 });   // 三条结论分三步出现：同一个轻音，跟着卡片的位置走
    wipe(el, tCard[i], { dir: 't', d: 0.45 }); sfx('blip', tCard[i], { g: 0.6, p: (i - 1) * 0.5 });
    sfx('tick', tCard[i] + 0.05, { g: 0.6 });
  });
  // 每次请求，代码行下面扫过一道光
  F((t) => {
    let k = -1; for (const x of tCard) if (t >= x && t < x + 0.7) k = (t - x) / 0.7;
    sweep.style.opacity = k < 0 ? '0' : Math.sin(k * Math.PI).toFixed(3);   // 扫光两头渐亮渐灭，不在一帧里开关
    sweep.style.transform = k < 0 ? 'none' : `translateX(${(k * (840 - 130 - 32)).toFixed(1)}px)`;   // 不扫的时候也写：只写扫光中的位移，扫完后会留着上一次的位移，DOM 随 seek 历史不同（此时不透明度为 0，看不见）
  });

  // e2：改第 5 行
  const tEdit = Q(T('e2', '改一行代码'));
  wipe(ins, tEdit, { dir: 'l', d: 0.4 }); sfx('key', tEdit, { g: 0.8 }); sfx('key', tEdit + 0.12, { g: 0.8 });

  // e4：数据库里改一个价、加一件商品（改价的是哪一件由 DATA 决定，不写死下标）
  const t4 = Q(T('e4')), tAdd = Q(T('e4', '加一件商品'));
  const kChg = DATA.requests[0].items.findIndex((it, k) => DATA.requests[2].items[k][1] !== it[1]);
  const [nChg, pChg] = DATA.requests[2].items[kChg], [nNew, pNew] = DATA.requests[2].items[3];
  keyed(dbC[kChg]).at(t4, { html: `${nChg} ${pChg}` }); sfx('pop', t4, { g: 0.6, p: 0.2 });
  to(dbC[kChg], t4, { backgroundColor: C.php, duration: 0.12, ease: 'power1.out' });        // 改过的这一件亮一下，再慢慢退回：底色渐变，文字在底色到位的那一刻换色
  set(dbC[kChg], t4 + 0.12, { color: C.ink });
  set(dbC[kChg], t4 + 0.7, { color: C.paper });
  to(dbC[kChg], t4 + 0.7, { backgroundColor: C.night, duration: 0.3, ease: 'power1.inOut' });
  const c4 = h('div', 'abs dbchip', world, `${nNew} ${pNew}`); px(c4, 1050 + off[3], 192);
  slide(c4, tAdd, { x: 220, d: 0.45, ease: soft });   // 梯形速度：back.out 起手 2100px/s，「耳机 199」入场头几帧会叠影；没有过冲，离左边那张卡更远
  sfx('pop', tAdd, { g: 0.6, p: 0.4 });

  // 停留：朝左极慢横移
  const hold = s.end - s.start - 0.2, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [[s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
