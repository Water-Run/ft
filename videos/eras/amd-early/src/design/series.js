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
 const prefix=title.split('——')[0], sub=title.split('——')[1].split('，')[0];
 const unit=part?image(part===1?'fx8350':'r5800',1059,148,732,732,'transform:rotate(11deg)'):chip('xp',1053,148,738,11);
 return pcb()+box(98,60,821,251,emblem())+
 tx(100,296,179,prefix,'','font-weight:900;letter-spacing:-8px')+
 tx(103,519,177,titleCN,'','font-weight:900;letter-spacing:-7px')+
 tx(111,787,57,sub+'   /   '+years,'lime mono','font-weight:680')+socket(1058,158,747)+unit;
}
function detail(){
 const [pic,heading,left,right,captionId]=part===1?['fx6100','一个模块，两颗核心','共用取指与解码','共用浮点运算部件','a17']:['rdie','顶盖下的三片硅','两片计算芯片','一片输入输出芯片','c5'];
 let body=silktop(part===1?'AMD FX  /  推土机':'Ryzen 9 3900X  /  Zen 2','结构示意')+
 tx(92,176,84,heading,'','font-weight:830')+
 image(pic,99,350,813,493,'','object-fit:contain')+tx(102,873,31,part===1?'FX-6100 实物   ·   IToms':'Zen 2 芯片实物   ·   Zenmaster2021','mono');
 const label=(x,y,w,t,b)=>box(x,y,w,115,t,'font-size:43px;text-align:center;line-height:115px;color:'+(b?skin[0]:'white')+';background:'+(b?skin[1]:skin[2]));
 return body+label(990,355,786,left,1)+label(990,517,370,part===1?'整数核心 1':'启用六核')+label(1406,517,370,part===1?'整数核心 2':'启用六核')+label(990,679,786,right,1)+caption(captionId)
}
function stack(){
 return silktop('锐龙 7   /   5800X3D','缓存叠放  ·  示意')+tx(96,207,102,'多出来的一层','','font-weight:800')+
 tx(100,503,142,x.total+' MB','lime mono')+tx(108,716,44,'三级缓存总容量')+
 box(850,190,920,665,svg([['#514c75',405,'计算芯片  ·  内含 '+x.l3+' MB 三级缓存'],[skin[1],147,'新增 '+x.additional+' MB 缓存']].map(([color,y,t],i)=>'<g transform="translate(42 '+y+')"><path d="M0 0L175 -93H824L650 0V90H0Z" fill="'+color+'"/><path d="M650 0L824 -93V-4L650 90" fill="'+(i?'#ca5e42':'#393454')+'"/><path d="M0 0H650" stroke="'+skin[0]+'" stroke-width="4"/><text x="320" y="60" fill="'+(i?skin[0]:'white')+'" text-anchor="middle" style="font:600 35px Sans">'+t+'</text></g>').join(''),920,665))+caption('e5')
}
document.body.innerHTML=frameNo===0?plate():!part?(frameNo===1?A4():A3()):frameNo===1?detail():part===1?A5():stack();
