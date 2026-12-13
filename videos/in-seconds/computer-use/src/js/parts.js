// 两个窗口都使用实测视口尺寸。SVG 的指针位置与实验数据共享同一套坐标转换。
const CU = (() => {
  const {ink,paper,red,mist,sea,txt,rect,pathD,group,dot,arrow,aim,line,hull,span,blend,smooth,fmt,pos} = PenArt;
  const B=BOARD;
  const [W,H]=B.screen;
  const [dx,dy]=B.offset.map((v,i)=>v/B.factor[i]);
  const [x,y]=B.drag[0], [u,v]=B.points[0], local=B.events[1].local;
  const correct=B.events.slice(1,-1), wrong=B.unscaled.slice(1,-1);
  const deep='#0a202a',metal='#496874',cyan='#60e2ec',gold='#fec65c';
  // 飞机图集每一格都是固定针孔相机下的独立三维投影。只解码一次，按帧裁取。
  const plates={};
  window.PENDING=window.PENDING||[];
  for(const key of ['airfield','surface','toolbar','chatgpt','apron',...Array.from({length:8},(_,i)=>'jet'+i)]){
    const pic=plates[key]=new Image();
    pic.src='design/'+(key.startsWith('jet')?'flight/'+key.slice(3)+'.webp':key+(key==='chatgpt'?'.svg':'.png'));
    window.PENDING.push(pic.decode());
  }
  const plate=(key,x=0,y=0,w=480,h=450,frame=-1)=>'<foreignObject x="'+x+'" y="'+y+
    '" width="'+w+'" height="'+h+'" data-plate="'+key+'" data-frame="'+frame+'"></foreignObject>';
  function attach(sheet,pool){
    for(const slot of sheet.querySelectorAll('foreignObject[data-trace]')){
      const tile=pool.stroke||(pool.stroke=document.createElement('canvas'));
      if(!tile.dataset.ready){
        tile.width=1536;tile.height=384;
        tile.style.cssText='display:block;width:100%;height:100%';tile.dataset.ready='1';
      }
      renderTrace(tile,...slot.dataset.trace.split(',').map(Number));
      slot.appendChild(tile);
    }
    const counts={};
    for(const holder of sheet.querySelectorAll('foreignObject[data-plate]')){
      const id=holder.dataset.plate,frame=+holder.dataset.frame,moving=frame>=0;
      const tileName=moving?'jet':id,n=counts[tileName]=(counts[tileName]||0)+1,key=tileName+n;
      const pic=plates[id==='complete'?'airfield':id];
      if(!pic.naturalWidth)throw Error('画板资源未载入 '+id);
      if(!pool[key]){
        const tile=pool[key]=document.createElement('canvas');
        const scale=id==='apron'?1:Math.min(1,Math.max(.5,window.devicePixelRatio*.86));
        tile.width=moving?FLIGHT.w:Math.round(pic.naturalWidth*scale);
        tile.height=moving?FLIGHT.h:Math.round(pic.naturalHeight*scale);
        tile.style.cssText='display:block;width:100%;height:100%';
        const ctx=tile.getContext('2d',{willReadFrequently:true});
        ctx.imageSmoothingQuality='high';
        if(id==='complete'){
          // 先在原生分辨率完成金属漆合成，再统一缩放，避免底漆在轮廓处留下白边。
          const painted=document.createElement('canvas');
          painted.width=pic.naturalWidth;
          painted.height=pic.naturalHeight;
          const buf=painted.getContext('2d',{willReadFrequently:true});
          buf.drawImage(pic,0,0);buf.drawImage(plates.surface,0,0);
          ctx.drawImage(painted,0,0,tile.width,tile.height);
        }else if(!moving)ctx.drawImage(pic,0,0,tile.width,tile.height);
      }
      const tile=pool[key];
      if(moving&&tile.frame!==frame){
        const {cols,count,w,h}=FLIGHT, f=frame%count;
        const ctx=tile.getContext('2d');
        ctx.clearRect(0,0,w,h);
        ctx.drawImage(pic,(f%cols)*w,Math.floor(f/cols)*h,w,h,0,0,w,h);
        tile.frame=frame;
      }
      holder.appendChild(tile);
    }
  }
  // 以机翼的局部坐标画整条事件轨迹。合成后再由浏览器裁片，避免拼接处的细线重复抗锯齿。
  function renderTrace(tile,count,focus){
    const ctx=tile.getContext('2d',{willReadFrequently:true});
    ctx.resetTransform();
    ctx.clearRect(0,0,tile.width,tile.height);
    ctx.setTransform(8,0,0,8,-136*8,-162*8);
    ctx.lineCap='round';
    const route=correct.map(e=>[e.x/2,e.y/2]);
    if(focus<0){
      if(count<=0)return;
      ctx.globalAlpha=1;
      ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(...route[0]);
      for(let i=1;i<route.length&&i-1<count;i++){
        ctx.lineTo(...lerpPt(route[i-1],route[i],clamp(count-i+1)));
      }
      ctx.lineWidth=2.3;ctx.strokeStyle=paper;ctx.stroke();
      ctx.lineWidth=1.37;ctx.strokeStyle=pigment;ctx.stroke();
      return;
    }
    function segment(a,b,color,width){
      ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    function node(p,r,color,edge){
      ctx.beginPath();ctx.arc(...p,r,0,2*Math.PI);ctx.fillStyle=color;
      ctx.fill();ctx.lineWidth=edge;ctx.strokeStyle=paper;ctx.stroke();
    }
    for(let i=1;i<route.length;i++){
      const k=clamp(count-i+1);
      if(k<=0)break;
      const a=route[i-1],b=lerpPt(a,route[i],k);
      ctx.globalAlpha=k;
      segment(a,b,ink,1.2);segment(a,b,cyan,.5);
    }
    for(let i=0;i<route.length-1;i++){
      ctx.globalAlpha=clamp(count-i+1);
      if(count>=i)node(route[i],1.23,ink,.37);
    }
    for(let i=1;i<route.length;i++){
      const active=clamp(1-Math.abs(i-focus)),k=clamp(count-i+1);
      if(active===0||k<=0)continue;
      const a=route[i-1],b=lerpPt(a,route[i],k);
      ctx.globalAlpha=active;segment(a,b,red,2.15);
      node(a,1.9,red,.44);node(b,2.1,red,.42);
    }
    ctx.globalAlpha=1;
  }
  function flypast(u,incoming=false){
    const {frames,count,w,h}=FLIGHT;
    const f=Math.round(clamp(u)*(frames.length/2-1))+(incoming?frames.length/2:0);
    const [ox,oy]=frames[f];
    return plate('apron',-480,0,1920,900)+plate('jet'+Math.floor(f/count),ox,oy,w,h,f);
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
  {
    const d='M0 0C1.7 -1.9 5.4 -1.6 9.2 -.1L43.8 14.1C49.5 16.6 49.2 21.7 43.1 24L30.6 28.8Q29.3 29.3 28.7 30.7L23.8 43.4C21.5 49.3 16.3 49.4 13.9 43.6L-.3 9.2Q-2.5 2.6 0 0Z';
    const shade=[17,12,8].map((w,i)=>pathD(d,ink,w,ink,'opacity="'+[.046,.068,.12][i]+'"')).join('');
    // 半透明的轮廓叠合在同一张小图上，避免屏幕分块边缘重复合成阴影。
    const art=group(.8,2.7,1,shade)+pathD(d,white,4.5,graphite);
    const glyph=plates.pointer=new Image();
    glyph.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="-12 -12 72 72">'+art+'</svg>');
    window.PENDING.push(glyph.decode());
  }
  function agent(p,sz=1,pressure=0,tilt=0){
    return group(p[0],p[1],sz*(1-.12*clamp(pressure)),
      '<g transform="rotate('+tilt+')">'+plate('pointer',-12,-12,72,72)+'</g>');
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
  const pigment='#596b81';
  function paint(data,p=B.moveCount,fill=1) {
    const base=plate('airfield');
    if(p<=0)return base;
    if(data===correct){
      // 这里到抬键前都显示不透明灰白色底漆。只有闭合后才贴上经画板核对的金属灰翼面。
      return p>=B.moveCount&&fill>=1?plate('complete'):base;
    }
    const {vertices}=trail(data,p);
    const closed=p>=B.moveCount&&fill>=1;
    return base+pathD(line(vertices),pigment,closed?5:1.9,closed?pigment:'none',
      'stroke-linecap="round" stroke-linejoin="round"');
  }
  function board(drawing,extra='',pressed=0) {
    return rect(0,0,W,H,ink)+group(dx,dy,1,drawing)+plate('toolbar',553,0,247,H)+
      rect(571,417,202,53,cyan,.21*pressed)+extra;
  }
  // 鼠标自由移动稍带弧度，拖动时仍沿实验记录逐段直线行进。
  function fly(from,to,u,bend=40) {
    const p=lerpPt(from,to,u);
    return [p[0],p[1]+bend*4*u*(1-u)];
  }
  const undoBox=(amount=1)=>corners(559,407,224,73,.76*amount,red);
  // 航站楼和客机的图层要一起裁剪，提示框也跟着同一变换。
  const wingBox=(rows,k=1,c=red)=>{
    const pts=rows.map(home),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    const x=Math.min(...xs),y=Math.min(...ys);
    return corners(x-9,y-9,Math.max(...xs)-x+18,Math.max(...ys)-y+18,.53*k,c);
  };
  // 在画框不变的情况下切到局部。站稳之后保持原位，直到参照对象改变。
  function detail(art,factor,center,height=500,extent=W) {
    const sw=extent/factor, sh=height/factor;
    return crop(0,0,extent,height,art,sw,sh,
      clamp(center[0]-sw/2,0,extent-sw),clamp(center[1]-sh/2,0,height-sh));
  }
  // 共享一个排字位置的两层不同时出现。不透明度的低点切换字形。
  function swap(k,prev,next) {
    return k<.5 ? fade(1-.58*span(k,0,.5),prev) : fade(.42+.58*span(k,.5,1),next);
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
      if(t<s.start || (t>=s.end && s.end!==TOTAL))return;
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
    fly,undoBox,wingBox,arrowHead,corners,state,layer,sound,detail,swap,plate,pigment,flypast,deep,metal,cyan,gold};
})();
