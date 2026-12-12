'use strict';
module.exports = function sheet({d,grid,arrow,label,stacked}){
  const {cells,formula,result,saved,rows} = d;
  if (+cells.B1.v + +cells.B2.v !== result || saved+1!==result) throw Error('核对人数');
  const seats = full=>Array.from({length:result},(_,i)=>`<i class="${i===saved?(full?'added':'waiting'):''}"></i>`).join('');
  const chairPlan = full=>`<div class="seating"><div><p>${rows[0][0]}　/　读书会</p>
    <strong>${full?result:saved}<small> 人${full?'':'？'}</small></strong>
    <code>${full?sum+' = '+result:sum}</code></div><div class="seats">${seats(full)}</div></div>`;
  const sum = `${cells.B1.v} + ${cells.B2.v}`;
  const read = (n,desc) => `<p class="sum">${sum}</p><div class="big">${n}</div><p>${desc}</p>`;
  return {
    subject:'Excel',brand:'Excel',badge:'Excel',filename:d.book+'　/　报名',
    title:[sum,'合计多少？'],art:grid(rows,'B3',formula),
    contrast:'同一张报名表，怎么差了一个人？',
    pair:[['直接读取文件',`${saved} 人`,'读取时保留旧结果'],['Excel 完整重算',`${result} 人`,sum]],
    trace:['合计格里，算式和结果分别保存',`<div class="left">${grid(rows,'B3',formula)}</div>${arrow}
      <div class="right"><p class="eyebrow">B3　工作表里的记录</p><div class="slab tint">
      <div class="block"><small>公式</small><code>&lt;f&gt;<em>${cells.B3.f}</em>&lt;/f&gt;</code></div>
      <div class="block"><small>已存的结果</small><code>&lt;v&gt;<em>${cells.B3.v}</em>&lt;/v&gt;</code></div></div>
      <p class="hint">补报后　·　重算前</p></div>`,'c2'],
    compare:['两种读法，输入完全相同', label('只读缓存',read(saved,'B3 留下的旧结果'))+
      label('在 Excel 里重算',read(result,'按当前人数求和')),'c5'],
    bookends:[
      ['chairs','<h2 class="head">合计格里少了一个人</h2>'+chairPlan(false),'o4'],
      ['chairs confirmed','<h2 class="head">按新名单重算</h2>'+chairPlan(true),'d2']
    ],
    css:`.seating{position:absolute;inset:347px 112px 203px;display:grid;grid-template-columns:41% 1fr;align-items:center}
      .seating strong{font-size:176px;display:block;line-height:1.5;color:var(--brand)}.seating small{font-size:84px}
      .seating code{font-size:55px}.seats{display:grid;grid-template-columns:repeat(8,1fr);gap:37px 28px;padding:58px;background:var(--tint);border-radius:20px}
      .seats i{width:74px;height:72px;background:var(--brand);border-radius:16px 16px 10px 10px;border-bottom:12px solid #003d30;position:relative}
      .seats i:after{content:"";position:absolute;bottom:2px;left:7px;right:7px;height:9px;border-radius:6px;background:#a2dcca}
      .seats i.waiting{background:transparent;border:4px dashed #365e54}.seats i.waiting:after{display:none}
      .seats i.added{outline:7px solid var(--brand);outline-offset:9px}
      .block{display:flex;flex-direction:column;gap:12px;padding:18px 0}.block code{font-size:48px}
      .block small{color:#43536b;font-size:36px}.block+.block{border-top:2px solid #adcec3}
      .compare .big{font-size:172px}.compare p.sum{font:600 55px Code}.art .matrix i:not(:nth-child(-n+3)),.art .matrix span{height:79px}.art .tab{padding-top:9px;padding-bottom:7px}
      .trace .tab{display:none}.trace .matrix span,.trace .matrix i:not(:nth-child(-n+3)){height:89px}`
  };
};
