const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{CHROME,FFPROBE}=require('../../../../kit/tools/lib');
const cp=require('node:child_process');
process.chdir(path.resolve(__dirname,'..'));
const film=process.argv[2]||'preview-r2.mp4';
assert.match(film,/^preview-r[0-9]+\.mp4$/);
const mp4=path.resolve('out/zh',film),html=mp4.replace('.mp4','.html');
const L=require('../src/js/script').layoutScript(require('../audio/zh/dur.json'));
const result=JSON.parse(cp.execFileSync(FFPROBE(),['-v','error','-show_entries','stream=codec_name,codec_type,width,height,avg_frame_rate,duration,nb_frames','-of','json',mp4]));
const [v,a]=result.streams;
assert.equal(v.codec_name,'h264');assert.equal(a.codec_name,'aac');assert.ok(Math.abs(+v.duration-L.total)<.09);assert.ok(Math.abs(+v.duration- +a.duration)<.09);
console.log(result.streams);
(async()=>{
 const browser=await require('puppeteer-core').launch({executablePath:CHROME(),headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:1360,height:850});
  await page.goto(pathToFileURL(html).href);
  await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
  assert.equal(await page.$$eval('nav button',els=>els.length),L.scenes.length);
  for(const n of [1,4,7,9]){
   await page.click('nav button:nth-child('+n+')');
   await page.waitForFunction(i=>v.readyState>=2&&v.currentTime>data.chapters[i-1][0]+.08,{},n);
   await page.click('#stamp');
   assert.equal(await page.evaluate(()=>v.paused),true);
  }
  await page.evaluate(()=>{v.currentTime=data.total-6});
  await page.waitForFunction(()=>!v.seeking&&v.readyState>=2);
  await page.screenshot({path:'out/preview-credit.jpg',quality:83,type:'jpeg'});
  await page.reload();assert.ok(await page.evaluate(()=>box.value.includes('片尾署名')));
  await page.evaluate(()=>localStorage.removeItem(key));
  for(const width of [390,1360]){
   await page.setViewport({width,height:845});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);console.log('审片页播放、章节定位、时间批注、重载和宽度通过');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
