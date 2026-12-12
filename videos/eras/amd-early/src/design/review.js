'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
const data=JSON.parse($('payload').textContent);
const pad=n=>String(n).padStart(2,'0'),time=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={
  left:'M15 5L8 12L15 19',right:'M9 5l7 7-7 7',upRight:'M5 19L19 5M6 5H19V18',
  expand:'M9 4H4V9 M15 4H20V9 M4 15V20H9 M20 15V20H15',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  x:'M5 5l14 14M5 19L19 5',title:'M6 3H18V21L12 17L6 21Z',
  check:'M4 12l5 5L20 6',play:'M7 4L20 12L7 20Z',pause:'M6 5H10V19H6ZM14 5H18V19H14Z',
  book:'M12 6Q8 3 2 5V19Q8 17 12 20Q16 17 22 19V5Q16 3 12 6V20',
  download:'M4 16V21H20V16M12 3V15M6 10L12 16L18 10',
  note:'M3 3H21V17H11L5 21V17H3ZM7 8H17M7 12H14',
  copy:'M9 8H20V21H9ZM5 16H3V3H15V5'
};
const icon=(k,w=18)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','pause'].includes(k)?'currentColor':'none')+'" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
all('[data-ico]').forEach(el=>el.innerHTML=icon(el.dataset.ico));
const styles=[
  ['A','主板丝印','沿芯片走线，追踪一次内存读取',['片名','规格对照','内存路径'],['ot','b16','c22']],
  ['B','装机手册','翻开旧报价单，圈出三个龙字',['片名','装机单','六天的报价'],['ot','b20','e16']],
  ['C','跑分现场','对比两家旗舰和新一代酷睿',['片名','酷睿 2','游戏帧率'],['ot','e9','c27']]
];
const vv=['沉稳男声','知性女声','自然男声','清亮女声','明快男声'];
const mm=[['柜台午后','电钢琴与切分鼓点','96 BPM'],['时钟脉冲','交错的方波与低音','112 BPM'],['散场以后','拨弦与簧管的三拍子','72 BPM']];
const lists={style:styles.map(([key,name])=>key+' · '+name),voice:vv.map((v,i)=>'V'+(i+1)+' · '+v),music:mm.map(([v],i)=>'M'+(i+1)+' · '+v)};
const prefs='ft-amd-early-'+data.hash, state={general:'',verdict:0,comments:{},volume:25};
for(const [k,id] of Object.entries(data.selected))state[k]=lists[k].findIndex(s=>s.startsWith(id+' · '));
let canSave=true;
try{Object.assign(state,JSON.parse(localStorage.getItem(prefs)||'{}'))}catch{canSave=false}
const options=(k,blank=false)=>(blank?'<option value="-1">暂不选择</option>':'')+lists[k].map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('');
let plan=state.style>=0?state.style:0, frame=0, mode='', editing=null;
const cover=(p,i)=>data.frames[styles[p][0]+(i+1)];
$('face').src=cover(0,0);
const img=(p,i)=>'<img alt="'+styles[p][1]+' · '+styles[p][3][i]+'" src="'+cover(p,i)+'">';
const btn=(a,t,c='',name='')=>'<button data-act="'+a+'" class="'+c+'"'+(name?' aria-label="'+esc(name)+'" title="'+esc(name)+'"':'')+'>'+t+'</button>';
const bar=t=>'<div class="dialogbar"><h2>'+t+'</h2>'+btn('close',icon('x'),'square','关闭')+'</div>';
$('running').textContent='预计 '+Math.floor(data.total/60)+' 分 '+Math.round(data.total%60)+' 秒';
$('directions').innerHTML=styles.map(([k,n,d],i)=>btn('style:'+i,img(i,0)+'<span><span class="id">'+k+'</span>'+n+'<small>'+d+'</small></span><i>'+icon('right')+'</i>','','查看'+k+' · '+n)).join('');
$('thumbs').innerHTML=[0,1,2].map(i=>btn('frame:'+i,'<img alt="">')).join('');
function picture(){
  const [key,name,,descriptions,keys]=styles[plan], chosen=state.style===plan;
  $('cover').src=cover(plan,frame);
  $('cover').alt=name+' · '+descriptions[frame]+'，放大查看';
  $('where').textContent=descriptions[frame];
  $('cueRef').textContent=pad(frame+1)+' / 03'+(frame?' · '+keys[frame]:'');
  all('#thumbs button').forEach((b,i)=>{
    b.firstChild.src=cover(plan,i);
    b.setAttribute('aria-label','查看'+descriptions[i]);
    b.setAttribute('aria-pressed',frame===i);
  });
  all('#directions button').forEach((b,i)=>{
    b.setAttribute('aria-pressed',plan===i);
    b.querySelector('.id').classList.toggle('chosen',state.style===i);
  });
  $('pickStyle').innerHTML=icon(chosen?'check':'title')+(chosen?'已选用 ':'选用 ')+key+' · '+name;
  $('pickStyle').setAttribute('aria-pressed',chosen);
}
function pop(html,m='',cl=''){
  mode=m;$('overlay').className=cl;$('details').innerHTML=html;
  if(!$('overlay').open)$('overlay').showModal();
  $('overlay').scrollTop=0;
}
const arrows=btn('prev',icon('left'),'square','上一张')+btn('next',icon('right'),'square','下一张');
function large(){
  let [key,name,,desc,codes]=styles[plan];
  pop(bar(key+' · '+name+'　/　'+desc[frame])+
      '<img class="heroimg" src="'+cover(plan,frame)+'" alt="'+desc[frame]+'">'+
      '<div class="viewerfoot"><small>'+pad(frame+1)+' / 03　'+(frame?'句号 '+codes[frame]:'片名画面')+'</small><div class="arrows">'+arrows+'</div></div>',
      'large','view');
}
function advance(step){
  if(mode==='photo')return photo((editing+step+data.photos.length)%data.photos.length);
  frame=(frame+step+3)%3;picture();if(mode==='large')large();
}
function compare(){
  pop(bar('三套画面 · 点击放大')+'<div class="comparison">'+styles.map(([key,name,,desc],j)=>'<div><strong>'+key+'　'+name+'</strong>'+desc.map((d,i)=>btn('show:'+j+':'+i,img(j,i),'','放大'+name+d)).join('')+btn('browse:'+j,'查看 '+key+' · '+name,'ghost')+'</div>').join('')+'</div>','compare','wide');
}

