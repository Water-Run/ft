// 本片的引擎配置（r4 升级版）：字体、箭头可用的颜色、常驻层（左上角标志与章节、右上角 3D 斜二测源码小地图、建筑感 3D 章节卡）。
document.documentElement.classList.add(LANG);
window.PALETTE = { navy: '#000080', ink: '#000000', red: '#FF0000', orbit: '#808080', dim: '#5A5A5A', rule: '#CCCCCC', hl: '#D0D0FF' };

// 各章涉及的文件（按出场顺序）：章节卡的 3D 建筑图与右上角 3D 小地图同步点亮。文件清单来自 research/lab/out_01_inventory.json。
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
// 每章副标题（源于 fusion.json outline，一句话交代本章要回答的问题）
const CHAP_SUB = {
  intro: '从里约热内卢的月亮出发，看命令行程序 lua 与宿主',
  map: '34 个 C 文件怎样分工，加载与执行为何分成两步',
  value: '同一个变量为何能装任何值，整数与浮点为何不同',
  lex: '字符流怎样切成记号，为何 while 报错而 global 可以',
  parse: '不建语法树，三行源码怎样边读边落成十条指令',
  code: '一条 32 位指令怎样切分，寄存器式与栈式的差异',
  vm: '解释循环如何取指分派，快路走不通时交给谁',
  call: '同样是递归，Lua 调用、pcall 与尾调用的三种结局',
  closure: '循环里诞生的函数，开放与关闭上值如何留住外层变量',
  table: '数组与哈希两半并存，冲突、重散列与 5.5 紧凑布局',
  meta: '两张表如何相加，对象怎样沿 __index 一代代往上找',
  error: 'C 语言没有异常，setjmp 与 longjmp 如何一步回到 pcall',
  coro: '独立的 lua_State 与共享的 global_State，让出与续接',
  gc: '三色标记、写屏障、双白色，以及增量与分代回收',
  capi: '虚拟栈架起 C 与 Lua 的边界，标准库也只走同一套接口',
  versions: '从 4.0 到 5.5，对外同样的四行，对内一再换代的实现',
  recap: '从敲下 lua 到 lua_close，28 行程序的完整运行路径',
  end: '反复出现的几种做法，与三万多行 C 里的简洁哲学',
};
// 五层源码建筑分层（与 fusion.html / cover.html 保持完全一致的视觉结构）
const ARCH_EXTRA_LIBS = new Set(['linit.c', 'loadlib.c', 'lmathlib.c', 'liolib.c', 'loslib.c', 'lutf8lib.c', 'ldblib.c']);
const ARCH_ROWS = [
  { label: '宿主与库', kind: 'host', files: ['lua.c', 'luac.c', 'lauxlib.c', 'lbaselib.c', 'lstrlib.c', 'ltablib.c', 'lcorolib.c', '…'] },
  { label: 'C API',   kind: 'api',  files: ['lapi.c'] },
  { label: '编译执行', kind: 'core', files: ['lzio.c', 'llex.c', 'lparser.c', 'lcode.c', 'lvm.c', 'ldo.c'] },
  { label: '核心数据', kind: 'core', files: ['lobject.c', 'lstring.c', 'ltable.c', 'ltm.c', 'lfunc.c', 'lgc.c', 'lstate.c', 'lmem.c'] },
  { label: '支持工具', kind: 'core', files: ['ldebug.c', 'ldump.c', 'lundump.c', 'lctype.c', 'lopcodes.c'] },
];

let OPEN_DOCK = 0;
let OPEN_UNDOCK = 0;
let OPEN_MAP = 0;

window.HUD_FILES = [];
window.hudFile = (t, name) => { window.HUD_FILES.push({ t, name }); };

