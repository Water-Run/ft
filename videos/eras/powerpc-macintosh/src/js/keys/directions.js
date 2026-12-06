// 关键帧的三个方向。每个方向三张：标题、信息最密、图解。
//   A 跑道   一条连续的三维轨道：时间沿 X，主频沿 Y，3 GHz 是悬在上方的一块橙色顶面，机器站在各自年份的站上。
//   B 解剖台 把一台机器拆开：处理器是心脏，热区与风扇在机箱里。
//   C 展柜   博物馆的玻璃柜与标签：每台机器带着年份、机型与处理器。
// 数字只取自 research/FACTS.md；模型是示意，不是实物扫描。
import * as THREE from 'three';
import { pm6100, imac, g4, chip, g5Parts, g5, macpro, notebook, column, ceiling, std, M, rbox, gel, alu } from './models.js';

// 颜色只引用 style.css 里的变量（视觉系统的唯一来源）
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const PPC = css('--ppc');          // PowerPC：水蓝（柱体用 gel() 的渐变材质）
const PPC_DEEP = css('--ppc-deep'); // 压在白底上的小部件
const ALU = css('--alu');          // 英特尔：铝色
const HOT = css('--hot');          // 3 GHz 与热：橘色
const STAGE = css('--stage');      // 白色台面
const RULE = css('--rule');        // 台面上的细线
const GHZ = 3.2;                  // 1 GHz = 3.2 个单位高（1 单位 = 10 厘米）；最矮的柱（2.0 GHz）也比最高的机器高
const TOP = 3 * GHZ;              // 3 GHz 顶面的高度
const Y0 = 0.06;                  // 底板的上表面
const TITLE = { a: 'PowerPC', b: '时代的麦金塔', sub: '1994 – 2006' };

const put = (o, x, y, z, ry) => { o.position.set(x, y || 0, z || 0); if (ry) o.rotation.y = ry; return o; };
const L = (at, text, o) => Object.assign({ at: at, text: text }, o || {});
const group = (stage) => { const g = new THREE.Group(); stage.scene.add(g); return g; };
// g5Parts 里按尺寸认出散热片与风扇
const isSink = (o) => {
  if (!o.isMesh || !o.geometry.parameters) return false;
  const q = o.geometry.parameters;
  return (q.width === 0.5 && q.height === 0.86) || (q.width === 0.6 && q.height === 0.9);
};
const isFan = (o) => o.isMesh && o.geometry.parameters && o.geometry.parameters.radiusTop === 0.34 && o.geometry.parameters.height === 0.16;

