// 从三维起飞镜头停进画板。画板不换页，提示指针把注意力带到撤销键。
scene('open',({s,root})=>{
  const {B,wrong,ink,deep,red,paper,mist,cyan,metal,txt,text,number,rect,group,dot,stroke,fade,span,
    spanIn,interval,layer,state,sound,agent,fly,paint,trail,clickAt,undoBox,swap}=CU;
  const {field,desk,at,place,rig,surface,guide,frameToDesk,panorama,lift,mistake,model,mark}=Studio;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const enter=Q(T('o2')),issue=Q(T('o2','上色')),send=Q(T('o3')),say=Q(T('o3','它说')),
    undo=Q(T('o3','右下角')),auto=Q(T('o4')),question=Q(T('o5')),more=Q(T('o5','中间'));
  function title(t){
    const a=spanIn(t,auto-.13,.6),b=spanIn(t,auto+.13,.6),c=spanIn(t,auto+1.48,.47);
    const d=spanIn(t,question+.28,.63),e=spanIn(t,more,.46);
    const x=78;
    return group(x,215,1,fade(a,rect(2,0,242,62,red)+txt(19,46,39,'120 秒速通',paper,740))+
      group(-85*(1-a),0,1,text(-3,217,109,'Computer',paper,800),a)+
      group(-100*(1-b),0,1,text(-6,373,161,'Use',cyan,820),b)+
      fade(c,rect(1,427,486,3,metal)+text(1,512,54,'怎么控制电脑？',paper,660))+
      fade(d,text(3,610,45,'教你点',mist)+stroke('M165 592H'+(165+111*d),mist,5))+
      fade(e,rect(300,534,188,106,cyan)+txt(325,607,45,'替你点',ink,760)));
  }
  layer(world,s,t=>{
    if(t<enter+.17){
      const u=clamp(t/(enter+.17));
      return state(panorama(u,true),'737','起飞');
    }
    const k=span(t,enter+.17,issue+.54);
    const action=span(t,issue+.26,send-.88)*B.moveCount;
    const fill=spanIn(t,send-.91,.22),p=trail(wrong,action).tip;
    const inBoard=spanIn(t,issue+.52,.36);
    const pencil=fade(inBoard*(1-spanIn(t,send-.69)),CU.cursor([CU.dx+p[0],CU.dy+p[1]],.57,1));
    const drawn=paint(wrong,action,fill);
    const active=interval(t,auto+.36,more+.7,.43);
    const tip=fly([217,127],B.undo.undoAt,span(t,auto+.64,question+.27),-97);
    const glow=spanIn(t,undo-.7,.53)*(1-spanIn(t,auto-.27,.46));
    const wrongSpot=interval(t,issue+1.13,send-.28,.36);
    const over=pencil+fade(glow,undoBox())+Studio.shade(800,500,71,50,113,71,wrongSpot*.83)+
      Studio.shade(800,500,560,405,222,76,interval(t,question-.14,more+.59,.39))+
      fade(active,agent(tip,.86,0,-7*(1-spanIn(t,auto+1.8,.9))));
    const app=k<1?frameToDesk(k,desk,drawn):surface(desk,drawn,over,active,0,t);
    const intro=spanIn(t,issue+.38,.46)*(1-spanIn(t,send-.19,.45));
    const target=[CU.dx+CU.home(wrong[0])[0],CU.dy+CU.home(wrong[0])[1]];
    const pt=at(desk,target);
    const wrongFlag=fade(intro,text(80,315,46,'最后一笔',mist,600)+
      text(77,446,79,'涂偏了',paper,770)+guide([450,304],[pt[0]-41,pt[1]],span(t,issue+.92,send-.73),red,4));
    const deliver=span(t,send-.12,say-.34),answer=spanIn(t,say-.28,.4);
    const enlarge=span(t,say+.11,undo+.72);
    const photo=lift(t,desk,[80,220,.628],deliver,CU.detail(CU.board(mistake(),fade(enlarge,undoBox())),1+1.29*enlarge,B.undo.undoAt));
    const reply=fade(interval(t,send-.22,auto-.36,.36),
      photo+fade(answer,group(80,622,1,model(39,0,35,.64,2*(t-say))+text(97,13,37,'ChatGPT',mist)))+
      fade(spanIn(t,say+.11),text(78,754,46,'点右下角的「撤销」。',paper,650))+
      guide([545,754],[655,754],span(t,say+.26,undo+.5),cyan));
    const read=fade(1-spanIn(t,more+1.72,.51),title(t));
    const waiting=fade(spanIn(t,more+2.04,.62),model(313,507,156,.14,0));
    return state(field(app+wrongFlag+reply+read+waiting),t<send?'737':B.undo.undoAt,t<send?'起飞':'撤销键');
  });
  sound('thud',.45,.46,-.35);sound('tick',2.3,.37,.29);
  sound('whoosh',enter,.43);sound('pop',issue+.72,.45,.34);sound('error',send-.87,.43,.23);
  sound('blip',send,.41,-.31);sound('tick',say,.51,-.42);sound('pop',undo,.47,.44);
  sound('thud',auto,.42);sound('tick',auto+.72,.47);sound('blip',question,.43,.24);
  sound('pop',question+.56,.47);sound('tick',more+.18,.56);sound('whoosh',more+1.8,.41);
});

