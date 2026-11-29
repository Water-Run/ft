/* SPDX-License-Identifier: GPL-3.0-or-later */
// 片尾：左边留下全片的那一摞机柜（缩小、压暗），右边是制作名单与开源仓库地址。
// 名单只取自 project.json 的 credits（docs/roles.md 第 5 节），这里不手写名字。不配旁白。
scene('outro', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);
  const t0 = s.start + 0.3;
  // 左：片名与一句话
  const big = txt(world, '', '虚拟机', 120, 170); css(big, { font: '900 168px/1 "Sans SC"', letterSpacing: '-.03em' });
  const line = txt(world, 't-b ac', '先看谁在用它：操作系统，还是一个程序', 126, 372);
  const sub = txt(world, 't-n muted', '再看监控器装在裸金属上，还是宿主系统上', 126, 430);
  slam(big, t0, { from: 1.15, d: 0.4 }); sfx('thud', t0 + 0.05, { g: 0.7, p: -0.4 });
  fadeIn(line, t0 + 0.3, { x: -20, y: 0 }); fadeIn(sub, t0 + 0.45, { x: -20, y: 0 });
  // 一摞小板：从硬件往上
  const stack = [['物理硬件', 'hw'], ['监控器', 'mon'], [nm('linux', 'Linux', 46), 'guest'], [nm('java', 'JVM', 46), 'mon']];
  stack.forEach(([n, k], i) => {
    const b = k === 'hw' ? machine(world, 126, 806, 420, { h: 84, labels: false }).el : board(world, { x: 126, y: 820 - i * 84, w: 420, h: 70, name: n, kind: k, sm: true });
    dropIn(b, t0 + 0.4 + i * 0.12, { y: -40 });
  });
  sfx('tick', t0 + 0.45, { g: 0.5, p: -0.5 });
  // 右：名单
  const C = (window.PROJECT && window.PROJECT.credits) || {}, label = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);
  const rows = [
    ['策划', C.planner || ''],
    ...[...(C.models || []), ...(C.services || [])].map((m) => [(m.roles || []).map(label).join(' · '), m.name]),
    ['开源视频 · ' + ((window.PROJECT && window.PROJECT.license) || 'GPL-3.0-or-later'), String(C.repository || '').replace(/^https:\/\//, '').replace(/\/$/, '')],
  ];
  const RX = 1000, RW = 820;
  let y = 92;
  rows.forEach(([k, v], i) => {
    const last = i === rows.length - 1;
    const rule = blk(world, '', RX, y, RW, last ? 6 : 3); rule.style.background = last ? 'var(--ac)' : 'var(--line)';
    const a = h('div', 'abs t-n muted', world, k); px(a, RX, y + 12, RW); css(a, { fontSize: '25px', lineHeight: '1.35', whiteSpace: 'normal' });
    const b = h('div', 'abs t-4', world, v); px(b, RX, 0); css(b, { fontSize: last ? '34px' : '36px' });
    if (last) { b.classList.add('mono', 'ac'); b.style.fontWeight = 700; }
    const ah = a.offsetHeight;
    b.style.top = (y + 14 + ah) + 'px';
    const tt = t0 + 0.2 + i * 0.12;
    wipeIn(rule, tt, 'l', 0.35); fadeIn(a, tt + 0.05, { x: -14, y: 0 }); fadeIn(b, tt + 0.12, { x: -14, y: 0 });
    sfx(last ? 'chime' : 'tick', tt, { g: last ? 0.6 : 0.6, p: 0.4 });
    y += 14 + ah + 48 + 16;
  });
  cam.track(s.start, { x: 960, y: VH / 2, z: 1 }, [[s.start + 0.5, { x: 976 }, s.end - s.start - 0.6, { ease: 'none', sfx: false }]]);
});
