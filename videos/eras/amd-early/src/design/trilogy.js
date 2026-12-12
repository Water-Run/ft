'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const {bundle:films,licenses}=JSON.parse($('#data').textContent);
$('#data').remove();
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const two=n=>String(n).padStart(2,'0');
const clock=n=>two(Math.floor(Math.round(n)/60))+':'+two(Math.round(n)%60);
const colors=[['#053e35','#d5f585','#216756'],['#42261d','#ffcb64','#784833'],['#202139','#ff9270','#4a4568']];
const soundtrack=['开头是柜台边的电钢琴。咖啡馆坐满人时加入低音，等到 FX 两个字母出现，再听见那四个音。','接着上期的四个音起拍。机械节奏在 5 GHz 那一段最密，到旧金山，两台电脑同频，鼓声退下去。','东京雨后的第一夜改成三拍子。老主板重新开机时，第一期的旋律回来，最后停在秋叶原门口。'];
const trial={opening:'开场混音',dry:'开场干声',tail:'片尾混音',score:'全长配乐'};
const btn=(i,k,label)=>`<button class="play" data-a="${i}" data-key="${k}">${label||trial[k]}</button>`;
const duration=films.reduce((s,f)=>s+f.total,0);
$('#length').textContent='三期约 '+clock(duration);
const link=(name,url)=>`<a href="${safe(url)}" rel="noreferrer noopener" target="_blank">${safe(name)} ↗</a>`;
const plain=s=>s.groups.map(g=>g.map(c=>c.text).join('')).join('\n\n');
const draft=films.map(f=>'# '+f.title+'\n\n'+f.sections.map(plain).join('\n\n')).join('\n\n---\n\n')+'\n';
const key='amd-editor-'+films.map(f=>f.hash.slice(0,10)).join('-');
const draw=(selector,fn)=>$(selector).innerHTML=films.map(fn).join('');
const serial=i=>two(i+1);
draw('#covers',({meta,pictures,total},i)=>`<button class="cover" data-go="${i}" aria-label="${meta.label}"><img src="${pictures[0].src}" alt="${meta.label}片头"><div class="row"><span><i class="mono" style="font-style:normal">${serial(i)}　</i>${meta.label}</span><time>${meta.years}　/　${clock(total)}</time></div></button>`);
draw('#index',({meta,sections},i)=>`<div class="side"><button data-go="${i}"><i>${serial(i)}</i>${meta.label}</button><div class="subs" hidden>${sections.map(s=>`<a href="#s${i}-${s.id}">${s.title}</a>`).join('')}</div></div>`);
draw('#book',({meta,title,edition,sections,total},i)=>`<section class="issue" id="ep${i}"><h2>${safe(title).replace('! ','! <span>')}</span></h2><div class="subtitle"><span>${edition}　·　预计 ${clock(total)}</span>${btn(i,'opening','听开场试读')}</div>
<div class="prose">${sections.map(s=>`<div class="unit" id="s${i}-${s.id}" aria-label="${safe(s.title)}">${s.groups.map(g=>'<p>'+g.map(c=>`<span class="cue" data-id="${c.id}"><span class="label" aria-hidden="true">${c.id}</span>${safe(c.text)}</span>`).join('')+'</p>').join('')}</div>`).join('')}</div>
<div class="edge"><div class="row">${btn(i,'tail','听片尾试读')}${i<2?`<button class="play" data-cut="${i}">听这段怎样接到${films[i+1].meta.label}</button>`:'<button data-tab="notes">写下校对意见 →</button>'}</div></div></section>`);
draw('#designGrid',({meta,pictures},i)=>`<div class="design" id="design${i}"><div class="row"><h3>${serial(i)}　${meta.label}</h3><div class="swatches">${colors[i].map(c=>`<i style="background:${c}" title="${c}"></i>`).join('')}</div></div>
<div class="shots">${pictures.map((p,j)=>`<button class="thumb" data-img="${i*5+j}" title="${p.name}"><img src="${p.src}" alt="${p.name}"></button>`).join('')}</div>
<h4>${meta.theme}　<small class="mono">${meta.bpm} BPM　${i===2?'3/4':'4/4'}</small></h4>
<p>${soundtrack[i]}</p><div class="tunes">${['opening','dry','tail','score'].map(k=>btn(i,k)).join('')}</div>
<div class="track"><span class="fine">单曲试听 · ${clock(films[i].total)}</span><button class="fine" data-track="${i}">保存 MP3 ↓</button></div></div>`);
draw('#notesGrid',({meta,edition,hash},i)=>`<div class="editor" id="editor${i}"><h3>${serial(i)}　${meta.label}</h3><label class="fine" for="note${i}">${edition}　·　<span class="mono">${hash.slice(0,8)}</span></label><textarea rows="6" id="note${i}" placeholder="段落、原句或改法…"></textarea></div>`);
draw('#sources',({meta,hash,photos,refs},i)=>`<details class="source"><summary>${serial(i)}　${meta.label} · 史料与实物照片</summary><p>稿本 SHA-256　${hash}</p><strong>照片及许可</strong>${photos.map(([k,f,a,l,n])=>link(n+'　·　'+a+'　·　'+l,'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(f))).join('')}<p>实物照片按原许可使用，画面有缩放、裁切、旋转和标注。素材库含备选照片。</p><strong>事实表原始出处</strong>${refs.map(([url,name])=>link(name,url)).join('')}</details>`);
$('#sources').insertAdjacentHTML('beforeend','<details class="source"><summary>制作分工、许可与字体</summary><p>WaterRun 策划及校对。GPT-6.3-Astra 核对史料，撰写文案，设计画面，创作配乐与联审页。MiniMax speech-2.8-hd 提供普通话试读。原创源码按 GPL-3.0-or-later 共享。照片和字体保留各自许可。资料链接需联网打开。</p>'+licenses.map(([n,t])=>'<details><summary>'+n+' · OFL</summary><pre>'+safe(t)+'</pre></details>').join('')+'</details>');
const cuts=films.slice(0,2);
const traces='<svg viewBox="0 0 640 360" aria-hidden="true">'+[0,180].map(deg=>'<g transform="rotate('+deg+' 320 180)">'+Array.from({length:6},(_,n)=>'<path d="M0 '+(77+n*9)+'h'+(73+n*10)+'l38 38v'+(65-5*n)+'" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".48"/><circle cx="'+(111+n*10)+'" cy="'+(180+4*n)+'" r="3" fill="currentColor"/>').join('')+'</g>').join('')+'</svg>';
$('#cutsGrid').innerHTML=cuts.map(({cut,samples,meta},i)=>`<div id="cut${i}" class="cut"><h3>${serial(i)} → ${serial(i+1)}　${i?'印在盒子上的名字':'留下的两个字母'}</h3><div class="stage" aria-hidden="true">
<img class="under" src="${films[i+1].pictures[1].src}" alt="">
${[i,i+1].map((ep,j)=>`<div class="face" style="--back:${colors[ep][0]};--shine:${colors[ep][1]}">${traces}<i>${[[ '2006　/　ATHLON 64','2011　/　AUSTIN'],['2016　/　SAN FRANCISCO','2017　/　TOKYO']][i][j]}</i><b>${i?'Ryzen':'FX'}</b><span>${[['速龙','推土机'],['旧金山','东京　秋叶原']][i][j]}</span></div>`).join('')}
<img class="endpic" src="${films[i+1].pictures[0].src}" alt=""></div>
<audio controls preload="metadata" aria-label="接续试读 ${i+1}" src="${cut.src}"></audio>
<div class="links"><span class="fine">接续试读　·　画面示意</span><button class="jump" data-jump="${i}">从切点前 5 秒听　${clock(cut.pivot-5)}</button></div>
<h4>${meta.label}　/　片尾</h4><p>${safe(samples[1])}</p><h4>${films[i+1].meta.label}　/　开场</h4><p>${safe(films[i+1].samples[0])}</p></div>`).join('');
// 只读音频的当前位置。暂停、重放或拖动时，同一时刻的像素保持不变。
const clamp=t=>Math.max(0,Math.min(1,t));
function atCut(i,t){
 const {pivot,lead,length}=cuts[i].cut;
 const host=$('#cut'+i),[a,b]=host.querySelectorAll('.face'),end=host.querySelector('.endpic');
 const tag=i?(t>6.1?'2016.12　/　RYZEN':'2016.08　/　SAN FRANCISCO'):(t>5.9?'2011　/　AMD FX':'2006　/　ATHLON 64');
 const sub=i?(t>6.1?'公布新名字':'旧金山'):(t>5.9?'包装盒上的两个字母':'速龙');
 if(a.querySelector('i').textContent!==tag)a.querySelector('i').textContent=tag;
 if(a.querySelector('span').textContent!==sub)a.querySelector('span').textContent=sub;
 a.style.opacity=String(1-clamp((t-pivot+.55)/1.1));
 b.style.opacity=String(clamp((t-pivot+.55)/1.1));
 if(t>lead+1)b.style.opacity=String(1-clamp((t-lead-1)/1.1));
 end.style.opacity=String(clamp((t-length+4.5)/1.1));
}
const dock=$('#dock'),sound=$('#sound'),audios=all('audio');
let active='',index=FIRST,mode='read',zoom=0;
function stop(){
 audios.forEach(el=>el.pause());dock.hidden=true;
}
function paint(){
 all('[data-a]').forEach(b=>b.classList.toggle('active',!sound.paused&&active===b.dataset.a+b.dataset.key));
}
for(const [i,el] of all('.cut audio').entries()){
 const drawFrame=()=>atCut(i,el.currentTime);
 let loop;
 function tick(){drawFrame();if(!el.paused)loop=requestAnimationFrame(tick)}
 el.onplay=()=>{cancelAnimationFrame(loop);tick()};
 el.onpause=el.onseeked=el.ontimeupdate=drawFrame;drawFrame();
}
audios.forEach(a=>{
 a.addEventListener('play',()=>{audios.forEach(b=>{if(b!==a)b.pause()});dock.hidden=a!==sound;paint()});
 a.addEventListener('pause',paint);
});
function play(i,k){
 const f=films[i],t=i+k;
 if(active===t&&!sound.paused){sound.pause();return}
 if(active!==t){sound.pause();active=t;sound.src=f.clips[k]}
 $('#now').textContent=f.meta.label+'　/　'+(k==='score'?f.meta.theme:trial[k]);
 dock.hidden=false;sound.play().catch(()=>{$('#now').textContent='请在右侧播放器中继续试听'});
}
function jump(i,sec){
 const a=$('#cut'+i+' audio');a.currentTime=sec;a.play().catch(()=>{});
}
const panes=all('.pane'),units=all('.unit');
function mark(){
 const max=document.documentElement.scrollHeight-innerHeight;
 $('#meter').style.width=(max>0?clamp(scrollY/max)*100:0)+'%';
 if(mode!=='read')return;
 const unit=units.filter(s=>s.getBoundingClientRect().top<innerHeight*.38).at(-1)||units[0];
 index=Number(unit.id[1]);
 all('.subs').forEach((el,j)=>el.hidden=index!==j);
 all('.subs a').forEach(a=>a.classList.toggle('current',a.hash==='#'+unit.id));
}
function tab(name,ep=null,cut=null){
 if(name!==mode)stop();mode=name;
 panes.forEach(x=>x.hidden=x.id!==name);
 all('nav button').forEach(x=>x.setAttribute('aria-current',String(x.dataset.tab===name)));
 const dest=cut!==null?'cut'+cut:ep===null?name:({read:'ep',notes:'editor',design:'design',cuts:'cut'})[name]+(name==='cuts'?Math.min(ep,1):ep);
 $('#'+dest).scrollIntoView({block:'start'});mark();
}
const light=$('#light');
$('#light img').src=films[FIRST].pictures[0].src;
function enlarge(k){
 zoom=(k+15)%15;
 const f=films[Math.floor(zoom/5)],p=f.pictures[zoom%5];
 $('#light img').src=p.src;$('#light img').alt=p.name;
 $('#light span').textContent=f.meta.label+'　/　'+p.name;
 if(!light.open)light.showModal();
}
$('#prev').onclick=()=>enlarge(zoom-1);$('#next').onclick=()=>enlarge(zoom+1);
$('#close').onclick=()=>light.close();
light.onclick=e=>{if(e.target===light)light.close()};
light.onkeydown=e=>{if(e.key==='ArrowLeft')enlarge(zoom-1);if(e.key==='ArrowRight')enlarge(zoom+1)};
const notes=all('textarea');
try{
 // 仅片名变化的这一轮可继续读原联审意见，之后其他版本不串用。
 const previous=key==='amd-editor-6466acbc30-c27ac99eed-0d73698344'?'amd-editor-5ab045f8ab-0988891f09-52a16c9fdc':null;
 const saved=JSON.parse(localStorage.getItem(key)||(previous&&localStorage.getItem(previous))||'[]');
 notes.forEach((el,i)=>el.value=saved[i]||'');
 if(saved.length)$('#saved').textContent='已恢复本地校对意见';
}catch{}
notes.forEach(n=>n.oninput=()=>{
 try{localStorage.setItem(key,JSON.stringify(notes.map(t=>t.value)));$('#saved').textContent='已暂存到本机，离开前可导出'}
 catch{$('#saved').textContent='浏览器没有开放本地存储，请在关闭前导出'}
});
function download(name,src,mp3=false){
 const a=document.createElement('a');a.download=name;
 a.href=mp3?src:URL.createObjectURL(new Blob([src],{type:'text/markdown;charset=utf-8'}));
 document.body.appendChild(a);a.click();a.remove();if(!mp3)URL.revokeObjectURL(a.href);
}
$('#export').onclick=()=>download('AMD-校对意见.md',notes.map((t,i)=>'# '+films[i].title+'\n\n'+films[i].hash+'\n\n'+(t.value.trim()||'暂无记录')).join('\n\n')+'\n');
$('#line').onclick=()=>{
 const on=$('#book').classList.toggle('lines');$('#line').setAttribute('aria-pressed',String(on));$('#line').textContent=on?'隐藏编号':'显示编号';
};
$('#line').textContent='显示编号';
let step=0;
$('#size').onclick=()=>{
 step=(step+1)%3;$('#book').style.setProperty('--scale',[null,'22px','25px'][step]);$('#size').textContent=step===2?'原字号':'字 ＋';
};
$('#stop').onclick=stop;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('go'in d)tab(mode,Number(d.go));
 if('tab'in d)tab(d.tab);
 if('a'in d)play(Number(d.a),d.key);
 if('img'in d)enlarge(Number(d.img));
 if('cut'in d){tab('cuts',null,+d.cut);jump(+d.cut,0)}
 if('jump'in d)jump(+d.jump,Math.max(0,films[d.jump].cut.pivot-5));
 if('track'in d)download(films[d.track].meta.theme+'.mp3',films[d.track].clips.score,true);
 if('download'in d)download('AMD-三期连读稿.md',draft);
});
window.addEventListener('scroll',mark,{passive:true});
window.addEventListener('resize',mark);
document.fonts.ready.then(()=>{if(FIRST&&!location.hash)tab('read',FIRST);else mark()});
$('#tabs button').setAttribute('aria-current','true');
mark();
