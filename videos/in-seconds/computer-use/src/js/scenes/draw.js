// 画板和左栏的事件放大图共享同一条实测路径。定位起点不计入按下后的 12 次移动。
scene('draw',({root,s})=>{
  const {B,correct,home,ink,mist,red,paper,sea,txt,text,number,rect,group,span,spanIn,
    interval,fade,fmt,trail,board,paint,column,dx,dy,marker,layer,agent,control,fly,clickAt,
    label,corners,state,sound,pos,stroke,crop,detail,ticket,bridge,lerpPt,blend}=CU;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const go=Q(T('b1')),points=Q(T('b2')),map=Q(T('b3')),down=Q(T('b3','按住')),
    drag=Q(T('b4')),back=Q(Tend('b4')),count=Q(T('b5')),connect=Q(T('b6')),
    release=Q(T('b7')),white=Q(T('b7','填成'));
  const p=B.undo.undoAt;
  const point=([x,y])=>[706+(x-B.drag[0][0])*3.25,245+(y-B.drag[0][1])*3.25];
  const coords=correct.map(e=>point([e.x/2,e.y/2]));
  const line=(a,b)=>'M'+a.join(' ')+'L'+b.join(' ');
  function diagram(t,visible,focus){
    const show=span(t,points+.08,map-.26);
    const moved=spanIn(t,map,.79);
    let art=rect(0,0,800,500,paper)+txt(53,91,44,t<count?'拖动路径':'鼠标移动事件',ink,720)+
      number(740,91,45,t<count?'drag':'mousemove',sea,true)+rect(55,130,690,3,sea);
    for(let i=0;i<4;i++){
      const a=coords[3*i],b=coords[3*i+3];
      const k=span(show*4,i,i+1);
      art+=fade(k,stroke(line(a,lerpPt(a,b,k)),sea,7));
    }
    for(let i=0;i<4;i++){
      const k=span(show*4,i-.11,i+.16);
      art+=fade(k,marker(...coords[i*3],11));
    }
    const display=spanIn(t,count-.22);
    const value=fade(1-display,txt(55,454,35,t<map?'起点':'网页起点',sea)+
      number(742,457,44,fmt(moved<.5?B.drag[0]:B.points[0]),ink,true));
    art+=value;
    for(let i=1;i<=B.moveCount;i++){
      const a=coords[i-1],b=coords[i],k=span(visible,i-1,i);
      const hi=clamp(1-Math.abs(focus-i));
      const x=56+(i-1)*58;
      art+=fade(display,rect(x,416,46,27,sea,.14)+rect(x,416,46,27,sea,k)+rect(x,405,46,38,red,hi));
      art+=fade(k,stroke(line(a,b),ink,5)+CU.dot(...b,7.5,ink,paper,2));
      art+=fade(hi,stroke(line(a,b),red,8)+marker(...b,11));
    }
    return art;
  }
  layer(world,s,t=>{
    const open=spanIn(t,points-.3,.43),active=interval(t,map-.28,release+.76,.36);
    const pressing=interval(t,down-.07,release,.14);
    // 12 次插值按原四边分配，每边三次。对短边留足辨认方向的时间。
    const progress=[0,.37,.51,.83,1].slice(0,4).reduce((n,f,i)=>
      n+3*span(t,blend(drag,back,f),blend(drag,back,[.37,.51,.83,1][i])),0);
    const seen=clamp((t-count)/(connect-count-.34))*B.moveCount;
    const focus=t<connect?seen:1+11*clamp((t-connect)/(release-connect-.34));
    const read=interval(t,count-.2,release-.32);
    const now=Math.round(focus);
    const intro=board(paint(correct,0),fade(spanIn(t,go+.22),CU.undoBox()+marker(...p,8)));
    const tick=spanIn(t,map,.41);
    const goal=detail(intro,1+.53*span(t,go+.08,points-.41),p);
    const sketch=diagram(t,seen,focus);
    const single=label('点一下',fmt(p));
    const list=spanIn(t,points+1.47,.47)*(1-spanIn(t,map-.2,.42));
    const route=CU.swap(list,label(tick>.5?'网页上的路径':'截图上的路径',tick>.5?'逐点换算':'一串点'),
      ticket('机翼轮廓','四条边'));
    const footer=CU.swap(open,single,CU.swap(spanIn(t,count-.2),route,
      ticket(t<connect?'按住左键时的移动':'依次连接相邻两点',t<connect?String(now).padStart(2,'0')+' / 12':'共 12 段')));
    const terminal=spanIn(t,release-.14,.4);
    const set=spanIn(t,release+1.22,.55);
    const message=rect(0,0,800,500,paper)+
      group(92,78,1,CU.hull(0,0,1,pressing))+
      txt(363,172,53,'松开左键',ink,680)+number(365,244,44,'mouseup',sea)+
      fade(set,rect(371,320,54,54,ink)+stroke('M382 346l12 13 22-27',paper,6)+txt(444,367,44,'闭合后填色',ink));
    const left=column(0,t<points?'点击只要一个点':t<release?'拖动要给出一条路径':'画板的填色设置',
      CU.replaceFrame(CU.replaceFrame(goal,sketch,open),message,terminal),
      CU.swap(terminal,footer,ticket('填充颜色','白色')));
    const trailNow=trail(correct,progress);
    const k=span(t,map+.06,down-.26),q=fly(p,[dx+trailNow.tip[0],dy+trailNow.tip[1]],k,-65);
    const preview=interval(t,points+.45,down-.45);
    const guide=fade(preview,group(dx,dy,1,CU.dash(CU.line(correct.map(home)),ink,2.2)));
    const filled=spanIn(t,release+.12,.3);
    const trace=paint(correct,progress,filled,read*seen,focus);
    const pair=interval(t,connect+1.27,release-.49,.39);
    const over=guide+fade(active,clickAt(t,down,q)+clickAt(t,release,q)+agent(q,.77,pressing,-8*(1-k)))+
      fade(interval(t,release+1.21,white+.4),corners(555,292,228,52,.82,red))+
      fade(spanIn(t,white,.35),group(dx,dy,1,CU.wingBox(correct,1,ink)));
    const zoom=1+.76*span(t,down-.52,drag+.14)+.42*span(t,count+1.35,connect-.27)-
      1.18*span(t,release-.67,release+.63);
    const rightArt=detail(board(trace,over),zoom,[258,184])+control(t,active);
    const flow=fade(interval(t,map-.06,down-.31),bridge(k));
    const stage=t<map?'等待拖动':t<down?'移到起点':t<release?'按住左键':'松开左键';
    const footerRight=CU.swap(terminal,CU.swap(pair,label('鼠标',stage),ticket('连接相邻两点','lineTo',mist)),
      CU.swap(spanIn(t,white-.35),label('机翼','轮廓闭合'),ticket('机翼','已填白',mist)));
    const right=column(1,'浏览器里的画板',rightArt,footerRight);
    return state(left+right+flow,t<points?p:t<map?B.drag[0]:B.points[0],t<map?'截图坐标':'网页起点');
  });
  sound('tick',go+.2,.47,-.3);sound('blip',go+1.56,.43,-.3);sound('pop',points,.55,-.35);
  for(let i=1;i<=4;i++)sound('tick',points+(map-points)*i/4,.32,-.38);
  sound('blip',map+.28,.52);sound('key',down,.87,.38);
  for(const n of [.37,.51,.83,1])sound('pop',drag+(back-drag)*n,.39,.28);
  sound('tick',count,.55);for(let j=1;j<=B.moveCount;j++)sound('tick',count+j*(connect-count-.34)/12,.22,-.34);
  sound('pop',connect,.42,-.3);sound('tick',(connect+release)/2,.53);sound('key',release,.85,.33);
  sound('pop',release+1.38,.43);sound('chime',white,.62,.35);
});
