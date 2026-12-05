// 仿真 Windows 11 的部件。图标、壁纸、字体是从本机取得的真实文件（src/win/，tools/grab-win.ps1）；
// 取不到文件的界面（开始按钮徽标、搜索框、托盘、沙盒的深色标题栏、确认框）按 Windows 11 的样式仿制。
// 所有部件的状态只由 t 决定：动作通过补间登记，不存历史。

// 画幅与节拍网格：字幕带以上 968 像素；画面上的重音吸附到 0.25 秒（配乐 120 拍/分）
const VH = 968;
const Q = (t, g = 0.25) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = 0.25) => Math.floor(t / g + 1e-6) * g;
const W = (n) => 'win/' + n;
const txt = (parent, cls, html, x, y) => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };
const blk = (parent, cls, x, y, w, hh) => { const e = h('div', 'blk ' + cls, parent); px(e, x, y, w, hh); return e; };
const pic = (parent, src, x, y, w, hh) => { const e = h('img', 'abs', parent); e.src = W(src); px(e, x, y, w, hh); e.dataset.name = src; return e; };
const glyph = (parent, code, x, y, size, color) => { const e = h('i', 'abs fi', parent, String.fromCodePoint(code)); px(e, x, y); css(e, { fontSize: size + 'px', lineHeight: '1', color: color || 'var(--tx)' }); return e; };

// ── Windows 11 的动效：窗口打开时从 0.94 倍放大淡入（减速曲线），关闭时缩小淡出；开始菜单从下方滑上来 ──
const FLUENT = 'expo.out';
const winOpen = (e, t, o = {}) => { fromTo(e, t, { scale: o.s || 0.94, y: o.y || 0, transformOrigin: o.origin || '50% 50%' }, { scale: 1, y: 0, duration: o.d || 0.4, ease: FLUENT }); fromTo(e, t, { autoAlpha: 0 }, { autoAlpha: 1, duration: (o.d || 0.4) * 0.9, ease: 'power1.out' }); };   // 缩放用减速曲线，透明度匀一些，不一下子蹦出来
const winClose = (e, t, o = {}) => fromTo(e, t, { autoAlpha: 1, scale: 1, y: 0 }, { autoAlpha: 0, scale: o.s || 0.94, y: o.y || 0, duration: o.d || 0.2, ease: 'power2.in', immediateRender: false });
const fin = (e, t, o = {}) => fromTo(e, t, { autoAlpha: 0, ...(o.from || {}) }, { autoAlpha: o.a != null ? o.a : 1, x: 0, y: 0, scale: 1, duration: o.d || 0.3, ease: o.ease || 'power2.out' });
const fout = (e, t, o = {}) => to(e, t, { autoAlpha: 0, duration: o.d || 0.25, ease: 'power2.in', ...(o.to || {}) });
// 出现：Windows 11 的减速曲线，不回弹
const pop = (e, t, o = {}) => fromTo(e, t, { autoAlpha: 0, scale: Math.max(0.85, o.s || 0.9) }, { autoAlpha: 1, scale: 1, duration: o.d || 0.3, ease: FLUENT });
// 按下：按钮暗一下再回来（Windows 11 的按钮按下时变暗）
const press = (e, t) => fromTo(e, t, { filter: 'brightness(1)' }, { keyframes: [{ filter: 'brightness(0.8)', duration: 0.1 }, { filter: 'brightness(1)', duration: 0.3 }], immediateRender: false });
function classSpans(e, cls, spans) {
  let last = null;
  F((t) => { const on = spans.some(([a, b]) => t >= a && t < b); if (on !== last) { e.classList.toggle(cls, on); last = on; } });
}

// ── 桌面：壁纸（本机的 Windows 11 默认壁纸）──
function wallpaper(parent, dark) { const e = h('div', 'wall', parent); if (dark) e.style.backgroundImage = 'url("win/wall-dark.jpg")'; e.dataset.name = '壁纸'; return e; }
// 桌面图标：图标是本机的 256 像素系统图标，名字白字带阴影
function dico(parent, src, label, x, y) {
  const e = h('div', 'dico', parent, `<img src="${W(src)}"><div class="lb">${label}</div>`);
  px(e, x, y); e.dataset.name = label;
  return e;
}

