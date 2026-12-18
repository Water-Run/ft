// 场景部件：跑道、发布会舞台、人物、展板、大屏……尺寸单位 1 = 10 厘米，机器正面朝 +Z。
// 机器与处理器的模型在 keys/models.js（关键帧页面也在用），这里只加片子自己的布景。
import * as THREE from 'three';
import { C, GHZ, Y0, yearX, loadImg, loadTex, pending, reflect } from './world.js';
export * from './keys/models.js';
import { std, M, rbox, disc, column, gel, alu } from './keys/models.js';

// 镜头弧线：先到弧线起点，再绕注视点 c 走一段弧。p = [r0, r1, a0, a1, h0, h1]（距离、方位角、高度），lead 是到起点的时长
export function arc(cam, t, c, p, d, lead = 1.0, ease = 'io2') {
  cam.to(t, { px: c[0] + p[0] * Math.sin(p[2]), py: p[4], pz: c[2] + p[0] * Math.cos(p[2]), tx: c[0], ty: c[1], tz: c[2] }, { d: lead });
  cam.orbit(t + lead, { c, r0: p[0], r1: p[1], a0: p[2], a1: p[3], h0: p[4], h1: p[5] }, d, { ease });
}
// 大幅移动（越过舞台、沿跑道飞行）：配一声气流
export const fly = (cam, t, v, d, ease = 'io3') => cam.to(t, v, { d, ease, sfx: true });
// 摆放：位置 (x, y, z)，ry 为绕竖轴的转角
export const put = (o, x, y, z, ry) => { o.position.set(x || 0, y || 0, z || 0); if (ry) o.rotation.y = ry; return o; };
// 把几个部件装进一个组
export function group(...kids) { const g = new THREE.Group(); for (const k of kids) g.add(k); return g; }

