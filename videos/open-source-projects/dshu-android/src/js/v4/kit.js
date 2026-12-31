// r4 公用动作：静图与录像上屏、点按涟漪、随棚面变色的文字、墨面章节卡。画面只由 t 决定。
const SHOT = {};
// 应用真截图。竖屏、横屏、平板各一种画法，横屏图转到竖着的机身坐标里
const shot = (n) => { if (SHOT[n]) return SHOT[n]; const i = (SHOT[n] = new Image()); (window.PENDING = window.PENDING || []).push(new Promise((r, j) => { i.onload = r; i.onerror = () => j(new Error('缺图 ' + n)); })); i.src = `media/cap/${n}.png`; return i; };
const shotSvg = (f) => { if (SHOT[f]) return SHOT[f]; const i = (SHOT[f] = new Image()); (window.PENDING = window.PENDING || []).push(new Promise((r, j) => { i.onload = r; i.onerror = () => j(new Error('缺图 ' + f)); })); i.src = `media/${f}`; return i; };
const upr = (n) => { const i = shot(n); return (g) => g.drawImage(i, 0, 0, 1080, 2400); };
const lnd = (n) => { const i = shot(n); return (g) => { g.translate(0, 2400); g.rotate(-Math.PI / 2); g.drawImage(i, 0, 0, 2400, 1080); }; };
const tab = (n) => { const i = shot(n); return (g) => g.drawImage(i, 0, 0, 2560, 1600); };
const BG = [253, 253, 253];                      // 应用浅色页面底，放大片上下边淡出用
const LAND = { turn: -1 };                       // 横屏录像贴到 rz = 90 的机身上

// 点按：屏幕坐标（dp，竖屏 360 × 800、平板 1280 × 800）。先落指，再一圈扩开
function tapAt(D, t, u, v, o = {}) {
  const e = h('div', 'abs tapdot', document.getElementById('scenes')), r = h('div', 'abs tapring', document.getElementById('scenes')); e.dataset.overlapOk = r.dataset.overlapOk = '1';
  if (o.sfx !== false) sfx('tick', t, { g: o.g ?? 0.5 });
  ST.hooks.push((now) => {
    const k = now - t, on = k > -0.16 && k < 0.5; e.style.display = r.style.display = on ? '' : 'none'; if (!on) return;
    const [x, y] = ST.project(D, now, u, v), s = D.tr.at(now).s, a = Math.min(1, (k + 0.16) / 0.12) * (1 - clamp((k - 0.12) / 0.22)), z = 40 * s * (k < 0 ? 1.25 - 0.25 * (k + 0.16) / 0.16 : 1), q = clamp(k / 0.45), w = 40 * s * (1 + 1.1 * ease.out3(q));
    css(e, { left: x - z / 2 + 'px', top: y - z / 2 + 'px', width: z + 'px', height: z + 'px', opacity: a.toFixed(3) }); css(r, { left: x - w / 2 + 'px', top: y - w / 2 + 'px', width: w + 'px', height: w + 'px', opacity: (k < 0 ? 0 : 0.7 * (1 - q)).toFixed(3) });
  });
}

// 文字：从基线下方升起，朝上收走。颜色用 --fg / --dim / --ac，跟着棚面走
function say(root, html, x, y, o = {}) {
  const sz = o.size || 38, lh = Math.round(sz * (o.lh || 1.28)), w = o.w || 900, box = h('div', 'abs', root), inn = h('div', '', box, html);
  px(box, x - (o.align === 'center' ? w / 2 : o.align === 'right' ? w : 0), y, w); css(box, { overflow: 'hidden', paddingBottom: Math.round(sz * 0.14) + 'px', textAlign: o.align || 'left' });
  css(inn, { font: `${o.weight || 600} ${sz}px/${lh}px ${o.font || '"Inter", "Sans SC"'}`, letterSpacing: o.ls || (sz > 70 ? '-0.03em' : '0'), color: o.color || 'var(--fg)', whiteSpace: o.wrap ? 'normal' : 'nowrap' });
  if (o.gloss) box.dataset.gloss = o.gloss; if (o.name) box.dataset.name = o.name;
  tl.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: true }, o.in); tl.fromTo(inn, { yPercent: 128 }, { yPercent: 0, duration: o.d || 0.72, ease: 'power4.out', immediateRender: true }, o.in);
  if (o.out != null) { tl.to(inn, { yPercent: -128, duration: 0.36, ease: 'power3.in' }, o.out); tl.set(box, { autoAlpha: 0 }, o.out + 0.37); }
  return box;
}
function rule(root, x, y, w, t, out, o = {}) { const e = h('div', 'abs', root); px(e, x, y, w, o.h || 2); css(e, { background: o.color || 'var(--line)', transformOrigin: '0 50%' }); tl.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: 0.8, ease: 'power4.out', immediateRender: true }, t); if (out != null) { tl.to(e, { autoAlpha: 0, duration: 0.3 }, out); } return e; }

