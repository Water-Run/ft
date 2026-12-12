// 从原图排版一套适合离线内嵌的图片索引。保留画幅，来源见 photos.json。
const {pathToFileURL}=require('node:url'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const {CHROME}=require('../../../../kit/tools/lib');
async function run(){
 const b=await require('puppeteer-core').launch({headless:true,executablePath:CHROME()});
 try{
   const tab=await b.newPage();
   fs.mkdirSync('out/contact',{recursive:true});
   for(const [key,file] of require('../research/photos.json')){
     fs.writeFileSync('out/contact/item.html','<style>body{margin:0}img{display:block;width:100%;height:100%}</style><img src="../../research/_src/'+file+'">');
     await tab.goto(pathToFileURL(path.resolve('out/contact/item.html')).href+'?id='+key);
     const [w,h]=await tab.evaluate(async()=>{const i=document.images[0];await i.decode();return [i.naturalWidth,i.naturalHeight]});
     const ratio=Math.min(1,960/w,850/h);
     await tab.setViewport({width:Math.round(w*ratio),height:Math.round(h*ratio)});
     await tab.screenshot({path:'out/contact/'+key+'.jpg',quality:89,type:'jpeg'});
   }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
