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
 // 沿折线流动的几颗点：表示指令或数据朝哪个方向走。两端渐亮渐灭，低频，不闪。
 function stream(pts,c,alpha=1,speed=.42,n=3){
  if(alpha<=0)return;
  let total=0;const seg=[];
  for(let j=2;j<pts.length;j+=2){const d=Math.hypot(pts[j]-pts[j-2],pts[j+1]-pts[j-1]);seg.push(d);total+=d}
  for(let i=0;i<n;i++){
   const f=pulse(speed,i/n);let left=total*f,j=0;
   while(j<seg.length-1&&left>seg[j]){left-=seg[j];j++}
   const k=seg[j]?left/seg[j]:0,x=lerp(pts[2*j],pts[2*j+2],k),y=lerp(pts[2*j+1],pts[2*j+3],k);
   // 每一颗是一条指令：做成看得清的小块，沿路线从一家走到另一家。
   P.ctx.globalAlpha=alpha*Math.sin(f*Math.PI);rect(x-21,y-14,42,28,c);rect(x-13,y-4,26,8,black);P.ctx.globalAlpha=1;
  }
 }
 // 折线按长度逐段画出，画完再补箭头。
 function grow(pts,f,c,w,dir){
  if(f<=0)return;
  let total=0;const seg=[];
  for(let j=2;j<pts.length;j+=2){const d=Math.hypot(pts[j]-pts[j-2],pts[j+1]-pts[j-1]);seg.push(d);total+=d}
  let left=total*f;const out=[pts[0],pts[1]];
  for(let j=0;j<seg.length&&left>0;j++){
   const k=Math.min(1,left/seg[j]);left-=seg[j];
   out.push(lerp(pts[2*j],pts[2*j+2],k),lerp(pts[2*j+1],pts[2*j+3],k));
  }
  route(out,c,w);
  if(f>.97){const x=pts[pts.length-2],y=pts[pts.length-1];poly(dir==='down'?[x-20,y-6,x+20,y-6,x,y+20]:[x-20,y+6,x+20,y+6,x,y-20],c)}
 }
 function desktop(){
  const join=since('c25')>=-.25,swap=got('c28')&&!got('c31'),folder=got('c31');
  rail('桌面电脑   /   Windows XP','兼容关系示意');
  if(!swap)text(join?'2005':'2003',98,188,86,brass,672,730,'left','Mono');
  if(swap){
   // c28–c30：指令的来路掉了个头。先是 AMD 照着英特尔的 x86 做，这回 64 位扩展从 AMD 那边过去。
   headline('AMD64',95,170,727,104);
   for(let j=0;j<2;j++){
    const x=98+462*j,c=j?blue:acid;
    rect(x,468,260,124,black);outline(x+6,474,248,112,c,4);
    for(let k=0;k<8;k++)rect(x+20+k*29,568,14,13,brass);
    mark(j?'英特尔':'AMD',x+130,522,50,c,'700','center','Inter',220);
   }
   // 上面一道：x86 从英特尔指向 AMD（早些年）；下面一道：AMD64 从 AMD 指向英特尔（2003 年）。
   const a=prog('c28',1.3,.4),back=prog('c29',1.3,.25);
   const up=[690,462,690,404,228,404,228,450],down=[228,598,228,660,690,660,690,610];
   grow(up,a,mint,8,'down');
   text('x86　早些年',228,318,44,mint,470,650,'left','Inter',a);
   // 早些年的指令从英特尔流向 AMD；讲到 64 位扩展时，这一路淡下去，换成从 AMD 流向英特尔。
   if(a>=1)stream(up,mint,1-back);
   if(back>0){
    grow(down,back,acid,10,'up');
    text('AMD64　2003',228,694,44,acid,520,700,'left','Inter',back);
    if(back>=1)stream(down,acid,prog('c29',.8,1.55));
   }
  }else{
   text(folder?'WinSxS':join?'同一版系统':'等待系统支持',95,355,104,cream,727,810);
   if(!folder){
    text(join?'Windows XP x64':'64 位 Windows XP',97,567,59,acid,732,680);
    if(join)text('速龙 64　/　奔腾 4',98,724,55,cream,738,675);
    else if(got('c15'))text('旧游戏照常运行',96,717,55,cream,760,675)
   }else{
    text('Windows 的系统目录',98,544,51,acid,779,650);
    // 接着上一段的英特尔那块：装英特尔处理器的电脑，目录里一样有 amd64。
    const k=prog('c31',.7,.9);
    if(k>0){P.ctx.globalAlpha=k;rect(98,672,260,124,black);outline(104,678,248,112,blue,4);
     for(let n=0;n<8;n++)rect(118+n*29,772,14,13,brass);mark('英特尔',228,726,50,blue,'700','center','Inter',220);
     route([372,734,822,734],blue,6);poly([822,718,822,750,850,734],blue);P.ctx.globalAlpha=1}
    // 装英特尔处理器的电脑，读的也是这套目录。
    if(k>=1)stream([372,734,822,734],blue,prog('c31',.8,1.6),.5);
   }
  }
  // 从芯片到显示器。进度条走完以后，光标才开始沿目录下移。
  const pos=folder?P.rise(since('c31')/(T('c32')+2.7-T('c31'))):join?clamp(since('c25')/(T('c28')-T('c25'))):P.q;
  const shift=folder?1:pos;
  const flow=pulse(.21);
  for(let j=0;j<5;j++){
   const y=821+j*19;
   route([128,y,790+j*19,y,875+j*19,y-85,1024,y-85],circuit,8);
   rect(144+flow*494+j*12,y-6,130,13,j%2?brass:acid);
  }
  via(108,854,32);
  Akiba.crt(959-65*shift,158,2.38,true,()=>{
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
  // 主频取自 FACTS「型号相同，先后倒转」：XP 3200+ 2.20 GHz，速龙 64 3200+ 2 GHz；奔腾 4 为 PCSTATS 表中的 3.2C。
  const clocks=['2.2 GHz','3.2 GHz','2.0 GHz'];
  for(let j=0;j<3;j++){
   const yy=222+189*j,c=j===2?acid:j===1?blue:cream;
   text(['速龙 XP 3200+','奔腾 4','速龙 64 3200+'][j],989,yy,43,cream,320,733);
   // c24 讲到“主频更低”时，在速龙 64 的主频下划出一道铜线。
   const low=j===2?prog('c24',.7):0;
   text(clocks[j],1330,yy+2,40,j===2?acid:mint,200,650,'left','Mono');
   if(low>0){rect(1330,yy+52,160*low,7,brass);via(1330+160*low,yy+55,9)}
   const u=prog(j===2?'c24':'c23',.92,j===1?.64:0);
   if(u>0){text(fps[j],1445,yy-6,56,c,355,710,'right','Mono',u);rect(992,yy+84,+fps[j]*2.69*u,53,c)}
  }
  text('单位　帧 / 秒',993,834,33,cream,707,550)
 }
 return {launch,address,rack,desktop,path,flight};
})();
