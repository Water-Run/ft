// 三维世界。画面只由 t 决定；每帧在曝光时间内取 N 个子样累积，子样之间抖动像素位置、光源位置、镜头孔径与时刻，
// 所以抗锯齿、软阴影、天光遮蔽、景深、运动模糊和地面的模糊倒影都来自同一次累积，不用贴图假造。
// 1 单位 = 10 厘米，地面是 y = 0。各段的布景放在同一个世界里不同的位置，镜头在它们之间走。
const SC = new THREE.Scene(), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COLOR = (c) => new THREE.Color(c);
const Q = new URLSearchParams(location.search), WORLD = { n: +(Q.get('n') || window.RENDER_N || 16), shutter: 1 / 60, mvp: { value: new THREE.Matrix4() }, scale: +(Q.get('rs') || 1) };
const NAVY = 0x000080, INK = 0x161922, AMBER = 0xff9e1b;
const ease3 = { io, out: (k) => 1 - Math.pow(1 - clamp(k), 4), back: (k) => { k = clamp(k); return 1 - Math.pow(1 - k, 3) * Math.cos(k * 5.2) * (1 - k * 0.15); } };
const prog = (t, t0, d = 0.6) => clamp((t - t0) / d);

// 漫反射的天光由累积的带影光源给出，环境贴图只管高光：去掉它的漫反射那一项，否则阴影会被填平
THREE.ShaderChunk.lights_fragment_maps = THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, '');

let R = null, CAM = null, KEY = null, SKY = null, ACC = null, RT = null, MIR = null, FS = null, FLOOR = null, MCAM = null;
let RANGE = [-1e9, 1e9]; // 正在搭的这一段的起止：段外不求值，录像也不解码
const ANIM = [], anim = (fn) => ANIM.push([RANGE, fn]);   // 随子样时刻求值：物体的位置、镜头。只许依赖 t
const SLOW = [], slow = (fn) => SLOW.push([RANGE, fn]);   // 每帧一次：屏幕贴图、贴图换字
const run = (list, t) => { for (const [r, fn] of list) if (t >= r[0] && t < r[1]) fn(t); };
const LOOK = []; // 布光与底色的关键帧：[时刻, { bg, key, sky, floor }, 秒]
const mood = (t, o, d = 1.2) => LOOK.push([t, o, d]);
const MOOD0 = { bg: [0.79, 0.825, 0.885], key: 2.35, sky: 1.75, dir: [-5, 8, 9], size: 2.6, refl: 1, floor: [0.776, 0.807, 0.871] };
// 两套布光：DAY 是 yaca 界面的浅灰白，NIGHT 是标志的深蓝
const DAY = { bg: [0.79, 0.825, 0.885], floor: [0.776, 0.807, 0.871], key: 2.35, sky: 1.75, refl: 1 }, NIGHT = { bg: [0.012, 0.014, 0.085], floor: [0.02, 0.023, 0.12], key: 2.5, sky: 1.0, refl: 1.5 };
const moodAt = (t) => { let m = { ...MOOD0 }; for (const [a, o, d] of LOOK) { if (t <= a) break; const k = io((t - a) / d); for (const q in o) m[q] = Array.isArray(o[q]) ? m[q].map((v, i) => lerp(v, o[q][i], k)) : lerp(m[q], o[q], k); } return m; };