// 轻量斜二测多边形绘制（供 chrome 使用，在 parts.js 之前加载也能独立运行）
function _oblBox(sv, x, y, w, h, d, fills, stroke, sw = 1.2) {
  const dx = +(d * 0.866).toFixed(2), dy = +(d * 0.5).toFixed(2);
  const g = svg('g', {}, sv);
  const mk = (pts, fill) => svg('polygon', { points: pts, fill, stroke, 'stroke-width': sw, 'stroke-linejoin': 'round' }, g);
  const top = mk(`${x},${y} ${x + dx},${y - dy} ${x + w + dx},${y - dy} ${x + w},${y}`, fills[1]);
  const side = mk(`${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y + h - dy} ${x + w},${y + h}`, fills[2]);
  const front = mk(`${x},${y} ${x + w},${y} ${x + w},${y + h} ${x},${y + h}`, fills[0]);
  return {
    g, top, side, front,
    paint(f, st) {
      front.setAttribute('fill', f[0]); top.setAttribute('fill', f[1]); side.setAttribute('fill', f[2]);
      front.setAttribute('stroke', st); top.setAttribute('stroke', st); side.setAttribute('stroke', st);
    },
  };
}
const _MAP_IDLE = ['#F3F4FA', '#FFFFFF', '#DFE1EC'];
const _MAP_ON   = ['#000080', '#3B3BA0', '#000058'];
const _MAP_CUR  = ['#D0D0FF', '#E8E9FF', '#9E9EE0'];
const _MAP_HOST = ['#FFFFFF', '#F6F7FC', '#E2E4EE'];

