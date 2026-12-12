// 审片页用的配音候选：把一组代表句用若干音色各合成一遍，拼成每个音色一个 mp3，放进 out/audition/remake/（不入库）。
// 用法：node tools/voices.js [--voices id1@1.1,id2@1.15,…] [--speed 1.0] [--cues o1,o2,…]
//   音色默认取 REVIEW 里的两个候选；代表句默认取 CUES。合成文本取自 src/js/script.js 的 ttsText（含 SAY 读法表）。
//   音色后写 @语速可单独指定该音色的语速（成片计划用的语速）；不写时用 --speed。
// 产物：out/audition/remake/voice-<音色>.mp3、out/audition/remake/voices.json（每个音色的时长、逐句起点、语速）。
// 全片配音仍等文案确认后由 kit/tools/tts.js 完成；这里只是试听。
const path = require('path'), fs = require('fs');
const { spawnSync } = require('child_process');
const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const VIDEO = path.resolve(__dirname, '..');
const lib = require(path.join(REPO, 'kit', 'tools', 'lib.js'));
const S = require(path.join(VIDEO, 'src', 'js', 'script.js'));

const CUES = ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7', 'o8', 'o9', 'b10', 'b11', 'd8', 'd9'];
const REVIEW = { 'female-chengshu-jingpin': '成熟女声', 'Chinese (Mandarin)_Gentle_Youth': '温润青年' };
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const speed = arg('speed', '1.05');
const picked = arg('voices', Object.keys(REVIEW).join(',')).split(',').map((s) => s.trim()).filter(Boolean);
const voices = picked.map((s) => s.split('@')[0]);
const speeds = picked.map((s) => (s.includes('@') ? s.split('@')[1] : speed));
const ids = arg('cues', CUES.join(',')).split(',').map((s) => s.trim()).filter(Boolean);
const L = S.layoutScript({});
const cues = ids.map((id) => { const c = L.cues[id]; if (!c || c.silent) throw new Error('没有这句旁白：' + id); return { id, cap: c.cap.replace(/\*/g, ''), tts: c.tts }; });

const OUT = path.join(VIDEO, 'out', 'audition', 'remake');
const WORK = path.join(OUT, 'voice');
fs.mkdirSync(WORK, { recursive: true });
const cueFile = path.join(WORK, 'cues.json');
fs.writeFileSync(cueFile, JSON.stringify(cues, null, 1));
const env = { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', LVS_VIDEO: VIDEO, LVS_CUES: cueFile, LVS_OUT: WORK, LVS_VOICES: voices.join(','), LVS_SPEED: speed, LVS_SPEEDS: speeds.join(','), LVS_MODEL: 'speech-2.8-hd', LVS_FFPROBE: lib.FFPROBE ? lib.FFPROBE() : '' };
const r = spawnSync(lib.PY(), [path.join(__dirname, 'voices.py')], { env, stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status || 1);

const FFMPEG = lib.FFMPEG();
const LEAD = L.cues[ids[0]].start;
const manifest = { model: 'speech-2.8-hd', speed: +speed, lead: LEAD, cues, voices: [] };
for (let vi = 0; vi < voices.length; vi++) {
  const v = voices[vi];
  const slug = v.replace(/[^A-Za-z0-9_-]/g, '_');          // 与 voices.py 的目录名规则一致：逐字符替换
  const dir = path.join(WORK, slug);
  const dur = JSON.parse(fs.readFileSync(path.join(dir, 'dur.json'), 'utf8'));
  // 逐句解码为同一采样率的 PCM，按词边界截尾后补稿中的停顿。避免串接 mp3 累积编码延迟。
  const starts = [], rate = 32000;
  const sample = (t) => Math.round(t * rate);
  const pcm = [Buffer.alloc(sample(LEAD) * 2)];
  let t = LEAD;
  for (const [i, c] of cues.entries()) {
    const next = L.cues[cues[i + 1]?.id], here = L.cues[c.id];
    const gap = next?.scene === here.scene && next.start - here.end < 1 ? next.start - here.end : 0.85;
    const file = path.join(dir, c.id + '.mp3');
    const input = spawnSync(FFMPEG, ['-v','error','-i',file,'-f','s16le','-ar',String(rate),'-ac','1','pipe:1']);
    if (input.status !== 0) throw new Error('解码失败 ' + c.id);
    const { d, words } = dur[c.id];
    starts.push({ id: c.id, start: +t.toFixed(4), d, words });
    const buffer = Buffer.alloc((sample(t + d + gap) - sample(t)) * 2);
    input.stdout.copy(buffer, 0, 0, sample(d) * 2);
    pcm.push(buffer);
    t += d + gap;
  }
  const out = path.join(OUT, 'voice-' + slug + '.mp3');
  const ff = spawnSync(FFMPEG, ['-v','error','-y','-f','s16le','-ar',String(rate),'-ac','1','-i','pipe:0','-b:a','128k',out], { input: Buffer.concat(pcm), stdio: ['pipe','inherit','inherit'] });
  if (ff.status !== 0) { console.error('拼接失败：' + v); process.exit(1); }
  const speech = cues.reduce((a, c) => a + dur[c.id].d, 0);
  const chars = cues.reduce((a, c) => a + c.tts.replace(/[，。：；、\s]/g, '').length, 0);
  manifest.voices.push({ id: v, name: REVIEW[v] || '', speed: +speeds[vi], file: path.basename(out), total: +t.toFixed(2), speech: +speech.toFixed(2), chars, charsPerSec: +(chars / speech).toFixed(2), starts });
  console.log(v.padEnd(36), 'speed', speeds[vi], 'speech', speech.toFixed(1) + 's', 'total', t.toFixed(1) + 's', (chars / speech).toFixed(2), 'chars/s');
}
fs.writeFileSync(path.join(OUT, 'voices.json'), JSON.stringify(manifest, null, 1));
