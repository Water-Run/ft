// 关键帧比较，--motion 另出单一机制的无声动作研究，供联审页拖动。
const {pathToFileURL} = require('node:url');
const {spawn} = require('node:child_process');
const {once} = require('node:events');
const {openPage,fs,path,FFMPEG} = require('../../../../kit/tools/lib');
const root=path.resolve(__dirname,'..'), out=path.join(root,'out/audition');
const url=pathToFileURL(path.join(root,'src/design/frames.html')).href;
const {layoutScript}=require('../src/js/script.js');
const first=layoutScript({}).cues.b1.start-0.25;
const study=process.argv.includes('--motion');

async function main(){
  fs.mkdirSync(out,{recursive:true});
  const {browser,page,logs}=await openPage(url,{url:'?frame=Atitle',ready:false});
  try {
    await page.evaluate(async()=>{
      await Promise.all(['700 46px SC','800 60px Inter','700 42px Mono'].map(f=>document.fonts.load(f)));
      await document.fonts.ready;
    });
    for (const id of ['Atitle','Ascale','Adraw','Btitle','Bscale','Bclick']){
      const problems=await page.evaluate((id)=>{
        paintFrame(id,58);
        return [...document.querySelectorAll('text')].flatMap(node=>{
          const {left,right,top,bottom}=node.getBoundingClientRect();
          return left<60 || right>1860 || top<0 || bottom>1080 ? [node.textContent] : [];
        });
      },id);
      if(problems.length) throw Error(id+' 文字越界 '+problems);
      await page.screenshot({path:path.join(out,id+'.png')});
    }
    if(logs.length) throw Error(logs.join('\n'));
    console.log('六张关键帧已导出');
    if(!study) return;
    await page.setViewport({width:1280,height:720,deviceScaleFactor:1});
    const fps=30, duration=19;
    const ff=spawn(FFMPEG(),['-v','error','-y','-f','image2pipe','-framerate',String(fps),
      '-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-crf','15','-threads','4','-pix_fmt','yuv420p',
      '-movflags','+faststart',path.join(out,'wing.mp4')],{stdio:['pipe','ignore','inherit'],windowsHide:true});
    const done=once(ff,'exit');
    try {
      for(let i=0;i<duration*fps;i++){
        await page.evaluate(t=>paintFrame('Adraw',t),first+i/fps);
        const buf=await page.screenshot({type:'jpeg',quality:95,optimizeForSpeed:true});
        if(!ff.stdin.write(buf))await once(ff.stdin,'drain');
      }
    } finally { ff.stdin.end(); }
    if ((await done)[0]!==0) throw Error('编码失败');
    if(logs.length) throw Error(logs.join('\n'));
    console.log('画机翼动作研究',duration*fps,'帧');
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
