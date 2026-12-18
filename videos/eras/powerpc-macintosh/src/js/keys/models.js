// 讲解对象的 3D 示意模型。全部由基础几何体拼出，尺寸按公开规格或常见比例近似，不是实物扫描。
// 单位：1 = 10 厘米；机器正面朝 +Z，底面落在 y = 0。
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../vendor/RoundedBoxGeometry.js';

export const std = (color, o) => new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: 0.6, metalness: 0 }, o || {}));

export function M(geo, mat, x, y, z) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function rbox(w, h, d, r, mat, x, y, z) {
  const rr = Math.max(0.002, Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002));
  return M(new RoundedBoxGeometry(w, h, d, 4, rr), mat, x, y, z);
}
// 朝 +Z 的贴图平面，不投影
export function flat(w, h, mat, x, y, z) {
  const m = M(new THREE.PlaneGeometry(w, h), mat, x, y, z);
  m.castShadow = false;
  return m;
}
// 朝 +Z 的圆片
export function disc(r, mat, x, y, z) {
  const m = M(new THREE.CylinderGeometry(r, r, 0.03, 40), mat, x, y, z);
  m.rotation.x = Math.PI / 2;
  m.castShadow = false;
  return m;
}

// ── 程序生成的贴图（固定画法，没有随机数）──
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
// 冲孔网：错位排列的圆孔
export function perforation(rep) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#d3d6da'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#33373d';
    const n = 8, s = w / n;
    for (let j = 0; j < n; j++) for (let i = -1; i < n; i++) {
      g.beginPath(); g.arc((i + 0.5 + (j % 2) * 0.5) * s, (j + 0.5) * s, s * 0.3, 0, Math.PI * 2); g.fill();
    }
  }, rep);
}
// 细横纹
export function pinstripe(rep, base, line) {
  return canvasTex(8, 8, (g, w, h) => {
    g.fillStyle = base || '#4a4d53'; g.fillRect(0, 0, w, h);
    g.fillStyle = line || '#3b3e43'; g.fillRect(0, 0, w, 2);
  }, rep);
}
// 水润的柱体材质（Aqua 的凝胶质感）：自上而下由白到水蓝，上半部一道高光
let GEL = null;
export function gel() {
  if (!GEL) {
    const t = canvasTex(16, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#f4fbff');
      gr.addColorStop(0.5, '#8fdcff');
      gr.addColorStop(1, '#3fbcf5');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const hl = g.createLinearGradient(0, h * 0.08, 0, h * 0.34);
      hl.addColorStop(0, 'rgba(255,255,255,0)');
      hl.addColorStop(0.5, 'rgba(255,255,255,.5)');
      hl.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = hl; g.fillRect(0, 0, w, h);
    });
    GEL = new THREE.MeshPhysicalMaterial({ color: '#ffffff', map: t, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1 });
  }
  return GEL;
}
// 铝：与 Power Mac G5、Mac Pro 的机箱同一种材质
export function alu() {
  return std('#d9dbde', { metalness: 0.5, roughness: 0.5 });
}
function keyTex(rep) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#15161a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2d3035';
    const n = 4, s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.beginPath(); g.roundRect(i * s + 5, j * s + 5, s - 10, s - 10, 7); g.fill(); }
  }, rep);
}
function goldDots(rep) {
  return canvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#d9b45a';
    const n = 8, s = w / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      if (i > 0 && i < n - 1 && j > 0 && j < n - 1) continue;
      g.beginPath(); g.arc((i + 0.5) * s, (j + 0.5) * s, s * 0.22, 0, Math.PI * 2); g.fill();
    }
  }, rep);
}
function helloTex() {
  return canvasTex(512, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#24363f'); gr.addColorStop(1, '#0d1418');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f4f3';
    g.font = 'italic 150px "Serif SC", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('hello', w / 2, h / 2 + 8);
  });
}
// Aqua 桌面（自绘的通用画法）：本片壁纸的同一套渐变，顶上一条半透明菜单栏，一扇细条纹窗口，底部 Dock
export function aquaTex() {
  return canvasTex(640, 400, (g, w, h) => {
    const lg = g.createLinearGradient(0, 0, w, h);
    lg.addColorStop(0, '#19538d'); lg.addColorStop(0.53, '#75beda'); lg.addColorStop(1, '#f0faff');
    g.fillStyle = lg; g.fillRect(0, 0, w, h);
    const eg = g.createRadialGradient(w * 1.2, h * 0.68, 0, w * 1.2, h * 0.68, w * 0.75);
    eg.addColorStop(0.55, '#1157a4'); eg.addColorStop(0.72, '#64baeb'); eg.addColorStop(0.85, 'rgba(217,251,255,0.6)'); eg.addColorStop(1, 'rgba(217,251,255,0)');
    g.fillStyle = eg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.82)'; g.fillRect(0, 0, w, 18);
    // 窗口
    g.fillStyle = 'rgba(0,20,60,0.25)'; g.beginPath(); g.roundRect(78, 62, 300, 196, 10); g.fill();
    g.fillStyle = '#eceef1'; g.beginPath(); g.roundRect(72, 54, 300, 196, 10); g.fill();
    for (let y = 56; y < 248; y += 4) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(72, y, 300, 2); }
    const tg = g.createLinearGradient(0, 54, 0, 78); tg.addColorStop(0, '#f6f7f9'); tg.addColorStop(1, '#c8cfd8');
    g.fillStyle = tg; g.beginPath(); g.roundRect(72, 54, 300, 24, [10, 10, 0, 0]); g.fill();
    ['#ec5b56', '#f2b83c', '#5ec04f'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(86 + i * 16, 66, 5.5, 0, 7); g.fill(); });
    g.fillStyle = '#ffffff'; g.fillRect(84, 88, 276, 150);
    g.fillStyle = '#9fb3cc'; for (let i = 0; i < 5; i++) g.fillRect(96, 102 + i * 24, 220 - (i % 3) * 50, 9);
    // Dock
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.roundRect(w / 2 - 170, h - 46, 340, 40, 10); g.fill();
    ['#3b82c4', '#e8602c', '#58a55c', '#d9a521', '#8a5cc2', '#3aa6a6'].forEach((c, i) => {
      const x = w / 2 - 150 + i * 52;
      const ig = g.createLinearGradient(0, h - 42, 0, h - 10); ig.addColorStop(0, '#ffffff'); ig.addColorStop(0.35, c); ig.addColorStop(1, c);
      g.fillStyle = ig; g.beginPath(); g.roundRect(x, h - 42, 32, 32, 8); g.fill();
    });
  });
}
function darkTex() {
  return canvasTex(64, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#20262c'); gr.addColorStop(1, '#0c0f12');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

// ── 超椭圆截面与放样：iMac 的蛋形机身 ──
const sp = (v, p) => (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), p);
function superPts(a, b, n, cx, cy, seg) {
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const th = (i / seg) * Math.PI * 2;
    pts.push(new THREE.Vector2((cx || 0) + a * sp(Math.cos(th), 2 / n), (cy || 0) + b * sp(Math.sin(th), 2 / n)));
  }
  return pts;
}
export const superShape = (a, b, n, cx, cy) => new THREE.Shape(superPts(a, b, n, cx, cy, 120));
export const superPath = (a, b, n, cx, cy) => new THREE.Path(superPts(a, b, n, cx, cy, 120));
// 平面形状，UV 归一化到包围盒
function shapeGeo(pts) {
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts));
  g.computeBoundingBox();
  const bb = g.boundingBox, uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
  }
  return g;
}
// profile(t)：t=0 是前缘，t=1 是后尖，返回截面缩放
function loft(profile, a, b, n, depth, segT, segZ) {
  const pos = [], idx = [];
  for (let j = 0; j <= segZ; j++) {
    const t = j / segZ, s = profile(t);
    for (let i = 0; i <= segT; i++) {
      const th = (i / segT) * Math.PI * 2;
      pos.push(a * s * sp(Math.cos(th), 2 / n), b * s * sp(Math.sin(th), 2 / n), -t * depth);
    }
  }
  for (let j = 0; j < segZ; j++) for (let i = 0; i < segT; i++) {
    const p = j * (segT + 1) + i, q = p + 1, r = p + segT + 1, u = r + 1;
    idx.push(p, r, q, q, r, u);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // 接缝处（i=0 与 i=segT）法线取平均，避免一条明暗缝
  const nor = g.attributes.normal;
  for (let j = 0; j <= segZ; j++) {
    const p = j * (segT + 1), q = p + segT;
    const x = nor.getX(p) + nor.getX(q), y = nor.getY(p) + nor.getY(q), z = nor.getZ(p) + nor.getZ(q);
    const l = Math.hypot(x, y, z) || 1;
    nor.setXYZ(p, x / l, y / l, z / l); nor.setXYZ(q, x / l, y / l, z / l);
  }
  return g;
}

// ── Power Macintosh 6100：薄方盒机箱 ──
export function pm6100() {
  const g = new THREE.Group();
  const pl = std('#d9d6cd', { roughness: 0.72 });
  const pl2 = std('#cdc9bf', { roughness: 0.75 });
  const dark = std('#2a2c30', { roughness: 0.5 });
  const W = 3.3, Hh = 0.86, D = 4.1;
  g.add(rbox(W, Hh, D, 0.07, pl, 0, Hh / 2, 0));
  g.add(rbox(W - 0.06, Hh - 0.06, 0.14, 0.05, pl2, 0, Hh / 2, D / 2 - 0.02));
  const zf = D / 2 + 0.052;
  g.add(rbox(1.0, 0.045, 0.02, 0.01, dark, 0.82, Hh * 0.62, zf));
  g.add(rbox(1.36, 0.1, 0.02, 0.012, pl, -0.62, Hh * 0.6, zf));
  g.add(rbox(0.2, 0.05, 0.02, 0.01, dark, -0.08, Hh * 0.6, zf));
  g.add(rbox(0.2, 0.11, 0.03, 0.02, pl2, -1.38, Hh * 0.26, zf));
  g.add(disc(0.024, std('#7bd88f', { emissive: '#3fbf5f', emissiveIntensity: 0.9 }), -1.14, Hh * 0.26, zf));
  g.add(rbox(W - 0.3, 0.014, 0.02, 0.005, std('#b5b1a7'), 0, Hh * 0.42, zf));
  return g;
}

// ── iMac G3：半透明蛋形机身 + 白色前框 + 显像管 ──
export function imac(color) {
  const g = new THREE.Group();
  const a = 1.93, b = 1.9, depth = 4.3, n = 2.7;
  const inner = new THREE.Group();
  inner.position.y = b + 0.16;
  g.add(inner);
  const shell = std(color, { transparent: true, opacity: 0.72, roughness: 0.2 });
  inner.add(M(loft((t) => Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.4))), a, b, n, depth, 96, 36), shell));
  inner.add(M(loft((t) => Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.0))), a * 0.8, b * 0.8, n, depth * 0.8, 64, 24), std('#dfe5e8', { roughness: 0.5 }), 0, 0, -0.1));
  const ring = superShape(a, b, n);
  ring.holes.push(superPath(a * 0.76, b * 0.66, n, 0, 0.2));
  inner.add(M(new THREE.ExtrudeGeometry(ring, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 1 }), std('#f0f1ee', { roughness: 0.42 })));
  const tex = helloTex();
  const scr = M(shapeGeo(superPts(a * 0.78, b * 0.68, n, 0, 0.2, 120)), std('#ffffff', { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.1 }), 0, 0, 0.05);
  inner.add(scr);
  g.userData.screen = scr;          // 屏幕：场景里可以在它上面叠一层别的画面
  const zf = 0.215;
  const dark = std('#2a2d31', { roughness: 0.5 });
  inner.add(rbox(1.25, 0.04, 0.02, 0.01, dark, 0, -1.3, zf));
  inner.add(disc(0.14, std('#3a3d42', { roughness: 0.7 }), -1.0, -1.58, zf));
  inner.add(disc(0.14, std('#3a3d42', { roughness: 0.7 }), 1.0, -1.58, zf));
  inner.add(disc(0.085, std('#e9ebee', { emissive: '#ffffff', emissiveIntensity: 0.25 }), 1.32, -1.2, zf));
  inner.add(M(new THREE.TorusGeometry(0.44, 0.06, 12, 36, Math.PI), shell, 0, b * 0.985, -0.6));
  g.add(rbox(1.7, 0.16, 1.3, 0.06, shell, 0, 0.08, 0.75));
  return g;
}