// ── 任务栏（仿制）：居中的开始、搜索、文件资源管理器、Edge；右侧托盘。sandbox：固定在任务栏上的沙盒图标 ──
function startLogo(parent, x, y, s) {   // Windows 11 开始按钮的四格徽标（仿制）
  const g = h('div', 'abs', parent); px(g, x, y, s, s); g.dataset.name = '开始';
  const q = s * 0.47, gap = s * 0.06;
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => { const b = blk(g, '', i * (q + gap), j * (q + gap), q, q); css(b, { background: 'linear-gradient(135deg, #1D9BF0, #0A5DC2)', borderRadius: '2px' }); });
  return g;
}
function taskbar(parent, o = {}) {
  const k = o.scale || 1, H = 98 * k;
  const bar = h('div', 'taskbar', parent); px(bar, o.x || 0, o.y != null ? o.y : 870, o.w || 1920, H); bar.dataset.name = '任务栏';
  const Wd = o.w || 1920, cx = Wd / 2;
  const items = {};
  const slot = (key, x0) => { const s = h('div', 'abs', bar); px(s, x0, 12 * k, 74 * k, 74 * k); css(s, { borderRadius: 8 * k + 'px' }); s.dataset.name = '任务栏 ' + key; items[key] = s; return s; };
  const search = o.noSearch ? 0 : 340 * k;
  const left = cx - (74 * k * 4 + search + 12 * k) / 2;
  const st = slot('start', left); startLogo(st, 18 * k, 18 * k, 38 * k);
  if (search) {
    const sb = h('div', 'abs', bar); px(sb, left + 80 * k, 16 * k, 330 * k, 66 * k); css(sb, { borderRadius: 33 * k + 'px', background: '#FFFFFF', outline: '1px solid #D9DEE4' }); sb.dataset.name = '搜索框';
    glyph(sb, 0xE721, 24 * k, 19 * k, 28 * k);
    const st2 = txt(sb, '', '搜索', 70 * k, 12 * k); css(st2, { font: `400 ${26 * k}px/${40 * k}px "YaHeiUI"`, color: '#5D5D5D' });
    items.search = sb;
  }
  const x1 = left + 80 * k + search;
  const ex = slot('explorer', x1); pic(ex, 'ico-explorer.png', 13 * k, 13 * k, 48 * k, 48 * k);
  const ed = slot('edge', x1 + 78 * k); pic(ed, 'ico-edge.png', 13 * k, 13 * k, 48 * k, 48 * k);
  const sx = slot('sandbox', x1 + 156 * k); pic(sx, 'app-sbapp.png', 13 * k, 13 * k, 48 * k, 48 * k);
  const run = blk(sx, '', 29 * k, 66 * k, 16 * k, 5 * k); css(run, { background: 'var(--ac)', borderRadius: 3 * k + 'px' }); run.dataset.name = '运行中';
  items.run = run;
  // 托盘（仿制）：上箭头、输入法、网络、音量、时间
  const tr = h('div', 'abs', bar); px(tr, Wd - 400 * k, 0, 400 * k, H); tr.dataset.name = '托盘';
  glyph(tr, 0xE70E, 14 * k, 36 * k, 24 * k);
  const ime = txt(tr, '', '中', 64 * k, 28 * k); css(ime, { font: `400 ${28 * k}px/${40 * k}px "YaHeiUI"` });
  const net = glyph(tr, 0xE839, 122 * k, 34 * k, 28 * k); net.dataset.name = '网络';
  glyph(tr, 0xE995, 170 * k, 34 * k, 28 * k);
  const tm = txt(tr, '', '12:05<br>2026/12/5', 236 * k, 14 * k); css(tm, { font: `400 ${24 * k}px/${34 * k}px "SegUIVar"`, textAlign: 'right', width: 140 * k + 'px' });
  items.net = net;
  return { el: bar, items };
}

// ── 普通窗口（Windows 11 浅色：云母底、标题栏 64px、右上三个按钮）──
function win(parent, o) {
  const e = h('div', 'win', parent); px(e, o.x, o.y, o.w, o.h);
  if (o.bg) e.style.background = o.bg;
  const bar = h('div', 'bar', e);
  if (o.icon) { const i = h('img', '', bar); i.src = W(o.icon); i.dataset.name = '图标'; }
  const ti = h('div', 'ti', bar, o.title || ''); if (!o.icon) ti.style.left = '24px';
  const ctl = [0xE921, 0xE922, 0xE8BB].map((c, i) => { const b = h('div', 'ctl', bar, String.fromCodePoint(c)); b.style.left = (o.w - 276 + i * 92) + 'px'; return b; });
  if (o.noMax) { ctl[0].style.display = 'none'; ctl[1].style.display = 'none'; }
  const body = h('div', 'body', e);
  return { el: e, bar, body, ti, close: ctl[2], ...o };
}

