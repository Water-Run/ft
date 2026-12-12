'use strict';
// 离线浏览器检查。只操作临时页面，意见不写入任何项目记录。
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {pathToFileURL,fileURLToPath}=require('node:url');
const pp=require('puppeteer-core');
const {CHROME}=require('../../../../kit/tools/lib');
const {load}=require('../../../../kit/tools/catalog');
const {snapshot}=require('../../../../kit/tools/script-review');
const series=path.resolve(__dirname,'../..');
const films=load().videos.filter(v=>v.series===path.basename(series));
(async()=>{
  const browser=await pp.launch({executablePath:CHROME(),args:['--mute-audio']});
  const errors=[];
  try{
    const p=await browser.newPage();
    p.setDefaultTimeout(7000);
    p.on('pageerror',err=>errors.push(err.message));
    const click=sel=>p.$eval(sel,el=>el.click());
    await p.setViewport({width:1366,height:900});
    const open=async({slug})=>{
      const home=path.join(series,slug,'out/audition/index.html');
      await p.goto(pathToFileURL(home).href);
      await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
      assert.equal(await p.$eval('#film',el=>el.textContent),require(path.join(series,slug,'project.json')).titles.zh);
    };
    for(const f of films) await open(f);
    await click('#sequence');
    assert.equal(await p.$$eval('#stages button',items=>items.length),films.length);
    await click('#stages button');
    for(const [i,{slug}] of films.entries()){
      const dir=path.join(series,slug),proj=require(path.join(dir,'project.json'));
      const {estimate:l,hash}=snapshot(dir,proj,'zh');
      const review=JSON.parse(fs.readFileSync(path.join(dir,'review/approval.json'))).languages.zh;
      assert.equal(hash,review.content_sha256);
      assert(l.total>=proj.check.duration[0]&&l.total<=proj.check.duration[1]);
      const cues=Object.values(l.cues).filter(c=>!c.silent);
      for(const cue of cues) {
        const width=[...cue.cap.replaceAll('*','')].reduce((w,c)=>w+(c.charCodeAt(0)<0x2e80?.5:1),0);
        assert(width<=proj.check.caption_width.zh && cue.d<=proj.check.max_cue_seconds,cue.id);
      }
      await click('#nav [data-id="'+i+'"]');
      assert.equal(await p.$eval('#film',el=>el.textContent),proj.titles.zh);
      assert.equal(await p.$$eval('#prose .line',els=>els.length),cues.length);
      const links=await p.$$eval('a[target]',els=>els.map(el=>el.href));
      for(const url of links) assert(fs.existsSync(fileURLToPath(url)),url);
      assert.equal(await p.$$eval('#tiles button',els=>els.length),6);
      assert(await p.$('#prose .changed'));
      assert.equal(await p.$eval('#prose .edge:last-of-type .line:last-child',el=>el.textContent.endsWith('。')),true);
      assert.equal(await p.$eval('#version',el=>el.textContent.includes('二稿')),true);
      await click('[data-mode=edges]');
      assert.equal(await p.$$eval('#prose section',nodes=>nodes.filter(n=>n.offsetHeight>0).length),i===4?3:2);
      for(const k of [4,5,0,1,2,3]) {
        await click('#tiles button[data-k="'+k+'"]');
        await click('#screen');
        assert.equal(await p.$eval('#large',async el=>{await el.decode();return el.naturalWidth}),1920);
        await click('#shrink');
        if(k>=4||k%2){await click('#jump');assert(await p.$eval('#prose .focus',el=>!!el.getClientRects().length))}
      }
      assert(await p.$('#prose.flow'));
      await click('[data-mode=list]');
      await click('#cue-o1');
      assert((await p.$eval('#comments',el=>el.value)).startsWith('o1'));
      await click('[data-mode=flow]');
      await p.waitForFunction(()=>document.querySelectorAll('audio').length===8&&[...document.querySelectorAll('audio')].every(a=>a.duration>1&&!a.error));
      const durations=await p.evaluate(async()=>{
        const result=[];
        for(const a of document.querySelectorAll('audio')){
          a.muted=true;
          await a.play();
          result.push(a.duration);
          if([...document.querySelectorAll('audio')].filter(b=>!b.paused).length!==1) throw Error('音频重叠');
        }
        document.querySelectorAll('audio').forEach(a=>a.pause());
        return result;
      });
      assert(durations.slice(5).every(t=>t>=55&&t<=70));
      await p.select('#pick','A 开场，B 对照');
      if(i===0) {
        await click('#voices button');
        await click('#music button');
        await click('#all');
      }
      assert(await p.$('#voices .chosen'));assert(await p.$('#music .chosen'));
      for(const width of [360,390,768,1024,1366]) {
        await p.setViewport({width,height:850});
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),slug+' '+width);
      }
      console.log(slug,hash.slice(0,8),cues.length,'句，6 张图，8 段音频，5 种视口');
    }
    await click('#collect');
    const copy=await p.$eval('#result',el=>el.value);
    assert.equal((copy.match(/Xiaoxiao/g)||[]).length,5);
    assert.equal((copy.match(/o1/g)||[]).length,5);
    assert.deepEqual(errors,[]);
    console.log('分集切换、图文定位、放大、试听切换和反馈汇总均已核对');
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1});
