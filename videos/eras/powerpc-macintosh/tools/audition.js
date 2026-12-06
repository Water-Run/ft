// 生成 out/audition/index.html：文案全文（带句号）、三个方向九张关键帧、五个配音候选、三段配乐小样、待定问题与选择表单。
// 用法（仓库根目录）：node videos/eras/powerpc-macintosh/tools/audition.js
// 读：src/js/script.js（文案唯一源稿）、out/audition/voice/voices.json、out/audition/music/music.json、shots/page__keys_html_k_*.png
// 写：out/audition/index.html、out/audition/keys/*.png（out/ 不入库）
// 这一页只用来选定方向：文案、配音、配乐都还没有确认；配音只是试听，小样不是全片配乐。
// 页面外观与关键帧用同一套视觉语言（Aqua 蓝白，2026-12-06 策划者选定）：蓝色壁纸、半透明菜单栏、条纹标题栏的窗口、凝胶按钮。
const fs = require('fs'), path = require('path'), cp = require('child_process');
const VIDEO = path.resolve(__dirname, '..'), REPO = path.resolve(VIDEO, '..', '..', '..');
const OUT = path.join(VIDEO, 'out', 'audition');
process.env.VLANG = process.env.VLANG || 'zh';
const S = require(path.join(VIDEO, 'src', 'js', 'script.js'));
const TL = S.layoutScript();
const DEMO = ['o2', 'o3', 'o4', 'o5', 'o6', 'o8'];                    // 代表句：开场，G5 登场、3 GHz 的承诺、一年后的「发生了什么？」
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const count = (s) => s.replace(/[，。：；、\s]/g, '').length;          // 与 script.js 的估算口径一致
const mmss = (t) => Math.floor(t / 60) + ' 分 ' + Math.floor(t % 60) + ' 秒';      // 与 stats.js 的 7:18 同一取整
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

