// 在正片页面的若干时刻求值一段 JavaScript，打印结果（调试画面状态用）。
// 用法（在本片目录里，或给出视频目录）：node tools/pageeval.js "<表达式>" <时刻…>
//   表达式在页面里求值，返回值按 JSON 打印。时刻写法同 shot3d.js：12.5、a3、a3:0.5、a3+1.2。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, LANGS, layout, parseTimes, startServer, openPage, positional } = require(lib);
(async () => {
  const video = needVideo();
  const lang = LANGS()[0], { L } = layout(lang);
  const args = positional([]).filter((a) => a !== video), expr = args[0], times = parseTimes(L, args.slice(1));
  if (!expr || !times.length) { console.log('用法：node tools/pageeval.js "<表达式>" <时刻…>'); process.exit(1); }
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { lang, gpu: true });
  for (const { t, label } of times) {
    await page.evaluate((x) => window.seek(x), t);
    const r = await page.evaluate((code) => { const v = (0, eval)(code); return typeof v === 'function' ? v() : v; }, expr);
    console.log('■ t=' + t.toFixed(2) + 's ' + (label || '') + '  ' + JSON.stringify(r));
  }
  if (logs.length) console.log('页面日志：\n  ' + [...new Set(logs)].slice(0, 30).join('\n  '));
  await browser.close(); server.close();
})();
