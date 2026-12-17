// 场景 5：outro（121.50–128.00s，6.5 秒无旁白片尾）
// 深档案蓝底：左侧主题词 + 一句话总结 + 迷你文件柜走完 r1 → r2 → r3；右侧动态读取 project.json 的完整署名与开源信息。
scene('outro', ({ root, s }) => {
  root.classList.add('scene-dark');
  const world = h('div', 'world', root);
  const cam = makeCamera(world, 1920, VH);

  blk(world, 'bg-ink', -120, -120, 2160, 1260);
  const bgSvg = svg('svg', {
    width: 1920, height: VH, viewBox: `0 0 1920 ${VH}`,
    style: 'position:absolute;left:0;top:0;pointer-events:none;opacity:0.2;',
  }, world);
  for (let x = 120; x < 1920; x += 160) {
    svg('line', { x1: x, y1: 110, x2: x, y2: VH - 36, stroke: C.mid, 'stroke-width': 1.5 }, bgSvg);
  }
  for (let y = 160; y < VH - 30; y += 160) {
    svg('line', { x1: 64, y1: y, x2: 1856, y2: y, stroke: C.mid, 'stroke-width': 1.5 }, bgSvg);
  }

  const t0 = s.start + 0.24;
  const tR2 = s.start + 1.9, tR3 = s.start + 4.1, tHop = s.start + 5.4;

  // ── 左侧：主题词、一句话总结、迷你文件柜版本回顾 ──
  const big = txt(world, 'inter c-paper', 'SVN', 96, 114);
  css(big, { fontSize: '236px', fontWeight: '900', lineHeight: '0.96', letterSpacing: '-0.04em' });
  const accentBar = blk(world, 'bg-mark', 104, 366, 260, 10);
  const summary = txt(world, 'c-pale', '一座中心仓库<br>管住版本秩序与目录权限', 104, 404, 680);
  css(summary, { fontSize: '42px', fontWeight: '800', lineHeight: '1.32', whiteSpace: 'normal' });

  slam(big, t0, { from: 1.14, d: 0.34 });
  sfx('thud', t0, { g: 0.7, p: -0.35 });
  fromTo(accentBar, t0 + 0.12, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.32, ease: 'power3.out' });
  wipe(summary, t0 + 0.2, { dir: 'l', d: 0.38 });

  // 迷你中心仓库文件柜：r1 → r2 → r3 逐版推进，旁边的三行版本号同步点亮当前版
  const miniCab = makeArchive(world, 104, 534, { scale: 0.48, plain: true, sheets: 1 });
  fadeCab(miniCab, t0 + 0.25, s.end + 0.5, 0.3, 0.01);
  const revEl = txt(world, 'mono t-b', '', 476, 640, 360);
  fadeWindow(revEl, t0 + 0.28, s.end + 0.5, 0.25, 0.01);
  const REV = (cur) => SVN.revs.map((r, i) => `<div class="${i === cur ? 'c-pale' : 'c-tint'}">r${r.n} · ${r.label}</div>`).join('');
  steps(revEl, [[-1, REV(0)], [tR2, REV(1)], [tR3, REV(2)]]);
  sfx('pop', tR2, { g: 0.5, p: -0.3 });
  sfx('chime', tR3, { g: 0.55, p: -0.3 });
  sfx('blip', tHop, { g: 0.45, p: -0.3 });

  let lastCyc = -1;
  F((t) => {
    const idx = t >= tR3 ? 2 : t >= tR2 ? 1 : 0;
    if (idx !== lastCyc) {
      miniCab.setState(SVN.revs[idx].label, '', idx + 1);
      miniCab.setTabPos(idx);
      lastCyc = idx;
    }
    const tIn = idx === 0 ? t0 + 0.25 : idx === 1 ? tR2 : tR3;
    let dy = -30 * (1 - ease.out3(clamp((t - tIn) / 0.38)));
    if (t >= tHop && t <= tHop + 0.4) dy -= 16 * Math.sin(((t - tHop) / 0.4) * Math.PI);
    miniCab.setSheetOffset(dy);
  });

  // ── 右侧：完整制作与开源署名（唯一来源：window.PROJECT.credits 与 license）──
  const P = window.PROJECT || {};
  const CR = P.credits || {};
  const roleLabel = (x) => (x && typeof x === 'object' ? x[LANG] || x.zh : x);

  const rows = [
    ['策划', CR.planner || ''],
    ...[...(CR.models || []), ...(CR.services || [])].map((m) => [
      (m.roles || []).map(roleLabel).join(' · '),
      m.name || '',
    ]),
    [
      '开源视频 · ' + (P.license || 'GPL-3.0-or-later'),
      String(CR.repository || '').replace(/^https:\/\//, '').replace(/\/$/, ''),
    ],
  ];

  const topY = rows.length >= 6 ? 124 : 148;
  const stepY = rows.length >= 6 ? 126 : 144;

  rows.forEach(([role, name], i) => {
    const y = topY + i * stepY;
    const isLast = i === rows.length - 1;
    const rule = blk(world, isLast ? 'bg-mark' : 'bg-mid', 880, y, 956, isLast ? 6 : 3);
    const kEl = txt(world, 't-n c-tint', role, 880, y + 14, 956);
    const vEl = txt(world, CL(isLast ? 'mono c-pale' : 'c-paper'), name, 880, y + 54, 956);
    css(vEl, { fontSize: name.length > 32 ? '34px' : '40px', fontWeight: '800', lineHeight: '1.18' });

    const tt = t0 + 0.14 + i * 0.18;
    fromTo(rule, tt, { scaleX: 0 }, { scaleX: 1, transformOrigin: '0 50%', duration: 0.34, ease: 'power3.out' });
    wipe(kEl, tt + 0.05, { dir: 'l', d: 0.3 });
    wipe(vEl, tt + 0.12, { dir: 'l', d: 0.34 });
    sfx(isLast ? 'chime' : 'tick', tt, { g: isLast ? 0.52 : 0.42, p: 0.4 });
  });

  const hold = s.end - s.start - 0.2;
  const dx = Math.min(18, 1.8 * hold);
  cam.track(s.start, { x: 960 + dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 - dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);
});
