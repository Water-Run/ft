// 用仓库的字体服务器拍六帧。校对期不启动场景或预览渲染。
const path = require('node:path'), fs = require('node:fs');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const { startServer, openPage } = require('../../../../kit/tools/lib');
const out = path.join(root, 'out', 'audition');
const frames = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3'];

async function capture() {
  fs.mkdirSync(out, {recursive: true});
  const {base, server} = await startServer();
  let browser;
  try {
    const session = await openPage(base, {ready: false, url: '/index.html?frame=A1'});
    browser = session.browser;
    for (const id of frames) {
      const {page, logs} = session;
      if (id !== 'A1') await page.goto(base+'/index.html?frame='+id);
      const problems = await page.evaluate(async () => {
        await document.fonts.ready;
        const warnings = [];
        const nodes = [...document.querySelectorAll('#key text')];
        if (nodes.length < 6 || [...document.fonts].filter(f => f.status === 'loaded').length < 2)
          warnings.push('缺文字或字体');
        const labels = nodes.map(n => ({label: n.textContent, r:n.getBoundingClientRect()}));
        labels.forEach(({label,r},i)=>{
          if (r.left < 60 || r.right > 1860 || r.top < 0 || r.bottom > 1080 ||
              (r.top < 967 && r.bottom > 944)) warnings.push([label,r.x,r.y,r.right,r.bottom]);
          for (const {label:b,r:s} of labels.slice(i+1)) {
            if (Math.min(r.right,s.right)-Math.max(r.left,s.left)>2 &&
                Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)>4) warnings.push([label,b]);
          }
        });
        return warnings;
      });
      await page.screenshot({path:path.join(out,id+'.png')});
      console.log(id, JSON.stringify([...problems,...logs]));
      if (problems.length || logs.length) process.exitCode=1;
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}
capture().catch(e=>{ console.error(e); process.exitCode=1; });