// 待定与需重点看的句号（与 review/NOTES.md 的「需要讨论的取舍」一致）
const WEAK = ['a3', 'a7', 'a8'];                                                               // 出处只有维基百科
const CUT = ['d2', 'c9', 'd5', 'a7', 'a8'];                                                    // 若要压到 6 分钟以内，建议删
const SUMMARY = ['o10', 'o11', 'a6', 'a9', 'b10', 'd10', 'f15', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10'];   // 归纳句

const DIRS = [
  { id: 'A', name: '跑道',
    desc: '一条连续的三维轨道：时间沿 X 轴，主频沿 Y 轴，「3 GHz」是悬在所有柱子上方的一块橙色顶面，机器站在各自年份的站上。全片的主线可以一直沿着这条轨道走。',
    keys: [['A1', '标题', 'G5、它的 2.0 GHz 柱，和悬在上面的 3 GHz 顶面'],
           ['A2', '信息最密', '2003–2006 的主频柱，PowerPC 与英特尔并排，3 GHz 顶面横在中间'],
           ['A3', '图解', '十二年全程：机器按年份站在轨道上，两次换处理器各自标出']] },
  { id: 'B', name: '解剖台',
    desc: '把一台机器拆开放在台面上：处理器是心脏，热区与风扇在机箱里。适合讲「撞墙」一章里 G5 的散热片为什么放不进笔记本。',
    keys: [['B1', '标题', '把 G5 的外壳打开，内部整组取出'],
           ['B2', '信息最密', '机箱横着划成四个热区，九个风扇涂成水蓝色；散热片从处理器上取下'],
           ['B3', '图解', '同一把尺：G5 的散热片放进 PowerBook 的机身里放不下']] },
  { id: 'C', name: '展柜',
    desc: '博物馆的玻璃柜与标签，每台机器带着年份、机型与处理器。适合讲「三次换处理器」这类并列关系。',
    keys: [['C1', '标题', '一只玻璃柜，一台 iMac'],
           ['C2', '信息最密', '五只玻璃柜按年份排开，每只带一张标签'],
           ['C3', '图解', '三次换处理器：旧的程序由一座桥接到新的处理器上']] },
];
const MUSIC_HEARD = {
  A: '「极简科技 / 新古典纪录片配乐」。钟琴、弦乐拨奏与弦乐长音；没有鼓点，靠拨奏与钟音维持前进感；最高处不爆发；不抢戏，也不单薄。',
  B: '「环境氛围器乐」。钟琴或钢片琴加合成弦乐铺底，后半段有柔和的铜管质感长音；没有常规鼓点；引子、推进、最高处、收束四段清楚。',
  C: '「简约科技、温和人文」，有 1990 年代末到 2000 年代初苹果风格。合成钟琴、电钢琴与合成贝斯；没有传统鼓组；小样里约 30 秒的段落循环了两次。',
};

const CUE = {};
for (const sc of S.SCRIPT) for (const c of sc.cues) CUE[c[0]] = c;
let chars = 0, gaps = 0, nCues = 0, frame = 0, silent = 0;
for (const sc of S.SCRIPT) {
  frame += (sc.lead || 0) + (sc.tail != null ? sc.tail : 0.6);
  for (const c of sc.cues) {
    const o = c[2] || {};
    if (o.pause != null) { silent += o.pause + (o.gap != null ? o.gap : 0.3); continue; }   // 片尾等无旁白的停顿
    chars += count(S.ttsText(c)); gaps += o.gap != null ? o.gap : 0.3; nCues++;
  }
}
const demoChars = DEMO.reduce((a, id) => a + count(S.ttsText(CUE[id])), 0);
const demoGaps = DEMO.slice(0, -1).reduce((a, id) => a + ((CUE[id][2] || {}).gap != null ? CUE[id][2].gap : 0.3), 0);
// 按这 6 句实测的语速粗算全片：字数 ÷ 语速 + 各句停顿 + 章节卡与留白
const filmFor = (v) => chars / (demoChars / (v.d - demoGaps)) + gaps + frame + silent;

const voiceJson = path.join(OUT, 'voice', 'voices.json');
if (!fs.existsSync(voiceJson)) {                                  // 还没有候选：现合成（同一音色、同一文本有缓存则复用）
  const texts = {};
  for (const id of DEMO) texts[id] = S.ttsText(CUE[id]);
  cp.execFileSync(path.join(REPO, '.venv', 'Scripts', 'python.exe'), [path.join(VIDEO, 'tools', 'voices.py')],
    { env: Object.assign({}, process.env, { LVS_TEXT: JSON.stringify(texts) }), stdio: 'inherit' });
}
const VOICES = JSON.parse(fs.readFileSync(voiceJson, 'utf8'));
const MUSIC = JSON.parse(fs.readFileSync(path.join(OUT, 'music', 'music.json'), 'utf8'));
const KEYS = path.join(OUT, 'keys');
fs.mkdirSync(KEYS, { recursive: true });
for (const d of DIRS) for (const k of d.keys) {
  const from = path.join(VIDEO, 'shots', 'page__keys_html_k_' + k[0] + '.png');
  if (!fs.existsSync(from)) { console.error('缺关键帧截图，请先运行 look.js：', from); process.exit(2); }
  fs.copyFileSync(from, path.join(KEYS, k[0] + '.png'));
}

const H = [];
// 一个窗口：条纹标题栏（红黄绿三个按钮是那个年代窗口的标志）+ 白底正文
const win = (id, title, body) => {
  H.push('<section class="win" id="' + id + '"><div class="bar"><i></i><i></i><i></i>' + esc(title) + '</div><div class="body">');
  for (const line of body) H.push(line);
  H.push('</div></section>');
};
// 试听条：圆形凝胶播放键 + 蓝白斜纹的进度条。原生 <audio> 保留在后面（隐藏），由页面脚本驱动
const player = (src, d) => '<div class="player" data-d="' + d.toFixed(1) + '"><button type="button" class="pp" aria-label="播放或暂停"></button>'
  + '<div class="track"><div class="fill"></div></div><span class="time">0:00 / ' + clock(d) + '</span></div><audio preload="none" src="' + src + '" hidden></audio>';

H.push('<!doctype html>');
H.push('<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">');
H.push('<title>审片页 · PowerPC 时代的麦金塔</title>');
H.push('<style>');
H.push(':root{--ink:#0b1f44;--mute:#4a5a78;--blue:#0a6fb8;--line:#c3d0e6;--field:#b9c6dc}');
H.push('*{box-sizing:border-box}html{scroll-padding-top:44px}');
H.push('body{margin:0;color:var(--ink);font:15px/1.7 "Lucida Grande","Lucida Sans Unicode","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif;background:radial-gradient(120% 60% at 50% 108%,rgba(6,32,96,.4) 0%,rgba(6,32,96,0) 70%),radial-gradient(70% 46% at 78% 30%,rgba(120,195,255,.2) 0%,rgba(120,195,255,0) 100%),radial-gradient(60% 40% at 16% 52%,rgba(120,195,255,.13) 0%,rgba(120,195,255,0) 100%),linear-gradient(180deg,#1e69c6 0%,#185bb5 56%,#10489f 100%);background-attachment:fixed}');
H.push('#menubar{position:sticky;top:0;z-index:20;height:34px;display:flex;align-items:center;padding:0 16px;background:rgba(255,255,255,.82);-webkit-backdrop-filter:blur(14px) saturate(1.6);backdrop-filter:blur(14px) saturate(1.6);box-shadow:0 1px 0 rgba(0,20,70,.2),0 2px 10px rgba(0,20,70,.2);font-size:14px}');
H.push('#menubar b{font-weight:700;margin-right:12px}#menubar a{color:var(--ink);text-decoration:none;padding:3px 11px;border-radius:5px}#menubar a:hover{color:#fff;background:linear-gradient(180deg,#8cc4fb 0%,#4b98f0 50%,#2f86ee 51%,#3f8ff0 100%)}#menubar span{margin-left:auto;color:var(--mute);font-size:13px}');
H.push('main{max-width:1040px;margin:0 auto;padding:0 24px 40px}');
H.push('header{padding:52px 4px 6px;color:#fff;text-shadow:0 1px 3px rgba(6,30,90,.5)}header h1{font-size:38px;line-height:1.25;margin:0 0 10px;font-weight:700;letter-spacing:.01em}header p{margin:0 0 10px;max-width:48em}header .meta{color:rgba(255,255,255,.92);font-size:14px}header a{color:#fff}');
H.push('.win{margin-top:26px;background:#fff;border-radius:9px;box-shadow:0 24px 64px rgba(0,18,66,.45),0 2px 6px rgba(0,18,66,.3)}');
H.push('.win>.bar{position:relative;height:26px;display:flex;align-items:center;justify-content:center;border-radius:9px 9px 0 0;background:repeating-linear-gradient(180deg,#f5f5f5 0 1px,#e1e1e1 1px 2px);border-bottom:1px solid #b9b9b9;font-size:13px;font-weight:700;color:#3c3c3c}');
H.push('.win>.bar i{position:absolute;top:7px;width:12px;height:12px;border-radius:50%;box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 0 0 1px rgba(0,0,0,.2)}');
H.push('.win>.bar i:nth-of-type(1){left:10px;background:radial-gradient(circle at 50% 28%,#ffb9b0,#ea4b40 62%,#c9352b)}.win>.bar i:nth-of-type(2){left:28px;background:radial-gradient(circle at 50% 28%,#ffe08a,#f2b722 62%,#d49a10)}.win>.bar i:nth-of-type(3){left:46px;background:radial-gradient(circle at 50% 28%,#a5efa0,#3cc043 62%,#279a2e)}');
H.push('.win>.body{padding:16px 24px 22px}.win p{margin:8px 0}.win h3{font-size:17px;margin:22px 0 6px}.win h3 small{color:var(--mute);font-weight:400;margin-left:8px;font-size:13px}.win ol{margin:8px 0;padding-left:22px}.win li{margin:6px 0}');
H.push('.flow{background:#fff;border:1px solid var(--field);border-radius:5px;padding:14px 18px;margin:0;box-shadow:inset 0 1px 2px rgba(0,20,70,.12)}.cue{margin-right:6px}.cue>i{font-style:normal;font-size:11px;color:#5a6b8a;border:1px solid #c3d0e6;border-radius:3px;padding:0 4px;margin-right:4px;vertical-align:2px;background:#f1f5fb}');
H.push('.cue em{font-style:normal;color:var(--blue);font-weight:700}.cue.weak{background:#ffe6d0;border-bottom:2px solid #f08a3c}.cue.sum{border-bottom:1px dashed #5a6b8a}.cue.cut{background:#fff3b8}.legend,.heard{color:var(--mute);font-size:14px}');
H.push('.keys{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.keys figure{margin:0}.keys img{width:100%;border-radius:6px;display:block;box-shadow:0 8px 20px rgba(0,18,66,.35),0 0 0 1px rgba(0,18,66,.4)}.keys figcaption{font-size:13px;color:var(--mute);margin-top:8px}');
H.push('.opt{border:1px solid var(--line);border-radius:7px;padding:14px 18px;margin:12px 0;background:#fbfcfe}.opt h3{margin-top:0}.tag{display:inline-block;font-size:12px;color:var(--mute);border:1px solid var(--line);border-radius:999px;padding:0 9px;margin-right:6px;background:#fff}');
H.push('.player{display:flex;align-items:center;gap:12px;margin:10px 0 4px}.pp{position:relative;flex:none;width:38px;height:38px;border-radius:50%;border:1px solid #2a6fd0;cursor:pointer;background:radial-gradient(circle at 50% 28%,#d6eaff 0%,#86bff8 40%,#3d8dee 54%,#2a7be6 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 1px 3px rgba(0,30,90,.4)}');
H.push('.pp::before{content:"";position:absolute;left:14px;top:11px;border-left:14px solid #fff;border-top:8px solid transparent;border-bottom:8px solid transparent;filter:drop-shadow(0 1px 0 rgba(0,40,110,.5))}.player.on .pp::before{left:12px;top:11px;width:4px;height:16px;border:0;border-left:4px solid #fff;border-right:4px solid #fff}');
H.push('.track{flex:1;height:14px;border-radius:7px;overflow:hidden;cursor:pointer;background:linear-gradient(180deg,#cdd2da,#eef0f3);box-shadow:inset 0 1px 2px rgba(0,20,70,.35),0 1px 0 #fff}.fill{height:100%;width:0;background:repeating-linear-gradient(135deg,#3d8dee 0 8px,#8cc4fb 8px 16px)}.time{flex:none;min-width:92px;text-align:right;font-size:13px;color:var(--mute);font-variant-numeric:tabular-nums}');
H.push('fieldset{border:0;padding:0;margin:0 0 18px;min-width:0}legend{font-weight:700;padding:0;margin-bottom:6px}.pick{display:inline-block;margin:0 8px 8px 0}.pick input{position:absolute;opacity:0;width:1px;height:1px}');
H.push('.pick span{display:inline-block;padding:5px 15px;border-radius:999px;border:1px solid #a9b7cf;cursor:pointer;color:var(--ink);background:linear-gradient(180deg,#ffffff 0%,#f1f4f9 50%,#e3e9f2 100%);box-shadow:inset 0 1px 0 #fff,0 1px 1px rgba(0,20,70,.18)}');
H.push('.pick input:checked+span{color:#fff;border-color:#2a6fd0;text-shadow:0 1px 1px rgba(0,40,110,.55);background:linear-gradient(180deg,#b9dcff 0%,#7fbaf7 46%,#3d8dee 50%,#2a7be6 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 1px 2px rgba(0,30,90,.35)}.pick input:focus-visible+span{outline:3px solid rgba(80,160,255,.7);outline-offset:2px}');
H.push('textarea{width:100%;min-height:110px;font:inherit;padding:8px 10px;border:1px solid #7fb0ec;border-radius:5px;outline:0;box-shadow:0 0 0 3px rgba(80,160,255,.35),inset 0 1px 2px rgba(0,20,70,.12)}');
H.push('.btn{font:inherit;font-weight:700;color:#fff;border:1px solid #2a6fd0;border-radius:999px;padding:7px 24px;cursor:pointer;text-shadow:0 1px 1px rgba(0,40,110,.55);background:linear-gradient(180deg,#b9dcff 0%,#7fbaf7 46%,#3d8dee 50%,#2a7be6 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 1px 3px rgba(0,30,90,.4)}.btn:active{background:linear-gradient(180deg,#5fa4ee 0%,#3d8dee 50%,#2a7be6 100%)}');
H.push('pre#result{background:#fff;border:1px solid var(--field);border-radius:5px;padding:10px 12px;white-space:pre-wrap;box-shadow:inset 0 1px 2px rgba(0,20,70,.12)}footer{color:rgba(255,255,255,.92);font-size:13px;text-align:center;padding:30px 0 8px;text-shadow:0 1px 3px rgba(6,30,90,.5)}');
H.push('</style></head><body>');
H.push('<nav id="menubar"><b>审片页</b><a href="#script">文案</a><a href="#keys">画面</a><a href="#voice">配音</a><a href="#music">配乐</a><a href="#questions">待定问题</a><a href="#pick">我的选择</a><span>PowerPC 时代的麦金塔</span></nav>');
H.push('<main>');
H.push('<header><h1>PowerPC 时代的麦金塔 · 审片页</h1>');
H.push('<p class="meta">系列「一个电子时代」· 只做中文 · 文案第 1 稿（2026-12-06，尚未确认）· 预估 ' + mmss(TL.total) + '</p>');
H.push('<p>请在这一页看完、一次选定：<b>文案</b>、<b>画面方向</b>、<b>配音音色</b>、<b>配乐调调</b>。全片配音、场景实现和正式配乐都还没有开始；这一页只用来定方向。页面底部可以把你选的复制出来。</p></header>');

// 一、文案
const s1 = [];
s1.push('<p>这是第 1 稿，没有相对上一稿的新增句，所以不标新增；下面用底色标出的是<b>待定</b>和<b>需重点看</b>的句子，鼠标停在句子上能看到原因。每句前面的方框是句号，反馈时写句号即可。</p>');
s1.push('<p class="legend"><span class="cue weak"><i>例</i>出处只有维基百科</span> <span class="cue cut"><i>例</i>若要压到 6 分钟以内，建议删</span> <span class="cue sum"><i>例</i>归纳句，措辞请重点看</span> <span class="cue"><i>例</i><em>蓝色</em>是术语，字幕上加粗</span></p>');
S.SCRIPT.forEach((sc, i) => {
  const tl = TL.scenes[i];
  const name = sc.chap ? sc.chap[0] + ' ' + sc.chap[1] : (sc.id === 'open' ? '开场（没有章节卡）' : '片尾');
  s1.push('<h3>' + esc(name) + '<small>' + (sc.id === 'credits' ? '名单只上画面，不配旁白；' : '') + '预估 ' + Math.round(tl.end - tl.start) + ' 秒</small></h3>');
  const parts = sc.cues.filter((c) => c[1] != null).map((c) => {
    const id = c[0], cls = [], tips = [];
    if (WEAK.includes(id)) { cls.push('weak'); tips.push('出处只有维基百科：定稿前补出处，或删'); }
    if (CUT.includes(id)) { cls.push('cut'); tips.push('若要压到 6 分钟以内，建议删这句'); }
    if (SUMMARY.includes(id)) { cls.push('sum'); tips.push('归纳句：措辞请重点看'); }
    if (id === 'f14') tips.push('用的是 Xeon 的中文名「至强」，字幕与读音一致');
    return '<span class="cue' + (cls.length ? ' ' + cls.join(' ') : '') + '"' + (tips.length ? ' title="' + esc(tips.join('；')) + '"' : '') + ' id="c-' + id + '"><i>' + id + '</i>' + rich(c[1]) + '</span>';
  });
  s1.push('<p class="flow">' + parts.join('') + '</p>');
});
let narr = 0;
for (const id of TL.order) if (!TL.cues[id].silent) narr += TL.cues[id].d;
s1.push('<p class="legend">共 ' + nCues + ' 句旁白。估算口径是每秒 5.2 字、每句另加 0.35 秒，偏保守：旁白约 ' + Math.round(narr) + ' 秒，全片约 ' + mmss(TL.total) + '（含片尾）。按下面五个音色实测的语速粗算，全片会是 ' + mmss(Math.min.apply(null, VOICES.map(filmFor))) + ' 到 ' + mmss(Math.max.apply(null, VOICES.map(filmFor))) + '，见第三节。</p>');
win('script', '一、文案全文（第 1 稿，尚未确认）', s1);

// 二、关键帧
const s2 = [];
s2.push('<p>九个画面都是 three.js 画的示意模型，不是实物照片；没有用苹果标志和产品照片。每张图右下角写着方向与用途。数字只取自本片的 FACTS。</p>');
s2.push('<p><b>视觉语言：Aqua 蓝白</b>（Mac OS X，2001–2006），按策划者 2026-12-06 的要求选定：蓝色壁纸、白色台面、水润的柱体、橘色的 3 GHz 线。PowerPC 用水蓝，英特尔用铝色（与 Mac Pro 的机箱同一种材质）。壁纸是自绘的近似，没有用苹果的原图。</p>');
for (const d of DIRS) {
  s2.push('<h3>方向 ' + d.id + ' · ' + esc(d.name) + '</h3><p>' + esc(d.desc) + '</p><div class="keys">');
  for (const k of d.keys) s2.push('<figure><img src="keys/' + k[0] + '.png" alt="方向 ' + d.id + ' ' + k[1] + '"><figcaption><b>' + k[1] + '</b>：' + esc(k[2]) + '</figcaption></figure>');
  s2.push('</div>');
}
s2.push('<p>制作方的倾向：以 <b>A 跑道</b>作主线（它能把「十二个月到 3 GHz」的承诺、十二年的主频变化和撞墙放在同一张图上），「撞墙」一章用 <b>B 解剖台</b>。这只是建议，由你定。</p>');
win('keys', '二、画面方向（三个方向各三张关键帧）', s2);

// 三、配音
const s3 = [];
s3.push('<p>代表句取自开场（o2–o6、o8）：' + DEMO.map((id) => '<span class="cue"><i>' + id + '</i>' + rich(CUE[id][1]) + '</span>').join('') + '</p>');
s3.push('<p>都是 MiniMax speech-2.8-hd、引擎缺省语速（1.0），逐句合成后按源稿的停顿拼接，所以和成片的做法一致。这只是试听：选定音色后，仍等文案确认再合成全片。避开前几部用过的音色。</p>');
s3.push('<p class="heard">下面每条的「听感」来自音频理解模型对试听文件的转写与描述，<b>不是人耳确认</b>，请以你实际听到的为准。</p>');
for (const v of VOICES) {
  s3.push('<div class="opt"><h3>' + esc(v.label) + '<small>' + esc(v.voice_id) + '</small></h3>');
  s3.push(player('voice/' + esc(v.file), v.d));
  s3.push('<p><span class="tag">时长 ' + v.d.toFixed(1) + ' 秒</span><span class="tag">全片粗算 ' + mmss(filmFor(v)) + '</span></p>');
  s3.push('<p class="heard">听感（模型描述）：' + esc(v.heard) + '</p></div>');
}
s3.push('<p class="legend">「全片粗算」是按这 6 句的实测语速折算的：全片旁白 ' + chars + ' 个字（不含标点），加上各句停顿与章节卡。五个音色在缺省语速下都慢于上面的估算口径，所以成片会比 7 分 18 秒长。要缩短，可以删句（见第五节）或在定稿后调语速。</p>');
win('voice', '三、配音候选（5 个，读同一组代表句）', s3);

// 四、配乐
const s4 = [];
s4.push('<p>三段都是程序合成（numpy），没有用任何外部素材。每段按「引子、推进、最高处、收束」编排；小样之间的响度已对齐，只比较调调。数值上三段的起伏都是引子约 −23 到 −24 dB、最高处约 −18 dB、收束约 −21 dB。选定后全片会按章节重新编排并逐章加层。</p>');
s4.push('<p class="heard">「听感」同样来自音频理解模型，<b>不是人耳确认</b>。</p>');
for (const m of MUSIC) {
  s4.push('<div class="opt"><h3>' + esc(m.id + ' · ' + m.name) + '<small>' + esc(m.key) + ' · ' + m.bpm + ' 拍/分 · ' + m.d.toFixed(1) + ' 秒</small></h3>');
  s4.push(player('music/' + esc(m.file), m.d));
  s4.push('<p>' + esc(m.desc) + '</p>');
  s4.push('<p><span class="tag">和声 ' + esc(m.chords) + '</span></p>');
  s4.push('<p class="heard">听感（模型描述）：' + esc(MUSIC_HEARD[m.id] || '') + '</p></div>');
}
win('music', '四、配乐小样（3 个调调，各约 60 秒）', s4);

// 五、待定问题
const s5 = [];
s5.push('<ol>');
s5.push('<li><b>文案第 1 稿是否确认。</b>确认后才会合成全片配音、才按稿铺场景。有意见就写「句号 + 问题 + 建议」。</li>');
s5.push('<li><b>画面方向：</b>A 跑道、B 解剖台、C 展柜。</li>');
s5.push('<li><b>配音音色：</b>上面 5 个里选 1 个。</li>');
s5.push('<li><b>配乐调调：</b>A Aqua、B 铝、C 回声。</li>');
s5.push('<li><b>时长。</b>旧简报写的是 4–6 分钟；这一稿按故事需要约 6.5 分钟，按候选音色实测的语速会更长（见第三节）。保持，还是压到 6 分钟以内？后者建议从 d2、c9、d5、a7–a8 里删，删后主线不受影响。</li>');
s5.push('<li><b>a3、a7、a8 三句的出处只有维基百科。</b>定稿前补出处，还是删掉？删掉 a7、a8 后，a6「同盟的宏大计划大多没有做成」仍然成立。</li>');
s5.push('<li><b>章名「换心」</b>是比喻，全片只在章名出现一次；如认为不妥，可改为「换处理器」。</li>');
s5.push('<li><b>f14 的「至强」</b>是 Xeon 的中文名，字幕与读音一致；是否保留。</li>');
s5.push('</ol>');
win('questions', '五、待定问题', s5);

// 我的选择
const s6 = [];
s6.push('<form onsubmit="return false">');
const group = (legend, name, opts, extra) => {
  s6.push('<fieldset><legend>' + legend + '</legend>');
  for (const o of opts) s6.push('<label class="pick"><input type="radio" name="' + name + '" value="' + esc(o[0]) + '"><span>' + esc(o[1]) + '</span></label>');
  if (extra) s6.push(extra);
  s6.push('</fieldset>');
};
group('文案第 1 稿', 'script', [['确认，可以配音', '确认，可以配音'], ['有意见，见下', '有意见（写在下面）']],
  '<textarea id="notes" placeholder="句号 + 问题 + 建议，例如：a6 太笼统，建议改成……"></textarea>');
group('画面方向', 'keys', [['A 跑道', 'A 跑道'], ['B 解剖台', 'B 解剖台'], ['C 展柜', 'C 展柜'], ['A 作主线，B 用于「撞墙」一章', 'A 作主线，B 用于「撞墙」一章']]);
group('配音音色', 'voice', VOICES.map((v) => [v.label, v.label]));
group('配乐调调', 'music', MUSIC.map((m) => [m.id + ' ' + m.name, m.id + ' ' + m.name]));
group('时长', 'length', [['保持这一稿的长度', '保持这一稿的长度'], ['压到 6 分钟以内', '压到 6 分钟以内（按建议删句）']]);
group('a3、a7、a8 三句', 'weak', [['补出处后保留', '补出处后保留'], ['删掉', '删掉']]);
s6.push('<button type="button" class="btn" onclick="copyPick()">复制我的选择</button> <span id="copied" class="heard"></span><pre id="result" hidden></pre>');
s6.push('</form>');
win('pick', '我的选择', s6);
H.push('</main>');
H.push('<footer>本地页面，不联网；生成物在 out/ 下，不入库。</footer>');
H.push('<script>');
H.push('(function(){var fmt=function(t){t=Math.floor(t||0);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");};');
H.push('document.querySelectorAll(".player").forEach(function(p){var a=p.nextElementSibling,btn=p.querySelector(".pp"),track=p.querySelector(".track"),fill=p.querySelector(".fill"),time=p.querySelector(".time");');
H.push('var draw=function(){var d=a.duration||+p.dataset.d||0;fill.style.width=(d?a.currentTime/d*100:0)+"%";time.textContent=fmt(a.currentTime)+" / "+fmt(d);};');
H.push('a.addEventListener("loadedmetadata",draw);a.addEventListener("timeupdate",draw);a.addEventListener("ended",function(){p.classList.remove("on");});');
H.push('btn.addEventListener("click",function(){if(a.paused){document.querySelectorAll(".player.on").forEach(function(q){if(q!==p){q.classList.remove("on");q.nextElementSibling.pause();}});var r=a.play();p.classList.add("on");if(r&&r.catch){r.catch(function(){p.classList.remove("on");});}}else{a.pause();p.classList.remove("on");}});');
H.push('track.addEventListener("click",function(e){if(!a.duration){return;}var r=track.getBoundingClientRect();a.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*a.duration;draw();});');
H.push('});})();');
H.push('function summary(){var g=function(n){var e=document.querySelector("input[name="+n+"]:checked");return e?e.value:"（未选）";};');
H.push('return ["文案："+g("script"),"文案意见："+(document.getElementById("notes").value.trim()||"（无）"),"画面方向："+g("keys"),"配音音色："+g("voice"),"配乐调调："+g("music"),"时长："+g("length"),"a3/a7/a8："+g("weak")].join("\\n");}');
H.push('function copyPick(){var t=summary(),box=document.getElementById("result"),msg=document.getElementById("copied");box.textContent=t;box.hidden=false;');
H.push('var done=function(){msg.textContent="已复制，可以直接粘贴到会话里。";};');
H.push('var fallback=function(){var ta=document.createElement("textarea");ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){msg.textContent="浏览器不让自动复制，请手动选中上面的文字。";}ta.remove();};');
H.push('if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,fallback);}else{fallback();}}');
H.push('</script></body></html>');
fs.writeFileSync(path.join(OUT, 'index.html'), H.join('\n') + '\n');

console.log('审片页：' + path.join(OUT, 'index.html'));
console.log('文案 ' + nCues + ' 句、' + chars + ' 字；估算口径 ' + TL.total.toFixed(1) + ' 秒（核对：' + (chars / 5.2 + nCues * 0.35 + gaps + frame + silent).toFixed(1) + '）');
for (const v of VOICES) console.log('  ' + v.id + ' ' + v.label + '：试听 ' + v.d.toFixed(1) + ' 秒，语速 ' + (demoChars / (v.d - demoGaps)).toFixed(2) + ' 字/秒，全片粗算 ' + mmss(filmFor(v)));
