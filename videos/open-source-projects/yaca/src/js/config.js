// 本片的引擎配置：预载字体、常驻的三维世界与字幕条。信息画在平面页板上（flat.js、ui.js），只有实物镜头才露出后面的三维世界。
document.documentElement.classList.add(LANG);
window.ENGINE = {
  fonts: [['500 20px "Sans SC"', '字A'], ['700 20px "Sans SC"', '字A'], ['500 20px "Inter"', 'Aa0'], ['700 20px "Inter"', 'Aa0'], ['800 20px "Inter"', 'Aa0'], ['500 20px "Mono"', 'A0'], ['700 20px "Mono"', 'A0']],
  sceneFade: false,
  chrome() {
    buildWorld(); HOST = h('div', 'boards'); document.getElementById('stage').insertBefore(HOST, document.getElementById('hud'));
    // 字幕条左端是 yaca 对话页头的小标志：有旁白时按程序里「回答」的动作张嘴，停顿时按「空闲」眨眼
    const bar = h('div', 'capbar', document.getElementById('stage')), m = MARK.element(bar, 10, 5, 60, 0x101226), list = [[-4000, 'idle']], span_ = document.querySelector('#caption span'); document.getElementById('stage').insertBefore(bar, document.getElementById('caption'));
    for (const id of L.order) { const c = L.cues[id]; if (c.silent || !c.cap) continue; const say = c.end * 1000 - 120; list.push([c.start * 1000, 'speaking', (t) => Math.max(0, t - say)], [c.end * 1000 + 480, 'idle']); }
    const wide = {}; F((t) => { const w = span_.textContent ? span_.offsetWidth : 0, a = +span_.style.opacity || 0; bar.style.visibility = a > 0.01 ? 'visible' : 'hidden'; if (a <= 0.01) return; css(bar, { left: 960 - w / 2 - 92 + 'px', width: w + 124 + 'px', opacity: a }); m.show(MARK.chain(list, t * 1000)); });
  },
  after() { DRAW_READY(); const alias = { click: ['key', 1.8], boop: ['beep', 0.7], ding: ['chime', 1] }; for (const e of SFX) if (alias[e.n]) { e.g *= alias[e.n][1]; e.n = alias[e.n][0]; } CAMS.sort((a, b) => a.t - b.t); LOOK.sort((a, b) => a[0] - b[0]); F((t) => { runBoards(t); const on = glOn(t), c = document.getElementById('gl'); c.style.visibility = document.getElementById('lines').style.visibility = on ? 'visible' : 'hidden'; if (on) renderWorld(t); else for (const n of NOTES) n.e.style.visibility = 'hidden'; }); },
};
