// DSHU for Android 写实硬件机身、动态交互原语与像素级官方界面库
// 像素级对齐 DSHU 官方 Android README（apps/android/README.zh.md）及原生 Kotlin/Web UI。
// 严格纯函数驱动：零 CSS transition/animation/@keyframes，零定时器，所有属性在 F(t) 各分支显式赋值。
(function () {
  window.WHALE_D = 'M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018Z';
  window.__UID_SEQ = 0;
})();

const WHALE_D = window.WHALE_D;
const nextUid = (p = 'u') => `${p}_${++window.__UID_SEQ}`;
if (typeof ease !== 'undefined') {
  ease.io2 = ease.io2 || ((k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2));
  ease.in2 = ease.in2 || ((k) => k * k);
}

// 官方 README 原图精确像素裁切区
const CROPS = {
  homePortrait: { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 214, y: 70, w: 428, h: 934, dark: false },
  homeTablet:   { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 730, y: 44, w: 924, h: 578, dark: false },
  homeLand:     { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 858, y: 739, w: 672, h: 301, dark: false },
  darkFiles:    { src: 'media/three-panels.webp',      sw: 1760, sh: 1020, x: 226, y: 64, w: 376, h: 856, dark: true },
  darkDev:      { src: 'media/three-panels.webp',      sw: 1760, sh: 1020, x: 696, y: 64, w: 378, h: 856, dark: true },
  darkTerm:     { src: 'media/three-panels.webp',      sw: 1760, sh: 1020, x: 1162, y: 64, w: 378, h: 856, dark: true },
  hlLaunch:     { src: 'media/mobile-highlights.webp', sw: 1760, sh: 1020, x: 220, y: 64, w: 380, h: 856, dark: true },
  hlSettings:   { src: 'media/mobile-highlights.webp', sw: 1760, sh: 1020, x: 692, y: 64, w: 380, h: 856, dark: false },
  hlCosts:      { src: 'media/mobile-highlights.webp', sw: 1760, sh: 1020, x: 1162, y: 64, w: 380, h: 856, dark: true },
  costsPhone:   { src: 'media/form-factors-costs.webp', sw: 1880, sh: 1120, x: 216, y: 72, w: 424, h: 928, dark: true },
  costsTablet:  { src: 'media/form-factors-costs.webp', sw: 1880, sh: 1120, x: 730, y: 44, w: 924, h: 578, dark: true },
  costsLand:    { src: 'media/form-factors-costs.webp', sw: 1880, sh: 1120, x: 858, y: 739, w: 672, h: 301, dark: true },
  bootScreen:   { src: 'media/bootstrap-ink.webp',      sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: false },
  modesScreen:  { src: 'media/tablet-modes.webp',       sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: false },
  dockScreen:   { src: 'media/tablet-dock.webp',        sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: true },
  termTablet:   { src: 'media/tablet-terminal.webp',    sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: true },
  settingsTab:  { src: 'media/tablet-settings.webp',    sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: true },
  balanceTab:   { src: 'media/tablet-balance.webp',     sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: true },
  yamlTab:      { src: 'media/tablet-yaml-editor.webp', sw: 1440, sh: 940,  x: 94, y: 80, w: 1252, h: 776, dark: false },
};

// ── 确定性弹性与插值数学原语 ──
function springU(u) {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  // 轻微过冲后收稳（真实 iOS / Material Spring 手感），严格连续且在 1 处归 1
  const s = 1 - Math.exp(-6.2 * u) * Math.cos(7.6 * u);
  return s + (1 - s) * Math.pow(u, 4);
}
function hex2rgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mixHex(c1, c2, u) {
  const k = clamp(u);
  const a = hex2rgb(c1), b = hex2rgb(c2);
  const r = Math.round(a[0] + (b[0] - a[0]) * k);
  const g = Math.round(a[1] + (b[1] - a[1]) * k);
  const bl = Math.round(a[2] + (b[2] - a[2]) * k);
  return '#' + [r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('');
}
function stepKeyframes(t, kfs, fn = springU) {
  if (t <= kfs[0][0]) return kfs[0][1];
  for (let i = 0; i < kfs.length - 1; i++) {
    const [ta, va] = kfs[i], [tb, vb] = kfs[i + 1];
    if (t <= tb) {
      if (va === vb) return va;
      return lerp(va, vb, fn(clamp((t - ta) / Math.max(0.001, tb - ta))));
    }
  }
  return kfs[kfs.length - 1][1];
}
function pressPulse(t, at, d = 0.24) {
  const u = (t - at) / d;
  if (u <= 0 || u >= 1) return 0;
  return Math.sin(u * Math.PI);
}

// ── 纯函数动作封装（显式起止、任意 seek 确定）──
function fadeIn(e, t, o = {}) {
  return fromTo(
    e, t,
    { autoAlpha: 0, x: o.x || 0, y: o.y != null ? o.y : 18, scale: o.s != null ? o.s : 1 },
    { autoAlpha: o.a != null ? o.a : 1, x: 0, y: 0, scale: 1, duration: o.d || 0.52, ease: o.ease || 'power3.out' }
  );
}
function fadeOut(e, t, o = {}) {
  return fromTo(
    e, t,
    { autoAlpha: o.a0 != null ? o.a0 : 1, x: 0, y: 0 },
    { autoAlpha: 0, x: o.x || 0, y: o.y != null ? o.y : -12, duration: o.d || 0.34, ease: o.ease || 'power2.in', immediateRender: false }
  );
}
function visWhen(e, fn) {
  F((t) => {
    const on = !!fn(t);
    e.style.visibility = on ? 'visible' : 'hidden';
    e.style.opacity = on ? '1' : '0';
  });
  return e;
}
function visFade(e, t0, t1, fadeD = 0.24) {
  F((t) => {
    if (t < t0 || t > t1) { e.style.visibility = 'hidden'; e.style.opacity = '0'; return; }
    const aIn = clamp((t - t0) / fadeD);
    const aOut = t1 < 9000 ? clamp((t1 - t) / fadeD) : 1;
    const a = Math.min(aIn, aOut);
    e.style.visibility = a > 0.005 ? 'visible' : 'hidden';
    e.style.opacity = a.toFixed(3);
  });
  return e;
}
// 镜头：z 恒定 1，只沿单方向极慢横移（≤ 36px，≤ 1.8px/s），避免 ZOOM 违规
function camDrift(cam, s, dx) {
  const d = Math.max(0.5, s.end - s.start);
  const shift = Math.sign(dx) * Math.min(36, Math.abs(dx), 1.8 * d);
  cam.track(s.start, { x: 960 - shift / 2, y: 540, z: 1 }, [
    [s.start, { x: 960 + shift / 2 }, d, { ease: 'none', sfx: false }],
  ]);
}

// 工业级 3D 影棚微悬浮透视（用于实拍板与硬件外框，绝不干扰摄像头 z）
function studioFloat3D(el, t0, t1, o = {}) {
  const ry0 = o.ry0 != null ? o.ry0 : -3.4;
  const ry1 = o.ry1 != null ? o.ry1 : 2.6;
  const rx0 = o.rx0 != null ? o.rx0 : 1.4;
  const rx1 = o.rx1 != null ? o.rx1 : -0.8;
  const dyA = o.dy != null ? o.dy : 5;
  const freq = o.freq != null ? o.freq : 0.48;
  const persp = o.persp || 1850;
  F((t) => {
    const u = clamp((t - t0) / Math.max(0.5, t1 - t0));
    const ry = lerp(ry0, ry1, ease.io2(u));
    const rx = lerp(rx0, rx1, ease.io2(u));
    const dy = Math.sin((t - t0) * freq * Math.PI * 2) * dyA;
    el.style.transform = `perspective(${persp}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) translateY(${dy.toFixed(1)}px)`;
  });
}

// OLED 玻璃动态斜角高光扫光（纯渐变无背景色，零 COVER 风险）
function sweepSheen(parent, w, hgt, t0, period = 6.5, o = {}) {
  const wrap = h('div', 'abs', parent);
  px(wrap, 0, 0, w, hgt);
  css(wrap, { overflow: 'hidden', pointerEvents: 'none', borderRadius: (o.radius || 0) + 'px', zIndex: o.z != null ? o.z : 58 });
  const band = h('div', 'abs', wrap);
  const bw = Math.round(w * 0.56);
  px(band, -bw, -Math.round(hgt * 0.25), bw, Math.round(hgt * 1.5));
  const peak = o.alpha != null ? o.alpha : 0.14;
  css(band, {
    backgroundImage: `linear-gradient(108deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${(peak * 0.35).toFixed(3)}) 34%, rgba(255,255,255,${peak.toFixed(3)}) 50%, rgba(255,255,255,${(peak * 0.35).toFixed(3)}) 66%, rgba(255,255,255,0) 100%)`,
    pointerEvents: 'none',
  });
  F((t) => {
    const cyc = ((t - t0) % period + period) % period;
    const u = clamp(cyc / Math.min(2.4, period * 0.45));
    if (cyc > Math.min(2.4, period * 0.45)) {
      band.style.opacity = '0';
      band.style.transform = `translateX(${(w + bw * 1.4).toFixed(1)}px)`;
    } else {
      band.style.opacity = Math.sin(u * Math.PI).toFixed(3);
      band.style.transform = `translateX(${lerp(-bw * 0.2, w + bw * 1.3, ease.io2(u)).toFixed(1)}px)`;
    }
  });
  return wrap;
}

// ── 触控指尖与点击涟漪联动（沿平滑路径移动并按压目标按钮）──
// waypoints: [{ t, x, y, tap?: true, r?: 24, color?: '#2563eb', show?: true }]
function pointerRig(parent, waypoints, o = {}) {
  const color = o.color || '#2563eb';
  const r0 = o.r || 16;
  const g = h('div', 'abs', parent);
  px(g, 0, 0, r0 * 2, r0 * 2);
  css(g, {
    borderRadius: '50%',
    backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.10) 70%, rgba(255,255,255,0) 100%)',
    border: '2.5px solid ' + color,
    boxShadow: '0 6px 18px rgba(15,23,42,0.26)',
    pointerEvents: 'none', zIndex: o.z != null ? o.z : 64,
    visibility: 'hidden', opacity: 0,
  });
  const core = h('div', 'abs', g);
  px(core, r0 - 5, r0 - 5, 10, 10);
  css(core, {
    borderRadius: '50%',
    backgroundImage: `radial-gradient(circle, ${color} 0%, ${color} 100%)`,
    pointerEvents: 'none',
  });

  const rip = h('div', 'abs', parent);
  px(rip, 0, 0, 64, 64);
  css(rip, {
    borderRadius: '50%', border: '2.5px solid ' + color,
    pointerEvents: 'none', zIndex: (o.z != null ? o.z : 64) - 1,
    visibility: 'hidden', opacity: 0,
  });

  const tStart = o.start != null ? o.start : waypoints[0].t - 0.25;
  const tEnd = o.end != null ? o.end : waypoints[waypoints.length - 1].t + 0.65;

  F((t) => {
    if (t < tStart || t > tEnd) {
      g.style.visibility = 'hidden'; g.style.opacity = '0';
      rip.style.visibility = 'hidden'; rip.style.opacity = '0';
      return;
    }
    const fadeA = Math.min(clamp((t - tStart) / 0.2), clamp((tEnd - t) / 0.25));
    let x = waypoints[0].x, y = waypoints[0].y;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i], b = waypoints[i + 1];
      if (t >= a.t && t <= b.t) {
        const u = ease.io3(clamp((t - a.t) / Math.max(0.01, b.t - a.t)));
        x = lerp(a.x, b.x, u);
        y = lerp(a.y, b.y, u) - Math.sin(u * Math.PI) * 14;
        break;
      } else if (t > b.t) { x = b.x; y = b.y; }
    }
    // 查找当前正在触发的点击脉冲
    let p = 0, ripU = -1, rx = x, ry = y;
    for (const wp of waypoints) {
      if (!wp.tap) continue;
      const du = (t - wp.t) / 0.24;
      if (du > 0 && du < 1) p = Math.max(p, Math.sin(du * Math.PI));
      const ru = (t - wp.t) / 0.65;
      if (ru > 0 && ru < 1) { ripU = ru; rx = wp.x; ry = wp.y; }
    }
    const sc = 1 - p * 0.22;
    g.style.visibility = 'visible';
    g.style.opacity = fadeA.toFixed(3);
    g.style.left = (x - r0).toFixed(1) + 'px';
    g.style.top = (y - r0).toFixed(1) + 'px';
    g.style.transform = `scale(${sc.toFixed(3)})`;
    if (ripU >= 0) {
      rip.style.visibility = 'visible';
      rip.style.left = (rx - 32).toFixed(1) + 'px';
      rip.style.top = (ry - 32).toFixed(1) + 'px';
      rip.style.opacity = ((1 - ripU) * 0.85 * fadeA).toFixed(3);
      rip.style.transform = `scale(${(0.38 + ripU * 1.15).toFixed(3)})`;
    } else {
      rip.style.visibility = 'hidden'; rip.style.opacity = '0';
    }
  });
  return g;
}

// ── 图片载入（纳入 PENDING，确保渲染前解码完成）──
function preloadUrl(src) {
  (window.PENDING = window.PENDING || []).push(new Promise((res) => {
    const pre = new Image();
    pre.onload = () => res();
    pre.onerror = () => res();
    pre.src = src;
    if (pre.complete) res();
  }));
}
function mkImg(src, parent, o = {}) {
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  let done;
  const p = new Promise((res) => { done = res; });
  img.addEventListener('load', done, { once: true });
  img.addEventListener('error', () => { img.style.visibility = 'hidden'; done(); }, { once: true });
  (window.PENDING = window.PENDING || []).push(p);
  css(img, {
    position: 'absolute', display: 'block', maxWidth: 'none',
    left: (o.x || 0) + 'px', top: (o.y || 0) + 'px', width: o.w + 'px', height: o.h + 'px',
    objectFit: o.fit || 'cover', objectPosition: o.pos || '50% 50%',
    ...(o.radius ? { borderRadius: o.radius + 'px' } : {}),
    ...(o.opacity != null ? { opacity: o.opacity } : {}),
  });
  img.src = src;
  parent.appendChild(img);
  if (img.complete) done();
  return img;
}

function studioPlate(src, parent, x, y, w, hgt, o = {}) {
  const cls = o.seamless ? 'studio-seamless' : 'studio-plate';
  const wrap = h('div', cls, parent);
  px(wrap, x, y, w, hgt);
  if (o.radius != null) css(wrap, { borderRadius: o.radius + 'px' });
  if (o.bg) css(wrap, { background: o.bg });
  if (o.name) wrap.dataset.name = o.name;
  const img = mkImg(src, wrap, { x: 0, y: 0, w, h: hgt, fit: o.fit || 'cover', pos: o.pos || '50% 50%' });
  return { wrap, img };
}

function cropImg(cropKey, parent, x, y, w, hgt, radius = 0, mode = 'cover') {
  const c = typeof cropKey === 'string' ? CROPS[cropKey] : cropKey;
  const wrap = h('div', 'abs', parent);
  px(wrap, x, y, w, hgt);
  const k = mode === 'contain' ? Math.min(w / c.w, hgt / c.h) : Math.max(w / c.w, hgt / c.h);
  const W = c.sw * k, H = c.sh * k;
  const L = -c.x * k + (w - c.w * k) / 2, Top = -c.y * k + (hgt - c.h * k) / 2;
  css(wrap, {
    overflow: 'hidden', borderRadius: radius + 'px',
    backgroundColor: c.dark ? '#151517' : '#ffffff',
    backgroundImage: `url("${c.src}")`, backgroundRepeat: 'no-repeat',
    backgroundSize: `${W.toFixed(2)}px ${H.toFixed(2)}px`,
    backgroundPosition: `${L.toFixed(2)}px ${Top.toFixed(2)}px`,
  });
  preloadUrl(c.src);
  return { wrap };
}