// ── 台面与线 ──
// 亮面台子：不透明的亮白清漆面（或深色），站在上面的机器用 world.js 的 reflect() 投下倒影。
// 台面先画、不写深度（renderOrder −5），倒影接着画在它上面，机器最后画；台面不接影子，影子由透明的地面那一层画上去。
const FLOORS = new Map();
export function floorMat(color) {
  const key = color || C.stage;
  if (!FLOORS.has(key)) {
    FLOORS.set(key, new THREE.MeshPhysicalMaterial({ color: key, roughness: 0.32, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, depthWrite: false }));
  }
  return FLOORS.get(key);
}
const asFloor = (m) => { m.renderOrder = -5; m.receiveShadow = false; m.castShadow = false; return m; };
export function slab(g, x0, x1, z0, z1, color) {
  g.add(asFloor(rbox(x1 - x0, 0.1, z1 - z0, 0.04, floorMat(color), (x0 + x1) / 2, 0.01, (z0 + z1) / 2)));
}
export function rule(g, x0, x1, z, color) {
  g.add(rbox(x1 - x0, 0.014, 0.07, 0.005, std(color || C.rule, { roughness: 0.9 }), (x0 + x1) / 2, Y0 + 0.004, z));
}
export function plinth(g, x, z, wd, hgt, dp, color) {
  g.add(rbox(wd, hgt, dp, 0.05, std(color || C.stage, { roughness: 0.4 }), x, hgt / 2, z));
}
// 主频柱：返回以底面为原点的组，pose(柱, t, { sy }) 就能让它从台面长出来。color 写 'ppc' 是水蓝的凝胶柱，否则是铝色
export function pillar(ghz, color, wd) {
  const grp = new THREE.Group();
  const c = column(ghz * GHZ, color === 'ppc' ? gel() : alu());
  const k = (wd || 0.8) / 1.15;
  c.scale.set(k, 1, k);
  grp.add(c);
  return grp;
}
export function dashes(g, a, b, n, color) {
  const mat = std(color, { roughness: 0.6 });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const d = rbox(0.14, 0.14, 0.14, 0.02, mat, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    d.castShadow = false;
    g.add(d);
  }
}
// 十二条棱：玻璃柜与热区的边框
export function bars(wd, hgt, dp, t, mat) {
  const g = new THREE.Group();
  const add = (m) => { m.castShadow = false; g.add(m); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(rbox(t, hgt, t, t * 0.2, mat, sx * wd / 2, hgt / 2, sz * dp / 2));
  for (const y of [0, hgt]) {
    for (const sz of [-1, 1]) add(rbox(wd, t, t, t * 0.2, mat, 0, y, sz * dp / 2));
    for (const sx of [-1, 1]) add(rbox(t, t, dp, t * 0.2, mat, sx * wd / 2, y, 0));
  }
  return g;
}
export function glassCase(wd, hgt, dp) {
  const g = new THREE.Group();
  // 玻璃只留一层很淡的蓝色罩色
  const glass = new THREE.MeshStandardMaterial({ color: '#5a9be8', transparent: true, opacity: 0.05, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(wd, hgt, dp), glass);
  box.position.y = hgt / 2;
  box.renderOrder = 3;
  g.add(box);
  g.add(bars(wd, hgt, dp, 0.05, std('#a3aab3', { roughness: 0.35, metalness: 0.4 })));
  return g;
}
// 68000：陶瓷封装，金色盖板
export function chip68k(s) {
  const g = new THREE.Group();
  g.add(rbox(s, 0.09 * s, s, 0.02 * s, std('#3a3033', { roughness: 0.5 }), 0, 0.045 * s, 0));
  g.add(rbox(s * 0.64, 0.05 * s, s * 0.64, 0.02 * s, std('#caa24e', { metalness: 0.95, roughness: 0.3 }), 0, 0.115 * s, 0));
  return g;
}
// 与 g5Parts 里相同尺寸的一块散热片，单独摆放时用
export function sink(mat) {
  const g = new THREE.Group();
  g.add(rbox(0.5, 0.86, 0.86, 0.03, mat, -0.24, 0, 0));
  for (let k = 0; k < 6; k++) g.add(rbox(0.6, 0.9, 0.05, 0.01, mat, -0.12, 0, -0.3 + k * 0.12));
  return g;
}
// 一条热区：横切机箱的一层
export function band(g, y0, y1) {
  const hgt = y1 - y0;
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.96, hgt, 4.64), new THREE.MeshBasicMaterial({ color: C.hot, transparent: true, opacity: 0.16, depthWrite: false }));
  box.position.set(0, Y0 + (y0 + y1) / 2, 0);
  box.renderOrder = 2;
  g.add(box);
  g.add(put(bars(1.96, hgt, 4.64, 0.04, new THREE.MeshBasicMaterial({ color: C.hot })), 0, Y0 + y0, 0));
}
// 程序：一块立着的圆角图标砖，正面是一扇小窗口的图形（通用画法，不仿任何真实图标）。
// 颜色区分是哪一种处理器的程序：68000 是米白、PowerPC 是水蓝、英特尔是铝灰、苹果芯片是深灰。组的原点在底面中心
const APPTEX = new Map();
function appFace(color) {
  if (APPTEX.has(color)) return APPTEX.get(color);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const c = cv.getContext('2d');
  const base = new THREE.Color(color), hi = base.clone().lerp(new THREE.Color('#ffffff'), 0.45), lo = base.clone().multiplyScalar(0.78);
  const gr = c.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#' + hi.getHexString()); gr.addColorStop(1, '#' + lo.getHexString());
  c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
  const dark = base.getHSL({}).l > 0.55;
  // 小窗口：标题栏 + 三行文字
  c.fillStyle = dark ? 'rgba(20,32,52,0.9)' : 'rgba(255,255,255,0.95)';
  c.beginPath(); c.roundRect(58, 66, 140, 124, 14); c.fill();
  c.fillStyle = dark ? '#' + hi.getHexString() : '#' + lo.getHexString();
  c.fillRect(58, 92, 140, 4);
  for (let i = 0; i < 3; i++) c.fillRect(74, 112 + i * 22, 108 - i * 24, 10);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 0, 256, 60);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  APPTEX.set(color, t);
  return t;
}
export function appBlock(color, s) {
  s = s || 0.8;
  const g = new THREE.Group();
  g.add(rbox(s, s, s * 0.26, s * 0.18, std(color, { roughness: 0.3, metalness: 0.05 }), 0, s / 2, 0));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(s * 0.84, s * 0.84), new THREE.MeshStandardMaterial({ map: appFace(color), roughness: 0.25 }));
  face.position.set(0, s / 2, s * 0.131);
  g.add(face);
  return g;
}
// 兼容层的拱：旧程序从拱下过去
export function arch(r, color, tube) {
  return M(new THREE.TorusGeometry(r, tube || 0.09, 12, 48, Math.PI), std(color, { roughness: 0.4 }), 0, 0, 0);
}
// Power Macintosh 7100 / 8100 一类的米色机箱（示意）：按公开的尺寸比例拼出；前面板有软驱口、光驱托盘（立式机箱才有）、电源灯与底部的散热格栅
export function pmBox(wd, hgt, dp) {
  const g = new THREE.Group();
  const pl = std('#d9d6cd', { roughness: 0.72 }), pl2 = std('#cdc9bf', { roughness: 0.75 }), dark = std('#2a2c30', { roughness: 0.5 }), line = std('#b5b1a7');
  g.add(rbox(wd, hgt, dp, 0.07, pl, 0, hgt / 2, 0));
  g.add(rbox(wd - 0.06, hgt - 0.06, 0.14, 0.05, pl2, 0, hgt / 2, dp / 2 - 0.02));
  const zf = dp / 2 + 0.052;
  const tower = hgt > 2.5;
  if (tower) {
    // 立式：上部光驱托盘，下面软驱口，再往下是一排细格栅
    g.add(rbox(wd * 0.62, 0.34, 0.03, 0.03, std('#c4c0b6', { roughness: 0.6 }), -wd * 0.06, hgt * 0.8, zf));
    g.add(rbox(wd * 0.5, 0.03, 0.02, 0.01, dark, -wd * 0.06, hgt * 0.8 - 0.08, zf + 0.016));
    g.add(rbox(wd * 0.1, 0.06, 0.02, 0.01, dark, wd * 0.2, hgt * 0.8 + 0.06, zf + 0.016));
    g.add(rbox(wd * 0.36, 0.045, 0.02, 0.01, dark, -wd * 0.1, hgt * 0.62, zf));
    g.add(rbox(wd * 0.42, 0.1, 0.02, 0.012, pl, -wd * 0.1, hgt * 0.62 + 0.11, zf));
    for (let i = 0; i < 7; i++) g.add(rbox(wd * 0.6, 0.03, 0.02, 0.01, line, 0, hgt * 0.12 + i * 0.12, zf));
    g.add(disc(0.03, std('#7bd88f', { emissive: '#3fbf5f', emissiveIntensity: 0.9 }), wd * 0.36, hgt * 0.62, zf));
    g.add(rbox(0.2, 0.14, 0.03, 0.03, pl2, wd * 0.36, hgt * 0.5, zf));
  } else {
    g.add(rbox(wd * 0.3, 0.045, 0.02, 0.01, dark, wd * 0.24, hgt * 0.62, zf));
    g.add(rbox(wd * 0.36, 0.1, 0.02, 0.012, pl, -wd * 0.2, hgt * 0.6, zf));
    g.add(disc(0.024, std('#7bd88f', { emissive: '#3fbf5f', emissiveIntensity: 0.9 }), -wd * 0.36, hgt * 0.26, zf));
    g.add(rbox(wd - 0.3, 0.014, 0.02, 0.005, line, 0, hgt * 0.42, zf));
    for (let i = 0; i < 4; i++) g.add(rbox(0.5, 0.025, 0.02, 0.01, line, wd * 0.28, hgt * 0.2 + i * 0.07, zf));
  }
  return g;
}

