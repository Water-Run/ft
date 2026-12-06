// 本片的部件库：纸、代码条、记号牌、空格格、终端板、指令条、寄存器架、开关、括线与标签、箭头、语法树节点。
// 视觉材料取自 MiniScript 官网样式表、手册封面与官网标志（research/MATERIALS.md）；样式在 css/style.css 的同名类里。
// 场景文件（js/scenes/*.js）只从这里取部件，不各自造样式。
//
// 写法约定：
//   · 位置用 px(el, x, y) 或 P.at(el, x, y, w, h)，不用 CSS transform 定位（补间会覆盖 transform）
//   · 时刻由 T(句号, 词) / Tend(句号) / s.start / c0 推出，不写死秒数
//   · 入场用引擎的 wipe / slam / slide / show / appear；带 hl 子元素的部件用 P.hl(el, t0, t1) 做高亮
//   · 同一个属性不要被两段补间在重叠的时间里同时改；一个元素只做一次入场
(function () {
  const P = {};

  P.at = (el, x, y, w, hh) => { px(el, x, y, w, hh); return el; };

  // ── 画布 ──
  // world 是镜头拍的大图，board 是带 10° 透视的桌面。场景开头：
  //   const { world, board } = P.board(root, 3840);   const cam = makeCamera(world);   P.tilt(board, cam);
  // 透视的原点跟着镜头的 x 走：镜头移到哪一站，那一站的东西都是正对着看的。
  P.board = (root, w = 1920) => {
    const world = h('div', 'world', root); world.style.width = w + 'px';
    const board = h('div', 'board', world);
    return { world, board };
  };
  P.tilt = (board, cam) => { F(() => { board.style.transformOrigin = cam.st.x + 'px 45%'; }); };

  // ── 纸：官网的白框 ──
  P.paper = (parent, x, y, w, hh, cls) => { const e = h('div', 'paper' + (cls ? ' ' + cls : ''), parent); px(e, x, y, w, hh); e.dataset.name = '纸'; return e; };

  // ── 一行代码的规格 ──
  // 两种写法等价：
  //   ['print', 0, '(', 1, '2', 1, '+', 1, '1', 0, ')', 1, '*', 1, '2']
  //   [['print', 0], ['(', 1], ['2', 1], ['+', 1], ['1', 0], [')', 1], ['*', 1], ['2', 1]]
  // 数字是「这个记号前面有没有空格」：1 有，0 没有。行内中间的空格在代码条里画成空格格。
  P.norm = (spec) => {
    const out = [];
    if (typeof spec[0] === 'string') { for (let i = 0; i < spec.length; i += 2) out.push([spec[i], spec[i + 1] ? 1 : 0]); }
    else for (const k of spec) out.push([k[0], k[1] ? 1 : 0]);
    return out;
  };
  const size = (el, o) => {
    if (o.th) el.style.setProperty('--th', o.th + 'px');
    if (o.fs) el.style.setProperty('--fs', o.fs + 'px');
    if (o.gap != null) el.style.gap = o.gap + 'px';
    if (o.gw) el.style.setProperty('--gw', o.gw + 'px');
    if (o.tp) el.style.setProperty('--tp', o.tp + 'px');
  };

  // ── 代码条：一整行代码，行内的空格画成空格格 ──
  // 返回 { el, toks: [每个记号的 span], gaps: [每个空格格] }。o: { th, fs, gap, cls }
  //   tp：记号底色左右各外扩多少像素（缺省 8，与内边距相等）。相邻记号的底色会互相压到对方的字框，
  //   压盖检查按元素框算会报 COVER / EDGE；记号要紧贴的代码行用 { gap: 4, tp: 4 }：字距 4px，底色正好相接。
  P.strip = (parent, x, y, spec, o = {}) => {
    const el = h('div', 'strip' + (o.cls ? ' ' + o.cls : ''), parent); px(el, x, y); size(el, o);
    h('i', 'hl', el);
    const toks = [], gaps = [];
    P.norm(spec).forEach(([t, sp], i) => {
      if (i) { const g = h('i', 'gap' + (sp ? ' on' : ''), el); if (o.gw) g.style.width = o.gw + 'px'; gaps.push(g); }
      toks.push(h('span', 'tk', el, esc(t)));
    });
    el.dataset.name = '代码条 ' + P.norm(spec).map((k) => k[0]).join(' ');
    return { el, toks, gaps };
  };

  // ── 记号牌：一排分开的牌，每张牌左边的小片表示它前面有没有空格 ──
  //   橙色实心 = 前面有空格；虚线空心 = 前面没有空格
  // 返回 { el, tiles: [每张牌] }。o: { th, fs, gap, w: [每张牌的宽度], cls }
  P.tiles = (parent, x, y, spec, o = {}) => {
    const el = h('div', 'row tiles' + (o.cls ? ' ' + o.cls : ''), parent); px(el, x, y); size(el, o);
    const tiles = P.norm(spec).map(([t, sp], i) => {
      const k = h('div', 'tile' + (sp ? ' flag' : ' hollow') + (o.white ? ' w' : ''), el);
      if (o.w && o.w[i]) { k.style.width = o.w[i] + 'px'; k.style.padding = '0'; }
      h('i', 'hl', k); k.appendChild(h('span', '', k, esc(t)));
      k.dataset.name = '记号 ' + t;
      return k;
    });
    return { el, tiles };
  };

  // ── 单块牌：放在画布任意位置的一块记号牌（绝对定位）。o: { fs, cls, name } ──
  //   .tile 类本身是相对定位（排在 .row 里用）；直接放在画布上要用这个部件，否则会顺着文档流往下叠。
  P.tile = (parent, x, y, w, hh, html, o = {}) => {
    const e = h('div', 'tile' + (o.cls ? ' ' + o.cls : ''), parent, html); px(e, x, y, w, hh);
    css(e, { position: 'absolute', padding: '0' }); if (o.fs) e.style.fontSize = o.fs + 'px';
    e.dataset.name = o.name || '牌';
    return e;
  };

  // ── 把一条代码条「切开」成一排记号牌：条淡出，牌从每个记号原来的位置展开到位 ──
  // strip、tiles 是 P.strip 与 P.tiles 的返回值，两者的 y 相同。
  P.cut = (strip, tiles, t, o = {}) => {
    const d = o.d || 0.7;
    tiles.tiles.forEach((tile, i) => {
      const s = tile.querySelector('span'), k = strip.toks[i];
      const dx = strip.el.offsetLeft + k.offsetLeft - (tiles.el.offsetLeft + tile.offsetLeft + s.offsetLeft);
      const dy = strip.el.offsetTop + k.offsetTop - (tiles.el.offsetTop + tile.offsetTop + s.offsetTop);
      fromTo(tile, t, { autoAlpha: 0, x: dx, y: dy }, { autoAlpha: 1, x: 0, y: 0, duration: d, ease: 'power3.inOut' });
    });
    to(strip.el, t, { autoAlpha: 0, duration: d * 0.45, ease: 'power1.in' });
  };

  // ── 空格标记的高亮框：圈出记号牌左侧的那一小片（前面有没有空格）──
  // row 是 P.tiles 的返回值，i 是第几张牌；t0 亮起，t1 退回（不给 t1 就一直亮着）
  P.flagHl = (row, i, t0, t1, o = {}) => {
    const k = row.tiles[i], e = h('i', 'flaghl', row.el);
    px(e, k.offsetLeft - 34, 0, 30, k.offsetHeight); e.dataset.name = '空格标记';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: o.d || 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: o.out || 0.35, ease: 'power2.in' });
    return e;
  };

  // ── 多行代码块 ──
  // text 里用 [[kw]] 标关键字（深青加粗），[[cm]]…[[/cm]] 标注释。o: { fs, w, cls }
  P.code = (parent, x, y, text, o = {}) => {
    const e = h('div', 'code' + (o.cls ? ' ' + o.cls : ''), parent); px(e, x, y, o.w);
    if (o.fs) e.style.fontSize = o.fs + 'px';
    e.innerHTML = esc(text).replace(/\[\[kw\]\]([\s\S]*?)\[\[\/kw\]\]/g, '<span class="kw">$1</span>').replace(/\[\[cm\]\]([\s\S]*?)\[\[\/cm\]\]/g, '<span class="cm">$1</span>');
    e.dataset.name = '代码块';
    return e;
  };

  // ── 逐行的代码块：与 P.code 同样的样子，但每一行是一个元素，可以单独垫高亮 ──
  // lines 的每一项：字符串，或 [文本, 类名]（如 ['private ASTNode …', 'cd'] 让注释块里的一行代码用代码色）
  // 返回 { el, rows: [每一行的 div], tx: [每一行的文字 span] }。o: { fs, w, cls }
  P.lines = (parent, x, y, lines, o = {}) => {
    const e = h('div', 'code' + (o.cls ? ' ' + o.cls : ''), parent); px(e, x, y, o.w);
    if (o.fs) e.style.fontSize = o.fs + 'px';
    const rows = [], tx = [];
    for (const it of lines) {
      const ln = Array.isArray(it) ? it[0] : it, cls = Array.isArray(it) ? it[1] : '';
      const r = h('div', 'ln' + (cls ? ' ' + cls : ''), e);
      tx.push(h('span', 'tx', r, esc(ln).replace(/(^|\s)(\/\/ .*)$/, '$1<span class="cm">$2</span>')));
      rows.push(r);
    }
    e.dataset.name = '代码块';
    return { el: e, rows, tx };
  };

  // ── 代码行的高亮底色：垫在某一行的整行或一段文字后面 ──
  // block 是 P.lines 的返回值；i 是第几行；span 是 [起, 止] 的字符下标（不给就是整行）；t0 亮起，t1 退回（不给就一直亮着）
  // o.j：连同下面几行一起框（到第 j 行为止）；o.cls：'ol' 描边、'lt' 淡底
  // 底色是行的兄弟元素并带 data-name：检查工具把带字的行当成一个整体，看不见行里面的变化
  P.mark = (block, i, span, t0, t1, o = {}) => {
    const j = o.j != null ? o.j : i, ln = block.rows[i], tx = block.tx[i], txt = tx.textContent;
    const cw = tx.offsetWidth / Math.max(1, txt.length);
    const top = ln.offsetTop, hh = block.rows[j].offsetTop + block.rows[j].offsetHeight - top;
    const e = h('i', 'mk' + (o.cls ? ' ' + o.cls : ''), block.el);
    if (span) px(e, tx.offsetLeft + span[0] * cw, top, (span[1] - span[0]) * cw, hh);
    else px(e, 0, top, block.el.clientWidth, hh);   // 整行：从代码块左缘到右缘。行的 offsetWidth 只是内容盒的宽，底色从左缘起算，右缘会短一个左留白、切在字上
    e.dataset.name = '高亮';
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: o.d || 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: o.out || 0.35, ease: 'power2.in' });
    return e;
  };

  // ── 术语卡：带描边的术语名 + 一句定义（术语注解用它）──
  // 返回 { el, t, d }。o.gloss 记下这个术语
  P.def = (parent, x, y, w, term, html, o = {}) => {
    const e = h('div', 'def', parent); px(e, x, y, w);
    const t = h('div', 't', e, esc(term)), d = h('div', 'd', e, html);
    if (o.gloss) e.dataset.gloss = o.gloss;
    e.dataset.name = '术语卡 ' + term;
    return { el: e, t, d };
  };

  // ── 指针：指着当前记号的小三角（尖朝下）──
  P.ptr = (parent, x, y) => { const e = h('i', 'ptr', parent); px(e, x, y); e.dataset.name = '指针'; return e; };

  // ── 优先级小梯子的一级：等宽的名字；用 keyed(r.el).at(t, { cls: 'rung on' }) 点亮 ──
  P.rung = (parent, x, y, name, w = 280, hh = 80) => {
    const e = h('div', 'rung', parent); px(e, x, y, w, hh);
    h('span', '', e, esc(name)); e.dataset.name = '梯级 ' + name;
    return { el: e };
  };

  // ── 比较行：门槛 < 下一个记号的优先级 ──
  P.cmp = (parent, x, y, text) => { const e = h('div', 'cmp', parent, esc(text)); px(e, x, y); return e; };

  // ── 终端板：官网终端的配色，里面是真实的运行输出 ──
  // lines 的每一项：字符串，或 { t: 文本, cls: 'big' | 'dim' | 'err' }。o: { fs, w（给了就折行）, cls }
  // 返回 { el, rows: [每一行] }；一行输出用 appear(row, t) 瞬间打出。
  P.term = (parent, x, y, lines, o = {}) => {
    const el = h('div', 'term' + (o.w ? ' wrap' : '') + (o.cls ? ' ' + o.cls : ''), parent); px(el, x, y, o.w);
    if (o.fs) el.style.fontSize = o.fs + 'px';
    const rows = lines.map((ln) => {
      const it = typeof ln === 'object' ? ln : { t: ln };
      const r = h('div', it.cls || '', el, it.html != null ? it.html : esc(it.t));
      if (it.t) r.dataset.name = '输出 ' + it.t;
      return r;
    });
    el.dataset.name = '终端';
    return { el, rows };
  };

  // ── 指令条：32 格，左起 8 格是操作类型（绿框），其余 24 格是操作数；实心是 1 ──
  // addr 是地址（如 '0000'），hex 是 8 位十六进制，mnem 是反汇编写法：'GLOADV  r1, g0' 或 ['', 'GLOADV', '  r1, g0', '']（下标为奇数的部分加粗）
  P.bar = (parent, x, y, addr, hex, mnem, o = {}) => {
    const el = h('div', 'bar' + (o.cls ? ' ' + o.cls : ''), parent); px(el, x, y);
    h('span', 'addr', el, esc(addr));
    const bits = h('span', 'bits', el);
    for (let i = 0; i < 32; i++) {
      const bit = (parseInt(hex[i >> 2], 16) >> (3 - (i & 3))) & 1;
      h('i', 'c' + (i < 8 ? ' op' : '') + (bit ? ' one' : '') + (i === 7 ? ' last8' : ''), bits);
    }
    const mn = h('span', 'mn', el);
    const parts = typeof mnem === 'string' ? [mnem] : mnem;
    parts.forEach((part, i) => { if (i % 2) h('b', '', mn, esc(part)); else mn.appendChild(document.createTextNode(part)); });
    el.dataset.name = '指令 ' + addr + ' ' + parts.join('');
    return { el, bits, mn };
  };

  // ── 寄存器架：cells 是 [[名字, 值, 宽度?], …]；返回 { el, cells: [{ el, r, v }] } ──
  // 改某个格子的值：keyed(cell.v).at(t, { html: '42' })
  P.rack = (parent, x, y, cells, o = {}) => {
    const el = h('div', 'rack' + (o.cls ? ' ' + o.cls : ''), parent); px(el, x, y);
    const out = cells.map((c) => {
      const x = h('div', 'cell', el); if (c[2]) x.style.width = c[2] + 'px';
      h('i', 'hl', x);
      const r = h('div', 'r', x, esc(c[0])), v = h('div', 'v', x, esc(c[1]));
      x.dataset.name = '寄存器 ' + c[0];
      return { el: x, r, v };
    });
    el.dataset.name = '寄存器架';
    return { el, cells: out };
  };

  // ── 开关：只对语句最外层的表达式打开。P.swFlip(sw, t) 把它拨到另一边 ──
  P.sw = (parent, x, y, on) => {
    const el = h('div', 'sw', parent); px(el, x, y);
    const face = h('i', 'sw-on', el), knob = h('i', 'knob', el);
    face.style.opacity = on ? 1 : 0; knob.style.left = (on ? 87 : 7) + 'px';
    el.dataset.name = '开关';
    return el;
  };
  P.swFlip = (el, t, o = {}) => {
    const d = o.d || 0.45, on = el.querySelector('.sw-on').style.opacity === '0';     // 现在是关的 → 打开
    fromTo(el.querySelector('.sw-on'), t, { opacity: on ? 0 : 1 }, { opacity: on ? 1 : 0, duration: d, ease: 'power2.inOut' });
    fromTo(el.querySelector('.knob'), t, { left: on ? 7 : 87 }, { left: on ? 87 : 7, duration: d, ease: 'power3.inOut' });
  };

  // ── 括线与标签 ──
  // brk：x、y 是左上角，w 是宽度；'up' 在上面（开口朝下），缺省在下面（开口朝上）；'acc' 用橙色
  P.brk = (parent, x, y, w, cls) => { const e = h('div', 'brk' + (cls ? ' ' + cls : ''), parent); px(e, x, y, w); return e; };
  // lab：x 是左端；align 为 'c' 时 x 是中心。cls: 'acc'（橙底标签）、'plain'（墨色字）、'mute'、'big'
  P.lab = (parent, x, y, text, cls, align) => {
    const e = h('div', 'lab' + (cls ? ' ' + cls : ''), parent, text); px(e, x, y);
    if (align === 'c') e.style.left = (x - e.offsetWidth / 2) + 'px';
    return e;
  };

  // ── 箭头：从 (x, y) 向右长 w，或向下长 h；用 to(el, t, { width }) / { height } 让它长出来 ──
  P.harrow = (parent, x, y, w, cls) => { const e = h('div', 'harrow' + (cls ? ' ' + cls : ''), parent); px(e, x, y, w); return e; };
  P.varrow = (parent, x, y, hh, cls) => { const e = h('div', 'varrow' + (cls ? ' ' + cls : ''), parent); px(e, x, y, null, hh); return e; };

  // ── 语法树节点：白底记号牌；'op' 深青底（运算符），'fn' 绿底（函数） ──
  P.node = (parent, x, y, text, cls) => {
    const e = h('div', 'node' + (cls ? ' ' + cls : ''), parent); px(e, x, y);
    h('i', 'hl', e); e.appendChild(h('span', '', e, esc(text)));
    e.dataset.name = '节点 ' + text;
    return e;
  };

  // ── 注解：补旁白没说的，指画面上哪一块。o.gloss 是文案里用星号标出的术语（data-gloss） ──
  P.note = (parent, x, y, html, o = {}) => {
    const e = h('div', 'note' + (o.cls ? ' ' + o.cls : ''), parent, html); px(e, x, y, o.w);
    if (o.gloss) e.dataset.gloss = o.gloss;
    return e;
  };

  // ── 行内代码片（返回 HTML 字符串，用在 note / lab 的文本里） ──
  P.chip = (t, dark) => '<span class="chip' + (dark ? ' d' : '') + '">' + esc(t) + '</span>';
  P.kw = (t) => '<span class="chip">' + esc(t) + '</span>';

  // ── 龙猫：官网标志 ──
  P.minnie = (parent, x, y, size) => {
    const i = h('img', 'minnie', parent); px(i, x, y, size, size);
    window.PENDING = window.PENDING || [];
    window.PENDING.push(new Promise((res) => { i.onload = res; i.onerror = res; }));
    i.src = 'design/minnie.png'; i.dataset.name = '龙猫';
    return i;
  };

  // ── 高亮：t0 亮起，t1 退回（不给 t1 就一直亮着） ──
  // el 可以是记号牌、空格格、代码条、指令条、寄存器格、节点、终端板。每次调用都新建一个高亮框：
  // 同一个框上叠两段 fromTo，倒着跳到某一刻时后一段的起始状态会盖掉前一段，画面就取决于播放历史（NONDET）。
  P.hl = (el, t0, t1, o = {}) => {
    const e = h('i', 'hl', el); e.dataset.name = '高亮';      // 起名：检查工具靠 data-name 看见高亮框的显隐
    fromTo(e, t0, { opacity: 0 }, { opacity: 1, duration: o.d || 0.25, ease: 'power2.out' });
    if (t1 != null) to(e, t1, { opacity: 0, duration: o.out || 0.35, ease: 'power2.in' });
    return el;
  };

  // ── 退淡与恢复：暂时不讲的部分退到 a 的不透明度 ──
  P.dim = (el, t, a = 0.4, d = 0.35) => to(el, t, { opacity: a, duration: d, ease: 'power2.inOut' });
  P.undim = (el, t, d = 0.35) => to(el, t, { opacity: 1, duration: d, ease: 'power2.inOut' });

  // ── 步骤条：四步流水线（切成记号 → 排成树 → 编成指令 → 执行指令），当前这一步高亮 ──
  // 返回 { el, steps: [四个元素] }。P.crumbAt(cr, i, t) 在 t 时刻把第 i 步（从 0 起）设为当前；可以多次调用换步
  P.crumbs = (parent, x, y, names) => {
    const el = h('div', 'crumbs', parent); px(el, x, y);
    const steps = (names || ['切成记号', '排成树', '编成指令', '执行指令']).map((n, i) => {
      if (i) h('i', 'ar', el);
      return h('span', 'cb', el, esc(n));
    });
    el.dataset.name = '步骤条';
    return { el, steps };
  };
  P.crumbAt = (cr, i, t) => { cr.steps.forEach((s, k) => keyed(s).at(t, { cls: k === i ? 'cb on' : 'cb' })); };

  // ── 图例：记号牌左侧的小片表示它前面有没有空格 ──
  P.legend = (parent, x, y) => {
    const e = h('div', 'legend', parent, '<i class="on"></i>前面有空格<span style="width:22px"></span><i class="off"></i>前面没有空格'); px(e, x, y);
    return e;
  };

  // ── 标签片：带描边的名字（文件名、记号类型）；cls 可加 'mono' ──
  P.tag = (parent, x, y, text, cls) => { const e = h('div', 'tag' + (cls ? ' ' + cls : ''), parent, esc(text)); px(e, x, y); return e; };

  // ── 比较条：trackW 是参照条的长度，fillW 是要比较的那一条；用 fromTo(fill, t, { width: 0 }, { width: fillW }) 让它长出来 ──
  // 返回 { el, fill, val }；val 是右端的数值，默认在 fillW + 18 处
  P.meter = (parent, x, y, trackW, fillW, val) => {
    const el = h('div', 'meter', parent); px(el, x, y, trackW);
    h('i', 'track', el);
    const fill = h('i', 'fill', el); fill.style.width = fillW + 'px';
    const v = h('span', 'val', el, esc(val)); v.style.left = (fillW + 18) + 'px';
    el.dataset.name = '比较条 ' + val;
    return { el, fill, val: v };
  };

  // ── 在一排记号牌（或代码条）的第 a 到第 b 个下面画一条括线，挂一个标签 ──
  // row 是 P.tiles / P.strip 的返回值；y 是括线的上沿；o: { cls 括线的类（'acc' 橙色、'up' 在上面）, tcls 标签的类, pad 左右各收多少 }
  // 返回 { brk, lab }（没给文字就没有 lab）
  P.under = (parent, row, y, a, b, text, o = {}) => {
    const els = row.tiles || row.toks;
    const A = els[a], B = els[b], pad = o.pad || 0;
    const L = row.el.offsetLeft + A.offsetLeft + pad, R = row.el.offsetLeft + B.offsetLeft + B.offsetWidth - pad;
    const brk = P.brk(parent, L, y, R - L, o.cls);
    const lab = text ? P.lab(parent, (L + R) / 2, y + 24, text, o.tcls, 'c') : null;
    return { brk, lab };
  };

  // ── 成组收起：按名单把元素淡出（已经收起的不要再收） ──
  P.out = (els, t, o = {}) => { els.forEach((e, i) => { if (e) hide(e, t + i * (o.stagger || 0.06), { y: o.y != null ? o.y : 0, d: o.d || 0.4 }); }); };

  // ── 成块步骤：整组翻成深色、整组出现 ──
  // 像素静止检查量的是相邻两帧的整帧平均差（−48 dB，约 4‰）：小字、细线、单块小牌的变化量不出来，
  // 任意 2.5 秒内要有一块够大的深色区域出现、消失或换位（实测数据见 out/w/REWORK.md）。
  //
  // P.on(目标, t0, t1, o)：把一组元素同时翻成「点亮」的样子（缺省深青底白字），给了 t1 就在 t1 同时退回。
  //   目标：元素或元素数组。o: { d 入场秒（缺省 0.2）, out 退场秒（缺省 0.25）,
  //   cls: 'k-lit'（深色元素上翻成浅底绿字）| 'k-term'（翻成终端的深绿）| 'k-err'（翻成暗红） }
  //   cls 只在这一段生效的时候才在元素上（同一个元素先后用不同样式点亮时互不干扰）。
  //   亮多少由帧函数按 t 直接算出，写进元素的 --k；同一个元素可以点亮多次，任意时刻的画面只由 t 决定。
  //   哪些部件会跟着 --k 变色，见 css/style.css 里带 --k 的规则；自己写的元素要加一条这样的规则。
  //   实测（960×540 预览、裁掉字幕条）：浅色牌翻成深青，整块的变化量约 1.74e-4‰ × 面积（1080p 平方像素）；
  //   0.2 秒的翻动里第一帧就占四成多。所以一步要量得出来，得满足两条：
  //     · 整组同时翻（错开进场时峰值只相当于最大那一块的变化量，5 张 110px 的牌错开只有 2–3‰）；
  //     · 同时翻的面积至少约 9 万平方像素（2 块 360×140 的牌，或一块 600×150 的板）。
  //   退色也用快起慢收的曲线：慢起的退色会把变化摊到十几帧里，每一帧都不到阈值。
  const onFrame = (el) => {
    F((t) => {
      let k = 0;
      for (const p of el._on) {
        if (t <= p.t0) continue;
        const a = Math.min(1, (t - p.t0) / p.d);
        const b = p.t1 == null || t < p.t1 ? 0 : Math.min(1, (t - p.t1) / p.out);
        const v = Math.min(ease.out3(a), 1 - ease.out3(b));
        if (v > k) k = v;
      }
      el.style.setProperty('--k', k.toFixed(3));
      // 点亮样式：只要有一段用它的正在生效，这个类就在（同一个类先后用两段时，后一段不会把前一段的类摘掉）
      if (el._clsN !== el._on.length) { el._cls = [...new Set(el._on.map((p) => p.cls).filter(Boolean))]; el._clsN = el._on.length; }
      for (const c of el._cls) el.classList.toggle(c, el._on.some((p) => p.cls === c && t > p.t0 && (p.t1 == null || t < p.t1 + p.out)));
    });
  };
  P.on = (target, t0, t1, o = {}) => {
    for (const el of Array.isArray(target) ? target : [target]) {
      if (!el._on) { el._on = []; onFrame(el); }
      const z = t1 == null ? null : t1;
      // 紧接着上一段（上一段刚退、这一段就亮，样式也相同）：并成一段，中间不闪一下
      const prev = el._on.find((p) => p.t1 != null && Math.abs(p.t1 - t0) < 1e-6 && (p.cls || '') === (o.cls || ''));
      if (prev) prev.t1 = z;
      else el._on.push({ t0, t1: z, d: o.d || 0.2, out: o.out || 0.25, cls: o.cls || '' });
    }
    return target;
  };

  // P.hot(目标, t, o)：整组元素「热着进场」——元素出现的同时先翻成深色，停 hold 秒后退回浅色。
  //   o: { d 入场秒（缺省 0.2）, hold 深色停留秒（缺省 0.3）, out 退色秒（缺省 0.25）, stagger 逐个错开秒（缺省 0）, y 入场位移（缺省 0）, cls }
  //   整组同时进场才量得出来：stagger 只用于每一块都很大的组（单块 ≥ 约 5 万平方像素）。
  P.hot = (target, t, o = {}) => {
    const els = Array.isArray(target) ? target : [target];
    els.forEach((el, i) => {
      const tt = t + i * (o.stagger || 0);
      show(el, tt, { d: o.d || 0.2, y: o.y || 0, x: o.x || 0 });
      P.on(el, tt, tt + (o.hold != null ? o.hold : 0.3), { d: o.d || 0.2, out: o.out || 0.25, cls: o.cls });
    });
    return target;
  };

  // P.in(目标, t, o)：成组淡入，元素出现时就是它本来的浅色，不翻色。o: { d 入场秒（缺省 0.25）, stagger 逐个错开秒（缺省 0）, y, x }
  //   「讲到时点亮」在之后用 P.on(目标, t0, t1)：从 t0 起整组翻成深色并保持到 t1（t1 是这句话说完或下一件事开始的时刻）。
  //   不要用 P.hot：出现时翻一下深色、0.3 秒后退回，观众看到的是闪。
  P.in = (target, t, o = {}) => {
    (Array.isArray(target) ? target : [target]).forEach((el, i) => show(el, t + i * (o.stagger || 0), { d: o.d || 0.25, y: o.y || 0, x: o.x || 0 }));
    return target;
  };

  // P.plate(父, x, y, w, h, cls)：一块底板，垫在一组元素下面；用 show(e, t, { d: 0.25, y: 0 }) / hide(e, t) 控制出现与收起。
  //   cls: 'term'（终端的深绿）、'paper'（白纸）。板子建好时不可见。
  P.plate = (parent, x, y, w, hh, cls) => {
    const e = h('div', 'plate' + (cls ? ' ' + cls : ''), parent); px(e, x, y, w, hh);
    e.style.opacity = '0'; e.style.visibility = 'hidden'; e.dataset.name = '底板';
    return e;
  };

  // P.span(元素, [[出现, 收起], …], o)：一块底板按时间段出现、收起，可以出现多次（收起的时间不给就一直留着）。
  //   出现与收起各用 o.d 秒（缺省 0.25），快起慢收；画面只由 t 决定。
  //   同一块板不要既用 show/hide 又用它，也不要用 show 两次（倒着跳时后一次 show 的起始状态会盖掉前一次）。
  P.span = (el, spans, o = {}) => {
    const d = o.d || 0.25;
    F((t) => {
      let a = 0;
      for (const [t0, t1] of spans) {
        if (t < t0) continue;
        const up = ease.out3(Math.min(1, (t - t0) / d));
        const dn = t1 == null ? 0 : ease.out3(Math.min(1, Math.max(0, (t - t1) / d)));
        a = Math.max(a, Math.min(up, 1 - dn));
      }
      el.style.opacity = a.toFixed(3);
      el.style.visibility = a > 0 ? 'visible' : 'hidden';
    });
    return el;
  };

  // ── 流水线的一步：一块大牌子，讲到它时整块翻成深青（P.on）──
  P.step = (parent, x, y, w, hh, name) => { const e = h('div', 'step', parent, esc(name)); px(e, x, y, w, hh); e.dataset.name = '步骤 ' + name; return e; };

  // ── 术语释义板：深青底白字的一块板，术语第一次出现时整块出现（量得出来的成块步骤）──
  // 返回 { el, t, d, extra }：extra 是板里留给附加内容（文件名、代码片）的一行。o.gloss 记下术语（data-gloss）；o.cls 同 P.plate
  P.defPlate = (parent, x, y, w, hh, term, html, o = {}) => {
    const el = P.plate(parent, x, y, w, hh, o.cls);
    const box = h('div', 'dp', el);
    const t = h('div', 't', box, esc(term)), d = h('div', 'd', box, html), extra = h('div', 'x', box);
    if (o.gloss) el.dataset.gloss = o.gloss;
    el.dataset.name = '释义板 ' + term;
    return { el, t, d, extra };
  };

  // ── 课堂（r3）：墙面、地面、一排黑板；镜头一站一块黑板 ──
  // 场景开头四行：
  //   const world = P.classroom(root, 2);                 // 两站：左右各多一块空黑板（走来的路与要去的路）
  //   const cam = makeCamera(world);                      // 镜头（场景文件里必须字面写出 makeCamera(）
  //   const { X, go } = P.classroomCam(cam, s, 2);        // 进场、出场横移；go(t, k, d) 换到第 k 站
  //   const st0 = P.station(h('div', 'cl-stage', world), 0), st1 = P.station(h('div', 'cl-stage', world), 1);
  // 镜头第 k 站停在世界坐标 X(k) = 2880 + 1920k（y 恒为 540，不缩放），所以 stage 里用屏幕坐标摆内容。
  // 两场交界处看到的都是同一种画面（两块空黑板中间的墙缝），硬切看不出来。
  // 吉祥物：全场一只，放在常驻层（window.M）。每场结束前调用 P.home(s) 让它回到 x=960，
  // P.classroomCam 会让它在进场、出场横移时原地走，下一场就从 x=960 接着走。
  P.classroom = (root, n = 1) => {
    const W = 1920 * (n + 2);
    const world = h('div', 'world cl-world', root); world.style.width = W + 'px';
    const wall = h('div', 'cl-wall', world); wall.style.width = W + 'px';
    const floor = h('div', 'cl-floor', world); floor.style.width = W + 'px';
    const faces = [];
    for (let j = 0; j < n + 2; j++) {
      const b = h('div', 'cl-board', world); px(b, 60 + 1920 * j, 132, 1800, 526);
      faces.push(h('div', 'cl-face', b)); h('div', 'cl-tray', b);
    }
    world._faces = faces;                      // 第 k 站的板面是 faces[k + 1]
    return world;
  };
  // 站：把 stage 挂进第 k 块黑板的板面里（板面是板书的底：检查工具把「字压在底上」当正常，板擦擦过的地方不再算压盖），
  // 再挪到它在世界里的原位置（屏幕坐标 0..1920 × 0..1080，镜头第 k 站正对着它）。
  P.station = (stage, k) => {
    const world = stage.parentElement, face = world._faces && world._faces[k + 1];
    if (face) {
      const board = face.parentElement;
      face.appendChild(stage);
      stage.style.left = (1920 * (k + 1) - board.offsetLeft - face.offsetLeft) + 'px';
      stage.style.top = (-board.offsetTop - face.offsetTop) + 'px';
    } else stage.style.left = (1920 * (k + 1)) + 'px';
    return stage;
  };
  // o: { enter: false 不做进场横移（镜头从第一帧起就停在第一站，开场用）, exit: false 不做出场横移（最后一场用） }
  P.classroomCam = (cam, s, n = 1, o = {}) => {
    const X = (k) => 2880 + 1920 * k, st = cam.st;
    const seg = (t, a, b, d, e) => tl.fromTo(st, { x: a, y: 540, z: 1, r: 0 }, { x: b, y: 540, z: 1, r: 0, duration: d, ease: e, immediateRender: true }, t);
    if (o.enter !== false) { seg(s.start, X(0) - 960, X(0), 1, 'power2.out'); sfx('whoosh', s.start, { g: 0.45 }); if (window.M) window.M.walk(s.start, 1, 1); }
    else seg(s.start, X(0), X(0), 0.01, 'none');
    if (o.exit !== false) { seg(s.end - 1, X(n - 1), X(n - 1) + 960, 1, 'power2.in'); sfx('whoosh', s.end - 1, { g: 0.45 }); if (window.M) window.M.walk(s.end - 1, 1, 1); }
    const go = (t, k, d = 1.6) => { seg(t, X(k - 1), X(k), d, 'power2.inOut'); sfx('whoosh', t, { g: 0.6 }); if (window.M) window.M.walk(t, d, 1); };
    return { X, go };
  };
  // 吉祥物回位：收教鞭、放下手、走回 x（缺省 960）。每场结束前调用，下一场从 x=960 接着走
  P.home = (s, x = 960) => {
    const M = window.M, t = s.end - 1.5;
    if (!M) return;
    M.unpoint(t, { d: 0.25 }); M.pose(t, 'rest', { d: 0.3 }); M.face(t + 0.1, 'normal');
    M.move(t + 0.1, x, 955, { d: 0.9 });
  };

  // 章节牌：挂在黑板上方墙面的一块牌子，落下时带一声 thud
  P.plaque = (parent, chap, t) => {
    const e = h('div', 'plaque', parent, '<span class="num">' + esc(chap[0]) + '</span><span class="ttl">' + esc(chap[1]) + '</span>');
    px(e, 78, 36);
    fromTo(e, { autoAlpha: 0, y: -110 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'bounce.out', immediateRender: true }, t);
    sfx('thud', t + 0.18, { g: 0.6 });
    return e;
  };
  // 快进：0.14 秒内出现（像素静止检查量得出），用于小元素；带一声 pop
  P.pop = (e, t, o = {}) => {
    tl.fromTo(e, { autoAlpha: 0, scale: o.s || 1.12 }, { autoAlpha: 1, scale: 1, duration: o.d || 0.14, ease: 'power2.out', immediateRender: true }, t);
    if (o.sfx !== false) sfx('pop', t, { g: o.g != null ? o.g : 0.5 });
    return e;
  };
  // 粉笔字：直接写在黑板上的字。cls: 'g' 绿、'o' 橙、'sm' 小、'mono' 等宽
  P.chalk = (parent, x, y, html, cls) => { const e = h('div', 'chalk' + (cls ? ' ' + cls : ''), parent, html); px(e, x, y); return e; };
  // 粉笔框：cls: 'acc' 橙色、'dash' 虚线
  P.box = (parent, x, y, w, hh, cls) => { const e = h('div', 'cbox' + (cls ? ' ' + cls : ''), parent); px(e, x, y, w, hh); return e; };

  // 真实素材的纸片：按原图像素裁切后铺进 (w × h) 的框里，下沿写出处
  // o: { src, size: [原图宽, 原图高], crop: [sx, sy, sw, sh], credit, rot, contain }
  P.card = (parent, x, y, w, hh, o) => {
    const e = h('div', 'card', parent); px(e, x, y, w, hh);
    const inn = h('div', 'card-in', e); if (o.rot) inn.style.setProperty('--rot', o.rot + 'deg');
    const ih = hh - 42, k = (o.contain ? Math.min : Math.max)(w / o.crop[2], ih / o.crop[3]);
    const im = h('div', 'card-img', inn); im.style.height = ih + 'px';
    im.style.backgroundImage = 'url(' + o.src + ')';
    im.style.backgroundSize = (o.size[0] * k).toFixed(1) + 'px ' + (o.size[1] * k).toFixed(1) + 'px';
    im.style.backgroundPosition = (-o.crop[0] * k).toFixed(1) + 'px ' + (-o.crop[1] * k).toFixed(1) + 'px';
    h('div', 'src', inn, esc(o.credit || ''));
    h('i', 'pin', e);
    const pre = new Image(); window.PENDING = window.PENDING || [];
    window.PENDING.push(new Promise((res) => { pre.onload = res; pre.onerror = res; })); pre.src = o.src;
    e.dataset.name = '素材 ' + (o.credit || o.src);
    return e;
  };

  // 板擦：从右向左扫过，把 stage 里的内容擦掉（裁剪跟着板擦走），扫完黑板是空的
  P.erase = (stage, t, d = 0.9) => {
    const er = h('div', 'eraser', stage);
    const st = { x: 1842 };
    tl.fromTo(st, { x: 2012 }, { x: 0, duration: d, ease: 'power2.inOut', immediateRender: true }, t);
    tl.fromTo(er, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, immediateRender: true }, t - 0.08);
    tl.set(er, { autoAlpha: 0 }, t + d);
    tl.set(stage, { autoAlpha: 0 }, t + d);
    sfx('whoosh', t, { g: 0.5 });
    F(() => {
      const x = st.x;
      er.style.transform = 'translate(' + (x - 170).toFixed(1) + 'px,' + (156 + 8 * Math.sin(x / 90)).toFixed(1) + 'px)';   // 板擦的右缘就是擦除线
      stage.style.clipPath = 'inset(-60px ' + Math.max(0, 1920 - x).toFixed(1) + 'px -60px -60px)';
    });
    return er;
  };

  window.P = P;
})();
