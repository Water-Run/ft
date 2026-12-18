// 三维世界：全片共用一个 WebGL 渲染器，每章一个 THREE.Scene（world3d）。
// 画面只由 t 决定：镜头、物体姿态与透明度都是「关键帧轨道」的纯函数，任意时刻直接算出，不依赖播放历史；
// 轨道不用 GSAP（补间库在倒退 seek 时对同一属性的多条 fromTo 链不保证回到同一个值），这里自己算。
// 标签是 DOM 元素：外层 .pin 每帧按三维锚点的投影定位，内层 .tag 的出入场交给 GSAP 时间线。
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';

export const W = 1920, H = 1080;
export const GHZ = 3.2;                      // 1 GHz = 3.2 个单位高（1 单位 = 10 厘米）
export const TOP = 3 * GHZ;                  // 3 GHz 顶面的高度
export const Y0 = 0.06;                      // 跑道台面的上表面
export const yearX = (y) => (y - 1994) * 5;  // 年份 → 跑道上的 x

const cssv = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const C = {
  ppc: cssv('--ppc'), ppcDeep: cssv('--ppc-deep'), ppcInk: cssv('--ppc-ink'),
  alu: cssv('--alu'), hot: cssv('--hot'), hotInk: cssv('--hot-ink'),
  stage: cssv('--stage'), rule: cssv('--rule'), ink: cssv('--ink'), on: cssv('--on'),
};

// 缓动：全部是 [0,1] → [0,1] 的纯函数
export const EASE = {
  none: (k) => k,
  out2: (k) => 1 - (1 - k) * (1 - k),
  out3: (k) => 1 - Math.pow(1 - k, 3),
  out5: (k) => 1 - Math.pow(1 - k, 5),
  in2: (k) => k * k,
  in3: (k) => k * k * k,
  io2: (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
  io3: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  back: (k) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
};

// 音效登记：同一时刻不叠两个以上的音效，相邻至少错开 0.08 秒（docs/guides/sound.md）；撞在一起时把后登记的往后挪
const CUE_T = [];
export function cue(name, t, g = 1, p = 0) {
  let tt = +t;
  for (let i = 0; i < 8; i++) { const hit = CUE_T.find((x) => Math.abs(x - tt) < 0.08); if (hit == null) break; tt = hit + 0.09; }
  CUE_T.push(tt);
  sfx(name, tt, { g, p });
}

// ── 关键帧轨道 ──
// 每个对象的每个属性是一条按时间排好的线段表：{ t, d, ease, from, to }。from 总是显式的（上一段的终点，
// 或者上一段在本段开始时刻的值），所以任意时刻的值只取决于 t。
const ANIM = [];
const TR = new WeakMap();

// 整体不透明度：每个对象的 userData.a。网格的实际不透明度 = 原材质的不透明度 × 它和所有祖先的 a 之积，
// 所以嵌套的整体淡入淡出（一组压暗、组里的某一件再单独淡出）互相相乘，不会互相覆盖。
// 网格第一次落在某个带 a 的对象之下时，克隆一份自己的材质（记下原来的不透明度）；这一步推迟到第一帧，
// 所以「先登记淡入、后往组里放子件」也成立。
const ALPHA_OBJ = [], ALPHA_MESH = new Set();
function prepAlpha(o) {
  if (o.userData._am) return;
  o.userData._am = true;
  o.traverse((m) => {
    if (!m.isMesh) return;
    if (!m.userData._own) {
      const src = m.material, c = src.clone();
      c.userData = { o0: src.opacity, t0: src.transparent };
      m.material = c;
      m.userData._own = true;
    }
    ALPHA_MESH.add(m);
  });
}
function applyAlphaAll() {
  for (const o of ALPHA_OBJ) prepAlpha(o);
  for (const m of ALPHA_MESH) {
    let a = 1;
    for (let n = m; n; n = n.parent) if (n.userData.a != null) a *= n.userData.a;
    m.visible = a > 0.003;
    const mt = m.material;
    mt.opacity = mt.userData.o0 * a;
    const tr = mt.userData.t0 || a < 0.997;
    // three.js 把「不透明」编进了着色器程序（#define OPAQUE，强制 alpha=1）：只改 transparent 不触发程序更新，
    // 材质第一次编译时的状态会一直沿用，淡入淡出就不生效，画面还取决于渲染历史。切换时必须让材质更新。
    if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; }
  }
}

