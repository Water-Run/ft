#!/usr/bin/env node
// 本地审片页：把文案全文、5 个配音候选、3 个配乐方向和三个视觉方向的关键帧放在一张页面上，交给策划者一次选定。
//   node tools/audition.js [视频目录]            全部重做：拍关键帧、合成配音候选与配乐小样、生成 out/audition/index.html，最后自查一遍
//   node tools/audition.js [视频目录] --quick   只重新生成页面（沿用 out/audition 里已有的图片和声音）
// 配音只是试听：每个候选用同一段代表句合成，全片配音要等文案确认（docs/process.md 第 1 节第 3 步）。
// 页面直接用浏览器打开，所以图片、声音都复制进 out/audition/，样式内嵌；out/ 不入库。
const path = require('path'), fs = require('fs'), os = require('os');
const { pathToFileURL } = require('url');
const K = require(path.resolve(__dirname, '..', '..', '..', '..', 'kit', 'tools', 'lib.js'));
const PAGE = require('./audition_page.js');

const VIDEO = K.needVideo();
const QUICK = K.flag('quick');
const OUT = path.join(VIDEO, 'out', 'audition');
const IMG = path.join(OUT, 'img'), REF = path.join(OUT, 'ref'), VOICE = path.join(OUT, 'voice'), MUSIC = path.join(OUT, 'music');
const STILLS = ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3'];

// ── 这一页的内容 ──────────────────────────────────────────────────────────────
const PASSAGE = ['o1', 'o2', 'o3', 'o5', 'o6', 'a9', 'e10', 'f6', 'f13', 'g19', 'i11'];   // 开场、专名、数字与关键字、长句、转折、寄存器、结尾句
const VOICES = [
  { id: 'Chinese (Mandarin)_Pure-hearted_Boy', slug: 'v1-pure-hearted-boy', name: '清澈邻家弟弟', note: '少年男声。平台描述：认真清澈的邻家少年弟弟声音，标准普通话。' },
  { id: 'Chinese (Mandarin)_Unrestrained_Young_Man', slug: 'v2-unrestrained-young-man', name: '不羁青年', note: '青年男声。平台描述：潇洒不羁的青年男性声音，标准普通话。' },
  { id: 'chunzhen_xuedi', slug: 'v3-chunzhen-xuedi', name: '纯真学弟', note: '青年男声。平台没有写描述。' },
  { id: 'danya_xuejie', slug: 'v4-danya-xuejie', name: '淡雅学姐', note: '青年女声。平台没有写描述。' },
  { id: 'female-shaonv-jingpin', slug: 'v5-shaonv', name: '少女音色-beta', note: '少女女声。平台没有写描述。' },
];
const MODEL = 'speech-2.8-hd', SPEED = 1.0;

// 策划者 2026-12-06 在审片页上选定（原话记在 README「简报」与 review/NOTES.md）。三项都没选定的时候把 DECIDED 设为 null，页面照常请策划者选
const DECIDED = {
  date: '2026-12-06', visual: 'A', voice: '2 不羁青年', voiceId: 'Chinese (Mandarin)_Unrestrained_Young_Man', music: '2 八位机', musicKey: 'chip',
  waiting: '还在等：「待定问题」1–5 与文案的确认。全片配音要等文案确认。',
};

const PENDING = [
  { n: 1, title: '对象版本', where: '第 07、08 章；a2–a3', cues: ['a2', 'a3'], scenes: ['vm', 'rewrite'],
    body: '稿子按 2.0.0（官方发布版）写。要讲 1.x 的话，语法设计的各章基本不用改，07、08 两章要换成三地址码的做法。' },
  { n: 2, title: '「最简单」怎么写', where: 'o6，以及片名', cues: ['o6'],
    body: '只找到一个出处：手册封面的 <code>the world\'s easiest computer language</code>，是作者的自我评价。稿子写成「手册封面上印着一句话」，不说成客观事实。片名要不要跟着调整。' },
  { n: 3, title: '片长', where: '全片',
    body: '估算约 11 分钟（上限 12 分钟），是否合适。' },
  { n: 4, title: '第 08 章的性能数字', where: 'h13–h14', cues: ['h13', 'h14'],
    body: '「作者拿 2.0 和 1.6.2 比过：C++ 版平均快 25 倍左右，C# 版平均快 3 倍左右」出自仓库的 <code>docs/NewInMS2.md</code>，本片没有复测。保留、删掉，还是要本片复测。' },
  { n: 5, title: '结尾的归纳', where: 'i6–i11', cues: ['i6', 'i7', 'i8', 'i9', 'i10', 'i11'],
    body: '「这些主意没有让解析程序的工作变少，只是把它挪到了写解析器的人那里」「取决于解析程序愿意替人分辨多少东西」是本片的归纳，不是引用；嫌重可以删。' },
];

