// 联审页的离线冒烟测试。全片文案仍须校对者确认。
const fs=require('node:fs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {base,out,collect}=require('./reading.cjs'),{CHROME}=require('../../../../kit/tools/lib');
process.chdir(base);
(async()=>{
 const browser=await require('puppeteer-core').launch({headless:true,executablePath:CHROME(),args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const tab=await browser.newPage(),problems=[];
  const html=pathToFileURL(out+'/index.html').href;
  tab.on('pageerror',e=>problems.push(e.message));
  tab.on('request',r=>{if(!/^(?:data:|file:|blob:)/.test(r.url()))problems.push(r.url().slice(0,100))});
  const shot=name=>tab.screenshot({path:'out/'+name+'.jpg',type:'jpeg',quality:87});
  const size=(width,height=900)=>tab.setViewport({width,height});
  await size(1360);await tab.goto(html);
  await tab.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(img=>img.decode()))});
  await shot('trilogy');
  assert.equal(await tab.evaluate(()=>draft),fs.readFileSync(out+'/AMD-三期连读稿.md','utf8'));
  assert.deepEqual(await tab.evaluate(()=>[...document.querySelectorAll('.cue')].map(e=>e.lastChild.textContent)),
   collect().flatMap(f=>f.sections.flatMap(s=>s.groups.flat().map(c=>c.text))));
  await size(390,844);await shot('phone');
  for(const id of ['read','cuts','design','notes']){
   await tab.click('#tabs [data-tab='+id+']');
   for(const w of [360,390,768,1360]){
    await size(w,850);
    await tab.evaluate(id=>document.getElementById(id).scrollIntoView(),id);
    assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+' overflow '+w);
   }
   if(id!=='read')await shot(id);
  }
  await tab.click('#tabs [data-tab=design]');
  await tab.click('[data-img="2"]');await tab.keyboard.press('ArrowRight');
  assert.equal(await tab.evaluate(()=>zoom),3);
  await tab.keyboard.press('Escape');
  await tab.click('#tabs [data-tab=read]');await tab.click('#line');
  assert.equal(await tab.$eval('.label',n=>getComputedStyle(n).display),'inline-block');
  await tab.click('#line');await tab.click('[data-go="2"]');
  await tab.waitForFunction(()=>index===2);
  const sounds=await tab.evaluate(async()=>{
   let report=[];
   for(const [i,f] of films.entries()){
    for(const k of ['opening','tail','dry','score']){
     play(i,k);await sound.play();
     report.push([i,k,sound.duration]);
     if(!Number.isFinite(sound.duration)||sound.duration<7||k==='score'&&Math.abs(f.total-sound.duration)>.1)throw Error('时长不符');
     sound.pause();
    }
   }
   stop();tab('cuts');
   for(const [i,a] of all('.cut audio').entries()){
    await a.play();
    report.push([i,'cut',a.duration]);
    if(Math.abs(films[i].cut.length-a.duration)>.1)throw Error('接续时长');
    a.pause();const t=cuts[i].cut.pivot;
    atCut(i,t);const value=$('#cut'+i+' .stage').innerHTML;atCut(i,9);atCut(i,t);
    if(value!==$('#cut'+i+' .stage').innerHTML)throw Error('重复定位');
   }
   return report;
  });
  console.log(sounds);
  await tab.click('[data-jump="0"]');
  await tab.waitForFunction(()=>audios[0].currentTime>8&&!audios[0].paused);
  await tab.click('#tabs [data-tab=notes]');await tab.type('#note0','test');
  await tab.reload();assert.equal(await tab.$eval('#note0',el=>el.value),'test');
  await tab.evaluate(()=>localStorage.removeItem(key));
  assert.deepEqual(problems,[]);
  console.log('OK',html.split('/').at(-1));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
