// 本片的引擎配置：字体、箭头可用的颜色、常驻层（左上角标志与章节、右上角源码小地图、章节卡）。
document.documentElement.classList.add(LANG);            // 样式表可按语言微调：.en #caption span { … }
window.PALETTE = { navy: '#000080', ink: '#000000', red: '#FF0000', orbit: '#808080', dim: '#5A5A5A', rule: '#CCCCCC', hl: '#D0D0FF' };

// 各章涉及的文件（按出场顺序）：章节卡上的文件图与右上角小地图点亮它们。文件清单来自 research/lab/out_01_inventory.json。
const CHAP_FILES = {
  open: ['lua.c'],
  intro: ['lua.c', 'luac.c', 'lauxlib.c'],
  map: ['lua.c', 'luac.c', 'lzio.c', 'llex.c', 'lparser.c', 'lcode.c', 'lvm.c', 'ldo.c', 'ltable.c', 'lfunc.c', 'lobject.c', 'lstring.c', 'lmem.c', 'lgc.c', 'lapi.c'],
  value: ['lobject.c', 'lstring.c'],
  lex: ['lzio.c', 'llex.c', 'lstring.c', 'lparser.c'],
  parse: ['lparser.c', 'lcode.c', 'lopcodes.c'],
  code: ['lopcodes.c', 'lvm.c'],
  vm: ['lvm.c', 'lstrlib.c', 'ltm.c'],
  call: ['ldo.c', 'lvm.c', 'lstate.c', 'lbaselib.c'],
  closure: ['lfunc.c', 'lparser.c', 'lvm.c', 'lobject.c'],
  table: ['ltable.c', 'lobject.c', 'lvm.c'],
  meta: ['ltm.c', 'lvm.c', 'ltable.c'],
  error: ['ldo.c', 'lbaselib.c', 'lfunc.c'],
  coro: ['lcorolib.c', 'ldo.c', 'lstate.c', 'lbaselib.c'],
  gc: ['lgc.c', 'lmem.c', 'lstate.c'],
  capi: ['lapi.c', 'lauxlib.c', 'lbaselib.c', 'lcorolib.c', 'linit.c', 'loadlib.c', 'lua.c'],
  versions: ['lvm.c', 'lgc.c', 'ltable.c', 'lparser.c', 'lobject.c', 'lstring.c'],
  recap: ['lua.c', 'lzio.c', 'llex.c', 'lstring.c', 'lparser.c', 'lcode.c', 'lvm.c', 'ldo.c', 'ltable.c', 'lfunc.c', 'ltm.c', 'lstate.c', 'lcorolib.c', 'lbaselib.c', 'lgc.c'],
  end: ['lua.c', 'lzio.c', 'llex.c', 'lparser.c', 'lcode.c', 'lvm.c', 'ldo.c', 'lobject.c', 'lstate.c', 'lfunc.c', 'lstring.c', 'ltable.c', 'ltm.c', 'lgc.c', 'lmem.c', 'lapi.c'],
};
const PART = {
  intro: '一、对象', map: '一、对象',
  value: '二、从文本到执行', lex: '二、从文本到执行', parse: '二、从文本到执行', code: '二、从文本到执行', vm: '二、从文本到执行', call: '二、从文本到执行',
  closure: '三、运行时的机制', table: '三、运行时的机制', meta: '三、运行时的机制', error: '三、运行时的机制', coro: '三、运行时的机制', gc: '三、运行时的机制',
  capi: '四、边界与演进', versions: '四、边界与演进', recap: '四、边界与演进', end: '四、边界与演进',
};
// 开场：标志先在画面中央，停靠到左上角后由常驻层的这一份接手；标题卡时再交还给场景里的大标志
// engine.js 在本文件之后才加载，这三个时刻在 chrome() 里按时间线算出来（chrome() 先于各场景构建）
let OPEN_DOCK = 0;       // 标志停靠到位的时刻
let OPEN_UNDOCK = 0;      // 停顿开始：标题卡
let OPEN_MAP = 0;         // 小地图从「34 个 C 文件」起出现

// 场景里调用 hudFile(时刻, 'lvm.c')：从这一刻起，左上角显示的当前源文件换成它（小地图上同步标出）。
window.HUD_FILES = [];
window.hudFile = (t, name) => { window.HUD_FILES.push({ t, name }); };

