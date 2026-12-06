// 开场：MiniScript 是什么、谁做的、给谁用、怎么用、多小；两行只差一个空格的代码；官网吉祥物与手册封面。
// 事实：research/FACTS.md 的 open 一节；回显 research/lab/out_05_call.txt 的 c4（先打印 3 再报错）与 c3（打印 6）；
//       发布说明的开头见 research/lab/out_11_docs.txt；速查表按 research/_src/miniscript-v1.6.2/QuickRef.md 的内容自己重排。
// 真实素材：design/site-home.png、design/manual-cover.png、design/minnie.png。
// 三站：①这是什么（o1–o6）②两行只差一个空格（o7–o10）③吉祥物与手册封面（o11–o14）。
// 镜头只在站与站之间移动两次，全程 z = 1；每一步都是一组对象同时换状态：整块深色板出现、浅色牌整组翻成深青、镜头换站。
// 一步同时换状态的面积不少于约 11 万平方像素（实测：5 万平方像素的翻色只有 3.8‰，够不着 3.98‰ 的阈值），
// 相邻两步之间不超过 2.2 秒。
//
// ── 速查表：按官方速查表（research/_src/miniscript-v1.6.2/QuickRef.md，MIT）的内容自己重排的一页，
//    不是 PDF 的渲染图。整页画在 canvas 上当作纹理（版面上看不清的字是纹理，不当正文读），
//    三种控制结构另用大号字写在旁边的深色板上。
function quickrefCanvas(parent, x, y, w, hh) {
  const W = 2040, H = 1220;
  const c = h('canvas', '', parent);
  px(c, x, y, w, hh);
  css(c, { position: 'absolute' });
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#f8f8f8'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#004c65'; g.font = '700 88px "Serif SC"';
  g.fillText('MiniScript Quick Reference', 60, 120);
  g.fillStyle = '#505050'; g.font = '400 60px "Mono"';
  g.fillText('version 1.5', 60, 205);
  g.strokeStyle = '#004c65'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(60, 245); g.lineTo(W - 60, 245); g.stroke();
  const COLS = [
    [60, [['Clean Syntax', [
      'Put one statement per line,',
      'with no semicolons, except to',
      'join multiple statements.',
      'Code blocks use keywords.',
      "Indentation doesn't matter.",
      'Comments begin with //.',
      'All variables are local.',
      'MiniScript is case-sensitive.',
    ]], ['Control Flow', [
      'if, else if, else, end if',
      'while, end while',
      'for, end for',
      'break & continue',
    ]]]],
    [1060, [['Data Types', [
      'Numbers:  + - * / % ^',
      'and or not  == != > >=',
      'Strings:  + concat, - chop',
      '* / replicate  [i] [i:j]',
      'Lists:  [2, 4, 6, 8]',
      'x[0]  x[-1]  x[1:3]',
      'Maps:  {1:"one", 2:"two"}',
    ]], ['Functions', [
      'triple = function(n=1)',
      '    return n*3',
      'end function',
      'print triple(5)  // 15',
    ]]]],
  ];
  COLS.forEach(([cx, secs]) => {
    let yy = 330;
    secs.forEach(([head, lines]) => {
      g.fillStyle = '#004c65'; g.font = '700 66px "Serif SC"';
      g.fillText(head, cx, yy); yy += 84;
      g.fillStyle = '#222222'; g.font = '400 60px "Mono"';
      lines.forEach((t) => { g.fillText(t, cx, yy); yy += 76; });
      yy += 40;
    });
  });
  return freeze(c);
}

