// 各帧独立生成。title、photo 和 cue 由 tools/build.cjs 提供。
const x=window.records;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const box=(l,t,w,h,html='',css='',cl='')=>`<div class="${cl}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;${css}">${html}</div>`;
const tx=(l,t,sz,html,cl='',css='')=>`<div class="${cl}" style="left:${l}px;top:${t}px;font-size:${sz}px;${css}">${html}</div>`;
const svg=(body,w=1920,h=1080)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const img=(key)=>`<img src="../../research/_src/${photo[key]}" alt="">`;
const image=(key,l,t,w,h,css='',style='')=>box(l,t,w,h,img(key).replace('<img','<img style="width:100%;height:100%;object-fit:cover;'+style+'"'),'overflow:hidden;'+css);
const chip=(key,l,t,w,deg=0,css='')=>box(l,t,w,w,`<div class="chip ${key}">${img(key)}</div>`,`transform:rotate(${deg}deg);${css}`);
const rule=(l,t,w,h=2,color='currentColor')=>box(l,t,w,h,'','background:'+color);
const caption=k=>`<div class="caption"><span>${cue[k].cap}</span></div>`;
const titleCN=title.match(/(?:恐龙|农机|锐龙)年代/)?.[0]||title;
const circ=(a,b,r,c='var(--gold)')=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${c}"/><circle cx="${a}" cy="${b}" r="${r*.48}" fill="#041e19"/>`;
function pcb(){
  const path=(d,c='var(--circuit)',w=4)=>`<path fill="none" stroke="${c}" stroke-width="${w}" d="${d}"/>`;
  let copper=many(17,i=>path(`M${790+15*i} -5v${60+i*8}l${140-i*2} ${140-i*2}v${160-i*4}l180 180`)+circ(1110+i*13,540+2*i,6));
  copper+=many(16,i=>path(`M${460+i*18} 1080v${-44-i*6}l${92+i*4} -${92+i*4}h${300-i*16}l230 -230`));
  copper+=many(8,i=>path(`M-10 ${180+i*14}H${68+i*12}l78 78v85l47 47`)+circ(193+i*12,390+i*14,6));
  copper+=many(10,i=>path(`M-10 ${910+i*17}H${175+i*18}l60 -60h${230-i*5}`)+circ(465+i*13,850+i*17,6));
  copper+=many(16,i=>path(`M${1518+25*i} 0v${100+11*i}L1518 ${100+36*i}`)+path(`M1930 ${740+i*19}H${1820-i*16}l-175 -175`));
  copper+=many(8,i=>path(`M${32+i*15} 0v${62-i*4}l58 58`)+circ(90+i*15,120-i*4,6));
  copper+=many(17,i=>`<rect x="${1090+i*42}" y="1013" width="31" height="85" rx="3" fill="var(--gold)"/>`);
  copper+=many(4,i=>circ(i%2?1862:58,i<2?59:1018,25));
  return box(0,0,1920,1080,svg(copper));
}
function socket(l,t,w){
  return box(l,t,w,w,svg(`<rect width="${w}" height="${w}" fill="#ede8c9"/><path stroke="#a49d81" stroke-width="5" fill="none" d="M22 ${w-22}V22H${w-22}V${w-22}Z"/>`+many(29,i=>many(3,j=>`<g fill="#626349"><circle cx="${36+i*(w-72)/28}" cy="${32+j*11}" r="3.5"/><circle cy="${36+i*(w-72)/28}" cx="${w-32-j*11}" r="3.5"/></g>`)),w,w),'background:#d4d1bb;border-bottom:16px solid #989581;transform:rotate(11deg)');
}
function silktop(txt,source){
  return tx(100,65,38,txt,'silkscreen')+tx(1818,71,30,source,'mono','transform:translateX(-100%)')+rule(100,137,1720,3,'var(--circuit)');
}
function A1(){
  return pcb()+box(97,64,835,255,skeleton('#d5f585','#053e35'))+
    tx(101,321,206,'AMD<span style="font:800 99px Sans;letter-spacing:0;margin-left:29px">的</span>','','font-weight:900;letter-spacing:-.064em')+
    tx(96,517,221,titleCN,'','line-height:1.18;font-weight:960;letter-spacing:-.057em')+
    box(108,789,745,74,svg(`<g stroke="var(--light)" fill="none" stroke-width="4"><path d="M0 12 H275 L317 54 H689 L729 14 M0 28 H267 L310 70 H697 L737 30"/></g>${circ(729,14,9)}${circ(737,30,9)}`,760,82))+
    socket(1058,158,747)+chip('xp',1053,148,738,11,'border-bottom:10px solid #0d2d20');
}
function A2(){
  const [u,v]=x.prices;
  return silktop('AMD   /   速龙 XP','PCPOP  ·  Socket A 散装型号')+
  tx(97,205,91,'型号、主频与缓存','','font-weight:760;letter-spacing:-3px')+
  image('die',930,247,915,495,'')+
  tx(934,776,34,'巴顿核心实物  /  显微照片','mono')+
  tx(934,840,29,'Pauli Rautakorpi   ·   CC BY 3.0','mono','color:#c3dccc')+
  tx(105,408,34,'型号','silkscreen')+ tx(356,408,34,'主频','silkscreen')+tx(637,408,34,'二级缓存','silkscreen')+
  [u,v].map(([m,h,c],i)=>rule(104,477+137*i,733,2,'#629781')+
    tx(104,507+i*137,61,m.slice(2),'mono')+tx(356,507+i*137,60,h+'<span style="font-size:30px"> MHz</span>','mono')+
    tx(638,507+i*137,60,c+'<span style="font-size:30px"> KB</span>',i?'lime mono':'mono','font-weight:700')).join('')+
    rule(104,750,733,2,'#629781')+tx(104,811,35,'缓存命中，就省去一次内存读取。')+caption('b16');
}
function ram(a,b){
 return `<g transform="translate(${a} ${b})"><path fill="#46946d" d="M0 0H302V112H0Z"/>
 ${many(6,i=>`<path fill="#112922" d="M${14+i*47} 18h37v62h-37Z"/>`)}
 ${many(38,i=>i===15?'':`<path fill="#ebc574" d="M${3+i*7.83} 94h5v18h-5Z"/>`)}</g>`;
}
function A3(){
  let lanes='';
  for(let j=0;j<2;j++){
    let y=412+333*j, src=j?878:701;
    lanes+=`<g transform="translate(0 ${y})">
    <rect x="335" y="-96" width="${src-334}" height="192" fill="#216856" stroke="#6fae96" stroke-width="4"/>
    ${many(14,i=>`<path stroke="#b8d4b9" stroke-width="5" d="M${365+23*i} -109v23 M${365+23*i} 87v23"/>`)}
    ${many(9,i=>`<path fill="none" stroke="#4d9782" stroke-width="4" d="M${src} ${(i-4)*14}H1527"/>`)}
    <path stroke="#d5f585" stroke-width="12" fill="none" d="M${src} -26 H1520"/>
    <path fill="#d5f585" d="M1468 -48 L1519 -26 L1468 -4Z"/>
    <path stroke="#e6bd68" stroke-width="12" d="M${src} 29 H1515"/>
    <path fill="#e6bd68" d="M${src+49} 7 L${src} 29 L${src+49} 51Z"/>
    ${j?'':'<rect x="954" y="-82" width="279" height="164" fill="#226752" stroke="#7caa98" stroke-width="4"/>'}
    <rect x="${j?631:976}" y="-59" width="235" height="118" fill="#d5f585"/>
    ${ram(1516,-56)}</g>`;
  }
  return silktop('AMD   /   从速龙 XP 到速龙 64','内存读写路径  ·  示意')+
  tx(98,172,77,'控制器搬进了处理器','','font-weight:760')+
  tx(1382,197,35,'读取请求 →','lime')+tx(1644,197,35,'← 数据','brass')+
  box(0,0,1920,1080,svg(lanes))+
  ['XP','64'].map((name,i)=>{
    let y=412+i*333;
    return tx(103,y-28,54,'速龙 '+name,'','font-weight:730')+
    tx(i?399:414,y-36,55,'处理器')+tx(1606,y+74,38,'内存条')+
    tx(i?650:995,y-24,39,'内存控制器','','font-weight:790;color:#10382e')+
    (!i?tx(996,y+105,33,'主板上的北桥','mono'):'');
  }).join('')+caption('c22');
}

