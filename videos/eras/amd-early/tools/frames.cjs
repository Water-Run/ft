const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url');
const D=path.resolve(__dirname,'..');
process.chdir(D);
const lib=require('../../../../kit/tools/lib');
const puppeteer=require('puppeteer-core');
const {snapshot}=require('../../../../kit/tools/script-review');
const project=require('../project.json');
const {estimate}=snapshot(D,project,'zh');
const names=Object.fromEntries(require('../research/photos.json').map(([key,file])=>[key,file]));
const ids=['A1','B1','C1','A2','B2','C2','A3','B3','C3','A4','A5'];
const local=f=>pathToFileURL(path.resolve(f)).href;
(async()=>{
  fs.mkdirSync('out/frames',{recursive:true});
  const b=await puppeteer.launch({executablePath:lib.CHROME(),headless:true,args:['--allow-file-access-from-files','--disable-background-networking']});
  try {
    const tab=await b.newPage(),errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    tab.on('requestfailed',r=>errors.push(r.url().split('/').at(-1)));
    await tab.setViewport({width:1920,height:1080});
    for (let id of ids){
      const boot=JSON.stringify({photo:names,frame:id,cue:estimate.cues,title:project.titles.zh});
      fs.writeFileSync('out/frames/stage.html',`<!doctype html><meta charset="utf-8"><base href="../../src/design/"><link rel="stylesheet" href="frames.css"><body><script>Object.assign(window,${boot})</script><script src="../js/data.js"></script><script src="fossil.js"></script><script src="frames.js"></script>`);
      await tab.goto(local('out/frames/stage.html')+'?id='+id);
      const issues=await tab.evaluate(async()=>{
        await document.fonts.ready;
        await Promise.all(Array.from(document.images,i=>i.decode()));
        return Array.from(document.querySelectorAll('div')).filter(d=>d.firstChild?.nodeType===3).flatMap(d=>{
          let r=d.getBoundingClientRect();
          return r.left<59||r.right>1861||r.bottom>968||r.top<0?[d.innerText,r.left,r.right,r.bottom]:[];
        });
      });
      if(issues.length)console.log(id,issues);
      if(errors.length)throw new Error(errors.join(', '));
      await tab.screenshot({path:'out/frames/'+id+'.jpg',quality:95,type:'jpeg'});
    }
    fs.writeFileSync('out/frames/view.html','<meta charset="utf-8"><style>body{margin:0;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:#999}img{width:100%}</style>'+ids.map(id=>'<img src="'+id+'.jpg">').join(''));
    await tab.setViewport({width:1734,height:982});
    await tab.goto(local('out/frames/view.html'));
    await tab.screenshot({path:'out/frames/all.jpg',type:'jpeg',quality:93,fullPage:true});
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