// ── 镜头 ──：cam(时刻, 位置, 看向, { d 走多久, fov, drift 停留时每秒绕看点转多少弧度, f 光圈, focus })。停留时不推拉，只朝一个方向极慢地横移
const CAMS = [];
const cam = (t, pos, look, o = {}) => CAMS.push({ t, pos: V3(...pos), look: V3(...look), d: 1.5, fov: 28, drift: 0.006, f: 0, lift: 0, ...o });
const swing = (p, l, a) => { const v = p.clone().sub(l); return v.applyAxisAngle(V3(0, 1, 0), a).add(l); };
function camAt(t) {
  let c = null, i = 0;
  for (; i < CAMS.length && t >= CAMS[i].t; i++) {
    const n = CAMS[i], stop = i + 1 < CAMS.length ? Math.min(t, CAMS[i + 1].t) : t, rest = Math.max(0, stop - n.t - n.d * 0.55);
    const goal = { pos: swing(n.pos, n.look, n.drift * rest), look: n.look, fov: n.fov, f: n.f, focus: n.focus };
    if (!c || n.cut) { c = goal; continue; }
    const k = io((stop - n.t) / n.d); if (k >= 1) { c = goal; continue; }
    // 看点走直线，机位绕看点走弧线、距离按比例变：大幅移动时不会穿过物体，也没有忽快忽慢
    const look = c.look.clone().lerp(goal.look, k), a = c.pos.clone().sub(c.look), b = goal.pos.clone().sub(goal.look), ra = a.length(), rb = b.length(), q = new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()), s = new THREE.Quaternion().slerp(q, k);
    const gap = goal.look.x - c.look.x, far = Math.min(c.look.distanceTo(goal.look), 40); // 布景之间隔着几百个单位的空地：只走出画一屏、入画一屏，中间折叠掉
    if (Math.abs(gap) > 45) { const sg = Math.sign(gap), wide = (d, fov) => d * Math.tan(fov * Math.PI / 360) * 3.56 * 1.04; look.x = k < 0.5 ? c.look.x + sg * wide(ra, c.fov) * 2 * k : goal.look.x - sg * wide(rb, goal.fov) * 2 * (1 - k); }
    const r = ra * Math.pow(rb / ra, k) + Math.sin(Math.PI * k) * Math.min(far * 0.16, 6), pos = a.normalize().applyQuaternion(s).multiplyScalar(r).add(look);
    c = { pos, look, fov: lerp(c.fov, goal.fov, k), f: lerp(c.f, goal.f, k), focus: goal.focus || null };
  }
  return c || { pos: V3(0, 4, 20), look: V3(0, 1, 0), fov: 28, f: 0 };
}

// ── 材质与贴图 ──
const TEX = {}, NOISE = () => TEX.noise || (TEX.noise = (() => { const r = seeded(11), c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256); for (let i = 0; i < im.data.length; i += 4) { const v = 118 + r() * 20 | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })());
const MATS = {};
const M = (color, rough = 0.5, metal = 0, o = {}) => { const k = JSON.stringify([color, rough, metal, Object.keys(o).length ? o : 0]); if (MATS[k]) return MATS[k]; const { grain, ...p } = o, m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...p }); if (grain) { m.bumpMap = NOISE(); m.bumpScale = grain; } return (MATS[k] = m); };
const mt = { black: () => M(0x1a1c20, 0.46, 0, { grain: 0.5 }), dark: () => M(0x0c0d10, 0.22, 0, { clearcoat: 0.5 }), steel: () => M(0xa9afb8, 0.34, 0.9), alu: () => M(0xc9ced6, 0.28, 0.95), white: () => M(0xf4f6fa, 0.38, 0, { clearcoat: 0.25, clearcoatRoughness: 0.25 }), beige: () => M(0xcfc8b2, 0.55, 0, { grain: 0.5 }), beige2: () => M(0xb9b199, 0.6), navy: () => M(0x0a0a78, 0.3, 0, { clearcoat: 0.6, clearcoatRoughness: 0.12 }), gold: () => M(0xd9a441, 0.26, 1), rubber: () => M(0x26282c, 0.8), glass: () => M(0x050608, 0.08, 0, { clearcoat: 1, clearcoatRoughness: 0.03 }) };
const glow = (color, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: COLOR(color).multiplyScalar(k) }); return m; };

