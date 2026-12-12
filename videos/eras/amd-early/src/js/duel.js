// 一台一台地揭开渲染块。图案是原创示意，比较关系限定在现场演示。
const Duel=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 function dual(){
  rail('速龙 64 与速龙 64 X2','同为 '+db.akiba.x2[2]+' GHz   /   核心示意');
  const slide=prog('d6',1.1);
  for(let j=0;j<2;j++){
   const x=515+j*864;
   text('速龙 64'+(j?' X2':''),x-365,182,61,j?acid:cream,670,775,'center');
   at(x-246,290,1,()=>{
    chipBoard(0,0,430);
    for(let k=0;k<(j?2:1);k++){
     const xx=104+k*115,act=!k||slide>0;
     if(!act)continue;
     rect(xx,106,105,216,k?acid:mint);
     for(let v=0;v<7;v++)rect(xx+8,118+27*v,89,18,pulse(.53,k*.16)*7>v?black:k?acid:cream);
    }
   });
   text((j?'4800+':'4000+')+'　/　'+(j?'双核':'单核'),x-366,797,45,cream,682,625,'center')
  }
  for(let i=0;i<2;i++){
   const x=225+i*870;
   rect(x,895,505,20,black);
   rect(x,895,505*pulse(i?.39:.195),20,i?acid:cream);
  }
 }
 function art(){
  rect(31,47,248,162,'#91cebb');
  poly([30,161,105,82,199,170,256,100,300,180,300,230,30,230],pine);
  rect(31,164,254,66,circuit);circ(232,76,21,cream);
  poly([70,168,122,140,221,141,158,182],black);
  poly([86,108,127,83,191,107,151,130],acid);
  poly([151,130,191,107,191,156,151,180],bg);
  poly([86,108,151,130,151,180,86,159],brass);
  for(let j=0;j<5;j++)line(93+j*11,153+j*3,93+j*11,165+j*3,black,3)
 }
 function render(){
  rail('秋叶原   /   同一幅立体图','据现场报道绘制　·　渲染进度示意');
  const n=10,m=7,frac=clamp((P.age-.16)/(P.span-.24));
  for(let j=0;j<2;j++){
   const x=147+j*880,k=j?1.9:1;
   Akiba.crt(x,180,1.99,true,()=>{
    art();
    const upto=Math.floor(n*m*frac*k),ncores=j+1;
    for(let z=0;z<n*m;z++){
     const u=z%n,v=Math.floor(z/n);
     const step=31+u*25,yy=47+v*23.3;
     if(z>=upto){rect(step,yy,26,24,black);outline(step,yy,24,23,pine,1)}
     if(z>=upto&&z<upto+ncores)outline(step+1,yy+1,22,21,acid,2)
    }
   });
   text(j?'速龙 64 X2':'速龙 64',x,792,53,j?acid:cream,659,766,'center');
   rect(x,896,661,14,circuit);rect(x,896,661*clamp(k*frac),14,j?acid:cream)
  }
 }
 function champ(){
  rail('2006.01   /   双核旗舰','据同期旗舰评测　·　主频');
  headline('速龙 64 FX-60',91,182,1201,86);
  for(let j=0;j<2;j++){
   const x=96+j*920,c=j?blue:acid;
   text(j?'奔腾至尊版 955':'速龙 64 FX-60',x,365,48,cream,821,660);
   text(j?'3.46 GHz':'2.60 GHz',x,462,96,c,823,775,'left','Mono');
   Athlon.trace(x,658,790,66,j?2.12:1.6,c);
  }
  if(got('d14'))text('这一轮，速龙赢下多数项目',100,833,51,acid,1623,675);
 }
 function price(){
  const intel=since('e1')>=-.31,c=intel?blue:acid;
  edge();rect(0,0,690,289,bg);
  const amount=intel?'316':'1031';
  const brand=intel?'酷睿 2 双核':'速龙 64';
  text(intel?'2006.07':'2006.01',95,92,54,c,766,700,'left','Mono');
  text(brand,85,228,113,cream,780,835);
  text(intel?'E6600':'FX-60',83,408,152,c,786,790,'left','Mono');
  text('一千颗的批量报价',100,715,49,cream,717,605);
  const angle=-.078+.058*P.q;
  at(1354,471,1,()=>{
   poly([-438,-229,-362,-310,435,-310,435,318,-438,318],paper);
   outline(-349,-292,759,588,bg,3);circ(-396,-163,19,black);
   mark(intel?'Intel':'AMD',-304,-219,55,bg,840);
   line(-305,-161,367,-161,bg,4);
   mark(amount,-314,-6,211,bg,865,'left','Mono',684);
   mark('美元 / 颗',-302,182,47,olive,670);
   for(let j=0;j<21;j++)rect(109+11*j,157,j%3===0?7:4,57,bg)
  },angle);
  if(!intel&&got('d16')){at(1610,792,.264,()=>Athlon.drive(0,0,1),-.12);text('巴顿和一块硬盘',953,841,46,cream,562,600)}
  const end=993+760*P.q;line(995,807,end,807,c,5);via(end,807,10)
 }
 function clock(){
  rail('时钟每走一步','指令执行示意　·　非实测比例');
  headline('一个周期能做多少事',95,178,1696,81);
  Athlon.trace(107,350,1693,131,1,brass);
  const u=prog('e6',.98);
  for(let i=0;i<6;i++){
   const x=113+282*i;
   for(let j=0;j<2;j++){
    const a=j?u:1;
    if(a<=0)continue;
    rect(x,630+j*103,251*a,71,Math.floor(pulse(.22)*6)===i?cream:j?blue:mint);
    for(let n=0;n<3;n++)rect(x+23+n*73,657+j*103,47*a,12,bg)
   }
  }
  text('周期',99,538,39,cream,876,650);
  if(u>0)text('酷睿 2',97,853,46,blue,783,745)
 }
 function rank(){
  rail('2006.07   /   ComputerBase','四类测试等权　·　X6800 为 100');
  headline('办公、游戏、多媒体、渲染',94,174,1630,79);
  const heads=['办公','游戏','多媒体','渲染'];
  for(let i=0;i<4;i++){
   const k=prog('e7',1.36,i*1.28);
   rect(98+434*i,329,414*k,67,i%2?mint:acid);
   if(k>.75)mark(heads[i],302+434*i,362,36,black,750,'center')
  }
  for(let i=0;i<2;i++){
   const y=499+i*160,c=i?acid:blue;
   const u=prog('e8',1.8,.25*i);
   text(i?'速龙 64 FX-60':'酷睿 2 E6600',98,y+11,51,cream,487,716);
   const end=580+10.87*(+db.rating[i])*u;
   rect(580,y,end-580,90,c);
   if(u>.1)text(db.rating[i],1590,y+3,64,c,209,741,'right','Mono',u);
   if(u>=1)rect(584+(end-650)*pulse(.31),y+4,49,82,bg)
  }
  rect(97,417,1700*P.q,17,brass);
  if(got('e9'))text('酷睿总分高约 15%',100,830,54,blue,1300,770)
 }
 function july(){
  rect(0,0,1920,968,paper);
  rail('北京   /   中关村报价','2006 年 7 月　·　同款 AM2 盒装',true);
  text('速龙 64 X2 3800+',90,171,90,bg,1706,841);
  for(let j=0;j<3;j++){
   const y=357+155*j,m=[.03,.36,.65][j],u=P.rise((P.q-m)/.17),price=+db.july[j];
   if(u===0)continue;
   text(['7 月 23 日','7 月 24 日','7 月 29 日'][j],111,y+12,54,bg,376,720,'left','Inter',u);
   rect(515,y,price*.447*u,89,j===2?red:bg);
   text(price+' 元',1423,y+2,70,j===2?red:bg,376,781,'right','Mono',u);
   line(99,y+121,1810,y+121,olive,2)
  }
  const stamp=99+1711*P.q;
  rect(99,854,stamp-99,14,red);poly([stamp-35,881,stamp+35,881,stamp,838],red);
  if(P.q>.79){const c=P.ctx;c.strokeStyle=red;c.lineWidth=7;c.beginPath();c.ellipse(1631,701,208,74,-.08,0,spin*clamp((P.q-.8)/.18));c.stroke()}
 }
 return {dual,render,champ,price,clock,rank,july};
})();
