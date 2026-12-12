// 三期联合审片打包。根目录 npm ci 后从任何目录执行。
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../..'),base=path.resolve(__dirname,'..');
const {CHROME}=require('../../../../kit/tools/lib'),{snapshot}=require('../../../../kit/tools/script-review');
const dirs=['eras/amd-early','eras/amd-bulldozer-era','silicon-history/amd-ryzen'].map(x=>path.join(root,'videos',x));
const txt=f=>fs.readFileSync(f,'utf8'),uri=(f,m='image/jpeg')=>'data:'+m+';base64,'+fs.readFileSync(f).toString('base64');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(x=>String(x).padStart(2,'0')).join(':');
process.chdir(base);
(async()=>{
 const browser=await require('puppeteer-core').launch({headless:true,executablePath:CHROME(),args:['--allow-file-access-from-files']});
 try{
 const tab=await browser.newPage(),errors=[],sheets=[],ids=[];
 tab.on('pageerror',e=>errors.push(e.message));tab.on('requestfailed',r=>errors.push(r.url().split('/').at(-1)));
 await tab.setViewport({width:1920,height:1080});
 for(const [i,d] of dirs.entries()){
  const p=require(d+'/project.json'),{estimate:l,source,hash}=snapshot(d,p,'zh'),r=require(d+'/review/approval.json').languages.zh;
  const opt=p.trilogy,photos=require(d+'/research/photos.json'),photo=Object.fromEntries(photos.map(([k,f])=>[k,f]));
  assert.equal(hash,r.content_sha256);assert.equal(r.status,'pending');
  for(const [key,cap,tts] of require(d+'/out/opening.json').cues){assert.equal(l.cues[key].cap,cap);assert.equal(l.cues[key].tts,tts)}
  const stem=d+'/out/frames/',pics=[];
  for(let j=0;j<3;j++){
   let inject=JSON.stringify({photo,part:i,frameNo:j,years:opt.years,cue:l.cues,title:p.titles.zh});
   const html='<!doctype html><meta charset="utf-8"><style>'+txt('src/design/frames.css')+'</style><body><script>Object.assign(window,'+inject+')</script><script src="../../src/js/data.js"></script><script>'+txt('src/design/fossil.js')+txt('src/design/frames.js').split('const pages=')[0].replace("caption(\'c22\')","caption(\'c21\')").replace("caption(\'g21\')","caption(\'b16\')")+txt('src/design/series.js')+'</script>';
   fs.writeFileSync(stem+'series.html',html);
   await tab.goto(pathToFileURL(stem+'series.html').href+'?p='+i+j);
   await tab.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,x=>x.decode()))});
   const pic=stem+'joint'+j+'.jpg';await tab.screenshot({path:pic,type:'jpeg',quality:93});pics.push(uri(pic));ids.push(path.relative('out',pic).replaceAll('\\','/'));
  }
  let copy='',n=0;
  for(const sc of source.SCRIPT){
   if(sc.id==='credits')continue;
   const t=sc.chap?.[1]||(sc.id==='open'?'序幕':'尾声');
   copy+='<h3><time>'+clock(l.scenes.find(v=>v.id===sc.id).start)+'</time>'+esc(t)+'</h3>';
   let started=false;
   for(const [k,s,a] of sc.cues){
    if(!s)continue;
    assert.ok(l.cues[k].d<=6&&s.replace(/[^\x00-\x7f]/g,'ee').length<=52);
    if(a.paragraph){copy+=(started?'</p>':'')+'<p>';started=true}
    copy+='<span class="cue" data-id="'+k+'"><sup>'+k+'</sup>'+esc(s)+'</span>';n++;
   }copy+='</p>';
  }
  const info=photos.map(([key,file,author,lic,name])=>'<a href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)+'" target="_blank" rel="noreferrer">'+esc(name)+' · '+esc(author)+' · '+esc(lic)+'</a>').join('<br>');
  const links=[...txt(d+'/research/FACTS.md').matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)].filter(m=>!m[1].includes('MATERIALS')).map(m=>'<a href="'+esc(m[2])+'" target="_blank" rel="noreferrer">'+esc(m[1])+'</a>');
  sheets.push({title:p.titles.zh,hash,part:i+1,years:opt.years,theme:opt.theme,n,edition:p.review.edition,clock:clock(Math.round(l.total)),pics,copy,info,links:[...new Set(links)].join('　'),music:uri(d+'/out/audition/m'+(i+1)+'.mp3','audio/mpeg'),voice:uri(d+'/out/audition/opening-mix.mp3','audio/mpeg')});
  console.log(i+1,hash,n,l.total);
 }
 if(errors.length)throw Error(errors.join(' '));
 fs.writeFileSync('out/plates3.html','<style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px}img{width:100%}</style>'+ids.map(x=>'<img src="'+x+'">').join(''));
 await tab.setViewport({width:1334,height:755});await tab.goto(pathToFileURL(path.resolve('out/plates3.html')).href);
 await tab.screenshot({path:'out/plates3.jpg',fullPage:true,type:'jpeg',quality:87});
 if(!fs.existsSync('src/design/trilogy.html'))return;
 const body=txt('src/design/trilogy.html').replace('/*PAYLOAD*/',()=>JSON.stringify(sheets).replaceAll('<','\\u003c'));
 for(let i=0;i<3;i++)fs.writeFileSync(dirs[i]+'/out/audition/index.html',body.replace('/*FIRST*/',String(i)));
 await tab.setViewport({width:1320,height:840});await tab.goto(pathToFileURL(path.resolve('out/audition/index.html')).href);
 for(const [i,p] of sheets.entries()){
  await tab.click('#selector button:nth-child('+(i+1)+')');
  assert.equal(await tab.$$eval('.cue',v=>v.length),p.n);
  await tab.evaluate(async()=>{await Promise.all([...document.images].filter(x=>x.src).map(x=>x.decode()));for(const a of document.querySelectorAll('audio')){await a.play();a.pause();if(!(a.duration>18))throw Error('audio')}});
  for(const width of [390,1320]){await tab.setViewport({width,height:840});assert.ok(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 }
 await tab.click('#selector button');await tab.screenshot({path:'out/trilogy.jpg',quality:83});
 if(errors.length)throw Error(errors.join(' '));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
