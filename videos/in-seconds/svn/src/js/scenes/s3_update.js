// 场景 3：update（57.50–91.50s，cues c1–c8）
// c1 小林 svn update 把第 2 版拉回本机（术语：更新）→ c2 对照：改在不同行，SVN 自动合并（G）
// → c3 这次撞在同一行：停手、标出冲突（术语：冲突）→ c4 文件里依次列出三份 → c5 三份参考文件，决定权归后提交的小林
// → c6 可只留一方，也能商量后改成「免费下载原图」→ c7 先 svn resolve（仍是第 2 版），再 svn commit（才成第 3 版）
// → c8 小张更新拿到新版；查「免费」谁加的，看第 2 版就行。
scene('update', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  makeBlueprintGrid(world);

  const tC1 = T('c1'), tC1Upd = T('c1', '更新'), tC1Pull = T('c1', '拉回'), tC1Local = T('c1', '本机');
  const tC2 = T('c2'), tC2Title = T('c2', '标题'), tC2Btn = T('c2', '按钮'), tC2Auto = T('c2', '自动合并');
  const tC3 = T('c3'), tC3Same = T('c3', '同'), tC3Stop = T('c3', '停手'), tC3Mark = T('c3', '标'), tC3Conf = T('c3', '冲突');
  const tC4 = T('c4'), tC4Lin = T('c4', '小林'), tC4Base = T('c4', '原文'), tC4Zhang = T('c4', '小张');
  const tC5 = T('c5'), tC5Three = T('c5', '三份'), tC5Decide = T('c5', '决定权'), tC5Who = T('c5', '归'), tC5Lin = T('c5', '小林');
  const tC6 = T('c6'), tC6One = T('c6', '只留'), tC6Final = T('c6', '免费下载原图'), tC6Orig = T('c6', '原图');
  const tC7 = T('c7'), tC7Mark = T('c7', '标记'), tC7Again = T('c7', '再提交'), tC7R3 = T('c7', '第 3 版');
  const tC8 = T('c8'), tC8Upd = T('c8', '更新'), tC8New = T('c8', '新版'), tC8Free = T('c8', '免费'), tC8R2 = T('c8', '第 2 版');

  const tRow2 = tC1Local + 0.4;        // 第 2 版那一行落进小林的文件
  const tFinal = tC6Final - 0.53;      // 文件收成一行最终内容
  const tSwap = tC8 - 0.02;            // 小林 → 小张；代码区 → 版本表
  const tRes = tC7Mark + 0.3;          // svn resolve 的回显

  // ── 左栏：中心仓库（第 2 版 → c7 提交后第 3 版）──
  const cab = makeArchive(world, 111, 150, { scale: 0.58, label: SVN.revs[1].label, revLabel: '第 2 版 · zhang', sheets: 2 });
  cab.setTabPos(1);
  const head = h('div', 'abs cab-head cab-line', world);
  px(head, 111, 96, 418, 48);
  const HEAD = (rev) => `<span class="c-ink">中心仓库</span><span class="mono c-bright"> · ${rev}</span>`;
  steps(head, [[-1, HEAD('第 2 版')], [tC7R3, HEAD('第 3 版')]]);
  pulse(head, [tC7R3]);

  // ── 中栏：小林本机的 index.html（代码区）；c8 换成按版本号查的表 ──
  const paper = h('div', 'doc-card', world);
  px(paper, 600, 96, 700, 440);
  tints(paper, 'borderColor', [[-9, C.ink], [tC3Stop, C.mark], [tFinal, C.ink]]);
  const pHead = h('div', 'doc-card-head head-line', paper);
  const PHEAD = (st) => `<span class="doc-card-who mono c-ink">${SVN.file}</span><span class="doc-card-meta"> · ${st}</span>`;
  steps(pHead, [
    [-1, PHEAD('小林的本机文件')],
    [tC3Stop - 0.1, PHEAD('<span class="meta-mark">停手 · 标记冲突</span>')],   // 提前 0.1 秒，换来读够 3.2 秒
    [tC4Lin, PHEAD('冲突标记 · 三份')],
    [tFinal, PHEAD('最终内容')],
    [tSwap, PHEAD('按版本号查')],
  ]);

  const code = h('div', 'paper-code', paper);
  px(code, 24, 100, 524, 308);       // 右侧 136px 留给页边标签：代码块的量框不与标签相交
  const LN = (n, inner, cls = '') => `<div class="pl ${cls}"><span class="pn">${n}</span><span class="pc">${inner}</span></div>`;
  const BTN = (label) => `&lt;button&gt;${label}&lt;/button&gt;`;
  const mine = BTN(SVN.mine), r2 = BTN(SVN.revs[1].label), fin = BTN(SVN.revs[2].label);
  const markStates = [];
  let acc = '';
  SVN.markers.forEach((m, i) => {
    acc += LN(i === 1 ? '1' : '', esc(m), i % 2 === 0 ? 'pl-mk' : '');
    markStates.push([tC3Mark + i * 0.11, acc]);      // 七行冲突标记逐行落下
  });
  steps(code, [
    [-1, LN('1', mine)],
    [tRow2, LN('1', mine) + LN('r2', r2, 'pl-in')],
    ...markStates,
    [tFinal, LN('1', fin, 'pl-in')],
  ]);
  fadeWindow(code, -1, tSwap, 0.01, 0.2);

  const vt = h('div', 'abs', paper);
  px(vt, 24, 100, 652, 308);
  const TR = (cls, a, b, c) => `<div class="${cls}"><span class="tc">${a}</span><span class="tc">${b}</span><span class="tc">${c}</span></div>`;
  vt.innerHTML = TR('tr tr-h', '版本', '内容', '作者') +
    SVN.revs.map((r) => TR('tr', 'r' + r.n, r.label, r.author)).join('') +
    '<div class="paper-note">作者来自 svnlook author -r N</div>';
  fadeWindow(vt, tSwap, s.end + 0.6, 0.2, 0.01);
  const trs = vt.querySelectorAll('.tr');
  tints(trs[2].children[1], 'backgroundColor', [[-9, C.white], [tC8Free - 0.05, C.pale]]);
  classAt(trs[2], 'tr-hot', tC8R2 - 0.12);

  // 页边标签：c3「同一行」；c4 依次点出三份
  const mkTag = (label, cls, y, t0, t1) => {
    const el = h('div', 'abs paper-tag ' + cls, paper, label);
    px(el, 560, y, 120, 40);
    io(el, { t0, d: 0.22, x: 14, fadeIn: 0.16, t1, dOut: 0.2, outX: 14, fadeOut: 0.2 });
    return el;
  };
  mkTag('同一行', 'pt-mark', 124, tC3Same - 0.05, tC3Mark + 0.2);   // 夹在「小林的」与「r2」两行之间，指的是这两行
  mkTag('小林的', 'pt-mark', 146, tC4Lin - 0.1, tC5Three + 0.5);
  mkTag('原文', 'pt-mid', 234, tC4Base - 0.1, tC5Three + 0.5);
  mkTag('小张的', 'pt-bright', 322, tC4Zhang - 0.1, tC5Three + 0.5);
  sfx('pop', tC3Same - 0.05, { g: 0.6 });
  sfx('tick', tC4Lin - 0.1, { g: 0.6, p: 0.2 });
  sfx('tick', tC4Base - 0.1, { g: 0.6, p: 0.2 });
  sfx('tick', tC4Zhang - 0.1, { g: 0.6, p: 0.2 });

  // ── 纸页滑道（在纸页之上、文件柜前页之下）：c1 拉回第 2 版；c7 提交第 3 版 ──
  const lane = h('div', 'abs', world);
  px(lane, 0, 0, 1920, VH);
  world.insertBefore(lane, cab.front);
  const fly = (sheet, t0, t1, x0, y0, x1, y1) => {
    let last = '';
    F((t) => {
      if (t < t0 || t > t1) {
        if (last !== 'off') { sheet.root.style.visibility = 'hidden'; last = 'off'; }
        return;
      }
      const k = ease.io3(clamp((t - t0) / (t1 - t0)));
      const op = Math.min(clamp((t - t0) / 0.14), clamp((t1 - t) / 0.14));
      const key = `${lerp(x0, x1, k).toFixed(1)}|${lerp(y0, y1, k).toFixed(1)}|${op.toFixed(3)}`;
      if (key === last) return;
      last = key;
      sheet.root.style.visibility = 'visible';
      sheet.root.style.left = lerp(x0, x1, k).toFixed(1) + 'px';
      sheet.root.style.top = lerp(y0, y1, k).toFixed(1) + 'px';
      sheet.root.style.opacity = op.toFixed(3);
    });
  };
  const pull = makeFlyingSheet(lane, 0, 0, { w: 200, h: 100, sub: 'r2', label: SVN.revs[1].label, name: '拉回第 2 版' });
  fly(pull, tC1Pull - 0.15, tRow2, cab.inX, cab.inY, 420, 248);
  const push = makeFlyingSheet(lane, 0, 0, { w: 240, h: 80, sub: '', label: SVN.revs[2].label, name: '提交第 3 版' });   // 矮纸页不写副标题
  fly(push, tC7Again + 0.19, tC7Again + 1.19, 628, 248, cab.inX, cab.inY);
  sfx('whoosh', tC1Pull - 0.15, { g: 0.5, p: -0.2 });
  sfx('whoosh', tC7Again + 0.19, { g: 0.5, p: -0.2 });
  sfx('thud', tC7Again + 1.19, { g: 0.75, p: -0.3 });

  // ── 左下：小林的终端（实测命令与回显逐字照录）──
  const termU = makeTerm(world, 111, 640, 418, { name: '小林的终端', pan: -0.4, tIn: tC1 + 0.5, tOut: tC5 - 0.26, dIn: 0.16, dOut: 0.2 });
  termU.at(tC1 + 0.5, { tag: '小林', cmd: '$ svn update', typed: true, cps: 30 })
       .at(tC1Pull - 0.05, { tag: '小林', cmd: '$ svn update', out: "Updating '.':" })
       .at(tC3Stop, { tag: '小林', cmd: '$ svn update', out: SVN.conflict, err: true, hot: true });
  sfx('error', tC3Stop, { g: 0.85, p: -0.3 });

  // ── c1–c3 对照卡：改在不同行（第 1 行改标题、第 3 行改按钮），SVN 自动合并 ──
  const ctrl = h('div', 'doc-card', world);
  px(ctrl, 600, 556, 700, 312);
  css(ctrl, { padding: '16px 24px', borderColor: C.bright });
  io(ctrl, { t0: tC1Local - 0.85, d: 0.3, y: 14, fadeIn: 0.18, t1: tC3Conf - 0.28, dOut: 0.2, outY: -8, fadeOut: 0.2 });   // 早 0.45 秒进场：首行代码读够 2.8 秒
  const ctrlTitle = h('div', 'abs tag-box tag-tint', ctrl, '对照 · 改在不同行');
  px(ctrlTitle, 24, 16);
  const cRow = (y, states) => {
    const el = h('div', 'abs mono pl', ctrl);
    px(el, 24, y, 440, 44);
    el.style.fontSize = '28px';
    steps(el, states);
    return el;
  };
  const CODE = (str) => `<span class="pc">${esc(str)}</span>`;
  const CROW = 'abs mono pl', CROW_IN = 'abs mono pl pl-in';
  cRow(76, [[-1, CODE(SVN.control.before[0])], [tC2Title - 0.2, CODE(SVN.control.merged[0]), CROW_IN]]);
  cRow(120, [[-1, CODE(SVN.control.before[1])]]);
  cRow(164, [[-1, CODE(SVN.control.before[2])], [tC2Btn + 0.07, CODE(SVN.control.merged[2]), CROW_IN]]);
  const autoTag = h('div', 'abs tag-box tag-bright', ctrl, '自动合并');
  px(autoTag, 24, 216, 170, 48);
  io(autoTag, { t0: tC2Auto - 0.05, d: 0.22, x: 12, fadeIn: 0.16 });
  const autoStat = h('div', 'abs mono', ctrl, SVN.control.status);
  px(autoStat, 210, 216, 290, 48);
  css(autoStat, { background: C.ink, color: C.pale, fontSize: '28px', lineHeight: '48px', textAlign: 'center', fontWeight: '700' });
  io(autoStat, { t0: tC2Auto + 0.12, d: 0.22, x: 12, fadeIn: 0.16 });
  sfx('pop', tC1Local - 0.85, { g: 0.55 });
  sfx('tick', tC2Title - 0.2, { g: 0.55 });
  sfx('tick', tC2Btn + 0.07, { g: 0.55 });
  sfx('chime', tC2Auto - 0.05, { g: 0.62 });
  sfx('blip', tC2Auto + 0.12, { g: 0.5 });

  // ── 右栏：小林的工作副本（c8 起换成小张）──
  const lin = makeLaptop(world, 1370, 150, { scale: 0.7, file: '小林 · ' + SVN.file, base: null, name: '小林的工作副本', label: SVN.mine, btnFill: C.ink });
  lin.setContent(SVN.mine, { highlight: '原图', btnFill: C.ink });
  io(lin.root, { t0: -1, t1: tSwap, dOut: 0.3, outX: 120, fadeOut: 0.2 });
  let lastLin = null;
  F((t) => {
    const st = t >= tRes ? 4 : t >= tC3Stop ? 3 : t >= tRow2 ? 2 : t >= tC1Upd ? 1 : 0;
    const fin = t >= tC6Orig - 0.1;
    const key = st * 2 + (fin ? 1 : 0);
    if (key === lastLin) return;
    lastLin = key;
    // 每个状态都把按钮与状态条写全，跳播跳过中间状态时也不会留下上一次的值
    lin.setContent(fin ? SVN.revs[2].label : SVN.mine, { highlight: '原图', btnFill: C.ink });
    if (st === 0) lin.setStatus(null);
    else if (st === 1) lin.setStatus('更新中', 'mid');
    else if (st === 2) lin.setStatus('已更新到第 2 版', 'bright');
    else if (st === 3) lin.setStatus('冲突 · 待解决', 'mark');
    else lin.setStatus('已标记解决', 'bright');
  });
  sfx('pop', tRow2, { g: 0.62, p: 0.4 });
  sfx('pop', tC6Orig - 0.1, { g: 0.55, p: 0.4 });

  const zhang = makeLaptop(world, 1370, 150, { scale: 0.7, file: '小张 · ' + SVN.file, base: null, name: '小张的工作副本', label: SVN.revs[1].label });
  io(zhang.root, { t0: tSwap, d: 0.36, x: 120, fadeIn: 0.18 });
  let lastZ = null;
  F((t) => {
    const on = t >= tC8New + 0.14;
    if (on === lastZ) return;
    lastZ = on;
    // 更新前是第 2 版的「免费下载」，更新后变成「免费下载原图」：两个状态都写全，跳播回来也一样
    zhang.setContent(on ? SVN.revs[2].label : SVN.revs[1].label, { highlight: on ? '原图' : null, btnFill: C.bright });
    zhang.setStatus(on ? '已更新 · 第 3 版' : null, 'bright');
  });
  sfx('whoosh', tSwap, { g: 0.5, p: 0.4 });

  // 术语注解：更新（c1）→ 冲突（c3）
  const glossUpd = makeGloss(world, {
    term: '更新',
    heading: '更新（update）',
    body: '把仓库的最新改动拉回本机。',
    x: 1370, y: 492, w: 441, blue: true,
  });
  io(glossUpd, { t0: tC1Upd - 0.06, d: 0.26, y: 12, fadeIn: 0.18, t1: tC2 + 1.9, dOut: 0.2, outY: -8, fadeOut: 0.2 });   // 读够五秒就收，给对照卡腾出版面
  const glossConf = makeGloss(world, {
    term: '冲突',
    heading: '冲突（conflict）',
    body: '两处改动撞在同一行，SVN 不替人合并。',
    x: 1370, y: 492, w: 441,
  });
  io(glossConf, { t0: tC3Conf - 0.05, d: 0.26, y: 12, fadeIn: 0.18, t1: tC5 - 0.06, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  sfx('blip', tC1Upd - 0.06, { g: 0.6, p: 0.4 });
  sfx('blip', tC3Conf - 0.05, { g: 0.6, p: 0.4 });
  for (let i = 0; i < 7; i += 2) sfx('tick', tC3Mark + i * 0.11, { g: 0.5, p: -0.1 });

  // c5：三份参考文件 + 决定权归后提交的小林
  const refEls = SVN.sidecars.map((fname, i) => {
    const el = h('div', 'abs ref-card', world);
    px(el, 1370, 492 + i * 70, 441, 58);
    h('span', 'ref-name', el, fname);
    el.append(' ');      // 两个词之间留一个真正的空格：两端对齐时只撑开它，文件名靠左、归属靠右
    h('span', 'ref-who', el, ['小林的', '原文', '小张的'][i]);
    io(el, { t0: tC5Three - 0.08 + i * 0.3, d: 0.26, x: 16, fadeIn: 0.16, t1: tC7 - 0.14, dOut: 0.2, outX: 16, fadeOut: 0.2 });
    sfx('pop', tC5Three - 0.08 + i * 0.3, { g: 0.6, p: 0.4 });
    return el;
  });
  tints(refEls[0], 'backgroundColor', [[-9, C.white], [tC5Lin - 0.1, C.pale]]);
  sfx('blip', tC5Lin - 0.1, { g: 0.55, p: 0.4 });

  const decide = h('div', 'abs tag-box tag-mark', world);
  px(decide, 1370, 716, 441, 52);
  const decideIn = h('span', '', decide, '决定权 · 后提交的小林');
  decideIn.style.display = 'inline-block';
  io(decide, { t0: tC5Decide - 0.08, d: 0.26, y: 12, fadeIn: 0.16, t1: tC7 - 0.14, dOut: 0.2, outY: -8, fadeOut: 0.2 });
  pulse(decideIn, [tC5Who - 0.11]);
  sfx('thud', tC5Decide - 0.08, { g: 0.72, p: 0.4 });

  // c6：两种「只留一方」的做法；商量后改成「免费下载原图」
  const plate = (x, codeText, who, t0) => {
    const el = h('div', 'abs opt-plate', world);
    px(el, x, 556, 340, 140);
    h('div', 'opt-code mono', el, codeText);
    h('div', 'opt-who', el, who);
    io(el, { t0, d: 0.26, y: 14, fadeIn: 0.16, t1: tC7 - 0.14, dOut: 0.2, outY: -8, fadeOut: 0.2 });
    sfx('pop', t0, { g: 0.6, p: x < 900 ? -0.1 : 0.1 });
  };
  plate(600, 'mine-full', '只留小林的', tC6 - 0.02);
  plate(960, 'theirs-full', '只留小张的', tC6One + 0.22);
  sfx('chime', tFinal, { g: 0.7 });

  // c7：两步收尾——先 resolve（仍是第 2 版），再 commit（才成第 3 版）
  const termA = makeTerm(world, 111, 700, 1240, { name: '小林的终端', pan: -0.2, tIn: tC7 - 0.02, tOut: tSwap, dIn: 0.16, dOut: 0.2 });
  termA.at(tC7 - 0.02, { tag: '小林的终端', cmd: '$ svn resolve --accept working index.html', typed: true, cps: 60 })
       .at(tRes, { tag: '小林的终端', cmd: '$ svn resolve --accept working index.html', out: "Merge conflicts in 'index.html' marked as resolved.", hot: true });
  const termB = makeTerm(world, 111, 826, 1240, { name: '小林的终端', pan: -0.2, tIn: tC7Again - 0.3, tOut: tSwap + 0.4, dIn: 0.16, dOut: 0.2 });   // 换场后多留 0.4 秒：命令读够 2.6 秒
  termB.at(tC7Again - 0.3, { tag: '小林的终端', cmd: '$ svn commit -m "Include original"', typed: true, cps: 90 })
       .at(tC7Again + 0.09, { tag: '小林的终端', cmd: '$ svn commit -m "Include original"', out: 'Committed revision 3.', hot: true });

  const stampA = h('div', 'abs tag-box tag-tint', world, '标记后仍是第 2 版');
  px(stampA, 1370, 733, 441, 48);
  io(stampA, { t0: tRes, d: 0.24, x: 14, fadeIn: 0.16, t1: tSwap, dOut: 0.2, outX: 14, fadeOut: 0.2 });
  const stampB = h('div', 'abs tag-box tag-mark', world, '再提交 · 升第 3 版');
  px(stampB, 1370, 859, 441, 48);
  io(stampB, { t0: tC7Again - 0.3, d: 0.24, x: 14, fadeIn: 0.16, t1: tSwap + 0.35, dOut: 0.2, outX: 14, fadeOut: 0.2 });
  sfx('blip', tRes, { g: 0.62 });
  sfx('chime', tC7R3, { g: 0.68, p: -0.3 });

  // c8：小张的终端
  const termZ = makeTerm(world, 1370, 492, 441, { name: '小张的终端', pan: 0.4, tIn: tC8Upd + 0.1, tOut: s.end + 0.6, dIn: 0.16, dOut: 0.01 });
  termZ.at(tC8Upd + 0.1, { tag: '小张', cmd: '$ svn update', typed: true, cps: 44 })
       .at(tC8New + 0.14, { tag: '小张', cmd: '$ svn update', out: SVN.updated, hot: true });
  sfx('blip', tC8New + 0.14, { g: 0.62, p: 0.4 });
  sfx('tick', tC8Free - 0.05, { g: 0.55 });
  sfx('chime', tC8R2 - 0.12, { g: 0.66 });

  // ── 文件柜：c1 拉出第 2 版时前页一抬；c7 提交后升到第 3 版 ──
  let lastCab = null;
  F((t) => {
    const r3 = t >= tC7R3;
    if (r3 !== lastCab) {
      if (r3) { cab.setState(SVN.revs[2].label, '第 3 版 · lin', 3); cab.setTabPos(2); }
      else { cab.setState(SVN.revs[1].label, '第 2 版 · zhang', 2); cab.setTabPos(1); }
      lastCab = r3;
    }
    let lift = 0;
    for (const t0 of [tC1Pull - 0.2, tC7R3]) if (t >= t0 && t <= t0 + 0.4) lift = Math.min(lift, -20 * Math.sin(((t - t0) / 0.4) * Math.PI));
    cab.setSheetOffset(lift);
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(20, 0.7 * hold);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
