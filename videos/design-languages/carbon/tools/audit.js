// node tools/audit.js .  在本片目录执行。补查 SVG 的真实字框和场景端点、抽样逆序 seek、片尾。
const lib=require('../../../../kit/tools/lib');
const {COLLECT}=require('../../../../kit/tools/inspect');
const {screenProblems}=require('../../../../kit/tools/credits');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const path=require('node:path');
const fs=require('node:fs');
function examine() {
  const labels=[];
  for(const el of document.querySelectorAll('.scene svg text, .scene .label')) {
    const r=el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    let op=1,cut=false;
    for(let parent=el;parent;parent=parent.parentElement) {
      op*=+getComputedStyle(parent).opacity;
      const mask=parent.getAttribute('clip-path')?.match(/url\(#([^)]+)\)/);
      if(mask) {
        const rect=document.getElementById(mask[1])?.firstElementChild, tx=parent.getScreenCTM();
        if(!rect||!tx) continue;
        const box=rect.getBBox();
        const x=tx.e+tx.a*box.x,y=tx.f+tx.d*box.y;
        if(r.left<x-1||r.right>x+box.width*tx.a+1||r.top<y-1||r.bottom>y+box.height*tx.d+1) cut=true;
      }
    }
    if(op<.86 || cut) continue;
    // 跳过已被不透明底板挡住的旧字（选区、主题的两层和擦除遮罩）。
    const cx=(r.left+r.right)/2, cy=(r.top+r.bottom)/2;
    const hit=document.elementsFromPoint(cx,cy);
    const pos=hit.indexOf(el);
    if(pos>0 && hit.slice(0,pos).some(x=>x.tagName==='rect' && getComputedStyle(x).fill!=='none'
      && +getComputedStyle(x).opacity>.98 && !x.closest('defs'))) continue;
    const size=parseFloat(getComputedStyle(el).fontSize)*(el.getScreenCTM?.().a||1);
    const text=el.textContent.trim();
    if(!text) continue;
    labels.push({x:r.left,y:r.top+r.height*.155,X:r.right,Y:r.bottom-r.height*.155,text,size});
  }
  const problems=[];
  for (const [i,a] of labels.entries()) {
    if(a.X>1861||a.x<59||a.y<0||a.Y>965) problems.push('边界 '+a.text);
    if(a.size<27.9) problems.push('小字 '+a.text);
    for(const b of labels.slice(i+1)){
      if (Math.min(a.X,b.X)>Math.max(a.x,b.x)+3 && Math.min(a.Y,b.Y)>Math.max(a.y,b.y)+3)
        problems.push('邻接 '+a.text+' / '+b.text);
    }
  }
  return [...new Set(problems)];
}

(async()=>{
  const {L}=lib.layout('zh'),{server,base}=await lib.startServer();
  let browser;
  try{
    const session=await lib.openPage(base,{lang:'zh'}); browser=session.browser;
    const {page,logs}=session;
    const results=new Map();
    const shots=path.join(lib.needVideo(),'out','audition','remake');
    fs.mkdirSync(shots,{recursive:true});
    const anchors=['o3','o9','a8','b11','c8','c11','d10','e7','e15','credits'];
    const digests=new Map(), html=new Map();
    const visible=()=>page.evaluate(()=>[...document.querySelectorAll('.scene,#caption,.gate')]
      .filter(el=>getComputedStyle(el).display!=='none').map(el=>[el.id,el.className,getComputedStyle(el).visibility,getComputedStyle(el).opacity,el.innerHTML].join('|')).join(''));
    for(const id of anchors){
      const c=L.cues[id], time=c.silent?c.start+5.8:c.end-.10;
      await page.evaluate(t=>window.seek(t),time);
      if(c.silent) assert.deepEqual(screenProblems(lib.PROJECT(),'zh',[await page.evaluate(COLLECT)]),[]);
      const shot=await page.screenshot({type:'png',path:path.join(shots,id+'.png')});
      digests.set(time,crypto.createHash('sha256').update(shot).digest('hex'));
      html.set(time,await visible());
    }
    for(let i=0;i<L.total*4;i++){
      const t=i/4;
      const sc=L.scenes.find(s=>s.start<=t&&s.end>t);
      if(sc.chap&&t<sc.first) continue;
      await page.evaluate(v=>window.seek(v),t);
      const errs=await page.evaluate(examine);
      for(const key of errs) {
        const arr=results.get(key)||[]; arr.push(t);results.set(key,arr);
      }
    }
    const findings=[];
    for (const [key,arr] of results) {
      const groups=[];
      for(const v of arr) {
        if(!groups.length||v>groups.at(-1).at(-1)+.26) groups.push([]);
        groups.at(-1).push(v);
      }
      for (const g of groups) findings.push({name:key,start:g[0],end:g.at(-1)});
    }
    const dest=path.join(lib.needVideo(),'out','zh','audit.json');
    fs.writeFileSync(dest,JSON.stringify(findings,null,2));
    console.log('持续 0.5 秒以上的字框问题（含有意缩小处）');
    for(const f of findings.filter(x=>x.end-x.start>=.5)) console.log(f.start,f.end,f.name);
    const changed=[];
    for (const [time,digest] of [...digests].reverse()){
      await page.evaluate(t=>window.seek(t),time);
      const now=await visible(), was=html.get(time);
      if(now!==was){
        let i=0;while(now[i]===was[i])i++;
        console.log('差异',was.slice(i-30,i+75),now.slice(i-30,i+75));
        throw new Error('逆序跳转后可见 DOM 不同 '+time);
      }
      const key=anchors[[...digests.keys()].indexOf(time)];
      const shot=await page.screenshot();
      if(crypto.createHash('sha256').update(shot).digest('hex')!==digest){
        fs.writeFileSync(path.join(shots,key+'-rev.png'),shot);
        changed.push(key);
      }
    }
    assert.deepEqual(changed,[],'逆序跳转后 PNG 不同，请复核 '+changed.join(','));
    console.log('逆序跳转像素一致',anchors.length,'帧。片尾名单齐全。所有候选字框存于 out/zh/audit.json');
    assert.deepEqual(logs.filter(l=>/pageerror|no cue|word not in cue|http 4|requestfailed/.test(l)),[]);
  } finally {
    if(browser) await browser.close();
    server.close();
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
