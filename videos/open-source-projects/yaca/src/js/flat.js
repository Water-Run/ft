// 平面层：信息都画在这里，三维只在背后给实物用。画面仍然只由 t 决定。
// 页板（board）一张接一张：新页板推入，旧页板让开；页板之内的元素各自按时刻出入。带 gl 的页板是透明的，露出后面的三维世界
const BDS = []; let BD = null, HOST = null; const SAFE = [64, 34, 1856, 948]; // 内容的安全区：下面是字幕条
const outE = (k) => 1 - Math.pow(1 - clamp(k), 4), backE = (k) => { k = clamp(k); return 1 + 2.1 * Math.pow(k - 1, 3) + 1.1 * Math.pow(k - 1, 2); };
function board(t0, o = {}) {
  const el = h('div', 'bd ' + (o.gl ? 'gl ' : '') + (o.cls || ''), HOST); el.style.zIndex = 10 + BDS.length; el.dataset.t = t0.toFixed(2); BD = { el, t0, fns: [], in: 'l', d: 0.72, ...o }; BDS.push(BD);
  if (!o.gl && o.orbit !== false) orbit(el, o.orbit || [1660, 860, 560]); if (BDS.length > 1 && o.sfx !== false) sfx('whoosh', t0, { g: 0.45 }); return el;
}
const A = (fn) => BD.fns.push(fn);            // 属于当前页板的帧函数：页板不在画面里就不求值
const glOn = (t) => { for (let i = 0; i < BDS.length; i++) { const b = BDS[i], n = BDS[i + 1]; if (b.gl && t >= b.t0 - 0.05 && (!n || t < n.t0 + n.d + 0.05)) return true; } return false; };
function runBoards(t) {
  let bgx = 0, bgy = 0;
  for (let i = 0; i < BDS.length; i++) {
    const b = BDS[i], n = BDS[i + 1], on = t >= b.t0 && (!n || t < n.t0 + n.d); if (!on) { if (b.on !== 0) { b.el.style.visibility = 'hidden'; b.on = 0; } continue; } if (b.on !== 1) { b.el.style.visibility = 'visible'; b.on = 1; }
    let x = 0, y = 0, s = 1, clip = ''; const k = io((t - b.t0) / b.d), p = BDS[i - 1];
    if (k < 1 && p) { if (b.gl) { b.el.style.opacity = k; } else if (b.in === 'l') x = (1 - k) * 1920; else if (b.in === 'r') x = -(1 - k) * 1920; else if (b.in === 'u') y = (1 - k) * 1080; else if (b.in === 'd') y = -(1 - k) * 1080; else if (b.in === 'iris') { const [cx, cy] = b.at || [960, 480]; clip = `circle(${(Math.pow(k, 1.6) * 2250).toFixed(1)}px at ${cx}px ${cy}px)`; } } else if (b.gl) b.el.style.opacity = 1;
    if (n && t >= n.t0) { const q = io((t - n.t0) / n.d), far = n.gl ? 1 : 0.3; if (n.in === 'l' || (n.gl && n.in !== 'u')) x -= q * 1920 * far; else if (n.in === 'r') x += q * 1920 * far; else if (n.in === 'u') y -= q * 1080 * far; else if (n.in === 'd') y += q * 1080 * far; else s = 1 + q * 0.06; if (b.gl) { bgx = x; bgy = y; } }
    b.el.style.transform = x || y || s !== 1 ? `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s})` : ''; b.el.style.clipPath = clip; for (const f of b.fns) f(t);
  }
  document.getElementById('bg').style.transform = bgx || bgy ? `translate(${bgx.toFixed(2)}px,${bgy.toFixed(2)}px)` : '';
}
// 底上一圈虚线轨道和一颗卫星，取自标志，慢慢转
function orbit(p, [cx, cy, r]) { const s = svg('svg', { class: 'ov orb', viewBox: '0 0 1920 1080' }, p); svg('circle', { cx, cy, r, class: 'o1' }, s); const m = svg('circle', { r: r * 0.085, class: 'o2' }, s); A((t) => { const a = t * 0.16; m.setAttribute('cx', (cx + Math.cos(a) * r).toFixed(1)); m.setAttribute('cy', (cy + Math.sin(a) * r).toFixed(1)); }); }