const getP = (o, k) => {
  switch (k) {
    case 'x': return o.position.x;
    case 'y': return o.position.y;
    case 'z': return o.position.z;
    case 'rx': return o.rotation.x;
    case 'ry': return o.rotation.y;
    case 'rz': return o.rotation.z;
    case 's': case 'sx': return o.scale.x;
    case 'sy': return o.scale.y;
    case 'sz': return o.scale.z;
    case 'a': return o.userData.a == null ? 1 : o.userData.a;
    default: return o.userData[k];
  }
};
const setP = (o, k, v) => {
  switch (k) {
    case 'x': o.position.x = v; break;
    case 'y': o.position.y = v; break;
    case 'z': o.position.z = v; break;
    case 'rx': o.rotation.x = v; break;
    case 'ry': o.rotation.y = v; break;
    case 'rz': o.rotation.z = v; break;
    case 's': o.scale.setScalar(v); break;
    case 'sx': o.scale.x = v; break;
    case 'sy': o.scale.y = v; break;
    case 'sz': o.scale.z = v; break;
    case 'a': if (o.userData.a == null && !o.userData._am) ALPHA_OBJ.push(o); o.userData.a = v; break;
    default: o.userData[k] = v;
  }
};
const getO = (o, k) => o[k];
const setO = (o, k, v) => { o[k] = v; };

const segAt = (sg, t) => (t >= sg.t + sg.d ? sg.to : sg.from + (sg.to - sg.from) * sg.ease((t - sg.t) / sg.d));

function reg(o, t, v, opt, get, set) {
  const d = opt.d != null ? opt.d : 0.8, ease = EASE[opt.ease || 'out3'] || EASE.out3;
  let tr = TR.get(o);
  if (!tr) { tr = { get, set, p: {} }; TR.set(o, tr); ANIM.push(o); }
  for (const k in v) {
    if (v[k] == null) continue;
    let tk = tr.p[k];
    if (!tk) {
      const base = opt.base && opt.base[k] != null ? opt.base[k] : get(o, k);
      tk = tr.p[k] = { base, list: [] };
      set(o, k, base);
    }
    tk.list.push({ t, d, ease, to: v[k], from: v[k] });
    tk.list.sort((a, b) => a.t - b.t);
    let ps = null;
    for (const sg of tk.list) { sg.from = ps ? segAt(ps, sg.t) : tk.base; ps = sg; }
  }
}
// 三维对象：x y z（位置）、rx ry rz（旋转）、s / sx sy sz（缩放）、a（整体不透明度）、其余写在 userData 上的数值
export function pose(o, t, v, opt = {}) { reg(o, t, v, opt, getP, setP); return o; }
// 普通对象（镜头状态等）：属性直接是数字
export function track(o, t, v, opt = {}) { reg(o, t, v, opt, getO, setO); return o; }

// 整体淡入 / 淡出（材质各自克隆一份，互不影响）
export const show3 = (o, t, opt = {}) => pose(o, t, { a: 1 }, { d: 0.55, base: { a: 0 }, ...opt });
export const hide3 = (o, t, opt = {}) => pose(o, t, { a: 0 }, { d: 0.4, ...opt });
// 弹出：从很小放大到位，带一点过冲
export const pop = (o, t, opt = {}) => pose(o, t, { s: opt.s != null ? opt.s : 1 }, { d: 0.5, ease: 'back', base: { s: 0.001 }, ...opt });

