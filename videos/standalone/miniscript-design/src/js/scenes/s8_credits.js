// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字；
// 四块深青板依次出现：策划 / 模型与分工 / 服务 / 许可、开源视频与仓库地址（第四块带官网的标志）。
// 名单不配旁白。
scene('credits', ({ root, s }) => {
  const PR = window.PROJECT || {};
  const C = PR.credits || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  h('div', 'paper full', world);                    // 整屏的纸：与换场时盖上来的那张纸同色
  const title = h('div', '', world, esc((PR.titles && (PR.titles[LANG] || PR.titles.zh)) || ''));
  css(title, { position: 'absolute', left: '140px', top: '84px', fontFamily: 'var(--serif)', fontWeight: 700, fontSize: '46px', lineHeight: 1.15, color: 'var(--teal)', whiteSpace: 'nowrap' });
  const hr = h('div', 'hr', world); px(hr, 140, 158, 1640);

  const IN = { d: 0.25, y: 0 };
  // 一块深青板；栏名（策划、模型、服务）是板上的小字
  const plate = (x, y, w, hh, tab) => {
    const p = P.plate(world, x, y, w, hh);
    if (tab) {
      const t = h('div', '', p, esc(tab)); t.dataset.name = '栏 ' + tab;
      css(t, { position: 'absolute', left: '40px', top: '24px', fontSize: '28px', lineHeight: 1.2, color: 'var(--paper)', opacity: 0.72, whiteSpace: 'nowrap' });
    }
    return p;
  };
  const nameEl = (parent, x, y, text, fs, family) => {
    const e = h('div', '', parent, esc(text)); e.dataset.name = '名字 ' + text;
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', fontFamily: family || 'var(--mono)', fontWeight: 700, fontSize: fs + 'px', lineHeight: 1.25, color: 'var(--paper)', whiteSpace: 'nowrap' });
    return e;
  };
  const rolesEl = (parent, x, y, w, text) => {
    const e = h('div', '', parent, esc(text)); e.dataset.name = '分工 ' + text;
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: w != null ? w + 'px' : 'auto', fontSize: '26px', lineHeight: 1.35, color: 'var(--paper)', opacity: 0.92, whiteSpace: w != null ? 'normal' : 'nowrap' });
    return e;
  };

  // 策划
  const pA = plate(140, 190, 800, 330, tr('策划', 'Planning'));
  nameEl(pA, 40, 110, C.planner || '', 54, 'var(--sans)');
  // 模型与分工：写准确的型号，名字与分工分开
  const pB = plate(980, 190, 800, 330, tr('模型', 'Models'));
  (C.models || []).forEach((m, i) => {
    const x = 40 + i * 390;
    nameEl(pB, x, 84, m.name, 36);
    rolesEl(pB, x, 136, 330, (m.roles || []).map(label).join(' · '));
  });
  // 服务
  const pC = plate(140, 550, 800, 390, tr('服务', 'Services'));
  (C.services || []).forEach((m, i) => {
    const y = 84 + i * 112;
    nameEl(pC, 40, y, m.name, 30);
    rolesEl(pC, 40, y + 46, 720, (m.roles || []).map(label).join(' · '));
  });
  // 许可、开源视频与完整的仓库地址（标签与值放在同一个元素里：算作一段文字）
  const pD = plate(980, 550, 800, 390, '');
  const rowD = (y, k, v, fs) => {
    const row = h('div', '', pD); row.dataset.name = '栏 ' + k;
    css(row, { position: 'absolute', left: '40px', top: y + 'px', lineHeight: 1.3, whiteSpace: 'nowrap' });
    const ke = h('span', '', row, esc(k)); css(ke, { fontSize: '28px', color: 'var(--paper)', opacity: 0.72, marginRight: '20px' });
    const ve = h('span', '', row, esc(v)); ve.dataset.name = '值 ' + v;
    css(ve, { fontFamily: 'var(--mono)', fontWeight: 700, fontSize: fs + 'px', color: 'var(--paper)' });
  };
  rowD(26, tr('许可', 'License'), PR.license || 'GPL-3.0-or-later', 38);
  rowD(76, tr('开源视频', 'Open-source video'), String(C.repository || ''), 28);
  // 官网的标志：单独一块白卡片，最后出现
  const pM = P.plate(pD, 40, 120, 300, 250, 'paper');
  P.minnie(pM, 70, 16, 160).dataset.name = '官网标志';
  const mlab = h('div', '', pM, '官网首页的标志');
  css(mlab, { position: 'absolute', left: '0', right: '0', top: '190px', textAlign: 'center', fontFamily: 'var(--sans)', fontSize: '28px', lineHeight: 1.2, color: 'var(--mute)', whiteSpace: 'nowrap' });

  // 四块板依次出现：每 2 秒一块，最后一块留 2 秒收尾；标志在最后出现
  const tA = s.start + 0.45, step = 2.0;
  [pA, pB, pC, pD].forEach((p, i) => {
    show(p, tA + i * step, IN);
    sfx(i === 3 ? 'chime' : 'pop', tA + i * step, { g: 0.5, p: -0.3 + i * 0.2 });
  });
  const tM = tA + step * 3 + 0.9;
  show(pM, tM, IN);
  sfx('chime', tM, { g: 0.6, p: 0.25 });
  cam.track(s.start, { x: 960, y: 540, z: 1 }, []);
});
