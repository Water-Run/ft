// 点错位置，截图或操作结果返回。后半沿用同一张画和同一行按钮。
scene('shift',({root,s})=>{
  const {G,ink,paper,mist,red,spanIn,interval,span,lerpPt,cursor,marker,
    rect,fade,fmt,pos,board,gallery,column,label,corners,state,layer,sound,detail,ticket,slideIn}=CU;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const galleryIn=Q(T('c1')), picture=Q(T('c2')), added=Q(T('c3','两行')),
    click=Q(T('c4','点中')), again=Q(T('c5')), lower=Q(T('c5','下移')-0.3), select=Q(T('c6'));
  const a=pos(G.miss), b=pos(G.retry);
  const flash=(t,k,top)=>fade(interval(t,k,k+1.2,0.25),rect(0,top+440*span(t,k,k+1.28),480,4,red));
  layer(world,s,t=>{
    const reveal=span(t,galleryIn,galleryIn+1.1);
    const move=span(t,added-0.25,added+0.72);
    const p=lerpPt([232,371],a,span(t,picture,picture+1.96));
    const q=lerpPt(p,b,span(t,lower,select-0.26));
    const hit=spanIn(t,select+0.08);
    const press=interval(t,click-0.15,click+0.1,0.12)+interval(t,select-0.15,select+0.1,0.12);
    const fixed=spanIn(t,again,0.52);
    const old=spanIn(t,click-0.12);
    const stay=interval(t,picture+1.5,added+0.1);
    const first=fade(stay,corners(510,188,260,104,1,red))+
      fade(interval(t,picture,picture+2.1),cursor(p,0.58))+
      flash(t,picture,0)+flash(t,again-0.4,0)+fade(fixed,corners(510,188,260,104,1,red));
    const executing=interval(t,added-0.22,click+0.22)+interval(t,lower-0.22,select+0.21);
    const second=fade(old*(1-fixed),corners(510,188,260,104,1,red))+
      CU.clickAt(t,click,a)+CU.clickAt(t,select,b)+fade(executing,CU.agent(q,.61,press,-45*(1-span(t,lower,select))))+
      fade(hit,corners(510,288,260,104,1,red));
    const inspection=span(t,picture+1.65,picture+2.23);
    const lowered=span(t,lower-0.48,lower+0.22);
    const zoomIn=span(t,added+0.60,added+1.27);
    const l=detail(gallery(fixed,0,first),1+0.64*inspection*(1-fixed),a,450);
    const result=span(t,select+1.47,select+2.03);
    const r=detail(gallery(move,hit,second),1+0.86*zoomIn*(1-lowered)+result*0.87,[640,290],450)+CU.control(t,executing,450);
    const oldTitle=fade(1-fixed,column(0,'模型收到的截图',l,
      slideIn(ticket('截图尺寸',G.width+' × '+G.height),spanIn(t,picture),-260)));
    const oldResult=fade(fixed,column(0,'点击旧位置',l,label('浏览器落点',fmt(a))));
    const freshTitle=fade(1-fixed,column(1,'当前网页',r,
      slideIn(ticket('点击坐标',fmt(a),mist),interval(t,added-0.44,click-0.8),-260)+
      slideIn(ticket('命中','说明文字'),spanIn(t,click+0.38),-240)));
    const marked=span(t,select-0.1,select+0.23);
    const retry=fade(fixed,column(1,'对照新截图再点',r,
      fade(1-marked,label('浏览器落点',fmt(q.map(Math.round))))+
      slideIn(ticket('浏览器落点',fmt(b),mist),marked,-180)));
    const moving=t<click || (t>=again && t<select);
    const readout=t<picture?[G.width,G.height]:q;
    return state(fade(reveal,oldTitle+oldResult)+fade(0.42+0.58*reveal,freshTitle+retry),
      t<picture?readout.join(' × '):readout,t<picture?'截图尺寸':moving?'指针位置':'点击位置');
  });
  sound('pop',galleryIn+0.5);sound('blip',picture);sound('tick',picture+1.75,0.45,-0.45);
  sound('pop',added,0.65,0.42);sound('tick',added+0.7,0.5,0.4);sound('error',click,0.55,0.4);
  sound('blip',again);sound('tick',lower+0.55,0.64,0.35);sound('chime',select+0.28,0.7,0.33);
});

