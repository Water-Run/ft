// 系列共用的比较图：容量随年份的「柱台」。横轴是年份，柱高取 log10(字节)，三集的位置、刻度与配色一致
// （系列说明的「比较图」）。数据由各集自己的 FACTS 提供：bytes 用十进制字节（1 KB = 1000 B）。
(function () {
  const W3 = window.W3;
  const TICKS = [[1e3, '1 KB'], [1e6, '1 MB'], [1e9, '1 GB'], [1e12, '1 TB'], [1e15, '1 PB']];
  // o.pos 台面中心 [x, y, z]；o.span 台面宽；o.y0 / o.y1 年份范围；o.unit 每个数量级的柱高；o.top 最高刻度（字节）；
  // o.t0 坐标出现的时刻；o.bars: [{ year, bytes, label, color, t, dz }]，t 是这根柱子立起来的时刻，dz 是前后错位
  W3.scale = function (w, o) {
    const THREE = W3.THREE, g = W3.group(w), P = o.pos || [0, 0, 0];
    const span = o.span || 12, y0 = o.y0 || 1950, y1 = o.y1 || 2030, unit = o.unit || 0.4, top = o.top || 1e12, t0 = o.t0 != null ? o.t0 : 0;
    const xOf = (year) => ((year - y0) / (y1 - y0) - 0.5) * span;
    const hOf = (bytes) => Math.max(0.05, Math.log10(bytes / 1e3) * unit);
    g.position.set(P[0], P[1], P[2]);
    W3.vis(g, t0);
    W3.mesh(w, W3.rbox(span + 0.5, 0.1, 2.2, 0.04, 2), W3.mat.paper(o.base || '#dcd8cf'), { parent: g, pos: [0, -0.05, 0] });
    for (let y = Math.ceil(y0 / 10) * 10; y <= y1; y += 10) {
      const major = y % 50 === 0 || (y1 - y0) <= 50 && y % 10 === 0;
      W3.mesh(w, new THREE.BoxGeometry(major ? 0.03 : 0.016, 0.012, major ? 2.2 : 0.5), W3.mat.flat(W3.opts.ink), { parent: g, pos: [xOf(y), 0.007, major ? 0 : 0.85], cast: false, receive: false });
      if (major) W3.label(w, { at: [P[0] + xOf(y), P[1], P[2] + 1.1], html: String(y), cls: 'tick', dy: 30, align: 'c', t0 });
    }
    for (const [b, name] of TICKS) {
      if (b > top * 1.0001) continue;
      const h = hOf(b);
      W3.mesh(w, new THREE.BoxGeometry(span, 0.014, 0.014), W3.mat.flat(W3.opts.dim), { parent: g, pos: [0, h, -1.0], cast: false, receive: false });
      W3.label(w, { at: [P[0] - span / 2, P[1] + h, P[2] - 1.0], html: name, cls: 'tick', dx: -18, dy: 0, align: 'r', t0 });
    }
    for (const b of o.bars || []) {
      const h = hOf(b.bytes), geo = W3.rbox(0.36, h, 0.36, 0.03, 1);
      geo.translate(0, h / 2, 0);
      const bar = W3.mesh(w, geo, W3.mat.plastic(b.color || W3.opts.accent, { rough: 0.5, clearcoat: 0.3 }), { parent: g, pos: [xOf(b.year), 0, b.dz || 0] });
      W3.vis(bar, b.t); W3.pop(bar, b.t, { from: 0.05 });
      if (b.label) W3.label(w, { at: bar, dx: b.dx || 0, dy: b.dy != null ? b.dy : -34, align: b.align || 'c', html: b.label, cls: 'barlab', t0: b.t + 0.25 });
    }
    return { group: g, xOf, hOf };
  };
})();
