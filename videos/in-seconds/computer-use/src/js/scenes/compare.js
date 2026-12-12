// 同一块画板，同一笔错画。左栏是模型看到的截图，只有右栏接收输入。
scene('open',({root,s})=>{
  const {B,wrong,ink,red,sea,mist,paper,txt,text,rect,fade,group,number,span,spanIn,interval,
    column,paint,board,layer,state,control,agent,undoBox,sound,fly,wingBox,ticket,label,detail}=CU;
  const world=h('div','world',root);
  makeCamera(world,1920,VH);
  const depart=Q(T('o2')),tower=Q(T('o2','机翼')),ask=Q(T('o3')),
    answer=Q(T('o3','右下角')),auto=Q(T('o4')),question=Q(T('o5'));
  function title(t){
    const read=spanIn(t,.12,.65),low=spanIn(t,.55,.57);
    const inked=span(t,depart-.32,tower);
    const view=paint(wrong,B.moveCount*inked,spanIn(t,tower-.15,.18))+
      fade(spanIn(t,tower,.28),wingBox(wrong,spanIn(t,tower,.48)));
    const zoom=1+.53*span(t,tower,tower+1.35);
    const photo=group(80,126,1.765,detail(view,zoom,[158,111],450,480));
    const badge=rect(999,127,292,71,mist)+txt(1022,177,41,'120 秒速通',ink,760);
    return photo+fade(read,badge)+
      group(42*(1-read),0,1,text(989,351,113,'Computer Use',paper,800),read)+
      fade(low,text(998,449,68,'是怎么控制你的电脑的？',mist,680))+
      rect(999,511,830*span(t,.9,2.12),5,red)+
      fade(spanIn(t,depart-.98,.48),group(998,567,1.73,CU.plate('apron-front')));
  }
  layer(world,s,t=>{
    if(t<ask-.3)return state(title(t),'737','起飞');
    const k=spanIn(t,ask-.3,.4),p=B.undo.undoAt;
    const framing=span(t,ask+.36,answer+.3)*(1-spanIn(t,auto-.4,.65));
    const hint=spanIn(t,answer-.38,.45);
    const seen=detail(board(paint(wrong),fade(hint,undoBox())),1+.53*framing,p);
    const progress=span(t,auto+.4,question+.24);
    const active=spanIn(t,auto+.2,.48)*(1-spanIn(t,question+3.27,.42));
    const pointer=fly([121,245],p,progress,-84);
    const right=board(paint(wrong),fade(active,agent(pointer,1,0,-7*(1-progress))))+control(t,active);
    const askWho=spanIn(t,question+3.03,.53);
    const user=spanIn(t,question+.5,.59),ready=spanIn(t,auto+1.7,.49);
    const art=column(0,'把截图发给 AI',seen,fade(hint,ticket(user>.5?'你来操作':'AI 的建议','点右下角的撤销'))+
        rect(0,927,844*user,9,red))+
      column(1,'用上 Computer Use',right,fade(spanIn(t,auto),CU.swap(ready,label('鼠标','移向撤销'),
        CU.swap(askWho,ticket('鼠标','对准按钮',mist),ticket('同一张截图','谁来点？',mist)))),.48+.52*spanIn(t,auto-.35));
    return state(CU.replaceFrame(title(t),art,k),p,'截图中的撤销');
  });
  sound('thud',.25,.57);sound('tick',2.1,.44);sound('pop',depart,.42,-.3);
  sound('error',tower,.51,-.3);sound('whoosh',ask-.31,.45);sound('tick',ask+1.4,.44);
  sound('blip',answer,.65,-.35);sound('pop',auto+.28,.54,.32);
  sound('tick',auto+1.85,.41,.24);sound('blip',question,.5);sound('tick',question+3.13,.41);
});

