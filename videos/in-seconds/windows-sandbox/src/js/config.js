// 「XX 秒速通」的常驻元素：字幕带与秒尺、左上剩余秒数；本集另有顶部的四段标签（功能 · 上手 · 原理 · 历史）与右上角的沙盒状态。
// 换场：功能、上手两段都在主机桌面上，硬切时画面相同；原理一段从沙盒窗口里的桌面铺开到全屏；历史一段淡入回到桌面；片尾淡入。
document.documentElement.classList.add(LANG);

window.ENGINE = {
  fonts: [['400 20px "SegUIVar"', 'Aa0'], ['600 20px "SegUIVar"', 'Aa0'], ['400 20px "YaHeiUI"', '字'], ['700 20px "YaHeiUI"', '字'], ['400 20px "Consolas"', 'A0'], ['400 20px "FluentIcons"', '']],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');
    // ── 字幕带与秒尺 ──
    const band = h('div', 'band', hud);
    const rs = svg('svg', { width: 1920, height: 40, viewBox: '0 0 1920 40' }, band);
    const X = (s) => 8 + s * (1904 / TOTAL), ticks = [];
    for (let i = 0; i <= TOTAL; i++) { const mid = i % 10 === 0, w = mid ? 4 : 2; ticks.push(svg('rect', { x: X(i) - w / 2, y: 0, width: w, height: mid ? 16 : 8, class: 'f-dim' }, rs)); }
    const head = svg('path', { d: 'M-8,30 L0,18 L8,30 Z', class: 'f-paper' }, rs);
    let lastS = -2;
    F((t) => {
      const s = Math.floor(t + 1e-6);
      if (s !== lastS) { for (let i = 0; i <= TOTAL; i++) ticks[i].setAttribute('class', i <= s ? 'f-paper' : 'f-dim'); lastS = s; }
      head.setAttribute('transform', `translate(${X(clamp(t, 0, TOTAL)).toFixed(2)},0)`);
    });
    // ── 左上：剩余秒数 ──
    const left = h('div', 'hud-l', hud, '<span class="n"></span><span class="u">秒</span>'), num = left.firstChild;
    let lastN = null;
    F((t) => { const v = String(Math.max(0, Math.ceil(TOTAL - t - 1e-6))).padStart(3, '0'); if (v !== lastN) { num.textContent = v; lastN = v; } });
    for (let sec = TOTAL - 5; sec < TOTAL; sec++) {
      fromTo(left, sec, { scale: 1 }, { keyframes: [{ scale: 1.18, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.3, ease: 'power2.inOut' }], transformOrigin: '0% 50%', immediateRender: false });
      sfx('tick', sec, { g: 0.6, p: -0.6 });
    }
    // ── 顶部：四段标签，指示条滑到当前这一段 ──
    const tabs = h('div', 'tabs', hud); tabs.dataset.name = '分段';
    const PARTS = [['open', '功能'], ['setup', '上手'], ['kernel', '原理'], ['history', '历史']];
    const tabEls = PARTS.map(([, n], i) => { const d = h('div', '', tabs, n); d.style.left = i * 150 + 'px'; return d; });
    const bar = h('i', '', tabs); bar.style.left = '55px';
    PARTS.forEach(([id], i) => {
      const s = SC(id); classSpans(tabEls[i], 'on', [[s.start, s.end]]);
      if (i > 0) { fromTo(bar, s.start, { x: (i - 1) * 150 }, { x: i * 150, duration: 0.45, ease: FLUENT, immediateRender: false }); sfx('blip', s.start, { g: 0.4 }); }
    });
    set(bar, 0, { x: 0 });
    fin(tabs, 0.2, { from: { y: -10 } });
    fout(tabs, SC('outro').start, { d: 0.3 }); fout(left, SC('outro').start, { d: 0.3 });
    // ── 右上：沙盒的状态（会话与运行时长）──
    const right = h('div', 'hud-r', hud, `<img src="${W('app-sbapp.png')}"><div class="a">Windows 沙盒</div><div class="b"></div>`);
    right.dataset.name = '沙盒状态';
    const line = right.querySelector('.b');
    fin(right, M.s1 - 0.2, { from: { y: -10 } }); fout(right, SC('kernel').start + 0.3);
    const mmss = (v) => String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(Math.floor(v % 60)).padStart(2, '0');
    const sess = [[M.s1, M.s1x, 1], [M.s2, SC('setup').start, 2], [M.s3, M.s4 - 0.8, 3], [M.s4, 999, 4]];
    let lastL = null;
    F((t) => {
      let s = '', live = false;
      for (const [a, b, n] of sess) { if (t >= a && t < b) { s = `会话 ${n} · 运行 ${mmss(t - a)}`; live = true; } else if (t >= b && b < 999) s = n === 1 ? '会话 1 · 内容已删除' : `会话 ${n} · 已关闭`; }
      if (t >= SC('setup').start && t < M.enabled) { s = '尚未启用'; live = false; }
      if (t >= M.enabled && t < M.s3) { s = '已启用'; live = false; }
      if (t >= M.s4 && t < 999) s += ' · 断网';
      const k = s + live;
      if (k !== lastL) { line.textContent = s; line.classList.toggle('live', live); lastL = k; }
    });
  },
  after() {
    const R = Object.fromEntries(L.scenes.map((s) => [s.id, document.getElementById('sc-' + s.id)]));
    const op = SC('open'), su = SC('setup'), k = SC('kernel'), hi = SC('history'), ou = SC('outro');
    const D = { x: SB.x, y: SB.y + 64, w: SB.w, h: SB.h - 64 };       // 沙盒窗口里桌面的范围
    const a0 = k.start - 0.35, a1 = a0 + 0.85;
    let last = null;
    F((t) => {
      const vis = {
        open: t < su.start + 0.05,
        setup: t >= su.start && t < a1,
        kernel: t >= a0 && t < hi.start + 0.6,
        history: t >= hi.start && t < ou.start + 0.6,
        outro: t >= ou.start,
      };
      let clip = 'none';
      if (t >= a0 && t < a1) {
        const p = ease.io3(clamp((t - a0) / (a1 - a0)));
        clip = `inset(${(D.y * (1 - p)).toFixed(1)}px ${((1920 - D.x - D.w) * (1 - p)).toFixed(1)}px ${((1080 - D.y - D.h) * (1 - p)).toFixed(1)}px ${(D.x * (1 - p)).toFixed(1)}px)`;
      }
      const key = JSON.stringify(vis) + clip;
      if (key === last) return; last = key;
      for (const id in R) R[id].style.display = vis[id] ? '' : 'none';
      R.kernel.style.clipPath = clip;
      R.kernel.style.opacity = t >= a0 && t < a0 + 0.3 ? ((t - a0) / 0.3).toFixed(3) : '';   // 先在窗口里淡入，再铺开：两张壁纸的裁切不一样，直接换会跳一下
    });
    // 历史与片尾淡入（盖在上一场上面）
    fromTo(R.history, hi.start, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' });
    fromTo(R.outro, ou.start, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' });
    sfx('whoosh', a0, { g: 0.5 }); sfx('whoosh', hi.start, { g: 0.4 });
  },
};
