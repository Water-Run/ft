// 生成本地审片页 out/audition/index.html（out/ 不入库）。文案取自 src/js/script.js，与校对稿同源。
// 依赖：out/audition/voices/（配音候选与 voices.json）、out/audition/music/（tools/music_demos.py 的产物）、shots/page__design_*.png（look.js 的关键帧截图）
// 用法：node videos/in-seconds/regex/tools/audition.js
const fs = require('fs'), path = require('path');
const V = path.resolve(__dirname, '..'), OUT = path.join(V, 'out', 'audition');
process.env.VLANG = 'zh';
const S = require(path.join(V, 'src', 'js', 'script.js'));
const L = S.layoutScript();
const review = fs.readdirSync(path.join(V, 'review')).filter((f) => /^script\.zh\.[0-9a-f]{64}\.md$/.test(f)).map((f) => ({ f, t: fs.statSync(path.join(V, 'review', f)).mtimeMs })).sort((a, b) => b.t - a.t)[0];
const sha = review ? review.f.split('.')[2] : '（未导出）';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
const terms = (s) => esc(s).replace(/\*(.+?)\*/g, '<mark>$1</mark>');

// 关键帧：拷进 out/audition/frames/
fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
for (const d of 'def') for (const f of [1, 2, 3]) {
  const src = path.join(V, 'shots', `page__design_${d}_html_f_${f}.png`);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(OUT, 'frames', `${d}${f}.png`));
}
const voices = JSON.parse(fs.readFileSync(path.join(OUT, 'voices', 'voices.json'), 'utf8'));

