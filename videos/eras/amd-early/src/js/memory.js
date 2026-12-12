const Memory=(()=>{
 const P=Press,{rect,circ,line,route,poly,at,within,mark,text,prog,since,got,photo,stamp,edge,outline,via,pulse,db,spin,rail,chipBoard,bus,flare,headline}=P;
 const {black,pine,bg,cream,acid,brass,mint,paper,circuit,blue,olive,red}=P.C;
 function launch(){
  rect(0,0,1920,968,black);
  const k=got('c2')?'board':'brown';
  photo(k,710,0,1210,968,.11+.8*P.q,.25+.53*P.q);
  rect(0,0,713,968,bg);bus(-71,819,428,735,5);
  text('2003 年',91,130,58,acid,596,630);
  text(got('c2')?'九月':'八月',84,270,156,cream,594,900);
  text(got('c2')?'速龙 64':'巴顿装机单',90,537,91,acid,580,745);
  stamp(k,88,886,583);
 }
 function address(){
  rail('速龙 64    /    x86 指令集','程序寻址范围示意　·　非比例');
  const next=prog('c6',1.15),f=prog('c8',1.95);
  const amount=Math.round(3+f*7);
  const x=103,y=318;
  function bank(k,dy,range,color){
   at(x,dy,1,()=>{
    rect(0,0,302,141,black);outline(4,4,294,133,mint,4);
    mark(k,151,55,42,cream,750,'center');
    for(let i=0;i<10;i++)rect(33+i*24,99,16,14,(i+Math.floor(P.age*4))%5===0?color:circuit);
    line(306,71,410,71,mint,8);
    for(let j=0;j<10;j++){
     const xx=423+j*127;
     rect(xx,-14,113,177,j<range?circuit:black);rect(xx+9,-2,95,131,j<range?color:pine);
     for(let h=0;h<11;h++)rect(xx+7+h*9,141,6,22,brass);
    }
    const t=pulse(.38);
    const end=424+range*127-73;
    rect(426,192,end-418,5,color);via(end,194,10);
    flare(305,71,407,71,t,color,12);
    const selected=435+Math.min(range-1,Math.floor(pulse(.21)*range))*127;
    rect(selected,4,89,119,black);
    for(let i=0;i<6;i++)rect(selected+8,13+i*17,72,11,i/6<pulse(1.48)?color:mint);
    // 沿着一条地址线送出请求，在对应芯片上选中数据，再沿线返回。
    const p=pulse(.39);const xx=lerp(64,selected-16,p<.5?p*2:2-p*2);
    line(43,215,selected+43,215,circuit,12);
    line(selected+43,215,selected+43,169,cream,8);
    rect(xx-40,183,139,61,cream);
    for(let l=0;l<5;l++)rect(xx-29+l*24,195,17,37,p<.5?olive:bg);
    poly(p<.5?[xx+109,184,xx+139,214,xx+109,244]:[xx-51,184,xx-81,214,xx-51,244],color)
   })
  }
  text(got('c9')?'AMD64':got('c6')?'保留下来的 32 位':'一个程序能用多少内存',91,159,74,cream,1712,825);
  bank('32 位程序',334,3,brass);
  if(next>0){P.ctx.globalAlpha=next;bank('64 位程序',649,amount,acid);P.ctx.globalAlpha=1}
  else text('程序按地址找到内存中的数据',97,707,51,cream,1602,600)
 }
 function rack(title='皓龙',dell=false){
  rail('服务器   /   '+(dell?'2006 年 5 月':'2003 年 4 月'),'设备示意');
  for(let j=0;j<2;j++)at(981+j*406,187,1,()=>{
   rect(0,0,394,697,black);outline(7,7,380,684,mint,4);
   for(let i=0;i<8;i++){
    const dy=25+i*82;
    rect(23,dy,347,72,olive);rect(36,dy+6,315,58,black);
    const live=P.rise((P.q*9.5-i-j*.7)/.63);
    if(live>0)rect(36,dy+6,315*live,58,mint);
    for(let k=0;k<4;k++){rect(43+60*k,dy+13,52,44,circuit);rect(48+60*k,dy+20,42,26,pine)}
    rect(311,dy+13,31,44,mint);
    circ(285,dy+26,7,pulse(.54,i*.3+j*.22)<.55?acid:brass);circ(285,dy+46,5,mint);
   }
  });
  headline(title,93,271,818,151);
  text(dell?'宣布采用皓龙':'Opteron',98,513,69,acid,787,770);
  if(dell)text('此前多年用英特尔处理器',97,729,45,cream,804,590);
  else text('先在服务器上用 AMD64',97,729,45,cream,804,590)
 }
 function desktop(){
  const join=since('c25')>=-.25,folder=got('c28');
  rail('桌面电脑   /   Windows XP','兼容关系示意');
  text(join?'2005':'2003',98,188,86,brass,672,730,'left','Mono');
  text(folder?'WinSxS':join?'同一版系统':'等待系统支持',95,355,104,cream,727,810);
  if(!folder){
   text(join?'Windows XP x64':'64 位 Windows XP',97,567,59,acid,732,680);
   if(join)text('速龙 64　/　奔腾 4',98,724,55,cream,738,675);
   else if(got('c15'))text('旧游戏照常运行',96,717,55,cream,760,675)
  }else{
   text(got('c31')?'Windows 的系统目录':'两家都能读懂的指令',98,544,51,acid,779,650);
   text('英特尔处理器上也可见',98,700,46,cream,727,620,'left','Inter',prog('c31',.5))
  }
  // 从芯片到显示器。进度条走完以后，光标才开始沿目录下移。
  const pos=folder?clamp(since('c28')/(T('c32')-T('c28')+2)):join?clamp(since('c25')/(T('c28')-T('c25'))):P.q;
  const flow=pulse(.21);
  for(let j=0;j<5;j++){
   const y=821+j*19;
   route([128,y,790+j*19,y,875+j*19,y-85,1024,y-85],circuit,8);
   rect(144+flow*494+j*12,y-6,130,13,j%2?brass:acid);
  }
  via(108,854,32);
  Akiba.crt(959-65*pos,158,2.38,true,()=>{
   const shade='#00534c';rect(31,47,248,162,shade);
   if(folder){
    const lineY=64+70*pos;
    rect(41,lineY-5,204,28,mint);rect(41,lineY-5,8,28,acid);
    for(let j=0;j<4;j++){
     const yy=64+j*35;
     rect(45,yy,20,17,paper);rect(45,yy-4,10,5,paper);
     if(j===2&&got('c31')){rect(70,yy-4,118,27,black);mark('amd64',81,yy+7,24,acid,720,'left','Mono');rect(168,yy,10,17,pulse(.9)<.53?cream:shade)}
     else{rect(82,yy+5,79+j*20,6,mint);rect(84,yy+16,43,3,circuit)}
    }
    const cursor=100+125*pos;
    poly([cursor,lineY+5,cursor+2,lineY+42,cursor+14,lineY+29,cursor+31,lineY+26],cream);
   }else{
    const s=join?'XP x64':'XP';
    mark(s,153,111,50,cream,825,'center');
    outline(51,138,209,51,mint,3);
    const part=join?since('c25')/(T('c28')-T('c25')):P.q;
    for(let j=0;j<15;j++)rect(57+j*13,144,11,39,j<part*15?acid:circuit);
    const px=59+193*clamp(part);rect(px-5,132,9,63,cream);
   }
  })
 }
 function stick(x,y){
  rect(x,y,284,122,circuit);outline(x+3,y+3,278,113,mint,3);
  for(let j=0;j<6;j++){rect(x+12+j*44,y+13,37,73,black);line(x+21+j*44,y+25,x+35+j*44,y+25,mint)}
  for(let j=0;j<35;j++)if(j!==17)rect(x+5+j*8,y+101,5,20,brass)
 }
 function path(){
  rail('读取内存   /   速龙 XP 与速龙 64','读取请求 →　　← 返回数据　 /　示意');
  const move=prog('c19',1.48),now=P.age;
  headline('内存控制器'+(got('c19')?'搬进了处理器':'在主板上'),92,161,1702,75);
  for(let j=0;j<2;j++){
   const y=417+j*333,L=328,R=1522;
   if(j&&!got('c19'))continue;
   text(j?'速龙 64':'速龙 XP',90,y-26,49,cream,217,740);
   const mid=j?1030-384*move:1030;
   for(let k=-4;k<5;k++)line(622,y+k*13,R,y+k*13,circuit,6);
   rect(L,y-96,301+(j?293*move:0),192,pine);outline(L,y-96,301+(j?293*move:0),192,mint,4);
   for(let k=0;k<12;k++){rect(L+16+23*k,y-108,10,21,paper);rect(L+16+23*k,y+87,10,21,paper)}
   mark('处理器',473,y,55,cream,670,'center');
   if(!j)rect(997,y-93,299,186,pine);
   const f=(now/(j?1.82:2.54))%1,z=f<.5?f*2:2-f*2;
   const xx=lerp(627,R,z);
   line(629,y-27,R,y-27,acid,7);poly([R,y-27,R-31,y-44,R-31,y-10],acid);
   line(630,y+26,R,y+26,brass,7);poly([628,y+26,661,y+12,661,y+41],brass);
   within(632,y-64,881,128,()=>{
    for(let m=0;m<7;m++)rect(xx-m*42*(f<.5?1:-1),y+(f<.5?-53:5),34,49,cream);
   });
   rect(mid,y-64,239,128,acid);
   mark('内存控制器',mid+119,y,39,black,800,'center');
   stick(1515,y-61);
   if(!j)text('主板上的北桥',978,y+111,37,cream,322,520,'center');
   text('内存条',1511,y+84,39,cream,285,630,'center')
  }
  if(!got('c19')){
   bus(216,774,691,662,9);text('处理器、北桥、内存条',783,690,64,cream,1047,640);
  }
 }
 // 透视投影的抽象山谷，只演示飞越运动，不重制游戏场景。
 function valley(x,y,w,h){
  within(x,y,w,h,()=>{
   rect(x,y,w,h,blue);circ(x+w*.72,y+h*.26,h*.139,cream);
   const mid=y+h*.47;
   for(let j=0;j<3;j++){
    const pts=[x-2,y+h];for(let k=-1;k<14;k++)pts.push(x+k*w/12,mid-119+63*j+Math.cos(k*7+j*5)*82);
    pts.push(x+w+3,y+h);poly(pts,[mint,circuit,pine][j]);
   }
   rect(x,mid,w,h*.56,olive);
   for(let j=0;j<20;j++){
    const f=(j+pulse(.92))/20;line(x,mid+h*.54*f*f,x+w,mid+h*.54*f*f,mint,3)
   }
   for(let j=-5;j<=5;j++)line(x+w*.49,mid,x+w*.5+j*w*.21,y+h,circuit,4);
   poly([x+396,mid,x+425,mid,x+629,y+h,x+174,y+h],paper);
   for(let j=0;j<14;j++){
    const k=(j+pulse(.65))/14,r=1.7*k*k+.035;
    for(let a of [-1,1]){
     const xx=x+w*.5+a*(42+w*.37*r),yy=mid+150*r;
     rect(xx-7*r,yy-31*r,14*r,39*r,black);
     poly([xx-50*r,yy-23*r,xx,yy-173*r,xx+50*r,yy-23*r],k>.6?bg:pine)
    }
   }
  })
 }
 function flight(){
  const [w,h,xp,fast]=db.flight;
  rail('PCSTATS   /   飞越测试','UT2003 Demo   ·   '+w+' × '+h);
  valley(95,195,819,594);
  text('飞越运动示意',95,833,32,cream,788,515);
  const fps=[xp,db.p4,fast];
  for(let j=0;j<3;j++){
   const yy=222+189*j,c=j===2?acid:j===1?blue:cream;
   text(['速龙 XP 3200+','奔腾 4　3.2 GHz','速龙 64 3200+'][j],989,yy,43,cream,511,733);
   const u=prog(j===2?'c24':'c23',.92,j===1?.64:0);
   if(u>0){text(fps[j],1445,yy-6,56,c,355,710,'right','Mono',u);rect(992,yy+84,+fps[j]*2.69*u,53,c)}
  }
  text('单位　帧 / 秒',993,834,33,cream,707,550)
 }
 return {launch,address,rack,desktop,path,flight};
})();
