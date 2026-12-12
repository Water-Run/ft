// 仅限选样。时间由外部传入，帧函数不保留上一帧的状态。
(() => {
const ink = '#102d38', paper = '#fff9e9', red = '#e95232', mist = '#adddda', sea = '#166073';
const time = layoutScript({});
const {drag,events,screen,offset,points,moveCount} = BOARD;
const start = events[1], moves = events.slice(1,-1);
const pair = point => point.join(', ');
const pos = e => [e.x,e.y];
const fmt = xy => '(' + pair(xy) + ')';
const txt = (x,y,size,str,c=ink,w=650,mono=false,end=false) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${w}" class="${mono?'mono':''}" text-anchor="${end?'end':'start'}">${str}</text>`;
const rect = (x,y,w,h,c,alpha=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${alpha}"/>`;
const pathD = (d,c,w=3,f='none',more='') => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" ${more}/>`;
const group = (x,y,s,art,opacity=1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${opacity}">${art}</g>`;
const photo = (id,x,y,s) => group(x,y,s,`<use href="#${id}"/>`);
const dot = (x,y,r,fill,c='none',w=0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const arrow = (x,y,size,c=ink) => group(x,y,size,pathD('M0 0 13 65 28 48 43 73 55 66 39 42 63 38 Z',c===ink?paper:ink,4,c));
const aim = (x,y,s=1,c=ink) => group(x,y,s,
  dot(0,0,22,'none',c,4)+pathD('M-35 0h23M12 0h23M0 -35v23M0 12v23',c,4)+dot(0,0,5,red));
const line = pts => 'M' + pts.map(p => p.join(' ')).join(' L');
const clamp = t => Math.min(1,Math.max(0,t));
const blend = (a,b,k) => a+(b-a)*clamp(k);
const smooth = t => clamp(t)**2*(3-2*clamp(t));
const span = (t,a,b) => smooth((t-a)/(b-a));
const hull = (x,y,s,down) => group(x,y,s,
  pathD('M100 5Q6 5 6 103V211Q6 310 100 310T194 211V103Q194 5 100 5Z',ink,8,paper)+
  group(0,0,1,pathD('M96 10Q10 10 10 103V128H96Z',red,0,red),down)+
  pathD('M100 6V132M6 132H194',ink,7)+
  `<rect x="84" y="44" width="32" height="64" rx="16" fill="${paper}" stroke="${ink}" stroke-width="7"/>`+
  pathD('M92 65h16m-16 11h16m-16 11h16',ink,4)+dot(100,253,9,ink));
function overlay(t,bg,xy,label='浏览器',left=bg) {
  const l=left===ink?paper:ink, r=bg===ink?paper:ink;
  let band=rect(0,968,1920,112,ink);
  for(let i=0;i<=TOTAL;i++){
    const h=i%30===0?22:i%10===0?15:8;
    band+=rect(8+i*1904/TOTAL,968,3,h,i<=t?red:mist,i<=t?1:0.48);
  }
  const c=time.order.map(id=>time.cues[id]).find(c=>c.start<=t && c.end>=t);
  const cap=c ? `<text x="960" y="1050" text-anchor="middle" fill="${paper}" font-size="43" font-weight="550">${c.cap}</text>` : '';
  return txt(72,78,54,String(Math.ceil(TOTAL-t)).padStart(3,'0'),l,800,true)+txt(184,76,32,'秒',l)+
    txt(1514,71,30,label,r,540,false,true)+txt(1846,74,37,fmt(xy),r,720,true,true)+band+cap;
}
function titleA() {
  return rect(0,0,1920,968,paper)+rect(1032,0,888,968,ink)+photo('sea',1044,116,1.8)+
    group(1044,116,1.8,pathD(line(points.map(([x,y])=>[(x-offset[0])/2,(y-offset[1])/2])),paper,2.5,paper))+photo('skin',1044,116,1.8)+
    arrow(1044+(points[2][0]-offset[0])*0.9,116+(points[2][1]-offset[1])*0.9,2.45)+txt(80,235,43,'120 秒速通',sea,760)+rect(80,269,836,5,ink)+
    txt(69,474,172,'Computer',ink,840)+txt(62,690,246,'Use',ink,865)+
    txt(78,856,69,'是怎么控制你的电脑的？',ink,820)+overlay(6,ink,points[2],'浏览器',paper);
}
function scaleA() {
  const x=68,y=207,s=1.32;
  let right='';
  const labels=['截图里的起点','浏览器里的起点','画布里的起点'];
  const ops=['宽高还原  × 2','减去左上角  '+fmt(offset)];
  [drag[0],points[0],start.local].forEach((a,i)=>{
    const top=200+i*270;
    right+=txt(1202,top,36,labels[i],sea,650)+txt(1194,top+87,76,fmt(a),ink,750,true);
    if(i<2)right+=pathD(`M1215 ${top+123}v56m-14-14 14 14 14-14`,red,6)+txt(1260,top+166,34,ops[i],ink,580);
  });
  const [u,v]=drag[0];
  return rect(0,0,1920,968,paper)+rect(0,0,1160,968,ink)+
    txt(x,161,40,'画板截图',paper)+txt(x+1054,161,36,screen.join(' × '),mist,570,true,true)+
    photo('board',x,y,s)+group(x,y,s,pathD(`M${u} 0V${v}H0`,ink,3,'none','stroke-dasharray="7 6"')+
    aim(u,v,0.84)+arrow(u,v,0.64))+right+overlay(49,paper,pos(start),'浏览器',ink);
}
function titleB() {
  return rect(0,0,1920,968,ink)+txt(78,321,210,'Computer Use',paper,820)+
    txt(89,452,80,'是怎么控制你的电脑的？',mist,760)+
    `<svg x="90" y="528" width="1740" height="361" viewBox="0 135 480 100" preserveAspectRatio="xMidYMid slice"><use href="#sea"/></svg>`+
    pathD('M1130 528V890M90 590H1830',ink,3,'none','stroke-dasharray="10 12"')+
    aim(1130,590,1.4)+arrow(1130,590,2.05)+
    rect(1604,154,225,299,paper)+txt(1624,276,101,'120',ink,860,true)+
    txt(1642,351,59,'秒',ink,760)+txt(1642,421,59,'速通',ink,760)+
    overlay(6,ink,drag[0],'截图');
}
function compareB(which) {
  const mode=which==='scale', p=mode?67:43.5;
  const ids=mode?['wrong','right']:['wrong','board'];
  const captions=mode?['直接使用缩小后的坐标','还原到浏览器坐标']:['撤销前','撤销后'];
  let result=rect(0,0,1920,968,ink);
  const locs=mode?[drag[0],points[0]]:[BOARD.undo.point,BOARD.undo.point];
  for (let i=0;i<2;i++) {
    const x=80+i*906,y=298;
    const [a,b]=locs[i], px=a/2, py=b/2;
    result+=txt(x,225,62,captions[i],i?mist:paper,740)+rect(x,258,844,4,i?mist:red)+
      photo(ids[i],x,y,1.055)+(mode?arrow(x+px*1.055,y+py*1.055,0.88):
      group(x+px*1.055,y+py*1.055,1,pathD('M-111 -14v-22h23M88 -36h23v22M-111 14v22h23M88 36h23v-22',red,7)))+
      txt(x,899,38,'浏览器落点',mist,570)+txt(x+838,900,53,fmt(locs[i]),paper,680,true,true);
  }
  return result+overlay(p,ink,locs[1]);
}
function study(t,engine=false) {
  // 以按键状态和事件顺序重放，时长为讲解节奏。移动段插值不新增日志事件。
  const u=t-time.scenes.find(s=>s.id==='draw').start;
  const ratio=0.9, x=80, y=108;
  const place=([a,b])=>[a*ratio+x,b*ratio+y];
  const press=span(u,1.95,2.18), release=span(u,15.25,15.55);
  const progress=3*(span(u,3.5,4.25)+span(u,4.25,5.25)+span(u,5.25,6.5)+span(u,6.5,7.5));
  const i=Math.floor(progress);
  const from=moves[i].local,to=moves[Math.min(moveCount,i+1)].local;
  const local=from.map((a,j)=>blend(a,to[j],progress-i));
  const history=moves.slice(0,i+1).map(e=>e.local);
  const here=place(local);
  const grown=span(u,7.25,7.7)*(1-span(u,14.4,15.1));
  let art=rect(0,0,1920,968,paper)+rect(0,0,1024,968,ink)+photo('sea',x,y,1.8);
  const cueDown=press*(1-release);
  art+=group(x,y,ratio,pathD(line([...history,local]),paper,8,paper,
    `stroke-linecap="round" stroke-linejoin="round" fill-opacity="${release}"`));
  art+=photo('skin',x,y,1.8);
  const step=clamp((u-7.55)/3.1)*moveCount;
  const zoom=clamp((u-11)/3.45)*(moveCount-1);
  for(let j=1;j<=moveCount;j++){
    const [a,b]=place(moves[j].local);
    const light=span(step,j-1,j);
    const focus=Math.max(0,1-Math.abs(j-1-zoom))*span(u,10.6,11.05);
    art+=group(a,b,1,dot(0,0,7+6*focus,red,ink,3),grown*light);
  }
  const tip=span(u,0.02,1.7), leave=span(u,16.35,18.4);
  const ax=here[0]-303*(1-tip), ay=here[1]-124*(1-tip);
  art+=group(0,0,1,arrow(ax,ay,1.08-0.20*cueDown),1-leave);
  // 上栏按实测落点给数。右侧展开画布，一个刻度对应一次按下期间的移动。
  const reading=u>=7.5 && u<14.75;
  const aiming=u<1.95;
  const state=release>=0.5?['松开左键',events.at(-1).event]:u<1.95?['移到起点',events[0].event]:
       progress===0?['按住左键',start.event]:[i===moveCount?'移动记录':'拖动画笔',moves[1].event];
  const picked=reading?(u<10.75?Math.round(step):Math.round(zoom)+1):i;
  const current=moves[picked];
  art+=hull(1588,156,1.13,cueDown)+txt(1102,242,72,state[0],ink,790)+
    txt(1105,329,56,state[1],sea,640,true)+
    txt(1105,446,39,aiming?'画布起点':reading?'记录的画布坐标':'画布坐标',ink,630)+
    txt(1100,531,68,fmt(current.local),ink,760,true)+
    rect(1104,597,722,4,ink)+txt(1105,683,39,'按住左键时的移动',ink,670)+
    txt(1826,686,52,`${String(i).padStart(2,'0')} / ${moveCount}`,ink,720,true,true);
  const gap=61;
  for(let j=0;j<moveCount;j++) {
    const focus=span(u,10.65,11.05)*(1-span(u,14.35,14.9))*clamp(1-Math.abs(zoom-j));
    const show=span(progress,j,j+1);
    const scan=grown*Math.max(0,1-Math.abs(step-j-1))*span(u,7.6,8.0)*(1-span(u,10.45,10.95));
    const ht=68+45*(focus+scan);
    art+=rect(1105+gap*j,842-ht,49,ht,ink,0.12)+rect(1105+gap*j,842-ht,49,ht,sea,show)+
      rect(1105+gap*j,842-ht,49,ht,red,Math.max(focus,scan));
  }
  for(let j=0;j<4;j++){
    const base=1105+gap*3*j;
    art+=rect(base,863,171,3,ink)+txt(base,916,33,['到翼尖','向左拐','回机身','连起点'][j],ink,575);
  }
  const label=aiming?'浏览器目标':reading?'浏览器记录':'浏览器';
  if(engine) return {art,label,value:fmt(pos(current))};
  return art+overlay(t,paper,pos(current),label,ink);
}
window.penStudy=study;
window.PenArt={ink,paper,red,mist,sea,txt,rect,pathD,group,dot,arrow,aim,line,hull,span,blend,smooth,fmt,pos};
window.paintFrame=(kind,t=time.scenes.find(sc=>sc.id==='draw').start+10)=>{
  const frames={Atitle:titleA,Ascale:scaleA,Adraw:()=>study(t),Btitle:titleB,
    Bscale:()=>compareB('scale'),Bclick:()=>compareB('click')};
  if (!frames[kind]) throw Error(kind);
  document.querySelector('#frame').innerHTML=frames[kind]();
};
if(document.querySelector('#frame')) window.paintFrame(new URLSearchParams(location.search).get('frame')||'Adraw');
})();
