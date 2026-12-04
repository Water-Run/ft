// 本片的部件（方向 A「桶阵」）：桶阵、字节条、终端、面板、注解、块与标签。画面上的数字一律取自 window.DATA（tools/gen_data.py 由实验回显生成）。
// 平涂：不用阴影、渐变。所有出现、消失都由登记函数在时间线上完成，构建函数里只建元素。
const C = {
  midnight: '#091a23', dusk: '#163341', dusk9: '#0d212c', dusk90: '#2d4754', dusk70: '#5c707a', dusk50: '#8a99a0', dusk30: '#b9c2c6', dusk10: '#d9d9d9',
  red: '#ff4438', redDeep: '#8a221c', redSoft: '#fd736a', sky: '#80dbff', yellow: '#dcff1e', violet: '#c795e3', white: '#ffffff',
};
// 桶里键数 0…6 的颜色：越亮键越多；0 是空桶
const SHADE = ['#14303c', '#7d929b', '#b3c1c7', '#dbe3e6', '#f0f4f5', '#ffffff', '#ffffff'];
const D = window.DATA, B = D.buckets;
const fmt = (n) => Number(n).toLocaleString('en-US');
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

const P = {
  // 绝对定位的一块字
  txt(parent, x, y, html, cls = '', style = '') { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); if (style) e.style.cssText += ';' + style; return e; },
  label(parent, x, y, s, style = '') { return P.txt(parent, x, y, s, 'lab', style); },
  note(parent, x, y, s, style = '') { return P.txt(parent, x, y, s, 't-note nw', style); },
  // 页顶：章号 · 章名 · 小节（随章节卡之后出现）
  crumb(parent, s, sec, t) { const e = h('div', 'crumb', parent, `<b>${s.chap[0]} ${s.chap[1]}</b>${sec ? ' · ' + sec : ''}`); show(e, t, { y: -10, d: 0.5 }); return e; },
  // 术语注解：第一句是定义
  gloss(parent, x, y, w, word, def, key) { const e = h('div', 'gloss', parent, `<b>${word}</b>${def}`); px(e, x, y, w); e.dataset.gloss = key || word; return e; },
  panel(parent, x, y, w, hh, title, disk) { const e = h('div', 'panel' + (disk ? ' disk' : ''), parent, title ? `<div class="ttl">${title}</div>` : ''); px(e, x, y, w, hh); return e; },
  blk(parent, cls, x, y, w, hh, html, fs = 34) { const e = h('div', 'blk ' + cls, parent, html); px(e, x, y, w, hh); e.style.fontSize = fs + 'px'; return e; },
  res(parent, x, y, s, cls = 'red') { const e = h('div', 'res ' + cls, parent, s); px(e, x, y); return e; },
  tag(parent, cls, x, y, s) { const e = h('div', 'tag ' + cls, parent, s); px(e, x, y); return e; },
  box(parent, x, y, w, hh, style) { const e = h('div', 'abs', parent); px(e, x, y, w, hh); e.style.cssText += ';' + style; return e; },
  // 终端：line() 逐行加入；type 为真时按打字机敲出（人敲的命令），否则整行瞬间出现（输出）
  term(parent, x, y, w, hh) {
    const el = h('div', 'term', parent); px(el, x, y, w, hh);
    const api = {
      el,
      prompt: '<span class="p">127.0.0.1:6379&gt;</span> ',
      line(html, t, o = {}) {
        const ln = h('div', 'tline', el);
        if (o.type) { const pre = o.prompt === false ? '' : api.prompt; ln.innerHTML = ''; appear(ln, t); const end = typeText(ln, pre + `<span class="c">${html}</span>`, t, o.cps || 26, { cursorUntil: o.cursorUntil != null ? o.cursorUntil : t + 99, sfxGain: 0.5 }); ln._end = end; }
        else { ln.innerHTML = html; appear(ln, t); }
        return ln;
      },
    };
    return api;
  },
  // 桶阵：opt.cols（缺省 128）、opt.n（画多少个桶，缺省 8192）、opt.counts（每个桶的键数数组）、opt.color(i, k)、opt.empty
  grid(parent, x, y, cell, gap, opt = {}) {
    const cols = opt.cols || 128, n = opt.n || B.size, rows = Math.ceil(n / cols);
    const w = cols * (cell + gap) - gap, hh = rows * (cell + gap) - gap;
    const cv = h('canvas', 'abs', parent); cv.width = w * 2; cv.height = hh * 2; px(cv, x, y, w, hh);
    const c = cv.getContext('2d'); c.scale(2, 2);
    const counts = opt.counts || [...B.counts].map(Number);
    for (let i = 0; i < n; i++) {
      const k = opt.empty ? 0 : counts[i];
      c.fillStyle = opt.color ? opt.color(i, k) : SHADE[Math.min(k, 6)];
      c.fillRect((i % cols) * (cell + gap), Math.floor(i / cols) * (cell + gap), cell, cell);
    }
    const img = freeze(cv); img.className = 'abs';
    img.style.background = C.midnight;   // 格子之间的缝垫午夜蓝
    if (opt.name) img.dataset.name = opt.name;
    return { img, w, h: hh, x, y, cell, gap, cols, at: (i) => [x + (i % cols) * (cell + gap) + cell / 2, y + Math.floor(i / cols) * (cell + gap) + cell / 2] };
  },
  // 写入前 n 个键之后每个桶的键数（按 user:1 … user:4096 的写入顺序）；mod 为桶数（4096 时取低 12 位）
  countsAfter(n, mod = 8192) { const a = new Array(mod).fill(0); for (let i = 0; i < n; i++) a[B.order[i] % mod]++; return a; },
  // Alice 的 27 个字节；segs 的颜色按段（总长、项数、name、Alice、age、42、结束）
  LP: () => D.listpack.hex.match(/../g),
  bytes(parent, x, y, opt = {}) {
    const seg = D.listpack.parts, sz = opt.size || 52, gapIn = opt.gapIn != null ? opt.gapIn : 2, gapSeg = opt.gapSeg != null ? opt.gapSeg : 10;
    const cols = opt.colors || [C.dusk90, C.dusk90, C.dusk, C.redDeep, C.dusk, C.redDeep, C.dusk90];
    const bs = opt.bytes || P.LP();
    const el = h('div', 'bytes', parent); px(el, x, y);
    const spans = [], segX = [];
    let cx = 0;
    bs.forEach((b, i) => {
      const k = seg.findIndex((p) => i >= p.from && i < p.from + p.len), p = seg[k];
      if (i === p.from) segX[k] = cx;
      const sp = h('span', 'byte', el, b);
      const last = i === p.from + p.len - 1;
      css(sp, { width: sz + 'px', background: cols[k], marginRight: (last ? gapSeg : gapIn) + 'px', fontSize: Math.round(sz * 0.62) + 'px', lineHeight: Math.round(sz * 1.08) + 'px' });
      spans.push(sp);
      cx += sz + (last ? gapSeg : gapIn);
    });
    const labels = [];
    if (opt.labels !== false) seg.forEach((p, k) => { const lb = P.txt(parent, x + segX[k], y + Math.round(sz * 1.08) + 10, p.what, 'nw', `font-size:26px;color:${C.dusk30}`); labels.push(lb); });
    return { el, spans, segX, width: cx - gapSeg, labels, sz };
  },
  // 一条横线 / 折线（SVG），返回 path；颜色用 PALETTE 的名字
  line(ov, d, color = 'mute', o = {}) { const e = path(ov, d, color, { arrow: false, w: 2.5, ...o }); e.setAttribute('stroke-linecap', 'butt'); return e; },   // 平头：描线之前不留圆点
};

