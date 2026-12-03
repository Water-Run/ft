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
    {
      id: 'open', at: 0, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['o1', '想试个解压软件，装在哪儿才省得收拾？', { gap: 0.22 }],
        ['o2', '打开 Windows 沙盒，你就有了一台临时虚拟机。', { gap: 0.22 }],
      ],
    },
    {
      id: 'enable', at: 11, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['e1', '用专业版举例，先确认硬件虚拟化已开启。', { gap: 0.22 }],
        ['e2', '在开始菜单搜「启用或关闭 Windows 功能」。', { gap: 0.22 }],
        ['e3', '勾选「Windows 沙盒」，按提示重启电脑。', { gap: 0.22 }],
        ['e4', '从开始菜单打开沙盒。家庭版用不了这项功能。', { gap: 0.22 }],
      ],
    },
    {
      id: 'kernel', at: 32, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['k1', '窗口里又是一张 Windows 桌面。', { gap: 0.22 }],
        ['k2', '里面跑着自己的系统内核，跟外面的系统隔开。', { gap: 0.22 }],
        ['k3', '这套系统从哪儿来？不变的系统文件，沿用电脑上的。', { gap: 0.22 }],
        ['k4', '会变的系统文件用干净副本，省去了另找镜像的工夫。', { gap: 0.22 }],
      ],
    },
    {
      id: 'trial', at: 53, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['t1', '把安装包和压缩包一起复制到沙盒桌面。', { gap: 0.22 }],
        ['t2', '在里面装好工具，打开压缩包，解出一张照片。', { gap: 0.22 }],
        ['t3', '现在，工具和照片都在这次沙盒里。', { gap: 0.22 }],
      ],
    },
    {
      id: 'boundary', at: 66, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['b1', '换个位置解压，再看看那张照片。', { gap: 0.22 }],
        ['b2', '存进可写的共享文件夹，照片就写到了外面的电脑上。', { gap: 0.22 }],
        ['b3', '只想从外面取文件，可以把共享目录设成只读。', { gap: 0.22 }],
        ['b4', '沙盒默认联网，要离线试装也能用配置文件断网。', { gap: 0.22 }],
      ],
    },
    {
      id: 'close', at: 83, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['c1', '关掉沙盒，确认丢弃，再打开一次。', { gap: 0.22 }],
        ['c2', '沙盒里的工具和照片没了。共享文件夹里的照片还在。', { gap: 0.22 }],
      ],
    },
    {
      id: 'outro', at: 92.5, chap: null, lead: 0.15, tail: 0.15,
      cues: [
        ['z1', null, { pause: 7, gap: 0, credits: true }],
      ],
    },
  ];

  // 字幕 → 送去合成的读法。长词写在前面，避免被短词的规则截断。先用 kit/tools/tts_probe.js 试，再用 asr.js 回听。
  const SAY = {
    zh: [
      // 例：[/2FA/g, 'two F A']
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
