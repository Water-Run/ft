// B 方案。左右保留输入与执行结果。所有坐标以窗口左上角为原点。
scene('open',({root,s})=>{
  const {B,W,H,correct,wrong,dx,dy,x,y,u,v,home,paper,ink,mist,red,sea,txt,text,number,rect,dot,
    arrowHead,stroke,group,crop,line,fade,dash,span,spanIn,interval,lerpPt,trail,marker,aim,board,
    paint,column,label,cursor,corners,hull,state,layer,sound,pos,fmt,blend,detail,ticket,slideIn}=CU;
  const world=h('div','world',root);
  makeCamera(world,1920,VH);
  const hook=Q(T('o1','补')-0.35),title=Q(T('o2')-0.25),request=Q(T('o3')-0.1),
    drag=Q(T('o4')-0.25),execute=Q(T('o4','配套')),desktop=Q(T('o5')-0.4),
    browser=Q(T('o6')-0.35),focus=Q(Tend('o6'));
  const frame=(a,b)=>rect(a,b,844,36,sea)+[0,1,2].map(i=>dot(a+23+i*23,b+18,5,i===0?paper:mist)).join('');
  function first(t) {
    const p=B.moveCount*span(t,hook-0.5,hook+1.2),tip=trail(wrong,p).tip;
    const intro=spanIn(t,hook+1.36);
    return column(0,'起飞的 737',board(paint(correct,0,0),fade(spanIn(t,0.25),
      corners(x-201,y-25,217,64,1,ink))),text(0,898,42,'目标',mist)+text(140,898,48,'补上近侧机翼'))+
      column(1,'照着截图画',detail(board(paint(wrong,p,spanIn(t,hook+1.14)),
        fade(1-intro,CU.agent([dx+tip[0],dy+tip[1]],0.94,0.9))+
        fade(intro,corners(x/2-104,y/2-17,116,41,spanIn(t,hook+1.48)*0.61,red))),1+1.05*span(t,hook+1.0,hook+1.62),[185,124])+CU.control(t,1-intro),
        fade(intro,text(0,898,42,'实际',mist)+text(140,898,48,'塔台旁边')));
  }
  function card(t) {
    const a=spanIn(t,title,0.55),b=spanIn(t,title+0.31,0.55);
    const x0=90,y0=528,sx=853/480,sy=361/203;
    const anchor=[x0+home(correct[0])[0]*sx,y0+(home(correct[0])[1]-74)*sy];
    const p=lerpPt([258,740],anchor,span(t,title+0.38,request-0.22));
    return rect(0,0,1920,VH,ink)+group(80*(a-1),0,1,text(78,321,210,'Computer Use',paper,820),a)+
      fade(spanIn(t,title+0.86,0.42),text(89,452,80,'是怎么控制你的电脑的？',mist,760))+
      crop(x0,y0,853,361,paint(correct),480,203,0,74)+
      crop(977,y0,853,361,CU.plate('apron-front'),480,203,0,0)+
      dash(`M${p[0]} 528V889M90 ${p[1]}H943`,ink)+aim(...p,1.15)+CU.agent(p,1.36,0,95*span(t,title+.28,request-.58))+
      text(90,940,34,'737 正在起飞',mist,660)+text(977,940,34,'停机坪上的 747',mist,660)+
      group(0,40*(1-b),1,rect(1604,154,225,299,paper)+number(1624,276,101,String(TOTAL),ink)+
      txt(1642,351,59,'秒',ink,760)+txt(1642,421,59,'速通',ink,760),b);
  }
  function exchange(t){
    const send=span(t,request+0.22,drag-0.18),move=span(t,drag,execute+0.24);
    const start=span(t,execute,desktop-0.22);
    const plan=trail(correct,B.moveCount*move);
    const projected=dash(line(plan.vertices),ink,2.6)+marker(...plan.tip,6);
    const course=paint(correct,0,0)+fade(spanIn(t,drag),projected);
    const click=spanIn(t,execute,0.25);
    const tip=trail(correct,start*B.moveCount).tip;
    const launch=span(t,request+0.64,request+1.49);
    const inModel=group(0,0,1,rect(0,0,W,H,sea)+text(61,166,43,'任务',mist)+
      text(57,280,66,'给 737 补上机翼')+stroke('M61 354H723',mist,3));
    const task=fade(1-move,ticket('任务','给 737 补上机翼',mist));
    const picked=span(t,drag-0.22,drag+0.32);
    return column(0,'模型',fade(1-launch,inModel)+group(865*(1-launch),0,1,detail(board(course),1+0.61*picked,[270,250]),launch),task)+
      column(1,'执行程序',board(paint(correct,start*B.moveCount,0),
      fade(click,CU.agent([dx+tip[0],dy+tip[1]],0.94,click)))+CU.control(t,click),
      slideIn(ticket('收到指令','拖动鼠标'),span(t,execute+0.3,execute+0.83),-450))+
      fade(interval(t,request+0.18,drag-0.34),group(0,0,1,
        rect(947,285,26,512,ink)+pathDbl(969,518,-1)+dot(blend(994,926,send),518,11,red)))+
      fade(interval(t,drag,execute+0.18),pathDbl(949,518,1));
  }
  function pathDbl(x,y,dir){return stroke(`M${x-dir*18} ${y}h${48*dir}`,mist,5)+arrowHead(x+dir*30,y,dir<0?180:0,mist)}
  function surfaces(t) {
    const select=span(t,browser,browser+1.5);
    const tip=lerpPt([167,374],[x,y],span(t,browser+0.42,focus+0.35));
    const c=spanIn(t,focus,0.55);
    const local=lerpPt([110,296],[340,94],span(t,desktop+0.3,browser-0.2));
    const down=interval(t,desktop+1.8,desktop+2.55);
    const desk=rect(0,0,800,500,sea)+rect(0,453,800,47,ink)+
      [0,1,2].map((j)=>rect(300+j*70,466,20,20,j===0?red:mist)).join('')+
      group(43,34,0.87,paint(correct,0,0))+
      group(536,105-down*8,0.89,hull(0,0,1,down))+
      cursor(local,1.05,down);
    const deskCall=span(t,desktop+1.57,desktop+2.07);
    const focusApp=span(t,browser+1.65,browser+2.29);
    return column(0,'桌面程序',detail(desk,1+0.28*deskCall,[556,207]),
        slideIn(ticket('系统接口','SendInput'),deskCall,-240),1-0.44*span(t,browser-0.16,browser+0.22))+
      column(1,'网页画板',detail(board(paint(correct,0,0),
        fade(c,aim(x,y,0.8))+fade(spanIn(t,browser),CU.agent(tip,.94))),1+0.56*focusApp,[275,250])+
        CU.control(t,interval(t,browser,focus+1.74)),
        slideIn(ticket('浏览器接口','page.mouse',mist),span(t,focus+0.62,focus+1.15),-250))+
      fade(select,frame(996,251))+
      fade(c,corners(990,244,854,573,span(t,focus,focus+1.8),mist));
  }
  layer(world,s,t=>{
    const titleIn=spanIn(t,title,0.4),reqIn=spanIn(t,request),deskIn=spanIn(t,desktop);
    let art=first(t);
    if(titleIn>0)art=CU.replaceFrame(art,card(t),titleIn);
    if(reqIn>0)art=CU.replaceFrame(art,exchange(t),reqIn);
    if(deskIn>0)art=CU.replaceFrame(art,surfaces(t),deskIn);
    const marker=t<request?[x,y]:t<execute?B.drag[Math.round(4*span(t,drag,execute))]:t<desktop?
      B.points[Math.round(4*span(t,execute,desktop))]:[u,v];
    return state(art,marker,t<execute?'截图坐标':'浏览器目标');
  });
  sound('tick',s.start+0.5);sound('pop',hook+0.5,0.5,0.4);sound('error',hook+1.5,0.58,0.4);
  sound('thud',title);sound('tick',title+0.7);sound('blip',request);sound('pop',request+1.65,0.5,-0.38);
  sound('tick',drag,0.6,-0.35);sound('whoosh',execute-0.3);sound('blip',execute+0.5,0.5,0.4);
  sound('pop',desktop);sound('tick',desktop+1.75,0.64,-0.3);sound('pop',browser,0.65,0.45);
  sound('tick',browser+1.38,0.5,0.4);sound('blip',focus,0.56,0.45);
});

