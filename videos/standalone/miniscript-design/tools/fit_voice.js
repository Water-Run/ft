// 配音后处理：按真实音频校正每句的时长 d 与词时刻。
//
// 为什么需要：MiniMax（speech-2.8-hd）返回的词时刻是按字数估出来的，句内停顿没有算进去；
//   实测同一句里偏差 0.5–2 秒。kit 的 tts.py 用「最后一个词结束 + 0.12 秒」当 d，时间线按 d 排下一句，
//   而混音把整段音频放在句首、不按 d 裁剪：音频比 d 长的句子会压到下一句，词级动作也对不上旁白。
// 做什么：
//   1. 解码每句音频，量出语音起止与句内停顿（≥ 0.12 秒的静音）；
//   2. 把每个词按音节数对齐到各段语音：标点对应停顿，用动态规划选最合理的一种对法；
//   3. d = 语音结束 + 0.12 秒（与 tts.py 的 edge 路径一致），不超过文件时长；
//   4. 仍然超过 check.max_cue_seconds 的句子，把句内停顿收紧到刚好低于上限（不动原文、不重新合成）；
//   5. 写回 audio/<语言>/cache.json 的 d 与 words。之后运行 node kit/tools/tts.js <视频> 重排时间线。
// 原始音频留在 audio/<语言>/raw/，可以重复运行：cues/ 里不是本脚本写出的文件视为新合成的，重新处理。
// 用法：node tools/fit_voice.js <视频目录> [--lang zh] [--dry] [--max 6] [--floor 0.28] [--all] [--show 句号,句号]
//   --dry   只量不改：不写音频、不写缓存
//   --all   逐句打印对齐结果（缺省只打印有停顿、时长变化大或被收紧的句子）
//   --show  打印这些句子的词、各段语音与分组依据后退出（不写任何文件）
const path = require('path'), fs = require('fs'), cp = require('child_process'), crypto = require('crypto');
const { needVideo, PROJECT, LANGS, FFMPEG, dirs, mkdirp, arg, flag } = require(path.resolve(__dirname, '../../../../kit/tools/lib.js'));

const VIDEO = needVideo(), P = PROJECT(), FF = FFMPEG();
const SHOW = (arg('show', '') || '').split(',').filter(Boolean);
const DRY = flag('dry') || SHOW.length > 0, ALL = flag('all');
const MAXCUE = +arg('max', P.check.max_cue_seconds == null ? 6 : P.check.max_cue_seconds);
const TARGET = MAXCUE - 0.15;       // 收紧后的目标：比上限低 0.15 秒
const FLOOR = +arg('floor', 0.28);  // 句内停顿收紧后的下限（秒）
const MIN_SIL = 0.12;               // 认定为停顿的最短静音
const MIN_BURST = 0.03;             // 短于它的响声当作静音（停顿里的气口、咔哒声）
const MIN_SEG = 0.08;               // 短于它的语音段并入前一段（爆破音、句末的气口）
const TAIL = 0.12;                  // 与 tts.py 一致：语音结束后留 0.12 秒
const LAMBDA = 0.2, MU = 0.35;      // 动态规划的代价：停顿落在非标点处 / 标点处没有停顿
const RATE_HI = 10, RATE_LO = 2;     // 语速（音节/秒）超出这个范围就标出来复核
const SR = 32000, WIN = 160;        // 5 毫秒一窗
const FADE = 0.008;                 // 剪停顿处的淡出淡入

const sha1 = (f) => crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex');
const r3 = (x) => Math.round(x * 1000) / 1000;

