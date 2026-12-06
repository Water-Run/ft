// 第 04 章「编成指令，再执行」：两站（第 8 稿）。
// 第一站（g1–g3）：四步流水线的后两步（第三步 编成指令、第四步 执行指令）＋术语卡「虚拟机」；
//                   g2 是调试模式跑出来的真实反汇编（@main 的 13 条），右边是「Found 2 functions」里的两行计数；
//                   g3 说到「主程序 13 条、函数 double 6 条」时，反汇编板与计数板先后整块翻成深青。
// 第二站（g4–g6）：寄存器架 r0–r3（g5：21 进 r1，r2 是它的一份，r3 放 2，r0 变 42）；
//                   左边是 double 的 5 行执行记录，讲到哪一步哪几行垫上高亮；g6 函数返回，输出卡上打出 42。
// 事实依据：research/FACTS.md 第 8 稿 g1–g6（出处见「06 实现：指令和寄存器」一节的已核条目）；
//           画面上的指令、计数、寄存器值与输出逐字取自 research/lab/out_07_pipeline.txt 的 p2
//           （反汇编只列 13 条指令，略去中间的寄存器数与常量表；执行记录只取 double 的 5 行）。
// 节奏：入场一律 P.in（浅色淡入），讲到关键词用 P.on 整块翻成深青并保持到下一件事开始；
//       不用 P.hot，也不用 0.3–0.6 秒的短促点亮——那正是闪烁的来源。
// 教鞭：目标点都放在讲的那一块下沿外十几像素；走位之前先收鞭，免得教鞭斜穿过字。
scene('vm', ({ root, s }) => {
  const N = 2;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  const { go } = P.classroomCam(cam, s, N);
  const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  const M = window.M;
  const snd = (n, t, g = 0.6) => sfx(n, t, { g });
  const tGo = Tend('g3') + 0.25;                       // 换站：g3 说完之后 0.25 秒，镜头走 1.6 秒

  // ── 小工具：白纸底板、等宽的一行字、按内容定底板大小 ──
  const board = (parent, x, y) => P.plate(parent, x, y, 10, 10, 'paper');
  const mono = (parent, x, y, text, fs) => {
    const e = h('div', 'lab plain mono', parent, esc(text));
    css(e, { fontSize: fs + 'px', lineHeight: '1.4', whiteSpace: 'pre' });
    px(e, x, y);
    return e;
  };
  const fit = (p, els, padX = 30, padY = 18) => {
    const w = els.reduce((m, e) => Math.max(m, e.offsetLeft + e.offsetWidth), 0) + padX;
    const hh = els.reduce((m, e) => Math.max(m, e.offsetTop + e.offsetHeight), 0) + padY;
    css(p, { width: w + 'px', height: hh + 'px' });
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

  // ═════════ 第一站：第三步与第四步 → 真实反汇编与两条计数 ═════════
  P.plaque(st0, s.chap, s.start + 1.15);

  // 四步流水线（与 03 章同一张图）：第三步编成指令、第四步执行指令，讲到哪一步哪一块翻深青
  const steps = ['切成记号', '排成树', '编成指令', '执行指令'].map((n, i) => P.step(st0, 92 + i * 438, 165, 420, 185, n));
  // 术语卡「虚拟机」（g1 说完时画面上要有这个注解）
  const vmDef = P.def(st0, 100, 400, 460, '虚拟机', '执行指令的那一部分。', { gloss: '虚拟机' });

  // 左栏：反汇编板，表头 + 13 条指令（分两列摆开）
  const exTag = h('div', 'lab plain', st0, '回显节选');
  css(exTag, { fontSize: '24px', lineHeight: '1.4' });
  px(exTag, 100, 158);
  const listCard = board(st0, 100, 200);
  const headRow = mono(listCard, 30, 20, '@main() [function 0]:\nInstructions (13):', 24);
  const bodyA = mono(listCard, 30, 90, DISASM.slice(0, 5).join('\n'), 24);
  const wA = Math.max(headRow.offsetWidth, bodyA.offsetWidth);
  const bodyB = mono(listCard, 30 + wA + 30, 20, DISASM.slice(5, 9).join('\n'), 24);
  const bodyC = mono(listCard, 30 + wA + 30, 160, DISASM.slice(9, 13).join('\n'), 24);
  fit(listCard, [headRow, bodyA, bodyB, bodyC]);

  // 右栏：这一句跑的程序、「调试模式」标签，以及「Found 2 functions」里的两行计数
  const dbgTag = P.tag(st0, 1250, 164, '调试模式');
  const cmd = P.strip(st0, 1440, 160, ['print double(21)'], { th: 52, fs: 30, gap: 0 });   // 整行一个记号：拆开会在记号之间多出 6 个空格格，把代码条撑出黑板
  const cntCard = board(st0, 1250, 246);
  const cntHead = mono(cntCard, 30, 18, 'Found 2 functions:', 24);
  const cntA = mono(cntCard, 30, 62, '@main: 13 instructions,\n 1 constants, MaxRegs=6', 30);
  const cntB = mono(cntCard, 30, 160, 'double: 6 instructions,\n 1 constants, MaxRegs=4', 30);
  fit(cntCard, [cntHead, cntA, cntB]);

  const tSteps = s.start + 1.28;                     // 四步流水线整排淡入
  const tStep3 = T('g1', '第三步');                    // 「第三步把树编成指令」
  const tStep4 = T('g1', '第四步');                    // 「第四步由虚拟机执行」
  const tVmIn = T('g1') + 0.23;                     // 术语卡早出（要留够读的时间），等旁白说到这个词再翻色
  const tVm = T('g1', '虚');                           // 「虚拟机」
  const tOut1 = Tend('g1') + 0.15;                  // 第一拍收尾：流水线与术语卡收起
  const tCmd = T('g2') + 0.1;                       // 「用调试模式运行」：程序与标签上屏
  const tList = T('g2') + 0.25;                     // 反汇编上屏（要留够 8.3 秒读完第一列，所以紧接着程序上屏）
  const tCnt = T('g2', 'double') + 0.3;             // 两行计数上屏
  const tCmdOn = T('g2', 'print');                  // 旁白读到这一行程序：代码条整条翻深青
  const tCmdOff = T('g3') - 0.15;                   // 下一句开始讲反汇编，代码条退回浅色
  const tCntA = T('g3', '主');                         // 「主程序 13 条」
  const tCntB = T('g3', '函');                         // 「函数 double 6 条」

  P.in(steps, tSteps, { d: 0.25, y: 0, stagger: 0.1 });
  snd('pop', tSteps);
  P.on(steps[2], tStep3, null);
  snd('blip', tStep3);
  P.on(steps[3], tStep4, null);
  snd('blip', tStep4);
  P.in(vmDef.el, tVmIn, { d: 0.3, y: 0 });
  P.on(vmDef.el, tVm, null);                       // 说到「虚拟机」时整块翻深青
  snd('chime', tVm);
  P.out(steps, tOut1, { d: 0.3, y: 0, stagger: 0.05 });
  P.out([vmDef.el], tOut1, { d: 0.3, y: 0 });
  P.in([dbgTag, cmd.el], tCmd, { d: 0.3, y: 0 });
  snd('pop', tCmd);
  P.in([exTag, listCard], tList, { d: 0.3, y: 0 });
  snd('pop', tList);
  P.in(cntCard, tCnt, { d: 0.3, y: 0 });
  snd('pop', tCnt);
  P.on(cmd.el, tCmdOn, tCmdOff);                  // 读到 print double(21) 时整条翻深青，讲下一句前退回浅色
  snd('blip', tCmdOn);
  P.on(listCard, tCntA, null);                     // 「主程序 13 条」：这 13 条整块翻成深青
  snd('chime', tCntA);
  P.on(cntCard, tCntB, null);                      // 「函数 double 6 条」：计数板整块翻成深青
  snd('chime', tCntB);
  tl.set(st0, { autoAlpha: 0 }, tGo + 1.7);

  // ═════════ 第二站：寄存器里的 21 与 42 ═════════
  // 执行记录：double 的 5 行，一行一个元素（讲到哪一步哪几行垫高亮）
  const exTag2 = h('div', 'lab plain', st1, 'double 的执行记录');
  css(exTag2, { fontSize: '24px', lineHeight: '1.4' });
  px(exTag2, 100, 158);
  const trace = P.lines(st1, 100, 200, TRACE, { fs: 24 });
  // 术语卡「寄存器」（g4 说完时画面上要有这个注解）
  const regDef = P.def(st1, 100, 436, 460, '寄存器', '虚拟机里放数据的一格。', { gloss: '寄存器' });
  // 寄存器架：四个格子先空着，值讲到时才填进去
  const rack = P.rack(st1, 1180, 170, [['r0', '', 150], ['r1', '', 150], ['r2', '', 150], ['r3', '', 150]]);
  rack.cells.forEach((c) => { css(c.el, { minWidth: '0px' }); css(c.v, { minHeight: '43px' }); });   // .cell 的 min-width 会把架子撑出画面；空格子也留出值那一行的高度，填值时架子不跳
  // 输出卡：函数返回后主程序的下一条指令，和打印出来的 42
  const outCard = board(st1, 1180, 335);
  mono(outCard, 30, 18, '@main 0008: ARGBLK  1', 24);
  const out42 = mono(outCard, 30, 68, '42', 88);
  css(out42, { lineHeight: '1.1' });
  css(outCard, { width: '500px', height: '183px' });

  const t1 = tGo + 1.65;                               // 镜头停稳：寄存器架进场
  const tRack = T('g4', '小格子') + 0.2;                // 「几个小格子」：教鞭指架子
  const tDef = T('g4', '叫') - 0.1;                    // 「叫寄存器」：术语卡进场
  const tReg = T('g4', '寄') + 0.1;                    // 说到「寄存器」：术语卡与四个格子整组翻深青
  const tTr = T('g5') + 0.1;                           // 执行记录进场
  const tR1 = T('g5', '二十一') + 0.1;                 // 「21 进了寄存器 r1」
  const tR1b = T('g5', 'r');                           // 「r1」：教鞭指这一格
  const tMul = T('g5', '乘') + 0.05;                   // 「乘 2 以后」：r2 是 21 的一份，r3 放 2
  const tDefOut = tMul + 0.75;                         // 术语卡读够了，收走
  const tR0 = T('g5', '零') + 0.12;                    // 「r0 是 42」
  const tOut = Tend('g5') - 0.5;                       // 输出卡提前进场（像素静止检查要求 2.5 秒内有一次够大的变化）
  const tRet = T('g6', '返');                          // 「函数返回」：教鞭指输出卡
  const t42 = T('g6', '四') + 0.05;                    // 「42 交给 print 打印出来」

  P.in([rack.el, exTag2], t1, { d: 0.3, y: 0 });
  snd('pop', t1);
  P.in(regDef.el, tDef, { d: 0.3, y: 0 });
  snd('pop', tDef);
  P.on([regDef.el, ...rack.cells.map((c) => c.el)], tReg, null);
  snd('chime', tReg);
  P.in(trace.el, tTr, { d: 0.3, y: 0 });
  snd('pop', tTr);
  keyed(rack.cells[1].v).at(tR1, { html: '21' });      // 21 进了 r1
  P.mark(trace, 0, null, tR1 + 0.1, null);             // 记录第 1 行：r1:21
  snd('blip', tR1);
  P.out([regDef.el], tDefOut, { d: 0.3, y: 0 });
  keyed(rack.cells[2].v).at(tMul, { html: '21' });     // r2 是它的一份
  keyed(rack.cells[3].v).at(tMul, { html: '2' });      // 乘的那个 2 放在 r3
  P.on(trace.el, tMul, null);                          // 整块翻深青：现在讲的是「乘 2」
  P.mark(trace, 1, null, tMul + 0.1, null, { j: 3 });  // 记录第 2–4 行：拷贝、装 2、相乘
  snd('chime', tMul);
  keyed(rack.cells[0].v).at(tR0, { html: '42' });      // 乘完 r0 是 42
  P.mark(trace, 4, null, tR0, null);                   // 记录最后一行：r0:42
  snd('blip', tR0);
  P.in(outCard, tOut, { d: 0.3, y: 0 });
  snd('pop', tOut);
  P.in(out42, t42, { d: 0.25, y: 0 });                 // 42 打印出来
  P.on(outCard, t42, null);                            // 输出卡整块翻成深青
  snd('chime', t42);

  go(tGo, 1, 1.6);
  P.erase(st1, s.end - 1.4, 0.9);
  P.home(s);

  // ── 吉祥物：先指第三步、第四步，再走到右栏下面指程序，走到反汇编板下面指它，再回到右栏指计数；
  //            第二站站在两栏之间，一格一格地指寄存器，函数返回后指着输出卡，42 打印出来时跳一下 ──
  M.move(T('g1') - 0.9, 1120, 955, { d: 0.9 });
  M.point(tStep3 + 0.15, 1200, 364);
  M.unpoint(tStep4 - 1.2);
  M.move(tStep4 - 1.1, 1560, 955, { d: 0.9 });
  M.point(tStep4 + 0.12, 1640, 364);
  M.unpoint(tOut1 - 0.35);
  M.move(tOut1 - 0.2, 1150, 955, { d: 1.0 });
  M.point(tCmd + 0.45, 1470, 226);                     // print double(21)
  M.unpoint(tList + 1.6);
  M.move(tList + 1.7, 600, 955, { d: 0.9 });           // 走到反汇编板下面
  M.point(tList + 2.7, 690, 526);                      // 反汇编
  M.unpoint(tCntA + 0.85);
  M.move(tCntA + 0.9, 1150, 955, { d: 0.9 });
  M.point(tCntB - 0.1, 1300, 522);                     // 两行计数
  M.unpoint(tGo - 0.2);
  M.move(tGo + 1.0, 1040, 955, { d: 0.8 });
  M.point(tRack, 1494, 322);                           // 寄存器架
  M.point(tR1b, 1419, 322);                            // r1
  M.point(tMul, 1719, 322);                            // r3
  M.point(tR0, 1269, 322);                             // r0
  M.unpoint(tOut + 0.25);
  M.point(tRet, 1230, 532);                            // 输出卡
  M.unpoint(t42 - 0.3);
  M.face(t42 - 0.2, 'happy');
  M.jump(t42, { h: 56 });
  M.pose(t42 + 0.5, 'cheer');
});
