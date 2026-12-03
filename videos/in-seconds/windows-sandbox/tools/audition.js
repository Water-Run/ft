// 执行 node <本片>/tools/audition.js。所有生成物留在 out/audition，浏览器只在后台生成静帧。
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const puppeteer = require('puppeteer-core');
const kit = require('../../../../kit/tools/lib');
const root = path.join(__dirname, '..');
const out = path.join(root, 'out/audition');
const media = path.join(out, 'media');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const settings = JSON.parse(read('src/design/options.json'));
const project = JSON.parse(read('project.json'));
const script = require('../src/js/script');
const timing = {};
const timingSource = read('src/js/timing.zh.js');
new Function('window', timingSource)(timing);
const layout = script.layoutScript(timing.DUR);
const sample = settings.voiceCues.map(id => layout.cues[id].tts).join('');
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
const jsonInScript = value => JSON.stringify(value).replace(/</g,'\\u003c');
const embed = (file, kind) => 'data:' + kind + ';base64,' + fs.readFileSync(file).toString('base64');
const audio = file => embed(path.join(media,file),'audio/mpeg');
const time = sec => Math.floor(sec/60) + ':' + String(Math.floor(sec%60)).padStart(2,'0');
const sectionNames = {open:'试装之前',enable:'从哪里打开',kernel:'第二张桌面从哪来',trial:'试装与解压',boundary:'换个保存位置',close:'关窗再打开',outro:'片尾名单'};
const frames = [
  ['o2','片名'], ['t2','解压照片'], ['c2','关闭之后'],
];
const directions = [
  ['桌面操作','跟随安装包进入内层窗口，关窗后回到主机。'],
  ['文件对照','同时看两处保存位置，沿着照片的去向读结果。'],
];

function python(file, args, input) {
  const result = spawnSync(kit.PY(), [path.join(__dirname, file),...args], {
    input, encoding:'utf8', maxBuffer:1024*1024,
    env:{...process.env, ...kit.pyEnv('zh'), LVS_REPO:kit.REPO, PYTHONUTF8:'1', PYTHONIOENCODING:'utf-8',
         ...(kit.LOCAL.minimax_base ? {LVS_MINIMAX_BASE:kit.LOCAL.minimax_base} : {})},
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || file + ' 执行失败');
  return result.stdout.trim();
}
function film(trace) {
  const gsap = require.resolve('gsap/dist/gsap.min.js');
  const extraCSS = 'html,body{width:100%;height:100%;background:#e9f3fa}#stage{transform-origin:0 0}';
  let html = read('src/index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, url) =>
    '<style>' + read('src/'+url).replace(/@font-face\s*\{[^}]*\}/g,'') + '</style>');
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, url) => {
    const js = url.startsWith('vendor/') ? fs.readFileSync(gsap,'utf8') : read('src/'+url);
    return '<script>' + js.replace(/<\/script/gi,'<\\/script') + '\n<\/script>';
  });
  const init = 'window.REVIEW_PROJECT=' + jsonInScript(project) + '; window.REVIEW_TRACE=' + trace + ';';
  const fit = 'const stage=document.querySelector("#stage");function fit(){stage.style.transform="scale("+Math.min(innerWidth/1920, innerHeight/1080)+")"}fit();new ResizeObserver(fit).observe(document.documentElement);';
  return html.replace('</head>',() => '<style>'+extraCSS+'</style><script>'+init+'</script></head>')
             .replace('</body>',() => '<script>'+fit+'</script></body>');
}
async function screenshots() {
  const browser = await puppeteer.launch({executablePath:kit.CHROME(),headless:true,args:process.platform==='win32'?[]:['--no-sandbox']});
  try {
    const results = [];
    for (let i=0;i<directions.length;i++) {
      const page = await browser.newPage();
      await page.setViewport({width:1280,height:720});
      await page.setContent(film(i===1));
      await page.evaluate(() => window.READY);
      const images=[];
      for (const [id, label] of frames) {
        const cue = layout.cues[id];
        await page.evaluate(t=>window.seek(t),cue.end-.15);
        const data = await page.screenshot({type:'webp',quality:91,encoding:'base64'});
        images.push({label, data:'data:image/webp;base64,'+data});
      }
      await page.close();
      results.push(images);
    }
    return results;
  } finally { await browser.close(); }
}
function renderScript() {
  return script.SCRIPT.map((scene,i) => {
    const meta=layout.scenes[i];
    const prose=scene.cues.filter(c=>c[1]).map(([id, text]) => {
      const cue=layout.cues[id];
      return '<button type="button" class="cue" data-time="'+(cue.start+.15).toFixed(2)+'" aria-label="定位 '+id+'">'+id+'</button>'+escape(text);
    }).join(' ');
    return '<div class="paragraph"><h3>'+sectionNames[scene.id]+'<small class="time">'+time(meta.start)+' – '+time(meta.end)+'</small></h3><p>'+(prose||'仅画面署名。')+'</p></div>';
  }).join('');
}
function audioControl(file,label) {
  return '<audio controls preload="metadata" aria-label="'+escape(label)+'" src="'+audio(file)+'"></audio>';
}
async function main() {
  if (layout.problems.length) throw new Error(layout.problems.join('\n'));
  fs.mkdirSync(media,{recursive:true});
  const voices = python('voices.py',[],sample).split(/\r?\n/);
  if (voices.length!==settings.voices.length) throw new Error('候选音色数量不符');
  python('music.py',[media],JSON.stringify(require('../src/js/sound')(layout)));
  const images=await screenshots();
  const parts={
    TITLE:escape(project.titles.zh),CSS:read('src/design/review.css'),JS:read('src/design/review.js'),
    FILM:jsonInScript(film(false)),CLOCK:audio('timeline.mp3'),SCRIPT:renderScript(),SAMPLE:escape(sample),
    VOICES:settings.voices.map(([,name],i)=>'<article class="audioitem"><small>V'+(i+1)+'</small><h3>'+name+'</h3>'+audioControl(voices[i],name)+'</article>').join(''),
    MUSIC:settings.music.map(([id,name,note])=>'<article class="audioitem"><h3>'+name+'</h3><p>'+note+'</p>'+audioControl(id+'.mp3',name)+'</article>').join(''),
    FRAMES:directions.map(([name,note],i)=>'<article class="direction"><h3>'+name+'</h3><p>'+note+'</p><div class="framegrid">'+images[i].map(({label,data})=>'<button type="button" class="frame"><img src="'+data+'" alt="'+name+' · '+label+'"><span>'+label+'</span></button>').join('')+'</div></article>').join(''),
  };
  const html=read('src/design/review.html').replace(/\{\{(\w+)\}\}/g,(_,key)=>{
    if (!(key in parts)) throw new Error('未知模板字段 '+key);
    return parts[key];
  });
  const output=path.join(out,'index.html');
  fs.writeFileSync(output+'.part',html);
  fs.renameSync(output+'.part',output);
  console.log('审片页已生成：out/audition/index.html');
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
