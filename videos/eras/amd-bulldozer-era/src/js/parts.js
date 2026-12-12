// 三期连续设计。每扇取景窗以原照片为底，标签和实物的型号分别署明。
const Parts=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 const tint=(opacity,fn)=>{const g=P.ctx;g.save();g.globalAlpha=clamp(opacity);fn();g.restore()};
 function leads(x,y,w,rows=4,mode=0){
  for(let j=0;j<rows;j++){
   const left=x+15*j,top=y+j*20;
   line(left,top,left+w,top,circuit,6);
   const p=pulse(.26,j*.048),v=mode===1?1-p:p;
   rect(left+v*(w-124),top-7,124,14,j%2?brass:cream);
   via(left,top,9);via(left+w,top,9)
  }
 }
 function caption(tag,head,note,extra='',tone=acid){
  text(tag,90,123,45,tone,693,650,'left','Mono');
  text(head,82,273,120,cream,713,820);
  text(note,92,489,56,tone,706,710);
  if(extra)text(extra,92,623,38,cream,677,555);
 }
 function lens(id,tag,head,note,extra='',rev=false){
  const k=P.imgs[id],width=1070,x=850;
  rect(0,0,1920,968,bg);
  within(x,0,width,968,()=>{
   const s=Math.max(width/k.naturalWidth,968/k.naturalHeight)*1.16;
   const w=k.naturalWidth*s,h=k.naturalHeight*s,p=rev?1-P.q:P.q;
   P.ctx.drawImage(k,x+(width-w)*(.12+.74*p),(968-h)*(.82-.61*p),w,h);
  });
  rect(x-12,0,12,brass);
  for(let i=0;i<13;i++)rect(x-43,48+i*69,31,34,i/13<P.q?cream:mint);
  caption(tag,head,note,extra);
  stamp(id,92,856,682);
 }
 function fan(x,y,r,light=false){
  at(x,y,r/260,()=>{
   const c=light?olive:pine;
   rect(-244,-244,488,488,black);outline(-238,-238,476,476,mint,5);
   for(let i=0;i<4;i++)via(i%2?211:-211,i<2?211:-211,13);
   circ(0,0,222,circuit);circ(0,0,213,black);
   for(let j=0;j<7;j++)at(0,0,1,()=>{
    P.draw('M-26 -30Q-128 -126 -20 -200Q55 -204 110 -157Q-2 -127 38 -38Z',j%2?mint:brass);
    P.draw('M-15 -52Q-83 -129 -21 -192Q-51 -109 7 -51Z',c)
   },j*spin/7+P.age*1.7);
   circ(0,0,66,black);circ(0,0,52,paper);circ(0,0,20,c);via(0,0,12);
  })
 }
 function blocks(x,y,w,h,count,active,color=acid){
  const step=w/count;
  for(let i=0;i<count;i++){
   const on=i<active,c=on?color:circuit;
   rect(x+i*step,y,step-5,h,c);
   for(let j=0;j<3;j++)rect(x+i*step+7,y+9+(h-12)*j/3,step-19,(h-20)/4,on&&(i+j+Math.floor(P.age*3))%5===1?cream:black)
  }
 }
 function parcel(x,y,z,name,sub,color,tag='AMD'){
  at(x,y,z,()=>{
   poly([0,90,162,0,611,0,449,90],paper);
   poly([449,90,611,0,611,457,449,547],olive);
   rect(0,90,449,457,color);outline(17,107,415,418,color===paper?black:brass,4);
   const c=color===paper?black:cream;
   mark(tag,52,180,53,c,830);mark(name,44,315,152,color===paper?bg:acid,900,'left','Inter',360);
   mark(sub,52,440,42,c,720,'left','Mono',354);
   for(let i=0;i<14;i++)rect(56+i*24,477,16,48,color===paper?olive:brass);
   for(let i=0;i<13;i++)route([476,109+22*i,576,54+22*i],circuit,6);
  })
 }
 function inkStamp(small,picture,emblem){
  const [head,era]=PROJECT.titles.zh.split(/(?<=!) /);
  edge();rect(0,0,710,246,bg);
  at(87,34,.83,emblem);
  text(head,89,302,164,cream,870,896);text(era,92,524,122,cream,880,875);
  text(small,94,779,51,acid,827,672,'left','Mono');
  at(1429,502-69*P.rise(1.47*P.q),1,()=>{
   rect(-375,-362,750,742,paper);
   photo(picture,-363,-353,725,717,.5,.5)
  },.083+.115*P.q);
  for(let j=0;j<23;j++)rect(1041+j*37,908,26,64,j/23<P.q?acid:brass);
 }
 function credit(emblem){
  edge();rect(0,0,880,280,bg);rect(1340,692,580,206,bg);
  const c=PROJECT.credits;
  text('开源视频',94,81,53,acid,802,790);
  const [head,era]=PROJECT.titles.zh.split(/(?<=!) /);
  text(head,83,234,127,cream,838,870);text(era,91,425,109,cream,821,853);
  const left=967;
  // 名单逐行取自 project.json：策划、每个参与模型、旁白服务。行距按四行排定，模型增减时整体压缩。
  const rows=[['策划',c.planner],...c.models.map(m=>[m.roles.join(' · '),m.name]),...c.services.map(s=>[s.roles.join(' · '),s.name])];
  const step=Math.min(205,521/Math.max(1,rows.length-1));
  rows.forEach(([label,value],j)=>{
   const y=64+j*step;
   text(label,left,y,36,cream,842,560);
   text(value,left,y+55,54,acid,852,749);
  });
  text(PROJECT.license,left,745,38,acid,839,615,'left','Mono');
  text(c.repository.replace('https://',''),left,817,36,cream,844,555,'left','Mono');
  at(89,610,.8,emblem);
  leads(94,832,676,4);
  for(let j=0;j<25;j++)rect(943+j*35,891,26,81,j/25<P.q?acid:circuit);
 }
 function plate(x,y,z,spinAngle=0){
  at(x,y,z,()=>{
   poly([-174,6,-11,-79,186,2,186,56,22,144,-174,61],black);
   poly([-174,6,-10,-79,186,2,22,91],mint);
   poly([-174,6,22,91,22,128,-174,44],pine);
   poly([22,91,186,2,186,38,22,128],olive);
   for(let j=0;j<12;j++){line(-162+15*j,13+6.5*j,-162+15*j,44+6.5*j,brass,7);line(31+13*j,90-7*j,31+13*j,119-7*j,brass,6)}
   poly([-129,-24,-2,-88,137,-27,14,42],cream);poly([-129,-24,14,42,14,69,-129,4],brass);poly([14,42,137,-27,137,1,14,69],paper);
   poly([-65,-26,3,-59,74,-28,9,7],bg);
   for(let j=0;j<4;j++)line(-37+13*j,-32+6*j,-9+13*j,-43+6*j,acid,5)
  },spinAngle)
 }
 // 屏幕逐块显影。进度只说明先后，不标成实测秒数。
 function monitor(x,y,w,f,lanes=1){
  const h=w*.56;rect(x+w*.424,y+h,w*.15,w*.099,olive);rect(x+w*.29,y+h+w*.08,w*.42,19,black);
  rect(x,y,w,h,black);outline(x+4,y+4,w-8,h-8,mint,6);
  within(x+20,y+20,w-40,h-40,()=>{
   rect(x,y,w,h,circuit);
   for(let k=0;k<20;k++)line(x,y+k*27,x+w,y+k*27,pine,4);
   for(let k=0;k<42;k++)line(x+w*.5,y+67,x+(k-10)*34,y+h,pine,4);
   plate(x+w*.5,y+h*.437,w/485,.01);
   const n=13,m=8,total=n*m,count=Math.floor(clamp(f)*total);
   for(let i=0;i<total;i++){
    const xx=x+w*(i%n)/n,yy=y+h*Math.floor(i/n)/m;
    if(i>=count){rect(xx,yy,w/n+1,h/m+1,black);outline(xx+1,yy+1,w/n-1,h/m-1,pine,3)}
    if(i>=count&&i<count+lanes)outline(xx+4,yy+4,w/n-8,h/m-8,acid,6)
   }
  })
 }
 function waves(x,y,w,freq,c){
  const d=w/freq;
  within(x,y-12,w,127,()=>{
   for(let j=-1;j<freq+1;j++){
    const k=x+j*d+d*pulse(.48);
    route([k,y+94,k+d*.5,y+94,k+d*.5,y,k+d,y,k+d,y+94],c,11)
   }
  })
 }
 function price(x,y,w,c,model,number,legend){
  at(x,y,w/760,()=>{
   poly([0,83,83,0,760,0,760,472,0,472],paper);
   outline(88,21,653,432,bg,4);via(40,123,17,bg);
   mark(model,132,94,55,bg,800,'left','Inter',562);line(130,150,700,150,olive,5);
   mark(number,121,277,161,bg,860,'left','Mono',577);mark(legend,135,403,38,olive,600,'left','Inter',569)
  },-.061+.073*P.q)
 }
 return {caption,lens,leads,blocks,fan,parcel,inkStamp,credit,plate,monitor,waves,price,tint}
})();
