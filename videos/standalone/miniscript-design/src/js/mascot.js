// 吉祥物讲师：按 MiniScript 官网吉祥物（龙猫 Minnie）的形象重绘的 SVG 分件角色，动作全部由时间 t 直接算出。
// 它是本片自绘的讲解角色，不是官网原图；原图另作真实素材上屏（research/MATERIALS.md）。
//
// 用法（场景文件里，t 都是由 T() / Tend() 推出的绝对时刻）：
//   M.move(t, x, y, { d })            走到屏幕上的 (x, y)（脚下中点），带小跳步
//   M.jump(t, { h, d })               原地跳一下（强调、惊喜）
//   M.pose(t, 'rest'|'wave'|'cheer'|'think'|'hips'|'present'|'shrug', { d })
//   M.point(t, 屏幕x, 屏幕y, { d })   举起教鞭指向屏幕上的那一点；M.unpoint(t) 收回
//   M.face(t, 'normal'|'happy'|'surprised'|'think'|'sad'|'determined'|'wink')
//   M.look(t, x, y)                   眼睛看向屏幕上的那一点
//   M.emote(t, 'ex'|'q'|'sweat'|'spark'|'dots', { hold })   惊叹号、问号、汗滴、星星、省略号
//   M.hide(t) / M.show(t)             整只出现、消失
// 口型自动跟着旁白：旁白在说话时嘴一张一合，句间闭上。眨眼、呼吸、耳朵、尾巴的微动由 t 直接算出。
//
// 画面只由 t 决定：所有参数都是关键帧轨道（纯函数），没有累加状态，没有定时器。
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const S = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const mk = (parent) => {
    if (typeof h === 'function') return h('div', 'mascot', parent);
    const d = document.createElement('div'); d.className = 'mascot'; d.style.position = 'absolute'; parent.appendChild(d); return d;
  };

  // 颜色取自官网标志：灰紫的毛、浅色的肚皮、粉色的耳朵内侧、黑色描边；眼睛里的青色取自手册封面的副标题
  const C = {
    line: '#1b181b', fur: '#7d757b', furSh: '#625b60', furDk: '#4e484c', belly: '#f4f0f6', bellySh: '#d9d2de',
    ear: '#eba3bc', earSh: '#d3859f', eye: '#241e22', iris: '#2aa7d6', nose: '#2a2326', mouth: '#8a2f45', tongue: '#f08aa0',
    blush: '#f59ab0', accent: '#ff9040', cyan: '#0092c9', teal: '#004c65', stick: '#f8f8f8', star: '#ffd24a', drop: '#bfe6f7', shadow: 'rgba(40,40,40,0.20)',
  };
  const SW = 5.5;                                   // 描边宽
  const VW = 640, VH = 660, TOP = 580;              // 视口：原点在脚下中点；四周留白给尾巴、教鞭和表情符号
  const SH = { x: 68, y: -166, len: 76 };           // 肩的位置、手臂长
  const DEF = {
    x: 260, y: 950, s: 1, alpha: 1, lean: 0, sq: 0, headTilt: 0, earL: 0, earR: 0, tail: 0,
    armL: 16, armR: -16, armLs: 1, armRs: 1, stick: 0, tx: 0, ty: 0, lookX: 0, lookY: 0,
    eHappy: 0, eSurp: 0, eWink: 0, browTilt: 0, browY: 0, mSmile: 1, mO: 0, blush: 0.35,
    ex: 0, q: 0, sweat: 0, spark: 0, dots: 0,
  };
  const EASE = {
    lin: (k) => k,
    io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    out: (k) => 1 - Math.pow(1 - k, 3),
    in: (k) => k * k * k,
    back: (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    hold: (k) => (k >= 1 ? 1 : 0),
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const hash = (x) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

  // 关键帧轨道：keys = [[t, v, ease], …]（ease 作用于「到达这一帧」的那一段）。任意 t 直接取值，与播放历史无关。
  // d 是这一轨的缺省值：第一个关键帧之前取它（否则第一帧之前会一直停在第一帧的值上：表情第一帧是「惊讶」的话，
  // 它出现之前就一直是惊讶脸）。
  function evalTrack(keys, t, d) {
    const n = keys.length;
    if (t < keys[0][0]) return d;
    if (t === keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (keys[m][0] <= t) lo = m; else hi = m; }
    const a = keys[lo], b = keys[hi];
    return a[1] + (b[1] - a[1]) * EASE[b[2] || 'io']((t - a[0]) / (b[0] - a[0]));
  }

  // 口型：旁白说话时嘴一张一合。优先用配音返回的词时刻；没有词时刻时按字数均分。
  const syl = (s) => { let n = 0; for (const ch of String(s)) { if (/[\u4e00-\u9fff]/.test(ch)) n++; else if (/[A-Za-z0-9]/.test(ch)) n += 0.4; } return Math.max(1, Math.round(n)); };
  let CUES = null;
  function speech(t) {
    if (CUES === null) CUES = typeof L !== 'undefined' && L ? L.order.map((id) => L.cues[id]).filter((c) => !c.silent) : [];
    const cs = CUES;
    let lo = 0, hi = cs.length - 1, c = null;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (cs[m].start <= t) { c = cs[m]; lo = m + 1; } else hi = m - 1; }
    if (!c || t > c.end) return 0;
    const env = Math.min(1, (t - c.start) / 0.05, (c.end - t) / 0.07);
    const ws = c.words, lt = t - c.start;
    if (ws && ws.length) {
      for (let i = 0; i < ws.length; i++) {
        const off = ws[i][0], dur = ws[i][1], wt = ws[i][2];
        if (lt >= off && lt < off + dur && dur > 0.02) {
          const ph = ((lt - off) / dur) * syl(wt), k = Math.floor(ph);
          return Math.pow(Math.sin(Math.PI * (ph - k)), 0.65) * (0.55 + 0.45 * hash(c.start * 7.3 + i * 13.7 + k * 3.1)) * env;
        }
      }
      return 0;
    }
    const ph = (lt / Math.max(0.1, c.d)) * syl(c.tts || ''), k = Math.floor(ph);
    return Math.pow(Math.sin(Math.PI * (ph - k)), 0.65) * (0.55 + 0.45 * hash(c.start * 7.3 + k * 3.1)) * env;
  }

  // ── 造型 ──
  const BODY = 'M -58 -198 C -92 -160, -106 -80, -86 -34 C -70 0, 70 0, 86 -34 C 106 -80, 92 -160, 58 -198 Z';
  const BODY_SH = 'M 58 -198 C 92 -160, 106 -80, 86 -34 C 78 -18, 60 -8, 40 -5 C 72 -40, 80 -120, 40 -198 Z';
  const BELLY = 'M -42 -182 C -70 -136, -74 -70, -52 -36 C -34 -12, 34 -12, 52 -36 C 74 -70, 70 -136, 42 -182 C 20 -172, -20 -172, -42 -182 Z';
  const BELLY_SH = 'M 52 -36 C 74 -70, 70 -136, 42 -182 C 58 -130, 58 -80, 30 -30 C 38 -30, 46 -32, 52 -36 Z';
  const HEAD = 'M 0 -396 C 64 -396, 120 -364, 132 -312 L 154 -298 L 136 -282 L 156 -264 L 132 -250 C 122 -212, 72 -186, 0 -186 C -72 -186, -122 -212, -132 -250 L -156 -264 L -136 -282 L -154 -298 L -132 -312 C -120 -364, -64 -396, 0 -396 Z';
  const HEAD_SH = 'M 0 -396 C 64 -396, 120 -364, 132 -312 L 154 -298 L 136 -282 L 156 -264 L 132 -250 C 122 -212, 72 -186, 0 -186 C 60 -200, 106 -240, 110 -300 C 114 -350, 70 -384, 0 -396 Z';
  const TAIL = 'M 50 -28 C 112 -8, 190 -40, 200 -120 L 220 -112 L 206 -150 L 224 -152 L 200 -186 C 198 -240, 152 -278, 112 -264 C 84 -254, 76 -214, 92 -190 C 84 -150, 74 -96, 50 -28 Z';
  const TAIL_SH = 'M 92 -190 C 84 -150, 74 -96, 50 -28 C 96 -22, 150 -50, 176 -104 C 150 -70, 118 -110, 92 -190 Z';

  function build(root) {
    const P = {};
    const st = (d, fill, parent, w) => S('path', { d, fill, stroke: C.line, 'stroke-width': w || SW, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, parent);
    P.shadow = S('ellipse', { cx: 0, cy: 4, rx: 132, ry: 15, fill: C.shadow }, root);
    P.all = S('g', {}, root);

    // 尾巴
    P.tail = S('g', {}, P.all);
    st(TAIL, C.furDk, P.tail);
    S('path', { d: TAIL_SH, fill: '#3d383b' }, P.tail);

    // 脚
    P.footL = S('g', {}, P.all); P.footR = S('g', {}, P.all);
    for (const [g, sx] of [[P.footL, -1], [P.footR, 1]]) {
      S('ellipse', { cx: sx * 44, cy: -11, rx: 36, ry: 15, fill: C.furDk, stroke: C.line, 'stroke-width': SW }, g);
      S('path', { d: `M ${sx * 44 + sx * 14} -21 L ${sx * 44 + sx * 14} -6 M ${sx * 44 + sx * 27} -18 L ${sx * 44 + sx * 27} -9`, stroke: C.line, 'stroke-width': 3.5, 'stroke-linecap': 'round', fill: 'none' }, g);
    }

    // 身体
    const body = S('g', {}, P.all);
    st(BODY, C.fur, body);
    S('path', { d: BODY_SH, fill: C.furSh }, body);
    S('path', { d: BELLY, fill: C.belly }, body);
    S('path', { d: BELLY_SH, fill: C.bellySh }, body);

    // 头
    P.head = S('g', {}, P.all);
    for (const [k, sx] of [['earL', -1], ['earR', 1]]) {
      const g = S('g', {}, P.head); P[k] = g; g._sx = sx;
      S('ellipse', { cx: 0, cy: -36, rx: 47, ry: 58, fill: C.fur, stroke: C.line, 'stroke-width': SW }, g);
      S('ellipse', { cx: 0, cy: -30, rx: 28, ry: 38, fill: C.ear }, g);
      S('path', { d: 'M -22 -14 C -16 -52, 16 -52, 22 -14 C 10 -30, -10 -30, -22 -14 Z', fill: C.earSh }, g);
    }
    st(HEAD, C.fur, P.head);
    S('path', { d: HEAD_SH, fill: C.furSh }, P.head);
    S('path', { d: 'M -84 -350 C -58 -378, -16 -388, 28 -381', fill: 'none', stroke: '#ffffff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.3 }, P.head);   // 头发的高光
    S('ellipse', { cx: 0, cy: -238, rx: 62, ry: 42, fill: C.belly }, P.head);
    P.blushL = S('ellipse', { cx: -100, cy: -252, rx: 22, ry: 12, fill: C.blush }, P.head);
    P.blushR = S('ellipse', { cx: 100, cy: -252, rx: 22, ry: 12, fill: C.blush }, P.head);
    S('path', { d: 'M -74 -240 L -150 -254 M -74 -230 L -148 -228 M 74 -240 L 150 -254 M 74 -230 L 148 -228', stroke: C.line, 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', opacity: 0.7 }, P.head);

    // 眼睛：普通（大而黑，带高光）/ 开心（弯弯的弧）/ 惊讶（眼白加小瞳孔）
    P.eyes = [];
    for (const sx of [-1, 1]) {
      const g = S('g', {}, P.head);
      const n = S('g', {}, g);
      S('ellipse', { cx: 0, cy: 0, rx: 24, ry: 31, fill: C.eye }, n);
      const iris = S('g', {}, n);
      S('path', { d: 'M -20 10 Q 0 32 20 10 Q 0 22 -20 10 Z', fill: C.iris }, iris);
      S('circle', { cx: -8, cy: -12, r: 9, fill: '#ffffff' }, iris);
      S('circle', { cx: 9, cy: 10, r: 4.2, fill: '#ffffff' }, iris);
      const hp = S('path', { d: 'M -25 8 Q 0 -30 25 8', fill: 'none', stroke: C.eye, 'stroke-width': 8.5, 'stroke-linecap': 'round' }, g);
      const s = S('g', {}, g);
      S('ellipse', { cx: 0, cy: 0, rx: 27, ry: 33, fill: '#ffffff', stroke: C.line, 'stroke-width': 4.5 }, s);
      const pup = S('circle', { cx: 0, cy: 0, r: 9.5, fill: C.eye }, s);
      P.eyes.push({ g, n, iris, hp, s, pup, sx });
    }
    // 眉毛
    P.brows = [];
    for (const sx of [-1, 1]) {
      const g = S('g', {}, P.head);
      S('path', { d: 'M -15 0 Q 0 -5 15 0', fill: 'none', stroke: C.line, 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
      P.brows.push({ g, sx });
    }
    // 鼻子与嘴
    S('path', { d: 'M -10 -268 Q 0 -276 10 -268 Q 7 -257 0 -255 Q -7 -257 -10 -268 Z', fill: C.nose }, P.head);
    P.mouth = S('g', { transform: 'translate(0,-244)' }, P.head);
    P.mSmile = S('path', { d: 'M -17 -1 Q -8 11 0 -1 Q 8 11 17 -1', fill: 'none', stroke: C.line, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, P.mouth);
    P.mFlat = S('path', { d: 'M -12 3 L 12 3', fill: 'none', stroke: C.line, 'stroke-width': 4.5, 'stroke-linecap': 'round' }, P.mouth);
    P.mOpen = S('g', {}, P.mouth);
    P.mOpenE = S('ellipse', { cx: 0, cy: 6, rx: 14, ry: 8, fill: C.mouth, stroke: C.line, 'stroke-width': 4 }, P.mOpen);
    P.mTongue = S('ellipse', { cx: 0, cy: 12, rx: 8, ry: 4, fill: C.tongue }, P.mOpen);
    P.mO = S('circle', { cx: 0, cy: 6, r: 8, fill: C.mouth, stroke: C.line, 'stroke-width': 4 }, P.mouth);

    // 教鞭（在身体之上、手臂之下）
    P.stick = S('g', {}, P.all);
    P.stickO = S('line', { stroke: C.line, 'stroke-width': 11, 'stroke-linecap': 'round' }, P.stick);
    P.stickI = S('line', { stroke: C.stick, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, P.stick);
    P.stickT = S('circle', { r: 10, fill: C.accent, stroke: C.line, 'stroke-width': 3.5 }, P.stick);

    // 手臂（画在最上面：举起来时在脸颊前面）
    P.arms = [];
    for (const sx of [-1, 1]) {
      const g = S('g', {}, P.all);
      S('rect', { x: -17, y: -8, width: 34, height: 86, rx: 17, fill: C.fur, stroke: C.line, 'stroke-width': SW }, g);
      S('circle', { cx: 0, cy: 78, r: 21, fill: C.furDk, stroke: C.line, 'stroke-width': SW }, g);
      S('path', { d: 'M -7 86 L -7 96 M 7 86 L 7 96', stroke: C.line, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, g);
      P.arms.push({ g, sx });
    }

    // 表情符号（漫符）：惊叹号、问号、汗滴、星星、省略号
    P.em = {};
    const em = (name, x, y, inner) => { const g = S('g', {}, root); inner(g); P.em[name] = { g, x, y }; };
    em('ex', 150, -452, (g) => {
      S('path', { d: 'M -11 -56 L 11 -56 L 6 -10 L -6 -10 Z', fill: C.accent, stroke: C.line, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g);
      S('circle', { cx: 0, cy: 8, r: 8.5, fill: C.accent, stroke: C.line, 'stroke-width': 4.5 }, g);
    });
    em('q', 152, -450, (g) => {
      const d = 'M -16 -36 C -16 -64, 20 -64, 20 -36 C 20 -20, 0 -20, 0 -4';
      S('path', { d, fill: 'none', stroke: C.line, 'stroke-width': 19, 'stroke-linecap': 'round' }, g);
      S('path', { d, fill: 'none', stroke: C.cyan, 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
      S('circle', { cx: 0, cy: 14, r: 10.5, fill: C.line }, g); S('circle', { cx: 0, cy: 14, r: 6.5, fill: C.cyan }, g);
    });
    em('sweat', -146, -352, (g) => {
      S('path', { d: 'M 0 -20 C 13 0, 15 16, 0 18 C -15 16, -13 0, 0 -20 Z', fill: C.drop, stroke: C.line, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
      S('path', { d: 'M -5 4 Q -6 10 -2 12', fill: 'none', stroke: '#ffffff', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    });
    em('spark', 0, 0, (g) => {
      const star = (x, y, r) => S('path', { d: `M ${x} ${y - r} L ${x + r * 0.24} ${y - r * 0.24} L ${x + r} ${y} L ${x + r * 0.24} ${y + r * 0.24} L ${x} ${y + r} L ${x - r * 0.24} ${y + r * 0.24} L ${x - r} ${y} L ${x - r * 0.24} ${y - r * 0.24} Z`, fill: C.star, stroke: C.line, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, g);
      star(-168, -398, 22); star(176, -370, 17); star(118, -476, 13);
    });
    em('dots', 178, -468, (g) => {
      for (let i = 0; i < 3; i++) S('circle', { cx: (i - 1) * 26, cy: 0, r: 7.5, fill: '#ffffff', stroke: C.line, 'stroke-width': 4 }, g);
    });
    return P;
  }

  // ── 画：把一组参数写进 SVG ──
  function draw(P, wrap, p) {
    const s = p.s;
    wrap.style.left = (p.x - VW / 2 * s).toFixed(2) + 'px';
    wrap.style.top = (p.y - TOP * s).toFixed(2) + 'px';
    wrap.style.width = (VW * s).toFixed(2) + 'px';
    wrap.style.height = (VH * s).toFixed(2) + 'px';
    wrap.style.opacity = p.alpha.toFixed(3);
    wrap.style.visibility = p.alpha > 0.001 ? 'visible' : 'hidden';
    const show = (e, on) => e.setAttribute('display', on ? 'inline' : 'none');

    const hop = p.hop || 0;
    P.all.setAttribute('transform', `translate(0,${(-hop).toFixed(2)}) rotate(${p.lean.toFixed(2)}) scale(${p.sx.toFixed(4)},${p.sy.toFixed(4)})`);
    const sk = 1 - Math.min(0.45, hop / 260);
    P.shadow.setAttribute('rx', (132 * sk).toFixed(1)); P.shadow.setAttribute('ry', (15 * sk).toFixed(1));
    P.tail.setAttribute('transform', `rotate(${p.tail.toFixed(2)},60,-50)`);
    P.footL.setAttribute('transform', `translate(0,${(-(p.footL || 0)).toFixed(2)})`);
    P.footR.setAttribute('transform', `translate(0,${(-(p.footR || 0)).toFixed(2)})`);
    P.head.setAttribute('transform', `translate(0,${p.headBob.toFixed(2)}) rotate(${p.headTilt.toFixed(2)},0,-196)`);
    P.earL.setAttribute('transform', `translate(-98,-368) rotate(${(-24 + p.earL).toFixed(2)})`);
    P.earR.setAttribute('transform', `translate(98,-368) rotate(${(24 + p.earR).toFixed(2)})`);

    // 眼睛
    const blink = p.blink || 0;
    for (const e of P.eyes) {
      const happy = p.eHappy > 0.5 || (p.eWink > 0.5 && e.sx > 0), surp = p.eSurp > 0.5;
      show(e.n, !happy && !surp); show(e.hp, happy); show(e.s, surp);
      const by = happy ? 1 : 1 - 0.93 * blink;
      e.g.setAttribute('transform', `translate(${e.sx * 58 + p.lookX * 3},${-294 + p.lookY * 2.5}) scale(1,${by.toFixed(3)})`);
      e.iris.setAttribute('transform', `translate(${(p.lookX * 5).toFixed(2)},${(p.lookY * 4.5).toFixed(2)})`);
      e.pup.setAttribute('cx', (p.lookX * 8).toFixed(2)); e.pup.setAttribute('cy', (p.lookY * 9).toFixed(2));
    }
    for (const b of P.brows) b.g.setAttribute('transform', `translate(${b.sx * 58},${(-344 + p.browY).toFixed(2)}) rotate(${(-b.sx * p.browTilt * 17).toFixed(2)})`);
    P.blushL.setAttribute('opacity', p.blush.toFixed(2)); P.blushR.setAttribute('opacity', p.blush.toFixed(2));

    // 嘴：说话时张开，句间闭上；表情决定闭合时的样子
    const open = p.open || 0;
    const isO = p.mO > 0.5;
    show(P.mO, isO); show(P.mOpen, !isO && open > 0.07); show(P.mSmile, !isO && open <= 0.07 && p.mSmile > 0.5); show(P.mFlat, !isO && open <= 0.07 && p.mSmile <= 0.5);
    if (!isO && open > 0.07) {
      const rx = 12 + 6 * open, ry = 3 + 17 * open, cy = 1 + ry * 0.85;
      P.mOpenE.setAttribute('rx', rx.toFixed(2)); P.mOpenE.setAttribute('ry', ry.toFixed(2)); P.mOpenE.setAttribute('cy', cy.toFixed(2));
      P.mTongue.setAttribute('rx', (rx * 0.58).toFixed(2)); P.mTongue.setAttribute('ry', (ry * 0.42).toFixed(2)); P.mTongue.setAttribute('cy', (cy + ry * 0.5).toFixed(2));
    }

    // 手臂与教鞭
    let aL = p.armL, aR = p.armR, lsL = p.armLs, lsR = p.armRs;
    const stick = p.stick || 0;
    show(P.stick, stick > 0.002);
    if (stick > 0.002) {
      // 目标点换算到角色自己的坐标里（去掉位移、跳起、倾斜与挤压）
      const th = p.lean * Math.PI / 180, u = (p.tx - p.x) / s, v = (p.ty - p.y) / s + hop;
      const tx = (u * Math.cos(th) + v * Math.sin(th)) / p.sx, ty = (-u * Math.sin(th) + v * Math.cos(th)) / p.sy;
      const side = p.side || (tx >= 0 ? 1 : -1), sxp = side * SH.x;
      let dx = tx - sxp, dy = ty - SH.y, dist = Math.hypot(dx, dy);
      if (dist < 130) { const k = 130 / Math.max(1, dist); dx *= k; dy *= k; dist = 130; }
      // 手往外侧抬（约 41°），教鞭从脸旁边过去，不挡眼睛
      const ph = Math.atan2(dy, dx) + side * 0.72, w = clamp(stick * 1.5, 0, 1);
      const ls = lerp(1, clamp(dist / 300, 0.95, 1.25), w);
      const ang = Math.atan2(-Math.cos(ph), Math.sin(ph)) * 180 / Math.PI;
      const hx = sxp + Math.cos(ph) * SH.len * ls, hy = SH.y + Math.sin(ph) * SH.len * ls;
      if (side > 0) { aR = lerp(aR, ang, w); lsR = lerp(lsR, ls, w); } else { aL = lerp(aL, ang, w); lsL = lerp(lsL, ls, w); }
      const g = clamp(stick, 0, 1), ex = hx + (tx - hx) * g, ey = hy + (ty - hy) * g;
      for (const ln of [P.stickO, P.stickI]) { ln.setAttribute('x1', hx.toFixed(2)); ln.setAttribute('y1', hy.toFixed(2)); ln.setAttribute('x2', ex.toFixed(2)); ln.setAttribute('y2', ey.toFixed(2)); }
      P.stickT.setAttribute('cx', ex.toFixed(2)); P.stickT.setAttribute('cy', ey.toFixed(2));
    }
    P.arms[0].g.setAttribute('transform', `translate(${-SH.x},${SH.y}) rotate(${aL.toFixed(2)}) scale(1,${lsL.toFixed(3)})`);
    P.arms[1].g.setAttribute('transform', `translate(${SH.x},${SH.y}) rotate(${aR.toFixed(2)}) scale(1,${lsR.toFixed(3)})`);

    // 表情符号
    for (const k in P.em) {
      const e = P.em[k], v = p[k] || 0;
      show(e.g, v > 0.002);
      if (v <= 0.002) continue;
      const sc = v > 1 ? v : Math.min(1, v * 1.6);
      let dy = -hop;
      if (k === 'sweat') dy += 34 * Math.min(1, v);
      e.g.setAttribute('transform', `translate(${e.x},${(e.y + dy).toFixed(2)}) scale(${sc.toFixed(3)})`);
      e.g.setAttribute('opacity', v > 1 ? 1 : Math.min(1, v * 2.2).toFixed(3));
    }
  }

  // ── 角色：轨道 + 动作登记 ──
  function make(parent, o = {}) {
    const wrap = mk(parent);
    wrap.dataset.name = '吉祥物';
    const root = S('svg', { class: 'ms', viewBox: [-VW / 2, -TOP, VW, VH].join(' ') }, wrap);
    root.style.overflow = 'visible';
    const P = build(root);
    if (o.params) { draw(P, wrap, { ...DEF, hop: 0, sx: 1, sy: 1, headBob: 0, blink: 0, footL: 0, footR: 0, open: 0, ...o.params }); return { el: wrap }; }

    const K = {}, walks = [], jumps = [], waves = [], sides = [];
    let compiled = false;
    // 关键帧：[时刻, 值, 到达这一帧的缓动, 是否「起点」]。一段渐变的起点帧不在登记时取值（那时后面的关键帧还没登记，
    // 取到的值取决于调用顺序），而是等整条轨道排好之后，取这一轨在该时刻的值。调用顺序因此不影响结果。
    const resolve = (name, into) => {
      const ks = into || (K[name] || []).slice();
      ks.sort((a, b) => a[0] - b[0]);
      for (const kf of ks) {
        if (!kf[3]) continue;
        let v = DEF[name];
        for (const o of ks) { if (o[0] > kf[0]) break; if (!o[3]) v = o[1]; }
        kf[1] = v;
      }
      return ks;
    };
    const sortAll = () => { for (const k in K) resolve(k, K[k]); compiled = true; };
    const val = (name, t) => (K[name] && K[name].length ? evalTrack(resolve(name), t, DEF[name]) : DEF[name]);
    const key = (name, t, v, ease, lazy) => { (K[name] = K[name] || []).push([t, v, ease || 'io', lazy ? 1 : 0]); compiled = false; };
    const ramp = (name, t, v, d, ease) => { key(name, t, null, 'lin', 1); key(name, t + d, v, ease || 'io'); };

    const api = {
      el: wrap, key, val,
      at(t, o) { for (const k in o) ramp(k, t, o[k], o.d || 0.3); },
      show(t, d = 0.3) { ramp('alpha', t, 1, d, 'out'); },
      hide(t, d = 0.3) { ramp('alpha', t, 0, d, 'in'); },
      move(t, x, y, opt = {}) {
        const d = opt.d || 0.9;
        ramp('x', t, x, d, 'io'); ramp('y', t, y, d, 'io');
        walks.push([t, t + d, x >= val('x', t) ? 1 : -1]);
        if (opt.sfx !== false) sfx('pop', t + d - 0.04, { g: 0.45, p: clamp((x - 960) / 960, -0.6, 0.6) });
      },
      walk(t, d = 2, dir = 1) { walks.push([t, t + d, dir]); },      // 原地走：镜头换站时脚下不停
      jump(t, opt = {}) {
        const d = opt.d || 0.5, h = opt.h || 64;
        jumps.push([t, d, h]);
        const q = val('sq', t - 0.08);
        key('sq', t - 0.08, q, 'lin'); key('sq', t, -0.11, 'out'); key('sq', t + 0.1, 0.1, 'out'); key('sq', t + d - 0.05, 0.07, 'lin'); key('sq', t + d + 0.03, -0.13, 'out'); key('sq', t + d + 0.22, 0, 'back');
        if (opt.sfx !== false) sfx('pop', t + d, { g: 0.5, p: clamp((val('x', t) - 960) / 960, -0.6, 0.6) });
      },
      pose(t, name, opt = {}) {
        const d = opt.d || 0.35, P_ = {
          rest: { armL: 16, armR: -16, armLs: 1, armRs: 1 },
          hips: { armL: 44, armR: -44, armLs: 0.82, armRs: 0.82 },
          cheer: { armL: 152, armR: -152, armLs: 1.12, armRs: 1.12 },
          think: { armL: 16, armR: 136, armLs: 1, armRs: 0.78 },
          present: { armL: 16, armR: -98, armLs: 1, armRs: 1.05 },
          shrug: { armL: 104, armR: -104, armLs: 0.9, armRs: 0.9 },
          write: { armL: 16, armR: -128, armLs: 1, armRs: 1.1 },
        }[name] || {};
        for (const k in P_) ramp(k, t, P_[k], d, 'back');
        if (name === 'wave') { ramp('armR', t, -150, d, 'back'); ramp('armRs', t, 1.12, d, 'back'); waves.push([t + d * 0.6, t + (opt.hold || 1.2)]); }
      },
      point(t, x, y, opt = {}) {
        const d = opt.d || 0.35;
        ramp('stick', t, 1, d, 'out');
        key('tx', t, val('tx', t), 'lin'); key('tx', t + Math.min(0.2, d), x, 'out');
        key('ty', t, val('ty', t), 'lin'); key('ty', t + Math.min(0.2, d), y, 'out');
        sides.push([t, x >= val('x', t + d) ? 1 : -1]);
      },
      unpoint(t, opt = {}) { ramp('stick', t, 0, opt.d || 0.3, 'in'); },
      look(t, x, y, opt = {}) {
        const d = opt.d || 0.25, cx = val('x', t), cy = val('y', t) - 290 * val('s', t);
        ramp('lookX', t, clamp((x - cx) / 260, -1, 1), d); ramp('lookY', t, clamp((y - cy) / 260, -1, 1), d);
      },
      face(t, name) {
        const F = {
          normal: { eHappy: 0, eSurp: 0, eWink: 0, browTilt: 0, browY: 0, mSmile: 1, mO: 0, blush: 0.35 },
          happy: { eHappy: 1, eSurp: 0, eWink: 0, browTilt: 0, browY: -5, mSmile: 1, mO: 0, blush: 0.95 },
          surprised: { eHappy: 0, eSurp: 1, eWink: 0, browTilt: 0, browY: -13, mSmile: 0, mO: 1, blush: 0.2 },
          think: { eHappy: 0, eSurp: 0, eWink: 0, browTilt: -0.45, browY: -5, mSmile: 0, mO: 0, blush: 0.25 },
          sad: { eHappy: 0, eSurp: 0, eWink: 0, browTilt: -1, browY: 3, mSmile: 0, mO: 0, blush: 0.1 },
          determined: { eHappy: 0, eSurp: 0, eWink: 0, browTilt: 1, browY: 5, mSmile: 1, mO: 0, blush: 0.3 },
          wink: { eHappy: 0, eSurp: 0, eWink: 1, browTilt: 0, browY: -3, mSmile: 1, mO: 0, blush: 0.85 },
        }[name] || {};
        for (const k in F) key(k, t, F[k], 'hold');
      },
      emote(t, kind, opt = {}) {
        const hold = opt.hold || 0.9;
        key(kind, t, 0, 'lin'); key(kind, t + 0.22, 1, 'back'); key(kind, t + 0.22 + hold, 1, 'lin'); key(kind, t + 0.22 + hold + 0.18, 0, 'in');
      },
    };

    function params(t) {
      if (!compiled) sortAll();
      const p = { ...DEF };
      for (const k in K) p[k] = evalTrack(K[k], t, DEF[k]);
      // 跳
      let hop = 0;
      for (const [t0, d, h] of jumps) if (t >= t0 && t <= t0 + d) { const k = (t - t0) / d; hop += h * 4 * k * (1 - k); }
      // 走：小跳步，脚交替
      let wamp = 0, wph = 0, wdir = 0;
      for (const [t0, t1, dir] of walks) {
        if (t >= t0 - 0.1 && t <= t1 + 0.14) {
          const a = Math.min(1, (t - t0 + 0.1) / 0.12, (t1 + 0.14 - t) / 0.14);
          if (a > wamp) { wamp = a; wph = (t - t0) / 0.36; wdir = dir; }
        }
      }
      const wsin = Math.sin(2 * Math.PI * wph);
      hop += Math.abs(Math.sin(Math.PI * wph)) * 22 * wamp;
      p.footL = Math.max(0, wsin) * 13 * wamp; p.footR = Math.max(0, -wsin) * 13 * wamp;
      p.armL += wsin * 16 * wamp; p.armR -= wsin * 16 * wamp;
      p.lean += wdir * 7 * wamp;
      // 挥手
      for (const [t0, t1] of waves) if (t >= t0 && t <= t1) p.armR += 22 * Math.sin(2 * Math.PI * 2.8 * (t - t0)) * Math.min(1, (t - t0) / 0.12, (t1 - t) / 0.12);
      // 呼吸、眨眼、耳朵、尾巴
      const br = Math.sin(2 * Math.PI * t / 3.6);
      const open = speech(t);
      p.open = open;
      p.hop = hop;
      p.sy = (1 + p.sq) * (1 + 0.012 * br) * (1 + 0.012 * open);
      p.sx = (1 - p.sq * 0.7) * (1 - 0.008 * br);
      let blink = 0;
      const kb = Math.floor(t / 3.1), tb = 3.1 * kb + 1.6 * hash(kb * 1.7);
      if (Math.abs(t - tb) < 0.09) blink = 1 - Math.abs(t - tb) / 0.09;
      p.blink = p.eSurp > 0.5 ? 0 : blink;
      const ke = Math.floor(t / 5.3), te = 5.3 * ke + 2.4 * hash(ke * 2.3 + 5);
      if (Math.abs(t - te) < 0.16) p.earL += 18 * (1 - Math.abs(t - te) / 0.16);
      if (p.eSurp > 0.5) { p.earL -= 14; p.earR += 14; }
      p.tail += 5 * Math.sin(2 * Math.PI * t / 2.8) - wdir * 9 * wamp + 3 * Math.sin(2 * Math.PI * t / 1.3) * open;
      p.headBob = -1.6 * br - 2.6 * open;
      p.headTilt += 1.4 * Math.sin(2 * Math.PI * t / 5.1) + p.lookX * 3.5;
      // 指向时眼睛跟着教鞭走
      if (p.stick > 0.002) {
        let side = 0;
        for (const [t0, sd] of sides) if (t0 <= t) side = sd;
        p.side = side;
        const w = clamp(p.stick * 1.5, 0, 1);
        p.lookX = lerp(p.lookX, clamp((p.tx - p.x) / 300, -1, 1), w); p.lookY = lerp(p.lookY, clamp((p.ty - (p.y - 290)) / 300, -1, 1), w);
      }
      return p;
    }

    if (typeof F === 'function') F((t) => draw(P, wrap, params(t)));
    api.params = params;
    return api;
  }

  // 元素在屏幕上的那一点（镜头停在 cam 这个位置时）。cam: { x, y, z }；fx / fy 是元素盒子里的相对位置（0–1）
  function aim(el, world, cam, fx = 0.5, fy = 0.5) {
    const b = box(el, world), z = cam.z || 1;
    return { x: (b.x + b.w * fx - cam.x) * z + 960, y: (b.y + b.h * fy - cam.y) * z + 540 };
  }

  window.MASCOT = { make, aim, DEF };
})();