// 墨面：墨锋推过整幅画面，盖满后换棚，再从同一侧退走。dir 为墨锋前进的方向（度，0 朝右、90 朝下）
const FLOODS = [];
function flood(t0, t1, dir, o = {}) { FLOODS.push({ t0, t1, dir, din: o.din || 0.85, dout: o.dout || 0.95, seed: o.seed || 1, to: o.to }); if (o.to) ST.look(t0 + (o.din || 0.85) + 0.02, o.to); }
ST.hooks.push((t) => {
  let f = null; for (const q of FLOODS) if (t >= q.t0 && t < q.t1 + q.dout) f = q;
  if (!f) { if (FLOOD.on) { FLOOD.set(null); FLOOD.on = false; } return; } FLOOD.on = true;
  const a = f.dir * Math.PI / 180, R = 960 * Math.abs(Math.cos(a)) + 540 * Math.abs(Math.sin(a)) + 330, go = t < f.t1, k = go ? ST.ease.io(clamp((t - f.t0) / f.din)) : ST.ease.io(clamp((t - f.t1) / f.dout)), d = -R + 2 * R * k;
  const e = go ? d : d + 2 * R;
  FLOOD.set({ c: [960 + Math.cos(a) * d, 540 + Math.sin(a) * d], a: go ? f.dir : f.dir + 180, pc: [960 + Math.cos(a) * e, 540 + Math.sin(a) * e], pa: f.dir, k: 1, seed: f.seed, shadow: 0.3, front: true, flow: t * 0.055 });
});

// 章节卡：墨盖满后报章号与章名，字先走、墨后退
function chapter(s, dir, to, o = {}) {
  const t0 = s.start - 0.42, t1 = s.start + s.lead - 0.62, hud = document.getElementById('hud'), box = h('div', 'abs', hud); px(box, 0, 0, 1920, 1080);
  flood(t0, t1, dir, { to, seed: +s.chap[0] * 1.7 });
  say(box, s.chap[0], 204, 356, { size: 60, weight: 500, font: '"Inter"', color: '#7bb0ff', in: t0 + 0.52, out: t1 - 0.2, w: 300, name: '章号' });
  say(box, s.chap[1], 198, 440, { size: 128, weight: 700, color: '#f5f7fb', in: t0 + 0.58, out: t1 - 0.16, w: 1500, name: '章名' });
  sfx('whoosh', t0, { g: 0.62, p: Math.cos(dir * Math.PI / 180) * -0.4 }); sfx('thud', t0 + 0.7, { g: 0.6 }); sfx('whoosh', t1, { g: 0.4 });
}

