// 两个窗口都使用实测视口尺寸。SVG 的指针位置与实验数据共享同一套坐标转换。
const CU = (() => {
  const {ink,paper,red,mist,sea,txt,rect,pathD,group,dot,arrow,aim,line,hull,span,blend,smooth,fmt,pos} = PenArt;
  const B=BOARD;
  const [W,H]=B.screen;
  const [dx,dy]=B.offset.map((v,i)=>v/B.factor[i]);
  const [x,y]=B.drag[0], [u,v]=B.points[0], local=B.events[1].local;
  const correct=B.events.slice(1,-1), wrong=B.unscaled.slice(1,-1);
  const baseW=480, baseH=450;
  // 重建 SVG 时 <use> 引用的位图不一定在截图前完成光栅化。
  // 每个源只解码一次，帧函数把已画完的画布移到当前视口，不依赖异步回调。
  const plates={};
  window.PENDING=window.PENDING||[];
  for(const key of ['airfield','surface','apron-front']){
    const source=new Image();
    source.src='design/'+key+'.png';
    plates[key]=source;
    window.PENDING.push(source.decode());
  }
  const plate=key=>'<foreignObject x="0" y="0" width="480" height="'+(key==='apron-front'?203:450)+'" data-plate="'+key+'"></foreignObject>';
  function attach(sheet,pool){
    const counts={};
    for(const holder of sheet.querySelectorAll('foreignObject[data-plate]')){
      const id=holder.dataset.plate,n=counts[id]=(counts[id]||0)+1;
      const cacheKey=id+n;
      let tile=pool[cacheKey];
      if(!tile){
        const pic=plates[id];
        if(!pic.naturalWidth)throw Error('画板资源未载入 '+id);
        tile=pool[cacheKey]=document.createElement('canvas');
        const scale=Math.min(1,Math.max(.25,window.devicePixelRatio*.46));
        tile.width=Math.round(pic.naturalWidth*scale);tile.height=Math.round(pic.naturalHeight*scale);
        tile.style.cssText='display:block;width:100%;height:100%';
        const ctx=tile.getContext('2d',{willReadFrequently:true});
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(pic,0,0,tile.width,tile.height);
      }
      holder.appendChild(tile);
    }
  }
  const home=e=>e.local.map((n,i)=>n/B.factor[i]);
  const text=(x,y,z,str,c=paper,b=670)=>txt(x,y,z,str,c,b);
  const number=(x,y,z,str,c=paper,end=false)=>txt(x,y,z,str,c,690,true,end);
  const fade=(a,art)=>a<=0?'':group(0,0,1,art,clamp(a));
  const stroke=(d,c,w=3)=>pathD(d,c,w);
  const dash=(d,c,w=3)=>pathD(d,c,w,'none','stroke-dasharray="8 7"');
  const spanIn=(t,start,d=0.38)=>span(t,start,start+d);
  const interval=(t,a,b,d=0.35)=>spanIn(t,a,d)*(1-spanIn(t,b,d));
  const lerpPt=(a,b,k)=>a.map((x,i)=>blend(x,b[i],k));
  const pins=(p,q)=>`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
  const marker=(a,b,r=16)=>dot(a,b,r,red,paper,4)+dot(a,b,r*0.36,ink);
  const cursor=(p,sz=0.75,down=0)=>arrow(p[0],p[1],sz*(1-0.18*down));
  // 按实机指针的轮廓重画。尖端固定在事件坐标，缩放和转向不移动落点。
  const graphite='#39393b',blue='#1869db',edge='#2689ff',white='#ffffff';
  function agent(p,sz=1,pressure=0,tilt=0){
    const d='M0 0C1.7 -1.9 5.4 -1.6 9.2 -.1L43.8 14.1C49.5 16.6 49.2 21.7 43.1 24L30.6 28.8Q29.3 29.3 28.7 30.7L23.8 43.4C21.5 49.3 16.3 49.4 13.9 43.6L-.3 9.2Q-2.5 2.6 0 0Z';
    const shade=[17,12,8].map((w,i)=>pathD(d,ink,w,ink,'opacity="'+[.046,.068,.12][i]+'"')).join('');
    return group(p[0],p[1],sz*(1-.12*clamp(pressure)),
      '<g transform="rotate('+tilt+')">'+group(.8,2.7,1,shade)+pathD(d,white,4.5,graphite)+'</g>');
  }
  // 蓝色边界只属于正在接收输入的窗口。上沿提示不随画布的缩放移动。
  function control(t,active,h=H,w=W,banner=w>=W){
    if(active<=0)return '';
    const boundary='M2 2H'+(w-2)+'V'+(h-2)+'H2Z';
    const bar=rect(w/2-159,0,318,40,blue)+
      '<text x="'+w/2+'" y="29" text-anchor="middle" fill="'+white+'" font-size="24" font-weight="600">Codex 操作中 · Esc 取消</text>';
    return fade(active,crop(0,0,w,h,
      fade(.04,stroke(boundary,edge,36))+fade(.09,stroke(boundary,edge,22))+
      fade(.17,stroke(boundary,edge,13))+stroke(boundary,edge,5.5)+
      stroke(boundary,blue,2.6)+(banner?bar:'')));
  }
  function clickAt(t,when,p){
    const u=clamp((t-when)/.38);
    if(u<=0||u>=1)return '';
    const r=6+17*smooth(u);
    return group(p[0],p[1],1,dot(0,0,r,'none',white,4)+dot(0,0,r,'none',graphite,2),Math.sin(Math.PI*u)*.78);
  }
  const crop=(x,y,w,h,art,vw=w,vh=h,ox=0,oy=0)=>w<=0 || h<=0 ? '' :
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${ox} ${oy} ${vw} ${vh}" overflow="hidden" preserveAspectRatio="none">${art}</svg>`;
  const trail=(data,p,k=home)=>{
    const i=Math.floor(clamp(p/B.moveCount)*B.moveCount+1e-7);
    const tip=lerpPt(k(data[i]),k(data[Math.min(i+1,B.moveCount)]),p-i);
    return {i,tip,vertices:[...data.slice(0,i+1).map(k),tip]};
  };
  function paint(data,p=B.moveCount,fill=1,marks=0,focus=-1) {
    const {vertices}=trail(data,p);
    const trace=p>0?pathD(line(vertices),C.enamel,2.5,C.enamel,`stroke-linecap="round" stroke-linejoin="round" fill-opacity="${fill}"`):'';
    let pins='';
    if(marks>0)for(let j=1;j<=B.moveCount;j++){
      const [a,b]=home(data[j]), near=clamp(1-Math.abs(j-focus));
      pins+=fade(span(marks,j-1,j),dot(a,b,3.7+near*3.5,red,ink,1.5));
    }
    return plate('airfield')+trace+plate('surface')+pins;
  }
  function board(drawing,extra='',pressed=0) {
    let ui=rect(544,0,256,H,paper)+
      pathD('M581 36h-10v22h22V46M577 51l4-8 12-12 6 6-13 12Z',ink,3)+
      txt(611,58,28,'画板',ink,800)+txt(571,133,41,'起飞',ink,820)+rect(571,161,202,2,ink)+
      txt(571,207,25,'画笔颜色',ink,540);
    [C.enamel,red,sea,ink].forEach((color,i)=>{
      const a=571+i*54;
      ui+=rect(a,232,38,38,ink)+rect(a+2,234,34,34,color);
    });
    ui+=stroke('M565 226h50v50h-50Z',ink)+rect(571,304,22,22,ink)+stroke('M576 315l5 5 8-11',paper,3)+
      txt(605,325,25,'闭合后填色',ink,580)+rect(571,417,202,53,ink)+rect(571,417,202,53,sea,pressed)+
      stroke('M646 434l-10 9 10 9m-9-9h20q11 0 11 7t-11 7',paper,3)+text(680,454,25,'撤销');
    return rect(0,0,W,H,ink)+group(dx,dy,1,drawing)+ui+extra;
  }
  // 鼠标自由移动稍带弧度，拖动时仍沿实验记录逐段直线行进。
  function fly(from,to,u,bend=40) {
    const p=lerpPt(from,to,u);
    return [p[0],p[1]+bend*4*u*(1-u)];
  }
  function bridge(k,back=false){
    const a=back?989:931,b=1920-a;
    return stroke('M'+a+' 545H'+b,mist,4)+arrowHead(b,545,back?180:0,mist)+
      dot(blend(a,b,k),545,8,red,ink,2);
  }
  const undoBox=(amount=1)=>corners(559,407,224,73,.76*amount,red);
  // 航站楼和客机的图层要一起裁剪，提示框也跟着同一变换。
  const wingBox=(rows,k=1,c=red)=>{
    const pts=rows.map(home),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x=Math.min(...xs),y=Math.min(...ys);
    return corners(x-9,y-9,Math.max(...xs)-x+18,Math.max(...ys)-y+18,.53*k,c);
  };
  const sides=[80,996], size=844, zoom=size/W;
  function column(index,title,content,foot='',alpha=1) {
    const use=index===1?mist:paper;
    return group(sides[index],0,1,text(0,213,59,title,use,745)+rect(0,247,size,4,index===1?mist:red)+
      group(0,280,zoom,content)+foot,alpha);
  }
  const label=(name,value,c=paper)=>text(0,899,37,name,mist,550)+number(size,902,49,value,c,true);
  // 在画框不变的情况下切到局部。站稳之后保持原位，直到参照对象改变。
  function detail(art,factor,center,height=500,extent=W) {
    const sw=extent/factor, sh=height/factor;
    return crop(0,0,extent,height,art,sw,sh,
      clamp(center[0]-sw/2,0,extent-sw),clamp(center[1]-sh/2,0,height-sh));
  }
  function ticket(name,value,tone=paper) {
    return rect(0,824,size,113,tone)+txt(28,898,38,name,ink,650)+
      number(size-31,901,47,value,ink,true);
  }
  function slideIn(art,k,dx=240) {
    if(k<=0)return '';
    if(k>=1)return art;
    return crop(0,0,size,VH,group((1-k)*dx,0,1,art,k));
  }
  // 共享一个排字位置的两层不同时出现。不透明度的低点切换字形。
  function swap(k,prev,next) {
    return k<.5 ? fade(1-.58*span(k,0,.5),prev) : fade(.42+.58*span(k,.5,1),next);
  }
  function replaceFrame(prev,next,k) {
    if(k<=0)return prev;
    if(k>=1)return next;
    const cut=1920*(1-k);
    return crop(0,0,cut,VH,prev)+crop(cut,0,1920-cut,VH,next,1920-cut,VH,cut,0);
  }
  const arrowHead=(x,y,angle,c)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${pathD('M-14 -8L0 0-14 8',c,4)}</g>`;
  function corners(x,y,w,h,k=1,c=red) {
    const a=22*k;
    return a<=0?'':stroke(`M${x} ${y+a}v${-a}h${a}M${x+w-a} ${y}h${a}v${a}M${x} ${y+h-a}v${a}h${a}M${x+w-a} ${y+h}h${a}v${-a}`,c,5);
  }
  const state=(art,position,name='浏览器')=>({art,position:Array.isArray(position)?fmt(position.map(Math.round)):position,name});
  function layer(world,s,render) {
    const sheet=svg('svg',{width:1920,height:VH,viewBox:'0 0 1920 968'},world);
    const pool={};
    F(t=>{
      if(t<s.start || t>s.end+WIPE)return;
      const view=render(t);
      sheet.innerHTML=view.art;
      attach(sheet,pool);
      if(t>=s.start && (t<s.end || s.end===TOTAL)) {
        HUD.label.textContent=view.name;
        HUD.value.textContent=view.position;
      }
    });
  }
  const sound=(name,when,g=0.68,p=0)=>sfx(name,Q(when),{g,p});
  return {B,W,H,dx,dy,x,y,u,v,local,correct,wrong,home,ink,paper,sea,red,mist,
    txt,text,number,rect,pathD,group,dot,arrow,aim,line,hull,span,blend,smooth,fmt,pos,fade,
    stroke,dash,spanIn,interval,lerpPt,pins,marker,cursor,agent,control,clickAt,crop,trail,paint,board,
    sides,size,zoom,fly,bridge,undoBox,wingBox,column,label,arrowHead,corners,state,layer,sound,detail,ticket,slideIn,swap,replaceFrame,plate};
})();
