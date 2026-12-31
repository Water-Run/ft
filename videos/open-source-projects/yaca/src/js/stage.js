// 本片的舞台：实物底片 + 屏幕里的真机录像。
// 底片由 tools/plate.py 用 Blender 渲染（机身、桌面、光），屏幕四角的位置随底片给出；录像贴在这四角里。
// 镜头推近时，四角从底片里的透视位置走到正对画面的矩形，底片跟着同一个变换走，所以机身和屏幕始终咬合；停在整数倍时录像逐像素放大，字不糊。
// 画面只由 t 决定：每一镜在哪个时刻播到录像的第几毫秒、镜头在哪、指针在哪，都由下面登记的表算出。
const SHOW_H = 968;               // 字幕条以上的高度
const SCR = [1366, 768];          // 录像的桌面尺寸
const wait = (p) => { (window.PENDING = window.PENDING || []).push(p); return p; };

// ── 录像：research/lab/08_compose.js 导出的 APNG。逐帧只存变动的矩形，隔一段有一张整幅；用到才解压，同步完成，不占内存 ──
const inflate = (() => {
  // RFC 1951 的解压。固定表与动态表都按「逐位长度计数 + 符号表」解码
  const LB = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LX = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DB = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], DX = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13], ORD = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  const FAST = 10;
  function table(len) {
    // 快表：低 FAST 位直接查到 [符号, 位长]；更长的码逐位查
    const count = new Uint16Array(16), next = new Uint16Array(16); for (const l of len) count[l]++; count[0] = 0;
    let code = 0; for (let i = 1; i < 16; i++) { code = (code + count[i - 1]) << 1; next[i] = code; }
    const fast = new Uint32Array(1 << FAST), slow = new Map();
    for (let s = 0; s < len.length; s++) { const l = len[s]; if (!l) continue; const c = next[l]++; let r = 0; for (let i = 0; i < l; i++) r |= ((c >> i) & 1) << (l - 1 - i); if (l <= FAST) for (let k = r; k < 1 << FAST; k += 1 << l) fast[k] = (s << 4) | l; else slow.set((l << 16) | r, s); }
    return { fast, slow };
  }
  const fixedL = new Uint8Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280), FL = table(fixedL), FD = table(new Uint8Array(30).fill(5));
  return (src, size) => {
    const out = new Uint8Array(size); let o = 0, p = 2, buf = 0, n = 0; // 跳过 zlib 的两个字节头
    const need = (k) => { while (n < k) { buf |= src[p++] << n; n += 8; } }, bits = (k) => { need(k); const v = buf & ((1 << k) - 1); buf >>>= k; n -= k; return v; };
    const sym = (T) => { while (n < 15 && p < src.length) { buf |= src[p++] << n; n += 8; } const e = T.fast[buf & ((1 << FAST) - 1)]; if (e) { const l = e & 15; buf >>>= l; n -= l; return e >> 4; } for (let l = FAST + 1; l < 16; l++) { const s = T.slow.get((l << 16) | (buf & ((1 << l) - 1))); if (s !== undefined) { buf >>>= l; n -= l; return s; } } throw new Error('inflate'); };
    for (let last = 0; !last;) {
      last = bits(1); const type = bits(2);
      if (type === 0) { p -= n >> 3; n = 0; buf = 0; const l = src[p] | (src[p + 1] << 8); p += 4; out.set(src.subarray(p, p + l), o); p += l; o += l; continue; }
      let TL = FL, TD = FD;
      if (type === 2) {
        const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Uint8Array(19); for (let i = 0; i < hc; i++) cl[ORD[i]] = bits(3);
        const T = table(cl), len = new Uint8Array(hl + hd); for (let i = 0; i < hl + hd;) { const s = sym(T); if (s < 16) len[i++] = s; else { const v = s === 16 ? len[i - 1] : 0; let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (k--) len[i++] = v; } }
        TL = table(len.subarray(0, hl)); TD = table(len.subarray(hl));
      }
      for (;;) {
        const s = sym(TL); if (s < 256) { out[o++] = s; continue; } if (s === 256) break;
        const l = LB[s - 257] + bits(LX[s - 257]), d = sym(TD), back = DB[d] + bits(DX[d]);
        if (back >= l) { out.copyWithin(o, o - back, o - back + l); o += l; } else for (let i = 0; i < l; i++, o++) out[o] = out[o - back];
      }
    }
    return out;
  };
})();
const REELS = {};
function reel(name) {
  return REELS[name] || (REELS[name] = (() => {
    const R = { name, frames: [], keys: [], ms: 0, marks: (window.MARKS || {})[name] || [] };
    wait((async () => {
      const b = new Uint8Array(await (await fetch(`media/${name}.png`)).arrayBuffer()), v = new DataView(b.buffer); let cur = null;
      for (let i = 8; i < b.length;) {
        const n = v.getUint32(i), type = String.fromCharCode(...b.subarray(i + 4, i + 8)), at = i + 8; i += 12 + n;
        if (type === 'fcTL') { cur = { w: v.getUint32(at + 4), h: v.getUint32(at + 8), x: v.getUint32(at + 12), y: v.getUint32(at + 16), at: R.ms, data: null }; R.ms += 1000 * v.getUint16(at + 20) / (v.getUint16(at + 22) || 100); if (cur.w === SCR[0] && cur.h === SCR[1]) R.keys.push(R.frames.length); R.frames.push(cur); }
        if (type === 'IDAT') cur.data = b.subarray(at, at + n);
        if (type === 'fdAT') cur.data = b.subarray(at + 4, at + n);
      }
    })());
    return R;
  })());
}
// 一帧的像素：RGB，每行用「与左邻之差」过滤
function pixels(f) {
  const raw = inflate(f.data, f.h * (f.w * 3 + 1)), im = new ImageData(f.w, f.h), d = im.data;
  for (let y = 0, i = 0, o = 0; y < f.h; y++) { i++; let r = 0, g = 0, b = 0; for (let x = 0; x < f.w; x++, o += 4) { r = (r + raw[i++]) & 255; g = (g + raw[i++]) & 255; b = (b + raw[i++]) & 255; d[o] = r; d[o + 1] = g; d[o + 2] = b; d[o + 3] = 255; } }
  return im;
}
// 录像里某个标记的时刻与控件位置（屏幕像素）。名字见 research/lab/10_film.lua
const markOf = (name, m, nth = 0) => { const q = reel(name).marks.filter((r) => r[1] === m)[nth]; if (!q) { console.warn('no mark', name, m); return { t: 0, box: [0, 0, 10, 10] }; } return { t: q[0], box: q.slice(2) }; };
const msOf = (name, m, nth = 0, add = 0) => markOf(name, m, nth).t + add;