// 模型接收一份图像，原窗口留在原处。坐标从缩略图的按钮出发，随指令走回画板。
scene('undo',({root,s})=>{
  const {B,paper,ink,mist,red,sea,cyan,metal,deep,gold,correct,wrong,spanIn,span,interval,fade,
    text,number,rect,stroke,arrowHead,dot,group,layer,state,sound,hull,agent,fly,fmt,board,clickAt,swap}=CU;
  const {field,desk,at,place,rig,guide,scan,surface,link,model,mark,lift,mistake,clean,pad}=Studio;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const start=Q(T('u1')),task=Q(T('u2')),send=Q(T('u3')),find=Q(T('u4')),call=Q(T('u4','发回')),
    xy=Q(T('u5')),map=Q(T('u6')),run=Q(T('u7')),down=Q(T('u7','按下')),up=Q(T('u7','松开')),
    click=Q(T('u8')),check=Q(T('u8','撤掉'));
  const p=B.undo.undoAt,q=B.undo.point;
  function signal(t){
    const k=span(t,start+.42,task-.48);
    const ask=spanIn(t,task-.12,.42)*(1-spanIn(t,send+.16,.38));
    const issue=span(t,task+.18,send-.38);
    const r=span(t,task-.5,task+.21);
    const c=spanIn(t,start+.26,.45)* (1-r);
    const directed=fade(c,text(125,272,39,'AI 模型',mist,680)+
      guide([313,684],[313,799],span(t,start+.41,start+1.21),cyan,5)+
      guide([313,799],[664,799],span(t,start+1.58,task-.56),cyan,5)+
      fade(spanIn(t,start+1.13,.45),rect(151,734,324,129,cyan)+
        stroke('M211 778l-22 21 22 21m42-42 22 21-22 21m-14-54-17 66',ink,7)+
        text(296,813,37,'执行程序',ink,780)));
    const prompt=fade(ask,rect(82,428,5,160,red)+text(115,470,32,'你的要求',mist,550)+
      text(113,551,45,'帮我给机翼上色。'.slice(0,Math.ceil(8*issue)),paper,680));
    return group(313-164*r,507-234*r,1,model(0,0,156-93*r,.14+.82*(1-r)*Math.sin(k*Math.PI)+.51*span(t,send,find),4*k+span(t,send,find)*5))+
      fade(r,text(242,286,45,'AI 模型',paper,650))+directed+prompt;
  }
  function payload(t){
    const k=span(t,send+.36,find-.74),focus=span(t,find-.1,call+.35);
    const tiny=[81,386,.64],zoom=1+1.29*focus;
    const pin=at(tiny,[800-(800-p[0])*zoom,500-(500-p[1])*zoom]);
    const taking=spanIn(t,send+.25,.3);
    const deliver=fade(taking,lift(t,desk,tiny,k,CU.detail(board(mistake(),fade(focus,CU.undoBox())),zoom,p)));
    const locate=fade(focus,mark(pin,8)+stroke('M'+pin[0]+' '+(pin[1]+10)+'V789H91',red,4));
    const out=fade(spanIn(t,call-.15),number(80,875,49,'click',cyan)+
      fade(spanIn(t,call+.38),number(252,875,49,fmt(p))));
    return deliver+locate+out;
  }
  function convert(t){
    const x=spanIn(t,xy-.15,.51),y=spanIn(t,xy+1.23,.55);
    const k=span(t,map-.05,map+1.34);
    const reveal=spanIn(t,map-.18,.53);
    const change=fade(reveal,text(80,604,34,'网页坐标',mist)+
      guide([264,426],[264,558],k,cyan,4)+guide([496,426],[496,558],k,cyan,4)+
      fade(spanIn(t,map+.65),number(79,704,62,fmt(q),paper)));
    return text(78,217,54,'点击',paper,720)+number(244,217,50,'click',cyan)+
      stroke('M80 259H601',metal,2)+
      group(80,398,1,fade(x,number(0,0,42,'x',mist)+number(65,1,77,String(p[0]),paper))+
        fade(y,number(280,0,42,'y',mist)+number(350,1,77,String(p[1]),paper)))+change+
      fade(spanIn(t,map+1.27),number(80,847,40,'page.mouse.click',cyan));
  }
  function actuate(t){
    const press=interval(t,down-.08,up-.04,.12),pending=span(t,run+.06,down-.31);
    const mouse=group(161+41*pending,199+37*pending,1.12,hull(0,0,1,press));
    const a=spanIn(t,down-.12,.19),b=spanIn(t,up,.21),c=spanIn(t,click,.25);
    const move=span(t,run,down);
    const path=stroke('M81 687h505',metal,4)+rect(81,681,102*move,11,cyan)+
      rect(183,676,121*a,21,red)+rect(304,676,126*b,21,mist)+rect(430,676,156*c,21,cyan);
    return mouse+path+fade(1-spanIn(t,down-.31,.19),number(79,831,48,'page.mouse.click',mist))+
      fade(a,number(80,800,32,'down',paper))+fade(b,number(266,800,32,'up',paper))+
      fade(c,number(430,800,32,'click',cyan))+fade(press,CU.corners(172,209,159,178,1.88,red));
  }
  layer(world,s,t=>{
    const k=span(t,run+.1,down-.32),active=interval(t,run-.32,click+.47,.31);
    const press=interval(t,down-.07,up-.05,.13),pen=fly([490,358],p,k,-46);
    const drawing=t<click-.07?mistake():clean();
    const scanned=scan(span(t,send-.28,send+.65));
    const result=spanIn(t,check-.19,.45),j=span(t,call+.4,xy-.28);
    const ret=fade(interval(t,call+.31,xy-.28),link(551,666,854,j));
    const bright=fade(interval(t,map+.46,run-.1,.34),CU.undoBox());
    const glow=fade(result,group(CU.dx,CU.dy,1,CU.wingBox(wrong,spanIn(t,check,.52),sea)));
    const close=interval(t,run+.2,up+.02,.84),z=1+1.29*close;
    const hx=span(t,xy-.06,xy+1.11),hy=span(t,xy+1.15,map-.51);
    const shades=fade(interval(t,xy-.4,map-.35),
      rect(p[0]*hx,0,800-p[0]*hx,500,deep,.24)+rect(0,p[1]*hy,p[0]*hx,500-p[1]*hy,deep,.22)+
      guide([0,3],[p[0],3],hx,cyan,4)+guide([p[0],3],p,hy,red,4)+
      fade(hy,mark([p[0],p[1]*hy],7)));
    const focus=CU.detail(board(drawing,scanned+bright+glow+shades+clickAt(t,down,p)+
      fade(active,agent(pen,.85/Math.sqrt(z),press,-8*(1-k))),press),z,p);
    const ui=rect(desk[0]-4,desk[1]-4,800*desk[2]+8,500*desk[2]+8,metal)+
      place(desk,focus+CU.control(t,active));
    const past=fade(result,lift(t,[81,274,.63],[81,250,.63],spanIn(t,check,.45),
      CU.detail(board(mistake()+CU.wingBox(wrong)),1+1.79*span(t,check+.08,check+1.16),[126,76]))+text(80,694,41,'撤销前',mist)+
      guide([81,756],[618,756],span(t,check+.05,s.end-.59),red,4)+
      fade(spanIn(t,check+1.2),text(80,850,52,'已撤销一笔',paper,740)));
    const first=signal(t)+payload(t)+ret;
    const art=ui+swap(spanIn(t,xy-.55,.47),first,
      swap(spanIn(t,run-.5,.47),convert(t),swap(result,actuate(t),past)));
    return state(field(art),t<map?p:q,t<map?'撤销 · 截图坐标':'撤销 · 网页坐标');
  });
  sound('tick',start+.38,.48);sound('pop',start+1.73,.44);sound('blip',task,.47,-.37);
  sound('tick',task+.92,.36,-.3);sound('whoosh',send+.21,.38,-.28);sound('pop',find-.64,.56,-.25);
  sound('blip',find+.61,.49);sound('tick',call,.49);sound('pop',call+.56,.47);
  sound('tick',xy+.12,.48);sound('tick',xy+1.5,.48);sound('blip',map,.57);sound('pop',map+1.2,.43);
  sound('tick',run,.46);sound('blip',run+1.23,.33,.3);
  sound('key',down,.85,.34);sound('key',up,.84,.34);sound('pop',click,.41);
  sound('chime',check,.52,.24);sound('tick',check+1.35,.39);
});

