scene('origin', ({root,s})=>{
  const world=h('div','world',root);
  makeCamera(world);
  const {C,R,K,B,W,G,gray,blue,day,night,svg,box,path,stroke,fig,line,dot,clip,group,fade,join,
         beat,q,ramp,paint,mast,stack,download,chart,table}=CD;
  const station=T('b5')-.36, history=T('b10')-.3;
  sfx('tick',T('b1','边框'),{p:.34}); sfx('blip',T('b2','标题'),{p:-.34});
  sfx('pop',T('b3','按钮')); sfx('tick',T('b4','换主题')); sfx('chime',T('b6','共同'),{g:.46});
  for(const word of ['颜色','字有','版面']) sfx('tick',T('b7',word),{g:.62});
  sfx('key',T('b9','代码')); sfx('blip',T('b10','2015 年')); sfx('key',T('b11','说明文件'));
  sfx('pop',T('b12','第 11 版')); sfx('tick',T('b13','深色'));
  function names(t,th) {
    const zoom=beat(t,'b1',0,.85), note=q(t,'b1','边框',.66);
    const left=q(t,'b2','标题',.64,-.28), meet=q(t,'b2','查的',.65);
    const down=beat(t,'b3',.08,.7), right=beat(t,'b3',.55,.67);
    const labels=q(t,'b4','名字',.65,-.4);
    let g=mast(s,'界面示意',th);
    g+=group(fig(94,359,'用电周报',94,th.ink),0,0,1,.68+left*.32);
    g+=download(1070,219,1.1+.66*zoom,th.btn);
    const row=(x,title,key,c,p,progress)=>{
      const val=fade(labels,box(x,650,55,55,c)+fig(x+78,694,c.toUpperCase(),48,th.ink,400,'start',true));
      return box(x,442,725*p,4,th.accent)+group(fig(x,511,title,38,th.sub)+fig(x,596,key,60,c,400,'start',true),0,32*(1-p),1,p)+
        val+box(x,735,725*progress,24,th.accent);
    };
    g+=row(95,'标题文字','$text-primary',th.ink,left,down)+row(1070,'三级按钮边框','$button-tertiary',th.btn,note,right);
    g+=fade(meet,path('M455 778v72h177M1430 778v72h-176',th.sub,3)+
      box(632,791,622,110,th.light?B:blue(30))+fig(945,862,th.light?'浅色主题  White':'深色主题  Gray 100',49,th.light?W:K,400,'middle'));
    return g;
  }
  function rules(t) {
    const assemble=beat(t,'b5',.08,2.4),align=beat(t,'b6',.02,.89),layers=beat(t,'b7',0,1.7);
    const code=q(t,'b9','把它们',.66,-.16), idl=q(t,'b8','构成',.85);
    let g=mast(s,'IBM 设计语言');
    // 七根柱子沿投影面合成报表。右侧按讲述逐层抽出颜色、字样和栏线。
    g+=box(0,128,895,832,K)+group(stack(0,1-.9*assemble+.85*layers),446,535,.92);
    const team=beat(t,'b5',.22,1.1),connect=beat(t,'b6',.48,.82);
    g+=group(fig(1018,285,'IBM 设计团队',76,K,400),0,40*(1-team),1,team*(1-ramp(t,T('b6')-.28,.28)))+
      group(box(996,174,790,147,B)+fig(1034,275,'共同的规则',76,W,400),40*(1-align),0,1,align*(1-q(t,'b8','构成',.3,-.3)))+
      fade(connect*(1-beat(t,'b7',0,.32)),join(3,i=>box(1020,397+i*174,744*connect,43,i===1?blue(50):blue(30))))+
      group(fig(1018,285,'IBM 设计语言',80,K,400),0,30*(1-idl),1,idl*(1-q(t,'b9','把它们',.3,-.46)))+
      group(fig(1018,285,'Carbon',96,B,400),0,38*(1-code),1,code);
    const marks=[beat(t,'b7',0,.59),q(t,'b7','字有',.6),q(t,'b7','版面',.6)];
    g+=join(3,i=>{
      const y=384+i*174,p=marks[i];
      let example=i===0?join(5,j=>box(1378+82*j,y,82,74,[blue(20),blue(40),B,blue(80),K][j])):
        i===1?fig(1378,y+64,'Aa',77,B)+fig(1520,y+64,'用电',55,K)+fig(1690,y+64,'周报',36,K):
        join(8,j=>box(1378+52*j,y,39,77,j===0||j===7?B:blue(30)));
      return line(1020,y-43,1020+780*align,y-43,gray(20))+
        group(fig(1020,y+57,['颜色','字号','网格'][i],54,K)+clip('swatch'+i,1350,y-25,470*p,115,example),0,0,1,p);
    });
    const unify=q(t,'b8','设计语言',.78,-.36);
    g+=box(945,343,42,520*unify,B);
    g+=line(1020,861,1020+780*idl,861,B,6)+fade(code,fig(1020,927,'$text-primary',43,B,400,'start',true));
    return g;
  }
  function origins(t) {
    const first=R.initial, date=first.date.split('-').join('.'), active=C.releases.v11Active.split('-').join('.');
    const p=beat(t,'b10',.5,.8), more=beat(t,'b11',0,.67);
    const v=q(t,'b12','2022 年',.84,-.24), version=q(t,'b12','第 11 版',.7);
    const preview=q(t,'b13','同一页',.85), dark=q(t,'b13','深色',.63), body=q(t,'b13','浅色',.72);
    let g=mast(s,'Carbon 发布记录');
    g+=fig(90,383,date,109,K,300)+line(94,456,1828,456,gray(20),6)+line(94,456,94+1718*v,456,B,6);
    g+=box(90,441,32,32,B)+fade(v,box(1020,441,32,32,B)+fig(1020,383,active,109,B,300));
    g+=group(box(90,506,312,106,B)+fig(118,580,'首次提交',58,W)+fig(503,583,first.ref,45,gray(70),400,'start',true),0,60*(1-p),1,p);
    g+=group(box(90,644,813,225,K)+fig(129,725,first.file,47,W,400,'start',true)+
      fig(863,724,'+'+first.lines+' 行',43,blue(30),400,'end')+line(129,758,860,758,gray(70),2)+
      fig(129,830,first.title,42,W,400,'start',true)+fig(861,830,'模式库',36,gray(20),400,'end'),0,30*(1-more),1,more);
    g+=group(box(1020,506,691,106,B)+fig(1048,580,'第 11 版成为主版本',56,W),0,40*(1-version),1,version);
    g+=group(box(1020,644,810,225,G)+box(1020,644,810*dark,74,K)+
      fade(dark,fig(1052,694,'用电分析',35,W,600))+fade(body,fig(1052,814,'用电周报',56,K)+download(1590,765,.68,B)),0,30*(1-preview),1,preview);
    return g;
  }
  paint(world,s,t=>{
    if(t>=history+.75) return svg(origins(t));
    let z;
    if(t>=station+.75) z=rules(t);
    else {
      const p=q(t,'b4','换主题',.68);
      z=(p<1?names(t,night):'')+clip('names',0,0,1920*p,1080,names(t,day));
      if(t>=station) z+=clip('ruleIn',0,0,1920*ramp(t,station,.75),1080,rules(t));
    }
    if(t>=history) z+=clip('past',0,0,1920,1080*ramp(t,history,.75),origins(t));
    return svg(z);
  });
});
