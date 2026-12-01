// 本片的部件：语法着色、字带（一格一个字符）、卡片与引文。所有部件的状态只由 t 决定：用 F() 逐帧算，不存历史。

// ── 小工具 ──
const txt = (parent, cls, html, x, y) => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };
const blk = (parent, cls, x, y, w, hh) => { const e = h('div', 'blk ' + cls, parent); px(e, x, y, w, hh); return e; };
const isWide = (ch) => /[　-鿿＀-￯]/.test(ch);

// ── 语法着色：把正则拆成带种类的记号 ──
function tokens(pat) {
  const out = [];
  for (let i = 0; i < pat.length;) {
    const c = pat[i];
    if (c === '\\') { out.push({ t: pat.slice(i, i + 2), k: 'esc' }); i += 2; }
    else if (c === '{') { const j = pat.indexOf('}', i); out.push({ t: pat.slice(i, j + 1), k: 'quant' }); i = j + 1; }
    else if (c === '[') { const j = pat.indexOf(']', i); out.push({ t: pat.slice(i, j + 1), k: 'esc' }); i = j + 1; }
    else if ('+*?'.includes(c)) { out.push({ t: c, k: 'quant' }); i++; }
    else if (c === '(' || c === ')') { out.push({ t: c, k: 'group' }); i++; }
    else if (c === '|' || c === '∨') { out.push({ t: c, k: 'alt' }); i++; }
    else if ('^$'.includes(c)) { out.push({ t: c, k: 'anchor' }); i++; }
    else if (c === '.') { out.push({ t: c, k: 'esc' }); i++; }
    else { out.push({ t: c, k: 'lit' }); i++; }
  }
  return out;
}
const hl = (pat) => tokens(pat).map((x) => `<span class="tk-${x.k}">${esc(x.t)}</span>`).join('');
const hls = (pat) => `<span class="tk-slash">/</span>${hl(pat)}<span class="tk-slash">/</span>`;
const DATE = '\\d{4}-\\d{2}-\\d{2}';
// 日期正则展开成十段时，每段的种类（数字 = 转义类，横杠 = 普通字符）
const PIECE_KIND = ['esc', 'esc', 'esc', 'esc', 'lit', 'esc', 'esc', 'lit', 'esc', 'esc'];
// 某一步的正则吃掉某个字符时，这个字符该染的种类：在匹配里的第几个字符 → 那一段的种类
function kindAt(pattern, off, ch) {
  if (!/\\d|\{/.test(pattern)) return 'lit';             // 2026：普通字符
  return ch === '-' ? 'lit' : 'esc';
}

// ── 字带：text 的 from..to，每格宽 cw、高 ch。返回 { el, cells, x0, cw, X(i) } ──
// state(t) 返回 { 下标: 'esc' | 'lit' | 'bad' }，F() 每帧按它换各格的类名
function tape(parent, text, o) {
  const from = o.from || 0, to = o.to == null ? text.length : o.to, cw = o.cw, chh = o.ch || Math.round(o.fs * 1.7);
  const el = h('div', 'tape', parent); px(el, o.x, o.y);
  const cells = [];
  for (let i = from; i < to; i++) {
    const c = text[i];
    const cell = h('div', 'cell' + (c === ' ' ? ' sp' : ''), el); css(cell, { width: cw + 'px', height: chh + 'px' });
    const g = h('span', 'ch', cell, c === ' ' ? '·' : esc(c));
    g.style.font = isWide(c) ? `500 ${Math.round(o.fs * 0.9)}px "Sans SC"` : `500 ${o.fs}px "Mono"`;
    if (o.ix) h('span', 'ix', cell, String(i));
    h('i', 'bar', cell);
    cells[i] = cell;
  }
  const api = { el, cells, x0: o.x, cw, from, to, X: (i) => o.x + (i - from) * cw };
  if (o.state) {
    const last = {};
    F((t) => {
      const st = o.state(t) || {};
      for (let i = from; i < to; i++) {
        const k = st[i] || '';
        if (last[i] !== k) { cells[i].className = 'cell' + (text[i] === ' ' ? ' sp' : '') + (k ? ' on-' + k : ''); last[i] = k; }
      }
    });
  }
  return api;
}
// 由「第几步的匹配」得到字带状态
function spansState(pattern, spans) {
  const st = {};
  for (const [a, b] of spans) for (let i = a; i < b; i++) st[i] = kindAt(pattern, i - a, DATA.text[i]);
  return st;
}

// ── 卡片：文献、事故报告等。lines: [[类名, html], …] ──
function card(parent, x, y, w, lines) {
  const e = h('div', 'card', parent); px(e, x, y, w);
  for (const [cls, html] of lines) h('div', cls, e, html);
  return e;
}
// ── 引文：外文原句 + 中文释义 + 出处 ──
function quote(parent, x, y, w, en, zh, by) {
  const e = h('div', 'quote', parent); px(e, x, y, w);
  h('div', 'en', e, en); h('div', 'zh', e, zh); if (by) h('div', 'by', e, by);
  return e;
}
// 一段由 t 决定的淡入淡出（opacity，不碰 visibility）：a0..a1 秒内从 0 到 1，b0..b1 秒内从 1 到 0
function fadeBetween(e, a0, a1, b0 = Infinity, b1 = Infinity) {
  let last = null;
  F((t) => {
    let v = t < a0 ? 0 : t < a1 ? ease.io3((t - a0) / (a1 - a0)) : 1;
    if (t >= b0) v = Math.min(v, t >= b1 ? 0 : 1 - ease.io3((t - b0) / (b1 - b0)));
    const s = v.toFixed(3);
    if (s !== last) { e.style.opacity = s; e.style.visibility = v <= 0.001 ? 'hidden' : 'visible'; last = s; }
  });
  return e;
}
// 停留：只朝一个方向极慢横移（一屏合计不超过 48 像素、每秒不超过 2 像素），不缩放
function drift(cam, s, dir = 1) {
  const hold = s.end - s.start + XF, dx = Math.min(40, 1.6 * hold) * dir;
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [[s.start + 0.05, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
}

// ── what 与 scan 两场共用的字带位置：两场摆在同一处，换场时字带不动 ──
const TP = { x: 102, y: 610, cw: 44, fs: 40 };
const PATY = 250;                                         // 上方大号正则的位置（字号 120，一个字符宽 72）
// 已有入场动作的元素，退场用这个：不透明度从 1 补间到 0，起点显式给出，不与入场重叠
const fadeOutAt = (e, t, d = 0.35) => fromTo(e, t, { opacity: 1 }, { opacity: 0, duration: d, ease: 'power2.inOut', immediateRender: false });

// ── 年份轴：hist 与 status 两场共用，摆在同一处。keys: [[时刻, 年份], …]，游标在两年之间平滑移动 0.8 秒 ──
const AX = { x: 160, y: 150, w: 1600, y0: 1945, y1: 2030 };
const yearX = (y) => AX.x + (y - AX.y0) / (AX.y1 - AX.y0) * AX.w;
function yearAxis(parent, keys, labels, tIn) {
  const e = h('div', 'axis', parent); px(e, 0, 0, 1920, AX.y + 60);
  const line = blk(e, '', AX.x, AX.y, AX.w, 2); line.style.background = '#3A3C48';
  for (let y = 1950; y <= 2030; y += 10) { const tk = blk(e, '', yearX(y) - 1, AX.y - 6, 2, 14); tk.style.background = '#3A3C48'; }
  const lab = labels.map(([y, s]) => { const l = h('div', 'yr', e, s); px(l, yearX(y) - 36, AX.y + 16, 72); l.style.textAlign = 'center'; return [y, l]; });
  const cur = blk(e, '', 0, AX.y - 16, 4, 34); cur.style.background = 'var(--quant)';
  let last = null;
  F((t) => {
    let yv = keys[0][1];
    for (let i = 0; i < keys.length; i++) {
      const [tk, yr] = keys[i];
      if (t >= tk) { const prev = i ? keys[i - 1][1] : yr; yv = prev + (yr - prev) * ease.io3(clamp((t - tk) / 0.8)); }
    }
    const k = yv.toFixed(2);
    if (k === last) return; last = k;
    cur.style.left = (yearX(yv) - 2).toFixed(1) + 'px';
    for (const [y, l] of lab) l.className = 'yr' + (Math.abs(y - yv) < 0.5 ? ' on' : '');
  });
  if (tIn != null) wipe(e, tIn, { dir: 'l', d: 0.6 });
  return e;
}
