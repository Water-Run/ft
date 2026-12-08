// 本片共用的部件。颜色与图形的语义写在 src/css/style.css 开头；位置一律用 px() 写死像素，动作只通过引擎的登记函数。
// 版面约定：左上角（y < 150）是常驻的标志与章节，右上角（x > 1560, y < 170）是源码小地图，底部 y ≥ 968 是字幕条；
// 内容排在这三块之外。镜头画布用 stage() 建；多数章节不需要移动镜头，画面靠内容自己的变化推进。
const SAFE = { l: 120, r: 1800, t: 170, b: 950 };
const NAVY = '#000080', INK = '#000000', RED = '#FF0000', RULE = '#CCCCCC', ORBIT = '#808080', DIM = '#5A5A5A', PAGE = '#FFFFFF', SHEET = '#F8F8F8';
// 压淡的稳态不透明度，全片统一：压淡后的字仍须 ≥4.5:1 —— navy 压白 7.47:1、ink 压白 8.86:1、白字压深蓝 7.47:1；
// 次要文字的灰 #5A5A5A 压淡后只有 3.46:1，由下面的 dimPass() 逐帧把字色反算得更深，使它压淡后合成出来的颜色仍等于 #5A5A5A。
const DIMT = 0.71;
// 高亮条的闸门：宿主（自己与祖先）的累计不透明度达到这个值才亮条 —— 条永远是实心深蓝，被压淡的元素不亮条。
const BARGATE = 0.99;

// 镜头画布
function stage(root) { const world = h('div', 'world', root); return { world, cam: makeCamera(world) }; }

// 文字：txt(父, x, y, html, 类名)
const txt = (parent, x, y, html, cls = '') => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };

// lua.org 小节标题前的菱形标记：画成 SVG（字体里没有这个符号，也不依赖系统字体）
function mark(parent, size = 36, color = NAVY) {
  const s = svg('svg', { class: 'mark', width: size, height: size, viewBox: '0 0 40 40' }, parent);
  svg('path', { d: 'M20 1.5 L38.5 20 L20 38.5 L1.5 20 Z', fill: color }, s);
  svg('path', { d: 'M11.5 11.5 L28.5 28.5 M28.5 11.5 L11.5 28.5', stroke: PAGE, 'stroke-width': 3, fill: 'none' }, s);
  return s;
}
// 小节标题：菱形标记 + 蓝色常规字重的标题。h2(父, x, y, 文字, { size })
function h2(parent, x, y, text, o = {}) {
  const e = h('div', 'abs h2', parent); px(e, x, y);
  const size = o.size || 56;
  e.style.fontSize = size + 'px';
  mark(e, Math.round(size * 0.62));
  h('span', '', e, text);
  return e;
}

