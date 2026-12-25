// 本片部件库：DSHU 图标与鲸鱼、四条版本时间链条生成器、设置壳、真实 2026.12.25.0 UI 组件与纯函数 3D 动效。
// 所有状态与动画严格由 t 决定；类名无多余空格避免 NONDET；最小字号 >= 22px。

const MC = { def: '#2563EB', sec: '#DC2626', rev: '#15803D', wri: '#A16207' };
const MK = { def: MC.def, sec: MC.sec, rev: MC.rev, wri: '#f2b200' };
const MKI = { def: '#ffffff', sec: '#ffffff', rev: '#ffffff', wri: '#101318' };
const P3 = 2600;

const ICONS = {
  hash: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
  shield: '<path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z"/>',
  code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  pen: '<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  box: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  remote: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M9 10h6"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  warn: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/>',
  folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
  term: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3M12 15h5"/>',
  book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  grip: '<circle cx="9" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.3" fill="currentColor" stroke="none"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 2.4l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95z"/>',
  cursor: '<path fill="currentColor" stroke="none" d="M5 3l14 9-6.2 1.2L10 19.5z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 19h2"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M17 14v6M14 17h6"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  doc: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 11h6M9 15h4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
};
const icon = (k, extra = '') => `<svg class="i" viewBox="0 0 24 24" ${extra}>${ICONS[k] || ''}</svg>`;

