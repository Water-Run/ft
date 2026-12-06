// 这一集自己的实物模型：《旋转的光盘年代》——CD / CD-ROM / CD-R / DVD / 蓝光。
// 共用的颜色、尺寸换算与样板实物（disc / bit）在 props.js 里；这里只写本集特有的实物与机理模型。
// 约定见 props.js 开头；检视：node tools/propbench.js <名字|all>
(function () {
  const W3 = window.W3;
  const rnd = typeof seeded === 'function' ? seeded(2026) : (() => 0.5);

  // ══ 通用小件 ══

  // 透镜形凹坑的深度。pits: [{ x, z, len（沿轨长）, wid（横轨宽）, dep（深）}]，坐标是道具的局部单位
  const pitDip = (x, z, pits) => {
    let d = 0;
    for (const p of pits) {
      const dx = (x - p.x) / (p.len * 0.5), dz = (z - p.z) / (p.wid * 0.5);
      const r = Math.sqrt(dx * dx + dz * dz);
      if (r < 1) { const v = p.dep * (0.5 + 0.5 * Math.cos(Math.PI * r)); if (v > d) d = v; }
    }
    return d;
  };

  // 带坑的方块：顶面（连同侧面顶边）按坑形下凹，模型不裂
  const pitSlab = (w, h, d, pits, nx, nz) => {
    const g = new W3.THREE.BoxGeometry(w, h, d, nx, 1, nz);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getY(i) - h / 2) > 1e-6) continue;
      pos.setY(i, h / 2 - pitDip(pos.getX(i), pos.getZ(i), pits));
    }
    pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  };

  // 贴着起伏表面的一层薄膜：上下两面一起起伏（反射层就是这样贴着坑走的）
  const filmSlab = (w, h, d, pits, nx, nz) => {
    const g = new W3.THREE.BoxGeometry(w, h, d, nx, 1, nz);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (Math.abs(Math.abs(y) - h / 2) > 1e-6) continue;
      pos.setY(i, y - pitDip(pos.getX(i), pos.getZ(i), pits));
    }
    pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  };

  // 一个坑的碗形网格（下半球，开口朝上；双面材质才看得见凹面）
  const pitBowl = (len, wid, dep) => {
    const g = new W3.THREE.SphereGeometry(1, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    g.scale(len * 0.5, dep, wid * 0.5);
    return g;
  };

  // 把一块直的板弯成圆弧（光轨是一段螺旋，靠近看是略带弧度的带子）
  const bendArc = (g, R) => {
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      pos.setX(i, R * Math.sin(x / R));
      pos.setZ(i, z + R * (1 - Math.cos(x / R)));
    }
    pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  };

  // 贴图缓存（同一张贴图只画一次）
  const texCache = {};
  const tx = (k, f) => (texCache[k] || (texCache[k] = f()));

  // ══ 本集的材质（向 W3.mat 的风格靠拢；共用层没有的能力就地实现）══
  const M = {
    // 聚碳酸酯基片：半透明，能看见里面的坑
    pc: () => new W3.THREE.MeshPhysicalMaterial({ color: '#cfe1ee', roughness: 0.2, metalness: 0, transparent: true, opacity: 0.55, clearcoat: 0.9, clearcoatRoughness: 0.1, depthWrite: true, side: W3.THREE.DoubleSide }),
    // 铝反射层（压印 CD 的数据层）
    alu: () => new W3.THREE.MeshPhysicalMaterial({ color: '#c3c8d0', metalness: 0.88, roughness: 0.36, anisotropy: 0.75, anisotropyRotation: Math.PI / 2, clearcoat: 0.4, clearcoatRoughness: 0.14, envMap: W3.env, envMapIntensity: 0.6 }),
    // 保护漆
    lacquer: () => new W3.THREE.MeshPhysicalMaterial({ color: '#eef3f7', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, depthWrite: false }),
    // CD-R 的有机染料层（深绿）
    dye: () => new W3.THREE.MeshPhysicalMaterial({ color: '#2c6b4c', roughness: 0.2, metalness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.12 }),
    // CD-RW 的相变合金层：反射率低，整张盘更暗
    phase: () => new W3.THREE.MeshPhysicalMaterial({ color: '#585d64', roughness: 0.45, metalness: 0.8 }),
    // 坑的碗面（双面）
    pit: () => new W3.THREE.MeshPhysicalMaterial({ color: '#7f858d', metalness: 0.8, roughness: 0.5, side: W3.THREE.DoubleSide }),
    // 镀锌钢皮（机壳）
    steel: () => new W3.THREE.MeshPhysicalMaterial({ color: '#b6bac1', metalness: 1, roughness: 0.52, roughnessMap: tx('steelRough', () => W3.tex.brushed(512, 5, 110, 205)) }),
    // 深色哑光塑料
    shell: () => W3.mat.plastic('#2a2c30', { rough: 0.55, clearcoat: 0.12, ccRough: 0.5 }),
    // 电路板
    pcb: () => W3.mat.plastic('#2f5d4a', { rough: 0.6, clearcoat: 0.1, ccRough: 0.6 }),
    // 镍（压模）
    nickel: () => new W3.THREE.MeshPhysicalMaterial({ color: '#a4aab2', metalness: 1, roughness: 0.3, roughnessMap: tx('nickelRough', () => W3.tex.brushed(512, 9, 90, 190)) }),
  };

  // ══ 1. 光盘的分层剖面 ══
  // 从盘面切下的一块，层序自下而上：基片 → 反射层 →（保护漆 / 粘合层 / 保护层）→ 印刷层。
  // 凹坑压印在基片上：反射层贴着坑一起起伏，所以剖面上能看到反射层跟着坑往下走。
  const DL_SPEC = {
    cd: {
      cn: '压印 CD', note: '压印 CD 的分层剖面（示意，厚度与坑深放大）：基片压出凹坑，覆铝反射层，再涂保护漆与印刷层',
      layers: [
        { key: 'substrate', cn: '聚碳酸酯基片', kind: 'sub', h: 0.34, front: 0.65, mat: 'pc' },
        { key: 'metal', cn: '铝反射层', kind: 'film', h: 0.035, front: 0.30, mat: 'alu' },
        { key: 'lacquer', cn: '保护漆', kind: 'plain', h: 0.045, front: 0.05, mat: 'lacquer' },
        { key: 'label', cn: '印刷层', kind: 'plain', h: 0.05, front: -0.25, mat: 'label' },
      ],
    },
    cdr: {
      cn: 'CD-R', note: 'CD-R 的分层剖面（示意，厚度与坑深放大）：记录层是有机染料，不是压出来的坑，靠刻录时烧出深浅',
      layers: [
        { key: 'substrate', cn: '聚碳酸酯基片', kind: 'sub', h: 0.34, front: 0.65, mat: 'pc' },
        { key: 'metal', cn: '有机染料层', kind: 'film', h: 0.035, front: 0.30, mat: 'dye' },
        { key: 'lacquer', cn: '保护漆', kind: 'plain', h: 0.045, front: 0.05, mat: 'lacquer' },
        { key: 'label', cn: '印刷层', kind: 'plain', h: 0.05, front: -0.25, mat: 'label' },
      ],
    },
    cdrw: {
      cn: 'CD-RW', note: 'CD-RW 的分层剖面（示意，厚度与坑深放大）：记录层是相变合金，反射率低，整张盘看上去更暗',
      layers: [
        { key: 'substrate', cn: '聚碳酸酯基片', kind: 'sub', h: 0.34, front: 0.65, mat: 'pc' },
        { key: 'metal', cn: '相变合金层', kind: 'film', h: 0.035, front: 0.30, mat: 'phase' },
        { key: 'lacquer', cn: '保护漆', kind: 'plain', h: 0.045, front: 0.05, mat: 'lacquer' },
        { key: 'label', cn: '印刷层', kind: 'plain', h: 0.05, front: -0.25, mat: 'label' },
      ],
    },
    dvd: {
      cn: 'DVD', note: 'DVD 的分层剖面（示意，厚度与坑深放大）：两张 0.6 mm 基片粘合，记录层在中间的界面上',
      layers: [
        { key: 'substrate', cn: '下基片（0.6 mm）', kind: 'sub', h: 0.16, front: 0.65, mat: 'pc' },
        { key: 'metal', cn: '反射层', kind: 'film', h: 0.035, front: 0.30, mat: 'alu' },
        { key: 'bond', cn: '粘合层', kind: 'plain', h: 0.025, front: 0.05, mat: 'lacquer' },
        { key: 'substrate2', cn: '上基片（0.6 mm）', kind: 'plain', h: 0.16, front: 0.30, mat: 'pc' },
        { key: 'label', cn: '印刷层', kind: 'plain', h: 0.05, front: -0.25, mat: 'label' },
      ],
    },
    bd: {
      cn: '蓝光', note: '蓝光的分层剖面（示意，厚度与坑深放大）：记录层做在基片上，再盖 0.1 mm 的保护层',
      layers: [
        { key: 'label', cn: '印刷层（另一面）', kind: 'plain', h: 0.02, front: 0.65, mat: 'label' },
        { key: 'substrate', cn: '聚碳酸酯基片', kind: 'sub', h: 0.34, front: 0.65, mat: 'pc' },
        { key: 'metal', cn: '记录层', kind: 'film', h: 0.03, front: 0.30, mat: 'alu' },
        { key: 'lacquer', cn: '保护层（0.1 mm）', kind: 'plain', h: 0.06, front: 0.05, mat: 'lacquer' },
      ],
    },
  };

  // 印刷层的通用字样（不出现厂商名）
  const labelTex = (cn) => tx('label_' + cn, () => W3.tex.canvas(1024, 208, (c, W, H) => {
    c.fillStyle = '#f1eee6'; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(27,29,33,0.05)';
    for (let i = 0; i < 900; i++) c.fillRect(rnd() * W, rnd() * H, 2, 2);
    c.fillStyle = '#c2410c';
    c.fillRect(24, 24, 150, 6);
    c.fillRect(W - 174, H - 30, 150, 6);
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#1b1d21'; c.font = '700 44px "Serif SC"'; c.fillText('数据', 30, H * 0.50);
    c.textAlign = 'right'; c.fillStyle = '#55595f'; c.font = '500 26px "Sans SC"'; c.fillText(cn + ' · 分层剖面 · 示意', W - 30, H * 0.50);
  }));

  W3.props.def('discLayers', (w, o = {}) => {
    const kind = String(o.kind || 'cd').toLowerCase();
    const spec = DL_SPEC[kind] || DL_SPEC.cd;
    const g = W3.group(w);
    const W = o.w || 2.0, D = 1.3, zB = -D / 2;
    const parts = {};

    // 坑：两排。一排正好在反射层的前缘上（反射层跟着坑往下走），一排露在基片上（看得清坑的形状）
    const rowA = [], rowB = [];
    const lenA = [0.16, 0.26, 0.20, 0.30, 0.14], lenB = [0.22, 0.15, 0.28, 0.18];
    for (let i = 0; i < 5; i++) rowA.push({ x: -0.8 + i * 0.4, z: 0.16, len: lenA[i], wid: 0.075, dep: 0.028 });
    for (let i = 0; i < 4; i++) rowB.push({ x: -0.62 + i * 0.41, z: 0.47, len: lenB[i], wid: 0.075, dep: 0.028 });
    const pits = rowA.concat(rowB);
    const pitMat = M.pit();

    const GAP = 0.009;    // 层间的缝（面重合会打架）
    let y = 0;
    for (const lay of spec.layers) {
      const depth = lay.front - zB, cz = (lay.front + zB) / 2;
      const local = pits.map((p) => ({ x: p.x, z: p.z - cz, len: p.len, wid: p.wid, dep: p.dep }));
      let mesh;
      if (lay.kind === 'sub') {
        mesh = W3.mesh(w, pitSlab(W, lay.h, depth, local, 88, 56), M.pc(), { parent: g, pos: [0, y + lay.h / 2, cz] });
      } else if (lay.kind === 'film') {
        mesh = W3.mesh(w, filmSlab(W, lay.h, depth, local, 88, 56), M[lay.mat](), { parent: g, pos: [0, y + lay.h / 2, cz] });
      } else if (lay.mat === 'label') {
        mesh = W3.mesh(w, W3.rbox(W, lay.h, depth, 0.012, 2),
          new W3.THREE.MeshPhysicalMaterial({ map: labelTex(spec.cn), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
          { parent: g, pos: [0, y + lay.h / 2, cz] });
      } else {
        mesh = W3.mesh(w, W3.rbox(W, lay.h, depth, Math.min(lay.h * 0.3, 0.018), 2), M[lay.mat](), { parent: g, pos: [0, y + lay.h / 2, cz] });
      }
      mesh.position.y = y + lay.h / 2 + GAP;
      parts[lay.key] = mesh;
      // 分解图：反射层往上抬，基片往下沉
      const FAN = { metal: [0, 1, 0.2], lacquer: [0, 1, -0.5], label: [0, 1, -1.0], bond: [0, 1, 0.6], substrate2: [0, 1, 1.0] };
      if (FAN[lay.key]) mesh.userData.dir = FAN[lay.key];
      if (lay.key === 'substrate') mesh.userData.dir = [0, -1, 0];
      y += lay.h + GAP;
    }

    // 坑（露在基片上的那一排，做成碗面，便于单独钉标签或高亮）
    const pitGroup = W3.group(w, g);
    for (const p of rowB) {
      const m = W3.mesh(w, pitBowl(p.len * 0.94, p.wid * 0.94, p.dep * 0.96), pitMat, { parent: pitGroup, pos: [p.x, 0.34, p.z], cast: false });
      m.userData.dir = [0, 0.3, 1];
    }
    parts.pits = pitGroup;

    return {
      group: g, parts, size: [W, y, D],
      pitEdges: rowB.map((p) => ({ x0: p.x - p.len / 2, x1: p.x + p.len / 2, z: p.z, len: p.len })),
    };
  }, {
    label: '光盘分层剖面',
    note: 'kind 取 cd / cdr / cdrw / dvd / bd；阶梯式切开，厚度与坑深放大（示意）',
    partNames: { substrate: '聚碳酸酯基片', metal: '反射层 / 记录层', lacquer: '保护漆 / 保护层', label: '印刷层', bond: '粘合层', substrate2: '上基片', pits: '凹坑' },
  });

  // ══ 2. 放大的一段光轨 ══
  // 一条略带弧度的光轨，坑长从 3T 到 11T 不等。除 parts 外返回 pitEdges（每个坑沿轨道的起止坐标）。
  const TRACK_PITS = [6, 3, 11, 4, 7, 5, 9, 3, 8, 10];      // 坑长（单位 T）
  const TRACK_LANDS = [3, 5, 4, 3, 6, 7, 3, 4, 3, 5];        // 坑间的平面（单位 T）

  W3.props.def('track', (w, o = {}) => {
    const kind = String(o.kind || 'cd').toLowerCase();
    const g = W3.group(w);
    const T = kind === 'bd' ? 0.03 : 0.042;     // 一个位时钟周期的长度（示意放大）
    const R = 6.0;                              // 螺旋轨道在盘上的曲率半径（放大后只留一点弧）
    const halfW = 0.12;                         // 光轨的宽度（示意）
    const top = 0.09;                           // 平面（land）的高度
    const dep = 0.030;                          // 坑深（示意放大）

    // 沿轨道排布坑与平面
    const segs = [];
    let s = 0;
    for (let i = 0; i < TRACK_PITS.length; i++) {
      const pl = TRACK_PITS[i] * T;
      segs.push({ t: 'pit', s0: s, s1: s + pl, len: pl });
      s += pl;
      const ll = TRACK_LANDS[i] * T;
      segs.push({ t: 'land', s0: s, s1: s + ll, len: ll });
      s += ll;
    }
    const total = s, x0 = -total / 2;
    const pits = segs.filter((q) => q.t === 'pit').map((q) => ({
      x: x0 + (q.s0 + q.s1) / 2, z: 0, len: q.len, wid: 0.075, dep,
    }));

    // 轨道的板：直板挖坑后弯成弧
    const geo = pitSlab(total, top, halfW * 2, pits, 260, 12);
    bendArc(geo, R);
    const stripMat = kind === 'bd'
      ? new W3.THREE.MeshPhysicalMaterial({ color: '#8fa4c8', metalness: 0.85, roughness: 0.38, anisotropy: 0.8, anisotropyRotation: Math.PI / 2, clearcoat: 0.5, envMap: W3.env, envMapIntensity: 0.6 })
      : new W3.THREE.MeshPhysicalMaterial({ color: '#b4b9c0', metalness: 0.85, roughness: 0.38, anisotropy: 0.85, anisotropyRotation: Math.PI / 2, clearcoat: 0.45, envMap: W3.env, envMapIntensity: 0.6 });
    const strip = W3.mesh(w, geo, stripMat, { parent: g, pos: [0, top / 2, 0] });

    // 帧的刻线（可选，o.frames）：横跨轨道的一排细线，合在一个网格里
    const frames = o.frames || 0;   // o.frames：沿轨道的帧刻线（讲「一个扇区 98 帧」时用）
    const frameGroup = W3.group(w, g);
    if (frames > 0) {
      const pos = [], idx = [], half = 0.005;
      for (let i = 0; i <= frames; i++) {
        const x = x0 + (total * i) / frames, th = x / R;
        const cx = R * Math.sin(th), cz = R * (1 - Math.cos(th));
        const ux = Math.sin(th), uz = -Math.cos(th);      // 径向（横轨方向）
        const tx2 = Math.cos(th), tz2 = Math.sin(th);      // 切向（沿轨方向）
        const b = pos.length / 3;
        for (const r of [-1, 1]) for (const s of [-1, 1]) {
          pos.push(cx + ux * halfW * r + tx2 * half * s, top + 0.0015, cz + uz * halfW * r + tz2 * half * s);
        }
        idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      const fg = new W3.THREE.BufferGeometry();
      fg.setAttribute('position', new W3.THREE.Float32BufferAttribute(pos, 3));
      fg.setIndex(idx); fg.computeVertexNormals(); fg.computeBoundingSphere();
      W3.mesh(w, fg, new W3.THREE.MeshBasicMaterial({ color: new W3.THREE.Color('#1b1d21'), side: W3.THREE.DoubleSide, toneMapped: false }), { parent: frameGroup, cast: false, receive: false });
    }

    // 坑的碗面（贴在坑里，便于高亮或单独钉标签）
    const pitGroup = W3.group(w, g);
    const pitMat = M.pit();
    for (const p of pits) {
      const cx = x0 + 0 + (p.x - x0);            // 弯之前的位置
      const b = W3.mesh(w, pitBowl(p.len * 0.97, p.wid * 0.97, dep * 0.96), pitMat, { parent: pitGroup, pos: [cx, top, 0], cast: false });
      b.rotation.y = -cx / R;
      const bx = R * Math.sin(cx / R), bz = R * (1 - Math.cos(cx / R));
      b.position.set(bx, top, bz);
    }

    // 激光光斑：沿轨道移动的亮点（场景用 fromTo 推它）
    const spot = W3.group(w, g);
    const dot = W3.mesh(w, new W3.THREE.CircleGeometry(0.022, 24), W3.mat.glow('#ff4a24', 2.2), { parent: spot, rot: W3.flat.up, cast: false, receive: false });
    const halo = W3.mesh(w, new W3.THREE.CircleGeometry(0.07, 24), new W3.THREE.MeshBasicMaterial({ color: new W3.THREE.Color('#ff4a24'), transparent: true, opacity: 0.22, toneMapped: false, depthWrite: false }), { parent: spot, rot: W3.flat.up, cast: false, receive: false });
    spot.position.set(0, top + 0.02, 0);
    halo.renderOrder = 2;

    // 轨道中心线：场景据此推光斑
    const path = [];
    for (let i = 0; i <= 60; i++) {
      const x = x0 + (total * i) / 60;
      path.push([R * Math.sin(x / R), top + 0.02, R * (1 - Math.cos(x / R))]);
    }
    const pathAt = (u) => {
      const x = x0 + total * Math.max(0, Math.min(1, u));
      return [R * Math.sin(x / R), top + 0.02, R * (1 - Math.cos(x / R))];
    };
    const pitEdges = segs.filter((q) => q.t === 'pit').map((q) => {
      const a = x0 + q.s0, b = x0 + q.s1;
      return {
        s0: q.s0, s1: q.s1, len: q.len,
        x0: R * Math.sin(a / R), z0: R * (1 - Math.cos(a / R)),
        x1: R * Math.sin(b / R), z1: R * (1 - Math.cos(b / R)),
      };
    });

    const parts = { strip, pits: pitGroup, spot };
    if (frames > 0) parts.frames = frameGroup;
    return {
      group: g, parts, size: [total, top, 0.5],
      pitEdges, path, pathAt, kind,
    };
  }, {
    label: '光轨（放大）',
    note: 'kind 取 cd / bd；坑长 3T–11T；pitEdges 给出每个坑沿轨道的起止坐标，pathAt(u) 给出光斑位置',
    partNames: { strip: '光轨', pits: '凹坑', spot: '激光光斑', frames: '帧的刻线' },
  });

  // ══ 3. 光学拾音头 ══
  // 激光二极管 → 准直透镜 → 分光棱镜 → 物镜 → 盘面；回来的一路经棱镜转向反射镜，再进光电二极管。
  W3.props.def('pickup', (w, o = {}) => {
    const g = W3.group(w);
    const parts = {}, names = {};
    const Y = 0.26;          // 光路的高度
    const glass = W3.mat.glass('#cfe4f2', { opacity: 0.45 });

    // 滑台（拾音头的底板与骨架，中间让物镜伸出去）
    const sled = W3.group(w, g);
    const plate = (x, wdt) => W3.mesh(w, W3.rbox(wdt, 0.05, 0.72, 0.012, 2), M.shell(), { parent: sled, pos: [x, 0.21, 0] });
    plate(-0.40, 0.46); plate(0.40, 0.46);
    W3.mesh(w, W3.rbox(0.30, 0.05, 0.72, 0.012, 2), M.shell(), { parent: sled, pos: [0, 0.21, -0.30] });   // 后横梁
    W3.mesh(w, W3.rbox(1.30, 0.035, 0.10, 0.01, 2), M.pcb(), { parent: sled, pos: [0, 0.255, -0.30] });     // 电路板
    for (let i = 0; i < 3; i++) W3.mesh(w, W3.rbox(0.10, 0.035, 0.07, 0.008, 1), M.shell(), { parent: sled, pos: [-0.42 + i * 0.16, 0.29, -0.30] });
    parts.sled = sled; names.sled = '滑台底板';

    // 激光二极管：小金属罐，前面有出光窗
    const laser = W3.group(w, g);
    W3.mesh(w, W3.rbox(0.20, 0.14, 0.16, 0.012, 2), M.steel(), { parent: laser, pos: [-0.52, Y, 0] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), W3.mat.glow('#ff4a24', 1.4), { parent: laser, pos: [-0.415, Y, 0], rot: [0, 0, Math.PI / 2], cast: false });
    for (let i = 0; i < 3; i++) W3.mesh(w, W3.rbox(0.016, 0.05, 0.016, 0.004, 1), M.steel(), { parent: laser, pos: [-0.56 + i * 0.04, Y - 0.095, 0] });
    parts.laser = laser; names.laser = '激光二极管';

    // 准直透镜
    const lens = W3.group(w, g);
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.062, 0.062, 0.035, 24), glass, { parent: lens, pos: [-0.27, Y, 0], rot: [0, 0, Math.PI / 2], cast: false });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.075, 0.075, 0.03, 24), M.shell(), { parent: lens, pos: [-0.27, Y, 0], rot: [0, 0, Math.PI / 2] });
    parts.lens = lens; names.lens = '准直透镜';

    // 分光棱镜
    const splitter = W3.group(w, g);
    W3.mesh(w, new W3.THREE.BoxGeometry(0.13, 0.13, 0.13), glass, { parent: splitter, pos: [0, Y, 0], rot: [0, 0, Math.PI / 4], cast: false });
    parts.splitter = splitter; names.splitter = '分光棱镜';

    // 反射镜（把回光折向光电二极管）
    const mirror = W3.group(w, g);
    W3.mesh(w, W3.rbox(0.10, 0.10, 0.012, 0.004, 1), M.steel(), { parent: mirror, pos: [0.40, Y, 0], rot: [0, 0, Math.PI / 4] });
    parts.mirror = mirror; names.mirror = '反射镜';

    // 光电二极管
    const photodiode = W3.group(w, g);
    W3.mesh(w, W3.rbox(0.14, 0.075, 0.12, 0.008, 1), M.shell(), { parent: photodiode, pos: [0.40, Y - 0.10, 0] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.026, 0.026, 0.02, 16), new W3.THREE.MeshPhysicalMaterial({ color: '#2b303b', metalness: 0.2, roughness: 0.15, clearcoat: 1 }), { parent: photodiode, pos: [0.40, Y - 0.055, 0] });
    parts.photodiode = photodiode; names.photodiode = '光电二极管';

    // 物镜（装在二维执行器里）
    const objective = W3.group(w, g);
    const barrel = W3.lathe([[0.0, 0.0], [0.075, 0.0], [0.075, 0.03], [0.058, 0.075], [0.058, 0.13], [0.03, 0.15], [0.0, 0.15]], 40);
    W3.mesh(w, barrel, M.shell(), { parent: objective, pos: [0, 0.0, 0] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.052, 0.052, 0.022, 28), new W3.THREE.MeshPhysicalMaterial({ color: '#9fc8e8', metalness: 0, roughness: 0.03, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.02 }), { parent: objective, pos: [0, 0.012, 0] });
    parts.objective = objective; names.objective = '物镜';

    // 二维执行器：四根悬丝、两组线圈、四块磁铁
    const actuator = W3.group(w, g);
    const post = (x, z) => {
      W3.mesh(w, W3.rbox(0.09, 0.11, 0.09, 0.012, 1), W3.mat.metal(W3.col.steel, { metalness: 0.95, rough: 0.38 }), { parent: actuator, pos: [x, 0.30, z] });
      W3.mesh(w, new W3.THREE.CylinderGeometry(0.006, 0.006, 0.20, 8), W3.mat.metal(W3.col.steel, { metalness: 1, rough: 0.2 }), { parent: actuator, pos: [x, 0.245, z] });
    };
    post(-0.24, -0.17); post(-0.24, 0.17); post(0.24, -0.17); post(0.24, 0.17);
    // 悬丝：从四块磁铁拉到中间的物镜架
    const wire = (ax, az, bx, bz) => {
      const m = W3.mesh(w, new W3.THREE.CylinderGeometry(0.005, 0.005, 1, 6), W3.mat.metal(W3.col.steel, { metalness: 1, rough: 0.25 }), { parent: actuator });
      const A = new W3.THREE.Vector3(ax, 0.34, az), B = new W3.THREE.Vector3(bx, 0.15, bz), d = B.clone().sub(A);
      m.scale.set(1, d.length(), 1);
      m.position.copy(A).add(B).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new W3.THREE.Vector3(0, 1, 0), d.clone().normalize());
      return m;
    };
    wire(-0.24, -0.17, -0.07, -0.05); wire(-0.24, 0.17, -0.07, 0.05);
    wire(0.24, -0.17, 0.07, -0.05); wire(0.24, 0.17, 0.07, 0.05);
    // 物镜架与线圈
    W3.mesh(w, W3.rbox(0.16, 0.035, 0.12, 0.01, 1), M.shell(), { parent: actuator, pos: [0, 0.155, 0] });
    for (const sx of [-1, 1]) {
      const coil = W3.mesh(w, new W3.THREE.TorusGeometry(0.042, 0.014, 10, 22), W3.mat.metal(W3.col.copper, { metalness: 0.9, rough: 0.35 }), { parent: actuator, pos: [sx * 0.12, 0.15, 0], rot: [Math.PI / 2, 0, 0] });
      coil.userData.dir = [sx, 0.2, 0];
    }
    parts.actuator = actuator; names.actuator = '二维执行器';

    // 光路（场景用 W3.beam 画）：从激光到物镜，再到光电二极管
    const optics = [
      { from: [-0.40, Y, 0], to: [-0.27, Y, 0], n: '准直' },
      { from: [-0.27, Y, 0], to: [0, Y, 0], n: '入射' },
      { from: [0, Y - 0.065, 0], to: [0, 0.15, 0], n: '下行' },
      { from: [0, 0.15, 0], to: [0, 0, 0], n: '入物镜' },
      { from: [0, 0, 0], to: [0, 0.15, 0], n: '回光' },
      { from: [0, Y, 0], to: [0.40, Y, 0], n: '转向' },
      { from: [0.40, Y, 0], to: [0.40, Y - 0.055, 0], n: '进二极管' },
    ];

    return {
      group: g, parts, size: [1.3, 0.38, 0.8],
      optics, beamColor: '#ff4a24',
      focus: [0, 0, 0],      // 物镜的焦点：盘面所在的高度（道具局部坐标）
    };
  }, {
    label: '光学拾音头',
    note: '示意，尺寸放大；optics 给出光路各段，场景用 W3.beam 画；focus 是盘面高度（局部坐标）',
    partNames: { sled: '滑台底板', laser: '激光二极管', lens: '准直透镜', splitter: '分光棱镜', mirror: '反射镜', photodiode: '光电二极管', objective: '物镜', actuator: '二维执行器' },
  });

  // ══ 4. 光驱机芯 ══
  W3.props.def('drive', (w, o = {}) => {
    const g = W3.group(w);
    const parts = {};
    const kind = o.kind || 'cd';

    // 底壳
    const chassis = W3.group(w, g);
    W3.mesh(w, W3.rbox(2.9, 0.05, 2.66, 0.015, 2), M.steel(), { parent: chassis, pos: [0, 0.025, -0.12] });
    for (const sx of [-1, 1]) W3.mesh(w, W3.rbox(0.05, 0.40, 2.66, 0.012, 2), M.steel(), { parent: chassis, pos: [sx * 1.42, 0.20, -0.12] });
    // 后板：接口、跳线、散热孔
    W3.mesh(w, W3.rbox(2.9, 0.52, 0.05, 0.012, 2), M.steel(), { parent: chassis, pos: [0, 0.26, -1.40] });
    W3.mesh(w, W3.rbox(0.52, 0.13, 0.06, 0.006, 1), W3.mat.plastic('#1d1f22', { rough: 0.6 }), { parent: chassis, pos: [-0.55, 0.16, -1.43] });
    W3.mesh(w, W3.rbox(0.30, 0.16, 0.06, 0.006, 1), W3.mat.plastic('#1d1f22', { rough: 0.6 }), { parent: chassis, pos: [0.15, 0.14, -1.43] });
    W3.mesh(w, W3.rbox(0.22, 0.07, 0.05, 0.004, 1), W3.mat.plastic('#c9ccd2', { rough: 0.5 }), { parent: chassis, pos: [0.72, 0.12, -1.43] });
    for (let i = 0; i < 7; i++) W3.mesh(w, W3.rbox(0.06, 0.20, 0.02, 0.004, 1), W3.mat.plastic('#141517', { rough: 0.8 }), { parent: chassis, pos: [0.52 + i * 0.12, 0.34, -1.43], cast: false });
    // 前脸：托盘口、弹出键、耳机孔、音量旋钮、指示灯
    W3.mesh(w, W3.rbox(2.9, 0.80, 0.06, 0.015, 2), M.steel(), { parent: chassis, pos: [0, 0.40, 1.30] });
    W3.mesh(w, W3.rbox(2.30, 0.055, 0.10, 0.01, 1), W3.mat.plastic('#141517', { rough: 0.8 }), { parent: chassis, pos: [0, 0.66, 1.30], cast: false });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.05, 0.05, 0.05, 20), W3.mat.plastic('#3a3d42', { rough: 0.4, clearcoat: 0.4 }), { parent: chassis, pos: [1.12, 0.22, 1.30], rot: [Math.PI / 2, 0, 0] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.032, 0.032, 0.04, 16), W3.mat.plastic('#141517', { rough: 0.7 }), { parent: chassis, pos: [0.86, 0.22, 1.30], rot: [Math.PI / 2, 0, 0] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.05, 0.05, 0.04, 20), W3.mat.plastic('#d8d5cc', { rough: 0.35, clearcoat: 0.5 }), { parent: chassis, pos: [1.26, 0.22, 1.30], rot: [Math.PI / 2, 0, 0] });
    W3.mesh(w, new W3.THREE.CircleGeometry(0.018, 16), W3.mat.glow(W3.col.accent, 1.6), { parent: chassis, pos: [-1.22, 0.22, 1.335], cast: false });
    // 螺丝
    for (const p of [[-1.30, 0.06, -1.30], [1.30, 0.06, -1.30], [-1.30, 0.06, 1.05], [1.30, 0.06, 1.05]]) {
      W3.mesh(w, new W3.THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), W3.mat.metal('#8f939a', { metalness: 1, rough: 0.35 }), { parent: chassis, pos: p });
    }
    parts.chassis = chassis;

    // 主轴电机
    const spindle = W3.group(w, g);
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.32, 0.34, 0.24, 40), M.shell(), { parent: spindle, pos: [0, 0.17, -0.10] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.24, 0.24, 0.05, 40), M.steel(), { parent: spindle, pos: [0, 0.315, -0.10] });
    W3.mesh(w, new W3.THREE.TorusGeometry(0.17, 0.035, 12, 40), W3.mat.plastic('#3c3f44', { rough: 0.5 }), { parent: spindle, pos: [0, 0.355, -0.10], rot: [Math.PI / 2, 0, 0] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(0.05, 0.05, 0.10, 16), W3.mat.metal(W3.col.steel, { metalness: 1, rough: 0.25 }), { parent: spindle, pos: [0, 0.40, -0.10] });
    parts.spindle = spindle;

    // 盘（调用共用的 disc；数据面朝上，拾音头从上方读透明的一面）
    const disc = W3.props.disc(w, { kind, title: '数据', sub: '光盘 · 示意模型' });
    disc.group.position.set(0, 0.40, -0.10);
    parts.disc = disc.group;

    // 导轨
    const rails = W3.group(w, g);
    for (const sx of [-1, 1]) {
      W3.mesh(w, new W3.THREE.CylinderGeometry(0.028, 0.028, 2.10, 14), W3.mat.metal(W3.col.steel, { metalness: 1, rough: 0.18 }), { parent: rails, pos: [sx * 1.26, 0.44, -0.05], rot: [Math.PI / 2, 0, 0] });
      for (const sz of [-0.95, 0.85]) W3.mesh(w, W3.rbox(0.10, 0.14, 0.10, 0.012, 1), M.shell(), { parent: rails, pos: [sx * 1.26, 0.07, sz] });
    }
    parts.rails = rails;

    // 滑台：骑在导轨上，带着拾音头一起走
    const sled = W3.group(w, g);
    for (const sx of [-1, 1]) W3.mesh(w, W3.rbox(0.14, 0.13, 0.46, 0.014, 2), M.shell(), { parent: sled, pos: [sx * 1.26, 0.47, 0.30] });
    for (const sx of [-1, 1]) W3.mesh(w, W3.rbox(0.60, 0.035, 0.52, 0.01, 2), M.steel(), { parent: sled, pos: [sx * 0.96, 0.545, 0.30] });
    // 拾音头装在滑台中间（物镜的焦点落在盘面上）
    const pick = W3.props.pickup(w, {});
    pick.group.position.set(0, 0.40 + 0.032, 0.30);
    sled.add(pick.group);
    parts.sled = sled;

    // 托盘（拉出一半，示意装载路径）
    const tray = W3.group(w, g);
    const trayMat = W3.mat.plastic('#5d6167', { rough: 0.5, clearcoat: 0.2, ccRough: 0.45 });
    W3.mesh(w, W3.rbox(2.70, 0.04, 1.45, 0.012, 2), trayMat, { parent: tray, pos: [0, 0.375, 1.62] });
    W3.mesh(w, new W3.THREE.TorusGeometry(1.18, 0.035, 12, 56), trayMat, { parent: tray, pos: [0, 0.395, 1.20], rot: [Math.PI / 2, 0, 0] });
    W3.mesh(w, W3.rbox(2.70, 0.18, 0.05, 0.012, 2), trayMat, { parent: tray, pos: [0, 0.44, 2.32] });
    parts.tray = tray;

    return { group: g, parts, size: [2.9, 0.80, 3.4] };
  }, {
    label: '光驱机芯',
    note: '示意，剖开机壳：盘面朝上，拾音头在盘面之上；sled 可沿导轨前后移动',
    partNames: { chassis: '底壳', spindle: '主轴电机', disc: '光盘', rails: '导轨', sled: '滑台', tray: '托盘' },
  });

  // ══ 5. CD 盒（jewel case）══
  W3.props.def('jewelCase', (w, o = {}) => {
    const g = W3.group(w);
    const parts = {};
    const W = 2.84, D = 2.50, shell = W3.mat.glass('#dfeaf2', { opacity: 0.16 });

    // 盒身（下半）：底板 + 四壁
    const box = W3.group(w, g);
    W3.mesh(w, W3.rbox(W, 0.025, D, 0.01, 2), shell, { parent: box, pos: [0, 0.0125, 0] });
    for (const sz of [-1, 1]) W3.mesh(w, W3.rbox(W, 0.075, 0.03, 0.008, 2), shell, { parent: box, pos: [0, 0.062, sz * (D / 2 - 0.015)] });
    for (const sx of [-1, 1]) W3.mesh(w, W3.rbox(0.03, 0.075, D, 0.008, 2), shell, { parent: box, pos: [sx * (W / 2 - 0.015), 0.062, 0] });
    // 盒盖：沿后缘翻开
    const lidPivot = W3.group(w, g);
    lidPivot.position.set(0, 0.10, -D / 2);
    lidPivot.rotation.x = -1.75;
    W3.mesh(w, W3.rbox(W, 0.02, D, 0.01, 2), shell, { parent: lidPivot, pos: [0, 0.01, D / 2] });
    for (const sz of [0, 1]) W3.mesh(w, W3.rbox(W, 0.055, 0.03, 0.008, 2), shell, { parent: lidPivot, pos: [0, 0.03, sz * (D - 0.03) + 0.015] });
    for (const sx of [-1, 1]) W3.mesh(w, W3.rbox(0.03, 0.055, D, 0.008, 2), shell, { parent: lidPivot, pos: [sx * (W / 2 - 0.015), 0.03, D / 2] });
    parts.case = box; parts.case.userData.lid = lidPivot;

    // 盘托：透明托盘 + 三个卡扣
    const tray = W3.group(w, g);
    W3.mesh(w, W3.rbox(2.44, 0.05, 2.44, 0.02, 2), shell, { parent: tray, pos: [0, 0.05, 0.10] });
    W3.mesh(w, new W3.THREE.TorusGeometry(1.19, 0.028, 10, 64), shell, { parent: tray, pos: [0, 0.072, 0.10], rot: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 3; i++) {
      const a = -0.6 + i * 2.09;
      W3.mesh(w, W3.rbox(0.26, 0.045, 0.10, 0.012, 1), shell, { parent: tray, pos: [Math.cos(a) * 1.14, 0.085, 0.10 + Math.sin(a) * 1.14], rot: [0, -a, 0] });
    }
    const disc = W3.props.disc(w, { kind: 'cd', title: '数据', sub: '光盘 · 示意模型' });
    disc.group.position.set(0, 0.055, 0.10);
    tray.add(disc.group);
    parts.tray = tray;

    // 册页：夹在盒盖内侧（真实做法），盒盖翻开就正对镜头
    const booklet = W3.group(w, lidPivot);
    const cover = tx('bookletCover', () => W3.tex.canvas(1024, 512, (c, W, H) => {
      c.fillStyle = '#f1eee6'; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(27,29,33,0.05)';
      for (let i = 0; i < 1400; i++) c.fillRect(rnd() * W, rnd() * H, 2, 2);
      c.fillStyle = '#c2410c'; c.fillRect(44, 44, 170, 8);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillStyle = '#1b1d21'; c.font = '700 96px "Serif SC"'; c.fillText('数据', 44, H * 0.42);
      c.fillStyle = '#55595f'; c.font = '500 44px "Sans SC"'; c.fillText('一束光，怎样读出一位', 44, H * 0.66);
      c.fillStyle = '#8f9195'; c.font = '400 36px "Sans SC"'; c.fillText('示意', W - 44, H * 0.66);
    }));
    // 封面（朝盒盖内侧，即开盖后正对镜头）
    W3.mesh(w, new W3.THREE.PlaneGeometry(2.56, 1.34), new W3.THREE.MeshPhysicalMaterial({ map: cover, roughness: 0.92 }), { parent: booklet, pos: [0, -0.012, D / 2], rot: W3.flat.down });
    // 折起来的内页
    W3.mesh(w, W3.rbox(2.56, 0.014, 1.30, 0.005, 1), W3.mat.paper('#e6e2d8'), { parent: booklet, pos: [0, -0.002, D / 2 + 0.02] });
    parts.booklet = booklet;

    return { group: g, parts, size: [W, 1.5, D] };
  }, {
    label: 'CD 盒',
    note: '14.2 × 12.5 × 1.0 cm 的透明盒；盒盖沿后缘翻开，可见盘托与册页',
    partNames: { case: '盒身', tray: '盘托', booklet: '册页' },
  });

  // ══ 6. 压模 ══
  // 压模是金属盘，表面是螺旋排列的凸起：螺纹用几何做，纹路细部用 canvas 贴图画（固定种子）。
  W3.props.def('stamper', (w, o = {}) => {
    const g = W3.group(w);
    const R = 1.25, th = 0.06;
    const prof = [[0.30, 0], [R - 0.06, 0], [R, 0.02], [R, th - 0.02], [R - 0.06, th], [0.30, th], [0.30, 0]];
    const disc = W3.mesh(w, W3.lathe(prof, 96), M.nickel(), { parent: g, pos: [0, 0, 0] });
    // 螺旋：一圈圈凸起的螺纹
    const R0 = 0.42, R1 = 1.14, pitch = 0.016, turns = (R1 - R0) / pitch;
    const pts = [];
    const N = Math.round(turns * 24);
    for (let i = 0; i <= N; i++) {
      const t = i / N, a = t * turns * Math.PI * 2, r = R0 + (R1 - R0) * t;
      pts.push(new W3.THREE.Vector3(Math.cos(a) * r, th, Math.sin(a) * r));
    }
    const curve = new W3.THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2);
    const spiral = W3.mesh(w, new W3.THREE.TubeGeometry(curve, N, 0.0075, 6, false), M.nickel(), { parent: g, cast: false });
    spiral.userData.dir = [0, 1, 0];
    // 螺纹的细纹（canvas 贴图，固定种子）
    const spiralTex = tx('spiral', () => W3.tex.canvas(1024, 1024, (c, N2) => {
      c.fillStyle = '#7a7a7a'; c.fillRect(0, 0, N2, N2);
      c.strokeStyle = '#d8d8d8'; c.lineWidth = 3.2; c.lineCap = 'round';
      const cx = N2 / 2, sc = N2 / (2 * R);
      c.beginPath();
      for (let i = 0; i <= N2 * 6; i++) {
        const t = i / (N2 * 6), a = t * turns * Math.PI * 2, r = (R0 + (R1 - R0) * t) * sc;
        const x = cx + Math.cos(a) * r, y = cx + Math.sin(a) * r;
        if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }, { srgb: false }));
    const mat = new W3.THREE.MeshPhysicalMaterial({
      color: '#b3b9c1', metalness: 0.95, roughness: 0.34,
      roughnessMap: spiralTex, bumpMap: spiralTex, bumpScale: 0.003,
      envMap: W3.env, envMapIntensity: 0.7,
    });
    disc.material = mat;
    // 中心的夹持环
    W3.mesh(w, new W3.THREE.TorusGeometry(0.31, 0.035, 12, 48), W3.mat.metal('#8b9098', { metalness: 1, rough: 0.4 }), { parent: g, pos: [0, th, 0], rot: [Math.PI / 2, 0, 0] });
    return { group: g, parts: { disc }, size: [R * 2, th + 0.02, R * 2] };
  }, {
    label: '压模',
    note: '金属压模：表面是螺旋排列的凸起（螺纹用几何做，细纹用 canvas 贴图）',
    partNames: { disc: '压模盘面' },
  });
})();