// 高亮：给元素垫一层实心深蓝的底（「此刻正在讲」）。hl(元素, 起, 止)；第四个参数（{ d, out }）已不再使用，保留只为兼容旧调用。
// 元素须是定位元素（.abs / .row / .cell / .disc / .out），文字由各部件包成定位的 span 压在底上。
// 条与文字反白（.hlon，见 style.css）必须同帧切换：条自己淡入淡出的半路会出现「白字压半透明深蓝」（2~4:1）
// 或「深蓝字压正在退的深蓝带」（同色压同色），两种都不合格。所以条整块出现、整块消失，不再淡变。
// 宿主（自己与祖先）的累计不透明度不到 BARGATE 时先不亮带：条必须实心，宿主被压淡时不亮条。
// 同一元素多次高亮取各时间窗的并集；状态只由 t 决定（引擎先 seek 时间线再跑 F()，这里读到的是当帧的不透明度）。
// 浅紫（--hl）留给「已经讲过 / 相关的一处」，不再表示「此刻正在讲」：预览的像素静止门槛只认大面积的深色变化。
// 读入线：任何高亮条都能接（.bar，或 parse 那样直接把底色换成深蓝的元素）。
// 条亮着的那一帧调用 pgLine(条, t, 起, 止)，条不亮时调用 pgOff(条)。
// 线是条底边一条 3px 的白线，随高亮窗单调地从左推到右 —— 不循环、不回头，
// 让「此刻正在讲」的那一处一直在动（画面不再是纯静态）。状态只由 t 决定。
// 有限窗：线性推到满，正好在窗尾走完；无限窗：指数逼近，永不走完也不跳回。
function pgOf(b) {
  let pg = b._pg;
  if (!pg || pg.parentNode !== b) { pg = h('i', 'pg', b); b._pg = pg; }
  return pg;
}
function pgLine(b, t, a, c) {
  const pg = pgOf(b);
  const p = c === Infinity ? 1 - Math.exp(-(t - a) / 6) : Math.max(0, Math.min(1, (t - a) / Math.max(0.2, c - a)));
  const tr = 'scaleX(' + p.toFixed(4) + ')';
  if (pg.style.transform !== tr) pg.style.transform = tr;
}
function pgOff(b) {
  const pg = b && b._pg;
  if (pg && pg.style.transform !== 'scaleX(0.0000)') pg.style.transform = 'scaleX(0.0000)';
}
// 高亮：给元素垫一层实心深蓝的底（「此刻正在讲」）。hl(元素, 起, 止)；第四个参数（{ d, out }）已不再使用，保留只为兼容旧调用。
// 元素须是定位元素（.abs / .row / .cell / .disc / .out），文字由各部件包成定位的 span 压在底上。
// 条与文字反白（.hlon，见 style.css）必须同帧切换：条自己淡入淡出的半路会出现「白字压半透明深蓝」（2~4:1）
// 或「深蓝字压正在退的深蓝带」（同色压同色），两种都不合格。所以条整块出现、整块消失，不再淡变。
// 宿主（自己与祖先）的累计不透明度不到 BARGATE 时先不亮带：条必须实心，宿主被压淡时不亮条。
// 同一元素多次高亮取各时间窗的并集；状态只由 t 决定（引擎先 seek 时间线再跑 F()，这里读到的是当帧的不透明度）。
// 浅紫（--hl）留给「已经讲过 / 相关的一处」，不再表示「此刻正在讲」：预览的像素静止门槛只认大面积的深色变化。
function hl(el, t0, t1 = Infinity) {
  if (!el._bar) { el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild); }
  const w = el._barw || (el._barw = []);
  w.push([t0, t1]);
  if (w.length === 1) {
    const b = el._bar;
    const round = el.classList.contains('disc');   // 圆盘的条不接读入线：线会被圆角裁成底部一小段，看着像脏点
    if (!round) pgOf(b);
    F((t) => {
      let on = false, a = 0, c = 0;
      for (const [x, y] of w) if (t >= x && t < y) { on = true; a = x; c = y; break; }
      if (on && effOp(el) < BARGATE) on = false;
      if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
      const ov = on ? '1' : '0';
      if (b.style.opacity !== ov) b.style.opacity = ov;
      if (on && !round) pgLine(b, t, a, c); else pgOff(b);
    });
  }
  return el;
}
// 累计不透明度（自己与祖先相乘）：宿主还没显实时不能亮带。
function effOp(el) {
  let o = 1;
  for (let n = el; n && n.id !== 'stage'; n = n.parentElement) {
    const v = parseFloat(n.style.opacity);
    if (!isNaN(v)) o *= v;
  }
  return o;
}
// 与 hl() 配套：自己画高亮条的场合（条不在 hl() 里）也要给文字所在的元素加 .hlon。bandOn(元素, 起, 止)
// 窗口就是 [起, 止)：文字反白与条同帧，不再留「条亮到一半才反白 / 条退到一半才摘掉」的错位；
// 宿主累计不透明度不到 BARGATE 时先不反白（条必须实心）。同一个元素多次高亮取各时间窗的并集，状态只由 t 决定。
function bandOn(el, t0, t1 = Infinity) {
  const w = el._hlw || (el._hlw = []);
  w.push([t0, t1]);
  if (w.length === 1) F((t) => {
    let on = w.some(([a, b]) => t >= a && t < b);
    if (on && effOp(el) < BARGATE) on = false;
    if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
  });
  return el;
}
// 退淡 / 恢复：dim(元素, 起, 止, 透明度)。同一元素不要再叠别的透明度补间。
function dim(el, t0, t1 = Infinity, a = DIMT) {
  fromTo(el, t0, { opacity: 1 }, { opacity: a, duration: 0.4, ease: 'power1.out' });
  if (t1 !== Infinity) to(el, t1, { opacity: 1, duration: 0.4, ease: 'power1.in' });
  return el;
}
// ── 灰字对比度补偿（帧函数，由 config.js 的 after() 登记）──
// 压淡靠 opacity 把元素连同文字一起调淡：navy / ink / 白字压淡后仍 ≥4.5:1，但次要文字的灰 #5A5A5A 压淡后只剩 3.46:1。
// 这里每帧按「压淡后合成出来的颜色应当等于原来的灰」反算一个更深的字色，写进内联 color：
//   合成色 = 字色 × A + 底色 × (1 − A)，A 是自己与祖先相乘的累计不透明度，底色取渲染后真正看到的底色；
//   于是 字色 = 内部底色 + (原灰 − 渲染底色) / A。白底上压淡后仍是 #5A5A5A（6.90:1），浅紫底上 5.30:1。
// 只写 color，不动 opacity：GSAP 的 to() 在初始化时读内联值作起点，改 opacity 会让后续补间从错误的起点出发。
// 状态只由当帧的 DOM 决定：每帧先把记下的元素还原成场景写的原色再量，场景或 GSAP 改过颜色就放弃记录，
// 所以任意时刻跳播、倒着播，结果都一样。
// 不处理 SVG <text>（用 fill）与伪元素里的文字；底色不够亮（不是白 / 页底灰 / 浅紫）时不补偿，免得把深底上的灰字压得更暗。
const DIMREC = new WeakMap();      // 元素 → { inline: 场景写的原内联色, mine: 本函数写进去的值 }
const DIMSET = new Set();          // 上一帧补偿过的元素（WeakMap 不能遍历，另记一份；每帧还原后清空）
function dimPass() {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const num = (s) => { const m = (s || '').match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const hasText = (el) => { for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; };
  const barLit = (el) => {
    for (const p of [el, el.parentElement]) {
      if (!p) continue;
      for (const c of p.children) if (c.classList && c.classList.contains('bar') && parseFloat(getComputedStyle(c).opacity) > 0.5) return true;
    }
    return false;
  };
  for (const el of DIMSET) {                    // 先还原：上一帧补偿过的元素回到场景写的原色
    const rec = DIMREC.get(el);
    if (!rec) continue;
    if (el.style.color !== rec.mine || el.style.getPropertyPriority('color') !== '') { DIMREC.delete(el); continue; }   // 场景或 GSAP 改过颜色
    if (rec.inline) el.style.color = rec.inline; else el.style.removeProperty('color');
  }
  DIMSET.clear();
  const walk = (el, A, inn, fin) => {
    if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;        // SVG 里的 <text> 用 fill，不走这里
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const a = A * parseFloat(cs.opacity);
    const m = num(cs.backgroundColor);
    let in2 = inn;
    if (m && m.length >= 3) {
      const al = m.length > 3 ? m[3] : 1;
      if (al > 0) in2 = al >= 1 ? [m[0], m[1], m[2]] : [0, 1, 2].map((i) => m[i] * al + inn[i] * (1 - al));
    }
    const fin2 = in2 === inn ? fin : [0, 1, 2].map((i) => fin[i] + (in2[i] - inn[i]) * a);
    if (a > 0.02 && a < 0.995 && hasText(el) && !barLit(el) && fin2[0] >= 200 && fin2[1] >= 200 && fin2[2] >= 200
      && el.style.getPropertyPriority('color') !== 'important') {
      const c = num(getComputedStyle(el).color);
      if (c && c.length === 3) {
        const lv = (c[0] + c[1] + c[2]) / 3;
        // 灰字（三通道相差 ≤6）与代码着色里的字符串 / 数字（.st，#4A5A7A）：后者压淡到 0.71 只剩 3.48:1，与灰字一样要补偿
        const gray = Math.abs(c[0] - c[1]) <= 6 && Math.abs(c[1] - c[2]) <= 6;
        if ((gray || el.classList.contains('st')) && lv >= 40 && lv <= 200) {
          const t = [0, 1, 2].map((i) => Math.round(Math.min(255, Math.max(0, in2[i] + (c[i] - fin2[i]) / a))));
          if (Math.abs(t[0] - c[0]) + Math.abs(t[1] - c[1]) + Math.abs(t[2] - c[2]) > 3) {
            const inline = el.style.color;
            el.style.color = 'rgb(' + t.join(',') + ')';
            DIMREC.set(el, { inline, mine: el.style.color });
            DIMSET.add(el);
          }
        }
      }
    }
    for (const ch of el.children) walk(ch, a, in2, fin2);
  };
  walk(stage, 1, [255, 255, 255], [255, 255, 255]);
}

// 代码块：code(父, { x, y, w, lines: [[行号|null, 文本], …], kind: 'lua'|'c', size, ln })
// Lua 源码蓝字压页底灰；C 源码黑字压白底。返回 { el, rows }；用 hl(rows[i], 起, 止) 标出正在讲的行。
// ── 代码着色 ──
// 只认三类：注释（灰）、字符串与数字（一档深蓝灰）、关键字与这套源码里的词汇名（加粗）。
// 绝不用红；C 一侧不用海军蓝（蓝是 Lua 一侧）。着色只加 span、不改字符，等宽字体的加粗不改变字宽，
// 所以行宽与折行都不变；高亮条亮起时 .hlon span 一律转白（见 style.css），那一行上不着色。
const KW_C = new Set(('if else for while do return break continue switch case default goto sizeof ' +
  'static const unsigned signed struct union enum typedef void volatile extern inline register auto ' +
  'int char long short float double size_t').split(' '));
const KW_LUA = new Set(('and break do else elseif end false for function goto if in local nil not or ' +
  'repeat return then true until while').split(' '));
// C 一侧的语言词汇：lua / lu_ / l_ / cast_ 开头的 API 与类型名，大写开头的类型名，全大写的宏与记号名
const VOCAB_C = /^(?:lua[A-Za-z_]|lu_[A-Za-z_]|l_[A-Za-z_]|cast_[A-Za-z_]|[A-Z][A-Za-z0-9_]+)$/;
const RE_PRE = /^#\s*[A-Za-z_]+/;
const RE_STR = /^"(?:\\[\s\S]|[^"\\])*"|^'(?:\\[\s\S]|[^'\\])*'/;
const RE_NUM = /^0[xX][0-9a-fA-F]+[uUlL]*|^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[uUlLfF]*/;
const RE_ID = /^[A-Za-z_][A-Za-z0-9_]*/;
function codeText(text, kind) {
  const isC = kind === 'c';
  const m = isC ? /(\/\/.*$|\/\*.*?\*\/)/ : /(--.*$)/;
  const hit = text.match(m);
  const head = hit ? text.slice(0, hit.index) : text;
  const tail = hit ? hit[1] : '';
  const KW = isC ? KW_C : KW_LUA;
  let out = '', i = 0;
  while (i < head.length) {
    const rest = head.slice(i);
    const pre = RE_PRE.exec(rest);
    if (pre) { out += '<span class="kw">' + esc(pre[0]) + '</span>'; i += pre[0].length; continue; }
    const s = RE_STR.exec(rest);
    if (s) { out += '<span class="st">' + esc(s[0]) + '</span>'; i += s[0].length; continue; }
    const n = RE_NUM.exec(rest);
    if (n && !(i > 0 && /[A-Za-z0-9_.]/.test(head[i - 1]))) { out += '<span class="st">' + esc(n[0]) + '</span>'; i += n[0].length; continue; }
    const w = RE_ID.exec(rest);
    if (w) {
      const t = w[0];
      out += (KW.has(t) || (isC && VOCAB_C.test(t))) ? '<span class="kw">' + esc(t) + '</span>' : esc(t);
      i += t.length; continue;
    }
    out += esc(head[i]);
    i++;
  }
  return out + (tail ? '<span class="cm">' + esc(tail) + '</span>' : '');
}
function code(parent, o) {
  const el = h('div', 'abs code ' + (o.kind === 'c' ? 'cside' : 'lua'), parent);
  px(el, o.x, o.y, o.w);
  if (o.size) el.style.fontSize = o.size + 'px';
  const rows = (o.lines || []).map(([no, text]) => {
    const r = h('div', 'row', el);
    if (o.ln !== false) h('span', 'ln', r, no == null ? '' : String(no));
    h('span', 'tx', r, codeText(text, o.kind));
    return r;
  });
  return { el, rows };
}

