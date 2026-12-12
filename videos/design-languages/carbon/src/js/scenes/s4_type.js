scene('type', ({root,s})=>{
  const world=h('div','world',root);
  makeCamera(world);
  const {K,B,W,G,C,day,gray,blue,group,box,path,fig,svg,join,fade,line,clip,mast,paint,bracket,
         beat,ramp,q,chart,download}=CD;
  const style=C.type.find(row=>row.name==='heading-04');
  const en=style.size, zh=+(en*C.cjk.scale).toFixed(1), lh=style.line;
  const english='Weekly electricity use', han='用电周报';
  const face=T('d3')-.24, compare=T('d5')-.28, restore=T('d11')-.2;
  sfx('tick',T('d1','换成')); sfx('blip',T('d3','字体')); sfx('pop',T('d4','简体'));
  sfx('key',T('d5')); sfx('tick',T('d6','28')); sfx('tick',T('d7','36'));
  sfx('key',T('d8','95%')); sfx('pop',T('d9','26.6')); sfx('tick',T('d10','36'));
  sfx('blip',T('d11','切换'));
  function page(t,ending) {
    const p=ending?1-q(t,'d11','语言',.67):q(t,'d1','换成',.73,-.36);
    const measure=ending?1:beat(t,'d2',0,.6);
    const lock=ending?q(t,'d11','底下',1.2):0;
    let g=mast(s,'标题排版示意');
    const head=(name,fs,unit)=>fig(94,315,name,fs*4,K)+
      fade(measure,fig(1830,314,unit,48,B,400,'end',true));
    g+=clip('titleEN',0,176,1920*p,186,head(english,en,en+' px'));
    g+=clip('titleCN',1920*p,176,1920*(1-p),186,head(han,zh,zh+' px'));
    g+=box(90,360,1740*measure,5,B);
    if(ending) {
      const result=q(t,'d11','原位',.7,-.31);
      g+=fade(lock,box(1380,400,450,87,B)+fig(1605,458,'图表起点',41,W,400,'middle'));
      g+=box(90,512,1740*result,20,blue(40));
    }
    g+=fade(measure,bracket(1380,360-4*lh,1380,360,B)+fig(1410,303,lh+' px',39,B));
    g+=fig(90,469,'每日用电量（度）',38,gray(70))+
      chart(90,552,1740,274,day,{fs:38,grow:ending?1:.4+.6*beat(t,'d1',0,1.1)})+
      box(90,487,1740*lock,21,B);
    return g;
  }
  function specimen(t) {
    const next=beat(t,'d4',.19,.88),show=q(t,'d4','简体',.71,-.25);
    const h=beat(t,'d3',.15,1.2), latin=beat(t,'d3',.56,.76);
    const year=C.releases.plexSC.split('-')[0];
    let g=mast(s,'开源字体',CD.night);
    g+=fig(90,441,'IBM Plex',163,W,300)+box(90,508,730*h,7,blue(40))+
      group(box(90,565,332,115,W)+fig(132,647,'Sans',68,K,300),0,40*(1-latin),1,latin)+fade(next,fig(90,787,'Sans SC',68,W,300))+
      group(fig(480,782,year+'  /  简体中文',40,blue(30)),0,24*(1-show),1,show);
    const x=948;
    g+=box(x,128,972,832,B)+join(6,i=>line(x,229+i*124,1920,229+i*124,blue(30),2,.7))+
      join(6,i=>line(x+90+154*i,128,x+90+154*i,960,blue(30),2,.53));
    const split=960*next;
    g+=clip('latinSpec',x+split,136,977-split,816,fig(1432,747,'Aa',574,W,300,'middle'));
    g+=clip('hanSpec',x,136,split,816,fig(1432,748,'电',541,W,300,'middle'));
    return g;
  }
  function measured(t) {
    const shown=beat(t,'d5',.25,.77), guide=beat(t,'d6',.19,.7);
    const scale=4.05, height=lh*scale, y1=312, y2=599;
    const step=q(t,'d6','英文字号',.71), row=q(t,'d7','整行',.59);
    const ratio=beat(t,'d8',.04,1.16), pct=q(t,'d8','95%',.62,-.25);
    const answer=q(t,'d9','算下来',.77,.12),same=beat(t,'d10',.12,.81), equal=q(t,'d10','还是',.66);
    let g=mast(s,'IBM Plex  /  标题样式');
    g+=fig(90,242,'$'+style.name,46,gray(70),400,'start',true)+
      fig(1375,242,'字号',41,gray(70))+fig(1660,242,'行高',41,gray(70));
    const sample=(y,caption,size,amount,heightOn)=>{
      // 文字盒统一高 36 px，字面在盒中居中。不以真实墨迹的外接矩形代替字号。
      const fs=size*scale, half=y+height/2;
      const hue=y===y2?ratio:guide;
      const sizeField=box(1335,y,235,height,B);
      return box(90,y,1195,height,G)+box(90,y,1195*hue,height,blue(20))+fig(116,half+fs*.35,caption,fs,K)+
        line(90,y,90+1195*guide,y,B,3)+line(90,y+height,90+1195*guide,y+height,B,3)+
        fade(amount,sizeField+fig(1453,half+28,size,82,W,300,'middle'))+
        fade(heightOn,box(1636,y,193,height,K)+bracket(1610,y,1610,y+height,gray(70))+
          fig(1732,half+28,lh,82,W,300,'middle'));
    };
    g+=sample(y1,english,en,step,row);
    g+=group(sample(y2,han,zh,answer,same),0,44*(1-shown),1,shown);
    g+=box(90,832,1195*ratio,5,B)+fade(ratio,fig(94,914,en,57,K,400,'start',true))+
      fade(pct,box(181,848,215,88,B)+fig(195,914,'× '+Math.round(100*C.cjk.scale)+'%',57,W,400,'start',true))+
      fade(answer,fig(434,914,'= '+zh+' px',57,K,400,'start',true))+
      fade(equal,box(1636,834,193,88,K)+fig(1732,895,'相同',40,W,400,'middle'));
    g+=fig(1826,182,'单位  px',30,gray(70),400,'end');
    return g;
  }
  paint(world,s,t=>{
    let z;
    if(t<face+.64) z=page(t,false); else z='';
    if(t>=face&&t<compare+.64) z+=clip('typeFace',0,0,1920*ramp(t,face,.64),1080,specimen(t));
    if(t>=compare&&t<restore+.64) z+=clip('typeCompare',0,0,1920,1080*ramp(t,compare,.64),measured(t));
    if(t>=restore) z+=clip('typeReturn',0,0,1920*ramp(t,restore,.64),1080,page(t,true));
    return svg(z);
  });
});
