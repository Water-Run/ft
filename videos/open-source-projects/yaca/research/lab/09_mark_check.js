// Author: Claude Opus 5.6
// 核对 src/js/mark.js 的移植：从真机整屏录像里取出标志所在的方块，和同尺寸的计算结果逐像素比较。
// 先用静止姿态找到标志的位置与尺寸；动起来的帧拍摄时刻未知，就在动作表的时间轴上找最接近的一毫秒。
// 用法：node 08_compose.js <记录目录> raw <从> <到> <目录>，再 node 09_mark_check.js <目录> <活动名> <从> <到> [左,上,边长] [视线偏角]
const fs = require('fs'), { MARK } = require('../../src/js/mark.js');
const [D, mode, a, b, at] = process.argv.slice(2), W = 1366, H = 768, files = fs.readdirSync(D).filter((f) => f.endsWith('.bgr')).sort();
const load = (f) => { const q = fs.readFileSync(D + '/' + f), p = new Uint32Array(W * H); for (let i = 0; i < p.length; i++) p[i] = q.readUInt32LE(i * 4) & 0xffffff; return p; };
let X, Y, N;
if (at) [X, Y, N] = at.split(',').map(Number); else {
  const p = load(files.at(-1)); let l = 1e9, r = -1, t = 1e9, u = -1;   // 行星是整屏唯一的一大块 0x000080
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[y * W + x] === 0x000080 && p[y * W + x + 8] === 0x000080 && p[y * W + x + 16] === 0x000080) { l = Math.min(l, x); r = Math.max(r, x + 16); t = Math.min(t, y); u = Math.max(u, y); }
  let best = [1e9]; for (let n = 28; n <= 160; n++) { const m = MARK.render(n, MARK.pose('idle', 5000), 0xffffff); for (let x = l - 24; x < l; x++) for (let y = t - 24; y < t; y++) { let d = 0; for (let i = 0; i < m.length && d < best[0]; i++) if (m[i] !== p[(y + (i / n | 0)) * W + x + i % n]) d++; if (d < best[0]) best = [d, x, y, n]; } }
  [, X, Y, N] = best; console.log('静止姿态：位置', X, Y, '边长', N, '不同像素', best[0], '/', N * N); if (mode === undefined) process.exit(best[0] ? 1 : 0);
}
// 打字、发送之后程序会给视线加一个固定偏角（motion.lua 的 view.gaze，window.lua 里是 1.15 弧度）
const gaze = +(process.argv[7] || 0), look = (p) => { p.glance += gaze; return p; };
const poses = []; for (let t = +a; t <= +b; t++) poses.push(MARK.render(N, look(MARK.pose(mode, t)), 0xffffff));
// 逐帧比较。given(ts) 给出这一帧要试的姿态：[时刻, 静默毫秒]
const diff = (m, p, cap) => { let d = 0; for (let i = 0; i < m.length && d < cap; i++) if (m[i] !== p[(Y + (i / N | 0)) * W + X + i % N]) d++; return d; };
const find = (p, times, quiet) => { let best = [1e9, 0, 0]; for (const t of times) for (const q of quiet) { const d = diff(MARK.render(N, look(MARK.pose(mode, t, q)), 0xffffff), p, best[0]); if (d < best[0]) { best = [d, t, q]; if (!d) return best; } } return best; };
const seq = (u, v, s = 1) => Array.from({ length: Math.floor((v - u) / s) + 1 }, (_, i) => u + i * s), stamp = (f) => parseInt(f), rows = [];
if (mode !== 'speaking') for (const f of files) rows.push([f, ...find(load(f), seq(+a, +b), [0])]);
else { // 说话的嘴形还取决于离上一段文字多久：先粗找出对得上的一帧定时间零点，再在它附近一毫秒一毫秒地找
  let zero = null; for (const f of files) { const r = find(load(f), seq(+a, +b, 2), seq(0, 160, 8)); if (!r[0]) { zero = r[1] - stamp(f); break; } }
  for (const f of files) rows.push([f, ...find(load(f), seq(stamp(f) + zero - 26, stamp(f) + zero + 26), seq(0, 200))]);
}
for (const [f, d, t, q] of rows) if (d) console.log(f, '最接近', t, 'ms，静默', q, 'ms，不同像素', d);
console.log(mode, files.length, '帧，完全相同', rows.filter((r) => !r[1]).length, '，最多不同', Math.max(...rows.map((r) => r[1])), '像素 /', N * N);
