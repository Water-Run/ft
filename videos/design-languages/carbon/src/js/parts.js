// 直接从 t、实测词边界与本片数据求出一帧。SVG 内的单位是 1920×1080 画布像素。
// 图表和字样的内部标注随 SVG 几何走，讲解文字用 DOM，便于可读时间和术语检查。
const CD = (() => {
  const C = window.CARBON, R = C.report, P = C.palette;
  const B = P['blue.60'], W = P.white, K = P['gray.100'], G = P['gray.10'];
  const blue = i => P['blue.'+i], gray = i => P['gray.'+i];
  const themes = Object.keys(C.themes).map(id => {
    const theme = C.themes[id], role = k => theme.tokens[k].value, light = ['white','g10'].includes(id);
    return {id, name:theme.name, bg:role('background'), ink:role('text-primary'), sub:role('text-secondary'),
      layer:role('layer-01'), border:role('border-subtle-00'), accent:role('link-primary'),
      btn:C.buttons[id]['button-tertiary'].value, bar:light ? B : blue(50), light};
  });
  const [day,,,night] = themes, days = [...'一二三四五六日'].map(x => '周'+x);
  const {min,max,abs,round} = Math;
  const join = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const fmt = x => +x.toFixed(3);
  // 规范给出的 expressive 标准曲线。按时间反解三次贝塞尔横坐标。
  const [x1,y1,x2,y2] = C.motion.easing.standard.expressive;
  const bez = (a,b,u) => 3*(1-u)*(1-u)*u*a+3*(1-u)*u*u*b+u*u*u;
  function ramp(t,start=0,d=.56) {
    const u = clamp((t-start)/d);
    if (!u || u===1) return u;
    let lo=0,hi=1;
    for(let i=0;i<13;i++) { const m=(lo+hi)/2; if (bez(x1,x2,m)<u) lo=m; else hi=m; }
    return bez(y1,y2,(lo+hi)/2);
  }
  const q = (t,id,word='',d=.55,shift=0) => ramp(t,T(id,word,shift),d);
  const at = (id,f=0) => T(id)+L.cues[id].d*f;
  const beat = (t,id,f=0,d=.65) => ramp(t,at(id,f),d);
  const box = (x,y,w,h,c,a=1) => w>0 && h>0 && a>0 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" opacity="${a}"/>` : '';
  const stroke = (x,y,w,h,c,r=2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="${r}"/>`;
  const path = (d,c,r=2,fill='none',a=1) => `<path d="${d}" stroke="${c}" stroke-width="${r}" fill="${fill}" opacity="${a}"/>`;
  const line = (x,y,X,Y,c,r=2,a=1) => path(`M${x} ${y}L${X} ${Y}`,c,r,'none',a);
  const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const fig = (x,y,str,size,c=K,weight=400,anchor='start',mono=false) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="${anchor}" font-weight="${weight}"${mono?' class="code"':''}>${str}</text>`;
  const label = (x,y,str,size,c=K,w=400,alpha=1,extra='') => alpha<=0 ? '' :
    `<div class="label" ${extra} style="left:${x}px;top:${y}px;font-size:${size}px;color:${c};font-weight:${w};opacity:${alpha}">${str}</div>`;
  const group = (s,x=0,y=0,k=1,a=1) => a<=0||k<=0?'':`<g transform="translate(${x} ${y}) scale(${k})" opacity="${a}">${s}</g>`;
  const fade = (a,s) => a<=0 ? '' : `<g opacity="${a}">${s}</g>`;
  const clip = (id,x,y,w,h,s) => w<=0||h<=0?'':`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#${id})">${s}</g>`;
  const svg = (s,w=1920,h=1080) => `<svg class="art" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  const glide = (a,b,p) => a.map((s,i)=>lerp(s,b[i],p));
  function paint(world,s,fn) {
    const layer=h('div','frame',world);
    F(t => { if (t>=s.start && t<=s.end+.5) layer.innerHTML=fn(t); });
  }
  // 转场的窄条与柱子同宽，按天依次掠过。文字在完全盖住前一幕之后才落下。
  function chapter(t,s) {
    const u=t-s.start, n=+s.chap[0], title=ramp(u,.27,.5);
    let shapes=box(0,0,1920,1080,B);
    shapes+=box(1200,0,720,1080,blue(70));
    shapes+=group(stack(n, ramp(u,.1,s.lead-.64),true),1560,540,.84);
    shapes+=group(fig(80,128,'Carbon Design',52,W)+fig(80,525,s.chap[0],348,W,300)+
      line(90,622,90+1020*ramp(u,.4,.85),622,W,3),0,48*(1-title),1,title);
    const cuts = join(8,i => {
      const x=i*240, y=1080*(1-ramp(u,.015*i,.30)) - 1080*ramp(t,s.first-.46+i*.014,.35);
      return box(x,y,241,1081,K);
    });
    const seen=ramp(u,.36,.18)*(1-ramp(t,s.first-.58,.18));
    return svg(`<defs><clipPath id="chapterMask">${cuts}</clipPath></defs><g clip-path="url(#chapterMask)">${shapes}</g>`)+label(85,694,s.chap[1],104,W,400,seen);
  }
  // 三张等轴投影的报表。由实际七天柱高构成表面，侧面和走线随分层高度重算。
  function stack(n,p,reverse=false) {
    const cols = reverse ? [blue(90),blue(50),W] : [blue(90),B,blue(20)];
    const ink = reverse?blue(70):B;
    let out='';
    const rise=68+136*p, half=345, h=176;
    for(let i=0;i<4;i++) {
      const x=(i%2?1:-1)*half*.88, y=(i>1?1:-1)*h*.12;
      out+=line(x,y-rise,x,y+rise+125,blue(40),2,.8)+dot(x,y+rise+125,5,blue(40));
    }
    for(let j=0;j<3;j++) {
      const face=cols[j], front=j===2, grid=front?ink:blue(30);
      const y=(1-j)*rise, z=15;
      const side = path(`M-345 0 L0 176 345 0 v${z} L0 ${176+z} -345 ${z}Z`,'none',0, [blue(100),blue(80),blue(40)][j])+
        path('M0 176 L345 0 v15 L0 191Z','none',0,[blue(80),blue(60),blue(30)][j]);
      let surface=box(0,0,480,480,face);
      if(!front) {
        surface+=join(9,i=>line(i*60,0,i*60,480,grid,1.8,.68)+line(0,60*i,480,60*i,grid,1.8,.68));
      } else {
        surface+=box(42,46,135,14,grid)+box(42,78,78,7,grid)+stroke(364,43,72,42,grid,5);
        const sweep=.25+.75*p;
        surface+=join(4,i=>line(44,140+i*80,435,140+i*80,grid,2,.22));
        if(n===3) surface+=join(9,i=>box(44+44*i,130,29,263,grid,.3+.6*ramp(p,.04*i,.55)));
        else if(n===4) surface+=fig(44,355,'Aa',260,grid,300);
        else if(n===2) surface+=join(5,i=>box(45,135+i*56,390,34,grid,.1)+box(45,135+i*56,[200,360,245,155,305][i]*sweep,34,grid));
        else surface+=join(7,i=>{const h=R.usage[i]*7*clamp(sweep*1.25-i*.04);return box(48+i*56,396-h,38,h,i===3?blue(90):grid);});
        surface+=box(43,405,392,5,grid);
      }
      out+=group(side+`<g transform="matrix(.71875 .366667 -.71875 .366667 0 -176)">${surface}</g>`,0,y);
    }
    return out;
  }
  function mast(s,note='',th=day) {
    const num=s.chap?.[0]||'', name=s.chap?.[1]||'';
    return box(0,0,1920,1080,th.bg)+
      fig(90,88,'Carbon Design',40,th.ink,600)+
      fig(530,88,num,36,th.accent,400,'start',true)+fig(610,88,name,36,th.ink)+
      fig(1830,88,note,30,th.sub,400,'end')+line(90,126,1830,126,th.border);
  }
  function download(x,y,k,col) {
    return group(stroke(1.5,1.5,299,93,col,3)+fig(31,63,'下载',42,col)+
      path('M245 24v33m-15-15 15 15 15-15M222 57v13h46V57',col,3.5),x,y,k);
  }
  function pointer(x,y,k=1,dark=false) {
    return group(path('M0 0 6 52 19 39 31 63 42 57 29 35 48 33Z',dark?K:W,3,dark?W:K),x,y,k);
  }
  function bracket(x,y,X,Y,c,size=11) {
    return line(x,y,X,Y,c,3)+(x===X ?
      line(x-size,y,x+size,y,c,3)+line(x-size,Y,x+size,Y,c,3):
      line(x,y-size,x,y+size,c,3)+line(X,y-size,X,y+size,c,3));
  }
  function chart(x,y,w,h,th,opt={}) {
    const {data=R.usage, fs=34, focus=-1, grow=1, pick=1, dim=0, values=true, english=false}=opt;
    const dx=w/data.length, maxH=h/40;
    let body=join(5,i=>line(x,y+h*i/4,x+w,y+h*i/4,i===4?th.sub:th.border,i===4?3:2));
    const names=english?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:days;
    for (let i=0;i<data.length;i++) {
      const cx=x+dx*(i+.5),v=data[i],ht=v*maxH*ramp(grow, .05*i, .7),top=y+h-ht;
      const col=focus===i ? th.accent:th.bar;
      const a=focus!==i? 1-dim:1;
      body+=fade(a,box(cx-dx*.32,top,dx*.64,ht,col));
      if(values) body+=fade(ramp(grow,.2+.05*i,.47),
        box(cx-fs*.83,top-fs*1.36,fs*1.66,fs*1.21,th.bg)+fig(cx,top-fs*.4,v,fs,th.ink,focus===i?600:400,'middle'));
      body+=fig(cx,y+h+fs*1.5,names[i],fs,th.ink,focus===i?600:400,'middle');
      if(focus===i) body+=box(cx-dx*.32,y+h+fs*1.95,dx*.64*pick,6,th.accent);
    }
    return body;
  }
  function table(x,y,w,h,th,opt={}) {
    const {fs=32,select=0,last=0,english=false}=opt, d=h/8, pad=fs*.8;
    const names=english?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:days;
    return box(x,y,w,h,th.layer)+box(x,y,w,d,th.border)+
      join(8,i=>{
        const r=y+d*i,c=r+d*.5+fs*.35, active=i===3?select:i===4?last:0;
        return box(x,r,w*active,d,th.light?blue(20):blue(80))+
          box(x,r,6*active,d,th.accent)+line(x,r+d,x+w,r+d,th.border,2)+
          fig(x+pad,c,i?names[i-1]:english?'Day':'日期',fs,th.ink,i?400:600)+
          fig(x+w-pad,c,i?R.usage[i-1]:english?'kWh':'用电量（度）',fs,th.ink,i?400:600,'end');
      });
  }
  function billboard(p=1,w=1920,h=1080) {
    const compact=w<1800,k=compact?.84:1;
    let s=box(0,0,w,h,K)+box(0,0,w*.56,h,B);
    const y=compact?100:0;
    s+=group(fig(104,162,'IBM 的开源设计系统',55,W)+
      fig(88,472,'Carbon',245,W,300)+fig(88,723,'Design',245,W,300)+
      line(106,842,106+820*p,842,W,4),0,y,k);
    s+=group(stack(0,p),w*.775,h*.465,compact?.92:1.05);
    return s;
  }
  return {C,R,P,B,W,K,G,blue,gray,themes,day,night,days,join,fmt,ramp,q,at,beat,box,stroke,path,line,dot,
    fig,label,group,fade,clip,svg,glide,paint,chapter,stack,mast,download,pointer,bracket,chart,table,billboard};
})();