// ── 几何小工具 ──
const add = (o, p, at, rot) => { if (at) o.position.set(...at); if (rot) o.rotation.set(...rot); (p || SC).add(o); return o; };
const group = (p, at, rot) => add(new THREE.Group(), p, at, rot);
const shade = (m) => { m.castShadow = m.receiveShadow = true; return m; };
const rbox = (p, [w, h2, d], mat, at, r = 0.03, rot) => shade(add(new THREE.Mesh(r > 0 ? new THREE.RoundedBoxGeometry(w, h2, d, 4, Math.min(r, w / 2.01, h2 / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h2, d), mat), p, at, rot));
const cyl = (p, r, len, mat, at, rot, r2, seg = 48) => shade(add(new THREE.Mesh(new THREE.CylinderGeometry(r, r2 == null ? r : r2, len, seg), mat), p, at, rot));
const rshape = (w, h2, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h2 / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h2 - r); s.absarc(x + w - r, y + h2 - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h2); s.absarc(x + r, y + h2 - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
// 正面是圆角矩形、向后拉出厚度并倒角的板；hole 在中间开一个矩形口
const slab = (p, [w, h2, d], mat, at, r = 0.1, bevel = 0.02, hole, rot) => { const s = rshape(w - bevel * 2, h2 - bevel * 2, Math.max(0.001, r - bevel)); if (hole) { const [hw, hh, hx = 0, hy = 0] = hole, q = new THREE.Path(); q.moveTo(hx - hw / 2, hy - hh / 2); q.lineTo(hx - hw / 2, hy + hh / 2); q.lineTo(hx + hw / 2, hy + hh / 2); q.lineTo(hx + hw / 2, hy - hh / 2); s.holes.push(q); } const g = new THREE.ExtrudeGeometry(s, { depth: d - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 12 }); g.translate(0, 0, -(d - bevel * 2) / 2); return shade(add(new THREE.Mesh(g, mat), p, at, rot)); };
// 沿 z 放样：每个截面 [z, 宽, 高, 圆角, 中心y]，CRT 的后壳、鼠标这类收口的形体用它
const loft = (p, secs, mat, at, rot) => { const n = 48, pos = [], idx = []; const ring = ([z, w, h2, r, cy = 0]) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / Math.max(2, 2 + (1 - r) * 8); pos.push(Math.sign(c) * Math.pow(Math.abs(c), e) * w / 2, cy + Math.sign(s) * Math.pow(Math.abs(s), e) * h2 / 2, z); } }; secs.forEach(ring); for (let k = 0; k < secs.length - 1; k++) for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); } for (const [k, flip] of [[0, 1], [secs.length - 1, 0]]) { const c = pos.length / 3; pos.push(0, secs[k][4] || 0, secs[k][0]); for (let i = 0; i < n; i++) { const a = k * n + i, b = k * n + (i + 1) % n; flip ? idx.push(c, b, a) : idx.push(c, a, b); } } const up = secs[0][0] < secs[secs.length - 1][0]; if (!up) for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return shade(add(new THREE.Mesh(g, mat), p, at, rot)); };
const cable = (p, pts, r, mat) => { const c = new THREE.CatmullRomCurve3(pts.map((q) => V3(...q)), false, 'centripetal'), m = shade(add(new THREE.Mesh(new THREE.TubeGeometry(c, 160, r, 12), mat), p)); m.curve = c; m.grow = (k) => m.geometry.setDrawRange(0, Math.floor(160 * clamp(k)) * 12 * 6); return m; };

