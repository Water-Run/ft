// 10 七个引擎（r11：z3–z9 不再逐列换站，镜头停在全景；当前列提亮加红框，其余列压暗）：
// z1–z2 年龄加一 → 七列（每集一个引擎）× 四行（这一次怎么改 / 旧值留在哪里 / 记不记日志 / 数据在哪一层）
// z3–z9 每句填满一列：同一次加一，在这个引擎里怎么改（各集原句，FACTS「第 9 稿」与 S07）
// z10–z10c 三行依次横扫：区别在于旧值、日志、磁盘还是内存
// z11 四行收起，换成五个问题的五条横线，七列各点亮一个点
// z12 第一集：一张表三个文件 + 读写的规则 → z13 Redis 读写的是内存里的 27 个字节 → 进程被杀，从磁盘那一份回来
// z14 七列都化成字节，各套一道读写的规则 → z16 镜头拉开，第八列：一个没讲到的引擎，同样五条横线穿过它
// 镜头写定：全程全景（z3–z9 一站不动）；z16 拉远一次露出第八列。
scene('finale', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  const ov = overlay(world);
  const band = h('div', 'world', root);   // 页顶不随镜头动（镜头逐列移动时，章号 · 章名一直在）
  P.crumb(band, s, null, c0 + 0.1);

  const ENG = ['MyISAM', 'InnoDB', 'PostgreSQL', 'SQLite', 'ClickHouse', 'MongoDB', 'Redis'];
  const CUE = ['z3', 'z4', 'z5', 'z6', 'z7', 'z8', 'z9'];
  const X0 = 300, W = 200, G = 12, cx = (i) => X0 + i * (W + G);
  const HY = 130, TOP = 186, BOT = 680;
  const R1 = [190, 404], R2 = [418, 492], R3 = [504, 578], R4 = [590, 664];

  /* ───── z1：年龄加一 ───── */
  const t1 = T('z1');
  const plus = P.txt(world, 960, 330, '年龄 <span style="color:#ff4438">+1</span>', 'nw', 'font-size:200px;font-weight:800;line-height:1;color:#fff');
  plus.style.transformOrigin = '0 0'; plus.style.zIndex = 2; px(plus, 960 - 330, 330);   // 「年龄 +1」约 660 宽，居中
  slam(plus, T('z1', '生日') - 0.1, { from: 1.25 }); sfx('thud', T('z1', '生日'), { g: 0.6 });

  /* ───── z2：七列 × 四行 ───── */
  const t2 = T('z2');
  // 「年龄 +1」缩到左上，作第一行的行名
  to(plus, t2 + 0.1, { x: 120 - (960 - 330), y: R1[0] + 20 - 330, scale: 0.17, duration: 0.8, ease: 'power3.inOut' });
  const rowLab = [['旧值', R2], ['日志', R3], ['数据在', R4]].map(([s_, r]) => P.txt(world, 120, (r[0] + r[1]) / 2 - 20, s_, '', `font-size:34px;font-weight:800;color:${C.dusk10}`));
  rowLab.forEach((e, i) => show(e, t2 + 0.6 + i * 0.1, { x: -16, y: 0 }));
  const heads = [], backs = [];
  const tUp = T('z1', '生日') - 0.7;   // 「生日」前 0.7 秒：七个名字开始升到表头那一行
  ENG.forEach((e, i) => {
    const x = cx(i);
    const fs = e.length > 8 ? 29 : 32;
    const hd = P.txt(world, x, HY, e, 'nw', `width:${W}px;text-align:center;font-size:${fs}px;font-weight:800;color:${i === 6 ? C.redSoft : C.dusk30}`);
    const bk = P.box(world, x, TOP, W, BOT - TOP, `background:${C.dusk9};border-radius:10px`); bk.dataset.name = e + ' 这一列';
    world.insertBefore(bk, world.firstChild.nextSibling);   // 底板压在最下面（在 SVG 叠加层之上、其他内容之下）
    // z1：七个名字先在画面正中一字排开（统一 40px），随「这个系列的七集里」依次亮出；「生日」前升到表头那一行、缩回原字号，给「年龄 +1」让出正中
    const sx = 240 + i * 240 - (x + W / 2), sy = 300, ss = 40 / fs, tN = c0 + 0.1 + i * 0.1;   // r13：章节卡擦出的同时名字就开始亮（原 t1 + 0.1，卡退场后有 0.3 秒只剩章目）
    tl.fromTo(hd, { autoAlpha: 0, x: sx, y: sy + 16, scale: ss }, { autoAlpha: 1, x: sx, y: sy, scale: ss, duration: 0.6, ease: 'power3.out', immediateRender: true }, tN);
    to(hd, tUp + i * 0.02, { x: 0, y: 0, scale: 1, duration: 0.6, ease: 'power2.inOut' });
    wipe(bk, t2 + 0.2 + i * 0.07, { dir: 't', d: 0.6 });   // 底板到 z2 才铺开
    heads.push(hd); backs.push(bk);
  });
  ENG.forEach((e, i) => sfx1('tick', c0 + 0.1 + i * 0.1, { g: 0.22 }));
  sfx('whoosh', tUp, { g: 0.22 });
  sfx('whoosh', t2 + 0.15, { g: 0.4 });
  // 七列各装进一个容器（零尺寸、原点不动；里面全是绝对定位的子元素，坐标不变）：z3–z9 逐列给一站时，整列一起压暗或隐去。
  // 隐去用的是容器的不透明度（不是盖一块板），所以工具按 DOM 判断的「可见」与观众所见一致
  const cols = ENG.map(() => { const c = h('div', 'col', world); c.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0'; return c; });
  // 各行的横线（行与行之间的分隔，细而暗）：按列切成七段，跟着列一起显隐；七段依次从左到右刷出，合起来仍是一次横扫
  [R2, R3, R4].forEach((r, k) => cols.forEach((c, i) => { const sw = W + (i < 6 ? G : 0); wipe(P.box(c, cx(i), r[0] - 9, sw, 2, `background:${C.dusk90}`), t2 + 0.6 + k * 0.08 + i * 0.6 * (W + G) / 1472, { dir: 'l', d: sw / 1472 * 0.6 }); }));

  // 一列里的四样东西：按句子的进度依次出现
  const cell = (i, r, html, cls = 'dark', fs = 30) => { const e = P.blk(world, cls, cx(i) + 14, r[0] + 6, W - 28, r[1] - r[0] - 12, html, fs); e.style.whiteSpace = 'normal'; e.style.lineHeight = '1.12'; return e; };
  const lit = (i) => {   // 轮到这一列：列名点亮、底板加亮
    const t = T(CUE[i]);
    tl.fromTo(heads[i], { color: i === 6 ? C.redSoft : C.dusk30 }, { color: i === 6 ? C.red : C.white, duration: 0.3, immediateRender: false }, t - 0.15);
    tl.fromTo(backs[i], { backgroundColor: C.dusk9 }, { backgroundColor: C.dusk, duration: 0.4, immediateRender: false }, t - 0.15);
    sfx('blip', t - 0.1, { g: 0.35 });
    return t;
  };
  const ROW = { old: [], log: [], where: [] };
  const GONE = [];   // 飞进日志后就消失的副本（vanish）：按行压暗时跳过它们——给已隐藏的元素再补一条不透明度补间，「直接跳」与「顺着播」的画面会不一致
  const facts = (i, old, log, where, tEnd) => {
    const keep = !/^不/.test(old);
    const a = cell(i, R2, old, keep ? 'dark' : 'ghost', old.length > 4 ? 27 : 30);
    const b = cell(i, R3, log, /^不/.test(log) ? 'ghost' : 'dark', log.length > 7 ? 23 : log.length > 5 ? 26 : 30);   // 「AOF（默认关）」「redo · undo」缩到 23px：整格一行排下，不折行
    const c = cell(i, R4, where, i === 6 ? 'red' : 'dark', 32);
    [a, b, c].forEach((e, k) => show(e, tEnd - 1.2 + k * 0.15, { y: 12, d: 0.4 }));
    ROW.old.push(a); ROW.log.push(b); ROW.where.push(c);
  };
  const box = (x, y, w, hh, html, cls = 'dark', fs = 34) => P.blk(world, cls, x, y, w, hh, html, fs);
  const mid = (i) => cx(i) + W / 2;
  // 「七个引擎的做法各不相同」：七列各自的年龄（一行字节、一个值、一页、一整列、一项、内存里的值）在 z2 就从左到右到场，
  // 不先摆一排空列等旁白；轮到某一列时，旁白只推动那一列已经在场的对象
  const tIn = (i) => t2 + 0.65 + i * 0.15;   // 七列从左到右依次到场（间隔 0.15 秒），完整的表在镜头动身前能停 1.4 秒
  ENG.forEach((_, i) => sfx1('tick', tIn(i), { g: 0.2 }));

  /* MyISAM：新的一行写回原处，文件里只变了一个字节（定长行 16 字节，年龄是最后一个字节，见 FACTS「第 9 稿」画面 · z3） */
  {
    const i = 0, x = cx(i);
    const cells = [];
    for (let k = 0; k < 16; k++) {
      const c = P.box(world, x + 21 + (k % 4) * 39, 206 + Math.floor(k / 4) * 39, 34, 34, `background:${k === 15 ? C.dusk50 : C.dusk70};border-radius:4px`);
      c.dataset.name = 'MyISAM 一行的字节'; cells.push(c);
    }
    cells.forEach((c, k) => show(c, tIn(i) + k * 0.015, { y: 10, d: 0.3 }));
    const lab = P.txt(world, x + 21, 372, '一行 16 字节', 'nw', `font-size:24px;color:${C.dusk30}`); show(lab, tIn(i) + 0.2, { y: 8 });
    lit(i);
    // 「新的一行」：这一行轻轻一跳
    const tRow = T('z3', '新的一行') - 0.05;
    tl.fromTo(cells, { y: 0 }, { y: -8, duration: 0.16, ease: 'power2.out', immediateRender: false }, tRow); tl.to(cells, { y: 0, duration: 0.24, ease: 'power2.inOut' }, tRow + 0.16);
    sfx1('tick', tRow, { g: 0.3 });
    // 新的一行写回原处：16 个字节在原位逐个重写一遍（扫过时闪白），最后一个写成新的年龄
    const tw = T('z3', '写回原处') - 0.3;
    cells.forEach((c, k) => {
      const base = k === 15 ? C.dusk50 : C.dusk70, tk = tw + k * 0.05;
      tl.fromTo(c, { backgroundColor: base }, { backgroundColor: C.white, duration: 0.08, ease: 'none', immediateRender: false }, tk);
      tl.fromTo(c, { backgroundColor: C.white }, { backgroundColor: k === 15 ? C.red : base, duration: 0.3, immediateRender: false }, tk + 0.1);
    });
    for (let k = 0; k < 4; k++) sfx1('tick', tw + k * 0.2, { g: 0.22 });
    // 文件里只变了一个字节：没变的 15 个退暗，变了的那个留红（不另写一行字复述字幕）
    const tOne = T('z3', '一个字节') - 0.1;
    tl.fromTo(cells.slice(0, 15), { opacity: 1 }, { opacity: 0.4, duration: 0.4, immediateRender: false }, tOne);
    tl.fromTo(cells[15], { scale: 1 }, { scale: 1.2, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, tOne);
    sfx('tick', tOne + 0.1, { g: 0.5 });
    facts(i, '不留', '不记', '磁盘', Tend('z3'));
  }
  /* InnoDB：先把 42 记进 undo 日志，再在原处写上 43 */
  {
    const i = 1, x = cx(i);
    lit(i);
    const age = box(x + 40, 204, 120, 66, '42', 'dark', 40); show(age, tIn(i), { y: 12 });
    const undo = box(x + 30, 322, 140, 62, 'undo', 'ghost', 28); show(undo, tIn(i) + 0.15, { y: 12 });
    // 「先把 42」：42 轻轻一跳
    const tHop = T('z4', '42') - 0.05;
    tl.fromTo(age, { scale: 1 }, { scale: 1.1, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, tHop); sfx1('tick', tHop, { g: 0.3 });
    const cp = box(x + 40, 204, 120, 66, '42', 'dark', 40); cp.dataset.overlapOk = '';
    const tu = T('z4', 'undo') - 0.3;
    fromTo(cp, tu, { autoAlpha: 0, y: 0 }, { autoAlpha: 1, duration: 0.1 });
    to(cp, tu + 0.1, { y: 112, scale: 0.7, duration: 0.55, ease: 'power2.inOut' });
    vanish(cp, tu + 0.66); GONE.push(cp);
    keyed(undo).at(tu + 0.65, { html: '<span style="font-size:22px;color:#b9c2c6;margin-right:10px">undo</span>42', cls: 'blk dark' });
    keyed(age).at(T('z4', '43'), { html: '43', cls: 'blk red' }); sfx('pop', T('z4', '43'), { g: 0.5 });
    facts(i, 'undo 日志', 'redo · undo', '磁盘', Tend('z4'));
  }
  /* PostgreSQL：不覆盖原来那一行，另写一个新版本 */
  {
    const i = 2, x = cx(i);
    lit(i);
    const v1 = box(x + 40, 204, 120, 66, '42', 'dark', 40); show(v1, tIn(i), { y: 12 });
    const v2 = box(x + 40, 308, 120, 66, '43', 'red', 40);
    const tw = T('z5', '另写') - 0.1;   // 「另写」一出口，新版本就写下来；标签跟着它一起到，不等到句尾
    slide(v2, tw, { y: -40, d: 0.5 });
    const vl = P.txt(world, x + 40, 384, '新版本', 'nw', `font-size:24px;color:${C.dusk30}`); show(vl, tw + 0.25, { y: 8, d: 0.35 });
    tl.fromTo(v1, { opacity: 1 }, { opacity: 0.55, duration: 0.3, immediateRender: false }, tw);
    tl.fromTo(v1, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, T('z5', '不覆盖') - 0.05);   // 「不覆盖」：原来那一行轻轻一跳，还在原处
    sfx1('tick', T('z5', '不覆盖') - 0.05, { g: 0.3 }); sfx('pop', tw + 0.1, { g: 0.5 });
    facts(i, '留在表里', 'WAL', '磁盘', Tend('z5'));
  }
  /* SQLite：先把那一页原样抄进回滚日志，再改主文件 */
  {
    const i = 3, x = cx(i);
    lit(i);
    const page = box(x + 30, 200, 140, 84, '<span style="font-size:22px;color:#b9c2c6;display:block">页</span>42', 'dark', 36);
    page.style.flexDirection = 'column'; page.style.lineHeight = '1.1'; show(page, tIn(i), { y: 12 });
    const jr = box(x + 20, 318, 160, 66, '回滚日志', 'ghost', 26); show(jr, tIn(i) + 0.15, { y: 12 });
    // 「先把那一页」：那一页轻轻一跳
    const tHop = T('z6', '那一页') - 0.05;
    tl.fromTo(page, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, tHop); sfx1('tick', tHop, { g: 0.3 });
    const cp = box(x + 30, 200, 140, 84, '<span style="font-size:22px;color:#b9c2c6;display:block">页</span>42', 'dark', 36); cp.style.flexDirection = 'column'; cp.style.lineHeight = '1.1'; cp.dataset.overlapOk = '';   // 原样抄：整页连页号一起飞进回滚日志
    const tc = T('z6', '原样抄进') - 0.1;
    fromTo(cp, tc, { autoAlpha: 0, y: 0 }, { autoAlpha: 1, duration: 0.1 });
    to(cp, tc + 0.1, { y: 112, scale: 0.6, duration: 0.55, ease: 'power2.inOut' });
    vanish(cp, tc + 0.66); GONE.push(cp);
    keyed(jr).at(tc + 0.65, { html: '<span style="font-size:20px;color:#b9c2c6;display:block">回滚日志</span>页 42', cls: 'blk dark' });
    jr.style.flexDirection = 'column'; jr.style.lineHeight = '1.15';
    keyed(page).at(T('z6', '改主文件'), { html: '<span style="font-size:22px;color:#091a23;display:block">页</span>43', cls: 'blk red' }); sfx('pop', T('z6', '改主文件'), { g: 0.5 });
    facts(i, '回滚日志', '回滚日志', '磁盘', Tend('z6'));
  }
  /* ClickHouse：为了改一个字节，把一亿个年龄整列重写 */
  {
    const i = 4, x = cx(i);
    lit(i);
    const N = 18, colA = [], colB = [];
    for (let k = 0; k < N; k++) {
      colA.push(P.box(world, x + 30, 204 + k * 9, 60, 6, `background:${k === 9 ? C.dusk30 : C.dusk70}`));
      colB.push(P.box(world, x + 110, 204 + k * 9, 60, 6, `background:${C.red}`));
    }
    colA.forEach((c, k) => show(c, tIn(i) + k * 0.012, { y: 0, x: -8, d: 0.25 }));
    // 「为了改一个字节」：要改的那一个字节先标红、跳一下；整列重写后旧列退暗，它退回原色
    const tByte = T('z7', '一个字节') - 0.05;
    tl.fromTo(colA[9], { backgroundColor: C.dusk30 }, { backgroundColor: C.red, duration: 0.25, immediateRender: false }, tByte);
    tl.fromTo(colA[9], { scale: 1 }, { scale: 1.6, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, tByte);
    sfx1('tick', tByte, { g: 0.3 });
    const la = P.txt(world, x + 22, 372, '一亿个年龄', 'nw', `font-size:24px;color:${C.dusk30}`); show(la, T('z7', '一亿个') - 0.1, { y: 8 });
    const tr_ = T('z7', '整列重写') - 0.2;
    colB.forEach((c, k) => appear(c, tr_ + k * 0.03));
    tl.fromTo(colA, { opacity: 1 }, { opacity: 0.4, duration: 0.4, immediateRender: false }, tr_ + 0.6);
    tl.to(colA[9], { backgroundColor: C.dusk30, duration: 0.4 }, tr_ + 0.6);
    for (let k = 0; k < 6; k++) sfx1('tick', tr_ + k * 0.11, { g: 0.3 });
    facts(i, '旧片段', '不记', '磁盘', Tend('z7'));
  }
  /* MongoDB：不擦掉 42，在那一项上挂一个新版本 */
  let chainArrow;   // 箭头在 SVG 叠加层里，进不了列容器：逐列站时单独跟着第五列改不透明度
  {
    const i = 5, x = cx(i);
    lit(i);
    const v1 = box(x + 40, 204, 120, 66, '42', 'dark', 40); show(v1, tIn(i), { y: 12 });
    const chain = chainArrow = P.line(ov, `M ${x + 100} 272 L ${x + 100} 308`, 'red', { w: 4, arrow: true });
    const v2 = box(x + 40, 308, 120, 66, '43', 'red', 40);
    const ta = T('z8', '在那一项上') - 0.1, tv = T('z8', '挂') - 0.1;   // 「在那一项上」先画出往下的箭头，「挂」字出口时新版本挂上去
    arrowIn(chain, ta, 0.5); slide(v2, tv, { y: -24, d: 0.45 }); sfx('pop', tv + 0.1, { g: 0.5 });
    const cl = P.txt(world, x + 40, 384, '更新链', 'nw', `font-size:24px;color:${C.dusk30}`); show(cl, tv + 0.25, { y: 8, d: 0.35 });
    tl.fromTo(v1, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, T('z8', '不擦掉') - 0.05);   // 「不擦掉」：42 轻轻一跳，还在原处
    sfx1('tick', T('z8', '不擦掉') - 0.05, { g: 0.3 });
    facts(i, '更新链', '日志', '磁盘', Tend('z8'));
  }
  /* Redis：在内存里，直接把 42 覆盖成 43 */
  let rAge;
  {
    const i = 6, x = cx(i);
    lit(i);
    rAge = box(x + 30, 236, 140, 96, '42', 'line', 64); show(rAge, tIn(i), { y: 12 });
    const tov = T('z9', '覆盖成');
    keyed(rAge).at(tov + 0.15, { html: '43', cls: 'blk red' });
    tl.fromTo(rAge, { scale: 1.12 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }, tov + 0.15);
    sfx('thud', tov + 0.15, { g: 0.55 });
    const ml = P.txt(world, x + 30, 344, '内存里原地覆盖', 'nw', `font-size:22px;color:${C.redSoft}`); show(ml, T('z9', '内存'), { y: 8 });
    facts(i, '不留', 'AOF（默认关）', '内存', Tend('z9'));
  }

  // 七个引擎的内容都建好了：按位置把 world 的直接子元素归入各列的容器（行名与叠加层不动）。
  // 之后（z10 起）新建的东西不再进容器；站点段结束时各容器的不透明度都已回到 1
  const colOf = (e) => { const x = parseFloat(e.style.left), y = parseFloat(e.style.top); if (!(y >= HY - 20 && y < BOT + 20)) return -1; const i = Math.floor((x - X0 + 1) / (W + G)); return i >= 0 && i < 7 ? i : -1; };
  [...world.children].forEach((e) => { if (e === ov || e === plus || rowLab.includes(e) || cols.includes(e)) return; const i = colOf(e); if (i >= 0) cols[i].appendChild(e); });

  /* ───── z10–z10c：三行依次横扫 ───── */
  const rail = (r, t, red) => {
    const e = P.box(world, 110, r[0], 7 * (W + G) - G + X0 - 110 + 10, r[1] - r[0] + 2, `background:${red ? 'rgba(255,68,56,0.16)' : 'rgba(128,219,255,0.10)'};border-radius:8px`);
    e.dataset.overlapOk = ''; world.appendChild(e);   // 行带压在列之上：整行（底板与格子）一起染上薄薄一层红，横扫才看得见
    wipe(e, t, { dir: 'l', d: 0.7 }); sfx('whoosh', t, { g: 0.3 });
    return e;
  };
  const ra = rail(R2, T('z10', '旧的') - 0.2, true);
  ROW.old.forEach((e, i) => tl.fromTo(e, { scale: 1 }, { scale: 1.08, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, T('z10', '留不留') + i * 0.06));
  const rb = rail(R3, T('z10b') - 0.1, true);
  to(ra, T('z10b') - 0.1, { opacity: 0.35, duration: 0.4 });
  const rc = rail(R4, T('z10c') - 0.1, true);
  to(rb, T('z10c') - 0.1, { opacity: 0.35, duration: 0.4 });
  tl.fromTo(ROW.where[6], { scale: 1 }, { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, immediateRender: false }, T('z10c', '内存'));
  sfx('pop', T('z10c', '内存'), { g: 0.5 });
  // 讲到哪一行，哪一行亮着，其余三行压暗（与 z3–z9 的按列压暗同一套画法；行带仍是薄薄一层红）。列底板与列名不参与
  const rowEls = [R1, R2, R3, R4].map((r) => { const els = []; cols.forEach((c) => [...c.children].forEach((e) => { if (backs.includes(e) || heads.includes(e) || GONE.includes(e)) return; const y = parseFloat(e.style.top); if (y >= r[0] - 12 && y < r[1] + 2) els.push(e); })); return els; });
  const rowSpot = (j, t) => [...rowEls, [plus, ...rowLab]].forEach((els, i) => els.forEach((e) => to(e, t, { opacity: i === j ? 1 : 0.3, duration: 0.4 })));
  rowSpot(1, T('z10', '留不留') - 0.3);   // 行带先扫到这一行，说到后半句时其余三行才退暗
  rowSpot(2, T('z10b') - 0.1);
  rowSpot(3, T('z10c', '还是') - 0.1);

  /* ───── z11：同样的五个问题 ───── */
  const t11 = T('z11') - 0.2;
  // 四行的内容收起，行名换成五个问题；每个问题一条横线穿过七列，每列一个点
  const gone = [...world.querySelectorAll('.blk'), ...world.querySelectorAll('svg.ov path'), ra, rb, rc, ...rowLab];
  const Q = ['数据怎么放', '怎么找', '改和删', '怎么并发', '出错怎么办'];
  const QY = [300, 392, 484, 576, 668];
  const allBits = [];
  world.querySelectorAll('.abs').forEach((e) => { if (e !== plus && !heads.includes(e) && !backs.includes(e) && (e.parentElement === world || cols.includes(e.parentElement)) && parseFloat(e.style.top) >= R1[0] - 2 && parseFloat(e.style.top) < BOT) allBits.push(e); });
  [...new Set([...gone, ...allBits])].forEach((e, k) => hide(e, t11 + (k % 8) * 0.02, { y: 0, d: 0.35 }));
  to(plus, t11, { autoAlpha: 0, duration: 0.35 });   // 「年龄 +1」自己带着位移，淡出时不动位置
  const qLab = Q.map((q, k) => P.txt(world, 104, QY[k] - 22, q, '', `font-size:32px;font-weight:800;color:${C.dusk10}`));
  const qLine = QY.map((y) => P.box(world, X0 - 10, y - 1, 7 * (W + G), 3, `background:${C.dusk90}`));
  qLine.forEach((l) => { l.dataset.name = '五个问题的横线'; });
  const dots = [];
  QY.forEach((y, k) => {
    show(qLab[k], t11 + 0.4 + k * 0.1, { x: -20, y: 0 });
    wipe(qLine[k], t11 + 0.45 + k * 0.1, { dir: 'l', d: 0.8 });
    ENG.forEach((_, i) => {
      const d = P.box(world, mid(i) - 11, y - 11, 22, 22, `background:${i === 6 ? C.red : C.dusk30};border-radius:50%`);   // 22px：缩略图里也看得见一个点
      dots.push(d); show(d, T('z11', '回答') + i * 0.13 + k * 0.02, { y: 0, s: 0.2, d: 0.3 });   // 「七个引擎回答的」：七列各放下五个点
    });
  });
  // 「同样的五个问题」：五个问题各跳一下
  QY.forEach((y, k) => tl.fromTo(dots.slice(k * 7, k * 7 + 7), { scale: 1 }, { scale: 1.35, duration: 0.16, yoyo: true, repeat: 1, immediateRender: false }, T('z11', '五个问题') + k * 0.12));
  QY.forEach((y, k) => {   // 同一拍里这一问的横线加粗提亮：点在线上跳，线自己亮一下；随后回到原来的细线（z13 起字节格与十六进制文本要压在它上面，不能一直亮着）
    const tq = T('z11', '五个问题') + k * 0.12;
    to(qLine[k], tq, { height: 5, y: -1, backgroundColor: C.dusk30, duration: 0.3, ease: 'power2.out' });
    to(qLine[k], tq + 0.75, { height: 3, y: 0, backgroundColor: C.dusk90, duration: 0.5, ease: 'power2.inOut' });
  });
  // 之后按列压暗（z12 讲第一集、z13 讲 Redis）：列容器连同这一列的五个点一起压。与 z3–z9 同一套三步收紧：先退到七成，主要变化发生时退一档，结论落定时退到三成
  // skip：正被字节格盖住的圆点不参与（它们由字节那一段单独收起与放回）
  const colSpot = (j, t, near, far, skip = []) => {
    cols.forEach((c, i) => to(c, t, { opacity: i === j ? 1 : Math.abs(i - j) === 1 ? near : far, duration: 0.45 }));
    dots.forEach((d, n) => { if (!skip.includes(d)) to(d, t, { opacity: n % 7 === j ? 1 : Math.abs(n % 7 - j) === 1 ? near : far, duration: 0.45 }); });
  };
  const dUnder = dots.slice(0, 14), dCol6 = [dots[6], dots[13]];   // 第一、二个问题 × 七列的圆点：列 6 在 z13 就被字节盖上，列 0–5 到 z14 摊开成字节时盖上
  sfx('chime', T('z11', '五个问题'), { g: 0.35 });

  /* ───── z12：第一集，一张表三个文件 + 读写的规则 ───── */
  const t12 = T('z12');
  colSpot(0, t12 - 0.1, 0.7, 0.7);   // 讲第一集：其余六列先退到七成（与 z3–z9 的按列压暗同一套画法）
  const files = ['.frm', '.MYD', '.MYI'].map((f, k) => box(cx(0) + 30, 200 + k * 72, 140, 60, f, k === 1 ? 'red' : 'dark', 30));
  files.forEach((f) => f.classList.add('mono'));
  files.forEach((f, k) => slide(f, t12 + 0.1 + k * 0.6, { y: -20, d: 0.4 }));   // 三个文件分三步出来（原来挤在 0.3 秒里）
  colSpot(0, t12 + 1.7, 0.6, 0.45);   // 三个文件落定：再退一档
  const ep1 = P.txt(world, cx(0) + 12, 424, '第一集的三个文件', 'nw', `font-size:22px;color:${C.dusk30}`); show(ep1, t12 + 1.7, { y: 8 });   // 第三个文件落定时标签出来；到「规则」时它要让位给「+ 读写的规则」，只停 3.2 秒（F04 下限 3.1 秒）
  const rule1 = P.box(world, cx(0) + 16, 190, W - 32, 226, `border:5px solid ${C.red};border-radius:10px`); rule1.dataset.overlapOk = ''; rule1.dataset.name = '读写的规则';
  const ruleT = P.txt(world, cx(0) + 22, 432, '+ 读写的规则', 'nw', `font-size:26px;font-weight:800;color:${C.redSoft}`);
  // 「这些文件」：三个文件依次跳一下
  files.forEach((f, k) => tl.fromTo(f, { scale: 1 }, { scale: 1.1, duration: 0.18, yoyo: true, repeat: 1, immediateRender: false }, T('z12b', '这些文件') + k * 0.2));
  hide(ep1, T('z12b', '规则') - 0.2, { y: 0, d: 0.3 });   // 同一处只留一行字：红框一到，「三个文件」让位给「+ 读写的规则」
  wipe(rule1, T('z12b', '定下') - 0.15, { dir: 't', d: 0.6 }); show(ruleT, T('z12b', '规则'), { y: 8 });   // 「定下」时红框先围上去，「规则」时字出来
  colSpot(0, T('z12b', '定下') - 0.15, 0.55, 0.3);   // 「读写的规则」围上去：退到最暗
  sfx('tick', T('z12b', '规则'), { g: 0.5 });

  /* ───── z13：Redis 读写的，是内存里的 27 个字节；进程被杀，靠磁盘那一份 ───── */
  const t13 = T('z13');
  colSpot(6, t13 - 0.1, 0.7, 0.7);   // 讲 Redis：其余六列先退到七成
  const LPB = P.LP();
  const bx = cx(6) + 8, by = 196, bw = 44, bh = 36;
  const bytes = LPB.map((b, k) => { const e = P.txt(world, bx + (k % 4) * (bw + 4), by + Math.floor(k / 4) * (bh + 4), b, 'mono', `width:${bw}px;height:${bh}px;line-height:${bh}px;text-align:center;font-size:25px;font-weight:600;border-radius:4px;background:${b === '2a' ? C.red : C.dusk90};color:${b === '2a' ? C.midnight : C.dusk10}`); return e; });
  bytes.forEach((e, k) => appear(e, t13 + 0.1 + k * 0.06));   // 27 个字节跟着「是内存里的字节」一个个摆出来（原来 0.8 秒摆完，之后要停 2.7 秒）
  for (let k = 0; k < 6; k++) sfx1('tick', t13 + 0.1 + k * 0.3, { g: 0.25 });
  colSpot(6, t13 + 1.75, 0.6, 0.45, dCol6);   // 27 个字节摆满：再退一档（被字节盖住的两个圆点不参与）
  const bl = P.txt(world, cx(6) + 8, 504, '内存里的 27 字节', 'nw', `font-size:22px;color:${C.redSoft}`); show(bl, T('z13', '内存里') - 0.5, { y: 8 });   // 比「内存里」早半秒：到进程被杀时它要让位给 dump.rdb，只停 3.1 秒（F04 下限 2.9 秒）；y=504：放在第三个问题线（484）与第四个（576）之间，不压第三个问题的红点
  const tK = T('z13b', '被杀');
  tl.fromTo(bytes, { opacity: 1 }, { opacity: 0.12, duration: 0.35, ease: 'power2.in', immediateRender: false }, tK);
  hide(bl, tK, { y: 0, d: 0.3 }); sfx('error', tK, { g: 0.4 });
  colSpot(6, tK, 0.55, 0.3, dCol6);   // 进程被杀：退到最暗
  const rdbChip = P.txt(world, cx(6) + 14, 504, 'dump.rdb', 'mono', `font-size:24px;font-weight:600;background:${C.dusk90};color:${C.dusk10};padding:4px 12px;border-radius:6px`);
  const tBack = T('z13c', '磁盘上');   // 锚在「磁盘上」：字节在这三个字里回来。试过提前到「仍是」，反而在它之后留出 3.05 秒的静止，已撤回
  slide(rdbChip, tBack - 0.2, { y: 20, d: 0.4 });
  bytes.slice().reverse().forEach((e, k) => tl.to(e, { opacity: 1, duration: 0.15, ease: 'none' }, tBack + 0.2 + k * 0.025));
  // 字节格盖在第一、二个问题的圆点上，格与格之间只有 4–6px 的缝，圆点会从缝里露出一道亮条（像凭空多了个加号）：
  // 字节在场时把这两行的圆点收起来；字节退到后面（进程被杀、z16 拉开）时再让它们回到眼前
  // （dUnder、dCol6 已在 z11 之后定义）
  tl.to(dCol6, { opacity: 0, duration: 0.2, ease: 'none' }, t13 + 0.35);
  tl.to(dCol6, { opacity: 1, duration: 0.35, ease: 'power2.in' }, tK);
  tl.to(dCol6, { opacity: 0, duration: 0.12, ease: 'none' }, tBack + 0.15);
  const upA = P.line(ov, `M ${cx(6) + W + 6} 502 L ${cx(6) + W + 6} 204`, 'red', { w: 3, arrow: true });
  arrowIn(upA, tBack + 0.1, 0.6); sfx('riser', tBack, { g: 0.35 });
  colSpot(6, tBack, 0.7, 0.7, dCol6);   // 「靠的仍是磁盘上的那一份」：前六列亮回来一档（它们的数据也在磁盘上），z14 再全部回到眼前

  /* ───── z14：都是字节，以及读写这些字节的规则 ───── */
  const t14 = T('z14');
  cols.forEach((c) => to(c, t14, { opacity: 1, duration: 0.4 })); dots.forEach((d) => { if (!dUnder.includes(d)) to(d, t14, { opacity: 1, duration: 0.4 }); });   // 七列都回到眼前（被字节盖住的两行圆点先不回来）
  tl.to(dUnder.filter((d) => !dCol6.includes(d)), { opacity: 0, duration: 0.2, ease: 'none' }, t14 + 0.1);   // 摊开的字节盖上来之前，这两行的圆点先收起来
  [rdbChip, upA].forEach((e) => hide(e, t14 - 0.1, { y: 0, d: 0.3 }));
  hide(ruleT, t14 - 0.1, { y: 0, d: 0.3 });
  files.forEach((f) => exit(f, t14 - 0.05, { y: -10, d: 0.3 }));
  const rules = [rule1], z14bits = [];
  for (let i = 0; i < 6; i++) {
    const x = cx(i);
    const tt = t14 + 0.12 + i * 0.3;   // 文件一收就摊开成字节，不留空框；六列一列一列摊开（原来 0.6 秒全出，之后要空等红框）
    const n = i === 4 ? 28 : 24;
    for (let k = 0; k < n; k++) {
      const c = P.box(world, x + 22 + (k % 4) * 40, 196 + Math.floor(k / 4) * 36, 34, 30, `background:${(k * 7 + i * 3) % 11 === 0 ? C.dusk50 : C.dusk70};border-radius:3px`);
      c.dataset.name = '字节'; z14bits.push(c); appear(c, tt + k * 0.012);
    }
    if (i > 0) { const r = P.box(world, x + 12, 190, W - 24, 266, `border:5px solid ${C.red};border-radius:10px`); r.dataset.overlapOk = ''; r.dataset.name = '读写的规则'; rules.push(r); wipe(r, T('z14', '以及') + (i - 1) * 0.4, { dir: 't', d: 0.45 }); }   // 「以及读写这些字节的规则」：五道红框逐列围上去（原来 0.4 秒内一起出来）
  }
  // 第一列的框跟着放大到同样大小；Redis 一列也套上一道
  to(rule1, t14, { height: 266, left: cx(0) + 12, width: W - 24, duration: 0.4 });
  const r7 = P.box(world, cx(6) + 2, 184, W - 4, 296, `border:5px solid ${C.red};border-radius:10px`); r7.dataset.overlapOk = ''; r7.dataset.name = '读写的规则';
  wipe(r7, T('z14', '以及') + 5 * 0.4, { dir: 't', d: 0.45 });   // Redis 那一道最后围上
  sfx('thud', T('z14', '规则'), { g: 0.5 });
  heads.forEach((hd, i) => tl.to(hd, { color: i === 6 ? C.red : C.white, duration: 0.3 }, t14));

  /* ───── z16：第八列：一个没讲到的引擎，同样五条横线穿过它 ───── */
  const t16 = T('z16');
  const x8 = cx(7);
  const h8 = P.txt(world, x8, HY, '？', 'nw', `width:${W}px;text-align:center;font-size:40px;font-weight:800;color:${C.dusk30}`);
  const b8 = P.box(world, x8, TOP, W, BOT - TOP, `border:3px dashed ${C.dusk70};border-radius:10px`); b8.dataset.name = '没讲到的引擎';
  const q8 = P.txt(world, x8, 192, '?', 'nw', `width:${W}px;text-align:center;font-size:80px;font-weight:800;line-height:1;color:${C.dusk50}`);   // 问号放在第八列的顶上（别的列放字节的位置），不压五条问题线
  const d8 = QY.map((y) => P.box(world, x8 + W / 2 - 10, y - 10, 20, 20, `border:3px solid ${C.dusk30};border-radius:50%`));
  const tOut = t16 - 0.1;
  tl.to([...z14bits, ...bytes], { opacity: 0.35, duration: 0.6, ease: 'power1.inOut' }, tOut + 0.4);   // 镜头拉远时七列的字节退到后面，五条横线与第八列走到前面
  tl.to([...rules, r7], { opacity: 0.5, duration: 0.6, ease: 'power1.inOut' }, tOut + 0.4);
  tl.to(dUnder, { opacity: 1, duration: 0.6, ease: 'power1.inOut' }, tOut + 0.4);   // 字节退到后面：五个问题的圆点全部回到眼前
  wipe(b8, tOut + 0.6, { dir: 't', d: 0.7 }); show(h8, tOut + 0.8, { y: 14 }); slam(q8, tOut + 1.2, { from: 1.4 });
  qLine.forEach((l, k) => to(l, tOut + 0.6 + k * 0.05, { width: 8 * (W + G), duration: 0.6, ease: 'power2.out' }));
  // 读到哪一问，哪一问的横线就加粗变红，穿过八列。横线与圆点保持在字节格之下（字节在场时格与十六进制文本压在它们上面，与 r10 一致）；z16 字节退到 0.35 之后红线从格后透出来。
  // （试过把横线与圆点提到最上层：z16 第一条红线会把 Redis 列的「61 6d 65 05」整行盖住，z13、z14 的细线也会从十六进制数字上划过，已撤回）
  d8.forEach((d, k) => show(d, T('z16', '五个问题') + k * 0.1, { y: 0, s: 0.3, d: 0.3 }));
  qLab.forEach((q, k) => tl.to(q, { color: C.white, duration: 0.3 }, T('z16', '五个问题') + k * 0.1));
  sfx('chime', T('z16', '五个问题'), { g: 0.4 });
  // 收尾的停留：一个红色的读取框沿第八列的五个问题逐个往下走（「从这五个问题读起」），走完后第八列的虚框转红，画面再缓缓压暗交给片尾
  const tRead = T('z16', '五个问题') + 0.35, stepR = 0.75;   // 「读起」一出口就开始走（r10 是等这句说完才走，结尾多出近 1.5 秒空档）
  const cursor = P.box(world, x8 + 14, QY[0] - 26, W - 28, 52, `border:3px solid ${C.red};border-radius:8px`); cursor.dataset.overlapOk = ''; cursor.dataset.name = '读取框';
  fromTo(cursor, tRead, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
  QY.forEach((y, k) => {
    if (k) to(cursor, tRead + k * stepR, { y: y - QY[0], duration: 0.35, ease: 'power2.inOut' });
    tl.fromTo(d8[k], { backgroundColor: 'rgba(255,68,56,0)', borderColor: C.dusk30 }, { backgroundColor: C.red, borderColor: C.red, duration: 0.25, immediateRender: false }, tRead + k * stepR + 0.2);
    tl.fromTo(qLab[k], { color: C.white }, { color: C.redSoft, duration: 0.2, immediateRender: false }, tRead + k * stepR + 0.2);
    tl.to(qLab[k], { color: C.white, duration: 0.3 }, tRead + (k + 1) * stepR + 0.1);
    to(qLine[k], tRead + k * stepR + 0.2, { height: 18, y: -8.5, backgroundColor: C.red, duration: 0.3, ease: 'power2.out' });   // 这一问的线加粗变红，穿过八列
    sfx1('tick', tRead + k * stepR + 0.2, { g: 0.3 });
  });
  const tDone = tRead + 5 * stepR + 0.2;
  hide(cursor, tDone, { y: 0, d: 0.3 });
  tl.fromTo(b8, { borderColor: C.dusk70 }, { borderColor: C.red, duration: 0.5, immediateRender: false }, tDone);
  tl.fromTo(q8, { color: C.dusk50 }, { color: C.redSoft, duration: 0.5, immediateRender: false }, tDone);
  const tFade = tDone + 0.6;   // 第八列转红后 0.6 秒就开始缓缓退后，一直退到场景结束前 0.4 秒（原来停 1.5 秒再退 1.8 秒，画面有 3.5 秒不动）
  to(world, tFade, { opacity: 0.55, duration: s.end - 0.4 - tFade, ease: 'power1.in' });

  world.appendChild(ov);   // 线条压在底板与方块之上

  /* ───── 镜头 ───── */
  // 全程停在全景：z3–z9 不再逐列换站（镜头一站不动，靠「当前列提亮 + 红框、其余列压暗」指认）；z16 拉远一次，第八列入画
  const tFull = Tend('z9') - 0.1;
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tOut, { x: 1062, y: 548, z: 0.9 }, 1.6, { ease: 'power2.inOut', g: 0.35 }],
  ]);

  /* ───── z3–z9：当前列提亮、加红框，其余列压暗 ───── */
  const tS0 = T('z3') - 0.9;
  const colA = (i, j) => (i === j ? 1 : Math.abs(i - j) === 1 ? 0.55 : 0.3);   // 当前列不压，左右各一列压暗一半，更远的压到三成
  const frame = P.box(world, cx(0) - 5, HY - 10, W + 10, BOT - HY + 20, `border:3px solid ${C.red};border-radius:12px`); frame.dataset.overlapOk = ''; frame.dataset.name = '当前这一列';
  gsap.set(frame, { autoAlpha: 0 });
  // 聚光分三步收紧（一步到位的话，每句后半段画面要停 3–4 秒）：轮到这一列时其余列先退到七成；这一列的主要变化发生时再退一档；三条结论落定时退到最暗
  const MID = ['写回原处', 'undo', '另写', '原样抄进', '把一亿个', '在那一项上', '覆盖成'];   // 每句里「变化发生」的那个词
  const stage = (j, t, lv) => { cols.forEach((c, i) => to(c, t, { opacity: lv(i, j), duration: 0.45 })); to(chainArrow, t, { opacity: lv(5, j), duration: 0.45 }); };
  CUE.forEach((id, j) => {
    const ts = j ? Tend(CUE[j - 1]) - 0.05 : tS0;
    const tMid = j === 5 ? T(id, MID[j]) + 0.45 : T(id, MID[j]) - 0.25, tEnd = Math.max(Tend(id) - 1.2, tMid + 0.5);   // 第五列的箭头在「在那一项上」画出（0.5 秒）：这一步等它画完再压暗，不与它同时改同一个不透明度
    stage(j, ts, (i, k) => (i === k ? 1 : 0.7));
    stage(j, tMid, (i, k) => (i === k ? 1 : Math.abs(i - k) === 1 ? 0.6 : 0.45));
    stage(j, tEnd, colA);
    if (j) to(frame, ts, { x: cx(j) - cx(0), duration: 0.5, ease: 'power2.inOut' });
  });
  to(frame, tS0, { autoAlpha: 1, duration: 0.3 });
  to(frame, tFull, { autoAlpha: 0, duration: 0.3 });
  [...cols, chainArrow].forEach((c) => to(c, tFull + 0.25, { opacity: 1, duration: 0.5 }));
});
