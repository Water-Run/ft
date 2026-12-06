// 场景部件：跑道、发布会舞台、人物、展板、大屏……尺寸单位 1 = 10 厘米，机器正面朝 +Z。
// 机器与处理器的模型在 keys/models.js（关键帧页面也在用），这里只加片子自己的布景。
import * as THREE from 'three';
import { C, GHZ, Y0, yearX, loadImg, loadTex, pending } from './world.js';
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
export function slab(g, x0, x1, z0, z1, color) {
  g.add(rbox(x1 - x0, 0.1, z1 - z0, 0.04, std(color || C.stage, { roughness: 0.5 }), (x0 + x1) / 2, 0.01, (z0 + z1) / 2));
}
export function rule(g, x0, x1, z, color) {
  g.add(rbox(x1 - x0, 0.014, 0.07, 0.005, std(color || C.rule, { roughness: 0.9 }), (x0 + x1) / 2, Y0 + 0.004, z));
}
export function plinth(g, x, z, wd, hgt, dp, color) {
  g.add(rbox(wd, hgt, dp, 0.05, std(color || C.stage, { roughness: 0.55 }), x, hgt / 2, z));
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
// 应用程序方块：兼容层两侧「旧程序」与「新程序」
export function appBlock(color, s) {
  return rbox(s || 0.8, s || 0.8, s || 0.8, 0.16, std(color, { roughness: 0.35 }), 0, (s || 0.8) / 2, 0);
}
// 兼容层的拱：旧程序从拱下过去
export function arch(r, color, tube) {
  return M(new THREE.TorusGeometry(r, tube || 0.09, 12, 48, Math.PI), std(color, { roughness: 0.4 }), 0, 0, 0);
}
// Power Macintosh 7100 / 8100 一类的米色机箱（示意）：按公开的尺寸比例拼出
export function pmBox(wd, hgt, dp) {
  const g = new THREE.Group();
  const pl = std('#d9d6cd', { roughness: 0.72 }), pl2 = std('#cdc9bf', { roughness: 0.75 }), dark = std('#2a2c30', { roughness: 0.5 });
  g.add(rbox(wd, hgt, dp, 0.07, pl, 0, hgt / 2, 0));
  g.add(rbox(wd - 0.06, hgt - 0.06, 0.14, 0.05, pl2, 0, hgt / 2, dp / 2 - 0.02));
  const zf = dp / 2 + 0.052;
  g.add(rbox(wd * 0.3, 0.045, 0.02, 0.01, dark, wd * 0.24, hgt * 0.62, zf));
  g.add(rbox(wd * 0.36, 0.1, 0.02, 0.012, pl, -wd * 0.2, hgt * 0.6, zf));
  g.add(disc(0.024, std('#7bd88f', { emissive: '#3fbf5f', emissiveIntensity: 0.9 }), -wd * 0.36, hgt * 0.26, zf));
  g.add(rbox(wd - 0.3, 0.014, 0.02, 0.005, std('#b5b1a7'), 0, hgt * 0.42, zf));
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

// ── 发布会舞台（模拟）：深色后墙、大屏、台口、观众席剪影 ──
export function keynote(w, { x, z = -8, width = 64, height = 34, sw = 44, sh = 24.75, sy = 18.4, floor = 17, rows = 3 }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const wallM = std('#0f141c', { roughness: 0.9 });
  g.add(rbox(width, height, 0.8, 0.1, wallM, 0, height / 2, -0.4));
  g.add(rbox(width + 6, 0.3, floor, 0.05, std('#1b212b', { roughness: 0.5 }), 0, 0.1, floor / 2 - 0.5));
  g.add(rbox(width + 40, 0.1, 34, 0.02, std('#0c1016', { roughness: 0.9 }), 0, 0.0, floor + 16.5));
  const scr = screen(sw, sh, { cw: 768 });
  scr.mesh.position.set(0, sy, 0.09);
  g.add(rbox(sw + 0.7, sh + 0.7, 0.12, 0.04, std('#27303c', { roughness: 0.5 }), 0, sy, -0.03));
  g.add(scr.mesh);
  const am = std('#0d1117', { roughness: 0.9 });
  for (let r = 0; r < rows; r++) for (let i = -9; i <= 9; i++) {
    const ax = i * 4.3 + (r % 2) * 2.15, az = floor + 5 + r * 5.2, ay = -r * 0.45;
    const head = M(new THREE.SphereGeometry(1.15, 16, 12), am, ax, 4.3 + ay, az);
    const body = rbox(3.7, 3.3, 1.9, 0.8, am, ax, 1.7 + ay, az);
    head.castShadow = false; body.castShadow = false; head.receiveShadow = false; body.receiveShadow = false;
    g.add(head); g.add(body);
  }
  w.add(g);
  w.onFrame((t) => scr.update(t));
  return { g, scr, y: 0.25 };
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
    clip(t, dir, n, fps, o) {
      const frames = new Array(n).fill(null), ps = [];
      for (let i = 0; i < n; i++) ps.push(loadImg(dir + '/' + String(i).padStart(3, '0') + '.jpg').then((im) => { frames[i] = im; }));
      pending(Promise.all(ps).then(() => api.draw(t,
        (c, W, H) => { const k = Math.max(0, Math.min(n - 1, Math.floor((api.now - t) * fps))); if (frames[k]) fit(c, frames[k], W, H, o); },
        (tt) => Math.max(0, Math.min(n - 1, Math.floor((tt - t) * fps))))));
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

// 模拟发布会大屏上的幻灯片：深蓝底、白色标题、浅蓝副标题（自绘，不是苹果的原始幻灯片）
export function slide(a, b) {
  return (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#12305a'); gr.addColorStop(1, '#0a1830');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffffff';
    c.font = '800 ' + Math.round(H * 0.2) + 'px "Inter", "Sans SC"';
    c.fillText(a, W / 2, H * 0.44);
    c.fillStyle = '#a9c8f5';
    c.font = '500 ' + Math.round(H * 0.085) + 'px "Inter", "Sans SC"';
    c.fillText(b, W / 2, H * 0.66);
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

// ── 展板：白色边框 + 一张真实照片，立在台面上 ──
export function board(src, o = {}) {
  const hgt = o.h || 4.4, wid = hgt * (o.aspect || 1.4);
  const g = new THREE.Group();
  const fr = rbox(wid + 0.4, hgt + 0.4, 0.14, 0.05, std('#ffffff', { roughness: 0.5 }), 0, hgt / 2 + 0.7, 0);
  const mat = new THREE.MeshBasicMaterial({ color: '#dfe7ee', toneMapped: false });
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  ph.position.set(0, hgt / 2 + 0.7, 0.075);
  ph.scale.set(wid, hgt, 1);
  g.add(fr); g.add(ph);
  const leg = std('#aab2bb', { roughness: 0.4, metalness: 0.4 });
  for (const sx of [-1, 1]) g.add(rbox(0.12, 0.5, 0.6, 0.03, leg, sx * (wid / 2 - 0.25), 0.25, -0.12));
  loadTex(src).then((t) => {
    if (!t) return;
    const im = t.image, k = Math.min(wid / im.width, hgt / im.height);
    ph.scale.set(im.width * k, im.height * k, 1);
    fr.scale.x = (im.width * k + 0.4) / (wid + 0.4);
    ph.material.map = t;
    ph.material.color.set('#ffffff');
    ph.material.needsUpdate = true;
  });
  if (o.rx) g.rotation.x = o.rx;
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
    gr.addColorStop(0, '#1c63c4'); gr.addColorStop(1, '#8fcbf7');
    c.fillStyle = gr; c.fillRect(0, 0, cw, ch);
    c.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(cw * (0.2 + i * 0.22), ch * (0.8 - i * 0.06), cw * 0.34, ch * 0.07, -0.25, 0, 7); c.fill(); }
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 ' + Math.round(cw * 0.15) + 'px "Inter", "Sans SC"';
    c.fillText(title, cw / 2, ch * 0.4);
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

// ── 乔布斯（模拟形象）：黑色高领、牛仔裤、灰发灰须、圆框眼镜；身高约 17.5（1.75 米）──
// userData.armL / armR 是肩关节（绕 z 转是向外抬起），userData.head 是头（绕 y 转是左右看）
export function jobs() {
  const g = new THREE.Group();
  const black = std('#1d1f24', { roughness: 0.6, metalness: 0.05 }), jeans = std('#3f5878', { roughness: 0.8 });
  const skin = std('#e2b594', { roughness: 0.6 }), hair = std('#8d8f93', { roughness: 0.7 }), shoe = std('#2a2c30', { roughness: 0.6 });
  for (const sx of [-0.72, 0.72]) {
    g.add(M(new THREE.CylinderGeometry(0.62, 0.52, 8.2, 20), jeans, sx, 4.4, 0));
    g.add(rbox(0.95, 0.55, 1.9, 0.2, shoe, sx, 0.28, 0.35));
  }
  // 躯干：上宽下窄的椭圆截面，肩部用扁球收圆
  const torso = M(new THREE.CylinderGeometry(1.72, 1.3, 5.4, 28), black, 0, 11.1, 0);
  torso.scale.z = 0.58;
  g.add(torso);
  const sh = M(new THREE.SphereGeometry(1.72, 28, 16), black, 0, 13.8, 0);
  sh.scale.set(1, 0.42, 0.58);
  g.add(sh);
  const hip = M(new THREE.CylinderGeometry(1.32, 1.28, 0.7, 28), jeans, 0, 8.5, 0);
  hip.scale.z = 0.6;
  g.add(hip);
  g.add(M(new THREE.CylinderGeometry(0.62, 0.72, 0.9, 20), black, 0, 14.35, 0));
  const head = new THREE.Group();
  head.position.set(0, 15.85, 0);
  g.add(head);
  head.add(M(new THREE.SphereGeometry(1.2, 32, 24), skin, 0, 0, 0));
  const hr = M(new THREE.SphereGeometry(1.27, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, 0, 0.05, -0.02);
  hr.rotation.x = -0.62;
  head.add(hr);
  const bd = M(new THREE.SphereGeometry(1.25, 32, 16, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), hair, 0, -0.02, 0.02);
  bd.rotation.x = -0.22;
  head.add(bd);
  head.add(M(new THREE.SphereGeometry(0.17, 12, 10), skin, 0, -0.02, 1.2));
  const rim = std('#23262b', { roughness: 0.4, metalness: 0.3 });
  for (const sx of [-0.45, 0.45]) head.add(M(new THREE.TorusGeometry(0.3, 0.045, 8, 24), rim, sx, 0.2, 1.13));
  // 手臂：肩关节 a（绕 z 转是向外抬起）→ 肘关节 f（绕 z 转是弯曲）
  const arm = (sx) => {
    const a = new THREE.Group();
    a.position.set(sx * 1.9, 13.5, 0);
    a.rotation.z = sx * 0.1;
    a.add(M(new THREE.CylinderGeometry(0.48, 0.42, 2.7, 16), black, 0, -1.3, 0));
    const f = new THREE.Group();
    f.position.set(0, -2.6, 0);
    f.rotation.z = sx * 0.08;
    f.add(M(new THREE.CylinderGeometry(0.42, 0.36, 2.4, 16), black, 0, -1.15, 0));
    f.add(M(new THREE.SphereGeometry(0.46, 16, 12), skin, 0, -2.6, 0));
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
