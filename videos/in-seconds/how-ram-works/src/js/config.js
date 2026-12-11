// 本集引擎配置（方向 1 · 阻焊绿板与铜线剖面，128 秒定长，128 BPM 硅晶脉动节拍网格）
document.documentElement.classList.add(LANG);
window.PALETTE = {
  pcb: '#0F291E',
  deep: '#091B13',
  board: '#153B2B',
  line: '#1E4634',
  chip: '#161A18',
  row: '#2A6B4F',
  bdr: '#355B49',
  gold: '#E5A93B',
  silk: '#F5F6F2',
  muted: '#A7BCB0',
  warn: '#D95B38',
};
const C = window.PALETTE;
const VH = 968;                                    // 字幕带以上的有效画幅高度

// 节拍网格：方向 A「硅晶脉动」128 BPM → 1 拍 = 0.46875 s，八分音符 = 0.234375 s
const BPM = 128;
const BEAT = 60 / BPM;
const HALF = BEAT / 2;
const Q = (t, g = HALF) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = HALF) => Math.floor(t / g + 1e-6) * g;
const WIPE = BEAT;                                 // 换场用时：恰为一拍（0.46875s）

window.ENGINE = {
  fonts: [
    ['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['900 20px "Sans SC"', '字A'],
    ['600 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['900 20px "Inter"', 'Aa0'],
    ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0'], ['800 20px "Mono"', 'A0'],
  ],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');

    // ── 底部字幕带与 128 秒刻度尺（每 32 秒长刻度，每 8 秒中刻度，走过变镀金） ──
    const band = h('div', 'band', hud);
    const rs = svg('svg', { width: 1920, height: 34, viewBox: '0 0 1920 34' }, band);
    const X = (s) => 16 + s * (1888 / TOTAL);
    const ticks = [];
    for (let i = 0; i <= TOTAL; i++) {
      const big = i % 32 === 0, mid = i % 8 === 0, w = big ? 3.5 : 2;
      ticks.push(svg('rect', { x: (X(i) - w / 2).toFixed(1), y: 0, width: w, height: big ? 20 : mid ? 13 : 7, fill: C.bdr }, rs));
    }
    const head = svg('path', { d: 'M-6,32 L0,21 L6,32 Z', fill: C.gold }, rs);
    let lastS = -2;
    F((t) => {
      const s = Math.floor(t + 1e-6);
      if (s !== lastS) {
        for (let i = 0; i <= TOTAL; i++) ticks[i].setAttribute('fill', i <= s ? C.gold : C.bdr);
        lastS = s;
      }
      head.setAttribute('transform', `translate(${X(clamp(t, 0, TOTAL)).toFixed(2)},0)`);
    });

    // ── 左上角：剩余秒数倒计时，最后 5 秒逐秒节拍弹跳 ──
    const left = h('div', 'hud-l', hud, '<span class="n">128</span><span class="u">秒</span>');
    const num = left.firstChild;
    let lastN = null;
    F((t) => {
      const v = String(Math.max(0, Math.ceil(TOTAL - t - 1e-6))).padStart(3, '0');
      if (v !== lastN) { num.textContent = v; lastN = v; }
    });
    for (let sec = TOTAL - 5; sec < TOTAL; sec++) {
      fromTo(left, sec, { scale: 1 }, {
        keyframes: [{ scale: 1.24, duration: 0.1, ease: 'power2.out' }, { scale: 1, duration: 0.28, ease: 'power2.inOut' }],
        transformOrigin: '0% 50%', immediateRender: false,
      });
      sfx('tick', sec, { g: 0.72, p: -0.6 });
    }

    // ── 右上角：本集专属仪表「32 ms 电容电量刷新计 + 实时追踪读数」 ──
    const right = h('div', 'hud-r', hud);
    const hk = h('div', 'hk', right, 'DDR5 · 32 ms 刷新');
    const hv = h('div', 'hv', right, '追踪: A (01000001)');
    const hbar = h('div', 'hbar', right);
    const hfill = h('div', 'hfill', hbar);
    window.HUD = { left, right };

    // 按时间段更新仪表读数与电容电量衰减条（纯函数，完全由 t 决定）
    const s5t = L.cues.s5 ? L.cues.s5.start : 38.5;
    const s5e = L.scenes.find((s) => s.id === 'store')?.end || 44.0;
    const labels = [
      [0,     'DDR5 · 本机 129 ns',     '追踪: A (01000001)'],
      [20.25, '1T1C · 32 ms 刷新',      '电容: A = 01000001'],
      [s5t,   '断电 · 电荷泄空',         '易失: 数据已清空'],
      [44.0,  'ACT ROW 04 → RD',        '行缓存: 01000001'],
      [76.25, '64-bit · DDR 双沿',      '实测: 29.19 GB/s'],
      [110.25,'1T1C · 纳秒工作台',      'SRAM ← DRAM → SSD'],
      [120.75,'128 秒 · 内存原理',      'GPL-3.0-or-later'],
    ];
    let lastKey = -1;
    F((t) => {
      let idx = 0;
      for (let i = 0; i < labels.length; i++) if (t >= labels[i][0] - 1e-6) idx = i;
      if (idx !== lastKey) {
        hk.textContent = labels[idx][1];
        hv.textContent = labels[idx][2];
        const isWarn = idx === 2;
        hk.style.color = isWarn ? C.silk : C.gold;
        right.style.borderLeftColor = isWarn ? C.warn : C.gold;
        lastKey = idx;
      }
      // 电容电量条：正常每 2.0s 模拟一次 32 ms 漏电衰减并瞬时补满；断电段（s5）跌至 0%
      let level;
      if (t >= s5t && t < s5e) {
        level = clamp(1 - (t - s5t) / 1.1, 0, 1);
        hfill.style.background = C.warn;
      } else {
        const cyc = (t % 2.0) / 2.0;
        level = Math.exp(-cyc * 0.62); // 从 100% 缓降至 ~54% 触发刷新拉满
        hfill.style.background = C.gold;
      }
      hfill.style.width = (level * 364).toFixed(1) + 'px';
    });

    // 换场金色走线扫描刃
    window.SCAN_EDGE = h('div', 'scan-edge', hud);
  },
  after() {
    const roots = L.scenes.map((s) => document.getElementById('sc-' + s.id));
    const lastClip = roots.map(() => null);
    const edge = window.SCAN_EDGE;
    F((t) => {
      let edgeX = -1;
      L.scenes.forEach((s, i) => {
        const nx = L.scenes[i + 1], root = roots[i];
        const vis = t >= s.start - 1e-6 && (!nx || t < nx.start + WIPE);
        root.style.display = vis ? '' : 'none';
        let clip = 'none';
        if (vis && i > 0 && t < s.start + WIPE) {
          const p = ease.io3(clamp((t - s.start) / WIPE, 0, 1));
          const x = 1920 * p;
          clip = `inset(0px ${(1920 - x).toFixed(1)}px 0px 0px)`;
          edgeX = x;
        }
        if (clip !== lastClip[i]) { root.style.clipPath = clip; lastClip[i] = clip; }
      });
      if (edge) {
        if (edgeX >= 0 && edgeX <= 1920) {
          edge.style.display = '';
          edge.style.left = (edgeX - 3).toFixed(1) + 'px';
        } else {
          edge.style.display = 'none';
        }
      }
    });
    // 场间换场音效：与每场内容动作区分，不过度重复 whoosh
    L.scenes.slice(1).forEach((s, idx) => {
      if (idx === L.scenes.length - 2) sfx('chime', s.start, { g: 0.48, p: 0 });
      else sfx('whoosh', Math.max(0.05, s.start - 0.14), { g: 0.52, p: 0 });
    });
  },
};
