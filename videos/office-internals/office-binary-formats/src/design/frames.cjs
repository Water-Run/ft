'use strict';
module.exports = function binary({d,grid,arrow,label,stacked}){
  const [first,second] = d.labels, words=d.sst.text;
  const index = x => x.hex.split(' ').slice(-4).join(' ');
  const record = x => `<div><strong>${x.cell}</strong><code>${x.hex.split(' ').slice(4,8).join(' ')}</code><code class="key">${index(x)}</code></div>`;
  const bytes = x => `<div class="rows">${record(x)}</div>`;
  return {
    subject:'传统二进制格式',brand:'Office',badge:'Excel',filename:d.book+'　/　'+d.format,
    title:['两个“蓝厅”','存了几遍？'],art:grid(d.rows,first.cell),
    contrast:'两处相同的文字，需要写两份吗？',
    pair:[['工作表里',`${words}　${words}`,`${first.cell} 和 ${second.cell}`],['工作簿的文字表里',words,`编号 ${first.index}　·　共用一项`]],
    trace:['两条记录，指向同一份文字',`<div class="left" style="flex:1.8"><p class="eyebrow">${d.stream}　工作簿数据流</p>
      <div class="slab"><div class="guide"><small>地址</small><small>行号与列号</small><small>文字编号</small></div>
      ${bytes(first)}${bytes(second)}</div><p class="hint">记录节选　·　每组两位数表示一个字节</p></div>
      ${arrow}<div class="right"><p class="eyebrow">文字表</p><div class="slab tint"><div class="hint">编号 ${first.index}</div>
      <div class="big">${words}</div></div></div>`,'b5'],
    compare:['同一列，下一行',d.labels.map(x=>label(`${x.cell}　单元格记录`,stacked([['行号',`<b>${x.row}</b>`],['列号',`<b>${x.col}</b>`],['文字编号',`<code>${index(x)}</code>`]]), `查到的文字　${words}`)).join(''),'b3'],
    css:`.guide,.trace .rows>div{display:grid;grid-template-columns:140px 1fr 1fr;gap:20px;align-items:center}
      .guide{color:#53637a;font-size:43px}.key{color:var(--brand);font-weight:780}.art .matrix span,.art .matrix i:not(:nth-child(-n+3)){height:145px}`
  };
};
