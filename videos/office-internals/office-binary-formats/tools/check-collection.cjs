'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL,fileURLToPath}=require('node:url');
const pp=require('puppeteer-core'),{CHROME}=require('../../../../kit/tools/lib');
(async()=>{
  const browser=await pp.launch({executablePath:CHROME(),headless:true,args:['--mute-audio']});
  try{
    const p=await browser.newPage(), errors=[];
    p.setDefaultTimeout(60000);p.on('pageerror',err=>errors.push(err.message));
    const file=path.join(__dirname,'../out/zh/office-preview.html');
    await p.setViewport({width:1440,height:850});
    await p.goto(pathToFileURL(file).href,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>document.querySelector('video').readyState>=2);
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
    await p.screenshot({path:path.join(__dirname,'../build/collection.png')});
    assert.equal(await p.$$eval('nav button',ns=>ns.length),5);
    for(const n of [4,2,5,1,3]){
      await p.click(`nav button:nth-child(${n})`);
      await p.waitForFunction(i=>{
        const v=document.querySelector('video');
        return v.readyState>=2&&!v.paused&&!v.seeking&&v.currentTime>=films[i-1].start/1000&&v.currentTime<films[i-1].end/1000;
      },{},n);
      const item=await p.evaluate(()=>({time:video.currentTime,title:document.querySelector('h2').textContent,
        links:[...document.querySelectorAll('.links a')].map(a=>a.href)}));
      assert(item.links.every(u=>fs.existsSync(fileURLToPath(u))));
      console.log(n,item.title,Math.round(item.time*10)/10);
    }
    await p.setViewport({width:390,height:830});
    assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth));
    assert.deepEqual(errors,[]);
  } finally {await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
