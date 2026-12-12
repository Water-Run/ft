'use strict';
module.exports = function packageView({d,icon,label,stacked}){
  const {original:a,broken:b,fixed:c}=d, leaf=p=>p.split('/').at(-1);
  const files=[a.main, a.rels, a.path];
  const line=(a,b,c)=>`<div class="link"><small>${a}</small><code>${b}</code><strong>${c}</strong></div>`;
  return {
    subject:'Office Open XML',brand:'Office',badge:'Excel',filename:`<span class="suite">${icon('Word')}${icon('Excel')}${icon('PowerPoint')}</span>`,
    title:['解压后','先读哪个？'],
    art:`<div class="paper"><div class="bar">${d.name}<span>Excel</span></div>
      <div class="tree">${[d.parts[0],d.parts[1],...files].map((f,i)=>`<p class="${i===4?'lit':''}"><span></span><code>${f}</code></p>`).join('')}</div></div>`,
    contrast:'工作表的名字，和谁对得上？',
    pair:[['工作簿里的表名',a.tab,`关系编号　${a.rid}`],['包里的工作表文件',leaf(a.path),'工作表部件']],
    trace:['同一个关系编号，先看它写在哪儿',`<div class="paths">
      <div class="link legend"><span>从哪里查</span><span>本地编号</span><span>目标部件</span></div>
      ${line('整个文件包',a.root_id,a.main)}${line('工作簿中的“'+a.tab+'”',a.rid,a.path)}
      <p class="hint">工作簿的关系文件　<code>${a.rels}</code></p></div>`,'b9'],
    compare:['改名后，沿着关系再走一次', [b,c].map(x=>label(x.found?'同时修正关系':'仍用原来的关系',
      stacked([['实际文件',`<code>${leaf(x.declared)}</code>`],['目标文件',`<code>${leaf(x.target)}</code>`],['沿关系查找',`<b>${x.found?'找到工作表':'目标缺失'}</b>`]]),`表名　${x.tab}　 /　关系编号　${x.rid}`)).join(''),'c8'],
    css:`
    .tree{padding:25px 0}.tree p{display:flex;align-items:center;height:79px;gap:22px;padding:0 34px}
    .tree span{width:35px;height:42px;background:var(--mid);clip-path:polygon(0 0,70% 0,100% 30%,100% 100%,0 100%)}
    .tree code{font-size:32px}.lit{background:var(--tint);color:var(--brand)}.paths{width:100%}
    .link{display:grid;grid-template-columns:535px 295px 1fr;align-items:center;background:white;padding:35px 50px;margin-bottom:18px}
    .link strong{font:600 46px Code;color:var(--brand)}.link code{font-size:50px}.link small{font-size:45px}
    .link.legend{background:transparent;font-size:35px;color:#465570;padding-block:0}.paths .hint{padding-left:50px}
    .paths>.link:nth-child(3){background:var(--tint)}.split b{font-size:88px}`
  };
};
