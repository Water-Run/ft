// 从编码后的每帧取画面区域，逐栏统计机场图像的蓝灰色像素。
// 检查 SVG 外层与标签都在但内部位图没有画出的情形，不能代替检查模型和文字。
const path = require('node:path');
const {execFileSync}=require('node:child_process');
const {FFMPEG,FFPROBE}=require('../../../../kit/tools/lib');
const round=process.argv[2];
if(round!=='master'&&!/^r\d+$/.test(round))throw Error('用法：node tools/check-plates.cjs r14 或 master');
const file=path.resolve(__dirname,round==='master'?'../out/computer-use-zh-1080p60.mp4':'../out/zh/preview-'+round+'.mp4');
const {streams}=JSON.parse(execFileSync(FFPROBE(),['-v','error','-show_streams','-of','json',file]));
const video=streams.find(s=>s.codec_type==='video'), audio=streams.find(s=>s.codec_type==='audio');
const rate=video.avg_frame_rate.split('/').map(Number),fps=rate[0]/rate[1];
if(!audio || Math.abs(+video.duration-120)>.001 || Math.abs(+audio.duration-120)>.02)
  throw Error('音视频时长与片单不一致');
const W=320,H=180,pitch=W*H*3;
const frames=execFileSync(FFMPEG(),['-loglevel','error','-i',file,'-map','0:v:0','-vf','scale=320:180:flags=area',
  '-pix_fmt','rgb24','-f','rawvideo','-'],{windowsHide:true,maxBuffer:pitch*(+video.nb_frames+10)});
if(frames.length!==pitch*(+video.nb_frames))throw Error('解码帧数不符');
const series=[];
for(let f=0;f<frames.length/pitch;f++){
  const score=[0,0],t=f/fps;
  for(let y=46;y<146;y++)for(let x=11;x<309;x+=1){
    const p=f*pitch+3*(y*W+x);
    const a=frames[p],b=frames[p+1],c=frames[p+2];
    if(a>65 && a<212 && b-a>=3 && c>b && c-a>=10 && c-a<=100 && a>c*.46 && b>99)
      score[+(x>=160)]++;
  }
  series.push({f,t,score});
}
function spans(items){
  const out=[];
  for(const sample of items){
    if(!out.length||out.at(-1)[1]!==sample.f-1)out.push([sample.f,sample.f]);
    else out.at(-1)[1]=sample.f;
  }
  return out.map(([a,b])=>(a/fps).toFixed(2)+'–'+(b/fps).toFixed(2));
}
const missing=series.filter(({t,score:[l,r]})=>Math.max(l,r)<320);
console.log('全部帧',series.length,'左右两侧均未检测到底图',missing.length,spans(missing).slice(0,10));
for(let k=0;k<2;k++){
  const blank=series.filter(({t,score})=>t<112.5&&score[k]<320);
  console.log(k?'右栏候选':'左栏候选',blank.length,spans(blank).slice(0,15));
}
if(missing.length)process.exitCode=1;
