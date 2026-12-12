scene('credits', ({root,s})=>{
  const world=h('div','world',root);
  makeCamera(world);
  const {W,K,blue,gray,box,svg,fig,line,stack,group,paint,ramp,label,join}=CD;
  const info=window.PROJECT, credits=info.credits;
  const lines=[
    ['策划',credits.planner],
    ...[...credits.models,...credits.services].map(m=>[m.name,m.roles.map(pick).join(' · ')])
  ];
  sfx('chime',s.start+.55,{g:.53});
  paint(world,s,t=>{
    const u=t-s.start, p=ramp(u,-.08,1), split=ramp(u,.58,3.45), close=ramp(u,5.55,3.7);
    let g=box(0,0,1920,1080,K)+box(0,0,560*p,1080,blue(70))+
      group(stack(0,.12+.88*(split-close),true),278,520,.72,p);
    g+=join(lines.length,i=>line(614,285+i*107,614+1214*ramp(u,.7+i*.18,.92),285+i*107,gray(80),2));
    g+=box(614,870,1214*ramp(u,3.52,1.88),6,blue(50));
    let text=label(612,98,info.titles.zh,97,W,300,p);
    lines.forEach(([name,role],i)=>{
      const shown=ramp(u,.6+i*.18,.67);
      text+=label(614,316+i*107,name,39,W,400,shown)+label(1080,316+i*107,role,38,gray(20),400,shown);
    });
    text+=label(614,896,'开源视频',38,W,600,ramp(u,1.85,.7))+
      label(838,896,credits.repository.replace(/^https?:\/\//,'').replace(/\/$/,''),38,W,400,ramp(u,1.76,.62))+
      label(1490,898,info.license,34,gray(20),400,ramp(u,2.1,.7));
    return svg(g)+text;
  });
});
