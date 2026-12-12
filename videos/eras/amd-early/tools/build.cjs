// 单文件打包。校对稿、音色示例和实物索引过期时停止，避免审到旧版。
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const D=path.resolve(__dirname,'..');process.chdir(D);
const {FFMPEG}=require('../../../../kit/tools/lib');
const {snapshot}=require('../../../../kit/tools/script-review');
const project=require('../project.json'), auditions=require('../out/voices.json'),opening=require('../out/opening.json');
const {hash,content,estimate}=snapshot(D,project,'zh');
const read=f=>fs.readFileSync(f,'utf8');
const uri=(f,format)=>'data:'+format+';base64,'+fs.readFileSync(f).toString('base64');
const fontKeys=['Sans','Song','I','M'];
let fonts='',ofl='';
require('../../../../kit/assets.json').fonts.slice(0,4).forEach(({file},i)=>{
 const key=file.split('.')[0];
 fonts+='@font-face{font-family:'+fontKeys[i]+';src:url('+uri('out/subset/'+key+'.woff2','font/woff2')+') format("woff2");font-weight:100 900;font-display:swap}\n';
 ofl+=read('out/subset/'+key+'.txt')+'\n';
});
assert.equal(hash,require('../review/approval.json').languages.zh.content_sha256);
assert.ok(read('review/script.zh.'+hash+'.md').includes(content.title));
const prior=read('review/'+fs.readdirSync('review').find(x=>x.startsWith('script.zh.4fff3fa6')));
for(const [k,cap] of auditions.cues)assert.ok(prior.includes('| '+k+' | '+cap+' |'));
assert.equal(opening.samples[0].id,project.tts.voice.zh);
assert.equal(opening.samples[0].speed,project.tts.speed.zh);
for(const [k,cap,tts] of opening.cues){
 assert.equal(cap,estimate.cues[k].cap);assert.equal(tts,estimate.cues[k].tts);
}
function encode(file){
 const full='out/audition/'+file;
 const pcm=cp.execFileSync(FFMPEG(),['-loglevel','error','-i',full,'-ac','1','-ar','8000','-f','s16le','pipe:1'],{maxBuffer:3000000,windowsHide:true});
 const buffer=new Int16Array(pcm.buffer,pcm.byteOffset,pcm.length/2);
 const peaks=Array.from({length:62},(_,i)=>{
   let from=Math.floor(i*buffer.length/62),to=Math.floor((i+1)*buffer.length/62),p=0;
   for(let j=from;j<to;j++)p+=buffer[j]**2;
   return Math.sqrt(p/(to-from));
 });
 const top=Math.max(...peaks);
 assert.ok(top>90 && buffer.length>15*8000);
 return {src:uri(full,'audio/mpeg'),seconds:buffer.length/8000,wave:peaks.map(max=>Math.round(3+max/top*34))};
}
const audio={};
auditions.samples.forEach((s,i)=>audio['V'+(i+1)]={...s,...encode(s.file)});
for(let j=1;j<=3;j++)audio['M'+j]=encode('m'+j+'.mp3');
const take=encode(opening.samples[0].file);
const frames={};
for(const prefix of 'ABC')for(let i=1;i<=(prefix==='A'?5:3);i++){
 const key=prefix+i, file='out/frames/'+key+'.jpg';
 for(const src of ['frames.js','frames.css','fossil.js']){
   assert.ok(fs.statSync(file).mtimeMs>=fs.statSync('src/design/'+src).mtimeMs,'请先重出关键帧');
 }
 frames[key]=uri(file,'image/jpeg');
}
const photos=require('../research/photos.json').map(([key,file,author,lic,title])=>({
 author,lic,title,page:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file),
 license:lic.startsWith('CC')?'https://creativecommons.org/licenses/'+lic.slice(3).toLowerCase().replace(' ','/')+'/':'',
 src:uri('out/contact/'+key+'.jpg','image/jpeg')
}));
// 从事实表提取原文直达链接。
const facts=read('research/FACTS.md');
const sources=Array.from(facts.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g),m=>[m[2],m[1]]);
const ref=(pattern,label)=>{
 const hit=sources.find(([url])=>url.includes(pattern));assert.ok(hit,pattern);return [hit[0],label];
};
const refs=[
 ['秋叶原的第一夜',[ref('990817','开门前的五秒'),ref('990821','当周货架与外壳标记'),ref('990813','当时唯一一款主板')]],
 ['速龙与奔腾',[ref('16377','《互联网周刊》· 速龙'),ref('k7.1000','AMD · 3 月 6 日'),ref('sp030800','英特尔 · 3 月 8 日'),ref('20010827','2 GHz 奔腾 4'),ref('67382','中关村在线 · 七千元装机帖'),ref('091054','两款 XP 规格')]],
 ['AMD64',[ref('1324252','皓龙的来历'),ref('24659','内存控制器'),ref('1469/18','三台机器的游戏实测'),ref('20050221','奔腾 4 的新指令'),ref('2005/04/25','Windows XP x64'),ref('107077','微软工程师谈 AMD64')]],
 ['速龙的高峰',[ref('0506/20','咖啡馆里的双核演示'),ref('348452/2','演示现场图报'),ref('6142172','速龙 FX-60 与奔腾 955'),ref('737872','戴尔采用皓龙')]],
 ['酷睿 2 上市',[ref('592/seite-19','办公、游戏、多媒体与渲染'),ref('318368','鼎好 · 7 月 24 日'),ref('000652873','中关村 · 7 月 29 日'),ref('etc_core2midnight','八月的午夜发售')]],
 ['羿龙与开核',[ref('0615520716','桌面四核羿龙'),ref('quad-core-performance','两种四核设计'),ref('2273-3','第四核稳定性测试')]],
 ['农机时代',[ref('2551749','铁盒与白纸盒'),ref('49686','AMD · FX 数据表'),ref('3043-4','模块结构'),ref('1581/seite-29','三款处理器的渲染成绩'),ref('1741/11','单线程与多线程'),ref('586-amd','打桩机实测'),ref('54657','压路机与 A 系列'),ref('detail/664','挖掘机的桌面首发'),ref('1187-intel','英特尔十核旗舰')]],
 ['锐龙的第一夜',[ref('detail/750','AMD · 锐龙首发定价'),ref('now-and-zen','同频渲染对比'),ref('1047509','雨后的秋叶原'),ref('1445576','三家店的主板库存')]]
];
const paragraphs=require('../src/js/script').SCRIPT.flatMap(s=>s.cues.filter(c=>c[2].paragraph).map(c=>c[0]));
const data={...content,hash,frames,photos,audio,refs,ofl,credits:project.credits,total:estimate.total,spoken:auditions.cues.map(row=>row[1]).join(''),
 edition:project.review.edition,selected:project.review.selected,take,paragraphs,
 scenes:content.scenes.map((s,i)=>({...s,start:estimate.scenes[i].start}))};
const design=f=>read('src/design/'+f);
const page=design('review.html').replace('/*STYLE*/',()=>design('review.css')).replace('/*FONTS*/',()=>fonts)
 .replace('/*SCRIPT*/',()=>design('review.js')+'\n'+design('review-actions.js'))
 .replace('<!--DATA-->',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
assert.ok(!page.includes('\ufffd')&&!page.includes('<!--DATA-->'));
fs.writeFileSync('out/audition/index.html',page);
console.log('已打包',hash,Math.round(estimate.total)+'s',Object.keys(audio).length+' 段首轮声音和三稿开场',Math.round(Buffer.byteLength(page)/1048576*10)/10+' MiB');