// ── 精准线性矢量图标（纯 SVG，无 emoji）──
const ICONS = {
  folder:  '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file:    '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  code:    '<path d="m9 18-6-6 6-6M15 6l6 6-6 6"/>',
  term:    '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  shield:  '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.6 12.1 2.2 2.2 4.4-4.6"/>',
  lock:    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  monitor: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20h7M12 16.5V20"/><path d="m14 10 5 4-2.3.6L15.5 17z" fill="currentColor" stroke="none"/>',
  hook:    '<path d="M13 3v11a4.5 4.5 0 1 1-4.5-4.5"/><circle cx="13" cy="3" r="1.4" fill="currentColor"/>',
  chip:    '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/>',
  box:     '<path d="M12 3 3 7.5v9L12 21l9-4.5v-9z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  zip:     '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M10 3v2h4V3M10 7v2h4V7M10 11v2h4v-2"/><rect x="10" y="14" width="4" height="4" rx="1"/>',
  play:    '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  film:    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>',
  arrowL:  '<path d="m14 6-6 6 6 6"/>',
  arrowR:  '<path d="m10 6 6 6-6 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/>',
  search:  '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  plus:    '<path d="M12 5v14M5 12h14"/>',
  menu:    '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  gear:    '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  bell:    '<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9M10 19a2 2 0 0 0 4 0"/>',
  globe:   '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/>',
  target:  '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  chat:    '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4z"/>',
  clock:   '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  check:   '<path d="m6 12.5 4 4L18 8"/>',
  cross:   '<path d="M6 6l12 12M18 6 6 18"/>',
  send:    '<path d="M12 19V5M6 11l6-6 6 6"/>',
  key:     '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v4M15 12v2.5"/>',
  bolt:    '<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
  trash:   '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
  edit:    '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  home:    '<path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
  user:    '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  dots:    '<circle cx="6" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  dotsV:   '<circle cx="12" cy="6" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="18" r="1.5" fill="currentColor" stroke="none"/>',
  image:   '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6" fill="currentColor" stroke="none"/><path d="m21 15-5-5-8 8"/>',
  layers:  '<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
  extLink: '<path d="M14 5h5v5M19 5l-9 9M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
  clip:    '<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>',
  hash:    '<path d="M4 9h16M4 15h16M10 4 8 20M16 4l-2 16"/>',
  db:      '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  sliders: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="17" r="2" fill="currentColor"/>',
  btw:     '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>',
  chevD:   '<path d="m7 10 5 5 5-5"/>',
};

