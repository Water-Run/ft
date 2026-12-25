// 02 样式和交互（第一幕）：1:1 复刻 DSHU 2026.12.25.0 真实源码与视觉表现：
//   Act 1: Windows 原生安装器（ink.h + brand.h）与独立卸载器（uninstaller-ui.h）
//   Act 2: 首次启动欢迎页（WelcomeNotice.tsx + ink-flow.ts + ink-motion.ts + onboarding.css）
//   Act 3: 双栏品牌独立更新中心（update-card.css + update-center.css + update-center.webp）
scene('install_update', ({ root, s, c0 }) => {
  const world = h('div', 'world', root);
  const cam = makeCamera(world);
  stageBg(world, 'def');

  // ════════════════════════════════════════════════════════════════════
  // Act 1（u1–u3）：1:1 Windows 安装器（780×484 × 1.4 = 1092×678）+ 独立卸载器（540×432 × 1.2 = 648×518）
  // ════════════════════════════════════════════════════════════════════
  const inst = h('div', 'inst-win', world);
  px(inst, 84, 126, 1092, 678);
  inst.dataset.name = 'DSHU 原生墨滴安装器';

  // 左栏 437×678（kPanel=312 × 1.4）：底层 Canvas 1:1 跑 ink.h + brand.h 金属拉丝渐变 + 墨滴攻击 + 72 点波形侵蚀 + 挣扎鲸鱼
  const iLeft = h('div', 'inst-left', inst);
  const iCanv = document.createElement('canvas');
  iCanv.width = 437;
  iCanv.height = 678;
  css(iCanv, { position: 'absolute', inset: '0', width: '437px', height: '678px', display: 'block' });
  iLeft.appendChild(iCanv);
  const iCtx = iCanv.getContext('2d');

  // 左栏文字严格按 brand.h DrawIdentity 比例坐标（×1.4）：y=268 / 311 / 386 / div=476 / label=510 / ver=542
  const iTxt = h('div', 'abs', iLeft);
  px(iTxt, 0, 0, 437, 678);
  iTxt.innerHTML =
    `<div class="it-h1" style="position:absolute;left:42px;top:266px;font:800 34px/1.26 Inter;color:#0f1115">DeepSeek Harness<br>Uncensored</div>` +
    `<div class="it-sl" style="position:absolute;left:42px;top:382px;font:500 22px Sans SC;color:#525863">更自由的探索未至之境</div>` +
    `<div class="it-dv" style="position:absolute;left:44px;right:44px;top:474px;height:1px;background:#c6c6c6"></div>` +
    `<div class="it-lb" style="position:absolute;left:42px;top:508px;font:500 22px Sans SC;color:#525863">安装版本</div>` +
    `<div class="it-vr" style="position:absolute;left:40px;top:542px;font:800 39px/1.15 Inter;color:#0f1115">2026.12.25.0</div>`;

  // 右栏 655×678（468 × 1.4）：完全复刻 brand.h DrawDetails + installer_12.jpg
  const iRight = h('div', 'inst-right', inst);
  iRight.innerHTML =
    `<div class="win-cap ir-cap" style="color:#0f1115"><span>−</span><span>×</span></div>` +
    `<div class="ir-head" style="font:800 39px/1.15 Sans SC;color:#0f1115">正在安装 DSHU</div>` +
    `<div class="ir-specs" style="display:grid;grid-template-columns:1fr auto;row-gap:16px;margin-top:34px;padding-bottom:24px;border-bottom:1px solid #dedede">` +
      `<span class="ir-k" style="font:500 22px Inter;color:#525863">DeepSeek Harness</span><b class="ir-v" style="font:700 23px Inter;color:#0f1115">0.3.0-rc.5</b>` +
      `<span class="ir-k" style="font:500 22px Inter;color:#525863">dsh-purge</span><b class="ir-v" style="font:700 23px Inter;color:#0f1115">1.8.24</b>` +
      `<span class="ir-k" style="font:500 22px Inter;color:#525863">Windows</span><b class="ir-v" style="font:700 23px Inter;color:#0f1115">x64</b>` +
    `</div>` +
    // 进行中视图（2% → 96%）：大百分比 + 细黑进度条 + 正在解压文件… XX%
    `<div class="ir-prog" style="margin-top:46px;display:flex;flex-direction:column">` +
      `<div class="ir-pct" style="font:800 68px/1.05 Inter;color:#0f1115;font-variant-numeric:tabular-nums">0%</div>` +
      `<div class="ir-trk" style="margin-top:26px;height:8px;border-radius:4px;background:#e2e5ec;overflow:hidden"><div class="ir-bar" style="height:100%;width:0%;border-radius:4px;background:#0f1115"></div></div>` +
      `<div class="ir-st" style="font:500 22px Sans SC;color:#4b5563;margin-top:16px">正在解压文件… 0%</div>` +
    `</div>` +
    // 完成态视图（100%，暗色 #151517，照 installer_12.jpg 第 12 帧）
    `<div class="ir-done" style="display:none;flex-direction:column;flex:1;margin-top:28px">` +
      `<div style="font:500 22px Mono;color:#b9bec8">C:\\…\\Programs\\DeepSeek Harness Uncensored</div>` +
      `<div style="margin-top:28px;display:inline-flex;align-items:center;gap:12px;font:500 23px Sans SC;color:#ffffff">` +
        `<span style="width:26px;height:26px;border-radius:5px;background:#ffffff;color:#151517;display:inline-grid;place-items:center">${icon('check', 'style="width:18px;height:18px;stroke-width:3"')}</span>` +
        `<span>立即启动</span>` +
      `</div>` +
      `<div style="margin-top:auto;display:flex;align-items:center;justify-content:space-between">` +
        `<span style="font:500 23px Sans SC;color:#7aaaff">GitHub 仓库</span>` +
        `<span style="padding:11px 48px;border-radius:10px;background:#f9fafb;color:#15110f;font:600 23px Sans SC">完成</span>` +
      `</div>` +
    `</div>`;

  rise3d(inst, c0 + 0.08, { rx: 14, ry: 5, z: 320, y: 24, d: 0.7 });

  const itH1 = iTxt.querySelector('.it-h1');
  const itSl = iTxt.querySelector('.it-sl');
  const itDv = iTxt.querySelector('.it-dv');
  const itLb = iTxt.querySelector('.it-lb');
  const itVr = iTxt.querySelector('.it-vr');
  const irCap = iRight.querySelector('.ir-cap');
  const irHead = iRight.querySelector('.ir-head');
  const irSpecs = iRight.querySelector('.ir-specs');
  const irKs = [...iRight.querySelectorAll('.ir-k')];
  const irVs = [...iRight.querySelectorAll('.ir-v')];
  const irProg = iRight.querySelector('.ir-prog');
  const irDone = iRight.querySelector('.ir-done');
  const irPct = iRight.querySelector('.ir-pct');
  const irTrk = iRight.querySelector('.ir-trk');
  const irBar = iRight.querySelector('.ir-bar');
  const irSt = iRight.querySelector('.ir-st');

  const tInstStart = T('u1') + 0.35;
  const tInstFinish = Tend('u2') - 0.45;
  const tInstDur = Math.max(2.5, tInstFinish - tInstStart);
  sfx('chime', tInstFinish, { g: 0.55, p: -0.25 });

  F((t) => {
    const rawElapsed = Math.max(0, t - tInstStart);
    const pRaw = clamp(rawElapsed / tInstDur);
    // 进度曲线从 0% → 96%，到 tInstFinish 触发 succeeded=true 完成转暗（600ms 过渡，完全对齐 ink.h）
    const succeeded = t >= tInstFinish;
    const finishMs = succeeded ? Math.max(0, (t - tInstFinish) * 1000) : 0;
    const pct = succeeded ? 100 : Math.min(96, Math.round(ease.io3(pRaw) * 96));
    // 映射真实安装时长到 720ms reveal + 5.8s 动态攻击
    const simElapsedMs = rawElapsed * 1250;
    const scene = window.DSHU_INK.installerInkAt(pct, simElapsedMs, succeeded, finishMs, 20261225);
    window.DSHU_INK.drawInstallerLeftCanvas(iCtx, 437, 678, scene);

    const darkLeft = scene.shade > 0.56;
    const fgLeft = darkLeft ? '#ffffff' : '#0f1115';
    const subLeft = darkLeft ? '#b9bec8' : (scene.shade > 0.1 ? '#202020' : '#525863');
    itH1.style.color = fgLeft;
    itVr.style.color = fgLeft;
    itSl.style.color = subLeft;
    itLb.style.color = subLeft;
    itDv.style.background = darkLeft ? '#484848' : '#c6c6c6';

    // 右栏同步按 shade 变暗；完成后切入 #151517 深色完成页（精确对照 installer_12.jpg）
    const showDone = succeeded && finishMs >= 260;
    if (showDone) {
      iRight.style.background = '#151517';
      irHead.textContent = 'DSHU 已安装完成';
      irHead.style.color = '#ffffff';
      irCap.style.color = '#ffffff';
      irSpecs.style.borderBottomColor = '#393939';
      irKs.forEach((k) => { k.style.color = '#b9bec8'; });
      irVs.forEach((v) => { v.style.color = '#ffffff'; });
      irProg.style.display = 'none';
      irDone.style.display = 'flex';
    } else {
      iRight.style.background = window.DSHU_INK.instGrey(255, scene.shade);
      const rDark = scene.shade > 0.56;
      const rFg = rDark ? '#ffffff' : '#0f1115';
      const rSub = rDark ? '#b9bec8' : (scene.shade > 0.1 ? '#202020' : '#525863');
      irHead.textContent = '正在安装 DSHU';
      irHead.style.color = rFg;
      irCap.style.color = rFg;
      irSpecs.style.borderBottomColor = rDark ? '#393939' : '#d6d9e0';
      irKs.forEach((k) => { k.style.color = rSub; });
      irVs.forEach((v) => { v.style.color = rFg; });
      irPct.style.color = rFg;
      irSt.style.color = rSub;
      irTrk.style.background = rDark ? '#61666b' : 'rgba(15,17,21,0.14)';
      irBar.style.background = rFg;
      irPct.textContent = pct + '%';
      irBar.style.width = pct + '%';
      irSt.textContent = `正在解压文件… ${pct}%`;
      irProg.style.display = 'flex';
      irDone.style.display = 'none';
    }
  });

  // 1:1 独立卸载器（uninstaller-ui.h：540×432 × 1.2 = 648×518，顶部 24° 拉丝暗金，底部纯白）
  const uninst = h('div', 'uninst-win', world);
  px(uninst, 1208, 206, 648, 518);
  uninst.dataset.name = 'DSHU 独立卸载器';
  uninst.innerHTML =
    `<div class="uninst-head">` +
      `<div class="win-cap" style="color:#ffffff"><span>−</span><span>×</span></div>` +
      `<div style="display:flex;align-items:center;gap:14px">${whale(48, '#ffffff')}<span style="font:600 22px Inter;letter-spacing:5px;color:#ffffff">DSHU</span></div>` +
      `<div style="font:800 32px/1.22 Inter;margin-top:16px;color:#ffffff">DeepSeek Harness<br>Uncensored</div>` +
      `<div style="margin-top:20px;display:flex;align-items:baseline;gap:14px">` +
        `<span style="font:500 22px Sans SC;color:#c2c7ce">安装版本</span>` +
        `<b style="font:700 24px Inter;color:#ffffff">2026.12.25.0</b>` +
      `</div>` +
    `</div>` +
    `<div class="uninst-body">` +
      `<div class="un-prog" style="display:flex;flex-direction:column;flex:1">` +
        `<div style="font:700 26px Sans SC;color:#0f1115">正在卸载</div>` +
        `<div style="margin-top:42px;height:7px;border-radius:4px;background:#e9ecf2;overflow:hidden"><div class="un-bar" style="height:100%;width:18%;border-radius:4px;background:#0f1115"></div></div>` +
        `<div class="un-st" style="font:500 22px Sans SC;color:#525863;margin-top:16px">正在移除文件… 18%</div>` +
      `</div>` +
      `<div class="un-done" style="display:none;flex-direction:column;flex:1">` +
        `<div style="font:800 28px Sans SC;color:#0f1115">卸载完成</div>` +
        `<div style="font:500 22px/1.5 Sans SC;color:#525863;margin-top:14px">DeepSeek Harness Uncensored 已从这台电脑中移除。</div>` +
        `<div style="margin-top:auto;display:flex;align-items:center;justify-content:space-between">` +
          `<span style="font:500 22px Sans SC;color:#4176e6">GitHub 仓库</span>` +
          `<span style="padding:10px 40px;border-radius:10px;background:#0f1115;color:#ffffff;font:600 22px Sans SC;box-shadow:0 0 0 2px #fff, 0 0 0 4px #4176e6">关闭</span>` +
        `</div>` +
      `</div>` +
    `</div>`;
  rise3d(uninst, T('u3') - 0.35, { rx: 14, ry: -10, z: 320, y: 24, d: 0.62 });
  sfx('pop', T('u3'), { g: 0.65, p: 0.35 });

  const unProg = uninst.querySelector('.un-prog');
  const unDone = uninst.querySelector('.un-done');
  const unBar = uninst.querySelector('.un-bar');
  const unSt = uninst.querySelector('.un-st');
  const tUn0 = T('u3') - 0.1;
  const tUnDone = Tend('u3') - 0.15;
  F((t) => {
    const p = clamp((t - tUn0) / Math.max(0.6, tUnDone - tUn0));
    if (p >= 1) {
      unProg.style.display = 'none';
      unDone.style.display = 'flex';
    } else {
      const pct = Math.round(lerp(18, 95, ease.out3(p)));
      unBar.style.width = pct + '%';
      unSt.textContent = `正在移除文件… ${pct}%`;
      unProg.style.display = 'flex';
      unDone.style.display = 'none';
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // Act 2（u4–u5）：1:1 复刻首次启动欢迎页（WelcomeNotice.tsx + ink-flow.ts + ink-motion.ts + onboarding.css）
  // ════════════════════════════════════════════════════════════════════
  const tWel = T('u4') - 0.36;
  sink3d(inst, tWel, { d: 0.3 });
  sink3d(uninst, tWel, { d: 0.3 });

  const wel = h('div', 'wel-win', world);
  px(wel, 150, 62, 1620, 848);
  wel.dataset.name = 'DSHU 首次启动欢迎页';

  // 真实极简桌面顶栏（照 startup_12.jpg：左侧边栏图标 + 应用 编辑，右侧留白）
  const wChrome = h('div', 'wel-chrome', wel);
  wChrome.innerHTML =
    `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></svg>` +
    `<span>应用</span><span>编辑</span>`;

  const wStage = h('div', 'wel-stage', wel);
  const wDay = h('div', 'wel-day', wStage);

  // 精确 1620×802 Canvas（全舞台，运行 1:1 移植的 playInk / inkGeometry / whalePath）
  const wCanv = document.createElement('canvas');
  wCanv.width = 1620;
  wCanv.height = 802;
  css(wCanv, { position: 'absolute', inset: '0', width: '1620px', height: '802px', display: 'block', transformOrigin: '50% 274px', zIndex: 2 });
  wStage.appendChild(wCanv);
  const wCtx = wCanv.getContext('2d');

  // 落定后的原生暗色 Emblem（impact 弹跳）
  const wEmb = h('div', 'abs', wStage);
  px(wEmb, 810 - 112, 274 - 112, 224, 224);
  css(wEmb, { borderRadius: '52px', boxShadow: '0 18px 44px rgba(0,0,0,.38)', zIndex: 3, visibility: 'hidden' });
  wEmb.innerHTML =
    `<svg width="224" height="224" viewBox="31 31 962 962" style="display:block">` +
      `<defs><linearGradient id="welTileGrad" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#1c202b"/><stop offset="1" stop-color="#080a0f"/></linearGradient></defs>` +
      `<rect x="32" y="32" width="960" height="960" rx="224" fill="url(#welTileGrad)" stroke="#303644" stroke-width="2"/>` +
      `<path d="${window.WHALE_PATH}" transform="translate(157 261) scale(32.5)" fill="#fff"/>` +
    `</svg>`;

  // 1:1 复刻 WelcomeNotice.tsx 矢量拉丝金属 Wordmark（D S H + 动态显影 U）
  const wMarkWrap = h('div', 'abs', wStage);
  px(wMarkWrap, 810 - 162, 424, 324, 84);
  css(wMarkWrap, { zIndex: 3 });
  const U_PATH = 'M253 3h14v42c0 16 7 23 21 23s21-7 21-23V3h14v43c0 23-12 35-35 35s-35-12-35-35Z';
  wMarkWrap.innerHTML =
    `<svg class="w-mark" width="324" height="84" viewBox="0 0 326 84" style="display:block;overflow:visible">` +
      `<defs>` +
        `<linearGradient id="welBrushDark" x1="0" y1="0" x2=".13" y2="1">` +
          `<stop stop-color="#15171a"/><stop offset=".44" stop-color="#3c3e42"/><stop offset=".62" stop-color="#121315"/><stop offset="1" stop-color="#050506"/>` +
        `</linearGradient>` +
        `<linearGradient id="welBrushLight" x1="0" y1="0" x2=".13" y2="1">` +
          `<stop stop-color="#f9fafb"/><stop offset=".44" stop-color="#c7ccd2"/><stop offset=".62" stop-color="#ffffff"/><stop offset="1" stop-color="#abb1b8"/>` +
        `</linearGradient>` +
      `</defs>` +
      `<g class="w-mark-g" fill="url(#welBrushDark)" fill-rule="evenodd">` +
        `<path d="M3 3h30C58 3 74 18 74 41.5S58 80 33 80H3Zm14 12.5v52h15.5C50 67.5 60 58 60 41.5S50 15.5 32.5 15.5Z"/>` +
        `<path d="M148 12.5 140 23c-7-6-14-9-23-9-9.5 0-15 3.5-15 9.5 0 6.4 6.8 8.7 19.2 11.4C140 39 150 44.2 150 58c0 14.8-12.1 23.4-30.6 23.4C106 81.4 94.4 77 85 68l8.5-10.2c8.1 7.5 16.3 11.2 26.8 11.2 10.1 0 15.7-3.9 15.7-10.2 0-6.2-5.7-8.5-18.8-11.5C99 43.1 88 38.7 88 24.2 88 10.4 99.4 1.6 117 1.6c12.5 0 22.6 3.7 31 10.9Z"/>` +
        `<path d="M165 3h14v31h42V3h14v77h-14V47h-42v33h-14Z"/>` +
        `<path class="w-u-echo" d="${U_PATH}" opacity="0"/>` +
        `<path class="w-u-let" d="${U_PATH}" style="clip-path:inset(100% 0 0)"/>` +
      `</g>` +
    `</svg>`;

  const wMotto = h('div', 'abs', wStage, '更自由的探索未至之境');
  px(wMotto, 0, 540, 1620);
  css(wMotto, { font: '500 25px/1.6 Sans SC', color: '#c6c9cd', letterSpacing: '.21em', paddingLeft: '.21em', textAlign: 'center', zIndex: 3, opacity: 0 });

  const wBtn = h('div', 'abs', wStage);
  px(wBtn, 0, 626, 1620);
  css(wBtn, { display: 'flex', justifyContent: 'center', zIndex: 3, opacity: 0 });
  wBtn.innerHTML = `<span class="wel-enter">开始</span>`;

  rise3d(wel, tWel + 0.3, { rx: 12, z: 320, y: 24, d: 0.55 });
  sfx('riser', T('u5') - 0.3, { g: 0.45 });

  const wMark = wMarkWrap.querySelector('.w-mark');
  const wMarkG = wMarkWrap.querySelector('.w-mark-g');
  const wUEcho = wMarkWrap.querySelector('.w-u-echo');
  const wULet = wMarkWrap.querySelector('.w-u-let');

  const tW0 = T('u4') + 0.15;
  const tWImpact = Tend('u5') - 1.15; // 留出 1.15s 完整展示 impact 弹跳 + 标语浮现 + 开始按钮
  sfx('thud', tWImpact, { g: 0.85 });

  F((t) => {
    const dur = Math.max(2.0, tWImpact - tW0);
    const simT = clamp((t - tW0) / dur) * 9.04;
    const after = Math.max(0, t - tWImpact);
    if (t < tWImpact) {
      wCanv.style.visibility = 'visible';
      wEmb.style.visibility = 'hidden';
      const st = window.DSHU_INK.drawWelcomeCanvas(wCtx, 1620, 802, 810, 274, 224, simT);
      wDay.style.opacity = (1 - st.shade).toFixed(4);
      const front = 116 * st.takeover - 15;
      const mask = `radial-gradient(ellipse farthest-corner at 50% 274px, transparent ${front.toFixed(2)}%, #000 ${(front + 15).toFixed(2)}%)`;
      wDay.style.webkitMaskImage = mask;
      wDay.style.maskImage = mask;
      const load = 1 - 0.11 * st.anticipation + 0.235 * st.takeover;
      wCanv.style.transform = `scale(${load.toFixed(4)})`;
      wMark.style.transform = `translateX(${((1 - st.letter) * 12.8).toFixed(3)}%)`;
      wMarkG.setAttribute('fill', st.takeover < 0.19 ? 'url(#welBrushDark)' : 'url(#welBrushLight)');
      wUEcho.setAttribute('opacity', (0.24 * st.letter).toFixed(4));
      wULet.style.clipPath = `inset(${((1 - st.letter) * 100).toFixed(2)}% 0 0)`;
      wMotto.style.opacity = '0';
      wBtn.style.opacity = '0';
    } else {
      // 落定态（impact + stamp + reveal + enterAfterMark，精确按 WelcomeNotice.module.css 关键帧）
      wCanv.style.visibility = 'hidden';
      wEmb.style.visibility = 'visible';
      wDay.style.opacity = '0';
      const impP = clamp(after / 0.63);
      const embScale = impP < 0.55
        ? lerp(1.235, 0.973, ease.out3(impP / 0.55))
        : lerp(0.973, 1.0, ease.out3((impP - 0.55) / 0.45));
      wEmb.style.transform = `scale(${embScale.toFixed(4)})`;

      const stP = clamp(after / 0.55);
      let mkScale = 1;
      if (stP < 0.18) mkScale = lerp(1, 1.14, ease.out3(stP / 0.18));
      else if (stP < 0.65) mkScale = lerp(1.14, 0.993, ease.out3((stP - 0.18) / 0.47));
      else mkScale = lerp(0.993, 1, ease.out3((stP - 0.65) / 0.35));
      wMark.style.transform = `scale(${mkScale.toFixed(4)})`;
      wMarkG.setAttribute('fill', 'url(#welBrushLight)');
      wUEcho.setAttribute('opacity', '0.24');
      wULet.style.clipPath = 'inset(0% 0 0)';

      const motP = ease.out3(clamp((after - 0.22) / 0.65));
      wMotto.style.opacity = motP.toFixed(4);
      wMotto.style.transform = `translateY(${lerp(8, 0, motP).toFixed(1)}px)`;

      const btnP = ease.out3(clamp((after - 0.52) / 0.42));
      wBtn.style.opacity = btnP.toFixed(4);
      wBtn.style.transform = `translateY(${lerp(8, 0, btnP).toFixed(1)}px)`;
    }
  });

  // ════════════════════════════════════════════════════════════════════
  // Act 3（u6–u7）：1:1 复刻双栏品牌独立更新中心（update-card.css + update-center.css + update-center.webp）
  // ════════════════════════════════════════════════════════════════════
  const tUpd = T('u6') - 0.42;
  sink3d(wel, tUpd, { d: 0.36 });

  const upd = h('div', 'upd-win', world);
  px(upd, 170, 72, 1580, 826);
  upd.dataset.name = 'DSHU 双栏独立更新中心';

  const uLeft = h('div', 'upd-left', upd);
  uLeft.innerHTML =
    `<div style="display:flex;align-items:center;gap:16px">${whale(48, '#ffffff')}<span style="font:600 22px Inter;letter-spacing:4px">DSHU</span></div>` +
    `<div style="font:600 44px/1.12 Inter;letter-spacing:-0.03em;margin-top:34px">DeepSeek Harness<br>Uncensored</div>` +
    `<div style="font:600 108px/1.05 Sans SC;letter-spacing:.1em;margin-top:26px">更新</div>` +
    `<div style="margin-top:auto;width:100%">` +
      `<div style="font:500 22px Sans SC;color:rgba(255,255,255,.68)">版本变化</div>` +
      `<div style="font:600 30px/1.3 Inter;margin-top:4px;font-variant-numeric:tabular-nums"><span style="color:rgba(255,255,255,.60)">2026.12.19.0</span><span style="color:rgba(255,255,255,.52);margin:0 8px">→</span><span>2026.12.25.0</span></div>` +
      `<div style="display:flex;justify-content:space-between;margin-top:20px;font:500 22px Sans SC;color:rgba(255,255,255,.76)"><span style="color:rgba(255,255,255,.68)">发布时间</span><span>2026年12月25日</span></div>` +
      `<div style="display:flex;justify-content:space-between;margin-top:10px;font:500 22px Inter,Sans SC;color:rgba(255,255,255,.76);padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,.18)"><span style="color:rgba(255,255,255,.68)">安装包大小</span><span>454.1 MiB</span></div>` +
      `<div style="margin-top:16px;display:flex;align-items:center;gap:10px;font:500 22px Sans SC;color:rgba(255,255,255,.84)"><span style="width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.84);display:inline-block"></span><span>正在下载更新</span></div>` +
    `</div>`;

  const uRight = h('div', 'upd-right', upd);
  uRight.innerHTML =
    `<div class="upd-close">${icon('x', 'style="width:22px;height:22px"')}</div>` +
    `<div style="font:600 22px Inter;letter-spacing:.14em;color:#525863">DSHU</div>` +
    `<div style="font:600 42px/1.15 Inter;letter-spacing:-.02em;margin-top:4px;font-variant-numeric:tabular-nums">2026.12.25.0</div>` +
    `<div style="font:500 22px Sans SC;color:#525863;margin-top:8px">发布时间 · 2026年12月25日 &nbsp;&nbsp;&nbsp; 安装包大小 · 454.1 MiB</div>` +
    `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:22px;padding-top:18px;border-top:1px solid var(--line)">` +
      `<span style="font:600 25px Sans SC">更新内容</span><span style="color:#2563EB;font:600 23px Sans SC">发行说明</span>` +
    `</div>` +
    `<ul style="margin:10px 0 0 24px;padding:0;font:500 23px/1.54 Sans SC;color:#2b313c">` +
      `<li>内核升级至 DeepSeek Harness <code style="font:500 22px Mono;background:#eff1f4;padding:1px 7px;border-radius:6px">0.3.0-rc.5</code>，dsh-purge Community 同步至 <code style="font:500 22px Mono;background:#eff1f4;padding:1px 7px;border-radius:6px">1.8.24</code>。</li>` +
      `<li style="margin-top:5px">网安模式新增 PayloadsAllTheThings 全量 144 篇文档与 24 个主题的离线防御摘编。</li>` +
      `<li style="margin-top:5px">桌面更新改用双栏品牌独立窗口，支持暂停、取消、切换线路和断流续传（#66）。</li>` +
      `<li style="margin-top:5px">内置工具和文档增加可选的更积极使用的选项；网安、逆向和写作模式可拖动排序。</li>` +
      `<li style="margin-top:5px">新增「设置 → 远程」面板（#70）与模型来源检测提示（#67）。</li>` +
    `</ul>` +
    `<div style="margin-top:auto;background:#ffffff;border:1px solid var(--line);border-radius:16px;padding:18px 22px">` +
      `<div style="height:10px;border-radius:5px;background:#e4e7ec;overflow:hidden"><div class="upd-bar" style="height:100%;width:32%;border-radius:5px;background:#2563EB"></div></div>` +
      `<div style="display:flex;justify-content:space-between;margin-top:14px;font:600 22px Inter,Sans SC;color:#525863"><span class="upd-mb">已下载 · 281.5 MiB</span><strong class="upd-pct" style="color:#1f2329;font-variant-numeric:tabular-nums">62%</strong></div>` +
      `<div style="display:flex;justify-content:space-between;margin-top:6px;font:500 22px Inter,Sans SC;color:#525863"><span>实时速度 · 14.1 MiB/s</span><span>预计剩余 · 00:00:13</span></div>` +
    `</div>` +
    `<div style="display:flex;justify-content:flex-end;gap:12px;margin-top:18px">` +
      `<span class="btn soft">取消下载</span><span class="btn soft">重新下载</span><span class="btn dark">暂停</span>` +
    `</div>`;

  rise3d(upd, tUpd + 0.42, { rx: 14, ry: -6, z: 340, y: 26, d: 0.65 });
  sfx('whoosh', tUpd + 0.42, { g: 0.55 });
  sfx('chime', T('u7') + 0.1, { g: 0.6 });

  const updBar = uRight.querySelector('.upd-bar');
  const updPct = uRight.querySelector('.upd-pct');
  const updMb = uRight.querySelector('.upd-mb');
  F((t) => {
    const p = clamp((t - (tUpd + 0.6)) / Math.max(1.2, s.end - tUpd - 0.9));
    const pct = Math.round(lerp(32, 91, ease.out3(p)));
    const mb = (454.1 * pct / 100).toFixed(1);
    updBar.style.width = pct + '%';
    updPct.textContent = pct + '%';
    updMb.textContent = `已下载 · ${mb} MiB`;
  });

  cam.track(s.start, { x: 960, y: 540, z: 1 }, [
    drift(c0 + 0.2, tWel - 0.1, 1),
    [tWel, { x: 960 }, 0.4, { sfx: false }],
    drift(tWel + 0.5, tUpd - 0.1, -1),
    [tUpd, { x: 960 }, 0.4, { sfx: false }],
    drift(tUpd + 0.5, s.end, 1),
  ]);
});
