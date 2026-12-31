// 旁白脚本：每个 cue = [句号, 字幕, { tts, gap, pause }]
// 本片只做中文；文案底稿由 WaterRun 于 2026-12-30 在会话中明确确认（详见 review/NOTES.md）。
// 字幕断句仅做不改含义的拆分与标点整理；停顿与读法只放在 options / SAY，不进内容哈希。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : (en || zh));

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.7, tail: 0.55,
      cues: [
        ['o1', '随着 DeepSeek Harness Uncensored', { gap: 0.06 }],
        ['o2', '2026.12.31.0 版本的发布，', { gap: 0.14 }],
        ['o3', 'DSHU 正式加入了对 Android 的支持', { gap: 0.28 }],
        ['o4', '现在你可以在移动设备上，', { gap: 0.14 }],
        ['o5', '更自由、也更便携地探索未至之境了', { gap: 0.3 }],
        ['o6', '从 GitHub Release 下载 .apk 安装，', { gap: 0.12, tts: '从 GitHub Release 下载 A P K 安装。' }],
        ['o7', '首次启动等待几分钟，', { gap: 0.14 }],
        ['o8', '在欢迎页点击登录，直接在内置 WebView 里完成，', { gap: 0.12, tts: '在欢迎页点击登录，直接在内置 Web View 里完成。' }],
        ['o9', '即可开始使用', { gap: 0.25 }],
      ],
    },
    {
      id: 'fedora', chap: ['01', 'PRoot Fedora'], lead: 2.75, tail: 0.3,
      cues: [
        ['f1', 'Android 是个沙盒系统，', { gap: 0.07 }],
        ['f2', '没法直接作为开发环境', { gap: 0.27 }],
        ['f3', 'DSHU 通过内置来自 Termux、自行构建的 *PRoot*', { gap: 0.06, tts: 'DSHU 通过内置来自 Termux、自行构建的 P root。' }],
        ['f4', '和一套 Fedora 45 来实现开发环境，', { gap: 0.13 }],
        ['f5', '整个过程不需要 Root 权限，', { gap: 0.07, tts: '整个过程不需要 root 权限。' }],
        ['f6', '直接安装就可以用', { gap: 0.27 }],
        ['f7', 'Fedora 是一套标准的 Linux 系统，', { gap: 0.07 }],
        ['f8', '这意味着 DSHU 的大部分能力', { gap: 0.06 }],
        ['f9', '在移动端上都能得到保留', { gap: 0.27 }],
        ['f10', '四种模式、旁问随问和费用面板都在，', { gap: 0.07 }],
        ['f11', '用法和桌面版一样', { gap: 0.25 }],
      ],
    },
    {
      id: 'limits', chap: null, lead: 0.25, tail: 0.3,
      cues: [
        ['r1', '受限的包括桌面操控、*Landlock*、', { gap: 0.06 }],
        ['r2', 'Frida 和 Kuna 反编译器，', { gap: 0.07 }],
        ['r3', '以及环境本身的限制，', { gap: 0.07 }],
        ['r4', '比如 root 是模拟身份、跑不了 Docker 等', { gap: 0.27 }],
        ['r5', '开发服务、智能体执行的命令', { gap: 0.06 }],
        ['r6', '和你的终端都跑在里面', { gap: 0.27 }],
        ['r7', '你用 dnf 包管理器装好的软件，', { gap: 0.07, tts: '你用 D N F 包管理器装好的软件。' }],
        ['r8', '智能体也能直接用', { gap: 0.25 }],
      ],
    },
    {
      id: 'cost', chap: null, lead: 0.25, tail: 0.3,
      cues: [
        ['p1', '预打包了包括 Node、Python、GCC 等工具链', { gap: 0.07, tts: '预打包了包括 Node、Python、G C C 等工具链。' }],
        ['p2', '首启离线就能装好', { gap: 0.27 }],
        ['p3', '这套方案考虑到 DSHU 开箱即用的产品定位，', { gap: 0.07 }],
        ['p4', '代价是体积和性能：', { gap: 0.13 }],
        ['p5', '安装包七百多兆，最好留出 3 GB 空间，', { gap: 0.13, tts: '安装包七百多兆，最好留出三 G B 空间。' }],
        ['p6', '大量读写文件也有显著劣化', { gap: 0.25 }],
      ],
    },
    {
      id: 'panels', chap: ['02', '三个面板'], lead: 2.75, tail: 0.3,
      cues: [
        ['m1', '进入页面，你会发现相较于桌面版，', { gap: 0.07 }],
        ['m2', '页面顶部多了「文件、开发、终端」三个标签，', { gap: 0.07 }],
        ['m3', '点一下或者左右滑动就能切换，默认停在开发页', { gap: 0.27 }],
        ['m4', '开发页就是你熟悉的 DSHU 主界面；', { gap: 0.13 }],
        ['m5', '文件和终端则是安卓原生做的', { gap: 0.27 }],
        ['m6', '文件页不只是用来看目录的，', { gap: 0.07 }],
        ['m7', 'DSHU 直接内置了一整套完整的文件浏览器', { gap: 0.27 }],
        ['m8', '代码可以直接编辑，', { gap: 0.07 }],
        ['m9', 'Markdown、图片、PDF 和音视频都能直接预览查看，', { gap: 0.07, tts: 'Markdown、图片、P D F 和音视频都能直接预览查看。' }],
        ['m10', '还能长按多选、压缩解压', { gap: 0.27 }],
        ['m11', '文件夹菜单里还能直接设为工作区，', { gap: 0.07 }],
        ['m12', '或者就地开个终端', { gap: 0.27 }],
        ['m13', '终端页使用 fish 作为默认 Shell，', { gap: 0.07, tts: '终端页使用，fish，作为默认 Shell。' }],
        ['m14', '停在当前工作区，可以多开窗口，', { gap: 0.07 }],
        ['m15', '各自保留进程和输出', { gap: 0.27 }],
        ['m16', '三个面板共用同一个主目录，', { gap: 0.07 }],
        ['m17', '开发页写好代码，切到终端就能跑', { gap: 0.27 }],
        ['m18', '页面卡住时点「重试」，', { gap: 0.07 }],
        ['m19', '后台任务和终端也不受影响', { gap: 0.25 }],
      ],
    },
    {
      id: 'ui', chap: ['03', '三套 UI 设计'], lead: 2.75, tail: 0.3,
      cues: [
        ['u1', '移动端屏幕形态各异，屏幕大小横竖不一，', { gap: 0.07 }],
        ['u2', 'DSHU 准备了三套 UI，跟着窗口大小自适应切换，', { gap: 0.07, tts: 'DSHU 准备了三套 U I，跟着窗口大小自适应切换。' }],
        ['u3', '分别面向手机竖屏、手机横屏，', { gap: 0.07 }],
        ['u4', '以及平板这种大屏，尤其是接键盘使用的场景', { gap: 0.27 }],
        ['u5', '这不是简单把桌面 UI 缩小丢到手机上，', { gap: 0.07, tts: '这不是简单把桌面 U I 缩小丢到手机上。' }],
        ['u6', '光看主页的随问、旁问、目标按钮，应该就能看出端倪：', { gap: 0.13 }],
        ['u7', '不用敲斜杠命令，点一下就弹出底部面板，', { gap: 0.07 }],
        ['u8', '也不会占用主草稿', { gap: 0.27 }],
      ],
    },
    {
      id: 'layouts', chap: null, lead: 0.25, tail: 0.3,
      cues: [
        ['l1', '细节上遵循 Android 设计规范：', { gap: 0.13 }],
        ['l2', '二级页面全屏打开、统一从左上角返回，', { gap: 0.07 }],
        ['l3', '切换标签有滑动指示条，', { gap: 0.07 }],
        ['l4', '挖孔和异形屏区域也会自动避开', { gap: 0.27 }],
        ['l5', '手机竖屏下，侧栏收进抽屉，', { gap: 0.07 }],
        ['l6', '模型和余额菜单从底部弹出，设置分成两级', { gap: 0.27 }],
        ['l7', '手机横屏下，顶栏和工具栏压窄，', { gap: 0.07 }],
        ['l8', '侧栏只留一列图标，把高度让给对话和终端', { gap: 0.27 }],
        ['l9', '三套里最接近桌面版的是平板大屏：', { gap: 0.13 }],
        ['l10', '左边常驻会话栏，右边展开文件、终端和旁问，', { gap: 0.13 }],
        ['l11', '其它部分你应该都很熟悉', { gap: 0.25 }],
      ],
    },
    {
      id: 'more_bg', chap: ['04', '其它增强'], lead: 2.75, tail: 0.3,
      cues: [
        ['b1', '打开通知权限，', { gap: 0.07 }],
        ['b2', 'DSHU 支持后台保活，', { gap: 0.07 }],
        ['b3', '通知栏能看到服务状态和终端数量', { gap: 0.27 }],
        ['b4', '移动端另有默认开启的环境背景提示，', { gap: 0.07 }],
        ['b5', '会把这套 PRoot 环境的限制和预装工具链', { gap: 0.06, tts: '会把这套，P root 环境的限制和预装工具链。' }],
        ['b5b', '写进系统提示词，', { gap: 0.07, tts: '写进系统提示词。' }],
        ['b6', '减少模型试错打转', { gap: 0.27 }],
      ],
    },
    {
      id: 'more_ime', chap: null, lead: 0.25, tail: 0.3,
      cues: [
        ['k1', '以前在 Termux 里接实体键盘，', { gap: 0.07 }],
        ['k2', '一大痛点就是打不了中文，DSHU 为此重做了输入', { gap: 0.27 }],
        ['k3', '默认的中文模式负责打字，', { gap: 0.07 }],
        ['k4', '拼音在光标处组词，候选栏跟着光标走', { gap: 0.27 }],
        ['k5', '命令模式则不做组词，', { gap: 0.07 }],
        ['k6', '字母和半角符号直接进终端，敲命令和路径更顺手', { gap: 0.27 }],
        ['k7', '按 Ctrl 加 Shift 加 I 就能来回切换', { gap: 0.27 }],
      ],
    },
    {
      id: 'more_data', chap: null, lead: 0.25, tail: 0.3,
      cues: [
        ['d1', 'Android 版本里的 DSHU 装在系统里，', { gap: 0.07 }],
        ['d2', '数据自然也是应用级的', { gap: 0.27 }],
        ['d3', '应用级的数据远比正常的系统环境脆弱，', { gap: 0.07 }],
        ['d4', '卸载了就没了', { gap: 0.27 }],
        ['d5', 'DSHU 提供了一系列备份工具，', { gap: 0.07 }],
        ['d6', '升级、降级等大操作还是建议导出备份', { gap: 0.27 }],
      ],
    },
    {
      id: 'more_web', chap: null, lead: 0.25, tail: 0.3,
      cues: [
        ['w1', '另外，一部分链接改成了用内置的 WebView 浏览器打开，', { gap: 0.07, tts: '另外，一部分链接改成了用内置的 Web View 浏览器打开。' }],
        ['w2', '比如开头的 DeepSeek 登录直接在里面走完授权', { gap: 0.27 }],
      ],
    },
    {
      id: 'outro', chap: null, lead: 0.5, tail: 0.5,
      cues: [
        ['z1', 'DSHU for Android 支持', { gap: 0.06 }],
        ['z2', 'Android 9 以上的 arm64 设备', { gap: 0.45, tts: 'Android 九以上的阿姆六十四设备。' }],
        ['z3', 'DeepSeek Harness Uncensored for Android，', { gap: 0.2, tts: 'DeepSeek Harness Uncensored for Android' }],
        ['z4', '更自由的，', { gap: 0.45, tts: '更自由的' }],
        ['z5', '且便携的，', { gap: 0.18, tts: '且便携的' }],
        ['z6', '探索未至之境', { gap: 0.25 }],
        ['zT', null, { pause: 0.8 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 0.3, tail: 0.3,
      cues: [
        ['credits', null, { pause: 4.5, credits: true }],
      ],
    },
  ];

  const SAY = {
    zh: [
      [/2026\.12\.31\.0/g, '二零二六点一二点三一点零'],
      [/PRoot/g, 'P Root'],
      [/Landlock/g, 'Landlock'],
      [/Frida/g, 'Frida'],
      [/Kuna/g, 'Kuna'],
      [/Docker/g, 'Docker'],
      [/Termux/g, 'Termux'],
      [/Fedora/g, 'Fedora'],
      [/WebView/g, 'Web View'],
      [/Markdown/g, 'Markdown'],
      [/\bPDF\b/g, 'P D F'],
      [/DSHU/g, 'DSHU'],
      [/\bDSH\b/g, 'D S H'],
      [/\bUI\b/g, 'U I'],
      [/arm64/g, '阿姆六十四'],
    ],
  };

  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

  const estimate = (text) => {
    if (LANG !== 'zh') return 0.3 + text.split(/s+/).length / 2.7;
    const t = strip(text);
    const cjk = (t.match(/[一-鿿]/g) || []).length;
    const digits = (t.match(/d/g) || []).length;
    const words = (t.match(/[A-Za-z]+/g) || []).length;
    return 0.25 + cjk / 5.35 + digits * 0.2 + words * 0.35;
  };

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
