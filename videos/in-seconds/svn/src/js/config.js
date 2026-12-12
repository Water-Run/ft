// 本片引擎配置：方向 A 调色板、字体、常驻秒尺与倒计时、右上角「中心仓库版本仪表」、档案页直刷换场。
document.documentElement.classList.add(LANG);
window.PALETTE = {
  paper: '#FAF7EE',
  ink: '#142E57',
  mid: '#315891',
  tint: '#CCDBED',
  bright: '#2353AC',
  mark: '#BD3D1D',
  pale: '#FFD6B6',
  white: '#FFFFFF',
};
const C = window.PALETTE;
const VH = 968;
const BEAT = 0.5;
const Q = (t, g = 0.25) => Math.round(t / g + 1e-6) * g;
const Qf = (t, g = 0.25) => Math.floor(t / g + 1e-6) * g;
const WIPE = 0.5;

// 仓库版本里程碑：由时间线推算，不写死秒数。
// 右上角仪表在 stale / update / resolve 期间都保持「第 2 版」，直到 c5 说出「第 3 版」才跳至第 3 版。
function repoStateAt(t) {
  const tR1 = T('a2', '第 1 版');
  const tR2 = T('b2', '第 2 版');
  const tR3 = T('c5', '第 3 版');
  const tOff0 = T('d3', '连不上');
  const tOff1 = T('d4', '大家');
  const offline = t >= tOff0 && t < tOff1;
  if (t < tR1) return { rev: 0, label: '仓库 / 等待导入', offline: false };
  if (t < tR2) return { rev: 1, label: '仓库 / 第 1 版', offline: false };
  if (t < tR3) return { rev: 2, label: '仓库 / 第 2 版', offline: false };
  if (offline) return { rev: 3, label: '仓库 / 不可达 · 第 3 版', offline: true };
  return { rev: 3, label: '仓库 / 第 3 版', offline: false };
}

