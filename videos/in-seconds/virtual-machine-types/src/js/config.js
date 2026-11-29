/* SPDX-License-Identifier: GPL-3.0-or-later */
// 引擎配置：字体、颜色、节拍网格、常驻元素（字幕带与秒尺、剩余秒数、右上角挂着的开头那个问题）、换场。
// 右上角：「VMware 里的 Linux =? JVM」，各带自己的徽标。讲到哪一个，哪一个亮；起了名字就换成名字（徽标留着）；回答开头时「=?」变成「≠」。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#e8eee3', ac: '#c6ed90', acink: '#192318', amber: '#f0b45a', line: '#536257', steel: '#9aa79c', guest: '#7f9a7c', muted: '#b5c0b7', base: '#151b19', deep: '#1b231e' };
const C = window.PALETTE;
const VH = 968;                                           // 字幕带以上的画幅高度；镜头以这块区域为画幅
// 节拍网格：配乐 120 拍/分，一秒两拍。画面上的重音吸附到 0.25 秒上，与配乐同拍
const BEAT = 0.5;
const Q = (t, g = 0.25) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = 0.25) => Math.floor(t / g + 1e-6) * g;
const WIPE = 0.6;                                         // 换场用时
// 换场方式：缺省是新场景跟着一道青柠竖线从左往右推进来；'cut' 表示两场的画面在交界处一模一样，直接接上
const TRANSITION = { type2: 'cut', type1: 'cut' };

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
    // ── 右上：开头那个问题一直挂着 ──
    const q = h('div', 'hud-q', hud);
    const qa = h('span', 'qi', q), qop = h('span', 'qop', q), qb = h('span', 'qi', q);
    window.HUD = { left, right: q };
    const outro = L.scenes.find((x) => x.id === 'outro'), sc = (id) => L.scenes.find((x) => x.id === id);
    const tShow = L.cues.o4.start - 0.3, tFirst = T('o4', '第一个') - 0.1;
    const tNameA = T('o9', '系统虚拟机') - 0.1, tNameB = T('j11', '进程虚拟机') - 0.1, tNe = T('c1', '差得很远') - 0.1;
    const tB = sc('process').start, tBoth = sc('compare').start;
    // 换字时先淡下去再回来（0.3 秒），亮灭用 0.35 秒过渡：都只由 t 决定
    const dip = (t, t0) => clamp(Math.abs(t - t0) / 0.15);
    const ramp = (t, t0) => clamp((t - t0) / 0.35);
    const last = {};
    const set = (el, k, v, f) => { if (last[k] !== v) { last[k] = v; f(el, v); } };
    // 示意：机柜、器件、内存格子都是原理示意（docs/standards.md 第 1 节）。从机柜出现到对比讲完一直标着
    const sy = h('div', 'mark-sy', hud, '示意');
    const sy0 = L.cues.o4.start - 0.6, sy1 = outro.start;
    F((t) => {
      set(sy, 'sy', t >= sy0 && t < sy1, (e, v) => { e.style.visibility = v ? 'visible' : 'hidden'; });
      const vis = t >= tShow && t < outro.start;
      set(q, 'vis', vis, (e, v) => { e.style.visibility = v ? 'visible' : 'hidden'; });
      if (!vis) return;
      q.style.opacity = Math.min(clamp((t - tShow) / 0.4), clamp((outro.start - t) / 0.3)).toFixed(3);
      set(qa, 'a', t < tNameA ? lg('vmws', 34, 3) + 'VMware 里的' + lg('linux', 34, 3) + 'Linux' : lg('vmws', 34, 3) + '系统虚拟机', (e, v) => { e.innerHTML = v; });
      set(qb, 'b', t < tNameB ? lg('java', 34, 3) + 'JVM' : lg('java', 34, 3) + '进程虚拟机', (e, v) => { e.innerHTML = v; });
      set(qop, 'op', t < tNe ? '=?' : '≠', (e, v) => { e.textContent = v; });
      // 亮：第一个从「先看第一个」亮到 JVM 一场开始；第二个从 JVM 一场亮到结束；回答开头时两个都亮
      const onA = t < tB ? ramp(t, tFirst) : (t < tBoth ? 1 - ramp(t, tB) : ramp(t, tBoth));
      const onB = t < tB ? 0 : ramp(t, tB);
      [[qa, onA, tNameA], [qb, onB, tNameB]].forEach(([e, on, tn]) => {
        e.style.opacity = ((0.5 + 0.5 * on) * dip(t, tn)).toFixed(3);
        e.style.borderColor = on > 0.5 ? C.ac : C.line;
        e.style.color = on > 0.5 ? C.ink : C.muted;
      });
      qop.style.opacity = dip(t, tNe).toFixed(3);
      qop.style.color = t < tNe ? C.amber : C.ac;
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
