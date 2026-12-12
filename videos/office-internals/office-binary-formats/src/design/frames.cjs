'use strict';
module.exports = function binary({d}) {
  // 按本例的 LabelSst 顺序截取行列和文字编号。流偏移不当作磁盘文件偏移。
  const [a,b]=d.labels, text=d.sst.text;
  const bytes=x=>x.hex.split(' ');
  const index=x=>bytes(x).slice(-4).join(' ');
  if (index(a)!==index(b) || a.index!==b.index || d.sst.distinct!==1) throw Error('本例需要两个记录共享一项');
  const signature=d.signature.split(' ');
  const bitmap=signature.map(row=>parseInt(row,16).toString(2).padStart(8,'0'));
  const bits=(rows,cls='')=>`<div class="bits ${cls}">${rows.map(row=>`<div>${[...row].map(bit=>`<i class="bit${bit}">${bit}</i>`).join('')}</div>`).join('')}</div>`;
  // 折角文件上的前三行是样本头三个字节，每行八位。
  const page=`<div class="old-file">
    <svg viewBox="0 0 520 660" aria-hidden="true">
      <path fill="#062942" d="M24 26H396L518 148V658H24Z"/>
      <path fill="#b1c2d4" stroke="#143653" stroke-width="12" d="M8 8H363L495 140V633H8Z"/>
      <path fill="#fff" d="M14 14H358L476 146V615H14Z"/>
      <path fill="#7289a4" d="M340 20h24l126 126v26H340z"/>
      <path fill="#e4edf7" stroke="#143653" stroke-width="12" d="M358 11V145H492Z"/>
    </svg>
    <div class="file-ext">.xls</div>${bits(bitmap.slice(0,3))}
    <div class="hex-stamp">${signature.slice(0,3).join(' ')}</div>
  </div>`;
  const cursor=`<svg class="pixel-hand" viewBox="0 0 23 30" shape-rendering="crispEdges" aria-hidden="true">
    <path d="M2 2v24l6-6 4 9 5-2-4-9h8z" fill="#fff" stroke="#0e253a" stroke-width="1.6" stroke-linejoin="miter"/></svg>`;
  const windowBar=(title,contents)=>`<div class="win"><div class="toolbar"><span class="square"></span>${title}<span class="sys">×</span></div>${contents}</div>`;
  const preview=windowBar(d.book,`<div class="readout">${d.labels.map(x=>`<div><span>${x.cell}</span><b>${text}</b></div>`).join('')}</div>`);
  const record=x=>`<div class="record"><b>${x.cell}</b><code>${bytes(x).slice(4,8).join(' ')}</code><code class="match">${index(x)}</code></div>`;
  const ribbon=x=>`<div class="ribbon"><b>${x.cell}</b>${bytes(x).map((hex,j)=>`<code class="${j===4?'delta':j>=10?'same':''}">${hex}</code>`).join('')}</div>`;
  const chrome=`<div class="old-field"></div>`;
  const theme='classic';
  return {
    subject:'传统二进制格式', brand:'Office',
    palette:['#006b66','#073e47','#c3f5e9','#63e2c8'],
    custom:{
      A1:[`${theme} old-title`,`${chrome}
        <div class="splash"><p>传统 Office 二进制格式</p><h1>两个“${text}”<br><em>存了几遍？</em></h1>
        <div class="file">${d.format}　/　${d.book}</div></div>
        <div class="old-art">${page}${preview}${cursor}</div>`],
      A2:[`${theme} old-trace`,`<h2 class="head">沿着记录，找到“${text}”</h2>
        <div class="record-flow"><div class="source">${windowBar(d.stream+'　工作簿数据流',`<div class="readout">
        <div class="record labels"><span>地址</span><span>行号与列号</span><span>末四字节</span></div>
        ${record(a)}${record(b)}</div>`)}</div>
        <svg class="join" viewBox="0 0 190 340"><path d="M0 156H80V292H0M80 170H164" fill="none" stroke="#006b66" stroke-width="9"/>
        <path d="M190 170L151 147V193Z" fill="#006b66"/></svg>
        <div class="destination"><p>文字表　编号 ${a.index}</p><b>${text}</b><code>${d.encoded}</code></div></div>
        <div class="read-key">记录节选　·　每两位十六进制数表示一个字节</div>`, 'b5'],
      B1:[`${theme} negative`, `<h2 class="head">屏幕上有两处，文件里呢？</h2>
        <div class="duo">${d.labels.map(x=>`<div class="word-window">${windowBar(d.book+'　/　'+x.cell,
          `<div class="readout"><strong>${text}</strong><code>${index(x)}</code></div>`)}</div>`).join('')}</div>`],
      B2:[`${theme} binary-compare`,`<h2 class="head">从第一行到第二行，哪个字节变了？</h2>
        <div class="ribbons"><div class="legend"><span>地址</span><span>类型</span><span>长度</span><span>行号</span><span>列号</span><span>格式编号</span><span class="same">文字编号</span></div>
        ${ribbon(a)}${ribbon(b)}<div class="brace"><span>行号变化</span><span>编号相同</span></div></div>`,'b3']
    },
    bookends:[
      [`${theme} negative series-start`, `<div class="splash"><p>Office 底层原理</p><h1>按下保存<em>之后</em></h1>
        <div class="file">报名表　/　通知　/　演示文稿</div></div>
        <div class="save-key">${windowBar('读书会',`<div class="readout"><b>${text}</b></div><div class="save-line"><span>保存</span></div>`)}${cursor}</div>`,'o3'],
      [`${theme} binary-out`, `<h2 class="head">同一份报名表，两种存法</h2>
        <div class="format-pair">
        <section>${windowBar(d.book,`<div class="readout"><p>${d.stream}</p><code>${index(a)}</code><b>${text}</b></div>`)}</section>
        <section><h3>${d.newBook}</h3><p>Office Open XML</p>${d.parts.map(p=>`<code>${p}</code>`).join('')}</section>
        </div>`,'c5']
    ],
    css:`
    .classic{background:#f1f4f6;color:#12283d}
    .old-field{position:absolute;right:0;top:0;bottom:0;width:940px;background:#006964;clip-path:polygon(152px 0,100% 0,100% 100%,0 100%,0 800px,38px 800px,38px 580px,76px 580px,76px 360px,114px 360px,114px 140px,152px 140px)}
    .old-title header aside,.negative header aside{color:white}.old-title header aside{font-size:0}
    .old-title header aside i,.negative header aside i{background:#ffffff52}
    .old-title header aside i.now,.negative header aside i.now{background:#fff}
    .old-title .note{left:112px;right:auto}
    .old-title .splash{top:274px}.old-title h1{font-size:129px}
    .old-title .splash p{font-size:43px}
    .old-art{position:absolute;right:95px;top:185px;width:835px;height:780px}
    .old-file{position:absolute;right:31px;top:0;width:520px;height:660px}
    .old-file>svg{width:100%;height:100%}
    .file-ext{position:absolute;left:54px;top:23px;font:800 95px Code;color:#112e51}
    .hex-stamp{position:absolute;right:65px;bottom:104px;font:700 36px Code;color:#49627a;border-top:5px solid #a1b3c8;padding-top:13px}
    .bits{position:absolute;left:49px;top:180px;width:406px;display:grid;gap:6px}
    .bits>div{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}
    .bits i{font:740 40px/53px Code;text-align:center;color:#49627a;background:#e5edf4}
    .bits .bit1{color:#fff;background:#124797}
    .win{border:5px solid;border-color:white #182d41 #182d41 white;background:#c8ced2;color:#182e48;padding:11px;
      outline:3px solid #617082;outline-offset:-8px}
    .toolbar{background:#123e89;color:white;display:flex;align-items:center;gap:18px;line-height:1.15;
      padding:12px 16px;font:620 36px Latin,Han}
    .square{width:30px;height:34px;background:white;clip-path:polygon(0 0,66% 0,100% 32%,100% 100%,0 100%)}
    .sys{margin-left:auto;display:grid;place-content:center;width:43px;height:43px;font:700 40px/42px Latin;color:#0c243a;
      border:4px solid;border-color:white #4a5866 #4a5866 white;background:#c8ced2}
    .readout{border:5px solid;border-color:#546372 white white #546372;background:#fff;margin:15px 5px 5px}
    .pixel-hand{position:absolute;width:113px;height:146px;bottom:9px;left:394px}
    .old-art .win{position:absolute;top:379px;left:31px;width:501px}
    .old-art .readout{padding:12px 28px}
    .old-art .readout>div{display:flex;align-items:center;gap:51px;height:105px}
    .old-art .readout span{font:600 52px Code;color:#485e73}
    .old-art .readout b{font-size:67px;line-height:1.3;padding:1px 16px}
    .old-art .readout>div+div b{background:#143e89;color:white}
    .negative{background:#063f48;color:white}
    .negative header small,.negative .note{color:#bdeee3}
    .negative header img{background:white;padding:6px;border-radius:11px}
    .negative .splash{top:296px}
    .negative .splash p,.negative em{color:#91f0d5}
    .negative .file{color:#e0f2f0}.negative .file:before{background:#91f0d5}
    .save-key{position:absolute;top:245px;right:158px;width:683px}
    .save-key .readout{padding:40px 0;text-align:center;font-size:111px}
    .save-line{display:flex;justify-content:flex-end;padding:16px 10px 12px}
    .save-line span{border:6px solid;border-color:white #313e4d #313e4d white;padding:10px 60px;font-size:46px;font-weight:600}
    .save-key .pixel-hand{top:456px;left:549px}
    .duo,.record-flow,.format-pair{position:absolute;left:112px;right:112px;top:348px;display:flex;align-items:center}
    .duo{gap:80px}.word-window{flex:1;min-width:0}.word-window .readout{padding:24px 0 47px;display:grid;place-items:center;gap:28px}
    .word-window strong{font-size:157px}.word-window code{font-size:57px;background:var(--tint);color:#043e45;padding:0 29px}
    .record-flow{top:320px}.source{width:1012px}.record-flow .readout{padding:18px 28px 29px}
    .record{display:grid;align-items:center;grid-template-columns:140px 390px 1fr;height:136px}
    .record code{font-size:45px}.record .match{background:#baf5e2;color:#034c49;padding:8px 15px;width:fit-content}
    .record.labels{height:69px;color:#465970;font-size:34px}
    .join{width:190px;height:340px}
    .destination{padding:37px 28px;color:white;text-align:center;background:#00635c;flex:1}
    .destination p{font-size:37px}.destination b{display:block;font-size:130px;margin:16px 0}.destination code{font-size:41px}
    .read-key{position:absolute;left:112px;top:869px;font-size:33px;color:#42566a}
    .ribbons{position:absolute;left:111px;right:111px;top:339px}
    .ribbon,.legend,.brace{display:grid;grid-template-columns:128px repeat(14,1fr);text-align:center;align-items:center}
    .ribbon{height:143px;background:white;margin-top:14px;border:3px solid #c2ced6}
    .ribbon code{font-size:55px;line-height:137px}
    .ribbon b{font-size:46px}.delta{background:#163e85;color:white}.ribbon .same,.legend .same{background:#c1f3e5;color:#034e42}
    .legend,.brace{font-size:36px;color:#42566a}
    .legend span{border-bottom:5px solid #8293a4;padding:15px 0}
    .legend span:nth-child(n+2){grid-column:span 2}
    .legend span:last-child{grid-column:12 / 16}
    .brace span{grid-column:6/8;border-top:6px solid #163e85;padding-top:17px;color:#163e85;margin-top:17px}
    .brace span+span{grid-column:12/16;color:var(--brand);border-color:var(--brand)}
    .format-pair{gap:108px}.format-pair section:first-child{width:720px}.format-pair .readout{padding:28px 42px;display:grid;gap:15px}
    .format-pair .readout b{font-size:78px;color:var(--brand)}
    .format-pair section+section{display:grid;gap:18px}.format-pair h3{font-size:68px}
    .format-pair section+section code{font-size:44px;border-left:9px solid #e7ac30;padding-left:26px}
    `
  };
};
