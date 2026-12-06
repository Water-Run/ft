// 第 04 章「没有类，只有映射」：主画面是 point 这张 map —— 键配值，值可以是数字，也可以是函数；
// 读到函数的时候函数自动执行，读出来的是算好的结果；面向对象就建在这种 map 上（new、self、super）。
// 事实出自 research/FACTS.md 的「04 没有类，只有映射」；代码与输出一字不改地照抄
// research/lab/out_06_syntax.txt 的 f1、f2、g1、h1、h2、h3。
// 动作按 out/w/REWORK.md：每一步都是一组对象同时换状态（整组翻成深青、整块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
scene('map', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 时刻与镜头 ──
  // 三站：赋值同形 → map 怎么读 → 面向对象建在 map 上。镜头只在站与站之间走两次，z 全程 1。
  const tMove1 = Tend('d4') + 0.10;      // 第一站 → 第二站（镜头走 1.4 秒，终端在移动里多留一会儿）
  const tMove2 = Tend('d13') - 0.30;     // 第二站 → 第三站
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tMove1, { x: 2880 }, 1.4],
    [tMove2, { x: 4800 }, 0.85],
  ]);

  // ── 小工具 ──
  // 明暗只由 t 决定：P.on 的每一段都是（t0, t1），亮多少由帧函数按 t 直接算出。
  const dark = (el, t0, t1) => P.on(el, t0, t1, { d: 0.2, out: 0.25 });
  // 一组元素热着进场：出现即深青，到 t1 退回浅色
  const hot = (els, t0, t1) => {
    for (const el of (Array.isArray(els) ? els : [els])) { show(el, t0, { d: 0.2, y: 0 }); dark(el, t0, t1); }
  };
  // 深色板按时间段出现、收起（出现与收起都是快起慢收）
  const plate = (el, spans) => P.span(el, spans, { d: 0.25 });
  // 收起：快起慢收，别用慢起的淡出
  const away = (el, t) => hide(el, t, { d: 0.2, y: 0, ease: 'power2.out' });
  // 代码条里记号的位置：注释要对着字
  const tokC = (row, i) => row.el.offsetLeft + row.toks[i].offsetLeft + row.toks[i].offsetWidth / 2;
  // 注释条：深青底、白字，标出「哪一段是名字、哪一段是值」
  const anno = (x, y, w, hh, items) => {
    const p = P.plate(board, x, y, w, hh);
    items.forEach(([cx, text]) => {
      const e = h('div', '', p, esc(text));
      css(e, { position: 'absolute', top: '46px', fontSize: '40px', fontWeight: '600', color: '#ffffff', whiteSpace: 'nowrap' });
      e.style.left = Math.round(cx - x - e.offsetWidth / 2) + 'px';
    });
    return p;
  };
  // 终端板长高：新的一行打出来之前先装得下（高度只由 t 决定）
  const GROW = new Map();
  const growTo = (el, t, hh, d) => { if (!GROW.has(el)) GROW.set(el, []); GROW.get(el).push([t, hh, d]); };
  const grow = (el, keys) => {
    const ks = keys.slice().sort((a, b) => a[0] - b[0]);
    F((t) => {
      let v = 0;
      for (let i = 0; i < ks.length; i++) {
        const [kt, kh, kd] = ks[i];
        if (t < kt) break;
        const from = i === 0 ? 0 : ks[i - 1][1];
        const u = kd > 0 ? Math.min(1, Math.max(0, (t - kt) / kd)) : 1;
        v = from + (kh - from) * (u * u * (3 - 2 * u));
      }
      el.style.height = v.toFixed(1) + 'px';
    });
  };

  // ═══ 第一站（world 0–1920）：函数和数据是同一种写法 ═══
  // 白纸当对照台：两行赋值并排，同一条注释在两行下面标出名字与值。
  const panelA = P.paper(board, 100, 175, 1560, 570);
  const stripA = P.strip(board, 150, 245, ['triple', 1, '=', 1, 'function(n=1)'], { th: 140, fs: 60 });
  const bodyA = P.code(board, 150, 545, '    return n * 3\nend function', { fs: 50 });
  const stripB = P.strip(board, 1080, 245, ['triple', 1, '=', 1, '3'], { th: 140, fs: 60 });
  // 两条注释：名字与值分开标出来（函数和数字，同一个写法）
  const barA = anno(160, 400, 880, 145, [[tokC(stripA, 0), '变量名'], [tokC(stripA, 2), '值']]);
  const barB = anno(1095, 400, 470, 145, [[tokC(stripB, 0), '变量名'], [tokC(stripB, 2), '值']]);
  // 列表：f2 的 funcs = [@double, @inc, @double]
  const listC = P.code(board, 150, 795, 'funcs = [@double, @inc, @double]', { fs: 46 });
  // 终端：f2 的两条输出
  const term1 = P.term(board, 1040, 790, [
    { t: 'print funcs[0](10)   20', html: '<span class="dim">print funcs[0](10)</span>   20' },
    { t: 'print funcs[1](10)   11', html: '<span class="dim">print funcs[1](10)</span>   11' },
  ], { fs: 38, cls: 'slim' });
  css(term1.el, { overflow: 'hidden', height: '130px' });

  // 第一站的节拍：白纸 → 函数那一行 → 它的正文 → 名字与值 → 数字那一行 → 函数那一行退回 → 列表 → 终端
  const tP1 = c0 + 0.55;                            // 对照台
  const tA1 = T('d1', '函数') - 0.25;                // triple = function(n=1)
  const tA2 = T('d1', '写法') - 0.75;                // 函数的正文
  const tBarA = T('d2') + 0.21;                     // 名字与值
  const tB1 = T('d2', '变量') - 2.49;                // triple = 3
  const tBarB = T('d2', '变量') - 0.89;              // 数字那一边同样的注释
  const tBack = T('d3', '数字') - 0.35;              // 函数那一行退回，数字那一行留着
  const tList = T('d4') + 0.06;                     // 函数也能放进列表
  const tTerm = T('d4', '参数') - 0.59;              // 终端里的两条输出
  show(panelA, tP1, { d: 0.3, y: 0 });
  hot(stripA.el, tA1, tBack);
  hot(bodyA, tA2, tBack);
  plate(barA, [[tBarA, null]]);
  hot(stripB.el, tB1, null);
  plate(barB, [[tBarB, null]]);
  hot(listC, tList, null);
  show(term1.el, tTerm, { d: 0.25, y: 0 });
  appear(term1.rows[0], tTerm + 0.05);
  appear(term1.rows[1], tTerm + 0.05);
  sfx('pop', tP1, { g: 0.45, p: -0.3 }); sfx('key', tA1, { g: 0.45 });
  sfx('key', tA2, { g: 0.4 }); sfx('blip', tBarA, { g: 0.5, p: 0.2 });
  sfx('pop', tB1, { g: 0.5, p: 0.25 }); sfx('tick', tBack, { g: 0.45 });
  sfx('pop', tList, { g: 0.5, p: -0.25 }); sfx('blip', tTerm + 0.05, { g: 0.5, p: 0.25 });
  sfx('blip', tTerm + 0.30, { g: 0.5, p: 0.25 });

  // ═══ 第二站（world 1920–3840）：point 这张 map ═══
  const X2 = 1920;
  // g1 的 map：point = {"x": 3, "y": 4} 与 point.magnitude = function …
  const mapDef = P.code(board, X2 + 140, 190, 'point = {"x": 3, "y": 4}', { fs: 52 });
  const mapFn = P.code(board, X2 + 140, 325, 'point.magnitude = function\n    return sqrt(self.x ^ 2 + self.y ^ 2)\nend function', { fs: 38 });
  // map 是什么：术语释义板（data-gloss="map"）
  const mapNote = P.defPlate(board, X2 + 1200, 180, 500, 290, 'map',
    '按名字配对存放值的结构：键是名字，值可以是数字，也可以是函数。', { gloss: 'map' });
  css(mapNote.d, { fontSize: '38px' });
  // 两种读法：点号后面跟名字（g1 的 print point.x / print point.magnitude）
  const readX = P.tile(board, X2 + 140, 560, 560, 130, 'point.x', { fs: 52, name: '读法 point.x' });
  const readM = P.tile(board, X2 + 740, 560, 560, 130, 'point.magnitude', { fs: 40, name: '读法 point.magnitude' });
  const readB = P.tile(board, X2 + 740, 560, 700, 130, 'point["magnitude"]', { fs: 36, name: '读法 point["magnitude"]' });
  // 终端：g1 的三条输出
  const term2 = P.term(board, X2 + 140, 710, [
    { t: 'print point.x   3', html: '<span class="dim">print point.x</span>   3' },
    { t: 'print point.magnitude   5', html: '<span class="dim">print point.magnitude</span>   5' },
    { t: 'print point["magnitude"]   point.magnitude=function()', html: '<span class="dim">print point["magnitude"]</span>   point.magnitude=function()' },
  ], { fs: 38, cls: 'slim' });
  css(term2.el, { overflow: 'hidden', height: '0px' });

  // 第二站的节拍：map 与它的内容 → 两种读法 → 读出来什么 → 设计原则
  const tMapD = tMove1 + 1.55;                       // point = {"x": 3, "y": 4}
  const tMapN = tMapD + 1.70;                       // map 是什么
  const tMapF = T('d6') - 0.83;                     // map 里也放得下函数
  const tMapD2 = T('d6', '数字') - 0.02;             // 数字那一项讲完
  const tRead = T('d7', '点号') - 2.91;             // 两种读法并排
  const tFnOut = T('d7', '点号') - 1.11;            // map 的样子退后
  const tReadM1 = T('d7', '点号') + 0.29;           // 先看 point 的 x
  const tTerm2 = T('d8') - 0.40;                    // 读出来是数字 3
  const tMapD3 = T('d8', '数字') - 0.04;            // x 存的是数字
  const tReadM3 = T('d9') - 0.70;                   // magnitude
  const tMapD4 = T('d9', '里');                     // 数字那一项退下
  const tMag = T('d9', '函数') + 1.22;              // magnitude 里存的是函数
  const tMag2 = T('d9', '自动执行') - 0.10;         // 函数自动执行，读出 5
  const tCalc = T('d10', '结果') - 1.97;            // 读出来的是算好的结果
  const tReadX2 = T('d10') + 1.77;                  // 读法退后
  const tBr1 = T('d11', '换') + 0.10;               // 换成方括号
  const tBr2 = T('d11', '换') + 0.45;               // 方括号的写法
  const tRow3 = T('d11', '拿到') - 0.75;            // 拿到的是函数本身
  const tRecede2 = tRow3 + 0.37;                    // 读法退后
  const tMapBack = tRow3 + 0.97;                    // map 回到台前
  const tHide = tMapBack + 1.90;                    // 读法与终端收起（终端多留一会儿，让第三行读完）
  const tQuote = tHide + 0.70;                      // 设计原则的原文
  const tQuote2 = tQuote + 2.20;                    // 原则在前，map 退后
  const tNoteHide = tQuote + 4.40;                  // map 的定义让位给原则
  const tMapBack2 = tQuote + 6.60;                  // 回到 map
  hot(mapDef, tMapD, tMapD2);
  plate(mapNote.el, [[tMapN, tNoteHide]]);
  hot(mapFn, tMapF, tFnOut);
  hot(readX, tRead, tReadX2);
  hot(readM, tRead, tReadM1);
  dark(readM, tReadM3, tMag2);
  hot(readB, tBr2, tRecede2);
  dark(mapDef, tMapD3, tMapD4);
  dark(mapFn, tMag, tCalc);
  show(term2.el, tTerm2, { d: 0.25, y: 0 });
  growTo(term2.el, tTerm2, 77, 0.01);
  growTo(term2.el, tMag2 - 0.3, 130, 0.3);
  growTo(term2.el, tRow3 - 0.3, 184, 0.3);
  appear(term2.rows[0], tTerm2 + 0.05);
  appear(term2.rows[1], tMag2);
  appear(term2.rows[2], tRow3);
  sfx('pop', tMapD, { g: 0.5, p: -0.25 }); sfx('blip', tMapN, { g: 0.55, p: 0.25 });
  sfx('pop', tMapF, { g: 0.55, p: 0.2 }); sfx('tick', tMapD2, { g: 0.45 });
  sfx('pop', tRead, { g: 0.55, p: -0.2 }); sfx('tick', tFnOut, { g: 0.45 });
  sfx('blip', tTerm2, { g: 0.5, p: -0.25 }); sfx('blip', tTerm2 + 0.05, { g: 0.5, p: -0.25 });
  sfx('pop', tMag, { g: 0.55, p: 0.2 }); sfx('blip', tMag2, { g: 0.55, p: -0.25 });
  sfx('tick', tCalc, { g: 0.5 }); sfx('pop', tBr2, { g: 0.55, p: 0.25 });
  sfx('chime', tRow3, { g: 0.5, p: 0.2 }); sfx('pop', tMapBack, { g: 0.5, p: -0.25 });
  sfx('pop', tQuote, { g: 0.6 }); sfx('tick', tQuote2, { g: 0.45 });
  sfx('chime', tNoteHide, { g: 0.5, p: 0.2 }); sfx('tick', tMapBack2, { g: 0.5 });

  // 读法与终端收起，把下半张桌面让给设计原则
  away(readM, tBr1); away(readX, tHide); away(readB, tHide); away(term2.el, tHide);
  // map 回到台前（讲原则时它在后面，讲完再回来）
  dark(mapDef, tMapBack, tQuote2); dark(mapFn, tMapBack, tQuote2);
  dark(mapDef, tMapBack2, null); dark(mapFn, tMapBack2, null);

  // d12–d13：设计原则（原文出自 FACTS「04 没有类，只有映射」的 d12–d13）
  const quote = P.plate(board, X2 + 140, 520, 1560, 370);
  const qEN = h('div', '', quote, esc("One of MiniScript's design principles is to hide the difference between storage and computation from users of a class."));
  css(qEN, { position: 'absolute', left: '44px', top: '46px', width: '1472px', fontSize: '34px', lineHeight: '1.42', color: '#ffffff', whiteSpace: 'normal' });
  const qCN = h('div', '', quote, '把存起来的和算出来的区别，对用的人藏起来。');
  css(qCN, { position: 'absolute', left: '44px', top: '190px', width: '1472px', fontSize: '46px', lineHeight: '1.3', color: '#ffffff', whiteSpace: 'normal', fontWeight: '600' });
  const qSrc = h('div', '', quote, '2.0 说明文档 · docs/NewInMS2.md:243');
  css(qSrc, { position: 'absolute', left: '44px', top: '288px', fontSize: '28px', color: '#c9e2ea', whiteSpace: 'normal' });
  plate(quote, [[tQuote, null]]);

  // ═══ 第三站（world 3840–5760）：面向对象建在 map 上 ═══
  const X3 = 3840;
  // h3 的三个 map
  const cAnimal = P.code(board, X3 + 140, 185, 'Animal = {"legs": 4}', { fs: 56 });
  const cDog = P.code(board, X3 + 140, 330, 'Dog = new Animal\nDog.barks = true', { fs: 56 });
  const cRex = P.code(board, X3 + 140, 545, 'rex = new Dog', { fs: 56 });
  css(cRex, { padding: '40px 30px' });
  // 右半边整体往右挪：左边最宽的一行是 Animal = {"legs": 4}，终端面板不能压到它的字
  const RX = X3 + 940;
  // 终端：h3 的三条输出
  const term3 = P.term(board, RX, 185, [
    { t: 'rex isa Dog   1', html: '<span class="dim">rex isa Dog</span>     1' },
    { t: 'rex isa Animal   1', html: '<span class="dim">rex isa Animal</span>  1' },
    { t: 'rex.legs   4', html: '<span class="dim">rex.legs</span>        4' },
  ], { fs: 38, cls: 'slim' });
  // 方法里的 self（h1 的原句）
  const code2 = P.code(board, X3 + 820, 430, 's = "a "+self.color+" "+self.name', { fs: 38, w: 840 });
  const isaTag = P.tag(board, RX, 600, '__isa', 'mono');
  css(isaTag, { fontSize: '34px' });
  // 沿 __isa 来路往上找：一条竖线与一个走上去的点
  const chain = h('div', 'abs', board);
  css(chain, { left: (RX - 40) + 'px', top: '200px', width: '6px', height: '430px', background: 'var(--teal)', opacity: '0.5' });
  const dot = h('div', 'abs', board);
  css(dot, { left: (RX - 54) + 'px', top: '570px', width: '30px', height: '30px', borderRadius: '50%', background: 'var(--accent)' });
  // 三块关键字牌：new / self / super
  const kwNew = P.tile(board, X3 + 140, 700, 480, 190, 'new', { fs: 76, name: '关键字 new' });
  const kwSelf = P.tile(board, X3 + 680, 700, 480, 190, 'self', { fs: 76, name: '关键字 self' });
  const kwSuper = P.tile(board, X3 + 1220, 700, 480, 190, 'super', { fs: 64, name: '关键字 super' });

  // 第三站的节拍：三个 map → new → 记下从谁那里来 → 沿来路往上找 → self / super → 就这三样
  const tAnim = tMove2 + 1.20;                      // Animal
  const tDog = tAnim + 1.50;                         // Dog = new Animal
  const tRex = tAnim + 3.00;                         // rex = new Dog
  const tNew = T('d15', 'new') + 0.03;               // new
  const tTerm3 = T('d15', '并且');                   // 记下从谁那里来
  const tRowA = tTerm3 + 0.90;                       // rex isa Dog
  const tRexOut = T('d16') - 0.66;                   // rex 自己没有
  const tNewLight = tRexOut + 1.00;                  // new 讲完，退下
  const tRowB = tNewLight + 0.20;                    // rex isa Animal
  const tDogOut = tNewLight + 0.80;                  // 往上一级
  const tRowC = tDogOut + 1.10;                      // rex.legs
  const tSelf = T('d17', 'self') - 2.41;             // self
  const tCode2 = T('d17', '方法') + 0.32;             // 方法里
  const tSelfLight = T('d17', 'self') + 0.59;         // self 讲完，退下
  const tSuper = T('d17', 'super') - 0.77;            // super
  const tCode3 = T('d17', 'super') - 0.10;            // super.describe capitalize
  const tSuperLight = T('d17', 'super') + 0.63;       // super 讲完，退下
  const tCodeOut = T('d17', 'super') + 0.83;          // 方法退后
  const tThree = T('d18', '就这三样') + 0.24;         // 就这三样
  const tThree2 = T('d18', 'super') - 1.29;          // 念到 super，两个先让开
  const tThree3 = T('d18', 'super') + 0.11;          // 三块并排亮着
  hot(cAnimal, tAnim, null);
  hot(cDog, tDog, tDogOut);
  hot(cRex, tRex, tRexOut);
  hot(kwNew, tNew, tNewLight);
  show(term3.el, tTerm3, { d: 0.25, y: 0 });
  appear(term3.rows[0], tRowA);
  appear(term3.rows[1], tRowB);
  appear(term3.rows[2], tRowC);
  hot(code2, tCode2, tCodeOut);
  hot(kwSelf, tSelf, tSelfLight);
  hot(kwSuper, tSuper, tSuperLight);
  dark(kwNew, tThree, tThree2); dark(kwSelf, tThree, tThree2); dark(kwSuper, tThree, tThree2);
  dark(kwNew, tThree3, null); dark(kwSelf, tThree3, null); dark(kwSuper, tThree3, null);
  show(isaTag, tTerm3 + 0.2, { y: 0, d: 0.25 });
  show(chain, tTerm3 + 0.2, { y: 0, d: 0.25 });
  // 点沿着 __isa 来路往上走
  vanish(dot, 0);
  show(dot, tRexOut, { y: 0, d: 0.2 });
  fromTo(dot, tRexOut, { top: '570px' }, { top: '240px', duration: 1.9, ease: 'power2.inOut' });
  to(dot, tRowC + 0.9, { autoAlpha: 0, duration: 0.35, ease: 'power2.in' });
  // 方法里加上一行 super.describe capitalize（h2 的原句）
  keyed(code2).at(tCode3, { html: 's = "a "+<span class="kw">self</span>.color+" "+self.name\n<span class="kw">super</span>.describe capitalize' });
  sfx('pop', tAnim, { g: 0.5, p: -0.25 }); sfx('pop', tDog, { g: 0.5, p: -0.1 });
  sfx('pop', tRex, { g: 0.5, p: 0.1 }); sfx('pop', tNew, { g: 0.55, p: -0.2 });
  sfx('blip', tTerm3, { g: 0.5, p: 0.2 }); sfx('tick', tRexOut, { g: 0.45 });
  sfx('tick', tDogOut, { g: 0.45 }); sfx('chime', tRowC, { g: 0.5, p: 0.2 });
  sfx('pop', tSelf, { g: 0.55, p: -0.2 }); sfx('blip', tCode2, { g: 0.5 });
  sfx('pop', tSuper, { g: 0.55, p: 0.2 }); sfx('tick', tCodeOut, { g: 0.45 });
  sfx('pop', tThree, { g: 0.6 }); sfx('pop', tThree2, { g: 0.5, p: -0.2 });
  sfx('chime', tThree3, { g: 0.6, p: 0.2 });

  // 终端板按时刻长高
  for (const [el, keys] of GROW) grow(el, keys);
});
