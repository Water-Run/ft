// 审片页的页面模板：把 tools/audition.js 备好的数据渲染成一张独立的 HTML（out/audition/index.html）。
// 页面直接用浏览器打开（file://），所以样式全部写在页面里；中文用系统字体，等宽字体内嵌（代码必须和画面里一致）。
// 画面上的字体在关键帧截图里，不受这里影响。
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = (t) => { const s = Math.round(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const CSS = `
@font-face { font-family: "Mono"; src: url("data:font/ttf;base64,{{MONO}}") format("truetype"); font-weight: 100 800; font-display: swap; }
:root { {{TOKENS}}
  --sans: "Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Hiragino Sans GB", sans-serif;
  --serif: Georgia, "Noto Serif SC", "Source Han Serif SC", "Songti SC", "SimSun", serif;
  --mono: "Mono", Consolas, "Lucida Console", "Courier New", monospace; }
* { box-sizing: border-box; }
html { background: var(--desk); scroll-behavior: smooth; scroll-padding-top: 16px; }
body { margin: 0; font-family: var(--sans); color: var(--ink); font-size: 17px; line-height: 1.8; -webkit-font-smoothing: antialiased; font-variant-ligatures: none; }
a { color: var(--teal); }
.wrap { max-width: 1240px; margin: 0 auto; padding: 28px 24px 90px; }
.paper { background: var(--paper); border: 1px solid var(--edge); border-radius: 10px; box-shadow: 8px 15px 20px rgba(64, 64, 64, 0.3); padding: 26px 36px 30px; margin-top: 30px; }
.paper:first-child { margin-top: 0; }
h1, h2, h3 { line-height: 1.3; }
h2 { font-family: var(--serif); font-weight: 700; font-size: 28px; color: var(--teal); padding-bottom: 10px; margin: 0 0 18px; border-bottom: 2px solid var(--accent); display: flex; align-items: baseline; gap: 14px; }
h2 .num { font-size: 34px; }
h2 small { font-family: var(--sans); font-weight: 400; font-size: 15px; color: var(--mute); margin-left: auto; text-align: right; }
h3 { font-size: 20px; margin: 30px 0 10px; }
h3:first-child { margin-top: 0; }
h4 { font-size: 17px; margin: 18px 0 6px; }
p { margin: 8px 0; }
.mute { color: var(--mute); }
.small { font-size: 14.5px; line-height: 1.7; }
code, .chip { font-family: var(--mono); font-size: 0.92em; background: var(--code-bg); color: var(--code); padding: 0.08em 0.4em; border-radius: 5px; white-space: pre; }
.term { font-family: var(--mono); font-size: 15px; line-height: 1.6; background: var(--term-bg); color: var(--term); border-radius: 8px; padding: 16px 22px; white-space: pre-wrap; box-shadow: 0 3px 0 #001600, 0 6px 0 #000e00, 0 14px 20px rgba(64, 64, 64, 0.3); margin: 12px 0; }
.term .dim { opacity: 0.72; }
/* 页眉：手册封面的排法 */
.hero { display: flex; align-items: flex-start; gap: 36px; padding: 36px 44px 34px; }
.hero .wm { font-family: var(--serif); font-weight: 700; font-size: 84px; line-height: 1; color: var(--teal); letter-spacing: -0.01em; }
.hero .rule { width: 110px; height: 3px; background: var(--accent); margin: 22px 0 16px; }
.hero .sub { font-size: 30px; line-height: 1.3; color: var(--cyan); font-weight: 700; }
.hero .what { margin-top: 20px; font-size: 18px; color: var(--mute); }
.hero .minnie { width: 190px; margin-left: auto; flex: none; image-rendering: auto; }
.toc { display: flex; flex-wrap: wrap; gap: 10px; padding: 14px 22px; }
.toc a { display: inline-block; font-size: 15.5px; line-height: 1.4; padding: 6px 16px; border: 1px solid var(--edge); border-radius: 8px; background: var(--code-bg); color: var(--code); text-decoration: none; font-weight: 700; }
.toc a:hover { background: var(--accent); color: var(--ink); border-color: var(--accent); }
/* 要定的事 */
table { border-collapse: collapse; width: 100%; margin: 10px 0 16px; font-size: 15.5px; line-height: 1.65; }
th, td { text-align: left; vertical-align: top; padding: 9px 12px; border-bottom: 1px solid #c8c8c8; }
th { color: var(--teal); font-weight: 700; border-bottom: 2px solid var(--accent); white-space: nowrap; }
td.k { white-space: nowrap; font-weight: 700; }
.opt { display: inline-block; font-family: var(--mono); font-size: 13.5px; font-weight: 700; color: var(--code); background: var(--code-bg); border-radius: 5px; padding: 0 8px; margin-right: 4px; }
.adv { color: var(--teal); }
/* 连贯全文 */
.chap { margin-top: 26px; padding-top: 22px; border-top: 1px solid #c8c8c8; }
.chap:first-of-type { margin-top: 4px; padding-top: 0; border-top: 0; }
.chap .hd { display: flex; align-items: baseline; gap: 14px; margin-bottom: 6px; }
.chap .no { font-family: var(--serif); font-weight: 700; font-size: 30px; color: var(--teal); line-height: 1.1; }
.chap .tt { font-family: var(--serif); font-weight: 600; font-size: 24px; color: var(--teal); line-height: 1.2; }
.chap .sec { margin-left: auto; font-size: 14px; color: var(--mute); }
.text { font-size: 19px; line-height: 2.05; }
.q { position: relative; padding: 1px 0; }
.q .id { font-family: var(--mono); font-size: 11.5px; line-height: 1; color: var(--mute); background: var(--paper); border: 1px solid #bdbdbd; border-radius: 4px; padding: 1px 4px; margin: 0 5px 0 7px; vertical-align: 3px; white-space: nowrap; }
.q:first-child .id, .q.newline .id { margin-left: 0; }
.q.pend { background: #ffe6d2; box-shadow: 0 0 0 3px #ffe6d2; border-radius: 3px; }
.q.pend .id { background: var(--accent); border-color: var(--accent); color: var(--ink); font-weight: 700; }
.q .tag { font-size: 12px; font-weight: 700; color: #8a3d00; margin-left: 3px; vertical-align: 3px; white-space: nowrap; }
.q .term-w { font-weight: 700; }
.legend { display: flex; flex-wrap: wrap; gap: 8px 26px; font-size: 14.5px; color: var(--mute); margin: 4px 0 14px; }
.legend .q { padding: 0 2px; }
.pends { margin-top: 30px; padding-top: 8px; border-top: 2px solid var(--accent); }
.pends ol { padding-left: 26px; margin: 6px 0; }
.pends li { margin: 8px 0; }
/* 画面 */
.dir { margin-top: 34px; padding-top: 24px; border-top: 1px solid #c8c8c8; }
.dir:first-of-type { margin-top: 10px; padding-top: 0; border-top: 0; }
.dir .hd { display: flex; align-items: baseline; gap: 14px; }
.dir .key { font-family: var(--serif); font-weight: 700; font-size: 34px; color: var(--teal); line-height: 1; }
.dir .nm { font-family: var(--serif); font-weight: 600; font-size: 26px; color: var(--teal); }
.dir .idea { font-size: 17px; margin: 10px 0 14px; }
.procon { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin: 10px 0 16px; }
.procon > div { font-size: 15.5px; line-height: 1.7; padding: 12px 16px; border-radius: 8px; background: var(--code-bg); }
.procon b { color: var(--teal); display: block; margin-bottom: 2px; }
figure { margin: 18px 0 26px; }
figure img { display: block; width: 100%; height: auto; border: 1px solid var(--edge); border-radius: 6px; background: #ffffff; }
figcaption { font-size: 14.5px; color: var(--mute); margin-top: 8px; display: flex; gap: 12px; align-items: baseline; }
figcaption b { color: var(--ink); font-size: 15.5px; }
.swatches { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; margin: 12px 0 6px; }
.sw { border: 1px solid var(--edge); border-radius: 8px; overflow: hidden; background: #fff; }
.sw i { display: block; height: 54px; }
.sw div { padding: 6px 10px 8px; font-size: 13px; line-height: 1.45; }
.sw code { padding: 0 2px; background: none; color: var(--code); font-size: 12.5px; }
.sw div b { font-size: 14px; }
.refs { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.refs figure { margin: 0; }
.types { display: flex; flex-wrap: wrap; gap: 14px 34px; align-items: baseline; margin: 10px 0 4px; padding: 14px 18px; border: 1px solid #c8c8c8; border-radius: 8px; background: #fff; }
.types span { white-space: nowrap; }
.t1 { font-family: var(--serif); font-weight: 700; font-size: 30px; color: var(--teal); }
.t2 { font-size: 19px; color: var(--mute); }
.t3 { font-family: var(--mono); font-size: 19px; color: var(--code); }
.t4 { font-family: var(--mono); font-size: 19px; color: var(--term); background: var(--term-bg); padding: 2px 10px; border-radius: 5px; }
/* 部件表：与 design.css 同名同色，尺寸缩到六成 */
.parts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 22px; margin-top: 12px; }
.part { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; padding: 14px 18px; border: 1px solid #c8c8c8; border-radius: 8px; background: #fff; min-width: 0; }
.part .demo { display: flex; align-items: center; gap: 10px; min-height: 78px; }
.part.wide { grid-column: 1 / -1; flex-direction: row; align-items: center; justify-content: flex-start; gap: 34px; }
.part.wide .demo { min-height: 0; flex: none; }
.tw { overflow-x: auto; margin: 10px 0 16px; }
.tw table { margin: 0; }
.done { display: inline-block; font-weight: 700; font-size: 13.5px; line-height: 1.5; background: var(--accent); color: var(--ink); border-radius: 5px; padding: 1px 9px; margin-left: 10px; box-shadow: 0 2px 0 #c96a22; white-space: nowrap; }
.banner { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 26px; padding: 16px 26px; border-left: 10px solid var(--accent); font-size: 16.5px; }
.banner b { color: var(--teal); }
.banner.mt { margin-top: 14px; }
.part .txt { font-size: 14px; line-height: 1.55; color: var(--mute); }
.part .txt b { display: block; font-size: 15.5px; color: var(--ink); }
.row { display: flex; align-items: center; --th: 58px; --fs: 30px; }
.tile { position: relative; display: flex; align-items: center; justify-content: center; height: var(--th); padding: 0 0.5em; background: var(--code-bg); color: var(--code); font-family: var(--mono); font-size: var(--fs); line-height: 1; border-radius: 8px; box-shadow: 0 2px 0 #bdbdbd, 0 4px 0 #aaaaaa, 0 10px 14px rgba(64, 64, 64, 0.26); white-space: pre; }
.tile.hollow, .tile.flag { margin-left: 22px; }
.tile.hollow::before, .tile.flag::before { content: ""; position: absolute; left: -17px; top: 16%; width: 9px; height: 68%; border-radius: 3px; }
.tile.flag::before { background: var(--accent); box-shadow: 0 2px 0 #c96a22; }
.tile.hollow::before { border: 2px dashed #8f8f8f; }
.gap { display: block; width: 22px; height: var(--th); border-radius: 6px; border: 2px dashed #8f8f8f; }
.gap.on { border: 0; background: var(--accent); box-shadow: 0 2px 0 #c96a22; }
.bar { display: flex; align-items: center; gap: 10px; height: 34px; }
.bar .addr { font-family: var(--mono); font-size: 15px; color: var(--mute); }
.bar .bits { display: flex; gap: 1px; padding: 4px 5px; background: #ececec; border-radius: 4px; box-shadow: 0 2px 0 #c6c6c6, 0 3px 0 #b6b6b6; }
.bar .c { display: block; width: 8px; height: 24px; border-radius: 2px; border: 2px solid #8a8a8a; background: #ffffff; }
.bar .c.op { border-color: var(--code); }
.bar .c.one { background: var(--ink); border-color: var(--ink); }
.bar .c.op.one { background: var(--code); border-color: var(--code); }
.bar .c.last8 { margin-right: 6px; }
.bar .mn { font-family: var(--mono); font-size: 17px; color: var(--ink); white-space: pre; }
.bar .mn b { font-weight: 800; }
.rack { display: flex; background: var(--term-bg); border-radius: 8px; padding: 8px 8px 10px; box-shadow: 0 2px 0 #001600, 0 4px 0 #000e00, 0 10px 16px rgba(64, 64, 64, 0.3); }
.cell { padding: 4px 14px 6px; border-right: 2px solid rgba(68, 204, 68, 0.35); }
.cell:last-child { border-right: 0; }
.cell .r { font-family: var(--mono); font-size: 15px; color: var(--term); opacity: 0.7; }
.cell .v { font-family: var(--mono); font-size: 18px; color: var(--term); margin-top: 2px; white-space: pre; }
.sw2 { position: relative; width: 92px; height: 44px; border-radius: 22px; background: var(--accent); box-shadow: 0 2px 0 #c96a22, 0 4px 0 #ad5a18, 0 8px 10px rgba(64, 64, 64, 0.28); flex: none; }
.sw2::after { content: ""; position: absolute; top: 5px; right: 5px; width: 34px; height: 34px; border-radius: 50%; background: #fff8f2; box-shadow: 0 2px 3px rgba(0, 0, 0, 0.25); }
.sw2.off { background: #a9a9a9; box-shadow: 0 2px 0 #8c8c8c, 0 4px 0 #787878, 0 8px 10px rgba(64, 64, 64, 0.28); }
.sw2.off::after { right: auto; left: 5px; background: #f0f0f0; }
.lab { display: inline-block; font-size: 17px; line-height: 1.2; color: var(--teal); white-space: nowrap; }
.lab.acc { color: var(--ink); background: var(--accent); border-radius: 5px; padding: 2px 12px; box-shadow: 0 2px 0 #c96a22; }
.brk { display: inline-block; width: 120px; height: 12px; border: 3px solid var(--teal); border-top: 0; border-radius: 0 0 6px 6px; }
.term2 { font-family: var(--mono); font-size: 17px; line-height: 1.4; background: var(--term-bg); color: var(--term); border-radius: 8px; padding: 8px 16px; white-space: pre; box-shadow: 0 2px 0 #001600, 0 4px 0 #000e00, 0 10px 16px rgba(64, 64, 64, 0.3); }
/* 声音 */
.player { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
audio { width: min(100%, 560px); height: 40px; flex: none; }
.mrow { padding: 16px 0 8px; border-top: 1px solid #c8c8c8; }
.mrow:first-of-type { border-top: 0; padding-top: 4px; }
.mrow .hd { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; }
.mrow .key { font-family: var(--serif); font-weight: 700; font-size: 28px; color: var(--teal); line-height: 1; }
.mrow .nm { font-family: var(--serif); font-weight: 600; font-size: 22px; color: var(--teal); }
.mrow .meta { margin-left: auto; font-size: 14px; color: var(--mute); }
.timeline { display: flex; height: 30px; border-radius: 6px; overflow: hidden; border: 1px solid var(--edge); margin: 12px 0 4px; max-width: 900px; }
.timeline i { display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 13px; color: #fff; white-space: nowrap; overflow: hidden; border-right: 2px solid var(--paper); }
.timeline i:last-child { border-right: 0; }
.timeline .lv0 { background: #8fb3a8; color: #123; }
.timeline .lv1 { background: #2a7f72; }
.timeline .lv2 { background: #17635a; }
.timeline .lv3 { background: var(--teal); }
.nums { font-size: 14px; color: var(--mute); margin-top: 6px; }
.passage { font-size: 18px; line-height: 2; }
.warn { border-left: 5px solid var(--accent); background: #fff3ea; padding: 10px 16px; border-radius: 0 8px 8px 0; margin: 14px 0; font-size: 15.5px; line-height: 1.7; }
.warn b { color: #8a3d00; }
.reply { width: 100%; height: 258px; font-family: var(--mono); font-size: 14px; line-height: 1.6; color: var(--term); background: var(--term-bg); border: 0; border-radius: 8px; padding: 14px 18px; resize: vertical; }
button { font-family: var(--sans); font-size: 15px; font-weight: 700; color: var(--paper); background: var(--code); border: 0; border-radius: 8px; padding: 8px 18px; cursor: pointer; box-shadow: 0 3px 0 #004a00; margin: 8px 12px 8px 0; }
button:active { transform: translateY(2px); box-shadow: 0 1px 0 #004a00; }
footer { text-align: center; font-size: 14px; color: var(--mute); margin-top: 40px; }
footer img { width: 56px; display: block; margin: 0 auto 6px; }
@media (max-width: 900px) { .hero { flex-direction: column-reverse; } .hero .minnie { margin: 0; width: 130px; } .procon, .parts, .refs { grid-template-columns: 1fr; } .swatches { grid-template-columns: repeat(3, 1fr); } .part.wide { flex-direction: column; align-items: flex-start; gap: 10px; } .paper { padding: 20px 20px 24px; } }
@media (max-width: 560px) { .swatches { grid-template-columns: repeat(2, 1fr); } .bar .c { width: 6px; } .bar .mn { display: none; } }
`;

const JS = `
document.querySelectorAll('audio').forEach((a) => a.addEventListener('play', () => document.querySelectorAll('audio').forEach((b) => { if (b !== a) b.pause(); })));
function copyReply() {
  const t = document.getElementById('reply'), btn = document.getElementById('copybtn');
  t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  btn.textContent = ok ? '已复制' : '没复制成，请手动全选复制'; setTimeout(() => { btn.textContent = '复制这份模板'; }, 2500);
  if (!ok) { t.setSelectionRange(0, t.value.length); }
}
`;

function render(d) {
  const out = [];
  const o = (s = '') => out.push(s);
  o('<!DOCTYPE html>\n<html lang="zh">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(d.title) + ' · 审片页</title>\n<style>' + CSS.replace('{{MONO}}', d.mono).replace('{{TOKENS}}', d.tokens) + '</style>\n</head>\n<body>\n<div class="wrap">\n');

  // 页眉
  o('<header class="paper hero"><div><div class="wm">MiniScript</div><div class="rule"></div><div class="sub">最简单的编程语言</div><div class="sub" style="font-size:22px;margin-top:4px">语法设计和实现</div>');
  o('<div class="what">' + esc(d.what) + '</div></div><img class="minnie" src="img/minnie.png" alt="官网的龙猫标志"></header>');
  o('<nav class="paper toc">' + [['decide', '要你定的事'], ['script', '连贯全文'], ['visual', '画面'], ['voice', '配音'], ['music', '配乐'], ['notes', '说明']].map(([k, t]) => '<a href="#' + k + '">' + t + '</a>').join('') + '</nav>');

  if (d.decided) o('<div class="paper banner mt"><b>' + esc(d.decided.date) + ' 策划者已选定</b><span>画面 <b>' + esc(d.decided.visual) + '</b></span><span>配音 <b>' + esc(d.decided.voice) + '</b></span><span>配乐 <b>' + esc(d.decided.music) + '</b></span><span class="small mute">' + esc(d.decided.waiting) + '</span></div>');

  // 一、要定的事
  o('<section class="paper" id="decide"><h2><span class="num">1</span>需要你定的事<small>' + (d.decided ? '画面、配音、配乐已选定；还差文案' : '一次选定；拿不准的直接写「再想想」') + '</small></h2>');
  o('<div class="tw"><table><tr><th>事项</th><th>选项</th><th style="width:40%">' + (d.decided ? '选定之前制作方的建议（留作记录）' : '制作方的建议') + '</th></tr>');
  for (const r of d.decisions) o('<tr><td class="k">' + esc(r.k) + (r.done ? '<span class="done">已选定 ' + esc(r.done) + '</span>' : '') + '</td><td>' + r.opts + '</td><td>' + (r.adv || '') + '</td></tr>');
  o('</table></div>');
  o('<p class="small mute">' + (d.decided ? '画面、配音、配乐已经选定，下面只需要回答文案：五个待定问题在全文里用橙色标出（细则见第 2 节末尾）。模板复制后直接填，按句号提意见最省事。' : '文案的五个待定问题在全文里用橙色标出，细则见第 2 节末尾。下面的模板复制后直接填，按句号提意见最省事。') + '</p>');
  o('<button id="copybtn" type="button" onclick="copyReply()">复制这份模板</button><span class="small mute">全选下面的终端框也可以复制。</span>');
  o('<textarea class="reply" id="reply" readonly>' + esc(d.reply) + '</textarea></section>');

  // 二、连贯全文
  o('<section class="paper" id="script"><h2><span class="num">2</span>连贯全文<small>每句前面的小牌是句号；按它提意见</small></h2>');
  o('<div class="legend"><span><span class="q"><span class="id">a1</span>句号</span></span><span><span class="q pend"><span class="id">o6</span>橙底</span> 待定的句子</span><span><span class="q"><b>粗体</b></span> 术语（第一次出现）</span><span>相邻两句不留空：连读</span><span>第 1 稿，没有「新增句」</span><span>另有片尾名单，无旁白</span></div>');
  o('<p class="small mute">全文 ' + d.cueCount + ' 句，按字数估算 ' + mmss(d.totalSec) + '（没有合成配音）。内容 SHA-256 <code>' + esc(d.hash.slice(0, 16)) + '…</code>，与 <code>review/' + esc(d.reviewFile) + '</code> 同一稿。</p>');
  for (const sc of d.scenes) {
    o('<div class="chap"><div class="hd"><span class="no">' + esc(sc.no) + '</span><span class="tt">' + esc(sc.title) + '</span>' + (sc.pendTags || '') + '<span class="sec">' + sc.sec.toFixed(1) + ' 秒</span></div><p class="text">');
    sc.cues.forEach((c, i) => {
      const prev = sc.cues[i - 1];
      if (i && !(prev.gap != null && prev.gap <= 0.25)) o(' ');
      o('<span class="q' + (c.pend && c.pend.length ? ' pend' : '') + (i && prev && prev.gap != null && prev.gap <= 0.25 ? ' newline' : '') + '" id="q-' + c.id + '"><span class="id">' + c.id + '</span>' + c.html + (c.pend && c.pend.length ? '<span class="tag">待定 ' + c.pend.join('、') + '</span>' : '') + '</span>');
    });
    o('</p></div>');
  }
  o('<div class="pends"><h3>标出的待定问题</h3><ol>');
  for (const p of d.pending) o('<li><b>' + esc(p.title) + '</b>（' + p.where + '）' + p.body + '</li>');
  o('</ol><p class="small mute">每句的事实依据在 <code>research/FACTS.md</code>，按句号查；这些取舍的来历在 <code>review/NOTES.md</code>。</p></div></section>');

  // 三、画面
  o('<section class="paper" id="visual"><h2><span class="num">3</span>画面：三个方向的关键帧<small>1920×1080 的静态设计稿，点开看原尺寸；不是成片画面</small></h2>');
  o('<h3>三个方向共用的视觉系统</h3><p>' + d.system.intro + '</p>');
  o('<div class="swatches">' + d.system.colors.map((c) => '<div class="sw"><i style="background:' + c.hex + '"></i><div><b>' + esc(c.name) + '</b> <code>' + c.hex + '</code><br>' + esc(c.src) + '</div></div>').join('') + '</div>');
  o('<div class="types">' + d.system.types.map((t) => '<span class="' + t.cls + '">' + t.sample + '</span>').join('') + '</div>');
  o('<p class="small mute">' + d.system.typesNote + '</p>');
  o('<h3>画面里的部件</h3><div class="parts">');
  for (const p of d.system.parts) o('<div class="part' + (p.wide ? ' wide' : '') + '"><div class="demo">' + p.demo + '</div><div class="txt"><b>' + esc(p.name) + '</b>' + esc(p.desc) + '</div></div>');
  o('</div><p class="small mute">' + d.system.partsNote + '</p>');
  for (const dir of d.dirs) {
    o('<div class="dir" id="dir-' + dir.key + '"><div class="hd"><span class="key">' + dir.key + '</span><span class="nm">' + esc(dir.name) + '</span>' + (d.decided ? (d.decided.visual === dir.key ? '<span class="done" style="font-size:15px">策划者选定</span>' : '<span class="small mute">没有选定，留作记录</span>') : '') + '</div><p class="idea">' + dir.idea + '</p>');
    o('<div class="procon"><div><b>长处</b>' + dir.pro + '</div><div><b>短板</b>' + dir.con + '</div></div>');
    dir.stills.forEach((s, i) => o('<figure><a href="' + s.file + '" target="_blank" rel="noopener"><img src="' + s.file + '" width="1920" height="1080" alt="' + esc(s.title) + '"></a><figcaption><b>' + dir.key + (i + 1) + ' ' + esc(s.kind) + '</b><span>' + s.note + '</span></figcaption></figure>'));
  }
  o('<h3>与官方素材的对照</h3><p class="small">下面是 MiniScript 官网与手册的原样（官网的截图、手册 PDF 的渲染），点开看原尺寸，用来核对上面的颜色、字体和排法是不是取自它们。</p><div class="refs">');
  for (const r of d.refs) o('<figure><a href="' + r.file + '" target="_blank" rel="noopener"><img src="' + r.file + '" alt="' + esc(r.label) + '"></a><figcaption><b>' + esc(r.label) + '</b><span>' + esc(r.note) + '</span></figcaption></figure>');
  o('</div></section>');

  // 四、配音
  o('<section class="paper" id="voice"><h2><span class="num">4</span>配音：5 个候选<small>同一段代表句，语速都是 1.0</small></h2>');
  o('<div class="warn"><b>这只是试听。</b>全片配音要等文案确认之后再合成。5 段都已合成并做了数值检查，但制作方没有人耳听过：读得对不对、平不平实，要靠你听。听的时候请留意：有没有起伏、强调处有没有重音、长句是不是一串平读；专名和代码里的词（MiniScript、print、if、r1）怎么读。</div>');
  o('<h3>代表句（' + d.passage.length + ' 句，约 ' + d.passageChars + ' 字）</h3><p class="passage">' + d.passage.map((c) => '<span class="q"><span class="id">' + c.id + '</span>' + c.html + '</span>').join(' ') + '</p>');
  o('<p class="small mute">' + d.voiceNote + '</p><h3>候选</h3>');
  d.voices.forEach((v, i) => {
    o('<div class="mrow"><div class="hd"><span class="key">' + (i + 1) + '</span><span class="nm">' + esc(v.name) + '</span><span class="small mute"><code>' + esc(v.id) + '</code></span><span class="meta">' + v.seconds.toFixed(1) + ' 秒 · 均方根 ' + v.rms_db.toFixed(1) + ' dBFS · 峰值 ' + v.peak.toFixed(2) + '</span>' + (d.decided && d.decided.voiceId === v.id ? '<span class="done">已选定</span>' : '') + '</div>');
    o('<div class="player"><audio controls preload="metadata" src="voice/' + v.file + '"></audio></div><p class="small">' + esc(v.note) + '</p></div>');
  });
  o('<p class="small mute">' + d.voiceFoot + '</p></section>');

  // 五、配乐
  o('<section class="paper" id="music"><h2><span class="num">5</span>配乐：3 个方向的小样<small>各 60 秒：引子、推进、最高处、收束</small></h2>');
  o('<div class="warn"><b>同样没有人耳听过。</b>三段都是程序合成的草案，只做了数值检查（每段的电平与频谱占比，列在各段下面）。选定方向之后，正式配乐按章节重新编排，画面的点亮与转场落在音符和拍上。</div>');
  for (const m of d.music) {
    const T = m.sections.reduce((s, x) => s + (x.end - x.start), 0);
    o('<div class="mrow"><div class="hd"><span class="key">' + m.n + '</span><span class="nm">' + esc(m.name) + '</span><span class="meta">' + esc(m.meta) + '</span>' + (d.decided && d.decided.musicKey === m.key ? '<span class="done">已选定</span>' : '') + '</div>');
    o('<div class="player"><audio controls preload="metadata" src="music/' + m.file + '"></audio></div>');
    o('<div class="timeline">' + m.sections.map((s, i) => '<i class="lv' + i + '" style="width:' + ((s.end - s.start) / T * 100).toFixed(2) + '%">' + s.section + ' ' + s.start + '–' + s.end + '</i>').join('') + '</div>');
    o('<p>' + m.desc + '</p><p class="nums">各段的平均电平（dBFS），括号里是低频（150 Hz 以下）、中频（150–1500 Hz）、高频（1500 Hz 以上）各占该段能量的多少（dB）：' + m.sections.map((s) => s.section + ' ' + s.rms_db + ' dB（' + s.low_db + '／' + s.mid_db + '／' + s.high_db + '）').join('；') + '。峰值 ' + m.peak.toFixed(2) + '，约 −3 dBFS。</p>');
    if (m.adv) o('<p class="small adv"><b>制作方的看法：</b>' + m.adv + '</p>');
    o('</div>');
  }
  o('<p class="small mute">' + d.musicFoot + '</p></section>');

  // 六、说明
  o('<section class="paper" id="notes"><h2><span class="num">6</span>这一页没有包含的</h2><ul>');
  for (const n of d.notes) o('<li>' + n + '</li>');
  o('</ul><h3>文件</h3><p class="small">');
  o(d.files.map((f) => '<code>' + esc(f[0]) + '</code> ' + esc(f[1])).join('<br>'));
  o('</p></section>');
  o('<footer><img src="img/minnie.png" alt="">页面由 <code>tools/audition.js</code> 生成，' + esc(d.built) + '。不入库。</footer>');
  o('</div>\n<script>' + JS + '</scr' + 'ipt>\n</body>\n</html>\n');
  return out.join('\n');
}

module.exports = { render, mmss, esc };
