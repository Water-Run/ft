// 一份独立的三期联审页。随页携带图、音、字体及署名，脚本与哈希只读项目快照。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {CHROME}=require('../../../../kit/tools/lib');
const {base,out,dirs,collect}=require('./reading.cjs');
process.chdir(base);
const text=f=>fs.readFileSync(f,'utf8');
const uri=(f,mime='image/jpeg')=>'data:'+mime+';base64,'+fs.readFileSync(f).toString('base64');
const ids=[
 ['','a10','b9','c19','e9'],
 ['','o10','a14','b15','c12'],
 ['','o11','c4','e5','f3']
];
const labels=[
 ['片头 · 速龙 XP','第七代处理器','巴顿与二级缓存','内存控制器搬家','酷睿 2 反超'],
 ['片头 · FX-8350','顶盖上的 FX','推土机的共享模块','八路同时渲染','220 瓦的旗舰'],
 ['片头 · 5800X3D','第一代锐龙','顶盖下的三片硅','两层缓存','AM5 插座']
];
async function render(tab,films){
 const contact=[];
 await tab.setViewport({width:1920,height:1080});
 for(const [i,v] of films.entries()){
  const photo=Object.fromEntries(require(v.dir+'/research/photos.json').map(([k,f])=>[k,f]));
  const stem=v.dir+'/out/frames/';
  fs.mkdirSync(stem,{recursive:true});
  const cue=require(v.dir+'/src/js/script').layoutScript({}).cues;
  for(const [frameNo,subject] of ids[i].entries()){
   const data={photo,part:i,frameNo,years:v.meta.years,cue,title:v.title,subject};
   if(subject)assert.ok(cue[subject].cap);
   const lib=text('src/design/frames.js').split('const pages=')[0].replace(/caption\('[^']+'\)/g,'caption(subject)');
   const html='<!doctype html><meta charset="utf-8"><style>'+text('src/design/frames.css')+
    '.A .caption span{background:#151918}</style><body><script>Object.assign(window,'+JSON.stringify(data)+
    ')</script><script src="../../src/js/data.js"></script><script>'+text('src/design/fossil.js')+lib+text('src/design/series.js')+'</script>';
   fs.writeFileSync(stem+'series.html',html);
   await tab.goto(pathToFileURL(stem+'series.html').href+'?id='+i+frameNo);
   const overflow=await tab.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all(Array.from(document.images,x=>x.decode()));
    if(!document.body.innerText.trim())throw Error('画面为空');
    return [...document.body.querySelectorAll('div')].filter(el=>el.firstChild?.nodeType===3).filter(el=>{
     const r=el.getBoundingClientRect();return r.x<0||r.right>1921||r.bottom>1081||el.scrollWidth>el.clientWidth+2;
    }).map(el=>el.innerText);
   });
   assert.deepEqual(overflow,[]);
   const pic=stem+'joint'+frameNo+'.jpg';
   await tab.screenshot({path:pic,type:'jpeg',quality:91});
   contact.push(path.relative('out',pic).replaceAll('\\','/'));
  }
 }
 fs.writeFileSync('out/plates3.html','<style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;background:#efece4}img{width:100%}</style>'+ids[0].flatMap((_,j)=>dirs.map((_,i)=>'<img src="'+contact[i*5+j]+'">')).join(''));
 await tab.setViewport({width:1380,height:735});
 await tab.goto(pathToFileURL(path.resolve('out/plates3.html')).href);
 await tab.screenshot({path:'out/plates3.jpg',fullPage:true,type:'jpeg',quality:85});
}
function compile(films){
 const bundle=films.map(({dir,project,meta,title,hash,sections,total},i)=>{
  const audio=key=>uri(dir+'/out/audition/'+key+'.mp3','audio/mpeg');
  const pictures=ids[i].map((id,j)=>({id,name:labels[i][j],src:uri(dir+'/out/frames/joint'+j+'.jpg')}));
  const refs=new Map();
  for(const [,name,url] of text(dir+'/research/FACTS.md').matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g))if(!refs.has(url))refs.set(url,name);
  const cue=require(dir+'/src/js/script').layoutScript({}).cues;
  const samples=['opening','outro'].map(k=>{
   const sample=require(dir+'/out/'+k+'.json');
   for(const [key,cap,tts] of sample.cues){
    assert.equal(cue[key].cap,cap);assert.equal(cue[key].tts,tts);
   }
   assert.equal(sample.samples[0].id,project.tts.voice.zh);
   return sample.cues.map(c=>c[1]).join('');
  });
  const clips={opening:audio('opening-mix'),dry:audio('opening-v1'),tail:audio('outro-mix'),score:audio('score')};
  const cut=i<2?{...require(dir+'/out/audition/seam.json'),src:audio('seam')}:null;
  const photos=require(dir+'/research/photos.json').map(a=>a.slice(0,5));
  console.log(i+1,hash.slice(0,8),total);
  return {meta,title,hash,sections,total,photos,pictures,clips,samples,cut,refs:[...refs],edition:project.review.edition};
 });
 const fonts=['NotoSansSC','NotoSerifSC','Inter','JetBrainsMono'],family=['Sans','Song','I','M'];
 const css=fonts.map((k,i)=>'@font-face{font-family:'+family[i]+';font-weight:100 900;src:url('+uri('out/subset/'+k+'.woff2','font/woff2')+') format("woff2")}').join('\n');
 const licenses=fonts.map(k=>[k,text('out/subset/'+k+'.txt')]);
 const payload=JSON.stringify({bundle,licenses}).replaceAll('<','\\u003c');
 const html=text('src/design/trilogy.html')
  .replace('/*STYLES*/',()=>css+text('src/design/trilogy.css'))
  .replace('/*CODE*/',()=>text('src/design/trilogy.js'))
  .replace('/*PAYLOAD*/',()=>payload);
 for(const [i,d] of dirs.entries())fs.writeFileSync(d+'/out/audition/index.html',html.replace('/*FIRST*/',String(i)));
 console.log('HTML',fs.statSync(out+'/index.html').size);
}
(async()=>{
 const films=collect();
 if(!process.argv.includes('--reuse')){
  const browser=await require('puppeteer-core').launch({headless:true,executablePath:CHROME(),args:['--allow-file-access-from-files']});
  try{
   const tab=await browser.newPage(),errors=[];
   tab.on('pageerror',e=>errors.push(e.message));tab.on('requestfailed',r=>errors.push(r.url().split('/').at(-1)));
   await render(tab,films);assert.deepEqual(errors,[]);
  }finally{await browser.close()}
 }
 if(!process.argv.includes('--frames'))compile(films);
})().catch(e=>{console.error(e);process.exitCode=1});
