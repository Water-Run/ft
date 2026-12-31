// 第 02 章　怎么读：把方向读成 0 和 1
// 三站：① 读一位（a21–b16）：带子从读磁头下走过 → 缝隙里的磁场跟着翻转（磁通）→ 线圈感应出电压脉冲 → 电路把它变回 0 和 1；
//       ② 位排成一长串（b23）：镜头拉远，读过的带面上翻转点逐个标出，下面一行 0 和 1；③ 软盘（c10–c11）：磁性薄片 + 护套，磁头贴面，磁化、翻转、感应一步不少。
// 事实取自 research/FACTS.md §3.3（a21、b13–b23、c10–c11）；磁头、位模式、电压曲线与 0/1 串都是示意（读出只画感应式）。
scene('writebit', ({ root, s }) => {
  const w = W3.stage('writebit', root);
  const THREE = W3.THREE, P = PARTS, C = W3.col;
  const NICK = '#c6c2b8';                       // 带子：与第 01 章同一条，镀镍的磷青铜（FACTS b3）
  const backOut = (k) => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const out3 = (k) => 1 - Math.pow(1 - clamp(k), 3);

  // ── 时刻（都由句号取，不写死秒数）──
  const tA21b = T('a21b'), tB13 = T('b13'), tB16 = T('b16'), tB23 = T('b23'), tC10 = T('c10'), tC11 = T('c11');
  const tLower = T('a21', '机器') - 0.1;          // 磁头俯向带面
  const tReveal = tA21b + 0.1;                   // 带面上看不出东西的方向显出来
  const tMeasure = T('a21b', '重新') - 0.05;     // 缝隙里测到这个方向
  const tRun = tB13 + 0.2;                       // 带子开始走
  const tGloss = T('b14', '磁场') - 0.2;         // 术语注解「磁通」
  const tTrace = T('b15', '磁头') - 0.1;         // 电压曲线开始记录
  const tCoil = T('b15', '线圈') - 0.1;
  const tTicks = tB16 + 0.05, tDigits = tB16 + 0.1;
  const tPull = Tend('b16') + 0.1;               // 镜头拉远，读出过程收场
  const tLegend = tB23 + 1.0, tRow = tB23 + 1.2;
  const tMove3 = Tend('b23') + 0.02;             // 镜头移到软盘
  const tDrop = tC10 - 0.35;
  const tLift = T('c10', '磁性材料') - 0.15, tBack = T('c10', '再装进') - 0.05;
  const tGhost = tC11 + 0.05, tHead2 = tC11 + 0.25, tSpin = tC11 + 1.0;
  const tMag = T('c11', '磁化') - 0.1, tFlip0 = T('c11', '翻转') + 0.05, tTrace2 = T('c11', '感应') - 0.25, tPen2 = tFlip0 - 0.5;

  // ── 镜头：三个站位，只在站与站之间移动 ──
  const FZ = 5.2;                                // 软盘中心在台面上的 z
  const poseA = { pos: [1.0, 5.75, 9.69], look: [1.0, 0.5, 0.6] };
  const poseB = { pos: [0, 0.3 + 20 * 0.643, 1.0 + 20 * 0.766], look: [0, 0.3, 1.0] };
  const poseC = { pos: [0, 3.2, FZ - 0.3 + 6.3 * 0.866], look: [0, 0.05, FZ - 0.8] };
  // 屏幕对齐：台面上 z 深处的一点，要落在 z = zref 那条线上 x 一点的正下方（屏幕竖直方向），它的 x 坐标该取多少
  const align = (pose, zref) => {
    const cx = pose.pos[0], cy = pose.pos[1], cz = pose.pos[2], dy = cy - pose.look[1], dz = cz - pose.look[2], hh = Math.hypot(dy, dz), sn = dy / hh, cs = dz / hh;
    const zv = (z) => (cy - 0.02) * sn + (cz - z) * cs, k0 = zv(zref || 0);
    return (z, x) => cx + ((x - cx) * zv(z)) / k0;
  };
  const xA = align(poseA, 0), xB = align(poseB, 0), xC = align(poseC, FZ + 0.3);
  // 引线：在起点之前不显示（否则锚点处会先露出一个小圆点）
  const leader = (o) => { const Ld = W3.leader(w, o); F((t) => { Ld.g.style.visibility = t >= o.t0 ? '' : 'hidden'; }); return Ld; };

  // ── 带子：一位一格，沿 +X 走；位移只由 t 决定（镜头拉远时减速停下）──
  const CELL = 0.62, SPEED = 1.0, RAMP = 0.6, STOP = 0.8, HALF = 14, FLIP_D = 0.34, SIG = 0.075;
  const cruise = (x) => (x <= 0 ? 0 : x < RAMP ? (SPEED * x * x) / (2 * RAMP) : SPEED * (x - RAMP / 2));
  const dPull = cruise(tPull - tRun), dStop = dPull + (SPEED * STOP) / 2;
  const dist = (t) => { const x = t - tPull; return x <= 0 ? cruise(t - tRun) : x < STOP ? dPull + SPEED * (x - (x * x) / (2 * STOP)) : dStop; };
  const timeAt = (d) => (d <= 0 ? tRun : d <= (SPEED * RAMP) / 2 ? tRun + Math.sqrt((2 * RAMP * d) / SPEED) : d <= dPull ? tRun + d / SPEED + RAMP / 2 : d < dStop ? tPull + STOP * (1 - Math.sqrt(1 - (2 * (d - dPull)) / (SPEED * STOP))) : Infinity);
  // 读出顺序里的位模式（示意）：1 = 这一位开头方向翻转，0 = 不翻
  const PAT = [0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
  const bit = (n) => PAT[((n % 48) + 48) % 48];
  const NMIN = -22, NMAX = 76, dirOf = [];        // 第 n 位在带子上的坐标是 -n × CELL
  dirOf[0 - NMIN] = 1;
  for (let n = 1; n <= NMAX; n++) dirOf[n - NMIN] = bit(n) ? -dirOf[n - 1 - NMIN] : dirOf[n - 1 - NMIN];
  for (let n = -1; n >= NMIN; n--) dirOf[n - NMIN] = bit(n + 1) ? -dirOf[n + 1 - NMIN] : dirOf[n + 1 - NMIN];
  const dir = (n) => dirOf[n - NMIN];
  const flips = [];                              // 带面上的翻转点：坐标、经过缝隙的时刻、翻完后的方向（没走到的为 Infinity）
  for (let n = NMIN + 1; n <= NMAX; n++) if (bit(n)) flips.push({ n, u: -(n - 0.5) * CELL, t: timeAt((n - 0.5) * CELL), to: dir(n), s: dir(n) });
  const flipK = (t) => { let k = 0; for (const f of flips) { if (t < f.t) break; k = (t - f.t) / FLIP_D; } return k >= 1 ? 0 : k; };
  const flux = { v: dir(0) };                    // 缝隙里的磁通：只在翻转时变化
  P.key(flux, 'v', flips.map((f) => [f.t, f.to, FLIP_D, 'io']));

  const tape = P.strip(w, {
    len: HALF * 2, width: 1.0, thick: 0.03, pos: [0, 0.015, 0], period: 2, color: NICK,
    draw: (c, W, H) => {                         // 沿带长的细纹：肉眼看不出方向的差别
      const r = seeded(41);
      for (let i = 0; i < 120; i++) {
        const y = Math.floor(r() * H), a = (0.03 + r() * 0.07).toFixed(3);
        c.fillStyle = (r() > 0.5 ? 'rgba(255,255,255,' : 'rgba(27,29,33,') + a + ')';
        c.fillRect(0, y, W, 1 + Math.floor(r() * 2));
      }
      const lh = H / 8;                             // 带面 8 条轨道：6 条数据、1 条校验、1 条计时（与第 01 章 b4 之后的样子一致）
      c.fillStyle = 'rgba(194,65,12,0.16)'; c.fillRect(0, 0, W, lh * 6);
      c.fillStyle = 'rgba(27,29,33,0.2)'; c.fillRect(0, lh * 6, W, lh * 2);
      c.strokeStyle = 'rgba(27,29,33,0.5)'; c.lineWidth = 2;
      for (let k = 1; k < 8; k++) { c.beginPath(); c.moveTo(0, k * lh); c.lineTo(W, k * lh); c.stroke(); }
    },
  });
  F((t) => { tape.userData.tex.offset.x = ((-dist(t) / 2) % 1 + 1) % 1; });

  // 带面上一排磁化方向箭头：随带子走，方向是带子自己的（这一章里不再翻转）
  const arrowMat = W3.mat.plastic(C.accent, { rough: 0.42, clearcoat: 0.4 });
  const arrows = [];
  for (let n = NMIN; n <= NMAX; n++) {
    const g = P.arrow(w, { len: 0.4, r: 0.022, mat: arrowMat, pos: [0, 0.089, 0] });
    g.rotation.y = dir(n) > 0 ? 0 : Math.PI;
    arrows.push({ n, g });
  }
  F((t) => {
    const d = dist(t);
    for (const a of arrows) {
      const x = d - a.n * CELL, k = (t - (tReveal + Math.abs(a.n) * 0.055)) / 0.35;
      a.g.visible = k > 0 && x > -HALF + 0.4 && x < HALF - 0.4;
      if (a.g.visible) { a.g.position.x = x; a.g.scale.setScalar(0.01 + 0.99 * backOut(k)); }
    }
  });
  // 每一格的底色也跟着方向：朝 +X 的留原色，朝 −X 的压暗一档。哪一段朝哪边，一眼分得开；带子一走，整段跟着走
  const segMat = W3.mat.flat(C.ink); segMat.transparent = true; segMat.opacity = 0.36; segMat.depthWrite = false;
  const segGeo = new THREE.PlaneGeometry(CELL, 1.0);
  const segs = arrows.filter((a) => dir(a.n) < 0).map((a) => ({ n: a.n, m: W3.mesh(w, segGeo, segMat, { pos: [0, 0.034, 0], rot: W3.flat.up, cast: false, receive: false }) }));
  F((t) => {
    const d = dist(t);
    for (const q of segs) {
      const x = d - q.n * CELL, k = clamp((t - (tReveal + Math.abs(q.n) * 0.055)) / 0.35);
      q.m.visible = k > 0 && x > -HALF + 0.4 && x < HALF - 0.4;
      if (q.m.visible) { q.m.position.x = x; q.m.scale.set(1, k, 1); }
    }
  });
  // 翻转点：方向在这里变了。读过的带面上先标出来，之后每过一次缝隙标一个
  const tickGeo = new THREE.BoxGeometry(0.045, 0.014, 1.0), tickMat = W3.mat.flat(C.ink);   // 墨条与带子同宽，两端不伸出带面
  const ticks = flips.map((f) => {
    const m = W3.mesh(w, tickGeo, tickMat, { pos: [0, 0.038, 0], cast: false, receive: false });
    return { f, m, t0: f.n <= 0 ? tTicks + Math.min(0.35, (dist(tTicks) + f.u) * 0.08) : f.t };
  });
  const tickC0 = new THREE.Color(C.ink), tickC1 = new THREE.Color(C.accent), tChg = T('b23', '方向') - 0.1;   // 说到「方向的变化」：每个翻转点加粗、换成强调色
  F((t) => {
    const d = dist(t), hk = out3((t - tChg) / 0.5) * clamp((tMove3 + 0.2 - t) / 0.2);
    for (const k of ticks) {
      const x = d + k.f.u, e = (t - k.t0) / 0.25;
      k.m.visible = e > 0 && x > -HALF + 0.4 && x < HALF - 0.4;
      if (k.m.visible) { k.m.position.x = x; k.m.scale.set(1 + 3 * hk, 1, 0.2 + 0.8 * out3(e)); }
    }
    tickMat.color.copy(tickC0).lerp(tickC1, hk);
  });

  // ── 读磁头（与第 01 章写磁头同一台机器的造型）：缝隙朝下对着带面 ──
  const HS = 2.2, GAP_Y = 0.2;                   // 放大倍数；缝隙底离台面的高度
  const head = W3.props.head(w, { kind: 'read' });
  head.group.scale.setScalar(HS);
  const HEAD_Y = GAP_Y + 0.32 * HS;              // 磁芯外缘在局部 -0.32
  head.group.position.y = HEAD_Y + 0.45;
  P.key(head.group.position, 'y', [[tLower, HEAD_Y, 0.7, 'io']]);
  // 镜头移到软盘时，读磁头淡出（它在那一屏只在上缘露出下半截）
  const headMats = new Set(), headCasters = [];
  head.group.traverse((o) => { if (!o.isMesh) return; if (o.castShadow) headCasters.push(o); for (const m of [].concat(o.material)) headMats.add(m); });
  for (const m of headMats) { m.transparent = true; m.opacity = 1; P.key(m, 'opacity', [[tMove3, 0, 0.4, 'io']]); }
  F((t) => { const on = t < tMove3 + 0.2; for (const o of headCasters) o.castShadow = on; head.group.visible = t < tMove3 + 0.45; });

  // 缝隙里的磁场：三支强调色小箭头，方向跟着缝隙下的磁化方向翻
  const gapArrows = (hd, hs, len, r, sp, lift) => {
    const g = W3.group(w, hd.group);
    g.position.set(0, -0.265 + (lift || 0) / hs, 0.08);
    for (let i = -1; i <= 1; i++) P.arrow(w, { parent: g, len: len / hs, r: r / hs, pos: [0, (i * sp) / hs, 0] });
    return g;
  };
  const gap1 = gapArrows(head, HS, 0.28, 0.0125, 0.078);
  gap1.rotation.y = dir(0) > 0 ? 0 : Math.PI;
  gap1.scale.setScalar(0.001);
  for (const ax of ['x', 'y', 'z']) P.key(gap1.scale, ax, [[tMeasure, 1, 0.35, 'back'], [tMeasure + 0.4, 1.22, 0.16, 'out'], [tMeasure + 0.56, 1, 0.3, 'io']]);
  W3.vis(gap1, tMeasure, Infinity);
  P.key(gap1.rotation, 'y', flips.map((f) => [f.t, f.to > 0 ? 0 : Math.PI, FLIP_D, 'back']));
  P.pulse(w, [0, 0.04, 0.1], tMeasure + 0.3, { r0: 0.2, r1: 0.8, d: 0.8, lift: 0.03 });

  // 线圈里的感应电流：沿绕组移动的强调色小发光块，只在磁通变化的那一下出现
  const coilGlow = (hd, hs, rb, fx, kAt) => {
    const mat = W3.mat.glow(C.accent, 1.8), R = 0.1 + 0.014 + (0.5 * rb) / hs, blocks = [];
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
      const m = W3.mesh(w, new THREE.SphereGeometry(rb / hs, 14, 10), mat, { parent: hd.parts.coil, cast: false, receive: false });
      blocks.push({ m, x: sx * 0.265, y: -0.088 + (1 + i * 2) * 0.0296, a: Math.PI / 2 + (i - 1) * 0.55, sg: sx });
    }
    F((t) => {
      const e = Math.sin(Math.PI * kAt(t));
      for (const b of blocks) {
        b.m.visible = e > 0.03;
        if (!b.m.visible) continue;
        const a = b.a + b.sg * 1.4 * fx.v;
        b.m.position.set(b.x + R * Math.cos(a), b.y, R * Math.sin(a));
        b.m.scale.setScalar(e);
      }
    });
  };
  coilGlow(head, HS, 0.042, flux, flipK);

  // ── 电压曲线：随带子（或盘面）一起滚动，只在磁化翻转处有脉冲（方向不变的段是零）──
  // 曲线画在台面上，但每个点按镜头做屏幕对齐：脉冲在画面上竖直，正落在对应翻转点的正下方
  const makeTrace = (o) => {
    const N = o.n, dx = o.len / N, hw = o.width / 2, x0 = o.x0 || 0, xAt = o.xAt || ((z, x) => x);
    const pos = new Float32Array((N + 1) * 6), pts = new Float32Array((N + 1) * 2), idx = [];
    for (let j = 0; j < N; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setIndex(idx);
    const mat = W3.mat.glow(C.accent, 1.05), baseMat = W3.mat.flat(C.dim), penMat = W3.mat.glow(C.accent, 1.05);
    for (const m of [mat, baseMat, penMat]) { m.transparent = true; m.opacity = 0; P.key(m, 'opacity', [[o.t0, 1, 0.4, 'out'], [o.t1, 0, 0.4, 'io']]); }
    mat.side = THREE.DoubleSide;
    const line = W3.mesh(w, geo, mat, { cast: false, receive: false });
    line.frustumCulled = false;
    const base = W3.mesh(w, new THREE.BoxGeometry(o.len, 0.004, 0.014), baseMat, { pos: [0, 0.003, o.z], cast: false, receive: false });
    const pen = W3.mesh(w, new THREE.SphereGeometry(o.pen || 0.055, 18, 12), penMat, { cast: false, receive: false });
    F((t) => {
      const d = o.scroll(t), L = d - o.scroll(o.t0), on = t >= o.t0 && t < o.t1 + 0.45;
      line.visible = on && L > 0; base.visible = pen.visible = on;
      if (!on) return;
      base.position.x = (xAt(o.z, x0) + xAt(o.z, x0 + o.len)) / 2; base.scale.x = (xAt(o.z, x0 + o.len) - xAt(o.z, x0)) / o.len;
      const zp = o.z - o.amp * o.v(-d);
      pen.position.set(xAt(zp, x0), o.y + 0.02, zp);
      if (!line.visible) return;
      for (let j = 0; j <= N; j++) { pts[j * 2] = j * dx; pts[j * 2 + 1] = j * dx <= L ? o.z - o.amp * o.v(j * dx - d) : o.z; }
      for (let j = 0; j <= N; j++) {
        const a = Math.max(0, j - 1), b = Math.min(N, j + 1);
        const tx = pts[b * 2] - pts[a * 2], tz = pts[b * 2 + 1] - pts[a * 2 + 1], ln = Math.hypot(tx, tz) || 1;
        const k = j * dx <= L ? hw : 0, nx = (-tz / ln) * k, nz = (tx / ln) * k, x = x0 + pts[j * 2], z = pts[j * 2 + 1];
        pos[j * 6] = xAt(z + nz, x + nx); pos[j * 6 + 1] = o.y; pos[j * 6 + 2] = z + nz;
        pos[j * 6 + 3] = xAt(z - nz, x - nx); pos[j * 6 + 1] = o.y; pos[j * 6 + 5] = z - nz;
      }
      geo.attributes.position.needsUpdate = true;
    });
  };
  const vTape = (u) => { let v = 0; for (const f of flips) { const e = (u - f.u) / SIG; if (e > -3 && e < 3) v += f.s * Math.exp(-e * e); } return v; };
  makeTrace({ len: 5.4, n: 240, z: 1.6, amp: 0.45, y: 0.012, width: 0.04, scroll: dist, v: vTape, t0: tTrace, t1: tPull, xAt: xA });
  // 线圈到笔尖的引线
  const wireMat = W3.mat.rubber('#1c1c1e');
  wireMat.transparent = true; wireMat.opacity = 0; P.key(wireMat, 'opacity', [[tTrace, 1, 0.4, 'out'], [tPull, 0, 0.4, 'io']]);
  const wire = W3.mesh(w, W3.tube([[0.66, 0.7, 0.25], [0.7, 0.38, 0.5], [0.6, 0.09, 0.8], [0.42, 0.035, 1.1], [0.24, 0.035, 1.4], [xA(1.6, 0) + 0.02, 0.04, 1.53]], 0.014, { seg: 48 }), wireMat, {});
  W3.vis(wire, tTrace, tPull + 0.45);

  // ── 第一站的标签 ──
  W3.label(w, { at: W3.anchor(head.group, [0, 0.5, 0]), dx: 0, dy: -74, align: 'c', html: '读磁头<small>感应式 · 示意</small>', t0: tLower + 0.75, t1: tPull });
  const gapAnchor = W3.anchor(head.group, [-0.06, -0.265, 0.09]);
  const gloss = P.gloss(w, { term: '磁通', at: gapAnchor, dx: -300, dy: 240, align: 'r', html: '缝隙里三支箭头指的磁场<br>带面方向不变，它也不变', t0: tGloss, t1: tPull });
  leader({ at: gapAnchor, to: gloss, dx: -16, dy: -44, t0: tGloss, t1: tPull });
  const coilAnchor = W3.anchor(head.group, [0.365, 0.06, 0.1]);
  const labCoil = W3.label(w, { at: coilAnchor, dx: 170, dy: -70, html: '线圈', t0: tCoil, t1: tPull });
  leader({ at: coilAnchor, to: labCoil, dx: -14, dy: 4, t0: tCoil, t1: tPull });
  W3.label(w, { at: [xA(1.6, 0) - 0.3, 0.02, 1.6], align: 'r', html: '电压', t0: tTrace, t1: tPull });
  // 电路把它变回 0 和 1：每个位边界经过笔尖时，曲线下面出一个数字（1 = 这个边界上方向翻了）
  const X_DIG = 5.4, DIG_Z = 2.55;              // 数字与电压曲线等长：脉冲在曲线上多久，它下面的数字就在多久
  for (let n = 0; n <= 60; n++) {
    const x0 = dist(tDigits) - (n - 0.5) * CELL, tIn = Math.max(tDigits + Math.max(0, x0) * 0.08, timeAt((n - 0.5) * CELL)), tOut = Math.min(tPull, timeAt((n - 0.5) * CELL + X_DIG));
    if (tOut - tIn < 0.75) continue;
    const L = W3.label(w, { at: (t) => [xA(DIG_Z, dist(t) - (n - 0.5) * CELL), 0.02, DIG_Z], align: 'c', cls: 'bitlab', html: bit(n) ? '1' : '0', t0: tIn, t1: tOut });
    css(L.inner, { fontSize: '56px', color: bit(n) ? C.accent : C.ink });   // 强调色压在纸色上只有 4.4:1，56px 以上才达标（需 ≥3:1）
  }

  // ── 第二站：读过的带面下面一行 0 和 1（1 在翻转点正下方，从磁头往右逐个出齐），带子上方给翻转点的图例 ──
  const ROW_Z = 1.9, ROW_X = 9.2;                    // 数字行离带子远一点，避开磁头落在台面上的投影
  for (let n = 0; (n - 0.5) * CELL < dStop; n++) {
    const x = dStop - (n - 0.5) * CELL;
    if (x < 0.05 || x > ROW_X) continue;
    const L = W3.label(w, { at: [xB(ROW_Z, x), 0.02, ROW_Z], align: 'c', cls: 'bitlab', html: bit(n) ? '1' : '0', t0: tRow + x * 0.19, t1: tMove3 });
    css(L.inner, { fontSize: '56px', color: bit(n) ? C.accent : C.ink });   // 同上：强调色的「1」要 ≥56px
  }
  const swatch = '<svg width="92" height="44" viewBox="0 0 92 44" style="vertical-align:-10px;margin-right:14px">' +
    '<rect x="1" y="12" width="90" height="20" rx="2" fill="' + NICK + '" stroke="#1b1d21" stroke-opacity="0.35" stroke-width="1"/>' +
    '<path d="M8 22h26M26 16l8 6-8 6z" fill="' + C.accent + '" stroke="' + C.accent + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M84 22H58M66 16l-8 6 8 6z" fill="' + C.accent + '" stroke="' + C.accent + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="42" y="4" width="8" height="36" fill="#1b1d21"/></svg>';
  W3.label(w, { at: [3.6, 0.02, -1.6], html: swatch + '翻转点，记作 1', t0: tLegend, t1: tMove3 });

  // ── 第三站　软盘：护套 + 磁性薄片 + 贴面磁头 ──
  const fl = W3.props.floppy(w, { size: 3.5 });
  const flRoot = W3.group(w);
  flRoot.position.set(0, 0, FZ);
  flRoot.add(fl.group);
  const jacket = W3.group(w, fl.group);
  jacket.add(fl.parts.shell, fl.parts.label, fl.parts.shutter, fl.parts.notch);
  W3.drop(flRoot, tDrop, { h: 2.4, d: 0.8 });
  W3.vis(flRoot, tDrop, Infinity);
  P.key(jacket.position, 'y', [[tLift, 1.04, 0.9, 'io'], [tBack, 0, 0.9, 'io']]);   // 升起高度：与顶部带子横带、下面露出的薄片各留约 30px
  P.key(fl.parts.hub.position, 'y', [[tLift, -0.034, 0.9, 'io'], [tBack, 0, 0.9, 'io']]);
  // 磁性薄片：涂着磁性材料的软盘片（棕褐色）；护套升起时露出来
  const spin = W3.group(w, fl.group);
  const filmTex = W3.tex.canvas(512, 512, (c, W, H) => {
    const r = seeded(31);
    c.fillStyle = C.oxide; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const rr = (0.42 + 0.4 * (i / 69)) * (W / 2), v = r();
      c.strokeStyle = v > 0.5 ? 'rgba(255,226,196,' + (0.04 + v * 0.08).toFixed(3) + ')' : 'rgba(16,8,3,' + (0.05 + v * 0.1).toFixed(3) + ')';
      c.lineWidth = 1.5; c.beginPath(); c.arc(W / 2, H / 2, rr, 0, Math.PI * 2); c.stroke();
    }
    c.strokeStyle = 'rgba(16,8,3,0.35)'; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, H / 2, 0.42 * (W / 2), 0, Math.PI * 2); c.stroke();
  });
  const filmSide = W3.mat.oxide(C.oxide);
  const filmTop = new THREE.MeshPhysicalMaterial({ map: filmTex, roughness: 0.5, metalness: 0.1, sheen: 0.4, sheenColor: new THREE.Color('#9a6a48'), sheenRoughness: 0.45 });
  W3.mesh(w, new THREE.CylinderGeometry(0.86, 0.86, 0.016, 96), [filmSide, filmTop, filmSide], { parent: spin, pos: [0, 0.012, 0] });
  // 护套变通透：看见里面的薄片和贴面的磁头。标签上印的字（带贴图的那一层）整层淡出，
  // 免得它透过薄片压在转动的箭头上
  const jacketParts = [fl.parts.shell, fl.parts.label, fl.parts.shutter, fl.parts.notch], ghostMats = new Set(), jacketCasters = [];
  let printMat = null;
  for (const part of jacketParts) part.traverse((o) => { if (!o.isMesh) return; if (o.castShadow) jacketCasters.push(o); for (const m of [].concat(o.material)) { if (o.geometry && o.geometry.type === 'ShapeGeometry') printMat = m; else ghostMats.add(m); } });
  for (const m of ghostMats) { m.transparent = true; m.opacity = 1; P.key(m, 'opacity', [[tGhost, 0.22, 0.45, 'io']]); }
  if (printMat) { printMat.transparent = true; printMat.opacity = 1; P.key(printMat, 'opacity', [[tGhost, 0, 0.45, 'io']]); }
  F((t) => { const on = t < tGhost + 0.2; for (const o of jacketCasters) o.castShadow = on; });
  // 薄片上一圈磁化方向：盘片转起来，从磁头下经过（到达顺序 0…9）
  const RT = 0.62, STEP = 0.9, OMEGA = Math.PI / 5 / STEP, SPIN_RAMP = 0.5, VT = RT * OMEGA, SIG2 = 0.05;   // 每 0.9 秒走过一支箭头
  const RING = [1, -1, 1, 1, -1, 1, 1, -1, -1, -1], RING_FLIP = [0, 1, 2, 4, 5, 7];
  const spun = (t) => { const x = t - tSpin; return x <= 0 ? 0 : x < SPIN_RAMP ? (OMEGA * x * x) / (2 * SPIN_RAMP) : OMEGA * (x - SPIN_RAMP / 2); };
  F((t) => { spin.rotation.y = Math.PI / 2 + spun(tFlip0) - spun(t); });     // 第 j 支在「翻转」之后 0.9 × j 秒到达磁头下
  RING.forEach((d, j) => {
    const th = (-j * Math.PI) / 5, tx = -Math.sin(th) * d, tz = Math.cos(th) * d;
    const g = P.arrow(w, { parent: spin, len: 0.26, r: 0.02, pos: [RT * Math.cos(th), 0.02, RT * Math.sin(th)] });
    g.rotation.y = Math.atan2(-tz, tx);
    g.scale.setScalar(0.001);
    for (const ax of ['x', 'y', 'z']) P.key(g.scale, ax, [[tMag + j * 0.05, 1, 0.3, 'back']]);
    W3.vis(g, tMag + j * 0.05, Infinity);
    // 同一个方向的一段铺同一块底色，跟着盘片转
    if (d > 0) {
      const sm = W3.mat.flat('#dcb68e'); sm.transparent = true; sm.opacity = 0; sm.depthWrite = false;
      W3.mesh(w, new THREE.RingGeometry(0.42, 0.83, 20, 1, (j * Math.PI) / 5 - Math.PI / 10, Math.PI / 5), sm, { parent: spin, pos: [0, 0.0215, 0], rot: W3.flat.up, cast: false, receive: false });
      P.key(sm, 'opacity', [[tMag + j * 0.05, 0.9, 0.3, 'out']]);
    }
  });
  const ringFlips = RING_FLIP.map((j) => ({ t: tFlip0 + STEP * j, to: RING[j] }));
  const flux2 = { v: RING[9] };
  P.key(flux2, 'v', ringFlips.map((f) => [f.t, f.to, FLIP_D, 'io']));
  const flipK2 = (t) => { let k = 0; for (const f of ringFlips) { if (t < f.t) break; k = (t - f.t) / FLIP_D; } return k >= 1 ? 0 : k; };
  // 它的磁头：缝隙贴着盘面
  const HS2 = 0.8;
  const head2 = W3.props.head(w, { kind: 'read' });
  head2.group.scale.setScalar(HS2);
  head2.group.position.set(0, 0.085 + 0.32 * HS2, FZ - RT);
  W3.drop(head2.group, tHead2, { h: 1.5, d: 0.7 });
  W3.vis(head2.group, tHead2, Infinity);
  const gap2 = gapArrows(head2, HS2, 0.2, 0.009, 0.056, 0.02);
  gap2.rotation.y = RING[9] > 0 ? 0 : Math.PI;
  gap2.scale.setScalar(0.001);
  for (const ax of ['x', 'y', 'z']) P.key(gap2.scale, ax, [[tMag, 1, 0.3, 'back']]);
  W3.vis(gap2, tMag, Infinity);
  P.key(gap2.rotation, 'y', ringFlips.map((f) => [f.t, f.to > 0 ? 0 : Math.PI, FLIP_D, 'back']));
  coilGlow(head2, HS2, 0.03, flux2, flipK2);
  P.pulse(w, [0, 0.03, FZ - RT + 0.12], tHead2 + 0.3, { r0: 0.1, r1: 0.5, d: 0.7, lift: 0.01 });
  // 它的电压曲线：在软盘右侧的台面上，线圈的引线接到笔尖
  const vRing = (u) => { let v = 0; for (const f of ringFlips) { const e = (u + VT * (f.t - tFlip0)) / SIG2; if (e > -3 && e < 3) v += f.to * Math.exp(-e * e); } return v; };
  const TR2_Z = FZ + 0.3, TR2_X = 1.15;
  makeTrace({ len: 1.4, n: 120, x0: TR2_X, z: TR2_Z, amp: 0.34, y: 0.012, width: 0.034, pen: 0.045, scroll: (t) => VT * (t - tFlip0), v: vRing, t0: tPen2, t1: Infinity, xAt: xC });
  const wire2Mat = W3.mat.rubber('#6b7078');
  wire2Mat.transparent = true; wire2Mat.opacity = 0; P.key(wire2Mat, 'opacity', [[tPen2, 1, 0.4, 'out']]);
  const wire2 = W3.mesh(w, W3.tube([[0.3, 0.38, FZ - RT + 0.1], [0.55, 0.22, FZ - 0.3], [0.85, 0.1, FZ - 0.1], [1.02, 0.05, FZ + 0.1], [TR2_X - 0.02, 0.04, TR2_Z - 0.02]], 0.012, { seg: 40 }), wire2Mat, {});
  W3.vis(wire2, tPen2, Infinity);
  W3.label(w, { at: W3.anchor(jacket, [0.9, 0.07, 0.2]), dx: 44, dy: 0, html: '护套', t0: tLift + 0.5, t1: tGhost });
  // 「磁性薄片」在护套开始落下后 0.3 秒退场：再晚，引线就指着被护套盖住的位置了（标签寿命 2.5 秒）
  const labFilm = W3.label(w, { at: [-0.86, 0.02, FZ + 0.25], dx: -44, dy: 0, align: 'r', html: '磁性薄片', t0: tLift + 0.3, t1: tBack + 0.3 });
  leader({ at: [-0.66, 0.02, FZ + 0.25], to: labFilm, dx: 14, dy: 0, t0: tLift + 0.3, t1: tBack + 0.3 });
  const labHead2 = W3.label(w, { at: W3.anchor(head2.group, [0.2, 0.5, 0]), dx: 150, dy: -40, html: '磁头', t0: tHead2 + 0.8 });
  leader({ at: W3.anchor(head2.group, [0.3, 0.3, 0.05]), to: labHead2, dx: -14, dy: 4, t0: tHead2 + 0.8 });
  W3.label(w, { at: [TR2_X + 1.05, 0.02, TR2_Z], dx: 0, dy: -110, align: 'c', html: '电压', t0: tPen2 + 0.1 });

  // ── 镜头轨迹 ──
  W3.cam(w, s.start, poseA, [[tPull, poseB, 1.8], [tMove3, poseC, 1.5]]);

  // ── 音效：只给有含义的关键动作 ──
  sfx('blip', tMeasure, { g: 0.8 });
  sfx('drive', tRun, { g: 0.8 });
  sfx('pop', tGloss, { g: 0.8 });
  sfx('beep', tTrace + 0.1, { g: 0.8 });
  sfx('chime', tDigits + 0.1, { g: 0.8 });
  sfx('whoosh', tPull, { g: 0.6 });
  sfx('thud', tDrop + 0.3, { g: 0.9 });
  sfx('tick', tHead2 + 0.3, { g: 1 });
});
