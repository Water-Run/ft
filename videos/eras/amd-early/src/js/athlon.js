const Athlon=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 function sockets(){
  rail('处理器和主板','接口示意');
  const t=prog('a2',1.14),u=prog('a4',.81);
  const cols=[blue,acid];
  for(let i=0;i<2;i++){
   const x=494+i*884,y=650;
   text(i?(got('a2')?'Athlon':'AMD K6'):(got('a2')?'奔腾 II':'奔腾'),x-331,182,64,cols[i],700,795,'center');
   at(x,y,1,()=>{
    rect(-333,-106,703,250,pine);outline(-322,-94,680,226,mint);
    for(let j=0;j<16;j++){const yy=j*12;route([-316,yy-76,-261,yy-76,-219,yy-34,290,yy-34],circuit,3)}
    P.ctx.globalAlpha=1-t;
    rect(-122,-85,245,202,paper);
    for(let j=0;j<15;j++)for(let k=0;k<12;k++)circ(-105+j*15,-71+k*15,4,black);
    P.ctx.globalAlpha=t;
    rect(-249,-49,498,96,black);rect(-223,-20,446,39,brass);
    for(let k=0;k<50;k++)rect(-219+k*8.84,-14,5,24,olive);
    for(let j=0;j<2;j++)rect(j?225:-250,-88,25,139,black);
    const moving=-426+((P.age*145+113*i)%771);
    within(-321,35,665,98,()=>{for(let n=0;n<6;n++)rect(moving+n*41,51+(n%2)*20,33,38,cols[i])});
    P.ctx.globalAlpha=1;
    const y0=-299+42*Math.sin(Math.min(1,P.q*3)*Math.PI)+233*u+33*prog('a3',1.9)*(1-u);
    if(t<.5){at(-106,y0-36-236*t,.49,()=>chipBoard(0,0,430))}
    else{
     rect(-228,y0+76,465,48,brass);
     for(let j=0;j<42;j++)rect(-218+j*10.5,y0+88,4,34,black);
     rect(-255,y0-44,517,145,black);rect(-224,y0-22,459,72,circuit);
     mark(i?'Slot A':'Slot 1',8,y0+13,43,cream,715,'center','Mono');
    }
   })
  }
  text(got('a2')?'插槽外形相近，电信号不同':'共用 Socket 7 插座规格',152,844,45,cream,1600,560,'center')
 }
 function shelves(){
  rail('秋叶原   /   给速龙配主板','1999　·　上柜次序示意');
  const grow=prog('a6',1.2);
  for(let i=0;i<3;i++){
   const x=113+i*579;
   const amount=i?prog('a6',.77,.35+i*.38):1;
   rect(x,713,512,14,brass);
   for(let r=0;r<11;r++)rect(x+43*r,737,26,24,circuit);
   if(amount>0){P.ctx.globalAlpha=amount;Silicon.board(x+18,316+104*(1-amount)+59*(1-P.q),.55);P.ctx.globalAlpha=1;
    text(['微星','映泰','技嘉'][i],x,787,61,i?cream:acid,501,790,'center','Inter',amount)}
  }
  text(got('a6')?'九月':'八月',97,171,83,cream,675,840);rect(98,277,570+1090*grow,5,mint)
 }
 function cartridge(){
  rect(0,0,1920,968,black);
  const f=prog('a9',.84),key=got('a9')?'argon':'early';
  photo(key,730,0,1190,968,.28+P.q*.51,.3+P.q*.44);
  rect(0,0,736,968,bg);
  bus(-20,807,359,729,5);
  text('1999   /   初代速龙',91,117,40,acid,604,665,'left','Mono');
  text(got('a9')?'第七代':'Athlon',88,286,135,cream,615,875);
  text(got('a9')?'处理器':'早期卡匣',92,466,93,cream,620,790);
  if(got('a9')){text(db.akiba.badge,93,630,37,acid,595,590,'left','Mono');rect(94,685,565*f,6,brass)}
  stamp(key,92,874,627)
 }
 function name(){
  edge();rect(0,0,559,240,bg);
  const fitted=prog('a13',.77);
  Akiba.crt(98,163,2.08,true,()=>{
   mark('Athlon',153,83,38,cream,820,'center');
   line(61,110,237,110,mint,2);
   if(!got('a13')){
    for(let i=0;i<3;i++){const p=pulse(.28,i*.33);rect(70+50*i,182-p*55,39,23,brass);route([70+50*i,182-p*55,89+50*i,195-p*55,109+50*i,182-p*55],bg,2)}
   }else mark('速龙',153,154,63,acid,830,'center')
  });
  text('2000 年初',947,151,48,brass,795,675);
  text(got('a13')?'速龙':'网上征名',938,272,got('a13')?163:118,cream,876,855);
  if(!got('a13'))text('大陆　香港　台湾',949,503,57,acid,839,635,'left','Inter',prog('a12',.53));
  if(fitted>0){const bone=clamp(since('a13')/(T('a16')-T('a13')-1));
   const px=925+859*bone;
   within(890,519,px-890,282,()=>P.ctx.drawImage(P.imgs.fossil,913,529,866,267));
   if(bone<1){rect(px,523,23,275,brass);poly([px-21,504,px+37,504,px+8,531],brass)}
   for(let j=0;j<14;j++)rect(944+54*j,810,36,16,j/14<bone?brass:circuit)}
  text('征名示意',98,826,33,cream,613,510);
  if(got('a14'))text('据《互联网周刊》',957,864,34,cream,761,500)
 }
 function trace(x,y,w,h,hz,c,delta=0){
  const dx=w/(hz*6),off=pulse(.55,delta)*dx;
  within(x,y-10,w,h+29,()=>{
   for(let j=-1;j<14;j++){const left=x+j*dx+off;route([left,y+h,left+dx*.5,y+h,left+dx*.5,y,left+dx,y,left+dx,y+h],c,8)}
  });
 }
 function clock(){
  rail('速龙与奔腾 III   /   主频','时钟周期示意');
  const phase=P.q,theta=P.age*2.2;
  at(475,502,1,()=>{
   circ(0,0,306,pine);circ(0,0,298,black);
   for(let j=0;j<60;j++)at(0,0,1,()=>rect(-3,-285,j%5===0?10:6,j%5===0?42:19,j%5===0?brass:mint),j*spin/60);
   line(0,0,234*Math.sin(theta),-234*Math.cos(theta),acid,9);circ(0,0,23,brass);
   mark('1 s',0,104,61,cream,700,'center','Mono')
  });
  trace(920,325,830,119,1,acid);
  if(!got('a19')){text(got('a18')?'1 GHz':'十亿个周期',924,495,130,cream,848,820);text('每秒',927,707,49,brass,537,600)}
  else{
   text('03.06　速龙',924,493,82,acid,865,810);
   text('03.08　奔腾 III',924,637,82,blue,867,810,'left','Inter',prog('a21',.47));
   text('2000 年　/　公告日期',924,830,38,cream,883,560)
  }
 }
 function xp(){
  rail('奔腾 4 和速龙 XP','时钟频率示意');
  text('奔腾 4',94,212,72,cream,826,810);
  text('2 GHz',95,331,62,blue,607,730,'left','Mono');
  trace(694,237,1056,97,2,blue);
  const u=prog('b2',1.1);
  if(u>0){
   rect(95,503,1680*u,3,mint);
   text('速龙 XP 1800+',94,581,71,cream,609,810,'left','Inter',u);
   text('1.53 GHz',95,694,62,acid,605,730,'left','Mono',prog('b3',.69));
   trace(694,606,Math.max(2,1056*u),99,1.53,acid);
   if(got('b4')){
    for(let j=0;j<7;j++){rect(710+142*j,406,57,36,blue);rect(710+142*j,763,77,36,acid)}
    text('每个周期做的工作并不相同',687,845,41,cream,1098,570);
   }
  }
 }
 function barton(){
  const q=P.q;rail('速龙 XP   /   型号和实际主频','PCPOP   ·   Socket A 散装型号');
  photo('die',922,229,907,501,q,.48);
  stamp('die',923,837,903);
  text('巴顿核心显微照片',926,756,42,cream,907,635);
  text(got('b7')?'巴顿':'型号里的加号',92,213,86,cream,795,820);
  const visible=got('b8');
  for(let j=0;j<2;j++){
   const row=db.prices[j],y=425+j*171;
   if(!j&&!visible)continue;
   text(row[0].slice(2),97,y,65,j?acid:cream,253,790,'left','Mono');
   text(row[1]+' MHz',360,y+9,50,cream,287,630,'left','Mono');
   text(row[2]+' KB',675,y+11,43,brass,215,635,'left','Mono');
   const cap=+row[2]/512;
   for(let k=0;k<16*cap;k++)rect(103+k*44,y+101,36,26,got('b9')&&k===Math.floor(pulse(.47)*16)?cream:j?acid:mint);
  }
  if(!visible){text('2500+  标的是性能档次',98,399,49,acid,791,580)}
  else text('二级缓存',100,814,40,brass,754,610);
  if(got('b10')){const p=pulse(.46);line(336,837,809,837,circuit,6);flare(336,837,809,837,p,acid,14)}
  const cursor=954+pulse(.121)*832;line(cursor,229,cursor,730,cream,5)
 }
 function drive(x,y,z){
  at(x,y,z,()=>{
   poly([0,26,29,0,462,0,486,31,486,586,0,586],olive);rect(17,18,448,547,paper);
   circ(242,236,190,black);circ(242,236,176,mint);circ(242,236,148,olive);circ(242,236,143,mint);
   at(242,236,1,()=>{
    for(let j=0;j<4;j++)at(0,0,1,()=>poly([-20,-167,32,-164,6,-40,-7,-42],cream),j*spin/4);
   },P.age*2.9);
   circ(242,236,53,paper);circ(242,236,26,olive);
   at(387,458,1,()=>poly([-38,0,-6,-210,7,-243,23,-167,37,0],brass),-.25-.22*Math.sin(P.age*1.93));
   circ(387,458,46,black);circ(387,458,27,brass);
   rect(45,461,231,71,bg);mark('80 GB',157,499,44,cream,765,'center','Mono');
   for(let j=0;j<4;j++)via(j%2?452:35,j<2?32:552,10,olive)
  })
 }
 function receipt(){
  const u=P.q;
  rect(0,0,908,968,paper);
  for(let k=0;k<15;k++){circ(22,41+66*k,11,bg);circ(878,41+66*k,11,bg)}
  text('中关村在线论坛  /  '+db.date+'  节选重排',82,108,43,bg,742,715);
  rect(81,237,738,6,bg);
  const idx=[0,1,4,5];const which=got('b19')?2:got('b15')?0:got('b14')?(since('b14')<1.2?3:1):-1;
  for(let i=0;i<4;i++){
   const y=283+114*i,[k,v,a]=db.parts[idx[i]];
   if(which===i)rect(71,y-13,762,77,brass);
   const backing=which===i?brass:paper;
   text(k,85,y,39,bg,149,645,'left','Inter',1,backing);
   text(v,248,y,39,bg,380,655,'left','Mono',1,backing);
   text(a,639,y,39,bg,166,680,'right','Mono',1,backing);
   rect(83,y+80,732,2,olive);
  }
  text('全单合计',83,806,48,bg,303,765);
  text(db.total+' 元',439,784,78,bg,361,785,'right');
  if(got('b16')){
   drive(1198,212,1.07);
   text('楼主估价　/　硬盘示意',1016,84,47,acid,797,630,'center')
  }else{
   const phase=clamp(since('b12')/(T('b16')-T('b12')));
   photo('xp',1038,82,675,724,.12+.78*phase,.5);
   for(let k=0;k<14;k++)rect(1752,91+k*51,67,34,k<phase*14?brass:circuit);
   stamp('xp',997,863,863);
   if(got('b14')){const y=380+233*prog('b15',.92);line(946,y,980,y,brass,7);via(945,y,12)}
  }
  const y1=262+436*u;rect(41,y1,16,120,red);
  if(!got('b16')){
   const xx=1064+clamp(P.age/(T('b16')-T('b12')))*608;
   rect(1034,808,xx-1034,24,brass);via(xx,819,18);
  }
 }
 function author(){
  edge();rect(0,0,606,264,bg);
  photo('brown',1035,70,698,817,.05+.9*P.q,.52);
  stamp('brown',1035,906,824);
  text('2003 年 8 月',92,152,48,acid,798,600);
  text('装机单的末尾',83,316,110,cream,835,850);
  text('楼主的自我介绍',96,501,49,cream,780,620);
  if(got('b22'))text('有钱的话，也许选英特尔',96,666,53,brass,823,665,'left','Serif SC');
  rect(96,587,748*P.q,16,brass);via(96+748*P.q,595,15)
 }
 return {sockets,shelves,cartridge,name,clock,xp,barton,drive,receipt,author,trace};
})();