// ── 透视 ──
const rectQuad = (z, x, y) => [[(0 - x) * z + 960, (0 - y) * z + SHOW_H / 2], [(SCR[0] - x) * z + 960, (0 - y) * z + SHOW_H / 2], [(SCR[0] - x) * z + 960, (SCR[1] - y) * z + SHOW_H / 2], [(0 - x) * z + 960, (SCR[1] - y) * z + SHOW_H / 2]];
// 单位方块到四边形的投影矩阵（按行）
function square([a, b, c, d]) {
  const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1];
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) return [b[0] - a[0], d[0] - a[0], a[0], b[1] - a[1], d[1] - a[1], a[1], 0, 0, 1];
  const x1 = b[0] - c[0], x2 = d[0] - c[0], y1 = b[1] - c[1], y2 = d[1] - c[1], D = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / D, k = (x1 * sy - sx * y1) / D;
  return [b[0] - a[0] + g * b[0], d[0] - a[0] + k * d[0], a[0], b[1] - a[1] + g * b[1], d[1] - a[1] + k * d[1], a[1], g, k, 1];
}
const mul = (A, B) => { const C = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]); return C; };
const inv = ([a, b, c, d, e, f, g, h, i]) => { const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C; return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map((v) => v / D); };
const scaleM = (w, h2) => [1 / w, 0, 0, 0, 1 / h2, 0, 0, 0, 1];
const cssM = (m) => { const s = m[8]; const q = m.map((v) => v / s); return `matrix3d(${[q[0], q[3], 0, q[6], q[1], q[4], 0, q[7], 0, 0, 1, 0, q[2], q[5], 0, 1].map((v) => +v.toFixed(9)).join(',')})`; };
const applyM = (m, x, y) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };

// ── 底片。quad 为屏幕四角在 1920 × 1080 画面里的位置，由 tools/plate.py 写出，抄自 src/media/plate/*.json ──
const PLATES = window.PLATE_QUADS || {}, BARE = { stick: 1 }; // BARE：画面里没有屏幕的底片
// 镜头位置的几种写法：'wide' 底片原样；{ k, x, y } 底片放大 k 倍、以底片的 (x, y) 点为中心；'one' 屏幕原尺寸，四周留出机身和桌面；{ z, x, y } 录像的 (x, y) 点放在画面中央，放大 z 倍
const YACA = [203, 70, 960, 600]; // yaca 窗口在桌面上的位置
const VIEW = { one: { z: 1, x: 683, y: 420 }, win: { z: 1.6, x: 683, y: 370 }, screen: { z: 1.26, x: 683, y: 384 } };
const quadOf = (plate, v) => { if (typeof v === 'string' && VIEW[v]) v = VIEW[v]; if (typeof v === 'string' || !v) return PLATES[plate].quad; if (Array.isArray(v)) return v; if (v.k) return PLATES[plate].quad.map(([a, b]) => [(a - v.x) * v.k + 960, (b - v.y) * v.k + SHOW_H / 2]); return rectQuad(v.z, v.x, v.y); };
const span = (q) => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
// 标签的尺寸：场景没显示时直接量会得到 0，跳到场景的第一帧就摆错了。在常驻的隐藏容器里量一份副本；字体就绪前的结果不缓存
const SIZES = new Map(); let ruler = null;
function sizeOf(e) { const k = e.className + '|' + e.innerHTML, hit = SIZES.get(k); if (hit) return hit; if (!ruler) { ruler = h('div', '', document.getElementById('stage')); css(ruler, { position: 'absolute', left: 0, top: 0, visibility: 'hidden' }); } const c = e.cloneNode(true); c.removeAttribute('style'); ruler.appendChild(c); const r = [c.offsetWidth, c.offsetHeight]; c.remove(); if (document.fonts.status === 'loaded' && r[1]) SIZES.set(k, r); return r; }
const io = (k) => { k = clamp(k); return k * k * k * (k * (6 * k - 15) + 10); };
function between(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const s0 = span(a), s1 = span(b), w = Math.abs(s1 / s0 - 1) < 0.01 ? k : (s0 * Math.pow(s1 / s0, k) - s0) / (s1 - s0);
  return a.map((p, i) => [p[0] + (b[i][0] - p[0]) * w, p[1] + (b[i][1] - p[1]) * w]);
}

// ── 镜头表 ──
// shot(t0, { plate, reel, play: [[t, ms]…], cam: [[t, 去向, 秒]…], from: 起始取景, cut: 与上一镜的叠化秒数, pointer: false })
const SHOTS = [];
function shot(t0, o) { const s = { t0, plate: 'desk', from: 'one', cam: [], play: [[t0, 0]], cut: 0.35, ...o }; if (s.reel) s.R = reel(s.reel); if (s.over) { const im = new Image(); im.src = s.over.src; wait(im.decode()); s.over.img = im; } SHOTS.push(s); return s; }
const msAt = (play, t) => { if (t <= play[0][0]) return play[0][1]; for (let i = 1; i < play.length; i++) if (t < play[i][0]) { const [a, p] = play[i - 1], [b, q] = play[i]; return p + (q - p) * (t - a) / (b - a); } return play[play.length - 1][1]; };
const quadAt = (s, t) => { let q = quadOf(s.plate, s.from); for (const [a, v, d = 1.1] of s.cam) { if (t <= a) break; q = between(q, quadOf(s.plate, v), io((t - a) / d)); } return q; };
const shotAt = (t) => { let k = -1; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t0) k = i; return k; };
// 录像坐标 → 画面坐标，供圈注跟着镜头走
const toFrame = (t, x, y) => { const k = shotAt(t); if (k < 0 || SHOTS[k].blank) return [-999, -999]; const m = mul(square(quadAt(SHOTS[k], t)), scaleM(...SCR)); return applyM(m, x, y); };

// 圈注属于它开始时的那一镜：切走以后按那一镜最后的取景淡出，不跟着新镜头跳位
const pinned = (t0, t1) => { let lo = null, hi = 0; return (t) => { if (lo == null) { const k = shotAt(t0 + Math.min(0.5, (t1 - t0) / 2)); lo = k >= 0 ? SHOTS[k].t0 : -1e9; hi = SHOTS[k + 1] ? SHOTS[k + 1].t0 - 0.001 : 1e9; } return Math.max(lo, Math.min(hi, t)); }; };