// 终端：不画窗框。term(父, { x, y, w, size })
//   .cmd(命令, 时刻, { cps, cursorUntil })  敲入一行命令（打字机），返回 { row, end }
//   .out(回显, 时刻, 类名)                  整行瞬间出现的一行输出，返回该行元素（可 hl）
function term(parent, o) {
  const el = h('div', 'abs term', parent); px(el, o.x, o.y, o.w);
  if (o.size) el.style.fontSize = o.size + 'px';
  return {
    el,
    cmd(text, t, opt = {}) {
      const r = h('div', 'cmd', el); h('span', 'pr', r, '$ ');
      const c = h('span', '', r);
      const end = typeText(c, esc(text), t, opt.cps || 24, { cursorUntil: opt.cursorUntil, sfxGain: opt.sfxGain });
      return { row: r, end };
    },
    out(text, t, cls = '') {
      const r = h('div', 'out ' + cls, el);
      h('span', 'v', r, esc(text).replace(/\t/g, '    '));
      appear(r, t);
      return r;
    },
  };
}

// 值格：一个 TValue 的位置。cell(父, { x, y, w, h, text, cls })；cls: 'empty' | 'c' | 'solid'
function cell(parent, o) {
  const e = h('div', 'abs cell ' + (o.cls || ''), parent); px(e, o.x, o.y, o.w || 96, o.h || 64);
  h('span', 'v', e, o.text != null ? esc(o.text) : '');
  return e;
}
// 堆对象：圆盘。disc(父, { x, y, d, text, cls })；cls: 'c' | 'hollow'
function disc(parent, o) {
  const e = h('div', 'abs disc ' + (o.cls || ''), parent); px(e, o.x, o.y, o.d || 96, o.d || 96);
  h('span', 'v', e, o.text != null ? o.text : '');
  return e;
}
// 一排（或一列）值格，带编号。slots(父, { x, y, n, w, h, gap, dir: 'h'|'v', texts, from, idx, cls })
function slots(parent, o) {
  const wrap = h('div', 'abs', parent); px(wrap, o.x, o.y);
  const w = o.w || 96, hh = o.h || 64, gap = o.gap != null ? o.gap : 8, v = o.dir === 'v';
  const cells = [], idxs = [];
  for (let i = 0; i < o.n; i++) {
    const cx = v ? 0 : i * (w + gap), cy = v ? i * (hh + gap) : 0;
    cells.push(cell(wrap, { x: cx, y: cy, w, h: hh, text: (o.texts || [])[i], cls: o.cls }));
    if (o.idx !== false) idxs.push(txt(wrap, v ? -50 : cx, v ? cy + (hh - 34) / 2 : hh + 6, String((o.from || 0) + i), 'slotno'));
  }
  return { el: wrap, cells, idxs };
}

