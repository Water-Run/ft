// 来自第一集 tools/prepare.cjs、tools/film 和本集 src/design，重建后同步。
window.FILM={
  "episode": 2,
  "subject": "Office Open XML",
  "blocks": {
    "A1": {
      "cls": "package packed",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>02</small>\n    <aside>Office Open XML<span><i class=\"\"></i><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><div class=\"splash\"><p>Office Open XML</p>\n    <h1>解压之后<br><em>先读哪个？</em></h1><div class=\"file\">报名.xlsx　/　文件包</div></div><svg class=\"archive\" viewBox=\"0 0 900 790\" role=\"img\" aria-label=\"拉开压缩包，抽出包的关系文件、工作簿和工作表\">\n      <path d=\"M74 246Q69 208 107 202L313 167Q355 162 374 181L410 211L748 161Q793 157 801 203L846 620L146 717Z\" fill=\"#d79524\" stroke=\"#8a5c17\" stroke-width=\"5\"/>\n      <g transform=\"translate(168 133) rotate(-11)\">\n      <path d=\"M0 26Q0 0 26 0H475L552 77V396H0Z\" fill=\"#eeeaf9\" stroke=\"#574674\" stroke-width=\"4\"/>\n      <path d=\"M475 0V51Q475 77 501 77H552\" fill=\"#e4d8f5\" stroke=\"#574674\" stroke-width=\"4\"/>\n      <path d=\"M49 43L32 61L49 79M92 43L109 61L92 79M78 34L62 88\" fill=\"none\" stroke=\"#633ba0\" stroke-width=\"8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n      <text x=\"137\" y=\"76\" class=\"leaf\">_rels/.rels</text>\n      </g>\n      <g transform=\"translate(197 225) rotate(-7)\">\n      <path d=\"M0 26Q0 0 26 0H475L552 77V396H0Z\" fill=\"#f9f6ff\" stroke=\"#574674\" stroke-width=\"4\"/>\n      <path d=\"M475 0V51Q475 77 501 77H552\" fill=\"#e4d8f5\" stroke=\"#574674\" stroke-width=\"4\"/>\n      <path d=\"M49 43L32 61L49 79M92 43L109 61L92 79M78 34L62 88\" fill=\"none\" stroke=\"#633ba0\" stroke-width=\"8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n      <text x=\"137\" y=\"76\" class=\"leaf\">workbook.xml</text>\n      </g>\n      <g transform=\"translate(219 317) rotate(-4)\">\n      <path d=\"M0 26Q0 0 26 0H475L552 77V396H0Z\" fill=\"#fff\" stroke=\"#574674\" stroke-width=\"4\"/>\n      <path d=\"M475 0V51Q475 77 501 77H552\" fill=\"#e4d8f5\" stroke=\"#574674\" stroke-width=\"4\"/>\n      \n      <text x=\"137\" y=\"76\" class=\"leaf\">sheet1.xml</text>\n      <path d=\"M43 139H197M227 139H420M43 189H122M150 189H330M43 239H252\" stroke=\"#d2c3ee\" stroke-width=\"16\" stroke-linecap=\"round\"/></g>\n      <path d=\"M56 429Q50 392 89 390L291 376Q331 373 357 403L397 449L792 423Q837 420 835 465L824 660Q821 701 779 704L183 752Q132 757 119 712Z\" fill=\"#c78912\" stroke=\"#81560e\" stroke-width=\"5\"/>\n      <path d=\"M47 411Q40 374 81 372L283 358Q318 355 345 384L387 429L788 405Q838 402 830 449L812 641Q809 682 767 685L173 733Q129 738 114 696Z\" fill=\"#ffcf56\" stroke=\"#95691b\" stroke-width=\"5\"/>\n      <path d=\"M65 401Q65 386 89 385L284 371Q309 369 335 394L380 444L794 419\" fill=\"none\" stroke=\"#ffeb96\" stroke-width=\"11\" stroke-linecap=\"round\"/>\n      <path d=\"M128 520L540 492L545 540L132 571Z\" fill=\"#80562b\"/>\n      <path d=\"M135 519h18v29h-18z M155 537h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M175 516.3h18v29h-18z M195 534.3h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M215 513.6h18v29h-18z M235 531.6h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M255 510.9h18v29h-18z M275 528.9h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M295 508.2h18v29h-18z M315 526.2h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M335 505.5h18v29h-18z M355 523.5h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M375 502.8h18v29h-18z M395 520.8h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M415 500.1h18v29h-18z M435 518.1h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M455 497.4h18v29h-18z M475 515.4h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/><path d=\"M495 494.7h18v29h-18z M515 512.7h18v31h-18z\" fill=\"#fff1b7\" stroke=\"#5c4019\" stroke-width=\"3\"/>\n      <path d=\"M534 491L776 447M546 534L778 560\" stroke=\"#a86e14\" stroke-width=\"21\" stroke-dasharray=\"12 8\" fill=\"none\"/>\n      <g transform=\"translate(530 478) rotate(-4)\"><rect width=\"105\" height=\"76\" rx=\"23\" fill=\"#443653\"/>\n        <rect x=\"7\" y=\"6\" width=\"91\" height=\"59\" rx=\"16\" fill=\"#eff0fc\"/>\n        <rect x=\"31\" y=\"18\" width=\"46\" height=\"48\" rx=\"9\" fill=\"#665a75\"/>\n        <path fill=\"#f8f7ff\" stroke=\"#453652\" stroke-width=\"6\" fill-rule=\"evenodd\" d=\"M37 47H71L94 166Q95 178 82 178H19Q10 178 13 166Z M45 112H65L70 153H37Z\"/>\n      </g>\n      <text x=\"179\" y=\"670\" transform=\"rotate(-4 179 670)\" class=\"ziplabel\">ZIP</text>\n      </svg>"
    },
    "A2": {
      "cls": "package travel",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>02</small>\n    <aside>Office Open XML<span><i class=\"\"></i><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">同一个编号，为什么指向不同文件？</h2>\n        <main class=\"itinerary\"><div class=\"hop\"><div><span>包的关系</span><code>rId1</code></div>\n     <svg viewBox=\"0 0 100 42\"><path d=\"M0 21H88M70 3L90 21L70 39\" fill=\"none\" stroke=\"#693fa4\" stroke-width=\"7\"/></svg>\n     <div class=\"target\"><div class=\"xml-page \"><em>&lt;/&gt;</em><code>xl/workbook.xml</code></div><span>工作簿</span></div></div><div class=\"hop\"><div><span>工作簿的关系</span><code>rId1</code></div>\n     <svg viewBox=\"0 0 100 42\"><path d=\"M0 21H88M70 3L90 21L70 39\" fill=\"none\" stroke=\"#693fa4\" stroke-width=\"7\"/></svg>\n     <div class=\"target\"><div class=\"xml-page \"><em>&lt;/&gt;</em><code>xl/worksheets/sheet1.xml</code></div><span>工作表</span></div></div></main>"
    },
    "B1": {
      "cls": "package unwrap",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>02</small>\n    <aside>Office Open XML<span><i class=\"\"></i><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">“报名”在哪里？</h2>\n        <div class=\"unpacked\"><div class=\"tab-name\"><span>表名</span><b>报名</b><code>rId1</code></div>\n        <div class=\"list\"><div class=\"xml-page \"><em>&lt;/&gt;</em><code>_rels/.rels</code></div><div class=\"xml-page \"><em>&lt;/&gt;</em><code>workbook.xml</code></div><div class=\"xml-page \"><em>&lt;/&gt;</em><code>sheet1.xml</code></div></div></div>"
    },
    "B2": {
      "cls": "package repair",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>02</small>\n    <aside>Office Open XML<span><i class=\"\"></i><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">文件已经改名，关系还指向哪里？</h2>\n        <div class=\"fix\"><section class=\"miss\">\n    <h3>只改文件名和类型表</h3>\n    <p>包里的文件</p><div class=\"xml-page \"><em>&lt;/&gt;</em><code>hall.xml</code></div>\n    <div class=\"wire\"><i></i><strong>找不到旧文件</strong></div>\n    <p>关系指向</p><code>sheet1.xml</code>\n  </section><section class=\"ok\">\n    <h3>修正目标后</h3>\n    <p>包里的文件</p><div class=\"xml-page \"><em>&lt;/&gt;</em><code>hall.xml</code></div>\n    <div class=\"wire\"><i></i><strong>目标匹配</strong></div>\n    <p>关系指向</p><code>hall.xml</code>\n  </section></div>"
    },
    "IN": {
      "cls": "package package-in",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>02</small>\n    <aside>Office Open XML<span><i class=\"\"></i><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">表名会是文件名吗？</h2><div class=\"catalogue\">\n        <div class=\"wrap-name\"><p>报名.xlsx</p><strong>报名</strong><p>工作表名称</p></div>\n        <div class=\"list\"><div class=\"xml-page \"><em>&lt;/&gt;</em><code>[Content_Types].xml</code></div><div class=\"xml-page \"><em>&lt;/&gt;</em><code>_rels/.rels</code></div><div class=\"xml-page \"><em>&lt;/&gt;</em><code>xl/workbook.xml</code></div><div class=\"xml-page \"><em>&lt;/&gt;</em><code>xl/worksheets/sheet1.xml</code></div></div></div>"
    },
    "OUT": {
      "cls": "package package-out",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>02</small>\n    <aside>Office Open XML<span><i class=\"\"></i><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">表名没变，关系指到了新文件</h2><div class=\"route-end\">\n        <div><span>工作簿中的表名</span><strong>报名</strong><code>rId1</code></div>\n        <b>→</b><div><span>工作表文件</span><div class=\"xml-page \"><em>&lt;/&gt;</em><code>hall.xml</code></div></div><b>→</b>\n        <div><span>第一格</span><strong>蓝厅</strong></div></div>"
    }
  }
};
'use strict';
const Film = (() => {
  const D = FILM.blocks;
  const header = D.A1.body.match(/<header>[\s\S]*?<\/header>/)[0];
  const progress = (t,a,b)=> Math.max(0,Math.min(1,(t-a)/(b-a)));
  const curve = (t,a,b)=> { const x=progress(t,a,b); return x*x*(3-2*x) };
  const when=(id,f=0)=>T(id)+(Tend(id)-T(id))*f;
  const glide=(t,a,b,from,to)=>from+(to-from)*curve(t,a,b);
  function shoot({root,s},camera){
    const world=h('div','world',root);
    camera(world);
    const sheets=[],motion=[];
    F(t=>{
      if(t<s.start-0.6 || t>s.end+0.6)return;
      for(const [i,page] of sheets.entries()){
        const from=i===0?1:curve(t,page.time-.26,page.time+.26);
        const next=sheets[i+1],to=next?curve(t,next.time-.26,next.time+.26):0;
        page.el.style.display=(from===0||to===1)?'none':'';
        page.el.style.clipPath=from===1&&to===0?'none':`inset(0 ${(1-from)*100}% 0 ${to*100}%)`;
      }
      for(const fn of motion)fn(t);
    });
    function panel(at,name,markup,cls){
      const frame=D[name],el=h('section','board '+(frame?frame.cls:cls||''),world,frame?frame.body:header+markup);
      if(cls==='endroll')el.querySelector('header').remove();
      if(name==='A1'){
        const aside=el.querySelector('header aside');
        if(aside.firstChild.nodeType===3)aside.firstChild.remove();
      }
      const start=typeof at==='string'?T(at):at;
      if(sheets.length)sfx('whoosh',start-.19,{g:.44});
      sheets.push({el,time:start});
      h('div','note',el,'结构示意');
      for(const im of el.querySelectorAll('img'))(window.PENDING||=[]).push(im.decode());
      const all=q=>typeof q==='string'?Array.from(el.querySelectorAll(q)):[q];
      const find=q=>{const item=all(q)[0];if(!item)throw Error('缺少 '+q+' in '+s.id+'/'+name);return item};
      const add=fn=>motion.push(fn);
      const timed=(q,a,b,op,step=0)=>{
        const items=all(q);
        if(!items.length) throw Error('无动画对象 '+q);
        items.forEach((o,i)=>add(t=>op(o,curve(t,a+i*step,b+i*step),t)));
      };
      const reveal=(q,a,b,step=0,dx=0,dy=24)=>timed(q,a,b,(o,p)=>{
        o.style.opacity=p;
        o.style.translate=`${dx*(1-p)}px ${dy*(1-p)}px`;
      },step);
      const wipeIn=(q,a,b,step=0)=>timed(q,a,b,(o,p)=>{
        o.style.clipPath=p===1?'none':`inset(0 ${(1-p)*100}% 0 0)`;
        o.style.opacity=Math.min(1,p*10);
      },step);
      const move=(q,a,b,x,y)=>timed(q,a,b,(o,p)=>{o.style.translate=`${x*p}px ${y*p}px`});
      const leave=(q,a,b)=>timed(q,a,b,(o,p)=>{o.style.opacity=1-p});
      // 先测量原位，再沿对应字段划线。每一次直接 seek 均重算状态，不依赖上次帧。
      function focus(q,a,b,color='var(--brand)',kind='line'){
        const box=find(q).getBoundingClientRect(),base=el.getBoundingClientRect();
        const ring=kind==='ring',x=box.left-base.left,y=box.top-base.top;
        const marker=h('div','pointer '+kind,el);
        Object.assign(marker.style,{left:(x-(ring?7:0))+'px',top:(y+(ring?-7:box.height+1))+'px',
          width:(box.width+(ring?14:0))+'px',height:(ring?box.height+14:7)+'px',color});
        add(t=>{
          marker.style.opacity=curve(t,a,a+.19)*(1-curve(t,b-.23,b));
          marker.style.transform=ring?`scale(${1.06-.06*curve(t,a,a+.38)})`:
            `scaleX(${.11+.89*curve(t,a,Math.min(b-.12,a+Math.max(.42,(b-a)*.66)))})`;
        });
      }
      const pulse=(q,a,b,color='var(--tint)')=>timed(q,a,b,(o,p,t)=>{
        const z=curve(t,a,a+.3)*(1-curve(t,b-.35,b));
        o.style.backgroundColor=z>0?`color-mix(in srgb, ${color} ${100*z}%, transparent)`:'';
      });
      function guide(q,steps,color){
        for(const [n,a,b] of steps)focus(all(q)[n],a,b,color);
      }
      const cue=(id,word)=>T(id,word);
      // 使用同一个元素的真实文字做反白选区。底色和字色总是同时切换。
      function select(q,a,b,ink='var(--brand)'){
        const items=all(q);
        if(!items.length)throw Error('缺少选区 '+q);
        for(const item of items){
          const key='_ranges';
          if(!item[key]){
            item[key]=[];
            add(t=>{
              const range=item[key].find(([from,to])=>t>=from&&t<to);
              item.classList.toggle('selected-part',!!range);
              if(range){
                item.style.setProperty('--ink',range[2]);
                const u=curve(t,range[0],range[0]+.24)*(1-curve(t,range[1]-.23,range[1]));
                item.style.setProperty('--pad',(u*5).toFixed(2)+'px');
              }else{
                item.style.removeProperty('--ink');item.style.removeProperty('--pad');
              }
            });
          }
          item[key].push([a,b,ink]);
        }
      }
      const pickRange=(q,events)=>events.forEach(([i,a,b,ink])=>select(all(q)[i],a,b,ink));
      const replace=(q,items)=>{
        const obj=find(q),old=obj.innerHTML;
        const order=items.slice().reverse();
        add(t=>{
          const current=order.find(([at])=>at<=t),value=current?current[1]:old;
          if(obj.innerHTML!==value)obj.innerHTML=value;
          obj.style.opacity=current?.length ? .3+.7*curve(t,current[0],current[0]+.27) : 1;
        });
      };
      return {el,find,all,add,timed,reveal,wipeIn,move,leave,focus,pulse,guide,cue,select,pickRange,replace};
    }
    return panel;
  }
  const fx=(sound,at,g=.74,p=0)=>sfx(sound,at,{g,p});
  const paper=(title,body)=>`<h2 class="head">${title}</h2><div class="work">${body}</div>`;
  const term=(name,explain)=>`<div class="gloss" data-gloss="${name}"><strong>${name}</strong><span>${explain}</span></div>`;
  return {shoot,when,glide,curve,progress,fx,paper,term,header};
})();
window.ENGINE={
  fonts:[['600 42px Han','蓝厅'],['750 64px Latin','B3'],['550 42px Code','01']],
  sceneFade:false,
  chrome(){
    const hud=document.querySelector('#hud');
    for(const [index,part] of L.scenes.entries()){
      if(!index)continue;
      const isChapter=!!part.chap, start=part.start, end=start+(isChapter?part.lead-.04:.49);
      const card=h('div','chapter',hud,isChapter?`<span>${part.chap[0]}</span><strong>${part.chap[1]}</strong>`:'');
      sfx(isChapter?'whoosh':'tick',start-.15,{g:isChapter?.56:.52});
      F(t=>{
        card.style.display=t<start-.32||t>=end?'none':'flex';
        const enter=Film.curve(t,start-.31,start+.04), exit=Film.curve(t,end-.37,end);
        card.style.clipPath=`inset(0 ${(1-enter)*100}% 0 ${exit*100}%)`;
        if(isChapter)card.children[1].style.translate=`${56*(1-Film.curve(t,start,start+.54))}px 0px`;
      });
    }
    const track=h('div','episode-track',hud);
    F(t=>{track.style.width=`${1920*Film.progress(t,0,L.total)}px`});
  },
  after(){
    const caption=document.querySelector('#caption');
    const creditsStart=L.scenes.find(s=>s.id==='credits').start;
    F(t=>{caption.style.display=t>=creditsStart+.05?'none':'flex'});
    for(const [i,s] of L.scenes.entries()){
      const section=document.getElementById('sc-'+s.id);
      const visibleFrom=s.chap?s.start+s.lead-.41:i?s.start+.075:0;
      F(t=>section.style.display=(t>=visibleFrom&&t<(i===L.scenes.length-1?Infinity:s.end+.055))?'block':'none');
    }
  }
};