// 三个参照系的原点各画在所属的窗口里。左右窗口等比，不另改拖动数据。
scene('scale',({root,s})=>{
  const {B,W,H,dx,dy,x,y,u,v,local,correct,wrong,paper,red,mist,ink,sea,group,
    text,number,rect,marker,dash,stroke,aim,line,arrowHead,fade,spanIn,interval,span,crop,
    column,label,cursor,paint,trail,board,corners,fmt,layer,state,sound,pos,lerpPt,detail,slideIn,ticket}=CU;
  const world=h('div','world',root);
  makeCamera(world,1920,VH);
  const plan=Q(T('a1')),ruler=Q(T('a2')-0.3),down=Q(T('a2','往下')),
    point=Q(T('a3')-0.2),half=Q(T('a3','截图')),bad=Q(T('a4')-0.28),
    fix=Q(T('a5')-0.45),off=Q(T('a6')+0.15),calc=Q(T('a7')-0.3);
  const a=B.drag[0],b=B.points[0];
  function map(t) {
    const move=span(t,plan+0.38,ruler-0.44)*B.moveCount;
    const trace=trail(correct,move);
    const q=span(t,ruler+0.15,down-0.1),r=span(t,down,point);
    const h=span(t,half,half+0.5);
    const r0=spanIn(t,ruler-0.1);
    const p=[x*q,y*r];
    const pt=lerpPt([x,y],p,r0);
    const frame=group(0,0,1,board(paint(correct,0,0),fade(1-r0,
      group(dx,dy,1,dash(line(trace.vertices),ink,3)+cursor(trace.tip,0.82))))+
      fade(r0,dash(`M0 0H${p[0]}V${p[1]}`,paper,4)+
        dash(`M${p[0]} 28V${Math.max(28,p[1])}`,ink,3)+cursor(pt,0.75))+
      fade(spanIn(t,point-0.1),aim(x,y,0.76)));
    const right=group(996,280,1,rect(0,0,844,527,paper)+
      txtMap(t,move,q,r,h));
    const reveal=span(t,plan+1.3,plan+1.78);
    const intro=column(0,'画板截图',frame,slideIn(ticket('截图尺寸',B.screen.join(' × ')),reveal,-340));
    const rail=group(996,0,1,text(0,213,59,'模型给出的拖动路径',mist,745)+rect(0,247,844,4,mist)+
      fade(1-span(t,half-0.22,half),label('起点坐标',fmt(a)))+slideIn(ticket('浏览器尺寸',B.viewport.join(' × '),mist),h,-270));
    return state(intro+right+rail,t<ruler?B.drag[Math.floor(move/3)]:pt,'截图坐标');
  }
  function txtMap(t,move,q,r,h){
    const z=1.43;
    const scalePoint=e=>[174+(e.x-u)*z/2,258+(e.y-v)*z/2];
    const tip=trail(correct,move,scalePoint);
    const begun=spanIn(t,plan+0.18);
    const nodes=correct.filter((_,j)=>j%3===0).slice(0,4).map((e,j)=>{
      const [d,f]=scalePoint(e);return fade(span(move,j*3-0.5,j*3+0.3),marker(d+135,f,11));
    }).join('');
    let diagram=group(135,0,1,dash(line(correct.map(scalePoint)),sea,3)+
      fade(begun,stroke(line(tip.vertices),ink,8)))+nodes;
    const guide=spanIn(t,ruler-0.08,0.28);
    const horizontal=span(t,ruler+1.32,ruler+1.61),vertical=span(t,down-0.32,down-0.02);
    const coords=group(393,0,1,
      rect(-47,0,498,527,sea)+text(0,116,36,'从左上角量起',paper,640)+
      rect(-47,151,498,104,ink)+rect(-47,151,498*horizontal,104,mist)+
      text(0,224,40,'向右',horizontal<0.5?paper:ink)+
      number(365,229,62,String(Math.round(x*q)),horizontal<0.5?paper:ink,true)+
      rect(-47,268,498,104,ink)+rect(-47,268,498*vertical,104,mist)+
      text(0,342,40,'向下',vertical<0.5?paper:ink)+number(365,345,62,String(Math.round(y*r)),vertical<0.5?paper:ink,true)+
      text(0,462,33,'单位为像素',paper,550));
    const pathRows=B.drag.map((p,j)=>fade(span(move,j*3-1,j*3+0.15),
      number(415,91+j*94,47,fmt(p),ink))).join('');
    const halfMark=text(396,144,36,'截图的宽和高',sea)+text(381,289,82,'各缩一半',ink,800)+
      rect(396,348,350,16,sea)+rect(396,390,350*(1-0.5*span(t,half,half+1.32)),16,red);
    const lock=span(t,point-0.2,point+0.14);
    return diagram+fade(1-guide,pathRows)+fade(guide*(1-span(t,point-0.42,point-0.2)),coords)+
      slideIn(halfMark,h,48)+
      fade(lock*(1-span(t,half-0.21,half)),rect(346,0,498,527,ink)+text(387,140,43,'翼根',mist)+
        number(385,281,60,fmt(a),paper)+text(391,401,36,'截图坐标',paper));
  }
  function compare(t) {
    const animated=(rows,at) => {
      const p=span(t,at+0.18,at+1.72)*B.moveCount;
      const track=trail(rows,p);
      const tip=[track.tip[0]+dx,track.tip[1]+dy];
      const on=spanIn(t,at+1.64);
      const markerAt=lerpPt([x,y],tip,span(t,at-0.24,at+0.15));
      const enlarge=span(t,at+1.38,at+1.89);
      const active=interval(t,at-.12,at+1.9);
      return detail(board(paint(rows,p,on),fade(active,CU.agent(markerAt,0.89,1-on))+fade(on,aim(...tip,0.68))),
        1+0.67*enlarge,rows===wrong?[205,161]:[273,250])+CU.control(t,active);
    };
    return state(column(0,'直接使用缩小后的坐标',animated(wrong,bad),label('浏览器落点',fmt(a)))+
      column(1,'还原到浏览器坐标',animated(correct,fix),
        fade(1-spanIn(t,fix),ticket('两轴都要还原','× '+B.factor[0],mist))+
        fade(spanIn(t,fix),label('浏览器落点',fmt(b)))),t<fix?a:b,t<fix?'左侧起点':'右侧起点');
  }
  function origin(t) {
    const a=spanIn(t,off+0.35,1.18), m=spanIn(t,calc+0.28,0.65);
    const guide=lerpPt([0,0],[dx,dy],a);
    const left=board(paint(correct,0,0),
      dash(`M${guide[0]} ${y}H${x}V${guide[1]}`,ink,2.6)+
      stroke(`M0 0H${guide[0]}V${guide[1]}`,mist,4)+marker(...guide,9)+
      marker(x,y,8)+cursor([x,y],0.77));
    let sums='';
    const entries=[['浏览器的起点',b],['减去画布左上角',B.offset],['画布上的起点',local]];
    entries.forEach(([name,values],j)=>{
      const k=j===0?1:j===1?a:0;
      const base=60+170*j;
      sums+=fade(k,text(52,base,34,name,sea,600)+number(788,base+72,63,fmt(values),ink,true));
    });
    sums+=fade(a,rect(55,340,732,4,ink));
    const result=span(t,calc+0.55,calc+0.84);
    sums+=fade(result,rect(0,344,800,156,sea)+text(52,401,34,'画布上的起点',paper)+
      number(788,471,63,fmt(local),paper,true));
    const near=span(t,off+1.07,off+1.64);
    return state(column(0,'两个左上角',detail(left,1+1.04*near,[0,0]),slideIn(ticket('画布左上角',fmt(B.offset)),near,-200))+
      column(1,'从画布左上角量起',rect(0,0,800,500,paper)+sums,
        slideIn(ticket('画布坐标',fmt(local),mist),span(t,calc+2.52,calc+3.06),-270)),m>0.5?local:b,m>0.5?'画布':'浏览器');
  }
  layer(world,s,t=>{
    const change=t<bad?bad:off;
    if(t<change-0.36)return t<bad?map(t):compare(t);
    if(t>=off)return origin(t);
    const prev=t<bad?map(t):compare(t), next=t<bad?compare(t):origin(t);
    const n=span(t,change-0.36,change);
    return {...next,art:CU.replaceFrame(prev.art,next.art,n)};
  });
  sound('blip',plan+0.4);
  for(let i=1;i<=4;i++)sound('tick',plan+i*(ruler-plan)/4,0.44,0.38);
  sound('pop',ruler+0.5,0.62);sound('tick',down);sound('pop',point,0.55,-0.25);
  sound('blip',half);sound('whoosh',bad-0.45,0.4);sound('error',bad+1.8,0.5,-0.3);
  sound('tick',fix,0.6,0.38);sound('chime',fix+1.75,0.6,0.38);
  sound('pop',off,0.66);sound('tick',off+1.53);sound('blip',calc+0.38);sound('pop',calc+1.95);
});