window.ENGINE = {
  fonts: [['400 20px "Sans SC"', '字A'], ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'],
    ['400 20px "Inter"', 'Aa0'], ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'],
    ['400 20px "Mono"', 'A0'], ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0']],
  sceneFade: false,
  sceneCut: 0.45,
  after() {
    const cut = window.ENGINE.sceneCut != null ? window.ENGINE.sceneCut : 0.45;
    for (const s of L.scenes) {
      const root = document.getElementById('sc-' + s.id);
      const idx = L.scenes.indexOf(s), nx = L.scenes[idx + 1];
      const a = idx === 0 ? -1 : s.start + cut, b = nx ? nx.start + cut : Infinity;
      F((t) => { root.style.display = (t >= a && t < b) ? '' : 'none'; });
    }
    F(() => dimPass());
  },
  chrome() {
    OPEN_DOCK = Tend('o3') + 1.0; OPEN_UNDOCK = T('oT15') + 0.1; OPEN_MAP = T('o12') - 0.3;
    const hud = document.getElementById('hud');
    // 左上：官方标志 + 章号徽标 + 章名 + 当前源文件
    const tl = h('div', 'hud-tl', hud);
    const logoEl = h('img', 'logo', tl); logoEl.src = 'img/lua-logo.svg';
    const ch = h('div', 'hud-ch', tl), no = h('span', 'no', ch), ti = h('span', 'ti', ch);
    const file = h('div', 'hud-file', tl);

    // 右上：五层斜二测 3D 源码小地图（与封面、关键帧、章节卡同构）
    const map = h('div', 'hud-map', hud);
    const msvg = svg('svg', { width: 276, height: 108, viewBox: '0 0 276 108' }, map);
    const mcells = {};
    ARCH_ROWS.forEach((row, r) => {
      const y0 = 14 + r * 19, W = 22, G = 4, H = 11, D = 7;
      row.files.forEach((fname, i) => {
        const w = row.kind === 'api' ? 8 * (W + G) - G : W;
        const bx = _oblBox(msvg, i * (W + G), y0, w, H, D, _MAP_IDLE, '#B8BCD0', 1);
        mcells[fname] = { bx, kind: row.kind };
      });
    });

    let lastKey = '';
    F((t) => {
      const sc = L.scenes.find((x) => t >= x.start && t < x.end) || L.scenes[L.scenes.length - 1];
      let cur = '';
      for (const f of window.HUD_FILES) { if (f.t > t) break; if (f.t >= sc.start) cur = f.name; }
      const bare = !sc.chap, inOpen = sc.id === 'open';
      const logoVis = inOpen && (t < OPEN_DOCK || t >= OPEN_UNDOCK) ? 'hidden' : 'visible';
      const mapDisp = sc.id === 'credits' || (inOpen && t < OPEN_MAP) ? 'none' : '';
      const key = sc.id + '|' + cur + '|' + logoVis + '|' + mapDisp;
      if (key === lastKey) return;
      lastKey = key;
      logoEl.style.visibility = logoVis;
      ch.style.display = bare ? 'none' : '';
      file.style.display = bare || !cur ? 'none' : '';
      map.style.display = mapDisp;
      no.textContent = sc.chap ? sc.chap[0] : '';
      ti.textContent = sc.chap ? sc.chap[1] : '';
      file.textContent = cur;
      const lit = new Set(CHAP_FILES[sc.id] || []);
      const extraLit = [...lit].some((x) => ARCH_EXTRA_LIBS.has(x));
      const extraCur = ARCH_EXTRA_LIBS.has(cur);
      for (const n in mcells) {
        const item = mcells[n];
        const isCur = n === '…' ? extraCur : n === cur;
        const isLit = n === '…' ? extraLit : lit.has(n);
        if (isCur) {
          item.bx.paint(_MAP_CUR, '#000080');
          item.bx.g.setAttribute('transform', 'translate(0,-3)');
        } else if (isLit) {
          item.bx.paint(_MAP_ON, '#000080');
          item.bx.g.setAttribute('transform', 'translate(0,-1)');
        } else {
          item.bx.paint(item.kind === 'host' ? _MAP_HOST : _MAP_IDLE, '#B8BCD0');
          item.bx.g.setAttribute('transform', '');
        }
      }
    });

    // 建筑感 3D 章节卡
    for (const s of L.scenes) {
      if (!s.chap) continue;
      const card = h('div', 'chapter', hud);
      // 柔和的 Lua 轨道几何背景 + 随停留平滑滑行的小月亮圆点
      const orbSvg = svg('svg', { class: 'ch-orbit', viewBox: '0 0 1920 1080' }, card);
      const OCX = 330, OCY = 460, OR = 360;
      svg('circle', { cx: OCX, cy: OCY, r: OR, fill: 'none', stroke: '#E2E4F0', 'stroke-width': 2.5, 'stroke-dasharray': '12 10' }, orbSvg);
      svg('circle', { cx: OCX, cy: OCY, r: OR - 84, fill: 'none', stroke: '#EEF0F8', 'stroke-width': 1.5 }, orbSvg);
      const orbMoon = svg('circle', { cx: OCX + OR, cy: OCY, r: 16, fill: '#D0D0FF', stroke: '#000080', 'stroke-width': 2.5 }, orbSvg);

      const partEl = h('div', 'part', card); h('i', '', partEl); h('span', '', partEl, PART[s.id] || '');
      h('div', 'no', card, s.chap[0]);
      const title = h('div', 'ti', card);
      mark(title, 76);
      h('span', '', title, s.chap[1]);
      if (CHAP_SUB[s.id]) h('div', 'sub', card, CHAP_SUB[s.id]);

      // 右侧：五层斜二测 3D 源码建筑模型（本章涉及的文件依次抬升并点亮为深蓝 / 淡紫）
      const mapWrap = h('div', 'map3d', card);
      const m3 = svg('svg', { width: 940, height: 590, viewBox: '0 0 940 590' }, mapWrap);
      const litSet = new Set(CHAP_FILES[s.id] || []);
      const litSlabs = [];
      ARCH_ROWS.forEach((row, r) => {
        const y0 = 64 + r * 102, x0 = 178, H = 56, D = 26;
        // 左侧层名（与 3D 块基线对齐）
        const lbl = svg('text', { x: x0 - 22, y: y0 + 36, 'text-anchor': 'end', 'font-family': 'Sans SC', 'font-size': 26, fill: '#5A5A5A' }, m3);
        lbl.textContent = row.label;
        const step = row.kind === 'api' ? 740 : 91;
        const bw = row.kind === 'api' ? 720 : 83;
        row.files.forEach((fname, i) => {
          const x = x0 + i * step;
          const bx = _oblBox(m3, x, y0, bw, H, D, row.kind === 'host' ? _MAP_HOST : _MAP_IDLE, '#BCC0D4', 1.4);
          const shortNm = fname.replace(/\.c$/, '');
          const tx = svg('text', {
            x: x + bw / 2, y: y0 + 34, 'text-anchor': 'middle',
            'font-family': 'Mono', 'font-size': 15.5, fill: '#5A5A5A',
          }, bx.g);
          tx.textContent = shortNm;
          const match = fname === '…' ? [...litSet].some((f) => ARCH_EXTRA_LIBS.has(f)) : litSet.has(fname);
          if (match) litSlabs.push({ bx, tx, fname });
        });
      });

      // 右下：本章聚焦文件清晰大字徽标（仅列本章核心文件，最多展示前 8 个 + 计数，绝不堆 34 个挤成墙）
      const chFiles = CHAP_FILES[s.id] || [];
      const fBox = h('div', 'ch-files', card);
      h('div', 'ch-files-hd', fBox, `本章涉及（${chFiles.length} 个文件）`);
      const fList = h('div', 'ch-files-list', fBox);
      const shown = chFiles.slice(0, 7);
      const pills = shown.map((n) => h('span', 'ch-pill', fList, n));
      if (chFiles.length > shown.length) pills.push(h('span', 'ch-pill', fList, `… 等 ${chFiles.length} 个`));

      const t0 = s.start + 0.05, t1 = s.start + s.lead - 0.45;
      const span = Math.max(1.2, t1 - t0);
      const tMap = t0 + Math.min(0.65, span * 0.25);
      const tLit0 = t0 + Math.min(1.25, span * 0.46);
      const litSpan = Math.max(0.35, t1 - tLit0 - 0.45);
      const nLit = litSlabs.length;
      litSlabs.forEach((sl, k) => {
        const tk = nLit > 1 ? tLit0 + k * litSpan / (nLit - 1) : tLit0 + 0.15;
        let last = null;
        F((t) => {
          const on = t >= tk;
          if (on === last) return;
          last = on;
          if (on) {
            sl.bx.paint(_MAP_ON, '#000080');
            sl.tx.setAttribute('fill', '#FFFFFF');
            sl.bx.g.setAttribute('transform', 'translate(0,-7)');
          } else {
            sl.bx.paint(_MAP_IDLE, '#BCC0D4');
            sl.tx.setAttribute('fill', '#5A5A5A');
            sl.bx.g.setAttribute('transform', '');
          }
        });
      });
      // 轨道月亮缓慢划过一弧（纯函数由 t 决定）
      F((t) => {
        if (t < t0 - 0.1 || t > t1 + 0.6) return;
        const p = clamp((t - t0) / Math.max(0.5, t1 - t0));
        const ang = -0.85 + p * 0.72;
        orbMoon.setAttribute('cx', (OCX + OR * Math.cos(ang)).toFixed(1));
        orbMoon.setAttribute('cy', (OCY + OR * Math.sin(ang)).toFixed(1));
      });
      // 分阶段呈现：卡片入场 → 右侧 3D 源码建筑擦入 → 文件徽标组渐入，杜绝章节卡长停留静止
      wipe(mapWrap, tMap, { dir: 'l', d: 0.5 });
      wipe(fBox, tLit0, { dir: 'l', d: 0.4 });
      pills.forEach((el, k) => {
        const tk = tLit0 + 0.1 + k * Math.min(0.18, litSpan / Math.max(1, pills.length));
        fadeIn(el, tk, { d: 0.22 });
      });

      wipe(card, t0, { dir: 'l', d: 0.4 }); wipeOut(card, t1, { dir: 'r', d: 0.4 });
      sfx('whoosh', t0 - 0.05, { g: 0.6 }); sfx('thud', t0 + 0.32, { g: 0.6 });
    }
  },
};
