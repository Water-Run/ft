// 审片页：把文案全文、待定问题、配音候选、配乐小样与视觉方向的关键帧放进一张本地页面（out/audition/index.html），
// 让策划者在一处看完、一次选定（docs/process.md 第 1 节）。页面不联网、不记录任何东西；
// 「复制我的选择」把选择抄成一段文字，贴回会话即可，制作者再记进 README 的「简报」与 review/NOTES.md。
// 用法（在本片目录里，或给出视频目录）：node tools/audition.js [--new a5,a6（标出相对上一稿新增的句）]
// 素材：src/js/script.js（文案）、review/NOTES.md（待定问题）、out/audition/voices.json（tools/voice_demo.js）、
//       out/audition/music.json（tools/music_demo.py）、shots/look_*.png 与 shots/look.json（tools/lookframe.js）。、shots/chart_*.png 与 shots/chart.json（tools/chartframe.js）。
// 缺哪一部分就只显示已有的部分，并在页面上写明还缺什么。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, VIDEO, LANGS, PROJECT, layout, mkdirp, rel, arg, fs } = require(lib);

needVideo();
const lang = LANGS()[0], P = PROJECT(), title = (P.titles && P.titles[lang]) || P.slug;
const lay = layout(lang);
const L = lay.L;
const DUR = lay.dur || {};
const spokenIds = L.order.filter((id) => !L.cues[id].silent);
const newIds = new Set((arg('new') || '').split(',').filter(Boolean));   // 相对上一稿新增的句：旧 timing 里同名的时长不对应现稿文字，按没有实测时长算
const uncoveredIds = spokenIds.filter((id) => !DUR[id] || typeof DUR[id].d !== 'number' || newIds.has(id));
const timingMixed = uncoveredIds.length > 0;
let estTotal = null;
if (timingMixed) { try { estTotal = lay.layoutScript({}).total; } catch (e) { estTotal = null; } }
const out = mkdirp(path.join(VIDEO, 'out', 'audition'));
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const capHtml = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
const readJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const isNew = newIds;
const missing = [];

// ── 文案：按场景连成段落，每句前面带句号 ──
const idsOf = (s) => L.order.filter((id) => L.cues[id].scene === s.id && !L.cues[id].silent);
const scenes = L.scenes.filter((s) => idsOf(s).length);
const nCues = scenes.reduce((a, s) => a + idsOf(s).length, 0);
const scriptHtml = scenes.map((s) => {
  const ids = idsOf(s);
  return '<section><h3>' + esc(s.chap ? s.chap.join(' ') : '开场') + '<small>' + ids.length + ' 句 · 约 ' + Math.round(s.end - s.start) + ' 秒</small></h3><p>' +
    ids.map((id) => '<span class="cue' + (isNew.has(id) ? ' new' : '') + '"><i>' + esc(id) + '</i>' + capHtml(L.cues[id].cap) + '</span>').join('') + '</p></section>';
}).join('\n');

// ── 待定问题：review/NOTES.md 里「需要讨论的具体取舍」「待策划者决定」「需要策划者定夺」下面的编号条目 ──
function questions(text) {
  const rows = []; let on = false, cur = false;
  for (const ln of text.split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(ln)) { on = /取舍|决定|定夺/.test(ln); cur = false; continue; }
    if (/需要讨论的具体取舍|待策划者决定|需要策划者定夺/.test(ln)) { on = true; cur = false; continue; }
    const m = on && ln.match(/^\s*\d+\.\s+(.*)$/);
    if (m) { rows.push(m[1]); cur = true; }
    else if (on && cur && /^\s{2,}\S/.test(ln)) rows[rows.length - 1] += ' ' + ln.trim();   // 续行：并到上一条
    else if (on && ln.trim() && !/^\s*[-*|]/.test(ln)) { on = false; cur = false; }
  }
  return rows;
}
let qs = [];
try { qs = questions(fs.readFileSync(path.join(VIDEO, 'review', 'NOTES.md'), 'utf8')); } catch (e) { missing.push('待定问题（review/NOTES.md 还没有）'); }
const questionsHtml = qs.map((q, i) => '<div class="q"><p><b>' + (i + 1) + '.</b> ' + md(q) + '</p><textarea data-q rows="2" placeholder="你的意见（可留空）"></textarea></div>').join('');

