// 两次午夜营业和一次正午演示。场所和人物是依据报道所作的示意，排队者没有指定身份。
const Akiba=(()=>{
 const P=Press,{rect,circ,poly,line,route,draw,at,within,mark,text,rise,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive}=P.C;
 const shadow='#14352e',peach='#ef9c61',glass='#aad9bd',concrete='#bcc49e';
 function walker(x,y,z,c,faceRight=false,walk=0,bag=false){
  at(x,y,z,()=>{
   const k=P.ctx;if(faceRight)k.scale(-1,1);
   const stride=Math.sin(P.age*8+x*.002)*walk*21;
   poly([-26,-119,4,-116,8+stride,-17,-18+stride,-15],black);
   poly([1,-112,32,-111,38-stride,-14,8-stride,-14],black);
   rect(-30+stride,-17,39,14,cream);rect(0-stride,-16,43,13,cream);
   rect(-31+stride,-5,42,6,black);rect(0-stride,-5,45,6,black);
   rect(-16,-214,31,41,peach);circ(-6,-221,31,paper);
   poly([-37,-234,-41,-213,-31,-201,-7,-190,-3,-217,-35,-231],paper);
   draw('M-41 -226Q-37 -263 -5 -255Q34 -256 30 -218L16 -192L-5 -198L-5 -219L-20 -235Z',black);
   rect(-33,-221,5,4,shadow);
   if(c===brass){draw('M-55 -229L-32 -249Q-5 -272 26 -244L31 -226L-25 -227Z',olive);rect(-54,-232,63,6,brass)}
   if(c===cream){rect(-37,-228,23,16,pine);rect(-12,-227,19,4,pine);rect(-32,-224,12,7,glass)}
   draw('M-15 -190L5 -183Q31 -188 36 -148L38 -96L-34 -96L-31 -162Z',c);
   draw('M-23 -178L-5 -175L-19 -130L-39 -115L-51 -129Z',c);circ(-48,-124,11,paper);
   draw('M9 -182L14 -184L27 -97L15 -97Z',shadow);
   draw('M30 -158Q60 -166 58 -110L37 -102Z',black);
   line(42,-142,55,-144,mint,4);
   if(bag){outline(-56,-122,22,27,cream,4);rect(-73,-99,60,61,paper);rect(-73,-88,60,8,circuit)}
  })
 }
 function crt(x,y,z,on=true,fn){
  at(x,y,z,()=>{
   poly([0,17,42,0,290,0,325,24,325,249,22,265,0,244],concrete);
   rect(0,19,309,242,paper);rect(17,34,276,190,olive);rect(25,41,260,174,black);
   if(on){rect(31,47,248,162,pine);for(let i=0;i<17;i++)rect(31,48+i*10,248,2,bg);if(fn)within(30,45,250,164,fn)}
   for(let j=0;j<12;j++)rect(21+j*7,235,4,15,concrete);
   rect(251,233,24,18,concrete);circ(230,241,4,on?acid:black);rect(91,260,131,24,concrete);rect(54,278,202,14,paper);
  })
 }
 function city(day,dx){
  rect(-50,0,2040,968,day?'#d9e2c4':'#113a38');
  for(let i=-2;i<14;i++){
   const x=i*173-dx*.16,y=24+((i*61+782)%177);
   rect(x,y,173,683,day?mint:i%3?circuit:pine);
   for(let r=0;r<9;r++)for(let j=0;j<3;j++)rect(x+19+47*j,y+31+r*56,31,29,!day&&((r*3+j+i)%5===0)?brass:day?'#a4ceb4':shadow);
   if(i%2){rect(x+13,y-41,112,41,day?mint:pine);line(x+40,0,x+40,y,shadow,5)}
  }
  for(let k=0;k<4;k++)route([-20,72+k*14,450,164+k*18,900,103+k*14,2000,242+k*10],black,4);
  const x=369-dx*.42;rect(x,0,32,760,shadow);rect(x-42,44,173,15,black);
  rect(-40,698,2050,312,day?concrete:'#31594c');
  for(let i=-1;i<15;i++)poly([i*182-dx*.87,785,i*182-dx*.87+80,785,i*207-dx-35,825,i*207-dx-128,825],day?paper:'#548273');
  rect(365,895,1660,6,day?paper:mint);
 }
 function storefront(second=false,day=false){
  const q=P.q,dx=rise(q)*161;
  const intro=!second&&!day;
  city(day,dx);
  const door=intro?prog('o7',1.12,3.1):second?prog('e17',.88):1;
  const x0=839-dx;
  at(x0,0,1,()=>{
   rect(-28,-60,1260,811,black);
   rect(0,0,1210,728,day?'#a45b34':'#2e7461');
   for(let k=0;k<8;k++){rect(8+k*148,0,134,121,black);rect(15+k*148,7,119,99,k%3===1?brass:pine)}
   rect(-14,116,1240,156,black);
   rect(-4,125,1216,136,day?brass:second?blue:acid);
   const name=day?'Linux Cafe':second?'TSUKUMO eX.':'TWO-TOP';
   mark(name,45,194,94,black,910);
   for(let j=0;j<9;j++)poly([795+j*45,148,819+j*45,148,774+j*45,237,750+j*45,237],bg);
   rect(29,278,1134,423,day?paper:'#ffe7ac');
   for(let i=0;i<4;i++){
    rect(57,318+i*87,1071,9,shadow);
    for(let j=0;j<17;j++){const x=63+j*63;rect(x,338+i*87,49,57,[mint,concrete,pine,brass][(j+i)%4]);rect(x+6,345+i*87,31,11,cream)}
   }
   rect(282,288,513,408,day?paper:glass);
   rect(354,380,351,216,pine);
   crt(380,422,.37,true,()=>mark(day?'X2':'CPU',155,126,79,acid,790,'center'));
   crt(574,422,.37,true,()=>mark(day?'64':'PC',155,126,79,acid,790,'center'));
   rect(309,537,450,147,day?olive:shadow);
   for(let i=0;i<4;i++)rect([20,265,793,1157][i],273,23,449,black);
   if(!day)within(40,272,1115,445,()=>{
    const y=263-door*423;
    rect(39,y,1119,444,'#446858');
    for(let j=0;j<19;j++){rect(39,y+j*23,1119,15,'#75907a');rect(39,y+j*23+15,1119,4,shadow)}
    rect(39,y+413,1119,27,black);rect(444,y+416,175,10,paper);
   });
   rect(0,703,1200,28,black);rect(-10,731,1244,19,concrete);
   for(let i=0;i<2;i++)rect(34+i*116,284,84,13,cream);
   rect(-114,80,110,342,black);rect(-104,91,90,319,day?paper:brass);
   [...(day?'咖啡':'电脑')].forEach((ch,i)=>mark(ch,-61,173+i*143,66,black,900,'center'));
  });
  if(day){
   for(let i=0;i<16;i++)walker(x0+199+i*66+Math.sin(i+P.age)*7,751+i%3*27,.9+.07*(i%4),[pine,black,brass,mint][i%4],i<6);
   for(let i=0;i<7;i++)walker(x0+89+i*155+18*q,946,1.36,[mint,olive,bg,brass][i%4],i<4);
  }else{
   const n=second?13:3;
   for(let j=0;j<n;j++){
    const start=second?T('e15')+j*.28:T(j?'o5':'o4')+(j>0?(j-1)*.93:0);
    const progress=rise((P.t-start)/1.25);
    if(!progress)continue;
    const dst=x0+469+j*(second?91:160),spd=progress<1||door>.04&&door<.98?1:0;
    const walkTo=lerp(2140+j*49,dst,progress)-door*91;
    walker(walkTo,843+j%3*12-door*45,1.02+(j%3)*.05,[brass,mint,cream,pine][j%4],false,spd,second&&j%2===0);
   }
   if(second&&got('e17')){
    for(let j=0;j<76;j++){
     const u=clamp((since('e17')-j%9*.08)/2.5),ang=j*2.39;
     const radius=369*u*(1+j%5*.22);
     if(u>0&&u<1)at(1387+radius*Math.cos(ang),435+radius*Math.sin(ang)+u*u*564,1,()=>rect(0,0,19,9,[acid,paper,peach,blue][j%4]),u*17+j);
    }
   }
  }
  poly([-40,-5,665,-5,665,695,533,827,-40,827],black);
  rect(95,83,85,9,brass);
  text(day?'2005.06.18':second?'2006.08.04':'1999.08',95,131,54,day?brass:second?blue:acid,530,640,'left','Mono');
  text('东京',83,233,130,cream,495,885);
  text('秋叶原',85,386,141,cream,532,890);
  if(intro){
   if(got('o7')){
    const n=Math.max(0,5-Math.floor(5*since('o7')/(T('o8')-T('o7')-.8)));
    text('店员倒数',93,618,57,acid,262,760);
    text(n,394,584,98,brass,166,830,'center','Mono');
   }else text(got('o4')?'23:00':'Athlon',93,602,88,acid,503,720,'left',got('o4')?'Mono':'Inter');
  }else if(day)text('正午　双核演示',96,610,51,brass,522,820);
  else text(got('e18')?'E6600　售罄':got('e17')?'00:00　交货':got('e16')?'19:00　排队':'酷睿 2',94,609,61,blue,538,790);
  text('场景示意',95,868,31,cream,386,560);
 }
 function counter(){
  edge();rect(0,0,678,180,bg);const u=P.q;
  at(95,204,1.47,()=>{
   rect(0,0,369,401,olive);rect(0,0,341,388,paper);
   for(let i=0;i<3;i++){rect(29,36+i*62,280,47,concrete);rect(51,60+i*62,221,6,black)}
   rect(55,262,218,30,olive);circ(77,277,8,acid);circ(248,321,19,olive);
   for(let i=0;i<9;i++)rect(32,307+i*6,95,3,concrete)
  });
  crt(842-100*P.q-130*prog('o9',1.1),262,1.82,true,()=>{
   mark(got('o9')?'零件未齐':'整机',155,113,45,acid,730,'center');
   rect(72,153,145*clamp(P.age/6),19,acid)
  });
  const s=prog('o10',1);
  rect(0,803,1920,72,brass);rect(0,867,1920,22,olive);
  at(2070-755*s,261,1,()=>{
   rect(4,307,433,235,'#bb8046');poly([4,307,-91,225,153,225,200,307],brass);
   poly([200,307,307,225,519,225,437,307],paper);
   rect(201,307,55,235,brass);rect(25,377,137,100,paper);mark('散件',94,426,47,bg,770,'center');
   const fall=rise((P.age-(T('o10')-T('o8'))-1.2)/1.27);at(22,-100+fall*292,1,()=>{
    rect(0,0,373,96,black);rect(21,91,330,11,brass);mark('Athlon',34,52,47,cream)
   })
  });
  text('秋叶原   /   零点',100,76,47,acid,780);
  text('装机柜台示意',1172,86,31,cream,649,550,'right');
 }
 function title(){
  const u=P.q;
  edge();rect(0,0,527,228,bg);P.bus(-12,742,613,679,5);
  for(let i=0;i<14;i++)route([866+14*i,-30,866+14*i,71+i*9,994+14*i,199+i*9,994+14*i,638,1218+14*i,862],circuit,4);
  const a=P.imgs.xp,sz=712;
  at(1432,498-rise(u*1.5)*66,1,()=>{
    rect(-366,-364,733,748,'#aaa98e');rect(-366,-364,733,735,paper);
    within(-356,-356,712,712,()=>P.ctx.drawImage(a,-445,-445,891,891))
  },.12+.07*rise(u*1.25));
  P.ctx.drawImage(P.imgs.fossil,94,62,800,247);
  const [head,era]=PROJECT.titles.zh.split(/(?<=!) /);
  text(head,92,305,177,cream,889,905);
  text(era,94,531,122,cream,878,878);
  text('Athlon   /   1999–2010',101,785,51,acid,830,620,'left','Mono');
  for(let j=0;j<22;j++){rect(1038+j*37,903,26,67,j/22<u?acid:brass)}
 }
 return {street:()=>storefront(),cafe:()=>storefront(false,true),intel:()=>storefront(true),counter,title,crt};
})();