scene('undo',({root,s})=>{
  const {B,correct,wrong,ink,red,mist,paper,sea,txt,text,rect,fade,group,number,span,spanIn,interval,
    column,paint,board,layer,state,control,agent,undoBox,bridge,clickAt,sound,fly,ticket,label,detail,
    fmt,marker,stroke,arrowHead,wingBox,slideIn}=CU;
  const world=h('div','world',root);
  makeCamera(world,1920,VH);
  const start=Q(T('u1')),task=Q(T('u2')),send=Q(T('u3')),find=Q(T('u4')),
    call=Q(T('u4','发回')),xy=Q(T('u5')),map=Q(T('u6')),run=Q(T('u7')),
    down=Q(T('u7','按下')),up=Q(T('u7','松开')),received=Q(T('u8')),check=Q(T('u8','撤掉'));
  const p=B.undo.undoAt,q=B.undo.point;
  function instruction(t){
    const convert=spanIn(t,map,.54);
    const pressed=spanIn(t,down-.12,.18),lift=spanIn(t,up-.05,.19);
    const done=spanIn(t,received,.3);
    const progress=span(t,call+.24,run-.18);
    let body=rect(0,0,800,500,paper)+txt(52,91,42,'点击',sea,740)+number(743,96,58,'click',ink,true)+
      rect(52,135,690,3,sea)+rect(52,133,690*progress,7,red);
    for(let i=0;i<2;i++){
      const v=spanIn(t,xy-.54+i*1.54,.45),a=53+i*358;
      body+=fade(v,rect(a-9,181,337,261,mist)+txt(a+18,262,43,i?'向下':'向右',sea,650)+number(a+18,404,101,String(p[i]),ink));
    }
    const browser=rect(0,0,800,500,paper)+txt(50,87,42,'截图坐标',sea)+number(749,90,54,fmt(p),ink,true)+
      rect(49,136,699,3,sea)+txt(52,227,42,'网页坐标',sea)+number(751,233,54,fmt(q),ink,true)+
      rect(0,304,800,196,sea)+fade(spanIn(t,map+.9),number(45,421,44,'page.mouse.click'+fmt(q)));
    const names=['按下','松开','点击'],signals=['mousedown','mouseup','click'];
    let feed=rect(0,0,800,500,paper);
    for(let i=0;i<3;i++){
      const y=23+i*155,lit=[pressed,lift,done][i];
      feed+=rect(23,y,754,143,i===2?red:sea,.07+lit*.93)+
        txt(54,y+91,42,names[i],lit>.45?paper:ink)+number(732,y+94,46,signals[i],lit>.45?paper:sea,true);
    }
    const event=spanIn(t,run+1.11,.42);
    return column(0,t<map?'模型的指令':'程序执行点击',
      CU.replaceFrame(CU.replaceFrame(body,browser,convert),feed,event),
      CU.swap(event,label('目标','撤销'),label('浏览器',fmt(q))));
  }
  layer(world,s,t=>{
    const active=interval(t,run-.35,received+.7,.38),press=interval(t,down-.06,up-.04,.11);
    const take=spanIn(t,send-.28,.52),read=span(t,send-.28,find-.68);
    const arrive=span(t,run+.04,down-.31),where=fly([286,171],p,arrive,-49);
    const highlight=spanIn(t,find,.5);
    const pic=board(paint(wrong),fade(highlight,undoBox()+marker(...p,7)));
    const transfer=spanIn(t,task-.18,.46);
    const appear=span(t,start+.18,task-.35);
    const taskText=rect(0,0,800,500,sea)+
      CU.swap(transfer,text(52,110,51,'发出指令',paper,680)+
        stroke('M54 198h'+669*appear,mist,6)+arrowHead(54+669*appear,198,0,mist)+
        fade(appear,text(52,362,66,'交给程序执行',paper,720)),
        text(52,94,39,'你的要求',mist)+rect(52,137,696,4,mist)+
        text(50,296,64,'帮我把机翼画回去。',paper,720));
    const ask=column(0,'AI 模型',CU.swap(take,taskText,fade(.42+.58*read,detail(pic,1+.53*span(t,find-.51,call),p))),
      fade(take,label('要求','把机翼画回去')));
    const t0=spanIn(t,call-.17,.36),t1=spanIn(t,check+.08,.53);
    const compare=span(t,check+1.0,check+1.75);
    const beside=content=>detail(content,1+.7*compare,[188,135]);
    const stage=CU.swap(t1,CU.swap(t0,ask,instruction(t)),
      column(0,'撤销前',beside(board(paint(wrong)+wingBox(wrong))),label('上一次截图','机翼在塔台旁')));
    const executed=t>=up, isRestored=spanIn(t,check-.1,.52);
    const pen=fade(active,agent(where,.9,press,-8*(1-arrive)));
    const taken=interval(t,send-.17,send+.61,.32);
    const windowArt=board(executed?paint(correct,0):paint(wrong),
      fade(taken,CU.corners(14,14,772,472,1.4,red))+clickAt(t,down,p)+pen,press)+control(t,active);
    const right=column(1, t1>.5?'撤销后':'浏览器里的画板',beside(windowArt),
      fade(1-span(isRestored,0,.45),label('执行程序',t<run?'等待指令':'模拟点击'))+
      slideIn(ticket('画板','已撤销',mist),span(isRestored,.45,1),-90));
    const flow=fade(interval(t,send-.08,find-.44),bridge(read,true))+
      fade(interval(t,call+.18,xy+.2),bridge(span(t,call+.25,xy)));
    const focus=span(t,check+.19,s.end-.19);
    const mark=fade(t1,group(996,280,CU.zoom,beside(group(CU.dx,CU.dy,1,wingBox(wrong,focus,sea)))));
    return state(stage+right+flow+mark,t<map?p:q,t<map?'截图坐标':'网页目标');
  });
  sound('pop',start+1.09,.53);sound('tick',task,.4);sound('blip',task+1.08,.5);
  sound('whoosh',send-.24,.42,-.33);sound('tick',send+.62,.46);sound('pop',find,.5,-.3);
  sound('blip',call,.56);sound('tick',xy-.34,.49);sound('tick',xy+1.14,.46);sound('pop',map,.49);
  sound('tick',map+1.14,.45);sound('blip',run,.5,.29);sound('tick',run+1.17,.37);
  sound('key',down,.89,.35);sound('key',up,.8,.35);sound('pop',received,.47,-.17);
  sound('chime',check,.6,.31);sound('tick',check+1.51,.38);
});

