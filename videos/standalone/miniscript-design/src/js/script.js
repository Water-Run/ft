// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只做中文：字幕直接写字符串。tts、gap、章节标题同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 9, credits: true }]；不写入旁白正文，不设置 tts。名单由 scenes/s6_credits.js 从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  // 第 8 稿（2026-12-07）：策划者看过预览 r3b 之后要求「结尾过于冗长 叙事也优化 目前缺乏吸引观众的观看兴趣 比较一脸懵逼 标准是 假设观众从B站首页点进来 看得懂 看得下 你可以自主修改」。
  // - 开场先给谜题：两行代码只差一个空格，一行打印 3 后报错，一行打印 6；再交代这门语言叫什么、它省掉了什么、吉祥物是谁、这一片要回答什么。删去年份、设计者、关键字个数这些冷观众不需要的铺垫。
  // - 01 章从 print("Hello") 讲起，先说清「调用函数要写括号」，再说 MiniScript 的规矩；02 章不变。
  // - 03 章删去版本与重写的交代、Pratt 解析器这个词；每一步先讲清再给名字（解析程序、记号）；末尾用开头那两行把「空格标记 + 开关」走一遍。
  // - 04 章缩短：寄存器讲成「虚拟机手边的小格子」。结尾收成三句：回答开头的问题，再给一句结论。片尾名单 9 秒。
  // - 章节：开场、01 括号去哪了、02 一个空格、03 谁在读代码、04 编成指令，再执行、结尾、片尾。句号按场景顺次重排。
  // - 事实依据按句号记在 research/FACTS.md 的「第 8 稿」一节；每一句都能在第 1–7 稿已核的条目里找到。
  // - 带拉丁词的句子把读法写进 tts：合成时拉丁词两侧的空格会变成多余的停顿（第 6 稿修订的 c8、f5 遇到过）。
  // 第 7 稿及之前的稿本说明见 review/NOTES.md；旧稿的导出文件仍在 review/ 下，按内容哈希命名。
  const RAW = [
    {
      id: 'open', chap: null, lead: 0.5, tail: 1.0,
      cues: [
        // 画面：黑板上两行代码上下排开，中间那个空格用橙色空格格画出来
        ['o1', '两行代码，只差一个空格。', { gap: 0.25 }],
        // 画面：真实的运行输出：第一行先打出 3，再报错
        ['o2', '上面一行，先打印 3，然后报错；', { tts: '上面一航，先打印三，然后报错；', gap: 0.2 }],
        // 画面：第二行打出 6
        ['o3', '下面一行，打印 6。', { tts: '下面一航，打印六。', gap: 0.5 }],
        // 画面：吉祥物用教鞭点住那个空格，头顶冒出问号
        ['o4', '一个空格，凭什么改变程序的意思？', { gap: 0.6 }],
        // 画面：手册封面的真实渲染；片名出现
        ['o5', '这门语言叫 *MiniScript*，它的手册封面上写着：', { tts: '这门语言叫Mini Script，它的手册封面上写着：', gap: 0.2 }],
        ['o6', '世界上最容易的计算机语言。', { gap: 0.5 }],
        // 画面：print("Hello") 的括号被擦掉
        ['o7', '它还有一条规矩：调用函数时，括号有时可以省略。', { gap: 0.5 }],
        // 画面：官网首页的标志图（真实素材）与讲解角色并排
        ['o8', '我是官网上的吉祥物。', { gap: 0.3 }],
        ['o9', '语法省下的东西，是谁在背后补回来的？我们一起看。', { gap: 0.3 }],
      ],
    },
    {
      id: 'paren', chap: ['01', '括号去哪了'], lead: 2.1, tail: 1.1,
      cues: [
        ['a1', '多数语言里，调用函数都要写一对括号。', { gap: 0.3 }],
        // 画面：print("Hello")，括号里的内容亮起来
        ['a2', '比如 print("Hello")，括号里是它要打印的内容。', { tts: '比如print Hello，括号里是它要打印的内容。', gap: 0.5 }],
        // 画面：多数语言 print("Hello") 的括号被吉祥物擦掉
        ['a3', 'MiniScript 里，调用本身就是整条语句时，', { tts: 'Mini Script里，调用本身就是整条语句时，', gap: 0.15 }],
        ['a4', '括号可以省略。', { gap: 0.5 }],
        // 画面：print ceil(rnd * 10) 上，ceil 的括号亮起来
        ['a5', '但括号没有消失：调用嵌在别的算式里时，照样要写。', { gap: 0.4 }],
        ['a6', '比如这一行：最外层的 print 不写括号，', { tts: '比如这一航：最外层的print不写括号，', gap: 0.15 }],
        ['a7', '里面的 ceil 要写。', { tts: '里面的ceil要写。', gap: 0.7 }],
        // 画面：手册第 6 页（真实素材）上那句「except when the function call is the entire statement」
        ['a8', '括号省掉了，读代码的程序就得自己分辨：', { gap: 0.2 }],
        ['a9', '一个括号到底属于谁。', { gap: 0.3 }],
      ],
    },
    {
      id: 'space', chap: ['02', '一个空格'], lead: 2.1, tail: 1.1,
      cues: [
        ['c1', '回到开头那两行。', { gap: 0.4 }],
        // 画面：第一行里括号贴着 print，括线把它们圈成一次调用
        ['c2', '第一行，括号紧跟 print，是一次普通的调用，', { tts: '第一航，括号紧跟print，是一次普通的调用，', gap: 0.2 }],
        // 画面：终端打出 3，接着报错；吉祥物吓一跳
        ['c3', '打印出 3；后面的乘 2 没有东西可乘，报错。', { tts: '打印出三；后面的乘二没有东西可乘，报错。', gap: 0.6 }],
        // 画面：第二行的空格格亮起
        ['c4', '第二行，print 和括号之间多了一个空格。', { tts: '第二航，print和括号之间多了一个空格。', gap: 0.4 }],
        // 画面：括号从 print 身边挪到参数的位置
        ['c5', '这个空格让括号不再属于 print，而是参数的开头：', { tts: '这个空格让括号不再属于print，而是参数的开头：', gap: 0.2 }],
        // 画面：括号先算、再乘 2，6 交给 print；吉祥物开心
        ['c6', '括号先算，再乘 2，结果才是参数，打印出 6。', { tts: '括号先算，再乘二，结果才是参数，打印出六。', gap: 0.6 }],
        // 画面：开关只在最外层打开；放进 print 的参数里就关上
        ['c7', '而且这条规则只在语句的最外层成立。', { gap: 0.3 }],
      ],
    },
    {
      id: 'parse', chap: ['03', '谁在读代码'], lead: 2.1, tail: 1.1,
      cues: [
        // 画面：四个工位（切成记号 → 排成树 → 编成指令 → 执行指令），吉祥物带路
        ['e1', '读懂源代码的程序，统称为*解析程序*。', { gap: 0.4 }],
        ['e2', '从源代码到运行，要经过四步：', { gap: 0.2 }],
        ['e3', '切成记号，排成树，编成指令，最后执行指令。', { gap: 0.6 }],
        // 画面：吉祥物把开头那两行逐个字符切开
        ['e4', '第一步，把字符切成一个个*记号*。', { gap: 0.3 }],
        ['e5', '记号是代码里最小的、有意义的单位。', { gap: 0.5 }],
        // 画面：每张记号牌左侧的橙色小片＝它前面有空格
        ['e6', '每个记号还多带一个标记：它前面有没有空格。', { gap: 0.5 }],
        ['e7', '平时用不上，解析调用语句时，才靠它分辨括号属于谁。', { gap: 0.6 }],
        // 画面：记号排成一棵树
        ['e8', '第二步，把记号排成一棵树。', { gap: 0.4 }],
        // 画面：优先级表的小梯子（cs/LangConstants.cs 的 enum Precedence）
        ['e9', '谁先算、谁后算，靠的是一张优先级表。', { gap: 0.4 }],
        ['e10', '可省略括号的调用，这张表表达不了。', { gap: 0.5 }],
        // 画面：吉祥物拨开关
        ['e11', '解析程序只好加一个开关：', { gap: 0.2 }],
        ['e12', '读到语句最外层的表达式时打开，', { gap: 0.2 }],
        ['e13', '一进参数或括号里面，就关上。', { gap: 0.6 }],
        // 画面：回到开头那两行，逐行看空格标记与开关
        ['e14', '回到那两行。第一行，括号前面没有空格，', { tts: '回到那两航。第一航，括号前面没有空格，', gap: 0.2 }],
        ['e15', '开关不起作用，括号照旧跟着 print。', { tts: '开关不起作用，括号照旧跟着print。', gap: 0.5 }],
        ['e16', '第二行，括号前面有空格，开关又是打开的，', { tts: '第二航，括号前面有空格，开关又是打开的，', gap: 0.2 }],
        ['e17', '括号就成了参数的开头。', { gap: 0.3 }],
      ],
    },
    {
      id: 'vm', chap: ['04', '编成指令，再执行'], lead: 2.1, tail: 1.1,
      cues: [
        ['g1', '第三步把树编成指令，第四步由*虚拟机*执行。', { gap: 0.5 }],
        // 画面：miniscript -d 运行 print double(21) 的真实反汇编（out_07_pipeline.txt 的 p2）
        ['g2', '用调试模式运行 print double(21)：', { tts: '用调试模式运行print double二十一：', gap: 0.2 }],
        ['g3', '主程序 13 条，函数 double 6 条。', { tts: '主程序十三条，函数double六条。', gap: 0.5 }],
        // 画面：寄存器架 r0–r3；21 进 r1，乘 2 以后 r0 是 42
        ['g4', '*虚拟机*手边有几个小格子，叫*寄存器*。', { gap: 0.4 }],
        ['g5', '21 进了寄存器 r1，乘 2 以后 r0 是 42。', { tts: '二十一进了寄存器r一，乘二以后r零是四十二。', gap: 0.3 }],
        // 画面：终端打出 42
        ['g6', '函数返回，42 交给 print 打印出来。', { tts: '函数返回，四十二交给print打印出来。', gap: 0.3 }],
      ],
    },
    {
      id: 'end', chap: null, lead: 1.3, tail: 1.2,
      cues: [
        // 画面：开头那两行再摆出来；空格格与括线依次亮起
        ['i1', '回到开头的问题：一个空格，凭什么改变程序的意思？', { gap: 0.4 }],
        ['i2', '因为括号省掉以后，解析程序要靠空格来分辨它属于谁。', { gap: 0.6 }],
        ['i3', '语法能省到哪一步，取决于解析程序愿意替人分辨多少。', { gap: 0.3 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 1.2, tail: 0.5,
      cues: [
        ['credits', null, { pause: 9, credits: true }],   // 片尾名单：只上画面，不配旁白；名单取自 project.json 的 credits
      ],
    },
  ];
  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  // 带拉丁词的句子多数已在 cue 里写了 tts（去掉拉丁词两侧的空格）；这里的规则管其余的句子。
  const SAY = {
    zh: [
      [/MiniScript/g, 'Mini Script'],
      [/Pratt/g, '普拉特'],
      [/1\.x/g, '一点 x'],
      [/2\.0(?![.\d])/g, '二点零'],
      [/\br([0-9])\b/g, 'r $1'],
      // 「行」表示代码的一行时读 háng；只按具体的词替换
      [/一行一行/g, '一航一航'],
      [/上面一行/g, '上面一航'],
      [/下面一行/g, '下面一航'],
      [/第二行/g, '第二航'],
      [/第一行/g, '第一航'],
      [/这一行/g, '这一航'],
      [/两行/g, '两航'],
      [/每一行/g, '每一航'],
      [/(\d+) 行/g, '$1 航'],
    ],
    en: [],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  // 本稿的字幕自带句末标点（一句话拆成两条字幕时，前一半以逗号或冒号结尾）。已有标点就不再补句号，免得合成文本出现「。。」「，。」
  const punct = (s) => /[。？！，：；]$/.test(s.trim());
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' && !punct(strip(c[1])) ? '。' : ''));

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
