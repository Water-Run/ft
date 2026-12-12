// 将同一条拖动请求交给两种坐标映射。两边都按浏览器的实际回显描边。
scene('draw',({root,s})=>{
  const {B,wrong,correct,home,paper,ink,mist,red,txt,text,number,rect,group,span,spanIn,
    interval,lerpPt,arrowHead,fade,fmt,trail,board,paint,column,zoom,dx,dy,marker,layer,
    label,cursor,corners,state,sound,pos,hull,stroke,crop,sea,detail,ticket,slideIn}=CU;
  const world=h('div','world',root);
  makeCamera(world,1920,VH);
  const go=Q(T('b1')), down=Q(T('b1','按住')), drag=Q(T('b2')), left=Q(T('b2','向左')),
    up=Q(T('b2','画回')), join=Q(T('b2','再连')), back=Q(Tend('b2')), count=Q(T('b3')), connect=Q(T('b4')),
    release=Q(T('b5')), white=Q(T('b5','填成')-0.4), see=Q(T('b6')), verify=Q(T('b6','检查'));
  const stamps=[drag,left,up,join,back];
  const inner=data=>data.local.map((x,i)=>x/B.factor[i]);
  const bands=(a,on,highlight)=>{
    let r='';
    for(let j=0;j<B.moveCount;j++) {
      const glow=clamp(1-Math.abs(highlight-j-1));
      const h=35+27*glow, x=299+45*j;
      r+=rect(x,904-h,36,h,paper,0.16)+rect(x,904-h,36,h,a,span(on,j,j+1))+
        rect(x,904-h,36,h,red,glow);
    }
    return r;
  };
  layer(world,s,t=>{
    const downState=interval(t,down,release,0.22), lifted=spanIn(t,release,0.24);
    const progress=stamps.slice(0,4).reduce((p,at,i)=>p+3*span(t,at,stamps[i+1]),0);
    const k=Math.floor(progress+1e-7);
    const reading=interval(t,count,release-0.45);
    const num=clamp((t-count)/(connect-count-0.4))*B.moveCount;
    const focus=t<connect?num:1+(B.moveCount-1)*clamp((t-connect)/(release-connect-0.55));
    const index=reading>0.5?Math.round(focus):k;
    const finished=spanIn(t,white,0.56);
    const pre=1-spanIn(t,drag,0.35);
    let art='';
    for(const [j,rows] of [wrong,correct].entries()) {
      const {tip}=trail(rows,progress);
      const pen=lerpPt([dx+77,dy+385],[dx+tip[0],dy+tip[1]],span(t,go,down-0.15));
      const loc=inner(rows[0]);
      const trace=paint(rows,progress,finished,num*reading,focus);
      // 对照同一串拖动点，把实际收到的移动按先后展开。每一段指明新接上的边。
      const stage=stamps.filter(at=>t>=at).length;
      const now=['按住左键','到翼尖','向左拐','回机身','连回起点','轮廓闭合'][stage];
      const arrowPath=['','M73 9L-73-9M-24-45L-73-9-35 39','M72 0H-72m42-42-42 42 42 42',
        'M-70-23L70 23M42-33 70 23 14 51','M-73 15 73-15M25-46 73-15 42 33','M48 46a65 65 0 1 1 11-78M16-47l46 18 14-49'];
      const face=stage===0?group(610,87,0.64,hull(0,0,1,downState)):
        group(672,183,1,stroke(arrowPath[stage],ink,16));
      const showDirection=interval(t,down-0.18,count-0.35,0.28);
      const arrows=rect(544,0,256,500,mist)+fade(interval(t,up,back,0.18),rect(544,0,256,500,paper))+face+
        txt(572,346,41,now,ink,740)+txt(572,422,30,stage===0?'mousedown':'mousemove',sea,620);
      const lamp=span(t,connect,connect+0.36);
      const outline=group(0,0,1,rect(544,0,256,500,mist)+
        txt(569,69,31,lamp>0.5?'连到下一点':'移动记录',ink,730)+
        txt(567,446,31,'画布坐标',ink,640)+
        number(567,392,29,fmt(rows[index].local),ink));
      // 右边给一块等大的局部图，只画当前走过的点和连线。
      const detailPts=rows.map(e=>{
        const p=home(e),k=j?.91:1.82;
        return [757+(p[0]-loc[0])*k,216+(p[1]-loc[1])*k];
      });
      let loupe=outline;
      for(let n=1;n<=B.moveCount;n++){
        const a=detailPts[n-1],b=detailPts[n];
        const show=span(num,n-1,n),focusAt=clamp(1-Math.abs(n-focus));
        const to=lerpPt(a,b,show);
        loupe+=fade(show,stroke('M'+a.join(' ')+'L'+to.join(' '),ink,5));
        loupe+=fade(focusAt,stroke('M'+a.join(' ')+'L'+b.join(' '),red,10));
        loupe+=fade(show,marker(...b,7+focusAt*9));
      }
      const scan=span(t,see,see+1.4);
      let overlay=fade(pre,marker(loc[0]+dx,loc[1]+dy,8+4*downState))+
        CU.clickAt(t,down,pen)+CU.clickAt(t,release,pen)+
        fade(1-reading-spanIn(t,release+.35,0.48),CU.agent(pen,0.97,downState))+
        fade(lifted*(1-spanIn(t,see,0.36)),corners(559,286,217,59,1,red))+
        fade(interval(t,see,see+1.42,0.22),rect(dx,dy+449*scan,480,4,red));
      // 取回画面后沿两次实际的翼面范围展开，依次核对落笔位置与翼尖。
      const a=span(t,verify-0.15,verify+1.37);
      overlay+=fade(showDirection,arrows)+fade(reading,loupe);
      const fillIndicator=interval(t,release,white+0.62,0.25);
      const checkbox=span(t,release+1.20,release+1.52);
      overlay+=fade(fillIndicator,rect(544,0,256,500,sea)+group(608,44,0.64,hull(0,0,1,0))+
        text(575,311,40,'松开左键')+text(578,402,34,'mouseup')+
        fade(checkbox,rect(544,0,256,500,paper)+
          stroke('M611 176l45 45 87-106',sea,23)+txt(584,349,42,'闭合填色',ink,740)));
      const eventValue=(t>=release||stage===2||stage===4?ticket:label)(t<release?'浏览器落点':'左键松开',fmt(pos(rows[index])));
      const events=fade(1-reading,eventValue)+
        fade(reading,text(0,899,34,'移动事件',mist,580)+number(172,901,44,String(index).padStart(2,'0'))+
        bands(j?mist:paper,num,focus));
      const caption=j?'还原到浏览器坐标':'直接使用缩小后的坐标';
      const full=spanIn(t,see,0.56);
      const wing=rows.map(home);
      const xMin=Math.min(...wing.map(p=>p[0])), yMin=Math.min(...wing.map(p=>p[1]));
      const yMax=Math.max(...wing.map(p=>p[1]));
      const boxW=(loc[0]-xMin)*5/3*a+39, boxH=(yMax-yMin)*5/3+30;
      const focusFrame=group(0,57,1,crop(0,0,800,385,trace,480,231,0,0)+
        fade(spanIn(t,verify-0.15),corners(loc[0]*5/3+20-boxW,yMin*5/3-15,boxW,boxH,0.86,j?ink:red)));
      const closeLook=span(t,count+1.3,count+1.83);
      const showLines=span(t,connect-0.2,connect+0.24);
      const stepBack=span(t,connect+1.65,connect+2.13);
      const z=1+(j?0.45:1.05)*closeLook+(j?0.38:0.86)*showLines-(j?0.83:1.91)*stepBack;
      const center=j?[196,153]:[78,68];
      const controlling=interval(t,go-.18,release+.65,.36);
      const body=fade(1-full,board(detail(trace,z,center,450,480),overlay)+CU.control(t,controlling))+fade(full,focusFrame);
      const shifted=spanIn(t,verify+0.25,0.36);
      const endTitle=j?'接上机身':'落在塔台旁';
      const result=slideIn(ticket('核对位置',endTitle,j?mist:paper),shifted,-190);
      art+=column(j,caption,body,fade(1-spanIn(t,verify-0.15,0.33),events)+result);
    }
    return state(art,pos(correct[index]),reading>0.5?'右侧记录':'右侧落点');
  });
  sound('tick',go,0.4,-0.5); sound('key',down,0.95,0.35);
  for (const at of [drag,left,up,join])sound('pop',at,0.55,0.28);
  sound('tick',back,0.6); sound('blip',count);
  for (let i=1;i<=B.moveCount;i++)sound('tick',count+i*(connect-count-0.4)/B.moveCount,0.21,(i-6)*0.08);
  sound('pop',connect,0.44,-0.2); sound('tick',(connect+release)/2,0.5,0.15);
  sound('key',release,0.9);sound('tick',release+0.4);sound('chime',white,0.64,0.3);
  sound('blip',see,0.53);sound('pop',verify,0.56,0.4);
});