// ── Power Mac G4（石墨色，1999）：前后是半透明的石墨色塑料框，四角伸出提手；两侧是浅色半透明的侧板，透出里面的金属机架 ──
export function g4() {
  const g = new THREE.Group();
  const W = 2.2, Hh = 4.3, D = 4.5, foot = 0.14;
  const graphite = new THREE.MeshPhysicalMaterial({ color: '#6b7179', roughness: 0.16, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.82 });
  const side = new THREE.MeshPhysicalMaterial({ color: '#f2f5f8', roughness: 0.22, metalness: 0, clearcoat: 1, transparent: true, opacity: 0.74 });
  const core = std('#b8bec6', { roughness: 0.38, metalness: 0.3 });
  const dark = std('#1d1f23', { roughness: 0.5 });
  // 里面的金属机架（隔着侧板看得见）
  g.add(rbox(W - 0.36, Hh - 0.5, D - 1.3, 0.05, core, 0, foot + Hh / 2, 0));
  // 侧板：浅色半透明
  for (const sx of [-1, 1]) g.add(rbox(0.12, Hh - 0.2, D - 0.9, 0.05, side, sx * (W / 2 - 0.06), foot + Hh / 2, 0));
  g.add(rbox(W - 0.1, 0.12, D - 0.9, 0.05, side, 0, foot + Hh - 0.12, 0));
  // 前后框：石墨色半透明，带四角提手
  for (const sz of [1, -1]) {
    const z = sz * (D / 2 - 0.25);
    g.add(rbox(W + 0.06, Hh, 0.5, 0.16, graphite, 0, foot + Hh / 2, z));
    const hd = M(new THREE.TorusGeometry(0.46, 0.085, 14, 36, Math.PI), graphite, 0, foot + Hh - 0.05, z);
    g.add(hd);
  }
  for (const p of [[-0.82, 1.95], [0.82, 1.95], [-0.82, -1.95], [0.82, -1.95]]) g.add(rbox(0.36, foot + 0.1, 0.4, 0.06, graphite, p[0], (foot + 0.1) / 2, p[1]));
  // 前面板：光驱槽、电源键（白光）、细横纹
  const zf = D / 2 + 0.005;
  g.add(rbox(1.5, 0.08, 0.03, 0.02, dark, 0, foot + Hh - 0.85, zf));
  g.add(rbox(1.5, 0.08, 0.03, 0.02, dark, 0, foot + Hh - 1.3, zf));
  g.add(disc(0.16, std('#e8eef6', { emissive: '#ffffff', emissiveIntensity: 0.6 }), 0, foot + 1.45, zf + 0.01));
  g.add(rbox(W - 0.5, Hh * 0.28, 0.02, 0.04, std('#ffffff', { map: pinstripe([1, 18], '#2e3238', '#3c4148'), roughness: 0.5 }), 0, foot + 0.75, zf));
  return g;
}

