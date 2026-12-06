// 壁纸取色：与 style.css 的 --wall 逐项对应（CSS 改了这里也要改；tools/contrast.js 会拿实际像素核对）。
// 标签压在壁纸上时，按该处的实际颜色决定用白字还是深蓝字。
export const W = 1920, H = 1080;
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 1];
const T = [0, 0, 0, 0];
// stops: [[位置, [r, g, b, a]], …]；按预乘 alpha 插值，与 CSS 渐变的算法一致
function ramp(stops, t) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const a = stops[i - 1], b = stops[i], k = (t - a[0]) / (b[0] - a[0]);
      const al = a[1][3] + (b[1][3] - a[1][3]) * k;
      return [0, 1, 2].map((c) => (al ? (a[1][c] * a[1][3] * (1 - k) + b[1][c] * b[1][3] * k) / al : 0)).concat(al);
    }
  }
  return stops[stops.length - 1][1];
}
const over = (f, b) => [0, 1, 2].map((c) => f[c] * f[3] + b[c] * (1 - f[3])).concat(1);
// 135° 线性渐变：左上 #19538d → 53% #75beda → 右下 #f0faff
const LIN = [[0, rgb('#19538d')], [0.53, rgb('#75beda')], [1, rgb('#f0faff')]];
// 左下的浅弧：ellipse 96% 100% at 22% 153%
const ARC = [[0, T], [0.59, T], [0.6, rgb('#d6f7ff')], [0.64, rgb('#76c5ec')], [0.76, T]];
// 右侧的深蓝椭圆：ellipse 83% 100% at 127% 68%
const ELL = [[0, rgb('#1157a4')], [0.45, rgb('#1157a4')], [0.57, rgb('#64baeb')], [0.65, rgb('#d9fbff')], [0.76, T]];

export function wallColor(x, y) {
  const s = Math.SQRT1_2;
  let c = ramp(LIN, 0.5 + ((x - W / 2) * s + (y - H / 2) * s) / ((W + H) * s));
  c = over(ramp(ARC, Math.hypot((x - 0.22 * W) / (0.96 * W), (y - 1.53 * H) / H)), c);
  c = over(ramp(ELL, Math.hypot((x - 1.27 * W) / (0.83 * W), (y - 0.68 * H) / H)), c);
  return c.slice(0, 3);
}

const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const POINTS = [];
for (const fy of [0, 0.5, 1]) for (const fx of [0, 0.25, 0.5, 0.75, 1]) POINTS.push([fx, fy]);
// 一块文字区域里，几种字色各自最不利的对比度；返回最稳的那一种（inks[0] 用在深蓝处，inks[1] 用在浅处）
export function pickInk(rect, inks) {
  const cols = inks.map(rgb);
  let best = 0, bestK = -1;
  cols.forEach((ink, i) => {
    let k = Infinity;
    for (const p of POINTS) k = Math.min(k, contrast(wallColor(rect.left + rect.width * p[0], rect.top + rect.height * p[1]), ink));
    if (k > bestK) { bestK = k; best = i; }
  });
  return { index: best, worst: bestK };
}
