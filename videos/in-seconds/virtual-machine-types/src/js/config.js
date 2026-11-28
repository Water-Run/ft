/* SPDX-License-Identifier: GPL-3.0-or-later */
// 引擎配置：字体、颜色、节拍网格、常驻元素（字幕带与秒尺、剩余秒数、右上角的仪表）、换场。
// 仪表「离硬件隔几层」：此刻讲到的那个系统或程序，到真实硬件之间隔着几层软件。场景用 gauge(t, 谁, 层数) 登记读数。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#e8eee3', ac: '#c6ed90', acink: '#192318', amber: '#f0b45a', line: '#536257', steel: '#9aa79c', guest: '#7f9a7c', muted: '#b5c0b7', base: '#151b19', deep: '#1b231e' };
const C = window.PALETTE;
const VH = 968;                                           // 字幕带以上的画幅高度；镜头以这块区域为画幅
// 节拍网格：配乐 120 拍/分，一秒两拍。画面上的重音吸附到 0.25 秒上，与配乐同拍
const BEAT = 0.5;
const Q = (t, g = 0.25) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = 0.25) => Math.floor(t / g + 1e-6) * g;
const WIPE = 0.6;                                         // 换场用时
const GAUGE = [];                                         // [t, 谁, 层数]，层数为 null 时显示问号
const gauge = (t, who, n, plates) => { GAUGE.push([t, who, n, plates]); GAUGE.sort((a, b) => a[0] - b[0]); };
// 换场方式：缺省是新场景跟着一道青柠竖线从左往右推进来；'cut' 表示两场的画面在交界处一模一样，直接接上
const TRANSITION = { type1: 'cut' };

window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['900 20px "Sans SC"', '字A'],
    ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['900 20px "Inter"', 'Aa0'],
    ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0'], ['800 20px "Mono"', 'A0']],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');
    // ── 字幕带与秒尺：一秒一格，走过的变成青柠；每 30 秒一道长刻度 ──
    const band = h('div', 'band', hud);
    const rs = svg('svg', { width: 1920, height: 40, viewBox: '0 0 1920 40' }, band);
    const X = (s) => 8 + s * (1904 / TOTAL), ticks = [];
    for (let i = 0; i <= TOTAL; i++) {
      const big = i % 30 === 0, mid = i % 10 === 0, w = big ? 4 : 2;
      ticks.push(svg('rect', { x: X(i) - w / 2, y: 0, width: w, height: big ? 24 : mid ? 15 : 8, fill: C.line }, rs));
    }
    const head = svg('path', { d: 'M-7,34 L0,24 L7,34 Z', fill: C.ac }, rs);
    let lastS = -2;
    F((t) => {
      const s = Math.floor(t + 1e-6);
      if (s !== lastS) { for (let i = 0; i <= TOTAL; i++) ticks[i].setAttribute('fill', i <= s ? C.ac : C.line); lastS = s; }
      head.setAttribute('transform', `translate(${X(clamp(t, 0, TOTAL)).toFixed(2)},0)`);
    });
    // ── 左上：剩余秒数；最后五秒逐秒跳一下 ──
    const left = h('div', 'hud-l', hud, `<span class="n"></span><span class="u">秒</span>`), num = left.firstChild;
    let lastN = null;
    F((t) => { const v = String(Math.max(0, Math.ceil(TOTAL - t - 1e-6))).padStart(3, '0'); if (v !== lastN) { num.textContent = v; lastN = v; } });
    for (let sec = TOTAL - 5; sec < TOTAL; sec++) {
      fromTo(left, sec, { scale: 1 }, { keyframes: [{ scale: 1.28, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '0% 50%', immediateRender: false });
      sfx('tick', sec, { g: 0.8, p: -0.6 });
    }
    // ── 右上：离硬件隔几层。上一行是此刻讲到的对象，下一行是层数与一摞小板（钢灰是硬件） ──
    const right = h('div', 'hud-r', hud);
    const who = h('div', 'who', right), val = h('div', 'val', right);
    const label = h('span', '', val, '隔'), n = h('span', 'n', val), unit = h('span', '', val, '层软件');
    const plates = h('div', 'plates', val);
    window.HUD = { left, right };
    // 示意：机柜、器件、内存格子都是原理示意（docs/standards.md 第 1 节）。从机柜出现到对比讲完一直标着
    const sy = h('div', 'mark-sy', hud, '示意');
    const sy0 = L.cues.o4.start - 0.6, sy1 = L.scenes.find((x) => x.id === 'outro').start;
    let lastSy = null;
    F((t) => { const v = t >= sy0 && t < sy1; if (v !== lastSy) { sy.style.visibility = v ? 'visible' : 'hidden'; lastSy = v; } });
    let lastK = null;
    F((t) => {
      let k = -1;
      for (let i = 0; i < GAUGE.length && GAUGE[i][0] <= t + 1e-6; i++) k = i;
      if (k !== lastK) {
        lastK = k;
        const g = GAUGE[k];
        if (!g || g[1] == null) { right.style.visibility = 'hidden'; }
        else {
          right.style.visibility = 'visible';
          who.textContent = g[1] + ' → 硬件';
          n.innerHTML = g[2] == null ? '?' : String(g[2]).replace(/\s*或\s*/, '<small class="or">或</small>');
          n.style.color = g[2] == null ? C.amber : '';
          const np = typeof g[2] === 'number' ? g[2] : (g[3] || 0);
          plates.innerHTML = '<i class="hw"></i>' + '<i></i>'.repeat(np);
        }
      }
      // 读数换了之后 0.3 秒内淡入，不在一帧里跳
      const g = GAUGE[k];
      const a = g ? clamp((t - g[0]) / 0.3) : 1;
      val.style.opacity = (0.25 + 0.75 * a).toFixed(3);
    });
  },
  after() {
    // 场景的显隐与换场：新场景跟着一道青柠竖线从左往右推进来（WIPE 秒）；TRANSITION 里标 'cut' 的直接接上
    const roots = L.scenes.map((s) => document.getElementById('sc-' + s.id)), lastClip = roots.map(() => null);
    const edge = h('div', 'blk', document.getElementById('scenes')); css(edge, { top: '0px', width: '6px', height: VH + 'px', background: 'var(--ac)' });
    let lastEdge = null;
    F((t) => {
      let ex = null;
      L.scenes.forEach((s, i) => {
        const nx = L.scenes[i + 1], root = roots[i];
        const wipeIn = i > 0 && TRANSITION[s.id] !== 'cut';
        const nxWipe = nx && TRANSITION[nx.id] !== 'cut';
        const vis = t >= s.start - 1e-6 && (!nx || t < nx.start + (nxWipe ? WIPE : 0) - 1e-6);
        root.style.display = vis ? '' : 'none';
        let clip = 'none';
        if (vis && wipeIn && t < s.start + WIPE) {
          const k = ease.io3(clamp((t - s.start) / WIPE));
          clip = `inset(0px ${(1920 * (1 - k)).toFixed(1)}px 0px 0px)`;
          ex = 1920 * k;
        }
        if (clip !== lastClip[i]) { root.style.clipPath = clip; lastClip[i] = clip; }
      });
      const e = ex == null ? 'none' : `${(ex - 3).toFixed(1)}`;
      if (e !== lastEdge) { lastEdge = e; if (ex == null) edge.style.display = 'none'; else { edge.style.display = ''; edge.style.left = e + 'px'; } }
    });
    for (const s of L.scenes.slice(1)) if (TRANSITION[s.id] !== 'cut') sfx('whoosh', s.start - 0.1, { g: 0.6 });
  },
};
