// Lua 画面共用的图形、文字和词法着色。讲解的时间线见 reading.js。
const NAVY = '#000080', PAGE = '#FFFFFF';

// 文字：txt(父, x, y, html, 类名)
const txt = (parent, x, y, html, cls = '') => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };

// lua.org 小节标题前的菱形标记：画成 SVG（字体里没有这个符号，也不依赖系统字体）
function mark(parent, size = 36, color = NAVY) {
  const s = svg('svg', { class: 'mark', width: size, height: size, viewBox: '0 0 40 40' }, parent);
  svg('path', { d: 'M20 1.5 L38.5 20 L20 38.5 L1.5 20 Z', fill: color }, s);
  svg('path', { d: 'M11.5 11.5 L28.5 28.5 M28.5 11.5 L11.5 28.5', stroke: PAGE, 'stroke-width': 3, fill: 'none' }, s);
  return s;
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

const fadeIn = (e, t, o = {}) => show(e, t, { y: 0, d: o.d || 0.5, a: o.a != null ? o.a : 1 });