const audio = (file, label, sub) => '<div class="item"><div class="hd"><b>' + esc(label) + '</b><span>' + esc(sub) + '</span></div><audio controls preload="none" src="' + esc(file) + '"></audio></div>';
const radio = (name, value, label, note) => '<label class="pick"><input type="radio" name="' + name + '" value="' + esc(value) + '"><span>' + esc(label) + (note ? '<small>' + esc(note) + '</small>' : '') + '</span></label>';

// ── 配音候选 ──
const vj = readJson(path.join(out, 'voices.json'));
if (!vj) missing.push('配音候选（还没有运行 tools/voice_demo.js）');
const voicesHtml = vj ? vj.voices.map((v) => audio(v.file, v.n + '　' + v.label, v.id + ' · ' + mmss(v.seconds))).join('') : '';
const readHtml = vj ? '<p class="note">五个候选读的是同一组代表句（' + vj.cues.map(esc).join('、') + '），语速 ' + vj.speed + '。这只是试听，全片配音要等文案确认之后。</p><blockquote>' + vj.caps.map(capHtml).join('') + '</blockquote>' : '';
// 试听句的文字是否还与现稿一致：文案改稿后不重新合成，缓存音频可能对不上，页首如实标出
const staleAudition = [];
if (vj && Array.isArray(vj.cues) && Array.isArray(vj.caps)) {
  const plain = (s) => String(s == null ? '' : s).replace(/\*/g, '');
  vj.cues.forEach((id, i) => { const c = L.cues[id]; if (c && !c.silent && vj.caps[i] != null && plain(vj.caps[i]) !== plain(c.cap)) staleAudition.push(id); });
}

// ── 配乐方向 ──
const mj = readJson(path.join(out, 'music.json'));
if (!mj) missing.push('配乐小样（还没有运行 tools/music_demo.py）');
const musicHtml = mj ? mj.music.map((m) => audio(m.file, m.key.toUpperCase() + '　' + m.label, mmss(m.seconds))).join('') : '';

// ── 视觉方向 ──
const lj = readJson(path.join(VIDEO, 'shots', 'look.json'));
if (!lj) missing.push('视觉方向关键帧（还没有运行 tools/lookframe.js）');
const looks = lj ? lj.looks : [];
for (const k of looks) { const src = path.join(VIDEO, 'shots', k.file); if (fs.existsSync(src)) fs.copyFileSync(src, path.join(out, k.file)); }
const looksHtml = looks.map((k) => '<figure><img src="' + esc(k.file) + '" alt="' + esc(k.label) + '"><figcaption><b>' + esc(k.id.toUpperCase() + '　' + k.label) + '</b>　' + esc(k.note) + '</figcaption></figure>').join('');

// ── 比较图样张 ──
const cj = readJson(path.join(VIDEO, 'shots', 'chart.json'));
if (!cj) missing.push('比较图样张（还没有运行 tools/chartframe.js）');
const charts = cj ? cj.charts : [];
const chartsHtml = charts.map((k) => '<figure><img src="../../shots/' + esc(k.file) + '" alt="' + esc(k.label) + ' 方向的比较图样张"><figcaption><b>' + esc(k.look.toUpperCase() + '　' + k.label) + '</b>　' + k.rows + ' 行容量数据 · ' + (k.ok ? '自动核对通过' : '<span class="bad">自动核对未通过</span>') + '</figcaption></figure>').join('');
const approval = readJson(path.join(VIDEO, 'review', 'approval.json'));
let approvedNow = false;
if (approval?.languages?.[lang]?.status === 'approved') {
  try {
    const { snapshot } = require(path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'script-review.js'));
    approvedNow = approval.languages[lang].content_sha256 === snapshot(VIDEO, P, lang).hash;
  } catch (e) { approvedNow = false; }
}
const state = approvedNow ? '文案已确认' : '文案尚未确认（等你在本页看完后给一句话确认）';
const newNote = isNew.size ? '标 <span class="tag">新增</span> 的是相对上一稿新增的句。' : '这是初稿，没有相对上一稿的新增句。';