// ── 处理器：kind = 601 / g3 / g4 / 970（陶瓷封装）/ fx / intel / xeon / m1（有机基板 + 金属盖）──
export function chip(kind, size) {
  const g = new THREE.Group();
  const s = size || 1;
  const organic = kind === 'fx' || kind === 'intel' || kind === 'xeon' || kind === 'm1';
  const sub = organic ? std(kind === 'm1' ? '#2b2f36' : '#2f6a4e', { roughness: 0.6 }) : std(kind === '601' ? '#6b5459' : '#5a4d52', { roughness: 0.45 });
  const lid = std(kind === '601' ? '#c9b47c' : '#c3c6ca', { metalness: 0.95, roughness: 0.28 });
  g.add(rbox(s, 0.09 * s, s, 0.02 * s, sub, 0, 0.045 * s, 0));
  g.add(rbox(s * 0.64, 0.05 * s, s * 0.64, 0.02 * s, lid, 0, 0.115 * s, 0));
  if (!organic) {
    const d = flat(s * 0.94, s * 0.94, std('#ffffff', { map: goldDots([3, 3]), metalness: 0.8, roughness: 0.4, transparent: true, alphaTest: 0.5 }), 0, 0.0915 * s, 0);
    d.rotation.x = -Math.PI / 2;
    g.add(d);
  }
  return g;
}