// 一排字节格（内存条），带编号。strip(父, { x, y, n, w, h, gap, from, texts, cls })；cls: 'c'（C 一侧，黑字黑框）| 'empty'（空着）| 'pad'（虚线框）| 'navy'
function strip(parent, o) {
  const wrap = h('div', 'abs', parent); px(wrap, o.x, o.y);
  const w = o.w || 64, hh = o.h || 64, gap = o.gap != null ? o.gap : 4, cells = [], idxs = [];
  for (let i = 0; i < o.n; i++) {
    cells.push(cell(wrap, { x: i * (w + gap), y: 0, w, h: hh, text: (o.texts || [])[i], cls: o.cls }));
    if (o.idx !== false) idxs.push(txt(wrap, i * (w + gap), hh + 6, String((o.from || 0) + i), 'slotno'));
  }
  return { el: wrap, cells, idxs };
}
// 位格：bit(父, { x, y, w, h, text, on })；on 为 true 时反白
function bit(parent, o) {
  const e = h('div', 'bit' + (o.on ? ' on' : ''), parent); px(e, o.x, o.y, o.w || 72, o.h || 72);
  h('span', 'v', e, o.text != null ? esc(o.text) : '');
  return e;
}
// 一条横线。rule(父, x, y, 宽, { color: 'ink' | 'navy' | 'gray' | 'orbit' | 'red', h })
function rule(parent, x, y, w, o = {}) {
  const e = h('div', 'rule ' + (o.color || 'ink'), parent); px(e, x, y, w, o.h || 3);
  return e;
}
// 括线：一段横线，两端各垂下一小段，上方居中写标签。brk(父, { x, y, w, text, color, drop, cls, below })；below 为 true 时线在下、标签在线下
function brk(parent, o) {
  const wrap = h('div', 'abs', parent); px(wrap, o.x, o.y);
  const d = o.drop != null ? o.drop : 14, col = { ink: INK, navy: NAVY, rule: RULE, orbit: ORBIT, dim: DIM }[o.color || 'rule'];
  const s = svg('svg', { width: o.w, height: d, viewBox: `0 0 ${o.w} ${d}`, style: 'display:block;overflow:visible' }, wrap);
  svg('path', { d: o.below ? `M1,1 L1,${d - 1} L${o.w - 1},${d - 1} L${o.w - 1},1` : `M1,${d - 1} L1,1 L${o.w - 1},1 L${o.w - 1},${d - 1}`, fill: 'none', stroke: col, 'stroke-width': 2 }, s);
  if (o.text) { const t = h('div', 'brk ' + (o.cls || ''), wrap, esc(o.text)); t.style.width = o.w + 'px'; t.style.left = '0px'; t.style.top = o.below ? d + 8 + 'px' : -42 + 'px'; }
  return wrap;
}