const pencil=(l,t,w,h,angle=0)=>box(l,t,w,h,svg(`<path stroke="var(--spot)" fill="none" stroke-width="5" stroke-linecap="round" d="M${w*.59} 8C${w*.22} -4 -8 22 7 ${h*.58}S${w*.99} ${h+12} ${w-7} ${h*.44}Q${w-14} -4 ${w*.27} 12"/>`,w,h),'transform:rotate('+angle+'deg)');
const edge=(l)=>box(l,0,45,1080,svg(many(15,i=>`<circle cx="22" cy="${29+74*i}" r="11" fill="#b5ad93"/>`),45,1080));
const paper=()=>edge(6)+edge(1869)+rule(70,0,2,1080,'#d2cab5')+rule(1848,0,2,1080,'#d2cab5');
function B1(){
  return paper()+rule(122,90,1678,9)+rule(122,110,1678,2)+
  tx(119,155,45,'第一代速龙','meta')+tx(1800,158,41,x.openingDate,'mono','transform:translateX(-100%)')+
  box(118,284,864,619,'','background:#252522;transform:rotate(-3deg)')+
  image('early',123,269,857,622,'transform:rotate(-3deg)','filter:grayscale(1) contrast(1.14)')+
  box(140,286,816,590,'','transform:rotate(-3deg);border:2px solid #f5efda')+
  tx(1031,203,199,'AMD <span style="font-size:91px;letter-spacing:0">的</span>','press')+
  tx(1014,430,229,'恐龙','spot','font-weight:900;line-height:1.02;letter-spacing:-10px')+
  tx(1014,659,229,'年代','','font-weight:900;line-height:1.02;letter-spacing:-10px')+
  box(1501,443,246,235,skeleton('#ba301b','#f4eedc'),'transform:rotate(-18deg)')+
  rule(122,948,1678,3)+rule(122,960,1678,10);
}
function B2(){
  const indexes=[0,1,2,5,10];
  return paper()+tx(130,71,40,x.date,'mono')+tx(129,150,87,'七千元的装机单','','font-weight:850')+
   tx(1793,187,36,'中关村在线论坛  ·  节选重排','meta','transform:translateX(-100%)')+
   rule(130,297,1659,6)+tx(145,325,34,'配件','meta')+tx(480,325,34,'型号','meta')+tx(1526,325,34,'报价（元）','meta')+
   many(indexes.length,i=>{
     let [k,v,p]=x.parts[indexes[i]],y=425+94*i;
     return rule(130,y-17,1660,2,'#b2ab97')+tx(145,y,49,k,'','font-weight:750')+tx(480,y,50,v.replace('龙v','龙 v').replace('32MB','32 MB'),'mono')+tx(1704,y,51,p,'mono','transform:translateX(-100%)');
   })+rule(130,882,1659,5)+pencil(454,407,229,95,-4)+pencil(453,503,150,93,-3)+pencil(453,693,149,91,2)+
   box(945,419,118,64,svg('<path d="M110 18 Q60 26 8 37 M32 12 L8 37 L40 50" fill="none" stroke="var(--spot)" stroke-width="5"/>',118,64))+
   tx(1083,410,65,'速龙','spot','font-weight:900;transform:rotate(-6deg)')+caption('b20');
}
function B3(){
 const prices=x.july, dates=['7 月 23 日','7 月 24 日','7 月 29 日'];
 return paper()+tx(128,80,38,'中关村在线   /   北京 · 2006 年','mono')+
  tx(123,160,89,'双核速龙的六天','','font-weight:850')+
  tx(1780,207,38,'速龙 64 X2 3800+   ·   AM2 盒装','mono','transform:translateX(-100%)')+
  rule(130,312,1656,6)+
  many(3,i=>{
    const y=374+i*152;
    return tx(154,y+7,53,dates[i],'','font-weight:750')+rule(603,y+4,Math.round(prices[i]*.397),78,i===2?'var(--spot)':'var(--ink)')+
      tx(1490,y-6,63,prices[i]+' 元','mono')+rule(130,y+113,1656,2,'#b2ab97');
  })+pencil(1450,648,337,132,-6)+tx(130,845,35,'同一型号　/　当地当天参考报价','meta')+caption('e16');
}
function consoleHead(word,side){
  return box(0,0,1920,94,'','background:#a1d9e9')+tx(85,21,42,'AMD    /    '+word,'','font-weight:800;color:#081426')+
    tx(1820,25,36,side,'','font-weight:800;color:#081426;transform:translateX(-100%)');
}
function C1(){
  return image('die',0,0,1920,1080,'','object-position:center')+
    box(0,0,976,1080,'','background:var(--base)')+
    box(971,0,120,1080,svg(many(48,i=>`<path fill="#081426" d="M0 ${i*23}h${12+((5*i)%8)*13}v23H0Z"/>`),120,1080))+
    tx(87,104,63,'&gt; <span style="color:#e6f3fc">Athlon XP</span>','pixel cyan')+
    tx(87,183,275,'AMD<span style="font:800 112px Sans;margin-left:24px">的</span>','pixel high')+
    tx(80,452,195,titleCN,'','font-weight:900;letter-spacing:-.052em')+
    box(95,777,660,192,skeleton('#77d6f5','#081426'))+
    box(1190,856,666,108,'','background:#081426')+tx(1210,881,43,'巴顿核心   /   速龙 XP 2500+','cyan');
}
function C2(){
 return consoleHead('酷睿与速龙','ComputerBase  /  2006.07')+
  tx(98,167,83,'四类任务的综合成绩','','font-weight:800')+
  tx(100,312,38,'办公、游戏、多媒体、渲染，各占四分之一。','cyan')+
  ['酷睿 2   E6600','速龙 64   FX-60'].map((name,i)=>{
    const y=449+i*192;
    return tx(105,y+19,48,name,'','font-weight:700')+
      rule(606,y,Math.round(x.rating[i]*10),104,i?'var(--cyan)':'var(--hi)')+
      tx(1562,y-9,102,x.rating[i],'pixel '+(i?'cyan':'high'));
  }).join('')+rule(602,408,4,378)+tx(106,852,33,'以同一测试中 X6800 的成绩为 100，越高越快。','cyan')+caption('e9');
}
function C3(){
 const [w,h,old,newer]=x.flight;
 return consoleHead('游戏测试','PCSTATS   /   UT2003 Demo')+
   tx(97,145,76,'《虚幻竞技场 2003》','', 'font-weight:800')+tx(1810,178,41,'飞越场景  ·  '+w+' × '+h,'cyan','transform:translateX(-100%)')+
   tx(115,275,37,'每秒画出的帧数')+
   [old,x.p4,newer].map((v,i)=>{
     let y=403+153*i;
     return tx(117,y+11,44,['速龙 XP 3200+','奔腾 4  3.2 GHz','速龙 64 3200+'][i])+
       rule(556,y,Math.round(3.1*v),86,i===2?'var(--hi)':'var(--cyan)')+tx(1563,y-12,92,v,'pixel '+(i===2?'high':'cyan'));
   }).join('')+rule(550,362,4,482)+tx(540,862,33,'0')+tx(106,862,31,'单位   帧 / 秒','cyan')+caption('c27');
}
// 选定 A 后新增的实物与农机时期的实测。两张随第三稿相应段落出现。
function A4(){
 return silktop('AMD   /   初代速龙','秋叶原  ·  '+x.openingDate)+
    image('argon',95,232,992,608)+
    tx(1160,278,54,'AMD','lime mono','font-weight:700')+
    tx(1155,376,81,'第七代处理器','','font-weight:800')+
    rule(1160,520,615,3,'var(--gold)')+
    tx(1160,571,38,'黑色卡匣上的早期标记')+
    tx(1160,652,35,x.akiba.badge,'mono')+
    tx(95,873,30,'Maddmaxstar   ·   CC BY-SA 3.0   /   同期型号实物','mono')+caption('o12');
}
function A5(){
 return silktop('AMD   /   推土机','ComputerBase  ·  Cinebench R11.5')+
    tx(96,191,82,'所有线程一起渲染','','font-weight:800')+
    tx(1816,228,35,'CPU 多线程得分，越高越快','mono','transform:translateX(-100%)')+
    x.cbr.map((v,i)=>{
       const y=371+i*158;
       return tx(108,y,45,['酷睿 i7-2600K','FX-8150','羿龙 II X6 1100T'][i],'','font-weight:750')+
        tx(108,y+68,30,['4 核  /  8 线程','4 模块  /  8 线程','6 核  /  6 线程'][i],'mono','color:#ccdfcb')+
        rule(617,y+10,Math.round(Number(v)*135),88,i===1?'var(--light)':'#80beac')+
        tx(1748,y+11,62,v,'mono '+(i===1?'lime':''),'font-weight:740;transform:translateX(-100%)');
    }).join('')+rule(610,350,4,470)+tx(603,838,31,'0','mono')+caption('g21');
}
const pages={A1,A2,A3,A4,A5,B1,B2,B3,C1,C2,C3};
document.body.className=frame[0];
document.body.innerHTML=pages[frame]();
