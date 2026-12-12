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

    // ── 右上角：本集专属仪表「32 ms 电容电量刷新计 + 随叙事同步的遥测读数（不剧透后续术语）」 ──
    const right = h('div', 'hud-r', hud);
    const hk = h('div', 'hk', right, 'DDR5 · 本机实测');
    const hv = h('div', 'hv', right, '随机读延迟: 129 ns');
    const hbar = h('div', 'hbar', right);
    const hfill = h('div', 'hfill', hbar);
    window.HUD = { left, right };

    const tO4 = L.cues.o4 ? L.cues.o4.start : 15.2;
    const tS5 = L.cues.s5 ? L.cues.s5.start : 38.0;
    const tR5 = L.cues.r5 ? L.cues.r5.start : 65.4;
    const tF3 = L.cues.f3 ? L.cues.f3.start : 85.5;
    const tF6 = L.cues.f6 ? L.cues.f6.start : 99.9;
    const s5e = L.scenes.find((s) => s.id === 'store')?.end || 44.0;
    const labels = [
      [0,      'DDR5 · 本机实测',        '内存随机读: 129 纳秒',    false],
      [tO4,    '内存条 · 纯电子硅片',    '无机械件 · 通电即达',     false],
      [20.25,  '怎么存 · 1 开关 + 1 电容', '存储字符: A (01000001)', false],
      [tS5,    '断电 · 电荷泄空',        '易失性: 数据清零',        true],
      [43.75,  '怎么读 · 行列直达',      '坐标: 第 4 行 → 字母 A',  false],
      [tR5,    '行缓存 · 整行暂存区',    '整行上千字节就绪',        false],
      [75.5,   '为什么快 ① 纯电直达',    '129 纳秒 vs 慢 873 倍',  false],
      [tF3,    '为什么快 ② 行缓存+DDR',  '实测连续读: 29.19 GB/s', false],
      [tF6,    '存储层级 · 速度对比',    'SRAM 1.6 纳秒 · DRAM',   false],
      [110.25, '全片总结 · 三层分工',    'SRAM ← 内存 → 硬盘',     false],
      [120.75, '128 秒 · 内存原理',      'GPL-3.0-or-later',       false],
    ];
    let lastKey = -1;
    F((t) => {
      let idx = 0;
      for (let i = 0; i < labels.length; i++) if (t >= labels[i][0] - 1e-6) idx = i;
      if (idx !== lastKey) {
        hk.textContent = labels[idx][1];
        hv.textContent = labels[idx][2];
        const isWarn = labels[idx][3];
        hk.style.color = isWarn ? C.silk : C.gold;
        right.style.borderLeftColor = isWarn ? C.warn : C.gold;
        lastKey = idx;
      }
      // 电容电量条：正常每 2.0s 模拟一次 32 ms 漏电衰减并瞬时补满；断电段（s5）跌至 0%
      let level;
      if (t >= tS5 && t < s5e) {
        level = clamp(1 - (t - tS5) / 1.1, 0, 1);
        hfill.style.background = C.warn;
      } else {
        const cyc = (t % 2.0) / 2.0;
        level = Math.exp(-cyc * 0.62);
        hfill.style.background = C.gold;
      }
      hfill.style.width = (level * 364).toFixed(1) + 'px';
    });

    // 换场金色水平总线扫描光束（干净利落，不让两个场景文字重叠裁切）
    window.SCAN_EDGE = h('div', 'scan-edge', hud);
  },
  after() {
    const roots = L.scenes.map((s) => document.getElementById('sc-' + s.id));
    const edge = window.SCAN_EDGE;
    const DIP_OUT = 0.12;
    const DIP_IN = 0.16;
    const BEAM_HALF = 0.14;

    F((t) => {
      let beamY = -1;
      for (let i = 0; i < L.scenes.length; i++) {
        const s = L.scenes[i];
        const nx = L.scenes[i + 1];
        const root = roots[i];
        // 严格单场景可见：任意时刻最多只有一个场景处于显示状态，零跨场重叠、零腰斩文字
        const vis = t >= s.start - 1e-6 && (!nx || t < nx.start - 1e-6);
        root.style.display = vis ? '' : 'none';
        if (vis) {
          let op = 1;
          if (i > 0 && t < s.start + DIP_IN) {
            op = 0.28 + 0.72 * ease.out3(clamp((t - s.start) / DIP_IN, 0, 1));
          } else if (nx && t > nx.start - DIP_OUT) {
            op = 0.28 + 0.72 * (1 - clamp((t - (nx.start - DIP_OUT)) / DIP_OUT, 0, 1));
          }
          root.style.opacity = op.toFixed(3);
        }
        // 场间切点附近扫过一道金色 PCB 总线扫描线
        if (i > 0 && Math.abs(t - s.start) <= BEAM_HALF) {
          const p = clamp((t - (s.start - BEAM_HALF)) / (2 * BEAM_HALF), 0, 1);
          beamY = 108 + ease.io3(p) * 852;
        }
      }
      if (edge) {
        if (beamY >= 0) {
          edge.style.display = '';
          edge.style.top = beamY.toFixed(1) + 'px';
        } else {
          edge.style.display = 'none';
        }
      }
    });

    // 场间换场音效：与每场内容动作区分，不过度重复 whoosh
    L.scenes.slice(1).forEach((s, idx) => {
      if (idx === L.scenes.length - 2) sfx('chime', s.start, { g: 0.48, p: 0 });
      else sfx('whoosh', Math.max(0.05, s.start - 0.10), { g: 0.48, p: 0 });
    });
  },
};