// 注解：术语第一次出现时交代它是什么。gloss(父, { x, y, w, term, text })；text 写成定义，第一句说清它是什么。
function gloss(parent, o) {
  const e = h('div', 'abs gloss', parent, '<b>' + esc(o.term) + '</b>' + (o.text ? '：' + esc(o.text) : ''));
  px(e, o.x, o.y, o.w);
  e.dataset.gloss = o.term;
  return e;
}
// 带标题的框。frame(父, { x, y, w, h, title, cls })；cls: 'soft' | 'navy'
function frame(parent, o) {
  const e = h('div', 'abs frame ' + (o.cls || ''), parent); px(e, o.x, o.y, o.w, o.h);
  if (o.title) h('div', 'cap', e, o.title);
  return e;
}
// 连线 / 指针。wire(叠加层, [x1, y1], [x2, y2], { color, w, bend, dashed, arrow, opacity })
// color 用 PALETTE 里的名字：navy（指针、Lua 一侧）、ink（C 一侧）、red（控制流）、orbit（循环）、dim
function wire(ov, a, b, o = {}) {
  const [x1, y1] = a, [x2, y2] = b;
  let d;
  if (o.bend) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    d = 'M' + x1 + ',' + y1 + ' Q' + (mx - dy / len * o.bend).toFixed(1) + ',' + (my + dx / len * o.bend).toFixed(1) + ' ' + x2 + ',' + y2;
  } else d = 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2;
  return path(ov, d, o.color || 'navy', { w: o.w || 2.5, arrow: o.arrow !== false, dashed: o.dashed, opacity: o.opacity });
}
// 画一条线并让它在时刻 t 描出来（不带箭头时用 draw；带箭头用 arrowIn）
function wireIn(p, t, d = 0.7) { if (p.getAttribute('marker-end')) arrowIn(p, t, d); else draw(p, t, d); return p; }

// 常用的小动作（都登记在时间线上，画面只由 t 决定）
const fadeIn = (e, t, o = {}) => show(e, t, { y: 0, d: o.d || 0.5, a: o.a != null ? o.a : 1 });
const fadeOut = (e, t, o = {}) => hide(e, t, { y: 0, d: o.d || 0.4 });
const pop = (e, t, o = {}) => { slam(e, t, { from: o.from || 1.25, d: o.d || 0.4 }); sfx(o.sfx || 'pop', t + 0.05, { g: o.g != null ? o.g : 0.7 }); return e; };
