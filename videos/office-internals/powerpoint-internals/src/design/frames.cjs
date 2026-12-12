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
    css:`.canvas{background:var(--tint);padding:55px 35px;height:calc(100% - 90px)}.slide{position:relative;background:white;width:100%;container-type:inline-size}
      .slideTitle,.outline,.rule{position:absolute}.slideTitle{font-size:5.5cqw;display:flex;align-items:center;justify-content:center;outline:3px dashed var(--brand);color:#162139;font-weight:650}
      .outline{outline:3px dashed #bcc5d0}.rule{background:#c43e1c}.compare .main{top:324px}.compare .main>section .slab{padding:0;background:transparent}
      .compare .hint{margin-top:14px}.compare .eyebrow{margin-bottom:14px}.trace .main{align-items:flex-start}
      .trace .rows>div{min-height:105px;padding:0 18px}.trace .rows>div:nth-child(2){background:var(--tint);padding:0 18px}
      .trace .arrow{margin-top:240px}.trace .slab{padding:46px 38px}`
  };
};
