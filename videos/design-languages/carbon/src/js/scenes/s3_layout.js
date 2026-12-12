scene('layout', ({root,s})=>{
  const world=h('div','world',root);
  makeCamera(world);
  const {C,R,day,K,W,B,G,blue,gray,line,bracket,stroke,fig,label,group,box,svg,clip,join,fade,chart,table,
         q,ramp,beat,at,paint,mast,download}=CD;
  const small=C.grid.breakpoints[0], large=C.grid.breakpoints[2], groupA=R.cells.wide[0], groupB=R.cells.wide[1];
  const dx=105, w=dx*large.columns, scale=w/(large.width-2*C.grid.padding), mobile=small.width*scale;
  const divide=[T('c5','对半分',-.16),T('c5','再对半',-.16),T('c6')-.28,T('c6','16',-.02)];
  for(const [i,a] of divide.entries()) sfx('tick',a,{g:.9-.1*i});
  for(const [id,word,kind] of [['c1','手机','pop'],['c2','明细表','tick'],['c3','缩小','key'],['c4','拿开','blip'],
    ['c7','网格','pop'],['c8','图占','tick'],['c8','表占','tick'],['c9','小屏幕','blip'],
    ['c10','搬到','thud'],['c11','都放','chime']]) sfx(kind,T(id,word),{g:.57});

  // 从固定字号的宽屏原件出发。只有 c3 的反例整体缩放，之后单独变列宽。
  function wide(t) {
    const bars=beat(t,'c1',0,1.8), chartLit=q(t,'c2','左边'), tableLit=q(t,'c2','右边');
    const tight=q(t,'c3','一起',.86), back=beat(t,'c4',0,.76);
    const show=1-q(t,'c4','拿开',.78);
    const shrink=tight*(1-back), k=lerp(1,small.width/large.width,shrink);
    const a=group(chart(120,420,dx*groupA-32,366,day,{fs:32,grow:.3+.7*bars})+
      fig(120,354,'每日用电量（度）',38,gray(70))+
      box(120,879,(dx*groupA-32)*chartLit,22,B),0,(show-1)*180,1,show);
    const b=group(table(120+groupA*dx+18,307,groupB*dx-18,542,day,{fs:32})+
      box(120+groupA*dx+18,879,(groupB*dx-18)*tableLit,22,B),0,(1-show)*175,1,show);
    let body=group(fig(120,251,'用电周报',52,K)+download(1590,190,.68,B)+
      fade(q(t,'c1','手机',.67),box(1070,178,450,96,K)+fig(1295,244,large.width+' px',48,W,400,'middle',true)),0,0,1,show)+a+b;
    const left=120+shrink*48, top=160+shrink*185;
    const test=beat(t,'c3',.59,.65)*(1-back);
    return fade(shrink,stroke(113,255,mobile+58,570,K,9)+fig(120,218,small.width+' px',46,B,400,'start',true))+
      group(body,left-120*k,top-160*k,k)+
      group(fig(932,305,'周三用电量（度）',56,K)+fig(926,607,R.usage[2],296,K,300)+fig(943,730,'原大小',44,gray(70))+
        fig(1548,607,R.usage[2],296*small.width/large.width,B,300)+fig(1514,730,'整页缩小',44,gray(70))+
        line(932,657,1798,657,gray(30)),0,45*(1-test),1,test);
  }
  function columns(t) {
    const inset=beat(t,'c4',.68,.85), curtain=q(t,'c4','拿开',.55,.66);
    const steps=divide.map(x=>ramp(t,x,.62));
    const n=2**steps.filter(v=>v>.45).length, accent=beat(t,'c7',.08,1.2), spread=q(t,'c7','来自',1.2);
    const ga=q(t,'c8','左边',.94), gb=q(t,'c8','表占',.85,-.1);
    const reset=beat(t,'c8',0,.57);
    let g=box(120,381,w,422,blue(10));
    // 旧分界保留，新增分界从各列的中线往两端展开。
    for(const [level,p] of steps.entries()) {
      const count=2**level, pitch=w/count;
      if (p>0) g+=join(count,i=>{
        const x=120+(i+.5)*pitch, len=212*p;
        const cut=steps[level+1] || (level===3 ? accent : 0);
        return box(x-pitch/2+7,592-len,pitch/2-14,2*len,blue(30),1-cut)+
          line(x,592-len,x,592+len,W,14)+line(x,592-len,x,592+len,B,3);
      });
    }
    g+=fade(inset,bracket(120,337,1800,337,gray(70),12))+
      fig(120,269,n+' 栏',95,B,300);
    g+=fade(accent*(1-reset),join(16,i=>{
      const p=clamp((accent*1.5-.5*i/16)*1.2);
      return box(128+i*dx,803-422*p,dx-16,422*p,i%2?blue(20):blue(30));
    }));
    g+=box(120,846,1680*spread,25,B);
    g+=box(120,381,dx*groupA*ga-6,422,B)+box(120+dx*groupA+6,381,dx*groupB*gb-6,422,K);
    g+=fade(ga,fig(120+dx*groupA/2,624,'图　'+groupA+' 栏',76,W,400,'middle'))+
      fade(gb,fig(120+dx*(groupA+groupB/2),624,'表　'+groupB+' 栏',76,W,400,'middle'));
    g+=fade(reset,fig(1800,264,'宽屏  /  '+large.width+' px',44,gray(70),400,'end'));
    return fade(curtain,g);
  }
  function narrow(t) {
    const move=q(t,'c9','320 像素',.93,-.25), col=q(t,'c9','标准网格',.85);
    const put=beat(t,'c10',0,1.03), feet=q(t,'c10','表搬',.88);
    const draw=beat(t,'c11',0,1.04), full=beat(t,'c11',.57,.8);
    const phoneX=1140, phoneY=207, cell=mobile/small.columns;
    let g=fig(90,282,'小屏排版',75,K);
    g+=group(fig(90,476,small.width,163,B,300)+fig(395,476,'px',65,B,300)+
      line(90,538,894,538,gray(30)),0,45*(1-move),1,move);
    g+=fade(col,fig(90,655,'每排 '+small.columns+' 栏',64,K));
    g+=group(box(90,733,516,137,B)+fig(134,824,'保持字号',60,W)+
      fade(full,line(392,804,489,804,W,5)+line(489,804,470,785,W,5)+line(489,804,470,823,W,5)+
        box(627,733,407,137,K)+fig(830,819,'周三  '+R.usage[2]+' 度',51,W,400,'middle')),0,32*(1-draw),1,draw);
    // 手机与宽屏用同一像素换算，均不缩字。表按完整七行重排。
    let phone=box(0,0,mobile,694,W)+stroke(-28,-26,mobile+56,742,K,8);
    phone+=fig(0,56,'用电周报',52,K)+download(mobile-208,0,.68,B);
    phone+=fade(col*(1-feet),join(small.columns,i=>box(i*cell+5,96,cell-10,569,blue(10))+
      fig((i+.5)*cell,391,i+1,47,B,400,'middle')));
    phone+=box(0,90,mobile*put,248,W)+box(0,358,mobile*feet,320,W);
    phone+=clip('phoneChart',0,81,mobile*put,269,
      chart(0,107,mobile,159,day,{fs:32,values:false,grow:put}));
    phone+=clip('phoneTable',0,360,mobile,322*feet,table(0,366,mobile,312,day,{fs:32,select:draw}));
    // 所选格重画为原来字号，聚焦时不改变任何一行的字号。
    g+=group(phone,phoneX+180*(1-move),phoneY,1,move);
    return g;
  }
  paint(world,s,t=>{
    const narrowIn=beat(t,'c9',0,.76);
    let g=mast(s,'周报排版示意');
    if(t<T('c9')+.76) g+=columns(t);
    if(t<T('c5')) g+=wide(t);
    if(t>=T('c9')) g+=clip('responsive',0,145,1920*narrowIn,814,box(0,145,1920,814,W)+narrow(t));
    const gloss=q(t,'c7','反复',.62,-.15)*(1-beat(t,'c8',0,.48));
    return svg(g)+label(697,211,'2x 网格　逐次对分',50,K,400,gloss,'data-gloss="2x 网格"');
  });
});