// ── 画布贴图：标志、文字 ──
const IMG = {}, image = (src) => IMG[src] || (IMG[src] = (() => { const i = new Image(); i.src = src; wait(i.decode()); return i; })());
const READY = [], ready = (fn) => READY.push(fn); // 图和字体就绪以后才画的贴图
wait((async () => { await new Promise((r) => { window.DRAW_READY = r; }); await document.fonts.ready; await Promise.all(Object.values(IMG).map((i) => i.decode().catch(() => console.warn('图没有载入', i.src)))); for (const fn of READY) fn(); })()); // 全部场景建好后由 config.after() 调 DRAW_READY
const mapOf = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
// 一张画在画布上的面。draw(g, 宽, 高) 在资源就绪后执行；lit 时受光，否则原色
function card(p, w, h2, draw, at, o = {}) {
  const px_ = o.px || 256, c = document.createElement('canvas'); c.width = Math.round(w * px_); c.height = Math.round(h2 * px_); const g = c.getContext('2d'), t = mapOf(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h2), o.lit === false ? new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }) : new THREE.MeshPhysicalMaterial({ map: t, transparent: true, depthWrite: false, roughness: o.rough || 0.45 })); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -2; m.material.polygonOffsetUnits = -2; m.receiveShadow = o.lit !== false; add(m, p, at, o.rot); m.canvas = c;
  m.redraw = (fn) => { g.clearRect(0, 0, c.width, c.height); g.save(); g.scale(px_, px_); fn(g, w, h2); g.restore(); t.needsUpdate = true; }; if (draw) ready(() => m.redraw(draw)); return m;
}
// 在 (x, y, w, h) 里按比例放一张图，不改形
const fit = (g, im, x, y, w, h2) => { const a = (im.naturalWidth || 1) / (im.naturalHeight || 1), k = Math.min(w / a, h2), dw = k * a; g.drawImage(im, x + (w - dw) / 2, y + (h2 - k) / 2, dw, k); };
const brand = (n) => `img/brand/${n}${n === 'openssh' ? '.gif' : '.svg'}`;
const logoCard = (p, src, w, h2, at, o = {}) => { const im = image(src); return card(p, w, h2, (g) => fit(g, im, 0, 0, w, h2), at, { px: 420, ...o }); };
const FONT = '"Sans SC"';
// 立在世界里的字：style 里 size 是字高（单位同世界）
function word(p, text, size, at, o = {}) {
  const c = document.createElement('canvas').getContext('2d'), fam = o.mono ? '"Mono","Sans SC"' : '"Inter","Sans SC"', wt = o.weight || 700, lines = String(text).split('\n'), lh = size * (o.lh || 1.3);
  const wide = Math.max(...lines.map((l) => [...l].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e7f ? 1 : 0.66), 0))) * size + size * 0.4, tall = lh * lines.length + size * 0.1;
  const m = card(p, wide, tall, (g, w, h2) => { g.fillStyle = o.color || '#161922'; g.font = `${wt} ${size}px ${fam}`; g.textBaseline = 'middle'; g.textAlign = o.align || 'center'; const x = o.align === 'left' ? 0 : o.align === 'right' ? w : w / 2; lines.forEach((l, i) => g.fillText(l, x, lh * (i + 0.5) + size * 0.05)); }, at, { px: Math.min(420, 120 / size), lit: o.lit == null ? false : o.lit, rot: o.rot });
  if (o.align === 'left') m.geometry.translate(wide / 2, 0, 0); if (o.align === 'right') m.geometry.translate(-wide / 2, 0, 0); m.wide = wide; return m;
}
const fade = (o, fn) => { const ms = []; o.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.transparent = true; ms.push([q.material, q.material.opacity, q]); } }); anim((t) => { const a = clamp(fn(t)); for (const [m, b, q] of ms) { m.opacity = b * a; q.castShadow = a > 0.5 && !q.noShadow; } o.visible = a > 0.002; }); return o; };