// ── Windows 沙盒的窗口（仿制）：深色标题栏「Windows Sandbox」，里面是一台 Windows 11 的桌面（壁纸、回收站、Edge、任务栏）──
// 状态：boot（启动时整块黑）→ 桌面；dim + 确认框（关闭时）。I(x, y)：画面坐标换成窗里桌面的坐标
const SB = { x: 380, y: 130, w: 1300, h: 730 };     // 顶部留给分段标签与沙盒状态，窗口不压在它们下面
function sandboxWin(parent, G, o = {}) {
  const e = h('div', 'sbx', parent); px(e, G.x, G.y, G.w, G.h); e.dataset.name = 'Windows 沙盒窗口';
  const tb = h('div', 'tbar', e);
  pic(tb, 'app-sbapp.png', 20, 16, 32, 32);
  const ti = txt(tb, '', 'Windows Sandbox', 68, 13); css(ti, { font: '400 25px/36px "SegUIVar"', color: '#FFFFFF' });
  const xbg = blk(tb, '', G.w - 110, 0, 92, 64); css(xbg, { background: '#C42B1C' }); set(xbg, 0, { autoAlpha: 0 });   // 关闭按钮的悬停：红底
  [0xE712, 0xE921, 0xE922, 0xE8BB].forEach((c, i) => { const b = glyph(tb, c, G.w - 340 + i * 88, 20, 24, '#FFFFFF'); });
  const desk = h('div', 'abs', e); px(desk, 0, 64, G.w, G.h - 64); css(desk, { background: 'url("win/wall-dark.jpg") center / cover', overflow: 'hidden' }); desk.dataset.name = '沙盒里的桌面';
  const bin = dico(desk, 'ico-bin.png', '回收站', 12, 12);
  const edge = dico(desk, 'ico-edge.png', 'Microsoft Edge', 12, 168); edge.querySelector('.lb').style.fontSize = '24px';
  const itb = taskbar(desk, { y: G.h - 64 - 98, w: G.w, noSearch: true });
  itb.items.sandbox.style.display = 'none';
  const boot = blk(e, 'bg-black', 0, 64, G.w, G.h - 64); boot.style.background = '#000'; boot.dataset.name = '正在启动';
  const dim = blk(e, '', 0, 64, G.w, G.h - 64); dim.style.background = '#1C1C1C'; dim.dataset.name = '关闭中';
  set(dim, 0, { autoAlpha: 0 });
  const I = (x, y) => [x - G.x, y - G.y - 64];
  // 启动完成：黑屏退去，桌面这时才出现
  const ready = (t) => { fout(boot, t - 0.1, { d: 0.3 }); fromTo(desk, t - 0.1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }); };
  return { el: e, desk, boot, dim, bin, edge, net: itb.items.net, itb, I, G, ready, xbg };
}
// 关闭沙盒时的确认框（仿制，深色；文字照录真机上的对话框）
function closeDialog(sbw) {
  const G = sbw.G, w = 1000, hh = 340;
  const d = h('div', 'abs', sbw.el); px(d, (G.w - w) / 2, 64 + (G.h - 64 - hh) / 2, w, hh);
  css(d, { background: '#2B2B2B', borderRadius: '8px', outline: '1px solid #3A3A3A', boxShadow: 'var(--sh)' }); d.dataset.name = '关闭确认框';
  glyph(d, 0xE7BA, 40, 40, 34, '#FCE100');
  const t1 = txt(d, '', '警告', 92, 30); css(t1, { font: '600 34px/48px "YaHeiUI"', color: '#FFFFFF' });
  const t2 = h('div', 'abs', d, '是否确定要关闭 Windows 沙盒?关闭 Windows 沙盒后，其所有内容都将被放弃并永久丢失。'); px(t2, 40, 96, 920); css(t2, { font: '400 27px/40px "SegUIVar", "YaHeiUI"', color: '#FFFFFF', whiteSpace: 'normal' });
  const foot = blk(d, '', 0, 196, w, 144); foot.style.background = '#202020'; foot.style.borderRadius = '0 0 8px 8px';
  const ok = h('div', 'btn', foot, '确定'); px(ok, 40, 40, 450); css(ok, { background: '#4CC2FF', color: '#000000', outline: 'none' });
  const no = h('div', 'btn', foot, '取消'); px(no, 510, 40, 450); css(no, { background: '#373737', color: '#FFFFFF', outline: 'none' });
  return { el: d, okEl: ok, ok: [G.x + (G.w - w) / 2 + 40 + 225, G.y + 64 + (G.h - 64 - hh) / 2 + 196 + 40 + 32] };
}

