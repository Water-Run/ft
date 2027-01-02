// 审片页：把文案、配音候选、配乐小样与关键帧放到一处，供策划者一次选定。
// 用法：node videos/standalone/yaca-short/tools/audition.js
// 产物：out/audition/index.html（不入库），配音与配乐小样在 out/audition/voice、out/audition/music，关键帧在 out/audition/kf-*.png
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const REPO = path.resolve(__dirname, '..', '..', '..', '..');
const VIDEO = path.join(REPO, 'videos', 'standalone', 'yaca-short');
const OUT = path.join(VIDEO, 'out', 'audition');
const KIT = path.join(REPO, 'kit', 'tools');
process.chdir(VIDEO);                                   // kit/tools/lib.js 从当前目录往上找片目录
const { layout, PY } = require(path.join(KIT, 'lib.js'));

// 配音候选：避开前几部用过的音色（Radio_Host、Reliable_Executive、News_Anchor、Gentleman、
// Male_Announcer、Lyrical_Voice、Wise_Women、Sincere_Adult、Mature_Woman、male-qn-jingying、male-qn-badao 等）
// 配音候选：策划者 2027-01-02 定「配音用女声」，五个都取女声，避开前几部用过的音色
const VOICES = [
  { id: 'Chinese (Mandarin)_Crisp_Girl', name: '清脆女孩' },
  { id: 'female-chengshu', name: '成熟女声' },
  { id: 'Chinese (Mandarin)_Warm_Girl', name: '温暖女孩' },
  { id: 'female-shaonv-jingpin', name: '少女声 · 精品版' },
  { id: 'Chinese (Mandarin)_Soft_Girl', name: '温柔女孩' },
];
// 代表句：覆盖数字与单位、英文专名与项目名的读法
const LINES = ['o3', 'w5', 'f5'];
const DIRECTIONS = [
  { key: 1, name: '甲 深蓝立体', desc: 'yaca 自己的深蓝底；上方是真实标志墙，中间大字标题，下方标志与真实界面截图带透视浮起。' },
  { key: 2, name: '乙 白底图解', desc: '纸白底、黑字；体积按真实字节数等比例画两条，右侧老系统标志一排。' },
  { key: 3, name: '丙 实拍优先', desc: '2008 的真实任务栏与系统弹窗在上，yaca 真实界面在下，深蓝底。' },
];

const run1 = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26, ...opts });
  if (r.status !== 0 && !opts.allowFail) throw new Error((r.stdout || '') + (r.stderr || ''));
  return r;
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { L } = layout('zh');
  // 时间线给配乐预览用：段落与每句的位置
  fs.writeFileSync(path.join(OUT, 'timeline.json'), JSON.stringify({
    total: L.total,
    scenes: L.scenes.map((s) => ({ id: s.id, start: s.start, end: s.end })),
    cues: Object.fromEntries(Object.entries(L.cues).map(([id, c]) => [id, { scene: c.scene, start: c.start, d: c.d }])),
  }, null, 1));
  // 1 配音候选
  const payload = { voices: VOICES, texts: LINES.map((id) => ({ id, text: L.cues[id].tts })) };
  const payloadFile = path.join(OUT, 'voice-payload.json');
  fs.writeFileSync(payloadFile, JSON.stringify(payload, null, 1));
  console.log(run1(PY(), [path.join(VIDEO, 'tools', 'voice_demo.py'), payloadFile], { stdio: 'inherit' }).stdout || '');
  const voiceRows = JSON.parse(fs.readFileSync(path.join(OUT, 'voice', 'manifest.json'), 'utf8'));
  // 2 配乐小样
  run1(PY(), [path.join(VIDEO, 'tools', 'music_demo.py')], { stdio: 'inherit' });
  const musicRows = JSON.parse(fs.readFileSync(path.join(OUT, 'music', 'manifest.json'), 'utf8'));
  // 按这版文案编的整段配乐：四段话对应四段音乐
  run1(PY(), [path.join(VIDEO, 'tools', 'music_preview.py'), path.join(OUT, 'timeline.json')], { stdio: 'inherit' });
  // 3 关键帧
  for (const d of DIRECTIONS) {
    run1(process.execPath, [path.join(KIT, 'look.js'), VIDEO, '--url', '/design/keyframes.html?d=' + d.key, '--size', '1080x1920', '--brief'], { stdio: 'inherit' });
    const from = path.join(VIDEO, 'shots', 'page__design_keyframes_html_d_' + d.key + '.png');
    fs.copyFileSync(from, path.join(OUT, 'kf-' + d.key + '.png'));
  }
  // 4 页面
  const P = JSON.parse(fs.readFileSync(path.join(VIDEO, 'project.json'), 'utf8'));
  const est = L.total;
  const paras = L.scenes.map((sc) => {
    const lines = L.order.map((id) => L.cues[id]).filter((c) => c.scene === sc.id && c.cap);
    if (!lines.length) return '';
    return '<p class="seg"><span class="seg-id">' + sc.id + '</span>' + lines.map((c) => c.cap.replace(/\*/g, '<em>$&</em>').replace(/<em>\*([^*]+)\*<\/em>/g, '<em>$1</em>')).join('') + '</p>';
  }).join('\n');
  const voiceHtml = VOICES.map((v) => {
    const rows = voiceRows.filter((r) => r.voice === v.id && r.ok);
    if (!rows.length) return '<div class="card"><h3>' + v.name + '</h3><p class="bad">这个音色合成失败，换一个</p></div>';
    return '<div class="card"><h3>' + v.name + '<span class="vid">' + v.id + '</span></h3>' + rows.map((r) =>
      '<div class="line"><audio controls preload="metadata" src="' + r.file + '"></audio><span class="meta">' + r.id + ' · ' + r.seconds.toFixed(1) + 's · ' + r.cps + ' 字/秒</span><p class="quote">' + r.text + '</p></div>').join('') + '</div>';
  }).join('\n');
  const musicHtml = '<div class="card score"><h3>整段配乐（按这版文案编）<span class="vid">tools/music.py</span></h3>'
    + '<audio controls preload="none" src="music/score.wav"></audio>'
    + '<p class="quote">四段话对应四段音乐：开场是稀疏的短音（轻量脚本）→ 讲功能时逐个落音、越堆越厚（打包）→ 平板一段叠上复古方波与机械咔哒、风扇的低鸣和每两秒一次的巡检节拍（老旧系统与机房运维）→ 收尾回到轻量的动机并收束。</p></div>'
    + musicRows.map((m) => '<div class="card"><h3>' + m.name + '</h3><audio controls preload="none" src="' + m.file + '"></audio><p class="quote">' + m.desc + '</p></div>').join('\n');
  const kfHtml = DIRECTIONS.map((d) => '<figure><img src="kf-' + d.key + '.png" alt="' + d.name + '"><figcaption><b>' + d.name + '</b>：' + d.desc + '</figcaption></figure>').join('\n');
  const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>yaca 竖屏短版 · 审片</title>
