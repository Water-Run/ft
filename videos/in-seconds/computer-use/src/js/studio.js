// 同一个工作区贯穿全片。未经变换的画板为 800×500，画布原点与实测相同。
const Studio=(()=>{
  const {B,correct,wrong,home,ink,deep,paper,red,sea,metal,cyan,mist,gold,txt,text,number,rect,group,
    stroke,pathD,dot,fade,span,spanIn,interval,blend,lerpPt,crop,line,pins,agent,control,board,paint,
    clickAt,fly,marker,wingBox,corners,trail,arrowHead,flypast}=CU;
  const field=(art)=>crop(0,96,1920,864,art,1920,864,0,96);
  const bg=rect(0,96,1920,864,deep);
  const desk=[678,158,1.46],center=[288,108,1.68];
  const at=(rig,[x,y])=>[rig[0]+rig[2]*x,rig[1]+rig[2]*y];
  const place=(rig,art)=>group(...rig,art);
  const rig=(from,to,k)=>from.map((x,i)=>blend(x,to[i],k));
  const mark=(p,r=10,c=red)=>dot(...p,r+3,paper,ink,2)+dot(...p,r,c)+dot(...p,r*.32,ink);
  function guide(p,q,k,c=red,w=4){
    if(k<=0)return '';
    const tip=lerpPt(p,q,k);
    return stroke(pins(p,tip),c,w)+dot(...tip,w*1.65,c);
  }
  // 留出要看的局部。该区域和底画共享坐标，四边不重复变暗。
  function shade(w,h,x,y,a,b,k){
    return fade(.51*k,rect(0,0,w,y,deep)+rect(0,y+b,w,h-y-b,deep)+
      rect(0,y,x,b,deep)+rect(x+a,y,w-x-a,b,deep));
  }
  function scan(k){
    if(k<=0||k>=1)return '';
    const y=k*480;
    return fade(Math.min(1,k*7,(1-k)*7),rect(0,y-14,800,27,cyan,.19)+rect(0,y,800,3,cyan)+
      corners(6,6,788,488,1.35,cyan));
  }
  const pad=(x,y,w,h,c=metal)=>stroke('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,2);
  function surface(rig,drawing,over='',active=0,pressed=0,t=0){
    const [x,y,s]=rig;
    return rect(x-4,y-4,800*s+8,500*s+8,metal)+
      place(rig,board(drawing,over,pressed)+control(t,active));
  }
  // 观察窗口只改变取景范围。坐标、落点和线段仍在同一个画板坐标系里。
  function view(drawing,point,z=1,over='',active=0,t=0){
    const w=1920/z,h=864/z,ox=clamp(point[0]-w/2,0,800-w),oy=clamp(point[1]-h/2,0,500-h);
    return crop(0,96,1920,864,board(drawing,over),w,h,ox,oy)+
      group(0,96,1,control(t,active,864,1920,false));
  }
  // 静态 ChatGPT 图形与外侧进度弧分开，保持标志的形状和方向。
  function model(cx,cy,r,energy,phase=0){
    const half=1.14*r,R=r*1.13;
    const ring=r>53?fade(energy,group(0,0,1,
      pathD('M0 '+(-R)+'A'+R+' '+R+' 0 0 1 '+R+' 0',cyan,4,'none',
      'stroke-linecap="round" transform="rotate('+(phase*45)+')"'))):'';
    return group(cx,cy,1,CU.plate('chatgpt',-half,-half,half*2,half*2)+ring);
  }
  // 以动画中实际传递的数据为载荷。连线两端固定在模型和画板上。
  function link(x1,x2,y,k,back=false,c=cyan){
    if(k<=0)return '';
    const a=back?x2:x1,b=back?x1:x2;
    const x=blend(a,b,k),width=Math.abs(x-a);
    const envelope=width<25?'':group(x,y,1,rect(-17,-13,34,26,deep)+pad(-17,-13,34,26,c)+
      stroke('M-16 -11L0 1 16-11',c,2));
    return stroke('M'+a+' '+y+'H'+b,metal,2)+stroke('M'+a+' '+y+'H'+x,c,5)+envelope;
  }
  // 飞行段与画板的停格共享画布坐标和焦距。两边的扩展画幅从同一幅机坪裁出。
  function panorama(u,incoming){
    return crop(0,96,1920,864,flypast(u,incoming),1920,864,-480,18);
  }
  function frameToDesk(k,target,draw,over=''){
    const [x,y,s]=target;
    const f=blend(2,s,k),tx=blend(480-2*CU.dx,x,k),ty=blend(78-2*CU.dy,y,k);
    const bx=tx+CU.dx*f,by=ty+CU.dy*f;
    const pw=480*f,ph=450*f;
    const g=240*(1-span(k,0,.63)),radius=g*f;
    return fade(span(k,.63,.91),surface([tx,ty,f],draw,over))+
      crop(bx-radius,by,pw+radius*2,ph,platePanorama()+draw,480+g*2,450,-g,0);
  }
  const platePanorama=()=>CU.plate('apron',-240,0,960,450);
  function lift(t,from,to,k,art){
    const [x,y,s]=rig(from,to,k);
    const dy=56*Math.sin(Math.PI*k);
    return group(x,y-dy,s,rect(-5,-5,810,510,paper)+art);
  }
  function dial(p,start,end,k,c=red){
    const size=18;
    return guide(start,end,k,c,4)+group(...p,1,stroke('M-'+size+' 0h'+(size*2)+'M0 -'+size+'v'+(size*2),c,3));
  }
  const clean=()=>paint(correct,0),mistake=()=>paint(wrong),done=()=>paint(correct);
  const pointer=(point,size=1,down=0,tilt=0)=>agent(point,size,down,tilt);
  const labels=(x,y,a,b,k=1)=>group(x,y,1,text(0,0,38,a,mist,550)+
    fade(k,text(0,84,57,b,paper,750)));
  return {field,bg,desk,center,at,place,rig,guide,shade,scan,pad,mark,surface,view,model,link,
    panorama,frameToDesk,platePanorama,lift,dial,clean,mistake,done,pointer,labels};
})();