// 高亮一格：小方框随时刻亮起
P.ring = (parent, cx, cy, r, color = C.red, w = 3) => P.box(parent, cx - r, cy - r, 2 * r, 2 * r, `border:${w}px solid ${color};border-radius:2px`);

// 焦点：旁白讲到哪一块，画面上其余的内容退淡（经验规则 F29「暂时不讲的部分退淡」），讲到的那一块保持原样。不加底板、不画框。
// steps：[[时刻, [x, y, w, h] | null], …]。矩形只是「指哪一块」的提示：所有场景建好之后，把时间线拨到这一步的几个时刻，
// 取中心落在提示框里、此刻真正看得见的元素作焦点；这一步里新出现的元素也算焦点（不让刚进场的东西一出来就是暗的）。
// 与焦点相交的文字一并算进去（不把一行字压暗一半）。一个焦点也没有、或者焦点之外没有别的内容时，不退淡。
// 退淡层是一张 SVG：全屏午夜蓝半透明，焦点处挖空；切换 0.35 秒交叉淡变。画面只由 t 决定（构建期一次算定）。
let SPOTQ = null;
P.spot = (world, steps) => {
  if (!SPOTQ) {
    SPOTQ = [];
    const p = Promise.resolve().then(() => Promise.all(window.PENDING.filter((x) => x !== p))).then(spotResolve);
    window.PENDING.push(p);
  }
  const st = [];
  for (const s of steps.filter((x) => x && Number.isFinite(x[0])).sort((a, b) => a[0] - b[0])) if (!st.length || s[0] - st[st.length - 1][0] >= 0.4) st.push(s);
  SPOTQ.push({ world, st });
};
function spotResolve() {
  const PAD = 12, FADE = 0.35, DIM = 0.36;
  const opaque = (c) => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
  for (const { world, st } of SPOTQ) {
    const cands = [];
    for (const e of world.querySelectorAll('*')) {
      if (!(e instanceof HTMLElement)) continue;
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const cs = getComputedStyle(e);
      const deco = opaque(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0;
      if (!own && !deco && e.tagName !== 'IMG') continue;
      const b = box(e);
      if (b.w < 2 || b.h < 2 || b.w > 1800) continue;
      cands.push({ e, b, text: own, deco });
    }
    // 只读 GSAP 写在元素上的行内样式，不调 getComputedStyle（拨一次时间线就整页重算样式，会很慢）
    const seen = (e) => {
      let a = 1;
      for (let n = e; n && n !== world; n = n.parentElement) {
        if (n.style.visibility === 'hidden' || n.style.display === 'none') return false;
        if (n.style.opacity !== '') a *= parseFloat(n.style.opacity);
        if (/100%/.test(n.style.clipPath || '')) return false;   // 擦入之前整块被裁掉
      }
      return a > 0.3;
    };
    // 此刻的位置：布局位置加上沿途各层的 GSAP 位移
    const at = (c) => {
      let dx = 0, dy = 0;
      for (let n = c.e; n && n !== world; n = n.parentElement) { dx += +gsap.getProperty(n, 'x') || 0; dy += +gsap.getProperty(n, 'y') || 0; }
      return { x: c.b.x + dx, y: c.b.y + dy, r: c.b.r + dx, b: c.b.b + dy };
    };
    const hit = (a, b) => a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;
    const inside = (p, a) => p.x >= a.x - 2 && p.r <= a.r + 2 && p.y >= a.y - 2 && p.b <= a.b + 2;
    const veils = st.map((s, i) => {
      if (!s[1]) return null;
      const t0 = s[0], t1 = st[i + 1] ? st[i + 1][0] : t0 + 4;
      const ts = t1 - t0 < 1.2 ? [t0 + Math.min(0.5, (t1 - t0) / 2)] : [t0 + 0.4, (t0 + t1) / 2, t1 - 0.3];
      const [x, y, w, hh] = s[1], R = { x, y, r: x + w, b: y + hh };
      const holes = new Map(), others = [];
      const add = (c, r) => { const u = holes.get(c); holes.set(c, u ? { x: Math.min(u.x, r.x), y: Math.min(u.y, r.y), r: Math.max(u.r, r.r), b: Math.max(u.b, r.b) } : r); };
      tl.time(t0 - 0.05, false);
      const before = new Set(cands.filter((c) => seen(c.e)));
      ts.forEach((tm, k) => {
        tl.time(tm, false);
        for (const c of cands) {
          if (!seen(c.e)) continue;
          const r = at(c), cx = (r.x + r.r) / 2, cy = (r.y + r.b) / 2;
          if (cx >= R.x && cx <= R.r && cy >= R.y && cy <= R.b) add(c, r);          // 提示框里的
          else if (!before.has(c)) add(c, r);                                       // 这一步里新出现的
          else if (k === 0) others.push([c, r]);
        }
      });
      if (!holes.size) return null;
      // 焦点在一个看得见的框（面板、终端、卡片）里面：整个框都算焦点，不在框里挖出一块块亮斑
      tl.time(ts[0], false);
      const boxes = cands.filter((c) => c.deco && seen(c.e)).map((c) => at(c)).filter((r) => (r.r - r.x) * (r.b - r.y) < 0.45 * 1920 * 1080);
      for (const [c, u] of [...holes]) {
        let best = null;
        for (const r of boxes) if (r.x <= u.x + 1 && r.y <= u.y + 1 && r.r >= u.r - 1 && r.b >= u.b - 1 && (r.r - r.x) * (r.b - r.y) > (u.r - u.x) * (u.b - u.y) * 1.05) if (!best || (r.r - r.x) * (r.b - r.y) > (best.r - best.x) * (best.b - best.y)) best = r;
        if (best) holes.set(c, { x: best.x, y: best.y, r: best.r, b: best.b });
      }
      // 与焦点相交的文字一并算进焦点
      for (let pass = 0; pass < 2; pass++) for (const [c, r] of others) if (!holes.has(c) && c.text && [...holes.values()].some((u) => hit(u, r))) add(c, r);
      // 焦点之外还剩什么：剩下的都在焦点里面（或只剩空的框）就不退淡
      const hs = [...holes.values()];
      const rest = others.filter(([c, r]) => !holes.has(c) && !hs.some((u) => inside(r, u)));
      if (!rest.length) return null;
      return hs.map((u) => [u.x - PAD, u.y - PAD, u.r - u.x + 2 * PAD, u.b - u.y + 2 * PAD].map(Math.round));
    });
    tl.time(0, false);
    const key = (v) => v && v.map((r) => r.join(',')).sort().join(';');
    for (let i = 0; i < st.length; i++) {
      const v = veils[i];
      if (!v || key(v) === key(veils[i - 1])) continue;
      let j = i + 1; while (j < st.length && key(veils[j]) === key(v)) j++;
      const t0 = st[i][0], t1 = j < st.length ? st[j][0] : null;
      const id = 'vm' + (++OV_SEQ);
      const sv = svg('svg', { class: 'abs', viewBox: '0 0 1920 1080', width: 1920, height: 1080 }, null);
      sv.style.cssText += ';left:0;top:0;pointer-events:none';
      const m = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, svg('defs', {}, sv));
      svg('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#fff' }, m);
      for (const r of v) svg('rect', { x: r[0], y: r[1], width: r[2], height: r[3], rx: 10, fill: '#000' }, m);
      svg('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: C.midnight, 'fill-opacity': DIM, mask: `url(#${id})` }, sv);
      sv.dataset.name = '退淡'; sv.dataset.overlapOk = '';
      world.appendChild(sv);
      tl.fromTo(sv, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE, ease: 'none', immediateRender: true }, t0);
      if (t1 != null) tl.to(sv, { autoAlpha: 0, duration: FADE, ease: 'none' }, t1);
    }
  }
}