// ── 屏幕：把真机录像放进世界 ──
// s = new Screen(); s.show(t0, { reel, play: [[t, ms]…], pointer: false | fn, paint: fn(g, t) })；s.mat 是会发光、带玻璃反光的屏幕材质
class Screen {
  constructor(name) {
    this.cv = document.createElement('canvas'); [this.cv.width, this.cv.height] = SCR; this.g = this.cv.getContext('2d'); this.off = document.createElement('canvas'); [this.off.width, this.off.height] = SCR; this.og = this.off.getContext('2d'); this.list = []; this.last = -1; this.name = ''; this.shown = '';
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 16; this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.mat = this.material(0.16); slow((t) => this.update(t));
  }
  material(rough = 0.16, spec = 1) {
    const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: rough, metalness: 0, emissive: 0xffffff, emissiveMap: this.tex, specularIntensity: spec });
    // 放大时保持字的边缘清楚：像素中心附近取整，交界处只留一个画面像素宽的过渡
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `vec2 sz = vec2(${SCR[0]}.0, ${SCR[1]}.0), q = vEmissiveMapUv * sz, fw = max(fwidth(q), vec2(1e-5)); vec2 f = fract(q - 0.5), b = floor(q - 0.5) + 0.5; vec2 k = clamp((f - 0.5) / min(fw * 1.25, vec2(1.0)) + 0.5, 0.0, 1.0); vec2 u = (max(fw.x, fw.y) < 1.0) ? (b + k) / sz : vEmissiveMapUv; vec4 emissiveColor = textureGrad(emissiveMap, u, dFdx(vEmissiveMapUv), dFdy(vEmissiveMapUv)); totalEmissiveRadiance *= emissiveColor.rgb;`); };
    return m;
  }
  show(t0, o) { const s = { t0, play: [[t0, 0]], ...o }; if (s.reel) s.R = reel(s.reel); if (s.over) { const im = image(s.over.src); s.over.img = im; } this.list.push(s); this.list.sort((a, b) => a.t0 - b.t0); return this; }
  update(t) {
    let s = null; for (const q of this.list) if (t >= q.t0) s = q; if (!s) s = this.list[0]; if (!s) return; const g = this.g;
    if (s.paint) { const k = s.key ? s.key(t) : t.toFixed(4); if (this.shown === 'p' + s.t0 + k) return; this.shown = 'p' + s.t0 + k; g.save(); s.paint(g, t); g.restore(); this.tex.needsUpdate = true; return; }
    if (!s.R) { if (this.shown !== 'off') { g.fillStyle = '#020203'; g.fillRect(0, 0, ...SCR); this.shown = 'off'; this.tex.needsUpdate = true; } return; }
    const ms = msAt(s.play, t), F_ = s.R.frames; let n = 0, hi = F_.length - 1; while (n < hi) { const m = (n + hi + 1) >> 1; if (F_[m].at <= ms) n = m; else hi = m - 1; }
    if (this.name !== s.reel || n < this.last) { this.name = s.reel; this.last = -1; }
    if (n !== this.last) { let i = this.last + 1; for (const k of s.R.keys) if (k <= n && k > i) i = k; for (; i <= n; i++) this.og.putImageData(pixels(F_[i]), F_[i].x, F_[i].y); this.last = n; this.shown = ''; }
    const p = s.pointer === false ? null : typeof s.pointer === 'function' ? s.pointer(t) : pointerAt(s.R, ms), up = s.over && t >= s.over.t0, key = n + (p ? p.slice(0, 2).map(Math.round).join() : '-') + (up ? '+' : '') + (s.post ? t.toFixed(3) : '');
    if (key !== this.shown) { g.drawImage(this.off, 0, 0); if (up) g.drawImage(s.over.img, s.over.x, s.over.y); if (s.post) { g.save(); s.post(g, t); g.restore(); } if (p && p[2]) { const [sx, sy, sw, sh] = p[2]; g.globalAlpha = 0.7; g.drawImage(this.off, sx, sy, sw, sh, p[0] - 14, p[1] + 8, sw, sh); g.globalAlpha = 1; } if (p && ARROW) g.drawImage(ARROW, Math.round(p[0]), Math.round(p[1])); this.shown = key; this.tex.needsUpdate = true; }
  }
  // 录像里的一块矩形（像素）做成一块有厚度的板：宽 w，正面是活的录像
  panel(p, [l, t, r, b], w, at, o = {}) {
    const h2 = w * (b - t) / (r - l), e = group(p, at, o.rot), th = o.th || 0.06; rbox(e, [w + (o.rim || 0.05), h2 + (o.rim || 0.05), th], o.back || M(0xe9edf5, 0.4, 0, { clearcoat: 0.2 }), [0, 0, -th / 2 - 0.002], 0.02);
    const g = new THREE.PlaneGeometry(w, h2), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, lerp(l, r, uv.getX(i)) / SCR[0], 1 - lerp(b, t, uv.getY(i)) / SCR[1]); const m = add(new THREE.Mesh(g, this.flat || (this.flat = this.material(0.4, 0.35))), e, [0, 0, 0.002]); e.face = m; e.size = [w, h2]; e.at = (x, y) => m.localToWorld(V3(((x - l) / (r - l) - 0.5) * w, (0.5 - (y - t) / (b - t)) * h2, 0)); return e;
  }
}

