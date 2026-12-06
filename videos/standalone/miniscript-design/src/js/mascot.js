// 吉祥物讲师：按 MiniScript 官网吉祥物仿制的讲解角色。
// 形象来自图像模型生成的 16 格姿势表（src/assets/mascot/，测量值在 mascot_sheet.js）；动作由本文件在浏览器里补间：
// 位置连续缓动、姿势之间交叉淡变、走路四帧循环、说话时嘴部开合、眨眼、起跳时的挤压拉伸。教鞭、表情符号、脚下阴影用代码画。
// 它是本片生成的讲解角色，不是官网原图；原图另作真实素材上屏（research/MATERIALS.md）。
//
// 用法（场景文件里，t 都是由 T() / Tend() 推出的绝对时刻）：
//   M.move(t, x, y, { d })            走到屏幕上的 (x, y)（脚下中点）
//   M.walk(t, d, dir)                 原地走（镜头换站时脚下不停）
//   M.jump(t, { h, d })               原地跳一下（强调、惊喜）
//   M.pose(t, 'rest'|'wave'|'cheer'|'think'|'hips'|'present'|'shrug'|'startled'|'wink'|'finger', { d })
//   M.face(t, 'normal'|'happy'|'surprised'|'think'|'sad'|'determined'|'wink')   整套表情（姿势表里表情都带着身体姿势）
//   M.point(t, 屏幕x, 屏幕y, { d })   举起教鞭指向屏幕上的那一点；M.unpoint(t) 收回
//   M.emote(t, 'ex'|'q'|'sweat'|'spark'|'dots', { hold })   惊叹号、问号、汗滴、星星、省略号
//   M.show(t) / M.hide(t)             整只出现、消失
//   M.at(t, { x, y, s, alpha, d })    直接给参数打关键帧
//   M.look(t, x, y)                   保留的接口：姿势表里的眼睛不会转，不做任何事
// 姿势和表情共用一条姿势轨道：同一时刻后登记的覆盖先登记的。
// 画面只由 t 决定：所有参数都是关键帧轨道（纯函数），没有累加状态，没有定时器。
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const S = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const SH = window.MASCOT_SHEET, C = SH.cell;
  const K = 0.5;                                                    // 一格 1024 px，s = 1 时在屏幕上显示为 512 px
  const PAD = 48;                                                   // 画布四周的余量（源像素）：走路帧按肚皮对齐后，尾巴尖会伸出格子
  const AX = SH.anchor.stand[0], AY = SH.anchor.stand[1];           // 画布上的脚下中点（站立姿势）
  const WDX = AX - SH.anchor.walk[0], WDY = AY - SH.anchor.walk[1]; // 走路帧画进画布时的偏移：肚皮中心对齐站立姿势，脚底落在同一条地面线上
  const SRC = { base: 'assets/mascot/sheet_base.png', talk: 'assets/mascot/sheet_talk.png', walktalk: 'assets/mascot/sheet_walktalk.png' };
  const CELL = {}; for (const c of SH.cells) CELL[c.id] = c;
  const POSE = { rest: 1, pointL: 2, pointR: 3, think: 4, present: 5, shrug: 6, cheer: 7, startled: 8, wave: 9, hips: 10, wink: 11, finger: 12 };
  const FACE = { normal: 1, happy: 11, surprised: 8, think: 4, sad: 6, determined: 10, wink: 11 };
  const WALK = [13, 14, 15, 16];
  const STEP = 190;                                                 // 走位时每一步对应的屏幕位移（s = 1），腿的相位跟着位移走
  const STEP_T = 0.28;                                              // 原地走时每一步的时间
  const XFADE = 0.16;                                               // 换姿势的交叉淡变上限（秒）
  const INK = '#1b181b';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  const back = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const hash = (x) => { const s = Math.sin(x * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const EASE = {
    lin: (k) => k,
    io: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    out: (k) => 1 - Math.pow(1 - k, 3),
    in: (k) => k * k * k,
    back,
    hold: (k) => (k >= 1 ? 1 : 0),
  };
  // 分段平滑插值：ks = [[u, 值], …]
  const seg = (u, ks) => {
    if (u <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (u <= ks[i][0]) return ks[i - 1][1] + (ks[i][1] - ks[i - 1][1]) * smooth((u - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
    return ks[ks.length - 1][1];
  };
  // 关键帧轨道：keys = [[t, v, ease], …]（ease 作用于「到达这一帧」的那一段）。任意 t 直接取值，与播放历史无关。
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

  // ── 姿势表与嘴部贴片 ──
  const IMG = {};
  window.PENDING = window.PENDING || [];
  for (const k in SRC) {
    const im = new Image();
    window.PENDING.push(new Promise((res) => { im.onload = () => { const d = im.decode ? im.decode() : Promise.resolve(); d.then(res, res); }; im.onerror = res; }));
    im.src = SRC[k];
    IMG[k] = im;
  }
  const ready = () => Object.keys(SRC).every((k) => IMG[k].complete && IMG[k].naturalWidth > 0);
  // 嘴部贴片：从张嘴版里取嘴周围一块，四周羽化 18 px，下沿逐列卡在闭嘴版的下巴轮廓线上。
  // 这样嘴开合时下巴不动；闭嘴版的笑纹被张嘴版的上唇和口腔盖住，只在嘴角留一点。
  let PATCH = null;
  function buildPatches() {
    PATCH = {};
    const work = document.createElement('canvas'); work.width = C; work.height = C;
    const w = work.getContext('2d', { willReadFrequently: true });
    for (const c of SH.cells) {
      const m = c.mouth; if (!m) continue;
      const [rx0, ry0, rx1, ry1] = m.rect, pw = rx1 - rx0 + 1, ph = ry1 - ry0 + 1;
      w.clearRect(0, 0, C, C);
      w.drawImage(IMG[m.src], c.cell[0] * C + m.shift[0], c.cell[1] * C + m.shift[1], C, C, 0, 0, C, C);   // 张嘴版按对齐偏移挪好
      const im = w.getImageData(rx0, ry0, pw, ph), d = im.data;
      for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) {
        let a = Math.min(1, (x + 1) / 18, (pw - x) / 18, (y + 1) / 18);
        a = a * a * (3 - 2 * a);
        if (ry0 + y >= m.chin[x]) a = 0;
        d[(y * pw + x) * 4 + 3] = Math.round(d[(y * pw + x) * 4 + 3] * a);
      }
      const cv = document.createElement('canvas'); cv.width = pw; cv.height = ph;
      cv.getContext('2d').putImageData(im, 0, 0);
      PATCH[c.id] = { cv, x: rx0, y: ry0 };
    }
  }
  // 画一格。dx / dy：这一格画进画布时的偏移（走路帧用）；open：嘴张开的程度；blink：眼睛压扁的比例（1 = 睁着）；flip：左右镜像（向左走）
  function drawCell(g, q, id, alpha, dx, dy, open, blink, flip) {
    const c = CELL[id], ox = c.cell[0] * C, oy = c.cell[1] * C;
    if (flip) g.setTransform(-q, 0, 0, q, (2 * AX + PAD) * q, PAD * q); else g.setTransform(q, 0, 0, q, PAD * q, PAD * q);
    g.globalAlpha = alpha;
    g.drawImage(IMG.base, ox, oy, C, C, dx, dy, C, C);
    const p = PATCH[id];
    if (p && open > 0.01) { g.globalAlpha = alpha * open; g.drawImage(p.cv, p.x + dx, p.y + dy); }
    if (blink < 0.995 && c.eyes) {
      // 眨眼：眼睛这一块纵向压扁成一条线；腾出来的上下两片用眼睛上下的毛色拉满
      g.globalAlpha = alpha;
      for (const r of c.eyes) {
        const w = r[2] - r[0] + 1, h = r[3] - r[1] + 1, cy = (r[1] + r[3] + 1) / 2, hh = Math.max(6, h * blink), top = cy - hh / 2, bot = cy + hh / 2;
        g.drawImage(IMG.base, ox + r[0], oy + r[1], w, 3, dx + r[0], dy + r[1], w, top - r[1]);
        g.drawImage(IMG.base, ox + r[0], oy + r[3] - 2, w, 3, dx + r[0], dy + bot, w, r[3] + 1 - bot);
        g.drawImage(IMG.base, ox + r[0], oy + r[1], w, h, dx + r[0], dy + top, w, hh);
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
  }

  // ── 口型：旁白说话时嘴一张一合 ──
  // 按配音返回的词时刻把相邻两个字合成一组，每组开合一次（约每秒 3 次）；标点停顿和句间闭嘴。没有词时刻的句子按字数均分。
  let FLAPS = null;
  function flaps() {
    if (FLAPS) return FLAPS;
    FLAPS = [];
    const cs = typeof L !== 'undefined' && L ? L.order.map((id) => L.cues[id]).filter((c) => !c.silent) : [];
    for (const c of cs) {
      const ws = (c.words || []).filter((w) => w[1] > 0.02), groups = [], runs = [];
      let cur = null;
      for (const [off, dur, w] of ws) {
        if (/[，。：；、？！,.:;?!—…]/.test(w)) { cur = null; continue; }
        const lat = /[A-Za-z]/.test(w);
        if (!cur || cur.n >= 2 || cur.lat !== lat) { cur = { t0: off, t1: off + dur, n: 1, lat }; groups.push(cur); }
        else { cur.t1 = off + dur; cur.n++; }
      }
      if (!groups.length) {
        const n = Math.max(1, Math.round((c.tts || '').replace(/[\s，。：；、]/g, '').length / 2));
        for (let i = 0; i < n; i++) groups.push({ t0: (c.d * i) / n, t1: (c.d * (i + 1)) / n, n: 2, lat: false });
      }
      for (const g of groups) {
        const last = runs[runs.length - 1];
        if (last && g.t0 - last.t1 < 0.14) { last.t1 = g.t1; last.gs.push(g); } else runs.push({ t0: g.t0, t1: g.t1, gs: [g] });
      }
      FLAPS.push({ start: c.start, end: c.end, runs });
    }
    return FLAPS;
  }
  function speech(t) {
    const fs = flaps();
    let lo = 0, hi = fs.length - 1, c = null;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (fs[m].start <= t) { c = fs[m]; lo = m + 1; } else hi = m - 1; }
    if (!c || t > c.end) return 0;
    const lt = t - c.start;
    for (const r of c.runs) {
      if (lt < r.t0 - 0.02 || lt > r.t1 + 0.06) continue;
      const env = clamp(Math.min((lt - r.t0 + 0.02) / 0.06, (r.t1 + 0.06 - lt) / 0.08), 0, 1);
      let k = 0;
      for (let i = 0; i < r.gs.length; i++) if (lt >= r.gs[i].t0) k = i;
      const g = r.gs[k], ph = clamp((lt - g.t0) / Math.max(0.05, g.t1 - g.t0), 0, 1);
      return env * (0.1 + 0.9 * Math.pow(Math.sin(Math.PI * ph), 0.6));
    }
    return 0;
  }

  // ── 表情符号：画在头顶右上方的小图（相对脚下中点的位置，s = 1 时的像素）──
  const star = (g, x, y, r) => S('path', { d: `M ${x} ${y - r} L ${x + r * 0.28} ${y - r * 0.28} L ${x + r} ${y} L ${x + r * 0.28} ${y + r * 0.28} L ${x} ${y + r} L ${x - r * 0.28} ${y + r * 0.28} L ${x - r} ${y} L ${x - r * 0.28} ${y - r * 0.28} Z`, fill: '#ffd24a', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  const bubble = (g, ch) => {
    S('circle', { r: 36, fill: '#ff9040', stroke: INK, 'stroke-width': 4.5 }, g);
    const t = S('text', { x: 0, y: 19, 'text-anchor': 'middle', 'font-size': 54, 'font-weight': 800, fill: '#ffffff' }, g);
    t.style.fontFamily = 'var(--sans)';
    t.textContent = ch;
  };
  const EM = {
    q: { x: 152, y: -436, draw: (g) => bubble(g, '?') },
    ex: { x: 152, y: -436, draw: (g) => bubble(g, '!') },
    sweat: { x: 150, y: -372, draw: (g) => S('path', { d: 'M 0 -24 C 14 -4, 19 7, 19 14 A 19 19 0 0 1 -19 14 C -19 7, -14 -4, 0 -24 Z', fill: '#bfe6f7', stroke: INK, 'stroke-width': 4.5, 'stroke-linejoin': 'round' }, g) },
    spark: { x: 0, y: 0, draw: (g) => { star(g, 150, -440, 24); star(g, 196, -398, 14); star(g, 118, -398, 11); } },
    dots: { x: 0, y: -492, draw: (g) => { for (const x of [-30, 0, 30]) S('circle', { cx: x, cy: 0, r: 9, fill: '#f8f8f8', stroke: INK, 'stroke-width': 4 }, g); } },
  };

  // ── 角色：轨道 + 动作登记 ──
  function make(parent, o = {}) {
    const s0 = o.s || 1;                                            // 画布分辨率按这个大小准备（场景里再改 s 只是缩放）
    const CW = C + 2 * PAD, B = Math.round(CW * K * s0 * 2), q = B / CW;   // 画布是屏幕显示尺寸的两倍：合成时 2×2 取平均，线条干净
    const ox = (AX + PAD) * K, oy = (AY + PAD) * K;                 // 脚下中点在画布（显示尺寸）里的位置
    const wrap = document.createElement('div'); wrap.className = 'mascot'; wrap.dataset.name = '吉祥物';
    wrap.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;';
    parent.appendChild(wrap);
    const ovA = S('svg', { class: 'ms-ov', width: 1, height: 1 }, wrap);
    ovA.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;';
    const shadow = S('ellipse', { cx: 0, cy: 6, rx: 110, ry: 13, fill: 'rgba(40,40,40,0.22)' }, ovA);
    const stickG = S('g', { visibility: 'hidden' }, ovA);
    const stickO = S('line', { stroke: INK, 'stroke-width': 11, 'stroke-linecap': 'round' }, stickG);
    const stickI = S('line', { stroke: '#f8f8f8', 'stroke-width': 5.5, 'stroke-linecap': 'round' }, stickG);
    const stickT = S('circle', { r: 10, fill: '#ff9040', stroke: INK, 'stroke-width': 3.5 }, stickG);
    const cv = document.createElement('canvas'); cv.width = B; cv.height = B; cv.className = 'ms-c';
    cv.style.cssText = 'position:absolute;left:0;top:0;width:' + (CW * K) + 'px;height:' + (CW * K) + 'px;transform-origin:' + ox + 'px ' + oy + 'px;';
    wrap.appendChild(cv);
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const ovB = S('svg', { class: 'ms-ov', width: 1, height: 1 }, wrap);
    ovB.style.cssText = ovA.style.cssText;
    const em = {};
    for (const k in EM) { const grp = S('g', { visibility: 'hidden' }, ovB); EM[k].draw(grp); em[k] = grp; }

    const DEF = { x: 260, y: 950, s: 1, alpha: 1, stick: 0, tx: 0, ty: 0 };
    const TR = {}, poses = [], walks = [], jumps = [], emotes = [];   // poses: [t, 格子, 淡变时长, 指向目标?]；walks: [起, 止, 方向, 跟着位移走?]
    const gaps = new WeakSet();                                      // 已经补过「换手收鞭」的指向登记
    let compiled = false;
    // 关键帧：[时刻, 值, 到达这一帧的缓动, 是否「起点」]。一段渐变的起点帧不在登记时取值（那时后面的关键帧还没登记，
    // 取到的值取决于调用顺序），而是等整条轨道排好之后，取这一轨在该时刻的值。调用顺序因此不影响结果。
    const resolve = (name, into) => {
      const ks = into || (TR[name] || []).slice();
      ks.sort((a, b) => a[0] - b[0]);
      for (const kf of ks) {
        if (!kf[3]) continue;
        let v = DEF[name];
        for (const o of ks) { if (o[0] > kf[0]) break; if (!o[3]) v = o[1]; }
        kf[1] = v;
      }
      return ks;
    };
    const val = (name, t) => (TR[name] && TR[name].length ? evalTrack(resolve(name), t, DEF[name]) : DEF[name]);
    const key = (name, t, v, ease, lazy) => { (TR[name] = TR[name] || []).push([t, v, ease || 'io', lazy ? 1 : 0]); compiled = false; };
    const ramp = (name, t, v, d, ease) => { key(name, t, null, 'lin', 1); key(name, t + d, v, ease || 'io'); };
    const sortAll = () => {
      for (const k in TR) resolve(k, TR[k]);
      for (const pk of poses) if (pk[3]) pk[1] = pk[3][0] >= val('x', pk[0] + 0.3) ? 3 : 2;   // 举哪一只手：看目标在左边还是右边
      for (const w of walks) if (w[3]) w[2] = val('x', w[1]) >= val('x', w[0]) ? 1 : -1;
      poses.sort((a, b) => a[0] - b[0]);
      for (let i = 1; i < poses.length; i++) poses[i][2] = Math.max(0.04, Math.min(poses[i][2], poses[i][0] - poses[i - 1][0]));   // 上一次换姿势还没淡完就再换：压缩这一段
      // 换手举鞭：教鞭先收回，再从另一只爪子伸出去
      let last = null;
      for (const pk of poses) {
        if (!pk[3]) continue;
        if (last && last[1] !== pk[1] && !gaps.has(pk) && pk[0] - last[0] > 0.45 && val('stick', pk[0] - 0.25) > 0.5) {
          gaps.add(pk);
          key('stick', pk[0] - 0.22, null, 'lin', 1); key('stick', pk[0] - 0.03, 0, 'in');
          resolve('stick', TR.stick);
        }
        last = pk;
      }
      compiled = true;
    };

    const api = {
      el: wrap, key, val,
      at(t, o) { for (const k in o) if (k in DEF) { if (t <= 0) key(k, t, o[k], 'lin'); else ramp(k, t, o[k], o.d || 0.3); } },
      show(t, d = 0.3) { ramp('alpha', t, 1, d, 'out'); },
      hide(t, d = 0.3) { ramp('alpha', t, 0, d, 'in'); },
      move(t, x, y, opt = {}) {
        const d = opt.d || 0.9;
        ramp('x', t, x, d, 'io'); ramp('y', t, y, d, 'io');
        walks.push([t, t + d, 1, true]);
        if (opt.sfx !== false) sfx('pop', t + d - 0.04, { g: 0.4, p: clamp((x - 960) / 960, -0.6, 0.6) });
      },
      walk(t, d = 2, dir = 1) { walks.push([t, t + d, dir, false]); },      // 原地走：镜头换站时脚下不停
      jump(t, opt = {}) {
        const d = opt.d || 0.5, h = opt.h || 64;
        jumps.push([t, d, h]);
        if (opt.sfx !== false) sfx('pop', t + d, { g: 0.5, p: clamp((val('x', t) - 960) / 960, -0.6, 0.6) });
      },
      // 换姿势的交叉淡变封顶 0.16 秒（约 5 帧）：再长两张姿势同时可见，尾巴位置不同就成了重影
      pose(t, name, opt = {}) { poses.push([t, POSE[name] || 1, Math.min(opt.d || 0.26, XFADE)]); },
      face(t, name) { poses.push([t, FACE[name] || 1, XFADE]); },
      point(t, x, y, opt = {}) {
        const d = opt.d || 0.3;
        poses.push([t, 0, XFADE, [x, y]]);
        ramp('stick', t + 0.08, 1, d, 'out');
        key('tx', t, val('tx', t), 'lin'); key('tx', t + Math.min(0.2, d), x, 'out');
        key('ty', t, val('ty', t), 'lin'); key('ty', t + Math.min(0.2, d), y, 'out');
      },
      unpoint(t, opt = {}) { ramp('stick', t, 0, opt.d || 0.28, 'in'); poses.push([t + 0.08, 1, XFADE]); },
      look() {},
      emote(t, kind, opt = {}) { if (EM[kind]) emotes.push([t, kind, opt.hold || 0.9]); },
    };

    function params(t) {
      if (!compiled) sortAll();
      const p = { ...DEF };
      for (const k in TR) p[k] = evalTrack(TR[k], t, DEF[k]);
      // 走：走位时相位跟着位移走，原地走时按时间走；前后各有约 0.1 秒的淡入淡出
      let wa = 0, wph = 0, wdir = 1;
      for (const [t0, t1, dir, byDist] of walks) {
        if (t < t0 - 0.08 || t > t1 + 0.12) continue;
        const a = clamp(Math.min((t - t0 + 0.08) / 0.1, (t1 + 0.12 - t) / 0.12), 0, 1);
        if (a > wa) { wa = a; wdir = dir; wph = byDist ? Math.abs(val('x', t) - val('x', t0)) / (STEP * p.s) : (t - t0) / STEP_T; }
      }
      // 原地走开始前 0.08 秒的淡入里相位是负数；取模前先归到 0–3，免得取到不存在的格子。相位不是有限数时按 0 处理
      const wp = Number.isFinite(wph) ? wph : 0, wn = Math.floor(wp), wf = wp - wn, wi = ((wn % 4) + 4) % 4;
      p.wa = wa; p.wdir = wdir; p.wa_ = WALK[wi]; p.wb = WALK[(wi + 1) % 4];
      p.wmix = smooth((wf - 0.7) / 0.3);                              // 每一步前七成定格，后三成很快地叠到下一帧
      // 跳：抛物线 + 起跳前下蹲、空中拉长、落地压扁再回弹（st > 0 是拉长，< 0 是压扁）
      let hop = 0, st = 0, air = 0;
      for (const [t0, d, h] of jumps) {
        const u = t - t0;
        if (u >= 0 && u <= d) { const k = u / d; hop += h * 4 * k * (1 - k); air = 1; }
        if (u > -0.12 && u < d + 0.36) st += seg(u, [[-0.12, 0], [0, -0.07], [0.1, 0.06], [Math.max(0.12, d - 0.06), 0.02], [d, -0.02], [d + 0.07, -0.09], [d + 0.36, 0]]);
      }
      hop += 5 * Math.pow(Math.sin(Math.PI * wph), 2) * wa;          // 走路时每一步身体轻轻一起一落
      // 站定时缓慢呼吸；换姿势时轻轻鼓一下
      st += 0.004 * Math.sin(2 * Math.PI * t / 4.2) * (1 - wa) * (1 - air);
      // 姿势：最近一次登记的格子；与它之前的格子交叉淡变
      let cur = 1, prev = 1, mix = 1;
      for (let i = 0; i < poses.length; i++) {
        const pk = poses[i]; if (pk[0] > t) break;
        prev = i > 0 ? poses[i - 1][1] : 1; cur = pk[1]; mix = clamp((t - pk[0]) / pk[2], 0, 1);
      }
      if (prev !== cur) st += 0.018 * Math.sin(Math.PI * mix);
      p.prev = prev; p.cur = cur; p.mix = smooth(mix);
      p.sx = 1 - st * 0.6; p.sy = 1 + st;
      p.hop = hop;
      // 教鞭从哪只爪子伸出来：最近一次指向的格子
      let side = 0;
      for (const pk of poses) { if (pk[0] > t) break; if (pk[3]) side = pk[1] === 3 ? 1 : -1; }
      p.side = side;
      // 说话、眨眼
      p.open = speech(t);
      const kb = Math.floor(t / 3.4), tb = kb * 3.4 + 0.6 + 2.2 * hash(kb * 1.7 + 0.3);
      const bl = (tt) => { const u = Math.abs(t - tt); return u < 0.08 ? 1 - 0.92 * Math.pow(Math.cos(u / 0.08 * Math.PI / 2), 2) : 1; };
      p.blink = hash(kb * 3.1 + 7) > 0.72 ? Math.min(bl(tb), bl(tb + 0.3)) : bl(tb);
      return p;
    }

    function draw(t) {
      if (!ready()) return;
      if (!PATCH) buildPatches();
      const p = params(t);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.clearRect(0, 0, B, B);
      if (p.wa < 0.999) {
        if (p.mix < 0.999 && p.prev !== p.cur) { drawCell(g, q, p.prev, 1, 0, 0, p.open, p.blink, false); drawCell(g, q, p.cur, p.mix, 0, 0, p.open, p.blink, false); }
        else drawCell(g, q, p.cur, 1, 0, 0, p.open, p.blink, false);
      }
      if (p.wa > 0.001) {
        const flip = p.wdir < 0;
        drawCell(g, q, p.wa_, p.wa, WDX, WDY, p.open, 1, flip);
        if (p.wmix > 0.001) drawCell(g, q, p.wb, p.wa * p.wmix, WDX, WDY, p.open, 1, flip);
      }
      // 位置：静止时取整像素（不糊），运动时保留小数（平滑）
      const still = p.hop === 0 && p.wa === 0 && Math.abs(val('x', t + 0.03) - val('x', t - 0.03)) < 1e-6 && Math.abs(val('y', t + 0.03) - val('y', t - 0.03)) < 1e-6;
      const X = still ? Math.round(p.x) : p.x, Y = (still ? Math.round(p.y) : p.y) - p.hop;
      wrap.style.opacity = p.alpha.toFixed(3);
      wrap.style.visibility = p.alpha < 0.002 ? 'hidden' : 'visible';
      cv.style.left = (still ? Math.round(p.x - ox) : p.x - ox).toFixed(2) + 'px';
      cv.style.top = (still ? Math.round(p.y - oy) : p.y - oy - p.hop).toFixed(2) + 'px';
      cv.style.transform = 'scale(' + (p.s * p.sx).toFixed(4) + ',' + (p.s * p.sy).toFixed(4) + ')';
      const tf = 'translate(' + X.toFixed(2) + ' ' + Y.toFixed(2) + ')';
      ovA.setAttribute('transform', tf); ovB.setAttribute('transform', tf);
      const lift = clamp(p.hop / 64, 0, 1);
      shadow.setAttribute('rx', (110 * p.s * (1 - 0.3 * lift)).toFixed(1));
      shadow.setAttribute('opacity', (1 - 0.45 * lift).toFixed(3));
      // 教鞭：从爪心伸向目标；起点往爪子里缩 16 px，被爪子盖住
      if (p.stick > 0.002 && p.side) {
        const pw = CELL[p.side > 0 ? 3 : 2].paw, k = K * p.s;
        const px = (pw[0] - AX) * k, py = (pw[1] - AY) * k;
        const dx = p.tx - p.x - px, dy = p.ty - (p.y - p.hop) - py, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, ext = p.stick * len;
        const x1 = px - ux * 16, y1 = py - uy * 16, x2 = px + ux * ext, y2 = py + uy * ext;
        for (const ln of [stickO, stickI]) { ln.setAttribute('x1', x1.toFixed(1)); ln.setAttribute('y1', y1.toFixed(1)); ln.setAttribute('x2', x2.toFixed(1)); ln.setAttribute('y2', y2.toFixed(1)); }
        stickT.setAttribute('cx', x2.toFixed(1)); stickT.setAttribute('cy', y2.toFixed(1)); stickT.setAttribute('r', (10 * Math.min(1, p.stick * 2.5)).toFixed(1));
        stickG.setAttribute('visibility', 'visible');
      } else stickG.setAttribute('visibility', 'hidden');
      // 表情符号
      const ev = {};
      for (const [t0, kind, hold] of emotes) {
        const u = t - t0;
        if (u < 0 || u > 0.22 + hold + 0.2) continue;
        ev[kind] = u < 0.22 ? back(u / 0.22) : u < 0.22 + hold ? 1 : 1 - (u - 0.22 - hold) / 0.2;
      }
      for (const k in em) {
        const v = ev[k] || 0;
        if (v <= 0.002) { em[k].setAttribute('visibility', 'hidden'); continue; }
        const e = EM[k];
        em[k].setAttribute('visibility', 'visible');
        em[k].setAttribute('transform', 'translate(' + (e.x * p.s).toFixed(1) + ' ' + (e.y * p.s).toFixed(1) + ') scale(' + (v * p.s).toFixed(3) + ')');
        em[k].setAttribute('opacity', clamp(v * 2, 0, 1).toFixed(3));
      }
    }

    if (typeof F === 'function') F(draw);
    api.params = params; api.draw = draw;
    return api;
  }

  window.MASCOT = { make, POSE, FACE };
})();
