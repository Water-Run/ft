'use strict';
module.exports = function word({d,label}){
  const [a,b,c] = d.versions;
  const sentence = x => `<div class="sentence">${x.runs.map(r=>`<span style="font-weight:${r.bold?850:460};color:#${r.rgb}">${r.text}</span>`).join('')}</div>`;
  const sample = (x,doc,local) => `<p>段落样式　<em>${doc}</em></p>${sentence(x)}<p>${local}</p>`;
  return {
    subject:'Word',brand:'Word',badge:'Word',filename:a.name+'　/　正文',
    title:['加粗以后','原句呢？'],
    art:`<div class="paper"><div class="bar">${a.name}<b>Word</b></div>
      <div class="ruler"></div><div class="doc"><div class="tools"><strong>B</strong><i>I</i><u>U</u><span>${d.style}</span></div>${sentence(a)}</div></div>`,
    contrast:'同一句通知，文件里怎么写？',
    pair:[['文档中',d.title,'一段正文'],['正文文件中',`${d.count} 个片段`,'数字有独立的加粗设置']],
    trace:['按顺序拼起三个文字片段',`<div class="parts"><p class="eyebrow">一个段落　<code>word/document.xml</code></p>
      <div class="strip">${a.runs.map(r=>`<div class="${r.bold?'middle':''}"><small>${r.bold?'单独加粗':'常规'}</small>
      <strong>${r.text}</strong><code>&lt;w:t&gt;${r.text}&lt;/w:t&gt;</code></div>`).join('')}</div>
      <div class="whole"><span>合并文字</span>${sentence(a)}</div></div>`,'a10'],
    compare:['段落改绿，数字跟着变吗？',label('数字只设粗体',sample(b,'绿色','颜色沿用段落样式'))+
        label('数字另设蓝色',sample(c,'绿色','颜色取自文字片段')),'c4'],
    bookends:[
      ['letter',`<h2 class="head">一份只有一句话的通知</h2><div class="stationery"><p>${a.name}</p>${sentence(a)}</div>`,'o3'],
      ['letter',`<h2 class="head">三个片段，一句完整的通知</h2><div class="stationery">
        <p class="runs">${c.runs.map(r=>`<span>${r.text}</span>`).join('')}</p>${sentence(c)}</div>`,'d2']
    ],
    css:`.stationery{position:absolute;inset:347px 112px 210px;border-left:18px solid var(--brand);padding:66px 90px;background:white}
      .letter .sentence{font-size:149px;margin-top:41px}.runs{display:flex;gap:12px}.runs span{padding:6px 30px;background:var(--tint);color:#184a94}
      .sentence{white-space:nowrap;font-size:83px;line-height:1.4;letter-spacing:-2px}
      .doc{padding:46px 52px}.ruler{margin:33px auto 0;width:86%;height:24px;border-top:2px solid #98a9c0;border-bottom:2px solid #98a9c0}
      .tools{display:flex;align-items:center;gap:36px;margin-bottom:53px;font-size:36px;color:#3c526c}
      .tools strong{font-size:39px;padding:5px 20px;background:var(--tint);color:var(--brand)}.tools span{margin-left:auto;font-size:30px}
      .art .sentence span:nth-child(2){background:var(--tint);padding:0 5px}.parts{width:100%}.strip{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:22px}
      .strip>div{background:white;padding:32px 36px;display:grid;gap:8px}.strip small{font-size:33px;color:#44556b}
      .strip strong{font-size:87px;font-weight:470;color:var(--brand)}.strip code{font-size:35px}
      .strip .middle{background:var(--tint)}.middle strong{font-weight:850}
      .whole{display:flex;align-items:center;gap:72px;margin-top:33px}.whole>span{font-size:39px;color:#41536a}
      .compare .sentence{margin:40px 0;font-size:94px}.compare em{color:#107c41}.split b{font-size:84px}`
  };
};