// 从网页中提取图像，让两个原点重合。缩小一半时，翼根落到塔台旁，恢复比例时再接回机身。
scene('scale',({root,s})=>{
  const {B,ink,red,cyan,mist,paper,deep,metal,sea,correct,wrong,group,stroke,dash,text,number,
    fade,spanIn,span,interval,rect,board,agent,layer,state,sound,fmt,marker,control,lerpPt,dot}=CU;
  const {at,place,field,center,desk,rig,scan,pad,clean,mistake,surface,guide,mark}=Studio;
  const world=h('div','world',root);makeCamera(world,1920,VH);
  const send=Q(T('a1')),find=Q(T('a1','起笔')),ruler=Q(T('a2')),right=Q(T('a2','往右')),
    down=Q(T('a2','往下')),joint=Q(T('a3')),test=Q(T('a4')),tower=Q(T('a5')),
    half=Q(T('a6')),restore=Q(T('a7')),double=Q(T('a7','乘'));
  const start=B.drag[0],end=B.points[0],miss=start.map(n=>n/2);
  const frame=[370,179,1.422];
  function measure(t,f){
    const q=span(t,right-.46,down-.23),r=span(t,down-.17,joint-.14);
    const x=start[0]*q,y=start[1]*r;
    const [a,b,z]=f,pt=at(f,[x,y]);
    let rulerX='',rulerY='';
    for(let i=0;i<=800;i+=20){
      const n=i%100?8:19;
      rulerX+=rect(a+i*z,b-n-6,2,n,i<=x?cyan:metal);
      if(i<=500)rulerY+=rect(a-n-6,b+i*z,n,2,i<=y?cyan:metal);
    }
    const reach=spanIn(t,joint-.22,.6);
    const show=span(t,joint+.22,test-.63);
    const outline=fade(reach,place(f,group(CU.dx,CU.dy,1,CU.dash(CU.line(correct.map(CU.home)),ink,2.1)+
      fade(show,CU.wingBox(correct,show,red)))));
    const h=fade(spanIn(t,right-.55),guide([a,b-3],[a+start[0]*z,b-3],q,cyan,5)+
      number(a+108,141,40,Math.round(x)+' px',cyan));
    const v=fade(spanIn(t,down-.36),guide([a-5,b],[a-5,b+start[1]*z],r,cyan,5)+
      number(a-36,b+155,40,Math.round(y)+' px',cyan,true));
    const light=fade(1-spanIn(t,joint-.14,.52),
      rect(a+x*z,b,(800-x)*z,500*z,deep,.32)+rect(a,b+y*z,x*z,(500-y)*z,deep,.27)+
      rect(a,b,x*z,y*z,cyan,.12)+rect(a+x*z-5,b,10,500*z,paper,.36)+
      fade(r,rect(a,b+y*z-5,800*z,10,paper,.5)));
    const wires=fade(q,stroke('M'+pt[0]+' '+b+'V'+pt[1],ink,2.7)+
      fade(r,dash('M'+a+' '+pt[1]+'H'+pt[0],ink,3.6))+mark(pt,10));
    return light+rulerX+rulerY+outline+h+v+wires+fade(reach,
      guide(pt,[pt[0]-90,pt[1]-91],reach,red,4)+
      fade(spanIn(t,joint+.75,.46),text(1560,403,56,'翼根',paper)+text(1561,481,38,'在这里起笔',mist)));
  }
  function align(t){
    const wrongMove=span(t,test+.19,tower+.33),focus=spanIn(t,tower+.13,.36);
    const take=spanIn(t,half-.29,.61),expand=span(t,restore+.16,double+.28);
    const active=interval(t,test-.19,tower+.59,.31)+interval(t,restore+.08,double+.75,.42);
    const under=board(clean(),fade(focus*(1-expand),group(CU.dx,CU.dy,1,CU.wingBox(wrong,.81,red))));
    const pt=lerpPt(lerpPt(start,miss,wrongMove),start,expand);
    const nav=agent(pt,.87,0,-6*(1-expand));
    const halfSize=1-.5*span(t,half+.03,half+1.88)+.5*expand;
    const chip=group(0,0,halfSize,board(clean())+marker(...start,10)+pad(0,0,800,500,cyan));
    const both=take*(1-spanIn(t,double+.24,.28));
    return place(frame,under+fade(both,rect(0,0,800,500,deep,.42)+chip)+
      fade(1-both,mark(pt,7))+fade(active,nav)+control(t,active))+
      fade(spanIn(t,tower-.54,.56)*(1-take),
        text(92,367,43,'照抄',mist)+number(90,438,36,fmt(start),paper)+
        guide([289,367],at(frame,miss),focus,red,5))+
      fade(spanIn(t,half+1.22,.51),text(78,436,37,'截图',mist)+number(76,494,39,'800×500',paper)+
        text(1560,436,37,'网页',mist)+number(1556,494,39,'1600×1000',paper))+
      fade(spanIn(t,restore-.33),number(79,657,72,'× 2',cyan))+
      fade(spanIn(t,double+.12),number(1557,661,42,fmt(end),cyan));
  }
  layer(world,s,t=>{
    const move=span(t,send+.36,find-.56),f=rig(desk,frame,move);
    const pre=fade(1-spanIn(t,send+.04,.44),group(81,250,.63,CU.detail(board(mistake()+CU.wingBox(wrong)),2.79,[126,76]))+
      text(80,694,41,'撤销前',mist)+rect(81,754,537,4,red)+text(80,850,52,'已撤销一笔'));
    const active=spanIn(t,test-.29,.47);
    const cut=spanIn(t,find-.38,.69);
    const spot=Studio.shade(800,500,159,139,183,83,interval(t,find-.85,ruler-.37,.45));
    const overlay=spot+scan(span(t,send,send+1.1))+fade(interval(t,find-.72,ruler+.12,.51),
      group(CU.dx,CU.dy,1,CU.wingBox(correct,cut,red)));
    const take=surface(f,clean(),overlay)+pre+
      fade(spanIn(t,ruler-.45,.51),measure(t,f))+
      fade(spanIn(t,send+.92,.35),text(375,945,37,'画板截图',mist,560)+
        number(1508,945,37,'800 × 500',paper,true));
    const after=align(t)+text(373,945,37,'网页可视区',mist,560)+number(1508,945,37,'1600 × 1000',paper,true);
    return state(field(CU.swap(active,take,after)),t<double?start:end,t<test?'起笔 · 截图坐标':'起笔 · 网页坐标');
  });
  sound('whoosh',send+.33,.45);sound('blip',send+1.67,.53);
  sound('pop',find-.36,.57);sound('tick',ruler,.52);sound('blip',right,.42,-.24);
  sound('tick',right+.71,.34);sound('tick',down,.56);sound('pop',joint,.44);
  sound('tick',joint+.88,.33);sound('blip',test-.13,.5);
  sound('error',tower+.28,.47,-.43);sound('tick',half-.25,.42);
  sound('pop',half+.61,.49);sound('blip',restore-.16,.55);sound('chime',double+.26,.57);
});
