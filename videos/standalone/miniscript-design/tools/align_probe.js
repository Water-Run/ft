// 对齐核对：打印某几句的合成文本、MiniMax 词时刻、实测语音分段，以及每个分段边界附近的词边界。
// 用来判断 fit_voice.js 的自动对齐是否切在词中间（自动对齐给出「非标点处停顿」「标点处没停顿」标记的句子都要核对一遍）。
// 音频优先读 audio/<语言>/raw/（fit_voice.js 收紧停顿前的原始合成），没有时读 cues/。
// 用法：node tools/align_probe.js <视频目录> 句号,句号 [--lang zh]
const path = require('path'), fs = require('fs'), cp = require('child_process');
const { needVideo, LANGS, FFMPEG, arg } = require(path.resolve(__dirname, '../../../../kit/tools/lib.js'));
const V = needVideo(), FF = FFMPEG();
const ids = (process.argv[3] || '').split(',').filter(Boolean);
const SR = 32000, WIN = 160, MIN_SIL = 0.12, MIN_BURST = 0.03, MIN_SEG = 0.08;      // 与 fit_voice.js 一致
function decode(file) {
  const buf = cp.execFileSync(FF, ['-v', 'error', '-i', file, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  const n = Math.floor(buf.length / 2);
  return new Int16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + n * 2));
}
function measure(pcm) {
  const n = Math.floor(pcm.length / WIN), rms = new Float64Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < WIN; j++) { const v = pcm[i * WIN + j]; s += v * v; } rms[i] = Math.sqrt(s / WIN); if (rms[i] > peak) peak = rms[i]; }
  const thr = Math.max(peak * 0.02, 60), loud = new Uint8Array(n);
  for (let i = 0; i < n; i++) loud[i] = rms[i] > thr ? 1 : 0;
  for (let i = 0; i < n;) { if (!loud[i]) { i++; continue; } let j = i; while (j < n && loud[j]) j++; if ((j - i) * WIN / SR < MIN_BURST) for (let k = i; k < j; k++) loud[k] = 0; i = j; }
  let first = -1, last = -1;
  for (let i = 0; i < n; i++) if (loud[i]) { if (first < 0) first = i; last = i; }
  const segs = []; let s = first;
  for (let i = first; i <= last; i++) {
    if (loud[i]) continue;
    let j = i; while (j <= last && !loud[j]) j++;
    if ((j - i) * WIN / SR >= MIN_SIL) { segs.push([s * WIN / SR, i * WIN / SR]); s = j; }
    i = j - 1;
  }
  segs.push([s * WIN / SR, (last + 1) * WIN / SR]);
  for (let j = 0; j < segs.length; j++) {
    if (segs[j][1] - segs[j][0] >= MIN_SEG) continue;
    if (j > 0) { segs[j - 1][1] = segs[j][1]; segs.splice(j, 1); j--; }
    else if (segs.length > 1) { segs[1][0] = segs[0][0]; segs.shift(); }
  }
  return { dur: pcm.length / SR, segs };
}
for (const lang of LANGS(true)) {
  const cache = JSON.parse(fs.readFileSync(path.join(V, 'audio', lang, 'cache.json'), 'utf8'));
  for (const id of ids) {
    const c = cache[id];
    if (!c) { console.log(id + '：缓存里没有'); continue; }
    const raw = path.join(V, 'audio', lang, 'raw', id + '.mp3'), cue = path.join(V, 'audio', lang, 'cues', id + '.mp3');
    const file = fs.existsSync(raw) ? raw : cue;
    const m = measure(decode(file));
    console.log('== ' + id + '  ' + path.basename(path.dirname(file)) + '  合成文本：' + c.text);
    console.log('   词（MiniMax 时刻）：' + c.words.map((w, i) => i + ':' + w[2] + '[' + w[0].toFixed(2) + '-' + (w[0] + w[1]).toFixed(2) + ']').join(' '));
    console.log('   段：' + m.segs.map((s, j) => j + '[' + s[0].toFixed(2) + '–' + s[1].toFixed(2) + ' ' + (s[1] - s[0]).toFixed(2) + 's]').join(' '));
    for (let j = 0; j + 1 < m.segs.length; j++) {
      const a = m.segs[j][1], b = m.segs[j + 1][0];
      const near = c.words.map((w, i) => ({ i, t: w[2], s: w[0], e: w[0] + w[1] })).filter((w) => Math.abs(w.s - b) <= 0.25 || Math.abs(w.e - a) <= 0.25);
      console.log('   边界 ' + j + '→' + (j + 1) + '（停顿 ' + (b - a).toFixed(2) + 's）附近：' + near.map((w) => w.i + ':' + w.t + '[' + w.s.toFixed(2) + '-' + w.e.toFixed(2) + ']').join(' '));
    }
  }
}
