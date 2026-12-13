// 用同一块画布上的移动分界比较结果。右侧是刚返回的画面，塔台和翼根都没有换位置。
scene('close',({root,s})=>{
  const {B,correct,wrong,ink,deep,red,paper,mist,cyan,metal,fade,span,spanIn,interval,stroke,rect,
    text,number,group,dot,layer,state,sound,agent,crop,board,paint,wingBox,lerpPt,fly}=CU;
  const {desk,rig,place,at,surface,mistake,done,field,guide,model,scan,frameToDesk,pad}=Studio;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const start=Q(T('d1')),ask=Q(T('d2')),send=Q(T('d3')),check=Q(T('d4')),
    clear=Q(T('d4','塔台旁')),old=Q(T('d5')),now=Q(T('d6')),doIt=Q(T('d6','程序'));
  const display=[-247,-42,4],previous=()=>mistake();
  function compare(t){
    const big=span(t,s.start+.06,ask-.68);
    const f=rig([480-2*CU.dx,78-2*CU.dy,2],display,big);
    const before=span(t,s.start+.85,ask-.33);
    const after=span(t,send-.25,check+.52);
    const split=480-480*before+480*after;
    const blank=spanIn(t,ask-.44,.4),doneMark=spanIn(t,check-.13,.54);
    const highlight=fade(blank,wingBox(wrong,1,red))+
      Studio.shade(480,450,3,11,151,77,interval(t,ask+.08,send-.17,.41));
    // 成画保持净图。对照提示放在底部，完成态上不叠角标和描线。
    const finished=done();
    const painted=previous()+highlight+crop(0,0,split,450,finished);
    const img=big<1?group(CU.dx,CU.dy,1,Studio.platePanorama()+painted):board(painted);
    const edge=at(f,[split+CU.dx,0])[0];
    const show=fade(interval(t,s.start+.79,ask-.31)+interval(t,send-.33,check+.45),rect(edge-3,96,6,864,paper)+
      rect(edge-38,493,76,80,ink)+rect(edge-3,499,6,68,cyan)+
      stroke('M'+(edge-14)+' 523l-10 10 10 10m28 0 10-10-10-10',paper,4));
    const word=after>.45?'新截图':'原来的错笔';
    const banner=fade(spanIn(t,start+.52,.43),rect(0,827,1920,133,deep)+text(75,914,47,word,paper)+
      fade(1-doneMark,number(431,916,45,'12  ×  mousemove',cyan)+
        Array.from({length:12},(_,i)=>rect(1084+61*i,873,49,43,after>i/12?cyan:red)).join(''))+
      fade(doneMark,stroke('M590 896l18 19 36-48',cyan,9)+text(673,911,44,'机翼已上色',paper))+
      fade(spanIn(t,clear-.21),stroke('M1256 896l18 19 36-48',cyan,9)+text(1337,911,44,'塔台旁干净了',paper)));
    const pull=span(t,old-.68,old+.32);
    const current=place(rig(f,desk,pull),img);
    return current+show+fade(1-pull,banner);
  }
  layer(world,s,t=>{
    if(t<old+.32)return state(field(compare(t)),t<send?'12 次':'新截图',t<send?'每次拖动':'核对结果');
    const next=spanIn(t,now-.2,.51),flow=span(t,now+.02,doIt+.08);
    const end=span(t,doIt+.46,s.end);
    const action=CU.swap(next,text(83,617,56,'告诉你点哪儿',paper,720),text(83,617,56,'程序替你动手',paper,720));
    const tip=fly([731,340],[590,251],flow,-16);
    const you=interval(t,old+1.05,now-.26,.36);
    const human=fly([498,288],B.undo.undoAt,span(t,old+.83,now-.71),-36);
    const response=Studio.shade(800,500,560,405,222,76,you*.78)+
      fade(you,CU.undoBox()+CU.cursor(human,.69))+fade(next,agent(tip,.86));
    const before=field(surface(desk,done(),response,next*(1-end),0,t)+
      fade(spanIn(t,old+.22),model(193,366,106,.42,next*2+3*flow)+
         guide([319,365],[516,365],span(t,old+.45,now-.4),cyan,4)+
         fade(spanIn(t,old+1.33),group(546,358,1,CU.swap(next,CU.cursor([0,0],1.14),agent([0,0],1.35))))+action));
    const endShot=field(frameToDesk(1-end,desk,done()));
    return state(end>0?endShot:before,'Computer Use','');
  });
  sound('whoosh',start,.39);sound('tick',start+1.26,.43,-.3);sound('pop',ask-.22,.47,-.3);
  sound('blip',send-.2,.49);sound('tick',send+1.33,.42);sound('chime',check,.59,.36);
  sound('pop',clear,.5,-.39);sound('whoosh',old-.44,.43);sound('tick',old+.62,.41);
  sound('blip',old+1.55,.4);sound('tick',now,.51);sound('chime',doIt+.21,.65,.32);
});

// 机翼上色完成，画板边界退出，同一枚镜头继续向前。左侧留给署名，右侧保持机坪的空间参照。
scene('outro',({root,s})=>{
  const {ink,red,mist,paper,deep,cyan,fade,span,spanIn,group,rect,layer,state,sound,flypast,crop}=CU;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const c=PROJECT.credits;
  const rows=[['策划',c.planner],...[...c.models,...c.services].map(m=>[m.roles.join(' · '),m.name]),
    ['开源视频 · '+PROJECT.license,c.repository]];
  layer(world,s,t=>{
    const u=t-s.start,k=span(u,0,1.27),fly=clamp((u-3.16)*30/95);
    const screen=crop(0,96,1920,864,flypast(fly),1920,864,-480-480*k,18);
    const bars=rows.map((_,i)=>rect(75,151+i*189,805*spanIn(u,.42+i*1.06,.58),i===rows.length-1?6:3,i===rows.length-1?red:mist)).join('');
    return state(screen+rect(0,96,960*k,864,deep)+bars,'起飞','画板');
  });
  for(const [i,[role,name]] of rows.entries()){
    const y=151+189*i,at=s.start+1.06+i*1.09;
    for(const [line,str,z,color] of [[0,role,32,mist],[1,name,i===rows.length-1?38:49,paper]]){
      const el=h('div','credit',world);el.textContent=str;
      css(el,{fontSize:z+'px',fontWeight:line?730:560,color});px(el,76,y+(line?80:22));
      show(el,at+.14*line,{x:16,y:0,d:.38});
    }
    sound('tick',at,.42,-.41);
  }
  sound('chime',s.start+5.24,.54,.36);
});