// ── 内容 ──
const SCENE = {
  open: ['开场', 'Ctrl+F 只能找写死的词 → 换个说法：只说日期长什么样 → 片名卡'],
  what: ['它是什么', '同一行字上，从 2026 写到 \\d{4}-\\d{2}-\\d{2}，每步亮出实测的匹配'],
  scan: ['电脑怎么试', '拆成十小段，逐个位置去对；订单号卡在第 5 段，日期十段全对'],
  hist: ['历史', '1951 克莱尼的「正则事件」与三种运算 → 汤普森把它做进编辑器（1968 论文）→ grep 取名自 g/re/p'],
  status: ['地位', 'Perl 把本事越做越多、各语言照搬；今天从编程语言、数据库到 Excel 都认它；Perl 作者：只沾一点边'],
  fun: ['有趣与争议', '六千多字符的邮箱正则、「两个问题」的玩笑；回溯：每多一个 a 耗时翻倍 → Cloudflare 2019 年 27 分钟 → 汤普森的做法本来就不回头'],
  end: ['结论', '一行符号描述样子；生在数学里，如今到处都是；也得知道电脑怎么试'],
  outro: ['片尾名单', '无旁白'],
};
const VOICE_META = {
  'Chinese (Mandarin)_Southern_Young_Man': ['南方小哥', '质朴的青年男声，带一点南方口音'],
  'Chinese (Mandarin)_Unrestrained_Young_Man': ['不羁青年', '潇洒的青年男声，标准普通话'],
  'male-qn-qingse-jingpin': ['青涩青年（精品）', '年轻、干净的男声'],
  'Chinese (Mandarin)_Sweet_Lady': ['甜美女声', '温柔的青年女声；Whisper 回听有几处咬字偏软（「挨个去搜」被听成「挨个举手」）'],
  danya_xuejie: ['淡雅学姐', '清淡的青年女声'],
};
const MUSIC = [
  { id: 'm1', name: '逐格', bpm: 120, desc: '十六分音符的短拨弦像光标一格一格往前走；每到第四小节，一组玻璃质的钟声落在「对上了」的那一下。低音与轻滴答在推进段进来，最高处加铺底与很轻的底鼓，收束回到只剩拨弦。', fit: '贴合「逐个起点去比」：拨弦的格子可以和字带上的格子一一对齐，钟声对齐每次匹配。', secs: [['引子', 0, 12], ['推进', 12, 28], ['最高处', 28, 48], ['收束', 48, 64]] },
  { id: 'm2', name: '模式', bpm: 80, desc: '木琴质的四音动机反复四遍，另一声部三音一组错开叠上去，重音不断移位，像同一个模式在文字上滑动。暖色铺底贯穿，后段加低音与很轻的沙锤。', fit: '贴合「描述样子」与重复次数：四音一组 = {4}；更安静，旁白空间最大。', secs: [['引子', 0, 12], ['推进', 12, 27], ['最高处', 27, 48], ['收束', 48, 64]] },
  { id: 'm3', name: '暗流', bpm: 120, desc: '滤波的锯齿铺底慢慢打开，八分音符的低音推着走；最高处加一条上行琶音和底鼓，收着用，随后滤波合拢。', fit: '更有电影感，适合深色的方向（B、C）；层次靠滤波开合，不靠堆鼓。', secs: [['引子', 0, 12], ['推进', 12, 28], ['最高处', 28, 48], ['收束', 48, 64]] },
];
const DIRS = [
  { id: 'D', name: '语法高亮', palette: ['#0D0E12', '#4FD6E0', '#FF6AA8', '#FFC24B', '#A6E35A'], method: '借写正则时最熟悉的样子：<b>每一类记号一种颜色</b>——转义类 <code>\\d</code> 青、量词 <code>{4}</code> <code>+</code> 粉、分组 <code>( )</code> 琥珀、锚点 <code>$</code> 绿。文字里被某一段「吃掉」的字符，染上那一段的颜色。观众看的是「哪一段对上了哪几个字」。', through: '贯穿对象：正则写在两道斜杠之间，画面本身就是一个 <code>/…/g</code> 字面量。what 里颜色一段段长出来；scan 里十段逐格落到字上，卡住的那段红框；fun 里 <code>(a+)+$</code> 的琥珀括号把四个 a 分成 8 种组，旁边是实测耗时的柱子。片名卡背后压着全片出现过的正则当纹理。', feel: '最像编辑器里的正则高亮，颜色本身就带着「这是正则」的辨识度；暗底，适合 m1 或 m3。' },
  { id: 'E', name: '状态机', palette: ['#F1EEE6', '#1A1B1F', '#2350D8', '#E0362C', '#E2DED3'], method: '把正则画成<b>一串圆圈和箭头</b>：每读进一个字符沿箭头走一步，走到双圈就是对上了。这正是克莱尼那份备忘录的题目（神经网络与有限自动机）、汤普森 1968 年论文的做法。观众看的是「电脑此刻走到了哪一步」。', through: '贯穿对象：同一张状态图。scan 里蓝色走过四条 <code>\\d</code> 边，在 <code>-</code> 边上变红虚线；hist 里正好讲克莱尼与汤普森；fun 里 <code>(a+)+</code> 的里圈和外圈让每个 a 有两条路，下方一棵二叉树逐层翻倍，读到 b 全部走不通。', feel: '方格纸、墨线、蓝与红：像教科书和论文插图，最能把「历史」和「为什么会卡死」讲成同一件事。' },
  { id: 'F', name: '终端', palette: ['#0C0D0B', '#E6E3D6', '#FF4B3E', '#9BD86A', '#8F8D80'], method: '全画面是<b>一块等宽字符网格</b>（全角字占两格），一切按格子对齐；匹配用 grep <code>--color</code> 的缺省样式：<b>粗体红字</b>。正则在命令行里真的跑，结果一行行打出来。观众看的是「真实的工具输出」。', through: '贯穿对象：同一个终端会话。片名卡是一条 <code>grep -oP</code> 和它打出的两个日期；scan 是逐个起点的跟踪日志（<code>@3 7 \\d\\d\\d\\d- ✗ 第 5 段要「-」</code>）；hist 讲到 grep 时命令行本身就是历史；fun 里输入一行比一行长，方块字符画出的耗时条猛地变长。', feel: '最「程序员」的质感，信息诚实；动画靠逐字打出与光标，节奏可以卡在配乐的格子上（m1）。' },
];
const ROUNDS = [
  ['第 1 稿', '11-30 交出', '以「日期正则怎么写、电脑怎么找」为主线，历史只讲 Kleene，另有 5 个符号的速览与 2026-13-45 的边界。'],
  ['第 2 稿·草', '按 12-01 要求', '改为「是什么 → 历史 → 地位 → 有趣与争议」。先补取证：汤普森 1968 原文（扫描页）、Ritchie 的 QED 史、McIlroy 讲 grep 的由来、Larry Wall 原话、POSIX/ECMAScript/Java/数据库/Excel 文档、Friedl 考证的「两个问题」、Cloudflare 与 Stack Overflow 事故报告、邮箱正则、Russ Cox；本机实测回溯爆炸（Python、Node.js）。'],
  ['自审 1', '找到 5 类问题', '「段」没交代就说「前四段」；「把它搬进电脑的是汤普森」过度（原文只支持「编辑器」）；三种运算列了却没有下文；「Perl 添了一大批新写法」不是原话；「分法」「Perl 一路的引擎」与实测不符；结尾只总结了机制，回答不了新的主问题。'],
  ['自审 2', '超时 4 秒', '星号的来历只留在画面；地位一句压短；「Python、JavaScript 的引擎」改为「很多引擎」，引擎名放画面；结尾收紧。只删内容，不压停顿。'],
  ['自审 3', '通读全文', '两个「后来」连用；「贝尔实验室的他」别扭；「它代理的网站」「保证运行时间」是行话；三种运算补上下文——维基百科的形式定义正是连接、或、星号三样，于是有了「这三种运算，至今还是正则的骨架」；加回六千多字符的邮箱正则。'],
  ['自审 4', '定稿交审', '「只沾一点边」会让观众问「为什么」，改成「这样的「正则」」，承接上一句「本事越做越多」；补读法（行 háng、年份、g/re/p、CPU）。按字数估算旁白约 162 秒，全片余量约 7 秒。'],
];
// ── 页面 ──
const scriptHtml = L.scenes.map((sc) => {
  const [title, gist] = SCENE[sc.id] || [sc.id, ''];
  const rows = L.order.filter((id) => L.cues[id].scene === sc.id).map((id) => {
    const c = L.cues[id];
    if (c.silent) return `<li class="silent"><code>${id}</code><span>（无旁白，画面停留 ${c.d.toFixed(1)} 秒${id === 'oT' ? '：片名卡' : '：片尾名单'}）</span></li>`;
    return `<li><code>${id}</code><span>${terms(c.cap)}</span></li>`;
  }).join('');
  return `<section class="scene"><header><span class="tc">${fmt(sc.start)}<i>–</i>${fmt(sc.end)}</span><h3><code>${sc.id}</code> ${esc(title)}</h3><p>${esc(gist)}</p></header><ol>${rows}</ol></section>`;
}).join('\n');
const reading = L.scenes.filter((s) => s.id !== 'outro').map((sc) => `<p>${L.order.filter((id) => L.cues[id].scene === sc.id && !L.cues[id].silent).map((id) => terms(L.cues[id].cap)).join('')}</p>`).join('');
const nChars = L.order.map((id) => L.cues[id]).filter((c) => !c.silent).reduce((n, c) => n + c.cap.replace(/[*，。：；、？「」\s]/g, '').length, 0);
const ttsLen = voices.text.replace(/[，。：；、？「」\s]/g, '').length;
const voiceHtml = Object.entries(voices.voices).map(([id, v], k) => {
  const [nm, note] = VOICE_META[id] || [id, ''];
  const est = nChars / (ttsLen / v.d);
  return `<article class="voice"><div class="vk">v${k + 1}</div><div class="vb"><h4>${esc(nm)}</h4><p class="vid"><code>${esc(id)}</code></p><p>${esc(note)}</p><audio controls preload="metadata" src="voices/${encodeURIComponent(v.file)}"></audio></div><dl><dt>样段</dt><dd>${v.d.toFixed(1)} s</dd><dt>语速</dt><dd>${(ttsLen / v.d).toFixed(1)} 字/秒</dd><dt>全片旁白约</dt><dd>${Math.round(est)} s</dd></dl></article>`;
}).join('\n');
const musicHtml = MUSIC.map((m) => `<article class="track"><div class="tk">${m.id}</div><div class="tb"><h4>${esc(m.name)} <span>${m.bpm} 拍/分</span></h4><p>${esc(m.desc)}</p><p class="fit">${esc(m.fit)}</p><div class="secs">${m.secs.map(([n, a, b]) => `<span style="flex:${b - a}"><b>${n}</b><i>${a}–${b}s</i></span>`).join('')}</div><audio controls preload="metadata" src="music/${m.id}.mp3"></audio></div></article>`).join('\n');
const dirHtml = DIRS.map((d) => `<article class="dir" id="dir-${d.id}"><header><div class="dk">${d.id}</div><div><h4>${esc(d.name)}</h4><div class="sw">${d.palette.map((c) => `<i style="background:${c}" title="${c}"></i>`).join('')}<code>${d.palette.join(' ')}</code></div></div></header><p>${d.method}</p><p class="mute">${d.through}</p><p class="mute">${esc(d.feel)}</p><div class="frames">${[['1', '片名卡 · o4'], ['2', '机制 · e4'], ['3', '争议 · f8']].map(([f, cap]) => `<figure><a href="frames/${d.id.toLowerCase()}${f}.png" target="_blank"><img src="frames/${d.id.toLowerCase()}${f}.png" alt="方向 ${d.id} ${cap}"></a><figcaption>${cap}</figcaption></figure>`).join('')}</div></article>`).join('\n');

