// node tools/audition.js .  先运行 tools/voices.js、music_demo.py、audit.js。
const fs=require('node:fs');
const path=require('node:path');
const lib=require('../../../../kit/tools/lib');
const {L}=lib.layout('zh'),P=lib.PROJECT();
const round=lib.arg('round','r2');
if(!/^r[0-9]+$/.test(round)) throw Error('无效的轮次');
const dir=path.join(lib.needVideo(),'out/audition');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'remake/voices.json'),'utf8'));
const proof=JSON.parse(fs.readFileSync(path.join(lib.needVideo(),'review/approval.json'),'utf8')).languages.zh;
const voices=manifest.voices;
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const audio=(title,subtitle,url)=>`<article><h3>${title}</h3><p>${subtitle}</p>
<audio controls preload="metadata" src="remake/${url}"></audio></article>`;
const chosen=P.tts.voice.zh;
const collection=voices.map(v=>audio(v.name+(v.id===chosen?' · 本轮配音':''),v.id+' · '+v.speed+' 倍速',v.file)).join('');
const songs=[['relay','接力','102 拍，七个数据点排成切分旋律'],['loom','交织','114 拍，三拍子的玻璃音和错拍回应'],['paper','纸面','78 拍，电钢琴在低音上缓慢展开']];
const score=songs.map(([key,title,desc])=>audio(title+(key===P.audio.mood?' · 本轮配乐':''),desc,'music-'+key+'.mp3')).join('');
const frames=['o3','o9','a8','b11','c8','c11','d10','e7','e15','credits'];
const gallery=frames.map(id=>`<figure><a href="remake/${id}.png"><img width="1920" height="1080" alt="${id} 关键帧" src="remake/${id}.png"></a>
<figcaption><b>${id}</b>　${(L.cues[id].cap||'片尾署名').replaceAll('*','')}</figcaption></figure>`).join('');
const script=L.scenes.filter(s=>s.id!=='credits').map(s=>`<section class="copy"><aside>${time(s.start)}</aside>
<div><h3>${s.chap?s.chap.join('　'):'开场'}</h3><p>${L.order.filter(id=>L.cues[id].scene===s.id).map(id=>`<span><small>${id}</small>${L.cues[id].cap.replaceAll('*','')}</span>`).join('')}</p></div></section>`).join('');
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Carbon Design · 重做版</title>
<style>
@font-face{font-family:Plex;src:url(../../../../../assets/fonts/IBMPlexSans-Regular.ttf)}
@font-face{font-family:SC;src:url(../../../../../assets/fonts/IBMPlexSansSC-Regular.ttf)}
@font-face{font-family:Code;src:url(../../../../../assets/fonts/IBMPlexMono-Regular.ttf)}
*{box-sizing:border-box}body{margin:0;font:18px/1.65 Plex,SC;background:#fff;color:#161616}
a{color:#0f62fe;text-underline-offset:.18em}nav{background:#161616;padding:14px 5%;display:flex;gap:24px;flex-wrap:wrap}
nav a,header a{color:white;text-decoration:none}nav a:hover,header a:hover{text-decoration:underline}
header{display:grid;grid-template-columns:1fr 1fr;align-items:center;background:#0f62fe;color:white}
header div{padding:8% 10%}header h1{font-size:clamp(42px,5vw,94px);line-height:1.04;font-weight:400;margin:0}
header a{display:inline-block;border:1px solid white;padding:12px 24px;margin:4px 12px 4px 0}
main{max-width:1600px;margin:auto;padding:0 5% 6em}h2{margin:1.8em 0 .8em;font-size:36px;font-weight:400;padding-top:.6em;border-top:1px solid #161616}
h3,p,figure{margin:0}h3{font-size:24px}p{margin:.55em 0}figure img,header img{width:100%;display:block;height:auto}
header img{background:#161616}header .detail{padding:0;overflow:hidden;align-self:stretch;position:relative;background:#161616;min-height:340px}header .detail img{height:112.5%;width:auto;position:absolute;right:50%;top:0;transform:translateX(22%);clip-path:inset(0 0 0 56.4%)}figcaption{font-size:16px;padding:10px 0}figcaption b,small,aside{font:15px Code;color:#0f62fe}
.copy{display:grid;grid-template-columns:14% auto;padding:26px 0;border-bottom:1px solid #c6c6c6}
.copy p{max-width:46em;line-height:2.2}.copy span{margin-right:6px}small{padding-right:7px}aside{font-size:22px}
.two,.three{display:grid;gap:24px;grid-template-columns:repeat(2,minmax(0,1fr))}.three{grid-template-columns:repeat(3,minmax(0,1fr))}
article{background:#f4f4f4;padding:24px}article p{font-size:16px;overflow-wrap:anywhere}audio{width:100%}
@media(max-width:835px){.two,.three,header,.copy{grid-template-columns:1fr}nav{gap:14px;font-size:16px}.copy aside{margin-bottom:.6em}h2{font-size:28px}}
</style>
<nav><a href="#read">文案</a><a href="#voice">配音</a><a href="#music">配乐</a><a href="#frame">关键帧</a><a href="../../research/FACTS.md">事实依据</a></nav>
<header><div><h1>Carbon Design</h1><p>用电周报为什么一换底色就看不到标题？</p>
<p>中文第 3 稿　·　${time(L.total)}　·　${proof.status==='approved'?'文案已确认':'待校对'}</p>
<a href="../zh/preview-${round}.html">逐帧审片　→</a><a href="../zh/preview-${round}.mp4">播放视频　→</a></div>
<div class="detail"><img alt="用电周报的分层图" src="remake/o9.png"></div></header>
<main><h2 id="read">文案</h2><p>本轮从头改写，全部 70 句均为新稿。<a href="../../review/script.zh.${proof.content_sha256}.md">查看校对稿 ${proof.content_sha256.slice(0,8)}</a></p>
${script}<p>片尾只显示署名和开源信息，不配旁白。</p>
<h2 id="voice">同一段，两种声音</h2><p>MiniMax speech-2.8-hd。开场九句、首次提交和字号换算。视频采用单独合成的完整旁白。</p><div class="two">${collection}</div>
<h2 id="music">配乐小样</h2><div class="three">${score}</div>
<h2 id="frame">关键帧</h2><p>点击画面查看原尺寸。图表使用示例数据。</p><div class="two">${gallery}</div></main>
<script>document.addEventListener('play',e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()},true)</script></html>`;
const target=path.join(dir,'index.html'), old=path.join(dir,'first-cut.html');
if(fs.existsSync(target)&&!fs.existsSync(old)&&fs.statSync(target).size>1e6)fs.copyFileSync(target,old);
fs.writeFileSync(target,html);