function fan(x, y, z, axis) {
  const g = new THREE.Group();
  g.add(M(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 36), std('#2b2e33', { roughness: 0.55 })));
  g.add(M(new THREE.CylinderGeometry(0.12, 0.12, 0.18, 24), std('#9a9da2', { metalness: 0.5, roughness: 0.4 })));
  if (axis === 'z') g.rotation.x = Math.PI / 2;
  if (axis === 'x') g.rotation.z = Math.PI / 2;
  g.position.set(x, y, z);
  return g;
}

// ── Power Mac G5：外壳 / 前面板 / 内部，三个组可以分开摆放（拆解图用）──
export function g5Parts() {
  const W = 2.0, Hh = 5.1, D = 4.7, foot = 0.12;
  const alu = std('#d9dbde', { metalness: 0.5, roughness: 0.5 });
  const dark = std('#23262b', { roughness: 0.5 });
  const shell = new THREE.Group();
  shell.add(rbox(W, Hh, D, 0.14, alu, 0, foot + Hh / 2, 0));
  for (const z of [D / 2 - 0.5, -D / 2 + 0.5]) shell.add(M(new THREE.TorusGeometry(0.34, 0.05, 12, 32, Math.PI), alu, 0, foot + Hh - 0.02, z));
  for (const p of [[-0.7, 1.8], [0.7, 1.8], [-0.7, -1.8], [0.7, -1.8]]) shell.add(M(new THREE.CylinderGeometry(0.13, 0.13, foot, 24), dark, p[0], foot / 2, p[1]));

  const front = new THREE.Group();
  const perf = std('#ffffff', { map: perforation([2.2, 1.6]), metalness: 0.75, roughness: 0.45 });
  const zf = D / 2 + 0.004;
  front.add(flat(1.62, 1.5, perf, 0, foot + Hh - 0.95, zf));
  front.add(flat(1.62, 1.5, perf, 0, foot + 0.95, zf));
  front.add(rbox(1.36, 0.07, 0.03, 0.012, dark, 0, foot + Hh - 2.02, zf));
  front.add(disc(0.11, std('#e9ebee', { metalness: 0.6, roughness: 0.35 }), 0.6, foot + Hh - 2.45, zf));
  front.add(rbox(0.2, 0.07, 0.02, 0.01, dark, -0.55, foot + Hh - 2.45, zf));
  front.add(rbox(0.2, 0.07, 0.02, 0.01, dark, -0.28, foot + Hh - 2.45, zf));
  front.add(rbox(0.16, 0.1, 0.02, 0.01, dark, 0.02, foot + Hh - 2.45, zf));

  const inner = new THREE.Group();
  const pcb = std('#1e5a47', { roughness: 0.55 });
  const hs = std('#bfc3c8', { metalness: 0.9, roughness: 0.3 });
  inner.add(rbox(0.06, 3.3, 3.5, 0.02, pcb, -0.62, 2.3, -0.1));
  for (const z of [-0.75, 0.55]) {
    const c = chip('970', 0.6);
    c.rotation.z = -Math.PI / 2;
    c.position.set(-0.58, 3.45, z);
    inner.add(c);
    inner.add(rbox(0.5, 0.86, 0.86, 0.03, hs, -0.24, 3.45, z));
    for (let k = 0; k < 6; k++) inner.add(rbox(0.6, 0.9, 0.05, 0.01, hs, -0.12, 3.45, z - 0.3 + k * 0.12));
  }
  for (let k = 0; k < 4; k++) inner.add(rbox(0.05, 0.75, 0.1, 0.01, std('#2b6b4f'), -0.5, 2.5, -1.3 + k * 0.17));
  for (let k = 0; k < 3; k++) inner.add(rbox(0.06, 0.95, 1.7, 0.02, std('#3a3f46', { roughness: 0.5 }), -0.45, 1.85 - k * 0.34, -0.3));
  inner.add(rbox(1.5, 0.62, 2.5, 0.04, std('#9a9da2', { metalness: 0.7, roughness: 0.45 }), 0, 0.45, -0.2));
  inner.add(rbox(1.5, 0.42, 1.7, 0.04, std('#8d9096', { metalness: 0.6, roughness: 0.5 }), 0, 4.75, 1.2));
  inner.add(fan(-0.42, 4.1, 1.95, 'z'));
  inner.add(fan(0.42, 4.1, 1.95, 'z'));
  for (let k = 0; k < 4; k++) inner.add(fan(-0.2, 1.05 + k * 0.44, 1.45, 'x'));
  for (const x of [-0.55, 0, 0.55]) inner.add(fan(x, 4.2, -2.1, 'z'));
  return { shell: shell, front: front, inner: inner };
}
export function g5() {
  const p = g5Parts();
  const g = new THREE.Group();
  g.add(p.shell); g.add(p.front);
  return g;
}