const DIRS = [
  { key: 'A', name: '一段代码走到底',
    idea: '浅灰桌面上铺一张白纸，一整行代码从头走到尾：同一行字被切开、排成树、编成指令、放进寄存器，每一步都还认得它是刚才那一行。章节标题用手册封面的深青衬线字，下面一条官网的橙色细线。',
    pro: '和官网、手册一个气质，亮、干净；代码始终是主角，观众不用在两个世界之间切换；信息密的时候版面稳。',
    con: '画面偏静，动感全靠元素自己的移动与变化；要靠版面变化撑住 11 分钟，不然容易像幻灯片。',
    stills: [
      { kind: '标题帧', note: '手册封面的排法：白纸、深青衬线片名、橙色细线、青色副标题。右边是开场的那两行代码，橙色空格格就是全片的钩子；龙猫是官网标志。' },
      { kind: '信息最密的一帧', note: '第 07 章：<code>print "Hi"</code> 编成 7 条 32 位指令，下面是寄存器架（调试输出只打前三个寄存器）。桌面有 10° 的轻微透视，元素有一点厚度。' },
      { kind: '图解', note: '第 06 章：同一个 <code>f -5</code>，开关打开时是调用；放进 print 的参数里，开关关上，就成了减法。右边是实验的真实输出。' },
    ] },
  { key: 'B', name: '并排推演',
    idea: '同一个桌面，但把两种写法上下并排：上面一行、下面一行，只差的那一个空格用一条橙色虚线贯下来，结果各接一块终端板。比较本身就是讲解。',
    pro: '「只差一个空格、结果不同」这种因果一眼看清；第 03、06、08 章对比的内容多，这种排法最省力。',
    con: '它只擅长比较。讲单条流程（第 05、07 章）时要回到单列，全片会在两种排法之间来回切；竖向空间被两条泳道分掉，每条里能放的字更少。',
    stills: [
      { kind: '标题帧', note: '两行代码上下排开，只差的那个空格用橙色标出，一条橙色虚线把两处贯起来；片名写在两行之间靠右。' },
      { kind: '信息最密的一帧', note: '第 03 章：<code>print(2 + 1) * 2</code> 与 <code>print (2 + 1) * 2</code> 上下并排，括线指出参数从哪里到哪里，右边各接一块终端。' },
      { kind: '图解', note: '第 03 章：减号的四种写法排成一张表：空格 → 记号类型 → 真实输出。' },
    ] },
  { key: 'C', name: '终端里的解析机',
    idea: '整个世界就是官网终端的那块深绿屏。源代码从浅色桌面进来，被切成记号，经过四个往远处退的立体工位（词法分析、语法分析、代码生成、虚拟机），右上角一张小地图始终指出走到哪一步。',
    pro: '四个工位一路走过去，「解析程序是一条流水线」不用多说；深底绿字最有终端的味道，和讲解对象的身份贴得最紧；有纵深，镜头可以推。',
    con: '11 分钟全在深色里，字幕和长代码更容易累；深色画面在压缩和低亮度屏幕上细节损失更大；片子里大部分时间其实是浅色的代码和输出，深底是反过来的。',
    stills: [
      { kind: '标题帧', note: '深绿屏上一个打出来的 MiniScript，光标停在后面，副标题是绿色的大字；龙猫站在右下的一张白纸片上。' },
      { kind: '信息最密的一帧', note: '第 05 章：四个工位排成一排往远处退，贯穿的例子是 <code>print double(21)</code>：记号 → 树 → 指令 → 寄存器与输出 42。' },
      { kind: '图解', note: '第 05 章：一行代码在记号的边界被切开，每个记号牌带一个「前面有没有空格」的标记；减号有 <code>STRONG_NEGATE</code> 和 <code>MINUS</code> 两种记号。' },
    ] },
];

