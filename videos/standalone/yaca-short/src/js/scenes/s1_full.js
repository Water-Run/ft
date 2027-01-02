// 简洁不等于简陋：C 与 Lua 写成，自带解释器与一堆小工具，都在这一个 exe 里。
// 卡片跟着台词出现：渲染器与查看器在 f5，解压缩工具在 f6，离线手册在 f7（台词说到「图文并茂的离线手册」时才出来）。
scene('full', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 1 · 简洁不等于简陋：体积小不是因为砍了功能
  beat(world, s, 'f1', 'f3', (b) => {
    const t1 = h('div', 'abs t-hero on-navy', b, '简洁'); px(t1, 64, 300);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '150px';
    const ne = h('div', 'abs t-hero amber', b, '≠'); px(ne, 64, 480);
    ne.style.fontFamily = '"Inter", sans-serif';
    const t2 = h('div', 'abs t-hero on-navy', b, '简陋'); px(t2, 64, 660);
    t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0'; t2.style.fontSize = '150px';
    const t3 = h('div', 'abs t-lead amber', b, '体积小不是因为砍了功能'); px(t3, 64, 900);
    fromTo(t1, T('f1'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(ne, T('f1') + 0.1, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' });
    fromTo(t2, T('f1') + 0.2, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('f2'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('f1'), { g: 0.5 });
    // 里面装了什么：先给一排小字，垫着后面三屏
    const chips = ['Lua 解释器', 'TLS 与证书', 'Markdown', '代码查看', '解压缩', '离线手册'];
    chips.forEach((c, i) => {
      const x = 64 + (i % 3) * 320, y = 1040 + Math.floor(i / 3) * 96;
      const chip = h('div', 'abs', b); px(chip, x, y, 300, 76);
      chip.style.background = 'var(--deep)';
      const tx = h('div', 'abs t-body on-navy', b, c); px(tx, x + 20, y + 16, 260, 50);
      tx.style.fontSize = '36px';
      fromTo(chip, T('f2') + 0.15 + i * 0.08, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.28 });
      fromTo(tx, T('f2') + 0.15 + i * 0.08, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.28 });
      sfx('tick', T('f2') + 0.15 + i * 0.08, { g: 0.2 });
    });
    sweep(b, 1290, T('f2') + 0.2, T('f3') - 0.2);
  });

  // 2 · C 与 Lua 写成：两块合成一个 exe
  beat(world, s, 'f3', 'f4', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, 'C 与 Lua 写成'); px(t1, 64, 150);
    fromTo(t1, T('f3'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    const blk = (x, y, w, hgt, label, sub, color) => {
      const box = h('div', 'abs', b); px(box, x, y, w, hgt);
      box.style.background = color;
      const lb = h('div', 'abs t-lead', b, label); px(lb, x + 28, y + 34);
      lb.style.color = '#fff';
      const sb = h('div', 'abs t-note', b, sub); px(sb, x + 28, y + 110);
      sb.style.color = 'rgba(255,255,255,.75)';
      return box;
    };
    const c1 = blk(64, 300, 440, 300, 'C', '贴近系统的那一层', '#1b1f2a');
    const c2 = blk(576, 300, 440, 300, 'Lua', '逻辑与界面', '#1a369d');
    const luaLogo = h('img', 'abs', b); px(luaLogo, 800, 330, 180, 180);
    luaLogo.src = '/img/brand/lua.svg'; luaLogo.style.objectFit = 'contain';
    fromTo(luaLogo, T('f3') + 0.45, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' });
    const plus = h('div', 'abs t-title on-navy', b, '+'); px(plus, 500, 400);
    fromTo(c1, T('f3') + 0.1, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3 });
    fromTo(plus, T('f3') + 0.2, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    fromTo(c2, T('f3') + 0.3, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.3 });
    const arrow = h('div', 'abs', b); px(arrow, 520, 650, 40, 130);
    arrow.style.background = 'var(--amber)';
    fromTo(arrow, T('f3') + 0.5, { opacity: 0, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.25 });
    arrow.style.transformOrigin = 'top center';
    const out1 = blk(64, 830, 952, 300, '一个 exe', 'LuaInstaller 打包', 'var(--deep)');
    fromTo(out1, T('f3') + 0.6, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('blip', T('f3') + 0.6, { g: 0.35 });
    const note = h('div', 'abs t-body on-navy', b, '解释器、网络、界面都在这一个文件里'); px(note, 64, 1180);
    const note2 = h('div', 'abs t-note on-navy', b, '不用安装，不用运行时'); px(note2, 64, 1260);
    const link = h('div', 'abs t-mono', b, 'github.com/Water-Run/luainstaller'); px(link, 64, 1340);
    link.style.color = 'var(--dim)'; link.style.opacity = '0.55';
    fromTo(note, T('f3') + 0.9, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(note2, T('f3') + 1.1, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    fromTo(link, T('f3') + 1.3, { opacity: 0 }, { opacity: 0.55, duration: 0.3 });
    sweep(b, 1440, T('f3') + 0.3, T('f4') - 0.2);
  });

  // 3 · 自带一整个 Lua 解释器，供 LLM 调用
  beat(world, s, 'f4', 'f5', (b) => {
    const lua = h('img', 'abs', b); px(lua, 64, 180, 260, 260);
    lua.src = '/img/brand/lua.svg'; lua.style.objectFit = 'contain';
    fromTo(lua, T('f4'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
    // yaca 的标志在 Lua 右边，眼睛看着它
    const badge = h('div', 'abs', b); px(badge, 800, 200, 180, 180);
    badge.style.background = '#fff'; badge.style.borderRadius = '50%'; badge.style.overflow = 'hidden';
    const mark = MARK.element(badge, 11, 11, 158, 0xffffff);
    const started = T('f4') + 0.2;
    // 眼睛调皮：视线在 Lua 标志与四周之间来回跳
    F((t) => {
      const k = Math.max(0, t - started);
      const look = Math.sin(k * 2.6) > 0.35 ? 0 : 79, up = 79 + 34 * Math.sin(k * 4.1);
      mark.show(MARK.pose('about', k * 1000), { x: look, y: up });
    });
    fromTo(badge, T('f4') + 0.2, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' });
    const vs = h('div', 'abs t-note on-navy', b, '解释器与程序'); px(vs, 64, 460, 620, 50);
    const t1 = h('div', 'abs t-title on-navy', b, '自带一整个'); px(t1, 64, 500);
    const t2 = h('div', 'abs t-title amber', b, 'Lua 5.5 解释器'); px(t2, 64, 600);
    const t3 = h('div', 'abs t-lead on-navy', b, '供 LLM 调用'); px(t3, 64, 720);
    fromTo(t1, T('f4') + 0.1, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('f4') + 0.2, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('f4') + 0.5, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('blip', T('f4') + 0.2, { g: 0.35 });
    const code = h('div', 'abs', b); px(code, 64, 880, 952, 280);
    code.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, "http.get('https://lua.org')"); px(l1, 96, 930);
    l1.style.color = '#dfe3f5';
    const l2 = h('div', 'abs t-mono', b, '200 OK，证书校验通过'); px(l2, 96, 1010);
    l2.style.color = 'var(--ok)';
    const l3 = h('div', 'abs t-mono', b, '老系统不用跟 CMD 搏斗'); px(l3, 96, 1090);
    l3.style.color = 'var(--dim)';
    fromTo(code, T('f4') + 0.7, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(l1, T('f4') + 0.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l2, T('f4') + 1.3, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l3, T('f4') + 1.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sweep(b, 1210, T('f4') + 0.3, T('f5') - 0.2);
  });

  // 4 · Markdown 渲染器、代码查看器
  beat(world, s, 'f5', 'f6', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '以及'); px(t1, 64, 100);
    fromTo(t1, T('f5'), { opacity: 0 }, { opacity: 1, duration: 0.25 });
    [['markdown', 5, 13, 'Markdown 渲染器', 0], ['viewer', 7, 28, '代码查看器', 1]].forEach(([name, cols, frames, label, i]) => {
      const y = 190 + i * 660;
      const card = h('div', 'abs', b); px(card, 64, y, 952, 630);
      card.style.background = '#fff';
      reel(card, 10, 10, 932, 524, name, cols, frames - 2, T('f5'), 6, 1);
      const lb = h('div', 'abs t-lead', b, label); px(lb, 96, y + 548);
      lb.style.color = 'var(--ink)';
      fromTo(card, T('f5') + 0.1 + i * 0.3, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
      fromTo(lb, T('f5') + 0.1 + i * 0.3, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
      sfx('tick', T('f5') + 0.1 + i * 0.3, { g: 0.28 });
    });
    const more = h('div', 'abs t-note on-navy', b, 'yaca 在 2008 上的真实运行画面'); px(more, 64, 1530);
    fromTo(more, T('f5') + 1.2, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
    sweep(b, 1590, T('f5') + 0.2, T('f6') - 0.2);
  });

  // 5 · 解压缩工具等一系列小工具（离线手册留到下一句）
  beat(world, s, 'f6', 'f7', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '解压缩工具'); px(t1, 64, 100);
    const t2 = h('div', 'abs t-lead amber', b, '等一系列小工具'); px(t2, 330, 100);
    fromTo(t1, T('f6'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('f6') + 0.3, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    const card = h('div', 'abs', b); px(card, 64, 200, 952, 630);
    card.style.background = '#fff';
    reel(card, 10, 10, 932, 524, 'zipa', 5, 11, T('f6'), 6, 1);
    const lb = h('div', 'abs t-lead', b, '解压缩工具'); px(lb, 96, 748);
    lb.style.color = 'var(--ink)';
    fromTo(card, T('f6') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(lb, T('f6') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('tick', T('f6') + 0.1, { g: 0.28 });
    const tools = [['随问 /btw', '不打断当前任务'], ['Git 查看', '仓库状态与差异'], ['提示音', '21 种，程序合成']];
    tools.forEach(([name, sub], i) => {
      const x = 64 + i * 320;
      const chip = h('div', 'abs', b); px(chip, x, 890, 300, 150);
      chip.style.background = 'var(--deep)';
      const n = h('div', 'abs t-body on-navy', b, name); px(n, x + 20, 912, 260, 50);
      const s2 = h('div', 'abs t-note on-navy', b, sub); px(s2, x + 20, 970, 260, 44);
      fromTo(chip, T('f6') + 0.5 + i * 0.18, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
      fromTo(n, T('f6') + 0.5 + i * 0.18, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
      fromTo(s2, T('f6') + 0.55 + i * 0.18, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      sfx('tick', T('f6') + 0.5 + i * 0.18, { g: 0.22 });
    });
    sweep(b, 1090, T('f6') + 0.3, T('f7') - 0.2);
  });

  // 6 · 包括一个图文并茂的离线手册
  beat(world, s, 'f7', null, (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '包括一个'); px(t1, 64, 100);
    const t2 = h('div', 'abs t-lead amber', b, '图文并茂的离线手册'); px(t2, 300, 100);
    fromTo(t1, T('f7'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('f7') + 0.25, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    const card = h('div', 'abs', b); px(card, 64, 200, 952, 630);
    card.style.background = '#fff';
    reel(card, 10, 10, 932, 524, 'guide', 7, 40, T('f7'), 6, 1);
    const lb = h('div', 'abs t-lead', b, '离线手册'); px(lb, 96, 748);
    lb.style.color = 'var(--ink)';
    fromTo(card, T('f7') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(lb, T('f7') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('tick', T('f7') + 0.1, { g: 0.28 });
    const hero = h('div', 'abs t-hero amber', b, '7.2 MB'); px(hero, 64, 900);
    hero.style.fontSize = '120px';
    const tail = h('div', 'abs t-lead on-navy', b, '都装在这里'); px(tail, 64, 1060);
    fromTo(hero, T('f7') + 0.8, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(tail, T('f7') + 0.9, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('f7') + 0.8, { g: 0.4 });
    sweep(b, 1200, T('f7') + 0.3, s.end - 0.2);
  });

  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
