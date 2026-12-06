// 01 它有多简单（a1–a5）。两站：站一（版本与重写、语法沿用与三条例外）→ 站二（关键字与控制结构、交给下一章）。
// 镜头只在 a3 与 a4 之间走一次：a4 要看的是一整面关键字墙，得有一屏干净的桌面。
// 事实：research/FACTS.md「01 它有多简单」——a1 官网 /cmdline/ 版本历史原文「2.0  Oct 23 2026」；
// a2 官网 /cmdline/「Complete rewrite of both the MiniScript core, and the command-line host.」与说明文档 NewInMS2.md；
// a3 说明文档「It is still MiniScript: the great majority of 1.x programs run unchanged.」与改动清单三项；
// a4 回显 out_04_source_size.txt 第 57 行（Lexer.cs 里 21 个关键字分支）与论文第 2 页（三种控制结构）；回显 out_06_syntax.txt 的块写法。
// 动作：每一步都是一组对象同时换状态（整块出现或收起、整组翻成深青、镜头换站），同时换状态的面积不少于约 9 万平方像素，相邻两步之间不超过 2.2 秒。
// 配色：底板用白纸（白↔灰桌面）与浅灰牌翻成深青，两种变化都量得出来；深青底上的字一律用 var(--paper)。
scene('size', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 3840);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 真实素材：按比例放大后，用 overflow:hidden 的框只露出要的那一块（图像只做整块出现与收起）──
  const NAT = { 'site-cmdline.png': [1280, 1000], 'doc-newinms2-p1.png': [1224, 1584] };
  const shot = (parent, src, x, y, k, rx, ry, rw, rh, name) => {
    const box = h('div', '', parent);
    css(box, { position: 'absolute', left: x + 'px', top: y + 'px', width: (rw * k) + 'px', height: (rh * k) + 'px',
      overflow: 'hidden', background: '#ffffff', border: '1px solid var(--edge)', borderRadius: '8px', boxShadow: '0 2px 0 rgba(64,64,64,.2)' });
    const im = h('img', '', box);
    css(im, { position: 'absolute', left: (-rx * k) + 'px', top: (-ry * k) + 'px', width: (NAT[src][0] * k) + 'px', height: 'auto', display: 'block' });
    im.src = 'design/' + src;
    im.dataset.name = name;
    window.PENDING = window.PENDING || [];
    window.PENDING.push(new Promise((res) => { im.onload = res; im.onerror = res; }));
    return box;
  };
  // 深青板上的字
  const onPlate = (parent, x, y, text, fs, name, weight) => {
    const e = h('div', '', parent, esc(text));
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', fontFamily: 'var(--serif)', fontWeight: weight || 700,
      fontSize: fs + 'px', lineHeight: 1, color: 'var(--paper)' });
    e.dataset.name = name;
    return e;
  };

  // ── 时刻：全部由句号与词推出，不写死秒数 ──
  const tA1 = T('a1', '二点零');     // 版本号说出来
  const tA2 = T('a1', '2026');      // 年份说出来
  const tA3 = T('a1', '发布');      // 发布
  const tB1 = T('a2', '语言核心');  // 语言核心
  const tB2 = T('a2', '重写');      // 整个重写
  const tC1 = T('a3', '语法');      // 语法大体沿用
  const tC2 = T('a3', 'x');         // 1.x
  const tD1 = T('a4', '关键字');
  const tD2 = T('a4', '21');
  const tD3 = T('a4', '控制结构');
  const tD4 = T('a4', '三种');
  const tD5 = T('a4', 'if');
  const tD6 = T('a4', 'while');
  const tD7 = T('a4', 'for');
  const tE1 = T('a5', '不过');
  const tE2 = T('a5', '规则少');
  const tE3 = T('a5', '写');        // 写出来

  // ══ 站一：版本与重写（a1–a2）、语法沿用与三条例外（a3）══
  // 版本条：官网 /cmdline/ 的版本历史（FACTS a1 的原文 2.0  Oct 23 2026）
  const band = P.paper(board, 120, 190, 1680, 320);
  const ver = P.tile(board, 145, 260, 700, 180, '<span>2.0</span>', { fs: 150, name: '版本号 2.0' });
  css(ver, { fontFamily: 'var(--serif)', fontWeight: 700 });
  const date = P.tile(board, 880, 260, 700, 180, '<span>Oct 23 2026</span>', { fs: 52, name: '发布日期 Oct 23 2026' });

  // 官网 /cmdline/：版本历史那一块（含 2.0、日期与那句重写说明）
  const wHist = shot(board, 'site-cmdline.png', 120, 535, 2.4, 280, 615, 700, 125, '官网 版本历史');
  const wRewrite = shot(board, 'site-cmdline.png', 120, 620, 2.9, 400, 682, 565, 32, '官网 整句重写');
  const labSite = P.lab(board, 120, 859, 'miniscript.org /cmdline/');

  // 说明文档 NewInMS2.md：整句重写、1.x 程序照旧、改动清单三项
  const dRewrite = shot(board, 'doc-newinms2-p1.png', 120, 780, 3.2, 140, 268, 450, 30, '说明文档 整句重写');
  const dSame = shot(board, 'doc-newinms2-p1.png', 120, 545, 2.4, 418, 296, 667, 30, '说明文档 1.x 程序照旧');
  const dSameBig = shot(board, 'doc-newinms2-p1.png', 120, 545, 2.9, 602, 296, 481, 30, '说明文档 1.x 程序照旧 放大');
  const dChanges = shot(board, 'doc-newinms2-p1.png', 120, 640, 1.8, 175, 532, 812, 122, '说明文档 改动清单');
  const labDoc = P.lab(board, 120, 900, '说明文档 NewInMS2.md');

  show(band, tA1, { d: 0.25, y: 0 });
  show(ver, tA1 + 0.05, { d: 0.25, y: 0 });
  sfx('pop', tA1, { g: 0.6 });
  show(date, tA2, { d: 0.25, y: 0 });
  show(wHist, tA2 + 0.05, { d: 0.25, y: 0 });
  show(labSite, tA2 + 0.2, { d: 0.25, y: 0 });
  sfx('blip', tA2, { g: 0.55, p: 0.2 });
  P.on(date, tA3, null);                           // 发布：日期翻成深青
  sfx('tick', tA3, { g: 0.5 });

  hide(wHist, tB1, { d: 0.25, y: 0, ease: 'power3.out' });
  show(wRewrite, tB1 + 0.08, { d: 0.25, y: 0 });
  sfx('whoosh', tB1, { g: 0.55 });
  hide(wRewrite, tB2, { d: 0.25, y: 0, ease: 'power3.out' });
  show(dRewrite, tB2 + 0.08, { d: 0.25, y: 0 });
  hide(labSite, tB2, { d: 0.2, y: 0, ease: 'power3.out' });
  show(labDoc, tB2 + 0.15, { d: 0.25, y: 0 });
  sfx('blip', tB2, { g: 0.55, p: -0.2 });

  hide(dRewrite, tC1, { d: 0.25, y: 0, ease: 'power3.out' });
  show(dSame, tC1 + 0.05, { d: 0.25, y: 0 });
  show(dChanges, tC1 + 0.12, { d: 0.25, y: 0 });
  sfx('whoosh', tC1, { g: 0.5 });
  hide(dSame, tC2, { d: 0.25, y: 0, ease: 'power3.out' });
  show(dSameBig, tC2 + 0.08, { d: 0.25, y: 0 });
  sfx('blip', tC2, { g: 0.5, p: 0.25 });

  // ══ 站二：关键字与控制结构（a4）、转折与交给下一章（a5）══
  const X2 = 1920;
  const labKw = P.lab(board, X2 + 120, 250, '关键字');
  const plate21 = P.plate(board, X2 + 260, 180, 400, 170);
  onPlate(plate21, 40, 22, '21', 120, '关键字个数 21');
  onPlate(plate21, 210, 96, '个', 36, '单位 个', 500);
  const labCtl = P.lab(board, X2 + 1000, 250, '控制结构');
  const plate3 = P.plate(board, X2 + 1160, 180, 340, 170);
  onPlate(plate3, 40, 22, '3', 120, '控制结构个数 3');
  onPlate(plate3, 140, 96, '种', 36, '单位 种', 500);
  const tagLex = P.tag(board, X2 + 700, 222, 'cs/Lexer.cs', 'mono');
  const tagPaper = P.tag(board, X2 + 1540, 222, '论文第 2 页');
  const tagEcho = P.tag(board, X2 + 1540, 300, 'out_06_syntax.txt', 'mono');

  // 关键字墙：21 个关键字（回显 out_04_source_size.txt 第 57 行）
  const kwBoard = P.paper(board, X2 + 120, 372, 1680, 288);
  const KW = 'and or not while for in if then else break continue function return new isa self super locals outer globals end'.split(' ');
  const kwTiles = KW.map((w, i) => {
    const c = i % 7, r = (i / 7) | 0;
    return P.tile(board, X2 + 140 + c * 233, 385 + r * 92, 215, 84, '<span>' + esc(w) + '</span>', { fs: 38, name: '关键字 ' + w });
  });
  // 控制结构：if、while、for（论文第 2 页）
  const ctlBoard = P.paper(board, X2 + 120, 684, 1680, 251);
  const ctl = ['if', 'while', 'for'].map((w, i) => P.tile(board, X2 + 140 + i * 540, 690, 520, 175, '<span>' + esc(w) + '</span>', { fs: 56, name: '控制结构 ' + w }));
  // 块以关键字开始、以 end 收尾（回显 out_06_syntax.txt 的 e1、e3）
  const ends = ['end if', 'end while', 'end for'].map((w, i) => {
    const pl = P.plate(board, X2 + 140 + i * 540, 878, 520, 55);
    const tx = h('div', '', pl, esc(w));
    css(tx, { position: 'absolute', left: '0', right: '0', top: '9px', textAlign: 'center', fontFamily: 'var(--mono)',
      fontWeight: 500, fontSize: '38px', lineHeight: 1, color: 'var(--paper)' });
    tx.dataset.name = '块结尾 ' + w;
    return pl;
  });

  show(kwBoard, tD1, { d: 0.25, y: 0 });
  kwTiles.forEach((k) => show(k, tD1 + 0.05, { d: 0.2, y: 0 }));
  show(labKw, tD1 + 0.05, { d: 0.25, y: 0 });
  show(tagLex, tD1 + 0.2, { d: 0.25, y: 0 });
  sfx('pop', tD1, { g: 0.6 });
  show(plate21, tD2, { d: 0.25, y: 0 });
  sfx('tick', tD2, { g: 0.55, p: -0.2 });
  show(ctlBoard, tD3, { d: 0.25, y: 0 });
  ctl.forEach((k) => show(k, tD3 + 0.05, { d: 0.2, y: 0 }));
  show(labCtl, tD3 + 0.05, { d: 0.25, y: 0 });
  show(tagPaper, tD3 + 0.2, { d: 0.25, y: 0 });
  sfx('pop', tD3, { g: 0.6 });
  show(plate3, tD4, { d: 0.25, y: 0 });
  sfx('tick', tD4, { g: 0.55, p: 0.2 });
  // 讲到哪一个，哪一块翻成深青
  P.on([ctl[0]], tD5, tE2);
  P.on([ctl[1]], tD6, tE2);
  P.on([ctl[2]], tD7, tE2);
  sfx('tick', tD5, { g: 0.5, p: -0.3 });
  sfx('tick', tD6, { g: 0.5, p: 0 });
  sfx('tick', tD7, { g: 0.5, p: 0.3 });

  // a5：整块换掉——关键字墙收起；三种控制结构退回浅色；再亮回来，块怎么写出来交给下一章
  hide(kwBoard, tE1, { d: 0.25, y: 0, ease: 'power3.out' });
  kwTiles.forEach((k) => hide(k, tE1, { d: 0.2, y: 0, ease: 'power3.out' }));
  hide(labKw, tE1, { d: 0.2, y: 0, ease: 'power3.out' });
  hide(tagLex, tE1, { d: 0.2, y: 0, ease: 'power3.out' });
  hide(plate21, tE1 + 0.1, { d: 0.25, y: 0, ease: 'power3.out' });
  sfx('whoosh', tE1, { g: 0.55 });
  sfx('blip', tE2, { g: 0.45, p: -0.2 });
  ends.forEach((e) => show(e, tE2 + 1.7, { d: 0.25, y: 0 }));
  show(tagEcho, tE2 + 1.85, { d: 0.25, y: 0 });
  sfx('chime', tE2 + 1.75, { g: 0.5 });
  P.on(ctl, tE3, null);                          // 看写出来是什么样：三种控制结构亮起来
  sfx('pop', tE3, { g: 0.55 });

  // ── 镜头：只在站与站之间走一次，全程 z = 1 ──
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [[Tend('a3'), { x: X2 + 960 }, 1.0]]);
});
