scene('theme', ({root,s})=>{
  const world=h('div','world',root);
  makeCamera(world);
  const {W,B,G,K,gray,blue,day,night,fig,label,line,box,stroke,group,fade,clip,svg,paint,mast,download,
    ramp,at,beat,q,chart,dot,pointer}=CD;
  const expose=T('a5')-.24, final=T('a9')-.38;
  sfx('key',T('a1','色值')); sfx('pop',T('a2','换成'));
  sfx('tick',T('a3','用途')); sfx('chime',T('a4','设计令牌'),{g:.44});
  sfx('blip',T('a6','配色')); sfx('tick',T('a7','深灰'),{p:-.36});
  sfx('tick',T('a8','接近'),{p:.36}); sfx('pop',T('a9','切'));
  sfx('key',T('a10','下载')); sfx('blip',T('a11','变白'),{p:.38});

  // 色值被一个有语义的变量接替。每一次查询都从同一名字出发。
  function edit(t) {
    const p=q(t,'a2','换成',.74), name=q(t,'a2','意思'), use=q(t,'a3','用途'), token=beat(t,'a4',0,.42);
    const value=day.ink.toUpperCase(), clear=beat(t,'a3',.47,.8), find=beat(t,'a1',.28,.72);
    const codeY=470, length=lerp(354,680,p);
    let g=mast(s,'标题样式');
    const marker=q(t,'a2','主要文字',.82,-.18)*(1-beat(t,'a4',.13,.78));
    g+=box(80,204,543*marker,170,blue(30))+fig(90,343,'用电周报',125,K)+box(0,codeY,1920,225,K)+
      group(fig(90,613,'color:',76,gray(30),400,'start',true),-42*(1-beat(t,'a1',0)),0,1,beat(t,'a1',0));
    g+=box(406,525,length,111,blue(80),find)+
      clip('literal',408+675*p,524,Math.max(0,354-675*p),126,fig(420,613,value,76,W,400,'start',true))+
      clip('token',408,524,p*675,126,fig(420,613,'$text-primary',76,blue(30),400,'start',true))+
      fig(430+length,613,';',76,W,400,'start',true);
    const swatch=beat(t,'a1',.58,.85);
    g+=group(box(1250,508,490,149,G)+box(1280,529,107,107,day.ink)+
      fig(1442,607,'深灰',65,K),65*(1-swatch),0,1,swatch*(1-p));
    g+=group(box(1260,509,460,145,B)+fig(1310,609,'主要文字',66,W)+line(1186,580,1260,580,blue(40),4),44*(1-name),0,1,name);
    const elbow=beat(t,'a3',.02,.72), trace=beat(t,'a4',.14,.76);
    g+=box(90,382,505*elbow,26,B);
    g+=line(412,386,412,386+84*elbow,B,4)+box(90,384,504*use,8,B);
    g+=fade(clear*(1-ramp(t,T('a4')-.31,.29)),box(90,746,598,151,K)+fig(173,845,'?',82,W,400,'middle')+fig(258,845,'具体颜色',61,W));
    g+=box(0,698,1920*trace,8,B);
    g+=group(box(90,772,18,78,B)+fig(144,832,'设计令牌',60,B,600),0,32*(1-token),1,token);
    const lit=beat(t,'a4',.025,.48)*(1-ramp(t,expose-.3,.3));
    return svg(g)+label(470,780,'按用途起的名字',51,K,400,lit,'data-gloss="设计令牌"');
  }
  function lookup(t) {
    const show=beat(t,'a6',.04,.79), desc=q(t,'a6','哪套'), a=q(t,'a7','查',.83), b=q(t,'a8','名字',.87);
    const light=q(t,'a7','白底',.55,-.2), dark=q(t,'a8','最深',.73,-.2);
    const valueL=q(t,'a7','查到',.65), valueD=q(t,'a8','查到',.65);
    let g=mast(s,'主题取值');
    g+=fig(90,295,'$text-primary',92,K,400,'start',true)+fig(90,376,'主要文字',44,gray(70));
    g+=line(90,450,1820,450,gray(30),3)+box(0,456,960,504,day.bg)+box(960,456,960,504,K);
    [day,night].forEach((th,i)=>{
      const x=i*960+90, u=i?dark:light, hit=i?b:a, val=i?valueD:valueL;
      g+=group(fade(1-u,fig(x+15,551,i?'深色':'浅色',48,th.ink))+fig(x+760,551,th.name,39,th.sub,400,'end',true),0,30*(1-show),1,show);
      g+=box(x,595,760,4,th.border)+box(x,593,760*u,22,th.accent);
      g+=group(box(x,503,th.light?132:147,65,th.accent)+fig(x+15,551,i?'深色':'浅色',48,th.bg),0,0,1,u);
      g+=fade(hit*(1-val),fig(x,773,'?',104,th.accent,400));
      g+=group(fig(x,769,'用电周报',97,th.ink)+box(x,836,45,45,th.ink)+
        fig(x+70,874,th.ink.toUpperCase(),45,th.ink,400,'start',true),0,34*(1-val),1,val);
    });
    const route=beat(t,'a8',.25,1.08);
    g+=box(0,445,960*light,11,B)+box(960,445,960*dark,11,blue(40));
    g+=fade(light,dot(470+route*960,450,15,route>.53?blue(40):B));
    return svg(g)+label(1050,214,'主题',62,B,600,desc)+
      label(1050,312,'一套给令牌指定颜色的配色',47,K,400,desc,'data-gloss="主题"');
  }
  function repaired(t,th) {
    const focus=q(t,'a10','下载',.72),outline=q(t,'a10','轮廓',.55);
    let g=mast(s,th.name+'  /  界面示意',th);
    g+=fig(90,337,'用电周报',106.4,th.ink)+download(1528-91*focus,247-14*focus,1+.3*focus,th.btn);
    g+=fig(90,463,'$text-primary',46,th.accent,400,'start',true)+fig(515,463,th.ink.toUpperCase(),46,th.ink,400,'start',true);
    g+=group(box(1422,396,408,90,th.btn)+fig(1626,456,'三级按钮',43,th.bg,400,'middle'),0,20*(1-outline),1,outline);
    g+=chart(90,579,1740,245,th,{fs:35,grow:.42+.58*beat(t,'a9',.35,1.2)});
    return g;
  }
  paint(world,s,t=>{
    if(t<expose) return edit(t);
    if(t<final) {
      const w=1920*ramp(t,expose,.58);
      return (w<1920?edit(t):'')+`<div class="frame" style="clip-path:inset(0 ${1920-w}px 0 0)">${lookup(t)}</div>`;
    }
    const p=ramp(t,final,.6);
    const split=q(t,'a9','切',.62)-q(t,'a10','旁边',.65)+q(t,'a11','跟着',.52);
    let g=split<1?repaired(t,day):'';
    if(split>0) g+=clip('changeTheme',1920*(1-split),0,1920*split,1080,repaired(t,night));
    return (p<1?lookup(t):'')+svg(clip('themeEnd',0,0,1920,1080*p,g));
  });
});