// 左上角统一作为原点。同一个数值放进不同尺寸的窗口，落点就不同。
scene('scale',({root,s})=>{
  const {B,W,H,x,y,u,v,correct,wrong,ink,red,sea,mist,paper,span,spanIn,interval,board,paint,
    detail,marker,control,agent,group,fly,label,ticket,column,rect,number,text,txt,fmt,layer,
    sound,corners,state,stroke,dash,fade,bridge,blend}=CU;
  const world=h('div','world',root);
  makeCamera(world,1920,VH);
  const send=Q(T('a1')),find=Q(T('a1','起笔')),ruler=Q(T('a2')),
    right=Q(T('a2','往右')),down=Q(T('a2','往下')),rootAt=Q(T('a3')),
    test=Q(T('a4')),tower=Q(T('a5')),half=Q(T('a6')),fix=Q(T('a7')),double=Q(T('a7','乘'));
  const a=[x,y],b=[u,v],miss=[x/2,y/2],clean=()=>paint(correct,0);
  function boardAt(t){
    const scale=spanIn(t,half+.34,1.44)*(1-spanIn(t,fix+.65,.72));
    const shrink=1-.5*scale;
    const hor=span(t,right-.32,down-.34),ver=span(t,down-.14,rootAt+.1);
    const px=x*hor,py=y*ver;
    const box=spanIn(t,find-1.52,.72)*(1-spanIn(t,ruler+.32));
    const focus=span(t,rootAt,rootAt+.85)*(1-spanIn(t,test-.52));
    const dims=spanIn(t,ruler+.28,.36);
    const overlay=fade(box,corners(106,137,241,93,.94,red))+
      fade(dims,stroke('M0 5H'+px,red,6)+dash('M'+px+' 5V'+(py+5),ink,3)+
        marker(px,Math.max(5,py),8))+
      fade(focus,group(CU.dx,CU.dy,1,dash(CU.line(correct.map(CU.home)),ink,2.3)));
    const art=detail(board(clean(),overlay),1+.68*focus,[273,190]);
    const base=rect(0,0,W,H,sea)+fade(scale,stroke('M0 2H798V498H2V2',mist,3)+
      text(542,406,44,'宽高减半',mist));
    return base+group(0,0,shrink,art);
  }
  function rulerArt(t){
    const a=spanIn(t,ruler-.24,.48),hor=span(t,right-.32,down-.34),ver=span(t,down-.14,rootAt+.1);
    const table=rect(0,0,W,H,paper)+txt(55,89,42,'从左上角量起',sea,680)+
      rect(55,130,683,3,sea)+rect(29,147,742,124,mist,spanIn(t,right-.24))+
      rect(29,298,742,124,mist,spanIn(t,down-.13))+rect(55,262,680*hor,9,red)+rect(55,410,680*ver,9,red)+
      txt(55,232,46,'向右',ink)+number(739,232,65,String(Math.round(x*hor))+' px',ink,true)+
      txt(55,383,46,'向下',ink)+number(739,383,65,String(Math.round(y*ver))+' px',ink,true);
    return CU.replaceFrame(board(clean()),table,a);
  }
  layer(world,s,t=>{
    const ready=span(t,send+.3,find-1.32);
    const testIn=spanIn(t,test-.32,.45),bad=span(t,test+.1,tower+.36);
    const thumb=spanIn(t,half+.2,.45);
    const fixIn=spanIn(t,fix,.49),hit=span(t,fix+.44,double+.31);
    const mark=spanIn(t,tower+.09,.45)*(1-spanIn(t,half));
    const zoom=span(t,tower+.1,tower+1.39)*(1-spanIn(t,half-.13,.57));
    const active=interval(t,test-.25,tower+.41,.34)+interval(t,fix+.13,double+.7,.32);
    const pen=fly(fly([468,330],miss,bad,-52),a,hit,-20);
    const worked=spanIn(t,double+.29,.33);
    const app=board(clean(),fade(mark,corners(44,64,132,59,.68,red))+
      fade(worked,marker(...a,10))+fade(active,agent(pen,.86,0,8*(bad-1))));
    const target=detail(app,1+.89*zoom,miss)+control(t,active);
    const view=CU.replaceFrame(rulerArt(t),target,testIn);
    const content=fade(1-ready,board(paint(wrong)))+fade(ready,boardAt(t));
    const correctHint=fade(worked,group(996,280,CU.zoom,corners(113,142,228,84,.75*worked,ink)));
    const hint=fade(interval(t,send,find-1.46,.32),bridge(ready,true));
    const overview=t<ruler?'浏览器里的画板':t<test?'起笔的位置':t<fix?'直接照抄坐标':'还原到网页坐标';
    const sizes=thumb*(1-fixIn);
    const leftFoot=CU.swap(sizes,label('截图坐标',fmt(a)),ticket('截图尺寸',B.screen.join(' × ')));
    const rightFoot=t<test?label('起笔处','机翼与机身相接'):
      CU.swap(fixIn,CU.swap(thumb,label('网页坐标',fmt(a)),ticket('网页尺寸',B.viewport.join(' × '),mist)),
        ticket('两轴都乘 2',fmt(b),mist));
    return state(column(0,'模型看到的截图',content,leftFoot)+column(1,overview,view,rightFoot)+
      hint+correctHint,t<fix?a:b,t<test?'截图坐标':'网页目标');
  });
  sound('blip',send+.34);sound('tick',send+1.15,.53);sound('pop',find-.69,.43,-.3);
  sound('tick',ruler+.25);sound('blip',right,.45);sound('tick',down,.52);sound('pop',rootAt,.52);
  sound('whoosh',test-.34,.48);sound('error',tower+.4,.56,.34);
  sound('tick',half+.27,.49,-.34);sound('pop',half+1.64,.47,-.3);
  sound('blip',fix,.55,.34);sound('chime',double+.32,.59,.33);
});
