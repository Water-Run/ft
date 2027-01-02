// 简短示例：这是台刚重置的 Win8 平板。证书过期、网都上不去；yaca 自带 HTTPS 所需的 TLS 与根证书。
scene('what', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1080, 1920);

  // 1 · 这是台刚重置的 Win8 平板
  beat(world, s, 'w1', 'w2', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '这是台刚重置的'); px(t1, 64, 140);
    const t2 = h('div', 'abs t-hero amber', b, 'Win8 平板'); px(t2, 64, 240);
    t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0'; t2.style.fontSize = '128px';
    fromTo(t1, T('w1'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('w1') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('thud', T('w1'), { g: 0.45 });
    const shot = h('img', 'abs', b); px(shot, 64, 480, 952, 800);
    shot.src = '/media/k0x.jpg'; shot.style.objectFit = 'cover'; shot.style.objectPosition = '50% 42%';
    fromTo(shot, T('w1') + 0.2, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' });
    const tag = h('div', 'abs t-note on-navy', b, '华硕 K0X，2012 年 11 月'); px(tag, 64, 1300);
    fromTo(tag, T('w1') + 0.5, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  });

  // 2 · 证书过期，网都上不去
  beat(world, s, 'w2', 'w3', (b) => {
    const panel = h('div', 'abs', b); px(panel, 64, 200, 952, 700);
    panel.style.background = '#2a1414'; panel.style.borderTop = '14px solid var(--no)';
    fromTo(panel, T('w2'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 });
    const t1 = h('div', 'abs t-hero no', b, '证书过期'); px(t1, 104, 300);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '132px';
    const t2 = h('div', 'abs t-title on-navy', b, '网都上不去'); px(t2, 104, 520);
    fromTo(t1, T('w2') + 0.05, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('w2') + 0.2, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('pop', T('w2'), { g: 0.45 });
    const sys = h('div', 'abs t-note on-navy', b, '系统自带的证书与 TLS 停在 2012 年'); px(sys, 104, 660);
    fromTo(sys, T('w2') + 0.4, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    const shot = h('img', 'abs', b); px(shot, 64, 980, 952, 560);
    shot.src = '/media/k0x.jpg'; shot.style.objectFit = 'contain'; shot.style.opacity = '0.35';
    fromTo(shot, T('w2') + 0.1, { opacity: 0 }, { opacity: 0.35, duration: 0.3 });
  });

  // 3 · yaca 自带 HTTPS 所需的 TLS 与根证书
  beat(world, s, 'w3', 'w4', (b) => {
    const panel = h('div', 'abs', b); px(panel, 64, 200, 952, 700);
    panel.style.background = '#12241c'; panel.style.borderTop = '14px solid var(--ok)';
    fromTo(panel, T('w3'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 });
    const t1 = h('div', 'abs t-lead on-navy', b, 'yaca 自带'); px(t1, 104, 280);
    const t2 = h('div', 'abs t-hero ok', b, 'HTTPS'); px(t2, 104, 360);
    t2.style.fontSize = '150px';
    const t3 = h('div', 'abs t-lead on-navy', b, '所需的 TLS 与根证书'); px(t3, 104, 560);
    fromTo(t1, T('w3'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('w3') + 0.15, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('w3') + 0.35, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('pop', T('w3'), { g: 0.45 });
    const code = h('div', 'abs', b); px(code, 64, 980, 952, 300);
    code.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, "http.get('https://…')"); px(l1, 96, 1030);
    l1.style.color = '#dfe3f5';
    const l2 = h('div', 'abs t-mono', b, '200 OK，证书校验通过'); px(l2, 96, 1110);
    l2.style.color = 'var(--ok)';
    const l3 = h('div', 'abs t-mono', b, '握手与证书校验都在 yaca 里'); px(l3, 96, 1190);
    l3.style.color = 'var(--dim)';
    fromTo(code, T('w3') + 0.6, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(l1, T('w3') + 0.8, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    const okBand = h('div', 'abs', b); px(okBand, 64, 1090, 952, 90);
    okBand.style.background = '#123a26';
    fromTo(okBand, T('w3') + 1.4, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    okBand.style.transformOrigin = 'left center';
    fromTo(l2, T('w3') + 1.4, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l3, T('w3') + 2.0, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    const done = h('div', 'abs', b); px(done, 64, 1330, 952, 120);
    done.style.background = 'var(--ok)';
    const doneT = h('div', 'abs t-title', b, '已连通'); px(doneT, 96, 1360);
    doneT.style.color = '#08140d';
    fromTo(done, T('w3') + 2.6, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' });
    fromTo(doneT, T('w3') + 2.65, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sfx('blip', T('w3') + 2.6, { g: 0.35 });
    sweep(b, 1320, T('w3') + 0.3, T('w4') - 0.2);
  });

  // 4 · 无需操心网络
  beat(world, s, 'w4', 'w5', (b) => {
    const t1 = h('div', 'abs t-hero ok', b, '无需操心'); px(t1, 64, 480);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '132px';
    const t2 = h('div', 'abs t-hero on-navy', b, '网络'); px(t2, 64, 660);
    t2.style.fontFamily = '"Sans SC", sans-serif'; t2.style.letterSpacing = '0'; t2.style.fontSize = '132px';
    fromTo(t1, T('w4'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('w4') + 0.12, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('blip', T('w4'), { g: 0.4 });
    const line = h('div', 'abs', b); px(line, 64, 860, 952, 8);
    line.style.background = 'var(--ok)'; line.style.transformOrigin = 'left center';
    fromTo(line, T('w4') + 0.3, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power3.out' });
  });

  // 5 · 然后在这 Z2760 的惊世骇俗的性能下
  beat(world, s, 'w5', 'w6', (b) => {
    const chip = h('div', 'abs', b); px(chip, 64, 180, 952, 380);
    chip.style.background = '#1b1f2a';
    fromTo(chip, T('w5'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3 });
    const t1 = h('div', 'abs t-note on-navy', b, 'Atom'); px(t1, 104, 220);
    const t2 = h('div', 'abs t-hero on-navy', b, 'Z2760'); px(t2, 104, 260);
    t2.style.fontSize = '150px';
    const t3 = h('div', 'abs t-body on-navy', b, '顺序执行，没有指令重排'); px(t3, 104, 460);
    fromTo(t1, T('w5'), { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(t2, T('w5') + 0.1, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t3, T('w5') + 0.4, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3 });
    sfx('thud', T('w5') + 0.1, { g: 0.4 });
    // 单核：跟千禧年的奔腾 III 掰手腕都悬
    const t4 = h('div', 'abs t-lead amber', b, '单核跟千禧年的奔腾 III 掰手腕都悬'); px(t4, 64, 600);
    fromTo(t4, T('w5') + 0.6, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.3 });
    // GPU：PowerVR SGX545，纸面算力约为 iPhone 4s 的三分之二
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
    bar(720, 'PowerVR SGX545 · 这台平板', 8.5, 12.8, 'var(--amber)', T('w5') + 0.9);
    bar(880, 'PowerVR SGX543 · iPhone 4s', 12.8, 12.8, 'rgba(255,255,255,.55)', T('w5') + 1.1);
    const t5 = h('div', 'abs t-note on-navy', b, '纸面算力：前者约为后者的三分之二'); px(t5, 64, 1040);
    fromTo(t5, T('w5') + 1.4, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    const t6 = h('div', 'abs t-body on-navy', b, '这类机器最高只能升到 Windows 10 1607'); px(t6, 64, 1130);
    fromTo(t6, T('w5') + 1.7, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    sweep(b, 1230, T('w5') + 0.3, T('w6') - 0.2);
  });

  // 6 · 流畅的完成了环境配置工作：实录里做完的那几项
  beat(world, s, 'w6', 'w7', (b) => {
    const t1 = h('div', 'abs t-title on-navy', b, '流畅的完成了'); px(t1, 64, 140);
    const t2 = h('div', 'abs t-title amber', b, '环境配置工作'); px(t2, 64, 240);
    fromTo(t1, T('w6'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(t2, T('w6') + 0.1, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    const list = h('div', 'abs', b); px(list, 64, 420, 952, 700);
    list.style.background = '#fff';
    fromTo(list, T('w6') + 0.15, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.3 });
    ['时间与时区', '系统根证书', '解压缩工具', '文本编辑器', '显示文件扩展名'].forEach((t, i) => {
      const row = h('div', 'abs t-lead', b, t); px(row, 110, 470 + i * 122, 800, 90);
      row.style.color = 'var(--ink)';
      const tick = h('div', 'abs', b); px(tick, 890, 490 + i * 122, 40, 40);
      tick.style.background = 'var(--ok)';
      fromTo(row, T('w6') + 0.3 + i * 0.2, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.28 });
      fromTo(tick, T('w6') + 0.4 + i * 0.2, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.2 });
      sfx('tick', T('w6') + 0.3 + i * 0.2, { g: 0.26 });
    });
    const note = h('div', 'abs t-note on-navy', b, '基础环境已配好'); px(note, 64, 1160);
    fromTo(note, T('w6') + 1.5, { opacity: 0 }, { opacity: 1, duration: 0.3 });
  });

  // 7 · 打通了 SSH 连接
  beat(world, s, 'w7', null, (b) => {
    const t1 = h('div', 'abs t-hero amber', b, '打通了'); px(t1, 64, 380);
    t1.style.fontFamily = '"Sans SC", sans-serif'; t1.style.letterSpacing = '0'; t1.style.fontSize = '132px';
    const t2 = h('div', 'abs t-hero on-navy', b, 'SSH 连接'); px(t2, 64, 560);
    t2.style.fontSize = '128px';
    fromTo(t1, T('w7'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    fromTo(t2, T('w7') + 0.12, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
    sfx('blip', T('w7'), { g: 0.4 });
    const term = h('div', 'abs', b); px(term, 64, 800, 952, 460);
    term.style.background = '#0c1030';
    const l1 = h('div', 'abs t-mono', b, '$ ssh user@old-machine'); px(l1, 96, 860);
    l1.style.color = '#dfe3f5';
    const band = h('div', 'abs', b); px(band, 64, 950, 952, 100);
    band.style.background = '#123a26';
    const l2 = h('div', 'abs t-mono', b, 'connected'); px(l2, 96, 975);
    l2.style.color = 'var(--ok)';
    const l3 = h('div', 'abs t-mono', b, 'yaca 用系统命令把 SSH 配好的'); px(l3, 96, 1100);
    l3.style.color = 'var(--dim)';
    fromTo(term, T('w7') + 0.3, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3 });
    fromTo(l1, T('w7') + 0.45, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(band, T('w7') + 0.9, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.3, ease: 'power3.out' });
    band.style.transformOrigin = 'left center';
    fromTo(l2, T('w7') + 0.9, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    fromTo(l3, T('w7') + 1.1, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    sweep(b, 1310, T('w7') + 0.3, s.end - 0.2);
  });

  const hold = s.end - s.start - 0.2;
  cam.track(s.start, { x: 540, y: 960, z: 1 }, [[s.start + 0.1, { x: 540 }, hold, { ease: 'none', sfx: false }]]);
});
