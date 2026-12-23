// 实录回放：直接读 2008 上录下的 APNG 原件（src/media/*.png）。每帧只存改动过的矩形，按顺序叠上去就是那一刻的窗口。
// 画面只由 t 决定：先把 t 换算成录像里的毫秒，再算出该叠到第几帧。
const CRC = (() => { const a = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; a[n] = c >>> 0; } return a; })();
const REEL_CACHE = {};
function loadReel(name) {
  return REEL_CACHE[name] || (REEL_CACHE[name] = (async () => {
    const b = new Uint8Array(await (await fetch(`media/${name}.png`)).arrayBuffer()), v = new DataView(b.buffer);
    const chunk = (type, data) => {
      const o = new Uint8Array(12 + data.length), d = new DataView(o.buffer);
      d.setUint32(0, data.length); for (let i = 0; i < 4; i++) o[4 + i] = type.charCodeAt(i); o.set(data, 8);
      let c = 0xffffffff; for (let i = 4; i < 8 + data.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8);
      d.setUint32(8 + data.length, (c ^ 0xffffffff) >>> 0); return o;
    };
    let head = null, cur = null; const frames = [], extra = [];
    for (let i = 8; i < b.length;) {
      const n = v.getUint32(i), type = String.fromCharCode(...b.subarray(i + 4, i + 8)), at = i + 8; i += 12 + n;
      if (type === 'IHDR') head = b.slice(at, at + n);
      if (type === 'PLTE' || type === 'tRNS') extra.push(chunk(type, b.subarray(at, at + n)));   // 索引色的图要带上调色板
      if (type === 'fcTL') frames.push(cur = { w: v.getUint32(at + 4), h: v.getUint32(at + 8), x: v.getUint32(at + 12), y: v.getUint32(at + 16), ms: 1000 * v.getUint16(at + 20) / (v.getUint16(at + 22) || 100), over: b[at + 25] === 1, data: [] });
      if (type === 'IDAT') { if (!cur) { const d = new DataView(head.buffer); frames.push(cur = { w: d.getUint32(0), h: d.getUint32(4), x: 0, y: 0, ms: 0, data: [] }); } cur.data.push(b.subarray(at, at + n)); }
      if (type === 'fdAT') cur.data.push(b.subarray(at + 4, at + n));
    }
    let ms = 0;
    for (const f of frames) {
      const ih = head.slice(), d = new DataView(ih.buffer); d.setUint32(0, f.w); d.setUint32(4, f.h);
      f.pic = await createImageBitmap(new Blob([b.subarray(0, 8), chunk('IHDR', ih), ...extra, ...f.data.map((x) => chunk('IDAT', x)), chunk('IEND', new Uint8Array(0))], { type: 'image/png' }));
      f.at = ms; ms += f.ms; f.data = null;
    }
    return { w: frames[0].w, h: frames[0].h, frames, ms };
  })());
}
// 在舞台上放一扇录下来的窗口。x、y 为左上角，z 为放大倍数（取整数，字才不糊），crop = [sx, sy, sw, sh] 只取窗口的一块
// play([[t, ms], …])：时刻 t 播到录像的第 ms 毫秒，两点之间匀速；第一点之前停在第一点，最后一点之后停在最后一点
function footage(parent, name, x, y, o = {}) {
  const z = o.z || 2, [w0, h0] = o.size || [912, 464], crop = o.crop || [0, 0, w0, h0];
  const el = h('div', 'reel', parent); px(el, x, y, crop[2] * z, crop[3] * z);
  const inn = h('div', 'reel-in', el), cv = h('canvas', '', inn); cv.width = w0; cv.height = h0;
  css(cv, { left: -crop[0] * z + 'px', top: -crop[1] * z + 'px', width: w0 * z + 'px', height: h0 * z + 'px' });
  const g = cv.getContext('2d');
  let R = null, last = -1, keys = [[0, 0]];
  (window.PENDING = window.PENDING || []).push(loadReel(name).then((r) => { R = r; }));
  const at = (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const [a, p] = keys[i - 1], [b, q] = keys[i]; return p + (q - p) * (t - a) / (b - a); }
    return keys[keys.length - 1][1];
  };
  F((t) => {
    if (!R) return;
    const ms = at(t); let n = 0; while (n + 1 < R.frames.length && R.frames[n + 1].at <= ms) n++;
    if (n === last) return;
    if (n < last) last = -1;
    for (let i = last + 1; i <= n; i++) { const f = R.frames[i]; if (!f.over) g.clearRect(f.x, f.y, f.w, f.h); g.drawImage(f.pic, f.x, f.y); }
    last = n;
  });
  // 圈线亮起时，窗口的其余部分压暗，只留圈里是亮的；同时有两个圈就留两个口。暗的程度与各口的开合都由 t 算出
  const holes = []; let dim = null;
  const dimmer = () => {
    const W = w0 * z, H = h0 * z, id = 'dim-' + (footage.n = (footage.n || 0) + 1);
    const s = svg('svg', { class: 'spot', viewBox: `0 0 ${W} ${H}`, width: W, height: H }); inn.insertBefore(s, cv.nextSibling); css(s, { left: -crop[0] * z + 'px', top: -crop[1] * z + 'px' });
    const m = svg('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, s); svg('rect', { width: W, height: H, fill: '#fff' }, m);
    const r = svg('rect', { width: W, height: H, fill: '#10202e', mask: `url(#${id})` }, s);
    // 前后相接的圈合成一段：换圈时窗口一直暗着，只换亮口，不闪一下
    let runs = null; const join = () => { const out = []; for (const o of [...holes].sort((a, b) => a.t0 - b.t0)) { const l = out[out.length - 1]; if (l && o.t0 < l[1] + 0.6) l[1] = Math.max(l[1], o.t1); else out.push([o.t0, o.t1]); } return out; };
    F((t) => {
      runs = runs || join(); let top = 0; for (const [a, b] of runs) top = Math.max(top, clamp((t - a) / 0.3) * (1 - clamp((t - b) / 0.25)));
      for (const o of holes) o.a = clamp((t - o.t0) / 0.3) * (1 - clamp((t - o.t1) / 0.25));
      s.style.visibility = top > 0.001 ? 'visible' : 'hidden'; r.setAttribute('fill-opacity', (0.3 * top).toFixed(3));
      for (const o of holes) o.e.setAttribute('fill-opacity', top > 0.001 ? Math.min(1, o.a / top).toFixed(3) : 0);
    });
    return m;
  };
  const me = {
    el, inn, z, x, y, crop,
    // 在窗口里上下移动取景（窗口像素）：t 起，用 d 秒移到 dy
    pan(t, dy, d = 0.9) { tl.fromTo(inn, { y: me._dy || 0 }, { y: -dy * z, duration: d, ease: 'power3.inOut', immediateRender: false }, t); me._dy = -dy * z; return me; },
    play(k) { keys = k; return me; },
    pt: (sx, sy) => [x + (sx - crop[0]) * z, y + (sy - crop[1]) * z],
    // 圈出窗口里的一块（窗口自己的像素坐标），t0 出现、t1 收走
    ring(sx, sy, sw, sh, t0, t1, c) {
      const b = h('div', 'ring', inn); b.dataset.name = '圈线'; px(b, (sx - crop[0]) * z - 6, (sy - crop[1]) * z - 6, sw * z + 12, sh * z + 12); if (c) b.style.borderColor = c;
      tl.fromTo(b, { autoAlpha: 0, scale: 1.05 }, { autoAlpha: 1, scale: 1, duration: 0.28, ease: 'power2.out', immediateRender: true }, t0);
      if (t1) tl.to(b, { autoAlpha: 0, duration: 0.22 }, t1);
      dim = dim || dimmer(); holes.push({ t0, t1: t1 || 1e9, e: svg('rect', { x: sx * z - 2, y: sy * z - 2, width: sw * z + 4, height: sh * z + 4, fill: '#000' }, dim) });
      return b;
    },
    // 整扇窗压暗，不留亮口：讲的是叠在它上面的另一扇
    shade(t0, t1) { dim = dim || dimmer(); holes.push({ t0, t1, e: svg('rect', { width: 0, height: 0 }, dim) }); return me; },
    // 其余部分压暗，只留一块
    spot(sx, sy, sw, sh, t0, t1) {
      const W = crop[2] * z, H = crop[3] * z, X = (sx - crop[0]) * z, Y = (sy - crop[1]) * z, s = svg('svg', { class: 'spot', viewBox: `0 0 ${W} ${H}`, width: W, height: H }, el);
      svg('path', { d: `M0 0H${W}V${H}H0ZM${X} ${Y}V${Y + sh * z}H${X + sw * z}V${Y}Z`, fill: '#10202e', 'fill-opacity': 0.62, 'fill-rule': 'evenodd' }, s);
      tl.fromTo(s, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none', immediateRender: true }, t0);
      if (t1) tl.to(s, { autoAlpha: 0, duration: 0.3, ease: 'none' }, t1);
      return s;
    },
  };
  return me;
}
// 放大镜：把窗口里的一块按 z 倍再放一次，压在窗口上面。crop 是窗口自己的像素坐标，ms 是录像里的时刻
function magnify(parent, name, size, crop, z, x, y, t0, t1, ms) {
  const m = footage(parent, name, x, y, { z, size, crop }); m.play([[0, ms]]); m.el.classList.add('lens'); winOpen(m.el, t0); winClose(m.el, t1); return m;
}
// 窗口的开、关、收进任务栏
function winOpen(e, t, o = {}) { sfx('pop', t, { g: 0.5 }); tl.fromTo(e, { autoAlpha: 0, scale: o.from || 0.93 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'power3.out', immediateRender: true }, t); return e; }
function winClose(e, t) { tl.to(e, { autoAlpha: 0, scale: 0.94, duration: 0.24, ease: 'power2.in' }, t); return e; }
function winDrop(e, t) { sfx('whoosh', t, { g: 0.4 }); tl.to(e, { y: 420, scale: 0.12, autoAlpha: 0, duration: 0.42, ease: 'power3.in' }, t); return e; }
// 鼠标指针：私有桌面不画指针，这里补上。go(t, x, y, d) 到达时刻为 t；click(t) 单击，dbl(t) 双击
function pointer(parent, x, y, t0) {
  const e = h('div', 'ptr', parent, '<svg width="44" height="66" viewBox="0 0 22 33"><path d="M1 1V25L7 19.5L11 29L15 27.3L11 18H19Z" fill="#fff" stroke="#10202e" stroke-width="1.6" stroke-linejoin="round"/></svg>');
  let cx = x, cy = y; px(e, 0, 0); tl.set(e, { x, y }, 0);
  tl.fromTo(e, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, immediateRender: true }, t0);
  const me = {
    el: e,
    go(t, nx, ny, d = 0.6) { tl.fromTo(e, { x: cx, y: cy }, { x: nx, y: ny, duration: d, ease: 'power2.inOut', immediateRender: false }, t - d); cx = nx; cy = ny; return me; },
    click(t) {
      sfx('tick', t, { g: 0.9 });
      const r = h('div', 'clk', parent); px(r, cx - 26, cy - 26);
      tl.fromTo(r, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 0.7, duration: 0.08, immediateRender: true }, t); tl.to(r, { autoAlpha: 0, scale: 1.25, duration: 0.3, ease: 'power2.out' }, t + 0.08);
      return me;
    },
    dbl(t) { return me.click(t).click(t + 0.2); },
    off(t) { tl.to(e, { autoAlpha: 0, duration: 0.2 }, t); return me; },
  };
  return me;
}
