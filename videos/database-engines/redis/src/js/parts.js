// 本片的部件（方向 A「桶阵」）：桶阵、字节条、终端、面板、注解、块与标签。画面上的数字一律取自 window.DATA（tools/gen_data.py 由实验回显生成）。
// 平涂：不用阴影、渐变。所有出现、消失都由登记函数在时间线上完成，构建函数里只建元素。
const C = {
  midnight: '#091a23', dusk: '#163341', dusk9: '#0d212c', dusk90: '#2d4754', dusk70: '#5c707a', dusk50: '#8a99a0', dusk30: '#b9c2c6', dusk10: '#d9d9d9',
  red: '#ff4438', redDeep: '#8a221c', redSoft: '#fd736a', sky: '#80dbff', yellow: '#dcff1e', violet: '#c795e3', white: '#ffffff',
};
// 桶里键数 0…6 的颜色：越亮键越多；0 是空桶
// 第 9 稿：空桶压近底色、一个键的桶用中灰，降低「空 / 一个键」这组最多的对比（原来像雪花噪点），键多的桶更亮、更醒目
const SHADE = ['#10293a', '#4f6670', '#8a99a0', '#d9d9d9', '#ffffff', '#ffffff', '#ffffff'];
const D = window.DATA, B = D.buckets;
const fmt = (n) => Number(n).toLocaleString('en-US');
const median = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];

