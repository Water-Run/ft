// 片尾名单（第 9 稿）：一站，没有旁白、没有字幕、没有章节牌。
// 名单只上画面（docs/roles.md 第 5 节）：策划、模型与服务、许可、仓库地址一律从 window.PROJECT 读，这里不写死任何名字。
// 版面：标题用粉笔写在黑板上（y 158–196）；下面五排白纸（.plate.paper，x 96–1824），自 y 200 起：
//       ①「策划」+ 署名 ②第一个模型 + 分工 ③第二个模型 + 分工 ④服务各一行（这一排 116 px，最多三行）⑤许可、开源视频与仓库地址、官网标志。
//       吉祥物站在左侧（x 260）；它挥手时在它右边摆上第六排「谢谢观看」（x 540–1824）。
// 节奏：五排连翻（0.5 秒一排，整块翻成深青，P.on 写 --k，板上的字色跟着翻，翻完仍要清楚），吉祥物只举一次鞭；
//       名单一直留在黑板上：不擦黑板，场末镜头也停住，留到最后一帧。
scene('credits', ({ root, s }) => {
  const PR = window.PROJECT || {};
  const C = PR.credits || {};
  const label = (x) => (x && typeof x === 'object' ? (x[LANG] || x.zh) : x);
  const N = 1;
  const world = P.classroom(root, N);
  const cam = makeCamera(world);
  P.classroomCam(cam, s, N, { exit: false });   // 场末镜头停住：这一站是最后一块板，名单留到最后一帧（也不擦黑板）
  const st0 = P.station(h('div', 'cl-stage', world), 0);
  const M = window.M;
  const snd = (n, t, g = 0.6, p = 0) => sfx(n, t, { g, p });

  // ── 标题：粉笔写在黑板上 ──
  const title = P.chalk(st0, 904, 156, '片尾名单', 'g');
  css(title, { fontSize: '30px' });

  // ── 五排白纸（板上的坐标是相对纸的：纸在 x 96–1824）──
  const RX = 96, RW = 1728;
  const RY = [200, 252, 304, 356, 476], RH = [52, 52, 52, 116, 52];
  const plates = RY.map((y, i) => P.plate(st0, RX, y, RW, RH[i], 'paper'));

  // 一行 = 一段文字：几个行内片段（栏名 + 值）合成一段；栏名用固定宽度的行内块，各行的值对齐。
  // 栏名用 .lab 的行内样式处理颜色（随 --k 一起翻）：.cl-stage .plate.paper .lab.mute 没有跟随 --k 的规则。
  const line = (parent, x, y, parts) => {
    const fs = Math.max.apply(null, parts.map((p) => p.fs || 26));
    const d = h('div', 'lab', parent);
    px(d, x, y);
    css(d, { fontSize: fs + 'px', lineHeight: '1.2', whiteSpace: 'nowrap' });
    for (const p of parts) {
      const s = h('span', '', d, esc(p.t == null ? '' : p.t));
      css(s, {
        fontSize: (p.fs || 26) + 'px',
        fontWeight: p.w || 400,
        fontFamily: p.mono ? 'var(--mono)' : 'var(--sans)',
        marginRight: (p.gap || 0) + 'px',
      });
      if (p.wid) css(s, { display: 'inline-block', width: p.wid + 'px' });
      if (p.mute) css(s, { color: 'color-mix(in srgb, var(--on-ink) calc(var(--k) * 100%), var(--mute))' });
    }
    return d;
  };
  const mid = (row, fs) => Math.round((RH[row] - fs * 1.2) / 2);   // 一行在纸上的上下留白

  const M0 = (C.models || [])[0] || {}, M1 = (C.models || [])[1] || {};
  const SV = C.services || [];
  const roles = (m) => (m.roles || []).map(label).filter(Boolean).join(' · ');

  // ① 策划 + 署名
  line(plates[0], 96, mid(0, 34), [
    { t: '策划', fs: 26, mute: true, wid: 76 },
    { t: C.planner || '', fs: 34, w: 700 },
  ]);
  // ② 第一个模型 + 分工
  line(plates[1], 96, mid(1, 30), [
    { t: M0.name || '', fs: 30, w: 700, mono: true, wid: 340 },
    { t: roles(M0), fs: 24 },
  ]);
  // ③ 第二个模型 + 分工
  line(plates[2], 96, mid(2, 30), [
    { t: M1.name || '', fs: 30, w: 700, mono: true, wid: 340 },
    { t: roles(M1), fs: 24 },
  ]);
  // ④ 服务，各一行（配音、吉祥物关键帧的图像模型、网页检索）
  SV.slice(0, 3).forEach((v, i) => {
    line(plates[3], 96, 10 + i * 32, [
      { t: v.name || '', fs: 26, w: 600, wid: 524 },
      { t: roles(v), fs: 24 },
    ]);
  });
  // ⑤ 许可、开源视频与仓库地址、官网标志
  line(plates[4], 96, mid(4, 26), [
    { t: '许可', fs: 26, mute: true, wid: 86 },
    { t: PR.license || 'GPL-3.0-or-later', fs: 26, mono: true },
  ]);
  line(plates[4], 480, mid(4, 26), [
    { t: '开源视频', fs: 26, mute: true, wid: 136 },
    { t: String(C.repository || '').replace(/^https?:\/\//, '').replace(/\/$/, ''), fs: 26, mono: true },
  ]);
  const mn = P.minnie(plates[4], 1280, 4, 44);
  mn.dataset.name = '官网标志';
  line(plates[4], 1340, mid(4, 24), [{ t: '官网标志', fs: 24, mute: true }]);
  // ⑥ 谢谢观看：给左边的吉祥物让出位置，这一排从 x 540 起
  const bye = P.plate(st0, 540, 540, 1284, 52, 'paper');
  line(bye, 40, 8, [{ t: '谢谢观看', fs: 30, w: 700 }]);

  // 名单随镜头进来就已经写在黑板上（白纸），不另外进场
  plates.forEach((p) => css(p, { opacity: 1, visibility: 'visible' }));

  // ── 五排连翻：0.5 秒一排（名单共 9 秒），翻完字色跟着翻，仍然要清楚 ──
  const tFlip = [1.4, 1.9, 2.4, 2.9, 3.4].map((d) => s.start + d);
  plates.forEach((p, i) => {
    P.on(p, tFlip[i], null, { d: 0.12 });
    snd(i === 4 ? 'chime' : 'pop', tFlip[i], 0.55, i === 4 ? 0.2 : -0.3);
  });
  // ── 收尾：吉祥物挥手时「谢谢观看」上屏，2 秒后它也翻成深青 ──
  const tBye = s.start + 4.9, tByeOn = s.start + 6.9;
  P.in(bye, tBye, { d: 0.2 }); snd('pop', tBye, 0.55, -0.3);
  P.on(bye, tByeOn, null, { d: 0.12 }); snd('chime', tByeOn, 0.55, -0.3);

  // ── 吉祥物：走到左侧只举一次鞭（指着名单最上面一排），然后原地挥手告别 ──
  M.move(s.start + 0.2, 260, 955, { d: 0.9 });
  M.point(tFlip[0] - 0.15, 150, 265);
  snd('blip', tFlip[0] - 0.15, 0.4, -0.4);
  M.unpoint(s.start + 3.7);
  M.pose(tBye - 0.05, 'wave', { d: 0.3 });      // 挥手保持到最后一帧：这是最后一场，不回位（回位会把挥手重置掉）
});
