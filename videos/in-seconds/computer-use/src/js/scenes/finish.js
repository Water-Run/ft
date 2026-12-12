// 收尾只核对开头两处。把同一笔的动作次数和不同的结果并排留下。
scene('close',({root,s})=>{
  const {B,correct,wrong,ink,sea,paper,mist,red,rect,text,txt,group,number,stroke,corners,arrowHead,fade,
    span,spanIn,interval,layer,state,board,paint,ticket,wingBox,detail,sound,label,column,bridge}=CU;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const start=Q(T('d1')),ask=Q(T('d2')),send=Q(T('d3')),check=Q(T('d4')),
    clean=Q(T('d4','塔台旁')),old=Q(T('d5')),now=Q(T('d6')),operate=Q(T('d6','程序'));
  function answer(t){
    const switchAt=spanIn(t,now,.5);
    const before=spanIn(t,old+.2,.46),after=spanIn(t,operate,.56);
    const hero=detail(paint(correct),1.23-.23*span(t,old+.3,s.end-.23),[242,158],450,480);
    const rule=rect(986,173,837,4,mist)+rect(986,521,837,4,mist);
    const line=(top,who,where,how,color,k)=>{
      const p=span(k,.15,.83);
      return fade(k,text(985,top+85,46,how,mist,550)+
        text(985,top+239,78,who,paper,730)+stroke('M1280 '+(top+210)+'h'+204*p,color,7)+
        fade(p,arrowHead(1486,top+210,0,color)+text(1543,top+239,78,where,color,720)));
    };
    const one=line(173,'AI','你','告诉你点哪里',paper,before);
    const two=line(521,'模型','程序','发出操作指令',mist,switchAt*.32+.68*after);
    const run=span(t,operate+.18,s.end-.46);
    return group(80,126,1.765,hero)+rule+one+two+rect(986,885,837*run,6,red);
  }
  layer(world,s,t=>{
    const sent=spanIn(t,send-.08,.52),k=span(t,send+.14,check-.42);
    const reveal=spanIn(t,check-.32,.46);
    const inspect=spanIn(t,clean-.24,.57);
    const art=[wrong,correct].map((rows,j)=>{
      const hot=span(t,start+.05,ask-.37);
      const marked=fade(hot*(1-sent),wingBox(rows,hot,j?ink:red));
      const highlighted=fade(j?reveal:inspect,wingBox(rows,1,j?ink:sea));
      const scan=fade(interval(t,send,check-.58,.23),rect(0,448*k,480,3.5,mist));
      const drawn=paint(t>=send&&j===0?correct:rows)+marked+highlighted+scan;
      const z=1+.32*span(t,ask-.33,ask+.47)+.37*span(t,check-.51,check+.49);
      const w=480/z,h=300/z;
      const photo=CU.crop(0,0,800,500,drawn,w,h,j?Math.max(0,193-w/2):0,j?Math.max(0,142-h/2):0);
      const total=label('按住左键移动',B.moveCount+' 次');
      const item=j?'机翼接上机身':'塔台旁已清空';
      const foot=fade(1-sent,total)+fade(j?reveal:inspect,ticket('新截图',item,j?mist:paper));
      return column(j,t<send?(j?'这一次':'开头那一笔'):(j?'检查机翼':'检查塔台'),photo,foot);
    }).join('');
    const flow=fade(interval(t,send+.16,check-.73),bridge(k,true));
    const result=CU.replaceFrame(art+flow,answer(t),spanIn(t,old-.36,.43));
    return state(result,t<send?'12 次':t<old?'新截图':'Computer Use',t<send?'每笔移动':t<old?'核对结果':'');
  });
  sound('tick',start+.43,.48,-.32);sound('pop',start+1.37,.47,.3);
  sound('blip',ask,.48);sound('whoosh',send-.16,.43,-.29);sound('tick',send+1.42,.42,-.38);
  sound('chime',check,.55,.34);sound('pop',clean,.44,-.33);
  sound('whoosh',old-.33,.54);sound('tick',old+.54,.41);sound('blip',old+1.73,.41);
  sound('tick',now,.4);sound('chime',operate+.14,.61,.35);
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
    const pull=span(u,0,5.53);
    // 片尾留完整的无字成画，不再让程序重新画一笔。
    const art=CU.detail(paint(correct),1.76-.76*pull,[264,139],450,480);
    const bars=rows.map((_,i)=>rect(969,142+i*186,868*spanIn(u,.29+i*.91,.69),
      i===rows.length-1?6:3,i===rows.length-1?red:mist)).join('');
    return state(group(84,136,1.76,art)+bars,'起飞','画板');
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
