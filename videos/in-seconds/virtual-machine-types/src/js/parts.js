/* SPDX-License-Identifier: GPL-3.0-or-later */
// 本片的部件：板卡、芯片、虚拟机框、注解、数据块，以及一套只由 t 决定的关键帧动画 A()。器件（CPU、内存条、磁盘）在 devices.js。
// 所有状态都由 F() 逐帧算出，不存历史；同一个属性的两段动画首尾相接，不重叠。

// ── 小工具 ──
const txt = (parent, cls, html, x, y) => { const e = h('div', 'abs ' + cls, parent, html); px(e, x, y); return e; };
const blk = (parent, cls, x, y, w, hh) => { const e = h('div', 'blk ' + cls, parent); px(e, x, y, w, hh); return e; };
const backOut = (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
const EASES = { io3: ease.io3, out3: ease.out3, out5: ease.out5, lin: (k) => k, in3: (k) => k * k * k, back: backOut };

// ── 徽标铭牌：讲到的产品用它自己的徽标（Windows、Linux 的 Tux、VMware Workstation、VMware、Xen Project、Java 的 Duke、Docker、VirtualBox）──
// 文件在 src/img/，出处与许可见 research/MATERIALS.md。徽标原样使用，不改色；统一垫一块浅色铭牌，深色与彩色的徽标都看得清。
// lg(名, 铭牌高)：返回一段 HTML，放进板卡的名字里；nm(名, 文字) = 铭牌 + 名字。图片在就绪之前全部载入（window.PENDING）
const LOGOS = {
  windows: ['windows.svg', 1, 'Windows'], linux: ['linux-tux.svg', 216 / 256, 'Linux'], vmws: ['vmware-workstation.svg', 605 / 604, 'VMware Workstation'],
  vmware: ['vmware.svg', 520.2 / 79.3, 'VMware'], xen: ['xen-project.svg', 635 / 250, 'Xen Project'], java: ['java-duke.svg', 225.938 / 407.407, 'Java'],
  docker: ['docker.svg', 1251.74 / 754.67, 'Docker'], vbox: ['virtualbox.svg', 512 / 437.8, 'VirtualBox'],
};
window.PENDING = window.PENDING || [];
for (const k in LOGOS) { const im = new Image(); window.PENDING.push(new Promise((res) => { im.onload = res; im.onerror = res; })); im.src = 'img/' + LOGOS[k][0]; }
function lg(k, hh = 56, pad = null) {
  const [f, ar, name] = LOGOS[k];
  const p = pad != null ? pad : Math.max(4, Math.round(hh * 0.11)), ih = hh - p * 2, iw = Math.round(ih * ar), w = Math.max(hh, iw + p * 2);
  return `<i class="lg" data-name="徽标 ${name}" style="width:${w}px;height:${hh}px"><img src="img/${f}" decoding="sync" alt="" style="width:${iw}px;height:${ih}px"></i>`;
}
const nm = (k, text, hh) => lg(k, hh) + text;

// ── A(el)：关键帧动画 ──
// 属性：x、y（相对 left/top 的位移）、s（缩放）、o（不透明度）、cl（擦除揭示的进度 0–1，方向 cd：'l' 'r' 't' 'b' 为起刷的一侧）、
//       dr（SVG 路径描线的进度 0–1）。A(el).from({ … }) 设起始状态；.at(t, { … }, 时长, 缓动) 加一段。
// 每个属性的各段按时刻排好；某一刻的值 = 最近一段开始之后的插值，没有任何段开始之前是起始状态。
const A_DEF = { x: 0, y: 0, s: 1, o: 1, cl: 1, dr: 1 };
function A(el) {
  if (el._A) return el._A;
  const init = { ...A_DEF }, keys = [], used = new Set();
  let segs = null, last = '', len = null, cd = 'l';
  const isPath = el instanceof SVGElement && (el.tagName === 'path' || el.tagName === 'line' || el.tagName === 'polyline');
  const api = {
    el,
    from(v) { for (const k in v) { if (k === 'cd') cd = v[k]; else { init[k] = v[k]; used.add(k); } } return api; },
    at(t, v, d = 0.5, e = 'io3') { keys.push([t, v, Math.max(0.001, d), e]); for (const k in v) used.add(k); return api; },
  };
  const build = () => {
    segs = {};
    const cur = { ...init };
    keys.sort((a, b) => a[0] - b[0]);
    for (const [t, v, d, e] of keys) for (const k in v) { (segs[k] = segs[k] || []).push([t, d, cur[k], v[k], EASES[e] || e]); cur[k] = v[k]; }
  };
  const val = (k, t) => {
    const S = segs[k];
    let v = init[k];
    if (!S) return v;
    for (const [t0, d, a, b, f] of S) { if (t < t0) break; v = t >= t0 + d ? b : a + (b - a) * f((t - t0) / d); }
    return v;
  };
  F((t) => {
    if (!segs) build();
    const x = val('x', t), y = val('y', t), s = val('s', t), o = val('o', t), cl = val('cl', t), dr = val('dr', t);
    const key = [x, y, s, o, cl, dr].map((n) => n.toFixed(3)).join('|');
    if (key === last) return;
    last = key;
    const st = el.style;
    if (isPath) {
      if (used.has('dr')) {
        if (len == null) len = el.getTotalLength();
        st.strokeDasharray = `${len} ${len}`;
        st.strokeDashoffset = (len * (1 - dr)).toFixed(2);
        st.display = dr <= 0.001 ? 'none' : '';
      }
      st.opacity = o.toFixed(3);
      st.visibility = o <= 0.002 ? 'hidden' : 'visible';
      return;
    }
    if (used.has('x') || used.has('y') || used.has('s')) st.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`;
    st.opacity = o.toFixed(3);
    st.visibility = o <= 0.002 || cl <= 0.001 ? 'hidden' : 'visible';
    if (used.has('cl')) {
      if (cl >= 0.999) st.clipPath = 'inset(-40px -40px -40px -40px)';
      else {
        const p = ((1 - cl) * 100).toFixed(2) + '%';
        st.clipPath = { l: `inset(0% ${p} 0% 0%)`, r: `inset(0% 0% 0% ${p})`, t: `inset(0% 0% ${p} 0%)`, b: `inset(${p} 0% 0% 0%)` }[cd];
      }
    }
  });
  el._A = api;
  return api;
}
// 常用的几种动作（都基于 A）。入场前不可见；退场交代去向
const fadeIn = (el, t, o = {}) => A(el).from({ o: 0, y: o.y != null ? o.y : 18, x: o.x || 0, s: o.s != null ? o.s : 1 }).at(t, { o: 1, y: 0, x: 0, s: 1 }, o.d || 0.45, 'out3');
const fadeOut = (el, t, o = {}) => A(el).at(t, { o: 0, ...(o.y != null ? { y: o.y } : {}), ...(o.x != null ? { x: o.x } : {}) }, o.d || 0.35, 'io3');
const wipeIn = (el, t, dir = 'l', d = 0.5) => A(el).from({ cl: 0, cd: dir }).at(t, { cl: 1 }, d, 'io3');
const dropIn = (el, t, o = {}) => A(el).from({ o: 0, y: o.y != null ? o.y : -70, x: o.x || 0 }).at(t, { o: 1 }, 0.2, 'out3').at(t, { y: 0, x: 0 }, o.d || 0.5, 'back');
const popIn = (el, t, d = 0.35) => A(el).from({ o: 0, s: 0.6 }).at(t, { o: 1 }, 0.15, 'out3').at(t, { s: 1 }, d, 'back');
const drawIn = (p, t, d = 0.6) => A(p).from({ dr: 0 }).at(t, { dr: 1 }, d, 'io3');
const moveBy = (el, t, x, y, d = 0.6, e = 'io3') => A(el).at(t, { x, y }, d, e);
// 沿折线移动：pts 为绝对坐标的点列。位移按元素的基准点（pkt() 记下的中心；没有时取第一个点）算，同一个元素可以分几段走；返回到达的时刻
function travel(el, t, pts, speed = 900) {
  let tt = t;
  const [x0, y0] = el._base || pts[0];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const d = Math.max(0.12, Math.hypot(bx - ax, by - ay) / speed);
    A(el).at(tt, { x: bx - x0, y: by - y0 }, d, i === pts.length - 1 ? 'out3' : 'lin');
    tt += d;
  }
  return tt;
}

// ── 板卡：一层软件或硬件 ──
// o: { x, y, w, h, name, sub, kind: 'hw' | 'os' | 'guest' | 'mon' | 'vhw' | 'app' | 'ghost', col, sm, lit }
// lit：板上叠一层青柠色，A(el.lit) 从下往上灌满（开机、被讲到）
function board(parent, o) {
  const inner = `<b>${o.name}</b>${o.sub ? `<span>${o.sub}</span>` : ''}`;
  const e = h('div', `board k-${o.kind || 'os'}${o.col ? ' col' : ''}${o.sm ? ' sm' : ''}`, parent, inner);
  px(e, o.x, o.y, o.w, o.h || 96);
  e.dataset.name = (o.name || '').replace(/<[^>]+>/g, '');
  if (o.lit) { e.lit = h('div', 'lit', e, inner); A(e.lit).from({ cl: 0, cd: 'b' }); }
  return e;
}
const powerOn = (b, t, d = 0.5) => A(b.lit).at(t, { cl: 1 }, d, 'io3');
const powerOff = (b, t, d = 0.4) => A(b.lit).at(t, { cl: 0 }, d, 'io3');
function chip(parent, label, x, y, w, hh, cls = '') { const e = h('div', 'chip ' + cls, parent, label); px(e, x, y, w, hh); e.dataset.name = label.replace(/<[^>]+>/g, ''); return e; }
// 真硬件托板与虚拟硬件条在 devices.js（machine、vhwBar）
// 芯片在 world 里的中心（构建期量）
const centerOf = (el, rel) => { const b = box(el, rel); return [b.cx, b.cy]; };
const topOf = (el, rel) => { const b = box(el, rel); return [b.cx, b.y]; };
const bottomOf = (el, rel) => { const b = box(el, rel); return [b.cx, b.b]; };

// ── 虚拟机卡：上面一块操作系统，下面一条虚拟硬件，外面一圈框 ──
// 返回 { frame, os, vhw, chips }；frame 是外框，os、vhw 挂在 frame 里
function vmCard(parent, o) {
  const W = o.w, osH = o.osH || 96, vH = o.vH || 70, pad = 12;
  const frame = h('div', 'vmframe', parent); px(frame, o.x, o.y, W, osH + vH + pad * 3);
  frame.dataset.name = '虚拟机 ' + (o.name || '');
  const os = board(frame, { x: pad - 2, y: pad - 2, w: W - pad * 2, h: osH, name: o.name, sub: o.sub, kind: o.kind || 'guest', col: o.col, sm: o.sm, lit: o.lit });
  // 虚拟硬件：三样器件的虚线版（devices.js）。设备坐标按 world 给出（父元素在 world 原点时）
  const vb = vhwBar(frame, pad - 2, pad * 2 + osH - 2, W - pad * 2, vH, o.labels || ['vCPU', '内存', '磁盘'], { ox: o.x + 2, oy: o.y + 2 });
  return { frame, os, vhw: vb.el, vb, chips: vb.dev };
}

// ── 标签与注解 ──
function tag(parent, html, x, y, cls = '') { const e = h('div', 'tag ' + cls, parent, html); px(e, x, y); return e; }
// 术语注解：第一句是定义。terms 与字幕里星号中的词相同，几个术语共用一个注解时用 || 隔开
function gloss(parent, terms, html, x, y, w) {
  const e = h('div', 'gloss', parent, html); px(e, x, y, w);
  if (terms) e.dataset.gloss = terms;
  return e;
}
// 一块颜色亮起又慢慢退回（讲到它的那一刻）：不循环，不硬切
function flash(parent, x, y, w, hh, color, t, peak = 0.5, d = 1.0, after = null) {
  const e = h('div', 'blk', parent); px(e, x, y, w, hh); css(e, { background: color }); e.dataset.name = '亮起';
  if (after) after.parentNode.insertBefore(e, after.nextSibling);
  A(e).from({ o: 0 }).at(t, { o: peak }, 0.2).at(t + 0.25, { o: 0 }, d);
  return e;
}
// 一个数据块
function pkt(parent, x, y, s = 26) { const e = h('div', 'pkt', parent); px(e, x - s / 2, y - s / 2, s, s); e.dataset.name = '数据'; e._base = [x, y]; return e; }
function cell(parent, v, x, y, cls = '', s = 64) { const e = h('div', 'cell ' + cls, parent, String(v)); px(e, x, y, s, s); e.dataset.name = '数 ' + v; return e; }
// 一条线（world 坐标）。叠加层用 overlay(world)
const wire = (ov, d, color = 'line', o = {}) => path(ov, d, color, { arrow: false, w: o.w || 3, ...o });
const arrow = (ov, d, color = 'ac', o = {}) => path(ov, d, color, { w: o.w || 3.5, ...o });

// 停留时的镜头：不缩放，只朝一个方向极慢横移（一屏合计不超过 48 像素、每秒不超过 2 像素）
function drift(cam, t0, t1, dir = 1, x0 = 960) {
  const hold = Math.max(0.5, t1 - t0 - 0.1), dx = Math.min(40, 1.6 * hold) * dir;
  cam.track(t0, { x: x0 - dx / 2, y: VH / 2, z: 1 }, [[t0 + 0.05, { x: x0 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
  return x0 + dx / 2;
}
