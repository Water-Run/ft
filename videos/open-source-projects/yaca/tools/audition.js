// 生成本地审片页 out/audition/index.html：全文、配音候选、配乐小样、关键帧与 2008 样片。
// 用法：node videos/open-source-projects/yaca/tools/audition.js   媒体文件（voice/、music/、kf/、cap/）须已放在 out/audition/ 下
const fs = require('fs'), path = require('path');
const V = path.resolve(__dirname, '..'), OUT = path.join(V, 'out', 'audition');
const { SCRIPT, layoutScript } = require(path.join(V, 'src/js/script.js'));
const L = layoutScript({}), mm = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
const pick = (s) => new Set(s.split(' '));
const YOURS = pick('o1 o2 o2b o3 o3b o4 o5 o5b o5c o6 o6b w1 w2 w2b w3 w4 l3 l4 l4b c1 c4 s1 s2 s3 s4 s9 s10 s10b s13 s14 u2 u6 u7'), README = pick('w5 w6 w6b w6c w6d t4 t6 t6b t7 t9 t10 t11 t11b t12 l5 l6 l7 l8 l8b s6 s6b s7 s8 s11 s12 s14b s16 u2b u3 u3b u4 u5 u5b u8 u9 f1 f2 f3');
const src = (id) => (YOURS.has(id) ? 'y' : README.has(id) ? 'r' : 'n');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = SCRIPT.filter((s) => s.cues.some((c) => c[1])).map((s) => {
  const at = L.scenes.find((x) => x.id === s.id);
  return `<section class="ch"><h3>${s.chap ? s.chap.join('　') : s.id === 'open' ? '开场' : '收尾'}<small>${mm(at.start)}–${mm(at.end)}</small></h3><p>${s.cues.filter((c) => c[1]).map((c) => `<span class="${src(c[0])}"><i>${c[0]}</i>&#8288;${esc(c[1])}</span>`).join('')}</p></section>`;
}).join('');
const radio = (name, v, label) => `<label><input type="radio" name="${name}" value="${v}">${label}</label>`;
const voices = [['1-stubborn', '嘴硬竹马', 'Stubborn_Friend，青年男声'], ['2-sincere', '真诚青年', 'Sincere_Adult，青年男声'], ['3-gentle', '温润青年', 'Gentle_Youth，青年男声'], ['4-jingying', '精英青年', 'male-qn-jingying-jingpin，青年男声'], ['5-senior', '温柔学姐', 'Gentle_Senior，青年女声']];
const music = [['a', '甲　机箱', '92 拍。方波琶音加调频电钢，像一台老机器慢慢转起来'], ['b', '乙　说明书', '76 拍。电钢为主，慢，留白多'], ['c', '丙　轨道', '104 拍。两组音各走各的圈，最后合到一起']];
const dirs = [['a', '甲　版本标尺', '全片一把尺，从 2000 年到今天。智能体堆在 1809 右边，yaca 的横条贯穿整把尺。'], ['b', '乙　真机桌面', '2008 的实录就是舞台，解释都发生在窗口里。实拍最多，要补拍的也最多。'], ['c', '丙　行星与卫星', '标志里的两个角色当主角。1809 是一道轨道，智能体都挤在外面。']];
const html = `<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>yaca 审片页 · 第 1 稿</title><style>
:root{--n:#000080;--k:#14161c;--g:#5d6068;--l:#d5d5cf}*{box-sizing:border-box}body{margin:0;background:#f6f6f2;color:var(--k);font:17px/1.75 "PingFang SC","Microsoft YaHei",system-ui,sans-serif}
main{max-width:1080px;margin:0 auto;padding:48px 28px 160px}h1{font-size:38px;line-height:1.2;margin:0 0 8px}h2{font-size:26px;margin:64px 0 6px;padding-top:18px;border-top:3px solid var(--k)}h3{font-size:19px;margin:26px 0 4px}h3 small{font-weight:400;color:var(--g);margin-left:12px;font-variant-numeric:tabular-nums}p{margin:4px 0 12px}.sub{color:var(--g)}
.ch p{font-size:19px;line-height:2}.ch span{margin-right:.9em;padding-bottom:2px;border-bottom:2px solid transparent}.ch span.y{border-color:var(--n)}.ch span.r{border-color:#b9b9b2}.ch i{font:12px ui-monospace,Menlo,monospace;color:var(--g);margin-right:4px;vertical-align:3px}
.key span{margin-right:22px;border-bottom:2px solid transparent}.key .y{border-color:var(--n)}.key .r{border-color:#b9b9b2}.row{display:grid;grid-template-columns:230px 1fr;gap:20px;align-items:center;padding:12px 0;border-bottom:1px solid var(--l)}.row audio{width:100%}.row small{display:block;color:var(--g)}label{cursor:pointer;font-weight:600}input[type=radio]{accent-color:var(--n);margin-right:8px;width:17px;height:17px;vertical-align:-2px}
.kf{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:8px 0 30px}.kf img{cursor:zoom-in}.kf img.big{position:fixed;inset:0;margin:auto;width:auto!important;max-width:100vw;max-height:100vh;z-index:9;cursor:zoom-out}.kf img,video{width:100%;display:block;border:1px solid var(--l)}li{margin:6px 0}
#bar{position:fixed;left:0;right:0;bottom:0;background:var(--n);color:#fff;padding:14px 28px;display:flex;gap:20px;align-items:center;justify-content:center;flex-wrap:wrap}#bar button{font-family:inherit;font-size:16px;font-weight:600;padding:9px 20px;border:0;background:#fff;color:var(--n);cursor:pointer}
@media(max-width:720px){.row,.kf{grid-template-columns:1fr}}</style><main>
<h1>yaca：给老 Windows 准备的 Coding Agent</h1><p class="sub">第 1 稿，估算 ${mm(L.total)}。听一段、看一眼、选一个，底部按钮会把选择拼成一句话。</p>
<h2>先看这几处</h2><ol>
<li><b>Win2000 没有照原话写。</b>yaca 的手册写明还没在 Windows 2000 上实测，现稿说「设计上兼容到 Windows 2000，实机目前只跑到这台 2008」。实测通过就能改回「插上……Win2000 吧」。</li>
<li><b>Win7「保有量极大」改成了「国内保有量还不小」。</b>国内占 4.05%，全球只有 0.42%（StatCounter，2026 年 11 月）。</li>
<li><b>DeepSeek 那句还缺真机画面。</b>已确认这台 2008 上的 yaca 能连到 DeepSeek，但没有用密钥跑过任务。</li>
<li><b>GitHub 上还没有正式版可下载。</b>片子发出之前要先发布。</li>
<li><b>启动 0.2 秒、内存 15 MB 是这次在 2008 上测的。</b>第一次打开是 0.3 秒，所以稿子写「再次打开」。正式版出来后会重测。</li></ol>
<h2>全文</h2><p class="key sub"><span class="y">来自你的原话</span><span class="r">来自 README</span><span>新写的句子</span></p>${text}
<h2>视觉方向</h2>${dirs.map(([k, n, d]) => `<h3>${radio('visual', n.replace('　', ' '), n)}</h3><p>${d}</p><div class="kf"><a href="kf/${k}1.png" target="_blank"><img src="kf/${k}1.png" alt="${n} 开场"></a><a href="kf/${k}2.png" target="_blank"><img src="kf/${k}2.png" alt="${n} 正文"></a></div>`).join('')}
<h2>2008 样片</h2><p>在 Windows Server 2008 SP2 真机上录的，程序是真的，答复是预置的示例文本。正式片会换成真实模型。</p><video src="cap/sample.mp4" controls muted loop playsinline></video>
<h2>配音</h2><p class="sub">MiniMax speech-2.8-hd，语速 1.1，念的都是现稿里的同一段。yaca 暂读「呀卡」，读法不对请直接说。</p>${voices.map(([f, n, d]) => `<div class="row"><div>${radio('voice', n, n)}<small>${d}</small></div><audio controls preload="metadata" src="voice/${f}.mp3"></audio></div>`).join('')}
<h2>配乐</h2>${music.map(([f, n, d]) => `<div class="row"><div>${radio('music', n.replace('　', ' '), n)}<small>${d}</small></div><audio controls preload="metadata" src="music/${f}.mp3"></audio></div>`).join('')}
</main><div id="bar"><span id="sum">还没有选择</span><button id="copy">复制我的选择</button></div><script>
const N={visual:'视觉',voice:'配音',music:'配乐'},read=()=>Object.keys(N).map(k=>{const e=document.querySelector('input[name='+k+']:checked');return e?N[k]+'：'+e.value:null}).filter(Boolean).join('；');
document.addEventListener('change',()=>{document.getElementById('sum').textContent=read()||'还没有选择'});
document.addEventListener('play',e=>{document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);
document.querySelectorAll('.kf img').forEach(i=>i.onclick=()=>i.classList.toggle('big'));
document.getElementById('copy').onclick=async()=>{const b=document.getElementById('copy'),t=read();if(!t)return;try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}b.textContent='已复制';setTimeout(()=>b.textContent='复制我的选择',1500)};
</script></html>`;
const missing = [...html.matchAll(/(?:src|href)="([^"]+\.(?:mp3|mp4|png))"/g)].map((m) => m[1]).filter((f) => !fs.existsSync(path.join(OUT, f)));
// 图、音、视频都嵌进网页：单个文件，应用内的浏览器面板读不到旁边的音视频文件
const MIME = { mp3: 'audio/mpeg', mp4: 'video/mp4', png: 'image/png' };
const single = html.replace(/<a href="kf[^>]*>(<img[^>]*>)<\/a>/g, '$1').replace(/src="([^"]+\.(mp3|mp4|png))"/g, (m, f, e) => (missing.includes(f) ? m : `src="data:${MIME[e]};base64,${fs.readFileSync(path.join(OUT, f)).toString('base64')}"`));
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'index.html'), single);
const known = new Set(SCRIPT.flatMap((s) => s.cues.map((c) => c[0]))), stale = [...YOURS, ...README].filter((id) => !known.has(id));
console.log(`审片页 ${path.relative(process.cwd(), path.join(OUT, 'index.html'))}；缺文件 ${missing.length ? missing.join(' ') : '无'}；失效句号 ${stale.length ? stale.join(' ') : '无'}`);
