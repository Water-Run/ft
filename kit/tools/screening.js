// 交审播放器。只处理已有的预览视频，原视频不转码。
// node kit/tools/screening.js <视频> --lang zh --round r2
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const lib=require('./lib');
function inspectFrames(media){
  // 仓库渲染的是 H.264 MP4。B 帧的解码顺序和显示顺序不同，分段拼接也可能微调 PTS。
  const {packets,streams}=JSON.parse(execFileSync(lib.FFPROBE(),['-v','error','-select_streams','v:0',
    '-show_entries','stream=codec_name,nb_frames,r_frame_rate,start_time,duration,width,height:packet=pts_time',
    '-of','json',media],{encoding:'utf8',maxBuffer:128*1024*1024}));
  const s=streams?.[0],pts=(packets||[]).map(p=>Math.round(Number(p.pts_time)*1e6)).sort((a,b)=>a-b);
  if(!s||s.codec_name!=='h264'||!pts.length||pts.length!==Number(s.nb_frames)||
    pts.some((p,i)=>!Number.isSafeInteger(p)||(i&&p<=pts[i-1]))) throw Error('无法确认预览视频每一帧的显示时刻');
  const end=Math.round((Number(s.duration)+Number(s.start_time||0))*1e6),[a,b]=s.r_frame_rate.split('/').map(Number);
  if(!Number.isSafeInteger(end)||end<=pts.at(-1)||pts[0]<0||!Number.isFinite(a/b)||a/b<=0)throw Error('视频时长或显示时间异常');
  return {pts,end,width:s.width,height:s.height,fps:a/b};
}
function describe({video,project,lang,L,file,from=0,frames}) {
  if(!/^preview-[a-zA-Z0-9._-]+\.mp4$/.test(file)||!Number.isFinite(from)||from<0)throw Error('预览文件名或起点无效');
  const stop=from+frames.end/1e6;
  const hash=require('./script-review').snapshot(video,project,lang).hash;
  const title=project.titles?.[lang]||project.title||project.slug;
  const chapters=L.scenes.filter(s=>s.start<stop&&s.end>from).map(s=>[Math.max(0,s.start-from),s.chap?.[1]||
    project.screening?.labels?.[s.id]||(s.id==='credits'?'片尾署名':s===L.scenes[0]?'开场':s===L.scenes.at(-2)?'尾声':s.id)]);
  const cues=L.order.map(k=>L.cues[k]).filter(c=>c.cap&&c.end>from&&c.start<stop)
    .map(c=>[Math.max(0,c.start-from),c.id,c.cap.replace(/\*/g,''),c.end-from]);
  return {slug:project.slug,title,lang,hash,file,round:file.slice(8,-4),from,chapters,cues,
    models:(project.credits?.models||[]).map(m=>m.name),planner:project.credits?.planner||'',...frames};
}
function render(data){
  const read=f=>fs.readFileSync(path.join(__dirname,'screening',f),'utf8');
  return read('player.html').replace('/*STYLE*/',()=>read('player.css'))
    .replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
    .replace('/*SCRIPT*/',()=>read('player.js'));
}
function make({media,file,lang,from,L,project,video,expectedFrames}){
  const frames=inspectFrames(media);
  if(expectedFrames!=null&&frames.pts.length!==expectedFrames)throw Error('视频显示帧数与本轮渲染记录不一致');
  if(from==null){
    if(Math.abs(frames.end/1e6-L.total)>.12)throw Error('不是当前整片，区间预览需 --from 指定原时间线的实际起点');
    from=0;
  }
  const data=describe({video,project,lang,L,file,from,frames});
  // 同稿不同轮、不同视频各自保存，不按片名覆盖。
  data.signature=crypto.createHash('sha256').update(JSON.stringify([data.slug,lang,file,from,data.hash,frames.pts])).digest('hex');
  return render(data);
}
function rebuild(lang,round){
  if(!/^[a-zA-Z0-9._-]+$/.test(round||''))throw Error('指定 --round，如 --round r2');
  const video=lib.needVideo(),project=lib.PROJECT(),file='preview-'+round+'.mp4';
  const media=path.join(lib.dirs(lang).out,file),target=media.replace(/\.mp4$/,'.html');
  const {L}=lib.layout(lang);
  let from=lib.arg('from',null);
  if(from!=null)from=Number(from);
  else if(fs.existsSync(target)){
    const old=fs.readFileSync(target,'utf8').match(/<script id="payload" type="application\/json">([^<]*)<\/script>/);
    if(old){
      const data=JSON.parse(old[1]);
      if(data.hash!==require('./script-review').snapshot(video,project,lang).hash)throw Error('原审片页对应另一份文案，请保留旧稿并另开轮次');
      from=data.from;
    }
  }
  const html=make({media,file,lang,from,L,project,video});
  const temp=target+'.pending';
  fs.writeFileSync(temp,html);
  fs.renameSync(temp,target);
  console.log('已更新审片页 '+lib.rel(target));
}
if(require.main===module){
  const video=lib.needVideo();
  require('./project-files').acquireLock(video);
  require('./script-review').assertApproved(video,lib.PROJECT(),lib.LANGS());
  for(const lang of lib.LANGS())rebuild(lang,lib.arg('round',null));
}
module.exports={inspectFrames,describe,render,make,rebuild};
