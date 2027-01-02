// yaca 的标志与小图标，逐行移植自 yaca 源码，不另作发挥：
//   几何   logo.svg（tools/build.lua 由它生成 mark.inc）
//   光栅化 native/mark.c 的 draw_circle、yaca_draw_mark
//   动作   src/yaca/ui/motion.lua 的 M.pose 与 M.set 的归位
//   小图标 native/symbols.c 的 16 格坐标
// 核对方法见 research/lab/09_mark_check.js：同一姿态和真机录像逐像素相同。
(function (root) {
  const TAU = Math.PI * 2;
  // x, y, radius, width, on, off, start, ratio, ink
  const ART = [
    [128, 128, 120, 3, 9, 7.042345, 0, 1, 0x808080], [128, 128, 88, 0, 0, 0, 0, 1, 0x000080],
    [164.8, 91.2, 28, 0, 0, 0, 0, 1, 0xffffff], [174, 82, 12, 0, 0, 0, 0, 1, 0x000080], [172, 155, 12, 0, 0, 0, 0, 0.6, 0xffffff],
    [212.85, 43.15, 28, 0, 0, 0, 0, 1, 0x000080], [205, 40.5, 10, 0, 0, 0, 0, 1, 0xffffff], [201.5, 44, 4.6, 0, 0, 0, 0, 1, 0x000080], [209, 58, 5.2, 0, 0, 0, 0, 0.6, 0xffffff],
  ].map(([x, y, radius, width, on, off, start, ratio, ink]) => ({ x, y, radius, width, on, off, start, ratio, ink }));
  const mix = (bg, fg, coverage) => { const a = Math.trunc(coverage * 256), b = 256 - a; return ((((fg & 0xff00ff) * a + (bg & 0xff00ff) * b) >>> 8) & 0xff00ff) | ((((fg & 0x00ff00) * a + (bg & 0x00ff00) * b) >>> 8) & 0x00ff00); };
  function drawCircle(px, size, c, open, rim) {
    const scale = size / 304, pad = 24 * scale, half = c.width > 0 ? Math.max(0.5, c.width * scale / 2) : 0;
    const cx = c.x * scale + pad, cy = c.y * scale + pad, r = c.radius * scale, bend = c.ratio < 1 ? Math.max(0, 1 - open) : 0;
    const ry = Math.max(0.6, r * (c.ratio * open + 0.12 * bend)), bound = r + half + 1;
    for (let y = Math.max(0, Math.trunc(cy - bound)); y < size && y < cy + bound; ++y) for (let x = Math.max(0, Math.trunc(cx - bound)); x < size && x < cx + bound; ++x) {
      const dx = x + 0.5 - cx; let dy = y + 0.5 - cy, ink = c.ink;
      dy -= bend * (0.18 * r - 0.42 * dx * dx / r);
      let d = (Math.sqrt(dx * dx / (r * r) + dy * dy / (ry * ry)) - 1) * Math.min(r, ry);
      if (rim && d > -1.2) ink = 0x9badff;
      const at = y * size + x;
      if (half > 0) {
        if (Math.abs(d) >= half + 0.5) continue;
        let angle = Math.atan2(dy, dx); if (angle < 0) angle += TAU;
        if ((angle * c.radius - c.start) % (c.on + c.off) > c.on) continue;
        d = Math.abs(d) - half;
      }
      if (d <= -0.5) px[at] = ink; else if (d < 0.5) px[at] = mix(px[at], ink, 0.5 - d);
    }
  }
  // pose = { phase, blink, wink, glance, mouth, companion, tone, side }；pointer 为标志内的像素坐标，给了它眼睛就看着它（和程序里跟随鼠标一样）
  function render(size, pose, background, pointer) {
    const px = new Uint32Array(size * size).fill(background), angle = pose.phase * TAU, c = Math.cos(angle), s = Math.sin(angle);
    const X = ART[5].x - ART[0].x, Y = ART[5].y - ART[0].y, dark = (background >> 16) < 128, tone = pose.tone || 0;
    const ink = tone === 1 ? 0xb52436 : tone === 2 ? 0xb9580a : tone === 3 ? 0x5a6474 : ART[1].ink;
    const planet = pose.side ? 0.83 : 1, moon = pose.side ? 1.35 : 1, orbit = pose.side ? 0.935 : 1;
    drawCircle(px, size, { ...ART[0], radius: 120 * orbit, on: ART[0].on * orbit, off: ART[0].off * orbit }, 1, 0);
    drawCircle(px, size, { ...ART[1], radius: 88 * planet, ink }, 1, dark);
    for (let i = 2; i < ART.length; ++i) {
      const layer = { ...ART[i] }, factor = i >= 5 ? moon : planet, center = ART[i >= 5 ? 5 : 1]; let open = 1;
      if (i === 3 || i === 5 || i === 7) layer.ink = ink;
      layer.x = ART[1].x + (layer.x - center.x) * factor; layer.y = ART[1].y + (layer.y - center.y) * factor; layer.radius *= factor;
      if (i >= 5) { layer.x += (X * c - Y * s) * orbit; layer.y += (X * s + Y * c) * orbit; }
      if (i === 4) open = pose.mouth; if (i === 8) open = pose.companion;
      if (i === 2 || i === 3 || i === 6 || i === 7) open = 1 - (i < 5 ? pose.blink : pose.wink);
      if (i === 3 || i === 7) {
        const a = angle + pose.glance, qx = (ART[i].x - ART[i - 1].x) * factor, qy = (ART[i].y - ART[i - 1].y) * factor;
        if (open < 0.16) continue;
        let dx = qx * Math.cos(a) - qy * Math.sin(a), dy = qx * Math.sin(a) + qy * Math.cos(a);
        if (pointer) {
          const tx = pointer.x * 304 / size - 24 - (layer.x - qx), ty = pointer.y * 304 / size - 24 - (layer.y - qy), far = Math.hypot(tx, ty), radius = Math.hypot(qx, qy), weight = radius / Math.max(far, radius * 1.3);
          dx = tx * weight; dy = ty * weight;
        }
        layer.x += dx - qx; layer.y += dy * open - qy;
      }
      drawCircle(px, size, layer, Math.max(0, open), dark && i === 5);
    }
    return px;
  }
  const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const lid = (x, at, w) => Math.max(0, 1 - Math.abs(x - at) / w), mod = (a, b) => ((a % b) + b) % b;
  // motion.lua 的 M.pose：mode 为程序里的活动名，elapsed、silence 为毫秒
  function pose(mode, elapsed, silence = 0, side = false) {
    let phase = 0, blink = 0, wink = 0, glance = 0, mouth = 1, companion = 1;
    if (mode === 'about') { phase = (elapsed % 12800) / 12800; blink = lid(elapsed % 4830, 1650, 115); wink = lid(elapsed % 5460, 2020, 115); }
    else if (mode === 'welcome' && elapsed < 1280) phase = ease(elapsed / 1280);
    else if (mode === 'speaking' && silence < 520) {
      const wave = Math.sin(Math.PI * elapsed / 280), envelope = 1 - ease((silence - 240) / 280);
      mouth = (1.34 + 0.14 * Math.cos(elapsed / 140)) * wave * wave * envelope;
      if (side) { companion = mouth; mouth = 0.5; phase = 0.018 * Math.sin(elapsed / 190) * envelope; } else companion = 0.75;
      glance = 0.18 * Math.sin(elapsed / 490); blink = lid(elapsed % 4260, 2320, 95); wink = lid(elapsed % 5630, 1280, 95);
    } else if (mode === 'searching') {
      const k = elapsed % 3600; phase = 0.62 * ease(k / 1560) + 0.43 * ease((k - 1470) / 1420) - 0.05 * ease((k - 2780) / 820);
      glance = 0.64 * Math.sin((k - 210) * Math.PI / 1800) - 0.35; blink = lid(k, 2220, 94); wink = lid(k, 3050, 88); mouth = 0.45 + 0.65 * Math.sin(k * Math.PI / 1800) ** 2; companion = 1 - wink;
    } else if ((mode === 'found' || mode === 'current' || mode === 'offline') && elapsed < 1500) {
      const age = elapsed / 1500, swing = Math.sin(Math.PI * age) * (1 - age); phase = mode === 'found' ? ease(age) : (mode === 'current' ? 0.14 : -0.075) * swing;
      wink = lid(elapsed, 940, 128); blink = lid(elapsed, mode === 'offline' ? 770 : 420, 130); mouth = mode === 'offline' ? 1 - 0.95 * swing : 1 + swing; glance = (mode === 'offline' ? 2.2 : -0.9) * swing; companion = 1 - wink;
    } else if (mode === 'approval') { glance = 1.15; mouth = 0.2; companion = 0.3; }
    else if (mode === 'waiting') { const p = side ? 2600 : 3200; phase = Math.max(0, elapsed - 250) % p / p; glance = 0.08 * Math.sin(elapsed / 730); blink = lid(elapsed % 4160, 1720, 110); wink = lid(elapsed % 5160, 2050, 110); mouth = 0.5; companion = 0.45; }
    else {
      const period = mode === 'welcome' ? 7600 : 10400, tick = mod(elapsed - (mode === 'welcome' ? 1280 : mode === 'idle' ? 0 : 1500), period);
      if (tick < 1280) { blink = lid(tick, 360, 90); wink = lid(tick, 680, 90); glance = -1.35 * Math.sin(Math.PI * ease((tick - 160) / 1120)) ** 2; mouth = 1 - blink; companion = 1 - wink; }
    }
    return { phase, blink, wink, glance, mouth: Math.max(0, mouth), companion };
  }
  // M.set 的归位：换活动时，若上一个活动停在半路，240 毫秒内转回来
  function chain(list, t, side) {
    // list = [[开始毫秒, 活动名, 静默函数?], …]；t 为毫秒
    let i = 0; while (i + 1 < list.length && list[i + 1][0] <= t) i++;
    const [at, mode, quiet] = list[i], p = pose(mode, t - at, quiet ? quiet(t) : 0, side);
    if (i && mode !== 'welcome' && mode !== 'searching' && t - at < 240) { const [b, m, q] = list[i - 1], o = pose(m, at - b, q ? q(at) : 0, side).phase, off = mod(o + 0.5, 1) - 0.5; if (Math.abs(off) > 0.001) p.phase += off * (1 - ease((t - at) / 240)); }
    return p;
  }
  // native/symbols.c：16 格坐标，M/L 折线，R 矩形，E 椭圆
  const SYM = {
    panel: 'R1 2 15 14M6 3L6 13', file: 'R3 1 14 15M6 6L11 6M6 9L11 9', down: 'M4 6L8 10L12 6', close: 'M4 4L13 13M4 12L13 3', home: 'M1 8L8 1L15 8M3 6L3 14L13 14L13 6', next: 'M6 3L10 8L6 13', prev: 'M10 3L6 8L10 13',
    running: 'E1 1 15 15M8 4L8 9L11 9', attention: 'E1 1 15 15M8 4L8 9R8 11 9 12', tick: 'M2 8L6 12L14 4', arrow: 'M1 8L15 8M9 2L15 8L9 14', chat: 'M1 2L15 2L15 12L8 12L5 15L5 12L1 12L1 2M4 6L12 6M4 9L9 9', info: 'E1 1 15 15M8 7L8 12R8 4 9 5',
    shield: 'M8 1L14 3L14 8L12 12L8 15L4 12L2 8L2 3L8 1M5 7L7 9L11 5', plus: 'M2 8L14 8M8 2L8 14', search: 'E1 1 12 12M10 10L15 15', photo: 'R1 2 16 15E4 4 7 7M1 12L5 9L8 11L11 7L15 11', folder: 'M1 13L1 3L6 3L8 5L15 5L15 13L1 13',
    settings: 'M1 3L15 3M4 1L4 5M1 8L15 8M10 6L10 10M1 13L15 13M4 11L4 15', monitor: 'E0 0 0 0M2 2L14 2L15 3L15 11L14 12L2 12L1 11L1 3L2 2M8 11L8 14M4 14L12 14', drive: 'M1 9L3 3L13 3L15 9R1 9 16 15M10 11L13 11', disk: 'E1 1 15 15M8 1L8 8L15 8', model: 'E1 1 15 15E6 6 10 10', copy: 'R5 5 15 15M2 11L2 1L10 1',
    browse: 'M7 3L2 3L2 14L13 14L13 9M8 2L14 2L14 8M14 2L7 9',
  };
  function symbol(name, side, color) {
    const d = SYM[name].replace(/([MLRE])([^MLRE]*)/g, (_, k, v) => { const n = v.trim().split(/\s+/).map(Number); if (k === 'R') return `M${n[0] + .5} ${n[1] + .5}H${n[2] - .5}V${n[3] - .5}H${n[0] + .5}z`; if (k === 'E') { const rx = (n[2] - n[0] - 1) / 2, ry = (n[3] - n[1] - 1) / 2; return rx > 0 ? `M${n[0] + .5} ${n[1] + .5 + ry}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0` : ''; } return `${k}${n[0] + .5} ${n[1] + .5}`; });
    return `<svg width="${side}" height="${side}" viewBox="0 0 16 16" fill="none" stroke="${color}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" style="display:block;flex:none"><path d="${d}"/></svg>`;
  }
  // 画到页面上的一块画布。size 是程序里的像素尺寸（上限 512，和 mark.c 一致）
  function element(parent, x, y, size, bg = 0xffffff) {
    const c = document.createElement('canvas'), n = Math.min(size, 512); c.width = c.height = n; c.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px`; parent.append(c);
    const g = c.getContext('2d'), im = g.createImageData(n, n), out = new Uint32Array(im.data.buffer); let last = '';
    c.show = (p, pointer) => { const k = JSON.stringify([p, pointer]); if (k === last) return; last = k; const px = render(n, p, bg, pointer && { x: pointer.x * n / size, y: pointer.y * n / size }); for (let i = 0; i < px.length; i++) { const v = px[i]; out[i] = 0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16); } g.putImageData(im, 0, 0); };
    return c;
  }
  root.MARK = { ART, render, pose, chain, ease, symbol, element };
})(typeof window === 'undefined' ? module.exports : window);