scene('open', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 素材裁切：图像里的字要读得出来，就放大那一块。
  // iw/ih 是整张素材的像素尺寸，rect 是要露出来的那一块（素材自己的坐标系）。
  // 用背景图而不是 <img>：<img> 的元素框是整张放大后的图，被裁掉的部分也算，压盖检查会把它
  // 当成一块横跨别处的色块；背景图的框就是露出来的那一块。载入仍放进 window.PENDING。
  const shot = (parent, x, y, w, hh, src, iw, ih, rect, name) => {
    const [cx, cy, cw] = rect, k = w / cw;
    const box = h('div', '', parent); px(box, x, y, w, hh);
    css(box, { position: 'absolute', overflow: 'hidden', backgroundImage: 'url(design/' + src + ')',
      backgroundSize: (iw * k) + 'px ' + (ih * k) + 'px', backgroundPosition: (-cx * k) + 'px ' + (-cy * k) + 'px',
      backgroundRepeat: 'no-repeat' });
    box.dataset.name = name;
    const pre = new Image(); pre.src = 'design/' + src;
    window.PENDING = window.PENDING || [];
    window.PENDING.push(new Promise((res) => { pre.onload = res; pre.onerror = res; }));
    return { el: box };
  };
  // 深色板上的一行字
  const onPlate = (parent, x, y, text, o = {}) => {
    const e = h('div', '', parent, text);
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', fontSize: (o.fs || 32) + 'px', lineHeight: 1.3,
      color: o.col || 'var(--paper)', fontFamily: o.mono ? 'var(--mono)' : 'var(--sans)', whiteSpace: 'nowrap' });
    return e;
  };
  // 退场：快起慢收（不用 hide 的慢起淡出）
  const fadeOut = (els, t, o = {}) => els.forEach((e, i) => { if (e) hide(e, t + i * (o.stagger || 0.05), { y: 0, d: o.d || 0.3, ease: 'power3.in' }); });

  // ══ 时刻（全部由句号推出）══
  const tSite  = c0 + 0.02;                                // 官网首页截图（第一句之前就铺开）
  const tDef   = T('o1', '脚本语言') - 0.07;                // 术语注解板：MiniScript 是什么
  const tRel   = T('o1', '2017') - 0.06;                    // 发布说明的第一版
  const tRelLit = T('o1', '首次发布') - 0.05;                // 说到「首次发布」，这块板翻成深色
  const tCover = T('o2', '设计者') - 0.15;                  // 手册封面整页
  const tBy    = T('o2', 'Joe') - 0.50;                     // 封面上的署名
  const tUse0  = T('o3') - 0.06;                            // 两块用途板整组出现
  const tUseA  = T('o3', '给学编程的人用') - 0.08;           // 第一块用途（发布说明同时收起来）
  const tUseB  = T('o3', '嵌进别的程序里') - 0.08;           // 第二块用途
  const tCoverOut = T('o3') + 0.26;                        // 封面整页收起
  const tGame  = T('o4') - 0.05;                            // 游戏窗口（自绘示意）
  const tPane  = T('o4', '就是放进一个') - 0.07;             // 脚本窗
  const tRun   = T('o5') - 0.05;                            // 脚本跑起来
  const tQuick = T('o6') - 0.05;                            // 速查表整页
  const tSrc   = tQuick + 0.25;                             // 出处
  const tCore  = T('o6', '语言的核心');                      // 语言的核心：三种控制结构
  const tK1 = tCore - 0.72, tK2 = tCore - 0.22, tK3 = tCore + 0.18;
  const tMove1 = Tend('o6') + 0.13;                         // 镜头：站 1 → 站 2
  const tStrip = tMove1 + 0.30;                             // 两行代码
  const tS7    = T('o7', '只差') - 0.06;                     // 只差一个空格
  const tLeg   = T('o7', '结果') - 0.07;                     // 空格标记的图例
  const tS8    = T('o8', '上面一行') - 0.06;                  // 上面一行
  const tThree = T('o8', '3') - 0.07;                        // 先打印出 3
  const tErr   = T('o8', '报错') - 0.07;                      // 然后报错
  const tS9    = T('o9', '下面一行') - 0.06;                  // 下面一行
  const tSix   = T('o9', '6') - 0.07;                        // 打印出 6
  const tOut   = T('o10', '一个空格') - 0.58;                // 三个输出板退回
  const tLegOut = T('o10', '能改变') - 0.05;                 // 图例收起，注意力回到代码
  const tGap   = T('o10', '空格') - 0.50;                    // 空格标记亮起来
  const tMove2 = Tend('o10') + 0.01;                        // 镜头：站 2 → 站 3
  const tMasc  = T('o11') + 0.14;                           // 官网上的吉祥物
  const tMascOn = T('o11', '由官网上的吉祥物带路') - 0.06;    // 讲到吉祥物
  const tQuote = T('o12') - 0.04;                            // 封面上那句话（英文原文）
  const tCn    = T('o12', '世界上最容易的计算机语言') - 0.86;  // 那句话的中文
  const tMascOut = T('o12', '语言') - 0.50;                  // 吉祥物让位
  const tAuthor = T('o13', '作者') - 0.08;                   // 署名卡整块翻成浅底
  const tSelf   = T('o13', '自我评价') - 0.08;               // 中文译文整块翻成浅底：这是作者自己的评价
  const tMascBack = T('o14') + 0.15;                        // 吉祥物回来带路：两个问题
  const tQ1    = T('o14', '怎么设计出来的') - 0.12;           // 第一个问题
  const tQ2    = T('o14', '又是') - 0.55;                    // 第二个问题：在两句之间的停顿里先出现，念到时已在屏上，留够读完的时间

  // ══ 第一站：这是什么、谁做的、给谁用 ══
  // 官网首页（真实截图）：放大标题与第一段，截自 design/site-home.png
  const site = shot(board, 120, 190, 1020, 180, 'site-home.png', 1280, 1000, [288, 72, 518, 92], '官网首页');
  const siteLab = P.lab(board, 120, 378, 'miniscript.org 首页 · 开头', 'mute');
  // 术语注解：MiniScript 是什么（官网首页的原话）
  const def = P.defPlate(board, 120, 440, 1020, 210, 'MiniScript',
    '一门<b>干净、简单</b>的语言——官网首页的原话：a clean, simple language。',
    { gloss: 'MiniScript' });
  // 发布说明的开头（FACTS 引的 out_11_docs.txt）与它的出处
  const rel = P.term(board, 120, 690, [
    { t: 'Version 1.0: Apr 27, 2017 — Initial release.' },
    { t: 'MiniScript-Release-Notes.txt · 开头', cls: 'dim' },
  ], { fs: 30, w: 880 });
  // 手册封面（真实素材）：整页
  const cover = shot(board, 1240, 400, 420, 530, 'manual-cover.png', 1224, 1584, [22, 0, 1182, 1490], '手册封面');
  // 封面上的署名：封面里那一行放大出来（深色板整块出现）
  const byCard = P.plate(board, 1240, 190, 500, 180);
  css(byCard, { background: 'color-mix(in srgb, var(--on-bg) calc(var(--k) * 100%), var(--teal))' });   // 讲到「作者」时整块翻成浅底
  const byShot = shot(byCard, 55, 12, 390, 118, 'manual-cover.png', 1224, 1584, [130, 765, 165, 50], '封面署名');
  const byLab = onPlate(byCard, 20, 138, 'MiniScript Manual v2.0 · 封面署名', { fs: 28, col: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--paper))' });
  // 两块用途板
  const useA = P.step(board, 120, 840, 720, 100, '学编程'); css(useA, { fontSize: '48px' });
  const useB = P.step(board, 870, 840, 720, 100, '嵌进别的程序'); css(useB, { fontSize: '48px' });

  // ── 第一站的动作 ──
  show(site.el, tSite, { d: 0.3, y: 0 });
  sfx('whoosh', tSite, { g: 0.5 });
  show(siteLab, tSite + 0.1, { y: 0, d: 0.25 });
  show(def.el, tDef, { d: 0.25, y: 0 });
  sfx('blip', tDef, { g: 0.6 });
  show(rel.el, tRel, { d: 0.25, y: 0 });
  sfx('tick', tRel, { g: 0.6 });
  // o1 末：说到「首次发布」，这块板整块翻成深青
  P.on(rel.el, tRelLit, null, { cls: 'k-lit' });
  sfx('pop', tRelLit, { g: 0.55, p: -0.25 });
  // o2：手册封面整页出现，署名放大出来
  show(cover.el, tCover, { d: 0.3, y: 0 });
  sfx('thud', tCover, { g: 0.6 });
  show(byCard, tBy, { d: 0.25, y: 0 });
  show(byShot.el, tBy + 0.12, { d: 0.25, y: 0 });
  show(byLab, tBy + 0.2, { y: 0, d: 0.25 });
  sfx('pop', tBy, { g: 0.6, p: 0.3 });
  // o3：两块用途板整组出现，讲到哪一块哪一块翻成深青；发布说明同时收起来
  show(useA, tUse0, { d: 0.25, y: 0 }); show(useB, tUse0 + 0.12, { d: 0.25, y: 0 });
  sfx('pop', tUse0, { g: 0.5, p: -0.3 }); sfx('pop', tUse0 + 0.12, { g: 0.5, p: 0.3 });
  P.on(useA, tUseA, tUseB); P.on(useB, tUseB, null);
  fadeOut([rel.el], tUseA, { d: 0.3 });
  sfx('pop', tUseA, { g: 0.6, p: -0.3 }); sfx('pop', tUseB, { g: 0.6, p: 0.3 });
  // 官网首页这段讲完就收起来
  fadeOut([site.el, siteLab], tRel + 1.20, { d: 0.3 });
  fadeOut([cover.el], tCoverOut, { d: 0.3 });

  // ── o4、o5：游戏窗口（自绘示意）与里面的一段脚本 ──
  const win = P.paper(board, 120, 190, 1020, 500);
  const bar = P.plate(board, 140, 210, 980, 56);
  const barT = onPlate(bar, 26, 8, '游戏窗口', { fs: 36 });
  const barS = onPlate(bar, 640, 10, '用户的脚本', { fs: 30 });
  // 游戏画面（自绘）：深色屏幕、网格、几块台子、一个玩家
  const field = P.plate(board, 140, 285, 600, 380, 'term');
  for (let i = 1; i < 6; i++) { const l = h('i', '', field); px(l, i * 100, 0, 3, 380); css(l, { position: 'absolute', background: 'rgba(255,255,255,0.13)' }); }
  for (let j = 1; j < 5; j++) { const l = h('i', '', field); px(l, 0, j * 76, 600, 3); css(l, { position: 'absolute', background: 'rgba(255,255,255,0.13)' }); }
  [[80, 250], [300, 130], [470, 250]].forEach(([bx, by]) => {
    const b = h('i', '', field); px(b, bx, by, 64, 64);
    css(b, { position: 'absolute', background: 'var(--accent)', borderRadius: '6px', boxShadow: '0 2px 0 #c96a22' });
  });
  const hero = h('i', '', field); px(hero, 200, 60, 46, 46);
  css(hero, { position: 'absolute', background: 'var(--cyan)', borderRadius: '50%' });
  // 脚本窗：用户在里面写的一段脚本（print "Hello" 与它的输出，出自回显 a1）
  const pane = P.code(board, 760, 285, 'print "Hello"', { fs: 44, w: 340 });
  css(pane, { height: '380px' });
  const out = P.term(board, 790, 495, [{ t: 'Hello', cls: 'big' }], { fs: 36 });
  const sch = P.lab(board, 120, 706, '示意', 'acc');

  show(win, tGame, { d: 0.3, y: 0 });
  sfx('thud', tGame, { g: 0.6 });
  fadeOut([def.el, useA, useB], tGame - 0.25);
  show(field, tGame + 0.08, { d: 0.25, y: 0 });
  sfx('blip', tGame + 0.08, { g: 0.55, p: -0.3 });
  show(bar, tPane - 0.05, { d: 0.25, y: 0 });
  show(barT, tPane - 0.05, { y: 0, d: 0.25 }); show(barS, tPane - 0.05, { y: 0, d: 0.25 });
  show(pane, tPane, { d: 0.25, y: 0 });
  show(sch, tPane + 0.08, { y: 0, d: 0.25 });
  sfx('pop', tPane, { g: 0.6, p: 0.3 });
  // o5：脚本跑起来——脚本窗整块翻成深色，输出出现
  P.on(pane, tRun, null);
  show(out.el, tRun, { d: 0.25, y: 0 });
  show(out.rows[0], tRun + 0.08, { d: 0.01, y: 0 });
  sfx('chime', tRun, { g: 0.6, p: -0.2 });

  // ── o6：一页速查表（按官方速查表的内容自己重排，不是 PDF 的渲染图）──
  const sheet = P.paper(board, 120, 190, 1080, 660);
  const qr = quickrefCanvas(board, 132, 204, 1056, 632);
  qr.dataset.name = '速查表';
  const qrSrc = P.lab(board, 1240, 845, 'MiniScript 速查表 version 1.5', 'mute');
  const qrNote = P.lab(board, 1240, 880, '按官方速查表内容重排', 'mute');
  const kIf = P.plate(board, 1240, 400, 520, 130);
  const kIfT = onPlate(kIf, 30, 16, 'if, else if, else,', { fs: 40, mono: true });
  const kIfU = onPlate(kIf, 30, 66, 'end if', { fs: 40, mono: true });
  const kWh = P.plate(board, 1240, 550, 520, 130);
  const kWhT = onPlate(kWh, 30, 40, 'while, end while', { fs: 40, mono: true });
  const kFo = P.plate(board, 1240, 700, 520, 130);
  const kFoT = onPlate(kFo, 30, 40, 'for, end for', { fs: 40, mono: true });

  show(sheet, tQuick, { d: 0.3, y: 0 });
  show(qr, tQuick + 0.1, { d: 0.25, y: 0 });
  sfx('whoosh', tQuick, { g: 0.55 });
  fadeOut([win, bar, barT, barS, field, pane, out.el, sch], tQuick - 0.55);
  show(qrSrc, tSrc, { y: 0, d: 0.25 });
  show(qrNote, tSrc + 0.1, { y: 0, d: 0.25 });
  sfx('tick', tSrc, { g: 0.5 });
  show(kIf, tK1, { d: 0.25, y: 0 }); show(kIfT, tK1, { y: 0, d: 0.25 }); show(kIfU, tK1, { y: 0, d: 0.25 });
  sfx('pop', tK1, { g: 0.6, p: -0.25 });
  show(kWh, tK2, { d: 0.25, y: 0 }); show(kWhT, tK2, { y: 0, d: 0.25 });
  show(kFo, tK3, { d: 0.25, y: 0 }); show(kFoT, tK3, { y: 0, d: 0.25 });
  sfx('blip', tK2, { g: 0.55 }); sfx('blip', tK3, { g: 0.55 });

  // ══ 第二站：两行只差一个空格的代码，与各自的真实输出 ══
  // 上面一行 print 后不留空格（空格格虚线）；下面一行多一个空格（空格格橙色实心）
  const L1 = P.strip(board, 2040, 200, ['print', 0, '(2 + 1) * 2', 0], { th: 150, fs: 84, gap: 8 });
  const L2 = P.strip(board, 2040, 380, ['print', 0, '(2 + 1) * 2', 1], { th: 150, fs: 84, gap: 8 });
  css(L1.el, { width: '1000px' }); css(L2.el, { width: '1000px' });
  const SP = L2.gaps[0];                                   // 下面一行里那个空格
  const GAP1 = L1.gaps[0];                                 // 上面一行同一位置：虚线（那里没有空格）
  // 三块输出：上面一行的 3、它的报错；下面一行的 6（回显 out_05_call.txt 的 c4、c3）
  const T3 = P.term(board, 2040, 550, [{ t: '3', cls: 'big' }], { fs: 64 });
  css(T3.el, { width: '460px' });
  const ER = P.term(board, 2520, 550, [
    { t: "Runtime Error: Uncaught Type error: can't apply '*' to null and number" },
  ], { fs: 38, w: 620 });
  const T6 = P.term(board, 2040, 745, [{ t: '6', cls: 'big' }], { fs: 64 });
  css(T6.el, { width: '460px' });
  const outLab = P.lab(board, 2520, 878, 'out_05_call.txt · c4.ms / c3.ms', 'mute');
  // 空格标记的图例：橙色实心 = 前面有空格，虚线空心 = 前面没有空格
  const legPlate = P.plate(board, 3160, 430, 500, 200);
  const leg = P.legend(legPlate, 30, 70); leg.classList.add('w'); css(leg, { fontSize: '30px' });

  show(L1.el, tStrip, { d: 0.25, y: 0 });
  show(L2.el, tStrip + 0.10, { d: 0.25, y: 0 });
  sfx('pop', tStrip, { g: 0.5, p: -0.25 }); sfx('pop', tStrip + 0.10, { g: 0.5, p: 0.25 });
  // o7：只差一个空格——两行整组翻成深青；图例说明空格标记
  P.on([L1.el, L2.el], tS7, tS8);
  P.hl(SP, tS7, null); P.hl(GAP1, tS7, null);
  sfx('pop', tS7, { g: 0.6 });
  show(legPlate, tLeg, { d: 0.25, y: 0 }); show(leg, tLeg, { y: 0, d: 0.25 });
  sfx('tick', tLeg, { g: 0.55, p: 0.3 });
  // o8：上面一行——上面那行留在深青，下面那行退回浅色；3 与报错整块出现
  P.on(L1.el, tS8, null);
  show(T3.el, tThree, { d: 0.25, y: 0 }); show(T3.rows[0], tThree + 0.06, { d: 0.01, y: 0 });
  show(outLab, tThree + 0.1, { y: 0, d: 0.25 });
  sfx('pop', tS8, { g: 0.6, p: -0.25 }); sfx('blip', tThree, { g: 0.7, p: 0.3 });
  show(ER.el, tErr, { d: 0.25, y: 0 }); show(ER.rows[0], tErr + 0.06, { d: 0.01, y: 0 });
  sfx('error', tErr + 0.06, { g: 0.7, p: 0.3 });
  // o9：下面一行——下面那行翻成深青，6 整块出现
  P.on(L2.el, tS9, null);
  show(T6.el, tSix, { d: 0.25, y: 0 }); show(T6.rows[0], tSix + 0.06, { d: 0.01, y: 0 });
  sfx('pop', tS9, { g: 0.6, p: 0.25 }); sfx('chime', tSix, { g: 0.7, p: 0.3 });
  // o10：一个空格就能改变程序的意思——三个输出板退回，注意力回到代码
  fadeOut([T3.el, ER.el, T6.el], tOut, { d: 0.3 });
  fadeOut([legPlate, leg], tLegOut, { d: 0.3 });
  P.hl(SP, tGap, null); P.hl(GAP1, tGap, null);
  sfx('tick', tGap, { g: 0.7 });

  // ══ 第三站：吉祥物、手册封面上的那句话、两个问题 ══
  const masc = P.step(board, 5040, 190, 380, 300, '');
  const mascImg = P.minnie(masc, 80, 40, 220);
  const mascLab = P.lab(board, 5040, 500, 'miniscript.org 首页 · 标志图', 'mute');
  const quotePlate = P.plate(board, 3960, 190, 1030, 215);
  const quote = shot(quotePlate, 12, 32, 1006, 150, 'manual-cover.png', 1224, 1584, [128, 500, 806, 120], '封面上的那句话');
  const cnPlate = P.plate(board, 3960, 440, 1030, 150);
  css(cnPlate, { background: 'color-mix(in srgb, var(--on-bg) calc(var(--k) * 100%), var(--teal))' });   // 讲到「自我评价」时整块翻成浅底
  const cnText = onPlate(cnPlate, 40, 44, '世界上最容易的计算机语言', { fs: 46, col: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--paper))' });
  const quoteLab = P.lab(board, 3960, 600, 'MiniScript 手册 v2.0 · 封面第 1 页', 'mute');
  const qA = P.plate(board, 3960, 660, 520, 110);
  const qAT = onPlate(qA, 30, 26, '怎么设计出来的', { fs: 44 });
  const qB = P.plate(board, 3960, 795, 520, 110);
  const qBT = onPlate(qB, 30, 26, '怎么实现的', { fs: 44 });

  // 吉祥物出现两次（开头带路、两个问题之前回来），出现与收起交给 P.span
  P.span(masc, [[tMasc, tMascOut], [tMascBack, null]], { d: 0.3 });
  show(mascImg, tMasc, { d: 0.3, y: 0 });
  P.span(mascLab, [[tMasc + 0.12, tMascOut], [tMascBack + 0.12, null]], { d: 0.25 });
  sfx('pop', tMasc, { g: 0.6, p: -0.3 });
  P.on(masc, tMascOn, null);
  sfx('blip', tMascOn, { g: 0.6, p: 0.3 });
  show(quotePlate, tQuote, { d: 0.25, y: 0 });
  show(quote.el, tQuote + 0.06, { d: 0.25, y: 0 });
  sfx('chime', tQuote, { g: 0.6, p: 0.2 });
  show(cnPlate, tCn, { d: 0.25, y: 0 });
  show(cnText, tCn, { y: 0, d: 0.25 });
  show(quoteLab, tCn + 0.1, { y: 0, d: 0.25 });
  sfx('blip', tCn, { g: 0.55, p: 0.2 });
  // o13：这是作者印在封面上的自我评价——署名卡与中文译文先后翻成浅底
  P.on(byCard, tAuthor, null, { cls: 'k-lit' });
  sfx('pop', tAuthor, { g: 0.6, p: 0.3 });
  P.on(cnPlate, tSelf, null, { cls: 'k-lit' });
  sfx('pop', tSelf, { g: 0.6, p: 0.2 });
  // o13：讲到「语言」，吉祥物先让位；英文原文与署名卡留到本节结束
  sfx('whoosh', tMascOut, { g: 0.5 });
  // o14：吉祥物回来带路，两个问题先后出现
  sfx('pop', tMascBack, { g: 0.6, p: 0.3 });
  show(qA, tQ1, { d: 0.25, y: 0 }); show(qAT, tQ1, { y: 0, d: 0.25 });
  show(qB, tQ2, { d: 0.25, y: 0 }); show(qBT, tQ2, { y: 0, d: 0.25 });
  sfx('pop', tQ1, { g: 0.6, p: -0.25 }); sfx('pop', tQ2, { g: 0.6, p: 0.25 });

  // ══ 镜头：站 1 → 站 2 → 站 3，全程 z = 1 ══
  // 署名卡跟着镜头走：它一直在桌上，没有换掉（卡里的图与字是卡的孩子，跟着卡走，不另��）
  to(byCard, tMove1, { x: 1920, duration: 0.65, ease: 'power3.inOut' });
  to(byCard, tMove2, { x: 3840, duration: 0.8, ease: 'power3.inOut' });
  to(byCard, tMove2, { y: 550, duration: 0.8, ease: 'power3.inOut' });
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tMove1, { x: 2880 }, 0.65],
    [tMove2, { x: 4800 }, 0.8],
  ]);
});