// 档案影像与权利未解决的素材：出处固定在画面左上角，一种样式、一个位置（不挂在三维锚点上，免得和画面里的东西打架）
export function source(w, html, t, out) {
  return w.label({ screen: [60, 36], html, cls: 'src', t, out });
}
// 台面上的量尺：x0 → x1 一道细条，两端各一个短竖；组的原点在 x0，pose(组, t, { sx }) 让它从左往右展开
export function span(w, x0, x1, y, z, color) {
  const g = new THREE.Group();
  g.position.set(x0, y, z);
  const mat = std(color, { roughness: 0.35, emissive: color, emissiveIntensity: 0.15 });
  const L = x1 - x0;
  g.add(rbox(L, 0.08, 0.22, 0.03, mat, L / 2, 0.04, 0));
  for (const x of [0, L]) g.add(rbox(0.12, 0.08, 0.9, 0.03, mat, x, 0.04, 0));
  w.add(g);
  return g;
}

// ── 1991 年的发布会：长桌、桌牌、话筒、投影幕 ──
// 桌牌：三棱柱的台卡，两面写名字。组的原点在底面中心
export function nameCard(text, o = {}) {
  const wd = o.w || 3.6, hg = o.h || 1.25;
  const g = new THREE.Group();
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * hg / wd);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const paint = () => {
    const c = cv.getContext('2d'), W = cv.width, H = cv.height;
    c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, W, H);
    c.fillStyle = o.bar || '#1d2a3d'; c.fillRect(0, H - H * 0.1, W, H * 0.1);
    c.fillStyle = '#121a26'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 ' + Math.round(H * 0.5) + 'px "Inter", "Sans SC"';
    c.fillText(text, W / 2, H * 0.46);
    tex.needsUpdate = true;
  };
  paint(); pending(document.fonts.ready.then(paint));
  const lean = 0.3, sl = hg / Math.cos(lean);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  for (const sz of [1, -1]) {
    const p = M(new THREE.PlaneGeometry(wd, sl), sz > 0 ? mat : std('#f0efe9'), 0, hg / 2, sz * Math.tan(lean) * hg / 2);
    p.rotation.x = -sz * lean;
    if (sz < 0) p.rotation.y = Math.PI;
    p.castShadow = true;
    g.add(p);
  }
  return g;
}
// 桌上的话筒：细杆加一个小球头
export function mic() {
  const g = new THREE.Group();
  const dark = std('#202329', { roughness: 0.4, metalness: 0.5 });
  g.add(M(new THREE.CylinderGeometry(0.28, 0.32, 0.12, 20), dark, 0, 0.06, 0));
  const stem = M(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8), dark, 0, 0.8, 0.25);
  stem.rotation.x = 0.35;
  g.add(stem);
  g.add(M(new THREE.SphereGeometry(0.14, 14, 10), std('#2b2e34', { roughness: 0.8 }), 0, 1.5, 0.5));
  return g;
}
// 长桌：白桌面，前面一块深蓝的桌裙。组的原点在桌面中心的地面投影上
export function presTable(len, hgt, dep) {
  const g = new THREE.Group();
  g.add(rbox(len, 0.22, dep, 0.06, std('#f4f6f8', { roughness: 0.45 }), 0, hgt, 0));
  g.add(rbox(len - 0.2, hgt - 0.1, 0.12, 0.04, std('#1a3156', { roughness: 0.7 }), 0, (hgt - 0.1) / 2, dep / 2 - 0.2));
  for (const sx of [-1, 1]) g.add(rbox(0.25, hgt, dep - 0.6, 0.05, std('#c9ced6', { roughness: 0.5 }), sx * (len / 2 - 0.4), hgt / 2, -0.1));
  return g;
}
// 投影幕：细框，两条支脚；返回 { g, scr }（scr 是 screen()，内容按时间切换）
export function projScreen(w, { x, z, y = 7.5, sw = 16, sh = 10.7, ry = 0 }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z); g.rotation.y = ry;
  const frame = std('#2a2f37', { roughness: 0.45, metalness: 0.3 });
  g.add(rbox(sw + 0.5, sh + 0.5, 0.2, 0.08, frame, 0, y, -0.12));
  for (const sx of [-1, 1]) g.add(rbox(0.22, y - sh / 2, 0.22, 0.05, frame, sx * (sw / 2 - 0.6), (y - sh / 2) / 2, -0.2));
  const scr = screen(sw, sh, { cw: 1024 });
  scr.mesh.position.set(0, y, 0.0);
  g.add(scr.mesh);
  w.add(g);
  w.onFrame((t) => scr.update(t));
  return { g, scr };
}
// 1991 年前后的一台米色 PC（立式机箱）：通用画法，不对应某一具体品牌
export function pcTower(o = {}) {
  const g = new THREE.Group();
  const beige = std(o.color || '#d6d0c2', { roughness: 0.75 }), dark = std('#3a3b3e', { roughness: 0.5 });
  const W = 1.7, H = 3.6, D = 3.4;
  g.add(rbox(W, H, D, 0.06, beige, 0, H / 2, 0));
  const zf = D / 2 + 0.01;
  for (let i = 0; i < 2; i++) g.add(rbox(W * 0.78, 0.36, 0.04, 0.02, std('#c9c2b3', { roughness: 0.7 }), 0, H - 0.5 - i * 0.48, zf));
  g.add(rbox(0.5, 0.12, 0.04, 0.02, dark, -0.2, H - 1.7, zf));
  g.add(disc(0.05, std('#7bd88f', { emissive: '#3fbf5f', emissiveIntensity: 0.9 }), 0.45, H - 1.7, zf + 0.02));
  for (let i = 0; i < 6; i++) g.add(rbox(W * 0.6, 0.05, 0.03, 0.01, std('#bdb6a8'), 0, 0.45 + i * 0.18, zf));
  return g;
}

