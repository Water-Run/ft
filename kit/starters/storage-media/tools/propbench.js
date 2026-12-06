// 道具检视台截图：把道具库里的一件（或全部）实物摆到标本台上拍一张，检查形体、质感与部件名。
// 用法（在本片目录里，或给出视频目录）：node tools/propbench.js <名字|all> [--cam x,y,z] [--look x,y,z] [--fov 30]
//   [--rot x,y,z（度）] [--spin 圈/秒] [--explode 距离] [--lab 0] [--t 秒] [--scale 0.5] [--name 后缀]
// 截图存到 shots/bench_<名字>[_后缀].png，同时打印道具库里的名字与部件名。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, VIDEO, LANGS, startServer, openPage, arg, positional, dirs, mkdirp, rel } = require(lib);
(async () => {
  needVideo();
  const name = positional(['cam', 'look', 'fov', 'rot', 'spin', 'explode', 'lab', 't', 'scale', 'name']).filter((a) => a !== VIDEO)[0] || 'all';
  const q = new URLSearchParams({ prop: name });
  for (const k of ['cam', 'look', 'fov', 'rot', 'spin', 'explode', 'lab']) { const v = arg(k); if (v != null) q.set(k, v); }
  const t = +arg('t', 2);
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { url: '/bench.html?' + q.toString(), scale: +arg('scale', 1), gpu: true });
  const info = await page.evaluate(() => window.W3.props.report());
  await page.evaluate((x) => window.seek(x), t);
  const png = path.join(mkdirp(dirs(LANGS()[0]).shots), 'bench_' + name.replace(/,/g, '-') + (arg('name') ? '_' + arg('name') : '') + '.png');
  await page.screenshot({ path: png });
  console.log('■ ' + rel(png));
  for (const p of info) console.log('  ' + p.name + (p.label ? '（' + p.label + '）' : '') + (p.note ? '  ' + p.note : '') + (p.parts.length ? '\n      部件：' + p.parts.join('、') : ''));
  if (logs.length) console.log('页面日志：\n  ' + [...new Set(logs)].slice(0, 30).join('\n  '));
  await browser.close(); server.close();
})();
