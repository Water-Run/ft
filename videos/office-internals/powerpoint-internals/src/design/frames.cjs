'use strict';
module.exports = function slides({d,label,stacked,arrow}){
  const [initial,moved,layout] = d.versions.map(v=>v.pages);
  const [w,h] = d.size;
  const g = d.geometry;
  const slide = (item,ghost=false)=>`<div class="slide" style="aspect-ratio:${w}/${h}">
    ${ghost?`<div class="outline" style="top:${initial[0].cm*100/h}%;left:${g.x*100/w}%;width:${g.width*100/w}%;height:${g.height*100/h}%"></div>`:''}
    <div class="slideTitle" style="top:${item.cm*100/h}%;left:${g.x*100/w}%;width:${g.width*100/w}%;height:${g.height*100/h}%">
      ${item.title}</div><div class="rule" style="left:${g.x*100/w}%;top:${item.ruleCm*100/h}%;width:${g.barWidth*100/w}%;height:${g.barHeight*100/h}%"></div></div>`;
  return {
    subject:'PowerPoint',brand:'PowerPoint',badge:'PowerPoint',filename:d.versions[0].name,
    title:['改了母版','谁会动？'],
    art:`<div class="paper"><div class="bar">${d.versions[0].name}<span>PowerPoint</span></div><div class="canvas">${slide(initial[0])}</div></div>`,
    contrast:'两个标题框起初都在同一高度',
    pair:initial.map((p,i)=>[`第${i?'二':'一'}页`,`${p.cm} 厘米`,p.title]),
    trace:['第一页，沿着引用查找位置',`<div class="left"><p class="eyebrow">标题框距页顶</p><div class="slab">${stacked([
      ['当前页','本页未指定'],['版式',`<b>${layout[0].cm} 厘米</b>`],['母版',`${moved[0].cm} 厘米`]])}</div></div>
      ${arrow}<div class="right"><p class="eyebrow">第一页　·　${layout[0].cm} 厘米</p>${slide(layout[0])}</div>`,'c5'],
    compare:[`母版标题框下移到 ${moved[0].cm} 厘米处`,
      moved.map((p,i)=>label(`第${i?'二':'一'}页　·　${i?'本页指定':'沿用母版'}`,slide(p,!i),`标题框距页顶　${p.cm} 厘米`)).join(''),'b6'],
    bookends:[
      ['compare',`<h2 class="head">两个标题框起初对齐</h2><main class="main">${initial.map((p,i)=>label(`第${i?'二':'一'}页`,slide(p),`标题框距页顶　${p.cm} 厘米`)).join('')}</main>`,'o5'],
      ['finish',`<h2 class="head">再打开文件时</h2><div class="reprise">
       <div><p>报名表</p><div class="location">${d.recap.cells.map(cell=>`<span>${cell}　${d.recap.shared}</span>`).join('')}</div></div>
       <div><p>通知</p><div class="words">${d.recap.runs.map(piece=>`<span>${piece}</span>`).join('')}</div></div>
       <div><p>汇报标题</p><strong>${d.recap.title}</strong></div></div>`,'e9']
    ],
    css:`.reprise{position:absolute;inset:331px 112px 196px;display:grid;grid-template-columns:1fr 1fr;gap:28px 54px}
      .reprise p{font-size:36px;color:#3f4b59;margin-right:50px}.reprise>div{display:flex;align-items:center}
      .reprise>div:last-child{grid-column:1/3;border-top:4px solid #c7ced7}.reprise strong{font-size:147px;letter-spacing:-5px;color:var(--brand)}
      .location,.words{display:flex;gap:10px}.location span,.words span{padding:18px 25px;font-size:50px;background:#d8f3e8;color:#086747}
      .words span{background:#e1ecff;color:#164fae}.words span:nth-child(2){font-weight:850}
      .canvas{background:var(--tint);padding:55px 35px;height:calc(100% - 90px)}.slide{position:relative;background:white;width:100%;container-type:inline-size}
      .slideTitle,.outline,.rule{position:absolute}.slideTitle{font-size:5.5cqw;display:flex;align-items:center;justify-content:center;outline:3px dashed var(--brand);color:#162139;font-weight:650}
      .outline{outline:3px dashed #bcc5d0}.rule{background:#c43e1c}.compare .main{top:324px}.compare .main>section .slab{padding:0;background:transparent}
      .compare .hint{margin-top:14px;width:fit-content}.compare .eyebrow{margin-bottom:14px}.trace .main{align-items:flex-start}
      .trace .rows>div{min-height:105px;padding:0 18px}.trace .rows>div:nth-child(2){background:var(--tint);padding:0 18px}
      .trace .arrow{margin-top:240px}.trace .slab{padding:46px 38px}`
  };
};
