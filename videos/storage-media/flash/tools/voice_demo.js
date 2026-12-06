// 配音候选试听：把本片的一组代表句用几个候选音色各合成一遍，放进 out/audition/，并写 voices.json 供审片页使用。
// 这只是试听（docs/process.md 第 1 节），不是全片配音：全片配音要等文案确认后由 kit/tools/tts.js 做。
// 用法（在本片目录里，或给出视频目录）：node tools/voice_demo.js [--cues o1,o2,a8] [--model speech-2.8-hd] [--speed 1.0] [--only 音色 id 里的字样]
//   候选音色在 tools/voice_candidates.json；代表句的句号缺省取 tools/voice_demo.json 的 cues。
// 送去合成的文字就是成片会用的读法（script.js 的 SAY 表与各句的 tts），逐句合成后再按句间停顿拼起来。
// 输出：out/audition/voice_<序号>.mp3、out/audition/voices.json；合成缓存放在 build/voice_demo/。
const path = require('path');
const lib = path.join(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js');
const { needVideo, VIDEO, LANGS, PY, layout, run, pyEnv, arg, mkdirp, fs } = require(lib);
needVideo();
const lang = LANGS()[0];
const cfg = JSON.parse(fs.readFileSync(path.join(VIDEO, 'tools', 'voice_demo.json'), 'utf8'));
const cands = JSON.parse(fs.readFileSync(path.join(VIDEO, 'tools', 'voice_candidates.json'), 'utf8'));
const ids = arg('cues') ? arg('cues').split(',') : cfg.cues;
const L = layout(lang).L;
const text = [], caps = [];
for (const id of ids) {
  const c = L.cues[id];
  if (!c) { console.error('没有这个句号：' + id); process.exit(1); }
  if (c.silent || !c.tts) { console.error('句 ' + id + ' 没有旁白'); process.exit(1); }
  text.push(c.tts); caps.push(c.cap);
}
const only = arg('only');
const items = cands.filter((v) => !only || v.id.includes(only)).map((v) => ({ id: v.id, label: v.label, note: v.note || '', text: text.join('\n') }));
const cache = mkdirp(path.join(VIDEO, 'build', 'voice_demo'));
const job = { lang, model: arg('model', cfg.model || 'speech-2.8-hd'), speed: +arg('speed', cfg.speed || 1), gap: cfg.gap != null ? cfg.gap : 0.35, cues: ids, caps, out: mkdirp(path.join(VIDEO, 'out', 'audition')), cache, items };
const jobFile = path.join(cache, 'job.json');
fs.writeFileSync(jobFile, JSON.stringify(job, null, 1));
run(PY(), [path.join(VIDEO, 'tools', 'voice_demo.py'), jobFile], { env: pyEnv(lang) });
