// Author: Claude Opus 5.6
// 把 08_record_desktop.py 的记录合成整屏画面：按记下的位置与层次原样叠放，不缩放、不修饰。
//   node 08_compose.js <记录目录> list
//   node 08_compose.js <记录目录> frame <毫秒,毫秒…> <输出%.png>
//   node 08_compose.js <记录目录> raw <从> <到> <输出目录>      每个变化时刻一份 bgr0 原始整屏，供 09_mark_check.js 比对
//   node 08_compose.js <记录目录> apng <输出.png> <从-到,从-到…>   动图：只存变化的矩形，供 src/js/reel.js 回放；段与段之间的画面不导出
//   node 08_compose.js <记录目录> film <输出.png> <从-到,从-到…|all>   供 src/js/stage.js 回放：同上，另每隔一段存一张整幅以便跳转；同名 .json 记下各标记的时刻与控件位置
//   node 08_compose.js <记录目录> cursor <输出.png>              系统自己的箭头，带透明度
//   node 08_compose.js <记录目录> video <输出.mp4> [从 到]     无损 RGB，变化时刻、标记和窗口位置写进同名 .json
const fs = require('fs'), zlib = require('zlib'), { spawn, spawnSync } = require('child_process');
const [D, what, a1, a2, a3] = process.argv.slice(2), W = 1366, H = 768; let fd = fs.openSync(D + '/win.bin', 'r');
const info = {}, marks = [], ticks = [];
for (const l of fs.readFileSync(D + '/index.jsonl', 'utf8').split('\n')) { if (!l) continue; const r = JSON.parse(l); if (r.win) info[r.win] = [r.cls, r.title]; else if (r.mark) marks.push([r.mark, r.t]); else if (r.tick != null) info.tick = r.tick; else ticks.push(r); }
const load = (at) => { const n = Buffer.alloc(4); fs.readSync(fd, n, 0, 4, at); const z = Buffer.alloc(n.readUInt32LE(0)); fs.readSync(fd, z, 0, z.length, at + 4); return zlib.inflateSync(z); };
// 截图缓冲先清零，子窗口还没画完就被截走时会留下纯黑的方块，这一份不显示，沿用上一份；后面只存了几行的记录仍叠在它上面，所以原始状态另存一份 raw
// 判据：8 行以上出现 34 像素以上的纯黑段；或 14 到 33 像素宽、从同一列起连续 18 行都是实心（没画的小按钮、滚动条）。黑底的服务商图标宽 29、中间有图形，不会连续 18 行实心
const black = (p, w, h) => { const v = new Uint32Array(p.buffer, p.byteOffset, w * h), solid = new Map(); let bad = 0; for (let y = 24; y < h; y++) { let run = 0, wide = false; const row = new Map(); for (let x = 8; x <= w - 8; x++) { if (x < w - 8 && (v[y * w + x] & 0xffffff) === 0) { run++; continue; } if (run >= 34) wide = true; else if (run >= 14) { const k = (x - run) * 64 + run, n = (solid.get(k) || 0) + 1; if (n >= 18) return true; row.set(k, n); } run = 0; } solid.clear(); for (const [k, n] of row) solid.set(k, n); if (wide && ++bad >= 8) return true; } return false; };
let dropped = 0;
function* frames(from = 0, to = 1e12) {
  const pix = {}, size = fs.fstatSync(fd).size, whole = (at) => { if (at + 4 > size) return false; const n = Buffer.alloc(4); fs.readSync(fd, n, 0, 4, at); return at + 4 + n.readUInt32LE(0) <= size; }; let sig = ''; // 还在录的记录可能只写到一半，读到那里为止
  for (const k of ticks) {
    if (k.t > to || k.z.some((q) => q[5] >= 0 && !whole(q[5]))) break;
    for (const [w, , , cx, cy, at, y0 = 0, n = cy] of k.z) if (at >= 0) { let p = load(at); if (n < cy) { if (!pix[w] || pix[w].cx !== cx) continue; const q = Buffer.from(pix[w].raw); p.copy(q, y0 * cx * 4); p = q; } if (info[w][0] === 'YacaWindow' && black(p, cx, cy) && pix[w] && pix[w].cx === cx && pix[w].cy === cy) { dropped++; pix[w].raw = p; continue; } pix[w] = { p, raw: p, cx, cy, at }; }
    if (k.t < from) continue;
    const s = k.z.map(([w, x, y]) => w + ',' + x + ',' + y + ',' + (pix[w] && pix[w].at)).join(';'); if (s === sig) { yield [k.t, null, k.z]; continue; } sig = s;
    const b = Buffer.alloc(W * H * 4), desk = k.z.find((q) => info[q[0]][0] === 'Progman') || [0, 0, 0, W, H], down = desk[4] - H;
    for (const [w, x, y9] of [...k.z].reverse()) { const q = pix[w]; if (!q) continue; let y = y9;
      // 登录会话比 1366 × 768 大时，任务栏在更低、更宽的地方：搬到 768 的底边，左半取原任务栏左端（开始按钮、窗口按钮），右半取右端（时钟），中间本来就是同一种底色
      if (down > 0 && y >= desk[4] - 60) { y -= down; if (info[w][0] === 'Shell_TrayWnd') { for (let Y = Math.max(y, 0); Y < Math.min(y + q.cy, H); Y++) { const r = (Y - y) * q.cx; q.p.copy(b, Y * W * 4, (r - x) * 4, (r - x + 683) * 4); q.p.copy(b, (Y * W + 683) * 4, (r + q.cx + x - 683) * 4, (r + q.cx + x) * 4); } continue; } } const x0 = Math.max(x, 0), x1 = Math.min(x + q.cx, W); if (x1 <= x0) continue; for (let Y = Math.max(y, 0); Y < Math.min(y + q.cy, H); Y++) q.p.copy(b, (Y * W + x0) * 4, ((Y - y) * q.cx + x0 - x) * 4, ((Y - y) * q.cx + x1 - x) * 4); }
    yield [k.t, b, k.z];
  }
}
const raw = ['-f', 'rawvideo', '-pix_fmt', 'bgr0', '-s', `${W}x${H}`];
if (what === 'list') console.log(ticks.length, 'ticks', ticks.at(-1).t, 'ms', JSON.stringify(marks), JSON.stringify(info));
if (what === 'frame') { const want = a1.split(',').map(Number), keep = {}; for (const [t, b] of frames()) if (b) for (const w of want) if (t <= w) keep[w] = b; for (const w of want) spawnSync('ffmpeg', ['-v', 'error', '-y', ...raw, '-i', '-', '-frames:v', '1', '-pix_fmt', 'rgb24', a2.replace('%', w)], { input: keep[w], stdio: ['pipe', 'inherit', 'inherit'] }); }
if (what === 'raw') { fs.mkdirSync(a3, { recursive: true }); for (const [t, b] of frames(+a1, +a2)) if (b) fs.writeFileSync(a3 + '/' + String(t).padStart(6, '0') + '.bgr', b); }
if (what === 'video') (async () => {
  const from = +(a2 || 0), to = +(a3 || 1e12), p = spawn('ffmpeg', ['-v', 'error', '-y', ...raw, '-r', '30', '-i', '-', '-c:v', 'libx264rgb', '-crf', '0', '-preset', 'veryfast', '-g', '30', a1], { stdio: ['pipe', 'inherit', 'inherit'] }), at = [], rows = []; let last = '';
  for (const [t, b, z] of frames(from, to)) { if (b) { at.push(t); if (!p.stdin.write(b)) await new Promise((r) => p.stdin.once('drain', r)); } const q = JSON.stringify(z.map(([w, x, y, cx, cy]) => [...info[w], x, y, cx, cy])); if (q !== last) { rows.push([t, JSON.parse(q)]); last = q; } }
  p.stdin.end(); const code = await new Promise((r) => p.on('close', r)); fs.writeFileSync(a1.replace(/\.\w+$/, '.json'), JSON.stringify({ at, marks, end: Math.min(to, ticks.at(-1).t), windows: rows })); console.log('exit', code, 'frames', at.length, 'bytes', fs.statSync(a1).size, 'dropped', dropped);
})();
// ── PNG 输出 ──
const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const chunk = (type, data) => { const o = Buffer.alloc(12 + data.length); o.writeUInt32BE(data.length, 0); o.write(type, 4, 'latin1'); data.copy(o, 8); let c = 0xffffffff; for (let i = 4; i < 8 + data.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + data.length); return o; };
const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ihdr = (w, h, kind) => { const b = Buffer.alloc(13); b.writeUInt32BE(w, 0); b.writeUInt32BE(h, 4); b[8] = 8; b[9] = kind; return chunk('IHDR', b); };
if (what === 'cursor') { const q = fs.readFileSync(D + '/cursor.bin'), o = Buffer.alloc(32 * (32 * 4 + 1)); for (let i = 0; i < 1024; i++) { const k = i * 4, a = 255 - (q[4096 + k + 1] - q[k + 1]), at = (i >> 5) * 129 + 1 + (i & 31) * 4; for (let c = 0; c < 3; c++) o[at + c] = a ? Math.min(255, Math.round(q[k + 2 - c] * 255 / a)) : 0; o[at + 3] = a; } fs.writeFileSync(a1, Buffer.concat([SIG, ihdr(32, 32, 6), chunk('IDAT', zlib.deflateSync(o, { level: 9 })), chunk('IEND', Buffer.alloc(0))])); }
if (what === 'film') {
  const end = ticks.at(-1).t, parts = (!a2 || a2 === 'all' ? '0-' + end : a2).split(',').map((r) => { const [u, v] = r.split('-').map(Number); return [u, Math.min(v || end, end)]; }), W3 = W * 3 + 1;
  const to = (t) => { let n = 0; for (const [u, v] of parts) { if (t < u) return null; if (t <= v) return n + t - u; n += v - u; } return null; };
  // 标记：yaca 场次在 marks.txt（时钟用 tick 对齐），桌面场次直接在记录里
  const rows = []; const file = D + '/marks.txt';
  if (fs.existsSync(file) && fs.statSync(file).size) { let base = null, body = false; for (const l of fs.readFileSync(file, 'utf8').split('\n')) { if (/^===/.test(l)) { body = /transcript/.test(l); continue; } if (body) continue; let m = l.match(/^tick (\d+)/); if (m) { base = +m[1] - info.tick; continue; } m = l.match(/^(\d+) (.+?)((?: -?\d+){4})?$/); if (m && base != null) rows.push([base + +m[1], m[2], ...(m[3] ? m[3].trim().split(' ').map(Number) : [])]); } }
  else for (const [n, t] of marks) { const m = n.match(/^(.+?)((?: -?\d+){4})?$/); rows.push([t, m[1], ...(m[2] ? m[2].trim().split(' ').map(Number) : [])]); }
  const list = []; let prev = null, held = null, part = -1, sinceKey = 0; const GAP = 30;
  const emit = (at, cur, key) => {
    let x0 = 0, y0 = 0, x1 = W, y1 = H;
    if (!key) { const p = new Uint32Array(prev.buffer, prev.byteOffset, W * H), c = new Uint32Array(cur.buffer, cur.byteOffset, W * H); x0 = W; y0 = H; x1 = y1 = 0; for (let y = 0; y < H; y++) for (let x = 0, k = y * W; x < W; x++, k++) if ((p[k] ^ c[k]) & 0xffffff) { if (x < x0) x0 = x; if (x >= x1) x1 = x + 1; if (y < y0) y0 = y; y1 = y + 1; } if (x1 <= x0) return; }
    const w = x1 - x0, h = y1 - y0, o = Buffer.alloc(h * (w * 3 + 1)); for (let y = 0; y < h; y++) { let q = y * (w * 3 + 1), r0 = 0, g0 = 0, b0 = 0, k = ((y0 + y) * W + x0) * 4; o[q++] = 1; for (let x = 0; x < w; x++, k += 4) { const r = cur[k + 2], g = cur[k + 1], b = cur[k]; o[q++] = r - r0; o[q++] = g - g0; o[q++] = b - b0; r0 = r; g0 = g; b0 = b; } }
    list.push({ at, x: x0, y: y0, w, h, z: zlib.deflateSync(o, { level: 9 }) }); prev = cur; sinceKey = key ? 0 : sinceKey + w * h;
  };
  for (const [t, b] of frames()) { if (b) held = b; const i = parts.findIndex(([u, v]) => t >= u && t <= v); if (i < 0 || !held) continue; const at = to(t); if (i !== part) { part = i; emit(at, held, true); continue; } if (at - list.at(-1).at < GAP || held === prev) continue; emit(at, held, sinceKey > W * H * 6); }
  const total = parts.reduce((n, [u, v]) => n + v - u, 0), out = [SIG, ihdr(W, H, 2)], ac = Buffer.alloc(8); ac.writeUInt32BE(list.length, 0); out.push(chunk('acTL', ac)); let seq = 0;
  list.forEach((f, i) => { const c = Buffer.alloc(26); c.writeUInt32BE(seq++, 0); c.writeUInt32BE(f.w, 4); c.writeUInt32BE(f.h, 8); c.writeUInt32BE(f.x, 12); c.writeUInt32BE(f.y, 16); c.writeUInt16BE(Math.min(65535, Math.max(1, (i + 1 < list.length ? list[i + 1].at : total + 1) - f.at)), 20); c.writeUInt16BE(1000, 22); out.push(chunk('fcTL', c)); if (!i) out.push(chunk('IDAT', f.z)); else { const n = Buffer.alloc(4); n.writeUInt32BE(seq++, 0); out.push(chunk('fdAT', Buffer.concat([n, f.z]))); } });
  out.push(chunk('IEND', Buffer.alloc(0))); fs.writeFileSync(a1, Buffer.concat(out)); const kept = rows.map(([t, ...r]) => [to(t), ...r]).filter((r) => r[0] != null); fs.writeFileSync(a1.replace(/\.png$/, '.json'), '[\n' + kept.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
  console.log(a1.split('/').at(-1), 'frames', list.length, 'keys', list.filter((f) => f.w === W && f.h === H).length, 'ms', total, 'bytes', fs.statSync(a1).size, 'marks', kept.length, 'dropped', dropped);
}
if (what === 'apng') {
  const parts = a2.split(',').map((r) => r.split('-').map(Number)), list = []; let old = null, clock = 0;
  for (const [t, b] of frames()) {
    const i = parts.findIndex(([u, v]) => t >= u && t <= v); if (i < 0) { if (b) old = null; if (list.length && list.at(-1).live) { list.at(-1).live = false; } if (b) frames.held = b; continue; }
    const cur = b || (list.length && list.at(-1).live ? null : frames.held); const at = parts.slice(0, i).reduce((n, [u, v]) => n + v - u, 0) + t - parts[i][0]; clock = at; if (!cur) continue;
    const prev = list.length ? list.at(-1).full : null; let x0 = 0, y0 = 0, x1 = W, y1 = H;
    if (prev) { const p = new Uint32Array(prev.buffer, prev.byteOffset, W * H), c = new Uint32Array(cur.buffer, cur.byteOffset, W * H); x0 = W; y0 = H; x1 = y1 = 0; for (let y = 0; y < H; y++) for (let x = 0, k = y * W; x < W; x++, k++) if (((p[k] ^ c[k]) & 0xffffff)) { if (x < x0) x0 = x; if (x >= x1) x1 = x + 1; if (y < y0) y0 = y; y1 = y + 1; } if (x1 <= x0) { continue; } prev && (list.at(-1).full = null); }
    const w = x1 - x0, h = y1 - y0, o = Buffer.alloc(h * (w * 3 + 1)); for (let y = 0; y < h; y++) { const at2 = y * (w * 3 + 1); o[at2] = 1; let r0 = 0, g0 = 0, b0 = 0; for (let x = 0; x < w; x++) { const k = ((y0 + y) * W + x0 + x) * 4, r = cur[k + 2], g = cur[k + 1], bb = cur[k], q = at2 + 1 + x * 3; o[q] = r - r0; o[q + 1] = g - g0; o[q + 2] = bb - b0; r0 = r; g0 = g; b0 = bb; } }
    list.push({ at, x: x0, y: y0, w, h, z: zlib.deflateSync(o, { level: 9 }), full: cur, live: true });
  }
  const out = [SIG, ihdr(W, H, 2)], ac = Buffer.alloc(8); ac.writeUInt32BE(list.length, 0); out.push(chunk('acTL', ac)); let seq = 0;
  list.forEach((f, i) => { const c = Buffer.alloc(26); c.writeUInt32BE(seq++, 0); c.writeUInt32BE(f.w, 4); c.writeUInt32BE(f.h, 8); c.writeUInt32BE(f.x, 12); c.writeUInt32BE(f.y, 16); c.writeUInt16BE(Math.min(65535, (i + 1 < list.length ? list[i + 1].at : clock + 500) - f.at), 20); c.writeUInt16BE(1000, 22); c[24] = 0; c[25] = 0; out.push(chunk('fcTL', c)); if (!i) out.push(chunk('IDAT', f.z)); else { const n = Buffer.alloc(4); n.writeUInt32BE(seq++, 0); out.push(chunk('fdAT', Buffer.concat([n, f.z]))); } });
  out.push(chunk('IEND', Buffer.alloc(0))); fs.writeFileSync(a1, Buffer.concat(out)); console.log('frames', list.length, 'ms', clock, 'bytes', fs.statSync(a1).size, 'dropped', dropped);
}