// 引线：一头跟着机身或薄板上的一点走，一头停在文字旁
function leader(root, at, x, y, tin, tout, o = {}) {
  const g = svg('svg', { viewBox: '0 0 1920 1080', width: 1920, height: 1080, style: 'position:absolute;left:0;top:0;overflow:visible' }, root), p = svg('path', { fill: 'none', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g), c = svg('circle', { r: 5 }, g);
  p.style.stroke = c.style.fill = o.color || 'var(--ac)'; g.dataset.overlapOk = '1';
  ST.hooks.push((t) => {
    const on = t >= tin && t < tout + 0.3; g.style.display = on ? '' : 'none'; if (!on) return;
    const [ax, ay] = at(t), k = ease.out5(clamp((t - tin) / 0.7)), q = 1 - clamp((t - tout) / 0.3), mx = o.elbow != null ? o.elbow : x - 60, L1 = Math.hypot(mx - ax, y - ay), L2 = Math.abs(x - mx), L = (L1 + L2) * k;
    const bx = L < L1 ? ax + (mx - ax) * L / L1 : mx, by = L < L1 ? ay + (y - ay) * L / L1 : y, ex = L < L1 ? bx : mx + (x - mx) * (L - L1) / Math.max(1, L2);
    p.setAttribute('d', `M${ax.toFixed(1)},${ay.toFixed(1)}L${bx.toFixed(1)},${by.toFixed(1)}L${ex.toFixed(1)},${by.toFixed(1)}`); c.setAttribute('cx', ax.toFixed(1)); c.setAttribute('cy', ay.toFixed(1)); g.style.opacity = q.toFixed(3);
  });
}
// 字幕衬：机身放大到压住字幕时，底部托一层棚面色
function scrim(t0, t1, o = {}) {
  const e = h('div', 'abs', document.getElementById('scenes')); px(e, 0, o.y || 800, 1920, 1080 - (o.y || 800)); e.dataset.overlapOk = '1'; e.style.zIndex = 5;
  ST.hooks.push((t) => { const k = Math.min(clamp((t - t0) / 0.4), clamp((t1 - t) / 0.4)); e.style.display = k > 0 ? '' : 'none'; if (k <= 0) return; const { a, b, k: q } = ST.toneAt(t), v = (n) => (n === 'dark' ? [8, 10, 16] : [219, 226, 235]), A = v(a), B = v(b), c = A.map((x, i) => Math.round(x + (B[i] - x) * q)).join(','); e.style.background = `linear-gradient(rgba(${c},0), rgba(${c},.94) 52%, rgb(${c}))`; e.style.opacity = k.toFixed(3); });
}
// 描线类图形在开画之前整个不显示：圆头线端在起点会漏出一个点
const gate = (e, t) => F((now) => { e.style.display = now >= t ? '' : 'none'; });
// 等宽小标签：尺寸、路径一类的数据
const mono = (root, html, x, y, o = {}) => say(root, html, x, y, { size: 26, weight: 500, font: '"Mono", "Sans SC"', color: 'var(--dim)', ...o });
const phone = (o) => ST.device('phone', o), tablet = (o) => ST.device('tablet', o);
const P0 = { x: 960, y: 482, s: 1.05 };          // 主机位
// 圈住屏幕里的一处：rect = [x, y, 宽, 高]，屏幕 dp，跟着机身走
function hl(D, rect, t0, t1, o = {}) {
  const e = h('div', 'abs', document.getElementById('scenes')); e.dataset.overlapOk = '1'; css(e, { zIndex: 4, borderRadius: (o.r || 12) + 'px', border: `${o.w || 3}px solid ${o.color || '#2f6bff'}`, background: o.fill || 'rgba(47,107,255,.10)', boxSizing: 'border-box' });
  if (o.sfx !== false) sfx('blip', t0, { g: 0.35 });
  ST.hooks.push((t) => { const on = t >= t0 && t < t1 + 0.25; e.style.display = on ? '' : 'none'; if (!on) return; const k = ease.out5(clamp((t - t0) / 0.5)), q = 1 - clamp((t - t1) / 0.25), pad = 14 * (1 - k), [ax, ay] = ST.project(D, t, rect[0], rect[1]), [bx, by] = ST.project(D, t, rect[0] + rect[2], rect[1] + rect[3]); css(e, { left: Math.min(ax, bx) - pad + 'px', top: Math.min(ay, by) - pad + 'px', width: Math.abs(bx - ax) + 2 * pad + 'px', height: Math.abs(by - ay) + 2 * pad + 'px', opacity: (Math.min(1, k * 1.6) * q).toFixed(3) }); });
}
// 滑动：指腹从 u0 滑到 u1
function swipeAt(D, t, u0, v, u1, d = 0.42) {
  const e = h('div', 'abs tapdot', document.getElementById('scenes')); e.dataset.overlapOk = '1'; sfx('whoosh', t, { g: 0.22 });
  ST.hooks.push((now) => { const k = (now - t) / d, on = k > -0.35 && k < 1.5; e.style.display = on ? '' : 'none'; if (!on) return; const u = lerp(u0, u1, ease.io3(clamp(k))), [x, y] = ST.project(D, now, u, v), z = 40 * D.tr.at(now).s; css(e, { left: x - z / 2 + 'px', top: y - z / 2 + 'px', width: z + 'px', height: z + 'px', opacity: (clamp((k + 0.35) / 0.3) * clamp((1.5 - k) / 0.45)).toFixed(3) }); });
}
// 横屏坐标（800 × 360）→ 竖着的机身坐标
const land = ([X, Y, W, H]) => [Y, 800 - X - W, H, W];

// 左上角注明画面来源：rec 是应用在 Android 模拟器里的真实录屏与截图，kbd 同上但键盘是画的，sim 是为讲解画的示意。墨面盖过来时收起
const TAGS = [], TAG_TX = { rec: ['模拟器实录'], kbd: ['模拟器实录', '键盘为仿真'], sim: ['仿真示意'] };
const tag = (t, kind) => TAGS.push({ t, kind });
{
  let box, el;
  ST.hooks.push((t) => {
    if (!box) { TAGS.sort((x, y) => x.t - y.t); box = h('div', 'abs', document.getElementById('hud')); px(box, 60, 52); box.dataset.name = '画面来源'; el = [0, 1].map(() => { const e = h('div', '', box); css(e, { font: '600 22px/36px "Inter","Sans SC"', width: '132px', textAlign: 'center', borderRadius: '9px', color: '#fff', marginBottom: '8px', whiteSpace: 'nowrap' }); return e; }); }
    let i = -1; while (i + 1 < TAGS.length && TAGS[i + 1].t <= t) i++; const c = TAGS[i], n = TAGS[i + 1]; let k = 0;
    if (c && c.kind) { k = n && n.kind === c.kind ? 1 : n ? clamp((n.t - t) / 0.2) : 1; if (!(TAGS[i - 1] && TAGS[i - 1].kind === c.kind)) k = Math.min(k, clamp((t - c.t) / 0.25)); for (const f of FLOODS) if (t >= f.t0 && t < f.t1 + f.dout) k = Math.min(k, Math.max(clamp(1 - (t - f.t0 - 0.05) / 0.25), clamp((t - f.t1 - 0.6) / 0.3))); }
    box.style.display = k > 0 ? '' : 'none'; if (k <= 0) return; const tx = TAG_TX[c.kind];
    el.forEach((e, j) => { const v = tx[j] || ''; if (e.textContent !== v) e.textContent = v; e.style.display = v ? '' : 'none'; e.style.background = /仿真/.test(v) ? '#b45309' : '#1d4ed8'; }); box.style.opacity = k.toFixed(3);
  });
}
