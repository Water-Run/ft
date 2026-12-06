// 第 06 章「实现：指令和寄存器」：四站，镜头只在站与站之间平移，z 全程 1。
// 主画面：源代码编出来的一条条指令，和指令放进寄存器的格子。
//   站 1（g1–g2）：四步流水线里的第三步、第四步，各配一个源码文件；「虚拟机」这块术语板（它跟着镜头走到下一站）。
//   站 2（g3–g7）：print "Hi" 编出来的 7 条指令（回显 p1）、常量表与全局表、寄存器架；「寄存器」这块术语板。
//   站 3（g8–g13）：double 编出来的 6 条、主程序的 13 条，执行记录里 21 进 r1、乘 2 以后 r0 是 42，输出 42。
//   站 4（g14）：主程序 13 条与函数 6 条两张计数板，以及 README.md:3 的那句话。
// 事实：research/FACTS.md「### 06 实现：指令和寄存器」；回显 research/lab/out_07_pipeline.txt 的 p1、p2。
// 画面上的指令、地址、常量、寄存器名、输出逐字照抄回显；回显里没有的，不补。
// 动作按简报 §4–§5：每一步是一组对象同时换状态（整组翻成深青、大块深色板出现或收起、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
// 深色板翻成浅底（k-lit）才是量得出来的一步：深青底翻深青底只差一点点颜色。
scene('vm', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 7680);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 终端板：一整块贴字。整块文字放一个元素里，版面扫描才只算一项（同屏文字项的上限是 16）。
  const panel = (parent, x, y, w, hh, text, o = {}) => {
    const t = P.term(parent, x, y, [text], { fs: o.fs || 28 });
    css(t.el, { width: w + 'px', height: hh + 'px' });
    t.el.dataset.name = o.name || '终端输出';
    t.fs = o.fs || 28;
    t.pad = o.pad != null ? o.pad : 22;
    if (o.center) css(t.rows[0], { textAlign: 'center' });
    return t;
  };
  // 指出某几行：在左边留白处画一条橙色的竖条，不压在字上。
  const markRows = (pnl, i0, i1, t0, t1, name, o = {}) => {
    const lh = (o.fs || pnl.fs) * 1.4, top = o.pad != null ? o.pad : (pnl.pad || 22);
    const e = h('i', '', pnl.el);
    css(e, { position: 'absolute', left: '8px', width: '14px',
             top: (top + i0 * lh + 4) + 'px', height: ((i1 - i0 + 1) * lh - 8) + 'px',
             background: 'var(--accent)', borderRadius: '5px', opacity: '0', pointerEvents: 'none' });
    e.dataset.name = name || '行标记';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    return e;
  };
  // 深色板：底板 + 里面居中的白字
  const darkCard = (parent, x, y, w, hh, text, o = {}) => {
    const p = P.plate(parent, x, y, w, hh, o.cls);
    const t = h('div', '', p, esc(text));
    css(t, { position: 'absolute', left: '0', right: '0', top: '50%', marginTop: '-0.62em',
             textAlign: 'center', fontFamily: o.mono === false ? 'var(--sans)' : 'var(--mono)',
             fontWeight: o.weight || 500, fontSize: (o.fs || 28) + 'px', lineHeight: 1.24, color: '#ffffff' });
    t.dataset.name = o.name || '板上的字';
    return p;
  };
  // 收起：快起慢收（不用 hide 的慢起淡出）
  const fadeOut = (e, t, d) => to(e, t, { autoAlpha: 0, duration: d || 0.25, ease: 'power2.out' });

  // ── 回显原文：指令、地址、常量、全局表、计数（out_07_pipeline.txt 的 p1、p2）──
  const P1_INS = [
    'Instructions (7):',
    '0000:  20010000 | GLOADV  r1, g0',
    '0001:  03020000 | LOAD    r2, k0',
    '0002:  30000001 | ARGBLK  1',
    '0003:  31020000 | ARG     r2',
    '0004:  34000301 | CALL    r0, r3, r1',
    '0005:  3E000000 | ERRCHK  r0',
    '0006:  35000000 | RETURN',
  ].join('\n');
  const P1_HEAD = [
    '@main() [function 0]:',
    'Local var registers: 4',
    'Constants (1):',
    '   0. Hi',
    'Global refs (1):',
    'g0. print',
  ].join('\n');
  const P2_SRC = 'double = [[kw]]function[[/kw]](x)\n    [[kw]]return[[/kw]] x * 2\n[[kw]]end function[[/kw]]\n\nprint double(21)';
  const P2_FUN = [
    'double(x) [function 1]:',
    '0000:  0B010000 | NAME    r1, k0',
    '0001:  06020100 | LOADC   r2, r1, k0',
    '0002:  02030002 | LOAD    r3, 2',
    '0003:  0F000203 | MUL     r0, r2, r3',
    '0004:  35000000 | RETURN',
    '0005:  35000000 | RETURN',
  ].join('\n');
  const P2_MAIN = [
    'Instructions (13):',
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
    '0012:  35000000 | RETURN',
  ].join('\n');
  const P2_TRACE = 'double 0004: RETURN      r0:42, r1:21, r2:21';
  const P2_COUNT_MAIN = '@main: 13 instructions, 1 constants, MaxRegs=6';
  const P2_COUNT_FUN = 'double: 6 instructions, 1 constants, MaxRegs=4';

  // ── 时刻（都由旁白的词推出来）──
  const tA0 = c0 + 0.15;                       // 四步整组进场（章节卡收走就跟上）
  const tA1 = T('g1', '第三步');               // 第三步亮起来
  const tA2 = T('g1', '编成指令');             // 第三步的那个文件
  const tA3 = T('g1', '第四步');               // 第四步亮起来
  const tA4 = T('g1', '执行指令');             // 第四步的那个文件
  const tA5 = T('g2') - 0.40;                 // 前两步收起，只留正在讲的两步
  const tA5b = T('g2', '叫') + 0.15;           // 两块文件名收起
  const tA6 = T('g2') + 0.05;                 // 「虚拟机」这块术语板
  const tM1 = Tend('g2') + 0.10;               // 镜头：站 1 → 站 2
  const tB0 = tM1 + 0.05;                     // 站 2 的源码条进场
  const tB1 = T('g3', '调试模式');             // 反汇编整块出现
  const tB2 = T('g3', '能看到');               // 这一整块亮起来
  const tB3 = T('g3', '编出来');               // 源码条亮起来
  const tB4 = T('g4') + 0.05;                 // 常量表与全局表出现
  const tB5 = T('g4', '一共');                 // 源码条退回浅色，七条一起被标出
  const tB6 = T('g5', '前两条');               // 寄存器架整块出现
  const tB7 = T('g5', '各');                   // 四个格子一起亮起来
  const tB8 = T('g6', '寄存器') - 0.51;        // 「寄存器」这块术语板换上来
  const tB9 = T('g6', '从');                   // 常量表与全局表亮起来
  const tB10 = T('g7') + 0.05;                // 输出的那一格换上来
  const tB11 = T('g7', '参数');                // 反汇编退回深色
  const tM2 = Tend('g7') + 0.10;               // 镜头：站 2 → 站 3
  const tC0 = tM2 + 0.05;                     // 站 3 的源码与文件名牌进场
  const tC1 = T('g8', '函数');                 // 主程序的十三条出现
  const tC2 = T('g9', 'double');               // 源码翻成深青
  const tC3 = T('g9', '把');                   // 源码退回浅色，乘 2 那一行被标出
  const tC4 = T('g10') + 0.05;                // 函数自己的六条指令出现
  const tC5 = T('g11', '主程序');              // 主程序那十三条亮起来
  const tC6 = T('g11', '21');                  // 六条亮起来，寄存器里放进三个值
  const tC7 = T('g12', '21');                  // 执行记录出现：21 进了 r1
  const tC8 = T('g12', '乘');                  // 主程序退回深色
  const tC9 = T('g12', '42');                  // 42 出现
  const tC10 = T('g13', '函数');               // 42 亮起来
  const tC11 = T('g13', 'print');              // 六条退回深色
  const tM3 = Tend('g13') + 0.10;              // 镜头：站 3 → 站 4
  const tD1 = T('g14', '主程序');              // 主程序 13 条
  const tD2 = T('g14', '6');                   // 函数 6 条
  const tD3 = T('g14', '这是') - 0.30;         // README.md:3 的那句话
  const tD4 = T('g14', '做法');                // 那句话亮起来

  // ═════════ 第一站：四步流水线 → 虚拟机 ═════════
  const steps = ['切成记号', '排成树', '编成指令', '执行指令'].map((n, i) => P.step(board, 130 + i * 420, 180, 380, 230, n));
  const cardA = darkCard(board, 970, 435, 400, 220, 'cs/CodeGenerator.cs', { fs: 28, name: '文件名 cs/CodeGenerator.cs' });
  const cardB = darkCard(board, 1390, 435, 380, 220, 'cs/VM.cs', { fs: 28, name: '文件名 cs/VM.cs' });
  // 「虚拟机」这块术语板：它跟着镜头走到下一站，在那儿再换成「寄存器」
  const dpVm = P.defPlate(board, 130, 450, 790, 240, '虚拟机',
    '一台用软件模拟出来的计算机；它只按事先编好的指令做事。',
    { gloss: '虚拟机' });

  steps.forEach((k) => show(k, tA0, { d: 0.25, y: 0 }));
  P.on(steps[2], tA1, null);
  show(cardA, tA2, { d: 0.25, y: 0 });
  P.on(steps[3], tA3, null);
  show(cardB, tA4, { d: 0.25, y: 0 });
  fadeOut(steps[0], tA5); fadeOut(steps[1], tA5);
  fadeOut(cardA, tA5b); fadeOut(cardB, tA5b);   // 两块文件名在镜头走之前收走：术语板掠过它们会压住字
  show(dpVm.el, tA6, { d: 0.25, y: 0 });
  sfx('pop', tA0, { g: 0.5 });
  sfx('tick', tA1, { g: 0.5, p: -0.2 });
  sfx('blip', tA2, { g: 0.5 });
  sfx('tick', tA3, { g: 0.5, p: 0.2 });
  sfx('blip', tA4, { g: 0.5 });
  sfx('whoosh', tA5, { g: 0.45 });
  sfx('chime', tA6, { g: 0.55 });

  // ═════════ 第二站：print "Hi" 的 7 条指令与寄存器架 ═════════
  const X2 = 1920;
  const tagP1 = P.tag(board, X2 + 120, 178, 'p1.ms', 'mono');
  const strip1 = P.strip(board, X2 + 120, 240, [['print', 0], ['"Hi"', 1]], { th: 175, fs: 76, gw: 30 });
  strip1.gaps.forEach((g) => { g.style.display = 'none'; });      // 这一章不讲空格，标记收起来
  const ins1 = panel(board, X2 + 990, 185, 680, 358, P1_INS, { fs: 28, name: 'p1 反汇编' });
  const head1 = panel(board, X2 + 990, 575, 470, 262, P1_HEAD, { fs: 26, name: 'p1 常量与全局表' });
  const outHi = darkCard(board, X2 + 990, 575, 470, 262, 'Hi', { fs: 120, cls: 'term', name: 'p1 输出' });
  const dpReg = P.defPlate(board, X2 + 130, 450, 790, 240, '寄存器',
    '虚拟机里放数据的一格；指令写明取哪格、放哪格。',
    { gloss: '寄存器' });
  const rack1 = P.rack(board, X2 + 120, 720, [['r0', ''], ['r1', ''], ['r2', ''], ['r3', '']]);
  rack1.cells.forEach((c) => { css(c.el, { width: '160px', minWidth: '160px', padding: '10px 14px 28px' }); css(c.v, { fontSize: '28px' }); });

  show(tagP1, tB0, { d: 0.25, y: 0 });
  show(strip1.el, tB0, { d: 0.25, y: 0 });
  show(ins1.el, tB1, { d: 0.25, y: 0 });
  P.on(ins1.el, tB2, tB11, { cls: 'k-lit' });
  P.on(strip1.el, tB3, tB5);
  show(head1.el, tB4, { d: 0.25, y: 0 });
  markRows(ins1, 1, 7, tB5, null, '七条指令');
  show(rack1.el, tB6, { d: 0.25, y: 0 });
  markRows(ins1, 1, 2, tB6, null, '前两条指令');
  keyed(rack1.cells[1].v).at(T('g5', 'print'), { html: 'print' });
  keyed(rack1.cells[2].v).at(T('g5', '字符串'), { html: 'Hi' });
  P.on(rack1.cells.map((c) => c.el), tB7, null, { cls: 'k-lit' });
  fadeOut(dpVm.el, tB8 - 0.25);                 // 「虚拟机」先收走
  show(dpReg.el, tB8, { d: 0.25, y: 0 });
  fadeOut(dpReg.el, tM2 + 0.45);
  P.on(head1.el, tB9, null, { cls: 'k-lit' });
  fadeOut(head1.el, tB10 - 0.10);
  show(outHi, tB10, { d: 0.25, y: 0 });
  markRows(ins1, 3, 5, tB10, null, '中间三条指令');
  sfx('whoosh', tB0, { g: 0.5 });
  sfx('pop', tB1, { g: 0.6 });
  sfx('chime', tB2, { g: 0.5, p: 0.2 });
  sfx('tick', tB3, { g: 0.45 });
  sfx('blip', tB4, { g: 0.5 });
  sfx('pop', tB5, { g: 0.55 });
  sfx('pop', tB6, { g: 0.6 });
  sfx('tick', tB7, { g: 0.45, p: -0.2 });
  sfx('chime', tB8, { g: 0.55 });
  sfx('tick', tB9, { g: 0.45 });
  sfx('pop', tB10, { g: 0.6, p: 0.25 });
  sfx('blip', tB11, { g: 0.5 });

  // ═════════ 第三站：double 与主程序 ═════════
  const X3 = 3840;
  const tagP2 = P.tag(board, X3 + 120, 175, 'p2.ms', 'mono');
  const src2 = P.code(board, X3 + 120, 250, P2_SRC, { fs: 30, w: 420 });
  const fun2 = panel(board, X3 + 580, 185, 600, 299, P2_FUN, { fs: 24, name: 'double 的六条指令' });
  const main2 = panel(board, X3 + 1210, 185, 580, 520, P2_MAIN, { fs: 24, name: '主程序的十三条指令' });
  const trace2 = panel(board, X3 + 120, 520, 740, 120, P2_TRACE, { fs: 24, name: '执行记录' });
  const out42 = panel(board, X3 + 1210, 730, 420, 190, '42', { fs: 84, center: true, name: 'p2 输出' });
  // 寄存器架：第二站那块原样带到这一站——镜头走的时候它跟着走，位置不动
  const rack2 = rack1;

  show(tagP2, tC0, { d: 0.25, y: 0 });
  show(src2, tC0, { d: 0.25, y: 0 });
  show(main2.el, tC1, { d: 0.25, y: 0 });
  P.on(src2, tC2, tC3);
  markRows(src2, 1, 1, tC3, null, '乘 2 那一行', { fs: 30, pad: 18 });
  show(fun2.el, tC4, { d: 0.25, y: 0 });
  P.on(main2.el, tC5, tC8, { cls: 'k-lit' });
  P.on(fun2.el, tC6, tC11, { cls: 'k-lit' });
  markRows(main2, 3, 5, tC6, null, '放进寄存器的三条指令');
  keyed(rack2.cells[1].v).at(T('g11', 'print'), { html: 'print' });
  keyed(rack2.cells[2].v).at(T('g11', 'double'), { html: 'double' });
  keyed(rack2.cells[3].v).at(tC6, { html: '21' });
  show(trace2.el, tC7, { d: 0.25, y: 0 });
  markRows(trace2, 0, 0, tC7, null, '执行记录那一行');
  show(out42.el, tC9, { d: 0.25, y: 0 });
  P.on(out42.el, tC10, null, { cls: 'k-lit' });
  markRows(fun2, 4, 4, tC10, null, 'RETURN 那一条');
  sfx('whoosh', tC0, { g: 0.5 });
  sfx('pop', tC1, { g: 0.6 });
  sfx('tick', tC2, { g: 0.45 });
  sfx('blip', tC3, { g: 0.5 });
  sfx('pop', tC4, { g: 0.6 });
  sfx('pop', tC5, { g: 0.55, p: -0.2 });
  sfx('tick', tC6, { g: 0.5, p: 0.2 });
  sfx('blip', tC7, { g: 0.5 });
  sfx('tick', tC8, { g: 0.4 });
  sfx('chime', tC9, { g: 0.6, p: 0.25 });
  sfx('blip', tC10, { g: 0.5 });
  sfx('tick', tC11, { g: 0.4 });

  // ═════════ 第四站：13 条与 6 条，2.0 才有的做法 ═════════
  const X4 = 5760;
  const cntA = darkCard(board, X4 + 130, 200, 780, 260, '13', { fs: 170, name: '主程序的条数' });
  const cntB = darkCard(board, X4 + 1000, 200, 780, 260, '6', { fs: 170, name: '函数的条数' });
  const cntA2 = panel(board, X4 + 130, 500, 780, 110, P2_COUNT_MAIN, { fs: 24, name: '主程序的计数' });
  const cntB2 = panel(board, X4 + 1000, 500, 780, 110, P2_COUNT_FUN, { fs: 24, name: '函数的计数' });
  const quote = panel(board, X4 + 471, 650, 1030, 180, 'MiniScript 2.0 is a complete rewrite', { fs: 44, name: 'README 原文' });
  const labReadme = P.lab(board, X4 + 471, 860, 'README.md:3', 'mute');

  show(cntA, tD1, { d: 0.25, y: 0 });
  show(cntA2.el, tD1 + 0.12, { d: 0.25, y: 0 });
  show(cntB, tD2, { d: 0.25, y: 0 });
  show(cntB2.el, tD2 + 0.12, { d: 0.25, y: 0 });
  show(quote.el, tD3, { d: 0.25, y: 0 });
  show(labReadme, tD3 + 0.1, { d: 0.25, y: 0 });
  P.on(quote.el, tD4, null, { cls: 'k-lit' });
  sfx('pop', tD1, { g: 0.65 });
  sfx('pop', tD2, { g: 0.6, p: 0.2 });
  sfx('chime', tD3, { g: 0.55 });
  sfx('chime', tD4, { g: 0.5, p: 0.25 });

  // ── 镜头：站与站之间各走一次，全程 z = 1 ──
  // 两块共用的对象跟着镜头走：它们挪 1920，镜头也挪 1920，在画面上看起来它们没有动
  fromTo(dpVm.el, tM1, { x: 0, y: 0 }, { x: 1920, y: 0, duration: 0.45, ease: 'power3.inOut' });
  fromTo(rack1.el, tM2, { x: 0, y: 0 }, { x: 1920, y: 0, duration: 0.50, ease: 'power3.inOut' });
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tM1, { x: 2880 }, 0.45],
    [tM2, { x: 4800 }, 0.50],
    [tM3, { x: 6720 }, 0.45],
  ]);
});
