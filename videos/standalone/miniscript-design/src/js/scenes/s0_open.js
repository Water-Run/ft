// 开场：两行只差一个空格的代码与各自的真实输出（research/lab/out_05_call.txt 的 c4、c3）；
// 镜头右移到片名纸——手册封面的排法：纸上每一块深色板在讲到它的时候整块出现。
// 动作按 out/w/REWORK.md：每一步都是一组对象同时换状态（整组翻成深青、整块深色板出现、镜头换站），
// 同时换状态的面积不少于约 9 万平方像素；相邻两步之间不超过 2.2 秒。
scene('open', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 3840);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 第一站：两行代码，右边是各自的输出 ──
  // 上面一行：print 后不留空格——空格格整个不画，代码连成一体
  const L1 = P.strip(board, 140, 190, ['print', 0, '(2 + 1) * 2', 0], { th: 170, fs: 84 });
  L1.gaps[0].style.display = 'none';
  css(L1.el, { width: '1010px', gap: '6px' });           // 记号之间只留 6px：上面一行真的是 print(2 + 1) * 2
  // 下面一行：print 后留一个空格——空格格先不画，讲到「只差一个空格」才亮成橙色
  const L2 = P.strip(board, 140, 600, ['print', 0, '(2 + 1) * 2', 1], { th: 170, fs: 84, gw: 36 });
  css(L2.el, { width: '1060px', gap: '6px' });           // 两行唯一的差别就是那个空格格
  const SP = L2.gaps[0];

  // 三块输出板：上面一行的 3、报错，下面一行的 6
  const O1 = P.term(board, 1250, 185, [{ t: '3', cls: 'big' }], { fs: 64 });
  css(O1.el, { width: '432px' });
  const E1 = P.term(board, 140, 400, [
    { t: 'Runtime Error: Uncaught Type error:' },
    { t: "can't apply '*' to null and number" },
  ], { fs: 34, w: 1000 });
  const O2 = P.term(board, 1250, 595, [{ t: '6', cls: 'big' }], { fs: 64 });
  css(O2.el, { width: '432px' });

  // ── 时刻 ──
  const tFlash = c0 + 0.30;                              // 开场：两行代码整组闪一下
  const tSpace = T('o1', '只差') - 0.10;                  // 只差一个空格
  const tTop = T('o2', '上面') - 0.15;                    // 上面一行
  const tThree = T('o2', '打印') - 0.05;                  // 先打印出 3
  const tErr = T('o2', '报错') - 0.05;                    // 然后报错
  const tBot = T('o3', '下面') - 0.15;                    // 下面一行
  const tSix = T('o3', '打印') - 0.05;                    // 打印出 6
  const tLang = T('o4', '在这') + 0.10;                   // 在这门语言里：两行一起亮
  const tSyn = T('o4', '空格') - 0.05;                    // 空格有时候是语法的一部分：三块结果板翻成浅色
  const tMove = Tend('o4') + 0.05;                       // 镜头右移到片名纸
  const tPaper = T('o5') - 0.25;                          // 片名纸整张刷进来
  const tTitle = T('o5', 'MiniScript');                   // 念到名字，标题板整块出现
  const tEn = T('o6', '封面') + 0.20;                     // 封面上印着的那句（英文）
  const tCn1 = T('o6', '世界') - 0.10;                    // 那句话的中文：前半
  const tCn2 = T('o6', '计算机') - 0.05;                  // 那句话的中文：后半
  const tSub1 = T('o7') - 0.35;                           // 它到底有多容易？
  const tSub2 = T('o8') - 0.10;                           // 这份容易是怎么设计出来的
  const tDes = T('o8', '设计') - 0.05;                    // 怎么设计出来的
  const tImp = T('o8', '实现') - 0.35;                    // 怎么实现的（提前：这一块要撑到本章结束）

  // ── 第一站的动作 ──
  // 开场：两行代码整组翻成深青再退回浅色——先让观众看见这两行
  P.on(L1.el, tFlash, tFlash + 0.75); P.on(L2.el, tFlash, tFlash + 0.75);
  sfx('pop', tFlash, { g: 0.55, p: -0.25 }); sfx('pop', tFlash + 0.05, { g: 0.55, p: 0.25 });
  // 只差一个空格：下面那行翻成深青，空格格亮成橙色
  P.on(L2.el, tSpace, tTop); show(SP, tSpace, { d: 0.2, y: 0 });
  sfx('tick', tSpace, { g: 0.6, p: 0.2 });
  // 上面一行：上面那行翻成深青，下面那行退回浅色
  P.on(L1.el, tTop, tBot);
  sfx('pop', tTop, { g: 0.6 });
  // 先打印出 3：输出板整块出现
  show(O1.el, tThree, { d: 0.25, y: 0 }); sfx('blip', tThree, { g: 0.7, p: 0.3 });
  // 然后报错：报错板整块出现，两行先后打出
  show(E1.el, tErr, { d: 0.25, y: 0 });
  appear(E1.rows[0], tErr + 0.12); appear(E1.rows[1], tErr + 0.28);
  sfx('error', tErr + 0.12, { g: 0.7, p: 0.3 });
  // 下面一行：下面那行翻成深青，上面那行退回浅色
  P.on(L2.el, tBot, null);
  sfx('pop', tBot, { g: 0.6, p: 0.25 });
  // 打印出 6：输出板整块出现
  show(O2.el, tSix, { d: 0.25, y: 0 }); sfx('chime', tSix, { g: 0.7, p: 0.3 });
  // 在这门语言里：上面那行也翻成深青，两行一起亮
  P.on(L1.el, tLang, null);
  sfx('pop', tLang, { g: 0.6 });
  // 空格有时候是语法的一部分：三块结果板翻成浅色——此刻要看的不是终端输出，是那两行代码
  P.on(O1.el, tSyn, null, { cls: 'k-lit' }); P.on(E1.el, tSyn, null, { cls: 'k-lit' }); P.on(O2.el, tSyn, null, { cls: 'k-lit' });
  sfx('blip', tSyn, { g: 0.5, p: 0.2 });

  // ── 镜头：两站之间走一次，全程 z = 1 ──
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[tMove, { x: 2880 }, 1.25]]);

  // ── 第二站：片名纸（手册封面的排法）──
  // 纸上每一样东西都先摆好，讲到哪一块哪一块整块出现（位置的单位是纸内的坐标）
  const paper = P.paper(board, 1990, 60, 1780, 870);   // 纸的中心正对镜头（x = 2880）
  P.minnie(paper, 1450, 20, 240);                        // 官网的标志
  // 片名：一整块深色板，念到「MiniScript」才出现
  const title = P.plate(paper, 100, 130, 1000, 146);
  const titleT = h('div', '', title, 'MiniScript');
  css(titleT, { position: 'absolute', left: '40px', top: '6px', fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '120px', lineHeight: 1.15, color: 'var(--paper)', whiteSpace: 'nowrap' });
  // 术语注解：这块板说的是什么（紧挨着标题板，离别的元素都留 30px 以上）
  const gloss = P.note(paper, 100, 306, '<b>MiniScript</b>：Joe Strout 设计的脚本语言，2017 年首次发布。', { gloss: 'MiniScript', w: 1400 });
  // 手册封面上印着的那句话：英文一块板，中文两块板——旁白念到哪一半，哪一半出现
  const qEn = P.plate(paper, 100, 376, 900, 160);
  const qEnT = h('div', '', qEn, "the world's easiest computer language");
  css(qEnT, { position: 'absolute', left: '40px', top: '28px', fontFamily: 'var(--serif)', fontWeight: 600, fontSize: '38px', lineHeight: 1.25, color: 'var(--paper)' });
  const qSrc = h('div', '', qEn, '—— 手册封面');
  css(qSrc, { position: 'absolute', left: '40px', top: '96px', fontSize: '28px', lineHeight: 1.3, color: 'var(--paper)' });
  const qCn1 = P.plate(paper, 1030, 376, 320, 160);
  const qCn1T = h('div', '', qCn1, '世界上最容易的');
  css(qCn1T, { position: 'absolute', left: '40px', top: '58px', fontSize: '34px', lineHeight: 1.3, color: 'var(--paper)', whiteSpace: 'nowrap' });
  const qCn2 = P.plate(paper, 1370, 376, 320, 160);
  const qCn2T = h('div', '', qCn2, '计算机语言');
  css(qCn2T, { position: 'absolute', left: '40px', top: '58px', fontSize: '34px', lineHeight: 1.3, color: 'var(--paper)', whiteSpace: 'nowrap' });
  // 片名的两行副标题：上排一块，下排三块，讲到哪一块哪一块出现
  const sub1 = P.plate(paper, 100, 566, 720, 120);
  const sub1T = h('div', '', sub1, '最简单的编程语言');
  css(sub1T, { position: 'absolute', left: '40px', top: '14px', fontFamily: 'var(--serif)', fontWeight: 600, fontSize: '78px', lineHeight: 1.15, color: 'var(--paper)' });
  const SUB = [['语法', 100, 500], ['设计和', 620, 500], ['实现', 1140, 500]];
  const sub2 = SUB.map(([txt, x, w]) => {
    const p = P.plate(paper, x, 710, w, 135);
    const t = h('div', '', p, txt);
    css(t, { position: 'absolute', left: '0px', top: '4px', fontFamily: 'var(--serif)', fontWeight: 600, fontSize: '100px', lineHeight: 1.2, color: 'var(--paper)', whiteSpace: 'nowrap' });
    css(t, { left: Math.round((w - t.offsetWidth) / 2) + 'px' });
    return p;
  });

  // o5：片名纸整张刷进来
  show(paper, tPaper, { d: 0.3, y: 0 });
  sfx('thud', tPaper + 0.2, { g: 0.6, p: -0.2 });
  // o5：念到名字，标题板整块出现
  show(title, tTitle, { d: 0.25, y: 0 }); sfx('pop', tTitle, { g: 0.6, p: -0.25 });
  // o6：封面上印着的那句——英文一整块，中文念到一半出现一块
  show(qEn, tEn, { d: 0.25, y: 0 }); sfx('blip', tEn, { g: 0.6, p: 0.2 });
  show(qCn1, tCn1, { d: 0.25, y: 0 });
  show(qCn2, tCn2, { d: 0.25, y: 0 }); sfx('blip', tCn2, { g: 0.5, p: 0.2 });
  // o7、o8：片名的两行副标题；讲到哪一块，哪一块出现
  show(sub1, tSub1, { d: 0.25, y: 0 }); sfx('pop', tSub1, { g: 0.6, p: -0.25 });
  show(sub2[0], tSub2, { d: 0.25, y: 0 }); sfx('pop', tSub2, { g: 0.6, p: -0.25 });
  show(sub2[1], tDes, { d: 0.25, y: 0 }); sfx('pop', tDes, { g: 0.6, p: 0 });
  show(sub2[2], tImp, { d: 0.25, y: 0 }); sfx('pop', tImp, { g: 0.6, p: 0.25 });
});
