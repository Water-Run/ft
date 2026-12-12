// 2017 年与 2024 年的两次开门，穿插 1999 年的街景回忆。人数只在史料给出时标注。
const Story=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 const {caption,lens,leads,blocks,fan,parcel,inkStamp,credit,plate,monitor,waves,price,tint}=Parts;
 function stackMark(){
  for(let j=0;j<3;j++){
   const y=81+j*63+Math.sin(P.age*1.38)*14*(j-1);
   poly([32,y,207,y-74,384,y,209,y+74],circuit);
   route([32,y,207,y-74,384,y,209,y+74,32,y],acid,10);
   route([208,y,598,y,651,y-57,810,y-57],acid,8);
   via(815,y-57,14,acid);
   rect(289+pulse(.52,j*.12)*222,y-9,76,19,cream)
  }
 }
 function pedestrian(x,y,j,walk=false,bag=false){
  const stride=walk?Math.sin(P.age*9+j)*18:0;
  const pigment=[acid,blue,paper,mint,brass][j%5];
  at(x,y,1+(j%4)*.042,()=>{
   poly([-28,-97,0,-97,6+stride,-5,-19+stride,-5],black);
   poly([0,-97,29,-97,34-stride,-6,8-stride,-6],black);
   rect(-32+stride,-11,39,12,cream);rect(-1-stride,-11,38,12,cream);
   rect(-10,-175,23,41,brass);
   circ(-6,-186,29,paper);rect(-29,-187,5,5,bg);
   P.draw('M-40 -191Q-36 -226 1 -219Q38 -207 24 -173L8 -160L-4 -169L-6 -190L-18 -203Z',black);
   if(j%3===0){rect(-45,-206,63,9,pigment);poly([-26,-205,-18,-224,17,-224,26,-205],pigment)}
   if(j%3===1){rect(-33,-194,22,13,pine);rect(-8,-192,18,4,pine)}
   P.draw('M-14 -161Q20 -165 32 -135L38 -84L-33 -84L-28 -146Z',pigment);
   poly([-12,-145,-3,-136,-37,-97,-54,-105],pigment);circ(-47,-101,9,paper);
   P.draw('M21 -140Q55 -161 55 -86L29 -86Z',black);
   line(4,-152,25,-86,olive,7);
   if(bag){outline(-57,-103,22,31,cream,4);rect(-69,-80,53,60,cream);rect(-69,-70,53,9,acid)}
  })
 }
 function street(old=false,day=false){
  const q=P.q,dx=230*q,x=896-dx;
  // 镜头沿电器店门面横移，夜路上只有前一场雨留下的反光。
  rect(0,0,1920,968,day?'#b5d7e7':pine);
  for(let i=0;i<11;i++){
   const xx=i*198-dx*.26,y=75+i*87%227;
   rect(xx,y,198,698,day?mint:i%2?circuit:bg);
   for(let a=0;a<3;a++)for(let b=0;b<7;b++)rect(xx+18+a*57,y+29+b*67,34,37,(a+b+i)%4===0?brass:pine)
  }
  rect(0,706,1920,262,day?'#817a88':old?'#31594c':'#3b3c58');
  for(let j=0;j<16;j++)poly([172*j-dx,802,172*j-dx+78,802,196*j-dx-45,860,196*j-dx-141,860],day?paper:old?'#548273':'#60637d');
  if(!day&&!old)for(let j=0;j<24;j++){const amp=10+9*Math.sin(j+P.age*2);rect(798+j*169%1133-dx*.23,757+(j*47)%196,83+amp,6,j%2?mint:acid)}
  const sign=old?'#d5f585':day?paper:acid;
  at(x,0,1,()=>{
   rect(0,-5,1254,753,black);rect(20,0,1215,733,old?'#2e7461':circuit);
   for(let k=0;k<9;k++){rect(28+k*141,0,122,115,black);rect(35+k*141,0,105,102,k%3===1?brass:pine)}
   rect(-7,117,1265,155,black);rect(0,126,1252,136,sign);
   mark(old?'Athlon':day?'电脑店':'Ryzen',40,195,98,black,880);
   for(let j=0;j<11;j++)poly([732+j*48,143,758+j*48,143,705+j*48,239,679+j*48,239],bg);
   rect(44,281,1160,433,day?mint:paper);
   for(let r=0;r<5;r++){
    for(let j=0;j<12;j++){rect(67+j*94,290+r*81,65,66,black);rect(74+j*94,295+r*81,48,11,acid)}
    rect(54,354+r*81,1146,8,circuit)
   }
   const open=old?prog('z3',2.68):day?0:prog('o3',1.5);
   within(32,270,1179,433,()=>{
    for(let k=0;k<19;k++){const top=267+k*24-418*open;
     rect(29,top,1184,23,old?'#75907a':day?'#b7b1a9':'#737895');rect(29,top+18,1184,5,old?'#355443':pine)}
   });
   rect(0,702,1253,26,black);rect(-17,728,1265,20,day?paper:mint)
  });
  const n=old?3:day?10:12;
  for(let j=0;j<n;j++){
   const p=day||old?1:prog('o3',1.17,j*.23);
   if(!p)continue;
   const xx=x+278+(old?161:97)*j;
   pedestrian(lerp(2120+j*92,xx,p),849+j%3*15,j,p<1,!old&&!day&&got('o5'))
  }
  const shade=old?'#071f1c':black;
  poly([0,0,661,0,661,699,539,828,0,828],shade);
  text(old?'1999.08':day?'2024.11.15':got('o5')?'2017.03.03':'2017.03.02',93,132,50,sign,542,731,'left','Mono');
  text('东京',82,244,128,cream,515,843);
  text('秋叶原',85,408,133,cream,551,884);
  const foot=old?'三位顾客':day?'上午十一点':got('o5')?'00:00  交货':got('o4')?'22:00':got('o3')?'20:00':'雨后';
  text(foot,91,630,68,sign,540,689);
  text('街景示意',98,882,35,cream,423,570);
 }
 function name(){
  caption('2017.03','Ryzen','锐龙','东京　/　零点交货');
  parcel(1127-P.q*133,162,1.12,'Ryzen','AM4',black);leads(90,760,640);
  text('包装示意',1071,865,38,cream,649,512,'center')
 }
 function sale(){
  const ret=since('e22')>-.25;
  rail(ret?'初代 AM4　/　五年之后':'秋叶原　/　三家店约三百人','购物示意');
  text(ret?'2022':'2017',89,219,115,acid,709,765,'left','Mono');
  text('只买一颗',86,405,126,cream,757,860);
  text(ret?'有些老主板还能用':'配套主板先卖完了',89,645,63,acid,790,744);
  leads(101,807,666);
  at(1101,193,1,()=>{
   route([156,253,156,135,217,31,375,31,441,135,441,253],cream,24);
   rect(36,204,547,484,paper);rect(36,631,547,57,mint);
   parcel(126,257-217*P.q,.57,'Ryzen',ret?'5800X3D':'1800X',black);
   rect(36,435,547,196,paper);mark('AMD',316,528,104,bg,877,'center')
  })
 }
 function reporter(){
  rail('PC Perspective　/　瑞安·施劳特','两次渲染　·　平台示意');
  for(let j=0;j<2;j++){
   const x=99+893*j;
   const before=!got('a4');
   monitor(x,222,827,clamp(P.q*(j?1.01:1.14)),2);
   text(j?'英特尔':'AMD',x,781,51,j?blue:acid,792,704,'center');
   if(j===0)text(before?'旧金山　/　厂商演示':'记者复测',99,862,38,cream,1685,564,'center');
  }
  rect(115,165,1645*P.q,21,acid);
 }
 function retest(){
  rail('Cinebench R15　/　同频 3.5 GHz','PC Perspective　·　八核对八核');
  const all=got('a7');
  headline(all?'十六条线程':'单线程',94,177,1216,89);
  text('酷睿 i7-6900K',97,371,49,blue,566,722);
  text('锐龙 7 1800X',97,585,49,acid,566,722);
  for(let j=0;j<2;j++){
   const active=all?16:1;
   blocks(638,348+j*216,1125,128,16,active,j?acid:blue);
   leads(666,499+j*216,992,2,j)
  }
  text(all?'锐龙领先约 1.5%':'酷睿领先约 8%',100,802,58,cream,1451,720)
 }
 function tag(){
  rail('两颗八核处理器　/　2017','TechSpot　·　当时约价');
  price(96,216,803,acid,'锐龙 7 1800X','500','美元');price(1032,216,785,blue,'酷睿 i7-6900K','1050','美元');
  leads(100,812,1587,4)
 }
 function six(){
  rail('2017　/　主流桌面酷睿 i7','核心数量示意');
  headline('从四核到六核',93,180,1560,88);
  const n=prog('b5',2.45,.85);
  blocks(97,380,1124,289,4,4,blue);
  tint(n,()=>blocks(1219+175*(1-n),380,558,289,2,2,blue));
  text('年初　四核',94,768,53,cream,718,656);
  text('秋天　六核',903,768,53,blue,867,706,'right','Inter',n)
 }
 function more(){
  rail('2019　/　锐龙 9','AM4 插座　·　核心数示意');
  const last=got('b10');
  price(88,248,733,acid,'3900X　十二核','499','美元　/　首发建议价');
  text(last?'十一月　3950X':'七月　3900X',944,224,55,cream,878,759);
  blocks(954,368,823,137,8,8);blocks(954,541,823,137,8,last?8:4);
  text(last?'十六核':'十二核',963,739,71,acid,786,781);
  leads(96,807,657,3)
 }
 function yes(){
  edge();rect(0,0,752,272,bg);
  text('2019　/　中国玩家的流行语',96,134,50,acid,1638,663);
  text('AMD Yes!',84,271,242,cream,1688,902);
  if(got('b14'))text('后来也写进了 AMD 的中文报告',100,648,57,acid,1684,638);
  leads(111,785,1581,5);
  for(let i=0;i<14;i++)rect(1563+17*i,138,11,372*pulse(.25,i*.05)+44,i%2?brass:acid)
 }
 function lid(){
  const u=P.rise((P.q-.08)/.74);
  rail('锐龙 9 3900X　/　Zen 2','顶盖与裸片实物');
  text('三片硅',98,262,132,cream,789,851);
  text('两小，一大',100,506,68,acid,734,741);
  text('顶盖　Phillip Voß   /   CC BY-SA 4.0',101,734,33,cream,794,530,'left','Mono');
  text('裸片　Zenmaster2021   /   CC BY-SA 4.0',101,807,32,cream,795,530,'left','Mono');
  photo('rdie',1052,177,736,736);
  within(934,146,944,799,()=>photo('r3900',1052+829*u,177-88*u,736,736));
  leads(97,630,693,3)
 }
 function silicon(){
  rail('锐龙 9 3900X　/　顶盖下面','实物与分工示意');
  const low=got('c5'),tech=got('c7');
  photo('rdie',95,184,704,705);stamp('rdie',99,904,746);
  const hot=low?[[439,635]]:[[351,416],[544,416]];
  for(let i=0;i<hot.length;i++){
   const [cx,cy]=hot[i];route([cx,cy,cx,low?761:303,902,low?761:303],acid,6);
   via(cx,cy,14,acid);via(902,low?761:303,13,acid)
  }
  text(tech?'计算芯片　7 nm':'两片计算芯片',952,184,64,cream,874,760);
  for(let i=0;i<2;i++)blocks(951+i*433,318,401,127,8,db.chiplets[i]);
  text('每片八核，启用六核',953,476,44,acid,862,691);
  leads(968,570,744,3);
  text(tech?'输入输出芯片　12 nm':'一片输入输出芯片',953,688,59,cream,872,781);
  text('连接内存和外部设备',956,809,44,blue,807,655,'left','Inter',prog('c5',.6));
 }
 function games(){
  const last=since('f11')>-.3,mid=since('d15')>-.3;
  const data=last?['2024','14 款游戏','9800X3D','酷睿 Ultra 9 285K','锐龙平均帧率高 33%']:mid?['2020','11 款游戏','5900X','酷睿 i9-10900K','平均帧率接近']:['2019','36 款游戏','3900X','酷睿 i9-9900K','锐龙平均帧率低 6%'];
  rail('TechSpot　/　'+data[0],last||mid?'本轮样本　·　画面示意':'1080p　·　画面示意');
  text(data[1],94,202,83,cream,779,806);
  text('锐龙 '+data[2],95,406,53,acid,761,755);
  text(data[3],97,522,55,blue,812,730);
  text(data[4],95,747,59,cream,840,786,'left','Inter',P.rise((P.q-.35)/.21));
  const x=962,y=218,w=844,h=601;
  within(x,y,w,h,()=>{
   rect(x,y,w,h,blue);circ(x+652,y+148,98,paper);
   for(let j=0;j<3;j++){
    const pts=[x-15,y+h];for(let k=-1;k<=14;k++)pts.push(x+k*77,y+170+72*j+Math.sin(k*3.6+1.5*j)*85);
    pts.push(x+w+40,y+h);poly(pts,[mint,circuit,pine][j])
   }
   rect(x,y+320,w,297,black);
   for(let i=0;i<26;i++){const f=(i+pulse(1.6))/26;line(x,y+321+285*f*f,x+w,y+321+285*f*f,mint,2+4*f)}
   for(let i=-4;i<5;i++)line(x+420,y+320,x+423+i*190,y+h,circuit,4);
   poly([x+406,y+320,x+435,y+320,x+723,y+h,x+127,y+h],olive);
   for(let i=0;i<9;i++){const k=(i+pulse(1.18))/9,yy=y+320+303*k*k;
    rect(x+420-8*k,yy,19*k,37*k,brass);
    for(const a of [-1,1]){
     const xx=x+420+a*(68+413*k*k);
     rect(xx-13*k,yy-98*k,22*k,107*k,cream);
     poly([xx-47*k,yy-33*k,xx,yy-187*k,xx+48*k,yy-33*k],acid)
    }
   }
  })
 }
 function group(){
  const joint=prog('d10',1.55);
  rail('同一片计算芯片上的三级缓存','访问范围示意');
  headline(got('d10')?'Zen 3　八核合用':'Zen 2　核心分成两组',90,168,1745,82);
  for(let j=0;j<2;j++){
   const x=107+j*(899-51*joint);
   blocks(x,333,843,155,4,4,j?blue:acid);
   for(let i=0;i<4;i++){
    const xx=x+102+210*i;line(xx,489,xx,600,cream,8);
    rect(xx-16,503+70*pulse(.56,j*.4+i*.07),32,27,j?blue:acid)
   }
   rect(x,608,835,135,j?blue:acid);
  }
  if(joint<1){
   const width=54*(1-joint);
   rect(953,327,width,432,black);
   mark('16 MB',514,676,61,black,784,'center','Mono');
   mark('16 MB',1399,676,61,black,784,'center','Mono')
  }else{
   rect(106,608,1683,135,acid);mark('32 MB',941,676,67,black,806,'center','Mono')
  }
  text(got('d10')?'单个核心能直接用上 32 MB':'每组直接使用 16 MB',103,805,49,cream,1678,650,'center');
  const max=joint>.5?1376:594;
  const xx=125+max*pulse(.31);
  rect(xx,751,215,25,cream)
 }
 function layer(x,y,w,c,label){
  at(x,y,1,()=>{
   poly([0,0,140,-78,w+140,-78,w,0],c);
   rect(0,0,w,85,c);
   poly([w,0,w+140,-78,w+140,10,w,85],c===acid?'#c45e52':'#687ca7');
   line(0,0,w,0,black,6);
   for(let a=0;a<15;a++)route([45+a*47,-14,108+a*47,-47,118+a*47,-47],bg,3);
   mark(label,w/2,42,45,black,750,'center','Inter',w-60)
  })
 }
 function x3d(){
  const later=since('f5')>-.25;
  const down=later?prog('f9',2.17):0;
  const lower=638,upper=315;
  rail(later?'从 7800X3D 到 9800X3D':'锐龙 7　/　5800X3D','叠层横截面示意　·　非比例');
  text(later?'调换位置':'三级缓存',91,262,88,cream,682,804);
  if(!later){
   text(db.total+' MB',83,420,136,acid,698,814,'left','Mono',prog('e5',.65));
   text(got('e4')?'32 MB ＋ 64 MB':'原有 32 MB',96,665,52,cream,697,642);
   const p=prog('e4',2.38);
   layer(897,655-66*p,762,blue,'计算芯片　内含 '+db.l3+' MB');
   if(p>0)tint(p,()=>layer(897,228+155*p,762,acid,'新增 '+db.additional+' MB 缓存'));
   if(!got('e4')){
    text('原有的一层',916,254,59,cream,785,730,'center');
    const x=900+680*clamp(P.age/(T('e4')-T('e1')));
    line(908,467,1661,467,circuit,11);rect(x,417,94,101,blue);
    poly([x-18,530,x+109,530,x+47,573],blue)
   }
   blocks(100,765,651,128,8,8,blue);
   if(p>0){
    for(let i=0;i<8;i++){
     const y=693+28*i;rect(916,y,759,20,circuit);
     rect(916+584*pulse(.32,.055*i),y,158,20,acid)
    }
   }
  }else{
   text(down>.5?'缓存垫到下面':'缓存原来在上',96,441,65,acid,712,730);
   text('让核心靠近散热器',96,558,47,cream,710,620,'left','Inter',prog('f9',.65));
   fan(382,787,162);
   for(let i=0;i<24;i++)rect(938+i*33,152,18,103,mint);
   rect(913,240,819,35,paper);
   const slide=Math.sin(down*Math.PI)*188;
   const front=()=>layer(901-slide,upper+93+(lower-upper-35)*down,714,acid,'额外的缓存');
   const back=()=>layer(901+slide*.35,lower+58-(lower-upper-35)*down,714,blue,'计算芯片');
   if(down<.5){front();back()}else{back();front()}
   for(let j=0;j<4;j++){
    const yy=701-294*down-(458-214*down)*pulse(.35,j*.23);
    if(yy>192){rect(1792,yy,32,68,brass);poly([1778,yy,1808,yy-29,1838,yy],brass)}
   }
   for(let k=0;k<22;k++)rect(939+k*33,155,18,31+51*pulse(.81,k*.19),blue)
  }
 }
 function different(){
  rail('TechSpot　/　同一对处理器','5800X3D 相对 5800X');
  const p=prog('e10',1.1);
  text('渲染',94,233,80,cream,728,792);
  text('Cinebench R23',100,365,41,cream,764,572);
  text('慢 7%',94,484,117,blue,791,861);
  if(p>0){
   text('游戏',1002,233,80,cream,728,792,'left','Inter',p);
   text('《看门狗：军团》　DDR4-3200',1003,365,40,cream,795,574,'left','Inter',p);
   text('快 33%',1001,484,117,acid,791,861,'left','Inter',p)
  }
  waves(100,742,742,5,blue);
  if(p>0)tint(p,()=>waves(1004,742,743,7,acid));
 }
 function swap(){
  rail('TechSpot　/　微星 B350 Tomahawk','实装步骤示意');
  const lift=prog('e18',1.2),replace=prog('e18',1.58,1.4);
  text(got('e19')?'重新开机':got('e17')?'更新固件':'先装初代锐龙',88,231,90,cream,815,817);
  text(replace>.5?'5800X3D':'锐龙 5 1600',95,437,85,acid,806,771);
  if(got('e20'))text('单线程成绩与 X570 相当',92,624,46,cream,784,683);
  if(got('e21'))text('前提是板厂提供更新',95,743,43,brass,749,675);
  const x=934,y=210;
  at(x,y,1,()=>{
   rect(0,0,866,596,pine);outline(5,5,854,586,mint,6);
   for(let j=0;j<10;j++){
    const xx=212+j*29;
    route([xx,204,xx,408,xx+155,563,810,563],mint,5);
    rect(61+j*45,51,29,61,black);
    rect(61+j*45,68,29,13,brass)
   }
   for(let j=0;j<4;j++){rect(597+j*55,44,38,409,black);rect(605+j*55,75,19,319,acid)}
   rect(88,148,420,362,paper);rect(107,165,384,323,olive);
   for(let j=0;j<15;j++)for(let k=0;k<12;k++)circ(133+j*24,187+k*25,6,black);
   const chip=(x1,title)=>{
    at(x1,173,1,()=>{rect(0,0,358,308,bg);rect(13,12,332,284,paper);rect(24,23,309,260,mint);
     mark('Ryzen',178,125,72,black,840,'center');mark(title,175,214,34,black,650,'center','Mono')})
   };
   within(0,-32,866,629,()=>{
    chip(119-514*lift,'1600');
    if(replace>0)chip(902-783*replace,'5800X3D')
   });
   for(let i=0;i<15;i++)rect(571+i*16,507,10,33,got('e19')||prog('e17',2.21)>i/15?brass:black);
   // 开机后展示主板上处理器与内存之间重新开始的读写。
   if(got('e19')){
    for(let lane=0;lane<6;lane++){
     const sx=500+lane*7,top=472+lane*18;
     route([sx,298,sx,top,812,top],brass,6);
     const phase=pulse(.4,lane*.052),k=lane%2?1-phase:phase;
     const xx=lerp(sx,754,clamp((k-.37)/.63)),yy=lerp(298,top,clamp(k/.37));
     rect(xx,yy-7,k>.37?55:15,k>.37?14:40,cream)
    }
    for(let c=0;c<4;c++)for(let j=0;j<7;j++){
     const lit=Math.floor(pulse(.4,c*.17)*7)===j;
     rect(604+c*55,81+j*45,25,36,lit?cream:circuit);
    }
   }
  });
  leads(949,848,772,4);
  if(got('e20')){
   const w=662*clamp(since('e20')/(T('e22')-T('e20')));
   rect(99,836,704,47,black);rect(99,836,w+28,47,blue);
   for(let j=0;j<14;j++)rect(126+j*49,836,6,47,bg)
  }else if(!got('e18')){
   const k=clamp(since('e16')/(T('e18')-T('e16')));
   rect(100,724,657,66,black);rect(100,724,657*k,66,acid);
   for(let j=0;j<19;j++)rect(129+j*34,724,7,66,bg)
  }
 }
 function ticket(){
  rail('东京秋叶原　/　2024.11.15','店头发号示意');
  text('11:00',91,231,155,acid,751,796,'left','Mono');
  text('锐龙 7 9800X3D',99,501,66,cream,804,739);
  text('开门前已发完',96,707,74,brass,815,782,'left','Inter',prog('z7',.68,.87));
  const k=P.q;
  for(let j=0;j<7;j++){
   const go=P.rise((k-(6-j)*.119)/.226);
   at(1030+j*24+go*956,326-j*17-232*go,1,()=>{
    rect(0,0,631,456,black);rect(0,0,619,446,paper);
    for(let a=0;a<14;a++)circ(476,14+a*32,5,bg);
    mark('Ryzen',44,75,62,bg,861);
    line(39,148,428,148,bg,7);
    mark('整理券',43,261,103,bg,806);
    mark('购买号',46,379,49,olive,640);
    for(let a=0;a<37;a++)rect(524,42+a*10,53,a%3===0?7:4,bg)
   },-.08+go*.35)
  }
  leads(956,812,742,4);
 }
 function flash(){
  // 旧日门面采用第一期同一机位，画面随这一期的旁白重新计时。
  if(P.t<T('z2')-.12)street(false,true);else street(true,false)
 }
 return {start:()=>street(),name,sale,cover:()=>inkStamp('','AMD Yes!','锐龙年代','Ryzen  /  2017–2024','r5800',stackMark),
  reporter,retest,tag,first:()=>lens('r1800','2017.03','第一代锐龙','锐龙 7 1800X','八核　/　十六线程'),
  six,plus:()=>lens('rbox','2018   /   Zen +','还是 AM4','主频提高，延迟缩短','图为初代 1800X 与 AM4 插座',true),
  more,yes,lid,silicon,split:()=>{rail('同一颗十二核锐龙','渲染分块示意');monitor(126,223,892,P.q,3);text('十二个核心',1090,314,86,cream,700,795);text('画面可以分块',1090,519,54,acid,675,675);leads(1118,695,602)},
  games,group,x3d,different,old:()=>lens('rboard','2017    /    微星 B350','五年前的主板','当年有百美元的型号','图为同期另一款 Gaming Pro Carbon'),
  swap,am5:()=>lens('ram5','2022　/　锐龙 7000','AM5 插座','Zen 4 与 DDR5','插座扣具已打开'),
  previous:()=>lens('r7800','2023　/　AM5','7800X3D','八核　/　96 MB','三级缓存总容量',true),
  cache:()=>lens('r5800','2022　/　锐龙 7','5800X3D','多做一层缓存','八核　/　AM4'),
  flash,ticket,credits:()=>credit('锐龙年代',stackMark)}
})();
