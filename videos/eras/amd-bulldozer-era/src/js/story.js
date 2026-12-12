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
   if(k>0)at(425*k,108*k,.64,()=>{
    rect(0,0,630,659,paper);rect(31,33,568,444,bg);
    mark('8.429 GHz',315,260,86,cream,740,'center','Mono');mark('验证文件',316,570,68,black,749,'center')
   },.12*k)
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
  text('降了 10 元',1084,505,97,acid,702,770,'left','Inter',prog('a5',.62));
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
  rail('2012 年十月　/　打桩机','TechSpot　·　同价位测试');
  lensPanel();
  text('约 200 美元',90,181,94,acid,921,838);
  text('FX-8350',99,400,68,cream,792,770);
  text('酷睿 i5-3470',99,518,65,blue,769,738);
  if(got('c4'))text('应用领先　/　游戏稍慢',99,749,51,cream,841,680);
  leads(102,842,684,3)
 }
 function lensPanel(){
  within(965,178,848,604,()=>photo('fx8350',929,174-126*P.q,930,930,.53,.5));
  stamp('fx8350',972,832,841)
 }
 function hot(){
  rail('FX-9590　/　2013 年','热设计功耗与散热器示意');
  text('4.7 GHz',98,232,119,cream,791,819,'left','Mono');text('基础频率',99,397,46,brass,731,628);
  text('5 GHz',98,546,132,cream,791,828,'left','Mono');text('最高加速频率',103,728,46,brass,704,631);
  for(let j=0;j<25;j++){const x=1045+27*j;rect(x,274,13,454,mint)}
  fan(1370,504,327);
  text('220 W',1012,803,82,acid,752,788,'center','Mono',prog('c12',.5))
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
  rail('Zen　/　相比挖掘机','研发目标　·　不代表实测');
  text('每周期完成的指令数',98,201,78,cream,1700,750);
  waves(98,409,1680,8,brass);
  text('提高四成',95,609,146,acid,899,838);
  if(got('e9'))text('功耗也要一起算',957,688,63,cream,827,718,'right')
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
  }}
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
  rail('两次计时','记者回忆　·　示意');
  const arr=[['2011　奥斯汀','截下频率纪录','几秒钟'],['2016　旧金山','两幅画的先后','一两秒']];
  for(let j=0;j<2;j++){
   const x=97+j*881;
   text(arr[j][0],x,195,55,j?blue:acid,814,772);
   text(arr[j][1],x,344,64,cream,824,777);
   text(arr[j][2],x,504,104,cream,819,834);
   waves(x,747,768,j?4:6,j?blue:acid)
  }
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
 return {opening,rig,capture,pair,quote,vintage,modules,detail,lanes,drawBoth,pipeline,ranking,pile,hot,years,cores,value,drawing,goal,building,match,show,secs,ryzen,
  packageShot:()=>lens('fx4100','2011.10.12','AMD FX','推土机','FX-4100 实物'),
  cover:()=>inkStamp('','AMD No!','农机年代','Bulldozer  /  2011–2016','fx8350',bulldozer),
  chip:()=>lens('fx6100','推土机实物','FX-6100','六个整数核心','同架构的六核型号'),
  box:()=>lens('fx9590','最高加速频率','5 GHz','FX-9590','2013 年六月　洛杉矶'),
  summers:()=>{rail('从测试台到家用电脑','处理器散热示意');caption('','几个夏天','长期使用中的散热');fan(1360,521,369);leads(96,792,675)},
  receipt:()=>credit('农机年代',bulldozer)};
})();
