// 第 06 场（120.75–128.00 s）：无旁白片尾名单（F14 / credits.js 自动核对：署名、模型型号、服务、分工与 GPL 许可全部来自 project.json）
scene('outro', ({ root, s }) => {
  const world = h('div', 'world', root);
  const hold = s.end - s.start - 0.2;
  const dx = 12;
  const cam = makeCamera(world, 1920, VH);
  cam.track(s.start, { x: 960 - dx / 2, y: 484, z: 1 }, [
    [s.start + 0.1, { x: 960 + dx / 2 }, hold, { ease: 'none', sfx: false }],
  ]);

  const ov = overlay(world);
  const P = window.PROJECT || {};
  const CR = P.credits || {};
  const license = P.license || 'GPL-3.0-or-later';
  const repoShort = (CR.repository || 'https://github.com/Water-Run/ft').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const roleStr = (r) => (typeof r === 'string' ? r : (r && (r[LANG] || r.zh)) || '');

  // ── 左侧：片名回响 + 实物 DDR5 内存条缩影 + 开源声明卡 ──
  const hero = txt(world, 'inter gold', '128', 84, 120);
  hero.style.cssText += ';font-size:196px;font-weight:900;line-height:0.9;letter-spacing:-0.04em;';
  const t1 = txt(world, 'sans silk', '秒了解内存是怎么工作的', 84, 326);
  t1.style.cssText += ';font-size:44px;font-weight:800;';
  const t2 = txt(world, 'sans gold', '以及它为什么这么快', 84, 388);
  t2.style.cssText += ';font-size:48px;font-weight:900;';

  // 缩略 DDR5 内存条（实物比例，8 颗芯片持续流光脉动，避免片尾静止）
  const miniDimm = buildDimmSVG(ov, 84, 492, 0.38, { cutIdx: 2 });

  // 开源与许可卡片（y=654..892）
  const licCard = blk(world, 'box-gold', 84, 654, 632, 238);
  txt(world, 'mono gold', `开源视频 · ${license}`, 114, 682).style.cssText += ';font-size:28px;font-weight:900;';
  txt(world, 'sans silk wrap', '本片文案、实测代码与可编辑源码按 GPL 开源，欢迎自由复查与接续制作。', 114, 732).style.cssText += ';width:572px;font-size:26px;line-height:1.45;';
  txt(world, 'mono gold', repoShort, 114, 834).style.cssText += ';font-size:28px;font-weight:800;';

  // ── 右侧：如实署名面板（由 window.PROJECT.credits 动态填充）──
  const credCard = blk(world, 'box-bdr', 784, 126, 1052, 766);
  credCard.style.borderLeft = `6px solid ${C.gold}`;
  txt(world, 'mono gold', '制作信息与如实署名（CREDITS）', 822, 152).style.cssText += ';font-size:28px;font-weight:900;';
  svg('line', { x1: 822, y1: 202, x2: 1800, y2: 202, stroke: C.line, 'stroke-width': 2 }, ov);

  let cy = 224;
  // 1. 策划
  txt(world, 'mono muted', '策划', 822, cy + 4).style.cssText += ';font-size:26px;font-weight:700;';
  txt(world, 'sans silk', CR.planner || 'WaterRun', 956, cy).style.cssText += ';font-size:34px;font-weight:900;';
  cy += 72;

  // 2. 参与模型
  svg('line', { x1: 822, y1: cy - 12, x2: 1800, y2: cy - 12, stroke: C.line, 'stroke-width': 1.5 }, ov);
  txt(world, 'mono muted', '模型', 822, cy + 4).style.cssText += ';font-size:26px;font-weight:700;';
  const models = Array.isArray(CR.models) ? CR.models : [];
  models.forEach((m) => {
    txt(world, 'inter gold', m.name, 956, cy).style.cssText += ';font-size:32px;font-weight:900;';
    const rolesTxt = (m.roles || []).map(roleStr).join(' · ');
    const rEl = txt(world, 'sans silk wrap', rolesTxt, 956, cy + 46);
    rEl.style.cssText += ';width:844px;font-size:26px;line-height:1.45;';
    cy += 136;
  });

  // 3. 语音与检验服务
  svg('line', { x1: 822, y1: cy - 12, x2: 1800, y2: cy - 12, stroke: C.line, 'stroke-width': 1.5 }, ov);
  txt(world, 'mono muted', '服务', 822, cy + 4).style.cssText += ';font-size:26px;font-weight:700;';
  const services = Array.isArray(CR.services) ? CR.services : [];
  services.forEach((sv, idx) => {
    txt(world, 'inter gold', sv.name, 956, cy).style.cssText += ';font-size:28px;font-weight:800;';
    const rolesTxt = (sv.roles || []).map(roleStr).join('  /  ');
    const rEl = txt(world, 'sans silk wrap', rolesTxt, 956, cy + 40);
    rEl.style.cssText += ';width:844px;font-size:25px;line-height:1.4;';
    cy += idx === 0 && rolesTxt.length > 36 ? 132 : 98;
  });

  // 4. 底部核验与出处注记（严格限制宽度在 x=822..1800 内，杜绝右框溢出）
  svg('line', { x1: 822, y1: 726, x2: 1800, y2: 726, stroke: C.line, 'stroke-width': 1.5 }, ov);
  txt(world, 'mono muted', '出处：US 3,387,286 (1968) · JEDEC JESD79-4/5 · Drepper (2007)', 822, 748).style.fontSize = '24px';
  txt(world, 'mono muted', '实测：01_mem_layout.c · 02_latency_hierarchy.c · 03_ram_vs_ssd.c', 822, 790).style.fontSize = '24px';
  txt(world, 'mono silk', `全部源码见 ${repoShort}  ·  ${license}`, 822, 832).style.fontSize = '24px';

  // 随金线扫幕整体显现，左侧片名轻推入场（早于 z1 的 30% 检测点 123.17s 完成）
  show([hero, t1, t2], s.start + 0.12, { d: 0.42, y: 12 });
  sfx('blip', s.start + 0.65, { g: 0.45, p: 0.25 });

  // 缩略内存条 8 颗硅芯片 + 底部金手指平滑顺流，配合最后 5 秒倒计时保持鲜活无闪烁
  F((t) => {
    const dt = Math.max(0, t - s.start);
    const k = Math.floor(dt * 1.8) % 8;
    miniDimm.chips.forEach((ch, idx) => {
      if (idx === 2) return;
      ch.rect.setAttribute('stroke', idx === k ? C.gold : C.bdr);
      ch.rect.setAttribute('stroke-width', idx === k ? '3' : '2');
    });
    const pinIdx = (dt * 22) % 90;
    miniDimm.pins.forEach((p, idx) => {
      p.setAttribute('fill', Math.abs(idx - pinIdx) < 4 ? C.silk : C.gold);
    });
  });
});