// ── 跑道：时间沿 X，年份 → yearX(年) ──
export function runway(w, { x0, x1, z = 0, half = 7, ticks = [] }) {
  const g = new THREE.Group();
  slab(g, x0, x1, z - half, z + half);
  rule(g, x0, x1, z + half - 0.5);
  rule(g, x0, x1, z - half + 0.5);
  for (const y of ticks) g.add(rbox(0.08, 0.016, 0.9, 0.005, std(C.rule, { roughness: 0.9 }), yearX(y), Y0 + 0.005, z + half - 1.0));
  w.add(g);
  return g;
}
// 跑道前沿的年份标签
export function yearTag(w, year, z, o = {}) {
  return w.label({ at: [yearX(year), Y0, z], html: String(year), cls: 'year', align: 'c', v: 't', dy: 12, ...o });
}

// ── 发布会舞台（模拟）：深色后墙、巨幅大屏、亮面的深色台面（映出大屏）、台口一道冷白灯带、观众席剪影 ──
// 演讲者站在大屏左侧的光池里（at），不挡大屏上的字；舞台、观众都是模型，大屏上的内容见 screen()
const SPOT_TEX = (() => {
  let t = null;
  return () => {
    if (t) return t;
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
// 地面上的一片光（加色混合，不写深度）：r 半径，color 颜色，k 强度
export function glow(r, color, k) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: SPOT_TEX(), color: color || '#ffffff', transparent: true, opacity: k != null ? k : 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 1;
  return m;
}
// 观众：肩膀与头的剪影，按固定种子错落排开（不用随机数）
function audience(g, { rows, floor, cols = 10, gap = 4.2, y0 = 0 }) {
  const mat = std('#07090d', { roughness: 0.95, metalness: 0, envMapIntensity: 0.12 });   // 背对镜头的剪影：不要高光，免得头像一颗颗球
  const sh = new THREE.LatheGeometry([[0, 0], [1.95, 0], [2.05, 1.0], [1.9, 1.9], [1.4, 2.45], [0.62, 2.7], [0.5, 2.95], [0, 2.95]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  const hd = new THREE.SphereGeometry(1, 20, 14);
  let a = 7;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let r = 0; r < rows; r++) for (let i = -cols; i <= cols; i++) {
    const ax = i * gap + (r % 2) * gap / 2 + (rnd() - 0.5) * 0.8, az = floor + 5 + r * 5.4, ay = y0 + 0.6 + r * 0.55;
    const k = 0.92 + rnd() * 0.16;
    const s = new THREE.Mesh(sh, mat); s.position.set(ax, ay, az); s.scale.set(k, k, k * 0.56); s.rotation.y = (rnd() - 0.5) * 0.3;
    const h2 = new THREE.Mesh(hd, mat); h2.position.set(ax + (rnd() - 0.5) * 0.3, ay + 2.95 * k + 1.0, az + 0.1); h2.scale.set(0.86 * k, 1.08 * k, 0.98 * k);
    g.add(s); g.add(h2);
  }
}
export function keynote(w, { x, z = -8, width = 64, height = 34, sw = 44, sh = 24.75, sy = 18.4, floor = 17, rows = 3 }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const SY = 0.25;
  // 后墙：深色，竖向的暗纹分隔
  const wallM = std('#0b0f16', { roughness: 0.85 });
  g.add(rbox(width, height, 0.8, 0.1, wallM, 0, height / 2, -0.4));
  const seam = std('#131925', { roughness: 0.7 });
  for (let i = -3; i <= 3; i++) if (Math.abs(i) > 1) g.add(rbox(0.12, height - 2, 0.1, 0.02, seam, i * width / 8, height / 2, 0.04));
  // 台面：深色亮面；台口一道冷白灯带
  const stageFloor = rbox(width + 6, 0.3, floor, 0.05, floorMat('#141a24'), 0, 0.1, floor / 2 - 0.5);
  stageFloor.renderOrder = -5; stageFloor.receiveShadow = false;
  g.add(stageFloor);
  const strip = rbox(width + 6, 0.1, 0.12, 0.03, new THREE.MeshBasicMaterial({ color: '#cfe4ff', toneMapped: false }), 0, SY - 0.02, floor - 0.5 + 0.02);
  strip.castShadow = false;
  g.add(strip);
  // 台口：舞台比观众席高 4.4（约 44 厘米），台下的观众只露出头和肩，不挡台上的东西
  const PIT = -4.4;
  g.add(rbox(width + 6, SY - PIT, 0.5, 0.05, std('#0a0d13', { roughness: 0.8 }), 0, (SY + PIT) / 2, floor - 0.5 - 0.25));
  g.add(rbox(width + 40, 0.1, 34, 0.02, std('#090c11', { roughness: 0.9 }), 0, PIT, floor + 16.5));
  // 大屏：细边框；后面一圈很淡的冷光
  const screenG = new THREE.Group();
  const scr = screen(sw, sh, { cw: 1280 });
  scr.mesh.position.set(0, sy, 0.09);
  screenG.add(rbox(sw + 0.5, sh + 0.5, 0.12, 0.04, std('#1c2330', { roughness: 0.4, metalness: 0.3 }), 0, sy, -0.03));
  screenG.add(scr.mesh);
  g.add(screenG);
  const halo2 = glow(sw * 0.7, '#3a78d8', 0.18);
  halo2.rotation.x = 0; halo2.scale.set(1.25, 0.9, 1); halo2.position.set(0, sy, -0.02);
  g.add(halo2);
  // 演讲者的位置：大屏左侧，脚下一片暖白的光池
  const at = [x - sw / 2 - 5.5, SY, z + 6.5];
  const pool = glow(6.5, '#fff3dc', 0.32);
  pool.position.set(at[0] - x, SY + 0.03, at[2] - z);
  g.add(pool);
  audience(g, { rows, floor, y0: PIT });
  w.add(g);
  // 大屏映在亮面台上（只在台面范围内）
  g.updateMatrixWorld(true);
  reflect(w, screenG, { floor: SY, k: 0.32, fade: 16, clip: [x - width / 2 - 3, x + width / 2 + 3, z - 0.5, z + floor - 0.5] });
  w.onFrame((t) => scr.update(t));
  return { g, scr, y: SY, at };
}

// ── 大屏：一张画布贴图，内容按时间切换（自绘幻灯片 / 真实影像的静帧 / 真实影像的片段）──
function fit(c, im, W, H, o) {
  c.fillStyle = (o && o.bg) || '#05080d';
  c.fillRect(0, 0, W, H);
  const k = Math.min(W / im.width, H / im.height);
  const dw = im.width * k, dh = im.height * k;
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'high';
  c.drawImage(im, (W - dw) / 2, (H - dh) / 2, dw, dh);
}
export function screen(wd, hgt, opt = {}) {
  const cw = opt.cw || 768, ch = Math.round(cw * hgt / wd);
  const cv = document.createElement('canvas');
  cv.width = cw; cv.height = ch;
  const g = cv.getContext('2d');
  g.fillStyle = '#0a1220'; g.fillRect(0, 0, cw, ch);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(wd, hgt), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  const items = [];
  let lastKey = null;
  const api = {
    mesh, tex,
    // fn(c, W, H) 把内容画到画布上；frame(t) 返回这一段里「第几帧」，用来判断要不要重画
    draw(t, fn, frame) { items.push({ t, paint: fn, frame: frame || (() => '') }); items.sort((a, b) => a.t - b.t); return api; },
    still(t, url, o) {
      pending(loadImg(url).then((im) => { if (im) api.draw(t, (c, W, H) => fit(c, im, W, H, o)); }));
      return api;
    },
    // 片段：从 t 起按原速播放；o.from 是从片段的第几秒开始放（让片段里的关键一帧落在旁白读到的那个词上）
    clip(t, dir, n, fps, o) {
      const frames = new Array(n).fill(null), ps = [], off = (o && o.from) || 0;
      const at = (tt) => Math.max(0, Math.min(n - 1, Math.floor((tt - t + off) * fps)));
      for (let i = 0; i < n; i++) ps.push(loadImg(dir + '/' + String(i).padStart(3, '0') + '.jpg').then((im) => { frames[i] = im; }));
      pending(Promise.all(ps).then(() => api.draw(t,
        (c, W, H) => { const k = at(api.now); if (frames[k]) fit(c, frames[k], W, H, o); },
        at)));
      return api;
    },
    update(t) {
      api.now = t;
      let it = null, key = -1;
      for (let i = 0; i < items.length; i++) if (items[i].t <= t) { it = items[i]; key = i; }
      if (!it) {
        if (lastKey !== -1) { g.fillStyle = '#0a1220'; g.fillRect(0, 0, cw, ch); tex.needsUpdate = true; lastKey = -1; }
        return;
      }
      api.frame = it.frame(t);
      const k = key + ':' + api.frame;
      if (k === lastKey) return;
      lastKey = k;
      it.paint(g, cw, ch);
      tex.needsUpdate = true;
    },
  };
  return api;
}

// 模拟发布会大屏上的幻灯片（自绘，不是苹果的原始幻灯片）：那几年 WWDC 的大屏底色是一片亮蓝的渐变，中间偏上一团柔光，白色粗标题
export function slideBg(c, W, H) {
  const gr = c.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#0d2f72'); gr.addColorStop(0.55, '#1c5bc0'); gr.addColorStop(1, '#0a2457');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  const rg = c.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, W * 0.55);
  rg.addColorStop(0, 'rgba(140,200,255,0.42)'); rg.addColorStop(1, 'rgba(140,200,255,0)');
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  // 一道斜向的柔光带
  c.save(); c.translate(W * 0.5, H * 0.5); c.rotate(-0.32);
  const lg = c.createLinearGradient(0, -H * 0.18, 0, H * 0.18);
  lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,0.07)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = lg; c.fillRect(-W, -H * 0.18, W * 2, H * 0.36);
  c.restore();
}
export function slide(a, b, o = {}) {
  return (c, W, H) => {
    slideBg(c, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(0,10,40,0.45)'; c.shadowBlur = H * 0.03; c.shadowOffsetY = H * 0.01;
    c.fillStyle = o.color || '#ffffff';
    c.font = '800 ' + Math.round(H * (o.size || 0.2)) + 'px "Inter", "Sans SC"';
    c.fillText(a, W / 2, H * 0.44);
    c.shadowColor = 'rgba(0,0,0,0)';
    c.fillStyle = '#cfe2ff';
    c.font = '500 ' + Math.round(H * 0.08) + 'px "Inter", "Sans SC"';
    c.fillText(b, W / 2, H * 0.67);
  };
}

// 展台上的方柱：返回以底面为原点的组，pose(柱, t, { sy }) 就能让它长出来
export function tower(hgt, color, wd, dp) {
  const grp = new THREE.Group();
  grp.add(rbox(wd || 3, hgt, dp || wd || 3, 0.14, std(color, { roughness: 0.45 }), 0, hgt / 2, 0));
  return grp;
}

// 档案监视器：一台老式显示器，里面放真实的发布会影像。sw × sh 是屏幕尺寸（4:3 的影像配 8 × 6）
export function monitor(w, { x, z = 0, ry = 0, sw = 8, sh = 6, cw = 720, y = Y0 }) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  const body = std('#2a2f37', { roughness: 0.5 });
  g.add(rbox(sw + 0.8, sh + 0.8, 1.3, 0.25, body, 0, sh / 2 + 1.7, -0.68));
  g.add(rbox(1.3, 1.5, 1.0, 0.1, body, 0, 1.0, -0.7));
  g.add(rbox(4.4, 0.3, 3.0, 0.1, body, 0, 0.15, -0.7));
  const scr = screen(sw, sh, { cw });
  scr.mesh.position.set(0, sh / 2 + 1.7, -0.02);
  g.add(scr.mesh);
  w.add(g);
  w.onFrame((t) => scr.update(t));
  return { g, scr };
}

// ── 照片窗：真实照片装在一扇 Mac OS X 式的窗口里，悬在台面上方（投下影子）──
// 标题栏是浅色细条纹渐变，左边三颗红黄绿的凝胶按钮，中间是标题（拍的是什么）；作者与许可在片尾与 research/MATERIALS.md。
// 窗口的比例按照片原图定（下表，单位：宽 ÷ 高），在构建时就知道，免得图片载入之后再改几何体。
const ASPECT = {
  'apple_mice.jpg': 1.355, 'apple_silicon_xcode.jpg': 1.563, 'g4_400.jpg': 0.747, 'g4_inside.jpg': 1.333, 'g5_macpro_back.jpg': 0.75,
  'g5_macpro_side.jpg': 1.333, 'imac_bondi.jpg': 1.107, 'imac_green.jpg': 1.5, 'imac_indigo.jpg': 1.333, 'imac_os9.jpg': 1.504,
  'jobs_1984.jpg': 0.679, 'jobs_macworld2005.jpg': 1.333, 'jobs_macworld2007.jpg': 1.349, 'jobs_wwdc2008.jpg': 1.333, 'm1.jpg': 0.838,
  'm68000_die.jpg': 1.131, 'm68040.jpg': 1.333, 'macpro_profile.jpg': 0.75, 'macpro_running.jpg': 1.333, 'mbp_2006.jpg': 1.243,
  'mbp_late2006.jpg': 1.5, 'osx_public_beta_cd.jpg': 1.339, 'pb_a1025.jpg': 1.173, 'pb_alu15.jpg': 1.358, 'pb_titanium.jpg': 1.336,
  'pm6100_front.jpg': 1.78, 'pm7100_front.jpg': 1.333, 'ppc601.jpg': 1.333, 'ppc750.jpg': 1.0, 'ppc970.jpg': 1.0,
  'system755.jpg': 0.953, 'usb_mouse.jpg': 1.426, 'imac_tangerine.png': 1.6, 'mbp_transparency.png': 1.244, 'osx_startup.png': 1.334,
};
function titleBar(cv, W, H, title) {
  const c = cv.getContext('2d');
  c.clearRect(0, 0, W, H);
  const r = H * 0.36;
  c.save();
  c.beginPath(); c.moveTo(0, H); c.lineTo(0, r); c.arcTo(0, 0, r, 0, r); c.lineTo(W - r, 0); c.arcTo(W, 0, W, r, r); c.lineTo(W, H); c.closePath();
  c.clip();
  const gr = c.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#fbfcfd'); gr.addColorStop(0.5, '#e6eaef'); gr.addColorStop(1, '#cfd6df');
  c.fillStyle = gr; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(255,255,255,0.55)';
  for (let y = 1; y < H; y += 4) c.fillRect(0, y, W, 1.5);          // Aqua 的细横纹
  c.fillStyle = 'rgba(20,40,70,0.22)'; c.fillRect(0, H - 2, W, 2);
  c.restore();
  // 三颗凝胶按钮
  const d = H * 0.4, cy = H / 2;
  ['#ec5b56', '#f2b83c', '#5ec04f'].forEach((col, i) => {
    const cx = H * 0.55 + i * d * 1.35;
    const g2 = c.createRadialGradient(cx - d * 0.12, cy - d * 0.18, d * 0.05, cx, cy, d * 0.55);
    g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.35, col); g2.addColorStop(1, col);
    c.fillStyle = g2; c.beginPath(); c.arc(cx, cy, d / 2, 0, 7); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.5; c.stroke();
  });
  if (title) {
    c.fillStyle = '#1d2735'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = Math.round(H * 0.5);
    c.font = '600 ' + fs + 'px "Inter", "Sans SC"';
    const room = W - H * 3.8;
    while (c.measureText(title).width > room && fs > 10) { fs -= 1; c.font = '600 ' + fs + 'px "Inter", "Sans SC"'; }
    c.fillText(title, W / 2 + H * 0.6, H * 0.53);
  }
}
export function board(src, o = {}) {
  const name = src.split('/').pop();
  const asp = o.aspect || ASPECT[name] || 1.4;
  const hgt = o.h || 4.4, wid = hgt * asp;
  const TB = Math.max(0.55, hgt * 0.13), pad = 0.12;
  const WW = wid + pad * 2, HH = hgt + pad + TB;
  const lift = o.lift != null ? o.lift : 0.9;
  const g = new THREE.Group();
  g.add(rbox(WW, HH, 0.12, 0.12, std('#e8ecf1', { roughness: 0.45 }), 0, lift + HH / 2, 0));
  const cw = 1024, ch = Math.max(32, Math.round(cw * TB / WW));
  const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const paint = () => { titleBar(cv, cw, ch, o.title || ''); tex.needsUpdate = true; };
  paint();
  pending(document.fonts.ready.then(paint));
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(WW - 0.02, TB), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
  bar.position.set(0, lift + HH - TB / 2 - 0.005, 0.062);
  g.add(bar);
  const mat = new THREE.MeshBasicMaterial({ color: '#dfe7ee', toneMapped: false });
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(wid, hgt), mat);
  ph.position.set(0, lift + pad + hgt / 2, 0.062);
  g.add(ph);
  loadTex(src).then((t) => {
    if (!t) return;
    // 用网格此刻的材质：整体淡入淡出时材质会被克隆（world.js 的 prepAlpha），改原件不生效
    const m = ph.material;
    m.map = t; m.color.set('#ffffff'); m.needsUpdate = true;
  });
  if (o.rx) g.rotation.x = o.rx;
  g.userData.top = lift + HH;           // 窗口顶边的高度（给标签定位）
  return g;
}