function applyAll(t) {
  for (const o of ANIM) {
    const tr = TR.get(o);
    for (const k in tr.p) {
      const tk = tr.p[k], list = tk.list;
      let v = tk.base;
      for (let i = 0; i < list.length; i++) { const sg = list[i]; if (t < sg.t) break; v = segAt(sg, t); }
      tr.set(o, k, v);
    }
  }
  applyAlphaAll();
}

// ── 渲染器与镜头（全片一份）──
let R = null, CAM = null, ENV = null;
const WORLDS = [];
const v3 = new THREE.Vector3();

// 抗锯齿：多重采样（MSAA）在本机的 ANGLE / D3D11 上不可复现——同一帧画两遍，半透明与不透明几何交界处的像素会差 1 个色阶，
// 画面因此随渲染历史变。改用「子像素抖动 + 累加」：同一帧按旋转栅格的 N 个亚像素偏移各画一遍（每一遍都不开多重采样，可复现），
// 把画布拷进贴图后以 1/N 的权重加进半浮点累加缓冲，最后整屏拷回画布。每一遍仍直接画进画布，色调映射与 sRGB 编码照旧，
// 颜色管线与原先一致；阴影贴图与抖动无关，每帧只画一遍。
// 坑：累加缓冲（ACC）没有深度缓冲，而且是从半浮点帧缓冲拷到 RGBA8 贴图（copyTexSubImage2D 会报格式不匹配、拷不进去），
// 所以每一遍渲染场景之前都必须先 setRenderTarget(null)。漏掉这一步，场景会画进 ACC：没有深度测试，后画的盖住先画的。
const AA_N = 4;
const JITTER = [[-0.375, 0.125], [0.125, 0.375], [0.375, -0.125], [-0.125, -0.375]];   // 单位：画布像素
let PR = 1, COPY = null, ACC = null, QSCENE = null, QCAM = null, FSM = null, AMAT = null, CMAT = null;

// 阴影贴图在 render() 开头清理，而 three.js 清理前不会打开深度掩码：上一帧最后画的若是「不写深度」的半透明材质，
// 这一帧的清理就被跳过，上一帧的深度留在阴影贴图里，画面随渲染历史变。每次渲染前先把掩码复位。
function resetMasks() {
  R.state.buffers.depth.setTest(true);
  R.state.buffers.depth.setMask(true);
  R.state.buffers.color.setMask(true);
  R.state.buffers.stencil.setMask(0xffffffff);
}

function init() {
  if (R) return;
  const canvas = document.getElementById('gl');
  R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, preserveDrawingBuffer: true });
  R.setPixelRatio(Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * 1.5)));
  R.setSize(W, H, false);
  R.setClearColor(0x000000, 0);
  R.shadowMap.enabled = true;
  R.localClippingEnabled = true;        // 倒影按台面范围裁切（reflect 的 clip）
  R.shadowMap.type = THREE.PCFShadowMap;
  R.shadowMap.autoUpdate = false;          // 每帧只在第一遍抖动前更新一次（见下）
  R.toneMapping = THREE.NeutralToneMapping;
  R.toneMappingExposure = 1.0;
  R.outputColorSpace = THREE.SRGBColorSpace;
  CAM = new THREE.PerspectiveCamera(24, W / H, 0.5, 2000);
  const pm = new THREE.PMREMGenerator(R);
  ENV = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  PR = R.getPixelRatio();
  const bw = Math.round(W * PR), bh = Math.round(H * PR);
  COPY = new THREE.FramebufferTexture(bw, bh);
  ACC = new THREE.WebGLRenderTarget(bw, bh, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, stencilBuffer: false,
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false,
  });
  // 覆盖整屏的一个三角形（顶点着色器直接给裁剪坐标，不看相机）
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const vert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  // 累加：src × w + dst，四个通道一起加（画布上是预乘 alpha）
  AMAT = new THREE.ShaderMaterial({
    uniforms: { t: { value: COPY }, w: { value: 1 / AA_N } }, vertexShader: vert,
    fragmentShader: 'uniform sampler2D t; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv) * w; }',
    depthTest: false, depthWrite: false, toneMapped: false,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor,
  });
  // 回写画布：原样拷贝（已经是显示空间的值，不再做色调映射与编码）
  CMAT = new THREE.ShaderMaterial({
    uniforms: { t: { value: ACC.texture } }, vertexShader: vert,
    fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = texture2D(t, vUv); }',
    depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending,
  });
  FSM = new THREE.Mesh(tri, AMAT);
  FSM.frustumCulled = false;
  QSCENE = new THREE.Scene();
  QSCENE.add(FSM);
  QCAM = new THREE.Camera();
}

