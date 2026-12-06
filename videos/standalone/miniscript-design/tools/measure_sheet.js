// 量吉祥物姿势表：每一格的包围盒、脚底中点、嘴的位置与两张表之间的对齐偏移、指向姿势的爪尖、眨眼用的眼睛带。
// 用法：node tools/measure_sheet.js <sheet_base.png> <sheet_talk.png> <sheet_walktalk.png> <输出 json> [标记图 png]
// 姿势表是 4×4 的 16 格（每格 1024×1024）：1 站立 2 指向左上 3 指向右上 4 托腮 5 摊手介绍 6 摊手 7 欢呼 8 惊讶
// 9 挥手 10 叉腰 11 眨眼 12 竖手指 13–16 走路四帧（面向右）。解码 PNG 用仓库里的 ffmpeg。
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const FF = process.env.FFMPEG || (fs.existsSync(path.resolve(__dirname, '../../../../assets/ffmpeg/bin/ffmpeg.exe')) ? path.resolve(__dirname, '../../../../assets/ffmpeg/bin/ffmpeg.exe') : 'ffmpeg');
const raw = (p) => execFileSync(FF, ['-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 30 });
const A = raw(process.argv[2]), B = raw(process.argv[3]), W = raw(process.argv[4]);
const N = 4096, C = N / 4;
// 嘴在第二张表（张嘴版）里张开的格子；7、8、9 格的基准图本来就张着嘴，不需要叠。
const TALK_STAND = [1, 2, 3, 4, 5, 6, 10, 11, 12], WALK = [13, 14, 15, 16];
const isMouth = (D, i) => { const r = D[i], g = D[i + 1], b = D[i + 2]; if (r > 80 && r > 1.9 * g && r > 1.7 * b) return true; return r > 180 && g > 70 && g < 170 && b > 70 && b < 170 && r - g > 50 && Math.abs(g - b) < 30; };
const isDark = (D, i) => D[i] < 75 && D[i + 1] < 75 && D[i + 2] < 75 && D[i + 3] > 200;
// 连通块：在 [x0,x1]×[y0,y1] 里找满足 test 的像素，8 邻域、步长 2（相当于先做一次 2×2 的合并，细线不会断）。
function blobs(D, ox, oy, x0, y0, x1, y1, test) {
  const seen = new Uint8Array(C * C), out = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const k = y * C + x; if (seen[k]) continue;
    if (!test(D, ((oy + y) * N + ox + x) * 4)) continue;
    const st = [[x, y]]; seen[k] = 1; let n = 0, ax = 0, ay = 0, bx0 = C, by0 = C, bx1 = -1, by1 = -1;
    while (st.length) {
      const [px, py] = st.pop(); n++; ax += px; ay += py;
      if (px < bx0) bx0 = px; if (px > bx1) bx1 = px; if (py < by0) by0 = py; if (py > by1) by1 = py;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const qx = px + dx, qy = py + dy; if (qx < x0 || qx > x1 || qy < y0 || qy > y1) continue;
        const kk = qy * C + qx; if (seen[kk]) continue;
        if (test(D, ((oy + qy) * N + ox + qx) * 4)) { seen[kk] = 1; st.push([qx, qy]); }
      }
    }
    out.push({ n, cx: Math.round(ax / n), cy: Math.round(ay / n), box: [bx0, by0, bx1, by1] });
  }
  return out;
}
const cells = [];
for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
  const id = r * 4 + c + 1, ox = c * C, oy = r * C, walk = WALK.includes(id);
  let x0 = C, y0 = C, x1 = -1, y1 = -1;
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) if (A[((oy + y) * N + ox + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  // 脚底中点：最下面 3% 的几行里不透明像素的左右中点
  let fx0 = C, fx1 = -1;
  for (let y = Math.round(y1 - 0.03 * h); y <= y1; y++) for (let x = x0; x <= x1; x++) if (A[((oy + y) * N + ox + x) * 4 + 3] > 40) { if (x < fx0) fx0 = x; if (x > fx1) fx1 = x; }
  const cell = { id, cell: [c, r], walk, box: [x0, y0, x1, y1], foot: [Math.round((fx0 + fx1) / 2), y1] };
  // 肚皮中心：浅色肚皮像素在身体中段（45%–85% 身高）里的质心。走路帧是侧身，肚皮偏右，用它把走路帧和站立帧的身体对齐
  let bx = 0, by = 0, bn = 0;
  for (let y = Math.round(y0 + 0.45 * h); y <= Math.round(y0 + 0.85 * h); y++) for (let x = x0; x <= x1; x++) { const i = ((oy + y) * N + ox + x) * 4; if (A[i + 3] > 200 && A[i] > 190 && A[i + 1] > 185 && A[i + 2] > 195) { bx += x; by += y; bn++; } }
  cell.belly = [Math.round(bx / Math.max(1, bn)), Math.round(by / Math.max(1, bn)), bn];
  // 嘴：在张嘴版里找离预估嘴位最近的、够大的嘴色连通块；再在嘴周围找两张表的对齐偏移
  const T = walk ? W : B;
  if (TALK_STAND.includes(id) || walk) {
    const ex = walk ? Math.round(x0 + 0.70 * w) : Math.round((fx0 + fx1) / 2), ey = walk ? Math.round(y0 + 0.385 * h) : Math.round(y1 - 0.6 * h);
    const comps = blobs(T, ox, oy, Math.round(x0 + 0.15 * w), Math.round(y0 + 0.15 * h), Math.round(x0 + 0.85 * w), Math.round(y0 + 0.6 * h), (D, i) => D[i + 3] > 200 && isMouth(D, i));
    const big = comps.filter((q) => q.n >= 300).sort((p, q) => Math.hypot(p.cx - ex, p.cy - ey) - Math.hypot(q.cx - ex, q.cy - ey));
    const m = big.length ? big[0] : { n: 0, cx: ex, cy: ey, box: [ex - 30, ey - 14, ex + 30, ey + 14] };
    const wx0 = Math.max(8, m.box[0] - 110), wy0 = Math.max(8, m.box[1] - 110), wx1 = Math.min(C - 9, m.box[2] + 110), wy1 = Math.min(C - 9, m.box[3] + 110);
    let best = null;
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      let n = 0;
      for (let y = wy0; y <= wy1; y++) for (let x = wx0; x <= wx1; x++) {
        if (x >= m.box[0] - 14 && x <= m.box[2] + 14 && y >= m.box[1] - 14 && y <= m.box[3] + 14) continue;
        const i = ((oy + y) * N + ox + x) * 4, j = ((oy + y + dy) * N + ox + x + dx) * 4;
        if (A[i + 3] < 200 || T[j + 3] < 200) continue;
        if (Math.abs(A[i] - T[j]) + Math.abs(A[i + 1] - T[j + 1]) + Math.abs(A[i + 2] - T[j + 2]) > 60) n++;
      }
      if (!best || n < best.n) best = { dx, dy, n };
    }
    cell.mouth = { src: walk ? 'walktalk' : 'talk', box: m.box, center: [m.cx, m.cy], px: m.n, shift: [best.dx, best.dy], resid: best.n };
    // 嘴的叠放范围：嘴色块（舌头）左右各留 28、向上留 54（盖住上唇和闭嘴时的笑纹）；下沿逐列卡在闭嘴版的下巴轮廓线上，
    // 这样嘴开合时下巴不动，不会出现两条下巴线。chin[x] 是这一列从嘴中心往下碰到下巴轮廓线的那个 y
    const rx0 = Math.max(8, m.box[0] - 28), rx1 = Math.min(C - 9, m.box[2] + 28), ry0 = Math.max(8, m.box[1] - 54), chin = [];
    const at = (x, y) => ((oy + y) * N + ox + x) * 4;
    const isFur = (x, y) => { const i = at(x, y); return A[i + 3] > 200 && A[i] + A[i + 1] + A[i + 2] > 150 && Math.max(A[i], A[i + 1], A[i + 2]) < 190; };
    let ry1 = 0;
    for (let x = rx0; x <= rx1; x++) {
      let y = m.cy, top = m.cy + 70;
      while (y < m.cy + 30 && A[at(x, y) + 3] > 200 && A[at(x, y)] + A[at(x, y) + 1] + A[at(x, y) + 2] <= 150) y++;   // 起点落在笑纹上：先跳过这一段
      if (isFur(x, y)) { while (y < m.cy + 110 && isFur(x, y)) y++; top = y - 1; }
      chin.push(top);
      if (top > ry1) ry1 = top;
    }
    cell.mouth.rect = [rx0, ry0, rx1, ry1];
    cell.mouth.chin = chin;
  }
  // 爪尖：两个指向姿势里，举起的那只爪子所在小块的质心（区域按这两格的画法定，避开耳朵和尾巴）
  const paw = (xa, xb, ya, yb) => { let hx = 0, hy = 0, hn = 0; for (let y = Math.round(ya); y <= Math.round(yb); y++) for (let x = Math.round(xa); x <= Math.round(xb); x++) if (A[((oy + y) * N + ox + x) * 4 + 3] > 40) { hx += x; hy += y; hn++; } return [Math.round(hx / hn), Math.round(hy / hn), hn]; };
  if (id === 2) cell.paw = paw(x0, x0 + 0.10 * w, y0 + 0.10 * h, y0 + 0.26 * h);
  if (id === 3) cell.paw = paw(x1 - 0.22 * w, x1 - 0.14 * w, y0 + 0.12 * h, y0 + 0.25 * h);
  // 眼睛带：头部的深色连通块里，面积在 1200–8000、位置偏上的两个（眼睛）；带子四周必须都在轮廓里面才用
  // 眼睛是两块大小相近、高度最接近的深色块（鼻子更大，脸颊的毛簇离得远）；7、8、11 格的基准图里眼睛已经闭上或瞪圆，不眨眼
  const dark = blobs(A, ox, oy, x0, Math.round(y0 + 0.14 * h), Math.round(x0 + 0.72 * w), Math.round(y0 + 0.36 * h), isDark).filter((q) => q.n >= 1200 && q.n <= 5200);
  let pair = null;
  for (let i = 0; i < dark.length; i++) for (let j = i + 1; j < dark.length; j++) {
    const a = dark[i], b = dark[j], gap = Math.abs(a.cx - b.cx), dy = Math.abs(a.cy - b.cy);
    if (gap < 120 || gap > 330 || dy > 45) continue;
    if (!pair || dy < pair.dy) pair = { a, b, dy };
  }
  if (pair && !walk && id !== 7 && id !== 8 && id !== 11) {
    // 每只眼睛一个小框（四周留 9 px，必须都在头部轮廓里面）；眨眼时把框里的内容上下压扁到一只眼睛的高度
    cell.eyes = [];
    for (const e of [pair.a.box, pair.b.box]) {
      for (let pad = 9; pad >= 3; pad -= 3) {
        const r = [e[0] - pad, e[1] - pad, e[2] + pad, e[3] + pad];
        let inside = true;
        for (let y = r[1]; y <= r[3] && inside; y++) for (const x of [r[0], r[2]]) if (A[((oy + y) * N + ox + x) * 4 + 3] < 250) { inside = false; break; }
        for (let x = r[0]; x <= r[2] && inside; x++) for (const y of [r[1], r[3]]) if (A[((oy + y) * N + ox + x) * 4 + 3] < 250) { inside = false; break; }
        if (inside) { cell.eyes.push(r); break; }
      }
    }
    if (cell.eyes.length < 2) delete cell.eyes;
  }
  cells.push(cell);
}
// 锚点：站立取 1–12 格脚底中点的平均；走路帧是侧身，肚皮偏右，按肚皮中心对齐到站立姿势上
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const st = cells.filter((f) => !f.walk), wk = cells.filter((f) => f.walk);
const stand = [Math.round(mean(st.map((f) => f.foot[0]))), Math.round(mean(st.map((f) => f.foot[1])))];
const walk = [Math.round(stand[0] + mean(wk.map((f) => f.belly[0])) - mean(st.map((f) => f.belly[0]))), Math.round(mean(wk.map((f) => f.foot[1])))];
const data = { size: N, cell: C, anchor: { stand, walk }, cells };
const out = process.argv[5];
if (/\.js$/.test(out)) {
  fs.writeFileSync(out, '// 吉祥物姿势表的测量值：由 tools/measure_sheet.js 生成，不要手改。\n'
    + '// 每格：cell（列, 行）、walk、box（包围盒）、foot（脚底中点）、belly（肚皮中心）、mouth（嘴部贴片：src 取自哪张表、box 嘴色块、shift 与闭嘴版的对齐偏移、rect 叠放范围、chin 逐列下巴线）、eyes（两只眼睛的小框）、paw（指向姿势的爪心）。\n'
    + '// anchor：画布上的脚下中点。站立取 1–12 格脚底中点的平均；走路帧是侧身，按肚皮中心对齐到站立姿势上。\n'
    + 'window.MASCOT_SHEET = ' + JSON.stringify(data, null, 1) + ';\n');
} else fs.writeFileSync(out, JSON.stringify(data, null, 1));
if (process.argv[6]) {
  const put = (x, y, R, G, Bc) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const i = ((y + dy) * N + x + dx) * 4; A[i] = R; A[i + 1] = G; A[i + 2] = Bc; A[i + 3] = 255; } };
  const ring = (cx, cy, rx, ry, R, G, Bc) => { for (let a = 0; a < 1440; a++) { const t = a * Math.PI / 720, x = Math.round(cx + rx * Math.cos(t)), y = Math.round(cy + ry * Math.sin(t)), i = (y * N + x) * 4; A[i] = R; A[i + 1] = G; A[i + 2] = Bc; A[i + 3] = 255; } };
  const rect = (b, R, G, Bc) => { for (let x = b[0]; x <= b[2]; x++) for (const y of [b[1], b[3]]) { const i = (y * N + x) * 4; A[i] = R; A[i + 1] = G; A[i + 2] = Bc; A[i + 3] = 255; } for (let y = b[1]; y <= b[3]; y++) for (const x of [b[0], b[2]]) { const i = (y * N + x) * 4; A[i] = R; A[i + 1] = G; A[i + 2] = Bc; A[i + 3] = 255; } };
  for (const f of cells) {
    const ox = f.cell[0] * C, oy = f.cell[1] * C;
    put(ox + f.foot[0], oy + f.foot[1], 255, 0, 0);
    if (f.paw) put(ox + f.paw[0], oy + f.paw[1], 0, 90, 255);
    if (f.mouth) { const b = f.mouth.box; ring(ox + f.mouth.center[0], oy + f.mouth.center[1], (b[2] - b[0]) / 2 + 30, (b[3] - b[1]) / 2 + 26, 0, 200, 60); }
    if (f.eyes) rect([ox + f.eyes[0], oy + f.eyes[1], ox + f.eyes[2], oy + f.eyes[3]], 255, 210, 0);
  }
  const p = spawnSync(FF, ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', N + 'x' + N, '-i', '-', '-frames:v', '1', process.argv[6]], { input: A, maxBuffer: 1 << 30 });
  if (p.status !== 0) console.error(String(p.stderr));
}
console.log(JSON.stringify({ anchor: data.anchor, cells: cells.map((f) => ({ id: f.id, foot: f.foot, belly: f.belly, paw: f.paw, eyes: f.eyes, rect: f.mouth && f.mouth.rect })) }));
