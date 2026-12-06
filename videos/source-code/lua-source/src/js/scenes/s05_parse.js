// parse：边读边生成。主画面是「编译台」——左边三行源码，右边 luac -l 列出的十条指令；
// 讲到寄存器时下面长出一排栈格，讲到生成过程时右下角出现编译器此刻记着的账和写下的指令。
// 「此刻正在讲」＝实心深蓝底 + 白字（.bar 垫底 + .hlon 反白）；讲过的那一处退回白底。
// 画面只由 t 决定：明暗、出现、消失、高亮、指针位置一律按 t 直接算，不用补间，
// 倒着播与顺着播一样。
scene('parse', ({ root }) => {
  const { world } = stage(root);
  const ov = overlay(world);
  const SRC = DATA.chapters.parse;
  const LIST = SRC.runs[0].listing[0].code;

  // ── 版面 ──
  const PY = 200, RH = 45;                            // 代码块顶 / 一行高（30px × 1.5）
  const rowY = (i) => PY + 14 + i * RH + 22;          // 第 i 行的中线
  const LX = 120, RX = 980, PX = 680;                 // 左栏 / 右栏 / 下方说明区

  // ── 外观按 t 直接算 ──
  // 补间的起点取元素当时的值，倒着播会不一致；这里一律自己算。
  const LOOK = new Map();
  const look = (el, t0, v1, d = 0.3, v0) => {
    let s = LOOK.get(el);
    if (!s) { s = { segs: [], v: null }; LOOK.set(el, s); }
    s.segs.push({ t0, v1, d, v0 });
    s.segs.sort((a, b) => a.t0 - b.t0);
  };
  // 累计不透明度（自己与祖先相乘）：宿主还没实起来时不能亮带
  const effOp = (el) => {
    let o = 1;
    for (let n = el; n && n.id !== 'stage'; n = n.parentElement) {
      const v = parseFloat(n.style.opacity);
      if (!isNaN(v)) o *= v;
    }
    return o;
  };
  // 高亮条：自己按 t 算不透明度，同一个元素可以反复点亮
  const BARS = new Map();
  const hot = (el, t0, t1 = Infinity) => {
    let s = BARS.get(el);
    if (!s) { s = { win: [], v: -1, on: null }; BARS.set(el, s); }
    s.win.push([t0, t1]);
    return el;
  };
  F((t) => {
    for (const [el, s] of LOOK) {
      let prev = s.segs.length && s.segs[0].v0 != null ? s.segs[0].v0 : 1, v = prev;
      for (const g of s.segs) {
        if (t < g.t0) break;
        const from = g.v0 != null ? g.v0 : prev;
        const k = g.d > 0 ? Math.min(1, (t - g.t0) / g.d) : 1;
        v = from + (g.v1 - from) * (k * k * (3 - 2 * k));
        prev = g.v1;
        if (k < 1) break;
      }
      if (v !== s.v) { s.v = v; el.style.opacity = v.toFixed(3); }
    }
    for (const [el, s] of BARS) {
      // 带与文字同帧切换：带一出现文字立刻转白，带一退文字立刻转回深蓝。
      // 带自己淡退的半路会出现「深蓝字压正在退的深蓝带」（同色压同色），不合格。
      // 宿主累计不透明度不到 0.6 时先不亮带：那时底色还压不住字。
      let w = false;
      for (const [a, b] of s.win) if (t >= a && t < b) { w = true; break; }
      const v = w && effOp(el) >= 0.6 ? 1 : 0;
      if (v !== s.v) {
        s.v = v;
        el.style.backgroundColor = v > 0 ? 'rgba(0,0,128,1)' : '';
      }
      const on = v > 0;
      if (on !== s.on) { s.on = on; el.classList.toggle('hlon', on); }
    }
  });

  // 一行固定宽度的字：外层垫高亮条，内层 span 换字（换字不会把条冲掉）
  const line = (parent, x, y, w, cls, fs) => {
    const box = h('div', 'abs ' + cls, parent);
    px(box, x, y, w, 44);
    box.style.lineHeight = '44px';
    if (fs) box.style.fontSize = fs + 'px';
    const sp = h('span', '', box, '');
    return { box, sp, at(t, html) { keyed(sp).at(t, { html }); } };
  };

  // 指针：此刻讲的是哪一处。位置与显隐都按 t 算。
  const mkPtr = (fill) => {
    const e = svg('path', { d: 'M0,-15 L19,0 L0,15 Z', fill }, ov);
    const kf = [], win = [];
    F((t) => {
      let x = 0, y = 0, i = -1;
      for (let k = 0; k < kf.length; k++) if (kf[k][0] <= t) i = k;
      if (i >= 0) {
        x = kf[i][1]; y = kf[i][2];
        const nx = kf[i + 1];
        if (nx) {
          const k = Math.min(1, (t - kf[i][0]) / 0.3), q = k * k * (3 - 2 * k);
          x += (nx[1] - x) * q; y += (nx[2] - y) * q;
        }
      }
      let o = 0;
      for (const [a, b] of win) if (t >= a && t < b) o = 1;
      e.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + y.toFixed(1) + ')');
      e.style.opacity = o;
    });
    return { el: e, at(t, x, y) { kf.push([t, x, y]); }, on(t0, t1) { win.push([t0, t1]); } };
  };
  const mkSrc = mkPtr('#000080'), mkList = mkPtr('#000000');
  const mkReg = mkPtr('#000080');
  // 讲到哪里：这一处垫上深蓝底，指针挪过去，敲一声
  const focus = (el, t0, t1, ptr, ax, ay) => {
    hot(el, t0, t1);
    if (ptr) { ptr.at(t0, ax, ay); ptr.on(t0, t1); }
    sfx('tick', t0, { g: 0.22 });
  };

  // 带墨色标题栏的框 + 一句注解：出现与消失各算一次大变化
  const card = (parent, x, y, w, hh, title, term) => {
    const f = frame(parent, { x, y, w, h: hh, cls: '' });
    h('div', 'head', f, title);
    const bd = h('div', 'abs', f, '<span></span>');
    px(bd, 24, 92, w - 48);
    bd.style.whiteSpace = 'normal';
    bd.style.font = '400 28px/1.4 "Inter", "Sans SC"';
    bd.style.color = '#000000';
    if (term) bd.dataset.gloss = term;
    const sp = bd.firstChild;
    return { f, bd, sp, at(t, html) { keyed(sp).at(t, { html }); } };
  };

  // ── 左：源码（三行）──
  const srcLab = txt(world, LX, 166, '源码 ' + SRC.file, 'lab navy');
  const prog = code(world, {
    x: LX, y: PY, w: 560, kind: 'lua', size: 30, ln: false,
    lines: [SRC.src[1], SRC.src[2], SRC.src[3]].map((t) => [null, t]),
  });
  const srcRows = prog.rows;

  // 讲到哪里，哪一行源码才亮成实心深蓝底（退淡的行垫条太浅，白字也看不清）
  const srcFocus = (i, t0, t1, keep) => {
    look(srcRows[i], t0, 1, 0.25);
    if (!keep) look(srcRows[i], t1, 0.45, 0.25);
    hot(srcRows[i], t0, t1);
    mkSrc.at(t0, 92, rowY(i));
    mkSrc.on(t0, t1);
    sfx('tick', t0, { g: 0.22 });
  };

  // ── 右：luac 列出的十条指令 ──
  const listLab = txt(world, RX, 166, 'luac -l -p ' + SRC.file, 'lab ink');
  const lst = code(world, {
    x: RX, y: PY, w: 850, kind: 'c', size: 30, ln: true,
    lines: LIST.map((c) => [c.pc, '[' + c.line + ']  ' + c.op.padEnd(10) + c.args + (c.cmt ? '  ; ' + c.cmt : '')]),
  });
  const listRows = lst.rows;

  // ═══ 一、三行程序（p1–p2）═══
  wipe(prog.el, 669.9, { dir: 'l', d: 0.6 });
  look(srcLab, 670.0, 1, 0.3, 0);
  look(srcRows[0], 670.2, 1, 0.3, 0);
  sfx('whoosh', 669.9, { g: 0.4 });
  // a、b、c 分别是 1、2、3：三个值格一个一个亮起来
  const vals = ['a = 1', 'b = 2', 'c = 3'].map((s, i) => {
    const c = cell(world, { x: PX + i * 230, y: 700, w: 210, h: 70, text: s });
    look(c, 671.2 + i * 1.2, 1, 0.3, 0);
    return c;
  });
  focus(vals[0], 671.3, 672.4);
  focus(vals[1], 672.5, 673.6);
  focus(vals[2], 673.7, 675.0);
  // 然后 a 等于 b 加 c 乘 2，d 等于 2 乘 3：后两行接着出来
  look(srcRows[1], 675.2, 1, 0.3, 0);
  focus(srcRows[1], 675.3, 676.6);
  look(srcRows[2], 677.4, 1, 0.3, 0);
  focus(srcRows[2], 677.5, 679.1);
  vals.forEach((c) => look(c, 679.3, 0, 0.3));

  // ═══ 二、luac 的输出：十条指令（p3–p7）═══
  hudFile(T('p3') - 0.2, 'luac.c');
  wipe(lst.el, 679.4, { dir: 't', d: 0.5 });
  look(listLab, 679.4, 1, 0.3, 0);
  listRows.forEach((r, i) => look(r, 679.9 + i * 0.13, 1, 0.25, 0));
  sfx('tick', 679.9, { g: 0.5 });
  srcRows.forEach((r) => look(r, 679.9, 0.45, 0.4));
  // 一共 10 条：从第一条看到最后一条
  focus(listRows[0], 680.6, 682.0, mkList, 950, rowY(0));
  focus(listRows[9], 682.2, 683.7, mkList, 950, rowY(9));
  // d 那一行只剩一条，直接把 6 装进 d
  focus(listRows[8], 684.0, 685.4, mkList, 950, rowY(8));
  srcFocus(2, 685.6, 687.0);
  const fold = line(world, PX, 700, 560, 'mono ink', 30);
  look(fold.box, 685.6, 1, 0.3, 0);
  fold.at(685.6, 'd = 2 * 3');
  focus(fold.box, 685.7, 687.8);
  fold.at(688.0, '2 * 3');
  focus(fold.box, 688.1, 690.0);
  fold.at(688.2, '= 6');
  // a 那一行，乘法排在加法前面
  focus(listRows[4], 690.8, 692.0, mkList, 950, rowY(4));
  focus(listRows[6], 692.1, 693.3, mkList, 950, rowY(6));
  look(fold.box, 694.0, 0, 0.3);
  // 加法的结果直接落进 a，中间没有多余的搬运
  focus(listRows[6], 693.5, 695.0, mkList, 950, rowY(6));
  srcFocus(1, 695.2, 696.6);

  // ═══ 三、没有语法树（p8–p12）═══
  // 指令还没写出来，右栏先退到后面
  listRows.forEach((r) => look(r, 698.0, 0.45, 0.4));
  const dgLab1 = txt(world, 880, 684, '别的编译器', 'lab ink');
  const dgLab2 = txt(world, 880, 834, 'Lua', 'lab navy');
  const dgBox = (x, y, label) => {
    const f = frame(world, { x, y, w: 250, h: 78, cls: 'soft' });
    const t = h('div', 'abs lab ink', f, '<span>' + label + '</span>');
    px(t, 0, 24, 250);
    t.style.textAlign = 'center';
    t.style.lineHeight = '30px';
    return { f, t };
  };
  const dgA = dgBox(880, 712, '记号'), dgB = dgBox(1160, 712, '语法树'), dgC = dgBox(1440, 712, '指令');
  const dgD = dgBox(880, 862, '记号'), dgE = dgBox(1440, 862, '指令');
  const dgW1 = wire(ov, [1130, 751], [1160, 751], { color: 'ink', w: 3 });
  const dgW2 = wire(ov, [1410, 751], [1440, 751], { color: 'ink', w: 3 });
  const dgW3 = wire(ov, [1130, 901], [1440, 901], { color: 'ink', w: 3 });
  [dgLab1, dgLab2, dgA.f, dgA.t, dgB.f, dgB.t, dgC.f, dgC.t, dgD.f, dgD.t, dgE.f, dgE.t, dgW1, dgW2, dgW3]
    .forEach((e) => look(e, 0, 0, 0.01, 0));
  look(dgLab1, 697.9, 1, 0.3, 0);
  look(dgA.f, 697.9, 1, 0.3, 0);
  look(dgA.t, 697.9, 1, 0.3, 0);
  focus(dgA.f, 698.6, 700.2);
  look(dgB.f, 700.4, 1, 0.3, 0);
  look(dgB.t, 700.4, 1, 0.3, 0);
  focus(dgB.f, 701.0, 702.6);
  look(dgC.f, 702.8, 1, 0.3, 0);
  look(dgC.t, 702.8, 1, 0.3, 0);
  focus(dgC.f, 703.2, 704.4);
  // 许多编译器拿到记号，先建一棵完整的语法树
  focus(dgA.f, 704.9, 706.1);
  focus(dgB.f, 706.3, 707.5);
  focus(dgC.f, 707.7, 709.0);
  // Lua 的编译器读到哪里，指令就写到哪里：底下那一行没有语法树
  look(dgLab2, 709.2, 1, 0.3, 0);
  look(dgD.f, 709.4, 1, 0.3, 0);
  look(dgD.t, 709.4, 1, 0.3, 0);
  focus(dgD.f, 709.6, 710.8);
  look(dgE.f, 711.0, 1, 0.3, 0);
  look(dgE.t, 711.0, 1, 0.3, 0);
  focus(dgE.f, 711.0, 712.2);
  focus(dgD.f, 712.4, 713.6);
  focus(dgE.f, 713.8, 714.6);
  [dgLab1, dgLab2, dgA.f, dgA.t, dgB.f, dgB.t, dgC.f, dgC.t, dgD.f, dgD.t, dgE.f, dgE.t, dgW1, dgW2, dgW3]
    .forEach((e) => look(e, 714.8, 0, 0.4));

  // ═══ 四、递归下降（p13–p22）═══
  hudFile(T('p13'), 'lparser.c');
  const chain = [0, 1, 2, 3].map((i) => {
    const x = 740 + i * 280, y = 700;
    const f = frame(world, { x, y, w: 250, h: 76, cls: 'soft' });
    const t = h('div', 'abs lab ink', f, '<span></span>');
    px(t, 0, 22, 250);
    t.style.textAlign = 'center';
    t.style.lineHeight = '32px';
    look(f, 0, 0, 0.01, 0);
    look(t, 0, 0, 0.01, 0);
    return { f, t, x, y, sp: t.firstChild };
  });
  const chW = [0, 1, 2].map((i) => wire(ov, [chain[i].x + 250, 738], [chain[i + 1].x, 738], { color: 'red', w: 3 }));
  const chBack = wire(ov, [chain[3].x + 125, 790], [chain[2].x + 125, 790], { color: 'red', w: 3, bend: -60 });
  [chW, chBack].flat().forEach((e) => look(e, 0, 0, 0.01, 0));
  const gDesc = card(world, 120, 540, 610, 190, '递归下降', '递归下降');
  look(gDesc.f, 0, 0, 0.01, 0);
  gDesc.at(0, '顺着语法一层层调用下去：每读到一个更小的结构，就再调用一个函数');
  // 语法本身一层套着一层
  look(chain[0].f, 715.6, 1, 0.3, 0);
  look(chain[0].t, 715.6, 1, 0.3, 0);
  keyed(chain[0].sp).at(715.6, { html: '语句' });
  focus(chain[0].f, 715.6, 717.0);
  look(chain[1].f, 717.4, 1, 0.3, 0);
  look(chain[1].t, 717.4, 1, 0.3, 0);
  keyed(chain[1].sp).at(717.4, { html: '表达式' });
  focus(chain[1].f, 717.4, 719.0);
  look(chain[2].f, 719.2, 1, 0.3, 0);
  look(chain[2].t, 719.2, 1, 0.3, 0);
  keyed(chain[2].sp).at(719.2, { html: '更小的表达式' });
  focus(chain[2].f, 719.2, 721.0);
  // 差不多为每一种语法结构，都写了一个函数
  look(chain[3].f, 721.6, 1, 0.3, 0);
  look(chain[3].t, 721.6, 1, 0.3, 0);
  keyed(chain[3].sp).at(721.6, { html: 'subexpr()' });
  focus(chain[3].f, 721.6, 723.4);
  keyed(chain[0].sp).at(721.6, { html: 'statement()' });
  keyed(chain[1].sp).at(721.6, { html: 'expr()' });
  keyed(chain[2].sp).at(721.6, { html: 'subexpr()' });
  focus(chain[0].f, 723.6, 725.0);
  // 这些函数就怎样互相调用
  look(chW[0], 726.5, 1, 0.4, 0);
  focus(chain[1].f, 726.5, 727.6);
  look(chW[1], 727.7, 1, 0.4, 0);
  focus(chain[2].f, 727.8, 729.0);
  look(chW[2], 728.9, 1, 0.4, 0);
  focus(chain[3].f, 729.2, 730.4);
  // 读一条赋值语句，先进入处理语句的函数
  focus(chain[0].f, 730.5, 732.0);
  srcFocus(1, 732.2, 733.6);
  // 它再调用 expr，去读等号右边
  focus(chain[1].f, 734.1, 735.6);
  // 这样顺着语法一层层调用下去，叫递归下降
  look(gDesc.f, 737.3, 1, 0.3, 0);
  focus(chain[2].f, 737.4, 738.8);
  look(chBack, 739.0, 1, 0.5, 0);
  focus(chain[3].f, 739.0, 740.2);
  focus(chain[0].f, 740.4, 741.6);
  // 每认出一部分，就当场写下对应的指令：十行一条条亮起来
  chain.forEach((c) => { look(c.f, 741.8, 0, 0.4); look(c.t, 741.8, 0, 0.4); });
  chW.forEach((e) => look(e, 741.8, 0, 0.4));
  look(chBack, 741.8, 0, 0.4);
  look(gDesc.f, 741.8, 0, 0.4);
  listRows.forEach((r, i) => {
    look(r, 742.3 + i * 0.8, 1, 0.3);
    focus(r, 742.3 + i * 0.8, 750.3, mkList, 950, rowY(i));
  });
  // 指令也就全部写好了
  listRows.forEach((r) => look(r, 750.4, 0.45, 0.4));

  // ═══ 五、函数原型（p23–p29）═══
  hudFile(T('p24'), 'lobject.h');
  const protoL1 = line(world, LX, 690, 1220, 'mono ink', 30);
  protoL1.at(0, 'main &lt;chapters/c06_compile.lua:0,0&gt; (10 instructions at &lt;address&gt;)');
  const protoL2 = line(world, LX, 735, 1220, 'mono ink', 30);
  protoL2.at(0, '0+ params, 4 slots, 1 upvalue, 4 locals, 1 constant, 0 functions');
  const protoCode = code(world, {
    x: LX, y: 790, w: 1130, kind: 'c', size: 30, ln: false,
    lines: [
      [null, '  TValue *k;  /* constants used by the function */'],
      [null, '  Instruction *code;  /* opcodes */'],
      [null, '  struct Proto **p;  /* functions defined inside the function */'],
    ],
  });
  const gProto = card(world, 1300, 750, 520, 210, '函数原型', '函数原型');
  look(protoL1.box, 0, 0, 0.01, 0);
  look(protoL2.box, 0, 0, 0.01, 0);
  look(protoCode.el, 0, 0, 0.01, 0);
  protoCode.rows.forEach((r) => look(r, 0, 0, 0.01, 0));
  look(gProto.f, 0, 0, 0.01, 0);
  // 指令按函数存放
  look(protoL1.box, 752.2, 1, 0.3, 0);
  focus(protoL1.box, 752.3, 753.5);
  // 源码里的每一个函数，编译后成为一个函数原型
  look(protoL2.box, 753.8, 1, 0.3, 0);
  focus(protoL2.box, 753.9, 755.1);
  look(gProto.f, 754.2, 1, 0.3, 0);
  gProto.at(754.2, '编译期写下的函数说明书：指令、常量与上值；类型名 Proto');
  look(protoCode.el, 755.4, 1, 0.3, 0);
  protoCode.rows.forEach((r, i) => look(r, 755.4 + i * 0.12, 1, 0.25, 0));
  focus(protoCode.rows[0], 755.5, 756.7);
  focus(protoCode.rows[1], 756.9, 758.1);
  focus(protoCode.rows[2], 757.3, 758.5);
  // 里面有它的指令、它的常量
  focus(protoCode.rows[0], 758.9, 759.9);
  focus(protoCode.rows[1], 760.1, 761.1);
  // 还有嵌在它里面的那些函数的原型
  focus(protoCode.rows[2], 761.2, 762.4);
  // 整个文件也当作一个函数来编译，叫主函数
  focus(protoL1.box, 764.3, 765.7);
  focus(gProto.bd, 765.9, 767.2);
  // 这三行没有定义别的函数，只有这一个主函数
  focus(protoL2.box, 768.4, 769.8);
  focus(protoCode.rows[0], 770.0, 771.2);
  [protoL1.box, protoL2.box, protoCode.el, gProto.f].forEach((e) => look(e, 771.6, 0, 0.4));
  protoCode.rows.forEach((r) => look(r, 771.6, 0, 0.4));

  // ═══ 六、寄存器（p30–p43）═══
  const RGX = 140, RGY = 790, CW = 122, CH = 128, GAP = 12;
  const regLab = line(world, RGX, 730, 700, 'lab navy', 28);
  regLab.at(0, '解释器自己管理的栈');
  const regs = slots(world, { x: RGX, y: RGY, n: 4, w: CW, h: CH, gap: GAP, from: 0, cls: 'empty', idx: false });
  regs.cells.forEach((c) => look(c, 0, 0, 0.01, 0));
  const regIdx = txt(world, RGX, RGY + CH + 10, ['0', '1', '2', '3'].join('    '), 'slotno mono');
  regIdx.style.fontSize = '30px';
  const cStackLab = line(world, 700, 660, 400, 'lab ink', 28);
  cStackLab.at(0, 'C 的调用栈');
  const cStack = [0, 1, 2].map((i) => {
    const c = cell(world, { x: 700, y: 700 + i * 56, w: 220, h: 50, text: '', cls: 'c' });
    look(c, 0, 0, 0.01, 0);
    return c;
  });
  const segBar = wire(ov, [RGX, RGY + CH + 4], [RGX + 4 * CW + 3 * GAP, RGY + CH + 4], { color: 'navy', w: 4, arrow: false });
  look(regLab.box, 0, 0, 0.01, 0);
  look(regIdx, 0, 0, 0.01, 0);
  look(cStackLab.box, 0, 0, 0.01, 0);
  look(segBar, 0, 0, 0.01, 0);
  const note2 = line(world, 700, 872, 1000, 'mono ink', 30);
  look(note2.box, 0, 0, 0.01, 0);
  // 写指令之前，还有一件事要定：局部变量和算到一半的结果放在哪里
  look(regLab.box, 772.6, 1, 0.3, 0);
  regs.cells.forEach((c, i) => look(c, 773.4 + i * 0.16, 1, 0.3, 0));
  focus(regs.cells[0], 773.5, 774.4, mkReg, RGX + 40, RGY - 24);
  focus(regs.cells[1], 774.5, 775.4, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[2], 775.5, 776.4, mkReg, RGX + 2 * (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[3], 776.5, 777.4, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  // Lua 把它们放在解释器自己管理的一块栈上
  regLab.at(778.6, 'Lua 解释器自己管理的一块栈');
  focus(regs.cells[2], 778.8, 780.0, mkReg, RGX + 2 * (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[3], 780.2, 781.5, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  // 它和 C 程序的调用栈，是两回事
  look(cStackLab.box, 782.0, 1, 0.3, 0);
  cStack.forEach((c, i) => look(c, 782.0 + i * 0.3, 1, 0.3, 0));
  focus(cStack[0], 782.2, 783.5);
  focus(cStack[1], 783.7, 784.7);
  // 每调用一次函数，就在这块栈上分到连着的一段格子
  look(segBar, 785.0, 1, 0.4, 0);
  focus(regs.cells[0], 785.1, 786.0, mkReg, RGX + 40, RGY - 24);
  focus(regs.cells[1], 786.1, 787.0, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[2], 787.1, 788.0, mkReg, RGX + 2 * (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[3], 788.1, 789.0, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  // 每个值放在第几格，编译时就要定好
  look(regIdx, 789.4, 1, 0.3, 0);
  focus(regs.cells[0], 789.5, 790.9, mkReg, RGX + 40, RGY - 24);
  // Lua 把这些格子叫作寄存器
  const gReg = card(world, 140, 480, 520, 190, '寄存器', '寄存器');
  look(gReg.f, 0, 0, 0.01, 0);
  gReg.at(0, '解释器自己管理的一块栈上的格子，只是栈上的编号，和 CPU 里的无关');
  look(gReg.f, 791.6, 1, 0.3, 0);
  focus(regs.cells[1], 793.0, 794.2, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  // 它们只是栈上的编号，和 CPU 里的寄存器无关
  look(cStackLab.box, 795.6, 0, 0.4);
  cStack.forEach((c) => look(c, 795.6, 0, 0.4));
  focus(regs.cells[1], 795.7, 796.9);
  focus(regs.cells[2], 797.1, 798.3);
  focus(regs.cells[3], 798.5, 799.7);
  look(gReg.f, 798.0, 0, 0.4);
  // 局部变量按出场的顺序占格子
  srcFocus(0, 800.4, 801.8);
  focus(regs.cells[0], 802.0, 803.2, mkReg, RGX + 40, RGY - 24);
  // a、b、c 是 0、1、2 号
  focus(regs.cells[0], 803.5, 804.5, mkReg, RGX + 40, RGY - 24);
  focus(regs.cells[1], 804.7, 805.7, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[2], 805.9, 806.9, mkReg, RGX + 2 * (CW + GAP) + 40, RGY - 24);
  // 三条 LOADI，把 1、2、3 依次放进去
  look(listRows[1], 807.8, 1, 0.3);
  focus(listRows[1], 807.9, 809.0, mkList, 950, rowY(1));
  look(listRows[2], 809.0, 1, 0.3);
  focus(listRows[2], 809.1, 810.2, mkList, 950, rowY(2));
  look(listRows[3], 810.2, 1, 0.3);
  focus(listRows[3], 810.3, 811.4, mkList, 950, rowY(3));
  [1, 2, 3].forEach((i) => look(listRows[i], 812.0, 0.45, 0.3));
  keyed(regs.cells[0].querySelector('.v')).at(807.9, { html: '1' });
  keyed(regs.cells[1].querySelector('.v')).at(809.1, { html: '2' });
  keyed(regs.cells[2].querySelector('.v')).at(810.3, { html: '3' });
  keyed(regs.cells[3].querySelector('.v')).at(949.7, { html: '6' });
  // 编译器替这个函数记着进度
  look(note2.box, 812.6, 1, 0.3, 0);
  note2.at(812.6, '已写指令 4 条');
  focus(note2.box, 812.7, 814.1);
  // 写了几条指令、用了哪些常量
  note2.at(815.7, '已写指令 4 条 · 常量 0 个');
  focus(note2.box, 815.8, 817.1);
  // 下一个空着的寄存器是几号，此刻是 3 号
  focus(regs.cells[3], 819.0, 820.3, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  note2.at(819.1, '已写指令 4 条 · 下一个空格子 3 号');
  focus(note2.box, 819.2, 820.7);
  look(note2.box, 821.4, 0, 0.4);

  // ═══ 七、一个记号一个记号地走（p44–p86）═══
  const TOKX = 210, TOKY = 360, TOKD = 108, TCW = 102, TCH = 140;
  const tokLab = txt(world, LX, TOKY + 10, '记号', 'lab navy');
  const tokEls = ['a', '=', 'b', '+', 'c', '*', '2'].map((t, i) => {
    const e = cell(world, { x: TOKX + i * TOKD, y: TOKY, w: TCW, h: TCH, text: t });
    e.style.fontSize = '44px';
    look(e, 0, 0, 0.01, 0);
    return e;
  });
  // 只点亮正在读的那一个记号，其余退到后面
  const tokFocus = (i, t0, t1) => {
    tokEls.forEach((e, k) => look(e, t0, k === i ? 1 : 0.45, 0.2));
    hot(tokEls[i], t0, t1);
  };
  // 原型、栈和寄存器都备齐了
  focus(regs.cells[0], 822.9, 823.9, mkReg, RGX + 40, RGY - 24);
  focus(regs.cells[1], 824.0, 825.0, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[2], 825.1, 826.1, mkReg, RGX + 2 * (CW + GAP) + 40, RGY - 24);
  look(srcRows[1], 823.4, 1, 0.3);
  // a 那一行，可以一个记号一个记号地走了
  look(tokLab, 826.7, 1, 0.3, 0);
  tokEls.forEach((e, i) => look(e, 826.7 + i * 0.06, 1, 0.3, 0));
  for (let i = 0; i < 7; i++) tokFocus(i, 826.8 + i * 0.4, 827.18 + i * 0.4);
  // a 等于 b 加 c 乘 2：再一个记号一个记号地念一遍
  [['a', 0], ['等于', 1], ['b', 2], ['加', 3], ['c', 4], ['乘', 5], ['2', 6]].forEach(([w, i]) => {
    tokFocus(i, T('p46', w), T('p46', w) + 0.5);
  });
  // 读到 a，在当前函数里找到这个局部变量，住在 0 号
  tokFocus(0, 833.8, 835.0);
  focus(regs.cells[0], 835.2, 836.4, mkReg, RGX + 40, RGY - 24);
  hot(srcRows[1], 836.6, 837.6);
  // 这时还不知道 a 要被读还是被写：expdesc 的结构摊开
  const expCode = code(world, {
    x: PX, y: 740, w: 1100, kind: 'c', size: 30, ln: false,
    lines: [
      [null, '      struct {  /* for local variables */'],
      [null, '        lu_byte ridx;  /* register holding the variable */'],
      [null, "        short vidx;  /* index in 'actvar.arr' */"],
    ],
  });
  const gExp = card(world, 140, 520, 520, 170, 'expdesc', 'expdesc');
  look(expCode.el, 0, 0, 0.01, 0);
  expCode.rows.forEach((r) => look(r, 0, 0, 0.01, 0));
  look(gExp.f, 0, 0, 0.01, 0);
  gExp.at(0, '编译器描述一个表达式此刻在哪、算完了没有的结构');
  const ledger = line(world, PX, 688, 1000, 'mono ink', 30);
  look(ledger.box, 0, 0, 0.01, 0);
  look(expCode.el, 837.9, 1, 0.3, 0);
  expCode.rows.forEach((r, i) => look(r, 837.9 + i * 0.25, 1, 0.25, 0));
  focus(expCode.rows[0], 838.0, 839.1);
  focus(expCode.rows[1], 839.3, 840.4);
  focus(expCode.rows[2], 840.6, 841.7);
  // 所以先不写指令
  look(ledger.box, 841.3, 1, 0.3, 0);
  ledger.at(841.3, 'expdesc  a : 指令还没落地');
  focus(ledger.box, 841.4, 842.5);
  // 只在一个 expdesc 结构里记下，它是 0 号里的局部变量
  look(gExp.f, 842.8, 1, 0.3, 0);
  focus(regs.cells[0], 842.9, 844.2, mkReg, RGX + 40, RGY - 24);
  focus(expCode.rows[1], 844.4, 845.8);
  ledger.at(846.0, 'expdesc  a : VLOCAL  ridx=0 · 指令还没落地');
  focus(ledger.box, 846.1, 847.7);
  // expdesc 记着一个表达式此刻在哪、算完了没有
  focus(expCode.rows[0], 848.4, 849.8);
  focus(expCode.rows[2], 850.0, 851.4);
  ledger.at(851.5, 'expdesc  a : 在哪 ridx=0 · 算完没有 k=VLOCAL');
  focus(ledger.box, 851.6, 852.7);
  // 等用途明白了，再决定写什么指令、写到哪一格
  ledger.at(852.9, 'expdesc  a : 用途未定 → 写什么指令、写到哪一格都待定');
  focus(ledger.box, 853.0, 854.4);
  focus(expCode.rows[2], 854.6, 856.0);
  look(gExp.f, 856.2, 0, 0.4);
  look(expCode.el, 856.2, 0, 0.4);
  expCode.rows.forEach((r) => look(r, 856.2, 0, 0.4));
  // 读到等号，a 是赋值的目标，先放在一旁
  tokFocus(1, 857.3, 858.6);
  ledger.at(858.7, 'expdesc  = : 目标 a（0 号），先放在一旁');
  focus(ledger.box, 858.8, 860.1);
  focus(regs.cells[0], 860.3, 860.8, mkReg, RGX + 40, RGY - 24);
  // 右边先是 b，在 1 号，同样记成 expdesc
  tokFocus(2, 861.1, 862.5);
  ledger.at(862.6, 'expdesc  b : VLOCAL  ridx=1');
  focus(ledger.box, 862.7, 864.0);
  focus(regs.cells[1], 864.2, 864.7, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  // 它本来就在寄存器里，用不着任何指令
  focus(regs.cells[1], 865.0, 866.4, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  ledger.at(866.5, 'expdesc  b : VLOCAL  ridx=1 · 已在寄存器里，不必写指令');
  focus(ledger.box, 866.6, 868.3);
  // 记号走到哪儿，账本就跟到哪儿：加号一出现，账本改成「等右侧」
  ledger.at(869.15, 'expdesc  b + … : 读到加号，等右侧');
  focus(ledger.box, 869.2, 870.6);
  ledger.at(870.65, 'expdesc  b + c … : 右边是 c，继续读');
  focus(ledger.box, 870.7, 872.1);
  ledger.at(872.15, 'expdesc  b + c * … : 右边还有一层');
  focus(ledger.box, 872.2, 874.4);
  ledger.at(874.45, 'expdesc  b + c * … : 查 lparser.c 的优先级表');
  focus(ledger.box, 874.5, 882.6);
  // 接着是加号，加号后面是 c，c 后面是乘号
  tokFocus(3, 869.1, 870.4);
  tokFocus(4, 870.6, 871.9);
  tokFocus(5, 872.1, 873.4);
  focus(srcRows[1], 873.4, 874.3, mkSrc, 92, rowY(1));
  // lparser.c 里有一张优先级表，加法 10，乘法 11
  const prioCode = code(world, {
    x: PX, y: 740, w: 900, kind: 'c', size: 30, ln: false,
    lines: [
      [null, "   {10, 10}, {10, 10},           /* '+' '-' */"],
      [null, "   {11, 11}, {11, 11},           /* '*' '%' */"],
    ],
  });
  look(prioCode.el, 0, 0, 0.01, 0);
  prioCode.rows.forEach((r) => look(r, 0, 0, 0.01, 0));
  look(prioCode.el, 874.4, 1, 0.3, 0);
  prioCode.rows.forEach((r, i) => look(r, 874.4 + i * 0.2, 1, 0.3, 0));
  focus(prioCode.rows[0], 875.2, 876.8);
  focus(prioCode.rows[1], 877.2, 879.0);
  // 处理加号时，分析器带着加法的优先级，递归去读右边
  focus(prioCode.rows[0], 879.6, 881.0);
  tokFocus(3, 881.2, 882.5);
  ledger.at(882.6, 'expdesc  b + … : 带着 + 的优先级 10，递归去读右边');
  focus(ledger.box, 882.7, 884.0);
  // 里面那一层看见乘号的优先级更高
  focus(prioCode.rows[1], 884.3, 885.7);
  ledger.at(885.8, 'expdesc  里面那层：* 的优先级 11 更高，先读 c * 2');
  focus(ledger.box, 885.9, 886.6);
  // 就先把 c 乘 2 读完
  tokFocus(6, 886.9, 888.3);
  look(prioCode.el, 887.6, 0, 0.4);
  prioCode.rows.forEach((r) => look(r, 887.6, 0, 0.4));
  // c 在 2 号，2 是常量
  focus(regs.cells[2], 889.0, 890.8, mkReg, RGX + 2 * (CW + GAP) + 40, RGY - 24);
  // 于是写下 MULK
  const genLines = [0, 1, 2, 3].map((i) => {
    const e = line(world, PX, 740 + i * 44, 700, 'mono ink', 30);
    look(e.box, 0, 0, 0.01, 0);
    return e;
  });
  look(genLines[0].box, 891.9, 1, 0.3, 0);
  genLines[0].at(891.9, 'MULK');
  focus(genLines[0].box, 892.0, 893.4);
  ledger.at(893.5, 'expdesc  c*2 : VRELOC  ridx=?');
  focus(ledger.box, 893.6, 895.3);
  // 积放在哪一格，此时还空着
  focus(regs.cells[3], 895.6, 897.0, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  genLines[0].at(897.1, 'MULK  ?  2  0');
  focus(genLines[0].box, 897.2, 898.2);
  // expdesc 只记下，结果在这条指令里，位置待定
  ledger.at(898.3, 'expdesc  c*2 : VRELOC  ridx=?（位置待定）');
  focus(ledger.box, 898.4, 900.0);
  focus(genLines[0].box, 900.2, 901.6);
  focus(regs.cells[3], 901.8, 903.0, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  // MULK 后面紧跟一条 MMBINK
  look(genLines[1].box, 903.9, 1, 0.3, 0);
  genLines[1].at(903.9, 'MMBINK  2 0 8 0');
  focus(genLines[1].box, 904.0, 905.8);
  // 只有乘法碰上不是数字的值，它才会执行
  focus(genLines[1].box, 906.2, 907.7);
  ledger.at(907.8, 'expdesc  c*2 : 结果在这条指令里 · 后面跟着 MMBINK');
  focus(ledger.box, 907.9, 909.5);
  // 退回加法那一层
  tokFocus(3, 910.3, 911.4);
  // 左边的 b 在 1 号
  focus(regs.cells[1], 911.7, 912.8, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  // 右边的积得先有个格子，才能参与加法
  focus(regs.cells[3], 913.1, 914.5, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  ledger.at(914.6, 'expdesc  c*2 : 得先有个格子 → 3 号');
  focus(ledger.box, 914.7, 915.8);
  // 编译器这才把空着的 3 号，填进 MULK
  genLines[0].at(916.0, 'MULK  3  2  0');
  focus(genLines[0].box, 916.1, 918.0);
  focus(regs.cells[3], 918.2, 919.1, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  // 接着写下 ADD，后面同样跟着一条 MMBIN
  look(genLines[2].box, 920.4, 1, 0.3, 0);
  genLines[2].at(920.4, 'ADD');
  focus(genLines[2].box, 920.5, 921.8);
  look(genLines[3].box, 921.2, 1, 0.3, 0);
  genLines[3].at(921.2, 'MMBIN  1 3 6');
  focus(genLines[3].box, 921.4, 923.4);
  // ADD 的结果放在哪里，也先空着
  focus(regs.cells[3], 923.7, 925.0, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  ledger.at(925.1, 'expdesc  b + c*2 : ADD 的结果也先待定');
  focus(ledger.box, 925.2, 926.0);
  // 等号左边的目标，是 0 号里的 a
  focus(regs.cells[0], 926.7, 928.0, mkReg, RGX + 40, RGY - 24);
  tokFocus(1, 928.2, 929.0);
  // 编译器把 0 填进 ADD
  genLines[2].at(929.3, 'ADD  0  1  3');
  focus(genLines[2].box, 929.4, 931.1);
  // 最后成了 ADD 0 1 3，1 号加 3 号，写进 0 号
  look(listRows[6], 931.4, 1, 0.3);
  focus(listRows[6], 931.5, 933.0, mkList, 950, rowY(6));
  look(listRows[6], 933.3, 0.45, 0.3);
  focus(regs.cells[1], 933.2, 934.2, mkReg, RGX + (CW + GAP) + 40, RGY - 24);
  focus(regs.cells[3], 934.4, 935.4, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  ledger.at(935.5, 'expdesc  b + c*2 : 1 号 + 3 号 → 0 号');
  focus(ledger.box, 935.6, 936.0);
  // 一条语句结束，临时用过的寄存器全部释放
  focus(regs.cells[3], 936.7, 938.1, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  ledger.at(938.2, 'freereg = 3 · 临时寄存器全部释放');
  focus(ledger.box, 938.3, 940.1);
  // 3 号又空了出来
  focus(regs.cells[3], 940.5, 941.6, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  focus(genLines[0].box, 940.8, 941.8);
  genLines.forEach((e) => look(e.box, 941.8, 0, 0.4));
  look(regs.cells[3], 941.9, 0.45, 0.3);
  // 下一行，local d 等于 2 乘 3
  keyed(tokEls[0].querySelector('.v')).at(943.0, { html: 'd' });
  keyed(tokEls[1].querySelector('.v')).at(943.0, { html: '=' });
  keyed(tokEls[2].querySelector('.v')).at(943.0, { html: '2' });
  keyed(tokEls[3].querySelector('.v')).at(943.0, { html: '*' });
  keyed(tokEls[4].querySelector('.v')).at(943.0, { html: '3' });
  keyed(tokEls[5].querySelector('.v')).at(943.0, { html: '' });
  keyed(tokEls[6].querySelector('.v')).at(943.0, { html: '' });
  srcFocus(2, 943.1, 944.4);
  tokFocus(0, 944.6, 946.1);
  // 两边都是常量，编译器直接算出 6
  tokFocus(2, 946.4, 947.8);
  tokFocus(4, 948.0, 949.4);
  // d 是第四个局部变量，住进 3 号
  focus(regs.cells[3], 949.7, 951.2, mkReg, RGX + 3 * (CW + GAP) + 40, RGY - 24);
  ledger.at(951.3, 'expdesc  d : VLOCAL  ridx=3');
  focus(ledger.box, 951.4, 952.3);
  look(regs.cells[3], 951.5, 1, 0.3);
  // 于是只有一条 LOADI 3 6
  look(genLines[0].box, 952.7, 1, 0.3, 0);
  genLines[0].at(952.7, 'LOADI  3  6');
  focus(genLines[0].box, 952.8, 954.0);
  look(listRows[8], 954.1, 1, 0.3);
  focus(listRows[8], 954.2, 955.3, mkList, 950, rowY(8));
  look(listRows[8], 955.6, 0.45, 0.3);
  // 最前面还有一条 VARARGPREP
  look(listRows[0], 955.5, 1, 0.3);
  focus(listRows[0], 955.6, 957.4, mkList, 950, rowY(0));
  look(listRows[0], 957.7, 0.45, 0.3);
  hudFile(T('p82'), 'lparser.c');
  // 主函数总是接受可变个数的参数
  const varargCode = code(world, {
    x: PX, y: 740, w: 1060, kind: 'c', size: 30, ln: false,
    lines: [[null, '  setvararg(fs);  /* main function is always vararg */']],
  });
  look(varargCode.el, 0, 0, 0.01, 0);
  look(varargCode.rows[0], 0, 0, 0.01, 0);
  genLines.forEach((e) => look(e.box, 957.7, 0, 0.3));
  look(varargCode.el, 957.8, 1, 0.3, 0);
  look(varargCode.rows[0], 957.8, 1, 0.3, 0);
  focus(varargCode.rows[0], 957.9, 959.3);
  ledger.at(959.4, '主函数：参数个数不定（vararg）');
  focus(ledger.box, 959.5, 960.4);
  // lua.c 就是这样把命令行参数递进来的
  keyed(varargCode.rows[0].querySelector('.tx')).at(960.6, { html: '    int n = pushargs(L);  /* push arguments to script */' });
  focus(varargCode.rows[0], 960.7, 962.3);
  ledger.at(962.4, 'lua.c：命令行参数就是这样递进来的');
  focus(ledger.box, 962.5, 964.5);
  // 最后一条 RETURN，是主函数的结尾
  look(listRows[9], 965.2, 1, 0.3);
  focus(listRows[9], 965.3, 967.4, mkList, 950, rowY(9));
  // 三行源码，十条指令
  [tokLab, ledger.box, regIdx, segBar, regLab.box].forEach((e) => look(e, 965.8, 0, 0.4));
  tokEls.forEach((e) => look(e, 965.8, 0, 0.4));
  regs.cells.forEach((c) => look(c, 965.8, 0, 0.4));
  look(varargCode.el, 965.8, 0, 0.4);
  look(varargCode.rows[0], 965.8, 0, 0.4);
  srcRows.forEach((r) => look(r, 968.0, 1, 0.6));
  listRows.forEach((r) => look(r, 968.0, 1, 0.6));
  focus(listRows[9], 968.1, 969.3, mkList, 950, rowY(9));
});