const html = '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>审片页 · ' + esc(title) + '</title>\n<style>' +
  'body{margin:0;background:#f4f1ea;color:#1b1d21;font:16px/1.7 "Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}' +
  'main{max-width:1000px;margin:0 auto;padding:40px 28px 80px}' +
  'h1{font-size:34px;margin:0 0 6px}h2{font-size:24px;margin:48px 0 12px;padding-top:18px;border-top:2px solid #1b1d21}h3{font-size:18px;margin:26px 0 6px}h3 small{font-weight:400;color:#55595f;margin-left:12px}' +
  '.meta{color:#55595f}.note{color:#55595f;font-size:14px}' +
  '.cue{margin-right:.35em}.cue i{font-style:normal;font-size:12px;color:#8a8d92;margin-right:.3em;font-family:Consolas,monospace}.cue em{font-style:normal;color:#c2410c;font-weight:600}' +
  '.cue.new{background:#fff3d6;padding:2px 4px;border-radius:3px}.tag{background:#fff3d6;padding:1px 6px;border-radius:3px;font-size:13px}' +
  'blockquote{margin:8px 0 16px;padding:10px 16px;background:#ebe7de;border-left:3px solid #c2410c}' +
  '.item{margin:10px 0}.item .hd{display:flex;gap:12px;align-items:baseline}.item .hd span{color:#55595f;font-size:13px}audio{width:100%;height:38px;margin-top:4px}' +
  'figure{margin:14px 0}figure img{width:100%;border:1px solid #cfcabd;display:block}figcaption{font-size:14px;color:#55595f;margin-top:4px}figcaption b{color:#1b1d21}' +
  '.q{margin:12px 0}.q p{margin:0 0 4px}textarea{width:100%;box-sizing:border-box;font:inherit;padding:6px 8px;border:1px solid #b9b4a8;border-radius:4px;background:#fff}' +
  '.pick{display:flex;gap:8px;align-items:baseline;margin:6px 0}.pick small{color:#55595f;margin-left:8px}' +
  'button{font:inherit;font-weight:600;padding:10px 22px;background:#c2410c;color:#fff;border:0;border-radius:4px;cursor:pointer}button:hover{background:#a5360a}' +
  'pre{white-space:pre-wrap;background:#fff;border:1px solid #cfcabd;padding:12px 14px;display:none}#copied{color:#c2410c;margin-left:12px}' +
  '.miss{background:#fff3d6;padding:10px 14px;border-left:3px solid #c2410c}' +
  '.bad{color:#c2410c;font-weight:600}' +
  '</style>\n</head>\n<body>\n<main>\n' +
  '<h1>审片页 · 《' + esc(title) + '》</h1>\n' +
  '<p class="meta">' + nCues + ' 句旁白 · 预估 ' + mmss(L.total) + '（' + (timingMixed ? '旧稿配音实测时长与新稿文字混合，待重配' : '配音前按字数估算') + '）· ' + esc(state) + '</p>\n' +
  '<p class="note">文案已改，试听音频是旧稿缓存，未重新合成。' + (staleAudition.length ? '试听句 ' + staleAudition.join('、') + ' 的文字已变，「三、配音候选」里它们的字幕与音频仍是改稿前的版本。' : '') + '</p>\n' +
  (timingMixed ? '<p class="note">旧稿配音实测与新稿文字混合：' + uncoveredIds.length + ' / ' + spokenIds.length + ' 句没有实测时长，按旧稿 timing 排出的时长只供参考。按字数估算全片总长约 ' + (estTotal != null ? estTotal.toFixed(1) + ' 秒（' + mmss(estTotal) + '）' : '重配后更新') + '，重配后以实测为准。</p>\n' : '') +
  (missing.length ? '<p class="miss">这一页还缺：' + esc(missing.join('；')) + '。</p>\n' : '') +
  '<h2>怎么用</h2>\n<ol><li>先读文案全文；有意见直接写句号和改法。</li><li>听五个配音候选、三个配乐方向，看三个视觉方向的关键帧与比较图样张。</li><li>在最后一节选好，点「复制我的选择」，把文字贴回会话。</li></ol>\n' +
  '<h2>一、文案</h2>\n<p class="note">按讲述顺序连成全文，每句前面的灰色小字是句号。' + newNote + '事实依据见 research/FACTS.md。</p>\n' + scriptHtml + '\n' +
  '<h2>二、待定问题</h2>\n' + (qs.length ? '<p class="note">制作过程中留下的取舍，请逐条给个说法；没有意见就留空。</p>' + questionsHtml : '<p class="note">这一稿没有待定问题。</p>') + '\n' +
  '<h2>三、配音候选</h2>\n' + readHtml + voicesHtml + '\n' +
  '<h2>四、配乐方向</h2>\n<p class="note">同一组四音动机贯穿三集；三个方向各 60 秒（引子、推进、最高处、收束）。</p>\n' + musicHtml + '\n' +
  '<h2>五、视觉方向</h2>\n<p class="note">三个方向用同一帧构图：实物、一位数据、真实照片、标题、标签与字幕。选定后三集共用同一套台面、灯光与字色。</p>\n' + looksHtml + '\n' +
  '<h2>六、比较图样张</h2>\n' +
  (cj ? '<p class="note">三集共用同一套比较图部件（对数柱台，柱高取字节数的常用对数）。这里把本集事实表「比较图数据」里的容量行摆上去，按视觉方向各拍一张样张；tools/chartframe.js 拍完按渲染出来的页面自动核对标签有没有互相压住，压住柱子或出画，引线有没有穿过别的标签。这只是部件验证，不是成片画面；数据与出处见 research/FACTS.md 的「比较图数据」。</p>\n' + chartsHtml : '') + '\n' +