window.ENGINE = {
  fonts: [['400 20px "Sans SC"', '字A'], ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'],
    ['400 20px "Inter"', 'Aa0'], ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'],
    ['400 20px "Mono"', 'A0'], ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0']],
  sceneFade: false,         // 不做整屏淡入淡出：每章开始时由章节卡盖住硬切
  sceneCut: 0.45,
  // 场景之间硬切（与引擎在 sceneFade = false 且没有 after() 时的默认行为一致）：
  // 每个场景只在「本场开始后 sceneCut 秒」到「下一场开始后 sceneCut 秒」之间显示，切换那一刻由常驻层的整屏色块盖住。
  after() {
    const cut = window.ENGINE.sceneCut != null ? window.ENGINE.sceneCut : 0.45;
    for (const s of L.scenes) {
      const root = document.getElementById('sc-' + s.id);
      const idx = L.scenes.indexOf(s), nx = L.scenes[idx + 1];
      const a = idx === 0 ? -1 : s.start + cut, b = nx ? nx.start + cut : Infinity;
      F((t) => { root.style.display = (t >= a && t < b) ? '' : 'none'; });
    }
    F(() => dimPass());          // 灰字对比度补偿（见 parts.js）
  },
  chrome() {
    OPEN_DOCK = Tend('o3') + 1.0; OPEN_UNDOCK = T('oT15') + 0.1; OPEN_MAP = T('o12') - 0.3;
    const hud = document.getElementById('hud');
    // 左上：标志 + 章号 + 章名 + 当前源文件
    const tl = h('div', 'hud-tl', hud);
    const logoEl = h('img', 'logo', tl); logoEl.src = 'img/lua-logo.svg';
    const ch = h('div', 'hud-ch', tl), no = h('span', 'no', ch), ti = h('span', 'ti', ch);
    const file = h('div', 'hud-file', tl);
    // 右上：源码小地图（34 个 C 文件：程序 2、核心 20、库 12）。本章涉及的文件点亮，当前文件加框
    const map = h('div', 'hud-map', hud), cells = {};
    const put = (names, y0, per) => names.forEach((n, i) => { const c = h('i', 'mcell', map); px(c, (i % per) * 24, y0 + Math.floor(i / per) * 16); cells[n] = c; });
    put(DATA.files.programs, 0, 2); put(DATA.files.core, 24, 10); put(DATA.files.lib, 64, 10);
    let lastKey = '';
    F((t) => {
      const sc = L.scenes.find((x) => t >= x.start && t < x.end) || L.scenes[L.scenes.length - 1];
      let cur = '';
      for (const f of window.HUD_FILES) { if (f.t > t) break; if (f.t >= sc.start) cur = f.name; }
      const key = sc.id + '|' + cur;
      if (key === lastKey) return;
      lastKey = key;
      const bare = !sc.chap, inOpen = sc.id === 'open';   // 开场与片尾不显示章节
      logoEl.style.visibility = inOpen && (t < OPEN_DOCK || t >= OPEN_UNDOCK) ? 'hidden' : 'visible';
      ch.style.display = bare ? 'none' : '';
      file.style.display = bare || !cur ? 'none' : '';
      map.style.display = sc.id === 'credits' || (inOpen && t < OPEN_MAP) ? 'none' : '';
      no.textContent = sc.chap ? sc.chap[0] : '';
      ti.textContent = sc.chap ? sc.chap[1] : '';
      file.textContent = cur;
      const lit = new Set(CHAP_FILES[sc.id] || []);
      // 当前文件若是头文件（小地图只有 34 个 .c），只显示文件名，不点亮任何格子
      for (const n in cells) { const c = cells[n]; if (c) c.className = 'mcell' + (n === cur ? ' cur' : lit.has(n) ? ' on' : ''); }
    });
    // 章节卡
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const card = h('div', 'chapter', hud);
      h('div', 'part', card, PART[s.id] || '');
      h('div', 'no', card, s.chap[0]);
      const title = h('div', 'ti', card);
      mark(title, 84);
      h('span', '', title, s.chap[1]);
      const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.45;
      const files = h('div', 'files', card), lit = new Set(CHAP_FILES[s.id] || []), litItems = [];
      const group = (label, names) => {
        h('div', 'fgroup', files, label);
        const row = h('div', 'frow', files);
        for (const n of names) { const it = h('div', 'fitem', row); h('i', '', it); h('span', '', it, n); if (lit.has(n)) litItems.push(it); }
      };
      group('程序', DATA.files.programs); group('核心', DATA.files.core); group('库', DATA.files.lib);
      // 本章涉及的文件在卡上逐个点亮（卡自己也在变：静止检查把卡上的变化算作画面变化）
      const nLit = litItems.length, litSpan = Math.max(0, t1 - t0 - 1.2);
      litItems.forEach((it, k) => {
        const tk = nLit > 1 ? t0 + 0.7 + k * litSpan / (nLit - 1) : t0 + 1.5;
        F((t) => { it.className = t >= tk ? 'fitem on' : 'fitem'; });
      });
      wipe(card, t0, { dir: 'l', d: 0.4 }); wipeOut(card, t1, { dir: 'r', d: 0.4 });
      sfx('whoosh', t0 - 0.05, { g: 0.6 }); sfx('thud', t0 + 0.32, { g: 0.6 });
    }
  },
};
