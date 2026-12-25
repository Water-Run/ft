// 本片共用的部件（r4 审美升级版）。颜色与图形的语义写在 src/css/style.css 开头；位置一律用 px() 写死像素，动作只通过引擎的登记函数。
// 版面约定：左上角（y < 150）是常驻的标志与章节，右上角（x > 1560, y < 170）是 3D 源码小地图，底部 y ≥ 968 是字幕条；
// 内容排在这三块之外。各场景直接给 world 建镜头，多数章节的镜头固定，靠内容变化推进。
const SAFE = { l: 120, r: 1800, t: 170, b: 950 };
const NAVY = '#000080', NAVY_TOP = '#3B3BA0', NAVY_SIDE = '#000058';
const INK = '#000000', RED = '#FF0000', RULE = '#CCCCCC', ORBIT = '#808080', DIM = '#5A5A5A', PAGE = '#FFFFFF', SHEET = '#F6F7FC', HL = '#D0D0FF';
// 压淡的稳态不透明度，全片统一：压淡后的字仍须 ≥4.5:1 —— navy 压白 7.47:1、ink 压白 8.86:1、白字压深蓝 7.47:1；
// 次要文字与词法着色由下面的 dimPass() 逐帧反算，使压淡后的合成对比度始终 ≥4.5:1。
const DIMT = 0.71;
// 高亮条的闸门：宿主（自己与祖先）的累计不透明度达到这个值才亮条 —— 被压淡的元素不亮条。
const BARGATE = 0.99;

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

// ── 带动态轨道净空遮罩的 Lua 标志（开场 / 第 01 章 / 结语共用） ──
// 官方 lua-logo.svg 的虚线轨道在 (-27°..-57°) 静态留白，月亮绕行时静态缺口会僵在右上角。
// 这里绘制完整 360° 静止虚线轨道（相位严格对齐官方 -27° 起点，整圈 36 组 5° 实段 + 5° 间隔），
// 再以纯矢量 SVG <mask>（纯白底 + 随月亮移动的纯黑净空圆，R_clear = 0.395 * (r_cur / r0)）动态让出净空：
//   · 月亮未出现时（r_cur = 0）：轨道为完整闭环，支持 reveal (0→1) 顺时针扫出；
//   · 月亮绕行时：虚线锚定在空间里不动，净空环随月亮平滑避让并合拢；
//   · 月亮停在静息位 (1, -1)（-45°）时：遮罩 [-61°, -29°] 恰好落在 [-62°, -27°] 天然间隔内，
//     精准隐藏中间 3 段短线、完整保留其余 33 段短线，与官方 lua-logo.svg 逐像素一致。
let _luaLogoSeq = 0;
function luaLogoAnimated(parent, { size = 520, cls = 'abs', initReveal = 1 } = {}) {
  const id = 'lua-orb-mask-' + (++_luaLogoSeq);
  const el = h('div', cls, parent);
  const sv = svg('svg', {
    viewBox: DATA.logo.viewBox, width: size, height: size,
    style: 'display:block;overflow:visible;width:100%;height:100%',
  }, el);
  const defs = svg('defs', {}, sv);
  const ORBIT_R = 1.2928932;
  const ORBIT_C = 2 * Math.PI * ORBIT_R;         // 8.1234878
  const DASH = ORBIT_C / 72;                     // 0.1128262（精确 36 周期无缝衔接）
  const R_CLEAR = 0.395;                         // 静息位净空 [-61°, -29°]，严丝合缝还原官方 33 段虚线
  const m0 = DATA.logo.moon;
  const r0 = +m0.r;

  const mask = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: -2.4, y: -2.4, width: 4.8, height: 4.8 }, defs);
  const rev = svg('circle', {
    cx: 0, cy: 0, r: ORBIT_R, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 0.36,
    transform: 'rotate(-45)',
    'stroke-dasharray': `${ORBIT_C.toFixed(5)} ${(ORBIT_C + 1).toFixed(5)}`,
    'stroke-dashoffset': (ORBIT_C * (1 - initReveal)).toFixed(5),
  }, mask);
  const holeMask = svg('circle', { cx: m0.cx, cy: m0.cy, r: R_CLEAR.toFixed(5), fill: '#000000' }, mask);

  const [planet, hole, word] = DATA.logo.shapes.slice(0, 3).map(({ tag, ...a }) => svg(tag, a, sv));
  const orbitWrap = svg('g', { mask: `url(#${id})` }, sv);
  if (initReveal <= 0.002) orbitWrap.style.visibility = 'hidden';
  const orbit = svg('path', {
    d: `M 1.15198 -0.58696 A ${ORBIT_R} ${ORBIT_R} 0 1 1 -1.15198 0.58696 A ${ORBIT_R} ${ORBIT_R} 0 1 1 1.15198 -0.58696`,
    fill: 'none', stroke: '#808080', 'stroke-width': '0.03', 'stroke-dasharray': DASH.toFixed(5),
  }, orbitWrap);
  const moon = svg('circle', m0, sv);
  const MR = Math.hypot(+m0.cx, +m0.cy), A0 = Math.atan2(+m0.cy, +m0.cx);

  const setMoon = (angle, rScale = 1) => {
    const cx = (MR * Math.cos(angle)).toFixed(5);
    const cy = (MR * Math.sin(angle)).toFixed(5);
    const k = clamp(rScale);
    moon.setAttribute('cx', cx);
    moon.setAttribute('cy', cy);
    moon.setAttribute('r', (r0 * k).toFixed(5));
    holeMask.setAttribute('cx', cx);
    holeMask.setAttribute('cy', cy);
    holeMask.setAttribute('r', (R_CLEAR * k).toFixed(5));
  };
  const setOrbitReveal = (k) => {
    const u = clamp(k);
    rev.setAttribute('stroke-dashoffset', (ORBIT_C * (1 - u)).toFixed(5));
    orbitWrap.style.visibility = u > 0.002 ? 'visible' : 'hidden';
  };
  return { el, sv, planet, hole, word, orbit, orbitWrap, moon, holeMask, MR, A0, r0, ORBIT_R, setMoon, setOrbitReveal };
}

