// 测量 IBM 设计语言「2x Grid for video」示意图：https://www.ibm.com/design/language/2x-grid/ 上的 2xgrid_video.png
// 用法：node research/lab/01_measure_video_grid.js <示意图 PNG 路径>
// 示意图是调色板 PNG，先用 ffmpeg 转成 rgb24 原始像素再读。输出里的 key=value 行供 tools/gen_data.py 读取。
// 示意图宽 1152 px，换算到 1920 画幅后 1 个像素约合 2 px，所以读数有约 ±2 px 的误差；
// 末尾的整倍数一行把读数取到最接近的 30 px 整倍数，与页面文字（30px 一档、8 栏）对照。
// 示意图本身在 research/_src/web/（不入库），下载地址见 research/FACTS.md。
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const src = process.argv[2];
if (!src) { console.error('用法：node 01_measure_video_grid.js <2xgrid_video.png>'); process.exit(2); }
const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..');
const local = path.join(REPO, 'assets', 'ffmpeg', 'bin', process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
const FFMPEG = process.env.FFMPEG || (fs.existsSync(local) ? local : 'ffmpeg');
const head = fs.readFileSync(src);
const w = head.readUInt32BE(16), h = head.readUInt32BE(20);
const res = spawnSync(FFMPEG, ['-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 28 });
const raw = res.stdout;
if (!raw || raw.length !== w * h * 3) { console.error('ffmpeg 没有输出 rgb24 像素', res.stderr && res.stderr.toString()); process.exit(1); }
const at = (x, y) => { const i = (y * w + x) * 3; return [raw[i], raw[i + 1], raw[i + 2]]; };
const isLine = (c) => c[2] >= 250 && c[0] <= 160 && c[1] <= 196;                 // 栏线与边框：(124,172,255) / (155,191,255)
const isWhite = (c) => c[0] === 255 && c[1] === 255 && c[2] === 255;
const runs = (pred, n, get) => { const out = []; let s = -1; for (let i = 0; i <= n; i++) { const on = i < n && pred(get(i)); if (on && s < 0) s = i; if (!on && s >= 0) { out.push([s, i - 1]); s = -1; } } return out; };
const mid = (r) => (r[0] + r[1]) / 2;
const y0 = Math.round(h / 2);
const borders = runs(isLine, w, (x) => at(x, y0)).map(mid);
const n = borders.length - 1;
if (n < 2) { console.error('没有找到栏线'); process.exit(1); }
const kx = 1920 / (borders[n] - borders[0]);
console.log('image ' + w + 'x' + h + '  栏线 x = ' + borders.map((v) => v.toFixed(1)).join(' ') + '  横向比例 ' + kx.toFixed(4));
const cols = [];
for (let i = 0; i < n; i++) {
  const a = Math.ceil(borders[i]) + 2, b = Math.floor(borders[i + 1]) - 2;
  let lo = Infinity, hi = -Infinity;
  for (let x = a; x <= b; x++) if (isWhite(at(x, y0))) { lo = Math.min(lo, x); hi = Math.max(hi, x); }
  if (lo > hi) { console.error('第 ' + (i + 1) + ' 栏没有找到内容区'); process.exit(1); }
  // 内容区两侧各有一条 1 px 的浅灰边线（242,242,242），内容盒按两条边线的中心算
  cols.push({ pitch: (borders[i + 1] - borders[i]) * kx, padL: (lo - 1 - borders[i]) * kx, padR: (borders[i + 1] - hi - 1) * kx, content: (hi - lo + 2) * kx, lo, hi });
}
for (let i = 0; i < n; i++) console.log('栏 ' + (i + 1) + '  栏距 ' + cols[i].pitch.toFixed(1) + '  左内边距 ' + cols[i].padL.toFixed(1) + '  右内边距 ' + cols[i].padR.toFixed(1) + '  内容宽 ' + cols[i].content.toFixed(1));
const avg = (f) => cols.reduce((s, c) => s + f(c), 0) / n;
// 纵向：取第 1 栏内容区靠左的一个 x（避开红色中线与竖向小格线）
let xs = cols[0].lo + 3;
while (!isWhite(at(xs, y0)) || !isWhite(at(xs, y0 - 3)) || !isWhite(at(xs, y0 + 3))) xs++;
const vb = runs(isLine, h, (y) => at(xs, y)).map(mid);
const top = vb[0], bottom = vb[vb.length - 1];
const ky = 1080 / (bottom - top);
let ylo = Infinity, yhi = -Infinity;
for (let y = Math.ceil(top) + 2; y <= Math.floor(bottom) - 2; y++) if (isWhite(at(xs, y))) { ylo = Math.min(ylo, y); yhi = Math.max(yhi, y); }
// 内容区里的 30px 小格线是极浅的灰线（242,242,242），把白色切成一段一段：段数就是小格数
const cells = runs(isWhite, h, (y) => at(xs, y)).filter((r) => r[0] >= ylo && r[1] <= yhi).length;
const v = { topPad: (ylo - 1 - top) * ky, bottomPad: (bottom - yhi - 1) * ky, contentH: (yhi - ylo + 2) * ky };
console.log('纵向 x=' + xs + '  边框 y = ' + top.toFixed(1) + ' ' + bottom.toFixed(1) + '  纵向比例 ' + ky.toFixed(4) + '  上内边距 ' + v.topPad.toFixed(1) + '  下内边距 ' + v.bottomPad.toFixed(1) + '  内容高 ' + v.contentH.toFixed(1) + '  小格 ' + cells + '  小格边长 ' + (v.contentH / cells).toFixed(2));
const rawv = { columns: n, pitch: avg((c) => c.pitch), padL: avg((c) => c.padL), padR: avg((c) => c.padR), content: avg((c) => c.content), topPad: v.topPad, bottomPad: v.bottomPad, contentH: v.contentH, cells };
const snap = (x) => Math.round(x / 30) * 30;
console.log('raw ' + Object.entries(rawv).map(([k, x]) => k + '=' + (k === 'columns' || k === 'cells' ? x : x.toFixed(1))).join(' '));
console.log('grid30 pitch=' + snap(rawv.pitch) + ' pad=' + snap((rawv.padL + rawv.padR) / 2) + ' content=' + (snap(rawv.pitch) - 2 * snap((rawv.padL + rawv.padR) / 2)) + ' topPad=' + snap(rawv.topPad) + ' bottomPad=' + snap(rawv.bottomPad) + ' contentH=' + snap(rawv.contentH) + ' cell=' + (snap(rawv.contentH) / cells));
console.log('columns=' + n);
console.log('pitch=' + snap(rawv.pitch));
console.log('pad=' + snap((rawv.padL + rawv.padR) / 2));
console.log('content=' + (snap(rawv.pitch) - 2 * snap((rawv.padL + rawv.padR) / 2)));
console.log('topPad=' + snap(rawv.topPad));
console.log('bottomPad=' + snap(rawv.bottomPad));
console.log('contentH=' + snap(rawv.contentH));
console.log('cells=' + cells);