// 回复模板：三项选定之前全都列出来；选定之后只剩文案的待定问题与意见
const REPLY_LINES = ['文案待定 1（对象版本）：', '文案待定 2（「最简单」怎么写）：', '文案待定 3（片长）：', '文案待定 4（性能数字）：', '文案待定 5（结尾的归纳）：',
  '文案意见：句号 + 问题 + 建议，例如   a2：这个术语第一次出现，先解释再给数字', ''];
const REPLY = (DECIDED ? [] : ['视觉方向：A / B / C（也可以组合，写明哪几章用哪种）', '配音：1–5（可以写「X 的音色，语速调到 」）', '配乐：1 / 2 / 3']).concat(REPLY_LINES).join('\n');

// ── 工具函数 ──────────────────────────────────────────────────────────────────
const esc = PAGE.esc;
const code = (s) => '<code>' + esc(s) + '</code>';
// 字幕里的 *词* 是术语：页面上加粗
const capHtml = (cap) => esc(cap).replace(/\*([^*]+)\*/g, '<span class="term-w">$1</span>');
const readJSON = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } };
const stamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };

async function launch() {
  const puppeteer = require('puppeteer-core');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lvs-chrome-'));
  const browser = await puppeteer.launch({ executablePath: K.CHROME(), headless: true, userDataDir: profile,
    args: ['--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none', '--no-first-run', '--disk-cache-dir=' + path.join(profile, 'cache'), ...(K.WIN ? [] : ['--no-sandbox'])] });
  const watch = (page, problems) => {
    page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warn') problems.push(m.type() + ': ' + m.text()); });
    // 声音取完元数据后，浏览器会中止剩下的分段请求（net::ERR_ABORTED），不算失败；声音打不打得开由 verify 里的元数据检查负责
    page.on('requestfailed', (r) => { const e = r.failure(); if (!(r.resourceType() === 'media' && e && /ERR_ABORTED/.test(e.errorText))) problems.push('requestfailed: ' + r.url() + (e ? '（' + e.errorText + '）' : '')); });
    page.on('response', (r) => { if (r.status() >= 400) problems.push('http ' + r.status() + ': ' + r.url()); });
  };
  const close = async () => { await browser.close(); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {} };
  return { browser, watch, close };
}

// 拍九张关键帧（1920×1080）。版面检查另由 look.js 做，这里只出图
async function shoot() {
  const { server, base } = await K.startServer();
  const problems = [];
  const { browser, watch, close } = await launch();
  try {
    const page = await browser.newPage(); watch(page, problems);
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    for (const k of STILLS) {
      await page.goto(base + '/design/' + k + '.html', { waitUntil: 'load', timeout: 60000 });
      await page.waitForFunction(() => document.body.dataset.ready === '1', { timeout: 60000 });
      await page.screenshot({ path: path.join(IMG, k + '.png') });
    }
  } finally { await close(); server.close(); }
  return problems;
}

