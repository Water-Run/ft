scene('report', ({root,s})=>{
  const world=h('div','world',root);
  makeCamera(world);
  const {W,K,B,G,gray,blue,night,day,box,stroke,line,dot,fig,label,group,clip,join,svg,fade,paint,
    chart,table,download,mast,beat,q,ramp,at,R,C,days}=CD;
  const start=T('e5')-.21, module=T('e8')-.28, pair=T('e11')-.32;
  const top=R.peak,prev=top-1;
  for(const [id,w,fx] of [['e1','颜色','pop'],['e2','一个样','tick'],['e3','最高','blip'],['e4','周四','chime'],
    ['e6','明细表','pop'],['e7','21','tick'],['e7','36','tick'],['e7','相差','chime'],['e8','下载','pop'],
    ['e9','组件','chime'],['e10','代码','key'],['e12','延续性','blip'],['e13','深色','tick'],
    ['e14','趋势','pop'],['e14','数字','pop'],['e15','知道','chime']]) sfx(fx,T(id,w),{g:fx==='chime'?.49:.66});

  function peak(t) {
    const guide=beat(t,'e1',0,.7), width=q(t,'e1','位置',.73), size=q(t,'e1','字号',.58);
    const lift=q(t,'e2','产品',.88), leave=beat(t,'e3',0,.67);
    const pick=q(t,'e3','找',.85,-.2), mark=q(t,'e4','周四',.59,-.16);
    let g=mast(s,'界面示意');
    const highlight=size*(1-lift);
    g+=box(90,181,448*highlight,148,B)+fig(90+37*highlight,282,'用电周报',88,highlight>.87?W:K)+download(1575,194,.84,B);

    const outline=fade((1-lift)*width,join(8,i=>box(90+219*i,382,199,507,blue(20))));
    const y=453,h=360;
    g+=outline+box(90,372,1740,1,gray(30))+
      fig(90,421,'每日用电量（度）',36,gray(70));
    g+=chart(90,y,1740,h,day,{fs:38,focus:pick>0?top:-1,dim:.8*pick,pick:mark,grow:.44+.56*guide});
    const topY=y+h*(1-R.usage[top]/40), cx=960;
    g+=group(box(815,174,290,131,B)+fig(960,267,'?',89,W,300,'middle'),0,28*(1-lift),1,lift*(1-leave));
    g+=fade(pick,line(cx+56,topY-24,cx+56+473*pick,topY-24,B,4)+dot(cx+56,topY-24,8,B));
    g+=group(box(1500,topY-97,258,124,B)+fig(1629,topY-5,days[top],68,W,600,'middle'),24*(1-mark),0,1,mark);
    return g;
  }
  function difference(t) {
    const from=beat(t,'e5',.12,.67), to=q(t,'e5','比',.56);
    const expand=beat(t,'e6',.12,1.1), sub=q(t,'e6','查起来',.6);
    const one=q(t,'e7','21',.47,-.25),two=q(t,'e7','36',.47,-.22),ans=q(t,'e7','相差',.57,-.08);
    const w=632+138*expand;
    let g=mast(s,'明细表  /  示例数据');
    g+=fig(90,272,'用电周报',77,K)+table(90,336,w,547,day,{fs:38,select:to,last:from});
    const right=1050;
    const row=(i,y,p,amount)=>group(box(1445,y-97,352*amount,139,B)+fig(right,y,days[i],55,K)+
        fig(1750,y,R.usage[i]+' 度',77,amount>.5?W:K,400,'end'),0,50*(1-p),1,p);
    g+=row(prev,569,to,one)+row(top,391,from,two);
    g+=fade(sub,box(right,648,720*sub,22,K)+line(1350,541,1405,541,K,10));
    g+=group(fig(right,810,'相差',54,gray(70))+fig(1752,822,R.delta+' 度',124,B,300,'end'),0,36*(1-ans),1,ans);
    return g;
  }
  function components(t) {
    const show=q(t,'e8','同一张',.76,-.2), btn=q(t,'e8','同一个',.68,-.12);
    const def=beat(t,'e9',.43,.63), re=q(t,'e9','反复用',.72), parts=beat(t,'e9',.35,.5)*(1-ramp(t,pair-.33,.32));
    const reveal=beat(t,'e10',.07,.81);
    let g=mast(s,'Carbon 组件');
    g+=box(0,126,789,834,blue(70))+fig(90,271,'用电周报',68,W)+line(90,329,710,329,blue(30));
    g+=group(fig(90,546,'组件',135,W,300),0,44*(1-def),1,def);
    g+=group(box(0,709,789,251,K)+fig(90,806,'React',54,W)+fig(90,894,'Web Components',54,W),0,90*(1-reveal),1,reveal);
    const frame=(x,y,w,h,p)=>fade(p,stroke(x-18,y-18,w+36,h+36,B,3)+
      join(4,i=>box(x-26+(i%2)*(w+36),y-26+Math.floor(i/2)*(h+36),16,16,B)));
    g+=group(table(955,201,810,453,day,{fs:36})+frame(955,201,810,453,re),0,31*(1-show),1,.5+.5*show);
    g+=group(download(955,761,1.18,B)+frame(955,761,356,113,re),0,30*(1-btn),1,btn);
    const btnName=q(t,'e8','下载',.6,-.12);
    g+=group(box(1465,762,320,112,B)+fig(1625,835,'按钮',46,W,400,'middle'),40*(1-btnName),0,1,btnName);
    return svg(g)+label(90,605,'能反复使用的界面部件',49,W,400,parts,'data-gloss="组件"');
  }
  function together(t,th) {
    // 两种阅读顺序保持同一个表格、标题与按钮。用完整数据，避免只保留柱形缩略图。
    const early=beat(t,'e11',.12,1.24), swap=q(t,'e12','创造',.95,-.24);
    const common=q(t,'e12','延续性',.58), trace=q(t,'e13','标题',.64), stop=beat(t,'e14',0,.65);
    const left=q(t,'e14','趋势',.66,-.3), right=q(t,'e14','数字',.61,-.35);
    const focus=beat(t,'e15',.14,1), hold=beat(t,'e15',.58,.73);
    let g=mast(s,'两种排版  /  同一组数据',th);
    g+=line(960,178,960,178+721*early,th.border,2);
    for(let i=0;i<2;i++){
      const x=90+i*918, w=822, bar=i?right:left;
      const lit=trace*(1-stop);
      let body=box(x,189,345*lit,119,B)+
        fig(x+23*lit,275,'用电周报',58,lit>.1?W:th.ink)+download(x+w-216,212,.71,th.btn);
      body+=
        box(x,332,w*common,16,th.accent);
      const lineA=fig(x,437,'每日用电量（度）',34,th.sub)+chart(x,518,w,232,th,{fs:32,
        focus:focus>0?top:-1,dim:focus*.74,pick:focus});
      const lineB=table(x,390,w,420,th,{fs:34,select:focus,last:hold});
      body+=i===0?lineA:clip('old'+th.id,x,370,w,460*(1-swap),lineA)+clip('new'+th.id,x,370+460*(1-swap),w,460*swap,lineB);
      const note=i?'核对差值':'找出高峰';
      body+=group(box(x,845,w*bar,77,th.light?blue(10):gray(80))+fig(x+27,900,note,39,th.ink,600)+
        fade(hold,fig(x+w-35,899,i?'相差 '+R.delta+' 度':days[top]+'　'+R.usage[top]+' 度',40,th.ink,400,'end')),
        0,23*(1-bar),1,bar);
      g+=group(body,i?40*(1-early):0,0,1,i?early:1);
    }
    return g;
  }
  paint(world,s,t=>{
    if(t<start) return svg(peak(t));
    if(t<module) {
      const w=1920*ramp(t,start,.61);
      return svg((w<1920?peak(t):'')+clip('differenceIn',0,0,w,1080,difference(t)));
    }
    if(t<pair) {
      const w=1920*ramp(t,module,.65);
      return (w<1920?svg(difference(t)):'')+`<div class="frame" style="clip-path:inset(0 ${1920-w}px 0 0)">${components(t)}</div>`;
    }
    const p=ramp(t,pair,.7), dark=q(t,'e13','深色',.81,-.32);
    const surface=(dark<1?together(t,day):'')+(dark>0?clip('lastDark',0,0,1920*dark,1080,together(t,night)):'');
    const outro=ramp(t,s.end-.32,.8), rail=ramp(t,s.end-.08,1);
    return (p<1?components(t):'')+svg(clip('pair',0,0,1920*p,1080,surface)+box(0,0,1920*outro,1080,K)+box(0,0,560*rail,1080,blue(70)));
  });
});
