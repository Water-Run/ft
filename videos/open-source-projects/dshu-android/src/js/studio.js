// 三维摄影棚：机身、棚灯、投影与录像取帧。画面只由 t 决定，不读时钟、不用未固定种子的随机数。
// 坐标与舞台像素一致：z = 0 平面上 1 个单位就是 1 像素，(x, y) 从左上角算起，所以文字层和机身可以按同一套坐标排版。
// 机身的本地单位是 dp：手机屏幕 360 × 800，平板 1280 × 800；两者按实物比例，同一个 s 下大小关系就是真的。
//
// 用法（场景里）：
//   const p = ST.device('phone', { from: s.start, to: s.end, stage: 'light' });
//   p.pose({ x: 960, y: 480, s: 1.1 });                                   // 起始位置
//   p.move(T('u3'), { x: 420 }, 1.1, 'out');                              // 从 T('u3') 起 1.1 秒移过去
//   p.play(T('u3'), 'home', { at: 0 });                                   // 从录像的第 0 秒播起；{ hold: true } 停在这一帧
(function () {
  const ST = (window.ST = { devices: [], stages: [], extras: [], hooks: [] });
  let THREE = null, R = null, scene = null, cam = null, bg = null;
  const SS = 2;                                 // 超采样：缓冲区 3840 × 2160，截图时缩回一半
  const [SW, SH] = window.STAGE_SIZE || [1920, 1080], CX = SW / 2, CY = SH / 2;   // 舞台尺寸：正片 1920 × 1080，4:3 封面另设
  const FOV = 20, DIST = CY / Math.tan((FOV / 2) * Math.PI / 180);
  const load = import('../vendor/three.module.js').then((m) => (THREE = ST.THREE = m));
  const boot0 = boot;
  boot = async function () { await load; init(); return boot0.apply(this, arguments); };

  // ── 缓动 ──
  const EASE = {
    lin: (k) => k,
    io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    io5: (k) => (k < 0.5 ? 16 * Math.pow(k, 5) : 1 - Math.pow(-2 * k + 2, 5) / 2),
    out: (k) => 1 - Math.pow(1 - k, 4),
    out5: (k) => 1 - Math.pow(1 - k, 5),
    in: (k) => k * k * k,
    // 临界阻尼弹簧，末端收干净：到位时只有极小的回弹
    land: (k) => { const v = 1 - Math.exp(-7.2 * k) * (Math.cos(5.2 * k) + 1.18 * Math.sin(5.2 * k)); const e = 1 - Math.exp(-7.2) * (Math.cos(5.2) + 1.18 * Math.sin(5.2)); return v / e; },
  };
  ST.ease = EASE;

  // ── 几何：带连续曲率圆角的轮廓，沿轮廓放样出机身 ──
  function outline(w, h, r, n = 2.5, seg = 22) {
    const P = [], hw = w / 2, hh = h / 2;
    const quad = [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]];
    for (const [sx, sy, q] of quad) for (let i = 0; i <= seg; i++) {
      const k = i / seg, a = (q % 2 ? 1 - k : k) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      const x = Math.pow(c, 2 / n), y = Math.pow(s, 2 / n);
      let nx = Math.pow(c, 2 - 2 / n), ny = Math.pow(s, 2 - 2 / n); const l = Math.hypot(nx, ny) || 1;
      P.push({ x: sx * (hw - r + r * x), y: sy * (hh - r + r * y), nx: sx * nx / l, ny: sy * ny / l });
    }
    return P;
  }
  // 平板形：轮廓向内收 inset，平铺在 z 上，UV 铺满 [0,1]（uw/uh 为 UV 的参照尺寸）
  function plate(pts, inset, z, uw, uh, back = false) {
    const g = new THREE.BufferGeometry(), v = [0, 0, z], uv = [0.5, 0.5], nr = [0, 0, back ? -1 : 1], ix = [];
    for (const p of pts) { const x = p.x - p.nx * inset, y = p.y - p.ny * inset; v.push(x, y, z); uv.push(x / uw + 0.5, y / uh + 0.5); nr.push(0, 0, back ? -1 : 1); }
    const m = pts.length; for (let i = 0; i < m; i++) { const a = 1 + i, b = 1 + (i + 1) % m; back ? ix.push(0, b, a) : ix.push(0, a, b); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setIndex(ix); return g;
  }
  // 放样：prof 为 [inset, z, 法线外向分量, 法线 z 分量]；bands 为天线断口在周长上的位置
  function loft(pts, prof, bands) {
    const g = new THREE.BufferGeometry(), v = [], nr = [], col = [], ix = [], m = pts.length + 1, len = [0];
    for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; len.push(len[i - 1] + Math.hypot(b.x - a.x, b.y - a.y)); }
    // 断口要细：在断口两侧插入额外的截面
    const secs = []; for (let i = 0; i <= pts.length; i++) secs.push({ ...pts[i % pts.length], u: len[i], k: 1 });
    for (const [bx, by, half] of bands || []) {
      let best = -1, bd = 1e9, bk = 0;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2; if (L2 < 1e-6) continue; const k = Math.max(0, Math.min(1, ((bx - a.x) * (b.x - a.x) + (by - a.y) * (b.y - a.y)) / L2)), d = Math.hypot(a.x + (b.x - a.x) * k - bx, a.y + (b.y - a.y) * k - by); if (d < bd) { bd = d; best = i; bk = k; } }
      const a = pts[best], b = pts[(best + 1) % pts.length], L = Math.hypot(b.x - a.x, b.y - a.y), at = (q) => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, nx: a.nx + (b.nx - a.nx) * q, ny: a.ny + (b.ny - a.ny) * q, u: len[best] + L * q });
      const e = half / L; for (const [q, k] of [[bk - e * 1.02, 1], [bk - e, 0.42], [bk + e, 0.42], [bk + e * 1.02, 1]]) secs.push({ ...at(q), k });
    }
    secs.sort((p, q) => p.u - q.u);
    for (const p of secs) for (const [ins, z, no, nz] of prof) { v.push(p.x - p.nx * ins, p.y - p.ny * ins, z); nr.push(p.nx * no, p.ny * no, nz); col.push(p.k, p.k, p.k); }
    const n = prof.length; for (let i = 0; i < secs.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; ix.push(a, b, c, b, d, c); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); return g;
  }
  // 中框截面：前后各一段圆角，圆角和侧面之间夹一道抛光倒角
  function frameProfile(d, r, lip) {
    const p = [], hd = d / 2, arc = 9;
    p.push([lip + 1.2, hd - 1.4, -0.4, 0.92], [lip, hd - 0.5, -0.2, 0.98]);
    for (let i = 0; i <= arc; i++) { const a = (i / arc) * Math.PI / 2; p.push([r - r * Math.sin(a), hd - r + r * Math.cos(a), Math.sin(a), Math.cos(a)]); }
    for (let i = 0; i <= arc; i++) { const a = (i / arc) * Math.PI / 2; p.push([r - r * Math.cos(a), -hd + r - r * Math.sin(a), Math.cos(a), -Math.sin(a)]); }
    p.push([lip, -hd + 0.5, -0.2, -0.98]);
    return p;
  }
  ST.geo = { outline, plate, loft, frameProfile };

  // ── 棚灯：两套环境，亮棚与暗棚。正对镜头的方向放暗，屏幕正面不泛白；侧面的长条灯在中框上拉出高光线 ──
  function softbox(kind) {
    const s = new THREE.Scene(), L = kind === 'light';
    const wall = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(L ? 0x9aa3b0 : 0x0d1017) }, b: { value: new THREE.Color(L ? 0x3c424c : 0x020306) } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'uniform vec3 a,b; varying vec3 p; void main(){ float k = smoothstep(-.6,.9,p.y); vec3 c = mix(b,a,k); c *= mix(1., .12, smoothstep(.72,1.,p.z)); gl_FragColor = vec4(c,1.); }' }));
    s.add(wall);
    const panel = (w, h, pos, power, tint = 0xffffff) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(tint).multiplyScalar(power) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: 'uniform vec3 c; varying vec2 u; void main(){ vec2 e = smoothstep(vec2(0.),vec2(.16),u)*smoothstep(vec2(0.),vec2(.16),1.-u); gl_FragColor = vec4(c*e.x*e.y,1.); }' }));
      m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
    };
    if (L) {
      panel(20, 8, [0, 15, 5], 9); panel(4, 20, [-16, 2, 6], 7, 0xf6f8ff); panel(3, 18, [16, 3, 4], 5, 0xffffff); panel(16, 5, [0, -14, 6], 1.6, 0xdfe8ff); panel(10, 10, [-9, 9, -12], 3);
    } else {
      panel(18, 3, [0, 15, 3], 10, 0xeaf1ff); panel(1.8, 20, [-16, 3, 3], 10, 0xdce8ff); panel(1.4, 20, [16, 2, 2], 7, 0xaecbff); panel(12, 1.4, [0, -14, 4], 1.6, 0x9dbcff); panel(10, 8, [8, 8, -13], 2, 0x7fa8ff);
    }
    const pm = new THREE.PMREMGenerator(R), tex = pm.fromScene(s, 0.012).texture; pm.dispose(); return tex;
  }

  // ── 背景：渐变墙面 + 一处柔光，带固定的细颗粒，免得暗部出色带 ──
  const LOOK = {
    light: { top: '#f3f6fb', bot: '#d8e0ea', glow: '#ffffff', glowK: 0.75, tint: '#b9cbff', tintK: 0.42, shadow: 0.34, shadowTint: '#2a3a58' },
    dark: { top: '#141a26', bot: '#07090e', glow: '#2c4372', glowK: 0.55, tint: '#1d3f8f', tintK: 0.28, shadow: 0.72, shadowTint: '#000000' },
  };
  const srgb = (hex) => { const n = parseInt(hex.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
  const NOISE = 'float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }';

  function init() {
    const canvas = document.createElement('canvas'); canvas.id = 'gl'; canvas.dataset.name = '三维舞台'; canvas.setAttribute('data-camera', '');
    canvas.style.cssText = `position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;display:block`;
    document.getElementById('bg').appendChild(canvas);
    R = ST.R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    R.setPixelRatio(1); R.setSize(SW * SS, SH * SS, false); R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.autoClear = false;
    ST.env = { light: softbox('light'), dark: softbox('dark') };
    ST.aniso = R.capabilities.getMaxAnisotropy();
    scene = ST.scene = new THREE.Scene(); cam = ST.cam = new THREE.PerspectiveCamera(FOV, SW / SH, 200, 9000);
    const U = { top: { value: srgb('#ffffff') }, bot: { value: srgb('#ffffff') }, glow: { value: srgb('#ffffff') }, tint: { value: srgb('#ffffff') }, glowK: { value: 0 }, tintK: { value: 0 }, gp: { value: new THREE.Vector2(0.5, 0.4) }, tp: { value: new THREE.Vector2(0.1, 0.1) } };
    bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 u; void main(){ u = vec2(uv.x, 1.-uv.y); gl_Position = vec4(position.xy, 1., 1.); }',
      fragmentShader: `uniform vec3 top,bot,glow,tint; uniform float glowK,tintK; uniform vec2 gp,tp; varying vec2 u; ${NOISE}
        void main(){ vec3 c = mix(top, bot, smoothstep(0., 1., u.y*.86 + u.x*.14)); vec2 a = (u-gp)*vec2(${(SW / SH).toFixed(4)},1.); c = mix(c, glow, glowK*exp(-dot(a,a)*3.2)); vec2 b = (u-tp)*vec2(${(SW / SH).toFixed(4)},1.); c = mix(c, tint, tintK*exp(-dot(b,b)*2.2)); c += (hash(floor(gl_FragCoord.xy/2.))-.5)*2.2/255.; gl_FragColor = vec4(c,1.); }` }));
    bg.frustumCulled = false; bg.renderOrder = -1000; scene.add(bg);
  }

  // ── 投影：圆角矩形的高斯影。放在不透明队列里、用自定义混合：若标成透明，three 会把它排到所有机身之后，影子就盖在屏幕上 ──
  function shadowMesh() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, depthWrite: false, depthTest: false, uniforms: { hs: { value: new THREE.Vector2() }, ext: { value: new THREE.Vector2() }, r: { value: 1 }, sig: { value: 1 }, a: { value: 0 }, c: { value: new THREE.Vector3() } },
      vertexShader: 'uniform vec2 ext; varying vec2 p; void main(){ p = position.xy*ext*2.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy*ext*2., 0., 1.); }',
      fragmentShader: `uniform vec2 hs; uniform float r,sig,a; uniform vec3 c; varying vec2 p; ${NOISE}
        float erf(float x){ float s = sign(x), q = abs(x); q = 1. + (.278393 + (.230389 + .078108*q*q)*q)*q; q *= q; return s - s/(q*q); }
        void main(){ float rr = min(r + sig*.9, min(hs.x,hs.y)); vec2 q = abs(p) - hs + rr; float d = length(max(q,0.)) + min(max(q.x,q.y),0.) - rr; float k = .5 - .5*erf(d/(sig*1.4142)); k *= a; k += (hash(gl_FragCoord.xy*.5)-.5)*1.4/255.*step(.002,k); gl_FragColor = vec4(c, clamp(k,0.,1.)); }` }));
    m.frustumCulled = false; return m;
  }

  // ── 录像：VP9（IVF 封装），WebCodecs 软解。请求哪一帧就解到哪一帧，同一时刻的画面总是同一张 ──
  const CLIPS = {};
  function clip(name) {
    if (CLIPS[name]) return CLIPS[name];
    const C = CLIPS[name] = { name, frames: [], at: -1, cur: null, dec: null, fed: -1, got: -1, wait: null };
    C.ready = (async () => {
      const b = new Uint8Array(await (await fetch(`media/clips/${name}.ivf`)).arrayBuffer()), v = new DataView(b.buffer);
      if (String.fromCharCode(...b.subarray(0, 4)) !== 'DKIF') throw new Error('录像缺失或损坏：' + name);
      C.w = v.getUint16(12, true); C.h = v.getUint16(14, true); const den = v.getUint32(16, true), num = v.getUint32(20, true);
      for (let i = v.getUint16(6, true); i < b.length;) { const n = v.getUint32(i, true), pts = v.getUint32(i + 4, true); C.frames.push({ ms: pts * 1000 * num / den, data: b.subarray(i + 12, i + 12 + n) }); i += 12 + n; }
      // VP9 关键帧：帧头第 1 字节里 frame_marker=2，show_existing=0，frame_type=0
      for (const f of C.frames) { const h = f.data[0], prof = ((h >> 5) & 1) | ((h >> 4) & 1) << 1, s = prof === 3 ? 1 : 0; f.key = ((h >> (3 - s)) & 1) === 0 && ((h >> (2 - s)) & 1) === 0; f.prof = prof; }
      C.dur = C.frames[C.frames.length - 1].ms / 1000;
    })();
    (window.PENDING = window.PENDING || []).push(C.ready);
    return C;
  }
  function openDecoder(C) {
    if (C.dec && C.dec.state !== 'closed') C.dec.close();
    C.dec = new VideoDecoder({
      output: (fr) => { const i = C.queue.shift(); C.got = i; if (i === C.want) { if (C.cur) C.cur.close(); C.cur = fr; C.at = i; const d = C.done; C.done = null; if (d) d(); } else fr.close(); },
      error: (e) => { console.error('录像解码失败 ' + C.name + '：' + e.message); if (C.done) C.done(); },
    });
    C.queue = [];
    C.dec.configure({ codec: `vp09.0${C.frames[0].prof}.50.08` + (C.frames[0].prof === 1 ? '.03.01.01.01.00' : ''), codedWidth: C.w, codedHeight: C.h, hardwareAcceleration: 'prefer-software', optimizeForLatency: true });
    C.fed = -1;
  }
  async function fetchFrame(C, i) {
    if (C.at === i) return;
    let k = i; while (k > 0 && !C.frames[k].key) k--;
    if (!C.dec || C.fed >= i || C.fed < k - 1) { openDecoder(C); C.fed = k - 1; }
    C.want = i;
    await new Promise((res) => {
      C.done = res;
      for (let j = C.fed + 1; j <= i; j++) { C.queue.push(j); C.dec.decode(new EncodedVideoChunk({ type: C.frames[j].key ? 'key' : 'delta', timestamp: j, data: C.frames[j].data })); }
      C.fed = i;
      // 录像编码时关掉了隐藏帧，每喂一包就吐一帧，不需要冲刷；顺序播放只解增量
    });
  }
  const frameAt = (C, ms) => { let a = 0, b = C.frames.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (C.frames[m].ms <= ms + 0.01) a = m; else b = m - 1; } return a; };
  ST.clip = clip;

  // ── 屏幕：同一块屏上可以叠两段录像（叠化），也可以放静图 ──
  function screenMat() {
    const blank = new THREE.DataTexture(new Uint8Array([10, 11, 14, 255]), 1, 1); blank.colorSpace = THREE.NoColorSpace; blank.needsUpdate = true;
    return new THREE.ShaderMaterial({ uniforms: { a: { value: blank }, b: { value: blank }, k: { value: 0 }, dim: { value: 1 }, on: { value: 1 }, ra: { value: 0 }, rb: { value: 0 }, ca: { value: new THREE.Vector4(0, 0, 1, 1) }, cb: { value: new THREE.Vector4(0, 0, 1, 1) }, fd: { value: new THREE.Vector4(0, 0, 0, 0) }, fc: { value: new THREE.Vector3(1, 1, 1) }, sz: { value: new THREE.Vector4(1, 1, 0, 0) } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      // ra/rb：录像相对机身的转向（横屏录像贴在竖着的机身上时为 ±1）；ca/cb：取录像的哪一块
      fragmentShader: `uniform sampler2D a,b; uniform float k,dim,on,ra,rb; uniform vec4 ca,cb,fd,sz; uniform vec3 fc; varying vec2 u;
        vec2 rot(vec2 p, float r){ if (r > .5) return vec2(p.y, 1.-p.x); if (r < -.5) return vec2(1.-p.y, p.x); return p; }
        vec3 smp(sampler2D s, vec2 p, float r, vec4 c){ p = rot(p, r); return texture2D(s, c.xy + p*c.zw).rgb; }
        void main(){ vec3 c = smp(a,u,ra,ca); if (k > 0.) c = mix(c, smp(b,u,rb,cb), k);
          if (fd.x + fd.y + fd.z + fd.w > 0.) { vec4 e = vec4(1.-u.y, 1.-u.x, u.y, u.x) / max(fd, vec4(1e-5)); e = smoothstep(.15, 1., e); c = mix(fc, c, e.x*e.y*e.z*e.w); }
          if (sz.w > 0.) { vec2 q = abs((u-.5)*sz.xy) - sz.xy*.5 + sz.z; float d = length(max(q,0.)) + min(max(q.x,q.y),0.) - sz.z; c = mix(c, vec3(.42,.52,.72), smoothstep(-1.5,-.9,d)*sz.w); }
          gl_FragColor = vec4(c*dim*on, 1.); }` });
  }
  function texFor(w, h) { const t = new THREE.Texture(); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(8, ST.aniso); t.flipY = true; return t; }

  // ── 机身 ──
  const SPEC = {
    phone: { sw: 360, sh: 800, bez: 7.5, r: 41, d: 40, fr: 9, lip: 2.4 },
    tablet: { sw: 1280, sh: 800, bez: 23, r: 19, br: 42, d: 32, fr: 8, lip: 2.4 },
  };
  ST.SPEC = SPEC;
  const FINISH = { graphite: ['#8d949f', 0.3], titanium: ['#b9bcc0', 0.32], ink: ['#4b5260', 0.3] };
  const metal = (hex, rough) => new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness: rough, vertexColors: true });
  function buildDevice(kind, finish, spec) {
    const P = spec || SPEC[kind], slab = kind === 'slab', g = new THREE.Group(), bw = P.sw + P.bez * 2, bh = P.sh + P.bez * 2, br = P.br || P.r + P.bez, [hex, rough] = FINISH[finish || 'graphite'];
    const W = bw + P.lip * 2, H = bh + P.lip * 2, body = outline(W, H, br + P.lip, 2.5, 26), hd = P.d / 2, mats = {};
    const bands = kind === 'phone' ? [[W / 2, H / 2 - 92, 1.5], [-W / 2, H / 2 - 92, 1.5], [W / 2, -H / 2 + 92, 1.5], [-W / 2, -H / 2 + 92, 1.5], [-W / 2 + 92, H / 2, 1.5], [W / 2 - 92, -H / 2, 1.5]] : [[-W / 2 + 190, H / 2, 1.6], [W / 2 - 190, H / 2, 1.6]];
    mats.metal = metal(hex, rough);
    const frame = new THREE.Mesh(loft(body, slab ? frameProfile(P.d, P.fr, P.lip).slice(2) : frameProfile(P.d, P.fr, P.lip), slab ? [] : bands), mats.metal); g.add(frame);
    // 正面盖板：黑边。边缘比中框低一线，缝里是暗的
    mats.glass = new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.55 });
    if (!slab) g.add(new THREE.Mesh(plate(body, P.lip + 0.7, hd - 0.4, W, H), mats.glass));
    mats.gap = new THREE.MeshBasicMaterial({ color: '#020203' }); if (!slab) g.add(new THREE.Mesh(plate(body, P.lip - 0.4, hd - 1.2, W, H), mats.gap));
    // 屏幕
    const scr = outline(P.sw, P.sh, P.r, kind === 'tablet' ? 2.2 : 2.5, 26); mats.screen = screenMat();
    const sm = new THREE.Mesh(plate(scr, 0, slab ? hd + 0.08 : hd - 0.1, P.sw, P.sh), mats.screen); g.add(sm);
    // 屏幕上的反光：只叠加高光，正对镜头时几乎没有，转动时棚灯从玻璃上滑过
    mats.sheen = new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.06, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: slab ? 0.22 : 0.5 });
    g.add(new THREE.Mesh(plate(body, P.lip + 0.9, hd + 0.15, W, H), mats.sheen));
    // 前摄
    const cam0 = (x, y, r) => { const c = new THREE.Group(); const a = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: '#000000' })), b = new THREE.Mesh(new THREE.CircleGeometry(r * 0.52, 32), new THREE.MeshPhysicalMaterial({ color: '#0a1230', roughness: 0.15, clearcoat: 1 })); a.position.z = 0.02; b.position.z = 0.05; c.add(a, b); c.position.set(x, y, hd + 0.2); g.add(c); return c; };
    const hole = kind === 'phone' ? cam0(0, P.sh / 2 - 13.5, 7.5) : cam0(0, P.sh / 2 + P.bez / 2, 4.6); if (slab) hole.visible = false;
    // 背面：磨砂玻璃、镜头条
    mats.back = new THREE.MeshPhysicalMaterial({ color: finish === 'titanium' ? '#c9ccd1' : '#2b303a', roughness: 0.42, metalness: 0.1, clearcoat: 0.3, clearcoatRoughness: 0.35 });
    g.add(new THREE.Mesh(plate(body, P.lip, -hd + 0.4, W, H, true), mats.back));
    // 侧键
    const key = (x, y, len, side) => { const o = outline(len, 11, 5.4, 2.2, 8), k = new THREE.Mesh(loft(o, [[1.2, 3.2, 0.3, 0.95], [0, 1.8, 1, 0.2], [0, -4, 1, 0]], []), mats.metal), t = new THREE.Mesh(plate(o, 1.2, 3.2, len, 11), new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness: rough })); const kg = new THREE.Group(); kg.add(k, t); if (side === 'r') kg.rotation.set(Math.PI / 2, 0, 0), kg.rotation.set(0, Math.PI / 2, 0), kg.rotateZ(Math.PI / 2); else { kg.rotation.set(-Math.PI / 2, 0, 0); } kg.position.set(x, y, 0); g.add(kg); };
    if (slab) { /* 薄片没有侧键 */ } else if (kind === 'phone') { key(W / 2, H / 2 - 232, 108, 'r'); key(W / 2, H / 2 - 356, 62, 'r'); } else { key(-W / 2 + 120, H / 2, 60, 't'); key(-W / 2 + 300, H / 2, 124, 't'); }
    return { g, mats, W, H, P, hole, sm };
  }

  // ── 设备：姿态轨迹 + 录像时间表 ──
    // spin：先在机身平面内转，再倾倒。平放的分层图要靠它转出斜角
  const Z0 = { x: CX, y: CY, z: 0, rx: 0, ry: 0, rz: 0, spin: 0, s: 1, o: 1, lift: 90, dim: 1 };
  function track() {
    const base = { ...Z0 }, list = [];
    return {
      base, list,
      at(t) {
        const v = { ...base };
        for (const m of list) { if (t < m.t) break; const k = m.d <= 0 ? 1 : Math.min(1, (t - m.t) / m.d), e = EASE[m.ease](k); for (const q in m.to) v[q] = m.from && q in m.from ? m.from[q] + (m.to[q] - m.from[q]) * e : v[q] + (m.to[q] - v[q]) * e; }
        return v;
      },
      add(t, to, d, ease, from) { list.push({ t, to, d, ease, from }); list.sort((a, b) => a.t - b.t); },
    };
  }
  ST.track = track;

  ST.device = function (kind, o = {}) {
    const M = buildDevice(kind, o.finish, o.spec), D = { kind, M, from: o.from ?? -1e9, to: o.to ?? 1e9, stage: o.stage || 'light', tr: track(), plays: [], order: o.order || 0, shadow: o.shadow !== false };
    const sh = [shadowMesh(), shadowMesh()]; D.sh = sh; for (const s of sh) scene.add(s); scene.add(M.g); M.g.visible = false;
    M.g.traverse((q) => { if (q.isMesh) q.renderOrder = 10 + D.order * 10; });
    M.g.children.forEach((c) => { if (c.material === M.mats.sheen) c.renderOrder = 15 + D.order * 10; });
    if (o.hole === false) M.hole.visible = false;
    D.tex = [texFor(), texFor()]; D.shown = [null, null];
    D.pose = (p) => { Object.assign(D.tr.base, p); return D; };
    D.move = (t, to, d = 1, ease = 'io', from) => { D.tr.add(t, to, d, ease, from); return D; };
    // play(t, 录像名, { at 起点秒, rate 速度, hold 停住, x 叠化秒数, turn 转向, until 录像播到第几秒停 })
    D.play = (t, name, q = {}) => { const e = { t, name, at: q.at || 0, rate: q.hold ? 0 : q.rate ?? 1, x: q.x ?? 0, turn: q.turn || 0, until: q.until, map: q.map, crop: q.crop }; if (typeof name === 'function') { e.draw = name; e.C = { canvas: true, w: q.w || (kind === 'phone' ? 1080 : 2560), h: q.h || (kind === 'phone' ? 2400 : 1600) }; } else if (name) e.C = clip(name); D.plays.push(e); D.plays.sort((a, b) => a.t - b.t); return D; };
    ST.devices.push(D); return D;
  };
  const clipMs = (p, t) => { if (p.map) { const m = p.map; if (t <= m[0][0]) return m[0][1] * 1000; for (let i = 1; i < m.length; i++) if (t < m[i][0]) { const [a, u] = m[i - 1], [b, v] = m[i]; return (u + (v - u) * (t - a) / (b - a)) * 1000; } return m[m.length - 1][1] * 1000; } let s = p.at + (t - p.t) * p.rate; if (p.until != null) s = Math.min(s, p.until); return s * 1000; };
  // 机身坐标（屏幕 dp）→ 画面像素：给文字层的引线与触点用
  ST.project = (D, t, u, v, z = 0) => { if (D.src) { u -= D.src[0]; v -= D.src[1]; } const P = D.M.P, w = poseMatrix(D, D.tr.at(t)), q = new THREE.Vector3(u - P.sw / 2, P.sh / 2 - v, P.d / 2 + z).applyMatrix4(w); q.project(camAt(t)); return [(q.x + 1) * CX, (1 - q.y) * CY]; };
  const RAD = Math.PI / 180;
  function poseMatrix(D, p) { const m = new THREE.Matrix4(), e = new THREE.Euler(p.rx * RAD, p.ry * RAD, -p.rz * RAD, 'ZYX'); m.compose(new THREE.Vector3(p.x - CX, CY - p.y, p.z), new THREE.Quaternion().setFromEuler(e).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -p.spin * RAD)), new THREE.Vector3(p.s, p.s, p.s)); return m; }

  // ── 分层：贴着机身的一片薄板，沿屏幕法线升降。draw(g, w, h) 在构建时画一次；轨迹分量 z 为离屏高度（dp），o 为不透明度 ──
  ST.layer = function (D, o) {
    const P = D.M.P, w = o.w || P.sw, h = o.h || P.sh, k = o.k || 3, cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; const g = cv.getContext('2d'); g.scale(k, k); o.draw(g, w, h);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = Math.min(16, ST.aniso);
    const mt = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }), ms = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); ms.position.set((o.x || 0), -(o.y || 0), 0); D.M.g.add(ms); ms.renderOrder = 18 + D.order * 10 + (o.order || 0) * 0.1;
    const Y = { ms, tr: track(), move(t, to, d = 1, e = 'io', f) { Y.tr.add(t, to, d, e, f); return Y; } }; Object.assign(Y.tr.base, { z: 0, o: 0 }, o.base);
    ST.hooks.push((t) => { if (!D.M.g.visible) return; const p = Y.tr.at(t); ms.visible = p.o > 0.003; ms.position.z = P.d / 2 + p.z; mt.transparent = true; mt.opacity = p.o; }); return Y;
  };

  // ── 放大片：把某块屏幕区域单独拎出来放大。src = [x, y, 宽, 高]，屏幕 dp；一个机身单位仍是 1 dp，所以 s 就是放大倍数 ──
  ST.lens = function (src, o = {}) {
    const [x, y, w, h] = src, D = ST.device('slab', { ...o, spec: { sw: w, sh: h, bez: 0, r: o.r ?? 9, d: 7, fr: 3, lip: 0.3 } }), [fw, fh] = o.full || [360, 800], play = D.play;
    const c = (a, b, cw = w, ch = h) => [a / fw, 1 - (b + ch) / fh, cw / fw, ch / fh]; D.src = src; if (o.fade) { const [ft, fr, fb, fl] = o.fade, U = D.M.mats.screen.uniforms; U.fd.value.set(ft / h, fr / w, fb / h, fl / w); U.fc.value.set(...(o.bg || [255, 255, 255]).map((v) => v / 255)); }
    D.play = (t, name, q = {}) => play(t, name, { ...q, w: q.w || fw * (fw > 400 ? 2 : 3), h: q.h || fh * (fw > 400 ? 2 : 3), crop: q.pan ? (now) => c(...q.pan(now)) : c(x, y) }); if (o.edge) D.M.mats.screen.uniforms.sz.value.set(w, h, o.r ?? 9, o.edge); D.tr.base.z = 70; return D;
  };

  // ── 镜头：缺省正对画面不动；需要时登记推近 ──
  const CT = track(); CT.base.s = 1;
  ST.camera = { set: (t, v) => CT.add(t, v, 0, 'lin'), move: (t, v, d = 1.2, ease = 'io') => CT.add(t, v, d, ease) };
  function camAt(t) { const p = CT.at(t); cam.position.set(p.x - CX, CY - p.y, DIST / p.s); cam.rotation.set(p.rx * RAD, p.ry * RAD, p.rz * RAD); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); return cam; }

  // ── 棚：每一段用亮棚还是暗棚，交界处渐变 ──
  ST.size = [SW, SH];
  ST.look = (t, name, d = 0) => { ST.stages.push({ t, name, d }); ST.stages.sort((a, b) => a.t - b.t); };
  ST.toneAt = (t) => { let a = 'light', b = null, k = 1; for (const s of ST.stages) { if (t < s.t) break; b = s.name; k = s.d > 0 ? Math.min(1, (t - s.t) / s.d) : 1; if (k >= 1) { a = b; b = null; } } return { a, b: b || a, k: b ? EASE.io(k) : 1 }; };

  async function upload(D, slot, p, t) {
    if (p.draw) { // 画布来源：每帧由 t 重画
      const cv = (D.cv = D.cv || [])[slot] || (D.cv[slot] = document.createElement('canvas')); if (cv.width !== p.C.w || cv.height !== p.C.h) { cv.width = p.C.w; cv.height = p.C.h; }
      const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height); p.draw(g, t); D.shown[slot] = null;
      const tex = D.tex[slot], size = -(p.C.w * 1e5 + p.C.h); if (!D.sized) D.sized = [0, 0]; if (D.sized[slot] !== size) { tex.dispose(); D.sized[slot] = size; } tex.image = cv; tex.needsUpdate = true; R.initTexture(tex); return;
    }
    const i = frameAt(p.C, clipMs(p, t)), key = p.name + '#' + i; if (D.shown[slot] === key) return;
    p.C.used = tick; await fetchFrame(p.C, i); const tex = D.tex[slot]; if (!p.C.cur) return;
    if (!D.sized) D.sized = [0, 0]; const size = p.C.w * 1e5 + p.C.h; if (D.sized[slot] !== size) { tex.dispose(); D.sized[slot] = size; }
    // VideoFrame 没有 width/height，three 算不出多级纹理的层数；先落到画布上再上传
    const cv = (D.cv = D.cv || [])[slot] || (D.cv[slot] = document.createElement('canvas')); if (cv.width !== p.C.w || cv.height !== p.C.h) { cv.width = p.C.w; cv.height = p.C.h; }
    const g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(p.C.cur, 0, 0, cv.width, cv.height);
    tex.image = cv; tex.needsUpdate = true; R.initTexture(tex); D.shown[slot] = key;
  }
  const cr = (p, t) => (typeof p.crop === 'function' ? p.crop(t) : p.crop) || [0, 0, 1, 1];
  let tick = 0;
  const lerpHex = (a, b, k, out) => out.copy(srgb(a)).lerp(srgb(b), k);
  ST.frame = async function (t) {
    tick++; for (const n in CLIPS) { const C = CLIPS[n]; if (C.dec && C.used < tick - 90) { if (C.dec.state !== 'closed') C.dec.close(); if (C.cur) C.cur.close(); C.dec = null; C.cur = null; C.at = -1; C.fed = -1; } }
    const tone = ST.toneAt(t), A = LOOK[tone.a], B = LOOK[tone.b], k = tone.k, U = bg.material.uniforms;
    for (const q of ['top', 'bot', 'glow', 'tint']) lerpHex(A[q], B[q], k, U[q].value);
    U.glowK.value = A.glowK + (B.glowK - A.glowK) * k; U.tintK.value = A.tintK + (B.tintK - A.tintK) * k;
    // 墙上的光极慢地横移：周期 40 秒以上，只为底色不发死
    U.gp.value.set(0.5 + 0.16 * Math.sin(t / 9.1), 0.36 + 0.05 * Math.cos(t / 7.3)); U.tp.value.set(0.08 + 0.1 * Math.sin(t / 11.7 + 1), 0.06 + 0.06 * Math.cos(t / 8.9));
    scene.environment = ST.env[k > 0.5 ? tone.b : tone.a];
    camAt(t);
    for (const D of ST.devices) {
      const on = t >= D.from && t < D.to, p = on ? D.tr.at(t) : null, vis = on && p.o > 0.002; D.M.g.visible = vis; for (const s of D.sh) s.visible = vis && D.shadow; if (!vis) { if (D.cv) { D.tex.forEach((x) => { x.dispose(); x.image = null; }); D.cv = null; D.sized = null; D.shown = [null, null]; } continue; }
      const m = poseMatrix(D, p); D.M.g.matrixAutoUpdate = false; D.M.g.matrix.copy(m); D.M.g.matrixWorldNeedsUpdate = true;
      // 投影：两层，近处的实、远处的散
      const { W, H, P } = D.M, cx = Math.abs(Math.cos(p.ry * RAD)), sx = Math.abs(Math.sin(p.ry * RAD)), cy = Math.abs(Math.cos(p.rx * RAD)), sy = Math.abs(Math.sin(p.rx * RAD));
      const hw = (W * cx + P.d * sx) / 2 * p.s, hh = (H * cy + P.d * sy) / 2 * p.s, sk = A.shadow + (B.shadow - A.shadow) * k, lift = Math.max(6, p.lift + p.z * 0.5);
      const flat = Math.max(0, 1 - Math.abs(p.spin) / 12);
      [[0.55, 0.14, 0.55], [1.5, 0.55, 0.62]].forEach(([off, blur, al], i) => { const s = D.sh[i], u = s.material.uniforms, sig = Math.max(5, lift * blur * (i ? 1 : 0.9)); s.position.set(p.x - CX + (i ? 0 : 0), CY - p.y - lift * off * 0.55, p.z - 60); s.rotation.z = -p.rz * RAD; u.hs.value.set(hw * (i ? 0.965 : 0.99), hh * (i ? 0.965 : 0.99)); u.ext.value.set(hw + sig * 3.2, hh + sig * 3.2); u.r.value = (P.br || P.r) * p.s; u.sig.value = sig; u.a.value = sk * al * p.o * flat; u.c.value.copy(srgb(k > 0.5 ? B.shadowTint : A.shadowTint)); s.renderOrder = 1 + D.order * 10; });
      // 屏幕
      let cur = null, prev = null; for (const q of D.plays) { if (t < q.t) break; prev = cur; cur = q; }
      const su = D.M.mats.screen.uniforms; su.on.value = cur && cur.C ? 1 : 0; su.dim.value = p.dim;
      if (cur && cur.C) {
        const xk = cur.x > 0 && prev && prev.C ? Math.min(1, (t - cur.t) / cur.x) : 1;
        if (xk < 1) { await upload(D, 1, prev, t); su.a.value = D.tex[1]; su.ra.value = prev.turn; su.ca.value.set(...cr(prev, t)); await upload(D, 0, cur, t); su.b.value = D.tex[0]; su.rb.value = cur.turn; su.cb.value.set(...cr(cur, t)); su.k.value = EASE.io(xk); }
        else { await upload(D, 0, cur, t); su.a.value = D.tex[0]; su.ra.value = cur.turn; su.ca.value.set(...cr(cur, t)); su.k.value = 0; }
      }
      const fade = p.o < 0.999; D.M.g.traverse((q) => { if (q.isMesh && q.material !== D.M.mats.sheen && q.material !== D.M.mats.screen) { if (q.material.transparent !== fade) { q.material.transparent = fade; q.material.needsUpdate = true; } q.material.opacity = p.o; } });
      D.M.mats.screen.transparent = fade;
    }
    for (const fn of ST.hooks) fn(t);
    R.clear(); R.render(scene, cam);
  };
})();