// 指针：私有桌面不画指针，用系统自己的箭头（src/media/arrow.png）补上，按录像里记下的控件位置走
let ARROW = null; { const a = new Image(); a.src = 'media/arrow.png'; wait(a.decode().then(() => { ARROW = a; })); }
function pointerAt(R, ms) {
  let at = null, from = null;
  for (const [t, name, l, tp, r, b] of R.marks) {
    if (l == null) continue; const kind = name.split(' ')[0], to = [l + Math.min(r - l, 160) * 0.5, tp + (b - tp) * 0.62];
    if (kind === 'go') { if (ms < t) break; const c = R.marks.find((m) => m[0] > t && /^(click|choose)/.test(m[1]) && m[1].split(' ').slice(1).join(' ') === name.slice(3)), e = c ? c[0] - 130 : t + 600; from = at || [to[0] - 150, Math.min(730, to[1] + 90)]; const k = io((ms - t) / (e - t)); at = [lerp(from[0], to[0], k), lerp(from[1], to[1], k)]; }
  }
  return at;
}

function buildStage(parent) {
  const layers = [0, 1].map(() => {
    const el = h('div', 'shot', parent), imgs = {}; for (const p in PLATES) { const i = h('img', 'plate', el); i.src = `media/plate/${p}.jpg`; wait(i.decode()); imgs[p] = i; }
    const cv = h('canvas', 'screen', el); cv.width = SCR[0]; cv.height = SCR[1]; cv.dataset.name = '录像'; cv.setAttribute('data-camera', ''); /* 舞台的镜头就是这块画布的变换：让 scan.js 的 ZOOM 查得到 */ const glass = h('div', 'glass', el), ph = h('canvas', 'screen phone', el); ph.width = 390; ph.height = 844; css(ph, { width: '390px', height: '844px' }); ph.dataset.name = '手机屏幕'; const off = document.createElement('canvas'); off.width = SCR[0]; off.height = SCR[1];
    return { el, imgs, cv, glass, ph, pg: ph.getContext('2d'), g: cv.getContext('2d'), og: off.getContext('2d', { willReadFrequently: false }), off, name: '', last: -1, shown: '', plate: '' };
  });
  const draw = (l, s, t) => {
    const q = quadAt(s, t), H = square(q), P = PLATES[s.plate];
    if (l.plate !== s.plate) { for (const p in l.imgs) l.imgs[p].style.visibility = p === s.plate ? 'inherit' : 'hidden'; l.plate = s.plate; } // 用 inherit 不用 visible：写 visible 的子元素会从隐藏的层里透出来
    l.imgs[s.plate].style.transform = cssM(mul(mul(H, inv(square(P.quad))), [0.5, 0, 0, 0, 0.5, 0, 0, 0, 1])); // 底片按两倍尺寸渲染
    const z = span(q) / SCR[0], flat = Math.abs(q[0][1] - q[1][1]) < 0.01 && Math.abs(q[0][0] - q[3][0]) < 0.01, whole = flat && Math.abs(z - Math.round(z)) < 1e-6;
    l.cv.style.transform = cssM(mul(H, s.R ? scaleM(...SCR) : [1.014 / SCR[0], 0, -0.007, 0, 1.014 / SCR[1], -0.007, 0, 0, 1])); l.cv.style.imageRendering = whole ? 'pixelated' : 'auto'; l.glass.style.transform = cssM(mul(H, scaleM(...SCR)));
    const far = 1 - clamp((z - 0.6) / 0.4); l.glass.style.opacity = (0.35 + 0.65 * far).toFixed(3); l.glass.style.visibility = z > 1.2 || BARE[s.plate] ? 'hidden' : 'inherit';
    l.cv.style.filter = far > 0.001 ? `brightness(${(1 - 0.1 * far).toFixed(3)})` : 'none';
    l.ph.style.visibility = s.phone ? 'inherit' : 'hidden';
    if (s.phone) l.ph.style.transform = cssM(mul(mul(mul(H, inv(square(P.quad))), square(P.phone)), scaleM(390, 844)));
    l.cv.style.visibility = BARE[s.plate] ? 'hidden' : 'inherit'; if (!s.R) { if (l.name !== 'off') { l.g.fillStyle = '#08090c'; l.g.fillRect(0, 0, ...SCR); l.name = 'off'; l.last = -1; l.shown = ''; } return; } // 没有录像的镜头：屏幕熄灭
    const ms = msAt(s.play, t), F_ = s.R.frames; let n = 0, hi = F_.length - 1; while (n < hi) { const m = (n + hi + 1) >> 1; if (F_[m].at <= ms) n = m; else hi = m - 1; }
    if (l.name !== s.reel || n < l.last) { l.name = s.reel; l.last = -1; }
    if (n !== l.last) { let i = l.last + 1; for (const k of s.R.keys) if (k <= n && k > i) i = k; for (; i <= n; i++) l.og.putImageData(pixels(F_[i]), F_[i].x, F_[i].y); l.last = n; l.shown = ''; }
    const p = s.pointer === false ? null : typeof s.pointer === 'function' ? s.pointer(t) : pointerAt(s.R, ms), up = s.over && t >= s.over.t0, key = (p ? p.slice(0, 2).map(Math.round).join() + (p[2] ? 'g' : '') : '-') + (up ? '+' : ''); if (key !== l.shown) { l.g.drawImage(l.off, 0, 0); if (up) l.g.drawImage(s.over.img, s.over.x, s.over.y); if (p && p[2]) { const [sx, sy, sw, sh] = p[2]; l.g.globalAlpha = 0.7; l.g.drawImage(l.off, sx, sy, sw, sh, Math.round(p[0]) + 6, Math.round(p[1]) - 8, sw, sh); l.g.globalAlpha = 1; } if (p && ARROW) l.g.drawImage(ARROW, Math.round(p[0]), Math.round(p[1])); l.shown = key; }
    if (s.phone) { // 手机相机里看到的就是后面那块屏幕：同一帧画面裁一块竖幅
      const g = l.pg, [cx, cy, cw] = s.phone; g.fillStyle = '#000'; g.fillRect(0, 0, 390, 844); g.drawImage(l.cv, cx, cy, cw, cw * 620 / 390, 0, 84, 390, 620); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); for (const k of [1, 2]) { g.moveTo(130 * k, 84); g.lineTo(130 * k, 704); g.moveTo(0, 84 + 206.7 * k); g.lineTo(390, 84 + 206.7 * k); } g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(195, 772, 34, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(195, 772, 27, 0, 7); g.fill(); const f = s.snap ? clamp(1 - Math.abs(t - s.snap) / 0.09) : 0; if (f) { g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(0, 84, 390, 620); }
    }
  };
  let used = [-1, -1];
  F((t) => {
    const k = shotAt(t), s = SHOTS[k], a = s ? clamp((t - s.t0) / s.cut) : 0, prev = k > 0 && a < 1 ? k - 1 : -1;
    // 两层轮换：当前一镜用奇偶决定的那一层，叠化时上一镜留在另一层
    const cur = layers[(k + 2) % 2], old = layers[(k + 1) % 2];
    if (s && !s.blank) { draw(cur, s, t); cur.el.style.visibility = 'visible'; } else cur.el.style.visibility = 'hidden';
    const ps = SHOTS[prev]; if (ps && !ps.blank) { draw(old, ps, t); old.el.style.visibility = 'visible'; } else old.el.style.visibility = 'hidden';
    cur.el.style.zIndex = 2; old.el.style.zIndex = 1; cur.el.style.opacity = prev >= 0 ? io(a).toFixed(4) : 1;
    // 从录像切到空白页：上一镜在下面留着，由空白页自己盖上来
    old.el.style.opacity = 1;
  });
}