// 软件盒：圆角白盒 + 画布贴图正面（自绘的通用包装：渐变蓝底加产品名，不写版本号，不仿任何具体的原图）
export function softBox(title, o = {}) {
  const wd = o.w || 2.2, hgt = o.h || 2.9, dp = o.d || 0.6;
  const g = new THREE.Group();
  g.add(rbox(wd, hgt, dp, 0.07, std('#f7f9fc', { roughness: 0.45 }), 0, hgt / 2, 0));
  const cw = 512, ch = Math.round(cw * hgt / wd);
  const cv = document.createElement('canvas');
  cv.width = cw; cv.height = ch;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const paint = () => {
    const c = cv.getContext('2d');
    const gr = c.createLinearGradient(0, 0, 0, ch);
    gr.addColorStop(0, o.c0 || '#1c63c4'); gr.addColorStop(1, o.c1 || '#8fcbf7');
    c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(cw * (0.2 + i * 0.22), ch * (0.8 - i * 0.06), cw * 0.34, ch * 0.07, -0.25, 0, 7); c.fill(); }
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    // 产品名按盒面宽度缩字号，长名字（Internet Explorer）分两行
    const words = title.split(' '), lines = words.length > 1 && title.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [title];
    let fs = Math.round(cw * 0.15);
    const fit = () => { c.font = '800 ' + fs + 'px "Inter", "Sans SC"'; return Math.max(...lines.map((l) => c.measureText(l).width)); };
    while (fit() > cw * 0.84 && fs > 12) fs -= 2;
    lines.forEach((l, i) => c.fillText(l, cw / 2, ch * 0.4 + (i - (lines.length - 1) / 2) * fs * 1.12));
    tex.needsUpdate = true;
  };
  paint();
  pending(document.fonts.ready.then(paint));     // 字体就绪后重画一遍，免得产品名用了后备字体
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(wd - 0.24, hgt - 0.24), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  ph.position.set(0, hgt / 2, dp / 2 + 0.008);
  g.add(ph);
  return g;
}
// 一圈水平的环（套在柱顶与顶面相接处）：弹出来再淡出
export function halo(r, color, tube = 0.09) {
  const m = M(new THREE.TorusGeometry(r, tube, 12, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }));
  m.rotation.x = Math.PI / 2;
  return m;
}