// 音效：同名的音效相隔不到 0.12 秒的只登记一次（成组的小动作只响一声）
const SFXT = {};
const sfx1 = (name, t, o = {}) => { const a = SFXT[name] || (SFXT[name] = []); if (a.some((x) => Math.abs(x - t) < 0.12)) return; a.push(t); sfx(name, t, o); };
const P = {
  // 绝对定位的一块字
  txt(parent, x, y, html, cls = '', style = '') { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); if (style) e.style.cssText += ';' + style; return e; },
  label(parent, x, y, s, style = '') { return P.txt(parent, x, y, s, 'lab', style); },
  note(parent, x, y, s, style = '') { return P.txt(parent, x, y, s, 't-note nw', style); },
  // 页顶：章号 · 章名 · 小节（随章节卡之后出现）
  crumb(parent, s, sec, t) { const e = h('div', 'crumb', parent.classList.contains('world') ? parent.parentElement : parent, `<b>${s.chap[0]} ${s.chap[1]}</b>${sec ? ' · ' + sec : ''}`); show(e, t, { y: -10, d: 0.5 }); return e; },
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
        else { ln.innerHTML = html; appear(ln, t); if (o.sfx !== false && !(api._lastBlip > t - 0.3 && api._lastBlip < t + 0.3)) { sfx('blip', t, { g: 0.32, p: (x + w / 2 - 960) / 1400 }); api._lastBlip = t; } }   // 终端整行出现的输出：一声短促的 blip（同一批输出只响一次）
        return ln;
      },
    };
    return api;
  },
  // 桶阵：opt.cols（缺省 128）、opt.n（画多少个桶，缺省 8192）、opt.counts（每个桶的键数数组）、opt.color(i, k)、opt.empty
  grid(parent, x, y, cell, gap, opt = {}) {
    const cols = opt.cols || 128, n = opt.n || B.size, rows = Math.ceil(n / cols);
    const w = cols * (cell + gap) - gap, hh = rows * (cell + gap) - gap;
    // iso：在同一块地方画等轴测的桶阵（柱高 = 键数），宽高都不超过平面格阵的范围，水平居中；返回的接口相同（img、at…）
    if (opt.iso) {
      const sI = Math.min(w / 167, (hh - 10) / 106.6);
      const fw = Math.ceil((128 + 64) * 0.866 * sI + 8);
      const f = P.field(parent, x + Math.round((w - fw) / 2), y, { s: sI, hz: sI * 1.5, maxK: 6, counts: opt.counts, empty: opt.empty, name: opt.name });
      return { img: f.img, w, h: f.h, x, y, cell, gap, cols, at: (i) => f.at(i), iso: f };
    }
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
// 所有场景建好之后要做的事（退淡、镜头取景）：排成一队，在同一个承诺里依次执行（两个承诺互相等会卡死）
let AFTERQ = null;
P.after = (fn, order = 0) => {
  if (!AFTERQ) {
    AFTERQ = [];
    const p = Promise.resolve().then(() => Promise.all(window.PENDING.filter((x) => x !== p))).then(() => { for (const [f] of AFTERQ.sort((a, b) => a[1] - b[1])) f(); });
    window.PENDING.push(p);
  }
  AFTERQ.push([fn, order]);
};
let SPOTQ = null;
P.spot = (world, steps) => {
  if (!SPOTQ) { SPOTQ = []; P.after(spotResolve); }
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
    world._focus = st.map((x, i) => ({ t0: x[0], t1: st[i + 1] ? st[i + 1][0] : Infinity, holes: veils[i] }));   // 镜头取景用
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

// 镜头：按每一段旁白里画面上实际在场的内容取景（docs/guides/scenes.md 第 3 节）。
// 所有场景建好之后，沿时间线每 0.25 秒拨一次，量出此刻看得见、且已经停稳的元素的外接框；以旁白的句首为候选的换站时刻，
// 用动态规划把本章分成几站：每站取这一站里出现过的全部内容的外接框，放大到填满字幕条以上的可读区（不超过 ZMAX 倍，不小于 1 倍），
// 换站的代价让镜头少动。镜头只在站与站之间移动（句首前约一秒起步、句首稍后到站），停在一站时不缩放、不漂移。
// o.zmax：本章放大的上限；o.hold：[[起, 止]] 这段时间不换站；o.skip：选择器，量外接框时跳过的元素；
// o.top：可读区的上沿（页顶另有不随镜头动的东西时，例如 01 章的时间轴）；o.plain：[[起, 止]] 这段时间镜头回到原位（1 倍、不平移，画面与不随镜头动的层对齐）。画面只由 t 决定（构建期一次算定）。
P.frame = (cam, world, s, o = {}) => {
  P.after(() => camResolve(world, cam, s, o), 1);   // 在退淡之后
  return cam;
};
const CAM = { TOP: 112, BOT: 948, PADX: 60, PADY: 46, ZMAX: 1.45, LEAD: 1.0, MIN: 6, MOVE: 2.5 };
function camResolve(world, cam, s, o) {
  const ZMAX = o.zmax || CAM.ZMAX, TOP = o.top || CAM.TOP, c0 = s.start + (s.chap ? s.lead - 0.35 : 0.1);
  const opaque = (c) => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
  const cands = [];
  tl.time(c0 + 0.5, false); for (const fn of FF) fn(c0 + 0.5);   // 先把本章拨到前台（别的章此刻 display:none，量不出大小）
  for (const e of world.querySelectorAll('*')) {
    if (!(e instanceof HTMLElement)) continue;
    if (e.closest('[data-bleed]') || (o.skip && e.closest(o.skip))) continue;
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    const cs = getComputedStyle(e);
    const deco = opaque(cs.backgroundColor) || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0;
    if (!own && !deco && e.tagName !== 'IMG') continue;
    const b = box(e, world);
    if (b.w < 2 || b.h < 2 || b.w > 1840 || b.h > 1000) continue;
    cands.push({ e, b });
  }
  const seen = (e) => {
    let a = 1;
    for (let n = e; n && n !== world; n = n.parentElement) {
      if (n.style.visibility === 'hidden' || n.style.display === 'none') return false;
      if (n.style.opacity !== '') a *= parseFloat(n.style.opacity);
      if (/100%/.test(n.style.clipPath || '')) return false;
    }
    return a > 0.12;
  };
  const at = (c, fresh) => {
    if (fresh) c.b = box(c.e, world);   // F() 可能改了 left/top
    let dx = 0, dy = 0;
    for (let n = c.e; n && n !== world; n = n.parentElement) { dx += +gsap.getProperty(n, 'x') || 0; dy += +gsap.getProperty(n, 'y') || 0; }
    return [c.b.x + dx, c.b.y + dy, c.b.r + dx, c.b.b + dy];
  };
  // 采样：每 0.25 秒，只算停稳的元素（与前一帧或后一帧的位置差不到 3 像素），飞行途中的不算
  const uni = (a, b) => (!a ? b : !b ? a : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const DT = 0.25, t0 = c0 + 0.1, t1 = s.end - 0.2, ts = [];
  for (let t = t0; t < t1; t += DT) ts.push(t);
  const snap = ts.map((t) => { tl.time(t, false); for (const fn of FF) fn(t); const m = new Map(); for (const c of cands) if (seen(c.e)) m.set(c, at(c, true)); return m; });
  const near = (a, b) => b && Math.abs(a[0] - b[0]) < 3 && Math.abs(a[1] - b[1]) < 3;
  const U = snap.map((m, k) => {
    let u = null;
    for (const [c, r] of m) {
      if (!near(r, snap[k - 1] && snap[k - 1].get(c)) && !near(r, snap[k + 1] && snap[k + 1].get(c))) continue;
      const q = [Math.max(0, r[0]), Math.max(0, r[1]), Math.min(1920, r[2]), Math.min(1080, r[3])];
      if (q[2] <= q[0] || q[3] <= q[1]) continue;
      u = u ? [Math.min(u[0], q[0]), Math.min(u[1], q[1]), Math.max(u[2], q[2]), Math.max(u[3], q[3])] : q;
    }
    // 这一刻有退淡：取景只算焦点（退淡挖空的那几块），不在讲的内容可以在画面边上被切掉一些
    const f = (world._focus || []).find((x) => ts[k] >= x.t0 && ts[k] < x.t1);
    if (f && f.holes && u && o.focus) {
      let v = null;
      for (const r of f.holes) v = uni(v, [Math.max(0, r[0]), Math.max(0, r[1]), Math.min(1920, r[0] + r[2]), Math.min(1080, r[1] + r[3])]);
      if (v) u = v;
    }
    if ((o.plain || []).some(([a, b]) => ts[k] >= a && ts[k] < b)) u = [0, 0, 1920, 1080];
    return u;
  });
  if (window.CAMDBG === s.id || /camdbg=/.test(location.search) && location.search.includes('camdbg=' + s.id)) window.CAMU = { ts, U, snap: snap.map((m) => [...m].map(([c, r]) => [c.e.className + '|' + (c.e.textContent || '').slice(0, 20), r.map(Math.round)])) };
  tl.time(0, false); for (const fn of FF) fn(0);
  const AW = 1920 - 2 * CAM.PADX, AH = CAM.BOT - TOP - 2 * CAM.PADY;
  const zOf = (u) => Math.max(1, Math.min(ZMAX, AW / (u[2] - u[0]), AH / (u[3] - u[1])));
  // 候选的换站时刻：本章各句的句首（离章首、章尾都不太近），不落在 o.hold 的区间里
  const cues = L.order.map((id) => L.cues[id]).filter((c) => !c.silent && c.start > t0 + CAM.MIN && c.start < t1 - CAM.MIN);
  const held = (t) => (o.hold || []).some(([a, b]) => t > a && t < b);
  const isPlain = (t) => (o.plain || []).some(([a, b]) => t >= a && t < b);
  const B = [...new Set([t0, ...cues.map((c) => c.start).filter((t) => !held(t)), ...(o.plain || []).map(([a]) => a).filter((a) => a > t0 && a < t1), t1])].sort((a, b) => a - b).filter((t, k, a) => k === 0 || t - a[k - 1] > 0.3 || isPlain(t) !== isPlain(a[k - 1]));
  const idx = (t) => Math.max(0, Math.min(ts.length, Math.round((t - t0) / DT)));
  const frameOf = (i, j) => { let u = null; for (let k = idx(i === 0 ? B[0] : B[i] - CAM.LEAD); k < idx(B[j]); k++) u = uni(u, U[k]); return u; };
  const cost = (i, j) => { const u = frameOf(i, j); const z = u ? zOf(u) : 1; return (B[j] - B[i]) / (z * z); };
  const n = B.length - 1, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) {
    if (B[j] - B[i] < CAM.MIN && !(i === 0 && j === n) && !isPlain(B[i])) continue;
    if (o.plain && isPlain(B[i]) !== isPlain(B[j] - 0.01)) continue;   // 回原位的一段不与别的段合成一站
    const v = best[i] + cost(i, j) + (i > 0 ? (o.move != null ? o.move : CAM.MOVE) : 0);
    if (v < best[j]) { best[j] = v; prev[j] = i; }
  }
  if (!Number.isFinite(best[n])) throw new Error('镜头取景无解：' + s.id);
  const cuts = []; for (let j = n; j > 0; j = prev[j]) cuts.unshift([prev[j], j]);
  const view = (u) => { if (!u || (u[0] <= 0 && u[1] <= 0 && u[2] >= 1920 && u[3] >= 1080)) return { x: 960, y: 540, z: 1 }; const z = zOf(u); return { x: (u[0] + u[2]) / 2, y: (u[1] + u[3]) / 2 + (540 - (TOP + CAM.BOT) / 2) / z, z }; };
  const vs = cuts.map(([i, j]) => view(frameOf(i, j)));
  const keys = [];
  for (let k = 1; k < cuts.length; k++) {
    const a = vs[k - 1], b = vs[k];
    if (Math.abs(a.z - b.z) < 0.04 && Math.hypot(a.x - b.x, a.y - b.y) < 30) { vs[k] = a; continue; }   // 差得很少就不动
    const tB = B[cuts[k][0]];
    keys.push([tB - CAM.LEAD, b, CAM.LEAD + 0.3, { ease: 'power2.inOut', sfx: false }]);
  }
  cam.track(s.start, vs[0], keys);
  (window.CAMCUE = window.CAMCUE || []).push({ scene: s.id, cues: L.order.map((id) => L.cues[id]).filter((c) => !c.silent && c.end > t0 && c.start < t1).map((c) => { let u = null; for (let k = idx(c.start); k < idx(c.end); k++) u = uni(u, U[k]); return { id: c.id, t: +c.start.toFixed(1), u: u && u.map(Math.round), z: u ? +zOf(u).toFixed(2) : null }; }) });
  (window.CAMLOG = window.CAMLOG || []).push({ scene: s.id, stations: cuts.map(([i], k) => ({ t: +B[i].toFixed(2), ...Object.fromEntries(Object.entries(vs[k]).map(([kk, v]) => [kk, +v.toFixed(3)])) })) });
}

// ── 等轴测桶阵（与封面候选 1 同一种画法，第 9 稿起作全片的主画面）──
// 8192 个桶按真实桶号排 128 × 64，柱高 = 桶里的键数（B.counts）；平涂三面（顶面、左侧面、右侧面各一种明度），不用阴影与渐变。
// 画在 canvas 上再冻结成 <img>（docs/guides/scenes.md 第 8 节）；动画只对整张图做补间、裁剪与交叉淡变。
// opt：s 每格的边长（像素）、hz 每个键的柱高（像素）、counts（缺省 B.counts）、empty（全空）、cells（false 时只画底座）、
//      slab 底座厚度（像素，0 不画）、slabColor、alice（Alice 那一格标红，缺省 true）、hi（另外标红的桶号数组）、shade（键数 → 顶面颜色）
// 返回 { img, x, y, w, h, at(i, keys) }：at 给出第 i 号桶顶面中心在父层里的坐标（keys 为柱高按几个键算，缺省取实际键数）
const ISO_SHADE = ['#173644', '#5c707a', '#8a99a0', '#b9c2c6', '#d9d9d9', '#ffffff', '#ffffff'];
const isoMix = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(v * k); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
P.field = (parent, x, y, opt = {}) => {
  const s = opt.s || 6, hz = opt.hz != null ? opt.hz : s * 1.5, cols = 128, rows = 64, slab = opt.slab != null ? opt.slab : Math.round(s * 1.6);
  const counts = opt.counts || [...B.counts].map(Number);
  const maxK = opt.maxK != null ? opt.maxK : (opt.empty || opt.cells === false ? 0 : Math.max(...counts));   // maxK 相同的两张图，底座对得齐
  const pad = 4, ox = rows * 0.866 * s + pad, oy = maxK * hz + pad + 2;
  const w = Math.ceil((cols + rows) * 0.866 * s + 2 * pad), hh = Math.ceil((cols + rows) * 0.5 * s + oy + slab + pad);
  const P3 = (gx, gy, z = 0) => [ox + (gx - gy) * 0.866 * s, oy + (gx + gy) * 0.5 * s - z];
  const cv = h('canvas', 'abs', parent); cv.width = w * 2; cv.height = hh * 2; px(cv, x, y, w, hh);
  const c = cv.getContext('2d'); c.scale(2, 2);
  const poly = (pts, fill) => { c.beginPath(); c.moveTo(...pts[0]); for (const p of pts.slice(1)) c.lineTo(...p); c.closePath(); c.fillStyle = fill; c.fill(); };
  const prism = (gx, gy, gw, gd, z0, z1, top, l, r) => {
    if (z1 - z0 > 0.01) {
      poly([P3(gx, gy + gd, z1), P3(gx + gw, gy + gd, z1), P3(gx + gw, gy + gd, z0), P3(gx, gy + gd, z0)], l);
      poly([P3(gx + gw, gy, z1), P3(gx + gw, gy + gd, z1), P3(gx + gw, gy + gd, z0), P3(gx + gw, gy, z0)], r);
    }
    poly([P3(gx, gy, z1), P3(gx + gw, gy, z1), P3(gx + gw, gy + gd, z1), P3(gx, gy + gd, z1)], top);
  };
  const sc = opt.slabColor || C.dusk;
  if (slab) prism(-0.8, -0.8, cols + 1.6, rows + 1.6, -slab, 0, sc, isoMix(sc, 0.72), isoMix(sc, 0.52));
  const red = new Set([...(opt.alice === false ? [] : [B.alice]), ...(opt.hi || [])]);
  const shade = opt.shade || ISO_SHADE;
  if (opt.cells !== false) {
    const g = 0.14, cells = [];
    for (let i = 0; i < cols * rows; i++) cells.push(i);
    cells.sort((a, b) => ((a % cols) + Math.floor(a / cols)) - ((b % cols) + Math.floor(b / cols)) || (a % cols) - (b % cols));
    for (const i of cells) {
      const gx = i % cols, gy = Math.floor(i / cols), k = opt.empty ? 0 : counts[i];
      const isRed = red.has(i) && k > 0;
      const top = isRed ? C.red : shade[Math.min(k, 6)];
      const zt = k ? k * hz : 0.6;
      prism(gx + g, gy + g, 1 - 2 * g, 1 - 2 * g, 0, zt, top, isRed ? '#c9352b' : isoMix(top, 0.72), isRed ? C.redDeep : isoMix(top, 0.5));
    }
  }
  const img = freeze(cv); img.className = 'abs';
  if (opt.name) img.dataset.name = opt.name;
  const at = (i, keys) => { const gx = i % cols, gy = Math.floor(i / cols), k = keys != null ? keys : (opt.empty ? 0 : counts[i]); const [px_, py_] = P3(gx + 0.5, gy + 0.5, k ? k * hz : 0); return [x + px_, y + py_]; };
  // 底座四个角（顶面），便于在桶阵旁边对齐标签：nw 是第 0 号桶那一角
  const corner = { nw: P3(-0.8, -0.8), ne: P3(cols + 0.8, -0.8), sw: P3(-0.8, rows + 0.8), se: P3(cols + 0.8, rows + 0.8) };
  for (const k in corner) corner[k] = [x + corner[k][0], y + corner[k][1]];
  return { img, x, y, w, h: hh, s, hz, at, corner };
};
// 桶阵上的一个菱形标记（顶面那一格的外框，SVG）：cx, cy 为格子中心，s 为格边长，k 为放大倍数
P.diamond = (ov, cx, cy, s, k = 2.6, color = 'red', w = 3) => {
  const dx = 0.866 * s * k, dy = 0.5 * s * k;
  return P.line(ov, `M${cx} ${cy - dy} L${cx + dx} ${cy} L${cx} ${cy + dy} L${cx - dx} ${cy} Z`, color, { w });
};
