// 开场：yaca 是什么、面向谁、装进 U 盘带走。标志与图标取自项目自己的 mark.js 与各家的真实标志。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 标志：yaca 自己的动画
  const badge = h('div', 'abs', world); px(badge, 64, 150, 260, 260);
  badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
  const mark = MARK.element(badge, 16, 16, 228, 0xffffff);
  const started = T('o1');
  F((t) => { if (t >= started) mark.show(MARK.pose('about', (t - started) * 1000)); });

  const name = h('div', 'abs t-title on-navy', world, 'yaca'); px(name, 370, 180);
  const num = h('div', 'abs t-lead amber', world, '7.2 MB 的绿色 exe'); px(num, 370, 270);
  const num2 = h('div', 'abs t-body on-navy', world, '双击就开箱即用'); px(num2, 370, 330);
  fromTo(name, T('o1'), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(num, T('o1') + 0.15, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.4 });
  fromTo(num2, T('o2'), { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.35 });
  sfx('thud', T('o1'), { g: 0.45 });

  // 设计上兼容到 Win2000：真实标志一排
  const olds = h('div', 'abs', world); px(olds, 64, 470, 952, 120);
  ['win2000.svg', 'winxp.svg', 'winvista.svg', 'win7.svg', 'win8.svg', 'win10.svg', 'win11.svg'].forEach((f, i) => {
    const img = h('img', 'abs', olds); px(img, i * 136, 10, 120, 100);
    img.src = '/img/brand/' + f; img.style.objectFit = 'contain';
    fromTo(img, T('o3') + i * 0.05, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28 });
  });
  const compat = h('div', 'abs t-body on-navy', world, '设计上兼容到 Win2000'); px(compat, 64, 610);
  fromTo(compat, T('o3'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 });

  // 主流 Harness 要 1809 以上：真实标志一小片
  const wall = h('div', 'abs', world); px(wall, 64, 700, 952, 168);
  wall.style.background = 'var(--paper)';
  fromTo(wall, T('o4') - 0.1, { opacity: 0 }, { opacity: 1, duration: 0.25 });
  ['codex.svg', 'claude-code.svg', 'cursor.svg', 'opencode.svg', 'kimi.svg', 'qwen-code.svg', 'goose.svg', 'copilot-cli.svg', 'dsh.svg', 'trae.svg'].forEach((f, i) => {
    const img = h('img', 'abs', wall); px(img, 34 + i * 92, 44, 72, 72);
    img.src = '/img/logos/' + f;
    fromTo(img, T('o4') + i * 0.04, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3 });
  });
  const harness = h('div', 'abs t-body on-navy', world, '主流 Harness 大多要 1809 以上的系统'); px(harness, 64, 900);
  const forgot = h('div', 'abs t-body amber', world, '老旧 Windows 就在它们的视野之外'); px(forgot, 64, 970);
  fromTo(harness, T('o4'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 });
  fromTo(forgot, T('o5'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 });
  sfx('whoosh', T('o4'), { g: 0.35 });

  // U 盘：本体带一点透视，旁边是老机器
  const stage = h('div', 'abs', world); px(stage, 64, 1080, 952, 300);
  stage.style.perspective = '900px';
  const usb = h('div', 'abs', stage); px(usb, 90, 60, 120, 190);
  usb.style.background = 'var(--navy)';
  const tip = h('div', 'abs', stage); px(tip, 90, 0, 120, 70);
  tip.style.background = 'linear-gradient(180deg,#d9dade,#8f9298)';
  const box = h('div', 'abs', stage); px(box, 330, 40, 380, 210);
  box.style.background = '#1b1f2a';
  const boxScreen = h('div', 'abs', stage); px(boxScreen, 356, 70, 328, 120);
  boxScreen.style.background = 'var(--navy-soft)';
  const usbText = h('div', 'abs t-body on-navy', world, '装进 U 盘'); px(usbText, 330, 1290);
  const usbText2 = h('div', 'abs t-body on-navy', world, '带到哪台老机器上就在哪台干活'); px(usbText2, 330, 1360);
  fromTo(stage, T('o6'), { opacity: 0, y: 26, rotateY: -16 }, { opacity: 1, y: 0, rotateY: 0, duration: 0.55, ease: 'power3.out' });
  fromTo(usbText, T('o6') + 0.2, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.35 });
  fromTo(usbText2, T('o7'), { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: 0.35 });
  sfx('blip', T('o6') + 0.1, { g: 0.4 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
