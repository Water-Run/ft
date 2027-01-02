// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只有中文一种语言，字幕直接写字符串。
// - 字幕里 *词* 标出术语（字幕上显示为强调）：该术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS 核对）。
// - tts 缺省时由字幕按 SAY 表换成读法；字幕写正式拼写，读法只放在 SAY 表里。
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿。
// - 片尾署名只上画面：['credits', null, { pause: 9, credits: true }]，名单由 scenes/s9_credits.js 从 project.json 读取。
// - 每段一个 scene：chap null 表示没有章节卡；lead 是本段第一句之前的留白，tail 是段末留白。
// - 旁白正文是策划者 2027-01-02 写的定稿，逐字照录：只把半角逗号规范成中文标点、英文与数字前后补空格，
//   并按竖屏字幕一行 23 字宽断条；念起来仍是策划者的四段话。
// - 时长目标 70–85 秒（策划者 2027-01-02）。
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);

  const RAW = [
    { id: 'open', chap: null, lead: 0.15, tail: 0.2, cues: [
      ['o1', 'yaca 是一个 7.2 MB 的绿色 exe，', { gap: 0.12 }],
      ['o2', '双击就开箱即用。', { gap: 0.18 }],
      ['o3', '设计上兼容到 Windows 2000 的 Coding Agent，', { gap: 0.12 }],
      ['o4', '面向的是被需要 1809 以上系统的', { gap: 0.1 }],
      ['o5', '主流 Harness 们遗忘的老旧 Windows 场景，', { gap: 0.15 }],
      ['o6', '你甚至可以轻松的把它在 U 盘里携带', { gap: 0.1 }],
      ['o7', '来做运维等工作。', { gap: 0.2 }],
    ]},
    { id: 'full', chap: null, lead: 0.15, tail: 0.2, cues: [
      ['f1', '简洁不等于简陋：', { gap: 0.12 }],
      ['f2', 'yaca 由 C 与 Lua 写成，', { gap: 0.12 }],
      ['f3', '除了 Harness 基本该有的功能外，', { gap: 0.52 }],
      ['f4', '它甚至自带一整个 Lua 解释器供 LLM 调用，', { gap: 0.12 }],
      ['f5', '以及 Markdown 渲染器、代码查看器、', { gap: 0.1 }],
      ['f6', '解压缩工具等一系列小工具、', { gap: 0.1 }],
      ['f7', '包括一个图文并茂的离线手册。', { gap: 0.2 }],
    ]},
    { id: 'what', chap: null, lead: 0.15, tail: 0.2, cues: [
      ['w1', '这是台刚重置的 Win8 平板，', { gap: 0.32 }],
      ['w2', '证书过期，网都上不去，', { gap: 0.32 }],
      ['w3', 'yaca 自带 HTTPS 所需的 TLS 与根证书，', { gap: 0.32 }],
      ['w4', '无需操心网络，', { gap: 0.32 }],
      ['w5', '然后在这 Z2760 的惊世骇俗的性能下', { gap: 0.32 }],
      ['w6', '流畅的完成了环境配置工作，', { gap: 0.32 }],
      ['w7', '打通了 SSH 连接。', { gap: 0.2 }],
    ]},
    { id: 'out', chap: null, lead: 0.15, tail: 0.1, cues: [
      ['u1', '更多完整介绍的长视频也在 B 站。', { gap: 0.18 }],
      ['u2', 'yaca 以 GPL-3.0 开源在 GitHub。', { gap: 0.18 }],
      ['u3', 'yaca，Yet Another Coding Agent。', { gap: 0.1 }],
    ]},
    { id: 'credits', chap: null, lead: 0.1, tail: 0.2, cues: [
      ['credits', null, { pause: 0.5, credits: true, gap: 0 }],   // 片尾与开场最后一句同屏，整段不超过 5 秒（策划者 2027-01-02）
    ]},
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/yaca\.exe/g, '鸭卡点 E X E'],
      [/\bexe\b/g, 'E X E'],
      [/yaca/g, '鸭卡'],
      [/Windows 10 1809/g, 'Windows 十、幺八零九'],
      [/Windows Server 2008/g, 'Windows Server 二零零八'],
      [/Windows 2000/g, 'Windows 两千'],
      [/1809/g, '幺八零九'],
      [/2012 年/g, '二零一二年'],
      [/backup\.log/g, 'backup 点 log'],
      [/http\.get/g, 'http 点 get'],
      [/200 OK/g, '二百 OK'],
      [/Win8/g, 'Win 八'],
      [/Z2760/g, 'Z 二七六零'],
      [/LLM/g, 'L L M'],
      [/SSH/g, 'S S H'],
      [/LuaInstaller/g, 'Lua Installer'],
      [/带行号/g, '带航号'],
      [/\bTLS\b/g, 'T L S'],
      [/\bHTTPS\b/g, 'H T T P S'],
      [/https/g, 'H T T P S'],
      [/GPL-3\.0/g, 'G P L 三点零'],
      [/7\.2 MB/g, '七点二兆'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' && !/[。！？…]$/.test(strip(c[1])) ? '。' : ''));

  // 没有实测时长时的估算（合成旁白之前的占位）
  const estimate = (text) => (LANG === 'zh' ? 0.35 + text.replace(/[，。：；、\s]/g, '').length / 5.2 : 0.3 + text.split(/\s+/).length / 2.7);

  // 由脚本与实测时长算出整条时间线；浏览器端排动画、Node 端混音与检查都用它
  function layoutScript(DUR) {
    DUR = DUR || {};
    let t = 0;
    const cues = {}, scenes = [], order = [];
    for (const sc of SCRIPT) {
      const s0 = t;
      t += sc.lead || 0;
      const first = t;
      for (const c of sc.cues) {
        const [id, cap, o = {}] = c;
        const meas = DUR[id];
        const d = o.pause != null ? o.pause : (meas ? meas.d : estimate(ttsText(c)));
        cues[id] = { id, scene: sc.id, cap, start: t, end: t + d, d, silent: o.pause != null, tts: o.pause != null ? null : ttsText(c), words: meas ? meas.words : null };
        order.push(id);
        t += d + (o.gap != null ? o.gap : 0.3);
      }
      t += sc.tail || 0.6;
      scenes.push({ id: sc.id, chap: sc.chap, start: s0, first, end: t, lead: sc.lead || 0 });
    }
    return { cues, scenes, order, total: t };
  }

  const api = { SCRIPT, LANG, pick, tr, layoutScript, ttsText, ttsNorm, strip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { Object.assign(root, api); root.DUR = (root.DUR_ALL || {})[LANG] || {}; }
})(typeof window !== 'undefined' ? window : globalThis);
