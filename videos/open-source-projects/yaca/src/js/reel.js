// 真机录像的播放：把 research/lab/08_compose.js 导出的 APNG 按时刻解成一帧画面，交给三维世界里的屏幕。画面只由 t 决定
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

const msAt = (play, t) => { if (t <= play[0][0]) return play[0][1]; for (let i = 1; i < play.length; i++) if (t < play[i][0]) { const [a, p] = play[i - 1], [b, q] = play[i]; if (b - a < 0.15 && Math.abs(q - p) > 400) return p; /* 间隔极短而录像差得远：是跳到另一段，不能把中间的画面一闪而过 */ return p + (q - p) * (t - a) / (b - a); } return play[play.length - 1][1]; };
const io = (k) => { k = clamp(k); return k * k * k * (k * (6 * k - 15) + 10); };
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

