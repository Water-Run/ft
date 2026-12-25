// 收尾：全部打包进 2026.12.25.0 正式版（GitHub Release 五平台安装包）→ 标志与标语回到中央。
scene('outro', ({ root, s }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'def');

  // ── Act 1（f1–f2）：2026.12.25.0 Release 发布卡 ──
  const relCard = h('div', 'card3d', world);
  px(relCard, 170, 128, 1580, 684);
  relCard.dataset.name = 'DSHU 2026.12.25.0 Release 卡';
  css(relCard, { padding: '40px 48px', display: 'flex', flexDirection: 'column', gap: '28px' });
  relCard.innerHTML =
    `<div style="display:flex;align-items:center;gap:18px;font-size:36px">` +
      `${LOGO.github(54)}<span class="av"></span>` +
      `<span style="color:#525863">Water-Run /</span><b>deepseek-harness-uncensored</b>` +
      `<span class="chip" style="margin-left:auto;background:#2563EB;color:#fff;font:800 28px Inter;padding:10px 24px">v2026.12.25.0 · Latest</span>` +
    `</div>` +
    `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:22px;margin-top:8px">` +
      `<div class="ptile" style="background:#f7f8fb;border:2px solid var(--line);border-radius:18px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:12px">` +
        `<div style="color:#2563EB">${LOGO.windows(56, '#2563EB')}</div>` +
        `<div style="font:800 28px Inter">Windows</div>` +
        `<div class="mono" style="font-size:22px;color:#525863">x64 · .exe</div>` +
      `</div>` +
      `<div class="ptile" style="background:#f7f8fb;border:2px solid var(--line);border-radius:18px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:12px">` +
        `<div style="color:#1f2329">${LOGO.apple(58, '#1f2329')}</div>` +
        `<div style="font:800 28px Inter">macOS</div>` +
        `<div class="mono" style="font-size:22px;color:#525863">ARM64 · .dmg</div>` +
      `</div>` +
      `<div class="ptile" style="background:#f7f8fb;border:2px solid var(--line);border-radius:18px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:12px">` +
        `<div style="color:#15803D">${LOGO.linux(58, '#15803D')}</div>` +
        `<div style="font:800 28px Inter">Linux x64</div>` +
        `<div class="mono" style="font-size:22px;color:#525863">.deb · .rpm</div>` +
      `</div>` +
      `<div class="ptile" style="background:#f7f8fb;border:2px solid var(--line);border-radius:18px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:12px">` +
        `<div style="color:#A16207">${LOGO.linux(58, '#A16207')}</div>` +
        `<div style="font:800 28px Inter">Linux ARM64</div>` +
        `<div class="mono" style="font-size:22px;color:#525863">.deb</div>` +
      `</div>` +
    `</div>` +
    `<div style="margin-top:auto;display:flex;gap:14px;flex-wrap:wrap;padding-top:18px;border-top:1px solid var(--line)">` +
      `<span class="chip" style="font-weight:700">DSH 0.3.0-rc.5</span>` +
      `<span class="chip" style="font-weight:700">dsh-purge 1.8.24</span>` +
      `<span class="chip" style="font-weight:700">REA 7.2.0 + Kuna 1.1000</span>` +
      `<span class="chip" style="font-weight:700">Seep 345 + Payloads 144</span>` +
      `<span class="chip" style="margin-left:auto;background:#e8efff;color:#1d4ed8;font-weight:700">GPL-3.0-or-later</span>` +
    `</div>`;
  rasterImg(relCard.querySelector('.av'), 'design/assets/water-run-avatar.jpg', 52, { borderRadius: '50%', boxShadow: '0 0 0 1px rgba(31,35,41,.16)' });

  rise3d(relCard, s.start + 0.08, { rx: 16, ry: -6, z: 380, y: 30, d: 0.78 });
  sfx('whoosh', s.start + 0.08, { g: 0.55 });

  const ptiles = [...relCard.querySelectorAll('.ptile')];
  ptiles.forEach((pt, i) => {
    fadeIn(pt, s.start + 0.75 + i * 0.42, { y: 18, d: 0.45 });
    const tt = T('f2') - 0.25 + i * 0.22;
    fromTo(pt, tt, { y: 0, borderColor: '#e4e7ec', background: '#f7f8fb' }, { y: -6, borderColor: '#2563EB', background: '#eff6ff', duration: 0.38, ease: 'power2.out', immediateRender: false });
    sfx('pop', tt, { g: 0.48, p: lerp(-0.35, 0.35, i / 3) });
  });

  // ── Act 2（f3–fT）：标志与标语回到中央 ──
  const tEnd = T('f3') - 0.48;
  sink3d(relCard, tEnd, { d: 0.36 });

  const logo = h('div', 'abs', world);
  px(logo, 960 - 165, 178, 330, 330);
  logo.dataset.name = 'DSHU 标志';
  shadowPlate(logo, 330, true, '0 40px 90px rgba(0,0,0,.60), 0 0 130px rgba(37,99,235,.28)');
  logoDark(330, logo);
  rise3d(logo, tEnd + 0.4, { rx: 0, ry: -26, z: 460, y: 0, d: 0.85 });

  const ttl = h('div', 'title', world, '<div class="n" style="color:var(--ink);font-size:66px">DeepSeek Harness <span class="u" style="font-size:52px">UNCENSORED</span></div>');
  ttl.style.top = '564px';
  fadeIn(ttl, T('f3') - 0.1, { y: 16, d: 0.55 });

  const sl = h('div', 'title', world, '<div style="color:#2b313c;font-size:40px;letter-spacing:10px;font-weight:600">更自由的探索未至之境</div>');
  sl.style.top = '672px';
  wipe(sl, T('f3', '更') - 0.1, { dir: 'l', d: 1.1 });
  sfx('chime', T('f3', '更') + 0.15, { g: 0.55 });

  fromTo(logo, T('fT'), { rotationY: 0, transformPerspective: P3 }, { rotationY: 7, duration: Math.max(0.8, s.end - T('fT')), ease: 'sine.inOut', immediateRender: false });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(s.start + 0.2, tEnd - 0.1, 1),
    [tEnd, { x: 960 }, 0.4, { sfx: false }],
    drift(tEnd + 0.5, s.end, 1),
  ]);
});
