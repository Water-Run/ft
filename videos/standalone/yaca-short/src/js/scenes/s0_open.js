// 开场：yaca 是什么、面向谁、装进 U 盘带走。
// 第一幕（o1–o2）：真实的 yaca 窗口完整、正向显示，正在干活。
// 第二幕（o3–o5）：一条 2000→2027 的时间线，Windows 标志从 2000 排到 11；主流 Harness 的 1809 门槛；
//   被遗忘的老系统从时间线上落下来排成一排（只列个人版）。三句话共用同一条时间线，无缝衔接。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // ── 第一幕：7.2 MB 的绿色 exe，双击就开箱即用
  beat(world, s, 'o1', 'o3', (b) => {
    const badge = h('div', 'abs', b); px(badge, 64, 110, 240, 240);
    badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
    const mark = MARK.element(badge, 14, 14, 212, 0xffffff);
    const started = T('o1');
    F((t) => { mark.show(MARK.pose('about', Math.max(0, t - started) * 1000)); });
    fromTo(badge, s.start + 0.12, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
    const name = h('div', 'abs t-title on-navy', b, 'yaca'); px(name, 350, 150);
    fromTo(name, T('o1'), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.3 });
    const hero = h('div', 'abs t-hero amber', b, '7.2 MB'); px(hero, 64, 400);
    fromTo(hero, T('o1') + 0.12, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    const sub = h('div', 'abs t-lead on-navy', b, '一个绿色 exe'); px(sub, 64, 610);
    fromTo(sub, T('o1') + 0.3, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('o1'), { g: 0.5 });
    // 真实的 yaca 窗口：完整、正向，正在读 backup.log
    const win = reel(b, 64, 700, 952, 612, 'task', 8, 64, T('o1') - 0.3, 12);
    fromTo(win, T('o1') + 0.2, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
    const title = h('div', 'abs t-title on-navy', b, '双击就开箱即用'); px(title, 64, 1350);
    fromTo(title, T('o2'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('whoosh', T('o2'), { g: 0.35 });
    const tag = h('div', 'abs t-note on-navy', b, 'yaca 的真实运行画面：读 backup.log 并答复'); px(tag, 64, 1460);
    fromTo(tag, T('o2') + 0.3, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sweep(b, 1520, T('o1') + 0.4, T('o3') - 0.2);
  }, 0.1);

  // ── 第二幕：时间线 2000 → 2027
  beat(world, s, 'o3', 'o6', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '设计上兼容到'); px(t1, 64, 110);
    const t2 = h('div', 'abs t-hero on-navy', b, 'Windows 2000'); px(t2, 64, 180);
    t2.style.fontSize = '112px';
    fromTo(t1, T('o3'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('o3') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    sfx('thud', T('o3') + 0.1, { g: 0.4 });

    // 时间线：2000 → 2027
    const X = (year) => 64 + (year - 2000) / 27 * 952;
    const line = h('div', 'abs', b); px(line, 64, 930, 952, 6);
    line.style.background = 'rgba(255,255,255,.4)';
    fromTo(line, T('o3') + 0.2, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power3.out' });
    line.style.transformOrigin = 'left center';
    [2000, 2005, 2010, 2015, 2020, 2027].forEach((y) => {
      const tick = h('div', 'abs', b); px(tick, X(y) - 2, 918, 4, 30);
      tick.style.background = '#fff';
      const lab = h('div', 'abs t-note on-navy', b, String(y)); px(lab, Math.max(64, Math.min(948, X(y) - 34)), 960, 68, 40);
      lab.style.textAlign = 'center';
      fromTo(tick, T('o3') + 0.3, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      fromTo(lab, T('o3') + 0.3, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    });
    // Windows 标志按发布年份排在时间线上（个人版）
    const WIN = [['win2000.svg', 2000.1], ['winxp.svg', 2001.8], ['winvista.svg', 2007.1], ['win7.svg', 2009.8], ['win8.svg', 2012.8], ['win10.svg', 2015.5], ['win11.svg', 2021.8]];
    const chips = WIN.map(([f, y], i) => {
      const chip = h('div', 'abs', b); px(chip, Math.max(64, Math.min(880, X(y) - 70)), i % 2 ? 780 : 1010, 140, 84);
      chip.style.background = 'var(--paper)';
      const img = h('img', 'abs', chip); px(img, 8, 8, 124, 68);
      img.src = '/img/brand/' + f; img.style.objectFit = 'contain';
      fromTo(chip, T('o3') + 0.35 + i * 0.07, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.28 });
      sfx('tick', T('o3') + 0.35 + i * 0.07, { g: 0.2 });
      return chip;
    });
    const note = h('div', 'abs t-note on-navy', b, '从 2000 到今天，个人版一路排开'); px(note, 64, 1130);
    fromTo(note, T('o3') + 1.0, { opacity: 0 }, { opacity: 1, duration: 0.3 });

    // o4：主流 Harness 的标志墙 + 1809 门槛
    const wall = h('div', 'abs', b); px(wall, 64, 110, 952, 420);
    wall.style.background = 'var(--paper)';
    ['codex.svg', 'claude-code.svg', 'cursor.svg', 'copilot-cli.svg', 'opencode.svg', 'kimi.svg', 'qwen-code.svg', 'dsh.svg', 'goose.svg', 'trae.svg', 'aider.png', 'continue.png', 'kiro.svg', 'amp.svg', 'cline.svg'].forEach((f, i) => {
      const img = h('img', 'abs', wall); px(img, 36 + (i % 5) * 180, 40 + Math.floor(i / 5) * 128, 96, 96);
      img.src = '/img/logos/' + f; img.style.objectFit = 'contain';
      fromTo(img, T('o4') + i * 0.03, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(2)' });
    });
    fromTo(wall, T('o4') - 0.05, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t1, T('o4') - 0.1, { opacity: 1 }, { opacity: 0, duration: 0.15 });
    fromTo(t2, T('o4') - 0.1, { opacity: 1 }, { opacity: 0, duration: 0.15 });
    const h1 = h('div', 'abs t-lead on-navy', b, '需要 1809 以上系统的'); px(h1, 64, 570);
    const h2 = h('div', 'abs t-title on-navy', b, '主流 Harness'); px(h2, 64, 650);
    fromTo(h1, T('o4'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(h2, T('o4') + 0.12, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('whoosh', T('o4'), { g: 0.35 });
    // 1809 的门槛线压在时间线上
    const gate = h('div', 'abs', b); px(gate, X(2018.8) - 3, 740, 6, 300);
    gate.style.background = 'var(--no)';
    const gateT = h('div', 'abs t-lead no', b, '1809'); px(gateT, X(2018.8) - 70, 640, 140, 60);
    gateT.style.textAlign = 'center';
    fromTo(gate, T('o4') + 0.5, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.3, ease: 'power3.out' });
    gate.style.transformOrigin = 'top center';
    fromTo(gateT, T('o4') + 0.6, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.25 });
    sfx('pop', T('o4') + 0.5, { g: 0.35 });

    // o5：被遗忘的老系统从时间线上落下来，排成一排
    const lost = h('div', 'abs t-lead amber', b, '遗忘的老旧 Windows 场景'); px(lost, 64, 1160);
    fromTo(lost, T('o5'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('thud', T('o5'), { g: 0.4 });
    const gone = [['win2000.svg', 2000.1], ['winxp.svg', 2001.8], ['winvista.svg', 2007.1], ['win7.svg', 2009.8], ['win8.svg', 2012.8]];
    gone.forEach(([f, y], i) => {
      const chip = h('div', 'abs', b); px(chip, 64 + i * 190, 1330, 172, 120);
      chip.style.background = 'var(--paper)';
      const img = h('img', 'abs', chip); px(img, 12, 12, 148, 96);
      img.src = '/img/brand/' + f; img.style.objectFit = 'contain';
      const strike = h('div', 'abs', chip); px(strike, 8, 57, 156, 6);
      strike.style.background = 'var(--no)';
      fromTo(chip, T('o5') + 0.15 + i * 0.09, { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
      fromTo(strike, T('o5') + 0.6 + i * 0.09, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.25 });
      strike.style.transformOrigin = 'left center';
      sfx('tick', T('o5') + 0.15 + i * 0.09, { g: 0.22 });
    });
    const left = h('div', 'abs t-note on-navy', b, '它们还在很多机器上，只是没有智能体去管'); px(left, 64, 1490);
    fromTo(left, T('o5') + 1.2, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sweep(b, 1530, T('o3') + 0.4, T('o6') - 0.2);
  });

  // ── 第三幕：把它在 U 盘里携带
  beat(world, s, 'o6', 'o7', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '把它在 U 盘里携带'); px(t1, 64, 240);
    fromTo(t1, T('o6'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    // U 盘：本体带一点透视，机身是 yaca 的动态标志
    const stage = h('div', 'abs', b); px(stage, 64, 470, 280, 560);
    stage.style.perspective = '1100px';
    const usb = h('div', 'abs', stage); px(usb, 30, 150, 220, 360);
    usb.style.background = '#141a4a'; usb.style.transformOrigin = 'center';
    // 金属插头：比机身窄，上面两个方孔
    const tip = h('div', 'abs', usb); px(tip, 38, -120, 144, 120);
    tip.style.background = 'linear-gradient(180deg,#f2f3f6,#9ea2ab)';
    [0, 1].forEach((i) => { const hole = h('div', 'abs', tip); px(hole, 24 + i * 62, 34, 34, 34); hole.style.background = '#34373f'; });
    // 白色标签区：yaca 的动态标志与文件名
    const tag = h('div', 'abs', usb); px(tag, 20, 40, 180, 230);
    tag.style.background = '#fff';
    const mark = MARK.element(tag, 15, 20, 150, 0xffffff);
    const started = T('o6');
    F((t) => { mark.show(MARK.pose('about', Math.max(0, t - started) * 1000)); });
    const label = h('div', 'abs t-body', tag, 'yaca.exe'); px(label, 6, 180, 168, 50);
    label.style.color = 'var(--ink)'; label.style.textAlign = 'center';
    // 指示灯
    const led = h('div', 'abs', usb); px(led, 95, 300, 30, 30);
    led.style.background = 'var(--ok)'; led.style.borderRadius = '50%';
    fromTo(usb, T('o6') + 0.05, { opacity: 0, rotateY: -70, y: 40 }, { opacity: 1, rotateY: -14, y: 0, duration: 0.55, ease: 'power3.out' });
    sfx('whoosh', T('o6') + 0.05, { g: 0.4 });
    // 老机器：屏幕里是真实的 yaca 画面（画面在屏幕里）
    const box = h('div', 'abs', b); px(box, 364, 470, 652, 420);
    box.style.background = '#1b1f2a';
    reel(box, 16, 16, 620, 349, 'task', 8, 64, T('o6'), 12);
    const stand = h('div', 'abs', b); px(stand, 630, 890, 120, 70);
    stand.style.background = '#1b1f2a';
    const cap = h('div', 'abs t-body on-navy', b, '7.2 MB，一个文件，插上就能用'); px(cap, 64, 1030);
    const cap2 = h('div', 'abs t-lead amber', b, '插到哪台老机器上就在哪台干活'); px(cap2, 64, 1110);
    fromTo(box, T('o6') + 0.2, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35 });
    fromTo(stand, T('o6') + 0.25, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    fromTo(cap, T('o6') + 0.5, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    fromTo(cap2, T('o6') + 0.9, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
    sweep(b, 1230, T('o6') + 0.3, T('o7') - 0.2);
  });

  // ── 第四幕：来做运维等工作
  beat(world, s, 'o7', null, (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '来做运维等工作'); px(t1, 64, 120);
    fromTo(t1, T('o7'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    const term = h('div', 'abs', b); px(term, 64, 300, 952, 420);
    term.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, 'C:\\Logs> yaca.exe'); px(l1, 96, 350);
    l1.style.color = '#dfe3f5';
    const l2 = h('div', 'abs t-mono', b, '备份为什么失败？'); px(l2, 96, 420);
    l2.style.color = '#fff';
    const band = h('div', 'abs', b); px(band, 64, 500, 952, 100);
    band.style.background = '#123a26';
    const l3 = h('div', 'abs t-mono', b, '第 2 行：Access denied'); px(l3, 96, 528);
    l3.style.color = 'var(--ok)';
    fromTo(term, T('o7') + 0.1, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(l1, T('o7') + 0.15, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    fromTo(l2, T('o7') + 0.3, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    fromTo(band, T('o7') + 0.5, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    band.style.transformOrigin = 'left center';
    fromTo(l3, T('o7') + 0.55, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    sfx('blip', T('o7') + 0.5, { g: 0.35 });
    reel(b, 64, 780, 952, 612, 'task', 8, 64, T('o7') - 1.2, 12);
    const note = h('div', 'abs t-note on-navy', b, '插到哪台老机器上就在哪台干活'); px(note, 64, 1350);
    fromTo(note, T('o7') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sweep(b, 1420, T('o7') + 0.3, s.end - 0.2);
  });

  const hold = s.end - s.start - 0.2;                       // 竖屏的安全边距是 64px，镜头不做横移，画面自己换
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
