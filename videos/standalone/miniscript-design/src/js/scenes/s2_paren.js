// 主画面：三站——代码块的三种写法（多数语言的大括号与缩进，MiniScript 的关键字）、函数调用的两种写法与嵌在别的表达式里的调用、最后一块深色问题板。
// 事实：research/FACTS.md 的「### 02 括号去哪了」b1–b9；回显 research/lab/out_05_call.txt 的 a1、a2、a5 与 research/lab/out_06_syntax.txt 的 m1。
// 真实素材：MiniScript Manual v2.0 第 6 页「Use of Parentheses」（MIT），副本 src/design/manual-p06.png，裁切放大上屏。
// 动作按 out/w/REWORK.md：每一步是一组对象同时换状态（整块翻成深青、大块出现或收起、镜头换站），同时换状态的面积不少于约 9 万平方像素，相邻两步不超过 2.2 秒。
scene('paren', ({ root, s, c0 }) => {
  const { world, board } = P.board(root, 5760);
  const cam = makeCamera(world);
  P.tilt(board, cam);

  // ── 小工具 ──
  // 代码块：固定高度、内容垂直居中；关键字用 .kw 标出
  const card = (parent, x, y, w, hh, rows, fs) => {
    const b = P.lines(parent, x, y, rows, { fs, w });
    css(b.el, { height: hh + 'px', display: 'flex', flexDirection: 'column', justifyContent: 'center' });
    return b;
  };
  const kw = (tx, html) => { tx.innerHTML = html; };
  // 代码条：这一章只讲括号，代码条里的空格标记收起来，只留代码本身
  const code = (parent, x, y, spec, o) => {
    const st = P.strip(parent, x, y, spec, o);
    css(st.el, { width: (o.w || 920) + 'px' });
    st.gaps.forEach((g) => { g.style.display = 'none'; });
    return st;
  };
  // 手册第 6 页的裁切：外层裁剪，图片按比例放大后用负偏移定位
  const crop = (parent, x, y, srcX, srcY, srcW, srcH, scale, name) => {
    const wrap = h('div', '', parent);
    css(wrap, {
      position: 'absolute', left: x + 'px', top: y + 'px',
      width: Math.round(srcW * scale) + 'px', height: Math.round(srcH * scale) + 'px',
      overflow: 'hidden', background: '#ffffff',
      boxShadow: '0 2px 0 rgba(64,64,64,.18), 6px 10px 18px rgba(64,64,64,.20)',
    });
    const im = h('img', '', wrap);
    css(im, {
      position: 'absolute', left: (-srcX * scale) + 'px', top: (-srcY * scale) + 'px',
      width: Math.round(1224 * scale) + 'px', height: Math.round(1584 * scale) + 'px',
    });
    im.src = 'design/manual-p06.png';
    im.dataset.name = name;
    window.PENDING = window.PENDING || [];
    window.PENDING.push(new Promise((res) => { im.onload = res; im.onerror = res; }));
    return wrap;
  };
  // 图上的一块半透明橙色罩层：指出手册里的哪一段
  const mask = (wrap, x, y, w, hh, t0, t1, name) => {
    const e = h('i', '', wrap);
    css(e, {
      position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px',
      background: 'rgba(255,144,64,.30)', border: '4px solid var(--accent)', boxSizing: 'border-box',
    });
    e.dataset.name = name || '橙色罩层';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    return e;
  };
  // 代码条上某几个记号的橙框：指出是哪一段
  const tokBox = (strip, i0, i1, t0, t1, name) => {
    const a = strip.toks[i0], b = strip.toks[i1];
    const e = h('i', 'hl', strip.el);
    css(e, {
      left: (a.offsetLeft - 8) + 'px', top: (a.offsetTop - 8) + 'px',
      width: (b.offsetLeft + b.offsetWidth - a.offsetLeft + 16) + 'px', height: (a.offsetHeight + 16) + 'px',
      right: 'auto', bottom: 'auto',
    });
    e.dataset.name = name || '橙框';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: 0.35, ease: 'power2.in' });
    return e;
  };
  // 收起：快起慢收
  const fadeOut = (e, t, d) => to(e, t, { autoAlpha: 0, duration: d || 0.25, ease: 'power2.out' });

  // ── 每一步的时刻（都由旁白的词推出来）──
  const tIn = T('b1') + 0.05;                 // 章节卡收走后，第一批元素进场
  const tA1 = T('b1', '大括号');              // 大括号：这一块翻成深青
  const tA2 = T('b1', '缩进');                // 缩进：这一块进场
  const tA3 = T('b1', '来');                  // 缩进：这一块翻成深青
  const tB1 = T('b2', 'MiniScript');          // 转到 MiniScript：两大块退回浅色
  const tB2 = T('b2', '关键字');              // 关键字：第三块进场
  const tB3 = T('b2', 'if');                  // 一段代码从 if 开始
  const tC1 = T('b3', 'end if');              // 到 end if 结束
  const tC2 = T('b3', 'while');               // while、for、function 也一样
  const tC3 = T('b3', 'function');
  const tD0 = T('b4');                        // 函数调用是另一处差别：第一块代码条
  const tD1 = T('b4', '是');                  // 它的输出
  const tD2 = T('b4', '多数语言');            // 多数语言都要写括号
  const tD3 = T('b5');                        // MiniScript 里：第二块代码条
  const tD4 = T('b5', '里');                  // 它的输出
  const tD5 = T('b5', '调用');                // 调用本身就是整条语句
  const tD6 = T('b5', '时');                  // 输出也亮一下
  const tE0 = T('b6');                        // 括号并没有全部消失：换成那一行
  const tE1 = T('b7');                        // 手册里的例子
  const tE2 = T('b7', '里');                  // 嵌在别的表达式里
  const tF0 = T('b8');                        // 比如这一行：真实输出
  const tF1 = T('b8', '最外层');              // 最外层的 print
  const tF2 = T('b8', '不写括号');            // 手册里的 range 例子
  const tG1 = T('b9', 'ceil');                // 里面的 ceil
  const tH0 = T('b10');                       // 深色问题板
  const tH1 = T('b10', '省掉');               // 括号省掉以后的那一行
  const tH2 = T('b10', '读代码的程序');        // 程序的报错
  const tH3 = T('b10', '分辨');               // 程序必须自己分辨
  const tI1 = T('b11', '一个括号');           // 一个括号到底属于谁
  const tI2 = T('b11', '属于');
  // 镜头：两段站间移动（上一句说完再走，下一句开始前到站），z 全程 1
  const tM1 = Tend('b3') + 0.1, tM2 = Tend('b9') + 0.1;

  // ═════════ 第一站：代码块的三种写法 ═════════
  const labMost = P.lab(board, 120, 190, '多数语言', 'plain');
  const labMS = P.lab(board, 120, 560, 'MiniScript', 'plain');
  const blkA = card(board, 120, 240, 800, 280, ['if … {', '    …', '}'], 52);
  kw(blkA.tx[0], '<span class="kw">if</span> … {');
  const blkB = card(board, 1000, 240, 800, 280, ['if …', '    …'], 52);
  kw(blkB.tx[0], '<span class="kw">if</span> …');
  const blkC = card(board, 120, 610, 800, 280, ['if … then', '    …', 'end if'], 52);
  kw(blkC.tx[0], '<span class="kw">if</span> … <span class="kw">then</span>');
  kw(blkC.tx[2], '<span class="kw">end if</span>');
  const trio = P.code(board, 1000, 640,
    '[[kw]]while[[/kw]] … [[kw]]end while[[/kw]]\n[[kw]]for[[/kw]] … [[kw]]end for[[/kw]]\n[[kw]]function[[/kw]] … [[kw]]end function[[/kw]]',
    { fs: 32, w: 800 });

  show(labMost, tIn, { y: 0, d: 0.3 });
  show(blkA.el, tIn, { y: 0, d: 0.3 });
  P.on(blkA.el, tA1, tB1);
  show(blkB.el, tA2, { y: 0, d: 0.3 });
  P.on(blkB.el, tA3, tB1);
  show(labMS, tB1, { y: 0, d: 0.3 });
  P.hot(blkC.el, tB2, { hold: 0.3, d: 0.2 });
  P.on(blkC.el, tB3, tC3);
  P.mark(blkC, 2, null, tC1, tC3 + 0.4, { cls: 'ol' });
  P.hot(trio, tC1, { hold: 0.3, d: 0.2 });
  P.on(trio, tC2, tC3);
  sfx('pop', tIn, { g: 0.5 }); sfx('tick', tA1, { g: 0.45, p: -0.3 });
  sfx('pop', tA2, { g: 0.45, p: 0.3 }); sfx('tick', tA3, { g: 0.45, p: -0.2 });
  sfx('whoosh', tB1, { g: 0.5 }); sfx('pop', tB2, { g: 0.55 }); sfx('tick', tB3, { g: 0.5 });
  sfx('pop', tC1, { g: 0.5 }); sfx('tick', tC2, { g: 0.45 }); sfx('tick', tC3, { g: 0.45, p: 0.3 });

  // ═════════ 第二站：函数调用的两种写法 ═════════
  const X2 = 1920;
  const SRC = 'MiniScript 手册 v2.0 · 第 6 页';
  const labSrc1 = P.lab(board, X2 + 120, 535, SRC, 'mute');
  // 手册第 6 页：第 2 条（括号什么时候可以省）
  const cropRule = crop(board, X2 + 120, 430, 128, 580, 966, 68, 1.35, '手册第 6 页 · 第 2 条');
  // 手册第 6 页的下半页：说明那句话与它的 range 例子
  const cropDoc = crop(board, X2 + 120, 445, 128, 995, 966, 345, 1.3, '手册第 6 页 · 说明与 range 的例子');
  const labSrc2 = P.lab(board, X2 + 120, 898, SRC, 'mute');
  show(cropRule, tM1 - 0.3, { y: 0, d: 0.25 }); show(labSrc1, tM1 - 0.3, { y: 0, d: 0.25 });
  // 两块代码条与它们的真实输出（回显 a1、a2）
  const strip1 = code(board, X2 + 120, 245, ['print', 0, '(', 0, '"Hello"', 0, ')', 0], { th: 140, fs: 48, gw: 20 });
  const out1 = P.term(board, X2 + 1100, 245, [{ t: 'Hello', cls: 'big' }], { fs: 44, w: 680 });
  css(out1.el, { height: '140px' });
  const strip2 = code(board, X2 + 120, 710, ['print', 0, '"Hello"', 0], { th: 140, fs: 48, gw: 20 });
  const out2 = P.term(board, X2 + 1100, 710, [{ t: 'Hello', cls: 'big' }], { fs: 44, w: 680 });
  css(out2.el, { height: '140px' });
  show(strip1.el, tD0, { y: 0, d: 0.25 }); appear(out1.rows[0], tD1);
  show(out1.el, tD1 - 0.12, { y: 0, d: 0.25 });
  P.on(strip1.el, tD2, tE0);
  show(strip2.el, tD3, { y: 0, d: 0.25 }); appear(out2.rows[0], tD4);
  show(out2.el, tD4 - 0.12, { y: 0, d: 0.25 });
  P.on(strip2.el, tD5, tE0);
  P.on(out2.el, tD6, tE0, { cls: 'k-lit' });
  sfx('pop', tD0, { g: 0.55 }); sfx('blip', tD1, { g: 0.5, p: 0.3 });
  sfx('tick', tD2, { g: 0.5, p: -0.3 }); sfx('pop', tD3, { g: 0.55, p: 0.2 });
  sfx('blip', tD4, { g: 0.5, p: -0.3 }); sfx('tick', tD5, { g: 0.5 }); sfx('chime', tD6, { g: 0.45 });

  // 括号并没有全部消失：换成那一行（回显 m1）
  const stripC = code(board, X2 + 120, 235, ['print', 0, 'ceil', 0, '(', 0, 'rnd', 0, '*', 0, '10', 0, ')', 0], { th: 160, fs: 48, gw: 20 });
  css(stripC.el, { zIndex: 1 });
  const out7 = P.term(board, X2 + 1100, 230, [{ t: '7', cls: 'big' }], { fs: 48, w: 680 });
  css(out7.el, { height: '180px' });
  fadeOut(strip1.el, tE0); fadeOut(out1.el, tE0); fadeOut(strip2.el, tE0); fadeOut(out2.el, tE0);
  fadeOut(labMost, tE0); fadeOut(labMS, tE0);
  show(stripC.el, tE0, { y: 0, d: 0.25 });
  fadeOut(cropRule, tE0); fadeOut(labSrc1, tE0);
  show(cropDoc, tE1, { y: 0, d: 0.25 }); show(labSrc2, tE1, { y: 0, d: 0.25 });
  P.on(stripC.el, tE2, tH3);
  show(out7.el, tF0, { y: 0, d: 0.25 }); appear(out7.rows[0], tF0 + 0.1);
  P.on(out7.el, tF1, tI2, { cls: 'k-lit' });
  tokBox(stripC, 0, 0, tF1, tG1 + 0.4, '最外层的 print');
  mask(cropDoc, 0, 0, 1256, 449, tF2, tF2 + 3.2, '手册上的这一页');
  tokBox(stripC, 1, 6, tG1, null, '里面的 ceil');
  sfx('chime', tE0, { g: 0.6 }); sfx('blip', tE1, { g: 0.5 }); sfx('tick', tE2, { g: 0.5 });
  sfx('chime', tF0, { g: 0.6 }); sfx('tick', tF1, { g: 0.5, p: -0.3 }); sfx('pop', tF2, { g: 0.5 });
  sfx('blip', tG1, { g: 0.6, p: 0.3 });

  // ═════════ 第三站：深色问题板 ═════════
  const X3 = 3840;
  const plate = P.plate(board, X3 + 120, 190, 1680, 700);
  css(plate, { zIndex: 0 });
  const stripBad = code(board, X3 + 180, 250, ['print', 0, 'ceil', 0, '2.5', 0], { th: 140, fs: 48, gw: 20 });
  const errTerm = P.term(board, X3 + 180, 420, ['Compiler Error: Expected end of line, got: 2.5 [a5.ms line 1]'], { fs: 30, w: 1240 });
  css(errTerm.el, { height: '140px' });
  const qMark = h('div', '', plate, '？');
  css(qMark, { position: 'absolute', left: '1340px', top: '50px', fontFamily: 'var(--serif)', fontSize: '260px', lineHeight: 1, color: '#ffffff' });
  qMark.dataset.name = '问号';
  show(plate, tH0, { y: 0, d: 0.25 });
  show(stripBad.el, tH1, { y: 0, d: 0.25 });
  show(errTerm.el, tH2, { y: 0, d: 0.25 });
  show(qMark, tI1, { y: 0, d: 0.3 });
  P.on(errTerm.el, tI2, null, { cls: 'k-lit' });
  sfx('pop', tH0, { g: 0.6 }); sfx('blip', tH1, { g: 0.5 });
  sfx('error', tH2, { g: 0.55 }); sfx('tick', tH3, { g: 0.5 });
  sfx('blip', tI1, { g: 0.6, p: 0.3 }); sfx('chime', tI2, { g: 0.45 });

  // ── 镜头与带过去的东西 ──
  // 站 1 → 站 2：两个标签跟着镜头过去，停在各自的位置上
  fromTo(labMost, tM1, { x: 0, y: 0 }, { x: 1920, y: 5, duration: 0.55, ease: 'power3.inOut' });
  fromTo(labMS, tM1, { x: 0, y: 0 }, { x: 1920, y: 100, duration: 0.55, ease: 'power3.inOut' });
  // 站 2 → 站 3：那一行代码飞进问题板
  fromTo(stripC.el, tM2, { x: 0, y: 0 }, { x: 1980, y: 385, duration: 0.55, ease: 'power3.inOut' });
  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    [tM1, { x: 2880 }, 0.55],
    [tM2, { x: 4800 }, 0.55],
  ]);
});