// ── 共用部件 ──
function slab(g, x0, x1, z0, z1, color) {
  g.add(rbox(x1 - x0, 0.1, z1 - z0, 0.04, std(color || STAGE, { roughness: 0.5 }), (x0 + x1) / 2, 0.01, (z0 + z1) / 2));
}
function rule(g, x0, x1, z) {
  g.add(rbox(x1 - x0, 0.014, 0.07, 0.005, std(RULE, { roughness: 0.9 }), (x0 + x1) / 2, Y0 + 0.004, z));
}
function pillar(g, ghz, color, x, z, w) {
  const h = ghz * GHZ;
  const c = column(h, color === PPC ? gel() : alu());
  const k = (w || 0.8) / 1.15;
  c.scale.set(k, 1, k);
  c.position.set(x, Y0 + h / 2, z);   // column() 自带 h/2 的抬高，这里只补底板厚度
  return g.add(c);
}
function dashes(g, a, b, n, color) {
  const mat = std(color, { roughness: 0.6 });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const d = rbox(0.08, 0.08, 0.08, 0.015, mat, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
    d.castShadow = false;
    g.add(d);
  }
}
// 十二条棱：玻璃柜与热区的边框
function bars(w, h, d, t, mat) {
  const g = new THREE.Group();
  const add = (m) => { m.castShadow = false; g.add(m); };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(rbox(t, h, t, t * 0.2, mat, sx * w / 2, h / 2, sz * d / 2));
  for (const y of [0, h]) {
    for (const sz of [-1, 1]) add(rbox(w, t, t, t * 0.2, mat, 0, y, sz * d / 2));
    for (const sx of [-1, 1]) add(rbox(t, t, d, t * 0.2, mat, sx * w / 2, y, 0));
  }
  return g;
}
function glassCase(w, h, d) {
  const g = new THREE.Group();
  // 玻璃只留一层很淡的蓝色罩色：柜内的白字要压在它上面，罩色越白对比度越低
  const glass = new THREE.MeshStandardMaterial({ color: '#5a9be8', transparent: true, opacity: 0.05, roughness: 0.05, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glass);
  box.position.y = h / 2;
  box.renderOrder = 3;
  g.add(box);
  g.add(bars(w, h, d, 0.05, std('#a3aab3', { roughness: 0.35, metalness: 0.4 })));
  return g;
}
function plinth(g, x, z, w, h, d) {
  g.add(rbox(w, h, d, 0.05, std(STAGE, { roughness: 0.55 }), x, h / 2, z));
}
// 68000：陶瓷封装，金色盖板
function chip68k(s) {
  const g = new THREE.Group();
  g.add(rbox(s, 0.09 * s, s, 0.02 * s, std('#3a3033', { roughness: 0.5 }), 0, 0.045 * s, 0));
  g.add(rbox(s * 0.64, 0.05 * s, s * 0.64, 0.02 * s, std('#caa24e', { metalness: 0.95, roughness: 0.3 }), 0, 0.115 * s, 0));
  return g;
}
// 与 g5Parts 里相同尺寸的一块散热片，单独摆放时用
function sink(mat) {
  const g = new THREE.Group();
  g.add(rbox(0.5, 0.86, 0.86, 0.03, mat, -0.24, 0, 0));
  for (let k = 0; k < 6; k++) g.add(rbox(0.6, 0.9, 0.05, 0.01, mat, -0.12, 0, -0.3 + k * 0.12));
  return g;
}
// 解剖台：台面
function table(g, x0, x1, z0, z1) {
  slab(g, x0, x1, z0, z1);
}
// 一条热区：横切机箱的一层
function band(g, y0, y1) {
  const h = y1 - y0;
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.96, h, 4.64), new THREE.MeshBasicMaterial({ color: HOT, transparent: true, opacity: 0.16, depthWrite: false }));
  box.position.set(0, Y0 + (y0 + y1) / 2, 0);
  box.renderOrder = 2;
  g.add(box);
  g.add(put(bars(1.96, h, 4.64, 0.04, new THREE.MeshBasicMaterial({ color: HOT })), 0, Y0 + y0, 0));
}

// ── 方向 A：跑道 ──
// A1 标题：G5、它的 2.0 GHz 柱，和悬在上面的 3 GHz 顶面
function A1(stage) {
  const g = group(stage);
  slab(g, -9, 9, -3.4, 3.4);
  rule(g, -9, 9, 3.0);
  g.add(put(g5(), 0, Y0, 0));
  pillar(g, 2.0, PPC, 2.8, 0, 1.0);
  g.add(ceiling(-2.6, 4.6, -2.9, 2.9, TOP, HOT));
  dashes(g, [3.45, 2.0 * GHZ + Y0 + 0.2, 0.55], [3.45, TOP - 0.2, 0.55], 8, HOT);
  return {
    cam: { pos: [11.5, 4.6, 38], target: [-3.6, 4.9, 0], fov: 24 },
    shadow: { center: [1, 0, 0], half: 14 },
    title: TITLE,
    mark: '方向 A · 跑道 · 标题',
    labels: [
      L([2.8, 2.0 * GHZ + Y0, 0.5], '2.0 GHz', { cls: 'blue', dx: 64, dy: 0, v: 'm', line: true }),
      L([4.6, TOP, 2.9], '3 GHz', { cls: 'accent big', dx: 70, dy: -4, v: 'm' }),   // 标签离开顶面的右角，不压橙线
      L([-1.0, 2.0, 2.35], 'Power Mac G5', { sub: '2003 年 6 月', dx: -120, dy: 6, align: 'r', v: 'm', line: true }),   // 整块标签抬到台面远边之上，白字不压白色台面
    ],
  };
}

