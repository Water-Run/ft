// 片尾名单。名字只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写任何名字；
// check.js --final 核对画面上的名单与它一致。名单不配旁白。
// 四块深青板依次出现（策划 / 模型与分工 / 服务 / 许可与开源视频），最后一块是官网标志。
scene('credits', ({ root, s }) => {
  const C = (window.PROJECT && window.PROJECT.credits) || {};
  const label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  h('div', 'paper full', world);                       // 整屏的纸：与换场时盖上来的那张纸同色
  const wm = h('div', 'wm sm', world, 'MiniScript'); px(wm, 180, 96);
  const hr = h('div', 'hr', world); px(hr, 180, 236, 1560);

  const IN = { d: 0.25, y: 0 };
  const plate = (x, y, w, hh, title) => {
    const p = P.plate(world, x, y, w, hh);
    if (title) {
      const t = h('div', '', p, esc(title)); t.dataset.name = '栏 ' + title;
      css(t, { position: 'absolute', left: '40px', top: '24px', fontSize: '28px', lineHeight: 1.2, color: 'var(--paper)', opacity: 0.72, whiteSpace: 'nowrap' });
    }
    return p;
  };
  const nameEl = (parent, x, y, text, fs, family) => {
    const e = h('div', '', parent, esc(text)); e.dataset.name = '名字 ' + text;
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', fontFamily: family || 'var(--mono)', fontWeight: 700, fontSize: fs + 'px', lineHeight: 1.3, color: 'var(--on-ink)', whiteSpace: 'nowrap' });
    return e;
  };
  const rolesEl = (parent, x, y, w, text) => {
    const e = h('div', '', parent, esc(text)); e.dataset.name = '分工 ' + text;
    css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: w != null ? w + 'px' : 'auto', fontSize: '28px', lineHeight: 1.35, color: 'var(--paper)', opacity: 0.92, whiteSpace: w != null ? 'normal' : 'nowrap' });
    return e;
  };

  // 策划
  const pA = plate(180, 262, 340, 250, tr('策划', 'Planning'));
  nameEl(pA, 40, 112, C.planner || '', 50, 'var(--sans)');
  // 模型与分工：人与服务分开，模型写准确型号
  const pB = plate(550, 262, 1190, 250, tr('模型', 'Models'));
  (C.models || []).forEach((m, i) => {
    const x = 40 + i * 630;
    nameEl(pB, x, 78, m.name, 38);
    rolesEl(pB, x, 132, i ? 480 : 600, (m.roles || []).map(label).join(' · '));
  });
  // 服务：合成模型写服务名
  const pC = plate(180, 542, 1560, 195, tr('服务', 'Services'));
  (C.services || []).forEach((m, i) => {
    const y = 72 + i * 54, n = nameEl(pC, 40, y, m.name, 34);
    rolesEl(pC, 40 + n.offsetWidth + 20, y + 7, null, (m.roles || []).map(label).join(' · '));
  });
  // 许可与完整的仓库地址
  const pD = plate(180, 767, 820, 165, '');
  // 标签与值放在同一个元素里（两个行内 span）：扫描工具把这样的元素算作一段文字，同屏文字段数不超过 16
  const rowD = (y, k, v, fs) => {
    const row = h('div', '', pD); row.dataset.name = '栏 ' + k;
    css(row, { position: 'absolute', left: '40px', top: y + 'px', lineHeight: 1.3, whiteSpace: 'nowrap' });
    const ke = h('span', '', row, esc(k)); css(ke, { fontSize: '28px', color: 'var(--paper)', opacity: 0.72, marginRight: '20px' });
    const ve = h('span', '', row, esc(v)); ve.dataset.name = '值 ' + v;
    css(ve, { fontFamily: 'var(--mono)', fontWeight: 700, fontSize: fs + 'px', color: 'var(--on-ink)' });
  };
  rowD(30, tr('许可', 'License'), (window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later', 38);
  rowD(94, tr('开源视频', 'Open-source video'), String(C.repository || ''), 30);
  // 官网标志
  const pE = plate(1030, 767, 710, 165, '');
  P.minnie(pE, (710 - 150) / 2, (165 - 150) / 2, 150).dataset.name = '官网标志';

  // 第一块摆在整屏的纸下面，纸收走时露出来；之后每 1.8 秒一块
  const tA = s.start + 0.45, step = 1.8;
  [pA, pB, pC, pD, pE].forEach((p, i) => {
    show(p, tA + i * step, IN);
    sfx(i === 4 ? 'chime' : 'pop', tA + i * step, { g: 0.5, p: -0.3 + i * 0.15 });
  });
  cam.track(s.start, { x: 960, y: 540, z: 1 }, []);
});
