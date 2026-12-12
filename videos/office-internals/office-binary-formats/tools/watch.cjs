// 逐集确认同名播放器的媒体、跳帧、章节和真实播放。使用一次性浏览器，不读取用户的意见。
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const pp=require('puppeteer-core'),{CHROME,FFPROBE}=require('../../../../kit/tools/lib');
const {execFileSync}=require('node:child_process'),catalog=require('../../../../kit/tools/catalog');
const series=path.resolve(__dirname,'../..');
const videos=catalog.load().videos.filter(v=>v.series===path.basename(series));
(async()=>{
  const browser=await pp.launch({executablePath:CHROME(),headless:true,args:['--mute-audio']});
  try{
    for(const [i,{slug}] of videos.entries()){
      if(process.argv[2]&&process.argv[2]!==slug)continue;
      const dir=path.join(series,slug,'out/zh');
      const stem=path.join(dir,'preview-'+(process.argv[3]||'r1'));
      const tracks=JSON.parse(execFileSync(FFPROBE(),['-v','error','-show_entries','stream=codec_name,duration,nb_frames,width,height','-of','json',stem+'.mp4']));
      const [vid,au]=tracks.streams;
      assert.equal(au.codec_name,'aac');
      assert.equal(vid.codec_name,'h264');
      assert(Math.abs(vid.duration-au.duration)<.12);
      const page=await browser.newPage(),errors=[];
      page.on('pageerror',err=>errors.push(err.message));
      await page.setViewport({width:1450,height:930});
      await page.goto(pathToFileURL(stem+'.html').href);
      await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
      await page.click('#play');
      await page.waitForFunction(()=>document.querySelector('video').currentTime>.32);
      await page.click('#play');
      const target=Math.floor(vid.nb_frames*.54);
      await page.$eval('#frame',(f,n)=>{f.value=n;f.form.requestSubmit()},target);
      await page.waitForFunction(n=>+document.querySelector('#scrub').value===n&&!document.querySelector('video').seeking,{},target);
      const t=await page.$eval('#film',v=>v.currentTime);
      assert(Math.abs(t-vid.duration*target/vid.nb_frames)<.08);
      await page.screenshot({path:path.join(series,slug,'build/player.png')});
      await page.click('#chapters button');
      await page.waitForFunction(()=>document.querySelector('video').currentTime<.3);
      assert.deepEqual(errors,[]);
      console.log(i+1,slug,vid.duration,vid.nb_frames,'seek',target,t);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
