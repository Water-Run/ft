// 本片部件库：拟真设备机身、官方内屏裁切、DSHU 三标签栏与原生界面部件、SVG 线性图标与纯函数补间封装。
// 颜色取自 DSHU 源码 token（packages/client/ui-theme/src/styles/base.css）：品牌蓝 #2563eb、墨绿 #15803d、红 #dc2626、写作 #a16207。
(function () {
  window.WHALE_D = 'M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018Z';
})();

const WHALE_D = window.WHALE_D;
const CROPS = {
  homePortrait: { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 214, y: 70, w: 428, h: 934, dark: false },
  homeTablet: { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 730, y: 44, w: 924, h: 578, dark: false },
  homeLand: { src: 'media/form-factors-home.webp', sw: 1880, sh: 1120, x: 858, y: 739, w: 672, h: 301, dark: false },
  darkFiles: { src: 'media/three-panels.webp', sw: 1760, sh: 1020, x: 226, y: 64, w: 376, h: 856, dark: true },
  darkDev: { src: 'media/three-panels.webp', sw: 1760, sh: 1020, x: 696, y: 64, w: 378, h: 856, dark: true },
  darkTerm: { src: 'media/three-panels.webp', sw: 1760, sh: 1020, x: 1162, y: 64, w: 378, h: 856, dark: true },
  costsPhone: { src: 'media/form-factors-costs.webp', sw: 1880, sh: 1120, x: 216, y: 72, w: 424, h: 928, dark: true },
  costsTablet: { src: 'media/form-factors-costs.webp', sw: 1880, sh: 1120, x: 730, y: 44, w: 924, h: 578, dark: true },
  bootScreen: { src: 'media/bootstrap-ink.webp', sw: 1440, sh: 940, x: 94, y: 80, w: 1252, h: 776, dark: false },
  modesScreen: { src: 'media/tablet-modes.webp', sw: 1440, sh: 940, x: 94, y: 80, w: 1252, h: 776, dark: false },
  dockScreen: { src: 'media/tablet-dock.webp', sw: 1440, sh: 940, x: 94, y: 80, w: 1252, h: 776, dark: true },
  termTablet: { src: 'media/tablet-terminal.webp', sw: 1440, sh: 940, x: 94, y: 80, w: 1252, h: 776, dark: true },
};

// ── 纯函数动作封装：显式起止值，无 overwrite 副作用，重复 seek 确定 ──
function fadeIn(e, t, o = {}) {
  return fromTo(e, t, { autoAlpha: 0, x: o.x || 0, y: o.y != null ? o.y : 18 }, { autoAlpha: o.a != null ? o.a : 1, x: 0, y: 0, duration: o.d || 0.5, ease: o.ease || 'power3.out' });
}
function fadeOut(e, t, o = {}) {
  return fromTo(e, t, { autoAlpha: o.a0 != null ? o.a0 : 1, x: 0, y: 0 }, { autoAlpha: 0, x: o.x || 0, y: o.y != null ? o.y : -14, duration: o.d || 0.35, ease: o.ease || 'power2.in', immediateRender: false });
}
function swapBody(outEl, inEl, t, d = 0.18) {
  fromTo(outEl, t, { autoAlpha: 1 }, { autoAlpha: 0, duration: d, ease: 'power1.in', immediateRender: false });
  vanish(outEl, t + d + 0.01);
  fromTo(inEl, t + d + 0.01, { autoAlpha: 0 }, { autoAlpha: 1, duration: d + 0.06, ease: 'power1.out' });
}
// 镜头：z 固定 1，整条停留只朝一个方向极慢横移（dx ≤ 40，速率 ≤ 2px/s）
function camDrift(cam, s, dx) {
  const d = s.end - s.start;
  const shift = Math.sign(dx) * Math.min(40, Math.abs(dx), 2 * d);
  cam.track(s.start, { x: 960 - shift / 2, y: 540, z: 1 }, [
    [s.start, { x: 960 + shift / 2 }, d, { ease: 'none', sfx: false }],
  ]);
}

// ── 图片加载：纳入 PENDING，失败隐藏兜底 ──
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
    ...(o.radius ? { borderRadius: o.radius + 'px' } : {}), ...(o.opacity != null ? { opacity: o.opacity } : {}),
  });
  img.onerror = () => { img.style.visibility = 'hidden'; };
  img.src = src;
  parent.appendChild(img);
  if (img.complete) done();
  return img;
}