// 打开生成的页面自查：脚本报错、图片、声音、横向溢出、文字对比度；再分段截图供制作方自己看
async function verify(file, shotsDir) {
  const problems = [], report = {};
  const { browser, watch, close } = await launch();
  try {
    const page = await browser.newPage(); watch(page, problems);
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(file).href, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    report.fontMono = await page.evaluate(() => document.fonts.check('16px "Mono"'));
    report.images = await page.evaluate(() => [...document.images].map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })));
    report.audio = await Promise.race([
      page.evaluate(() => Promise.all([...document.querySelectorAll('audio')].map((a) => new Promise((res) => {
        const done = (ok) => res({ src: a.getAttribute('src'), ok: ok === true, seconds: isFinite(a.duration) ? +a.duration.toFixed(2) : null });
        if (a.readyState >= 1) done(true); else { a.addEventListener('loadedmetadata', () => done(true), { once: true }); a.addEventListener('error', () => done(false), { once: true }); a.load(); }
      })))),
      new Promise((r) => setTimeout(() => r([{ timeout: true }]), 60000)),
    ]);
    report.overflow = {};
    for (const w of [1440, 1100, 800]) {
      await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
      report.overflow[w] = await page.evaluate(() => {
        const vw = window.innerWidth, out = [];
        for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.width && r.right > vw + 1 && !el.closest('.tw')) out.push(el.tagName + '.' + String(el.className).replace(/\s+/g, '.') + ' ' + Math.round(r.right - vw) + 'px'); }
        return { over: document.documentElement.scrollWidth - vw, who: out.slice(0, 8) };
      });
    }
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    report.lowContrast = await page.evaluate(() => {
      const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const parse = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); return m ? m[1].split(/[, /]+/).filter(Boolean).map(Number) : null; };
      const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && (c.length < 4 || c[3] > 0)) return c.slice(0, 3); } return [255, 255, 255]; };
      const out = [];
      for (const el of document.querySelectorAll('body *')) {
        if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        if (el.closest('script, style, textarea')) continue;
        const cs = getComputedStyle(el), fg = parse(cs.color), bg = bgOf(el);
        const ratio = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05), px = parseFloat(cs.fontSize);
        const need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
        if (ratio < need) out.push({ tag: el.tagName + '.' + el.className, text: el.textContent.trim().slice(0, 24), ratio: +ratio.toFixed(2), px, color: cs.color, bg: 'rgb(' + bg.join(',') + ')' });
      }
      return out;
    });
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    report.height = total;
    fs.mkdirSync(shotsDir, { recursive: true });
    for (const f of fs.readdirSync(shotsDir)) fs.rmSync(path.join(shotsDir, f));
    const step = 2200;
    for (let y = 0, i = 1; y < total; y += step, i++) {
      await page.screenshot({ path: path.join(shotsDir, 'page-' + String(i).padStart(2, '0') + '.png'), clip: { x: 0, y, width: 1440, height: Math.min(step, total - y) }, captureBeyondViewport: true });
    }
    report.shots = Math.ceil(total / step);
    await page.setViewport({ width: 900, height: 900, deviceScaleFactor: 1 });      // 窄窗口再看一眼排版
    await page.screenshot({ path: path.join(shotsDir, 'narrow-900.png'), clip: { x: 0, y: 0, width: 900, height: 2400 }, captureBeyondViewport: true });
  } finally { await close(); }
  return { problems, report };
}