// 每一帧：找出此刻该显示的世界 → 摆镜头 → 渲染 → 投影标签
F((t) => {
  if (!R) return;
  applyAll(t);
  let w = null;
  for (const x of WORLDS) if (t >= x.a && t < x.b) { w = x; break; }
  if (!w || !w.cam) { resetMasks(); R.clear(); return; }
  // 这个帧函数在模块加载时就登记了，排在引擎「容器显隐」的帧函数之前：本场第一帧量标签尺寸时容器可能还是 display:none，
  // 量到 0，标签就有一帧不被安全区夹住（并行出帧时每个分片的第一帧也会遇到）。量之前先让本场容器显示出来。
  if (w.root.style.display === 'none') w.root.style.display = '';
  for (const fn of w.hooks) fn(t, w);
  w.cam.apply();
  if (AA_N <= 1) {
    R.shadowMap.needsUpdate = true;
    resetMasks();
    R.render(w.scene, CAM);
  } else {
    resetMasks();
    R.setRenderTarget(ACC); R.clear();
    for (let i = 0; i < AA_N; i++) {
      // 亚像素抖动：把投影窗口平移不到一个画布像素（按整幅 1920×1080 的单位换算）
      CAM.setViewOffset(W, H, JITTER[i][0] / PR, JITTER[i][1] / PR, W, H);
      R.shadowMap.needsUpdate = i === 0;
      resetMasks();
      R.setRenderTarget(null);          // 场景必须画进画布：累加缓冲没有深度缓冲，画进去就没有遮挡关系
      R.render(w.scene, CAM);
      R.copyFramebufferToTexture(COPY);
      resetMasks();
      R.setRenderTarget(ACC);
      const ac = R.autoClear; R.autoClear = false;
      FSM.material = AMAT; R.render(QSCENE, QCAM);
      R.autoClear = ac;
    }
    CAM.clearViewOffset();          // 标签按未抖动的投影定位
    R.setRenderTarget(null);
    FSM.material = CMAT; R.render(QSCENE, QCAM);
  }
  for (const lb of w.labels) lb.place(t);
});