// A2 信息最密：2003 – 2006 的主频柱，PowerPC 与英特尔并排，3 GHz 顶面横在中间
function A2(stage) {
  const g = group(stage);
  const ZC = -4.6;
  const XR = 19.0;                 // Mac Pro 与它的 3.0 GHz 柱：壁纸右侧有一道深蓝到浅蓝的过渡带，字压在上面两种字色都不够，这一组要落在过渡带左侧的浅色带上
  slab(g, -5.4, XR + 2.4, -6.6, 3.0);
  rule(g, -5.4, XR + 2.4, -2.6);
  rule(g, -5.4, XR + 2.4, 2.6);
  g.add(put(g5(), -3.1, Y0, 0));
  g.add(put(macpro(), XR, Y0, 0));
  const COLS = [[2.0, PPC, 2.4], [3.2, ALU, 3.9], [2.5, PPC, 7.2], [3.6, ALU, 8.7], [2.7, PPC, 11.6], [3.0, ALU, XR - 2.4]];
  for (const c of COLS) pillar(g, c[0], c[1], c[2], ZC, 1.0);
  g.add(ceiling(0.9, 19.5, ZC - 1.5, ZC + 1.5, TOP, HOT));
  const top = (ghz) => ghz * GHZ + Y0;
  return {
    cam: { pos: [9.0, 9.0, 46], target: [9.0, 4.0, -1.5], fov: 24 },
    shadow: { center: [9, 0, -1.5], half: 19 },
    heading: { html: '离 3 GHz 还差多少', sub: '蓝：PowerPC　铝色：英特尔', cls: 'sm' },
    mark: '方向 A · 跑道 · 信息最密',
    labels: [
      L([-3.1, 0, 3.0], '2003', { cls: 'year', align: 'c', dy: 14 }),
      L([-3.1, 0, 3.0], 'Power Mac G5', { cls: 'name', align: 'c', dy: 76 }),
      L([XR, 0, 3.0], '2006', { cls: 'year', align: 'c', dy: 14 }),
      L([XR, 0, 3.0], 'Mac Pro', { cls: 'name', align: 'c', dy: 76 }),
      L([2.4, 3.4, ZC + 0.5], '主频（GHz）', { cls: 'small', align: 'r', dx: -40, v: 'm', line: true }),
      L([2.4, 0, ZC + 0.9], '2.0', { sub: '2003', cls: 'num blue', align: 'c', dy: 70 }),   // 数值标签整体落到底板前缘之下，不压边线
      L([7.2, 0, ZC + 0.9], '2.5', { sub: '2004 · +25%', cls: 'num blue', align: 'c', dy: 70 }),
      L([11.6, 0, ZC + 0.9], '2.7', { sub: '2005', cls: 'num blue', align: 'c', dy: 70 }),
      L([4.4, top(3.2) + 0.3, ZC], '3.2', { sub: '2003', cls: 'num', dx: 14, v: 'b' }),
      L([9.2, top(3.6) - 0.5, ZC], '3.6', { sub: '2004 · +12.5%', cls: 'num', dx: 14, v: 'm' }),
      L([XR - 2.9, top(3.0) + 0.2, ZC], '3.0', { sub: '2006', cls: 'num', dx: -14, v: 'b', align: 'r' }),   // 放到柱顶左侧：右侧紧挨着右上角的声明
      L([19.5, TOP, ZC + 1.5], '3 GHz', { cls: 'accent big', align: 'l', dx: 24, v: 'm' }),   // 放到顶面右端的右侧：那里是壁纸的浅色带，深橘字才够；左端在深浅交界处，两种橘色都不够
    ],
  };
}

