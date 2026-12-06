// 视觉方向样张：按某个方向摆一帧成片的样子（实物、真实照片、标题、标签、字幕、常驻元素）并截图，供策划者比较三个方向。
// 用法（在本片目录里，或给出视频目录）：node tools/lookframe.js <a|b|c> [--hero 道具名] [--tilt 度] [--photo 相对 index.html 的路径]
//   [--kick …] [--title …] [--sub …] [--cap 字幕，*词* 强调] [--photoCap …] [--credit 照片署名] [--label …] [--chap 场景号] [--scale 0.5] [--name 后缀]
// 截图存到 shots/look_<方向>[_后缀].png。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, VIDEO, LANGS, layout, startServer, openPage, arg, positional, dirs, mkdirp, rel, fs } = require(lib);
(async () => {
  needVideo();
  const look = positional(['hero', 'tilt', 'photo', 'kick', 'title', 'sub', 'cap', 'photo-cap', 'credit', 'label', 'chap', 'scale', 'name']).filter((a) => a !== VIDEO)[0] || 'a';
  if (!['a', 'b', 'c'].includes(look)) { console.error('方向只能是 a、b 或 c'); process.exit(1); }
  const q = new URLSearchParams({ frame: look });
  for (const k of ['hero', 'tilt', 'photo', 'kick', 'title', 'sub', 'cap', 'photoCap', 'credit', 'label', 'chap']) { const v = arg(k); if (v != null) q.set(k, v); }
  const sc = arg('chap') && layout(LANGS()[0]).L.scenes.find((s) => s.id === arg('chap'));
  if (sc && sc.chap) { q.set('chapNo', sc.chap[0]); q.set('chapTitle', sc.chap[1]); }
  else if (arg('chap')) console.error('文案稿里没有这一场，或它没有章节：' + arg('chap'));
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { url: '/bench.html?' + q.toString(), scale: +arg('scale', 1), gpu: true });
  await page.evaluate((x) => window.seek(x), 2);
  const png = path.join(mkdirp(dirs(LANGS()[0]).shots), 'look_' + look + (arg('name') ? '_' + arg('name') : '') + '.png');
  await page.screenshot({ path: png });
  const info = await page.evaluate(() => Object.values(window.W3.looks).map((k) => ({ id: k.id, label: k.label, note: k.note })));
  const mf = path.join(dirs(LANGS()[0]).shots, 'look.json');
  let old = {}; try { old = JSON.parse(fs.readFileSync(mf, 'utf8')); } catch (e) { /* 第一次拍 */ }
  const looks = (old.looks || []).filter((k) => k.id !== look).concat(info.filter((k) => k.id === look).map((k) => ({ ...k, file: path.basename(png) }))).sort((x, y) => (x.id < y.id ? -1 : 1));
  fs.writeFileSync(mf, JSON.stringify({ looks }, null, 1));
  console.log('■ ' + rel(png));
  if (logs.length) console.log('页面日志：\n  ' + [...new Set(logs)].slice(0, 30).join('\n  '));
  await browser.close(); server.close();
})();
