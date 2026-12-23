// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// - 多语言时字幕写成 { zh: '…', en: '…' }；只有一种语言时直接写字符串。tts、gap、章节标题同理
// - 字幕里 *词* 标出术语（字幕上显示为强调），只为加重语气的词不标；术语第一次出现的那句说完时，画面上要有 data-gloss="词" 的注解（scan.js 的 GLOSS）
// - tts 缺省时由字幕按 SAY 表换成读法（字幕写正式拼写，读法只放在 SAY 表或 tts 字段）
// - gap：该句结束到下一句开始的停顿（秒，缺省 0.3）；pause：无旁白的纯画面停顿（标题、转场）
// - 片尾署名只上画面：['credits', null, { pause: 6.4, credits: true }]；不写入旁白正文，不设置 tts。名单由 scenes/s9_credits.js 从 project.json 读取。
// - 每章一个 scene：chap [编号, 标题]（null 表示没有章节卡）、lead 章节卡时长、tail 章末留白
// 语言：浏览器取 ?lang=，Node 取环境变量 VLANG；缺省为 zh。浏览器与 Node 共用本文件（工具读它排时间线）。
// 翻译以中文为底本：先定中文，再译其他语言；各语言的句号一一对应，时间轴各自排布。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);            // 画面里的文字：tr('中文', 'English')

  const RAW = [
    {
      id: 'open', chap: null, lead: 1.0, tail: 0.5,
      cues: [
        ['o1', '现在市面上的 Coding Agent，多得数不过来', { gap: 0.4 }],
        ['o2', 'Claude Code、Codex、OpenCode', { gap: 0.2 }],
        ['o2b', '还有 MiMo Code、Codewhale 这样小众一些的', { gap: 0.7 }],
        ['o3', '但他们中的大多数，都要现代的 Windows', { gap: 0.3 }],
        ['o3b', '往往还得是 Windows 10 1809 以上', { gap: 1.5 }],
        ['o4', '作为一个习惯指挥 Agent 操作电脑的现代人', { gap: 0.25 }],
        ['o5', '每当回到老旧的 Windows 环境', { gap: 2.1 }],
        ['o5b', '比如国内保有量还不小的 Win7', { gap: 0.2 }],
        ['o5c', '甚至连现代 HTTPS 都不全的 Vista、XP', { gap: 1.2 }],
        ['o6', '一手手机聊天拍屏，一手古法手动操作', { gap: 0.35 }],
        ['o6b', '未免有些过于反古了', { gap: 0.8 }],
        ['oT', null, { pause: 1.2 }],
      ],
    },
    {
      id: 'what', chap: ['01', 'Yet Another Coding Agent'], lead: 3.1, tail: 0.6,
      cues: [
        ['w1', 'yaca，Yet Another Coding Agent', { gap: 3.1 }],
        ['w2', '就和这个 30 年前的命名方式所暗示的一样', { gap: 0.2 }],
        ['w2b', 'yaca 面向的，正是老旧的 Windows', { gap: 0.7 }],
        ['w3', '一个 6.8 MB 的 exe，包含所需要的一切', { gap: 2.0 }],
        ['w4', '双击打开，配好模型，立刻开箱即用', { gap: 2.2 }],
        ['w5', '连 HTTPS 要用的 TLS 和根证书，也一并带上了', { gap: 0.8 }],
        ['w5b', '系统自带的那一套有多旧，都不影响', { gap: 1.4 }],
        ['w6', '要留意的，倒是老机器的时间', { gap: 0.3 }],
        ['w6b', '主板电池没电的，一开机可能又回到了 2000 年', { gap: 0.6 }],
        ['w6c', '在它看来，如今的证书都还没有生效', { gap: 0.8 }],
        ['w6d', '所以用之前，先把时间校准', { gap: 1.4 }],
      ],
    },
    {
      id: 'task', chap: ['02', '在 2008 上干活'], lead: 3.1, tail: 0.6,
      cues: [
        ['t1', '这是一台 Windows Server 2008', { gap: 0.25 }],
        ['t1b', '和 Vista 是同一代的系统', { gap: 2.3 }],
        ['t2', '上面有个备份失败了，只留下一份日志', { gap: 0.9 }],
        ['t3', '把日志所在的目录拖到 yaca.exe 上', { gap: 0.2 }],
        ['t3b', '它就在这个目录里干活', { gap: 0.5 }],
        ['t4', '然后直接问，备份为什么失败了', { gap: 0.8 }],
        ['t5', 'yaca 自己去读了 backup.log', { gap: 0.4 }],
        ['t6', '第二行写着，访问 orders.zip 被拒绝', { gap: 0.3 }],
        ['t6b', '一秒之后，备份就停了', { gap: 4.4 }],
        ['t7', '当然，只有三行的日志，自己看一眼也就知道了', { gap: 0.3 }],
        ['t7b', '换成三万行，你大概就不想自己看了', { gap: 1.75 }],
        ['t8', '真要动手改东西，有四种权限模式', { gap: 0.4 }],
        ['t9', '默认是 Std，用起来有点像自动审批', { gap: 0.4 }],
        ['t10', 'Readonly，只看不动', { gap: 0.4 }],
        ['t11', 'Yolo，实际上可能最常用的模式', { gap: 0.25 }],
        ['t11b', '相信你知道其中的风险', { gap: 0.5 }],
        ['t12', '还有 User，规则由你自己定', { gap: 0.5 }],
      ],
    },
    {
      id: 'lua', chap: ['03', '不和 CMD 搏斗'], lead: 3.1, tail: 0.6,
      cues: [
        ['l1', '老 Windows 上，Agent 最难受的其实是命令行', { gap: 0.5 }],
        ['l2', 'Win7 自带的 PowerShell，还停在 2.0', { gap: 0.25 }],
        ['l2b', 'XP 上，通常连 PowerShell 都没有', { gap: 0.4 }],
        ['l3', '剩下的，就只有快 40 年前的 CMD 了', { gap: 1.3 }],
        ['l4', '与其让模型和 CMD 搏斗', { gap: 2.4 }],
        ['l4b', '不如直接给它一个完整的 Lua 解释器', { gap: 0.6 }],
        ['l5', '计数、解析、批量处理，写一段 Lua 就在本机跑完', { gap: 0.9 }],
        ['l6', 'SQLite、正则、CSV、JSON 的库，也都备好了', { gap: 0.8 }],
        ['l7', '注册表、服务、事件日志，也查得到', { gap: 1.0 }],
        ['l8', '比如统计一个月里，每天备份失败了几次', { gap: 3.0 }],
        ['l8b', '没必要按 token 付费，请模型数数', { gap: 0.55 }],
      ],
    },
    {
      id: 'stack', chap: ['04', 'C + Lua'], lead: 3.1, tail: 0.6,
      cues: [
        ['c1', 'yaca 自己，也是用 C 和 Lua 写的', { gap: 0.5 }],
        ['c2', '贴着 Windows 的那一层是 C', { gap: 0.25 }],
        ['c2b', '窗口、网络、进程，都在这里', { gap: 0.4 }],
        ['c3', '往上的界面逻辑、对话和 Agent，全是 Lua', { gap: 0.7 }],
        ['c4', '最后用 LuaInstaller 打包，连解释器一起', { gap: 0.2 }],
        ['c4b', '变成你看到的这一个 exe', { gap: 2.3 }],
        ['c5', '界面也没有请 Electron 来帮忙', { gap: 1.6 }],
        ['c6', '窗口和菜单，用的是 Windows 自己的', { gap: 0.6 }],
        ['c6b', '按钮、标签、图标，都是用 GDI 一笔一笔画的', { gap: 1.0 }],
        ['c6c', '包括这颗会眨眼的小行星', { gap: 0.25 }],
        ['c6d', '每一帧都先画好，再一次贴上去，不闪', { gap: 1.4 }],
        ['c7', '这么折腾，图的就是一个快字', { gap: 0.5 }],
        ['c8', '这台 2008，用的是一颗 2011 年的 CPU', { gap: 0.3 }],
        ['c8b', '再次打开 yaca，不到 0.2 秒就能打字', { gap: 1.1 }],
        ['c9', '刚打开的时候，内存只占 15 MB 左右', { gap: 1.0 }],
      ],
    },
    {
      id: 'full', chap: ['05', '简洁，不是简陋'], lead: 3.4, tail: 0.6,
      cues: [
        ['s1', '简洁是 yaca 的设计原则', { gap: 0.3 }],
        ['s2', '但简洁并不意味着简陋', { gap: 0.6 }],
        ['s3', '它没有为了极致压缩体积，就不断舍弃功能', { gap: 1.2 }],
        ['s4', 'Markdown，有完整的渲染器', { gap: 1.4 }],
        ['s5', '代码和日志，有带语法高亮的查看器', { gap: 1.0 }],
        ['s6', '压缩包拖上去就能解，ZIP、RAR、CAB 都行', { gap: 1.0 }],
        ['s6b', '老 ZIP 里的中文名乱码了，换个编码就好', { gap: 1.2 }],
        ['s7', '没装 Git，也能翻仓库的提交记录', { gap: 1.0 }],
        ['s8', '任务跑到一半想问点别的，直接 /btw', { gap: 0.2 }],
        ['s8b', '和 Claude Code 的 /btw 类似', { gap: 2.0 }],
        ['s9', '甚至还内置了一本手册', { gap: 0.3 }],
        ['s10', '按一下 F1，不用联网，图文并茂', { gap: 0.3 }],
        ['s10b', '那个年代的软件，本来就该是这个样子', { gap: 0.8 }],
        ['s11', '从连接模型，到在老系统上排障，都写在里面', { gap: 1.2 }],
        ['s12', '这些，全都在那 6.8 MB 里', { gap: 1.4 }],
        ['s13', '也有特意没引入的，比如子代理', { gap: 1.4 }],
        ['s14', 'yaca 更多时候是拿来运维的', { gap: 0.25 }],
        ['s14b', '譬如给一台老设备打通 SSH 连接', { gap: 0.3 }],
        ['s15', '这种活，用不着叫上一个团队', { gap: 0.6 }],
        ['s16', '它也没有沙盒，放行之前，自己看一眼', { gap: 0.9 }],
      ],
    },
    {
      id: 'usb', chap: ['06', '放进 U 盘'], lead: 3.1, tail: 0.6,
      cues: [
        ['u1', '拿来运维，自然要能随身带着', { gap: 0.4 }],
        ['u2', '把 yaca.exe 和旁边的数据目录放进 U 盘', { gap: 0.2 }],
        ['u2b', '全部的配置和对话，就都带上了', { gap: 1.1 }],
        ['u3', '在家里是 E 盘，到了现场成了 F 盘', { gap: 0.2 }],
        ['u3b', '这倒不要紧，对话照样找得到', { gap: 1.6 }],
        ['u4', 'API Key 记得选密码加密，换台电脑也能解开', { gap: 0.8 }],
        ['u5', '至于明文存储，除非你财力雄厚', { gap: 0.2 }],
        ['u5b', '不介意别人也用上你的 API Key', { gap: 1.1 }],
        ['u6', '插上，双击', { gap: 1.0 }],
        ['u7', 'DeepSeek 最新的 V4.1 Flash 1214', { gap: 0.2 }],
        ['u7b', '在这台 2008 上，也立刻可用', { gap: 2.0 }],
        ['u8', '再往前，yaca 在设计上一路兼容到 Windows 2000', { gap: 0.9 }],
        ['u9', '不过实机，目前只跑到了这台 2008', { gap: 0.7 }],
        ['u9b', '更老的，就等你插上去试试了', { gap: 0.9 }],
      ],
    },
    {
      id: 'outro', chap: null, lead: 0.9, tail: 0.6,
      cues: [
        ['f1', 'yaca 是自由软件，以 GPL-3.0 开源在 GitHub', { gap: 1.6 }],
        ['f2', '不想用了，删掉 yaca.exe 就行', { gap: 0.7 }],
        ['f3', '没有卸载向导，也没有人问你为什么要离开', { gap: 2.1 }],
        ['f4', 'yaca，Yet Another Coding Agent', { gap: 0.5 }],
        ['fT', null, { pause: 1.6 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [
        ['credits', null, { pause: 6.4, credits: true }],
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      [/yaca\.exe/g, '呀卡点 E X E'],
      [/yaca/g, '呀卡'],
      [/Windows 10 1809/g, 'Windows 十、幺八零九'],
      // 多音字换同音字（F12）：行 háng、校 jiào、载 zài
      [/命令行/g, '命令航'],
      [/第二行/g, '第二航'],
      [/三行/g, '三航'],
      [/三万行/g, '三万航'],
      [/校准/g, '较准'],
      [/卸载/g, '卸在'],
      [/OpenCode/g, 'Open Code'],
      [/Codewhale/g, 'Code whale'],
      [/DeepSeek/g, 'Deep Seek'],
      [/LuaInstaller/g, 'Lua installer'],
      [/Readonly/g, 'Read only'],
      [/\bStd\b/g, 'Standard'],
      [/\bRAR\b/g, 'R A R'],
      [/\bCAB\b/g, 'C A B'],
      [/\bF1\b/g, 'F 一'],
      [/Windows Server 2008/g, 'Windows Server 二零零八'],
      [/Windows 2000/g, 'Windows 两千'],
      [/2000 年/g, '两千年'],
      [/Win7/g, 'Win 七'],
      [/\bXP\b/g, 'X P'],
      [/\bCMD\b/g, 'C M D'],
      [/\bTLS\b/g, 'T L S'],
      [/\bGDI\b/g, 'G D I'],
      [/\bSSH\b/g, 'S S H'],
      [/\bCPU\b/g, 'C P U'],
      [/\bCSV\b/g, 'C S V'],
      [/6\.8 MB/g, '六点八兆'],
      [/15 MB/g, '十五兆'],
      [/V4\.1 Flash 1214/g, 'V 四点一 Flash 幺二幺四'],
      [/GPL-3\.0/g, 'G P L 三点零'],
      [/\/btw/g, '斜杠 B T W'],
      [/backup\.log/g, 'backup 点 log'],
      [/orders\.zip/g, 'orders 点 zip'],
      [/2008/g, '二零零八'],
      [/2011 年/g, '二零一一年'],
      [/0\.2 秒/g, '零点二秒'],
      [/停在 2\.0/g, '停在二点零'],
      [/40 年/g, '四十年'],
      [/30 年/g, '三十年'],
      [/\bexe\b/g, 'E X E'],
    ],
  };
  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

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
