// 分批配音（只为本片使用）：MiniMax 的每分钟请求数有限（2026-12-06 实测约 20 次/分）。
// kit/tools/tts.js 以并发合成，限流时重试 7 次后整体退出；而 kit/tools/tts.py 的缓存只在全部完成后落盘，一次退出就前功尽弃。
// 本脚本把同一份待合成清单按批交给 kit/tools/tts.py（不改它）：每批的清单是「到目前为止的全部句子」，已合成的命中缓存；
// 批与批之间留足一分钟，缓存每批落盘一次。全部完成后照常运行 node kit/tools/tts.js 写时间线。
// 用法：node videos/source-code/lua-source/tools/tts_paced.js videos/source-code/lua-source [--batch 18] [--jobs 2] [--gap 62]
// 不占用制作锁：同一会话里还要用 look.js 等看画面的工具，它们只写 shots/，与 audio/、build/ 不冲突。
const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const lib = require(path.join(ROOT, 'kit', 'tools', 'lib.js'));
const { needVideo, PROJECT, LANGS, KIT, PY, VIDEO, arg, layout, ttsSpec, pyEnv } = lib;
const VIDEO_DIR = needVideo();
const batch = +arg('batch', 18), jobs = +arg('jobs', 2), gap = +arg('gap', 62);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  for (const lang of LANGS(true)) {
    const { SCRIPT, ttsText } = layout(lang);
    const all = [];
    for (const sc of SCRIPT) for (const c of sc.cues) { if (c[2] && c[2].pause != null) continue; all.push({ id: c[0], tts: ttsText(c) }); }
    const spec = ttsSpec(lang, PROJECT());
    if (spec.fallback) { console.error(lang + '：' + spec.fallback); process.exit(1); }
    const build = path.join(VIDEO_DIR, 'build');
    fs.mkdirSync(build, { recursive: true });
    const file = path.join(build, 'cues.' + lang + '.json');
    const t0 = Date.now();
    console.log(lang + '：共 ' + all.length + ' 句，每批 ' + batch + ' 句，批间隔 ' + gap + ' 秒（MiniMax ' + spec.model + '，' + spec.voice + '，语速 ' + spec.speed + '）');
    for (let start = 0, k = 1; start < all.length; start += batch, k++) {
      const part = all.slice(0, Math.min(all.length, start + batch));
      let ok = false;
      for (let attempt = 1; attempt <= 6 && !ok; attempt++) {
        const b0 = Date.now();
        fs.writeFileSync(file, JSON.stringify(part, null, 1));
        const r = spawnSync(PY(), [path.join(KIT, 'tools', 'tts.py')], { cwd: VIDEO_DIR, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', maxBuffer: 1 << 26,
          env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1', ...pyEnv(lang, spec.env), LVS_TTS_JOBS: String(jobs) } });
        const tail = ((r.stdout || '') + (r.stderr || '')).trim().split(/\r?\n/).slice(-1)[0] || '';
        ok = r.status === 0;
        console.log('批 ' + k + '/' + Math.ceil(all.length / batch) + '  到 ' + part.length + '/' + all.length + '  ' + (ok ? '完成' : '失败（第 ' + attempt + ' 次）') + '  ' + ((Date.now() - b0) / 1000).toFixed(0) + 's  | ' + tail + '  | 总用时 ' + ((Date.now() - t0) / 60000).toFixed(1) + ' 分');
        if (!ok) await sleep(45000);
        else { const wait = gap * 1000 - (Date.now() - b0); if (wait > 0 && start + batch < all.length) await sleep(wait); }
      }
      if (!ok) { console.error('批 ' + k + ' 连续失败，停止；已完成的批次保留在缓存里，可重跑本脚本续做'); process.exit(1); }
    }
    console.log(lang + '：全部分批完成。接着运行 node kit/tools/tts.js ' + path.relative(ROOT, VIDEO_DIR) + ' 写时间线。');
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
