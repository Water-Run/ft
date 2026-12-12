// 丝印、照片和字幕共用实测时间轴。插画使用原始画幅，计量文字由浏览器排字。
const Press=(()=>{
 const C={bg:'#053e35',black:'#071f1c',pine:'#0a5045',circuit:'#226857',mint:'#84bc9e',acid:'#d5f585',cream:'#fff9df',paper:'#efe5c7',brass:'#ebbe6a',blue:'#9ed5fc',red:'#b64e30',olive:'#474d3e'};
 const imgs={},entries={},txtPool=new WeakMap();
 const {bg,black,pine,circuit,mint,acid,cream,paper,brass,blue,red,olive}=C;
 const PI=Math.PI,spin=2*PI,db=window.records;
 let g,layer,pos,time,start,len,q,age,section,clock;
 function load(){
  window.PENDING=window.PENDING||[];
  const read=(k,url)=>{let a=new Image();imgs[k]=a;a.src=url;window.PENDING.push(a.decode())};
  for(const o of ALBUM){entries[o.id]=o;read(o.id,'media/'+o.id+'.jpg')}
  read('fossil','data:image/svg+xml;charset=utf-8,'+encodeURIComponent(skeleton(acid,bg).replace('width="100%" height="100%"','width="1840" height="568"')));
 }
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,spin);g.fill()}
 function poly(pts,c){g.fillStyle=c;g.beginPath();for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);g.closePath();g.fill()}
 function line(x,y,X,Y,c,w=3){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function outline(x,y,w,h,c,d=3){g.strokeStyle=c;g.lineWidth=d;g.strokeRect(x,y,w,h)}
 function route(p,c,w=4){g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function draw(path,c){g.fillStyle=c;g.fill(new Path2D(path))}
 function within(x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore()}
 function at(x,y,scale,fn,turn=0){g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(turn);fn();g.restore()}
 // 实物上的印字和示意图内嵌刻度，使用局部坐标。独立说明见 text()。
 function mark(s,x,y,sz,c=cream,style='700',align='left',family='Inter',mw=1600){
  g.font=style+' '+sz+'px "'+family+'","Sans SC"';g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(String(s),x,y,mw);
 }
 function text(s,x,y,sz,c=cream,w=750,weight=650,align='left',font='Inter',alpha=1,sheet=(c===bg||c===olive||c===red)?paper:'transparent'){
  const cache=txtPool.get(layer);
  let el=cache[pos];
  if(!el){el=h('div','letter',layer);cache.push(el)}
  pos++;
  if(el.textContent!==String(s))el.textContent=String(s);
  const f='"'+font+'","Sans SC"';
  g.font=weight+' '+sz+'px '+f;
  const fit=Math.min(sz,Math.floor(sz*(w-1)/Math.max(1,g.measureText(String(s)).width)*10)/10);
  const spec='left:'+x+'px;top:'+y+'px;width:'+w+'px;font-size:'+fit+'px;font-family:'+f+';font-weight:'+weight+';color:'+c+';background-color:'+sheet+';text-align:'+align+';opacity:'+alpha;
  if(el._p!==spec){el.style.cssText=spec;el._p=spec}
  el.hidden=false;
 }
 function photo(k,x,y,w,h,pan=.5,vertical=.5,fit=false){
  const a=imgs[k],r=fit?Math.min(w/a.naturalWidth,h/a.naturalHeight):Math.max(w/a.naturalWidth,h/a.naturalHeight);
  const W=r*a.naturalWidth,H=r*a.naturalHeight;
  within(x,y,w,h,()=>g.drawImage(a,x+(w-W)*pan,y+(h-H)*vertical,W,H));
 }
 function stamp(k,x,y,w,light=false){const m=entries[k];text(m.author+'   /   '+m.license,x,y,28,light?bg:cream,w,535,'left','Mono')}
 const rise=(v)=>{v=clamp(v);return v*v*(3-2*v)};
 const since=(k,delta=0)=>time-T(k)-delta;
 const prog=(k,d=.6,delta=0)=>rise(since(k,delta)/d);
 const got=k=>time>=T(k);
 const pulse=(speed=1,delay=0)=>((age*speed+delay)%1+1)%1;
 function via(x,y,r=8,color=brass){circ(x,y,r,color);circ(x,y,r*.52,black)}
 function bus(x,y,X,Y,n=6,col=circuit){
  const sign=X>x?1:-1,dy=Y-y,dd=Math.abs(dy);
  for(let j=0;j<n;j++){
   const off=j*14,p=x+(X-x)*.4-sign*j*6;
   route([x,y+off,p,y+off,p+dd*sign,Y+off,X,Y+off],col,4);
   via(X,Y+off,5.5);
  }
 }
 function edge(color=bg){
  rect(-60,0,2040,968,color);
  bus(-45,36,347,120,5);bus(1960,855,1541,777,6);
  for(let j=0;j<14;j++)rect(91+j*35,924,25,48,brass);
  via(1853,64,18);via(61,875,17);
 }
 function rail(tag,note='结构示意',light=false){
  const c=light?bg:cream;
  text(tag,92,56,38,light?bg:acid,935,730);
  text(note,1060,59,31,c,765,530,'right','Mono');
  rect(92,121,1735,3,light?'#b1aa91':circuit);
 }
 function chipBoard(x,y,size,pins=14){
  const k=size/430;
  at(x,y,k,()=>{
   rect(0,13,430,430,black);rect(0,0,430,430,circuit);
   outline(8,8,414,414,mint);
   for(let j=0;j<pins;j++){
    const a=24+j*382/(pins-1);
    rect(a-6,15,12,36,brass);rect(a-6,378,12,36,brass);
    rect(15,a-6,36,12,brass);rect(378,a-6,36,12,brass);
   }
   poly([59,59,114,59,59,114],cream);
   for(let i=0;i<6;i++){rect(144+35*i,61,20,12,paper);rect(122+35*i,352,20,12,paper)}
   rect(86,86,258,258,black);outline(89,89,252,252,brass);
  })
 }
 function headline(s,x=95,y=180,w=1650,size=80){text(s,x,y,size,cream,w,815)}
 function flare(x,y,x2,y2,f,c=acid,r=10){
  const k=clamp(f);circ(lerp(x,x2,k),lerp(y,y2,k),r,c);
 }
 function hud(engine,sc,t,u){
  const index=L.scenes.indexOf(sc);
  if(index===0||!sc.chap)return;
  const tt=clamp((t-sc.start)/sc.lead);
  if(tt>=1)return;
  const fade=1-rise((tt-.68)/.31);
  edge();
  const cut=rise(tt/.38);
  bus(0,660,1530,814,6);
  for(let i=0;i<16;i++){const sx=1040+42*i,sy=94+i*21;route([sx,-20,sx,sy,sx+196,sy+196,2010,sy+196],circuit,6);flare(sx,sy,sx+196,sy+196,clamp((tt*2-i*.05)),brass,10)}
  text(sc.chap[0],92,148,214,acid,516,810,'left','Mono',fade);
  text(sc.chap[1],99+(1-cut)*72,461,127,cream,1680,850,'left','Inter',fade);
  rect(107,395,Math.min(1650,1660*rise(tt/.69)),8,brass);
  rect(108,393,Math.max(26,1650*rise((tt-.13)/.73)),12,acid);
 }
 // 每个镜头在原画幅里独立求值。跨镜头的铜箔遮片对齐切点。
 const shots=[];
 function timeline({root,s},beats){
  const world=h('div','world',root),cv=h('canvas','plate',world),letters=h('div','ink',world);
  cv.width=1920;cv.height=968;txtPool.set(letters,[]);
  const c=cv.getContext('2d',{alpha:false,willReadFrequently:true});
  const a=beats.map(([k,fn])=>({t:k==='begin'?s.start:s.chap&&k===beats[0][0]?s.first-.24:T(k)-.12,fn}));
  if(s.chap)a.unshift({t:s.start,fn:()=>hud(null,s,time)});
  a.forEach(({t},j)=>{if(t>.2)shots.push({t,chap:!j&&!!s.chap})});
  F(t=>{
   root.hidden=t<s.start||t>=s.end&&s.id!=='credits';
   if(root.hidden)return;
   const i=Math.max(0,a.findLastIndex(b=>b.t<=t));
   g=c;pos=0;layer=letters;time=t;start=a[i].t;len=(a[i+1]?.t??s.end)-start;age=Math.max(0,t-start);q=clamp(age/len);section=s;
   g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.setLineDash([]);rect(0,0,1920,968,bg);
   a[i].fn();
   for(const el of txtPool.get(layer).slice(pos))el.hidden=true;
  });
  return world;
 }
 function shutter(){
  const cover=h('canvas','',document.querySelector('#hud'));cover.width=1920;cover.height=968;
  const cc=cover.getContext('2d');
  F(t=>{
   const b=shots.find(v=>Math.abs(t-v.t)<(v.chap?.33:.235));
   cover.hidden=!b;if(!b)return;
   g=cc;cc.clearRect(0,0,1920,968);
   const rel=(t-b.t)/(b.chap?.33:.235);
   const p=rise(1-Math.abs(rel)),x=rel<=0?0:1920*(1-p);
   rect(x,0,1920*p,968,b.chap?brass:pine);
   const side=rel<=0?x+1920*p:x;
   rect(side-8,0,16,968,acid);
   for(let i=0;i<18;i++)rect(side+(rel<=0?-99:10),18+i*54,89,27,b.chap?bg:brass);
  })
 }
 return {C,load,rect,circ,poly,line,outline,route,draw,within,at,mark,text,photo,stamp,rise,since,prog,got,pulse,via,bus,edge,rail,chipBoard,headline,flare,timeline,shutter,spin,db,imgs,
  get ctx(){return g},get t(){return time},get q(){return q},get age(){return age},get span(){return len}};
})();
