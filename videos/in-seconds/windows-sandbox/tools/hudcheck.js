// 本片自查：常驻层（左上秒数、顶部分段标签、右上沙盒状态）有没有压住场景里的窗口、卡片、提示与桌面图标。
// overlap.js 不查常驻层，这里补上。每 0.5 秒取一帧，列出相交持续 0.5 秒以上的组合。
// 用法：node videos/in-seconds/windows-sandbox/tools/hudcheck.js
process.argv.splice(2, 0, require('node:path').join(__dirname, '..'));
const { startServer, openPage, layout } = require('../../../../kit/tools/lib');
(async () => {
  const { L } = layout('zh');
  const { server, base } = await startServer();
  const { browser, page } = await openPage(base, { lang: 'zh' });
  const hits = new Map();
  for (let t = 0; t < L.total; t += 0.5) {
    await page.evaluate((x) => window.seek(x), t);
    const r = await page.evaluate(() => {
      const vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity < 0.05) return false; } return true; };
      const R = (e) => e.getBoundingClientRect();
      const hud = [...document.querySelectorAll('.hud-l, .tabs, .hud-r')].filter(vis).map((e) => ({ n: e.className, b: R(e) }));
      const things = [...document.querySelectorAll('#scenes .win, #scenes .sbx, #scenes .note, #scenes .card, #scenes .tip, #scenes .dico, #scenes .term, #scenes [data-name]')]
        .filter((e) => vis(e) && !e.closest('.wall') && e.dataset.name !== '壁纸' && e.dataset.name !== '云母底').map((e) => ({ n: e.dataset.name || e.className, b: R(e) }));
      const out = [];
      for (const hh of hud) for (const x of things) {
        const a = hh.b, b = x.b, w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 4 && h > 4 && b.width < 1900) out.push(hh.n + ' × ' + x.n);
      }
      return [...new Set(out)];
    });
    for (const k of r) { const v = hits.get(k) || []; v.push(t); hits.set(k, v); }
  }
  for (const [k, ts] of hits) if (ts.length >= 2) console.log(`${ts[0].toFixed(1)}–${(ts[ts.length - 1] + 0.5).toFixed(1)}s  ${k}`);
  console.log('共', [...hits.values()].filter((v) => v.length >= 2).length, '组');
  await browser.close(); server.close();
})();