<style>
  body { margin: 0; background: #14161c; color: #e9e7e2; font: 400 16px/1.7 "Noto Sans SC", "Microsoft YaHei", sans-serif; }
  .wrap { max-width: 1180px; margin: 0 auto; padding: 40px 28px 80px; }
  h1 { font-size: 30px; margin: 0 0 6px; }
  h2 { font-size: 21px; margin: 44px 0 14px; padding-bottom: 8px; border-bottom: 1px solid #2c3040; }
  .sub { color: #9aa0b0; margin: 0 0 8px; }
  .facts { color: #9aa0b0; font-size: 14px; }
  .card { background: #1c1f28; border: 1px solid #2c3040; border-radius: 10px; padding: 16px 18px; margin-bottom: 14px; }
  .card h3 { margin: 0 0 10px; font-size: 17px; }
  .vid { font: 400 12px/1 ui-monospace, monospace; color: #7f8798; margin-left: 10px; }
  .line { border-top: 1px solid #262a38; padding: 10px 0; }
  .line:first-of-type { border-top: 0; }
  .meta { color: #8b92a4; font-size: 13px; margin-left: 8px; }
  .quote { color: #cfd3dd; margin: 6px 0 0; font-size: 15px; }
  .bad { color: #d98b84; }
  p.seg { font-size: 17px; line-height: 1.9; margin: 0 0 14px; }
  .seg-id { display: inline-block; min-width: 54px; color: #6f7789; font: 400 12px/1 ui-monospace, monospace; }
  em { font-style: normal; color: #e8a33d; }
  figure { margin: 0 0 26px; }
  figure img { width: 320px; border: 1px solid #2c3040; display: block; }
  figcaption { color: #aeb4c2; font-size: 14px; margin-top: 8px; max-width: 700px; }
  .ask { background: #241f16; border: 1px solid #4a3c22; border-radius: 10px; padding: 14px 18px; }
  .ask li { margin: 6px 0; }
  ul { padding-left: 20px; }
</style></head>
<body><div class="wrap">
  <h1>yaca 竖屏短版 · 审片</h1>
  <p class="sub">《${P.titles.zh}》</p>
  <p class="facts">画布 1080×1920 · 只有中文 · 预估时长 ${Math.round(est)} 秒（按字数估算，配音后实测为准；目标 70–85 秒）· 当前阶段：文案待确认</p>

  <h2>一、文案（连贯全文，标黄的是术语）</h2>
  <div class="card">
    ${paras}
  </div>

  <h2>二、配音候选（同一组代表句，五个音色）</h2>
  ${voiceHtml}

  <h2>三、配乐小样（各 24 秒）</h2>
  ${musicHtml}

  <h2>四、视觉方向关键帧（1080×1920）</h2>
  ${kfHtml}

  <h2>五、要定的几件事</h2>
  <div class="ask"><ul>
    <li>文案：读一遍，要改哪句直接说句号。</li>
    <li>配音：五个都是女声，选一个（或说「用某某」）。</li>
    <li>配乐：三个方向各写了「轻量 / 老旧 Windows / Lua / 运维」里的两三样，选一个，或说「都不行」。</li>
    <li>视觉：选一个方向（甲 / 乙 / 丙），或指出来要改的地方。</li>
    <li>结尾的完整版链接：已按你说的写进最后一句。</li>
  </ul></div>
</div></body></html>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('审片页：' + path.relative(REPO, path.join(OUT, 'index.html')));
})().catch((e) => { console.error(e.message); process.exitCode = 1; });
