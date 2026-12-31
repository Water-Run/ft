// 第 04 章——代价是什么：越密越难
// 主线：一块盘面从 1 英寸见方的一格，到磁头与气垫的侧面，到磁性层里的晶粒，再回到整张盘片与磁带。
// 站位：A1 盘面与方框 → A2 对数柱台 → B1 磁头与气垫 → B2 盘面剖面与碰撞 → CC 磁带磁头贴面
//       → DD 晶粒 → A2（回）→ EE 另想办法 → C2 磁带的账 → FF 盘片与磁带并排。
// 约定：一切随时间变化的量都是 t 的纯函数；时刻取自 T() / Tend()；事实只来自 research/FACTS.md。
scene('cost', ({ root, s, c0 }) => {
  const P = PARTS, THREE = W3.THREE, col = W3.col, cm = W3.cm;
  const w = W3.stage('cost', root);
  const INF = 1e9;
  const box = (sx, sy, sz, mat, pos, parent) => W3.mesh(w, new THREE.BoxGeometry(sx, sy, sz), mat, { pos, parent, cast: false });
  const lab = (at, html, t0, t1, dx, dy, align, cls) => W3.label(w, { at, html, t0, t1, dx: dx || 0, dy: dy || 0, align: align || 'l', cls });
  // 引线在 t0 之前、t1 之后不画（W3.leader 自身会先画出锚点小圆点）
  const leader = (o) => {
    const Ld = W3.leader(w, o);
    F((t) => { Ld.g.style.visibility = t >= o.t0 && t < (o.t1 == null ? INF : o.t1) ? '' : 'hidden'; });
    return Ld;
  };
  // 标签 + 一根从锚点引到标签的线
  const tag = (at, html, t0, t1, dx, dy, align, cls) => {
    const L = lab(at, html, t0, t1, dx, dy, align, cls);
    leader({ at, to: L, dx: align === 'r' ? 14 : -14, dy: 0, t0, t1 });
    return L;
  };
  const eb = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  // 一组物体整组淡入淡出，而不是在画面里突然出现、突然消失。每一帧直接由 t 算出不透明度；材质到第一帧才收集，
  // 这样写在建模之前也收得全。平时保持不透明，只在淡的那一小段切成半透明（一直半透明会打乱气垫这类本来就透的东西的先后）。
  // t 起、历时 d 淡出；from 起才在场；o.in 是淡入时长；o.only 只管列出的材质；o.vis === false 时不管显隐
  const fadeOut = (grp, t, d = 0.5, from = -INF, o = {}) => {
    let ms = null, sh = null;
    F((tt) => {
      if (!ms) {
        const set = new Set(o.only || []);
        if (!o.only) grp.traverse((q) => { if (q.material) (Array.isArray(q.material) ? q.material : [q.material]).forEach((m) => set.add(m)); });
        sh = []; if (!o.only) grp.traverse((q) => { if (q.isMesh && q.castShadow) sh.push(q); });
        ms = [...set].map((m) => ({ m, base: m.opacity, tr: m.transparent }));
      }
      const a = clamp(1 - (tt - t) / d) * (o.in ? clamp((tt - from) / o.in) : 1);
      for (const q of ms) {
        const tr = q.tr || a < 0.999;
        if (q.m.transparent !== tr) { q.m.transparent = tr; q.m.needsUpdate = true; }
        q.m.opacity = q.base * a;
      }
      for (const q of sh) q.castShadow = a > 0.5;   // 淡到一半收掉影子：不然实物没了，台面上还留着一块影子
      if (o.vis !== false) grp.visible = tt >= from && tt < t + d;
    });
  };

  // ── 镜头：只在站与站之间移动 ──
  const A1 = { pos: [4.4, 6.0, 8.6], look: [4.7, 0.3, 0.3] }, A2 = { pos: [9, 7.5, 14.5], look: [9, 1.2, -3.5] },
    B1 = { pos: [-9, 4.0, 23], look: [-9, 1.59, 14] }, B2 = { pos: [1.2, 2.3, 22.2], look: [1.2, 0.75, 14.0] },
    CC = { pos: [14.2, 4.0, 5.0], look: [14.2, 0.4, 1.2] }, DD = { pos: [30, 6.8, 10.2], look: [30, 0.3, -0.2] },
    EE = { pos: [9, 6.0, -9], look: [9, 0.4, -20] }, C2 = { pos: [12, 7, 15], look: [14, 0.8, -1] },
    FF = { pos: [12, 11, 27], look: [12, 1.2, 5.0] };
  const tA2 = Tend('e20') - 0.15, tAB = Tend('e24') - 0.1, tBB = Tend('f1') - 0.2, tBC = Tend('f3b'), tCD = Tend('f21') - 0.1,
    tDA = Tend('f11') - 0.1, tAE = T('f12') + 1.2, tEC = Tend('f19b') - 0.1, tCF = Tend('f24') - 0.1;
  W3.cam(w, s.start, A1, [[tA2, A2, 1.6], [tAB, B1, 1.8], [tBB, B2, 1.6], [tBC, CC, 1.6], [tCD, DD, 1.8], [tDA, A2, 1.8], [tAE, EE, 1.8], [tEC, C2, 1.8], [tCF, FF, 2.0]]);
  for (const [tt] of [[tAB], [tBB], [tCD], [tAE], [tEC]]) sfx('whoosh', tt, { g: 0.5 });

  // ── A1 盘面上的 1 英寸见方（e1–e20）──
  const HS = 1.7, hd = W3.props.hdd(w, {});
  hd.group.position.set(6, 0, 0); hd.group.scale.setScalar(HS);
  P.vis(hd.group, [[-INF, tAB + 1.8], [tDA, tAE + 0.4]]);
  fadeOut(hd.group, tAE - 0.05, 0.45, -INF, { vis: false });   // 去「另想办法」的镜头要穿过这一站：先淡掉，不迎面压过字幕
  F((t) => { hd.parts.platter.rotation.y = Math.max(0, t - tCF) * 2.4; });
  // 片尾用的那块硬盘：摆在磁带机构近旁，镜头快到位时才出现（一开始就在的话会从画面下方滑上来，压过字幕）
  const hd2 = W3.props.hdd(w, {});
  hd2.group.position.set(11, 0, 9.5); hd2.group.scale.setScalar(HS);
  P.vis(hd2.group, [[tCF + 1.35, INF]]);
  fromTo(hd2.group.scale, tCF + 1.35, { x: HS * 0.5, y: HS * 0.5, z: HS * 0.5 }, { x: HS, y: HS, z: HS, duration: 0.5, ease: 'back.out(1.8)', immediateRender: true });
  F((t) => { hd2.parts.platter.rotation.y = Math.max(0, t - tCF) * 2.4; });
  P.lit(hd2.group, [[T('f25', '盘片') - 0.1, s.end + 1]], { k: 0.3 });
  const IN = 2.54 * cm(1) * HS, SQP = [4.76, cm(1.26) * HS + 0.006, 0.5];
  const sq = W3.group(w); sq.position.set(SQP[0], SQP[1], SQP[2]);
  W3.mesh(w, W3.extrude(W3.outline.rrect(IN, IN, 0.05, 4), 0.014, { holes: [W3.outline.rrect(IN - 0.09, IN - 0.09, 0.03, 4)] }),
    W3.mat.glow(col.accent, 1), { parent: sq, rot: W3.flat.up, cast: false, receive: false });
  const tSq = T('e1', '同样大') - 0.2;
  W3.pop(sq, tSq, { from: 0.01, d: 0.5 });
  P.vis(sq, [[-INF, tAB + 1.8], [tDA, tAE]]);   // 跟着硬盘一起在场
  P.pulse(w, SQP, tSq + 0.1, { r0: 0.2, r1: 0.9, d: 0.8 });
  sfx('pop', tSq);
  const tGl1 = T('e19', '这叫');   // 「这叫面密度」出口时；注解要停够 1.5 秒 + 字数 ÷ 5
  // 方框里的点阵：从「能装下多少位」起一级一级变密，说到「那台 RAMAC」时收掉（点阵只是示意，不按比例）
  const tDots = [T('e1', '能装下'), T('e19') - 0.3, T('e19', '看'), tGl1 - 0.7], tDotsEnd = T('e20', '那台');
  const dotGrid = (n, f) => {   // n × n 个小方片，边长是间距的 f 倍，拼成一个平面
    const s = IN - 0.12, h = f * s / n / 2, g = new THREE.BufferGeometry(), pos = [], idx = [];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * s, y = ((j + 0.5) / n - 0.5) * s, k = pos.length / 3;
      pos.push(x - h, y - h, 0, x + h, y - h, 0, x + h, y + h, 0, x - h, y + h, 0);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  };
  // 方框里的那一块放大、立到硬盘左边：点阵在这块板上一级一级变密；说到 RAMAC 退回最稀的一级，再缩回原处
  const zb = W3.group(w), tZ0 = tSq + 0.75, tZ1 = T('e20', '只有') - 0.1, zk = { v: 0 };
  P.key(zk, 'v', [[tZ0, 1, 0.6, 'io'], [tZ1, 0, 0.55, 'io']]);
  P.vis(zb, [[tZ0, tZ1 + 0.55]]);
  W3.mesh(w, W3.rbox(IN, IN, 0.03, 0.02, 1), W3.mat.plastic(col.steel, { rough: 0.5 }), { parent: zb, pos: [0, 0, -0.02], cast: false });
  F(() => {
    const k = zk.v; zb.position.set(lerp(SQP[0], 2.05, k), lerp(SQP[1], 1.35, k), lerp(SQP[2], 0.9, k));
    zb.rotation.x = lerp(-Math.PI / 2, -0.62, k); zb.scale.setScalar(lerp(1, 2.45, k));
  });
  const dots = [[4, 0.4], [8, 0.46], [12, 0.52], [16, 0.58]].map(([n, f], k) => ({
    t0: tDots[k],
    m: W3.mesh(w, dotGrid(n, f), new THREE.MeshBasicMaterial({ color: col.accent, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
      { parent: zb, pos: [0, 0, 0.004], cast: false, receive: false }),
  }));
  F((t) => {
    const back = Math.min(1, Math.max(0, (t - tDotsEnd) / 0.3));   // 「那台 RAMAC」：退回最稀的一级
    dots.forEach((q, k) => {
      const nx = dots[k + 1];
      const o = Math.min(1, Math.max(0, (t - q.t0) / 0.3)) * (nx ? 1 - Math.min(1, Math.max(0, (t - nx.t0) / 0.3)) : 1), v = k === 0 ? Math.max(o, back) : o * (1 - back);
      q.m.visible = v > 0.001;
      q.m.material.opacity = v;
    });
  });
  tag(SQP, '<b>1 英寸见方</b><small>同样大的一块盘面 · 点阵示意</small>', tSq + 0.3, tDotsEnd, -150, 330, 'r');
  const gl1 = P.gloss(w, { term: '面密度', at: SQP, dx: -320, dy: -390, html: '1 英寸见方里放多少位 · 单位 bit/in²', t0: tGl1, t1: tA2 + 0.3 });
  leader({ at: SQP, to: gl1, dx: 130, dy: 56, t0: tGl1, t1: tA2 + 0.3 });   // 落在注解下沿，不穿过文字
  sfx('chime', tGl1);
  P.num(root, { x: 1380, y: 130, value: '2000', unit: '位/in²', note: '1956 年 · IBM 350 RAMAC', cls: 'sm', t0: T('e20', '这个数字') - 0.1, t1: tA2 + 0.1 });

  // ── A2 对数柱台：面密度随年份（e23–e24、f11b–f12）──
  const CHX = 9, CHZ = -6.5, SPAN = 6.4, U = 0.42, BASE = 0.2, ZL = CHZ + 0.45;
  const xOf = (yr) => CHX + ((yr - 1956) / 58 - 0.5) * SPAN, hOf = (bits) => Math.log10(bits / 1e3) * U;
  const tABx = tAB + 0.1, tAEx = tAE + 0.1;   // 柱台上的字在镜头动起来时就收掉：跟着镜头走会压到章节标题和下一站
  const chart = W3.group(w);
  P.vis(chart, [[T('e23') - 0.3, tAB + 1.8], [tDA, tAE + 0.4]]);
  fadeOut(chart, tAE - 0.05, 0.45, -INF, { vis: false });
  box(SPAN + 1.6, BASE, 2.6, W3.mat.paper('#e9e4d8'), [CHX, BASE / 2, CHZ + 0.2], chart);
  box(SPAN + 0.3, 0.02, 0.04, W3.mat.flat(col.ink), [CHX, BASE + 0.011, CHZ], chart);
  [[1e3, '1 千'], [1e6, '100 万'], [1e9, '10 亿'], [1e12, '1 万亿']].forEach(([v, tx]) => {
    const y = BASE + hOf(v);
    box(0.26, 0.02, 0.04, W3.mat.flat(col.ink), [CHX + SPAN / 2 + 0.2, y, CHZ], chart);
    lab([CHX + SPAN / 2 + 0.33, y, CHZ], tx, T('e23') - 0.2, tABx, 12, 0, 'l', 'tick');
    lab([CHX + SPAN / 2 + 0.33, y, CHZ], tx, tDA + 1.2, tAEx, 12, 0, 'l', 'tick');
  });
  for (const tx of ['对数刻度']) {
    lab([CHX + SPAN / 2 + 0.33, BASE + hOf(1e12) + 0.78, CHZ], tx, T('e23') - 0.2, tABx, 12, 0, 'l', 'tick');
    lab([CHX + SPAN / 2 + 0.33, BASE + hOf(1e12) + 0.78, CHZ], tx, tDA + 1.2, tAEx, 12, 0, 'l', 'tick');
  }
  const tE23 = Tend('e23') - 1.6;   // 「1 万亿位」出口前
  const BARS = [[1956, 2000, '2000', '1956 年 · RAMAC', tA2 + 0.7, 'r', -14, -50], [1971, 780000, '78 万', '1971 年 · IBM 3330', tA2 + 1.1, 'l', 54, 38], [2014, 1e12, '1 万亿', '2014 年 4 月 · 希捷 6 TB（厂商公布）', tE23 - 0.2, 'r', -60, -34]];
  BARS.forEach(([yr, bits, val, note, t0, al, dx, dy], i) => {
    const hh = hOf(bits), g = W3.group(w, chart);
    g.position.set(xOf(yr), BASE, CHZ); g.scale.set(1, 0.001, 1);
    W3.mesh(w, W3.rbox(0.56, hh, 0.56, 0.03, 2), i === 2 ? W3.mat.plastic(col.accent, { rough: 0.4 }) : W3.mat.plastic(col.steel, { rough: 0.45 }), { parent: g, pos: [0, hh / 2, 0] });
    P.key(g.scale, 'y', [[t0, 1, 0.8, 'back']]);
    P.vis(g, [[t0, INF]]);   // 长出来之前不显示（压扁的柱子会先露出一块底片）
    const t1 = tABx;   // 1971 这一条第二次回柱台时不显示，给「2000 年代中期起」让位
    // 1971 这一条的数值写在横轴下面（趋势线正好从它头顶穿过）
    if (i === 1) lab([xOf(yr), BASE, CHZ + 0.5], '<b>' + val + '</b> · IBM 3330', t0 + 0.35, t1, 60, 28, 'l', 'tick major');
    else lab([xOf(yr), BASE + hh, CHZ], '<b>' + val + '</b><small>' + note + '</small>', t0 + 0.35, t1, dx, dy, al, 'barlab');
    lab([xOf(yr), BASE, CHZ + 0.5], String(yr), t0 + 0.2, tABx, 0, 28, 'c', 'tick');
    lab([xOf(yr), BASE, CHZ + 0.5], String(yr), tDA + 1.2, tAEx, 0, 28, 'c', 'tick');
    if (i === 2) sfx('blip', t0);
  });
  [[1956, '2000', '1956 年 · RAMAC', -14, -50], [2014, '1 万亿', '2014 年 4 月 · 希捷 6 TB（厂商公布）', -60, -34]].forEach(([yr, val, note, dx, dy]) =>
    lab([xOf(yr), BASE + hOf(yr === 1956 ? 2000 : 1e12), CHZ], '<b>' + val + '</b><small>' + note + '</small>', tDA + 1.2, tAEx, dx, dy, 'r', 'barlab'));
  // 趋势线：1956 → 2014（对数刻度上的直线）
  const tl0 = T('e24') + 0.3, x56 = xOf(1956), y56 = BASE + hOf(2000) + 0.12, dyT = hOf(1e12) - hOf(2000);
  const tg = W3.group(w, chart); tg.position.set(x56, y56, ZL); tg.scale.set(0.001, 1, 1);
  W3.mesh(w, W3.tube([[0, 0, 0], [SPAN / 2, dyT / 2, 0], [SPAN, dyT, 0]], 0.035), W3.mat.flat(col.ink), { parent: tg, cast: false });
  const under = (pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, y]) => [x, y, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const wash = (color, a) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: a, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  W3.mesh(w, under([[0, BASE - y56], [0, 0], [SPAN, dyT], [SPAN, BASE - y56]]), wash(col.accent, 0.24), { parent: tg, pos: [0, 0, -0.78], cast: false, receive: false });   // 线下面的一片跟着线铺开
  P.vis(tg, [[tl0, INF]]);   // 横向缩放前是一根竖线，开始画之前不显示
  P.key(tg.scale, 'x', [[tl0, 1, 3.0, 'io']]);   // 跟着「五十多年里……平均每年涨」画到位
  sfx('riser', tl0);
  // 两行分两步出：下面那行跟在后面半秒，赶在镜头离开前读得完
  lab([CHX, y56 + dyT / 2, ZL], '<b>平均每年涨 41%</b>', T('e24', '平均'), tABx, -30, -74, 'r');
  lab([CHX, y56 + dyT / 2, ZL], '<small>五十多年 · 和半导体一个量级</small>', T('e24', '平均') + 0.3, tABx, -30, -32, 'r');
  // f11b：2000 年代中期起越来越难涨
  const x05 = xOf(2005) - x56, y05 = y56 + dyT * (x05 / SPAN), t11b = T('f11b') + 0.3;
  const slow = W3.group(w, chart); slow.position.set(x56 + x05, y05, ZL); slow.scale.set(0.001, 0.001, 1);
  W3.mesh(w, W3.tube([[0, 0, 0], [(SPAN - x05) / 2, dyT * (SPAN - x05) / SPAN / 2, 0], [SPAN - x05, dyT * (SPAN - x05) / SPAN, 0]], 0.05), W3.mat.paper('#e9e4d8'), { parent: slow, cast: false });
  P.vis(slow, [[t11b, INF]]);
  P.key(slow.scale, 'x', [[t11b, 1, 2.5, 'io']]);   // 跟着「越来越难往上涨」慢慢爬：两个方向一起放大，线头才贴在线上
  P.key(slow.scale, 'y', [[t11b, 1, 2.5, 'io']]);
  // 2005 年往后的那一段压暗：说到「越来越难」时铺开，说到「只好另想办法」再沉一档
  const drag = W3.group(w, chart), dragMat = wash(col.ink, 0.4); drag.position.set(x56 + x05, 0, ZL - 0.76); drag.scale.set(0.001, 1, 1);
  W3.mesh(w, under([[0, BASE], [0, y05], [SPAN - x05, y56 + dyT], [SPAN - x05, BASE]]), dragMat, { parent: drag, cast: false, receive: false });
  const tDrag = T('f11b', '越来越难') - 0.1; P.vis(drag, [[tDrag, INF]]);
  P.key(drag.scale, 'x', [[tDrag, 1, 1.4, 'io']]);
  const slowB = lab([x56 + x05, y05, ZL], '<b>2000 年代中期起</b>', t11b + 0.2, tAEx, -16, 172, 'r', 'tick major');
  leader({ at: [x56 + x05, y05, ZL], to: slowB, dx: 14, dy: 0, t0: t11b + 0.2, t1: tAEx });
  lab([x56 + x05, y05, ZL], '<small>越来越难往上涨</small>', Tend('f11b') - 0.9, tAEx, -16, 207, 'r', 'tick major');

  // ── B1 磁头与气垫（c4–e19b、f1）──
  const BX = -10.5, BZ = 14, SURF = 0.75, SW = 5.0, SZ = 13.1, HS1 = 2.2, BCX = -7.4;   // SURF 是盘面的高度：整站比地面高 0.45，底板前侧面不进字幕条
  const b1 = W3.group(w);
  fadeOut(b1, tBB, 0.6, tAB);
  const surfTex = P.strip(w, { len: 13.7, width: SW, thick: 0.3, pos: [-9.65, SURF - 0.15, SZ], period: 5, color: '#c9ccd2', parent: b1,
    draw: (c, W, H) => { c.fillStyle = 'rgba(27,29,33,0.5)'; c.fillRect(0, H / 2 - 9, W, 18); } }).userData.tex;
  const G = { v: 0.02, p: 0.93, a2: 0, a3: 0 };
  const tUp = T('c4', '浮起来'), tNear = T('c9', '越贴近'), tNear2 = T('e19b');
  P.key(G, 'v', [[tUp, 0.5, 0.9, 'io'], [tNear, 0.3, 1.2, 'io'], [tNear2, 0.13, 2.4, 'io']]);
  P.key(G, 'p', [[tNear, 0.56, 1.0, 'io'], [tNear2, 0.4, 1.2, 'io']]);
  P.key(G, 'a2', [[tNear + 0.75, 1, 0.6, 'back']]);   // 先挤紧，腾出地方再补外面一圈：位始终不超出框
  P.key(G, 'a3', [[tNear2 + 0.9, 1, 0.6, 'back']]);
  const head1 = W3.props.head(w, { kind: 'write' });
  head1.group.scale.setScalar(HS1); b1.add(head1.group);
  const tShake = T('f4', '震动') - 0.1;
  // 起飞之后磁头在气垫上轻轻起伏：低频正弦，幅度不超过气垫厚度的两成多（气垫越薄，起伏越小）
  const bob = (t) => (t > tUp ? Math.min(0.04, 0.22 * G.v) * Math.min(1, (t - tUp) / 0.8) * Math.sin((t - tUp) * 2.2) : 0);
  F((t) => {
    head1.group.position.set(BX, SURF + G.v + bob(t) + 0.32 * HS1, BZ);
    const k = (t - tShake) / 0.6;
    head1.group.rotation.z = k > 0 && k < 1 ? Math.sin(k * 22) * 0.025 * (1 - k) : 0;
  });
  const air = box(2.3, 1, 0.84, new THREE.MeshBasicMaterial({ color: '#6fb1d6', transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false }), [BX, SURF, BZ], b1);
  air.renderOrder = 1;
  F((t) => { const v = G.v + bob(t); air.scale.y = Math.max(0.001, v); air.position.y = SURF + v / 2; });
  // 同样大的一块盘面：框不变，框里的位越排越密
  W3.mesh(w, W3.extrude(W3.outline.rrect(2.8, 2.8, 0.06, 4), 0.012, { holes: [W3.outline.rrect(2.68, 2.68, 0.04, 4)] }), W3.mat.flat(col.ink),
    { parent: b1, pos: [BCX, SURF + 0.004, SZ], rot: W3.flat.up, cast: false, receive: false });
  const bits = [];
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
    const b = P.bit(w, { size: 0.6, parent: b1 });
    bits.push({ g: b.group, i, j, m: Math.max(Math.abs(i), Math.abs(j)) });
  }
  F(() => {
    const p = G.p;
    surfTex.repeat.y = SW / p;   // 磁道线跟着位距变密
    for (const b of bits) {
      const k = b.m <= 1 ? 1 : b.m === 2 ? G.a2 : G.a3;
      b.g.visible = k > 0.02;
      if (!b.g.visible) continue;
      b.g.position.set(BCX + b.i * p, SURF, SZ + b.j * p);
      b.g.scale.setScalar(p * 1.033 * (0.35 + 0.65 * Math.min(1, k)));
    }
  });
  tag([BX - 1.15, SURF + 0.1, BZ + 0.42], '<b>气垫</b><small>只有几十纳米厚</small>', T('c5', '几十纳米') - 0.3, tBB + 0.2, -60, -70, 'r');
  lab([BCX, SURF, SZ - 1.4], '同样大的一块盘面', tUp + 0.3, tBB + 0.2, 0, -184, 'c', 'mid tick');
  for (const [tx, a, b] of [['<b>9 位</b>', tUp + 0.6, tNear], ['<b>25 位</b>', tNear + 1.0, tNear2], ['<b>49 位</b>', tNear2 + 1.2, tBB + 0.2]])
    lab([BCX, SURF, SZ - 1.4], tx, a, b, 0, -130, 'c', 'mid barlab');
  sfx('pop', tUp); sfx('drive', tNear, { g: 0.7 }); sfx('drive', tNear2, { g: 0.6 });

  // ── B2 盘面剖面与碰撞（f2–f3b）──
  const b2 = W3.group(w);
  P.vis(b2, [[tBB, tBC + 1.6]]);
  const X0 = -1.8, X1 = 3.0, Z0 = 12.2, Z1 = 15.2, XC = (X0 + X1) / 2, ZC = (Z0 + Z1) / 2, LW = X1 - X0, LD = Z1 - Z0, TOP = 0.7, HS2 = 1.6, HZ = 14.85;
  box(LW, 0.26, LD, W3.mat.metal('#aeb2b9', { rough: 0.5 }), [XC, 0.13, ZC], b2);
  box(LW, 0.24, LD, W3.mat.oxide('#4b2e1e'), [XC, 0.38, ZC], b2);
  box(LW, 0.12, LD, W3.mat.plastic('#2a2d31', { rough: 0.5 }), [XC, 0.56, ZC], b2);
  P.strip(w, { len: LW, width: LD, thick: 0.08, pos: [XC, 0.66, ZC], period: 1.5, speed: 2.6, color: '#b9c2c9', parent: b2,
    draw: (c, W, H) => { c.fillStyle = 'rgba(27,29,33,0.3)'; c.fillRect(0, 0, W * 0.42, H); c.fillStyle = 'rgba(27,29,33,0.4)'; c.fillRect(0, H / 2 - 5, W, 10); c.fillRect(W / 2 - 5, 0, 10, H); } });   // 深浅相间的宽带：盘面在下面飞转要看得出来
  const head2 = W3.props.head(w, { kind: 'write' });
  head2.group.scale.setScalar(HS2); b2.add(head2.group);
  const XH0 = -0.8, XH1 = 1.3, HX = { x: XH0, v: 0.16 };
  const tRub = T('c3', '擦碰') - 0.15, tHit = T('f4', '撞上'), tScr = T('f5') + 0.1;
  P.key(HX, 'v', [[tRub, 0, 0.22, 'io'], [tRub + 0.32, 0.16, 0.45, 'out'], [tHit, 0, 0.1, 'none'], [tHit + 0.45, 0.012, 0.4, 'out']]);
  P.key(HX, 'x', [[tScr, XH1, 1.3, 'io']]);
  F(() => { head2.group.position.set(HX.x, TOP + HX.v + 0.32 * HS2, HZ); });
  sfx('blip', tRub); sfx('error', tHit); sfx('key', tScr);
  // 一粒灰尘从右上方落到盘面上，滑到磁头右缘下面（被磁头本体挡住，看不见了），随后磁头砸下
  const dust = W3.mesh(w, new THREE.SphereGeometry(0.06, 16, 12), W3.mat.plastic(col.ink, { rough: 0.6 }), { parent: b2, cast: false });
  const tDust = Math.min(T('f4', '灰尘') - 0.15, tHit - 1.0);
  F((t) => {
    const k = (t - tDust) / (tHit - tDust);
    dust.visible = k >= 0 && k < 1;
    dust.position.set(XH0 + 2.4 - 1.85 * k, TOP + 0.07 + 0.93 * (1 - k) * (1 - k), HZ);
  });
  // 划痕：顶面一道沟，正面一道一直划到磁性层的缺口
  const groove = box(1, 0.012, 0.2, W3.mat.flat(col.ink), [XH0, TOP + 0.007, HZ], b2);
  const notch = W3.group(w, b2); notch.position.set(XH0, TOP, Z1 + 0.006);
  W3.mesh(w, new THREE.BoxGeometry(0.3, 0.42, 0.012), W3.mat.flat('#0c0d0f'), { parent: notch, pos: [0, -0.21, 0], cast: false });
  F(() => {
    const k = Math.min(1, Math.max(0, (HX.x - XH0) / (XH1 - XH0)));
    groove.visible = notch.visible = k > 0.01;
    groove.scale.x = Math.max(0.001, HX.x - XH0); groove.position.x = (HX.x + XH0) / 2;
    notch.position.x = HX.x; notch.scale.y = Math.max(0.001, k);
  });
  // 磁性层里的位：划痕经过的那几位救不回来
  const r2 = seeded(23), lost = [];
  for (let k = 0; k < 20; k++) {
    const x = -1.5 + k * 0.22;
    const a = P.arrow(w, { parent: b2, len: 0.2, r: 0.02, mat: W3.mat.plastic(col.accent, { rough: 0.42 }), pos: [x, 0.38, Z1 + 0.014], rot: [0, r2() > 0.5 ? 0 : Math.PI, 0] });
    if (Math.abs(x - XH1) < 0.29) { for (const kk of ['x', 'y', 'z']) P.key(a.scale, kk, [[T('f3b') + 0.1 + lost.length * 0.15, 0.001, 0.4, 'io']]); lost.push(a); }
  }
  const tC2 = T('c2');
  [[0.13, '基板', tC2 + 0.2, 100], [0.38, '磁性层', tC2 + 0.2, 40], [0.56, '碳层', T('c2', '碳') - 0.2, -20], [0.66, '润滑层', T('c2', '润滑层') - 0.2, -80]]
    .forEach(([y, tx, t0, dy]) => tag([X1, y, Z1], '<b>' + tx + '</b>', t0, tBC + 0.2, 70, dy, 'l'));
  const tGl2 = T('f5', '划穿'), NTP = [XH1, 0.3, Z1 + 0.01];   // 旁白说到「划穿到磁性层」就给注解，留足阅读时间
  const gl2 = P.gloss(w, { term: '磁头碰撞', at: NTP, dx: 0, dy: 172, align: 'c', html: '磁头撞上盘面，划穿到磁性层', t0: tGl2, t1: tBC + 0.2 });
  leader({ at: NTP, to: gl2, dx: 0, dy: -52, t0: tGl2, t1: tBC + 0.2 });
  sfx('chime', tGl2);

  // ── 两道墙：f1 立起，留到片尾（回柱台的那一段不显示，免得挡住柱台）──
  const tWall = Math.min(T('f1', '两道墙') - 0.35, Tend('f1') - 1.5), walls = W3.group(w);
  P.vis(walls, [[tWall, tBC + 1.6], [tCF, INF]]);
  // 换到剖面这一站时墙随镜头往右挪：磁头划到右边时不会把字挡住。片尾回到原位
  const wallDx = (t) => { if (t < tBB || t >= tCF) return 0; const k = Math.min(1, (t - tBB) / 1.6); return 7.9 * (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2); };
  [['碰撞', -0.4, '#59626d'], ['热', 2.2, '#8a5a44']].forEach(([tx, x, c], i) => {
    const g = W3.group(w, walls); g.position.set(x, 0, -10); g.scale.set(1, 0.001, 1);
    F((t) => { g.position.x = x + wallDx(t); });
    box(2.0, 2.0, 0.5, W3.mat.plastic(c, { rough: 0.6 }), [0, 1.0, 0], g);
    const tSink = T('f25', '绕过去') - 0.35 + i * 0.7;               // 「一道道绕过去」：一道一道沉下去
    P.key(g.scale, 'y', [[tWall + i * 0.4, 1, 0.7, 'back'], [tSink, 0.001, 0.5, 'io']]);
    F((t) => { g.visible = t < tSink + 0.5; });
    const at = (t) => ((t >= tWall && t < tBC + 1.6) || (t >= tCF && t < tSink) ? [x + wallDx(t), 1.6, -9.74] : null);
    lab(at, '<b style="color:' + col.paper + '">' + tx + '</b>', tWall + 0.5 + i * 0.4, null, 0, 0, 'c');
  });
  sfx('thud', tWall + 0.1);

  // ── CC 磁带的磁头贴面（f21）──
  const TX = 14.5, TZ = 0.5, TS = 0.92, tr = W3.props.transport(w, {});
  tr.group.position.set(TX, 0, TZ); tr.group.scale.setScalar(TS);
  tr.parts.heads.position.z += 0.075;   // 磁头贴上带面
  P.lit(tr.parts.plate, [[T('f20') + 0.5, T('f22') + 0.6], [T('f24', '按顺序') - 0.1, tCF + 0.4], [T('f25', '磁带') - 0.1, s.end + 1]], { k: 0.22, color: '#ffb27a' });
  P.vis(tr.group, [[tBC, tCD + 1.8], [tEC, INF]]);
  F((t) => { const a = Math.max(0, t - tBC) * 1.1; tr.parts.reelL.rotation.y = a; tr.parts.reelR.rotation.y = a * 0.8; });
  const CP = [TX, cm(3.135) * TS + 0.012, TZ + cm(4.5) * TS], cm2 = W3.group(w);
  P.vis(cm2, [[tBC, tCD + 1.8]]);
  box(0.26, 0.03, 0.04, W3.mat.glow(col.accent, 1.2), CP, cm2);
  const tTouch = T('f21', '贴着') - 0.1;
  P.pulse(w, CP, tTouch, { r0: 0.05, r1: 0.45, d: 0.8 });
  // 标签压在深色底板上，用纸色字
  lab(CP, '<b style="color:' + col.paper + '">磁头贴着带面</b><small style="color:#d9d5cc">示意</small>', tTouch - 0.65, tCD + 0.3, -40, 128, 'r', 'mid');
  sfx('pop', tTouch);

  // ── DD 晶粒（f7–f11）──
  const DX = 30, DZ = 0, GS = 0.86;
  const dd = W3.group(w);
  P.vis(dd, [[tCD, tDA + 1.8]]);
  const GP = { p: 0.62, j: 0, th: 1, w: 0 };
  const tShrink = T('f7b'), tJit = T('f7c'), tStrong = T('f9', '更强') - 0.2, tCant = T('f10') + 0.4;
  P.key(GP, 'p', [[tShrink, 0.42, 1.6, 'io']]);
  P.key(GP, 'j', [[tJit + 0.3, 0.2, 1.4, 'io'], [tStrong, 0.03, 0.8, 'io']]);
  P.key(GP, 'th', [[tStrong, 1.9, 0.8, 'back']]);
  P.key(GP, 'w', [[tCant, 1, 0.4, 'io']]);
  box(8.6, 0.12, 5.2, W3.mat.metal('#aeb2b9', { rough: 0.5 }), [DX, 0.06, DZ], dd);
  const grainMat = W3.mat.plastic('#3d2617', { rough: 0.55 }), gBase = grainMat.color.clone(), gLit = new THREE.Color('#c08a5a'), gOff = new THREE.Color('#8d9096'), arrowMat = W3.mat.plastic(col.accent, { rough: 0.42, clearcoat: 0.4 });
  const grains = [], rnd = seeded(11);
  for (let j = -4; j <= 3; j++) for (let i = -6; i <= 6; i++) {
    const g = W3.group(w, dd);
    const gm = grainMat.clone();
    W3.mesh(w, W3.rbox(1, 1, 1, 0.1, 2), gm, { parent: g, pos: [0, 0.5, 0] });
    const a = P.arrow(w, { parent: g, len: 0.8, r: 0.075, mat: arrowMat, pos: [0, 1.14, 0] });
    const inBit = Math.abs(i) <= 4 && (j === -1 || j === 0);
    grains.push({ g, a, gm, i, j, inBit, ph: rnd() * 6.283, fq: 0.7 + rnd() * 0.5, flip: rnd() < 0.22, ft: rnd() });
  }
  // a17「不是一整块」：箭头从左到右一道一道起落；a18「一位大约占 18 个晶粒」：框里那 18 颗一起鼓一下
  const tWave = T('a17'), tCnt = T('a18', '大约');
  // 晶粒的颜色：归「一位」的那 18 颗亮；被热翻过去的变灰；「记不住」时这一位灭掉，磁性变强后再亮；f11 说到「晶粒大小」「三样」时全体亮一下
  const rp = (t, a, d = 0.35) => clamp((t - a) / d), tBitOn = T('f7', '每一位') - 0.2, tLost = T('f8', '记不住') - 0.25, t11a = T('f11') + 0.2, t11b_ = T('f11', '磁性强弱') - 0.1, t11c = T('f11', '三样') - 0.1;
  F((t) => {
    const on = rp(t, tBitOn) - rp(t, tLost) + rp(t, tStrong, 0.5), all = Math.max(rp(t, t11a) * (1 - rp(t, t11b_)), rp(t, t11c));
    const p = GP.p, bump = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - tCnt) / 0.8)));
    for (const q of grains) {
      q.g.position.set(DX + q.i * p, 0.12, DZ + 0.5 + q.j * p);
      q.g.scale.setScalar(p * GS);
      const ry = q.flip ? Math.PI * eb(Math.min(1, Math.max(0, (t - (tJit + 1.2 + q.ft * 2.6)) / 0.5))) : 0;
      const jj = Math.sin(t * q.fq * 5.2 + q.ph) * GP.j;
      q.a.rotation.y = ry + jj + (q.inBit ? Math.sin(t * 9 + q.ph) * 0.1 * GP.w : 0);
      q.a.rotation.z = Math.sin(t * 3.1 + q.ph * 1.7) * GP.j * 0.5;
      const wave = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - (tWave + (q.i + 6) * 0.2)) / 0.7)));
      const lit = Math.max(q.inBit ? 0.8 * on + 0.2 * bump : 0, 0.75 * wave, 0.7 * all);
      q.gm.color.copy(gBase).lerp(gLit, clamp(lit)).lerp(gOff, q.flip ? 0.85 * rp(t, tJit + 1.2 + q.ft * 2.6, 0.4) * (1 - 0.8 * rp(t, tStrong, 0.5)) : 0);
      q.a.position.y = 1.14 + 0.3 * wave + (q.inBit ? 0.2 * bump : 0);
      const th = GP.th * (q.inBit ? 1 + 0.6 * bump : 1);
      q.a.scale.set(1, th, th);
    }
  });
  // 一位 ≈ 18 个晶粒：9 × 2 的框，随晶粒一起缩小
  const frame = W3.group(w, dd), tFrame = T('f7', '每一位') - 0.2;
  W3.mesh(w, W3.extrude(W3.outline.rrect(9.08, 2.08, 0.06, 4), 0.02, { holes: [W3.outline.rrect(8.94, 1.94, 0.04, 4)] }), W3.mat.glow(col.accent, 1),
    { parent: frame, rot: W3.flat.up, cast: false, receive: false });
  F((t) => {
    frame.visible = t >= tFrame;
    frame.position.set(DX, 0.12 + GP.p * GS + 0.03, DZ + 0.5 - 0.5 * GP.p);
    frame.scale.set(GP.p, 1, GP.p);
  });
  // 「磁性层 / 放大示意」压成一行：底板下沿到字幕条之间只放得下一行
  lab([DX - 4.25, 0.12, DZ + 2.6], '<b>磁性层</b><small style="display:inline;margin-left:14px">放大示意</small>', T('f7') + 0.5, tDA + 0.1, 0, 63, 'l');
  // 框的左边缘中点（随框一起缩小）：旁边挂一块「一位」
  lab(() => [DX - 4.54 * GP.p, 0.12 + GP.p * GS + 0.03, DZ + 0.5 - 0.5 * GP.p], '<b>一位</b>', tFrame + 0.45, tDA + 0.1, -24, 0, 'r', 'tag');
  tag(grains[0].g, '<b>晶粒</b>', T('a17', '晶粒') - 0.3, T('f11') - 0.1, -20, -130, 'r');   // 钉在左上角那颗晶粒上，跟着它一起缩小
  const tBit = T('a18') + 0.3;
  const num18 = P.num(root, { x: 1400, y: 200, value: '18', unit: '个晶粒 / 一位', note: '2013 年 · 3 TB 硬盘', cls: 'sm accent', t0: tBit, t1: tShrink + 1.2 });   // 返回的是数字牌元素本身
  num18.querySelector('.num-u').style.color = col.ink;   // 单位用墨色：强调色 32px 压在纸底上不够 4.5:1
  sfx('chime', tBit); sfx('drive', tShrink, { g: 0.7 }); sfx('error', tJit + 1.6, { g: 0.8 });
  const tGl3 = T('f8', '超顺磁');   // 术语出口时
  P.gloss(w, { term: '超顺磁', at: [DX + 2.6, 0.12, DZ - 2.6], dx: 0, dy: -100, html: '剩磁留不住，一位也就记不住', t0: tGl3, t1: T('f9') + 0.2 });
  sfx('chime', tGl3); sfx('thud', tStrong);
  // f10：磁头来了也写不动
  const head3 = W3.props.head(w, { kind: 'write' });
  head3.group.scale.setScalar(1.3); dd.add(head3.group);
  const HP3 = [DX, 0.12 + 0.42 * GS * 1.14 + 0.4 + 0.32 * 1.3, DZ + 0.5 - 0.5 * 0.42];
  head3.group.position.set(HP3[0], HP3[1], HP3[2]);
  W3.drop(head3.group, T('f10') - 0.3, { h: 1.6, d: 0.6, ease: 'power2.out' });
  P.lit(head3.parts.core, [[T('f11', '磁头写入') - 0.1, t11c]], { k: 0.7 });
  P.vis(head3.group, [[T('f10') - 0.3, INF]]);   // 落下之前不显示（补间一开始就把它抬到了高处）
  const push = P.arrow(w, { parent: dd, len: 0.42, r: 0.05, mat: W3.mat.plastic(col.ink, { rough: 0.45 }), pos: [HP3[0], HP3[1] - 0.6, HP3[2]], rot: [0, 0, -Math.PI / 2] });
  F((t) => { push.visible = t >= T('f10') + 0.3; push.position.y = HP3[1] - 0.32 * 1.3 - 0.26 - 0.05 * Math.sin(t * 5); });
  tag([DX + 0.68, HP3[1], HP3[2]], '<b>写不动</b>', T('f10', '写不动') - 0.45, T('f11') - 0.1, 60, -150, 'l');
  sfx('error', T('f10', '写不动') - 0.1, { g: 0.9 });
  // f11：三样互相拉扯
  const t11 = T('f11') + 0.2;
  tag(grains[0].g, '<b>晶粒大小</b>', t11, tDA + 0.1, -20, -130, 'r');        // 指着一颗晶粒
  tag(grains[12].a, '<b>磁性强弱</b>', t11 + 0.5, tDA + 0.1, 70, -130, 'l');   // 指着一颗晶粒上的方向箭头
  tag([DX + 0.3, HP3[1] + 0.62, HP3[2]], '<b>磁头写入</b>', t11 + 1.0, tDA + 0.1, 60, -60, 'l');

  // ── EE 另想办法（f13–f19b）──
  const EX = 9, EZ = -20, TY = 0.4;
  const ee = W3.group(w);
  const eeMat = W3.mat.paper('#ece7dc'), tEE = tAE + 0.35;
  fadeOut(ee, tEC, 0.6, tEE, { only: [eeMat], in: 0.45 });
  box(9.2, TY, 4.4, eeMat, [EX, TY / 2, EZ], ee);
  const accMat = W3.mat.plastic(col.accent, { rough: 0.42, clearcoat: 0.4 }), inkMat = W3.mat.plastic(col.ink, { rough: 0.45 });
  const t15 = T('f15'), t18 = T('f18');
  // f13–f14：纵向记录 → 垂直记录（6 位 → 18 位，约 1:3）
  const pm = W3.group(w, ee), tStand = T('f13', '立起来'), tEnd1 = t15 - 0.2;
  const pmAcc = W3.mat.plastic(col.accent, { rough: 0.42, clearcoat: 0.4 }), pmInk = W3.mat.plastic(col.ink, { rough: 0.45 });   // 这一组自用材质，淡出时不影响后面的箭头
  fadeOut(pm, tEnd1 - 0.4, 0.4, tEE, { in: 0.45 });
  for (let k = 0; k < 6; k++) {
    const x = EX - 2.4 - 1.5 + k * 0.6;
    P.arrow(w, { parent: pm, len: 0.5, r: 0.05, mat: pmInk, pos: [x, TY + 0.06, EZ] });
    const a = P.arrow(w, { parent: pm, len: 0.5, r: 0.05, mat: pmAcc, pos: [x + 4.8, TY + 0.06, EZ] });
    P.key(a.rotation, 'z', [[tStand, Math.PI / 2, 0.7, 'back']]);
    P.key(a.position, 'y', [[tStand, TY + 0.25, 0.7, 'io']]);
    for (const dz of [-0.5, 0.5]) {
      const b = P.arrow(w, { parent: pm, len: 0.5, r: 0.05, mat: pmAcc, pos: [x + 4.8, TY + 0.25, EZ + dz], rot: [0, 0, Math.PI / 2] });
      W3.pop(b, tStand + 0.55 + (dz > 0 ? 0.15 : 0), { from: 0.01, d: 0.45 });
    }
  }
  lab([EX - 2.4, TY, EZ + 1.3], '<b>纵向记录</b>', T('f13') + 0.2, tEnd1, 0, 40, 'c', 'mid');
  // 「垂直记录」先出标题，说到「它垂直于盘面」再出下面那行
  lab([EX + 2.4, TY, EZ + 1.3], '<b>垂直记录</b>', tStand + 0.3, tEnd1, 0, 22, 'c', 'mid');
  lab([EX + 2.4, TY, EZ + 1.3], '<small>2005 年起 · 垂直于盘面</small>', T('f13', '它垂直') - 0.15, tEnd1, 0, 64, 'c', 'mid');
  lab([EX + 2.4, TY, EZ - 2.2], '<b>密度高三倍以上</b>', T('f14', '密度') - 0.8, tEnd1, 0, -60, 'c', 'mid');
  // 两块底垫：先垫「这种垂直记录」，再垫「原来的纵向记录」，垫着比
  const pads = [[EX + 2.4, 1.7, col.accent, 0.5, T('f13', '它垂直') - 0.1, 0.55], [EX - 2.4, 1.0, col.ink, 0.42, T('f14', '比原来') - 0.25, 1]].map(([x, d, c, o, t0, h]) => ({   // h：先垫到几成，说到 f14 再垫满
    t0, o, h, m: box(3.7, 0.008, d, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), [x, TY + 0.005, EZ], ee),
  }));
  F((t) => {
    for (const q of pads) {
      const a = Math.min(1, Math.max(0, (t - q.t0) / 0.3)) * (1 - Math.min(1, Math.max(0, (t - (tEnd1 - 0.4)) / 0.4)));
      q.m.visible = a > 0.001;
      q.m.material.opacity = q.o * a * (q.h + (1 - q.h) * clamp((t - T('f14') + 0.1) / 0.35));
    }
  });
  sfx('pop', tStand);
  // f15–f17：叠瓦式
  const sh = W3.group(w, ee), tSh = T('f15', '新磁道'), tEnd2 = t18 - 0.4;
  fadeOut(sh, tEnd2 - 0.4, 0.4, t15 - 0.3, { in: 0.3 });
  for (let k = 0; k < 4; k++) {
    const g = W3.group(w, sh); g.position.set(EX, TY + 0.05 + k * 0.06, EZ - 1.44 + k * 0.96);
    box(3.6, 0.1, 1.2, W3.mat.oxide(k % 2 ? '#5a3826' : '#4b2e1e'), [0, 0, 0], g);
    if (k > 0) {   // 第一条是旧磁道，先在场；说到「新磁道」，一条接一条落下来压住前一条
      W3.drop(g, tSh + (k - 1) * 0.55, { h: 1.0, d: 0.5, ease: 'power2.out' });
      P.vis(g, [[tSh + (k - 1) * 0.55, INF]]);
    }
    if (k > 0) {   // 被上一条压住的那一截（f16 高亮）
      const o = box(3.6, 0.012, 0.24, W3.mat.glow('#ff8a3d', 1), [0, 0.056, -0.48], g);
      P.vis(o, [[T('f16', '压住') + (k - 1) * 0.12, INF]]);
    }
  }
  P.lit(sh, [[T('f16', '容量') - 0.1, T('f17') - 0.1]], { k: 0.22 });   // 「容量再涨」：整片亮一下
  const tGl4 = T('f16') + 0.5, tGl4b = T('f16', '容量') + 0.3, SH1 = [EX + 1.8, TY + 0.1, EZ - 2.04];
  // 注解分两步：「这叫叠瓦式」先出术语，说到「容量再涨」再出下面那行
  W3.label(w, { at: SH1, dx: 60, dy: -128, html: '<b>叠瓦式</b>', gloss: '叠瓦式', cls: 'gloss', t0: tGl4, t1: tGl4b });
  const gl4 = P.gloss(w, { term: '叠瓦式', at: SH1, dx: 60, dy: -110, html: '容量再涨约四分之一（厂商公布）', t0: tGl4b, t1: tEnd2 });
  leader({ at: SH1, to: gl4, dx: -14, dy: 0, t0: tGl4, t1: tEnd2 });
  sfx('tick', tSh); sfx('chime', tGl4);
  tag([EX - 1.8, TY, EZ - 2.04], '<b>2013 年起</b><small>新磁道压住旧磁道</small>', T('f15') + 1.0, tEnd2, -60, -110, 'r');
  // f17：写第 3 条，牵连第 2 条，回头重写。写磁头在句首先到第 3 条的左端就位，说到「牵连」才开始写
  const tW = T('f17', '牵连') - 0.2, tMk = T('f17') + 0.1, xL = EX - 1.8, xR = EX + 1.8, mk = W3.group(w, sh);
  box(0.3, 0.14, 0.5, W3.mat.plastic(col.accent, { rough: 0.4 }), [0, 0, 0], mk);
  const gray = box(3.6, 0.012, 1.2, W3.mat.paper('#9a968e'), [EX, TY + 0.174, EZ - 0.48], sh);   // 比强调色的压边条高一点，盖得住它（同高会闪）
  F((t) => {
    const d = t - tW, on = t >= tMk && t < tW + 2.5;
    let mx = xL + (xR - xL) * Math.min(1, Math.max(0, d) / 1.0), z = EZ + 0.48, y = TY + 0.32;
    if (d >= 1.0 && d < 1.5) { mx = xR - (xR - xL) * (d - 1.0) / 0.5; z = EZ - 0.48; y = TY + 0.26; }
    else if (d >= 1.5) { mx = xL + (xR - xL) * Math.min(1, (d - 1.5) / 0.9); z = EZ - 0.48; y = TY + 0.26; }
    mk.visible = on; mk.position.set(mx, y, z);
    const g = xR - mx;
    gray.visible = d >= 0 && d < 2.5 && g > 0.02; gray.scale.x = Math.max(0.001, g / 3.6); gray.position.x = (mx + xR) / 2;
  });
  lab(mk, '<b>写磁头</b>', tMk, tW + 2.25, 0, -62, 'c', 'tag paper');   // 垫一块纸色底：跟着磁头走，压在深色磁道上也看得清
  sfx('error', tW, { g: 0.8 });
  // f18–f19b：激光加热写入点（只画光斑与降温的示意，不标温度）
  const hm = W3.group(w, ee), HP = { p: 0.6 }, tL = T('f18') + 1.4, tS = T('f19') - 0.2, tCool = T('f19b'), tSm = T('f19b', '再小') - 0.2;
  fadeOut(hm, tEC, 0.6, t18 - 0.4, { only: [accMat, inkMat], in: 0.3 });
  P.key(HP, 'p', [[tSm, 0.45, 1.2, 'io']]);
  const harr = [];
  for (let j = -1; j <= 1; j++) for (let i = -4; i <= 3; i++) {
    const a = P.arrow(w, { parent: hm, len: 0.42, r: 0.045, mat: j === 0 ? accMat : inkMat, pos: [EX + (i + 0.5) * HP.p, TY + 0.21, EZ + j * 0.6], rot: [0, 0, -Math.PI / 2] });
    if (j === 0) P.key(a.rotation, 'z', [[tS + 0.3 * i + 1.45, Math.PI / 2, 0.4, 'back']]);
    harr.push({ a, i });
  }
  F(() => { for (const q of harr) q.a.position.x = EX + (q.i + 0.5) * HP.p; });
  const spot = W3.group(w, hm), spotMat = new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false });
  const disc = W3.mesh(w, new THREE.CylinderGeometry(0.3, 0.3, 0.02, 40), spotMat, { parent: spot, pos: [0, 0.015, 0], cast: false, receive: false });
  const beam = W3.beam(w, [-1.1, 2.7, -0.7], [0, 0.02, 0], { color: '#ffb347', r: 0.07, k: 1.2 });
  beam.material.transparent = true; spot.add(beam);
  // 加热的范围：光斑外面一圈暖色，「瞬间加热」时猛地一亮，随后跟着光斑走；走过的那一条写好的磁道留下底色
  const haloMat = new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const halo = W3.mesh(w, new THREE.CircleGeometry(1, 48), haloMat, { parent: spot, pos: [0, 0.006, 0], rot: W3.flat.up, cast: false, receive: false });
  const wrote = box(1, 0.006, 0.56, wash(col.accent, 0.42), [EX, TY + 0.004, EZ], hm);
  F((t) => {
    const f = clamp((t - T('f18', '瞬间')) / 0.2), dn = clamp((t - T('f18', '瞬间') - 0.8) / 0.5), c = clamp((t - tCool) / 0.7);
    haloMat.opacity = (0.8 * f - 0.25 * dn) * (1 - c); halo.visible = haloMat.opacity > 0.004; halo.scale.setScalar(1.75 - 0.75 * dn);
    const L = 4.8 * clamp((t - tS) / 2.4) * lerp(1, HP.p / 0.6, 1), k = clamp((t - tS) / 0.2) * clamp((tEC - t) / 0.4);
    wrote.visible = L > 0.02 && k > 0.004; wrote.scale.x = Math.max(0.001, L); wrote.position.x = EX - 2.4 * HP.p / 0.6 + L / 2; wrote.material.opacity = 0.42 * k;
  });
  const tFlash = T('f18', '瞬间');   // 「瞬间加热」：光斑鼓一下
  F((t) => {
    spot.visible = t >= tL - 0.3;
    spot.position.set(EX - 2.4 + 4.8 * Math.min(1, Math.max(0, (t - tS) / 2.4)), TY, EZ);
    const c = Math.min(1, Math.max(0, (t - tCool) / 0.9)), b = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - tFlash) / 0.8)));
    disc.scale.set(1 + 0.3 * b, 1, 1 + 0.3 * b);
    spotMat.opacity = 0.85 + 0.15 * b - 0.6 * c; beam.material.opacity = 0.8 - 0.65 * c;
  });
  lab([EX, TY, EZ - 2.2], '<b>2024 年初 · 激光加热写入点</b><small>示意</small>', T('f18') + 0.15, T('f19') - 0.1, 0, -70, 'c', 'mid');
  // 这两句写在箭头下面：激光束从左上方斜着扫过来，写在上面会被束线穿过
  lab([EX, TY, EZ + 2.2], '<b>加热的那一刻：矫顽力变小，写得动</b>', T('f19') - 0.05, tCool - 0.05, 0, -70, 'c', 'mid');
  lab([EX, TY, EZ + 2.2], '<b>冷下来：方向稳住，位再小一些</b>', tCool + 0.15, tEC + 0.35, 0, -70, 'c', 'mid');
  sfx('beep', tL); sfx('drive', tSm, { g: 0.6 });

  // ── C2 磁带的账（f20–f24）──
  const lto = W3.props.lto(w, {});
  lto.group.position.set(9.5, 0, 1.5); lto.group.scale.setScalar(0.92);
  P.vis(lto.group, [[tEC, INF]]);
  P.lit(lto.group, [[T('f22', '量产') - 0.2, Tend('f22') - 0.9], [T('f24') + 0.3, T('f24', '耐放') + 0.4]], { k: 0.35 });
  const c2 = W3.group(w), BZ2 = -3.5, BT = 0.2, U2 = 0.5;
  fadeOut(c2, tCF, 0.6, tEC);
  box(3.9, BT, 2.0, W3.mat.paper('#e9e4d8'), [18.85, BT / 2, BZ2], c2);   // 右缘收在刻度左边：刻度的字不骑在台边上
  for (const [v, tx] of [[1e6, '100 万'], [1e8, '1 亿'], [1e10, '100 亿'], [1e12, '1 万亿']]) {
    const y = BT + (Math.log10(v) - 6) * U2;
    box(0.3, 0.02, 0.04, W3.mat.flat(col.ink), [21.0, y, BZ2], c2);
    lab([21.0, y, BZ2], tx, tEC + 1.0, tCF + 0.3, 16, 0, 'l', 'tick');
  }
  lab([21.0, BT, BZ2], '对数刻度', tEC + 1.0, tCF + 0.3, 30, 60, 'l', 'tick');
  const gapY = BT + (Math.log10(8.4e8) - 6) * U2, hddY = BT + 6 * U2;
  [[18.2, gapY, '<b>8.4 亿位/in²</b><small>2015 年 · LTO-6 量产磁带</small>', Tend('f22') - 1.4, 'r', -80, 20],
    [20.2, hddY, '<b>1 万亿位/in²</b><small>2015 年 · 同期硬盘</small>', Tend('f23') - 3.2, 'r', -352, 74]].forEach(([x, hh, tx, t0, al, dx, dy], i) => {
    const g = W3.group(w, c2);
    g.position.set(x, BT, BZ2); g.scale.set(1, 0.001, 1);
    W3.mesh(w, W3.rbox(0.56, hh, 0.56, 0.03, 2), i ? W3.mat.plastic(col.accent, { rough: 0.4 }) : W3.mat.oxide('#5a3826'), { parent: g, pos: [0, hh / 2, 0] });
    P.key(g.scale, 'y', [[t0, 1, 0.8, 'back']]);
    P.vis(g, [[t0, INF]]);
    lab([x, BT + hh, BZ2], tx, t0 + 0.35, tCF + 0.3, dx, dy, al, 'barlab');
    sfx(i ? 'chime' : 'blip', t0);
  });
  const tGap = Tend('f23') - 1.5;
  // 三个数量级：一级一级垒上去
  for (let k = 0; k < 3; k++) {
    const hh = (hddY - gapY) / 3, b = W3.mesh(w, W3.rbox(1.02, hh - 0.05, 0.4, 0.03, 2), W3.mat.plastic('#3a3d42', { rough: 0.55 }), { parent: c2, pos: [19.2, gapY + hh * (k + 0.5), BZ2] });
    W3.pop(b, tGap + k * 0.28, { from: 0.4, d: 0.35 }); P.vis(b, [[tGap + k * 0.28, tCF + 0.6]]);
  }
  tag([19.2, hddY, BZ2], '<b>隔着三个数量级</b>', tGap, tCF + 0.3, -204, -46, 'r');
  const t24 = T('f24') + 0.4;
  lab([9.5, 0.5, 1.5], '<b>LTO 磁带盒</b><small>示意</small>', T('f20') + 0.6, t24 - 0.1, 0, -125, 'c', 'mid');   // 放到磁带盒上方：放在下方会伸进字幕条
  tag([9.5, 0.5, 1.5], '<b>便宜</b>', t24, tCF + 0.3, -40, -215, 'r');
  tag([TX - 2 * TS, 0.75, TZ - 0.5 * TS], '<b>耐放</b>', t24 + 0.4, tCF + 0.3, -30, -190, 'r');
  tag([TX + 0.9, 0.55, TZ + 0.9 * TS], '<b>按顺序存</b>', t24 + 0.8, tCF + 0.3, -60, -130, 'r');
  sfx('drive', tCF + 0.3, { g: 0.7 });
});
