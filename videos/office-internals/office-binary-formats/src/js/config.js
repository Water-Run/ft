// 来自第一集 tools/prepare.cjs、tools/film 和本集 src/design，重建后同步。
window.FILM={
  "episode": 1,
  "subject": "传统二进制格式",
  "blocks": {
    "A1": {
      "cls": "classic old-title",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>01</small>\n    <aside>传统二进制格式<span><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><div class=\"old-field\"></div>\n        <div class=\"splash\"><p>传统 Office 二进制格式</p><h1>两个“蓝厅”<br><em>存了几遍？</em></h1>\n        <div class=\"file\">Excel 97–2003　/　报名.xls</div></div>\n        <div class=\"old-art\"><div class=\"old-file\">\n    <svg viewBox=\"0 0 520 660\" aria-hidden=\"true\">\n      <path fill=\"#062942\" d=\"M24 26H396L518 148V658H24Z\"/>\n      <path fill=\"#b1c2d4\" stroke=\"#143653\" stroke-width=\"12\" d=\"M8 8H363L495 140V633H8Z\"/>\n      <path fill=\"#fff\" d=\"M14 14H358L476 146V615H14Z\"/>\n      <path fill=\"#7289a4\" d=\"M340 20h24l126 126v26H340z\"/>\n      <path fill=\"#e4edf7\" stroke=\"#143653\" stroke-width=\"12\" d=\"M358 11V145H492Z\"/>\n    </svg>\n    <div class=\"file-ext\">.xls</div><div class=\"bits \"><div><i class=\"bit1\">1</i><i class=\"bit1\">1</i><i class=\"bit0\">0</i><i class=\"bit1\">1</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i></div><div><i class=\"bit1\">1</i><i class=\"bit1\">1</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit1\">1</i><i class=\"bit1\">1</i><i class=\"bit1\">1</i><i class=\"bit1\">1</i></div><div><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit1\">1</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit0\">0</i><i class=\"bit1\">1</i></div></div>\n    <div class=\"hex-stamp\">D0 CF 11</div>\n  </div><div class=\"win\"><div class=\"toolbar\"><span class=\"square\"></span>报名.xls<span class=\"sys\">×</span></div><div class=\"readout\"><div><span>A1</span><b>蓝厅</b></div><div><span>A2</span><b>蓝厅</b></div></div></div><svg class=\"pixel-hand\" viewBox=\"0 0 23 30\" shape-rendering=\"crispEdges\" aria-hidden=\"true\">\n    <path d=\"M2 2v24l6-6 4 9 5-2-4-9h8z\" fill=\"#fff\" stroke=\"#0e253a\" stroke-width=\"1.6\" stroke-linejoin=\"miter\"/></svg></div>"
    },
    "A2": {
      "cls": "classic old-trace",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>01</small>\n    <aside>传统二进制格式<span><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">沿着记录，找到“蓝厅”</h2>\n        <div class=\"record-flow\"><div class=\"source\"><div class=\"win\"><div class=\"toolbar\"><span class=\"square\"></span>Workbook　工作簿数据流<span class=\"sys\">×</span></div><div class=\"readout\">\n        <div class=\"record labels\"><span>地址</span><span>行号与列号</span><span>末四字节</span></div>\n        <div class=\"record\"><b>A1</b><code>00 00 00 00</code><code class=\"match\">00 00 00 00</code></div><div class=\"record\"><b>A2</b><code>01 00 00 00</code><code class=\"match\">00 00 00 00</code></div></div></div></div>\n        <svg class=\"join\" viewBox=\"0 0 190 340\"><path d=\"M0 156H80V292H0M80 170H164\" fill=\"none\" stroke=\"#006b66\" stroke-width=\"9\"/>\n        <path d=\"M190 170L151 147V193Z\" fill=\"#006b66\"/></svg>\n        <div class=\"destination\"><p>文字表　编号 0</p><b>蓝厅</b><code>DD 84 85 53</code></div></div>\n        <div class=\"read-key\">记录节选　·　每两位十六进制数表示一个字节</div>"
    },
    "B1": {
      "cls": "classic negative",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>01</small>\n    <aside>传统二进制格式<span><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">屏幕上有两处，文件里呢？</h2>\n        <div class=\"duo\"><div class=\"word-window\"><div class=\"win\"><div class=\"toolbar\"><span class=\"square\"></span>报名.xls　/　A1<span class=\"sys\">×</span></div><div class=\"readout\"><strong>蓝厅</strong><code>00 00 00 00</code></div></div></div><div class=\"word-window\"><div class=\"win\"><div class=\"toolbar\"><span class=\"square\"></span>报名.xls　/　A2<span class=\"sys\">×</span></div><div class=\"readout\"><strong>蓝厅</strong><code>00 00 00 00</code></div></div></div></div>"
    },
    "B2": {
      "cls": "classic binary-compare",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>01</small>\n    <aside>传统二进制格式<span><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">从第一行到第二行，哪个字节变了？</h2>\n        <div class=\"ribbons\"><div class=\"legend\"><span>地址</span><span>类型</span><span>长度</span><span>行号</span><span>列号</span><span>格式编号</span><span class=\"same\">文字编号</span></div>\n        <div class=\"ribbon\"><b>A1</b><code class=\"\">FD</code><code class=\"\">00</code><code class=\"\">0A</code><code class=\"\">00</code><code class=\"delta\">00</code><code class=\"\">00</code><code class=\"\">00</code><code class=\"\">00</code><code class=\"\">11</code><code class=\"\">00</code><code class=\"same\">00</code><code class=\"same\">00</code><code class=\"same\">00</code><code class=\"same\">00</code></div><div class=\"ribbon\"><b>A2</b><code class=\"\">FD</code><code class=\"\">00</code><code class=\"\">0A</code><code class=\"\">00</code><code class=\"delta\">01</code><code class=\"\">00</code><code class=\"\">00</code><code class=\"\">00</code><code class=\"\">11</code><code class=\"\">00</code><code class=\"same\">00</code><code class=\"same\">00</code><code class=\"same\">00</code><code class=\"same\">00</code></div><div class=\"brace\"><span>行号变化</span><span>编号相同</span></div></div>"
    },
    "IN": {
      "cls": "classic negative series-start",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>01</small>\n    <aside>传统二进制格式<span><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><div class=\"splash\"><p>Office 底层原理</p><h1>按下保存<em>之后</em></h1>\n        <div class=\"file\">报名表　/　通知　/　演示文稿</div></div>\n        <div class=\"save-key\"><div class=\"win\"><div class=\"toolbar\"><span class=\"square\"></span>读书会<span class=\"sys\">×</span></div><div class=\"readout\"><b>蓝厅</b></div><div class=\"save-line\"><span>保存</span></div></div><svg class=\"pixel-hand\" viewBox=\"0 0 23 30\" shape-rendering=\"crispEdges\" aria-hidden=\"true\">\n    <path d=\"M2 2v24l6-6 4 9 5-2-4-9h8z\" fill=\"#fff\" stroke=\"#0e253a\" stroke-width=\"1.6\" stroke-linejoin=\"miter\"/></svg></div>"
    },
    "OUT": {
      "cls": "classic binary-out",
      "body": "<header><img class=\"\" src=\"local/Office.svg\" alt=\"Office\"><strong>Office 底层原理</strong><small>01</small>\n    <aside>传统二进制格式<span><i class=\"now\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i><i class=\"\"></i></span></aside></header><h2 class=\"head\">同一份报名表，两种存法</h2>\n        <div class=\"format-pair\">\n        <section><div class=\"win\"><div class=\"toolbar\"><span class=\"square\"></span>报名.xls<span class=\"sys\">×</span></div><div class=\"readout\"><p>Workbook</p><code>00 00 00 00</code><b>蓝厅</b></div></div></section>\n        <section><h3>报名.xlsx</h3><p>Office Open XML</p><code>xl/worksheets/sheet1.xml</code><code>xl/workbook.xml</code></section>\n        </div>"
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