// ── 光标（Windows 的白色箭头，仿制）、点击、按键 ──
const CURSOR = '<svg viewBox="0 0 38 56" xmlns="http://www.w3.org/2000/svg"><path d="M3 3v44l11-10 8 17 8-4-8-16h15z" fill="#FFFFFF" stroke="#000000" stroke-width="2.5" stroke-linejoin="round"/></svg>';
function cursorOn(parent, t0, x0, y0, keys, o = {}) {
  const e = h('div', 'cursor', parent, CURSOR); e.dataset.name = '光标';
  let cx = x0, cy = y0;
  set(e, 0, { x: x0, y: y0, autoAlpha: 0 });
  fromTo(e, t0, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 });
  // 光标每段尽量走满 0.4 秒，不瞬移；但不能伸进下一段（两段补间重叠时画面会依赖播放历史）
  keys.forEach(([t, x, y, d = 0.5], i) => {
    const next = keys[i + 1] ? keys[i + 1][0] : Infinity;
    const dur = Math.min(Math.max(0.4, d), next - t - 0.01);
    tl.fromTo(e, { x: cx, y: cy }, { x, y, duration: dur, ease: 'power2.inOut', immediateRender: false }, t); cx = x; cy = y;
  });
  if (o.out) fout(e, o.out, { d: 0.2 });
  return e;
}
function ring(parent, t, x, y) {
  const r = h('div', 'ring', parent); r.dataset.name = '点击';
  fromTo(r, t, { x, y, scale: 0.3, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 });
  fromTo(r, t + 0.04, { scale: 0.3, autoAlpha: 1 }, { scale: 1.2, autoAlpha: 0, duration: 0.4, ease: 'power2.out', immediateRender: false });
  return r;
}
function click(parent, t, x, y, o = {}) {        // 只有点击声；Windows 本身不画点击的涟漪
  if (o.sfx !== false) sfx('tick', t, { g: o.g != null ? o.g : 0.7, p: clamp((x - 960) / 1200, -1, 1) });
  if (o.double) { if (o.sfx !== false) sfx('tick', t + 0.16, { g: 0.5, p: clamp((x - 960) / 1200, -1, 1) }); }
}
function keys(parent, combo, x, y, t, out) {
  const e = h('div', 'keys', parent, combo.map((k) => `<b>${k}</b>`).join('<span>+</span>')); px(e, x, y); e.dataset.name = combo.join('+');
  pop(e, t, { s: 0.8, d: 0.25 }); sfx('pop', t, { g: 0.5 });
  fout(e, out, { d: 0.25 });
  return e;
}
// 注解卡片
function note(parent, html, x, y, w, term) { const e = h('div', 'note', parent, html); px(e, x, y, w); if (term) e.dataset.gloss = term; return e; }

// ── 每一场画布上的最上层（光标、涟漪、按键）；场景建完后调 top() 把它提到最上面 ──
function layer(world) {
  const fx = h('div', 'abs', world); px(fx, 0, 0, 1920, 968);
  return { fx, top: () => world.appendChild(fx) };
}
const SC = (id) => L.scenes.find((s) => s.id === id);

// ── 时刻表：同一个事件在画面、仪表、音效里只算一次 ──
const M = {
  title: Q(T('o2', '沙盒') - 0.2),            // 片名：沙盒窗口打开
  s1: Q(T('o2', '沙盒') + 0.8),               // 会话 1 的桌面出现（启动时的黑屏约一秒）
  s1x: Q(T('f2', '删掉') + 0.15),             // 会话 1：确认删除，窗口关上
  s2: Q(T('f2', '全新') - 0.1),               // 会话 2：重新打开后的桌面
  enabled: Q(T('s3', '重启') + 1.9),          // 重启回来，沙盒已启用（黑屏留够一秒多）
  s4: Q(T('s5', '配置文件') + 0.8),           // 会话 4：按配置文件启动（断网、映射）
};
M.menu = Q(Math.max(T('s4') - 0.3, M.enabled + 0.15));          // 开始菜单弹出
M.open = Q(Math.max(T('s4', '打开'), M.menu + 1.7));            // 点开搜索结果（结果先留够时间）
M.s3 = Q(Math.max(T('s4', '几秒') + 0.2, M.open + 1.1));         // 会话 3：从开始菜单打开