// ── 标注：钉在世界里一点的说明牌，随镜头走 ──
const NOTES = [];
// at：世界坐标 / 物体 / 返回 Vector3 的函数；dx, dy：牌子左上角相对该点的像素偏移；cls 见 style.css；line: false 不画引线
function note(at, html, t0, t1, o = {}) { const root = document.getElementById('notes'), e = h('div', 'nt ' + (o.cls || ''), root, html), ln = o.line === false ? null : svg('path', { fill: 'none', stroke: o.cls && o.cls.includes('amber') ? '#ff9e1b' : '#000080', 'stroke-width': 3 }, document.getElementById('lines')), dot = ln ? svg('circle', { r: 6, fill: '#000080' }, document.getElementById('lines')) : null; NOTES.push({ at, e, ln, dot, t0, t1, dx: 80, dy: -80, ...o }); if (o.sfx !== false) sfx('tick', t0, { g: 0.3 }); return e; }
const worldOf = (at) => typeof at === 'function' ? at() : at.isObject3D ? at.getWorldPosition(V3()) : V3(...at);
function drawNotes(t) {
  for (const n of NOTES) {
    let a = clamp((t - n.t0) / 0.28) * (1 - clamp((t - n.t1) / 0.22)), on = a > 0.002; n.e.style.visibility = on ? 'visible' : 'hidden'; if (n.ln) n.ln.style.visibility = n.dot.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
    let x, y; if (n.fixed) [x, y] = n.fixed; else { const p = worldOf(n.at).project(CAM); x = (p.x + 1) * 960; y = (1 - p.y) * 540; const off = clamp(1 - Math.max(-x - 20, x - 1940) / 140); if (off < 1) n.e.style.opacity = 0; a *= off; }
    const w = n.e.offsetWidth, hh = n.e.offsetHeight, k = ease3.out((t - n.t0) / 0.5); let lx = n.fixed ? x : x + n.dx - (n.anchor === 'r' ? w : n.anchor === 'c' ? w / 2 : 0), ly = n.fixed ? y : y + n.dy; lx = Math.max(60, Math.min(1860 - w, lx)); ly = Math.max(40, Math.min(930 - hh, ly));
    css(n.e, { left: lx.toFixed(2) + 'px', top: (ly + (1 - k) * 16).toFixed(2) + 'px', opacity: a.toFixed(3) });
    if (n.ln && !n.fixed) { const ex = lx > x ? lx : lx + w < x ? lx + w : Math.max(lx, Math.min(lx + w, x)), ey = ly + hh < y ? ly + hh : ly > y ? ly : ly + hh / 2, g = clamp((t - n.t0) / 0.3); n.ln.setAttribute('d', `M${x.toFixed(1)},${y.toFixed(1)}L${lerp(x, ex, g).toFixed(1)},${lerp(y, ey, g).toFixed(1)}`); n.ln.style.opacity = n.dot.style.opacity = a.toFixed(3); n.dot.setAttribute('cx', x.toFixed(1)); n.dot.setAttribute('cy', y.toFixed(1)); }
  }
}