// ── 元素 ──
const el = (p, cls, html, x, y, w, hh) => { const e = h('div', cls || '', p, html); if (x != null) { e.style.position = 'absolute'; px(e, x, y, w, hh); } return e; };
const pic = (p, src, x, y, w, hh, cls) => { const i = new Image(); i.decoding = 'sync'; i.src = src; wait(i.decode().catch(() => console.warn('图没有载入', src))); i.className = 'pic ' + (cls || ''); p.appendChild(i); if (x != null) { i.style.position = 'absolute'; px(i, x, y, w, hh); } return i; };
const lg = (n) => `img/logos/${n}`, bn = (n) => n === 'ws2008' ? 'img/brand/ws2008.png' : brand(n);
// 出入：e 在 t0 进、t1 出。from：u 上浮 d 下落 l r 左右 s 放大弹入 w 从左刷出 wy 从上刷出 n 直接显影
function ap(e, t0, o = {}) {
  if (Array.isArray(e)) { e.forEach((q, i) => ap(q, t0 + i * (o.step == null ? 0.07 : o.step), { ...o, sfx: i ? null : o.sfx })); return e; }
  const d = o.d || 0.5, f = o.from || 'u', q = o.dist || 34, t1 = o.t1, keep = o.keep || (e.style.transform ? e.style.transform + ' ' : ''); if (o.sfx) sfx(o.sfx, t0, { g: o.g || 0.5 }); e.style.visibility = 'hidden';
  A((t) => {
    const g = t1 != null ? io((t - t1) / (o.d1 || 0.32)) : 0, a = clamp((t - t0) / (f === 'n' ? d : 0.18)) * (1 - g); if (t < t0 || a <= 0.001) { if (e._v !== 0) { e.style.visibility = 'hidden'; e._v = 0; } return; } if (e._v !== 1) { e.style.visibility = 'inherit'; e._v = 1; }
    const k = (f === 's' ? backE : outE)((t - t0) / d), r = 1 - k; e.style.opacity = a; let tr = ''; if (f === 'u') tr = `translateY(${(r * q).toFixed(2)}px)`; else if (f === 'd') tr = `translateY(${(-r * q).toFixed(2)}px)`; else if (f === 'l') tr = `translateX(${(-r * q * 2).toFixed(2)}px)`; else if (f === 'r') tr = `translateX(${(r * q * 2).toFixed(2)}px)`; else if (f === 's') tr = `scale(${(0.6 + 0.4 * k).toFixed(4)})`;
    if (f === 'w') e.style.clipPath = k < 1 ? `inset(-20% ${(r * 100).toFixed(2)}% -20% -2%)` : ''; else if (f === 'wy') e.style.clipPath = k < 1 ? `inset(-2% -2% ${(r * 100).toFixed(2)}% -2%)` : ''; if (g > 0) tr += ` translateY(${(-g * 14).toFixed(2)}px)`; e.style.transform = k >= 1 && g <= 0 ? keep : keep + tr; /* 到位以后不留变换：有变换就自成一层，里面的块提不到上面来 */
  }); return e;
}
const vis = (e, t0, t1 = 1e9) => { A((t) => { const v = t >= t0 && t < t1 ? 'inherit' : 'hidden'; if (e._d !== v) { e._d = v; e.style.visibility = v; } }); return e; };
// 压暗一段时间，两头各 0.35 秒渐变；同一个元素可以有几段
const fade_ = (e, lo, t0, t1 = 1e9) => { const R = (e._fd = e._fd || []); R.push([t0, t1, lo]); if (R.length > 1) return e; A((t) => { let v = 1; for (const [a, b, l] of R) v *= 1 - (1 - l) * io((t - a) / 0.35) * (1 - io((t - b) / 0.35)); const z = v > 0.995 ? '' : `opacity(${v.toFixed(3)})`; if (e._fz !== z) e.style.filter = e._fz = z; }); return e; };
const mark_ = (e, cls, t0, t1 = 1e9) => { const M_ = (e._mk = e._mk || {}); if (M_[cls]) { M_[cls].push([t0, t1]); return e; } const R = (M_[cls] = [[t0, t1]]); A((t) => e.classList.toggle(cls, R.some(([a, b]) => t >= a && t < b))); return e; };
// 位置与大小的关键帧：[[t, {x, y, s, o, r}, 秒]…]，第一项是起点
function kf(e, keys, origin) { if (origin) e.style.transformOrigin = origin; A((t) => { let c = { x: 0, y: 0, s: 1, o: 1, r: 0, ...keys[0][1] }; for (let i = 1; i < keys.length; i++) { const [a, v, d = 0.8, fn = io] = keys[i]; if (t <= a) break; const k = fn((t - a) / d); for (const q in v) c[q] = lerp(c[q], v[q], k); } e.style.transform = `translate(${c.x.toFixed(2)}px,${c.y.toFixed(2)}px) rotate(${c.r.toFixed(3)}deg) scale(${c.s.toFixed(4)})`; e.style.opacity = c.o; e.style.visibility = c.o < 0.004 ? 'hidden' : 'inherit'; }); return e; }
// 尺寸的关键帧（条形、刻度）
function grow(e, prop, a, b, t0, d = 0.8, unit = 'px') { A((t) => { e.style[prop] = lerp(a, b, outE((t - t0) / d)).toFixed(2) + unit; }); return e; }
function num(e, a, b, t0, d, fmt = (v) => Math.round(v).toLocaleString('en-US')) { let last; A((t) => { const v = fmt(lerp(a, b, outE((t - t0) / d))); if (v !== last) e.innerHTML = last = v; }); return e; }
// 打字：html 里的标签整体出现；t0 之前显示 o.hold
function typ(e, html, t0, cps = 26, o = {}) { const tk = tokenize(html), n = tk.filter((q) => q.ch).length; if (o.sfx !== false) for (let i = 0; i < n; i += Math.max(1, Math.round(cps / 11))) sfx('key', t0 + i / cps, { g: 0.45 }); let last; A((t) => { const k = Math.round(clamp((t - t0) / (n / cps)) * n), on = o.cur === false ? 0 : t < t0 - 0.4 || t > (o.until || 1e9) ? 0 : k < n || (t * 1.9 | 0) % 2 === 0 ? 1 : 0, key = k * 2 + on; if (key === last) return; last = key; let s = '', c = 0; for (const q of tk) { if (q.tag) { s += q.tag; continue; } s += c < k ? q.ch : ''; c++; if (c === k && on) s += '<i class="ct"></i>'; } if (k === 0) s = (on ? '<i class="ct"></i>' : '') + (o.hold || ''); e.innerHTML = s; }); return t0 + n / cps; }
const txt = (e, list) => { let last = -2; e.innerHTML = list[0][1]; /* 先放上，量尺寸要用 */ A((t) => { let i = -1; while (i + 1 < list.length && t >= list[i + 1][0]) i++; if (i !== last) { last = i; e.innerHTML = i < 0 ? '' : list[i][1]; } }); return e; };
// 线：d 在 t0 起用 dur 秒画出；o.flow 在画好以后让一段亮线沿着走
let MKN = 0;
const ovl = (p) => svg('svg', { class: 'ov', viewBox: '0 0 1920 1080' }, p);
function ln(s, d, t0, dur = 0.6, o = {}) { const q = svg('path', { d, fill: 'none', stroke: o.c || '#000080', 'stroke-width': o.w || 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s), len = q.getTotalLength(), t1 = o.t1 == null ? 1e9 : o.t1; if (o.dash) { const id = 'mk' + (++MKN); q.setAttribute('stroke-dasharray', o.dash); const m = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, s), mp = svg('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': (o.w || 4) * 4 }, m); q.setAttribute('mask', `url(#${id})`); mp.style.strokeDasharray = len; A((t) => { mp.style.strokeDashoffset = len * (1 - io((t - t0) / dur)); q.style.opacity = t < t1 ? 1 : 0; }); } else { q.style.strokeDasharray = len; A((t) => { q.style.strokeDashoffset = len * (1 - io((t - t0) / dur)); q.style.opacity = t < t0 || t >= t1 ? 0 : 1; }); } if (o.flow) { const f = svg('path', { d, fill: 'none', stroke: o.flow, 'stroke-width': (o.w || 4) + 2, 'stroke-linecap': 'round' }, s); f.style.strokeDasharray = `34 ${len + 34}`; A((t) => { const k = t - t0 - dur; f.style.opacity = k > 0 && t < t1 ? 1 : 0; if (k > 0) f.style.strokeDashoffset = 34 - ((k * (o.v || 420)) % (len + 68)); }); } if (o.arrow) { const a = svg('path', { d: 'M-16,-9L0,0L-16,9', fill: 'none', stroke: o.c || '#000080', 'stroke-width': o.w || 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s), e1 = q.getPointAtLength(len), e0 = q.getPointAtLength(Math.max(0, len - 8)); a.setAttribute('transform', `translate(${e1.x},${e1.y}) rotate(${Math.atan2(e1.y - e0.y, e1.x - e0.x) * 180 / Math.PI})`); A((t) => { a.style.opacity = t >= t0 + dur * 0.85 && t < t1 ? 1 : 0; }); } return q; }
// 小标题用 yaca 设置页的写法：一道深蓝竖条、粗体、一条细线
const sec = (p, text, x, y, w, t0, o = {}) => ap(el(p, 'sec ' + (o.cls || ''), `<b>${text}</b>${o.sub ? `<span>${o.sub}</span>` : ''}<i></i>`, x, y, w), t0, { from: 'w', d: 0.6, ...o });
// 标志：list 同 MARK.chain；s 为显示边长
function logo(p, x, y, s, list, bg = 0xffffff, o = {}) { const n = Math.min(360, Math.round(s * (o.z || 1))), c = MARK.element(p, x, y, n, bg); css(c, { width: s + 'px', height: s + 'px' }); A((t) => c.show(MARK.chain(list || [[-4000, 'idle']], t * 1000, o.side))); return c; }
const yes = '<i class="ic ok"></i>', no = '<i class="ic no"></i>';
// 表格：rows[i][j] 为 html；返回 cells[i][j]。cols 为列宽
function grid(p, x, y, cols, rowH, rows, cls = '') { const out = []; let yy = y; rows.forEach((r, i) => { const hh = Array.isArray(rowH) ? rowH[i] : rowH; let xx = x; out.push(r.map((c, j) => { const e = el(p, `gc ${cls} ${i ? '' : 'gh'} ${j ? '' : 'g0'}`, `<div>${c == null ? '' : c}</div>`, xx, yy, cols[j], hh); xx += cols[j]; return e; })); yy += hh; }); return out; }

