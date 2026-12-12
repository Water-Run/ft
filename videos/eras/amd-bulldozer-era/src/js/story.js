const Story=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 const {caption,lens,leads,blocks,fan,parcel,inkStamp,credit,plate,monitor,waves,price,tint}=Parts;
 function bulldozer(){
  const y=193;
  rect(83,y-42,492,95,black);outline(82,y-42,491,95,acid,9);
  for(let j=0;j<6;j++){
   const x=129+79*j;circ(x,y+6,32,acid);circ(x,y+6,23,black);
   at(x,y+6,1,()=>{line(-8,-24,8,24,brass,8);line(-24,8,24,-8,brass,8)},P.age*2.08)
  }
  route([108,152,108,91,187,91,232,12,387,12,409,79,541,79,568,149],acid,11);
  route([270,15,270,82,406,82],acid,9);route([467,76,467,22,489,22,489,74],brass,10);
  line(152,115,329,115,acid,8);line(538,196,679,178,acid,13);
  const u=20*Math.sin(P.age*1.7);
  poly([619,71+u,684,71+u,720,162+u,801,223+u,688,223+u,643,175+u],acid);
  for(let j=0;j<20;j++)rect((j*43+44-pulse(.6)*43),262,28,8,mint)
 }
 function opening(){
  edge();rect(0,0,626,226,bg);
  text('2011    /    AMD',92,119,52,acid,800,690,'left','Mono');
  text('FX',71,226,296,cream,768,920);
  text('八月三十一日',97,624,64,acid,752,703,'left','Inter',prog('o3',.37));
  leads(85,779,683);
  parcel(1143-118*P.q,163,1.12,'FX','AMD FX',black);
  text('包装示意',1116,867,36,cream,576,550,'center')
 }
 function rig(){
  rail('得克萨斯州　/　奥斯汀','极限超频测试台示意');
  const q=P.q;
  text('液氦冷却',92,275,103,cream,757,810);
  text(got('o6')?'8.429 GHz':'测试样片',87,487,123,acid,787,825,'left','Mono');
  waves(99,744,718,8,brass);
  at(981,155,1,()=>{
   rect(0,478,858,157,pine);outline(6,484,846,145,brass,6);
   for(let j=0;j<6;j++){const x=38+j*136;
    rect(x,517,98,72,black);rect(x+15,532,68,38,circuit);for(let i=0;i<8;i++)rect(x+i*13,496,6,25,paper)}
   for(let j=0;j<3;j++)rect(40+47*j,321,29,174,mint);
   rect(244,422,393,85,black);rect(304,328,270,136,brass);
   rect(282,82,312,303,olive);rect(331,82,171,303,mint);rect(511,82,39,303,brass);
   for(let j=0;j<5;j++)rect(279,177+41*j,323,14,pine);
   rect(268,77,337,77,paper);rect(281,83,311,37,black);
   for(let i=0;i<11;i++){
    const a=pulse(.26+(i%4)*.02,i*.093);
    const x=324+(i%6)*43+Math.sin(i+P.age)*115*a;
    tint(1-a,()=>circ(x,93-199*a,17+55*a,cream));
   }
   fan(746,371,98);
   for(let i=0;i<6;i++)rect(93+i*118,655,83,24,i/6<q?acid:circuit)
  })
 }
 function capture(){
  rail('8.429 GHz　/　世界纪录','现场负责人事后回忆　·　示意');
  text('几秒钟',83,254,145,cream,732,898);
  text(got('o9')?'截图和验证文件':'极限条件下的读数',94,526,57,acid,769,670);
  leads(98,744,656);
  at(935,204,1,()=>{
   rect(0,0,876,507,black);outline(8,8,860,490,mint,6);
   rect(39,52,795,293,pine);mark('8.429',427,201,178,acid,800,'center','Mono');waves(70,384,705,9,cream);
   const k=prog('o9',1.43);
   if(k>0)at(425*k,108*k,.64,()=>tint(k,()=>{
    rect(0,0,630,659,paper);rect(31,33,568,444,bg);
    mark('8.429 GHz',315,260,86,cream,740,'center','Mono');mark('验证文件',316,570,68,black,749,'center')
   }),.12*k)
  })
 }
 function pair(){
  rail('鼎好三层　/　北京中关村','2011.10.24　·　柜台示意');
  parcel(198-84*P.q,199,.98,'FX','FX-6100',paper);parcel(1089+82*P.q,199,.98,'FX','FX-8120',black);
  rect(75,755,1759,22,brass);
  text('白纸盒　六核',139,818,58,cream,648,742,'center');
  text('铁盒　八核',1104,818,58,acid,638,742,'center')
 }
 function quote(){
  rail('中关村在线   /   当日报价','速龙 II X4 640   ·   散装');
  price(99,263,859,acid,'速龙 II X4 640','655','人民币　元');
  text('闪龙　速龙　羿龙',1084,276,72,cream,740,720);
  const drop=prog('a5',.62,.3);
  text('665',1084,500,82,cream,230,700,'left','Mono',drop);
  tint(drop,()=>line(1080,548,1080+190*drop,548,red,9));
  text('→　655',1300,500,82,acid,420,760,'left','Mono',drop);
  leads(1094,760,659)
 }
 function vintage(){
  rail('从速龙 FX 到酷睿 2','千颗批量报价　·　美元');
  price(90,255,770,acid,'速龙 FX-60','1031','2006 年一月');
  price(1055,255,770,blue,'酷睿 2 E6600','316','2006 年七月');
  leads(112,816,1612)
 }
 function moduleAt(x,y,z,phase,zen=false){
  // 推土机是一个共享前端和浮点部件的模块，Zen 改为独立的核心。
  at(x,y,z,()=>{
   rect(0,0,740,542,black);outline(5,5,730,532,brass,5);
   const fill=zen?blue:acid;
   if(!zen){rect(38,32,664,94,fill);mark('两边共用取指、解码',366,78,42,bg,775,'center')}
   for(let j=0;j<2;j++){
    const d=38+j*347;
    if(zen){rect(d,32,317,91,fill);mark('两条线程',d+158,77,41,bg,765,'center')}
    const xx=d+156;
    for(let i=-3;i<=3;i++)line(xx+i*27,125,xx+i*27,429,circuit,7);
    for(let k=0;k<5;k++)rect(d+48+43*k,127+pulse(.59,j*.48+phase)*247,30,29,fill);
    rect(d,206,317,130,pine);outline(d,206,317,130,mint,3);
    mark(zen?'核心 '+(j+1):'整数核心 '+(j+1),d+158,272,44,cream,740,'center');
    if(zen){rect(d,414,317,97,fill);mark('浮点运算',d+158,462,41,black,730,'center')}
   }
   if(!zen){rect(38,414,664,97,brass);mark('两边共用浮点运算',370,462,43,black,770,'center')}
  })
 }
 function modules(){
  rail('FX-8150　/　推土机','模块示意');
  const u=prog('a10',2.23);
  for(let j=0;j<4;j++){
   const x=91+442*j,y=261+79*(1-u);
   rect(x,y,405,393,black);outline(x+4,y+4,397,385,mint,5);rect(x+22,y+26,361,59,acid);
   blocks(x+29,y+110,353,163,2,2);
   rect(x+22,y+299,361,68,brass);
   text('模块 '+(j+1),x,764,50,cream,401,680,'center');
  }
  text('八核，四个模块',97,152,63,acid,1651,732)
 }
 function detail(){
  const zen=since('e11')>-.3;
  rail(zen?'Zen   /   两个独立核心':'推土机   /   一个模块','结构示意');
  const phase=zen?0:got('a15')?2:got('a14')?1:0;
  const note=zen?'各有一套':phase===2?'合用一套':phase===1?'各做各的':'两边合用';
  caption('',note,zen?'浮点运算部件':phase===2?'浮点运算':phase===1?'整数运算':'取指、解码',zen?'每核可跑两条线程':'');
  moduleAt(920,203,1.16,0,zen);leads(102,755,673)
 }
 function area(){
  // 同样大小的两片硅：左边每个核心各带一套前端和浮点，右边两核一组合用这两样，同样面积排下更多整数核心。面积为示意。
  rail('推土机　/　一片硅上的核心数','面积示意　·　非实际版图');
  const die=(x,label,c)=>{rect(x,186,700,560,black);outline(x+6,192,688,548,mint,5);text(label,x,772,42,c,700,650,'center')};
  die(130,'取指解码与浮点各核一套',cream);die(1090,'取指解码与浮点两核合用',acid);
  for(let i=0;i<6;i++){
   const x=160+(i%3)*218,y=216+Math.floor(i/3)*262,k=prog('a16',.5,i*.06);
   tint(k,()=>{rect(x,y,200,240,pine);rect(x+12,y+12,176,52,acid);rect(x+12,y+80,176,82,mint);rect(x+12,y+176,176,52,brass)});
   // a17 逐个数整数核心：左边每 0.42 秒数一个，右边每 0.32 秒数一个，同时数完。
   const n=P.rise((P.t-T('a17')-.2-i*.42)/.3);
   if(n>0)tint(n,()=>{rect(x+12,y+80,176,82,cream);mark(String(i+1),x+100,y+122,48,bg,'800','center','Mono')});
  }
  for(let i=0;i<4;i++){
   const x=1120+(i%2)*326,y=216+Math.floor(i/2)*262,k=P.rise((P.t-T('a16')-.4-i*.32)/.55);
   if(k<=0)continue;
   at(x,y-40*(1-k),1,()=>tint(k,()=>{rect(0,0,310,240,pine);rect(12,12,286,52,acid);rect(12,80,136,82,mint);rect(162,80,136,82,mint);rect(12,176,286,52,brass)}));
   for(let c=0;c<2;c++){
    const j=i*2+c,n=P.rise((P.t-T('a17')-.2-j*.32)/.3);
    if(n>0)tint(n,()=>{rect(x+12+150*c,y+80,136,82,cream);mark(String(j+1),x+80+150*c,y+122,48,bg,'800','center','Mono')});
   }
  }
  const show=prog('a17',.5,2.75);
  text('核心 × 6',130,836,40,cream,700,620,'center','Mono',show);
  text('核心 × 8',1090,836,40,acid,700,620,'center','Mono',show);
 }
 function lanes(){
  const game=since('b19')>-.25;
  rail(game?'游戏里的先后次序':'八路计算','线程调度示意');
  headline(game?'等上一步算完':'能不能拆成八份',92,162,1600,77);
  for(let j=0;j<8;j++){
   const x=105+j*216;rect(x,311,187,439,black);outline(x,311,187,439,circuit,5);
   const active=game?Math.floor(pulse(.27)*8)===j:true;
   for(let k=0;k<8;k++)rect(x+23,339+48*k,141,35,active&&pulse(.45,j*.07)>k/8?acid:pine);
   text(String(j+1),x,797,51,cream,183,730,'center','Mono')
  }
  if(game)leads(102,881,1633,3)
 }
 function drawBoth(){
  const first=since('b3')<-.2;
  rail(first?'2005　/　秋叶原咖啡馆':'2011　/　渲染测试',first?'双核演示　·　示意':'同一幅图　·　示意');
  for(let i=0;i<2;i++){
   const x=99+i*882;
   monitor(x,196,834,P.q*(first?(i?1.91:1):(i?1.17:.88)),first?(i?2:1):1);
   text(first?(i?'双核':'单核'):(i?'六核羿龙':'八核推土机'),x,784,57,i?acid:cream,815,749,'center');
  }
  if(!first)text('只开一条线程',100,875,37,cream,1708,570,'center')
 }
 function pipeline(){
  rail('一条线程   /   推土机','流水线与缓存示意');
  headline('把处理过程分得更细',95,190,1662,85);
  for(let k=0;k<9;k++){
   const x=97+193*k;rect(x,425,148,196,black);
   for(let n=0;n<5;n++)rect(x+13,439+n*35,122,23,n<3?circuit:brass);
   if(k<8)line(x+148,518,x+193,518,mint,11)
  }
  const x=97+1554*pulse(.19);
  rect(x,421,122,207,acid);for(let j=0;j<4;j++)rect(x+14,446+j*44,93,25,black);
  text(got('b11')?'读缓存，有时还得多等几个周期':'提高时钟频率',95,760,53,cream,1456,651)
 }
 function ranking(){
  rail('ComputerBase　/　Cinebench R11.5','CPU 多线程　·　分数越高越快');
  headline('让所有线程一起画',91,170,1631,81);
  const labels=['酷睿 i7-2600K','FX-8150','羿龙 II X6 1100T'];
  for(let i=0;i<3;i++){
   const y=354+168*i,c=i===0?blue:i===1?acid:mint;
   text(labels[i],99,y+4,49,cream,481,704);
   text(['四核八线程','四模块八线程','六核六线程'][i],102,y+79,32,cream,408,548);
   const f=clamp(P.age/(P.span*.64)),len=+db.cbr[i]*133;
   rect(614,y,len,98,black);rect(614,y,len*f,98,c);
   within(614,y,len*f,98,()=>{for(let j=0;j<9;j++)rect(611+len*pulse(.23,j/9),y,13,98,pine)});
   text(db.cbr[i],1588,y+8,66,c,226,773,'right','Mono',P.rise((f-.32)*4))
  }
  text('FX 比羿龙多 0.13 分',613,849,47,acid,1087,715,'left','Inter',prog('b15',.6))
 }
 function pile(){
  // 打桩机先以实物出场；讲到那轮测试时，照片让位给同价位的两组成绩，以 i5-3470 记为 100。
  const chart=prog('c4',.8,-.3),same=prog('c3',.7);
  rail('2012 年十月　/　打桩机',chart>.5?'TechSpot　·　i5-3470 记为 100':'TechSpot　·　同价位测试');
  text('FX-8350',99,196,104,acid,760,840);
  text('酷睿 i5-3470',99,347,70,blue,760,760,'left','Inter',same);
  route([100,476,100+640*same,476],brass,6);
  text('约 200 美元',99,512,78,cream,760,820,'left','Inter',same);
  text('同一价位',102,623,44,brass,700,640,'left','Inter',same);
  tint(1-chart,()=>within(965,178,848,604,()=>photo('fx8350',929,174-126*clamp((P.t-T('c1'))/14),930,930,.53,.5)));
  text('IToms   /   CC BY-SA 3.0',972,832,28,cream,841,535,'left','Mono',1-chart);
  if(chart>0){
   const grow=(t0,d)=>P.rise((P.t-t0)/d);
   const base=grow(T('c4')-.1,.9),apps=grow(T('c5')+.15,1.1),games=grow(T('c5','玩游戏')-.1,1.1);
   const x0=966,unit=5.6;
   const groups=[['应用组',113,'+13%',apps,236],['游戏组',97,'−3%',games,520]];
   for(const [name,v,delta,f,y] of groups){
    text(name,x0,y,46,cream,420,700,'left','Inter',chart);
    tint(chart,()=>{
     rect(x0,y+78,unit*100*base,62,blue);
     rect(x0,y+156,unit*v*f,62,acid);
     if(f>0)within(x0,y+156,unit*v*f,62,()=>{for(let j=0;j<5;j++)rect(x0+unit*v*f*pulse(.21,j/5)-6,y+156,12,62,brass)});
    });
    text(delta,x0+unit*Math.max(v,100)+30,y+158,54,acid,200,760,'left','Mono',chart*P.rise((f-.85)*7));
   }
   tint(chart,()=>{for(let k=0;k<17;k++)rect(x0+unit*100-2,300+k*28,5,16,cream)});
   text('100',x0+unit*100-60,800,36,cream,120,600,'center','Mono',chart*base);
  }
  leads(102,842,684,3)
 }
 function cooler(heat,boxed){
  // 散热片、风扇和处理器；heat 为 220 W 热流的显影程度，boxed 为装进整机机箱的程度。
  const s=lerp(1,.62,boxed),cx=lerp(1340,1430,boxed),cy=lerp(486,440,boxed);
  tint(boxed,()=>{
   rect(1160,128,616,762,black);outline(1168,136,600,746,mint,6);
   for(let j=0;j<4;j++)rect(1206,742+j*30,170,12,circuit);
   circ(1716,792,15,acid);rect(1206,176,520,40,pine);
  });
  at(cx,cy,s,()=>{
   // 侧视的塔式散热器：左边鳍片，右边风扇，处理器在鳍片正下方，热量沿鳍片往上走。
   rect(-370,282,400,60,black);rect(-268,290,196,44,circuit);outline(-268,290,196,44,brass,4);
   for(let k=0;k<3;k++)rect(-240+k*66,-236,14,520,brass);
   for(let j=0;j<13;j++){const y=-236+j*40,glow=heat*(.55+.35*Math.sin(j*.8+1));rect(-360,y,380,16,mint);tint(glow,()=>rect(-360,y,380,16,brass))}
   for(let i=0;i<16;i++){
    const v=pulse(.3,i/16),a=Math.sin(v*Math.PI)*heat;
    if(a>.02)tint(a,()=>rect(-345+(i*53)%350,270-v*520,14,24,i%2?acid:cream));
   }
   fan(214,24,236);
  })
 }
 function hot(){
  rail('FX-9590　/　2013 年',got('c13')?'整机示意':'规格表与散热器示意');
  // 规格表一开始就写全，旁白读到哪一行，高亮就停在哪一行；中间几行只示意表格还长。
  const rowY=[198,318,438,520,602,684];
  const row=prog('c10',.5)+4*clamp((P.t-T('c11')-.2)/3.1);
  const i=Math.min(4,Math.floor(row)),hy=lerp(rowY[i],rowY[i+1],row-i);
  rect(92,150,780,660,paper);outline(104,162,756,636,olive,4);
  outline(116,hy-22,732,104,bg,6);rect(104,hy-22,14,104,brass);
  const lines=[['最高加速频率','5 GHz'],['基础频率','4.7 GHz']];
  lines.forEach(([k,v],j)=>{text(k,140,rowY[j],44,bg,360,700);text(v,450,rowY[j]-10,74,bg,380,800,'right','Mono')});
  for(let j=2;j<5;j++){rect(140,rowY[j]+4,250+40*(j%2),20,'#c9b99c');rect(560,rowY[j]+4,170,20,'#c9b99c')}
  text('热设计功耗',140,rowY[5],44,bg,360,700);text('220 W',450,rowY[5]-10,74,red,380,800,'right','Mono');
  cooler(prog('c12',1.6,.2),prog('c13',1.3,.1));
 }
 function sun(x,y,k){
  tint(k,()=>{circ(x,y,30,acid);for(let j=0;j<8;j++){const a=j*Math.PI/4;line(x+Math.cos(a)*42,y+Math.sin(a)*42,x+Math.cos(a)*58,y+Math.sin(a)*58,acid,7)}})
 }
 function summers(){
  // 同一条时间轴上，测试台只需撑几秒，买主的电脑要一年年用下去。长度只示意先后与悬殊，不标具体时长。
  rail('从测试台到家用电脑','同一时间轴　·　示意');
  cooler(1,1);
  const a=prog('c14',1.1,.3),b=clamp((P.t-T('c15')-.2)/3.3);
  text('奥斯汀测试台',96,212,50,acid,700,760,'left','Inter');
  // 测试台上的读数只撑几秒：读数屏亮起、计时条走完一小截后熄掉，截图留在旁边。
  const hold=clamp((P.t-T('c14')-.3)/3),off=P.rise((P.t-T('c14')-3.4)/.5);
  line(98,346,1010,346,circuit,6);rect(98,316,30*hold,60,acid);
  tint(a,()=>{rect(470,190,420,112,black);outline(476,196,408,100,mint,4)});
  tint(a*(1-.75*off),()=>mark('8.429 GHz',680,246,60,acid,'800','center','Mono'));
  if(off>0)at(860,180+40*(1-off),.26,()=>tint(off,()=>{rect(0,0,630,520,paper);rect(31,33,568,330,bg);mark('8.429 GHz',315,198,86,cream,'800','center','Mono');mark('截图',316,440,68,black,'800','center')}),.12);
  text('家用电脑',96,488,50,cream,700,760,'left','Inter',prog('c15',.6));
  line(98,622,1010,622,circuit,6);rect(98,592,912*P.rise(b),60,brass);
  for(let j=0;j<4;j++)sun(240+j*235,722,P.rise((b*912-(142+j*235))/90));
 }
 function years(){
  rail('高端桌面 FX　/　架构代号','四代设计的产品去向');
  const names=['推土机','打桩机','压路机','挖掘机'];
  at(234,227,1.6,bulldozer);
  for(let i=0;i<4;i++){
   const x=101+i*437;
   text(names[i],x,696,60,i<2?acid:cream,376,790,'center');
   rect(x+31,807,320,12,i<2?acid:circuit);
   if(got('d3'))text(i<2?'桌面 FX':'没有高端 FX',x,839,38,cream,376,580,'center')
  }
 }
 function cores(){
  const intel=got('d10');
  rail(intel?'2016 年春末　/　高端桌面':'2014 年　/　不同的产品去向','核心数量示意');
  headline(intel?'酷睿 i7-6950X':'英特尔桌面旗舰',94,191,1533,85);
  blocks(102,392,1710,257,intel?10:8,intel?10:8,blue);
  text(intel?'十核　/　1723 美元':'八核',96,762,78,blue,895,788);
  if(!intel&&got('d5'))text('AMD 压路机进入 A 系列',815,769,51,cream,992,694,'right')
 }
 function value(){
  rail('2016 年二月　/　入门桌面','AMD　·　建议零售价');
  caption('','挖掘机','速龙 X4 845');
  text('十年前，速龙曾是千美元旗舰',92,626,40,cream,706,550,'left','Inter',prog('d8',.5));
  if(got('d9'))price(945,279,823,acid,'速龙 X4 845','69.99','美元　/　首发建议价');
  else{plate(1358,463,2.05,-.13+.2*P.q);text('封装示意',1061,846,33,cream,561,574,'center')}
  leads(102,805,682,4)
 }
 function drawing(){
  rect(0,0,1920,968,black);
  const u=P.q;
  for(let j=0;j<33;j++)line(909+j*27,125,909+j*27,854,pine,2);
  for(let j=0;j<28;j++)line(909,125+j*27,1772,125+j*27,pine,2);
  text('AMD　/　新核心',92,127,47,acid,785,679);
  const k=got('e5')?2:got('e4')?1:0;
  text(['2012','2014','2015.05'][k],80,277,136,cream,779,830,'left','Mono');
  text(['另一张图纸','苏姿丰出任 CEO','Zen'][k],90,539,75,acid,784,759);
  text('研发进度示意',98,847,32,cream,748,530);
  within(919,102,865*clamp(u*1.12),792,()=>{chipBoard(985,177,673);
   blocks(1145,338,362,129,4,4);blocks(1145,490,362,129,4,4,brass)});
  const x=937+829*u;rect(x,122,8,759,cream);
  poly([x-26,81,x+26,81,x,133],acid);
  leads(90,727,674,3)
 }
 function goal(){
  // 沿用上一镜的图纸网格。扫描线每过一个时钟周期，两行各落下这个周期做完的指令：挖掘机 5 格，Zen 目标 7 格（多四成）。
  rect(0,0,1920,968,black);
  for(let j=0;j<71;j++)line(j*27,125,j*27,968,pine,2);
  for(let j=0;j<31;j++)line(0,125+j*27,1920,125+j*27,pine,2);
  rail('Zen　/　相比挖掘机','研发目标　·　不代表实测');
  const n=8,x0=372,cw=180;
  const sweep=clamp((P.t-T('e6')-.3)/6.2),cyc=sweep*n;
  const power=got('e10')?clamp((P.t-T('e10')-.2)/2.4):0;
  // e8 起比较已经讲完，挖掘机一行退淡；e9 讲“定下四成的目标”时，Zen 每个周期多出的两格逐个从虚框变实，整格染上暖色。
  const dimEx=P.rise((P.t-T('e8')-.2)/.8);
  const commit=i=>P.rise((P.t-T('e9')-.1-i*.45)/.4);
  text('时钟',99,186,44,cream,240,650);
  for(let i=0;i<n;i++){const x=x0+i*cw;route([x,252,x,192,x+cw*.5,192,x+cw*.5,252,x+cw,252],brass,8)}
  const rows=[['挖掘机',5,0,366,cream],['Zen 目标',7,2,526,acid]];
  for(const [name,count,extra,y,c] of rows){
   const fade=extra?1:1-.62*dimEx;
   text(name,99,y+14,52,c,250,760,'left','Inter',fade);
   for(let i=0;i<n;i++){
    const x=x0+i*cw,on=clamp((cyc-i)*2.5)*fade;
    rect(x+8,y,cw-16,104,'#1a100c');tint(fade,()=>outline(x+8,y,cw-16,104,circuit,3));
    if(extra)tint(commit(i)*.3,()=>rect(x+8,y,cw-16,104,acid));
    for(let k=0;k<count;k++){
     const tx=x+20+k*21,target=k>=count-extra;
     if(on<=0)continue;
     if(target){outline(tx,y+20,15,64,acid,3);tint(on*commit(i),()=>rect(tx,y+20,15,64,acid))}
     else tint(on,()=>rect(tx,y+20+(1-on)*30,15,64,c))
    }
    if(extra){const c2=commit(i);if(c2>0&&power<=0){const f=Math.sin(Math.min(1,(P.t-T('e9')-.1-i*.45)/1)*Math.PI);tint(f*.9,()=>{outline(x+8,y,cw-16,104,cream,6);rect(x+8,y-20,cw-16,10,cream)})}}
    if(extra&&power>0){const p=clamp((power*n-i)*2.5);tint(p*.9,()=>outline(x+8,y,cw-16,104,cream,5))}
   }
  }
  text('+40%',x0+n*cw-170,650,50,acid,170,800,'right','Mono',P.rise((sweep-.95)*12));
  text('功耗',99,742,52,brass,250,760,'left','Inter',prog('e10',.5));
  if(power>0)for(let i=0;i<n;i++){
   const x=x0+i*cw,p=clamp((power*n-i)*2.5);
   rect(x+8,738,cw-16,58,'#1a100c');outline(x+8,738,cw-16,58,circuit,3);
   tint(p,()=>rect(x+20,752,(cw-40)*p,30,brass));
  }
  const head=power>0&&power<1?power:sweep<1&&sweep>0?sweep:-1;
  if(head>=0){const hx=x0+head*n*cw;rect(hx-3,170,6,power>0?650:520,cream)}
 }
 function building(){
  const street=since('z14')>-.25;
  rect(0,0,1920,968,street?'#20323a':bg);
  for(let j=0;j<10;j++){
   const x=689+193*j-268*P.q;
   const y=88+(j*137)%251;rect(x,y,195,899,j%2?pine:circuit);
   poly([x,y,x+86,y-52,x+190,y-22,x+190,y],black);
   for(let a=0;a<3;a++)for(let b=0;b<10;b++)rect(x+25+53*a,y+49+63*b,32,35,(a*11+b*7+j)%6===0?brass:black)
  }
  rect(0,799,1920,183,black);
  for(let j=0;j<12;j++)rect(j*273-P.q*461,899,136,16,paper);
  if(street){for(let i=0;i<2;i++){
   const x=789+624*i-181*P.q;rect(x,405,13,405,mint);route([x,442,x,391,x+61,351,x+153,351],mint,11);rect(x+117,343,80,24,cream)
  }
   // 记者散场后沿街往回走：从 z16 起入画，步幅随时间摆动，只示意人物，不画表情。
   const w=P.t-T('z16')+.4;
   if(w>0){
    const x=lerp(880,1560,clamp(w/7)),sw=Math.sin(w*6.2),k=clamp(w/.5);
    tint(k,()=>at(x,796,1,()=>{
     line(-6,-92,-6+26*sw,0,black,15);line(6,-92,6-26*sw,0,black,15);
     P.draw('M-30 -205Q0 -222 30 -205L36 -92L-36 -92Z',olive);
     line(-26,-190,-30-22*sw,-110,olive,13);line(26,-190,30+22*sw,-110,olive,13);
     circ(0,-236,26,paper);P.draw('M-27 -242Q-22 -270 4 -266Q30 -262 27 -238L18 -248L-12 -250Z',black);
    }));
   }
  }
  poly([0,0,767,0,767,703,571,881,0,881],black);
  text('2016.08',91,149,66,acid,610,674,'left','Mono');
  text('旧金山',86,299,135,cream,642,854);
  text(street?'散场以后':'圣瑞吉酒店',89,533,71,acid,625,737);
  text('街景示意',95,724,36,cream,570,575)
 }
 function match(){
  rail('旧金山　/　AMD 现场演示','八核　·　十六线程　·　工程样片');
  text('Zen',111,256,119,acid,722,868);text('英特尔',1002,257,112,blue,781,832);
  waves(104,509,766,6,acid);waves(1006,509,764,6,blue);
  if(got('z5'))text('同频　3 GHz',99,728,83,cream,1711,664,'center');
 }
 function show(){
  rail('Blender　/　渲染一颗芯片','据 PC Perspective　·　先后顺序示意');
  for(let i=0;i<2;i++){
   const x=92+i*890;
   monitor(x,193,846,clamp(P.age/Math.max(P.span-(i?.5:2.06),1)),2);
   text(i?'英特尔':'AMD Zen',x,800,60,i?blue:acid,833,777,'center')
  }
 }
 function secs(){
  // 两段计时用同一把尺：每秒 190 像素。奥斯汀读数撑住约三秒半，旧金山两幅画先后相差约一秒半，均为示意长度。
  rail('两次计时','当事人与记者回忆　·　同一比例尺　·　刻度为秒　·　示意');
  const S=150,hold=3.5,gap=1.6;
  text('2011　奥斯汀',97,166,52,acid,780,772);
  text('2016　旧金山',981,166,52,blue,780,772);
  const ta=P.t-T('z11')-.3,tb=P.t-T('z12')-.2;
  at(97,262,.86,()=>{
   rect(0,0,876,507,black);outline(8,8,860,490,mint,6);
   rect(39,52,795,293,pine);mark('8.429',427,201,178,acid,800,'center','Mono');waves(70,384,705,9,cream);
   const k=P.rise((ta-hold+.4)/.6);
   if(k>0)at(425*k,60*k,.56,()=>tint(k,()=>{rect(0,0,630,659,paper);rect(31,33,568,444,bg);mark('8.429 GHz',315,260,86,cream,740,'center','Mono');mark('截图',316,570,68,black,749,'center')}),.12*k);
  });
  const fa=clamp(tb/1.7),fb=clamp(tb/(1.7+gap));
  for(let i=0;i<2;i++){
   const x=981+i*430;
   monitor(x,282,390,i?fb:fa,1);
   text(i?'英特尔':'AMD Zen',x,588,42,i?blue:acid,390,760,'center');
  }
  line(97,758,97+S*5,758,circuit,4);line(981,758,981+S*5,758,circuit,4);
  for(let j=0;j<=4;j++){rect(97+S*j-2,742,4,32,circuit);rect(981+S*j-2,742,4,32,circuit)}
  const la=clamp(ta/hold)*hold*S,lb=clamp((tb-1.7)/gap)*gap*S;
  rect(97,724,la,30,acid);rect(981,724,lb,30,blue);
  text('读数维持',97,806,38,cream,400,600,'left','Inter',prog('z11',.6,.3));
  text('先后之差',981,806,38,cream,400,600,'left','Inter',P.rise((tb-1.7)*3));
 }
 function ryzen(){
  const u=P.q;rect(0,0,1920,968,'#202139');
  text('2016.12',92,161,73,'#ff9270',857,722,'left','Mono');
  text('Ryzen',79,335,200,cream,894,908);
  text('正式公布品牌名',101,685,57,cream,712,649);
  for(let i=0;i<3;i++){
   const y=263+i*125+(2-i)*143*(1-P.rise(u));
   poly([1055,y,1396,y-144,1746,y,1396,y+144],'#4b4464');
   route([1055,y,1396,y-144,1746,y,1396,y+144,1055,y],'#ff9270',13);
   rect(1314,y-15,166,30,cream)
  }
  leads(95,827,752,3)
 }
 return {opening,rig,capture,pair,quote,vintage,modules,detail,lanes,drawBoth,pipeline,ranking,pile,hot,area,years,cores,value,drawing,goal,building,match,show,secs,ryzen,
  packageShot:()=>lens('fx4100','2011.10.12','AMD FX','推土机','FX-4100 实物'),
  cover:()=>inkStamp('Bulldozer  /  2011–2016','fx8350',bulldozer),
  chip:area,
  box:()=>lens('fx9590','最高加速频率','5 GHz','FX-9590','2013 年六月　洛杉矶'),
  summers,
  receipt:()=>credit(bulldozer)};
})();