// A3 图解：十二年的全程。机器按年份站在轨道上，标签写它用的处理器；两次换处理器各自标出
function A3(stage) {
  const g = group(stage);
  const X = (y) => (y - 1994) * 2.4;
  slab(g, -2.6, 34.2, -3.4, 3.2);
  rule(g, -2.6, 34.2, -2.9);
  rule(g, -2.6, 34.2, 2.8);
  const ITEMS = [
    [pm6100(), X(1994.2), 0, '1994', 'Power Macintosh 6100', 'PowerPC 601'],
    [imac('#2b9bb3'), X(1998.35), 1.2, '1998', 'iMac', 'PowerPC G3', -14],
    [g4(), X(2000.1), 0, '1999', 'Power Mac G4', 'PowerPC G4', 14],
    [g5(), X(2002.7), 0, '2003', 'Power Mac G5', 'PowerPC G5'],
    [macpro(), X(2006.0), 0, '2006', 'Mac Pro', 'Intel Xeon'],   // 2006 年的机器站在 2006 的位置上（原来为了排开站到了 2007.1，那里的壁纸字压不住）
  ];
  const labels = [];
  for (const it of ITEMS) {
    g.add(put(it[0], it[1], Y0, it[2]));
    labels.push(L([it[1], 0, 3.2], it[3], { cls: 'year', align: 'c', dy: 14, dx: it[6] || 0 }));
    labels.push(L([it[1], 0, 3.2], it[4], { cls: 'name', align: 'c', dy: 76, dx: it[6] || 0 }));
    labels.push(L([it[1], 0, 3.2], it[5], { cls: 'small', align: 'c', dy: 118, dx: it[6] || 0 }));
  }
  g.add(ceiling(X(2002.0), X(2008.8), -3.3, 3.0, TOP, HOT));
  labels.push(L([X(2002.0), TOP, 3.0], '3 GHz', { cls: 'accent big', align: 'r', dx: -22, v: 'm' }));
  labels.push(L([X(1994.2), 0.9, 0], '第一次换处理器', { sub: '68000 → PowerPC', align: 'c', v: 'b', dx: 120, dy: -50, line: true }));   // 右移并略降：正上方是壁纸深浅交界的斜带，引线斜着连到机器上
  labels.push(L([X(2006.0), 5.3, 0], '第二次换处理器', { sub: 'PowerPC → 英特尔', align: 'c', v: 'b', dy: -40, line: true }));
  return {
    cam: { pos: [16.2, 8.0, 58], target: [16.2, 3.4, -0.6], fov: 24 },
    shadow: { center: [16, 0, 0], half: 22 },
    heading: { html: '十二年，两次换处理器', sub: '每台机器下面是它用的处理器；橙色顶面是 3 GHz' },
    mark: '方向 A · 跑道 · 图解',
    labels: labels,
  };
}

// ── 方向 B：解剖台 ──
// B1 标题：把 G5 的外壳打开，内部整组取出
function B1(stage) {
  const g = group(stage);
  table(g, -9, 11, -5.2, 5);
  const p = g5Parts();
  p.inner.scale.x = -1;
  g.add(put(p.inner, 0, Y0, 0));
  g.add(put(g5(), 5.6, Y0, -0.6, -0.2));
  return {
    cam: { pos: [-12, 7.0, 20.5], target: [-2.2, 2.6, 0.5], fov: 24 },
    shadow: { center: [2.5, 0, 0], half: 12 },
    title: TITLE,
    mark: '方向 B · 解剖台 · 标题',
    labels: [
      L([0, 0, 2.4], '内部', { sub: '主板、处理器、散热片、风扇', cls: 'on', align: 'c', dx: -120, dy: 6 }),   // 整块标签留在台面内，不被台面边线穿过
      L([5.6, 0, 1.8], '铝机箱', { cls: 'on', align: 'c', dy: 26 }),
    ],
  };
}

// B2 信息最密：机箱横着划成四个热区，九个风扇涂成蓝色；散热片从处理器上取下
function B2(stage) {
  const g = group(stage);
  table(g, -8, 10, -8, 5);   // 台面向右、向后各加宽一截，「热区 3」整块落在台面上，不跨台面的边
  const p = g5Parts();
  const inner = p.inner;
  inner.scale.x = -1;
  g.add(put(inner, 0, Y0, 0));
  const blue = std(PPC_DEEP, { roughness: 0.5 });
  inner.traverse((o) => {
    if (isSink(o)) o.position.x += 1.75;
    if (isFan(o)) o.material = blue;
  });
  band(g, 4.3, 5.2);
  band(g, 2.85, 4.25);
  band(g, 1.0, 2.8);
  band(g, 0.1, 0.95);
  return {
    cam: { pos: [-8.5, 5.4, 17], target: [-1.0, 2.9, 0.2], fov: 24 },
    shadow: { center: [0, 0, 0], half: 9 },
    heading: { html: '四个热区，九个风扇', sub: 'Power Mac G5 机箱内部，散热片已取下' },
    mark: '方向 B · 解剖台 · 信息最密',
    labels: [
      L([0.58, Y0 + 3.45, -0.75], 'PowerPC G5', { sub: '处理器', dx: 300, dy: -66, v: 'm', line: true }),   // 夹在「热区 1」与「热区 2」之间
      L([-1.5, Y0 + 3.9, 0.55], '散热片', { dx: -130, dy: 50, align: 'r', v: 'm', line: true }),
      L([-0.55, Y0 + 4.2, -2.1], '风扇', { sub: '共九个', dx: -150, dy: 0, align: 'r', v: 'm', line: true }),
      L([0.98, Y0 + 4.75, 2.32], '热区 1', { cls: 'accent small', dx: 120, dy: 0, v: 'm', line: true }),
      L([0.98, Y0 + 3.55, 2.32], '热区 2', { cls: 'accent small', dx: 120, dy: 0, v: 'm', line: true }),
      L([0.98, Y0 + 1.9, 2.32], '热区 3', { cls: 'accent small on', dx: 120, dy: 0, v: 'm', line: true }),
      L([0.98, Y0 + 0.52, 2.32], '热区 4', { cls: 'accent small on', dx: 120, dy: 0, v: 'm', line: true }),
    ],
  };
}

