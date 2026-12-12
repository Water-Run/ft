// 仅在新的无头浏览器上下文中写入测试意见，不读写策划者的浏览器数据。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
process.chdir(path.resolve(__dirname,'..'));
const {CHROME}=require('../../../../kit/tools/lib');
async function run(){
 const browser=await puppeteer.launch({headless:true,executablePath:CHROME(),args:['--disable-background-networking']});
 const page=await browser.newPage(),errors=[];
 const tap=async s=>page.click('[data-act="'+s+'"]');
 const shot=name=>page.screenshot({path:'out/'+name+'.jpg',type:'jpeg',quality:89});
 const at=id=>page.$eval('#'+id,e=>e.scrollIntoView());
 page.setDefaultTimeout(10000);
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('外链请求')});
 try{
   await page.setViewport({width:1440,height:960});
   await page.goto(require('url').pathToFileURL(path.resolve('out/audition/index.html')).href,{waitUntil:'load',timeout:35000});
   await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()}))});
   await shot('desktop');
   assert.deepEqual(await page.evaluate(()=>[state.style,state.voice,state.music,$('verdict').value,data.edition]),[0,0,0,'待校对','中文第三稿']);
   assert.equal(await page.evaluate(()=>$('newPlay').getAttribute('aria-label')), '合听三稿开场');
   await tap('take');
   await page.waitForFunction(()=>take.currentTime>0&&accompaniment.currentTime>0&&accompaniment.volume===.25);
   await page.click('#withMusic');
   assert.equal(await page.evaluate(()=>accompaniment.volume),0);
   await page.evaluate(()=>{const r=$('newSeek');r.value=500;r.dispatchEvent(new Event('input'))});
   await page.waitForFunction(()=>Math.abs(take.currentTime-take.duration/2)<1.5&&Math.abs(take.currentTime-accompaniment.currentTime)<.4);
   await tap('take');
   assert.ok(await page.evaluate(()=>take.paused&&accompaniment.paused));
   await tap('titleframe');await page.keyboard.press('Escape');
   for(const k of ['o14','g25']){
     await tap('still:'+k);assert.ok(await page.$eval('dialog .heroimg',img=>img.naturalWidth===1920));await page.keyboard.press('Escape');
   }
   await at('c-machines');await shot('farming');
   await at('c-zen');await shot('epilogue');
   await at('audio');await shot('sound');
   await at('text');await shot('script');
   await at('archive');await shot('archive');
   for(const width of [1600,1440,1280,1061,1024,970,890,881,768,580,390,320]){
     await page.setViewport({width,height:width>900?840:881});await at('picture');
     if([1280,390].includes(width))await shot('desktop'+width);
     const dims=await page.evaluate(()=>{
       const overflow=[...document.querySelectorAll('main,section,nav,.pitch,.bar,.track,.mixrow,.sectionhead,.filmstrip,.arrows,.chapterindex,.ref,.soundgrid,.stage,.opening,.scriptlayout,#draft')].filter(e=>e.scrollWidth>e.clientWidth+3);
       return [document.body.scrollWidth,overflow.map(e=>e.id||e.className),document.querySelector('.gallery').clientHeight,document.querySelector('.filmstrip').getBoundingClientRect().bottom-document.querySelector('.stage').getBoundingClientRect().top];
     });
     console.log(width,JSON.stringify(dims));if(dims[0]>width||dims[1].length)errors.push('溢出 '+width);
     if(width===390){await at('audio');await shot('mobile-audio');await at('text');await shot('mobile-script')}
   }
   await page.setViewport({width:1280,height:860});await at('picture');
   for(const a of [0,1,2]){
     await tap('style:'+a);
     for(const j of [0,1,2]){
       await tap('frame:'+j);
       assert.ok(await page.evaluate(async(a,j)=>{await $('cover').decode();return $('cover').naturalWidth===1920&&$('cover').naturalHeight===1080&&$('cover').src===cover(a,j)},a,j));
     }
   }
   await tap('fullscreen');await page.keyboard.press('ArrowRight');
   assert.equal(await page.evaluate(()=>frame),0);await page.keyboard.press('Escape');
   await tap('compare');await tap('show:1:2');await page.keyboard.press('Escape');await tap('selectStyle');
   await tap('pick:voice:2');await tap('pick:music:1');await tap('pick:music:0');
   await tap('sample');await page.keyboard.press('Escape');
   for(const id of ['V1','V2','V3','V4','V5','M1','M2','M3']){
     await tap('listen:'+id);
     await page.waitForFunction(id=>get(id).currentTime>0&&get(id).readyState>=2,{},id);
     if(id==='M3'){
       await page.evaluate(()=>{const r=$('rowM3').querySelector('input');r.value=500;r.dispatchEvent(new Event('input'))});
       await page.waitForFunction(()=>Math.abs(get('M3').currentTime-30)<1);
     }
     const result=await page.evaluate(id=>[get(id).duration,Object.values(sounds).filter(s=>!s.paused).length],id);
     assert.ok(result[0]>17&&result[1]===1);
   }
   await tap('duet');
   await page.waitForFunction(()=>Object.values(sounds).filter(a=>!a.paused&&a.currentTime>0).length===2);
   await page.evaluate(()=>{const r=$('volume');r.value=35;r.dispatchEvent(new Event('input'))});
   assert.equal(await page.evaluate(()=>get('M1').volume),.35);
   await tap('duet');await tap('lines');
   await tap('comment:c15');await page.type('#memo','核实图解 → 读取路径');await tap('accept');
   await tap('feedback');await page.type('#general','保留三项');await shot('feedback');
   const before=await page.evaluate(()=>opinion());
   assert.ok(before.includes('B · 装机手册')&&before.includes('V3')&&before.includes('M1')&&before.includes('读取路径')&&before.includes('保留三项'));
   await tap('copy');await page.waitForFunction(()=>$('copyresult').textContent.length>1);
   await page.evaluate(()=>{window.HTMLAnchorElement.prototype.click=function(){window.testBlob=fetch(this.href).then(r=>r.text())}});
   await tap('download');assert.equal(await page.evaluate(()=>window.testBlob),before);
   await page.keyboard.press('Escape');
   await page.reload({waitUntil:'load'});assert.equal(await page.evaluate(()=>opinion()),before);
   await tap('feedback');await tap('edit:c15');await tap('erase');assert.ok(!await page.evaluate(()=>opinion().includes('读取路径')));
   await page.keyboard.press('Escape');await tap('photo:0');
   await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>editing),10);
   await page.keyboard.press('Escape');
   const script=require('../src/js/script');
   assert.equal(await page.$eval('.line sup',s=>getComputedStyle(s,'::after').content),'none');
   const expected=script.SCRIPT.flatMap(s=>s.cues.filter(c=>c[1]).map(c=>c[1]));
   assert.deepEqual(await page.$$eval('.line',xs=>xs.map(x=>x.childNodes[1].textContent)),expected);
   assert.equal(await page.$$eval('.line',xs=>xs.length),242);
   assert.ok(before.includes('中文第三稿')&&before.includes('待校对')&&!before.includes('中文首稿'));
   assert.equal(await page.evaluate(()=>document.querySelectorAll('#draft p:not(.context)').length),script.SCRIPT.flatMap(s=>s.cues).filter(c=>c[2].paragraph).length);
   assert.deepEqual(errors,[]);
   console.log('检查通过：三稿开场及配乐切换、三套九帧及两张随文关键帧、首轮八段、合听、批注、复制、下载、重载、实物索引。');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
