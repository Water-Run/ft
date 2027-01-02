// 简短示例：这是台刚重置的 Win8 平板。证书过期、网都上不去；yaca 自带 HTTPS 所需的 TLS 与根证书。
// 平板用 3D 拆解（屏幕带 Win8 标志、主板、电池），立体只用在实物上；面板浮在它前面，带纵深。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 1 · 这是台刚重置的 Win8 平板：3D 拆解 + 三张说明卡
  beat(world, s, 'w1', 'w2', (b) => {
    const t1 = h('div', 'abs t-lead on-navy', b, '这是台刚重置的'); px(t1, 64, 110);
    const t2 = h('div', 'abs t-hero amber', b, 'Win8 平板'); px(t2, 64, 180);
    t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0'; t2.style.fontSize = '128px';
    fromTo(t1, T('w1'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('w1') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('thud', T('w1'), { g: 0.45 });
    // 一块带透视的屏幕，里面只有 Win8 标志
    const stage = h('div', 'abs', b); px(stage, 64, 420, 952, 520);
    stage.style.perspective = '1400px';
    const slab = h('div', 'abs', stage); px(slab, 76, 30, 800, 460);
    slab.style.background = '#0c0d10'; slab.style.transform = 'rotateY(-14deg)'; slab.style.transformOrigin = 'left center';
    const logo = h('img', 'abs', slab); px(logo, 130, 130, 540, 200);
    logo.src = '/img/brand/win8.svg'; logo.style.objectFit = 'contain';
    fromTo(stage, T('w1') + 0.15, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
    // 下面：华硕标志与型号
    const asus = h('div', 'abs', b); px(asus, 64, 1010, 320, 150);
    asus.style.background = '#fff';
    const asusLogo = h('img', 'abs', asus); px(asusLogo, 40, 34, 240, 82);
    asusLogo.src = '/img/brand/asus.svg'; asusLogo.style.objectFit = 'contain';
    const model = h('div', 'abs t-title on-navy', b, 'K0X'); px(model, 420, 1000);
    const model2 = h('div', 'abs t-body on-navy', b, 'VivoTab Smart ME400C'); px(model2, 420, 1100);
    const model3 = h('div', 'abs t-note on-navy', b, '2012 年 11 月发布，10.1 寸'); px(model3, 64, 1200);
    fromTo(asus, T('w1') + 0.6, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(model, T('w1') + 0.7, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(model2, T('w1') + 0.8, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.35 });
    fromTo(model3, T('w1') + 1.0, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sfx('tick', T('w1') + 0.6, { g: 0.22 });
    sweep(b, 1290, T('w1') + 0.3, T('w2') - 0.2);
  });

  // 2 · 证书过期，网都上不去：面板浮在拆解的平板前面
  beat(world, s, 'w2', 'w3', (b) => {
    const tb = tablet(b, 64, 150, 952, 700, T('w2') - 1);
    fromTo(tb.stage, T('w2') - 0.1, { opacity: 0 }, { opacity: 0.35, duration: 0.3 });
    const panel = h('div', 'abs', b); px(panel, 64, 620, 952, 620);
    panel.style.background = '#2a1414'; panel.style.borderTop = '14px solid var(--no)';
    fromTo(panel, T('w2'), { opacity: 0, y: 60, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
    const t1 = h('div', 'abs t-hero no', b, '证书过期'); px(t1, 104, 700);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '132px';
    const t2 = h('div', 'abs t-title on-navy', b, '网都上不去'); px(t2, 104, 920);
    const sys = h('div', 'abs t-body on-navy', b, '系统自带的证书与 TLS 停在 2012 年'); px(sys, 104, 1080);
    fromTo(t1, T('w2') + 0.05, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('w2') + 0.2, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(sys, T('w2') + 0.4, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sfx('pop', T('w2'), { g: 0.45 });
    sweep(b, 1300, T('w2') + 0.3, T('w3') - 0.2);
  });

  // 3 · yaca 自带 HTTPS 所需的 TLS 与根证书
  beat(world, s, 'w3', 'w4', (b) => {
    const panel = h('div', 'abs', b); px(panel, 64, 150, 952, 500);
    panel.style.background = '#12241c'; panel.style.borderTop = '14px solid var(--ok)';
    fromTo(panel, T('w3'), { opacity: 0, y: 60, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
    const t1 = h('div', 'abs t-lead on-navy', b, 'yaca 自带'); px(t1, 104, 230);
    const t2 = h('div', 'abs t-hero ok', b, 'HTTPS'); px(t2, 104, 310);
    t2.style.fontSize = '150px';
    const t3 = h('div', 'abs t-lead on-navy', b, '所需的 TLS 与根证书'); px(t3, 104, 510);
    fromTo(t1, T('w3'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('w3') + 0.15, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('w3') + 0.35, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('pop', T('w3'), { g: 0.45 });
    const code = h('div', 'abs', b); px(code, 64, 700, 952, 520);
    code.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, "http.get('https://…')"); px(l1, 96, 890);
    l1.style.color = '#dfe3f5';
    const okBand = h('div', 'abs', b); px(okBand, 64, 980, 952, 100);
    okBand.style.background = '#123a26';
    const l2 = h('div', 'abs t-mono', b, '200 OK，证书校验通过'); px(l2, 96, 1005);
    l2.style.color = 'var(--ok)';
    const l3 = h('div', 'abs t-mono', b, '握手与证书校验都在 yaca 里'); px(l3, 96, 1120);
    l3.style.color = 'var(--dim)';
    fromTo(code, T('w3') + 0.6, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(l1, T('w3') + 0.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(okBand, T('w3') + 1.4, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    okBand.style.transformOrigin = 'left center';
    fromTo(l2, T('w3') + 1.4, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l3, T('w3') + 1.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sweep(b, 1300, T('w3') + 0.3, T('w4') - 0.2);
  });

  // 4 · 无需操心网络：拆解的平板在后面，一句话在前
  beat(world, s, 'w4', 'w5', (b) => {
    const t1 = h('div', 'abs t-hero ok', b, '无需操心'); px(t1, 64, 560);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '132px';
    const t2 = h('div', 'abs t-hero on-navy', b, '网络'); px(t2, 64, 740);
    t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0'; t2.style.fontSize = '132px';
    fromTo(t1, T('w4'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('w4') + 0.12, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('blip', T('w4'), { g: 0.4 });
    const line = h('div', 'abs', b); px(line, 64, 960, 952, 10);
    line.style.background = 'var(--ok)'; line.style.transformOrigin = 'left center';
    fromTo(line, T('w4') + 0.3, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power3.out' });
    const note = h('div', 'abs t-body on-navy', b, '同一台平板，yaca 自己把证书校验做完了'); px(note, 64, 1020);
    fromTo(note, T('w4') + 0.6, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    sweep(b, 1120, T('w4') + 0.3, T('w5') - 0.2);
  });

  // 5 · 然后在这 Z2760 的惊世骇俗的性能下
  beat(world, s, 'w5', 'w6', (b) => {
    const chip = h('div', 'abs', b); px(chip, 64, 150, 952, 380);
    chip.style.background = '#1b1f2a';
    fromTo(chip, T('w5'), { opacity: 0, y: 40, scale: 0.95 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' });
    const t1 = h('div', 'abs t-note on-navy', b, 'Atom'); px(t1, 104, 190);
    const t2 = h('div', 'abs t-hero on-navy', b, 'Z2760'); px(t2, 104, 230);
    t2.style.fontSize = '150px';
    const t3 = h('div', 'abs t-body on-navy', b, '顺序执行，没有指令重排'); px(t3, 104, 430);
    fromTo(t1, T('w5'), { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(t2, T('w5') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('w5') + 0.4, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('w5') + 0.1, { g: 0.4 });
    // 两个标志：Intel 与 PowerVR（Imagination）
    const chipLogo = (x, src) => { const c = h('div', 'abs', b); px(c, x, 600, 200, 110); c.style.background = '#fff'; const im = h('img', 'abs', c); px(im, 20, 18, 160, 74); im.src = src; im.style.objectFit = 'contain'; return c; };
    const intel = chipLogo(64, '/img/brand/intel.svg');
    const pv = chipLogo(300, '/img/brand/imagination.svg');
    fromTo(intel, T('w5') + 0.6, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(pv, T('w5') + 0.7, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    const t4 = h('div', 'abs t-lead amber', b, '单核跟千禧年的奔腾 III 掰手腕都悬'); px(t4, 64, 740);
    fromTo(t4, T('w5') + 0.8, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.3 });
    const bar = (y, label, val, max, color, at) => {
      const lb = h('div', 'abs t-body on-navy', b, label); px(lb, 64, y, 600, 50);
      const track = h('div', 'abs', b); px(track, 64, y + 62, 952, 40);
      track.style.background = 'rgba(255,255,255,.14)';
      const fill = h('div', 'abs', b); px(fill, 64, y + 62, 952 * val / max, 40);
      fill.style.background = color;
      const num = h('div', 'abs t-note on-navy', b, val.toFixed(1) + ' GFLOPS'); px(num, 700, y + 4, 300, 44);
      fromTo(lb, at, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      fromTo(fill, at, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power3.out' });
      fill.style.transformOrigin = 'left center';
      fromTo(track, at, { opacity: 0 }, { opacity: 1, duration: 0.2 });
      fromTo(num, at + 0.1, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    };
    bar(860, 'PowerVR SGX545 · 这台平板', 8.5, 12.8, 'var(--amber)', T('w5') + 1.0);
    bar(1010, 'PowerVR SGX543 · iPhone 4s', 12.8, 12.8, 'rgba(255,255,255,.55)', T('w5') + 1.2);
    const t5 = h('div', 'abs t-note on-navy', b, '纸面算力：前者约为后者的三分之二'); px(t5, 64, 1160);
    fromTo(t5, T('w5') + 1.5, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    const t6 = h('div', 'abs t-body on-navy', b, '这类机器最高只能升到 Windows 10 1607'); px(t6, 64, 1250);
    fromTo(t6, T('w5') + 1.8, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sweep(b, 1340, T('w5') + 0.3, T('w6') - 0.2);
  });

  // 6 · 流畅的完成了环境配置工作：实录里做完的那几项
  beat(world, s, 'w6', 'w7', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '流畅的完成了'); px(t1, 64, 110);
    const t2 = h('div', 'abs t-title amber', b, '环境配置工作'); px(t2, 64, 200);
    fromTo(t1, T('w6'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('w6') + 0.1, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    const list = h('div', 'abs', b); px(list, 64, 380, 952, 700);
    list.style.background = '#fff';
    fromTo(list, T('w6') + 0.15, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    ['时间与时区', '系统根证书', '解压缩工具', '文本编辑器', '显示文件扩展名'].forEach((t, i) => {
      const row = h('div', 'abs t-lead', b, t); px(row, 110, 430 + i * 122, 800, 90);
      row.style.color = 'var(--ink)';
      const tick = h('div', 'abs', b); px(tick, 890, 450 + i * 122, 40, 40);
      tick.style.background = 'var(--ok)';
      fromTo(row, T('w6') + 0.3 + i * 0.2, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.3, ease: 'power3.out' });
      fromTo(tick, T('w6') + 0.4 + i * 0.2, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2)' });
      sfx('tick', T('w6') + 0.3 + i * 0.2, { g: 0.26 });
    });
    const note = h('div', 'abs t-body on-navy', b, '基础环境已配好'); px(note, 64, 1130);
    fromTo(note, T('w6') + 1.5, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    sweep(b, 1220, T('w6') + 0.3, T('w7') - 0.2);
  });

  // 7 · 打通了 SSH 连接
  beat(world, s, 'w7', null, (b) => {
    const t1 = h('div', 'abs t-hero amber', b, '打通了'); px(t1, 64, 250);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '132px';
    const t2 = h('div', 'abs t-hero on-navy', b, 'SSH 连接'); px(t2, 64, 430);
    t2.style.fontSize = '128px';
    fromTo(t1, T('w7'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('w7') + 0.12, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('blip', T('w7'), { g: 0.4 });
    const term = h('div', 'abs', b); px(term, 64, 680, 952, 460);
    term.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, '$ ssh user@old-machine'); px(l1, 96, 740);
    l1.style.color = '#dfe3f5';
    const band = h('div', 'abs', b); px(band, 64, 830, 952, 100);
    band.style.background = '#123a26';
    const l2 = h('div', 'abs t-mono', b, 'connected'); px(l2, 96, 855);
    l2.style.color = 'var(--ok)';
    const l3 = h('div', 'abs t-mono', b, 'yaca 用系统命令把 SSH 配好的'); px(l3, 96, 980);
    l3.style.color = 'var(--dim)';
    fromTo(term, T('w7') + 0.3, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(l1, T('w7') + 0.45, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(band, T('w7') + 0.9, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    band.style.transformOrigin = 'left center';
    fromTo(l2, T('w7') + 0.9, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l3, T('w7') + 1.1, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sweep(b, 1200, T('w7') + 0.3, s.end - 0.2);
  });

  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
