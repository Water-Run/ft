const Return=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 function names(){
  rail('AMD   /   入门处理器','实物照片');
  for(let i=0;i<2;i++){
   const x=96+i*883,k=i?'sempron':'duron';
   photo(k,x,205,816,471,.28+.34*P.q,.18+.59*P.q);
   text(i?'闪龙  /  Sempron':'钻龙  /  Duron',x,720,53,i&&got('f3')?acid:cream,812,746);
   stamp(k,x,833,806);
  }
  rect(95,904,1682*P.q,8,brass)
 }
 function cores(x,y,live,tone=acid){
  rect(x,y,199,183,live?tone:olive);rect(x+12,y+12,175,159,live?pine:black);
  for(let j=0;j<5;j++)for(let k=0;k<4;k++){
   const u=live&&((j*7+k+Math.floor(P.age*3))%7<3);
   rect(x+24+j*31,y+24+27*k,25,23,u?cream:live?circuit:olive);
  }
  for(let j=0;j<9;j++)rect(x+24+j*17,y+141,10,23,live?tone:olive);
  if(!live){line(x+53,y+56,x+147,y+137,brass,13);line(x+147,y+56,x+53,y+137,brass,13)}
 }
 function packages(){
  rail('2007 年   /   两种做法','处理器封装示意');
  function unit(j){
   const x=236+j*852;
   const c=j?acid:blue;
   text(j?'AMD 羿龙':'英特尔酷睿 2 四核',x-64,174,55,cream,681,761,'center');
   at(x,293,1,()=>{
    rect(0,0,555,496,pine);outline(3,3,550,490,mint);
    for(let i=0;i<19;i++)for(let r=0;r<2;r++)rect(35+i*27,11+r*451,8,24,brass);
    for(let i=0;i<4;i++)via(i%2?534:22,i<2?25:472);
    if(!j)for(let side=0;side<2;side++){
     const shift=(side?1:-1)*(1-prog('f6',3.15))*98;
     rect(46+side*242+shift,49,221,405,black);
     for(let k=0;k<2;k++)cores(57+242*side+shift,61+198*k,true,c);
    } else {
     const top=49-(1-prog('f7',2.25))*39;
     rect(46,top,464,405,black);
     for(let k=0;k<4;k++)cores(57+242*(k%2),top+12+198*(k>>1),true,c)
    }
    if(!j)line(276,59,276,441,c,5);
   });
   text(j?'一片硅 · 四核':'两片硅 · 各有两核',x-72,840,48,c,710,660,'center');
  }
  unit(0);unit(1)
 }
 function fourth(){
  rail('2009 年   /   羿龙 II X3 720','三核型号　·　开核示意');
  headline(since('f12')>1?'开核':got('f11')?'第四个核心':'买三个核心',90,251,801,109);
  text(got('f12')?'有些主板和芯片能配合':'按三核出售',99,485,52,cream,803,645);
  if(got('f11'))text(got('f12')?'可以尝试重新启用':'出厂关闭',96,677,54,acid,790,680);
  at(986,171,1.54,()=>{
   chipBoard(0,0,430);at(96,103,.56,()=>{
    for(let k=0;k<4;k++)cores((k%2)*215,(k>>1)*202,k!==3||got('f12')&&since('f12')>.99)
   });
  });
  if(got('f11'))outline(1304,480,202,180,brass,5);
  const cable=P.q*679;
  for(let n=0;n<5;n++){line(114,844+14*n,882,844+14*n,circuit,5);rect(115+cable,841+14*n,92,9,brass)}
 }
 function test(){
  const restarted=got('f17'),back=got('f18'),died=got('f16')&&since('f16')>1.63&&!restarted;
  const live=!(restarted&&!back);
  rail('Tom’s Hardware　/　2009.04','单颗样品的实测过程　·　示意');
  // 标题写成测试记录：用了什么测试、几颗核心在跑（FACTS：基准测试、Prime95、复位后三核、再调后一小时无错）。
  const log=!got('f16')?'基准测试　·　4 核':!restarted?'Prime95 满载':!back?'复位　·　3 核':got('f19')?'Prime95　·　1 小时无报错':'改主板设置　·　4 核';
  headline(log,99,194,got('f19')?1000:1704,77);
  for(let i=0;i<4;i++){
   const x=103+439*i,active=i!==3||live;
   at(x+80,364,1.14,()=>cores(0,0,active&&!died));
   const y=795,c=died?brass:active?acid:mint;
   rect(x,y-152,389,159,black);
   for(let j=0;j<4;j++)line(x+5,y-22-j*33,x+383,y-22-j*33,pine,2);
   within(x,y-148,388,155,()=>{
    const pts=[],t=died?1:got('f20')?T('f20')-T('f14'):P.age;
    for(let j=0;j<=150;j++){
     const v=(j-t*27)*.18+i*3;
     const h=died||!active?19:96+16*Math.sin(v)+18*Math.sin(v*3.8);
     pts.push(x+j*2.61,y-h)
    }
    route(pts,c,5);
   });
   text('核心 '+(i+1),x,842,39,cream,383,635,'center');
  }
  if(got('f19')){const k=clamp(since('f19')/Math.max(.1,T('f20')-T('f19')));rect(1114,243,573*k,13,acid);via(1114+573*k,249,14)}
  if(got('f20')){
   text('测试者手动停止',1150,164,43,brass,621,715,'right');
   const n=prog('f20',2.26);for(let i=0;i<4;i++)rect(103+439*i+389*(1-n),644,389*n,159,black)
  }
 }
 function money(){
  rect(0,0,1920,968,paper);
  rail('装机单   /   六年之隔','局部示意',true);
  text('2003',99,216,87,bg,581,703,'left','Mono');
  text('一块硬盘',93,411,96,bg,388,835);
  text('巴顿',96,632,51,olive,285,670);
  at(582-74*P.q,308,.70,()=>Athlon.drive(0,0,1));
  line(966,196,966,863,bg,3);
  text('2009',1045,216,87,bg,587,703,'left','Mono');
  text('多一个核心',1041,411,96,bg,762,830);
  text('羿龙 II 三核',1045,632,51,olive,385,680);
  at(1489,590,.7,()=>{for(let j=0;j<4;j++)cores(j%2*210,(j>>1)*196,j!==3||got('z3'),bg)});
  rect(103,869,1702*P.q,23,red);
 }
 function fx(){
  const u=prog('z7',1.38,.82),fade=1-prog('z7',.76),color=u>.4?brass:acid;
  rect(0,0,1920,968,u>.56?'#42261d':bg);
  for(let i=0;i<12;i++){
   const y=698+19*i,x=336+i*27;
   route([0,y,x,y,x+195,503+19*i,1919,503+19*i],u>.56?'#794a32':circuit,5);
   flare(x,y,x+195,503+19*i,pulse(.34,.03*i),brass,6)
  }
  text(u>.5?'2011':'2006',99,98,74,color,711,740,'left','Mono');
  if(fade>0)text('速龙 64',92-24*u,302,159,cream,756,860,'left','Inter',fade);
  const x=864-761*u;
  const underline=clamp(since('z4')/(T('z6')-T('z4')+.25));
  if(u<1){rect(99,601,1640*underline*(1-u),23,brass);via(99+1640*underline*(1-u),613,17)}
  text('FX',x,204,310,color,480,910);
  if(!got('z7'))text('-60',1327,261,225,cream,456,820,'left','Inter',1-prog('z6',.65));
  if(u>0){const y=249-60*u;
   const pack=clamp(since('z7')/(T('z8')-T('z7')+2));
   at(1268-208*pack,y,.93,()=>{
    poly([0,112,181,0,638,0,474,112],paper);
    poly([474,112,638,0,638,456,474,567],olive);
    rect(0,112,474,455,black);outline(20,132,434,414,brass,4);
    mark('AMD',58,215,52,cream,830);
    within(48,240,376*prog('z7',2.5,1.83),225,()=>mark('FX',52,367,195,brass,890));
    for(let j=0;j<14;j++)rect(58+j*25,489,19,49,j/14<clamp(since('z8')/3.7)?cream:brass);
   });
   text('包装示意',1228,819,33,cream,491,530,'center')
   const ribbon=prog('z8',3.65);
   for(let n=0;n<6;n++){const x=103+(885+16*n)*ribbon,y=588+n*22;line(101,y,x,y,brass,7);via(x,y,11)}
  }
 }
 function credit(){
  edge();rect(0,0,840,288,bg);rect(1350,696,570,194,bg);
  const c=PROJECT.credits;
  text('开源视频',96,82,53,acid,820,790);
  const [head,era]=PROJECT.titles.zh.split(/(?<=!) /);
  text(head,86,239,134,cream,815,880);
  text(era,91,426,109,cream,821,851);
  const left=966;
  const creditLine=(label,value,y)=>{
   text(label,left,y,40,mint,826,565);
   text(value,left,y+59,59,cream,833,746)
  };
  // 策划、各模型、各服务依次排开；行距按条目数收紧，末行仍留在许可证之上。
  const rows=[['策划',c.planner],...c.models.map(m=>[m.roles.join(' · '),m.name]),...c.services.map(s=>[s.roles.join(' · '),s.name])];
  const step=Math.min(206,(560-88)/Math.max(1,rows.length-1));
  rows.forEach(([label,value],i)=>creditLine(label,value,88+i*step));
  text(PROJECT.license,left,748,38,acid,839,615,'left','Mono');
  text(c.repository.replace('https://',''),left,818,36,cream,847,560,'left','Mono');
  const k=P.q;
  for(let j=0;j<25;j++){const x=943+j*35;rect(x,894,26,74,j/25<k?brass:circuit)}
  within(94,610,715*clamp(k*1.12),244,()=>P.ctx.drawImage(P.imgs.fossil,99,633,683,211));
  for(let i=0;i<5;i++){
   const v=clamp(k*1.22-i*.055),x=93+699*v;
   line(92,860+i*12,x,860+i*12,i%2?acid:brass,8);via(x,860+i*12,9);
  }
  const ex=938+862*k;
  line(938,883,ex,883,brass,6);via(ex,883,11)
 }
 return {names,packages,fourth,test,money,fx,credit};
})();
