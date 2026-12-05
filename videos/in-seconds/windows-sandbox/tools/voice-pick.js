// 选声页：用已确认的第 2 稿的代表句，把 options.json 里的五个候选音色各合成一遍，生成 out/audition/voices.html（单文件，音频内嵌，可离线打开）。
// 执行：node videos/in-seconds/windows-sandbox/tools/voice-pick.js
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const kit = require('../../../../kit/tools/lib');
const root = path.join(__dirname, '..');
const out = path.join(root, 'out/audition');
const media = path.join(out, 'media');
const settings = JSON.parse(fs.readFileSync(path.join(root, 'src/design/options.json'), 'utf8'));
const script = require('../src/js/script');
const layout = script.layoutScript({});
const CUES = ['o2', 'k4', 'k5', 'b4'];          // 片名句、多音字（少数、干净、还）、含英文
const sample = CUES.map((id) => layout.cues[id].tts).join('');
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

fs.mkdirSync(media, { recursive: true });
const r = spawnSync(kit.PY(), [path.join(__dirname, 'voices.py')], {
  input: sample, encoding: 'utf8', maxBuffer: 1024 * 1024,
  env: { ...process.env, ...kit.pyEnv('zh'), LVS_REPO: kit.REPO, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8',
    ...(kit.LOCAL.minimax_base ? { LVS_MINIMAX_BASE: kit.LOCAL.minimax_base } : {}) },
});
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
const files = r.stdout.trim().split(/\r?\n/);
const ffprobe = kit.FFPROBE ? kit.FFPROBE() : 'ffprobe';
const dur = (f) => { const p = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(media, f)], { encoding: 'utf8' }); return +p.stdout || 0; };
const chars = sample.replace(/[，。：；、\s]/g, '').length;
const items = settings.voices.map(([id, name], i) => {
  const f = files[i], d = dur(f.replace('-18LUFS', ''));
  const data = 'data:audio/mpeg;base64,' + fs.readFileSync(path.join(media, f)).toString('base64');
  return `<article><div class="n">V${i + 1}</div><div><h2>${esc(name)}</h2><code>${esc(id)}</code><p>${d.toFixed(1)} 秒 · 约 ${(chars / d).toFixed(1)} 字/秒</p></div><audio controls preload="metadata" src="${data}"></audio></article>`;
}).join('\n');
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Windows 沙盒 · 选声</title><style>
:root{--ink:#132E4C;--paper:#FFFFFF;--bg:#E9F3FA;--ac:#005FB8;--dim:#5D7489}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "Microsoft YaHei UI","PingFang SC",sans-serif}
main{max-width:860px;margin:0 auto;padding:32px 16px 64px}
h1{font-size:28px;margin:0 0 8px}.lead{color:var(--dim);margin:0 0 24px}
blockquote{margin:0 0 28px;padding:16px 20px;background:var(--paper);border-left:4px solid var(--ac)}
article{display:grid;grid-template-columns:48px 1fr minmax(240px,320px);gap:16px;align-items:center;background:var(--paper);padding:16px 20px;margin:0 0 12px;border-radius:8px}
.n{font:700 22px/1 Consolas,monospace;color:var(--ac)}h2{margin:0;font-size:19px}code{color:var(--dim);font-size:13px}p{margin:2px 0 0;color:var(--dim);font-size:14px}
audio{width:100%}@media (max-width:640px){article{grid-template-columns:40px 1fr}audio{grid-column:1/-1}}
</style></head><body><main>
<h1>选一个全片音色</h1><p class="lead">五个候选读同一段已确认的旁白（${CUES.join('、')}），响度已统一到 −18 LUFS。选定后在会话里回复编号即可。</p>
<blockquote>${CUES.map((id) => `<b>${id}</b> ${esc(layout.cues[id].cap)}`).join('<br>')}</blockquote>
${items}
<p class="lead">多音字留意：k5 的「少数」「干净」，b4 的「还在」。</p>
</main><script>document.addEventListener('play',e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()},true)</script></body></html>`;
fs.writeFileSync(path.join(out, 'voices.html'), html);
console.log('选声页：out/audition/voices.html');