// ── 主流程 ────────────────────────────────────────────────────────────────────
(async () => {
  const L = K.layout('zh'), TL = L.L;
  const approval = readJSON(path.join(VIDEO, 'review', 'approval.json'));
  const hash = approval && approval.languages && approval.languages.zh ? approval.languages.zh.content_sha256 : '';
  const reviewFile = fs.existsSync(path.join(VIDEO, 'review')) ? fs.readdirSync(path.join(VIDEO, 'review')).find((f) => f === 'script.zh.' + hash + '.md') : null;
  if (!reviewFile) { console.error('找不到与 approval.json 的哈希对应的校对稿。先运行 node kit/tools/script-review.js <视频> export --lang zh'); process.exit(2); }
  for (const d of [OUT, IMG, REF, VOICE, MUSIC]) fs.mkdirSync(d, { recursive: true });

  if (!QUICK) {
    console.log('拍关键帧…'); const p1 = await shoot(); console.log('  ' + STILLS.length + ' 张；页面问题 ' + (p1.length ? '\n  ' + p1.join('\n  ') : '无'));
    const cues = {}; for (const sc of L.SCRIPT) for (const c of sc.cues) cues[c[0]] = c;
    const spec = { model: MODEL, speed: SPEED, passage: PASSAGE.map((id) => L.ttsText(cues[id])), voices: VOICES.map((v) => ({ id: v.id, slug: v.slug, name: v.name })) };
    const specFile = path.join(VOICE, 'spec.json'); fs.writeFileSync(specFile, JSON.stringify(spec, null, 1));
    console.log('合成配音候选（' + VOICES.length + ' 个 × ' + PASSAGE.length + ' 句）…');
    K.run(K.PY(), [path.join(__dirname, 'audition_voices.py'), specFile, VOICE], { env: K.pyEnv('zh', { LVS_MINIMAX_BASE: process.env.MINIMAX_BASE || K.LOCAL.minimax_base || '' }) });
    console.log('合成配乐小样…');
    K.run(K.PY(), [path.join(__dirname, 'audition_music.py'), MUSIC], { env: K.pyEnv('zh') });
  }
  fs.copyFileSync(path.join(VIDEO, 'src', 'design', 'minnie.png'), path.join(IMG, 'minnie.png'));
  const refSrc = path.join(VIDEO, 'research', '_src', 'ref');
  const REFS = [['ref-home.png', 'miniscript.org 首页', '灰底、带投影的白框、标题下的橙色细线、右上的龙猫'], ['ref-cmdline.png', '官网的命令行试用页', '行内代码的深绿字浅灰底；终端的绿字深底'],
    ['manual-01.png', '手册封面', '白纸、深青衬线标题、青色副标题'], ['manual-06.png', '手册第 6 页', '浅灰底的代码块、细线分节']]
    .filter(([f]) => fs.existsSync(path.join(refSrc, f))).map(([f, label, note]) => { fs.copyFileSync(path.join(refSrc, f), path.join(REF, f)); return { file: 'ref/' + f, label, note }; });

  const voices = readJSON(path.join(VOICE, 'voices.json')) || [], music = readJSON(path.join(MUSIC, 'music.json')) || [];
  if (voices.length !== VOICES.length) { console.error('配音候选不够 ' + VOICES.length + ' 个（out/audition/voice/voices.json 里有 ' + voices.length + ' 个）。去掉 --quick 重跑。'); process.exit(2); }
  if (music.length !== 3) { console.error('配乐小样不够 3 个。去掉 --quick 重跑。'); process.exit(2); }

  // 文案：按章排开，待定的句子记上编号
  const pendOf = {}; for (const p of PENDING) for (const id of p.cues || []) (pendOf[id] = pendOf[id] || []).push(p.n);
  const scenes = TL.scenes.filter((sc) => sc.id !== 'credits').map((sc) => {
    const raw = L.SCRIPT.find((x) => x.id === sc.id);
    return { no: sc.chap ? sc.chap[0] : (sc.id === 'open' ? '开场' : '结尾'), title: sc.chap ? sc.chap[1] : (sc.id === 'open' ? '这是什么' : '回到问题'), sec: sc.end - sc.start,
      pendTags: PENDING.filter((p) => (p.scenes || []).includes(sc.id)).map((p) => '<span class="q pend" style="margin-left:6px"><span class="id" style="margin:0">待定 ' + p.n + '</span></span>').join(''),
      cues: raw.cues.filter((c) => c[1] != null).map(([id, cap, o]) => ({ id, html: capHtml(cap), gap: o.gap != null ? o.gap : 0.3, pend: pendOf[id] || [] })) };
  });
  const cueCount = scenes.reduce((s, sc) => s + sc.cues.length, 0);
  const passageCues = PASSAGE.map((id) => TL.cues[id] ? { id, html: capHtml(TL.cues[id].cap) } : null).filter(Boolean);

  // 视觉系统：色板直接取 design.css 的 :root
  const css = fs.readFileSync(path.join(VIDEO, 'src', 'design', 'design.css'), 'utf8');
  const tokens = (css.match(/^:root \{([\s\S]*?)^\}/m) || ['', ''])[1];
  const tok = (name) => (tokens.match(new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6})')) || [])[1];
  const colors = [['desk', '桌面灰', '官网页面底色'], ['paper', '纸', '官网白框'], ['edge', '描边', '官网白框的描边'], ['ink', '正文', '官网正文色'], ['code-bg', '代码底', '官网行内代码的底'],
    ['code', '代码字（主色）', '官网行内代码的字'], ['term-bg', '终端底', '官网终端的底'], ['term', '终端字', '官网终端的字'], ['accent', '强调', '官网标题下的细线'], ['teal', '深青', '手册封面的标题'], ['cyan', '青', '手册封面的副标题，略加深']]
    .map(([k, name, src]) => ({ hex: tok(k), name, src }));
  if (colors.some((c) => !c.hex)) { console.error('design.css 的 :root 里缺少颜色变量'); process.exit(2); }
  const bits = (hex) => { const b = []; for (let i = 0; i < 32; i++) b.push(+((parseInt(hex.slice(0, 2), 16) >> (7 - i)) & 1) + 0); const v = parseInt(hex.slice(2), 16).toString(2).padStart(24, '0'); return b.concat([...v].map(Number)); };
  const bar = (addr, hex) => '<div class="bar"><span class="addr">' + addr + '</span><span class="bits">' + bits(hex).map((v, i) => '<span class="c' + (i < 8 ? ' op' : '') + (v ? ' one' : '') + (i === 7 ? ' last8' : '') + '"></span>').join('') + '</span><span class="mn"><b>GLOADV</b> r1, g0</span></div>';
  const system = {
    intro: '颜色、字体与排法取自三份官方材料：官网的样式表（灰底、带投影的白框、行内代码的深绿字、终端的绿字深底、标题下的橙色细线）、手册封面（白纸、深青衬线标题、青色副标题）和官网标志（龙猫）。官网的白框有圆角和投影，本片照用：这是讲解对象自己的视觉语汇。',
    colors,
    types: [{ cls: 't1', sample: 'MiniScript' }, { cls: 't2', sample: '标注用黑体' }, { cls: 't3', sample: 'print "Hi"' }, { cls: 't4', sample: 'Hi' }],
    typesNote: '从左到右：片名与章名用衬线字（手册封面），标注用黑体，代码一律等宽深绿，程序输出一律终端的绿字深底。橙色只做填充（记号前的标记、空格格、开关、括线），不在浅底上当字色。',
    parts: [
      { name: '记号牌', desc: '代码里的一个记号：官网行内代码的样子，浅灰底、深绿等宽字，有一点厚度。', demo: '<div class="row"><span class="tile hollow">print</span><span class="tile flag">double</span></div>' },
      { name: '记号前的标记', desc: '橙色实心小片：它前面有空格；虚线空心：前面没有空格。', demo: '<div class="row"><span class="tile flag">(</span><span class="tile hollow">2</span></div>' },
      { name: '空格格', desc: '一行代码里看得见的空格：橙色是「有一个空格」，虚线是「没有」。', demo: '<div class="row"><span class="tile">print</span><span class="gap on"></span><span class="tile">(2 + 1) * 2</span></div>' },
      { name: '寄存器架', desc: '虚拟机里的格子，底色是官网终端的深绿。', demo: '<div class="rack"><div class="cell"><div class="r">r0</div><div class="v">null</div></div><div class="cell"><div class="r">r1</div><div class="v">print</div></div><div class="cell"><div class="r">r2</div><div class="v">Hi</div></div></div>' },
      { name: '开关', desc: '只在语句最外层打开的那个开关：橙色是开，灰色是关。', demo: '<div class="sw2"></div><div class="sw2 off"></div>' },
      { name: '括线与标签', desc: '指认一串记号是一个整体。', demo: '<div style="text-align:center;line-height:1.5"><span class="lab acc">参数：-5</span><br><span class="brk"></span></div>' },
      { name: '终端板', desc: '程序的真实输出，配色同官网的终端。', demo: '<div class="term2">f 收到 -5</div>', wide: true },
      { name: '指令条', desc: '32 位指令：前 8 格是操作类型（绿框），实心是 1，空心是 0。', demo: bar('0000', '20010000'), wide: true },
    ],
    partsNote: '例子都取自真实运行结果：<code>print "Hi"</code> 的第一条指令是 <code>20010000 GLOADV r1, g0</code>，输出 <code>f 收到 -5</code> 来自 <code>f -5</code> 的实验。',
  };

  const opts = (list) => list.map((s) => '<span class="opt">' + esc(s) + '</span>').join('');
  const pick = (text) => (DECIDED ? { done: text } : {});
  const decisions = [
    { k: '画面方向', opts: opts(['A 一段代码走到底', 'B 并排推演', 'C 终端里的解析机']), ...pick(DECIDED && 'A'), adv: '以 A 为主干：亮、干净，和官网、手册最像，代码全程是主角。B 的并排留给第 03、06、08 章的对比，C 的终端板拿来放程序输出。三者的颜色、字体、部件是同一套，组合起来不打架。' },
    { k: '配音', opts: opts(['1 清澈邻家弟弟', '2 不羁青年', '3 纯真学弟', '4 淡雅学姐', '5 少女音色-beta']), ...pick(DECIDED && '2 不羁青年'), adv: '听完再定。5 个都没在前几部里用过；要的是平实清楚、不做史诗腔。语速暂定 1.0，定了音色再微调。' },
    { k: '配乐', opts: opts(['1 终端脉冲', '2 八位机', '3 木琴与弦垫']), ...pick(DECIDED && '2 八位机'), adv: '你之前说过「再平淡一点，注意画面契合音乐」，所以 1 和 3 都收着；2 最有劲也最跳。三个都还没和画面对过拍。' },
    { k: '文案待定问题', opts: '共 5 个，见第 2 节', adv: '1 定 2.0.0；2 保持现在的写法、片名不动；3 保持 11 分钟左右；4 保留并注明是作者的说法；5 保留，嫌重就删到 i9。' },
    { k: '文案意见', opts: '按句号写', adv: '直接写「句号：问题 + 建议」。事实有出入的地方我会先回去补取证。' },
  ];

  const musicNames = { pulse: ['终端脉冲', '失谐正弦的铺底，八分音符的拨弦琶音，每小节第一、三拍一个低音；最高处进一条五声音的短旋律和反拍上的轻噪声点。想的是终端里一下一下的按键与光标。'],
    chip: ['八位机', '限带方波的主奏短句、三角波低音，最高处加十六分音符的琶音通道和噪声点；早期个人电脑式的音色，收束是一个逐个叠上去的和弦。'],
    mallet: ['木琴与弦垫', '木琴式的短音奏一句摇曳的动机，弦乐铺底和很轻的低音；最高处低八度叠一层，加一点沙锤。收束是 G 和弦从下往上滚一遍。'] };
  const musicMeta = { pulse: '100 拍/分 · A 大调 · Aadd9 – C#m7 – F#m7 – Dadd9', chip: '112 拍/分 · D 大调 · D – G – Bm – A', mallet: '88 拍/分 · 6/8 拍 · G 大调 · Gmaj9 – Em9 – Am9 – D6/9' };
  const musicData = music.map((m, i) => ({ ...m, n: i + 1, name: musicNames[m.key][0], meta: musicMeta[m.key], desc: musicNames[m.key][1] }));

  const html = PAGE.render({
    title: K.PROJECT().titles.zh, built: stamp(),
    what: '审片页 · 第 1 稿 · 2026-12-05 · 全片估算 ' + PAGE.mmss(TL.total) + ' · 只做中文',
    hash, reviewFile,
    decided: DECIDED, decisions, reply: REPLY,
    totalSec: TL.total, cueCount, scenes,
    pending: PENDING,
    system,
    dirs: DIRS.map((d) => ({ ...d, stills: d.stills.map((s, i) => ({ ...s, file: 'img/' + STILLS.filter((k) => k[0] === d.key.toLowerCase())[i] + '.png' })) })),
    refs: REFS,
    voices: voices.map((v) => ({ ...v, note: (VOICES.find((x) => x.id === v.id) || {}).note || '' })),
    passage: passageCues, passageChars: passageCues.reduce((s, c) => s + c.html.replace(/<[^>]+>/g, '').length, 0),
    voiceNote: '5 段已统一响度（整段均方根 −22 dBFS，峰值不超过 −1 dBFS），听出来的差别是音色和读法。读法表（<code>script.js</code> 的 <code>SAY</code>）第一次真的送进接口：表示「代码的一行」的「行」换成同音的「航」（o1–o3），MiniScript 读「Mini Script」。a9 的 if、while、for 和 f6 的 or、and、not 是英文关键字夹在中文里，留意它们怎么读。其余读法（Pratt、C++、C#、版本号）不在这段里，全片配音前逐个试。',
    voiceFoot: '避开的音色：之前各部用过的（edge 的 Yunyang、Yunjian、Xiaoxiao、Xiaoyi、Yunxi；MiniMax 的 Reliable_Executive、Sincere_Adult、News_Anchor、Crisp_Girl、Warm_Bestie、Gentle_Youth、Gentle_Senior、Gentleman、Warm_Girl、Sweet_Lady、Radio_Host，以及 female-chengshu、female-chengshu-jingpin、lengdan_xiongzhang、male-qn-daxuesheng、male-qn-jingying、male-qn-qingse-jingpin、Arrogant_Miss），还有评价表里标「这三个都不好」的 Lyrical_Voice、Wise_Women、Male_Announcer。候选 5 个都没用过。引擎 MiniMax ' + MODEL + '，语速 ' + SPEED + '。',
    music: musicData,
    musicFoot: '三个方向的和声进行、速度、动机与配器各不相同（工具包内置的预设共用 Dmaj9 → Bm9 → Gmaj9 → A6sus、96 拍/分，这里没有沿用）。数值自检查不出同质化和听感，制作方也没有和近期的作品连续试听过。选定后按章节编排各层的进出，信息密的地方先保证旁白清楚。',
    notes: [
      '全片配音要等文案确认；这里的 5 段只是同一组代表句。',
      '成片画面还没做：以上是 9 张静态设计稿，字幕条、动效、转场、镜头都没有。',
      '读法没有用人耳核对过；全片的多音字清单（87 句 140 处）留到配音后逐条听。',
      '配乐与配音只有数值检查，没有人耳听过。',
      '性能数字没有复测；「最简单」只有手册封面一处出处。',
    ],
    files: [['README.md', '简报、待定问题、设计'], ['research/FACTS.md', '每句的事实依据，按句号查'], ['review/' + reviewFile, '校对稿，与这一页的全文同一稿'], ['review/NOTES.md', '校对记录与交审前的自查'], ['src/js/script.js', '文案源稿'], ['src/design/', '九张关键帧的源页面'], ['tools/audition.js', '这一页的生成脚本']],
    mono: fs.readFileSync(path.join(K.ASSETS, 'fonts', 'JetBrainsMono.ttf')).toString('base64'), tokens,
  });
  const index = path.join(OUT, 'index.html');
  fs.writeFileSync(index, html);
  console.log('已生成 ' + K.rel(index) + '（' + (Buffer.byteLength(html) / 1048576).toFixed(1) + ' MB）');

  const { problems, report } = await verify(index, path.join(OUT, 'shots'));
  const badImgs = report.images.filter((i) => !i.ok), badAud = report.audio.filter((a) => !a.ok || !(a.seconds > 0));
  const noOverflow = Object.values(report.overflow).every((v) => v.over <= 0);
  console.log('自查：等宽字体 ' + (report.fontMono ? '已载入' : '没有载入') + '；图片 ' + (report.images.length - badImgs.length) + '/' + report.images.length + '；声音 ' + (report.audio.length - badAud.length) + '/' + report.audio.length +
    '；横向溢出' + (noOverflow ? '无' : '有 ' + JSON.stringify(report.overflow)) + '；对比度不足 ' + report.lowContrast.length + ' 处；页高 ' + report.height + '，截图 ' + report.shots + ' 张');
  for (const a of report.audio) console.log('  ' + a.src + ' ' + a.seconds + ' 秒');
  for (const [w, v] of Object.entries(report.overflow)) if (v.over > 0 || v.who.length) console.log('  宽 ' + w + '：超出 ' + v.over + 'px；出界的元素：' + (v.who.join('，') || '无'));
  const all = [...problems, ...badImgs.map((i) => '图片没有载入: ' + i.src), ...badAud.map((a) => '声音打不开: ' + JSON.stringify(a)), ...report.lowContrast.map((c) => '对比度不足: ' + JSON.stringify(c))];
  if (all.length) { console.error('自查发现问题：\n  ' + all.join('\n  ')); process.exit(1); }
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });
