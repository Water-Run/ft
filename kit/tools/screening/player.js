'use strict';
const D=JSON.parse(document.getElementById('payload').textContent);
const $=id=>document.getElementById(id);
const v=$('film'),times=D.pts,end=times.length-1,cacheKey='ft-preview-v1:'+D.signature;
const sec=i=>times[i]/1e6;
const bounded=n=>Math.min(end,Math.max(0,Math.round(n)));
function frameAt(t){
 const q=Math.round(t*1e6);
 let a=0,b=times.length;
 while(a<b){const c=(a+b)>>1;if(times[c]<=q)a=c+1;else b=c}
 return Math.max(0,a-1);
}
function clock(t,ms=true){
 const n=Math.round(t*1000),pad=x=>String(x).padStart(2,'0');
 return pad(Math.floor(n/60000))+':'+pad(Math.floor(n/1000)%60)+(ms?'.'+String(n%1000).padStart(3,'0'):'');
}
function context(i){
 const t=sec(i),chap=D.chapters.findLast(c=>c[0]<=t+.00001)||D.chapters[0];
 const cue=D.cues.findLast(c=>c[0]<=t+.085);
 return {chap,cue:cue&&cue[0]>=chap[0]&&t<cue[3]+.75?cue:null};
}
const summary=i=>{const {chap,cue}=context(i);return cue?cue[1]+'　'+cue[2]:chap[1]};
function button(parent,title,click,cls=''){
 const item=document.createElement('button');
 item.type='button';item.textContent=title;item.className=cls;item.addEventListener('click',click);
 parent.append(item);return item;
}
function flag(message=''){$('alert').textContent=message;$('alert').hidden=!message}
function status(message){$('status').textContent=message}
function download(name,content,mime){
 const url=URL.createObjectURL(new Blob([content],{type:mime+';charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);
}
let frame=0,target=null,selected=null,undo=null,dirty=false,busy=0,failedImage=false;
const media=new Map(),chapterButtons=[],markerButtons=new Map();
let marks=[];
const sort=()=>marks.sort((a,b)=>a.f-b.f);
const selectedMark=()=>marks.find(m=>m.f===selected);
const bookmark=i=>clock(sec(i))+'　#'+i;
const textAt=m=>bookmark(m.f)+'　'+summary(m.f);
const imageKey=()=>D.signature+'-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-');
const validImage=u=>typeof u==='string'&&/^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/]+=*$/.test(u);
const writeState=()=>({version:1,frame,selected,marks,general:$('general').value});
function save(){
 try{
  localStorage.setItem(cacheKey,JSON.stringify(writeState()));
  dirty=false;
  status(failedImage?'截图待备份':busy?'正在保存截图…':'已保存到本机');
 }catch{
  dirty=true;status('未保存');
  flag('浏览器未能写入本地记录。离开前请点击「备份含图」保存到文件。');
 }
}
const storePromise=new Promise(resolve=>{
 try{
  const request=indexedDB.open('ft-review-images-v1',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('images');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=request.onblocked=()=>resolve(null);
 }catch{resolve(null)}
});
async function imageStore(mode,key,value){
 const db=await storePromise;
 if(!db)throw Error('图片库不可用');
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('images',mode==='get'?'readonly':'readwrite');
  const bucket=tx.objectStore('images');
  const req=mode==='get'?bucket.get(key):mode==='del'?bucket.delete(key):bucket.put(value,key);
  tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('存储失败'));
 });
}
async function readImage(id){
 if(!media.has(id)){
  let val;
  try{val=await imageStore('get',id)}catch{}
  if(!val)try{val=localStorage.getItem(id)}catch{}
  if(!validImage(val))throw Error('有一张截图未能读取，请导入备份。');
  media.set(id,val);
 }
 return media.get(id);
}
async function persistImage(id,uri){
 media.set(id,uri);
 try{await imageStore('put',id,uri)}
 catch{
  try{localStorage.setItem(id,uri)}
  catch{failedImage=true;flag('截图仍在此页，未写入本机。请在关闭前点击「备份含图」。')}
 }
}
function cleanupOld(){
 if(!undo)return;
 const unused=undo.removed.filter(id=>!marks.some(m=>m.images.includes(id)));
 for(const id of unused){
  media.delete(id);imageStore('del',id).catch(()=>{});try{localStorage.removeItem(id)}catch{}
 }
 undo=null;$('undo').hidden=true;
}
function changeWithUndo(fn){
 cleanupOld();
 const old=JSON.stringify({marks,selected}),prior=marks.flatMap(m=>m.images);
 fn();
 undo={old,removed:prior.filter(id=>!marks.some(m=>m.images.includes(id)))};
 $('undo').hidden=false;drawList();edit();save()
}
$('undo').onclick=()=>{
 if(!undo)return;
 const old=JSON.parse(undo.old);marks=old.marks;selected=old.selected;undo=null;$('undo').hidden=true;
 drawList();edit();if(selected!=null)seek(selected);save();
};
function tab(mark){
 $('chapters').hidden=mark;$('review').hidden=!mark;
 $('byChapter').setAttribute('aria-pressed',String(!mark));
 $('byMarker').setAttribute('aria-pressed',String(mark));
 if(mark)arrangePins();
}
function showFrame(i){
 frame=bounded(i);const t=sec(frame),ctx=context(frame);
 $('clock').textContent=clock(t);
 $('here').textContent=ctx.chap[1];
 $('cue').textContent=ctx.cue?ctx.cue[1]+'　'+ctx.cue[2]:ctx.chap[1];
 if(document.activeElement!==$('frame'))$('frame').value=frame;
 $('scrub').value=frame;
 $('scrub').parentElement.style.setProperty('--progress',(100*frame/Math.max(1,end))+'%');
 chapterButtons.forEach((el,j)=>el.classList.toggle('active',D.chapters[j]===ctx.chap));
 $('prevMark').disabled=!marks.length||marks[0].f>=frame;
 $('nextMark').disabled=!marks.length||marks.at(-1).f<=frame;
 for(const [pos,els] of markerButtons)els.forEach(b=>b.classList.toggle('active',pos===frame));
}
function seek(i){
 v.pause();
 if(!document.fullscreenElement)v.controls=false;
 frame=bounded(i);
 // 在目标帧的显示区间内取点，避开边界舍入和跨 GOP 的快速定位误差。
 const t=times[frame],until=times[frame+1]??D.end;
 target=frame;showFrame(frame);$('frame').value=frame;
 if(v.readyState>=1)v.currentTime=(t+(until-t)*.3)/1e6;
 save();
}
function position(){
 if(target!=null)return target;
 return frameAt(v.currentTime);
}
function step(n){seek(position()+n)}
function moveMarker(direction){
 const f=position(),m=direction<0?marks.findLast(x=>x.f<f):marks.find(x=>x.f>f);
 if(m)openMark(m);
}
function markHere(f=position(),focus=true){
 seek(f);
 let m=marks.find(x=>x.f===frame);
 if(!m){m={f:frame,note:'',images:[]};marks.push(m);sort()}
 selected=m.f;tab(true);drawList();edit();save();
 if(focus)$('comment').focus({preventScroll:true});
 return m;
}
function openMark(m){
 selected=m.f;seek(m.f);tab(true);edit();save();
}
function place(i){return i/Math.max(1,end)*100+'%'}
function arrangePins(){
 const slots=[],width=$('pins').clientWidth||800;
 for(const m of marks){
  const pin=markerButtons.get(m.f)?.[0];if(!pin)continue;
  const x=m.f/Math.max(1,end)*width;
  let lane=slots.findIndex(r=>r<x);if(lane<0)lane=slots.length;
  slots[lane]=x+24;pin.style.top=(1+lane*28)+'px';
 }
 const extra=28*Math.max(0,slots.length-1);
 $('pins').parentElement.style.height=(55+extra)+'px';$('divisions').style.top=extra+'px';
}
function drawList(){
 $('pins').replaceChildren();$('rows').replaceChildren();markerButtons.clear();
 $('count').textContent=marks.length||'';
 marks.forEach((m,j)=>{
  const pin=button($('pins'),String(j+1),()=>openMark(m));
  pin.style.left=place(m.f);pin.title=textAt(m);pin.setAttribute('aria-label','标记 '+(j+1)+' '+textAt(m));
  const row=button($('rows'),'',()=>openMark(m));
  const time=document.createElement('time'),label=document.createElement('span');
  time.textContent=clock(sec(m.f));row.append(time,label);row.dataset.frame=m.f;
  markerButtons.set(m.f,[pin,row]);updateRow(m);
 });
 arrangePins();showFrame(frame);
}
function updateRow(m){
 const b=markerButtons.get(m.f);
 if(!b)return;
 b[1].lastChild.textContent=(m.images.length?'图 '+m.images.length+'　':'')+(m.note.trim()||summary(m.f));
 b[1].title=textAt(m)+'　'+m.note;
}
function edit(){
 const m=selectedMark();
 $('empty').hidden=!!marks.length;$('editor').hidden=!m;
 $('gallery').replaceChildren();
 if(!m)return;
 $('backTo').textContent=bookmark(m.f)+' ↗';$('excerpt').textContent=summary(m.f);
 $('comment').value=m.note;
 const row=markerButtons.get(m.f)?.[1];
 if(row)$('rows').scrollTop=Math.max(0,row.offsetTop-$('rows').offsetTop-52);
 for(const id of m.images){
  const fig=document.createElement('figure'),img=document.createElement('img');img.alt='标记截图';
  $('gallery').append(fig);
  const view=button(fig,'',()=>{$('viewer').querySelector('img').src=img.src;$('viewer').showModal()});view.append(img);
  readImage(id).then(u=>img.src=u).catch(e=>{failedImage=true;flag(e.message)});
  button(fig,'移除图片',()=>changeWithUndo(()=>{m.images=m.images.filter(x=>x!==id)}),'subtle');
 }
}
function asData(file){
 return new Promise((res,rej)=>{
  const rd=new FileReader();rd.onload=()=>res(rd.result);rd.onerror=()=>rej(rd.error);rd.readAsDataURL(file)
 });
}
async function paste(files,toEditor){
 if(!files.length)return;
 const m=toEditor&&selectedMark()?selectedMark():markHere(position(),false);
 busy++;status('正在保存截图…');
 try{
  for(const f of files){
   const u=await asData(f);if(!validImage(u))throw Error('请选择 PNG、JPEG 或 WebP 截图。');
   const test=new Image();test.src=u;await test.decode();
   const id=imageKey();
   await persistImage(id,u);
   if(!marks.includes(m))continue;
   m.images.push(id);save();updateRow(m);
   if(selected===m.f)edit();
  }
 }catch(e){flag('截图添加失败。'+e.message)}
 finally{busy--;save()}
}
window.addEventListener('paste',e=>{
 const items=Array.from(e.clipboardData?.items||[]).filter(x=>x.kind==='file'&&x.type.startsWith('image/')).map(x=>x.getAsFile()).filter(Boolean);
 if(!items.length)return;e.preventDefault();paste(items,e.target===$('comment'));
});
$('pictures').onchange=e=>{paste([...e.target.files],true);e.target.value=''};
window.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
window.addEventListener('drop',e=>{
 if(!e.dataTransfer.files.length)return;e.preventDefault();paste([...e.dataTransfer.files],$('editor').contains(e.target));
});
$('dismiss').onclick=()=>$('viewer').close();
$('comment').oninput=e=>{const m=selectedMark();if(m){m.note=e.target.value;updateRow(m);save()}};
$('general').oninput=save;
$('backTo').onclick=()=>{if(selected!=null)seek(selected)};
$('remove').onclick=()=>changeWithUndo(()=>{
 marks=marks.filter(x=>x.f!==selected);selected=marks.at(-1)?.f??null;
});
$('prevMark').onclick=()=>moveMarker(-1);$('nextMark').onclick=()=>moveMarker(1);
$('stamp').onclick=()=>markHere();
$('play').onclick=()=>{if(v.paused)v.play().catch(()=>{});else v.pause()};
v.addEventListener('click',()=>{if(!v.controls)v.play().catch(()=>{})});
$('byChapter').onclick=()=>tab(false);$('byMarker').onclick=()=>tab(true);
$('locate').onsubmit=e=>{e.preventDefault();seek(Number($('frame').value));$('frame').blur()};
$('scrub').oninput=e=>seek(+e.target.value);
for(const n of [-300,-90,-30,-10,-1,0,1,10,30,90,300]){
 if(!n){const el=document.createElement('small');el.textContent='帧';$('steps').append(el);continue}
 const b=button($('steps'),(n>0?'+':'−')+Math.abs(n),()=>step(n));
 b.dataset.step=n;b.title=(n>0?'前进':'后退')+Math.abs(n)+' 帧';b.setAttribute('aria-label',b.title);
}
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.defaultPrevented||$('viewer').open||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  const count=e.ctrlKey||e.metaKey?e.shiftKey?300:90:e.altKey?30:e.shiftKey?10:1;
  e.preventDefault();step(e.key==='ArrowLeft'?-count:count);
 }else if(!e.metaKey&&!e.ctrlKey&&!e.altKey){
  if(e.key.toLowerCase()==='m'){e.preventDefault();markHere()}
  if(e.key==='['||e.key===']'){e.preventDefault();moveMarker(e.key==='['?-1:1)}
  if(e.code==='Space'&&!e.target.closest('button,video')){e.preventDefault();if(v.paused)v.play().catch(()=>{});else v.pause()}
 }
});
const rootName=D.slug+'-'+D.lang+'-'+D.round;
$('export').onclick=()=>{
 const body=[D.title+'　'+D.round,'稿本 '+D.hash,'视频 '+D.file,'整体意见', $('general').value,...marks.map(m=>textAt(m)+'\n'+m.note+(m.images.length?'\n截图 '+m.images.length+' 张，见含图备份':''))];
 download(rootName+'-意见.txt',body.join('\n\n'),'text/plain');
};
$('backup').onclick=async()=>{
 if(busy){flag('截图正在写入，请在保存完成后再备份。');return}
 try{
  const state=JSON.parse(JSON.stringify(writeState())),images={};
  for(const id of new Set(state.marks.flatMap(m=>m.images)))images[id]=await readImage(id);
  download(rootName+'-含图备份.json',JSON.stringify({format:'ft-review-1',signature:D.signature,hash:D.hash,video:D.file,title:D.title,...state,images}),'application/json');
 }catch(e){flag('备份未完成。'+e.message)}
};
function validState(s){
 return s&&typeof s.general==='string'&&Array.isArray(s.marks)&&new Set(s.marks.map(m=>m.f)).size===s.marks.length&&
  s.marks.every(m=>Number.isInteger(m.f)&&m.f>=0&&m.f<=end&&typeof m.note==='string'&&Array.isArray(m.images)&&
  m.images.every(id=>typeof id==='string'&&id.startsWith(D.signature+'-')&&/^[a-f0-9-]+$/.test(id)));
}
function loadState(s){
 marks=s.marks;sort();$('general').value=s.general;frame=Number.isFinite(s.frame)?bounded(s.frame):0;
 selected=marks.some(m=>m.f===s.selected)?s.selected:marks[0]?.f??null;
}
$('restore').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file||busy)return;
 try{
  const obj=JSON.parse(await file.text());
  if(obj.format!=='ft-review-1'||obj.signature!==D.signature||!validState(obj))throw Error('请选择本轮预览的含图备份。');
  const ids=[...new Set(obj.marks.flatMap(m=>m.images))];
  if(ids.some(k=>!validImage(obj.images?.[k])))throw Error('备份图片不完整。');
  if((marks.length||$('general').value)&&!confirm('恢复将替换本轮当前记录。请先备份需要保留的内容。继续恢复？'))return;
  busy++;v.pause();cleanupOld();failedImage=false;flag();
  try{
   for(const id of ids)await persistImage(id,obj.images[id]);
   loadState(obj);drawList();edit();tab(!!marks.length);seek(frame);
  }finally{busy--;save()}
 }catch(e){flag('恢复失败。'+e.message)}
};
$('frame').max=end;$('scrub').max=end;$('maximum').textContent='/ '+end;
$('total').textContent=clock(D.end/1e6,false);
$('edition').textContent='有声预览　/　'+D.round.toUpperCase()+'　·　'+D.width+' × '+D.height+'　·　'+Number(D.fps.toFixed(3))+' fps';
$('version').textContent=D.lang+'　/　'+D.hash.slice(0,12);
$('credit').textContent=[D.planner&&'策划　'+D.planner,D.models.length&&'制作　'+D.models.join('、')].filter(Boolean).join('　　 ');
document.title=D.title+' · '+D.round;document.querySelector('h1').textContent=D.title;
for(const [start,name] of D.chapters){
 const n=frameAt(start),b=button($('chapters'),'',()=>{seek(n);v.play().catch(()=>{})});
 const t=document.createElement('time');t.textContent=clock(start,false);b.append(t,name);chapterButtons.push(b);
 const line=document.createElement('i');line.style.left=place(n);$('divisions').append(line);
}
try{
 const state=JSON.parse(localStorage.getItem(cacheKey)||'null');
 if(validState(state))loadState(state);
 else if(D.slug==='amd-early')$('general').value=localStorage.getItem('amd-early-'+D.hash+'-'+D.file)||'';
 status(state?'已恢复本机记录':'本机自动保存');
}catch{dirty=true;flag('本地存储不可用，请使用含图备份。')}
drawList();edit();tab(!!marks.length);
v.onloadedmetadata=()=>{if(frame>0)seek(frame);else showFrame(0)};
v.onseeked=()=>{
 if(v.seeking)return;
 const actual=frameAt(v.currentTime);
 target=null;showFrame(actual);save();
};
v.onpause=()=>{$('play').textContent='播放';if(target==null){showFrame(frameAt(v.currentTime));save()}};
v.onplay=()=>{v.controls=true;$('play').textContent='暂停';target=null};
v.ontimeupdate=()=>{if(!v.seeking&&target==null)showFrame(frameAt(v.currentTime))};
if(v.requestVideoFrameCallback){
 function presented(_,meta){
  if(!v.paused&&!v.seeking&&target==null)showFrame(frameAt(meta.mediaTime));
  v.requestVideoFrameCallback(presented)
 }
 v.requestVideoFrameCallback(presented);
}
v.onerror=()=>flag('无法读取 '+D.file+'。请把 HTML 和同名 MP4 保存在同一目录，用支持 H.264 的浏览器打开。');
v.src=D.file;$('media').href=D.file;
window.addEventListener('resize',arrangePins);
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
window.addEventListener('beforeunload',e=>{if(dirty||busy||failedImage){e.preventDefault();e.returnValue=''}});