function svgIcon(kind, parent, x, y, size, color = '#f5f7fb', sw = 1.8) {
  const s = svg('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
  css(s, { position: 'absolute', left: x + 'px', top: y + 'px', color, overflow: 'visible' });
  s.innerHTML = ICONS[kind] || ICONS.file;
  return s;
}

// 在已有 SVG 容器内绘制缩放图标
function sIcon(parentSvg, kind, x, y, size, color = '#f5f7fb', sw = 1.9) {
  const g = svg('g', {
    transform: `translate(${x} ${y}) scale(${(size / 24).toFixed(4)})`,
    fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }, parentSvg);
  g.style.color = color;
  g.innerHTML = ICONS[kind] || ICONS.file;
  return g;
}

function sTxt(parentSvg, str, x, y, o = {}) {
  const el = svg('text', {
    x, y,
    fill: o.color || '#f5f7fb',
    'text-anchor': o.anchor || 'start',
    'dominant-baseline': o.base || 'central',
    style: `font: ${o.weight || 500} ${o.fs || 14}px ${o.font || '"Sans SC", "Inter"'}${o.ls ? ';letter-spacing:' + o.ls : ''}`,
  }, parentSvg);
  el.textContent = str;
  return el;
}

function whaleGlyph(parent, x, y, w, color = '#ffffff') {
  const hgt = w * 17 / 25;
  const s = svg('svg', { viewBox: '-1 -0.5 25 17', width: w, height: hgt, style: `position:absolute;left:${x}px;top:${y}px;overflow:visible;display:block` }, parent);
  svg('path', { d: WHALE_D, fill: color }, s);
  return s;
}

function sWhale(parentSvg, x, y, w, color = '#ffffff') {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${(w / 24).toFixed(4)})` }, parentSvg);
  svg('path', { d: WHALE_D, fill: color }, g);
  return g;
}

function appIcon(parent, x, y, size, radius) {
  return mkImg('media/icon.svg', parent, { x, y, w: size, h: size, fit: 'contain', radius: radius != null ? radius : Math.round(size * 0.24) });
}

function textDiv(parent, txt, x, y, w, hgt, o = {}) {
  const d = h('div', o.cls || 'abs', parent, o.html != null ? o.html : esc(txt));
  px(d, x, y, w, hgt);
  css(d, {
    fontSize: (o.fs || 24) + 'px', fontWeight: o.weight || 500,
    fontFamily: o.font || '"Sans SC", "Inter"', color: o.color || '#f5f7fb',
    lineHeight: o.lh ? (o.lh + 'px') : (hgt + 'px'), textAlign: o.align || 'left',
    whiteSpace: o.wrap ? 'normal' : 'nowrap', overflow: o.clip ? 'hidden' : 'visible',
    ...(o.ls ? { letterSpacing: o.ls } : {}),
  });
  if (o.name) d.dataset.name = o.name;
  return d;
}

function pillTag(parent, txt, x, y, w, hgt, o = {}) {
  const dark = o.dark !== false;
  const d = textDiv(parent, txt, x, y, w, hgt, {
    fs: o.fs || 24, weight: o.weight || 600, align: 'center',
    color: o.color || (dark ? '#e2e8f0' : '#0f1115'), font: o.font || '"Sans SC", "Inter"',
  });
  css(d, {
    background: o.bg || (dark ? '#1f2533' : '#ffffff'),
    border: (o.bw != null ? o.bw : 1) + 'px solid ' + (o.border || (dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)')),
    borderRadius: (o.radius != null ? o.radius : Math.round(hgt / 2)) + 'px',
    boxShadow: o.shadow === false ? 'none' : (dark ? '0 8px 20px rgba(0,0,0,0.34)' : '0 6px 16px rgba(15,23,42,0.07)'),
  });
  return d;
}

function sceneHeader(parent, eyebrow, title, x, y, w, dark = true) {
  const g = h('div', 'abs', parent);
  px(g, x, y, w, 92);
  textDiv(g, eyebrow, 0, 0, w, 30, {
    fs: 24, weight: 700, font: '"Inter", "Sans SC"', ls: '0.08em',
    color: dark ? '#6ea2ff' : '#1d4ed8', lh: 30,
  });
  textDiv(g, title, 0, 34, w, 54, {
    fs: 42, weight: 800, color: dark ? '#f8fafc' : '#0f1115', lh: 52,
  });
  return g;
}

function glossNote(parent, term, title, body, x, y, w, hgt, dark = true) {
  const g = h('div', 'abs ' + (dark ? 'gloss-dark' : 'gloss-light'), parent);
  px(g, x, y, w, hgt);
  g.dataset.gloss = term;
  g.dataset.name = term + ' 术语注解';
  textDiv(g, title, 22, 14, w - 44, 34, { fs: 25, weight: 700, color: dark ? '#7bb0ff' : '#1d4ed8', lh: 34 });
  textDiv(g, body, 22, 52, w - 44, hgt - 64, { fs: 23, weight: 400, color: dark ? '#cbd5e1' : '#334155', lh: 31, wrap: true });
  return g;
}

function touchDot(parent, cx, cy, t, r = 26, color = '#6ea2ff') {
  const d = h('div', 'abs', parent);
  px(d, cx - r, cy - r, r * 2, r * 2);
  css(d, {
    borderRadius: '50%', background: 'rgba(37,99,235,0.14)', border: '2.5px solid ' + color,
    opacity: 0, visibility: 'hidden', transformOrigin: '50% 50%', zIndex: 55,
  });
  F((now) => {
    const u = (now - t) / 0.72;
    if (u < 0 || u > 1) { d.style.visibility = 'hidden'; d.style.opacity = '0'; return; }
    d.style.visibility = 'visible';
    d.style.opacity = (0.95 * (1 - u)).toFixed(3);
    d.style.transform = `scale(${(0.42 + u * 1.45).toFixed(3)})`;
  });
  return d;
}

// ── CNC 阳极氧化旗舰手机机身（含实时高光扫光与原生圆角内屏）──
function phoneMockup(parent, o = {}) {
  const x = o.x || 0, y = o.y || 0, w = o.w || 392, hgt = o.h || 816;
  const r = o.radius || Math.round(Math.min(w, hgt) * 0.118);
  const bz = o.bezel || 12;
  const dark = o.dark !== false;
  const outer = h('div', 'hw-outer' + (dark ? '' : ' hw-light'), parent);
  px(outer, x, y, w, hgt);
  css(outer, { borderRadius: r + 'px' });
  outer.dataset.name = o.name || 'Android 旗舰手机机身';

  const antPos = [
    [0, hgt * 0.14, 5, 3], [w - 5, hgt * 0.14, 5, 3],
    [0, hgt * 0.86, 5, 3], [w - 5, hgt * 0.86, 5, 3],
  ];
  const antennas = antPos.map(([ax, ay, aw, ah]) => {
    const a = h('div', 'hw-antenna', outer);
    px(a, ax, ay, aw, ah);
    return a;
  });
  const bVol = h('div', 'hw-btn', outer); px(bVol, w - 1, Math.round(hgt * 0.21), 4, Math.round(hgt * 0.115));
  const bPwr = h('div', 'hw-btn', outer); px(bPwr, w - 1, Math.round(hgt * 0.36), 4, Math.round(hgt * 0.068));

  const bezel = h('div', 'hw-bezel', outer);
  px(bezel, 5, 5, w - 10, hgt - 10);
  css(bezel, { borderRadius: (r - 5) + 'px' });

  const sw = w - bz * 2, sh = hgt - bz * 2;
  const screen = h('div', 'hw-screen', bezel);
  px(screen, bz - 5, bz - 5, sw, sh);
  css(screen, { borderRadius: (r - bz) + 'px', background: o.bg || (dark ? '#151517' : '#ffffff') });

  let camDot = null;
  if (o.cam !== false) {
    const cs = o.camSize || 14;
    camDot = h('div', 'abs', screen);
    if (o.camSide === 'left') px(camDot, 13, Math.round(sh / 2 - cs / 2), cs, cs);
    else px(camDot, Math.round(sw / 2 - cs / 2), 11, cs, cs);
    css(camDot, {
      borderRadius: '50%', background: '#05070b',
      boxShadow: 'inset 0 0 0 2.5px #1a2333, 0 0 0 1px rgba(255,255,255,0.06)', zIndex: 60,
    });
    const glint = h('div', 'abs', camDot);
    px(glint, Math.round(cs * 0.28), Math.round(cs * 0.25), 3.5, 3.5);
    css(glint, { borderRadius: '50%', background: 'rgba(110,162,255,0.55)' });
  }

  const sheen = h('div', 'hw-sheen', screen);
  px(sheen, 0, 0, sw, sh);
  css(sheen, { zIndex: 58 });
  if (o.sweep !== false) sweepSheen(screen, sw, sh, o.sweepT0 || 0, o.sweepPeriod || 7.2, { radius: r - bz, alpha: dark ? 0.11 : 0.22, z: 59 });

  return { outer, bezel, screen, w: sw, h: sh, x, y, outerW: w, outerH: hgt, camDot, bVol, bPwr, antennas, sheen };
}

// ── CNC 阳极氧化旗舰平板机身（对齐 README 官方平板比例）──
function tabletMockup(parent, o = {}) {
  const x = o.x || 0, y = o.y || 0, w = o.w || 1020, hgt = o.h || 668;
  const r = o.radius || 32, bz = o.bezel || 14;
  const dark = o.dark !== false;
  const outer = h('div', 'hw-outer' + (dark ? '' : ' hw-light'), parent);
  px(outer, x, y, w, hgt);
  css(outer, { borderRadius: r + 'px' });
  outer.dataset.name = o.name || 'Android 旗舰平板机身';

  const bVol = h('div', 'hw-btn-top', outer); px(bVol, Math.round(w * 0.78), -3, 72, 4);
  const bPwr = h('div', 'hw-btn-top', outer); px(bPwr, Math.round(w * 0.87), -3, 44, 4);

  const bezel = h('div', 'hw-bezel', outer);
  px(bezel, 5, 5, w - 10, hgt - 10);
  css(bezel, { borderRadius: (r - 5) + 'px' });

  const cam = h('div', 'abs', bezel);
  px(cam, Math.round((w - 10) / 2 - 4), 3, 8, 8);
  css(cam, { borderRadius: '50%', background: '#141a26', boxShadow: 'inset 0 0 0 1.5px #2c3a54', zIndex: 62 });

  const sw = w - bz * 2, sh = hgt - bz * 2;
  const screen = h('div', 'hw-screen', bezel);
  px(screen, bz - 5, bz - 5, sw, sh);
  css(screen, { borderRadius: (r - bz) + 'px', background: o.bg || (dark ? '#151517' : '#ffffff') });

  const sheen = h('div', 'hw-sheen', screen);
  px(sheen, 0, 0, sw, sh);
  css(sheen, { zIndex: 58 });
  if (o.sweep !== false) sweepSheen(screen, sw, sh, o.sweepT0 || 0, o.sweepPeriod || 7.6, { radius: r - bz, alpha: dark ? 0.10 : 0.20, z: 59 });

  return { outer, bezel, screen, w: sw, h: sh, x, y, outerW: w, outerH: hgt };
}

// ── 3D 悬浮磁吸键盘底座（对齐 tablet-keyboard-3d.webp 工业质感）──
function cantileverKeyboard3D(parent, x, y, w, o = {}) {
  const hgt = o.h || Math.round(w * 0.30);
  const stage = h('div', 'abs kbd3d-stage', parent);
  px(stage, x, y, w, hgt + 44);
  stage.dataset.name = o.name || '3D 磁吸实体键盘底座';

  const hinge = h('div', 'abs', stage);
  px(hinge, Math.round(w * 0.10), -6, Math.round(w * 0.80), 14);
  css(hinge, {
    borderRadius: '7px',
    background: 'linear-gradient(180deg, #4b5362 0%, #1d222b 58%, #0d1016 100%)',
    boxShadow: '0 6px 14px rgba(0,0,0,0.65)',
  });

  const deck = h('div', 'kbd3d-deck', stage);
  px(deck, 0, 4, w, hgt);

  const padX = Math.round(w * 0.042);
  const padTop = Math.round(hgt * 0.075);
  const keyAreaH = Math.round(hgt * 0.65);
  const well = h('div', 'abs', deck);
  px(well, padX - 8, padTop - 6, w - padX * 2 + 16, keyAreaH + 12);
  css(well, { background: '#11141a', borderRadius: '12px', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.75)' });

  const availW = w - padX * 2;
  const rows = [
    [{ l: 'Esc', u: 1.2 }, ...'1234567890-='.split('').map((c) => ({ l: c, u: 1 })), { l: 'Del', u: 1.6 }],
    [{ l: 'Tab', u: 1.5 }, ...'QWERTYUIOP'.split('').map((c) => ({ l: c, u: 1 })), { l: '[', u: 1 }, { l: ']', u: 1 }, { l: '\\', u: 1.3 }],
    [{ l: 'Caps', u: 1.8 }, ...'ASDFGHJKL'.split('').map((c) => ({ l: c, u: 1 })), { l: ';', u: 1 }, { l: "'", u: 1 }, { l: 'Enter', u: 2.0 }],
    [{ l: 'Shift', u: 2.3 }, ...'ZXCVBNM'.split('').map((c) => ({ l: c, u: 1 })), { l: ',', u: 1 }, { l: '.', u: 1 }, { l: '/', u: 1 }, { l: 'ShiftR', txt: 'Shift', u: 2.5 }],
    [{ l: 'Ctrl', u: 1.7 }, { l: 'Alt', u: 1.4 }, { l: 'Space', txt: '', u: 6.4 }, { l: 'AltR', txt: 'Alt', u: 1.3 }, { l: 'L', txt: '<', u: 1.0 }, { l: 'D', txt: 'v', u: 1.0 }, { l: 'R', txt: '>', u: 1.0 }],
  ];

  const rowH = keyAreaH / rows.length;
  const keys = { stage, deck };
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    const sumU = row.reduce((a, k) => a + k.u, 0);
    const unit = availW / sumU;
    let cx = padX;
    for (const sp of row) {
      const kw = Math.max(24, unit * sp.u - 6);
      const kh = rowH - 6;
      const kd = h('div', 'kbd3d-key', deck);
      px(kd, cx + 3, padTop + r * rowH + 3, kw, kh);
      const disp = sp.txt != null ? sp.txt : sp.l;
      if (disp) {
        const ksvg = svg('svg', { viewBox: `0 0 ${kw} ${kh}`, width: kw, height: kh, style: 'position:absolute;left:0;top:0;display:block' }, kd);
        const fs = disp.length > 2 ? Math.min(15, kh * 0.44) : Math.min(17, kh * 0.50);
        const tx = svg('text', {
          x: (kw / 2).toFixed(1), y: (kh / 2 + 1).toFixed(1),
          'text-anchor': 'middle', 'dominant-baseline': 'central',
          fill: '#cfd6e4', style: `font: 600 ${fs.toFixed(1)}px "Inter", "Mono"`,
        }, ksvg);
        tx.textContent = disp;
      }
      keys[sp.l] = kd;
      cx += unit * sp.u;
    }
  }

  const tpW = Math.round(w * 0.34), tpH = Math.round(hgt * 0.21);
  const tp = h('div', 'abs', deck);
  px(tp, Math.round((w - tpW) / 2), Math.round(padTop + keyAreaH + (hgt - padTop - keyAreaH - tpH) * 0.55), tpW, tpH);
  css(tp, {
    borderRadius: '10px',
    background: 'linear-gradient(180deg, #252a34 0%, #1d2129 100%)',
    border: '1px solid rgba(255,255,255,0.09)',
    boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.45)',
  });

  keys.ctrl = keys.Ctrl; keys.shift = keys.Shift; keys.i = keys.I;
  return keys;
}

function pressKey3D(kd, t, tRel, hi = '#2563eb') {
  if (!kd) return;
  fromTo(kd, t, { y: 0 }, { y: 3, duration: 0.06, ease: 'power2.out', immediateRender: false });
  fromTo(kd, t + 0.08, { y: 3 }, { y: 0, duration: 0.18, ease: 'back.out(2)', immediateRender: false });
  fromTo(kd, t,
    { background: 'linear-gradient(180deg, #2d323c 0%, #21252d 100%)', borderColor: 'rgba(255,255,255,0.10)' },
    { background: hi, borderColor: '#93c5fd', duration: 0.05, immediateRender: false }
  );
  fromTo(kd, tRel,
    { background: hi, borderColor: '#93c5fd' },
    { background: 'linear-gradient(180deg, #2d323c 0%, #21252d 100%)', borderColor: 'rgba(255,255,255,0.10)', duration: 0.22, immediateRender: false }
  );
}

// ── Android 状态栏与手势条（DOM 封装）──
function statusBar(screen, w, o = {}) {
  const dark = o.dark !== false;
  const b = h('div', 'abs', screen);
  px(b, 0, 0, w, 38);
  css(b, { zIndex: 35, pointerEvents: 'none' });
  const s = svg('svg', { viewBox: `0 0 ${w} 38`, width: w, height: 38, style: 'display:block' }, b);
  sStatusBar(s, w, { dark, time: o.time || '10:53', tablet: o.tablet });
  return b;
}

function gestureBar(screen, w, hgt, dark = true) {
  const g = h('div', 'abs', screen);
  px(g, Math.round(w / 2 - 64), hgt - 11, 128, 4.5);
  css(g, { borderRadius: '3px', background: dark ? 'rgba(255,255,255,0.46)' : 'rgba(15,17,21,0.36)', zIndex: 35 });
  return g;
}

// ── DSHU 品牌组合标（对齐 hero-dark.webp 左上角 deepseek HARNESS UNCENSORED）──
function brandLockup(parent, x, y, dark = true, scale = 1) {
  const g = h('div', 'abs', parent);
  px(g, x, y, Math.round(350 * scale), Math.round(64 * scale));
  const ws = Math.round(44 * scale);
  whaleGlyph(g, 0, Math.round(6 * scale), ws, dark ? '#ffffff' : '#0f1115');
  const tx = ws + Math.round(12 * scale);
  textDiv(g, 'deepseek', tx, 0, Math.round(170 * scale), Math.round(30 * scale), {
    fs: Math.max(22, Math.round(25 * scale)), weight: 800, font: '"Inter"',
    color: dark ? '#ffffff' : '#0f1115', lh: Math.round(30 * scale),
  });
  const ty = Math.round(33 * scale);
  const bh = Math.round(26 * scale);
  const h1 = textDiv(g, 'HARNESS', tx, ty, Math.round(122 * scale), bh, {
    fs: Math.max(22, Math.round(22 * scale)), weight: 800, font: '"Inter"',
    color: dark ? '#0b0e16' : '#ffffff', align: 'center', lh: bh,
  });
  css(h1, { background: dark ? '#e2e8f0' : '#0f1115', borderRadius: '4px' });
  const h2 = textDiv(g, 'UNCENSORED', tx + Math.round(128 * scale), ty, Math.round(176 * scale), bh, {
    fs: Math.max(22, Math.round(22 * scale)), weight: 800, font: '"Inter"',
    color: '#ffffff', align: 'center', lh: bh,
  });
  css(h2, { background: '#2563eb', borderRadius: '4px' });
  return g;
}

// ============================================================================
// 像素级 DSHU 官方界面 SVG 渲染原语（严格对齐 12 张官方实拍图与原生 Kotlin/React 源码）
// 优势：在真实手机/平板比例内保留像素级字号、图标、圆角与留白；支持 <clipPath> 丝滑抽屉/面板滑动且零 CLIP 误报。
// ============================================================================
function dshuTheme(dark = true) {
  return dark ? {
    dark: true, paper: '#151517', sidebar: '#191a1e', card: '#1e1f24', card2: '#25272e',
    surface: '#202126', hairline: '#2e3038', ink: '#f5f7fb', minor: '#949ba6', muted: '#6b7280',
    accent: '#6ea2ff', accentSolid: '#2563eb', accentSoft: '#192742', accentBorder: '#3b82f6',
    green: '#4ade80', greenSoft: '#142b21', red: '#f87171', redSoft: '#2d181c', amber: '#facc15', amberSoft: '#2e2511',
    track: '#1d1f26', pillActive: '#2c303a', pillShadow: 'rgba(0,0,0,0.45)',
  } : {
    dark: false, paper: '#ffffff', sidebar: '#f7f8fa', card: '#ffffff', card2: '#f5f6f8',
    surface: '#ffffff', hairline: '#e4e7ee', ink: '#0f1115', minor: '#61666b', muted: '#94a3b8',
    accent: '#2563eb', accentSolid: '#2563eb', accentSoft: '#eef4ff', accentBorder: '#93c5fd',
    green: '#15803d', greenSoft: '#ecfdf5', red: '#dc2626', redSoft: '#fef2f2', amber: '#a16207', amberSoft: '#fffbeb',
    track: '#f1f3f6', pillActive: '#ffffff', pillShadow: 'rgba(15,23,42,0.12)',
  };
}

function sStatusBar(parentSvg, w, o = {}) {
  const dark = o.dark !== false;
  const col = dark ? '#f1f5f9' : '#0f1115';
  const y = o.y || 0;
  const g = svg('g', {}, parentSvg);
  sTxt(g, o.time || (o.tablet ? '13:37 12月30日 周三' : '10:53'), 18, y + 18, { fs: 13.5, weight: 600, font: '"Inter", "Sans SC"', color: col });
  const rx = w - 102;
  for (let i = 0; i < 4; i++) svg('rect', { x: rx + i * 5.2, y: y + 19 - i * 2.5, width: 3.4, height: 4.5 + i * 2.5, rx: 0.9, fill: col }, g);
  svg('path', { d: `M${rx + 25} ${y + 15.5}a8.5 8.5 0 0 1 11 0M${rx + 27.5} ${y + 18.5}a4.5 4.5 0 0 1 6 0`, fill: 'none', stroke: col, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g);
  svg('rect', { x: rx + 42, y: y + 11.5, width: 24, height: 12, rx: 3, fill: 'none', stroke: col, 'stroke-width': 1.3 }, g);
  svg('rect', { x: rx + 44, y: y + 13.5, width: 19, height: 8, rx: 1.6, fill: '#22c55e' }, g);
  svg('rect', { x: rx + 67, y: y + 15, width: 2, height: 5, rx: 0.8, fill: col }, g);
  sTxt(g, '100%', rx + 72, y + 18, { fs: 10.5, weight: 600, font: '"Inter"', color: col });
  return g;
}

function sBrandLockup(parentSvg, x, y, dark = true, scale = 1) {
  const g = svg('g', { transform: `translate(${x} ${y}) scale(${scale})` }, parentSvg);
  sWhale(g, 0, 4, 24, dark ? '#ffffff' : '#0f1115');
  sTxt(g, 'deepseek', 30, 8, { fs: 15, weight: 800, font: '"Inter"', color: dark ? '#ffffff' : '#0f1115' });
  svg('rect', { x: 30, y: 17, width: 52, height: 13.5, rx: 2.5, fill: dark ? '#e2e8f0' : '#0f1115' }, g);
  sTxt(g, 'HARNESS', 56, 24, { fs: 8.8, weight: 800, font: '"Inter"', color: dark ? '#0f1115' : '#ffffff', anchor: 'middle' });
  svg('rect', { x: 85, y: 17, width: 70, height: 13.5, rx: 2.5, fill: '#2563eb' }, g);
  sTxt(g, 'UNCENSORED', 120, 24, { fs: 8.6, weight: 800, font: '"Inter"', color: '#ffffff', anchor: 'middle' });
  return g;
}

// 像素级 PanelTabs（对齐 PanelTabs.kt：平滑滑条 + 标签 RGB 混色）
function sPanelTabs(parentSvg, w, y, o = {}) {
  const th = dshuTheme(o.dark !== false);
  const hgt = o.h || 44;
  const g = svg('g', {}, parentSvg);
  svg('rect', { x: 0, y, width: w, height: hgt, fill: th.paper }, g);
  if (o.divider !== false) svg('line', { x1: 0, y1: y + hgt, x2: w, y2: y + hgt, stroke: th.hairline, 'stroke-width': 1 }, g);

  if (o.leftIcon !== 'none') sIcon(g, o.leftIcon || 'sidebar', 16, y + Math.round(hgt / 2 - 9), 18, th.minor, 1.8);
  if (o.rightIcon !== 'none') sIcon(g, o.rightIcon || 'dots', w - 34, y + Math.round(hgt / 2 - 9), 18, th.minor, 1.8);

  const cw = Math.min(90, Math.floor((w - 104) / 3));
  const sx = (w - cw * 3) / 2;
  const names = ['文件', '开发', '终端'];
  const lbls = names.map((nm, i) => sTxt(g, nm, sx + (i + 0.5) * cw, y + hgt / 2 - 1, {
    fs: o.fs || 15.5, weight: 600, color: th.minor, anchor: 'middle',
  }));
  const pw = Math.min(34, Math.round(cw * 0.44));
  const ind = svg('rect', { x: sx + cw * 1.5 - pw / 2, y: y + hgt - 3.5, width: pw, height: 3, rx: 1.5, fill: th.accent }, g);

  const setPos = (pos) => {
    const cl = clamp(pos, 0, 2);
    const cx = sx + (cl + 0.5) * cw;
    ind.setAttribute('x', (cx - pw / 2).toFixed(2));
    lbls.forEach((lb, i) => {
      const amt = clamp(1 - Math.abs(i - cl), 0, 1);
      lb.setAttribute('fill', mixHex(th.minor, th.accent, amt));
    });
  };
  setPos(o.active != null ? o.active : 1);
  return { g, setPos, centers: [sx + cw * 0.5, sx + cw * 1.5, sx + cw * 2.5], y: y + hgt / 2 };
}

// ── 1. 像素级 DSHU 首页 UI（支持 phone / landscape / tablet 三套形态 + 抽屉/底部面板/右栏动画）──
function dshuHomeUI(parent, w, hgt, o = {}) {
  const dark = o.dark === true;
  const variant = o.variant || 'phone';
  const th = dshuTheme(dark);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const cid = nextUid('hc');
  const defs = svg('defs', {}, s);
  const cp = svg('clipPath', { id: cid }, defs);
  svg('rect', { x: 0, y: 0, width: w, height: hgt }, cp);

  const root = svg('g', { 'clip-path': `url(#${cid})` }, s);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: th.paper }, root);

  const statusH = o.status === false ? 0 : 34;
  if (o.status !== false) sStatusBar(root, w, { dark, time: o.time || (variant === 'tablet' ? '13:37 12月30日 周三' : variant === 'landscape' ? '9:59' : '10:45'), tablet: variant === 'tablet' });

  const tabH = variant === 'landscape' ? 36 : 44;
  const tabs = o.tabs === false ? null : sPanelTabs(root, w, statusH, {
    dark, h: tabH, active: 1, divider: false,
    leftIcon: variant === 'tablet' ? 'none' : 'sidebar',
    rightIcon: variant === 'tablet' ? 'none' : (o.rightIcon || 'none'),
    fs: variant === 'landscape' ? 14 : 15.5,
  });

  const topY = statusH + (tabs ? tabH : 0);
  const api = { svg: s, root, tabs };

  // ── 通用首页主内容画布生成器（精确对齐 form-factors-home.webp / tablet-dock.webp）──
  const buildHeroComposer = (host, cx, cy, cw, compact = false) => {
    const heroG = svg('g', {}, host);
    const whaleW = compact ? 30 : (variant === 'phone' ? 54 : 36);
    if (variant === 'phone') {
      sWhale(heroG, cx + cw / 2 - whaleW / 2, cy, whaleW, th.ink);
      sTxt(heroG, '更自由的探索未至之境', cx + cw / 2, cy + 56, { fs: 21, weight: 700, color: th.ink, anchor: 'middle' });
    } else {
      const tw = compact ? 186 : 216;
      const sx = cx + cw / 2 - (whaleW + 10 + tw) / 2;
      sWhale(heroG, sx, cy + 4, whaleW, th.ink);
      sTxt(heroG, '更自由的探索未至之境', sx + whaleW + 10, cy + 16, { fs: compact ? 20 : 23, weight: 700, color: th.ink });
    }

    // 工作区 + 模式胶囊（对齐截图位置：手机左右对称，平板/横屏左对齐贴着输入框）
    const pillY = variant === 'phone' ? cy + 92 : cy + (compact ? 42 : 52);
    const pillH = compact ? 28 : 32;
    const wsW = compact ? 104 : 124, mdW = compact ? 74 : 88;
    const wsX = cx;
    const mdX = variant === 'phone' ? (cx + cw - mdW) : (cx + wsW + 10);

    const drawSelPill = (px0, pw, ic, lbl, tint = false) => {
      const pg = svg('g', {}, heroG);
      if (variant === 'phone') {
        svg('rect', { x: px0, y: pillY, width: pw, height: pillH, rx: 10, fill: th.surface, stroke: th.hairline, 'stroke-width': 1 }, pg);
      }
      sIcon(pg, ic, px0 + 9, pillY + (pillH - 14) / 2, 14, tint ? th.accent : th.minor, 1.8);
      sTxt(pg, lbl, px0 + 28, pillY + pillH / 2, { fs: 13, weight: 500, color: tint ? th.accent : th.ink });
      sIcon(pg, 'chevD', px0 + pw - 18, pillY + (pillH - 12) / 2, 12, th.muted, 1.8);
      return pg;
    };
    drawSelPill(wsX, wsW, 'folder', o.workspace || '默认工作区', variant === 'tablet');
    drawSelPill(mdX, mdW, 'hash', o.mode || '缺省', false);

    // 主输入框 Composer（精确圆角 18px、底部 + / 完全权限 / 1214 模型 / 蓝圆发送键）
    const compY = pillY + pillH + (compact ? 8 : 12);
    const compH = compact ? 86 : (variant === 'phone' ? 114 : 112);
    const compRect = svg('rect', {
      x: cx, y: compY, width: cw, height: compH, rx: 18,
      fill: dark ? '#202126' : '#ffffff', stroke: th.hairline, 'stroke-width': 1.2,
    }, heroG);
    const draftStr = o.draft || '描述你想要构建的内容，/ 调用指令，@ 文件或对话';
    const draftEl = sTxt(heroG, draftStr, cx + 16, compY + 24, {
      fs: compact ? 13.5 : 14.5, weight: o.draft ? 500 : 400, color: o.draft ? th.ink : th.muted,
    });
    // 底部工具行（像素级对齐 tablet-dock.webp 与 form-factors-home.webp：窄宽自动收敛为图标，宽屏展开模型标签）
    const botY = compY + compH - 22;
    svg('circle', { cx: cx + 22, cy: botY, r: 12, fill: dark ? '#2b2d34' : '#f3f4f6' }, heroG);
    sIcon(heroG, 'plus', cx + 15, botY - 7, 14, th.ink, 2);
    if (cw >= 520) {
      sIcon(heroG, 'shield', cx + 44, botY - 7, 14, th.minor, 1.7);
      sTxt(heroG, '完全权限', cx + 62, botY, { fs: 12, color: th.minor });
      sIcon(heroG, 'chevD', cx + 114, botY - 6, 12, th.muted, 1.7);
      svg('rect', { x: cx + cw - 252, y: botY - 9, width: 36, height: 18, rx: 5, fill: th.accentSoft }, heroG);
      sTxt(heroG, '1214', cx + cw - 234, botY, { fs: 10, weight: 700, font: '"Inter"', color: th.accent, anchor: 'middle' });
      sTxt(heroG, 'DeepSeek-V4.1-Flash Max', cx + cw - 208, botY, { fs: 12, font: '"Inter"', color: th.minor });
      sIcon(heroG, 'chevD', cx + cw - 54, botY - 6, 12, th.muted, 1.7);
    } else if (cw >= 320) {
      sIcon(heroG, 'shield', cx + 44, botY - 7, 14, th.minor, 1.7);
      sIcon(heroG, 'chevD', cx + 60, botY - 6, 12, th.muted, 1.7);
      sIcon(heroG, 'db', cx + cw - 78, botY - 7, 14, th.minor, 1.7);
      sIcon(heroG, 'chevD', cx + cw - 60, botY - 6, 12, th.muted, 1.7);
    }
    // 圆形蓝底发送箭头按钮
    svg('circle', { cx: cx + cw - 22, cy: botY, r: 14, fill: th.accentSolid, opacity: o.draft ? 1 : 0.62 }, heroG);
    sIcon(heroG, 'send', cx + cw - 29, botY - 7, 14, '#ffffff', 2.2);

    // 三个方形圆角快捷按钮：随问 · 旁问 · 目标（像素级对齐 form-factors-home.webp / tablet-dock.webp！）
    const qaBtns = [];
    if (o.quickBtns !== false && !compact) {
      const qaY = compY + compH + 14;
      const bw = 78, bh = 32, gap = 10;
      const sx = cx + (cw - (bw * 3 + gap * 2)) / 2;
      const defsQ = [['btw', '随问'], ['chat', '旁问'], ['target', '目标']];
      defsQ.forEach(([ic, lb], i) => {
        const bx = sx + i * (bw + gap);
        const bg = svg('g', { style: `transform-origin:${(bx + bw / 2).toFixed(1)}px ${(qaY + bh / 2).toFixed(1)}px` }, heroG);
        const rect = svg('rect', {
          x: bx, y: qaY, width: bw, height: bh, rx: 9,
          fill: dark ? '#1c1d22' : '#ffffff', stroke: th.hairline, 'stroke-width': 1.1,
        }, bg);
        const icEl = sIcon(bg, ic, bx + 11, qaY + 9, 14, th.minor, 1.8);
        const txEl = sTxt(bg, lb, bx + 31, qaY + bh / 2, { fs: 13, weight: 500, color: th.ink });
        qaBtns.push({ g: bg, rect, icEl, txEl, cx: bx + bw / 2, cy: qaY + bh / 2 });
      });
    }
    return { heroG, compRect, draftEl, qaBtns };
  };

  if (variant === 'phone') {
    const hero = buildHeroComposer(root, 20, topY + Math.round((hgt - topY) * 0.22), w - 40, false);
    api.hero = hero;
    api.setBtn = (idx, activeAmt = 0, pressAmt = 0) => {
      const b = hero.qaBtns[idx];
      if (!b) return;
      const sc = 1 - pressAmt * 0.08 + activeAmt * 0.02;
      b.g.setAttribute('transform', `translate(${b.cx} ${b.cy}) scale(${sc.toFixed(3)}) translate(${-b.cx} ${-b.cy})`);
      b.rect.setAttribute('fill', mixHex(dark ? '#1c1d22' : '#ffffff', th.accentSoft, activeAmt));
      b.rect.setAttribute('stroke', mixHex(th.hairline, th.accent, activeAmt));
      b.txEl.setAttribute('fill', mixHex(th.ink, th.accent, activeAmt));
    };
    api.setDraftHighlight = (amt) => {
      hero.compRect.setAttribute('stroke', mixHex(th.hairline, th.green, amt));
      hero.compRect.setAttribute('stroke-width', (1.2 + amt * 1.2).toFixed(2));
    };

    // 内置滑动抽屉层（像素级对齐 form-factors-home.webp 左侧栏）
    const dScrim = svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#0b0e16', opacity: 0 }, root);
    const dw = Math.round(w * 0.72);
    const drawer = svg('g', { transform: `translate(${-dw - 10} 0)` }, root);
    svg('rect', { x: 0, y: 0, width: dw, height: hgt, fill: th.sidebar }, drawer);
    svg('line', { x1: dw, y1: 0, x2: dw, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, drawer);
    sBrandLockup(drawer, 16, statusH + 14, dark, 0.92);
    // + 新会话 按钮
    svg('rect', { x: 14, y: statusH + 62, width: dw - 28, height: 36, rx: 10, fill: dark ? '#2a2d36' : '#ffffff', stroke: th.hairline, 'stroke-width': 1 }, drawer);
    sIcon(drawer, 'btw', dw / 2 - 34, statusH + 73, 14, th.ink, 1.8);
    sTxt(drawer, '新会话', dw / 2 - 14, statusH + 80, { fs: 13.5, weight: 600, color: th.ink });
    sIcon(drawer, 'clock', 18, statusH + 116, 15, th.minor, 1.7);
    sTxt(drawer, '自动化任务', 40, statusH + 123, { fs: 13.5, color: th.ink });
    sTxt(drawer, '工作区', 18, statusH + 162, { fs: 12, color: th.muted });
    sIcon(drawer, 'search', dw - 62, statusH + 155, 13, th.muted, 1.8);
    sIcon(drawer, 'sliders', dw - 42, statusH + 155, 13, th.muted, 1.8);
    sIcon(drawer, 'folder', 18, statusH + 188, 14, th.accent, 1.8);
    sTxt(drawer, '默认工作区', 38, statusH + 195, { fs: 13, weight: 600, color: th.ink });
    svg('rect', { x: 12, y: statusH + 214, width: dw - 24, height: 34, rx: 9, fill: dark ? '#262933' : '#eceff4' }, drawer);
    svg('rect', { x: 16, y: statusH + 223, width: 3, height: 16, rx: 1.5, fill: th.accent }, drawer);
    sTxt(drawer, '新会话', 28, statusH + 231, { fs: 13, weight: 600, color: th.ink });
    sTxt(drawer, 'dshu-android', 28, statusH + 266, { fs: 13, color: th.minor });
    sTxt(drawer, 'router-fw', 28, statusH + 298, { fs: 13, color: th.minor });
    // 底部余额卡片（完全还原官方截图）
    const balY = hgt - 118;
    svg('rect', { x: 12, y: balY, width: dw - 24, height: 64, rx: 12, fill: dark ? '#20222a' : '#ffffff', stroke: th.hairline, 'stroke-width': 1 }, drawer);
    svg('circle', { cx: 24, cy: balY + 18, r: 3, fill: th.accent }, drawer);
    sTxt(drawer, '低峰时段', 32, balY + 18, { fs: 11, color: th.minor });
    sTxt(drawer, '00:26:26', dw - 22, balY + 18, { fs: 11, font: '"Mono"', color: th.minor, anchor: 'end' });
    sTxt(drawer, '充值余额', 22, balY + 44, { fs: 12, color: th.minor });
    sTxt(drawer, '¥15.72', dw - 22, balY + 44, { fs: 18, weight: 800, font: '"Inter"', color: th.ink, anchor: 'end' });
    svg('circle', { cx: 28, cy: hgt - 30, r: 12, fill: '#3b4252' }, drawer);
    sTxt(drawer, 'WaterRun', 48, hgt - 30, { fs: 13, weight: 600, color: th.ink });

    api.setDrawer = (u) => {
      const k = clamp(u);
      dScrim.setAttribute('opacity', (k * 0.42).toFixed(3));
      drawer.setAttribute('transform', `translate(${lerp(-dw - 10, 0, k).toFixed(1)} 0)`);
    };

    // 内置底部弹出面板（随问 mobileSheet OR 模型与余额菜单）
    const shH = o.sheetMode === 'models' ? 290 : 254;
    const sScrim = svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#0b0e16', opacity: 0 }, root);
    const sheet = svg('g', { transform: `translate(0 ${hgt + 20})` }, root);
    svg('rect', { x: 0, y: hgt - shH, width: w, height: shH + 24, rx: 22, fill: dark ? '#1f2128' : '#ffffff', stroke: th.hairline, 'stroke-width': 1 }, sheet);
    svg('rect', { x: w / 2 - 22, y: hgt - shH + 10, width: 44, height: 4, rx: 2, fill: th.muted, opacity: 0.6 }, sheet);
    let shTextEl = null, modelRows = [];
    if (o.sheetMode === 'models') {
      sTxt(sheet, '选择模型与余额', 20, hgt - shH + 34, { fs: 16, weight: 700, color: th.ink });
      const itemsM = [
        ['DeepSeek-V4.1-Flash', 'Max · 推荐日常与代码'],
        ['DeepSeek-V4.1',       '长程深度推理'],
        ['充值余额  ¥15.72',    '低峰时段 · 实时采样'],
      ];
      itemsM.forEach(([t0, t1], i) => {
        const ry = hgt - shH + 62 + i * 66;
        const rRect = svg('rect', { x: 16, y: ry, width: w - 32, height: 54, rx: 12, fill: th.card2, stroke: th.hairline, 'stroke-width': 1.2 }, sheet);
        const rTitle = sTxt(sheet, t0, 30, ry + 20, { fs: 14, weight: 700, color: th.ink, font: '"Inter", "Sans SC"' });
        sTxt(sheet, t1, 30, ry + 39, { fs: 11.5, color: th.minor });
        const chk = svg('circle', { cx: w - 36, cy: ry + 27, r: 9, fill: th.accentSolid, opacity: i === 0 ? 1 : 0 }, sheet);
        const chkIc = sIcon(sheet, 'check', w - 42, ry + 21, 12, '#ffffff', 2.4);
        chkIc.setAttribute('opacity', i === 0 ? '1' : '0');
        modelRows.push({ rRect, rTitle, chk, chkIc });
      });
    } else {
      sIcon(sheet, 'btw', 20, hgt - shH + 25, 16, th.accent, 2);
      sTxt(sheet, '随问 · 独立提问', 42, hgt - shH + 33, { fs: 15.5, weight: 700, color: th.ink });
      svg('rect', { x: 18, y: hgt - shH + 58, width: w - 36, height: 108, rx: 14, fill: th.card2, stroke: th.accentBorder, 'stroke-width': 1.4 }, sheet);
      shTextEl = sTxt(sheet, o.sheetText || '现在进度到哪一步了？', 32, hgt - shH + 84, { fs: 14, color: th.ink });
      svg('rect', { x: w - 98, y: hgt - shH + 182, width: 80, height: 34, rx: 17, fill: th.accentSolid }, sheet);
      sTxt(sheet, '发送', w - 58, hgt - shH + 199, { fs: 13.5, weight: 600, color: '#ffffff', anchor: 'middle' });
    }
    api.setSheet = (u) => {
      const k = clamp(u);
      sScrim.setAttribute('opacity', (k * 0.34).toFixed(3));
      sheet.setAttribute('transform', `translate(0 ${lerp(shH + 24, 0, k).toFixed(1)})`);
    };
    api.setSheetText = (str) => { if (shTextEl) shTextEl.textContent = str; };
    api.setModelFocus = (idxFloat) => {
      modelRows.forEach((mr, i) => {
        const amt = clamp(1 - Math.abs(i - idxFloat), 0, 1);
        mr.rRect.setAttribute('fill', mixHex(th.card2, th.accentSoft, amt));
        mr.rRect.setAttribute('stroke', mixHex(th.hairline, th.accent, amt));
        mr.rTitle.setAttribute('fill', mixHex(th.ink, th.accent, amt));
        mr.chk.setAttribute('opacity', amt.toFixed(2));
        mr.chkIc.setAttribute('opacity', amt.toFixed(2));
      });
    };
  } else if (variant === 'landscape') {
    // 像素级横屏紧凑形态：44px 左侧极窄 miniRail 图标轨 + 压缩顶栏 + 宽屏低矮输入框
    const railW = 46;
    svg('rect', { x: 0, y: statusH, width: railW, height: hgt - statusH, fill: th.sidebar }, root);
    svg('line', { x1: railW, y1: statusH, x2: railW, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, root);
    const railIcons = ['sidebar', 'btw', 'clock', 'folder', 'sliders'];
    sWhale(root, 12, statusH + 50, 22, th.ink);
    railIcons.forEach((ic, i) => sIcon(root, ic, 14, statusH + (i === 0 ? 12 : 84 + (i - 1) * 44), 18, th.minor, 1.8));
    svg('circle', { cx: 23, cy: hgt - 24, r: 10, fill: '#3b4252' }, root);

    const mainW = w - railW - 60;
    buildHeroComposer(root, railW + 30, topY + 26, mainW, true);
  } else {
    // 平板大屏工作台（像素级对齐 tablet-dock.webp！）
    const sideW = 216;
    svg('rect', { x: 0, y: topY, width: sideW, height: hgt - topY, fill: th.sidebar }, root);
    svg('line', { x1: sideW, y1: topY, x2: sideW, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, root);
    sBrandLockup(root, 14, topY + 14, dark, 0.88);
    sIcon(root, 'sidebar', sideW - 28, topY + 18, 16, th.minor, 1.7);
    svg('rect', { x: 14, y: topY + 58, width: sideW - 28, height: 34, rx: 9, fill: dark ? '#2a2d36' : '#ffffff', stroke: th.hairline, 'stroke-width': 1 }, root);
    sIcon(root, 'btw', sideW / 2 - 34, topY + 68, 14, th.ink, 1.8);
    sTxt(root, '新会话', sideW / 2 - 14, topY + 75, { fs: 13, weight: 600, color: th.ink });
    sIcon(root, 'clock', 16, topY + 112, 14, th.minor, 1.7);
    sTxt(root, '自动化任务', 36, topY + 119, { fs: 13, color: th.ink });
    sTxt(root, '工作区', 16, topY + 154, { fs: 11.5, color: th.muted });
    sIcon(root, 'search', sideW - 58, topY + 148, 12, th.muted, 1.8);
    sIcon(root, 'sliders', sideW - 38, topY + 148, 12, th.muted, 1.8);
    sIcon(root, 'folder', 16, topY + 178, 13, th.accent, 1.8);
    sTxt(root, '默认工作区', 34, topY + 184, { fs: 12.5, weight: 600, color: th.ink });
    svg('rect', { x: 10, y: topY + 202, width: sideW - 20, height: 32, rx: 8, fill: dark ? '#262933' : '#eceff4' }, root);
    svg('rect', { x: 14, y: topY + 210, width: 3, height: 16, rx: 1.5, fill: th.accent }, root);
    sTxt(root, '新会话', 26, topY + 218, { fs: 12.5, weight: 600, color: th.ink });
    // 底部余额卡片
    const balY = hgt - 110;
    svg('rect', { x: 10, y: balY, width: sideW - 20, height: 60, rx: 11, fill: dark ? '#20222a' : '#ffffff', stroke: th.hairline, 'stroke-width': 1 }, root);
    svg('circle', { cx: 22, cy: balY + 17, r: 2.8, fill: th.accent }, root);
    sTxt(root, '低峰时段', 30, balY + 17, { fs: 10.5, color: th.minor });
    sTxt(root, '00:22:09', sideW - 18, balY + 17, { fs: 10.5, font: '"Mono"', color: th.minor, anchor: 'end' });
    sTxt(root, '充值余额', 20, balY + 42, { fs: 11.5, color: th.minor });
    sTxt(root, '¥15.72', sideW - 18, balY + 42, { fs: 17, weight: 800, font: '"Inter"', color: th.ink, anchor: 'end' });
    svg('circle', { cx: 24, cy: hgt - 26, r: 10, fill: '#3b4252' }, root);
    sTxt(root, 'WaterRun', 42, hgt - 26, { fs: 12.5, weight: 600, color: th.ink });

    // 中间主对话区（随右侧 Dock 展开平滑左移重排！）
    const dockW = Math.round((w - sideW) * 0.44);
    const centerG = svg('g', {}, root);
    const cw = Math.min(430, Math.round((w - sideW - dockW) * 0.86));
    const centerX0 = sideW + Math.round((w - sideW - cw) / 2);
    const centerX1 = sideW + Math.round((w - sideW - dockW - cw) / 2);
    buildHeroComposer(centerG, 0, topY + Math.round((hgt - topY) * 0.28), cw, false);

    // 右侧可展开 Dock 面板（工作区文件 / 新建终端 / 旁问 / 更多工具，像素级对齐 tablet-dock.webp）
    const dockG = svg('g', {}, root);
    svg('rect', { x: w - dockW, y: topY, width: dockW, height: hgt - topY, fill: th.paper }, dockG);
    svg('line', { x1: w - dockW, y1: topY, x2: w - dockW, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, dockG);
    sTxt(dockG, '开始', w - dockW + 24, topY + 20, { fs: 13, weight: 600, color: th.minor });
    sIcon(dockG, 'sidebar', w - 34, topY + 13, 15, th.minor, 1.7);

    const dockCards = [
      ['folder', '工作区文件', '浏览工作区的文件', '#f59e0b'],
      ['term',   '新建终端',   '在会话工作区运行命令', '#6ea2ff'],
      ['chat',   '旁问',       '在右侧接着当前上下文提问；关闭后可继续', '#6ea2ff'],
      ['layers', '更多工具',   '费用、轨迹与插件扩展', '#94a3b8'],
    ];
    const dRows = dockCards.map(([ic, nm, ds, col], i) => {
      const cy = topY + 132 + i * 74;
      const r = svg('rect', {
        x: w - dockW + 26, y: cy, width: dockW - 52, height: 60, rx: 13,
        fill: th.card, stroke: th.hairline, 'stroke-width': 1.1,
      }, dockG);
      sIcon(dockG, ic, w - dockW + 44, cy + 20, 20, col, 1.9);
      sTxt(dockG, nm, w - dockW + 76, cy + 22, { fs: 14, weight: 600, color: th.ink });
      sTxt(dockG, ds, w - dockW + 76, cy + 42, { fs: 11, color: th.minor });
      return r;
    });

    api.setDock = (u) => {
      const k = clamp(u);
      centerG.setAttribute('transform', `translate(${lerp(centerX0, centerX1, k).toFixed(1)} 0)`);
      dockG.setAttribute('transform', `translate(${lerp(dockW + 10, 0, k).toFixed(1)} 0)`);
      dockG.setAttribute('opacity', clamp(k * 1.4).toFixed(3));
    };
    api.setDockFocus = (idx) => {
      dRows.forEach((r, i) => {
        const hi = i === idx;
        r.setAttribute('stroke', hi ? th.accent : th.hairline);
        r.setAttribute('fill', hi ? th.accentSoft : th.card);
      });
    };
    api.setDock(o.dock != null ? o.dock : 1);
  }

  // 底部 Android 手势条
  if (o.gesture !== false) svg('rect', { x: w / 2 - 58, y: hgt - 9, width: 116, height: 3.5, rx: 2, fill: dark ? 'rgba(255,255,255,0.42)' : 'rgba(15,17,21,0.34)' }, root);
  return api;
}

// ── 2. 像素级 DSHU 原生文件浏览器 UI（对齐 three-panels.webp 左一手机 + FilesPanel.kt）──
function dshuFilesUI(parent, w, hgt, o = {}) {
  const dark = o.dark !== false;
  const th = dshuTheme(dark);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const cid = nextUid('fc');
  svg('rect', { x: 0, y: 0, width: w, height: hgt }, svg('clipPath', { id: cid }, svg('defs', {}, s)));
  const root = svg('g', { 'clip-path': `url(#${cid})` }, s);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: th.paper }, root);

  const statusH = o.status === false ? 0 : 34;
  if (o.status !== false) sStatusBar(root, w, { dark, time: '10:53' });
  const tabs = sPanelTabs(root, w, statusH, { dark, h: 44, active: 0, leftIcon: 'menu', rightIcon: 'dots' });

  // 面包屑工具栏：蓝色「主目录」胶囊 + 右侧搜索与新建（像素级对齐 three-panels.webp）
  const barY = statusH + 44;
  svg('rect', { x: 0, y: barY, width: w, height: 46, fill: th.paper }, root);
  svg('line', { x1: 0, y1: barY + 46, x2: w, y2: barY + 46, stroke: th.hairline, 'stroke-width': 1 }, root);
  svg('rect', { x: 10, y: barY + 26, width: 2.5, height: 14, rx: 1, fill: '#94a3b8' }, root);
  svg('rect', { x: 16, y: barY + 8, width: 64, height: 30, rx: 10, fill: th.accentSoft }, root);
  sTxt(root, '主目录', 48, barY + 23, { fs: 13.5, weight: 600, color: th.accent, anchor: 'middle' });
  sIcon(root, 'search', w - 68, barY + 14, 18, th.minor, 1.9);
  sIcon(root, 'plus', w - 34, barY + 14, 18, th.minor, 1.9);

  // 三个圆角快捷入口卡片：工作区列表 · 系统目录 · 导入（原汁原味还原！）
  const scY = barY + 56;
  const scGap = 8, scW = (w - 28 - scGap * 2) / 3, scH = 66;
  const quickCards = [
    ['folder', '工作区列表', '#6ea2ff'],
    ['term',   '系统目录',   '#38bdf8'],
    ['clip',   '导入',       '#6ea2ff'],
  ];
  quickCards.forEach(([ic, nm, col], i) => {
    const cx = 14 + i * (scW + scGap);
    svg('rect', { x: cx, y: scY, width: scW, height: scH, rx: 12, fill: th.card, stroke: th.hairline, 'stroke-width': 1 }, root);
    sIcon(root, ic, cx + scW / 2 - 9, scY + 13, 18, col, 1.9);
    sTxt(root, nm, cx + scW / 2, scY + 46, { fs: 12.5, weight: 500, color: th.ink, anchor: 'middle' });
  });

  // 文件列表项（含 38×38 深蓝圆角图标底块 + 滑动高亮条 + 多选圆勾）
  const listY = scY + scH + 16;
  const rowH = 64;
  const items = o.items || [
    ['folder', 'work',      '2026/12/30 07:55', '#6ea2ff', '#1b273d'],
    ['folder', 'demo-app',  '工作区目录 · 12 项', '#6ea2ff', '#1b273d'],
    ['code',   'server.py', '1.8 KB · Python',   '#4ade80', '#142a21'],
    ['file',   'README.md', '4.2 KB · Markdown', '#93c5fd', '#1a273d'],
    ['image',  'shot.webp', '108 KB · 图片',      '#facc15', '#2d2512'],
    ['file',   'spec.pdf',  '14 页 · PDF 文档',   '#f87171', '#2c191d'],
    ['film',   'demo.mp4',  '00:48 · 视频',       '#c084fc', '#251a34'],
  ];

  // 滑动聚焦底板（平滑跟随焦点行！）
  const focusBar = svg('rect', {
    x: 10, y: listY, width: w - 20, height: rowH - 6, rx: 12,
    fill: th.accentSoft, stroke: th.accentBorder, 'stroke-width': 1.2, opacity: 0,
  }, root);

  const checkEls = [];
  items.forEach(([ic, nm, meta, col, bg], i) => {
    const ry = listY + i * rowH;
    svg('rect', { x: 18, y: ry + 10, width: 38, height: 38, rx: 10, fill: bg }, root);
    sIcon(root, ic, 28, ry + 20, 18, col, 1.9);
    sTxt(root, nm, 68, ry + 21, { fs: 14.5, weight: 600, font: '"Mono", "Sans SC"', color: th.ink });
    sTxt(root, meta, 68, ry + 41, { fs: 11.5, color: th.minor });
    sIcon(root, 'dotsV', w - 34, ry + 20, 18, th.muted, 1.8);

    const cg = svg('g', { opacity: 0 }, root);
    svg('circle', { cx: w - 52, cy: ry + 29, r: 10, fill: th.accentSolid }, cg);
    sIcon(cg, 'check', w - 58, ry + 23, 12, '#ffffff', 2.5);
    checkEls.push(cg);
  });

  // 文件夹菜单底部滑出面板
  const mH = 196;
  const mScrim = svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#080b12', opacity: 0 }, root);
  const mSheet = svg('g', { transform: `translate(0 ${mH + 20})` }, root);
  svg('rect', { x: 0, y: hgt - mH, width: w, height: mH + 20, rx: 20, fill: '#1f222a', stroke: th.hairline, 'stroke-width': 1 }, mSheet);
  svg('rect', { x: w / 2 - 20, y: hgt - mH + 10, width: 40, height: 4, rx: 2, fill: '#64748b' }, mSheet);
  sTxt(mSheet, 'demo-app', 20, hgt - mH + 34, { fs: 15, weight: 700, font: '"Mono"', color: '#f8fafc' });
  const mRowEls = [
    ['layers', '设为工作区', '#6ea2ff'],
    ['term',   '在此目录新建终端', '#4ade80'],
    ['zip',    '压缩为 ZIP 归档', '#94a3b8'],
  ].map(([ic, lb, col], i) => {
    const my = hgt - mH + 54 + i * 44;
    const rr = svg('rect', { x: 14, y: my, width: w - 28, height: 38, rx: 10, fill: '#262a34', stroke: 'transparent', 'stroke-width': 1.2 }, mSheet);
    sIcon(mSheet, ic, 26, my + 10, 18, col, 1.9);
    sTxt(mSheet, lb, 54, my + 19, { fs: 13.5, weight: 600, color: '#f8fafc' });
    return rr;
  });

  if (o.gesture !== false) svg('rect', { x: w / 2 - 58, y: hgt - 9, width: 116, height: 3.5, rx: 2, fill: 'rgba(255,255,255,0.42)' }, root);

  return {
    svg: s, root, tabs,
    setFocus(rowFloat, show = true) {
      if (!show || rowFloat < 0) { focusBar.setAttribute('opacity', '0'); return; }
      focusBar.setAttribute('opacity', '1');
      focusBar.setAttribute('y', (listY + rowFloat * rowH).toFixed(1));
    },
    setMulti(u, idxs = [2, 3, 4]) {
      const k = clamp(u);
      checkEls.forEach((cg, i) => {
        cg.setAttribute('opacity', idxs.includes(i) ? k.toFixed(3) : '0');
      });
    },
    setMenu(u, activeIdx = -1) {
      const k = clamp(u);
      mScrim.setAttribute('opacity', (k * 0.45).toFixed(3));
      mSheet.setAttribute('transform', `translate(0 ${lerp(mH + 20, 0, k).toFixed(1)})`);
      mRowEls.forEach((rr, i) => {
        rr.setAttribute('stroke', i === activeIdx ? '#6ea2ff' : 'transparent');
        rr.setAttribute('fill', i === activeIdx ? '#1c2b47' : '#262a34');
      });
    },
  };
}

// ── 3. 像素级 DSHU 原生 fish 终端 UI（对齐 tablet-terminal.webp 与 three-panels.webp 右屏！）──
function dshuTerminalUI(parent, w, hgt, o = {}) {
  const th = dshuTheme(true);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const cid = nextUid('tc');
  svg('rect', { x: 0, y: 0, width: w, height: hgt }, svg('clipPath', { id: cid }, svg('defs', {}, s)));
  const root = svg('g', { 'clip-path': `url(#${cid})` }, s);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#121316' }, root);

  const statusH = o.status === false ? 0 : 34;
  if (o.status !== false) sStatusBar(root, w, { dark: true, time: o.time || (o.sidebar ? '13:37 12月30日 周三' : '10:53'), tablet: !!o.sidebar });
  const tabs = o.tabs === false ? null : sPanelTabs(root, w, statusH, {
    dark: true, h: 42, active: 2, leftIcon: o.sidebar ? 'none' : 'menu', rightIcon: 'dots',
  });
  const topY = statusH + (tabs ? 42 : 0);

  // 左侧常驻终端窗口栏（平板对齐 tablet-terminal.webp）
  const sideW = o.sidebar ? 204 : 0;
  let winCards = [];
  if (sideW) {
    svg('rect', { x: 0, y: topY, width: sideW, height: hgt - topY, fill: '#191a1e' }, root);
    svg('line', { x1: sideW, y1: topY, x2: sideW, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, root);
    sTxt(root, '终端窗口', 16, topY + 24, { fs: 14, weight: 600, color: th.ink });
    const winList = o.windows || [['终端 1', '运行中 · ~/w...t-workspace']];
    svg('circle', { cx: sideW - 22, cy: topY + 24, r: 10, fill: '#252830' }, root);
    sTxt(root, String(winList.length), sideW - 22, topY + 24, { fs: 11.5, font: '"Inter"', color: th.minor, anchor: 'middle' });
    svg('line', { x1: 0, y1: topY + 46, x2: sideW, y2: topY + 46, stroke: th.hairline, 'stroke-width': 1 }, root);
    // + 新建终端 按钮
    svg('rect', { x: 12, y: topY + 58, width: sideW - 24, height: 34, rx: 10, fill: '#22242c', stroke: th.hairline, 'stroke-width': 1 }, root);
    sIcon(root, 'plus', 24, topY + 68, 14, '#6ea2ff', 2.2);
    sTxt(root, '新建终端', sideW / 2 + 6, topY + 75, { fs: 13, weight: 600, color: th.ink, anchor: 'middle' });

    // 滑动激活外框
    const actBox = svg('rect', { x: 12, y: topY + 104, width: sideW - 24, height: 52, rx: 10, fill: '#172338', stroke: '#3b82f6', 'stroke-width': 1.4 }, root);
    winList.forEach(([nm, sub], i) => {
      const wy = topY + 104 + i * 62;
      svg('rect', { x: 12, y: wy, width: sideW - 24, height: 52, rx: 10, fill: 'transparent', stroke: th.hairline, 'stroke-width': 0.8 }, root);
      svg('circle', { cx: 24, cy: wy + 26, r: 3.5, fill: '#4ade80' }, root);
      sTxt(root, nm, 36, wy + 19, { fs: 13, weight: 600, color: th.ink });
      sTxt(root, sub, 36, wy + 37, { fs: 10.5, font: '"Mono", "Sans SC"', color: th.minor });
      sIcon(root, 'dotsV', sideW - 32, wy + 19, 14, th.muted, 1.8);
    });
    winCards.actBox = actBox;

    // 底部内置工具行
    svg('line', { x1: 0, y1: hgt - 44, x2: sideW, y2: hgt - 44, stroke: th.hairline, 'stroke-width': 1 }, root);
    sIcon(root, 'code', 16, hgt - 30, 15, th.minor, 1.8);
    sTxt(root, '内置工具', 38, hgt - 22, { fs: 12.5, color: th.minor });
  }

  // 右侧终端主面板顶栏（绿点 + 终端 1 + 路径 + 蓝框「中文」胶囊 + <> +）
  const mx = sideW, mw = w - sideW;
  const hdH = 50;
  svg('rect', { x: mx, y: topY, width: mw, height: hdH, fill: '#16181e' }, root);
  svg('line', { x1: mx, y1: topY + hdH, x2: w, y2: topY + hdH, stroke: th.hairline, 'stroke-width': 1 }, root);
  svg('circle', { cx: mx + 18, cy: topY + 18, r: 3.8, fill: '#4ade80' }, root);
  const titleEl = sTxt(root, o.title || '终端 1', mx + 28, topY + 18, { fs: 14, weight: 600, color: th.ink });
  sTxt(root, o.sub || '~/work/deepseek-harness-uncensored/default-workspace', mx + 28, topY + 35, { fs: 11, font: '"Mono"', color: th.muted });

  // 动态「中文 / 命令」胶囊（支持平滑变色与按压回弹！）
  const badgeX = w - 124, badgeY = topY + 11;
  const badgeG = svg('g', { style: `transform-origin:${badgeX + 24}px ${badgeY + 14}px` }, root);
  const badgeRect = svg('rect', { x: badgeX, y: badgeY, width: 48, height: 28, rx: 14, fill: '#162844', stroke: '#3b82f6', 'stroke-width': 1.4 }, badgeG);
  const badgeTxt = sTxt(badgeG, '中文', badgeX + 24, badgeY + 14, { fs: 12.5, weight: 700, color: '#7bb0ff', anchor: 'middle' });
  sIcon(root, 'code', w - 66, topY + 16, 18, th.minor, 1.8);
  sIcon(root, 'plus', w - 34, topY + 16, 18, th.minor, 1.8);

  // 底部扩展键条（对齐 tablet-terminal.webp 15 键或手机 8 键）
  const extH = 42;
  const extY = hgt - extH - (o.gesture !== false ? 12 : 0);
  svg('rect', { x: mx, y: extY, width: mw, height: extH, fill: '#15171c' }, root);
  svg('line', { x1: mx, y1: extY, x2: w, y2: extY, stroke: th.hairline, 'stroke-width': 1 }, root);
  const kList = mw > 560
    ? ['Esc', 'Tab', 'Ctrl', 'Alt', '←', '↓', '↑', '→', '^C', 'S-Tab', 'Home', 'End', 'PgUp', 'PgDn', '/']
    : ['Esc', 'Tab', 'Ctrl', 'Alt', '←', '↓', '↑', '→'];
  const kw = (mw - 16 - (kList.length - 1) * 5) / kList.length;
  kList.forEach((k, i) => {
    const kx = mx + 8 + i * (kw + 5);
    svg('rect', { x: kx, y: extY + 6, width: kw, height: 30, rx: 6, fill: '#22252d', stroke: '#323642', 'stroke-width': 0.9 }, root);
    sTxt(root, k, kx + kw / 2, extY + 21, { fs: 11.5, weight: 500, font: '"Mono"', color: '#dbe2ee', anchor: 'middle' });
  });

  // 终端文本输出层（支持自定义多行与内联拼音候选浮层）
  const termY = topY + hdH + 14;
  const termG = svg('g', {}, root);
  const lineH = o.lineH || 21;
  const lineEls = [];
  const maxLines = o.maxLines || Math.floor((extY - termY - 10) / lineH);
  for (let i = 0; i < maxLines; i++) {
    lineEls.push(sTxt(termG, '', mx + 14, termY + i * lineH, { fs: o.fs || 13.5, font: '"Mono", "Sans SC"', color: '#cbd5e1' }));
  }

  // 内联拼音光标块 + 跟随光标的中文候选栏（CursorAnchorInfo）
  const caret = svg('rect', { x: mx + 14, y: termY, width: 8, height: 16, fill: '#6ea2ff', opacity: 0 }, termG);
  const ulLine = svg('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: '#6ea2ff', 'stroke-width': 2.2, opacity: 0 }, termG);
  const candG = svg('g', { opacity: 0 }, termG);
  svg('rect', { x: 0, y: 0, width: 256, height: 36, rx: 10, fill: '#1c2436', stroke: '#6ea2ff', 'stroke-width': 1.3 }, candG);
  svg('rect', { x: 6, y: 5, width: 76, height: 26, rx: 7, fill: 'rgba(37,99,235,0.48)' }, candG);
  sTxt(candG, '1 修复', 44, 18, { fs: 13.5, weight: 700, color: '#ffffff', anchor: 'middle' });
  sTxt(candG, '2 修补', 128, 18, { fs: 13, color: '#9ba3b4', anchor: 'middle' });
  sTxt(candG, '3 休府', 210, 18, { fs: 13, color: '#9ba3b4', anchor: 'middle' });

  if (o.gesture !== false) svg('rect', { x: w / 2 - 58, y: hgt - 9, width: 116, height: 3.5, rx: 2, fill: 'rgba(255,255,255,0.42)' }, root);

  return {
    svg: s, root, tabs, titleEl, lineEls, termG, mx, termY, lineH,
    setLines(arr) {
      for (let i = 0; i < lineEls.length; i++) {
        const it = arr[i];
        if (!it) { lineEls[i].textContent = ''; continue; }
        if (typeof it === 'string') { lineEls[i].textContent = it; lineEls[i].setAttribute('fill', '#cbd5e1'); }
        else { lineEls[i].textContent = it.t || ''; lineEls[i].setAttribute('fill', it.c || '#cbd5e1'); }
      }
    },
    setActiveWin(idxFloat, titleStr) {
      if (winCards.actBox) winCards.actBox.setAttribute('y', (topY + 104 + idxFloat * 62).toFixed(1));
      if (titleStr) titleEl.textContent = titleStr;
    },
    setImeCmd(cmdAmt, pulse = 0) {
      const k = clamp(cmdAmt);
      badgeRect.setAttribute('fill', mixHex('#162844', '#312510', k));
      badgeRect.setAttribute('stroke', mixHex('#3b82f6', '#facc15', k));
      badgeTxt.setAttribute('fill', mixHex('#7bb0ff', '#fde047', k));
      badgeTxt.textContent = k > 0.5 ? '命令' : '中文';
      const sc = 1 - pulse * 0.10;
      badgeG.setAttribute('transform', `translate(${badgeX + 24} ${badgeY + 14}) scale(${sc.toFixed(3)}) translate(${-(badgeX + 24)} ${-(badgeY + 14)})`);
    },
    setCursor(rowIdx, pxX, on, ulStart = 0, ulEnd = 0, showCand = false) {
      const cy = termY + rowIdx * lineH;
      caret.setAttribute('x', (mx + 14 + pxX).toFixed(1));
      caret.setAttribute('y', (cy - 8).toFixed(1));
      caret.setAttribute('opacity', on ? '1' : '0');
      if (ulEnd > ulStart) {
        ulLine.setAttribute('x1', (mx + 14 + ulStart).toFixed(1));
        ulLine.setAttribute('x2', (mx + 14 + ulEnd).toFixed(1));
        ulLine.setAttribute('y1', (cy + 10).toFixed(1));
        ulLine.setAttribute('y2', (cy + 10).toFixed(1));
        ulLine.setAttribute('opacity', '1');
      } else ulLine.setAttribute('opacity', '0');
      candG.setAttribute('opacity', showCand ? '1' : '0');
      candG.setAttribute('transform', `translate(${(mx + 14 + Math.max(0, ulStart - 6)).toFixed(1)} ${(cy + 16).toFixed(1)})`);
    },
  };
}

// ── 4. 像素级 DSHU 会话费用面板 UI（严格对齐用户截图 + form-factors-costs.webp！）──
// 核心亮点：带丝滑弹簧滑动胶囊（按轮次 ⇄ 按时间 ⇄ 逐请求、全部 ⇄ 今天 ⇄ 一周）、旋转刷新按钮、实时逐请求明细与余额对账曲线！
function dshuCostsUI(parent, w, hgt, o = {}) {
  const dark = o.dark === true;
  const th = dshuTheme(dark);
  const split = o.split === true; // true: 左图表 + 右逐请求流水（平板/横屏）；false: 精聚焦本会话费用流水（精确还原用户截图！）
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const cid = nextUid('cc');
  svg('rect', { x: 0, y: 0, width: w, height: hgt }, svg('clipPath', { id: cid }, svg('defs', {}, s)));
  const root = svg('g', { 'clip-path': `url(#${cid})` }, s);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: th.paper }, root);

  const railW = o.miniRail ? 46 : 0;
  const statusH = o.status ? 34 : 0;
  if (o.status) sStatusBar(root, w, { dark, time: '10:53', tablet: split && w > 760 });
  const tabs = o.tabs ? sPanelTabs(root, w - railW, statusH, { dark, h: 38, active: 1, leftIcon: 'none', rightIcon: 'sidebar', fs: 14 }) : null;
  if (tabs && railW) tabs.g.setAttribute('transform', `translate(${railW} 0)`);
  if (railW) {
    svg('rect', { x: 0, y: statusH, width: railW, height: hgt - statusH, fill: th.sidebar }, root);
    svg('line', { x1: railW, y1: statusH, x2: railW, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, root);
    sIcon(root, 'sidebar', 14, statusH + 10, 18, th.minor, 1.8);
    sWhale(root, 12, statusH + 46, 22, th.ink);
    ['btw', 'clock', 'folder', 'search', 'sliders'].forEach((ic, i) => sIcon(root, ic, 14, statusH + 80 + i * 40, 17, th.minor, 1.8));
    svg('circle', { cx: 23, cy: hgt - 24, r: 10, fill: '#3b4252' }, root);
  }

  // 会话顶栏：会话标题 + # 缺省 蓝胶囊 + 子标签「对话 | 轨迹 | 费用」
  let curY = statusH + (tabs ? 38 : 0);
  let subInd = null;
  if (o.sessionHeader !== false) {
    svg('rect', { x: railW, y: curY, width: w - railW, height: 64, fill: th.paper }, root);
    const titleStr = o.sessionTitle || '一句话解释 Linux PRoot 原理';
    sTxt(root, titleStr, railW + 18, curY + 20, { fs: 15, weight: 700, color: th.ink });
    let titleW = 0;
    for (const ch of titleStr) titleW += ch.charCodeAt(0) > 127 ? 15.5 : 8.5;
    titleW = Math.min(268, Math.ceil(titleW) + 8);
    svg('rect', { x: railW + 18 + titleW + 8, y: curY + 9, width: 58, height: 22, rx: 11, fill: th.accentSolid }, root);
    sTxt(root, '# 缺省', railW + 18 + titleW + 37, curY + 20, { fs: 11.5, weight: 600, color: '#ffffff', anchor: 'middle' });

    const stNames = ['对话', '轨迹', '费用'];
    stNames.forEach((nm, i) => {
      sTxt(root, nm, railW + 24 + i * 54, curY + 48, { fs: 13, weight: i === 2 ? 700 : 500, color: i === 2 ? th.accent : th.minor });
    });
    subInd = svg('rect', { x: railW + 24 + 2 * 54 - 2, y: curY + 61, width: 32, height: 2.5, rx: 1.2, fill: th.accent }, root);
    svg('line', { x1: railW, y1: curY + 64, x2: w, y2: curY + 64, stroke: th.hairline, 'stroke-width': 1 }, root);
    curY += 64;
  }

  // ── 右侧/主区：本会话费用细节面板（像素级复刻用户上传截图：按轮次 | 按时间 | 逐请求 + 筛选/刷新/导出 CSV + 36/36 条 ¥0.7589 + 逐请求卡片）──
  const rightX = split ? railW + Math.round((w - railW) * 0.52) : railW;
  const rightW = w - rightX;
  if (split) svg('line', { x1: rightX, y1: curY, x2: rightX, y2: hgt, stroke: th.hairline, 'stroke-width': 1 }, root);

  const pPad = 16;
  const ctrlY = curY + 14;
  const segW = Math.min(252, rightW - 208);
  const segH = 38;
  // 分段胶囊底轨（#f1f3f6 浅灰圆角轨道，对齐截图！）
  svg('rect', { x: rightX + pPad, y: ctrlY, width: segW, height: segH, rx: 12, fill: th.track }, root);
  const segCell = (segW - 8) / 3;
  // 滑动激活白/深胶囊（带细腻投影与弹簧位移！）
  const segPill = svg('rect', {
    x: rightX + pPad + 4, y: ctrlY + 4, width: segCell, height: segH - 8, rx: 9,
    fill: th.pillActive, stroke: dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)', 'stroke-width': 1,
  }, root);
  const segNames = ['按轮次', '按时间', '逐请求'];
  const segLbls = segNames.map((nm, i) => sTxt(root, nm, rightX + pPad + 4 + (i + 0.5) * segCell, ctrlY + segH / 2, {
    fs: 13.5, weight: 600, color: i === 0 ? th.ink : th.minor, anchor: 'middle',
  }));
  const segCenters = [0, 1, 2].map((i) => ({ x: rightX + pPad + 4 + (i + 0.5) * segCell, y: ctrlY + segH / 2 }));

  // 右侧操作按钮：筛选 | ↻ | 导出 CSV（完全还原用户截图圆角描边按钮！）
  const btnH = 36, btnY = ctrlY + 1;
  const csvW = 84, refW = 36, fltW = 56;
  const csvX = rightX + rightW - pPad - csvW;
  const refX = csvX - 8 - refW;
  const fltX = refX - 8 - fltW;

  const mkActBtn = (bx, bw, lbl, iconKind) => {
    const bg = svg('g', { style: `transform-origin:${bx + bw / 2}px ${btnY + btnH / 2}px` }, root);
    const rr = svg('rect', { x: bx, y: btnY, width: bw, height: btnH, rx: 10, fill: th.surface, stroke: th.hairline, 'stroke-width': 1.1 }, bg);
    let ic = null;
    if (iconKind) ic = sIcon(bg, iconKind, bx + bw / 2 - 8, btnY + btnH / 2 - 8, 16, th.ink, 1.9);
    if (lbl) sTxt(bg, lbl, bx + bw / 2, btnY + btnH / 2, { fs: 13, weight: 500, color: th.ink, anchor: 'middle' });
    return { g: bg, rr, ic, cx: bx + bw / 2, cy: btnY + btnH / 2 };
  };
  const btnFilter = mkActBtn(fltX, fltW, '筛选');
  const btnRefresh = mkActBtn(refX, refW, null, 'refresh');
  const btnCsv = mkActBtn(csvX, csvW, '导出 CSV');

  // 汇总条：下方明细已筛选 36 / 36 条    ¥0.7589
  const sumY = ctrlY + segH + 22;
  const sumLeft = sTxt(root, o.summaryLeft || '下方明细已筛选 36 / 36 条', rightX + pPad, sumY, { fs: 13.5, color: th.minor });
  const sumRight = sTxt(root, o.summaryTotal || '¥0.7589', rightX + rightW - pPad, sumY, { fs: 15, weight: 700, font: '"Inter"', color: th.ink, anchor: 'end' });

  // 明细行（像素级还原用户截图：蓝点 ● + 回答 + deepseek-flash + 右侧精确费用 ¥0.028891 + 下行时间/轮次/tokens/耗时）
  const listTop = sumY + 20;
  const rowsData = [
    { dot: '#2563eb', tag: '回答',     model: 'deepseek-flash', cost: '¥0.028891', meta: '09:40:03 轮次 3 · 步数 1 · 34.7k tok · 1,878 ms', turn: '轮次 3 · 2 次请求 · 35.1k tok' },
    { dot: '#2563eb', tag: '输入预测', model: 'deepseek-flash', cost: '¥0.000401', meta: '09:40:05 轮次 3 · 步数 1 · 418 tok · 393 ms',    turn: '随问 轮次 1 · 2 次请求 · 34.3k tok' },
    { dot: '#f59e0b', tag: '随问 回答', model: 'deepseek-flash', cost: '¥0.004751', meta: '09:40:09 轮次 1 · 步数 1 · 34.2k tok · 476 ms',  turn: '轮次 4 · 5 次请求 · 36.9k tok' },
    { dot: '#2563eb', tag: '回答',     model: 'deepseek-flash', cost: '¥0.002797', meta: '09:40:06 轮次 4 · 步数 1 · 34.8k tok · 1,148 ms', turn: '轮次 5 · 3 次请求 · 42.1k tok' },
    { dot: '#10b981', tag: '重试',     model: 'deepseek-flash', cost: '¥0.028261', meta: '09:40:18 轮次 4 · 步数 2 · 41.2k tok · 2,140 ms', turn: '轮次 6 · 4 次请求 · 48.6k tok' },
  ];
  const rowGap = 10, rowCardH = 58;
  const maxVisibleRows = Math.min(rowsData.length, Math.max(2, Math.floor((hgt - listTop - 12) / (rowCardH + rowGap))));
  const rowEls = [];
  for (let i = 0; i < maxVisibleRows; i++) {
    const rd = rowsData[i];
    const ry = listTop + i * (rowCardH + rowGap);
    const rg = svg('g', {}, root);
    const card = svg('rect', {
      x: rightX + pPad, y: ry, width: rightW - pPad * 2, height: rowCardH, rx: 14,
      fill: th.card, stroke: th.hairline, 'stroke-width': 1,
    }, rg);
    const dot = svg('circle', { cx: rightX + pPad + 16, cy: ry + 22, r: 4.5, fill: rd.dot }, rg);
    const tagEl = sTxt(rg, rd.tag, rightX + pPad + 28, ry + 22, { fs: 14.5, weight: 600, color: th.ink });
    const modEl = sTxt(rg, rd.model, rightX + pPad + 28 + rd.tag.length * 14 + 10, ry + 22, { fs: 13.5, font: '"Inter"', color: th.minor });
    const costEl = sTxt(rg, rd.cost, rightX + rightW - pPad - 14, ry + 22, { fs: 14, weight: 600, font: '"Inter", "Mono"', color: th.ink, anchor: 'end' });
    const metaEl = sTxt(rg, rd.meta, rightX + pPad + 28, ry + 43, { fs: 11.5, font: '"Mono", "Sans SC"', color: th.muted });
    rowEls.push({ rg, card, dot, tagEl, modEl, costEl, metaEl, rd, ry });
  }

  // ── 左侧图表区（仅 split 模式：时间范围滑动胶囊 + 双端滑块 + 余额与对账实时折线）──
  let rangePill = null, rangeLbls = [], sliderBar = null, sliderH1 = null, sliderH2 = null, balLine = null, costLine = null;
  const lX0 = railW + 16;
  const lW = rightX - lX0 - 16;
  if (split) {
    const lPad = lX0;
    const rTrackY = curY + 14;
    svg('rect', { x: lPad, y: rTrackY, width: lW, height: 34, rx: 10, fill: th.track }, root);
    const rCell = (lW - 8) / 4;
    rangePill = svg('rect', { x: lPad + 4 + rCell * 2, y: rTrackY + 4, width: rCell, height: 26, rx: 7, fill: th.pillActive, stroke: th.hairline, 'stroke-width': 0.8 }, root);
    ['全部', '今天', '一周', '一个月'].forEach((nm, i) => {
      rangeLbls.push(sTxt(root, nm, lPad + 4 + (i + 0.5) * rCell, rTrackY + 17, { fs: 12.5, weight: 600, color: i === 2 ? th.ink : th.minor, anchor: 'middle' }));
    });
    // 双端时间滑块
    const slY = rTrackY + 52;
    svg('rect', { x: lPad + 6, y: slY - 3, width: lW - 12, height: 6, rx: 3, fill: th.track }, root);
    sliderBar = svg('rect', { x: lPad + 6, y: slY - 3, width: lW - 12, height: 6, rx: 3, fill: th.accentSolid }, root);
    sliderH1 = svg('rect', { x: lPad + 2, y: slY - 9, width: 8, height: 18, rx: 4, fill: th.accent }, root);
    sliderH2 = svg('rect', { x: lPad + lW - 10, y: slY - 9, width: 8, height: 18, rx: 4, fill: th.accent }, root);
    sTxt(root, '2026/12/23 09:40:00 – 2026/12/30 09:40:36', lPad, slY + 22, { fs: 11, font: '"Mono"', color: th.muted });

    // 余额与对账实时折线卡
    const chY = slY + 42, chH = Math.max(130, hgt - chY - 18);
    svg('rect', { x: lPad, y: chY, width: lW, height: chH, rx: 14, fill: th.card, stroke: th.hairline, 'stroke-width': 1 }, root);
    sTxt(root, '余额与对账 · 本会话实时采样', lPad + 14, chY + 20, { fs: 13, weight: 600, color: th.ink });
    sTxt(root, '¥16.13', lPad + 14, chY + 42, { fs: 16, weight: 800, font: '"Inter"', color: th.accent });
    const gTop = chY + 56, gBot = chY + chH - 22, gL = lPad + 16, gR = lPad + lW - 16;
    for (let k = 0; k < 3; k++) {
      const gy = lerp(gTop, gBot, k / 2);
      svg('line', { x1: gL, y1: gy, x2: gR, y2: gy, stroke: th.hairline, 'stroke-width': 0.8, 'stroke-dasharray': '4 4' }, root);
    }
    const ptsB = [
      [0, 0.22], [0.16, 0.24], [0.34, 0.30], [0.52, 0.38], [0.72, 0.44], [0.88, 0.56], [1, 0.62],
    ].map(([fx, fy]) => `${lerp(gL, gR, fx).toFixed(1)},${lerp(gTop, gBot, fy).toFixed(1)}`).join(' ');
    balLine = svg('polyline', { points: ptsB, fill: 'none', stroke: th.accent, 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, root);
    const ptsC = [
      [0, 0.92], [0.20, 0.84], [0.40, 0.72], [0.60, 0.55], [0.82, 0.32], [1, 0.16],
    ].map(([fx, fy]) => `${lerp(gL, gR, fx).toFixed(1)},${lerp(gTop, gBot, fy).toFixed(1)}`).join(' ');
    costLine = svg('polyline', { points: ptsC, fill: 'none', stroke: th.green, 'stroke-width': 2.2, 'stroke-dasharray': '5 4', 'stroke-linecap': 'round' }, root);
  }

  return {
    svg: s, root, segCenters, btnFilter, btnRefresh, btnCsv,
    setGroup(posFloat, pressIdx = -1, pressAmt = 0) {
      const cl = clamp(posFloat, 0, 2);
      const px0 = rightX + pPad + 4 + cl * segCell;
      segPill.setAttribute('x', px0.toFixed(1));
      segLbls.forEach((lb, i) => {
        const amt = clamp(1 - Math.abs(i - cl), 0, 1);
        lb.setAttribute('fill', mixHex(th.minor, th.ink, amt));
      });
      // 按压缩放反馈
      if (pressIdx >= 0 && pressAmt > 0) {
        const sc = 1 - pressAmt * 0.06;
        const cx = segCenters[pressIdx].x, cy = segCenters[pressIdx].y;
        segPill.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc.toFixed(3)}) translate(${-cx} ${-cy})`);
      } else {
        segPill.setAttribute('transform', '');
      }
      // 明细卡片随切换模式呈现对应分组视图（按轮次 / 按时间 / 逐请求）
      const modeIdx = Math.round(cl);
      rowEls.forEach((r, i) => {
        if (modeIdx === 0) {
          const head = r.rd.turn.split(' · ')[0];
          let hw = 0; for (const ch of head) hw += ch.charCodeAt(0) > 127 ? 15 : 8.5;
          r.tagEl.textContent = head;
          r.modEl.textContent = r.rd.turn.split(' · ').slice(1).join(' · ');
          r.modEl.setAttribute('x', (rightX + pPad + 28 + Math.ceil(hw) + 12).toFixed(1));
          r.metaEl.textContent = r.rd.meta;
        } else if (modeIdx === 1) {
          r.tagEl.textContent = r.rd.meta.slice(0, 8);
          r.modEl.textContent = r.rd.tag + ' · ' + r.rd.model;
          r.modEl.setAttribute('x', (rightX + pPad + 114).toFixed(1));
          r.metaEl.textContent = r.rd.meta.slice(9);
        } else {
          let tw = 0; for (const ch of r.rd.tag) tw += ch.charCodeAt(0) > 127 ? 15 : 8.5;
          r.tagEl.textContent = r.rd.tag;
          r.modEl.textContent = r.rd.model;
          r.modEl.setAttribute('x', (rightX + pPad + 28 + Math.ceil(tw) + 12).toFixed(1));
          r.metaEl.textContent = r.rd.meta;
        }
        // 切换瞬间有柔和纵向错落微弹
        const dist = Math.abs(cl - Math.round(cl));
        const dy = dist * (6 + i * 3);
        r.rg.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`);
        r.rg.setAttribute('opacity', (1 - dist * 0.45).toFixed(3));
      });
    },
    setRefreshSpin(deg, pressAmt = 0) {
      if (btnRefresh.ic) {
        const cx = btnRefresh.cx, cy = btnRefresh.cy;
        btnRefresh.ic.setAttribute('transform', `translate(${cx} ${cy}) rotate(${deg.toFixed(1)}) scale(${(16 / 24).toFixed(4)}) translate(-12 -12)`);
      }
      const sc = 1 - pressAmt * 0.1;
      btnRefresh.g.setAttribute('transform', `translate(${btnRefresh.cx} ${btnRefresh.cy}) scale(${sc.toFixed(3)}) translate(${-btnRefresh.cx} ${-btnRefresh.cy})`);
    },
    setTotals(count, maxCount, yenFloat) {
      sumLeft.textContent = `下方明细已筛选 ${count} / ${maxCount} 条`;
      sumRight.textContent = `¥${yenFloat.toFixed(4)}`;
    },
    setRange(posFloat, slA = 0.04, slB = 0.96, chartU = 1) {
      if (!split) return;
      const lPad = lX0, rCell = (lW - 8) / 4;
      const cl = clamp(posFloat, 0, 3);
      rangePill.setAttribute('x', (lPad + 4 + cl * rCell).toFixed(1));
      rangeLbls.forEach((lb, i) => lb.setAttribute('fill', mixHex(th.minor, th.ink, clamp(1 - Math.abs(i - cl), 0, 1))));
      const sx1 = lPad + 6 + slA * (lW - 12), sx2 = lPad + 6 + slB * (lW - 12);
      sliderBar.setAttribute('x', sx1.toFixed(1));
      sliderBar.setAttribute('width', Math.max(8, sx2 - sx1).toFixed(1));
      sliderH1.setAttribute('x', (sx1 - 4).toFixed(1));
      sliderH2.setAttribute('x', (sx2 - 4).toFixed(1));
      if (balLine) {
        const len = 500;
        balLine.setAttribute('stroke-dasharray', String(len));
        balLine.setAttribute('stroke-dashoffset', (len * (1 - clamp(chartU))).toFixed(1));
      }
      if (costLine) costLine.setAttribute('opacity', clamp(chartU * 1.2).toFixed(2));
    },
  };
}

