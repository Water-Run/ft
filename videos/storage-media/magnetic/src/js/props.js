// 道具库（系列共用部分）：三集共用的颜色、尺寸换算，以及多集都要用到的实物模型。
// 各集自己的实物写在 js/props_ep.js 里，用 W3.props.def(名字, (w, o) => ({ group, parts, size }), { label, note }) 登记。
//
// 约定：
//   · 尺寸：1 个单位 = 5 cm（W3.cm），按真实比例建模；需要放大看细节的部件由场景自己缩放
//   · 摆放：模型底面落在 y = 0（台面），在 XZ 平面里以原点为中心，正面朝 +Z
//   · 返回：{ group, parts: { 名字: Object3D }, size: [宽, 高, 深] }。parts 里是可以钉标签、可以单独做动作的部件
//   · 分解：部件的 userData.dir（方向）与 userData.k（距离倍数）给 W3.explode 用；userData.fixed 的部件不参与分解
//   · 材质与贴图：只用 W3.mat.* 与 W3.tex.*（固定种子），颜色取自 W3.col；不出现真实品牌与商标，印字只写「示意」
//   · 动作不在这里做：道具是静态的，入场、转动、分解由场景用 W3.pop / spin / explode / fromTo 登记
//   · 检视：node tools/propbench.js <名字|all> 截图检查形体与质感
//   · W3.THREE 是异步载入的：文件顶层不能写 const THREE = W3.THREE（那时还没有，页面会直接起不来），要在登记的函数里调用时再取
(function () {
  const W3 = window.W3;
  W3.cm = (v) => v * 0.2;            // 1 cm = 0.2 个单位
  W3.flat = { up: [-Math.PI / 2, 0, 0], down: [Math.PI / 2, 0, 0] };   // 让平躺在 XY 平面、朝 +Z 的几何体朝上 / 朝下
  W3.col = {
    ink: '#1b1d21', dim: '#55595f', accent: '#c2410c',                                           // 与版式一致
    paper: '#f3f0e8', print: '#f1eee6',                                                           // 纸、印字底
    shellDark: '#2a2c30', shellGrey: '#8f9195', shellLight: '#d8d5cc', shellBlue: '#33506f',      // 塑料外壳
    steel: '#c9ccd2', steelDark: '#7d8188', gold: '#d6a94a', copper: '#b87333',                  // 金属
    oxide: '#4b2e1e',                                                                            // 磁粉涂层
    pc: '#dfeaf2',                                                                               // 透明塑料（聚碳酸酯）
    pcb: '#2f5d4a', silicon: '#2b303b', epoxy: '#232428',                                        // 电路板、硅、封装
  };

  W3.props = W3.props || {};
  W3.props.meta = W3.props.meta || {};
  // 登记一件道具：build(w, o) 返回 { group, parts, size }；meta.label 是中文名，meta.note 是一句话说明，meta.partNames 是部件的中文名
  W3.props.def = function (name, build, meta = {}) {
    W3.props[name] = (w, o) => {
      const p = build(w, o || {});
      p.group.name = name; p.name = name;
      W3.props.meta[name].parts = Object.keys(p.parts || {});
      return p;
    };
    W3.props.meta[name] = { name, ...meta };
  };
  W3.props.report = () => Object.keys(W3.props.meta).map((n) => { const m = W3.props.meta[n]; return { name: n, label: m.label || '', note: m.note || '', parts: m.parts || [] }; });

  // ── 光盘：12 cm 直径、1.2 mm 厚（模型里厚度取 1.6 mm，便于看清边缘）。数据面朝上躺在台面上 ──
  // kind: 'cd'（铝反射层）| 'cdr'（染层）| 'dvd' | 'bd'。翻过来看标签面：场景里给 group.rotation.x = Math.PI
  const FILM = { cd: '#cfd2d8', cdr: '#86b596', dvd: '#b7bbc5', bd: '#93a8cc' };
  const PITCH = { cd: 1600, cdr: 1600, dvd: 740, bd: 320 };      // 轨距（nm）：决定衍射彩虹的张开角度
  const discLabel = (title, sub) => W3.tex.canvas(1024, 1024, (c, W, H) => {
    c.fillStyle = W3.col.print; c.fillRect(0, 0, W, H);
    c.lineWidth = 22; c.strokeStyle = W3.col.accent; c.beginPath(); c.arc(W / 2, H / 2, W * 0.452, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 3; c.strokeStyle = W3.col.ink; c.beginPath(); c.arc(W / 2, H / 2, W * 0.17, 0, Math.PI * 2); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = W3.col.ink; c.font = '900 124px "Serif SC"'; c.fillText(title, W / 2, H * 0.33);
    c.fillStyle = W3.col.dim; c.font = '500 46px "Sans SC"'; c.fillText(sub, W / 2, H * 0.445);
  });
  W3.props.def('disc', (w, o = {}) => {
    const THREE = W3.THREE, cm = W3.cm, g = W3.group(w);
    const kind = o.kind || 'cd', R = (o.d || 12) / 2, th = 0.16;
    // 聚碳酸酯基片：内孔 15 mm，靠近内孔有一圈凸起的叠放环
    const prof = [[0.75, 0.01], [R - 0.02, 0.01], [R, 0.03], [R, th - 0.02], [R - 0.02, th], [1.34, th], [1.3, th + 0.025], [1.22, th + 0.025], [1.18, th], [0.77, th], [0.75, th - 0.02], [0.75, 0.01]];
    const pc = W3.mesh(w, W3.lathe(prof.map(([r, y]) => [cm(r), cm(y)]), 160), W3.mat.glass(W3.col.pc, { opacity: 0.2 }), { parent: g, cast: false });
    // 金属反射层：贴在基片底面（数据面），从上面透过基片看到它的高光与衍射彩虹。它不接收阴影（薄层自遮挡会出现同心条纹）
    const film = W3.mesh(w, W3.ring(cm(1.5), cm(R - 0.14), 200), W3.mat.disc({ color: FILM[kind] || FILM.cd, pitch: PITCH[kind] || 1600 }), { parent: g, pos: [0, cm(0.022), 0], rot: W3.flat.up, receive: false });
    // 标签面：朝下
    const label = W3.mesh(w, new THREE.RingGeometry(cm(1.5), cm(R - 0.14), 128),
      new THREE.MeshPhysicalMaterial({ map: discLabel(o.title || '存储介质', o.sub || '光盘 · 示意模型'), roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
      { parent: g, pos: [0, cm(0.004), 0], rot: W3.flat.down, cast: false });
    pc.userData.dir = [0, 1, 0]; film.userData.dir = [0, 0, 0]; label.userData.dir = [0, -1, 0];
    return { group: g, parts: { pc, film, label }, size: [cm(2 * R), cm(th), cm(2 * R)] };
  }, { label: '光盘', note: '12 cm；kind 取 cd / cdr / dvd / bd；翻面看标签：rotation.x = π', partNames: { pc: '聚碳酸酯基片', film: '金属反射层', label: '标签面' } });

  // ── 一位数据：系列里贯穿三集的「同一件实物」，每集结尾把它交给下一种介质。1 cm 见方的小方块，强调色 ──
  W3.props.def('bit', (w, o = {}) => {
    const cm = W3.cm, g = W3.group(w), s = o.size || 1;
    const body = W3.mesh(w, W3.rbox(cm(s), cm(s), cm(s), cm(s * 0.16), 3), W3.mat.plastic(o.color || W3.col.accent, { rough: 0.35, clearcoat: 0.6, ccRough: 0.2 }), { parent: g, pos: [0, cm(s / 2), 0] });
    return { group: g, parts: { body }, size: [cm(s), cm(s), cm(s)] };
  }, { label: '一位数据', note: '系列贯穿的小方块（示意）；size 是边长（cm）' });

  // 一束光：从 from 到 to（[x, y, z]）的发光细柱，激光与电子流都用它。场景里用 W3.vis / fromTo 控制显隐、伸缩与移动。
  // o.color 颜色；o.r 半径（cm）；o.k 亮度倍数（大于 1 时颜色会过曝发亮）
  W3.beam = function (w, from, to, o = {}) {
    const THREE = W3.THREE, a = new THREE.Vector3(from[0], from[1], from[2]), b = new THREE.Vector3(to[0], to[1], to[2]), len = a.distanceTo(b), r = W3.cm(o.r || 0.05);
    const m = W3.mesh(w, new THREE.CylinderGeometry(1, 1, 1, 12, 1, true), W3.mat.glow(o.color || '#e11d2e', o.k != null ? o.k : 1.3), { cast: false, receive: false });
    m.scale.set(r, len, r);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
})();