scene('close',({root,s})=>{
  const {G,ink,paper,red,sea,mist,text,number,group,rect,dot,heart,stroke,arrowHead,fmt,pos,
    span,spanIn,interval,fade,lerpPt,cursor,corners,gallery,column,label,layer,state,sound}=CU;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const again=Q(T('d1')),off=Q(T('d2')),loop=Q(T('d3')-0.1),go=Q(T('d3','程序')),
    pause=Q(T('d4')),look=Q(T('d5')),stop=Q(Tend('d5')-0.5);
  const {detail,ticket,slideIn}=CU;
  layer(world,s,t=>{
    const a=pos(G.retry),clicked=spanIn(t,off,0.29);
    const u=span(t,again-0.1,off-0.18);
    const p=lerpPt([758,418],a,u);
    const press=interval(t,off-0.18,off+0.13,0.12);
    const comp=column(0,'点一次',gallery(1,1,corners(510,288,260,104,1,red)),
      text(0,875,42,'达到目标',mist)+text(565,876,47,G.retry.label))+
      column(1,'原地再点',detail(gallery(1,1-clicked,
        CU.clickAt(t,off,a)+fade(interval(t,again-0.1,off+0.22),CU.agent(p,0.72,press))+
        fade(clicked,corners(510,288,260,104,1,red))),1+clicked*0.89,[a[0],290],450)+CU.control(t,interval(t,again-.15,off+.28),450),
        fade(clicked,text(0,875,42,'退回原状',mist)+text(609,876,47,G.undo.label)));
    const pass=span(t,loop+0.25,go+0.2),returning=span(t,pause,look+0.36);
    const screen=span(t,go+0.08,go+1.04);
    const end=span(t,stop-0.2,stop+0.5);
    const tag=lerpPt([181,324],a,pass);
    const inFocus=span(t,look-0.45,look+0.12);
    const scan=span(t,pause-0.42,pause+0.26);
    const trace=column(0,'模型',detail(gallery(1,returning,
        fade(1-screen,cursor(tag,0.6))+fade(returning,corners(510,288,260,104,1,red))),1+0.65*inFocus,[a[0],308],450),
        fade(1-scan,ticket('任务','收藏《起飞》'))+
        slideIn(ticket('核对目标','已收藏',mist),inFocus,-270))+
      column(1,'执行程序',detail(gallery(1,screen,
        CU.clickAt(t,go,a)+fade(interval(t,go-0.35,go+0.32),CU.agent(a,0.67,screen))),1+0.66*screen,[a[0],308],450)+
        CU.control(t,interval(t,go-.4,go+.64),450),
        fade(1-end,text(0,878,38,'结果',mist)+fade(screen,text(120,878,44,'已收藏')))+
        slideIn(ticket('已收藏','停止点击',mist),end,-195));
    const forward=fade(interval(t,loop+0.28,pause-0.24),group(409+246*pass,126,1,
      text(0,65,37,'点击',paper)+stroke('M104 50h106',mist,5)+arrowHead(210,50,0,mist)));
    const backward=fade(interval(t,pause,stop),group(616-238*returning,126,1,
      stroke('M0 50h106',mist,5)+arrowHead(0,50,180,mist)+text(136,65,37,'新截图',paper)));
    const k=span(t,loop,loop+0.45);
    const reply=fade(interval(t,pause-0.32,look-0.48,0.26),group(996-916*returning,280,1.055,
      gallery(1,1,corners(510,288,260,104,1,red))));
    return state(CU.replaceFrame(comp,trace+forward+backward+reply,k),a,'按钮坐标');
  });
  sound('tick',again);sound('error',off+0.2,0.5,0.38);sound('pop',loop+0.25);
  sound('blip',go,0.6,0.34);sound('tick',go+0.83,0.6,0.35);
  sound('whoosh',pause,0.46,-0.28);sound('blip',look,0.46,-0.3);sound('chime',stop,0.56,0.24);
});

// 只有这场名单用 HTML 排字，让验收工具直接核对每条署名。
scene('outro',({root,s})=>{
  const {B,red,ink,mist,paper,correct,span,spanIn,text,number,paint,cursor,trail,group,
    rect,stroke,layer,state,sound,pos}=CU;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const c=PROJECT.credits;
  const rows=[['策划',c.planner],...[...c.models,...c.services].map(m=>[m.roles.join(' · '),m.name]),
    ['开源视频 · '+PROJECT.license,c.repository]];
  layer(world,s,t=>{
    const u=t-s.start;
    const n=B.moveCount*span(u,0.28,4.6),p=trail(correct,n);
    const a=span(u,4.55,5.14);
    const bars=rows.map((_,i)=>rect(969,142+i*186,868*spanIn(u,0.29+i*0.91,0.69),i===rows.length-1?6:3,i===rows.length-1?red:mist)).join('');
    const pen=group(0,0,1,CU.agent(p.tip,.79),1-span(u,4.22,4.6));
    const art=CU.detail(paint(correct,n,a)+pen,1.52-0.52*span(u,4.62,5.67),[235,190],450,480);
    return state(group(84,136,1.76,art+CU.control(t,CU.interval(u,.15,4.72,.4),450,480))+bars,
      pos(correct[p.i]),'浏览器落点');
  });
  for(const [i,[role,name]] of rows.entries()){
    const y=142+186*i,at=s.start+0.32+i*0.91;
    for(const [line,str,z,color] of [[0,role,34,mist],[1,name,i===rows.length-1?39:49,paper]]){
      const el=h('div','credit',world);el.textContent=str;
      css(el,{fontSize:z+'px',fontWeight:line?730:560,color});
      px(el,969,y+(line?80:22));
      show(el,at+0.13*line,{x:16,y:0,d:0.38});
    }
    sound('tick',at,0.41,0.4);
  }
  sound('chime',s.start+4.6,0.56,-0.34);
});
