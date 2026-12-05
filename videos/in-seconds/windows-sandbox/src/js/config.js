// 「XX 秒速通」的常驻元素：字幕带与秒尺、左上剩余秒数、右上角本集的仪表（沙盒的状态与这一次会话的运行时长）。
// 换场：全片在同一张主机桌面上。open 场景建的桌面底层常驻；其余场景的画布叠在上面，各自的东西只在自己的时段出现，所以场景容器都不隐藏。
// 只有 kernel 一场盖在桌面上：从沙盒窗口里的桌面铺开到全屏，讲完再收回窗口。
document.documentElement.classList.add(LANG);
window.PALETTE = { ink: '#132E4C', paper: '#FFFFFF', ac: '#005FB8', dim: '#5D7489', bg: '#E9F3FA' };
const C = window.PALETTE;
const VH = 968;                                           // 字幕带以上的画幅高度
// 节拍网格：配乐 120 拍/分，画面上的重音吸附到八分音符（0.25 秒）
const Q = (t, g = 0.25) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = 0.25) => Math.floor(t / g + 1e-6) * g;

window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['900 20px "Sans SC"', '字A'],
    ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['900 20px "Inter"', 'Aa0'],
    ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0'], ['800 20px "Mono"', 'A0']],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');
    // ── 字幕带与秒尺：一秒一格，走过的变白；每 10 秒一道中刻度 ──
    const band = h('div', 'band', hud);
    const rs = svg('svg', { width: 1920, height: 40, viewBox: '0 0 1920 40' }, band);
    const X = (s) => 8 + s * (1904 / TOTAL), ticks = [];
    for (let i = 0; i <= TOTAL; i++) {
      const mid = i % 10 === 0, w = mid ? 4 : 2;
      ticks.push(svg('rect', { x: X(i) - w / 2, y: 0, width: w, height: mid ? 16 : 8, class: 'f-dim' }, rs));
    }
    const head = svg('path', { d: 'M-8,30 L0,18 L8,30 Z', class: 'f-paper' }, rs);
    let lastS = -2;
    F((t) => {
      const s = Math.floor(t + 1e-6);
      if (s !== lastS) { for (let i = 0; i <= TOTAL; i++) ticks[i].setAttribute('class', i <= s ? 'f-paper' : 'f-dim'); lastS = s; }
      head.setAttribute('transform', `translate(${X(clamp(t, 0, TOTAL)).toFixed(2)},0)`);
    });
    // ── 左上：剩余秒数；最后五秒逐秒跳一下 ──
    const left = h('div', 'hud-l', hud, `<span class="n"></span><span class="u">秒</span>`), num = left.firstChild;
    const ks = L.scenes.find((x) => x.id === 'kernel');
    classSpans(left, 'oninv', [[Q(T('e3', '重启') + 0.1) + 0.15, M.enabled - 0.15], [ks.start + 0.1, T('k1') + 0.4], [ks.end - 0.6, ks.end - 0.15]]);
    let lastN = null;
    F((t) => { const v = String(Math.max(0, Math.ceil(TOTAL - t - 1e-6))).padStart(3, '0'); if (v !== lastN) { num.textContent = v; lastN = v; } });
    for (let sec = TOTAL - 5; sec < TOTAL; sec++) {
      fromTo(left, sec, { scale: 1 }, { keyframes: [{ scale: 1.25, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '0% 50%', immediateRender: false });
      sfx('tick', sec, { g: 0.6, p: -0.6 });
    }
    // ── 右上：沙盒的状态。片名窗收进这里之后出现；会话运行时显示这一次会话已经运行了多久 ──
    const right = h('div', 'hud-r', hud, ICON.sandbox + '<div class="a">Windows 沙盒</div><div class="b"></div>');
    right.dataset.name = '沙盒状态';
    const line = right.querySelector('.b');
    show(right, M.meter, { y: -12, d: 0.4 });
    const sess = [[M.s1, M.s1x, 1], [M.s2, M.s2x, 2], [M.s3, M.s3x, 3]];
    const mmss = (v) => String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(Math.floor(v % 60)).padStart(2, '0');
    let lastL = null;
    F((t) => {
      let s = '未启用', live = false;
      if (t >= M.enabled) s = '已启用';
      for (const [a, b, n] of sess) {
        if (t >= a && t < b) { s = `会话 ${n} · 运行 ${mmss(t - a)}`; live = true; }
        else if (t >= b) s = n === 1 ? '会话 1 · 已删除' : `会话 ${n} · 已关闭`;
      }
      if (t >= M.s2 - 0.6 && t < M.s2) s = '会话 2 · 启动中';
      if (t >= M.s1 - 0.9 && t < M.s1) s = '会话 1 · 启动中';
      if (t >= M.s3 - 0.6 && t < M.s3) s = '会话 3 · 启动中';
      const k = s + live;
      if (k !== lastL) { line.textContent = s; line.classList.toggle('live', live); lastL = k; }
    });
    for (const [a, b] of sess) { sfx('blip', a, { g: 0.5, p: 0.7 }); }
  },
  after() {
    // 桌面（open）常驻；kernel 一场从沙盒窗口里的桌面铺开到整屏，讲完收回窗口。其余场景只是时间上的分段，内容都画在桌面上。
    const roots = Object.fromEntries(L.scenes.map((s) => [s.id, document.getElementById('sc-' + s.id)]));
    const k = L.scenes.find((s) => s.id === 'kernel'), kr = roots.kernel;
    const R = WIN.inner;                                    // 沙盒窗口里桌面的范围（画面坐标）
    const a0 = k.start - 0.35, a1 = a0 + 0.65, b1 = k.end + 0.35, b0 = b1 - 0.65;
    let last = null;
    F((t) => {
      let v;
      if (t < a0 || t >= b1) v = 'none';
      else {
        const p = t < a1 ? ease.io3(clamp((t - a0) / (a1 - a0))) : t > b0 ? 1 - ease.io3(clamp((t - b0) / (b1 - b0))) : 1;
        const l = R.x * (1 - p), tp = R.y * (1 - p), r = (1920 - R.x - R.w) * (1 - p), b = (1080 - R.y - R.h) * (1 - p);
        v = p >= 1 ? 'full' : `inset(${tp.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${(8 * (1 - p)).toFixed(1)}px)`;
      }
      if (v === last) return; last = v;
      kr.style.display = v === 'none' ? 'none' : '';
      for (const id in roots) if (id !== 'kernel') roots[id].style.visibility = v === 'full' ? 'hidden' : '';     // 全屏时桌面整个被盖住，不必绘制
      kr.style.clipPath = v === 'none' || v === 'full' ? 'none' : v;
    });
    sfx('whoosh', a0, { g: 0.55 }); sfx('whoosh', b0, { g: 0.45, p: 0.3 });
  },
};
