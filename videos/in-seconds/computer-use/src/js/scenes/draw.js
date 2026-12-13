// 沿机翼可见外缘原位重放，保留原点和事件落点。指针停在起点，放大回看按住期间的记录。
scene('draw',({root,s})=>{
  const {B,W,H,ink,red,cyan,deep,paper,mist,sea,metal,correct,home,trail,paint,board,agent,fly,fmt,clickAt,
    span,spanIn,interval,blend,fade,dot,text,number,stroke,rect,group,layer,state,sound,control,lerpPt,line}=CU;
  const {field,desk,center,rig,place,at,mark,surface,clean,guide,pad}=Studio;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const go=Q(T('b1')),list=Q(T('b2')),map=Q(T('b3')),press=Q(T('b3','按住')),drag=Q(T('b4')),
    back=Q(Tend('b4')),count=Q(T('b5')),link=Q(T('b6')),release=Q(T('b7')),coatAt=Q(T('b7','颜色'));
  const entry=[370,179,1.422],tip=B.drag[0],button=B.undo.undoAt;
  const route=correct.map(e=>[e.x/2,e.y/2]);
  // 始终用同一变换投影整块画板，工具栏和取景框外的部分由工作区裁去。
  const frame=(x,y,z)=>[960-x*z,528-y*z,z];
  const wide=frame(CU.dx+240,183,4.34),macro=frame(248,183,6.83);
  // 每次真实移动对应一段。时间按长度分配，翼尖和靠近挂架的短边也有可见停留。
  const stops=[0];
  for(let j=1;j<route.length;j++){
    const a=route[j-1],b=route[j];
    stops.push(stops.at(-1)+Math.hypot(b[0]-a[0],b[1]-a[1])+7);
  }
  function indexAt(t,a,b){
    const d=clamp((t-a)/(b-a))*stops.at(-1);
    let i=0;
    while(i<B.moveCount&&d>=stops[i+1])i++;
    return i>=B.moveCount?B.moveCount:i+clamp((d-stops[i])/(stops[i+1]-stops[i]));
  }
  function plan(t,f){
    const n=indexAt(t,list+.05,map-.14),scale=1/f[2];
    let result='';
    for(let i=0;i<B.moveCount;i++){
      const a=route[i],b=route[i+1],tip=lerpPt(a,b,clamp(n-i));
      result+=fade(span(n,i-.1,i+.15),stroke(CU.pins(a,tip),ink,6*scale)+stroke(CU.pins(a,tip),cyan,3*scale));
      result+=fade(span(n,i-.14,i+.06),group(...a,scale,mark([0,0],i===0?10:5)));
    }
    return result;
  }
  function events(n,focus){
    return '<foreignObject x="136" y="162" width="192" height="48" data-trace="'+n+','+focus+'"></foreignObject>';
  }
  function timeline(t,n,focus){
    const w=99,top=862;
    let rail=rect(0,814,1920,146,deep)+number(73,902,42,t<link?'mousemove':'lineTo',cyan);
    for(let j=1;j<=12;j++){
      const m=clamp(1-Math.abs(j-focus)),lit=span(n,j-1,j),x=253+j*w;
      const h=14+lit*22+m*33;
      rail+=rect(x,top+34-h,81,h,metal)+rect(x,top+34-h,81,h,cyan,lit)+
        rect(x,top+34-h,81,h,red,m);
      if(j%3===0)rail+=rect(x-198,914,279,3,metal);
    }
    return rail+number(1840,904,52,String(Math.floor(n+.001)).padStart(2,'0')+' / 12',paper,true);
  }
  layer(world,s,t=>{
    const start=span(t,list-.18,map-.69),near=span(t,count+.34,count+1.28);
    const exit=span(t,release+.44,release+1.65);
    const f=rig(rig(rig(entry,wide,start),macro,near),desk,exit);
    const k=span(t,go+.15,list-.82),aim=fly(tip,button,k,-53);
    const showPin=interval(t,go-.16,list-.08,.26);
    const one=fade(showPin,Studio.shade(800,500,561,405,220,74,k)+mark(aim,7)+fade(k,CU.undoBox()));
    const guidePath=fade(interval(t,list-.21,drag-.12,.33),plan(t,f));
    const p=indexAt(t,drag,back),current=trail(correct,p,e=>[e.x/2,e.y/2]);
    const n=B.moveCount*clamp((t-count-.15)/(link-count-.5));
    const focus=t<link?n:1+11*clamp((t-link)/(release-link-.21));
    const read=interval(t,count-.12,release-.38,.32);
    const filled=Number(t>=release);
    const strokeNow=paint(correct,p,filled);
    const path=p>0?events(p,-1):'';
    const pen=fly([390,217],current.tip,span(t,map+.07,press-.22),-28);
    const active=interval(t,map-.24,release+.04,.26),held=interval(t,press-.08,release,.14);
    const pointSize=clamp(66/f[2]/46,.23,1.03);
    const painting=interval(t,drag-.08,count-.38,.31);
    const over=one+guidePath+Studio.shade(800,500,163,156,173,56,painting*.65)+fade((1-filled)*(1-spanIn(t,count-.12,.32)),path)+
      fade(read,rect(0,0,800,500,deep,.42*interval(t,link+.31,release-.68,.52))+events(n,focus))+fade(t<release?active:0,agent(pen,pointSize,held));
    const screen=place(f,board(strokeNow,over));
    const frameActive=group(0,96,1,control(t,t<release?active:0,864,1920,false));
    const banner=fade(t<release?active:0,rect(734,96,452,51,'#1869db')+text(760,132,31,'Codex 操作中 · Esc 取消',paper));
    const single=fade(1-spanIn(t,list-.5,.47),number(78,415,45,'click',cyan)+
      number(78,502,38,fmt(button))+text(1559,439,47,'一个点',mist));
    const label=fade(interval(t,list+.91,press-.68,.34),rect(0,824,1920,136,deep)+
      number(82,909,57,'drag',cyan)+text(291,910,42,'沿可见翼面取点',mist,540)+
      number(1840,912,52,fmt(tip),paper,true));
    const down=fade(interval(t,press-.22,count-.46),rect(0,824,1920,136,deep)+
      number(82,908,46,'mousedown',cyan)+text(446,906,43,'按住左键',paper)+
      rect(807,873,1013,29,metal)+rect(807,873,1013*clamp(p/12),29,cyan));
    const plot=fade(read,timeline(t,n,focus));
    const tick=spanIn(t,release+1.12,.35),enamel=spanIn(t,release+1.43,.35);
    const end=fade(spanIn(t,release+1.12),number(82,276,47,'mouseup',cyan)+
      text(80,371,60,'松开左键',paper)+fade(tick,stroke('M88 526l26 25 55-67',cyan,12)+text(205,550,47,'闭合后填色',paper))+
      fade(enamel,rect(93,657,105,105,CU.pigment)+text(242,733,47,'金属灰',mist)));
    const check=fade(tick,place(desk,CU.corners(559,288,222,64,.78,red)));
    const result=screen+frameActive+banner+single+label+down+plot+end+check+
      clickAt(t,press,at(f,tip));
    const reveal=span(t,coatAt-.74,coatAt+.32);
    const artwork=reveal<=0?result:Studio.frameToDesk(1-reveal,desk,Studio.done())+
      fade(1-span(reveal,0,.28),end);
    return state(field(artwork),filled?'金属灰':t<list?button:t<map?tip:B.points[0],
      filled?'填色完成':t<list?'撤销 · 截图坐标':t<map?'翼根 · 截图坐标':'翼根 · 网页坐标');
  });
  sound('blip',go+.48,.53);sound('tick',list-.84,.44,.32);sound('whoosh',list-.12,.37);
  for(let i=1;i<=4;i++)sound('tick',list+(map-list)*i/4,.35,-.23);
  sound('blip',map+.22,.55);sound('key',press,.85,.32);
  for(const i of [3,5,9,12])sound('pop',drag+(back-drag)*stops[i]/stops.at(-1),.44,.18);
  sound('blip',count,.44);for(let i=1;i<=12;i++)sound('tick',count+i*(link-count-.38)/12,.19,(i-6)*.074);
  sound('pop',link+.08,.47,-.36);sound('tick',link+1.81,.43);sound('key',release,.81,.33);
  sound('whoosh',release+.3,.31);sound('pop',release+1.66,.48);sound('chime',coatAt,.57);
});
