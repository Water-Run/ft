// 本片的部件：图标、桌面图标、窗口、光标、按键提示，以及全片共用的时刻表 M 与窗口位置 WIN。
// 所有部件的状态都只由 t 决定：动作通过补间登记，不存历史。

// ── 小工具 ──
const txt = (parent, cls, html, x, y) => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };
const blk = (parent, cls, x, y, w, hh) => { const e = h('div', 'blk ' + cls, parent); px(e, x, y, w, hh); return e; };
// 淡入淡出（约 0.3 秒），出现与消失都有过渡（经验规则 F30）
const fin = (e, t, o = {}) => fromTo(e, t, { autoAlpha: 0, ...(o.from || {}) }, { autoAlpha: o.a != null ? o.a : 1, x: 0, y: 0, scale: 1, duration: o.d || 0.3, ease: o.ease || 'power2.out' });
const fout = (e, t, o = {}) => to(e, t, { autoAlpha: 0, duration: o.d || 0.3, ease: 'power2.in', ...(o.to || {}) });
// 一个元素在几段时间里带上同一个类名（多段合成一个帧函数，互不覆盖）
function classSpans(e, cls, spans) {
  let last = null;
  F((t) => { const on = spans.some(([a, b]) => t >= a && t < b); if (on !== last) { e.classList.toggle(cls, on); last = on; } });
}
const pop = (e, t, o = {}) => fromTo(e, t, { autoAlpha: 0, scale: o.s || 0.6 }, { autoAlpha: 1, scale: 1, duration: o.d || 0.4, ease: 'back.out(2)' });