// 每章一个世界。root 是本场的 DOM 容器（标签放在里面），s 是时间线上的这一场。
export function world3d(root, s, opt = {}) {
  init();
  const cut = (window.ENGINE && window.ENGINE.sceneCut) || 0.45;
  const idx = L.scenes.indexOf(s), nx = L.scenes[idx + 1];
  const scene = new THREE.Scene();
  scene.environment = ENV;
  scene.environmentIntensity = opt.env != null ? opt.env : 0.5;
  const key = new THREE.DirectionalLight(0xf6f9ff, opt.key != null ? opt.key : 2.3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 5;
  scene.add(key);
  scene.add(key.target);
  // 轮廓光：从后上方打一道冷白光，机器的边在蓝色壁纸前勾出一圈亮边（那个年代苹果产品照的打法）
  const rim = new THREE.DirectionalLight(0xdcecff, opt.rim != null ? opt.rim : 1.1);
  rim.position.set(6, 30, -40);
  scene.add(rim);
  // 地面只接影子，本身透明：蓝色壁纸由页面的 #bg 提供
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.ShadowMaterial({ opacity: 0.3 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const layer = h('div', 'pins', root);
  const lines = svg('svg', { class: 'ov' }, root);
  const w = {
    s, root, scene, key, rim, ground, layer, lines, labels: [], hooks: [], cam: null,
    a: idx <= 0 ? -1 : s.start + cut, b: nx ? nx.start + cut : Infinity,
    add(o) { scene.add(o); return o; },
    onFrame(fn) { w.hooks.push(fn); },
    // 主光与阴影范围：以 center 为中心、half 为半边长；dir 是主光相对 center 的方向（默认左前上方）
    shadow(center, half, map, dir) {
      const d = dir || [-12, 26, 16];
      if (map) key.shadow.mapSize.set(map, map);
      key.target.position.set(center[0], center[1], center[2]);
      key.position.set(center[0] + d[0], center[1] + d[1], center[2] + d[2]);
      key.target.updateMatrixWorld();
      const c = key.shadow.camera;
      c.left = -half; c.right = half; c.top = half; c.bottom = -half; c.near = 1; c.far = Math.hypot(d[0], d[1], d[2]) + half * 2;
      c.updateProjectionMatrix();
      return w;
    },
    // 补光 / 轮廓光（不投影）
    light(color, intensity, pos, target) {
      const l = new THREE.DirectionalLight(color, intensity);
      l.position.set(pos[0], pos[1], pos[2]);
      if (target) l.target.position.set(target[0], target[1], target[2]);
      scene.add(l); scene.add(l.target);
      return l;
    },
    // 标签：at 是三维锚点（或返回锚点的函数）；dx/dy 是标签相对锚点的屏幕偏移；line 为真时画引线
    label(o) {
      const pin = h('div', 'pin', w.layer);
      const anc = h('div', 'anc', pin);
      const tag = h('div', 'tag ' + (o.cls || ''), anc, o.html || '');
      if (o.gloss) tag.dataset.gloss = o.gloss;
      const tx = o.align === 'c' ? '-50%' : o.align === 'r' ? '-100%' : '0';
      const ty = o.v === 'b' ? '-100%' : o.v === 'm' ? '-50%' : '0';
      anc.style.transform = 'translate(' + tx + ',' + ty + ')';
      // 引线：外层组只管「锚点在不在画面里」（place 写 visibility），内层组只管出入场（时间线写 autoAlpha）。
      // 两者写在同一个元素上会互相覆盖，倒着 seek 时引线就可能留在画面上
      let ln = null, lo = null, l1 = null, l2 = null, dot = null;
      if (o.line) {
        lo = svg('g', {}, w.lines);
        ln = svg('g', { class: 'lead' }, lo);
        l1 = svg('line', { class: 'u' }, ln); l2 = svg('line', { class: 'w' }, ln); dot = svg('circle', { r: 5 }, ln);
      }
      const lb = {
        pin, tag, o, on: true, X: NaN, Y: NaN,
        at(t) { return typeof o.at === 'function' ? o.at(t) : o.at; },
        show(t, q = {}) { show(tag, t, { y: 12, d: 0.45, ...q }); if (ln) tl.fromTo(ln, { autoAlpha: 0 }, { autoAlpha: 1, duration: q.d || 0.45, immediateRender: true }, t); return lb; },
        hide(t, q = {}) { hide(tag, t, { y: -8, d: 0.35, ...q }); if (ln) tl.to(ln, { autoAlpha: 0, duration: q.d || 0.35 }, t); return lb; },
        place(t) {
          let x, y, on = true;
          if (o.screen) { x = o.screen[0]; y = o.screen[1]; }      // 固定在画面某处的牌子（引语、标题）
          else {
            const p = lb.at(t);
            v3.set(p[0], p[1], p[2]).applyMatrix4(CAM.matrixWorldInverse);
            const front = v3.z < -CAM.near;
            v3.applyMatrix4(CAM.projectionMatrix);
            x = (v3.x * 0.5 + 0.5) * W; y = (-v3.y * 0.5 + 0.5) * H;
            on = front && x > 0 && x < W && y > 0 && y < H;          // 锚点出了画面，标签就不显示
          }
          let X = x + (o.dx || 0), Y = y + (o.dy || 0);
          if (on && !o.screen) {
            // 安全区：整块标签留在画面内（左右留边 60，上留 24，不进字幕条）
            if (!lb.w) { lb.w = tag.offsetWidth; lb.h = tag.offsetHeight; }
            if (lb.w) {
              const l = o.align === 'c' ? -lb.w / 2 : o.align === 'r' ? -lb.w : 0;
              const tp = o.v === 'b' ? -lb.h : o.v === 'm' ? -lb.h / 2 : 0;
              X = Math.min(Math.max(X, 60 - l), W - 60 - l - lb.w);
              Y = Math.min(Math.max(Y, 24 - tp), H - 120 - tp - lb.h);
            }
          }
          if (on !== lb.on) { pin.style.visibility = on ? '' : 'hidden'; if (lo) lo.style.visibility = on ? '' : 'hidden'; lb.on = on; }
          if (!on) return;
          X = Math.round(X * 2) / 2; Y = Math.round(Y * 2) / 2;
          const ax = Math.round(x * 2) / 2, ay = Math.round(y * 2) / 2;     // 引线起点：标签被安全区挡住不动时，起点也要跟着锚点走
          if (X !== lb.X || Y !== lb.Y || (ln && (ax !== lb.ax || ay !== lb.ay))) {
            if (X !== lb.X || Y !== lb.Y) pin.style.transform = 'translate(' + X + 'px,' + Y + 'px)';
            lb.X = X; lb.Y = Y; lb.ax = ax; lb.ay = ay;
            if (ln) {
              for (const l of [l1, l2]) { l.setAttribute('x1', ax); l.setAttribute('y1', ay); l.setAttribute('x2', X); l.setAttribute('y2', Y); }
              dot.setAttribute('cx', ax); dot.setAttribute('cy', ay);
            }
          }
        },
      };
      if (o.t != null) lb.show(o.t);
      if (o.out != null) lb.hide(o.out);
      w.labels.push(lb);
      return lb;
    },
  };
  w.shadow([0, 0, 0], 16);
  WORLDS.push(w);
  return w;
}

// 镜头：位置 px/py/pz、注视点 tx/ty/tz、视角 fov（度）、滚转 roll（弧度）。
// 用法与引擎的平面镜头一致：cam.track(起点时刻, 起点, [[时刻, 去向, 时长, 选项], …])；另加 orbit()（绕注视点走弧线）。
export function makeCamera(w, startT) {
  const st = { px: 0, py: 8, pz: 44, tx: 0, ty: 3, tz: 0, fov: 24, roll: 0 };
  const cam = {
    st, cur: { ...st }, end: startT != null ? startT : w.s.start,
    apply() {
      CAM.fov = st.fov;
      CAM.position.set(st.px, st.py, st.pz);
      CAM.up.set(Math.sin(st.roll), Math.cos(st.roll), 0);
      CAM.lookAt(st.tx, st.ty, st.tz);
      CAM.updateProjectionMatrix();
      CAM.updateMatrixWorld();
    },
    track(t0, start, keys) {
      let cur = { ...cam.cur, ...(start || {}) }, prevEnd = t0 != null ? t0 : cam.end;
      if (start) track(st, prevEnd, start, { d: 0 });
      for (const [t, v, d = 1.4, o = {}] of keys) {
        const tt = t == null ? prevEnd + 0.15 : t, next = { ...cur, ...v };
        track(st, tt, next, { d, ease: o.ease || 'io3' });
        if (o.sfx === true) cue('whoosh', tt, o.g != null ? o.g : 0.6);
        cur = next; prevEnd = tt + d;
      }
      cam.cur = cur; cam.end = prevEnd;
      return cam;
    },
    to(t, v, o = {}) { return cam.track(null, null, [[t, v, o.d || 1.4, o]]); },
    // 停留：从 t0 起 d 秒的极慢环绕（不推不拉）
    hold(t0, d, o = {}) { return d > 0.05 ? cam.drift(t0, t0 + d, o) : cam; },
    cut(t, v) { track(st, t, v, { d: 0 }); cam.cur = { ...cam.cur, ...v }; return cam; },
    // 绕注视点走一段弧线：c 注视点，r0→r1 距离，a0→a1 方位角（弧度，0 = 正前方 +Z），h0→h1 高度，fov 视角
    orbit(t, o, d, q = {}) {
      const ease = EASE[q.ease || 'io3'], n = Math.max(8, Math.min(72, Math.ceil(d * 8)));
      const cur = cam.cur;
      const fov1 = o.fov1 != null ? o.fov1 : (o.fov != null ? o.fov : cur.fov);
      const c = o.c || [cur.tx, cur.ty, cur.tz];
      for (let i = 1; i <= n; i++) {
        const k = ease(i / n);
        const a = o.a0 + (o.a1 - o.a0) * k, r = o.r0 + (o.r1 - o.r0) * k, hh = o.h0 + (o.h1 - o.h0) * k;
        const v = { px: c[0] + r * Math.sin(a), py: hh, pz: c[2] + r * Math.cos(a), tx: c[0], ty: c[1], tz: c[2], fov: (o.fov0 != null ? o.fov0 : cur.fov) + (fov1 - (o.fov0 != null ? o.fov0 : cur.fov)) * k };
        track(st, t + d * (i - 1) / n, v, { d: d / n, ease: 'none' });
        if (i === n) cam.cur = { ...cam.cur, ...v };
      }
      cam.end = t + d;
      if (q.sfx === true) cue('whoosh', t, q.g != null ? q.g : 0.6);
      return cam;
    },
    // 停留时的极慢环绕：不推不拉，只朝一个方向转一点（角度 da，弧度；dy 为高度变化）
    drift(t0, t1, o = {}) {
      const c = cam.cur, a0 = Math.atan2(c.px - c.tx, c.pz - c.tz), r = Math.hypot(c.px - c.tx, c.pz - c.tz);
      return cam.orbit(t0, { c: [c.tx, c.ty, c.tz], r0: r, r1: r, a0, a1: a0 + (o.da != null ? o.da : 0.02), h0: c.py, h1: c.py + (o.dy || 0), fov0: c.fov, fov1: c.fov }, t1 - t0, { ease: 'none', sfx: false });
    },
  };
  w.cam = cam;
  return cam;
}

// ── 倒影：2001–2007 年苹果产品照的标志——白色亮面台子上，机器下方有一道渐隐的镜像 ──
// 做法：把对象的整棵子树克隆一份（共用几何体），放在世界里（不挂在对象下面，免得被对象的整体淡入淡出改写透明度），
// 每帧把它摆成「对象关于台面 y = floor 的镜像」，并逐个节点抄写原件此刻的位置、旋转、缩放与显隐，
// 所以原件的分件动作（外壳淡出、手臂抬起、柱子长高）倒影都跟得上。
// 绘制顺序（都在不透明队列里，按 renderOrder）：台面 −5（不写深度）→ 倒影 −4（与台面混合，写深度，自己前后遮挡正确）
// → 机器 0（深度测试，盖住倒影）。倒影材质是原材质的克隆，混合方式自定，片元的 alpha 在最后一行改写：
// k × 原件此刻的不透明度 × 按「离台面多深」渐隐（fade 个单位之内降到 0）。clip 给出台面的范围，伸出台面的部分裁掉。
const MIRROR = new THREE.Matrix4();
function mirrorMat(src, uni) {
  const m = src.clone();
  m.transparent = false;          // 留在不透明队列里，才能排在机器之前画；混合靠 CustomBlending
  m.blending = THREE.CustomBlending;
  m.blendEquation = THREE.AddEquation;
  m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;    // 画布的 alpha 保持台面的 1
  m.depthWrite = true;
  m.side = THREE.FrontSide;
  if (uni.planes) m.clippingPlanes = uni.planes;
  const uK = { value: 1 };
  m.userData = { src, uK };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFloor = uni.floor; sh.uniforms.uFade = uni.fade; sh.uniforms.uK = uK;
    sh.vertexShader = 'varying float vMirY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vMirY = (modelMatrix * vec4(transformed, 1.0)).y;');
    sh.fragmentShader = 'uniform float uFloor; uniform float uFade; uniform float uK; varying float vMirY;\n' + sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  gl_FragColor.a = uK * (1.0 - smoothstep(0.0, uFade, uFloor - vMirY));');
  };
  m.customProgramCacheKey = () => 'mirror2';
  return m;
}
export function reflect(w, o, opt = {}) {
  const k = opt.k != null ? opt.k : 0.3;
  const uni = { floor: { value: 0 }, fade: { value: opt.fade != null ? opt.fade : 2.4 }, planes: null };
  if (opt.clip) {        // [x0, x1, z0, z1]：台面的范围（世界坐标）
    const [x0, x1, z0, z1] = opt.clip;
    uni.planes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -x0), new THREE.Plane(new THREE.Vector3(-1, 0, 0), x1), new THREE.Plane(new THREE.Vector3(0, 0, 1), -z0), new THREE.Plane(new THREE.Vector3(0, 0, -1), z1)];
  }
  const floor = opt.floor != null ? opt.floor : o.position.y;      // 缺省：对象此刻所站的高度就是台面
  uni.floor.value = floor;
  const root = new THREE.Group();
  root.matrixAutoUpdate = false;
  const pairs = [], mats = new Map();
  const copy = (src, parent) => {
    const c = src.isMesh ? new THREE.Mesh(src.geometry, src.material) : new THREE.Group();
    if (src.isMesh) { c.castShadow = false; c.receiveShadow = false; c.renderOrder = -4; }
    parent.add(c);
    pairs.push([src, c]);
    for (const ch of src.children) copy(ch, c);
  };
  for (const ch of o.children) copy(ch, root);
  w.add(root);
  MIRROR.set(1, 0, 0, 0, 0, -1, 0, 2 * floor, 0, 0, 1, 0, 0, 0, 0, 1);
  const M0 = MIRROR.clone();
  w.onFrame(() => {
    o.updateWorldMatrix(true, false);
    root.matrix.multiplyMatrices(M0, o.matrixWorld);
    root.visible = o.visible;
    // 原件的材质在整体淡入淡出时会被换成克隆（world.js 的 prepAlpha），透明度就在它身上：倒影照抄
    for (const [s, c] of pairs) {
      c.position.copy(s.position); c.quaternion.copy(s.quaternion); c.scale.copy(s.scale);
      c.visible = s.visible;
      if (s.isMesh) {
        const sm = s.material;
        let mm = mats.get(sm);
        if (!mm) { mm = mirrorMat(sm, uni); mats.set(sm, mm); }
        mm.userData.uK.value = (sm.transparent ? sm.opacity : 1) * k;
        c.material = mm;
      }
    }
  });
  return root;
}

// ── 图片与贴图 ──
export function loadImg(url) {
  return new Promise((res) => {
    const im = new Image();
    im.decoding = 'sync';
    im.onload = () => res(im);
    im.onerror = () => { console.warn('图片载入失败', url); res(null); };
    im.src = url;
  });
}
export function loadTex(url) {
  const p = loadImg(url).then((im) => {
    if (!im) return null;
    const t = new THREE.Texture(im);
    t.needsUpdate = true;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  (window.PENDING = window.PENDING || []).push(p);
  return p;
}
// 把一个承诺（图片解码、贴图生成……）登记给引擎，等它就绪后再置 ready
export function pending(p) { (window.PENDING = window.PENDING || []).push(p); return p; }