window.ENGINE = {
  fonts: [
    ['500 20px "Sans SC"', '字A'],
    ['600 20px "Sans SC"', '字A'],
    ['700 20px "Sans SC"', '字A'],
    ['800 20px "Sans SC"', '字A'],
    ['900 20px "Sans SC"', '字A'],
    ['700 20px "Inter"', 'Aa0'],
    ['800 20px "Inter"', 'Aa0'],
    ['900 20px "Inter"', 'Aa0'],
    ['600 20px "Mono"', 'A0'],
    ['700 20px "Mono"', 'A0'],
    ['800 20px "Mono"', 'A0'],
  ],
  sceneFade: false,
  chrome() {
    const hud = document.getElementById('hud');

    // ── 底部字幕带与 100 秒尺（968..1080，完全位于字幕带内，不干扰上方内容区） ──
    const band = h('div', 'band', hud);
    const rs = svg('svg', { width: 1920, height: 32, viewBox: '0 0 1920 32' }, band);
    const trackBg = svg('rect', { x: 0, y: 0, width: 1920, height: 4, fill: C.tint }, rs);
    const trackFill = svg('rect', { x: 0, y: 0, width: 0, height: 5, fill: C.mark }, rs);
    const X = (s) => 12 + s * (1896 / TOTAL);
    const ticks = [];
    for (let i = 0; i <= TOTAL; i++) {
      const big = i % 10 === 0, mid = i % 5 === 0, w = big ? 4 : 2;
      ticks.push(svg('rect', { x: X(i) - w / 2, y: 4, width: w, height: big ? 20 : mid ? 13 : 8, fill: C.mid }, rs));
    }

    // ── 左上：剩余秒数 + SVN 常驻身份标识（片名卡之后亮起） ──
    const left = h('div', 'hud-l', hud, '<span class="n">100</span><span class="u">秒</span><span class="badge">SVN</span>');
    const numEl = left.children[0];
    const badgeEl = left.children[2];
    const badgeStart = T('a1') - 0.5;

    for (let sec = TOTAL - 5; sec < TOTAL; sec++) {
      fromTo(
        numEl,
        sec,
        { scale: 1 },
        {
          keyframes: [
            { scale: 1.24, duration: 0.1, ease: 'power2.out' },
            { scale: 1, duration: 0.28, ease: 'power2.inOut' },
          ],
          transformOrigin: '0% 50%',
          immediateRender: false,
        }
      );
      sfx('tick', sec, { g: 0.72, p: -0.6 });
    }

    // ── 右上：本集专属仪表「中心仓库版本表」 ──
    const right = h('div', 'hud-r', hud,
      '<span class="hud-r-txt">仓库 / 等待导入</span>' +
      '<div class="hud-r-slots">' +
        '<span class="hud-slot">r1</span>' +
        '<span class="hud-slot">r2</span>' +
        '<span class="hud-slot">r3</span>' +
      '</div>'
    );
    const rTxt = right.querySelector('.hud-r-txt');
    const rSlots = [...right.querySelectorAll('.hud-slot')];

    // 换场时的朱红纵线
    const rule = h('div', 'wipe-rule', hud);
    rule.style.display = 'none';

    window.HUD = { band, left, right, rule };

    const outroStart = L.scenes[L.scenes.length - 1].start;
    const capEl = document.getElementById('caption');
    let lastSec = -2, lastNum = null, lastKey = null, lastDark = null, lastBadge = null;

    F((t) => {
      const dark = t >= outroStart + WIPE * 0.5;
      const s = Math.floor(t + 1e-6);
      if (s !== lastSec || dark !== lastDark) {
        const idleCol = dark ? C.tint : C.mid;
        for (let i = 0; i <= TOTAL; i++) {
          ticks[i].setAttribute('fill', i <= s ? C.mark : idleCol);
        }
        trackBg.setAttribute('fill', dark ? C.mid : C.tint);
        lastSec = s;
      }
      trackFill.setAttribute('width', (12 + clamp(t, 0, TOTAL) * (1896 / TOTAL)).toFixed(1));

      const v = String(Math.max(0, Math.ceil(TOTAL - t - 1e-6))).padStart(3, '0');
      if (v !== lastNum) { numEl.textContent = v; lastNum = v; }

      const showBadge = t >= badgeStart && !dark;
      if (showBadge !== lastBadge) {
        badgeEl.style.display = showBadge ? '' : 'none';
        lastBadge = showBadge;
      }

      const st = repoStateAt(t);
      const key = `${st.rev}|${st.offline ? 1 : 0}|${dark ? 1 : 0}`;
      if (key !== lastKey) {
        rTxt.textContent = st.label;
        right.className = 'hud-r' + (st.offline ? ' hud-off' : '') + (dark ? ' hud-dark' : '');
        rSlots.forEach((slot, idx) => {
          const n = idx + 1;
          slot.className = 'hud-slot' + (n === st.rev ? ' now' : n < st.rev ? ' done' : '');
        });
        lastKey = key;
      }

      if (dark !== lastDark) {
        band.className = dark ? 'band band-dark' : 'band';
        left.className = dark ? 'hud-l hud-dark' : 'hud-l';
        if (capEl) capEl.className = dark ? 'cap-dark' : '';
        lastDark = dark;
      }
    });
  },
  after() {
    // 场间换场：档案页从左向右干脆切入，带一道细朱红标线随边界滑过
    const roots = L.scenes.map((s) => document.getElementById('sc-' + s.id));
    const lastClip = roots.map(() => null);
    const rule = window.HUD.rule;

    F((t) => {
      let ruleX = null;
      L.scenes.forEach((s, i) => {
        const nx = L.scenes[i + 1], root = roots[i];
        const vis = t >= s.start - 1e-6 && (!nx || t < nx.start + WIPE);
        root.style.display = vis ? '' : 'none';
        let clip = 'none';
        if (vis && i > 0 && t < s.start + WIPE) {
          const k = ease.io3(clamp((t - s.start) / WIPE));
          const x = 1920 * k;
          clip = `inset(0px ${(1920 - x).toFixed(1)}px 0px 0px)`;
          ruleX = x;
        }
        if (clip !== lastClip[i]) { root.style.clipPath = clip; lastClip[i] = clip; }
      });
      if (ruleX != null && ruleX > 4 && ruleX < 1916) {
        rule.style.display = '';
        rule.style.left = (ruleX - 4).toFixed(1) + 'px';
      } else {
        rule.style.display = 'none';
      }
    });

    // 仅给真正切换画面的场间配轻气流声，避免所有切换同质化
    for (const s of L.scenes.slice(1)) {
      sfx('whoosh', s.start - 0.12, { g: 0.45 });
    }
  },
};
