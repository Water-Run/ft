// 静止闸门模拟：按 kit/tools/preview.js 的 freezedetect 参数（crop=iw:ih*0.89:0:0，n=-48dB）逐帧计算，
// 把每一帧与「最近一次越过阈值的参考帧」比较（freezedetect 只在越过阈值时换参考帧），列出每一段静止。
// 改完一处画面后先渲染那一段再跑它，别靠全片重渲试错。
// 用法：node tools/still.js <视频.mp4> <起秒> <止秒> [打印间隔帧数]
//   整片预览用 out/zh/preview_video.mp4 的绝对秒；render.js 渲染的片段用相对秒（片段从 0 开始）。
const { spawnSync } = require('child_process');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const FFMPEG = path.join(ROOT, 'assets/ffmpeg/bin/ffmpeg.exe');
const FFPROBE = path.join(ROOT, 'assets/ffmpeg/bin/ffprobe.exe');
const [file, t1s, t2s, steps] = process.argv.slice(2);
if (!file || t1s == null || t2s == null) { console.error('用法：node tools/still.js <视频.mp4> <起秒> <止秒> [打印间隔帧数]'); process.exit(2); }
const t1 = +t1s, t2 = +t2s, step = +(steps || 15);
const pr = spawnSync(FFPROBE, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', file]);
if (pr.status !== 0) { console.error(String(pr.stderr).slice(-400)); process.exit(1); }
const [ws, hs, rate] = String(pr.stdout).trim().split(',');
const W = +ws, H = +hs, [ra, rb] = rate.split('/').map(Number), fps = rb ? ra / rb : ra;
const CH = Math.round(H * 0.89 / 2) * 2, fsz = W * CH * 3 / 2, THR = 0.00398;   // -48 dB；yuv420p 每帧 W*CH*1.5 字节
const r = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-ss', String(t1), '-i', file, '-t', String(t2 - t1 + 0.05), '-vf', `crop=${W}:${CH}:0:0,format=yuv420p`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
if (r.status !== 0) { console.error(String(r.stderr).slice(-400)); process.exit(1); }
const buf = r.stdout, n = Math.floor(buf.length / fsz);
const mafd = (a, b) => { let s = 0; const A = a * fsz, B = b * fsz; for (let i = 0; i < fsz; i++) { const d = buf[A + i] - buf[B + i]; s += d < 0 ? -d : d; } return s / (fsz * 256); };
const T = (k) => (t1 + k / fps).toFixed(2);
let R = 0, maxM = 0;
const segs = [];
for (let k = 1; k < n; k++) {
  const m = mafd(k, R);
  if (m > maxM) maxM = m;
  if (k % step === 0) console.log(`  t=${T(k)}  相对参考帧 ${T(R)} 的差 ${(m * 256).toFixed(2)} 级（阈值 1.02 级，比值 ${(m / THR).toFixed(2)}）`);
  if (m > THR) { segs.push([R, k]); R = k; }
}
console.log(`帧数 ${n}，最大差 ${(maxM * 256).toFixed(2)} 级（比值 ${(maxM / THR).toFixed(2)}）`);
console.log('静止段（参考帧 → 下一次越过阈值）：');
for (let i = 0; i < segs.length; i++) console.log(`  ${T(segs[i][0])} → ${T(segs[i][1])}  持续 ${((segs[i][1] - segs[i][0]) / fps).toFixed(2)}s`);
if (R < n - 1) console.log(`  ${T(R)} → 末尾 ${T(n - 1)}  持续 ${((n - 1 - R) / fps).toFixed(2)}s（未越过）`);