// B3 图解：同一把尺。G5 的散热片放进 PowerBook 的机身里放不下
function B3(stage) {
  const g = group(stage);
  table(g, -8.8, 8.8, -4.4, 3.4);
  const p = g5Parts();
  const hot = std(HOT, { roughness: 0.5 });
  p.inner.traverse((o) => { if (isSink(o)) o.material = hot; });
  p.shell.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    o.material.transparent = true;
    o.material.opacity = 0.25;
    o.material.depthWrite = false;
  });
  const tower = new THREE.Group();
  tower.add(p.shell); tower.add(p.front); tower.add(p.inner);
  g.add(put(tower, -4.4, Y0, -0.4, -0.65));
  g.add(put(notebook('pb'), 4.0, Y0, 0.4, -0.3));
  g.add(put(sink(hot), 4.08, Y0 + 0.13 + 0.45, 0.1, -0.3));
  return {
    cam: { pos: [0, 5.4, 27], target: [0, 2.4, 0], fov: 24 },
    shadow: { center: [0, 0, 0], half: 11 },
    heading: { html: 'G5 太热，放不进笔记本', sub: '同一把尺：G5 的散热片，与 PowerBook 的机身' },
    mark: '方向 B · 解剖台 · 图解',
    labels: [
      L([-4.4, 0, 3.4], 'Power Mac G5', { sub: '2003 年 6 月，2.0 GHz', align: 'c', dy: 24 }),
      L([4.0, 0, 3.4], 'PowerBook G4', { sub: '2005 年 10 月，最高 1.67 GHz', align: 'c', dy: 24 }),
      L([-5.0, Y0 + 3.5, 0.0], 'G5 的散热片', { dx: 310, dy: -56, v: 'm', line: true }),
      L([4.1, Y0 + 1.0, 0.1], '同一块散热片', { sub: '机身放不下', dx: 0, dy: -185, v: 'b', align: 'c', line: true }),
    ],
  };
}

// ── 方向 C：展柜 ──
// C1 标题：一只玻璃柜，一台 iMac
function C1(stage) {
  const g = group(stage);
  plinth(g, 0, 0, 5.6, 1.4, 6.0);
  g.add(put(glassCase(4.9, 5.4, 6.0), 0, 1.4, 0));
  g.add(put(imac('#2b9bb3'), 0, 1.4, 1.45));
  return {
    cam: { pos: [-11.5, 6.2, 24], target: [-5.2, 3.7, 0], fov: 24 },
    shadow: { center: [0, 0, 0], half: 8 },
    title: TITLE,
    mark: '方向 C · 展柜 · 标题',
    labels: [
      L([-2.8, 1.4, 3.0], 'iMac', { sub: '1998 年 5 月 · 邦迪蓝', dx: -260, dy: 60, align: 'r', v: 'm' }),   // 标签移到展台左侧的空白处，不压展台侧面，也不画指向展台的引线
    ],
  };
}