// ── Mac Pro（2006）：同一类铝机箱，前面板整面冲孔 ──
export function macpro() {
  const g = new THREE.Group();
  const W = 2.0, Hh = 5.1, D = 4.7, foot = 0.12;
  const alu = std('#dcdee1', { metalness: 0.5, roughness: 0.5 });
  const dark = std('#23262b', { roughness: 0.5 });
  g.add(rbox(W, Hh, D, 0.14, alu, 0, foot + Hh / 2, 0));
  const zf = D / 2 + 0.004;
  g.add(flat(1.62, 4.3, std('#ffffff', { map: perforation([2.2, 5.8]), metalness: 0.75, roughness: 0.45 }), 0, foot + Hh / 2 - 0.05, zf));
  g.add(rbox(1.4, 0.34, 0.03, 0.02, std('#c3c6ca', { metalness: 0.85, roughness: 0.4 }), 0, foot + Hh - 0.55, zf + 0.004));
  g.add(rbox(1.4, 0.34, 0.03, 0.02, std('#c3c6ca', { metalness: 0.85, roughness: 0.4 }), 0, foot + Hh - 0.98, zf + 0.004));
  g.add(rbox(1.3, 0.36, 0.03, 0.03, alu, 0, foot + 0.5, zf + 0.004));
  g.add(disc(0.1, std('#e9ebee', { metalness: 0.6, roughness: 0.35 }), 0.5, foot + 0.5, zf + 0.02));
  for (const z of [D / 2 - 0.5, -D / 2 + 0.5]) g.add(M(new THREE.TorusGeometry(0.34, 0.05, 12, 32, Math.PI), alu, 0, foot + Hh - 0.02, z));
  for (const p of [[-0.7, 1.8], [0.7, 1.8], [-0.7, -1.8], [0.7, -1.8]]) g.add(M(new THREE.CylinderGeometry(0.13, 0.13, foot, 24), dark, p[0], foot / 2, p[1]));
  return g;
}

