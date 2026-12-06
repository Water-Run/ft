// 系列共用的比较图：容量随年份的「柱台」。横轴是年份，柱高取 log10(字节)，三集的位置、刻度与配色一致
// （系列说明的「比较图」）。数据由各集自己的 FACTS 提供：bytes 用十进制字节（1 KB = 1000 B）。
//
// 用法：const w = W3.stage(…);  W3.cam(w, t0, { pos, look, fov }, []);      // 先定镜头：柱顶标签按它的起始姿态避让
//       W3.scale(w, { pos, span, y0, y1, unit, top, t0, keepOut, bars: [{ year, bytes, label, fam, color, t, dz, dx, dy }] });
//   pos 台面中心；span 台面宽；y0 / y1 年份范围；unit 每个数量级的柱高；top 最高刻度（字节）；t0 坐标出现的时刻；
//   keepOut 标签不许压的屏幕矩形 [[x, y, w, h], …]（标题、字幕…）；bars 里：
//   label 柱顶标签的 HTML（容量 + <small>名称</small>）；fam 介质族（mag / opt / fla），决定颜色并进图例；
//   t 这根柱子立起来的时刻；dz 前后错位（不写则自动：互相重叠的柱子里矮的站前排）；
//   dx / dy 手工指定标签中心相对柱顶的屏幕偏移（写了就不参与避让）。
(function () {
  const W3 = window.W3;
  // 纵轴：1 KB 到 1 PB 每个数量级一条线，每条线都写字（像一把尺子）；o.top 以上的线不画
  const TICKS = [];
  for (let e = 3; e <= 15; e++) TICKS.push([Math.pow(10, e), (e % 3 === 0 ? '1 ' : e % 3 === 1 ? '10 ' : '100 ') + 'KMGTP'[Math.floor((e - 3) / 3)] + 'B']);
  // 介质族配色：三集里同一种介质是同一种颜色。磁 = 当前视觉方向的强调色，光 = 冷色，闪 = 金色；
  // 亮底上用深一档的，暗底上用亮一档的——色相三集不变，只随视觉方向换明暗。
  const FAM = {
    a: { mag: '#c2410c', opt: '#1f6fb5', fla: '#b58a00' },
    b: { mag: '#ff7a2e', opt: '#4da3e6', fla: '#e6b93f' },
    c: { mag: '#ff8a3d', opt: '#6db4f2', fla: '#eec55a' },
  };
  const FAM_NAME = { mag: '磁', opt: '光', fla: '闪' };
  const BASE = { a: '#dcd8cf', b: '#3a3d45', c: '#dfe6f0' };   // 柱台底板的颜色：跟着视觉方向的底色走
  const BW = 0.3, BD = 0.36;                          // 柱子的宽与深
  const LANE = [0.42, 0, -0.42, -0.84];               // 前后错位：从前排到后排
  const GAP = 20;                                     // 标签底边离柱顶的最小距离（屏幕像素）：留出后排柱子的水平引线从下面走的空当
  const FRAME = [24, 1896, 24, 1056];                 // 标签不许出的画面范围

  // 镜头起始姿态下的一台投影相机：只用来算屏幕位置，不进场景
  function startCam(w) {
    if (!w.cam) return null;
    const THREE = W3.THREE, s = w.cam.start, c = new THREE.PerspectiveCamera(s.fov, 16 / 9, 0.1, 500);
    c.position.set(s.pos[0], s.pos[1], s.pos[2]); c.lookAt(s.look[0], s.look[1], s.look[2]); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    return c;
  }
  function projector(cam) {
    const v = new W3.THREE.Vector3();
    return (x, y, z) => { v.set(x, y, z).project(cam); return { x: (v.x * 0.5 + 0.5) * 1920, y: (0.5 - v.y * 0.5) * 1080 }; };
  }
  // 柱子站到前后另一排时，透视会让它在画面上偏离自己的年份：按镜头的起始姿态把它挪回去，柱脚仍落在台面上
  function laneShift(cam, P, x, dz) {
    if (!cam || !dz) return 0;
    const C = cam.position, e = cam.matrixWorld.elements, rx = e[0], ry = e[1], rz = e[2], fx = -e[8], fy = -e[9], fz = -e[10];
    const X0 = P[0] + x, y0 = P[1] - C.y, z0 = P[2] - C.z, z1 = z0 + dz;
    const s0 = (X0 * rx + y0 * ry + z0 * rz) / (X0 * fx + y0 * fy + z0 * fz);          // (x, 0, 0) 在画面上的横向位置（相对画面中心）
    return (s0 * (y0 * fy + z1 * fz) - (y0 * ry + z1 * rz)) / (rx - s0 * fx) - X0;       // (x + shift, 0, dz) 的横向位置与之相同
  }
  // 同一年或相邻年的柱子会叠在一起：互相重叠的柱子按容量从小到大排，矮的站前排、高的站后排，每根柱子的上半截都露得出来。
  // 数据行写了 dz 就按它来。
  function lanes(bars, xOf) {
    const n = bars.length, lane = new Array(n).fill(-1), dz = new Array(n).fill(0);
    const near = (i, j) => Math.abs(xOf(bars[i].year) - xOf(bars[j].year)) < BW;
    const order = bars.map((b, i) => i).sort((p, q) => bars[p].bytes - bars[q].bytes || bars[p].year - bars[q].year || p - q);
    for (const i of order) {
      if (bars[i].dz != null) { dz[i] = bars[i].dz; lane[i] = Math.max(0, LANE.indexOf(bars[i].dz)); continue; }
      let r = 0;
      for (const j of order) if (j !== i && lane[j] >= 0 && near(i, j)) r = Math.max(r, lane[j] + 1);
      lane[i] = r % LANE.length; dz[i] = LANE[lane[i]];
    }
    return dz;
  }
  const hit = (a, b, pad) => a.x0 < b.x1 + pad && a.x1 > b.x0 - pad && a.y0 < b.y1 + pad && a.y1 > b.y0 - pad;
  // 线段 p→q 是否穿过矩形 r（Liang–Barsky 裁剪）
  function segRect(px, py, qx, qy, r, pad) {
    let t0 = 0, t1 = 1;
    const dx = qx - px, dy = qy - py, P = [-dx, dx, -dy, dy], Q = [px - (r.x0 - pad), r.x1 + pad - px, py - (r.y0 - pad), r.y1 + pad - py];
    for (let i = 0; i < 4; i++) {
      if (P[i] === 0) { if (Q[i] < 0) return false; continue; }
      const t = Q[i] / P[i];
      if (P[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return t0 <= t1;
  }
  // 两条线段是否相交
  function segSeg(a, b) {
    const o = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    return o(b[0], b[1], b[2], b[3], a[0], a[1]) * o(b[0], b[1], b[2], b[3], a[2], a[3]) < 0 && o(a[0], a[1], a[2], a[3], b[0], b[1]) * o(a[0], a[1], a[2], a[3], b[2], b[3]) < 0;
  }
  // 柱顶标签的自动避让：量出每个标签的宽高，为每个标签列出候选位置，再整体挑一组互不遮挡的。候选有三种摆法：
  //   一、柱顶上方：正上方、左右错开、抬高——引线从柱顶连到标签底边，紧贴正上方的不用引线；
  //   二、柱子两侧：标签与柱顶齐平或上下错开——引线从柱顶连到标签侧边；
  //   三、折线：引线先竖直向上、再水平连到标签侧边（给一排高矮不一的柱子留出互不交叉的走线高度）。
  // 规则：标签不压别的标签、不压柱子、不出画、不压标题与刻度；引线不穿别的标签，也不穿站得比它更靠前的柱子；
  // 引线从后排柱子的面前经过代价很高，只在没有别的办法时才那样摆。
  function placeLabels(w, items, blockers) {
    const BIG = 1e6, free = items.filter((it) => !it.manual), fixed = items.filter((it) => it.manual);
    for (const it of fixed) {
      const lw = it.L.inner.offsetWidth, lh = it.L.inner.offsetHeight;
      it.L.dx = it.manual.dx; it.L.dy = it.manual.dy;
      it.rc = { x0: it.ax + it.manual.dx - lw / 2, y0: it.ay + it.manual.dy - lh / 2, x1: it.ax + it.manual.dx + lw / 2, y1: it.ay + it.manual.dy + lh / 2 };
    }
    const statics = blockers.concat(fixed.map((it) => it.rc));
    const ok = (rc) => rc.x0 >= FRAME[0] && rc.x1 <= FRAME[1] && rc.y0 >= FRAME[2] && rc.y1 <= FRAME[3]
      && !statics.some((o) => hit(rc, o, o.pad != null ? o.pad : 5)) && !items.some((o) => hit(rc, o.box, 3));
    for (const it of free) {
      const lw = it.L.inner.offsetWidth, lh = it.L.inner.offsetHeight, c = [];
      it.cands = c;
      if (!(lw > 0 && lh > 0)) { console.warn('W3.scale：量不到标签的尺寸（场景根节点是否被 display:none 藏起来了？）'); continue; }
      const ax = it.ax, ay = it.ay - 3, hw = (it.box.x1 - it.box.x0) / 2;
      const add = (cx, cy, segs, cost) => {
        const rc = { x0: cx - lw / 2, y0: cy - lh / 2, x1: cx + lw / 2, y1: cy + lh / 2 };
        if (!ok(rc)) return;
        let v = cost + segs.reduce((a, s) => a + Math.hypot(s[2] - s[0], s[3] - s[1]), 0) * 0.35;
        for (const o of items) if (o !== it && rc.x0 < o.box.x1 + 4 && rc.x1 > o.box.x0 - 4 && rc.y1 <= o.box.y0 + 2) v += 250;   // 悬在别的柱子正上方：容易看错是谁的
        c.push({ dx: cx - it.ax, dy: cy - it.ay, cx, cy, segs, cost: v, rc });
      };
      for (let r = 0; r <= 336; r += 16) for (let s = -434; s <= 434; s += 14) {                      // 一、柱顶上方
        const cx = ax + s, by = ay + 3 - GAP - r, straight = Math.abs(s) <= lw / 2 - 14;
        const ex = straight ? ax : Math.max(cx - lw / 2 + 14, Math.min(cx + lw / 2 - 14, ax)), ey = by + 4;
        add(cx, by - lh / 2, r === 0 && straight && Math.abs(s) <= 8 ? [] : [[ax, ay, ex, ey]], Math.abs(s) + r * 1.4);
      }
      for (const side of [-1, 1]) for (let g = 10; g <= 94; g += 14) {
        const cx = ax + side * (hw + g + lw / 2), ex = ax + side * (hw + g - 4);
        for (let v = -lh; v <= lh; v += 14) {                                                       // 二、柱子两侧
          const cy = ay + v, ey = Math.max(cy - lh / 2 + 10, Math.min(cy + lh / 2 - 10, ay));
          add(cx, cy, [[ax, ay, ex, ey]], g + Math.abs(v) + 20);
        }
        for (let e = 16; e <= 112; e += 16) add(cx, ay - e, [[ax, ay, ax, ay - e], [ax, ay - e, ex, ay - e]], g + e * 1.2 + 20);   // 三、折线
      }
    }
    // 一个标签选某个候选位置时的代价：位置本身，加上它与别的标签、柱子的冲突
    const local = (i, c, sel) => {
      let v = c.cost;
      const it = free[i];
      for (const o of items) {
        if (o === it || !c.segs.some((s) => segRect(s[0], s[1], s[2], s[3], o.box, -3))) continue;
        v += o.dz >= it.dz ? BIG : 500;
      }
      const cross = (segs, rc) => segs.some((s) => segRect(s[0], s[1], s[2], s[3], rc, 2));
      for (const f of fixed) if (cross(c.segs, f.rc)) v += BIG;
      for (let j = 0; j < free.length; j++) {
        const o = free[j].cands[sel[j]];
        if (j === i || !o) continue;
        if (hit(c.rc, o.rc, 5)) v += BIG;
        if (cross(c.segs, o.rc) || cross(o.segs, c.rc)) v += BIG;
        if (c.segs.some((a) => o.segs.some((b) => segSeg(a, b)))) v += 300;
      }
      return v;
    };
    // 坐标下降：先各取代价最小的位置，再逐个标签换成让整体最好的位置，直到不再变化
    const pick = (i, sel) => { let b = -1, bv = Infinity; free[i].cands.forEach((c, k) => { const v = local(i, c, sel); if (v < bv) { bv = v; b = k; } }); return b; };
    const sel = free.map((it, i) => pick(i, []));
    const descend = () => {
      for (let sweep = 0; sweep < 40; sweep++) {
        let moved = false;
        for (let i = 0; i < free.length; i++) { const k = pick(i, sel); if (k !== sel[i]) { sel[i] = k; moved = true; } }
        if (!moved) break;
      }
    };
    descend();
    // 成对调整：单个标签怎么换都被另一个标签挡住时，两个一起换（各取代价最小的 120 个候选两两搭配），换完再逐个收敛
    const top = free.map((it) => it.cands.map((c, k) => [c.cost, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, 120).map((x) => x[1]));
    const pairCost = (i, a, j, b) => { const t = sel.slice(); t[i] = a; t[j] = b; return local(i, free[i].cands[a], t) + local(j, free[j].cands[b], t); };
    for (let pass = 0; pass < 12; pass++) {
      let moved = false;
      for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
        let best = pairCost(i, sel[i], j, sel[j]), ba = -1, bb = -1;
        for (const a of top[i]) for (const b of top[j]) { const v = pairCost(i, a, j, b); if (v < best - 1e-9) { best = v; ba = a; bb = b; } }
        if (ba >= 0) { sel[i] = ba; sel[j] = bb; moved = true; }
      }
      descend();
      if (!moved) break;
    }
    let bad = 0;
    free.forEach((it, i) => {
      const c = it.cands[sel[i]];
      if (!c) { it.L.dy = -GAP - 20; bad++; return; }
      it.L.dx = c.dx; it.L.dy = c.dy; it.rc = c.rc;
      if (c.segs.length === 1) W3.leader(w, { at: it.top, to: it.L, dx: c.segs[0][2] - c.cx, dy: c.segs[0][3] - c.cy, t0: it.t + 0.3, r: 4 });
      else if (c.segs.length === 2) {
        const [a, b] = c.segs, e = it.ay - 3 - a[3];
        W3.leader(w, { at: it.top, to: it.L, dx: a[2] - c.cx, dy: a[3] - c.cy, t0: it.t + 0.3, d: 0.2, r: 4 });
        W3.leader(w, { at: () => [it.wx, it.wy + e / it.ppu, it.wz], to: it.L, dx: b[2] - c.cx, dy: b[3] - c.cy, t0: it.t + 0.5, d: 0.3, r: 0.001 });
      }
      if (local(i, c, sel) >= BIG) bad++;
    });
    if (bad) console.warn('W3.scale：有 ' + bad + ' 个柱顶标签找不到不遮挡的位置');
  }

  W3.scale = function (w, o) {
    const THREE = W3.THREE, g = W3.group(w), P = o.pos || [0, 0, 0], fam = W3.scale.fam();
    const span = o.span || 12, y0 = o.y0 || 1950, y1 = o.y1 || 2030, unit = o.unit || 0.4, top = o.top || 1e12, t0 = o.t0 != null ? o.t0 : 0;
    const xOf = (year) => ((year - y0) / (y1 - y0) - 0.5) * span;
    const hOf = (bytes) => Math.max(0.05, Math.log10(bytes / 1e3) * unit);
    const cam = startCam(w), proj = cam ? projector(cam) : null;
    if (!cam) console.warn('W3.scale：先调用 W3.cam 再摆柱子，柱顶标签才能避让');
    g.position.set(P[0], P[1], P[2]);
    W3.vis(g, t0);
    W3.mesh(w, W3.rbox(span + 0.5, 0.1, 2.2, 0.04, 2), W3.mat.paper(o.base || BASE[(W3.look && W3.look().id) || 'a']), { parent: g, pos: [0, -0.05, 0] });
    // 标签占位：年份、容量刻度与调用方给的不许压的区域
    const blockers = (o.keepOut || []).map((k) => ({ x0: k[0], y0: k[1], x1: k[0] + k[2], y1: k[1] + k[3], pad: 0 }));
    const block = (L, x, y, z, dx, dy, align) => {
      if (!proj) return;
      const p = proj(x, y, z), lw = L.inner.offsetWidth, lh = L.inner.offsetHeight, cx = p.x + dx + (align === 'r' ? -lw / 2 : align === 'l' ? lw / 2 : 0);
      blockers.push({ x0: cx - lw / 2, y0: p.y + dy - lh / 2, x1: cx + lw / 2, y1: p.y + dy + lh / 2, pad: 4 });
    };
    // 横轴：每十年一条线，逢五十年的线粗一点；年份写在台面前沿
    for (let y = Math.ceil(y0 / 10) * 10; y <= y1; y += 10) {
      const major = y % 50 === 0;
      W3.mesh(w, new THREE.BoxGeometry(major ? 0.03 : 0.016, 0.012, 2.2), W3.mat.flat(W3.opts.ink), { parent: g, pos: [xOf(y), 0.007, 0], cast: false, receive: false });
      const L = W3.label(w, { at: [P[0] + xOf(y), P[1], P[2] + 1.1], html: String(y), cls: 'tick' + (major ? ' major' : ''), dy: 30, align: 'c', t0 });
      block(L, P[0] + xOf(y), P[1], P[2] + 1.1, 0, 30, 'c');
    }
    // 纵轴：容量刻度线在台面后沿，刻度写在左端
    for (const [b, name] of TICKS) {
      if (b > top * 1.0001) continue;
      const h = hOf(b), major = Math.log10(b) % 3 === 0;
      W3.mesh(w, new THREE.BoxGeometry(span, major ? 0.02 : 0.012, 0.012), W3.mat.flat(W3.opts.dim), { parent: g, pos: [0, h, -1.0], cast: false, receive: false });
      const L = W3.label(w, { at: [P[0] - span / 2, P[1] + h, P[2] - 1.0], html: name, cls: 'tick', dx: -30, dy: 0, align: 'r', t0 });
      block(L, P[0] - span / 2, P[1] + h, P[2] - 1.0, -30, 0, 'r');
    }
    // 柱子与柱顶标签
    const bars = o.bars || [], dz = lanes(bars, xOf), items = [];
    bars.forEach((b, i) => {
      const h = hOf(b.bytes), x0 = xOf(b.year), x = x0 + laneShift(cam, P, x0, dz[i]), z = dz[i];
      const geo = W3.rbox(BW, h, BD, 0.03, 1);
      geo.translate(0, h / 2, 0);
      const bar = W3.mesh(w, geo, W3.mat.plastic(b.color || fam[b.fam] || W3.opts.accent, { rough: 0.5, clearcoat: 0.3 }), { parent: g, pos: [x, 0, z] });
      bar.name = 'bar';
      W3.vis(bar, b.t); W3.pop(bar, b.t, { from: 0.05 });
      if (!b.label) return;
      const top = W3.anchor(bar, [0, h, 0]);
      const L = W3.label(w, { at: top, html: b.label, cls: 'barlab', align: 'c', t0: b.t + 0.25 });
      const it = { L, top, t: b.t, dz: z, manual: b.dx != null || b.dy != null ? { dx: b.dx || 0, dy: b.dy || 0 } : null, ax: 0, ay: 0, box: null };
      if (proj) {
        const X = P[0] + x, Y = P[1], Z = P[2] + z, c = [];
        for (const sx of [-1, 1]) for (const sy of [0, 1]) for (const sz of [-1, 1]) c.push(proj(X + sx * BW / 2, Y + sy * h, Z + sz * BD / 2));
        it.box = { x0: Math.min(...c.map((p) => p.x)), y0: Math.min(...c.map((p) => p.y)), x1: Math.max(...c.map((p) => p.x)), y1: Math.max(...c.map((p) => p.y)) };
        const a = proj(X, Y + h, Z); it.ax = a.x; it.ay = a.y;
        it.wx = X; it.wy = Y + h; it.wz = Z; it.ppu = Math.abs(proj(X, Y + h + 0.5, Z).y - a.y) / 0.5;
      }
      items.push(it);
    });
    // 图例：图里有两种以上介质时，在右上角列出哪种颜色是哪种介质
    const used = [...new Set(bars.map((b) => b.fam).filter((k) => FAM_NAME[k]))];
    if (o.legend !== false && used.length > 1) {
      const inset = o.legendInset != null ? o.legendInset : 120, topY = o.legendTop != null ? o.legendTop : 100;
      const lg = h('div', 'abs scale-legend', w.root, used.map((k) => '<span><i style="background:' + fam[k] + '"></i>' + FAM_NAME[k] + '</span>').join(''));
      lg.style.right = inset + 'px'; lg.style.top = topY + 'px';
      blockers.push({ x0: 1920 - inset - lg.offsetWidth, y0: topY, x1: 1920 - inset, y1: topY + lg.offsetHeight, pad: 8 });
    }
    if (proj) placeLabels(w, items, blockers);
    return { group: g, xOf, hOf, items };
  };
  W3.scale.fam = function (id) { return FAM[id || (W3.look && W3.look().id) || 'a']; };
  W3.scale.famName = (k) => FAM_NAME[k] || k;
})();
