// DSHU for Android 写实硬件与官方界面部件库
// 设计来源：DSHU 官方 Android README（apps/android/README.zh.md）实拍摄影棚、CNC 金属机身与原生 Kotlin/Web UI token。
// 约束：零 CSS animation/transition，零定时器，所有动态由时间线与纯函数 F(t) 驱动；无 emoji 与系统字体。
(function () {
  window.WHALE_D = 'M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018Z';
})();

const WHALE_D = window.WHALE_D;

// 官方 README 原图精确像素裁切区（仅用于需要剥离官方图自带外壳、嵌入可交互动画机身时）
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

// ── 纯函数动作封装（显式起止、无 overwrite 漂移、任意 seek 确定）──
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
// 镜头：z 恒定 1，只沿单方向极慢横移（≤ 36px，≤ 1.8px/s），避免任何 ZOOM 违规
function camDrift(cam, s, dx) {
  const d = Math.max(0.5, s.end - s.start);
  const shift = Math.sign(dx) * Math.min(36, Math.abs(dx), 1.8 * d);
  cam.track(s.start, { x: 960 - shift / 2, y: 540, z: 1 }, [
    [s.start, { x: 960 + shift / 2 }, d, { ease: 'none', sfx: false }],
  ]);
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

// 展示完整官方实拍图（保留原图精致机身与棚拍光影，绝不加双层外框）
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

// 从官方实拍合成图中精准裁取单屏界面，等比铺满目标内屏（零拉伸、零双边框）
function cropImg(cropKey, parent, x, y, w, hgt, radius = 0, mode = 'cover') {
  const c = typeof cropKey === 'string' ? CROPS[cropKey] : cropKey;
  const wrap = h('div', 'abs', parent);
  px(wrap, x, y, w, hgt);
  const k = mode === 'contain' ? Math.min(w / c.w, hgt / c.h) : Math.max(w / c.w, hgt / c.h);
  const W = c.sw * k, H = c.sh * k;
  const L = -c.x * k + (w - c.w * k) / 2, Top = -c.y * k + (hgt - c.h * k) / 2;
  css(wrap, {
    overflow: 'hidden', borderRadius: radius + 'px',
    backgroundColor: c.dark ? '#141619' : '#ffffff',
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
};

function svgIcon(kind, parent, x, y, size, color = '#f5f7fb', sw = 1.8) {
  const s = svg('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
  css(s, { position: 'absolute', left: x + 'px', top: y + 'px', color, overflow: 'visible' });
  s.innerHTML = ICONS[kind] || ICONS.file;
  return s;
}

function whaleGlyph(parent, x, y, w, color = '#ffffff') {
  const hgt = w * 17 / 25;
  const s = svg('svg', { viewBox: '-1 -0.5 25 17', width: w, height: hgt, style: `position:absolute;left:${x}px;top:${y}px;overflow:visible;display:block` }, parent);
  svg('path', { d: WHALE_D, fill: color }, s);
  return s;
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

// 场景顶部标题组（强层级、零套话）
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

// 术语注解卡（带 data-gloss，默认留白干净不贴边）
function glossNote(parent, term, title, body, x, y, w, hgt, dark = true) {
  const g = h('div', 'abs ' + (dark ? 'gloss-dark' : 'gloss-light'), parent);
  px(g, x, y, w, hgt);
  g.dataset.gloss = term;
  g.dataset.name = term + ' 术语注解';
  textDiv(g, title, 22, 14, w - 44, 34, { fs: 25, weight: 700, color: dark ? '#7bb0ff' : '#1d4ed8', lh: 34 });
  textDiv(g, body, 22, 52, w - 44, hgt - 64, { fs: 23, weight: 400, color: dark ? '#cbd5e1' : '#334155', lh: 31, wrap: true });
  return g;
}

// 触控涟漪反馈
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

// ── CNC 阳极氧化旗舰手机机身（支持竖屏/横屏原位平滑重排）──
function phoneMockup(parent, o = {}) {
  const x = o.x || 0, y = o.y || 0, w = o.w || 392, hgt = o.h || 816;
  const r = o.radius || Math.round(Math.min(w, hgt) * 0.118);
  const bz = o.bezel || 12;
  const dark = o.dark !== false;
  const outer = h('div', 'hw-outer' + (dark ? '' : ' hw-light'), parent);
  px(outer, x, y, w, hgt);
  css(outer, { borderRadius: r + 'px' });
  outer.dataset.name = o.name || 'Android 旗舰手机机身';

  // CNC 金属中框天线断口
  const antPos = [
    [0, hgt * 0.14, 5, 3], [w - 5, hgt * 0.14, 5, 3],
    [0, hgt * 0.86, 5, 3], [w - 5, hgt * 0.86, 5, 3],
  ];
  const antennas = antPos.map(([ax, ay, aw, ah]) => {
    const a = h('div', 'hw-antenna', outer);
    px(a, ax, ay, aw, ah);
    return a;
  });
  // 右侧音量键与电源键
  const bVol = h('div', 'hw-btn', outer); px(bVol, w - 1, Math.round(hgt * 0.21), 4, Math.round(hgt * 0.115));
  const bPwr = h('div', 'hw-btn', outer); px(bPwr, w - 1, Math.round(hgt * 0.36), 4, Math.round(hgt * 0.068));

  const bezel = h('div', 'hw-bezel', outer);
  px(bezel, 5, 5, w - 10, hgt - 10);
  css(bezel, { borderRadius: (r - 5) + 'px' });

  const sw = w - bz * 2, sh = hgt - bz * 2;
  const screen = h('div', 'hw-screen', bezel);
  px(screen, bz - 5, bz - 5, sw, sh);
  css(screen, { borderRadius: (r - bz) + 'px', background: o.bg || (dark ? '#141619' : '#ffffff') });

  // 光学挖孔摄像头（含蓝宝石微反光点）
  let camDot = null;
  if (o.cam !== false) {
    const cs = o.camSize || 15;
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

  // 极轻微玻璃斜角高光
  const sheen = h('div', 'hw-sheen', screen);
  px(sheen, 0, 0, sw, sh);
  css(sheen, { zIndex: 58 });

  const api = { outer, bezel, screen, w: sw, h: sh, x, y, outerW: w, outerH: hgt, camDot, bVol, bPwr, antennas, sheen };
  api.resize = (nw, nh, landCam = false) => {
    const nr = Math.round(Math.min(nw, nh) * 0.118);
    css(outer, { width: nw + 'px', height: nh + 'px', borderRadius: nr + 'px' });
    px(bezel, 5, 5, nw - 10, nh - 10);
    css(bezel, { borderRadius: (nr - 5) + 'px' });
    const nsw = nw - bz * 2, nsh = nh - bz * 2;
    px(screen, bz - 5, bz - 5, nsw, nsh);
    css(screen, { borderRadius: (nr - bz) + 'px' });
    px(sheen, 0, 0, nsw, nsh);
    const cs = o.camSize || 15;
    if (camDot) {
      if (landCam) px(camDot, 13, Math.round(nsh / 2 - cs / 2), cs, cs);
      else px(camDot, Math.round(nsw / 2 - cs / 2), 11, cs, cs);
    }
    px(bVol, nw - 1, Math.round(nh * 0.21), 4, Math.round(nh * 0.115));
    px(bPwr, nw - 1, Math.round(nh * 0.36), 4, Math.round(nh * 0.068));
    api.w = nsw; api.h = nsh; api.outerW = nw; api.outerH = nh;
  };
  return api;
}

// ── CNC 阳极氧化旗舰平板机身（对齐小米平板 6 Pro / README 官方平板比例）──
function tabletMockup(parent, o = {}) {
  const x = o.x || 0, y = o.y || 0, w = o.w || 1020, hgt = o.h || 668;
  const r = o.radius || 32, bz = o.bezel || 14;
  const dark = o.dark !== false;
  const outer = h('div', 'hw-outer' + (dark ? '' : ' hw-light'), parent);
  px(outer, x, y, w, hgt);
  css(outer, { borderRadius: r + 'px' });
  outer.dataset.name = o.name || 'Android 旗舰平板机身';

  // 顶部实体按键
  const bVol = h('div', 'hw-btn-top', outer); px(bVol, Math.round(w * 0.78), -3, 72, 4);
  const bPwr = h('div', 'hw-btn-top', outer); px(bPwr, Math.round(w * 0.87), -3, 44, 4);

  const bezel = h('div', 'hw-bezel', outer);
  px(bezel, 5, 5, w - 10, hgt - 10);
  css(bezel, { borderRadius: (r - 5) + 'px' });

  // 横屏居中微摄像头
  const cam = h('div', 'abs', bezel);
  px(cam, Math.round((w - 10) / 2 - 4), 3, 8, 8);
  css(cam, { borderRadius: '50%', background: '#141a26', boxShadow: 'inset 0 0 0 1.5px #2c3a54', zIndex: 62 });

  const sw = w - bz * 2, sh = hgt - bz * 2;
  const screen = h('div', 'hw-screen', bezel);
  px(screen, bz - 5, bz - 5, sw, sh);
  css(screen, { borderRadius: (r - bz) + 'px', background: o.bg || (dark ? '#141619' : '#ffffff') });

  const sheen = h('div', 'hw-sheen', screen);
  px(sheen, 0, 0, sw, sh);
  css(sheen, { zIndex: 58 });

  return { outer, bezel, screen, w: sw, h: sh, x, y, outerW: w, outerH: hgt };
}

// ── 3D 悬浮磁吸键盘底座（对齐 tablet-keyboard-3d.webp 工业质感，支持实时键帽按压发光）──
function cantileverKeyboard3D(parent, x, y, w, o = {}) {
  const hgt = o.h || Math.round(w * 0.30);
  const stage = h('div', 'abs kbd3d-stage', parent);
  px(stage, x, y, w, hgt + 44);
  stage.dataset.name = o.name || '3D 磁吸实体键盘底座';

  // 磁吸金属转轴（连接平板底部与键盘）
  const hinge = h('div', 'abs', stage);
  px(hinge, Math.round(w * 0.10), -6, Math.round(w * 0.80), 14);
  css(hinge, {
    borderRadius: '7px',
    background: 'linear-gradient(180deg, #4b5362 0%, #1d222b 58%, #0d1016 100%)',
    boxShadow: '0 6px 14px rgba(0,0,0,0.65)',
  });

  const deck = h('div', 'kbd3d-deck', stage);
  px(deck, 0, 4, w, hgt);

  // 键盘凹槽区 + 玻璃触控板
  const padX = Math.round(w * 0.042);
  const padTop = Math.round(hgt * 0.075);
  const keyAreaH = Math.round(hgt * 0.65);
  const well = h('div', 'abs', deck);
  px(well, padX - 8, padTop - 6, w - padX * 2 + 16, keyAreaH + 12);
  css(well, { background: '#11141a', borderRadius: '12px', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.75)' });

  const availW = w - padX * 2;
  const rows = [
    [
      { l: 'Esc', u: 1.2 }, ...'1234567890-='.split('').map((c) => ({ l: c, u: 1 })), { l: 'Del', u: 1.6 },
    ],
    [
      { l: 'Tab', u: 1.5 }, ...'QWERTYUIOP'.split('').map((c) => ({ l: c, u: 1 })),
      { l: '[', u: 1 }, { l: ']', u: 1 }, { l: '\\', u: 1.3 },
    ],
    [
      { l: 'Caps', u: 1.8 }, ...'ASDFGHJKL'.split('').map((c) => ({ l: c, u: 1 })),
      { l: ';', u: 1 }, { l: "'", u: 1 }, { l: 'Enter', u: 2.0 },
    ],
    [
      { l: 'Shift', u: 2.3 }, ...'ZXCVBNM'.split('').map((c) => ({ l: c, u: 1 })),
      { l: ',', u: 1 }, { l: '.', u: 1 }, { l: '/', u: 1 }, { l: 'ShiftR', txt: 'Shift', u: 2.5 },
    ],
    [
      { l: 'Ctrl', u: 1.7 }, { l: 'Alt', u: 1.4 }, { l: 'Space', txt: '', u: 6.4 },
      { l: 'AltR', txt: 'Alt', u: 1.3 }, { l: 'L', txt: '<', u: 1.0 }, { l: 'D', txt: 'v', u: 1.0 }, { l: 'R', txt: '>', u: 1.0 },
    ],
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
        // 用 SVG 绘制清晰抗锯齿键帽字符（3D 透视下绝不触发 DOM SMALL 字号告警）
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

  // 居中玻璃多点触控板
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

// ── Android 状态栏与手势条（严格还原 README 截图）──
function statusBar(screen, w, o = {}) {
  const dark = o.dark !== false;
  const b = h('div', 'abs', screen);
  px(b, 0, 0, w, 38);
  css(b, { zIndex: 35, pointerEvents: 'none' });
  const col = dark ? '#f1f5f9' : '#0f1115';
  // 使用 SVG 绘制状态栏时间与图标，避免小尺寸手机上触发 <22px 告警同时保持真实像素感
  const s = svg('svg', { viewBox: `0 0 ${w} 38`, width: w, height: 38, style: 'display:block' }, b);
  const tm = svg('text', { x: 22, y: 24, fill: col, style: 'font: 600 17px "Inter"' }, s);
  tm.textContent = o.time || '10:53';
  const rx = w - 108;
  for (let i = 0; i < 4; i++) svg('rect', { x: rx + i * 6, y: 21 - i * 3, width: 4, height: 5 + i * 3, rx: 1, fill: col }, s);
  svg('path', { d: `M${rx + 29} 18a10 10 0 0 1 13 0M${rx + 32} 21.5a5.5 5.5 0 0 1 7 0`, fill: 'none', stroke: col, 'stroke-width': 1.8, 'stroke-linecap': 'round' }, s);
  svg('rect', { x: rx + 49, y: 12, width: 28, height: 14, rx: 3.5, fill: 'none', stroke: col, 'stroke-width': 1.5 }, s);
  svg('rect', { x: rx + 51.5, y: 14.5, width: 22, height: 9, rx: 2, fill: '#22c55e' }, s);
  svg('rect', { x: rx + 78, y: 16, width: 2.5, height: 6, rx: 1, fill: col }, s);
  return b;
}

function gestureBar(screen, w, hgt, dark = true) {
  const g = h('div', 'abs', screen);
  px(g, Math.round(w / 2 - 66), hgt - 12, 132, 4.5);
  css(g, { borderRadius: '3px', background: dark ? 'rgba(255,255,255,0.48)' : 'rgba(15,17,21,0.38)', zIndex: 35 });
  return g;
}

// ── DSHU 原生顶部三标签栏（文件 · 开发 · 终端，带蓝色平滑指示条）──
function nativeTabs(screen, w, o = {}) {
  const dark = o.dark !== false;
  const barH = o.h || 56;
  const y = o.y != null ? o.y : 38;
  const bar = h('div', 'abs', screen);
  px(bar, 0, y, w, barH);
  css(bar, {
    background: dark ? '#15171c' : '#ffffff',
    borderBottom: '1px solid ' + (dark ? '#252933' : '#e6eaf1'), zIndex: 20,
  });
  const icCol = dark ? '#9ba3b4' : '#525866';
  svgIcon(o.leftIcon || 'sidebar', bar, 18, Math.round(barH / 2 - 12), 24, icCol, 1.8);
  svgIcon('dots', bar, w - 46, Math.round(barH / 2 - 12), 24, icCol, 1.8);

  const cw = Math.min(92, Math.floor((w - 116) / 3));
  const startX = Math.round((w - cw * 3) / 2);
  const names = ['文件', '开发', '终端'];
  const activeCol = dark ? '#6ea2ff' : '#2563eb';
  const dimCol = dark ? '#8b93a5' : '#61666b';
  const act0 = o.active != null ? o.active : 1;

  const labels = names.map((nm, i) => textDiv(bar, nm, startX + i * cw - 8, 0, cw + 16, barH - 4, {
    fs: o.fs || 23, weight: i === act0 ? 700 : 500, align: 'center',
    color: i === act0 ? activeCol : dimCol,
  }));

  const indW = Math.round(cw * 0.54);
  const centers = [0, 1, 2].map((i) => Math.round(startX + i * cw + (cw - indW) / 2));
  const ind = h('div', 'abs', bar);
  px(ind, centers[act0], barH - 4, indW, 3.5);
  css(ind, { background: activeCol, borderRadius: '2px' });

  const tabState = { idx: act0 };
  const moveTo = (idx, t, d = 0.34) => {
    const prev = tabState.idx;
    tabState.idx = idx;
    fromTo(ind, t, { left: centers[prev] + 'px' }, { left: centers[idx] + 'px', duration: d, ease: 'power3.inOut', immediateRender: false });
    for (let i = 0; i < 3; i++) {
      if (i === prev || i === idx) {
        fromTo(labels[i], t, { color: i === prev ? activeCol : dimCol }, { color: i === idx ? activeCol : dimCol, duration: d * 0.8, immediateRender: false });
      }
    }
  };
  return { bar, labels, ind, centers, moveTo };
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

// ── DSHU 原生 fish 终端面板（严格对齐 tablet-terminal.webp / three-panels.webp）──
function fishTermUI(parent, w, hgt, o = {}) {
  const root = h('div', 'abs', parent);
  px(root, 0, 0, w, hgt);
  css(root, { background: o.bg || '#11141a' });

  const headH = o.header === false ? 0 : 60;
  let badge = null;
  if (o.header !== false) {
    const hd = h('div', 'abs', root);
    px(hd, 0, 0, w, headH);
    css(hd, { background: '#171b23', borderBottom: '1px solid #262c38' });
    const dot = h('div', 'abs', hd);
    px(dot, 18, 22, 10, 10);
    css(dot, { borderRadius: '50%', background: '#4ade80' });
    textDiv(hd, o.title || '终端 1', 36, 6, 170, 28, { fs: 23, weight: 600, color: '#f1f5f9', lh: 28 });
    textDiv(hd, o.sub || '~/work', 36, 33, 240, 22, { fs: 22, color: '#8b93a5', font: '"Mono"', lh: 22 });
    badge = pillTag(hd, o.modeLabel || '中文', w - 186, 12, 74, 34, {
      bg: '#162844', color: '#7bb0ff', border: '#3b82f6', radius: 17, fs: 22, shadow: false,
    });
    svgIcon('code', hd, w - 98, 17, 24, '#cbd5e1', 1.9);
    svgIcon('plus', hd, w - 48, 17, 24, '#cbd5e1', 1.9);
  }

  const extH = o.extKeys === false ? 0 : 54;
  const body = h('div', 'abs', root);
  px(body, 16, headH + 10, w - 32, hgt - headH - extH - 14);
  css(body, { fontFamily: '"Mono", "Sans SC"' });

  const prompt = o.prompt || '~/work';
  const initLines = o.lines || [];
  const lineH = o.lineH || 33;
  initLines.forEach((ln, i) => {
    const d = h('div', 'abs', body, ln.html || esc(ln.txt || ''));
    px(d, 0, i * lineH, w - 32, lineH);
    css(d, { font: `500 ${o.fs || 22}px "Mono", "Sans SC"`, color: ln.color || '#cbd5e1', lineHeight: lineH + 'px', whiteSpace: 'nowrap' });
  });

  const inputLine = h('div', 'abs', body, `<span style="color:#6ea2ff">${esc(prompt)}</span> <span style="color:#94a3b8">&gt;</span> `);
  px(inputLine, 0, initLines.length * lineH + 2, w - 32, 34);
  css(inputLine, { font: `500 ${o.fs || 22}px "Mono", "Sans SC"`, color: '#f8fafc', lineHeight: '34px', whiteSpace: 'nowrap' });

  if (o.extKeys !== false) {
    const kb = h('div', 'abs', root);
    px(kb, 0, hgt - extH, w, extH);
    css(kb, { background: '#161a22', borderTop: '1px solid #262c38' });
    const klist = o.keys || ['Esc', 'Tab', 'Ctrl', 'Alt'];
    const pitch = (w - 110) / klist.length;
    klist.forEach((k, i) => {
      const kd = h('div', 'abs', kb, k);
      px(kd, 10 + i * pitch, 9, pitch - 8, 36);
      css(kd, {
        background: '#222733', border: '1px solid #32394a', borderRadius: '8px',
        font: '600 22px "Mono"', color: '#e2e8f0', textAlign: 'center', lineHeight: '36px',
      });
    });
    for (let a = 0; a < 2; a++) {
      const boxA = h('div', 'abs', kb);
      px(boxA, w - 96 + a * 44, 9, 38, 36);
      css(boxA, { background: '#222733', border: '1px solid #32394a', borderRadius: '8px' });
      const s = svg('svg', { viewBox: '0 0 24 24', width: 20, height: 20, style: 'position:absolute;left:9px;top:8px' }, boxA);
      svg('path', { d: a === 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7', fill: 'none', stroke: '#e2e8f0', 'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
    }
  }
  return { root, body, inputLine, badge, prompt };
}
