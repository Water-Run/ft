'use strict';
module.exports = function packageView({d}) {
  const {original:a,broken:b,fixed:c}=d;
  const leaf=p=>p.split('/').at(-1);
  const main=leaf(a.main), sheet=leaf(a.path);
  if (a.rid!==a.root_id || b.found || !c.found || b.declared!==c.declared) throw Error('核对关系实验');
  // 视图从包的根关系开始。三份文件按阅读路径抽出，不把相对地址误作 ZIP 根路径。
  function archive() {
    const document=(x,y,deg,name,tone,key)=>`<g transform="translate(${x} ${y}) rotate(${deg})">
      <path d="M0 26Q0 0 26 0H475L552 77V396H0Z" fill="${tone}" stroke="#574674" stroke-width="4"/>
      <path d="M475 0V51Q475 77 501 77H552" fill="#e4d8f5" stroke="#574674" stroke-width="4"/>
      ${key?'':'<path d="M49 43L32 61L49 79M92 43L109 61L92 79M78 34L62 88" fill="none" stroke="#633ba0" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'}
      <text x="137" y="76" class="leaf">${name}</text>
      ${key?`<path d="M43 139H197M227 139H420M43 189H122M150 189H330M43 239H252" stroke="#d2c3ee" stroke-width="16" stroke-linecap="round"/>`:''}</g>`;
    const zipper=Array.from({length:10},(_,i)=>{
      const x=135+i*40,y=519-i*2.7;
      return `<path d="M${x} ${y}h18v29h-18z M${x+20} ${y+18}h18v31h-18z" fill="#fff1b7" stroke="#5c4019" stroke-width="3"/>`;
    }).join('');
    return `<svg class="archive" viewBox="0 0 900 790" role="img" aria-label="拉开压缩包，抽出包的关系文件、工作簿和工作表">
      <path d="M74 246Q69 208 107 202L313 167Q355 162 374 181L410 211L748 161Q793 157 801 203L846 620L146 717Z" fill="#d79524" stroke="#8a5c17" stroke-width="5"/>
      ${document(168,133,-11,d.entry,'#eeeaf9',false)}
      ${document(197,225,-7,main,'#f9f6ff',false)}
      ${document(219,317,-4,sheet,'#fff',true)}
      <path d="M56 429Q50 392 89 390L291 376Q331 373 357 403L397 449L792 423Q837 420 835 465L824 660Q821 701 779 704L183 752Q132 757 119 712Z" fill="#c78912" stroke="#81560e" stroke-width="5"/>
      <path d="M47 411Q40 374 81 372L283 358Q318 355 345 384L387 429L788 405Q838 402 830 449L812 641Q809 682 767 685L173 733Q129 738 114 696Z" fill="#ffcf56" stroke="#95691b" stroke-width="5"/>
      <path d="M65 401Q65 386 89 385L284 371Q309 369 335 394L380 444L794 419" fill="none" stroke="#ffeb96" stroke-width="11" stroke-linecap="round"/>
      <path d="M128 520L540 492L545 540L132 571Z" fill="#80562b"/>
      ${zipper}
      <path d="M534 491L776 447M546 534L778 560" stroke="#a86e14" stroke-width="21" stroke-dasharray="12 8" fill="none"/>
      <g transform="translate(530 478) rotate(-4)"><rect width="105" height="76" rx="23" fill="#443653"/>
        <rect x="7" y="6" width="91" height="59" rx="16" fill="#eff0fc"/>
        <rect x="31" y="18" width="46" height="48" rx="9" fill="#665a75"/>
        <path fill="#f8f7ff" stroke="#453652" stroke-width="6" fill-rule="evenodd" d="M37 47H71L94 166Q95 178 82 178H19Q10 178 13 166Z M45 112H65L70 153H37Z"/>
      </g>
      <text x="179" y="670" transform="rotate(-4 179 670)" class="ziplabel">ZIP</text>
      </svg>`;
  }
  const file=(name,tone='')=>`<div class="xml-page ${tone}"><em>&lt;/&gt;</em><code>${name}</code></div>`;
  const heading=`<div class="splash"><p>Office Open XML</p>
    <h1>解压之后<br><em>先读哪个？</em></h1><div class="file">${d.name}　/　文件包</div></div>`;
  const hop=(role,id,path,desc)=>`<div class="hop"><div><span>${role}</span><code>${id}</code></div>
     <svg viewBox="0 0 100 42"><path d="M0 21H88M70 3L90 21L70 39" fill="none" stroke="#693fa4" stroke-width="7"/></svg>
     <div class="target">${file(path)}<span>${desc}</span></div></div>`;
  const fix=x=>`<section class="${x.found?'ok':'miss'}">
    <h3>${x.found?'修正目标后':'只改文件名和类型表'}</h3>
    <p>包里的文件</p>${file(leaf(x.declared))}
    <div class="wire"><i></i><strong>${x.found?'目标匹配':'找不到旧文件'}</strong></div>
    <p>关系指向</p><code>${leaf(x.target)}</code>
  </section>`;
  const pkg='package';
  return {
    subject:'Office Open XML',brand:'Office',
    palette:['#6941a0','#37285b','#eee7fa','#f6bf3f'],
    custom:{
      A1:[`${pkg} packed`,heading+archive()],
      A2:[`${pkg} travel`,`<h2 class="head">同一个编号，为什么指向不同文件？</h2>
        <main class="itinerary">${hop('包的关系',a.root_id,a.main,'工作簿')}${hop('工作簿的关系',a.rid,a.path,'工作表')}</main>`,'b9'],
      B1:[`${pkg} unwrap`,`<h2 class="head">“${a.tab}”在哪里？</h2>
        <div class="unpacked"><div class="tab-name"><span>表名</span><b>${a.tab}</b><code>${a.rid}</code></div>
        <div class="list">${file(d.entry)}${file(main)}${file(sheet)}</div></div>`],
      B2:[`${pkg} repair`,`<h2 class="head">文件已经改名，关系还指向哪里？</h2>
        <div class="fix">${fix(b)}${fix(c)}</div>`,'c8']
    },
    bookends:[
      [`${pkg} package-in`,`<h2 class="head">表名会是文件名吗？</h2><div class="catalogue">
        <div class="wrap-name"><p>${a.file}</p><strong>${a.tab}</strong><p>工作表名称</p></div>
        <div class="list">${[d.types,d.entry,a.main,a.path].map(x=>file(x)).join('')}</div></div>`,'o3'],
      [`${pkg} package-out`,`<h2 class="head">表名没变，关系指到了新文件</h2><div class="route-end">
        <div><span>工作簿中的表名</span><strong>${c.tab}</strong><code>${c.rid}</code></div>
        <b>→</b><div><span>工作表文件</span>${file(leaf(c.path))}</div><b>→</b>
        <div><span>第一格</span><strong>${c.readback}</strong></div></div>`,'d3']
    ],
    css:`
    .package{background:#fffbf1;color:#2c2443}
    .package header aside i{background:#ddd7e8}.package header aside i.now{background:var(--brand)}
    .packed header aside{font-size:0}.packed .note{left:112px;right:auto}
    .packed .splash{top:273px}.packed .file:before{background:#d29a18}
    .archive{position:absolute;top:143px;right:66px;width:963px;height:845px}
    .archive .leaf{font:640 42px Code;fill:#372858}
    .ziplabel{font:800 86px Latin;fill:#604019;letter-spacing:3px}
    .package .head{font-size:77px}.package code{font-size:43px;color:#392958}
    .xml-page{background:white;border:3px solid #c8b8dd;border-radius:13px;display:flex;padding:24px 31px;align-items:center;gap:24px;width:fit-content;position:relative}
    .xml-page em{font:700 40px Code;color:var(--brand)}
    .itinerary{position:absolute;top:350px;left:112px;right:112px;display:grid;gap:26px}
    .hop{display:grid;grid-template-columns:414px 130px 1fr;gap:38px;align-items:center;background:#f1eafa;padding:28px 45px;border-radius:22px}
    .hop:first-child{background:#ffebaf}.hop>div:first-child{display:grid;gap:10px}
    .hop span,.route-end span{font-size:36px;color:#54456a}
    .hop>div:first-child code{font-size:52px;font-weight:720}
    .hop .target{display:flex;align-items:center;justify-content:space-between}
    .hop .target code{font-size:41px}.hop .target .xml-page{padding:24px 24px}
    .unwrap{background:#352753;color:#fff}.unwrap header small,.unwrap header aside,.unwrap .note{color:#f6efdf}
    .unwrap header img{background:#fffbf1;border-radius:10px;padding:5px}
    .unwrap header aside i{background:#847399}.unwrap header aside i.now{background:#ffd35b}
    .unpacked,.catalogue{position:absolute;left:112px;right:112px;top:323px;display:flex;align-items:center;justify-content:space-between;height:555px}
    .tab-name,.wrap-name{display:grid;gap:32px}.tab-name b,.wrap-name strong,.route-end strong{font-size:143px;line-height:1.28}
    .tab-name b{color:#ffd35b}.tab-name code{font-size:53px;color:#ebdfff}
    .list{display:grid;gap:24px;width:985px;background:#ffd56a;padding:42px 49px;border-radius:20px}
    .list .xml-page{width:100%}
    .package-in .list{width:1080px;padding:34px 37px;gap:14px}.package-in .xml-page{padding:13px 30px}
    .wrap-name p{font-size:42px}.wrap-name strong,.route-end strong{color:var(--brand)}
    .fix{position:absolute;left:112px;right:112px;top:325px;display:grid;grid-template-columns:1fr 1fr;gap:45px}
    .fix section{background:#f3eef8;padding:26px 52px;border-radius:22px}
    .fix h3{font-size:49px;margin-bottom:25px}.fix p{font-size:33px;color:#494059;margin-bottom:10px}
    .fix .xml-page{padding:12px 30px}.fix .ok{background:#fff0ba}
    .wire{display:flex;align-items:center;gap:32px;font-size:36px;height:91px;margin:0 0 8px 40px}
    .wire i{height:85px;border-left:7px solid #6941a0}
    .miss .wire i{border-left:7px dashed #955626}.miss .wire{color:#863a17}
    .ok .wire{color:var(--brand)}.fix section>code{font-size:53px}
    .route-end{position:absolute;top:350px;left:112px;right:112px;display:flex;align-items:center;justify-content:space-between;
      background:#ffe8a3;border-radius:26px;padding:56px 76px}
    .route-end>div{display:grid;gap:25px;align-items:center}
    .route-end strong{font-size:108px}.route-end>b{font-size:86px}
    `
  };
};
