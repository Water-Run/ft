// 开场：现代的智能体铺满桌面 → 挑出查得到系统要求的几家 → 换到 2008 的命令行里，Codex 打不开 → 三代老系统 → 手机拍屏
const AGENTS = [['claude-code', 'Claude Code'], ['opencode', 'OpenCode'], ['gemini-cli', 'Gemini CLI'], ['mimo-code', 'MiMo Code'], ['qwen-code', 'Qwen Code'], ['zed', 'Zed'], ['cursor', 'Cursor'], ['aider', 'Aider'], ['goose', 'goose'],
  ['codex', 'Codex'], ['copilot-cli', 'Copilot CLI'], ['kimi', 'Kimi CLI'], ['codewhale', 'Codewhale'], ['crush', 'Crush'], ['cline', 'Cline'], ['roo', 'Roo Code'], ['kilo', 'Kilo Code'], ['warp', 'Warp'],
  ['openhands', 'OpenHands'], ['continue', 'Continue'], ['trae', 'Trae Agent'], ['kiro', 'Kiro'], ['plandex', 'Plandex'], ['letta', 'Letta Code'], ['droid', 'Droid'], ['auggie', 'Auggie'], ['dsh', 'DeepSeek<br>Harness']];
scene('open', ({ root: stage, s }) => {
  const root = h('div', 'world', stage); makeCamera(root);   // 桌面不动，镜头停在原位
  const o3 = T('o3'), o3b = T('o3b'), o4 = T('o4'), o5 = T('o5'), o6 = T('o6');
  // 图标墙：九列三行，按桌面图标的次序一个个冒出来
  const at = {}, r = seeded(1222), order = AGENTS.map((_, i) => i).sort((a, b) => (a % 9) * 3 + r() * 5 - (b % 9) * 3 - r() * 5);
  AGENTS.forEach(([id, name], i) => { const x = 84 + (i % 9) * 198, y = 60 + Math.floor(i / 9) * 296, e = deskIcon(root, x - 10, y, `img/agents/${id}.png`, name, 112); at[id] = { e, x: x - 10, y }; });
  order.forEach((i, k) => { const t = 0.12 + k * 0.118; popIn(at[AGENTS[i][0]].e, t); if (k % 2 === 0) sfx('pop', t, { g: 0.28, p: (i % 9) / 4.5 - 1 }); });
  // 点到名的变大、变亮，其余的压暗；说完这一轮，整面墙再亮回来
  const lit = {}, wall = [T('o2') - 0.05, o3 - 0.95];
  const pick = (id, t) => { classAt(at[id].e, 'on', t, o3b - 0.1); const pic = at[id].e.querySelector('.pic'); pic.style.transformOrigin = '50% 100%'; tl.fromTo(pic, { scale: 1 }, { scale: 1.32, duration: 0.25, ease: 'power3.out', immediateRender: false }, t); tl.to(pic, { scale: 1, duration: 0.3, ease: 'power2.inOut' }, wall[1]); lit[id] = t; sfx('tick', t, { g: 0.7 }); };
  pick('claude-code', T('o2')); pick('codex', T('o2', 'Codex')); pick('opencode', T('o2', 'Open')); pick('mimo-code', T('o2b', 'M')); pick('codewhale', T('o2b', '、') + 0.1);
  AGENTS.forEach(([id]) => { const pic = at[id].e.querySelector('.pic'); F((t) => { const d = clamp((t - wall[0]) / 0.3) * (1 - clamp((t - wall[1]) / 0.3)), up = lit[id] != null ? clamp((t - lit[id]) / 0.25) : 0; pic.style.opacity = (1 - 0.68 * d * (1 - up)).toFixed(3); }); });
  // 有官方要求可查的四家留在台上
  const four = [['claude-code', 'Windows 10 1809+'], ['codex', 'Windows 10 1809+'], ['opencode', '随 Bun：1809+'], ['mimo-code', '随 Bun：1809+']];
  AGENTS.forEach(([id], i) => { if (!four.some((f) => f[0] === id)) tl.to(at[id].e, { autoAlpha: 0, scale: 0.8, duration: 0.3, ease: 'power2.in' }, o3b - 0.35 + (i % 9) * 0.03); });
  four.forEach(([id, need], i) => {
    const { e, x, y } = at[id], nx = 192 + i * 420;
    tl.fromTo(e, { x: 0, y: 0, scale: 1 }, { x: nx + 40 - x, y: 330 - y, scale: 1.6, duration: 0.7, ease: 'power3.inOut', immediateRender: false }, o3b - 0.1 + i * 0.05);
    const n = put(root, 'need', nx - 20, 560, need); popIn(n, o3b + 0.6 + i * 0.42, { y: 18, s: 1 }); fadeOut(n, o4 - 0.05); tl.to(e, { autoAlpha: 0, duration: 0.25 }, o4 - 0.05);
  });
  // 「大多数」：像在桌面上拉选框那样，一排排扫过去
  const mq = h('div', 'marquee', root); mq.dataset.name = '选框'; const q0 = o3 - 0.9, q1 = T('o3', '现代') + 0.3;
  tl.fromTo(mq, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, immediateRender: true }, q0); fadeOut(mq, o3b - 0.35, 0.2);
  F((t) => { const k = ease.io3(clamp((t - q0) / (q1 - q0))); css(mq, { left: '58px', top: '40px', width: lerp(4, 1810, k).toFixed(1) + 'px', height: lerp(4, 860, k).toFixed(1) + 'px' }); });
  AGENTS.forEach(([id], i) => { if (i % 9 < 9) { const k = (i % 9 + 0.6) / 9, tt = q0 + (q1 - q0) * (k < 0.5 ? Math.cbrt(k / 4) : 1 - Math.cbrt((1 - k) / 4)); classAt(at[id].e, 'sel', tt, o3b - 0.1); } });
  const nb = put(root, 't-note', 192, 680, '1809：Windows 10 的 2018 年 10 月更新'); popIn(nb, o3b + 0.7, { y: 18, s: 1 }); fadeOut(nb, o4 - 0.05);

  // 到了 2008 上：在命令行里敲 codex，真机的回显
  // 命令行那一块放大三倍：敲下去没有回音，退出码说明缺了系统函数
  const o5b = T('o5b'), cx = footage(root, 'agents', 96, 90, { z: 3, size: [912, 466], crop: [28, 176, 576, 104] }), run = o4 + 0.8;
  winOpen(cx.el, o4 + 0.05); cx.play([[o4 + 0.3, 2700], [run, 3600], [run + 0.1, 3800], [run + 0.6, 6700], [run + 1.0, 7440], [run + 1.25, 7600], [o5b - 0.4, 8900]]); sfx('key', run, { g: 1 }); sfx('error', run + 1.2, { g: 0.6 });
  cx.ring(31, 225, 90, 15, run + 1.3, run + 2.7);
  const why = [['d-3', 470, '0xC0000139：找不到需要的系统函数', run + 1.3], ['tag', 566, '缺的其中一个：<span class="mono">ResizePseudoConsole</span>，Windows 10 1809 才有', run + 2.0], ['tag t-note', 672, '实测：Windows Server 2008 SP2', run + 2.7]];
  why.forEach(([c, y, x, t]) => { const e = put(root, c, 96, y, x); wipe(e, t, { d: 0.4 }); fadeOut(e, o5b - 0.35); });
  winClose(cx.el, o5b - 0.35);

  // 三代老系统
  const old = [['o5b', 'Win7', 'Windows 7', '国内桌面 Windows 里还占 4.05%', 150], ['o5c', 'Vista', 'Windows Vista', '自带的 TLS 只到 1.0', 400], ['o5c', 'XP', 'Windows XP', '自带的 TLS 只到 1.0', 610]];
  old.forEach(([c, w, name, note, y], i) => {
    const t = T(c) + (i ? 0.1 + (i - 1) * 0.25 : 0.1), tn = i ? T('o5c', 'HTTPS') + (i - 1) * 0.95 : t + 0.2, a = put(root, 'd-1', 120, y, name), b = put(root, 't-body', 1210, y + 54, note);
    wipe(a, t - 0.1, { d: 0.4 }); wipe(b, tn, { d: 0.4 }); sfx('thud', t - 0.05, { g: 0.6 });
    if (i) { const tc = T('o5c', i === 1 ? 'Vista' : 'X') - 0.05; F((v) => { a.style.color = v >= tc ? 'var(--accent)' : ''; }); }
    [a, b].forEach((e) => fadeOut(e, o6 - 0.35));
  });
  const src = put(root, 't-note', 1210, 262, 'StatCounter，2026 年 11 月'); wipe(src, T('o5b') + 0.5, { d: 0.4 }); fadeOut(src, o6 - 0.35);
  const tls = put(root, 't-note', 120, 806, 'TLS：HTTPS 用的加密协议，如今多要 1.2 以上'); wipe(tls, T('o5c') + 0.15, { d: 0.5 }); fadeOut(tls, o6 - 0.35);

  // 手机拍屏：左边老机器，右边手机；照片发出去，回一行命令，再照着一个个敲
  const pc = put(root, 'crt', 120, 70), scr = footage(pc, 'cmd', 30, 30, { crop: [12, 160, 500, 250] });
  h('div', 'stand', root); const st = root.querySelector('.stand'); px(st, 480, 640, 340, 70);
  [pc, st].forEach((e) => { popIn(e, o6 - 0.15, { s: 0.94 }); fadeOut(e, s.end - 0.35); });
  const typeAt = T('o6', '古法');
  scr.play([[o6, 2400], [typeAt - 0.05, 2900], [typeAt, 2918], [Tend('o6b') - 0.3, 5360], [s.end - 0.4, 7000]]);
  const ph = put(root, 'phone', 1330, 60, '<div class="scr"></div>'), body = ph.querySelector('.scr');
  tl.fromTo(ph, { autoAlpha: 0, y: 260 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out', immediateRender: true }, o6 + 0.1); fadeOut(ph, s.end - 0.35);
  const fl = h('div', 'fill', pc); px(fl, 30, 30, 1000, 500); const shot = T('o6', '拍屏');
  tl.fromTo(fl, { autoAlpha: 0 }, { autoAlpha: 0.85, duration: 0.06, immediateRender: true }, shot); tl.to(fl, { autoAlpha: 0, duration: 0.3 }, shot + 0.06); sfx('tick', shot, { g: 1.2 });
  const pic = footage(body, 'cmd', 90, 60, { z: 1, crop: [12, 160, 300, 180] }); pic.play([[0, 2900]]); popIn(pic.el, shot + 0.25, { y: 30, s: 0.9 }); sfx('blip', shot + 0.25, { g: 0.6 });
  const again = T('o6b') + 0.25, pic2 = footage(body, 'cmd', 90, 470, { z: 1, crop: [12, 160, 300, 180] }); pic2.play([[0, 5300]]); popIn(pic2.el, again, { y: 30, s: 0.9 }); sfx('blip', again, { g: 0.6 });
  const rp2 = put(body, 'bub', 30, 676, '再加个引号？'); popIn(rp2, again + 1.2, { y: 30, s: 0.9 }); sfx('blip', again + 1.2, { g: 0.6 });
  const rp = put(body, 'bub', 30, 290, '敲这一行试试：<br><span class="mono">for /f %i in …</span>'); popIn(rp, typeAt - 0.35, { y: 30, s: 0.9 }); sfx('blip', typeAt - 0.35, { g: 0.6 });
});