// 每个波形直接由该段解码后的采样值生成。仅允许一首独听，或一首配乐配一个人声。
const take=new Audio(data.take.src), accompaniment=new Audio(data.audio.M1.src);
const sounds={}, $mix=document.querySelector('[data-act="duet"]');
let playing='', activeMix=[], changed=0;
$('newTime').textContent=time(Math.round(data.take.seconds));
function takePaint(){
 $('newPlay').innerHTML=icon(take.paused?'play':'pause');
 $('newPlay').setAttribute('aria-label',take.paused?'播放三稿开场':'暂停三稿开场');
 $('newTime').textContent=time(take.currentTime||Math.round(data.take.seconds));
 $('newSeek').value=1000*take.currentTime/data.take.seconds;
}
take.ontimeupdate=takePaint;
take.onended=()=>stop(true);
function takeVolume(){
 const remaining=data.take.seconds-take.currentTime;
 accompaniment.volume=$('withMusic').checked ? .25*Math.min(1,Math.max(0,remaining/1.4)):0;
}
take.addEventListener('timeupdate',takeVolume);
$('withMusic').onchange=takeVolume;
$('newSeek').oninput=()=>{
 const t=+$('newSeek').value/1000*data.take.seconds;
 take.currentTime=t;accompaniment.currentTime=t;takePaint();
};
async function playTake(){
 const same=playing==='take';
 stop();
 if(same)return;
 playing='take';
 accompaniment.currentTime=take.currentTime;
 takeVolume();
 const version=changed;
 try{await Promise.all([take.play(),accompaniment.play()]);takePaint()}
 catch{if(version===changed){stop();$('newTime').textContent='请重试'}}
}
$('mixV').innerHTML=options('voice');$('mixM').innerHTML=options('music');
$('mixV').value=state.voice>=0?state.voice:2;$('mixM').value=state.music>=0?state.music:0;
function drawWave(amps){
  const a='<svg viewBox="0 0 '+amps.length*4+' 40" preserveAspectRatio="none" aria-hidden="true">'+amps.map((v,i)=>'<rect x="'+(i*4)+'" y="'+((40-v)/2)+'" width="2.35" height="'+v+'" fill="currentColor"/>').join('')+'</svg>';
  return a+a;
}
for(const [k,group] of [['voice','voices'],['music','songs']]){
 $(group).innerHTML=lists[k].map((label,i)=>{
   const id=label.slice(0,2), d=data.audio[id], song=k==='music';
   const explain=song?mm[i][1]:d.id+' · '+d.speed+' 倍速';
   const small='<small><b>'+id+'</b> · '+(song?mm[i][2]:d.speed.toFixed(2)+'×')+'</small>';
   return '<div class="track" id="row'+id+'">'+btn('listen:'+id,icon('play'),'play','试听 '+label)+'<div class="info" title="'+esc(explain)+'">'+label.slice(5)+small+'</div><div class="wave">'+drawWave(d.wave)+'<input type="range" aria-label="定位 '+id+'" min="0" max="1000" value="0"></div><span class="length">'+time(Math.round(d.seconds))+'</span>'+btn('pick:'+k+':'+i,icon('check'),'pick','选择 '+label)+'</div>';
 }).join('');
}
function paintAudio(id){
 const audio=sounds[id], row=$('row'+id), paused=!audio||audio.paused, dur=data.audio[id].seconds;
 const t=audio?.currentTime||0;
 row.classList.toggle('playing',!paused);
 row.querySelector('.play').innerHTML=icon(paused?'play':'pause');
 row.querySelector('.play').setAttribute('aria-label',(paused?'试听 ':'暂停 ')+id);
 row.querySelector('input').value=1000*t/dur;
 row.querySelector('.wave').style.setProperty('--fill',Math.min(100,t/dur*100)+'%');
 row.querySelector('.length').textContent=time(t&&t<dur?t:Math.round(dur));
}
function get(id){
 if(sounds[id])return sounds[id];
 const a=sounds[id]=new Audio(data.audio[id].src);
 a.ontimeupdate=()=>paintAudio(id);
 a.onended=()=>{if(playing===id||(playing==='mix'&&activeMix[0]===id))stop(true)};
 a.onerror=()=>{stop();$('sounderror').textContent='播放 '+id+' 失败。请用本机 Chrome 或 Edge 打开完整 HTML。'};
 return a;
}
function stop(reset=false){
 changed++;
 take.pause();accompaniment.pause();
 if(reset&&playing==='take')take.currentTime=accompaniment.currentTime=0;
 takePaint();
 const wasMix=playing==='mix';
 playing='';activeMix=[];
 for(const [id,a] of Object.entries(sounds)){
   a.pause();a.volume=1;
   if((reset||wasMix)&&a.readyState)a.currentTime=0;
   paintAudio(id);
 }
 $mix.innerHTML=icon('play')+'合听';
}
async function play(id){
 const same=id===playing;
 stop();
 if(same)return;
 $('sounderror').textContent='';
 playing=id;
 const version=changed;
 let ids=[id];
 if(id==='mix'){
   ids=activeMix=['V'+(+$('mixV').value+1),'M'+(+$('mixM').value+1)];
   ids.forEach(k=>get(k).currentTime=0);
   get(ids[1]).volume=state.volume/100;
   $mix.innerHTML=icon('pause')+'停止';
 }
 try{await Promise.all(ids.map(k=>get(k).play()));ids.forEach(paintAudio)}
 catch(e){if(version===changed){stop();$('sounderror').textContent='未能播放这段音频。'+e.message}}
}
for(const id of Object.keys(data.audio)){
 const range=$('row'+id).querySelector('input');
 range.oninput=()=>{
   const target=Number(range.value)/1000*data.audio[id].seconds;
   if(playing==='mix')stop();
   const a=get(id);a.currentTime=target;paintAudio(id);
 };
}
for(const id of ['mixV','mixM'])$(id).onchange=()=>{if(playing==='mix')stop()};
$('volume').value=state.volume;$('vol').textContent=state.volume+'%';
$('volume').oninput=()=>{
 state.volume=Number($('volume').value);
 $('vol').textContent=state.volume+'%';
 if(activeMix.length)get(activeMix[1]).volume=state.volume/100;
 save();
};
function sample(){
 pop(bar('首稿试读原文 · o1–o8')+'<div class="dialogcopy"><p>'+data.spoken+'</p><small>MiniMax speech-2.8-hd · 首稿留档。三稿开场试读在文案上方。</small><p>'+vv.map((v,i)=>'V'+(i+1)+'　'+data.audio['V'+(i+1)].id).join('<br>')+'</p><p>'+mm.map(([v,h],i)=>'M'+(i+1)+'　'+v+' · '+h).join('<br>')+'</p></div>');
}

