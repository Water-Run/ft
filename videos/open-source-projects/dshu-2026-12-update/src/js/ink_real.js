// 1:1 复刻 DSHU 2026.12.25.0 真实动画数学（严格纯函数，完全由时间 t 决定）：
// 1. 首次启动欢迎页黑水灌入与鲸鱼挣扎：移植自 packages/client/ui-settings-models/src/client/ink-motion.ts 与 ink-flow.ts
// 2. Windows 安装器墨滴冲击与边缘渗黑：移植自 apps/desktop/installer/ink.h、brand.h 与 scripts/render-installer-animation.ts
(function (root) {
  function sEase(t, start, end) {
    const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return x * x * (3 - 2 * x);
  }
  function sPulse(t, start, peak, end) {
    return sEase(t, start, peak) - sEase(t, peak, end);
  }
  function pt(x, y) {
    return x.toFixed(4) + ' ' + y.toFixed(4);
  }

  // ── 1. 欢迎页（ink-motion.ts + ink-flow.ts）──
  function dshuInkState(t) {
    const first = sPulse(t, 2.65, 3.31, 4.18);
    const second = sPulse(t, 5.13, 5.84, 6.63);
    const fill = 0.31 * sEase(t, 1.95, 2.85) - 0.22 * sEase(t, 2.88, 3.55)
      + 0.58 * sEase(t, 4.03, 5.31) - 0.29 * sEase(t, 5.36, 6.13)
      + 0.70 * sEase(t, 6.42, 8.64);
    const pressure = 0.062 + 0.023 * sEase(t, 3.58, 4.37) + 0.04 * sEase(t, 6.0, 7.42);
    const flow = (1 - 0.62 * first - 0.38 * second) * (1 - sEase(t, 8.27, 8.84));
    const reach = sEase(t, 0.56, 2.04);
    const tint = 0.11 * sEase(t, 2.83, 3.62) + 0.19 * sEase(t, 5.29, 6.17) + 0.18 * sEase(t, 7.2, 8.68);
    const takeover = sEase(t, 8.76, 9.04);
    const anticipation = sPulse(t, 8.34, 8.77, 8.98);
    const shade = tint + (1 - tint) * takeover;
    const letter = 0.17 * sEase(t, 2.23, 3.67) + 0.26 * sEase(t, 4.47, 5.98)
      + 0.41 * sEase(t, 6.51, 8.67) + 0.16 * takeover;
    return {
      fill, reach, retreat: 0.36 * first + 0.19 * second,
      pressure: pressure * flow, shade, letter, takeover, anticipation,
      impact: t >= 9.04,
    };
  }

  function dshuInkGeometry(t, left) {
    const s = dshuInkState(t);
    const end = -0.455 - s.retreat;
    const nose = left + (end - left) * s.reach;
    const top = [];
    const base = [];
    const threads = [[], [], [], []];
    const count = Math.min(640, Math.ceil((nose - left) * 72));
    if (count > 1 && s.pressure > 0.001) {
      for (let i = 0; i <= count; i++) {
        const x = left + ((nose - left) * i) / count;
        const u = end - x;
        const distance = Math.min(1, u / 1.25);
        const phase = u * 4.3 + 5 * t;
        const fold = Math.cos(phase) + 0.43 * Math.sin(1.8 * phase - u) + 0.16 * Math.sin(3.7 * phase);
        const ripple = 0.012 * Math.sin(2.9 * phase) + 0.008 * Math.cos(6.4 * phase);
        const y = -0.18 - 0.48 * (1 - Math.exp(-1.32 * u))
          + distance * (0.13 * Math.sin(2.3 * u + 2.26 * t) + 0.041 * fold + ripple);
        const width = s.pressure * (0.84 + 0.22 * fold + 0.045 * Math.sin(5 * phase)
          + 0.5 * Math.exp(-9 * u)) * Math.min(1, Math.sqrt(Math.max(0, nose - x) / 0.033));
        top.push(pt(x, y - width));
        base.push(pt(x, y + width));
        for (let k = 0; k < 4; k++) {
          const offset = 0.21 * Math.sin(phase + k) + 0.24 * Math.sin(0.45 * phase + 2.3 * k);
          threads[k].push(pt(x, y + width * (0.51 * (k - 1.5) + offset)));
        }
      }
    }
    const spray = [];
    const bursts = [1.98, 2.94, 4.08, 5.43, 6.49];
    for (let bi = 0; bi < bursts.length; bi++) {
      const at = bursts[bi];
      const age = t - at;
      if (age < 0 || age >= 0.86) continue;
      for (let k = 0; k < 17; k++) {
        const phase = 17.73 * k + at;
        const v = 0.32 + 0.91 * Math.abs(Math.cos(phase));
        const r = (0.004 + 0.012 * Math.abs(Math.sin(phase))) * sEase(age, 0, 0.065) * (1 - sEase(age, 0.18, 0.86));
        spray.push({ x: -0.5 - v * age, y: -0.18 - 1.2 * Math.sin(phase) * age + 1.36 * age * age, radius: r });
      }
    }
    const level = 0.5 - s.fill;
    const amplitude = Math.min(1, s.fill * 16, Math.max(0, 1 - s.fill) * 7);
    let pool = 'M-.54 .55';
    for (let i = 0; i <= 92; i++) {
      const x = i / 92;
      const wave = 0.033 * Math.sin(8 * x - t * 5.3) + 0.018 * Math.sin(13 * x + t * 4.1)
        + 0.008 * Math.cos(21 * x - t * 7.7) + s.retreat * (x - 0.5) * 0.35;
      pool += 'L' + pt(x - 0.5, level + amplitude * (wave - 0.086 * Math.exp(-18 * (x - 0.19) * (x - 0.19))));
    }
    pool += 'L.54 .55Z';
    const feed = sEase(t, 1.91, 2.11) * (1 - sEase(s.retreat, 0, 0.057)) * sEase(level, -0.29, -0.1);
    if (feed > 0) {
      const jet = s.pressure * feed;
      const bottom = -0.18 + (Math.min(0.55, level + 0.14) + 0.18) * Math.sqrt(feed);
      const bend = 0.032 * Math.sin(t * 6.2);
      const center = -0.55 + (0.29 + bend) * feed;
      pool += 'M' + pt(-0.55, -0.18 - jet) + 'C' + pt(center + 0.04 * feed, -0.18 - jet)
        + ' ' + pt(center, bottom - jet) + ' ' + pt(center + 1.57 * jet, bottom)
        + 'L' + pt(center - 1.8 * jet, bottom) + 'C' + pt(center - jet, bottom - jet)
        + ' ' + pt(center - jet, -0.18 + jet) + ' ' + pt(-0.55, -0.18 + jet) + 'Z';
    }
    return {
      stream: top.length ? 'M' + top.join('L') + 'L' + base.reverse().join('L') + 'Z' : '',
      threads: top.length ? threads.map((line) => 'M' + line.join('L')) : [],
      pool, spray,
    };
  }

  function whalePose(t) {
    const wake = sPulse(t, 0.24, 1.62, 2.11);
    const recoil = sPulse(t, 1.87, 2.28, 2.92) + 0.85 * sPulse(t, 3.91, 4.46, 5.22);
    const strike = sPulse(t, 2.39, 2.99, 3.82) + 0.78 * sPulse(t, 4.66, 5.46, 6.26);
    const sink = sPulse(t, 6.34, 6.97, 7.68) + 0.6 * sPulse(t, 7.51, 8.18, 8.94);
    const last = sPulse(t, 6.97, 7.48, 8.02);
    const swim = sPulse(t, 0.12, 1.7, 8.73);
    const effort = (at) => {
      const u = Math.max(0, at - 3.8);
      const strength = sEase(at, 3.8, 7.55) * (1 - sEase(at, 7.61, 8.59));
      return strength * Math.sin(5.8 * u + 1.55 * u * u);
    };
    const struggle = effort(t);
    const surface = sPulse(t, 4.45, 5.29, 6.2) + 1.6 * sPulse(t, 6.29, 7.47, 8.18);
    const drift = sPulse(t, 7.7, 8.38, 8.87);
    const breakFree = sPulse(t, 7.97, 8.25, 8.48);
    const seized = sPulse(t, 8.23, 8.57, 8.84);
    const beat = (at) =>
      sPulse(at, 1.68, 2.2, 2.54) - sPulse(at, 2.26, 2.68, 3.04)
      + sPulse(at, 2.75, 3.21, 3.79) - 0.54 * sPulse(at, 3.3, 3.81, 4.35)
      + 0.87 * sPulse(at, 4.01, 4.51, 4.86) - sPulse(at, 4.53, 5.13, 5.49)
      + 0.82 * sPulse(at, 5.14, 5.67, 6.26) - 0.73 * sPulse(at, 5.87, 6.34, 6.92)
      + 0.73 * sPulse(at, 6.46, 7.03, 7.53) - 0.65 * sPulse(at, 7.09, 7.6, 8.08)
      + 0.36 * sPulse(at, 7.81, 8.28, 8.73);
    return {
      x: -0.64 * wake + 1.45 * recoil - 2.2 * strike + 1.15 * sink - 0.75 * last + 0.47 * struggle - 1.02 * breakFree + 0.72 * seized,
      y: -0.65 * wake + 1.2 * recoil - 1.36 * strike + 1.27 * sink - 0.65 * last + 0.3 * swim * Math.sin(5 * t)
        - 1.18 * surface - 0.75 * struggle + 1.15 * drift - 1.65 * breakFree + 0.78 * seized,
      pitch: 8 * wake - 14 * recoil + 15 * strike - 9 * sink + 9 * last + 7.3 * struggle - 9 * drift + 19 * breakFree - 11 * seized,
      spine: 17 * beat(t - 0.06) + 4.2 * Math.sin(t * 5.3) * swim + 14 * effort(t - 0.056) + 14 * breakFree - 8 * seized,
      flukes: 28 * beat(t - 0.21) + 7.5 * Math.sin(t * 5.3 - 0.8) * swim + 28 * effort(t - 0.119),
      fin: 25 * (recoil - strike) + 8 * swim * Math.sin(t * 6) + 22 * effort(t - 0.09),
    };
  }

  function dshuWhalePath(glyph, t, strength = 1) {
    if (strength <= 0 || t <= 0.12 || t >= 8.94) return glyph;
    const pose = whalePose(t);
    const radians = Math.PI / 180;
    const zoom = 1 - 0.095 * Math.min(1, Math.abs(pose.pitch) / 14 + Math.abs(pose.spine) / 55);
    const c = zoom * Math.cos(pose.pitch * radians);
    const s = zoom * Math.sin(pose.pitch * radians);
    let contour = 0;
    return glyph.replace(/M|(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/gu, (part, a, b) => {
      if (part === 'M') { contour++; return part; }
      const px = Number(a), py = Number(b);
      let x = px, y = py;
      const rot = (cx, cy, deg) => {
        const u = x - cx, v = y - cy, ang = deg * radians;
        x = cx + u * Math.cos(ang) - v * Math.sin(ang);
        y = cy + u * Math.sin(ang) + v * Math.cos(ang);
      };
      if (contour === 1) {
        const tail = sEase(px, 12.6, 17.7) * (1 - sEase(py, 6, 11));
        rot(18.3, 5.75, pose.flukes * tail * (1 - sEase(py, 3.4, 6.2)));
        rot(15.4, 9.15, pose.spine * tail);
        rot(14.75, 14.4, pose.fin * sEase(px, 14.7, 17.9) * sEase(py, 12.9, 14.2));
      }
      const u = x - 11.58, v = y - 8.52;
      const delay = contour === 1 ? sEase(px, 13, 18) * (1 - sEase(py, 5, 11)) : 0;
      const gain = strength + 0.62 * delay * strength * (1 - strength);
      return pt(px + gain * (11.58 + pose.x + u * c - v * s - px), py + gain * (8.52 + pose.y + u * s + v * c - py));
    });
  }

  let welcomeBoxPath = null;
  function drawWelcomeCanvas(g, width, height, cx, cy, edge, t) {
    if (!welcomeBoxPath) {
      welcomeBoxPath = new Path2D();
      welcomeBoxPath.roundRect(-0.5, -0.5, 1, 1, 0.233);
    }
    const s = dshuInkState(t);
    const left = -cx / edge - 0.15;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, width, height);
    g.setTransform(edge, 0, 0, edge, cx, cy);
    g.fillStyle = '#090909';
    const geometry = dshuInkGeometry(t, left);
    if (geometry.stream) {
      const current = new Path2D(geometry.stream);
      g.fill(current);
      g.save();
      g.clip(current);
      g.strokeStyle = 'rgba(255,255,255,.34)';
      g.lineWidth = 0.0036;
      for (let i = 0; i < geometry.threads.length; i++) g.stroke(new Path2D(geometry.threads[i]));
      g.restore();
    }
    for (let i = 0; i < geometry.spray.length; i++) {
      const drop = geometry.spray[i];
      g.beginPath();
      g.arc(drop.x, drop.y, drop.radius, 0, Math.PI * 2);
      g.fill();
    }
    const fish = (glyph, color) => {
      const sz = 32.5 / 960;
      g.save();
      g.translate(-355 / 960, -251 / 960);
      g.scale(sz, sz);
      g.fillStyle = color;
      g.fill(glyph);
      g.restore();
    };
    g.save();
    const glyph = new Path2D(dshuWhalePath(root.WHALE_PATH, t, 1));
    const enamel = g.createLinearGradient(-0.28, -0.51, 0.25, 0.54);
    enamel.addColorStop(0, '#ffffff');
    enamel.addColorStop(0.56, '#fbfbfb');
    enamel.addColorStop(1, '#e6e8ea');
    g.fillStyle = enamel;
    g.fill(welcomeBoxPath);
    g.lineWidth = 0.006;
    g.strokeStyle = s.fill > 0.98 ? '#303644' : 'rgba(80,86,94,.24)';
    g.stroke(welcomeBoxPath);
    g.clip(welcomeBoxPath);
    fish(glyph, '#090909');
    const water = new Path2D(geometry.pool);
    const black = g.createLinearGradient(-0.5, -0.5, 0.5, 0.5);
    black.addColorStop(0, '#1c202b');
    black.addColorStop(1, '#080a0f');
    g.fillStyle = black;
    g.fill(water);
    g.clip(water);
    fish(glyph, '#ffffff');
    g.restore();
    return s;
  }

  // ── 2. Windows 安装器（ink.h + brand.h + render-installer-animation.ts）──
  function instEase(x) {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  }
  function instSample(key) {
    let k = key >>> 0;
    k = (k ^ (k >>> 16)) >>> 0;
    k = Math.imul(k, 0x7feb352d) >>> 0;
    k = (k ^ (k >>> 15)) >>> 0;
    k = Math.imul(k, 0x846ca68b) >>> 0;
    k = (k ^ (k >>> 16)) >>> 0;
    return k / 4294967296;
  }
  function instFlight(phase, side, height, bow, radius, sticks) {
    const inbound = Math.min(1, phase / 0.49);
    const rebound = Math.min(1, Math.max(0, (phase - 0.54) / 0.38));
    const retreat = 1 - (1 - rebound) * (1 - rebound);
    const contact = instEase((phase - 0.43) / 0.06) * (1 - instEase((phase - 0.50) / 0.10));
    const travel = 1 - inbound * inbound + (sticks ? 0 : retreat);
    const reach = sticks ? 29 * instEase((phase - 0.48) / 0.22) : 0;
    const x = 61 + 0.36 * radius + 141 * travel - reach;
    const y = height + bow * (Math.sin(inbound * Math.PI) - 1.65 * rebound);
    const speed = phase < 0.49 ? inbound : 1 - rebound;
    const stretch = 1 + 0.73 * speed * (1 - contact) - 0.46 * contact
      + 0.06 * Math.sin(phase * 37) * (1 - contact);
    const scale = sticks ? 1 - instEase((phase - 0.54) / 0.14) : 1;
    return {
      x: side * x, y,
      along: radius * stretch * scale,
      across: (radius * scale) / stretch,
      angle: side * (bow * 0.55 + 9 * Math.sin(phase * 6.28)),
    };
  }

  const INST_GESTURES = [2.99, 2.28, 5.46, 7.48];
  const INST_LANES = 11;
  const REVEAL_MS = 720;

  function installerInkAt(progressPct, elapsedMs, succeeded, finishElapsedMs, seed = 20261225) {
    const reveal = instEase(elapsedMs / REVEAL_MS);
    const level = Math.min(1, Math.max(0, progressPct / 100));
    const finish = succeeded ? instEase(finishElapsedMs / 600) : 0;
    const live = 1 - finish;
    const arrived = instEase((elapsedMs - REVEAL_MS) / 420);
    const pressure = instEase((level - 0.17) / 0.83) * arrived;
    const stain = (1 - reveal * (1 - 0.83 * pressure)) * live + finish;
    const shade = (0.08 * instEase((level - 0.14) / 0.21) + 0.13 * instEase((level - 0.37) / 0.29)
      + 0.15 * instEase((level - 0.64) / 0.34)) * arrived * live + finish;
    const out = { stain, shade, time: 0, reaction: 0, gestureIdx: 0, amplitude: 0, drops: [] };
    if (live <= 0 || elapsedMs <= REVEAL_MS) return out;
    const endTime = succeeded ? finishElapsedMs : 0;
    const u = endTime / 600;
    const seconds = Math.max(0, elapsedMs - REVEAL_MS - endTime * u * u * (1 - 0.5 * u)) / 1000;
    out.time = seconds + 15 * instSample(seed);
    const cycle = seconds / (2.56 + 0.52 * instSample(seed + 11));
    const phase = cycle - Math.floor(cycle);
    const beat = (2 * cycle) % 4;
    const swing = Math.sin(Math.PI * (beat - Math.floor(beat)));
    out.gestureIdx = Math.floor(beat);
    out.amplitude = (0.71 + 0.29 * pressure) * live * swing * swing;
    out.reaction = 1.8 * Math.sin(phase * 6.283) * live;
    const count = 1 + instEase(level / 0.12) + (INST_LANES - 2) * pressure;
    for (let i = 0; i < INST_LANES; i++) {
      const weight = instEase(count - i);
      if (weight <= 0) break;
      const lane = (seed + 7919 * i) >>> 0;
      const turn = i === 0 ? cycle : seconds / (1.38 + 0.91 * instSample(lane)) + instSample(lane + 1);
      const key = (lane + 137 * Math.floor(turn)) >>> 0;
      const step = turn - Math.floor(turn);
      const side = (i === 0 || (i > 1 && instSample(key + 2) < 0.5)) ? -1 : 1;
      const radius = (i === 0 ? 11 : 4 + 7 * instSample(key + 3)) * weight;
      const sticks = i > 1 && instSample(key + 4) < 0.72;
      const drop = instFlight(step, side, 80 * instSample(key + 5) - 40, 45 * instSample(key + 6) - 22, radius, sticks);
      const kick = instEase((step - 0.445) / 0.055) * (1 - instEase((step - 0.50) / 0.105));
      out.reaction -= side * kick * radius * 0.29 * live;
      drop.x = drop.x * (1 - finish);
      drop.y *= (1 - finish);
      drop.along *= live;
      drop.across *= live;
      out.drops.push(drop);
    }
    return out;
  }

  function instGrey(initial, shade) {
    const v = Math.round(initial - (initial - 9) * shade);
    return `rgb(${v},${v},${v})`;
  }

  function drawInstallerTile(g, dark, glyphPath) {
    const box = new Path2D();
    box.roundRect(-64, -64, 128, 128, (128 * 224) / 960);
    if (dark) {
      const grd = g.createLinearGradient(-64, -64, 64, 64);
      grd.addColorStop(0, '#1c202b');
      grd.addColorStop(1, '#080a0f');
      g.fillStyle = grd;
      g.fill(box);
      g.strokeStyle = '#303644';
      g.lineWidth = 1.2;
      g.stroke(box);
    } else {
      const grd = g.createLinearGradient(-64, -64, 64, 64);
      grd.addColorStop(0, '#ffffff');
      grd.addColorStop(1, '#eceef0');
      g.fillStyle = grd;
      g.fill(box);
      g.strokeStyle = '#d3d7de';
      g.lineWidth = 1.2;
      g.stroke(box);
    }
    g.save();
    g.clip(box);
    // 128px tile maps viewBox="32 32 960 960" with whale translate(157 261) scale(32.5)
    const k = 128 / 960;
    g.translate(-64 + (157 - 32) * k, -64 + (261 - 32) * k);
    g.scale(32.5 * k, 32.5 * k);
    g.fillStyle = dark ? '#ffffff' : '#090909';
    g.fill(glyphPath);
    g.restore();
  }

  function drawInstallerLeftCanvas(g, width, height, scene) {
    // Logical kPanel = 312, kHeight = 484
    const sx = width / 312;
    const sy = height / 484;
    g.setTransform(sx, 0, 0, sy, 0, 0);
    g.clearRect(0, 0, 312, 484);

    // 6-stop 54° metallic brushed silver gradient (exact brand.h DrawIdentity)
    const ang = (54 * Math.PI) / 180;
    const cx = 156, cy = 242, len = 300;
    const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
    const paper = g.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    const sh = scene.shade;
    paper.addColorStop(0.0, instGrey(250, sh));
    paper.addColorStop(0.26, instGrey(228, sh));
    paper.addColorStop(0.43, instGrey(255, sh));
    paper.addColorStop(0.53, instGrey(244, sh));
    paper.addColorStop(0.82, instGrey(222, sh));
    paper.addColorStop(1.0, instGrey(242, sh));
    g.fillStyle = paper;
    g.fillRect(0, 0, 312, 484);

    // DrawMotion clipped to (0, 13, 312, 164), centered at (156 + reaction, 95)
    g.save();
    g.beginPath();
    g.rect(0, 13, 312, 164);
    g.clip();
    g.translate(156 + scene.reaction, 95);
    const glyphStr = dshuWhalePath(root.WHALE_PATH, INST_GESTURES[scene.gestureIdx] || 2.99, scene.amplitude);
    const glyphPath = new Path2D(glyphStr);

    if (scene.stain < 1) drawInstallerTile(g, false, glyphPath);
    if (scene.stain > 0) {
      g.save();
      if (scene.stain < 1) {
        const mask = new Path2D();
        mask.rect(-150, -150, 300, 300);
        const samples = 72;
        const t = scene.time;
        const radius = 92 * (1 - scene.stain);
        const offset = 12 + 4 * Math.sin(t * 0.93);
        const crestScale = Math.min(1, 6 * scene.stain);
        for (let i = 0; i < samples; i++) {
          const u = (Math.PI * 2 * i) / samples;
          const crest = 0.115 * Math.sin(3 * u + 0.92 * t) + 0.088 * Math.cos(5 * u - 1.27 * t)
            + 0.056 * Math.sin(7 * u + 2.11 * t) + 0.029 * Math.sin(11 * u - 1.6 * t);
          const r = radius * (1 + crest * crestScale);
          const px = offset + r * Math.cos(u);
          const py = -8 + r * Math.sin(u);
          if (i === 0) mask.moveTo(px, py);
          else mask.lineTo(px, py);
        }
        mask.closePath();
        g.clip(mask, 'evenodd');
      }
      drawInstallerTile(g, true, glyphPath);
      g.restore();
    }

    // 11 flying aerodynamic ink beads (exact brand.h DrawMotion)
    for (let i = 0; i < scene.drops.length; i++) {
      const drop = scene.drops[i];
      if (drop.across < 0.25 || drop.along < 0.25) continue;
      g.save();
      g.translate(drop.x, drop.y);
      g.rotate((drop.angle * Math.PI) / 180);
      const x = drop.along, y = drop.across;
      const skew = drop.x < 0 ? 0.14 : -0.14;
      const bead = new Path2D();
      bead.moveTo(-x, 0);
      bead.bezierCurveTo(-x, -y * (1.33 - skew), x, -y * (1.33 + skew), x, 0);
      bead.bezierCurveTo(x, y * (1.33 + skew), -x, y * (1.33 - skew), -x, 0);
      bead.closePath();
      const fl = g.createLinearGradient(-x, -y, x, y);
      fl.addColorStop(0, '#252936');
      fl.addColorStop(1, '#050609');
      g.fillStyle = fl;
      g.fill(bead);
      g.strokeStyle = 'rgba(152,166,185,0.38)';
      g.lineWidth = 0.72;
      g.beginPath();
      g.ellipse(0, 0, 0.77 * x, 0.80 * y, 0, (213 * Math.PI) / 180, (266 * Math.PI) / 180);
      g.stroke();
      g.restore();
    }
    g.restore();
  }

  root.DSHU_INK = {
    inkState: dshuInkState,
    inkGeometry: dshuInkGeometry,
    whalePath: dshuWhalePath,
    drawWelcomeCanvas,
    installerInkAt,
    drawInstallerLeftCanvas,
    instGrey,
  };
})(typeof window !== 'undefined' ? window : globalThis);
