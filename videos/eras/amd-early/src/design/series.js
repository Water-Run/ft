// 三部曲共用机位。使用帧库的原子部件，每一期的实物和图表来自自己的目录。
const skin=[['#053e35','#d5f585','#216756'],['#42261d','#ffcb64','#784833'],['#202139','#ff9270','#4a4568']][part];
document.body.className='A';
for(const [k,v] of Object.entries({base:skin[0],light:skin[1],circuit:skin[2]}))document.body.style.setProperty('--'+k,v);
function emblem(){
 if(!part)return skeleton(skin[1],skin[0]);
 return svg('<g stroke="'+skin[1]+'" stroke-width="9" stroke-linejoin="round" fill="none">'+(part===1?
 '<rect x="100" y="170" width="480" height="92" rx="46"/><path d="M132 168V98H200L232 33H398L412 106H563L586 170M272 35V106H413M472 104V40H492V104M194 137H380M500 216L671 210L634 138M614 112L677 112Q632 211 761 260H669Z"/>'+many(6,i=>'<circle cx="'+(146+77*i)+'" cy="216" r="26"/>'):
 many(3,i=>'<path d="M80 '+(93+i*43)+'l162 -70 163 70 -163 70Z M245 '+(93+i*43)+'H628l67 -66h110"/>')+many(3,i=>'<circle cx="816" cy="'+(27+43*i)+'" r="10"/>'))+'</g>',900,290)
}
function plate(){
 const [prefix,era]=title.split(/(?<=!) /), sub=['Athlon','Bulldozer','Ryzen'][part];
 const unit=part?image(part===1?'fx8350':'r5800',1059,148,732,732,'transform:rotate(11deg)'):chip('xp',1053,148,738,11);
 return pcb()+box(98,37,821,251,emblem())+
 tx(100,296,179,prefix,'','font-weight:900;letter-spacing:-8px')+
 tx(103,525,118,era,'','font-weight:880;letter-spacing:-4px')+
 tx(111,787,57,sub+'   /   '+years,'lime mono','font-weight:680')+socket(1058,158,747)+unit;
}
function moduleFX(){
 let html=silktop('AMD FX   /   推土机','一组模块的结构示意')+
  tx(95,188,87,'两个核心怎样分工','','font-weight:820')+
  image('fx6100',95,356,720,446,'','object-fit:contain')+
  tx(100,841,33,'FX-6100   /   IToms','mono')+
  box(885,330,931,546,svg(
  '<rect x="4" y="4" width="922" height="537" fill="#301a13" stroke="#ce9653" stroke-width="4"/>'+
  many(2,i=>'<g transform="translate('+(i*432+248)+' 0)">'+many(7,k=>'<path d="M'+((k-3)*27)+' 104v309" stroke="#b27243" stroke-width="5"/>')+
  '<path d="M0 109V189M-13 177L0 190L13 177" stroke="#ffcc61" stroke-width="8" fill="none"/></g>')+
  '<rect x="63" y="38" width="802" height="78" fill="#ffc763"/>'+
  many(2,i=>'<g transform="translate('+(i*432+63)+' 201)"><rect width="370" height="128" fill="#884c33" stroke="#dd8a5a" stroke-width="3"/>'+
  many(7,j=>'<path d="M'+(22+54*j)+' 7v15m0 84v15" stroke="#d59159" stroke-width="6"/>')+'</g>')+
  '<rect x="63" y="411" width="802" height="88" fill="#ffc763"/>',931,546));
 const tag=(l,t,w,text,light)=>box(l,t,w,70,text,'text-align:center;line-height:70px;font-size:43px;font-weight:675;color:'+(light?skin[0]:'#fff7de'));
 return html+tag(948,373,802,'取指、解码共用',1)+tag(948,559,370,'整数核心 1')+tag(1380,559,370,'整数核心 2')+tag(948,750,802,'浮点运算共用',1)+caption(subject);
}
function diePhoto(){
 const line=(d)=>'<path d="'+d+'" stroke="#ff9270" stroke-width="5" fill="none"/>';
 return silktop('Ryzen 9 3900X   /   Zen 2','Zenmaster2021   ·   CC BY-SA 4.0')+
  image('rdie',108,187,735,730)+
  box(0,0,1920,1080,svg(
   line('M366 382V157H864L973 266H1040')+line('M579 382H866L974 274H1040')+
   line('M478 659H1040')+[[366,382],[579,382],[478,659]].map(([a,b])=>circ(a,b,14,skin[1])).join('')))+
  tx(1084,216,68,'两片计算芯片','','font-weight:800')+tx(1089,333,41,'每片八核，各启用六核','lime')+
  box(1090,437,712,48,svg(many(2,j=>many(8,k=>'<rect x="'+(j*368+k*42+2)+'" y="3" width="31" height="38" stroke="'+skin[1]+'" stroke-width="3" fill="'+(k<x.chiplets[j]?skin[1]:'none')+'"/>')),712,48))+
  tx(1084,608,68,'输入输出芯片','','font-weight:800')+tx(1089,724,41,'连接内存和外部设备','lime')+caption(subject);
}
function object(key,label,a,b,c){
 return image(key,753,0,1167,1080,'','object-position:50% 52%')+
  box(0,0,753,1080,'','background:'+skin[0])+
  tx(85,92,38,label,'lime mono')+rule(88,184,564,3,skin[2])+
  tx(77,296,92,a,'','font-weight:820;letter-spacing:-2px')+tx(85,459,49,b)+
  rule(88,770,564,3,skin[2])+tx(85,810,31,c,'mono')+caption(subject)
}
function ranking(){
 return silktop('2006.07   /   酷睿与速龙','ComputerBase   ·   以 X6800 为 100')+
  tx(94,200,86,'同一轮测试的总成绩','','font-weight:820')+
  tx(100,355,39,'办公、游戏、多媒体、渲染，各占四分之一。')+
  ['酷睿 2　E6600','速龙 64　FX-60'].map((name,i)=>{const w=Number(x.rating[i])*10.57;
   return tx(96,530+i*165,51,name,'','font-weight:680')+rule(594,517+i*165,w,99,i?'#6da592':skin[1])+
   tx(639+w,516+i*165,76,x.rating[i],'mono '+(i?'':'lime'))}).join('')+
  rule(590,486,4,327)+tx(579,837,35,'0','mono')+tx(1502,841,35,'越高越快','mono')+caption(subject);
}
function stack(){
 return silktop('锐龙 7   /   5800X3D','缓存叠放  ·  示意')+tx(96,207,102,'多出来的一层','','font-weight:800')+
 tx(100,503,142,x.total+' MB','lime mono')+tx(108,716,44,'三级缓存总容量')+
 box(850,190,920,665,svg([['#514c75',405,'计算芯片  ·  内含 '+x.l3+' MB 三级缓存'],[skin[1],147,'新增 '+x.additional+' MB 缓存']].map(([color,y,t],i)=>'<g transform="translate(42 '+y+')"><path d="M0 0L175 -93H824L650 0V90H0Z" fill="'+color+'"/><path d="M650 0L824 -93V-4L650 90" fill="'+(i?'#ca5e42':'#393454')+'"/><path d="M0 0H650" stroke="'+skin[0]+'" stroke-width="4"/><text x="320" y="60" fill="'+(i?skin[0]:'white')+'" text-anchor="middle" style="font:600 35px Sans">'+t+'</text></g>').join(''),920,665))+caption(subject)
}
const takes=[
 [plate,A4,A2,A3,ranking],
 [plate,()=>object('fx4100','AMD   /   2011','FX-4100','插座上的推土机','Raimond Spekking'),moduleFX,A5,
  ()=>object('fx9590','AMD   /   2013','FX-9590','热设计功耗   220 W','halfrain   ·   CC BY-SA 2.0')],
 [plate,()=>object('rbox','AMD   /   2017','锐龙 7','1800X   ·   AM4','Brian Wong   ·   CC BY-SA 2.0'),diePhoto,stack,
  ()=>object('ram5','AMD   /   2022','AM5 插座','新一代主板','CristoCalis   ·   CC BY-SA 4.0')]
];
document.body.innerHTML=takes[part][frameNo]();
