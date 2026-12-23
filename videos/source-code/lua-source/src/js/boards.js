// 整屏的大画面（第 11 稿起）。一章里最要紧的那一下，把小块的源码与示意图都收走，换成铺满屏幕的一张图。
// 板子盖在 world 之上：在场时场景内容（world）按 veil() 让位，导读句与左上角的文件名照旧。
// 板子里的一切都由 t 直接算出，不登记补间；元素用 el.show / paint / say / move 描述自己在各时刻的样子。
const VEIL = { wins: {}, ready: {} };
function boardShown(sceneId, t) {
  let k = 0;
  // 相邻两块板子之间不到 1 秒的空当也算板子在场：场景原来的画面不在换板的一瞬间透出来
  const W = VEIL.wins[sceneId] || [];
  if (W.length && VEIL.ready[sceneId] !== W.length) {
    W.sort((p, q) => p[0] - q[0]);
    for (let i = 0; i + 1 < W.length; i++) if (W[i + 1][0] - W[i][1] > -0.7 && W[i + 1][0] - W[i][1] < 1) W[i][1] = W[i + 1][0] + 0.7;
    VEIL.ready[sceneId] = W.length;
  }
  for (const [a, b] of W) k = Math.max(k, clamp(Math.min((t - a) / 0.3, (b - t) / 0.3)));
  return k * k * (3 - 2 * k);
}
// 场景内容的让位：四行输出的板子与整屏板共用。放到帧函数的最前面，场景里的高亮条读 world 的不透明度时拿到的才是这一帧的值
function veilWorld(sceneId, world) {
  if (VEIL.ready[sceneId]) return;
  VEIL.ready[sceneId] = true;
  FF.unshift((t) => {
    const v = (1 - Math.max(fourLinesShown(sceneId, t), boardShown(sceneId, t))).toFixed(3);
    if (world.style.opacity !== v) world.style.opacity = v;
  });
}

const bdSm = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const bdHex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const bdMix = (a, b, k) => (k <= 0 ? a : k >= 1 ? b : 'rgb(' + bdHex(a).map((v, i) => Math.round(v + (bdHex(b)[i] - v) * k)).join(',') + ')');
// 色彩语义与全片一致：navy = 正在讲 / 黑色标记，lav = 讲过 / 灰色标记，white，ink = C 一侧
const BD = {
  white: { fill: '#FFFFFF', stroke: '#000080', color: '#000080' }, plain: { fill: '#FFFFFF', stroke: '#CCCCCC', color: '#5A5A5A' },
  lav: { fill: '#D0D0FF', stroke: '#000080', color: '#000080' }, sheet: { fill: '#F6F7FC', stroke: '#CCCCCC', color: '#000080' },
  navy: { fill: '#000080', stroke: '#000080', color: '#FFFFFF' }, ink: { fill: '#18181F', stroke: '#000000', color: '#FFFFFF' },
};