// ── 圈注：跟着录像里的位置走。box = [左, 上, 右, 下]（录像像素）──
// 有圈注时，圈外压暗一层，讲到哪里哪里亮着。整片共用一块画布，几处圈注同时在，亮的就是几处
const DIMS = [];
function dimmer(parent) {
  const c = h('canvas', '', parent); c.width = 960; c.height = 484; css(c, { position: 'absolute', left: 0, top: 0, width: '1920px', height: '968px', zIndex: 3 }); c.dataset.name = '圈外压暗'; const g = c.getContext('2d'); let last = '', runs = null;
  F((t) => {
    // 前后脚的几处圈注之间保持压暗，只换亮的位置，不闪
    if (!runs) { runs = []; for (const [t0, t1, , , k] of DIMS.slice().sort((x, y) => x[0] - y[0])) { const l = runs[runs.length - 1]; if (l && t0 - l[1] < 0.45) { l[1] = Math.max(l[1], t1); l[2] = Math.max(l[2], k); } else runs.push([t0, t1, k]); } }
    let a = 0; for (const [t0, t1, k] of runs) a = Math.max(a, clamp((t - t0) / 0.3) * (1 - clamp((t - t1) / 0.25)) * k);
    const holes = []; for (const [t0, t1, box, pad, , at] of DIMS) { const v = clamp((t - t0) / 0.3) * (1 - clamp((t - t1) / 0.25)); if (v <= 0.001) continue; const b = typeof box === 'function' ? box(t) : box, [x0, y0] = toFrame(at(t), b[0] - pad, b[1] - pad), [x1, y1] = toFrame(at(t), b[2] + pad, b[3] + pad); holes.push([x0, y0, x1 - x0, y1 - y0, v].map((n) => +n.toFixed(2))); }
    const key = a.toFixed(3) + JSON.stringify(holes); c.style.visibility = a > 0.001 ? 'visible' : 'hidden'; if (key === last) return; last = key; g.clearRect(0, 0, 960, 484); if (a <= 0.001) return;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(24,26,32,${a.toFixed(3)})`; g.fillRect(0, 0, 960, 484); g.globalCompositeOperation = 'destination-out'; for (const [x, y, w, q, v] of holes) { g.fillStyle = `rgba(0,0,0,${v})`; g.fillRect(x / 2, y / 2, w / 2, q / 2); }
  });
}
function ring(root, t0, t1, box, o = {}) {
  const e = h('div', 'ring' + (o.cls ? ' ' + o.cls : ''), root); e.dataset.name = '圈线'; const pad = o.pad != null ? o.pad : 4; let lab = null;
  if (o.text) { lab = h('div', 'note', root, o.text); if (o.gloss) lab.dataset.gloss = o.gloss; }
  const at = pinned(t0, t1);
  F((t) => {
    const a = clamp((t - t0) / 0.28) * (1 - clamp((t - t1) / 0.22)), on = a > 0.001; e.style.visibility = on ? 'visible' : 'hidden'; if (lab) lab.style.visibility = on ? 'visible' : 'hidden'; if (!on) return;
    const b = typeof box === 'function' ? box(t) : box, [x0, y0] = toFrame(at(t), b[0] - pad, b[1] - pad), [x1, y1] = toFrame(at(t), b[2] + pad, b[3] + pad), k = 1 + 0.04 * (1 - io(clamp((t - t0) / 0.28)));
    css(e, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px', opacity: a.toFixed(3), transform: `scale(${k.toFixed(4)})` });
    if (lab) { const side = o.at || 'b', [w, hh] = sizeOf(lab), g = 18; let x = side === 'r' ? x1 + g : side === 'l' ? x0 - w - g : x0 + (o.dx || 0), y = side === 'b' ? y1 + g : side === 't' ? y0 - hh - g : (y0 + y1) / 2 - hh / 2; x = Math.max(60, Math.min(1860 - w, x)); y = Math.max(24, Math.min(SHOW_H - hh - 20, y + (o.dy || 0))); css(lab, { left: x + 'px', top: y + 'px', opacity: a.toFixed(3) }); }
  });
  if (o.dim !== false) DIMS.push([t0, t1, box, pad, o.dim || 0.2, at]);
  if (o.sfx !== false) sfx(o.sfx || 'tick', t0, { g: 0.35 });
  return e;
}
// 录像放得比原速快 1.6 倍以上、持续 0.5 秒以上，就在右上角标「录像加速播放」；短于 0.5 秒的跳跃是剪辑，不标
function speedMark(parent) {
  const e = h('div', 'note src', parent, '录像加速播放'); let runs = null; e.dataset.name = '加速标记'; e.style.zIndex = 4;
  F((t) => {
    if (!runs) { runs = []; SHOTS.forEach((s, i) => { if (!s.R || s.play.length < 2) return; const end = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : 1e9; for (let k = 1; k < s.play.length; k++) { const [a, p] = s.play[k - 1], [b, q] = s.play[k], u = Math.max(a, s.t0), v = Math.min(b, end); if (v - u >= 0.5 && (q - p) / (b - a) > 1600) { const last = runs[runs.length - 1]; if (last && u - last[1] < 0.6) last[1] = v; else runs.push([u, v]); } } }); runs = runs.map(([u, v]) => [u - 0.2, Math.max(v, u + 2.6)]).reduce((o, r) => { const l = o[o.length - 1]; if (l && r[0] < l[1] + 0.8) l[1] = Math.max(l[1], r[1]); else o.push(r); return o; }, []); } // 至少停够读完的时间；挨得近的并成一段
    let a = 0; for (const [u, v] of runs) a = Math.max(a, Math.min(clamp((t - u) / 0.2), clamp((v + 0.4 - t) / 0.25))); e.style.visibility = a > 0.001 ? 'visible' : 'hidden'; if (a > 0.001) css(e, { left: 1860 - sizeOf(e)[0] + 'px', top: '24px', opacity: a.toFixed(3) });
  });
}
// 说明牌：固定在画面上的一块
function plaque(root, x, y, html, t0, t1, o = {}) {
  const e = h('div', 'note ' + (o.cls || ''), root, html); px(e, x, y); if (o.w) e.style.width = o.w + 'px'; if (o.gloss) e.dataset.gloss = o.gloss;
  F((t) => { const a = clamp((t - t0) / 0.3) * (1 - clamp((t - t1) / 0.25)); e.style.visibility = a > 0.001 ? 'visible' : 'hidden'; e.style.opacity = a.toFixed(3); e.style.transform = `translateY(${((1 - io(clamp((t - t0) / 0.3))) * 18).toFixed(2)}px)`; });
  return e;
}

// ── Lua 代码页：yaca 查看器的样子（行号、浅底、高亮），字号放大到能在视频里读 ──
const LUA_KEY = new Set('and break do else elseif end false for function goto if in local nil not or repeat return then true until while global'.split(' '));
const luaHTML = (s) => { const out = []; const re = /(--[^\n]*)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\[\[[\s\S]*?\]\])|(0x[\da-fA-F]+|\d+(?:\.\d+)?)|([A-Za-z_\u4e00-\u9fff][\w\u4e00-\u9fff]*)|([\s\S])/g; const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;'); let m; while ((m = re.exec(s))) out.push(m[1] ? `<i class="c">${esc(m[1])}</i>` : m[2] ? `<i class="s">${esc(m[2])}</i>` : m[3] ? `<i class="n">${m[3]}</i>` : m[4] ? (LUA_KEY.has(m[4]) ? `<i class="k">${m[4]}</i>` : esc(m[4])) : esc(m[5])); return out.join(''); };
// lines: [[出现时刻, 代码, { hot: [t0, t1] }]…]；代码为 null 表示空行；out 行用 { out: true }：程序的输出
// 每行从左到右敲出来：按半角字宽一格一格露出，文字本身不拆。x.d 给出这一行敲多少秒
const cells = (e) => [...e.textContent].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e7f ? 1.7 : 1), 0);
function luaPage(root, t0, t1, o) {
  const page = h('div', 'lua ' + (o.cls || ''), root), fs = o.size || 44, lh = Math.round(fs * 1.62); if (o.box) px(page, ...o.box); page.dataset.name = 'Lua 页';
  if (o.tab) h('div', 'tab', page, `<b>${o.tab}</b>`);
  const body = h('div', 'code', page); css(body, { fontSize: fs + 'px', lineHeight: lh + 'px', top: (o.top != null ? o.top : 130) + 'px' }); let no = 0;
  for (const [at, code, x = {}] of o.lines) {
    const r = h('div', 'ln' + (x.out ? ' out' : ''), body); h('span', 'no', r, x.out ? '&gt;' : String(++no)); const c = h('span', 'tx', r, code == null ? '' : x.out ? code : luaHTML(code)); if (x.name) c.dataset.name = x.name;
    const hots = !x.hot ? [] : Array.isArray(x.hot[0]) ? x.hot : [x.hot], bars = hots.map(() => h('div', 'hot', r)); // 高亮条：这一行讲多久，就用多久从左扫到右
    const len = Math.ceil(cells(c)), pace = x.d ? x.d / Math.max(1, len) : Math.min(0.045, 1.1 / Math.max(1, len)); F((t) => { r.style.opacity = t >= at ? 1 : 0; const n = Math.max(0, Math.floor((t - at) / pace) + 1); c.style.clipPath = n >= len ? 'none' : `inset(0 calc(100% - ${(n * 0.6).toFixed(1)}em) 0 0)`; hots.forEach((ho, i) => { const bar = bars[i], q = 1 - clamp((t - ho[1]) / 0.25), long = Math.min(ho[1], t1) - ho[0], w = clamp((t - ho[0]) / (long > 2 ? long * 0.92 : 0.2)); bar.style.width = (w * 100).toFixed(2) + '%'; bar.style.opacity = q.toFixed(3); }); });
    if (code != null && x.sfx !== false) sfx('key', at, { g: 0.5 });
  }
  F((t) => { const a = clamp((t - t0) / 0.3) * (1 - clamp((t - t1) / 0.3)) * (o.gap ? 1 - clamp((t - o.gap[0]) / 0.3) * (1 - clamp((t - o.gap[1]) / 0.3)) : 1); page.style.visibility = a > 0.001 ? 'visible' : 'hidden'; page.style.opacity = a.toFixed(3); if (o.slide !== false) page.style.transform = `translateY(${((1 - io(clamp((t - t0) / 0.4))) * 30).toFixed(2)}px)`; });
  return { page, body, lh };
}
// 整页的图（网页截图、照片）：在画面里取一块，可以缓慢移动取景。view = [中心x, 中心y, 倍数]
function still(root, src, t0, t1, views, o = {}) {
  const e = h('div', 'still', root), im = h('img', '', e); im.src = src; wait(im.decode()); e.dataset.name = o.name || '图'; const r = o.box || [0, 0, 1920, SHOW_H]; px(e, ...r);
  const at = (t) => { let v = views[0][1]; for (let i = 1; i < views.length; i++) { const [a, n, d = 1.2] = views[i]; if (t > a) { const k = io((t - a) / d), s0 = v[2], s1 = n[2], z = s0 * Math.pow(s1 / s0, k), w = Math.abs(s1 / s0 - 1) < 0.005 ? k : (1 / s0 - 1 / z) / (1 / s0 - 1 / s1); v = [lerp(v[0], n[0], w), lerp(v[1], n[1], w), z]; } } return v; };
  e.pt = (t, x, y) => { const [cx, cy, z] = at(t); return [r[0] + r[2] / 2 + (x - cx) * z, r[1] + r[3] / 2 + (y - cy) * z]; };
  F((t) => { const a = clamp((t - t0) / (o.fade || 0.35)) * (1 - clamp((t - t1) / 0.3)); e.style.visibility = a > 0.001 ? 'visible' : 'hidden'; if (a <= 0.001) return; e.style.opacity = a.toFixed(3); const [cx, cy, z] = at(t); im.style.transform = `translate(${(r[2] / 2 - cx * z).toFixed(3)}px,${(r[3] / 2 - cy * z).toFixed(3)}px) scale(${z.toFixed(5)})`; });
  return e;
}
// 图上的圈线
function mark(root, st, t0, t1, b, o = {}) {
  const e = h('div', 'ring', root); e.dataset.name = '圈线'; const n = o.text ? h('div', 'note', root, o.text) : null;
  F((t) => { const a = clamp((t - t0) / 0.28) * (1 - clamp((t - t1) / 0.22)); for (const q of [e, n]) if (q) { q.style.visibility = a > 0.001 ? 'visible' : 'hidden'; q.style.opacity = a.toFixed(3); } if (a <= 0.001) return; const [x0, y0] = st.pt(t, b[0], b[1]), [x1, y1] = st.pt(t, b[2], b[3]); css(e, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' }); if (n) px(n, Math.max(60, Math.min(1860 - sizeOf(n)[0], x0)), (o.at === 't' ? y0 - sizeOf(n)[1] - 18 : y1 + 18)); });
  sfx('tick', t0, { g: 0.35 }); return e;
}

// 盖住舞台的白页（yaca 的画布色），整页淡入淡出
function sheet(root, t0, t1, o = {}) { const e = h('div', 'white', root); if (o.bg) e.style.background = o.bg; F((t) => { const a = clamp((t - t0) / (o.d || 0.35)) * (1 - clamp((t - t1) / 0.3)); e.style.visibility = a > 0.001 ? 'visible' : 'hidden'; e.style.opacity = a.toFixed(3); }); return e; }
// yaca 的标志，按程序里的动作走。chain 同 MARK.chain，时间用秒
function logo(parent, x, y, n, chain, o = {}) { const m = MARK.element(parent, x, y, n, o.bg != null ? o.bg : 0xffffff), list = chain.map(([t, mode, q]) => [t * 1000, mode, q]); F((t) => { if (parent.style.visibility !== 'hidden') m.show(MARK.chain(list, t * 1000, o.side)); }); return m; }
