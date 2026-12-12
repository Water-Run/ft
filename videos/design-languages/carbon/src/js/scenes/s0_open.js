// 浅色和深色共用同一个 SVG 排版。故障只改标题这一处，选区用同一行字重画。
scene('open', ({root,s}) => {
  const world=h('div','world',root);
  const cam=makeCamera(world);
  const {K,W,B,day,night,blue,gray,box,stroke,line,fig,path,dot,group,clip,fade,svg,chart,pointer,download,
    paint,ramp,beat,q,billboard,at}=CD;
  const on=T('o2','深色',-.2), off=T('o6','换回'), white=T('o6','改白',-.15), open=T('o4');
  const title=T('o8')-.32;
  cam.track(s.start,{x:960,y:540,z:1},[]);
  sfx('tick',on,{p:.45}); sfx('error',on+.46,{g:.5,p:-.3});
  sfx('key',T('o3'),{p:-.38}); sfx('pop',open+.24); sfx('tick',T('o5','同色'),{p:.25});
  sfx('blip',white); sfx('tick',off,{p:.5}); sfx('error',off+.48,{g:.42});
  sfx('thud',title+.41,{g:.68}); sfx('chime',T('o8','Carbon'),{g:.45});
  function screen(t,th) {
    const dark=!th.light, shift=ramp(t,open,.86), peek=q(t,'o3','选中',.82)*(1-ramp(t,open+.22,.34));
    const bright=ramp(t,white,.31), slot=ramp(t,T('o7')-.18,.72);
    const x=120,y=306,fs=106.4;
    // 主标题、下载按钮、切换控件。只对文字做选区，模拟鼠标拖选。
    let z=box(0,0,1920,1080,th.bg)+box(0,0,1920,116,K);
    z+=fig(90,76,'用电分析',42,W,600)+fig(304,76,'/　周报',38,gray(30))+
      fig(1250,72,'界面示意',30,gray(30))+
      box(1470,20,360,76,gray(80))+box(1470+(dark?180:0),20,180,76,W)+
      fig(1560,71,'浅色',36,dark?W:K,400,'middle')+fig(1740,71,'深色',36,dark?K:W,400,'middle');
    z+=fade(1-bright,fig(x,y,'用电周报',fs,K))+fade(bright,fig(x,y,'用电周报',fs,W));
    // 同色时仍能看出字所在的边界。改白回到白纸时，第二次把四个角标收紧。
    const seek=dark?(ramp(t,on+.53,.62)-ramp(t,T('o3'),.36)+ramp(t,open,.5)-bright):q(t,'o6','又',.8);
    if(seek>0) {
      const lead=45*(1-seek), left=x-22-lead, right=x+4*fs+22+lead;
      z+=fade(seek,path(`M${left+30} 182h-30v30M${left} 304v30h30M${right-30} 182h30v30M${right} 304v30h-30`,th.accent,4));
    }
    const band=ramp(t,.45,.85)*(1-ramp(t,on+.14,.46));
    z+=box(x,335,4*fs*band,8,th.accent);
    if(peek>0) z+=clip('selected'+th.id,x-10,y-118,peek*(4*fs+20),152,
      box(x-10,y-118,4*fs+20,152,B)+fig(x,y,'用电周报',fs,W));
    z+=download(1497,210,1,th.btn);
    z+=group(fig(120,452,'每日用电量（度）',38,th.sub)+
      chart(120,515,1680,315,th,{fs:36,grow:.44+.56*ramp(t,0,1.8)}),0,shift*142,1,1-shift);
    const check=ramp(t,T('o5')-.1,.98), equal=q(t,'o5','正好',.58);
    const y0=510, pair=beat(t,'o7',.48,.62);
    // 把两枚色样沿同一条底轨拼在一起。白字第二次消失时沿轨迹再次核对。
    const compare=q(t,'o5','正好',.76)-ramp(t,white,.3)+q(t,'o6','又',.7)-slot;
    if(compare>0) z+=group(box(120,780,1680,112,th.layer)+
      box(152,801,808*compare,70,bright>.5?W:K)+box(1768-808*compare,801,808*compare,70,th.bg)+
      stroke(152,801,1616,70,th.sub,2),0,0,1,compare);

    let inspect=box(1135,470,665,254,th.layer,check*.9)+line(120,440,1800,440,th.border)+fig(120,y0,'标题颜色',38,th.sub)+
      fig(120,678,'color:',60,th.sub,400,'start',true);
    const val=(text,col,a)=>fade(a,box(400,590,115,115,col)+stroke(400,590,115,115,th.sub,2)+fig(554,675,text.toUpperCase(),67,th.ink,400,'start',true));
    inspect+=fade(1-slot,val(K,K,1-bright)+val(W,W,bright));
    inspect+=fade(slot,box(400,575,448*slot,138,B)+fig(624,678,'?',90,W,400,'middle',true));
    inspect+=group(fig(1170,y0,'页面背景',38,th.sub)+box(1170,590,115,115,th.bg)+stroke(1170,590,115,115,th.sub)+
      fade(1-pair,fig(1322,675,th.bg.toUpperCase(),67,th.ink,400,'start',true)),90*(1-check),0,1,check);
    inspect+=fade(equal*(1-slot),fig(1010,677,(dark===(bright<.5))?'=':'≠',94,th.ink,400,'middle'));
    const trace=beat(t,'o4',.4,1);
    inspect+=box(1170,590,115*pair,115,K)+fade(pair,box(1300,548,500,190,th.layer)+fig(1322,675,'深色 / 浅色',64,th.ink));
    inspect+=line(120,768,120+730*trace,768,th.accent,5)+line(1170,768,1170+630*equal,768,th.accent,5);
    z+=group(inspect,0,(1-shift)*230,1,shift);
    return z;
  }
  paint(world,s,t=>{
    const change=ramp(t,on,.48)-ramp(t,off,.5);
    let body=change===1?screen(t,night):screen(t,day);
    if(change>0&&change<1) body+=clip('openingChange',1920*(1-change),0,1920*change,1080,screen(t,night));
    const toSwitch=beat(t,'o1',.5,1.07), toText=ramp(t,T('o3')-.95,.87);
    const select=q(t,'o3','选中',.82), press=beat(t,'o2',.01,.2)-beat(t,'o2',.12,.18);
    const px=lerp(lerp(1330,1748,toSwitch),110+select*447,toText), py=lerp(lerp(270,72,toSwitch),256,toText);
    body+=fade(toSwitch*(1-ramp(t,T('o4')-.45,.38)),toText<.95?pointer(px,py,1-.2*press,false):
      path(`M${px-9} ${py-52}h18m-9 0v110m-9 0h18`,W,4));
    const move=ramp(t,title,.72), p=ramp(t,title+.15,Tend('o9')-title);
    if(move===1) return svg(billboard(p));
    if(move>0) body+=clip('coverIn',0,0,1920*move,1080,billboard(p));
    return svg(body);
  });
});
