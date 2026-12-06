// 第 04 章「指令和寄存器」：两站。
// 第一站（g1–g3）：第三步把树编成指令、第四步由虚拟机执行（术语卡「虚拟机」）；
//                   调试模式跑出来的真实反汇编（@main 的 13 条）与「Found 2 functions」里的两行计数，
//                   g3 说到「主程序 13 条、函数 double 6 条」时两行计数依次亮起。
// 第二站（g4–g5）：虚拟机执行时的真实记录（21 进 r1、乘 2 以后 r0 是 42）、寄存器架 r0–r3（术语卡「寄存器」）；
//                   函数返回主程序，42 交给 print 打印出来。
// 事实依据：research/FACTS.md 第 7 稿 g1–g5（出处见「06 实现：指令和寄存器」一节的已核条目）；
//           画面上的指令、计数、寄存器值与输出逐字取自 research/lab/out_07_pipeline.txt 的 p2（第 66–99 行与执行记录）。
// 节奏：每 ≤2.5 秒一次成块变化（浅色卡板出现 / 整块翻成深青），像素静止才量得出来；
//       每段文字留够 1.5 秒 + 字数 ÷ 5（可读时长检查），所以反汇编早出、晚收。
// 教鞭：目标点都放在讲的那一块下沿外十几像素，走位之前先收鞭，免得教鞭斜穿过字。
scene('vm', ({ root, s }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo = T('g4') - 0.25;                         // 换站：g4 开始前 0.25 秒，镜头走 1.6 秒

  // ── 小工具：浅色卡板 + 等宽字（一行一个元素，便于单独点亮）──
  const board = (parent, x, y) => P.plate(parent, x, y, 10, 10, 'paper');
  const lines = (parent, x, y, arr, fs) => {
    const out = [];
    let yy = y;
    for (const t of arr) {
      const e = h('div', 'lab plain mono', parent, esc(t));
      e.style.fontSize = fs + 'px'; e.style.lineHeight = '1.4'; e.style.whiteSpace = 'pre';
      px(e, x, yy);
      yy += Math.round(fs * 1.4);
      out.push(e);
    }
    return out;
  };
  const fit = (p, els, padX = 30, padY = 18) => {
    const w = els.reduce((m, e) => Math.max(m, e.offsetLeft + e.offsetWidth), 0) + padX;
    const hh = els.reduce((m, e) => Math.max(m, e.offsetTop + e.offsetHeight), 0) + padY;
    css(p, { width: w + 'px', height: hh + 'px' });
    return { w, h: hh };
  };
  // 术语卡：浅色卡板 + 一行字（术语名 + 一句解释）；data-gloss 记下术语
  const gloss = (parent, x, y, term, def) => {
    const p = board(parent, x, y);
    const e = h('div', 'lab plain', p);
    const t = h('span', '', e, esc(term));
    css(t, { fontFamily: 'var(--serif)', fontWeight: '700', fontSize: '30px', color: 'var(--teal)', marginRight: '20px' });
    const d = h('span', '', e, esc(def));
    css(d, { fontSize: '22px', color: 'var(--mute)' });
    e.style.lineHeight = '1.5';
    px(e, 30, 22);
    fit(p, [e]);
    p.dataset.gloss = term;
    p.dataset.name = '术语卡 ' + term;
    return p;
  };

  // ── 回显原文（research/lab/out_07_pipeline.txt 的 p2）──
  const DISASM = [
    '0000:  09010000 | FUNCREF r1, k0',
    '0001:  21010000 | GSTORE  r1, g0',
    '0002:  20010001 | GLOADV  r1, g1',
    '0003:  20020000 | GLOADV  r2, g0',
    '0004:  02030015 | LOAD    r3, 21',
    '0005:  30000001 | ARGBLK  1',
    '0006:  31030000 | ARG     r3',
    '0007:  34040402 | CALL    r4, r4, r2',
    '0008:  30000001 | ARGBLK  1',
    '0009:  31040000 | ARG     r4',
    '0010:  34000501 | CALL    r0, r5, r1',
    '0011:  3E000000 | ERRCHK  r0',
    '0012:  35000000 | RETURN ',
  ];
  const TRACE = [
    'double 0000: NAME    r1, k0     r0:null, r1:21, r2:null',
    'double 0001: LOADC   r2, r1, k0     r0:null, r1:21, r2:null',
    'double 0002: LOAD    r3, 2     r0:null, r1:21, r2:21',
    'double 0003: MUL     r0, r2, r3     r0:null, r1:21, r2:21',
    'double 0004: RETURN      r0:42, r1:21, r2:21',
  ];

  // ═════════ 第一站：编成指令 → 虚拟机执行；真实反汇编 ═════════
  P.plaque(st0, s.chap, s.start + 1.15);
  const stepA = P.step(st0, 100, 175, 560, 200, '编成指令');
  const stepB = P.step(st0, 680, 175, 540, 200, '执行指令');
  const labA = P.lab(st0, 100, 392, '第三步', 'plain');
  const labB = P.lab(st0, 680, 392, '第四步', 'plain');
  const vmCard = gloss(st0, 1260, 175, '虚拟机', '专门负责执行指令的那一部分。');

  // 反汇编卡板：左边是程序与表头，右边接着 13 条指令
  const listCard = board(st0, 100, 208);
  const srcRow = h('div', 'chip', listCard, 'print double(21)');   // .chip 跟着 --k 变：卡板翻深青时它也翻
  css(srcRow, { position: 'absolute', fontSize: '24px', padding: '4px 12px' });
  px(srcRow, 30, 12);
  // 表头两行之间省掉了回显里的 4 行（寄存器数与常量表）：标明这一板是节选
  const exTag = h('div', 'lab plain', listCard, '回显节选');
  css(exTag, { fontSize: '24px', lineHeight: '1.4' });
  px(exTag, 30 + srcRow.offsetWidth + 24, 14);
  const headRow = h('div', 'lab plain mono', listCard, esc('@main() [function 0]:\nInstructions (13):'));
  css(headRow, { fontSize: '24px', lineHeight: '1.4', whiteSpace: 'pre' });
  px(headRow, 30, 56);
  const bodyA = h('div', 'lab plain mono', listCard, esc(DISASM.slice(0, 5).join('\n')));
  css(bodyA, { fontSize: '24px', lineHeight: '1.4', whiteSpace: 'pre' });
  px(bodyA, 30, 126);
  const wA = Math.max(srcRow.offsetWidth, headRow.offsetWidth, bodyA.offsetWidth);
  const colB = 30 + wA + 28;
  const bodyB = h('div', 'lab plain mono', listCard, esc(DISASM.slice(5, 9).join('\n')));
  css(bodyB, { fontSize: '24px', lineHeight: '1.4', whiteSpace: 'pre' });
  px(bodyB, colB, 18);
  const bodyC = h('div', 'lab plain mono', listCard, esc(DISASM.slice(9, 13).join('\n')));
  css(bodyC, { fontSize: '24px', lineHeight: '1.4', whiteSpace: 'pre' });
  px(bodyC, colB, 152);
  fit(listCard, [srcRow, headRow, bodyA, bodyB, bodyC]);

  // 「Found 2 functions」里的两行计数
  const cntMain = P.code(st0, 1260, 288, '@main: 13 instructions,\n  1 constants, MaxRegs=6', { fs: 30 });
  const cntFun = P.code(st0, 1260, 416, 'double: 6 instructions,\n  1 constants, MaxRegs=4', { fs: 30 });
  css(cntMain, { padding: '8px 26px' }); css(cntFun, { padding: '8px 26px' });
  const dbgTag = h('div', 'lab plain mono', st0, '-d');
  px(dbgTag, 104, 162); dbgTag.style.fontSize = '30px';

  const tA = s.start + 1.15;
  const tStepA = T('g1', '第三步') + 0.05;            // 「第三步」：第一块牌子翻成深青
  const tGloss = T('g1', '虚') - 2.4;                 // 「虚拟机」注解板（早出，等旁白说这个词）
  const tStepB = T('g1', '第四步') + 0.05;            // 「第四步」：第二块牌子翻成深青
  const tOut = T('g2') - 0.36;                        // 两块牌子收起，反汇编顶上
  const tList = T('g2') + 0.02;
  const tCnt1 = T('g2') + 1.65;                       // 计数行先后出现
  const tCnt2 = T('g2', 'double') - 0.14;
  const tCntA = T('g3', '主') + 0.05;                 // 「主程序 13 条」：@main 那行翻成深青
  const tCntB = T('g3', '函') + 0.05;                 // 「函数 double 6 条」：double 那行翻成深青

  show(stepA, tA, { d: 0.25, y: 0 }); show(stepB, tA, { d: 0.25, y: 0 });
  show(labA, tA, { d: 0.25, y: 0 }); show(labB, tA, { d: 0.25, y: 0 });
  snd('pop', tA);
  P.on(stepA, tStepA, null, { d: 0.12 }); snd('blip', tStepA);
  show(vmCard, tGloss, { d: 0.2, y: 0 }); snd('chime', tGloss);
  P.on(stepB, tStepB, null, { d: 0.12 }); snd('blip', tStepB);
  hide(stepA, tOut, { y: 0, d: 0.15 }); hide(stepB, tOut, { y: 0, d: 0.15 });
  hide(labA, tOut, { y: 0, d: 0.15 }); hide(labB, tOut, { y: 0, d: 0.15 });
  snd('whoosh', tOut, 0.45);
  show(listCard, tList, { d: 0.25, y: 0 });
  show(dbgTag, tList, { d: 0.2, y: 0 }); snd('pop', tList);
  show(cntMain, tCnt1, { d: 0.2, y: 0 }); snd('blip', tCnt1);
  show(cntFun, tCnt2, { d: 0.2, y: 0 }); snd('blip', tCnt2);
  P.on(listCard, tCntA, null, { d: 0.12 });          // 「主程序 13 条」：这 13 条整块翻成深青
  P.on(cntMain, tCntA, null, { d: 0.12 }); snd('chime', tCntA);
  P.on(cntFun, tCntB, null, { d: 0.12 }); snd('chime', tCntB);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  // ═════════ 第二站：寄存器里的 21 与 42 ═════════
  const traceCard = board(st1, 100, 175);
  const traceEls = lines(traceCard, 30, 18, TRACE, 24);
  fit(traceCard, traceEls);
  const rack = P.rack(st1, 1100, 175, [['r0', 'null', 160], ['r1', '21', 160], ['r2', '21', 160], ['r3', '', 160]]);
  rack.cells.forEach((c) => css(c.el, { minWidth: '0px' }));   // .cell 的 min-width 会把架子撑出画面
  const regCard = gloss(st1, 100, 409, '寄存器', '虚拟机里放数据的一格；指令写明取哪格、放哪格。');
  const outCard = board(st1, 1100, 345);
  const argbRow = h('div', 'lab plain mono', outCard, '@main 0008: ARGBLK  1');
  css(argbRow, { fontSize: '24px', lineHeight: '1.4' });
  px(argbRow, 30, 18);
  const out42 = h('div', 'lab plain mono', outCard, '42');
  css(out42, { fontSize: '72px', lineHeight: '1.2' });
  px(out42, 30, 68);
  fit(outCard, [argbRow, out42]);

  const t1 = tGo + 1.62;                               // 镜头停稳：第二站的内容进场
  const tMul = T('g4', '乘') + 0.05;                  // 「乘 2」：执行记录翻成深青
  const tR3 = T('g4', '乘') + 0.05;                    // 「乘 2」：r3 放进去的是 2
  const tR0 = T('g4', '零') + 0.12;                    // 「r0 是 42」：r0 换成 42
  const tRet = T('g5', '返') + 0.15;                   // 「函数返回」：回到主程序的 0008
  const tOut42 = T('g5', '四') + 0.05;                 // 「42」：打印出来
  const tPrint = T('g5', '交') + 0.2;                  // 「交给 print」：输出整块翻成深青

  show(traceCard, t1, { d: 0.25, y: 0 });
  show(rack.el, t1, { d: 0.25, y: 0 });
  show(regCard, t1 + 0.3, { d: 0.2, y: 0 });
  snd('pop', t1); snd('chime', t1 + 0.3);
  P.on(traceCard, tMul, null, { d: 0.12 }); snd('blip', tMul);
  keyed(rack.cells[3].v).at(tR3, { html: '2' });
  P.on(rack.cells.map((c) => c.el), tR0, null, { d: 0.12 }); snd('chime', tR0);
  keyed(rack.cells[0].v).at(tR0, { html: '42' });
  show(outCard, tRet, { d: 0.2, y: 0 }); snd('pop', tRet);
  appear(out42, tOut42); snd('chime', tOut42);
  P.on(outCard, tPrint, null, { d: 0.12 }); snd('blip', tPrint);

  go(tGo, 1, 1.6);
  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：先走到第三步下面指它，再走到第四步下面；反汇编出来时指着反汇编，
  //            说到计数时走到右边指那两行；第二站站在寄存器架下面，一格一格地指，
  //            函数返回后走到输出下面把 42 指给观众看 ──
  M.move(T('g1') - 0.8, 380, 955, { d: 0.9 });
  M.face(T('g1') - 0.3, 'determined');
  M.point(T('g1', '第三步') + 0.1, 380, 392);
  M.unpoint(T('g1', '第四步') - 1.05);
  M.move(T('g1', '第四步') - 1.0, 920, 955, { d: 0.8 });
  M.point(T('g1', '第四步') + 0.05, 920, 392);
  M.look(T('g1', '虚') + 0.2, 1500, 210);
  M.pose(T('g1', '虚') + 0.3, 'present', { d: 0.3 });
  M.unpoint(T('g2') - 0.85);
  M.move(T('g2') - 0.8, 620, 955, { d: 0.9 });
  M.point(tList + 0.35, 560, 528);
  M.unpoint(T('g3', '主') - 1.15);
  M.move(T('g3', '主') - 1.1, 1330, 955, { d: 0.9 });
  M.point(T('g3', '主') + 0.12, 1150, 530);
  M.point(T('g3', '函') + 0.1, 1300, 530);
  M.face(tGo + 0.3, 'normal');
  M.move(tGo + 0.9, 1350, 955, { d: 0.8 });
  M.point(T('g4', 'r') - 0.05, 1354, 327);              // 「21 进了寄存器 r1」
  M.look(tMul - 0.1, 400, 280);
  M.point(tMul + 0.05, 1674, 327);                      // 「乘 2」：r3 里是 2
  M.point(tR0 + 0.02, 1194, 327);                       // 「r0 是 42」
  M.unpoint(T('g5') - 0.35);
  M.move(T('g5') - 0.3, 1650, 955, { d: 0.8 });   // 站到输出卡右边：耳尖离卡片右缘约 20 px，起跳时也不压住「42」
  M.point(T('g5', '返') + 0.2, 1250, 529);
  M.face(T('g5', '四') - 0.05, 'happy');
  M.jump(T('g5', '四'), { h: 56 });
  M.point(T('g5', '交') + 0.2, 1250, 529);
  M.pose(T('g5', '打') - 0.1, 'cheer', { d: 0.3 });
});