// ── 图标（88×88 的画布；着色用样式表里的类，颜色只来自变量）──
const S = (body, vb = 88) => `<svg viewBox="0 0 ${vb} ${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const ICON = {
  // 沙盒：一扇窗里还有一张蓝色的桌面
  sandbox: S('<rect x="4" y="4" width="80" height="80" rx="14" class="f-ac"/><rect x="16" y="20" width="56" height="48" rx="5" class="f-paper"/><rect x="22" y="32" width="44" height="30" rx="3" class="f-ac"/><rect x="22" y="25" width="10" height="3" rx="1.5" class="f-ac"/>'),
  folder: S('<path d="M8 24a6 6 0 0 1 6-6h20l8 8h32a6 6 0 0 1 6 6v38a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" class="f-ink"/><path d="M8 36h72v34a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" class="f-ink2"/>'),
  doc: S('<path d="M18 6h36l18 18v58H18z" class="f-paper"/><path d="M18 6h36l18 18v58H18z" stroke-width="4" class="s-ink"/><path d="M54 6v18h18" stroke-width="4" class="s-ink"/><path d="M28 44h34M28 56h34M28 68h22" stroke-width="5" class="s-ink"/>'),
  // 安装包：一个盒子，箭头朝里
  exe: S('<path d="M10 30l34-16 34 16v40L44 84 10 70z" class="f-paper"/><path d="M10 30l34-16 34 16v40L44 84 10 70z" stroke-width="4" stroke-linejoin="round" class="s-ink"/><path d="M10 30l34 16 34-16M44 46v38" stroke-width="4" class="s-ink"/><path d="M44 2v26M34 18l10 10 10-10" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" class="s-ac"/>'),
  zip: S('<path d="M18 6h36l18 18v58H18z" class="f-paper"/><path d="M18 6h36l18 18v58H18z" stroke-width="4" class="s-ink"/><path d="M54 6v18h18" stroke-width="4" class="s-ink"/><rect x="36" y="8" width="10" height="8" class="f-ink"/><rect x="42" y="18" width="10" height="8" class="f-ink"/><rect x="36" y="28" width="10" height="8" class="f-ink"/><rect x="42" y="38" width="10" height="8" class="f-ink"/><rect x="36" y="50" width="16" height="20" rx="3" class="f-ac"/>'),
  // 装好的解压软件：白底方块里一道拉链
  app: S('<rect x="8" y="8" width="72" height="72" rx="14" class="f-paper"/><rect x="8" y="8" width="72" height="72" rx="14" stroke-width="4" class="s-ink"/><rect x="34" y="16" width="10" height="8" class="f-ac"/><rect x="44" y="26" width="10" height="8" class="f-ac"/><rect x="34" y="36" width="10" height="8" class="f-ac"/><rect x="38" y="48" width="12" height="20" rx="3" class="f-ink"/>'),
  photo: S('<rect x="6" y="14" width="76" height="60" rx="6" class="f-paper"/><rect x="12" y="20" width="64" height="48" class="f-ac2"/><path d="M12 68l22-26 14 16 10-10 18 20z" class="f-ac"/><circle cx="60" cy="32" r="7" class="f-ink"/><rect x="6" y="14" width="76" height="60" rx="6" stroke-width="4" class="s-ink"/>'),
  wsb: S('<path d="M18 6h36l18 18v58H18z" class="f-paper"/><path d="M18 6h36l18 18v58H18z" stroke-width="4" class="s-ink"/><path d="M54 6v18h18" stroke-width="4" class="s-ink"/><path d="M36 44l-8 9 8 9M54 44l8 9-8 9M48 40l-6 26" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="s-ac"/>'),
  bin: S('<path d="M22 26h44l-5 54H27z" class="f-paper"/><path d="M22 26h44l-5 54H27zM16 26h56M36 26v-8h16v8M36 38v30M52 38v30" stroke-width="4" stroke-linejoin="round" class="s-ink"/>'),
  start: S('<rect x="10" y="10" width="32" height="32" rx="3" class="f-ac"/><rect x="46" y="10" width="32" height="32" rx="3" class="f-ac"/><rect x="10" y="46" width="32" height="32" rx="3" class="f-ac"/><rect x="46" y="46" width="32" height="32" rx="3" class="f-ac"/>'),
  search: S('<circle cx="38" cy="38" r="22" stroke-width="7" class="s-ink"/><path d="M54 54l20 20" stroke-width="8" stroke-linecap="round" class="s-ink"/>'),
  explorer: S('<path d="M8 22a6 6 0 0 1 6-6h20l8 8h32a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" class="f-ink"/><path d="M8 34h72v36a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" class="f-ac"/>'),
  globe: S('<circle cx="44" cy="44" r="34" stroke-width="7" class="s-ink"/><path d="M10 44h68M44 10c-14 16-14 52 0 68M44 10c14 16 14 52 0 68" stroke-width="6" class="s-ink"/>'),
  globeOff: S('<circle cx="44" cy="44" r="34" stroke-width="7" class="s-paper"/><path d="M10 44h68M44 10c-14 16-14 52 0 68M44 10c14 16 14 52 0 68" stroke-width="6" class="s-paper"/><path d="M14 14l60 60" stroke-width="9" stroke-linecap="round" class="s-paper"/>'),
  lock: S('<rect x="16" y="38" width="56" height="44" rx="8" class="f-ink"/><path d="M28 38V28a16 16 0 0 1 32 0v10" stroke-width="8" class="s-ink"/><circle cx="44" cy="58" r="6" class="f-paper"/>'),
  check: S('<path d="M14 46l20 20 40-42" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" class="s-paper"/>'),
  cross: S('<path d="M18 18l52 52M70 18L18 70" stroke-width="9" stroke-linecap="round" class="s-ink"/>'),
  min: S('<path d="M6 10h8" stroke-width="1.6" class="s-ink"/>', 20),
  max: S('<rect x="5" y="5" width="10" height="10" rx="1.5" stroke-width="1.6" class="s-ink"/>', 20),
  close: S('<path d="M5 5l10 10M15 5L5 15" stroke-width="1.6" class="s-ink"/>', 20),
  cursor: '<svg viewBox="0 0 40 56" xmlns="http://www.w3.org/2000/svg"><path d="M4 4v42l11-10 8 17 8-4-8-16h15z" class="f-paper"/><path d="M4 4v42l11-10 8 17 8-4-8-16h15z" stroke-width="3" stroke-linejoin="round" class="s-ink"/></svg>',
};

// ── 桌面图标：图形加一行名字。blue：放在沙盒窗口里的蓝色桌面上 ──
function dico(parent, kind, label, x, y, o = {}) {
  const e = h('div', 'dico' + (o.blue ? ' onblue' : ''), parent, ICON[kind] + `<div class="lb">${label}</div>`);
  px(e, x, y); e.dataset.name = label;
  return e;
}

// ── 窗口：白色窗面、标题栏、右上角三个按钮 ──
function win(parent, o) {
  const e = h('div', 'win' + (o.edge === false ? '' : ' edge'), parent); px(e, o.x, o.y, o.w, o.h);
  const bar = h('div', 'bar', e);
  if (o.icon !== false) { const ap = h('div', 'ap', bar, ICON[o.icon || 'sandbox']); ap.dataset.name = '图标'; }
  const ti = h('div', 'ti', bar, o.title || ''); if (o.icon === false) ti.style.left = '24px';
  const ctl = ['min', 'max', 'close'].map((k, i) => { const c = h('div', 'ctl', bar, ICON[k]); c.style.left = (o.w - 192 + i * 64) + 'px'; return c; });
  const body = h('div', 'body', e);
  return { el: e, bar, body, ti, close: ctl[2], x: o.x, y: o.y, w: o.w, h: o.h };
}

// ── 光标：沿关键帧移动；点一下在当时的位置留一圈涟漪 ──
// keys: [[t, x, y, d]]。每段显式给出起止，画面只由 t 决定。
function cursorOn(parent, t0, x0, y0, keys, o = {}) {
  const e = h('div', 'cursor', parent, ICON.cursor); e.dataset.name = '光标';
  let cx = x0, cy = y0;
  set(e, 0, { x: x0, y: y0, autoAlpha: 0 });
  fromTo(e, t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
  for (const [t, x, y, d = 0.6] of keys) {
    tl.fromTo(e, { x: cx, y: cy }, { x, y, duration: d, ease: 'power2.inOut', immediateRender: false }, t);
    cx = x; cy = y;
  }
  if (o.out) fout(e, o.out, { d: 0.25 });
  return e;
}
function ring(parent, t, x, y) {
  const r = h('div', 'ring', parent); r.dataset.name = '点击';
  fromTo(r, t, { x, y, scale: 0.3, autoAlpha: 0 }, { autoAlpha: 0.9, duration: 0.04 });
  fromTo(r, t + 0.04, { scale: 0.3, autoAlpha: 0.9 }, { scale: 1.1, autoAlpha: 0, duration: 0.42, ease: 'power2.out', immediateRender: false });
  return r;
}
function click(parent, t, x, y, o = {}) {
  const r = ring(parent, t, x, y);
  if (o.sfx !== false) sfx('tick', t, { g: o.g != null ? o.g : 0.8, p: clamp((x - 960) / 1200, -1, 1) });
  if (o.double) { ring(parent, t + 0.16, x, y); if (o.sfx !== false) sfx('tick', t + 0.16, { g: 0.6, p: clamp((x - 960) / 1200, -1, 1) }); }
  return r;
}
// 按键提示：Ctrl + C
function keys(parent, combo, x, y, t, out) {
  const e = h('div', 'keys', parent, combo.map((k) => `<b>${k}</b>`).join('<i>+</i>')); px(e, x, y); e.dataset.name = combo.join('+');
  pop(e, t, { s: 0.7, d: 0.3 }); sfx('pop', t, { g: 0.6 });
  fout(e, out, { d: 0.3 });
  return e;
}

// ── 全片共用的位置与时刻 ──
// 沙盒窗口：右侧的大窗。inner 是窗口里那张蓝色桌面在画面上的范围（kernel 一场从这里铺开、收回）
const WIN = { x: 560, y: 110, w: 1240, h: 760 };
WIN.inner = { x: WIN.x, y: WIN.y + 52, w: WIN.w, h: WIN.h - 52 };
// 主机桌面左列的图标位置
const HOSTX = 40, HOSTY = { doc: 130, exe: 280, zip: 430, src: 580, out: 730 };
// 时刻表：同一个事件在桌面、仪表、音效里只算一次
const M = {
  meter: Q(Tend('o2') + 1.6),                 // 片名窗收进右上角，仪表出现
  enabled: Q(T('e3', '重启') + 1.2),          // 重启回来，功能已启用
  s1: Q(T('e4', '几秒后') + 0.5),             // 会话 1：窗口里的桌面出现
  s1x: Q(T('t3', '全部内容') + 0.3),          // 会话 1：内容删除
  s2: Q(T('t4', '全新') - 0.15),              // 会话 2：重新打开后的新桌面
  s2x: Q(T('b1', '可以') - 0.1),              // 会话 2：关闭（同一时间只能开一个沙盒）
  s3: Q(T('b1', '断开')),              // 会话 3：按配置文件启动
  s3x: Q(T('b4', '关窗') + 0.1),              // 会话 3：关闭
};