const html = `<!doctype html>
<html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>正则表达式 · 审片页</title>
<style>
@font-face { font-family: "Sans SC"; src: url("../../../../../assets/fonts/NotoSansSC.ttf"); font-weight: 100 900; }
@font-face { font-family: "Mono"; src: url("../../../../../assets/fonts/JetBrainsMono.ttf"); font-weight: 100 800; }
@font-face { font-family: "Inter"; src: url("../../../../../assets/fonts/Inter.ttf"); font-weight: 100 900; }
:root { --paper: #F5F4F0; --ink: #141518; --mute: #66645E; --rule: #DAD7CF; --acc: #2F55F0; --sel: #DCE3FF; --card: #FFFFFF; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { background: var(--paper); color: var(--ink); font: 400 17px/1.75 "Sans SC", "Inter", system-ui; -webkit-font-smoothing: antialiased; scroll-behavior: smooth; }
body { background: var(--paper); }
code, .mono { font-family: "Mono", ui-monospace, monospace; font-size: 0.92em; }
a { color: var(--acc); }
mark { background: var(--sel); color: var(--ink); padding: 0 3px; }
.wrap { max-width: 1180px; margin: 0 auto; padding: 0 32px; }
nav { position: sticky; top: 0; z-index: 5; background: var(--paper); border-bottom: 1px solid var(--rule); }
nav .wrap { display: flex; align-items: center; gap: 24px; height: 56px; font-family: "Mono"; font-size: 15px; }
nav .re { color: var(--mute); white-space: nowrap; overflow-x: auto; }
nav .re a { color: var(--ink); text-decoration: none; padding: 2px 4px; }
nav .re a:hover { background: var(--sel); }
nav .re i { font-style: normal; color: var(--acc); }
nav .flag { margin-left: auto; color: var(--mute); white-space: nowrap; }
.hero { padding: 72px 0 40px; border-bottom: 1px solid var(--rule); }
.hero .pat { font: 500 clamp(20px, 6vw, 72px)/1.1 "Mono"; overflow-wrap: anywhere; letter-spacing: -1px; color: var(--mute); }
.hero .pat .re-e { color: #0E7F88; } .hero .pat .re-q { color: #C42A6E; } .hero .pat .re-a { color: #3F7A0C; } .hero .pat s { text-decoration: none; color: #9A978F; }
.hero h1 { margin: 22px 0 10px; font: 900 clamp(40px, 7vw, 88px)/1.05 "Sans SC"; letter-spacing: -2px; }
.hero h1 span { font: 800 1em/1 "Inter"; letter-spacing: -3px; color: var(--acc); }
.hero p { max-width: 760px; color: var(--mute); }
.meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1px; background: var(--rule); border: 1px solid var(--rule); margin-top: 36px; }
.meta div { background: var(--paper); padding: 14px 18px; }
.meta dt { font: 500 13px "Mono"; color: var(--mute); }
.meta dd { font-weight: 600; }
.pick { overflow-wrap: anywhere; margin-top: 28px; padding: 20px 24px; background: var(--ink); color: var(--paper); font-family: "Mono"; font-size: 15px; line-height: 1.9; }
.pick b { color: #9FB2FF; font-weight: 500; }
.pick span { color: #A9A7A1; }
section.block, .dir { scroll-margin-top: 64px; }
section.block { padding: 64px 0 24px; border-bottom: 1px solid var(--rule); }
.bh { display: flex; align-items: baseline; gap: 18px; margin-bottom: 8px; flex-wrap: wrap; }
.bh .no { font: 500 15px "Mono"; color: var(--acc); }
.bh h2 { font: 800 34px/1.2 "Sans SC"; letter-spacing: -0.5px; }
.bh .hint { color: var(--mute); font-size: 15px; }
.lead { color: var(--mute); max-width: 820px; margin-bottom: 26px; }
.tabs { display: flex; gap: 0; margin: 18px 0 22px; border: 1px solid var(--ink); width: max-content; font-family: "Mono"; font-size: 14px; }
.tabs button { background: transparent; border: 0; padding: 8px 18px; cursor: pointer; font: inherit; color: var(--ink); }
.tabs button[aria-pressed="true"] { background: var(--ink); color: var(--paper); }
.reading p { margin: 0 0 14px; max-width: 820px; font-size: 19px; line-height: 1.95; }
.scene { display: grid; grid-template-columns: 240px 1fr; gap: 28px; padding: 22px 0; border-top: 1px solid var(--rule); }
.scene header .tc { font: 500 14px "Mono"; color: var(--mute); }
.scene header .tc i { font-style: normal; padding: 0 4px; }
.scene header h3 { font: 700 21px/1.4 "Sans SC"; margin: 4px 0; }
.scene header h3 code { color: var(--acc); font-weight: 500; margin-right: 4px; }
.scene header p { color: var(--mute); font-size: 14px; line-height: 1.6; }
.scene ol { list-style: none; }
.scene li { display: grid; grid-template-columns: 52px 1fr; padding: 5px 0; font-size: 18px; }
.scene li code { color: var(--mute); font-size: 14px; padding-top: 4px; }
.scene li.silent span { color: var(--mute); font-size: 15px; }
.qs { margin-top: 28px; display: grid; gap: 12px; }
.rounds { list-style: none; border-top: 1px solid var(--rule); }
.rounds li { display: grid; grid-template-columns: 120px 130px 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--rule); font-size: 16px; }
.rounds b { font: 600 16px "Mono", "Sans SC"; color: var(--acc); }
.rounds i { font-style: normal; color: var(--mute); font-size: 14px; padding-top: 2px; }
.q { display: grid; grid-template-columns: 52px 1fr; gap: 8px; padding: 16px 20px; background: var(--card); border-left: 4px solid var(--acc); }
.q b { font: 500 14px "Mono"; color: var(--acc); padding-top: 3px; }
.sample { padding: 18px 22px; background: var(--card); border: 1px solid var(--rule); margin-bottom: 18px; font-size: 16px; color: var(--ink); }
.sample small { display: block; font: 500 13px "Mono"; color: var(--mute); margin-bottom: 6px; }
.voice, .track { display: grid; grid-template-columns: 64px 1fr 210px; gap: 22px; padding: 20px 0; border-top: 1px solid var(--rule); align-items: start; }
.track { grid-template-columns: 64px 1fr; }
.vk, .tk, .dk { font: 600 26px/1 "Mono"; color: var(--acc); padding-top: 6px; }
.voice h4, .track h4 { font: 700 21px/1.4 "Sans SC"; }
.track h4 span { font: 500 14px "Mono"; color: var(--mute); margin-left: 10px; }
.vid { color: var(--mute); font-size: 14px; }
.voice p, .track p { font-size: 15px; color: var(--mute); margin: 2px 0 10px; }
.track p.fit { color: var(--ink); }
audio { width: 100%; max-width: 560px; height: 40px; margin-top: 4px; }
dl { display: grid; grid-template-columns: auto 1fr; gap: 2px 14px; font-size: 14px; }
dl dt { color: var(--mute); }
dl dd { font-family: "Mono"; text-align: right; }
.secs { display: flex; margin: 8px 0 10px; max-width: 760px; border: 1px solid var(--ink); }
.secs span { display: flex; justify-content: space-between; align-items: baseline; gap: 6px; padding: 5px 10px; border-left: 1px solid var(--ink); font-size: 13px; min-width: 0; }
.secs span:first-child { border-left: 0; }
.secs span:nth-child(3) { background: var(--ink); color: var(--paper); }
.secs i { font-style: normal; font-family: "Mono"; opacity: 0.7; white-space: nowrap; }
.dir { padding: 30px 0; border-top: 1px solid var(--rule); }
.dir header { display: flex; gap: 22px; align-items: center; margin-bottom: 10px; }
.dir h4 { font: 800 26px/1.3 "Sans SC"; }
.sw { display: flex; align-items: center; gap: 6px; margin-top: 4px; }
.sw i { width: 22px; height: 22px; border: 1px solid var(--rule); display: inline-block; }
.sw code { margin-left: 8px; color: var(--mute); font-size: 12px; }
.dir p { max-width: 900px; margin: 4px 0; }
.dir p.mute { color: var(--mute); font-size: 15px; }
.frames { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 18px; }
figure img { width: 100%; display: block; border: 1px solid var(--rule); aspect-ratio: 16 / 9; object-fit: cover; }
figcaption { font: 500 13px "Mono"; color: var(--mute); margin-top: 6px; }
footer { padding: 48px 0 80px; color: var(--mute); font-size: 14px; }
footer code { word-break: break-all; }
@media (max-width: 820px) {
  .wrap { padding: 0 16px; }
  .scene { grid-template-columns: 1fr; gap: 8px; }
  .voice { grid-template-columns: 44px 1fr; }
  .voice dl { grid-column: 2; }
  .track { grid-template-columns: 44px 1fr; }
  .frames { grid-template-columns: 1fr; }
  .rounds li { grid-template-columns: 1fr; gap: 2px; }
  .secs { flex-wrap: wrap; }
  .secs span { flex: 1 1 45% !important; border-left: 0; border-top: 1px solid var(--ink); }
  .tabs { width: auto; }
  audio { max-width: 100%; }
  .sw code { display: none; }
  nav .flag { display: none; }
}
</style></head><body>
<nav><div class="wrap"><div class="re">/(<a href="#script">文案</a><i>|</i><a href="#rounds">迭代</a><i>|</i><a href="#visual">视觉</a><i>|</i><a href="#voice">配音</a><i>|</i><a href="#music">配乐</a>)/</div><div class="flag">第 2 稿 · 2026-12-01</div></div></nav>
<main class="wrap">
<header class="hero">
  <div class="pat"><s>/</s><span class="re-e">\\d</span><span class="re-q">{4}</span>-<span class="re-e">\\d</span><span class="re-q">{2}</span>-<span class="re-e">\\d</span><span class="re-q">{2}</span><s>/</s><span class="re-a">g</span></div>
  <h1><span>200</span> 秒了解正则表达式</h1>
  <p>XX 秒速通系列。按你 12-01 的要求，这一稿讲四件事：<b>是什么、历史、地位、有趣与争议</b>。观众看完能回答：正则表达式是什么，从哪来，为什么到处都在用、又总被人吐槽？一条线贯穿：电脑是「一个位置一个位置去试」的——它解释了正则怎么工作，也解释了汤普森 1968 年的做法为什么快、今天的引擎为什么会卡死。匹配与耗时都来自本机实测，历史与事故都读到了原始材料。</p>
  <dl class="meta">
    <div><dt>稿本</dt><dd>第 2 稿（4 轮自审后），待你给意见</dd></div>
    <div><dt>时长</dt><dd>200 秒定长；旁白估算 ${L.order.map((id) => L.cues[id]).filter((c) => !c.silent).reduce((a, c) => a + c.d, 0).toFixed(0)} 秒</dd></div>
    <div><dt>旁白</dt><dd>${L.order.filter((id) => !L.cues[id].silent).length} 句，约 ${nChars} 字</dd></div>
    <div><dt>内容 SHA-256</dt><dd class="mono" title="${sha}">${sha.slice(0, 12)}…</dd></div>
  </dl>
  <div class="pick"><span># 一次选定，回复这一行即可</span><br>配音 <b>v1–v5</b> 选一，配乐 <b>m1–m3</b> 选一，视觉 <b>D / E / F</b> 选一；<br>文案意见按「句号 + 问题 + 建议」，例如 <b>h7：「六十年代」太含糊，给出年份</b>。</div>
</header>

<section class="block" id="script">
  <div class="bh"><span class="no">01</span><h2>文案 · 第 2 稿</h2><span class="hint">按「是什么、历史、地位、有趣与争议」重写</span></div>
  <p class="lead">先通读，再按句号定位。<mark>浅蓝底</mark>是本片要教的名词，画面上会给注解。时间按字数估算，配音后按实测重排。</p>
  <div class="tabs" role="tablist"><button id="t-read" aria-pressed="true">连贯阅读</button><button id="t-rows" aria-pressed="false">逐句（带句号）</button></div>
  <div class="reading" id="v-read">${reading}</div>
  <div id="v-rows" hidden>${scriptHtml}</div>
  <div class="qs">
    <div class="q"><b>Q1</b><div>旁白按字数估算约 162 秒，全片只剩约 7 秒余量；配音实测若超时，按这个顺序删：① f1–f2 六千多字符的邮箱正则（约 6 秒）；② h4–h5 克莱尼「欢迎提个更贴切的名字」（约 4 秒）；③ s2–s3 地位的列举压成一句。你若想换一种取舍，直接说。</div></div>
    <div class="q"><b>Q2</b><div>第 1 稿里的 <code>.</code> <code>+</code> <code>[]</code> <code>|</code> 速览和「2026-13-45 照样匹配」两段为腾时间删掉了。想保留「只认样子、不懂意思」的话，可以换掉 Q1 里的①。</div></div>
    <div class="q"><b>Q3</b><div>Stack Overflow 2016 年也因一条正则宕机 34 分钟（已读到事故报告），以及「HTML 不能用正则解析」那个 4393 赞的著名回答，都没放进旁白：前者和 Cloudflare 重复，后者要额外解释「嵌套」。想要更多梗可以换进来。</div></div>
  </div>
</section>

<section class="block" id="rounds">
  <div class="bh"><span class="no">02</span><h2>自对抗迭代</h2><span class="hint">每一轮找到什么、怎么改</span></div>
  <p class="lead">每一轮先以第一次看的观众身份通读，再逐句对照 FACTS 查过度的说法。详细记录在 <code>review/NOTES.md</code>。</p>
  <ol class="rounds">${ROUNDS.map(([a, b, c]) => `<li><b>${esc(a)}</b><i>${esc(b)}</i><span>${esc(c)}</span></li>`).join('')}</ol>
</section>

<section class="block" id="visual">
  <div class="bh"><span class="no">03</span><h2>视觉方向 · 重做</h2><span class="hint">从正则自己的质感出发：高亮、状态机、终端</span></div>
  <p class="lead">上一轮的 A 荧光笔、B 绑线、C 轨道图偏通用信息图。这一轮三个方向都取自正则本身：写正则时的<b>语法高亮</b>、它的数学原形<b>状态机</b>、它最常住的地方<b>终端</b>。每个方向 3 张静帧，内容相同：o4 片名卡、e4「这里却是 6」、f8「每多一个 a，耗时差不多翻一倍」（本机实测）。字幕与时刻直接取自第 2 稿。常驻元素按系列约定：左上剩余秒数，右上仪表（当前正则与命中处数），底部字幕带上沿是 200 秒的秒尺。点图看原尺寸。</p>
  ${dirHtml}
</section>

<section class="block" id="voice">
  <div class="bh"><span class="no">04</span><h2>配音候选</h2><span class="hint">MiniMax speech-2.8-hd · 语速 ${voices.speed}</span></div>
  <p class="lead">沿用第 1 稿时做的 5 段试听：样段里有 Ctrl+F、反斜杠 d、花括号、年份和「欢迎提个更贴切的名字」，第 2 稿的难读处基本都在里面。5 个音色都没在近期的片子里用过。这只是试听，全片配音等文案确认后再合成。「全片旁白约」按样段语速推算，200 秒定长里旁白须在约 190 秒内说完。</p>
  <div class="sample"><small>样段（送去合成的读法）</small>${esc(voices.text)}</div>
  ${voiceHtml}
</section>

<section class="block" id="music">
  <div class="bh"><span class="no">05</span><h2>配乐小样</h2><span class="hint">各约 60 秒 · 程序合成，无外部素材</span></div>
  <p class="lead">三个调调都走 D 多利亚、同一组和弦，便于只比较质感与节奏；拍速取 120 或 80，拍点落在系列的 0.25 秒网格上。选定后为全片重写编排：每段的起落挂在旁白句号上。</p>
  ${musicHtml}
</section>



<footer>
  <p>源稿 <code>videos/in-seconds/regex/src/js/script.js</code> · 校对稿 <code>review/${review ? esc(review.f) : '—'}</code> · 事实 <code>research/FACTS.md</code> · 关键帧源码 <code>src/design/</code> · 配乐小样 <code>tools/music_demos.py</code>。</p>
  <p>制作方 Claude Opus 5.5。第 2 稿的取证由制作方与三个同型号的取证子任务完成，关键引文由制作方对照原文件抽查。配音候选经 Whisper 回听：5 段都读完、无漏句；音色与读音的好坏、配乐的听感，制作方没有听过，留给你判断。</p>
</footer>
</main>
<script>
const b1 = document.getElementById('t-read'), b2 = document.getElementById('t-rows');
const v1 = document.getElementById('v-read'), v2 = document.getElementById('v-rows');
function show(rows) { v1.hidden = rows; v2.hidden = !rows; b1.setAttribute('aria-pressed', String(!rows)); b2.setAttribute('aria-pressed', String(rows)); }
b1.onclick = () => show(false); b2.onclick = () => show(true);
</script>
</body></html>
`;
fs.writeFileSync(path.join(OUT, 'index.html'), html);
console.log('wrote', path.relative(process.cwd(), path.join(OUT, 'index.html')), html.length, 'bytes; sha', sha.slice(0, 12));