// ── 渲染器 ──
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
function buildWorld() {
  const canvas = document.createElement('canvas'); canvas.id = 'gl'; canvas.dataset.name = '三维世界'; document.getElementById('bg').appendChild(canvas);
  R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); R.setPixelRatio(1); const W = Math.round(1920 * WORLD.scale), H = Math.round(1080 * WORLD.scale); R.setSize(W, H, false); R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.autoClear = true; R.info.autoReset = false;
  const opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true }; RT = new THREE.WebGLRenderTarget(W, H, { ...opt, samples: 0 }); MIR = new THREE.WebGLRenderTarget(W >> 1, H >> 1, opt); ACC = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false }); R.getContext().getExtension('EXT_float_blend');
  // 高光用的摄影棚：几块柔光板
  const es = new THREE.Scene(), pane = (w, h2, at, k, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h2), new THREE.MeshBasicMaterial({ color: COLOR(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...at); m.lookAt(0, 0, 0); es.add(m); }; es.add(new THREE.Mesh(new THREE.SphereGeometry(40, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ float y = normalize(p).y; vec3 c = mix(vec3(.34,.36,.4), vec3(.62,.68,.78), smoothstep(-.1, .8, y)); gl_FragColor = vec4(c * .75, 1.); }' })));
  pane(16, 9, [0, 24, 6], 5); pane(7, 20, [-24, 9, 8], 4.2, 0xfff4e6); pane(5, 18, [24, 8, 2], 2.4, 0xe4eeff); pane(22, 3, [0, 10, -26], 2.2); const pm = new THREE.PMREMGenerator(R); SC.environment = pm.fromScene(es, 0.01).texture;
  KEY = new THREE.DirectionalLight(0xfffaf2, 1); SKY = new THREE.DirectionalLight(0xffffff, 1); for (const l of [KEY, SKY]) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012; SC.add(l, l.target); }
  CAM = new THREE.PerspectiveCamera(28, 16 / 9, 0.1, 400); MCAM = new THREE.PerspectiveCamera(); SC.fog = new THREE.Fog(0xffffff, 60, 150); SC.background = COLOR(0xffffff);
  // 地面：白色漫反射，加一层由镜像相机画出的模糊倒影
  const fm = new THREE.MeshPhysicalMaterial({ color: 0xe4e8f0, roughness: 0.62, specularIntensity: 0.25 }); fm.onBeforeCompile = (s) => { s.uniforms.mir = { value: MIR.texture }; s.uniforms.amt = WORLD.refl = { value: 1 }; s.uniforms.mvp = WORLD.mvp; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp_;').replace('#include <fog_vertex>', '#include <fog_vertex>\nwp_ = (modelMatrix * vec4(transformed, 1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mir; uniform mat4 mvp; uniform float amt; varying vec3 wp_;').replace('#include <opaque_fragment>', `vec3 rv = normalize(vViewPosition); float fr = pow(1. - clamp(dot(normalize(normal), rv), 0., 1.), 3.); vec4 mc = mvp * vec4(wp_, 1.); vec2 su = mc.xy / mc.w * .5 + .5; outgoingLight = mix(outgoingLight, min(texture2D(mir, su).rgb, vec3(2.)), (.07 + .5 * fr) * amt);\n#include <opaque_fragment>`); };
  FLOOR = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), fm); FLOOR.rotation.x = -Math.PI / 2; FLOOR.receiveShadow = true; SC.add(FLOOR);
  const quad = new THREE.PlaneGeometry(2, 2), vs = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const addm = new THREE.ShaderMaterial({ uniforms: { a: { value: RT.texture }, w: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a; uniform float w; varying vec2 u; void main(){ gl_FragColor = vec4(min(texture2D(a, u).rgb, vec3(6.)) * w, 1.); }', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false });
  // 收尾：高光软收，暗角极轻，转 sRGB，加一点抖动防止渐变断层
  const outm = new THREE.ShaderMaterial({ uniforms: { a: { value: ACC.texture }, s: { value: 0 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a; uniform float s; varying vec2 u; float rn(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + s) * 43758.5453); } void main(){ vec3 c = texture2D(a, u).rgb; vec2 d = u - .5; c *= 1. - .22 * smoothstep(.25, .85, length(d * vec2(1.1, 1.))); float p = max(c.r, max(c.g, c.b)); if (p > .88) { float q = 1. - .0144 / (.12 + p - .88); c *= q / p; } c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c)); gl_FragColor = vec4(c + (rn(gl_FragCoord.xy) - .5) / 255., 1.); }', depthTest: false, depthWrite: false });
  const q1 = new THREE.Scene(), q2 = new THREE.Scene(); const m1 = new THREE.Mesh(quad, addm), m2 = new THREE.Mesh(quad, outm); m1.frustumCulled = m2.frustumCulled = false; q1.add(m1); q2.add(m2); FS = { q1, q2, oc, addm, outm };
}
function setCam(c, lx, ly) {
  CAM.fov = c.fov; CAM.position.copy(c.pos); CAM.up.set(0, 1, 0); CAM.lookAt(c.look); CAM.updateMatrixWorld();
  if (c.f > 0 && (lx || ly)) { const fo = c.focus ? V3(...c.focus) : c.look, x = V3().setFromMatrixColumn(CAM.matrixWorld, 0), y = V3().setFromMatrixColumn(CAM.matrixWorld, 1), fwd = V3().setFromMatrixColumn(CAM.matrixWorld, 2).negate(), dist = fo.clone().sub(c.pos).dot(fwd); const at = c.pos.clone().addScaledVector(x, lx * c.f).addScaledVector(y, ly * c.f), aim = c.pos.clone().addScaledVector(fwd, dist); CAM.position.copy(at); CAM.lookAt(aim); }
}
function renderWorld(t) {
  const N = WORLD.n, m = moodAt(t), W = ACC.width, H = ACC.height; run(ANIM, t); run(SLOW, t); // 先求出这一刻谁在画面里，再换贴图：反过来就会读到上一帧的状态
  const bg = COLOR().setRGB(...m.bg); SC.background.copy(bg); SC.fog.color.copy(bg); FLOOR.material.color.setRGB(...m.floor); if (WORLD.refl) WORLD.refl.value = m.refl;
  R.setRenderTarget(ACC); R.setClearColor(0x000000, 0); R.clear(); R.autoClear = false; const c0 = camAt(t), span_ = m.span || Math.max(4, Math.min(40, c0.pos.distanceTo(c0.look) * Math.tan(c0.fov * Math.PI / 360) * 2.6));
  for (let i = 0; i < N; i++) {
    const j = i + 1, a = halton(j, 2), b = halton(j, 3), d = halton(j, 5), e = halton(j, 7), g = halton(j, 11), q = halton(j, 13), ti = t + ((i + 0.5) / N - 0.5) * WORLD.shutter;
    run(ANIM, ti); const c = camAt(ti); FLOOR.position.x = c.look.x; FLOOR.updateMatrixWorld(); /* 地面跟着镜头走，多远的布景都有影子和倒影 */ CAM.clearViewOffset(); const lr = Math.sqrt(d), la = e * TAU_; setCam(c, lr * Math.cos(la), lr * Math.sin(la)); CAM.setViewOffset(W, H, a - 0.5, b - 0.5, W, H); CAM.updateProjectionMatrix(); CAM.updateMatrixWorld();
    // 主光是一块面光，天光按余弦分布取方向
    const L0 = V3(...m.dir).normalize(), T_ = c.look, far = 60, put = (l, v) => { l.target.position.copy(T_); l.position.copy(T_).addScaledVector(v, far / 2); const s = l.shadow.camera; s.left = s.bottom = -span_; s.right = s.top = span_; s.near = 0.1; s.far = far; s.updateProjectionMatrix(); l.target.updateMatrixWorld(); l.updateMatrixWorld(); };
    const kr = Math.sqrt(g) * m.size * 0.1, ka = q * TAU_; put(KEY, L0.clone().add(V3(kr * Math.cos(ka), 0, kr * Math.sin(ka))).normalize()); const r1 = halton(j, 17), r2 = halton(j, 19), sr = Math.sqrt(r1) * 0.985, sa = r2 * TAU_, up = Math.sqrt(1 - sr * sr); put(SKY, V3(sr * Math.cos(sa), up, sr * Math.sin(sa) + 0.55).normalize()); // 天光略偏向镜头一侧，竖直的面不至于发灰
    KEY.intensity = m.key; SKY.intensity = m.sky * Math.min(1 / up, 2.2); SC.environmentIntensity = m.env == null ? 0.9 : m.env;
    if (m.refl > 0.01) { // 倒影：把相机翻到地面以下，再加一点随机倾斜，累积起来就是磨砂
      const n = V3((halton(j, 23) - 0.5) * 0.03, 1, (halton(j, 29) - 0.5) * 0.03).normalize(), flip = (v) => v.clone().addScaledVector(n, -2 * v.dot(n)), eye = CAM.position.clone(), fw = V3().setFromMatrixColumn(CAM.matrixWorld, 2).negate(), up_ = V3().setFromMatrixColumn(CAM.matrixWorld, 1);
      const pv = V3(c.look.x, 0, c.look.z), fp = (v) => flip(v.clone().sub(pv)).add(pv); MCAM.position.copy(fp(eye)); MCAM.up.copy(flip(up_)); MCAM.lookAt(fp(eye.clone().add(fw))); MCAM.projectionMatrix.copy(CAM.projectionMatrix); MCAM.projectionMatrixInverse.copy(CAM.projectionMatrixInverse); MCAM.updateMatrixWorld(true); MCAM.matrixWorldInverse.copy(MCAM.matrixWorld).invert(); WORLD.mvp.value.multiplyMatrices(MCAM.projectionMatrix, MCAM.matrixWorldInverse);
      FLOOR.visible = false; R.setRenderTarget(MIR); R.clear(); R.shadowMap.needsUpdate = true; R.render(SC, MCAM); FLOOR.visible = true;
    } else R.shadowMap.needsUpdate = true;
    R.setRenderTarget(RT); R.clear(); R.render(SC, CAM); FS.addm.uniforms.w.value = 1 / N; R.setRenderTarget(ACC); R.render(FS.q1, FS.oc);
  }
  FS.outm.uniforms.s.value = (t * 17.3) % 6; R.setRenderTarget(null); R.render(FS.q2, FS.oc); R.autoClear = true; CAM.clearViewOffset(); run(ANIM, t); setCam(c0, 0, 0); CAM.updateProjectionMatrix(); CAM.updateMatrixWorld(); CAM.matrixWorldInverse.copy(CAM.matrixWorld).invert(); SC.updateMatrixWorld(); drawNotes(t);
}
const TAU_ = Math.PI * 2;
