// 开场：一个 .php 网址，页面正常显示，查看源代码却没有一行 PHP；片名卡。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);

  // 浏览器窗口：第一帧就在。网址打出来，.php 随第一句反白
  const B = browser(world, 120, 150, 1040, 700);
  const tUrl = typeText(B.url, 'example.com/index', s.start + 0.12, 24, { cursorUntil: s.start + 1.6 });
  typeText(B.ext, '.php', tUrl, 24, { cursor: false });
  const tExt = Q(T('o1', '.php'));
  to(B.ext, tExt, { backgroundColor: C.php, duration: 0.12, ease: 'power1.out' }); set(B.ext, tExt + 0.12, { color: C.ink }); sfx('pop', tExt, { g: 0.7 });   // 后缀反白：底色渐亮，文字随后换色，不在一帧里切

  // 页面：请求 1 的结果。网址一读完就加载，停在左半边
  const page = shopPage(B.page, 60, 52, DATA.requests[0], 0.75, 0.8);
  wipe(page, REQ_AT[0], { dir: 't', d: 0.45 }); sfx('blip', REQ_AT[0], { g: 0.6 });

  // 查看源代码：十行 HTML 出现在右半边，与页面并排
  const rule = blk(B.page, 'bg-deep', 420, 40, 3, 540);
  const tSrc = Q(T('o2', '查看源代码')), tScan = Q(T('o2', '找不到'));
  const tab = txt(B.page, 't-g c-deep', '源代码', 450, 6);
  const src = codeBlock(B.page, 450, 52, DATA.output, 0, DATA.output.length, 'on-paper');
  [tab, src].forEach((e) => wipe(e, tSrc, { dir: 't', d: 0.4 }));
  wipe(rule, tSrc - 0.1, { dir: 't', d: 0.4 });
  sfx('whoosh', tSrc, { g: 0.4 });
  const scan = blk(B.page, 'bg-php', 450, 52 + 44, 525, 6);
  F((t) => {
    const k = (t - tScan) / 0.9, on = k >= 0 && k <= 1;
    scan.style.opacity = on ? Math.min(1, k / 0.25, (1 - k) / 0.25).toFixed(3) : '0';   // 扫描条两头渐亮渐灭，不在一帧里开关
    scan.style.transform = `translateY(${(Math.floor(clamp(k) * 10) * LH).toFixed(0)}px)`;
  });
  sfx('tick', tScan, { g: 0.7 });

  // 右栏：地址栏结尾是 .php；源代码里 <?php 0 处
  const col = 1220;
  const l1 = txt(world, 't-n c-mist', '地址栏结尾', col, 166);
  const big = blk(world, 'bg-php', col, 212, 420, 190);
  const bigT = txt(world, 'c-ink', '.php', col + 42, 238); bigT.style.font = '800 140px/1 "Mono"';
  wipe(l1, tExt, { dir: 'l', d: 0.3 });
  wipe(big, tExt + 0.05, { dir: 'l', d: 0.35 });
  slam(bigT, tExt + 0.2, { from: 1.3, d: 0.35 });
  const l2 = txt(world, 't-n c-mist', '源代码里的 PHP', col, 478);
  const tag = txt(world, 'c-paper', '&lt;?php', col, 640); tag.style.font = '800 80px/1 "Mono"';
  const zero = txt(world, 'num c-paper', '0', col, 750); zero.style.fontSize = '150px';
  const chu = txt(world, 't-3 c-paper', '处', col + 104, 828);
  wipe(l2, tScan, { dir: 'l', d: 0.3 });
  wipe(tag, tScan + 0.25, { dir: 'l', d: 0.3 }); sfx('pop', tScan + 0.25, { g: 0.6, p: 0.4 });
  slam(zero, tScan + 0.6, { from: 1.4, d: 0.4 }); sfx('thud', tScan + 0.6, { g: 0.7, p: 0.4 });
  wipe(chu, tScan + 0.75, { dir: 'l', d: 0.25 });
  // 术语注解：PHP 是什么（旁白没有说）。紧跟在「源代码里的 PHP」下面，和它同时出现；再往下依次是 <?php、0、处
  const g1 = txt(world, 't-g c-paper', '<span class="c-mist">PHP</span>：一种程序语言<br><span class="c-mist">全称</span> <span class="mono">PHP: Hypertext Preprocessor</span>', col, 536);
  g1.dataset.gloss = 'PHP';
  wipe(g1, tScan, { dir: 'l', d: 0.35 });

  // 那几行代码去哪了：源代码换成一个大问号，页面留在旁边
  const tQ = Q(T('o3', '去哪了'));
  [tab, src, rule].forEach((e) => hide(e, tQ - 0.1, { y: 0, d: 0.22 }));
  const q = txt(B.page, 'c-php', '?', 586, 90); q.style.font = '800 420px/1 "Mono"';
  slam(q, tQ + 0.1, { from: 1.5, d: 0.45 }); sfx('thud', tQ + 0.1, { g: 0.8 });
  fromTo(big, tQ, { scale: 1 }, { keyframes: [{ scale: 1.07, duration: 0.16, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '50% 50%', immediateRender: false });
  sfx('pop', tQ, { g: 0.6, p: 0.4 });

  // 片名卡：放在常驻层的最底下，随 what 一起刷走。裁剪放在不缩放的外层上，才能和场景的刷线对齐
  const hud = document.getElementById('hud');
  const cardClip = h('div', 'abs', hud); px(cardClip, 0, 0, 1920, VH); hud.insertBefore(cardClip, hud.firstChild);
  const card = h('div', 'abs bg-php', cardClip); px(card, 0, 0, 1920, VH);
  const tCard = Q(T('oT')), tOut = s.end;
  const k1 = txt(card, 'c-ink', '120 秒搞懂', 120, 150); k1.style.font = '900 76px/1.2 "Inter", "Sans SC"';
  const ttl = txt(card, 'c-ink', 'PHP', 100, 236); ttl.style.font = '900 440px/1 "Inter"'; ttl.style.letterSpacing = '-.04em';
  const sub = txt(card, 'c-ink', '是如何呈现出一个网站的', 120, 742); sub.style.font = '900 100px/1.2 "Sans SC"';
  const tagBox = blk(card, 'bg-deep', 1300, 250, 500, 450);
  const tg1 = txt(card, 'c-paper', '&lt;?php', 1344, 296); tg1.style.font = '800 84px/1 "Mono"';
  const bars = [400, 300, 340].map((w, i) => blk(card, 'bg-paper', 1348, 440 + i * 44, w, 14));
  const tg2 = txt(card, 'c-paper', '?>', 1344, 580); tg2.style.font = '800 84px/1 "Mono"';
  wipe(cardClip, tCard, { dir: 'l', d: 0.4 }); sfx('whoosh', tCard - 0.1, { g: 0.8 });
  vanish(world, tCard + 0.4);                                           // 卡盖满之后底下的场景不再画
  wipe(k1, tCard + 0.4, { dir: 'l', d: 0.35 });
  slam(ttl, tCard + 0.45, { from: 1.3, d: 0.4 }); sfx('thud', tCard + 0.45);
  wipe(sub, tCard + 0.55, { dir: 'l', d: 0.4 }); sfx('pop', tCard + 0.55, { g: 0.5 });   // 副标题紧跟片名：它是卡上最长的一行，要留够 3.7 秒
  wipe(tagBox, tCard + 0.7, { dir: 't', d: 0.4 });
  wipe(tg1, tCard + 0.95, { dir: 'l', d: 0.3 });
  bars.forEach((b, i) => fromTo(b, tCard + 1.1 + i * 0.12, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.3, ease: 'power3.out' }));
  wipe(tg2, tCard + 1.5, { dir: 'l', d: 0.3 }); sfx('tick', tCard + 1.5, { g: 0.6, p: 0.4 });
  // 停留时整张卡极慢推近一次（合计 2.5%），收走前不回拉
  fromTo(card, tCard + 0.4, { scale: 1 }, { scale: 1.025, duration: tOut - tCard - 0.4, ease: 'none', transformOrigin: '50% 50%', immediateRender: false });
  // 换场：片名卡与 what 场共用同一条刷线（一拍，由左向右）；角标的字色在刷线经过它的那一刻换回来
  fromTo(cardClip, tOut, { clipPath: 'inset(0px 0px 0px 0px)' }, { clipPath: 'inset(0px 0px 0px 1920px)', duration: WIPE, ease: ease.io3, immediateRender: false }, tOut);
  vanish(cardClip, tOut + WIPE); sfx('whoosh', tOut, { g: 0.7 });
  hudGround('L', tCard + 0.12, tOut + 0.15, 'php'); hudGround('R', tCard + 0.28, tOut + 0.35, 'php');
  vanish(world, tOut);

  // 停留：不缩放、不推近，只朝一个方向极慢横移
  const hold = s.end - s.start - 0.2, dx = Math.min(48, 2 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [[s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