// 从官方合成海报裁出单块内屏：等比 contain 不裁切界面文字，底色与内屏一致不露白边
function cropImg(cropKey, parent, x, y, w, hgt, radius = 0) {
  const c = typeof cropKey === 'string' ? CROPS[cropKey] : cropKey;
  const wrap = h('div', 'abs', parent);
  px(wrap, x, y, w, hgt);
  const k = Math.min(w / c.w, hgt / c.h);
  const W = c.sw * k, H = c.sh * k;
  const L = -c.x * k + (w - c.w * k) / 2, T = -c.y * k + (hgt - c.h * k) / 2;
  css(wrap, {
    overflow: 'hidden', borderRadius: radius + 'px',
    backgroundColor: c.dark ? '#141619' : '#ffffff',
    backgroundImage: `url("${c.src}")`, backgroundRepeat: 'no-repeat',
    backgroundSize: `${W.toFixed(2)}px ${H.toFixed(2)}px`,
    backgroundPosition: `${L.toFixed(2)}px ${T.toFixed(2)}px`,
  });
  (window.PENDING = window.PENDING || []).push(new Promise((res) => {
    const pre = new Image();
    pre.onload = () => res();
    pre.onerror = () => res();
    pre.src = c.src;
    if (pre.complete) res();
  }));
  return { wrap };
}

// ── SVG 线性图标（不用任何 emoji / Unicode 图形符号）──
const ICONS = {
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
  code: '<path d="m9 18-6-6 6-6M15 6l6 6-6 6"/>',
  term: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3M13 15h4"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.6 12.1 2.2 2.2 4.4-4.6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  monitor: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M8.5 20h7M12 16.5V20"/><path d="m14 10 5 4-2.3.6L15.5 17z" fill="currentColor" stroke="none"/>',
  hook: '<path d="M13 3v11a4.5 4.5 0 1 1-4.5-4.5"/><circle cx="13" cy="3" r="1.4" fill="currentColor"/>',
  chip: '<rect x="6.5" y="6.5" width="11" height="11" rx="2"/><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21"/>',
  box: '<path d="M12 3 3 7.5v9L12 21l9-4.5v-9z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
  zip: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M10 3v2h4V3M10 7v2h4V7M10 11v2h4v-2"/><rect x="10" y="14" width="4" height="4" rx="1"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>',
  film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>',
  arrowL: '<path d="m14 6-6 6 6 6"/>',
  arrowR: '<path d="m10 6 6 6-6 6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.3M20 5v6h-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>',
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9M10 19a2 2 0 0 0 4 0"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  chat: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  check: '<path d="m6 12.5 4 4L18 8"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v4M15 12v2.5"/>',
  wifi: '<path d="M3 9.5a13 13 0 0 1 18 0M6.5 13a8 8 0 0 1 11 0M10 16.5a3 3 0 0 1 4 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>',
  bolt: '<path d="M13 2 5 13h6l-1 9 8-11h-6z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  home: '<path d="m3.5 11 8.5-7 8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
};

