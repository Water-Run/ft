// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 多语言时字幕写成 { zh: '…', en: '…' }；tts、gap、pause 同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
//
// 本系列（XX 秒速通）的时间线是定长的：片名里的秒数就是成片的时长，各语言相同。
// - 场景的 at 是它开始的时刻（秒）。上一场的旁白说完之后，余下的时间留白到这一刻；说不完就是超出，记入 L.problems，总闸门不通过。
// - TOTAL 是全片的时长，最后一场补齐到这一刻。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const TOTAL = 100;
  const RAW = [
    // ── 功能 ──
    {
      id: 'open', at: 0, chap: null, lead: 0.3, tail: 0.15,
      cues: [
        ['o1', '想试一个来路不明的解压软件，又怕弄乱电脑。', { gap: 0.35 }],
        ['o2', 'Windows 自带一个去处：沙盒，一台用完就扔的虚拟机。', { gap: 0.6 }],
        ['f1', '把文件复制进去，装软件、解压，随便试。', { gap: 0.4 }],
        ['f2', '关掉窗口，里面的一切都会删掉；再打开，又是全新的。', { gap: 0.3 }],
      ],
    },
    // ── 上手 ──
    {
      id: 'setup', at: 20.5, chap: null, lead: 0.5, tail: 0.15,
      cues: [
        ['s1', '专业版、企业版和教育版自带，家庭版没有。', { gap: 0.35 }],
        ['s2', '先确认电脑开启了硬件虚拟化，', { gap: 0.15 }],
        ['s3', '再在「启用或关闭 Windows 功能」里勾选它，重启。', { gap: 1.6 }],
        ['s4', '从开始菜单打开，几秒就能用。', { gap: 1.4 }],
        ['s5', '要断网、映射文件夹，写进 .wsb 配置文件。', { gap: 0.3 }],
      ],
    },
    // ── 原理 ──
    {
      id: 'kernel', at: 43.2, chap: null, lead: 0.5, tail: 0.15,
      cues: [
        ['k1', '为什么里面的软件碰不到主机？', { gap: 0.4 }],
        ['k2', '沙盒跑着自己的 Windows 内核，', { gap: 0.2 }],
        ['k3', '靠硬件虚拟化，和主机的系统隔开。', { gap: 0.7 }],
        ['k4', '那它的 Windows 从哪来？不用另装一份。', { gap: 0.6 }],
        ['k5', '主机上的系统文件，大多数不会改动，直接共用；', { gap: 0.4 }],
        ['k6', '少数会改动的，单独备一份干净的副本。', { gap: 0.6 }],
        ['k7', '两部分拼起来，就是一套能启动的 Windows，', { gap: 0.2 }],
        ['k8', '装好后大约 500 MB。', { gap: 0.7 }],
        ['k9', '每次启动都从这套干净的映像开始，所以总是全新的。', { gap: 0.3 }],
      ],
    },
    // ── 历史 ──
    {
      id: 'history', at: 74.5, chap: null, lead: 0.5, tail: 0.15,
      cues: [
        ['h1', '2018 年 12 月，微软在预览版里公布了沙盒。', { gap: 0.4, tts: '二零一八年十二月，微软在预览版里公布了沙盒。' }],
        ['h2', '2019 年随 Windows 10 1903 推出，同年有了配置文件。', { gap: 0.4, tts: '二零一九年，随 Windows 10，一九零三版推出，同年有了配置文件。' }],
        ['h3', 'Windows 11 24H2 又加了命令行工具 wsb。', { gap: 0.6, tts: 'Windows 11 二十四 H 二，又加了命令行工具 W S B。' }],
        ['c1', '下次再遇到来路不明的软件，先放进沙盒里试。', { gap: 0.3 }],
      ],
    },
    {
      id: 'outro', at: 95, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['z1', null, { pause: 4.5, gap: 0, credits: true }],
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/\.wsb/g, '点 W S B'],
    ],
    en: [
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap), pause: pick(o.pause) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]));

  // 没有实测时长时的估算（合成旁白之前的占位）
  const estimate = (text) => (LANG === 'zh' ? 0.35 + text.replace(/[，。：；、\s]/g, '').length / 5.2 : 0.3 + text.split(/\s+/).length / 2.7);

  // 由脚本与实测时长算出整条时间线；浏览器端排动画、Node 端混音与检查都用它
  function layoutScript(DUR) {
    DUR = DUR || {};
    let t = 0;
    const cues = {}, scenes = [], order = [], problems = [];
    const pinTo = (at, what) => {            // 把时间线补齐到定点；已经超过就记为问题
      const last = scenes[scenes.length - 1];
      if (t > at + 1e-6) { problems.push(`场景 ${last.id} 的旁白超出${what} ${(t - at).toFixed(2)} 秒（到 ${t.toFixed(2)}s，应在 ${at}s 之前说完）`); return; }
      last.slack = +(at - t).toFixed(3); t = at; last.end = t;
    };
    for (const sc of SCRIPT) {
      if (sc.at != null && scenes.length) pinTo(sc.at, `下一场 ${sc.id} 的定点`);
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
      t += sc.tail != null ? sc.tail : 0.6;
      scenes.push({ id: sc.id, chap: sc.chap, start: s0, first, end: t, lead: sc.lead || 0, slack: 0 });
    }
    pinTo(TOTAL, '全片时长');
    return { cues, scenes, order, total: t, problems };
  }

  const api = { SCRIPT, LANG, pick, tr, layoutScript, ttsText, ttsNorm, strip, TOTAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { Object.assign(root, api); root.DUR = (root.DUR_ALL || {})[LANG] || {}; }
})(typeof window !== 'undefined' ? window : globalThis);
