// 对已生成的本机审片页做独立检查。不会写入校对状态、系统剪贴板或发出消息。
const {pathToFileURL}=require('node:url');
const {openPage,fs,path}=require('../../../../kit/tools/lib');
const {snapshot}=require('../../../../kit/tools/script-review');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const out=path.join(root,'out/audition');
const url=pathToFileURL(path.join(out,'index.html')).href;
const check=snapshot(root,require('../project.json'),'zh');
const {BOARD,GALLERY}=require('../src/js/data');
const script=check.content.scenes.flatMap(s=>s.cues).filter(c=>!c.silent);
function checkNumbers(){
  const sentence=id=>script.find(x=>x.id===id).text;
  const nums=id=>sentence(id).match(/\d+/g).map(Number);
  assert.deepEqual(nums('a2'),BOARD.drag[0]);
  assert.deepEqual(nums('a7'),[BOARD.factor[0]]);
  assert.deepEqual(nums('b5'),[BOARD.moveCount]);
  assert.deepEqual(nums('d1'),[BOARD.unscaled.filter(e=>e.buttons&&e.event==='mousemove').length]);
  assert.deepEqual(BOARD.undo.point,BOARD.undo.undoAt.map((v,i)=>v*BOARD.factor[i]));
  assert.deepEqual(BOARD.undo.clicked.map(e=>e.event),['mousedown','mouseup','click']);
  assert.ok(BOARD.undo.restored&&BOARD.undo.changed);
  assert.equal(BOARD.drag.length,BOARD.moveCount+1);
  assert.equal(BOARD.coverage.wing,BOARD.coverage.selected);
  assert.ok(BOARD.coverage.wing>5000&&!BOARD.coverage.spill&&!BOARD.coverage.missed);
  assert.equal(GALLERY.retry.y-GALLERY.miss.y,GALLERY.dy);
  assert.deepEqual(check.estimate.problems,[]);
  assert.equal(check.estimate.total,120);
  assert.equal(check.estimate.cues.z1.start,112.5);
  assert.equal(check.estimate.cues.z1.silent,true);
  assert.equal(check.estimate.cues.z1.d,7.5);
  assert.ok(fs.existsSync(path.join(root,'review','script.zh.'+check.hash+'.md')));
  console.log('数字、余量、定长和片尾一致',check.hash.slice(0,8));
}
async function test(){
  checkNumbers();
  const {browser,page,logs}=await openPage(url,{url:'#home',ready:false,width:1440,height:960});
  try{
    const got=await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].filter(x=>x.hasAttribute('src')).map(x=>x.decode()));
      return [...document.querySelectorAll('.line')].map(c=>[c.dataset.cue,c.lastChild.textContent]);
    });
    assert.deepEqual(got,script.map(c=>[c.id,c.text]));
    const urls=await page.$$eval('a[href]',as=>as.map(a=>a.href).filter(h=>!h.includes('#')));
    for (const u of urls) assert.ok(fs.existsSync(new URL(u)),u);
    await page.waitForFunction(()=>[...document.querySelectorAll('video,audio')].every(m=>m.readyState>0),{timeout:12000});
    const meta=await page.evaluate(async()=>{
      const media=[...document.querySelectorAll('video,audio')], info=[];
      for(const m of media){
        m.muted=true;
        const seeked=new Promise(resolve=>m.addEventListener('seeked',resolve,{once:true}));
        m.currentTime=m.duration*0.7;await seeked;
        await m.play();
        if(media.filter(p=>!p.paused).length!==1)throw Error('重叠播放');
        info.push([m.localName,m.duration,m.currentTime]);
      }
      media.forEach(m=>m.pause());
      return info;
    });
    assert.equal(meta.length,9);
    assert.ok(meta.every(([,d,t])=>d>0 && t>=d*0.69));
    assert.ok(Math.abs(meta[0][1]-19)<0.01);
    assert.ok(meta.slice(-3).every(([,d])=>Math.abs(d-60)<0.1));
    console.log('播放与跳转',meta.map(x=>x[1].toFixed(2)).join(' '));
    await page.reload();
    await page.waitForFunction(()=>[...document.querySelectorAll('video,audio')].every(m=>m.readyState>=3));
    for(const [width,height] of [[1440,960],[1024,820],[820,930],[390,830]]){
      await page.setViewport({width,height});
      const problems=await page.evaluate(async()=>{
        await document.fonts.ready;
        const documentWidth=document.documentElement.clientWidth;
        return [...document.querySelectorAll('header,main,footer,article,img,video,.sample,.line,audio,.action,.tag,h1')].filter(el=>el.getBoundingClientRect().right>documentWidth+1||el.getBoundingClientRect().left<0).map(el=>el.className||el.localName);
      });
      assert.deepEqual(problems,[]);
      if(width===1440||width===390)await page.screenshot({path:path.join(root,'out/lab',width+'.jpg'),quality:90});
    }
    await page.click('.line[data-cue="a2"]');
    assert.equal(await page.$eval('#notes',e=>e.value.trim()),'a2');
    await page.click('.thumb');
    await page.waitForSelector('dialog[open] img');
    await page.keyboard.press('Escape');
    await page.waitForSelector('dialog:not([open])');
    for(const key of ['V3','M1','A'])await page.click('input[value="'+key+'"]');
    const summary=await page.$eval('#summary',e=>e.textContent);
    assert.match(summary,/V3、M1、A/);
    assert.ok(!summary.includes('确认'));
    assert.deepEqual(logs,[]);
    console.log('全文、链接、四档宽度、逐句标注、放大、选择与未确认状态正常');
    await page.setViewport({width:1920,height:1080});
    await page.goto(pathToFileURL(path.join(root,'src/design/frames.html')).href);
    const failures = await page.evaluate(async minSize=>{
      await document.fonts.ready;
      const failed = new Set();
      const shot = (view,t) => {
        paintFrame(view,t);
        for (const node of document.querySelectorAll('#frame text')){
          const r=node.getBoundingClientRect();
          if (parseFloat(getComputedStyle(node).fontSize)<minSize || r.left<60 || r.right>1860 ||
              r.top<0 || r.bottom>1080 || (r.top < 968 && r.bottom > 968))
            failed.add(node.textContent);
        }
        return document.querySelector('#frame').innerHTML;
      };
      for (const id of ['Atitle','Ascale','Adraw','Btitle','Bscale','Bclick'])shot(id);
      const sample=shot('Adraw'),checkStart=layoutScript({}).scenes.find(s=>s.id==='draw').start;
      for (let i=0;i<=190;i++) shot('Adraw',checkStart+i/10);
      if(shot('Adraw')!==sample) failed.add('重复跳转不一致');
      return [...failed];
    },require('../project.json').check.min_font);
    assert.deepEqual(failures,[]);
    assert.deepEqual(logs,[]);
    console.log('六张静帧、画机翼每 0.1 秒的 SVG 字号与边界、往返跳转一致性正常');
  }finally{await browser.close();}
}
if(process.argv.includes('--numbers'))checkNumbers();
else test().catch(e=>{console.error(e);process.exitCode=1;});