function svgIcon(kind, parent, x, y, size, color = '#0f172a', sw = 1.8) {
  const s = svg('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
  css(s, { position: 'absolute', left: x + 'px', top: y + 'px', color, overflow: 'visible' });
  s.innerHTML = ICONS[kind] || ICONS.file;
  return s;
}

function whaleGlyph(parent, x, y, w, color = '#0f172a') {
  const hgt = w * 17 / 25;
  const s = svg('svg', { viewBox: '-1 -0.5 25 17', width: w, height: hgt, style: `position:absolute;left:${x}px;top:${y}px;overflow:visible;display:block` }, parent);
  svg('path', { d: WHALE_D, fill: color }, s);
  return s;
}

function appIcon(parent, x, y, size, radius) {
  return mkImg('media/icon.svg', parent, { x, y, w: size, h: size, fit: 'contain', radius: radius != null ? radius : size * 0.24 });
}

function textDiv(parent, txt, x, y, w, hgt, o = {}) {
  const d = h('div', o.cls || 'abs', parent, o.html != null ? o.html : esc(txt));
  px(d, x, y, w, hgt);
  css(d, {
    fontSize: (o.fs || 24) + 'px', fontWeight: o.weight || 500,
    fontFamily: o.font || '"Sans SC", "Inter"', color: o.color || '#0f172a',
    lineHeight: o.lh ? (o.lh + 'px') : (hgt + 'px'), textAlign: o.align || 'left',
    whiteSpace: o.wrap ? 'normal' : 'nowrap', overflow: o.clip ? 'hidden' : 'visible',
  });
  if (o.name) d.dataset.name = o.name;
  return d;
}

function pillTag(parent, txt, x, y, w, hgt, o = {}) {
  const d = textDiv(parent, txt, x, y, w, hgt, {
    fs: o.fs || 24, weight: o.weight || 600, align: 'center',
    color: o.color || '#0f172a', font: o.font || '"Sans SC", "Inter"',
  });
  css(d, {
    background: o.bg || '#ffffff', border: (o.bw || 1.5) + 'px solid ' + (o.border || 'rgba(15,23,42,0.12)'),
    borderRadius: (o.radius != null ? o.radius : hgt / 2) + 'px',
    boxShadow: o.shadow === false ? 'none' : '0 6px 18px rgba(15,23,42,0.07)',
  });
  return d;
}

function glossNote(parent, term, title, body, x, y, w, hgt) {
  const g = h('div', 'abs gloss-note', parent);
  px(g, x, y, w, hgt);
  g.dataset.gloss = term;
  g.dataset.name = term + ' 术语注解';
  textDiv(g, title, 22, 12, w - 44, 36, { fs: 26, weight: 700, color: '#1d4ed8', lh: 36 });
  textDiv(g, body, 22, 52, w - 44, hgt - 60, { fs: 23, weight: 400, color: '#1e293b', lh: 31, wrap: true, clip: false });
  return g;
}

// 纯函数显隐：完全由 t 决定 visibility/opacity，不与 GSAP autoAlpha 混用，适合多阶段原位切换
function visWhen(e, fn) {
  F((t) => {
    const on = !!fn(t);
    e.style.visibility = on ? 'visible' : 'hidden';
    e.style.opacity = on ? '1' : '0';
  });
  return e;
}

// 触控波纹：纯色圆环，不带字，适合放在按钮上表现点按
function touchDot(parent, cx, cy, t, r = 26) {
  const d = h('div', 'abs', parent);
  px(d, cx - r, cy - r, r * 2, r * 2);
  css(d, { borderRadius: '50%', background: 'rgba(37,99,235,0.10)', border: '2.5px solid rgba(37,99,235,0.55)', opacity: 0, visibility: 'hidden', transformOrigin: '50% 50%' });
  F((now) => {
    const u = (now - t) / 0.75;
    if (u < 0 || u > 1) { d.style.visibility = 'hidden'; d.style.opacity = '0'; return; }
    d.style.visibility = 'visible';
    d.style.opacity = (0.95 * (1 - u)).toFixed(3);
    d.style.transform = `scale(${(0.45 + u * 1.35).toFixed(3)})`;
  });
  return d;
}

// ── 拟真设备机身 ──
function phoneMockup(parent, o = {}) {
  const x = o.x || 0, y = o.y || 0, w = o.w || 380, hgt = o.h || 792;
  const r = o.radius || Math.round(w * 0.115);
  const bz = o.bezel || 11;
  const outer = h('div', 'dev-outer' + (o.dark ? ' dev-dark' : ''), parent);
  px(outer, x, y, w, hgt);
  css(outer, { borderRadius: r + 'px' });
  outer.dataset.name = o.name || 'Android 手机机身';
  // 金属中框天线带与侧键
  for (const yy of [hgt * 0.16, hgt * 0.84]) {
    const band = h('div', 'abs', outer);
    px(band, w - 1.5, yy, 2, 2);
    css(band, { background: '#141923' });
  }
  const b1 = h('div', 'dev-btn', outer); px(b1, w - 1, hgt * 0.21, 4, hgt * 0.075);
  const b2 = h('div', 'dev-btn', outer); px(b2, w - 1, hgt * 0.31, 4, hgt * 0.12);
  const bezel = h('div', 'dev-bezel', outer);
  px(bezel, 5, 5, w - 10, hgt - 10);
  css(bezel, { borderRadius: (r - 5) + 'px' });
  const sw = w - bz * 2, sh = hgt - bz * 2;
  const screen = h('div', 'dev-screen', bezel);
  px(screen, bz - 5, bz - 5, sw, sh);
  css(screen, { borderRadius: (r - bz - 2) + 'px', background: o.bg || (o.dark ? '#141619' : '#ffffff') });
  let camDot = null;
  if (o.cam !== false) {
    camDot = h('div', 'abs', screen);
    const cs = o.camSize || 14;
    px(camDot, sw / 2 - cs / 2, 11, cs, cs);
    css(camDot, { borderRadius: '50%', background: '#090c12', boxShadow: 'inset 0 0 0 3px #1d2738', zIndex: 60 });
  }
  const api = { outer, bezel, screen, w: sw, h: sh, x, y, outerW: w, outerH: hgt, camDot };
  api.resize = (nw, nh) => {
    css(outer, { width: nw + 'px', height: nh + 'px' });
    px(bezel, 5, 5, nw - 10, nh - 10);
    px(screen, bz - 5, bz - 5, nw - bz * 2, nh - bz * 2);
    if (camDot) px(camDot, (nw - bz * 2) / 2 - (o.camSize || 14) / 2, 11, o.camSize || 14, o.camSize || 14);
    api.w = nw - bz * 2; api.h = nh - bz * 2; api.outerW = nw; api.outerH = nh;
  };
  return api;
}

function tabletMockup(parent, o = {}) {
  const x = o.x || 0, y = o.y || 0, w = o.w || 980, hgt = o.h || 690;
  const r = o.radius || 32, bz = o.bezel || 12;
  const outer = h('div', 'dev-outer' + (o.dark ? ' dev-dark' : ''), parent);
  px(outer, x, y, w, hgt);
  css(outer, { borderRadius: r + 'px' });
  outer.dataset.name = o.name || 'Android 平板机身';
  const cam = h('div', 'abs', outer);
  px(cam, w / 2 - 5, 5, 10, 5);
  css(cam, { borderRadius: '3px', background: '#0b0e14' });
  const pwr = h('div', 'dev-btn', outer); px(pwr, w * 0.82, -3, 64, 4);
  const bezel = h('div', 'dev-bezel', outer);
  px(bezel, 5, 5, w - 10, hgt - 10);
  css(bezel, { borderRadius: (r - 5) + 'px' });
  const sw = w - bz * 2, sh = hgt - bz * 2;
  const screen = h('div', 'dev-screen', bezel);
  px(screen, bz - 5, bz - 5, sw, sh);
  css(screen, { borderRadius: (r - bz - 2) + 'px', background: o.bg || (o.dark ? '#141619' : '#ffffff') });
  return { outer, bezel, screen, w: sw, h: sh, x, y, outerW: w, outerH: hgt };
}

// 外接键盘底座（几何键帽，无多余 DOM 文字；指定键可用 ≥23px 标签）
function kbdDeck(parent, x, y, w, o = {}) {
  const hgt = o.h || Math.round(w * 0.30);
  const deck = h('div', 'abs', parent);
  px(deck, x, y, w, hgt);
  css(deck, {
    borderRadius: '22px',
    background: o.light ? 'linear-gradient(180deg, #e2e8f0, #cbd5e1)' : 'linear-gradient(180deg, #2b3342, #1a212d)',
    border: '1.5px solid ' + (o.light ? '#94a3b8' : '#0f172a'),
    boxShadow: '0 26px 44px -14px rgba(15,23,42,0.34), inset 0 2px 0 rgba(255,255,255,0.35)',
  });
  deck.dataset.name = o.name || '外接键盘底座';
  const padX = Math.round(w * 0.04), padY = Math.round(hgt * 0.11);
  const availW = w - padX * 2, kh = (hgt - padY * 2) / 4;
  const keyBg = o.light ? '#f8fafc' : '#364152';
  const keyBorder = o.light ? '#cbd5e1' : '#141a24';
  const special = {};
  const rep = (n, u = 1) => Array.from({ length: n }, () => ({ label: '', u }));
  const fromChars = (s, u = 1) => s.split('').map((ch) => ({ label: ch, u }));
  const rows = o.plain ? [
    rep(15), rep(14), [{ label: '', u: 2.2 }, ...rep(11), { label: '', u: 0.8 }], rep(14),
  ] : [
    rep(2).concat(fromChars('1234567890'), rep(2)),
    [{ label: '', u: 1.4 }, ...fromChars('QWERTYUIOP'), ...rep(1, 1.2)],
    [{ label: 'Shift', u: 2.2 }, ...fromChars('ASDFGHJKL'), ...rep(3)],
    [{ label: 'Ctrl', u: 2.4 }, ...rep(2), { label: '', u: 5.2 }, ...fromChars('BNM'), { label: '', u: 1 }],
  ];
  // 保证 I 键在字母区：上方 A..L 行包含 I 时直接用其自身，否则在字母行放入 I
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r], sumU = row.reduce((a, k) => a + k.u, 0);
    const unit = availW / sumU;
    let cx = padX;
    for (const spec of row) {
      const wpx = unit * spec.u - 7;
      const label = spec.label;
      const kd = h('div', 'abs', deck, label.length > 1 ? label : '');
      const khgt = kh - 7;
      px(kd, cx + 3.5, padY + r * kh + 3, wpx, khgt);
      css(kd, {
        background: keyBg, border: '1px solid ' + keyBorder, borderRadius: '9px',
        boxShadow: '0 4px 0 ' + (o.light ? '#94a3b8' : '#10151e'),
        fontSize: '23px', fontFamily: label.length > 1 ? '"Inter"' : '"Mono"', fontWeight: 700, color: o.light ? '#0f172a' : '#e2e8f0',
        lineHeight: khgt + 'px', textAlign: 'center', whiteSpace: 'nowrap',
      });
      if (label.length === 1) {
        const ksvg = svg('svg', { viewBox: `0 0 ${Math.max(40, wpx)} ${khgt}`, width: Math.max(40, wpx), height: khgt, style: 'position:absolute;left:0;top:0;display:block' }, kd);
        svg('text', { x: (Math.max(40, wpx) / 2).toFixed(1), y: (khgt / 2 + 1).toFixed(1), 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: o.light ? '#0f172a' : '#e2e8f0', style: 'font: 700 24px "Mono"' }, ksvg).textContent = label;
      }
      if (label) { special[label] = kd; kd.dataset.name = '键帽 ' + label; }
      cx += unit * spec.u;
    }
  }
  special.ctrl = special.Ctrl; special.shift = special.Shift; special.i = special.I;
  special.deck = deck;
  return special;
}

