// 这一集自己的实物模型：磁带、磁盘、软盘，以及磁记录机理的示意模型。
// 系列共用的颜色、尺寸换算与「光盘 / 一位数据」在 props.js 里；这里只放本集的实物。
// 约定见 props.js 开头；检视：node tools/propbench.js <名字|all>
(function () {
  const W3 = window.W3;
  const cm = (v) => W3.cm(v);
  const C = W3.col;

  // ── 本集自用的小工具 ──────────────────────────────────────────────

  // 环形扇段的轮廓（外弧正走、内弧回走）：闭合多边形，给 W3.extrude 用
  function arcBand(r0, r1, a0, a1, seg) {
    seg = seg || 40;
    const pts = [];
    for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * (i / seg); pts.push([Math.cos(a) * r1, Math.sin(a) * r1]); }
    for (let i = seg; i >= 0; i--) { const a = a0 + (a1 - a0) * (i / seg); pts.push([Math.cos(a) * r0, Math.sin(a) * r0]); }
    return pts;
  }

  // 按 XY 范围重排 UV：W3.extrude 的 UV 用世界坐标，贴图会错位
  function remapUV(geo, x0, x1, y0, y1) {
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / (x1 - x0), (pos.getY(i) - y0) / (y1 - y0));
    uv.needsUpdate = true;
    return geo;
  }

  // 平面图形（可带孔）＋平面 UV：给纸标签、铭牌印字
  function printGeo(pts, holes, seg) {
    const THREE = W3.THREE;
    const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
    for (const h of holes || []) sh.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
    const geo = new THREE.ShapeGeometry(sh, seg || 20);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    return remapUV(geo, x0, x1, y0, y1);
  }

  // 螺丝：金属头 + 一字槽
  function addScrew(w, parent, pos, r, h, mat) {
    const THREE = W3.THREE;
    const g = W3.group(w, parent);
    g.position.set(pos[0], pos[1], pos[2]);
    W3.mesh(w, new THREE.CylinderGeometry(r, r * 0.85, h, 18), mat || W3.mat.metal(C.steel, { rough: 0.4 }), { parent: g });
    W3.mesh(w, new THREE.BoxGeometry(r * 1.7, h * 0.24, r * 0.3), W3.mat.plastic('#1c1e21', { rough: 0.6 }), { parent: g, pos: [0, h * 0.52, 0], cast: false });
    return g;
  }

  // 一条带子（磁带、软排线）：pts 是 XZ 平面上的折线，o.up='y' 时带宽沿竖直方向
  function ribbon(w, parent, pts, o) {
    const THREE = W3.THREE;
    const g = W3.group(w, parent);
    const wide = o.width, thick = o.thick, vert = o.up === 'y';
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      if (len < 1e-6) continue;
      const geo = new THREE.BoxGeometry(cm(len), vert ? wide : thick, vert ? thick : wide);
      const m = W3.mesh(w, geo, o.mat, { parent: g, pos: [cm((a[0] + b[0]) / 2), o.y, cm((a[1] + b[1]) / 2)] });
      m.rotation.y = Math.atan2(-dz, dx);
    }
    return g;
  }

  // 圆管（绕 Y 轴车削），尺寸用 cm
  function tubeGeo(r0, r1, y0, y1, seg, phiStart, phiLength) {
    const THREE = W3.THREE;
    const pts = [[r0, y0], [r1, y0], [r1, y1], [r0, y1], [r0, y0]].map((p) => new THREE.Vector2(cm(p[0]), cm(p[1])));
    return new THREE.LatheGeometry(pts, seg || 64, phiStart || 0, phiLength == null ? Math.PI * 2 : phiLength);
  }

  // 圆板（带圆角外缘），尺寸用 cm
  function plateGeo(r, y0, t, edge, seg) {
    edge = Math.min(edge == null ? 0.25 : edge, t * 0.45);
    const pts = [[0, y0], [r - edge, y0], [r, y0 + edge], [r, y0 + t - edge], [r - edge, y0 + t], [0, y0 + t], [0, y0]];
    return W3.lathe(pts.map((p) => [cm(p[0]), cm(p[1])]), seg || 96);
  }

  // 把物体的局部轴对齐到世界的三个方向（用于把磁头转成「缝隙朝向磁带」）
  function orient(obj, x, y, z) {
    const THREE = W3.THREE;
    const m = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(x[0], x[1], x[2]), new THREE.Vector3(y[0], y[1], y[2]), new THREE.Vector3(z[0], z[1], z[2]));
    obj.quaternion.setFromRotationMatrix(m);
    return obj;
  }

  // parts 里的数组：让它也能被 Box3 展开（检视台按 parts 算包围盒与引线落点）
  function partArray() {
    const a = [];
    a.updateWorldMatrix = function () {};
    a.children = a;
    return a;
  }

  // ── 贴图 ────────────────────────────────────────────────────────

  // 磁带卷绕的层次：同心细环（卷起来的带边）。color 缺省是棕褐色磁粉带；传颜色就画那种颜色的带边（如镀镍的磷青铜）
  const _windTex = {};
  function texWinding(color) {
    const key = color || '';
    if (_windTex[key]) return _windTex[key];
    _windTex[key] = W3.tex.canvas(1024, 1024, (c, W, H) => {
      const r = seeded(21);
      if (!color) {
        c.fillStyle = '#402718'; c.fillRect(0, 0, W, H);
        for (let rr = W * 0.492; rr > 2; rr -= 2.4) {
          const v = r();
          const g = Math.round(64 + 40 * v);
          c.strokeStyle = 'rgb(' + Math.round(g * 1.18) + ',' + Math.round(g * 0.74) + ',' + Math.round(g * 0.52) + ')';
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(W / 2, H / 2, rr, 0, Math.PI * 2); c.stroke();
        }
      } else {
        c.fillStyle = color; c.fillRect(0, 0, W, H);
        for (let rr = W * 0.492; rr > 2; rr -= 2.4) {
          const v = r();
          c.strokeStyle = v > 0.5 ? 'rgba(255,255,255,' + (0.05 + v * 0.1).toFixed(3) + ')' : 'rgba(27,29,33,' + (0.04 + v * 0.1).toFixed(3) + ')';
          c.lineWidth = 1.5;
          c.beginPath(); c.arc(W / 2, H / 2, rr, 0, Math.PI * 2); c.stroke();
        }
      }
    });
    return _windTex[key];
  }

  // 电路板：走线与焊盘（没有厂商名）
  let _pcbTex = null;
  function texPCB() {
    if (_pcbTex) return _pcbTex;
    const r = seeded(5);
    _pcbTex = W3.tex.canvas(1024, 1024, (c, W, H) => {
      c.fillStyle = C.pcb; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(206,163,84,0.45)'; c.lineWidth = 3;
      for (let i = 0; i < 110; i++) {
        const x = Math.round(r() * W), y = Math.round(r() * H), len = 26 + r() * 170;
        c.beginPath(); c.moveTo(x, y);
        if (r() > 0.5) c.lineTo(x + len, y); else c.lineTo(x, y + len);
        c.stroke();
      }
      c.fillStyle = 'rgba(214,169,74,0.7)';
      for (let i = 0; i < 320; i++) c.fillRect(r() * W, r() * H, 10, 10);
      c.fillStyle = 'rgba(232,238,244,0.45)'; c.font = '500 24px "Mono"';
      for (let i = 0; i < 16; i++) c.fillText('U' + (i + 1), r() * W, r() * H);
    });
    return _pcbTex;
  }

  // 柔性电缆（软排线）：铜箔走线
  let _fpcTex = null;
  function texFPC() {
    if (_fpcTex) return _fpcTex;
    const r = seeded(9);
    _fpcTex = W3.tex.canvas(512, 512, (c, W, H) => {
      c.fillStyle = '#8a5a2c'; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(226,196,120,0.85)'; c.lineWidth = 6;
      for (let i = 0; i < 14; i++) {
        const y = 20 + i * 34;
        c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
      }
      c.fillStyle = 'rgba(40,30,18,0.5)';
      for (let i = 0; i < 120; i++) c.fillRect(r() * W, r() * H, 5, 5);
    });
    return _fpcTex;
  }

  // 通用纸标签：只有通用词，没有厂商与型号
  function texLabel(lines, o) {
    o = o || {};
    return W3.tex.print(lines, { w: o.w || 1024, h: o.h || 1024, bg: o.bg || C.print, draw: o.draw });
  }

  // ══════════════════════════════════════════════════════════════
  // 1. 开盘磁带盘
  // ══════════════════════════════════════════════════════════════
  W3.props.def('reel', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const D = o.d || 26.7;                       // 法兰外径（cm）
    const R = D / 2;
    const RH = 5.72;                              // 中心孔半径（4.5 英寸孔）
    const TW = 1.27;                              // 磁带宽（cm）
    const frac = o.pack != null ? Math.max(0, Math.min(1, o.pack)) : 0.45;
    const clear = o.flange !== 'metal';        // 缺省透明法兰：看得见里面的带卷
    const ft = clear ? 0.42 : 0.22;               // 法兰厚度
    const H = ft * 2 + 0.07 + TW;                 // 整盘高
    const py0 = ft + 0.07, py1 = py0 + TW;
    // 带卷外径：按面积（磁带长度）比例算
    const Rmax = R - 0.45;
    const rOut = Math.max(RH + 0.06, Math.sqrt(RH * RH + frac * (Rmax * Rmax - RH * RH)));

    const metal = W3.mat.metal(C.steel, { rough: 0.4, aniso: 0.65, roughMap: W3.tex.brushed(512, 3, 150, 220) });
    const flangeMat = clear ? W3.mat.glass(C.pc, { opacity: 0.15 }) : metal;
    const hubMat = clear ? W3.mat.plastic(C.shellDark, { rough: 0.45, clearcoat: 0.4 }) : metal;

    const flangeProfile = (y0) => {
      const e = Math.min(0.3, ft * 0.42);
      return [[RH, y0], [R - e, y0], [R, y0 + e], [R, y0 + ft - e], [R - e, y0 + ft], [RH, y0 + ft], [RH, y0]]
        .map((p) => [cm(p[0]), cm(p[1])]);
    };

    const flangeBottom = W3.group(w, g);
    W3.mesh(w, W3.lathe(flangeProfile(0), 128), flangeMat, { parent: flangeBottom, cast: !clear, receive: !clear });
    const flangeTop = W3.group(w, g);
    W3.mesh(w, W3.lathe(flangeProfile(H - ft), 128), flangeMat, { parent: flangeTop, cast: !clear, receive: !clear });

    // 盘芯：中心套筒 + 三个驱动槽（真实的三孔法兰盘）
    const hub = W3.group(w, g);
    W3.mesh(w, tubeGeo(2.4, RH, 0, H - 0.8, 72), hubMat, { parent: hub });
    for (let i = 0; i < 3; i++) {
      const a = (i * 120 + 7) * Math.PI / 180;
      W3.mesh(w, tubeGeo(2.4, RH, H - 0.8, H, 40, a, 106 * Math.PI / 180), hubMat, { parent: hub });
    }
    W3.mesh(w, new THREE.TorusGeometry(cm(RH - 0.06), cm(0.07), 8, 64), hubMat, { parent: hub, pos: [0, cm(H - 0.8), 0], rot: W3.flat.up });

    // 带卷
    const pack = W3.group(w, g);
    pack.position.set(0, cm((py0 + py1) / 2), 0);
    W3.mesh(w, new THREE.CylinderGeometry(cm(rOut), cm(rOut), cm(TW), 96, 1, true), W3.mat.oxide(C.oxide), { parent: pack });
    const face = new THREE.MeshPhysicalMaterial({ map: texWinding(), roughness: 0.78, metalness: 0.06 });
    const top = W3.mesh(w, new THREE.RingGeometry(cm(RH), cm(rOut), 128, 1), face, { parent: pack, pos: [0, cm(TW / 2), 0], rot: W3.flat.up, cast: false });
    top.userData.dir = [0, 1, 0]; top.userData.k = 0.9;

    flangeBottom.userData.dir = [0, -1, 0]; flangeBottom.userData.k = 1.3;
    flangeTop.userData.dir = [0, 1, 0]; flangeTop.userData.k = 1.3;
    hub.userData.dir = [0, 1, 0]; hub.userData.k = 0.55;

    return {
      group: g, parts: { flangeTop, flangeBottom, hub, pack },
      size: [cm(D), cm(H), cm(D)],
    };
  }, {
    label: '开盘磁带盘',
    note: '10.5 英寸（26.7 cm）三孔法兰盘；o.d 外径 cm、o.pack 带卷占满比例、o.flange clear/metal；尺寸按公开规格取整',
    partNames: { flangeTop: '上法兰', flangeBottom: '下法兰', hub: '盘芯（三驱动槽）', pack: '带卷（磁粉涂层）' },
  });

  // ══════════════════════════════════════════════════════════════
  // 2. 盒式磁带
  // ══════════════════════════════════════════════════════════════
  W3.props.def('cassette', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const Wd = 10.0, Dp = 6.4, Ht = 1.2;         // 外壳 100 × 64 × 12 mm
    const wall = 0.3, bot = 0.12, topT = 0.12;
    const hx = 2.125;                             // 两个卷轴的中心间距 42.5 mm
    const TW = 0.381;                             // 磁带宽 3.81 mm
    const hubY = 0.72;

    const shellMat = W3.mat.plastic(C.shellDark, { rough: 0.42, clearcoat: 0.35, ccRough: 0.3 });
    const innerMat = W3.mat.plastic('#17181b', { rough: 0.7 });

    // 外壳：底盘 + 侧壁 + 顶板（顶板开观察窗）
    const shell = W3.group(w, g);
    const outer = W3.outline.rrect(cm(Wd), cm(Dp), cm(0.3), 6);
    const inner = W3.outline.rrect(cm(Wd - wall * 2), cm(Dp - wall * 2), cm(0.2), 6);
    W3.mesh(w, W3.extrude(outer, cm(bot - 0.06), { bevel: cm(0.03), bevelSegments: 1 }), shellMat, { parent: shell, pos: [0, cm(bot - 0.03), 0], rot: W3.flat.down });
    const headSlot = W3.outline.rrect(cm(2.0), cm(0.24), cm(0.05), 2).map((p) => [p[0], p[1] + cm(3.04)]);
    W3.mesh(w, W3.extrude(outer, cm(Ht - bot - topT), { holes: [inner, headSlot] }),
      shellMat, { parent: shell, pos: [0, cm(Ht - topT), 0], rot: W3.flat.down });
    const win = W3.outline.rrect(cm(7.2), cm(3.2), cm(0.4), 6);
    W3.mesh(w, W3.extrude(outer, cm(topT), { holes: [win] }), shellMat, { parent: shell, pos: [0, cm(Ht), 0], rot: W3.flat.down });
    // 观察窗玻璃
    const window = W3.group(w, g);
    W3.mesh(w, W3.extrude(win, cm(0.04), { bevel: cm(0.02), bevelSegments: 1 }), W3.mat.glass(C.pc, { opacity: 0.17 }),
      { parent: window, pos: [0, cm(Ht - topT), 0], rot: W3.flat.down, cast: false });

    // 卷轴：带齿的塑料轮
    const hubOf = (x) => {
      const hg = W3.group(w, g);
      hg.position.set(cm(x), 0, 0);
      W3.mesh(w, tubeGeo(0.34, 0.62, 0.18, 1.04, 40), W3.mat.plastic('#26282c', { rough: 0.5 }), { parent: hg });
      for (let i = 0; i < 6; i++) {
        const a = (i * 60) * Math.PI / 180;
        const t = W3.mesh(w, new THREE.BoxGeometry(cm(0.4), cm(0.86), cm(0.16)), W3.mat.plastic('#26282c', { rough: 0.5 }),
          { parent: hg, pos: [cm(0.8) * Math.cos(a), cm(0.61), cm(0.8) * Math.sin(a)] });
        t.rotation.y = -a;
      }
      for (let i = 0; i < 6; i++) {
        const a = (i * 60 + 30) * Math.PI / 180;
        const s = W3.mesh(w, new THREE.BoxGeometry(cm(0.2), cm(0.86), cm(0.1)), W3.mat.plastic('#1d1f22', { rough: 0.6 }),
          { parent: hg, pos: [cm(0.44) * Math.cos(a), cm(0.61), cm(0.44) * Math.sin(a)] });
        s.rotation.y = -a;
      }
      return hg;
    };
    const hubL = hubOf(-hx), hubR = hubOf(hx);

    // 左右带卷（大小不同）
    const packOf = (x, r) => {
      const pg = W3.group(w, g);
      pg.position.set(cm(x), cm(hubY), 0);
      W3.mesh(w, new THREE.CylinderGeometry(cm(r), cm(r), cm(TW), 64, 1, true), W3.mat.oxide(C.oxide), { parent: pg });
      const f = new THREE.MeshPhysicalMaterial({ map: texWinding(), roughness: 0.78, metalness: 0.06 });
      W3.mesh(w, new THREE.RingGeometry(cm(0.62), cm(r), 64, 1), f, { parent: pg, pos: [0, cm(TW / 2), 0], rot: W3.flat.up, cast: false });
      return pg;
    };
    const packL = packOf(-hx, 1.95), packR = packOf(hx, 1.42);

    // 磁带：绕过前缘、从前面的开口露出来
    const tape = ribbon(w, g, [[-hx, 0.95], [-1.05, 2.55], [1.05, 2.55], [hx, 0.95]],
      { width: cm(TW), thick: cm(0.016), y: cm(hubY), mat: W3.mat.oxide('#3a2317') });

    // 标签：贴在顶板上，中间留出观察窗
    const label = W3.group(w, g);
    const labShape = W3.outline.rrect(cm(9.3), cm(5.7), cm(0.25), 6);
    W3.mesh(w, W3.extrude(labShape, cm(0.02), { holes: [win] }), W3.mat.paper(C.print), { parent: label, pos: [0, cm(Ht + 0.02), 0], rot: W3.flat.down });
    const labTex = texLabel([
      { text: '磁带', size: 150, weight: 800, font: 'Serif SC', color: C.ink, x: 150, y: 190 },
      { text: '示意模型 · 立体声', size: 62, weight: 500, color: C.dim, x: 150, y: 290 },
    ], {
      draw: (c, W, H) => {
        c.strokeStyle = 'rgba(27,29,33,0.22)'; c.lineWidth = 3;
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(120, 400 + i * 92); c.lineTo(W - 120, 400 + i * 92); c.stroke(); }
        c.fillStyle = C.accent; c.fillRect(W - 250, 120, 130, 130);
      },
    });
    const labFace = new THREE.Mesh(printGeo(labShape, [win]), new THREE.MeshPhysicalMaterial({ map: labTex, roughness: 0.92 }));
    labFace.position.set(0, cm(Ht + 0.021), 0);
    labFace.rotation.x = -Math.PI / 2;
    label.add(labFace);

    // 底面五颗螺丝（正面看不到，翻面可见）
    const screws = W3.group(w, g);
    const sm = W3.mat.metal(C.steelDark, { rough: 0.45 });
    for (const p of [[-4.2, -2.4], [4.2, -2.4], [-4.2, 2.4], [4.2, 2.4], [0, 0]]) {
      addScrew(w, screws, [cm(p[0]), cm(-0.02), cm(p[1])], cm(0.22), cm(0.12), sm);
    }

    shell.userData.dir = [0, 1, 0]; shell.userData.k = 1.2;
    window.userData.dir = [0, 1, 0]; window.userData.k = 1.5;
    label.userData.dir = [0, 1, 0]; label.userData.k = 1.7;
    hubL.userData.dir = [-1, 0.5, 0]; hubL.userData.k = 1.2;
    hubR.userData.dir = [1, 0.5, 0]; hubR.userData.k = 1.2;
    packL.userData.dir = [-1, 0.8, 0]; packL.userData.k = 1.6;
    packR.userData.dir = [1, 0.8, 0]; packR.userData.k = 1.6;
    tape.userData.dir = [0, 0, 1]; tape.userData.k = 1.4;
    screws.userData.dir = [0, -1, 0]; screws.userData.k = 1.2;

    return {
      group: g,
      parts: { shell, window, hubL, hubR, packL, packR, label, tape, screws },
      size: [cm(Wd), cm(Ht), cm(Dp)],
    };
  }, {
    label: '盒式磁带',
    note: '100 × 64 × 12 mm；左右带卷大小不同，卷轴带齿；底面五颗螺丝，翻面可见',
    partNames: {
      shell: '外壳', window: '观察窗', hubL: '左卷轴（带齿）', hubR: '右卷轴（带齿）',
      packL: '左带卷', packR: '右带卷', label: '标签', tape: '磁带', screws: '底面螺丝',
    },
  });

  // ══════════════════════════════════════════════════════════════
  // 3. 软盘
  // ══════════════════════════════════════════════════════════════
  W3.props.def('floppy', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const sz = o.size || 3.5;
    const S = {
      3.5: { W: 9.0, D: 9.4, T: 0.33, bore: 1.28, hubR: 1.9, corner: 0.35, shutter: true, notch: 'square', label: ['软盘', '3.5 英寸 · 示意'] },
      5.25: { W: 13.3, D: 13.3, T: 0.22, bore: 1.05, hubR: 1.6, corner: 0.5, shutter: false, notch: 'edge', label: ['软盘', '5.25 英寸 · 示意'] },
      8: { W: 20.3, D: 20.3, T: 0.3, bore: 1.75, hubR: 2.5, corner: 0.6, shutter: false, notch: 'edge', label: ['软盘', '8 英寸 · 示意'] },
    }[sz];
    const { W: Wd, D: Dp, T } = S;

    const jackMat = W3.mat.plastic('#232428', { rough: 0.55, clearcoat: 0.2 });
    const filmMat = W3.mat.plastic('#15161a', { rough: 0.75 });

    const shell = W3.group(w, g);
    const outer = W3.outline.rrect(cm(Wd), cm(Dp), cm(S.corner), 6);
    const borePts = W3.outline.circle(cm(S.bore), 48);
    const idx = { x: cm(Wd / 2 - 2.0), y: cm(-Dp / 2 + 1.1) };
    const holes = [borePts];
    if (sz !== 3.5) holes.push(W3.outline.circle(cm(0.3), 24).map((p) => [p[0] + idx.x, p[1] + idx.y]));

    // 底片、侧壁、顶片
    W3.mesh(w, W3.extrude(outer, cm(0.05)), filmMat, { parent: shell, pos: [0, cm(0.05), 0], rot: W3.flat.down });
    W3.mesh(w, W3.extrude(outer, cm(T - 0.1), { holes: [W3.outline.rrect(cm(Wd - 0.3), cm(Dp - 0.3), cm(S.corner * 0.6), 6)] }),
      jackMat, { parent: shell, pos: [0, cm(T - 0.05), 0], rot: W3.flat.down });
    const topHoles = holes.slice();
    if (sz === 3.5) topHoles.push(W3.outline.rrect(cm(0.36), cm(0.36), cm(0.05), 2).map((p) => [p[0] + cm(Wd / 2 - 0.8), p[1] - cm(Dp / 2 - 0.8)]));
    W3.mesh(w, W3.extrude(outer, cm(0.05), { holes: topHoles }), jackMat, { parent: shell, pos: [0, cm(T), 0], rot: W3.flat.down });
    // 里面的盘片：从孔里能看见
    if (sz === 3.5) {
      W3.mesh(w, new THREE.CylinderGeometry(cm(4.3), cm(4.3), cm(0.02), 64), W3.mat.oxide('#2b2118'), { parent: shell, pos: [0, cm(0.09), 0] });
    } else {
      // 里面的盘片：中间是通的，能从中心孔看穿
      W3.mesh(w, tubeGeo(S.bore, Wd / 2 - 0.6, 0.09, 0.11, 72), W3.mat.oxide('#2b2118'), { parent: shell });
    }

    // 中心盘毂
    const hub = W3.group(w, g);
    W3.mesh(w, tubeGeo(S.bore, S.hubR, T - 0.06, T + (sz === 3.5 ? 0.1 : 0.03), 64), W3.mat.metal(C.steel, { rough: 0.34, aniso: 0.6 }),
      { parent: hub, pos: [0, 0, 0] });
    W3.mesh(w, new THREE.TorusGeometry(cm(S.hubR), cm(0.05), 8, 64), W3.mat.metal(C.steelDark, { rough: 0.4 }), { parent: hub, pos: [0, cm(T + (sz === 3.5 ? 0.1 : 0.03)), 0], rot: W3.flat.up });

    // 标签
    const label = W3.group(w, g);
    const labShape = W3.outline.rrect(cm(Wd - (sz === 3.5 ? 0.8 : 2.4)), cm(Dp - (sz === 3.5 ? 1.4 : 3.4)), cm(0.25), 6);
    const labHoles = [W3.outline.circle(cm(S.hubR + 0.12), 48)];
    W3.mesh(w, W3.extrude(labShape, cm(0.02), { holes: labHoles }), W3.mat.paper(C.print), { parent: label, pos: [0, cm(T + 0.02), 0], rot: W3.flat.down });
    // 3.5 英寸的金属快门盖住标签靠里的一条（贴图 y < 约 230），中心盘毂的环从低机位又挡掉它旁边的一条：
    // 标题与副题挪到盘毂靠外的一侧（贴图 y 约 790–990），色块挪到快门外的可见处；5.25 / 8 英寸没有快门，位置不变
    const lab = sz === 3.5 ? { ty: 850, ts: 130, sy: 965, ss: 54, ay: 270 } : { ty: 170, ts: 150, sy: 268, ss: 60, ay: 110 };
    const tex = texLabel([
      { text: S.label[0], size: lab.ts, weight: 800, font: 'Serif SC', color: C.ink, x: 120, y: lab.ty },
      { text: S.label[1], size: lab.ss, weight: 500, color: C.dim, x: 120, y: lab.sy },
    ], {
      draw: (c, W, H) => {
        c.strokeStyle = 'rgba(27,29,33,0.2)'; c.lineWidth = 3;
        for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(100, 380 + i * 78); c.lineTo(W - 100, 380 + i * 78); c.stroke(); }
        c.fillStyle = C.accent; c.fillRect(W - 220, lab.ay, 120, 120);
      },
    });
    const face = new THREE.Mesh(printGeo(labShape, labHoles), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.92 }));
    face.position.set(0, cm(T + 0.021), 0);
    face.rotation.x = -Math.PI / 2;
    label.add(face);

    // 写保护缺口
    const notch = W3.group(w, g);
    if (sz === 3.5) {
      notch.position.set(cm(Wd / 2 - 0.8), 0, cm(-Dp / 2 + 0.8));
      W3.mesh(w, new THREE.BoxGeometry(cm(0.36), cm(0.3), cm(0.36)), W3.mat.plastic('#0e0f11', { rough: 0.8 }),
        { parent: notch, pos: [0, cm(T - 0.12), 0] });
    } else {
      notch.position.set(cm(Wd / 2 - 0.06), 0, cm(Dp / 2 - 2.0));
      W3.mesh(w, new THREE.BoxGeometry(cm(0.24), cm(T - 0.12), cm(0.9)), W3.mat.plastic('#0e0f11', { rough: 0.8 }),
        { parent: notch, pos: [0, cm(T / 2 - 0.02), 0] });
    }

    const parts = { shell, label, hub, notch };
    // 3.5 英寸：金属快门（可沿长边滑动）
    if (S.shutter) {
      const shutter = W3.group(w, g);
      const steel = W3.mat.metal('#d6d9de', { rough: 0.3, aniso: 0.25 });
      W3.mesh(w, new THREE.BoxGeometry(cm(Wd), cm(0.05), cm(2.4)), steel, { parent: shutter, pos: [0, cm(T + 0.03), cm(-Dp / 2 + 1.2)] });
      W3.mesh(w, new THREE.BoxGeometry(cm(Wd), cm(0.42), cm(0.05)), steel, { parent: shutter, pos: [0, cm(T - 0.18), cm(-Dp / 2 + 0.03)] });
      W3.mesh(w, new THREE.BoxGeometry(cm(0.9), cm(0.06), cm(0.5)), W3.mat.plastic('#0e0f11', { rough: 0.8 }),
        { parent: shutter, pos: [cm(Wd / 2 - 0.7), cm(T + 0.05), cm(-Dp / 2 + 1.2)] });
      parts.shutter = shutter;
      // 快门盖住的那道读写口
      W3.mesh(w, new THREE.BoxGeometry(cm(2.6), cm(T - 0.1), cm(0.2)), W3.mat.plastic('#0d0e10', { rough: 0.8 }),
        { parent: shell, pos: [0, cm((T - 0.1) / 2), cm(-Dp / 2 + 0.12)] });
      shutter.userData.dir = [1, 0.4, 0]; shutter.userData.k = 1.6;
    } else {
      // 5.25 / 8 英寸：边缘的读写口
      W3.mesh(w, new THREE.BoxGeometry(cm(2.6), cm(T - 0.1), cm(0.2)), W3.mat.plastic('#0d0e10', { rough: 0.8 }),
        { parent: shell, pos: [0, cm((T - 0.1) / 2), cm(-Dp / 2 + 0.12)] });
    }

    shell.userData.dir = [0, 1, 0]; shell.userData.k = 1.2;
    label.userData.dir = [0, 1, 0]; label.userData.k = 1.7;
    hub.userData.dir = [0, 1, 0]; hub.userData.k = 0.9;
    notch.userData.dir = [1, 0.5, 0]; notch.userData.k = 1.7;

    return { group: g, parts, size: [cm(Wd), cm(T + (S.shutter ? 0.1 : 0)), cm(Dp)] };
  }, {
    label: '软盘',
    note: 'o.size 取 3.5 / 5.25 / 8 英寸；3.5 英寸有金属快门（沿长边滑动）与写保护缺口；尺寸按公开规格取整',
    partNames: { shell: '外套', shutter: '金属快门', label: '标签', hub: '中心盘毂', notch: '写保护缺口' },
  });

  // ══════════════════════════════════════════════════════════════
  // 4. 3.5 英寸硬盘（打开上盖的机芯）
  // ══════════════════════════════════════════════════════════════
  W3.props.def('hdd', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const L = 14.7, Wd = 10.2, Ht = 2.6;          // 147 × 102 × 26 mm
    const nP = o.platters != null ? o.platters : 2;
    const plateR = 4.75;                          // 盘片直径 95 mm
    const px = -1.0;                              // 盘片中心
    const alu = new THREE.MeshPhysicalMaterial({ color: '#9ea3aa', metalness: 0.7, roughness: 0.62, roughnessMap: W3.tex.grain(256, 11, 170, 235) });
    const dark = W3.mat.plastic(C.shellDark, { rough: 0.5 });

    // 底座：铸铝边框（里面露出下面的电路板）
    const base = W3.group(w, g);
    const outer = W3.outline.rrect(cm(L), cm(Wd), cm(0.35), 6);
    const innerPts = W3.outline.rrect(cm(L - 0.7), cm(Wd - 0.7), cm(0.25), 6);
    W3.mesh(w, W3.extrude(outer, cm(Ht - 0.12), { holes: [innerPts], bevel: cm(0.06), bevelSegments: 2 }), alu, { parent: base, pos: [0, cm(Ht - 0.06), 0], rot: W3.flat.down });
    // 底板上的一圈凸台（盘片腔的边）
    W3.mesh(w, W3.extrude(innerPts, cm(0.1), { holes: [W3.outline.rrect(cm(L - 2.6), cm(Wd - 2.6), cm(0.2), 6)] }),
      alu, { parent: base, pos: [0, cm(0.2), 0], rot: W3.flat.down });

    // 电路板（在底座里，从上面能看见）
    const pcb = W3.group(w, g);
    const pcbMat = new THREE.MeshPhysicalMaterial({ map: texPCB(), roughness: 0.62, metalness: 0.05 });
    W3.mesh(w, new THREE.BoxGeometry(cm(L - 1.0), cm(0.16), cm(Wd - 1.0)), pcbMat, { parent: pcb, pos: [0, cm(0.1), 0] });
    const chipMat = W3.mat.plastic(C.silicon, { rough: 0.42 });
    for (const p of [[4.2, -3.2], [2.6, -3.0], [4.0, 3.4], [-5.0, 3.2], [5.2, 0.4]]) {
      W3.mesh(w, new THREE.BoxGeometry(cm(1.1), cm(0.2), cm(0.8)), chipMat, { parent: pcb, pos: [cm(p[0]), cm(0.28), cm(p[1])] });
    }
    W3.mesh(w, new THREE.BoxGeometry(cm(1.6), cm(0.34), cm(0.5)), W3.mat.plastic('#1b1d21', { rough: 0.5 }),
      { parent: pcb, pos: [cm(-2.0), cm(0.36), cm(-3.6)] });
    for (let i = 0; i < 10; i++) {
      W3.mesh(w, new THREE.BoxGeometry(cm(0.12), cm(0.14), cm(1.4)), W3.mat.gold(),
        { parent: pcb, pos: [cm(-6.2 + i * 0.22), cm(0.24), cm(4.0)] });
    }

    // 主轴与音圈电机
    const spindle = W3.group(w, g);
    const topY = 0.5 + (nP - 1) * 0.62;          // 最上面一片盘片的高度
    W3.mesh(w, new THREE.CylinderGeometry(cm(1.5), cm(1.7), cm(0.62), 48), dark, { parent: spindle, pos: [cm(px), cm(0.49), 0] });
    W3.mesh(w, new THREE.CylinderGeometry(cm(0.42), cm(0.42), cm(topY - 0.3), 32), W3.mat.metal(C.steelDark, { rough: 0.25 }),
      { parent: spindle, pos: [cm(px), cm(0.7 + (topY - 0.3) / 2), 0] });
    W3.mesh(w, new THREE.CylinderGeometry(cm(0.55), cm(0.55), cm(0.22), 32), W3.mat.metal(C.steel, { rough: 0.2 }),
      { parent: spindle, pos: [cm(px), cm(topY + 0.24), 0] });

    // 盘片（镜面）
    const platter = W3.group(w, g);
    platter.position.set(cm(px), 0, 0);
    const mirror = W3.mat.metal('#d3d6dc', { rough: 0.07, aniso: 0.35 });
    for (let i = 0; i < nP; i++) {
      const y = 0.5 + i * 0.62;
      W3.mesh(w, plateGeo(plateR, y, 0.14, 0.05, 96), mirror, { parent: platter });
      W3.mesh(w, new THREE.TorusGeometry(cm(plateR - 0.02), cm(0.04), 8, 96), W3.mat.metal('#b8bcc4', { rough: 0.22 }),
        { parent: platter, pos: [0, cm(y + 0.14), 0], rot: W3.flat.up });
    }

    // 磁臂：支点在右端，磁头在悬臂末端
    const arm = W3.group(w, g);
    arm.position.set(cm(6.0), cm(0.5 + (nP - 1) * 0.62 + 0.4), 0);
    const armMat = W3.mat.metal('#c6cad1', { rough: 0.28, aniso: 0.5 });
    W3.mesh(w, new THREE.BoxGeometry(cm(3.0), cm(0.22), cm(0.34)), armMat, { parent: arm, pos: [cm(-1.5), cm(-0.16), 0] });
    W3.mesh(w, new THREE.BoxGeometry(cm(0.34), cm(0.22), cm(1.5)), armMat, { parent: arm, pos: [cm(-3.0), cm(-0.16), cm(-0.55)] });
    W3.mesh(w, new THREE.BoxGeometry(cm(0.34), cm(0.22), cm(1.5)), armMat, { parent: arm, pos: [cm(-3.0), cm(-0.16), cm(0.55)] });
    // 磁头滑块
    const head = W3.group(w, g);
    head.position.set(cm(-3.0), cm(-0.26), 0);
    W3.mesh(w, new THREE.BoxGeometry(cm(0.62), cm(0.2), cm(0.5)), W3.mat.metal('#dfe2e6', { rough: 0.2 }), { parent: head });
    W3.mesh(w, new THREE.BoxGeometry(cm(0.24), cm(0.1), cm(0.3)), W3.mat.plastic('#2b2e33', { rough: 0.4 }),
      { parent: head, pos: [cm(-0.2), cm(-0.12), 0] });
    arm.add(head);

    // 音圈电机
    const vcm = W3.group(w, g);
    vcm.position.set(cm(6.0), cm(1.9), 0);
    W3.mesh(w, new THREE.BoxGeometry(cm(0.8), cm(0.7), cm(1.5)), W3.mat.metal('#3c4046', { rough: 0.55 }),
      { parent: vcm, pos: [cm(0.55), 0, 0] });
    W3.mesh(w, new THREE.TorusGeometry(cm(0.45), cm(0.12), 10, 32), W3.mat.metal(C.copper, { rough: 0.42 }),
      { parent: vcm, pos: [cm(-0.1), 0, 0], rot: [0, 0, Math.PI / 2] });

    // 柔性电缆：从底座绕到电路板
    const flex = W3.group(w, g);
    const fpcMat = new THREE.MeshPhysicalMaterial({ map: texFPC(), roughness: 0.55, metalness: 0.1 });
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const x = 6.0 - t * 5.4, z = -1.6 - t * 1.6, y = 1.9 - t * 1.5;
      const m = W3.mesh(w, new THREE.BoxGeometry(cm(0.75), cm(0.03), cm(0.9)), fpcMat,
        { parent: flex, pos: [cm(x), cm(y), cm(z)], rot: [0, Math.PI / 2 - t * 0.5, t * 0.4] });
      m.castShadow = false;
    }
    base.add(flex);

    const parts = { base, platter, spindle, arm, head, vcm, pcb };
    if (o.cover) {
      const cover = W3.group(w, g);
      W3.mesh(w, W3.extrude(W3.outline.rrect(cm(L), cm(Wd), cm(0.35), 6), cm(0.08), { bevel: cm(0.05), bevelSegments: 2 }),
        W3.mat.metal('#b5b9bf', { rough: 0.36, aniso: 0.5, roughMap: W3.tex.brushed(512, 17, 140, 210) }),
        { parent: cover, pos: [0, cm(Ht), 0], rot: W3.flat.down });
      const ct = texLabel([{ text: '示意', size: 120, weight: 700, color: C.dim, align: 'center' }],
        { draw: (c, W, H) => { c.fillStyle = 'rgba(27,29,33,0.12)'; c.fillRect(70, H - 130, W - 140, 5); } });
      const cf = new THREE.Mesh(printGeo(W3.outline.rrect(cm(5.0), cm(3.0), cm(0.2), 4)), new THREE.MeshPhysicalMaterial({ map: ct, roughness: 0.7 }));
      cf.position.set(cm(-3.4), cm(Ht + 0.081), 0);
      cf.rotation.x = -Math.PI / 2;
      cover.add(cf);
      parts.cover = cover;
      cover.userData.dir = [0, 1, 0]; cover.userData.k = 1.8;
    }

    base.userData.dir = [0, -1, 0]; base.userData.k = 0.6;
    pcb.userData.dir = [0, -1, 0]; pcb.userData.k = 1.5;
    platter.userData.dir = [0, 1, 0]; platter.userData.k = 0.9;
    spindle.userData.dir = [0, 1, 0]; spindle.userData.k = 1.2;
    arm.userData.dir = [1, 0.4, 0]; arm.userData.k = 1.3;
    head.userData.dir = [1, 0.7, 0]; head.userData.k = 1.9;
    vcm.userData.dir = [1, 0.3, 0]; vcm.userData.k = 1.1;

    return { group: g, parts, size: [cm(L), cm(Ht), cm(Wd)] };
  }, {
    label: '3.5 英寸硬盘（打开盖板）',
    note: '147 × 102 × 26 mm；o.platters 盘片数（1–3）、o.cover 加盖板；磁臂的原点在支点上，可绕竖轴摆动',
    partNames: {
      base: '铸铝底座', platter: '镜面盘片', spindle: '主轴', arm: '磁臂（支点在原点）',
      head: '磁头', vcm: '音圈电机', pcb: '电路板', cover: '盖板',
    },
  });

  // ══════════════════════════════════════════════════════════════
  // 5. 磁头（示意，尺寸放大）
  // ══════════════════════════════════════════════════════════════
  W3.props.def('head', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const kind = o.kind || 'read';
    const rOut = 1.6, rIn = 1.05, thick = 0.62;   // 铁氧体磁芯：环 + 朝下的缝
    const gapHalf = 8 * Math.PI / 180;
    const a0 = -Math.PI / 2 + gapHalf, a1 = -Math.PI / 2 + Math.PI * 2 - gapHalf;

    const ferrite = W3.mat.plastic('#3a4046', { rough: 0.45, clearcoat: 0.25, ccRough: 0.3 });
    const shield = W3.mat.metal('#c2c6cd', { rough: 0.5, aniso: 0.2 });

    // 磁芯：环上开一道朝下的缝
    const core = W3.group(w, g);
    W3.mesh(w, W3.extrude(arcBand(cm(rIn), cm(rOut), a0, a1, 48), cm(thick), { bevel: cm(0.04), bevelSegments: 2 }),
      ferrite, { parent: core, pos: [0, 0, cm(-thick / 2)] });
    // 缝隙：嵌在缝里的一条暗色薄片
    const gap = W3.group(w, g);
    W3.mesh(w, new THREE.BoxGeometry(cm(0.26), cm(rOut - rIn - 0.04), cm(thick * 0.8)), W3.mat.plastic('#0f1113', { rough: 0.85 }),
      { parent: gap, pos: [0, cm(-(rIn + rOut) / 2), cm(-thick / 2)] });

    // 两侧线圈：绕在磁芯的两条腿上，轴向竖直
    const coil = W3.group(w, g);
    const copper = W3.mat.metal(C.copper, { rough: 0.38, aniso: 0.6 });
    const bob = W3.mat.plastic('#3a2f22', { rough: 0.6 });
    for (const s of [-1, 1]) {
      const c = W3.group(w, coil);
      c.position.set(cm(s * (rIn + rOut) / 2), 0, 0);
      W3.mesh(w, new THREE.CylinderGeometry(cm(0.38), cm(0.38), cm(1.05), 24), bob, { parent: c });
      for (let i = 0; i < 7; i++) {
        const m = W3.mesh(w, new THREE.TorusGeometry(cm(0.5), cm(0.07), 8, 28),
          kind === 'write' && i === 6 ? W3.mat.plastic(C.accent, { rough: 0.4 }) : copper,
          { parent: c, pos: [0, cm(-0.44 + i * 0.148), 0], rot: [Math.PI / 2, 0, 0] });
      }
    }

    // 滑块（坡莫合金屏蔽罩）：做成剖开的框，让磁芯与磁隙露出来
    const slider = W3.group(w, g);
    for (const s of [-1, 1]) {
      W3.mesh(w, W3.rbox(cm(0.6), cm(3.4), cm(1.9), cm(0.07), 2), shield,
        { parent: slider, pos: [cm(s * 2.32), cm(0.5), 0] });
    }
    W3.mesh(w, W3.rbox(cm(5.24), cm(0.55), cm(1.9), cm(0.07), 2), shield, { parent: slider, pos: [0, cm(1.95), 0] });
    W3.mesh(w, W3.rbox(cm(5.24), cm(3.4), cm(0.18), cm(0.05), 2), shield, { parent: slider, pos: [0, cm(0.5), cm(-0.86)] });
    // 安装法兰与螺孔
    W3.mesh(w, new THREE.BoxGeometry(cm(1.9), cm(0.2), cm(1.9)), shield, { parent: slider, pos: [0, cm(2.32), 0] });
    for (const s of [-1, 1]) {
      W3.mesh(w, new THREE.CylinderGeometry(cm(0.14), cm(0.14), cm(0.24), 14), W3.mat.plastic('#1a1c1f', { rough: 0.7 }),
        { parent: slider, pos: [cm(s * 0.62), cm(2.28), 0] });
    }

    core.userData.dir = [0, 1, 0]; core.userData.k = 0.8;
    gap.userData.dir = [0, -1, 0]; gap.userData.k = 1.3;
    coil.userData.dir = [1, 0.6, 0]; coil.userData.k = 1.5;
    slider.userData.dir = [0, -1, 0]; slider.userData.k = 0.6;

    return { group: g, parts: { core, gap, coil, slider }, size: [cm(5.3), cm(4.05), cm(1.95)] };
  }, {
    label: '磁头',
    note: '示意，尺寸放大；o.kind 取 write / read；缝隙朝 −Y，对着下方的介质',
    partNames: { core: '铁氧体磁芯', gap: '磁隙', coil: '线圈', slider: '滑块（屏蔽罩）' },
  });

  // ══════════════════════════════════════════════════════════════
  // 6. 磁畴（示意，尺寸放大）
  // ══════════════════════════════════════════════════════════════
  W3.props.def('domains', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const nx = o.n || 6, ny = o.m || 4;
    const cw = o.cw || 1.0, cd = o.cd || 0.7, ch = o.ch || 0.36;
    const gap = 0.09;
    const Wd = nx * cw + (nx - 1) * gap, Dp = ny * cd + (ny - 1) * gap;

    // 磁粉涂层（基板）
    const patch = W3.group(w, g);
    W3.mesh(w, W3.extrude(W3.outline.rrect(cm(Wd + 0.5), cm(Dp + 0.5), cm(0.18), 5), cm(0.3)), W3.mat.oxide('#3d2617'),
      { parent: patch, pos: [0, cm(0.3), 0], rot: W3.flat.down });

    // 磁畴：每个一半墨色一半橙红，绕竖轴翻 180° 就是磁化方向反了
    const cells = partArray();
    const dark = W3.mat.plastic(C.ink, { rough: 0.36, clearcoat: 0.5, ccRough: 0.2 });
    const lit = W3.mat.plastic(C.accent, { rough: 0.36, clearcoat: 0.5, ccRough: 0.2 });
    const r = seeded(7);
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const cg = W3.group(w, g);
        const x = -Wd / 2 + cw / 2 + ix * (cw + gap);
        const z = -Dp / 2 + cd / 2 + iy * (cd + gap);
        cg.position.set(cm(x), cm(0.3 + ch / 2), cm(z));
        W3.mesh(w, new THREE.BoxGeometry(cm(cw), cm(ch), cm(cd / 2)), dark, { parent: cg, pos: [0, 0, cm(cd / 4)] });
        W3.mesh(w, new THREE.BoxGeometry(cm(cw), cm(ch), cm(cd / 2)), lit, { parent: cg, pos: [0, 0, cm(-cd / 4)] });
        cg.rotation.y = r() > 0.5 ? 0 : Math.PI;
        cg.userData.dir = [x, 0.55, z]; cg.userData.k = 1;
        cells.push(cg);
      }
    }

    patch.userData.fixed = true;
    return { group: g, parts: { patch, cells }, size: [cm(Wd + 0.5), cm(ch + 0.5), cm(Dp + 0.5)] };
  }, {
    label: '磁畴',
    note: '示意，尺寸放大；o.n × o.m 个磁畴；parts.cells 是数组，对单个 cell 的 rotation.y 做补间即可看到磁化方向翻转',
    partNames: { patch: '磁粉涂层', cells: '磁畴（数组）' },
  });

  // ══════════════════════════════════════════════════════════════
  // 7. 走带机构（示意）
  // ══════════════════════════════════════════════════════════════
  W3.props.def('transport', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const PW = 34, PD = 16, PH = 0.7;             // 底板
    const TW = 1.27;                              // 磁带宽
    const tapeCol = o.tape || '';                 // 带子颜色：缺省棕褐色磁粉带；UNISERVO 的带子是镀镍的磷青铜，传 tape: '#c6c2b8'
    const tapeY = 2.5;                            // 磁带中心高度（磁带竖着走）
    const alu = W3.mat.metal('#aeb2b9', { rough: 0.44, aniso: 0.5, roughMap: W3.tex.brushed(512, 31, 150, 215) });
    const steel = W3.mat.metal('#c3c7cd', { rough: 0.26, aniso: 0.6 });

    // 底板
    const plate = W3.group(w, g);
    W3.mesh(w, W3.extrude(W3.outline.rrect(cm(PW), cm(PD), cm(0.5), 6), cm(PH - 0.16), { bevel: cm(0.08), bevelSegments: 2 }), alu,
      { parent: plate, pos: [0, cm(PH - 0.08), 0], rot: W3.flat.down });
    for (const p of [[-15.6, -6.6], [15.6, -6.6], [-15.6, 6.6], [15.6, 6.6]]) {
      addScrew(w, plate, [cm(p[0]), cm(PH), cm(p[1])], cm(0.34), cm(0.16), W3.mat.metal(C.steelDark, { rough: 0.42 }));
    }
    // 后面的导轨
    W3.mesh(w, new THREE.BoxGeometry(cm(PW - 2), cm(0.5), cm(1.1)), alu, { parent: plate, pos: [0, cm(PH + 0.25), cm(-6.2)] });
    // 铭牌
    const pt = texLabel([{ text: '走带机构 · 示意', size: 58, weight: 600, color: C.dim, align: 'center' }], {
      draw: (c, W, H) => { c.fillStyle = 'rgba(27,29,33,0.1)'; c.fillRect(0, 0, W, 6); },
    });
    const pf = new THREE.Mesh(printGeo(W3.outline.rrect(cm(6), cm(1.4), cm(0.15), 4)), new THREE.MeshPhysicalMaterial({ map: pt, roughness: 0.7 }));
    pf.position.set(cm(-11.5), cm(PH + 0.005), cm(4.2));
    pf.rotation.x = -Math.PI / 2;
    plate.add(pf);

    // 两个盘轴
    const reelOf = (x) => {
      const rg = W3.group(w, g);
      rg.position.set(cm(x), 0, cm(-2.5));
      W3.mesh(w, new THREE.CylinderGeometry(cm(0.62), cm(0.62), cm(2.9), 24), steel, { parent: rg, pos: [0, cm(PH + 1.45), 0] });
      W3.mesh(w, new THREE.CylinderGeometry(cm(1.5), cm(1.5), cm(0.2), 40), steel, { parent: rg, pos: [0, cm(PH + 2.95), 0] });
      for (let i = 0; i < 3; i++) {
        const a = (i * 120 + 15) * Math.PI / 180;
        W3.mesh(w, new THREE.BoxGeometry(cm(0.5), cm(0.9), cm(0.2)), steel,
          { parent: rg, pos: [cm(0.8) * Math.cos(a), cm(PH + 2.3), cm(0.8) * Math.sin(a)], rot: [0, -a, 0] });
      }
      // 上面那圈磁带
      W3.mesh(w, new THREE.CylinderGeometry(cm(1.42), cm(1.42), cm(TW), 48, 1, true), W3.mat.oxide(tapeCol || C.oxide),
        { parent: rg, pos: [0, cm(tapeY), 0] });
      const f = new THREE.MeshPhysicalMaterial({ map: texWinding(tapeCol), roughness: 0.78, metalness: 0.06 });
      W3.mesh(w, new THREE.RingGeometry(cm(0.62), cm(1.42), 48, 1), f, { parent: rg, pos: [0, cm(tapeY + TW / 2), 0], rot: W3.flat.up, cast: false });
      return rg;
    };
    const reelL = reelOf(-10), reelR = reelOf(10);

    // 磁头座：擦除、写、读三个磁头
    const heads = W3.group(w, g);
    W3.mesh(w, new THREE.BoxGeometry(cm(8.4), cm(1.5), cm(2.0)), alu, { parent: heads, pos: [0, cm(PH + 0.75), cm(2.9)] });
    W3.mesh(w, new THREE.BoxGeometry(cm(8.4), cm(0.35), cm(2.4)), alu, { parent: heads, pos: [0, cm(PH + 1.6), cm(2.9)] });
    const headKinds = ['erase', 'write', 'read'];
    for (let i = 0; i < 3; i++) {
      const hp = W3.props.head(w, { kind: headKinds[i] === 'write' ? 'write' : 'read' });
      hp.group.scale.setScalar(0.72);
      orient(hp.group, [0, 1, 0], [0, 0, -1], [-1, 0, 0]);
      hp.group.position.set(cm(-2.7 + i * 2.7), cm(tapeY), cm(2.9));
      heads.add(hp.group);
    }

    // 主导轴与压带轮
    const capstan = W3.group(w, g);
    W3.mesh(w, new THREE.CylinderGeometry(cm(0.35), cm(0.35), cm(2.7), 28), steel, { parent: capstan, pos: [cm(6.5), cm(PH + 1.35), cm(4.15)] });
    W3.mesh(w, new THREE.CylinderGeometry(cm(0.5), cm(0.5), cm(0.3), 24), W3.mat.metal(C.steelDark, { rough: 0.35 }),
      { parent: capstan, pos: [cm(6.5), cm(PH + 0.15), cm(4.15)] });
    const roller = W3.group(w, g);
    W3.mesh(w, new THREE.CylinderGeometry(cm(0.45), cm(0.45), cm(2.5), 28), W3.mat.rubber('#232326'), { parent: roller, pos: [cm(6.5), cm(PH + 1.25), cm(4.95)] });
    W3.mesh(w, new THREE.CylinderGeometry(cm(0.16), cm(0.16), cm(2.9), 16), steel, { parent: roller, pos: [cm(6.5), cm(PH + 1.45), cm(4.95)] });

    // 磁带：绕过磁头、压带轮
    const tape = ribbon(w, g, [[-10, -0.9], [-6.2, 2.4], [-4.4, 4.5], [5.4, 4.5], [6.5, 4.5], [10, -0.9]],
      { width: cm(TW), thick: cm(0.018), y: cm(tapeY), up: 'y', mat: W3.mat.oxide(tapeCol || '#3a2317') });

    plate.userData.fixed = true;
    reelL.userData.dir = [-1, 0.5, 0]; reelL.userData.k = 1.2;
    reelR.userData.dir = [1, 0.5, 0]; reelR.userData.k = 1.2;
    heads.userData.dir = [0, 1, 0]; heads.userData.k = 1.0;
    capstan.userData.dir = [0, 0.4, 1]; capstan.userData.k = 1.1;
    roller.userData.dir = [0, 0.4, -1]; roller.userData.k = 1.1;
    tape.userData.dir = [0, 1, 0]; tape.userData.k = 1.7;

    return {
      group: g,
      parts: { plate, reelL, reelR, heads, capstan, roller, tape },
      size: [cm(PW), cm(PH + 3.2), cm(PD)],
    };
  }, {
    label: '走带机构',
    note: '示意：底板上两个盘轴、擦除／写／读三个磁头、主导轴与压带轮，磁带绕着它们',
    partNames: {
      plate: '底板', reelL: '左盘轴', reelR: '右盘轴', heads: '磁头座（三个磁头）',
      capstan: '主导轴', roller: '压带轮', tape: '磁带',
    },
  });

  // ══════════════════════════════════════════════════════════════
  // 8. 早期磁盘组（示意）
  // ══════════════════════════════════════════════════════════════
  W3.props.def('diskPack', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const n = o.n || 6;
    const R = 30.5;                                // 24 英寸 = 61 cm 直径
    const BW = 62, BD = 62, BH = 6;                 // 底座
    const pitch = 4.0, th = 1.4, y0 = 12;

    const steel = W3.mat.metal('#6e5a4c', { rough: 0.5, metalness: 0.9, aniso: 0.4 });
    const alu = W3.mat.metal('#a5a9b0', { rough: 0.48, aniso: 0.4, roughMap: W3.tex.grain(256, 41, 175, 235) });

    // 底座
    const base = W3.group(w, g);
    W3.mesh(w, W3.extrude(W3.outline.rrect(cm(BW), cm(BD), cm(1.2), 6), cm(BH - 0.6), { bevel: cm(0.3), bevelSegments: 2 }), alu,
      { parent: base, pos: [0, cm(BH - 0.3), 0], rot: W3.flat.down });
    W3.mesh(w, new THREE.CylinderGeometry(cm(8), cm(9), cm(6), 48), alu, { parent: base, pos: [0, cm(BH + 3), 0] });
    for (const p of [[-28, -28], [28, -28], [-28, 28], [28, 28]]) {
      addScrew(w, base, [cm(p[0]), cm(BH), cm(p[1])], cm(0.8), cm(0.4), W3.mat.metal(C.steelDark, { rough: 0.45 }));
    }

    // 主轴
    const spindle = W3.group(w, g);
    W3.mesh(w, new THREE.CylinderGeometry(cm(2.6), cm(3.2), cm(y0 + 2), 40), W3.mat.metal('#8d9198', { rough: 0.38 }),
      { parent: spindle, pos: [0, cm((y0 + 2) / 2), 0] });

    // 盘片
    const platters = partArray();
    for (let i = 0; i < n; i++) {
      const pg = W3.group(w, g);
      const y = y0 + i * pitch;
      W3.mesh(w, plateGeo(R, y, th, 0.35, 128), steel, { parent: pg });
      W3.mesh(w, new THREE.TorusGeometry(cm(R - 0.15), cm(0.22), 8, 128), W3.mat.metal('#5b4a3f', { rough: 0.45 }),
        { parent: pg, pos: [0, cm(y + th), 0], rot: W3.flat.up });
      W3.mesh(w, new THREE.CylinderGeometry(cm(4.4), cm(4.4), cm(th + 0.3), 40), W3.mat.metal('#9a9ea5', { rough: 0.42 }),
        { parent: pg, pos: [0, cm(y + th / 2), 0] });
      pg.userData.dir = [0, 1, 0]; pg.userData.k = 1 + i * 0.18;
      platters.push(pg);
    }

    // 存取臂：支点在底座边上，可沿径向伸进盘片间隙
    const armY = y0 + pitch * 0.5 + th / 2;         // 落在第一层盘片的上方
    const arm = W3.group(w, g);
    arm.position.set(cm(36), cm(armY), 0);
    W3.mesh(w, new THREE.BoxGeometry(cm(2.2), cm(2.4), cm(2.2)), alu, { parent: arm, pos: [0, 0, 0] });
    W3.mesh(w, new THREE.BoxGeometry(cm(18), cm(1.3), cm(1.4)), alu, { parent: arm, pos: [cm(-9), cm(0.4), 0] });
    W3.mesh(w, new THREE.BoxGeometry(cm(1.2), cm(3.4), cm(1.4)), alu, { parent: arm, pos: [cm(-18), cm(0.1), 0] });
    if (o.comb) {
      // 梳状磁头臂：每个记录面一个磁头，一起进出
      const gaps = [];
      for (let i = 0; i < n - 1; i++) gaps.push(y0 + i * pitch + th + (pitch - th) / 2);
      const mid = (gaps[0] + gaps[gaps.length - 1]) / 2;
      W3.mesh(w, new THREE.BoxGeometry(cm(1.0), cm((n - 2) * pitch + 2.0), cm(1.6)), alu,
        { parent: arm, pos: [cm(-19.4), cm(mid - armY), 0] });
      for (const gy of gaps) {
        W3.mesh(w, new THREE.BoxGeometry(cm(1.4), cm(0.9), cm(2.4)), W3.mat.metal('#d3d7dd', { rough: 0.24 }),
          { parent: arm, pos: [cm(-18.2), cm(gy - armY), 0] });
      }
    } else {
      // 叉头：跨在盘片间隙里
      W3.mesh(w, new THREE.BoxGeometry(cm(0.9), cm(0.7), cm(7.0)), alu, { parent: arm, pos: [cm(-18), cm(1.9), 0] });
      W3.mesh(w, new THREE.BoxGeometry(cm(0.9), cm(0.7), cm(7.0)), alu, { parent: arm, pos: [cm(-18), cm(-1.7), 0] });
      W3.mesh(w, new THREE.BoxGeometry(cm(1.3), cm(1.2), cm(2.6)), W3.mat.metal('#d3d7dd', { rough: 0.24 }),
        { parent: arm, pos: [cm(-18), cm(0.1), 0] });
    }
    // 支点立柱
    W3.mesh(w, new THREE.BoxGeometry(cm(3.0), cm(armY - BH), cm(3.0)), alu,
      { parent: base, pos: [cm(36), cm((BH + armY) / 2), 0] });
    W3.mesh(w, new THREE.BoxGeometry(cm(3.6), cm(1.0), cm(3.6)), alu,
      { parent: base, pos: [cm(36), cm(BH + 0.5), 0] });

    base.userData.fixed = true;
    spindle.userData.dir = [0, 1, 0]; spindle.userData.k = 0.6;
    arm.userData.dir = [1, 0.4, 0]; arm.userData.k = 1.3;

    const H = y0 + (n - 1) * pitch + th + 2;
    return { group: g, parts: { base, spindle, platters, arm }, size: [cm(BW), cm(H), cm(BD)] };
  }, {
    label: '早期磁盘组',
    note: '示意：o.n 层 24 英寸（61 cm）盘片叠在主轴上，存取臂可沿径向伸进盘片间隙；o.comb 换成梳状磁头臂；尺寸按公开规格取整',
    partNames: { base: '底座', spindle: '主轴', platters: '盘片（数组）', arm: '存取臂（支点在原点）' },
  });

  // ══════════════════════════════════════════════════════════════
  // 9. LTO 磁带盒（今天还在用的那一种）
  // ══════════════════════════════════════════════════════════════
  W3.props.def('lto', (w, o = {}) => {
    const THREE = W3.THREE, g = W3.group(w);
    const Wd = 10.2, Dp = 10.0, Ht = 1.5;          // LTO 磁带盒 102 × 100 × 15 mm
    const shellMat = W3.mat.plastic('#2e3034', { rough: 0.42, clearcoat: 0.3, ccRough: 0.32 });
    const dark = W3.mat.plastic('#1c1e21', { rough: 0.65 });

    const shell = W3.group(w, g);
    const outer = W3.outline.rrect(cm(Wd), cm(Dp), cm(0.45), 6);
    W3.mesh(w, W3.extrude(outer, cm(0.51), { bevel: cm(0.07), bevelSegments: 2 }), shellMat,
      { parent: shell, pos: [0, cm(Ht - 0.07), 0], rot: W3.flat.down });
    W3.mesh(w, W3.extrude(outer, cm(0.66), { bevel: cm(0.07), bevelSegments: 2 }), shellMat,
      { parent: shell, pos: [0, cm(0.07), 0], rot: W3.flat.down });

    // 标签：整块贴在顶面
    const label = W3.group(w, g);
    const labShape = W3.outline.rrect(cm(8.6), cm(8.2), cm(0.2), 5);
    W3.mesh(w, W3.extrude(labShape, cm(0.02)), W3.mat.paper(C.print), { parent: label, pos: [0, cm(Ht + 0.02), 0], rot: W3.flat.down });
    const tex = texLabel([
      { text: '磁带', size: 150, weight: 800, font: 'Serif SC', color: C.ink, x: 130, y: 180 },
      { text: '数据备份用 · 示意', size: 58, weight: 500, color: C.dim, x: 130, y: 275 },
    ], {
      draw: (c, W, H) => {
        c.fillStyle = C.accent; c.fillRect(0, 0, W, 46);
        c.strokeStyle = 'rgba(27,29,33,0.2)'; c.lineWidth = 3;
        for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(110, 380 + i * 82); c.lineTo(W - 110, 380 + i * 82); c.stroke(); }
        c.fillStyle = 'rgba(27,29,33,0.35)'; c.fillRect(W - 300, H - 150, 200, 8);
      },
    });
    const face = new THREE.Mesh(printGeo(labShape), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.92 }));
    face.position.set(0, cm(Ht + 0.021), 0);
    face.rotation.x = -Math.PI / 2;
    label.add(face);

    // 背面的带门：装进机器时这一面朝前
    const door = W3.group(w, g);
    W3.mesh(w, new THREE.BoxGeometry(cm(Wd - 0.6), cm(Ht - 0.45), cm(0.12)), dark,
      { parent: door, pos: [0, cm(Ht / 2), cm(-Dp / 2 + 0.1)] });
    W3.mesh(w, new THREE.BoxGeometry(cm(2.2), cm(0.3), cm(0.2)), W3.mat.plastic('#15171a', { rough: 0.7 }),
      { parent: door, pos: [0, cm(Ht / 2), cm(-Dp / 2 + 0.22)] });

    // 写保护开关：左前角的一个小滑块
    const prot = W3.group(w, g);
    W3.mesh(w, new THREE.BoxGeometry(cm(0.5), cm(0.7), cm(0.16)), W3.mat.plastic(C.accent, { rough: 0.45 }),
      { parent: prot, pos: [cm(-Wd / 2 + 0.9), cm(Ht / 2), cm(-Dp / 2 + 0.08)] });
    W3.mesh(w, new THREE.BoxGeometry(cm(0.9), cm(1.0), cm(0.12)), dark,
      { parent: prot, pos: [cm(-Wd / 2 + 0.9), cm(Ht / 2), cm(-Dp / 2 + 0.03)] });

    // 顶面前缘的防滑纹
    for (let i = 0; i < 7; i++) {
      W3.mesh(w, new THREE.BoxGeometry(cm(0.16), cm(0.04), cm(2.2)), shellMat,
        { parent: shell, pos: [cm(-2.6 + i * 0.42), cm(Ht + 0.02), cm(Dp / 2 - 1.6)], cast: false });
    }

    shell.userData.dir = [0, 1, 0]; shell.userData.k = 1.2;
    label.userData.dir = [0, 1, 0]; label.userData.k = 1.7;
    door.userData.dir = [0, 0, -1]; door.userData.k = 1.6;
    prot.userData.dir = [-1, 0.6, -0.4]; prot.userData.k = 1.8;

    return { group: g, parts: { shell, label, door, prot }, size: [cm(Wd), cm(Ht), cm(Dp)] };
  }, {
    label: 'LTO 磁带盒',
    note: '102 × 100 × 15 mm；今天还在用的那一种；顶面标签、背面带门、左前角写保护开关；尺寸按公开规格取整',
    partNames: { shell: '外壳', label: '标签', door: '带门', prot: '写保护开关' },
  });
})();
