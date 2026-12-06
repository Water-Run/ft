// 三维镜头自查：停留时的极慢横移是否超限（每秒 2 像素、一屏 48 像素，且不改变远近），
// 站间移动是否在两秒内走完，镜头两段有没有重叠。没有镜头轨迹的场景（固定机位）只提示。
// 用法（在本片目录里，或给出视频目录）：node tools/camcheck.js
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, startServer, openPage } = require(lib);
(async () => {
  needVideo();
  const { server, base } = await startServer();
  const { browser, page, logs } = await openPage(base, { gpu: true });
  const rows = await page.evaluate(() => window.W3.camReport());
  let bad = 0;
  for (const r of rows) {
    if (r.kind === 'none') { console.log('! ' + r.world + '：没有镜头轨迹（固定机位）'); continue; }
    const what = r.kind === 'cut' ? '硬切' : r.kind === 'drift' ? '横移' : '移动';
    const ok = r.ok && r.gap >= -1e-6;
    if (!ok) bad++;
    console.log((ok ? '✓ ' : '✗ ') + r.world + ' @' + r.t + 's  ' + what + ' ' + r.d + 's'
      + (r.kind === 'cut' ? '' : '  落点位移 ' + r.px + 'px  远近 ×' + r.scale + (r.kind === 'drift' ? '  ' + r.perSec + 'px/s' : ''))
      + (r.gap < -1e-6 ? '  与上一段重叠' : ''));
  }
  if (logs.length) console.log('页面日志：\n  ' + [...new Set(logs)].slice(0, 20).join('\n  '));
  await browser.close(); server.close();
  console.log(bad ? '✗ ' + bad + ' 段镜头不合规' : '✓ 镜头轨迹全部合规');
  process.exit(bad ? 1 : 0);
})();
