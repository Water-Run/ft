// 本片的部件：语法着色、字带（一格一个字符）、卡片与引文、年份轴、「走法树」。所有部件的状态只由 t 决定：用 F() 逐帧算，不存历史。

// ── 小工具 ──
const txt = (parent, cls, html, x, y) => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };
const blk = (parent, cls, x, y, w, hh) => { const e = h('div', 'blk ' + cls, parent); px(e, x, y, w, hh); return e; };
const isWide = (ch) => /[　-鿿＀-￯]/.test(ch);
// 已有入场动作的元素，退场用这个：不透明度从 1 补间到 0，起点显式给出，不与入场重叠
const fadeOutAt = (e, t, d = 0.35) => fromTo(e, t, { opacity: 1 }, { opacity: 0, duration: d, ease: 'power2.inOut', immediateRender: false });
// 退淡到某个不透明度（暂时不讲的部分），之后可以再用 dimTo 拉回 1
const dimTo = (e, t, a, d = 0.4) => to(e, t, { opacity: a, duration: d, ease: 'power2.inOut' });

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
    else if (c === '|') { out.push({ t: c, k: 'alt' }); i++; }
    else if (c === '∨') { out.push({ t: c, k: 'alt vee' }); i++; }        // 等宽字体里的 ∨ 像字母 v，换成中文字体里的逻辑或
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
function kindAt(pattern, off, ch) {
  if (!/\\d|\{/.test(pattern)) return 'lit';             // 2026：普通字符
  return ch === '-' ? 'lit' : 'esc';
}

// ── 字带：text 的 from..to，每格宽 cw、高 ch。返回 { el, cells, X(i) } ──
// state(t) 返回 { 下标: 'esc' | 'lit' | 'bad' | 'dim' }，F() 每帧按它换各格的类名
function tape(parent, text, o) {
  const from = o.from || 0, to_ = o.to == null ? text.length : o.to, cw = o.cw, chh = o.ch || Math.round(o.fs * 1.9);
  const el = h('div', 'tape', parent); px(el, o.x, o.y);
  const cells = [];
  for (let i = from; i < to_; i++) {
    const c = text[i];
    const cell = h('div', 'cell' + (c === ' ' ? ' sp' : ''), el); css(cell, { width: cw + 'px', height: chh + 'px' });
    const g = h('span', 'ch', cell, c === ' ' ? '·' : esc(c));
    g.style.font = isWide(c) ? `500 ${Math.round(o.fs * 0.88)}px "Sans SC"` : `500 ${o.fs}px "Mono"`;
    h('i', 'bar', cell);
    cells[i] = cell;
  }
  const api = { el, cells, cw, from, to: to_, x: o.x, y: o.y, h: chh, X: (i) => o.x + (i - from) * cw };
  if (o.state) {
    const last = {};
    F((t) => {
      const st = o.state(t) || {};
      for (let i = from; i < to_; i++) {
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

// ── what、scan、end 三场共用的版面：大号正则在上，字带居中，下面一排「找到的」结果。摆在同一处，换场时不动不闪 ──
const TP = { x: 102, y: 486, cw: 44, fs: 40 };            // 39 格 × 44 = 1716，左右各留 102
const PAT = { x: 120, y: 150, fs: 128 };                  // 大号正则：一个字符宽约 77
const RES = { x: 120, y: 760 };                           // 结果一排

// 结果一排：「找到 N 处」+ 每一处的文字。items(t) 返回 [[文字, 种类, 出现的时刻], …]，或 { list, n }（列表截断时 n 是真实处数）。
// 每一块按自己出现的时刻淡入（只由 t 决定）；内容变了才重排
function resultRow(parent, items, o = {}) {
  const el = h('div', 'res-row', parent); px(el, o.x != null ? o.x : RES.x, o.y != null ? o.y : RES.y);
  const head = h('div', 'res-h', el);
  const list = h('div', 'res-l', el);
  let lastKey = null, born = [];
  F((t) => {
    const r = items(t) || [], it = Array.isArray(r) ? r : r.list, n = Array.isArray(r) ? it.length : r.n;
    const key = n + '#' + it.map((x) => x.slice(0, 2).join(':')).join('|');
    if (key !== lastKey) {
      head.innerHTML = tr(`找到 <b>${n}</b> 处`, `<b>${n}</b> found`);
      list.innerHTML = it.map(([s_, k]) => `<span class="chip k-${k}">${esc(s_)}</span>`).join('');
      lastKey = key;
    }
    born = it.map((x) => (x[2] == null ? -Infinity : x[2]));
    [...list.children].forEach((c, i) => { c.style.opacity = ease.out3(clamp((t - born[i]) / 0.3)).toFixed(3); });
  });
  return el;
}

// ── 卡片与引文 ──
function card(parent, x, y, w, lines) {
  const e = h('div', 'card', parent); px(e, x, y, w);
  for (const [cls, html] of lines) h('div', cls, e, html);
  return e;
}
// 引文：中文在前（观众读得快），外文原句在后作出处，最后一行是出处
function quote(parent, x, y, w, zh, en, by) {
  const e = h('div', 'quote', parent); px(e, x, y, w);
  h('div', 'zh', e, zh); if (en) h('div', 'en', e, en); if (by) h('div', 'by', e, by);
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
// 停留：只朝一个方向极慢横移（一屏合计不超过 32 像素、每秒不超过 2 像素），不缩放
function drift(cam, s, dir = 1) {
  const hold = s.end - s.start + XF, dx = Math.min(32, 1.4 * hold) * dir;
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [[s.start + 0.05, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
}

// ── 年份轴：hist 与 status 两场共用，摆在同一处。keys: [[时刻, 年份], …]，游标在两年之间平滑移动 0.8 秒 ──
const AX = { x: 200, y: 136, w: 1520, y0: 1945, y1: 2030 };
const yearX = (y) => AX.x + (y - AX.y0) / (AX.y1 - AX.y0) * AX.w;
function yearAxis(parent, keys, labels, tIn) {
  const e = h('div', 'axis', parent); px(e, 0, 0, 1920, AX.y + 70);
  const line = blk(e, '', AX.x, AX.y, AX.w, 2); line.style.background = '#3A3C48';
  for (let y = 1950; y <= 2030; y += 10) { const tk = blk(e, '', yearX(y) - 1, AX.y - 6, 2, 14); tk.style.background = '#3A3C48'; }
  const lab = labels.map(([y, s]) => { const l = h('div', 'yr', e, s); px(l, yearX(y) - 50, AX.y + 18, 100); l.style.textAlign = 'center'; return [y, l]; });
  const cur = blk(e, '', 0, AX.y - 18, 5, 38); cur.style.background = 'var(--quant)';
  let last = null;
  F((t) => {
    let yv = keys[0][1];
    for (let i = 0; i < keys.length; i++) {
      const [tk, yr] = keys[i];
      if (t >= tk) { const prev = i ? keys[i - 1][1] : yr; yv = prev + (yr - prev) * ease.io3(clamp((t - tk) / 0.8)); }
    }
    const k = yv.toFixed(2);
    if (k === last) return; last = k;
    cur.style.left = (yearX(yv) - 2.5).toFixed(1) + 'px';
    for (const [y, l] of lab) l.className = 'yr' + (Math.abs(y - yv) < 0.5 ? ' on' : '');
  });
  if (tIn != null) wipe(e, tIn, { dir: 'l', d: 0.6 });
  return e;
}

// ── 走法树：起点 → 岔口 → 岔口 → 四个尽头，只有最后一个通到终点 ──
// 讲「电脑怎么试」：mode 'back' 一个点按顺序走，走到死路就退回上一个岔口换一条（回溯）；
// mode 'par' 每到岔口分成几个点同时往前走，死路上的点熄灭，一遍走完（汤普森 1968）。
// 两种走法每走一段用同样的时间 seg，所以 par 只要 4 段，back 要 12 段。run(t0) 返回走完的时刻。
function pathTree(parent, x, y, w, hh, mode, o = {}) {
  const el = h('div', 'abs ptree', parent); px(el, x, y, w, hh);
  const s = svg('svg', { width: w, height: hh, viewBox: `0 0 ${w} ${hh}` }, el); s.style.overflow = 'visible';
  const note = h('div', 'abs', el, tr('示意', 'schematic')); css(note, { left: (w - 52) + 'px', top: '-40px', font: '500 24px "Sans SC"', color: '#8E8D9A' });   // 树的形状是设定的，段数不是实测
  const X = [0.03, 0.25, 0.5, 0.75, 0.97].map((k) => k * w);
  const cy = hh / 2, d1 = hh * 0.27, d2 = hh * 0.15;
  const N = {
    S: [X[0], cy], A: [X[1], cy], B0: [X[2], cy - d1], B1: [X[2], cy + d1],
    C0: [X[3], cy - d1 - d2], C1: [X[3], cy - d1 + d2], C2: [X[3], cy + d1 - d2], C3: [X[3], cy + d1 + d2], G: [X[4], cy + d1 + d2],
  };
  const EK = ['S-A', 'A-B0', 'A-B1', 'B0-C0', 'B0-C1', 'B1-C2', 'B1-C3', 'C3-G'];
  const edge = {}, top = {};
  for (const k of EK) {
    const [a, b] = k.split('-'), [x1, y1] = N[a], [x2, y2] = N[b];
    const mx = (x1 + x2) / 2, d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
    edge[k] = svg('path', { d, fill: 'none', stroke: '#3A3C48', 'stroke-width': o.sw || 7, 'stroke-linecap': 'round' }, s);
    top[k] = svg('path', { d, fill: 'none', stroke: '#4FD6E0', 'stroke-width': o.sw || 7, 'stroke-linecap': 'round', opacity: 0 }, s);
  }
  // 死路：尽头一道短墙；终点：一个方块
  const walls = {};
  for (const k of ['C0', 'C1', 'C2']) { const [cx, yy] = N[k]; walls[k] = svg('rect', { x: cx + 6, y: yy - 22, width: 7, height: 44, fill: '#4A4C58' }, s); }
  const goal = svg('rect', { x: N.G[0] - 18, y: N.G[1] - 18, width: 36, height: 36, fill: 'none', stroke: '#4A4C58', 'stroke-width': 5 }, s);
  const start = svg('rect', { x: N.S[0] - 12, y: N.S[1] - 12, width: 24, height: 24, fill: '#8E8D9A' }, s);
  // 死路上的叉：两道红线，碰到时画出来
  const cross = {};
  for (const k of ['C0', 'C1', 'C2']) {
    const [cx, yy] = N[k], g = svg('g', { opacity: 0 }, s);
    svg('path', { d: `M${cx + 30},${yy - 14} L${cx + 58},${yy + 14} M${cx + 58},${yy - 14} L${cx + 30},${yy + 14}`, stroke: '#FF4D4D', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
    cross[k] = g;
  }
  const dots = [0, 1, 2, 3].map(() => svg('circle', { r: o.r || 14, fill: '#4FD6E0', opacity: 0 }, s));
  const seg = o.seg || 0.42;
  // 路线：back 是一串首尾相接的段（含退回的段）；par 是 4 步，每步若干段同时走
  const BACK = [['S', 'A'], ['A', 'B0'], ['B0', 'C0'], ['C0', 'B0'], ['B0', 'C1'], ['C1', 'B0'], ['B0', 'A'], ['A', 'B1'], ['B1', 'C2'], ['C2', 'B1'], ['B1', 'C3'], ['C3', 'G']];
  const PAR = [[['S', 'A']], [['A', 'B0'], ['A', 'B1']], [['B0', 'C0'], ['B0', 'C1'], ['B1', 'C2'], ['B1', 'C3']], [['C3', 'G']]];
  const ek = (a, b) => (edge[a + '-' + b] ? a + '-' + b : b + '-' + a);
  const along = (a, b, k) => { const p = edge[ek(a, b)], L = p.getTotalLength(), pt = p.getPointAtLength(edge[a + '-' + b] ? k * L : (1 - k) * L); return [pt.x, pt.y]; };
  const lens = {}; for (const k of EK) lens[k] = edge[k].getTotalLength();
  let runs = [];
  const api = {
    el, seg, mode,
    run(t0) { runs.push(t0); return t0 + seg * (mode === 'back' ? BACK.length : PAR.length) + 0.1; },
    steps: mode === 'back' ? BACK.length : PAR.length,
  };
  let lastKey = null;
  const RED = '#FF4D4D';
  F((t) => {
    const t0 = runs.filter((r) => r <= t + 1e-6).pop();
    const st = { col: {}, dots: [], cross: {}, goal: false };
    if (t0 != null) {
      const k = (t - t0) / seg;
      if (mode === 'back') {
        const end = k >= BACK.length, i = end ? BACK.length - 1 : Math.max(0, Math.floor(k)), f = end ? 1 : clamp(k - i);
        for (let j = 0; j <= i; j++) {
          const [a, b] = BACK[j], key = ek(a, b), fwd = !!edge[a + '-' + b], p = j < i ? 1 : f;
          if (fwd) st.col[key] = [ '#4FD6E0', p ];
          else st.col[key] = [ RED, 1 ];                                  // 退回去：这一段是死路，整段变暗红
          if (cross[b] && p >= 0.98) st.cross[b] = 1;
          if (!fwd) st.cross[a] = 1;
        }
        const [a, b] = BACK[i];
        st.dots.push(along(a, b, f));
        st.goal = end;
      } else {
        const end = k >= PAR.length, i = end ? PAR.length - 1 : Math.max(0, Math.floor(k)), f = end ? 1 : clamp(k - i);
        for (let j = 0; j <= i; j++) for (const [a, b] of PAR[j]) {
          const p = j < i ? 1 : f, hit = cross[b] && p >= 0.98;
          st.col[ek(a, b)] = [ hit ? RED : '#4FD6E0', p ];
          if (hit) st.cross[b] = 1;
        }
        for (const [a, b] of PAR[i]) if (!(cross[b] && f >= 0.98)) st.dots.push(along(a, b, f));
        st.goal = end;
      }
    }
    const key = JSON.stringify(st);
    if (key === lastKey) return; lastKey = key;
    for (const k of EK) {
      const c = st.col[k], p = top[k];
      if (!c) { p.setAttribute('opacity', 0); continue; }
      p.setAttribute('opacity', c[0] === RED ? 0.5 : 1); p.setAttribute('stroke', c[0]);
      p.style.strokeDasharray = c[1] >= 1 ? '' : `${(c[1] * lens[k]).toFixed(1)} ${(lens[k] + 20).toFixed(1)}`;
    }
    for (const k in cross) cross[k].setAttribute('opacity', st.cross[k] ? 1 : 0);
    for (const k in walls) walls[k].setAttribute('fill', st.cross[k] ? '#FF4D4D' : '#4A4C58');
    goal.setAttribute('stroke', st.goal ? '#A6E35A' : '#4A4C58'); goal.setAttribute('fill', st.goal ? '#A6E35A' : 'none');
    dots.forEach((d, i) => { const q = st.dots[i]; if (q) { d.setAttribute('cx', q[0].toFixed(1)); d.setAttribute('cy', q[1].toFixed(1)); d.setAttribute('opacity', 1); } else d.setAttribute('opacity', 0); });
  });
  return api;
}
