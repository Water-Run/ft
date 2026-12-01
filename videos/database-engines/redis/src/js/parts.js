// 本片的部件（方向 A「桶阵」）：桶阵、字节条、终端、面板、注解、块与标签。画面上的数字一律取自 window.DATA（tools/gen_data.py 由实验回显生成）。
// 平涂：不用阴影、渐变。所有出现、消失都由登记函数在时间线上完成，构建函数里只建元素。
const C = {
  midnight: '#091a23', dusk: '#163341', dusk9: '#0d212c', dusk90: '#2d4754', dusk70: '#5c707a', dusk50: '#8a99a0', dusk30: '#b9c2c6', dusk10: '#d9d9d9',
  red: '#ff4438', redDeep: '#8a221c', redSoft: '#fd736a', sky: '#80dbff', yellow: '#dcff1e', violet: '#c795e3', white: '#ffffff',
};
// 桶里键数 0…6 的颜色：越亮键越多；0 是空桶
const SHADE = ['#16313d', '#3a5563', '#6b808a', '#98a7ae', '#c4cdd1', '#e3e7e9', '#ffffff'];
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
    const cv = h('canvas', 'abs', parent); cv.width = w; cv.height = hh; px(cv, x, y);
    const c = cv.getContext('2d');
    const counts = opt.counts || [...B.counts].map(Number);
    for (let i = 0; i < n; i++) {
      const k = opt.empty ? 0 : counts[i];
      c.fillStyle = opt.color ? opt.color(i, k) : SHADE[Math.min(k, 6)];
      c.fillRect((i % cols) * (cell + gap), Math.floor(i / cols) * (cell + gap), cell, cell);
    }
    const img = freeze(cv); img.className = 'abs';
    img.style.background = C.midnight;   // 格子之间的缝垫午夜蓝：聚光底板垫在桶阵下面时，空桶（颜色接近底板）仍看得清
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

// 聚光底板：旁白讲到哪一块，那一块背后亮起一块暮蓝平涂底板（垫在所有内容下面），焦点随旁白在各块之间移动。
// steps：[[时刻, [x, y, w, h] | null], …]。矩形只是「找哪一块」的提示：所有场景建好之后，把时间线拨到这一步，
// 取中心落在提示框里、此刻真正看得见的元素（有字、有底色或边框的块），底板按它们的外接框加留白贴合；一个也看不见就不亮。
// 相邻两步贴合出的框几乎相同时底板不闪；切换是 0.25 秒的交叉淡变。画面只由 t 决定（构建期一次算定）。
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
  const PAD = 28, X0 = 36, X1 = 1880, Y0 = 40, Y1 = 950, FADE = 0.25;
  const opaque = (c) => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
  for (const { world, st } of SPOTQ) {
    const cands = [];
    for (const e of world.querySelectorAll('*')) {
      if (!(e instanceof HTMLElement) || e.dataset.name === '聚光底板') continue;
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const cs = getComputedStyle(e);
      const deco = opaque(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || parseFloat(cs.borderBottomWidth) > 0;
      if (!own && !deco && e.tagName !== 'IMG') continue;
      const b = box(e);
      if (b.w < 2 || b.h < 2 || b.w > 1800) continue;   // 2 像素的分隔线也算：整行的焦点要连同分隔线一起
      cands.push([e, b]);
    }
    // 只读 GSAP 写在元素上的行内样式（autoAlpha），不调 getComputedStyle：拨一次时间线就整页重算样式，几百步会很慢
    const seen = (e, min = 0.35) => {
      let a = 1;
      for (let n = e; n && n !== world; n = n.parentElement) {
        if (n.style.visibility === 'hidden' || n.style.display === 'none') return false;
        if (n.style.opacity !== '') a *= parseFloat(n.style.opacity);
      }
      return a > min;
    };
    // 这一步要指的东西可能晚一点才出现：在本步与下一步之间多取几个时刻，取第一个找得到内容的时刻，底板在那之前 0.5 秒开始淡入
    const starts = st.map((s) => s[0]);
    const fit = (s, tm) => {
      tl.time(tm, false);
      const [x, y, w, hh] = s[1];
      let u = null;
      for (const [e, b] of cands) {
        if (b.cx < x || b.cx > x + w || b.cy < y || b.cy > y + hh || !seen(e)) continue;
        u = u ? { x: Math.min(u.x, b.x), y: Math.min(u.y, b.y), r: Math.max(u.r, b.r), b: Math.max(u.b, b.b) } : { x: b.x, y: b.y, r: b.r, b: b.b };
      }
      if (!u) return null;
      const r = [Math.max(X0, u.x - PAD), Math.max(Y0, u.y - PAD * 0.8), Math.min(X1, u.r + PAD), Math.min(Y1, u.b + PAD * 0.8)];
      return [r[0], r[1], r[2] - r[0], r[3] - r[1]].map(Math.round);
    };
    const rects = st.map((s, i) => {
      if (!s[1]) return null;
      const nx = st[i + 1] ? st[i + 1][0] : s[0] + 4;
      const tries = [Math.min(s[0] + 0.8, (s[0] + nx) / 2)];
      for (let tm = s[0] + 1.6; tm < nx - 0.3; tm += 0.8) tries.push(tm);
      for (const tm of tries) { const r = fit(s, tm); if (r) { starts[i] = tm === tries[0] ? s[0] : Math.max(s[0], tm - 0.5); return r; } }
      return null;
    });
    tl.time(0, false);
    const same = (a, b) => a && b && a.every((v, k) => Math.abs(v - b[k]) <= 10);
    for (let i = 0; i < st.length; i++) {
      const r = rects[i];
      if (!r || same(r, rects[i - 1])) continue;
      let j = i + 1; while (j < st.length && same(rects[j], r)) j++;
      const t0 = starts[i], t1 = j < st.length ? starts[j] : null;
      const e = h('div', 'abs', null); px(e, r[0], r[1], r[2], r[3]); css(e, { background: C.dusk, borderRadius: '16px' });   // 暮蓝：浅灰小字（#8a99a0）与浅红字在上面对比度仍不低于 4.5
      e.dataset.name = '聚光底板'; e.dataset.overlapOk = '';
      world.insertBefore(e, world.firstChild);
      tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: FADE, ease: 'none', immediateRender: true }, t0);
      if (t1 != null) tl.to(e, { autoAlpha: 0, duration: FADE, ease: 'none' }, t1);
    }
  }
}
