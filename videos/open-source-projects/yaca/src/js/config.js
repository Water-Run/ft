// 本片的引擎配置：预载字体、常驻的桌面（任务栏与标志）、章节卡、场景的显隐。
// 换章的方式：上一章的窗口全部关掉，露出空桌面；任务栏上的标志升到画面中央，卫星绕一圈，章题显出来；讲完标志落回任务栏，新窗口打开。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#10202e', accent: '#ffc233', white: '#ffffff', dim: '#a9c4da' };
// 标志：行星与卫星（yaca 仓库 logo.svg 的几何）。返回 svg 元素与 pose({ a: 卫星绕行角度, look: 瞳孔朝向弧度, lid: 行星眨眼 0–1, wink: 卫星眨眼 0–1 })
function logoMark(parent, size, o = {}) {
  const ink = o.ink || '#ffffff', eye = o.eye || '#1f4e79', s = svg('svg', { viewBox: '-24 -24 304 304', width: size, height: size }, parent);
  svg('circle', { cx: 128, cy: 128, r: 120, fill: 'none', stroke: o.line || ink, 'stroke-opacity': o.line ? 1 : 0.6, 'stroke-width': o.lineW || 4, 'stroke-dasharray': '9 7.04' }, s);
  svg('circle', { cx: 128, cy: 128, r: 88, fill: ink }, s);
  const e1 = svg('g', {}, s); svg('circle', { cx: 164.8, cy: 91.2, r: 28, fill: eye }, e1); const p1 = svg('circle', { r: 12, fill: ink }, e1);
  svg('ellipse', { cx: 172, cy: 155, rx: 12, ry: 7.2, fill: eye }, s);
  const sat = svg('g', {}, s); svg('circle', { cx: 212.85, cy: 43.15, r: 28, fill: ink, stroke: eye, 'stroke-width': 5 }, sat);
  const e2 = svg('g', {}, sat); svg('circle', { cx: 205, cy: 40.5, r: 10, fill: eye }, e2); svg('circle', { cx: 201.5, cy: 44, r: 4.6, fill: ink }, e2);
  svg('ellipse', { cx: 209, cy: 58, rx: 5.2, ry: 3.1, fill: eye }, sat);
  const pose = ({ a = 0, look = -0.78, lid = 0, wink = 0 } = {}) => {
    p1.setAttribute('cx', (164.8 + 13 * Math.cos(look)).toFixed(2)); p1.setAttribute('cy', (91.2 + 13 * Math.sin(look)).toFixed(2));
    e1.setAttribute('transform', `translate(0 ${(91.2 * lid * 0.92).toFixed(2)}) scale(1 ${(1 - lid * 0.92).toFixed(3)})`);
    e2.setAttribute('transform', `translate(0 ${(40.5 * wink * 0.92).toFixed(2)}) scale(1 ${(1 - wink * 0.92).toFixed(3)})`);
    sat.setAttribute('transform', `rotate(${a.toFixed(2)} 128 128)`);
  };
  pose(); return { el: s, pose };
}
const blinkAt = (t, t0) => { const k = Math.abs(t - t0) / 0.09; return k < 1 ? 1 - k : 0; };
window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['900 20px "Sans SC"', '字A'], ['500 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['900 20px "Inter"', 'Aa0'], ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0']],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');
    h('div', 'taskbar', hud);
    const orb = h('div', 'orb', hud), m = logoMark(orb, 304), cards = [];
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const t0 = s.start, t1 = s.start + s.lead - 0.5, card = h('div', 'chapter', hud, `<div class="no">${s.chap[0]}</div><div class="ti${s.chap[1].length > 16 ? ' long' : ''}">${s.chap[1]}</div>`);
      tl.fromTo(card, { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power3.out', immediateRender: true }, t0 + 0.2);
      tl.to(card, { autoAlpha: 0, x: -40, duration: 0.3, ease: 'power2.in' }, t1);
      sfx('whoosh', t0 + 0.05, { g: 0.6 }); sfx('chime', t0 + 0.45, { g: 0.35 });
      cards.push([t0 + 0.02, t1]);
    }
    // 标志的位置、大小、绕行、眨眼都由 t 算出。停在任务栏时缩到 0.2 倍；升到章节卡时 1 倍
    F((t) => {
      let k = 0, a = 0, c0 = null;
      for (const [p, q] of cards) if (t >= p && t < q + 0.5) { k = t < q ? ease.io3(clamp((t - p) / 0.5)) : 1 - ease.io3(clamp((t - q) / 0.5)); a = 360 * ease.io3(clamp((t - p - 0.1) / (q - p + 0.1))); c0 = q; }
      const x = lerp(22, 330, k), y = lerp(994, 330, k), z = lerp(0.2, 1, k);
      orb.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${z.toFixed(4)})`;
      const beat = t % 7.3, lid = Math.max(blinkAt(beat, 3.1), c0 ? blinkAt(t, c0 - 0.5) : 0), wink = blinkAt(beat, 3.45);
      m.pose({ a, look: -0.78 + 1.1 * Math.sin(t * 0.37) * (1 - k), lid, wink });
    });
  },
  after() {
    // 场景之间不淡变：各章在自己的结尾把窗口关干净，切换那一刻桌面是空的
    L.scenes.forEach((s, i) => { const r = document.getElementById('sc-' + s.id), nx = L.scenes[i + 1]; F((t) => { r.style.display = (i === 0 || t >= s.start) && (!nx || t < nx.start) ? '' : 'none'; }); });
  },
};
// ── 桌面上的部件 ──
const put = (parent, cls, x, y, html) => { const e = px(h('div', 'abs ' + cls, parent, html), x, y); if (/^(usb|pc|pin)/.test(cls)) e.dataset.name = cls; return e; };
// 图标：img 路径或 null（用标志），名字写在下面，像桌面图标那样
function deskIcon(parent, x, y, src, name, size = 104) {
  const e = put(parent, 'dicon', x, y); css(e, { width: size + 84 + 'px' });
  const b = h('div', 'pic', e); css(b, { width: size + 'px', height: size + 'px' });
  if (src === 'yaca') { b.classList.add('exe'); const m = logoMark(b, size, { ink: '#000080', eye: '#ffffff', line: '#808080', lineW: 5 }); e.mark = m; }
  else if (src === 'dir') b.innerHTML = `<svg viewBox="0 0 104 104" width="${size}" height="${size}"><path d="M6 22h34l9 10h49v58H6z" fill="#d79b1e"/><path d="M6 40h92v50H6z" fill="#ffc233"/></svg>`;
  else if (src === 'txt') b.innerHTML = `<svg viewBox="0 0 104 104" width="${size}" height="${size}"><path d="M20 6h46l20 20v72H20z" fill="#fff"/><path d="M66 6v20h20z" fill="#a9c4da"/><path d="M32 44h42M32 58h42M32 72h28" stroke="#1f4e79" stroke-width="5"/></svg>`;
  else { const i = h('img', '', b); i.src = src; i.width = i.height = size; (window.PENDING = window.PENDING || []).push(i.decode().catch(() => 0)); }
  h('div', 'nm', e, name);
  return e;
}
const popIn = (e, t, o = {}) => tl.fromTo(e, { autoAlpha: 0, scale: o.s || 0.7, y: o.y || 0 }, { autoAlpha: 1, scale: 1, y: 0, duration: o.d || 0.3, ease: 'power3.out', immediateRender: true }, t);
const fadeOut = (e, t, d = 0.25) => tl.to(e, { autoAlpha: 0, duration: d, ease: 'power1.in' }, t);
// 贴在窗口上的说明牌：深底白字
function tag(parent, x, y, html, t0, t1, o = {}) {
  const e = put(parent, 'tag ' + (o.cls || ''), x, y, html);
  tl.fromTo(e, { autoAlpha: 0, x: o.dx != null ? o.dx : -24 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power3.out', immediateRender: true }, t0);
  if (t1) fadeOut(e, t1, 0.22);
  return e;
}