const LOGO = {
  github: (s = 48, c = '#1f2329') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="flex:none;display:block"><path fill="${c}" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
  linux: (s = 80, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="flex:none;display:block"><path fill="${c}" d="M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7z"/></svg>`,
  apple: (s = 56, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="flex:none;display:block"><path fill="${c}" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>`,
  windows: (s = 54, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="flex:none;display:block"><g fill="${c}"><rect x="1" y="1" width="10.5" height="10.5"/><rect x="12.5" y="1" width="10.5" height="10.5"/><rect x="1" y="12.5" width="10.5" height="10.5"/><rect x="12.5" y="12.5" width="10.5" height="10.5"/></g></svg>`,
};

function whale(size, color = 'currentColor') {
  return `<svg width="${size}" height="${(size * 0.8).toFixed(1)}" viewBox="0 0 24 19" style="display:block;flex:none"><path d="${window.WHALE_PATH}" fill="${color}"/></svg>`;
}
function logoSVG(size, parent) {
  const s = svg('svg', { width: size, height: size, viewBox: '0 0 1024 1024' }, parent);
  s.style.position = 'relative'; s.style.display = 'block';
  const tile = svg('rect', { x: 32, y: 32, width: 960, height: 960, rx: 224, fill: '#FBFBFB', stroke: '#d8dce5', 'stroke-width': 3 }, s);
  const fish = svg('path', { transform: 'translate(157 261) scale(32.5)', d: window.WHALE_PATH, fill: '#1C2434' }, s);
  return { s, tile, fish };
}
function logoDark(size, parent) {
  const l = logoSVG(size, parent);
  l.tile.setAttribute('fill', '#10141c');
  l.tile.setAttribute('stroke', '#323a4a');
  l.fish.setAttribute('fill', '#ffffff');
  return l;
}
function shadowPlate(parent, size, dark, shadow) {
  const k = size / 1024;
  const p = h('div', 'abs', parent);
  px(p, 32 * k, 32 * k, 960 * k, 960 * k);
  css(p, { borderRadius: (224 * k) + 'px', boxShadow: shadow, background: dark ? '#10141c' : '#FBFBFB' });
  return p;
}

function stageBg(world, m = 'def') {
  const b = h('div', 'stagebg', world);
  b.style.setProperty('--mc', MC[m] || m);
  h('div', 'grain', b);
  return b;
}

// ── 通用动效（显式起止，纯函数）──
function fadeIn(e, t, o = {}) {
  tl.fromTo(e, { autoAlpha: 0, y: o.y != null ? o.y : 14, x: o.x || 0 },
    { autoAlpha: 1, y: 0, x: 0, duration: o.d || 0.42, ease: o.ease || 'power2.out', immediateRender: true }, t);
  return e;
}
function fadeOut(e, t, o = {}) {
  tl.fromTo(e, { autoAlpha: 1, y: 0, x: 0 },
    { autoAlpha: 0, y: o.y || 0, x: o.x || 0, duration: o.d || 0.35, ease: o.ease || 'power2.in', immediateRender: false }, t);
}
function rise3d(e, t, o = {}) {
  tl.fromTo(e,
    { autoAlpha: 0, rotationX: o.rx != null ? o.rx : 14, rotationY: o.ry || 0, z: o.z != null ? -o.z : -360, y: o.y != null ? o.y : 34, transformPerspective: P3 },
    { autoAlpha: 1, rotationX: 0, rotationY: 0, z: 0, y: 0, duration: o.d || 0.8, ease: o.ease || 'power3.out', immediateRender: o.again ? false : true }, t);
  return e;
}
function sink3d(e, t, o = {}) {
  tl.fromTo(e,
    { autoAlpha: 1, rotationX: 0, rotationY: 0, z: 0, y: 0, transformPerspective: P3 },
    { autoAlpha: 0, rotationX: o.rx != null ? o.rx : -12, rotationY: o.ry || 0, z: o.z != null ? -o.z : -420, y: o.y || 0, duration: o.d || 0.55, ease: o.ease || 'power2.in', immediateRender: false }, t);
}
function modalIn(e, t) {
  tl.fromTo(e, { autoAlpha: 0, y: 12, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.28, ease: 'expo.out', immediateRender: true }, t);
}
function modalOut(e, t) {
  tl.fromTo(e, { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 0.97, duration: 0.16, ease: 'power2.in', immediateRender: false }, t);
}
function modeTo(el, t, from, toM, d = 0.55) {
  tl.fromTo(el, { '--mc': MC[from] || from }, { '--mc': MC[toM] || toM, duration: d, ease: 'power2.inOut', immediateRender: false }, t);
}
function note(parent, x, y, html, w, o = {}) {
  const n = h('div', 'note', parent, html);
  px(n, x, y);
  if (w) n.style.width = w + 'px';
  if (o.gloss) n.dataset.gloss = o.gloss;
  return n;
}
function ringOn(rel, target, t0, t1, o = {}) {
  const b = box(target, rel);
  const p = o.pad != null ? o.pad : 8;
  const r = h('div', 'ring', rel);
  px(r, b.x - p, b.y - p, b.w + 2 * p, b.h + 2 * p);
  if (o.c) r.style.setProperty('--rc', o.c);
  if (o.r != null) r.style.borderRadius = o.r + 'px';
  tl.fromTo(r, { autoAlpha: 0, scale: 1.07 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.out', immediateRender: true }, t0);
  if (t1 != null) fadeOut(r, t1, { d: 0.28 });
  return r;
}
function toggleEl(parent, on = false) {
  return h('span', on ? 'toggle on' : 'toggle', parent, '<i></i>');
}
function toggleOn(tg, t, color = '#2563EB') {
  fromTo(tg, t, { backgroundColor: '#cfd3da' }, { backgroundColor: color, duration: 0.22, ease: 'power2.inOut', immediateRender: false });
  fromTo(tg.querySelector('i'), t, { x: 0 }, { x: 26, duration: 0.24, ease: 'back.out(1.7)', immediateRender: false });
  sfx('tick', t, { g: 0.85 });
}
function drift(t0, t1, dir = 1, base = 960) {
  const d = Math.max(0.5, t1 - t0);
  const dx = Math.min(36, 1.7 * d) * dir;
  return [t0, { x: base + dx / 2 }, d, { ease: 'none', sfx: false }];
}
function rasterImg(parent, src, size, extra = {}) {
  const im = h('img', '', parent);
  im.src = src;
  css(im, { width: size + 'px', height: size + 'px', display: 'block', flex: 'none', ...extra });
  (window.PENDING = window.PENDING || []).push(im.decode().catch(() => {}));
  return im;
}

// ── 通用设置窗口壳（照 2026.12.25.0 截图：通用、模型、远程连接、模式、插件）──
function makeSettings(parent, active, o = {}) {
  const el = h('div', 'settings', parent);
  if (o.x != null) px(el, o.x, o.y, o.w, o.h);
  const nav = h('div', 'snav', el, '<div class="sh">设置</div>');
  const items = o.items || [
    ['通用', 'gear'],
    ['模型', 'db'],
    ['远程连接', 'remote'],
    ['模式', 'box'],
    ['插件', 'sliders'],
  ];
  for (const [k, ic] of items) {
    h('div', k === active ? 'sni on' : 'sni', nav, icon(ic) + ` <span>${k}</span>`);
  }
  h('div', 'stop', el, `<span class="cfg">打开配置文件</span>${icon('x')}`);
  const content = h('div', 'scontent', el);
  return { el, nav, content };
}

// ── 时间链条组件（呼应策划者「多少次这些 要有时间链条之类的效果」）──
// opts: { x, y, w, h, title, badge, color, dark, nodes: [{ ver, sub, t, dead, star, tag }], startT, endT, padX, railY }
// 特点：所有节点精确分布在水平导轨上，光束随时间推进，每到节点亮灯并给一声轻微 tick/pop；可选高亮区间框（highlight: [i0, i1, label, tShow]）
function makeChain(parent, o) {
  const cc = o.color || MC.def;
  const el = h('div', o.dark ? 'tchain dark' : 'tchain', parent);
  px(el, o.x, o.y, o.w, o.h);
  el.style.setProperty('--cc', cc);
  el.dataset.name = o.title || '时间链条';

  const hd = h('div', 'tc-head', el);
  const ttl = h('div', 'tc-title', hd, `${o.icon ? `<span style="color:${cc};display:inline-flex">${icon(o.icon)}</span>` : ''}<span>${o.title}</span>`);
  const badge = h('div', 'tc-badge', hd, o.badge || '');

  const innerW = o.w - 64;
  const stageH = o.h - 104;
  const st = h('div', 'tc-stage', el);
  css(st, { height: stageH + 'px' });

  const padX = o.padX != null ? o.padX : 66;
  const railY = o.railY != null ? o.railY : Math.round(stageH * 0.42);
  const railW = innerW - padX * 2;
  const rail = h('div', 'tc-rail', st);
  px(rail, padX, railY - 3, railW);
  const fill = h('div', 'tc-fill', st);
  px(fill, padX, railY - 3, 0);

  const N = o.nodes.length;
  const xs = o.nodes.map((_, i) => (N === 1 ? padX + railW / 2 : padX + (railW * i) / (N - 1)));

  // 可选高亮区间框（例如「1214 后密集跟进」：底边留足余量包住 ver+sub，绝不压字！）
  let bracketEl = null;
  if (o.highlight) {
    const [i0, i1, label, tB] = o.highlight;
    const padB = o.bracketPadX != null ? o.bracketPadX : 82;
    const bx = xs[i0] - padB;
    const bw = (xs[i1] - xs[i0]) + padB * 2;
    const bh = o.bracketH != null ? o.bracketH : 164;
    bracketEl = h('div', 'tc-bracket', st);
    px(bracketEl, bx, railY - 58, bw, bh);
    const bl = h('div', 'tc-tag', bracketEl, label);
    css(bl, { top: '-19px', right: '16px' });
    fadeIn(bracketEl, tB, { y: 8, d: 0.45 });
  }

  const nodeEls = o.nodes.map((nd, i) => {
    const nx = xs[i];
    const ne = h('div', nd.dead ? 'tc-node dead' : 'tc-node', st);
    // 节点自身宽 160px 居中于 nx，避免 transform 居中与 GSAP 冲突
    const nw = o.nodeW || 156;
    px(ne, nx - nw / 2, railY - 12, nw);
    const altUp = o.staggerLabels && i % 2 === 1;
    const verStyle = altUp ? 'position:absolute;top:-44px;margin-top:0;' : '';
    const subStyle = altUp ? 'position:absolute;top:-70px;margin-top:0;' : '';
    ne.innerHTML = `<div class="tc-dot"></div><div class="tc-ver" style="${verStyle}">${nd.ver}</div>${nd.sub ? `<div class="tc-sub" style="${subStyle}">${nd.sub}</div>` : ''}`;
    if (nd.tag) {
      const tg = h('div', 'tc-tag', ne, nd.tag);
      css(tg, { top: altUp ? '36px' : '-46px', left: '50%', transform: 'translateX(-50%)' });
    }
    return ne;
  });

  // 逐节点点亮 + 光束平滑推进（严格纯函数 F(t)）
  const times = o.nodes.map((nd, i) => (nd.t != null ? nd.t : lerp(o.startT, o.endT, N === 1 ? 1 : i / (N - 1))));
  const fillStartIdx = o.nodes[0] && o.nodes[0].dead ? 1 : 0;
  const fillLeft = xs[fillStartIdx];
  const fillMax = xs[N - 1] - fillLeft;
  css(fill, { left: fillLeft + 'px' });

  // 预登记轻微节点音效
  times.forEach((tt, i) => {
    if (o.sfx === false) return;
    const nd = o.nodes[i];
    if (nd.dead) return;
    if (nd.star || i === N - 1) sfx('pop', tt, { g: 0.65, p: lerp(-0.35, 0.35, i / Math.max(1, N - 1)) });
    else if (i % (N > 8 ? 2 : 1) === 0) sfx('tick', tt, { g: 0.45, p: lerp(-0.35, 0.35, i / Math.max(1, N - 1)) });
  });

  let lastOn = '';
  F((t) => {
    let curX = fillLeft;
    for (let i = fillStartIdx; i < N; i++) {
      if (t >= times[i]) {
        curX = xs[i];
      } else if (i > fillStartIdx) {
        const p = clamp((t - times[i - 1]) / Math.max(0.05, times[i] - times[i - 1]));
        curX = lerp(xs[i - 1], xs[i], ease.out3(p));
        break;
      } else {
        curX = fillLeft;
        break;
      }
    }
    fill.style.width = Math.max(0, curX - fillLeft).toFixed(1) + 'px';
    let mask = '';
    for (let i = 0; i < N; i++) {
      const on = !o.nodes[i].dead && t >= times[i] - 0.03;
      mask += on ? '1' : '0';
      if (mask !== lastOn) {
        nodeEls[i].classList.toggle('on', on);
      }
    }
    if (mask !== lastOn) {
      for (let i = 0; i < N; i++) nodeEls[i].classList.toggle('on', !o.nodes[i].dead && t >= times[i] - 0.03);
      lastOn = mask;
    }
  });

  return { el, badge, ttl, stage: st, nodeEls, xs, railY, times };
}
