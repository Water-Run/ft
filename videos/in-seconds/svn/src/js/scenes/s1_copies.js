// 场景 1：copies（18.00–40.00s，cues a1–a6）
// a1 网页上的「下载」按钮与它的源码行 → a2 首次放进空仓库，全库有了第 1 版 → a3 小张、小林各签出一份工作副本（术语注解）
// → a4 本机只存当前版和改动，完整历史留在中心仓库 → a5 两人各自修改 → a6 本机保存，仓库里仍是「下载」。
scene('copies', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tA1Btn = T('a1', '按钮'), tA1Word = T('a1', '下载');
  const tA2In = T('a2', '放进'), tA2R1 = T('a2', '第 1 版');
  const tA3 = T('a3'), tA3Co = T('a3', '签出');
  const tA4 = T('a4'), tA4Hist = T('a4', '完整历史');
  const tA5 = T('a5'), tA5Free = T('a5', '免费'), tA5Orig = T('a5', '原图');
  const tZEdit = T('a5', '改'), tLEdit = Tn('a5', '改', 1);
  const tA6Save = T('a6', '保存'), tA6Repo = T('a6', '仓库');
  const tCabIn = tA1Word + 0.3;              // 空仓库先在网页卡片身后就位（a1 收尾时就到，「空仓库」标题读够 3 秒）
  const tRise = tA2R1 - 0.68;                // 第 1 版的前页从抽屉里升起
  const tFly0 = tA2In - 0.1, tFly1 = tA2R1 - 1.06;

  // ── a3：两台工作副本电脑（先于文件柜创建：签出纸页的滑道在它们之上、文件柜前页之下，纸页才能落到屏幕上）──
  const mkSide = (x, who, name, dir) => {
    const title = txt(world, 't-3 c-ink', who, x, 176, 441);
    const lap = makeLaptop(world, x, 232, { scale: 0.7, file: '', base: null, name });
    lap.btn.style.visibility = 'hidden';
    io(title, { t0: tA3 - 0.04, d: 0.36, x: dir * 70, fadeIn: 0.16 });
    io(lap.root, { t0: tA3 - 0.04, d: 0.36, x: dir * 70, fadeIn: 0.16 });
    return { title, lap };
  };
  const zhang = mkSide(80, '小张', '小张的工作副本', -1);
  const lin = mkSide(1399, '小林', '小林的工作副本', 1);
  sfx('pop', tA3 - 0.04, { g: 0.62, p: -0.4 });
  sfx('pop', tA3 + 0.02, { g: 0.62, p: 0.4 });

  // ── 中心仓库文件柜：空库（没有前页）→ 第 1 版 → 虚线历史占位页 ──
  const cab = makeArchive(world, 737, 150, { scale: 0.62, label: null, sheets: 0 });
  cab.frontSheet.style.display = 'none';
  cab.indexTab.style.display = 'none';
  fadeCab(cab, tCabIn, s.end + 0.6, 0.24, 0.01);

  const head = h('div', 'abs cab-head cab-line', world);
  px(head, 737, 100, 446, 50);
  const HEAD = (rev) => `<span class="c-ink">中心仓库</span><span class="mono c-bright"> · ${rev}</span>`;
  steps(head, [[-1, HEAD('空仓库')], [tA2R1 - 0.05, HEAD('第 1 版')]]);
  fadeWindow(head, tCabIn - 0.05, s.end + 0.6, 0.22, 0.01);
  pulse(head, [T('a4', '留') - 0.1, tA6Repo - 0.05]);

  // ── a1：网页上的「下载」按钮与它的 HTML 源码行（卡片在文件柜之上；a1 说完后缩小飞进柜口）──
  const page = h('div', 'doc-card', world);
  px(page, 460, 194, 1000, 440);       // 卡片下沿盖住身后文件柜的右下角（y=630），不露出一角蓝色
  page.style.transformOrigin = '50% 50%';
  const pageSvg = svg('svg', { width: 1000, height: 440, viewBox: '0 0 1000 440', style: 'position:absolute;left:0;top:0;pointer-events:none;' }, page);
  const linkStem = svg('path', { d: 'M500 308 V282', fill: 'none', stroke: C.mark, 'stroke-width': 6 }, pageSvg);
  const linkHead = svg('path', { d: 'M489 288 L500 272 L511 288 Z', fill: C.mark }, pageSvg);
  draw(linkStem, tA1Btn - 0.06, 0.24);
  appear(linkHead, tA1Btn + 0.16);

  const pHead = h('div', 'doc-card-head', page);
  h('span', 'doc-card-who mono c-ink', pHead, SVN.file);
  h('span', 'doc-card-meta', pHead, '网页按钮示例');
  const pBtn = h('div', '', page);
  css(pBtn, {
    width: '520px', height: '140px', background: C.bright, color: C.white,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '76px', fontWeight: '900', margin: '26px auto 44px',
  });
  pBtn.textContent = SVN.revs[0].label;
  const pCode = h('div', 'mono', page);
  css(pCode, {
    width: '720px', height: '72px', background: C.paper, border: `3px solid ${C.tint}`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '38px', fontWeight: '700', margin: '0 auto',
  });
  pCode.innerHTML = `<span class="c-mid">&lt;button&gt;</span><span class="p-word">${SVN.revs[0].label}</span><span class="c-mid">&lt;/button&gt;</span>`;
  const pWord = pCode.querySelector('.p-word');
  css(pWord, { padding: '4px 14px', margin: '0 6px' });

  let lastA1 = null;
  F((t) => {
    const onBtn = t >= tA1Btn, onWord = t >= tA1Word - 0.1;
    const k = (onBtn ? 1 : 0) + (onWord ? 2 : 0);
    if (k === lastA1) return;
    lastA1 = k;
    pBtn.style.background = onBtn ? C.ink : C.bright;
    pBtn.style.color = onWord ? C.pale : C.white;
    pWord.style.background = onWord ? C.pale : C.paper;
    pCode.style.borderColor = onWord ? C.mark : C.tint;
  });
  sfx('pop', tA1Btn - 0.04, { g: 0.66 });
  sfx('tick', tA1Btn + 0.16, { g: 0.5 });
  sfx('blip', tA1Word - 0.1, { g: 0.6 });

  // 卡片缩小飞进柜口：落位时淡出，前页随后从抽屉里升起
  let lastFly = '';
  F((t) => {
    const k = ease.io3(clamp((t - tFly0) / (tFly1 - tFly0)));
    const tf = `translate(${(-55 * k).toFixed(1)}px, ${(-100 * k).toFixed(1)}px) scale(${lerp(1, 0.22, k).toFixed(4)})`;
    if (tf === lastFly) return;
    lastFly = tf;
    page.style.transform = tf;
  });
  fadeWindow(page, -1, tFly1, 0.01, 0.14);
  sfx('whoosh', tFly0, { g: 0.5, p: 0.2 });
  sfx('thud', tFly1 - 0.04, { g: 0.8 });
  sfx('pop', tRise, { g: 0.6 });
  sfx('chime', tA2R1 - 0.05, { g: 0.6 });

  // 签出纸页：从文件柜前页背后滑出，落到电脑屏幕的按钮位
  const lane = h('div', 'abs', world);
  px(lane, 0, 0, 1920, VH);
  world.insertBefore(lane, cab.front);
  const sheetY = 322.2;
  const tCo = tA3Co - 0.05;
  // 矮纸页（h=80）放不下两行，不写副标题：落位后与屏幕上的按钮同名同位
  const coL = makeFlyingSheet(lane, 0, sheetY, { w: 160, h: 80, sub: '', label: '下载', fontSize: 36 });
  const coR = makeFlyingSheet(lane, 0, sheetY, { w: 160, h: 80, sub: '', label: '下载', fontSize: 36 });
  slideSheet(coL, { t0: tCo, t1: tCo + 1.0, x0: cab.inX, x1: 220.5, y: sheetY, fadeOut: 0.16 });
  slideSheet(coR, { t0: tCo + 0.15, t1: tCo + 1.15, x0: cab.inX, x1: 1539.5, y: sheetY, fadeOut: 0.16 });
  sfx('whoosh', tCo, { g: 0.48, p: -0.3 });
  sfx('whoosh', tCo + 0.15, { g: 0.48, p: 0.3 });
  sfx('blip', tCo + 1.0, { g: 0.6, p: -0.4 });
  sfx('blip', tCo + 1.15, { g: 0.6, p: 0.4 });

  // 术语注解：工作副本（a3 说到它时在场，一直留到 a5 之前）
  const glossWC = makeGloss(world, {
    term: '工作副本',
    heading: '工作副本（working copy）',
    body: '签出（checkout）到本机的那一份，可以直接修改。',
    x: 510, y: 762, w: 900, blue: true,
  });
  io(glossWC, { t0: tA3Co + 0.18, d: 0.26, y: 14, fadeIn: 0.18, t1: tA5 - 0.2, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  sfx('blip', tA3Co + 0.18, { g: 0.5 });

  // ── a4：本机只存当前版和改动；完整历史留在中心仓库 ──
  const scopeL = h('div', 'abs tag-box tag-tint', world, '仅存当前版和改动');
  px(scopeL, 80, 560, 441, 52);
  io(scopeL, { t0: tA4 - 0.05, d: 0.26, y: 12, fadeIn: 0.16, t1: tA5 - 0.1, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  const scopeR = h('div', 'abs tag-box tag-tint', world, '仅存当前版和改动');
  px(scopeR, 1399, 560, 441, 52);
  io(scopeR, { t0: tA4 + 0.03, d: 0.26, y: 12, fadeIn: 0.16, t1: tA5 - 0.1, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  const histTag = h('div', 'abs tag-box tag-mark', world, '完整历史');
  px(histTag, 737, 672, 446, 52);
  io(histTag, { t0: tA4Hist - 0.1, d: 0.26, y: 12, fadeIn: 0.16, t1: tA5 + 0.6, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  sfx('tick', tA4 - 0.05, { g: 0.55, p: -0.35 });
  sfx('tick', tA4 + 0.03, { g: 0.55, p: 0.35 });
  sfx('blip', tA4Hist - 0.1, { g: 0.62 });

  // ── a5–a6：各自修改 → 本机保存（状态条在屏幕里）──
  const drive = (side, tArr, tEdit, tHl, tStat, tSave, label, hl) => {
    let last = null;
    F((t) => {
      const st = t >= tSave ? 5 : t >= tStat ? 4 : t >= tHl ? 3 : t >= tEdit ? 2 : t >= tArr ? 1 : 0;
      if (st === last) return;
      last = st;
      // 每个状态都把按钮、基准版本、状态条写全，跳播跳过中间状态时也不会留下上一次的值
      const lap = side.lap;
      const edited = st >= 2;
      lap.btn.style.visibility = st >= 1 ? 'visible' : 'hidden';
      lap.setContent(edited ? label : '下载', { highlight: edited ? hl : null, btnFill: edited ? C.ink : C.bright });
      lap.setBase(st >= 1 ? '第 1 版' : null);
      lap.setStatus(st === 5 ? '已保存 · 未提交' : st >= 2 ? '已修改 · 未保存' : null, st === 5 ? 'bright' : 'mark');
    });
  };
  drive(zhang, tCo + 1.0, tZEdit, tA5Free, tA5Free + 0.3, tA6Save, '免费下载', '免费');
  drive(lin, tCo + 1.15, tLEdit, tA5Orig, tA5Orig + 0.3, tA6Save + 0.1, '下载原图', '原图');
  sfx('key', tZEdit - 0.05, { g: 0.7, p: -0.45 });
  sfx('pop', tA5Free, { g: 0.66, p: -0.45 });
  sfx('key', tLEdit - 0.05, { g: 0.7, p: 0.45 });
  sfx('pop', tA5Orig, { g: 0.66, p: 0.45 });
  sfx('tick', tA6Save, { g: 0.66, p: -0.4 });
  sfx('tick', tA6Save + 0.1, { g: 0.66, p: 0.4 });
  sfx('thud', tA6Repo - 0.05, { g: 0.66 });

  // ── 文件柜状态机：前页升起并亮出版本号；a4 升起虚线历史页；a6 前页一抬，「仍是下载」 ──
  let lastRise = null;
  F((t) => {
    const rise = t >= tRise;
    if (rise !== lastRise) {
      cab.frontSheet.style.display = rise ? '' : 'none';
      cab.indexTab.style.display = rise ? '' : 'none';
      if (rise) { cab.setState('下载', '', 1); cab.setTabPos(0); }
      else cab.setState(null, '', 0);
      lastRise = rise;
    }
    if (rise) {
      cab.revSub.textContent = t >= tA2R1 - 0.05 ? '第 1 版 · team' : '';
      const k = ease.out3(clamp((t - tRise) / 0.45));
      const tLift = tA6Repo - 0.36;
      const lift = t >= tLift ? -22 * ease.out3(clamp((t - tLift) / 0.32)) : 0;
      cab.setSheetOffset(90 * (1 - k) + lift);
      cab.frontSheet.setAttribute('opacity', clamp((t - tRise) / 0.18).toFixed(3));
    }
    cab.setHistory(ease.out3(clamp((t - (tA4Hist - 0.1)) / 0.4)));
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 1.0 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.08, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
