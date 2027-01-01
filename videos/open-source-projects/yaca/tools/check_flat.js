// 逐时刻检查平面页板：元素出画、压到字幕条、文字溢出所在的块、文字被别的东西盖住。
// 用法：node tools/check_flat.js <视频> [--step 0.5] [--jobs 8] [--from 秒] [--to 秒]
// 转场期间不查；整屏的背景不算出画；窗口里面的字只查溢出，不查遮挡（讲解时常要盖住一部分）
const path = require('path');
const { needVideo, LANGS, layout, startServer, openPage, arg } = require(path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js'));
const PROBE = () => {
  const i = BDS.findIndex((b) => b.on === 1 && b === BDS.filter((q) => q.on === 1).pop()), b = BDS[i], t = window.__t; if (!b || t < b.t0 + b.d + 0.02) return [];
  const out = [], [X0, Y0, X1, Y1] = SAFE, seen = (e) => { let o = 1; for (let q = e; q && q !== document.body; q = q.parentElement) { const s = getComputedStyle(q); if (s.visibility === 'hidden' || s.display === 'none') return 0; o *= +s.opacity; } return o; };
  const name = (e) => (e.className && e.className.baseVal == null ? '.' + String(e.className).trim().split(/\s+/).slice(0, 2).join('.') : e.tagName) + ' “' + e.textContent.trim().slice(0, 18) + '”';
  for (const e of b.el.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName !== 'svg') continue; if (e.matches('.ov,.ms,.ghost,.veil,i.ct')) continue; const text = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()); if (!text && !e.matches('.crd,.tag,.pic,.wn,.kc,canvas,.lay,.mdl')) continue; if (seen(e) < 0.5) continue;
    let r; if (text) { const g = document.createRange(), rs = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => { g.selectNodeContents(n); return g.getBoundingClientRect(); }); r = { left: Math.min(...rs.map((q) => q.left)), top: Math.min(...rs.map((q) => q.top)), right: Math.max(...rs.map((q) => q.right)), bottom: Math.max(...rs.map((q) => q.bottom)) }; } else r = e.getBoundingClientRect(); const w = r.right - r.left, h = r.bottom - r.top; if (w < 2 || h < 2 || w > 1850) continue; const k = innerWidth / 1920, R = [r.left / k, r.top / k, r.right / k, r.bottom / k];
    let clip = null; for (let q = e.parentElement; q && q !== b.el; q = q.parentElement) if (getComputedStyle(q).overflow === 'hidden') { clip = q; break; } if (clip) { const c = clip.getBoundingClientRect(); if (r.left < c.left - 2 || r.right > c.right + 2) { if (text && !e.closest('.cdx,.ntp,.gut')) out.push('裁切 ' + name(e)); } continue; }
    if (R[0] < X0 - 3 || R[1] < Y0 - 6 || R[2] > X1 + 3 || R[3] > Y1 + 3) out.push(`出画 ${name(e)} [${R.map((v) => Math.round(v)).join(',')}]`);
    if (text) { const box = e.closest('.crd,.tag,.lay,.mdl,.pipe,.cv,.fgh,.bt,.cb,.tb1,.sd,.fea,.ob b'); if (box && box !== b.el) { const c = box.getBoundingClientRect(); if (r.right > c.right + 2 * k || r.left < c.left - 2 * k || r.bottom > c.bottom + 4 * k || r.top < c.top - 4 * k) { const lf = e.closest('.up'); if (!lf || box.closest('.up')) out.push(`溢出 ${name(e)} ← ${name(box).slice(0, 24)}`); } }
      if (!e.closest('.wn')) for (const f of [0.08, 0.5, 0.92]) { const x = r.left + w * f, y = r.top + h / 2, top = document.elementFromPoint(x, y); if (top && !e.contains(top) && !top.contains(e) && !top.matches('.ov,.ms') && !top.closest('svg.ov')) { out.push(`被盖 ${name(e)} ← ${name(top)}`); break; } } }
  }
  return [...new Set(out)];
};
(async () => {
  needVideo(); const lang = LANGS()[0], { L } = layout(lang), step = +arg('step', 0.5), jobs = +arg('jobs', 8), a = +arg('from', 0.5), z = +arg('to', L.total - 0.3), T = [], { server, base } = await startServer(); for (let t = a; t < z; t += step) T.push(+t.toFixed(2)); const hit = new Map(); let k = 0;
  await Promise.all(Array.from({ length: jobs }, async () => { const { page, browser } = await openPage(base, { lang, scale: 1, gpu: true, url: `/index.html?lang=${lang}&n=1` }); await page.addStyleTag({ content: '*{pointer-events:auto!important} .ov,.ms,.orb,#hud,#hud *,#notes,#lines,.veil,.ghost{pointer-events:none!important}' }); while (k < T.length) { const t = T[k++]; await page.evaluate((x) => { window.__t = x; return window.seek(x); }, t); for (const q of await page.evaluate(PROBE)) { const key = q.replace(/\[.*\]/, ''), v = hit.get(key) || { t: [], q }; v.t.push(t); hit.set(key, v); } } await browser.close(); }));
  server.close(); const cue = (t) => { let n = ''; for (const id of L.order) if (L.cues[id].start <= t) n = id; return n; }; const R = [...hit.values()].sort((p, q) => Math.min(...p.t) - Math.min(...q.t)); for (const v of R) { v.t.sort((p, q) => p - q); console.log(`${v.t[0].toFixed(1)}–${v.t[v.t.length - 1].toFixed(1)} ×${v.t.length} ${cue(v.t[0])}  ${v.q}`); } console.log(`查了 ${T.length} 个时刻，${R.length} 类问题`);
})();
