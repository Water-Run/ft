// 本地预览播放器。和预览 MP4 同目录，可按章节定位、按帧留下校对时间。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const root=path.resolve(__dirname,'..'),dest=path.join(root,'out/zh');
const project=require('../project.json'),review=require('../review/approval.json').languages.zh;
const L=require('../src/js/script.js').layoutScript(require('../audio/zh/dur.json'));
const file=process.argv[2]||'preview-r2.mp4';
assert(/^preview-r[0-9]+\.mp4$/.test(file)&&fs.existsSync(path.join(dest,file)));
const video=path.join(dest,file);
const data={file,title:project.titles.zh,credit:project.credits.models.map(m=>m.name).join('、'),total:L.total,hash:review.content_sha256,
 chapters:L.scenes.map(({start,id,chap})=>[start,chap?chap[1]:({open:'秋叶原，午夜',handoff:'留下两个字母',credits:'片尾署名'})[id]]),
 cues:L.order.filter(k=>L.cues[k].cap).map(k=>[L.cues[k].start,k,L.cues[k].cap])};
const html=fs.readFileSync(path.join(__dirname,'player.html'),'utf8').replaceAll('R1',file.slice(8,-4).toUpperCase()).replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
fs.writeFileSync(video.replace('.mp4','.html'),html);