// C2 信息最密：五只玻璃柜按年份排开，每只带一张标签
function C2(stage) {
  const g = group(stage);
  const X = [-12.4, -6.2, 0, 6.2, 12.4];
  const ITEMS = [
    [pm6100(), 0, '1994', 'Power Macintosh 6100', 'PowerPC 601'],
    [imac('#2b9bb3'), 1.45, '1998', 'iMac', 'PowerPC G3 · 233 MHz', 20],   // 这一组标签整体右移一点：处理器一行较长，离左边「6100」的机型名太近
    [g4(), 0, '1999', 'Power Mac G4', 'PowerPC G4'],
    [g5(), 0, '2003', 'Power Mac G5', 'PowerPC G5 · 2.0 GHz'],
    [macpro(), 0, '2006', 'Mac Pro', 'Intel Xeon · 3.0 GHz'],
  ];
  const labels = [];
  ITEMS.forEach((it, i) => {
    plinth(g, X[i], 0, 5.4, 1.3, 6.0);
    g.add(put(glassCase(4.8, 6.0, 6.0), X[i], 1.3, 0));
    g.add(put(it[0], X[i], 1.3, it[1]));
    labels.push(L([X[i], 0, 3.0], it[2], { cls: 'year', align: 'c', dy: 14, dx: it[5] || 0 }));
    labels.push(L([X[i], 0, 3.0], it[3], { cls: 'name', align: 'c', dy: 76, dx: it[5] || 0 }));
    labels.push(L([X[i], 0, 3.0], it[4], { cls: 'small', align: 'c', dy: 118, dx: it[5] || 0 }));
  });
  return {
    cam: { pos: [1.83, 5.6, 53.8], target: [1.83, 3.3, 0], fov: 24 },   // 镜头略退并右移：最右一组的标签要落在壁纸右侧过渡带的左边，五组标签之间也才排得开
    shadow: { center: [0, 0, 0], half: 19 },
    heading: { html: '五台机器，十二年', sub: '玻璃柜按年份排开，标签写年份、机型与处理器' },
    mark: '方向 C · 展柜 · 信息最密',
    labels: labels,
  };
}

// C3 图解：三次换处理器，旧的程序由一座桥接到新的处理器上
function C3(stage) {
  const g = group(stage);
  const X = [-8.8, 0, 8.8];
  const SETS = [
    ['1994', '68000 → PowerPC 601', '模拟器', chip68k(2.2), chip('601', 2.2)],
    ['2006', 'PowerPC G5 → Intel Xeon', 'Rosetta', chip('970', 2.2), chip('xeon', 2.2)],
    ['2020', 'Intel → Apple 芯片', 'Rosetta 2', chip('xeon', 2.2), chip('m1', 2.2)],
  ];
  const labels = [];
  SETS.forEach((s, i) => {
    const x = X[i];
    plinth(g, x, 0, 7.6, 1.0, 4.0);
    g.add(put(glassCase(7.2, 4.8, 3.6), x, 1.0, 0));
    [s[3], s[4]].forEach((c, k) => {
      c.rotation.x = 1.05;
      g.add(put(c, x + (k ? 2.3 : -2.3), 1.0 + 0.95, 0.3));
    });
    const arch = M(new THREE.TorusGeometry(2.3, 0.08, 12, 48, Math.PI), std(PPC, { roughness: 0.45 }), x, 1.0 + 0.45, -0.3);
    g.add(arch);
    labels.push(L([x, 0, 2.0], s[0], { cls: 'year', align: 'c', dy: 14 }));   // 年份与换处理器一行都排在展台下方：展台上方在壁纸的深浅交界带里，白字与深蓝黑字都不够
    labels.push(L([x, 1.0 + 2.9, -0.3], s[2], { cls: 'blue', align: 'c', v: 'b' }));
    labels.push(L([x, 0, 2.0], s[1], { cls: 'name', align: 'c', dy: 76 }));
  });
  return {
    cam: { pos: [0.5, 4.5, 41.6], target: [0.5, 2.6, 0], fov: 24 },   // 镜头略退并右移：展台两端离画面边缘留出边距，最右一组的标签落在壁纸过渡带的左边
    shadow: { center: [0, 0, 0], half: 15 },
    heading: { html: '三次换处理器，同一个办法', sub: '旧程序由兼容层翻译，在新机器上继续运行', cls: 'sm' },   // 76px 时标题右端伸进了壁纸的浅色区，白字不够；60px 才整行留在深蓝里
    mark: '方向 C · 展柜 · 图解',
    labels: labels,
  };
}

export const FRAMES = { A1: A1, A2: A2, A3: A3, B1: B1, B2: B2, B3: B3, C1: C1, C2: C2, C3: C3 };