// ── 笔记本：pb = 钛合金 PowerBook G4；mbp = 铝制 MacBook Pro ──
export function notebook(kind) {
  const g = new THREE.Group();
  const al = kind === 'mbp';
  const body = al ? std('#d6d8dc', { metalness: 0.5, roughness: 0.5 }) : std('#a3a5aa', { metalness: 0.5, roughness: 0.5 });
  const W = 3.4, D = 2.4, T = 0.13, SH = 2.3;
  g.add(rbox(W, T, D, 0.05, body, 0, T / 2, 0));
  const kb = flat(2.95, 1.12, std('#ffffff', { map: keyTex([10, 4.4]), roughness: 0.7 }), 0, T + 0.003, -0.32);
  kb.rotation.x = -Math.PI / 2;
  g.add(kb);
  const tp = flat(1.0, 0.62, std(al ? '#b9bbbf' : '#7d7f84', { metalness: 0.6, roughness: 0.4 }), 0, T + 0.003, 0.72);
  tp.rotation.x = -Math.PI / 2;
  g.add(tp);
  const lid = new THREE.Group();
  lid.position.set(0, T, -D / 2 + 0.05);
  lid.rotation.x = -0.3;
  lid.add(rbox(W, SH, 0.1, 0.05, body, 0, SH / 2, 0));
  const tex = al ? aquaTex() : darkTex();
  const scr = flat(W - 0.36, SH - 0.36, std('#ffffff', { map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: al ? 0.55 : 0.25, roughness: 0.18, metalness: 0.1 }), 0, SH / 2, 0.052);
  lid.add(scr);
  g.userData.screen = scr;
  g.add(lid);
  return g;
}

// ── 主频柱与 3 GHz 顶面 ──
export function column(h, mat) {
  return rbox(1.15, h, 1.15, 0.07, mat, 0, h / 2, 0);
}
export function ceiling(x0, x1, z0, z1, y, color) {
  const g = new THREE.Group();
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  plane.rotation.x = -Math.PI / 2;
  plane.position.set(cx, y, cz);
  g.add(plane);
  const bar = std(color, { roughness: 0.5, emissive: color, emissiveIntensity: 0.25 });
  g.add(rbox(w, 0.07, 0.07, 0.02, bar, cx, y, z1));
  g.add(rbox(w, 0.07, 0.07, 0.02, bar, cx, y, z0));
  g.add(rbox(0.07, 0.07, d, 0.02, bar, x1, y, cz));
  g.add(rbox(0.07, 0.07, d, 0.02, bar, x0, y, cz));
  return g;
}
