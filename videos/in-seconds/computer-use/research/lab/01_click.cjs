// 在单独的无头浏览器中重放看图给出的两个位置。无网络、无帐号、无外部写入。
const {openPage, fs, path} = require('../../../../../kit/tools/lib');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const out = path.resolve(__dirname, '../../out/lab');
const url = pathToFileURL(path.join(__dirname, 'gallery.html')).href;
async function run() {
  fs.mkdirSync(out, {recursive:true});
  const {browser,page,logs} = await openPage(url, {url:'#art',width:800,height:450,ready:false});
  try {
    const reset = async () => {
      await page.reload();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await document.images[0].decode();
        window.hits = [];
        for (const event of ['mousedown','mouseup','click']) {
          document.addEventListener(event, e => {
            hits.push([event,e.clientX,e.clientY,e.target.closest('button') ? 'button' : e.target.localName]);
          }, true);
        }
      });
    };
    const capture = async name => {
      await page.screenshot({path:path.join(out,name+'.png')});
      return page.evaluate(() => ({
        label:document.querySelector('button').textContent.trim(),
        pressed:document.querySelector('button').getAttribute('aria-pressed') === 'true',
        events:hits.splice(0),
      }));
    };
    const reveal = () => page.evaluate(() => {document.querySelector('p').hidden = false;});
    await reset();
    const initial = await capture('initial');
    await reveal();
    const shifted = await capture('shifted');
    if (process.argv.includes('--inspect')) return;
    const actions = require('./positions.json');
    const click = async (xy,name) => {
      await page.mouse.click(...xy);
      const record = await capture(name);
      assert.deepEqual(record.events.map(e => e[0]), ['mousedown','mouseup','click']);
      assert.ok(record.events.every(e => xy[0] === e[1] && xy[1] === e[2]));
      return record;
    };
    const miss = await click(actions.first, 'miss');
    const retry = await click(actions.updated, 'retry');
    const undo = await click(actions.updated, 'undo');
    await reset();
    const hit = await click(actions.first, 'hit');
    assert.deepEqual([initial,shifted,miss,retry,undo,hit].map(s=>s.pressed), [false,false,false,true,false,true]);
    assert.deepEqual(logs,[]);
    const {width,height,deviceScaleFactor} = page.viewport();
    const env = {node:process.version, chrome:await browser.version(),
      puppeteer:require('puppeteer-core/package.json').version, width,height,deviceScaleFactor};
    const log = {env,actions,initial,hit,shifted,miss,retry,undo};
    process.stdout.write(JSON.stringify(log,null,2)+'\n');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