// board(场景 id, { from, to, back })：back 是场景内容回来的时刻（下一块板子紧接着来时，写成它的 from 之后）
function board(id, o) {
  const s = L.scenes.find((x) => x.id === id), root = document.getElementById('sc-' + id), world = root.querySelector(':scope > .world');
  veilWorld(id, world);
  (VEIL.wins[id] = VEIL.wins[id] || []).push([o.from, o.back]);
  // 场景在这段里原有的音效属于被盖住的画面，撤掉
  for (let i = SFX.length - 1; i >= 0; i--) if (SFX[i].t > o.from + 0.02 && SFX[i].t < o.to - 0.05) SFX.splice(i, 1);
  // 左上角的文件名：这一段换成板子自己的；场景内容回来时恢复它该有的那一个
  if (o.files) {
    const inside = (f) => f.t >= o.from - 0.01 && f.t < Math.min(o.back, s.end), old = window.HUD_FILES.filter((f) => f.t >= s.start && f.t < Math.min(o.back, s.end)).sort((a, b) => a.t - b.t).pop();
    window.HUD_FILES = window.HUD_FILES.filter((f) => !inside(f));
    window.HUD_FILES.push({ t: o.from, name: '' }, ...o.files.map(([t, name]) => ({ t, name })));
    if (o.back < s.end && old) window.HUD_FILES.push({ t: o.back, name: old.name });
  }
  const el = h('div', 'abs board', root);
  const ticks = [];
  F((t) => {
    const on = t >= o.from && t < o.to;
    if (el._on !== on) { el._on = on; el.style.display = on ? '' : 'none'; }
    if (!on) return;
    const v = bdSm(Math.min((t - o.from - 0.1) / 0.3, o.hold ? 1 : (o.to - 0.05 - t) / 0.25)).toFixed(3);
    if (el.style.opacity !== v) el.style.opacity = v;
    for (const fn of ticks) fn(t);
  });
  const api = { el, s, tick: (fn) => ticks.push(fn), T0: o.from, T1: o.to };
  // 元素的共同行为
  const wrap = (e, base) => {
    const st = { win: null, paint: null, say: null, move: null };
    const w = { e, base, st, on: (t) => !st.win || st.win.some((q) => q.k > 0.5 && t >= q.a + q.d * 0.6 && t < q.b),
      // show(起, 止, { d, dy, dx, a })；可多次调用，多段出场
      show(a, b = Infinity, q = {}) { (st.win = st.win || []).push({ a, b, d: q.d || 0.4, out: q.out || 0.3, dy: q.dy || 0, dx: q.dx || 0, k: q.a != null ? q.a : 1 }); return w; },
      // paint([[时刻, 'navy' | {fill,stroke,color}], …])：到点后 0.25 秒内换色
      paint(fr, d = 0.25) { st.paint = fr.map(([t, c]) => [t, typeof c === 'string' ? BD[c] : c]); st.pd = d; return w; },
      say(fr) { st.say = fr; return w; },
      move(fr) { st.move = fr; return w; },
    };
    ticks.push((t) => {
      if (st.win) {
        let v = 0, x = 0, y = 0;
        for (const q of st.win) {
          const i = bdSm((t - q.a) / q.d), k = i * (q.b === Infinity ? 1 : 1 - bdSm((t - q.b) / q.out));
          if (k * q.k > v) { v = k * q.k; const u = 1 - ease.out3(clamp((t - q.a) / (q.d * 1.4))); x = q.dx * u; y = q.dy * u; }
        }
        const os = v.toFixed(3); if (e.style.opacity !== os) e.style.opacity = os;
        const vis = v > 0.002 ? 'visible' : 'hidden'; if (e.style.visibility !== vis) e.style.visibility = vis;
        w._tx = x; w._ty = y;
      }
      let mx = 0, my = 0;
      if (st.move) {
        let cur = { ...base };
        for (const [a, to, d = 0.7] of st.move) { if (t < a) break; const k = bdSm((t - a) / d), nx = { ...cur, ...to }; for (const p of ['x', 'y', 'w', 'h', 'fs']) if (nx[p] != null) cur[p] = lerp(cur[p], nx[p], k); }
        mx = cur.x - base.x; my = cur.y - base.y;
        if (cur.w != null) { e.style.width = cur.w.toFixed(1) + 'px'; e.style.height = cur.h.toFixed(1) + 'px'; }
        if (cur.fs != null) e.style.fontSize = cur.fs.toFixed(2) + 'px';
      }
      if (st.win || st.move) { const tr = `translate(${((w._tx || 0) + mx).toFixed(2)}px, ${((w._ty || 0) + my).toFixed(2)}px)`; if (e.style.transform !== tr) e.style.transform = tr; }
      if (st.paint) {
        let c = st.paint[0][1];
        for (let i = 1; i < st.paint.length; i++) { const [a, n] = st.paint[i]; if (t < a) break; const k = bdSm((t - a) / st.pd); c = k >= 1 ? n : { fill: bdMix(c.fill, n.fill, k), stroke: bdMix(c.stroke, n.stroke, k), color: k < 0.5 ? c.color : n.color }; if (k < 1) break; }
        if (e.style.backgroundColor !== c.fill) e.style.backgroundColor = c.fill;
        e.style.borderColor = c.stroke; e.style.color = c.color;
      }
      if (st.say) { let v = st.say[0][1]; for (const [a, x] of st.say) if (t >= a) v = x; if (w._said !== v) { w._said = v; w.v.innerHTML = v; } }
    });
    return w;
  };
  // 登记给讲读标记（marks.js）用
  const reg = (w, kind, text) => { BOARD_ITEMS.push({ b: api, e: w.e, v: w.v, kind, on: w.on, text: (t) => { let x = text; for (const [a, y] of w.st.say || []) if (t >= a) x = y; return x; },
    paints: () => (w.st.paint || []).map((p) => p[0]), fill: (t) => { let f = w.fill0; for (const [a, c] of w.st.paint || []) if (t >= a + 0.12) f = c.fill; return f; } }); return w; };
  // 方块：box(x, y, w, h, 文字, { style, size, mono, dash, bw, round, align })
  api.box = (x, y, w, hh, text = '', q = {}) => {
    const c = typeof q.style === 'object' ? q.style : BD[q.style || 'white'], e = h('div', 'abs bd-box', el);
    px(e, x, y, w, hh);
    css(e, { backgroundColor: q.dash ? 'transparent' : c.fill, borderColor: c.stroke, color: c.color, borderWidth: (q.bw != null ? q.bw : 3) + 'px', borderStyle: q.dash ? 'dashed' : 'solid',
      fontSize: (q.size || 32) + 'px', borderRadius: q.round ? '50%' : '0', justifyContent: q.align === 'left' ? 'flex-start' : 'center', padding: q.align === 'left' ? '0 22px' : '0', textAlign: q.align === 'left' ? 'left' : 'center' });
    if (q.mono) e.style.fontFamily = '"Mono","Sans SC"';
    if (q.bold) e.style.fontWeight = '700';
    const v = h('span', 'v', e, text), o2 = wrap(e, { x, y, w, h: hh, fs: q.size || 32 }); o2.v = v; o2.fill0 = c.fill; return reg(o2, 'box', text || q.name || '');   // name：没有字的底块起个名，讲读标记据此找到它
  };
  // 文字：text(x, y, 文字, { size, color, mono, w（定宽居中）})
  api.text = (x, y, text, q = {}) => {
    const e = h('div', 'abs bd-text', el); px(e, x, y, q.w);
    css(e, { fontSize: (q.size || 30) + 'px', color: q.color || NAVY, textAlign: q.w ? (q.align || 'center') : 'left' });
    if (q.mono) e.style.fontFamily = '"Mono","Sans SC"';
    if (q.bold) e.style.fontWeight = '700';
    const v = h('span', 'v', e, text), o2 = wrap(e, { x, y }); o2.v = v; return reg(o2, 'text', text);
  };
  // 线：line(路径, { color, w, arrow, dash }).show(起, 止, 描线时长)
  api.ov = overlay(el); api.top = overlay(el); api.top.style.zIndex = 5;      // 两层线：方块之下，与方块之上（q.top）
  api.line = (d, q = {}) => {
    const p = path(q.top ? api.top : api.ov, d, q.color || 'navy', { w: q.w || 4, arrow: q.arrow !== false, dashed: q.dash });
    if (q.dash) p.setAttribute('stroke-dasharray', q.dash === true ? '12 9' : q.dash);
    const len = p.getTotalLength(), wins = [], head = p.getAttribute('marker-end') || 'none', o2 = { p, show(a, b = Infinity, dd = 0.6) { wins.push([a, b, dd]); return o2; } };
    ticks.push((t) => {
      let k = 0, v = 0;
      for (const [a, b, dd] of wins) if (t >= a && t < b + 0.3) { k = bdSm((t - a) / dd); v = b === Infinity ? 1 : 1 - bdSm((t - b) / 0.3); }
      const vis = k > 0.01 && v > 0.002 ? 'visible' : 'hidden'; if (p.style.visibility !== vis) p.style.visibility = vis;
      p.style.opacity = q.dash ? (k * v).toFixed(3) : v.toFixed(3);
      if (q.arrow !== false) { const mk = q.dash || k > 0.86 ? head : 'none'; if (p.style.markerEnd !== mk) p.style.markerEnd = mk; }   // 线描到头，箭头才露出来
      if (!q.dash) p.style.strokeDasharray = `${(len * k).toFixed(1)} ${(len + 10).toFixed(1)}`;
    });
    return o2;
  };
  // 源码：src([[时刻, 行, [[第几行, 起, 止]…]]…], { x, y, w, size, kind })。换段时旧段先退净，新段再进
  api.src = (parts, q = {}) => parts.map(([t0, lines, foc = [], kind], i) => {
    const c = code(el, { x: q.x || 120, y: q.y, w: q.w || 1680, kind: kind || q.kind || 'c', size: q.size || 30, lines });
    const nx = parts[i + 1], w = wrap(c.el, { x: q.x || 120, y: q.y });
    w.show(t0, nx ? nx[0] - 0.05 : (q.until || Infinity), { d: 0.25, out: 0.18 });
    for (const [r, a, b] of foc) hl(c.rows[r], a, b);
    lines.forEach((ln, j) => BOARD_ITEMS.push({ b: api, e: c.rows[j], kind: 'row', no: ln[0], on: w.on }));
    return c;
  });
  api.gloss = (x, y, w, term, text, a, b) => { const e = gloss(el, { x, y, w, term, text }), o2 = wrap(e, { x, y }); return o2.show(a, b, { d: 0.35 }); };
  api.sfx = (n, t, g, p) => sfx(n, t, { g, p });
  return api;
}

function buildBoards() { boardsIntro(); boardsMap(); boardsValue(); boardsLex(); boardsParse(); boardsParse2(); boardsCode(); boardsVm(); boardsCall(); boardsClosure(); boardsTable(); boardsMeta(); boardsError(); boardsCoro(); boardsGC0(); boardsGC(); boardsCapi(); boardsVersions(); boardsEnd(); buildMarks(); }
