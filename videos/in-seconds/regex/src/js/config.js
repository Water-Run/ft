// 本片的引擎配置：字体、颜色、节拍网格、常驻元素（字幕带与秒尺、剩余秒数、右上角的仪表）、换场。
// 仪表：「当前正则 + 命中几处」，各场景用 gauge(t, 正则, 处数, 附注) 登记它在某一刻变成什么。
document.documentElement.classList.add(LANG);
window.PALETTE = { bg: '#0D0E12', ink: '#ECE9E2', mute: '#8E8D9A', esc: '#4FD6E0', quant: '#FF6AA8', group: '#FFC24B', alt: '#FF8A4C', anchor: '#A6E35A', bad: '#FF4D4D', line: '#262833' };
const C = window.PALETTE;
const VH = 968;                                           // 字幕带以上的画幅高度
// 节拍网格：配乐 120 拍/分（m1 逐格），一秒两拍；画面上的重音吸附到 0.25 秒
const BEAT = 0.5;
const Q = (t, g = 0.25) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = 0.25) => Math.floor(t / g + 1e-6) * g;
const XF = 0.45;                                          // 换场：新场景叠在旧场景之上淡入的时长

// 仪表的关键帧：[时刻, 正则, 处数（null 不显示）, 附注]
const GAUGE = [];
const gauge = (t, pat, n, note) => GAUGE.push([t, pat, n, note || '']);

window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['900 20px "Sans SC"', '字A'],
    ['500 20px "Inter"', 'Aa0'], ['600 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'],
    ['500 20px "Mono"', 'A0'], ['600 20px "Mono"', 'A0'], ['800 20px "Mono"', 'A0']],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');
    // ── 字幕带与秒尺：一秒一格，走过的变青；每 50 秒一道长刻度 ──
    const band = h('div', 'band', hud);
    const rs = svg('svg', { width: 1920, height: 30, viewBox: '0 0 1920 30' }, band);
    const X = (s) => 8 + s * (1904 / TOTAL), ticks = [];
    for (let i = 0; i <= TOTAL; i++) {
      const big = i % 50 === 0, mid = i % 10 === 0, w = big ? 4 : 2;
      ticks.push(svg('rect', { x: X(i) - w / 2, y: 0, width: w, height: big ? 20 : mid ? 13 : 7, fill: '#3A3C48' }, rs));
    }
    const head = svg('path', { d: 'M-7,28 L0,18 L7,28 Z', fill: C.quant }, rs);
    let lastS = -2;
    F((t) => {
      const s = Math.floor(t + 1e-6);
      if (s !== lastS) { for (let i = 0; i <= TOTAL; i++) ticks[i].setAttribute('fill', i <= s ? C.esc : '#3A3C48'); lastS = s; }
      head.setAttribute('transform', `translate(${X(clamp(t, 0, TOTAL)).toFixed(2)},0)`);
    });
    // ── 左上：剩余秒数；最后五秒逐秒跳一下 ──
    const left = h('div', 'hud-l', hud, `<span class="n"></span><span class="u">${tr('秒', 's')}</span>`), num = left.firstChild;
    let lastN = null;
    F((t) => { const v = String(Math.max(0, Math.ceil(TOTAL - t - 1e-6))).padStart(3, '0'); if (v !== lastN) { num.textContent = v; lastN = v; } });
    for (let sec = TOTAL - 5; sec < TOTAL; sec++) {
      fromTo(left, sec, { scale: 1 }, { keyframes: [{ scale: 1.25, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '0% 50%', immediateRender: false });
      sfx('tick', sec, { g: 0.8, p: -0.6 });
    }
    // ── 右上：仪表。内容由 GAUGE 决定；分四段（正则、处数、单位、附注），哪一段换了内容，只有那一段从 0.35 不透明淡到 1，没换的不动 ──
    const right = h('div', 'hud-r', hud);
    const parts = [h('span', 'g-pat', right), h('span', 'g-n', right), h('span', 'g-u', right), h('span', 'g-note', right)];
    window.HUD = { left, right };
    const htmlOf = (k) => { const [, pat, n, note] = GAUGE[k]; return [pat ? '<span class="tk-slash">/</span>' + hl(pat) + '<span class="tk-slash">/</span>' : '', n == null ? '' : `<b>${n}</b>`, n == null ? '' : tr('处', n === 1 ? 'match' : 'matches'), note || '']; };
    const chg = [];                                        // chg[k][i]：到第 k 个关键帧为止，第 i 段最近一次换内容的时刻
    const changedAt = (k, i) => {
      if (!chg[k]) { const row = [0, 1, 2, 3].map(() => GAUGE[0][0]); for (let j = 1; j <= k; j++) { const a = htmlOf(j - 1), b = htmlOf(j); for (let i = 0; i < 4; i++) if (a[i] !== b[i]) row[i] = GAUGE[j][0]; } chg[k] = row; }
      return chg[k][i];
    };
    const last = [null, null, null, null];
    F((t) => {
      let k = -1;
      for (let i = 0; i < GAUGE.length; i++) if (GAUGE[i][0] <= t) k = i;
      const html = k < 0 ? ['', '', '', ''] : htmlOf(k);
      html.forEach((v, i) => {
        if (v !== last[i]) { parts[i].innerHTML = v; last[i] = v; }
        parts[i].style.opacity = (!v ? 0 : 0.35 + 0.65 * clamp((t - changedAt(k, i)) / 0.25)).toFixed(3);
      });
    });
  },
  after() {
    GAUGE.sort((a, b) => a[0] - b[0]);
    // 换场：新场景叠在旧场景之上淡入（XF 秒），淡完再撤掉旧场景。两场摆在同一位置的对象（字带、年份轴）因此不闪不跳
    const roots = L.scenes.map((s) => document.getElementById('sc-' + s.id)), lastA = roots.map(() => null);
    F((t) => {
      L.scenes.forEach((s, i) => {
        const nx = L.scenes[i + 1], root = roots[i];
        const vis = t >= s.start - 1e-6 && (!nx || t < nx.start + XF);
        root.style.display = vis ? '' : 'none';
        const a = vis && i > 0 ? ease.io3(clamp((t - s.start) / XF)) : 1;
        if (a !== lastA[i]) { root.style.opacity = a.toFixed(3); lastA[i] = a; }
      });
    });
  },
};