// 按压键帽反馈（位移小、文字仍在键帽内，不裁切）
function pressKey(kd, t, tRel, hiColor = '#1d4ed8', baseBg) {
  const bg0 = baseBg || '#364152';
  fromTo(kd, t, { y: 0 }, { y: 4, duration: 0.08, ease: 'power2.out', immediateRender: false });
  fromTo(kd, t + 0.08, { y: 4 }, { y: 0, duration: 0.22, ease: 'back.out(2)', immediateRender: false });
  fromTo(kd, t, { backgroundColor: bg0 }, { backgroundColor: hiColor, duration: 0.06, immediateRender: false });
  fromTo(kd, tRel, { backgroundColor: hiColor }, { backgroundColor: bg0, duration: 0.25, immediateRender: false });
}

// ── DSHU 原生三标签栏与状态栏 ──
function nativeTabs(screen, w, o = {}) {
  const dark = !!o.dark;
  const barH = o.h || 64;
  const y = o.y || 0;
  const bar = h('div', 'abs', screen);
  px(bar, 0, y, w, barH);
  css(bar, { background: dark ? '#16181c' : '#ffffff', borderBottom: '1px solid ' + (dark ? '#2a2e37' : '#e6eaf1'), zIndex: 12 });
  svgIcon(dark ? 'sidebar' : (o.leftIcon || 'sidebar'), bar, 20, barH / 2 - 13, 26, dark ? '#cbd5e1' : '#475569', 1.9);
  svgIcon('menu', bar, w - 54, barH / 2 - 12, 24, dark ? '#cbd5e1' : '#475569', 2);
  const labels = [];
  const cw = Math.min(96, (w - 150) / 3);
  const totalW = cw * 3;
  const startX = (w - totalW) / 2 + 6;
  const names = ['文件', '开发', '终端'];
  for (let i = 0; i < 3; i++) {
    const tx = startX + i * cw - 12;
    const lb = textDiv(bar, names[i], tx, 0, cw + 24, barH - 4, {
      fs: o.fs || 25, weight: i === (o.active || 0) ? 600 : 500, align: 'center',
      color: i === (o.active || 0) ? '#2563eb' : (dark ? '#94a3b8' : '#64748b'),
    });
    labels.push(lb);
  }
  const indW = cw * 0.62;
  const ind = h('div', 'abs', bar);
  px(ind, startX + (o.active || 0) * cw + (cw - indW) / 2, barH - 5, indW, 4);
  css(ind, { background: '#2563eb', borderRadius: '2px' });
  const centers = [0, 1, 2].map((i) => startX + i * cw + (cw - indW) / 2);
  const xs = [0, 1, 2].map((i) => startX + i * cw);
  const api = { bar, labels, ind, centers, xs, cur: o.active || 0 };
  const tabState = { idx: o.active || 0 };
  api.moveTo = (idx, t, d = 0.34) => {
    const prev = tabState.idx;
    tabState.idx = idx;
    const fromLeft = centers[prev], toLeft = centers[idx];
    fromTo(ind, t, { left: fromLeft + 'px' }, { left: toLeft + 'px', duration: d, ease: 'power3.inOut', immediateRender: false });
    for (let i = 0; i < 3; i++) {
      const c0 = i === prev ? '#2563eb' : (dark ? '#94a3b8' : '#64748b');
      const c1 = i === idx ? '#2563eb' : (dark ? '#94a3b8' : '#64748b');
      if (i === prev || i === idx) fromTo(labels[i], t, { color: c0 }, { color: c1, duration: d * 0.8, immediateRender: false });
    }
  };
  return api;
}

