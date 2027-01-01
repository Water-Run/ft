// 三维画面的截图与总览：启用显卡打开页面取帧，几扇窗口并行，最后拼成一张 shots/sheet.jpg。
// 用法：node tools/shot3d.js <视频> <时刻…> [--scale 0.5] [--cols 4] [--jobs 3] [--n 子样数] [--page 页面]
// 时刻的写法与 look.js 相同：12.5、a3、a3:0.5、a3+1.2、--scene what 3、--every 4
const path = require('path'), { spawnSync } = require('child_process');
const { needVideo, LANGS, layout, parseTimes, without, startServer, openPage, arg, dirs, mkdirp, FFMPEG } = require(path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js'));
(async () => {
  needVideo(); const lang = LANGS()[0], { L } = layout(lang), scale = +arg('scale', 0.5), cols = +arg('cols', 4), jobs = +arg('jobs', 3), pg = arg('page', 'index.html'), n = +arg('n', 12);
  const times = parseTimes(L, without(['scale', 'cols', 'jobs', 'page', 'n', 'lang'], [])), { server, base } = await startServer(), shots = mkdirp(dirs(lang).shots), logs_ = new Set(), pages = [];
  for (let i = 0; i < Math.min(jobs, times.length); i++) pages.push(await openPage(base, { lang, scale, gpu: true, url: `/${pg}?lang=${lang}&n=${n}` }));
  let k = 0; await Promise.all(pages.map(async ({ page }) => { while (k < times.length) { const i = k++; await page.evaluate((x) => window.seek(x), times[i].t); await page.screenshot({ path: path.join(shots, 'f' + String(i).padStart(3, '0') + '.png') }); } }));
  times.forEach(({ t, label }, i) => console.log(i, t.toFixed(2), label)); for (const { browser, logs } of pages) { logs.forEach((l) => logs_.add(l)); await browser.close(); } server.close(); if (logs_.size) console.log('页面日志：\n  ' + [...logs_].slice(0, 30).join('\n  '));
  const w = Math.round(1920 * scale); spawnSync(FFMPEG(), ['-v', 'error', '-y', '-i', path.join(shots, 'f%03d.png'), '-vf', `scale=${w}:-1,tile=${Math.min(cols, times.length)}x${Math.ceil(times.length / cols)}:padding=6`, '-frames:v', '1', '-q:v', '3', path.join(shots, 'sheet.jpg')], { stdio: 'inherit' });
})();
