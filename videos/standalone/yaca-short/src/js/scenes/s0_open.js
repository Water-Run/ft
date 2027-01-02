// 开场：智能体很多，老 Windows 装不上。真实标志墙、2008 上的系统弹窗。
scene('open', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 标志墙：真实标志，改形不改色
  const wall = h('div', 'abs', world); px(wall, 64, 104, 952, 252);
  wall.style.background = 'var(--paper)';
  const LOGOS = ['codex.svg', 'claude-code.svg', 'cursor.svg', 'copilot-cli.svg', 'opencode.svg', 'kimi.svg', 'qwen-code.svg', 'dsh.svg', 'goose.svg', 'trae.svg', 'aider.png', 'continue.png', 'kiro.svg', 'amp.svg', 'cline.svg'];
  LOGOS.forEach((f, i) => {
    const img = h('img', 'abs', wall); px(img, 40 + (i % 10) * 90, 36 + Math.floor(i / 10) * 108, 72, 72);
    img.src = '/img/logos/' + f;
    fromTo(img, c0 + i * 0.03, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
  });
  const cap = h('div', 'abs t-note on-navy', world, '现在在售与开源的智能体，多得数不过来'); px(cap, 64, 380);
  fromTo(cap, T('o1') - 0.2, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4 });

  // 老系统装不上
  const need = h('div', 'abs t-lead on-navy', world, '但大多数要<br>Windows 10 1809 以上'); px(need, 64, 520);
  fromTo(need, T('o2'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  sfx('whoosh', T('o2'), { g: 0.4 });

  // 实证：2008 的任务栏与系统弹窗
  const desk = h('img', 'abs', world); px(desk, 0, 0, 1080, 190);
  desk.src = '/media/desk-open.png'; desk.style.objectFit = 'cover'; desk.style.objectPosition = 'left bottom';
  const err = h('img', 'abs', world); px(err, 150, 300, 780, 250);
  err.src = '/media/codexbox.png';
  fromTo(err, T('o3') + 0.1, { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'power2.out' });
  sfx('pop', T('o3') + 0.12);
  const note = h('div', 'abs t-body on-navy', world, '在 Server 2008 上双击 codex.exe'); px(note, 64, 640);
  fromTo(note, T('o3'), { opacity: 0 }, { opacity: 1, duration: 0.35 });

  const hold = s.end - s.start - 0.2, dx = Math.min(40, 1.6 * hold);
  cam.track(s.start, { x: 540 - dx / 2, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 + dx / 2 }, hold, { ease: 'none', sfx: false }]]);
});