function statusBar(screen, w, o = {}) {
  const dark = !!o.dark;
  const b = h('div', 'abs', screen);
  px(b, 0, 0, w, 36);
  css(b, { zIndex: 30, pointerEvents: 'none' });
  textDiv(b, o.time || '10:45', 22, 2, 110, 32, { fs: 23, weight: 600, color: dark ? '#f1f5f9' : '#0f172a', font: '"Inter", "Sans SC"' });
  // 信号柱、WiFi、电池用纯 SVG 几何绘制，避免小字号文字
  const s = svg('svg', { viewBox: '0 0 110 24', width: 110, height: 24, style: `position:absolute;right:20px;top:7px;display:block` }, b);
  const col = dark ? '#f1f5f9' : '#0f172a';
  for (let i = 0; i < 4; i++) svg('rect', { x: 2 + i * 7, y: 17 - i * 4, width: 4.5, height: 5 + i * 4, rx: 1, fill: col }, s);
  svg('path', { d: 'M35 12a11 11 0 0 1 14 0M38.5 15.5a6 6 0 0 1 7 0', fill: 'none', stroke: col, 'stroke-width': 2, 'stroke-linecap': 'round' }, s);
  svg('rect', { x: 58, y: 5, width: 30, height: 15, rx: 4, fill: 'none', stroke: col, 'stroke-width': 1.8 }, s);
  svg('rect', { x: 61, y: 8, width: 21, height: 9, rx: 2, fill: '#16a34a' }, s);
  svg('rect', { x: 88.5, y: 10, width: 2.5, height: 5, rx: 1, fill: col }, s);
  return b;
}

