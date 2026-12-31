// DSHU for Android 的墨滴鲸鱼：由 apps/android/app/src/main/java/com/dshuai/InkMotion.kt 与 InkProgressView.kt（2026.12.31.0，GPL-3.0-only）逐式移植。
// 几何、常量、颜色与原文件一致；原视图读系统时钟，这里由调用方给出已过毫秒数，所以同一时刻总是同一幅画。
// INK.paint(ctx, { w, h, den, dark, paper, frac, ms, seed })：w、h 为视图的 dp 尺寸，den 为每 dp 像素数；frac 为 0–1，null 表示不定进度
(function () {
  const PI = Math.PI, ATTACK_LANES = 16, REVEAL_MS = 680, STAIN = 72, TILE_RADIUS_RATIO = 224 / 480;
  const GESTURE = [2.99, 2.28, 5.46, 7.48], SLOTS = [0, 8, 4, 12, 2, 10, 6, 14, 1, 9, 5, 13, 3, 11, 7, 15];
  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = (x, s, e) => { if (s !== undefined) x = (x - s) / (e - s); const c = lim(x); return c * c * (3 - 2 * c); };
  const pulse = (t, s, p, e) => ease(t, s, p) - ease(t, p, e);
  const sample = (key) => { let k = key >>> 0; k = (k ^ (k >>> 16)) >>> 0; k = Math.imul(k, 0x7feb352d) >>> 0; k = (k ^ (k >>> 15)) >>> 0; k = Math.imul(k, 0x846ca68b) >>> 0; k = (k ^ (k >>> 16)) >>> 0; return k / 4294967296; };
  const D = "M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018ZM11.1749 14.4736C9.15936 12.889 8.18184 12.3675 7.77832 12.39C7.40081 12.4125 7.46881 12.8445 7.55182 13.126C7.63882 13.404 7.75182 13.5955 7.91033 13.8396C8.01983 14.0011 8.09533 14.2411 7.80083 14.4216C7.15181 14.8231 6.02327 14.2866 5.97027 14.2601C4.65673 13.4865 3.5587 12.4655 2.78467 11.069C2.03715 9.72493 1.60314 8.28289 1.53164 6.74384C1.51264 6.37233 1.62214 6.24082 1.99215 6.17332C2.47916 6.08332 2.98118 6.06432 3.46769 6.13582C5.52476 6.43633 7.27581 7.35586 8.74385 8.8129C9.58188 9.64243 10.2159 10.634 10.8689 11.6025C11.5634 12.631 12.3105 13.611 13.262 14.4146C13.598 14.6961 13.866 14.9101 14.1225 15.0681C13.349 15.1546 12.058 15.1731 11.1749 14.4746L11.1749 14.4736ZM12.141 8.25988C12.141 8.09488 12.273 7.96338 12.439 7.96338C12.4765 7.96338 12.5105 7.97088 12.541 7.98188C12.5825 7.99688 12.6205 8.01938 12.6505 8.05338C12.7035 8.10588 12.7335 8.18088 12.7335 8.25988C12.7335 8.42489 12.6015 8.55639 12.4355 8.55639C12.2695 8.55639 12.141 8.42489 12.141 8.25988ZM15.1415 9.79893C14.949 9.87793 14.7565 9.94544 14.5715 9.95294C14.2845 9.96794 13.9715 9.85143 13.8015 9.70893C13.5375 9.48742 13.3485 9.36342 13.2695 8.97691C13.2355 8.8119 13.2545 8.55639 13.2845 8.40989C13.3525 8.09438 13.277 7.89187 13.0545 7.70787C12.8735 7.55786 12.643 7.51636 12.39 7.51636C12.2955 7.51636 12.209 7.47486 12.1445 7.44136C12.039 7.38886 11.9519 7.25735 12.035 7.09585C12.0615 7.04335 12.19 6.91584 12.22 6.89334C12.5635 6.69784 12.9595 6.76184 13.326 6.90834C13.6655 7.04735 13.9225 7.30236 14.292 7.66287C14.6695 8.09838 14.7375 8.21838 14.9525 8.54539C15.1225 8.8009 15.277 9.06341 15.3831 9.36392C15.4471 9.55142 15.3641 9.70493 15.1415 9.79893Z";
  function arena(w, h) {
    const m = Math.min(w, h), tile = lim(m * 0.34, Math.min(76, m * 0.42), 122), half = tile / 2, pad = Math.min(20, m * 0.1);
    return { tile, sx: Math.min(Math.max(12, w / 2 - half - pad), half * 2.45), sy: Math.min(Math.max(12, h / 2 - half - pad), half * 2.45) };
  }
  function edge(theta, half, r = half * TILE_RADIUS_RATIO) {
    const c = Math.abs(Math.cos(theta)), s = Math.abs(Math.sin(theta)); r = lim(r, 0, half); const inner = half - r, flat = half / Math.max(c, s, 1e-6);
    if (flat * c <= inner || flat * s <= inner) return flat; const p = inner * (c + s); return p + Math.sqrt(Math.max(0, p * p - (2 * inner * inner - r * r)));
  }
  function flight(phase, theta, bow, radius, sticks, half, span) {
    const inb = Math.min(1, phase / 0.49), reb = lim((phase - 0.54) / 0.38), retreat = 1 - (1 - reb) * (1 - reb), contact = ease((phase - 0.43) / 0.06) * (1 - ease((phase - 0.5) / 0.1));
    const travel = 1 - inb * inb + (sticks ? 0 : retreat), reach = sticks ? half * 0.44 * ease((phase - 0.48) / 0.22) : 0, radial = edge(theta, half) + 0.34 * radius + span * travel - reach, lateral = bow * (Math.sin(inb * PI) - 1.55 * reb);
    const ct = Math.cos(theta), st = Math.sin(theta), dR = phase < 0.49 ? -2 * inb * span / 0.49 : sticks ? -half * 0.44 : 2 * (1 - reb) * span / 0.38, dL = phase < 0.49 ? bow * PI * Math.cos(inb * PI) / 0.49 : -bow * 1.55 / 0.38;
    const tilt = Math.atan2(dL, Math.max(Math.abs(dR), 12)) * (1 - contact), wob = (6 * Math.sin(phase * 2 * PI)) * PI / 180 * (1 - contact), speed = phase < 0.49 ? inb : 1 - reb;
    const stretch = 1 + 0.72 * speed * (1 - contact) - 0.46 * contact + 0.06 * Math.sin(phase * 37) * (1 - contact), scale = sticks ? 1 - ease((phase - 0.54) / 0.14) : 1;
    return { x: radial * ct - lateral * st, y: radial * st + lateral * ct, along: radius * stretch * scale, across: radius * scale / stretch, ang: theta + tilt + wob, alpha: lim(ease(phase / 0.14) * (sticks ? 1 : 1 - ease((phase - 0.84) / 0.16))) };
  }
  function sceneAt(frac, elapsed, seed, half, spx, spy) {
    elapsed = Math.max(0, elapsed); const reveal = ease(elapsed / REVEAL_MS), det = frac != null, level = lim(det ? frac : 0.52), arrived = ease((elapsed - REVEAL_MS) / 420), done = det && level >= 0.999;
    const pressure = det ? ease((level - 0.1) / 0.9) * arrived : 0.48 * arrived, live = done ? 0 : 1, sec = Math.max(0, elapsed - REVEAL_MS) / 1000, time = sec + 15 * sample(seed), ip = (elapsed % 2200) / 2200;
    const base = det ? (done ? 1 : (1 - reveal * (1 - 0.88 * ease(level))) * live) : 1 - reveal * (1 - (0.46 + 0.05 * Math.sin(time * 1.45)));
    if (!live || elapsed <= REVEAL_MS) return { stain: lim(base), time, rx: 0, ry: 0, gt: GESTURE[0], gs: 0, ip, drops: [] };
    const cycle = sec / (2.56 + 0.52 * sample(seed + 11)), phase = cycle - Math.floor(cycle), beat = (2 * cycle) % 4, gi = lim(Math.trunc(beat), 0, 3), swing = Math.sin(PI * (beat - Math.floor(beat)));
    let rx = 1.6 * Math.sin(phase * 2 * PI), ry = 1.2 * Math.cos(phase * 2 * PI * 0.83);
    const lanes = det ? 3 + ease(level / 0.16) * 3 + (ATTACK_LANES - 6) * pressure : 10 * arrived, drops = [], sw = 2 * PI / ATTACK_LANES;
    for (let i = 0; i < ATTACK_LANES; i++) {
      const weight = ease(lanes - i); if (weight <= 0) break;
      const lane = seed + 7919 * i, period = i === 0 ? 2.56 + 0.52 * sample(seed + 11) : 1.32 + 0.88 * sample(lane), turn = i === 0 ? cycle : sec / period + sample(lane + 1), key = lane + 137 * Math.trunc(turn), step = turn - Math.floor(turn);
      const theta = SLOTS[i] * sw + (sample(key + 2) - 0.5) * sw * 0.72, radius = (i < 2 ? 8.5 : 4.2 + 5.8 * sample(key + 3)) * weight, sticks = i > 1 && sample(key + 4) < (det ? 0.72 : 0.58), bow = (32 * sample(key + 6) - 16) * (half / 60);
      const ct = Math.cos(theta), st = Math.sin(theta), X = Math.max(1, spx), Y = Math.max(1, spy), span = 1 / Math.sqrt((ct / X) ** 2 + (st / Y) ** 2), d = flight(step, theta, bow, radius, sticks, half, span);
      const kick = ease((step - 0.445) / 0.055) * (1 - ease((step - 0.5) / 0.105)); rx -= ct * kick * radius * 0.25; ry -= st * kick * radius * 0.25;
      if (d.along >= 0.35 && d.across >= 0.35 && d.alpha > 0.01) drops.push(d);
    }
    return { stain: lim(base), time, rx: lim(rx, -half * 0.12, half * 0.12), ry: lim(ry, -half * 0.12, half * 0.12), gt: GESTURE[gi], gs: (0.68 + 0.32 * pressure) * swing * swing, ip, drops };
  }
  function pose(t) {
    const wake = pulse(t, 0.24, 1.62, 2.11), recoil = pulse(t, 1.87, 2.28, 2.92) + 0.85 * pulse(t, 3.91, 4.46, 5.22), strike = pulse(t, 2.39, 2.99, 3.82) + 0.78 * pulse(t, 4.66, 5.46, 6.26), sink = pulse(t, 6.34, 6.97, 7.68) + 0.6 * pulse(t, 7.51, 8.18, 8.94), last = pulse(t, 6.97, 7.48, 8.02), swim = pulse(t, 0.12, 1.7, 8.73);
    const effort = (a) => { const u = Math.max(0, a - 3.8); return ease(a, 3.8, 7.55) * (1 - ease(a, 7.61, 8.59)) * Math.sin(5.8 * u + 1.55 * u * u); }, str = effort(t);
    const surface = pulse(t, 4.45, 5.29, 6.2) + 1.6 * pulse(t, 6.29, 7.47, 8.18), drift = pulse(t, 7.7, 8.38, 8.87), brk = pulse(t, 7.97, 8.25, 8.48), seized = pulse(t, 8.23, 8.57, 8.84);
    const beat = (a) => pulse(a, 1.68, 2.2, 2.54) - pulse(a, 2.26, 2.68, 3.04) + pulse(a, 2.75, 3.21, 3.79) - 0.54 * pulse(a, 3.3, 3.81, 4.35) + 0.87 * pulse(a, 4.01, 4.51, 4.86) - pulse(a, 4.53, 5.13, 5.49) + 0.82 * pulse(a, 5.14, 5.67, 6.26) - 0.73 * pulse(a, 5.87, 6.34, 6.92) + 0.73 * pulse(a, 6.46, 7.03, 7.53) - 0.65 * pulse(a, 7.09, 7.6, 8.08) + 0.36 * pulse(a, 7.81, 8.28, 8.73);
    return { x: -0.64 * wake + 1.45 * recoil - 2.2 * strike + 1.15 * sink - 0.75 * last + 0.47 * str - 1.02 * brk + 0.72 * seized, y: -0.65 * wake + 1.2 * recoil - 1.36 * strike + 1.27 * sink - 0.65 * last + 0.3 * swim * Math.sin(5 * t) - 1.18 * surface - 0.75 * str + 1.15 * drift - 1.65 * brk + 0.78 * seized,
      pitch: 8 * wake - 14 * recoil + 15 * strike - 9 * sink + 9 * last + 7.3 * str - 9 * drift + 19 * brk - 11 * seized, spine: 17 * beat(t - 0.06) + 4.2 * Math.sin(t * 5.3) * swim + 14 * effort(t - 0.056) + 14 * brk - 8 * seized, flukes: 28 * beat(t - 0.21) + 7.5 * Math.sin(t * 5.3 - 0.8) * swim + 28 * effort(t - 0.119), fin: 25 * (recoil - strike) + 8 * swim * Math.sin(t * 6) + 22 * effort(t - 0.09) };
  }
  function deform(px, py, contour, P, k) {
    if (k <= 0) return [px, py]; const rad = PI / 180, zoom = 1 - 0.095 * Math.min(1, Math.abs(P.pitch) / 14 + Math.abs(P.spine) / 55), c = zoom * Math.cos(P.pitch * rad), s = zoom * Math.sin(P.pitch * rad); let x = px, y = py;
    const rot = (cx, cy, deg) => { const u = x - cx, v = y - cy, a = deg * rad, ca = Math.cos(a), sa = Math.sin(a); x = cx + u * ca - v * sa; y = cy + u * sa + v * ca; };
    if (contour === 1) { const tail = ease(px, 12.6, 17.7) * (1 - ease(py, 6, 11)); rot(18.3, 5.75, P.flukes * tail * (1 - ease(py, 3.4, 6.2))); rot(15.4, 9.15, P.spine * tail); rot(14.75, 14.4, P.fin * ease(px, 14.7, 17.9) * ease(py, 12.9, 14.2)); }
    const u = x - 11.58, v = y - 8.52, delay = contour === 1 ? ease(px, 13, 18) * (1 - ease(py, 5, 11)) : 0, g = k + 0.62 * delay * k * (1 - k);
    return [px + g * (11.58 + P.x + u * c - v * s - px), py + g * (8.52 + P.y + u * s + v * c - py)];
  }
  function stainContour(stain, time, half) {
    const R = half * 1.48 * (1 - lim(stain)), dx = half * 0.08 * Math.sin(time * 0.93), dy = half * 0.06 * Math.cos(time * 0.79), rs = Math.min(1, 6 * lim(stain)), out = [];
    for (let i = 0; i < STAIN; i++) { const u = 2 * PI * i / STAIN, crest = 0.115 * Math.sin(3 * u + 0.92 * time) + 0.088 * Math.cos(5 * u - 1.27 * time) + 0.056 * Math.sin(7 * u + 2.11 * time) + 0.029 * Math.sin(11 * u - 1.6 * time), r = R * (1 + crest * rs); out.push([dx + r * Math.cos(u), dy + r * Math.sin(u)]); }
    return out;
  }
  const OPS = (() => { const tk = D.match(/[MCLZ]|-?\d+(?:\.\d+)?/g), ops = []; let i = 0, c = 0; while (i < tk.length) { const k = tk[i++]; if (k === 'M') { c++; ops.push(['M', c, +tk[i++], +tk[i++]]); } else if (k === 'L') ops.push(['L', c, +tk[i++], +tk[i++]]); else if (k === 'C') ops.push(['C', c, +tk[i++], +tk[i++], +tk[i++], +tk[i++], +tk[i++], +tk[i++]]); else ops.push(['Z']); } return ops; })();
  function whale(half, P, k) {
    const p = new Path2D(), q = half * 2 / 960, tx = (x) => (157 + 32.5 * x - 512) * q, ty = (y) => (261 + 32.5 * y - 512) * q, f = (o, i) => { const [x, y] = deform(o[i], o[i + 1], o[1], P, k); return [tx(x), ty(y)]; };
    for (const o of OPS) { if (o[0] === 'M') p.moveTo(...f(o, 2)); else if (o[0] === 'L') p.lineTo(...f(o, 2)); else if (o[0] === 'C') p.bezierCurveTo(...f(o, 2), ...f(o, 4), ...f(o, 6)); else p.closePath(); }
    return p;
  }
  const argb = (n) => `rgba(${n >>> 16 & 255},${n >>> 8 & 255},${n & 255},${((n >>> 24) / 255).toFixed(4)})`;
  const lin = (g, a, stops) => { const l = g.createLinearGradient(-a, -a, a, a); for (const [o, c] of stops) l.addColorStop(o, c); return l; };
  function paint(g, o) {
    const { w, h: hh, den, dark = false, frac = null, ms, seed = 7 } = o, paper = o.paper || (dark ? '#151517' : '#ffffff'), A = arena(w, hh), size = A.tile * den, half = size / 2, cr = size * 224 / 960, halo = Math.max(size, half + Math.min(A.sx, A.sy) * den * 1.02), S = sceneAt(frac, ms, seed, A.tile / 2, A.sx, A.sy);
    g.save(); g.translate(w * den / 2, hh * den / 2);
    if (o.halo !== false) { const r = g.createRadialGradient(0, 0, 0, 0, 0, halo); r.addColorStop(0, dark ? '#202532' : '#F1F4FA'); r.addColorStop(dark ? 0.52 : 0.55, dark ? '#191C23' : '#F9FAFC'); r.addColorStop(1, paper); g.fillStyle = r; g.beginPath(); g.arc(0, 0, halo, 0, 7); g.fill(); }
    g.save(); g.translate(S.rx * den, S.ry * den);
    const tile = new Path2D(); tile.roundRect(-half, -half, size, size, cr);
    if (dark) { const r = g.createRadialGradient(0, 0, 0, 0, 0, half * 1.95); r.addColorStop(0.45, argb(0x287892C4)); r.addColorStop(0.78, argb(0x124C5D80)); r.addColorStop(1, 'rgba(76,93,128,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, half * 1.95, 0, 7); g.fill(); }
    g.save(); g.translate(0, 4 * den); g.fillStyle = dark ? argb(0x64000000) : argb(0x16090D16); g.fill(tile); g.restore();
    const W = whale(half, pose(S.gt), S.gs);
    if (S.stain < 0.999) {
      g.save(); g.clip(tile); g.fillStyle = dark ? lin(g, half, [[0, '#E4E9F2'], [0.55, '#D2DAE8'], [1, '#C0CADB']]) : lin(g, half, [[0, '#FFFFFF'], [0.55, '#F4F6FA'], [1, '#E9EDF4']]); g.fillRect(-half, -half, size, size); g.fillStyle = dark ? '#0E1118' : '#090B10'; g.fill(W, 'evenodd'); g.restore();
      g.lineWidth = den; g.strokeStyle = dark ? argb(0x48FFFFFF) : '#D4DAE4'; g.stroke(tile);
    }
    if (S.stain > 0.001) {
      g.save(); g.clip(tile);
      if (S.stain < 0.999) { const m = new Path2D(), c = stainContour(S.stain, S.time, half); m.rect(-half * 2, -half * 2, half * 4, half * 4); c.forEach(([x, y], i) => (i ? m.lineTo(x, y) : m.moveTo(x, y))); m.closePath(); g.clip(m, 'evenodd'); }
      g.fillStyle = dark ? lin(g, half, [[0, '#1A1F2B'], [1, '#0A0D14']]) : lin(g, half, [[0, '#1C202B'], [1, '#080A0F']]); g.fillRect(-half, -half, size, size); g.fillStyle = '#fff'; g.fill(W, 'evenodd'); g.restore();
      if (dark || S.stain >= 0.999) { g.lineWidth = 1.25 * den; g.strokeStyle = dark ? '#434D64' : '#303644'; g.stroke(tile); }
    }
    g.restore();
    for (const d of S.drops) {
      const a = d.along * den, c = d.across * den; if (a < 0.5 || c < 0.5 || d.alpha * 255 < 1.5) continue;
      g.save(); g.translate(d.x * den, d.y * den); g.rotate(d.ang); const b = new Path2D(), sk = 0.14; b.moveTo(-a, 0); b.bezierCurveTo(-a, -c * (1.33 - sk), a, -c * (1.33 + sk), a, 0); b.bezierCurveTo(a, c * (1.33 + sk), -a, c * (1.33 - sk), -a, 0); b.closePath();
      g.globalAlpha = d.alpha; g.save(); g.clip(b); g.scale(a, c); g.fillStyle = dark ? lin(g, 1, [[0, '#66789E'], [1, '#1F2638']]) : lin(g, 1, [[0, '#282D3C'], [1, '#050609']]); g.fillRect(-2, -2, 4, 4); g.restore();
      if (dark) { g.globalAlpha = d.alpha * 168 / 255; g.lineWidth = 0.95 * den; g.strokeStyle = '#C2D6F6'; g.stroke(b); }
      g.globalAlpha = d.alpha * (dark ? 185 : 102) / 255; g.lineWidth = (dark ? 0.95 : 0.75) * den; g.lineCap = 'round'; g.strokeStyle = dark ? '#E8F1FF' : '#98A6B9'; g.beginPath(); g.ellipse(0, 0, 0.74 * a, 0.78 * c, 0, 208 * PI / 180, 264 * PI / 180); g.stroke(); g.restore();
    }
    g.restore(); return S;
  }
  // 细进度条：fraction 为 null 时是来回跑的一段
  function track(g, x, y, w, h2, frac, ip, dark) { g.fillStyle = dark ? '#2B2F38' : '#E5E9F0'; g.beginPath(); g.roundRect(x, y, w, h2, h2 / 2); g.fill(); g.fillStyle = dark ? '#E8EDF5' : '#0f1115'; if (frac != null) { if (frac <= 0) return; g.beginPath(); g.roundRect(x, y, Math.min(w, Math.max(h2, w * frac)), h2, h2 / 2); g.fill(); } else { const s = w * 0.28, o = (w - s) * (0.5 - 0.5 * Math.cos(2 * PI * ip)); g.beginPath(); g.roundRect(x + o, y, s, h2, h2 / 2); g.fill(); } }
  window.INK = { paint, track, sceneAt, stainContour, whale, pose, ease, sample, arena, D };
})();