function decode(file) {
  const buf = cp.execFileSync(FF, ['-v', 'error', '-i', file, '-f', 's16le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 28 });
  const n = Math.floor(buf.length / 2);
  return new Int16Array(buf.buffer.slice(buf.byteOffset, buf.byteOffset + n * 2));
}
function encode(pcm, file) {
  const r = cp.spawnSync(FF, ['-v', 'error', '-y', '-f', 's16le', '-ar', String(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', file], { input: Buffer.from(pcm.buffer, pcm.byteOffset, pcm.length * 2), maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error('ffmpeg 编码失败：' + r.stderr.toString().slice(-300));
}

// 量语音起止与各段语音（段与段之间是停顿）
function measure(pcm) {
  const n = Math.floor(pcm.length / WIN), rms = new Float64Array(n);
  let peak = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < WIN; j++) { const v = pcm[i * WIN + j]; s += v * v; } rms[i] = Math.sqrt(s / WIN); if (rms[i] > peak) peak = rms[i]; }
  const thr = Math.max(peak * 0.02, 60), loud = new Uint8Array(n);
  for (let i = 0; i < n; i++) loud[i] = rms[i] > thr ? 1 : 0;
  for (let i = 0; i < n;) {                       // 太短的响声不算语音
    if (!loud[i]) { i++; continue; }
    let j = i; while (j < n && loud[j]) j++;
    if ((j - i) * WIN / SR < MIN_BURST) for (let k = i; k < j; k++) loud[k] = 0;
    i = j;
  }
  let first = -1, last = -1;
  for (let i = 0; i < n; i++) if (loud[i]) { if (first < 0) first = i; last = i; }
  if (first < 0) return { dur: pcm.length / SR, sp0: 0, sp1: 0, segs: [] };
  const segs = []; let s = first;
  for (let i = first; i <= last; i++) {
    if (loud[i]) continue;
    let j = i; while (j <= last && !loud[j]) j++;
    if ((j - i) * WIN / SR >= MIN_SIL) { segs.push([s * WIN / SR, i * WIN / SR]); s = j; }
    i = j - 1;
  }
  segs.push([s * WIN / SR, (last + 1) * WIN / SR]);
  for (let j = 0; j < segs.length; j++) {          // 过短的段不是独立的语音
    if (segs[j][1] - segs[j][0] >= MIN_SEG) continue;
    if (j > 0) { segs[j - 1][1] = segs[j][1]; segs.splice(j, 1); j--; }
    else if (segs.length > 1) { segs[1][0] = segs[0][0]; segs.shift(); }
  }
  return { dur: pcm.length / SR, sp0: segs[0][0], sp1: segs[segs.length - 1][1], segs };
}

// 词的权重，大致相当于汉字的音节数：汉字 1；英文按整词算——单音节词读得慢，算 1.8，双音节 2.2，更长的 1.3×音节数；
// 数字按中文读法。MiniMax 把英文词拆成几段返回（如 Mini|Scri|pt），只有开头那一段带权重，其余为 0。
const CJK = /[\u3400-\u9fff\uf900-\ufaff]/g;
const PUNCT = /^[\s，。、：；！？,.:;!?…—–\-"'“”‘’（）()《》【】·]+$/;
const numSyll = (s) => {
  const [int, frac] = s.split('.'), v = +int;
  let n;
  if (int.length === 1) n = 1;
  else if (int.length === 2) n = v < 20 ? (v === 10 ? 1 : 2) : (v % 10 === 0 ? 2 : 3);
  else if (int.length === 3) { const t = v % 100; n = 2 + (t === 0 ? 0 : t < 10 ? 2 : 2 + (v % 10 ? 1 : 0)); }
  else n = int.length;                           // 四位以上按逐位读（年份）
  return n + (frac ? 1 + frac.length : 0);
};
const engSyll = (w) => { const g = w.toLowerCase().match(/[aeiouy]+/g) || []; let n = g.length; if (n > 1 && /e$/.test(w) && g[g.length - 1] === 'e') n--; return Math.max(1, n); };
const latinWeight = (w) => { const n = engSyll(w.replace(/#/g, '')); return n <= 1 ? 1.8 : n === 2 ? 2.2 : 1.3 * n; };
function tokensOf(text, words) {
  const out = []; let cur = 0;
  for (const [, e, t] of words) {
    let p = text.indexOf(t, cur); if (p < 0) p = cur;
    cur = p + t.length;
    const punct = PUNCT.test(t);
    let syl = 0;
    if (!punct) {
      syl = (t.match(CJK) || []).length;
      if (/^[A-Za-z]+#*$/.test(t)) {                 // 英文：找它在合成文本里所属的整个词
        let a = p, b = p + t.length;
        while (a > 0 && /[A-Za-z#]/.test(text[a - 1])) a--;
        while (b < text.length && /[A-Za-z#]/.test(text[b])) b++;
        if (p === a) syl += latinWeight(text.slice(a, b));
      } else {
        for (const m of t.replace(CJK, ' ').matchAll(/[A-Za-z]+#*|\d+(?:\.\d+)?/g)) syl += /^\d/.test(m[0]) ? numSyll(m[0]) : latinWeight(m[0]);
      }
    }
    out.push({ text: t, punct, syl, e });
  }
  return out;
}

// 人工核对过的分组：合成文本里没有标点、TTS 却停顿了的地方，自动对齐只看语速均匀度，会切在词中间
// （例如「文|档」「划|分」）。这些句子按下面写的分组，'|' 分开各段语音对应的词；其余句子走动态规划。
// 写法：键是句号，值是合成文本去掉空格后用 '|' 分组；段数必须等于实际量到的段数，工具会校验。
// 自动对齐给出「非标点处停顿」「标点处没停顿」标记的句子，都要在这里核对一遍。
const GROUPS = {
  // a1、b2：第一段语音是完整的「Mini Script」（包络里先响亮的是 Mini，再是 /s/，然后是 Script 的词干），停顿在 Script 之后
  a1: 'MiniScript|是JoeStrout|设计的脚本语言。',
  b2: 'MiniScript|用关键字：|if|开始，|endif|结束。',
  // 列举：每项一段
  a9: '关键字|21个，|控制结构|只有三种：|if、|while、|for。',
  a10: '数据类型主要也是四种：|数字、|字符串、|列表|和映射。',
  b3: 'while、|for、|function|也一样。',
  d12: '二点零的说明文档|把这条写成|设计原则：',
  e8: '减号、|括号|这些符号，各自是一个记号。',
  f6: 'or最低，|往上依次是|and、|not、|比较、|加减、|乘除。',
  f7: '点号、|下标|和调用，|比乘除还高。',
  g1: '第三步|把树编成指令。|第四步，|执行这些指令。',
  g16: '再把print、|double|和21|各放进一个寄存器。',
  // 话题在前、说明在后：停顿落在话题与说明之间
  b1: '多数语言用大括号或者缩进来|划分代码块。',
  b12: '一个函数嵌在别的表达式里，|仍然要写|括号。',
  e15: '它还认得出|从排版软件里|粘贴过来的符号，',
  f14: '仓库里|有一份语法文件，|试着用规则写出全部语法，',
  g8: '前两条指令，|把print函数和字符串|各放进一个格子。',
  g18: '调试模式下，|虚拟机每一步|都打出前三个寄存器的值。',
  g19: '21进了r1，|乘2以后|r0是42。',
  h11: '解析器、|代码生成器|这些部分只写一遍，',
  h12: 'Csharp版和C加加版|不会各走各的。',
  h14: 'Csharp版|平均快3倍左右。',
  // 冒号处没有停顿：整句一段
  h13: '作者拿二点零和一点六点二比过：C加加版平均快25倍左右，',
};
function fromManual(text, toks, M, id) {
  const groups = []; let x = 0;
  for (const piece of text.split('|').map((s) => s.replace(/\s+/g, ''))) {
    let acc = ''; const k = x;
    while (x < toks.length && acc.length < piece.length) acc += toks[x++].text;
    if (acc !== piece) throw new Error(id + '：人工分组与词表对不上：「' + piece + '」对到「' + acc + '」');
    groups.push([k, x]);
  }
  if (x !== toks.length) throw new Error(id + '：人工分组没有覆盖全部的词');
  if (groups.length !== M) throw new Error(id + '：人工分组是 ' + groups.length + ' 段，实际量到 ' + M + ' 段');
  return groups;
}

// 动态规划：把词的序列切成与语音段数相同的若干组，每组占一段语音。
// 代价 = 各段「实际时长 / 按音节数预期的时长」的对数平方 + 停顿落在非标点处的代价 + 标点处没有停顿的代价。
function align(toks, segs) {
  const N = toks.length, M = segs.length, INF = 1e9;
  const pre = [0]; for (const t of toks) pre.push(pre[pre.length - 1] + t.syl);
  const rate = segs.reduce((a, s) => a + s[1] - s[0], 0) / (pre[N] || 1);     // 每音节秒数
  const gcost = (k, i, j) => { const w = pre[i] - pre[k]; if (w <= 0) return INF; return Math.log((segs[j][1] - segs[j][0]) / (w * rate)) ** 2; };
  const pin = (k, i) => { let c = 0; for (let x = k; x < i - 1; x++) if (toks[x].punct) c += MU; return c; };
  const pb = (i) => (i < N && !toks[i - 1].punct ? LAMBDA : 0);
  const f = Array.from({ length: M + 1 }, () => new Float64Array(N + 1).fill(INF));
  const bk = Array.from({ length: M + 1 }, () => new Int32Array(N + 1).fill(-1));
  f[0][0] = 0;
  for (let j = 1; j <= M; j++) for (let i = j; i <= N; i++) {
    let best = INF, at = -1;
    for (let k = j - 1; k < i; k++) {
      if (f[j - 1][k] >= INF) continue;
      const c = f[j - 1][k] + gcost(k, i, j - 1) + pin(k, i) + pb(i);
      if (c < best) { best = c; at = k; }
    }
    f[j][i] = best; bk[j][i] = at;
  }
  const groups = []; let i = N;
  for (let j = M; j >= 1; j--) { const k = bk[j][i]; groups.unshift([k, i]); i = k; }
  return { groups, cost: f[M][N] };
}

// 词时刻：每段语音内按音节数分配；段末的标点占它后面的停顿
function place(toks, groups, segs) {
  const out = [];
  for (let j = 0; j < groups.length; j++) {
    const [k, i] = groups[j], [s0, s1] = segs[j];
    let W = 0; for (let x = k; x < i; x++) W += toks[x].syl;
    W = W || 1;
    let acc = 0;
    for (let x = k; x < i; x++) {
      const t = toks[x];
      if (t.syl > 0) { const a = s0 + (s1 - s0) * acc / W; acc += t.syl; out.push([a, s0 + (s1 - s0) * acc / W - a, t.text]); }
      else if (x === i - 1 && j + 1 < segs.length) out.push([s1, segs[j + 1][0] - s1, t.text]);
      else out.push([out.length ? out[out.length - 1][0] + out[out.length - 1][1] : s0, 0, t.text]);
    }
  }
  return out.map(([a, b, t]) => [r3(a), r3(Math.max(0, b)), t]);
}

// 把句内停顿收紧到不超过 cap 秒：剪掉停顿的中间，两头各留 cap/2，剪口做 8 毫秒淡出淡入
function cutPauses(pcm, m, cap) {
  const out = new Int16Array(pcm.length), F = Math.round(FADE * SR), cuts = [];
  let w = 0, pos = 0;
  for (let j = 0; j + 1 < m.segs.length; j++) {
    const a = m.segs[j][1], b = m.segs[j + 1][0];
    if (b - a <= cap + 1e-9) { cuts.push(0); continue; }
    const ia = Math.round((a + cap / 2) * SR), ib = Math.round((b - cap / 2) * SR), n1 = ia - pos;
    out.set(pcm.subarray(pos, ia), w);
    for (let k = 0; k < F; k++) out[w + n1 - 1 - k] = Math.round(out[w + n1 - 1 - k] * (k / F));
    w += n1;
    out.set(pcm.subarray(ib), w);
    for (let k = 0; k < F; k++) out[w + k] = Math.round(out[w + k] * (k / F));
    w += pcm.length - ib;
    cuts.push((ib - ia) / SR); pos = pcm.length;
  }
  if (pos < pcm.length) { out.set(pcm.subarray(pos), w); w += pcm.length - pos; }
  const shifts = [0]; for (const c of cuts) shifts.push(shifts[shifts.length - 1] + c);
  return { pcm: out.subarray(0, w), shifts, removed: shifts[shifts.length - 1] };
}

for (const lang of LANGS(true)) {
  const d = dirs(lang), rawDir = path.join(d.audio, 'raw');
  const cachePath = path.join(d.audio, 'cache.json'), fitPath = path.join(d.audio, 'fit.json');
  const cache = JSON.parse(fs.readFileSync(cachePath, 'utf8'));
  const fit = fs.existsSync(fitPath) ? JSON.parse(fs.readFileSync(fitPath, 'utf8')) : {};
  let sumOld = 0, sumNew = 0, nTight = 0, nMulti = 0, nFlag = 0;
  const lines = [], flags = [];
  for (const id of Object.keys(cache)) {
    const c = cache[id], f = path.join(d.audio, 'cues', id + '.mp3'), rf = path.join(rawDir, id + '.mp3'), old = c.d;
    if (!fs.existsSync(f)) { console.warn(id + '：没有音频文件，跳过'); continue; }
    const cur = sha1(f), fresh = !fit[id] || fit[id].out !== cur;      // 不是本脚本写出的文件：新合成的
    if (fresh && !DRY) { mkdirp(rawDir); fs.copyFileSync(f, rf); }
    const pcm = decode(fresh ? f : rf), m = measure(pcm);
    const toks = tokensOf(c.text, c.words);
    const auto = align(toks, m.segs).groups, manual = !!GROUPS[id];
    const groups = manual ? fromManual(GROUPS[id], toks, m.segs.length, id) : auto;
    // 一组词对应一段语音：词、起止、音节数与语速
    const describe = (gs, sg) => gs.map(([k, i], j) => { let sy = 0, t = ''; for (let x = k; x < i; x++) { sy += toks[x].syl; t += toks[x].text; } return t + '[' + sg[j][0].toFixed(2) + '-' + sg[j][1].toFixed(2) + ' ' + sy.toFixed(1) + '音节' + (sy / (sg[j][1] - sg[j][0])).toFixed(1) + '/s]'; }).join(' ');
    let segs = m.segs, nd = Math.min(m.sp1 + TAIL, m.dur), tight = null;
    if (nd > MAXCUE) {
      const pauses = []; for (let j = 0; j + 1 < m.segs.length; j++) pauses.push(m.segs[j + 1][0] - m.segs[j][1]);
      let cap = FLOOR;
      for (let x = 1.0; x >= FLOOR - 1e-9; x -= 0.01) { const cut = pauses.reduce((a, p) => a + Math.max(0, p - x), 0); if (m.sp1 - cut + TAIL <= TARGET) { cap = r3(x); break; } }
      const t = cutPauses(pcm, m, cap), predicted = m.segs.map((s, j) => [s[0] - t.shifts[j], s[1] - t.shifts[j]]);
      if (!DRY) encode(t.pcm, f);
      const m2 = DRY ? { ...m, segs: predicted, sp1: predicted[predicted.length - 1][1] } : measure(decode(f));
      const bad = m2.segs.length !== m.segs.length || m2.segs.some((s, j) => Math.abs((s[1] - s[0]) - (predicted[j][1] - predicted[j][0])) > 0.03);
      segs = m2.segs; nd = Math.min(m2.sp1 + TAIL, m2.dur);
      tight = { cap, before: r3(Math.min(m.sp1 + TAIL, m.dur)), after: r3(nd), ok: !bad && nd <= MAXCUE };
      nTight++;
    }
    if (SHOW.includes(id)) {
      console.log('== ' + id + '  d ' + old.toFixed(2) + ' → ' + nd.toFixed(2) + (tight ? '（收紧：停顿上限 ' + tight.cap + ' 秒）' : '') + '  合成文本：' + c.text);
      console.log('   词：' + toks.map((t, x) => x + t.text + '(' + t.syl.toFixed(1) + ')').join(' '));
      console.log('   段：' + m.segs.map((s, j) => j + '[' + s[0].toFixed(2) + '–' + s[1].toFixed(2) + ' ' + (s[1] - s[0]).toFixed(2) + 's]').join(' '));
      console.log('   自动：' + describe(auto, m.segs));
      if (manual) console.log('   人工：' + describe(groups, m.segs));
      continue;
    }
    const words = place(toks, groups, segs);
    // 对齐情况：语速异常的段；自动对齐时，停顿落在非标点处、标点处没有停顿的地方
    const notes = [];
    let flagged = false;
    for (let j = 0; j < groups.length; j++) {
      const [k, i] = groups[j], dur = segs[j][1] - segs[j][0];
      let sy = 0; for (let x = k; x < i; x++) sy += toks[x].syl;
      const rate = sy / dur;
      if (dur >= 0.15 && (rate > RATE_HI || rate < RATE_LO)) { notes.push('第 ' + (j + 1) + ' 段语速 ' + rate.toFixed(1) + ' 音节/秒'); flagged = true; }
      if (manual) continue;
      if (j + 1 < groups.length && !toks[i - 1].punct) { notes.push('「' + toks[i - 1].text + '」后停顿（非标点）'); flagged = true; }
      for (let x = k; x < i - 1; x++) if (toks[x].punct) { notes.push('「' + toks[x].text + '」处没停顿'); flagged = true; }
    }
    if (segs.length > 1) nMulti++;
    if (flagged) { nFlag++; flags.push(id); }
    sumOld += old; sumNew += nd;
    cache[id].d = r3(nd); cache[id].words = words;
    if (!DRY) fit[id] = { raw: sha1(fresh ? f : rf), out: sha1(f), cap: tight ? tight.cap : null };
    if (ALL || segs.length > 1 || Math.abs(nd - old) >= 0.3 || tight) {
      lines.push(id.padEnd(4) + ' d ' + old.toFixed(2) + '→' + nd.toFixed(2) + '  语音 ' + m.sp0.toFixed(2) + '–' + m.sp1.toFixed(2) + '  ' + segs.length + ' 段' + (tight ? '  收紧：停顿上限 ' + tight.cap + 's，' + tight.before + '→' + tight.after + (tight.ok ? '' : '（仍超上限或复核不一致）') : ''));
      if (segs.length > 1) lines.push('     ' + describe(groups, segs) + (manual ? '  [人工分组]' : '') + (notes.length ? '\n     标记：' + notes.join('；') : ''));
    }
  }
  if (!DRY) { fs.writeFileSync(cachePath, JSON.stringify(cache)); fs.writeFileSync(fitPath, JSON.stringify(fit, null, 1) + '\n'); }
  console.log('■ ' + lang + '  ' + Object.keys(cache).length + ' 句  d 合计 ' + sumOld.toFixed(1) + ' → ' + sumNew.toFixed(1) + ' 秒  有句内停顿 ' + nMulti + ' 句  收紧 ' + nTight + ' 句  带标记 ' + nFlag + ' 句' + (DRY ? '（只量不改）' : ''));
  for (const l of lines) console.log(l);
  if (flags.length) console.log('  带标记的句子：' + flags.join(' '));
}
