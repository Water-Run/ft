// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只有中文一种语言，字幕直接写字符串；读法只放在 SAY 表或 tts 字段
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 8, credits: true }]；不写入旁白正文。名单由片尾场景从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 事实依据见 research/FACTS.md（逐句对应）；本稿为第 2 稿（按候选音色实测语速压缩），尚未经校对者确认。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.8, tail: 0.5,
      cues: [
        ['o1', '一个按钮，在浅色界面里是蓝色，', { gap: 0.25 }],
        ['o2', '到了深色界面，变成白色。', { gap: 0.5 }],
        ['o3', '代码里写的，却是同一个名字。', { gap: 0.6 }],
        ['o4', '这个名字叫*令牌*。', { gap: 0.7 }],
        ['o5', '令牌属于 Carbon，IBM 的开源设计系统。', { gap: 0.5 }],
        ['o6', '一套设计语言，怎样变成能直接用的规则？', { gap: 0.6 }],
        ['o7', '先看来历，再看网格、字体和色彩，', { gap: 0.25 }],
        ['o8', '最后看它们怎样拼成界面。', { gap: 0.6 }],
      ],
    },
    {
      id: 'origin', chap: ['01', '来历'], lead: 2.3, tail: 0.6,
      cues: [
        ['a1', 'Carbon 的基础，是 *IBM 设计语言*。', { gap: 0.35 }],
        ['a2', '它是 IBM 品牌的视觉表达：色彩、字号阶梯和网格。', { gap: 0.7 }],
        ['a3', '2015 年 6 月，Carbon 提交了第一行代码。', { gap: 0.5 }],
        ['a4', '名字取自碳元素：简单的化合物，能构成复杂的结构。', { gap: 0.7 }],
        ['a5', '2017 年，IBM 把自家字体 Plex 开源。', { gap: 0.45 }],
        ['a6', '2019 年，第 10 版把网格改成 16 栏。', { gap: 0.45 }],
        ['a7', '2022 年，第 11 版成为主版本，加入明暗模式。', { gap: 0.7 }],
        ['a8', '2024 年，Plex 有了简体中文版。', { gap: 0.6 }],
      ],
    },
    {
      id: 'idea', chap: ['02', '思路'], lead: 2.3, tail: 0.6,
      cues: [
        ['b1', '为什么需要一套设计语言？', { gap: 0.5 }],
        ['b2', 'IBM 的设计团队合在一起，要做一个统一的系统。', { gap: 0.7 }],
        ['b3', '设计语言定方向，Carbon 把它写成代码：', { gap: 0.4 }],
        ['b4', '色彩、字体和间距，各有一类令牌。', { gap: 0.7 }],
        ['b5', '设计语言有一条原则：', { gap: 0.3 }],
        ['b6', '要引导，延续和创造必须并存。', { gap: 0.6 }],
        ['b7', '成功的系统，既有固定的部分把界面绑在一起，', { gap: 0.3 }],
        ['b8', '也有流动的部分留给表达。', { gap: 0.7 }],
        ['b9', '在 Carbon 里，网格、字号阶梯和令牌，', { gap: 0.25 }],
        ['b10', '就是这样的固定部分。', { gap: 0.6 }],
      ],
    },
    {
      id: 'grid', chap: ['03', '网格'], lead: 2.3, tail: 0.6,
      cues: [
        ['c1', '先看 *2x 网格*：核心是不断除以二，', { gap: 0.3 }],
        ['c2', '2、4、8、16、32、64 栏。', { gap: 0.7 }],
        ['c3', '产品和网页里，最小的单位是 8 像素。', { gap: 0.4 }],
        ['c4', '间距都取它的倍数。', { gap: 0.7 }],
        ['c5', '到了视频画幅，', { gap: 0.3 }],
        ['c6', '基本单位换成 7.5 像素，', { gap: 0.3 }],
        ['c7', '每 30 像素一档，', { gap: 0.3 }],
        ['c8', '整幅画面分成 8 栏。', { gap: 0.7 }],
        ['c9', '这部片子的画面，就排在这张网格上。', { gap: 0.6 }],
      ],
    },
    {
      id: 'type', chap: ['04', '字体'], lead: 2.3, tail: 0.6,
      cues: [
        ['d1', '再看字体：Carbon 用的是开源的 IBM Plex。', { gap: 0.7 }],
        ['d2', '字号来自一条公式：', { gap: 0.5 }],
        ['d3', '从 12 像素起步，每走一步加 2 像素；', { gap: 0.35 }],
        ['d4', '每走四步，步长再加 2。', { gap: 0.6 }],
        ['d5', '一路加到 92 像素，一共 17 级。', { gap: 0.7 }],
        ['d6', '中文、日文和韩文，', { gap: 0.3 }],
        ['d7', '字号取默认的 95%，行高不变。', { gap: 0.6 }],
      ],
    },
    {
      id: 'color', chap: ['05', '色彩与令牌'], lead: 2.3, tail: 0.6,
      cues: [
        ['e1', '色彩靠令牌来管。', { gap: 0.5 }],
        ['e2', '令牌写的是角色，不是具体的颜色。', { gap: 0.5 }],
        ['e3', '比如 $text-primary，', { gap: 0.3 }],
        ['e4', '浅色主题里接近黑色，深色主题里接近白色。', { gap: 0.5 }],
        ['e5', '名字不变，值跟着主题换。', { gap: 0.7 }],
        ['e6', 'Carbon 默认有四套*主题*：', { gap: 0.3 }],
        ['e7', 'White、Gray 10、Gray 90 和 Gray 100。', { gap: 0.7 }],
        ['e8', '浅色主题里，白和灰 10 交替铺出层次；', { gap: 0.35 }],
        ['e9', '深色主题里，每一层亮一级。', { gap: 0.7 }],
        ['e10', '颜色还要过对比度这一关：', { gap: 0.4 }],
        ['e11', '小于 24 像素的字，对比度至少 4.5 比 1；', { gap: 0.35 }],
        ['e12', '大字至少 3 比 1。', { gap: 0.45 }],
        ['e13', '含义不能只靠颜色传达。', { gap: 0.6 }],
      ],
    },
    {
      id: 'parts', chap: ['06', '构件'], lead: 2.3, tail: 0.6,
      cues: [
        ['f1', '网格、字体和令牌备齐，界面就可以用*构件*拼起来：', { gap: 0.4 }],
        ['f2', '按钮、输入框、表格、弹窗。', { gap: 0.5 }],
        ['f3', '目前稳定的有 41 个。', { gap: 0.7 }],
        ['f4', '它们共用同一套令牌，', { gap: 0.3 }],
        ['f5', '所以换主题时，样子一起变。', { gap: 0.7 }],
        ['f6', '动效也定了规矩：', { gap: 0.3 }],
        ['f7', '日常操作讲效率，重要时刻才放慢、变显眼。', { gap: 0.7 }],
        ['f8', '官方提供 React 和 Web Components 两个版本，', { gap: 0.5 }],
        ['f9', '整套系统以 Apache 2.0 许可发布。', { gap: 0.6 }],
      ],
    },
    {
      id: 'close', chap: ['07', '收束'], lead: 2.3, tail: 0.8,
      cues: [
        ['g1', '回到开头的那个按钮。', { gap: 0.5 }],
        ['g2', '它是 41 个构件里的一个，', { gap: 0.35 }],
        ['g3', '颜色来自令牌，', { gap: 0.3 }],
        ['g4', '尺寸落在网格上，', { gap: 0.3 }],
        ['g5', '文字取自字体阶梯。', { gap: 0.7 }],
        ['g6', '固定的规则把界面绑在一起，', { gap: 0.35 }],
        ['g7', '流动的表达，留给做产品的人。', { gap: 0.7 }],
        ['g8', 'Carbon 还在更新：', { gap: 0.4 }],
        ['g9', '到 2026 年 12 月，主版本 11 的次版本号到了 122。', { gap: 0.7 }],
        ['g10', '规则是公开的，', { gap: 0.3 }],
        ['g11', '任何人都可以使用，也可以参与贡献。', { gap: 0.6 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [
        ['credits', null, { pause: 8, credits: true }],   // 片尾名单：只上画面，不配旁白；名单取自 project.json 的 credits
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/(\d{4}) 年/g, (m, y) => [...y].map((d) => '零一二三四五六七八九'[+d]).join('') + ' 年'],   // 年份逐位读：2015 年 → 二零一五 年（否则会被读成「两千零一十五年」）
      [/2x 网格/g, '二 X 网格'],
      [/\$text-primary/g, 'text primary'],
      [/95%/g, '百分之九十五'],
      [/4\.5 比 1/g, '四点五比一'],
      [/3 比 1/g, '三比一'],
      [/第一行/g, '第一航'],            // háng
      [/行高/g, '航高'],                // háng
      [/步长/g, '步常'],                // cháng
      [/间距/g, '建距'],                // jiàn
      [/铺出/g, '扑出'],                // pū
      [/弹窗/g, '谈窗'],                // tán
    ],
    en: [],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  // 句末已带标点时不再补句号（避免「，。」「？。」）；分号、冒号收尾的改成句号再合成
  const ttsText = (c) => {
    if (c[2] && c[2].tts) return c[2].tts;
    let s = strip(c[1]);
    if (LANG !== 'zh') return ttsNorm(s);
    s = s.replace(/[；：]$/, '。');
    if (!/[，。？！、]$/.test(s)) s += '。';
    return ttsNorm(s);
  };

  // 没有实测时长时的估算（合成旁白之前的占位）：按候选音色「率真弟弟」在语速 1.05 的 17 句实测做最小二乘拟合（留一交叉验证均方根 0.47 s），
  //   每句秒数 = 0.0833 + 0.1882 × 汉字音节 + 0.2974 × 拉丁音节 + 0.3522 × 句内标点（数字按中文读法的音节数计）
  //   全片约 283 秒（4:43）；把拉丁音节与汉字并成同一个系数的模型给出 288–292 秒。全片配音后的实测时长以 timing 文件为准。
  const LATIN = { carbon: 2, ibm: 3, plex: 1, white: 1, gray: 1, react: 2, web: 1, components: 3, text: 1, primary: 3, x: 1, apache: 2 };
  const numSyll = (n) => {
    if (n < 10) return 1;
    if (n < 20) return 2;
    if (n < 100) return n % 10 === 0 ? 2 : 3;
    if (n < 1000) return 2 + (n % 100 === 0 ? 0 : numSyll(n % 100));
    return String(n).length;
  };
  const units = (text) => {
    let h = 0, l = 0, p = 0;
    const re = /(\d{4})(?=\s*年)|(\d+)\.(\d+)|(\d+)|([A-Za-z]+)|([\u4e00-\u9fff])|([，、；：])/g;
    let m;
    while ((m = re.exec(text))) {
      if (m[1]) h += 4;
      else if (m[2]) h += numSyll(+m[2]) + 1 + m[3].length;
      else if (m[4]) h += numSyll(+m[4]);
      else if (m[5]) { const w = m[5].toLowerCase(); l += LATIN[w] || Math.max(1, (w.match(/[aeiouy]+/g) || []).length); }
      else if (m[6]) h += 1;
      else if (m[7]) p += 1;
    }
    return { h, l, p };
  };
  const estimate = (text) => {
    if (LANG !== 'zh') return 0.3 + text.split(/\s+/).length / 2.7;
    const u = units(text);
    return Math.max(0.3, 0.0833 + 0.1882 * u.h + 0.2974 * u.l + 0.3522 * u.p);
  };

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
