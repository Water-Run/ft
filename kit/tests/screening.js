// 手工烟测已生成的审片页。使用临时浏览器配置，不读写用户的真实意见。
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const lib=require('../tools/lib');
const round=lib.arg('round','r1'),lang=lib.LANGS()[0];
if(!/^[a-zA-Z0-9._-]+$/.test(round))throw Error('无效轮次名');
const mp=path.join(lib.dirs(lang).out,'preview-'+round+'.mp4'),html=mp.replace(/\.mp4$/,'.html');
const fp=require('../tools/screening').inspectFrames(mp);
(async()=>{
 const browser=await require('puppeteer-core').launch({executablePath:lib.CHROME(),headless:true,args:['--mute-audio','--disable-background-timer-throttling']});
 const shots=lib.mkdirp(path.join(lib.dirs(lang).shots,'player'));
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('外部请求')});
  await page.setViewport({width:1480,height:955});await page.goto(pathToFileURL(html).href,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>v.readyState>=2);
  const shot=n=>page.screenshot({path:path.join(shots,n+'.jpg'),quality:85,type:'jpeg'});
  assert.equal(await page.evaluate(()=>end),fp.pts.length-1);
  const n=fp.pts.length,center=Math.floor(n*.44),clip=x=>Math.min(n-1,Math.max(0,x));
  const go=async i=>{await page.evaluate(x=>seek(x),i);await page.waitForFunction(x=>frame===x&&!v.seeking&&v.readyState>=2,{},i)};
  await go(center);
  for(const k of [1,10,30,90,300]){
   for(const delta of [k,-k]){
    const actual=await page.evaluate(d=>new Promise(resolve=>{
     const done=()=>v.requestVideoFrameCallback((_,record)=>resolve([frameAt(record.mediaTime),frame,v.paused]));
     if(v.requestVideoFrameCallback)done();
     else v.addEventListener('seeked',()=>resolve([frameAt(v.currentTime),frame,v.paused]),{once:true});
     document.querySelector('[data-step="'+d+'"]').click();
    }),delta);
    const want=clip(await page.evaluate(()=>frame));
    assert.deepEqual(actual,[want,want,true],'解码帧不是指定帧 '+delta+' / '+actual+' / '+want);
    assert.equal(want,delta>0?clip(center+k):clip(clip(center+k)-k));if(delta<0)await go(center);
   }
  }
  await go(0);await page.click('[data-step="-300"]');assert.equal(await page.evaluate(()=>frame),0);
  await go(n-1);await page.click('[data-step="300"]');assert.equal(await page.evaluate(()=>frame),n-1);
  await go(center);await page.evaluate(()=>{for(let j=0;j<6;j++)step(1);step(-1)});
  await page.waitForFunction(()=>!v.seeking);const mark=clip(center+5);
  assert.equal(await page.evaluate(()=>frame),mark);
  await page.click('#stamp');await page.type('#comment','第一条意见');
  await page.evaluate(()=>{
   const c=document.createElement('canvas');c.width=120;c.height=60;const g=c.getContext('2d');
   g.fillStyle='#104b39';g.fillRect(0,0,120,60);g.fillStyle='#fff';g.fillText('clip',10,25);
   const f=new File([Uint8Array.from(atob(c.toDataURL().split(',')[1]),a=>a.charCodeAt(0))],'clip.png',{type:'image/png'});
   const dt=new DataTransfer();dt.items.add(f);
   $('comment').dispatchEvent(new ClipboardEvent('paste',{bubbles:true,cancelable:true,clipboardData:dt}));
  });
  await page.waitForFunction(()=>!busy&&document.querySelector('#gallery img')?.naturalWidth===120);
  await page.type('#general','整体意见');
  const second=clip(mark+90);
  await go(second);await page.click('#stamp');await page.type('#comment','第二条');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>v.readyState>=2&&!v.seeking);
  assert.equal(await page.evaluate(()=>$('general').value),'整体意见');
  if(second!==mark){
   await page.click('#prevMark');await page.waitForFunction(n=>frame===n&&!v.seeking,{},mark);
   await page.click('#nextMark');await page.waitForFunction(n=>frame===n&&!v.seeking,{},second);
  }
  await page.click('#pins button');await page.waitForFunction(()=>!v.seeking&&document.querySelector('#gallery img')?.naturalWidth===120);
  assert.equal(await page.evaluate(()=>frame),mark);
  await shot('markers');
  await page.evaluate(()=>{window.dump=null;download=(name,s)=>{window.dump=JSON.parse(s)};$('backup').click()});
  await page.waitForFunction(()=>window.dump?.marks.length);
  assert.equal(await page.evaluate(()=>Object.keys(window.dump.images).length),1);
  await page.click('#remove');await page.click('#undo');
  page.once('dialog',q=>q.accept());
  await page.evaluate(()=>{const dt=new DataTransfer();dt.items.add(new File([JSON.stringify(window.dump)],'backup.json',{type:'application/json'}));
   $('comment').value='改动';$('comment').dispatchEvent(new Event('input'));$('importFile').files=dt.files;$('importFile').dispatchEvent(new Event('change'));});
  await page.waitForFunction(()=>!busy&&$('comment').value==='第一条意见'&&document.querySelector('#gallery img')?.naturalWidth===120);
  await page.click('#byChapter');await page.click('#chapters button:last-child');
  await page.waitForFunction(()=>!v.paused&&v.currentTime>=D.chapters.at(-1)[0]);await page.evaluate(()=>v.pause());
  await go(Math.max(0,n-Math.round(2*fp.fps)));await shot('credits');
  await page.setViewport({width:390,height:844});await page.click('#byMarker');await shot('phone');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'窄屏溢出');
  assert.deepEqual(errors,[]);console.log('通过。实际解码帧、连续与边界定位、标记往返、粘贴、关页重开、含图备份恢复、播放、窄屏。');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
