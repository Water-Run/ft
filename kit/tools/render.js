// 并行出帧：N 个无头 Chrome 各渲染一段时间线，逐帧截图经管道送入 ffmpeg，最后无损拼接成 out/<语言>/video.mp4（无声）。
// 用法：node kit/tools/render.js <视频> [--lang zh] [--fps 60] [--scale 1] [--workers N] [--from 0] [--to 总长] [--out 文件] [--crf 15]
//       --mb 4        运动模糊：每帧渲染 N 个子帧再平均（耗时 ×N）；--shutter 0.5 快门开角占一帧的比例
//       --gpu 1       显式启用 GPU / WebGL；0 保留浏览器默认策略，并不强制软件渲染。先用 glprobe.js 探测，再与默认模式比一小段。
//       --encoder auto|libx264|h264_nvenc  编码后端，缺省 libx264；auto 实测 NVENC，不可用时回退 CPU；--cq 19 是 NVENC 质量，不能与 CRF 等同
//       --scale 2     出 3840×2160（4K）；交付分辨率写在 project.json 的 render.scale，check.js --final 按它核对
//       --threads 4   每个编码进程的线程数（不限时每个进程按 CPU 核数开线程，1080p 下各占约 1.6 GB，九路就是 14 GB）
// 省略 --lang 时依次渲染全部语言。缺省值取 project.json 的 render 段（fps、mb、shutter、crf、cq、encoder、workers、gpu、scale），命令行优先。workers 缺省为 CPU 线程数的三分之一（1–9），且不超过可用内存 ÷ 3 GB（至少一路）；NVENC 自动并发至多两路。
// 完整性：每张截图入管道前先验 PNG 的头、尺寸与结尾；每一段编码完数一遍帧数，不符就单独重渲那一段；
//         拼接后再数一遍总帧数。任何一步对不上都以非零退出码结束，不会交出一部悄悄少了帧的片子。日志末行应有 verified frames=<总帧数>。
// 像素格式：截图通常是 RGB，但个别帧会因为合成层边缘的几个透明像素变成 RGBA。图像流的格式中途一变，ffmpeg 就重建滤镜图：
//         若用 setpts=N/… 给帧编号，N 随之归零，其后的帧被当成「迟到」整段丢掉——日志里没有任何报错，成片却短了一截。
//         所以 RGBA 帧在入管道前改写成 RGB（pngfix.js），时间戳由输入时间戳平移得到，不依赖会归零的计数。
const os = require('os');
const { spawn, spawnSync } = require('child_process');
const { needVideo, PROJECT, LANGS, FFMPEG, FFPROBE, arg, dirs, mkdirp, rel, startServer, openPage, sourceState, path, fs, canvasSize, pageCanvas } = require('./lib');
const pngfix = require('./pngfix');
const records = require('./artifact-record');
needVideo();
require('./project-files').acquireLock(needVideo());
require('./script-review').assertApproved(needVideo(), PROJECT(), LANGS(true));
const R = PROJECT().render, opt = (k, d) => arg(k, R[k] != null ? R[k] : d);
const FPS = +opt('fps', 60), SCALE = +opt('scale', 1), CRF = String(opt('crf', 15));
// 缺省并发：CPU 线程数的三分之一（1–9），再按可用内存收紧——每路一个 Chrome 与一个编码器，长片约占 3 GB；默认并发曾把 40 GB 的机器用尽
const WORKERS = +opt('workers', Math.max(1, Math.min(9, Math.floor(os.cpus().length / 3), Math.floor(os.freemem() / 3e9))));
const MB = Math.max(1, +opt('mb', 1)), SHUTTER = +opt('shutter', 0.5), GPU = !!+opt('gpu', 0), THREADS = String(+arg('threads', 4));
const CV = canvasSize(PROJECT());                       // 画布：project.json 的 render.size，缺省 1920×1080
const PW = Math.round(CV.w * SCALE), PH = Math.round(CV.h * SCALE);
const ENCODER = String(opt('encoder', 'libx264')), CQ = +opt('cq', 19);
let encoding;
function validateOptions() {
  for (const [key, value] of Object.entries({ fps: FPS, workers: WORKERS, mb: MB, threads: +THREADS })) {
    if (!Number.isSafeInteger(value) || value < 1) throw new Error(key + ' 必须是正整数');
  }
  if (!Number.isFinite(SCALE) || SCALE <= 0 || PW < 2 || PH < 2 || PW % 2 || PH % 2) throw new Error('scale 必须产生正的偶数宽高');
  if (!Number.isFinite(SHUTTER) || SHUTTER < 0 || SHUTTER > 1) throw new Error('shutter 必须在 0–1 之间');
  for (const [key, value] of Object.entries({ crf: +CRF, cq: CQ })) if (!Number.isFinite(value) || value < 0 || value > 51) throw new Error(key + ' 必须在 0–51 之间');
}
// 缩放出图（低清预演、4K）时显式给出裁剪区与比例：新版 Chrome 的直接截图不理会小于 1 的设备像素比，出来仍是画布原尺寸
const SHOT = SCALE !== 1 ? { clip: { x: 0, y: 0, width: CV.w, height: CV.h, scale: SCALE } } : {};
const IEND = Buffer.from([0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);
const pngOk = (b) => b.length > 64 && b.readUInt32BE(0) === 0x89504e47 && b.readUInt32BE(4) === 0x0d0a1a0a
  && b.readUInt32BE(16) === PW && b.readUInt32BE(20) === PH && b[24] === 8 && (b[25] === 2 || b[25] === 6) && b[28] === 0 && b.subarray(b.length - 8).equals(IEND);
const countFrames = (file) => {
  const r = spawnSync(FFPROBE(), ['-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  return parseInt((r.stdout || '').trim(), 10) || 0;
};

async function worker(f0, f1, ctx, segPath, prog) {
  const { browser, page } = ctx;
  const cdp = await page.createCDPSession();
  // 子帧以 FPS×MB 的帧率送入，tmix 取 MB 帧平均后每 MB 帧留一帧
  const vf = (MB > 1 ? `tmix=frames=${MB},select='not(mod(n+1,${MB}))',setpts=PTS-${MB - 1}/(${FPS * MB}*TB),` : '') + 'scale=in_range=full:out_range=tv:out_color_matrix=bt709';
  const ff = spawn(FFMPEG(), ['-y', '-loglevel', 'error', '-threads', '2', '-f', 'image2pipe', '-framerate', String(FPS * MB), '-c:v', 'png', '-i', '-',
    '-vf', vf, ...encoding.args, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-g', String(FPS * 2), '-r', String(FPS), segPath], { stdio: ['pipe', 'inherit', 'inherit'] });
  let pipeErr = null; ff.stdin.on('error', (e) => { pipeErr = e; });
  let processError = null;
  ff.on('error', (e) => { processError = e; });
  const done = new Promise((r) => ff.on('close', r));
  let code;
  let bad = 0, rgba = 0;
  try {
    for (let f = f0; f < f1; f++) {
      for (let s = 0; s < MB; s++) {
        // tmix 输出的第 k 帧是「到当前为止的 MB 帧」的平均，所以子帧排在本帧时刻之前的快门区间内
        const t = (f - (MB > 1 ? SHUTTER * (1 - (s + 1) / MB) : 0)) / FPS;
        let buf = null;
        for (let k = 0; k < 6; k++) {
          await page.evaluate((x) => window.seek(Math.max(0, x)), t);
          const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, ...SHOT });
          const b = Buffer.from(data || '', 'base64');
          if (pngOk(b)) { buf = b; break; }
          bad++; await new Promise((r) => setTimeout(r, 200 * (k + 1)));
        }
        if (!buf) throw new Error(`t=${t.toFixed(3)} 的截图重试后仍不是合法的 ${PW}x${PH} PNG`);
        if (buf[25] === 6) { buf = pngfix.rgbaToRgb(buf).png; rgba++; }
        if (processError || pipeErr || ff.stdin.destroyed || ff.stdin.writableEnded || ff.exitCode !== null || ff.signalCode !== null) {
          throw processError || pipeErr || new Error('编码器在帧写完之前退出或关闭了输入管道');
        }
        if (!ff.stdin.write(buf)) await new Promise((resolve, reject) => {
          const clean = () => { ff.stdin.off('drain', drained); ff.stdin.off('error', failed); ff.stdin.off('close', closed); };
          const drained = () => { clean(); resolve(); };
          const failed = (e) => { clean(); reject(e); };
          const closed = () => failed(new Error('编码管道提前关闭'));
          ff.stdin.once('drain', drained); ff.stdin.once('error', failed); ff.stdin.once('close', closed);
        });
      }
      prog.n++;
    }
  } finally {
    ff.stdin.end();
    code = await done;
    await browser.close().catch(() => {});
  }
  if (processError || pipeErr || code !== 0) throw processError || pipeErr || new Error('编码失败，退出码 ' + code);
  if (bad) console.log(`  ${path.basename(segPath)}: ${bad} 张不合法的截图已重试`);
  if (rgba) console.log(`  ${path.basename(segPath)}: ${rgba} 张 RGBA 截图已改写为 RGB`);
}

async function render(lang) {
  const sources = sourceState();
  const OUT = path.resolve(arg('out', path.join(dirs(lang).out, 'video.mp4')));
  const { server, base } = await startServer();
  const open = () => openPage(base, { lang, scale: SCALE, gpu: GPU });
  const first = await open();
  const actual = await pageCanvas(first.page);
  if (actual.w !== CV.w || actual.h !== CV.h) { await first.browser.close(); server.close(); throw new Error(`页面画布是 ${actual.w}×${actual.h}，与 project.json 的 render.size（${CV.w}×${CV.h}）不一致：改 src/css/base.css 与 style.css 里的画布尺寸，或改 render.size`); }
  const total = await first.page.evaluate(() => window.TOTAL);
  const from = +arg('from', 0), to = +arg('to', total);
  const F0 = Math.round(from * FPS), F1 = Math.round(to * FPS), N = F1 - F0;
  if (![from, to, total].every(Number.isFinite) || from < 0 || to > total + 1e-6 || N <= 0) {
    await first.browser.close(); server.close(); throw new Error('渲染范围须在时间线内，且至少包含一帧');
  }
  // 硬件会话数与显存有上限；未明确指定 workers 时先从两路开始。
  const cap = encoding.name === 'h264_nvenc' && arg('workers', R.workers) == null ? Math.min(WORKERS, 2) : WORKERS;
  const W = Math.min(cap, Math.max(1, Math.floor(N / 30)));
  mkdirp(path.dirname(OUT));
  const segDir = OUT + '.segs'; fs.rmSync(segDir, { recursive: true, force: true }); mkdirp(segDir);
  const ctxs = [first];
  for (let i = 1; i < W; i++) ctxs.push(await open());   // 串行打开
  console.log(`■ ${lang}  页面就绪 ${W} 个  fps=${FPS} mb=${MB} scale=${SCALE} threads=${THREADS} gpu=${GPU} encoder=${encoding.name}  ${from.toFixed(2)}–${to.toFixed(2)}s 共 ${N} 帧`);
  const prog = { n: 0 }, t0 = Date.now();
  const timer = setInterval(() => { const el = (Date.now() - t0) / 1000; console.log(`frames ${prog.n}/${N}  ${(prog.n / el).toFixed(1)} fps  eta ${((N - prog.n) / Math.max(1, prog.n / el)).toFixed(0)}s`); }, 15000);
  const plan = [];
  for (let i = 0; i < W; i++) plan.push({ a: F0 + Math.floor(N * i / W), b: F0 + Math.floor(N * (i + 1) / W), seg: path.join(segDir, `seg_${String(i).padStart(3, '0')}.mp4`), err: null });
  await Promise.all(plan.map((p, i) => worker(p.a, p.b, ctxs[i], p.seg, prog).catch((e) => { p.err = e; })));
  clearInterval(timer);
  // 逐段核对帧数；不符的段单独重渲（串行，各用一个新页面），最多两次
  let failed = false;
  for (const p of plan) {
    const want = p.b - p.a;
    for (let attempt = 0; ; attempt++) {
      const got = p.err ? -1 : countFrames(p.seg);
      if (got === want) break;
      console.log(`  ${path.basename(p.seg)}: ${p.err ? '出错: ' + p.err.message : `有 ${got} 帧，应为 ${want} 帧`}${attempt < 2 ? ' → 重渲这一段' : ''}`);
      if (attempt >= 2) { failed = true; break; }
      p.err = null;
      try { await worker(p.a, p.b, await open(), p.seg, { n: 0 }); } catch (e) { p.err = e; }
    }
  }
  if (failed) { console.error('渲染失败：有的段无法完整渲染；各段留在 ' + rel(segDir)); server.close(); process.exit(1); }
  const list = path.join(segDir, 'list.txt');
  fs.writeFileSync(list, plan.map((p) => `file '${p.seg.replace(/\\/g, '/')}'`).join('\n'));
  const r = spawnSync(FFMPEG(), ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', OUT], { stdio: 'inherit' });
  const outFrames = countFrames(OUT);
  console.log(`done ${N} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${rel(OUT)} (exit ${r.status}) total=${total.toFixed(2)}s  verified frames=${outFrames}`);
  if (r.status !== 0 || outFrames !== N) { console.error(`渲染失败：成片有 ${outFrames} 帧，应为 ${N} 帧；各段留在 ${rel(segDir)}`); server.close(); process.exit(1); }
  fs.rmSync(segDir, { recursive: true, force: true });
  // 整片、不缩小、默认位置的渲染：记下这一版画面的规格与对应的源码状态，交付前据此判断成片是否过期、分辨率是否符合 render.scale
  if (records.sourceChanges(sources, sourceState(), lang).length) { server.close(); throw new Error('渲染期间源码发生变化，不能把完成后的源码记成这一版画面的依据；重新渲染'); }
  const report = { schema: 1, lang, frames: N, fps: FPS, mb: MB, scale: SCALE, width: PW, height: PH, gpu: GPU, encoder: encoding.name, crf: +CRF, cq: CQ, workers: W, from: F0 / FPS, to: F1 / FPS, seconds: (Date.now() - t0) / 1000, total, rendered: new Date().toISOString(), sources, output: await records.fingerprint(OUT) };
  if (F0 === 0 && Math.abs(to - total) < 1e-6 && SCALE >= 1 && arg('out', null) == null) fs.writeFileSync(path.join(dirs(lang).out, 'video.json'), JSON.stringify(report, null, 1));
  else fs.writeFileSync(OUT + '.json', JSON.stringify(report, null, 1));
  server.close();
}
(async () => {
  validateOptions();
  encoding = require('./encoder').selectEncoder(FFMPEG(), ENCODER, { crf: CRF, cq: CQ, threads: THREADS, width: PW, height: PH, fps: FPS });
  for (const a of encoding.attempts) if (!a.ok) console.log(`${a.encoder} 探测失败，回退 CPU：${a.reason}`);
  const langs = LANGS(true);
  if (arg('out', null) != null && langs.length > 1) { console.error('带 --out 时一次只能渲染一种语言：加上 --lang <语言>'); process.exit(2); }
  for (const lang of langs) await render(lang);
})().catch((e) => { console.error(e); process.exit(1); });