// ── 窗口：三套系统外观。aero 是 Vista 到 Win7、Server 2008 的玻璃框，w8 是 Windows 8 的平框 ──
const FLAG = (n, s) => `<svg viewBox="0 0 20 20" width="${s}" height="${s}" style="display:block">${n === 'w8' ? '<path fill="#00adef" d="M0 2.9L8.2 1.8V9.5H0zM9.2 1.6L20 0V9.5H9.2zM0 10.5H8.2V18.2L0 17.1zM9.2 10.5H20V20L9.2 18.4z"/>' : '<path fill="#f25022" d="M2 4.2C4.5 3 7 3 9.2 4.1L7.9 9.4C5.700 8.400 3.200 8.400.7 9.500z"/><path fill="#7fba00" d="M10.300 4.500C12.700 5.600 15.200 5.500 17.800 4.400L16.400 9.800C14 10.900 11.400 10.900 9 9.800z"/><path fill="#00a4ef" d="M.4 10.700C2.900 9.600 5.400 9.600 7.600 10.600L6.300 15.900C4 14.900 1.500 14.900-1 16z"/><path fill="#ffb900" d="M8.700 11C11.100 12.100 13.700 12.100 16.100 11L14.800 16.300C12.300 17.400 9.800 17.400 7.400 16.300z"/>'}</svg>`;
function frame(p, x, y, z, w, hh, title, o = {}) {
  const th = o.theme || 'aero', e = el(p, `wn ${th} ${o.dark ? 'dk' : ''} ${o.cls || ''}`, '', x, y, w, hh); e.style.transformOrigin = '0 0'; e.style.transform = `scale(${z})`;
  const tb = el(e, 'tb', `<span class="ti">${o.icon || ''}<em>${title}</em></span><span class="bx"><i class="mi"></i><i class="ma"></i><i class="cl"></i></span>`), c = el(e, 'cv'); const W = { el: e, x, y, z, w, h: hh, cv: c, tb, lifts: [], title: tb.querySelector('em') };
  W.veil = el(e, 'veil', ''); A((t) => { let k = 0; for (const l of W.lifts) k = Math.max(k, l(t)); W.veil.style.opacity = k; W.veil.style.visibility = k > 0.003 ? 'inherit' : 'hidden'; }); return W;
}
// 节点在窗口里的位置。设置页出现时导航栏收起、主区左移 228，而量尺寸是在构建的时候，这里补上
const wbox = (n, W) => { const q = box(n, W.el); let e = n; while (e && e !== W.el) { if (e._full) { if (!W.mnn.classList.contains('full')) q.x -= 228; break; } e = e.parentNode; } return q; };
// 提出：把窗口里的一块 node 从原位拉出来放大，其余变淡，原位留虚线框。整块（连同名牌）一定落在安全区里
function lift(W, node, t0, t1, o = {}) {
  const b = wbox(node, W), full = [b.w * W.z, b.h * W.z], tagH = o.label ? (o.sub ? 104 : 66) : 0; let z = Math.min(o.z || 2, 1560 / full[0], (770 - tagH) / full[1]); const w = full[0] * z, hh = full[1] * z, bx = W.x + b.x * W.z, by = W.y + b.y * W.z;
  let X = o.cx != null ? o.cx - w / 2 : bx + full[0] / 2 - w / 2, Y = o.cy != null ? o.cy - hh / 2 : by + full[1] / 2 - hh / 2; X = Math.max(SAFE[0] + 20, Math.min(SAFE[2] - 20 - w, X)); Y = Math.max(SAFE[1] + 16 + tagH, Math.min(SAFE[3] - 16 - hh, Y));
  const ghost = el(W.el, 'ghost', '', b.x, b.y, b.w, b.h), host = node.parentNode; node.classList.add('lf'); if (getComputedStyle(node).position === 'static') node.style.position = 'relative'; let tag = null; if (o.label) { const th = tagH - 6; tag = el(BD.el, 'tag ' + (o.cls || ''), `<b>${o.label}</b>${o.sub ? `<span>${o.sub}</span>` : ''}`); css(tag, { position: 'absolute', left: X - 3 + 'px', top: Y - th + 'px', height: th + 'px', zIndex: 80 }); wait(document.fonts.ready.then(() => { const tw = tag.offsetWidth; if (X + tw > SAFE[2] - 20) tag.style.left = Math.max(SAFE[0], X + w + 3 - tw) + 'px'; })); ap(tag, t0 + 0.42, { from: 'w', d: 0.4, t1: t1, d1: 0.2 }); }
  sfx('pop', t0, { g: 0.35 }); const K = (t) => t < t0 || t > t1 + 0.45 ? 0 : io((t - t0) / 0.5) * (1 - io((t - t1) / 0.42)); W.lifts.push(o.veil == null ? K : (t) => K(t) * o.veil); const dx = (X - bx) / W.z, dy = (Y - by) / W.z; (node._lf = node._lf || []).push([t0, t1, K, dx, dy, z]);
  if (node._lf.length === 1) A((t) => { let m = null; for (const q of node._lf) if (q[2](t) > 0) m = q; const k = m ? m[2](t) : 0; node.style.zIndex = k > 0.002 ? 50 : ''; node.classList.toggle('up', k > 0.002); node.style.transform = k > 0 ? `translate(${(m[3] * k).toFixed(2)}px,${(m[4] * k).toFixed(2)}px) scale(${lerp(1, m[5], k).toFixed(4)})` : ''; });
  A((t) => { const k = K(t); ghost.style.opacity = k; ghost.style.visibility = k > 0.01 ? 'inherit' : 'hidden'; }); return { x: X, y: Y, w, h: hh, k: K };
}
// 指针：keys = [[t, x, y] 或 [t, 元素], 第三项 'click']。坐标是窗口内的
function ptr(W, keys) { const e = el(W.el, 'ms', '<svg viewBox="0 0 12 19" width="15" height="24"><path d="M.7 .7V15.600L4.300 12.300L6.500 17.700L8.900 16.700L6.700 11.400H11.300z" fill="#fff" stroke="#111" stroke-width="1"/></svg>', 0, 0), P = keys.map(([t, a, b, c]) => { if (typeof a === 'number') return [t, a, b, c]; const q = wbox(a, W); return [t, q.x + Math.min(q.w, 260) * 0.5, q.y + q.h * 0.6, b]; }); for (const k of P) if (k[3]) sfx('click', k[0], { g: 0.6 }); A((t) => { let x = P[0][1], y = P[0][2], s = 1; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], d = Math.min(0.75, b[0] - a[0]), k = io((t - (b[0] - d)) / d); x = lerp(x, b[1], k); y = lerp(y, b[2], k); } for (const q of P) if (q[3]) { const u = (t - q[0]) / 0.16; if (u > 0 && u < 1) s = 1 - 0.2 * Math.sin(u * Math.PI); } e.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${s})`; const a = clamp((t - P[0][0]) / 0.2) * (1 - clamp((t - P[P.length - 1][0] - 1.2) / 0.3)); e.style.opacity = a; }); return e; }
// 平面键帽
const keys = (p, list, x, y, t0, t1, o = {}) => { const e = el(p, 'kc', list.map((k) => `<kbd>${k}</kbd>`).join('<u>+</u>'), x, y); ap(e, t0, { from: 's', d: 0.4, t1, keep: o.center ? 'translateX(-50%) ' : '' }); const at = o.press || t0 + 0.35; for (const a of [].concat(at)) { sfx('click', a, { g: 0.7 }); } A((t) => { let d = 0; for (const a of [].concat(at)) if (t >= a && t < a + 0.2) d = 1; e.classList.toggle('dn', !!d); }); return e; };
