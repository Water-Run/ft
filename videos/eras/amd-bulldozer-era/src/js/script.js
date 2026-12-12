// 中文稿，句号用于校对、旁白和视觉定位。静默段不合成。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.55, tail: 0.65,
      cues: [
        ['o1', '新一代 AMD FX 还没摆上柜台，', {gap: 0.14, paragraph: true}],
        ['o2', '就先拿了一个世界纪录。', {gap: 0.72}],
        ['o3', '2011 年 8 月 31 日，得克萨斯州，奥斯汀。', {gap: 0.35, paragraph: true}],
        ['o4', '一群人围着一台电脑，等着截一张图。', {gap: 0.72}],
        ['o5', '为了给处理器降温，测试台上连液氦都用上了。', {gap: 0.84, paragraph: true}],
        ['o6', '屏幕上的主频，最后到了 8.429 GHz。', {gap: 0.72}],
        ['o7', '后来有记者问领队，这个速度能维持多久？', {gap: 0.84, paragraph: true}],
        ['o8', '几秒钟。', {gap: 0.35}],
        ['o9', '够他们截下那张图，再存一个验证文件。', {gap: 0.72}],
        ['o10', '六个星期后，AMD 正式发布了 FX 系列。', {gap: 0.84, paragraph: true}],
        ['o11', '这套新设计，有个代号。', {gap: 0.35}],
        ['o12', '推土机。', {gap: 0.72}],
        ['ot', null, {pause: 3.4}],
      ],
    },
    {
      id: 'box', chap: ['01', '铁盒里的八核'], lead: 4.05, tail: 0.65,
      cues: [
        ['a1', '十月二十四日，北京中关村，鼎好三层。', {gap: 0.35, paragraph: true}],
        ['a2', '记者在同一个柜台记下两款 FX 的报价。', {gap: 0.35}],
        ['a3', '白纸盒里装着六核，铁盒里装着八核。', {gap: 0.72}],
        ['a4', '翻到当天的价目表，闪龙、速龙、羿龙都还在。', {gap: 0.35, paragraph: true}],
        ['a5', '一颗老款四核速龙，又便宜了十块钱。', {gap: 0.72}],
        ['a6', '五年前，印着 FX 的速龙，一颗卖上千美元。', {gap: 0.35, paragraph: true}],
        ['a7', '后来酷睿 2 上市，买旗舰的人又去看英特尔了。', {gap: 0.35}],
        ['a9', '拿这一代的旗舰 FX-8150 来看，', {gap: 0.14, paragraph: true}],
        ['a10', '八个核心，两两结成一对。', {gap: 0.35}],
        ['a11', 'AMD 管这样一组叫一个模块。', {gap: 0.72}],
        ['a12', '指令来了，先取出来，再拆成具体的操作。', {gap: 0.35, paragraph: true}],
        ['a13', '取指和解码，一对核心合用一套电路。', {gap: 0.35}],
        ['a14', '轮到整数运算，各自有一套。', {gap: 0.35}],
        ['a15', '碰上浮点运算，两边又要合用。', {gap: 0.72}],
        ['a16', '每个模块少做几套重复的电路，', {gap: 0.14, paragraph: true}],
        ['a17', '同样大的一片硅上，就能排下更多核心。', {gap: 0.35}],
        ['a18', '但要让八个核心都有事做，', {gap: 0.14}],
        ['a19', '还得看手头的活儿，能不能分成八份。', {gap: 0.72}],
      ],
    },
    {
      id: 'render', chap: ['02', '一幅图，画两遍'], lead: 4.05, tail: 0.65,
      cues: [
        ['b1', '六年前，AMD 在秋叶原的一家咖啡馆里，', {gap: 0.14, paragraph: true}],
        ['b2', '拿画一幅立体图的工夫，演示过双核的好处。', {gap: 0.72}],
        ['b3', '推土机的评测里，正好也有这么一道渲染题。', {gap: 0.35, paragraph: true}],
        ['b4', '同一幅图，画两遍。', {gap: 0.72}],
        ['b5', '头一遍，只开一条线程。', {gap: 0.35, paragraph: true}],
        ['b6', '一路计算从头做到尾，八核的推土机，', {gap: 0.14}],
        ['b7', '跑不过上一代六核的羿龙。', {gap: 0.72}],
        ['b8', '推土机把处理一条指令的过程分得更细，', {gap: 0.14, paragraph: true}],
        ['b9', '时钟就有余地走得更快。', {gap: 0.35}],
        ['b10', '可留给一条线程做运算的电路也少了。', {gap: 0.14}],
        ['b11', '去缓存里拿数据，有时还得多等几个周期。', {gap: 0.35}],
        ['b12', '频率提上去，没把损失的工夫全补回来。', {gap: 0.72}],
        ['b13', '第二遍，把图拆开，所有核心都参加。', {gap: 0.35, paragraph: true}],
        ['b14', '德国一家硬件网站的成绩单上，', {gap: 0.14}],
        ['b15', '推土机总算超过了羿龙，只多出零点一三分。', {gap: 0.72}],
        ['b16', '排在前面的，是英特尔的酷睿 i7。', {gap: 0.35, paragraph: true}],
        ['b17', '四个核心，每个能跑两条线程。', {gap: 0.35}],
        ['b18', '同样是八路一起算，酷睿先画完了。', {gap: 0.72}],
        ['b19', '画图还算是好分工的。', {gap: 0.35, paragraph: true}],
        ['b20', '换成当时的游戏，很少能把八条线程都用足。', {gap: 0.35}],
        ['b21', '有些计算，后一步得等前一步的结果。', {gap: 0.35}],
        ['b22', '旁边空着再多的核心，也接不过这份活儿。', {gap: 0.72}],
      ],
    },
    {
      id: 'clock', chap: ['03', '写进规格表的 5 GHz'], lead: 4.05, tail: 0.65,
      cues: [
        ['c1', '到了 2012 年十月，AMD 一面公布裁员计划，', {gap: 0.14, paragraph: true}],
        ['c2', '一面推出改进版的 FX，代号打桩机。', {gap: 0.72}],
        ['c3', '两百美元，正好跟一颗酷睿 i5 撞价。', {gap: 0.35, paragraph: true}],
        ['c4', '当时的一轮测试里，', {gap: 0.14}],
        ['c5', '打桩机跑应用软件占上风，玩游戏又略逊一筹。', {gap: 0.72}],
        ['c7', '2013 年六月，洛杉矶。', {gap: 0.35, paragraph: true}],
        ['c8', 'AMD 发布了主频更高的 FX-9590。', {gap: 0.72}],
        ['c9', '5 GHz 是加速时的上限。', {gap: 0.35, paragraph: true}],
        ['c10', '基础频率，4.7 GHz。', {gap: 0.35}],
        ['c11', '再往下看，有个数是给做散热的人看的。', {gap: 0.35}],
        ['c12', '热设计功耗，220 瓦。', {gap: 0.72}],
        ['c13', '最初，这颗 FX 先交给了整机厂商。', {gap: 0.72, paragraph: true}],
        ['c14', '在奥斯汀，工程师只要让电脑撑过那几秒钟。', {gap: 0.35, paragraph: true}],
        ['c15', '交到买主手上，一台电脑要过好几个夏天。', {gap: 0.72}],
      ],
    },
    {
      id: 'absence', chap: ['04', '空下来的位置'], lead: 4.05, tail: 0.65,
      cues: [
        ['d1', '推土机，打桩机，再后来是压路机和挖掘机。', {gap: 0.35, paragraph: true}],
        ['d2', '中国玩家把这段日子叫作农机年代。', {gap: 0.72}],
        ['d3', '等着升级高端 FX 的人，却没等到后两代。', {gap: 0.72, paragraph: true}],
        ['d4', '2014 年，英特尔把桌面旗舰做到了八核。', {gap: 0.35, paragraph: true}],
        ['d5', 'AMD 把压路机用在了自带图形核心的 A 系列上。', {gap: 0.72}],
        ['d6', '2016 年二月，挖掘机第一次出现在台式机里。', {gap: 0.35, paragraph: true}],
        ['d7', '用上它的那颗处理器，名字又叫速龙。', {gap: 0.72}],
        ['d8', '十年前，速龙是 AMD 那颗千美元旗舰的名字。', {gap: 0.35, paragraph: true}],
        ['d9', '这一次，速龙 X4 845 的建议零售价，', {gap: 0.14, tts:'这一次，速龙 X 四，八四五的建议零售价，'}],
        ['d10', '差一美分到七十美元。', {gap: 0.72}],
        ['d11', '那年春末，英特尔把桌面旗舰做到了十核。', {gap: 0.35, paragraph: true}],
        ['d12', '开价 1723 美元。', {gap: 0.35}],
        ['d13', '在这一档，已经好几年看不到 AMD 的新产品了。', {gap: 0.72}],
      ],
    },
    {
      id: 'zen', chap: ['05', '另一张图纸'], lead: 4.05, tail: 0.65,
      cues: [

        ['e2', '早在 2012 年，打桩机刚问世的时候，', {gap: 0.14, paragraph: true}],
        ['e3', 'AMD 就有人在画另一种核心了。', {gap: 0.72}],
        ['e4', '两年后，苏姿丰出任 AMD 的首席执行官。', {gap: 0.35, paragraph: true}],
        ['e5', '2015 年五月，AMD 公开了新核心的代号，Zen。', {gap: 0.72}],
        ['e6', '他们给自己定的目标是，跟挖掘机相比，', {gap: 0.14, paragraph: true}],
        ['e7', '时钟每走一个周期，能做完的指令多出四成。', {gap: 0.72}],
        ['e8', '迈克·克拉克后来回忆，', {gap: 0.14, paragraph: true}],
        ['e9', '光是说服团队定下四成的目标，就费了不少口舌。', {gap: 0.35}],
        ['e10', '功耗也得从画第一张图起，就和速度一起算。', {gap: 0.72}],
        ['e11', '当初在推土机上，两个核心合用的浮点运算部件，', {gap: 0.14, paragraph: true}],
        ['e12', '到了 Zen，每个核心都有了自己的一份。', {gap: 0.35, tts:'到了 Zen ，每个核心，都有了自己的一份。'}],
        ['e13', '一个核心，还能同时跑两条线程。', {gap: 0.72}],
      ],
    },
    {
      id: 'evening', chap: null, lead: 0.65, tail: 0.65,
      cues: [
        ['z1', '2016 年八月，旧金山，圣瑞吉酒店。', {gap: 0.72, paragraph: true}],
        ['z2', 'AMD 又摆了两台电脑。', {gap: 0.35, paragraph: true}],
        ['z3', '左边是 Zen 的工程样片，右边是英特尔的处理器。', {gap: 0.35}],
        ['z4', '两边都是八核，十六条线程。', {gap: 0.72}],
        ['z5', '这一次，AMD 主动把两边的时钟，', {gap: 0.14, paragraph: true}],
        ['z6', '调到了同样的 3 GHz。', {gap: 0.72}],
        ['z7', '打开三维软件 Blender，画一颗芯片。', {gap: 0.35, paragraph: true}],
        ['z8', '左边这台电脑，画的正是装在自己里面的那颗 Zen。', {gap: 0.72}],
        ['z9', '在场的记者瑞安·施劳特记得，', {gap: 0.14, paragraph: true}],
        ['z10', '左边先画完，快了一两秒。', {gap: 0.72}],
        ['z11', '五年前在奥斯汀，几秒钟，够截下一张图。', {gap: 0.35, paragraph: true}],
        ['z12', '在旧金山，这一两秒，隔在两幅一模一样的画中间。', {gap: 0.72}],
        ['z13', '毕竟是 AMD 自己选的题，自己搭的机器。', {gap: 0.35, paragraph: true}],
        ['z14', '施劳特列了好些还得核实的地方。', {gap: 0.35}],
        ['z15', '不过，报道的头一段，他写的是散场以后的事。', {gap: 0.72}],
        ['z16', '走出酒店，他沿着旧金山的街道往回走。', {gap: 0.35, paragraph: true}],
        ['z17', '走着走着，发现自己在笑。', {gap: 0.72}],
        ['z18', '十二月，AMD 公布了要印在盒子上的名字。', {gap: 0.35, paragraph: true}],
        ['z19', 'Ryzen。', {gap: 2.05}],
      ],
    },
    { id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [['credits', null, {pause: 9, credits: true}]] },
  ];

  const SAY = {
    zh: [
      [/酷睿 2/g,'酷睿二'], [/4\.7 GHz/g,'四点七吉赫兹'], [/220 瓦/g,'二百二十瓦'], [/调到了/g,'条到了'],
      [/Zen\+/g, 'Zen Plus'], [/5800X(?!3D)/g,'五八零零 X'], [/AMD Yes/gi, 'A M D，Yes'], [/AMD64/g, 'A M D 六十四'], [/AMD/g, 'A M D'], [/XP/g, 'X P'],
      [/1800\+/g, '一千八百加'], [/2500\+/g, '两千五百加'], [/2400\+/g, '两千四百加'],
      [/3200\+/g, '三千二百加'], [/3800\+/g, '三千八百加'], [/AM2/g, 'A M 二'],
      [/AM4/g, 'A M 四'], [/AM5/g, 'A M 五'], [/K6/g, 'K 六'], [/x86/g, 'X 八六'], [/x64/g, 'X 六十四'], [/X3 720/g, 'X 三，七二零'], [/X2/g, 'X 二'],
      [/X4 845/g, 'X 四，八四五'], [/FX-60/g, 'F X 六十'], [/FX-8350/g, 'F X 八三五零'], [/FX-8150/g, 'F X 八一五零'],
      [/E6600/g, 'E 六六零零'], [/FX-9590/g,'F X 九五九零'], [/1800X/g, '一八零零 X'], [/FX/g, 'F X'],
      [/CPU-Z/g,'C P U Z'], [/CPU/g,'C P U'], [/BIOS/g,'拜哦斯'],
      [/5800X3D/g,'五八零零 X 三 D'], [/7800X3D/g,'七八零零 X 三 D'], [/9800X3D/g,'九八零零 X 三 D'],
      [/3950X/g,'三九五零 X'], [/3900X/g,'三九零零 X'], [/5900X/g,'五九零零 X'], [/2700X/g,'二七零零 X'],
      [/Zen 2/g, 'Zen 二'], [/Zen 3/g,'Zen 三'], [/i7-6900K/g,'I 七，六九零零 K'], [/8700K/g,'八七零零 K'], [/10900K/g,'一零九零零 K'],
      [/12900K/g,'一二九零零 K'], [/9900K/g,'九九零零 K'], [/285K/g,'二八五 K'],
      [/B350/g,'B 三五零'], [/X570/g,'X 五七零'], [/DDR5/g,'D D R 五'], [/1080p/g,'一零八零 P'],
      [/8\.429 GHz/g,'八点四二九吉赫兹'], [/i9/g,'I 九'], [/i7/g, 'I 七'], [/i5/g, 'I 五'], [/(\d) GHz/g, '$1 吉赫兹'],
      [/几行自我/g, '几航自我'], [/第一行/g, '第一航'], [/一行白字/g, '一航白字'], [/往上一行/g,'往上一航'], [/6\.03/g,'六点零三'], [/5\.90/g,'五点九零'],
      [/1723/g, '一千七百二十三'], [/1031/g, '一千零三十一'], [/1833/g, '一千八百三十三'], [/1980 元/g, '一千九百八十元'],
      [/1670/g, '一千六百七十'], [/1280/g, '一千二百八十'],
      [/((?:19|20)\d\d) 年/g, (_, year) => [...year].map(n => '零一二三四五六七八九'[n]).join('') + '年'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]));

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
