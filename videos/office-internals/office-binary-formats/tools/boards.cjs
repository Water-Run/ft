'use strict';
// 五集的静帧工具。独立于成片引擎，不加载或修改项目的配音与时间线。
const fs=require('node:fs'), path=require('node:path');
const { pathToFileURL }=require('node:url');
const puppeteer=require('puppeteer-core');
const { CHROME }=require('../../../../kit/tools/lib');
const catalog=require('../../../../kit/tools/catalog');
const { snapshot }=require('../../../../kit/tools/script-review');
const series=path.resolve(__dirname,'../..');
const videos=catalog.load().videos.filter(v=>v.series===path.basename(series));
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
function load({slug}, index) {
  const dir=path.join(series,slug), out=path.join(dir,'out/audition');
  const source=snapshot(dir,read(path.join(dir,'project.json')),'zh');
  const approval=read(path.join(dir,'review/approval.json')).languages.zh;
  const script=`script.zh.${source.hash}.md`;
  if (!fs.existsSync(path.join(dir,'review',script))) throw Error(`先导出当前校对稿 ${slug}`);
  const voices=read(path.join(out,'voices.json'));
  const spoken=voices.ids.map(k=>source.estimate.cues[k].tts).join('');
  if (spoken!==voices.text) throw Error(`先更新试听 ${slug}`);
  const music=read(path.join(out,'music.json'));
  if (voices.samples.length!==5 || music.length!==3) throw Error('试听数量不全');
  for(const item of [...voices.samples,...music]) {
    if (!fs.existsSync(path.join(out,item.file))) throw Error(item.file);
  }
  require(path.join(dir,'src/js/data.js'));
  const frames=require('./frames.cjs')({episode:index+1, source, log:globalThis.OFFICE,
    render:require(path.join(dir,'src/design/frames.cjs'))});
  return {slug,dir,out,source,script,voices,music,frames,status:approval.status};
}
async function check(page) {
  return page.evaluate(async()=>{
    await Promise.all([document.fonts.ready, ...Array.from(document.images,img=>img.decode())]);
    const problems=[];
    for (const el of document.querySelectorAll('body *')) {
      const box=el.getBoundingClientRect();
      if (el.scrollHeight>el.clientHeight+2 && getComputedStyle(el).overflowY==='hidden'){
          problems.push([el.className,'纵向裁切',el.scrollHeight-el.clientHeight]);
        }
        if (box.left < -1 || box.right>1921 || box.top<0 || box.bottom>1081 ||
          el.scrollWidth>el.clientWidth+3 && el.clientWidth>0 && el.tagName!=='IMG') {
        problems.push([el.className,el.textContent.slice(0,32),el.scrollWidth-el.clientWidth]);
      }
    }
    return problems;
  });
}
async function render(browser,video) {
  const {out,frames,slug}=video, page=await browser.newPage();
  await page.setViewport({width:1920,height:1080});
  fs.copyFileSync(path.join(__dirname,'frames.css'),path.join(out,'frames.css'));
  for (const frame of frames) {
    const file=path.join(out,frame.key+'.html');
    fs.writeFileSync(file,frame.html);
    await page.goto(pathToFileURL(file).href);
    const issues=await check(page);
    if (issues.length) throw Error(slug+' '+frame.key+' 布局越界 '+JSON.stringify(issues));
    await page.screenshot({path:path.join(out,frame.key+'.png')});
  }
  await page.close();
}
(async()=>{
  const browser=await puppeteer.launch({executablePath:CHROME(),headless:true});
  try{
    const records=videos.map(load);
    for(const video of records) await render(browser,video);
    console.log(`${records.length} 集，${records.length*4} 张关键帧`);
    if (fs.existsSync(path.join(__dirname,'review.cjs'))) require('./review.cjs')(records);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
