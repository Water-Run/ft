// 开场：yaca 是什么、面向谁、装进 U 盘带走。
// 方向甲：深蓝底、整块色域、大字、真实素材浮起；七句话七屏，一屏一个意思。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 1 · yaca 是一个 7.2 MB 的绿色 exe
  beat(world, s, 'o1', 'o2', (b) => {
    const badge = h('div', 'abs', b); px(badge, 64, 150, 280, 280);
    badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
    const mark = MARK.element(badge, 16, 16, 248, 0xffffff);
    const started = T('o1');
    F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });
    const name = h('div', 'abs t-title on-navy', b, 'yaca'); px(name, 400, 240);
    fromTo(name, T('o1'), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.3 });
    const hero = h('div', 'abs t-hero amber', b, '7.2 MB'); px(hero, 64, 560);
    fromTo(hero, T('o1') + 0.12, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    const sub = h('div', 'abs t-lead on-navy', b, '一个绿色 exe'); px(sub, 64, 780);
    fromTo(sub, T('o1') + 0.3, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    const file = h('div', 'abs', b); px(file, 64, 940, 952, 300);
    file.style.background = '#fff';
    const fname = h('div', 'abs t-lead', b, 'yaca.exe'); px(fname, 104, 1000);
    fname.style.color = 'var(--ink)';
    const fsize = h('div', 'abs t-mono', b, '7,204,352 字节'); px(fsize, 104, 1100);
    fsize.style.color = 'var(--navy)';
    const ftag = h('div', 'abs t-note', b, '绿色：不用安装，删掉即卸载'); px(ftag, 104, 1160);
    ftag.style.color = '#5b6178';
    fromTo(badge, s.start + 0.12, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' });
    fromTo(file, T('o1') + 0.45, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35 });
    fromTo(fname, T('o1') + 0.5, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(fsize, T('o1') + 0.6, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(ftag, T('o1') + 0.7, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sfx('thud', T('o1'), { g: 0.5 });
  }, 0.1);

  // 2 · 双击就开箱即用：真实的 yaca 界面带透视浮起
  beat(world, s, 'o2', 'o3', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '双击就开箱即用'); px(t1, 64, 150);
    fromTo(t1, T('o2'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    const wrap = h('div', 'abs', b); px(wrap, 64, 320, 952, 860);
    wrap.style.perspective = '1400px';
    const tilt = h('div', 'abs', wrap); px(tilt, 0, 0, 952, 860);
    tilt.style.transform = 'rotateY(-9deg)'; tilt.style.transformOrigin = 'left center';
    const shot = h('img', 'abs', tilt); px(shot, 0, 0, 952, 860);
    shot.src = '/media/ui/main.png'; shot.style.objectFit = 'cover'; shot.style.objectPosition = 'left top';
    fromTo(shot, T('o2') + 0.1, { opacity: 0 }, { opacity: 1, duration: 0.35 });
    const tag = h('div', 'abs t-note on-navy', b, 'yaca 的真实界面'); px(tag, 64, 1210);
    fromTo(tag, T('o2') + 0.4, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sfx('whoosh', T('o2') + 0.05, { g: 0.4 });
  });

  // 3 · 设计上兼容到 Windows 2000：老系统的标志一排
  beat(world, s, 'o3', 'o4', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '设计上兼容到'); px(t1, 64, 150);
    const t2 = h('div', 'abs t-hero on-navy', b, 'Windows 2000'); px(t2, 64, 240);
    t2.style.fontSize = '112px';
    fromTo(t1, T('o3'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('o3') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' });
    const band = h('div', 'abs', b); px(band, 64, 480, 952, 200);
    band.style.background = 'var(--paper)';
    fromTo(band, T('o3') + 0.2, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    ['win2000.svg', 'winxp.svg', 'winvista.svg', 'win7.svg', 'win8.svg', 'win10.svg', 'win11.svg'].forEach((f, i) => {
      const img = h('img', 'abs', band); px(img, 22 + i * 132, 36, 112, 128);
      img.src = '/img/brand/' + f; img.style.objectFit = 'contain';
      fromTo(img, T('o3') + 0.3 + i * 0.06, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.25 });
      sfx('tick', T('o3') + 0.3 + i * 0.06, { g: 0.2 });
    });
    const note = h('div', 'abs t-body on-navy', b, '从 2000 年到今天'); px(note, 64, 720);
    fromTo(note, T('o3') + 0.8, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  });

  // 4 · 需要 1809 以上系统的主流 Harness：它们的标志墙
  beat(world, s, 'o4', 'o5', (b) => {
    const wall = h('div', 'abs', b); px(wall, 64, 150, 952, 420);
    wall.style.background = 'var(--paper)';
    fromTo(wall, T('o4') - 0.05, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28 });
    ['codex.svg', 'claude-code.svg', 'cursor.svg', 'copilot-cli.svg', 'opencode.svg', 'kimi.svg', 'qwen-code.svg', 'dsh.svg', 'goose.svg', 'trae.svg', 'aider.png', 'continue.png', 'kiro.svg', 'amp.svg', 'cline.svg'].forEach((f, i) => {
      const img = h('img', 'abs', wall); px(img, 36 + (i % 5) * 180, 40 + Math.floor(i / 5) * 128, 96, 96);
      img.src = '/img/logos/' + f; img.style.objectFit = 'contain';
      fromTo(img, T('o4') + i * 0.03, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'back.out(2)' });
    });
    sfx('tick', T('o4') + 0.1, { g: 0.25 });
    const t1 = h('div', 'abs t-lead on-navy', b, '需要 1809 以上系统的'); px(t1, 64, 620);
    const t2 = h('div', 'abs t-title on-navy', b, '主流 Harness'); px(t2, 64, 700);
    fromTo(t1, T('o4'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('o4') + 0.12, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    // 门槛：1809 的红条压在老系统一排上
    const bar = h('div', 'abs', b); px(bar, 64, 900, 952, 10);
    bar.style.background = 'var(--no)'; bar.style.transformOrigin = 'left center';
    fromTo(bar, T('o4') + 1.5, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power3.out' });
    const old = h('div', 'abs t-lead on-navy', b, '老旧 Windows 够不到'); px(old, 64, 960);
    fromTo(old, T('o4') + 1.8, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('pop', T('o4') + 1.5, { g: 0.3 });
    sweep(b, 1090, T('o4') + 0.3, T('o5') - 0.2);
  });

  // 5 · 遗忘的老旧 Windows 场景：一屏一句话
  beat(world, s, 'o5', 'o6', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '遗忘的'); px(t1, 64, 480);
    const t2 = h('div', 'abs t-hero amber', b, '老旧 Windows'); px(t2, 64, 580);
    t2.style.fontSize = '118px'; t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0';
    const t3 = h('div', 'abs t-lead on-navy', b, '场景'); px(t3, 64, 760);
    fromTo(t1, T('o5'), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.25 });
    fromTo(t2, T('o5') + 0.08, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('o5') + 0.2, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.25 });
    sfx('thud', T('o5') + 0.08, { g: 0.45 });
    sweep(b, 900, T('o5') + 0.3, T('o6') - 0.2);
  });

  // 6 · 把它在 U 盘里携带：U 盘带透视转进来
  beat(world, s, 'o6', 'o7', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '把它在 U 盘里携带'); px(t1, 64, 150);
    fromTo(t1, T('o6'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    const stage = h('div', 'abs', b); px(stage, 64, 330, 952, 700);
    stage.style.perspective = '1100px';
    const usb = h('div', 'abs', stage); px(usb, 330, 130, 240, 400);
    usb.style.background = 'var(--deep)'; usb.style.transformOrigin = 'center';
    const tip = h('div', 'abs', usb); px(tip, 0, -110, 240, 110);
    tip.style.background = 'linear-gradient(180deg,#e3e5ea,#8f9298)';
    const label = h('div', 'abs t-lead', usb, 'yaca.exe'); px(label, 24, 150, 200, 70);
    label.style.color = '#fff';
    fromTo(usb, T('o6') + 0.05, { opacity: 0, rotateY: -70, y: 40 }, { opacity: 1, rotateY: -18, y: 0, duration: 0.55, ease: 'power3.out' });
    sfx('whoosh', T('o6') + 0.05, { g: 0.4 });
    const cap = h('div', 'abs t-note on-navy', b, '7.2 MB，一个文件'); px(cap, 64, 1080);
    fromTo(cap, T('o6') + 0.4, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  });

  // 7 · 来做运维等工作：老机器
  beat(world, s, 'o7', null, (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '来做运维等工作'); px(t1, 64, 150);
    fromTo(t1, T('o7'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    const box = h('div', 'abs', b); px(box, 64, 340, 952, 560);
    box.style.background = '#1b1f2a';
    const screen = h('div', 'abs', box); px(screen, 32, 32, 888, 380);
    screen.style.background = 'var(--navy)';
    const line = h('div', 'abs t-mono', b, 'yaca.exe  C:\\Logs> 备份为什么失败？'); px(line, 96, 420);
    line.style.color = '#fff';
    const ans = h('div', 'abs t-mono', b, '第 2 行：Access denied'); px(ans, 96, 480);
    ans.style.color = 'var(--ok)';
    fromTo(line, T('o7') + 0.15, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    const ansBand = h('div', 'abs', b); px(ansBand, 64, 470, 952, 90);
    ansBand.style.background = '#123a26';
    fromTo(ansBand, T('o7') + 0.5, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    ansBand.style.transformOrigin = 'left center';
    fromTo(ans, T('o7') + 0.5, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sfx('blip', T('o7') + 0.5, { g: 0.35 });
    const note = h('div', 'abs t-note on-navy', b, '插到哪台老机器上就在哪台干活'); px(note, 64, 940);
    fromTo(note, T('o7') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sweep(b, 1010, T('o7') + 0.3, s.end - 0.2);
  });

  const hold = s.end - s.start - 0.2;                       // 竖屏的安全边距是 64px，镜头不做横移，画面自己换
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