// ── 乔布斯（模拟形象）：逆光里的剪影——舞台的灯在他身后，只看得出高领、牛仔裤、运动鞋和短发的轮廓，边上一圈冷白的亮边，不画五官 ──
// 真实的他在大屏上的发布会影像里；台上的这个人只交代「有人站在台上讲」，不承担辨认，免得出戏。身高约 17.5（1.75 米）。
// userData.armL / armR 是肩关节（绕 z 转是向外抬起），foreL / foreR 是肘关节，userData.head 是头（绕 y 转是左右看）
export function jobs() {
  const g = new THREE.Group();
  // 剪影材质：很暗的底色，加一层冷白的 sheen（掠射角才亮），就是逆光下衣物边缘那一圈亮边
  const sil = (color, sheen) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, metalness: 0, sheen: 1, sheenColor: new THREE.Color(sheen || '#9cc4ff'), sheenRoughness: 0.32, envMapIntensity: 0.25 });
  const knit = sil('#0b0c0f'), jeans = sil('#121925', '#8fb4ee'), skin = sil('#1a1514', '#b9cff2'), hair = sil('#26272a', '#d6e4ff'), shoe = sil('#2a2c31', '#c9d8f2'), sole = sil('#4a4c50', '#c9d8f2');
  const V = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  for (const sx of [-1, 1]) {
    const leg = M(new THREE.LatheGeometry(V([[0.5, 0.55], [0.58, 2.2], [0.66, 4.6], [0.74, 6.6], [0.8, 8.3], [0, 8.3]]), 20), jeans, sx * 0.68, 0, 0);
    leg.rotation.z = -sx * 0.025;
    g.add(leg);
    g.add(rbox(0.95, 0.5, 2.3, 0.24, shoe, sx * 0.72, 0.42, 0.42));
    g.add(rbox(1.0, 0.16, 2.4, 0.07, sole, sx * 0.72, 0.1, 0.44));
  }
  // 躯干：车削出高领毛衣的轮廓，前后压扁成椭圆截面
  const torso = M(new THREE.LatheGeometry(V([[0, 7.9], [1.32, 7.95], [1.42, 9.2], [1.5, 10.8], [1.66, 12.4], [1.72, 13.25], [1.45, 13.9], [0.95, 14.2], [0.66, 14.35], [0.62, 15.05], [0, 15.05]]), 36), knit);
  torso.scale.z = 0.62;
  g.add(torso);
  const head = new THREE.Group();
  head.position.set(0, 16.05, 0.05);
  g.add(head);
  const skull = M(new THREE.SphereGeometry(1.08, 32, 24), skin);
  skull.scale.set(0.9, 1.1, 1.0);
  head.add(skull);
  // 短灰发：盖住头顶与后脑，前缘在额头上方
  const hr = M(new THREE.SphereGeometry(1.13, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, 0, 0.12, -0.08);
  hr.scale.set(0.93, 1.06, 1.02); hr.rotation.x = -0.32;
  head.add(hr);
  // 细框圆眼镜：逆光里只剩镜框的一点反光
  const rim = std('#5a5f68', { roughness: 0.25, metalness: 0.8 });
  for (const sx of [-0.36, 0.36]) head.add(M(new THREE.TorusGeometry(0.25, 0.026, 8, 28), rim, sx, 0.12, 1.0));
  // 手臂：肩关节 a → 肘关节 f
  const arm = (sx) => {
    const a = new THREE.Group();
    a.position.set(sx * 1.78, 13.35, 0);
    a.rotation.z = sx * 0.07;
    a.add(M(new THREE.CapsuleGeometry(0.44, 2.2, 6, 16), knit, 0, -1.25, 0));
    const f = new THREE.Group();
    f.position.set(0, -2.6, 0);
    f.rotation.z = sx * 0.06;
    f.add(M(new THREE.CapsuleGeometry(0.39, 2.0, 6, 16), knit, 0, -1.15, 0));
    const hand = M(new THREE.SphereGeometry(0.36, 16, 12), skin, 0, -2.55, 0.05);
    hand.scale.set(0.85, 1.25, 0.7);
    f.add(hand);
    a.add(f);
    g.add(a);
    return [a, f];
  };
  const [aL, fL] = arm(-1), [aR, fR] = arm(1);
  g.userData.armL = aL; g.userData.foreL = fL;
  g.userData.armR = aR; g.userData.foreR = fR;
  g.userData.head = head;
  return g;
}
