const link=(url,text)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>';
$('photos').innerHTML=data.photos.map((p,i)=>btn('photo:'+i,'<img loading="lazy" src="'+p.src+'" alt="">'+esc(p.title))).join('');
function photo(i){
 const p=data.photos[i];
 editing=i;
 pop(bar(p.title)+'<div class="dialogcopy"><img src="'+p.src+'" alt="'+esc(p.title)+'"><div class="between"><small>'+esc(p.author)+' · '+(p.license?link(p.license,p.lic):'公有领域')+'<br>'+link(p.page,'原图及授权')+'</small><div class="arrows">'+arrows+'</div></div></div>','photo');
}
$('references').innerHTML=data.refs.map(([label,entries])=>'<div class="ref"><b>'+label+'</b><p>'+entries.map(([href,title])=>link(href,title)).join('')+'</p></div>').join('');
$('credits').innerHTML='<p>策划及校对　'+data.credits.planner+'</p><p>'+data.credits.models.map(m=>esc(m.name)+'　'+esc(m.roles.join('、'))).join('<br>')+'</p><p>试读　MiniMax speech-2.8-hd · 三稿采用 Chinese (Mandarin)_Sincere_Adult</p><p>中文第三稿 SHA-256　'+data.hash+'</p><p>原创源码与配乐小样　GPL-3.0-or-later　'+link(data.credits.repository,'项目仓库')+'</p><p>仅供本地审片。实物照片来自 Wikimedia Commons，按各图原许可署名。索引按比例缩放，关键帧中另有裁切、旋转、叠字或单色排印。产品名与商标归相应权利人。配音、第三方材料的公开发行条件需在交付前复核。</p><p>'+data.photos.map(p=>link(p.page,p.title)+' · '+esc(p.author)+' · '+(p.license?link(p.license,p.lic):'公有领域')).join('<br>')+'</p>';
$('ofl').textContent=data.ofl;
function save(){
 try{localStorage.setItem(prefs,JSON.stringify(state));canSave=true}catch{canSave=false}
 $('saved').textContent=canSave?'已保存在本机浏览器。复制或下载后发回会话才会交回意见。':'当前浏览器无法保存。离开前请复制或下载意见。';
 $('copyresult').textContent='';$('copyfallback').hidden=true;
}
function sync(){
 const keys=Object.keys(lists);
 $('progress').textContent=keys.filter(k=>state[k]>=0).length+'/3';
 for(const k of keys){
   $(k+'Choice').value=state[k];
   if(k!=='style'){
     all('#'+(k==='voice'?'voices':'songs')+' .pick').forEach((b,i)=>{
       b.setAttribute('aria-pressed',i===state[k]);
       b.title=(i===state[k]?'取消选择 ':'选择 ')+lists[k][i];
     });
   }
 }
 $('verdict').selectedIndex=state.verdict;
 $('general').value=state.general;
 $('revision').textContent='《'+data.title+'》 · 中文第三稿 '+data.hash.slice(0,8);
 const ids=Object.keys(cues).filter(id=>state.comments[id]);
 Object.keys(cues).forEach(id=>{
   const el=$('cue-'+id),note=state.comments[id];
   el.classList.toggle('usermarked',!!note);
   el.title=note||'给 '+id+' 写批注';
   el.querySelector('.add').textContent=note?'已批':'批注';
 });
 $('annotations').innerHTML=ids.length?'<strong>逐句批注 · '+ids.length+'</strong><br>'+ids.map(id=>btn('edit:'+id,'['+id+'] '+esc(state.comments[id]))).join('<br>'):'';
 picture();save();
}
function choose(k,i){
 state[k]=i;
 if(k==='style'&&i>=0)plan=i;
 if(k!=='style'&&i>=0){
   if(playing==='mix')stop();
   $(k==='voice'?'mixV':'mixM').value=i;
 }
 sync();
}
for(const k in lists){
 const el=$(k+'Choice');
 el.innerHTML=options(k,true);el.onchange=()=>choose(k,Number(el.value));
}
$('verdict').onchange=()=>{state.verdict=$('verdict').selectedIndex;save()};
$('general').oninput=()=>{state.general=$('general').value;save()};
function opinion(){
 const details=state.voice<0?'':(' · '+data.audio['V'+(state.voice+1)].id);
 return ['《'+data.title+'》中文第三稿 '+data.hash,
   '画面　'+(lists.style[state.style]||'未选'),
   '配音　'+(lists.voice[state.voice]||'未选')+details,
   '配乐　'+(lists.music[state.music]||'未选'),
   '文案　'+$('verdict').value,
   ...Object.keys(cues).filter(k=>state.comments[k]).map(k=>'['+k+'] '+cues[k]+'\n'+state.comments[k]),
   state.general.trim()?'整体意见　'+state.general.trim():''
 ].filter(Boolean).join('\n');
}
async function copy(){
 const raw=opinion();
 try{
   await navigator.clipboard.writeText(raw);
   $('copyresult').textContent='已复制。粘贴到对话中即可。';
 }catch{
   const t=$('copyfallback');t.value=raw;t.hidden=false;t.focus();t.select();
   if(document.execCommand('copy')){$('copyresult').textContent='已复制。粘贴到对话中即可。';t.hidden=true}
   else $('copyresult').textContent='已选中文本，可手动复制。';
 }
}
function download(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',opinion()],{type:'text/plain;charset=utf-8'}));
 a.download=data.title+'-审片意见-'+data.hash.slice(0,8)+'.txt';
 document.body.append(a);a.click();a.remove();URL.revokeObjectURL(a.href);$('copyresult').textContent='已生成意见文件。';
}
function close(){if($('overlay').open)$('overlay').close();else $('responses').close()}
$('overlay').addEventListener('close',()=>{mode=''});
for(const el of all('dialog'))el.addEventListener('click',e=>{
 if(e.target!==el||mode==='memo')return;
 const {left,right,top,bottom}=el.getBoundingClientRect();
 if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)el.close();
});
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-act]');if(!trigger)return;
 const [action,opt,index]=trigger.dataset.act.split(':');
 switch(action){
   case 'titleframe':plan=0;frame=0;picture();large();break;
   case 'take':playTake();break;
   case 'still':{
     const [key,label]=inserts[opt];
     pop(bar(label)+'<img class="heroimg" alt="'+label+'" src="'+data.frames[key]+'">','still','view');
     break;
   }
   case 'style':plan=+opt;picture();break;
   case 'selectStyle':choose('style',plan===state.style?-1:plan);break;
   case 'frame':frame=+opt;picture();break;
   case 'prev':advance(-1);break;
   case 'next':advance(1);break;
   case 'fullscreen':large();break;
   case 'show':plan=+opt;frame=+index;picture();large();break;
   case 'browse':plan=+opt;frame=0;picture();close();$('picture').scrollIntoView();break;
   case 'compare':compare();break;
   case 'play':case 'listen':play(opt);break;
   case 'duet':play('mix');break;
   case 'pick':choose(opt,state[opt]===Number(index)?-1:Number(index));break;
   case 'sample':sample();break;
   case 'read':case 'lines':
     $('draft').classList.toggle('lines',action==='lines');
     all('.mutebar button').forEach(b=>b.setAttribute('aria-pressed',b===trigger));break;
   case 'question':$('questions').scrollIntoView({block:'center'});break;
   case 'comment':case 'edit':annotate(opt);break;
   case 'erase':case 'accept':{
     const note=action==='erase'?'':$('memo').value.trim();
     if(note)state.comments[editing]=note;else delete state.comments[editing];
     sync();close();break;
   }
   case 'photo':photo(+opt);break;
   case 'close':close();break;
   case 'feedback':sync();$('responses').showModal();break;
   case 'copy':copy();break;
   case 'download':download();break;
 }
});
document.addEventListener('keydown',e=>{
 if(e.target.matches('.line')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();return}
 if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&(mode==='large'||mode==='photo'||(!mode&&!$('responses').open&&e.target.closest('#picture')))){
   e.preventDefault();advance(e.key==='ArrowLeft'?-1:1);
 }
});
window.addEventListener('pagehide',()=>stop());
sync();markCurrent();