// 底部手势条（纯图形）
function gestureBar(screen, w, hgt, dark) {
  const g = h('div', 'abs', screen);
  px(g, w / 2 - 70, hgt - 13, 140, 5);
  css(g, { borderRadius: '3px', background: dark ? 'rgba(255,255,255,0.55)' : 'rgba(15,23,42,0.45)', zIndex: 30 });
  return g;
}

// DSHU 品牌小字标：deepseek HARNESS UNCENSORED
function brandLockup(parent, x, y, scale = 1, dark = false, compact = false) {
  const ws = Math.max(36, Math.round(44 * scale));
  whaleGlyph(parent, x, y + 2, ws, dark ? '#ffffff' : '#0f172a');
  if (compact) {
    textDiv(parent, 'DSHU', x + ws + 10, y, 120, 38, { fs: 25, weight: 800, font: '"Inter"', color: dark ? '#ffffff' : '#0f172a', lh: 38 });
    return;
  }
  textDiv(parent, 'deepseek', x + ws + 10, y - 2, 180, 32, { fs: 25, weight: 800, font: '"Inter"', color: dark ? '#ffffff' : '#0f172a', lh: 32 });
  const tx1 = x + ws + 10, ty = y + 33;
  const tag1 = textDiv(parent, 'HARNESS', tx1, ty, 118, 26, { fs: 23, weight: 800, font: '"Inter"', color: dark ? '#0b1220' : '#ffffff', align: 'center', lh: 26 });
  css(tag1, { background: dark ? '#ffffff' : '#0f172a' });
  const tag2 = textDiv(parent, 'UNCENSORED', tx1 + 124, ty, 172, 26, { fs: 23, weight: 800, font: '"Inter"', color: '#ffffff', align: 'center', lh: 26 });
  css(tag2, { background: '#2563eb' });
}