// ── 5. 像素级 DSHU 四种模式设置页（对齐 tablet-modes.webp，支持平滑轮播点亮 135° 渐变与左侧 3px 亮条！）──
function dshuModesUI(parent, w, hgt, o = {}) {
  const th = dshuTheme(false);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const defs = svg('defs', {}, s);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#ffffff' }, s);

  const modes = [
    { idx: '1', ic: 'hash',   nm: '缺省', tag: '新任务默认', desc: '开发与日常任务：读写文件、执行命令、检索资料，并拆分任务协作。', col: '#2563eb', soft: '#e8f0fe', g0: '#edf3ff', g1: '#f8fbff' },
    { idx: '2', ic: 'shield', nm: '网安', tag: '内置',       desc: '安全分析与测试：检查代码和配置、复现问题、验证修复，保留复核记录。', col: '#dc2626', soft: '#fee2e2', g0: '#fef2f2', g1: '#fffafa' },
    { idx: '3', ic: 'code',   nm: '逆向', tag: '内置',       desc: '分析程序、二进制与协议，追踪调用和运行行为，用证据还原实现。',       col: '#15803d', soft: '#dcfce7', g0: '#f0fdf4', g1: '#f9fefb' },
    { idx: '4', ic: 'file',   nm: '写作', tag: '内置',       desc: '小说、剧本与长文创作：整理资料、续写和润色，保持人物视角一致。',     col: '#a16207', soft: '#fef3c7', g0: '#fffbeb', g1: '#fffdf7' },
  ];
  const gIds = modes.map((m, i) => {
    const gid = nextUid('mg' + i);
    const lg = svg('linearGradient', { id: gid, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, defs);
    svg('stop', { offset: '0%', 'stop-color': m.g0 }, lg);
    svg('stop', { offset: '100%', 'stop-color': m.g1 }, lg);
    return gid;
  });

  // 顶部简洁标题
  const sideW = o.compact ? 0 : 124;
  if (sideW) {
    svg('rect', { x: 0, y: 0, width: sideW, height: hgt, fill: '#fbfcfd' }, s);
    svg('line', { x1: sideW, y1: 0, x2: sideW, y2: hgt, stroke: '#eceff5', 'stroke-width': 1 }, s);
    sIcon(s, 'arrowL', 12, 16, 15, th.minor, 2);
    sTxt(s, '设置', 32, 24, { fs: 14.5, weight: 700, color: th.ink });
    ['通用', '模型', '模式', '远程', '插件'].forEach((nm, i) => {
      const ny = 58 + i * 36;
      if (i === 2) svg('rect', { x: 10, y: ny - 13, width: sideW - 20, height: 28, rx: 8, fill: '#eef2f7' }, s);
      sTxt(s, nm, 26, ny, { fs: 13, weight: i === 2 ? 700 : 500, color: i === 2 ? th.ink : th.minor });
    });
  }

  const mx = sideW + 16, mw = w - mx - 16;
  sTxt(s, '当前模式', mx, 22, { fs: 15, weight: 700, color: th.ink });
  const gap = 12, cw = (mw - gap) / 2, ch = (hgt - 54 - gap) / 2;

  const cardEls = modes.map((m, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = mx + col * (cw + gap), cy = 40 + row * (ch + gap);
    const cg = svg('g', { style: `transform-origin:${(cx + cw / 2).toFixed(1)}px ${(cy + ch / 2).toFixed(1)}px` }, s);
    const baseRect = svg('rect', { x: cx, y: cy, width: cw, height: ch, rx: 16, fill: '#ffffff', stroke: '#e4e7ee', 'stroke-width': 1 }, cg);
    const tintRect = svg('rect', { x: cx, y: cy, width: cw, height: ch, rx: 16, fill: `url(#${gIds[i]})`, opacity: 0 }, cg);
    // 左侧 3px 竖直强调条
    const bar = svg('rect', { x: cx, y: cy + 12, width: 3.5, height: ch - 24, rx: 1.8, fill: m.col, opacity: 0 }, cg);
    // 编号圆点 + 图标色块 + 标题 + 标签
    svg('circle', { cx: cx + 22, cy: cy + 26, r: 9.5, fill: '#f1f5f9' }, cg);
    sTxt(cg, m.idx, cx + 22, cy + 26, { fs: 11, weight: 600, font: '"Inter"', color: '#64748b', anchor: 'middle' });
    svg('rect', { x: cx + 38, y: cy + 13, width: 26, height: 26, rx: 7, fill: m.soft }, cg);
    sIcon(cg, m.ic, cx + 44, cy + 19, 14, m.col, 2);
    sTxt(cg, m.nm, cx + 72, cy + 26, { fs: 15, weight: 700, color: th.ink });
    svg('rect', { x: cx + 108, y: cy + 17, width: m.tag.length * 10 + 14, height: 19, rx: 6, fill: '#f3f4f6' }, cg);
    sTxt(cg, m.tag, cx + 108 + (m.tag.length * 10 + 14) / 2, cy + 26.5, { fs: 10.5, color: '#64748b', anchor: 'middle' });
    // 右上角勾选徽章
    const chkG = svg('g', { opacity: 0 }, cg);
    svg('rect', { x: cx + cw - 36, y: cy + 14, width: 24, height: 24, rx: 7, fill: m.soft }, chkG);
    sIcon(chkG, 'check', cx + cw - 30, cy + 20, 12, m.col, 2.5);
    // 简介与底部「模式说明」（精确按 16 字断行，右侧留足呼吸边距）
    const d1 = m.desc.slice(0, 16), d2 = m.desc.slice(16, 33);
    sTxt(cg, d1, cx + 18, cy + 62, { fs: 12, color: '#525866' });
    sTxt(cg, d2, cx + 18, cy + 82, { fs: 12, color: '#525866' });
    svg('line', { x1: cx + 14, y1: cy + ch - 30, x2: cx + cw - 14, y2: cy + ch - 30, stroke: '#edf0f5', 'stroke-width': 1 }, cg);
    sTxt(cg, '模式说明', cx + cw - 18, cy + ch - 15, { fs: 11, color: '#64748b', anchor: 'end' });
    return { cg, baseRect, tintRect, bar, chkG, m, cx: cx + cw / 2, cy: cy + ch / 2 };
  });

  const setMode = (idxFloat) => {
    cardEls.forEach((c, i) => {
      const amt = clamp(1 - Math.abs(i - idxFloat), 0, 1);
      c.tintRect.setAttribute('opacity', amt.toFixed(3));
      c.bar.setAttribute('opacity', amt.toFixed(3));
      c.chkG.setAttribute('opacity', amt.toFixed(3));
      c.baseRect.setAttribute('stroke', mixHex('#e4e7ee', c.m.col, amt * 0.85));
      c.baseRect.setAttribute('stroke-width', (1 + amt * 0.8).toFixed(2));
      const sc = 1 + amt * 0.018;
      c.cg.setAttribute('transform', `translate(${c.cx} ${c.cy}) scale(${sc.toFixed(4)}) translate(${-c.cx} ${-c.cy})`);
    });
  };
  setMode(0);
  return { svg: s, setMode, centers: cardEls.map((c) => ({ x: c.cx, y: c.cy })) };
}

// ── 6. 像素级 DSHU 手机两级分类设置 UI（对齐 mobile-highlights.webp 中屏，支持二级页左滑推入！）──
function dshuSettings2LevelUI(parent, w, hgt, o = {}) {
  const th = dshuTheme(false);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const cid = nextUid('sc');
  svg('rect', { x: 0, y: 0, width: w, height: hgt }, svg('clipPath', { id: cid }, svg('defs', {}, s)));
  const root = svg('g', { 'clip-path': `url(#${cid})` }, s);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#ffffff' }, root);

  const statusH = 34;
  sStatusBar(root, w, { dark: false, time: '10:48' });

  // 第一级：设置分类列表（像素级还原 5 枚彩色圆角图标 + 高级配置）
  const lv1 = svg('g', {}, root);
  sIcon(lv1, 'arrowL', 16, statusH + 14, 18, th.ink, 2);
  sTxt(lv1, '设置', 44, statusH + 23, { fs: 18, weight: 700, color: th.ink });
  svg('line', { x1: 0, y1: statusH + 46, x2: w, y2: statusH + 46, stroke: '#eef1f6', 'stroke-width': 1 }, lv1);

  const cats = [
    ['gear',    '通用', '语言、外观、面板与存储管理',       '#2563eb', '#eff6ff'],
    ['db',      '模型', '模型服务商、默认模型与用量预算',   '#7c3aed', '#f5f3ff'],
    ['layers',  '模式', '对话工作模式、安全确认与独立代理', '#2563eb', '#eff6ff'],
    ['monitor', '远程', '远程服务接入与配对设备',           '#0d9488', '#ecfdf5'],
    ['sliders', '插件', '已安装扩展、能力管理与插件市场',   '#d97706', '#fffbeb'],
  ];
  const rowRects = cats.map(([ic, nm, ds, col, bg], i) => {
    const ry = statusH + 62 + i * 74;
    const rr = svg('rect', { x: 14, y: ry, width: w - 28, height: 64, rx: 14, fill: '#ffffff', stroke: '#eef1f6', 'stroke-width': 1 }, lv1);
    svg('rect', { x: 26, y: ry + 13, width: 38, height: 38, rx: 11, fill: bg }, lv1);
    sIcon(lv1, ic, 36, ry + 23, 18, col, 1.9);
    sTxt(lv1, nm, 76, ry + 23, { fs: 15.5, weight: 700, color: th.ink });
    sTxt(lv1, ds, 76, ry + 44, { fs: 11.5, color: th.minor });
    sIcon(lv1, 'arrowR', w - 38, ry + 24, 15, '#cbd5e1', 2);
    return { rr, cx: w / 2, cy: ry + 32 };
  });
  const advY = statusH + 62 + 5 * 74 + 10;
  sTxt(lv1, '高级配置', 18, advY, { fs: 12.5, color: th.minor });
  svg('rect', { x: 14, y: advY + 14, width: w - 28, height: 64, rx: 14, fill: '#ffffff', stroke: '#eef1f6', 'stroke-width': 1 }, lv1);
  svg('rect', { x: 26, y: advY + 27, width: 38, height: 38, rx: 11, fill: '#f3f4f6' }, lv1);
  sIcon(lv1, 'hash', 36, advY + 37, 18, '#525866', 2);
  sTxt(lv1, '打开配置文件', 76, advY + 37, { fs: 15, weight: 700, color: th.ink });
  sTxt(lv1, '直接编辑 YAML、管理存档点与损坏恢复', 76, advY + 58, { fs: 11.5, color: th.minor });

  // 第二级：全屏推入详情页（左上角统一返回箭头！）
  const lv2 = svg('g', { transform: `translate(${w + 8} 0)` }, root);
  svg('rect', { x: 0, y: statusH, width: w, height: hgt - statusH, fill: '#ffffff' }, lv2);
  sIcon(lv2, 'arrowL', 16, statusH + 14, 18, '#2563eb', 2.4);
  sTxt(lv2, o.lv2Title || '通用 · 存储管理', 44, statusH + 23, { fs: 17, weight: 700, color: th.ink });
  svg('line', { x1: 0, y1: statusH + 46, x2: w, y2: statusH + 46, stroke: '#eef1f6', 'stroke-width': 1 }, lv2);
  const lv2Items = o.lv2Items || [
    ['语言与外观', '跟随系统 · 深浅色自动切换'],
    ['个人备份（加密 ZIP）', 'AES-256 · 导出后自动校验'],
    ['系统镜像（.dshu）', 'Fedora 45 独立导出与恢复'],
    ['保持后台唤醒', '长任务自动持 WakeLock'],
  ];
  lv2Items.forEach(([nm, ds], i) => {
    const ry = statusH + 66 + i * 76;
    svg('rect', { x: 16, y: ry, width: w - 32, height: 64, rx: 14, fill: '#f6f8fb', stroke: '#e5eaf2', 'stroke-width': 1 }, lv2);
    sTxt(lv2, nm, 30, ry + 23, { fs: 14.5, weight: 700, color: th.ink });
    sTxt(lv2, ds, 30, ry + 44, { fs: 11.5, color: th.minor });
    sIcon(lv2, 'arrowR', w - 40, ry + 24, 15, '#94a3b8', 2);
  });

  svg('rect', { x: w / 2 - 58, y: hgt - 9, width: 116, height: 3.5, rx: 2, fill: 'rgba(15,17,21,0.34)' }, root);

  return {
    svg: s, root, rowRects,
    setPush(u, tapRow = 0) {
      const k = clamp(u);
      lv1.setAttribute('transform', `translate(${lerp(0, -w * 0.24, k).toFixed(1)} 0)`);
      lv1.setAttribute('opacity', lerp(1, 0.55, k).toFixed(3));
      lv2.setAttribute('transform', `translate(${lerp(w + 8, 0, k).toFixed(1)} 0)`);
      rowRects.forEach((r, i) => {
        r.rr.setAttribute('fill', i === tapRow && k > 0 && k < 0.25 ? '#eff6ff' : '#ffffff');
      });
    },
  };
}

// ── 7. 像素级 360° 墨滴启动与离线工具展开 UI（活版 bootstrap-ink.webp！）──
function dshuInkBootUI(parent, w, hgt, o = {}) {
  const dark = o.dark === true;
  const th = dshuTheme(dark);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: th.paper }, s);
  sStatusBar(s, w, { dark, time: '11:38 12月30日 周三', tablet: w > 520 });

  const cx = w / 2, cy = Math.round(hgt * 0.43);
  // 中心黑底白鲸圆角图标
  const icSz = w > 520 ? 96 : 78;
  svg('rect', { x: cx - icSz / 2, y: cy - icSz / 2, width: icSz, height: icSz, rx: Math.round(icSz * 0.24), fill: '#0b0e14', stroke: dark ? '#2a303e' : '#111827', 'stroke-width': 1.2 }, s);
  sWhale(s, cx - icSz * 0.34, cy - icSz * 0.24, icSz * 0.68, '#ffffff');

  // 10 颗真实 360° 墨滴粒子（椭圆随轨道切线旋转并脉动吸合）
  const inkCol = dark ? '#94a3b8' : '#111827';
  const drops = Array.from({ length: 10 }, (_, i) => ({
    el: svg('ellipse', { rx: 5.2 + (i % 3) * 1.4, ry: 2.8 + (i % 2) * 0.8, fill: inkCol }, s),
    a0: i * (Math.PI * 2 / 10), rBase: (w > 520 ? 116 : 86) + (i % 3) * 24, spd: 0.72 + (i % 2) * 0.22,
  }));

  const pctY = Math.round(hgt * 0.74);
  const pctEl = sTxt(s, '0%', cx, pctY, { fs: w > 520 ? 34 : 28, weight: 400, font: '"Inter"', color: th.ink, anchor: 'middle' });
  const barW = Math.min(260, w - 90), barY = pctY + 26;
  svg('rect', { x: cx - barW / 2, y: barY, width: barW, height: 4.5, rx: 2.2, fill: dark ? '#262934' : '#e5e7eb' }, s);
  const barFill = svg('rect', { x: cx - barW / 2, y: barY, width: 0, height: 4.5, rx: 2.2, fill: dark ? '#e2e8f0' : '#0f1115' }, s);
  const capEl = sTxt(s, '正在准备离线工具...', cx, barY + 26, { fs: 15, color: th.minor, anchor: 'middle' });
  sTxt(s, '首次安装或工具链升级耗时较长，一般需要 2–5 分钟，可在通知栏查看实时进度', cx, barY + 50, { fs: 12.5, color: th.muted, anchor: 'middle' });
  svg('rect', { x: w / 2 - 68, y: hgt - 10, width: 136, height: 4, rx: 2, fill: dark ? 'rgba(255,255,255,0.4)' : 'rgba(15,17,21,0.34)' }, s);

  return {
    svg: s,
    update(t, pctU) {
      const u = clamp(pctU);
      const pct = Math.round(u * 100);
      pctEl.textContent = pct + '%';
      barFill.setAttribute('width', (barW * u).toFixed(1));
      capEl.textContent = pct >= 99 ? 'Fedora 45 离线工具链已就绪' : '正在准备离线工具...';
      for (const dp of drops) {
        const a = dp.a0 + t * dp.spd;
        const r = dp.rBase + Math.sin(t * 2.1 + dp.a0) * 10;
        const dx = cx + Math.cos(a) * r, dy = cy + Math.sin(a) * r;
        dp.el.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${(a * 180 / Math.PI + 90).toFixed(1)})`);
        dp.el.setAttribute('opacity', (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(a * 2 + t))).toFixed(2));
      }
    },
  };
}

// ── 8. 像素级 DSHU 存储管理页（对齐 StorageScreen.kt！）──
function dshuStorageUI(parent, w, hgt) {
  const th = dshuTheme(false);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: '#ffffff' }, s);
  sStatusBar(s, w, { dark: false, time: '10:53' });
  sIcon(s, 'arrowL', 16, 48, 18, '#2563eb', 2.4);
  sTxt(s, '存储管理', 44, 57, { fs: 18, weight: 700, color: th.ink });
  svg('line', { x1: 0, y1: 80, x2: w, y2: 80, stroke: '#eef1f6', 'stroke-width': 1 }, s);

  sTxt(s, '已用 2.34 GB', 20, 106, { fs: 20, weight: 700, color: th.ink });
  sTxt(s, '设备可用空间 48.2 GB', 20, 128, { fs: 12.5, color: th.minor });
  // 多色分段用量条（严格对应 StorageScreen.kt 五段色 + 圆角裁切）
  const barW = w - 40;
  const bCid = nextUid('sb');
  svg('rect', { x: 20, y: 146, width: barW, height: 8, rx: 4 }, svg('clipPath', { id: bCid }, svg('defs', {}, s)));
  svg('rect', { x: 20, y: 146, width: barW, height: 8, rx: 4, fill: '#e5e7eb' }, s);
  const segG = svg('g', { 'clip-path': `url(#${bCid})` }, s);
  const segs = [
    [0.14, '#0f1115'], [0.22, '#2563eb'], [0.46, '#15803d'], [0.08, '#94a3b8'], [0.10, '#a16207'],
  ];
  let sx = 20;
  const segRects = segs.map(([frac, col]) => {
    const rw = Math.round(barW * frac);
    const el = svg('rect', { x: sx, y: 146, width: 0, height: 8, fill: col }, segG);
    sx += rw;
    return { el, targetW: rw };
  });

  const rows = [
    ['主目录（项目与配置）', '342 MB ›'],
    ['运行环境工具链', '528 MB'],
  ];
  rows.forEach(([l, r], i) => {
    const ry = 182 + i * 38;
    sTxt(s, l, 20, ry, { fs: 14, color: th.ink });
    sTxt(s, r, w - 20, ry, { fs: 13, font: '"Inter"', color: th.minor, anchor: 'end' });
  });
  // 个人备份按钮
  const expG = svg('g', { style: `transform-origin:${w / 2}px 282px` }, s);
  const expRect = svg('rect', { x: 20, y: 262, width: w - 40, height: 42, rx: 12, fill: '#2563eb' }, expG);
  sTxt(expG, '个人备份（加密 ZIP）· 导出', w / 2, 283, { fs: 14, weight: 700, color: '#ffffff', anchor: 'middle' });

  sTxt(s, '系统镜像', 20, 336, { fs: 13.5, weight: 700, color: '#2563eb' });
  sTxt(s, 'Fedora 45 根文件系统', 20, 362, { fs: 14, color: th.ink });
  sTxt(s, '1.12 GB ›', w - 20, 362, { fs: 13, font: '"Inter"', color: th.minor, anchor: 'end' });
  const half = (w - 48) / 2;
  svg('rect', { x: 20, y: 386, width: half, height: 38, rx: 10, fill: '#eef4ff' }, s);
  sTxt(s, '导出镜像 (.dshu)', 20 + half / 2, 405, { fs: 13, weight: 600, color: '#2563eb', anchor: 'middle' });
  svg('rect', { x: 28 + half, y: 386, width: half, height: 38, rx: 10, fill: '#eef4ff' }, s);
  sTxt(s, '导入镜像', 28 + half * 1.5, 405, { fs: 13, weight: 600, color: '#2563eb', anchor: 'middle' });

  sTxt(s, '缓存与历史留底', 20, 456, { fs: 13.5, weight: 700, color: '#2563eb' });
  sTxt(s, 'WebView 缓存', 20, 482, { fs: 14, color: th.ink });
  sTxt(s, '42 MB', w - 20, 482, { fs: 13, font: '"Inter"', color: th.minor, anchor: 'end' });
  svg('rect', { x: w / 2 - 58, y: hgt - 9, width: 116, height: 3.5, rx: 2, fill: 'rgba(15,17,21,0.34)' }, s);

  return {
    svg: s, expCenter: { x: w / 2, y: 283 },
    setProgress(u, pressAmt = 0) {
      const k = ease.out3(clamp(u));
      let cur = 20;
      for (const seg of segRects) {
        const ww = seg.targetW * k;
        seg.el.setAttribute('x', cur.toFixed(1));
        seg.el.setAttribute('width', ww.toFixed(1));
        cur += ww;
      }
      const sc = 1 - pressAmt * 0.06;
      expG.setAttribute('transform', `translate(${w / 2} 282) scale(${sc.toFixed(3)}) translate(${-w / 2} -282)`);
      expRect.setAttribute('fill', pressAmt > 0.1 ? '#1d4ed8' : '#2563eb');
    },
  };
}

// ── 9. 像素级 DSHU 内置 WebView 授权浮层 UI（对齐 InAppBrowser.kt，支持丝滑上滑/收回与进度条！）──
function dshuInAppAuthUI(parent, w, hgt) {
  const th = dshuTheme(true);
  const s = svg('svg', { viewBox: `0 0 ${w} ${hgt}`, width: w, height: hgt, style: 'position:absolute;left:0;top:0;display:block' }, parent);
  const cid = nextUid('ac');
  svg('rect', { x: 0, y: 0, width: w, height: hgt }, svg('clipPath', { id: cid }, svg('defs', {}, s)));
  const root = svg('g', { 'clip-path': `url(#${cid})` }, s);

  // 底层：真实 DSHU 暗色开发首页（授权关闭后立刻显露）
  svg('rect', { x: 0, y: 0, width: w, height: hgt, fill: th.paper }, root);
  sStatusBar(root, w, { dark: true, time: '10:53' });
  sPanelTabs(root, w, 34, { dark: true, h: 44, active: 1, leftIcon: 'sidebar', rightIcon: 'dots' });
  sWhale(root, w / 2 - 26, 230, 52, '#ffffff');
  sTxt(root, '更自由的探索未至之境', w / 2, 286, { fs: 19, weight: 700, color: '#f8fafc', anchor: 'middle' });
  svg('rect', { x: 20, y: 332, width: w - 40, height: 108, rx: 16, fill: '#202126', stroke: th.hairline, 'stroke-width': 1.1 }, root);
  sTxt(root, '已登录 DeepSeek · 开始构建...', 36, 358, { fs: 13.5, color: '#94a3b8' });
  svg('circle', { cx: w - 42, cy: 416, r: 14, fill: '#2563eb' }, root);
  sIcon(root, 'send', w - 49, 409, 14, '#ffffff', 2.2);

  // 上滑的 InAppBrowser 安全浮层（带顶部网页加载进度条 + 确认授权按钮 + 成功勾）
  const shY = 78, shH = hgt - shY;
  const sheet = svg('g', { transform: `translate(0 ${shH + 20})` }, root);
  svg('rect', { x: 0, y: shY, width: w, height: shH + 20, rx: 18, fill: '#141821', stroke: '#2a3142', 'stroke-width': 1.2 }, sheet);
  // 顶栏
  svg('rect', { x: 0, y: shY, width: w, height: 48, rx: 16, fill: '#1a1f2b' }, sheet);
  svg('line', { x1: 0, y1: shY + 48, x2: w, y2: shY + 48, stroke: '#2a3142', 'stroke-width': 1 }, sheet);
  sIcon(sheet, 'lock', 16, shY + 15, 17, '#4ade80', 2);
  sTxt(sheet, 'DeepSeek 账号授权', 40, shY + 18, { fs: 14.5, weight: 700, color: '#f8fafc' });
  sTxt(sheet, '/dsh/authorize · 内置安全 WebView', 40, shY + 35, { fs: 10.5, font: '"Mono"', color: '#94a3b8' });
  sIcon(sheet, 'cross', w - 34, shY + 15, 17, '#94a3b8', 2);
  const loadBar = svg('rect', { x: 0, y: shY + 47, width: 0, height: 2.5, fill: '#6ea2ff' }, sheet);

  // 居中授权卡片
  svg('rect', { x: w / 2 - 34, y: shY + 96, width: 68, height: 68, rx: 18, fill: '#0b0e14', stroke: '#2b3346', 'stroke-width': 1.2 }, sheet);
  sWhale(sheet, w / 2 - 22, shY + 114, 44, '#ffffff');
  sTxt(sheet, 'DeepSeek 账号登录', w / 2, shY + 190, { fs: 19, weight: 800, color: '#f8fafc', anchor: 'middle' });
  sTxt(sheet, '授权后自动回环回调并关闭浮层', w / 2, shY + 216, { fs: 12.5, color: '#94a3b8', anchor: 'middle' });

  const btnY = shY + 264;
  const btnG = svg('g', { style: `transform-origin:${w / 2}px ${btnY + 23}px` }, sheet);
  const btnRect = svg('rect', { x: 34, y: btnY, width: w - 68, height: 46, rx: 13, fill: '#2563eb' }, btnG);
  const btnLbl = sTxt(btnG, '确认授权登录', w / 2, btnY + 23, { fs: 15, weight: 700, color: '#ffffff', anchor: 'middle' });

  const okG = svg('g', { opacity: 0 }, sheet);
  svg('rect', { x: 52, y: btnY + 68, width: w - 104, height: 46, rx: 13, fill: '#132a20', stroke: '#4ade80', 'stroke-width': 1.4 }, okG);
  sIcon(okG, 'check', w / 2 - 58, btnY + 82, 18, '#4ade80', 2.6);
  sTxt(okG, '授权已完成', w / 2 + 10, btnY + 91, { fs: 14.5, weight: 700, color: '#86efac', anchor: 'middle' });

  svg('rect', { x: w / 2 - 58, y: hgt - 9, width: 116, height: 3.5, rx: 2, fill: 'rgba(255,255,255,0.42)' }, root);

  return {
    svg: s, btnCenter: { x: w / 2, y: btnY + 23 },
    update(slideU, loadU, pressAmt, okAmt) {
      sheet.setAttribute('transform', `translate(0 ${lerp(shH + 20, 0, clamp(slideU)).toFixed(1)})`);
      loadBar.setAttribute('width', (w * clamp(loadU)).toFixed(1));
      loadBar.setAttribute('opacity', loadU >= 0.99 ? '0' : '1');
      const sc = 1 - pressAmt * 0.06;
      btnG.setAttribute('transform', `translate(${w / 2} ${btnY + 23}) scale(${sc.toFixed(3)}) translate(${-w / 2} ${-(btnY + 23)})`);
      btnRect.setAttribute('opacity', lerp(1, 0.48, clamp(okAmt)).toFixed(2));
      btnLbl.textContent = okAmt > 0.5 ? '正在返回对话...' : '确认授权登录';
      okG.setAttribute('opacity', clamp(okAmt).toFixed(3));
    },
  };
}
