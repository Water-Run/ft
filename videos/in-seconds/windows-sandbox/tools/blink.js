// 本片自查：找「一闪而过」的元素。每 0.1 秒取一帧，记下每个窗口、卡片、提示、图标、按键与文字连续可见的时段，
// 列出出现后不到 1.2 秒就消失的（光标与常驻层的秒数除外）。
// 用法：node videos/in-seconds/windows-sandbox/tools/blink.js [--min 1.2]
process.argv.splice(2, 0, require('node:path').join(__dirname, '..'));
const { startServer, openPage, layout, arg } = require('../../../../kit/tools/lib');
(async () => {
  const { L } = layout('zh');
  const MIN = +arg('min', 1.2), STEP = 0.1;
  const { server, base } = await startServer();
  const { browser, page } = await openPage(base, { lang: 'zh' });
  const open = new Map(), spans = [];
  for (let i = 0; i * STEP < L.total; i++) {
    const t = +(i * STEP).toFixed(2);
    await page.evaluate((x) => window.seek(x), t);
    const vis = await page.evaluate(() => {
      window.__bid = window.__bid || 0;
      const op = (e) => { let o = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden') return 0; o *= +c.opacity; } return o; };
      const pick = [...document.querySelectorAll('#scenes .win, #scenes .sbx, #scenes .card, #scenes .note, #scenes .tip, #scenes .dico, #scenes .keys, #scenes .term, #scenes [data-name]')]
        .filter((e) => !e.closest('.cursor') && e.dataset.name !== '光标' && e.dataset.name !== '壁纸' && e.dataset.name !== '云母底');
      const out = [];
      for (const e of pick) {
        const r = e.getBoundingClientRect();
        if (r.width < 8 || r.height < 8 || r.right < 0 || r.left > 1920 || r.bottom < 0 || r.top > 968) continue;
        if (op(e) < 0.6) continue;
        if (!e.__bid) e.__bid = ++window.__bid;
        out.push([e.__bid, (e.dataset.name || e.textContent || e.className).trim().replace(/\s+/g, ' ').slice(0, 30)]);
      }
      return out;
    });
    const now = new Set();
    for (const [id, name] of vis) { now.add(id); if (!open.has(id)) open.set(id, { name, t0: t }); }
    for (const [id, o] of open) if (!now.has(id)) { spans.push({ ...o, t1: t }); open.delete(id); }
  }
  for (const o of open.values()) spans.push({ ...o, t1: L.total });
  const short = spans.filter((s) => s.t1 - s.t0 < MIN - 1e-6).sort((a, b) => a.t0 - b.t0);
  for (const s of short) console.log(`${s.t0.toFixed(1)}–${s.t1.toFixed(1)}s  ${(s.t1 - s.t0).toFixed(1)}s  ${s.name}`);
  console.log(`共 ${short.length} 处可见不到 ${MIN} 秒`);
  await browser.close(); server.close();
})();
