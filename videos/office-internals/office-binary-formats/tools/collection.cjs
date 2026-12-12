'use strict';
// 在完整五集的逐帧预览通过后执行。每个参数是该集的不可覆盖轮次。
// node videos/office-internals/office-binary-formats/tools/collection.cjs r1 r1 r2 r1 r1
const path=require('node:path'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {FFMPEG,FFPROBE}=require('../../../../kit/tools/lib');
const {snapshot,assertApproved}=require('../../../../kit/tools/script-review');
const catalog=require('../../../../kit/tools/catalog');
const series=path.resolve(__dirname,'../..');
const roster=catalog.load().videos.filter(v=>v.series===path.basename(series));
const rounds=process.argv.slice(2);
if(rounds.length!==roster.length||rounds.some(x=>!/^r[0-9]+$/.test(x)))throw Error('按片单顺序给出五个预览轮次');
const probe=f=>JSON.parse(execFileSync(FFPROBE(),['-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,duration,nb_frames:chapter=start_time,end_time','-of','json',f],{encoding:'utf8'}));
const root=path.resolve(__dirname,'../out/zh'),tmp=path.resolve(__dirname,'../build');
let at=0, count=0;
const videos=roster.map(({slug},i)=>{
  const d=path.join(series,slug),proj=require(path.join(d,'project.json'));
  assertApproved(d,proj,['zh']);
  const stem=path.join(d,'out/zh','preview-'+rounds[i]);
  const review=fs.readFileSync(stem+'.html','utf8');
  const {hash}=snapshot(d,proj,'zh');
  if(!review.includes(hash))throw Error('稿本不一致 '+slug);
  const [v,a]=probe(stem+'.mp4').streams;
  if(v.codec_name!=='h264'||v.width!==960||v.height!==540||v.r_frame_rate!=='20/1'||a.codec_name!=='aac'||Math.abs(v.duration-a.duration)>.10)throw Error(slug+' 媒体参数不一致');
  count+=Number(v.nb_frames);
  const file=path.relative(root,stem).replaceAll('\\','/');
  const start=at;at+=Math.round(v.duration*1000);
  return {file,start,end:at,title:proj.titles.zh,slug,round:rounds[i],episode:i+1};
});
const list=videos.map(v=>`file '${path.relative(tmp,path.resolve(root,v.file)).replaceAll('\\','/')}.mp4'\nduration ${((v.end-v.start)/1000).toFixed(3)}`).join('\n');
const meta=videos.map(v=>`[CHAPTER]\nTIMEBASE=1/1000\nSTART=${v.start}\nEND=${v.end}\ntitle=0${v.episode} ${v.title}`).join('\n');
fs.writeFileSync(path.join(tmp,'episodes.txt'),list+'\n');
fs.writeFileSync(path.join(tmp,'chapters.txt'),';FFMETADATA1\ntitle=Office 底层原理 · 五集连看\n'+meta+'\n');
const output=path.join(root,'office-preview.mp4');
execFileSync(FFMPEG(),['-y','-v','error','-f','concat','-safe','0','-i',path.join(tmp,'episodes.txt'),'-i',path.join(tmp,'chapters.txt'),'-map','0:v:0','-map','0:a:0','-map_chapters','1','-map_metadata','1','-c:v','copy','-c:a','aac','-af','aresample=async=1:first_pts=0','-b:a','192k','-movflags','+faststart',output],{stdio:'inherit'});
const {streams,chapters}=probe(output);
if(+streams[0].nb_frames!==count || Math.abs(streams[1].duration-streams[0].duration)>.1||chapters.length!==videos.length||chapters.some((ch,i)=>Math.abs(ch.start_time-videos[i].start/1000)>.05))throw Error('检查连播片的帧数、音画时长和章节');
const html=fs.readFileSync(path.join(__dirname,'collection.html'),'utf8').replace('/*EPISODES*/',()=>JSON.stringify(videos).replaceAll('<','\\u003c'));
fs.writeFileSync(path.join(root,'office-preview.html'),html);
console.log('总帧数',count,'章节',chapters.length,streams.map(s=>[s.codec_name,s.duration]));
