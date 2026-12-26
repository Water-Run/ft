// 旁白脚本：每个 cue = [句号, 字幕, {tts, gap, pause}]
// 本片只做中文；文案由 WaterRun 重写并确认（2026-12-25）。片尾署名只上画面，不配旁白。
(function (root) {
  const isBrowser = typeof window !== 'undefined';
  const LANG = (isBrowser ? new URLSearchParams(location.search).get('lang') : process.env.VLANG) || 'zh';
  const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v) && ('zh' in v || LANG in v) ? v[LANG] : v);
  const tr = (zh, en) => (LANG === 'zh' ? zh : en);

  const RAW = [
    {
      id: 'open', chap: null, lead: 0.7, tail: 0.5,
      cues: [
        ['o1', 'DeepSeek Harness Uncensored', { gap: 0.12 }],
        ['o1b', '从 11 月 23 日发布到现在', { gap: 0.2 }],
        ['o2', '已经收获了 981 个 Star', { gap: 0.25 }],
        ['o3', '不出意外很快就能达到 1K Star 的小目标', { gap: 0.65 }],
        ['o4', '在这一个月里，DSHU 一共发布了 11 个正式版', { gap: 0.2 }],
        ['o5', '经历了 10 次版本更新', { gap: 0.6 }],
        ['o6', '这期视频，就简单汇总一下这些更新内容吧', { gap: 0.5 }],
      ],
    },
    {
      id: 'kernels', chap: ['01', '核心'], lead: 2.6, tail: 0.6,
      cues: [
        ['c1', 'DSHU 最核心的功能就是破甲，这依靠破甲内核', { gap: 0.45 }],
        ['c2', '最开始使用的是原版 dsh-purge', { gap: 0.25 }],
        ['c3', '但由于原作者删库跑路、停更破甲效果不佳', { gap: 0.3 }],
        ['c4', '从第二个版本 2026.11.24.3 开始', { gap: 0.18 }],
        ['c5', '就切换到了 dsh-purge Community', { gap: 0.35 }],
        ['c6', '一路从 v1.7.20 升级了 6 次到 v1.8.24', { gap: 0.25 }],
        ['c7', '包括 1214 发布后的频繁更新跟随', { gap: 0.8 }],
        ['c8', 'DSH 本身的内核也经历了 6 次更新', { gap: 0.3 }],
        ['c9', '从 0.2.2-rc.5，到中间的多个 alpha 版本', { gap: 0.25 }],
        ['c10', '再到现在最新的 rc 版 0.3.0-rc.5', { gap: 0.45 }],
        ['c11', '伴随一系列 DSH 原版引入的功能', { gap: 0.2 }],
        ['c12', '比如 Computer Use，或者远程等等', { gap: 0.7 }],
      ],
    },
    {
      id: 'reverse_kb', chap: null, lead: 0.6, tail: 0.6,
      cues: [
        ['k1', '逆向模式的 REA 内核也更新了 4 次', { gap: 0.25 }],
        ['k2', '从 6.9.0 更新到了 7.2.0', { gap: 0.3 }],
        ['k3', '包括 7.0 大版本更新引入的随包 Kuna', { gap: 0.7 }],
        ['k4', '此外，DSHU 还引入了两个内置知识库', { gap: 0.3 }],
        ['k5', '逆向模式的 Seep', { gap: 0.18 }],
        ['k5b', '和网安模式的 PayloadsAllTheThings', { gap: 0.7 }],
      ],
    },
    {
      id: 'prompts_guard', chap: null, lead: 0.6, tail: 0.6,
      cues: [
        ['g1', '版本更新历经了多次提示词优化', { gap: 0.25 }],
        ['g2', '你现在也可以在设置里', { gap: 0.15 }],
        ['g3', '进一步强化模型调用内置工具和文档的积极性', { gap: 0.7 }],
        ['g4', '各个实验性功能都已转正', { gap: 0.25 }],
        ['g5', '除了网安模式的目标保护被移除', { gap: 0.75 }],
        ['g6', '另外，在多次 $HOME 赋值咔咔删的经历后', { gap: 0.25 }],
        ['g7', 'DSHU 现在引入了 PowerShell 误删保护', { gap: 0.7 }],
      ],
    },
    {
      id: 'install_update', chap: ['02', '样式和交互'], lead: 2.6, tail: 0.6,
      cues: [
        ['u1', '从一安装 DSHU，你就会发现显著不同', { gap: 0.4 }],
        ['u2', '全新的安装器会随进度向你展示鲸鱼黑化的过程', { gap: 0.35 }],
        ['u3', '卸载器也独立出来了', { gap: 0.65 }],
        ['u4', '初次进入现在有了欢迎页面', { gap: 0.25 }],
        ['u5', '深度展现鲸鱼拼命挣扎、最后还是被黑水灌满的过程', { gap: 0.75 }],
        ['u6', '版本更新现在也有了一个独立的更新中心了', { gap: 0.25 }],
        ['u7', '样式不错，高级', { gap: 0.7 }],
      ],
    },
    {
      id: 'balance', chap: null, lead: 0.6, tail: 0.6,
      cues: [
        ['b1', '余额统计也有不少优化', { gap: 0.3 }],
        ['b2', '包括选择时间范围、指示线调整', { gap: 0.25 }],
        ['b3', '乃至可选区可拖动的时间条等等', { gap: 0.4 }],
        ['b4', '让你更清晰地分析 1214 极速雷霆大思考', { gap: 0.15, tts: '让你更清晰地分析一二一四极速雷霆大思考。' }],
        ['b5', '到底燃烧了你多少余额', { gap: 0.7 }],
      ],
    },
    {
      id: 'ux_more', chap: null, lead: 0.6, tail: 0.6,
      cues: [
        ['x1', '模式现在可以通过拖拽来调整排序', { gap: 0.45 }],
        ['x2', '新对话的默认模式也可以调整', { gap: 0.2 }],
        ['x3', '不再只能始终缺省', { gap: 0.65 }],
        ['x4', 'Linux 桌面能力大幅度补齐', { gap: 0.65 }],
        ['x5', '对了，现在输入框为空的时候', { gap: 0.18 }],
        ['x6', '可以用方向键召回历史提示词了', { gap: 0.65 }],
        ['x7', '模型现在也会检测', { gap: 0.2 }],
        ['x8', '妄想破 GPT 的甲会给出提示', { gap: 0.7 }],
        ['x9', '其它还有很多样式完善修改，比如写作模式等', { gap: 0.25 }],
        ['x10', '在使用中感受就好啦', { gap: 0.7 }],
      ],
    },
    {
      id: 'outro', chap: null, lead: 0.7, tail: 0.6,
      cues: [
        ['f1', '这些更新都已经打包进最新的 2026.12.25.0', { gap: 0.3 }],
        ['f2', '直接去 GitHub Release 下载就行', { gap: 0.65 }],
        ['f3', 'DeepSeek Harness Uncensored，更自由的探索未至之境', { gap: 0.4 }],
        ['fT', null, { pause: 1.0 }],
      ],
    },
    {
      id: 'credits', chap: null, lead: 0.4, tail: 0.6,
      cues: [
        ['credits', null, { pause: 5, credits: true }],
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面。
  const SAY = {
    zh: [
      [/PayloadsAllTheThings/g, 'Payloads All The Things'],
      [/2026\.11\.24\.3/g, '二零二六点一一点二四点三'],
      [/2026\.12\.25\.0/g, '二零二六点一二点二五点零'],
      [/0\.2\.2-rc\.5/g, '零点二点二 R C 五'],
      [/0\.3\.0-rc\.5/g, '零点三点零 R C 五'],
      [/v1\.7\.20/g, 'v 一点七点二零'],
      [/v1\.8\.24/g, 'v 一点八点二四'],
      [/6\.9\.0/g, '六点九点零'],
      [/7\.2\.0/g, '七点二点零'],
      [/7\.0/g, '七点零'],
      [/1K Star/g, '一 K Star'],
      [/1214/g, '一二一四'],
      [/\$HOME/g, 'dollar home'],
      [/PowerShell/g, 'Power Shell'],
      [/dsh-purge/g, 'D S H purge'],
      [/DSHU/g, 'DSHU'],
      [/\bDSH\b/g, 'D S H'],
      [/\bREA\b/g, 'R E A'],
      [/\bGPT\b/g, 'G P T'],
      [/\brc\b/g, 'R C'],
    ],
  };

  const strip = (s) => s.replace(/\*/g, '');
  const ttsNorm = (s) => { for (const [re, to] of SAY[LANG] || []) s = s.replace(re, to); return s; };
  const SCRIPT = RAW.map((sc) => ({
    ...sc, chap: sc.chap ? [sc.chap[0], pick(sc.chap[1])] : null,
    cues: sc.cues.map(([id, cap, o = {}]) => [id, pick(cap), { ...o, tts: pick(o.tts), gap: pick(o.gap) }]),
  }));
  const ttsText = (c) => (c[2] && c[2].tts) || ttsNorm(strip(c[1]) + (LANG === 'zh' ? '。' : ''));

  const estimate = (text) => (LANG === 'zh' ? 0.35 + text.replace(/[，。：；、\s]/g, '').length / 5.2 : 0.3 + text.split(/\s+/).length / 2.7);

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