// 段落只是显示分组。每条字幕和句号从校对快照读取。
const parts=new Set(data.paragraphs);
const cues={}, chapKey=s=>'c-'+s.id;
const introTitle={open:'午夜的三位顾客',zen:'雨停以后'};
const inserts={o14:['A4','初代速龙的实物照片'],g25:['A5','推土机与同期酷睿的渲染成绩']};
let html='',toc='',count=0;
data.scenes.filter(s=>s.id!=='credits').forEach((s,i)=>{
 const t=introTitle[s.id]||s.chapter[1],mark=s.chapter?.[0]||(i===0?'序':'尾');
 toc+='<a href="#'+chapKey(s)+'"><span class="chno">'+mark+'</span>'+t+'<span class="time">'+time(s.start)+'</span></a>';
 html+='<h3 id="'+chapKey(s)+'"><span class="chno">'+mark+'</span>'+t+'<span class="time">'+time(s.start)+'</span></h3>';
 const lines=s.cues.filter(v=>!v.silent);
 lines.forEach(({id,text},j)=>{
   count++;cues[id]=text;
   if(parts.has(id)){
     if(j)html+='</p>';
     if(inserts[id]){
       const [key,label]=inserts[id];
       html+=btn('still:'+id,'<img alt="'+label+'" src="'+data.frames[key]+'"><small>'+label+'　'+icon('expand',14)+'</small>','inset','放大'+label);
     }
     html+='<p>';
   }
   html+='<span tabindex="0" role="button" id="cue-'+id+'" data-act="comment:'+id+'" class="line"><sup>'+id+'</sup>'+esc(text)+'<span class="add">批注</span></span>';
 });
 html+='</p>';
});
$('draft').innerHTML=html+'<p class="context">片尾静默署名。</p>';
$('contents').innerHTML=toc;
$('wordcount').textContent=count+' 条旁白 · '+data.hash.slice(0,8);
function annotate(id){
 editing=id;
 pop(bar('批注 · '+id)+'<div class="dialogcopy"><p>'+esc(cues[id])+'</p><label class="label" for="memo">修改建议</label><textarea rows="5" id="memo"></textarea><div class="formbuttons">'+btn('erase','删除批注','ghost')+btn('accept','保存批注','solid')+'</div></div>','memo');
 $('memo').value=state.comments[id]||'';
 $('memo').focus();
}
function markCurrent(){
 const mark=(q,targets)=>{
   const a=all(q);let n=0;
   targets.forEach((el,i)=>{if(el.getBoundingClientRect().top<142)n=i});
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-3&&q==='nav a')n=a.length-1;
   a.forEach((link,i)=>{if(i===n)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
 };
 mark('nav a',all('main>section'));mark('#contents a',all('#draft h3'));
}
window.addEventListener('scroll',markCurrent,{passive:true});
