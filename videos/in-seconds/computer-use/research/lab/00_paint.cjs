// 先 --inspect 取得半宽、半高的截图，看图选位置。实跑按拖动路径发鼠标事件，存下页面收到的每个动作。
const {openPage,fs,path} = require('../../../../../kit/tools/lib');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const out = path.resolve(__dirname,'../../out/lab');
async function run() {
  fs.mkdirSync(out,{recursive:true});
  const url = pathToFileURL(path.join(__dirname,'paint.html')).href;
  const {browser,page,logs} = await openPage(url, {url:'#sea', width:1600,height:1000,ready:false});
  try {
    await page.evaluate(async () => {
      await window.ready;
      await document.fonts.ready;
      window.trace = [];
      window.undoTrace = [];
      for (const event of ['mousedown','mouseup','click']) {
        document.getElementById('undo').addEventListener(event, e => undoTrace.push({
          event, x:e.clientX, y:e.clientY, button:e.button, target:e.currentTarget.id
        }));
      }
      for (const event of ['mousedown','mousemove','mouseup']) {
        canvas.addEventListener(event, e => trace.push({
          event, x:e.clientX, y:e.clientY, buttons:e.buttons, local:point(e)
        }));
      }
    });
    const session = await page.createCDPSession();
    const {width,height,deviceScaleFactor} = page.viewport();
    const scale = 0.5;
    const shot = async name => {
      const {data} = await session.send('Page.captureScreenshot', {
        format:'png',clip:{x:0,y:0,width,height,scale}
      });
      const buf = Buffer.from(data,'base64');
      fs.writeFileSync(path.join(out,name+'.png'),buf);
      return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
    };
    const screen = await shot('board');
    if (process.argv.includes('--inspect')) return;
    const drag = require('./wing.json');
    const points = drag.map(([x,y])=>[x*width/screen[0],y*height/screen[1]]);
    // 对照组省略缩放换算。撤销后验证回复到相同的初态，再做正向实验。
    await page.mouse.move(...drag[0]);
    await page.mouse.down();
    for (const point of drag.slice(1)) await page.mouse.move(...point, {steps:3});
    await page.mouse.up();
    await shot('unscaled');
    const unscaled = await page.evaluate(() => trace.splice(0));
    // 从 unscaled.png 上选撤销按钮内部的一点。和拖动一样按截图比例换算。
    const undoAt = [672,443];
    const point = undoAt.map((v,i)=>v*[width,height][i]/screen[i]);
    await page.mouse.click(...point);
    const clicked = await page.evaluate(() => undoTrace);
    assert.deepEqual(clicked, ['mousedown','mouseup','click'].map(event=>({
      event, x:point[0], y:point[1], button:0, target:'undo'
    })));
    await shot('restored');
    const same = (a,b) => fs.readFileSync(path.join(out,a+'.png')).equals(fs.readFileSync(path.join(out,b+'.png')));
    const undo = {undoAt, point, clicked, changed:!same('unscaled','restored'), restored:same('restored','board')};
    assert.ok(undo.changed && undo.restored);
    await page.mouse.move(...points[0]);
    await page.mouse.down();
    for (const [i,pt] of points.slice(1).entries()) {
      await page.mouse.move(...pt, {steps:3});
      await shot('edge'+(i+1));
    }
    await page.mouse.up();
    await shot('filled');
    const {events,offset} = await page.evaluate(() => ({
      events:trace, offset:[canvas.offsetLeft,canvas.offsetTop]
    }));
    assert.deepEqual(events.filter(e=>e.event!=='mousemove').map(e=>e.event),['mousedown','mouseup']);
    assert.equal(events.filter(e=>e.buttons && e.event==='mousemove').length,12);
    assert.deepEqual(events.at(-1).local, events[0].local);
    assert.deepEqual(logs,[]);
    await (await page.$('canvas')).screenshot({path:path.join(out,'finished.png')});
    const env = {node:process.version, chrome:await browser.version(),
      puppeteer:require('puppeteer-core/package.json').version,width,height,deviceScaleFactor};
    process.stdout.write(JSON.stringify({env,screen,offset,drag,points,events,unscaled,undo},null,2)+'\n');
  } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
