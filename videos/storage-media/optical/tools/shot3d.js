// 三维画面的截图：与 look.js 同样的取帧方式，但打开页面时启用显卡（WebGL 需要；look.js 不带显卡参数）。
// 用法（在本片目录里，或给出视频目录）：node tools/shot3d.js <时刻…> [--scale 0.5] [--name 名字]
//   时刻的写法与 look.js 相同：12.5、a3、a3:0.5、a3+1.2。截图存到 shots/<名字>_<时刻>.png（--scale 0.5 存半尺寸）。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, LANGS, layout, parseTimes, without, startServer, openPage, arg, dirs, mkdirp, rel } = require(lib);
(async () => {
  needVideo();
  const lang = LANGS()[0], { L } = layout(lang), scale = +arg('scale', 1), name = arg('name', '3d');
  const times = parseTimes(L, without(['scale', 'name', 'lang'], []));
  if (!times.length) { console.log('用法：node tools/shot3d.js <时刻…> [--scale 0.5] [--name 名字]'); process.exit(1); }
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { lang, scale, gpu: true });
  const shots = mkdirp(dirs(lang).shots);
  for (const { t, label } of times) {
    await page.evaluate((x) => window.seek(x), t);
    const png = path.join(shots, name + '_' + t.toFixed(2).padStart(7, '0') + '.png');
    await page.screenshot({ path: png });
    console.log('■ t=' + t.toFixed(2) + 's ' + (label || '') + '  ' + rel(png));
  }
  if (logs.length) console.log('页面日志：\n  ' + [...new Set(logs)].slice(0, 30).join('\n  '));
  await browser.close(); server.close();
})();
