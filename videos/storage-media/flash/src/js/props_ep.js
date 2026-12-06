// 这一集自己的实物模型（闪存）：浮栅单元、闪存芯片、U 盘、存储卡、固态盘、NAND 串、三维 NAND、
// M.2 固态盘、量子隧穿、阈值电压分布、NOR 阵列、晶粒版面。
// 约定见 props.js 开头：1 单位 = 5 cm（W3.cm）；底面落在 y = 0；XZ 平面以原点为中心；正面朝 +Z。
// 机理示意模型（存储单元、NAND 串、三维堆叠等）放大到适合镜头观看的尺寸，meta.note 里注明「示意，尺寸放大」。
// 真实尺寸很小的实物（芯片、存储卡）按真实比例做，镜头自己靠近。
// 检视：node tools/propbench.js <名字|all> [--scale 0.5 --name 后缀]
(function () {
  const W3 = window.W3;
  const cm = W3.cm;
  const C = W3.col;

  // ── 共用层缺的能力就地补（不改共用文件）──
  const phys = (o) => new W3.THREE.MeshPhysicalMaterial(o);
  const std = (o) => new W3.THREE.MeshStandardMaterial(o);
  // 硅：不用 W3.mat.silicon 的虹彩（那层虹彩在台面上偏红），这里用不带虹彩的版本
  const matSi = (color, rough = 0.4, metal = 0.35) => phys({ color, metalness: metal, roughness: rough });

  // 印字面：贴在某个面上的一张带画布贴图的薄片。画布 ≤1024，固定种子，不用外部字体文件
  function printFace(w, parent, o) {
    const cw = o.cw || 512, ch = Math.max(64, Math.min(1024, Math.round(cw * o.h / o.w)));
    const tex = W3.tex.canvas(cw, ch, o.draw);
    const mat = phys({
      map: tex, roughness: o.rough != null ? o.rough : 0.52, metalness: 0,
      clearcoat: o.clearcoat != null ? o.clearcoat : 0.2, clearcoatRoughness: 0.35,
      transparent: !!o.transparent, opacity: o.opacity != null ? o.opacity : 1,
    });
    return W3.mesh(w, new W3.THREE.PlaneGeometry(o.w, o.h), mat, {
      parent, pos: o.pos, rot: o.rot || [-Math.PI / 2, 0, 0], cast: o.cast !== false, receive: o.receive !== false,
    });
  }

  // 两片半壳：中间留一道接缝，缝里露出深色内芯（塑料件常见做法）
  function seamShell(w, parent, o) {
    const g = W3.group(w, parent), gap = o.gap != null ? o.gap : 0.02, h = o.h, r = o.r != null ? o.r : 0.04;
    const hh = (h - gap) / 2;
    const up = W3.mesh(w, W3.rbox(o.w, hh, o.d, r, 2), o.mat, { parent: g, pos: [0, (h + gap) / 4, 0] });
    const dn = W3.mesh(w, W3.rbox(o.w, hh, o.d, r, 2), o.mat, { parent: g, pos: [0, -(h + gap) / 4, 0] });
    const core = W3.mesh(w, W3.rbox(o.w - gap, h, o.d - gap, r * 0.8, 1), o.core || W3.mat.plastic('#3a3d42', { rough: 0.6 }), { parent: g });
    core.userData.fixed = true;
    return { group: g, up, dn, core };
  }

  // 颜色插值：阈值电压档从冷到暖
  function mix(a, b, k) {
    const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const A = hx(a), B = hx(b);
    return '#' + [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * k).toString(16).padStart(2, '0')).join('');
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 1 · cell 浮栅存储单元（剖面示意，尺寸放大）
  //    P 型硅衬底、N+ 源漏、沟道、隧穿氧化层、浮栅、栅间介质、控制栅、源漏电极。
  //    浮栅做成前面开口的壳：看得见里面关着的电子。o.fg = false 时是普通 MOSFET。
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('cell', (w, o = {}) => {
    const g = W3.group(w);
    const hasFG = o.fg !== false;
    const W = 5.8, D = 3.6, H = 1.8, subH = 1.25, topH = H - subH;
    const matSub = matSi('#3d4553', 0.42);
    const matN = matSi('#20252e', 0.3, 0.5);
    const matCh = matSi('#59677b', 0.34, 0.45);
    const matOx = W3.mat.glass('#d3e2ec', { opacity: 0.5 });
    const matIpd = W3.mat.glass('#b9d4e6', { opacity: 0.7 });
    const matPoly = hasFG ? phys({ color: '#8b9199', metalness: 0.5, roughness: 0.34, transparent: true, opacity: 0.55, depthWrite: false }) : matSi('#8b9199', 0.34, 0.55);
    const matMetal = W3.mat.metal('#c9ccd2', { metalness: 0.9, rough: 0.28, roughMap: W3.tex.brushed(512, 5, 165, 225) });

    const substrate = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(W), cm(subH), cm(D), cm(0.05), 2), matSub, { parent: substrate, pos: [0, cm(subH / 2), 0] });
    const channel = W3.mesh(w, W3.rbox(cm(3.0), cm(topH), cm(D), cm(0.02), 1), matCh, { parent: substrate, pos: [0, cm(subH + topH / 2), 0] });
    const source = W3.mesh(w, W3.rbox(cm(1.4), cm(topH), cm(D), cm(0.02), 1), matN, { parent: substrate, pos: [-cm(2.2), cm(subH + topH / 2), 0] });
    const drain = W3.mesh(w, W3.rbox(cm(1.4), cm(topH), cm(D), cm(0.02), 1), matN, { parent: substrate, pos: [cm(2.2), cm(subH + topH / 2), 0] });

    // 隧穿氧化层：很薄的一层透明绝缘层（厚度按观看需要放大）
    const oxide = W3.mesh(w, W3.rbox(cm(3.4), cm(0.08), cm(2.6), cm(0.01), 1), matOx, { parent: g, pos: [0, cm(1.84), 0], cast: false });

    // 浮栅：多晶硅，前面剖开成壳；里面放一组电子小球（缺省隐藏）
    const fg = W3.group(w, g);
    const electrons = [];
    if (hasFG) {
      W3.mesh(w, W3.rbox(cm(2.4), cm(0.7), cm(2.0), cm(0.03), 1), matPoly, { parent: fg, pos: [0, cm(2.23), 0] });
      const r = seeded(7);
      for (let i = 0; i < 12; i++) {
        const e = W3.mesh(w, new W3.THREE.SphereGeometry(cm(0.085), 14, 10), std({ color: '#a9cfe8', emissive: '#2c6f9e', emissiveIntensity: 0.55, roughness: 0.34, metalness: 0.05 }), {
          parent: fg, pos: [cm((r() - 0.5) * 1.9), cm(2.02 + r() * 0.4), cm(-0.7 + r() * 1.5)],
        });
        e.visible = false; e.userData.fixed = true;
        electrons.push(e);
      }
    } else {
      fg.visible = false;
    }

    // 栅间介质（ONO）：包在浮栅四周的绝缘层，剖面朝 +Z 打开
    const ipd = W3.group(w, g);
    if (hasFG) {
      W3.mesh(w, W3.rbox(cm(0.12), cm(0.82), cm(2.0), cm(0.01), 1), matIpd, { parent: ipd, pos: [-cm(1.26), cm(2.29), 0], cast: false });
      W3.mesh(w, W3.rbox(cm(0.12), cm(0.82), cm(2.0), cm(0.01), 1), matIpd, { parent: ipd, pos: [cm(1.26), cm(2.29), 0], cast: false });
      W3.mesh(w, W3.rbox(cm(2.64), cm(0.12), cm(2.0), cm(0.01), 1), matIpd, { parent: ipd, pos: [0, cm(2.64), 0], cast: false });
      W3.mesh(w, W3.rbox(cm(2.4), cm(0.7), cm(0.12), cm(0.01), 1), matIpd, { parent: ipd, pos: [0, cm(2.23), -cm(1.06)], cast: false });
    } else ipd.visible = false;

    // 控制栅
    const cg = W3.mesh(w, W3.rbox(cm(2.9), cm(0.72), cm(2.3), cm(0.04), 2), matMetal, { parent: g, pos: [0, cm(3.06), 0] });

    // 源漏电极：焊柱 + 向两侧引出的金属条
    const contact = (sx) => {
      const c = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(0.4), cm(0.62), cm(0.5), cm(0.03), 1), matMetal, { parent: c, pos: [sx * cm(2.2), cm(2.11), 0] });
      W3.mesh(w, W3.rbox(cm(0.75), cm(0.22), cm(0.5), cm(0.03), 1), matMetal, { parent: c, pos: [sx * cm(2.58), cm(2.31), 0] });
      return c;
    };
    const contactS = contact(-1), contactD = contact(1);

    return {
      group: g,
      parts: { substrate, source, drain, channel, oxide, fg, ipd, cg, contactS, contactD, electrons },
      size: [cm(W), cm(3.42), cm(D)],
    };
  }, {
    label: '浮栅存储单元',
    note: '剖面示意，尺寸放大；浮栅剖开成壳，看得见里面关着的电子（parts.electrons 数组，缺省隐藏）。o.fg = false 是普通 MOSFET 对照',
    partNames: { substrate: 'P 型硅衬底', source: '源极 N+', drain: '漏极 N+', channel: '沟道', oxide: '隧穿氧化层', fg: '浮栅（多晶硅）', ipd: '栅间介质', cg: '控制栅', contactS: '源极电极', contactD: '漏极电极', electrons: '浮栅里的电子' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 2 · chip 闪存芯片：kind = tsop（缺省）/ bga / dip
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('chip', (w, o = {}) => {
    const kind = o.kind || 'tsop';
    const g = W3.group(w);
    const matBody = W3.mat.plastic('#1c1f24', { rough: 0.42, clearcoat: 0.35, ccRough: 0.28 });
    const matLead = W3.mat.metal('#c9ccd2', { metalness: 0.95, rough: 0.24, roughMap: W3.tex.brushed(512, 9, 160, 228) });
    const matGold = W3.mat.gold();

    if (kind === 'bga') {
      // 翻过来看的底面：焊球朝上（正面的刻字在底下）
      const body = W3.mesh(w, W3.rbox(cm(1.4), cm(0.1), cm(1.4), cm(0.02), 1), W3.mat.plastic('#20242a', { rough: 0.45 }), { parent: g, pos: [0, cm(0.05), 0] });
      const mark = W3.group(w, g);
      printFace(w, mark, {
        w: cm(1.1), h: cm(1.1), pos: [0, cm(0.1005), 0], cw: 256, ch: 256,
        draw: (c, W, H) => {
          c.fillStyle = '#20242a'; c.fillRect(0, 0, W, H);
          // 焊球面：只标 1 脚的位置（刻字在翻过去的底面）
          c.beginPath(); c.arc(W * 0.14, H * 0.16, 9, 0, Math.PI * 2); c.fillStyle = '#c9ccd2'; c.fill();
          c.strokeStyle = '#6d7278'; c.lineWidth = 4;
          c.beginPath(); c.moveTo(W * 0.14, H * 0.06); c.lineTo(W * 0.14, H * 0.26); c.stroke();
        },
      });
      const balls = [];
      const bg = new W3.THREE.SphereGeometry(cm(0.03), 10, 7);
      for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
        const b = W3.mesh(w, bg, matGold, { parent: g, pos: [cm(-0.585 + i * 0.13), cm(0.125), cm(-0.585 + j * 0.13)] });
        b.userData.fixed = true; balls.push(b);
      }
      return { group: g, parts: { body, mark, balls }, size: [cm(1.4), cm(0.16), cm(1.4)] };
    }

    if (kind === 'dip') {
      // 8 脚 DIP：黑色塑封本体 + 两排插针
      const body = W3.mesh(w, W3.rbox(cm(0.93), cm(0.32), cm(2.0), cm(0.05), 2), matBody, { parent: g, pos: [0, cm(0.51), 0] });
      const mark = W3.group(w, g);
      printFace(w, mark, {
        w: cm(0.7), h: cm(1.5), pos: [0, cm(0.6705), 0], cw: 256, ch: 512,
        draw: (c, W, H) => {
          c.fillStyle = '#1c1f24'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#c9ccd2'; c.textAlign = 'center';
          c.font = '700 44px "Sans SC"'; c.fillText('FLASH', W / 2, H * 0.3);
          c.font = '500 34px "Sans SC"'; c.fillText('示意', W / 2, H * 0.42);
          c.beginPath(); c.arc(W * 0.22, H * 0.15, 8, 0, Math.PI * 2); c.fillStyle = '#8f9195'; c.fill();
        },
      });
      const pins = [];
      const pg = new W3.THREE.BoxGeometry(cm(0.05), cm(0.35), cm(0.05));
      for (let side = -1; side <= 1; side += 2) for (let i = 0; i < 4; i++) {
        const p = W3.mesh(w, pg, matLead, { parent: g, pos: [side * cm(0.381), cm(0.175), cm(-0.381 + i * 0.254)] });
        p.userData.fixed = true; pins.push(p);
      }
      return { group: g, parts: { body, mark, pins }, size: [cm(0.93), cm(0.67), cm(2.0)] };
    }

    // TSOP：12 × 20 × 1.2 mm，48 脚（两边各 24，脚距 0.5 mm）
    const body = W3.mesh(w, W3.rbox(cm(1.2), cm(0.12), cm(2.0), cm(0.04), 2), matBody, { parent: g, pos: [0, cm(0.16), 0] });
    const mark = W3.group(w, g);
    printFace(w, mark, {
      w: cm(1.16), h: cm(1.94), pos: [0, cm(0.2205), 0], cw: 384, ch: 640,
      draw: (c, W, H) => {
        c.fillStyle = '#1c1f24'; c.fillRect(0, 0, W, H);
        c.textAlign = 'center'; c.fillStyle = '#c9ccd2';
        c.font = '700 58px "Sans SC"'; c.fillText('FLASH', W / 2, H * 0.28);
        c.font = '500 40px "Sans SC"'; c.fillText('NAND', W / 2, H * 0.38);
        c.fillStyle = '#7d8188'; c.font = '500 34px "Sans SC"'; c.fillText('示意', W / 2, H * 0.47);
        c.beginPath(); c.arc(W * 0.17, H * 0.13, 11, 0, Math.PI * 2); c.fillStyle = '#8f9195'; c.fill();
      },
    });
    // 翼形引脚：截面挤出后左右各摆 24 只
    const prof = [[0.60, 0.155], [0.74, 0.105], [0.90, 0.045], [0.90, 0], [0.84, 0], [0.84, 0.032], [0.70, 0.078], [0.60, 0.118]];
    const mkLead = (side) => W3.extrude(prof.map((p) => [side * cm(p[0]), cm(p[1])]), cm(0.032), { curveSegments: 2 });
    const gR = mkLead(1), gL = mkLead(-1);
    const leads = [];
    for (let i = 0; i < 24; i++) {
      const z = cm(-0.575 + i * 0.05);
      const a = W3.mesh(w, gR, matLead, { parent: g, pos: [0, 0, z] });
      const b = W3.mesh(w, gL, matLead, { parent: g, pos: [0, 0, z] });
      a.userData.fixed = true; b.userData.fixed = true;
      leads.push(a, b);
    }
    return { group: g, parts: { body, mark, leads }, size: [cm(1.85), cm(0.22), cm(2.0)] };
  }, {
    label: '闪存芯片',
    note: 'kind = tsop（缺省，12×20×1.2 mm，48 脚）/ bga（翻过来看焊球）/ dip；刻字为通用字样',
    partNames: { body: '封装本体', mark: '激光刻字与 1 脚标记', leads: '引脚', balls: '焊球', pins: '插针' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 3 · usb U 盘：Type-A 插头（金属壳 + 两个方孔 + 白色舌片）、外壳、指示灯
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('usb', (w, o = {}) => {
    const g = W3.group(w);
    const isMetal = o.shell === 'metal';
    const matShell = isMetal ? W3.mat.metal('#b9bcc2', { metalness: 0.9, rough: 0.3, roughMap: W3.tex.brushed(512, 13, 170, 225) })
      : W3.mat.plastic(C.shellBlue, { rough: 0.42, clearcoat: 0.45, ccRough: 0.22 });
    const matSteel = W3.mat.metal('#c9ccd2', { metalness: 0.95, rough: 0.22 });
    const matTongue = W3.mat.plastic('#eceae3', { rough: 0.5, clearcoat: 0.2 });
    const matGold = W3.mat.gold();

    // 外壳：4.3 cm 长的两片半壳，接缝露内芯
    const shell = seamShell(w, g, { w: cm(1.8), h: cm(0.8), d: cm(4.3), r: cm(0.12), gap: cm(0.035), mat: matShell });
    const body = shell.group;
    body.position.set(0, cm(0.4), cm(-0.6));
    // 靠近插头的一道强调色
    const band = W3.mesh(w, W3.rbox(cm(1.84), cm(0.84), cm(0.14), cm(0.05), 2), W3.mat.plastic(C.accent, { rough: 0.4, clearcoat: 0.4 }), { parent: g, pos: [0, cm(0.4), cm(1.32)] });
    band.userData.fixed = true;

    // Type-A 插头：金属壳（12 × 4.5 × 12 mm），前端朝 +Z
    const plug = W3.group(w, g);
    const shellOutline = W3.outline.rrect(cm(1.2), cm(0.45), cm(0.05), 3);
    const hole = W3.outline.rrect(cm(1.06), cm(0.33), cm(0.03), 3);
    W3.mesh(w, W3.extrude(shellOutline, cm(1.2), { holes: [hole], curveSegments: 4 }), matSteel, { parent: plug, pos: [0, cm(0.365), cm(1.55)] });
    // 顶面上的两个方孔（做成嵌在壳面上的暗方块）
    for (const sx of [-1, 1]) {
      const h = W3.mesh(w, W3.rbox(cm(0.17), cm(0.02), cm(0.17), cm(0.005), 1), W3.mat.plastic('#14161a', { rough: 0.85 }), { parent: plug, pos: [sx * cm(0.29), cm(0.598), cm(2.05)] });
      h.userData.fixed = true;
    }
    // 白色舌片 + 四条金手指（舌片一直伸到插头的口）
    const tongue = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(0.92), cm(0.12), cm(1.06), cm(0.01), 1), matTongue, { parent: tongue, pos: [0, cm(0.365), cm(2.18)] });
    for (let i = 0; i < 4; i++) {
      const c = W3.mesh(w, W3.rbox(cm(0.14), cm(0.02), cm(0.88), cm(0.005), 1), matGold, { parent: tongue, pos: [cm(-0.27 + i * 0.18), cm(0.428), cm(2.18)] });
      c.userData.fixed = true;
    }
    // 指示灯
    const led = W3.group(w, g);
    W3.mesh(w, new W3.THREE.SphereGeometry(cm(0.075), 16, 12), phys({ color: '#e08a3c', emissive: '#c2410c', emissiveIntensity: 0.8, roughness: 0.18, clearcoat: 1 }), { parent: led, pos: [0, cm(0.80), cm(1.05)] });
    W3.mesh(w, new W3.THREE.CylinderGeometry(cm(0.095), cm(0.095), cm(0.02), 20), W3.mat.plastic('#2a2c30', { rough: 0.6 }), { parent: led, pos: [0, cm(0.795), cm(1.05)] });

    return { group: g, parts: { plug, tongue, body, led }, size: [cm(1.85), cm(0.88), cm(5.5)] };
  }, {
    label: 'U 盘',
    note: 'Type-A 插头 + 两片半壳外壳；整体约 5.5 × 1.8 × 0.8 cm；o.shell = metal 可换成金属外壳',
    partNames: { plug: 'Type-A 金属插头', tongue: '白色舌片与触点', body: '外壳', led: '指示灯' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 4 · sd 存储卡：kind = sd（缺省）/ microsd / cf
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('sd', (w, o = {}) => {
    const kind = o.kind || 'sd';
    const g = W3.group(w);
    const matCard = W3.mat.plastic('#2f3238', { rough: 0.52, clearcoat: 0.25, ccRough: 0.35 });
    const matGold = W3.mat.gold();

    if (kind === 'microsd') {
      // 15 × 11 × 1 mm
      const ow = 1.5, oh = 1.1, th = 0.1;
      const pts = [[0.75, -0.55], [0.75, 0.55], [-0.55, 0.55], [-0.75, 0.35], [-0.75, -0.55]];
      const bevel = 0.012, depth = th - 2 * bevel;
      const body = W3.mesh(w, W3.extrude(pts.map((p) => [cm(p[0]), cm(p[1])]), cm(depth), { bevel: cm(bevel), curveSegments: 2 }), matCard, { parent: g, pos: [0, cm(bevel), 0], rot: W3.flat.up });
      const label = printFace(w, g, {
        w: cm(1.25), h: cm(0.8), pos: [0, cm(th + 0.001), 0], cw: 384, ch: 256, rough: 0.6,
        draw: (c, W, H) => {
          c.fillStyle = '#eceae3'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#2f3238'; c.textAlign = 'center';
          c.font = '700 54px "Sans SC"'; c.fillText('microSD', W / 2, H * 0.42);
          c.fillStyle = '#7d8188'; c.font = '500 40px "Sans SC"'; c.fillText('示意', W / 2, H * 0.66);
          c.fillStyle = '#c2410c'; c.fillRect(0, 0, W, 10);
        },
      });
      const pads = [];
      for (let i = 0; i < 8; i++) {
        const p = W3.mesh(w, W3.rbox(cm(0.1), cm(0.015), cm(0.2), cm(0.005), 1), matGold, { parent: g, pos: [cm(-0.35 + i * 0.1), cm(0.007), cm(0.5)] });
        p.userData.fixed = true; pads.push(p);
      }
      const lock = W3.group(w, g); lock.visible = false;
      return { group: g, parts: { body, pads, label, lock }, size: [cm(ow), cm(th), cm(oh)] };
    }

    if (kind === 'cf') {
      // CompactFlash：42.8 × 36.4 × 3.3 mm，边缘一排触点
      const ow = 4.28, oh = 3.64, th = 0.33;
      const body = W3.mesh(w, W3.rbox(cm(ow), cm(th), cm(oh), cm(0.06), 2), matCard, { parent: g, pos: [0, cm(th / 2), 0] });
      const label = printFace(w, g, {
        w: cm(2.6), h: cm(2.0), pos: [cm(0.3), cm(th + 0.001), cm(0.4)], cw: 512, ch: 384, rough: 0.6,
        draw: (c, W, H) => {
          c.fillStyle = '#eceae3'; c.fillRect(0, 0, W, H);
          c.fillStyle = '#2f3238'; c.textAlign = 'center';
          c.font = '700 58px "Sans SC"'; c.fillText('CompactFlash', W / 2, H * 0.42);
          c.fillStyle = '#7d8188'; c.font = '500 44px "Sans SC"'; c.fillText('示意', W / 2, H * 0.66);
          c.fillStyle = '#c2410c'; c.fillRect(0, 0, W, 12);
        },
      });
      const pads = [];
      for (let i = 0; i < 22; i++) {
        const p = W3.mesh(w, W3.rbox(cm(0.07), cm(0.02), cm(0.5), cm(0.005), 1), matGold, { parent: g, pos: [cm(-1.9 + i * 0.18), cm(0.1), cm(oh / 2 - 0.26)] });
        p.userData.fixed = true; pads.push(p);
      }
      const lock = W3.mesh(w, new W3.THREE.CylinderGeometry(cm(0.1), cm(0.1), cm(0.02), 16), W3.mat.plastic('#14161a', { rough: 0.85 }), { parent: g, pos: [cm(-ow / 2 + 0.02), cm(0.13), cm(-oh / 2 + 0.5)], rot: [0, 0, Math.PI / 2] });
      return { group: g, parts: { body, pads, label, lock }, size: [cm(ow), cm(th), cm(oh)] };
    }

    // SD：32 × 24 × 2.1 mm，左上角斜角，9 个触点（背面下边），侧面写保护滑块
    const ow = 2.4, oh = 3.2, th = 0.21;
    const pts = [[1.2, -1.6], [1.2, 1.6], [-0.85, 1.6], [-1.2, 1.25], [-1.2, -1.6]];
    const bevel = 0.015, depth = th - 2 * bevel;
    const body = W3.mesh(w, W3.extrude(pts.map((p) => [cm(p[0]), cm(p[1])]), cm(depth), { bevel: cm(bevel), curveSegments: 2 }), matCard, { parent: g, pos: [0, cm(bevel), 0], rot: W3.flat.up });
    const label = printFace(w, g, {
      w: cm(1.9), h: cm(2.5), pos: [0, cm(th + 0.001), cm(0.05)], cw: 384, ch: 512, rough: 0.6,
      draw: (c, W, H) => {
        c.fillStyle = '#eceae3'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#c2410c'; c.fillRect(0, 0, W, 26);
        c.fillStyle = '#2f3238'; c.textAlign = 'center';
        c.font = '700 76px "Sans SC"'; c.fillText('SD', W / 2, H * 0.26);
        c.font = '500 46px "Sans SC"'; c.fillStyle = '#55595f'; c.fillText('存储卡 · 示意', W / 2, H * 0.38);
        c.strokeStyle = '#a9a59c'; c.lineWidth = 3;
        for (let i = 0; i < 3; i++) { c.strokeRect(W * 0.16, H * (0.52 + i * 0.11), W * 0.68, H * 0.075); }
      },
    });
    // 9 个触点：在背面、贴着下边，稍微露一点边
    const pads = [];
    for (let i = 0; i < 9; i++) {
      const p = W3.mesh(w, W3.rbox(cm(0.16), cm(0.02), cm(0.36), cm(0.005), 1), matGold, { parent: g, pos: [cm(-0.8 + i * 0.2), cm(0.012), cm(oh / 2 - 0.16)] });
      p.userData.fixed = true; pads.push(p);
    }
    const lock = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(0.1), cm(0.09), cm(0.7), cm(0.02), 1), W3.mat.plastic('#c9ccd2', { rough: 0.5 }), { parent: lock, pos: [-cm(ow / 2 + 0.01), cm(th - 0.05), cm(-0.7)] });
    W3.mesh(w, W3.rbox(cm(0.06), cm(0.13), cm(0.26), cm(0.01), 1), W3.mat.plastic('#14161a', { rough: 0.8 }), { parent: lock, pos: [-cm(ow / 2 + 0.005), cm(th - 0.05), cm(-0.7)] });

    return { group: g, parts: { body, pads, label, lock }, size: [cm(ow + 0.12), cm(th), cm(oh)] };
  }, {
    label: '存储卡',
    note: 'kind = sd（缺省 32×24×2.1 mm，9 个触点在背面下边，翻过来看）/ microsd（15×11×1 mm）/ cf',
    partNames: { body: '卡体', pads: '金属触点', label: '标签区', lock: '写保护滑块' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 5 · ssd 2.5 英寸 SATA 固态盘：100 × 69.85 × 7 mm；o.open = true 拿掉上盖露出电路板
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('ssd', (w, o = {}) => {
    const g = W3.group(w);
    const OW = 6.985, OD = 10.0, OH = 0.7;
    const matShell = W3.mat.metal('#b7bac0', { metalness: 0.85, rough: 0.36, roughMap: W3.tex.brushed(512, 17, 185, 228) });
    const matPcb = W3.mat.plastic(C.pcb, { rough: 0.62, clearcoat: 0.12 });
    const matChip = W3.mat.plastic('#191c21', { rough: 0.4, clearcoat: 0.3 });
    const matGold = W3.mat.gold();
    const matRed = W3.mat.plastic('#8e2f2a', { rough: 0.55 });
    const matBlack = W3.mat.plastic('#24262b', { rough: 0.6 });

    const kase = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(OW), cm(0.12), cm(OD), cm(0.05), 2), matShell, { parent: kase, pos: [0, cm(0.06), 0] });
    W3.mesh(w, W3.rbox(cm(0.1), cm(0.48), cm(OD), cm(0.03), 1), matShell, { parent: kase, pos: [-cm(OW / 2 - 0.05), cm(0.36), 0] });
    W3.mesh(w, W3.rbox(cm(0.1), cm(0.48), cm(OD), cm(0.03), 1), matShell, { parent: kase, pos: [cm(OW / 2 - 0.05), cm(0.36), 0] });
    W3.mesh(w, W3.rbox(cm(OW), cm(0.48), cm(0.1), cm(0.03), 1), matShell, { parent: kase, pos: [0, cm(0.36), -cm(OD / 2 - 0.05)] });
    W3.mesh(w, W3.rbox(cm(OW), cm(0.16), cm(0.1), cm(0.03), 1), matShell, { parent: kase, pos: [0, cm(0.2), cm(OD / 2 - 0.05)] });

    const cover = W3.mesh(w, W3.rbox(cm(OW), cm(0.1), cm(OD), cm(0.05), 2), matShell, { parent: g, pos: [0, cm(0.65), 0] });
    cover.visible = !o.open;
    // 上盖的标签：只印通用词，不写厂商与型号；挂在盖子上，o.open 时跟着一起隐藏
    printFace(w, cover, {
      w: cm(5.6), h: cm(4.4), pos: [0, cm(0.051), cm(-0.9)], cw: 768, rough: 0.7, clearcoat: 0.05,
      draw: (c, W, H) => {
        c.fillStyle = '#24262b'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#c2410c'; c.fillRect(0, 0, W, 26);
        c.textAlign = 'left'; c.fillStyle = '#eceae3';
        c.font = '800 170px "Sans SC"'; c.fillText('SSD', 48, 230);
        c.font = '500 60px "Sans SC"'; c.fillStyle = '#c9ccd2'; c.fillText('固态盘 · 示意', 52, 320);
        c.strokeStyle = '#6d7278'; c.lineWidth = 3;
        for (let i = 0; i < 3; i++) c.strokeRect(52, 372 + i * 54, 420, 34);
        c.fillStyle = '#8f9195'; c.font = '500 40px "Sans SC"'; c.fillText('NAND', 520, 410);
        const r = seeded(41); let x = 520;                       // 条码样的竖线：固定种子
        c.fillStyle = '#c9ccd2';
        while (x < W - 50) { const bw = 3 + Math.floor(r() * 7); c.fillRect(x, 452, bw, 90); x += bw + 3 + Math.floor(r() * 6); }
      },
    });

    const pcb = W3.mesh(w, W3.rbox(cm(OW - 0.35), cm(0.08), cm(OD - 0.4), cm(0.02), 1), matPcb, { parent: g, pos: [0, cm(0.18), 0] });
    const controller = W3.mesh(w, W3.rbox(cm(1.05), cm(0.16), cm(1.05), cm(0.03), 1), matChip, { parent: g, pos: [-cm(2.1), cm(0.30), -cm(3.1)] });
    const dram = W3.mesh(w, W3.rbox(cm(0.72), cm(0.12), cm(0.5), cm(0.03), 1), matChip, { parent: g, pos: [-cm(2.1), cm(0.28), -cm(1.85)] });
    const nand = [];
    for (let i = 0; i < 4; i++) {
      const p = W3.mesh(w, W3.rbox(cm(1.35), cm(0.14), cm(1.05), cm(0.03), 1), matChip, { parent: g, pos: [cm(1.7), cm(0.29), cm(-2.9 + i * 1.5)] });
      nand.push(p);
    }
    // 小的贴片元件
    const r = seeded(23);
    for (let i = 0; i < 14; i++) {
      const s = W3.mesh(w, W3.rbox(cm(0.12), cm(0.06), cm(0.09), cm(0.01), 1), r() > 0.5 ? matBlack : W3.mat.plastic('#b8b3a6', { rough: 0.6 }), {
        parent: g, pos: [cm(-3.0 + r() * 1.5), cm(0.25), cm(-4.0 + r() * 5.5)],
      });
      s.userData.fixed = true;
    }
    // SATA 接口（7 + 15 针）
    const connector = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(1.5), cm(0.26), cm(0.7), cm(0.03), 1), matRed, { parent: connector, pos: [0, cm(0.29), cm(OD / 2 - 0.45)] });
    W3.mesh(w, W3.rbox(cm(1.5), cm(0.26), cm(0.7), cm(0.03), 1), matBlack, { parent: connector, pos: [0, cm(0.29), cm(OD / 2 - 1.15)] });
    for (let i = 0; i < 15; i++) {
      const p = W3.mesh(w, W3.rbox(cm(0.06), cm(0.03), cm(0.5), cm(0.005), 1), matGold, { parent: connector, pos: [cm(-0.62 + i * 0.09), cm(0.29), cm(OD / 2 - 0.2)] });
      p.userData.fixed = true;
    }

    return { group: g, parts: { case: kase, cover, pcb, controller, nand, dram, connector }, size: [cm(OW), cm(OH), cm(OD)] };
  }, {
    label: '2.5 英寸固态盘',
    note: '100 × 69.85 × 7 mm；o.open = true 拿掉上盖，露出主控、NAND、缓存与接口',
    partNames: { case: '金属外壳', cover: '上盖', pcb: '电路板', controller: '主控芯片', nand: 'NAND 芯片', dram: '缓存', connector: 'SATA 接口' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 6 · nandString NAND 串（示意，尺寸放大）：沿位线排开的单元、字线、两端的选择晶体管
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('nandString', (w, o = {}) => {
    const n = o.n || 8;
    const g = W3.group(w);
    const matSub = matSi('#39404e', 0.62, 0.15);
    const matCh = matSi('#4a5666', 0.38, 0.45);
    const matFg = matSi('#9aa0a8', 0.3, 0.7);
    const matMetal = W3.mat.metal('#a7abb2', { metalness: 0.8, rough: 0.4 });
    const matGate = W3.mat.metal('#7f858d', { metalness: 0.78, rough: 0.44 });
    const matOx = W3.mat.glass('#d3e2ec', { opacity: 0.45 });

    const base = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(11.2), cm(0.15), cm(3.0), cm(0.04), 1), matSub, { parent: base, pos: [0, cm(0.075), 0] });

    const pitch = 0.9, span = (n - 1) * pitch;
    const cells = [], wordLines = [];
    for (let i = 0; i < n; i++) {
      const x = cm(-span / 2 + i * pitch);
      const c = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(0.36), cm(0.7), cm(0.9), cm(0.02), 1), matCh, { parent: c, pos: [x, cm(0.5), 0] });
      W3.mesh(w, W3.rbox(cm(0.42), cm(0.05), cm(0.8), cm(0.01), 1), matOx, { parent: c, pos: [x, cm(0.875), 0], cast: false });
      W3.mesh(w, W3.rbox(cm(0.54), cm(0.18), cm(0.7), cm(0.015), 1), matFg, { parent: c, pos: [x, cm(0.99), 0] });
      cells.push(c);
      // 字线（也就是控制栅）：沿 Z 横跨整排，伸出到阵列外
      const wl = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(0.54), cm(0.09), cm(3.4), cm(0.02), 1), matGate, { parent: wl, pos: [x, cm(1.13), 0] });
      W3.mesh(w, W3.rbox(cm(0.44), cm(0.07), cm(1.4), cm(0.02), 1), matGate, { parent: wl, pos: [x, cm(1.13), -cm(2.35)] });
      wordLines.push(wl);
    }

    // 位线：前面一条横贯的金属条，每个单元引一根小接线上去
    const bitline = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(10.6), cm(0.13), cm(0.15), cm(0.02), 1), matMetal, { parent: bitline, pos: [0, cm(0.45), cm(0.95)] });
    for (let i = 0; i < n; i++) {
      const x = cm(-span / 2 + i * pitch);
      const s = W3.mesh(w, W3.rbox(cm(0.12), cm(0.12), cm(0.5), cm(0.02), 1), matMetal, { parent: bitline, pos: [x, cm(0.45), cm(0.68)] });
      s.userData.fixed = true;
    }
    W3.mesh(w, W3.rbox(cm(0.15), cm(0.13), cm(1.2), cm(0.02), 1), matMetal, { parent: bitline, pos: [cm(5.3), cm(0.45), cm(1.5)] });
    W3.mesh(w, W3.rbox(cm(0.15), cm(0.5), cm(0.15), cm(0.02), 1), matMetal, { parent: bitline, pos: [cm(5.3), cm(0.25), cm(2.05)] });

    // 源线：后面一条轨
    W3.mesh(w, W3.rbox(cm(10.6), cm(0.13), cm(0.13), cm(0.02), 1), matMetal, { parent: base, pos: [0, cm(0.3), -cm(0.95)] });
    for (let i = 0; i < n; i++) {
      const x = cm(-span / 2 + i * pitch);
      const s = W3.mesh(w, W3.rbox(cm(0.12), cm(0.12), cm(0.5), cm(0.02), 1), matMetal, { parent: base, pos: [x, cm(0.3), -cm(0.68)] });
      s.userData.fixed = true;
    }

    // 两端的选择晶体管
    const sel = (sx) => {
      const s = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(0.34), cm(0.5), cm(0.9), cm(0.02), 1), matCh, { parent: s, pos: [sx * cm(4.6), cm(0.4), 0] });
      W3.mesh(w, W3.rbox(cm(0.48), cm(0.13), cm(0.7), cm(0.015), 1), matFg, { parent: s, pos: [sx * cm(4.6), cm(0.715), 0] });
      W3.mesh(w, W3.rbox(cm(0.18), cm(0.09), cm(1.5), cm(0.02), 1), matMetal, { parent: s, pos: [sx * cm(4.6), cm(0.84), -cm(1.7)] });
      return s;
    };
    const selL = sel(-1), selR = sel(1);

    return { group: g, parts: { cells, wordLines, bitline, selL, selR }, size: [cm(11.2), cm(1.1), cm(5.8)] };
  }, {
    label: 'NAND 串',
    note: '示意，尺寸放大；o.n = 单元数（缺省 8）。字线（控制栅）横跨整排，位线与源线从两端引出',
    partNames: { cells: '存储单元', wordLines: '字线', bitline: '位线', selL: '左选择晶体管', selR: '右选择晶体管' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 7 · stack3d 三维 NAND（示意，尺寸放大）：层叠的导电层与绝缘层 + 竖直沟道 + 顶盖
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('stack3d', (w, o = {}) => {
    const layers = o.layers || 12, holes = o.holes || 4;
    const g = W3.group(w);
    const matSub = matSi('#2f353d', 0.66, 0.12);
    const matCond = phys({ color: '#7f858d', metalness: 0.8, roughness: 0.34, transparent: true, opacity: 0.72, depthWrite: false });
    const matIns = W3.mat.glass('#d3e2ec', { opacity: 0.22 });
    const matNit = phys({ color: '#cfa75c', metalness: 0.15, roughness: 0.3, transparent: true, opacity: 0.85, emissive: '#4a3410', emissiveIntensity: 0.3, depthWrite: false });
    const matChan = W3.mat.metal('#d2d5da', { metalness: 0.92, rough: 0.18 });

    const base = W3.mesh(w, W3.rbox(cm(6.4), cm(0.2), cm(4.4), cm(0.04), 1), matSub, { parent: g, pos: [0, cm(0.1), 0] });
    base.userData.fixed = true;

    const pitch = 0.36, lay = [];
    for (let i = 0; i < layers; i++) {
      const y = cm(0.2 + i * pitch);
      const l = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(5.6), cm(0.16), cm(3.6), cm(0.03), 1), matCond, { parent: l, pos: [0, y + cm(0.08), 0], cast: false });
      W3.mesh(w, W3.rbox(cm(5.6), cm(0.2), cm(3.6), cm(0.03), 1), matIns, { parent: l, pos: [0, y + cm(0.26), 0], cast: false });
      lay.push(l);
    }

    // 竖直的沟道：外层氧化层、氮化硅电荷陷阱层、中心的导电多晶硅（顶端露出来）
    const chan = [];
    const grid = [];
    for (let i = 0; i < holes; i++) grid.push([cm((i % 2 ? 1 : -1) * 1.25), cm((i < 2 ? 1 : -1) * 0.9)]);
    const topY = 0.2 + layers * pitch;
    for (const [x, z] of grid) {
      const c = W3.group(w, g);
      const mk = (r, h, mat, y0) => W3.mesh(w, new W3.THREE.CylinderGeometry(cm(r), cm(r), cm(h), 20), mat, { parent: c, pos: [x, cm(y0 + h / 2), z], cast: false });
      mk(0.185, topY + 0.34, matIns, 0);
      mk(0.155, topY + 0.42, matNit, 0);
      mk(0.1, topY + 0.52, matChan, 0);
      chan.push(c);
    }

    const top = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(5.6), cm(0.12), cm(3.6), cm(0.03), 1), matCond, { parent: top, pos: [0, cm(topY + 0.06), 0], cast: false });
    W3.mesh(w, W3.rbox(cm(5.9), cm(0.1), cm(3.9), cm(0.04), 1), W3.mat.metal('#a8adb4', { metalness: 0.88, rough: 0.32 }), { parent: top, pos: [0, cm(topY + 0.17), 0] });

    return { group: g, parts: { layers: lay, channels: chan, top }, size: [cm(6.4), cm(topY + 0.72), cm(4.4)] };
  }, {
    label: '三维 NAND',
    note: '示意，尺寸放大；o.layers = 层数（缺省 12）、o.holes = 沟道数（缺省 4）。孔壁从外到内是氧化层、氮化硅电荷陷阱层、多晶硅沟道',
    partNames: { layers: '导电层与绝缘层交替', channels: '竖直沟道', top: '顶部金属盖' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 8 · m2 M.2 NVMe 固态盘（2280：22 × 80 mm）
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('m2', (w, o = {}) => {
    const g = W3.group(w);
    const OW = 2.2, OD = 8.0, TH = 0.08;
    const matPcb = W3.mat.plastic(C.pcb, { rough: 0.62, clearcoat: 0.12 });
    const matChip = W3.mat.plastic('#191c21', { rough: 0.4, clearcoat: 0.3 });
    const matGold = W3.mat.gold();
    const matWhite = W3.mat.plastic('#eceae3', { rough: 0.7 });

    const pcb = W3.mesh(w, W3.rbox(cm(OW), cm(TH), cm(OD), cm(0.03), 1), matPcb, { parent: g, pos: [0, cm(TH / 2), 0] });
    // 边缘金手指：接口端（+Z）的边缘上
    const connector = W3.group(w, g);
    for (let i = 0; i < 15; i++) {
      const p = W3.mesh(w, W3.rbox(cm(0.1), cm(0.022), cm(0.08), cm(0.005), 1), matGold, { parent: connector, pos: [cm(-0.98 + i * 0.14), cm(TH / 2), cm(OD / 2 - 0.01)] });
      p.userData.fixed = true;
    }
    W3.mesh(w, W3.rbox(cm(OW), cm(0.05), cm(0.14), cm(0.01), 1), matWhite, { parent: connector, pos: [0, cm(TH / 2), cm(OD / 2 - 0.06)] });

    const controller = W3.mesh(w, W3.rbox(cm(0.8), cm(0.1), cm(0.8), cm(0.02), 1), matChip, { parent: g, pos: [0, cm(TH + 0.05), cm(2.6)] });
    const dram = W3.mesh(w, W3.rbox(cm(0.6), cm(0.1), cm(0.45), cm(0.02), 1), matChip, { parent: g, pos: [0, cm(TH + 0.05), cm(1.5)] });
    const nand = [];
    for (let i = 0; i < 2; i++) {
      const p = W3.mesh(w, W3.rbox(cm(1.05), cm(0.1), cm(1.2), cm(0.02), 1), matChip, { parent: g, pos: [0, cm(TH + 0.05), cm(-0.3 - i * 1.45)] });
      nand.push(p);
    }
    // 小的贴片元件
    const r = seeded(31);
    for (let i = 0; i < 10; i++) {
      const s = W3.mesh(w, W3.rbox(cm(0.1), cm(0.05), cm(0.08), cm(0.01), 1), r() > 0.5 ? matWhite : matChip, {
        parent: g, pos: [cm(-0.85 + r() * 1.7), cm(TH + 0.025), cm(-3.2 + r() * 1.6)],
      });
      s.userData.fixed = true;
    }
    const label = printFace(w, g, {
      w: cm(1.9), h: cm(2.6), pos: [0, cm(TH + 0.001), -cm(1.2)], cw: 384, ch: 512, rough: 0.72,
      draw: (c, W, H) => {
        c.fillStyle = '#eceae3'; c.fillRect(0, 0, W, H);
        c.fillStyle = '#c2410c'; c.fillRect(0, 0, W, 24);
        c.fillStyle = '#2f3238'; c.textAlign = 'center';
        c.font = '700 60px "Sans SC"'; c.fillText('NVMe', W / 2, H * 0.3);
        c.font = '500 42px "Sans SC"'; c.fillStyle = '#55595f'; c.fillText('固态硬盘 · 示意', W / 2, H * 0.42);
      },
    });
    label.visible = false;   // 2280 的贴纸在元件面这一侧：元件面朝上时不显示

    return { group: g, parts: { pcb, controller, nand, connector, label }, size: [cm(OW), cm(TH + 0.12), cm(OD)] };
  }, {
    label: 'M.2 固态盘',
    note: '2280：22 × 80 mm。元件面朝上，金手指在接口端（+Z）的边缘；标签贴在另一面（label 默认隐藏，翻过来看）',
    partNames: { pcb: '电路板', controller: '主控芯片', nand: 'NAND 芯片', connector: '金手指接口', label: '标签' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 9 · tunnel 量子隧穿示意（示意，尺寸放大）
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('tunnel', (w, o = {}) => {
    const g = W3.group(w);
    const matSil = matSi('#3d4655', 0.34, 0.45);
    const matOx = W3.mat.glass('#b9d6e8', { opacity: 0.55 });
    const matPoly = matSi('#9ba1a9', 0.3, 0.6);

    const source = W3.mesh(w, W3.rbox(cm(3.6), cm(1.6), cm(2.4), cm(0.05), 2), matSil, { parent: g, pos: [-cm(1.8), cm(0.8), 0] });
    const barrier = W3.mesh(w, W3.rbox(cm(0.8), cm(1.9), cm(2.4), cm(0.03), 1), matOx, { parent: g, pos: [cm(0.4), cm(0.95), 0], cast: false });
    const gate = W3.mesh(w, W3.rbox(cm(2.8), cm(1.6), cm(2.4), cm(0.05), 2), matPoly, { parent: g, pos: [cm(2.2), cm(0.8), 0] });

    // 波函数：源极一侧的波包，穿过势垒后只剩很小的尾巴
    const wave = (x0, x1, n, base, fn) => {
      const p = [];
      for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; p.push([cm(x), cm(base + fn(x)), 0]); }
      return p;
    };
    const matWave = W3.mat.glow('#7fb6dd', 1.3);
    const waveIn = W3.mesh(w, W3.tube(wave(-3.5, 0.8, 56, 2.2, (x) => 0.36 * Math.exp(-((x + 0.9) * (x + 0.9)) / 1.2) * Math.cos(x * 11)), cm(0.022), { seg: 110, radial: 8 }), matWave, { parent: g, cast: false, receive: false });
    const waveOut = W3.mesh(w, W3.tube(wave(0.8, 3.4, 48, 2.72, (x) => 0.24 * Math.exp(-(x - 0.8) / 1.5) * Math.cos((x - 0.8) * 11)), cm(0.022), { seg: 96, radial: 8 }), matWave, { parent: g, cast: false, receive: false });

    // 正在穿过势垒的电子（场景里可以移动它们）
    const electrons = [];
    const r = seeded(19);
    for (let i = 0; i < 5; i++) {
      const e = W3.mesh(w, new W3.THREE.SphereGeometry(cm(0.09), 14, 10), std({ color: '#a9cfe8', emissive: '#2c6f9e', emissiveIntensity: 0.6, roughness: 0.34, metalness: 0.05 }), {
        parent: g, pos: [cm(0.05 + r() * 0.7), cm(0.7 + r() * 0.8), cm((r() - 0.5) * 1.2)],
      });
      electrons.push(e);
    }

    return { group: g, parts: { source, barrier, gate, waveIn, waveOut, electrons }, size: [cm(7.2), cm(3.2), cm(2.4)] };
  }, {
    label: '量子隧穿',
    note: '示意，尺寸放大：左边硅（源）、中间绝缘势垒、右边浮栅；波函数穿过势垒后只剩很小的尾巴（parts.electrons 是势垒里的电子）',
    partNames: { source: '硅（源极）', barrier: '绝缘势垒', gate: '浮栅', waveIn: '入射波函数', waveOut: '透过去的波函数', electrons: '穿过势垒的电子' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 10 · vtdist 阈值电压分布：SLC / MLC / TLC / QLC 的电压档
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('vtdist', (w, o = {}) => {
    const g = W3.group(w);
    const OW = 9.0, OD = 5.0;
    const matBoard = W3.mat.plastic('#d8d5cc', { rough: 0.85 });
    const board = W3.mesh(w, W3.rbox(cm(OW), cm(0.12), cm(OD), cm(0.04), 2), matBoard, { parent: g, pos: [0, cm(0.06), 0] });

    const NAMES = [['SLC', 2], ['MLC', 4], ['TLC', 8], ['QLC', 16]];
    const lanes = [], laneZ = [];
    for (let i = 0; i < 4; i++) laneZ.push(-1.8 + i * 1.2);
    printFace(w, g, {
      w: cm(OW), h: cm(OD), pos: [0, cm(0.1205), 0], cw: 1024, ch: 568, rough: 0.85, clearcoat: 0,
      draw: (c, W, H) => {
        c.fillStyle = '#d8d5cc'; c.fillRect(0, 0, W, H);
        c.textAlign = 'left'; c.textBaseline = 'middle';
        for (let i = 0; i < 4; i++) {
          const z = laneZ[i], v = (z + OD / 2) / OD;
          c.fillStyle = '#1b1d21'; c.font = '700 40px "Sans SC"';
          c.fillText(NAMES[i][0], 24, v * H);
          c.fillStyle = '#6e6b64'; c.font = '500 28px "Sans SC"';
          c.fillText(Math.pow(2, NAMES[i][1]) + ' 档', 112, v * H);
        }
        c.strokeStyle = '#1b1d21'; c.lineWidth = 3;
        const y = H - 30;
        c.beginPath(); c.moveTo(24, y); c.lineTo(W - 24, y); c.stroke();
        c.fillStyle = '#55595f'; c.font = '500 30px "Sans SC"'; c.textAlign = 'right';
        c.fillText('阈值电压 →', W - 24, y - 32);
      },
    });

    for (let i = 0; i < 4; i++) {
      const cnt = NAMES[i][1], lane = W3.group(w, g), z = cm(laneZ[i]);
      for (let k = 0; k < cnt; k++) {
        const t = cnt === 1 ? 0.5 : k / (cnt - 1);
        const x = cm(-2.5 + t * 5.4);
        const s = W3.mesh(w, new W3.THREE.SphereGeometry(cm(0.12), 16, 12), phys({ color: mix('#41688f', C.accent, t), metalness: 0.15, roughness: 0.35, clearcoat: 0.5 }), { parent: lane, pos: [x, cm(0.24), z] });
        s.userData.fixed = true;
      }
      lanes.push(lane);
    }
    // 读出电压的标记
    const readMark = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(0.05), cm(0.06), cm(4.4), cm(0.01), 1), W3.mat.plastic(C.accent, { rough: 0.4, clearcoat: 0.4 }), { parent: readMark, pos: [0, cm(0.15), 0] });

    return { group: g, parts: { board, lanes, readMark }, size: [cm(OW), cm(0.36), cm(OD)] };
  }, {
    label: '阈值电压分布',
    note: '示意：一条轴上 SLC 2 档、MLC 4 档、TLC 8 档、QLC 16 档，档越挤越难分辨',
    partNames: { board: '版面', lanes: '各单元类型的电压档', readMark: '读出电压' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 11 · norArray NOR 阵列（示意，尺寸放大）：每个单元有自己的位线
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('norArray', (w, o = {}) => {
    const nx = 4, nz = 4, pitch = 0.95;
    const g = W3.group(w);
    const matSub = matSi('#39404e', 0.62, 0.15);
    const matCh = matSi('#4a5666', 0.38, 0.45);
    const matFg = matSi('#9aa0a8', 0.3, 0.7);
    const matMetal = W3.mat.metal('#b9bdc4', { metalness: 0.85, rough: 0.34 });

    const base = W3.mesh(w, W3.rbox(cm(5.4), cm(0.15), cm(5.0), cm(0.04), 1), matSub, { parent: g, pos: [0, cm(0.075), 0] });

    const cells = [], wordLines = [], bitLines = [], sense = [];
    for (let j = 0; j < nz; j++) {
      const z = cm(-(nz - 1) * pitch / 2 + j * pitch);
      const wl = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(4.6), cm(0.11), cm(0.22), cm(0.02), 1), matMetal, { parent: wl, pos: [0, cm(0.72), z] });
      W3.mesh(w, W3.rbox(cm(0.16), cm(0.08), cm(1.1), cm(0.02), 1), matMetal, { parent: wl, pos: [-cm(2.75), cm(0.72), z] });
      wordLines.push(wl);
    }
    for (let i = 0; i < nx; i++) {
      const x = cm(-(nx - 1) * pitch / 2 + i * pitch);
      const bl = W3.group(w, g);
      W3.mesh(w, W3.rbox(cm(0.12), cm(0.13), cm(4.2), cm(0.02), 1), matMetal, { parent: bl, pos: [x, cm(0.27), 0] });
      W3.mesh(w, W3.rbox(cm(0.12), cm(0.13), cm(0.9), cm(0.02), 1), matMetal, { parent: bl, pos: [x, cm(0.27), cm(2.5)] });
      bitLines.push(bl);
      const sa = W3.mesh(w, W3.rbox(cm(0.7), cm(0.34), cm(0.55), cm(0.03), 1), W3.mat.plastic('#23262b', { rough: 0.5 }), { parent: g, pos: [x, cm(0.32), cm(3.05)] });
      sense.push(sa);
      for (let j = 0; j < nz; j++) {
        const z = cm(-(nz - 1) * pitch / 2 + j * pitch);
        const c = W3.group(w, g);
        W3.mesh(w, W3.rbox(cm(0.26), cm(0.4), cm(0.26), cm(0.02), 1), matCh, { parent: c, pos: [x, cm(0.35), z] });
        W3.mesh(w, W3.rbox(cm(0.4), cm(0.09), cm(0.4), cm(0.015), 1), matFg, { parent: c, pos: [x, cm(0.595), z] });
        cells.push(c);
      }
    }

    return { group: g, parts: { cells, wordLines, bitLines, sense }, size: [cm(5.4), cm(0.8), cm(5.6)] };
  }, {
    label: 'NOR 阵列',
    note: '示意，尺寸放大：4×4 单元，每个单元各有一条位线接到自己的感应放大器（与 NAND 串对照）',
    partNames: { cells: '存储单元', wordLines: '字线', bitLines: '位线', sense: '感应放大器' },
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 12 · diePlan 晶粒版面：晶粒 → 平面 → 块 → 页（示意）
  // ═══════════════════════════════════════════════════════════════════════
  W3.props.def('diePlan', (w, o = {}) => {
    const g = W3.group(w);
    const OW = 8.0, OD = 8.0;
    const matDie = matSi('#39404e', 0.3, 0.45);
    const matEdge = W3.mat.metal('#a8adb4', { metalness: 0.88, rough: 0.34 });
    const matPage = W3.mat.plastic('#5a6675', { rough: 0.55 });
    const matHot = W3.mat.plastic(C.accent, { rough: 0.45, clearcoat: 0.4 });

    const die = W3.group(w, g);
    W3.mesh(w, W3.rbox(cm(OW), cm(0.12), cm(OD), cm(0.03), 1), matDie, { parent: die, pos: [0, cm(0.06), 0] });
    W3.mesh(w, W3.rbox(cm(OW + 0.2), cm(0.08), cm(OD + 0.2), cm(0.03), 1), matEdge, { parent: die, pos: [0, cm(0.04), 0] });

    const planes = [], blocks = [], pages = [];
    for (let pz = 0; pz < 2; pz++) for (let px = 0; px < 2; px++) {
      const pl = W3.group(w, g);
      const cx = cm((px - 0.5) * 3.9), cz = cm((pz - 0.5) * 3.9);
      W3.mesh(w, W3.rbox(cm(3.7), cm(0.02), cm(3.7), cm(0.01), 1), matDie, { parent: pl, pos: [cx, cm(0.13), cz] });
      planes.push(pl);
      for (let bz = 0; bz < 2; bz++) for (let bx = 0; bx < 2; bx++) {
        const bl = W3.group(w, g);
        const bx0 = cx + cm((bx - 0.5) * 1.8), bz0 = cz + cm((bz - 0.5) * 1.8);
        W3.mesh(w, W3.rbox(cm(1.7), cm(0.02), cm(1.7), cm(0.01), 1), matPage, { parent: bl, pos: [bx0, cm(0.15), bz0] });
        blocks.push(bl);
        for (let pg = 0; pg < 4; pg++) {
          const hot = (pz === 0 && px === 0 && bz === 0 && bx === 0 && pg === 1);
          const p = W3.mesh(w, W3.rbox(cm(1.6), cm(0.03), cm(0.36), cm(0.005), 1), hot ? matHot : matPage, { parent: bl, pos: [bx0, cm(0.175), bz0 + cm((pg - 1.5) * 0.4)] });
          pages.push(p);
        }
      }
    }

    return { group: g, parts: { die, planes, blocks, pages }, size: [cm(OW + 0.2), cm(0.2), cm(OD + 0.2)] };
  }, {
    label: '晶粒版面',
    note: '示意：一颗晶粒分成平面、块、页；橙色的一页是正在写的一页（写按页，擦按块）',
    partNames: { die: '晶粒', planes: '平面', blocks: '块', pages: '页' },
  });
})();