// ── DSHU 开发页首页（1:1 在机身内屏像素上绘制）──
function devHomeUI(parent, w, hgt, o = {}) {
  const dark = !!o.dark;
  const root = h('div', 'abs', parent);
  px(root, 0, 0, w, hgt);
  css(root, { background: dark ? '#141619' : '#ffffff' });
  const ink = dark ? '#f8fafc' : '#0f172a';
  const sub = dark ? '#94a3b8' : '#475569';
  const sideW = o.sideW || Math.round(w * 0.27);
  if (o.sidebar) {
    const sw = sideW;
    const sb = h('div', 'abs', root);
    px(sb, 0, 0, sw, hgt);
    css(sb, { background: dark ? '#1b1d22' : '#f7f8fa', borderRight: '1px solid ' + (dark ? '#2a2e37' : '#eceef3') });
    const compact = hgt < 620;
    const balY = hgt - (compact ? 102 : 126), balH = compact ? 80 : 86;
    brandLockup(sb, 20, compact ? 24 : 90, 0.85, dark, sw < 340);
    pillTag(sb, '+  新会话', 18, compact ? 96 : 166, sw - 36, 48, { bg: dark ? '#2c3038' : '#eef1f6', color: ink, border: dark ? '#3a3f4b' : '#e2e8f0', radius: 14, fs: 23 });
    textDiv(sb, '自动化任务', 24, compact ? 164 : 238, sw - 40, 36, { fs: 23, color: sub });
    textDiv(sb, '工作区', 24, compact ? 216 : 306, 120, 34, { fs: 23, weight: 600, color: sub });
    const items = ['默认工作区', 'dshu-android', 'router-fw'];
    const startY = compact ? 262 : 354, stepY = Math.min(54, (balY - 16 - startY - 44) / 2);
    items.forEach((nm, i) => {
      const r = pillTag(sb, nm, 14, startY + i * stepY, sw - 28, 44, { bg: i === 0 ? (dark ? '#31353e' : '#e8ecf3') : (dark ? '#1b1d22' : '#f7f8fa'), border: 'rgba(0,0,0,0)', shadow: false, radius: 10, fs: 23, color: ink, weight: i === 0 ? 600 : 500 });
      css(r, { textAlign: 'left', paddingLeft: '14px' });
    });
    const bal = h('div', 'abs', sb);
    px(bal, 14, balY, sw - 28, balH);
    css(bal, { background: dark ? '#262a32' : '#ffffff', borderRadius: '14px', border: '1px solid ' + (dark ? '#353a45' : '#e5e9f0') });
    textDiv(bal, '低峰时段', 14, compact ? 4 : 6, sw - 56, 28, { fs: 23, color: sub });
    textDiv(bal, '¥15.72', 14, compact ? 36 : 40, sw - 56, 36, { fs: 26, weight: 700, font: '"Inter"', color: ink });
  }
  const leftW = o.sidebar ? sideW : 0;
  const cw = w - leftW;
  if (!o.noTop) {
    // 顶部原生三标签栏
    const tb = h('div', 'abs', root);
    px(tb, leftW, 0, cw, 66);
    css(tb, { background: dark ? '#16181c' : '#ffffff', borderBottom: '1px solid ' + (dark ? '#262a32' : '#eef1f5') });
    svgIcon('sidebar', tb, 22, 20, 26, sub, 1.8);
    const names = ['文件', '开发', '终端'];
    const tabDivs = names.map((nm, i) => {
      const tw = Math.min(92, (cw - 120) / 3);
      const tx = (cw - tw * 3) / 2 + i * tw;
      return textDiv(tb, nm, tx, 0, tw, 62, { fs: 24, weight: i === 1 ? 600 : 500, align: 'center', color: i === 1 ? '#2563eb' : sub });
    });
    const ind = h('div', 'abs', tb);
    const tw0 = Math.min(92, (cw - 120) / 3);
    px(ind, (cw - tw0 * 3) / 2 + tw0 + (tw0 - 52) / 2, 61, 52, 4);
    css(ind, { background: '#2563eb', borderRadius: '2px' });
    void tabDivs;
  }
  const topOff = o.noTop ? 30 : 66;
  const cx = leftW + cw / 2;
  const wl = whaleGlyph(root, cx - 38, topOff + hgt * 0.16, 76, ink);
  const slogan = textDiv(root, '更自由的探索未至之境', cx - cw * 0.46, topOff + hgt * 0.16 + 66, cw * 0.92, 46, { fs: cw < 420 ? 27 : 32, weight: 700, align: 'center', color: ink });
  const pw = Math.min(168, cw * 0.38), mw = 116;
  const pairW = pw + mw + 16, pairX = cx - pairW / 2;
  const p1 = pillTag(root, '选择工作区', pairX, topOff + hgt * 0.16 + 140, pw, 48, { bg: dark ? '#262932' : '#f3f5f9', color: ink, border: 'rgba(0,0,0,0)', shadow: false, radius: 12, fs: 23 });
  const p2 = pillTag(root, '# 缺省', pairX + pw + 16, topOff + hgt * 0.16 + 140, mw, 48, { bg: dark ? '#262932' : '#f3f5f9', color: ink, border: 'rgba(0,0,0,0)', shadow: false, radius: 12, fs: 23 });
  const boxW = cw * 0.88, boxX = cx - boxW / 2;
  const boxY = topOff + hgt * 0.16 + 212;
  const boxH = o.compactInput ? 128 : 156;
  const inp = h('div', 'abs', root);
  px(inp, boxX, boxY, boxW, boxH);
  css(inp, { background: dark ? '#24272e' : '#f6f8fb', border: '1.5px solid ' + (dark ? '#343945' : '#e4e8f0'), borderRadius: '22px' });
  const draftTxt = o.draft || '选择一个工作区开始';
  const draft = textDiv(inp, draftTxt, 22, 16, boxW - 44, 38, { fs: 23, color: o.draftColor || sub });
  svgIcon('plus', inp, 22, boxH - 54, 24, ink, 2.2);
  const mpMaxW = boxW - 162;
  const modelLabel = (o.model || (mpMaxW >= 232 ? 'DeepSeek-V4.1-Flash' : 'V4.1-Flash'));
  const mpW = Math.min(mpMaxW, Math.max(124, modelLabel.length * 12.5 + 24));
  const mp = pillTag(inp, modelLabel, 58, boxH - 58, mpW, 42, { bg: dark ? '#2f333d' : '#eef3fd', color: dark ? '#93c5fd' : '#1d4ed8', border: 'rgba(0,0,0,0)', shadow: false, radius: 21, fs: 23 });
  const sendBtn = h('div', 'abs', inp);
  px(sendBtn, boxW - 62, boxH - 62, 44, 44);
  css(sendBtn, { borderRadius: '50%', background: '#2563eb' });
  svgIcon('send', sendBtn, 10, 10, 24, '#ffffff', 2.4);
  // 三个独立胶囊：随问、旁问、目标
  const caps = [];
  const capNames = ['随问', '旁问', '目标'];
  const capW = Math.min(116, (boxW - 16) / 3), gap = 12;
  const capStart = cx - (capW * 3 + gap * 2) / 2;
  for (let i = 0; i < 3; i++) {
    const c = pillTag(root, capNames[i], capStart + i * (capW + gap), boxY + boxH + 22, capW, 50, {
      bg: dark ? '#23262e' : '#ffffff', color: ink, border: dark ? '#3a3f4c' : '#dfe5ef', shadow: false, radius: 25, fs: 24,
    });
    caps.push(c);
  }
  return { root, draft, inp, caps, mp, wl, slogan, p1, p2, boxY, boxW, boxH, cx };
}

