// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 只做中文：字幕直接写字符串。tts、gap、章节标题同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 10, credits: true }]；不写入旁白正文，不设置 tts。名单由 scenes/s6_credits.js 从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  // 第 7 稿（2026-12-06）：策划者看过预览 r2 之后要求「整个推导重做, 文案最好控制在3:30-4:30, 不要询问我自己修改, 到好的切入点」。
  // - 整条推导收成一条线：一个空格 → 省掉括号 → 解析程序怎么分辨 → 指令和寄存器 → 语法能省到哪一步。
  // - 删去：用途与嵌入、代码块用关键字、减号的空格规则、关键字墙之外的版本背景、print "Hi" 的 7 条指令等；理由见 review/NOTES.md「第 7 稿交审说明」。
  // - 章节：开场、01 括号去哪了、02 一个空格、03 解析程序怎么分辨、04 指令和寄存器、结尾、片尾。句号按场景顺次重排。
  // - 事实依据按句号记在 research/FACTS.md 的「第 7 稿」一节；每一句都能在第 1–6 稿已核的条目里找到。
  // - 带拉丁词的句子把读法写进 tts：合成时拉丁词两侧的空格会变成多余的停顿（第 6 稿修订的 c8、f5 遇到过）。
  // 第 6 稿及之前的稿本说明见 review/NOTES.md；旧稿的导出文件仍在 review/ 下，按内容哈希命名。
  const RAW = [
    {
      id: 'open', chap: null, lead: 0.8, tail: 1.3,
      cues: [
        // 画面：黑板上写着片名；吉祥物跳进来，指着官网首页的截图
        ['o1', '*MiniScript* 是一门脚本语言，2017 年发布。', { tts: 'Mini Script是一门脚本语言，二零一七年发布。', gap: 0.3 }],
        // 画面：手册封面的真实渲染，署名一行露出来
        ['o2', '它的设计者是 Joe Strout。', { tts: '它的设计者是Joe Strout。', gap: 0.5 }],
        // 画面：吉祥物把封面上那句话指给观众看
        ['o3', '它的手册封面上印着一句话：', { gap: 0.2 }],
        ['o4', '世界上最容易的计算机语言。', { gap: 0.6 }],
        // 画面：两行代码上下排开，多出的那个空格用橙色空格格画出来
        ['o5', '但下面两行代码，只差一个空格，结果却不相同。', { tts: '但下面两航代码，只差一个空格，结果却不相同。', gap: 0.4 }],
        // 画面：真实的运行输出：第一行先打出 3，再报错
        ['o6', '上面一行先打印 3，然后报错；', { tts: '上面一航先打印三，然后报错；', gap: 0.2 }],
        // 画面：第二行打出 6
        ['o7', '下面一行打印 6。', { tts: '下面一航打印六。', gap: 0.6 }],
        // 画面：吉祥物用教鞭点住那个空格，头顶冒出问号
        ['o8', '一个空格，为什么能改变程序的意思？', { gap: 0.5 }],
        // 画面：官网首页的标志图（真实素材）与重绘的讲解角色并排
        ['o9', '带路的，是官网上的吉祥物。', { gap: 0.3 }],
      ],
    },
    {
      id: 'paren', chap: ['01', '括号去哪了'], lead: 2.3, tail: 1.3,
      cues: [
        // 画面：黑板上 21 个关键字与三种控制结构
        ['a1', '它确实很小：关键字 21 个，控制结构只有三种。', { tts: '它确实很小：关键字二十一个，控制结构只有三种。', gap: 0.4 }],
        ['a2', '规则少不等于容易，要看写出来是什么样。', { gap: 0.6 }],
        // 画面：多数语言 print("Hello") 的括号被吉祥物擦掉
        ['a3', '多数语言调用函数都要写括号；', { gap: 0.2 }],
        ['a4', 'MiniScript 里，调用是整条语句时，可以不写括号。', { tts: 'Mini Script里，调用是整条语句时，可以不写括号。', gap: 0.5 }],
        // 画面：print ceil(rnd * 10) 上，ceil 的括号亮起来
        ['a5', '但调用嵌在别的表达式里时，仍然要写括号。', { gap: 0.4 }],
        ['a6', '比如这一行：最外层的 print 不写括号，', { tts: '比如这一行：最外层的print不写括号，', gap: 0.2 }],
        ['a7', '里面的 ceil 要写。', { tts: '里面的ceil要写。', gap: 0.7 }],
        // 画面：手册第 6 页（真实素材）上那句「except when the function call is the entire statement」
        ['a8', '括号省掉了，读代码的程序就得自己分辨：', { gap: 0.2 }],
        ['a9', '一个括号到底属于谁。', { gap: 0.3 }],
      ],
    },
    {
      id: 'space', chap: ['02', '一个空格'], lead: 2.3, tail: 1.3,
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
      id: 'parse', chap: ['03', '解析程序怎么分辨'], lead: 2.3, tail: 1.3,
      cues: [
        // 画面：官网「命令行」页的版本历史（真实素材）里 2.0 那一行
        ['e1', '2.0 版在 2026 年 10 月发布，实现整个重写过。', { tts: '二点零版在二零二六年十月发布，实现整个重写过。', gap: 0.5 }],
        ['e2', '读懂源代码的程序，统称为*解析程序*。', { gap: 0.4 }],
        // 画面：四个工位（切成记号 → 排成树 → 编成指令 → 执行指令），吉祥物带路
        ['e3', '从源代码到运行，要经过四步：', { gap: 0.2 }],
        ['e4', '切成记号，排成树，编成指令，最后执行指令。', { gap: 0.6 }],
        // 画面：吉祥物把开头那两行逐个字符切开
        ['e5', '第一步是*词法分析*，把字符切成一个个记号。', { gap: 0.4 }],
        // 画面：每张记号牌左侧的橙色小片＝它前面有空格
        ['e6', '每个记号还多带一个标记：它前面有没有空格。', { gap: 0.5 }],
        ['e7', '解析调用语句时，才靠这个标记分辨括号属于谁。', { gap: 0.6 }],
        // 画面：记号排成一棵树
        ['e8', '第二步是*语法分析*，把记号排成一棵树。', { gap: 0.4 }],
        ['e9', 'MiniScript 用的是 *Pratt 解析器*，', { tts: 'Mini Script用的是普拉特解析器，', gap: 0.2 }],
        // 画面：优先级表的小梯子（cs/LangConstants.cs 的 enum Precedence）
        ['e10', '核心是一张优先级表。', { gap: 0.5 }],
        ['e11', '可省略括号的调用，这张表表达不了。', { gap: 0.4 }],
        // 画面：吉祥物拨开关
        ['e12', '解析程序只好加一个开关：', { gap: 0.2 }],
        ['e13', '读到语句最外层的表达式时打开，', { gap: 0.2 }],
        ['e14', '一进参数或括号里面，就关上。', { gap: 0.6 }],
        // 画面：回到开头那两行，第二行的空格在这里被分辨
        ['e15', '开头第二行那个空格，就是在这里被分辨的。', { gap: 0.3 }],
      ],
    },
    {
      id: 'vm', chap: ['04', '指令和寄存器'], lead: 2.3, tail: 1.3,
      cues: [
        ['g1', '第三步把树编成指令，第四步由*虚拟机*执行。', { gap: 0.5 }],
        // 画面：miniscript -d 运行 print double(21) 的真实反汇编（out_07_pipeline.txt 的 p2）
        ['g2', '用调试模式运行 print double(21)：', { tts: '用调试模式运行print double二十一：', gap: 0.2 }],
        ['g3', '主程序 13 条，函数 double 6 条。', { tts: '主程序十三条，函数double六条。', gap: 0.5 }],
        // 画面：寄存器架 r0–r3；21 进 r1，乘 2 以后 r0 是 42
        ['g4', '21 进了*寄存器* r1，乘 2 以后 r0 是 42。', { tts: '二十一进了寄存器r一，乘二以后r零是四十二。', gap: 0.3 }],
        // 画面：终端打出 42
        ['g5', '函数返回，42 交给 print 打印出来。', { tts: '函数返回，四十二交给print打印出来。', gap: 0.3 }],
      ],
    },
    {
      id: 'end', chap: null, lead: 1.6, tail: 1.3,
      cues: [
        ['i1', '回到开头的问题。', { gap: 0.4 }],
        ['i2', 'MiniScript 的容易，来自一条设计上的决定：', { tts: 'Mini Script的容易，来自一条设计上的决定：', gap: 0.2 }],
        ['i3', '调用本身就是整条语句时，不写括号。', { gap: 0.6 }],
        // 画面：吉祥物把「分辨」那块活儿从「写代码的人」推到「写解析器的人」那边
        ['i4', '这没有让解析程序少做事，', { gap: 0.2 }],
        ['i5', '只是把分辨的工作，从写代码的人那里，', { gap: 0.2 }],
        ['i6', '挪到了写解析器的人那里。', { gap: 0.5 }],
        // 画面：空格标记与开关各亮一次；开头那两行的结果再翻一遍
        ['i7', '词法分析多带一个空格标记，解析器多一个开关。', { gap: 0.6 }],
        ['i8', '语法能省到哪一步，', { gap: 0.2 }],
        ['i9', '取决于解析程序愿意替人分辨多少东西。', { gap: 0.3 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 1.4, tail: 0.6,
      cues: [
        ['credits', null, { pause: 10, credits: true }],   // 片尾名单：只上画面，不配旁白；名单取自 project.json 的 credits（10 秒：按正文同等的可读标准把名单读完）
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
