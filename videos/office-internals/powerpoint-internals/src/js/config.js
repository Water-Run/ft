// 来自第一集 tools/prepare.cjs、tools/film 和本集 src/design，重建后同步。
window.FILM={
  "episode": 5,
  "subject": "PowerPoint",
  "blocks": {
    "A1": {
      "cls": "titleA",
      "body": "<header><img class=\"\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\"><strong>Office 底层原理</strong><small>05</small>\n    <aside>PowerPoint<span><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"now\"></i></span></aside></header><div class=\"band\"></div><div class=\"splash\"><p>PowerPoint</p>\n      <h1>改了母版<br><em>谁会动？</em></h1><div class=\"file\">汇报.pptx</div></div>\n      <div class=\"art\"><div class=\"paper\"><div class=\"bar\">汇报.pptx<span>PowerPoint</span></div><div class=\"canvas\"><div class=\"slide\" style=\"aspect-ratio:32/18\">\n    \n    <div class=\"slideTitle\" style=\"top:5.555555555555555%;left:6.25%;width:87.5%;height:16.666666666666668%\">\n      蓝厅共31人。</div><div class=\"rule\" style=\"left:6.25%;top:50%;width:25%;height:1.3888888888888888%\"></div></div></div></div></div><img class=\"badge\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\">"
    },
    "A2": {
      "cls": "trace",
      "body": "<header><img class=\"\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\"><strong>Office 底层原理</strong><small>05</small>\n    <aside>PowerPoint<span><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"now\"></i></span></aside></header><h2 class=\"head\">第一页，沿着引用查找位置</h2><main class=\"main\"><div class=\"left\"><p class=\"eyebrow\">标题框距页顶</p><div class=\"slab\"><div class=\"rows\"><div><small>当前页</small>本页未指定</div><div><small>版式</small><b>2 厘米</b></div><div><small>母版</small>4 厘米</div></div></div></div>\n      <span class=\"arrow\"></span><div class=\"right\"><p class=\"eyebrow\">第一页　·　2 厘米</p><div class=\"slide\" style=\"aspect-ratio:32/18\">\n    \n    <div class=\"slideTitle\" style=\"top:11.11111111111111%;left:6.25%;width:87.5%;height:16.666666666666668%\">\n      蓝厅共31人。</div><div class=\"rule\" style=\"left:6.25%;top:50%;width:25%;height:1.3888888888888888%\"></div></div></div></main>"
    },
    "B1": {
      "cls": "titleB",
      "body": "<header><img class=\"\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\"><strong>Office 底层原理</strong><small>05</small>\n    <aside>PowerPoint<span><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"now\"></i></span></aside></header><h2>两个标题框起初都在同一高度</h2><div class=\"split\"><div><p>第一页</p><b>1 厘米</b><small>蓝厅共31人。</small></div><div><p>第二页</p><b>1 厘米</b><small>读书会安排</small></div></div>"
    },
    "B2": {
      "cls": "compare",
      "body": "<header><img class=\"\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\"><strong>Office 底层原理</strong><small>05</small>\n    <aside>PowerPoint<span><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"now\"></i></span></aside></header><h2 class=\"head\">母版标题框下移到 4 厘米处</h2><main class=\"main\"><section><p class=\"eyebrow\">第一页　·　沿用母版</p><div class=\"slab\"><div class=\"slide\" style=\"aspect-ratio:32/18\">\n    <div class=\"outline\" style=\"top:5.555555555555555%;left:6.25%;width:87.5%;height:16.666666666666668%\"></div>\n    <div class=\"slideTitle\" style=\"top:22.22222222222222%;left:6.25%;width:87.5%;height:16.666666666666668%\">\n      蓝厅共31人。</div><div class=\"rule\" style=\"left:6.25%;top:50%;width:25%;height:1.3888888888888888%\"></div></div></div><p class=\"hint\">标题框距页顶　4 厘米</p></section><section><p class=\"eyebrow\">第二页　·　本页指定</p><div class=\"slab\"><div class=\"slide\" style=\"aspect-ratio:32/18\">\n    \n    <div class=\"slideTitle\" style=\"top:5.555555555555555%;left:6.25%;width:87.5%;height:16.666666666666668%\">\n      读书会安排</div><div class=\"rule\" style=\"left:6.25%;top:50%;width:25%;height:1.3888888888888888%\"></div></div></div><p class=\"hint\">标题框距页顶　1 厘米</p></section></main>"
    },
    "IN": {
      "cls": "compare",
      "body": "<header><img class=\"\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\"><strong>Office 底层原理</strong><small>05</small>\n    <aside>PowerPoint<span><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"now\"></i></span></aside></header><h2 class=\"head\">两个标题框起初对齐</h2><main class=\"main\"><section><p class=\"eyebrow\">第一页</p><div class=\"slab\"><div class=\"slide\" style=\"aspect-ratio:32/18\">\n    \n    <div class=\"slideTitle\" style=\"top:5.555555555555555%;left:6.25%;width:87.5%;height:16.666666666666668%\">\n      蓝厅共31人。</div><div class=\"rule\" style=\"left:6.25%;top:50%;width:25%;height:1.3888888888888888%\"></div></div></div><p class=\"hint\">标题框距页顶　1 厘米</p></section><section><p class=\"eyebrow\">第二页</p><div class=\"slab\"><div class=\"slide\" style=\"aspect-ratio:32/18\">\n    \n    <div class=\"slideTitle\" style=\"top:5.555555555555555%;left:6.25%;width:87.5%;height:16.666666666666668%\">\n      读书会安排</div><div class=\"rule\" style=\"left:6.25%;top:50%;width:25%;height:1.3888888888888888%\"></div></div></div><p class=\"hint\">标题框距页顶　1 厘米</p></section></main>"
    },
    "OUT": {
      "cls": "finish",
      "body": "<header><img class=\"\" src=\"local/PowerPoint.svg\" alt=\"PowerPoint\"><strong>Office 底层原理</strong><small>05</small>\n    <aside>PowerPoint<span><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"now\"></i></span></aside></header><h2 class=\"head\">再打开文件时</h2><div class=\"reprise\">\n       <div><p>报名表</p><div class=\"location\"><span>A1　蓝厅</span><span>A2　蓝厅</span></div></div>\n       <div><p>通知</p><div class=\"words\"><span>蓝厅共</span><span>31</span><span>人。</span></div></div>\n       <div><p>汇报标题</p><strong>蓝厅共31人。</strong></div></div>"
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