// ── 原生 fish 终端面板（1:1 在屏幕像素绘制）──
function fishTermUI(parent, w, hgt, o = {}) {
  const root = h('div', 'abs', parent);
  px(root, 0, 0, w, hgt);
  css(root, { background: o.bg || '#10151f' });
  const headH = o.header === false ? 0 : 64;
  if (o.header !== false) {
    const hd = h('div', 'abs', root);
    px(hd, 0, 0, w, headH);
    css(hd, { background: '#171c27', borderBottom: '1px solid #283142' });
    const dot = h('div', 'abs', hd);
    px(dot, 22, 26, 12, 12);
    css(dot, { borderRadius: '50%', background: '#22c55e' });
    textDiv(hd, o.title || '终端 1', 44, 8, 180, 32, { fs: 24, weight: 600, color: '#f1f5f9' });
    textDiv(hd, o.sub || '~/work', 44, 37, 260, 24, { fs: 23, color: '#94a3b8', font: '"Mono"' });
    const badge = pillTag(hd, '中文', w - 210, 14, 78, 38, { bg: '#1e3a5f', color: '#7dd3fc', border: '#38bdf8', radius: 19, fs: 23, shadow: false });
    svgIcon('code', hd, w - 118, 18, 28, '#cbd5e1', 2);
    svgIcon('plus', hd, w - 58, 18, 26, '#cbd5e1', 2);
    root._badge = badge;
  }
  const extH = o.extKeys === false ? 0 : 58;
  const bodyY = headH, bodyH = hgt - headH - extH;
  const body = h('div', 'abs', root);
  px(body, 16, bodyY + 8, w - 32, bodyH - 12);
  css(body, { fontFamily: '"Mono", "Sans SC"' });
  const prompt = o.prompt || '~/work';
  const initLines = o.lines || [];
  initLines.forEach((ln, i) => {
    const d = h('div', 'abs', body, ln.html || esc(ln.txt || ''));
    px(d, 0, i * 34, w - 32, 32);
    css(d, { font: '500 23px "Mono", "Sans SC"', color: ln.color || '#cbd5e1', lineHeight: '32px', whiteSpace: 'nowrap' });
  });
  const inputLine = h('div', 'abs', body, `<span style="color:#5eead4">${esc(prompt)}</span> <span style="color:#93c5fd">&gt;</span> `);
  px(inputLine, 0, initLines.length * 34 + 4, w - 32, 34);
  css(inputLine, { font: '500 23px "Mono", "Sans SC"', color: '#f8fafc', lineHeight: '34px', whiteSpace: 'nowrap' });
  if (o.extKeys !== false) {
    const kb = h('div', 'abs', root);
    px(kb, 0, hgt - extH, w, extH);
    css(kb, { background: '#181e2a', borderTop: '1px solid #2b3547' });
    const keys = ['Esc', 'Tab', 'Ctrl', 'Alt'];
    const pitch = (w - 120) / 4;
    keys.forEach((k, i) => {
      const kd = h('div', 'abs', kb, k);
      px(kd, 10 + i * pitch, 9, pitch - 10, 40);
      css(kd, { background: '#232c3b', border: '1px solid #344054', borderRadius: '8px', font: '600 23px "Mono"', color: '#e2e8f0', textAlign: 'center', lineHeight: '40px', whiteSpace: 'nowrap' });
    });
    for (let a = 0; a < 2; a++) {
      const box = h('div', 'abs', kb);
      px(box, w - 104 + a * 48, 9, 42, 40);
      css(box, { background: '#232c3b', border: '1px solid #344054', borderRadius: '8px' });
      const s = svg('svg', { viewBox: '0 0 24 24', width: 24, height: 24, style: 'position:absolute;left:9px;top:8px' }, box);
      svg('path', { d: a === 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7', fill: 'none', stroke: '#e2e8f0', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s);
    }
  }
  return { root, body, inputLine, badge: root._badge, prompt, bodyH };
}