// ── 斜二测 3D 建筑体块工具（纯平涂 SVG 多边形，零阴影零渐变，与 cover.html / fusion.html 同源） ──
// 正面是不变形矩形 (x, y, w, h)，顶面与右侧面沿 30° 右上方收进，深度 d（默认 14px）。
const OBOX_THEMES = {
  navy:   { front: '#000080', top: '#3B3BA0', side: '#000058', stroke: '#000080', text: '#FFFFFF' },
  lav:    { front: '#D0D0FF', top: '#E6E7FF', side: '#A6A8E8', stroke: '#000080', text: '#000080' },
  white:  { front: '#FFFFFF', top: '#F3F4FA', side: '#D8DAE6', stroke: '#000000', text: '#000080' },
  sheet:  { front: '#F6F7FC', top: '#FFFFFF', side: '#DCDFE8', stroke: '#000080', text: '#000080' },
  soft:   { front: '#F6F7FC', top: '#FFFFFF', side: '#E2E4EE', stroke: '#CCCCCC', text: '#5A5A5A' },
  ink:    { front: '#18181F', top: '#42424E', side: '#000000', stroke: '#000000', text: '#FFFFFF' },
  hollow: { front: 'none',    top: 'none',    side: 'none',    stroke: '#BBBBBB', text: '#5A5A5A', dash: '5 4' },
  cobalt: { front: '#1B3B8C', top: '#4662AD', side: '#11265C', stroke: '#000080', text: '#FFFFFF' },
  slate:  { front: '#5C6BC0', top: '#8390D4', side: '#3F4B8E', stroke: '#000080', text: '#FFFFFF' },
  periw:  { front: '#909AE0', top: '#B4BCEE', side: '#6A74BA', stroke: '#000080', text: '#000080' },
  red:    { front: '#FF0000', top: '#FF5A5A', side: '#B30000', stroke: '#B30000', text: '#FFFFFF' },
};
function oboxFaces(x, y, w, h, d = 14) {
  const dx = +(d * 0.866).toFixed(2), dy = +(d * 0.5).toFixed(2);
  return {
    top:   `${x},${y} ${x + dx},${y - dy} ${x + w + dx},${y - dy} ${x + w},${y}`,
    side:  `${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}`,
    front: `${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`,
    dx, dy,
  };
}
function obox(parentSvg, x, y, w, h, d = 14, themeName = 'navy', o = {}) {
  const th = typeof themeName === 'string' ? (OBOX_THEMES[themeName] || OBOX_THEMES.navy) : themeName;
  const f = oboxFaces(x, y, w, h, d);
  const g = svg('g', o.cls ? { class: o.cls } : {}, parentSvg);
  const sw = o.sw != null ? o.sw : 1.5;
  const mk = (pts, fill) => svg('polygon', {
    points: pts, fill, stroke: th.stroke, 'stroke-width': sw, 'stroke-linejoin': 'round',
    ...(th.dash ? { 'stroke-dasharray': th.dash } : {}),
  }, g);
  const topEl = mk(f.top, th.top);
  const sideEl = mk(f.side, th.side);
  const frontEl = mk(f.front, th.front);
  const setTheme = (name) => {
    const t = typeof name === 'string' ? (OBOX_THEMES[name] || OBOX_THEMES.navy) : name;
    topEl.setAttribute('fill', t.top); topEl.setAttribute('stroke', t.stroke);
    sideEl.setAttribute('fill', t.side); sideEl.setAttribute('stroke', t.stroke);
    frontEl.setAttribute('fill', t.front); frontEl.setAttribute('stroke', t.stroke);
    if (t.dash) { topEl.setAttribute('stroke-dasharray', t.dash); sideEl.setAttribute('stroke-dasharray', t.dash); frontEl.setAttribute('stroke-dasharray', t.dash); }
    else { topEl.removeAttribute('stroke-dasharray'); sideEl.removeAttribute('stroke-dasharray'); frontEl.removeAttribute('stroke-dasharray'); }
  };
  return { g, topEl, sideEl, frontEl, setTheme, cx: x + w / 2, cy: y + h / 2 };
}
// DOM 封装的斜二测 3D 块：适合带文字、可做 GSAP 位移/不透明度补间的体块（文字压在正面之上，由 inspect.js 正常采集）
function slab3d(parent, o) {
  const w = o.w || 120, hh = o.h || 64, d = o.d != null ? o.d : 14;
  const th = typeof o.theme === 'string' ? (OBOX_THEMES[o.theme] || OBOX_THEMES.white) : (o.theme || OBOX_THEMES.white);
  const wrap = h('div', 'abs slab3d ' + (o.cls || ''), parent);
  px(wrap, o.x, o.y, w, hh);
  const sv = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}` }, wrap);
  const bx = obox(sv, 0, 0, w, hh, d, th, { sw: o.sw || 1.8 });
  const v = h('span', 'v', wrap, o.text != null ? (o.raw ? o.text : esc(o.text)) : '');
  v.style.color = o.color || th.text;
  if (o.size) v.style.fontSize = o.size + 'px';
  const setTheme = (name) => {
    const t = typeof name === 'string' ? (OBOX_THEMES[name] || OBOX_THEMES.white) : name;
    bx.setTheme(t);
    v.style.color = t.text;
  };
  return { el: wrap, v, box: bx, setTheme };
}

// 在源码行上原位收放浅色选区。结构图的反白文字与实色块仍在同一帧切换。
function softenCode(bar, t, start, end) {
  if (bar._isSource == null) bar._isSource = !!bar.closest(".code, .ins-row");
  if (!bar._isSource) return;
  const k = clamp(Math.min(t - start, end - t) / 0.32);
  bar.style.opacity = (k * k * (3 - 2 * k)).toFixed(3);
}
// 高亮：给元素垫一层高亮底（非代码用深蓝反白，.code .row 用 lua.org 淡紫 + 10px 深蓝左轨 + 深蓝反白行号徽标）。
function hl(el, t0, t1 = Infinity) {
  if (!el._bar) { el._bar = h('i', 'bar', el); el.insertBefore(el._bar, el.firstChild); }
  const w = el._barw || (el._barw = []);
  w.push([t0, t1]);
  if (w.length === 1) {
    const b = el._bar;
    F((t) => {
      let on = false, a = 0, c = 0;
      for (const [x, y] of w) if (t >= x && t < y) { on = true; a = x; c = y; break; }
      if (on && effOp(el) < BARGATE) on = false;
      if (on !== el._hlon) { el._hlon = on; el.classList.toggle('hlon', on); }
      const ov = on ? '1' : '0';
      if (b.style.opacity !== ov) b.style.opacity = ov;
      if (on) softenCode(b, t, a, c);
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
// 与 hl() 配套：自己画高亮条的场合（条不在 hl() 里）也要给文字所在的元素加 .hlon。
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

// ── 灰字与词法着色对比度补偿（帧函数，由 config.js 的 after() 登记）──
const DIMREC = new WeakMap();
const DIMSET = new Set();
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
  for (const el of DIMSET) {
    const rec = DIMREC.get(el);
    if (!rec) continue;
    if (el.style.color !== rec.mine || el.style.getPropertyPriority('color') !== '') { DIMREC.delete(el); continue; }
    if (rec.inline) el.style.color = rec.inline; else el.style.removeProperty('color');
  }
  DIMSET.clear();
  const walk = (el, A, inn, fin) => {
    if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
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
        const gray = Math.abs(c[0] - c[1]) <= 12 && Math.abs(c[1] - c[2]) <= 18;
        const tok = el.classList.contains('st') || el.classList.contains('cm') || el.classList.contains('num') || el.classList.contains('ty');
        if ((gray || tok) && lv >= 35 && lv <= 200) {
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

// ── 代码块与高对比度词法着色（Lua + C） ──
// 分类：关键字（深蓝加粗 .kw）、C API/类型/宏（钴蓝半粗 .ty）、Lua 内建/元方法（靛蓝半粗 .bi）、
// 字符串（深青 .st）、数字与十六进制（深梅紫 .num）、注释（暖石板灰斜体 .cm）。
// 支持 Lua 行内长注释 --[[...]] 而不误吞后面的代码（如 1--[[ 注释 ]]+2）。
const KW_C = new Set(('if else for while do return break continue switch case default goto sizeof ' +
  'static const unsigned signed struct union enum typedef void volatile extern inline register auto ' +
  'int char long short float double size_t NULL').split(' '));
const KW_LUA = new Set(('and break do else elseif end false for function goto if in local nil not or ' +
  'repeat return then true until while global').split(' '));
const BI_LUA = new Set(('print pcall xpcall error assert type load require setmetatable getmetatable ' +
  'rawget rawset collectgarbage pairs ipairs next tonumber tostring coroutine math table string package ' +
  '_ENV _G __index __newindex __add __eq __gc __close __mode __call close').split(' '));
const VOCAB_C = /^(?:lua[A-Za-z_]|lu_[A-Za-z_]|l_[A-Za-z_]|cast_[A-Za-z_]|vm(?:case|fetch|dispatch)|[A-Z][A-Za-z0-9_]+)$/;
const RE_PRE = /^#\s*[A-Za-z_]+/;
const RE_STR = /^"(?:\\[\s\S]|[^"\\])*"|^'(?:\\[\s\S]|[^'\\])*'/;
const RE_NUM = /^0[xX][0-9a-fA-F]+[uUlL]*|^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[uUlLfF]*/;
const RE_ID = /^[A-Za-z_][A-Za-z0-9_]*/;
function codeText(text, kind) {
  const isC = kind === 'c';
  const KW = isC ? KW_C : KW_LUA;
  let out = '', i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    // 注释：C 的 // 与 /*...*/；Lua 的 --[[...]]（行内长注释）与 --...
    if (isC) {
      if (rest.startsWith('//')) { out += '<span class="cm">' + esc(rest) + '</span>'; break; }
      if (rest.startsWith('/*')) {
        const end = rest.indexOf('*/', 2);
        const seg = end >= 0 ? rest.slice(0, end + 2) : rest;
        out += '<span class="cm">' + esc(seg) + '</span>';
        i += seg.length; continue;
      }
    } else {
      if (rest.startsWith('--[[')) {
        const end = rest.indexOf(']]', 4);
        const seg = end >= 0 ? rest.slice(0, end + 2) : rest;
        out += '<span class="cm">' + esc(seg) + '</span>';
        i += seg.length; continue;
      }
      if (rest.startsWith('--')) { out += '<span class="cm">' + esc(rest) + '</span>'; break; }
    }
    const pre = isC ? RE_PRE.exec(rest) : null;
    if (pre) { out += '<span class="kw">' + esc(pre[0]) + '</span>'; i += pre[0].length; continue; }
    const s = RE_STR.exec(rest);
    if (s) { out += '<span class="st">' + esc(s[0]) + '</span>'; i += s[0].length; continue; }
    const n = RE_NUM.exec(rest);
    if (n && !(i > 0 && /[A-Za-z0-9_.]/.test(text[i - 1]))) { out += '<span class="num">' + esc(n[0]) + '</span>'; i += n[0].length; continue; }
    const w = RE_ID.exec(rest);
    if (w) {
      const t = w[0];
      if (KW.has(t)) out += '<span class="kw">' + esc(t) + '</span>';
      else if (isC && VOCAB_C.test(t)) out += '<span class="ty">' + esc(t) + '</span>';
      else if (!isC && BI_LUA.has(t)) out += '<span class="bi">' + esc(t) + '</span>';
      else out += esc(t);
      i += t.length; continue;
    }
    out += esc(text[i]);
    i++;
  }
  return out;
}
function code(parent, o) {
  const el = h('div', 'abs code ' + (o.kind === 'c' ? 'cside' : 'lua'), parent);
  px(el, o.x, o.y, o.w);
  if (o.size) el.style.fontSize = o.size + 'px';
  const rows = (o.lines || []).map(([no, text]) => {
    const r = h('div', 'row', el);
    if (o.ln !== false) h('span', 'ln', r, no == null ? '' : String(no));
    h('span', 'tx', r, text === '' ? '&nbsp;' : codeText(text, o.kind));
    return r;
  });
  return { el, rows };
}

// T01–T08。开场和回顾使用同一个源文件与视口。按讲解段落滚动，
// 指向另一行、进入函数或从函数返回都不触发自动跟随。
function counterSource(world, { x, y, pitch, count, moves, focus }) {
  const height = count * pitch, width = 1040;
  const paper = h('div', 'abs counter-paper', world);
  px(paper, x, y, width, height + 62);
  h('div', 'counter-head', paper, '<b>02_counter.lua</b><span>28 行</span>');
  const view = h('div', 'abs counter-view', paper);
  px(view, 0, 62, width, height);
  const codeBlock = code(view, {
    x: 0, y: 0, w: width, kind: 'lua', size: 30,
    lines: DATA.counter.src.map((s, i) => [i + 1, s]),
  });
  const { el, rows } = codeBlock;
  el.style.lineHeight = pitch + 'px';
  const offsets = rows.map(r => r.offsetTop);
  const sizes = rows.map(r => r.offsetHeight);
  const fullHeight = el.offsetHeight, limit = fullHeight - height;
  const bar = h('div', 'abs counter-scroll', view);
  const thumb = height * height / fullHeight;
  px(bar, width - 7, 0, 5, thumb);
  const stops = moves.map(([start, duration, line]) => ({
    start, duration, value: Math.min(limit, offsets[line - 1]),
  }));
  const windows = focus.map(([at, lines], i) => ({ at, lines, end: focus[i + 1]?.[0] ?? Infinity }));
  const easeAt = (t, a, d) => {
    const k = clamp((t - a) / d);
    return k * k * (3 - 2 * k);
  };
  F(t => {
    let offset = 0;
    for (const { start, duration, value } of stops) {
      if (t < start) break;
      offset = lerp(offset, value, easeAt(t, start, duration));
    }
    el.style.transform = 'translateY(' + (-offset).toFixed(2) + 'px)';
    bar.style.transform = 'translateY(' + (offset * height / fullHeight).toFixed(2) + 'px)';
    const active = windows.filter(w => t >= w.at - 0.32 && t < w.end + 0.32);
    rows.forEach((row, i) => {
      const top = offsets[i] - offset, bottom = top + sizes[i];
      // 只在滚动边缘收掉半行。上下边缘始终停在整行处。
      const visible = clamp(Math.min(bottom, height - top) / pitch);
      const strength = active.reduce((sum, w) => w.lines.includes(i + 1)
        ? sum + easeAt(t, w.at - 0.32, 0.64) - easeAt(t, w.end - 0.32, 0.64) : sum, 0);
      row.style.opacity = (visible * (0.79 + strength * 0.21)).toFixed(3);
      row.style.setProperty('--focus', strength.toFixed(3));
    });
  });
  return paper;
}

// 终端：不画窗框。term(父, { x, y, w, size })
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

// 一排字节格（内存条），带编号。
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
// 一条横线。
function rule(parent, x, y, w, o = {}) {
  const e = h('div', 'rule ' + (o.color || 'ink'), parent); px(e, x, y, w, o.h || 3);
  return e;
}
// 括线：一段横线，两端各垂下一小段，上方（或下方）居中写标签。
function brk(parent, o) {
  const wrap = h('div', 'abs', parent); px(wrap, o.x, o.y);
  const d = o.drop != null ? o.drop : 14, col = { ink: INK, navy: NAVY, rule: RULE, orbit: ORBIT, dim: DIM }[o.color || 'rule'];
  const s = svg('svg', { width: o.w, height: d, viewBox: `0 0 ${o.w} ${d}`, style: 'display:block;overflow:visible' }, wrap);
  svg('path', { d: o.below ? `M1,1 L1,${d - 1} L${o.w - 1},${d - 1} L${o.w - 1},1` : `M1,${d - 1} L1,1 L${o.w - 1},1 L${o.w - 1},${d - 1}`, fill: 'none', stroke: col, 'stroke-width': 2 }, s);
  if (o.text) { const t = h('div', 'brk ' + (o.cls || ''), wrap, esc(o.text)); t.style.width = o.w + 'px'; t.style.left = '0px'; t.style.top = o.below ? d + 8 + 'px' : -42 + 'px'; }
  return wrap;
}

// 注解：术语第一次出现时交代它是什么。
function gloss(parent, o) {
  const e = h('div', 'abs gloss', parent, '<b>' + esc(o.term) + '</b>' + (o.text ? '：' + esc(o.text) : ''));
  px(e, o.x, o.y, o.w);
  e.dataset.gloss = o.term;
  return e;
}
// 带标题的框。
function frame(parent, o) {
  const e = h('div', 'abs frame ' + (o.cls || ''), parent); px(e, o.x, o.y, o.w, o.h);
  if (o.title) h('div', 'cap', e, o.title);
  return e;
}
// 连线 / 指针。
function wire(ov, a, b, o = {}) {
  const [x1, y1] = a, [x2, y2] = b;
  let d;
  if (o.bend) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    d = 'M' + x1 + ',' + y1 + ' Q' + (mx - dy / len * o.bend).toFixed(1) + ',' + (my + dx / len * o.bend).toFixed(1) + ' ' + x2 + ',' + y2;
  } else d = 'M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2;
  return path(ov, d, o.color || 'navy', { w: o.w || 2.5, arrow: o.arrow !== false, dashed: o.dashed, opacity: o.opacity });
}
function wireIn(p, t, d = 0.7) { if (p.getAttribute('marker-end')) arrowIn(p, t, d); else draw(p, t, d); return p; }

// 常用的小动作（都登记在时间线上，画面只由 t 决定）
const fadeIn = (e, t, o = {}) => show(e, t, { y: 0, d: o.d || 0.5, a: o.a != null ? o.a : 1 });
const fadeOut = (e, t, o = {}) => hide(e, t, { y: 0, d: o.d || 0.4 });
const pop = (e, t, o = {}) => { slam(e, t, { from: o.from || 1.25, d: o.d || 0.4 }); sfx(o.sfx || 'pop', t + 0.05, { g: o.g != null ? o.g : 0.7 }); return e; };