'<h2>七、我的选择</h2>\n' +
  '<p><b>文案</b></p>' + radio('script', '确认，可以配音', '确认，可以配音') + radio('script', '有意见', '有意见（写在上面的待定问题或其他意见里）') + '\n' +
  (vj ? '<p><b>配音</b></p>' + vj.voices.map((v) => radio('voice', v.n + ' ' + v.label, v.n + '　' + v.label, v.id)).join('') + '<label class="pick"><input type="checkbox" id="same"><span>三集用同一个音色<small>不勾选则每集可以各选各的</small></span></label>\n' : '') +
  (mj ? '<p><b>配乐</b></p>' + mj.music.map((m) => radio('music', m.key.toUpperCase() + ' ' + m.label, m.key.toUpperCase() + '　' + m.label, m.note)).join('') + '\n' : '') +
  (looks.length ? '<p><b>视觉方向</b></p>' + looks.map((k) => radio('look', k.id.toUpperCase() + ' ' + k.label, k.id.toUpperCase() + '　' + k.label, k.note)).join('') + '\n' : '') +
  '<p><b>其他意见</b></p><textarea id="extra" rows="3" placeholder="例如：某个词的读法、某一句的改法、某个方向的调整"></textarea>\n' +
  '<p style="margin-top:18px"><button type="button" onclick="copyChoice()">复制我的选择</button><span id="copied"></span></p>\n<pre id="summary"></pre>\n' +
  '</main>\n<script>\n' +
  'function collect() {\n' +
  '  var out = [' + JSON.stringify('《' + title + '》审片页 · 我的选择') + '];\n' +
  '  var pick = function (name, label) { var el = document.querySelector("input[name=\'" + name + "\']:checked"); out.push("- " + label + "：" + (el ? el.value : "（未选）")); };\n' +
  '  pick("script", "文案"); pick("voice", "配音"); pick("music", "配乐"); pick("look", "视觉方向");\n' +
  '  var same = document.getElementById("same"); if (same && same.checked) out.push("- 三集用同一个音色：是");\n' +
  '  document.querySelectorAll("textarea[data-q]").forEach(function (t, i) { if (t.value.trim()) out.push("- 问题 " + (i + 1) + "：" + t.value.trim()); });\n' +
  '  var extra = document.getElementById("extra"); if (extra && extra.value.trim()) out.push("- 其他：" + extra.value.trim());\n' +
  '  return out.join("\\n");\n' +
  '}\n' +
  'function copyChoice() {\n' +
  '  var t = collect(), pre = document.getElementById("summary"); pre.textContent = t; pre.style.display = "block";\n' +
  '  var ok = function () { document.getElementById("copied").textContent = "已复制，贴回会话即可。"; };\n' +
  '  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () {});\n' +
  '}\n' +
  '</script>\n</body>\n</html>\n';
const file = path.join(out, 'index.html');
fs.writeFileSync(file, html);
console.log('■ ' + rel(file) + '  （' + nCues + ' 句，配音 ' + (vj ? vj.voices.length : 0) + '，配乐 ' + (mj ? mj.music.length : 0) + '，关键帧 ' + looks.length + '，比较图样张 ' + charts.length + '，待定问题 ' + qs.length + '）');
if (missing.length) console.log('还缺：' + missing.join('；'));
