// 本片的引擎配置（r4 升级版）：字体、箭头可用的颜色、常驻层（左上角标志与章节、右上角 3D 斜二测源码小地图、建筑感 3D 章节卡）。
document.documentElement.classList.add(LANG);
window.PALETTE = { navy: '#000080', ink: '#000000', red: '#FF0000', orbit: '#808080', dim: '#5A5A5A', rule: '#CCCCCC', hl: '#D0D0FF' };

// 各章涉及的文件（按出场顺序）：章节卡的 3D 建筑图与右上角 3D 小地图同步点亮。文件清单来自 research/lab/out_01_inventory.json。
const CHAP_FILES = {
  open: ['lua.c'],
  intro: ['lua.c', 'luac.c', 'lauxlib.c'],
  map: ['lua.c', 'luac.c', 'lzio.c', 'llex.c', 'lparser.c', 'lcode.c', 'lvm.c', 'ldo.c', 'ltable.c', 'lfunc.c', 'lobject.c', 'lstring.c', 'lmem.c', 'lgc.c', 'lapi.c'],
  value: ['lobject.c', 'lstring.c'],
  lex: ['lzio.c', 'llex.c', 'lstring.c', 'lparser.c', 'ldo.c'],
  parse: ['lparser.c', 'lcode.c', 'lopcodes.c', 'luac.c', 'lobject.c'],
  code: ['lopcodes.c', 'lvm.c', 'lobject.c'],
  vm: ['lvm.c', 'lstrlib.c', 'ltm.c'],
  call: ['ldo.c', 'lvm.c', 'lstate.c', 'lbaselib.c', 'lopcodes.c'],
  closure: ['lfunc.c', 'lparser.c', 'lvm.c', 'lobject.c'],
  table: ['ltable.c', 'lobject.c', 'lvm.c'],
  meta: ['ltm.c', 'lvm.c', 'ltable.c'],
  error: ['ldo.c', 'lbaselib.c', 'lfunc.c'],
  coro: ['lcorolib.c', 'ldo.c', 'lstate.c', 'lbaselib.c'],
  gc: ['lgc.c', 'lmem.c', 'lstate.c'],
  capi: ['lapi.c', 'lauxlib.c', 'lbaselib.c', 'lcorolib.c', 'linit.c', 'loadlib.c', 'lua.c', 'ldo.c'],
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
// 章节卡只停留约四秒，每次留下一个短问题。逐步解答留给后面的演示。
const CHAP_SUB = {
  intro: '谁在运行 Lua 脚本？',
  map: '加载完就执行了吗？',
  value: '值的类型记在哪里？',
  lex: '为何 while 不能当变量名？',
  parse: '三行源码怎样变成指令？',
  code: '32 位里放了什么？',
  vm: '取到指令后怎么走？',
  call: '递归一千万次，栈有多深？',
  closure: '函数返回后，变量去哪了？',
  table: '一个键放在哪一格？',
  meta: '两张表能相加吗？',
  error: '怎样一步跳回 pcall？',
  coro: '暂停后，谁记住了进度？',
  gc: '哪些对象能被回收？',
  capi: 'C 和 Lua 怎样传值？',
  versions: '同一行加法，指令怎么变？',
  recap: '28 行程序怎样跑完？',
  end: '简洁从何而来？',
};
// 每个体块对应一个 C 文件。两幅图共用同一顺序，两个程序与 12 个库文件之间留出间隔。
const archRows = () => [
  { label: '宿主与库', kind: 'host', files: [...DATA.files.programs, ...DATA.files.lib] },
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
const _MAP_RELATED = ['#D0D0FF', '#E8E9FF', '#9E9EE0'];
const _MAP_HOST = ['#FFFFFF', '#F6F7FC', '#E2E4EE'];

window.ENGINE = {
  fonts: [['400 20px "Sans SC"', '字A'], ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'],
    ['400 20px "Inter"', 'Aa0'], ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'],
    ['400 20px "Mono"', 'A0'], ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0']],
  sceneFade: false,
  sceneCut: 0.45,
  after() {
    buildFourLines();
    fourLinesHud();
    buildBoards();
    window.HUD_FILES.sort((a, b) => a.t - b.t);
    const cut = window.ENGINE.sceneCut != null ? window.ENGINE.sceneCut : 0.45;
    for (const s of L.scenes) {
      const root = document.getElementById('sc-' + s.id);
      const idx = L.scenes.indexOf(s), nx = L.scenes[idx + 1];
      const a = idx === 0 ? -1 : s.start + cut, b = nx ? nx.start + cut : Infinity;
      if (s.chap) readingGuide(root, s);
      F((t) => { root.style.display = (t >= a && t < b) ? '' : 'none'; });
    }
    F(() => dimPass());
  },
  chrome() {
    const rows = archRows();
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
    rows.forEach((row, r) => {
      const y0 = 14 + r * 19, H = 11, D = 5;
      const step = row.kind === 'host' ? 18 : 32;
      row.files.forEach((fname, i) => {
        const w = row.kind === 'api' ? 250 : step - 6;
        const x = i * step + (row.kind === 'host' && i >= DATA.files.programs.length ? 4 : 0);
        const bx = _oblBox(msvg, x, y0, w, H, D, _MAP_IDLE, '#B8BCD0', 1);
        mcells[fname] = { bx, kind: row.kind };
      });
    });

    let lastKey = '';
    F((t) => {
      const sc = L.scenes.find((x) => t >= x.start && t < x.end) || L.scenes[L.scenes.length - 1];
      let cur = '';
      for (const f of window.HUD_FILES) { if (f.t > t) break; if (f.t >= sc.start) cur = f.name; }
      const bare = !sc.chap, inOpen = sc.id === 'open';
      const logoVis = sc.id === 'credits' || (inOpen && (t < OPEN_DOCK || t >= OPEN_UNDOCK)) ? 'hidden' : 'visible';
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
      const moduleFile = cur.replace(/\.h$/, '.c');
      for (const n in mcells) {
        const item = mcells[n];
        const isCur = n === moduleFile;
        const isLit = lit.has(n);
        if (isCur) {
          item.bx.paint(_MAP_ON, '#000080');
          item.bx.g.setAttribute('transform', 'translate(0,-3)');
        } else if (isLit) {
          item.bx.paint(_MAP_RELATED, '#8186CC');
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
      // 柔和的 Lua 轨道几何背景 + 随停留平滑滑行的小月亮圆点（虚线轨道在月亮周围动态让出净空）
      const orbSvg = svg('svg', { class: 'ch-orbit', viewBox: '0 0 1920 1080' }, card);
      const OCX = 330, OCY = 460, OR = 360, omId = 'ch-orb-mask-' + s.id;
      const omDefs = svg('defs', {}, orbSvg);
      const omMask = svg('mask', { id: omId, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, omDefs);
      svg('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#FFFFFF' }, omMask);
      const orbClear = svg('circle', { cx: OCX + OR, cy: OCY, r: 28, fill: '#000000' }, omMask);
      svg('circle', { cx: OCX, cy: OCY, r: OR, fill: 'none', stroke: '#E2E4F0', 'stroke-width': 2.5, 'stroke-dasharray': '12 10', mask: `url(#${omId})` }, orbSvg);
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
      rows.forEach((row, r) => {
        const y0 = 64 + r * 102, x0 = 178, H = 56;
        // 左侧层名（与 3D 块基线对齐）
        const lbl = svg('text', { x: x0 - 22, y: y0 + 36, 'text-anchor': 'end', 'font-family': 'Sans SC', 'font-size': 26, fill: '#5A5A5A' }, m3);
        lbl.textContent = row.label;
        const step = row.kind === 'host' ? 51 : 92;
        const bw = row.kind === 'api' ? 720 : step - 14;
        row.files.forEach((fname, i) => {
          const x = x0 + i * step + (row.kind === 'host' && i >= DATA.files.programs.length ? 20 : 0);
          const idle = row.kind === 'host' ? _MAP_HOST : _MAP_IDLE;
          const bx = _oblBox(m3, x, y0, bw, H, 14, idle, '#BCC0D4', 1.6);
          // 头文件只在角标写出原名。章节卡的体块不塞入缩小后读不清的文件名。
          if (litSet.has(fname)) litSlabs.push({ bx, idle });
        });
      });

      // 文件名只排一行，给典型文件留出读完的时间。
      const chFiles = CHAP_FILES[s.id] || [];
      const fBox = h('div', 'ch-files', card);
      h('div', 'ch-files-hd', fBox, `重点文件　${chFiles.length} / ${DATA.totals.c}`);
      const fList = h('div', 'ch-files-list', fBox);
      const shown = chFiles.slice(0, 4);
      const pills = shown.map((n) => h('span', 'ch-pill', fList, n));
      if (chFiles.length > shown.length) pills.push(h('span', 'ch-pill', fList, '…'));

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
            sl.bx.g.setAttribute('transform', 'translate(0,-7)');
          } else {
            sl.bx.paint(sl.idle, '#BCC0D4');
            sl.bx.g.setAttribute('transform', '');
          }
        });
      });
      // 轨道月亮缓慢划过一弧（纯函数由 t 决定），同步移动虚线净空遮罩
      F((t) => {
        if (t < t0 - 0.1 || t > t1 + 0.6) return;
        const p = clamp((t - t0) / Math.max(0.5, t1 - t0));
        const ang = -0.85 + p * 0.72;
        const mx = (OCX + OR * Math.cos(ang)).toFixed(1), my = (OCY + OR * Math.sin(ang)).toFixed(1);
        orbMoon.setAttribute('cx', mx); orbMoon.setAttribute('cy', my);
        orbClear.setAttribute('cx', mx); orbClear.setAttribute('cy', my);
      });
      // 分阶段呈现：卡片入场 → 右侧 3D 源码建筑擦入 → 文件徽标组渐入，杜绝章节卡长停留静止
      wipe(mapWrap, tMap, { dir: 'l', d: 0.5 });
      fadeIn(fBox, tMap, { d: 0.52 });
      pills.forEach((el, k) => {
        const tk = tLit0 + 0.06 * k;
        fadeIn(el, tk, { d: 0.22 });
      });

      wipe(card, t0, { dir: 'l', d: 0.4 }); wipeOut(card, t1, { dir: 'r', d: 0.4 });
      sfx('whoosh', t0 - 0.05, { g: 0.6 }); sfx('thud', t0 + 0.32, { g: 0.6 });
    }
  },
};
